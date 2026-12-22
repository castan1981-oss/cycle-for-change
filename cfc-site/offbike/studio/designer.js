/* /offbike/studio/designer.js (Dec 21, 2026): the designer side of the off-bike studio. Robert: "What if I want my
   designer to be able use the website like a tool" … "Its benson he is great ok make this work".
   The pieces kept from the pop-up sit on a shelf. The designer opens one, adds its master art (an SVG), sets it on the
   garment with the studio's own controls, saves that layout to the piece, takes the printer pack and sends it to Robert,
   who approves it or sends it back. Who gets in and what is kept: netlify/functions/lib/studio.js.
   This is the only script on the page that talks to the site, only to /api/studio, and only once someone opens the
   pieces (the designer's private link, or Robert's own sign-in). Until then the page still sends nothing anywhere.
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
  var WORD = { draft: "In progress", sent: "With Robert", approved: "Approved" };
  var WHY = {
    "not-svg": "That isn’t an SVG. Export the art as an SVG and add it again.",
    script: "That SVG has a script or something that runs in it. Export it as a plain SVG and add it again.",
    outside: "That SVG links to a file somewhere else. Put the picture or font inside the file, or take it out, then add it again.",
    size: "That file is over 1.5 MB. Outline the lettering, drop any pictures inside it and export again."
  };
  var CORE = { check: check, zip: zip, hex: hex, WORD: WORD, WHY: WHY };
  if (typeof module !== "undefined" && module.exports) module.exports = CORE;
  if (typeof document === "undefined") return;

  /* ====================================================================== the page */
  var B = root.CFCStudioPage, S = root.CFCStudio, $ = function (id) { return document.getElementById(id); };
  if (!B || !$("dSec")) return;
  var KEYNAME = "cfc-designer", OWNER = "cfc-designer-owner", key = null, wasOwner = false, role = null, pieces = [], cur = null, texts = {}, busy = false;
  try {
    var m = /[#&]designer=([0-9A-Za-z_-]{24,200})/.exec(location.hash);
    if (m) { localStorage.setItem(KEYNAME, m[1]); history.replaceState(null, "", location.pathname); }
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
      : j.error === "unfinished" ? "It needs its master art and a saved layout first."
      : j.error === "art" ? (WHY[j.why] || WHY["not-svg"])
      : j.error === "sign-in" ? "You’re signed out. Open your link again."
      : j.error === "full" ? "The shelf is full. Robert can take a piece off."
      : j.error === "code" ? "Give it the piece’s code from the pop-up, like P02 or J03."
      : j.error === "offline" ? "No connection. Nothing was saved; try again."
      : "That didn’t go through. Try again.");
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function akey(p) { return "m-" + p.id; }
  function piece() { return pieces.filter(function (p) { return p.id === cur; })[0] || null; }
  function put(p) { pieces = pieces.filter(function (x) { return x.id !== p.id; }).concat([p]).sort(function (a, b) { return a.code < b.code ? -1 : a.code > b.code ? 1 : a.at - b.at; }); }
  function title(p) { return p.code + (p.name ? " · " + p.name : ""); }
  function placed(p) { var st = B.state, k = akey(p); return st.pieces.filter(function (x) { return x.prod === st.prod && x.art === k; }); }

  /* ---- the shelf */
  function shelf() {
    var ul = $("dShelf"); ul.textContent = "";
    $("dEmpty").hidden = !!pieces.length;
    pieces.forEach(function (p) {
      var li = el("li"), b = el("button", "s-row"); b.type = "button"; b.setAttribute("aria-pressed", String(p.id === cur));
      b.appendChild(el("b", null, title(p)));
      b.appendChild(el("span", null, WORD[p.status] + " · " + (p.art ? "master art in" : "needs master art") + " · " + (p.spec ? "layout saved" : "no layout yet")));
      b.addEventListener("click", function () { open(p.id); }); li.appendChild(b); ul.appendChild(li);
    });
    var waiting = pieces.filter(function (p) { return p.status === "sent"; }).length;
    $("dWho").textContent = role === "owner"
      ? "You’re signed in as Robert. " + (waiting ? waiting + (waiting === 1 ? " piece is" : " pieces are") + " waiting on you." : "Nothing is waiting on you.")
      : "You’re in as the designer. Pick a piece, add its master art, set it on the garment below, then send it to Robert.";
  }
  function checks(p) {
    var ul = $("dChecks"), t = texts[p.id]; ul.textContent = "";
    if (!p.art) { ul.appendChild(el("li", "d-no", "No master art yet. Add the SVG and the checks run.")); return; }
    var c = t ? check(t) : { pictures: p.art.pictures, text: p.art.text, colors: [] };
    ul.appendChild(el("li", c.pictures ? "d-no" : "d-ok", c.pictures ? c.pictures + (c.pictures === 1 ? " picture" : " pictures") + " inside the file. Those parts won’t stay sharp at size and can’t be cut." : "Vector shapes all the way through, no pictures inside."));
    ul.appendChild(el("li", c.text ? "d-no" : "d-ok", c.text ? "Live lettering inside. Turn it into outlines so the printer needs no font." : "Lettering is outlines. The printer needs no font."));
    if (c.colors.length) ul.appendChild(el("li", "d-ok", (c.colors.length === 1 ? "One color" : c.colors.length + " colors") + " in the file: " + c.colors.slice(0, 8).join(", ") + (c.colors.length > 8 ? " and more" : "") + ". Cut vinyl and screen print take one layer a color."));
  }
  function panel() {
    var p = piece(); $("dPiece").hidden = !p; if (!p) return;
    var locked = p.status === "approved", owner = role === "owner";
    $("dPieceH").textContent = title(p) + " — " + WORD[p.status];
    var notes = [];
    if (p.status === "sent" && p.note) notes.push("Sent with: " + p.note);
    if (p.status === "draft" && p.reply) notes.push("Robert sent it back: " + p.reply);
    if (locked) notes.push(owner ? "Approved and locked. Open it again to let it change." : "Approved and locked. Only Robert can open it again.");
    $("dNotes").textContent = notes.join(" "); $("dNotes").hidden = !notes.length;
    checks(p);
    $("dFileRow").hidden = locked; $("dSave").hidden = locked; $("dSendRow").hidden = locked || p.status === "sent";
    $("dPack").hidden = !p.art;
    $("dApprove").hidden = !(owner && p.status === "sent"); $("dBackRow").hidden = !(owner && p.status === "sent");
    $("dReopen").hidden = !(owner && locked); $("dRemove").hidden = !owner;
  }
  function draw() { shelf(); panel(); }

  /* ---- a piece's master and layout, into the studio */
  function loadArt(p, text) {
    texts[p.id] = text;
    return B.readArt(new Blob([text], { type: "image/svg+xml" }), title(p), akey(p));
  }
  function applySpec(p) {
    var sp = p.spec, st = B.state, k = akey(p); if (!sp || !S.PRODUCTS[sp.prod]) return;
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
    cur = id; say(""); draw();
    var p = piece(); if (!p) return;
    var k = akey(p), show = function () { if (B.imgs[k]) { B.state.art = k; if (!placed(p).length) applySpec(p); } B.render(); panel(); };
    if (!p.art || B.imgs[k]) { show(); return; }
    say("Getting the master art…");
    api({ op: "getart", id: p.id }).then(function (j) {
      if (!j.ok) { say("The master art didn’t load. Try again."); return; }
      return loadArt(p, j.svg).then(function () { say(""); show(); });
    });
  }

  /* ---- the buttons */
  function act(body, done) {
    if (busy) return; busy = true;
    api(body).then(function (j) { busy = false; if (!j.ok) { oops(j); return; } if (j.piece) put(j.piece); done(j); draw(); });
  }
  $("dFile").addEventListener("change", function () {
    var p = piece(), file = $("dFile").files[0]; $("dFile").value = ""; if (!p || !file) return;
    file.text().then(function (text) {
      if (!check(text).svg) { say(WHY["not-svg"]); return; }
      if (text.length > 1500000) { say(WHY.size); return; }
      say("Adding the master art…");
      act({ op: "art", id: p.id, svg: text, name: file.name.replace(/\.[a-z0-9]+$/i, "").slice(0, 60) }, function () {
        loadArt(p, text).then(function (k) { if (k) B.state.art = k; B.render(); panel(); });
        say("Master art added. Pick a spot under “Where” to put it on, then save the layout.");
      });
    });
  });
  $("dSave").addEventListener("click", function () {
    var p = piece(); if (!p) return; var st = B.state, list = placed(p);
    if (!list.length) { say(p.art ? "Put this piece’s art on a spot first (under “Where”), then save." : "Add the master art first."); return; }
    var spec = { prod: st.prod, size: st.size[st.prod], color: st.color[st.prod], mirror: !!st.mirror, over: st.over[st.prod] || null, pieces: list.map(function (x) { return { side: x.side, label: x.label, range: x.range, w: x.w, cx: x.cx, top: x.top, qty: x.qty, ink: x.ink }; }) };
    act({ op: "save", id: p.id, spec: spec }, function () { say("Layout saved to " + p.code + ": " + list.map(B.spec).join(" ")); });
  });
  $("dSend").addEventListener("click", function () { var p = piece(); if (p) act({ op: "send", id: p.id, note: $("dNote").value }, function () { $("dNote").value = ""; say("Sent. " + p.code + " is with Robert."); }); });
  $("dApprove").addEventListener("click", function () { var p = piece(); if (p) act({ op: "approve", id: p.id }, function () { say(p.code + " is approved and locked."); }); });
  $("dBack").addEventListener("click", function () { var p = piece(); if (p) act({ op: "back", id: p.id, reply: $("dReply").value }, function () { $("dReply").value = ""; say(p.code + " went back to the designer."); }); });
  $("dReopen").addEventListener("click", function () { var p = piece(); if (p) act({ op: "reopen", id: p.id }, function () { say(p.code + " is open again."); }); });
  $("dRemove").addEventListener("click", function () {
    var p = piece(); if (!p) return;
    if ($("dRemove").dataset.sure !== p.id) { $("dRemove").dataset.sure = p.id; $("dRemove").textContent = "Tap again to remove " + p.code + " and its master art"; return; }
    act({ op: "remove", id: p.id }, function () { pieces = pieces.filter(function (x) { return x.id !== p.id; }); cur = null; $("dRemove").dataset.sure = ""; $("dRemove").textContent = "Remove this piece"; say(p.code + " is off the shelf."); });
  });
  $("dAdd").addEventListener("click", function () {
    act({ op: "add", code: $("dCode").value, name: $("dName").value }, function (j) { $("dCode").value = ""; $("dName").value = ""; cur = j.piece.id; say(j.piece.code + " is on the shelf."); });
  });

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
        b.addEventListener("click", function () { b.disabled = true; act({ op: "add", code: r.id, name: "" }, function (x) { b.remove(); say(x.piece.code + " is on the shelf."); }); });
        box.appendChild(b);
      });
    });
  }

  /* ---- the way in */
  function enter(quiet) {
    api({ op: "in" }).then(function (j) {
      if (!j.ok) {
        if (!quiet) { $("dDoorSay").textContent = j.error === "offline" ? "No connection. Try again." : "Robert: sign in on the dashboard, then come back here. Designer: open the private link Robert sent you."; $("dDoorSay").hidden = false; }
        return;
      }
      role = j.role; pieces = j.pieces || [];
      try { if (role === "owner") localStorage.setItem(OWNER, "1"); } catch (e) {}
      $("dSec").hidden = false; $("dDoor").hidden = true;
      $("dEnd").textContent = "You’re in the designer side. A master file you add to a piece, the layout you save to it and the note you send are kept on the site for Robert and the designer. Anything else you add or set stays on this device.";
      draw(); if (role === "owner") kept();
      if (!quiet) $("dSec").scrollIntoView({ block: "start", behavior: "smooth" });
    });
  }
  $("dOpen").addEventListener("click", function () { enter(false); });
  if (key || wasOwner) enter(true);
})(typeof window !== "undefined" ? window : globalThis);
