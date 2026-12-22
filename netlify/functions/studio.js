// /api/studio → /.netlify/functions/studio (netlify.toml). The door for the off-bike studio's designer side (Dec 21,
// 2026); the rules and what is stored are in lib/studio.js. POSTs carry JSON { op, key?, … } from the page itself.
// Who: "owner" is Robert (the /training/ cookie); "designer" is whoever holds the private link's key.
//   in                         who you are and every piece on the shelf (no art)
//   add     { code, name }     a new piece on the shelf
//   save    { id, spec }       the layout: garment, size, color and each placement in inches
//   art     { id, svg, name }  the piece's master art, an SVG                 getart { id } reads it back
//   send    { id, note }       hand it to Robert
//   approve { id } / back { id, reply } / reopen { id } / remove { id }       Robert only
//   kept                       the pop-up's pieces with at least one Keep, most kept first. Robert only: the tally is his.
"use strict";
const L = require("./lib/studio");
const A = require("./lib/apparel");
const T = require("./lib/training");
const blobs = require("./lib/blobs");

const HEAD = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Content-Type": "application/json; charset=utf-8" };
const json = (status, body) => ({ statusCode: status, headers: HEAD, body: JSON.stringify(body) });
const lower = (h) => { const out = {}; for (const k of Object.keys(h || {})) out[k.toLowerCase()] = h[k]; return out; };

async function shelf(store) {
  const out = [];
  let listed;
  try { listed = await store.list({ prefix: "p/" }); } catch (_) { return out; }
  for (const b of ((listed && listed.blobs) || []).slice(0, L.MAX_PIECES)) {
    const rec = await store.get(b.key, { type: "json" });
    if (rec && rec.id) out.push(L.head(rec));
  }
  return out.sort(L.order);
}

exports.handler = async (event) => {
  blobs.connect(event);
  const h = lower(event.headers);
  if (event.httpMethod !== "POST") return json(405, { ok: false, error: "method" });
  if (!T.originOk(h)) return json(403, { ok: false, error: "origin" });
  if ((event.body || "").length > L.MAX_ART + 4000) return json(413, { ok: false, error: "size" });
  let body;
  try { body = JSON.parse(event.body || "{}"); } catch (_) { return json(400, { ok: false, error: "json" }); }
  let store, sessions;
  try { store = blobs.store(L.storeName(h)); sessions = blobs.store(T.storeName(h)); } catch (_) { return json(500, { ok: false, error: "store" }); }

  try {
    let owner = false;
    try { const who = await T.whoIs(sessions, h, Date.now()); owner = !!(who && who.id === "robert"); } catch (_) { /* not signed in */ }
    const role = owner ? "owner" : L.designerOk(body.key) ? "designer" : null;
    if (!role) return json(401, { ok: false, error: "sign-in" });
    const op = body.op, now = Date.now();

    if (op === "in") return json(200, { ok: true, role, pieces: await shelf(store) });

    if (op === "kept") {
      if (!owner) return json(401, { ok: false, error: "sign-in" });
      const people = [];
      try {
        const votes = blobs.store(A.storeName(h));
        for (const b of (((await votes.list({ prefix: "v/" })) || {}).blobs || []).slice(0, A.MAX_PEOPLE)) {
          const rec = await votes.get(b.key, { type: "json" });
          if (rec && rec.doc) people.push({ v: A.cleanDoc(rec.doc).v });
        }
      } catch (_) { /* no votes yet */ }
      return json(200, { ok: true, rows: A.tally(people).filter((r) => r.k > 0).sort((a, b) => b.k - a.k || b.score - a.score).slice(0, 60).map((r) => ({ id: r.id, k: r.k, m: r.m, p: r.p })) });
    }

    if (op === "add") {
      const hd = L.cleanHead(body);
      if (!hd) return json(400, { ok: false, error: "code" });
      const all = await shelf(store);
      if (all.length >= L.MAX_PIECES) return json(429, { ok: false, error: "full" });
      const rec = { id: L.newId(), code: hd.code, name: hd.name, status: "draft", spec: null, note: "", reply: "", art: null, at: now };
      await store.setJSON(`p/${rec.id}`, rec);
      return json(200, { ok: true, piece: L.head(rec) });
    }

    if (!L.idOk(body.id)) return json(400, { ok: false, error: "id" });
    const key = `p/${body.id}`, rec = await store.get(key, { type: "json" });
    if (!rec) return json(404, { ok: false, error: "gone" });

    if (op === "getart") {
      const svg = rec.art ? await store.get(`a/${rec.id}`, { type: "text" }) : null;
      return svg ? json(200, { ok: true, svg }) : json(404, { ok: false, error: "no-art" });
    }
    if (op === "remove") {
      if (!owner) return json(401, { ok: false, error: "sign-in" });
      await store.delete(key); try { await store.delete(`a/${rec.id}`); } catch (_) { /* none */ }
      return json(200, { ok: true });
    }
    if (op === "approve" || op === "back" || op === "reopen") {
      if (!owner) return json(401, { ok: false, error: "sign-in" });
      if (op === "approve" && !(rec.art && rec.spec)) return json(409, { ok: false, error: "unfinished" });
      rec.status = op === "approve" ? "approved" : "draft";
      if (op === "back") rec.reply = L.strip(body.reply, 600);
      rec.at = now; await store.setJSON(key, rec);
      return json(200, { ok: true, piece: L.head(rec) });
    }

    if (rec.status === "approved") return json(409, { ok: false, error: "locked" });
    if (op === "save") {
      const spec = L.cleanSpec(body.spec);
      if (!spec) return json(400, { ok: false, error: "spec" });
      rec.spec = spec; rec.at = now; await store.setJSON(key, rec);
      return json(200, { ok: true, piece: L.head(rec) });
    }
    if (op === "art") {
      const art = L.cleanArt(body.svg);
      if (!art.ok) return json(400, { ok: false, error: "art", why: art.why });
      await store.set(`a/${rec.id}`, art.svg);
      rec.art = { name: L.strip(body.name, 60), pictures: art.pictures, text: art.text, at: now }; rec.at = now;
      if (rec.status === "sent") rec.status = "draft";
      await store.setJSON(key, rec);
      return json(200, { ok: true, piece: L.head(rec) });
    }
    if (op === "send") {
      if (!(rec.art && rec.spec)) return json(409, { ok: false, error: "unfinished" });
      rec.status = "sent"; rec.note = L.strip(body.note, 600); rec.reply = ""; rec.at = now; await store.setJSON(key, rec);
      return json(200, { ok: true, piece: L.head(rec) });
    }
    return json(400, { ok: false, error: "op" });
  } catch (_) {
    return json(500, { ok: false, error: "server" });
  }
};
