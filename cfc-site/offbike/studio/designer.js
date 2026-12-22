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
  /* Robert: "Make it extremly intuitive like for like just a normal person". Where a piece stands, in plain words, for
     the person reading it; and the one next thing to do, which is the button at the foot of the screen. */
  var NAMES = { owner: "Robert", designer: "Benson" };
  function plain(p, role) {
    var me = role === "owner", them = me ? NAMES.designer : NAMES.owner;
    return p.status === "approved" ? "Approved. Ready to print."
      : p.status === "sent" ? (me ? "Your turn: say yes or ask for a change" : "Waiting on " + them)
      : p.status === "back" ? (me ? them + " is making your change" : "Your turn: " + them + " asked for a change")
      : (me ? them + " is working on it" : "Your turn");
  }
  function nextStep(p, role, placedCount) {
    var me = role === "owner";
    if (p.status === "approved") return { say: "Approved. Ready to print.", btn: "Download the print files", act: "pack" };
    if (me) {
      if (p.status === "sent") return { say: NAMES.designer + " sent this for your yes.", btn: "Approve it", act: "approve", alt: "Ask for a change", altAct: "ask" };
      return { say: p.art ? NAMES.designer + " is working on this one." : NAMES.designer + " hasn’t added his design file yet. He can download the picture here to work from.", btn: "Leave a note", act: "note" };
    }
    if (p.status === "sent") return { say: "Sent. Waiting on " + NAMES.owner + ".", btn: "Leave a note", act: "note" };
    if (!p.art) return { say: "Start here: download the picture, make your design file from it, then add it.", btn: "Add the design", act: "file" };
    if (!placedCount) return { say: "Now put it on the shirt. Pick where it goes.", btn: "Pick where it goes", act: "place" };
    if (p.status === "back") return { say: NAMES.owner + " asked for a change. Fix it, then send it again.", btn: "Send it to " + NAMES.owner, act: "send" };
    return { say: "Move it and size it until it looks right. Then send it.", btn: "Send it to " + NAMES.owner, act: "send" };
  }
  var CORE = { check: check, zip: zip, hex: hex, WORD: WORD, WHY: WHY, rank: rank, garmentOf: garmentOf, crop: crop, when: when, plain: plain, nextStep: nextStep, NAMES: NAMES };
  if (typeof module !== "undefined" && module.exports) module.exports = CORE;
  if (typeof document === "undefined") return;

  /* ====================================================================== the page */
  var B = root.CFCStudioPage, S = root.CFCStudio, G = root.OFFBIKE || {}, $ = function (id) { return document.getElementById(id); };
  if (!B || !$("dSec")) return;
  var KEYNAME = "cfc-designer", OWNER = "cfc-designer-owner", POP = "cfc-offbike-1";
  var key = null, wasOwner = false, role = null, pieces = [], cur = null, texts = {}, busy = false, want = null, cat = null, aes = null, sheets = {}, side = 0;
  var savedSpec = {}, saveT = 0, saving = false;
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
  function say(t) { $("dSay").textContent = t || ""; $("dSay2").textContent = t || ""; }
  function oops(j) {
    say(j.error === "locked" ? "This piece is approved and locked. Robert can open it again."
      : j.error === "unfinished" ? "Add the design and put it on the shirt first."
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
  function title(p) { return p.name ? p.name + " · " + p.code : p.code; }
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
    var box = $("dRef"), d = design(p); box.hidden = false; $("dRefPic").textContent = ""; $("dRefFb").hidden = true; $("dRefSaveRow").hidden = true;
    $("dRefCode").hidden = !!cat || !G.salt;
    if (!cat) { $("dRefSay").textContent = G.salt ? "Type the vote page’s code once to see this piece’s picture here." : ""; box.hidden = !G.salt; return; }
    if (!d) { box.hidden = true; return; }
    var views = d[6] || [], v = views[Math.min(side, views.length - 1)], c = crop(v, cat.boards[v[0]]), pic = el("span", "d-refpic");
    pic.style.aspectRatio = c.ratio; pic.style.backgroundSize = c.size; pic.style.backgroundPosition = c.pos; pic.setAttribute("role", "img"); pic.setAttribute("aria-label", "The pop-up’s picture of " + p.code);
    sheet(v[0]).then(function (u) { pic.style.backgroundImage = "url(" + u + ")"; }).catch(function () {});
    $("dRefPic").appendChild(pic);
    $("dRefFb").hidden = views.length < 2; [].forEach.call($("dRefFb").querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", String(+b.dataset.s === side)); });
    $("dRefSaveRow").hidden = false; $("dRefSave").textContent = views.length < 2 ? "Download this picture" : "Download the " + (side ? "back" : "front") + " picture";
    $("dRefSay").textContent = "How it looked on the vote page: " + [d[3], d[4]].filter(Boolean).join(". ") + "." + (d[7] ? " " + d[7] : "");
  }
  /* Robert: "He needs the files so he can edit". The vote page's picture of the piece, cut from its sheet at full size
     and handed over as a file, so the designer has something to open and draw from. Made in this browser; nothing is sent. */
  $("dRefSave").addEventListener("click", function () {
    var p = piece(), d = p && design(p); if (!d) return;
    var views = d[6] || [], v = views[Math.min(side, views.length - 1)], board = cat.boards[v[0]], name = p.code + (views.length < 2 ? "" : side ? "-back" : "-front") + ".png";
    $("dRefSaveSay").textContent = "Getting the picture…";
    sheet(v[0]).then(function (u) { return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = u; }); })
      .then(function (im) {
        var k = im.naturalWidth / board[0], c = document.createElement("canvas"); c.width = Math.round(v[3] * k); c.height = Math.round(v[4] * k);
        c.getContext("2d").drawImage(im, -v[1] * k, -v[2] * k);
        return new Promise(function (ok) { c.toBlob(ok, "image/png"); });
      })
      .then(function (blob) { B.hand(blob, name); $("dRefSaveSay").textContent = "Saved as " + name + ". Open it in your design program, draw the design from it, then add your file below."; })
      .catch(function () { $("dRefSaveSay").textContent = "The picture didn’t come out. Try again."; });
  });
  [].forEach.call($("dRefFb").querySelectorAll("button"), function (b) { b.addEventListener("click", function () { side = +b.dataset.s; var p = piece(); if (p) refPic(p); }); });
  $("dRefGo").addEventListener("click", function () {
    var pass = $("dRefIn").value.trim(); if (!pass) return; $("dRefSay").textContent = "Opening…";
    crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveBits"])
      .then(function (km) { return crypto.subtle.deriveBits({ name: "PBKDF2", salt: unhex(G.salt), iterations: G.iter, hash: "SHA-256" }, km, 512); })
      .then(function (b) { return openCatalog(new Uint8Array(b)); })
      .then(function (ok) { var p = piece(); if (!ok) { $("dRefSay").textContent = "That code didn’t open it. It’s the same code as the vote page."; return; } if (p) refPic(p); draw(); })
      .catch(function () { $("dRefSay").textContent = "This browser can’t open the picture. Try Safari or Chrome."; });
  });

  /* ---- the shelf: a card a piece, its picture from the vote page, and where it stands in plain words */
  function thumb(p) {
    var t = el("span", "d-thumb"), d = design(p); t.setAttribute("aria-hidden", "true");
    if (d && d[6] && d[6][0]) {
      var v = d[6][0], c = crop(v, cat.boards[v[0]]); t.style.backgroundSize = c.size; t.style.backgroundPosition = c.pos;
      sheet(v[0]).then(function (u) { t.style.backgroundImage = "url(" + u + ")"; }).catch(function () {});
    }
    return t;
  }
  function shelf() {
    var ul = $("dShelf"), me = role === "owner"; ul.textContent = "";
    $("dEmpty").hidden = !!pieces.length; $("dEmptyGo").hidden = !!pieces.length; $("dHow").hidden = !pieces.length;
    $("dEmpty").textContent = "Nothing here yet. Open the vote page, tap a piece you like, then tap “Size it in the studio”. It shows up here.";
    pieces.forEach(function (p) {
      var li = el("li"), b = el("button", "d-card"), words = el("span"), yours = rank(p, role) === 0 || (!me && p.status === "draft");
      b.type = "button"; b.dataset.yours = String(yours);
      words.appendChild(el("b", null, p.name || p.code)); words.appendChild(el("small", null, p.code)); words.appendChild(el("i", null, plain(p, role)));
      b.appendChild(thumb(p)); b.appendChild(words);
      b.addEventListener("click", function () { open(p.id); }); li.appendChild(b); ul.appendChild(li);
    });
    var waiting = pieces.filter(function (p) { return rank(p, role) === 0; }).length;
    $("dWho").textContent = me
      ? "Hi Robert. " + (waiting ? waiting + (waiting === 1 ? " piece is" : " pieces are") + " waiting on your yes." : "Nothing is waiting on you.") + " Tap a piece to open it."
      : "Hi " + NAMES.designer + ". " + (waiting ? waiting + (waiting === 1 ? " piece came" : " pieces came") + " back with a change to make. " : "") + "Tap a piece to open it.";
    $("dOpen").textContent = waiting ? "Pieces · " + waiting : "Pieces";
  }
  function checks(p) {
    var ul = $("dChecks"), t = texts[p.id]; ul.textContent = "";
    $("dFileLab").textContent = p.art ? "Swap the design" : "Add the design";
    if (!p.art) return;
    if (p.art.kind === "pic") {
      ul.appendChild(el("li", "d-ok", "This is a picture. Fine for sizing it, and for printed transfers."));
      ul.appendChild(el("li", "d-no", "For cut vinyl, screen print or embroidery, swap in the SVG when it’s ready."));
      var one = placed(p)[0], im = B.imgs[akey(p)];
      if (one && im && Math.round(im.w / one.w) < 150) ul.appendChild(el("li", "d-no", "It will print soft at " + S.inch(one.w) + " wide. Make it smaller, or use a bigger file."));
      return;
    }
    var c = t ? check(t) : { pictures: p.art.pictures, text: p.art.text, colors: [] };
    if (!c.pictures && !c.text) ul.appendChild(el("li", "d-ok", "Good file. Ready for any printer."));
    if (c.pictures) ul.appendChild(el("li", "d-no", "There’s a picture inside this file. That part won’t stay sharp and can’t be cut. Redraw it as shapes if you can."));
    if (c.text) ul.appendChild(el("li", "d-no", "The lettering is still type. Turn it into outlines so the printer doesn’t need the font."));
    if (c.colors.length) ul.appendChild(el("li", "d-ok", (c.colors.length === 1 ? "One color" : c.colors.length + " colors") + " in it. Each color is one layer for vinyl or screen print."));
  }
  var SAID = { sent: "sent it over", back: "asked for a change", approved: "approved it", reopened: "opened it again" };
  function thread(p) {
    var ul = $("dThread"), now = Date.now(); ul.textContent = ""; ul.hidden = !p.msgs.length;
    p.msgs.forEach(function (x) {
      var mine = (x.by === "robert") === (role === "owner"), li = el("li", mine ? "d-me" : "d-them"), who = mine ? "You" : x.by === "robert" ? NAMES.owner : NAMES.designer;
      li.appendChild(el("b", null, who + (x.kind !== "note" ? " " + SAID[x.kind] : "") + " · " + when(x.at, now)));
      if (x.t) li.appendChild(el("span", null, x.t));
      ul.appendChild(li);
    });
  }
  /* the studio's own steps take the numbers after "1 The design" while a piece is open, and their own back after */
  function numbers(on) {
    [["h1", on ? "2" : "1", on ? "Pick what it goes on" : "What is it going on?"], ["h2", on ? "3" : "2", on ? "Put it on" : "Put the art on"], ["h3", on ? "5" : "3", on ? "One file at a time" : "Take it to the press"]].forEach(function (x) {
      var b = document.querySelector("#" + x[0] + " b"); if (b) b.textContent = x[1]; if ($(x[0] + "t")) $(x[0] + "t").textContent = x[2];
    });
  }
  function bar(p) {
    var n = nextStep(p, role, placed(p).length);
    $("dNow").textContent = n.say; $("dBarName").textContent = p.name || p.code;
    $("dBarSay").textContent = saving ? "Saving…" : savedSpec[p.id] ? "Saved" : p.code;
    $("dBarGo").textContent = n.btn; $("dBarGo").dataset.act = n.act;
    $("dBarAlt").hidden = !n.alt; $("dBarAlt").textContent = n.alt || ""; $("dBarAlt").dataset.act = n.altAct || "";
  }
  function panel() {
    var p = piece(), on = !!p; if (!on) document.body.classList.remove("d-noart"); $("dPiece").hidden = !on; $("dSendSec").hidden = !on; $("dBar").hidden = !on; document.body.classList.toggle("d-open", on); numbers(on);
    if (!p) return;
    var locked = p.status === "approved", owner = role === "owner", sent = p.status === "sent", them = owner ? NAMES.designer : NAMES.owner;
    $("dPieceH").textContent = title(p);
    $("dLock").hidden = !locked; $("dLock").textContent = owner ? "Approved and locked. Open it again if something needs to change." : "Approved and locked. Only Robert can open it again.";
    document.body.classList.toggle("d-noart", !p.art);
    refPic(p); checks(p); thread(p); bar(p);
    $("dFileRow").hidden = locked; $("dPack").hidden = !(p.art && placed(p).length);
    $("dSendH").textContent = owner ? (sent ? "Say yes, or ask for a change" : "Notes") : locked || sent ? "Notes" : "Send it";
    $("dNoteLab").textContent = "A note for " + them + (owner && sent ? " (say what to change)" : " (if you want)");
    $("dSend").hidden = locked || sent || owner; $("dSend").textContent = "Send it to " + NAMES.owner;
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
    $("dPiece").scrollIntoView({ block: "start" });
    /* one piece on the garment at a time: another piece's art, left there from the last one opened, comes off (its layout is saved with it) */
    B.state.pieces = B.state.pieces.filter(function (x) { return !/^m-/.test(String(x.art)) || x.art === akey(p); });
    var k = akey(p), show = function () { if (!placed(p).length) applySpec(p); if (B.imgs[k]) B.state.art = k; var sp = p.spec && specOf(p); if (sp) savedSpec[p.id] = JSON.stringify(sp); B.render(); panel(); };
    if (!p.art || B.imgs[k]) { show(); return; }
    say("Getting the design…");
    api({ op: "getart", id: p.id }).then(function (j) {
      if (!j.ok) { say("The design didn’t load. Try again."); return; }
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
    var after = function (art) { return function () { loadArt(p, art).then(function (k) { if (k) B.state.art = k; B.render(); panel(); }); say("Design added. Next: pick where it goes."); }; };
    if (isSvg) file.text().then(function (text) {
      if (!check(text).svg) { say(WHY["not-svg"]); return; }
      if (text.length > 1500000) { say(WHY.size); return; }
      say("Adding the design…"); act({ op: "art", id: p.id, svg: text, name: name }, after({ svg: text }));
    });
    else picData(file).then(function (data) {
      if (data.length > 4000000) { say(WHY.size); return; }
      say("Adding the picture…"); act({ op: "art", id: p.id, pic: data, name: name }, after({ pic: data }));
    }).catch(function () { say(WHY["not-pic"]); });
  });
  /* the layout saves itself a moment after anything on the garment changes: nobody has to remember to */
  function specOf(p) {
    var st = B.state, list = placed(p); if (!list.length) return null;
    return { prod: st.prod, size: st.size[st.prod], color: st.color[st.prod], mirror: !!st.mirror, over: st.over[st.prod] || null, pieces: list.map(function (x) { return { side: x.side, label: x.label, range: x.range, w: x.w, cx: x.cx, top: x.top, qty: x.qty, ink: x.ink }; }) };
  }
  function flush() {
    clearTimeout(saveT); var p = piece(); if (!p || p.status === "approved") return Promise.resolve(true);
    var spec = specOf(p); if (!spec) return Promise.resolve(false);
    var text = JSON.stringify(spec); if (savedSpec[p.id] === text) return Promise.resolve(true);
    saving = true; bar(p);
    return api({ op: "save", id: p.id, spec: spec }).then(function (j) {
      saving = false; if (j.ok) { savedSpec[p.id] = text; if (j.piece) put(j.piece); }
      if (piece()) bar(piece()); return !!j.ok;
    });
  }
  B.onChange = function () {
    var p = piece(); if (!p || !role || p.status === "approved") return;
    checks(p); bar(p); $("dPack").hidden = !(p.art && placed(p).length);
    clearTimeout(saveT); saveT = setTimeout(flush, 1200);
  };
  function note() { var t = $("dNote").value; $("dNote").value = ""; return t; }
  $("dSayBtn").addEventListener("click", function () { var p = piece(); if (!p) return; if (!$("dNote").value.trim()) { say("Type the note first."); $("dNote").focus(); return; } act({ op: "say", id: p.id, text: note() }, function () { say("Note sent."); }); });
  $("dSend").addEventListener("click", function () {
    var p = piece(); if (!p) return;
    if (!p.art) { say("Add the design first."); return; }
    if (!placed(p).length && !p.spec) { say("Put it on the shirt first: pick where it goes."); return; }
    flush().then(function () { act({ op: "send", id: p.id, note: note() }, function () { say("Sent. " + NAMES.owner + " will see it next time he opens this."); }); });
  });
  $("dApprove").addEventListener("click", function () { var p = piece(); if (p) act({ op: "approve", id: p.id, note: note() }, function () { say("Approved. It’s locked and ready to print."); }); });
  $("dBack").addEventListener("click", function () { var p = piece(); if (!p) return; if (!$("dNote").value.trim()) { say("Type what to change in the note, then tap this again."); $("dNote").focus(); return; } act({ op: "back", id: p.id, note: note() }, function () { say("Sent back. " + NAMES.designer + " will see your note."); }); });
  $("dReopen").addEventListener("click", function () { var p = piece(); if (p) act({ op: "reopen", id: p.id }, function () { say("Open again. " + NAMES.designer + " can change it."); }); });
  $("dRemove").addEventListener("click", function () {
    var p = piece(); if (!p) return;
    if ($("dRemove").dataset.sure !== p.id) { $("dRemove").dataset.sure = p.id; $("dRemove").textContent = "Tap again to remove it for good, design and notes too"; return; }
    act({ op: "remove", id: p.id }, function () { pieces = pieces.filter(function (x) { return x.id !== p.id; }); cur = null; $("dRemove").dataset.sure = ""; $("dRemove").textContent = "Remove this piece"; say("Removed."); });
  });
  function addPiece(code, name) {
    var d = null; if (cat) for (var i = 0; i < cat.designs.length; i++) if (cat.designs[i][0] === String(code).trim().toUpperCase()) d = cat.designs[i];
    act({ op: "add", code: code, name: name || (d ? [d[3], d[4]].filter(Boolean).join(", ").slice(0, 60) : "") }, function (j) { $("dCode").value = ""; $("dName").value = ""; open(j.piece.id); say(j.existing ? "That one was already here." : "Added."); });
  }
  $("dAdd").addEventListener("click", function () { addPiece($("dCode").value, $("dName").value); });

  /* the printer pack: this piece at every size, as SVG, PDF and PNG, with the numbers in a text file */
  $("dPack").addEventListener("click", function () {
    var p = piece(); if (!p || busy) return; var st = B.state, list = placed(p);
    if (!list.length) { say("Put it on the shirt first, then download the files."); return; }
    var one = B.sel() && B.sel().art === akey(p) ? B.sel() : list[0], P = S.PRODUCTS[st.prod], d = B.dims(), enc = new TextEncoder(), files = [];
    var run = S.GARMENT[st.prod] ? S.sizeRun(st.prod, one.w, d.a, one.range && one.range[0], one.range && one.range[1]) : [{ size: st.size[st.prod], w: one.w }];
    var base = function (r) { return p.code + "-" + B.slug(one.label) + "-" + B.slug(r.size) + "-" + String(S.q(r.w, 0.125)).replace(".", "_") + "in" + (st.mirror ? "-mirrored" : ""); };
    var lines = ["Cycle for Change, off-bike 2027", title(p) + " — " + WORD[p.status], "", P.name + ", " + one.label + (st.mirror ? ", mirrored" : ", not mirrored"),
      "As set on size " + st.size[st.prod] + ": " + B.spec(one), "", "Width of the art on each size (it follows the chest, to the quarter inch):"];
    busy = true; say("Making the print files…");
    run.reduce(function (chain, r, i) {
      return chain.then(function () {
        var q = {}; Object.keys(one).forEach(function (k) { q[k] = one[k]; }); q.w = r.w;
        var s = B.pieceSvg(q, st.mirror), dpi = B.bestDpi(q); lines.push("  " + r.size + ": " + S.inch(s.w) + " wide by " + S.inch(s.h) + " tall");
        files.push({ name: base(r) + ".svg", bytes: enc.encode(s.text) });
        say("Making the print files… size " + (i + 1) + " of " + run.length);
        return B.pdfBlob(s).then(function (b) { return b.arrayBuffer(); }).then(function (buf) { files.push({ name: base(r) + ".pdf", bytes: new Uint8Array(buf) }); return B.pngBlob(B.pieceCanvas(q, dpi, st.mirror, false), dpi); })
          .then(function (b) { return b.arrayBuffer(); }).then(function (buf) { files.push({ name: base(r) + "-" + dpi + "dpi.png", bytes: new Uint8Array(buf) }); });
      });
    }, Promise.resolve()).then(function () {
      lines.push("", B.isVector(one) ? "The SVG and PDF files are vector. The PNG files carry their own size." : "This art came in as a picture, so the SVG and PDF carry the picture, not shapes.", "Heat, time and pressure come from whoever makes the transfer.");
      files.unshift({ name: p.code + "-read-me.txt", bytes: enc.encode(lines.join("\r\n")) });
      busy = false; B.hand(new Blob([zip(files, S.crc32)], { type: "application/zip" }), p.code + "-printer-pack.zip");
      say("Downloaded. One zip with " + run.length + (run.length === 1 ? " size" : " sizes") + ": an SVG, a PDF and a PNG of each, plus a sheet with the measurements.");
    }).catch(function () { busy = false; say("The files didn’t come out. The SVG, PDF and PNG buttons further down still work one at a time."); });
  });

  function go(what) {
    var p = piece(); if (!p) return;
    if (what === "file") $("dFile").click();
    else if (what === "place") { document.getElementById("h2").scrollIntoView({ block: "start", behavior: "smooth" }); say("Pick a spot under “Where”. Then drag it, or use the plus and minus."); }
    else if (what === "send") $("dSend").click();
    else if (what === "approve") $("dApprove").click();
    else if (what === "pack") $("dPack").click();
    else { $("dSendSec").scrollIntoView({ block: "start", behavior: "smooth" }); $("dNote").focus(); if (what === "ask") say("Type what to change, then tap “Ask for a change”."); }
  }
  $("dBarGo").addEventListener("click", function () { go($("dBarGo").dataset.act); });
  $("dBarAlt").addEventListener("click", function () { go($("dBarAlt").dataset.act); });
  $("dAll").addEventListener("click", function () { flush(); cur = null; say(""); draw(); $("dSec").scrollIntoView({ block: "start" }); });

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
        if (!quiet) { $("dDoorSay").hidden = false; $("dDoorSay").textContent = j.error === "offline" ? "No connection. Try again." : "Robert: sign in on your dashboard first, then come back and tap Pieces. " + NAMES.designer + ": open the link Robert sent you."; $("dDoorLink").hidden = j.error === "offline"; }
        return;
      }
      role = j.role; pieces = j.pieces || []; sort();
      try { if (role === "owner") localStorage.setItem(OWNER, "1"); } catch (e) {}
      $("dSec").hidden = false; $("dDoorSay").hidden = true; $("dDoorLink").hidden = true;
      $("dEnd").textContent = "The design you add to a piece, where you put it and the notes you leave are kept on the site so the two of you can both open them. Anything else you add or set stays on this device.";
      draw(); if (role === "owner") kept();
      if (want && pieces.some(function (p) { return p.id === want; })) open(want);
      else if (!quiet) $("dSec").scrollIntoView({ block: "start", behavior: "smooth" });
      want = null;
    });
  }
  $("dOpen").addEventListener("click", function () { if (role) $("dSec").scrollIntoView({ block: "start", behavior: "smooth" }); else enter(false); });
  if (want) enter(false); else if (key || wasOwner) enter(true);   /* a link to one piece is someone opening the pieces */
})(typeof window !== "undefined" ? window : globalThis);
