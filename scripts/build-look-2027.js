#!/usr/bin/env node
// The 2027 look, as a preview of the homepage (Robert, Dec 3, 2026: "I would be down to adopting this hue and these
// color patterns. I think the homepage looks cool." Then, asked whether to stage it as a preview: "I think we should
// do that"). `node scripts/build-look-2027.js` -> cfc-site/try/2027-look/index.html.
//
// A PREVIEW ONLY: noindex, in no sitemap, linked from nowhere, no site chrome (like /try/checkin/). The live homepage
// (build-home.js) is untouched. It is here so he can open it on his phone and decide.
//
// What it tries (his words: the site's logo going one way, the poster look going the other, "when they hit, that's
// what I want you to make"). From the site: the mark and its pink plate (mark-2027.js), bruise, plaster, the lifted
// pink, Overpass, the homepage's own words and order. From the posters he sent: big thin numerals and dates in a mono
// (Overpass Mono, the same family, self-hosted), ruled rows on a pink field, one mint spark (#9CF09A) on the dark
// ground, a wine ink (#5E1A3A) on the pink, and one black-and-white photo with a fine grain (tools/look-2027-art.py).
// Three of §3's rules are bent here on purpose and nowhere else: mono caps labels, a grained photo, words on a photo.
// Nothing is typed that the site already knows: the rides are chrome.js RIDING, the count is data/tally.json painted
// live from /api/strava, the give links are the homepage's.
"use strict";
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const { RIDING, esc } = require("./chrome.js");
const M = require("./mark-2027.js");
const tally = JSON.parse(fs.readFileSync(path.join(ROOT, "data/tally.json"), "utf8"));

const V = 1;
const CRO_GIVE = "https://give.lalgbtcenter.org/fundraiser/7694885"; // as in build-home.js
const CTZ_GIVE = "https://donate.sfaf.org/fundraiser/7720349";
const miles = Math.round(tally.miles).toLocaleString("en-US");
const byslug = Object.fromEntries(RIDING.map((r) => [r.slug, r]));
const cro = byslug["center-ride-out"], ctz = byslug["cycle-to-zero"];

const mark = (cls, ink) => M.FILE({ ink }).replace("<svg ", `<svg class="${cls}" role="img" aria-label="cycle for" `);
const up = (s) => esc(String(s).toUpperCase());
const give = (r, org, href) => r ? `<a class="give" href="${href}" target="_blank" rel="noopener noreferrer"><span class="mono">${up(r.date)}</span><span class="give-n"><b>${esc(r.name)}</b>, ${esc(org)}</span><span class="mono">GIVE →</span></a>` : "";
const rows = RIDING.map((r) => `<li><a class="row${r.status === "confirmed" ? "" : " row--soft"}" href="${r.href}"><span class="row-n">${up(r.name)}</span><span class="mono row-d">${r.status === "tba" || !r.date ? "DATES TO COME" : up(r.date) + (r.status === "projected" ? ", PROJECTED" : "")}</span></a></li>`).join("\n");

// the loop: the site's pink one way round, the mint the other, meeting at the plate
function loop() {
  const cx = 500, cy = 500, R = 380, N = 44, out = [];
  for (let i = 0; i < N; i++) {
    const a = -90 + (i + 0.5) * 360 / N, off = Math.abs(((a + 90 + 180) % 360) - 180);
    if (off < 14) continue;
    const left = (a + 90) % 360 > 180, x = cx + R * Math.cos(a * Math.PI / 180), y = cy + R * Math.sin(a * Math.PI / 180);
    out.push(`<rect x="-13" y="-34" width="26" height="68" rx="3" fill="${left ? "#E3ABC0" : "#9CF09A"}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a + 90).toFixed(1)})"/>`);
  }
  out.push(`<rect x="-64" y="-50" width="128" height="100" rx="9" fill="#C2557F" transform="translate(500 120) rotate(-5)"/>`);
  return `<svg class="loop" viewBox="0 30 1000 880" aria-hidden="true" focusable="false">${out.join("")}</svg>`;
}

const css = `
@font-face{font-family:"Overpass";font-style:normal;font-weight:100 900;font-display:swap;src:url(/fonts/overpass-latin.woff2) format("woff2")}
@font-face{font-family:"Overpass Mono";font-style:normal;font-weight:300 700;font-display:swap;src:url(/fonts/overpass-mono-latin.woff2) format("woff2")}
:root{--bruise:#1C1A22;--tar:#141218;--plaster:#EFEDEA;--plate:#C2557F;--lift:#E3ABC0;--wine:#5E1A3A;--spark:#9CF09A;--pad:20px}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bruise);color:var(--plaster);font-family:"Overpass",system-ui,sans-serif;font-size:17px;line-height:1.45}
a{color:inherit;text-decoration:none}
a:focus-visible{outline:2px solid var(--plaster);outline-offset:3px}
.pink a:focus-visible,.light a:focus-visible{outline-color:var(--bruise)}
img{display:block;max-width:100%;height:auto}
h1,h2,p,ul{margin:0;padding:0}
ul{list-style:none}
.mono{font-family:"Overpass Mono",ui-monospace,monospace;font-size:13px;letter-spacing:.08em}
.wrap{max-width:1180px;margin:0 auto;padding:0 var(--pad)}
.note{background:var(--spark);color:var(--bruise);padding:10px var(--pad);font-size:14px;font-weight:700}
.hero{position:relative;min-height:100svh;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden}
.hero picture,.hero picture img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 40%}
.hero::after{content:"";position:absolute;left:0;right:0;bottom:0;height:62%;background:var(--bruise);opacity:.68}
.hero-top,.hero-in{position:relative;z-index:1;width:100%;max-width:1180px;margin:0 auto}
.hero-top{display:flex;justify-content:space-between;align-items:center;padding:20px var(--pad)}
.mark{height:28px;width:auto}
.hero-top a{min-height:44px;display:flex;align-items:center}
.hero-in{display:flex;flex-direction:column;gap:18px;padding:0 var(--pad) 28px}
.kick{color:var(--spark)}
h1{font-weight:800;font-size:clamp(44px,12vw,104px);line-height:.95;letter-spacing:-.045em}
h1 span{display:block;white-space:nowrap}
.gives{border-bottom:1px solid var(--spark)}
.give{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;min-height:54px;border-top:1px solid var(--spark)}
.give-n{font-size:16px;line-height:1.2}
.give .mono{white-space:nowrap}
.give-n b{font-weight:800}
.btn{font-family:"Overpass Mono",ui-monospace,monospace;font-size:13px;letter-spacing:.14em;min-height:48px;display:flex;align-items:center;justify-content:center;background:var(--plaster);color:var(--bruise);padding:0 22px}
.count{padding:48px 0 52px}
.count-n{font-family:"Overpass Mono",ui-monospace,monospace;font-weight:300;font-size:clamp(88px,27vw,220px);line-height:.95;letter-spacing:-.06em;color:var(--spark)}
.count p{margin-top:12px;line-height:1.7}
.pink{background:var(--lift);color:var(--wine);padding:24px 0 44px}
.cal-h{display:flex;justify-content:space-between;align-items:flex-end;padding:14px 0 26px}
h2{font-weight:800;font-size:clamp(34px,9vw,72px);line-height:.94;letter-spacing:-.045em}
.plate{display:inline-block;background:var(--plate);color:var(--plaster);font-weight:900;line-height:1;letter-spacing:-.03em;border-radius:.09em;padding:.26em .42em .08em;transform:rotate(-2.5deg);transform-origin:0 100%}
.cal-h .plate{font-size:30px}
.row{display:flex;justify-content:space-between;align-items:baseline;gap:14px;border-top:2px solid var(--wine);padding:13px 0 14px;min-height:48px}
.row-n{font-weight:800;font-size:19px;line-height:1.05;letter-spacing:-.02em}
.row-d{white-space:nowrap;font-weight:500}
.row--soft .row-d{font-weight:400}
.rows li:last-child .row{border-bottom:2px solid var(--wine)}
.all{display:flex;justify-content:space-between;align-items:center;min-height:52px;font-weight:500}
.light{background:var(--plaster);color:var(--bruise)}
.story{display:grid}
.story picture{display:block}
.story img{width:100%;aspect-ratio:1/1.1;object-fit:cover;object-position:50% 30%}
.story-in{display:flex;flex-direction:column;gap:18px;padding:30px var(--pad) 48px}
.say{font-weight:800;font-size:clamp(29px,7.6vw,46px);line-height:1.04;letter-spacing:-.035em}
.sign{display:flex;align-items:flex-end;gap:8px;padding-top:8px}
.sign svg{height:40px;width:auto}
.sign .plate{font-size:22px;margin-bottom:6px;white-space:nowrap}
.orgs{padding:44px 0 48px}
.orgs .wrap{display:flex;flex-direction:column;gap:20px}
.loop{width:150px;height:auto}
.org{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:60px;border-top:1px solid var(--spark);font-weight:800;font-size:18px}
.org .mono{color:var(--spark);font-weight:400}
.orgs ul{border-bottom:1px solid var(--spark)}
.foot{background:var(--tar);border-top:1px solid #4A4E55;padding:36px 0 44px}
.foot .wrap{display:flex;flex-direction:column;gap:22px}
.foot .mark{height:38px;align-self:flex-start}
.help{color:var(--lift);line-height:1.8}
.help a{text-decoration:underline;text-underline-offset:3px}
@media (min-width:900px){
  :root{--pad:56px}
  .mark{height:38px}
  .hero::after{height:100%;opacity:.45}
  .hero-in{display:grid;grid-template-columns:1fr 440px;align-items:end;gap:56px;padding-bottom:60px}
  .hero-l{display:flex;flex-direction:column;gap:26px}
  .hero-r{display:flex;flex-direction:column;gap:22px}
  .mono{font-size:14px}
  .rows{columns:2;column-gap:56px}
  .rows li{break-inside:avoid}
  .row-n{font-size:22px}
  .story{grid-template-columns:5fr 7fr}
  .story picture{height:100%}
  .story img{height:100%;aspect-ratio:auto}
  .story-in{justify-content:center;padding:72px 56px}
  .loop{width:200px}
}
@media (max-width:899px){.hero-l,.hero-r{display:contents}}
`;

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>The 2027 look, a preview — Cycle for Change</title>
<meta name="description" content="A preview of a new look for the Cycle for Change homepage. Not the live site.">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#1C1A22">
<link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml">
<link rel="preload" href="/fonts/overpass-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/overpass-mono-latin.woff2" as="font" type="font/woff2" crossorigin>
<style>${css}</style>
</head>
<body>
<p class="note">A preview of a new look. The live homepage hasn’t changed.</p>
<main>
<section class="hero">
<picture><source srcset="/img/try/shadow-bw-1.avif" type="image/avif"><source srcset="/img/try/shadow-bw-1.webp" type="image/webp"><img src="/img/try/shadow-bw-1.jpg" width="1200" height="1600" alt="Robert’s shadow on the road with one hand up in a peace sign, the bars in front and a mountain ahead."></picture>
<div class="hero-top">${mark("mark", "#EFEDEA")}<a class="mono" href="/">LIVE SITE →</a></div>
<div class="hero-in">
<div class="hero-l">
<p class="mono kick">MILE ZERO → 1 JAN 2027</p>
<h1><span>10,000 miles.</span><span>One year.</span><span>All on the bike.</span></h1>
</div>
<div class="hero-r">
<div class="gives" role="group" aria-label="Give to one of my rides">
${give(cro, "the Center", CRO_GIVE)}
${give(ctz, "SFAF", CTZ_GIVE)}
</div>
<a class="btn" href="/rides/">FIND A GROUP RIDE</a>
</div>
</div>
</section>

<section class="count"><div class="wrap">
<div class="count-n" data-miles>${miles}</div>
<p class="mono">TRAINING MILES SINCE JUNE 1<br>THE 10,000 START JAN 1</p>
</div></section>

<section class="pink"><div class="wrap">
<div class="cal-h"><h2>The 2027 rides<br>I’m doing.</h2><span class="plate">2027</span></div>
<ul class="rows">
${rows}
</ul>
<a class="all mono" href="/events/2027/riding/"><span>ALL MY 2027 RIDES, WITH SIGN-UP LINKS</span><span>→</span></a>
</div></section>

<section class="light story">
<picture><source srcset="/img/ph/robert-peace-2.avif" type="image/avif"><source srcset="/img/ph/robert-peace-2.webp" type="image/webp"><img src="/img/ph/robert-peace-2.jpg" width="1080" height="1440" loading="lazy" alt="Robert in a red helmet on a desert road with his bike, throwing a peace sign."></picture>
<div class="story-in">
<p class="mono">IT ALWAYS SAYS CYCLING</p>
<p class="say">I’d like to say I ride for everyone else. I ride because it changed me.</p>
<p>So the sign changes. What comes after the word is up to whoever’s riding.</p>
<p class="sign">${M.WORD("sign-w", true).replace('aria-hidden="true" focusable="false"', 'role="img" aria-label="cycle for" style="color:#1C1A22"')}<span class="plate">mental clarity</span></p>
</div>
</section>

<section class="orgs"><div class="wrap">
${loop()}
<h2>The orgs I ride for.</h2>
<p>You sign up or give on their page. None of it comes through me.</p>
<ul>
<li><a class="org" href="${CRO_GIVE}" target="_blank" rel="noopener noreferrer"><span>Los Angeles LGBT Center</span><span class="mono">GIVE →</span></a></li>
<li><a class="org" href="${CTZ_GIVE}" target="_blank" rel="noopener noreferrer"><span>San Francisco AIDS Foundation</span><span class="mono">GIVE →</span></a></li>
</ul>
</div></section>
</main>
<footer class="foot"><div class="wrap">
${mark("mark", "#EFEDEA")}
<p class="mono help">IF IT’S NOW: <a href="tel:988">988</a>, CALL OR TEXT, ANY HOUR<br>TREVOR PROJECT <a href="tel:18664887386">1-866-488-7386</a></p>
<p class="mono">PHOENIX → 2027 · LOOK v${V}</p>
</div></footer>
<script>
(function(){var el=document.querySelector("[data-miles]");if(!el||!window.fetch)return;
fetch("/api/strava",{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){var m=typeof d.miles==="number"?d.miles:d.totalMiles;if(typeof m==="number"&&m>0)el.textContent=Math.round(m).toLocaleString("en-US")}).catch(function(){});})();
</script>
</body>
</html>
`;
const out = path.join(ROOT, "cfc-site/try/2027-look/index.html");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log("wrote", path.relative(ROOT, out), html.length, "bytes,", RIDING.length, "rides");
