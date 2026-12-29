// /api/studio → /.netlify/functions/studio (netlify.toml). The door for the off-bike studio's designer side (Dec 21,
// 2026); the rules and what is stored are in lib/studio.js. POSTs carry JSON { op, key?, … } from the page itself.
// Who: "owner" is Robert (the /training/ cookie); "designer" is whoever holds the private link's key.
//   finals / finalart { id }   open to anyone, for the print page: the final picks and their design files, nothing else
//   in                         who you are and every piece on the shelf (no art)
//   add     { code, name }     a piece on the shelf; a code already there answers with that piece, never a second one
//   save    { id, spec }       the layout: garment, size, color and each placement in inches
//   art     { id, svg | pic, name }  the piece's master art: an SVG, or a picture to size with      getart { id } reads it back
//   say     { id, text }       a note on the piece's thread, from either of them, any time
//   send    { id, note }       hand it to Robert
//   approve { id } / back { id, note } / reopen { id } / remove { id }        Robert only
//   printers                   the printers they send files to and what each asks for      setprinters { printers } saves the list
//   art { …, slot } / copyart { id, from } / dropart { id, slot }   one more design on the piece (five at most): a file, or a copy of another piece's
//   ask     { id, text, on }   "Ask Claude to do it": a note the scheduled check acts on (or take the ask back)
//   redraw  { id, on, why }    ask for a clean redraw of the piece's design (or take the ask back)
// The drawer (Claude's scheduled check, its own key) has these and no others, and only on a piece someone asked it about:
//   lay { id, spec } / done { id, note }   for an "Ask Claude" note: move the design, and say it's done
//   wanted                     the pieces waiting on a clean redraw or an ask
//   getart  { id }             the design on one of those, to draw from
//   art     { id, svg, note }  the clean redraw, onto one of those; the ask is then done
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
  if ((event.body || "").length > L.MAX_PIC + 4000) return json(413, { ok: false, error: "size" });
  let body;
  try { body = JSON.parse(event.body || "{}"); } catch (_) { return json(400, { ok: false, error: "json" }); }
  let store, sessions;
  try { store = blobs.store(L.storeName(h)); sessions = blobs.store(T.storeName(h)); } catch (_) { return json(500, { ok: false, error: "store" }); }

  try {
    let owner = false;
    try { const who = await T.whoIs(sessions, h, Date.now()); owner = !!(who && who.id === "robert"); } catch (_) { /* not signed in */ }
    const role = owner ? "owner" : L.designerOk(body.key) ? "designer" : L.drawerOk(body.key) ? "drawer" : null;
    const op = body.op, now = Date.now();

    // The print page (/make/) is open to anyone (Robert, Dec 29, 2026: "Anyone can open no code"). Two reads, no key:
    // the final picks on the shelf, and the design files on one of them. Only a final pick (a code F01, F02, …, with a
    // design), only its code, name and design names: never a note, a layout, where it stands, or any other piece.
    if (op === "finals") return json(200, { ok: true, pieces: (await shelf(store)).filter(L.isFinal).map(L.finalHead) });
    if (op === "finalart") {
      if (!L.idOk(body.id)) return json(404, { ok: false, error: "no-art" });
      const frec = await store.get(`p/${body.id}`, { type: "json" });
      if (!L.isFinal(frec)) return json(404, { ok: false, error: "no-art" });
      const fslot = L.slotOf(body.slot);
      if (fslot && !(frec.more || []).some((m) => m.n === fslot)) return json(404, { ok: false, error: "no-art" });
      const ftext = await store.get(fslot ? `a/${frec.id}.${fslot}` : `a/${frec.id}`, { type: "text" });
      if (!ftext) return json(404, { ok: false, error: "no-art" });
      return json(200, ftext.startsWith("data:image/") ? { ok: true, pic: ftext } : { ok: true, svg: ftext });
    }
    if (!role) return json(401, { ok: false, error: "sign-in" });

    if (role === "drawer") {
      if (op === "wanted") return json(200, { ok: true, pieces: (await shelf(store)).filter((p) => (p.redraw || p.ask) && p.status !== "approved") });
      if ((op !== "getart" && op !== "art") || !L.idOk(body.id)) return json(401, { ok: false, error: "sign-in" });
      const dkey = `p/${body.id}`, drec = await store.get(dkey, { type: "json" });
      if (!drec || !(drec.redraw || drec.ask) || drec.status === "approved") return json(404, { ok: false, error: "gone" });
      const dslot = L.slotOf(body.slot), dname = dslot ? `a/${drec.id}.${dslot}` : `a/${drec.id}`;
      // what was asked of Claude in a note ("Ask Claude to do it"): it may also move the design, and says when it's done
      if (op === "lay") {
        if (!drec.ask) return json(404, { ok: false, error: "gone" });
        const spec = L.cleanSpec(body.spec); if (!spec) return json(400, { ok: false, error: "spec" });
        drec.spec = spec; drec.at = now; if (drec.status === "sent") drec.status = "draft";
        await store.setJSON(dkey, drec); return json(200, { ok: true, piece: L.head(drec) });
      }
      if (op === "done") {
        if (!drec.ask) return json(404, { ok: false, error: "gone" });
        drec.ask = null; L.addNote(drec, L.note("drawer", "done", body.note || "Done. Have a look.", now)); drec.at = now;
        await store.setJSON(dkey, drec); return json(200, { ok: true, piece: L.head(drec) });
      }
      if (op === "getart") {
        const text = (dslot ? (drec.more || []).some((m) => m.n === dslot) : drec.art) ? await store.get(dname, { type: "text" }) : null;
        if (!text) return json(404, { ok: false, error: "no-art" });
        return json(200, text.startsWith("data:image/") ? { ok: true, pic: text } : { ok: true, svg: text });
      }
      const dart = L.cleanArt(body.svg);
      if (!dart.ok) return json(400, { ok: false, error: "art", why: dart.why });
      await store.set(dname, dart.svg);
      if (dslot) {
        const row = (drec.more || []).find((m) => m.n === dslot); if (!row) return json(404, { ok: false, error: "no-art" });
        row.kind = "svg"; row.at = now;
      } else {
        const was = drec.art;
        drec.art = { name: L.strip(body.name, 60) || drec.code, kind: "svg", pictures: dart.pictures, text: dart.text, made: drec.redraw || !was ? "redraw" : was.made || "hand", at: now };
      }
      if (drec.redraw) { drec.redraw = null; L.addNote(drec, L.note("drawer", "note", body.note || "The clean redraw is on this piece now. Check it against the picture.", now)); }
      drec.at = now; if (drec.status === "sent") drec.status = "draft";
      await store.setJSON(dkey, drec);
      return json(200, { ok: true, piece: L.head(drec) });
    }

    if (op === "in") return json(200, { ok: true, role, pieces: await shelf(store) });

    if (op === "printers") return json(200, { ok: true, printers: L.cleanPrinters(await store.get("doc/printers", { type: "json" })) });
    if (op === "setprinters") {
      const list = L.cleanPrinters(body.printers);
      await store.setJSON("doc/printers", list);
      return json(200, { ok: true, printers: list });
    }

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
      const same = all.find((p) => p.code === hd.code);
      if (same) return json(200, { ok: true, piece: same, existing: true });
      if (all.length >= L.MAX_PIECES) return json(429, { ok: false, error: "full" });
      const rec = { id: L.newId(), code: hd.code, name: hd.name, status: "draft", spec: null, msgs: [], art: null, at: now };
      await store.setJSON(`p/${rec.id}`, rec);
      return json(200, { ok: true, piece: L.head(rec) });
    }

    if (!L.idOk(body.id)) return json(400, { ok: false, error: "id" });
    const key = `p/${body.id}`, rec = await store.get(key, { type: "json" });
    if (!rec) return json(404, { ok: false, error: "gone" });

    const slot = L.slotOf(body.slot), aname = slot ? `a/${rec.id}.${slot}` : `a/${rec.id}`;
    if (op === "getart") {
      const text = (slot ? (rec.more || []).some((m) => m.n === slot) : rec.art) ? await store.get(aname, { type: "text" }) : null;
      if (!text) return json(404, { ok: false, error: "no-art" });
      return json(200, text.startsWith("data:image/") ? { ok: true, pic: text } : { ok: true, svg: text });
    }
    if (op === "remove") {
      // Robert removes any piece; the designer only one with nothing on it (a mistyped code)
      if (!owner && (rec.art || L.laid(rec) || (rec.msgs || []).length)) return json(401, { ok: false, error: "sign-in" });
      await store.delete(key); try { await store.delete(`a/${rec.id}`); } catch (_) { /* none */ }
      for (const m of rec.more || []) { try { await store.delete(`a/${rec.id}.${m.n}`); } catch (_) { /* none */ } }
      return json(200, { ok: true });
    }
    if (op === "approve" || op === "back" || op === "reopen") {
      if (!owner) return json(401, { ok: false, error: "sign-in" });
      if (op === "approve" && !(rec.art && L.laid(rec))) return json(409, { ok: false, error: "unfinished" });
      // he approves what he was looking at: if the piece moved since his page read it, he looks again first
      if (op === "approve" && body.at && body.at !== rec.at) return json(409, { ok: false, error: "changed" });
      rec.status = op === "approve" ? "approved" : op === "back" ? "back" : "draft";
      L.addNote(rec, L.note("robert", op === "approve" ? "approved" : op === "back" ? "back" : "reopened", op === "reopen" ? "" : body.note, now));
      rec.at = now; await store.setJSON(key, rec);
      return json(200, { ok: true, piece: L.head(rec) });
    }

    if (op === "say") {
      const n = L.note(role, "note", body.text, now);
      if (!n.t) return json(400, { ok: false, error: "empty" });
      L.addNote(rec, n); rec.at = now; await store.setJSON(key, rec);
      return json(200, { ok: true, piece: L.head(rec) });
    }
    if (rec.status === "approved") return json(409, { ok: false, error: "locked" });
    // "Ask Claude to do it": a note meant for the scheduled check, which changes the design or the layout and answers
    if (op === "ask") {
      if (body.on === false) { rec.ask = null; rec.at = now; await store.setJSON(key, rec); return json(200, { ok: true, piece: L.head(rec) }); }
      const n = L.note(role, "ask", body.text, now); if (!n.t) return json(400, { ok: false, error: "empty" });
      rec.ask = { at: now, by: n.by, t: n.t }; L.addNote(rec, n); rec.at = now; await store.setJSON(key, rec);
      return json(200, { ok: true, piece: L.head(rec) });
    }
    // one more design on the piece: a copy of another piece's design, or (below, "art" with a slot) a file added to it
    if (op === "copyart" || op === "dropart") {
      rec.more = (Array.isArray(rec.more) ? rec.more : []).filter((m) => m && L.slotOf(m.n));
      if (op === "dropart") {
        if (!slot) return json(400, { ok: false, error: "slot" });
        rec.more = rec.more.filter((m) => m.n !== slot); try { await store.delete(aname); } catch (_) { /* none */ }
        if (rec.spec && Array.isArray(rec.spec.pieces)) rec.spec.pieces = rec.spec.pieces.filter((x) => x.a !== slot);
      } else {
        if (!L.idOk(body.from)) return json(400, { ok: false, error: "id" });
        const src = await store.get(`p/${body.from}`, { type: "json" }), text = src && src.art ? await store.get(`a/${src.id}`, { type: "text" }) : null;
        if (!text) return json(404, { ok: false, error: "no-art" });
        let free = 0; for (let n = 1; n <= L.MAX_MORE; n++) if (!rec.more.some((m) => m.n === n)) { free = n; break; }
        if (!free) return json(429, { ok: false, error: "more-full" });
        await store.set(`a/${rec.id}.${free}`, text);
        rec.more.push({ n: free, name: L.strip([src.code, src.name].filter(Boolean).join(" · "), 60), kind: text.startsWith("data:image/") ? "pic" : "svg", at: now });
      }
      rec.at = now; if (rec.status === "sent" && !owner) rec.status = "draft";
      await store.setJSON(key, rec);
      return json(200, { ok: true, piece: L.head(rec) });
    }
    if (op === "save") {
      const spec = L.cleanSpec(body.spec);
      if (!spec) return json(400, { ok: false, error: "spec" });
      rec.spec = spec; rec.at = now;
      // the designer moved it after sending: it is his again until he sends it again (Robert adjusting it while he reviews keeps it sent)
      if (rec.status === "sent" && !owner) rec.status = "draft";
      await store.setJSON(key, rec);
      return json(200, { ok: true, piece: L.head(rec) });
    }
    if (op === "unsend") {
      if (rec.status !== "sent") return json(200, { ok: true, piece: L.head(rec) });
      rec.status = "draft"; L.addNote(rec, L.note(role, "note", "Took it back to keep working on it.", now)); rec.at = now; await store.setJSON(key, rec);
      return json(200, { ok: true, piece: L.head(rec) });
    }
    if (op === "art") {
      const isPic = typeof body.pic === "string";
      const art = isPic ? L.cleanPic(body.pic) : L.cleanArt(body.svg), had = rec.art;
      if (!art.ok) return json(400, { ok: false, error: "art", why: art.why });
      if (body.slot != null && body.slot !== 0) {
        // a file added as one more design: slot "new" takes the next free one, a number replaces that one
        rec.more = (Array.isArray(rec.more) ? rec.more : []).filter((m) => m && L.slotOf(m.n));
        let n = slot; if (!n) { for (let k = 1; k <= L.MAX_MORE; k++) if (!rec.more.some((m) => m.n === k)) { n = k; break; } }
        if (!n) return json(429, { ok: false, error: "more-full" });
        await store.set(`a/${rec.id}.${n}`, isPic ? art.pic : art.svg);
        rec.more = rec.more.filter((m) => m.n !== n).concat([{ n, name: L.strip(body.name, 60), kind: isPic ? "pic" : "svg", at: now }]).sort((x, y) => x.n - y.n);
        rec.at = now; if (rec.status === "sent" && !owner) rec.status = "draft";
        await store.setJSON(key, rec);
        return json(200, { ok: true, piece: L.head(rec), slot: n });
      }
      await store.set(`a/${rec.id}`, isPic ? art.pic : art.svg);
      rec.art = isPic ? { name: L.strip(body.name, 60), kind: "pic", at: now } : { name: L.strip(body.name, 60), kind: "svg", pictures: art.pictures, text: art.text, at: now };
      /* how it got here stays with it: a recolor keeps what the design was; a file added by hand answers a redraw ask */
      const made = L.MADE[body.made] === 1 && body.made !== "redraw" ? body.made : !isPic && had && had.kind === "svg" && L.MADE[had.made] === 1 && body.made !== "hand" ? had.made : null;
      if (made) rec.art.made = made;
      if (body.made === "hand") rec.redraw = null;
      rec.at = now;
      if (rec.status === "sent") rec.status = "draft";
      await store.setJSON(key, rec);
      return json(200, { ok: true, piece: L.head(rec) });
    }
    if (op === "redraw") {
      if (body.on === false) { rec.redraw = null; rec.at = now; await store.setJSON(key, rec); return json(200, { ok: true, piece: L.head(rec) }); }
      if (!rec.redraw) L.addNote(rec, L.note(role, "redraw", "", now));
      rec.redraw = { at: now, by: role === "owner" ? "robert" : "designer", why: L.WHYS[body.why] === 1 ? body.why : "asked" };
      rec.at = now; await store.setJSON(key, rec);
      return json(200, { ok: true, piece: L.head(rec) });
    }
    if (op === "send") {
      if (!(rec.art && L.laid(rec))) return json(409, { ok: false, error: "unfinished" });
      rec.status = "sent"; L.addNote(rec, L.note(role, "sent", body.note, now)); rec.at = now; await store.setJSON(key, rec);
      return json(200, { ok: true, piece: L.head(rec) });
    }
    return json(400, { ok: false, error: "op" });
  } catch (_) {
    return json(500, { ok: false, error: "server" });
  }
};
