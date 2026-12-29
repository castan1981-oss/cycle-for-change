// The off-bike studio's designer side (cfc-site/offbike/studio/designer.js, netlify/functions/studio.js): who gets in,
// what a master file may be, what a saved layout keeps, and that nobody but Robert approves. Also kept true: the
// designer's key is never in the repo, and the page talks only to its own door.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const L = require("../../netlify/functions/lib/studio.js");
const T = require("../../netlify/functions/lib/training.js");
const D = require("../../cfc-site/offbike/studio/designer.js");
const S = require("../../cfc-site/offbike/studio/studio.js");
const dir = path.join(__dirname, "../../cfc-site/offbike/studio");

// the function with a stand-in store: no network, nothing kept after the test
function door(owner) {
  const mem = new Map();
  const store = {
    get: async (k, o) => (mem.has(k) ? (o && o.type === "json" ? JSON.parse(mem.get(k)) : mem.get(k)) : null),
    set: async (k, v) => { mem.set(k, String(v)); }, setJSON: async (k, v) => { mem.set(k, JSON.stringify(v)); },
    delete: async (k) => { mem.delete(k); }, list: async ({ prefix }) => ({ blobs: [...mem.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }),
  };
  const blobsPath = require.resolve("../../netlify/functions/lib/blobs.js"), fnPath = require.resolve("../../netlify/functions/studio.js");
  require.cache[blobsPath] = { id: blobsPath, filename: blobsPath, loaded: true, exports: { connect: () => true, store: () => store } };
  delete require.cache[fnPath];
  const fn = require("../../netlify/functions/studio.js"), was = T.whoIs;
  const call = async (body, who) => {
    T.whoIs = async () => (who === "owner" ? { id: "robert" } : who === "coach" ? { id: "john" } : null);
    try { const r = await fn.handler({ httpMethod: "POST", headers: { origin: "https://cycleforchange.org", host: "cycleforchange.org" }, body: JSON.stringify(body) }); return { status: r.statusCode, ...JSON.parse(r.body) }; }
    finally { T.whoIs = was; }
  };
  return { call, mem };
}
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path fill="#EFEDEA" d="M0 0h10v10H0z"/></svg>';
const SPEC = { prod: "tee", size: "M", color: "#17161a", pieces: [{ side: "back", label: "Full back", range: [10, 14], w: 12, cx: 0, top: 5.75, qty: 1, ink: "auto" }] };

test("only Robert or the designer's key gets in, and the key is not in the repo", async () => {
  const key = crypto.randomBytes(20).toString("hex"), d = door();
  assert.strictEqual(L.designerOk(key), false);
  assert.match(L.DESIGNER, /^[0-9a-f]{64}$/);
  for (const body of [{ op: "in" }, { op: "in", key }, { op: "in", key: "2027" }, { op: "add", code: "P02", key }]) assert.strictEqual((await d.call(body)).status, 401);
  assert.strictEqual((await d.call({ op: "in" }, "coach")).status, 401, "the coach's sign-in opens nothing here");
  const j = await d.call({ op: "in" }, "owner");
  assert.deepStrictEqual([j.status, j.role, j.pieces], [200, "owner", []]);
});

test("a piece goes shelf, art, layout, sent, approved, and locks", async () => {
  const d = door();
  const real = L.designerOk; L.designerOk = (k) => k === "the-designer-key-for-this-test";
  try {
    const key = "the-designer-key-for-this-test";
    const id = (await d.call({ op: "add", code: "p02", name: "Back graphic", key })).piece.id;
    assert.strictEqual((await d.call({ op: "send", id, key })).error, "unfinished");
    assert.strictEqual((await d.call({ op: "art", id, svg: SVG, name: "p02-back", key })).piece.art.pictures, 0);
    assert.strictEqual((await d.call({ op: "getart", id, key })).svg, SVG);
    const saved = (await d.call({ op: "save", id, spec: SPEC, key })).piece.spec;
    assert.deepStrictEqual([saved.prod, saved.color, saved.pieces[0].w, saved.pieces[0].top], ["tee", "#17161A", 12, 5.75]);
    assert.deepStrictEqual([(await d.call({ op: "add", code: "P02", name: "again", key })).existing, d.mem.size], [true, 2], "a code already on the shelf is that piece, never a second one");
    const sent = (await d.call({ op: "send", id, note: "First pass <b>", key })).piece;
    assert.deepStrictEqual([sent.status, sent.msgs.length, sent.msgs[0].by, sent.msgs[0].kind, sent.msgs[0].t], ["sent", 1, "designer", "sent", "First pass b"]);
    assert.strictEqual((await d.call({ op: "say", id, text: "  ", key })).error, "empty");
    assert.strictEqual((await d.call({ op: "say", id, text: "Looks right to me", }, "owner")).piece.msgs[1].by, "robert");
    const back = (await d.call({ op: "back", id, note: "Half an inch smaller" }, "owner")).piece;
    assert.deepStrictEqual([back.status, back.msgs[2].kind, back.msgs[2].t], ["back", "back", "Half an inch smaller"]);
    assert.strictEqual((await d.call({ op: "art", id, pic: "data:image/png;base64," + "A".repeat(64), name: "p02", key })).piece.art.kind, "pic");
    assert.match((await d.call({ op: "getart", id, key })).pic, /^data:image\/png;base64,/);
    assert.strictEqual((await d.call({ op: "art", id, pic: "data:image/svg+xml;base64," + "A".repeat(64), key })).why, "not-pic");
    assert.strictEqual((await d.call({ op: "send", id, key })).piece.status, "sent");
    for (const op of ["approve", "back", "reopen", "remove", "kept"]) assert.strictEqual((await d.call({ op, id, key })).status, 401, op + " is Robert's");
    assert.strictEqual((await d.call({ op: "approve", id }, "owner")).piece.status, "approved");
    for (const body of [{ op: "save", id, spec: SPEC, key }, { op: "art", id, svg: SVG, key }, { op: "send", id, key }]) assert.strictEqual((await d.call(body)).error, "locked");
    assert.strictEqual((await d.call({ op: "say", id, text: "Thanks", key })).ok, true, "a note can still be left on a locked piece");
    assert.strictEqual((await d.call({ op: "reopen", id }, "owner")).piece.status, "draft");
    assert.strictEqual((await d.call({ op: "remove", id }, "owner")).ok, true);
    assert.strictEqual(d.mem.size, 0, "removing a piece takes its art with it");
  } finally { L.designerOk = real; }
});

test("master art is an SVG and nothing that runs or reaches outside", () => {
  assert.strictEqual(L.cleanArt(SVG).ok, true);
  assert.strictEqual(L.cleanArt('<?xml version="1.0"?>\n<!-- made in a drawing app -->\n' + SVG).svg, SVG);
  const bad = {
    "not-svg": ["<html><svg></svg></html>", "%PDF-1.7 and some more bytes here", SVG.replace("</svg>", "")],
    script: [SVG.replace("<path", "<script>1</script><path"), SVG.replace("<path", '<path onclick="x()"'), SVG.replace("<path", "<foreignObject></foreignObject><path"), SVG.replace('fill="#EFEDEA"', 'href="javascript:x"')],
    outside: [SVG.replace("<path", '<image href="https://example.com/a.png"/><path'), SVG.replace("<path", "<style>@import url(a.css)</style><path"), SVG.replace('fill="#EFEDEA"', 'fill="url(//example.com/a.svg#g)"')],
    size: ["<svg>" + " ".repeat(L.MAX_ART) + "</svg>", ""],
  };
  for (const why of Object.keys(bad)) for (const t of bad[why]) assert.deepStrictEqual(L.cleanArt(t), { ok: false, why }, why + ": " + t.slice(0, 60));
  const pic = L.cleanArt(SVG.replace("<path", '<image href="data:image/png;base64,AAAA"/><text>cycle</text><path'));
  assert.deepStrictEqual([pic.ok, pic.pictures, pic.text], [true, 1, 1]);
});

test("a layout keeps only a garment and placements in inches", () => {
  assert.strictEqual(L.cleanSpec({ prod: "jacket", pieces: SPEC.pieces }), null);
  // "Take it off" has to stay taken off: an empty garment is kept, but it is not a layout that can be sent or approved
  assert.deepStrictEqual(L.cleanSpec({ prod: "tee", pieces: [] }).pieces, []);
  assert.strictEqual(L.laid({ spec: L.cleanSpec({ prod: "tee", pieces: [] }) }), false);
  assert.strictEqual(L.laid({ spec: L.cleanSpec(SPEC) }), true);
  assert.strictEqual(L.laid({ spec: null }), false);
  const s = L.cleanSpec({ ...SPEC, extra: "x", pieces: [{ ...SPEC.pieces[0], label: "<i>Full back</i>", art: "m-1", id: 9 }, { w: "wide" }] });
  assert.deepStrictEqual(Object.keys(s).sort(), ["color", "mirror", "pieces", "prod", "size"]);
  assert.strictEqual(s.pieces.length, 1);
  assert.deepStrictEqual(Object.keys(s.pieces[0]).sort(), ["cx", "ink", "label", "qty", "range", "side", "top", "w"]);
  assert.ok(!/[<>]/.test(s.pieces[0].label));
  assert.strictEqual(L.cleanHead({ code: "has spaces", name: "x" }), null);
  assert.deepStrictEqual(L.cleanHead({ code: "d-h04", name: " HAÜS  tee " }), { code: "D-H04", name: "HAÜS tee" });
});

test("the page's own checks read a file's pictures, lettering and colors", () => {
  const c = D.check('<svg><g style="fill:#c2557f;stroke:none"><path fill="#EFE" d="M0 0"/><path fill="rgb(28, 26, 34)"/><text>for</text><image href="data:,"/></g></svg>');
  assert.deepStrictEqual(c, { svg: true, pictures: 1, text: 1, colors: ["#C2557F", "#EEFFEE", "#1C1A22"] });
  assert.strictEqual(D.check("not a file").svg, false);
});

test("the printer pack is a zip a computer opens", () => {
  const enc = new TextEncoder(), files = [{ name: "P02-read-me.txt", bytes: enc.encode("12 in wide") }, { name: "P02-full-back-m-12in.svg", bytes: enc.encode(SVG) }];
  const z = D.zip(files, S.crc32, new Date(2026, 11, 21, 19, 30, 0)), dv = new DataView(z.buffer);
  assert.strictEqual(dv.getUint32(0, true), 0x04034b50);
  const end = z.length - 22;
  assert.strictEqual(dv.getUint32(end, true), 0x06054b50);
  assert.strictEqual(dv.getUint16(end + 10, true), 2);
  const cd = dv.getUint32(end + 16, true);
  assert.strictEqual(dv.getUint32(cd, true), 0x02014b50);
  assert.strictEqual(dv.getUint32(cd + 16, true), S.crc32(files[0].bytes) >>> 0);
  assert.strictEqual(new TextDecoder().decode(z.subarray(30, 30 + 15)), "P02-read-me.txt");
  assert.strictEqual(new TextDecoder().decode(z.subarray(45, 55)), "12 in wide");
});

test("the page talks only to its own door, and only when someone opens the pieces", () => {
  const js = fs.readFileSync(path.join(dir, "designer.js"), "utf8"), html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  assert.deepStrictEqual(js.match(/fetch\(\s*"[^"]*"/g), ['fetch("/api/studio"', 'fetch("/offbike/art/"'], "its own door, and the pop-up's locked files");
  const plainJs = js.split('xmlns="http://www.w3.org/2000/svg"').join("");   // the one address in it is the name every SVG file carries, in the file "Make the file" writes
  for (const bad of ["XMLHttpRequest", "sendBeacon", "WebSocket", "innerHTML", "https://", "http://"]) assert.ok(!plainJs.includes(bad), bad);
  assert.match(js, /if \(want \|\| linked\) enter\(false\); else if \(key \|\| wasOwner\) enter\(true\);/, "nothing is asked of the site until a link or a sign-in has opened it");
  assert.match(html, /id="dSec"[^>]* hidden/);
  for (const id of ["dShelf", "dFile", "dPack", "dSend", "dApprove", "dBack", "dReopen", "dRemove", "dOpen", "dThread", "dSayBtn", "dRefGo", "dBarGo", "dBarAlt", "dAll", "dNow", "dMake", "dGet", "dRedraw", "dPrintGo", "dPrinters", "dpSave", "dpDel"]) assert.ok(html.includes('id="' + id + '"') && js.includes('$("' + id + '")'), id);
  assert.ok(html.includes("/offbike/studio/designer.js?v="));
  const toml = fs.readFileSync(path.join(__dirname, "../../netlify.toml"), "utf8");
  assert.match(toml, /from = "\/api\/studio"\n\s+to = "\/\.netlify\/functions\/studio"/);
  const privacy = fs.readFileSync(path.join(__dirname, "../../cfc-site/privacy/index.html"), "utf8");
  assert.match(privacy, /id="studio"[\s\S]{0,900}designer/, "/privacy/#studio says what the designer side keeps");
});

test("the shelf puts your move first, and the pop-up's words pick a garment", () => {
  const ps = [{ status: "approved" }, { status: "draft" }, { status: "sent" }, { status: "back" }];
  assert.deepStrictEqual(ps.map((p) => D.rank(p, "owner")), [3, 1, 0, 2]);
  assert.deepStrictEqual(ps.map((p) => D.rank(p, "designer")), [3, 1, 2, 0]);
  assert.deepStrictEqual(["Cobalt crew", "Washed black tee", "Bone hoodie", "Poster"].map(D.garmentOf), ["crew", "tee", "hoodie", null]);
  assert.deepStrictEqual(D.crop([3, 0, 130, 768, 800], [1536, 1024]), { ratio: "768/800", size: "200.000% 128.000%", pos: "0.000% 58.036%" });
});

test("a piece goes from the vote page to the studio in one tap, for Robert and the designer only", () => {
  const js = fs.readFileSync(path.join(dir, "../offbike.js"), "utf8"), html = fs.readFileSync(path.join(dir, "../index.html"), "utf8");
  assert.match(html, /id="oStudio" hidden/, "the button is shut for a voter");
  assert.match(js, /\$\("oStudio"\)\.hidden = !\(owner \|\| designerKey\(\)\)/);
  assert.match(js, /location\.href = "\/offbike\/studio\/#piece=" \+ j\.piece\.id/);
  const studio = fs.readFileSync(path.join(dir, "index.html"), "utf8"), G = require("../../netlify/functions/lib/offbike-gate.json");
  assert.ok(studio.includes(JSON.stringify(G.salt)) && !studio.includes(G.check), "the studio carries the pop-up's public salt, never its check");
  assert.ok(!/ffd8ff|catalog\.json/.test(studio));
});


test("a piece always says the one next thing to do, in plain words", () => {
  const n = (p, role, placed) => { const x = D.nextStep(p, role, placed); return [x.act, x.btn, x.altAct || null]; };
  assert.deepStrictEqual(n({ status: "draft", art: null }, "designer", 0), ["file", "Add the design", null]);
  assert.deepStrictEqual(n({ status: "draft", art: {} }, "designer", 0), ["place", "Pick where it goes", null]);
  assert.deepStrictEqual(n({ status: "draft", art: {} }, "designer", 1), ["send", "Send it to Robert", null]);
  assert.deepStrictEqual(n({ status: "back", art: {} }, "designer", 1), ["send", "Send it to Robert", null]);
  assert.deepStrictEqual(n({ status: "sent", art: {} }, "designer", 1), ["note", "Leave a note", "unsend"]);
  assert.deepStrictEqual(n({ status: "sent", art: {} }, "owner", 1), ["approve", "Approve it", "ask"]);
  // Robert can finish a piece on his own: add, place, approve
  assert.deepStrictEqual(n({ status: "draft", art: null }, "owner", 0), ["file", "Add the design", "note"]);
  assert.deepStrictEqual(n({ status: "draft", art: {} }, "owner", 0), ["place", "Pick where it goes", null]);
  assert.deepStrictEqual(n({ status: "draft", art: {} }, "owner", 1), ["approve", "Approve it", "note"]);
  for (const role of ["owner", "designer"]) assert.deepStrictEqual(n({ status: "approved", art: {} }, role, 1), ["printer", "Make the printer’s files", null]);
  assert.strictEqual(D.plain({ status: "sent" }, "owner"), "Your turn: say yes or ask for a change");
  assert.strictEqual(D.plain({ status: "sent" }, "designer"), "Waiting on Robert");
  assert.strictEqual(D.plain({ status: "back" }, "designer"), "Your turn: Robert asked for a change");
  const js = fs.readFileSync(path.join(dir, "designer.js"), "utf8"), html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  assert.ok(!html.includes('id="dSave"'), "no save button: the layout saves itself");
  assert.match(js, /B\.onChange = function/);
  assert.match(fs.readFileSync(path.join(dir, "studio.js"), "utf8"), /CFCStudioPage\.onChange\(\)/);
  for (const jargon of ["master art", "Master art", "printer pack", "the pop-up’s"]) assert.ok(!js.includes('"' + jargon) && !new RegExp(">[^<]*" + jargon).test(html), jargon + " is not a word a normal person uses");
});

test("a color of a design changes wherever it is named, and nothing else does", () => {
  const D = require("../../cfc-site/offbike/studio/designer.js");
  const svg = '<svg xmlns="http://www.w3.org/2000/svg"><path fill="#1c1a22" d="M0 0"/><g style="fill:#1C1A22;stroke:#C2557F"/><rect fill="none"/></svg>';
  const out = D.recolor(svg, "#1C1A22", "#ff8800");
  assert.equal((out.match(/#FF8800/g) || []).length, 2); assert.match(out, /#C2557F/); assert.match(out, /fill="none"/);
  assert.equal(D.recolor(svg, "#1C1A22", "red"), svg);                                    // only a full hex color is taken
  assert.deepEqual(D.check(out).colors, ["#FF8800", "#C2557F"]);
});

test("the design is cut out of a picture of a shirt on a wall, with its size against the body", () => {
  const D = require("../../cfc-site/offbike/studio/designer.js");
  const w = 200, h = 200, d = new Uint8ClampedArray(w * h * 4), put = (x0, y0, x1, y1, c) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) d.set([c[0], c[1], c[2], 255], (y * w + x) * 4); };
  put(0, 0, w, h, [236, 230, 222]);             // the wall
  put(40, 30, 160, 180, [30, 50, 160]);         // the shirt, 120 across
  put(70, 70, 130, 100, [240, 240, 236]);       // the print, 60 across, 40 below the top
  const cut = D.cutout(d, w, h);
  assert.ok(cut); assert.equal(cut.w, 60); assert.equal(cut.h, 30);
  assert.ok(Math.abs(cut.wide - 0.5) < 0.02); assert.ok(Math.abs(cut.off) < 0.02);
  assert.match(cut.cloth, /^#1E32A0$/);
  assert.equal(cut.rgba[3], 255);                                                         // ink is kept
  const blank = new Uint8ClampedArray(d); for (let y = 70; y < 100; y++) for (let x = 70; x < 130; x++) blank.set([30, 50, 160, 255], (y * w + x) * 4);
  assert.equal(D.cutout(blank, w, h), null);                                              // a plain shirt has nothing to cut
  put(0, 0, w, h, [236, 230, 222]); assert.equal(D.cutout(d, w, h), null);                // no shirt at all
});

test("a piece with only its vote-page picture says so, and offers to make the file", () => {
  const D = require("../../cfc-site/offbike/studio/designer.js");
  const p = { status: "draft", art: null };
  for (const who of ["designer", "owner"]) assert.deepStrictEqual([D.nextStep(p, who, 1, true).btn, D.nextStep(p, who, 1, true).act], ["Make the file", "make"]);
  assert.equal(D.nextStep(p, "designer", 0, false).btn, "Add the design");
  assert.equal(D.nextStep({ status: "draft", art: { kind: "svg" } }, "designer", 1, true).act, "send");   // a drawn design wins
  const asked = { status: "draft", art: null, redraw: { at: 1, by: "robert", why: "asked" } };
  assert.match(D.nextStep(asked, "owner", 0, true).say, /clean redraw is asked for/);
  assert.equal(D.plain(asked, "designer"), "Waiting on a clean redraw");
  assert.equal(D.plain({ status: "approved", redraw: { at: 1 } }, "owner"), "Approved. Ready to print.");
});

// Robert, Dec 22, 2026: "push a button and it creates the file we use so that we can start to edit it".
test("Make the file draws a cut-out as flat shapes the site will keep", () => {
  const w = 300, h = 200, d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y * w + x) * 4, a = Math.max(0, Math.min(1, 60 - Math.hypot(x - 80, y - 100)));
    if (a > 0) d.set([240, 236, 228, Math.round(255 * a)], o);                              // a cream disc, soft at the edge
    if (x > 170 && x < 280 && y > 70 && y < 130) d.set([194, 85, 127, 255], o);             // a pink bar
  }
  const t = D.trace(d, w, h, "#102A6D");
  assert.deepStrictEqual([t.ok, t.tricky, t.colors.length, t.loops], [true, false, 2, 2]);
  assert.ok(t.colors.includes("#C2557F"), "the bar keeps its color");
  const art = L.cleanArt(t.svg);
  assert.deepStrictEqual([art.ok, art.pictures, art.text], [true, 0, 0], "shapes only: no picture inside, no live lettering");
  assert.deepStrictEqual(D.check(t.svg).colors.length, 2);
  assert.match(t.svg, /viewBox="0 0 300 200"/);
  assert.ok(t.svg.length < 6000, "a disc and a bar are a few curves, not a point a pixel");
  // the disc's outline is the disc: every point of its path sits about 60 from the middle
  const disc = t.svg.match(/<path fill="#F0ECE4"[^>]* d="([^"]+)"/)[1].split(/[MCLZ]/).filter(Boolean).map((c) => c.trim().split(" ").slice(-2).map(Number));
  for (const [x, y] of disc) assert.ok(Math.abs(Math.hypot(x - 80, y - 100) - 59.5) < 1.5, x + "," + y);
  assert.deepStrictEqual(D.trace(new Uint8ClampedArray(40 * 40 * 4), 40, 40, "#000000"), { ok: false, why: "nothing" });
});

test("Make the file knows what it can't draw: shading is not flat color, and a shadow is not ink", () => {
  const w = 240, h = 160, d = new Uint8ClampedArray(w * h * 4);
  // a photo-like patch: color that runs through every hue
  for (let y = 20; y < 140; y++) for (let x = 20; x < 220; x++) d.set([(x * 9) % 256, (y * 13) % 256, ((x + y) * 5) % 256, 255], (y * w + x) * 4);
  const t = D.trace(d, w, h, "#EFEDEA");
  assert.deepStrictEqual([t.ok, t.tricky], [true, true]); assert.ok(D.TRICKY[t.why], t.why);
  for (const why of Object.keys(D.TRICKY)) assert.strictEqual(L.WHYS[why], 1, why + " is a reason the site keeps");
  // cream ink on a navy shirt, with a patch of the shirt's own color in shade beside it: one color comes out
  const e = new Uint8ClampedArray(w * h * 4);
  for (let y = 30; y < 130; y++) for (let x = 30; x < 120; x++) e.set([240, 236, 228, 255], (y * w + x) * 4);
  for (let y = 30; y < 130; y++) for (let x = 160; x < 220; x++) e.set([9, 24, 62, 255], (y * w + x) * 4);
  const u = D.trace(e, w, h, "#102A6D");
  assert.deepStrictEqual([u.ok, u.colors], [true, ["#F0ECE4"]]);
});

test("a clean redraw is asked for on the piece, and the redraw check's key does that one job", async () => {
  const d = door(), dkey = "the-redraw-check-key-for-this-test", was = L.drawerOk;
  assert.match(L.DRAWER, /^[0-9a-f]{64}$/); assert.notStrictEqual(L.DRAWER, L.DESIGNER);
  assert.strictEqual(L.drawerOk(dkey), false, "the real key is not in the repo");
  L.drawerOk = (k) => k === dkey;
  try {
    const a = (await d.call({ op: "add", code: "J03", name: "Cobalt crew" }, "owner")).piece, b = (await d.call({ op: "add", code: "P02", name: "Tee" }, "owner")).piece;
    assert.strictEqual(a.redraw, null);
    // the page's own file: it says how it was made, and a recolor keeps that
    assert.strictEqual((await d.call({ op: "art", id: a.id, svg: SVG, name: "J03 from the picture", made: "trace" }, "owner")).piece.art.made, "trace");
    assert.strictEqual((await d.call({ op: "art", id: a.id, svg: SVG.replace("#EFEDEA", "#C2557F"), name: "J03" }, "owner")).piece.art.made, "trace");
    assert.strictEqual((await d.call({ op: "art", id: a.id, svg: SVG, made: "redraw" }, "owner")).piece.art.made, "trace", "nobody but the redraw check marks a file as redrawn");
    let j = await d.call({ op: "redraw", id: a.id, on: true, why: "shaded" }, "owner");
    assert.deepStrictEqual([j.piece.redraw.by, j.piece.redraw.why, j.piece.msgs.slice(-1)[0].kind], ["robert", "shaded", "redraw"]);
    assert.strictEqual((await d.call({ op: "redraw", id: a.id, on: true, why: "<b>" }, "owner")).piece.msgs.filter((m) => m.kind === "redraw").length, 1, "asking twice is one ask");
    // the redraw check: the waiting pieces, the design on one, the redraw onto one. Nothing else.
    const w = await d.call({ op: "wanted", key: dkey });
    assert.deepStrictEqual([w.status, w.pieces.map((p) => p.code)], [200, ["J03"]]);
    for (const body of [{ op: "in" }, { op: "add", code: "X1" }, { op: "kept" }, { op: "save", id: a.id, spec: SPEC }, { op: "remove", id: a.id }, { op: "say", id: a.id, text: "hi" }, { op: "approve", id: a.id }, { op: "redraw", id: b.id, on: true }])
      assert.strictEqual((await d.call({ ...body, key: dkey })).status, 401, body.op);
    assert.strictEqual((await d.call({ op: "getart", id: b.id, key: dkey })).status, 404, "a piece nobody asked about is not the check's to read");
    assert.strictEqual((await d.call({ op: "art", id: b.id, svg: SVG, key: dkey })).status, 404, "or to write");
    assert.match((await d.call({ op: "getart", id: a.id, key: dkey })).svg, /^<svg/);
    assert.strictEqual((await d.call({ op: "art", id: a.id, svg: "<svg><script>1</script></svg>", key: dkey })).status, 400, "the same file rules as anyone");
    j = await d.call({ op: "art", id: a.id, svg: SVG, name: "J03 redrawn", key: dkey });
    assert.deepStrictEqual([j.status, j.piece.art.made, j.piece.redraw, j.piece.msgs.slice(-1)[0].by], [200, "redraw", null, "drawer"]);
    assert.strictEqual((await d.call({ op: "art", id: a.id, svg: SVG, key: dkey })).status, 404, "once it's drawn the check is done with the piece");
    assert.deepStrictEqual((await d.call({ op: "wanted", key: dkey })).pieces, []);
    // a file added by hand answers the ask; taking the ask back clears it; an approved piece is left alone
    await d.call({ op: "redraw", id: b.id, on: true }, "owner");
    assert.strictEqual((await d.call({ op: "art", id: b.id, svg: SVG, name: "by hand", made: "hand" }, "owner")).piece.redraw, null);
    await d.call({ op: "redraw", id: b.id, on: true }, "owner");
    assert.strictEqual((await d.call({ op: "redraw", id: b.id, on: false }, "owner")).piece.redraw, null);
    await d.call({ op: "redraw", id: b.id, on: true }, "owner"); await d.call({ op: "save", id: b.id, spec: SPEC }, "owner"); await d.call({ op: "approve", id: b.id }, "owner");
    assert.deepStrictEqual((await d.call({ op: "wanted", key: dkey })).pieces, [], "an approved piece is locked for the check too");
    assert.strictEqual((await d.call({ op: "art", id: b.id, svg: SVG, key: dkey })).status, 404);
    assert.strictEqual((await d.call({ op: "redraw", id: b.id, on: true }, "owner")).status, 409);
  } finally { L.drawerOk = was; }
});

// Robert, Dec 22, 2026: "we could just put in their information and what they ask for, and then it gives them
// specifically what those printers need … easy … at the end".
test("the printers are a short list both of them keep, and only what a printer asks for is kept", async () => {
  const d = door(), key = "k".repeat(30), was = L.designerOk; L.designerOk = (k) => k === key;
  try {
    assert.deepStrictEqual((await d.call({ op: "printers" }, "owner")).printers, []);
    assert.strictEqual((await d.call({ op: "printers" })).status, 401);
    const mine = { id: "az-transfers-x1", name: "AZ Transfers <b>", png: true, pdf: true, dpi: 9999, mirror: 1, white: 0, margin: 0.25, sizes: "one", prefix: "CFC job/1", send: "orders@example.com", note: "22 in roll", extra: "dropped" };
    const j = await d.call({ op: "setprinters", printers: [mine, { id: "BAD ID", name: "x" }, { id: "no-name" }, mine], key });
    assert.deepStrictEqual(j.printers, [{ id: "az-transfers-x1", name: "AZ Transfers b", png: true, pdf: true, svg: false, dpi: 1200, mirror: true, white: false, margin: 0.25, sizes: "one", prefix: "CFC-job-1", send: "orders@example.com", note: "22 in roll" }]);
    assert.deepStrictEqual((await d.call({ op: "printers" }, "owner")).printers, j.printers, "Robert sees the printer the designer saved");
    assert.strictEqual(L.cleanPrinters([{ id: "aa", name: "No type" }])[0].png, true, "a printer takes at least one kind of file");
    assert.strictEqual(L.cleanPrinters(Array.from({ length: 30 }, (_, i) => ({ id: "p" + i, name: "P" + i }))).length, L.MAX_PRINTERS);
  } finally { L.designerOk = was; }
});

test("a printer's files: what they asked for in a sentence, space and a white ground on the same shapes, dots a phone can hold", () => {
  assert.strictEqual(D.PRINTERS.length, 2);
  assert.deepStrictEqual(L.cleanPrinters(D.PRINTERS), D.PRINTERS, "the two starting points are printers the site would keep");
  assert.strictEqual(D.printerSay(D.PRINTERS[0]), "PNG at 300 dots an inch. Not mirrored. See-through background. No space around it. Every size.");
  assert.match(D.printerSay({ pdf: true, svg: true, dpi: 300, mirror: true, white: true, margin: 0.25, sizes: "one" }), /^PDF, SVG\. Mirrored\. White background\. 0\.25 in of space around it\. Only the size set\.$/);
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="12in" height="6in" viewBox="0 0 240 120"><path d="M0 0h240v120H0z"/></svg>';
  assert.deepStrictEqual(D.frameSvg(svg, 12, 6, 0, false), { text: svg, w: 12, h: 6 }, "nothing asked, nothing changed");
  const f = D.frameSvg(svg, 12, 6, 0.25, true);
  assert.deepStrictEqual([f.w, f.h], [12.5, 6.5]);
  assert.match(f.text, /^<svg [^>]*width="12\.5in" height="6\.5in" viewBox="-5 -5 250 130"><rect x="-5" y="-5" width="250" height="130" fill="#FFFFFF"\/><path d="M0 0h240v120H0z"\/><\/svg>$/);
  assert.ok(L.cleanArt(f.text).ok);
  assert.ok(!/<rect/.test(D.frameSvg(svg, 12, 6, 0.5, false).text), "space without a ground adds no shape");
  assert.deepStrictEqual([D.fitDpi(12, 6, 300), D.fitDpi(3, 1, 600)], [300, 600]);
  assert.ok(D.fitDpi(14, 16, 300) < 300 && 14 * 16 * D.fitDpi(14, 16, 300) ** 2 <= 16e6, "a piece too big for a phone's canvas steps down, and the sheet says so");
  assert.strictEqual(D.fitDpi(14, 16, 300, 64e6), 300, "a computer has more room");
  assert.deepStrictEqual([D.nextStep({ status: "approved", art: { kind: "svg" } }, "designer", 1, false).act, D.nextStep({ status: "approved", art: { kind: "svg" } }, "owner", 1, false).btn], ["printer", "Make the printer’s files"]);
});

test("what the testers found on Dec 22 stays fixed", () => {
  const js = fs.readFileSync(path.join(dir, "designer.js"), "utf8"), st = fs.readFileSync(path.join(dir, "studio.js"), "utf8"), fn = fs.readFileSync(path.join(__dirname, "../../netlify/functions/studio.js"), "utf8");
  assert.match(js, /B\.onChange = function[\s\S]{0,700}printRows\(p\)/, "the printer step fills in as soon as a design is placed");
  assert.match(js, /Not saved\. Trying again/, "the bar never says Saved when it isn't");
  assert.match(js, /pagehide/, "a change still waiting goes out when the page closes");
  assert.match(js, /setAttribute\("inert"/, "an approved piece's controls are off");
  assert.match(js, /image\/jpeg/, "a heavy photo is kept as a JPEG that fits");
  assert.match(js, /used\[base\] > 1/, "no two files in a zip share a name");
  assert.match(js, /Twelve printers is the most/);
  assert.match(js, /function note\(\) \{ return \$\("dNote"\)\.value; \}/, "a note stays in the box until the site has it");
  assert.match(st, /a\.im && a\.box/, "a vector design is drawn from the SVG at the size asked");
  assert.match(st, /!a\.svg && !a\.stand/, "no soft-file warning on a vector or on the vote page's picture");
  assert.match(st, /AbortError/, "a share sheet that refuses falls back to a download");
  assert.match(fn, /op === "unsend"/);
  assert.match(fn, /error: "changed"/, "Robert approves the version he looked at, or looks again");
  assert.match(js, /dirty\[p\.id\] = p\.at \|\| 1/, "a waiting change never overwrites a newer piece");
  assert.deepStrictEqual([D.nextStep({ status: "back", art: {} }, "owner", 1).act, D.plain({ status: "draft" }, "owner")], ["note", "Not sent yet"]);
  assert.match(fn, /rec\.status === "sent" && !owner\) rec\.status = "draft"/, "moving a sent piece takes it back from Robert");
  assert.match(fs.readFileSync(path.join(__dirname, "../../netlify/functions/apparel.js"), "utf8"), /first:/, "Person 1 stays Person 1");
});

test("a piece holds several designs, and a note can be an ask for Claude", () => {
  const js = fs.readFileSync(path.join(dir, "designer.js"), "utf8"), html = fs.readFileSync(path.join(dir, "index.html"), "utf8"), fn = fs.readFileSync(path.join(__dirname, "../../netlify/functions/studio.js"), "utf8");
  // a placement says which of the piece's designs it is; the main one says nothing
  const sp = L.cleanSpec({ prod: "tee", size: "M", color: "#000000", pieces: [{ side: "front", label: "a", w: 4, cx: 0, top: 3 }, { side: "front", label: "b", w: 3, cx: 2, top: 5, a: 2 }, { side: "front", label: "c", w: 3, cx: 2, top: 5, a: 9 }] });
  assert.deepStrictEqual(sp.pieces.map((x) => x.a || 0), [0, 2, 0], "five more at most; anything else is the main design");
  assert.strictEqual(L.MAX_MORE, 5);
  const h = L.head({ id: "0123456789", code: "P02", name: "x", status: "draft", more: [{ n: 1, name: "<b>two</b>", kind: "svg", at: 5 }, { n: 7, name: "bad" }], ask: { at: 9, by: "robert", t: "make it smaller" } });
  assert.deepStrictEqual(h.more, [{ n: 1, name: "b two /b", kind: "svg", at: 5 }]);
  assert.deepStrictEqual(h.ask, { at: 9, by: "robert", t: "make it smaller" });
  assert.strictEqual(L.note("owner", "ask", "x", 1).kind, "ask");
  assert.strictEqual(D.plain({ status: "draft", ask: { at: 1 } }, "designer"), "Waiting on Claude");
  for (const id of ["dMoreBox", "dFile2", "dFrom", "dFromGo", "dAsk", "dAskOff"]) assert.ok(html.includes('id="' + id + '"'), id);
  assert.match(fn, /op === "copyart" \|\| op === "dropart"/);
  // Claude's check acts only on a piece someone asked it about, and never on an approved one
  assert.match(fn, /!\(drec\.redraw \|\| drec\.ask\) \|\| drec\.status === "approved"/);
  assert.match(fn, /op === "lay"[\s\S]{0,80}!drec\.ask/);
  assert.match(js, /Ask Claude|op: "ask"/);
});

test("the second tester's findings stay fixed", () => {
  const js = fs.readFileSync(path.join(dir, "designer.js"), "utf8"), st = fs.readFileSync(path.join(dir, "studio.js"), "utf8");
  assert.match(js, /if \(!S\.GARMENT\[to\] \|\| !S\.GARMENT\[from\]\)/, "a design is not carried to or from a bottle or a cap");
  assert.match(st, /x\.side === pre\.side/, "a spot tap moves the design on that side only");
  assert.match(st, /el\._sig === sig/, "buttons are not swapped out under a finger");
  assert.match(js, /savedSpec\[p\.id\] && p\.spec \? "Saved"/, "Saved only when the site has a layout");
});

test("the open print page reads final picks only, and only their code, name and design names", () => {
  const L = require("../../netlify/functions/lib/studio.js");
  const fin = { id: "0123456789", code: "F03", name: "FINAL to order · Tee", status: "draft", art: { name: "F03 front", kind: "svg", made: "redraw" }, more: [{ n: 1, name: "F03 back", kind: "svg", at: 5 }], msgs: [{ by: "robert", t: "private" }], spec: { g: "tee" }, ask: { t: "x" } };
  assert.ok(L.isFinal(fin));
  for (const no of [null, { id: "a", code: "P05", art: {} }, { id: "a", code: "F03" }, { id: "a", code: "F03x", art: {} }, { id: "a", code: "07", art: {} }]) assert.ok(!L.isFinal(no));
  assert.deepStrictEqual(L.finalHead(fin), { id: "0123456789", code: "F03", name: "FINAL to order · Tee", art: { name: "F03 front" }, more: [{ n: 1, name: "F03 back" }] });
  const fn = fs.readFileSync(path.join(__dirname, "../../netlify/functions/studio.js"), "utf8");
  const open = fn.slice(0, fn.indexOf('if (!role) return json(401'));
  assert.deepStrictEqual((open.match(/op === "(\w+)"/g) || []).sort(), ['op === "finalart"', 'op === "finals"'], "only the two final reads sit ahead of the sign-in check");
  const page = fs.readFileSync(path.join(__dirname, "../../cfc-site/make/index.html"), "utf8");
  assert.ok(!/localStorage|cfc-designer|body\.key|op: "in"|op: "getart"/.test(page), "the print page holds and sends no key");
});
