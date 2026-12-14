// /api/inbox → /.netlify/functions/inbox-in (netlify.toml). A rider's check-in (from /ride/) or a host's route (from a
// ride page's "Send us the route"), sent by the page once Netlify has taken the form (Dec 13, 2026; form privacy Phases 1
// and 2). The words go into the private inbox Robert reads on /dashboard/ (lib/inbox.js) and nowhere else. The record,
// the photos, the clip, the route file and any email stay in Netlify → Forms.
//
//   POST JSON { kind: "checkin" | "route", id, …the entry's fields } → { ok: true } or { ok: false, error }.
//   Never sends anything stored back. A plain "yes, it's rolling" check-in is answered ok and not kept.

const I = require("./lib/inbox");
const Q = require("./lib/review-queue");     // the one origin check and rate counter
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
  const kind = String(input.kind || "");
  if (!I.kindOk(kind)) return json(400, { ok: false, error: "kind" });
  const id = String(input.id || "");
  if (!I.pageId(kind, id)) return json(400, { ok: false, error: "id" });
  const now = Date.now();
  const a = I.accept(kind, input, "page", id, now);
  if (a.ok && a.skip) return json(200, { ok: true });
  if (!a.ok) return json(400, { ok: false, error: a.reason });
  try {
    const store = blobs.store(I.storeName(kind, h));
    if ((await Q.countRate(store, h, now)) > I.PER_HOUR) return json(429, { ok: false, error: "busy" });
    if ((await I.size(store)) >= I.MAX_QUEUE) return json(503, { ok: false, error: "full" });
    await I.put(store, a.item);
  } catch (e) {
    return json(500, { ok: false, error: "store" });
  }
  return json(200, { ok: true });
};
