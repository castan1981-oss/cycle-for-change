// Off-bike 2027 (/offbike/, Dec 21, 2026). Robert: "This should be on the site … I just wanna password." A private page
// where the people he invites go through every apparel concept, one at a time: Pass, Maybe or Keep. Not a store; nothing
// here is for sale or approved to be made. The rules live here so netlify/functions/apparel.js stays a thin door and
// tools/test/offbike.test.js can hold them.
//
// Who gets in: anyone with the one code Robert hands out ("2027" since Dec 21, 2026, his call: "Early leaks don't matter,
// and I don't want people to have to use their name"). No name is asked: the browser keeps a random id so each person's
// answers stay their own on that phone. A four-digit code is a courtesy lock, not a secret: it runs on trust. The repo is public, so the password is never here: the browser
// turns it into a key (PBKDF2, the salt and count in offbike-gate.json), half of which opens the artwork and half of
// which is the pass it shows this function. Only that half's SHA-256 is in offbike-gate.json.
// The artwork is in cfc-site/offbike/art/ locked with the other half (AES-GCM), so nothing in the repo or on the site
// shows a design without the password. tools/offbike/pack.js writes both.
//
// The tallies are Robert's alone: they open with the /training/ sign-in (the dashboard's), never with the password.
//
// What's stored (Netlify Blobs, store "apparel"; deploy previews write to "apparel-preview"):
//   v/<random id>   one browser's answers: { v: { id: k|m|p }, n: { id: note } }, when it was saved.
// Nothing else: no name, no email, no phone, no address, nothing about the device.

"use strict";
const crypto = require("crypto");
const GATE = require("./offbike-gate.json");

const MAX_PEOPLE = 300;
const ID = /^[A-Z0-9][A-Z0-9-]{1,7}$/;          // 01 … 30, C01, D-H04, A060
const VOTES = { k: 1, m: 1, p: 1 };
const sha = (s) => crypto.createHash("sha256").update(String(s)).digest("hex");
const strip = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

function storeName(h) {
  const ctx = String((h && h["x-nf-deploy-context"]) || "").toLowerCase();
  const host = String((h && (h["x-forwarded-host"] || h.host)) || "").toLowerCase().split(":")[0];
  return ctx === "production" || /^(www\.)?cycleforchange\.org$/.test(host) ? "apparel" : "apparel-preview";
}
// the pass the browser made from the password: 64 hex characters
function passOk(tok) {
  if (typeof tok !== "string" || !/^[0-9a-f]{64}$/.test(tok) || !/^[0-9a-f]{64}$/.test(GATE.check || "")) return false;
  return crypto.timingSafeEqual(Buffer.from(sha(tok), "hex"), Buffer.from(GATE.check, "hex"));
}
// the random id a browser made for itself: 24 hex characters, nothing about the person or the phone
function person(raw) {
  return typeof raw === "string" && /^[0-9a-f]{24}$/.test(raw) ? { key: raw } : null;
}
function cleanDoc(x) {
  const out = { v: {}, n: {} };
  const d = x && typeof x === "object" ? x : {};
  const v = d.v && typeof d.v === "object" ? d.v : {};
  const n = d.n && typeof d.n === "object" ? d.n : {};
  let count = 0;
  for (const id of Object.keys(v)) { if (count >= 400) break; if (ID.test(id) && VOTES[v[id]] === 1) { out.v[id] = v[id]; count++; } }
  count = 0;
  for (const id of Object.keys(n)) { if (count >= 400) break; const t = ID.test(id) ? strip(n[id], 600) : ""; if (t) { out.n[id] = t; count++; } }
  return out;
}
// Keep counts 2, Maybe 1, Pass 0, averaged; a tie goes to more Keeps, then more answers, then the id
function tally(people) {
  const t = {};
  for (const p of people || []) for (const id of Object.keys((p && p.v) || {})) {
    const row = (t[id] = t[id] || { id, k: 0, m: 0, p: 0 });
    if (VOTES[p.v[id]] === 1) row[p.v[id]]++;
  }
  const rows = Object.values(t).map((r) => ({ ...r, n: r.k + r.m + r.p, score: (2 * r.k + r.m) / (r.k + r.m + r.p) }));
  return rows.sort((a, b) => b.score - a.score || b.k - a.k || b.n - a.n || (a.id < b.id ? -1 : 1));
}

module.exports = { GATE, MAX_PEOPLE, sha, strip, storeName, passOk, person, cleanDoc, tally };
