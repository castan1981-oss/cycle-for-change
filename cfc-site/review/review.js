/* /review/ — the page script (Dec 13, 2026; scripts/build-review.js writes the page).
   Finds the ride in /review/picks.json (group rides from the directory, races and events from the 2027 calendar),
   swaps the four questions by kind, sends to /api/review (the private queue Robert reads on /dashboard/; Cadence's
   Ruling 010-A) and says thanks only after it's in. Without this script the page still works: both question sets
   show, the rider types the ride's name, and the form posts to the same door.
   ?ride=<slug> or ?race=<slug> arrives with that one picked (a QR at a ride, a link from a ride page).
   Nothing is stored in the browser. */
(function () {
  "use strict";
  var form = document.getElementById("reviewForm");
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  var box = $("findBox"), list = $("findList"), count = $("findCount"), find = $("find"), lab = $("findLab");
  var picked = $("picked"), pName = $("pickedName"), pPlace = $("pickedPlace"), slugIn = $("rideSlug");
  var err = $("err"), send = $("send"), done = $("done"), miss = $("miss");
  var data = null, kind = "ride", active = -1, shown = [], chosen = null;

  form.noValidate = true;   // the script checks the four answers itself and says which are missing
  form.classList.add("rv-js");
  find.hidden = false;      // the picker needs this script; without it the page shows a box to type the ride's name
  var norm = function (s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); };
  var fmt = function (x) { return Number(x).toLocaleString("en-US"); };

  function load() {
    if (data) return Promise.resolve(data);
    return fetch("/review/picks.json", { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw new Error("picks"); return r.json(); }).then(function (j) {
      var idx = function (row, k) { return { slug: row[0], name: row[1], place: row[2] || "", cat: k === "event" ? row[3] || "" : "", href: k === "event" ? row[4] : "/rides/" + row[0] + "/#reviews", kind: k, key: norm(row[1] + " " + (row[2] || "") + " " + (row[3] || "")), nm: norm(row[1]) }; };
      data = { ride: (j.rides || []).map(function (r) { return idx(r, "ride"); }), event: (j.events || []).map(function (r) { return idx(r, "event"); }) };
      return data;
    });
  }

  function setKind(k, keepPick) {
    kind = k === "event" ? "event" : "ride";
    var r = form.querySelector('input[name=kind][value="' + kind + '"]');
    if (r) r.checked = true;
    Array.prototype.forEach.call(form.querySelectorAll(".rv-set"), function (set) {
      var on = set.getAttribute("data-set") === kind;
      set.hidden = !on;
      Array.prototype.forEach.call(set.querySelectorAll("input"), function (i) { i.disabled = !on; });
    });
    lab.textContent = kind === "event" ? "Find the race or event" : "Find the ride";
    box.placeholder = kind === "event" ? "Race name or town" : "Ride name or town";
    if (data) count.textContent = kind === "event" ? fmt(data.event.length) + " races and events on the 2027 calendar." : fmt(data.ride.length) + " group rides in the directory.";
    if (!keepPick && chosen && chosen.kind !== kind) clearPick();
    if (box.value) search();
  }

  function search() {
    var q = norm(box.value);
    active = -1;
    if (!q || !data) { close(); return; }
    var words = q.split(" ");
    var hits = data[kind].filter(function (e) { return words.every(function (w) { return e.key.indexOf(w) !== -1; }); });
    hits.sort(function (a, b) {
      var sa = a.nm.indexOf(q) === 0 ? 0 : a.nm.indexOf(q) > 0 ? 1 : 2, sb = b.nm.indexOf(q) === 0 ? 0 : b.nm.indexOf(q) > 0 ? 1 : 2;
      return sa - sb || a.name.localeCompare(b.name);
    });
    shown = hits.slice(0, 8);
    list.innerHTML = "";
    if (!shown.length) {
      var li = document.createElement("li");
      li.className = "rv-find-none";
      li.textContent = kind === "event" ? "No race or event by that name. Try the town, or switch to a group ride." : "No ride by that name. Try the town, or switch to a race or event.";
      list.appendChild(li);
    }
    shown.forEach(function (e, i) {
      var li = document.createElement("li");
      li.id = "opt-" + i;
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", "false");
      var b = document.createElement("button");
      b.type = "button";
      b.tabIndex = -1;
      var t = document.createElement("b"); t.textContent = e.name;
      var s = document.createElement("span"); s.textContent = [e.cat, e.place].filter(Boolean).join(" · ");
      b.appendChild(t); b.appendChild(s);
      b.addEventListener("click", function () { pick(e); });
      li.appendChild(b);
      list.appendChild(li);
    });
    list.hidden = false;
    box.setAttribute("aria-expanded", "true");
  }
  function close() { list.hidden = true; list.innerHTML = ""; box.setAttribute("aria-expanded", "false"); box.removeAttribute("aria-activedescendant"); shown = []; active = -1; }
  function mark(i) {
    var items = list.querySelectorAll("[role=option]");
    if (!items.length) return;
    active = (i + items.length) % items.length;
    Array.prototype.forEach.call(items, function (el, j) { el.setAttribute("aria-selected", j === active ? "true" : "false"); });
    box.setAttribute("aria-activedescendant", items[active].id);
    items[active].scrollIntoView({ block: "nearest" });
  }

  function pick(e) {
    chosen = e;
    slugIn.value = e.slug;
    pName.textContent = e.name;
    pPlace.textContent = [e.kind === "event" ? (e.cat || "Race or event") : "Group ride", e.place].filter(Boolean).join(" · ");
    picked.hidden = false;
    find.hidden = true;
    if (miss) miss.hidden = true;
    close();
    box.value = "";
    hideErr();
  }
  function clearPick() {
    chosen = null;
    slugIn.value = "";
    picked.hidden = true;
    find.hidden = false;
    if (miss) miss.hidden = false;
  }

  function showErr(t) { err.textContent = t; err.hidden = false; }
  function hideErr() { err.hidden = true; err.textContent = ""; }

  // wiring
  Array.prototype.forEach.call(form.querySelectorAll("input[name=kind]"), function (r) {
    r.addEventListener("change", function () { if (r.checked) setKind(r.value); });
  });
  box.addEventListener("focus", function () { load().then(function () { setKind(kind, true); }).catch(function () {}); });
  box.addEventListener("input", function () { load().then(search).catch(function () { showErr("The ride list didn’t load. Check the connection and try again."); }); });
  box.addEventListener("keydown", function (ev) {
    if (ev.key === "ArrowDown") { ev.preventDefault(); if (list.hidden) search(); mark(active + 1); }
    else if (ev.key === "ArrowUp") { ev.preventDefault(); mark(active - 1); }
    else if (ev.key === "Enter") { if (shown.length) { ev.preventDefault(); pick(shown[active >= 0 ? active : 0]); } }
    else if (ev.key === "Escape") { close(); }
  });
  document.addEventListener("click", function (ev) { if (!find.contains(ev.target)) close(); });
  $("pickedChange").addEventListener("click", function () { clearPick(); box.focus(); });

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    hideErr();
    if (!slugIn.value) { showErr(kind === "event" ? "Pick the race or event first." : "Pick the ride first."); box.focus(); return; }
    var set = form.querySelector('.rv-set[data-set="' + kind + '"]');
    var missing = Array.prototype.filter.call(set.querySelectorAll(".rv-ask"), function (f) { return !f.querySelector("input:checked"); });
    if (missing.length) {
      showErr(missing.length === 1 ? "One question still needs a tap." : missing.length + " questions still need a tap.");
      var first = missing[0].querySelector("input");
      if (first) { missing[0].scrollIntoView({ block: "center" }); first.focus({ preventScroll: true }); }
      return;
    }
    var body = { v: "2", kind: kind, ride: slugIn.value, words: $("words").value, "bot-field": (form.querySelector("[name=bot-field]") || {}).value || "" };
    Array.prototype.forEach.call(set.querySelectorAll("input:checked"), function (i) { body[i.name.replace(/^e_/, "")] = i.value; });
    send.disabled = true;
    fetch("/api/review", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify(body) })
      .then(function (res) {
        if (res.status === 429) throw new Error("busy");
        if (!res.ok) throw new Error("bad status");
        if (window.cfcTrack) window.cfcTrack("review_sent", { kind: kind, ride: slugIn.value, from: "review_page" });
        var where = $("doneWhere");
        if (where && chosen) {
          if (chosen.kind === "ride") { where.href = chosen.href; where.textContent = "the ride’s page and here"; }
          else { where.href = "/review/#recent"; where.textContent = "this page"; }
        }
        form.hidden = true;
        done.hidden = false;
        done.focus();
        done.scrollIntoView({ block: "start" });
        send.disabled = false;
      })
      .catch(function (e) {
        showErr(e && e.message === "busy" ? "That’s a lot of reviews from one place. Give it an hour." : "That didn’t go through. Try again in a minute.");
        send.disabled = false;
      });
  });

  $("again").addEventListener("click", function () {
    form.reset();
    clearPick();
    setKind("ride");
    done.hidden = true;
    form.hidden = false;
    form.scrollIntoView({ block: "start" });
    box.focus({ preventScroll: true });
  });
  $("share").addEventListener("click", function () {
    var url = location.origin + "/review/", ok = $("shareOk");
    var say = function (t) { ok.textContent = t; ok.hidden = false; };
    if (navigator.share) { navigator.share({ title: "Ride it. Review it.", text: "Review a group ride or race. Four taps and a line.", url: url }).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { say("Link copied."); }, function () { say(url); });
    else say(url);
  });

  // arriving with ?ride= or ?race=
  var qs = new URLSearchParams(location.search), want = qs.get("race") || qs.get("ride"), wantKind = qs.get("race") ? "event" : "ride";
  setKind(wantKind, true);
  if (want) {
    load().then(function (d) {
      var e = d[wantKind].filter(function (x) { return x.slug === want; })[0] || d[wantKind === "event" ? "ride" : "event"].filter(function (x) { return x.slug === want; })[0];
      if (e) { setKind(e.kind, true); pick(e); }
    }).catch(function () {});
  } else {
    // load the list in the background so the first letter typed answers at once
    if ("requestIdleCallback" in window) requestIdleCallback(function () { load().then(function () { setKind(kind, true); }).catch(function () {}); });
  }
})();
