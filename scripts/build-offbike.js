// node scripts/build-offbike.js → cfc-site/offbike/index.html (Dec 21, 2026). Off-bike 2027: the private page where the
// people Robert invites go through every apparel concept, Pass, Maybe or Keep. A private tool with no site chrome, like
// /training/ and /dashboard/. One code for everyone and no name (his calls, Dec 21, 2026); the
// tallies open only with his own sign-in. Rules and storage: netlify/functions/lib/apparel.js. Nothing about the designs
// is built in: the artwork and its list are locked in cfc-site/offbike/art/ (tools/offbike/pack.js) and open in the
// browser with the password, because the repo is public. Bump V when offbike.css or offbike.js changes.
// Dec 26, 2026: "Final picks" (#oFinal) sits over the All view's rows: Robert's own two selections, locked like the rest
// (tools/offbike/picks.js → art/f-*.bin). The section is empty here; the page fills it once the code has opened it.
"use strict";
const fs = require("fs");
const path = require("path");
const C = require("./chrome.js");
const M = require("./mark-2027.js");
const GATE = require("../netlify/functions/lib/offbike-gate.json");
const V = 15;
const TICK = "All on the bike. &nbsp;●&nbsp; Watch it happen. &nbsp;●&nbsp; 10,000 miles. &nbsp;●&nbsp; Learning to race. &nbsp;●&nbsp; ";
const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <title>Off-bike 2027 — Cycle for Change</title>
  <meta name="robots" content="noindex, nofollow">
  <link rel="icon" href="/favicon.svg?v=${C.ICON_V}" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/favicon-180.png?v=${C.ICON_V}">
  <link rel="preload" href="/fonts/overpass-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/offbike/offbike.css?v=${V}">
</head>
<body>
<header class="o-head">
  <a class="o-mark" href="/offbike/" aria-label="Off-bike 2027">${M.LINE("o-mark-svg", true)}</a>
  <button type="button" class="o-quiet" id="oOut" hidden>Sign out</button>
</header>
<main id="main">
  <noscript><p class="o-pad">This page needs JavaScript turned on.</p></noscript>

  <section id="oGate" hidden aria-labelledby="oGateH">
    <div class="o-hero">
      <p class="o-kick">Pop-up · invite only</p>
      <p class="o-big" aria-hidden="true">off-<i>bike</i></p>
      <p class="o-plate">2027</p>
    </div>
    <div class="o-tick" aria-hidden="true"><div>${TICK.repeat(4)}</div></div>
    <div class="o-door">
      <h1 id="oGateH">Help pick the pop-up.</h1>
      <p class="o-lede">Every piece. Pass, Maybe or Keep. Robert sent you the code.</p>
      <form id="oForm">
        <label class="o-lab" for="oPw">Code</label>
        <input class="o-field" id="oPw" type="text" inputmode="numeric" autocomplete="off" autocapitalize="off" maxlength="200" required>
        <button class="o-btn o-btn--ink" type="submit">Start</button>
        <p class="o-say" id="oGateSay" role="status" aria-live="polite" hidden></p>
      </form>
      <p class="o-small">We keep your answers so your place is saved on this phone. No name, nothing else. Nothing here is for sale.</p>
    </div>
  </section>

  <div id="oApp" hidden>
    <div class="o-hero o-hero--in">
      <p class="o-kick">Pop-up · private</p>
      <p class="o-big" aria-hidden="true">off-<i>bike</i></p>
      <div class="o-hi o-hi--a" id="oH1"></div><div class="o-hi o-hi--b" id="oH2"></div><div class="o-hi o-hi--c" id="oH3"></div>
      <p class="o-plate" id="oCount">2027</p>
    </div>
    <div class="o-tick" aria-hidden="true"><div>${TICK.repeat(4)}</div></div>
    <div class="o-intro">
      <h1 class="o-vh">Off-bike 2027</h1>
      <p id="oIntro"></p>
      <p class="o-small">Go through them on your own. Your place is saved, so stop and come back whenever. Nothing here is for sale or approved to be made.</p>
      <p class="o-stat" id="oStat" role="status" aria-live="polite"></p>
    </div>
    <nav class="o-nav" aria-label="Off-bike"><div id="oViews"></div><div id="oColls"></div><div id="oStats" hidden></div></nav>

    <section id="oVote" class="o-vote">
      <div class="o-prog"><span><b id="oPn"></b> <span id="oPt"></span></span><span id="oPl"></span></div>
      <div class="o-track"><i id="oPb"></i></div>
      <div id="oCard">
        <div class="o-stage" id="oStage"><span id="oBox"></span><button type="button" class="o-bigger" id="oBigger">Bigger</button><span class="o-stamp" id="oStamp" hidden></span></div>
        <div class="o-fb" id="oFb" hidden><button type="button" data-s="0">Front</button><button type="button" data-s="1">Back</button></div>
        <div class="o-meta" id="oMeta"></div>
        <div class="o-acts" id="oActs"><button type="button" data-v="p">Pass</button><button type="button" data-v="m">Maybe</button><button type="button" data-v="k">Keep</button></div>
        <div class="o-sm"><button type="button" id="oUndo">← Back to the last one</button><button type="button" id="oSkip">Skip for now →</button></div>
      </div>
      <div class="o-done" id="oDone" hidden><b>That’s the lot.</b><p id="oDoneP"></p><button type="button" class="o-btn o-btn--line" id="oDoneGal">Look through them all</button></div>
    </section>
    <section id="oFinal" class="o-final" hidden aria-labelledby="oFinalH">
      <h2 id="oFinalH">Final picks</h2>
      <p class="sub">Robert’s picks. Design mockups, not part of the vote.</p>
      <div class="o-final-grid" id="oFinalGrid"></div>
    </section>
    <section id="oRails" hidden></section>
    <p class="o-none" id="oNone" hidden>Nothing here yet.</p>
    <section id="oResults" hidden></section>

    <div class="o-bar"><p id="oTally"></p></div>
  </div>
</main>

<div class="o-shade" id="oShade" hidden></div>
<section class="o-pop" id="oPop" hidden aria-label="One piece">
  <div class="o-pop-top"><b id="oVn"></b><span><button type="button" id="oPrev">Back one</button><button type="button" id="oNext">Next</button><button type="button" id="oClose">Close</button></span></div>
  <div class="o-zoom" id="oZoom"><div id="oZin"></div></div>
  <div class="o-tools"><span id="oZhint">Tap the picture to zoom</span><button type="button" id="oSheet">See the full sheet</button><button type="button" id="oSave" hidden>Download this picture</button></div>
  <p class="o-savesay" id="oSaveSay" role="status" aria-live="polite"></p>
  <div class="o-fb" id="oPfb" hidden><button type="button" data-s="0">Front</button><button type="button" data-s="1">Back</button></div>
  <div class="o-pop-meta"><p id="oVd"></p><p id="oVs"></p><div id="oVflags"></div></div>
  <div class="o-acts" id="oPacts"><button type="button" data-v="p">Pass</button><button type="button" data-v="m">Maybe</button><button type="button" data-v="k">Keep</button></div>
  <label class="o-lab o-note">Note for this one<textarea id="oNote" maxlength="600" placeholder="Bigger, smaller, different shirt…"></textarea></label>
  <p class="o-studio"><button type="button" id="oStudio" hidden>Size it in the studio</button><span id="oStudioSay" role="status"></span></p>
</section>
<script>window.OFFBIKE=${JSON.stringify({ salt: GATE.salt, iter: GATE.iter, v: V })};</script>
<script src="/offbike/offbike.js?v=${V}" defer></script>
</body>
</html>
`;
function run() {
  const out = path.join(__dirname, "..", "cfc-site", "offbike", "index.html");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  return out;
}
if (require.main === module) console.log("wrote", path.relative(process.cwd(), run()));
module.exports = { run, V };
