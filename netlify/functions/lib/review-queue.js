// The private review queue (Dec 13, 2026; Cadence's Ruling 010-A: "Unmoderated submissions must not enter a publicly
// accessible GitHub issue queue"). Every review waits here until Robert reads it on /dashboard/ (his own sign-in) and
// taps Post it or Drop it. The rules live here so the doors stay thin and tools/test/review-queue.test.js can hold them:
//   netlify/functions/review-in.js   /api/review: the review page and the check-in send to it (with or without script)
//   netlify/functions/dash.js        reviews-list, review-post, review-drop (Robert only)
//   netlify/functions/review.js      the Post it / Drop it email links (when Resend is set up)
//   tools/reviews-pull.js            hourly: old Netlify form entries in, approved reviews out to data/ride-reviews.json
//   netlify/functions/reviews-approved.js  /api/reviews/approved: the reviews he already said post, for the hourly job
//
// Without a GITHUB_TOKEN in Netlify (Dec 13, 2026: none is set) a review he posts is marked "ok" and the hourly job puts
// it up: it reads /api/reviews/approved (only reviews he approved, only what goes on the page anyway) and commits them
// with the Action's own token, so no key is needed anywhere. GitHub runs that job two or three times a day, so "ok"
// means "on the site within a day". Once a review is in data/ride-reviews.json on main, settle() takes it out of here.
//
// What's stored (Netlify Blobs, store "reviews"; deploy previews write to "reviews-preview", which nothing publishes):
//   q/<id>             one review: { id, at, state, review, flags }. state "new" (unread) or "ok" (he said post, and
//                      it goes up as soon as it's in data/ride-reviews.json). Dropped and posted ones are deleted.
//   seen/<id>          an old Netlify form entry already taken in (so a dropped one never comes back).
//   rate/<hour>/<h>    how many reviews one connection sent this hour, under a one-way code of its address and the
//                      hour. Never kept with a review; the dashboard clears the old hours.
// Nothing here goes to GitHub until he posts it. The repo is public; the queue is not.

"use strict";
const crypto = require("crypto");
const RV = require("../../../tools/lib/reviews.js");

const REPO = process.env.REVIEWS_REPO || "castan1981-oss/cycle-for-change";
const FILE = "data/ride-reviews.json";
const PER_HOUR = 12;          // reviews from one connection in one hour
const MAX_QUEUE = 500;        // unread reviews before the door says try later
// a slug's shape only: the queue doesn't carry the ride list. Robert sees the ride's name before he posts, and the
// hourly publish checks the slug against the repo's own list before anything reaches a page.
const SLUG_OK = { has: (x) => typeof x === "string" && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(x) && x.length <= 140 };
const SETS = { rides: SLUG_OK, events: SLUG_OK };

const sha = (s) => crypto.createHash("sha256").update(String(s)).digest("hex");
const idOk = (s) => typeof s === "string" && /^[a-z0-9]{6,40}$/.test(s);
const newId = () => "rv" + crypto.randomBytes(12).toString("hex");

function storeName(h) {
  const ctx = String((h && h["x-nf-deploy-context"]) || "").toLowerCase();
  const host = String((h && (h["x-forwarded-host"] || h.host)) || "").toLowerCase().split(":")[0];
  return ctx === "production" || /^(www\.)?cycleforchange\.org$/.test(host) ? "reviews" : "reviews-preview";
}
// a Netlify form entry: the page it came from says live or preview
function storeForReferrer(ref) {
  let host = "";
  try { host = new URL(String(ref || "")).hostname.toLowerCase(); } catch (_) { /* unknown: the live one */ }
  return !host || /^(www\.)?cycleforchange\.org$/.test(host) ? "reviews" : "reviews-preview";
}
// a post from the site's own pages (a form post without the script sends a Referer; fetch sends an Origin)
function originOk(h) {
  const src = (h && (h.origin || h.referer || h.referrer)) || "";
  let host;
  try { host = new URL(src).hostname.toLowerCase(); } catch (_) { return false; }
  return /^(www\.)?cycleforchange\.org$/.test(host) || /\.netlify\.app$/.test(host) || host === "localhost" || host === "127.0.0.1";
}
const hourOf = (now) => new Date(now).toISOString().slice(0, 13).replace(/[-T]/g, "");    // 2026121321
function rateKey(h, now) {
  const ip = String((h && (h["x-nf-client-connection-ip"] || (h["x-forwarded-for"] || "").split(",")[0])) || "").trim();
  if (!ip) return null;
  const hour = hourOf(now);
  return `rate/${hour}/${sha("cfc-review " + hour + " " + ip).slice(0, 24)}`;
}

/* One review as sent (form fields or JSON) → { ok, item } | { ok: false, reason } | { ok: true, bot: true }.
   The review page and the check-in send the same fields: v=3, kind, ride (or ride_said with no script), the four
   answers, words, and the hidden bot-field. A v=2 send (a page someone kept open from before the rider-tips change)
   is read with the questions it was asked. */
function accept(input, now) {
  const d = input && typeof input === "object" ? input : {};
  if (String(d["bot-field"] || "").trim()) return { ok: true, bot: true };
  const data = {};
  for (const k of ["kind", "ride", "ride_said", "words"]) if (d[k] != null) data[k] = String(d[k]).slice(0, 2000);
  // the race set's fields are e_<key> on the review page (both sets live without the script); a plain key works too
  const kind = String(d.kind || "").trim().toLowerCase() === "event" ? "event" : "ride";
  const ver = String(d.v || "") === "2" ? 2 : 3;
  for (const { key } of RV.questionsOf(ver, kind)) {
    const v = kind === "event" && d["e_" + key] != null ? d["e_" + key] : d[key];
    if (v != null) data[key] = String(v).slice(0, 40);
  }
  data.v = String(ver);
  const c = RV.clean({ id: newId(), created_at: new Date(now).toISOString(), data }, SETS);
  if (!c.ok) return { ok: false, reason: c.reason };
  return { ok: true, item: { id: c.review.id, at: new Date(now).toISOString(), state: "new", review: c.review, flags: c.flags } };
}

async function countRate(store, h, now) {
  const k = rateKey(h, now);
  if (!k) return 0;
  const n = Number((await store.get(k)) || 0) + 1;
  await store.set(k, String(n));
  return n;
}
async function put(store, item) { await store.setJSON(`q/${item.id}`, item); }
async function get(store, id) { return idOk(id) ? store.get(`q/${id}`, { type: "json" }) : null; }
async function drop(store, id) { if (idOk(id)) await store.delete(`q/${id}`); }
async function keys(store, prefix) {
  const out = [];
  const r = await store.list({ prefix });
  for (const b of (r && r.blobs) || []) out.push(b.key);
  return out;
}
// everything waiting, oldest first (the order they came in)
async function list(store) {
  const items = [];
  for (const k of await keys(store, "q/")) {
    const it = await store.get(k, { type: "json" });
    if (it && it.review) items.push(it);
  }
  return items.sort((a, b) => String(a.at).localeCompare(String(b.at)));
}
async function size(store) { return (await keys(store, "q/")).length; }
// the rate counts from before the last two hours
async function prune(store, now) {
  const keep = new Set([hourOf(now), hourOf(now - 36e5)]);
  for (const k of await keys(store, "rate/")) if (!keep.has(k.split("/")[1])) await store.delete(k);
}

/* Robert's Post it on a review that came in typed by hand: he names the ride. A page address or a slug. */
function pickSlug(raw, kind) {
  const s = String(raw || "").trim();
  const m = s.match(/\/(rides|events)\/([a-z0-9-]+)\/?/i) || s.match(/[#?&](?:ride|race)=([a-z0-9-]+)/i);
  const slug = (m ? m[m.length - 1] : s).toLowerCase().replace(/^\/+|\/+$/g, "");
  if (!SLUG_OK.has(slug)) return null;
  if (m && m[1] && /^events$/i.test(m[1]) && kind !== "event") return null;
  if (m && m[1] && /^rides$/i.test(m[1]) && kind !== "ride") return null;
  return slug;
}

/* The approved review → data/ride-reviews.json on main, through the GitHub API (GITHUB_TOKEN in Netlify: fine-grained,
   Contents read/write on this repo only). Without the token, nothing breaks: the review stays "ok" in the queue and the
   hourly tools/reviews-pull.js puts it up instead. */
async function gh(method, p, body) {
  const res = await fetch(`https://api.github.com/repos/${REPO}/contents/${p}`, { method,
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, accept: "application/vnd.github+json", "user-agent": "cfc reviews", "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined });
  return { status: res.status, json: await res.json().catch(() => null) };
}
async function publish(rv) {
  if (!process.env.GITHUB_TOKEN) return "later";
  const clean = { ...rv };
  delete clean.said;
  for (let tries = 0; tries < 3; tries++) {
    const cur = await gh("GET", `${FILE}?ref=main`);
    if (cur.status !== 200) return `GitHub said ${cur.status}`;
    const list = JSON.parse(Buffer.from(cur.json.content, "base64").toString("utf8"));
    if (list.some((x) => x.id === clean.id)) return "already";
    list.push({ ...clean, posted: new Date().toISOString().slice(0, 10) });
    list.sort(RV.byNewest);
    const putRes = await gh("PUT", FILE, { message: `reviews: post ${clean.id} (${clean.slug})`, branch: "main", sha: cur.json.sha,
      content: Buffer.from(JSON.stringify(list, null, 2) + "\n").toString("base64") });
    if (putRes.status === 200 || putRes.status === 201) return "posted";
    if (putRes.status !== 409) return `GitHub said ${putRes.status}`;
  }
  return "GitHub was busy";
}

/* What's already on main: the ids in data/ride-reviews.json, read from the public repo (no key; the file is public).
   null when GitHub can't be reached, so nothing is dropped on a guess. */
async function postedIds(fetchFn = fetch) {
  try {
    const ctl = typeof AbortController === "function" ? new AbortController() : null;
    const t = ctl ? setTimeout(() => ctl.abort(), 4000) : null;
    const res = await fetchFn(`https://raw.githubusercontent.com/${REPO}/main/${FILE}`, { headers: { "user-agent": "cfc reviews" }, signal: ctl ? ctl.signal : undefined });
    if (t) clearTimeout(t);
    if (!res.ok) return null;
    const list = await res.json();
    return Array.isArray(list) ? new Set(list.map((r) => r && r.id).filter(Boolean)) : null;
  } catch (_) { return null; }
}
/* The reviews he said post that aren't on main yet. One already there leaves the queue (it's done). */
async function settle(store, posted) {
  const out = [];
  for (const it of await list(store)) {
    if (it.state !== "ok" || !it.review) continue;
    if (posted && posted.has(it.id)) { await drop(store, it.id); continue; }
    out.push(it);
  }
  return out;
}
/* What the hourly job may read: an approved review, as it will go on the page. Never an unread one, never a flag. */
const approvedView = (it) => { const rv = { ...it.review }; delete rv.said; return { id: it.id, okAt: it.okAt || null, review: rv }; };

module.exports = { REPO, FILE, PER_HOUR, MAX_QUEUE, SLUG_OK, SETS, sha, idOk, newId, storeName, storeForReferrer, originOk, hourOf, rateKey, accept,
  countRate, put, get, drop, keys, list, size, prune, pickSlug, publish, postedIds, settle, approvedView };
