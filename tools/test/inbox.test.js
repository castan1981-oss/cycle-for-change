"use strict";
// Check-ins and routes in the private inbox (Dec 13, 2026; form privacy Phases 1 and 2): the page's copy (/api/inbox) and
// the Netlify form's copy (submission-created) land on one entry, only Robert reads them on /dashboard/, nothing a rider
// or host sent is kept beyond what he needs (no email, no photo, no file, no location), and the hourly backstops never
// open an issue. Against a store in memory — node --test tools/test/*.test.js
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const I = require("../../netlify/functions/lib/inbox.js");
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
// stores by name, so the check-ins and the routes stay apart the way they do on Netlify
function memStores() { const all = new Map(); return { all, store: (n) => { if (!all.has(n)) all.set(n, memStore()); return all.get(n); } }; }
function load(name, stores) {
  const bp = path.join(ROOT, "netlify", "functions", "lib", "blobs.js"), fp = path.join(ROOT, "netlify", "functions", name + ".js");
  delete require.cache[fp];
  require.cache[bp] = { id: bp, filename: bp, loaded: true, exports: { connect() {}, store: (n) => stores.store(n) } };
  const fn = require(fp);
  delete require.cache[bp];
  return fn;
}
const SITE = { origin: "https://cycleforchange.org", host: "cycleforchange.org", "x-nf-client-connection-ip": "203.0.113.9", "content-type": "application/json" };
const CI = "ci" + "a1b2c3d4e5f60718293a4b5c", RT = "rt" + "a1b2c3d4e5f60718293a4b5c";
const RIDE = "scottsdale-az-scottsdale-cycling-saturday-ride";
const CHANGED = { kind: "checkin", id: CI, ride: RIDE, status: "changed", what: "The start time", note: "Rolls at 6:30 now. Text me 480-555-0100 or a@b.co, https://x.co",
  at: "2026-12-12T06:41-07:00", page: "/ride/?r=" + RIDE + " · 0.4 mi from the start", photos: 0, clip: false, "bot-field": "" };
const ROUTE = { kind: "route", id: RT, ride: RIDE, route_link: "https://ridewithgps.com/routes/123", pace_lo: "21", pace_hi: "19", drop: "regroup",
  regroup: "Rio Verde", weekly: "once", name: "Dave", role: "I lead it", email: "dave@example.com", file: { name: "og-bos.gpx", size: 40960 }, "bot-field": "" };
const items = (s) => [...s.m.keys()].filter((k) => k.startsWith("i/"));

test("the store is the live one only on the live site, by kind", () => {
  assert.strictEqual(I.storeName("checkin", { host: "cycleforchange.org" }), "checkins");
  assert.strictEqual(I.storeName("route", { "x-nf-deploy-context": "production" }), "routes");
  assert.strictEqual(I.storeName("route", { host: "deploy-preview-293--cycleforchange.netlify.app" }), "routes-preview");
  assert.strictEqual(I.storeForReferrer("checkin", "https://cycleforchange.org/ride/"), "checkins");
  assert.strictEqual(I.storeForReferrer("checkin", "https://deploy-preview-293--cycleforchange.netlify.app/ride/"), "checkins-preview");
  assert.strictEqual(I.kindOfForm("ride-checkin"), "checkin");
  assert.strictEqual(I.kindOfForm("ride-route"), "route");
  assert.strictEqual(I.kindOfForm("cycle-for"), null);
});

test("a check-in: a plain yes isn't kept; a change or photos are, with no contact details and no location", () => {
  const now = Date.parse("2026-12-12T13:45:00Z");
  assert.deepStrictEqual(I.accept("checkin", { ...CHANGED, status: "rolling" }, "page", CI, now), { ok: true, skip: "plain" });
  const a = I.accept("checkin", CHANGED, "page", CI, now);
  assert.ok(a.ok && a.item);
  assert.deepStrictEqual([a.item.status, a.item.what, a.item.near, a.item.via, a.item.when], ["changed", "The start time", "0.4 mi from the start", "code", "Dec 12, 6:41 am"]);
  assert.match(a.item.note, /^Rolls at 6:30 now\. Text me/);
  assert.ok(!/555|a@b\.co|x\.co/.test(a.item.note));
  // anything that isn't the page's own rounded words is "no location"
  assert.strictEqual(I.accept("checkin", { ...CHANGED, page: "/ride/ · 33.4942,-111.9261" }, "page", CI, now).item.near, "no location");
  // Netlify's copy counts the files it holds; the inbox keeps only the count
  const f = I.accept("checkin", { ...CHANGED, status: "media", photo1: { filename: "photo1.jpg", url: "https://forms.example/secret" }, photo3: "https://forms.example/p3.jpg", video: { filename: "clip.mp4", url: "https://forms.example/v" } }, "form", "nf" + "c".repeat(24), now);
  assert.deepStrictEqual([f.item.status, f.item.photos, f.item.clip], ["media", 2, true]);
  assert.ok(!/forms\.example|secret/.test(JSON.stringify(f.item)));
  assert.deepStrictEqual(I.accept("checkin", { ...CHANGED, status: "media" }, "form", "nf" + "c".repeat(24), now), { ok: true, skip: "plain" });
  assert.strictEqual(I.accept("checkin", { ...CHANGED, ride: "../x" }, "page", CI, now).reason, "ride");
  assert.strictEqual(I.accept("checkin", CHANGED, "page", "../x", now).reason, "id");
  assert.deepStrictEqual(I.accept("checkin", { ...CHANGED, "bot-field": "x" }, "page", CI, now), { ok: true, skip: "bot" });
});

test("a route: the file's name and size, a link only to a route site, the pace in order, never the email", () => {
  const now = Date.now();
  const a = I.accept("route", ROUTE, "page", RT, now);
  assert.deepStrictEqual([a.item.name, a.item.role, a.item.file, a.item.link, a.item.pace, a.item.drop, a.item.regroup, a.item.weekly],
    ["Dave", "I lead it", { name: "og-bos.gpx", kb: 40 }, "https://ridewithgps.com/routes/123", [19, 21], "regroup", "Rio Verde", "once"]);
  assert.ok(!/dave@example/.test(JSON.stringify(a.item)));
  const spam = I.accept("route", { ...ROUTE, file: null, route_link: "https://spam.example/x" }, "page", RT, now).item;
  assert.deepStrictEqual([spam.link, spam.other], ["", true]);
  assert.strictEqual(I.accept("route", { ...ROUTE, file: null, route_link: "" }, "page", RT, now).reason, "route");
  assert.strictEqual(I.accept("route", { ...ROUTE, name: "" }, "page", RT, now).reason, "name");
  const form = I.accept("route", { ...ROUTE, file: undefined, route_file: { filename: "loop.gpx", size: 2048, url: "https://forms.example/secret" } }, "form", "nf" + "d".repeat(24), now).item;
  assert.deepStrictEqual(form.file, { name: "loop.gpx", kb: 2 });
  assert.ok(!/forms\.example/.test(JSON.stringify(form)));
});

test("/api/inbox: the page's copy goes into the private inbox, and only from the site's pages", async () => {
  const stores = memStores(), fn = load("inbox-in", stores);
  const call = (body, headers = {}) => fn.handler({ httpMethod: "POST", headers: { ...SITE, ...headers }, body: JSON.stringify(body) });
  assert.deepStrictEqual([(await call(CHANGED)).statusCode, (await call(ROUTE)).statusCode], [200, 200]);
  const ci = stores.store("checkins"), rt = stores.store("routes");
  assert.deepStrictEqual([items(ci), items(rt)], [[`i/${CI}`], [`i/${RT}`]]);
  assert.ok(!JSON.stringify([...ci.m.values(), ...rt.m.values()]).includes("203.0.113.9"));
  assert.strictEqual((await call(CHANGED, { origin: "https://evil.example" })).statusCode, 403);
  assert.strictEqual((await call({ ...CHANGED, kind: "x" })).statusCode, 400);
  assert.strictEqual((await call({ ...CHANGED, id: RT })).statusCode, 400);          // a route's id on a check-in
  assert.strictEqual((await call({ ...CHANGED, id: "ci" + "e".repeat(24), status: "rolling" })).statusCode, 200);   // a plain yes: fine, not kept
  assert.deepStrictEqual(items(ci), [`i/${CI}`]);
  assert.strictEqual((await fn.handler({ httpMethod: "GET", headers: SITE })).statusCode, 405);
  // a preview writes to the preview's inbox
  await call({ ...ROUTE, id: "rt" + "9".repeat(24) }, { host: "deploy-preview-293--cycleforchange.netlify.app", origin: "https://deploy-preview-293--cycleforchange.netlify.app" });
  assert.deepStrictEqual(items(stores.store("routes-preview")), ["i/rt" + "9".repeat(24)]);
  // one connection, a few an hour
  let last = 0;
  for (let i = 0; i < I.PER_HOUR + 2; i++) last = (await call({ ...CHANGED, id: "ci" + String(i).padStart(24, "0") })).statusCode;
  assert.strictEqual(last, 429);
});

test("the Netlify form's copy lands on the same entry, never twice; with no page script the Netlify id names it", async () => {
  const stores = memStores(), page = load("inbox-in", stores), sc = load("submission-created", stores);
  await page.handler({ httpMethod: "POST", headers: SITE, body: JSON.stringify(CHANGED) });
  const payload = { form_name: "ride-checkin", id: "6a0b1c2d3e4f5061728394a5", data: { ...CHANGED, ci_id: CI, photo1: { filename: "p.jpg", url: "https://forms.example/secret" },
    referrer: "https://cycleforchange.org/ride/?r=" + RIDE } };
  const r = await sc.handler({ body: JSON.stringify({ payload }) });
  assert.match(JSON.parse(r.body).note, /checkin queued/);
  const ci = stores.store("checkins");
  assert.deepStrictEqual(items(ci), [`i/${CI}`]);
  const it = JSON.parse(ci.m.get(`i/${CI}`));
  assert.deepStrictEqual([it.src.sort(), it.photos], [["form", "page"], 1]);
  assert.ok(!/secret/.test(JSON.stringify(it)));
  assert.match(JSON.parse((await sc.handler({ body: JSON.stringify({ payload }) })).body).note, /already in/);
  const bare = { form_name: "ride-route", id: "7a0b1c2d3e4f5061728394a6", data: { ...ROUTE, route_id: "", file: undefined, route_file: { filename: "a.gpx", size: 1024 }, referrer: "https://cycleforchange.org/rides/" + RIDE + "/" } };
  await sc.handler({ body: JSON.stringify({ payload: bare }) });
  assert.ok(stores.store("routes").m.has("i/nf7a0b1c2d3e4f5061728394a6"));
  assert.ok(!/dave@example/.test([...stores.store("routes").m.values()].join(" ")));
  // a test from a deploy preview goes to the preview's inbox, never the live one
  const pv = { form_name: "ride-route", id: "8a0b1c2d3e4f5061728394a7", data: { ...bare.data, referrer: "https://deploy-preview-293--cycleforchange.netlify.app/rides/x/" } };
  await sc.handler({ body: JSON.stringify({ payload: pv }) });
  assert.ok(stores.store("routes-preview").m.has("i/nf8a0b1c2d3e4f5061728394a7"));
  assert.ok(!stores.store("routes").m.has("i/nf8a0b1c2d3e4f5061728394a7"));
});

test("the dashboard: only Robert sees the inbox; Done keeps one, Drop takes it off his list", async () => {
  const stores = memStores(), now = Date.now();
  await I.put(stores.store("checkins"), I.accept("checkin", CHANGED, "page", CI, now).item);
  await I.put(stores.store("routes"), I.accept("route", ROUTE, "page", RT, now).item);
  const fn = load("dash", stores), dash = stores.store("dash");
  const call = async (body, headers = {}) => { const r = await fn.handler({ httpMethod: "POST", headers: { origin: "https://cycleforchange.org", host: "cycleforchange.org", ...headers }, body: JSON.stringify(body) }); return { status: r.statusCode, ...JSON.parse(r.body) }; };
  const sign = async (u) => { const s = T.newSession(u, now); await dash.setJSON(s.key, s.rec); await stores.store("training").setJSON(s.key, s.rec); return { cookie: `${T.COOKIE}=${s.token}` }; };
  assert.strictEqual((await call({ op: "inbox-list" })).status, 401);
  assert.strictEqual((await call({ op: "inbox-list" }, await sign("john"))).status, 403);
  const me = await sign("robert");
  assert.strictEqual((await call({ op: "home" }, me)).inbox, 2);
  const list = await call({ op: "inbox-list" }, me);
  assert.deepStrictEqual([list.checkin.length, list.route.length], [1, 1]);
  assert.match(list.forms, /^https:\/\/app\.netlify\.com\//);
  const d = await call({ op: "inbox-done", kind: "checkin", id: CI }, me);
  assert.deepStrictEqual([d.state, d.item.state], ["done", "done"]);
  assert.strictEqual((await call({ op: "inbox-drop", kind: "route", id: RT }, me)).state, "dropped");
  assert.ok(!stores.store("routes").m.has(`i/${RT}`));
  assert.strictEqual((await call({ op: "home" }, me)).inbox, 0);
  assert.strictEqual((await call({ op: "inbox-done", kind: "route", id: CI }, me)).status, 400);
  assert.strictEqual((await call({ op: "inbox-drop", kind: "checkin", id: "../x" }, me)).status, 400);
});

test("the hourly backstops: form entries in once, a dropped one never back, a preview's never, and no GitHub at all", async () => {
  const store = memStore();
  const sub = { id: "8a0b1c2d3e4f5061728394a7", data: { ...CHANGED, ci_id: "", referrer: "https://cycleforchange.org/ride/" } };
  const plain = { id: "9a0b1c2d3e4f5061728394a8", data: { ...CHANGED, status: "rolling", referrer: "https://cycleforchange.org/ride/" } };
  const pv = { id: "7a0b1c2d3e4f5061728394a6", data: { ...CHANGED, referrer: "https://deploy-preview-293--cycleforchange.netlify.app/ride/" } };
  assert.deepStrictEqual(await I.takeIn("checkin", store, [sub, plain, pv]), { added: 1, skipped: 2 });
  assert.deepStrictEqual(await I.takeIn("checkin", store, [sub, plain, pv]), { added: 0, skipped: 0 });
  await I.drop(store, "checkin", `nf${sub.id}`);
  assert.deepStrictEqual(await I.takeIn("checkin", store, [sub]), { added: 0, skipped: 0 });
  for (const f of ["checkins-pull.js", "routes-pull.js", "inbox-pull.js"]) {
    const src = fs.readFileSync(path.join(ROOT, "tools", f), "utf8");
    assert.ok(!/api\.github\.com|\/issues|GH_TOKEN/.test(src), `${f} must never reach GitHub`);
  }
});

test("the pages send words only: no file, photo, clip or email in the copy to /api/inbox", () => {
  const ci = fs.readFileSync(path.join(ROOT, "cfc-site", "ride", "ride.js"), "utf8");
  const sent = ci.slice(ci.indexOf('fetch("/api/inbox"'), ci.indexOf('fetch("/api/inbox"') + 400);
  assert.ok(sent.length > 100 && !/blob|files\b|email|lat|lng/.test(sent), "the check-in's copy");
  const rt = fs.readFileSync(path.join(ROOT, "cfc-site", "rides", "ride.js"), "utf8");
  const copy = rt.slice(rt.indexOf("var copy = {"), rt.indexOf("};", rt.indexOf("var copy = {")));
  assert.ok(copy.length > 100 && !/email/.test(copy) && /file: hasFile \? \{ name: file\.files\[0\]\.name, size: file\.files\[0\]\.size \}/.test(copy), "the route's copy");
  // the forms carry the id field, so Netlify keeps it and both copies meet
  assert.match(fs.readFileSync(path.join(ROOT, "cfc-site", "ride", "index.html"), "utf8"), /<input name="ci_id">/);
  assert.match(fs.readFileSync(path.join(ROOT, "tools", "build-rides.js"), "utf8"), /<input type="hidden" name="route_id" value="">/);
});
