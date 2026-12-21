// /api/apparel → /.netlify/functions/apparel (netlify.toml). The door for /offbike/ (Dec 21, 2026); the rules and what
// is stored are in lib/apparel.js. POSTs carry JSON { op, … } from the page itself.
//   in      { tok, name }        the password's pass and a first name: that person's saved answers; `owner` when Robert
//                                is also signed in (the /training/ cookie), which is what shows him the Results tab
//   save    { tok, name, doc }   that person's answers, whole
//   results                      everyone's answers and the tally. Robert only (the /training/ cookie), no password.
"use strict";
const L = require("./lib/apparel");
const T = require("./lib/training");
const blobs = require("./lib/blobs");

const HEAD = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Content-Type": "application/json; charset=utf-8" };
const json = (status, body) => ({ statusCode: status, headers: HEAD, body: JSON.stringify(body) });
const lower = (h) => { const out = {}; for (const k of Object.keys(h || {})) out[k.toLowerCase()] = h[k]; return out; };

async function everyone(store) {
  const out = [];
  let listed;
  try { listed = await store.list({ prefix: "v/" }); } catch (_) { return out; }
  for (const b of ((listed && listed.blobs) || []).slice(0, L.MAX_PEOPLE)) {
    const rec = await store.get(b.key, { type: "json" });
    if (rec && rec.doc) out.push({ name: L.strip(rec.name, 40), at: rec.at || 0, v: L.cleanDoc(rec.doc).v, n: L.cleanDoc(rec.doc).n });
  }
  return out;
}

exports.handler = async (event) => {
  blobs.connect(event);
  const h = lower(event.headers);
  if (event.httpMethod !== "POST") return json(405, { ok: false, error: "method" });
  if (!T.originOk(h)) return json(403, { ok: false, error: "origin" });
  if ((event.body || "").length > 60000) return json(413, { ok: false, error: "size" });
  let body;
  try { body = JSON.parse(event.body || "{}"); } catch (_) { return json(400, { ok: false, error: "json" }); }
  let store, sessions;
  try { store = blobs.store(L.storeName(h)); sessions = blobs.store(T.storeName(h)); } catch (_) { return json(500, { ok: false, error: "store" }); }

  try {
    let owner = false;
    try { const who = await T.whoIs(sessions, h, Date.now()); owner = !!(who && who.id === "robert"); } catch (_) { /* not signed in */ }

    if (body.op === "results") {
      if (!owner) return json(401, { ok: false, error: "sign-in" });
      const people = await everyone(store);
      return json(200, { ok: true, people: people.map((p) => ({ name: p.name, at: p.at, answered: Object.keys(p.v).length, notes: p.n })), rows: L.tally(people) });
    }

    if (!L.passOk(body.tok)) return json(401, { ok: false, error: "password" });
    const who = L.person(body.name);
    if (!who) return json(400, { ok: false, error: "name" });
    const key = `v/${who.key}`;

    if (body.op === "in") {
      const rec = await store.get(key, { type: "json" });
      return json(200, { ok: true, name: who.name, doc: rec && rec.doc ? L.cleanDoc(rec.doc) : null, owner });
    }
    if (body.op === "save") {
      const had = await store.get(key, { type: "json" });
      if (!had) { let n = 0; try { n = ((await store.list({ prefix: "v/" })).blobs || []).length; } catch (_) { /* count unknown: let it through */ } if (n >= L.MAX_PEOPLE) return json(429, { ok: false, error: "full" }); }
      await store.setJSON(key, { name: who.name, doc: L.cleanDoc(body.doc), at: Date.now() });
      return json(200, { ok: true });
    }
    return json(400, { ok: false, error: "op" });
  } catch (_) {
    return json(500, { ok: false, error: "server" });
  }
};
