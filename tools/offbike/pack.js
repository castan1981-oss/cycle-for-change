// OFFBIKE_PASS='…' node tools/offbike/pack.js <folder>     (Dec 21, 2026)
// Locks the off-bike artwork for /offbike/. <folder> holds catalog.json ({ designs, boards }) and b-00.jpg … b-NN.jpg,
// the source sheets. It is never in git: the repo is public, and the concepts are private until Robert says otherwise.
// Writes cfc-site/offbike/art/catalog.bin and b-NN.bin (AES-256-GCM: 12 bytes of iv, then the sealed file) and
// netlify/functions/lib/offbike-gate.json (the salt, the count and the SHA-256 of the pass the page shows the function).
// The password is never written anywhere here; it comes in by the environment and goes to Robert by hand.
// A new password, or new artwork: run this again, then node scripts/build-offbike.js, and commit both.
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ITER = 600000;
const root = path.join(__dirname, "..", "..");
const src = process.argv[2];
const pass = process.env.OFFBIKE_PASS || "";
if (!src || !fs.existsSync(path.join(src, "catalog.json"))) { console.error("usage: OFFBIKE_PASS=… node tools/offbike/pack.js <folder with catalog.json and b-NN.jpg>"); process.exit(1); }
// Robert, Dec 21, 2026: a short code ("2027") is his call: "Early leaks don't matter." A short code is a courtesy lock only.
if (pass.length < 4) { console.error("OFFBIKE_PASS must be 4 characters or more."); process.exit(1); }
// The final picks are sealed with the same key. A new code or a fresh salt would leave them unreadable, so say so.
const stale = () => { try { return fs.readdirSync(path.join(root, "cfc-site", "offbike", "art")).some((f) => /^f-.*\.bin$/.test(f)); } catch (_) { return false; } };

// The salt is kept from the last pack when there is one (OFFBIKE_NEW_SALT=1 for a fresh one), so adding artwork under
// the same code doesn't send everyone back to the door. Every file still gets its own new iv.
const gatePath = path.join(root, "netlify", "functions", "lib", "offbike-gate.json");
let old = null; try { old = JSON.parse(fs.readFileSync(gatePath, "utf8")); } catch (_) { /* first pack */ }
const salt = old && /^[0-9a-f]{32}$/.test(old.salt || "") && !process.env.OFFBIKE_NEW_SALT ? Buffer.from(old.salt, "hex") : crypto.randomBytes(16);
const bits = crypto.pbkdf2Sync(pass, salt, ITER, 64, "sha256");
const key = bits.subarray(0, 32), tok = bits.subarray(32).toString("hex");
const seal = (buf) => { const iv = crypto.randomBytes(12); const c = crypto.createCipheriv("aes-256-gcm", key, iv); return Buffer.concat([iv, c.update(buf), c.final(), c.getAuthTag()]); };

const art = path.join(root, "cfc-site", "offbike", "art");
fs.mkdirSync(art, { recursive: true });
// Only the catalog and its sheets are replaced: the final picks (f-*.bin, tools/offbike/picks.js) stay through a repack.
for (const f of fs.readdirSync(art)) if (/^(catalog|b-\d\d)\.bin$/.test(f)) fs.unlinkSync(path.join(art, f));
const cat = JSON.parse(fs.readFileSync(path.join(src, "catalog.json"), "utf8"));
if (!Array.isArray(cat.designs) || !Array.isArray(cat.boards)) { console.error("catalog.json needs designs and boards"); process.exit(1); }
fs.writeFileSync(path.join(art, "catalog.bin"), seal(Buffer.from(JSON.stringify(cat))));
let bytes = 0;
cat.boards.forEach((_, i) => { const n = String(i).padStart(2, "0"); const b = seal(fs.readFileSync(path.join(src, `b-${n}.jpg`))); bytes += b.length; fs.writeFileSync(path.join(art, `b-${n}.bin`), b); });
fs.writeFileSync(path.join(root, "netlify", "functions", "lib", "offbike-gate.json"),
  JSON.stringify({ salt: salt.toString("hex"), iter: ITER, check: crypto.createHash("sha256").update(tok).digest("hex"), count: cat.designs.length }, null, 2) + "\n");
if (stale()) console.log("Final picks are in art/ too. If the code or the salt changed, run tools/offbike/picks.js again with the same OFFBIKE_PASS.");
console.log(`locked ${cat.designs.length} designs on ${cat.boards.length} sheets (${Math.round(bytes / 1024)} KB)`);
