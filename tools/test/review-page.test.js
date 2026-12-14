"use strict";
// Dec 13, 2026: the /review page (scripts/build-review.js). Cadence's Ruling 010-A: the form posts to the private queue
// (/api/review), never a Netlify form; it works without the page script; the honeypot; a page that works as a landing
// for a QR; nothing that calls other people's rides ours; the closing line on this page only.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs"), path = require("path"), cp = require("child_process");
const RV = require("../lib/reviews.js");
const ROOT = path.join(__dirname, "..", "..");
cp.execFileSync("node", [path.join(ROOT, "scripts", "build-review.js")], { cwd: ROOT, stdio: "ignore" });
const html = fs.readFileSync(path.join(ROOT, "cfc-site", "review", "index.html"), "utf8");
const picks = JSON.parse(fs.readFileSync(path.join(ROOT, "cfc-site", "review", "picks.json"), "utf8"));

test("the form posts to the private queue, not to a Netlify form, with every field the door reads", () => {
  assert.match(html, /<form class="rv-form" id="reviewForm" method="POST" action="\/api\/review">/);
  assert.ok(!/data-netlify|netlify-honeypot|name="form-name"/.test(html));
  for (const f of ["v", "ride", "kind", "words", "bot-field"]) assert.match(html, new RegExp(`name="${f}"`), f);
  for (const kind of RV.KINDS) for (const { key, q, a } of RV.QUESTIONS[kind]) {
    assert.ok(html.includes(q), q);
    for (const [v] of a) assert.match(html, new RegExp(`name="${kind === "event" ? "e_" : ""}${key}" value="${v}"`), `${kind} ${key}=${v}`);
  }
  assert.match(html, /name="v" value="3"/);
  // Ruling 010-B: the headline, the tip line, and no welcome or go-back question for a group ride
  assert.ok(html.includes('Ride it. <span class="rv-plate">Pass it on.</span>'));
  assert.ok(html.includes("One tip for the next rider"));
  const rideSet = html.split('data-set="ride"')[1].split('data-set="event"')[0];
  assert.ok(!/welcome|go back/i.test(rideSet));
  assert.ok(!html.includes("Ride it. Review it."));
  assert.ok(html.includes("Was the event well organized?"));
  assert.ok(!html.includes("Was it well run?"));
});
test("without the page script: both question sets live, a box to type the ride, nothing that loops back", () => {
  const ev = html.split('data-set="event"')[1].split("</section>")[0];
  const inputs = ev.match(/<input [^>]*>/g) || [];
  assert.ok(inputs.length >= 12 && inputs.every((i) => !/ disabled| required/.test(i)));
  assert.match(html, /<div class="rv-set" data-set="event">/);           // not hidden in the markup
  assert.match(html, /<div class="rv-find" id="find" hidden>/);           // the picker needs the script
  const ns = html.match(/<noscript>([\s\S]*?)<\/noscript>/);
  assert.ok(ns && /name="ride_said"[^>]*required/.test(ns[1]));
  assert.ok(!/instagram/i.test(ns[1]));                                   // no detour off the page
  const js = fs.readFileSync(path.join(ROOT, "cfc-site", "review", "review.js"), "utf8");
  assert.match(js, /fetch\("\/api\/review"/);
  assert.match(js, /find\.hidden = false/);
  assert.match(js, /form\.classList\.add\("rv-js"\)/);
});
test("the page says the queue is private, and nowhere that it's public", () => {
  assert.ok(!/public review queue|issue list|GitHub/i.test(html));
  assert.match(html, /private queue only he can open/);
});
test("the closing line is the approved one, here and in the shared closing block", () => {
  const t = fs.readFileSync(path.join(ROOT, "cfc-site", "review", "thanks", "index.html"), "utf8");
  for (const page of [html, t]) {
    assert.match(page, /<h2 class="pledge-line" id="pledge-h">Watch it happen\.<\/h2>/);
    assert.ok(!page.includes("I&rsquo;d like to say I ride for everyone else"));
  }
  const chrome = fs.readFileSync(path.join(ROOT, "scripts", "chrome.js"), "utf8");
  // Dec 13, 2026 (Robert, Directive 011-A): the shared closing statement of Founder Approval 002-C is the default
  // line for every inner page, and the retired one is in no default.
  assert.match(chrome, /line \|\| "Watch it happen\."/);
  assert.ok(!/line \|\| "I&rsquo;d like to say/.test(chrome));
});
test("no name, no email asked, and never 'Cycle for Change rides'", () => {
  assert.ok(!/name="(name|email|from)"/.test(html));
  assert.ok(!/Cycle for Change rides/i.test(html));
  assert.ok(!/\b(leverage|synergy|journey|passionate about|thrilled to announce|excited to share)\b/i.test(html));
});
test("picks.json carries the listed rides and the 2027 calendar", () => {
  const live = JSON.parse(fs.readFileSync(path.join(ROOT, "cfc-site", "rides", "live.json"), "utf8"));
  const cal = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "calendar-2027.json"), "utf8"));
  assert.strictEqual(picks.rides.length, live.length);
  assert.strictEqual(picks.events.length, cal.events.length);
  assert.ok(picks.events.every((e) => e.length === 5 && /^\//.test(e[4])));
});
test("the thanks page is noindex", () => {
  const t = fs.readFileSync(path.join(ROOT, "cfc-site", "review", "thanks", "index.html"), "utf8");
  assert.match(t, /<meta name="robots" content="noindex, follow">/);
});

test("the check-in asks the same four group-ride questions, sends to the same private queue, and asks no name", () => {
  const ride = fs.readFileSync(path.join(ROOT, "cfc-site", "ride", "index.html"), "utf8");
  const js = fs.readFileSync(path.join(ROOT, "cfc-site", "ride", "ride.js"), "utf8");
  const step = ride.split('data-screen="review"')[1].split("</section>")[0];
  for (const { key, q, a } of RV.QUESTIONS.ride) {
    assert.ok(step.includes(q), q);
    for (const [v, label] of a) assert.match(step, new RegExp(`data-q="${key}" data-v="${v}">${label.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}</button>`), `${key}=${v}`);
  }
  assert.ok(!/rv-name|rv-from|First name/.test(step));
  assert.ok(!/<form name="review"/.test(ride) && !/<form name="ride-review"/.test(ride));
  assert.match(js, /fetch\("\/api\/review"/);
  assert.match(js, /JSON\.stringify\(\{ v: "3", kind: "ride", ride: cur\.slug/);
  assert.ok(!/welcome|go back/i.test(step));
  assert.ok(!/postForm\("review"/.test(js));
  assert.match(js, /hasAttribute\("data-q"\) && t\.hasAttribute\("data-v"\)/);   // the search box isn't a chip
});
test("a ride page's Pass on a tip opens the review page with the ride picked", () => {
  const src = fs.readFileSync(path.join(ROOT, "tools", "build-rides.js"), "utf8");
  assert.match(src, /href="\/review\/\?ride=\$\{attr\(encodeURIComponent\(r\.slug\)\)\}" data-review-go>Pass on a tip</);
  assert.ok(!/name="ride-review"/.test(src));
});
test("an old link to a ride page's #review goes on to the review page", () => {
  const js = fs.readFileSync(path.join(ROOT, "cfc-site", "rides", "ride.js"), "utf8");
  assert.match(js, /querySelector\("\[data-review-go\]"\)/);
  assert.match(js, /if \(go\) \{ location\.replace\(go\.href\); return; \}/);
});

test("signed (old form) and anonymous reviews say which they are wherever they show", () => {
  const src = fs.readFileSync(path.join(ROOT, "tools", "build-rides.js"), "utf8");
  const page = fs.readFileSync(path.join(ROOT, "scripts", "build-review.js"), "utf8");
  for (const f of [src, page]) {
    assert.match(f, /RV\.anon\(rv\) \? "Anonymous" : "Signed"/);
    assert.ok(f.includes("Signed reviews came in before Dec 13, 2026, when the form asked for a first name. Tips and reviews since then are anonymous."));
  }
});

// Ruling 010-B: a review from before the tips is still called a review, never read as a tip
test("an old group-ride review is labelled a review, a new one a tip, a race a race review", () => {
  const page = fs.readFileSync(path.join(ROOT, "scripts", "build-review.js"), "utf8");
  assert.ok(page.includes('RV.isEvent(rv) ? "Race review" : RV.isTip(rv) ? "Group ride tip" : "Group ride review"'));
  const dash = fs.readFileSync(path.join(ROOT, "cfc-site", "dashboard", "dash.js"), "utf8");
  assert.ok(dash.includes('String(rv.v) === "3" ? "Group ride tip" : "Group ride review"'));
  if (html.includes("The Saturday Ride (TSR)")) assert.match(html, /The Saturday Ride \(TSR\)<\/a><span>Group ride review · /);
});

// Ruling 010-B on a ride page: "Riders say", how many riders it speaks for, the host's line to the correction form, and
// no verdict anywhere
test("a ride page says Riders say, links the host to the fix form, and shows no verdict", () => {
  const src = fs.readFileSync(path.join(ROOT, "tools", "build-rides.js"), "utf8");
  assert.match(src, /<h2 id="gr-rev-h">Riders say<\/h2>/);
  assert.match(src, /Run this ride\? <a class="link" href="#fix">If a tip is out of date, tell us\.<\/a>/);
  assert.match(src, /From one rider so far\./);
  assert.ok(!/would ride it again|againText|Rider reviews</i.test(src.split("function reviewItem")[1].split("// ---------- Oct 9, 2026: the route")[0]));
  const tsr = fs.readFileSync(path.join(ROOT, "cfc-site", "rides", "scottsdale-az-scottsdale-cycling-saturday-ride", "index.html"), "utf8");
  assert.ok(tsr.includes(">Riders say</h2>") && !/ride it again/i.test(tsr));
});
