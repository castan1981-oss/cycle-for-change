// netlify/functions/review.js — the Post it / Drop it buttons in a review email (Oct 8, 2026).
// GET shows the review with one confirm button (mail apps open links on their own to scan them, so a
// GET never changes anything). POST "post" adds the review to data/ride-reviews.json on main through the
// GitHub API (GITHUB_TOKEN: a fine-grained token, Contents read/write on this repo only); Netlify's
// deploy then puts it on the ride page. Without the token it's marked approved in the private queue and the hourly
// tools/reviews-pull.js puts it up. "drop" takes it out of the queue: it never goes up.
// Dec 13, 2026: the same queue /dashboard/ reads (lib/review-queue.js), so a review answered here is gone from there.
const { verify } = require("./lib/review-link.js");
const RV = require("../../tools/lib/reviews.js");
const Q = require("./lib/review-queue.js");
const blobs = require("./lib/blobs");
const SLUG_OK = Q.SETS;   // shape only; the link is signed
const escH = (t) => String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function page(title, inner) {
  return { statusCode: 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
    body: `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${escH(title)}</title>
<style>body{margin:0;background:#E1DFDB;color:#1C1A22;font:17px/1.5 Overpass,Arial,sans-serif}main{max-width:560px;margin:0 auto;padding:32px 16px}
h1{font-size:24px;margin:0 0 16px}q{display:block;font-size:20px;margin:0 0 12px}.by{color:#4A4E55;font-size:15px;margin:0 0 22px}
button,.b{display:inline-block;min-height:48px;padding:0 22px;font:800 14px/48px Arial,sans-serif;letter-spacing:.04em;text-transform:uppercase;border:2px solid #1C1A22;background:#1C1A22;color:#EFEDEA;cursor:pointer;text-decoration:none}
.g{background:#EFEDEA;color:#1C1A22}a{color:#1C1A22}</style></head><body><main>${inner}</main></body></html>` };
}
// Dec 13, 2026: a /review review (v 2) has no name, maybe no line, and can be a race; it shows on /review then
const where = (rv) => rv.v === 2 && rv.kind === "event" ? `<a href="/review/#recent">the review page</a>` : `<a href="/rides/${escH(rv.slug)}/#reviews">the ride page</a>`;
const card = (rv) => rv.v === 2
  ? `${rv.words ? `<q>${escH(rv.words)}</q>` : ""}<p class="by"><b>A rider</b> · ${escH(RV.tagsOf(rv).join(" · "))} · ${escH(rv.date)} · ${where(rv)}</p>`
  : `<q>${escH(rv.words)}</q><p class="by"><b>${escH(rv.name)}</b>${rv.from ? `, ${escH(rv.from)}` : ""} · ${escH(rv.date)} · ${where(rv)}</p>`;

async function queue(event, fn) {
  try { blobs.connect(event); const h = {}; for (const k of Object.keys(event.headers || {})) h[k.toLowerCase()] = event.headers[k]; return await fn(blobs.store(Q.storeName(h))); }
  catch (_) { return null; }
}

exports.handler = async (event) => {
  const q = event.httpMethod === "POST" ? Object.fromEntries(new URLSearchParams(event.isBase64Encoded ? Buffer.from(event.body || "", "base64").toString() : event.body || "")) : event.queryStringParameters || {};
  const raw = verify(q.d, q.s, process.env.REVIEWS_SECRET);
  const rv = raw && RV.valid(raw, SLUG_OK);
  if (!rv) return page("Link not valid", `<h1>That link doesn’t work</h1><p>It’s expired or was changed. The review is still waiting on your dashboard, under Content approval.</p>`);
  const a = q.a === "drop" ? "drop" : "post";
  if (event.httpMethod !== "POST") {
    const form = `<form method="POST"><input type="hidden" name="a" value="${a}"><input type="hidden" name="d" value="${escH(q.d)}"><input type="hidden" name="s" value="${escH(q.s)}">`;
    return page(a === "post" ? "Post this review?" : "Drop this review?", `<h1>${a === "post" ? "Post this review?" : "Drop this review?"}</h1>${card(rv)}${form}<button${a === "drop" ? ' class="g"' : ""}>${a === "post" ? "Post it" : "Drop it"}</button></form>`);
  }
  if (a === "drop") {
    await queue(event, (store) => Q.drop(store, rv.id));
    return page("Dropped", `<h1>Dropped</h1><p>It won’t go up.</p>${card(rv)}`);
  }
  const r = await Q.publish(rv);
  if (r === "posted" || r === "already") {
    await queue(event, (store) => Q.drop(store, rv.id));
    return page("Posted", `<h1>${r === "posted" ? "Posted" : "Already up"}</h1><p>It’s on ${where(rv)} once the site finishes deploying, a few minutes.</p>${card(rv)}`);
  }
  if (r === "later") {
    const saved = await queue(event, async (store) => { const it = (await Q.get(store, rv.id)) || { id: rv.id, at: new Date().toISOString(), review: rv, flags: [] }; it.state = "ok"; it.review = rv; await Q.put(store, it); return true; });
    if (saved) return page("Posted", `<h1>Posted</h1><p>It goes on ${where(rv)} within the hour.</p>${card(rv)}`);
    return page("Didn’t post", `<h1>That didn’t post</h1><p>Open your dashboard and post it from there.</p>`);
  }
  return page("Didn’t post", `<h1>That didn’t post</h1><p>${escH(r)}. Tap back and try again, or post it from your dashboard.</p>`);
};
