/* /offbike/ (Dec 21, 2026). The password opens the artwork here in the browser (the files in /offbike/art/ are locked)
   and is never sent anywhere: the function gets a pass made from it. Answers go to /api/apparel under a random id this browser makes
   typed at the door, and are kept on this device too, so a dropped connection loses nothing. */
(function () {
  "use strict";
  var G = window.OFFBIKE || {};
  var $ = function (id) { return document.getElementById(id); };
  var KEEP = "cfc-offbike-1", DOC = "cfc-offbike-doc-1";
  var VN = { k: "Keep", m: "Maybe", p: "Pass" };
  var COLLS = [["joint", "CFC × HAÜS", "Both names, drawn as one graphic. Twelve pieces."], ["pop", "Pop-up", "The eight nearest to real. Each has a front and a back."], ["min", "Minimal", "Small marks. Four CFC, four HAÜS."], ["exp", "Experimental", "Big shapes and bike parts. Twelve CFC, eight HAÜS."], ["cfc", "CFC", "cycle for only."], ["haus", "HAÜS", "The shop name only."], ["collab", "Collab", "Both names, on purpose, two pieces."], ["retro", "Retro", "Pixel collectibles. Six CFC, four HAÜS."], ["orig", "Originals", "The first thirty, 01 to 30, with the shop name."], ["pre", "Pre-HAÜS", "The same thirty before the shop name went on. E01 to E30."], ["first", "First mockups", "The first eight garments."], ["study", "Graphic studies", "Thirty graphics with no garment under them."], ["early", "Earliest", "Sixty from the very first rounds. Lots of near twins."]];
  var CN = {}; COLLS.forEach(function (c) { CN[c[0]] = c[1]; });
  /* Dec 21, 2026 (Robert: "too complicated … leave all the rest in the archive"): the page asks about the newest three
     sets only. Everything earlier is the Archive: looked through, never asked about. DROP takes a piece out by id. */
  var NEWSETS = { joint: 1, pop: 1, min: 1, exp: 1 }, DROP = {};
  /* Later the same day (Robert, asked which pieces should go back into the vote: "Everything"; "not lose what people
     have voted on and left comments"): every piece is asked about again. ASK_ALL is the one switch; NEWSETS stays for
     the day he narrows it again. Answers and notes are kept by piece id, so nothing anyone gave was lost either way. */
  var ASK_ALL = true;
  var isNew = function (d) { return (ASK_ALL || NEWSETS[d[1]] === 1) && !DROP[d[0]]; };
  var D = [], B = [], ID = {}, N = 0, NN = 0;
  var aes = null, tok = "", name = "", owner = false;
  var me = { v: {}, n: {} }, dirty = false, saving = false, saveT = 0, noteT = 0, online = true;
  var view = "vote", coll = "all", stf = "all", at = -1, side = 0, trail = [], pcur = 0, pside = 0, res = null;
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var hex = function (u) { return Array.prototype.map.call(u, function (b) { return (b < 16 ? "0" : "") + b.toString(16); }).join(""); };
  var unhex = function (s) { var u = new Uint8Array(s.length / 2); for (var i = 0; i < u.length; i++) u[i] = parseInt(s.substr(i * 2, 2), 16); return u; };
  var pad2 = function (n) { return (n < 10 ? "0" : "") + n; };
  /* no name is asked: this browser makes itself a random id once, and its answers are kept under it */
  var WHO = "cfc-offbike-who-1";
  function whoAmI() { var w = ""; try { w = localStorage.getItem(WHO) || ""; } catch (e) { /* private mode */ } if (!/^[0-9a-f]{24}$/.test(w)) { w = hex(crypto.getRandomValues(new Uint8Array(12))); try { localStorage.setItem(WHO, w); } catch (e) { /* private mode */ } } return w; }

  /* ---------- the lock ---------- */
  function derive(pass) {
    return crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveBits"]).then(function (km) {
      return crypto.subtle.deriveBits({ name: "PBKDF2", salt: unhex(G.salt), iterations: G.iter, hash: "SHA-256" }, km, 512);
    }).then(function (b) { return new Uint8Array(b); });
  }
  function take(bits) {
    tok = hex(bits.slice(32));
    return crypto.subtle.importKey("raw", bits.slice(0, 32), "AES-GCM", false, ["decrypt"]).then(function (k) { aes = k; });
  }
  function unlock(path) {
    return fetch(path).then(function (r) { if (!r.ok) throw new Error("fetch"); return r.arrayBuffer(); }).then(function (buf) {
      var u = new Uint8Array(buf);
      return crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12) }, aes, u.slice(12));
    });
  }
  var boards = {};
  function board(i) {
    if (!boards[i]) boards[i] = unlock("/offbike/art/b-" + pad2(i) + ".bin?v=" + G.v).then(function (buf) { return URL.createObjectURL(new Blob([buf], { type: "image/jpeg" })); })
      .catch(function (e) { delete boards[i]; throw e; });
    return boards[i];
  }
  function box(v) {
    var W = B[v[0]][0], H = B[v[0]][1];
    return '<span class="cb" data-b="' + v[0] + '" style="aspect-ratio:' + v[3] + "/" + v[4] + ";background-size:" + (W / v[3] * 100).toFixed(3) + "% " + (H / v[4] * 100).toFixed(3) + "%;background-position:" +
      (W === v[3] ? 0 : (v[1] / (W - v[3]) * 100).toFixed(3)) + "% " + (H === v[4] ? 0 : (v[2] / (H - v[4]) * 100).toFixed(3)) + '%"></span>';
  }
  function fill(el) { var i = +el.dataset.b; el.removeAttribute("data-b"); board(i).then(function (u) { el.style.backgroundImage = "url(" + u + ")"; }).catch(function () { el.setAttribute("data-b", i); }); }
  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); fill(e.target); } }); }, { rootMargin: "600px" }) : null;
  function paint(root, now) { root.querySelectorAll(".cb[data-b]").forEach(function (el) { if (now || !io) fill(el); else io.observe(el); }); }

  /* ---------- final picks (Dec 26, 2026) ----------
     Robert's own two selections, shown over the All view. Not the result of a vote and no part of it: they are not in
     the catalog, have no id, and nothing can be answered or noted about them, so no count, answer or saved place moves.
     The list and the pictures are locked like the rest (tools/offbike/picks.js → art/f-*.bin). Each card asks for one
     picture: the small WebP or the full one by the card's real size, and the JPEG if this browser can't show WebP. */
  var F = [], fin = -1, fpics = {};
  function finals() {
    return unlock("/offbike/art/f-picks.bin?v=" + G.v).then(function (buf) {
      var j = JSON.parse(new TextDecoder().decode(buf)); F = Array.isArray(j.picks) ? j.picks : [];
    }).catch(function () { F = []; });
  }
  function fpic(key, kind) {
    var id = key + (kind === "jpg" ? "" : "-" + kind);
    if (!fpics[id]) fpics[id] = unlock("/offbike/art/f-" + id + ".bin?v=" + G.v).then(function (buf) { return URL.createObjectURL(new Blob([buf], { type: kind === "jpg" ? "image/jpeg" : "image/webp" })); })
      .catch(function (e) { delete fpics[id]; throw e; });
    return fpics[id];
  }
  function fshow(im, key, kind) {
    im.onerror = kind === "jpg" ? null : function () { fshow(im, key, "jpg"); };
    fpic(key, kind).then(function (u) { im.src = u; }).catch(function () { if (kind !== "jpg") fshow(im, key, "jpg"); });
  }
  function drawFinals() {
    var el = $("oFinal"), on = view === "gal" && F.length > 0; el.hidden = !on; if (!on) return;
    var grid = $("oFinalGrid");
    if (grid.childElementCount !== F.length) {
      grid.innerHTML = F.map(function (p, k) {
        return '<button type="button" class="o-p o-fin" data-f="' + k + '" aria-label="Open ' + esc(p.name) + '"><span class="ph"><img alt="' + esc(p.alt) + '" width="' + (+p.size || 1254) + '" height="' + (+p.size || 1254) + '" decoding="async"></span>' +
          '<span class="tx"><b>' + esc(p.name) + "</b><span>" + esc(p.caption) + "</span></span></button>";
      }).join("");
    }
    grid.querySelectorAll("img").forEach(function (im, k) {
      if (im.dataset.on) return; im.dataset.on = "1";
      var px = im.getBoundingClientRect().width * (window.devicePixelRatio || 1);
      fshow(im, F[k].key, px > 700 ? "1254" : "640");
    });
  }
  function openFinal(k) {
    fin = k; var p = F[k], im = new Image();
    im.alt = p.alt; im.width = im.height = +p.size || 1254; fshow(im, p.key, "1254");
    $("oVn").textContent = "Final pick"; $("oZin").innerHTML = ""; $("oZin").appendChild(im); $("oZoom").classList.remove("z"); $("oZhint").textContent = "Tap the picture to zoom";
    $("oVd").textContent = p.name; $("oVs").textContent = p.caption; $("oVflags").innerHTML = "";
    $("oSheet").hidden = true; $("oPfb").hidden = true; $("oPacts").hidden = true; $("oNote").parentNode.hidden = true;
    $("oSave").hidden = false; $("oSaveSay").textContent = "";
    $("oStudio").hidden = !(p.code && (owner || designerKey())); $("oStudioSay").textContent = "";
    $("oPrev").hidden = $("oNext").hidden = F.length < 2;
    $("oPop").hidden = false; $("oShade").hidden = false; $("oPop").scrollTop = 0; document.body.style.overflow = "hidden";
  }

  /* Dec 26, 2026 (Robert: "make it easy for benson to get the files he needs"): the pick's original picture, lossless,
     handed over as a file. Opened in this browser from its locked file; nothing is sent. */
  function saveFinal() {
    var p = F[fin]; if (!p) return;
    var name = (p.code ? p.code + "-" : "") + p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".png";
    $("oSaveSay").textContent = "Getting the picture…";
    unlock("/offbike/art/f-" + p.key + "-src.bin?v=" + G.v).then(function (buf) {
      var a = document.createElement("a"), u = URL.createObjectURL(new Blob([buf], { type: "image/png" }));
      a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
      $("oSaveSay").textContent = "Saved as " + name + ".";
    }).catch(function () { $("oSaveSay").textContent = "That didn’t come through. Try again."; });
  }

  /* ---------- the door ---------- */
  function api(op, extra) {
    var body = { op: op, tok: tok, who: name }; for (var k in (extra || {})) body[k] = extra[k];
    return fetch("/api/apparel", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return { ok: false, error: "server" }; }); });
  }
  function gateSay(t) { var p = $("oGateSay"); p.textContent = t || ""; p.hidden = !t; }
  function showGate() { $("oApp").hidden = true; $("oOut").hidden = true; $("oGate").hidden = false; }
  function local() { try { var d = JSON.parse(localStorage.getItem(DOC)); if (d && d.key === name) return d; } catch (e) { /* none */ } return null; }
  function keepLocal() { try { localStorage.setItem(DOC, JSON.stringify({ key: name, v: me.v, n: me.n, dirty: dirty })); } catch (e) { /* private mode */ } }
  function clean(d) { var o = { v: {}, n: {} }; d = d || {}; for (var a in (d.v || {})) if (a in ID && VN[d.v[a]]) o.v[a] = d.v[a]; for (var b in (d.n || {})) if (b in ID && typeof d.n[b] === "string" && d.n[b]) o.n[b] = d.n[b].slice(0, 600); return o; }

  function enter(bits, fromForm) {
    name = whoAmI();
    return take(bits).then(function () { return unlock("/offbike/art/catalog.bin?v=" + G.v); }).then(function (buf) {
      var cat = JSON.parse(new TextDecoder().decode(buf));
      D = cat.designs; B = cat.boards; N = D.length; NN = D.filter(isNew).length; ID = {}; D.forEach(function (d, i) { ID[d[0]] = i; });
      try { localStorage.setItem(KEEP, JSON.stringify({ bits: hex(bits) })); } catch (e) { /* private mode */ }
      finals().then(function () { if (aes) drawFinals(); });
      var mine = local(); me = clean(mine); dirty = !!(mine && mine.dirty);
      $("oGate").hidden = true; $("oApp").hidden = false; $("oOut").hidden = false; $("oPw").value = "";
      ["J01", "J05", "J09"].forEach(function (id, k) { if (id in ID) $("oH" + (k + 1)).innerHTML = box(D[ID[id]][6][0]); });
      paint($("oApp"), true);
      $("oCount").textContent = "2027 · " + NN + " pieces";
      $("oIntro").textContent = NN === N ? "All " + NN + " pieces, starting with the twelve CFC × HAÜS ones. One at a time: Pass, Maybe or Keep. What you already answered is still here." : "The " + NN + " newest pieces, starting with the twelve CFC × HAÜS ones. One at a time: Pass, Maybe or Keep. Everything earlier is in the Archive, to look through.";
      draw(); status();
      return api("in").then(function (r) {
        if (r && r.ok) {
          online = true; owner = !!r.owner;
          var server = clean(r.doc);
          if (dirty) { for (var a in me.v) server.v[a] = me.v[a]; for (var b in me.n) server.n[b] = me.n[b]; me = server; save(); }
          else { me = server; keepLocal(); }
          if (view === "vote" && !trail.length) at = -1;
          draw();
        } else online = false;
        status();
      }).catch(function () { online = false; status(); });
    }).catch(function () {
      aes = null; tok = "";
      if (fromForm) gateSay("That code didn’t open it. Check it and try again."); else { try { localStorage.removeItem(KEEP); } catch (e) { /* none */ } }
      showGate();
    });
  }
  function signOut() { try { localStorage.removeItem(KEEP); } catch (e) { /* none */ } F = []; $("oFinalGrid").innerHTML = ""; $("oFinal").hidden = true; aes = null; tok = ""; owner = false; res = null; showGate(); }
  function status() {
    $("oStat").textContent = !online ? "Can’t reach the site right now. Your answers are held on this phone and will send when it’s back."
      : dirty || saving ? "Saving…" : "Saved. Your place is kept on this phone.";
  }
  function save() {
    dirty = true; keepLocal(); status(); clearTimeout(saveT);
    saveT = setTimeout(function send() {
      if (saving) { saveT = setTimeout(send, 400); return; }
      saving = true; dirty = false;
      api("save", { doc: me }).then(function (r) { saving = false; if (r && r.ok) online = true; else { dirty = true; online = false; } keepLocal(); status(); })
        .catch(function () { saving = false; dirty = true; online = false; keepLocal(); status(); });
    }, 450);
  }
  addEventListener("online", function () { if (dirty && aes) save(); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && dirty && aes) save(); });

  /* ---------- one at a time ---------- */
  var inColl = function (d) { return view === "arc" ? !isNew(d) && (coll === "all" || d[1] === coll) : isNew(d); };
  function queue() { var q = []; D.forEach(function (d, i) { if (inColl(d)) q.push(i); }); return q; }
  function nextOpen(from) { var q = queue(), k = q.indexOf(from); for (var s = 1; s <= q.length; s++) { var i = q[(k + s + q.length) % q.length]; if (!me.v[D[i][0]]) return i; } return -1; }
  function first() { var q = queue(); at = -1; for (var j = 0; j < q.length; j++) if (!me.v[D[q[j]][0]]) { at = q[j]; break; } side = 0; showVote(); }
  function flags(d, pop) {
    var h = "";
    if (d[5] & 1) h += pop ? '<p class="o-vf pk">“It changed me.” is coming off the clothes. If this one is chosen, the wording gets replaced.</p>' : '<i class="o-fl">Copy to be replaced</i>';
    if (d[5] & 2) h += pop ? '<p class="o-vf">From the archive. If it is chosen, it gets redrawn to today’s rules: the real logo and one or two flat colors.</p>' : '<i class="o-fl q">Archive</i>';
    if (pop && d[7]) h += '<p class="o-vf">' + esc(d[7]) + "</p>";
    return h;
  }
  function showVote() {
    var q = queue(), voted = q.filter(function (i) { return me.v[D[i][0]]; }).length;
    $("oPn").textContent = voted; $("oPt").textContent = "of " + q.length + " done";
    $("oPl").textContent = (q.length - voted) + " to go"; $("oPb").style.width = (q.length ? voted / q.length * 100 : 0) + "%";
    var none = at < 0; $("oCard").hidden = none; $("oDone").hidden = !none;
    if (none) { var k = q.filter(function (i) { return me.v[D[i][0]] === "k"; }).length; $("oDoneP").textContent = "You’ve been through all " + q.length + ". " + k + " kept. Change any answer under All " + q.length + "."; return; }
    var d = D[at], id = d[0], v = me.v[id];
    if (side >= d[6].length) side = 0;
    $("oBox").innerHTML = box(d[6][side]); paint($("oBox"), true);
    $("oFb").hidden = d[6].length < 2; $("oFb").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", +b.dataset.s === side); });
    $("oStamp").hidden = !v; $("oStamp").textContent = v ? VN[v] : ""; $("oStamp").className = "o-stamp " + (v || "");
    $("oMeta").innerHTML = "<b>" + esc(id) + " " + esc(d[3]) + "</b><span>" + esc(CN[d[1]]) + " · " + esc(d[2]) + (d[4] ? " · " + esc(d[4]) : "") + "</span>" + flags(d, false);
    $("oActs").querySelectorAll("button").forEach(function (b) { b.classList.toggle("cur", b.dataset.v === v); });
    $("oUndo").disabled = !trail.length;
    var nx = nextOpen(at); if (nx >= 0 && nx !== at) board(D[nx][6][0][0]).catch(function () { /* next time */ });
  }
  function cast(id, v, toggle) { if (toggle && me.v[id] === v) delete me.v[id]; else me.v[id] = v; save(); }

  /* ---------- gallery, results, the frame ---------- */
  function card(i) {
    var d = D[i], id = d[0], v = me.v[id];
    return '<button type="button" class="o-p" data-i="' + i + '" data-v="' + (v || "") + '" aria-label="Open ' + esc(id) + '"><span class="ph">' + box(d[6][0]) + (v && isNew(d) ? '<span class="vt t' + v + '">' + VN[v] + "</span>" : "") + "</span>" +
      '<span class="tx"><b>' + esc(id) + " " + esc(d[3]) + "</b><span>" + esc(d[2]) + (d[4] ? " · " + esc(d[4]) : "") + (me.n[id] ? " · note" : "") + "</span>" + (d[5] & 1 ? '<i class="o-fl">Copy to be replaced</i>' : "") + "</span></button>";
  }
  function frame() {
    var voted = 0, kept = 0; D.forEach(function (d) { if (isNew(d) && me.v[d[0]]) { voted++; if (me.v[d[0]] === "k") kept++; } });
    if (view === "res" && !owner) view = "vote";
    var tabs = [["vote", "Vote", ""], ["gal", "All " + NN, ""]]; if (N > NN) tabs.push(["arc", "Archive", N - NN]); else if (view === "arc") view = "gal"; if (owner) tabs.push(["res", "Results", ""]);
    $("oViews").innerHTML = tabs.map(function (t) { return '<button type="button" data-v="' + t[0] + '" aria-pressed="' + (view === t[0]) + '">' + t[1] + "<i>" + t[2] + "</i></button>"; }).join("");
    $("oColls").hidden = view !== "arc";
    $("oColls").innerHTML = [["all", "All", N - NN]].concat(COLLS.map(function (c) { return [c[0], c[1], D.filter(function (d) { return d[1] === c[0] && !isNew(d); }).length]; })).filter(function (c) { return c[2]; })
      .map(function (c) { return '<button type="button" data-c="' + c[0] + '" aria-pressed="' + (coll === c[0]) + '">' + c[1] + "<i>" + c[2] + "</i></button>"; }).join("");
    var sc = { all: 0, k: 0, m: 0, p: 0, o: 0 }; D.filter(inColl).forEach(function (d) { sc.all++; sc[me.v[d[0]] || "o"]++; });
    $("oStats").hidden = true; stf = "all";
    $("oStats").innerHTML = [["all", "Everything"], ["k", "Keep"], ["m", "Maybe"], ["p", "Pass"], ["o", "Not yet"]].map(function (s) { return '<button type="button" data-s="' + s[0] + '" aria-pressed="' + (stf === s[0]) + '">' + s[1] + "<i>" + sc[s[0]] + "</i></button>"; }).join("");
    $("oTally").innerHTML = "<b>" + voted + "</b> of " + NN + " done · <b>" + kept + "</b> kept";
  }
  function draw() {
    frame(); drawFinals();
    $("oVote").hidden = view !== "vote"; $("oRails").hidden = view !== "gal" && view !== "arc"; $("oResults").hidden = view !== "res"; $("oNone").hidden = true;
    if (view === "vote") { if (at < 0 || !inColl(D[at]) || (me.v[D[at][0]] && !trail.length)) first(); else showVote(); return; }
    if (view === "gal" || view === "arc") {
      var html = "", n = 0;
      /* Robert, Dec 21, 2026: the experimental ones sit under CFC and HAÜS, not in one mixed row */
      var groups = []; COLLS.forEach(function (c) {
        if (view === "gal" && c[0] === "exp") { groups.push(["exp", "Experimental · CFC", "Big shapes and bike parts. cycle for only.", "CFC"]); groups.push(["exp", "Experimental · HAÜS", "Big shapes and bike parts. The shop name.", "HAÜS"]); }
        else groups.push(c);
      });
      groups.forEach(function (c) {
        var list = []; D.forEach(function (d, i) { if (d[1] === c[0] && (!c[3] || d[2] === c[3]) && inColl(d) && (stf === "all" || (stf === "o" ? !me.v[d[0]] : me.v[d[0]] === stf))) list.push(i); });
        if (!list.length) return;
        html += '<section class="o-rail ' + (n++ % 2 ? "l" : "") + '"><h2>' + c[1] + '<b></b></h2><p class="sub">' + c[2] + '</p><div class="o-rack">' + list.map(card).join("") + "</div></section>";
      });
      $("oRails").innerHTML = html; $("oNone").hidden = !!n; paint($("oRails"), false); return;
    }
    results();
  }
  function results() {
    var el = $("oResults");
    if (!res) { el.innerHTML = '<div class="o-rank"><h2>Results</h2><p class="h">Loading…</p></div>'; api("results").then(function (r) { res = r && r.ok ? r : { people: [], rows: [], failed: true }; if (view === "res") results(); }).catch(function () { res = { people: [], rows: [], failed: true }; if (view === "res") results(); }); return; }
    res.people.forEach(function (p, i) { p.label = "Person " + (i + 1); });
    var rows = res.rows.filter(function (r) { return r.id in ID && inColl(D[ID[r.id]]); }), np = res.people.length;
    var notes = []; res.people.forEach(function (p) { for (var id in (p.notes || {})) if (id in ID && inColl(D[ID[id]])) notes.push([id, p.label, p.notes[id]]); });
    el.innerHTML = '<div class="o-rank"><h2>Results</h2><p class="h">' + (res.failed ? "Couldn’t load them. Sign in on the dashboard, then open this tab again." : np + (np === 1 ? " person has" : " people have") + " answered. Only you see this tab. Keep counts 2, Maybe 1, Pass 0, averaged. Nothing here approves a design.") + "</p>" +
      rows.map(function (r, i) { var d = D[ID[r.id]]; return '<button type="button" class="o-row" data-i="' + ID[r.id] + '"><span class="no">' + (i + 1) + '</span><span class="th">' + box(d[6][0]) + '</span><span class="nm"><b>' + esc(d[0]) + " " + esc(d[3]) + "</b><span>" + esc(CN[d[1]]) + " · " + esc(d[2]) + '</span></span><span class="av"><b>' + Number(r.score).toFixed(1) + "</b><span>" + (+r.k) + " keep · " + (+r.m) + " maybe · " + (+r.p) + " pass</span></span></button>"; }).join("") +
      (np ? '<h2>Who has answered</h2><ul class="o-who">' + res.people.map(function (p) { return "<li><span>" + esc(p.label) + "</span><span>" + Math.min(+p.answered, NN) + " of " + NN + "</span></li>"; }).join("") + "</ul>" : "") +
      (notes.length ? '<h2>Notes</h2><ul class="o-who">' + notes.map(function (x) { return "<li><span><b>" + esc(x[0]) + "</b> " + esc(x[2]) + "</span><span>" + esc(x[1]) + "</span></li>"; }).join("") + "</ul>" : "") + "</div>";
    paint(el, false);
  }

  /* ---------- the pop-up ---------- */
  function popPic() {
    var d = D[pcur]; $("oZin").innerHTML = box(d[6][pside]); paint($("oZin"), true); $("oZoom").classList.remove("z");
    $("oSheet").dataset.on = ""; $("oSheet").textContent = "See the full sheet"; $("oZhint").textContent = "Tap the picture to zoom";
    $("oPfb").hidden = d[6].length < 2; $("oPfb").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", +b.dataset.s === pside); });
  }
  function popState() { var v = me.v[D[pcur][0]]; $("oPacts").querySelectorAll("button").forEach(function (b) { b.classList.toggle("cur", b.dataset.v === v); }); }
  function open(i, s) {
    fin = -1; $("oSheet").hidden = false; $("oSave").hidden = true; $("oSaveSay").textContent = ""; $("oPrev").hidden = $("oNext").hidden = false;
    pcur = i; pside = s || 0; var d = D[i];
    $("oVn").textContent = d[0]; popPic(); $("oVd").textContent = d[3]; $("oVs").textContent = CN[d[1]] + " · " + d[2] + (d[4] ? " · " + d[4] : "");
    $("oVflags").innerHTML = flags(d, true); $("oNote").value = me.n[d[0]] || ""; popState();
    $("oPacts").hidden = !isNew(d); $("oNote").parentNode.hidden = !isNew(d);
    $("oStudio").hidden = !(owner || designerKey()); $("oStudioSay").textContent = "";
    $("oPop").hidden = false; $("oShade").hidden = false; $("oPop").scrollTop = 0; document.body.style.overflow = "hidden";
  }
  /* Dec 21, 2026 (Robert: "Run me through how I go from the vote page to the designer page with that design"; "easy
     colaberation"): one tap puts this piece on the studio's shelf and opens it there. Only for him (signed in) and the
     designer (whose browser holds the studio's private link); nobody else sees the button. */
  function designerKey() { try { return localStorage.getItem("cfc-designer") || ""; } catch (e) { return ""; } }
  function toStudio() {
    var d = D[pcur], body = fin >= 0 ? { op: "add", code: F[fin].code, name: F[fin].name.slice(0, 60) } : { op: "add", code: d[0], name: [d[3], d[4]].filter(Boolean).join(", ").slice(0, 60) }, k = designerKey(); if (k) body.key = k;
    $("oStudioSay").textContent = "Sending it to the studio…";
    fetch("/api/studio", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (j && j.ok && j.piece) location.href = "/offbike/studio/#piece=" + j.piece.id; else $("oStudioSay").textContent = j && j.error === "sign-in" ? "Sign in on the dashboard first, or open your studio link again." : "That didn’t go through. Try again."; })
      .catch(function () { $("oStudioSay").textContent = "No connection. Try again."; });
  }
  function shut() { fin = -1; $("oPop").hidden = true; $("oShade").hidden = true; document.body.style.overflow = ""; if (view === "vote") { frame(); showVote(); } else if (view === "gal" || view === "arc") draw(); else frame(); }

  /* ---------- wiring ---------- */
  $("oForm").addEventListener("submit", function (e) {
    e.preventDefault(); var p = $("oPw").value.trim();
    if (!p) { gateSay("Add the code Robert sent you."); return; }
    if (!(window.crypto && crypto.subtle)) { gateSay("This browser can’t open the page. Try Safari or Chrome."); return; }
    gateSay("Opening…");
    derive(p).then(function (bits) { return enter(bits, true); }).catch(function () { gateSay("That code didn’t open it. Check it and try again."); });
  });
  $("oOut").onclick = signOut;
  $("oViews").onclick = function (e) { var b = e.target.closest("button"); if (b) { view = b.dataset.v; coll = "all"; if (view === "res") res = null; draw(); } };
  $("oColls").onclick = function (e) { var b = e.target.closest("button"); if (b) { coll = b.dataset.c; trail = []; at = -1; draw(); document.querySelector(".o-nav").scrollIntoView(); } };
  $("oStats").onclick = function (e) { var b = e.target.closest("button"); if (b) { stf = b.dataset.s; draw(); } };
  $("oActs").onclick = function (e) {
    var b = e.target.closest("button"); if (!b || at < 0 || $("oStage").classList.contains("go")) return; var here = at;
    cast(D[here][0], b.dataset.v, false); trail.push(here); if (trail.length > 60) trail.shift();
    $("oStamp").hidden = false; $("oStamp").textContent = VN[b.dataset.v]; $("oStamp").className = "o-stamp " + b.dataset.v; $("oStage").classList.add("go"); frame();
    setTimeout(function () { $("oStage").classList.remove("go"); at = nextOpen(here); side = 0; showVote(); }, 230);
  };
  $("oUndo").onclick = function () { if (!trail.length) return; at = trail.pop(); side = 0; showVote(); };
  $("oSkip").onclick = function () { if (at < 0) return; var q = queue(), k = q.indexOf(at); for (var s = 1; s < q.length; s++) { var i = q[(k + s) % q.length]; if (!me.v[D[i][0]]) { at = i; side = 0; showVote(); return; } } };
  $("oFb").onclick = function (e) { var b = e.target.closest("button"); if (b) { side = +b.dataset.s; showVote(); } };
  $("oBigger").onclick = function (e) { e.stopPropagation(); if (at >= 0) open(at, side); };
  $("oBox").onclick = function () { if (at >= 0) open(at, side); };
  $("oDoneGal").onclick = function () { view = "gal"; draw(); document.querySelector(".o-nav").scrollIntoView(); };
  $("oRails").onclick = function (e) { var p = e.target.closest(".o-p"); if (p) open(+p.dataset.i); };
  $("oFinalGrid").onclick = function (e) { var p = e.target.closest(".o-fin"); if (p) openFinal(+p.dataset.f); };
  $("oResults").onclick = function (e) { var p = e.target.closest("[data-i]"); if (p) open(+p.dataset.i); };
  $("oPacts").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; cast(D[pcur][0], b.dataset.v, true); popState(); frame(); };
  $("oPfb").onclick = function (e) { var b = e.target.closest("button"); if (b) { pside = +b.dataset.s; popPic(); } };
  $("oClose").onclick = shut; $("oShade").onclick = shut;
  $("oStudio").onclick = toStudio;
  $("oSave").onclick = saveFinal;
  function order() { if (view === "gal" || view === "arc") return Array.prototype.map.call(document.querySelectorAll("#oRails .o-p"), function (p) { return +p.dataset.i; }); return queue(); }
  $("oPrev").onclick = function () { if (fin >= 0) { openFinal((fin + F.length - 1) % F.length); return; } var o = order(), k = Math.max(0, o.indexOf(pcur)); open(o[(k + o.length - 1) % o.length]); };
  $("oNext").onclick = function () { if (fin >= 0) { openFinal((fin + 1) % F.length); return; } var o = order(), k = o.indexOf(pcur); open(o[(k + 1) % o.length]); };
  $("oZin").onclick = function (e) {
    var z = $("oZoom"), r = $("oZin").getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    z.classList.toggle("z");
    if (z.classList.contains("z")) { var n = $("oZin").getBoundingClientRect(); z.scrollLeft = fx * n.width - z.clientWidth / 2; z.scrollTop = fy * n.height - z.clientHeight / 2; $("oZhint").textContent = "Drag to look around. Tap to zoom out."; }
    else $("oZhint").textContent = "Tap the picture to zoom";
  };
  $("oSheet").onclick = function () {
    var b = $("oSheet"), d = D[pcur]; if (b.dataset.on) { popPic(); return; }
    board(d[6][pside][0]).then(function (u) { var im = new Image(); im.alt = "The full sheet for " + d[0]; im.src = u; $("oZin").innerHTML = ""; $("oZin").appendChild(im); b.dataset.on = "1"; b.textContent = "Back to " + d[0]; $("oZoom").classList.add("z"); $("oZoom").scrollLeft = 0; $("oZoom").scrollTop = 0; $("oZhint").textContent = "Drag to look around the sheet."; });
  };
  $("oNote").oninput = function (e) { var id = D[pcur][0], v = e.target.value.trim().slice(0, 600); if (v) me.n[id] = v; else delete me.n[id]; clearTimeout(noteT); noteT = setTimeout(save, 700); };
  addEventListener("keydown", function (e) { if ($("oPop").hidden || e.target === $("oNote")) return; if (e.key === "Escape") shut(); if (e.key === "ArrowRight") $("oNext").click(); if (e.key === "ArrowLeft") $("oPrev").click(); });

  /* ---------- start ---------- */
  var kept = null; try { kept = JSON.parse(localStorage.getItem(KEEP)); } catch (e) { /* none */ }
  if (kept && /^[0-9a-f]{128}$/.test(kept.bits || "") && window.crypto && crypto.subtle) enter(unhex(kept.bits), false);
  else showGate();
})();
