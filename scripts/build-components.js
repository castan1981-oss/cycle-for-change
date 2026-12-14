#!/usr/bin/env node
// The component reference (Creative Directive 002, Dec 13, 2026: "Establish a centralized design source, component
// reference page and enforceable creative lock"). `node scripts/build-components.js` -> cfc-site/try/components/.
//
// A reference, not a proposal: it shows the site's components as they render today, in the site's own chrome and
// sheets, so the Creative Director and Robert can see what exists before the master compositions arrive. The samples
// are cut from live pages (the markup each generator wrote), not rewritten; the swatches and the type scale come from
// design/tokens.json. Where Directive 002 removes something that is still live (the Dec 3 mint, wine, Overpass Mono
// and capital kickers), the page says so next to it. Nothing here changes how any other page looks.
//
// noindex by meta and by header (netlify.toml), in no sitemap, linked from nowhere. Rebuild it after a chrome change.
"use strict";
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const C = require("./chrome.js");
const M = require("./mark-2027.js");
const PH = require("./photos.js");
const T = JSON.parse(fs.readFileSync(path.join(ROOT, "design/tokens.json"), "utf8"));
const G = require("./graphics.js");

const V = 2;   // 2: the Directive 011 workbench (Dec 13, 2026)
const OUT = path.join(ROOT, "cfc-site/try/components/index.html");
const read = (rel) => fs.readFileSync(path.join(ROOT, "cfc-site", rel), "utf8");

// The first element whose opening tag matches `open`, with everything inside it (same-name tags counted).
function cut(html, open, from = 0) {
  const re = new RegExp(open, "g");
  re.lastIndex = from;
  const m = re.exec(html);
  if (!m) throw new Error(`build-components: no element matches ${open}`);
  const tag = m[0].match(/^<([a-z0-9]+)/i)[1];
  const tags = new RegExp(`<(/?)${tag}\\b[^>]*>`, "gi");
  tags.lastIndex = m.index;
  let depth = 0, t;
  while ((t = tags.exec(html))) {
    depth += t[1] ? -1 : 1;
    if (depth === 0) return { html: html.slice(m.index, tags.lastIndex), end: tags.lastIndex };
  }
  throw new Error(`build-components: ${open} never closes`);
}
const cutN = (html, open, n) => {
  const out = [];
  let at = 0;
  for (let i = 0; i < n; i++) { const c = cut(html, open, at); out.push(c.html); at = c.end; }
  return out.join("\n");
};
// Samples sit on this page, so their ids would clash or jump; their links go nowhere from here.
const tame = (s) => s.replace(/\sid="[^"]*"/g, "").replace(/\saria-labelledby="[^"]*"/g, "").replace(/\shref="[^"]*"/g, ' href="#"');

const ride = read("rides/scottsdale-az-bicycle-haus-friday-shop-ride/index.html");
const hub = read("rides/az/phoenix/index.html");
const hubAll = read("rides/az/phoenix/all/index.html");
const town = read("towns/arizona/phoenix/index.html");
const shops = read("towns/arizona/phoenix/bike-shops/index.html");
const event = read("events/center-ride-out/index.html");

const S = {
  crumbs: tame(cut(ride, '<nav class="crumbs"').html),
  tiles: tame(cut(hub, '<div class="gr-tiles"').html),
  rows: `<div class="gr-grid">${tame(cutN(hubAll, '<div class="gr-card"', 3))}</div>`,
  doors: tame(cut(town, '<nav class="res-grid"').html),
  picks: tame(cut(shops, '<div class="place-filter-btns"').html),
  facts: tame(cut(event, '<dl class="facts"').html),
  fold: tame(cut(ride, '<details class="gr-first gr-fold"').html),
};

const esc = C.esc;
const today = new Date().toISOString().slice(0, 10);

function swatches() {
  return Object.entries(T.color).map(([name, c]) => {
    const dark = ["bruise", "tar", "drained-pool", "gunmetal", "pink-ink", "pink-down", "patina-deep"].includes(name);
    return `<li class="cx-sw"><span class="cx-chip" style="background:${c.hex};color:${dark ? "#EFEDEA" : "#1C1A22"}">${esc(c.hex)}</span>
      <b>${esc(name)}</b><span class="cx-small"><code>${esc(c.token)}</code>. ${esc(c.role)}</span></li>`;
  }).join("\n");
}

function scale() {
  const order = ["h1", "display", "h2", "h3", "h4", "lede", "intro", "body", "small", "label"];
  return order.map((k) => `<li class="cx-type"><span class="cx-small">--fs-${k}</span>
      <span style="font-size:var(--fs-${k});font-weight:${["h1", "display", "h2"].includes(k) ? 800 : k === "label" ? 700 : 400};line-height:1.1">Somebody always waits at the top</span></li>`).join("\n");
}

const NOTE = (s) => `<p class="cx-note">${s}</p>`;
const REMOVED = (s) => `<p class="cx-note cx-note--off"><b>Removed by Directive 002, still live:</b> ${s}</p>`;

const sections = [
  ["mark", "The mark", `
    <p>From <code>scripts/mark-2027.js</code>, the only source. Five cuts and a file of its own. Only ever spells cycle for.
      Usage rights still to confirm (design/MEDIA-REGISTER.md).</p>
    <div class="cx-grid2">
      <figure class="cx-tile">${M.LINE("cx-mark")}<figcaption>LINE, on concrete</figcaption></figure>
      <figure class="cx-tile cx-dark">${M.LINE("cx-mark")}<figcaption>LINE, on bruise</figcaption></figure>
      <figure class="cx-tile">${M.STACK("cx-mark cx-mark--stack")}<figcaption>STACK</figcaption></figure>
      <figure class="cx-tile cx-dark">${M.STACK("cx-mark cx-mark--stack")}<figcaption>STACK, on bruise</figcaption></figure>
      <figure class="cx-tile">${M.WORD("cx-mark")}<figcaption>WORD (for a sign whose plate is type)</figcaption></figure>
      <figure class="cx-tile cx-pool"><img src="/favicon-512.png" alt="The icon: the mark stacked on its plate." width="96" height="96"><figcaption>FILE(): the icon</figcaption></figure>
    </div>
    ${NOTE("The footer's sign at the foot of this page is the mark with “change” on the plate.")}`],

  ["color", "Color", `
    <p>After Hours and the pink family, from <code>design/tokens.json</code>. Values match <code>/chrome.css</code>
      (a test keeps them in step).</p>
    <ul class="cx-swatches">${swatches()}</ul>
    ${REMOVED(`mint (<code>--spark</code>) and wine (<code>--wine</code>), the Dec 3 “2027 look”. Mint colors the labels in the dark rooms
      (the closing block and the footer below); wine colors the town guides' place cards.`)}
    ${NOTE(`Rules: ${T.color_rules.map(esc).join(" ")}`)}`],

  ["type", "Type", `
    <p>Overpass only, self-hosted. The fluid scale, as declared:</p>
    <ul class="cx-scale">${scale()}</ul>
    <div class="cx-grid2">
      <div class="cx-tile cx-left"><span class="cx-small">Label today</span><p class="eyebrow">Maricopa County · Arizona</p></div>
      <div class="cx-tile cx-left"><span class="cx-small">Label, Directive 002</span><p class="eyebrow" style="font-family:var(--body);font-weight:700;letter-spacing:0;text-transform:none;color:var(--mute)">Maricopa County · Arizona</p></div>
    </div>
    ${REMOVED("Overpass Mono and the capital kickers on labels, eyebrows and fact terms (the left tile). Directive 002 keeps sentence case in Overpass, 13px / 700, gunmetal (the right tile, the site's rule before Dec 3).")}`],

  ["buttons", "Buttons and links", `
    <div class="cx-row"><a class="btn" href="#">Ride with me</a><a class="btn btn--ghost" href="#">Find a group ride</a><a class="btn btn--sm" href="#">Brief this ride</a></div>
    <div class="cx-row cx-dark"><a class="btn btn--bone" href="#">Ride with me</a><a class="btn btn--ghost" href="#">Find a group ride</a></div>
    <div class="cx-row"><a class="link" href="#">Read the last ride</a></div>
    ${NOTE("Buttons alone keep capitals. One primary per screen. No pink on hover or press. (Homepage B uses pink buttons by Robert's direction; its own sheet.)")}`],

  ["picks", "Picks", `<div class="cx-row cx-wrap">${S.picks}</div>${NOTE("From the Phoenix bike shops page.")}`],
  ["crumbs", "Crumbs", `${S.crumbs}${NOTE("From a ride page.")}`],
  ["doors", "Doors", `${S.doors}${NOTE("A town guide's tiles, from the Phoenix guide.")}`],
  ["tiles", "Tiles", `${S.tiles}${NOTE("The kind-of-ride step, from the Phoenix rides hub.")}`],
  ["rows", "Rows", `${S.rows}${NOTE("Three ride rows, from Phoenix's full list.")}`],
  ["facts", "Fact grid", `${S.facts}${NOTE("From the Center Ride Out event page.")}`],
  ["fold", "Fold", `${S.fold}${NOTE("From a ride page: a hairline above and below, + then −, never rotating.")}`],
  ["field", "Field", `
    <label class="cx-small" for="cx-field">Your name</label>
    <input class="field" id="cx-field" type="text" autocomplete="off">
    ${NOTE("A box with a 1px ink edge, plaster inside, 17px words, 52px tall.")}`],
  ["photo", "Photo", `${PH.figure("robert-boise", { eager: true })}${NOTE("Clean edge, no grade, the place · month caption under it (scripts/photos.js). Homepage B has no captions by Robert's direction.")}`],
  ["ending", "The ending", `
    <p>Every inner page ends on the closing block, then the footer (both below, as they render on every page).</p>
    ${NOTE("Its headline today is \u201cI\u2019d like to say I ride for everyone else. I ride because it changed me.\u201d (<code>pledge()</code> in scripts/chrome.js), on about 2,500 pages. Whether it falls under the contested line Directive 002 takes out of proposed copy is Robert\u2019s call (design/CREATIVE-SPEC.md, open decisions).")}`],
  ["homepage-b", "Homepage B", `
    <p>The live homepage has its own sheet and script (<code>tools/home-b/page.html</code>): its header, footer, pink buttons and
      films are not on this page. Screenshots at 390, 768 and 1440 are in the Creative Director package.</p>`],
];


// ── The Directive 011 workbench ─────────────────────────────────────────────────────────────────────────────────────
// Cadence's preliminary ruling (Dec 13, 2026): "Return a single staging component workbench for creative review rather
// than separate competing design directions." Five slots, in the ruling's order, each shown EMPTY at the three master
// widths with the verified facts a drawing would be handed. No composition is proposed here: a slot fills only when a
// renderer built from an approved master is added to scripts/graphics.js.
const ALL = JSON.parse(fs.readFileSync(path.join(ROOT, "cfc-site/rides/rides.json"), "utf8"));
const LISTED = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, "cfc-site/rides/live.json"), "utf8")).map((r) => r.slug));
const RIDES = ALL.filter((r) => LISTED.has(r.slug));
const n = (x) => x.toLocaleString("en-US");

// The slot's real width on its page at each master width, measured on staging (the Downtempo ride page's fact column
// and the Arizona hub's heading column, Dec 13, 2026). Height is the master's to set.
const SLOT_W = { ride: { 390: 357, 768: 704, 1440: 718 }, hub: { 390: 357, 768: 704, 1440: 1248 } };
const NEEDS = { R1: ["name", "kinds", "week", "start", "place.start", "pace"], R3: ["week", "start"], R4: ["pace", "drop"], R2: ["name", "kinds", "week", "start"] };
const FIELD = { name: "Name", kinds: "Kind of ride", week: "Days of the week", start: "Start time", "place.start": "Start place by name", pace: "Pace, host's words", drop: "Drop policy" };

// One real ride per case a master has to answer. First match wins, Arizona first, so the page is steady between builds.
const pool = RIDES.slice().sort((a, b) => (b.state === "AZ") - (a.state === "AZ") || a.slug.localeCompare(b.slug));
const bySlug = (slug) => RIDES.find((r) => r.slug === slug);
const first = (fn) => pool.find(fn);
const CASES = [
  ["The reference page: every field known", bySlug("phoenix-az-downtempo-ride") || first((r) => r.pace && r.drop_policy !== "unknown" && r.start_hhmm)],
  ["Pace in words, no number", first((r) => r.pace && !/\d/.test(r.pace) && r.frequency === "weekly" && r.days && r.days.length === 1)],
  ["Three or more days a week", first((r) => r.frequency === "weekly" && r.days && r.days.length >= 3 && r.start_hhmm)],
  ["A week-of-the-month rule", first((r) => r.monthly_rule && r.monthly_rule.length)],
  ["Every other week", first((r) => r.frequency === "biweekly")],
  ["Posted date by date", first((r) => r.frequency === "irregular")],
  ["The start time changes through the year", first((r) => r.start_times && r.start_times.length)],
  ["No start time on record", first((r) => !r.start_hhmm && r.days && r.days.length)],
  ["No pace and no drop policy on record", first((r) => !r.pace && r.drop_policy === "unknown")],
  ["On a seasonal break", first((r) => r.status === "seasonal-break")],
].filter(([, r]) => r).map(([label, r]) => ({ label, facts: G.rideFacts(r, today) }));

const none = '<span class="cx-none">not on record</span>';
const DAY_NAME = { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" };
const SHOW = {
  name: (f) => esc(f.name),
  kinds: (f) => (f.kinds ? esc(f.kinds.join(", ")) : none),
  place: (f) => esc([f.place.start, f.place.neighborhood, f.place.city, f.place.region].filter(Boolean).join(" · ")) + (f.place.start ? "" : ` <span class="cx-none">(no start place by name)</span>`),
  week: (f) => (f.week ? esc(G.DAYS.filter((d, i) => f.week[i]).map((d) => DAY_NAME[d]).join(" ")) : none),
  frequency: (f) => esc(f.frequency || "") || none,
  monthly: (f) => (f.monthly ? esc(f.monthly.map((m) => `${m.ord} ${DAY_NAME[m.day]}`).join(", ")) : "none"),
  start: (f) => (f.start ? esc(f.start.text) : none),
  starts: (f) => (f.starts ? esc(f.starts.map((x) => `${G.hhmmText(x.hhmm)} from ${x.from}`).join("; ")) : "none"),
  pace: (f) => (f.pace ? `${esc(f.pace.words)}<span class="cx-small">${esc([f.pace.text, f.pace.bands && f.pace.bands.join(" / "), f.pace.speed ? `${f.pace.speed.lo}–${f.pace.speed.hi} ${f.pace.speed.unit}` : "no posted speed"].filter(Boolean).join(" · "))}</span>` : none),
  drop: (f) => (f.drop ? esc(f.drop) : none),
};
const HEAD = { name: "Name", kinds: "Kind", place: "Place", week: "Days", frequency: "How often", monthly: "Month rule", start: "Start", starts: "Start changes", pace: "Pace", drop: "Drop policy" };

function frames(id) {
  const slot = G.SLOTS[id];
  if (slot.card) {
    return `<div class="cx-frames"><div class="cx-slot cx-slot--card" style="aspect-ratio:${slot.card.width}/${slot.card.height}">
      <span><b>${id}</b> · ${slot.card.width} × ${slot.card.height} · awaiting master</span></div></div>
    <div class="cx-grid2"><figure class="cx-tile"><img src="/og-cfc-2.png" alt="The card every page sends today: the mark on its ground." width="${slot.card.width}" height="${slot.card.height}" loading="lazy" style="width:100%;height:auto"><figcaption>What every page sends today</figcaption></figure></div>`;
  }
  const w = SLOT_W[slot.template];
  return `<div class="cx-frames" tabindex="0" role="group" aria-label="${id}: the empty slot at the three master widths. Scrolls sideways.">${G.WIDTHS.map((vw) => `
      <div class="cx-slot" style="width:${w[vw]}px"><span><b>${id}</b> at ${vw} · ${w[vw]} wide · height from the master · awaiting master</span></div>`).join("")}
    </div>`;
}

function factsTable(id) {
  const cols = G.SLOTS[id].reads;
  return `<div class="cx-scroll" tabindex="0" role="group" aria-label="${id}: the facts handed to a drawing, by case. Scrolls sideways."><table class="cx-table">
    <thead><tr><th scope="col">Case</th>${cols.map((c) => `<th scope="col">${esc(HEAD[c])}</th>`).join("")}</tr></thead>
    <tbody>${CASES.map(({ label, facts }) => `<tr><th scope="row">${esc(label)}<span class="cx-small">${esc(facts.name)}</span></th>${cols.map((c) => `<td>${SHOW[c](facts)}</td>`).join("")}</tr>`).join("\n")}</tbody>
  </table></div>`;
}

function reach(id) {
  const c = G.coverage(RIDES, NEEDS[id]);
  return `<ul class="cx-reach"><li><b>${n(c.every)}</b> of ${n(c.total)} listed rides have every field</li>${NEEDS[id].map((k) => `<li>${esc(FIELD[k])}: ${n(c.by[k])}</li>`).join("")}</ul>`;
}

// Hubs: four real ones of different sizes, from the listed rides.
const states = {};
for (const r of RIDES) if (r.country === "US" && r.state) (states[r.state] = states[r.state] || []).push(r);
const small = Object.entries(states).sort((a, b) => a[1].length - b[1].length || a[0].localeCompare(b[0]))[0];
const world = RIDES.filter((r) => r.country !== "US");
const worldTop = Object.entries(world.reduce((m, r) => ((m[r.country] = m[r.country] || []).push(r), m), {})).sort((a, b) => b[1].length - a[1].length)[0];
const HUBS = [
  ["A big state", G.hubFacts({ name: "Arizona", region: "AZ", country: "US" }, states.AZ || [])],
  small && ["The smallest state page", G.hubFacts({ name: small[1][0].region || small[0], region: small[0], country: "US" }, small[1])],
  worldTop && ["A country page", G.hubFacts({ name: worldTop[1][0].region && worldTop[1].every((r) => r.region === worldTop[1][0].region) ? worldTop[1][0].region : worldTop[0], country: worldTop[0] }, worldTop[1])],
  ["A kind-of-ride page", G.hubFacts({ name: "Gravel group rides" }, RIDES.filter((r) => (r.discipline || []).includes("gravel")))],
].filter(Boolean);
const hubTable = () => `<div class="cx-scroll" tabindex="0" role="group" aria-label="H1: the facts handed to a drawing, by case. Scrolls sideways."><table class="cx-table">
    <thead><tr><th scope="col">Case</th><th scope="col">Place</th><th scope="col">Rides</th><th scope="col">Kinds</th><th scope="col">Rides by day, Mon to Sun</th></tr></thead>
    <tbody>${HUBS.map(([label, f]) => `<tr><th scope="row">${esc(label)}</th><td>${esc(f.place.name)}</td><td>${n(f.count)}</td><td>${f.kinds ? esc(f.kinds.map((k) => `${k.kind} ${k.n}`).join(", ")) : none}</td><td>${f.week ? esc(f.week.join(" · ")) : none}</td></tr>`).join("\n")}</tbody>
  </table></div>`;

const BENCH_NOTE = {
  R1: "Sits at the top of the ride page, with the name. The page keeps its text rows whatever is drawn: a graphic never holds the only copy of a fact.",
  R3: "A ride with a week-of-the-month rule, an every-other-week ride and a ride posted date by date each need their own answer in the master: seven days alone would say “every week”.",
  R4: "Pace is the host's words on 87% of rides, and a posted speed on fewer. Drop policy is known on a little over half. The master needs a state for words only, and one for nothing on record.",
  R2: "A file, not inline. How the cards get made (only when a ride's facts change, or on request with a long cache) is a build decision I bring once the card design exists; 1,400 cards are not rendered on every deploy.",
  H1: "The heading of a hub page and its card. 913 pages: city, state, country and kind-of-ride hubs. A hub with one ride and a hub with a hundred use the same slot.",
};
const bench = G.ORDER.map((id) => {
  const slot = G.SLOTS[id];
  const tier = slot.tier.map((t) => ["0, a still drawing", "1, moves once then stays still"][t]).join(" or ");
  return [`d011-${id.toLowerCase()}`, `${id} · ${slot.name}`, `
    <dl class="cx-spec">
      <div><dt>Status</dt><dd><b>Awaiting master.</b> Empty until Cadence supplies 390, 768 and 1440.</dd></div>
      <div><dt>On the page today</dt><dd>${esc(slot.now)}</dd></div>
      <div><dt>Motion tier</dt><dd>${esc(tier)}</dd></div>
      <div><dt>Size limit</dt><dd>${slot.inline ? `${n(slot.budget)} bytes inline, its share of the ride page's 15 KB` : `A ${slot.card.width} × ${slot.card.height} file; nothing added to the page`}</dd></div>
    </dl>
    ${frames(id)}
    <h3 class="cx-h3">${id === "H1" ? "Hub pages it can fill" : "Rides it can fill today"}</h3>
    ${id === "H1" ? `<ul class="cx-reach"><li><b>913</b> hub pages: 862 city, country and kind hubs and 51 states</li><li>Every hub has a place and a ride count</li></ul>` : reach(id)}
    <h3 class="cx-h3">What a drawing is handed</h3>
    ${id === "H1" ? hubTable() : factsTable(id)}
    ${NOTE(BENCH_NOTE[id])}`];
});
const benchIntro = `<section class="cx-sec cx-bench" id="d011" aria-labelledby="d011-h"><div class="wrap">
    <h2 class="cx-h2" id="d011-h">Directive 011 workbench</h2>
    <p>Five slots, in the order of the preliminary ruling: R1, R3, R4, R2, H1. Each is shown empty at its real width on
      the page, with the verified facts a drawing would be handed for ${CASES.length} real rides. No composition is proposed.
      A slot fills when a renderer built from an approved master is added to <code>scripts/graphics.js</code>; until then
      every page keeps the text it has.</p>
    <nav class="cx-jump" aria-label="The five slots">${bench.map(([id, h]) => `<a href="#${id}">${esc(h)}</a>`).join("")}</nav>
    <h3 class="cx-h3">Rules every drawing has to pass</h3>
    <ul class="cx-rules">
      <li>Colors are the approved tokens or the ink it sits in. No new color, no value written by hand.</li>
      <li>Type is the page's Overpass. No font named in a drawing, no texture, no filter, no grain.</li>
      <li>Named for screen readers, or hidden from them when the same facts are in the text beside it.</li>
      <li>A width, a height and a viewBox, so nothing shifts as the page loads.</li>
      <li>Tier 0 first. Tier 1 moves once in CSS and stops; reduced motion shows the finished state. No script, no loop.</li>
      <li>No request of its own. R1, R3 and R4 together stay inside 15 KB of a ride page.</li>
    </ul>
    ${NOTE("These are checked by <code>lint()</code> in scripts/graphics.js on every drawing before it reaches a page; the build stops on a failure. Tests: tools/test/graphics.test.js.")}
  </div></section>
${bench.map(([id, h, inner]) => `  <section class="cx-sec cx-bench" id="${id}" aria-labelledby="${id}-h"><div class="wrap">
    <h2 class="cx-h2" id="${id}-h">${esc(h)}</h2>
    ${inner}
  </div></section>`).join("\n")}`;

const body = `<main id="main" class="cx">
  <div class="wrap">
    <p class="cx-small">Reference only · noindex · built ${today}</p>
    <h1 class="cx-h1">Components</h1>
    <p class="lede">The Directive 011 workbench, then what the site's parts look like today. A reference for the
      Creative Director, not a proposal. Nothing here is a new design.</p>
    <nav class="cx-jump" aria-label="On this page"><a href="#d011">Directive 011 workbench</a>${sections.map(([id, h]) => `<a href="#${id}">${esc(h)}</a>`).join("")}</nav>
  </div>
${benchIntro}
${sections.map(([id, h, inner]) => `  <section class="cx-sec" id="${id}" aria-labelledby="${id}-h"><div class="wrap">
    <h2 class="cx-h2" id="${id}-h">${esc(h)}</h2>
    ${inner}
  </div></section>`).join("\n")}
${C.PLEDGE}
</main>`;

const css = `
.cx{padding-bottom:0}
.cx .wrap{max-width:1120px;margin:0 auto;padding:0 var(--pad,20px)}
.cx-h1{font-size:var(--fs-h1);font-weight:800;line-height:1;margin:var(--s2) 0 var(--s3)}
.cx-h2{font-size:var(--fs-h3);font-weight:800;margin:0 0 var(--s3)}
.cx-sec{padding:var(--s5) 0;border-top:1px solid var(--line-s)}
.cx-small{display:block;font-size:13px;font-weight:700;color:var(--mute)}
.cx-note{margin:var(--s3) 0 0;font-size:var(--fs-small);color:var(--mute);max-width:60ch}
.cx-note--off{border-left:3px solid var(--creosote-ink);padding-left:var(--s2);color:var(--asphalt)}
.cx-jump{display:flex;flex-wrap:wrap;gap:var(--s1);margin:var(--s4) 0}
.cx-jump a{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border:1px solid var(--line-s);background:var(--paper);color:var(--asphalt);font-weight:700;font-size:.875rem;text-decoration:none}
.cx-grid2{display:grid;gap:var(--s2);grid-template-columns:1fr}
@media (min-width:760px){.cx-grid2{grid-template-columns:1fr 1fr}}
.cx-tile{margin:0;padding:var(--s4) var(--s3) var(--s2);background:var(--paper);border:1px solid var(--line);display:flex;flex-direction:column;align-items:center;gap:var(--s2);color:var(--asphalt)}
.cx-left{align-items:flex-start}
.cx-tile figcaption{font-size:13px;font-weight:700;color:var(--mute)}
.cx-dark{background:var(--asphalt);color:var(--paper)}
.cx-dark figcaption{color:var(--dust)}
.cx-pool{background:var(--pool)}
.cx-pool figcaption{color:var(--dust)}
.cx-mark{width:min(100%,300px);height:auto}
.cx-mark--stack{width:min(100%,160px)}
.cx-swatches,.cx-scale{list-style:none;margin:0;padding:0;display:grid;gap:var(--s2)}
.cx-swatches{grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr))}
.cx-sw{display:grid;gap:4px}
.cx-chip{display:flex;align-items:flex-end;height:88px;padding:10px;font-weight:700;font-size:13px;border:1px solid var(--line)}
.cx-type{display:grid;gap:4px;padding-bottom:var(--s2);border-bottom:1px solid var(--line)}
.cx-row{display:flex;flex-wrap:wrap;gap:var(--s2);align-items:center;padding:var(--s3);border:1px solid var(--line);margin-bottom:var(--s2)}
.cx-row.cx-dark{border-color:var(--asphalt)}
.cx-wrap{gap:var(--s1)}
.cx-h3{font-size:var(--fs-h4);font-weight:800;margin:var(--s4) 0 var(--s2)}
.cx-bench{background:var(--paper)}
.cx-spec{margin:0 0 var(--s3);display:grid;gap:var(--s1)}
.cx-spec div{display:grid;gap:2px;padding:var(--s1) 0;border-top:1px solid var(--line)}
@media (min-width:760px){.cx-spec div{grid-template-columns:200px 1fr;gap:var(--s2)}}
.cx-spec dt{font-size:13px;font-weight:700;color:var(--mute)}
.cx-spec dd{margin:0}
.cx-frames,.cx-scroll{overflow-x:auto;display:flex;gap:var(--s2);align-items:flex-start;padding-bottom:var(--s1)}
.cx-slot{flex:none;min-height:120px;border:1px dashed var(--line-s);background:var(--bone);display:flex;align-items:center;justify-content:center;padding:var(--s2);font-size:13px;font-weight:700;color:var(--mute);text-align:center}
.cx-slot--card{flex:1 1 auto;width:100%;max-width:600px;min-height:0}
.cx-reach,.cx-rules{margin:0;padding-left:1.1em;display:grid;gap:4px}
.cx-reach{list-style:none;padding:0;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr))}
.cx-reach li:first-child{grid-column:1/-1}
.cx-table{border-collapse:collapse;min-width:720px;width:100%;font-size:var(--fs-small)}
.cx-table th,.cx-table td{text-align:left;vertical-align:top;padding:10px 12px 10px 0;border-top:1px solid var(--line)}
.cx-table thead th{font-size:13px;font-weight:700;color:var(--mute);border-top:0}
.cx-table tbody th{font-weight:700;min-width:180px}
.cx-none{color:var(--creosote-ink);font-weight:700}
`;

const page = `<!doctype html>
<html lang="en">
<head>
${C.head({
  title: "Components, reference — Cycle for Change",
  description: "The site's components as they render today, for the creative team. A reference, not a page for riders.",
  url: "https://cycleforchange.org/try/components/",
  styles: ["/events/events.css", "/rides/rides.css"],
  robots: "noindex, nofollow",
})}
<style>${css}</style>
</head>
<body>
${C.HEADER}
${body}
${C.FOOTER}
${C.CHROME_JS}
</body>
</html>
`;

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, page);
console.log(`build-components: wrote ${path.relative(ROOT, OUT)} (v${V}, ${bench.length} workbench slots, ${sections.length} reference sections)`);
