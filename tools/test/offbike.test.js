"use strict";
// /offbike/ (Dec 21, 2026): the rules in netlify/functions/lib/apparel.js, and that nothing about the designs is readable
// in the repo — node --test tools/test/*.test.js
const test = require("node:test");
const assert = require("node:assert");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const L = require("../../netlify/functions/lib/apparel.js");
const root = path.join(__dirname, "..", "..");

test("only the pass made from the password gets in", () => {
  assert.strictEqual(L.passOk("0".repeat(64)), false);
  assert.strictEqual(L.passOk(""), false);
  assert.strictEqual(L.passOk(null), false);
  assert.strictEqual(L.passOk(L.GATE.check), false, "the stored check is a hash of the pass, never the pass");
});
test("no name is asked: answers are keyed by the browser's own random id and nothing else", () => {
  assert.strictEqual(L.person("0123456789abcdef01234567").key, "0123456789abcdef01234567");
  assert.strictEqual(L.person("Robert"), null);
  assert.strictEqual(L.person("../0123456789abcdef0123"), null);
  assert.strictEqual(L.person("0123456789ABCDEF01234567"), null);
  assert.strictEqual(L.person(null), null);
  const page = fs.readFileSync(path.join(root, "cfc-site", "offbike", "index.html"), "utf8");
  assert.ok(!/id="oName"|first name/i.test(page), "the page asks for no name");
});
test("answers are Pass, Maybe or Keep on a design id, and notes are plain and short", () => {
  const d = L.cleanDoc({ v: { P01: "k", "D-H04": "m", A060: "p", "01": "k", bad: "k", P02: "x", "../x": "k" }, n: { P01: "  bigger <b>logo</b> ", nope: "x", P03: "y".repeat(900) }, extra: 1 });
  assert.deepStrictEqual(d.v, { P01: "k", "D-H04": "m", A060: "p", "01": "k" });
  assert.strictEqual(d.n.P01, "bigger b logo /b");
  assert.strictEqual(d.n.P03.length, 600);
  assert.deepStrictEqual(Object.keys(d), ["v", "n"]);
  assert.deepStrictEqual(L.cleanDoc(null), { v: {}, n: {} });
});
test("the tally: Keep 2, Maybe 1, Pass 0, averaged; ties go to more Keeps", () => {
  const rows = L.tally([{ v: { A: "k", B: "k", C: "p" } }, { v: { A: "k", B: "m" } }, { v: { D: "k" } }]);
  assert.deepStrictEqual(rows.map((r) => [r.id, r.score, r.k, r.n]), [["A", 2, 2, 2], ["D", 2, 1, 1], ["B", 1.5, 1, 2], ["C", 0, 0, 1]]);
});
test("previews never write to the live store", () => {
  assert.strictEqual(L.storeName({ "x-nf-deploy-context": "deploy-preview", host: "deploy-preview-1--x.netlify.app" }), "apparel-preview");
  assert.strictEqual(L.storeName({ host: "cycleforchange.org" }), "apparel");
});
test("the page and the repo carry no design in the clear, and no password", () => {
  const dir = path.join(root, "cfc-site", "offbike");
  const art = fs.readdirSync(path.join(dir, "art"));
  assert.ok(art.includes("catalog.bin"));
  assert.ok(art.every((f) => /^(catalog|b-\d\d)\.bin$/.test(f)), "only locked files in /offbike/art/");
  for (const f of art) {
    const head = fs.readFileSync(path.join(dir, "art", f)).subarray(12, 16).toString("hex");
    assert.notStrictEqual(head.slice(0, 6), "ffd8ff", f + " is a readable JPEG");
  }
  const page = fs.readFileSync(path.join(dir, "index.html"), "utf8") + fs.readFileSync(path.join(dir, "offbike.js"), "utf8");
  assert.ok(!/Acid chartreuse|proposed_colour/.test(page), "the catalog's words are not in the page");
  assert.ok(/noindex, nofollow/.test(page));
  assert.ok(!/fonts\.googleapis/.test(page + fs.readFileSync(path.join(dir, "offbike.css"), "utf8")));
  assert.deepStrictEqual(Object.keys(L.GATE).sort(), ["check", "count", "iter", "salt"]);
  assert.ok(L.GATE.iter >= 600000);
});
test("the door: no password, no answers; a voter never gets the tally", async () => {
  const mem = {};
  const store = { get: async (k) => (k in mem ? JSON.parse(mem[k]) : null), setJSON: async (k, v) => { mem[k] = JSON.stringify(v); }, list: async ({ prefix }) => ({ blobs: Object.keys(mem).filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }) };
  const bp = require.resolve("../../netlify/functions/lib/blobs.js");
  const was = require.cache[bp];
  require.cache[bp] = { id: bp, filename: bp, loaded: true, exports: { connect: () => true, store: () => store } };
  delete require.cache[require.resolve("../../netlify/functions/apparel.js")];
  const fn = require("../../netlify/functions/apparel.js");
  const call = async (body) => { const r = await fn.handler({ httpMethod: "POST", headers: { origin: "https://cycleforchange.org", host: "cycleforchange.org" }, body: JSON.stringify(body) }); return [r.statusCode, JSON.parse(r.body)]; };
  assert.deepStrictEqual((await call({ op: "in", tok: "a".repeat(64), who: "0123456789abcdef01234567" }))[0], 401);
  assert.deepStrictEqual((await call({ op: "save", tok: "a".repeat(64), who: "0123456789abcdef01234567", doc: { v: { P01: "k" } } }))[0], 401);
  assert.deepStrictEqual(await call({ op: "results" }), [401, { ok: false, error: "sign-in" }]);
  assert.strictEqual(Object.keys(mem).length, 0);
  const off = await fn.handler({ httpMethod: "POST", headers: { origin: "https://example.com" }, body: "{}" });
  assert.strictEqual(off.statusCode, 403);
  if (was) require.cache[bp] = was; else delete require.cache[bp];
});
test("the page asks about every piece (ASK_ALL); with it off, the newest sets only and the rest a view-only archive", () => {
  const js = fs.readFileSync(path.join(root, "cfc-site", "offbike", "offbike.js"), "utf8");
  assert.match(js, /NEWSETS = \{ joint: 1, pop: 1, min: 1, exp: 1 \}/);
  assert.match(js, /\$\("oPacts"\)\.hidden = !isNew\(d\)/, "an archive piece shows no Pass, Maybe or Keep");
  assert.match(js, /\["arc", "Archive"/);
  assert.match(js, /var ASK_ALL = true;/);
  assert.match(js, /\(ASK_ALL \|\| NEWSETS\[d\[1\]\] === 1\) && !DROP\[d\[0\]\]/);
  const L = require(path.join(root, "netlify", "functions", "lib", "apparel.js")), v = {}, n = {};
  for (let i = 1; i <= 230; i++) { v["A" + String(i).padStart(3, "0")] = "k"; n["A" + String(i).padStart(3, "0")] = "note " + i; }
  const kept = L.cleanDoc({ v, n });
  assert.strictEqual(Object.keys(kept.v).length, 230, "a person's answer on every piece is kept");
  assert.strictEqual(Object.keys(kept.n).length, 230, "and a note on every piece");
});
