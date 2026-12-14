"use strict";
// Video OKs from /cyclefor/ in the private queue (Dec 13, 2026; form privacy Phase 3): the page's copy (/api/ok) and the
// Netlify form's copy (submission-created) land on one entry, only Robert reads them on /dashboard/, and the hourly
// backstop never opens an issue. Against a store in memory — node --test tools/test/*.test.js
const test = require("node:test");
const assert = require("node:assert");
const path = require("path");
const O = require("../../netlify/functions/lib/ok-queue.js");
const T = require("../../netlify/functions/lib/training.js");
const ROOT = path.join(__dirname, "..", "..");

function memStore() {
  const m = new Map();
  return { m,
    async get(k, o) { if (!m.has(k)) return null; const v = m.get(k); return o && o.type === "json" ? JSON.parse(v) : v; },
    async set(k, v) { m.set(k, String(v)); }, async setJSON(k, v) { m.set(k, JSON.stringify(v)); },
    async delete(k) { m.delete(k); }, async getMetadata(k) { return m.has(k) ? { etag: "x" } : null; },
    async list(o) { const p = (o && o.prefix) || ""; return { blobs: [...m.keys()].filter((k) => k.startsWith(p)).map((key) => ({ key })) }; } };
}
function load(name, store) {
  const bp = path.join(ROOT, "netlify", "functions", "lib", "blobs.js"), fp = path.join(ROOT, "netlify", "functions", name + ".js");
  delete require.cache[fp];
  require.cache[bp] = { id: bp, filename: bp, loaded: true, exports: { connect() {}, store: () => store } };
  const fn = require(fp);
  delete require.cache[bp];
  return fn;
}
const SITE = { origin: "https://cycleforchange.org", "x-nf-client-connection-ip": "203.0.113.7", "content-type": "application/json" };
const OKID = "ok" + "a1b2c3d4e5f60718293a4b5c";
const PAGE = { ok_id: OKID, cycle_for: "my mom", name: "Sam", instagram: "sam.rides", post_link: "", release: "cyclefor-v2",
  agreed_at: "2026-12-13T21:00:00.000Z", has_clip: true, age_ok: true, people_ok: true, use_ok: true, "bot-field": "" };
const oks = (s) => [...s.m.keys()].filter((k) => k.startsWith("o/"));

test("the store is the live one only on the live site", () => {
  assert.strictEqual(O.storeName({ host: "cycleforchange.org" }), "oks");
  assert.strictEqual(O.storeName({ host: "deploy-preview-292--cycleforchange.netlify.app" }), "oks-preview");
  assert.strictEqual(O.storeForReferrer("https://cycleforchange.org/cyclefor/"), "oks");
  assert.strictEqual(O.storeForReferrer("https://deploy-preview-292--cycleforchange.netlify.app/cyclefor/"), "oks-preview");
});

test("/api/ok: the page's copy goes into the private queue, and only from the site's pages", async () => {
  const store = memStore(), fn = load("ok-in", store);
  const call = (body, headers = {}) => fn.handler({ httpMethod: "POST", headers: { ...SITE, ...headers }, body: JSON.stringify(body) });
  const r = await call(PAGE);
  assert.deepStrictEqual([r.statusCode, JSON.parse(r.body)], [200, { ok: true }]);
  const it = JSON.parse(store.m.get(`o/${OKID}`));
  assert.deepStrictEqual([it.name, it.answer, it.instagram, it.clip, it.state, it.src], ["Sam", "my mom", "sam.rides", true, "new", ["page"]]);
  assert.ok(!JSON.stringify(it).includes("203.0.113.7"));
  assert.strictEqual((await call(PAGE, { origin: "https://evil.example" })).statusCode, 403);
  assert.strictEqual((await call({ ...PAGE, use_ok: false })).statusCode, 400);
  assert.strictEqual((await call({ ...PAGE, ok_id: "../x" })).statusCode, 400);
  assert.strictEqual((await call({ ...PAGE, ok_id: "ok" + "f".repeat(24), "bot-field": "spam" })).statusCode, 200);
  assert.deepStrictEqual(oks(store), [`o/${OKID}`]);
  assert.strictEqual((await fn.handler({ httpMethod: "GET", headers: SITE })).statusCode, 405);
});

test("the Netlify form's copy lands on the same entry, never twice, and keeps the email out", async () => {
  const store = memStore(), page = load("ok-in", store), sc = load("submission-created", store);
  await page.handler({ httpMethod: "POST", headers: SITE, body: JSON.stringify(PAGE) });
  const payload = { form_name: "cycle-for", id: "6a0b1c2d3e4f5061728394a5", data: { ...PAGE, ok_id: OKID, age_ok: "yes", people_ok: "yes", use_ok: "yes",
    email: "sam@example.com", video: { filename: "clip.mp4", url: "https://netlify-forms.example/secret" }, referrer: "https://cycleforchange.org/cyclefor/" } };
  const r = await sc.handler({ body: JSON.stringify({ payload }) });
  assert.match(JSON.parse(r.body).note, /OK queued/);
  assert.deepStrictEqual(oks(store), [`o/${OKID}`]);
  const it = JSON.parse(store.m.get(`o/${OKID}`));
  assert.deepStrictEqual(it.src.sort(), ["form", "page"]);
  assert.ok(!/sam@example|secret/.test(JSON.stringify(it)));
  assert.match(JSON.parse((await sc.handler({ body: JSON.stringify({ payload }) })).body).note, /already in/);
  // without the page script there's no ok_id: the Netlify id names it
  const bare = { ...payload, id: "7a0b1c2d3e4f5061728394a6", data: { ...payload.data, ok_id: "" } };
  await sc.handler({ body: JSON.stringify({ payload: bare }) });
  assert.ok(store.m.has("o/nf7a0b1c2d3e4f5061728394a6"));
});

test("the dashboard: only Robert sees the OKs; Cleared keeps one, Drop takes it off his list", async () => {
  const store = memStore(), now = Date.now();
  const a = O.accept(PAGE, "page", OKID, now).item, b = O.accept({ ...PAGE, name: "Kim" }, "page", "ok" + "b".repeat(24), now + 1).item;
  await O.put(store, a); await O.put(store, b);
  const fn = load("dash", store);
  const call = async (body, headers = {}) => { const r = await fn.handler({ httpMethod: "POST", headers: { origin: "https://cycleforchange.org", ...headers }, body: JSON.stringify(body) }); return { status: r.statusCode, ...JSON.parse(r.body) }; };
  const sign = async (u) => { const s = T.newSession(u, now); await store.setJSON(s.key, s.rec); return { cookie: `${T.COOKIE}=${s.token}` }; };
  assert.strictEqual((await call({ op: "oks-list" })).status, 401);
  assert.strictEqual((await call({ op: "oks-list" }, await sign("john"))).status, 403);
  const me = await sign("robert");
  assert.strictEqual((await call({ op: "home" }, me)).oks, 2);
  const list = await call({ op: "oks-list" }, me);
  assert.deepStrictEqual(list.items.map((x) => x.name), ["Sam", "Kim"]);
  assert.match(list.forms, /^https:\/\/app\.netlify\.com\//);
  const c = await call({ op: "ok-clear", id: a.id }, me);
  assert.deepStrictEqual([c.state, c.item.state], ["cleared", "cleared"]);
  assert.strictEqual((await call({ op: "ok-drop", id: b.id }, me)).state, "dropped");
  assert.ok(!store.m.has(`o/${b.id}`));
  assert.strictEqual((await call({ op: "home" }, me)).oks, 0);
  assert.strictEqual((await call({ op: "ok-clear", id: "../x" }, me)).status, 400);
});

test("the hourly backstop: form entries in once, a dropped one never back, and no GitHub at all", async () => {
  const P = require("../cyclefor-pull.js");
  const store = memStore();
  const sub = { id: "8a0b1c2d3e4f5061728394a7", data: { cycle_for: "the view", name: "Ana", instagram: "@ana", age_ok: "yes", people_ok: "yes", use_ok: "yes", email: "ana@example.com" } };
  assert.deepStrictEqual(await P.takeIn(store, [sub, { id: "9a0b1c2d3e4f5061728394a8", data: { cycle_for: "x" } }]), { added: 1, skipped: 1 });
  assert.deepStrictEqual(await P.takeIn(store, [sub]), { added: 0, skipped: 0 });
  await O.drop(store, `nf${sub.id}`);
  assert.deepStrictEqual(await P.takeIn(store, [sub]), { added: 0, skipped: 0 });
  assert.ok(!/ana@example/.test([...store.m.values()].join(" ")));
  // an entry sent from a deploy preview (a test) never reaches the live queue
  const test = { id: "7a0b1c2d3e4f5061728394a6", data: { ...sub.data, name: "Test", referrer: "https://deploy-preview-292--cycleforchange.netlify.app/cyclefor/" } };
  assert.deepStrictEqual(await P.takeIn(store, [test]), { added: 0, skipped: 1 });
  assert.ok(!store.m.has(`o/nf${test.id}`));
});
