"use strict";
// Dec 13, 2026: the /review page (scripts/build-review.js). The form Netlify has to find, both question sets, the
// honeypot, a page that works as a landing for a QR, and nothing that calls other people's rides ours.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs"), path = require("path"), cp = require("child_process");
const RV = require("../lib/reviews.js");
const ROOT = path.join(__dirname, "..", "..");
cp.execFileSync("node", [path.join(ROOT, "scripts", "build-review.js")], { cwd: ROOT, stdio: "ignore" });
const html = fs.readFileSync(path.join(ROOT, "cfc-site", "review", "index.html"), "utf8");
const picks = JSON.parse(fs.readFileSync(path.join(ROOT, "cfc-site", "review", "picks.json"), "utf8"));

test("the Netlify form is in the page with every field the pipeline reads", () => {
  assert.match(html, /<form[^>]*name="review"[^>]*data-netlify="true"[^>]*netlify-honeypot="bot-field"/);
  assert.match(html, /<form[^>]*action="\/review\/thanks\/"/);
  for (const f of ["form-name", "v", "ride", "kind", "words", "bot-field"]) assert.match(html, new RegExp(`name="${f}"`), f);
  for (const kind of RV.KINDS) for (const { key, q, a } of RV.QUESTIONS[kind]) {
    assert.ok(html.includes(q.replace("’", "’")), q);
    for (const [v] of a) assert.match(html, new RegExp(`name="${key}" value="${v}"`), `${key}=${v}`);
  }
  assert.match(html, /name="form-name" value="review"/);
  assert.match(html, /name="v" value="2"/);
});
test("the race questions start switched off, so the group ride ones are what a no-script post sends", () => {
  const ev = html.split('data-set="event"')[1].split("</div>\n    </section>")[0];
  const inputs = ev.match(/<input [^>]*>/g) || [];
  assert.ok(inputs.length >= 12 && inputs.every((i) => / disabled/.test(i)));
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

test("the check-in asks the same four group-ride questions, posts to the same form, and asks no name", () => {
  const ride = fs.readFileSync(path.join(ROOT, "cfc-site", "ride", "index.html"), "utf8");
  const js = fs.readFileSync(path.join(ROOT, "cfc-site", "ride", "ride.js"), "utf8");
  const step = ride.split('data-screen="review"')[1].split("</section>")[0];
  for (const { key, q, a } of RV.QUESTIONS.ride) {
    assert.ok(step.includes(q), q);
    for (const [v, label] of a) assert.match(step, new RegExp(`data-q="${key}" data-v="${v}">${label.replace("/", "\\/")}</button>`), `${key}=${v}`);
  }
  assert.ok(!/rv-name|rv-from|First name/.test(step));
  assert.match(ride, /<form name="review"[^>]*data-netlify="true"/);
  assert.ok(!/<form name="ride-review"/.test(ride));
  assert.match(js, /postForm\("review", \{ v: "2", kind: "ride"/);
});
test("a ride page's Review this ride opens the review page with the ride picked", () => {
  const src = fs.readFileSync(path.join(ROOT, "tools", "build-rides.js"), "utf8");
  assert.match(src, /href="\/review\/\?ride=\$\{attr\(encodeURIComponent\(r\.slug\)\)\}" data-review-go>Review this ride</);
  assert.ok(!/name="ride-review"/.test(src));
});
test("an old link to a ride page's #review goes on to the review page", () => {
  const js = fs.readFileSync(path.join(ROOT, "cfc-site", "rides", "ride.js"), "utf8");
  assert.match(js, /querySelector\("\[data-review-go\]"\)/);
  assert.match(js, /if \(go\) \{ location\.replace\(go\.href\); return; \}/);
});
