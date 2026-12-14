// The private queue for video OKs from /cyclefor/ ("What do you cycle for?"; Dec 13, 2026, form privacy Phase 3, after
// Cadence's Ruling 010-B). Until then each OK was meant to become a public GitHub issue with the person's first name,
// Instagram handle and answer (tools/cyclefor-pull.js); that step never ran, and now it never will. An OK waits here
// until Robert reads it on /dashboard/ (his own sign-in) and taps Cleared or Drop. The rules live here so the doors stay
// thin and tools/test/ok-queue.test.js can hold them:
//   netlify/functions/ok-in.js              /api/ok: the page sends the OK's words here after Netlify takes the form
//   netlify/functions/submission-created.js the same OK from the Netlify form itself (no script, or as a second copy)
//   netlify/functions/dash.js               oks-list, ok-clear, ok-drop (Robert only)
//   tools/cyclefor-pull.js                  hourly, once its keys are set: old form entries into the queue
//
// The record of the OK stays where it always was: Netlify → Forms → cycle-for (every answer, the time, the clip, the
// email). This queue holds what Robert needs to match a clip to a person, and nothing a public issue wouldn't have had,
// minus nothing: never the email, never the clip or a link to it.
//
// What's stored (Netlify Blobs, store "oks"; deploy previews write to "oks-preview"):
//   o/<id>            one OK: { id, at, src: ["page"|"form"], state: "new"|"cleared", name, answer, instagram, post,
//                     clip, release, agreed, clearedAt }. <id> is the page's own random id (ok…) when the page sent it,
//                     so the page's copy and Netlify's copy land on one entry; "nf<submission id>" otherwise.
//   seen/<sub id>     a Netlify form entry already taken in, so a dropped one never comes back.
//   rate/<hour>/<h>   sends from one connection this hour (a one-way code; never kept with an OK; cleared within hours).

"use strict";

const PER_HOUR = 6;
const MAX_QUEUE = 500;
const FORMS_PAGE = "https://app.netlify.com/projects/cycleforchange/forms";

const squash = (s) => String(s == null ? "" : s).replace(/[\u0000-\u0008\u000b-\u001f\u007f<>\[\]`*_|]/g, "").replace(/\s+/g, " ").trim();
// links, emails and phone numbers come out of what people typed
const strip = (s) => squash(String(s == null ? "" : s)
  .replace(/[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}/gi, " ")
  .replace(/\b(?:https?:\/\/|www\.)\S+/gi, " ")
  .replace(/(?:\+?1[\s.-]?)?(?:\(\d{3}\)|\b\d{3})[\s.-]?\d{3}[\s.-]?\d{4}\b/g, " "));

function handle(s) {
  s = String(s || "").trim();
  const m = s.match(/instagram\.com\/([A-Za-z0-9._]{1,30})/i);
  if (m) s = m[1];
  s = s.replace(/^@+/, "");
  return /^[A-Za-z0-9._]{1,30}$/.test(s) ? s : "";
}
// only an Instagram post or reel link is kept
function postLink(s) {
  const m = String(s || "").trim().match(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\/((?:[A-Za-z0-9._]{1,30}\/)?(?:p|reel|reels|stories\/[A-Za-z0-9._]{1,30})\/[A-Za-z0-9_-]{4,40})/i);
  return m ? `https://www.instagram.com/${m[1]}/` : "";
}
const hasClip = (d) => !!(d.video && (typeof d.video === "object" ? d.video.url || d.video.filename : String(d.video).trim()));
const ticked = (v) => v === true || /^(yes|on|true)$/i.test(String(v == null ? "" : v).trim());
const okId = (s) => typeof s === "string" && /^ok[a-z0-9]{16,40}$/.test(s);
const idOk = (s) => typeof s === "string" && /^(?:ok[a-z0-9]{16,40}|nf[a-f0-9]{24})$/.test(s);
const subId = (s) => typeof s === "string" && /^[a-f0-9]{24}$/.test(s);

function storeName(h) {
  const ctx = String((h && h["x-nf-deploy-context"]) || "").toLowerCase();
  const host = String((h && (h["x-forwarded-host"] || h.host)) || "").toLowerCase().split(":")[0];
  return ctx === "production" || /^(www\.)?cycleforchange\.org$/.test(host) ? "oks" : "oks-preview";
}
// the Netlify form's own entry: the page it came from says live or preview
function storeForReferrer(ref) {
  let host = "";
  try { host = new URL(String(ref || "")).hostname.toLowerCase(); } catch (_) { /* unknown: the live one */ }
  return !host || /^(www\.)?cycleforchange\.org$/.test(host) ? "oks" : "oks-preview";
}

/* One OK (the Netlify form's fields, or the page's JSON) → { ok: true, item } | { ok: false, reason } | { ok: true, bot }.
   The same bar the old issue had: all three boxes, an answer, and a way to find the clip (a handle, or a clip sent). */
function accept(d, src, id, now) {
  d = d && typeof d === "object" ? d : {};
  if (String(d["bot-field"] || "").trim()) return { ok: true, bot: true };
  if (!ticked(d.age_ok) || !ticked(d.people_ok) || !ticked(d.use_ok)) return { ok: false, reason: "boxes" };
  const answer = strip(d.cycle_for).slice(0, 40);
  if (!answer) return { ok: false, reason: "answer" };
  const instagram = handle(d.instagram), clip = src === "page" ? ticked(d.has_clip) : hasClip(d);
  if (!instagram && !clip) return { ok: false, reason: "no way to find the clip" };
  if (!idOk(id)) return { ok: false, reason: "id" };
  const release = /^cyclefor-v\d+$/.test(String(d.release || "").trim()) ? String(d.release).trim() : "cyclefor-v1";
  const agreed = /^\d{4}-\d{2}-\d{2}T/.test(String(d.agreed_at || "")) ? String(d.agreed_at).slice(0, 24) : "";
  return { ok: true, item: { id, at: new Date(now).toISOString(), src: [src], state: "new",
    name: strip(d.name).slice(0, 30) || "Someone", answer, instagram, post: postLink(d.post_link), clip, release, agreed } };
}

// the page's copy and Netlify's copy are one OK: fill what's missing, keep his answer
async function put(store, item) {
  const key = `o/${item.id}`;
  const was = await store.get(key, { type: "json" });
  if (!was) { await store.setJSON(key, item); return "new"; }
  const merged = { ...item, ...was, src: [...new Set([...(was.src || []), ...(item.src || [])])], clip: !!(was.clip || item.clip),
    instagram: was.instagram || item.instagram, post: was.post || item.post };
  await store.setJSON(key, merged);
  return "merged";
}
async function get(store, id) { return idOk(id) ? store.get(`o/${id}`, { type: "json" }) : null; }
async function drop(store, id) { if (idOk(id)) await store.delete(`o/${id}`); }
async function list(store) {
  const out = [];
  const r = await store.list({ prefix: "o/" });
  for (const b of (r && r.blobs) || []) { const it = await store.get(b.key, { type: "json" }); if (it && it.id) out.push(it); }
  return out.sort((a, b) => String(a.at).localeCompare(String(b.at)));
}
async function size(store) { const r = await store.list({ prefix: "o/" }); return ((r && r.blobs) || []).length; }

module.exports = { PER_HOUR, MAX_QUEUE, FORMS_PAGE, strip, handle, postLink, hasClip, ticked, okId, idOk, subId, storeName,
  storeForReferrer, accept, put, get, drop, list, size };
