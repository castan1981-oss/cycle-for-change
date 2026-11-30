/* /dashboard/ (Nov 29, 2026). One sign-in (it's /training/'s), one page of blocks, eight at most. The blocks and their
   links come from /api/dash after sign-in; nothing private is in this file. The first block, Made, holds every post,
   reel and graphic Claude has made: it opens here and shares straight from here, so nothing has to go through Photos. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var view = $("dView"), say = $("dSay");
  var S = { blocks: [], made: { total: 0, fresh: 0, waiting: 0 }, items: null, master: null, prs: null, files: {}, urls: [], tab: "fresh" };
  var REPO = "castan1981-oss/cycle-for-change";

  function el(tag, attrs, kids) {
    var n = document.createElement(tag), k;
    for (k in attrs || {}) {
      if (attrs[k] == null || attrs[k] === false) continue;
      if (k === "text") n.textContent = attrs[k];
      else if (k === "on") for (var e in attrs.on) n.addEventListener(e, attrs.on[e]);
      else n.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }
  function api(body) {
    return fetch("/api/dash", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { j.status = r.status; return j; }); });
  }
  function tell(msg, bad) { say.textContent = msg || ""; say.hidden = !msg; if (bad) say.setAttribute("data-bad", ""); else say.removeAttribute("data-bad"); }
  function day(iso) { try { return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" }); } catch (_) { return ""; } }
  function size(n) { return n >= 1048576 ? (Math.round(n / 104857.6) / 10) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }
  var KIND = { post: "Post", carousel: "Carousel", reel: "Reel", story: "Story", graphic: "Graphic", video: "Video", other: "File" };
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }

  // ---- the door ----
  function door(show) { $("dSign").hidden = !show; $("dApp").hidden = show; $("dOut").hidden = show; }
  function start() {
    return api({ op: "home" }).then(function (j) {
      if (!j.ok) { door(true); if (j.status === 403) signSay("This sign-in is for Training only."); return; }
      S.blocks = j.blocks || []; S.made = j.made; S.masterAt = j.master && j.master.t;
      door(false); route();
    }).catch(function () { door(true); signSay("Couldn't reach the site. Try again."); });
  }
  function signSay(msg) { var p = $("dSignForm").querySelector(".d-say"); p.textContent = msg; p.hidden = !msg; p.setAttribute("data-bad", ""); }
  $("dSignForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var btn = this.querySelector("button"); btn.disabled = true; signSay("");
    fetch("/api/training", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ op: "login", who: "robert", password: $("dPw").value }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        btn.disabled = false;
        if (j.ok) { $("dPw").value = ""; return start(); }
        signSay(j.error === "wait" ? "Too many tries. Wait fifteen minutes." : "That password didn't work.");
      }).catch(function () { btn.disabled = false; signSay("Couldn't reach the site. Try again."); });
  });
  $("dOut").addEventListener("click", function () {
    fetch("/api/training", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ op: "logout" }) })
      .then(function () { S.items = null; S.files = {}; location.hash = ""; door(true); });
  });

  // ---- where we are ----
  function route() {
    freeUrls(); tell("");
    var h = location.hash.replace(/^#\/?/, "").split("/");
    view.textContent = "";
    if (h[0] === "b") { var b = S.blocks.filter(function (x) { return x.id === h[1]; })[0]; if (b) return block(b); }
    if (h[0] === "m" && h[1]) return item(h[1]);
    home();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  function freeUrls() { S.urls.forEach(function (u) { try { URL.revokeObjectURL(u); } catch (_) {} }); S.urls = []; }
  function back(to, label) { return el("a", { class: "d-back", href: to, text: "← " + label }); }

  // ---- the page of blocks ----
  function home() {
    var grid = el("div", { class: "d-blocks" });
    S.blocks.forEach(function (b) {
      var n = null;
      if (b.view === "made") n = el("span", { class: "d-block-n" }, [String(S.made.fresh), el("small", { text: "not posted yet" })]);
      else if (b.view === "approval") { var w = S.made.waiting + (S.prs ? S.prs.length : 0); n = w ? el("span", { class: "d-block-n", "data-hot": true, text: String(w) }) : el("span", { class: "d-block-n" }); }
      else n = el("span", { class: "d-block-n" });
      grid.appendChild(el("a", { class: "d-block", href: "#/b/" + b.id }, [n, el("div", {}, [el("b", { text: b.name }), b.line ? el("span", { text: b.line }) : null])]));
    });
    view.appendChild(grid);
    if (!S.prs) pulls().then(function () { if (!location.hash.replace(/^#\/?/, "")) { view.textContent = ""; home(); } });
  }

  function top(b) {
    view.appendChild(back("#/", "All blocks"));
    view.appendChild(el("div", { class: "d-top" }, [el("h1", { text: b.name }), b.line ? el("p", { text: b.line }) : null]));
  }
  function block(b) {
    top(b);
    if (b.view === "made") made();
    else if (b.view === "approval") approval();
    else if (b.view === "master") master();
    if (b.rows && b.rows.length) links(b.rows);
    window.scrollTo(0, 0);
  }
  function links(rows) {
    var ul = null, group = null, claude = false;
    rows.forEach(function (r) {
      if (!ul || r.group !== group) {
        group = r.group;
        if (group) view.appendChild(el("h2", { class: "d-group", text: group }));
        ul = el("ul", { class: "d-rows" }); view.appendChild(ul);
      }
      var out = /^https:/.test(r.href), inClaude = /^https:\/\/claude\.ai\//.test(r.href);
      if (inClaude) claude = true;
      ul.appendChild(el("li", {}, [el("a", { class: "d-row", href: r.href, target: out ? "_blank" : null, rel: out ? "noopener" : null },
        [el("span", {}, [el("b", { text: r.name }), r.line ? el("small", { text: r.line }) : null]), inClaude ? el("i", { text: "Claude" }) : null])]));
    });
    if (claude) view.appendChild(el("p", { class: "d-small d-pad", text: "The ones marked Claude open in the Claude app." }));
  }

  // ---- Made ----
  function loadItems(force) {
    if (S.items && !force) return Promise.resolve(S.items);
    return api({ op: "made-list" }).then(function (j) { if (!j.ok) throw new Error(j.error); S.items = j.items; S.made = j.made; return S.items; });
  }
  function thumb(it) {
    if (it.thumb) return el("img", { class: "d-thumb", src: "/api/dash?op=thumb&id=" + it.id, alt: "", loading: "lazy", width: 68, height: 68 });
    return el("span", { class: "d-thumb d-thumb--none", text: KIND[it.kind] || "File" });
  }
  function itemRow(it) {
    var tag = it.ask && it.ok === null ? el("i", { class: "d-tag", text: "Needs your OK" }) : it.posted ? el("i", { text: "Posted" }) : null;
    var n = it.files.length;
    return el("li", {}, [el("a", { class: "d-row", href: "#/m/" + it.id }, [thumb(it),
      el("span", {}, [el("b", { text: it.title }), el("small", { text: (KIND[it.kind] || "File") + " · " + day(it.t) + (n > 1 ? " · " + n + " files" : "") })]), tag])]);
  }
  function made() {
    var tabs = el("div", { class: "d-tabs" }), box = el("div");
    [["fresh", "Not posted"], ["all", "Everything"]].forEach(function (t) {
      tabs.appendChild(el("button", { type: "button", class: "d-tab", "aria-pressed": String(S.tab === t[0]), text: t[1], on: { click: function () { S.tab = t[0]; route(); } } }));
    });
    view.appendChild(tabs); view.appendChild(box);
    box.appendChild(el("p", { class: "d-empty", text: "Getting them…" }));
    loadItems(true).then(function (items) {
      box.textContent = "";
      var list = S.tab === "fresh" ? items.filter(function (it) { return !it.posted; }) : items;
      if (!list.length) { box.appendChild(el("p", { class: "d-empty", text: items.length ? "Nothing waiting to be posted." : "Nothing here yet. What Claude makes next lands here." })); return; }
      var ul = el("ul", { class: "d-rows" }); list.forEach(function (it) { ul.appendChild(itemRow(it)); }); box.appendChild(ul);
    }).catch(function () { box.textContent = ""; box.appendChild(el("p", { class: "d-empty", text: "Couldn't get the list. Pull down to try again." })); });
  }

  // a file comes in parts of 3 MB; put them back together here, on the phone
  function getFile(it, fi, onPart) {
    var key = it.id + "/" + fi;
    if (S.files[key]) return Promise.resolve(S.files[key]);
    var f = it.files[fi], parts = [], n = 0;
    function next() {
      if (n >= f.parts) { var file = new File(parts, f.name, { type: f.type }); S.files[key] = file; return file; }
      return fetch("/api/dash?op=part&id=" + it.id + "&f=" + fi + "&n=" + n, { credentials: "same-origin" }).then(function (r) {
        if (!r.ok) throw new Error("part"); return r.arrayBuffer();
      }).then(function (buf) { parts.push(buf); n++; if (onPart) onPart(n, f.parts); return next(); });
    }
    return Promise.resolve(next());
  }
  function item(id) {
    view.appendChild(back("#/b/" + ((S.blocks.filter(function (b) { return b.view === "made"; })[0] || {}).id || ""), "Made"));
    var holder = el("div"); view.appendChild(holder);
    loadItems().then(function (items) {
      var it = items.filter(function (x) { return x.id === id; })[0];
      if (!it) { holder.appendChild(el("p", { class: "d-empty", text: "That one's gone." })); return; }
      draw(it, holder);
    }).catch(function () { holder.appendChild(el("p", { class: "d-empty", text: "Couldn't get it. Try again." })); });
    window.scrollTo(0, 0);
  }
  function draw(it, holder) {
    var total = it.files.reduce(function (a, f) { return a + f.size; }, 0);
    holder.appendChild(el("div", { class: "d-top" }, [el("h1", { text: it.title }),
      el("p", { text: (KIND[it.kind] || "File") + " · " + day(it.t) + " · " + (it.files.length > 1 ? it.files.length + " files, " : "") + size(total) })]));
    if (it.note) holder.appendChild(el("p", { class: "d-small d-pad", text: it.note }));
    // Share sits above the pictures, so a ten-slide carousel doesn't have to be scrolled past to post it
    var share = el("button", { type: "button", class: "d-btn d-btn--ink", disabled: true, text: "Share" });
    holder.appendChild(el("div", { class: "d-acts" }, [share]));
    var media = el("div", { class: "d-media" }), wait = el("p", { class: "d-wait", text: "Getting it…" });
    media.appendChild(wait); holder.appendChild(media);
    var saves = el("ul", { class: "d-files" }); holder.appendChild(saves);

    var got = [], done = 0, parts = it.files.reduce(function (a, f) { return a + f.parts; }, 0), seen = 0;
    var chain = Promise.resolve();
    it.files.forEach(function (f, fi) {
      chain = chain.then(function () {
        return getFile(it, fi, function () { seen++; wait.textContent = "Getting it… " + Math.round(seen / parts * 100) + "%"; });
      }).then(function (file) {
        got[fi] = file; done++;
        var url = URL.createObjectURL(file); S.urls.push(url);
        if (/^image\//.test(f.type)) media.insertBefore(el("img", { src: url, alt: it.title + (it.files.length > 1 ? ", " + (fi + 1) + " of " + it.files.length : "") }), wait);
        else if (/^video\//.test(f.type)) media.insertBefore(el("video", { src: url, controls: true, playsinline: true, preload: "metadata" }), wait);
        saves.appendChild(el("li", {}, [el("a", { href: url, download: f.name, text: "Save " + f.name + " to Files" }), " (" + size(f.size) + ")"]));
      });
    });
    chain.then(function () {
      wait.remove();
      var can = false;
      try { can = !!(navigator.canShare && navigator.canShare({ files: got })); } catch (_) {}
      if (!can) { share.textContent = "Sharing isn't on in this browser"; return; }
      share.disabled = false;
      share.addEventListener("click", function () {
        navigator.share({ files: got }).catch(function (e) { if (e && e.name !== "AbortError") tell("The share sheet didn't open. Use Save to Files below.", true); });
      });
    }).catch(function () { wait.textContent = "Couldn't get the file. Go back and open it again."; });

    if (it.caption) {
      var copied = el("button", { type: "button", class: "d-btn", text: "Copy the caption", on: { click: function () {
        var done = function () { copied.textContent = "Copied"; setTimeout(function () { copied.textContent = "Copy the caption"; }, 1600); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(it.caption).then(done, function () { tell("Couldn't copy. Press and hold the caption instead.", true); });
        else tell("Press and hold the caption to copy it.");
      } } });
      holder.appendChild(el("p", { class: "d-cap", text: it.caption }));
      holder.appendChild(el("div", { class: "d-acts" }, [copied]));
    }

    if (it.ask) holder.appendChild(askBox(it));

    var posted = el("button", { type: "button", class: "d-quiet", text: it.posted ? "Not posted after all" : "I posted it", on: { click: function () {
      api({ op: "made-posted", id: it.id, posted: !it.posted }).then(function (j) { if (j.ok) { patch(j); route(); } else tell("That didn't save. Try again.", true); });
    } } });
    var sure = false;
    var remove = el("button", { type: "button", class: "d-quiet", text: "Remove it", on: { click: function () {
      if (!sure) { sure = true; remove.textContent = "Tap again to remove it for good"; return; }
      api({ op: "made-remove", id: it.id }).then(function (j) { if (j.ok) { S.items = null; history.back(); } else tell("That didn't remove. Try again.", true); });
    } } });
    holder.appendChild(el("div", { class: "d-end" }, [posted, remove]));
  }
  function patch(j) { S.made = j.made; if (S.items) S.items = S.items.map(function (x) { return x.id === j.item.id ? j.item : x; }); }
  function askBox(it) {
    var box = el("div", { class: "d-ask" });
    if (it.ok === true) { box.appendChild(el("h2", { text: "You said it's good." })); return box; }
    if (it.ok === false) { box.appendChild(el("h2", { text: "You asked for a change." })); if (it.said) box.appendChild(el("p", { class: "d-lede", text: it.said })); return box; }
    var note = el("textarea", { class: "d-field", rows: 3, maxlength: 600, placeholder: "What to change (if anything)", "aria-label": "What to change" });
    var send = function (ok) { return function () {
      if (!ok && !note.value.trim()) { tell("Say what to change first.", true); note.focus(); return; }
      api({ op: "made-ok", id: it.id, ok: ok, said: note.value }).then(function (j) { if (j.ok) { patch(j); route(); } else tell("That didn't save. Try again.", true); });
    }; };
    box.appendChild(el("h2", { text: "This one needs your OK." }));
    box.appendChild(el("div", { class: "d-acts" }, [note, el("div", { class: "d-two" }, [
      el("button", { type: "button", class: "d-btn d-btn--ink", text: "Good to go", on: { click: send(true) } }),
      el("button", { type: "button", class: "d-btn", text: "Change it", on: { click: send(false) } })])]));
    return box;
  }

  // ---- Content approval ----
  function pulls() {
    try {
      var c = JSON.parse(sessionStorage.getItem("cfc_prs") || "null");
      if (c && Date.now() - c.t < 6e5) { S.prs = c.list; return Promise.resolve(S.prs); }
    } catch (_) {}
    return fetch("https://api.github.com/repos/" + REPO + "/pulls?state=open&per_page=30", { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { if (!r.ok) throw new Error("gh"); return r.json(); })
      .then(function (list) {
        S.prs = list.filter(function (p) { return !p.draft; }).map(function (p) { return { n: p.number, title: String(p.title || ""), url: String(p.html_url || ""), t: p.created_at }; })
          .filter(function (p) { return /^https:\/\/github\.com\//.test(p.url); });
        try { sessionStorage.setItem("cfc_prs", JSON.stringify({ t: Date.now(), list: S.prs })); } catch (_) {}
        return S.prs;
      }).catch(function () { return null; });
  }
  function approval() {
    var a = el("div"), b = el("div"); view.appendChild(a); view.appendChild(b);
    a.appendChild(el("h2", { class: "d-group", text: "Things Claude made" }));
    loadItems(true).then(function (items) {
      var list = items.filter(function (it) { return it.ask && it.ok === null; });
      if (!list.length) { a.appendChild(el("p", { class: "d-small d-pad", text: "Nothing waiting." })); return; }
      var ul = el("ul", { class: "d-rows" }); list.forEach(function (it) { ul.appendChild(itemRow(it)); }); a.appendChild(ul);
    }).catch(function () { a.appendChild(el("p", { class: "d-small d-pad", text: "Couldn't get the list." })); });
    b.appendChild(el("h2", { class: "d-group", text: "Changes to the site" }));
    pulls().then(function (list) {
      if (!list) { b.appendChild(el("p", { class: "d-small d-pad", text: "Couldn't reach GitHub just now." })); return; }
      if (!list.length) { b.appendChild(el("p", { class: "d-small d-pad", text: "Nothing waiting." })); return; }
      var ul = el("ul", { class: "d-rows" });
      list.forEach(function (p) {
        ul.appendChild(el("li", {}, [el("a", { class: "d-row", href: p.url, target: "_blank", rel: "noopener" }, [el("span", {}, [el("b", { text: p.title }), el("small", { text: "#" + p.n + " · " + day(p.t) })]), el("i", { text: "GitHub" })])]));
      });
      b.appendChild(ul);
      b.appendChild(el("p", { class: "d-small d-pad", text: "Tell Claude “merge” with the number, or merge it on GitHub." }));
    });
  }

  // ---- the master list ----
  function master() {
    var box = el("div", { class: "d-doc" }); view.appendChild(box);
    api({ op: "doc-get" }).then(function (j) {
      if (!j.ok || !j.doc) { box.appendChild(el("p", { class: "d-empty", text: "The list isn't here yet." })); return; }
      box.appendChild(el("p", { class: "d-small", text: "Last changed " + day(j.doc.t) + "." }));
      j.doc.text.split(/\n+/).forEach(function (line, i) {
        var m;
        if (/^# /.test(line)) return;                                                 // the block already says its name
        if ((m = line.match(/^#{2,3} (.*)$/))) return box.appendChild(el("h2", { text: m[1] }));
        var li = /^\s*(\d+\.|-)\s+/.test(line), p = el("p", { "data-li": li || null });
        line.replace(/^\s*-\s+/, "").split(/(\*\*[^*]+\*\*)/).forEach(function (bit) {
          if (/^\*\*[^*]+\*\*$/.test(bit)) p.appendChild(el("b", { text: bit.slice(2, -2) })); else if (bit) p.appendChild(document.createTextNode(bit));
        });
        if (p.textContent.trim()) box.appendChild(p);
      });
    }).catch(function () { box.appendChild(el("p", { class: "d-empty", text: "Couldn't get the list. Try again." })); });
  }

  start();
})();
