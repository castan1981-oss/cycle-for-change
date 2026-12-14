// /api/review → /.netlify/functions/review-in (netlify.toml). Where a review goes when a rider sends it (Dec 13, 2026;
// Cadence's Ruling 010-A). The review page (/review/) and the check-in's "How was it?" (/ride/) both send here.
// It goes into the private queue (lib/review-queue.js) and nowhere else: not a Netlify form, not a GitHub issue,
// not a page. Robert reads it on /dashboard/ and posts or drops it.
//
//   POST JSON from the page script      → { ok: true } or { ok: false, error }
//   POST a plain form (no page script)  → 303 to /review/thanks/, or a short page that says what's missing
//
// A bot (the hidden field filled) gets the same thanks and nothing is kept.

const Q = require("./lib/review-queue");
const M = require("./lib/review-mail");
const blobs = require("./lib/blobs");

const HEAD = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" };
const json = (status, body) => ({ statusCode: status, headers: { ...HEAD, "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify(body) });
const go = (to) => ({ statusCode: 303, headers: { ...HEAD, Location: to }, body: "" });
const escH = (t) => String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// the no-script answer when something's missing: the site's dark ground, plain words, the way back
const page = (status, h, p) => ({ statusCode: status, headers: { ...HEAD, "Content-Type": "text/html; charset=utf-8" },
  body: `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${escH(h)}</title>
<style>@font-face{font-family:Overpass;src:url(/fonts/overpass-latin.woff2) format("woff2");font-weight:100 900;font-display:swap}
body{margin:0;background:#141218;color:#EFEDEA;font:18px/1.5 Overpass,system-ui,sans-serif}main{max-width:36rem;margin:0 auto;padding:48px 20px}
h1{margin:0 0 16px;font-size:40px;line-height:1;font-weight:800;letter-spacing:-.03em}p{margin:0 0 16px;font-weight:600}
a{display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border:1px solid #EFEDEA;color:#EFEDEA;font:800 13px/1 Overpass,system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;text-decoration:none}
a:focus-visible{outline:2px solid #EFEDEA;outline-offset:3px}</style></head><body><main><h1>${escH(h)}</h1><p>${p}</p><p><a href="/review/">Back to the review page</a></p></main></body></html>` });

function lower(h) { const out = {}; for (const k of Object.keys(h || {})) out[k.toLowerCase()] = h[k]; return out; }
function parse(event, h) {
  const raw = event.isBase64Encoded ? Buffer.from(event.body || "", "base64").toString("utf8") : event.body || "";
  if (/json/i.test(String(h["content-type"] || ""))) { try { return { form: false, input: JSON.parse(raw || "{}") }; } catch (_) { return { form: false, input: {} }; } }
  return { form: true, input: Object.fromEntries(new URLSearchParams(raw)) };
}
// what to say when a plain form post comes back incomplete
function plain(reason) {
  const m = /^no answer to "(.+)"$/.exec(reason || "");
  if (m) return `“${escH(m[1])}” still needs a tap. Use your browser’s Back button: your other answers are still there.`;
  if (/^not a |^no kind/.test(reason || "")) return "Say which group ride or race it was. Use your browser’s Back button: your answers are still there.";
  return "Something in it didn’t come through. Use your browser’s Back button and send it again.";
}
const errOf = (reason) => /^no answer/.test(reason || "") ? "answers" : /^not a |^no kind/.test(reason || "") ? "ride" : "review";

exports.handler = async (event) => {
  blobs.connect(event);
  const h = lower(event.headers);
  if (event.httpMethod !== "POST") return json(405, { ok: false, error: "method" });
  const { form, input } = parse(event, h);
  if (!Q.originOk(h)) return form ? page(403, "That didn’t send", "Send it from the review page.") : json(403, { ok: false, error: "origin" });

  const now = Date.now();
  const a = Q.accept(input, now);
  if (a.ok && a.bot) return form ? go("/review/thanks/") : json(200, { ok: true });
  if (!a.ok) return form ? page(400, "Almost", plain(a.reason)) : json(400, { ok: false, error: errOf(a.reason), reason: a.reason });

  let store;
  try {
    store = blobs.store(Q.storeName(h));
    if ((await Q.countRate(store, h, now)) > Q.PER_HOUR) return form ? page(429, "Give it an hour", "That’s a lot of reviews from one place in an hour. Send this one a little later.") : json(429, { ok: false, error: "busy" });
    if ((await Q.size(store)) >= Q.MAX_QUEUE) return form ? page(503, "Give it a day", "The reviews are piling up faster than they’re being read. Send it again tomorrow.") : json(503, { ok: false, error: "full" });
    await Q.put(store, a.item);
  } catch (e) {
    return form ? page(500, "That didn’t send", "Something went wrong on our end. Use your browser’s Back button and send it again in a minute.") : json(500, { ok: false, error: "store" });
  }
  try { await M.notify(a.item.review, a.item.flags); } catch (_) { /* the dashboard has it either way */ }
  return form ? go("/review/thanks/") : json(200, { ok: true, kind: a.item.review.kind, typed: !a.item.review.slug });
};

exports._plain = plain;   // for the tests
