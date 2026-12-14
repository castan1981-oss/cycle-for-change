"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs"), os = require("os"), path = require("path");
const RV = require("../lib/reviews.js");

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
// ---------- Dec 13, 2026: the /review page (v 2): anonymous, four answers, a group ride or a race ----------
const SETS = { rides: SLUGS, events: new Set(["el-tour-de-tucson", "rez-gravel"]) };
const sub2 = (data, extra = {}) => ({ id: "74f1a2b3c4d5e6f708192a3c", created_at: "2026-12-13T21:02:00.000Z", data: { v: "2", kind: "ride", ride: "scottsdale-az-bicycle-haus-friday-shop-ride", pace: "harder", regroup: "sometimes", welcome: "yes", again: "maybe", words: "", ...data }, ...extra });

test("v2: a group ride review with no line and no name comes through", () => {
  const c = RV.clean(sub2({ name: "Should not be kept", from: "Nor this" }), SETS);
  assert.ok(c.ok, c.reason);
  assert.deepStrictEqual(c.review, { id: "74f1a2b3c4d5e6f708192a3c", v: 2, kind: "ride", slug: "scottsdale-az-bicycle-haus-friday-shop-ride", pace: "harder", regroup: "sometimes", welcome: "yes", again: "maybe", words: "", date: "2026-12-13" });
  // Ruling 010-B: a group ride shows no verdict on its hosts, so a v 2 review keeps its pace and regroup only
  assert.deepStrictEqual(RV.tagsOf(c.review), ["Faster than posted", "Regrouped sometimes"]);
});
test("v2: a race takes the race questions and a slug from the calendar", () => {
  const c = RV.clean(sub2({ kind: "event", ride: "rez-gravel", course: "mostly", run: "yes", welcome: "mostly", again: "yes", pace: "", regroup: "" }), SETS);
  assert.ok(c.ok, c.reason);
  assert.strictEqual(c.review.course, "mostly");
  assert.ok(!("pace" in c.review) && !("regroup" in c.review));
  assert.deepStrictEqual(RV.tagsOf(c.review), ["Course mostly as described", "Well organized", "Mostly welcome", "Would do it again"]);
  assert.strictEqual(RV.QUESTIONS.event[1].q, "Was the event well organized?");   // Cadence's Ruling 010-A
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
test("v2: the summary only counts the three paces; a posted review reads back the same", () => {
  const c = RV.clean(sub2({}), SETS);
  assert.strictEqual(RV.valid(c.review, SETS).again, "maybe");
  const s = RV.summary([{ again: "yes", pace: "unposted" }, { again: "maybe", pace: "right" }]);
  assert.deepStrictEqual(s, { n: 2, yes: 1, pace: "right", paceN: 1, paceAll: 1 });
});
test("v2 without the page script: the typed ride comes through, flagged, and can't post until a ride is picked", () => {
  const c = RV.clean(sub2({ ride: "", ride_said: "Friday shop ride, Scottsdale <b>" }), SETS);
  assert.ok(c.ok, c.reason);
  assert.strictEqual(c.review.slug, null);
  assert.strictEqual(c.review.said, "Friday shop ride, Scottsdale b");
  assert.ok(c.flags.some((f) => /typed/.test(f)));
  assert.strictEqual(RV.valid(c.review, SETS), null);
  assert.strictEqual(RV.clean(sub2({ ride: "", ride_said: "  " }), SETS).ok, false);
  assert.strictEqual(RV.clean(sub2({ ride: "", ride_said: "x".repeat(400) }), SETS).review.said.length, RV.MAX_SAID);
});
test("v1 reviews keep their words and their pace, and no longer show a verdict", () => {
  const c = RV.clean(sub({}), SLUGS);
  assert.strictEqual(c.review.words.length > 0, true);
  assert.deepStrictEqual(RV.tagsOf(c.review), ["Pace about right"]);   // Ruling 010-B: no "would ride it again"
});

// Dec 13, 2026, later: Cadence's Ruling 010-B, "Rider intelligence, not ratings". A group ride gets tips: four practical
// questions, no welcome or go-back question (not even privately), and "Riders say" counts only these tips.
const sub3 = (over) => ({ id: "84f1a2b3c4d5e6f708192a3d", created_at: "2026-12-13T23:00:00.000Z",
  data: { v: "3", kind: "ride", ride: "scottsdale-az-bicycle-haus-friday-shop-ride", pace: "right", regroup: "yes", first: "yes", size: "10to25", words: "Park behind the shop.", ...over } });
test("v3: the four approved group-ride questions, and nothing that judges the hosts", () => {
  assert.deepStrictEqual(RV.QUESTIONS.ride.map((x) => x.q), ["Was the pace as posted?", "Did the group regroup?", "Good for a first group ride?", "How big was the group?"]);
  assert.deepStrictEqual(RV.QUESTIONS.ride.map((x) => x.a.map(([, l]) => l)), [["About right", "Faster", "Slower", "Not posted"], ["Yes", "Sometimes", "No", "N/A"], ["Yes", "Maybe", "Not really"], ["Under 10", "10–25", "26–50", "51+"]]);
  assert.ok(!RV.QUESTIONS.ride.some((x) => /welcome|go back|again/i.test(x.q)));
  assert.deepStrictEqual(RV.QUESTIONS.event.map((x) => x.q), ["Was the course as described?", "Was the event well organized?", "Did you feel welcome?", "Would you do it again?"]);   // races keep theirs
  const c = RV.clean(sub3({ welcome: "no", again: "no" }), SETS);
  assert.ok(c.ok, c.reason);
  assert.ok(!("welcome" in c.review) && !("again" in c.review));          // not kept, even if sent
  assert.deepStrictEqual(RV.tagsOf(c.review), ["Pace as posted", "Regrouped", "Good for a first group ride", "10–25 riders"]);
  assert.ok(RV.isTip(c.review) && RV.anon(c.review) && !RV.isEvent(c.review));
  assert.strictEqual(RV.clean(sub3({ size: "" }), SETS).ok, false);
  assert.ok(RV.valid(c.review, SETS));
});
test("Riders say counts v3 tips only, says how many, and never turns one tip into everyone", () => {
  const one = RV.clean(sub3({}), SETS).review;
  const old = RV.clean(sub2({}), SETS).review;                            // a v 2 review: never counted as a tip
  let s = RV.ridersSay([one, old]);
  assert.strictEqual(s.n, 1);
  assert.deepStrictEqual(s.rows.map((r) => [r.label, RV.sayText(r)]), [["Pace", "About as posted"], ["Regroups", "Yes"], ["First group ride", "Yes"], ["Group size", "10–25 riders"]]);
  const two = { ...one, id: "x2", pace: "harder", regroup: "na" }, three = { ...one, id: "x3" };
  s = RV.ridersSay([one, two, three]);
  assert.strictEqual(s.n, 3);
  assert.strictEqual(RV.sayText(s.rows.find((r) => r.key === "pace")), "About as posted (2), Faster than posted (1)");
  assert.strictEqual(RV.sayText(s.rows.find((r) => r.key === "regroup")), "Yes (all 2)");   // N/A isn't counted
  assert.ok(!/%|score|rating|star/i.test(JSON.stringify(s)));
});
