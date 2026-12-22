/* /offbike/studio/ (Dec 21, 2026): the transfer studio. Robert: "there's got to be some sort of program that helps you
   put together sizing of the iron-on stencils … design one that we can use ourselves … hosted on the website, just
   like we did the pop-up logo design page." Pick the thing (tee, sweatshirt, hoodie, bottle, cap), put artwork on it,
   and every number is real inches: how wide, how far below the collar, how far off center. Then the art at true size
   for a transfer printer, and a print sheet for iron-on paper.
   Nothing is uploaded: a file he adds is read in the browser and kept on that phone (IndexedDB), the layout in
   localStorage. No fetch, no form (the designer side, designer.js, is the only script here that talks to the site). The mark's paths come from scripts/mark-2027.js through the build (window.CFC_MARK),
   never a copy typed here. The arithmetic is at the top and runs in node (tools/test/offbike-studio.test.js). */
(function (root) {
  "use strict";

  /* ---------- the things, in inches. Typical unisex blanks; "My measurements" overrides both numbers. */
  var SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];
  var PRODUCTS = {
    tee:    { name: "Tee", sizes: SIZES, a: [16.5, 18, 20, 22, 24, 26, 28], b: [27, 28, 29, 30, 31, 32, 33], la: "Chest, laid flat, armpit to armpit", lb: "Length, shoulder to hem", sides: ["front", "back"] },
    crew:   { name: "Sweatshirt", sizes: SIZES, a: [18, 20, 22, 24, 26, 28, 30], b: [26, 27, 28, 29, 30, 31, 32], la: "Chest, laid flat, armpit to armpit", lb: "Length, shoulder to hem", sides: ["front", "back"] },
    hoodie: { name: "Hoodie", sizes: SIZES, a: [18, 20, 22, 24, 26, 28, 30], b: [26, 27, 28, 29, 30, 31, 32], la: "Chest, laid flat, armpit to armpit", lb: "Length, shoulder to hem", sides: ["front", "back"] },
    bottle: { name: "Bottle", sizes: ["22 oz", "26 oz"], a: [2.9, 2.9], b: [4.5, 5.5], la: "Across the bottle", lb: "Height of the smooth part", sides: ["front"] },
    cap:    { name: "Cap", sizes: ["One size"], a: [4.75], b: [2.5], la: "Front panel, width", lb: "Front panel, height", sides: ["front"] }
  };
  var GARMENT = { tee: 1, crew: 1, hoodie: 1 };
  var ARTS = { line: { name: "cycle for, one line", w: 514, h: 97 }, stack: { name: "cycle for, stacked", w: 252, h: 196 } };
  var PAPERS = { letter: { name: "Letter, 8.5 × 11 in", w: 8.5, h: 11 }, a4: { name: "A4", w: 8.27, h: 11.69 }, tabloid: { name: "Tabloid, 11 × 17 in", w: 11, h: 17 }, a3: { name: "A3", w: 11.69, h: 16.54 } };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function q(v, step) { step = step || 0.25; return Math.round(v / step) * step; }
  function inch(v) { var r = Math.round(v * 100) / 100; return (r % 1 === 0 ? r.toFixed(0) : String(r)) + " in"; }
  function cm(v) { return (Math.round(v * 25.4) / 10).toFixed(1) + " cm"; }

  function dims(state, prod) {
    prod = prod || state.prod;
    var P = PRODUCTS[prod], i = Math.max(0, P.sizes.indexOf(state.size[prod])), o = (state.over && state.over[prod]) || {};
    return { a: o.a > 0 ? o.a : P.a[i], b: o.b > 0 ? o.b : P.b[i] };
  }

  /* A garment's outline, x from the center line, y from the high point of the shoulder. collar = the seam the drop is measured from. */
  function garment(prod, W, L, side) {
    var long = prod !== "tee", front = side === "front";
    var nw = clamp(0.35 * W, 6.5, 8.5) + (long ? 0.4 : 0), slope = 1.6, sw = (long ? 0.96 : 0.9) * W, ay = 4.8 + 0.25 * W + (long ? 0.7 : 0);
    var fd = front ? (prod === "hoodie" ? 2.9 : 3.3) : 0.9, rib = prod === "hoodie" ? 0.5 : 0.8;
    var ang = (long ? 68 : 30) * Math.PI / 180, len = long ? 23 + (W - 22) * 0.25 : 7.5 + (W - 20) * 0.1, cuff = long ? 3.6 : 5.5 + (W - 20) * 0.12;
    var sx = sw / 2, ex = sx + len * Math.cos(ang), ey = slope + len * Math.sin(ang), cx = ex - cuff * Math.sin(ang), cy = ey + cuff * Math.cos(ang);
    var n = function (v) { return Math.round(v * 100) / 100; };
    var half = function (s) { return " L" + n(s * sx) + " " + slope + " L" + n(s * ex) + " " + n(ey) + " L" + n(s * cx) + " " + n(cy) + " L" + n(s * W / 2) + " " + n(ay) + " L" + n(s * W / 2) + " " + L; };
    var d = "M" + n(-nw / 2) + " 0" + half(-1) + " L" + n(W / 2) + " " + L + half(1).split(" L").reverse().slice(1, -1).map(function (p) { return " L" + p; }).join("") +
      " L" + n(nw / 2) + " 0 C" + n(nw / 2) + " " + n(fd * 1.32) + " " + n(-nw / 2) + " " + n(fd * 1.32) + " " + n(-nw / 2) + " 0 Z";
    var lines = [];
    var ow = nw / 2 + rib * 0.8;
    if (prod !== "hoodie") lines.push("M" + n(-ow) + " " + n(rib * 0.25) + " C" + n(-ow) + " " + n((fd + rib) * 1.32) + " " + n(ow) + " " + n((fd + rib) * 1.32) + " " + n(ow) + " " + n(rib * 0.25));
    if (long) {
      lines.push("M" + n(-W / 2) + " " + (L - 2.5) + " L" + n(W / 2) + " " + (L - 2.5));
      [-1, 1].forEach(function (s) { var k = 2.4; lines.push("M" + n(s * (ex - k * Math.cos(ang))) + " " + n(ey - k * Math.sin(ang)) + " L" + n(s * (cx - k * Math.cos(ang))) + " " + n(cy - k * Math.sin(ang))); });
    }
    var top = 0, pocket = null, hood = null, collar = fd + rib;
    if (prod === "hoodie") {
      if (front) {
        hood = "M" + n(-nw / 2 - 0.3) + " 0.5 C" + n(-nw / 2 - 2.6) + " -9 " + n(nw / 2 + 2.6) + " -9 " + n(nw / 2 + 0.3) + " 0.5 C" + n(nw / 2 - 1) + " " + n(fd * 1.5) + " " + n(-nw / 2 + 1) + " " + n(fd * 1.5) + " " + n(-nw / 2 - 0.3) + " 0.5 Z";
        top = -7; pocket = L - 2.5 - 8.5;
        lines.push("M" + n(-0.3 * W) + " " + pocket + " L" + n(0.3 * W) + " " + pocket + " L" + n(0.36 * W) + " " + (L - 2.5) + " M" + n(-0.3 * W) + " " + pocket + " L" + n(-0.36 * W) + " " + (L - 2.5));
        lines.push("M-1.1 " + n(fd + 0.2) + " L-1.3 " + n(fd + 5) + " M1.1 " + n(fd + 0.2) + " L1.3 " + n(fd + 5));
      } else {
        hood = "M" + n(-nw / 2 - 0.4) + " 0 C" + n(-nw / 2 - 1.6) + " 9.6 " + n(nw / 2 + 1.6) + " 9.6 " + n(nw / 2 + 0.4) + " 0 Z";
        collar = 7.3;
      }
    }
    return { d: d, lines: lines, hood: hood, collar: n(collar), pocket: pocket, armpit: n(ay), bounds: { x0: -(ex + 1.2), x1: ex + 1.2, y0: top - 1.2, y1: Math.max(L, cy) + 1.2 } };
  }

  /* What the piece sits on: the frame its numbers are measured in. */
  function frame(prod, a, b, side) {
    if (GARMENT[prod]) { var g = garment(prod, a, b, side); g.kind = "garment"; g.ref = g.collar; g.W = a; g.L = b; return g; }
    if (prod === "bottle") { var c = Math.PI * a; return { kind: "bottle", ref: 0, circ: c, dia: a, H: b, bounds: { x0: -c / 2 - 0.6, x1: c / 2 + 0.6, y0: -(b + 5.4), y1: b + 1.5 } }; }
    return { kind: "cap", ref: 0, pw: a, ph: b, bounds: { x0: -5, x1: 5, y0: -2.2, y1: 5.4 } };
  }

  /* Where shops usually start. w = a good first width, lo–hi = the usual range, drop = art's top below the seam. */
  function presets(prod, a, b) {
    if (GARMENT[prod]) {
      var hood = prod === "hoodie", hemUp = prod === "tee" ? 2 : 4.5;
      return [
        { id: "lc", label: "Left chest", side: "front", w: 3.5, lo: 3, hi: 4.5, cx: q(0.2 * a), drop: 3.5 },
        { id: "cc", label: "Center chest", side: "front", w: 9, lo: 6, hi: 10, cx: 0, drop: 3 },
        { id: "ff", label: "Full front", side: "front", w: 11, lo: 10, hi: 12.5, cx: 0, drop: 3, maxH: hood ? 9 : 15 },
        { id: "hem", label: "Hem tag", side: "front", w: 2.5, lo: 1.5, hi: 3.5, cx: -q(0.3 * a), up: hemUp },
        { id: "nape", label: "Back neck", side: "back", w: 3, lo: 1.5, hi: 4, cx: 0, drop: hood ? 1 : 1.25 },
        { id: "fb", label: "Full back", side: "back", w: 12, lo: 10, hi: 14, cx: 0, drop: hood ? 2 : 4.5, maxH: 15 }
      ];
    }
    if (prod === "bottle") {
      var c = Math.PI * a;
      return [
        { id: "one", label: "One side", side: "front", w: q(0.3 * c), lo: 1.5, hi: q(c / 3), cx: 0, mid: true },
        { id: "two", label: "Both sides", side: "front", w: q(0.3 * c), lo: 1.5, hi: q(c / 3), cx: -c / 4, mid: true, twin: c / 4 },
        { id: "wrap", label: "All the way around", side: "front", w: q(c - 0.5, 0.125), lo: c / 2, hi: c - 0.25, cx: 0, mid: true }
      ];
    }
    return [{ id: "cf", label: "Front panel", side: "front", w: Math.min(3.5, a - 0.75), lo: 2, hi: a - 0.5, cx: 0, mid: true, maxH: b - 0.4 }];
  }

  /* A preset turned into a piece's numbers for this art (ar = height / width). */
  function place(p, ar, fr) {
    var w = p.w; if (p.maxH && w * ar > p.maxH) w = q(p.maxH / ar, 0.125);
    if (fr.kind === "garment" && p.drop != null) {   /* a tall piece stops above the pocket, or the hem */
      var room = (fr.pocket && p.side === "front" ? fr.pocket - 0.5 : fr.L - 2) - (fr.ref + p.drop);
      if (w * ar > room) w = Math.max(0.5, Math.floor(room / ar * 8) / 8);
    }
    var h = w * ar, top;
    if (p.mid) top = ((fr.kind === "bottle" ? fr.H : fr.ph) - h) / 2;
    else if (p.up != null) top = fr.L - p.up - h;
    else top = fr.ref + p.drop;
    return { w: w, cx: p.cx, top: Math.round(top * 1000) / 1000 };
  }

  /* The same look on every size: the width follows the chest, to the quarter inch, inside the usual range. */
  function sizeRun(prod, w, fromA, lo, hi) {
    var P = PRODUCTS[prod];
    return P.sizes.map(function (s, i) { var v = q(w * P.a[i] / fromA); if (lo && hi) v = clamp(v, Math.min(lo, w), Math.max(hi, w)); return { size: s, w: v }; });
  }

  /* Shelf packing, in inches. items: [{w, h, …}] already multiplied out; a piece too wide is turned if that fits. */
  function pack(items, pw, ph, margin, gap, foot) {
    var aw = pw - 2 * margin, ah = ph - 2 * margin - (foot || 0), pages = [], misfits = [], cur = null, x = 0, y = 0, row = 0;
    items.map(function (it) {
      var o = { src: it, w: it.w, h: it.h, rot: false };
      if (o.w > aw && o.h <= aw && o.w <= ah) { o.w = it.h; o.h = it.w; o.rot = true; }
      return o;
    }).sort(function (m, n) { return n.h - m.h; }).forEach(function (o) {
      if (o.w > aw + 1e-6 || o.h > ah + 1e-6) { misfits.push(o.src); return; }
      if (!cur) { cur = []; pages.push(cur); x = 0; y = 0; row = 0; }
      if (x + o.w > aw + 1e-6) { x = 0; y += row + gap; row = 0; }
      if (y + o.h > ah + 1e-6) { cur = []; pages.push(cur); x = 0; y = 0; row = 0; }
      o.x = margin + x; o.y = margin + y; cur.push(o); x += o.w + gap; row = Math.max(row, o.h);
    });
    return { pages: pages, misfits: misfits };
  }

  /* How sharp a picture is at this width. */
  function dpiAt(pxWide, inWide) { return pxWide / inWide; }

  /* A PNG that knows its own size: pHYs (pixels per metre) right after IHDR, so 9 in opens as 9 in. */
  var CRC = null;
  function crc32(bytes) {
    if (!CRC) { CRC = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; } }
    var v = 0xFFFFFFFF; for (var i = 0; i < bytes.length; i++) v = CRC[(v ^ bytes[i]) & 255] ^ (v >>> 8);
    return (v ^ 0xFFFFFFFF) >>> 0;
  }
  function withDpi(png, dpi) {
    var ppm = Math.round(dpi / 0.0254), chunk = new Uint8Array(21), dv = new DataView(chunk.buffer);
    dv.setUint32(0, 9); chunk.set([112, 72, 89, 115], 4); dv.setUint32(8, ppm); dv.setUint32(12, ppm); chunk[16] = 1;
    dv.setUint32(17, crc32(chunk.subarray(4, 17)));
    var out = new Uint8Array(png.length + 21); out.set(png.subarray(0, 33), 0); out.set(chunk, 33); out.set(png.subarray(33), 54);
    return out;
  }

  function sideWord(side, cx) {
    if (Math.abs(cx) < 0.01) return "centered";
    var wearerLeft = side === "front" ? cx > 0 : cx < 0;
    return inch(Math.abs(cx)) + " toward the wearer’s " + (wearerLeft ? "left" : "right");
  }
  function dropWord(prod, side) {
    if (!GARMENT[prod]) return "from the top of the print area";
    if (side === "back") return prod === "hoodie" ? "below the hood" : "below the back collar";
    return prod === "hoodie" ? "below the hood seam" : "below the collar";
  }

  var CORE = { PRODUCTS: PRODUCTS, ARTS: ARTS, PAPERS: PAPERS, GARMENT: GARMENT, clamp: clamp, q: q, inch: inch, cm: cm, dims: dims, garment: garment, frame: frame, presets: presets, place: place, sizeRun: sizeRun, pack: pack, dpiAt: dpiAt, crc32: crc32, withDpi: withDpi, sideWord: sideWord, dropWord: dropWord };
  if (typeof module !== "undefined" && module.exports) module.exports = CORE;
  if (typeof document === "undefined") return;

  /* ====================================================================== the page */
  var $ = function (id) { return document.getElementById(id); };
  var MARK = root.CFC_MARK, KEY = "cfc-studio-1", PLASTER = "#EFEDEA", BRUISE = "#1C1A22", PINK = "#C2557F", WALL = "#A8978D";
  var COLORS = [["Black", "#17161A"], ["White", "#F6F5F2"], ["Heather grey", "#B7B6B2"], ["Navy", "#1F2A44"], ["Bone", "#E1DFDB"], ["Forest", "#24392F"]];
  var state = { prod: "tee", size: { tee: "M", crew: "L", hoodie: "L", bottle: "22 oz", cap: "One size" }, over: {}, color: { tee: "#17161A", crew: "#B7B6B2", hoodie: "#17161A", bottle: "#F6F5F2", cap: "#17161A" }, side: "front", pieces: [], sel: null, art: "line", paper: "letter", mirror: false, n: 1 };
  var imgs = {};   // key → { name, cv (trimmed canvas), w, h }
  var paths = null;

  try { var saved = JSON.parse(localStorage.getItem(KEY) || "null"); if (saved && saved.pieces) Object.keys(state).forEach(function (k) { if (saved[k] != null) state[k] = saved[k]; }); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  /* the phone's own store for added files */
  function idb(mode, fn) {
    return new Promise(function (res) {
      try {
        var r = indexedDB.open("cfc-studio", 1);
        r.onupgradeneeded = function () { r.result.createObjectStore("art"); };
        r.onerror = function () { res(null); };
        r.onsuccess = function () { var tx = r.result.transaction("art", mode), st = tx.objectStore("art"), out = fn(st); tx.oncomplete = function () { res(out && out.result); }; tx.onerror = function () { res(null); }; };
      } catch (e) { res(null); }
    });
  }

  function artOf(key) { return ARTS[key] || imgs[key] || null; }
  function ar(key) { var a = artOf(key); return a ? a.h / a.w : 0.2; }
  function fr(side, prod) { var d = dims(state, prod); return frame(prod || state.prod, d.a, d.b, side || state.side); }
  function mine() { return state.pieces.filter(function (p) { return p.prod === state.prod; }); }
  function sel() { return state.pieces.filter(function (p) { return p.id === state.sel && p.prod === state.prod; })[0] || null; }
  function lum(hex) { var n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255; return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
  function inkFor(p) { return p.ink && p.ink !== "auto" ? p.ink : (lum(state.color[p.prod]) < 0.45 ? PLASTER : BRUISE); }

  /* ---------- drawing (one routine for the stage, the card and the files) */
  function markPaths() {
    if (!paths) paths = { cycle: MARK.cycle.map(function (d) { return new Path2D(d); }), four: MARK.for.map(function (d) { return new Path2D(d); }), plate: new Path2D(MARK.plate) };
    return paths;
  }
  function drawArt(ctx, key, x, y, w, ink) {
    var a = artOf(key); if (!a) { ctx.save(); ctx.strokeStyle = PINK; ctx.lineWidth = w / 60; ctx.setLineDash([w / 20, w / 20]); ctx.strokeRect(x, y, w, w * 0.4); ctx.restore(); return; }
    if (a.im && a.box && w > a.w) { var z = a.k || 1; try { ctx.drawImage(a.im, a.box[0] / z, a.box[1] / z, a.box[2] / z, a.box[3] / z, x, y, w, w * a.h / a.w); return; } catch (e) {} }
    if (a.cv) { ctx.drawImage(a.cv, x, y, w, w * a.h / a.w); return; }
    var P = markPaths(), k = w / a.w;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.fillStyle = ink;
    P.cycle.forEach(function (p) { ctx.fill(p); });
    if (key === "stack") ctx.translate(-261.7, 112);
    P.four.forEach(function (p) { ctx.fill(p); });
    ctx.fillStyle = PINK; ctx.fill(P.plate); ctx.restore();
  }
  function drawPieces(ctx, prod, side) {
    state.pieces.forEach(function (p) { if (p.prod === prod && p.side === side) drawArt(ctx, p.art, p.cx - p.w / 2, p.top, p.w, inkFor(p)); });
  }
  /* ctx is already in inches. lw = one screen pixel in inches. */
  function drawThing(ctx, prod, side, lw, guides) {
    var f = fr(side, prod), col = state.color[prod], edge = lum(col) < 0.45 ? "rgba(239,237,234,.38)" : "rgba(28,26,34,.42)";
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    if (f.kind === "garment") {
      if (f.hood && side === "front") { ctx.fillStyle = col; ctx.fill(new Path2D(f.hood)); ctx.lineWidth = 1.4 * lw; ctx.strokeStyle = edge; ctx.stroke(new Path2D(f.hood)); }
      ctx.fillStyle = col; ctx.fill(new Path2D(f.d)); ctx.lineWidth = 1.4 * lw; ctx.strokeStyle = edge; ctx.stroke(new Path2D(f.d));
      ctx.lineWidth = lw; f.lines.forEach(function (d) { ctx.stroke(new Path2D(d)); });
      if (f.hood && side === "back") { ctx.fillStyle = col; ctx.fill(new Path2D(f.hood)); ctx.lineWidth = 1.4 * lw; ctx.stroke(new Path2D(f.hood)); }
      if (guides) { ctx.save(); ctx.setLineDash([5 * lw, 5 * lw]); ctx.lineWidth = lw; ctx.strokeStyle = edge; ctx.beginPath(); ctx.moveTo(0, f.ref); ctx.lineTo(0, f.L); ctx.stroke(); ctx.restore(); }
      drawPieces(ctx, prod, side);
    } else if (f.kind === "bottle") {
      var r = f.dia / 2, by = -(f.H + 1.8), n = function (v) { return Math.round(v * 100) / 100; };
      var body = "M" + n(-r) + " " + n(by + f.H + 0.7) + " L" + n(-r) + " " + n(by - 0.5) + " C" + n(-r) + " " + n(by - 1.5) + " -0.75 " + n(by - 1.3) + " -0.75 " + n(by - 2) + " L0.75 " + n(by - 2) + " C0.75 " + n(by - 1.3) + " " + n(r) + " " + n(by - 1.5) + " " + n(r) + " " + n(by - 0.5) + " L" + n(r) + " " + n(by + f.H + 0.7) + " Z";
      ctx.fillStyle = col; ctx.fill(new Path2D(body)); ctx.lineWidth = 1.4 * lw; ctx.strokeStyle = edge; ctx.stroke(new Path2D(body));
      ctx.fillStyle = BRUISE; ctx.fillRect(-0.85, by - 2.9, 1.7, 0.9); ctx.fillRect(-0.4, by - 3.4, 0.8, 0.5);
      /* the art as it sits on the round: the half you can see, squeezed toward the edges */
      var res = 90, half = Math.PI * r / 2, off = document.createElement("canvas"); off.width = Math.ceil(2 * half * res); off.height = Math.ceil(f.H * res);
      var o = off.getContext("2d"); var face = (sel() && sel().prod === prod ? sel() : state.pieces.filter(function (x) { return x.prod === prod; })[0] || { cx: 0 }).cx;
      o.scale(res, res); o.translate(half - face, 0); [-f.circ, 0, f.circ].forEach(function (t) { o.save(); o.translate(t, 0); drawPieces(o, prod, side); o.restore(); });
      var cols = Math.ceil(f.dia / lw);
      for (var i = 0; i < cols; i++) {
        var xs = -r + (i + 0.5) * f.dia / cols, xe = -r + (i + 1.5) * f.dia / cols, f0 = r * Math.asin(clamp((xs - 0.5 * f.dia / cols) / r, -1, 1)), f1 = r * Math.asin(clamp((xe - 0.5 * f.dia / cols) / r, -1, 1));
        var sx = (f0 + half) * res, sw = Math.max(0.5, (f1 - f0) * res);
        if (sx + sw <= off.width) ctx.drawImage(off, sx, 0, sw, off.height, -r + i * f.dia / cols, by, f.dia / cols + lw * 0.5, f.H);
      }
      ctx.fillStyle = col; ctx.fillRect(-f.circ / 2, 0, f.circ, f.H); ctx.lineWidth = 1.4 * lw; ctx.strokeRect(-f.circ / 2, 0, f.circ, f.H);
      if (guides) { ctx.save(); ctx.setLineDash([5 * lw, 5 * lw]); ctx.lineWidth = lw; ctx.beginPath(); [0, -f.circ / 6, f.circ / 6].forEach(function (x) { ctx.moveTo(x, 0); ctx.lineTo(x, f.H); }); ctx.stroke(); ctx.restore(); }
      ctx.save(); ctx.beginPath(); ctx.rect(-f.circ / 2, 0, f.circ, f.H); ctx.clip(); drawPieces(ctx, prod, side); ctx.restore();
    } else {
      var crown = "M-3.7 3.2 C-3.7 -2.6 3.7 -2.6 3.7 3.2 Q0 2.3 -3.7 3.2 Z", brim = "M-3.7 3.2 Q0 2.3 3.7 3.2 C4.1 3.7 3.5 4.5 0 4.6 C-3.5 4.5 -4.1 3.7 -3.7 3.2 Z";
      ctx.fillStyle = col; ctx.lineWidth = 1.4 * lw; ctx.strokeStyle = edge;
      [crown, brim].forEach(function (d) { ctx.fill(new Path2D(d)); ctx.stroke(new Path2D(d)); });
      ctx.lineWidth = lw; ctx.stroke(new Path2D("M0 -1.15 L0 2.6 M-0.3 -1.2 L0.3 -1.2"));
      if (guides) { ctx.save(); ctx.setLineDash([5 * lw, 5 * lw]); ctx.strokeRect(-f.pw / 2, 0, f.pw, f.ph); ctx.restore(); }
      drawPieces(ctx, prod, side);
    }
  }

  /* ---------- the stage */
  var cv = $("sStage"), wrap = $("sStageWrap"), grab = $("sGrab"), V = { k: 1, ox: 0, oy: 0 };
  function fit() {
    var f = fr(), b = f.bounds, cw = wrap.clientWidth, k = cw / (b.x1 - b.x0), maxH = Math.min(window.innerHeight * 0.62, 760);
    if ((b.y1 - b.y0) * k > maxH) k = maxH / (b.y1 - b.y0);
    var ch = Math.round((b.y1 - b.y0) * k), dpr = Math.min(window.devicePixelRatio || 1, 3);
    cv.style.height = ch + "px"; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    V = { k: k, ox: (cw - (b.x1 - b.x0) * k) / 2 - b.x0 * k, oy: -b.y0 * k, dpr: dpr, cw: cw, ch: ch };
  }
  function label(ctx, text, x, y, align) {
    ctx.save(); ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); ctx.font = "700 13px Overpass, sans-serif"; ctx.textAlign = align || "center"; ctx.textBaseline = "middle";
    var px = V.ox + x * V.k, py = V.oy + y * V.k, w = ctx.measureText(text).width + 12;
    px = clamp(px, (align === "left" ? 2 : w / 2 + 2), V.cw - (align === "left" ? w : w / 2) - 2); py = clamp(py, 12, V.ch - 12);
    ctx.fillStyle = BRUISE; ctx.fillRect(align === "left" ? px - 6 : px - w / 2, py - 11, w, 22); ctx.fillStyle = PLASTER; ctx.fillText(text, px, py + 1); ctx.restore();
  }
  function paint() {
    var ctx = cv.getContext("2d"), f = fr(), p = sel(), lw = 1 / V.k;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = WALL; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(V.dpr * V.k, 0, 0, V.dpr * V.k, V.dpr * V.ox, V.dpr * V.oy);
    drawThing(ctx, state.prod, state.side, lw, true);
    if (p && p.side === state.side) {
      var h = p.w * ar(p.art), x0 = p.cx - p.w / 2;
      ctx.strokeStyle = PINK; ctx.lineWidth = 1.5 * lw; ctx.strokeRect(x0, p.top, p.w, h);
      ctx.beginPath(); ctx.moveTo(p.cx, f.ref); ctx.lineTo(p.cx, p.top); ctx.stroke();
      if (Math.abs(p.cx) < 0.01) { ctx.save(); ctx.lineWidth = 2 * lw; ctx.beginPath(); ctx.moveTo(0, p.top + h); ctx.lineTo(0, p.top + h + 1.2); ctx.stroke(); ctx.restore(); }
      label(ctx, inch(q(p.w, 0.125)) + " wide", p.cx - 14 / V.k, p.top + h + 20 / V.k);
      if (p.top - f.ref > 0.4) label(ctx, inch(p.top - f.ref), p.cx + 6 / V.k, (f.ref + p.top) / 2, "left");
    }
    if (f.kind === "bottle") { label(ctx, "On the bottle", 0, f.bounds.y0 + 0.45); label(ctx, "Unwrapped, all the way around", 0, f.H + 0.75); }
    /* the handle the finger holds */
    if (p && p.side === state.side) {
      var hh = p.w * ar(p.art);
      grab.hidden = false; grab.style.left = (V.ox + (p.cx - p.w / 2) * V.k) + "px"; grab.style.top = (V.oy + p.top * V.k) + "px"; grab.style.width = Math.max(28, p.w * V.k) + "px"; grab.style.height = Math.max(28, hh * V.k) + "px";
    } else grab.hidden = true;
    cv.setAttribute("aria-label", describe());
  }
  function describe() {
    var d = dims(state), P = PRODUCTS[state.prod], list = mine();
    return P.name + ", " + state.size[state.prod] + ", " + state.side + ". " + (list.length ? list.map(spec).join(" ") : "Nothing on it yet.");
  }
  function spec(p) {
    var f = fr(p.side, p.prod), h = p.w * ar(p.art), a = artOf(p.art);
    return (p.label || "Piece") + ": " + (a ? a.name : "file not on this phone") + ", " + inch(q(p.w, 0.125)) + " wide by " + inch(Math.round(h * 100) / 100) + " tall, top " + inch(Math.round((p.top - f.ref) * 100) / 100) + " " + dropWord(p.prod, p.side) + ", " + sideWord(p.side, Math.round(p.cx * 100) / 100) + ".";
  }

  /* ---------- controls */
  function chips(el, items, cur, fn, cls) {
    /* the same buttons stay in place when only the picked one changes: a button swapped out under a finger loses the tap */
    var sig = JSON.stringify(items.map(function (it) { return [it[1], it[2] || ""]; })) + (cls || "");
    el._fn = fn;
    if (el._sig === sig && el.children.length === items.length) { items.forEach(function (it, i) { var b = el.children[i]; b._v = it[0]; b.setAttribute("aria-pressed", String(it[0] === cur)); }); return; }
    el.innerHTML = ""; el._sig = sig;
    items.forEach(function (it) {
      var b = document.createElement("button"); b.type = "button"; b.className = cls || "s-chip"; b.textContent = it[1]; b.setAttribute("aria-pressed", String(it[0] === cur)); b._v = it[0];
      if (it[2]) { b.style.setProperty("--sw", it[2]); b.setAttribute("aria-label", it[1]); b.textContent = ""; }
      b.addEventListener("click", function () { el._fn(b._v); }); el.appendChild(b);
    });
  }
  function render() {
    var P = PRODUCTS[state.prod], d = dims(state), p = sel(), f = fr();
    if (P.sides.indexOf(state.side) < 0) state.side = "front";
    chips($("sProd"), Object.keys(PRODUCTS).map(function (k) { return [k, PRODUCTS[k].name]; }), state.prod, function (k) { var was = state.prod; if (root.CFCStudioPage && root.CFCStudioPage.onProd && k !== was) root.CFCStudioPage.onProd(was, k); state.prod = k; state.sel = null; render(); });
    chips($("sSize"), P.sizes.map(function (s) { return [s, s]; }), state.size[state.prod], function (s) { state.size[state.prod] = s; delete state.over[state.prod]; render(); });
    chips($("sColor"), COLORS.map(function (c) { return [c[1], c[0], c[1]]; }), state.color[state.prod], function (c) { state.color[state.prod] = c; render(); }, "s-sw");
    $("sAny").value = state.color[state.prod];
    $("sSizeRow").hidden = P.sizes.length < 2;
    $("sSide").hidden = P.sides.length < 2;
    chips($("sSide"), P.sides.map(function (s) { return [s, s === "front" ? "Front" : "Back"]; }), state.side, function (s) { state.side = s; render(); });
    $("sLa").textContent = P.la; $("sLb").textContent = P.lb; $("sA").value = d.a; $("sB").value = d.b;
    $("sDimSay").textContent = GARMENT[state.prod] ? "These are typical blanks. Lay yours flat and measure, then type the two numbers." : state.prod === "bottle" ? inch(Math.round(Math.PI * d.a * 100) / 100) + " around. Measure yours: bottles differ." : "Most six-panel caps take about 4 in by 2.25 in on the front.";

    /* add */
    var arts = [["line", ARTS.line.name], ["stack", ARTS.stack.name]].concat(Object.keys(imgs).map(function (k) { return [k, imgs[k].name]; }));
    if (!artOf(state.art)) state.art = "line";
    chips($("sArt"), arts, state.art, function (k) { state.art = k; render(); });
    var ps = presets(state.prod, d.a, d.b);
    chips($("sPre"), ps.map(function (x) { return [x.id, x.label]; }), null, function (id) { add(ps.filter(function (x) { return x.id === id; })[0]); }, "s-chip s-chip--add");

    /* the picked piece */
    $("sPiece").hidden = !p; $("sNone").hidden = !!p || mine().length > 0;
    if (p) {
      var a = artOf(p.art), h = p.w * ar(p.art);
      $("sPieceH").textContent = (p.label || "Piece") + " · " + (a ? a.name : "file not on this phone");
      $("sW").value = q(p.w, 0.125); $("sD").value = Math.round((p.top - fr(p.side).ref) * 100) / 100; $("sX").value = Math.round(p.cx * 100) / 100; $("sQ").value = p.qty || 1;
      $("sDl").textContent = "Top of the art, " + dropWord(p.prod, p.side);
      $("sXl").textContent = GARMENT[p.prod] ? "Off center (+ is your right as you look at it)" : "Off center";
      $("sSay").textContent = inch(q(p.w, 0.125)) + " × " + inch(Math.round(h * 100) / 100) + " (" + cm(p.w) + " × " + cm(h) + "). " + sideWord(p.side, Math.round(p.cx * 100) / 100).replace(/^c/, "C") + ".";
      var warn = "";
      if (a && a.cv && !a.svg && !a.stand) { var dpi = dpiAt(a.w, p.w); if (dpi < 150) warn = "This file is " + a.w + " pixels wide. At " + inch(q(p.w, 0.125)) + " that is " + Math.round(dpi) + " dots an inch, and it will print soft. It stays sharp up to about " + inch(Math.floor(a.w / 150 * 4) / 4) + "."; }
      if (p.range && (p.w < p.range[0] - 0.01 || p.w > p.range[1] + 0.01)) warn += (warn ? " " : "") + "Shops usually run a " + p.label.toLowerCase() + " at " + inch(p.range[0]) + " to " + inch(p.range[1]) + ".";
      if (f.kind === "garment" && f.pocket && p.side === "front" && p.top + h > f.pocket && p.top < f.pocket) warn += (warn ? " " : "") + "It runs onto the pocket. A transfer won’t sit flat over that seam.";
      if (f.kind === "garment" && Math.abs(p.cx) + p.w / 2 > f.W / 2 - 1) warn += (warn ? " " : "") + "It is within an inch of the side seam.";
      $("sWarn").textContent = warn; $("sWarn").hidden = !warn;
      $("sInkRow").hidden = !!(a && a.cv);
      chips($("sInk"), [["auto", "Auto"], [PLASTER, "Light letters"], [BRUISE, "Dark letters"]], p.ink || "auto", function (v) { p.ink = v; render(); });
      /* the size run */
      var run = $("sRun"); run.innerHTML = "";
      $("sRunFold").hidden = !GARMENT[p.prod];
      if (GARMENT[p.prod]) sizeRun(p.prod, p.w, dims(state).a, p.range && p.range[0], p.range && p.range[1]).forEach(function (r) {
        var tr = document.createElement("tr"); if (r.size === state.size[p.prod]) tr.className = "is-on";
        tr.innerHTML = "<th scope=\"row\">" + r.size + "</th><td>" + inch(r.w) + " wide</td><td>" + inch(Math.round(r.w * ar(p.art) * 100) / 100) + " tall</td>"; run.appendChild(tr);
      });
    }
    /* every piece on this thing */
    var list = $("sList"); list.innerHTML = "";
    mine().forEach(function (x) {
      var li = document.createElement("li"), b = document.createElement("button"); b.type = "button"; b.className = "s-row"; b.setAttribute("aria-pressed", String(x.id === state.sel));
      b.innerHTML = "<b></b><span></span>"; b.firstChild.textContent = (x.label || "Piece") + (x.qty > 1 ? " × " + x.qty : ""); b.lastChild.textContent = spec(x).replace(/^[^:]+: /, "");
      b.addEventListener("click", function () { state.sel = x.id; state.side = x.side; render(); }); li.appendChild(b); list.appendChild(li);
    });
    $("sOut").hidden = mine().length === 0;
    var ep = p || mine()[0];
    if (ep && artOf(ep.art)) $("sFmtSay").textContent = "These save the " + (ep.label || "piece").toLowerCase() + (mine().length > 1 ? " (tap another piece to save that one)" : "") + ". " + (isVector(ep) ? "SVG and PDF are vector: clean at any size. PNG is 300 dots an inch at the size you set." : "This art came in as a picture, so the SVG and PDF carry the picture. For true vector, add the art as an SVG file.");
    chips($("sPaper"), Object.keys(PAPERS).map(function (k) { return [k, PAPERS[k].name]; }), state.paper, function (k) { state.paper = k; render(); });
    $("sMirror").checked = !!state.mirror;
    fit(); paint(); save();
    if (root.CFCStudioPage && root.CFCStudioPage.onChange) root.CFCStudioPage.onChange();   /* the designer side keeps a piece's layout saved */
  }
  var more = false;
  function setMore(on) { more = !!on; if ($("sMore")) $("sMore").textContent = more ? "Now tap the second spot (tap here to cancel)" : "Add a second spot"; }
  if ($("sMore")) $("sMore").addEventListener("click", function () { setMore(!more); });
  function add(pre) {
    var f = fr(pre.side), list = pre.twin ? [pre.cx, pre.twin] : [pre.cx], P = root.CFCStudioPage;
    /* in an open piece a spot moves the design there; "Add a second spot" is the way to have two */
    if (P && P.single && P.single() && !more) state.pieces = state.pieces.filter(function (x) { return !(x.art === state.art && x.prod === state.prod && x.side === pre.side); });
    more = false;
    list.forEach(function (cx) {
      var pl = place(pre, ar(state.art), f);
      state.pieces.push({ id: state.n++, prod: state.prod, side: pre.side, art: state.art, label: pre.label, range: [pre.lo, pre.hi], w: pl.w, cx: cx, top: pl.top, qty: 1, ink: "auto" });
    });
    state.sel = state.n - 1; state.side = pre.side; if ($("sMore")) $("sMore").textContent = "Add a second spot"; render();
    wrap.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  function num(id, fn) {
    var el = $(id), go = function () { var p = sel(), v = parseFloat(el.value); if (p && isFinite(v)) { fn(p, v); render(); } };
    el.addEventListener("change", go);
    [].forEach.call(document.querySelectorAll("[data-step=\"" + id + "\"]"), function (b) {
      b.addEventListener("click", function () { el.value = Math.round(((parseFloat(el.value) || 0) + parseFloat(b.dataset.by)) * 1000) / 1000; go(); });
    });
  }
  num("sW", function (p, v) { var c = p.top + p.w * ar(p.art) / 2; p.w = clamp(v, 0.5, 30); if (!GARMENT[p.prod]) p.top = c - p.w * ar(p.art) / 2; });
  num("sD", function (p, v) { p.top = fr(p.side).ref + clamp(v, -6, 40); });
  num("sX", function (p, v) { p.cx = clamp(v, -20, 20); });
  num("sQ", function (p, v) { p.qty = clamp(Math.round(v), 1, 99); });
  $("sCenter").addEventListener("click", function () { var p = sel(); if (p) { p.cx = 0; render(); } });
  $("sDel").addEventListener("click", function () { state.pieces = state.pieces.filter(function (x) { return x.id !== state.sel; }); state.sel = null; render(); });
  ["sA", "sB"].forEach(function (id, i) {
    $(id).addEventListener("change", function () { var v = parseFloat($(id).value); if (!(v > 0)) return; var o = state.over[state.prod] || (state.over[state.prod] = {}); o[i ? "b" : "a"] = clamp(v, 1, 60); render(); });
  });
  $("sAny").addEventListener("input", function () { state.color[state.prod] = $("sAny").value; render(); });
  $("sMirror").addEventListener("change", function () { state.mirror = $("sMirror").checked; save(); });

  /* drag with one finger, pinch with two, the corner to resize. The page still scrolls everywhere else. */
  var pts = {}, start = null;
  function pin(e) { return { x: e.clientX, y: e.clientY }; }
  grab.addEventListener("pointerdown", function (e) {
    var p = sel(); if (!p) return; e.preventDefault(); grab.setPointerCapture(e.pointerId); pts[e.pointerId] = pin(e);
    var ids = Object.keys(pts), corner = e.target === $("sCorner");
    start = { cx: p.cx, top: p.top, w: p.w, x: e.clientX, y: e.clientY, corner: corner, d: ids.length === 2 ? Math.hypot(pts[ids[0]].x - pts[ids[1]].x, pts[ids[0]].y - pts[ids[1]].y) : 0 };
  });
  grab.addEventListener("pointermove", function (e) {
    var p = sel(); if (!p || !start || !pts[e.pointerId]) return; pts[e.pointerId] = pin(e);
    var ids = Object.keys(pts), a = ar(p.art);
    if (ids.length === 2 && start.d) {
      var d = Math.hypot(pts[ids[0]].x - pts[ids[1]].x, pts[ids[0]].y - pts[ids[1]].y), mid = start.top + start.w * a / 2;
      p.w = clamp(q(start.w * d / start.d, 0.125), 0.5, 30); p.top = mid - p.w * a / 2;
    } else if (start.corner) {
      p.w = clamp(q(start.w + 2 * (e.clientX - start.x) / V.k, 0.125), 0.5, 30);
    } else {
      p.cx = q(start.cx + (e.clientX - start.x) / V.k, 0.125); if (Math.abs(p.cx) < 0.2) p.cx = 0;
      p.top = fr(p.side).ref + q(start.top - fr(p.side).ref + (e.clientY - start.y) / V.k, 0.125);
    }
    paint();
  });
  function up(e) { delete pts[e.pointerId]; if (!Object.keys(pts).length && start) { start = null; render(); } }
  grab.addEventListener("pointerup", up); grab.addEventListener("pointercancel", up);
  cv.addEventListener("click", function (e) {
    var r = cv.getBoundingClientRect(), x = (e.clientX - r.left - V.ox) / V.k, y = (e.clientY - r.top - V.oy) / V.k, hit = null;
    mine().forEach(function (p) { if (p.side === state.side && Math.abs(x - p.cx) <= p.w / 2 + 0.3 && y >= p.top - 0.3 && y <= p.top + p.w * ar(p.art) + 0.3) hit = p; });
    state.sel = hit ? hit.id : null; render();
  });
  window.addEventListener("resize", function () { fit(); paint(); });

  /* ---------- his own file: read here, trimmed to the art, kept on this phone */
  function trim(src) {
    var w = src.width, h = src.height, data = src.getContext("2d").getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (data[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) { src.box = [0, 0, w, h]; return src; }
    var out = document.createElement("canvas"); out.width = x1 - x0 + 1; out.height = y1 - y0 + 1; out.getContext("2d").drawImage(src, -x0, -y0); out.box = [x0, y0, out.width, out.height]; return out;
  }
  function readArt(blob, name, key) {
    return new Promise(function (res) {
      var url = URL.createObjectURL(blob), im = new Image();
      im.onload = function () {
        var w = im.naturalWidth || 1200, h = im.naturalHeight || 1200, vec = /svg/.test(blob.type), k = vec ? 3000 / w : Math.min(1, 4096 / Math.max(w, h));
        var c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        var t = trim(c); imgs[key] = { name: name, cv: t, w: t.width, h: t.height, box: t.box, full: [c.width, c.height], nat: [w, h], k: k }; if (vec) imgs[key].im = im;
        if (vec && blob.text) blob.text().then(function (txt) { imgs[key].svg = txt; res(key); }, function () { res(key); }); else res(key);
      };
      im.onerror = function () { URL.revokeObjectURL(url); res(null); };
      im.src = url;
    });
  }
  $("sFile").addEventListener("change", function () {
    var file = $("sFile").files[0]; if (!file) return;
    var key = "f" + Date.now(), name = file.name.replace(/\.[a-z0-9]+$/i, "").slice(0, 40);
    readArt(file, name, key).then(function (k) {
      $("sFileSay").hidden = !!k; if (!k) { $("sFileSay").textContent = "That file wouldn’t open. A PNG with a see-through background works best."; return; }
      idb("readwrite", function (st) { st.put({ name: name, blob: file }, key); });
      state.art = key; render();
    });
    $("sFile").value = "";
  });

  /* ---------- the files */
  function pieceCanvas(p, dpi, mirror, rot) {
    var a = ar(p.art), w = Math.max(1, Math.round(p.w * dpi)), h = Math.max(1, Math.round(p.w * a * dpi)), c = document.createElement("canvas"); c.width = w; c.height = h;
    var x = c.getContext("2d"); if (mirror) { x.translate(w, 0); x.scale(-1, 1); } drawArt(x, p.art, 0, 0, w, inkFor(p));
    if (!rot) return c;
    var r = document.createElement("canvas"); r.width = h; r.height = w; var y = r.getContext("2d"); y.translate(h, 0); y.rotate(Math.PI / 2); y.drawImage(c, 0, 0); return r;
  }
  function bestDpi(p) { var a = ar(p.art), d = 300; while (d > 72 && p.w * d * p.w * a * d > 15e6) d -= 25; return d; }
  function pngBlob(c, dpi) {
    return new Promise(function (res) { c.toBlob(function (b) { b.arrayBuffer().then(function (buf) { res(new Blob([withDpi(new Uint8Array(buf), dpi)], { type: "image/png" })); }); }, "image/png"); });
  }
  function hand(blob, name, say) {
    var file = null; try { file = new File([blob], name, { type: blob.type }); } catch (e) {}
    if (file && navigator.canShare && navigator.canShare({ files: [file] }) && /Mobi|Android|iPhone|iPad/.test(navigator.userAgent)) { navigator.share({ files: [file] }).catch(function (e) { if (!e || e.name !== "AbortError") down(); }); return; }
    down();
    function down() {
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    if (say) $("sOutSay").textContent = say;
    }
  }
  /* The piece as an SVG at its real size. The mark and an SVG he added stay shapes; a photo or PNG rides inside as a picture. */
  function isVector(p) { var a = artOf(p.art); return !!a && (!a.cv || !!a.svg); }
  function pieceSvg(p, mirror) {
    var a = artOf(p.art), NS = "http://www.w3.org/2000/svg", wIn = q(p.w, 0.125), hIn = Math.round(wIn * a.h / a.w * 1000) / 1000, vb, inner;
    if (!a.cv) {
      var ink = inkFor(p), path = function (d, f) { return '<path fill="' + f + '" d="' + d + '"/>'; }, down = p.art === "stack" ? ' transform="translate(-261.7 112)"' : "";
      vb = [0, 0, a.w, a.h];
      inner = MARK.cycle.map(function (d) { return path(d, ink); }).join("") + "<g" + down + ">" + MARK.for.map(function (d) { return path(d, ink); }).join("") + path(MARK.plate, PINK) + "</g>";
    } else if (a.svg) {
      var doc = new DOMParser().parseFromString(a.svg, "image/svg+xml"), root = doc.documentElement;
      if (!root.getAttribute("viewBox")) root.setAttribute("viewBox", "0 0 " + ((a.nat && a.nat[0]) || parseFloat(root.getAttribute("width")) || a.full[0]) + " " + ((a.nat && a.nat[1]) || parseFloat(root.getAttribute("height")) || a.full[1]));
      root.setAttribute("x", 0); root.setAttribute("y", 0); root.setAttribute("width", a.full[0]); root.setAttribute("height", a.full[1]);
      [].forEach.call(root.querySelectorAll("script, foreignObject"), function (n) { n.parentNode.removeChild(n); });
      vb = a.box; inner = new XMLSerializer().serializeToString(root);
    } else {
      vb = [0, 0, a.w, a.h]; inner = '<image width="' + a.w + '" height="' + a.h + '" href="' + a.cv.toDataURL("image/png") + '"/>';
    }
    if (mirror) inner = '<g transform="translate(' + (2 * vb[0] + vb[2]) + ' 0) scale(-1 1)">' + inner + "</g>";
    return { text: '<svg xmlns="' + NS + '" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + wIn + 'in" height="' + hIn + 'in" viewBox="' + vb.join(" ") + '">' + inner + "</svg>", w: wIn, h: hIn };
  }
  function fileName(p, ext) { return "cfc-" + slug(p.label) + "-" + slug((artOf(p.art) || {}).name || "art") + "-" + String(q(p.w, 0.125)).replace(".", "_") + "in" + (state.mirror ? "-mirrored" : "") + "." + ext; }
  $("sArtSvg").addEventListener("click", function () {
    var p = sel() || mine()[0]; if (!p || !artOf(p.art)) return; var s = pieceSvg(p, state.mirror);
    hand(new Blob([s.text], { type: "image/svg+xml" }), fileName(p, "svg"), "Saved the " + p.label.toLowerCase() + " as an SVG, " + inch(s.w) + " wide." + (isVector(p) ? "" : " This art is a picture, so the SVG carries the picture, not shapes."));
  });
  var libs = null;
  function pdfLibs() {
    return libs || (libs = ["jspdf.umd.min.js", "svg2pdf.umd.min.js"].reduce(function (chain, f) {
      return chain.then(function () { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = "/offbike/studio/vendor/" + f; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); });
    }, Promise.resolve()));
  }
  /* one piece's SVG (pieceSvg) as a PDF page of the same inches */
  function pdfBlob(s) {
    return pdfLibs().then(function () {
      var holder = document.createElement("div"); holder.style.cssText = "position:absolute;left:-9999px;top:0;width:10px;height:10px;overflow:hidden"; holder.innerHTML = s.text; document.body.appendChild(holder);
      var doc = new root.jspdf.jsPDF({ unit: "in", format: [s.w, s.h], orientation: s.w > s.h ? "landscape" : "portrait", compress: true });
      return doc.svg(holder.firstChild, { x: 0, y: 0, width: s.w, height: s.h }).then(function () { holder.remove(); return doc.output("blob"); });
    });
  }
  $("sArtPdf").addEventListener("click", function () {
    var p = sel() || mine()[0]; if (!p || !artOf(p.art)) return; var s = pieceSvg(p, state.mirror);
    $("sOutSay").textContent = "Making the PDF…";
    pdfBlob(s).then(function (blob) {
      hand(blob, fileName(p, "pdf"), "Saved the " + p.label.toLowerCase() + " as a PDF, " + inch(s.w) + " wide." + (isVector(p) ? "" : " This art is a picture, so the PDF carries the picture, not shapes."));
    }).catch(function () { $("sOutSay").textContent = "The PDF didn’t come out. The SVG has the same shapes; send that one."; });
  });
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  $("sArtPng").addEventListener("click", function () {
    var p = sel() || mine()[0]; if (!p) return; var dpi = bestDpi(p);
    pngBlob(pieceCanvas(p, dpi, state.mirror, false), dpi).then(function (b) {
      hand(b, "cfc-" + slug(p.label) + "-" + String(q(p.w, 0.125)).replace(".", "_") + "in-" + dpi + "dpi" + (state.mirror ? "-mirrored" : "") + ".png", "Saved the " + p.label.toLowerCase() + " at " + inch(q(p.w, 0.125)) + " wide, " + dpi + " dots an inch.");
    });
  });

  /* the placement card: the picture and every number, to keep beside the press */
  $("sCard").addEventListener("click", function () {
    var W = 1080, H = 1350, c = document.createElement("canvas"), x = c.getContext("2d"), P = PRODUCTS[state.prod], d = dims(state), list = mine();
    c.width = W; c.height = H; x.fillStyle = BRUISE; x.fillRect(0, 0, W, H);
    var sides = P.sides.filter(function (s) { return s === "front" || list.some(function (p) { return p.side === s; }); }), boxW = W / sides.length, top = 110, boxH = 700;
    x.fillStyle = WALL; x.fillRect(0, top, W, boxH);
    sides.forEach(function (s, i) {
      var f = fr(s), b = f.bounds, k = Math.min((boxW - 40) / (b.x1 - b.x0), (boxH - 40) / (b.y1 - b.y0));
      x.save(); x.beginPath(); x.rect(i * boxW, top, boxW, boxH); x.clip();
      x.translate(i * boxW + boxW / 2 - (b.x0 + b.x1) / 2 * k, top + boxH / 2 - (b.y0 + b.y1) / 2 * k); x.scale(k, k); drawThing(x, state.prod, s, 1 / k, false); x.restore();
    });
    x.save(); x.translate(60, 40); drawArt(x, "line", 0, 0, 200, PLASTER); x.restore();
    x.fillStyle = PLASTER; x.textBaseline = "alphabetic"; x.textAlign = "right"; x.font = "700 24px Overpass, sans-serif"; x.fillText("Placement card", W - 60, 72);
    x.textAlign = "left"; x.font = "800 40px Overpass, sans-serif";
    x.fillText(P.name + (P.sizes.length > 1 ? " · " + state.size[state.prod] : ""), 60, top + boxH + 70);
    x.font = "400 24px Overpass, sans-serif"; x.fillStyle = "#B9B5B0";
    x.fillText(GARMENT[state.prod] ? inch(d.a) + " across the chest, laid flat · " + inch(d.b) + " long" : state.prod === "bottle" ? inch(d.a) + " across · " + inch(Math.round(Math.PI * d.a * 100) / 100) + " around" : "Front panel " + inch(d.a) + " × " + inch(d.b), 60, top + boxH + 108);
    var y = top + boxH + 170, lh = Math.min(96, (H - y - 30) / Math.max(1, list.length));
    list.forEach(function (p) {
      var t = spec(p), i = t.indexOf(": "), rest = t.slice(i + 2), words = rest.split(" "), line = "", ly = y + 34;
      x.fillStyle = PLASTER; x.font = "800 26px Overpass, sans-serif"; x.fillText(t.slice(0, i) + (p.qty > 1 ? " × " + p.qty : ""), 60, y);
      x.fillStyle = "#D9D6D1"; x.font = "400 22px Overpass, sans-serif";
      words.forEach(function (w) { if (x.measureText(line + w).width > W - 120) { x.fillText(line, 60, ly); ly += 28; line = ""; } line += w + " "; }); x.fillText(line, 60, ly);
      y += lh;
    });
    c.toBlob(function (b) { hand(b, "cfc-placement-" + slug(P.name) + "-" + slug(state.size[state.prod]) + ".png", "Saved the placement card."); }, "image/png");
  });

  /* the print sheet: every piece at true size on paper, for iron-on paper or a cut guide */
  var sheets = $("sSheets");
  function scaleSheets() { var pp = PAPERS[state.paper], k = Math.min(1, sheets.clientWidth / (pp.w * 96)); sheets.style.setProperty("--k", k); [].forEach.call(sheets.children, function (s) { s.parentNode && (s.style.marginBottom = (-(1 - k) * pp.h * 96 + 12) + "px"); }); }
  $("sBuild").addEventListener("click", function () {
    var pp = PAPERS[state.paper], items = [];
    mine().forEach(function (p) { for (var i = 0; i < (p.qty || 1); i++) items.push({ p: p, w: p.w, h: p.w * ar(p.art) }); });
    var res = pack(items, pp.w, pp.h, 0.4, 0.3, 0.7), jobs = [];
    sheets.innerHTML = ""; $("sPage").textContent = "@page{size:" + pp.w + "in " + pp.h + "in;margin:0}";
    res.pages.forEach(function (pg, n) {
      var s = document.createElement("div"); s.className = "s-sheet"; s.style.width = pp.w + "in"; s.style.height = pp.h + "in";
      pg.forEach(function (o) {
        var im = document.createElement("img"), dpi = Math.min(300, bestDpi(o.src.p)); im.alt = o.src.p.label + ", " + inch(q(o.src.p.w, 0.125)) + " wide";
        im.style.cssText = "left:" + o.x + "in;top:" + o.y + "in;width:" + o.w + "in;height:" + o.h + "in";
        jobs.push(new Promise(function (ok) { pieceCanvas(o.src.p, dpi, state.mirror, o.rot).toBlob(function (b) { im.onload = ok; im.src = URL.createObjectURL(b); }, "image/png"); }));
        s.appendChild(im);
      });
      var foot = document.createElement("div"); foot.className = "s-foot";
      foot.innerHTML = "<i></i><span>This square is 1 inch. Measure it before you press. Sheet " + (n + 1) + " of " + res.pages.length + (state.mirror ? " · mirrored" : "") + " · cycleforchange.org</span>";
      s.appendChild(foot); sheets.appendChild(s);
    });
    var say = res.pages.length ? res.pages.length + (res.pages.length === 1 ? " sheet." : " sheets.") + " Print at 100%, never “fit to page”." : "";
    if (res.misfits.length) say += " " + res.misfits.map(function (m) { return m.p.label; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(" and ") + (res.misfits.length > 1 ? " are" : " is") + " too big for this paper. Pick a bigger paper, or order it printed as a transfer with the file above.";
    $("sSheetSay").textContent = say; $("sPrint").hidden = !res.pages.length;
    scaleSheets(); Promise.all(jobs).then(function () { sheets.scrollIntoView({ block: "nearest", behavior: "smooth" }); });
  });
  $("sPrint").addEventListener("click", function () { window.print(); });
  window.addEventListener("resize", scaleSheets);

  /* ---------- start: bring back the files this phone kept, then draw */
  function boot() {
    var keys = []; state.pieces.forEach(function (p) { if (!ARTS[p.art] && keys.indexOf(p.art) < 0) keys.push(p.art); });
    idb("readonly", function (st) { return st.getAllKeys(); }).then(function (all) {
      return Promise.all((all || []).map(function (k) {
        return idb("readonly", function (st) { return st.get(k); }).then(function (rec) { return rec && rec.blob ? readArt(rec.blob, rec.name, k) : null; });
      }));
    }).then(function () { render(); });
    render();
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(boot);
  root.CFCStudio = CORE;
  /* the designer side (designer.js) works through these; this file still sends nothing anywhere */
  root.CFCStudioPage = { noMore: function () { setMore(false); }, fr: fr, state: state, imgs: imgs, readArt: readArt, render: render, sel: sel, mine: mine, artOf: artOf, dims: function () { return dims(state); }, spec: spec, pieceSvg: pieceSvg, pieceCanvas: pieceCanvas, bestDpi: bestDpi, pngBlob: pngBlob, pdfBlob: pdfBlob, isVector: isVector, hand: hand, slug: slug, inkFor: inkFor };
})(typeof window !== "undefined" ? window : globalThis);
