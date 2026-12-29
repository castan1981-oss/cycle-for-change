// The off-bike studio's designer side (/offbike/studio/, Dec 21, 2026). Robert: "What if I want my designer to be able
// use the website like a tool" … "Its benson he is great ok make this work". The pieces kept from the pop-up sit on a
// shelf; the designer adds each one's master art (an SVG), sets it on the garment in real inches, saves that layout to
// the piece and sends it to Robert, who approves it or sends it back. The rules live here so netlify/functions/studio.js
// stays a thin door and tools/test/offbike-designer.test.js can hold them.
//
// Who gets in: Robert (the /training/ sign-in, the dashboard's) and the designer, who opens a private link,
// /offbike/studio/#designer=<key>. The repo is public, so only the key's SHA-256 is here; the link is in Robert's hands
// and never in the repo, a PR, an issue or a log. A new link is a new key and a new hash below.
// Only Robert approves, reopens or removes a piece. An approved piece is locked until he reopens it.
// A third key, the drawer's (Dec 22, 2026), is Claude's scheduled redraw check: it reads the pieces someone has asked a
// clean redraw for and puts the redrawn SVG on exactly those. It opens nothing else and changes nothing else. Its hash
// is below; the key lives in that scheduled task and nowhere in the repo, a PR, an issue or a log.
//
// What's stored (Netlify Blobs, store "studio"; deploy previews write to "studio-preview"):
//   p/<id>   one piece: its code and name, where it stands, the saved layout (garment, size, color, each placement in
//            inches), the notes the two of them have left on it (who, when, the words), whether it has master art,
//            and when each last changed.
//   a/<id>   that piece's master art: an SVG as text, or a picture (PNG, JPEG or WebP) as a data address, for sizing
//            before the vector file exists. Read back only by Robert and the designer (and, for a piece waiting on a
//            clean redraw, by the redraw check).
//   a/<id>.<n>  one more design on that piece (n is 1 to 5): a file added to it, or a copy of another piece's design.
//   doc/printers  the printers the two of them send files to (Dec 22, 2026): a name, the file types, dots an inch,
//            mirrored or not, background, margin, which sizes, a start for file names, where to send and a note.
//            A business's own details, typed by Robert or the designer. Twelve at most.
// Nothing about a person: no name, no email, no device.

"use strict";
const crypto = require("crypto");

const DESIGNER = "29f0d4e7430ebcb8a0477049fdd69867e5ddf81198676a6b9c72106a8b1c5c0f";
const DRAWER = "626a321ddda154779ed449fc23c02fde8f9be2355101059e87665bd1bd031160";
const MAX_PIECES = 80;
const MAX_ART = 1500000;                         // characters of SVG
const MAX_PIC = 4000000;                         // characters of a picture's data address (about 3 MB of picture)
const MAX_MSGS = 60;
// draft: the designer has it. sent: waiting on Robert. back: Robert sent it back with something to change. approved: locked.
const STATUS = { draft: 1, sent: 1, back: 1, approved: 1 };
const KINDS = { note: 1, sent: 1, back: 1, approved: 1, reopened: 1, redraw: 1, ask: 1, done: 1 };
// a piece holds its main design and up to five more (Dec 22, 2026; Robert: "pull multiple designs into any piece")
const MAX_MORE = 5;
const slotOf = (v) => { const n = Number(v); return Number.isInteger(n) && n >= 1 && n <= MAX_MORE ? n : 0; };
// how a piece's design got there: traced from the vote page's picture by the page's own button, added as a file by
// hand, or redrawn clean by the redraw check
const MADE = { trace: 1, hand: 1, redraw: 1 };
// why a clean redraw was asked for: someone tapped the button, or the page couldn't draw the picture itself
const WHYS = { asked: 1, shaded: 1, crumbs: 1, busy: 1, heavy: 1, nocut: 1 };
const PRODS = { tee: 1, crew: 1, hoodie: 1, bottle: 1, cap: 1 };
const sha = (s) => crypto.createHash("sha256").update(String(s)).digest("hex");
const strip = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const num = (v, lo, hi) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n * 1000) / 1000)) : null; };

function storeName(h) {
  const ctx = String((h && h["x-nf-deploy-context"]) || "").toLowerCase();
  const host = String((h && (h["x-forwarded-host"] || h.host)) || "").toLowerCase().split(":")[0];
  return ctx === "production" || /^(www\.)?cycleforchange\.org$/.test(host) ? "studio" : "studio-preview";
}
function designerOk(key) {
  if (typeof key !== "string" || key.length < 24 || key.length > 200) return false;
  return crypto.timingSafeEqual(Buffer.from(sha(key), "hex"), Buffer.from(DESIGNER, "hex"));
}
function drawerOk(key) {
  if (typeof key !== "string" || key.length < 24 || key.length > 200) return false;
  return crypto.timingSafeEqual(Buffer.from(sha(key), "hex"), Buffer.from(DRAWER, "hex"));
}
const newId = () => crypto.randomBytes(5).toString("hex");
const idOk = (id) => typeof id === "string" && /^[0-9a-f]{10}$/.test(id);

// a piece's code as the pop-up writes it (P02, J01, D-H04, 17) and a short name
function cleanHead(x) {
  const code = strip(x && x.code, 8).toUpperCase(), name = strip(x && x.name, 60);
  return /^[A-Z0-9][A-Z0-9-]{0,7}$/.test(code) ? { code, name } : null;
}
// the layout the studio saves: one garment, and each placement of the master on it, inches laid flat
function cleanSpec(x) {
  const d = x && typeof x === "object" ? x : {};
  if (PRODS[d.prod] !== 1) return null;
  const out = { prod: d.prod, size: strip(d.size, 12), color: /^#[0-9a-fA-F]{6}$/.test(d.color) ? d.color.toUpperCase() : "#17161A", mirror: !!d.mirror, pieces: [] };
  if (d.over && typeof d.over === "object") { const a = num(d.over.a, 1, 60), b = num(d.over.b, 1, 60); if (a && b) out.over = { a, b }; }
  for (const p of Array.isArray(d.pieces) ? d.pieces.slice(0, 8) : []) {
    const w = num(p && p.w, 0.25, 40), cx = num(p && p.cx, -40, 40), top = num(p && p.top, -10, 60);
    if (w == null || cx == null || top == null) continue;
    const row = { side: p.side === "back" ? "back" : "front", label: strip(p.label, 40) || "Piece", w, cx, top, qty: num(p.qty, 1, 500) || 1, ink: /^#[0-9a-fA-F]{6}$/.test(p.ink) ? p.ink : "auto" };
    if (slotOf(p.a)) row.a = slotOf(p.a);   // which of the piece's designs this placement is: none is the main one
    if (Array.isArray(p.range) && p.range.length === 2) { const lo = num(p.range[0], 0.25, 40), hi = num(p.range[1], 0.25, 40); if (lo && hi && lo <= hi) row.range = [lo, hi]; }
    out.pieces.push(row);
  }
  // an empty garment is a layout too: "Take it off" has to stay taken off
  return out;
}
const laid = (rec) => !!(rec && rec.spec && Array.isArray(rec.spec.pieces) && rec.spec.pieces.length);
// Master art: an SVG and nothing that runs. Refused, never repaired: the designer fixes the file and sends it again.
function cleanArt(text) {
  if (typeof text !== "string" || text.length < 20 || text.length > MAX_ART) return { ok: false, why: "size" };
  const body = text.replace(/^\uFEFF/, "").replace(/^\s*(<\?xml[^>]*\?>|<!DOCTYPE[^>]*>|<!--[\s\S]*?-->|\s)*/i, "");
  if (!/^<svg[\s>]/i.test(body) || !/<\/svg>\s*$/i.test(body)) return { ok: false, why: "not-svg" };
  if (/<\s*(script|foreignObject|iframe|object|embed|audio|video|link|meta)\b/i.test(body)) return { ok: false, why: "script" };
  if (/\son[a-z]+\s*=/i.test(body) || /javascript\s*:/i.test(body) || /<!ENTITY/i.test(text)) return { ok: false, why: "script" };
  if (/(?:href|src)\s*=\s*["']\s*(?:https?:)?\/\//i.test(body) || /url\(\s*["']?\s*(?:https?:)?\/\//i.test(body) || /@import/i.test(body)) return { ok: false, why: "outside" };
  return { ok: true, svg: body, pictures: (body.match(/<image\b/gi) || []).length, text: (body.match(/<(text|tspan)\b/gi) || []).length };
}
// A picture as master art, for sizing before the vector exists: a PNG, JPEG or WebP data address and nothing else.
function cleanPic(text) {
  if (typeof text !== "string" || text.length < 40 || text.length > MAX_PIC) return { ok: false, why: "size" };
  return /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(text) ? { ok: true, pic: text } : { ok: false, why: "not-pic" };
}
// One note on a piece's thread: who left it (never a name: "robert" or "designer"), what kind, the words, when.
function note(by, kind, text, now) {
  return { by: by === "owner" || by === "robert" ? "robert" : by === "drawer" ? "drawer" : "designer", kind: KINDS[kind] === 1 ? kind : "note", t: strip(text, 600), at: now };
}
function addNote(rec, n) {
  const list = Array.isArray(rec.msgs) ? rec.msgs : [];
  if (n.kind === "note" && !n.t) return rec;
  rec.msgs = list.concat([n]).slice(-MAX_MSGS);
  return rec;
}
// The printers: what each one asks for, so the last step makes that printer's files. Anything not on this list is dropped.
const MAX_PRINTERS = 12;
function cleanPrinters(list) {
  const out = [], seen = {};
  for (const x of Array.isArray(list) ? list.slice(0, MAX_PRINTERS) : []) {
    if (!x || typeof x !== "object") continue;
    const id = /^[a-z0-9-]{2,24}$/.test(String(x.id)) ? String(x.id) : null, name = strip(x.name, 40);
    if (!id || !name || seen[id]) continue; seen[id] = 1;
    const row = { id, name, png: !!x.png, pdf: !!x.pdf, svg: !!x.svg, dpi: Math.round(num(x.dpi, 72, 1200) || 300), mirror: !!x.mirror, white: !!x.white,
      margin: num(x.margin, 0, 2) || 0, sizes: x.sizes === "one" ? "one" : "all", prefix: strip(x.prefix, 24).replace(/[^A-Za-z0-9-]+/g, "-").replace(/^-+|-+$/g, ""), send: strip(x.send, 200), note: strip(x.note, 400) };
    if (!row.png && !row.pdf && !row.svg) row.png = true;
    out.push(row);
  }
  return out;
}
// what a list row carries: everything but the art itself
function head(rec) {
  return { id: rec.id, code: rec.code, name: rec.name, status: STATUS[rec.status] === 1 ? rec.status : "draft", spec: rec.spec || null, msgs: Array.isArray(rec.msgs) ? rec.msgs.slice(-MAX_MSGS) : [], art: rec.art || null, more: (Array.isArray(rec.more) ? rec.more : []).filter((m) => m && slotOf(m.n)).slice(0, MAX_MORE).map((m) => ({ n: m.n, name: strip(m.name, 60), kind: m.kind === "pic" ? "pic" : "svg", at: m.at || 0 })),
    ask: rec.ask && rec.ask.at ? { at: rec.ask.at, by: rec.ask.by === "robert" ? "robert" : "designer", t: strip(rec.ask.t, 600) } : null, redraw: rec.redraw && rec.redraw.at ? { at: rec.redraw.at, by: rec.redraw.by === "robert" ? "robert" : "designer", why: WHYS[rec.redraw.why] === 1 ? rec.redraw.why : "asked" } : null, at: rec.at || 0 };
}
const order = (a, b) => (a.code < b.code ? -1 : a.code > b.code ? 1 : a.at - b.at);

// A final pick, for the open print page: a code F01, F02, … with a design on it. What anyone may read of one is its
// code, its name and the names of its designs; nothing else on the record (notes, layout, status, asks) leaves here.
const isFinal = (rec) => !!(rec && rec.id && /^F\d{1,3}$/.test(String(rec.code || "")) && rec.art);
const finalHead = (rec) => ({ id: rec.id, code: rec.code, name: strip(rec.name, 80), art: { name: strip(rec.art && rec.art.name, 60) },
  more: (Array.isArray(rec.more) ? rec.more : []).filter((m) => m && slotOf(m.n)).slice(0, MAX_MORE).map((m) => ({ n: m.n, name: strip(m.name, 60) })) });

module.exports = { isFinal, finalHead, MAX_MORE, slotOf, laid, MAX_PRINTERS, cleanPrinters, DESIGNER, DRAWER, MADE, WHYS, drawerOk, MAX_PIECES, MAX_ART, MAX_PIC, MAX_MSGS, STATUS, cleanPic, note, addNote, sha, strip, storeName, designerOk, newId, idOk, cleanHead, cleanSpec, cleanArt, head, order };
