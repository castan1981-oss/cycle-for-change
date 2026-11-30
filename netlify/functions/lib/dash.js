// The dashboard (/dashboard/, Nov 29, 2026). Robert: "go to cycle for change, open up a dashboard through the website,
// and that has everything that you've made … one login for access to all of the dashboards … organized on one page in
// blocks … I wouldn't wanna go more than like 6 to 8 blocks." The rules live here so netlify/functions/dash.js stays a
// thin door and tools/test/dash.test.js can hold them.
//
// Who: Robert only. The sign-in is /training/'s (lib/training.js: same password, same cookie), so there is one login.
// His coach's sign-in opens /training/ and nothing here.
//
// How things get in: Claude sends what it makes with tools/made-put.py and a key. The repo is public, so only the
// key's SHA-256 is below; the key itself is a file on Robert's Mac (.git/cfc-dash-key in his copy of this repo, which
// git never tracks) and is never in the repo, a PR, an issue, a log or a chat. The key can add, list and remove made things and write the master list. It also sets the blocks. It can't
// sign in or read anything of /training/.
//
// What's stored (Netlify Blobs, store "dash"; deploy previews write to "dash-preview"):
//   index/made              the list: one line per made thing (title, kind, caption, files' names and sizes, the day,
//                           whether it's posted, whether it waits for his OK and what he said).
//   thumb/<id>              a small JPEG of it, for the list.
//   bin/<id>/<file>/<part>  the file itself, in parts of 3 MB or less (a function call carries 6 MB at most).
//   doc/master              the master list, as text.
//   doc/blocks              the blocks on the page and the links inside each. Kept here, not in the repo, because the
//                           repo and the page's own files are public and some of the links are his private tools.
// Nothing here is public and nothing goes to GitHub.

"use strict";
const crypto = require("crypto");

const UPLOAD_KEY_SHA = "46b21aa735b6df3930a03e5d2a49874c73185e4757f62bec456b53028b21be8d";
const OWNER = "robert";
const PART = 3 * 1024 * 1024;         // bytes in one part
const MAX_PARTS = 200;                // 600 MB a file
const MAX_FILES = 20;                 // a carousel is 10; room to spare
const MAX_THUMB = 300 * 1024;
const MAX_ITEMS = 2000;
const KINDS = ["post", "carousel", "reel", "story", "graphic", "video", "other"];
const TYPES = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", mp4: "video/mp4", mov: "video/quicktime", pdf: "application/pdf", svg: "image/svg+xml" };

const sha = (s) => crypto.createHash("sha256").update(String(s)).digest("hex");
const strip = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b-\u001f\u007f<>]/g, " ").trim().slice(0, max);
// a caption keeps its line breaks
const text = (v, max) => String(v == null ? "" : v).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim().slice(0, max);

function keyOk(k) {
  if (typeof k !== "string" || k.length < 24 || k.length > 200) return false;
  return crypto.timingSafeEqual(Buffer.from(sha(k), "hex"), Buffer.from(UPLOAD_KEY_SHA, "hex"));
}
function storeName(h) {
  const ctx = String((h && h["x-nf-deploy-context"]) || "").toLowerCase();
  const host = String((h && (h["x-forwarded-host"] || h.host)) || "").toLowerCase().split(":")[0];
  return ctx === "production" || /^(www\.)?cycleforchange\.org$/.test(host) ? "dash" : "dash-preview";
}

const idOk = (s) => typeof s === "string" && /^\d{8}-\d{6}-[a-z0-9]{6}$/.test(s);
function newId(now) {
  const d = new Date(now).toISOString();                       // 2026-11-29T19:43:39.047Z
  return `${d.slice(0, 10).replace(/-/g, "")}-${d.slice(11, 19).replace(/:/g, "")}-${crypto.randomBytes(8).toString("hex").slice(0, 6)}`;
}
// a file's name as it will be saved on his phone: letters, numbers, dot, dash, underscore
function fileName(raw, i) {
  const s = strip(raw, 120).replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^[-.]+|-+$/g, "");
  const ext = (s.match(/\.([A-Za-z0-9]{2,5})$/) || [])[1];
  if (!s || !ext || !TYPES[ext.toLowerCase()]) return null;
  return s.length > 80 ? `${s.slice(0, 70)}-${i + 1}.${ext}` : s;
}
function cleanNew(x, now) {
  const r = x && typeof x === "object" ? x : {};
  const title = strip(r.title, 120);
  if (!title) return { ok: false, error: "title" };
  const kind = KINDS.includes(r.kind) ? r.kind : "other";
  const list = Array.isArray(r.files) ? r.files : [];
  if (!list.length || list.length > MAX_FILES) return { ok: false, error: "files" };
  const files = [], seen = new Set();
  for (let i = 0; i < list.length; i++) {
    const f = list[i] || {};
    const name = fileName(f.name, i);
    const size = Number(f.size);
    if (!name || seen.has(name.toLowerCase())) return { ok: false, error: "name" };
    if (!(Number.isInteger(size) && size > 0 && size <= PART * MAX_PARTS)) return { ok: false, error: "size" };
    seen.add(name.toLowerCase());
    files.push({ name, type: TYPES[name.split(".").pop().toLowerCase()], size, parts: Math.ceil(size / PART) });
  }
  return { ok: true, item: {
    id: newId(now), t: new Date(now).toISOString(), title, kind, caption: text(r.caption, 2400), note: text(r.note, 600),
    files, ready: false, posted: false, ask: r.ask === true, ok: null, said: "", thumb: false,
  } };
}
// which part of which file, and how big it may be
function partOf(item, f, n) {
  const fi = Number(f), pn = Number(n);
  if (!item || !Number.isInteger(fi) || !Number.isInteger(pn)) return null;
  const file = item.files[fi];
  if (!file || pn < 0 || pn >= file.parts) return null;
  const want = pn === file.parts - 1 ? file.size - PART * (file.parts - 1) : PART;
  return { file, fi, pn, want, key: `bin/${item.id}/${fi}/${pn}` };
}
// the list, newest first; what the page needs and nothing else
const brief = (it) => ({ id: it.id, t: it.t, title: it.title, kind: it.kind, caption: it.caption, note: it.note, posted: !!it.posted,
  ask: !!it.ask, ok: it.ok === true ? true : it.ok === false ? false : null, said: it.said || "", thumb: !!it.thumb,
  files: it.files.map((f) => ({ name: f.name, type: f.type, size: f.size, parts: f.parts })) });
const counts = (list) => {
  const ready = list.filter((it) => it.ready);
  return { total: ready.length, fresh: ready.filter((it) => !it.posted).length, waiting: ready.filter((it) => it.ask && it.ok === null).length };
};


// ---- the blocks: eight at most (his number), each a name, a line, and either a live view or rows of links ----
const MAX_BLOCKS = 8;
const VIEWS = ["made", "approval", "master", "links"];
function href(raw) {
  const s = strip(raw, 400);
  if (/^\/[A-Za-z0-9][A-Za-z0-9/_#?=&.-]*$/.test(s) || s === "/") return s;       // a page of this site
  let u;
  try { u = new URL(s); } catch (_) { return null; }
  if (u.protocol !== "https:" || u.username || u.password) return null;
  return u.toString();
}
function cleanBlocks(x) {
  const list = Array.isArray(x) ? x : [];
  if (!list.length || list.length > MAX_BLOCKS) return { ok: false, error: "count" };
  const out = [], seen = new Set();
  for (const b of list) {
    const id = strip(b && b.id, 24).toLowerCase();
    const name = strip(b && b.name, 40);
    if (!/^[a-z][a-z0-9-]{1,23}$/.test(id) || seen.has(id) || !name) return { ok: false, error: "block" };
    seen.add(id);
    const view = VIEWS.includes(b.view) ? b.view : "links";
    const rows = [];
    for (const r of Array.isArray(b.rows) ? b.rows.slice(0, 60) : []) {
      const h = href(r && r.href), n = strip(r && r.name, 80);
      if (!h || !n) return { ok: false, error: "row", block: id };
      rows.push({ name: n, line: strip(r.line, 160), href: h, group: strip(r.group, 40) });
    }
    out.push({ id, name, line: strip(b.line, 90), view, rows });
  }
  return { ok: true, blocks: out };
}
// before Claude has sent the blocks: the live ones only
const DEFAULT_BLOCKS = [
  { id: "made", name: "Made", line: "Every post, reel and graphic.", view: "made", rows: [] },
  { id: "approval", name: "Content approval", line: "What's waiting on you.", view: "approval", rows: [] },
  { id: "training", name: "Training", line: "Your week.", view: "links", rows: [{ name: "Training", line: "", href: "/training/", group: "" }] },
  { id: "master", name: "Master list", line: "Everything you got out.", view: "master", rows: [] },
];

module.exports = { MAX_BLOCKS, VIEWS, href, cleanBlocks, DEFAULT_BLOCKS, OWNER, PART, MAX_PARTS, MAX_FILES, MAX_THUMB, MAX_ITEMS, KINDS, TYPES, UPLOAD_KEY_SHA, sha, strip, text, keyOk, storeName, idOk, newId, fileName, cleanNew, partOf, brief, counts };
