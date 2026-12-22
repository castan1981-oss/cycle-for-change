/* /dashboard/ (Nov 29, 2026). One sign-in (it's /training/'s), one page of blocks, eight at most. The blocks and their
   links come from /api/dash after sign-in; nothing private is in this file. The first block, Made, holds every post,
   reel and graphic Claude has made: it opens here and shares straight from here, so nothing has to go through Photos. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var view = $("dView"), say = $("dSay");
  var S = { blocks: [], made: { total: 0, fresh: 0, waiting: 0 }, reviews: 0, oks: 0, items: null, master: null, prs: null, picks: null, files: {}, urls: [], tab: "fresh" };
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
      S.blocks = j.blocks || []; S.made = j.made; S.reviews = j.reviews || 0; S.oks = j.oks || 0; S.inbox = j.inbox || 0; S.pieces = j.pieces || 0; S.masterAt = j.master && j.master.t;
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
      else if (b.view === "approval") { var w = S.made.waiting + S.reviews + S.oks + S.inbox + (S.pieces || 0) + (S.prs ? S.prs.length : 0); n = w ? el("span", { class: "d-block-n", "data-hot": true, text: String(w) }) : el("span", { class: "d-block-n" }); }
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
  // ---- rider reviews (Dec 13, 2026; Cadence's Ruling 010-A) ----
  // The private queue: nothing a rider sends is public until he taps Post it here (or in the review email).
  // The ride's name comes from the public list the review page uses; the review itself only from /api/dash.
  // Ruling 010-B (Dec 13, 2026): a group ride gets rider tips (v 3); a v 2 group-ride review shows as it was asked
  var ANS3 = [["pace", "Was the pace as posted?", { right: "About right", harder: "Faster", easier: "Slower", unposted: "Not posted" }],
    ["regroup", "Did the group regroup?", { yes: "Yes", sometimes: "Sometimes", no: "No", na: "N/A" }],
    ["first", "Good for a first group ride?", { yes: "Yes", maybe: "Maybe", no: "Not really" }],
    ["size", "How big was the group?", { under10: "Under 10", "10to25": "10–25", "26to50": "26–50", "51plus": "51+" }]];
  var ANS = {
    ride: [["pace", "Was the pace as advertised?", { right: "Yes", harder: "Faster", easier: "Slower", unposted: "Not posted" }],
      ["regroup", "Did the group regroup?", { yes: "Yes", sometimes: "Sometimes", no: "No", na: "N/A" }],
      ["welcome", "Did you feel welcome?", { yes: "Yes", mostly: "Mostly", no: "No" }],
      ["again", "Would you go back?", { yes: "Yes", maybe: "Maybe", no: "No" }]],
    event: [["course", "Was the course as described?", { yes: "Yes", mostly: "Mostly", no: "No" }],
      ["run", "Was the event well organized?", { yes: "Yes", mostly: "Mostly", no: "No" }],
      ["welcome", "Did you feel welcome?", { yes: "Yes", mostly: "Mostly", no: "No" }],
      ["again", "Would you do it again?", { yes: "Yes", maybe: "Maybe", no: "No" }]]
  };
  function picks() {
    if (S.picks) return Promise.resolve(S.picks);
    return fetch("/review/picks.json", { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) {
      var m = { ride: {}, event: {} };
      (j.rides || []).forEach(function (r) { m.ride[r[0]] = { name: r[1], place: r[2] || "", href: "/rides/" + r[0] + "/" }; });
      (j.events || []).forEach(function (e) { m.event[e[0]] = { name: e[1], place: e[2] || "", href: e[4] || "/events/2027/all/" }; });
      S.picks = m; return m;
    }).catch(function () { S.picks = { ride: {}, event: {} }; return S.picks; });
  }
  // Dec 13, 2026: with no GitHub key in Netlify, the site's own job puts approved reviews up (GitHub runs it two or
  // three times a day). The job's page on GitHub has a Run workflow button for sooner.
  var LATER = "Approved. It goes on the site within a day.";
  var SOONER = "https://github.com/" + REPO + "/actions/workflows/ride-reviews.yml";
  function later() {
    return el("p", { class: "d-rv-state" }, [document.createTextNode(LATER + " "), el("a", { href: SOONER, target: "_blank", rel: "noopener", text: "Sooner: Run workflow on GitHub" })]);
  }
  function reviewCard(it, names, instant) {
    var rv = it.review, kind = rv.kind === "event" ? "event" : "ride", li = el("li", { class: "d-rv" });
    var t = rv.slug ? (names[kind][rv.slug] || null) : null;
    var what = t ? el("a", { href: t.href, target: "_blank", rel: "noopener", text: t.name }) : el("span", { text: rv.slug ? rv.slug : "Typed: “" + (rv.said || "") + "”" });
    li.appendChild(el("p", { class: "d-rv-what" }, [el("b", {}, [what]), el("small", { text: [kind === "event" ? "Race or event review" : String(rv.v) === "3" ? "Group ride tip" : "Group ride review", t && t.place].filter(Boolean).join(" · ") })]));
    if (rv.v === 2 || rv.v === 3) {
      var dl = el("dl", { class: "d-rv-ans" });
      (rv.v === 3 && kind === "ride" ? ANS3 : ANS[kind]).forEach(function (q) { dl.appendChild(el("div", {}, [el("dt", { text: q[1] }), el("dd", { text: q[2][rv[q[0]]] || "—" })])); });
      li.appendChild(dl);
    } else {
      li.appendChild(el("p", { class: "d-small", text: (rv.again === "yes" ? "Would ride it again" : "Wouldn't ride it again") + (rv.pace ? " · pace " + rv.pace : "") }));
    }
    li.appendChild(rv.words ? el("p", { class: "d-rv-words", text: "“" + rv.words + "”" }) : el("p", { class: "d-small", text: "No line, just the answers." }));
    li.appendChild(el("p", { class: "d-small", text: (rv.v === 2 || rv.v === 3 ? "Anonymous" : "Named on the old form: " + (rv.name || "") + (rv.from ? ", " + rv.from : "")) + " · came in " + day(it.at) }));
    (it.flags || []).forEach(function (f) { li.appendChild(el("p", { class: "d-rv-flag", text: f })); });
    if (it.state === "ok" && !instant) { li.appendChild(later()); return li; }
    if (it.state === "ok") li.appendChild(el("p", { class: "d-rv-state", text: "Approved, but GitHub didn’t take it. Tap Post it again." }));
    var slugIn = null;
    if (!rv.slug) {
      slugIn = el("input", { class: "d-field", id: "rvs-" + it.id, type: "url", inputmode: "url", placeholder: "Paste the " + (kind === "event" ? "race's" : "ride's") + " page address" });
      li.appendChild(el("div", { class: "d-acts" }, [el("label", { class: "d-lab", for: "rvs-" + it.id, text: "Which " + (kind === "event" ? "race or event" : "ride") + " is it? Its page address" }), slugIn]));
    }
    var post = el("button", { type: "button", class: "d-btn d-btn--ink", text: "Post it" });
    var drop = el("button", { type: "button", class: "d-btn", text: "Drop it" });
    var armed = null;
    post.addEventListener("click", function () {
      if (slugIn && !slugIn.value.trim()) { tell("Paste the page address first.", true); slugIn.focus(); return; }
      post.disabled = drop.disabled = true;
      api({ op: "review-post", id: it.id, slug: slugIn ? slugIn.value : undefined }).then(function (j) {
        if (!j.ok) { post.disabled = drop.disabled = false; tell(j.error === "slug" ? "That address isn't a ride or race page." : "That didn't post. Try again.", true); return; }
        if (j.state !== "posted" && instant) { post.disabled = drop.disabled = false; tell("GitHub didn’t take it just now. Tap Post it again in a minute.", true); return; }
        S.reviews = Math.max(0, S.reviews - 1);
        tell(j.state === "posted" ? "Posted. It's on the page once the site finishes deploying." : LATER);
        li.replaceWith(el("li", { class: "d-rv d-rv--done" }, [j.state === "posted" ? el("p", { class: "d-rv-state", text: "Posted." }) : later()]));
      }).catch(function () { post.disabled = drop.disabled = false; tell("Couldn't reach the site. Try again.", true); });
    });
    drop.addEventListener("click", function () {
      if (!armed) { drop.textContent = "Tap again to drop"; armed = setTimeout(function () { drop.textContent = "Drop it"; armed = null; }, 4000); return; }
      clearTimeout(armed); armed = null;
      post.disabled = drop.disabled = true;
      api({ op: "review-drop", id: it.id }).then(function (j) {
        if (!j.ok) { post.disabled = drop.disabled = false; drop.textContent = "Drop it"; tell("That didn't drop. Try again.", true); return; }
        S.reviews = Math.max(0, S.reviews - 1);
        li.replaceWith(el("li", { class: "d-rv d-rv--done" }, [el("p", { class: "d-rv-state", text: "Dropped. It won't go up." })]));
      }).catch(function () { post.disabled = drop.disabled = false; drop.textContent = "Drop it"; tell("Couldn't reach the site. Try again.", true); });
    });
    li.appendChild(el("div", { class: "d-two d-rv-go" }, [post, drop]));
    return li;
  }
  function reviews(box) {
    box.appendChild(el("h2", { class: "d-group", text: "Ride tips and race reviews" }));
    box.appendChild(el("p", { class: "d-small d-pad d-rv-note", text: "Only you see these. Nothing a rider sends shows anywhere until you post it. Don’t post a tip that goes after a person or accuses anyone of something." }));
    Promise.all([api({ op: "reviews-list" }), picks()]).then(function (r) {
      var j = r[0], names = r[1];
      if (!j.ok) { box.appendChild(el("p", { class: "d-small d-pad", text: "Couldn't get the reviews." })); return; }
      S.reviews = j.items.filter(function (it) { return it.state !== "ok"; }).length;
      if (!j.items.length) { box.appendChild(el("p", { class: "d-small d-pad", text: "Nothing waiting." })); return; }
      var ul = el("ul", { class: "d-rows d-rv-list" });
      j.items.forEach(function (it) { ul.appendChild(reviewCard(it, names, j.instant)); });
      box.appendChild(ul);
    }).catch(function () { box.appendChild(el("p", { class: "d-small d-pad", text: "Couldn't get the reviews." })); });
  }

  // ---- video OKs from /cyclefor/ (Dec 13, 2026; form privacy Phase 3) ----
  // The private queue: what he needs to match a clip to a person. The record and the clip stay in Netlify Forms.
  function okCard(it, forms) {
    var li = el("li", { class: "d-rv" });
    li.appendChild(el("p", { class: "d-rv-what" }, [el("b", { text: it.name + " cycles for " + it.answer }),
      el("small", { text: ["Video OK", it.release, "came in " + day(it.at)].join(" · ") })]));
    var facts = el("dl", { class: "d-rv-ans" });
    var row = function (k, v) { facts.appendChild(el("div", {}, [el("dt", { text: k }), el("dd", {}, [v])])); };
    row("Instagram", it.instagram ? el("a", { href: "https://www.instagram.com/" + encodeURIComponent(it.instagram) + "/", target: "_blank", rel: "noopener", text: "@" + it.instagram }) : document.createTextNode("Not given"));
    row("Their post", it.post ? el("a", { href: it.post, target: "_blank", rel: "noopener", text: "Open it" }) : document.createTextNode("Not given"));
    row("Clip", it.clip ? el("a", { href: forms, target: "_blank", rel: "noopener", text: "Sent. In Netlify Forms" }) : document.createTextNode("On their Instagram"));
    row("The three boxes", document.createTextNode("All ticked"));
    li.appendChild(facts);
    li.appendChild(el("p", { class: "d-small", text: "Before you use it: the clip is theirs, everyone in it looks 18 or older, and nobody else you can recognize is in it unless they're fine with it. A take-back by DM: within 7 days, delete our posts with it, take it off the site, stop any boost." }));
    if (it.state === "cleared") { li.appendChild(el("p", { class: "d-rv-state", text: "Cleared " + day(it.clearedAt) + "." })); return li; }
    var clear = el("button", { type: "button", class: "d-btn d-btn--ink", text: "Cleared" });
    var drop = el("button", { type: "button", class: "d-btn", text: "Drop it" });
    var armed = null;
    clear.addEventListener("click", function () {
      clear.disabled = drop.disabled = true;
      api({ op: "ok-clear", id: it.id }).then(function (j) {
        if (!j.ok) { clear.disabled = drop.disabled = false; tell("That didn't save. Try again.", true); return; }
        S.oks = Math.max(0, S.oks - 1);
        li.replaceWith(okCard(j.item, forms));
      }).catch(function () { clear.disabled = drop.disabled = false; tell("Couldn't reach the site. Try again.", true); });
    });
    drop.addEventListener("click", function () {
      if (!armed) { drop.textContent = "Tap again to drop"; armed = setTimeout(function () { drop.textContent = "Drop it"; armed = null; }, 4000); return; }
      clearTimeout(armed); armed = null;
      clear.disabled = drop.disabled = true;
      api({ op: "ok-drop", id: it.id }).then(function (j) {
        if (!j.ok) { clear.disabled = drop.disabled = false; drop.textContent = "Drop it"; tell("That didn't drop. Try again.", true); return; }
        S.oks = Math.max(0, S.oks - 1);
        li.replaceWith(el("li", { class: "d-rv d-rv--done" }, [el("p", { class: "d-rv-state", text: "Dropped. Off your list; the record stays in Netlify." })]));
      }).catch(function () { clear.disabled = drop.disabled = false; drop.textContent = "Drop it"; tell("Couldn't reach the site. Try again.", true); });
    });
    li.appendChild(el("div", { class: "d-two d-rv-go" }, [clear, drop]));
    return li;
  }
  function oks(box) {
    box.appendChild(el("h2", { class: "d-group", text: "Video OKs" }));
    box.appendChild(el("p", { class: "d-small d-pad d-rv-note", text: "From What do you cycle for. Only you see these." }));
    api({ op: "oks-list" }).then(function (j) {
      if (!j.ok) { box.appendChild(el("p", { class: "d-small d-pad", text: "Couldn't get the OKs." })); return; }
      var open = j.items.filter(function (it) { return it.state === "new"; }), done = j.items.filter(function (it) { return it.state === "cleared"; });
      S.oks = open.length;
      if (!open.length) box.appendChild(el("p", { class: "d-small d-pad", text: "Nothing waiting." }));
      else { var ul = el("ul", { class: "d-rows d-rv-list" }); open.forEach(function (it) { ul.appendChild(okCard(it, j.forms)); }); box.appendChild(ul); }
      if (done.length) {
        var det = el("details", { class: "d-fold" }, [el("summary", { text: "Cleared (" + done.length + ")" })]);
        var ul2 = el("ul", { class: "d-rows d-rv-list" }); done.slice().reverse().forEach(function (it) { ul2.appendChild(okCard(it, j.forms)); });
        det.appendChild(ul2); box.appendChild(det);
      }
    }).catch(function () { box.appendChild(el("p", { class: "d-small d-pad", text: "Couldn't get the OKs." })); });
  }

  // ---- check-ins and routes (Dec 13, 2026; form privacy Phases 1 and 2) ----
  // The private inbox: what he needs to act on each one. The record, photos, clip, route file and email stay in Netlify Forms.
  var DROPS = { drop: "They ride back alone", regroup: "We wait at a regroup", "no-drop": "Nobody gets left" };
  function inboxCard(it, names, forms) {
    var li = el("li", { class: "d-rv" }), t = names.ride[it.ride] || null;
    var ride = t ? el("a", { href: t.href, target: "_blank", rel: "noopener", text: t.name }) : el("a", { href: "/rides/" + it.ride + "/", target: "_blank", rel: "noopener", text: it.ride });
    var facts = el("dl", { class: "d-rv-ans" });
    var row = function (k, v) { facts.appendChild(el("div", {}, [el("dt", { text: k }), el("dd", {}, [typeof v === "string" ? document.createTextNode(v) : v])])); };
    var inForms = function (text) { return el("a", { href: forms, target: "_blank", rel: "noopener", text: text }); };
    if (it.kind === "checkin") {
      li.appendChild(el("p", { class: "d-rv-what" }, [el("b", {}, [ride]),
        el("small", { text: [it.status === "changed" ? "Check-in: something changed" : "Check-in: photos", t && t.place, "came in " + day(it.at)].filter(Boolean).join(" · ") })]));
      if (it.when) row("When", it.when);
      row("Where", it.near === "no location" ? "No location" : it.near.charAt(0).toUpperCase() + it.near.slice(1));
      row("How", it.via === "code" ? "Scanned the ride’s code" : "Found it on the check-in page");
      if (it.status === "changed") row("What changed", it.what || "Something");
      if (it.photos || it.clip) row("Sent", inForms([it.photos ? it.photos + (it.photos === 1 ? " photo" : " photos") : "", it.clip ? "a clip" : ""].filter(Boolean).join(" and ") + ". In Netlify Forms"));
      li.appendChild(facts);
      if (it.status === "changed") li.appendChild(it.note ? el("p", { class: "d-rv-words", text: "“" + it.note + "”" }) : el("p", { class: "d-small", text: "No note." }));
      li.appendChild(el("p", { class: "d-small", text: it.status === "changed"
        ? "One rider’s word never changes the page on its own. If it’s right, ask Claude to check the ride."
        : "Nothing goes on the site from here. Anyone you can recognize in them needs to have said OK." }));
    } else {
      li.appendChild(el("p", { class: "d-rv-what" }, [el("b", {}, [ride]),
        el("small", { text: ["Route from " + it.name + (it.role ? ", " + it.role : ""), "came in " + day(it.at)].join(" · ") })]));
      row("File", it.file ? inForms(it.file.name + (it.file.kb ? " (" + it.file.kb + " KB)" : "") + ". In Netlify Forms") : "None");
      row("Link", it.link ? el("a", { href: it.link, target: "_blank", rel: "noopener", text: "Open it" }) : it.other ? inForms("A link to another site. In Netlify Forms") : "None");
      if (it.pace) row("Pace on the flats", it.pace[0] === it.pace[1] ? it.pace[0] + " mph" : it.pace[0] + "–" + it.pace[1] + " mph");
      if (DROPS[it.drop]) row("If someone comes off", DROPS[it.drop]);
      if (it.regroup) row("Regroup", it.regroup);
      if (it.weekly) row("This route is", it.weekly === "once" ? "Just for the next ride" : "The route every time");
      li.appendChild(facts);
      li.appendChild(el("p", { class: "d-small", text: "To put it up, tell Claude: put up the route for " + (t ? t.name : it.ride) + ". It goes on the page with " + it.name + " credited." }));
    }
    if (it.state === "done") { li.appendChild(el("p", { class: "d-rv-state", text: "Done " + day(it.doneAt) + "." })); return li; }
    var done = el("button", { type: "button", class: "d-btn d-btn--ink", text: "Done" });
    var drop = el("button", { type: "button", class: "d-btn", text: "Drop it" });
    var armed = null;
    done.addEventListener("click", function () {
      done.disabled = drop.disabled = true;
      api({ op: "inbox-done", kind: it.kind, id: it.id }).then(function (j) {
        if (!j.ok) { done.disabled = drop.disabled = false; tell("That didn't save. Try again.", true); return; }
        S.inbox = Math.max(0, S.inbox - 1);
        li.replaceWith(inboxCard(j.item, names, forms));
      }).catch(function () { done.disabled = drop.disabled = false; tell("Couldn't reach the site. Try again.", true); });
    });
    drop.addEventListener("click", function () {
      if (!armed) { drop.textContent = "Tap again to drop"; armed = setTimeout(function () { drop.textContent = "Drop it"; armed = null; }, 4000); return; }
      clearTimeout(armed); armed = null;
      done.disabled = drop.disabled = true;
      api({ op: "inbox-drop", kind: it.kind, id: it.id }).then(function (j) {
        if (!j.ok) { done.disabled = drop.disabled = false; drop.textContent = "Drop it"; tell("That didn't drop. Try again.", true); return; }
        S.inbox = Math.max(0, S.inbox - 1);
        li.replaceWith(el("li", { class: "d-rv d-rv--done" }, [el("p", { class: "d-rv-state", text: "Dropped. Off your list; the record stays in Netlify." })]));
      }).catch(function () { done.disabled = drop.disabled = false; drop.textContent = "Drop it"; tell("Couldn't reach the site. Try again.", true); });
    });
    li.appendChild(el("div", { class: "d-two d-rv-go" }, [done, drop]));
    return li;
  }
  function inbox(cBox, rBox) {
    cBox.appendChild(el("h2", { class: "d-group", text: "Check-ins" }));
    cBox.appendChild(el("p", { class: "d-small d-pad d-rv-note", text: "From the check-in at a ride: something changed, or photos. Only you see these." }));
    rBox.appendChild(el("h2", { class: "d-group", text: "Routes" }));
    rBox.appendChild(el("p", { class: "d-small d-pad d-rv-note", text: "Sent by the people who run a ride. Only you see these." }));
    Promise.all([api({ op: "inbox-list" }), picks()]).then(function (r) {
      var j = r[0], names = r[1];
      if (!j.ok) { cBox.appendChild(el("p", { class: "d-small d-pad", text: "Couldn't get the check-ins." })); rBox.appendChild(el("p", { class: "d-small d-pad", text: "Couldn't get the routes." })); return; }
      var open = 0;
      [[cBox, j.checkin || [], "Done"], [rBox, j.route || [], "Done"]].forEach(function (g) {
        var box = g[0], items = g[1];
        var now = items.filter(function (it) { return it.state === "new"; }), old = items.filter(function (it) { return it.state === "done"; });
        open += now.length;
        if (!now.length) box.appendChild(el("p", { class: "d-small d-pad", text: "Nothing waiting." }));
        else { var ul = el("ul", { class: "d-rows d-rv-list" }); now.forEach(function (it) { ul.appendChild(inboxCard(it, names, j.forms)); }); box.appendChild(ul); }
        if (old.length) {
          var det = el("details", { class: "d-fold" }, [el("summary", { text: g[2] + " (" + old.length + ")" })]);
          var ul2 = el("ul", { class: "d-rows d-rv-list" }); old.slice().reverse().forEach(function (it) { ul2.appendChild(inboxCard(it, names, j.forms)); });
          det.appendChild(ul2); box.appendChild(det);
        }
      });
      S.inbox = open;
    }).catch(function () { cBox.appendChild(el("p", { class: "d-small d-pad", text: "Couldn't get the check-ins." })); });
  }

  // ---- apparel pieces the designer sent (Dec 21, 2026): listed here, opened and answered in the off-bike studio ----
  function apparel(box) {
    box.appendChild(el("h2", { class: "d-group", text: "Apparel pieces from the designer" }));
    fetch("/api/studio", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ op: "in" }) })
      .then(function (res) { return res.json(); })
      .then(function (j) {
        if (!j.ok) { box.appendChild(el("p", { class: "d-small d-pad", text: "Couldn't get the pieces." })); return; }
        var list = j.pieces.filter(function (p) { return p.status === "sent"; }); S.pieces = list.length;
        if (!list.length) { box.appendChild(el("p", { class: "d-small d-pad", text: "Nothing waiting." })); return; }
        var ul = el("ul", { class: "d-rows" });
        list.forEach(function (p) {
          var last = (p.msgs || []).filter(function (m) { return m.t; }).pop();
          ul.appendChild(el("li", {}, [el("a", { class: "d-row", href: "/offbike/studio/#piece=" + p.id }, [el("span", {}, [el("b", { text: p.code + (p.name ? " · " + p.name : "") }), el("small", { text: last ? last.t : "Sent for your yes" })]), el("i", { text: "Open" })])]));
        });
        box.appendChild(ul);
      }).catch(function () { box.appendChild(el("p", { class: "d-small d-pad", text: "Couldn't get the pieces." })); });
  }

  function approval() {
    var ap = el("div"), r = el("div"), o = el("div"), ci = el("div"), ro = el("div"), a = el("div"), b = el("div");
    [ap, r, o, ci, ro, a, b].forEach(function (x) { view.appendChild(x); });
    apparel(ap);
    reviews(r);
    oks(o);
    inbox(ci, ro);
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
