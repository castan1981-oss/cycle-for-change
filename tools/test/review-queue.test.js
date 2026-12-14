"use strict";
// The private review queue (Dec 13, 2026; Cadence's Ruling 010-A): a review goes from /api/review into a store only
// Robert reads, he posts or drops it on /dashboard/, and the hourly job puts what he posted into
// data/ride-reviews.json. Nothing unread reaches GitHub. Against a store in memory — node --test tools/test/*.test.js
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs"), os = require("os"), path = require("path");
const Q = require("../../netlify/functions/lib/review-queue.js");
const T = require("../../netlify/functions/lib/training.js");
const RV = require("../lib/reviews.js");
const ROOT = path.join(__dirname, "..", "..");
delete process.env.GITHUB_TOKEN; delete process.env.RESEND_API_KEY;

function memStore() {
  const m = new Map();
  return { m,
    async get(k, o) { if (!m.has(k)) return null; const v = m.get(k); return o && o.type === "json" ? JSON.parse(v) : v; },
    async set(k, v) { m.set(k, String(v)); }, async setJSON(k, v) { m.set(k, JSON.stringify(v)); },
    async delete(k) { m.delete(k); }, async getMetadata(k) { return m.has(k) ? { etag: "x" } : null; },
    async list(o) { const p = (o && o.prefix) || ""; return { blobs: [...m.keys()].filter((k) => k.startsWith(p)).map((key) => ({ key, etag: "x" })), directories: [] }; } };
}
// load a function with lib/blobs swapped for the store in memory
function load(fnName, store) {
  const blobsPath = path.join(ROOT, "netlify", "functions", "lib", "blobs.js");
  const fnPath = path.join(ROOT, "netlify", "functions", fnName + ".js");
  delete require.cache[fnPath];
  require.cache[blobsPath] = { id: blobsPath, filename: blobsPath, loaded: true, exports: { connect() {}, store: () => store } };
  const fn = require(fnPath);
  delete require.cache[blobsPath];
  return fn;
}
const RIDE = { v: "2", kind: "ride", ride: "scottsdale-az-scottsdale-cycling-saturday-ride", pace: "right", regroup: "sometimes", welcome: "yes", again: "yes", words: "Ask for the regroup at the top." };
const SITE = { origin: "https://cycleforchange.org", "x-nf-client-connection-ip": "203.0.113.9" };
const queued = (store) => [...store.m.keys()].filter((k) => k.startsWith("q/"));

test("the store is the live one only on the live site; a preview never feeds the site", () => {
  assert.strictEqual(Q.storeName({ "x-nf-deploy-context": "production" }), "reviews");
  assert.strictEqual(Q.storeName({ host: "cycleforchange.org" }), "reviews");
  assert.strictEqual(Q.storeName({ host: "deploy-preview-288--cycleforchange.netlify.app" }), "reviews-preview");
  const src = fs.readFileSync(path.join(ROOT, "tools", "reviews-pull.js"), "utf8");
  assert.match(src, /getStore\(\{ name: "reviews", siteID/);
});
test("accept: a race's e_ fields, the bot field, a missing answer, a typed ride", () => {
  const now = Date.parse("2026-12-13T22:00:00Z");
  const ev = Q.accept({ v: "2", kind: "event", ride: "el-tour-de-tucson", e_course: "yes", e_run: "mostly", e_welcome: "yes", e_again: "maybe", course: "no" }, now);
  assert.ok(ev.ok, ev.reason);
  assert.deepStrictEqual([ev.item.review.course, ev.item.review.run, ev.item.review.again], ["yes", "mostly", "maybe"]);
  assert.strictEqual(ev.item.state, "new");
  assert.ok(Q.idOk(ev.item.id));
  assert.deepStrictEqual(Q.accept({ ...RIDE, "bot-field": "x" }, now), { ok: true, bot: true });
  assert.match(Q.accept({ ...RIDE, regroup: "" }, now).reason, /^no answer/);
  const typed = Q.accept({ ...RIDE, ride: "", ride_said: "TSR Scottsdale" }, now);
  assert.ok(typed.ok && typed.item.review.slug === null && typed.item.review.said === "TSR Scottsdale");
  assert.ok(!("name" in Q.accept({ ...RIDE, name: "Dana", email: "d@x.com" }, now).item.review));
});
test("pickSlug: a page address or a slug, of the right kind", () => {
  assert.strictEqual(Q.pickSlug("https://cycleforchange.org/rides/scottsdale-az-tsr/#reviews", "ride"), "scottsdale-az-tsr");
  assert.strictEqual(Q.pickSlug("/events/el-tour-de-tucson/", "event"), "el-tour-de-tucson");
  assert.strictEqual(Q.pickSlug("https://cycleforchange.org/review/?race=rez-gravel", "event"), "rez-gravel");
  assert.strictEqual(Q.pickSlug("el-tour-de-tucson", "event"), "el-tour-de-tucson");
  assert.strictEqual(Q.pickSlug("/events/el-tour-de-tucson/", "ride"), null);
  assert.strictEqual(Q.pickSlug("../../etc", "ride"), null);
  assert.strictEqual(Q.pickSlug("", "ride"), null);
});

test("/api/review: a review goes into the private queue and nowhere else", async () => {
  const store = memStore(), fn = load("review-in", store);
  const call = (body, headers = {}, form = false) => fn.handler({ httpMethod: "POST", headers: { ...SITE, "content-type": form ? "application/x-www-form-urlencoded" : "application/json", ...headers },
    body: form ? new URLSearchParams(body).toString() : JSON.stringify(body) });
  const r = await call(RIDE);
  assert.strictEqual(r.statusCode, 200);
  assert.deepStrictEqual(JSON.parse(r.body), { ok: true, kind: "ride", typed: false });
  assert.strictEqual(queued(store).length, 1);
  const it = JSON.parse(store.m.get(queued(store)[0]));
  assert.strictEqual(it.review.words, "Ask for the regroup at the top.");
  assert.ok(!JSON.stringify(it).includes("203.0.113.9"));                    // the address is never kept with a review
  // without the page script: a plain form post lands on the thanks page
  const f = await call({ ...RIDE, ride: "", ride_said: "TSR" }, {}, true);
  assert.strictEqual(f.statusCode, 303); assert.strictEqual(f.headers.Location, "/review/thanks/");
  // something missing, without the script: a page that says what, and the way back (never a loop)
  const miss = await call({ ...RIDE, welcome: "" }, {}, true);
  assert.strictEqual(miss.statusCode, 400);
  assert.match(miss.body, /“Did you feel welcome\?” still needs a tap/);
  assert.match(miss.body, /href="\/review\/"/);
  // the bot gets thanks and nothing is kept
  assert.strictEqual((await call({ ...RIDE, "bot-field": "spam" }, {}, true)).statusCode, 303);
  assert.strictEqual(queued(store).length, 2);
  // only from the site's own pages
  assert.strictEqual((await call(RIDE, { origin: "https://evil.example" })).statusCode, 403);
  assert.strictEqual((await fn.handler({ httpMethod: "GET", headers: SITE })).statusCode, 405);
});
test("/api/review: one connection gets twelve an hour", async () => {
  const store = memStore(), fn = load("review-in", store);
  let last;
  for (let i = 0; i <= Q.PER_HOUR; i++) last = await fn.handler({ httpMethod: "POST", headers: { ...SITE, "content-type": "application/json" }, body: JSON.stringify(RIDE) });
  assert.strictEqual(last.statusCode, 429);
  assert.strictEqual(queued(store).length, Q.PER_HOUR);
  const other = await fn.handler({ httpMethod: "POST", headers: { ...SITE, "x-nf-client-connection-ip": "198.51.100.4", "content-type": "application/json" }, body: JSON.stringify(RIDE) });
  assert.strictEqual(other.statusCode, 200);
});

test("the dashboard: only Robert reads the queue; post, drop, and a typed ride he names", async () => {
  const store = memStore();
  const now = Date.now();
  const a = Q.accept(RIDE, now).item, b = Q.accept({ ...RIDE, ride: "", ride_said: "the Saturday one" }, now + 1).item, c = Q.accept(RIDE, now + 2).item;
  for (const it of [a, b, c]) await Q.put(store, it);
  const fn = load("dash", store);
  const call = async (body, headers = {}) => { const r = await fn.handler({ httpMethod: "POST", headers: { origin: "https://cycleforchange.org", ...headers }, body: JSON.stringify(body) }); return { status: r.statusCode, ...JSON.parse(r.body) }; };
  const sign = async (u) => { const s = T.newSession(u, now); await store.setJSON(s.key, s.rec); return { cookie: `${T.COOKIE}=${s.token}` }; };
  assert.strictEqual((await call({ op: "reviews-list" })).status, 401);
  assert.strictEqual((await call({ op: "reviews-list" }, await sign("john"))).status, 403);   // the coach sees none of it
  const me = await sign("robert");
  const home = await call({ op: "home" }, me);
  assert.strictEqual(home.reviews, 3);
  const list = await call({ op: "reviews-list" }, me);
  assert.deepStrictEqual(list.items.map((x) => x.id), [a.id, b.id, c.id]);
  // post one: no GITHUB_TOKEN here, so it's approved and waits for the hourly job
  const p = await call({ op: "review-post", id: a.id }, me);
  assert.deepStrictEqual([p.status, p.state], [200, "ok"]);
  // the typed one needs its ride first
  assert.strictEqual((await call({ op: "review-post", id: b.id }, me)).error, "slug");
  const pb = await call({ op: "review-post", id: b.id, slug: "https://cycleforchange.org/rides/scottsdale-az-scottsdale-cycling-saturday-ride/" }, me);
  assert.strictEqual(pb.state, "ok");
  const got = JSON.parse(store.m.get(`q/${b.id}`)).review;
  assert.strictEqual(got.slug, "scottsdale-az-scottsdale-cycling-saturday-ride"); assert.ok(!("said" in got));
  // drop one: gone
  assert.strictEqual((await call({ op: "review-drop", id: c.id }, me)).state, "dropped");
  assert.ok(!store.m.has(`q/${c.id}`));
  assert.strictEqual((await call({ op: "home" }, me)).reviews, 0);
});

test("the hourly job: old form entries in once, what he posted out to the file, then cleared; nothing to GitHub issues", async () => {
  const P = require("../reviews-pull.js");
  const src = fs.readFileSync(path.join(ROOT, "tools", "reviews-pull.js"), "utf8");
  assert.ok(!/\/issues/.test(src));
  assert.ok(!/console\.log\([^)]*(words|slug|\.id)\b/.test(src));             // the Action's log is public: counts only
  const store = memStore();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rq-")), file = path.join(dir, "r.json");
  fs.writeFileSync(file, "[]");
  const real = path.join(ROOT, "data", "ride-reviews.json");
  const sub = { id: "64f1a2b3c4d5e6f708192a3b", created_at: "2026-12-13T16:02:00.000Z", data: { ride: "scottsdale-az-bicycle-haus-friday-shop-ride", again: "yes", pace: "right", name: "Dana", from: "Tempe", words: "Nobody made me feel new. They waited at the top.", email: "dana@example.com" } };
  const first = await P.takeIn(store, [sub]);
  assert.deepStrictEqual(first, { added: 1, skipped: 0 });
  assert.deepStrictEqual(await P.takeIn(store, [sub]), { added: 0, skipped: 0 });       // once
  const it = JSON.parse(store.m.get(`q/${sub.id}`));
  assert.ok(!JSON.stringify(it).includes("dana@example.com"));                          // the email stays in Netlify
  await Q.drop(store, sub.id);
  assert.deepStrictEqual(await P.takeIn(store, [sub]), { added: 0, skipped: 0 });       // a dropped one never comes back
  // an entry from the staging review form (a deploy preview) never reaches the live queue
  const staging = { ...sub, id: "64f1a2b3c4d5e6f708192a3c", data: { ...sub.data, referrer: "https://deploy-preview-288--cycleforchange.netlify.app/review/" } };
  assert.deepStrictEqual(await P.takeIn(store, [staging]), { added: 0, skipped: 1 });
  assert.ok(!store.m.has(`q/${staging.id}`));
  // he posts one on the dashboard (state ok) → the file, checked against the repo's lists → cleared
  const ok = Q.accept(RIDE, Date.parse("2026-12-13T22:00:00Z")).item;
  ok.state = "ok"; await Q.put(store, ok);
  const unread = Q.accept(RIDE, Date.parse("2026-12-13T22:05:00Z")).item; await Q.put(store, unread);
  const lists = { rides: new Set([RIDE.ride]), events: new Set() };
  assert.deepStrictEqual(await P.publish(store, file, lists), { added: 1, held: 0 });
  const out = JSON.parse(fs.readFileSync(file, "utf8"));
  assert.strictEqual(out.length, 1); assert.strictEqual(out[0].id, ok.id); assert.ok(out[0].posted);
  assert.deepStrictEqual(await P.publish(store, file, lists), { added: 0, held: 0 });   // never twice
  assert.deepStrictEqual(await P.publish(store, file, { rides: new Set(), events: new Set() }), { added: 0, held: 0 });
  assert.deepStrictEqual(await P.done(store, file), { cleared: 1 });
  assert.deepStrictEqual(queued(store), [`q/${unread.id}`]);                            // the unread one stays private
  assert.ok(fs.existsSync(real));
});

test("an old Netlify review form entry goes to the private queue, not an issue", async () => {
  const store = memStore(), fn = load("submission-created", store);
  const payload = { form_name: "ride-review", id: "74f1a2b3c4d5e6f708192a3c", created_at: "2026-12-13T21:02:00.000Z",
    data: { ride: "scottsdale-az-bicycle-haus-friday-shop-ride", again: "yes", pace: "right", name: "Dana", from: "Tempe", words: "Nobody made me feel new. They waited at the top." } };
  const r = await fn.handler({ body: JSON.stringify({ payload }) });
  assert.match(JSON.parse(r.body).note, /queued/);
  assert.ok(store.m.has(`q/${payload.id}`) && store.m.has(`seen/${payload.id}`));
  assert.match(JSON.parse((await fn.handler({ body: JSON.stringify({ payload: { form_name: "contact" } }) })).body).note, /not a review/);
});

// Dec 13, 2026: no GitHub key in Netlify. A review he posts waits as "ok"; the hourly job reads /api/reviews/approved and
// commits it with the Action's own token. That list carries approved reviews only, as they'll go on the page.
test("/api/reviews/approved: only what he approved, as it goes on the page; posted ones leave the queue", async () => {
  const store = memStore(), now = Date.parse("2026-12-13T22:00:00Z");
  const ok = Q.accept(RIDE, now).item; ok.state = "ok"; ok.okAt = "2026-12-13T22:10:00.000Z"; ok.flags = ["a flag"]; await Q.put(store, ok);
  const typed = Q.accept({ ...RIDE, ride: "", ride_said: "TSR" }, now + 1).item; typed.state = "ok"; typed.review.slug = RIDE.ride; await Q.put(store, typed);
  const unread = Q.accept({ ...RIDE, words: "Not read yet." }, now + 2).item; await Q.put(store, unread);
  const done = Q.accept(RIDE, now + 3).item; done.state = "ok"; await Q.put(store, done);
  const realFetch = global.fetch;
  global.fetch = async (url) => ({ ok: /raw\.githubusercontent\.com\/castan1981-oss\/cycle-for-change\/main\/data\/ride-reviews\.json$/.test(url),
    json: async () => [{ id: done.id }] });
  try {
    const fn = load("reviews-approved", store);
    const r = await fn.handler({ httpMethod: "GET", headers: { host: "cycleforchange.org" } });
    assert.strictEqual(r.statusCode, 200);
    const j = JSON.parse(r.body);
    assert.deepStrictEqual(j.items.map((x) => x.id).sort(), [ok.id, typed.id].sort());
    const body = JSON.stringify(j);
    assert.ok(!body.includes("Not read yet.") && !body.includes("a flag") && !body.includes('"said"'));
    assert.ok(!store.m.has(`q/${done.id}`));                                   // already on main: out of the queue
    assert.ok(store.m.has(`q/${unread.id}`));                                  // unread stays, and private
    assert.strictEqual((await fn.handler({ httpMethod: "POST", headers: {} })).statusCode, 405);
    // GitHub can't be reached: nothing is dropped on a guess
    global.fetch = async () => { throw new Error("offline"); };
    assert.strictEqual(JSON.parse((await fn.handler({ httpMethod: "GET", headers: { host: "cycleforchange.org" } })).body).items.length, 2);
  } finally { global.fetch = realFetch; }
});

test("the hourly job with no keys: approved reviews from the site's list into the file, re-checked, never twice", async () => {
  const P = require("../reviews-pull.js");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rq-")), file = path.join(dir, "r.json");
  fs.writeFileSync(file, "[]");
  const now = Date.parse("2026-12-13T22:00:00Z");
  const a = Q.accept(RIDE, now).item, b = Q.accept({ ...RIDE, ride: "not-a-listed-ride" }, now + 1).item;
  const forged = { id: "rv" + "f".repeat(24), review: { ...a.review, id: "rv" + "e".repeat(24) } };   // ids that don't match
  const site = { ok: true, items: [{ id: a.id, review: a.review }, { id: b.id, review: b.review }, forged] };
  const fake = async () => ({ ok: true, json: async () => site });
  const lists = { rides: new Set([RIDE.ride]), events: new Set() };
  assert.deepStrictEqual(await P.fromSite(fake, file, lists), { added: 1, held: 1 });
  const out = JSON.parse(fs.readFileSync(file, "utf8"));
  assert.deepStrictEqual(out.map((r) => r.id), [a.id]);
  assert.deepStrictEqual(await P.fromSite(fake, file, lists), { added: 0, held: 1 });
  await assert.rejects(P.fromSite(async () => ({ ok: false, status: 503 }), file, lists), /503/);
});
