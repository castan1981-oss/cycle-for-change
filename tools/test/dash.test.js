"use strict";
// /dashboard/ (Nov 29, 2026): the rules in netlify/functions/lib/dash.js and the door in netlify/functions/dash.js,
// against a store in memory — node --test tools/test/*.test.js
const test = require("node:test");
const assert = require("node:assert");
const crypto = require("crypto");
const path = require("path");
const fs = require("fs");
const L = require("../../netlify/functions/lib/dash.js");
const T = require("../../netlify/functions/lib/training.js");

const KEY = "k".repeat(40);
const ROOT = path.join(__dirname, "..", "..");

test("the key is only its SHA-256 in the repo", () => {
  assert.match(L.UPLOAD_KEY_SHA, /^[0-9a-f]{64}$/);
  assert.strictEqual(L.keyOk("nope"), false);
  assert.strictEqual(L.keyOk("x".repeat(48)), false);
  assert.strictEqual(L.keyOk(undefined), false);
});
test("a made thing keeps a title, a kind, a caption with its line breaks, and files with safe names", () => {
  const now = Date.parse("2026-11-29T19:43:39Z");
  const c = L.cleanNew({ title: " Weekly rides <b> ", kind: "carousel", caption: "one\r\ntwo", ask: true,
    files: [{ name: "week 1/slide 01.JPG", size: 10 }, { name: "reel.mp4", size: L.PART * 2 + 5 }] }, now);
  assert.ok(c.ok);
  assert.match(c.item.id, /^20261129-194339-[a-z0-9]{6}$/);
  assert.ok(L.idOk(c.item.id));
  assert.ok(!/[<>]/.test(c.item.title));
  assert.strictEqual(c.item.caption, "one\ntwo");
  assert.deepStrictEqual(c.item.files.map((f) => [f.name, f.type, f.parts]), [["week-1-slide-01.JPG", "image/jpeg", 1], ["reel.mp4", "video/mp4", 3]]);
  assert.strictEqual(c.item.ready, false); assert.strictEqual(c.item.ask, true); assert.strictEqual(c.item.ok, null);
  for (const bad of [{ title: "", files: [{ name: "a.jpg", size: 1 }] }, { title: "x", files: [] }, { title: "x", files: [{ name: "a.exe", size: 1 }] },
    { title: "x", files: [{ name: "a.jpg", size: 0 }] }, { title: "x", files: [{ name: "a.jpg", size: 1 }, { name: "A.JPG", size: 1 }] },
    { title: "x", files: [{ name: "../../etc/passwd", size: 1 }] }, { title: "x", files: new Array(L.MAX_FILES + 1).fill({ name: "a.jpg", size: 1 }) }]) assert.ok(!L.cleanNew(bad, now).ok, JSON.stringify(bad).slice(0, 60));
  assert.strictEqual(L.cleanNew({ title: "x", kind: "nonsense", files: [{ name: "a.png", size: 1 }] }, now).item.kind, "other");
});
test("a part is only ever one of the item's own, and its size is known ahead", () => {
  const it = L.cleanNew({ title: "x", files: [{ name: "a.mp4", size: L.PART + 7 }] }, 0).item;
  assert.strictEqual(L.partOf(it, 0, 0).want, L.PART);
  assert.strictEqual(L.partOf(it, 0, 1).want, 7);
  assert.strictEqual(L.partOf(it, 0, 1).key, `bin/${it.id}/0/1`);
  for (const [f, n] of [[0, 2], [1, 0], [-1, 0], ["0/../x", 0], [0, 1.5], [null, undefined]]) assert.strictEqual(L.partOf(it, f, n), null);
  assert.ok(!L.idOk("../x")); assert.ok(!L.idOk("20261129-194339-ABCDEF"));
});
test("the counts: made, not posted yet, waiting on him", () => {
  const mk = (o) => ({ ready: true, posted: false, ask: false, ok: null, files: [], ...o });
  assert.deepStrictEqual(L.counts([mk(), mk({ posted: true }), mk({ ask: true }), mk({ ask: true, ok: true }), mk({ ready: false })]), { total: 4, fresh: 3, waiting: 1 });
});

// ---- the door, with a store in memory ----
function memStore() {
  const m = new Map();
  return { m,
    async get(k, o) { if (!m.has(k)) return null; const v = m.get(k); if (o && o.type === "json") return JSON.parse(v); if (o && o.type === "arrayBuffer") return Buffer.isBuffer(v) ? v : Buffer.from(String(v)); return v; },
    async set(k, v) { m.set(k, typeof v === "string" ? v : Buffer.from(v)); }, async setJSON(k, v) { m.set(k, JSON.stringify(v)); },
    async delete(k) { m.delete(k); }, async getMetadata(k) { return m.has(k) ? { etag: "x" } : null; } };
}
function door(store) {
  const blobsPath = path.join(ROOT, "netlify", "functions", "lib", "blobs.js");
  const libPath = path.join(ROOT, "netlify", "functions", "lib", "dash.js");
  const fnPath = path.join(ROOT, "netlify", "functions", "dash.js");
  delete require.cache[fnPath];
  // the test's own key in place of the real one's hash
  const lib = require(libPath);
  const real = lib.keyOk;
  lib.keyOk = (k) => k === KEY;
  require.cache[blobsPath] = { id: blobsPath, filename: blobsPath, loaded: true, exports: { connect() {}, store: () => store } };
  const fn = require(fnPath);
  delete require.cache[blobsPath];
  const call = async (method, body, headers = {}, query) => {
    const res = await fn.handler({ httpMethod: method, headers: { origin: "https://cycleforchange.org", ...headers }, body: body ? JSON.stringify(body) : "", queryStringParameters: query || {} });
    return res.isBase64Encoded ? { status: res.statusCode, buf: Buffer.from(res.body, "base64"), headers: res.headers } : { status: res.statusCode, ...JSON.parse(res.body) };
  };
  return { call, restore: () => { lib.keyOk = real; } };
}
async function signIn(store, user, now = Date.now()) {
  const s = T.newSession(user, now);
  await store.setJSON(s.key, s.rec);
  return { cookie: `${T.COOKIE}=${s.token}` };
}

test("the door: nobody without the sign-in or the key, and the coach's sign-in opens nothing here", async () => {
  const store = memStore(); const d = door(store);
  try {
    assert.strictEqual((await d.call("POST", { op: "home" })).status, 401);
    assert.strictEqual((await d.call("POST", { op: "made-list" }, { "x-cfc-key": "wrong".repeat(8) })).status, 401);
    assert.strictEqual((await d.call("GET", null, {}, { op: "thumb", id: "20261129-194339-abcdef" })).status, 401);
    const john = await signIn(store, "john");
    assert.strictEqual((await d.call("POST", { op: "home" }, john)).status, 403);
    const me = await signIn(store, "robert");
    assert.strictEqual((await d.call("POST", { op: "home" }, { ...me, origin: "https://evil.example" })).status, 403);
    const home = await d.call("POST", { op: "home" }, me);
    assert.strictEqual(home.status, 200); assert.strictEqual(home.name, "Robert"); assert.deepStrictEqual(home.made, { total: 0, fresh: 0, waiting: 0 });
    // signed in, he still can't put things in or write the list: that's the key's
    assert.strictEqual((await d.call("POST", { op: "made-new", title: "x", files: [{ name: "a.jpg", size: 1 }] }, me)).status, 403);
    assert.strictEqual((await d.call("POST", { op: "doc-put", text: "x" }, me)).status, 403);
    // and the key can't read a file or answer for him
    assert.strictEqual((await d.call("GET", null, { "x-cfc-key": KEY }, { op: "thumb", id: "20261129-194339-abcdef" })).status, 403);
    assert.strictEqual((await d.call("POST", { op: "home" }, { "x-cfc-key": KEY })).status, 403);
    assert.strictEqual((await d.call("POST", { op: "made-ok", id: "20261129-194339-abcdef", ok: true }, { "x-cfc-key": KEY })).status, 403);
  } finally { d.restore(); }
});
test("a made thing goes in by parts, shows only when whole, comes back byte for byte, and takes his answer", async () => {
  const store = memStore(); const d = door(store);
  try {
    const key = { "x-cfc-key": KEY }, me = await signIn(store, "robert");
    const big = crypto.randomBytes(L.PART + 1234), small = Buffer.from("\xff\xd8 a picture", "latin1");
    const made = await d.call("POST", { op: "made-new", title: "Sunday rides", kind: "carousel", caption: "What's rolling", ask: true,
      files: [{ name: "01.jpg", size: small.length }, { name: "reel.mp4", size: big.length }] }, key);
    assert.strictEqual(made.status, 200);
    const id = made.id;
    assert.strictEqual((await d.call("POST", { op: "made-list" }, me)).items.length, 0);           // not whole yet
    assert.strictEqual((await d.call("POST", { op: "made-done", id }, key)).error, "missing");
    assert.strictEqual((await d.call("POST", { op: "made-part", id, f: 0, n: 0, data: Buffer.from("short").toString("base64") }, key)).error, "length");
    assert.strictEqual((await d.call("POST", { op: "made-part", id, f: 0, n: 0, data: small.toString("base64") }, key)).status, 200);
    assert.strictEqual((await d.call("POST", { op: "made-part", id, f: 1, n: 0, data: big.subarray(0, L.PART).toString("base64") }, key)).status, 200);
    assert.strictEqual((await d.call("POST", { op: "made-part", id, f: 1, n: 1, data: big.subarray(L.PART).toString("base64") }, key)).status, 200);
    assert.strictEqual((await d.call("POST", { op: "made-part", id, f: 1, n: 2, data: "AAAA" }, key)).status, 400);
    assert.strictEqual((await d.call("POST", { op: "made-thumb", id, data: Buffer.from("not a jpeg, just words that run on long enough to pass the floor on size, a hundred bytes or so of them").toString("base64") }, key)).status, 400);
    assert.strictEqual((await d.call("POST", { op: "made-thumb", id, data: Buffer.concat([small, Buffer.alloc(120)]).toString("base64") }, key)).status, 200);
    assert.strictEqual((await d.call("GET", null, me, { op: "part", id, f: 0, n: 0 })).status, 404);  // still not whole
    assert.strictEqual((await d.call("POST", { op: "made-done", id }, key)).status, 200);
    assert.strictEqual((await d.call("POST", { op: "made-part", id, f: 0, n: 0, data: small.toString("base64") }, key)).status, 400); // sealed

    const list = await d.call("POST", { op: "made-list" }, me);
    assert.strictEqual(list.items.length, 1); assert.deepStrictEqual(list.made, { total: 1, fresh: 1, waiting: 1 });
    assert.strictEqual(list.items[0].thumb, true); assert.strictEqual(list.items[0].files[1].parts, 2);
    const a = await d.call("GET", null, me, { op: "part", id, f: 1, n: 0 }), b = await d.call("GET", null, me, { op: "part", id, f: 1, n: 1 });
    assert.ok(Buffer.concat([a.buf, b.buf]).equals(big));
    assert.match(a.headers["Cache-Control"], /private/); assert.strictEqual(a.headers["X-Content-Type-Options"], "nosniff");
    assert.strictEqual((await d.call("GET", null, me, { op: "thumb", id })).headers["Content-Type"], "image/jpeg");
    assert.strictEqual((await d.call("GET", null, me, { op: "part", id, f: 1, n: 2 })).status, 404);

    const no = await d.call("POST", { op: "made-ok", id, ok: false, said: "Less pink <please>" }, me);
    assert.strictEqual(no.item.ok, false); assert.strictEqual(no.made.waiting, 0);
    assert.strictEqual((await d.call("POST", { op: "made-list" }, key)).items[0].said, "Less pink <please>");   // Claude reads his answer back
    assert.strictEqual((await d.call("POST", { op: "made-posted", id }, me)).made.fresh, 0);

    assert.strictEqual((await d.call("POST", { op: "made-remove", id }, me)).status, 200);
    assert.deepStrictEqual([...store.m.keys()].filter((k) => k.startsWith("bin/") || k.startsWith("thumb/")), []);
    assert.strictEqual((await d.call("POST", { op: "made-list" }, me)).items.length, 0);
  } finally { d.restore(); }
});
test("the master list: the key writes it, he reads it", async () => {
  const store = memStore(); const d = door(store);
  try {
    const me = await signIn(store, "robert");
    assert.strictEqual((await d.call("POST", { op: "doc-get" }, me)).doc, null);
    assert.strictEqual((await d.call("POST", { op: "doc-put", text: "# The master list\n\n1. One thing" }, { "x-cfc-key": KEY })).status, 200);
    const got = await d.call("POST", { op: "doc-get" }, me);
    assert.match(got.doc.text, /^# The master list\n\n1\. One thing$/);
    assert.ok((await d.call("POST", { op: "home" }, me)).master.t);
  } finally { d.restore(); }
});
test("the blocks: eight at most, links are https or this site's own pages, and they live in the store, not the repo", async () => {
  const row = (href) => ({ name: "A tool", line: "What it does", href });
  assert.ok(!L.cleanBlocks(new Array(9).fill(0).map((_, i) => ({ id: `b${i}x`, name: "B" }))).ok);
  assert.ok(!L.cleanBlocks([]).ok);
  for (const bad of ["javascript:alert(1)", "http://claude.ai/x", "//evil.example", "https://user:pw@claude.ai/x", "data:text/html,x", ""]) assert.ok(!L.cleanBlocks([{ id: "tools", name: "Tools", rows: [row(bad)] }]).ok, bad);
  const c = L.cleanBlocks([{ id: "Tools", name: "Tools <b>", line: "The lot", rows: [row("https://claude.ai/artifact/abc"), row("/training/")] }, { id: "made", name: "Made", view: "made" }]);
  assert.ok(c.ok); assert.strictEqual(c.blocks[0].id, "tools"); assert.strictEqual(c.blocks[0].view, "links"); assert.strictEqual(c.blocks[1].view, "made");
  assert.ok(!/[<>]/.test(c.blocks[0].name));
  assert.ok(!L.cleanBlocks([{ id: "tools", name: "T" }, { id: "tools", name: "T" }]).ok);

  const store = memStore(); const d = door(store);
  try {
    const me = await signIn(store, "robert");
    assert.deepStrictEqual((await d.call("POST", { op: "home" }, me)).blocks.map((b) => b.id), ["made", "approval", "training", "master"]);
    assert.strictEqual((await d.call("POST", { op: "blocks-put", blocks: c.blocks }, me)).status, 403);
    assert.strictEqual((await d.call("POST", { op: "blocks-put", blocks: c.blocks }, { "x-cfc-key": KEY })).status, 200);
    assert.deepStrictEqual((await d.call("POST", { op: "home" }, me)).blocks.map((b) => b.id), ["tools", "made"]);
  } finally { d.restore(); }
  // no link to one of his private tools in anything the site or the repo serves
  for (const f of ["cfc-site/dashboard/index.html", "cfc-site/dashboard/dash.js", "netlify/functions/dash.js", "netlify/functions/lib/dash.js"]) assert.ok(!/claude\.ai\/artifact/.test(fs.readFileSync(path.join(ROOT, f), "utf8")), f);
});
test("the page is private: noindex, off the sitemaps and llms.txt, and the key is nowhere in the repo's pages", () => {
  const html = fs.readFileSync(path.join(ROOT, "cfc-site", "dashboard", "index.html"), "utf8");
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  for (const f of ["sitemap.xml", "sitemap-pages.xml", "llms.txt", "robots.txt"]) {
    const p = path.join(ROOT, "cfc-site", f);
    if (fs.existsSync(p)) assert.ok(!/\/dashboard/.test(fs.readFileSync(p, "utf8")), f);
  }
  const toml = fs.readFileSync(path.join(ROOT, "netlify.toml"), "utf8");
  assert.match(toml, /from = "\/api\/dash"/); assert.match(toml, /for = "\/dashboard\/\*"/);
});
