#!/usr/bin/env node
/*
  reviews-pull.js — the hourly side of the private review queue (Dec 13, 2026; Cadence's Ruling 010-A). Until that
  day this turned every review into a public GitHub issue. It doesn't any more: unread reviews are never public.

    NETLIFY_API_TOKEN=… NETLIFY_SITE_ID=… node tools/reviews-pull.js          take in, then publish what he approved
    NETLIFY_API_TOKEN=… NETLIFY_SITE_ID=… node tools/reviews-pull.js --done   after the commit is pushed: clear those

  1. Take in: entries of the two old Netlify review forms ("ride-review", on ride pages until Dec 13, 2026; "review",
     on the staging review page) go into the queue (Netlify Blobs, store "reviews") as unread, once each. New reviews
     never come this way: /api/review puts them straight in the queue (netlify/functions/review-in.js).
  2. Publish: reviews Robert approved on /dashboard/ (state "ok") that the site couldn't post itself (no GITHUB_TOKEN
     in Netlify, or GitHub was busy) go into data/ride-reviews.json, checked against the repo's own ride and race
     lists. .github/workflows/ride-reviews.yml commits that to main; the deploy puts them on the pages.
  3. --done: queue entries already in data/ride-reviews.json are cleared.

  Without the Netlify keys (Dec 13, 2026: the repo has none), step 2 still runs: it reads the reviews he approved from
  the site's own https://cycleforchange.org/api/reviews/approved (only approved ones, only what goes on the page) and
  writes them the same way; the workflow commits with the Action's own token. Nothing else needs a key. The site clears
  a review out of its queue once it's in the file on main (lib/review-queue.js settle()).

  The workflow's log is public, so this prints counts and nothing else: no words, no slugs, no ids.
*/
"use strict";
const fs = require("fs");
const path = require("path");
const RV = require("./lib/reviews.js");
const RT = require("./lib/review-targets.js");
const Q = require("../netlify/functions/lib/review-queue.js");

const ROOT = path.join(__dirname, "..");
const FILE = path.join(ROOT, "data", "ride-reviews.json");
const NETLIFY = "https://api.netlify.com/api/v1";
const { NETLIFY_API_TOKEN: NT, NETLIFY_SITE_ID: SITE_ID } = process.env;
const APPROVED = process.env.REVIEWS_APPROVED_URL || "https://cycleforchange.org/api/reviews/approved";

async function get(url) {
  const res = await fetch(url, { headers: { authorization: `Bearer ${NT}`, "user-agent": "cfc reviews", accept: "application/json" } });
  if (!res.ok) throw new Error(`Netlify said ${res.status}`);
  return res.json();
}
function storeOf() {
  const { getStore } = require("@netlify/blobs");
  return getStore({ name: "reviews", siteID: SITE_ID, token: NT });
}

// 1. old Netlify form entries → the queue, unread, once each
async function takeIn(store, subs, now = Date.now()) {
  const posted = new Set(JSON.parse(fs.readFileSync(FILE, "utf8")).map((r) => r.id));
  let added = 0, skipped = 0;
  for (const sub of subs) {
    const id = String(sub.id || "");
    if (!Q.idOk(id) || posted.has(id) || (await store.getMetadata(`seen/${id}`))) continue;
    // an entry sent from a deploy preview (a test: the "review" form only ever lived on staging) never reaches the live queue
    if (Q.storeForReferrer((sub.data || {}).referrer) !== "reviews") { skipped++; await store.set(`seen/${id}`, "1"); continue; }
    const c = RV.clean(sub, Q.SETS);
    if (c.ok) { await Q.put(store, { id, at: new Date(now).toISOString(), state: "new", review: c.review, flags: c.flags, from: "form" }); added++; }
    else skipped++;
    await store.set(`seen/${id}`, "1");
  }
  return { added, skipped };
}

// 2. approved → data/ride-reviews.json (the repo's own lists decide what can go up)
async function publish(store, file = FILE, T = RT.load(ROOT)) { return publishItems(await Q.list(store), file, T); }
async function publishItems(items, file = FILE, T = RT.load(ROOT)) {
  const sets = { rides: T.rides, events: T.events };
  const list = JSON.parse(fs.readFileSync(file, "utf8"));
  const have = new Set(list.map((r) => r.id));
  let added = 0, held = 0;
  for (const it of items) {
    if (!it || it.state !== "ok" || !Q.idOk(it.id) || have.has(it.id) || !it.review || it.review.id !== it.id) continue;
    const rv = RV.valid(it.review, sets);
    if (!rv) { held++; continue; }                     // a ride or race no longer listed: it waits for a person
    list.push({ ...rv, posted: new Date().toISOString().slice(0, 10) });
    have.add(rv.id);
    added++;
  }
  if (added) { list.sort(RV.byNewest); fs.writeFileSync(file, JSON.stringify(list, null, 2) + "\n"); }
  return { added, held };
}

// 3. what's in the file now leaves the queue
async function done(store, file = FILE) {
  const have = new Set(JSON.parse(fs.readFileSync(file, "utf8")).map((r) => r.id));
  let cleared = 0;
  for (const it of await Q.list(store)) if (it.state === "ok" && have.has(it.id)) { await Q.drop(store, it.id); cleared++; }
  return { cleared };
}

// 2, without keys: the approved reviews as the site lists them
async function fromSite(fetchFn = fetch, file = FILE, T) {
  const res = await fetchFn(APPROVED, { headers: { "user-agent": "cfc reviews", accept: "application/json" } });
  if (!res.ok) throw new Error(`the site said ${res.status}`);
  const j = await res.json();
  const items = (Array.isArray(j && j.items) ? j.items : []).map((x) => ({ id: x && x.id, state: "ok", review: x && x.review }));
  return publishItems(items, file, T);
}

async function main() {
  if (!NT || !SITE_ID) {
    if (process.argv.includes("--done")) { console.log("reviews-pull: no keys; the site clears posted reviews itself"); return; }
    const p = await fromSite();
    console.log(`reviews-pull: no Netlify keys, so old forms wait; ${p.added} approved going up (from the site's list), ${p.held} waiting on a person`);
    return;
  }
  const store = storeOf();
  if (process.argv.includes("--done")) { const d = await done(store); console.log(`reviews-pull: ${d.cleared} cleared from the queue`); return; }

  const forms = (await get(`${NETLIFY}/sites/${encodeURIComponent(SITE_ID)}/forms`)) || [];
  const subs = [];
  for (const form of forms.filter((f) => f.name === "ride-review" || f.name === "review")) {
    for (let page = 1; page < 100; page++) {
      const batch = await get(`${NETLIFY}/forms/${form.id}/submissions?per_page=100&page=${page}`);
      if (!Array.isArray(batch) || !batch.length) break;
      subs.push(...batch);
      if (batch.length < 100) break;
    }
  }
  const a = await takeIn(store, subs.sort((x, y) => String(x.created_at).localeCompare(String(y.created_at))));
  const p = await publish(store);
  console.log(`reviews-pull: ${a.added} taken in from old forms, ${a.skipped} not reviews; ${p.added} approved going up, ${p.held} waiting on a person`);
}

if (require.main === module) main().catch((e) => { console.error(`reviews-pull: ${String(e.message).slice(0, 120)}`); process.exit(1); });
module.exports = { takeIn, publish, publishItems, fromSite, done };
