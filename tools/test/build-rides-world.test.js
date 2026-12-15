"use strict";
// The world layer of /rides/ and the freshness rules, end to end: build a copy into a temp folder.
// node --test tools/test/*.test.js
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..", "..");
const rides = JSON.parse(fs.readFileSync(path.join(ROOT, "cfc-site", "rides", "rides.json"), "utf8"));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rides-world-"));
const out = path.join(tmp, "rides");
const world = rides.find((r) => r.country && r.country !== "US");
const us = rides.find((r) => r.country === "US" && r.state === "AZ");
// a Saturday ride whose host publishes a table of start-time changes (start_times)
const sat = rides.find((r) => r.country === "US" && r.slug !== us.slug && r.frequency === "weekly" && !r.monthly_rule && !r.season_months
  && JSON.stringify(r.days) === '["sat"]' && r.start_hhmm && r.verified_on >= "2026-09-15");
const TABLE = [{ from: "2026-10-10", start_hhmm: "07:00" }, { from: "2026-11-14", start_hhmm: "07:30" }];
const data = rides.map((r) => (r.slug === us.slug ? { ...r, verified_on: "2026-01-02" }    // make one ride stale
  : r.slug === sat.slug ? { ...r, start_hhmm: "06:30", time_local: "6:30 am", start_times: TABLE } : r));
fs.writeFileSync(path.join(tmp, "rides.json"), JSON.stringify(data));
fs.writeFileSync(path.join(tmp, "health.json"), JSON.stringify({ rides: { [world.slug]: { flags: [{ code: "page-gone", severity: "red", since: "2026-10-10" }] } } }));
execFileSync(process.execPath, [path.join(ROOT, "tools", "build-rides.js"), "--data", path.join(tmp, "rides.json"), "--out", out,
  "--health", path.join(tmp, "health.json"), "--today", "2026-10-12"], { stdio: "pipe" });
const read = (...p) => fs.readFileSync(path.join(out, ...p, "index.html"), "utf8");
const S = require("../lib/rides-schema.js");

test("a country page for every country with a ride, and the US as a country", () => {
  for (const cc of new Set(rides.filter((r) => r.country !== "US").map((r) => r.country))) {
    assert.ok(fs.existsSync(path.join(out, S.countrySlug(cc), "index.html")), `missing /rides/${S.countrySlug(cc)}/`);
  }
  assert.match(read("united-states"), /Group rides in the United States/);
});
test("the directory counts countries; the world page tiles them", () => {
  assert.match(read(), /\d+ countries/);
  assert.match(read(), /href="\/rides\/world\/"/);
  const html = read("world");
  assert.match(html, /Pick a country/);
  for (const cc of new Set(rides.filter((r) => r.country !== "US").map((r) => r.country))) assert.match(html, new RegExp(`href="/rides/${S.countrySlug(cc)}/"`));
});

// Pass 15 (Oct 1, 2026): step down, don't scroll.
const LIST_MAX = 12;
const pagesUnder = (dir, depth = 0) => fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory())
  .flatMap((e) => { const d = path.join(dir, e.name); return [...(fs.existsSync(path.join(d, "index.html")) ? [d] : []), ...(depth < 2 ? pagesUnder(d, depth + 1) : [])]; });
const allPages = [out, ...pagesUnder(out)];
const html = (d) => fs.readFileSync(path.join(d, "index.html"), "utf8");
test("no place page shows more than LIST_MAX rides before the reader picks something", () => {
  for (const d of allPages) {
    const h = html(d);
    if (/gr-sub-page|gr-all-page|class="wrap gr-ride"/.test(h)) continue;   // a pick was made, or it's a ride
    const n = (h.match(/<div class="gr-card"/g) || []).length;
    assert.ok(n <= LIST_MAX, `${path.relative(out, d) || "/rides/"} shows ${n} rows`);
  }
});
test("a big city is doorways: kind of ride, made for, which day, and the full list", () => {
  const big = JSON.parse(fs.readFileSync(path.join(out, "hubs.json"), "utf8")).find((h) => h.country === "US" && h.rides > LIST_MAX);
  const dir = path.join(out, big.state.toLowerCase(), big.key.slice(3));
  const h = html(dir);
  assert.match(h, /Kind of ride/); assert.doesNotMatch(h, /Your bike/); assert.match(h, /Which day/); assert.match(h, /class="gr-tile gr-door/);
  assert.ok(fs.existsSync(path.join(dir, "all", "index.html")));
  assert.match(html(path.join(dir, "all")), /id="gr-q"/, "the full list keeps search and filters");
});
test("every link inside /rides/ leads to a page that exists", () => {
  const missing = new Set();
  for (const d of allPages) {
    for (const m of html(d).matchAll(/href="(\/rides\/[^"#?]*)/g)) {
      const u = m[1];
      if (/\.(svg|css|js|json|xml|ics|png|jpg|gpx)$/.test(u)) continue;   // a route’s GPX and map are files, not pages
      const p = path.join(out, u.replace(/^\/rides\//, ""));
      if (!fs.existsSync(path.join(p, "index.html"))) missing.add(`${u} (on ${path.relative(out, d) || "/rides/"})`);
    }
  }
  assert.deepEqual([...missing].slice(0, 10), []);
});
test("the explaining and the form live on their own pages", () => {
  assert.match(read("about"), /FAQPage/);
  assert.match(read("add"), /name="ride-report"/);
  assert.doesNotMatch(read(), /name="ride-report"/);
});
test("every card says when it was checked", () => {
  assert.match(read(S.countrySlug(world.country)), /gr-card-checked/);
});
test("a stale ride leaves the lists but keeps a noindex page with a banner", () => {
  const page = read(us.slug);
  assert.match(page, /noindex/);
  assert.match(page, /gr-banner/);
  assert.ok(!fs.existsSync(path.join(out, us.slug, "ride.ics")));
  assert.ok(!fs.readFileSync(path.join(out, "index.json"), "utf8").includes(`"${us.slug}"`));
  assert.ok(!fs.readFileSync(path.join(out, "sitemap.xml"), "utf8").includes(`/rides/${us.slug}/`));
});
test("a red flag inside the grace period stays listed, with the warning", () => {
  const page = read(world.slug);
  assert.doesNotMatch(page, /noindex/);
  assert.match(page, /gone away/);
});
test("world ride pages speak local time and link their country", () => {
  const page = read(world.slug);
  assert.match(page, new RegExp(`/rides/${S.countrySlug(world.country)}/`));
});
test("live.json carries only listed rides, with a place label", () => {
  const live = JSON.parse(fs.readFileSync(path.join(out, "live.json"), "utf8"));
  const endedOrPaused = rides.filter((r) => r.status === "ended" || r.status === "paused").length;
  assert.ok(live.length === rides.length - 1 - endedOrPaused);
  assert.ok(live.every((r) => r.place && r.slug));
});

test("a host's table of start times: the lists show the time in force, the page and the calendar know the rest", () => {
  // --today 2026-10-12: the next Saturday is Oct 17, after the Oct 10 change
  const live = JSON.parse(fs.readFileSync(path.join(out, "live.json"), "utf8")).find((r) => r.slug === sat.slug);
  assert.equal(live.start_hhmm, "07:00");
  assert.equal(live.time_local, "7:00 am");
  assert.deepEqual(live.start_times, TABLE);
  const page = read(sat.slug);
  assert.match(page, /data-times="\[\[&quot;2026-10-10&quot;,&quot;07:00&quot;\]/);
  assert.match(page, /Then 7:30 am from Nov 14/);
  const ics = fs.readFileSync(path.join(out, sat.slug, "ride.ics"), "utf8").replace(/\r\n /g, "");
  const events = ics.split("BEGIN:VEVENT").slice(1);
  assert.equal(events.length, 2, "one VEVENT per start time still ahead");
  assert.match(events[0], /DTSTART;TZID=America\/[A-Za-z_]+:20261017T070000/);
  assert.match(events[1], /DTSTART;TZID=America\/[A-Za-z_]+:20261114T073000/);
  assert.match(events[0], /UNTIL=20261114T\d{6}Z/, "the first stretch ends before the change");
  assert.match(events[1], new RegExp(`UID:${sat.slug}-from-2026-11-14@`));
});

// Pass 16 (Oct 2, 2026): drawn maps, ride buttons, photos
test("a state page opens on its own map, its cities to tap", () => {
  const h = read("az");
  assert.match(h, /class="gr-map gr-map--area[ "]/);
  assert.match(h, /<a href="\/rides\/az\/phoenix\/" aria-label="Phoenix, \d+ rides">/);
  assert.ok((h.match(/class="gr-map-dot"/g) || []).length >= 10, "a dot per ride");
});
// Pass 17 (Oct 2, 2026): on a phone the area map zooms — bubbles per region, a layer per region of several cities
test("a state with nearby cities gets the phone zoom: region bubbles, zoom layers, chips, map.js", () => {
  const h = read("az");
  assert.match(h, /class="gr-map gr-map--area gr-map--zoomable"/);
  assert.match(h, /<g class="gr-map-reg" data-reg="phoenix" role="button" tabindex="0" aria-label="Phoenix area: \d+ rides in \d+ cities\. Zoom in">/);
  const layer = h.match(/<g class="gr-map-zoom" data-reg="phoenix" data-vb="([^"]+)" data-paths="([^"]+)">/);
  assert.ok(layer, "a zoom layer for the Phoenix area");
  assert.equal(layer[1].split(" ").length, 4, "a viewBox to move to");
  assert.ok(layer[2].split(" ").includes("/rides/az/phoenix/"), "its cities, for the tiles");
  assert.match(h, /<button type="button" class="gr-chip" data-reg="phoenix" aria-pressed="false">Phoenix area/);
  assert.match(h, /<script src="\/rides\/map\.js" defer><\/script>/);
  // a region's number counts each ride once, even where city hubs overlap
  const n = Number(h.match(/aria-label="Phoenix area: (\d+) rides/)[1]);
  const hubs = [...h.matchAll(/<a class="tile-p[^"]*" href="\/rides\/az\/[^"]+\/"[^>]*>.*?<b class="n num">(\d+)<\/b>/g)].map((m) => Number(m[1]));
  assert.ok(n <= hubs.reduce((s, x) => s + x, 0), "deduped, not summed");
});
// Pass 18 (Oct 2, 2026): the maps carry terrain, water and roads; the zoomed views name the interstates
test("maps carry the detail picture, and a zoomed region its roads, water and interstate tags", () => {
  const h = read("az");
  assert.match(h, /<image class="gr-map-pic" href="\/rides\/maps\/detail\/az\.svg"/);
  assert.match(h, /<g class="gr-map-zlayer">.*class="gr-map-road" d="M/);
  assert.match(h, /<g class="gr-map-shield"><rect [^>]+\/><text [^>]+>I-\d+<\/text><\/g>/);
  assert.ok(fs.existsSync(path.join(out, "maps", "detail", "az.svg")), "the picture is written");
  assert.match(read(sat.slug), /class="gr-map-pic" href="\/rides\/maps\/detail\//, "the ride page's small map wears it too");
});
// Pass 20 (Oct 2, 2026): Find a ride asks what kind first; /rides/ asks where; the US page folds its long list
test("the front door asks what kind of ride, and each kind goes somewhere", () => {
  const h = fs.readFileSync(path.join(out, "..", "find-a-ride", "index.html"), "utf8");
  assert.match(h, /<h1>Find a ride<\/h1>/);
  for (const href of ["/rides/", "/tonight/", "/events/2027/charity-rides/", "/find-a-ride/gravel/", "/events/2027/riding/"]) assert.match(h, new RegExp(`<a class="gr-tile gr-door gr-kind[^"]*" href="${href}"`), href);
  assert.match(h, /<details class="gr-fold gr-about">/, "the explaining is folded");
  const g = fs.readFileSync(path.join(out, "..", "find-a-ride", "gravel", "index.html"), "utf8");
  assert.match(g, /href="\/rides\/gravel\/"/); assert.match(g, /href="\/events\/2027\/gravel\/"/);
  const r = read();
  assert.match(r, /id="where-h">Where\? Tap a state<\/h2>/);
  assert.match(r, /class="gr-map gr-map--us"/, "the map is on /rides/");
  const us = read("united-states");
  assert.ok((us.match(/class="gr-row-st"/g) || []).length > 10, "state rows");
  assert.match(us, /<details class="gr-fold">\s*<summary>All \d+, A to Z<\/summary>/);
});
test("the US page is a map you tap, a link for every state with a ride", () => {
  const h = read("united-states");
  const states = new Set(rides.filter((r) => r.country === "US" && r.state !== us.slug).map((r) => r.state));
  for (const st of states) if (st !== "PR") assert.match(h, new RegExp(`<a href="/rides/${st.toLowerCase()}/" aria-label=`), st);
});
test("a ride page shows where it starts, and its buttons carry their marks", () => {
  const h = read(sat.slug);
  assert.match(h, /gr-map--ride/);
  assert.match(h, /class="gr-map-here"/);
  assert.match(h, /class="gr-btn /);
});

// Pass 22 (Oct 2, 2026): ten rider personas tested the directory
const card = (h, slug) => (h.match(new RegExp(`<div class="gr-card" data-slug="${slug}"[\\s\\S]*?</div>`)) || [""])[0];
test("the row says pace and length, never a distance from the city centre", () => {
  const idx = JSON.parse(fs.readFileSync(path.join(out, "index.json"), "utf8"));
  assert.ok(idx.every((r) => typeof r.pc === "string" && typeof r.lg === "string"), "index.json: pc and lg on every ride");
  const g = idx.find((r) => r.s === "dallas-tx-gdb-downtown-gelato-ride");
  assert.equal(g.pc, "13 mph avg"); assert.equal(g.lg, "30 mi");
  assert.deepEqual(g.p, ["easy"], "a posted 13 mph average is not fast");
  for (const d of allPages) assert.doesNotMatch(html(d), /class="gr-dist"/, `${path.relative(out, d)} shows a centre distance`);
  const dallas = read("tx", "dallas", "thursday");
  assert.match(card(dallas, "dallas-tx-gdb-downtown-gelato-ride"), /<span class="gr-card-meta"><em class="gr-wait gr-wait--waits">Waits for you<\/em><span class="gr-card-pc">13 mph avg<\/span><span class="gr-card-lg">30 mi<\/span>/);
  assert.match(dallas, /<span class="gr-card-meta">(?:<em [^>]+>[^<]+<\/em>)?<span class="gr-card-pc">/);
});
test("live.json carries tags, pace and length; hubs.json the url and the town guide", () => {
  const live = JSON.parse(fs.readFileSync(path.join(out, "live.json"), "utf8"));
  assert.ok(live.every((r) => Array.isArray(r.tags) && typeof r.pc === "string" && typeof r.lg === "string"));
  const hubs = JSON.parse(fs.readFileSync(path.join(out, "hubs.json"), "utf8"));
  assert.ok(hubs.every((h) => h.key && h.lat != null && h.lng != null && /^\/rides\/.+\/$/.test(h.url) && (h.guide === null || /^\/towns\//.test(h.guide))));
  assert.equal(hubs.find((h) => h.key === "ca-los-angeles").url, "/rides/ca/los-angeles/");
  assert.equal(hubs.find((h) => h.key === "ca-los-angeles").guide, "/towns/california/los-angeles/");
});
test("no hub is a copy of a bigger one (Watford was London's 28)", () => {
  const hubs = JSON.parse(fs.readFileSync(path.join(out, "hubs.json"), "utf8"));
  assert.ok(!hubs.some((h) => h.key === "gb-watford"));
  assert.ok(!fs.existsSync(path.join(out, "united-kingdom", "watford")));
  assert.match(read("world"), /href="\/rides\/united-kingdom\/"[^>]*>.*?<span class="b">London,/s, "the UK tile names London first");
});
test("the ride page: the facts on the first screen, the drill open for a new rider, the right pace in it", () => {
  const h = read("tempe-az-pmbc-saturday-cycling");
  const top = h.slice(h.indexOf("<h1>"), h.indexOf('class="gr-actions"'));
  assert.match(top, /class="gr-facts gr-facts--key"/); assert.match(top, /<dt>When<\/dt>/); assert.match(top, /<dt>Pace<\/dt>/);
  assert.match(h, /<details class="gr-first gr-fold" open>/, "open on a beginner, no-drop ride");
  assert.doesNotMatch(h, /Expect 20 mph|race or train/);
  assert.match(h, /href="\/rides\/about\/#first-ride">First group ride\? Start here/);
  const bear = read("peoria-az-west-valley-casual-bike-rides-bear-claw-ride");
  assert.doesNotMatch(bear, /breathe hard/);
  assert.match(read("no-drop"), /First group ride\? Start here/); assert.match(read("beginner"), /First group ride\? Start here/);
});
test("e-bikes come from the ride's own words, shown only when stated", () => {
  const sc = read("sun-city-az-sun-city-cycling-club-tuesday-casual-ride");
  assert.match(sc, /<dt>E-bikes<\/dt><dd>Pedal-assist only<small>Class 2 and throttle e-bikes are not allowed\.<\/small>/);
  assert.match(read("scottsdale-az-the-bike-lane-greenbelt-and-canal-rides"), /<dt>E-bikes<\/dt><dd>Welcome/);
  assert.doesNotMatch(read("chandler-az-global-bikes-chandler-north-saturday-ride"), /<dt>E-bikes<\/dt>/, "a shop's name isn't an e-bike rule");
  const idx = JSON.parse(fs.readFileSync(path.join(out, "index.json"), "utf8"));
  assert.ok(idx.find((r) => r.s === "scottsdale-az-the-bike-lane-greenbelt-and-canal-rides").d.includes("ebike"));
  assert.ok(!idx.find((r) => r.s === "chandler-az-global-bikes-chandler-north-saturday-ride").d.includes("ebike"));
});
