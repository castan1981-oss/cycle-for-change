/* /offbike/studio/designer.js (Dec 21, 2026): the designer side of the off-bike studio. Robert: "What if I want my
   designer to be able use the website like a tool" … "Its benson he is great ok make this work".
   The pieces kept from the pop-up sit on a shelf. The designer opens one, adds its master art (an SVG), sets it on the
   garment with the studio's own controls, saves that layout to the piece, takes the printer pack and sends it to Robert,
   who approves it or sends it back. Later the same day (Robert: "We work really close together so i want everything
   fixed and easy to use for both … easy colaberation"): a piece arrives from the vote page with one tap and shows its
   pop-up picture here, the two of them leave notes on it in one thread, and a picture works as art until the vector
   file exists. Who gets in and what is kept: netlify/functions/lib/studio.js.
   This is the only script on the page that talks to the site, only to /api/studio, and only once someone opens the
   pieces (the designer's private link, or Robert's own sign-in). Until then the page still sends nothing anywhere.
   The pop-up picture is opened in this browser with the pop-up's own code, from the locked files in /offbike/art/.
   The checks and the zip are at the top and run in node (tools/test/offbike-designer.test.js). */
(function (root) {
  "use strict";

  /* ---- what a master file is made of, read from its text: pictures, live lettering, colors */
  var NOT_COLOR = { none: 1, currentcolor: 1, inherit: 1, transparent: 1, "context-fill": 1, "context-stroke": 1 };
  function hex(c) {
    c = String(c).trim().toLowerCase();
    var m = /^#([0-9a-f]{3})$/.exec(c); if (m) return ("#" + m[1][0] + m[1][0] + m[1][1] + m[1][1] + m[1][2] + m[1][2]).toUpperCase();
    m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/.exec(c); if (m) return ("#" + m[1]).toUpperCase();
    m = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(c); if (m) return "#" + [m[1], m[2], m[3]].map(function (n) { return ("0" + Math.min(255, +n).toString(16)).slice(-2); }).join("").toUpperCase();
    return /^[a-z]{3,20}$/.test(c) && !NOT_COLOR[c] ? c : null;
  }
  function check(text) {
    text = String(text || "");
    var isSvg = /<svg[\s>]/i.test(text) && /<\/svg>\s*$/i.test(text);
    var colors = [], re = /(?:fill|stroke|stop-color)\s*(?:=\s*["']|:)\s*([^"';}]+)/gi, m;
    while ((m = re.exec(text))) { var c = hex(m[1]); if (c && colors.indexOf(c) < 0) colors.push(c); }
    return { svg: isSvg, pictures: (text.match(/<image\b/gi) || []).length, text: (text.match(/<(text|tspan)\b/gi) || []).length, colors: colors.slice(0, 24) };
  }

  /* ---- a zip with nothing squeezed (the PDFs and PNGs are already packed): files = [{ name, bytes }] */
  function zip(files, crc32, when) {
    var enc = new TextEncoder(), d = when || new Date(), parts = [], central = [], at = 0;
    var time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(function (f) {
      var name = enc.encode(f.name), crc = crc32(f.bytes) >>> 0, n = f.bytes.length;
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, time, true); h.setUint16(12, date, true);
      h.setUint32(14, crc, true); h.setUint32(18, n, true); h.setUint32(22, n, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, time, true); c.setUint16(14, date, true);
      c.setUint32(16, crc, true); c.setUint32(20, n, true); c.setUint32(24, n, true); c.setUint16(28, name.length, true); c.setUint32(42, at, true);
      parts.push(new Uint8Array(h.buffer), name, f.bytes); central.push(new Uint8Array(c.buffer), name);
      at += 30 + name.length + n;
    });
    var size = central.reduce(function (s, b) { return s + b.length; }, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
    var all = parts.concat(central, [new Uint8Array(e.buffer)]), out = new Uint8Array(all.reduce(function (s, b) { return s + b.length; }, 0)), o = 0;
    all.forEach(function (b) { out.set(b, o); o += b.length; });
    return out;
  }
  var WORD = { draft: "In progress", sent: "With Robert", back: "Back with changes", approved: "Approved" };
  var WHY = {
    "not-svg": "That file didn’t open as an SVG. Export the art as an SVG and add it again.",
    "not-pic": "That picture didn’t open. Use an SVG, a PNG or a JPEG.",
    script: "That SVG has a script or something that runs in it. Export it as a plain SVG and add it again.",
    outside: "That SVG links to a file somewhere else. Put the picture or font inside the file, or take it out, then add it again.",
    size: "That file is too big to keep on the site. An SVG can be 1.5 MB and a picture about 3 MB. Outline the lettering, drop any pictures inside it and export again.",
    other: "That kind of file can’t be read here. From Illustrator or Affinity, export it as an SVG with the lettering turned into outlines. A PNG works for sizing in the meantime."
  };
  /* whose move a piece is, for the order of the shelf: yours first */
  function rank(p, role) { var mine = role === "owner" ? "sent" : "back"; return p.status === mine ? 0 : p.status === "approved" ? 3 : p.status === "draft" ? 1 : 2; }
  /* the pop-up's garment words ("Cobalt crew", "Washed black tee") to one of the studio's garments */
  function garmentOf(text) { text = String(text || "").toLowerCase(); return /hood/.test(text) ? "hoodie" : /crew|sweat/.test(text) ? "crew" : /tee|t-shirt|shirt/.test(text) ? "tee" : /bottle|bidon/.test(text) ? "bottle" : /cap|hat/.test(text) ? "cap" : null; }
  /* one piece's picture cut out of its sheet, as the vote page cuts it: v = [sheet, x, y, w, h], sheet = [W, H] */
  function crop(v, sheet) {
    var W = sheet[0], H = sheet[1];
    return { ratio: v[3] + "/" + v[4], size: (W / v[3] * 100).toFixed(3) + "% " + (H / v[4] * 100).toFixed(3) + "%", pos: (W === v[3] ? 0 : (v[1] / (W - v[3]) * 100).toFixed(3)) + "% " + (H === v[4] ? 0 : (v[2] / (H - v[4]) * 100).toFixed(3)) + "%" };
  }
  function when(at, now) {
    var d = new Date(at), n = new Date(now), same = d.toDateString() === n.toDateString();
    var t = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    return same ? t : d.toLocaleDateString([], { month: "short", day: "numeric" }) + ", " + t;
  }
  var CORE = { check: check, zip: zip, hex: hex, WORD: WORD, WHY: WHY, rank: rank, garmentOf: garmentOf, crop: crop, when: when };
  if (typeof module !== "undefined" && module.exports) module.exports = CORE;
  if (typeof document === "undefined") return;

  /* ====================================================================== the page */
  var B = root.CFCStudioPage, S = root.CFCStudio, G = root.OFFBIKE || {}, $ = function (id) { return document.getElementById(id); };
  if (!B || !$("dSec")) return;
  var KEYNAME = "cfc-designer", OWNER = "cfc-designer-owner", POP = "cfc-offbike-1";
  var key = null, wasOwner = false, role = null, pieces = [], cur = null, texts = {}, busy = false, want = null, cat = null, aes = null, sheets = {}, side = 0;
  try {
    var m = /[#&]designer=([0-9A-Za-z_-]{24,200})/.exec(location.hash), pm = /[#&]piece=([0-9a-f]{10})/.exec(location.hash);
    if (m) localStorage.setItem(KEYNAME, m[1]);
    if (pm) want = pm[1];
    if (m || pm) history.replaceState(null, "", location.pathname);
    key = localStorage.getItem(KEYNAME); wasOwner = localStorage.getItem(OWNER) === "1";
  } catch (e) {}

  function api(body) {
    if (key) body.key = key;
    return fetch("/api/studio", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify(body) })
      .then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: "offline" }; });
  }
  function say(t) { $("dSay").textContent = t || ""; }
  function oops(j) {
    say(j.error === "locked" ? "This piece is approved and locked. Robert can open it again."
      : j.error === "unfinished" ? "It needs its art and a saved layout first."
      : j.error === "art" ? (WHY[j.why] || WHY["not-svg"])
      : j.error === "size" ? WHY.size
      : j.error === "empty" ? "Type the note first."
      : j.error === "sign-in" ? "You’re signed out. Open your link again."
      : j.error === "full" ? "The shelf is full. Robert can take a piece off."
      : j.error === "code" ? "Give it the piece’s code from the pop-up, like P02 or J03."
      : j.error === "offline" ? "No connection. Nothing was saved; try again."
      : "That didn’t go through. Try again.");
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function akey(p) { return "m-" + p.id; }
  function piece() { return pieces.filter(function (p) { return p.id === cur; })[0] || null; }
  function sort() { pieces.sort(function (a, b) { return rank(a, role) - rank(b, role) || (a.code < b.code ? -1 : a.code > b.code ? 1 : a.at - b.at); }); }
  function put(p) { pieces = pieces.filter(function (x) { return x.id !== p.id; }).concat([p]); sort(); }
  function title(p) { return p.code + (p.name ? " · " + p.name : ""); }
  function placed(p) { var st = B.state, k = akey(p); return st.pieces.filter(function (x) { return x.prod === st.prod && x.art === k; }); }
  function design(p) { if (!cat) return null; for (var i = 0; i < cat.designs.length; i++) if (cat.designs[i][0] === p.code) return cat.designs[i]; return null; }

  /* ---- the pop-up's picture of a piece, opened here with the pop-up's own code (this browser keeps it once the vote
     page has been opened; if not, the code is asked for once). The readable artwork is only ever in this browser. */
  function unhex(s) { var u = new Uint8Array(s.length / 2); for (var i = 0; i < u.length; i++) u[i] = parseInt(s.substr(i * 2, 2), 16); return u; }
  function tohex(u) { return Array.prototype.map.call(u, function (b) { return (b < 16 ? "0" : "") + b.toString(16); }).join(""); }
  function unlock(path) {
    return fetch("/offbike/art/" + path + "?v=" + (G.v || 0)).then(function (r) { if (!r.ok) throw new Error("fetch"); return r.arrayBuffer(); })
      .then(function (buf) { var u = new Uint8Array(buf); return crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12) }, aes, u.slice(12)); });
  }
  function openCatalog(bits) {
    return crypto.subtle.importKey("raw", bits.slice(0, 32), "AES-GCM", false, ["decrypt"]).then(function (k) { aes = k; return unlock("catalog.bin"); })
      .then(function (buf) { cat = JSON.parse(new TextDecoder().decode(buf)); try { localStorage.setItem(POP, JSON.stringify({ bits: tohex(bits) })); } catch (e) {} return true; })
      .catch(function () { aes = null; cat = null; return false; });
  }
  function popUp() {
    if (cat || !(root.crypto && crypto.subtle) || !G.salt) return Promise.resolve(!!cat);
    var kept = null; try { kept = JSON.parse(localStorage.getItem(POP) || "null"); } catch (e) {}
    return kept && /^[0-9a-f]{128}$/.test(kept.bits || "") ? openCatalog(unhex(kept.bits)) : Promise.resolve(false);
  }
  function sheet(i) {
    var n = (i < 10 ? "0" : "") + i;
    return sheets[i] || (sheets[i] = unlock("b-" + n + ".bin").then(function (buf) { return URL.createObjectURL(new Blob([buf], { type: "image/jpeg" })); }).catch(function (e) { delete sheets[i]; throw e; }));
  }
  function refPic(p) {
    var box = $("dRef"), d = design(p); box.hidden = false; $("dRefPic").textContent = ""; $("dRefFb").hidden = true;
    $("dRefCode").hidden = !!cat || !G.salt;
    if (!cat) { $("dRefSay").textContent = G.salt ? "Type the pop-up’s code once to see this piece’s picture here." : ""; box.hidden = !G.salt; return; }
    if (!d) { $("dRefSay").textContent = "No piece with the code " + p.code + " on the pop-up, so there is no picture to show."; return; }
    var views = d[6] || [], v = views[Math.min(side, views.length - 1)], c = crop(v, cat.boards[v[0]]), pic = el("span", "d-refpic");
    pic.style.aspectRatio = c.ratio; pic.style.backgroundSize = c.size; pic.style.backgroundPosition = c.pos; pic.setAttribute("role", "img"); pic.setAttribute("aria-label", "The pop-up’s picture of " + p.code);
    sheet(v[0]).then(function (u) { pic.style.backgroundImage = "url(" + u + ")"; }).catch(function () {});
    $("dRefPic").appendChild(pic);
    $("dRefFb").hidden = views.length < 2; [].forEach.call($("dRefFb").querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", String(+b.dataset.s === side)); });
    $("dRefSay").textContent = "From the pop-up: " + [d[3], d[4]].filter(Boolean).join(". ") + "." + (d[7] ? " " + d[7] : "");
  }
  [].forEach.call($("dRefFb").querySelectorAll("button"), function (b) { b.addEventListener("click", function () { side = +b.dataset.s; var p = piece(); if (p) refPic(p); }); });
  $("dRefGo").addEventListener("click", function () {
    var pass = $("dRefIn").value.trim(); if (!pass) return; $("dRefSay").textContent = "Opening…";
    crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveBits"])
      .then(function (km) { return crypto.subtle.deriveBits({ name: "PBKDF2", salt: unhex(G.salt), iterations: G.iter, hash: "SHA-256" }, km, 512); })
      .then(function (b) { return openCatalog(new Uint8Array(b)); })
      .then(function (ok) { var p = piece(); if (!ok) { $("dRefSay").textContent = "That code didn’t open it. It’s the same code as the pop-up."; return; } if (p) refPic(p); draw(); })
      .catch(function () { $("dRefSay").textContent = "This browser can’t open the picture. Try Safari or Chrome."; });
  });

  /* ---- the shelf */
  function shelf() {
    var ul = $("dShelf"); ul.textContent = "";
    $("dEmpty").hidden = !!pieces.length;
    pieces.forEach(function (p) {
      var li = el("li"), b = el("button", "s-row"); b.type = "button"; b.setAttribute("aria-pressed", String(p.id === cur));
      var yours = rank(p, role) === 0;
      b.appendChild(el("b", null, title(p)));
      b.appendChild(el("span", yours ? "d-yours" : null, (yours ? "Your move · " : "") + WORD[p.status] + " · " + (p.art ? (p.art.kind === "pic" ? "a picture in, vector to come" : "master art in") : "needs art") + " · " + (p.spec ? "layout saved" : "no layout yet")));
      b.addEventListener("click", function () { open(p.id); }); li.appendChild(b); ul.appendChild(li);
    });
    var waiting = pieces.filter(function (p) { return rank(p, role) === 0; }).length;
    $("dWho").textContent = role === "owner"
      ? "You’re signed in as Robert. " + (waiting ? waiting + (waiting === 1 ? " piece is" : " pieces are") + " waiting on you." : "Nothing is waiting on you.")
      : "You’re in as the designer. " + (waiting ? waiting + (waiting === 1 ? " piece came" : " pieces came") + " back from Robert with changes." : "Pick a piece, add its art, set it on the garment below, then send it to Robert.");
    $("dOpen").textContent = waiting ? "Pieces · " + waiting : "Pieces";
  }
  function checks(p) {
    var ul = $("dChecks"), t = texts[p.id]; ul.textContent = "";
    if (!p.art) { ul.appendChild(el("li", "d-no", "No art yet. Add an SVG for the real thing, or a PNG to start sizing now.")); return; }
    if (p.art.kind === "pic") {
      ul.appendChild(el("li", "d-no", "This is a picture, not vector. Good for sizing it now and for printed transfers. Cut vinyl, screen print and embroidery need the SVG."));
      var one = placed(p)[0], im = B.imgs[akey(p)];
      if (one && im) { var dpi = Math.round(im.w / one.w); ul.appendChild(el("li", dpi >= 150 ? "d-ok" : "d-no", dpi + " dots an inch at " + S.inch(one.w) + " wide. " + (dpi >= 150 ? "Sharp enough to print." : "That prints soft. Make it smaller or use a bigger file."))); }
      return;
    }
    var c = t ? check(t) : { pictures: p.art.pictures, text: p.art.text, colors: [] };
    ul.appendChild(el("li", c.pictures ? "d-no" : "d-ok", c.pictures ? c.pictures + (c.pictures === 1 ? " picture" : " pictures") + " inside the file. Those parts won’t stay sharp at size and can’t be cut." : "Vector shapes all the way through, no pictures inside."));
    ul.appendChild(el("li", c.text ? "d-no" : "d-ok", c.text ? "Live lettering inside. Turn it into outlines so the printer needs no font." : "Lettering is outlines. The printer needs no font."));
    if (c.colors.length) ul.appendChild(el("li", "d-ok", (c.colors.length === 1 ? "One color" : c.colors.length + " colors") + " in the file: " + c.colors.slice(0, 8).join(", ") + (c.colors.length > 8 ? " and more" : "") + ". Cut vinyl and screen print take one layer a color."));
  }
  var SAID = { sent: "sent it to Robert", back: "sent it back", approved: "approved it", reopened: "opened it again" };
  function thread(p) {
    var ul = $("dThread"), now = Date.now(); ul.textContent = ""; ul.hidden = !p.msgs.length;
    p.msgs.forEach(function (x) {
      var li = el("li", (x.by === "robert") === (role === "owner") ? "d-me" : "d-them"), who = x.by === "robert" ? "Robert" : "Designer";
      li.appendChild(el("b", null, who + (x.kind !== "note" ? " " + SAID[x.kind] : "") + " · " + when(x.at, now)));
      if (x.t) li.appendChild(el("span", null, x.t));
      ul.appendChild(li);
    });
  }
  function panel() {
    var p = piece(); $("dPiece").hidden = !p; if (!p) return;
    var locked = p.status === "approved", owner = role === "owner", sent = p.status === "sent";
    $("dPieceH").textContent = title(p) + " — " + WORD[p.status];
    $("dLock").hidden = !locked; $("dLock").textContent = owner ? "Approved and locked. Open it again to let it change." : "Approved and locked. Only Robert can open it again.";
    refPic(p); checks(p); thread(p);
    $("dFileRow").hidden = locked; $("dSave").hidden = locked; $("dPack").hidden = !p.art;
    $("dNoteLab").textContent = owner ? "Note for the designer" : "Note for Robert";
    $("dSend").hidden = locked || sent || owner;
    $("dApprove").hidden = !(owner && sent); $("dBack").hidden = !(owner && sent);
    $("dReopen").hidden = !(owner && locked); $("dRemove").hidden = !owner;
  }
  function draw() { shelf(); panel(); }

  /* ---- a piece's art and layout, into the studio */
  function blobOf(dataUrl) {
    var i = dataUrl.indexOf(","), type = /^data:([^;]+)/.exec(dataUrl)[1], bin = atob(dataUrl.slice(i + 1)), u = new Uint8Array(bin.length);
    for (var k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k);
    return new Blob([u], { type: type });
  }
  function loadArt(p, art) {
    if (art.svg) { texts[p.id] = art.svg; return B.readArt(new Blob([art.svg], { type: "image/svg+xml" }), title(p), akey(p)); }
    delete texts[p.id]; return B.readArt(blobOf(art.pic), title(p), akey(p));
  }
  function applySpec(p) {
    var sp = p.spec, st = B.state, k = akey(p);
    if (!sp || !S.PRODUCTS[sp.prod]) { var g = garmentOf((design(p) || [])[3] || p.name); if (g && !st.pieces.some(function (x) { return x.art === k; })) st.prod = g; return; }
    st.prod = sp.prod; if (S.PRODUCTS[sp.prod].sizes.indexOf(sp.size) >= 0) st.size[sp.prod] = sp.size;
    if (sp.over) st.over[sp.prod] = { a: sp.over.a, b: sp.over.b }; else delete st.over[sp.prod];
    st.color[sp.prod] = sp.color; st.mirror = !!sp.mirror;
    st.pieces = st.pieces.filter(function (x) { return x.art !== k; });
    sp.pieces.forEach(function (x) {
      st.pieces.push({ id: st.n++, prod: sp.prod, side: x.side, art: k, label: x.label, range: x.range || [Math.min(1, x.w), Math.max(14, x.w)], w: x.w, cx: x.cx, top: x.top, qty: x.qty || 1, ink: x.ink || "auto" });
      st.sel = st.n - 1; st.side = x.side;
    });
  }
  function open(id) {
    cur = id; side = 0; say(""); draw();
    var p = piece(); if (!p) return;
    var k = akey(p), show = function () { if (!placed(p).length) applySpec(p); if (B.imgs[k]) B.state.art = k; B.render(); panel(); };
    if (!p.art || B.imgs[k]) { show(); return; }
    say("Getting the art…");
    api({ op: "getart", id: p.id }).then(function (j) {
      if (!j.ok) { say("The art didn’t load. Try again."); return; }
      return loadArt(p, j).then(function () { say(""); show(); });
    });
  }

  /* ---- the buttons */
  function act(body, done) {
    if (busy) return; busy = true;
    api(body).then(function (j) { busy = false; if (!j.ok) { oops(j); return; } if (j.piece) put(j.piece); done(j); draw(); });
  }
  /* a picture too heavy to keep is drawn down to 2,400 px on its long side, as a PNG */
  function picData(file) {
    var read = function (b) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result)); }; r.onerror = no; r.readAsDataURL(b); }); };
    if (file.size <= 2800000 && /^image\/(png|jpeg|webp)$/.test(file.type)) return read(file);
    return new Promise(function (ok, no) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var k = Math.min(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL("image/png"));
      };
      im.onerror = function () { URL.revokeObjectURL(url); no(new Error("picture")); }; im.src = url;
    });
  }
  $("dFile").addEventListener("change", function () {
    var p = piece(), file = $("dFile").files[0]; $("dFile").value = ""; if (!p || !file) return;
    var name = file.name.replace(/\.[a-z0-9]+$/i, "").slice(0, 60), isSvg = /svg/.test(file.type) || /\.svg$/i.test(file.name), isPic = /^image\/(png|jpeg|webp)$/.test(file.type);
    if (!isSvg && !isPic) { say(WHY.other); return; }
    var after = function (art) { return function () { loadArt(p, art).then(function (k) { if (k) B.state.art = k; B.render(); panel(); }); say("Art added. Pick a spot under “Where” to put it on, then save the layout."); }; };
    if (isSvg) file.text().then(function (text) {
      if (!check(text).svg) { say(WHY["not-svg"]); return; }
      if (text.length > 1500000) { say(WHY.size); return; }
      say("Adding the art…"); act({ op: "art", id: p.id, svg: text, name: name }, after({ svg: text }));
    });
    else picData(file).then(function (data) {
      if (data.length > 4000000) { say(WHY.size); return; }
      say("Adding the picture…"); act({ op: "art", id: p.id, pic: data, name: name }, after({ pic: data }));
    }).catch(function () { say(WHY["not-pic"]); });
  });
  $("dSave").addEventListener("click", function () {
    var p = piece(); if (!p) return; var st = B.state, list = placed(p);
    if (!list.length) { say(p.art ? "Put this piece’s art on a spot first (under “Where”), then save." : "Add the art first."); return; }
    var spec = { prod: st.prod, size: st.size[st.prod], color: st.color[st.prod], mirror: !!st.mirror, over: st.over[st.prod] || null, pieces: list.map(function (x) { return { side: x.side, label: x.label, range: x.range, w: x.w, cx: x.cx, top: x.top, qty: x.qty, ink: x.ink }; }) };
    act({ op: "save", id: p.id, spec: spec }, function () { say("Layout saved to " + p.code + ": " + list.map(B.spec).join(" ")); });
  });
  function note() { var t = $("dNote").value; $("dNote").value = ""; return t; }
  $("dSayBtn").addEventListener("click", function () { var p = piece(); if (!p) return; if (!$("dNote").value.trim()) { say("Type the note first."); return; } act({ op: "say", id: p.id, text: note() }, function () { say("Note added."); }); });
  $("dSend").addEventListener("click", function () {
    var p = piece(); if (!p) return;
    if (!(p.art && p.spec)) { say(!p.art ? "Add the art first, then save the layout." : "Save the layout first, then send it."); return; }
    act({ op: "send", id: p.id, note: note() }, function () { say("Sent. " + p.code + " is with Robert."); });
  });
  $("dApprove").addEventListener("click", function () { var p = piece(); if (p) act({ op: "approve", id: p.id, note: note() }, function () { say(p.code + " is approved and locked."); }); });
  $("dBack").addEventListener("click", function () { var p = piece(); if (!p) return; if (!$("dNote").value.trim()) { say("Say what to change in the note, then send it back."); return; } act({ op: "back", id: p.id, note: note() }, function () { say(p.code + " went back to the designer."); }); });
  $("dReopen").addEventListener("click", function () { var p = piece(); if (p) act({ op: "reopen", id: p.id }, function () { say(p.code + " is open again."); }); });
  $("dRemove").addEventListener("click", function () {
    var p = piece(); if (!p) return;
    if ($("dRemove").dataset.sure !== p.id) { $("dRemove").dataset.sure = p.id; $("dRemove").textContent = "Tap again to remove " + p.code + " and its art"; return; }
    act({ op: "remove", id: p.id }, function () { pieces = pieces.filter(function (x) { return x.id !== p.id; }); cur = null; $("dRemove").dataset.sure = ""; $("dRemove").textContent = "Remove this piece"; say(p.code + " is off the shelf."); });
  });
  function addPiece(code, name) {
    var d = null; if (cat) for (var i = 0; i < cat.designs.length; i++) if (cat.designs[i][0] === String(code).trim().toUpperCase()) d = cat.designs[i];
    act({ op: "add", code: code, name: name || (d ? [d[3], d[4]].filter(Boolean).join(", ").slice(0, 60) : "") }, function (j) { $("dCode").value = ""; $("dName").value = ""; say(j.piece.code + (j.existing ? " was already on the shelf." : " is on the shelf.")); open(j.piece.id); });
  }
  $("dAdd").addEventListener("click", function () { addPiece($("dCode").value, $("dName").value); });

  /* the printer pack: this piece at every size, as SVG, PDF and PNG, with the numbers in a text file */
  $("dPack").addEventListener("click", function () {
    var p = piece(); if (!p || busy) return; var st = B.state, list = placed(p);
    if (!list.length) { say("Put this piece’s art on a spot first, then take the pack."); return; }
    var one = B.sel() && B.sel().art === akey(p) ? B.sel() : list[0], P = S.PRODUCTS[st.prod], d = B.dims(), enc = new TextEncoder(), files = [];
    var run = S.GARMENT[st.prod] ? S.sizeRun(st.prod, one.w, d.a, one.range && one.range[0], one.range && one.range[1]) : [{ size: st.size[st.prod], w: one.w }];
    var base = function (r) { return p.code + "-" + B.slug(one.label) + "-" + B.slug(r.size) + "-" + String(S.q(r.w, 0.125)).replace(".", "_") + "in" + (st.mirror ? "-mirrored" : ""); };
    var lines = ["Cycle for Change, off-bike 2027", title(p) + " — " + WORD[p.status], "", P.name + ", " + one.label + (st.mirror ? ", mirrored" : ", not mirrored"),
      "As set on size " + st.size[st.prod] + ": " + B.spec(one), "", "Width of the art on each size (it follows the chest, to the quarter inch):"];
    busy = true; say("Making the printer pack…");
    run.reduce(function (chain, r, i) {
      return chain.then(function () {
        var q = {}; Object.keys(one).forEach(function (k) { q[k] = one[k]; }); q.w = r.w;
        var s = B.pieceSvg(q, st.mirror), dpi = B.bestDpi(q); lines.push("  " + r.size + ": " + S.inch(s.w) + " wide by " + S.inch(s.h) + " tall");
        files.push({ name: base(r) + ".svg", bytes: enc.encode(s.text) });
        say("Making the printer pack… size " + (i + 1) + " of " + run.length);
        return B.pdfBlob(s).then(function (b) { return b.arrayBuffer(); }).then(function (buf) { files.push({ name: base(r) + ".pdf", bytes: new Uint8Array(buf) }); return B.pngBlob(B.pieceCanvas(q, dpi, st.mirror, false), dpi); })
          .then(function (b) { return b.arrayBuffer(); }).then(function (buf) { files.push({ name: base(r) + "-" + dpi + "dpi.png", bytes: new Uint8Array(buf) }); });
      });
    }, Promise.resolve()).then(function () {
      lines.push("", B.isVector(one) ? "The SVG and PDF files are vector. The PNG files carry their own size." : "This art came in as a picture, so the SVG and PDF carry the picture, not shapes.", "Heat, time and pressure come from whoever makes the transfer.");
      files.unshift({ name: p.code + "-read-me.txt", bytes: enc.encode(lines.join("\r\n")) });
      busy = false; B.hand(new Blob([zip(files, S.crc32)], { type: "application/zip" }), p.code + "-printer-pack.zip");
      say("Saved the printer pack for " + p.code + ": " + run.length + (run.length === 1 ? " size" : " sizes") + ", " + (files.length - 1) + " files and the numbers.");
    }).catch(function () { busy = false; say("The pack didn’t come out. The SVG, PDF and PNG buttons further down still work one at a time."); });
  });

  /* Robert only: what people kept on the pop-up, to put on the shelf */
  function kept() {
    api({ op: "kept" }).then(function (j) {
      var box = $("dKept"); box.textContent = ""; $("dKeptRow").hidden = !(j.ok && j.rows.length); if (!j.ok) return;
      j.rows.filter(function (r) { return !pieces.some(function (p) { return p.code === r.id; }); }).slice(0, 24).forEach(function (r) {
        var b = el("button", "s-chip s-chip--add", r.id + " · " + r.k + (r.k === 1 ? " keep" : " keeps")); b.type = "button";
        b.addEventListener("click", function () { b.remove(); addPiece(r.id, ""); });
        box.appendChild(b);
      });
    });
  }

  /* ---- the way in */
  function enter(quiet) {
    Promise.all([api({ op: "in" }), popUp()]).then(function (r) {
      var j = r[0];
      if (!j.ok) {
        if (!quiet) { $("dDoorSay").hidden = false; $("dDoorSay").textContent = j.error === "offline" ? "No connection. Try again." : "Robert: sign in on your dashboard first, then tap Pieces again. Designer: open the private link Robert sent you."; $("dDoorLink").hidden = j.error === "offline"; }
        return;
      }
      role = j.role; pieces = j.pieces || []; sort();
      try { if (role === "owner") localStorage.setItem(OWNER, "1"); } catch (e) {}
      $("dSec").hidden = false; $("dDoorSay").hidden = true; $("dDoorLink").hidden = true;
      $("dEnd").textContent = "You’re in the designer side. The art you add to a piece, the layout you save to it and the notes you leave are kept on the site for Robert and the designer. Anything else you add or set stays on this device.";
      draw(); if (role === "owner") kept();
      if (want && pieces.some(function (p) { return p.id === want; })) { open(want); $("dPiece").scrollIntoView({ block: "start" }); }
      else if (!quiet) $("dSec").scrollIntoView({ block: "start", behavior: "smooth" });
      want = null;
    });
  }
  $("dOpen").addEventListener("click", function () { if (role) $("dSec").scrollIntoView({ block: "start", behavior: "smooth" }); else enter(false); });
  if (want) enter(false); else if (key || wasOwner) enter(true);   /* a link to one piece is someone opening the pieces */
})(typeof window !== "undefined" ? window : globalThis);
