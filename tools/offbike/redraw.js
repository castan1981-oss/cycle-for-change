// The redraw check's hands (Dec 22, 2026). Robert: "push a button and it creates the file we use … instead of you
// checking to see if anything's on the shelf". The studio's Make the file button draws a piece from its vote-page
// picture; a piece it can't draw, or one someone asks about, waits on a clean redraw. A scheduled Claude task runs this
// a few times a day, redraws what's waiting and puts each file on its piece.
//
//   STUDIO_DRAWER=… node tools/offbike/redraw.js list
//       the pieces waiting: id, code, name, why
//   STUDIO_DRAWER=… OFFBIKE_PASS=… node tools/offbike/redraw.js get <id> <folder>
//       what to draw from, into <folder>: piece.json (code, name, the vote page's words, where each view sits on its
//       sheet), the sheets those views are on (sheet-NN.jpg) and the design on the piece now, if any (now.svg)
//   STUDIO_DRAWER=… node tools/offbike/redraw.js put <id> <file.svg> ["a note for the two of them"]
//       the clean redraw onto the piece; the ask is then done
//
// The two keys come in by the environment and are never written anywhere here. STUDIO_DRAWER is the redraw check's own
// key (netlify/functions/lib/studio.js has only its hash); it reads and writes the waiting pieces and nothing else.
// <folder> must be outside the repo: the readable artwork is never in git (CLAUDE.md §8, Off-bike 2027).
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const SITE = (process.env.STUDIO_SITE || "https://cycleforchange.org").replace(/\/$/, "");
const root = path.join(__dirname, "..", "..");
const key = process.env.STUDIO_DRAWER || "";
const [cmd, a, b, c] = process.argv.slice(2);
const die = (m) => { console.error(m); process.exit(1); };
if (!key) die("STUDIO_DRAWER is not set.");

async function api(body) {
  const r = await fetch(SITE + "/api/studio", { method: "POST", headers: { "Content-Type": "application/json", Origin: SITE }, body: JSON.stringify({ ...body, key }) });
  let j; try { j = await r.json(); } catch (_) { j = { ok: false, error: "http " + r.status }; }
  if (!j.ok) die(`${body.op}: ${j.error || r.status}${j.why ? " (" + j.why + ")" : ""}`);
  return j;
}
async function unlock(aes, name, v) {
  const r = await fetch(`${SITE}/offbike/art/${name}?v=${v}`);
  if (!r.ok) die(`${name}: http ${r.status}`);
  const u = Buffer.from(await r.arrayBuffer());
  const d = crypto.createDecipheriv("aes-256-gcm", aes, u.subarray(0, 12));
  d.setAuthTag(u.subarray(u.length - 16));
  return Buffer.concat([d.update(u.subarray(12, u.length - 16)), d.final()]);
}

(async () => {
  if (cmd === "list") {
    const j = await api({ op: "wanted" });
    if (!j.pieces.length) { console.log("nothing is waiting on a redraw"); return; }
    for (const p of j.pieces) console.log([p.id, p.code, p.name || "", "why: " + p.redraw.why, p.art ? "has a file (" + (p.art.made || p.art.kind) + ")" : "no file yet"].join(" | "));
    return;
  }
  if (cmd === "get") {
    if (!a || !b) die("usage: redraw.js get <id> <folder outside the repo>");
    const out = path.resolve(b);
    if (!path.relative(root, out).startsWith("..")) die("That folder is inside the repo. The readable artwork never goes in git: pick a folder outside it.");
    const pass = process.env.OFFBIKE_PASS || ""; if (!pass) die("OFFBIKE_PASS is not set.");
    const piece = (await api({ op: "wanted" })).pieces.find((p) => p.id === a); if (!piece) die("That piece isn't waiting on a redraw.");
    const gate = JSON.parse(fs.readFileSync(path.join(root, "netlify", "functions", "lib", "offbike-gate.json"), "utf8"));
    const v = require(path.join(root, "scripts", "build-offbike.js")).V;
    const aes = crypto.pbkdf2Sync(pass, Buffer.from(gate.salt, "hex"), gate.iter, 64, "sha256").subarray(0, 32);
    let cat; try { cat = JSON.parse((await unlock(aes, "catalog.bin", v)).toString("utf8")); } catch (_) { die("The code didn't open the artwork."); }
    const d = cat.designs.find((x) => x[0] === piece.code); if (!d) die(`${piece.code} isn't in the vote page's catalog.`);
    fs.mkdirSync(out, { recursive: true });
    const sheets = [...new Set((d[6] || []).map((x) => x[0]))];
    for (const i of sheets) { const n = String(i).padStart(2, "0"); fs.writeFileSync(path.join(out, `sheet-${n}.jpg`), await unlock(aes, `b-${n}.bin`, v)); }
    fs.writeFileSync(path.join(out, "piece.json"), JSON.stringify({ id: piece.id, code: piece.code, name: piece.name, why: piece.redraw.why, garment: d[3], words: d[4], note: d[7] || "", views: (d[6] || []).map((x) => ({ sheet: `sheet-${String(x[0]).padStart(2, "0")}.jpg`, sheetSize: cat.boards[x[0]], x: x[1], y: x[2], w: x[3], h: x[4] })), spec: piece.spec || null }, null, 2));
    if (piece.art) { const g = await api({ op: "getart", id: a }); if (g.svg) fs.writeFileSync(path.join(out, "now.svg"), g.svg); }
    console.log(`${piece.code}: ${sheets.length} sheet${sheets.length === 1 ? "" : "s"} and piece.json in ${out}`);
    return;
  }
  if (cmd === "put") {
    if (!a || !b || !fs.existsSync(b)) die('usage: redraw.js put <id> <file.svg> ["a note"]');
    const svg = fs.readFileSync(b, "utf8");
    if (/<(text|tspan|image)\b/i.test(svg)) die("That file has live lettering or a picture inside. A clean redraw is shapes only: outline the lettering first.");
    const j = await api({ op: "art", id: a, svg, name: path.basename(b, ".svg").slice(0, 60), note: c || "" });
    console.log(`${j.piece.code}: the redraw is on the piece`);
    return;
  }
  die("usage: redraw.js list | get <id> <folder> | put <id> <file.svg> [note]");
})().catch((e) => die(String((e && e.message) || e)));
