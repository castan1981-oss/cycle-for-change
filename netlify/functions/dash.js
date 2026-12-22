// /api/dash → /.netlify/functions/dash (netlify.toml). The door for /dashboard/ (Nov 29, 2026); the rules and what is
// stored are in lib/dash.js. Two ways in:
//   Robert, signed in (the /training/ cookie; lib/training.js). POSTs carry JSON { op, … } from the page itself.
//   Claude, sending what it made: the header x-cfc-key (tools/made-put.py). It can add, list, remove and write the
//   master list. Nothing else.
//
//   home                               his name and the counts for the blocks
//   made-list                          everything made, newest first                              (him or the key)
//   made-new    { title, kind, … }     starts a made thing; answers its id                        (the key)
//   made-part   { id, f, n, data }     one part of one file, base64                               (the key)
//   made-thumb  { id, data }           its small picture, base64 JPEG                             (the key)
//   made-done   { id }                 every part is in: show it                                  (the key)
//   made-posted { id, posted }         he posted it (or didn't)                                   (him)
//   made-ok     { id, ok, said }       his answer on one that waits for his OK                    (him)
//   made-remove { id }                 gone, files and all                                        (him or the key)
//   doc-put     { text }  /  doc-get   the master list                                            (the key / him)
//   blocks-put  { blocks }             the blocks on the page and their links (eight at most)     (the key)
//   GET ?op=part&id=&f=&n=   one part of a file;   GET ?op=thumb&id=   the small picture          (him)
//   reviews-list                       rider reviews waiting in the private queue (lib/review-queue.js)  (him)
//   review-post { id, slug? }          post one (slug: the ride, for one typed by hand)              (him)
//   review-drop { id }                 drop one: it never goes up                                    (him)
//   oks-list                           video OKs from /cyclefor/ in the private queue (lib/ok-queue.js)  (him)
//   ok-clear { id }  /  ok-drop { id } cleared to use / taken off the list (the record stays in Netlify)  (him)
//   inbox-list                         check-ins and routes in the private inbox (lib/inbox.js)       (him)
//   inbox-done { kind, id }  /  inbox-drop { kind, id }  dealt with / taken off the list (the record stays in Netlify)  (him)

const L = require("./lib/dash");
const T = require("./lib/training");
const Q = require("./lib/review-queue");
const O = require("./lib/ok-queue");
const I = require("./lib/inbox");
const SD = require("./lib/studio");
const blobs = require("./lib/blobs");

const HEAD = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Content-Type": "application/json; charset=utf-8" };
const json = (status, body) => ({ statusCode: status, headers: HEAD, body: JSON.stringify(body) });
const bin = (buf, type) => ({ statusCode: 200, isBase64Encoded: true, body: Buffer.from(buf).toString("base64"),
  headers: { "Content-Type": type, "Cache-Control": "private, max-age=86400", "X-Robots-Tag": "noindex, nofollow", "X-Content-Type-Options": "nosniff", "Content-Disposition": "attachment" } });
const lower = (h) => { const out = {}; for (const k of Object.keys(h || {})) out[k.toLowerCase()] = h[k]; return out; };
const ab = (buf) => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);

const readIndex = async (store) => { const v = await store.get("index/made", { type: "json" }); return Array.isArray(v) ? v : []; };
const writeIndex = (store, list) => store.setJSON("index/made", list);
async function wipe(store, item) {
  for (let f = 0; f < item.files.length; f++) for (let n = 0; n < item.files[f].parts; n++) await store.delete(`bin/${item.id}/${f}/${n}`);
  await store.delete(`thumb/${item.id}`);
}

exports.handler = async (event) => {
  blobs.connect(event);
  const h = lower(event.headers);
  const now = Date.now();
  let store, sessions;
  try { store = blobs.store(L.storeName(h)); sessions = blobs.store(T.storeName(h)); } catch (e) { return json(500, { ok: false, error: "store" }); }

  try {
    const byKey = L.keyOk(h["x-cfc-key"]);
    let me = null;
    if (!byKey) {
      const who = await T.whoIs(sessions, h, now);
      if (who && who.id === L.OWNER) me = who;
      else return json(who ? 403 : 401, { ok: false, error: who ? "not-yours" : "signin" });
    }

    // ---- reading a file: a plain GET from the signed-in page ----
    if (event.httpMethod === "GET") {
      if (!me) return json(403, { ok: false, error: "signin" });
      const q = event.queryStringParameters || {};
      if (!L.idOk(q.id)) return json(400, { ok: false, error: "id" });
      if (q.op === "thumb") {
        const t = await store.get(`thumb/${q.id}`, { type: "arrayBuffer" });
        return t ? bin(t, "image/jpeg") : json(404, { ok: false, error: "none" });
      }
      if (q.op === "part") {
        const item = (await readIndex(store)).find((it) => it.id === q.id && it.ready);
        const p = L.partOf(item, q.f, q.n);
        if (!p) return json(404, { ok: false, error: "none" });
        const data = await store.get(p.key, { type: "arrayBuffer" });
        return data ? bin(data, "application/octet-stream") : json(404, { ok: false, error: "none" });
      }
      return json(400, { ok: false, error: "op" });
    }

    if (event.httpMethod !== "POST") return json(405, { ok: false, error: "method" });
    if (me && !T.originOk(h)) return json(403, { ok: false, error: "origin" });
    let input = {};
    try { input = JSON.parse((event.isBase64Encoded ? Buffer.from(event.body || "", "base64").toString("utf8") : event.body) || "{}"); } catch (_) { /* empty */ }
    const op = String(input.op || "");

    if (op === "home") {
      if (!me) return json(403, { ok: false, error: "signin" });
      const doc = await store.get("doc/master", { type: "json" });
      const blocks = await store.get("doc/blocks", { type: "json" });
      let reviews = 0, oks = 0, inbox = 0;
      try { reviews = (await Q.list(blobs.store(Q.storeName(h)))).filter((it) => it.state !== "ok").length; } catch (_) { /* the block says so when opened */ }
      try { oks = (await O.list(blobs.store(O.storeName(h)))).filter((it) => it.state === "new").length; } catch (_) { /* same */ }
      for (const k of Object.keys(I.KINDS)) {
        try { inbox += (await I.list(blobs.store(I.storeName(k, h)))).filter((it) => it.state === "new").length; } catch (_) { /* same */ }
      }
      // apparel pieces the designer has sent him (the off-bike studio, lib/studio.js): the count only; the studio lists them
      let pieces = 0;
      try {
        const st = blobs.store(SD.storeName(h));
        for (const b of (((await st.list({ prefix: "p/" })) || {}).blobs || []).slice(0, SD.MAX_PIECES)) { const rec = await st.get(b.key, { type: "json" }); if (rec && rec.status === "sent") pieces++; }
      } catch (_) { /* same */ }
      return json(200, { ok: true, name: me.name, made: L.counts(await readIndex(store)), master: doc ? { t: doc.t } : null, reviews, oks, inbox, pieces,
        blocks: Array.isArray(blocks) && blocks.length ? blocks : L.DEFAULT_BLOCKS });
    }

    // ---- rider reviews (Dec 13, 2026; Cadence's Ruling 010-A): the private queue, read and answered only here ----
    if (op === "reviews-list" || op === "review-post" || op === "review-drop") {
      if (!me) return json(403, { ok: false, error: "signin" });
      const rq = blobs.store(Q.storeName(h));
      if (op === "reviews-list") {
        try { await Q.prune(rq, now); } catch (_) { /* next time */ }
        try { await Q.settle(rq, await Q.postedIds()); } catch (_) { /* a posted one leaves next time */ }
        return json(200, { ok: true, items: await Q.list(rq), instant: !!process.env.GITHUB_TOKEN });
      }
      if (!Q.idOk(input.id)) return json(400, { ok: false, error: "id" });
      const it = await Q.get(rq, input.id);
      if (!it) return json(404, { ok: false, error: "none" });
      if (op === "review-drop") { await Q.drop(rq, it.id); return json(200, { ok: true, state: "dropped" }); }
      const rv = { ...it.review };
      if (!rv.slug) {                                    // typed by hand, no page script: he names the ride
        const slug = Q.pickSlug(input.slug, rv.kind);
        if (!slug) return json(400, { ok: false, error: "slug" });
        rv.slug = slug;
        delete rv.said;
      }
      it.review = rv; it.state = "ok"; it.okAt = new Date(now).toISOString();
      await Q.put(rq, it);
      const r = await Q.publish(rv);
      if (r === "posted" || r === "already") { await Q.drop(rq, it.id); return json(200, { ok: true, state: "posted" }); }
      return json(200, { ok: true, state: "ok", note: r === "later" ? "" : r });   // approved; the hourly publish puts it up
    }

    // ---- video OKs from /cyclefor/ (Dec 13, 2026; form privacy Phase 3): the private queue, read and answered only here ----
    if (op === "oks-list" || op === "ok-clear" || op === "ok-drop") {
      if (!me) return json(403, { ok: false, error: "signin" });
      const oq = blobs.store(O.storeName(h));
      if (op === "oks-list") {
        try { await Q.prune(oq, now); } catch (_) { /* next time */ }
        return json(200, { ok: true, items: await O.list(oq), forms: O.FORMS_PAGE });
      }
      if (!O.idOk(input.id)) return json(400, { ok: false, error: "id" });
      const it = await O.get(oq, input.id);
      if (!it) return json(404, { ok: false, error: "none" });
      if (op === "ok-drop") { await O.drop(oq, it.id); return json(200, { ok: true, state: "dropped" }); }
      it.state = "cleared"; it.clearedAt = new Date(now).toISOString();
      await oq.setJSON(`o/${it.id}`, it);
      return json(200, { ok: true, state: "cleared", item: it });
    }
    // ---- check-ins and routes (Dec 13, 2026; form privacy Phases 1 and 2): the private inbox, read and answered only here ----
    if (op === "inbox-list" || op === "inbox-done" || op === "inbox-drop") {
      if (!me) return json(403, { ok: false, error: "signin" });
      if (op === "inbox-list") {
        const out = { ok: true, forms: I.FORMS_PAGE };
        for (const k of Object.keys(I.KINDS)) {
          const st = blobs.store(I.storeName(k, h));
          try { await Q.prune(st, now); } catch (_) { /* next time */ }
          out[k] = await I.list(st);
        }
        return json(200, out);
      }
      const kind = String(input.kind || "");
      if (!I.kindOk(kind) || !I.idOk(kind, input.id)) return json(400, { ok: false, error: "id" });
      const st = blobs.store(I.storeName(kind, h));
      const it = await I.get(st, kind, input.id);
      if (!it) return json(404, { ok: false, error: "none" });
      if (op === "inbox-drop") { await I.drop(st, kind, it.id); return json(200, { ok: true, state: "dropped" }); }
      it.state = "done"; it.doneAt = new Date(now).toISOString();
      await st.setJSON(`i/${it.id}`, it);
      return json(200, { ok: true, state: "done", item: it });
    }
    if (op === "made-list") {
      const list = await readIndex(store);
      return json(200, { ok: true, items: list.filter((it) => it.ready).map(L.brief), made: L.counts(list) });
    }
    if (op === "doc-get") {
      if (!me) return json(403, { ok: false, error: "signin" });
      const doc = await store.get("doc/master", { type: "json" });
      return json(200, { ok: true, doc: doc || null });
    }
    if (op === "made-remove") {
      if (!L.idOk(input.id)) return json(400, { ok: false, error: "id" });
      const list = await readIndex(store);
      const item = list.find((it) => it.id === input.id);
      if (!item) return json(404, { ok: false, error: "none" });
      await writeIndex(store, list.filter((it) => it.id !== input.id));
      await wipe(store, item);
      return json(200, { ok: true });
    }

    // ---- his own answers ----
    if (op === "made-posted" || op === "made-ok") {
      if (!me) return json(403, { ok: false, error: "signin" });
      if (!L.idOk(input.id)) return json(400, { ok: false, error: "id" });
      const list = await readIndex(store);
      const item = list.find((it) => it.id === input.id && it.ready);
      if (!item) return json(404, { ok: false, error: "none" });
      if (op === "made-posted") item.posted = input.posted !== false;
      else { item.ok = input.ok === true ? true : input.ok === false ? false : null; item.said = L.text(input.said, 600); item.saidAt = new Date(now).toISOString(); }
      await writeIndex(store, list);
      return json(200, { ok: true, item: L.brief(item), made: L.counts(list) });
    }

    // ---- what only the key does ----
    if (!byKey) return json(403, { ok: false, error: "key" });
    if (op === "doc-put") {
      const body = L.text(input.text, 60000);
      if (!body) return json(400, { ok: false, error: "text" });
      await store.setJSON("doc/master", { text: body, t: new Date(now).toISOString() });
      return json(200, { ok: true });
    }
    if (op === "blocks-put") {
      const c = L.cleanBlocks(input.blocks);
      if (!c.ok) return json(400, { ok: false, error: c.error, block: c.block });
      await store.setJSON("doc/blocks", c.blocks);
      return json(200, { ok: true, blocks: c.blocks.length });
    }
    if (op === "made-new") {
      const c = L.cleanNew(input, now);
      if (!c.ok) return json(400, { ok: false, error: c.error });
      const list = await readIndex(store);
      if (list.length >= L.MAX_ITEMS) return json(400, { ok: false, error: "full" });
      await writeIndex(store, [c.item, ...list]);
      return json(200, { ok: true, id: c.item.id, part: L.PART, files: c.item.files });
    }
    if (!L.idOk(input.id)) return json(400, { ok: false, error: "id" });
    const list = await readIndex(store);
    const item = list.find((it) => it.id === input.id);
    if (!item) return json(404, { ok: false, error: "none" });
    if (op === "made-part") {
      const p = L.partOf(item, input.f, input.n);
      if (!p || item.ready) return json(400, { ok: false, error: "part" });
      const buf = Buffer.from(String(input.data || ""), "base64");
      if (buf.length !== p.want) return json(400, { ok: false, error: "length", want: p.want, got: buf.length });
      await store.set(p.key, ab(buf));
      return json(200, { ok: true });
    }
    if (op === "made-thumb") {
      const buf = Buffer.from(String(input.data || ""), "base64");
      if (buf.length < 100 || buf.length > L.MAX_THUMB || buf[0] !== 0xff || buf[1] !== 0xd8) return json(400, { ok: false, error: "thumb" });
      await store.set(`thumb/${item.id}`, ab(buf));
      item.thumb = true;
      await writeIndex(store, list);
      return json(200, { ok: true });
    }
    if (op === "made-done") {
      for (let f = 0; f < item.files.length; f++) for (let n = 0; n < item.files[f].parts; n++) {
        if (!(await store.getMetadata(`bin/${item.id}/${f}/${n}`))) return json(400, { ok: false, error: "missing", f, n });
      }
      item.ready = true;
      await writeIndex(store, list);
      return json(200, { ok: true, item: L.brief(item) });
    }
    return json(400, { ok: false, error: "op" });
  } catch (e) {
    return json(500, { ok: false, error: "store" });
  }
};
