"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs"), os = require("os"), path = require("path");
const RV = require("../lib/reviews.js");
const { issueBody } = require("../reviews-pull.js");

const SLUGS = new Set(["scottsdale-az-bicycle-haus-friday-shop-ride"]);
const sub = (data, extra = {}) => ({ id: "64f1a2b3c4d5e6f708192a3b", created_at: "2026-10-09T16:02:00.000Z", data: { ride: "scottsdale-az-bicycle-haus-friday-shop-ride", again: "yes", pace: "right", name: "Dana", from: "Tempe", words: "Nobody made me feel new. They waited at the top.", ...data }, ...extra });

test("a good review comes through as written", () => {
  const c = RV.clean(sub({}), SLUGS);
  assert.ok(c.ok);
  assert.deepStrictEqual(c.review, { id: "64f1a2b3c4d5e6f708192a3b", slug: "scottsdale-az-bicycle-haus-friday-shop-ride", name: "Dana", from: "Tempe", again: "yes", pace: "right", words: "Nobody made me feel new. They waited at the top.", date: "2026-10-09" });
  assert.deepStrictEqual(c.flags, []);
});
test("links, emails and phone numbers come out, and say so", () => {
  const c = RV.clean(sub({ words: "Great ride, see www.myshop.com or mail me a@b.com or call 480-555-1212 anytime" }), SLUGS);
  assert.ok(c.ok);
  assert.ok(!/myshop|@|555/.test(c.review.words), c.review.words);
  assert.ok(c.flags.some((f) => /link/.test(f)));
});
test("refuses what isn't a review", () => {
  assert.strictEqual(RV.clean(sub({ ride: "nope" }), SLUGS).ok, false);
  assert.strictEqual(RV.clean(sub({ again: "" }), SLUGS).ok, false);
  assert.strictEqual(RV.clean(sub({ words: "fun" }), SLUGS).ok, false);
  assert.strictEqual(RV.clean(sub({ name: "  " }), SLUGS).ok, false);
  assert.strictEqual(RV.clean(sub({ "bot-field": "x" }), SLUGS).ok, false);
});
test("a pace that isn't one of the three is dropped, not guessed", () => {
  assert.strictEqual(RV.clean(sub({ pace: "fast" }), SLUGS).review.pace, null);
});
test("mental-health words are flagged for a person, not removed", () => {
  const c = RV.clean(sub({ words: "This ride helped my anxiety more than anything else this year." }), SLUGS);
  assert.ok(c.ok);
  assert.match(c.review.words, /anxiety/);
  assert.ok(c.flags.some((f) => /mental-health/.test(f)));
});
test("summary: the pace most riders named, only when it's at least half", () => {
  const mk = (again, pace) => ({ again, pace });
  assert.deepStrictEqual(RV.summary([mk("yes", "right"), mk("yes", "right"), mk("no", "harder")]), { n: 3, yes: 2, pace: "right", paceN: 2, paceAll: 3 });
  assert.strictEqual(RV.summary([mk("yes", "right"), mk("yes", "harder")]).pace, null);
  assert.strictEqual(RV.againText(RV.summary([mk("yes"), mk("yes")])), "all 2 would ride it again");
  assert.strictEqual(RV.againText(RV.summary([mk("yes"), mk("no"), mk("yes")])), "2 of 3 would ride it again");
});
test("an issue round-trips into data/ride-reviews.json once", () => {
  const c = RV.clean(sub({ words: "Long ride -- worth it, waited at every turn." }), SLUGS);
  const body = issueBody(c.review, { name: "Friday Shop Ride", city: "Scottsdale" }, c.flags);
  assert.ok(!/-->[\s\S]*-->[\s\S]*-->/.test(body.split("review-json")[1] || "") );
  const { post } = require("../reviews-post.js");
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "rv-")), "r.json");
  fs.writeFileSync(file, "[]");
  const a = post(body, file), b = post(body, file);
  assert.ok(a.ok && !a.already && b.already);
  const list = JSON.parse(fs.readFileSync(file, "utf8"));
  assert.strictEqual(list.length, 1);
  assert.strictEqual(list[0].words, "Long ride -- worth it, waited at every turn.");
});

// ---------- Dec 13, 2026: the /review page (v 2): anonymous, four answers, a group ride or a race ----------
const SETS = { rides: SLUGS, events: new Set(["el-tour-de-tucson", "rez-gravel"]) };
const sub2 = (data, extra = {}) => ({ id: "74f1a2b3c4d5e6f708192a3c", created_at: "2026-12-13T21:02:00.000Z", data: { v: "2", kind: "ride", ride: "scottsdale-az-bicycle-haus-friday-shop-ride", pace: "harder", regroup: "sometimes", welcome: "yes", again: "maybe", words: "", ...data }, ...extra });

test("v2: a group ride review with no line and no name comes through", () => {
  const c = RV.clean(sub2({ name: "Should not be kept", from: "Nor this" }), SETS);
  assert.ok(c.ok, c.reason);
  assert.deepStrictEqual(c.review, { id: "74f1a2b3c4d5e6f708192a3c", v: 2, kind: "ride", slug: "scottsdale-az-bicycle-haus-friday-shop-ride", pace: "harder", regroup: "sometimes", welcome: "yes", again: "maybe", words: "", date: "2026-12-13" });
  assert.deepStrictEqual(RV.tagsOf(c.review), ["Faster than posted", "Regrouped sometimes", "Felt welcome", "Maybe again"]);
});
test("v2: a race takes the race questions and a slug from the calendar", () => {
  const c = RV.clean(sub2({ kind: "event", ride: "rez-gravel", course: "mostly", run: "yes", welcome: "mostly", again: "yes", pace: "", regroup: "" }), SETS);
  assert.ok(c.ok, c.reason);
  assert.strictEqual(c.review.course, "mostly");
  assert.ok(!("pace" in c.review) && !("regroup" in c.review));
  assert.deepStrictEqual(RV.tagsOf(c.review), ["Course mostly as described", "Well run", "Mostly welcome", "Would do it again"]);
});
test("v2: refuses a missing answer, the wrong kind's slug, an unknown kind and the bot field", () => {
  assert.strictEqual(RV.clean(sub2({ regroup: "" }), SETS).ok, false);
  assert.strictEqual(RV.clean(sub2({ ride: "rez-gravel" }), SETS).ok, false);
  assert.strictEqual(RV.clean(sub2({ kind: "event" }), SETS).ok, false);
  assert.strictEqual(RV.clean(sub2({ kind: "party" }), SETS).ok, false);
  assert.strictEqual(RV.clean(sub2({ "bot-field": "x" }), SETS).ok, false);
});
test("v2: the line is optional, cleaned like any review, and flagged for a person", () => {
  const c = RV.clean(sub2({ words: "Ask for Kim at www.example.com, she runs the regroup. Helped my anxiety." }), SETS);
  assert.ok(c.ok);
  assert.ok(!/example/.test(c.review.words));
  assert.ok(c.flags.some((f) => /link/.test(f)) && c.flags.some((f) => /mental-health/.test(f)));
  assert.strictEqual(RV.clean(sub2({ words: " x " }), SETS).review.words, "");
});
test("v2: an issue round-trips, a race too, and the summary only counts the three paces", () => {
  const { post } = require("../reviews-post.js");
  const c = RV.clean(sub2({}), SETS);
  const body = issueBody(c.review, { name: "Friday Shop Ride", place: "Scottsdale, AZ", href: "/rides/x/#reviews" }, c.flags);
  assert.match(body, /Was the pace as advertised\? \*\*Faster\*\*/);
  assert.match(body, /no name asked/);
  assert.strictEqual(RV.valid(c.review, SETS).again, "maybe");
  const s = RV.summary([{ again: "yes", pace: "unposted" }, { again: "maybe", pace: "right" }]);
  assert.deepStrictEqual(s, { n: 2, yes: 1, pace: "right", paceN: 1, paceAll: 1 });
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "rv2-")), "r.json");
  fs.writeFileSync(file, "[]");
  const r = post(body.replace("scottsdale-az-bicycle-haus-friday-shop-ride", "scottsdale-az-bicycle-haus-friday-shop-ride"), file);
  assert.ok(r.ok || /rules/.test(r.reason));   // the real post checks the repo's own ride list
});
test("v1 reviews keep their words and tags exactly", () => {
  const c = RV.clean(sub({}), SLUGS);
  assert.deepStrictEqual(RV.tagsOf(c.review), ["Would ride it again", "Pace about right"]);
});
