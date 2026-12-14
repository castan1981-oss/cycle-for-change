// The private inbox for what riders and hosts send from a ride (Dec 13, 2026, form privacy Phases 1 and 2, after
// Cadence's Ruling 010-B). Two kinds:
//   checkin   a rider's check-in from /ride/ that needs a look: "something changed", or photos / a clip
//             (a plain "yes, it's rolling" stays in Netlify Forms and never comes here)
//   route     a route the people who run a ride send from its page ("Send us the route")
// Until Dec 13 each was meant to become a PUBLIC GitHub issue (tools/checkins-pull.js, tools/routes-pull.js). Those steps
// never ran (the repo has no Netlify keys) and now never will: each waits here until Robert reads it on /dashboard/
// (his own sign-in) and taps Done or Drop. The rules live here so the doors stay thin and tools/test/inbox.test.js can
// hold them:
//   netlify/functions/inbox-in.js           /api/inbox: the page sends the words here after Netlify takes the form
//   netlify/functions/submission-created.js the same entry from the Netlify form itself (no script, or a second copy)
//   netlify/functions/dash.js               inbox-list, inbox-done, inbox-drop (Robert only)
//   tools/checkins-pull.js, routes-pull.js  hourly, once their keys are set: form entries both missed
//
// The record stays where it always was: Netlify → Forms → ride-checkin / ride-route (every field, the photos, the clip,
// the route file, the sender's email). This holds what Robert needs to act on it, and never the email, a photo, the
// clip, the file or a link to any of them, or where a rider was (only "0.4 mi from the start", as the page rounds it).
//
// What's stored (Netlify Blobs, store "checkins" or "routes"; deploy previews write to "checkins-preview" and
// "routes-preview"):
//   i/<id>            one entry. <id> is the page's own random id (ci… / rt…) when the page sent it, so the page's copy
//                     and Netlify's copy land on one entry; "nf<submission id>" otherwise.
//     checkin  { id, kind, at, src: ["page"|"form"], state: "new"|"done", ride, status: "changed"|"media", what, note,
//                when, near, via: "code"|"page", photos, clip, doneAt }
//     route    { id, kind, at, src, state, ride, name, role, file: { name, kb } | null, link, other, pace: [lo, hi] | null,
//                drop, regroup, weekly, doneAt }
//   seen/<sub id>     a Netlify form entry already taken in, so a dropped one never comes back.
//   rate/<hour>/<h>   sends from one connection this hour (a one-way code; never kept with an entry; cleared within hours).

"use strict";

const PER_HOUR = 8;
const MAX_QUEUE = 500;
const FORMS_PAGE = "https://app.netlify.com/projects/cycleforchange/forms";
const KINDS = {
  checkin: { form: "ride-checkin", store: "checkins", prefix: "ci" },
  route: { form: "ride-route", store: "routes", prefix: "rt" },
};
const SLUG_OK = /^[a-z0-9][a-z0-9-]{2,120}$/;
const ROUTE_SITES = /^https:\/\/(www\.)?(ridewithgps\.com|strava\.com|komoot\.(com|de)|connect\.garmin\.com|plotaroute\.com|mapmyride\.com)\//i;
const DROP = new Set(["drop", "regroup", "no-drop"]);

const squash = (s) => String(s == null ? "" : s).replace(/[\u0000-\u0008\u000b-\u001f\u007f<>\[\]`*_|]/g, "").replace(/\s+/g, " ").trim();
// links, emails and phone numbers come out of what people typed
const strip = (s) => squash(String(s == null ? "" : s)
  .replace(/[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}/gi, " ")
  .replace(/\b(?:https?:\/\/|www\.)\S+/gi, " ")
  .replace(/(?:\+?1[\s.-]?)?(?:\(\d{3}\)|\b\d{3})[\s.-]?\d{3}[\s.-]?\d{4}\b/g, " "));
const filled = (v) => !!(v && (typeof v === "object" ? v.url || v.filename : String(v).trim()));
const kindOk = (k) => Object.prototype.hasOwnProperty.call(KINDS, k);
const pageId = (kind, s) => kindOk(kind) && typeof s === "string" && new RegExp(`^${KINDS[kind].prefix}[a-z0-9]{16,40}$`).test(s);
const idOk = (kind, s) => pageId(kind, s) || (typeof s === "string" && /^nf[a-f0-9]{24}$/.test(s));
const subId = (s) => typeof s === "string" && /^[a-f0-9]{24}$/.test(s);
const live = (host) => /^(www\.)?cycleforchange\.org$/.test(String(host || "").toLowerCase());

function storeName(kind, h) {
  const ctx = String((h && h["x-nf-deploy-context"]) || "").toLowerCase();
  const host = String((h && (h["x-forwarded-host"] || h.host)) || "").toLowerCase().split(":")[0];
  return KINDS[kind].store + (ctx === "production" || live(host) ? "" : "-preview");
}
// a Netlify form entry: the page it came from says live or preview
function storeForReferrer(kind, ref) {
  let host = "";
  try { host = new URL(String(ref || "")).hostname; } catch (_) { /* unknown: the live one */ }
  return KINDS[kind].store + (!host || live(host) ? "" : "-preview");
}
const kindOfForm = (name) => Object.keys(KINDS).find((k) => KINDS[k].form === name) || null;

// "Oct 12, 7:05 am" from the rider's own clock ("2026-10-12T07:05-07:00")
function whenOf(at) {
  const m = String(at || "").match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) return "";
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const h = +m[4];
  return `${MON[+m[2] - 1] || ""} ${+m[3]}, ${h % 12 || 12}:${m[5]} ${h < 12 ? "am" : "pm"}`;
}
// the page sends "/ride/?r=<slug> · 0.4 mi from the start"; keep how they got there and the rounded distance only
function nearOf(page) {
  const s = String(page || "");
  const t = s.split("·").pop().trim();
  const near = /^(at the start|no location|\d{1,3}(?:\.\d)? mi from the start)$/.test(t) ? t : "no location";
  return { near, via: /\?r=/.test(s) ? "code" : "page" };
}

/* A check-in → { ok: true, item } | { ok: true, skip } (a plain yes, or a bot) | { ok: false, reason }.
   src "page": the page's JSON (photos and clip as counts). src "form": Netlify's fields (the files themselves). */
function acceptCheckin(d, src, id, now) {
  if (String(d["bot-field"] || "").trim()) return { ok: true, skip: "bot" };
  const ride = String(d.ride || "").trim();
  if (!SLUG_OK.test(ride)) return { ok: false, reason: "ride" };
  const status = squash(d.status).toLowerCase();
  let photos = 0, clip = false;
  if (src === "page") { photos = Math.max(0, Math.min(4, parseInt(d.photos, 10) || 0)); clip = d.clip === true || /^(yes|true|1)$/i.test(String(d.clip || "")); }
  else { ["photo1", "photo2", "photo3", "photo4"].forEach((k) => { if (filled(d[k])) photos++; }); clip = filled(d.video); }
  if (status !== "changed" && !(photos || clip)) return { ok: true, skip: "plain" };
  if (!idOk("checkin", id)) return { ok: false, reason: "id" };
  const { near, via } = nearOf(d.page);
  return { ok: true, item: { id, kind: "checkin", at: new Date(now).toISOString(), src: [src], state: "new", ride,
    status: status === "changed" ? "changed" : "media", what: strip(d.what).slice(0, 60), note: strip(d.note).slice(0, 400),
    when: whenOf(d.at), near, via, photos, clip } };
}

const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) && n > 4 && n < 40 ? Math.round(n * 2) / 2 : null; };
function fileOf(v, src) {
  if (src === "page") {
    if (!v || typeof v !== "object" || !v.name) return null;
    return { name: squash(v.name).slice(0, 80), kb: Math.max(0, Math.round((+v.size || 0) / 1024)) || null };
  }
  if (!filled(v)) return null;
  if (typeof v === "object") return { name: squash(v.filename || "route file").slice(0, 80), kb: v.size ? Math.round(v.size / 1024) : null };
  let name = "route file";
  try { name = decodeURIComponent(String(v).split("?")[0].split("/").pop()) || name; } catch (_) { /* keep it plain */ }
  return { name: squash(name).slice(0, 80), kb: null };
}

/* A route → { ok: true, item } | { ok: true, skip } | { ok: false, reason }. A file, a link, or both. */
function acceptRoute(d, src, id, now) {
  if (String(d["bot-field"] || "").trim()) return { ok: true, skip: "bot" };
  const ride = String(d.ride || "").trim();
  if (!SLUG_OK.test(ride)) return { ok: false, reason: "ride" };
  const file = fileOf(src === "page" ? d.file : d.route_file, src);
  const raw = String(d.route_link || "").trim().split(/\s/)[0];
  const link = ROUTE_SITES.test(raw) ? raw.slice(0, 300) : "";
  const other = !link && !!raw;
  if (!file && !link && !other) return { ok: false, reason: "route" };
  const name = strip(d.name).slice(0, 40);
  if (!name) return { ok: false, reason: "name" };
  if (!idOk("route", id)) return { ok: false, reason: "id" };
  const lo = num(d.pace_lo), hi = num(d.pace_hi);
  return { ok: true, item: { id, kind: "route", at: new Date(now).toISOString(), src: [src], state: "new", ride, name,
    role: strip(d.role).slice(0, 60), file, link, other,
    pace: lo && hi ? [Math.min(lo, hi), Math.max(lo, hi)] : lo || hi ? [lo || hi, lo || hi] : null,
    drop: DROP.has(String(d.drop || "")) ? String(d.drop) : "", regroup: strip(d.regroup).slice(0, 80),
    weekly: d.weekly === "once" ? "once" : d.weekly === "every" ? "every" : "" } };
}

function accept(kind, d, src, id, now) {
  d = d && typeof d === "object" ? d : {};
  if (kind === "checkin") return acceptCheckin(d, src, id, now);
  if (kind === "route") return acceptRoute(d, src, id, now);
  return { ok: false, reason: "kind" };
}

// the page's copy and Netlify's copy are one entry: fill what's missing, keep his answer
async function put(store, item) {
  const key = `i/${item.id}`;
  const was = await store.get(key, { type: "json" });
  if (!was) { await store.setJSON(key, item); return "new"; }
  const merged = { ...item, ...was, src: [...new Set([...(was.src || []), ...(item.src || [])])] };
  if (item.kind === "checkin") { merged.photos = Math.max(was.photos || 0, item.photos || 0); merged.clip = !!(was.clip || item.clip); }
  if (item.kind === "route") { merged.file = was.file || item.file; merged.link = was.link || item.link; merged.other = !!(was.other || item.other); }
  await store.setJSON(key, merged);
  return "merged";
}
async function get(store, kind, id) { return idOk(kind, id) ? store.get(`i/${id}`, { type: "json" }) : null; }
async function drop(store, kind, id) { if (idOk(kind, id)) await store.delete(`i/${id}`); }
async function list(store) {
  const out = [];
  const r = await store.list({ prefix: "i/" });
  for (const b of (r && r.blobs) || []) { const it = await store.get(b.key, { type: "json" }); if (it && it.id) out.push(it); }
  return out.sort((a, b) => String(a.at).localeCompare(String(b.at)));
}
async function size(store) { const r = await store.list({ prefix: "i/" }); return ((r && r.blobs) || []).length; }

// Netlify form entries → the queue, once each. An entry sent from a deploy preview (a test) never reaches the live
// queue. Used by submission-created.js (one at a time) and the hourly pulls (all of them).
async function takeIn(kind, store, subs, now = Date.now()) {
  let added = 0, skipped = 0;
  for (const sub of subs) {
    const sid = String(sub.id || "");
    if (!subId(sid) || (await store.getMetadata(`seen/${sid}`))) continue;
    const d = sub.data || {};
    if (storeForReferrer(kind, d.referrer) !== KINDS[kind].store) { skipped++; await store.set(`seen/${sid}`, "1"); continue; }
    const field = kind === "checkin" ? d.ci_id : d.route_id;
    const a = accept(kind, d, "form", pageId(kind, field) ? field : `nf${sid}`, now);
    if (a.ok && a.item) { await put(store, a.item); added++; } else skipped++;
    await store.set(`seen/${sid}`, "1");
  }
  return { added, skipped };
}

module.exports = { PER_HOUR, MAX_QUEUE, FORMS_PAGE, KINDS, ROUTE_SITES, strip, kindOk, kindOfForm, pageId, idOk, subId,
  storeName, storeForReferrer, whenOf, nearOf, accept, put, get, drop, list, size, takeIn };
