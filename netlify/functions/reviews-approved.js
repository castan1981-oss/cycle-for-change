// /api/reviews/approved → /.netlify/functions/reviews-approved (netlify.toml). Dec 13, 2026.
// The reviews Robert already said post on /dashboard/ that aren't on the site yet, for the hourly job
// (tools/reviews-pull.js) to commit into data/ride-reviews.json with the Action's own token. That way posting needs no
// key in Netlify. Only reviews he approved, and only what goes on the page anyway (lib/review-queue.js approvedView):
// never an unread review, never a flag, never anything a rider sent that he hasn't read. GET only.

const Q = require("./lib/review-queue");
const blobs = require("./lib/blobs");

const HEAD = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Content-Type": "application/json; charset=utf-8" };
const json = (status, body) => ({ statusCode: status, headers: HEAD, body: JSON.stringify(body) });
function lower(h) { const out = {}; for (const k of Object.keys(h || {})) out[k.toLowerCase()] = h[k]; return out; }

exports.handler = async (event) => {
  blobs.connect(event);
  if (event.httpMethod !== "GET") return json(405, { ok: false, error: "method" });
  try {
    const store = blobs.store(Q.storeName(lower(event.headers)));
    const items = await Q.settle(store, await Q.postedIds());
    return json(200, { ok: true, items: items.map(Q.approvedView) });
  } catch (_) {
    return json(500, { ok: false, error: "store" });
  }
};
