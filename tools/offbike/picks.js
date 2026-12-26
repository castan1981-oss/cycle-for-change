// OFFBIKE_PASS='…' node tools/offbike/picks.js <folder>     (Dec 26, 2026)
// Locks Robert's final picks for /offbike/ ("Final picks", over the All view). <folder> is never in git (the repo is
// public). It holds picks.json and the pictures it names:
//   { "picks": [ { "key": "crew", "code": "F01", "name": "…", "caption": "…", "alt": "…", "size": 1254,
//                  "webp": { "640": "assets/Crew-640.webp", "1254": "assets/Crew-1254.webp" }, "jpg": "assets/Crew.jpg",
//                  "png": "originals/….png" } ] }
// Writes cfc-site/offbike/art/f-picks.bin (the list and its words) and f-<key>-640.bin, f-<key>-1254.bin, f-<key>.bin
// and f-<key>-src.bin (the lossless original: what the designer downloads and what the studio shows and traces; its
// code, F01 …, is the piece's code on the studio shelf and is in no catalog, so nothing can be answered about it)
// (the pictures as supplied: never redrawn, cropped or re-encoded here), sealed the way pack.js seals the catalog
// (AES-256-GCM, 12 bytes of iv first) with the key made from the same code and the salt in offbike-gate.json. The code
// has to be the page's own: this checks it against the gate and stops if it isn't. These are his selections, not the
// result of a vote: they are no part of the catalog, carry no id, and nothing can be answered about them.
// Running it again replaces the f-*.bin files and nothing else, so there is never a second copy. Then
// node scripts/build-offbike.js (bump V), and commit both.
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const root = path.join(__dirname, "..", "..");
const src = process.argv[2];
const pass = process.env.OFFBIKE_PASS || "";
if (!src || !fs.existsSync(path.join(src, "picks.json"))) { console.error("usage: OFFBIKE_PASS=… node tools/offbike/picks.js <folder with picks.json and its pictures>"); process.exit(1); }
const G = JSON.parse(fs.readFileSync(path.join(root, "netlify", "functions", "lib", "offbike-gate.json"), "utf8"));
const bits = crypto.pbkdf2Sync(pass, Buffer.from(G.salt, "hex"), G.iter, 64, "sha256");
if (crypto.createHash("sha256").update(bits.subarray(32).toString("hex")).digest("hex") !== G.check) { console.error("OFFBIKE_PASS is not the page's code. Nothing written."); process.exit(1); }
const key = bits.subarray(0, 32);
const seal = (buf) => { const iv = crypto.randomBytes(12); const c = crypto.createCipheriv("aes-256-gcm", key, iv); return Buffer.concat([iv, c.update(buf), c.final(), c.getAuthTag()]); };

const list = JSON.parse(fs.readFileSync(path.join(src, "picks.json"), "utf8")).picks;
if (!Array.isArray(list) || !list.length) { console.error("picks.json needs picks"); process.exit(1); }
const kind = (b) => b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a" ? "png" : b.subarray(0, 3).toString("hex") === "ffd8ff" ? "jpg" : b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP" ? "webp" : "";
const seen = {}, files = [], out = [];
for (const p of list) {
  if (!/^[a-z0-9]{2,16}$/.test(p.key || "") || seen[p.key]) { console.error("each pick needs its own short key: " + p.key); process.exit(1); }
  seen[p.key] = 1;
  if (!/^F\d\d$/.test(p.code || "") || seen[p.code]) { console.error(p.key + " needs its own code, F01 to F99"); process.exit(1); }
  seen[p.code] = 1;
  for (const f of ["name", "caption", "alt"]) if (typeof p[f] !== "string" || !p[f].trim()) { console.error(p.key + " needs " + f); process.exit(1); }
  const read = (rel, want) => { const b = fs.readFileSync(path.join(src, rel)); if (kind(b) !== want) { console.error(rel + " is not a " + want); process.exit(1); } return b; };
  files.push([`f-${p.key}-640.bin`, read(p.webp["640"], "webp")], [`f-${p.key}-1254.bin`, read(p.webp["1254"], "webp")], [`f-${p.key}.bin`, read(p.jpg, "jpg")], [`f-${p.key}-src.bin`, read(p.png, "png")]);
  // the original's own size, read off the file: the studio lays its sheet out by it (an original can be bigger than the page's pictures)
  const png = files[files.length - 1][1], srcSize = png.readUInt32BE(16);
  if (srcSize !== png.readUInt32BE(20)) { console.error(p.key + ": the original has to be square"); process.exit(1); }
  out.push({ key: p.key, code: p.code, name: p.name.trim(), caption: p.caption.trim(), alt: p.alt.trim(), size: +p.size || 1254, srcSize });
}
const art = path.join(root, "cfc-site", "offbike", "art");
for (const f of fs.readdirSync(art)) if (/^f-.*\.bin$/.test(f)) fs.unlinkSync(path.join(art, f));
fs.writeFileSync(path.join(art, "f-picks.bin"), seal(Buffer.from(JSON.stringify({ picks: out }))));
let bytes = 0;
for (const [name, buf] of files) { const b = seal(buf); bytes += b.length; fs.writeFileSync(path.join(art, name), b); }
console.log(`locked ${out.length} final picks in ${files.length} pictures (${Math.round(bytes / 1024)} KB)`);
