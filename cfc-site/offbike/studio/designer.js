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

  /* one color of a design changed for another, wherever a fill, a stroke or a stop names it */
  function recolor(text, from, to) {
    from = hex(from); if (!from || !/^#[0-9a-fA-F]{6}$/.test(to)) return String(text || "");
    return String(text || "").replace(/((?:fill|stroke|stop-color)\s*(?:=\s*["']|:)\s*)([^"';}]+)/gi, function (all, head, val) { return hex(val) === from ? head + to.toUpperCase() : all; });
  }

  /* ---- the design cut out of a vote-page picture (a photo of the garment on a plain wall), so a piece with no drawn
     design yet still opens on its shirt at about the right size. d = RGBA bytes, w × h. Returns null when it can't
     tell the design from the garment (a bone tee on a bone wall, ink the garment's own color): then nothing is shown,
     which is better than a wrong cut. It is a stand-in for sizing and placing, never a print file. */
  function cutout(d, w, h) {
    var n = w * h, i, x, y, k;
    var px = function (j) { return [d[j * 4], d[j * 4 + 1], d[j * 4 + 2]]; };
    var dist = function (a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]) + (a[2] - b[2]) * (a[2] - b[2])); };
    var med = function (list) { list.sort(function (a, b) { return a - b; }); return list[list.length >> 1] || 0; };
    /* the wall: the middle color of the picture's edge */
    var er = [], eg = [], eb = [];
    for (x = 0; x < w; x += 2) [x, (h - 1) * w + x].forEach(function (j) { er.push(d[j * 4]); eg.push(d[j * 4 + 1]); eb.push(d[j * 4 + 2]); });
    for (y = 0; y < h; y += 2) [y * w, y * w + w - 1].forEach(function (j) { er.push(d[j * 4]); eg.push(d[j * 4 + 1]); eb.push(d[j * 4 + 2]); });
    var wall = [med(er), med(eg), med(eb)];
    /* everything the wall reaches from the edge is outside; the rest is the garment and what is printed on it */
    var out = new Uint8Array(n), stack = [];
    var push = function (j) { if (!out[j] && dist(px(j), wall) < 34) { out[j] = 1; stack.push(j); } };
    for (x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
    for (y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    while (stack.length) { i = stack.pop(); x = i % w; if (x > 0) push(i - 1); if (x < w - 1) push(i + 1); if (i >= w) push(i - w); if (i < n - w) push(i + w); }
    /* the garment is the piece of "inside" that holds the middle of the picture */
    var body = new Uint8Array(n), mid = (h >> 1) * w + (w >> 1), gx0 = w, gx1 = -1, gy0 = h, gy1 = -1, area = 0;
    if (out[mid]) return (cutout.why = "middle is wall", null);
    stack = [mid]; body[mid] = 1;
    var grow = function (j) { if (!out[j] && !body[j]) { body[j] = 1; stack.push(j); } };
    while (stack.length) {
      i = stack.pop(); x = i % w; y = (i / w) | 0; area++; if (x < gx0) gx0 = x; if (x > gx1) gx1 = x; if (y < gy0) gy0 = y; if (y > gy1) gy1 = y;
      if (x > 0) grow(i - 1); if (x < w - 1) grow(i + 1); if (i >= w) grow(i - w); if (i < n - w) grow(i + w);
    }
    var gw = gx1 - gx0 + 1, gh = gy1 - gy0 + 1; if (area < n * 0.12 || gw < w * 0.3 || gh < h * 0.3) return (cutout.why = "garment small " + (area / n).toFixed(2), null);
    /* the body's width at the hem (the lowest row that is mostly body), and the top of the collar, for the scale */
    var cxm = (gx0 + gx1) >> 1, hy, hx0 = cxm, hx1 = cxm, run = function (yy) { hx0 = hx1 = cxm; if (!body[yy * w + cxm]) return 0; while (hx0 > 0 && body[yy * w + hx0 - 1]) hx0--; while (hx1 < w - 1 && body[yy * w + hx1 + 1]) hx1++; return hx1 - hx0 + 1; };
    for (hy = gy0 + Math.round(gh * 0.955); hy > gy0 + gh * 0.6; hy -= 2) if (run(hy) >= gw * 0.35) break;
    var bodyW = hx1 - hx0 + 1, center = (hx0 + hx1) / 2, top = gy0; if (bodyW < gw * 0.35) return (cutout.why = "hem", null);
    for (y = gy0; y < gy1; y++) if (body[y * w + Math.round(center)]) { top = y; break; }
    /* where a design can be: the chest and belly, not the sleeves, collar or hem */
    var ax0 = Math.round(center - bodyW * 0.44), ax1 = Math.round(center + bodyW * 0.44), ay0 = top + Math.round(bodyW * 0.13), ay1 = Math.min(hy - Math.round(gh * 0.03), gy0 + Math.round(gh * 0.9));
    /* the garment's own color: the most common one outside that box (sleeves, shoulders, hem), where nothing is printed */
    var bins = {}, best = null, bestN = 0, edge = function (j) { var xx = j % w, yy = (j / w) | 0; return body[j] && (xx < ax0 || xx > ax1 || yy < ay0 || yy > ay1); };
    for (i = 0; i < n; i += 2) if (edge(i)) { k = (d[i * 4] >> 4) << 8 | (d[i * 4 + 1] >> 4) << 4 | (d[i * 4 + 2] >> 4); bins[k] = (bins[k] || 0) + 1; if (bins[k] > bestN) { bestN = bins[k]; best = k; } }
    if (best == null) return (cutout.why = "no cloth", null);
    var seed = [((best >> 8) & 15) * 16 + 8, ((best >> 4) & 15) * 16 + 8, (best & 15) * 16 + 8], sr = 0, sg = 0, sb = 0, sn = 0;
    for (i = 0; i < n; i += 2) if (edge(i) && dist(px(i), seed) < 40) { sr += d[i * 4]; sg += d[i * 4 + 1]; sb += d[i * 4 + 2]; sn++; }
    var cloth = [sr / sn, sg / sn, sb / sn];
    /* cloth in shade or in light is still cloth: a pixel is weighed after its brightness is brought to the cloth's */
    var off = function (j) {
      var p = px(j), pp = p[0] * p[0] + p[1] * p[1] + p[2] * p[2] || 1, s = Math.max(0.62, Math.min(1.7, (p[0] * cloth[0] + p[1] * cloth[1] + p[2] * cloth[2]) / pp));
      return dist([p[0] * s, p[1] * s, p[2] * s], cloth);
    };
    var T = 46, ink = new Uint8Array(n), rows = new Uint16Array(h), cols = new Uint16Array(w);
    for (y = ay0; y <= ay1; y++) for (x = Math.max(0, ax0); x <= Math.min(w - 1, ax1); x++) { i = y * w + x; if (body[i] && off(i) > T) ink[i] = 1; }
    for (y = ay0 + 1; y < ay1; y++) for (x = Math.max(1, ax0); x < Math.min(w - 1, ax1); x++) {   /* a lone speck is a fold, not ink */
      i = y * w + x; if (!ink[i]) continue;
      k = ink[i - 1] + ink[i + 1] + ink[i - w] + ink[i + w] + ink[i - w - 1] + ink[i - w + 1] + ink[i + w - 1] + ink[i + w + 1];
      if (k >= 4) { rows[y]++; cols[x]++; }
    }
    /* keep the biggest block of rows: a small label by the hem is its own piece */
    var need = Math.max(2, Math.round(bodyW * 0.012)), gap = Math.round(gh * 0.07), bands = [], cur = null, last = -999;
    for (y = ay0; y <= ay1; y++) if (rows[y] >= need) { if (!cur || y - last > gap) { cur = { y0: y, y1: y, n: 0 }; bands.push(cur); } cur.y1 = y; cur.n += rows[y]; last = y; }
    if (!bands.length) return (cutout.why = "no ink", null);
    bands.sort(function (a, b) { return b.n - a.n; }); var more = bands.length > 1 && bands[1].n > bands[0].n * 0.02; var by0 = bands[0].y0, by1 = bands[0].y1, bx0 = w, bx1 = -1;
    for (x = 0; x < w; x++) cols[x] = 0;
    for (y = by0; y <= by1; y++) for (x = Math.max(1, ax0); x < Math.min(w - 1, ax1); x++) if (ink[y * w + x]) cols[x]++;
    var needC = Math.max(2, Math.round((by1 - by0 + 1) * 0.02));
    for (x = 0; x < w; x++) if (cols[x] >= needC) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; }
    if (bx1 < 0) return (cutout.why = "no ink cols", null);
    /* a sleeve's shadow at the edge of the chest is not the design: a thin run of columns that stands well apart from the
       rest and holds next to none of the ink comes off, from the outside in (Dec 22, 2026: it was doubling the width) */
    var runs = [], rc = null, tot = 0, far = Math.max(3, Math.round(bodyW * 0.06));
    for (x = bx0; x <= bx1; x++) { if (cols[x] >= needC) { if (!rc || x - rc.x1 > far) { rc = { x0: x, x1: x, n: 0 }; runs.push(rc); } rc.x1 = x; rc.n += cols[x]; tot += cols[x]; } }
    while (runs.length > 1 && runs[0].n < tot * 0.035 && runs[0].x1 - runs[0].x0 < bodyW * 0.06) { tot -= runs[0].n; runs.shift(); }
    while (runs.length > 1 && runs[runs.length - 1].n < tot * 0.035 && runs[runs.length - 1].x1 - runs[runs.length - 1].x0 < bodyW * 0.06) { tot -= runs[runs.length - 1].n; runs.pop(); }
    /* a run that sits on the very edge of the chest box is where a sleeve meets the body: it goes when the design proper is elsewhere */
    var edgeW = Math.max(2, Math.round(bodyW * 0.025)), lo = Math.max(1, ax0), hi = Math.min(w - 2, ax1);
    while (runs.length > 1 && runs[0].x0 <= lo + edgeW && runs[0].n < tot * 0.12 && runs[0].x1 - runs[0].x0 < bodyW * 0.14) { tot -= runs[0].n; runs.shift(); }
    while (runs.length > 1 && runs[runs.length - 1].x1 >= hi - edgeW && runs[runs.length - 1].n < tot * 0.12 && runs[runs.length - 1].x1 - runs[runs.length - 1].x0 < bodyW * 0.14) { tot -= runs[runs.length - 1].n; runs.pop(); }
    bx0 = runs[0].x0; bx1 = runs[runs.length - 1].x1;
    /* specks spread thin along an edge: when the outer 2% of the ink is strung out over a tenth of the chest, it is shade, not design */
    var T2 = 0, acc = 0, xl = bx0, xr = bx1; for (x = bx0; x <= bx1; x++) T2 += cols[x];
    for (x = bx0, acc = 0; x <= bx1; x++) { acc += cols[x]; if (acc >= T2 * 0.02) { xl = x; break; } }
    for (x = bx1, acc = 0; x >= bx0; x--) { acc += cols[x]; if (acc >= T2 * 0.02) { xr = x; break; } }
    if (xl - bx0 > bodyW * 0.1) bx0 = xl; if (bx1 - xr > bodyW * 0.1) bx1 = xr;
    var bw = bx1 - bx0 + 1, bh = by1 - by0 + 1, share = bw * bh / (bodyW * gh), fill = 0;
    for (y = by0; y <= by1; y++) for (x = bx0; x <= bx1; x++) fill += ink[y * w + x];
    if (fill < bw * bh * 0.06) return (cutout.why = "specks " + (fill / (bw * bh)).toFixed(2), null);   /* folds and shade, not a design */
    if (bw < bodyW * 0.06 || bh < 6 || share > 0.85) return (cutout.why = "share " + share.toFixed(2) + " bw " + (bw / bodyW).toFixed(2) + " gw " + (gw / w).toFixed(2), null);
    /* the cut itself: cloth goes clear, with a soft edge */
    var rgba = new Uint8ClampedArray(bw * bh * 4), o, v;
    for (y = 0; y < bh; y++) for (x = 0; x < bw; x++) {
      i = (by0 + y) * w + bx0 + x; o = (y * bw + x) * 4; v = body[i] ? off(i) : 0;
      rgba[o] = d[i * 4]; rgba[o + 1] = d[i * 4 + 1]; rgba[o + 2] = d[i * 4 + 2]; rgba[o + 3] = v <= T * 0.7 ? 0 : v >= T * 1.25 ? 255 : Math.round(255 * (v - T * 0.7) / (T * 0.55));
    }
    var two = function (v) { return ("0" + Math.round(v).toString(16)).slice(-2); };
    return { w: bw, h: bh, rgba: rgba, more: more, cloth: ("#" + two(cloth[0]) + two(cloth[1]) + two(cloth[2])).toUpperCase(),
      wide: bw / bodyW, off: ((bx0 + bx1) / 2 - center) / bodyW, drop: Math.max(0, (by0 - top) / bodyW - 0.1) };
  }

  /* ---- "Make the file" (Dec 22, 2026; Robert: "push a button and it creates the file we use so that we can start to
     edit it"). A cut-out design (RGBA, clear where the cloth was) drawn as flat shapes: its few colors found, each one's
     outline followed and smoothed, one path a color. It is a start to edit, never a finished print file, and it says so.
     A picture that isn't flat color (a photo, a texture, more colors than six) can't be drawn this way: `tricky` says
     why, and the piece asks for a clean redraw instead. */
  function trace(d, w, h, cloth) {
    var n = w * h, i, j, x, y, k, ink = new Uint8Array(n), count = 0;
    for (i = 0; i < n; i++) if (d[i * 4 + 3] >= 128) { ink[i] = 1; count++; }
    if (count < 60) return { ok: false, why: "nothing" };
    /* the colors, read from ink that has ink all round it (an edge pixel is half cloth) */
    var core = [], step = Math.max(1, Math.round(count / 40000));
    for (y = 1, k = 0; y < h - 1; y++) for (x = 1; x < w - 1; x++) { i = y * w + x; if (ink[i] && ink[i - 1] && ink[i + 1] && ink[i - w] && ink[i + w] && (k++ % step === 0)) core.push(i); }
    if (core.length < 30) { core = []; for (i = 0; i < n; i++) if (ink[i]) core.push(i); }
    var d2 = function (p, c) { var a = d[p * 4] - c[0], b = d[p * 4 + 1] - c[1], e = d[p * 4 + 2] - c[2]; return a * a + b * b + e * e; };
    var pal = [[d[core[0] * 4], d[core[0] * 4 + 1], d[core[0] * 4 + 2]]], own = new Uint8Array(core.length), err = 0, round, MAXC = 6;
    var settle = function () {
      for (round = 0; round < 8; round++) {
        var sum = pal.map(function () { return [0, 0, 0, 0]; }); err = 0;
        for (j = 0; j < core.length; j++) { var best = 0, bd = 1e9; for (k = 0; k < pal.length; k++) { var q = d2(core[j], pal[k]); if (q < bd) { bd = q; best = k; } } own[j] = best; err += Math.sqrt(bd); var s = sum[best], p = core[j] * 4; s[0] += d[p]; s[1] += d[p + 1]; s[2] += d[p + 2]; s[3]++; }
        pal = pal.map(function (c, q) { var s = sum[q]; return s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3], s[3]] : [c[0], c[1], c[2], 0]; });
        err /= core.length;
      }
    };
    settle();
    while (err > 13 && pal.length < MAXC) {   /* one more color, started at the ink the colors so far fit worst */
      var far = 0, fd = -1; for (j = 0; j < core.length; j += 3) { var q2 = d2(core[j], pal[own[j]]); if (q2 > fd) { fd = q2; far = core[j]; } }
      pal.push([d[far * 4], d[far * 4 + 1], d[far * 4 + 2]]); settle();
    }
    /* a color with almost no ink, or one a hair from another, folds into its nearest */
    var keep = pal.filter(function (c) { return c[3] >= core.length * 0.012; });
    if (!keep.length) keep = pal.slice(0, 1);
    var shade = null, cl = /^#[0-9a-fA-F]{6}$/.test(cloth || "") ? [parseInt(cloth.slice(1, 3), 16), parseInt(cloth.slice(3, 5), 16), parseInt(cloth.slice(5, 7), 16)] : null;
    var gap = function (a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]) + (a[2] - b[2]) * (a[2] - b[2])); };
    var same = function (m, c) {
      if (gap(m, c) < 30) return true;
      /* the same ink in shade or in light */
      var s = (m[0] * c[0] + m[1] * c[1] + m[2] * c[2]) / (c[0] * c[0] + c[1] * c[1] + c[2] * c[2] || 1);
      if (s > 0.66 && s < 1.5 && gap(m, [c[0] * s, c[1] * s, c[2] * s]) < 20) return true;
      /* ink and cloth mixed along an edge */
      if (cl) for (var t = 0.2; t <= 0.8; t += 0.1) if (gap(c, [m[0] * (1 - t) + cl[0] * t, m[1] * (1 - t) + cl[1] * t, m[2] * (1 - t) + cl[2] * t]) < 24) return true;
      return false;
    };
    /* cloth in deep shade (a fold, the shadow under a sleeve) is still cloth, not ink */
    if (cl) { var real = keep.filter(function (c) { var s = (c[0] * cl[0] + c[1] * cl[1] + c[2] * cl[2]) / (cl[0] * cl[0] + cl[1] * cl[1] + cl[2] * cl[2] || 1); return !(s > 0.36 && s < 1.3 && gap(c, [cl[0] * s, cl[1] * s, cl[2] * s]) < 26); }); var shade = keep.filter(function (c) { return real.indexOf(c) < 0; }); if (real.length) keep = real; else shade = []; }
    var merged = [], fold = [];
    keep.sort(function (a, b) { return b[3] - a[3]; }).forEach(function (c) { var at = -1; merged.forEach(function (m, q) { if (at < 0 && same(m, c)) at = q; }); if (at < 0) { merged.push(c); fold.push([c]); } else fold[at].push(c); });
    pal = merged;
    var flat = [], to = []; fold.forEach(function (g, q) { g.forEach(function (c) { flat.push(c); to.push(q); }); });
    (shade || []).forEach(function (c) { flat.push(c); to.push(-1); });
    var lab = new Uint8Array(n);
    for (i = 0; i < n; i++) if (ink[i]) { var b2 = 0, b3 = 1e9; for (k = 0; k < flat.length; k++) { var q3 = d2(i, flat[k]); if (q3 < b3) { b3 = q3; b2 = to[k]; } } lab[i] = b2 + 1; }
    /* each color's outline: its ink softened a little, then the line where it crosses half */
    var W = w + 4, H = h + 4, two = function (v) { return ("0" + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); };
    var layers = [], nodes = 0, loopsAll = 0, specks = 0, r2 = function (v) { return Math.round(v * 100) / 100; };
    for (k = 0; k < pal.length; k++) {
      var f = new Float32Array(W * H), g = new Float32Array(W * H);
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (lab[y * w + x] === k + 1) f[(y + 2) * W + x + 2] = d[(y * w + x) * 4 + 3] / 255;
      for (y = 0; y < H; y++) for (x = 1; x < W - 1; x++) g[y * W + x] = (f[y * W + x - 1] + 2 * f[y * W + x] + f[y * W + x + 1]) / 4;
      for (y = 1; y < H - 1; y++) for (x = 0; x < W; x++) f[y * W + x] = (g[(y - 1) * W + x] + 2 * g[y * W + x] + g[(y + 1) * W + x]) / 4;
      var loops = follow(f, W, H, 0.48), paths = [];
      loops.forEach(function (lp) {
        var a = 0; for (j = 0; j < lp.length; j++) { var p0 = lp[j], p1 = lp[(j + 1) % lp.length]; a += p0[0] * p1[1] - p1[0] * p0[1]; }
        if (Math.abs(a) / 2 < 6) { specks++; return; }
        var s = thin(lp, 0.32); if (s.length < 3) return;
        nodes += s.length; loopsAll++; paths.push(curve(s, r2));
      });
      if (paths.length) layers.push({ color: "#" + (two(pal[k][0]) + two(pal[k][1]) + two(pal[k][2])).toUpperCase(), d: paths.join("") });
    }
    if (!layers.length) return { ok: false, why: "nothing" };
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '">' +
      layers.map(function (l) { return '<path fill="' + l.color + '" fill-rule="evenodd" d="' + l.d + '"/>'; }).join("") + "</svg>";
    /* is it flat color at all? colors that don't fit, ink in crumbs, or an outline with no end to it mean a photo or a texture */
    var why = err > 17 ? "shaded" : specks > 40 + loopsAll * 2 ? "crumbs" : loopsAll > 420 ? "busy" : nodes > 9000 ? "busy" : svg.length > 1400000 ? "heavy" : null;
    return { ok: true, svg: svg, colors: layers.map(function (l) { return l.color; }), loops: loopsAll, nodes: nodes, err: Math.round(err * 10) / 10, specks: specks, tricky: !!why, why: why };
  }
  /* the closed lines where a field crosses a level, each a list of [x, y] (marching squares, both ways round a saddle) */
  function follow(f, W, H, lv) {
    var link = {}, pt = {}, x, y;
    var add = function (a, b) { (link[a] || (link[a] = [])).push(b); (link[b] || (link[b] = [])).push(a); };
    var hk = function (x, y) { var k = (y * W + x) * 2, a = f[y * W + x], b = f[y * W + x + 1]; if (!pt[k]) pt[k] = [x + (lv - a) / (b - a) - 2, y - 2]; return k; };
    var vk = function (x, y) { var k = (y * W + x) * 2 + 1, a = f[y * W + x], b = f[(y + 1) * W + x]; if (!pt[k]) pt[k] = [x - 2, y + (lv - a) / (b - a) - 2]; return k; };
    for (y = 0; y < H - 1; y++) for (x = 0; x < W - 1; x++) {
      var a = f[y * W + x] >= lv, b = f[y * W + x + 1] >= lv, c = f[(y + 1) * W + x + 1] >= lv, e = f[(y + 1) * W + x] >= lv, id = (a ? 1 : 0) | (b ? 2 : 0) | (c ? 4 : 0) | (e ? 8 : 0);
      if (id === 0 || id === 15) continue;
      var T = function () { return hk(x, y); }, R = function () { return vk(x + 1, y); }, Bm = function () { return hk(x, y + 1); }, L = function () { return vk(x, y); };
      if (id === 1 || id === 14) add(T(), L()); else if (id === 2 || id === 13) add(T(), R()); else if (id === 4 || id === 11) add(R(), Bm()); else if (id === 8 || id === 7) add(Bm(), L());
      else if (id === 3 || id === 12) add(L(), R()); else if (id === 6 || id === 9) add(T(), Bm());
      else { var mid = (f[y * W + x] + f[y * W + x + 1] + f[(y + 1) * W + x + 1] + f[(y + 1) * W + x]) / 4 >= lv;
        if ((id === 5) === mid) { add(T(), R()); add(Bm(), L()); } else { add(T(), L()); add(R(), Bm()); } }
    }
    var seen = {}, out = [];
    Object.keys(link).forEach(function (s) {
      if (seen[s]) return; var loop = [], prev = null, cur = s, guard = 0;
      while (cur != null && !seen[cur] && guard++ < 4000000) { seen[cur] = 1; loop.push(pt[cur]); var nx = link[cur], next = null; for (var q = 0; q < nx.length; q++) if (String(nx[q]) !== String(prev) && !seen[nx[q]]) { next = nx[q]; break; } prev = cur; cur = next; }
      if (loop.length >= 3) out.push(loop);
    });
    return out;
  }
  /* fewer points on a closed line without moving it more than tol (Douglas and Peucker, from the two ends furthest apart) */
  function thin(lp, tol) {
    var n = lp.length, far = 0, fd = -1, i; for (i = 1; i < n; i++) { var dx = lp[i][0] - lp[0][0], dy = lp[i][1] - lp[0][1]; if (dx * dx + dy * dy > fd) { fd = dx * dx + dy * dy; far = i; } }
    var keep = new Uint8Array(n + 1), pts = lp.concat([lp[0]]); keep[0] = keep[far] = keep[n] = 1;
    var stack = [[0, far], [far, n]];
    while (stack.length) {
      var s = stack.pop(), a = pts[s[0]], b = pts[s[1]], ux = b[0] - a[0], uy = b[1] - a[1], len = Math.sqrt(ux * ux + uy * uy) || 1, md = 0, mi = -1;
      for (i = s[0] + 1; i < s[1]; i++) { var dd = Math.abs((pts[i][0] - a[0]) * uy - (pts[i][1] - a[1]) * ux) / len; if (dd > md) { md = dd; mi = i; } }
      if (md > tol) { keep[mi] = 1; stack.push([s[0], mi], [mi, s[1]]); }
    }
    var out = []; for (i = 0; i < n; i++) if (keep[i]) out.push(lp[i]);
    return out;
  }
  /* a closed line as one path: a true corner stays a corner, the rest runs as curves through its points */
  function curve(p, r2) {
    var n = p.length, i, corner = new Uint8Array(n);
    for (i = 0; i < n; i++) {
      var a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - b[0], vy = c[1] - b[1];
      var cos = (ux * vx + uy * vy) / ((Math.sqrt(ux * ux + uy * uy) || 1) * (Math.sqrt(vx * vx + vy * vy) || 1));
      if (cos < 0.5) corner[i] = 1;
    }
    var out = "M" + r2(p[0][0]) + " " + r2(p[0][1]);
    for (i = 0; i < n; i++) {
      var p0 = p[(i + n - 1) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
      if (corner[i] && corner[(i + 1) % n]) { out += "L" + r2(p2[0]) + " " + r2(p2[1]); continue; }
      var seg = Math.sqrt((p2[0] - p1[0]) * (p2[0] - p1[0]) + (p2[1] - p1[1]) * (p2[1] - p1[1])) / 3;
      var hand = function (ax, ay) { var l = Math.sqrt(ax * ax + ay * ay) || 1, m = Math.min(l / 6, seg) / l; return [ax * m, ay * m]; };
      var h1 = hand(p2[0] - p0[0], p2[1] - p0[1]), h2 = hand(p3[0] - p1[0], p3[1] - p1[1]);
      var c1 = corner[i] ? p1 : [p1[0] + h1[0], p1[1] + h1[1]], c2 = corner[(i + 1) % n] ? p2 : [p2[0] - h2[0], p2[1] - h2[1]];
      out += "C" + r2(c1[0]) + " " + r2(c1[1]) + " " + r2(c2[0]) + " " + r2(c2[1]) + " " + r2(p2[0]) + " " + r2(p2[1]);
    }
    return out + "Z";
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
    if (p.redraw && p.status !== "approved") return "Waiting on a clean redraw";
    if (p.ask && p.status !== "approved") return "Waiting on Claude";
    return p.status === "approved" ? "Approved. Ready to print."
      : p.status === "sent" ? (me ? "Your turn: say yes or ask for a change" : "Waiting on " + them)
      : p.status === "back" ? (me ? them + " is making your change" : "Your turn: " + them + " asked for a change")
      : (me ? "Not sent yet" : "Your turn");
  }
  function nextStep(p, role, placedCount, standIn) {
    var me = role === "owner";
    if (!p.art && p.redraw && p.status !== "approved") return { say: "A clean redraw is asked for. It lands here when it’s drawn.", btn: "Leave a note", act: "note" };
    if (!p.art && standIn && p.status !== "approved") return { say: "This is the vote page’s picture, to set the size and the spot. Tap Make the file to get a design you can edit.", btn: "Make the file", act: "make" };
    if (p.status === "approved") return { say: "Approved. Ready to print.", btn: "Make the printer’s files", act: "printer" };
    if (me) {
      if (p.status === "sent") return { say: NAMES.designer + " sent this for your yes.", btn: "Approve it", act: "approve", alt: "Ask for a change", altAct: "ask" };
      if (p.status === "back") return { say: "You asked for a change. " + NAMES.designer + " is on it.", btn: "Leave a note", act: "note" };
      if (p.art && placedCount) return { say: NAMES.designer + " hasn’t sent this one. If it’s right as it is, you can approve it yourself.", btn: "Approve it", act: "approve", alt: "Leave a note", altAct: "note" };
      if (p.art) return { say: "The design is here. Pick where it goes.", btn: "Pick where it goes", act: "place" };
      return { say: "No design on this one yet. Add one, or leave " + NAMES.designer + " a note.", btn: "Add the design", act: "file", alt: "Leave a note", altAct: "note" };
    }
    if (p.status === "sent") return { say: "Sent. Waiting on " + NAMES.owner + ".", btn: "Leave a note", act: "note", alt: "Take it back", altAct: "unsend" };
    if (!p.art) return { say: "Start here: download the picture, make your design file from it, then add it.", btn: "Add the design", act: "file" };
    if (!placedCount) return { say: "Now put it on the shirt. Pick where it goes.", btn: "Pick where it goes", act: "place" };
    if (p.status === "back") return { say: NAMES.owner + " asked for a change. Fix it, then send it again.", btn: "Send it to " + NAMES.owner, act: "send" };
    return { say: "Move it and size it until it looks right. Then send it.", btn: "Send it to " + NAMES.owner, act: "send" };
  }
  /* what the page says when it can't draw a picture itself, by the reason trace() or the cut gave */
  var TRICKY = {
    shaded: "This one has shading or too many colors to draw as flat shapes.",
    crumbs: "This one is too fine to draw from the picture: the small parts come out as crumbs.",
    busy: "This one has too much detail to draw from the picture.",
    heavy: "This one is too heavy to draw from the picture.",
    nocut: "The design couldn’t be picked out of this picture."
  };
  /* ---- For the printer (Dec 22, 2026; Robert: "we could just put in their information and what they ask for, and then
     it gives them specifically what those printers need … easy … at the end"). Two starting points until they save
     their own; what a printer takes is the printer's to say, so the page says to check with them. */
  var PRINTERS = [
    { id: "transfers", name: "Printed transfers", png: true, pdf: false, svg: false, dpi: 300, mirror: false, white: false, margin: 0, sizes: "all", prefix: "", send: "", note: "" },
    { id: "vinyl", name: "Cut vinyl", png: false, pdf: true, svg: true, dpi: 300, mirror: false, white: false, margin: 0, sizes: "all", prefix: "", send: "", note: "" }
  ];
  function printerSay(x) {
    var types = [x.png ? "PNG at " + x.dpi + " dots an inch" : "", x.pdf ? "PDF" : "", x.svg ? "SVG" : ""].filter(Boolean);
    return types.join(", ") + ". " + (x.mirror ? "Mirrored." : "Not mirrored.") + " " + (x.white ? "White background." : "See-through background.") + " " +
      (x.margin ? x.margin + " in of space around it." : "No space around it.") + " " + (x.sizes === "one" ? "Only the size set." : "Every size.");
  }
  /* a piece's SVG with space around it and, if asked, a white ground: the same shapes, a bigger sheet */
  function frameSvg(text, w, h, margin, white) {
    var end = text.indexOf(">"), head = text.slice(0, end + 1), vb = /viewBox="([^"]+)"/.exec(head);
    if (!vb || (!margin && !white)) return { text: text, w: w, h: h };
    var b = vb[1].split(/[\s,]+/).map(Number), u = margin * b[2] / w, r = function (v) { return Math.round(v * 1000) / 1000; };
    var nb = [r(b[0] - u), r(b[1] - u), r(b[2] + 2 * u), r(b[3] + 2 * u)], W = r(w + 2 * margin), H = r(h + 2 * margin);
    head = head.replace(/width="[^"]*"/, 'width="' + W + 'in"').replace(/height="[^"]*"/, 'height="' + H + 'in"').replace(/viewBox="[^"]*"/, 'viewBox="' + nb.join(" ") + '"');
    return { text: head + (white ? '<rect x="' + nb[0] + '" y="' + nb[1] + '" width="' + nb[2] + '" height="' + nb[3] + '" fill="#FFFFFF"/>' : "") + text.slice(end + 1), w: W, h: H };
  }
  /* the dots an inch a phone can hold for a piece this big: what they asked for, or the most that fits */
  function fitDpi(w, h, dpi, room) { var d = dpi, cap = room || 16e6; while (d > 72 && w * d * h * d > cap) d -= 25; return Math.max(72, d); }
  var CORE = { PRINTERS: PRINTERS, printerSay: printerSay, frameSvg: frameSvg, fitDpi: fitDpi, trace: trace, TRICKY: TRICKY, check: check, zip: zip, hex: hex, WORD: WORD, WHY: WHY, rank: rank, garmentOf: garmentOf, crop: crop, recolor: recolor, cutout: cutout, when: when, plain: plain, nextStep: nextStep, NAMES: NAMES };
  if (typeof module !== "undefined" && module.exports) module.exports = CORE;
  if (typeof document === "undefined") return;

  /* ====================================================================== the page */
  var B = root.CFCStudioPage, S = root.CFCStudio, G = root.OFFBIKE || {}, $ = function (id) { return document.getElementById(id); };
  if (!B || !$("dSec")) return;
  var KEYNAME = "cfc-designer", OWNER = "cfc-designer-owner", POP = "cfc-offbike-1";
  var dirty = {}, failed = false, opening = false, linked = false, siteSpec = {}, carried = null;
  try { dirty = JSON.parse(localStorage.getItem("cfc-studio-unsent") || "{}") || {}; } catch (e) { dirty = {}; }
  var key = null, wasOwner = false, role = null, pieces = [], cur = null, texts = {}, busy = false, want = null, cat = null, aes = null, sheets = {}, side = 0;
  var savedSpec = {}, saveT = 0, saving = false, standIn = {}, tinting = false;
  try {
    linked = /[#&]designer=/.test(location.hash); var m = /[#&]designer=([0-9A-Za-z_-]{24,200})/.exec(location.hash), pm = /[#&]piece=([0-9a-f]{10})/.exec(location.hash);
    if (m) localStorage.setItem(KEYNAME, m[1]);
    if (pm) want = pm[1];
    if (linked || pm) history.replaceState(null, "", location.pathname);
    key = localStorage.getItem(KEYNAME); wasOwner = localStorage.getItem(OWNER) === "1";
  } catch (e) {}

  function api(body, last) {
    if (key) body.key = key;
    return fetch("/api/studio", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", keepalive: !!last, body: JSON.stringify(body) })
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
      : j.error === "more-full" ? "A piece holds six designs at most. Remove one to add another."
      : j.error === "no-art" ? "That piece has no design to bring in yet."
      : j.error === "full" ? "The shelf is full. Robert can take a piece off."
      : j.error === "code" ? "Give it the piece’s code from the vote page, like P02 or J03."
      : j.error === "locked" ? "This piece is approved and locked. Robert can open it again."
      : j.error === "offline" ? "No connection. Nothing was saved; try again."
      : "That didn’t go through. Try again.");
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  /* a piece's designs: the main one, and up to five more (n is 1 to 5) */
  function akey(p, n) { return "m-" + p.id + (n ? "." + n : ""); }
  function own(p, k) { k = String(k); return k === "m-" + p.id || k.indexOf("m-" + p.id + ".") === 0; }
  function slotOf(k) { var m = /\.(\d)$/.exec(String(k)); return m ? +m[1] : 0; }
  function piece() { return pieces.filter(function (p) { return p.id === cur; })[0] || null; }
  function sort() { pieces.sort(function (a, b) { return rank(a, role) - rank(b, role) || (a.code < b.code ? -1 : a.code > b.code ? 1 : a.at - b.at); }); }
  function put(p) { pieces = pieces.filter(function (x) { return x.id !== p.id; }).concat([p]); sort(); }
  function title(p) { return p.name ? p.name + " · " + p.code : p.code; }
  function placed(p) { var st = B.state; return st.pieces.filter(function (x) { return x.prod === st.prod && own(p, x.art); }); }
  /* what a piece goes on, from the vote page's own words for it (its name and its line), else from the name typed */
  function wears(p) { var d = design(p) || []; return garmentOf([d[3], d[4]].filter(Boolean).join(" ")) || garmentOf(p.name); }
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
      .then(function (buf) { cat = JSON.parse(new TextDecoder().decode(buf)); try { localStorage.setItem(POP, JSON.stringify({ bits: tohex(bits) })); } catch (e) {} return finals(); })
      .catch(function () { aes = null; cat = null; return false; });
  }
  /* Dec 26, 2026 (Robert: "make it easy for benson to get the files he needs"): the vote page's two final picks (F01,
     F02) join this browser's copy of the list, each as a piece on a sheet of its own (its lossless original), so a
     final pick gets everything any piece gets here: its picture, the download, the cut-out on the garment, Make the
     file. They are in no catalog and nothing is answered about them; a missing list changes nothing. */
  function finals() {
    return unlock("f-picks.bin").then(function (buf) {
      var j = JSON.parse(new TextDecoder().decode(buf));
      (Array.isArray(j.picks) ? j.picks : []).forEach(function (p) {
        if (!/^F\d\d$/.test(p.code || "") || !/^[a-z0-9]{2,16}$/.test(p.key || "")) return;
        var n = +p.srcSize || +p.size || 1254, i = cat.boards.length;
        cat.boards.push([n, n]); (cat.fsrc = cat.fsrc || {})[i] = p.key;
        cat.designs.push([p.code, "final", "CFC × HAÜS", String(p.name || ""), "Final pick", 0, [[i, 0, 0, n, n]]]);
      });
      return true;
    }).catch(function () { return true; });
  }
  function popUp() {
    if (cat || !(root.crypto && crypto.subtle) || !G.salt) return Promise.resolve(!!cat);
    var kept = null; try { kept = JSON.parse(localStorage.getItem(POP) || "null"); } catch (e) {}
    return kept && /^[0-9a-f]{128}$/.test(kept.bits || "") ? openCatalog(unhex(kept.bits)) : Promise.resolve(false);
  }
  function sheet(i) {
    var n = (i < 10 ? "0" : "") + i;
    var f = cat && cat.fsrc && cat.fsrc[i];
    return sheets[i] || (sheets[i] = unlock(f ? "f-" + f + "-src.bin" : "b-" + n + ".bin").then(function (buf) { return URL.createObjectURL(new Blob([buf], { type: f ? "image/png" : "image/jpeg" })); }).catch(function (e) { delete sheets[i]; throw e; }));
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
  $("dRefIn").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); $("dRefGo").click(); } });
  $("dRefGo").addEventListener("click", function () {
    var pass = $("dRefIn").value.trim(); if (!pass) return; $("dRefSay").textContent = "Opening…";
    crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveBits"])
      .then(function (km) { return crypto.subtle.deriveBits({ name: "PBKDF2", salt: unhex(G.salt), iterations: G.iter, hash: "SHA-256" }, km, 512); })
      .then(function (b) { return openCatalog(new Uint8Array(b)); })
      .then(function (ok) { var p = piece(); if (!ok) { $("dRefSay").textContent = "That code didn’t open it. It’s the same code as the vote page."; return; } if (p) { refPic(p); open(p.id); } else draw(); })
      .catch(function () { $("dRefSay").textContent = "This browser can’t open the picture. Try Safari or Chrome."; });
  });

  /* ---- a piece with no drawn design yet opens with its vote-page picture cut out and set on the shirt where the
     picture has it. Made here, in this browser, from the locked sheet; it is never sent or kept on the site. */
  function standFor(p) {
    var d = design(p), k = akey(p); if (p.art || !d || !d[6] || !d[6][0]) return Promise.resolve(null);
    if (standIn[p.id]) return Promise.resolve(standIn[p.id]);
    var v = d[6][0], board = cat.boards[v[0]];
    return sheet(v[0]).then(function (u) { return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = u; }); })
      .then(function (im) {
        var q = im.naturalWidth / board[0], sw = v[3] * q, sh = v[4] * q, z = Math.min(1, 640 / sw), c = document.createElement("canvas"); c.width = Math.round(sw * z); c.height = Math.round(sh * z);
        var x = c.getContext("2d"); x.drawImage(im, v[1] * q, v[2] * q, sw, sh, 0, 0, c.width, c.height);
        var cut = cutout(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); if (!cut) return null;
        var o = document.createElement("canvas"); o.width = cut.w; o.height = cut.h; o.getContext("2d").putImageData(new ImageData(cut.rgba, cut.w, cut.h), 0, 0);
        return new Promise(function (ok) { o.toBlob(ok, "image/png"); }).then(function (blob) { return B.readArt(blob, title(p), k); })
          .then(function (key) { if (!key || p.art) return null; B.imgs[key].stand = true; standIn[p.id] = { cloth: cut.cloth, wide: cut.wide, off: cut.off, drop: cut.drop, more: cut.more }; return standIn[p.id]; });
      }).catch(function () { return null; });
  }
  function setStand(p, g) {
    var st = B.state, k = akey(p), prod = wears(p) || "tee"; if (!S.GARMENT[prod]) return;
    st.prod = prod; st.color[prod] = g.cloth; st.side = "front";
    var a = B.dims().a, f = B.fr("front", prod), w = Math.max(1, S.q(g.wide * a)), top = f.ref + Math.max(1, S.q(g.drop * a));
    st.pieces = st.pieces.filter(function (x) { return x.art !== k; });
    st.pieces.push({ id: st.n++, prod: prod, side: "front", art: k, label: "From the vote page", range: [Math.min(1, w), Math.max(14, w)], w: w, cx: S.q(g.off * a), top: top, qty: 1, ink: "auto" });
    st.sel = st.n - 1; st.art = k;
  }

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
    $("dFileLab").textContent = p.art ? "Swap the design" : standIn[p.id] ? "Add the print design" : "Add the design";
    if (!p.art) { if (standIn[p.id]) { ul.appendChild(el("li", "d-no", "On the shirt now: the vote page’s picture, cut out. Good for the size and the spot. It can’t be printed; the print design gets drawn and added here.")); if (!wears(p) && B.state.prod === "tee") ul.appendChild(el("li", "d-no", "The vote page doesn’t say what this one goes on, so it’s on a tee. If it’s a sweatshirt or a hoodie, pick that in step 2 and the design comes along."));
      if (standIn[p.id].more) ul.appendChild(el("li", "d-no", "Only the main block was picked up. A hem label, a sleeve print or a second block in the picture is not on the shirt.")); } return; }
    if (p.art.kind === "pic") {
      ul.appendChild(el("li", "d-ok", "This is a picture. Fine for sizing it, and for printed transfers."));
      ul.appendChild(el("li", "d-no", "For cut vinyl, screen print or embroidery, swap in the SVG when it’s ready."));
      var one = placed(p)[0], im = B.imgs[akey(p)];
      if (one && im && Math.round(im.w / one.w) < 150) ul.appendChild(el("li", "d-no", "It will print soft at " + S.inch(one.w) + " wide. Make it smaller, or use a bigger file."));
      return;
    }
    var c = t ? check(t) : { pictures: p.art.pictures, text: p.art.text, colors: [] };
    if (p.art.made === "trace") ul.appendChild(el("li", "d-no", "Made from the vote page’s picture. It’s a start to edit: check that nothing is missing and look at the edges and the lettering against the picture before it goes to print."));
    else if (p.art.made === "redraw") ul.appendChild(el("li", "d-ok", "Redrawn clean from the picture. Check it against the picture before it goes to print."));
    else if (!c.pictures && !c.text) ul.appendChild(el("li", "d-ok", "Good file. Ready for any printer."));
    if (c.pictures) ul.appendChild(el("li", "d-no", "There’s a picture inside this file. That part won’t stay sharp and can’t be cut. Redraw it as shapes if you can."));
    if (c.text) ul.appendChild(el("li", "d-no", "The lettering is still type. Turn it into outlines so the printer doesn’t need the font."));
    if (c.colors.length) ul.appendChild(el("li", "d-ok", (c.colors.length === 1 ? "One color" : c.colors.length + " colors") + " in it. Each color is one layer for vinyl or screen print."));
    var list = t && p.status !== "approved" ? c.colors.filter(function (x) { return /^#[0-9A-F]{6}$/.test(x); }) : [];
    if (list.length) {
      var li = el("li", "d-tints"), row = el("span", "d-tintrow"); li.appendChild(el("b", null, "Change a color: tap it."));
      list.forEach(function (col, i) {
        var lab = el("label", "d-tint"), inp = document.createElement("input"), from = col; inp.type = "color"; inp.value = col.toLowerCase(); inp.setAttribute("aria-label", "Color " + (i + 1) + " of the design, now " + col);
        inp.addEventListener("input", function () { tinting = true; var nt = recolor(texts[p.id], from, inp.value); from = inp.value.toUpperCase(); loadArt(p, { svg: nt }).then(function () { B.render(); }); });
        inp.addEventListener("change", function () { tinting = false; var nt = texts[p.id]; say("Saving the new color…"); act({ op: "art", id: p.id, svg: nt, name: (p.art && p.art.name) || p.code }, function () { say("Color changed and saved."); }); });
        lab.appendChild(inp); row.appendChild(lab);
      });
      li.appendChild(row); ul.appendChild(li);
    }
  }
  var SAID = { sent: "sent it over", back: "asked for a change", approved: "approved it", reopened: "opened it again", redraw: "asked for a clean redraw", ask: "asked Claude", done: "did it" };
  function thread(p) {
    var ul = $("dThread"), now = Date.now(); ul.textContent = ""; ul.hidden = !p.msgs.length;
    p.msgs.forEach(function (x) {
      var mine = x.by !== "drawer" && (x.by === "robert") === (role === "owner"), li = el("li", mine ? "d-me" : "d-them"), who = mine ? "You" : x.by === "robert" ? NAMES.owner : x.by === "drawer" ? "Claude" : NAMES.designer;
      li.appendChild(el("b", null, who + (x.kind !== "note" ? " " + SAID[x.kind] : "") + " · " + when(x.at, now)));
      if (x.t) li.appendChild(el("span", null, x.t));
      ul.appendChild(li);
    });
  }
  /* the studio's own steps take the numbers after "1 The design" while a piece is open, and their own back after */
  function numbers(on) {
    var last = on ? ($("dPrintSec").hidden ? "5" : "6") : "3";
    [["h1", on ? "2" : "1", on ? "Pick what it goes on" : "What is it going on?"], ["h2", on ? "3" : "2", on ? "Put it on" : "Put the art on"], ["h3", last, on ? "One file at a time" : "Take it to the press"]].forEach(function (x) {
      var b = document.querySelector("#" + x[0] + " b"); if (b) b.textContent = x[1]; if ($(x[0] + "t")) $(x[0] + "t").textContent = x[2];
    });
  }
  function bar(p) {
    var n = nextStep(p, role, placed(p).length, !!standIn[p.id]);
    $("dNow").textContent = n.say; $("dBarName").textContent = p.name || p.code;
    var now = JSON.stringify(specOf(p) || null), same = savedSpec[p.id] === now || (!savedSpec[p.id] && now === "null") || (now === "null" && carried === B.state.prod);
    $("dBarSay").textContent = p.status === "approved" ? "Locked" : saving ? "Saving…" : failed ? "Not saved. Trying again…" : !same ? "Saving…" : savedSpec[p.id] && p.spec ? "Saved" : p.code;
    $("dBarGo").textContent = n.btn; $("dBarGo").dataset.act = n.act;
    $("dBarAlt").hidden = !n.alt; $("dBarAlt").textContent = n.alt || ""; $("dBarAlt").dataset.act = n.altAct || "";
  }
  function panel() {
    var p = piece(), on = !!p; if (!on) { document.body.classList.remove("d-noart"); $("dPrintSec").hidden = true; lock(false); } $("dPiece").hidden = !on; $("dSendSec").hidden = !on; $("dBar").hidden = !on; document.body.classList.toggle("d-open", on); numbers(on);
    if (!p) return;
    var locked = p.status === "approved", owner = role === "owner", sent = p.status === "sent", them = owner ? NAMES.designer : NAMES.owner;
    $("dPieceH").textContent = title(p);
    $("dLock").hidden = !locked; $("dLock").textContent = owner ? "Approved and locked. Open it again if something needs to change." : "Approved and locked. Only Robert can open it again.";
    document.body.classList.toggle("d-noart", !p.art && !standIn[p.id]);
    refPic(p); checks(p); thread(p); bar(p);
    $("dFileRow").hidden = locked; $("dPack").hidden = true;
    makeRows(p, locked); moreRows(p, locked); askRows(p, locked); printRows(p); numbers(true); lock(locked);
    $("dSendH").textContent = owner ? (sent ? "Say yes, or ask for a change" : "Notes") : locked || sent ? "Notes" : "Send it";
    $("dNoteLab").textContent = "A note for " + them + (owner && sent ? " (say what to change)" : " (if you want)");
    $("dSend").hidden = locked || sent || owner; $("dSend").textContent = "Send it to " + NAMES.owner;
    $("dApprove").hidden = !(owner && sent); $("dBack").hidden = !(owner && sent);
    $("dReopen").hidden = !(owner && locked); $("dRemove").hidden = !(owner || (!p.art && !p.spec && !p.msgs.length));
    if ($("dRemove").dataset.sure && $("dRemove").dataset.sure !== p.id) { $("dRemove").dataset.sure = ""; $("dRemove").textContent = "Remove this piece"; }
  }
  /* an approved piece can't be moved: the garment, the stage and the size controls stop answering until Robert opens it again */
  function lock(on) {
    ["h1", "h2"].forEach(function (id) { var sec = document.querySelector('section[aria-labelledby="' + id + '"]'); if (!sec) return; if (on) sec.setAttribute("inert", ""); else sec.removeAttribute("inert"); sec.classList.toggle("d-locked", !!on); });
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
  /* the piece's other designs, read from the site once each */
  function extras(p) {
    return Promise.all((p.more || []).map(function (m) {
      var k = akey(p, m.n); if (B.imgs[k] && B.imgs[k].at === m.at) return null;
      return api({ op: "getart", id: p.id, slot: m.n }).then(function (j) {
        if (!j.ok) return null;
        return B.readArt(j.svg ? new Blob([j.svg], { type: "image/svg+xml" }) : blobOf(j.pic), m.name || title(p), k).then(function () { if (B.imgs[k]) B.imgs[k].at = m.at; });
      });
    }));
  }
  function moreRows(p, locked) {
    var box = $("dMoreBox"), ul = $("dMore"), full = (p.more || []).length >= 5; box.hidden = !p.art; if (!p.art) return;
    ul.textContent = ""; $("dMoreSay").textContent = "";
    var row = function (name, k, n) {
      var li = el("li"), use = el("button", "s-quiet", "Place this one"), on = placed(p).filter(function (x) { return x.art === k; }).length;
      li.appendChild(el("b", null, name + (on ? " · on the garment" + (on > 1 ? " ×" + on : "") : "")));
      use.type = "button"; use.addEventListener("click", function () { B.state.art = k; B.render(); document.getElementById("h2").scrollIntoView({ block: "start", behavior: "smooth" }); say("Now tap a spot under “Where”: this design lands there. Then drag it."); });
      if (!locked) li.appendChild(use);
      if (n && !locked) { var off = el("button", "s-quiet", "Remove"); off.type = "button"; off.addEventListener("click", function () {
        opening = true; B.state.pieces = B.state.pieces.filter(function (x) { return x.art !== k; }); delete B.imgs[k]; opening = false;
        act({ op: "dropart", id: p.id, slot: n }, function (j) { siteSpec[p.id] = null; layFrom(j.piece); B.render(); say("Taken off this piece."); });
      }); li.appendChild(off); }
      ul.appendChild(li);
    };
    row((p.art && p.art.name) || "The main design", akey(p), 0);
    (p.more || []).forEach(function (m) { row(m.name || "Design " + (m.n + 1), akey(p, m.n), m.n); });
    document.querySelector('label.s-filebtn input#dFile2').parentNode.hidden = locked || full;
    var sel = $("dFrom"), others = pieces.filter(function (x) { return x.id !== p.id && x.art; }); sel.textContent = "";
    others.forEach(function (x) { var o = document.createElement("option"); o.value = x.id; o.textContent = title(x); sel.appendChild(o); });
    $("dFromRow").hidden = locked || full || !others.length;
    if (full && !locked) $("dMoreSay").textContent = "A piece holds six designs at most. Remove one to add another.";
  }
  function askRows(p, locked) {
    $("dAsk").hidden = locked; $("dAskHelp").hidden = locked || !!p.ask; $("dAskBox").hidden = locked || !p.ask;
    if (p.ask) $("dAskSay").textContent = "Claude has been asked: “" + p.ask.t + "” It’s picked up a few times a day. A note lands here when it’s done.";
  }
  function applySpec(p) {
    var sp = p.spec, st = B.state, k = akey(p);
    if (!sp || !S.PRODUCTS[sp.prod]) { var g = wears(p) || "tee"; if (!st.pieces.some(function (x) { return x.art === k; })) st.prod = g; return; }
    st.prod = sp.prod; if (S.PRODUCTS[sp.prod].sizes.indexOf(sp.size) >= 0) st.size[sp.prod] = sp.size;
    if (sp.over) st.over[sp.prod] = { a: sp.over.a, b: sp.over.b }; else delete st.over[sp.prod];
    st.color[sp.prod] = sp.color; st.mirror = !!sp.mirror;
    st.pieces = st.pieces.filter(function (x) { return !own(p, x.art); });
    sp.pieces.forEach(function (x) {
      st.pieces.push({ id: st.n++, prod: sp.prod, side: x.side, art: akey(p, x.a || 0), label: x.label, range: x.range || [Math.min(1, x.w), Math.max(14, x.w)], w: x.w, cx: x.cx, top: x.top, qty: x.qty || 1, ink: x.ink || "auto" });
      st.sel = st.n - 1; st.side = x.side;
    });
  }
  function open(id, back) {
    if (cur && cur !== id) flush();
    if (B.noMore) B.noMore(); carried = null;
    cur = id; side = 0; say(""); draw();
    if (!back) { try { if (history.state && history.state.piece) history.replaceState({ piece: id }, "", location.pathname); else history.pushState({ piece: id }, "", location.pathname); } catch (e) {} }
    var p = piece(); if (!p) return;
    $("dPiece").scrollIntoView({ block: "start" });
    /* one piece on the garment at a time: another piece's art, left there from the last one opened, comes off (its layout is saved with it) */
    B.state.pieces = B.state.pieces.filter(function (x) { return !/^m-/.test(String(x.art)) || own(p, x.art); });
    var k = akey(p), show = function () {
      var stale = dirty[p.id] && dirty[p.id] !== (p.at || 1);
      var mine = dirty[p.id] && !stale && p.status !== "approved" && B.state.pieces.some(function (x) { return own(p, x.art); });
      var mineText = stale ? JSON.stringify(specOf(p) || null) : "";
      if (!mine) { opening = true; B.state.pieces = B.state.pieces.filter(function (x) { return !own(p, x.art); }); applySpec(p); delete dirty[p.id]; keepDirty(); }
      if (!mine && !p.art && standIn[p.id] && B.imgs[k] && !(p.spec && p.spec.pieces.length) && !B.state.pieces.some(function (x) { return x.art === k; })) { opening = true; setStand(p, standIn[p.id]); savedSpec[p.id] = JSON.stringify(specOf(p) || null); }
      if (B.imgs[k]) B.state.art = k;
      if (!mine && !(standIn[p.id] && !p.art && !(p.spec && p.spec.pieces.length))) { savedSpec[p.id] = ""; var st0 = p.spec ? JSON.stringify(specOf(p) || null) : ""; savedSpec[p.id] = st0 === "null" ? "" : st0; }
      B.render(); opening = false; panel(); if (mine) flush();
      if (stale && mineText !== JSON.stringify(specOf(p) || null)) say("A change made on this device earlier never reached the site, and the piece has changed since. This is the newer one.");
    };
    if (!p.art && cat && !standIn[p.id]) {
      show(); say("Getting the picture…");
      standFor(p).then(function (g) {
        if (cur !== id) return; say("");
        opening = true;
        if (g && !placed(p).length) { if (p.spec && p.spec.pieces.length) applySpec(p); else { setStand(p, g); savedSpec[p.id] = JSON.stringify(specOf(p) || null); } }
        if (g && B.imgs[k]) B.state.art = k;
        B.render(); opening = false; panel();
      });
      return;
    }
    if (!p.art || B.imgs[k]) { extras(p).then(show); return; }
    say("Getting the design…");
    api({ op: "getart", id: p.id }).then(function (j) {
      if (!j.ok) { say("The design didn’t load. Try again."); return; }
      return loadArt(p, j).then(function () { return extras(p); }).then(function () { say(""); show(); });
    });
  }

  /* ---- the buttons */
  function act(body, done) {
    if (busy) return; busy = true;
    var before = piece(), was = before && before.status, noted = body.note != null || body.op === "say";
    api(body).then(function (j) {
      busy = false;
      if (!j.ok && j.error === "changed") { say(NAMES.designer + " changed this one after you opened it. This is how it is now: look again, then approve it."); refresh(true); return; }
      if (!j.ok && j.error === "gone") { cur = null; say("This piece was removed."); refresh(true); draw(); return; }
      if (!j.ok) { oops(j); return; }
      if (noted) $("dNote").value = "";
      if (j.piece) { put(j.piece); if (j.piece.id === cur && !dirty[cur]) layFrom(j.piece); } done(j); draw();
      if (role === "designer" && was === "sent" && j.piece && j.piece.status === "draft" && body.op !== "unsend") say($("dSay").textContent + " This was with " + NAMES.owner + ". It’s back with you now: send it again when you’re done.");
    });
  }
  /* a picture too heavy to keep is drawn down to 2,400 px on its long side, as a PNG */
  function picData(file) {
    var read = function (b) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result)); }; r.onerror = no; r.readAsDataURL(b); }); };
    if (file.size <= 2800000 && /^image\/(png|jpeg|webp)$/.test(file.type)) return read(file);
    return new Promise(function (ok, no) {
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var k = Math.min(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        var out = c.toDataURL("image/png"), sizes = [2400, 2000, 1600, 1200], i = 0;
        /* a photo as a PNG is heavier than the site keeps: it goes in as a JPEG on white, stepped down until it fits */
        while (out.length > 3900000 && i < sizes.length) {
          var kk = Math.min(1, sizes[i++] / Math.max(im.naturalWidth, im.naturalHeight)), j = document.createElement("canvas"); j.width = Math.round(im.naturalWidth * kk); j.height = Math.round(im.naturalHeight * kk);
          var g = j.getContext("2d"); g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, j.width, j.height); g.drawImage(im, 0, 0, j.width, j.height); out = j.toDataURL("image/jpeg", 0.88);
        }
        ok(out);
      };
      im.onerror = function () { URL.revokeObjectURL(url); no(new Error("picture")); }; im.src = url;
    });
  }
  $("dFile").addEventListener("change", function () {
    var p = piece(), file = $("dFile").files[0]; $("dFile").value = ""; if (!p || !file) return;
    var name = file.name.replace(/\.[a-z0-9]+$/i, "").slice(0, 60), isSvg = /svg/.test(file.type) || /\.svg$/i.test(file.name), isPic = /^image\/(png|jpeg|webp)$/.test(file.type);
    if (!isSvg && !isPic) { say(WHY.other); return; }
    var after = function (art) { return function () { delete standIn[p.id]; placed(p).forEach(function (x) { if (x.label === "From the vote page") x.label = "Front"; }); loadArt(p, art).then(function (k) { if (k) B.state.art = k; B.render(); panel(); say(placed(p).length ? "Design added. It’s on the garment where the picture was: move it and size it until it looks right." : "Design added. Next: pick where it goes."); }); }; };
    if (isSvg) file.text().then(function (text) {
      if (!check(text).svg) { say(WHY["not-svg"]); return; }
      if (text.length > 1500000) { say(WHY.size); return; }
      say("Adding the design…"); act({ op: "art", id: p.id, svg: text, name: name, made: "hand" }, after({ svg: text }));
    });
    else picData(file).then(function (data) {
      if (data.length > 4000000) { say("That picture is too heavy to keep, even made smaller. Crop it to the design, or save it as a JPEG, and add it again."); return; }
      say("Adding the picture…"); act({ op: "art", id: p.id, pic: data, name: name }, after({ pic: data }));
    }).catch(function () { say(WHY["not-pic"]); });
  });
  /* ---- Make the file (Dec 22, 2026; Robert: "push a button and it creates the file we use so that we can start to edit
     it instead of you checking to see if anything's on the shelf"). The vote page's picture of the piece, cut out and
     drawn as flat shapes in this browser, saved as the piece's design and handed over as an SVG. A picture it can't draw
     (a photo, a texture, a cut that fails) is said plainly and a clean redraw is asked for instead. */
  function makeRows(p, locked) {
    var can = !!(cat && design(p) && (design(p)[6] || [])[0]);
    $("dMakeRow").hidden = locked || !!p.art || !can;
    $("dGet").hidden = !(p.art && p.art.kind === "svg" && texts[p.id]);
    var show = !locked && (p.redraw || !p.art || p.art.made === "trace");
    $("dRedrawRow").hidden = !show; if (!show) return;
    $("dRedraw").textContent = p.redraw ? "Take the ask back" : "Ask for a clean redraw";
    $("dRedrawSay").textContent = p.redraw
      ? (TRICKY[p.redraw.why] ? TRICKY[p.redraw.why] + " " : "") + "A clean redraw is asked for. It’s looked for a few times a day, and the redrawn file lands on this piece."
      : p.art ? "If the file is rough or part of the design is missing, ask for a clean redraw." : "Or skip the button and ask for a clean redraw from the start.";
  }
  function askRedraw(p, why, said) { act({ op: "redraw", id: p.id, on: true, why: why }, function () { say(said); }); }
  $("dRedraw").addEventListener("click", function () {
    var p = piece(); if (!p) return;
    if (p.redraw) act({ op: "redraw", id: p.id, on: false }, function () { say("Taken back. Nothing is waiting on a redraw."); });
    else askRedraw(p, "asked", "Asked. The clean redraw lands on this piece when it’s drawn.");
  });
  $("dGet").addEventListener("click", function () { var p = piece(); if (!p || !texts[p.id]) return; B.hand(new Blob([texts[p.id]], { type: "image/svg+xml" }), p.code + "-design.svg"); say("Saved as " + p.code + "-design.svg. Open it in your design program to edit it, then add it back here."); });
  $("dMake").addEventListener("click", function () {
    var p = piece(), d = p && design(p); if (!p || !d || busy || p.art) return;
    var v = d[6][0], board = cat.boards[v[0]], back = (d[6] || []).length > 1;
    var cant = function (why) { askRedraw(p, why, TRICKY[why] + " A clean redraw is asked for instead. The picture above can be downloaded in the meantime."); };
    say("Making the file…");
    sheet(v[0]).then(function (u) { return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = u; }); })
      .then(function (im) {
        var q = im.naturalWidth / board[0], sw = v[3] * q, sh = v[4] * q, z = Math.min(1, 640 / sw), c = document.createElement("canvas"); c.width = Math.round(sw * z); c.height = Math.round(sh * z);
        var x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, v[1] * q, v[2] * q, sw, sh, 0, 0, c.width, c.height);
        var cut = cutout(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height); if (!cut) { cant("nocut"); return; }
        /* the cut drawn up three or four times its size, so the outlines run smooth */
        var o = document.createElement("canvas"); o.width = cut.w; o.height = cut.h; o.getContext("2d").putImageData(new ImageData(cut.rgba, cut.w, cut.h), 0, 0);
        var k = Math.max(1, Math.min(4, 1400 / Math.max(cut.w, cut.h))), big = document.createElement("canvas"); big.width = Math.round(cut.w * k); big.height = Math.round(cut.h * k);
        var bx = big.getContext("2d", { willReadFrequently: true }); bx.imageSmoothingEnabled = true; bx.imageSmoothingQuality = "high"; bx.drawImage(o, 0, 0, big.width, big.height);
        var t = trace(bx.getImageData(0, 0, big.width, big.height).data, big.width, big.height, cut.cloth);
        if (!t.ok) { cant("nocut"); return; }
        if (t.tricky) { cant(t.why); return; }
        var name = p.code + "-design.svg";
        act({ op: "art", id: p.id, svg: t.svg, name: p.code + " from the picture", made: "trace" }, function () {
          delete standIn[p.id]; placed(p).forEach(function (pl) { if (pl.label === "From the vote page") pl.label = "Front"; });
          loadArt(p, { svg: t.svg }).then(function (key) { if (key) B.state.art = key; B.render(); panel(); });
          B.hand(new Blob([t.svg], { type: "image/svg+xml" }), name);
          say("Made, and saved as " + name + ". It’s on the garment now. It’s a start to edit: check it against the picture." + (cut.more ? " Only the main block was drawn: a hem label, a sleeve print or a second block in the picture is not in the file." : "") + (back ? " This is the front; the back is its own file." : ""));
        });
      }).catch(function () { say("The file didn’t come out. Try again."); });
  });

  /* the layout saves itself a moment after anything on the garment changes: nobody has to remember to */
  function specOf(p) {
    var st = B.state, list = placed(p), d = B.dims(); if (!list.length && !(p.spec && p.spec.pieces && p.spec.pieces.length) && !savedSpec[p.id]) return null;
    if (!list.length && carried === st.prod && st.pieces.some(function (x) { return own(p, x.art); })) return null;   /* the design is still on the garment he came from */
    if (st.over[st.prod]) st.over[st.prod] = { a: st.over[st.prod].a || d.a, b: st.over[st.prod].b || d.b };
    return { prod: st.prod, size: st.size[st.prod], color: st.color[st.prod], mirror: !!st.mirror, over: st.over[st.prod] || null, pieces: list.map(function (x) { var row = { side: x.side, label: x.label, range: x.range, w: x.w, cx: x.cx, top: x.top, qty: x.qty, ink: x.ink }; if (slotOf(x.art)) row.a = slotOf(x.art); return row; }) };
  }
  /* the site's layout for a piece, put on the garment as it stands there */
  function layFrom(q) {
    var k = akey(q), now = q.spec ? JSON.stringify(q.spec) : ""; if (siteSpec[q.id] === now) return; siteSpec[q.id] = now;
    if (!q.spec) return;
    opening = true; B.state.pieces = B.state.pieces.filter(function (x) { return !own(q, x.art); }); applySpec(q); savedSpec[q.id] = JSON.stringify(specOf(q) || null); B.render(); opening = false;
  }
  function keepDirty() { try { localStorage.setItem("cfc-studio-unsent", JSON.stringify(dirty)); } catch (e) {} }
  function flush(last) {
    clearTimeout(saveT); var p = piece(); if (!p || p.status === "approved") return Promise.resolve(true);
    var spec = specOf(p); if (!spec) return Promise.resolve(false);
    var text = JSON.stringify(spec); if (savedSpec[p.id] === text) { if (dirty[p.id]) { delete dirty[p.id]; keepDirty(); } return Promise.resolve(true); }
    if (saving && !last) { saveT = setTimeout(flush, 500); return Promise.resolve(false); }
    saving = true; bar(p); var id = p.id, was = p.status;
    return api({ op: "save", id: id, spec: spec }, last).then(function (j) {
      saving = false; failed = !j.ok && j.error !== "locked";
      if (j.ok) { savedSpec[id] = text; delete dirty[id]; keepDirty(); if (j.piece) { put(j.piece); if (was === "sent" && j.piece.status === "draft" && cur === id) { say("This was with " + NAMES.owner + ". It’s back with you now: send it again when you’re done."); panel(); } } }
      else if (j.error === "locked" || j.error === "gone") { delete dirty[id]; keepDirty(); failed = false; refresh(true); }
      else { clearTimeout(saveT); saveT = setTimeout(flush, 4000); }
      if (piece()) bar(piece()); return !!j.ok;
    });
  }
  B.onChange = function () {
    var p = piece(); if (!p || !role || opening) return;
    if (p.status === "approved") return;   /* locked: the controls are off, and nothing is sent */
    if (!tinting) checks(p); var text = JSON.stringify(specOf(p) || null);
    if (text !== "null" && savedSpec[p.id] !== text && !dirty[p.id]) { dirty[p.id] = p.at || 1; keepDirty(); }
    bar(p); printRows(p); numbers(true);
    clearTimeout(saveT); saveT = setTimeout(flush, 600);
  };
  /* a tap on a spot moves the design there; a second copy is its own button, so a double tap never stacks two */
  B.single = function () { return !!piece(); };
  /* the garment changes and the design comes along, at the same size, the same way down from the collar */
  B.onProd = function (from, to) {
    var p = piece(); if (!p || p.status === "approved" || !S.PRODUCTS[to]) return;
    if (!S.GARMENT[to] || !S.GARMENT[from]) { carried = to; return; }   /* tee, sweatshirt and hoodie only: the page says to pick a spot */
    var k = akey(p), st = B.state, f0, f1;
    st.pieces.forEach(function (x) {
      if (!own(p, x.art) || x.prod !== from) return;
      f0 = B.fr(x.side, from); f1 = B.fr(x.side, to) || B.fr("front", to); if (!f0 || !f1 || !(f1.W > 0) || !isFinite(f0.ref) || !isFinite(f1.ref)) return;
      x.top = Math.round((x.top - f0.ref + f1.ref) * 4) / 4; x.prod = to; x.w = Math.min(x.w, Math.max(1, f1.W - 1)); x.cx = Math.max(-f1.W / 2, Math.min(f1.W / 2, x.cx));
    });
  };
  root.addEventListener("online", function () { if (piece()) flush(); });
  root.addEventListener("pagehide", function () { if (piece()) flush(true); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) { if (piece()) flush(true); } else if (role) refresh(); });
  function note() { return $("dNote").value; }
  $("dAsk").addEventListener("click", function () {
    var p = piece(); if (!p) return;
    if (!$("dNote").value.trim()) { say("Type what you want changed first, then tap Ask Claude."); $("dNote").focus(); return; }
    act({ op: "ask", id: p.id, text: note(), note: "" }, function () { say("Asked. It’s picked up a few times a day, and a note here will say what was done."); });
  });
  $("dAskOff").addEventListener("click", function () { var p = piece(); if (p) act({ op: "ask", id: p.id, on: false }, function () { say("Taken back. Claude won’t change this piece."); }); });
  function addMore(p, art, name) {
    $("dMoreSay").textContent = "Adding it…";
    act(art.from ? { op: "copyart", id: p.id, from: art.from } : { op: "art", id: p.id, slot: "new", svg: art.svg, pic: art.pic, name: name }, function (j) {
      extras(j.piece).then(function () {
        var last = (j.piece.more || []).slice().sort(function (a, b) { return b.at - a.at; })[0]; if (last && B.imgs[akey(j.piece, last.n)]) B.state.art = akey(j.piece, last.n);
        B.render(); panel(); $("dMoreSay").textContent = "Added. Tap a spot under “Where” to put it on, then drag it."; 
      });
    });
  }
  $("dFromGo").addEventListener("click", function () { var p = piece(), from = $("dFrom").value; if (p && from) addMore(p, { from: from }); });
  $("dFile2").addEventListener("change", function () {
    var p = piece(), file = $("dFile2").files[0]; $("dFile2").value = ""; if (!p || !file) return;
    var name = file.name.replace(/\.[a-z0-9]+$/i, "").slice(0, 60), isSvg = /svg/.test(file.type) || /\.svg$/i.test(file.name), isPic = /^image\/(png|jpeg|webp)$/.test(file.type);
    if (!isSvg && !isPic) { $("dMoreSay").textContent = WHY.other; return; }
    if (isSvg) file.text().then(function (text) {
      if (!check(text).svg) { $("dMoreSay").textContent = WHY["not-svg"]; return; }
      if (text.length > 1500000) { $("dMoreSay").textContent = WHY.size; return; }
      addMore(p, { svg: text }, name);
    });
    else picData(file).then(function (data) {
      if (data.length > 4000000) { $("dMoreSay").textContent = "That picture is too heavy to keep, even made smaller. Crop it to the design and add it again."; return; }
      addMore(p, { pic: data }, name);
    }).catch(function () { $("dMoreSay").textContent = WHY["not-pic"]; });
  });
  $("dSayBtn").addEventListener("click", function () { var p = piece(); if (!p) return; if (!$("dNote").value.trim()) { say("Type the note first."); $("dNote").focus(); return; } act({ op: "say", id: p.id, text: note() }, function () { say("Note sent."); }); });
  $("dSend").addEventListener("click", function () {
    var p = piece(); if (!p) return;
    if (!p.art) { say("Add the design first."); return; }
    if (!placed(p).length) { say("Put it on first: pick where it goes."); return; }
    flush().then(function () { act({ op: "send", id: p.id, note: note() }, function () { say("Sent. " + NAMES.owner + " will see it next time he opens this."); }); });
  });
  $("dApprove").addEventListener("click", function () { var p = piece(); if (!p) return; if (!p.art || !placed(p).length) { say("It needs a design on the garment before it can be approved."); return; } flush().then(function () { var q = piece(); act({ op: "approve", id: q.id, at: q.at, note: note() }, function () { say("Approved. It’s locked and ready to print."); }); }); });
  $("dBack").addEventListener("click", function () { var p = piece(); if (!p) return; if (!$("dNote").value.trim()) { say("Type what to change in the note, then tap this again."); $("dNote").focus(); return; } act({ op: "back", id: p.id, note: note() }, function () { say("Sent back. " + NAMES.designer + " will see your note."); }); });
  $("dReopen").addEventListener("click", function () { var p = piece(); if (p) act({ op: "reopen", id: p.id }, function () { say("Open again. " + NAMES.designer + " can change it."); }); });
  $("dRemove").addEventListener("click", function () {
    var p = piece(); if (!p) return;
    if ($("dRemove").dataset.sure !== p.id) { $("dRemove").dataset.sure = p.id; $("dRemove").textContent = "Tap again to remove it for good, design and notes too"; return; }
    act({ op: "remove", id: p.id }, function () { pieces = pieces.filter(function (x) { return x.id !== p.id; }); cur = null; $("dRemove").dataset.sure = ""; $("dRemove").textContent = "Remove this piece"; say("Removed."); });
  });
  function addPiece(code, name) {
    var d = null; if (cat) for (var i = 0; i < cat.designs.length; i++) if (cat.designs[i][0] === String(code).trim().toUpperCase()) d = cat.designs[i];
    if (!String(code).trim()) { say("Type the piece’s code first, like P02 or J03."); return; }
    if (cat && !d) { say("No piece on the vote page has the code " + String(code).trim().toUpperCase() + ". Check it and try again."); return; }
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

  /* ---- For the printer: pick who prints it, get one zip made the way they asked. The printers are kept on the site
     so both of them see the same list; what each needs is typed once. */
  var printers = PRINTERS.slice(), pid = "transfers", edit = null;
  try { pid = localStorage.getItem("cfc-printer") || pid; } catch (e) {}
  function printer() { return printers.filter(function (x) { return x.id === pid; })[0] || printers[0]; }
  function press(box, test) { [].forEach.call($(box).querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", String(!!test(b))); }); }
  function fillForm() {
    var x = edit; $("dpName").value = x.name; $("dpDpi").value = x.dpi; $("dpPrefix").value = x.prefix; $("dpSend").value = x.send; $("dpNote").value = x.note;
    press("dpTypes", function (b) { return x[b.dataset.k]; }); press("dpMirror", function (b) { return (b.dataset.v === "1") === !!x.mirror; }); press("dpBg", function (b) { return (b.dataset.v === "1") === !!x.white; });
    press("dpMargin", function (b) { return +b.dataset.v === +x.margin; }); press("dpSizes", function (b) { return b.dataset.v === x.sizes; });
    $("dpDel").hidden = !x.id || printers.length < 2; $("dpDel").dataset.sure = ""; $("dpDel").textContent = "Remove this printer";
  }
  function drawPrinters() {
    var box = $("dPrinters"), cur = printer(); box.textContent = "";
    printers.forEach(function (x) {
      var b = el("button", "s-chip", x.name); b.type = "button"; b.setAttribute("aria-pressed", String(!edit.fresh && x.id === cur.id));
      b.addEventListener("click", function () { pid = x.id; try { localStorage.setItem("cfc-printer", pid); } catch (e) {} edit = null; $("dPrintSay").textContent = ""; printRows(piece()); });
      box.appendChild(b);
    });
    var add = el("button", "s-chip s-chip--add", "New printer"); add.type = "button"; add.setAttribute("aria-pressed", String(!!edit.fresh));
    add.addEventListener("click", function () {
      edit = { fresh: true, id: "", name: "", png: true, pdf: false, svg: false, dpi: 300, mirror: false, white: false, margin: 0, sizes: "all", prefix: "", send: "", note: "" };
      drawPrinters(); fillForm(); $("dPrintFold").open = true; $("dPrintGo").hidden = true; $("dPrintSum").textContent = "Type what they asked for below, then save."; $("dpName").focus();
    });
    box.appendChild(add);
  }
  function printRows(p) {
    var on = !!(p && p.art && placed(p).length); $("dPrintSec").hidden = !on; if (!on) return;
    if (!edit) { var c = printer(), k; edit = {}; for (k in c) edit[k] = c[k]; }
    drawPrinters(); fillForm();
    if (!edit.fresh) $("dPrintSum").textContent = printer().name + ": " + printerSay(printer()) + (printer().send ? " Send to: " + printer().send : "");
    $("dPrintGo").hidden = !!edit.fresh;
  }
  function chipSet(box, set) { [].forEach.call($(box).querySelectorAll("button"), function (b) { b.addEventListener("click", function () { if (!edit) return; readForm(); set(b); fillForm(); }); }); }
  chipSet("dpTypes", function (b) { edit[b.dataset.k] = !edit[b.dataset.k]; if (!edit.png && !edit.pdf && !edit.svg) { edit[b.dataset.k] = true; $("dPrintSay").textContent = "A printer needs at least one kind of file."; } });
  chipSet("dpMirror", function (b) { edit.mirror = b.dataset.v === "1"; }); chipSet("dpBg", function (b) { edit.white = b.dataset.v === "1"; });
  chipSet("dpMargin", function (b) { edit.margin = +b.dataset.v; }); chipSet("dpSizes", function (b) { edit.sizes = b.dataset.v; });
  function readForm() {
var asked = Math.round(+$("dpDpi").value) || 300;
    edit.name = $("dpName").value.trim(); edit.dpi = Math.max(72, Math.min(1200, asked)); if (asked !== edit.dpi) $("dPrintSay").textContent = "Dots an inch runs from 72 to 1,200, so it’s set to " + edit.dpi + ".";
    edit.prefix = $("dpPrefix").value.trim(); edit.send = $("dpSend").value.trim(); edit.note = $("dpNote").value.trim();
  }
  function keepPrinters(change, said) {
    $("dPrintSay").textContent = "Saving…";
    api({ op: "printers" }).then(function (now) {
      var base = now.ok && now.printers.length ? now.printers : printers;
      return api({ op: "setprinters", printers: change(base) });
    }).then(function (j) {
      if (!j.ok) { $("dPrintSay").textContent = j.error === "offline" ? "No connection. The printer wasn’t saved; try again." : "That didn’t save. Try again."; return; }
      printers = j.printers.length ? j.printers : PRINTERS.slice(); if (!printers.some(function (x) { return x.id === pid; })) pid = printers[0].id;
      try { localStorage.setItem("cfc-printer", pid); } catch (e) {}
      edit = null; $("dPrintFold").open = false; printRows(piece()); $("dPrintSay").textContent = said;
    });
  }
  $("dpSave").addEventListener("click", function () {
    if (!edit) return; readForm();
    if (!edit.name) { $("dPrintSay").textContent = "Give the printer a name first."; $("dpName").focus(); return; }
    var row = {}, k; for (k in edit) if (k !== "fresh") row[k] = edit[k];
    if (!row.id) row.id = (B.slug(row.name).slice(0, 14) || "printer") + "-" + Math.random().toString(36).slice(2, 6);
    if (printers.some(function (x) { return x.id !== edit.id && x.name.toLowerCase() === edit.name.toLowerCase(); })) { $("dPrintSay").textContent = "There’s already a printer called " + edit.name + ". Give this one another name."; return; }
    if (edit.fresh && printers.length >= 12) { $("dPrintSay").textContent = "Twelve printers is the most the list holds. Remove one first."; return; }
    if (row.prefix && /[^A-Za-z0-9-]/.test(row.prefix)) row.prefix = row.prefix.replace(/[^A-Za-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
    pid = row.id;
    keepPrinters(function (list) { var at = -1; list.forEach(function (x, i) { if (x.id === row.id) at = i; }); list = list.slice(); if (at >= 0) list[at] = row; else list.push(row); return list; }, "Saved. " + row.name + " is on the list for both of you.");
  });
  $("dpDel").addEventListener("click", function () {
    if (!edit || !edit.id) return; var gone = edit.id, name = edit.name;
    if ($("dpDel").dataset.sure !== gone) { $("dpDel").dataset.sure = gone; $("dpDel").textContent = "Tap again to remove " + name; return; }
    $("dpDel").dataset.sure = ""; $("dpDel").textContent = "Remove this printer";
    keepPrinters(function (list) { return list.filter(function (x) { return x.id !== gone; }); }, "Removed " + name + ".");
  });
  $("dPrintGo").addEventListener("click", function () {
    var p = piece(), x = printer(); if (!p || busy || !x) return; var st = B.state, list = placed(p);
    if (!list.length) { $("dPrintSay").textContent = "Put it on the shirt first."; return; }
    var P = S.PRODUCTS[st.prod], d = B.dims(), enc = new TextEncoder(), files = [], low = 0, made = 0;
    var lines = ["Cycle for Change, off-bike 2027", title(p) + " — " + WORD[p.status], "", "Made for: " + x.name, printerSay(x)];
    if (x.send) lines.push("Send to: " + x.send); if (x.note) lines.push("They asked: " + x.note);
    lines.push("", P.name + ", as set on size " + st.size[st.prod] + ".", "Heat, time and pressure come from whoever makes the transfer.", "");
    var jobs = [], used = {};
    list.forEach(function (one) {
      var run = x.sizes === "all" && S.GARMENT[st.prod] ? S.sizeRun(st.prod, one.w, d.a, one.range && one.range[0], one.range && one.range[1]) : [{ size: st.size[st.prod], w: one.w }];
      lines.push(one.label + " (" + (one.side === "back" ? "back" : "front") + "), " + (one.qty || 1) + " of each size, " + B.spec(one));
      run.forEach(function (r) { jobs.push({ one: one, r: r }); });
    });
    busy = true; $("dPrintSay").textContent = "Making " + x.name + "’s files…";
    jobs.reduce(function (chain, job, i) {
      return chain.then(function () {
        var q = {}, one = job.one, r = job.r; Object.keys(one).forEach(function (k) { q[k] = one[k]; }); q.w = r.w;
var base = (x.prefix ? x.prefix + "-" : "") + p.code + "-" + B.slug(one.label) + (one.side === "back" ? "-back" : "") + "-" + B.slug(r.size) + "-" + String(S.q(r.w, 0.125)).replace(".", "_") + "in" + (x.mirror ? "-mirrored" : "");
        used[base] = (used[base] || 0) + 1; if (used[base] > 1) base += "-" + used[base];
        var raw = B.pieceSvg(q, x.mirror), s = frameSvg(raw.text, raw.w, raw.h, x.margin, x.white);
        lines.push("  " + r.size + ": " + S.inch(raw.w) + " wide by " + S.inch(raw.h) + " tall" + (x.margin ? ", on a sheet " + S.inch(s.w) + " by " + S.inch(s.h) : ""));
        $("dPrintSay").textContent = "Making " + x.name + "’s files… " + (i + 1) + " of " + jobs.length;
        var step = Promise.resolve();
        if (x.svg) { files.push({ name: base + ".svg", bytes: enc.encode(s.text) }); made++; }
        if (x.pdf) step = step.then(function () { return B.pdfBlob(s); }).then(function (b) { return b.arrayBuffer(); }).then(function (buf) { files.push({ name: base + ".pdf", bytes: new Uint8Array(buf) }); made++; });
        if (x.png) step = step.then(function () {
          var dpi = fitDpi(s.w, s.h, x.dpi, /Mobi|Android|iPhone|iPad/.test(navigator.userAgent) ? 16e6 : 64e6), art = B.pieceCanvas(q, dpi, x.mirror, false), pad = Math.round(x.margin * dpi), c = art;
          if (dpi < x.dpi) low = low ? Math.min(low, dpi) : dpi;
          if (pad || x.white) { c = document.createElement("canvas"); c.width = art.width + 2 * pad; c.height = art.height + 2 * pad; var g = c.getContext("2d"); if (x.white) { g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, c.width, c.height); } g.drawImage(art, pad, pad); }
          return B.pngBlob(c, dpi).then(function (b) { return b.arrayBuffer(); }).then(function (buf) { files.push({ name: base + "-" + dpi + "dpi.png", bytes: new Uint8Array(buf) }); made++; });
        });
        return step;
      });
    }, Promise.resolve()).then(function () {
      var vec = B.isVector(list[0]);
      if (x.svg || x.pdf) lines.push("", vec ? "The " + [x.svg ? "SVG" : "", x.pdf ? "PDF" : ""].filter(Boolean).join(" and ") + " files are shapes, at the real size." : "This design came in as a picture, so the " + [x.svg ? "SVG" : "", x.pdf ? "PDF" : ""].filter(Boolean).join(" and ") + " carry the picture, not shapes.");
      if (x.png) lines.push(x.svg || x.pdf ? "The PNG files carry their own size." : "", x.svg || x.pdf ? "" : "The PNG files carry their own size, so they open at the real inches.");
      if (low) lines.push("Some PNG files are at " + low + " dots an inch, not " + x.dpi + ": at full size they were too big for this device. A computer can make bigger ones than a phone, and a PDF or SVG has no limit.");
      var who = B.slug(x.name) || "printer";
      files.unshift({ name: p.code + "-for-" + who + "-read-me.txt", bytes: enc.encode(lines.join("\r\n")) });
      busy = false; B.hand(new Blob([zip(files, S.crc32)], { type: "application/zip" }), p.code + "-for-" + who + ".zip");
      $("dPrintSay").textContent = "Downloaded one zip for " + x.name + ": " + made + (made === 1 ? " file" : " files") + " and a sheet with the sizes." + (low ? " Some PNGs came out at " + low + " dots an inch on this device; the sheet says so." : "") + (x.send ? " It goes to " + x.send + "." : "") + (p.status !== "approved" ? " Robert hasn’t approved this piece yet." : "");
    }).catch(function () { busy = false; $("dPrintSay").textContent = "The files didn’t come out. Try again, or use the buttons under “One file at a time”."; });
  });

  function go(what) {
    var p = piece(); if (!p) return;
    if (what === "file") $("dFile").click();
    else if (what === "make") $("dMake").click();
    else if (what === "printer") { $("dPrintSec").scrollIntoView({ block: "start", behavior: "smooth" }); say("Pick the printer, then tap “Make their files”."); }
    else if (what === "place") { document.getElementById("h2").scrollIntoView({ block: "start", behavior: "smooth" }); say("Pick a spot under “Where”. Then drag it, or use the plus and minus."); }
    else if (what === "send") $("dSend").click();
    else if (what === "unsend") act({ op: "unsend", id: p.id }, function () { say("Back with you. " + NAMES.owner + " isn’t waiting on it now. Send it again when you’re done."); });
    else if (what === "approve") $("dApprove").click();
    else if (what === "pack") $("dPack").click();
    else { $("dSendSec").scrollIntoView({ block: "start", behavior: "smooth" }); $("dNote").focus(); if (what === "ask") say("Type what to change, then tap “Ask for a change”."); }
  }
  $("dBarGo").addEventListener("click", function () { go($("dBarGo").dataset.act); });
  $("dBarAlt").addEventListener("click", function () { go($("dBarAlt").dataset.act); });
  $("dNote").addEventListener("blur", function () { if (piece()) setTimeout(function () { if (piece() && document.activeElement !== $("dNote")) panel(); }, 300); });
  function shut() { flush(); if (B.noMore) B.noMore(); cur = null; say(""); draw(); $("dSec").scrollIntoView({ block: "start" }); }
  $("dAll").addEventListener("click", function () { if (history.state && history.state.piece) history.back(); else shut(); });
  root.addEventListener("popstate", function (e) { var id = e.state && e.state.piece; if (id && pieces.some(function (p) { return p.id === id; })) open(id, true); else if (cur) shut(); });
  /* what the other person did shows without a reload: the shelf is read again every half minute, and when the page is looked at again */
  function refresh(force) {
    if (!role || busy) return;
    api({ op: "in" }).then(function (j) {
      if (!j.ok) return;
      var p = piece(), was = p && JSON.stringify([p.at, p.status, p.msgs.length, p.spec, p.art && p.art.at, p.more, p.ask]);
      pieces = j.pieces || []; sort();
      var q = piece(); if (cur && !q) { cur = null; say("This piece was removed."); draw(); return; }
      if (!q) { shelf(); return; }
      var now = JSON.stringify([q.at, q.status, q.msgs.length, q.spec, q.art && q.art.at, q.more, q.ask]); if (now === was && !force) { shelf(); return; }
      var artNew = !p || (q.art && q.art.at) !== (p.art && p.art.at) || JSON.stringify(q.more) !== JSON.stringify(p.more), layNew = !p || JSON.stringify(q.spec) !== JSON.stringify(p.spec) || q.status !== p.status;
      if (artNew && q.art) { delete B.imgs[akey(q)]; delete dirty[q.id]; open(q.id, true); return; }
      if (layNew && !dirty[q.id] && !saving) { siteSpec[q.id] = null; layFrom(q); }
      shelf(); if (document.activeElement !== $("dNote")) panel(); else { thread(q); bar(q); }
    });
  }
  setInterval(function () { if (!document.hidden) refresh(); }, 30000);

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
        if (!quiet) { $("dDoorSay").hidden = false; $("dDoorSay").textContent = j.error === "offline" ? "No connection. Try again." : linked ? "This link didn’t open the pieces. It may be old or cut short. Ask for a new one." : "This part is private. If you were sent a link, open that link. If it’s yours, sign in on your dashboard first, then come back."; $("dDoorLink").hidden = j.error === "offline" || linked; if (linked) { key = null; try { localStorage.removeItem(KEYNAME); } catch (e) {} } }
        return;
      }
      role = j.role; pieces = j.pieces || []; sort();
      try { if (role === "owner") localStorage.setItem(OWNER, "1"); } catch (e) {}
      $("dSec").hidden = false; $("dDoorSay").hidden = true; $("dDoorLink").hidden = true;
      $("dEnd").textContent = "The design you add to a piece, where you put it and the notes you leave are kept on the site so the two of you can both open them. Anything else you add or set stays on this device.";
      draw(); if (role === "owner") kept();
      api({ op: "printers" }).then(function (pj) { if (pj.ok && pj.printers.length) { printers = pj.printers; if (!printers.some(function (x) { return x.id === pid; })) pid = printers[0].id; edit = null; if (piece()) printRows(piece()); } });
      if (want && pieces.some(function (p) { return p.id === want; })) open(want);
      else if (!quiet) $("dSec").scrollIntoView({ block: "start", behavior: "smooth" });
      want = null;
    });
  }
  $("dOpen").addEventListener("click", function () { if (role) $("dSec").scrollIntoView({ block: "start", behavior: "smooth" }); else enter(false); });
  if (want || linked) enter(false); else if (key || wasOwner) enter(true);
  root.addEventListener("hashchange", function () { if (/[#&](designer|piece)=/.test(location.hash)) location.reload(); });   /* a link to one piece is someone opening the pieces */
})(typeof window !== "undefined" ? window : globalThis);
