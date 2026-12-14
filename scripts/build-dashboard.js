// node scripts/build-dashboard.js → cfc-site/dashboard/index.html (Nov 29, 2026). Robert's one page behind one sign-in:
// blocks (eight at most), the first of them everything Claude has made for him. A private tool with no site chrome,
// like /training/, and it uses /training/'s sign-in. Rules and storage: netlify/functions/lib/dash.js. Nothing is built
// in but the mark; the blocks and their links come from the store after he signs in (the repo is public).
// build-calendar.js runs this at its end. Bump V when dash.css or dash.js changes.
"use strict";
const fs = require("fs");
const path = require("path");
const C = require("./chrome.js");
const M = require("./mark-2027.js");
const V = 5;   // Dec 13, 2026: reviews, video OKs, check-ins and routes; a posted review goes up through the hourly job
const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>Dashboard — Cycle for Change</title>
  <meta name="robots" content="noindex, nofollow">
  <link rel="icon" href="/favicon.svg?v=${C.ICON_V}" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/favicon-180.png?v=${C.ICON_V}">
  <link rel="preload" href="/fonts/overpass-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/dashboard/dash.css?v=${V}">
</head>
<body>
<header class="d-head">
  <a class="d-mark" href="/dashboard/" aria-label="Dashboard, all blocks">${M.LINE("d-mark-svg", true)}</a>
  <button type="button" class="d-quiet" id="dOut" hidden>Sign out</button>
</header>
<main id="main">
  <noscript><p class="d-pad">The dashboard needs JavaScript turned on.</p></noscript>

  <section class="d-pad d-door" id="dSign" hidden aria-labelledby="dSignH">
    <h1 id="dSignH">Dashboard</h1>
    <p class="d-lede">One sign-in for all of it.</p>
    <form id="dSignForm">
      <input type="text" name="username" value="robert" autocomplete="username" hidden>
      <label class="d-lab" for="dPw">Password</label>
      <input class="d-field" id="dPw" type="password" autocomplete="current-password" maxlength="200" required>
      <button class="d-btn d-btn--ink" type="submit">Sign in</button>
      <p class="d-say" role="status" aria-live="polite" hidden></p>
    </form>
    <p class="d-small">It's your Training password. No password yet? Open your Training invite link first.</p>
  </section>

  <div id="dApp" hidden>
    <p class="d-say d-pad" id="dSay" role="status" aria-live="polite" hidden></p>
    <div id="dView"></div>
  </div>
</main>
<script src="/dashboard/dash.js?v=${V}" defer></script>
</body>
</html>
`;
function run() {
  const out = path.join(__dirname, "..", "cfc-site", "dashboard", "index.html");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  return out;
}
if (require.main === module) console.log("wrote", path.relative(process.cwd(), run()));
module.exports = { run, V };
