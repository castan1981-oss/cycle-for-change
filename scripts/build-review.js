#!/usr/bin/env node
"use strict";
/*
  build-review.js — writes the ride review page, cfc-site/review/ (Dec 13, 2026).
  Run from the repo root:  node scripts/build-review.js      (the deploy runs it after the calendar build)

  Cadence's Directive 010, Robert's carousel ("Would you ride with them again?"): riders helping riders find the right
  group ride or race. A community resource, not a review system for Cycle for Change's own rides. Four taps and one
  optional line; no account, no name; nothing shows until a person has read it.

  Writes:
    cfc-site/review/index.html        the page (wears the chrome; dark)
    cfc-site/review/thanks/index.html where the form lands without the page script (noindex)
    cfc-site/review/picks.json        what can be reviewed: listed group rides (rides/live.json) and the 2027 calendar
  By hand, beside them: cfc-site/review/review.css and review.js. Bump V when either changes.

  The form posts to /api/review (netlify/functions/review-in.js; v 2 in tools/lib/reviews.js, which holds the questions
  and the tags). Cadence's Ruling 010-A: nothing unread is public. A review goes into a private queue (Netlify Blobs)
  that Robert reads on /dashboard/; his Post it puts it in data/ride-reviews.json and the deploy shows it: a group
  ride's review on its ride page and here, a race's here (event pages don't show reviews yet). /privacy/ says this;
  keep the two in step.
  It works without the page script: both question sets show, the rider types the ride's name, the post lands on
  /review/thanks/ (or a short page that says what's missing). Robert picks the ride before that one posts.
  It is the one review form: a ride page's "Review this ride" opens /review/?ride=<slug>, and the check-in's
  "How was it?" (cfc-site/ride/) asks the same four group-ride questions and sends to the same place.
*/
const fs = require("fs");
const path = require("path");
const CHROME = require("./chrome.js");
const RV = require("../tools/lib/reviews.js");
const RT = require("../tools/lib/review-targets.js");

const V = 3;   // Dec 13, 2026: Ruling 010-B, rider tips for group rides ("Ride it. Pass it on.")
const ROOT = path.resolve(__dirname, "..");
const DIR = path.join(ROOT, "cfc-site", "review");
const esc = CHROME.esc, attr = CHROME.attr;
const n = (x) => Number(x).toLocaleString("en-US");

// ---------- what can be reviewed ----------
const live = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, "cfc-site", "rides", "live.json"), "utf8")); } catch (e) { return []; } })();
const rides = (Array.isArray(live) ? live : [])
  .filter((r) => r && r.slug && r.name)
  .map((r) => [r.slug, r.name, [r.city, r.state || r.region || r.country].filter(Boolean).join(", ")])
  .sort((a, b) => a[1].localeCompare(b[1]));
const T = RT.load(ROOT);
const events = [...T.eventMap.values()]
  .map((e) => [e.slug, e.name, e.place, e.category, e.href])
  .sort((a, b) => a[1].localeCompare(b[1]));
const picks = { v: 1, rides, events };

// ---------- approved reviews, newest first (the "From riders" list) ----------
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "June", "July", "Aug", "Sept", "Oct", "Nov", "Dec"];
const monthOf = (d) => { const m = /^(\d{4})-(\d{2})/.exec(d || ""); return m ? `${MON[+m[2] - 1]} ${m[1]}` : ""; };
const posted = RT.read("data/ride-reviews.json", [])
  .map((raw) => RV.valid(raw, { rides: T.rides, events: T.events }))
  .filter(Boolean)
  .sort(RV.byNewest);
const SHOW = 6;
const recentItem = (rv) => {
  const t = RT.targetOf(rv, T);
  if (!t) return "";
  return `<li class="rv-item">
        <p class="rv-item-what"><a href="${attr(t.href)}">${esc(t.name)}</a><span>${RV.isEvent(rv) ? "Race review" : RV.isTip(rv) ? "Group ride tip" : "Group ride review"} · ${esc(t.place)}</span></p>
        ${RV.tagsOf(rv).length ? `<ul class="rv-tags">${RV.tagsOf(rv).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
        ${rv.words ? `<blockquote class="rv-words"><p>“${esc(rv.words)}”</p></blockquote>` : ""}
        <p class="rv-by">${RV.anon(rv) ? "A rider" : `${esc(rv.name)}${rv.from ? `, ${esc(rv.from)}` : ""}`} <span>${RV.anon(rv) ? "Anonymous" : "Signed"} · ${esc(monthOf(rv.date))}</span></p>
      </li>`;
};
const recentList = posted.slice(0, SHOW);
const recent = recentList.map(recentItem).filter(Boolean);
// Ruling 010-A: a review from the ride pages' old form carries the rider's first name; say why it differs
const SIGNED_NOTE = "Signed reviews came in before Dec 13, 2026, when the form asked for a first name. Tips and reviews since then are anonymous.";

// ---------- the form ----------
// Both sets are in the page, open and live, so the form works without the page script (the rider answers the set for
// what they rode; the kind decides which set is kept). The race set's fields are named e_<key> so the two sets never
// share a radio group. Ruling 010-B: a group ride gets rider tips (pace, regroup, first group ride, size); a race keeps
// its four review questions. The script shows one set at a time and turns the other off.
const opts = (key, a, kind) => a.map(([v, label]) => `<label class="rv-opt"><input type="radio" name="${kind === "event" ? "e_" : ""}${key}" value="${attr(v)}"><span>${esc(label)}</span></label>`).join("");
const askSet = (kind) => RV.QUESTIONS[kind].map(({ key, q, a }) => `
        <fieldset class="rv-ask">
          <legend>${esc(q)}</legend>
          <div class="rv-opts">${opts(key, a, kind)}</div>
        </fieldset>`).join("");

const title = "Group ride tips and race reviews";
const description = "Riders helping riders find the right group ride or race. Four taps and a tip for the next rider. No account, no name; every one is read before it goes up.";
const url = "/review/";
const ld = [{
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "Ride it. Pass it on.",
  url: CHROME.SITE + url,
  description,
  isAccessibleForFree: true,
  publisher: { "@type": "Organization", name: "Cycle for Change", url: CHROME.SITE },
}];

// The closing block, with the line Cadence's Ruling 010-A resolved against Founder Approval 002-C. This page only:
// the ruling says not to carry it to the rest of the site on our own.
const CLOSE = CHROME.pledge({ line: "Watch it happen." });

const page = `<!DOCTYPE html>
<!-- Generated by scripts/build-review.js. Edit that script, not this file. -->
<html lang="en">
<head>
${CHROME.head({ title, description, url, ld, dark: true, styles: [`/review/review.css`] })}
</head>
<body class="theme-dark rv-page">
${CHROME.HEADER}
<main id="main" class="wrap rv">
  <section class="rv-top">
    <p class="rv-label">Group ride tips and race reviews</p>
    <h1 class="rv-h1">Ride it. <span class="rv-plate">Pass it on.</span></h1>
    <p class="rv-lede">Riders helping riders find the right group ride or race. Four taps and a line.</p>
    <ul class="rv-promise"><li>No account</li><li>No name</li><li>Read by a person before it goes up</li></ul>
  </section>

  <form class="rv-form" id="reviewForm" method="POST" action="/api/review">
    <input type="hidden" name="v" value="3">
    <input type="hidden" name="ride" id="rideSlug" value="">
    <p class="rv-hp" hidden><label>Leave this empty <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>

    <section class="rv-step" aria-labelledby="s1">
      <h2 class="rv-n" id="s1"><span>01</span> What did you ride?</h2>
      <fieldset class="rv-ask rv-kind">
        <legend class="rv-sr">Kind of ride</legend>
        <div class="rv-opts">
          <label class="rv-opt"><input type="radio" name="kind" value="ride" checked><span>A group ride</span></label>
          <label class="rv-opt"><input type="radio" name="kind" value="event"><span>A race or event</span></label>
        </div>
      </fieldset>
      <div class="rv-find" id="find" hidden>
        <label class="rv-find-lab" for="findBox" id="findLab">Find the ride</label>
        <input class="rv-find-box" id="findBox" type="search" placeholder="Ride name or town" autocomplete="off" autocapitalize="off" spellcheck="false" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="findList" aria-describedby="findCount">
        <ul class="rv-find-list" id="findList" role="listbox" aria-labelledby="findLab" hidden></ul>
        <p class="rv-find-count" id="findCount">${n(rides.length)} group rides in the directory.</p>
      </div>
      <noscript><div class="rv-find rv-said">
        <label class="rv-find-lab" for="rideSaid">Which ride or race was it?</label>
        <input class="rv-find-box" id="rideSaid" name="ride_said" type="text" maxlength="${RV.MAX_SAID}" placeholder="Its name and the town" autocomplete="off" required>
        <p class="rv-find-count">Type its name and the town. We match it to the listing before it goes up.</p>
      </div></noscript>
      <div class="rv-picked" id="picked" hidden>
        <p class="rv-picked-name" id="pickedName"></p>
        <p class="rv-picked-place" id="pickedPlace"></p>
        <button type="button" class="rv-change" id="pickedChange">Change</button>
      </div>
      <p class="rv-miss" id="miss">Not on the list? <a href="/rides/add/">Tell us about the ride</a> and we’ll add it.</p>
    </section>

    <section class="rv-step" aria-labelledby="s2">
      <h2 class="rv-n" id="s2"><span>02</span> Four taps</h2>
      <div class="rv-set" data-set="ride">
        <p class="rv-set-h">If it was a group ride</p>${askSet("ride")}
      </div>
      <div class="rv-set" data-set="event">
        <p class="rv-set-h">If it was a race or event</p>${askSet("event")}
      </div>
    </section>

    <section class="rv-step" aria-labelledby="s3">
      <h2 class="rv-n" id="s3"><span>03</span> And a line</h2>
      <label class="rv-line-lab" for="words">One tip for the next rider <small>Optional</small></label>
      <textarea class="rv-line" id="words" name="words" rows="3" maxlength="${RV.MAX_WORDS}" placeholder="Where to park, how the regroup works, the coffee after."></textarea>
      <p class="rv-hint">About the ride, not the people. Leave names out. Links, emails and phone numbers come out.</p>
    </section>

    <div class="rv-send">
      <button type="submit" class="btn btn--bone rv-go" id="send">Send it</button>
      <p class="rv-err" id="err" role="alert" hidden></p>
      <p class="rv-note">Only Robert sees it until he posts it. What shows then is the ride, your four answers and your line. No name, no email.</p>
    </div>
  </form>

  <section class="rv-done" id="done" tabindex="-1" aria-labelledby="doneH" hidden>
    <h2 id="doneH">Got it. <span class="rv-plate">Thank you.</span></h2>
    <p>Robert reads every tip and review before it goes up. Until then nobody else sees it. Once it’s posted, it shows on <a id="doneWhere" href="/review/#recent">this page</a>.</p>
    <div class="rv-done-go">
      <button type="button" class="btn btn--bone" id="again">Send another</button>
      <button type="button" class="btn btn--ghost" id="share">Share this page</button>
    </div>
    <p class="rv-share-ok" id="shareOk" role="status" hidden></p>
  </section>

  <section class="rv-recent" id="recent" aria-labelledby="recentH">
    <h2 class="rv-n" id="recentH"><span>From riders</span></h2>
    ${recent.length ? `<ol class="rv-list">
      ${recent.join("\n      ")}
    </ol>${recentList.some((rv) => !RV.anon(rv)) ? `
    <p class="rv-signed">${SIGNED_NOTE}</p>` : ""}` : `<p class="rv-none">The first tips show here once they’ve been read.</p>`}
  </section>

  <details class="rv-how">
    <summary>How tips and reviews work</summary>
    <dl>
      <dt>What it covers</dt><dd>Any of the ${n(rides.length)} group rides in <a href="/rides/">the directory</a>, or any of the ${n(events.length)} races and events on <a href="/events/2027/">the 2027 calendar</a>. These are other people’s rides. Cycle for Change doesn’t run them.</dd>
      <dt>What we ask</dt><dd>A group ride gets tips, not ratings: was the pace as posted, did the group regroup, is it good for a first group ride, how big was the group. Most group rides are run by volunteers, so we pass on what you noticed, not a verdict on them. A race or event gets a review: was the course as described, was the event well organized, did you feel welcome, would you do it again. Then one line, if you want.</dd>
      <dt>Who reads it</dt><dd>Robert reads every tip and review before it goes up, in a private queue only he can open. Nothing you send is public until he posts it, and a tip that goes after a person or accuses anyone of something doesn’t go up. If he posts it, a group ride’s tip shows on its ride page under Riders say and here; a race’s review shows here. If he doesn’t, it’s deleted.</dd>
      <dt>What we keep</dt><dd>No account and no name. What you send is stored privately at Netlify, which hosts the site. Want one taken down? <a href="/contact/">Write to us</a>. More on <a href="/privacy/#review">the privacy page</a>.</dd>
    </dl>
  </details>

${CLOSE}
</main>
${CHROME.FOOTER}
<script src="/review/review.js?v=${V}" defer></script>
</body>
</html>
`;

const thanks = `<!DOCTYPE html>
<!-- Generated by scripts/build-review.js. Edit that script, not this file. -->
<html lang="en">
<head>
${CHROME.head({ title: "Thanks for passing it on", description: "Your tip is in. We read every tip and review before it goes up.", url: "/review/thanks/", dark: true, robots: "noindex, follow", styles: [`/review/review.css`] })}
</head>
<body class="theme-dark rv-page">
${CHROME.HEADER}
<main id="main" class="wrap rv">
  <section class="rv-done">
    <h1 class="rv-h1">Got it. <span class="rv-plate">Thank you.</span></h1>
    <p>Robert reads every tip and review before it goes up. Until then nobody else sees it. Once it’s posted, it shows on the ride’s page and on <a href="/review/#recent">this page</a>.</p>
    <div class="rv-done-go"><a class="btn btn--bone" href="/review/">Send another</a></div>
  </section>
${CLOSE}
</main>
${CHROME.FOOTER}
</body>
</html>
`;

fs.mkdirSync(path.join(DIR, "thanks"), { recursive: true });
fs.writeFileSync(path.join(DIR, "index.html"), page);
fs.writeFileSync(path.join(DIR, "thanks", "index.html"), thanks);
fs.writeFileSync(path.join(DIR, "picks.json"), JSON.stringify(picks));
console.log(`wrote cfc-site/review/ (${rides.length} rides, ${events.length} events, ${posted.length} posted tips and reviews, page ${page.length} bytes)`);
