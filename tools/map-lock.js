#!/usr/bin/env node
// tools/map-lock.js — locks one page behind a password of its own (Dec 1, 2026; cycleforchange.org/map/).
// The repo and the site's files are public, so the page is committed as ciphertext only: AES-256-GCM, the key from the
// password by PBKDF2-SHA256. The browser asks for the password and decrypts it there; nothing signs in, nothing is
// stored on a server, and the password opens this page and nothing else. The plain page and the password never go in git.
//   MAP_PASSWORD='…' node tools/map-lock.js <plain.html> [cfc-site/map/index.html]
const fs = require("fs"), path = require("path"), { webcrypto: wc } = require("crypto");
const ITER = 600000;
(async () => {
  const [src, out = path.join(__dirname, "..", "cfc-site", "map", "index.html")] = process.argv.slice(2);
  const pw = process.env.MAP_PASSWORD;
  if (!src || !pw) { console.error("usage: MAP_PASSWORD=… node tools/map-lock.js <plain.html> [out]"); process.exit(1); }
  const salt = wc.getRandomValues(new Uint8Array(16)), iv = wc.getRandomValues(new Uint8Array(12));
  const base = await wc.subtle.importKey("raw", new TextEncoder().encode(pw.trim().toLowerCase()), "PBKDF2", false, ["deriveKey"]);
  const key = await wc.subtle.deriveKey({ name: "PBKDF2", salt, iterations: ITER, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  const ct = new Uint8Array(await wc.subtle.encrypt({ name: "AES-GCM", iv }, key, fs.readFileSync(src)));
  const b64 = (u) => Buffer.from(u).toString("base64");
  const page = fs.readFileSync(path.join(__dirname, "map-lock.html"), "utf8")
    .replace("__SALT__", b64(salt)).replace("__IV__", b64(iv)).replace("__ITER__", String(ITER)).replace("__DATA__", b64(ct));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, page);
  console.log(`locked ${src} → ${out} (${page.length} bytes)`);
})();
