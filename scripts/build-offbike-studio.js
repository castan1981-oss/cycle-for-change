// node scripts/build-offbike-studio.js → cfc-site/offbike/studio/index.html (Dec 21, 2026). The transfer studio: put
// artwork on a tee, sweatshirt, hoodie, bottle or cap in real inches, then take the art at true size and a print sheet.
// Robert: "there's got to be some sort of program that helps you put together sizing of the iron-on stencils … design
// one that we can use ourselves … hosted on the website, just like we did the pop-up logo design page."
// A private tool with no site chrome, like /offbike/ (noindex by meta and by /offbike/*'s header, never in a sitemap,
// the nav or llms.txt). No code to get in: nothing on it is private. It carries the mark and whatever file he adds, and
// a file he adds never leaves his phone. The mark's paths are handed to the page from mark-2027.js here, never retyped.
// The designer side (Dec 21, 2026; Robert: "What if I want my designer to be able use the website like a tool"): the
// "Pieces" section and designer.js. It stays shut, and sends nothing, until the designer's private link or Robert's own
// sign-in opens it (netlify/functions/lib/studio.js). "Pieces" in the header is its door. Once open it shows each
// piece's pop-up picture, unlocked in the browser with the pop-up's own code (window.OFFBIKE is the pop-up's public salt).
// Bump V when studio.css, studio.js or designer.js changes.
"use strict";
const fs = require("fs");
const path = require("path");
const C = require("./chrome.js");
const M = require("./mark-2027.js");
const V = 4;
const GATE = require("../netlify/functions/lib/offbike-gate.json");   // the pop-up's salt and count: public, the same the vote page carries
const POP_V = require("./build-offbike.js").V;                       // the vote page's version: the locked art files' address carries it
const ds = (s) => [...s.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
const MARK = { cycle: ds(M.CYCLE_PATHS), for: ds(M.FOR_PATHS), plate: M.PLATE_D };
const step = (id, by) => `<div class="s-step"><button type="button" data-step="${id}" data-by="-${by}" aria-label="Less">−</button><input class="s-field" id="${id}" type="number" inputmode="decimal" step="any"><button type="button" data-step="${id}" data-by="${by}" aria-label="More">+</button></div>`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <title>Off-bike studio — Cycle for Change</title>
  <meta name="robots" content="noindex, nofollow">
  <link rel="icon" href="/favicon.svg?v=${C.ICON_V}" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/favicon-180.png?v=${C.ICON_V}">
  <link rel="preload" href="/fonts/overpass-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/offbike/studio/studio.css?v=${V}">
  <style id="sPage"></style>
</head>
<body>
<header class="s-head">
  <a class="s-mark" href="/offbike/studio/" aria-label="Off-bike studio">${M.LINE("s-mark-svg", true)}</a>
  <span class="s-nav"><button type="button" class="s-back" id="dOpen">Pieces</button><a class="s-back" href="/offbike/">The pop-up</a></span>
</header>
<p class="s-say d-doorsay" id="dDoorSay" role="status" hidden></p>
<p class="s-say d-doorsay" id="dDoorLink" hidden><a href="/dashboard/">Open the dashboard to sign in</a></p>
<main id="main">
  <noscript><p class="s-open">This page needs JavaScript turned on.</p></noscript>
  <div class="s-open">
    <p class="s-kick">Off-bike · studio</p>
    <h1>Size it. Place it. <i>Press it.</i></h1>
    <p class="s-lede">Put the art on the shirt, the bottle or the cap and read the real inches: how wide, how far below the collar, how far off center. Then take the file at true size.</p>
  </div>

  <section class="s-sec d-sec" id="dSec" aria-labelledby="dh" hidden>
    <h2 id="dh">The pieces</h2>
    <p class="s-say" id="dWho"></p>
    <p class="s-say" id="dEmpty" hidden>Nothing on the shelf yet. Add the first piece below.</p>
    <ul class="s-list" id="dShelf"></ul>
    <details class="s-fold"><summary>Add a piece</summary><div>
      <div id="dKeptRow" hidden><span class="s-lab">Kept on the pop-up</span><div class="s-chips" id="dKept"></div></div>
      <div class="s-two">
        <label><span class="s-lab">Its code, like P02</span><input class="s-field" id="dCode" type="text" maxlength="8" autocapitalize="characters" autocomplete="off"></label>
        <label><span class="s-lab">A short name</span><input class="s-field" id="dName" type="text" maxlength="60" autocomplete="off"></label>
      </div>
      <button type="button" class="s-btn" id="dAdd">Put it on the shelf</button>
    </div></details>
    <div id="dPiece" hidden>
      <p class="s-pieceh" id="dPieceH"></p>
      <p class="s-warn" id="dLock" hidden></p>
      <div class="d-ref" id="dRef" hidden>
        <div id="dRefPic"></div>
        <div class="s-chips d-reffb" id="dRefFb" hidden><button type="button" class="s-chip" data-s="0">Front</button><button type="button" class="s-chip" data-s="1">Back</button></div>
        <p class="s-say" id="dRefSay"></p>
        <div class="d-refcode" id="dRefCode" hidden><label class="s-lab" for="dRefIn">The pop-up’s code</label><div class="d-refrow"><input class="s-field" id="dRefIn" type="text" inputmode="numeric" autocomplete="off" maxlength="40"><button type="button" class="s-btn" id="dRefGo">Show the picture</button></div></div>
      </div>
      <div id="dFileRow"><label class="s-filebtn">Add or replace the art (SVG or PNG)<input id="dFile" type="file" accept="image/svg+xml,.svg,image/png,image/jpeg,image/webp"></label></div>
      <ul class="d-checks" id="dChecks"></ul>
      <p class="s-say">Set it on the garment in steps 1 and 2 below, then save the layout here.</p>
      <button type="button" class="s-btn" id="dSave">Save this layout to the piece</button>
      <button type="button" class="s-btn" id="dPack">Printer pack: every size, SVG, PDF and PNG</button>
      <p class="s-h3">Notes on this piece</p>
      <ul class="d-thread" id="dThread" hidden></ul>
      <label class="s-lab" for="dNote" id="dNoteLab">Note</label>
      <textarea class="d-note" id="dNote" rows="3" maxlength="600" placeholder="What changed, what to look at, what to fix"></textarea>
      <button type="button" class="s-btn" id="dSayBtn">Add the note</button>
      <button type="button" class="s-btn s-btn--fill" id="dSend">Send it to Robert</button>
      <button type="button" class="s-btn s-btn--fill" id="dApprove" hidden>Approve it</button>
      <button type="button" class="s-btn" id="dBack" hidden>Send it back with the note</button>
      <button type="button" class="s-btn" id="dReopen" hidden>Open it again</button>
      <div class="s-acts"><button type="button" class="s-quiet" id="dRemove" hidden>Remove this piece</button></div>
    </div>
    <p class="s-say" id="dSay" role="status"></p>
  </section>

  <section class="s-sec" aria-labelledby="h1">
    <h2 id="h1"><b>1</b> What is it going on?</h2>
    <div class="s-chips" id="sProd" style="margin-top:14px"></div>
    <div id="sSizeRow"><span class="s-lab">Size</span><div class="s-chips" id="sSize"></div></div>
    <span class="s-lab">Color</span><div class="s-chips" id="sColor"></div>
    <label class="s-any">Any other color<input type="color" id="sAny" aria-label="Pick any color"></label>
    <details class="s-fold"><summary>My measurements</summary><div>
      <div class="s-two">
        <label><span class="s-lab" id="sLa"></span><input class="s-field" id="sA" type="number" inputmode="decimal" step="any" aria-describedby="sDimSay"></label>
        <label><span class="s-lab" id="sLb"></span><input class="s-field" id="sB" type="number" inputmode="decimal" step="any"></label>
      </div>
      <p class="s-say" id="sDimSay"></p>
    </div></details>
  </section>

  <section class="s-sec" aria-labelledby="h2">
    <h2 id="h2"><b>2</b> Put the art on</h2>
    <div class="s-work">
      <div class="s-left">
        <div class="s-stagebar"><div class="s-chips" id="sSide"></div></div>
        <div class="s-stage" id="sStageWrap">
          <canvas id="sStage" role="img" aria-label=""></canvas>
          <div class="s-grab" id="sGrab" hidden><div class="s-corner" id="sCorner"></div></div>
        </div>
        <p class="s-hint">Drag the art to move it. Pinch it, or pull the pink corner, to size it. Inches, laid flat.</p>
      </div>
      <div>
        <span class="s-lab">The art</span>
        <div class="s-chips" id="sArt"></div>
        <label class="s-filebtn">Add your own file<input id="sFile" type="file" accept="image/svg+xml,image/png,image/webp,image/jpeg"></label>
        <p class="s-say">An SVG stays vector all the way to the printer. A PNG or photo works for sizing and printed transfers.</p>
        <p class="s-say" id="sFileSay" hidden></p>
        <span class="s-lab">Where</span>
        <div class="s-chips" id="sPre"></div>
        <p class="s-say" id="sNone">Pick a spot and the art lands there at the size shops usually start from.</p>

        <div id="sPiece" hidden>
          <p class="s-pieceh" id="sPieceH"></p>
          <p class="s-say" id="sSay"></p>
          <p class="s-warn" id="sWarn" role="status" hidden></p>
          <label class="s-lab" for="sW">Width, inches</label>${step("sW", 0.25)}
          <label class="s-lab" for="sD" id="sDl"></label>${step("sD", 0.25)}
          <label class="s-lab" for="sX" id="sXl"></label>${step("sX", 0.25)}
          <div id="sInkRow"><span class="s-lab">Letters</span><div class="s-chips" id="sInk"></div></div>
          <label class="s-lab" for="sQ">How many to press</label>${step("sQ", 1)}
          <div class="s-acts"><button type="button" class="s-quiet" id="sCenter">Center it</button><button type="button" class="s-quiet" id="sDel">Take it off</button></div>
          <details class="s-fold" id="sRunFold"><summary>The same look on every size</summary><div>
            <table class="s-run"><tbody id="sRun"></tbody></table>
            <p class="s-say">The width follows the chest, to the quarter inch.</p>
          </div></details>
        </div>
        <ul class="s-list" id="sList"></ul>
      </div>
    </div>
  </section>

  <section class="s-sec" id="sOut" aria-labelledby="h3" hidden>
    <h2 id="h3"><b>3</b> Take it to the press</h2>
    <button type="button" class="s-btn s-btn--fill" id="sCard">Save the placement card</button>
    <p class="s-h3">The art, at true size</p>
    <div class="s-three">
      <button type="button" class="s-btn" id="sArtSvg">SVG</button>
      <button type="button" class="s-btn" id="sArtPdf">PDF</button>
      <button type="button" class="s-btn" id="sArtPng">PNG</button>
    </div>
    <p class="s-say" id="sFmtSay"></p>
    <p class="s-say" id="sOutSay" role="status"></p>
    <label class="s-check"><input type="checkbox" id="sMirror"><span>Mirror it. Yes for vinyl you cut and for iron-on paper made for light fabric. No for printed DTF transfers and for dark-fabric paper.</span></label>
    <p class="s-h3">Print it yourself</p>
    <span class="s-lab">Paper</span><div class="s-chips" id="sPaper"></div>
    <button type="button" class="s-btn" id="sBuild">Lay out the sheets</button>
    <p class="s-say" id="sSheetSay" role="status"></p>
    <button type="button" class="s-btn s-btn--fill" id="sPrint" hidden>Print</button>
    <div class="s-sheets" id="sSheets"></div>
  </section>

  <section class="s-sec" aria-labelledby="h4">
    <h2 id="h4">Which transfer for what</h2>
    <dl class="s-know">
      <dt>Printed transfers (DTF)</dt><dd>Full color on any fabric color. A print shop makes them from the art file at the size you set, and you press them. Don’t mirror the file.</dd>
      <dt>Vinyl you cut</dt><dd>One flat color a layer, so the mark is two layers: the letters, then the pink plate. Cut it mirrored.</dd>
      <dt>Iron-on paper from a home printer</dt><dd>Light-fabric paper prints mirrored and goes face down. Dark-fabric paper prints the right way round and goes face up.</dd>
      <dt>Bottles and anything hard</dt><dd>A heat transfer won’t hold on a plastic bottle. Use a decal: cut vinyl or a UV-printed sticker, at the size from here.</dd>
      <dt>Heat, time and pressure</dt><dd>They come from whoever made the transfer. Go by their sheet, and press one test first.</dd>
    </dl>
  </section>
  <p class="s-end" id="dEnd">A file you add is read on this phone and stays on this phone. Nothing is sent anywhere. Your layout is kept in this browser so it is here next time.</p>
</main>
<script>window.CFC_MARK=${JSON.stringify(MARK)};</script>
<script>window.OFFBIKE=${JSON.stringify({ salt: GATE.salt, iter: GATE.iter, v: POP_V })};</script>
<script src="/offbike/studio/studio.js?v=${V}"></script>
<script src="/offbike/studio/designer.js?v=${V}"></script>
</body>
</html>
`;
const out = path.join(__dirname, "..", "cfc-site", "offbike", "studio", "index.html");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log("offbike studio → cfc-site/offbike/studio/index.html (" + html.length + " bytes)");
