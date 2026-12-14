// netlify/functions/submission-created.js
// Netlify runs a function with this exact name after every verified form submission
// (https://docs.netlify.com/forms/notifications/#event-triggered-functions).
//
// Oct 9, 2026: the site sends no email to visitors (Robert's call). The mile-updates signup is gone from the footer
// and its welcome email with it.
//
// Dec 13, 2026 (Cadence's Ruling 010-A): reviews no longer come in as Netlify forms. The review page and the check-in
// send to /api/review (review-in.js), which puts them in the private queue Robert reads on /dashboard/. The two old
// review forms ("ride-review", on ride pages until Dec 13, and "review", on the staging review page for a day) can still
// get an entry from a page someone kept open. That entry goes into the same private queue here (and to Robert's inbox
// when the email is set up), never into a public issue. If this can't reach the queue, the hourly
// tools/reviews-pull.js takes it in.
// Video OKs from /cyclefor/ (form "cycle-for"; form privacy Phase 3): the OK's words go into the private OK queue Robert
// reads on /dashboard/ (lib/ok-queue.js), on the page's own id when it sent one, so this copy and the page's land on one
// entry. The record and the clip stay in Netlify Forms. Never an issue. If this can't reach the queue, the page's copy
// (/api/ok) or the hourly tools/cyclefor-pull.js does.
// Check-ins from /ride/ (form "ride-checkin") and routes from a ride page (form "ride-route"; form privacy Phases 1 and
// 2): the entry's words go into the private inbox Robert reads on /dashboard/ (lib/inbox.js), on the page's own id when
// it sent one, so this copy and the page's (/api/inbox) land on one entry. A plain "yes, it's rolling" isn't kept. The
// record, the photos, the clip and the route file stay in Netlify Forms. Never an issue. If this can't reach the inbox,
// the page's copy or the hourly tools/checkins-pull.js / routes-pull.js does. Other forms pass through untouched.
// Always answers 200 so Netlify never retries.

const Q = require("./lib/review-queue.js");
const O = require("./lib/ok-queue.js");
const I = require("./lib/inbox.js");
const M = require("./lib/review-mail.js");
const RV = require("../../tools/lib/reviews.js");
const blobs = require("./lib/blobs");

exports.handler = async (event) => {
  const ok = (note) => ({ statusCode: 200, body: JSON.stringify({ ok: true, note }) });
  let payload;
  try { payload = JSON.parse((event && event.body) || "{}").payload || {}; } catch (_) { return ok("no payload"); }
  if (payload.form_name === "cycle-for") return videoOk(event, payload, ok);
  const kind = I.kindOfForm(payload.form_name);
  if (kind) return inbox(event, kind, payload, ok);
  if (payload.form_name !== "ride-review" && payload.form_name !== "review") return ok("not a review");

  const c = RV.clean({ id: payload.id, created_at: payload.created_at, data: payload.data || {} }, Q.SETS);
  if (!c.ok) return ok(`not a review: ${c.reason}`);
  let queued = false;
  try {
    blobs.connect(event);
    const store = blobs.store(Q.storeForReferrer(payload.data && payload.data.referrer));   // a preview's entry (a test) stays in the preview's queue
    if (!(await store.getMetadata(`seen/${c.review.id}`))) {
      await Q.put(store, { id: c.review.id, at: new Date().toISOString(), state: "new", review: c.review, flags: c.flags, from: payload.form_name });
      await store.set(`seen/${c.review.id}`, "1");
    }
    queued = true;
  } catch (_) { /* the hourly pull takes it in */ }
  let mail = "skipped";
  try { mail = await M.notify(c.review, c.flags, { email: payload.data && payload.data.email }); } catch (_) { /* fine */ }
  return ok(`review ${queued ? "queued" : "left for the hourly pull"}; email ${mail}`);
};

async function videoOk(event, payload, ok) {
  const d = payload.data || {};
  const id = O.okId(d.ok_id) ? d.ok_id : O.subId(String(payload.id || "")) ? `nf${payload.id}` : "";
  const a = O.accept(d, "form", id, Date.now());
  if (!a.ok || a.bot) return ok(`not an OK: ${a.bot ? "bot" : a.reason}`);
  try {
    blobs.connect(event);
    const store = blobs.store(O.storeForReferrer(d.referrer));
    if (O.subId(String(payload.id || "")) && (await store.getMetadata(`seen/${payload.id}`))) return ok("OK already in");
    await O.put(store, a.item);
    if (O.subId(String(payload.id || ""))) await store.set(`seen/${payload.id}`, "1");
    return ok("OK queued");
  } catch (_) {
    return ok("OK left for the page's copy or the hourly pull");
  }
}

async function inbox(event, kind, payload, ok) {
  const d = payload.data || {};
  const sid = String(payload.id || "");
  if (!I.subId(sid)) return ok(`not a ${kind}: id`);
  try {
    blobs.connect(event);
    const store = blobs.store(I.storeForReferrer(kind, d.referrer));
    // takeIn skips a preview's entry on the live store; here the store already follows the page it came from
    const field = kind === "checkin" ? d.ci_id : d.route_id;
    if (await store.getMetadata(`seen/${sid}`)) return ok(`${kind} already in`);
    const a = I.accept(kind, d, "form", I.pageId(kind, field) ? field : `nf${sid}`, Date.now());
    if (a.ok && a.item) await I.put(store, a.item);
    await store.set(`seen/${sid}`, "1");
    return ok(a.ok && a.item ? `${kind} queued` : `${kind} not kept: ${a.skip || a.reason}`);
  } catch (_) {
    return ok(`${kind} left for the page's copy or the hourly pull`);
  }
}
