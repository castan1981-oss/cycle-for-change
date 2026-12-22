// The transfer studio (cfc-site/offbike/studio/): its numbers are inches somebody presses a shirt by, so the arithmetic
// runs here. Also kept true: the page sends nothing anywhere, and its mark is mark-2027.js's, not a copy.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const S = require("../../cfc-site/offbike/studio/studio.js");
const M = require("../../scripts/mark-2027.js");
const dir = path.join(__dirname, "../../cfc-site/offbike/studio");

test("a preset lands where a shop would start, on every size", () => {
  for (const prod of ["tee", "crew", "hoodie"]) S.PRODUCTS[prod].sizes.forEach((sz, i) => {
    const a = S.PRODUCTS[prod].a[i], b = S.PRODUCTS[prod].b[i];
    for (const p of S.presets(prod, a, b)) for (const ar of [97 / 514, 196 / 252, 1.4]) {
      const f = S.frame(prod, a, b, p.side), pl = S.place(p, ar, f), h = pl.w * ar;
      assert.ok(pl.w >= 0.5 && Math.abs(pl.cx) + pl.w / 2 <= a / 2, `${prod} ${sz} ${p.id} runs past the side seam`);
      assert.ok(pl.top >= f.ref - 1e-6 && pl.top + h <= b, `${prod} ${sz} ${p.id} runs off the garment`);
      if (f.pocket && p.id !== "hem") assert.ok(pl.top + h <= f.pocket + 1e-6, `${prod} ${sz} ${p.id} sits on the pocket`);
    }
  });
});

test("a bottle's wrap is its own circumference and the cap's art stays on the panel", () => {
  const f = S.frame("bottle", 2.9, 4.5, "front");
  assert.ok(Math.abs(f.circ - Math.PI * 2.9) < 1e-9);
  for (const p of S.presets("bottle", 2.9, 4.5)) { const pl = S.place(p, 97 / 514, f); assert.ok(pl.w <= f.circ && pl.top >= 0 && pl.top + pl.w * 97 / 514 <= 4.5); }
  const c = S.frame("cap", 4.75, 2.5, "front"), pl = S.place(S.presets("cap", 4.75, 2.5)[0], 196 / 252, c);
  assert.ok(pl.w * 196 / 252 <= 2.5 && pl.top >= 0);
});

test("the size run follows the chest, to the quarter inch, and keeps today's size as set", () => {
  const run = S.sizeRun("tee", 9, 20, 6, 10);
  assert.strictEqual(run.find((r) => r.size === "M").w, 9);
  for (const r of run) { assert.strictEqual(r.w * 4, Math.round(r.w * 4)); assert.ok(r.w >= 6 && r.w <= 10); }
  assert.ok(run[0].w < run[2].w);
});

test("the sheet: nothing overlaps, nothing leaves the paper, a piece too big is said so", () => {
  const items = []; for (let i = 0; i < 9; i++) items.push({ w: 3.5, h: 0.66 }, { w: 7, h: 5.4 }); items.push({ w: 12, h: 2.3 });
  const r = S.pack(items, 8.5, 11, 0.4, 0.3, 0.7);
  assert.strictEqual(r.misfits.length, 1);
  assert.strictEqual(r.pages.reduce((n, p) => n + p.length, 0), 18);
  for (const pg of r.pages) pg.forEach((a, i) => {
    assert.ok(a.x >= 0.4 - 1e-6 && a.x + a.w <= 8.1 + 1e-6 && a.y >= 0.4 - 1e-6 && a.y + a.h <= 11 - 0.4 - 0.7 + 1e-6);
    pg.slice(i + 1).forEach((b) => assert.ok(a.x + a.w <= b.x + 1e-6 || b.x + b.w <= a.x + 1e-6 || a.y + a.h <= b.y + 1e-6 || b.y + b.h <= a.y + 1e-6, "two pieces overlap"));
  });
  assert.strictEqual(S.pack([{ w: 9, h: 1.7 }], 8.5, 11, 0.4, 0.3, 0.7).pages[0][0].rot, true);
});

test("a PNG carries its size: 300 dots an inch, written after the header", () => {
  const png = new Uint8Array(60); png.set([137, 80, 78, 71, 13, 10, 26, 10]);
  const out = S.withDpi(png, 300), dv = new DataView(out.buffer);
  assert.strictEqual(out.length, 81);
  assert.strictEqual(String.fromCharCode(...out.subarray(37, 41)), "pHYs");
  assert.strictEqual(dv.getUint32(41), 11811);
  assert.strictEqual(S.crc32(new TextEncoder().encode("IEND")), 0xAE426082);
});

test("left and right are the wearer's", () => {
  assert.match(S.sideWord("front", 4), /wearer’s left/);
  assert.match(S.sideWord("back", 4), /wearer’s right/);
  assert.strictEqual(S.sideWord("front", 0), "centered");
});

// the designer side (designer.js) is the one script here that talks to the site; tools/test/offbike-designer.test.js holds it
test("the studio itself sends nothing anywhere, and its mark is the mark", () => {
  const js = fs.readFileSync(path.join(dir, "studio.js"), "utf8"), html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  for (const bad of ["fetch(", "XMLHttpRequest", "sendBeacon", "<form", "WebSocket"]) assert.ok(!js.includes(bad) && !html.includes(bad), bad);
  const mark = JSON.parse(html.match(/window\.CFC_MARK=(\{.*?\});<\/script>/)[1]);
  assert.strictEqual(mark.plate, M.PLATE_D);
  assert.strictEqual(mark.cycle.length + mark.for.length, (M.CYCLE_PATHS + M.FOR_PATHS).split("<path").length - 1);
  assert.ok(M.CYCLE_PATHS.includes(mark.cycle[0]) && M.FOR_PATHS.includes(mark.for[0]));
  assert.ok(/noindex/.test(html));
});

test("every piece saves as SVG, PDF and PNG, and the PDF tools are the site's own copies", () => {
  const js = fs.readFileSync(path.join(dir, "studio.js"), "utf8"), html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  for (const id of ["sArtSvg", "sArtPdf", "sArtPng"]) assert.ok(html.includes('id="' + id + '"') && js.includes('$("' + id + '")'), id);
  for (const f of ["jspdf.umd.min.js", "svg2pdf.umd.min.js"]) { assert.ok(fs.statSync(path.join(dir, "vendor", f)).size > 50000, f); assert.ok(js.includes(f)); }
  assert.ok(!/https?:\/\/[^"']*\.js/.test(js), "no script from another host");
  assert.match(js, /querySelectorAll\("script, foreignObject"\)/, "an added SVG's scripts never go into a saved file");
});
