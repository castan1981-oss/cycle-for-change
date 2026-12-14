// /api/ok → /.netlify/functions/ok-in (netlify.toml). A video OK's words, sent by /cyclefor/ once Netlify has taken
// the form (Dec 13, 2026; form privacy Phase 3). They go into the private queue Robert reads on /dashboard/
// (lib/ok-queue.js) and nowhere else. The OK's record and the clip stay in Netlify → Forms → cycle-for.
//
//   POST JSON { ok_id, cycle_for, name, instagram, post_link, release, agreed_at, age_ok, people_ok, use_ok, has_clip }
//   → { ok: true } or { ok: false, error }. Never sends anything stored back.

const O = require("./lib/ok-queue");
const Q = require("./lib/review-queue");     // the one rate counter (a one-way code of the address and the hour)
const blobs = require("./lib/blobs");

const HEAD = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Content-Type": "application/json; charset=utf-8" };
const json = (status, body) => ({ statusCode: status, headers: HEAD, body: JSON.stringify(body) });
function lower(h) { const out = {}; for (const k of Object.keys(h || {})) out[k.toLowerCase()] = h[k]; return out; }

exports.handler = async (event) => {
  blobs.connect(event);
  const h = lower(event.headers);
  if (event.httpMethod !== "POST") return json(405, { ok: false, error: "method" });
  if (!Q.originOk(h)) return json(403, { ok: false, error: "origin" });
  let input = {};
  try { input = JSON.parse((event.isBase64Encoded ? Buffer.from(event.body || "", "base64").toString("utf8") : event.body) || "{}"); } catch (_) { /* empty */ }
  const now = Date.now();
  const a = O.accept(input, "page", String(input.ok_id || ""), now);
  if (a.ok && a.bot) return json(200, { ok: true });
  if (!a.ok) return json(400, { ok: false, error: a.reason });
  try {
    const store = blobs.store(O.storeName(h));
    if ((await Q.countRate(store, h, now)) > O.PER_HOUR) return json(429, { ok: false, error: "busy" });
    if ((await O.size(store)) >= O.MAX_QUEUE) return json(503, { ok: false, error: "full" });
    await O.put(store, a.item);
  } catch (e) {
    return json(500, { ok: false, error: "store" });
  }
  return json(200, { ok: true });
};
