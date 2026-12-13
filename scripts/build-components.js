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

const V = 1;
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

const body = `<main id="main" class="cx">
  <div class="wrap">
    <p class="cx-small">Reference only · noindex · built ${today}</p>
    <h1 class="cx-h1">Components</h1>
    <p class="lede">What the site's parts look like today. A reference for the Creative Director, not a proposal. Nothing
      here is new: the samples are cut from live pages.</p>
    <nav class="cx-jump" aria-label="On this page">${sections.map(([id, h]) => `<a href="#${id}">${esc(h)}</a>`).join("")}</nav>
  </div>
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
console.log(`build-components: wrote ${path.relative(ROOT, OUT)} (v${V}, ${sections.length} sections)`);
