/*
  tools/lib/reviews.js — rider reviews on ride pages (Oct 8, 2026). One place for the rules, used by
  tools/build-rides.js and scripts/build-review.js (what shows), netlify/functions/review-in.js (a review sent →
  the private queue), the dashboard's Post it / Drop it (netlify/functions/dash.js) and tools/reviews-pull.js (an
  approved review → data/ride-reviews.json). Since Dec 13, 2026 (Cadence's Ruling 010-A) nothing unread is public:
  the queue is Netlify Blobs, read only by Robert, signed in.

  A review is the rider's own words. Nothing here rewrites them: it trims, takes links, emails and
  phone numbers out (the form says "Links come out"), and refuses what isn't a review. A person reads
  every one before it goes up; `flags` are notes for that person, never a decision.
*/
"use strict";

const AGAIN = ["yes", "no"];
const PACE = ["easier", "right", "harder"];
const MIN_WORDS = 20, MAX_WORDS = 600, MAX_NAME = 30, MAX_FROM = 40;

/*
  Dec 13, 2026: the /review page (Cadence's Directive 010, "Riders helping riders find the right group ride or race").
  A second shape, v 2: four taps and an optional line, anonymous (no name, no place, no email asked), for a group ride
  from the directory or a race or event from the 2027 calendar. The two kinds ask different questions. The answers are
  stored as these values; the words people see are in QUESTIONS and TAGS, here and nowhere else.
*/
/*
  Dec 13, 2026, later: v 3 (Cadence's Ruling 010-B, "Rider intelligence, not ratings"; Robert: people who put on group rides
  might get angry). A group ride gets rider tips, not ratings: what a visitor needs to know (the pace against what's
  posted, the regroup, a first group ride, the group's size) and one tip. "Did you feel welcome?" and "Would you go back?"
  are gone for group rides, not kept privately either. Races and events keep their four questions. Answers given in v 2
  are read back as they were asked and never counted as answers to the v 3 questions.
*/
const KINDS = ["ride", "event"];
const EVENT_Q = [
    { key: "course", q: "Was the course as described?", a: [["yes", "Yes"], ["mostly", "Mostly"], ["no", "No"]] },
    { key: "run", q: "Was the event well organized?", a: [["yes", "Yes"], ["mostly", "Mostly"], ["no", "No"]] },   // Cadence's Ruling 010-A
    { key: "welcome", q: "Did you feel welcome?", a: [["yes", "Yes"], ["mostly", "Mostly"], ["no", "No"]] },
    { key: "again", q: "Would you do it again?", a: [["yes", "Yes"], ["maybe", "Maybe"], ["no", "No"]] },
];
const QUESTIONS = {
  ride: [
    { key: "pace", q: "Was the pace as posted?", a: [["right", "About right"], ["harder", "Faster"], ["easier", "Slower"], ["unposted", "Not posted"]] },
    { key: "regroup", q: "Did the group regroup?", a: [["yes", "Yes"], ["sometimes", "Sometimes"], ["no", "No"], ["na", "N/A"]] },
    { key: "first", q: "Good for a first group ride?", a: [["yes", "Yes"], ["maybe", "Maybe"], ["no", "Not really"]] },
    { key: "size", q: "How big was the group?", a: [["under10", "Under 10"], ["10to25", "10–25"], ["26to50", "26–50"], ["51plus", "51+"]] },
  ],
  event: EVENT_Q,
};
// v 2 (Dec 13, 2026, until the rider-tips change the same evening): read back only
const QUESTIONS_V2 = {
  ride: [
    { key: "pace", q: "Was the pace as advertised?", a: [["right", "Yes"], ["harder", "Faster"], ["easier", "Slower"], ["unposted", "Not posted"]] },
    { key: "regroup", q: "Did the group regroup?", a: [["yes", "Yes"], ["sometimes", "Sometimes"], ["no", "No"], ["na", "N/A"]] },
    { key: "welcome", q: "Did you feel welcome?", a: [["yes", "Yes"], ["mostly", "Mostly"], ["no", "No"]] },
    { key: "again", q: "Would you go back?", a: [["yes", "Yes"], ["maybe", "Maybe"], ["no", "No"]] },
  ],
  event: EVENT_Q,
};
const questionsOf = (v, kind) => ((v === 3 ? QUESTIONS : QUESTIONS_V2)[kind] || []);
// the answers that show under a posted tip or review. A group ride shows no verdict on its hosts (Ruling 010-B): a v 2
// group-ride review keeps its pace and regroup, never its welcome or go-back answer; a v 1 review keeps its pace.
const SHOWN = { ride: new Set(["pace", "regroup", "first", "size"]), event: new Set(["course", "run", "welcome", "again"]) };
const TAGS = {
  pace: { right: "Pace as posted", harder: "Faster than posted", easier: "Slower than posted", unposted: "Pace not posted" },
  first: { yes: "Good for a first group ride", maybe: "Maybe for a first group ride", no: "Not for a first group ride" },
  size: { under10: "Under 10 riders", "10to25": "10–25 riders", "26to50": "26–50 riders", "51plus": "51+ riders" },
  regroup: { yes: "Regrouped", sometimes: "Regrouped sometimes", no: "Didn’t regroup", na: null },
  welcome: { yes: "Felt welcome", mostly: "Mostly welcome", no: "Didn’t feel welcome" },
  course: { yes: "Course as described", mostly: "Course mostly as described", no: "Course not as described" },
  run: { yes: "Well organized", mostly: "Mostly well organized", no: "Not well organized" },
  againRide: { yes: "Would ride it again", maybe: "Maybe again", no: "Wouldn’t ride it again" },
  againEvent: { yes: "Would do it again", maybe: "Maybe again", no: "Wouldn’t do it again" },
};
const MIN_LINE = 2;   // the line is optional on /review; anything shorter than this is treated as left blank
const MAX_SAID = 120; // Ruling 010-A: without JavaScript the rider types the ride's name; a person picks the ride before it posts

const LINK = /\b(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|org|net|io|co|app|ly|me|us|gg|tv|bike|cc)\b(?:\/\S*)?/gi;
const EMAIL = /[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}/gi;
const PHONE = /(?:\+?1[\s.-]?)?(?:\(\d{3}\)|\b\d{3})[\s.-]?\d{3}[\s.-]?\d{4}\b/g;
// words a person should look at twice before posting (§4: no mental-health language on ride pages)
const LOOK = /\b(suicid\w*|self[- ]?harm|kill (?:my|him|her)self|depress\w*|anxiety|sober|sobriety|relapse\w*|rehab|overdos\w*|therapy|mental health)\b/i;

const squash = (s) => String(s == null ? "" : s).replace(/[\u0000-\u0008\u000b-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim();
const strip = (s) => squash(String(s == null ? "" : s).replace(EMAIL, " ").replace(LINK, " ").replace(PHONE, " "));

/*
  clean(sub, slugs) — sub = a Netlify submission ({ id, created_at, data: {...} }) or its data with id/date;
  slugs = a Set of ride slugs. → { ok: true, review, flags } | { ok: false, reason }
*/
// slugs: a Set of ride slugs (the ride-page form), or { rides, events } (the /review page names either kind)
function sets(slugs) {
  if (slugs && typeof slugs.has === "function") return { rides: slugs, events: slugs };
  return { rides: (slugs && slugs.rides) || null, events: (slugs && slugs.events) || null };
}

function clean(sub, slugs) {
  const d = (sub && sub.data) || sub || {};
  const id = String((sub && sub.id) || d.id || "").trim();
  if (!/^[a-z0-9]{6,40}$/i.test(id)) return { ok: false, reason: "no submission id" };
  const ver = String(d.v || "");
  if (ver === "2" || ver === "3") return cleanV2(sub, d, id, sets(slugs), Number(ver));
  slugs = sets(slugs).rides;
  const slug = String(d.ride || "").trim().toLowerCase();
  if (!slugs || !slugs.has(slug)) return { ok: false, reason: `not a ride we list ("${slug.slice(0, 80)}")` };
  const again = String(d.again || "").trim().toLowerCase();
  if (!AGAIN.includes(again)) return { ok: false, reason: "no answer to 'ride it again?'" };
  const paceRaw = String(d.pace || "").trim().toLowerCase();
  const pace = PACE.includes(paceRaw) ? paceRaw : null;
  const rawWords = squash(d.words);
  const words = strip(rawWords).slice(0, MAX_WORDS).trim();
  if (words.length < MIN_WORDS) return { ok: false, reason: `too short (${words.length} characters after links came out)` };
  const name = strip(d.name).slice(0, MAX_NAME).trim();
  if (!name || !/[\p{L}]/u.test(name)) return { ok: false, reason: "no first name" };
  const from = strip(d.from).slice(0, MAX_FROM).trim() || null;
  const at = String((sub && sub.created_at) || d.date || "");
  const date = /^\d{4}-\d{2}-\d{2}/.test(at) ? at.slice(0, 10) : null;
  if (!date) return { ok: false, reason: "no date" };

  const flags = [];
  if (words !== rawWords.slice(0, MAX_WORDS).trim()) flags.push("A link, email or phone number came out of the words.");
  const look = rawWords.match(LOOK);
  if (look) flags.push(`It mentions “${look[0]}”. Ride pages carry no mental-health language; post it only if that’s fine where it is.`);
  if (/@\w{2,}/.test(rawWords)) flags.push("It names an @handle.");
  if (rawWords.length > 40 && rawWords === rawWords.toUpperCase() && /[A-Z]/.test(rawWords)) flags.push("It’s all capitals.");
  if (String(d["bot-field"] || "").trim()) return { ok: false, reason: "the bot field was filled" };

  return { ok: true, review: { id, slug, name, from, again, pace, words, date }, flags };
}

// v 2 and v 3 (the /review page and the check-in): anonymous, four answers by kind, the line optional
function cleanV2(sub, d, id, s, v = 2) {
  if (String(d["bot-field"] || "").trim()) return { ok: false, reason: "the bot field was filled" };
  const kind = String(d.kind || "").trim().toLowerCase();
  if (!KINDS.includes(kind)) return { ok: false, reason: "no kind (group ride or race)" };
  const slug = String(d.ride || "").trim().toLowerCase();
  const set = kind === "event" ? s.events : s.rides;
  // no page script: no picker, so the rider typed the ride's name (ride_said). It waits for a person to pick the ride.
  const said = slug ? "" : strip(d.ride_said).slice(0, MAX_SAID).trim();
  if (!said && (!set || !set.has(slug))) return { ok: false, reason: `not a ${kind === "event" ? "race or event" : "ride"} we list ("${slug.slice(0, 80)}")` };
  const answers = {};
  for (const { key, q, a } of questionsOf(v, kind)) {
    const v = String(d[key] || "").trim().toLowerCase();
    if (!a.some(([val]) => val === v)) return { ok: false, reason: `no answer to "${q}"` };
    answers[key] = v;
  }
  const rawWords = squash(d.words);
  let words = strip(rawWords).slice(0, MAX_WORDS).trim();
  if (words.length < MIN_LINE) words = "";
  const at = String((sub && sub.created_at) || d.date || "");
  const date = /^\d{4}-\d{2}-\d{2}/.test(at) ? at.slice(0, 10) : null;
  if (!date) return { ok: false, reason: "no date" };
  const flags = [];
  if (rawWords && words !== rawWords.slice(0, MAX_WORDS).trim() && words) flags.push("A link, email or phone number came out of the words.");
  const look = rawWords.match(LOOK);
  if (look) flags.push(`It mentions “${look[0]}”. Ride pages carry no mental-health language; post it only if that’s fine where it is.`);
  if (/@\w{2,}/.test(rawWords)) flags.push("It names an @handle.");
  if (rawWords.length > 40 && rawWords === rawWords.toUpperCase() && /[A-Z]/.test(rawWords)) flags.push("It’s all capitals.");
  if (said) {
    flags.push(`Sent without the page script, so the rider typed the ${kind === "event" ? "race" : "ride"}: “${said}”. Pick it before posting.`);
    return { ok: true, review: { id, v, kind, slug: null, said, ...answers, words, date }, flags };
  }
  return { ok: true, review: { id, v, kind, slug, ...answers, words, date }, flags };
}

// anonymous (the /review page or the check-in), not the ride pages' old signed form
const anon = (rv) => !!rv && (rv.v === 2 || rv.v === 3);
const isEvent = (rv) => anon(rv) && rv.kind === "event";
// a group-ride tip asked the v 3 questions: only these count toward "Riders say"
const isTip = (rv) => !!rv && rv.v === 3 && rv.kind === "ride";

// the short tags under a tip or review, in the order they're asked. v 1 keeps only its pace (Ruling 010-B: no verdicts
// on a group ride's hosts, so "would ride it again" doesn't show any more)
function tagsOf(rv) {
  if (!rv) return [];
  if (!anon(rv)) return [rv.pace ? PACE_TAG[rv.pace] : null].filter(Boolean);
  const kind = rv.kind === "event" ? "event" : "ride";
  return questionsOf(rv.v, kind).filter(({ key }) => SHOWN[kind].has(key))
    .map(({ key }) => (key === "again" ? TAGS.againEvent[rv.again] : (TAGS[key] || {})[rv[key]])).filter(Boolean);
}

// a review read back from data/ride-reviews.json or an issue: the same shape, or null
function valid(rv, slugs) {
  if (!rv || typeof rv !== "object") return null;
  if (anon(rv)) {
    if (!rv.slug) return null;   // typed by hand and not picked yet
    const data = { v: String(rv.v), kind: rv.kind, ride: rv.slug, words: rv.words };
    for (const { key } of questionsOf(rv.v, rv.kind)) data[key] = rv[key];
    const r = clean({ id: rv.id, created_at: rv.date, data }, slugs);
    return r.ok ? r.review : null;
  }
  const r = clean({ id: rv.id, created_at: rv.date, data: { ride: rv.slug, again: rv.again, pace: rv.pace, words: rv.words, name: rv.name, from: rv.from } }, slugs);
  return r.ok ? r.review : null;
}

const PACE_TEXT = { easier: "easier than it says", right: "about right", harder: "harder than it says" };
const PACE_TAG = { easier: "Pace easier than it says", right: "Pace about right", harder: "Pace harder than it says" };

/* summary(list) → { n, yes, pace: "right" | null, paceN, paceAll } — the pace most riders named,
   only when it's at least half of those who answered and nothing else ties it */
function summary(list) {
  const n = list.length, yes = list.filter((r) => r.again === "yes").length;
  const counts = {};
  list.forEach((r) => { if (PACE.includes(r.pace)) counts[r.pace] = (counts[r.pace] || 0) + 1; });
  const paceAll = Object.values(counts).reduce((a, b) => a + b, 0);
  const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const top = ranked[0] && (!ranked[1] || ranked[0][1] > ranked[1][1]) && ranked[0][1] * 2 >= paceAll ? ranked[0] : null;
  return { n, yes, pace: top ? top[0] : null, paceN: top ? top[1] : 0, paceAll };
}

// "4 of 4 would ride it again" → plain words for the stats and the tag at the top of the page
function againText(s) {
  if (!s.n) return "";
  if (s.n === 1) return s.yes ? "would ride it again" : "wouldn’t ride it again";
  if (s.yes === s.n) return `all ${s.n} would ride it again`;
  if (s.yes === 0) return "none would ride it again";
  return `${s.yes} of ${s.n} would ride it again`;
}

/* "Riders say" (Ruling 010-B): what the v 3 tips on one ride say, question by question. Every answer with its count, most
   first, so one tip never reads as everyone, and a split reads as a split. N/A on the regroup isn't counted. */
const SAY = {
  pace: { right: "About as posted", harder: "Faster than posted", easier: "Slower than posted", unposted: "Not posted" },
  regroup: { yes: "Yes", sometimes: "Sometimes", no: "No" },
  first: { yes: "Yes", maybe: "Maybe", no: "Not really" },
  size: { under10: "Under 10 riders", "10to25": "10–25 riders", "26to50": "26–50 riders", "51plus": "51+ riders" },
};
const SAY_Q = [["pace", "Pace"], ["regroup", "Regroups"], ["first", "First group ride"], ["size", "Group size"]];
function ridersSay(list) {
  const tips = (list || []).filter(isTip);
  const rows = [];
  for (const [key, label] of SAY_Q) {
    const counts = new Map();
    for (const t of tips) if (SAY[key][t[key]]) counts.set(t[key], (counts.get(t[key]) || 0) + 1);
    if (!counts.size) continue;
    const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1] || QUESTIONS.ride.find((q) => q.key === key).a.findIndex(([v]) => v === a[0]) - QUESTIONS.ride.find((q) => q.key === key).a.findIndex(([v]) => v === b[0]));
    const total = ranked.reduce((n, [, c]) => n + c, 0);
    const answers = ranked.map(([v, c]) => ({ v, text: SAY[key][v], n: c }));
    rows.push({ key, label, total, answers });
  }
  return { n: tips.length, rows };
}
// "About as posted" (one tip, or everyone the same) · "About as posted (2), Faster than posted (1)"
function sayText(row) {
  if (row.answers.length === 1) return row.total > 1 ? `${row.answers[0].text} (all ${row.total})` : row.answers[0].text;
  return row.answers.map((a) => `${a.text} (${a.n})`).join(", ");
}

// newest first; a stable order for reviews on the same day
const byNewest = (a, b) => (b.date || "").localeCompare(a.date || "") || String(b.id).localeCompare(String(a.id));

module.exports = { clean, valid, summary, againText, byNewest, tagsOf, anon, isEvent, isTip, ridersSay, sayText, questionsOf, PACE_TEXT, PACE_TAG, AGAIN, PACE,
  MIN_WORDS, MAX_WORDS, MAX_SAID, KINDS, QUESTIONS, QUESTIONS_V2, TAGS, SAY };
