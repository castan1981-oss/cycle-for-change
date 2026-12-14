#!/usr/bin/env node
/*
  cyclefor-pull.js — the hourly backstop for video OKs from /cyclefor/ (the Netlify form "cycle-for"). Dec 13, 2026, form
  privacy Phase 3: until then this was meant to open a PUBLIC GitHub issue per OK (first name, Instagram handle, answer).
  It never ran (the repo has no Netlify keys), and it never will: an OK goes into the private queue Robert reads on
  /dashboard/ (netlify/functions/lib/ok-queue.js), normally the moment it's sent (/api/ok and submission-created.js).
  This takes in anything those missed, from the form's own entries, once each.

    NETLIFY_API_TOKEN=… NETLIFY_SITE_ID=… node tools/cyclefor-pull.js

  Where the record lives (unchanged):
    - the OK itself (every answer, the time, the clip, the email): Netlify → Forms → cycle-for. That's the record to keep.
    - the words people agreed to: data/releases/cyclefor-v1.md and cyclefor-v2.md (never edited; a new wording is the next number).
    - the queue: what Robert needs to match the clip to a person. Never the email, never the clip or a link to it.
  The workflow's log is public, so this prints counts only.
*/
"use strict";
const O = require("../netlify/functions/lib/ok-queue.js");

const NETLIFY = "https://api.netlify.com/api/v1";
const FORM = "cycle-for";
const { NETLIFY_API_TOKEN: NT, NETLIFY_SITE_ID: SITE_ID } = process.env;

async function get(url) {
  const res = await fetch(url, { headers: { authorization: `Bearer ${NT}`, "user-agent": "cfc cyclefor", accept: "application/json" } });
  if (!res.ok) throw new Error(`Netlify said ${res.status}`);
  return res.json();
}

// form entries → the private queue, once each (a dropped one never comes back)
async function takeIn(store, subs, now = Date.now()) {
  let added = 0, skipped = 0;
  for (const sub of subs) {
    const sid = String(sub.id || "");
    if (!O.subId(sid) || (await store.getMetadata(`seen/${sid}`))) continue;
    const d = sub.data || {};
    // an entry sent from a deploy preview (a test) belongs to the preview's queue, never the live one
    if (O.storeForReferrer(d.referrer) !== "oks") { skipped++; await store.set(`seen/${sid}`, "1"); continue; }
    const a = O.accept(d, "form", O.okId(d.ok_id) ? d.ok_id : `nf${sid}`, now);
    if (a.ok && !a.bot) { await O.put(store, a.item); added++; } else skipped++;
    await store.set(`seen/${sid}`, "1");
  }
  return { added, skipped };
}

async function main() {
  if (!NT || !SITE_ID) { console.log("cyclefor-pull: skipped (no NETLIFY_API_TOKEN / NETLIFY_SITE_ID)"); return; }
  const forms = await get(`${NETLIFY}/sites/${encodeURIComponent(SITE_ID)}/forms`);
  const form = (forms || []).find((x) => x.name === FORM);
  if (!form) { console.log(`cyclefor-pull: no "${FORM}" form yet`); return; }
  const subs = [];
  for (let page = 1; page < 100; page++) {
    const batch = await get(`${NETLIFY}/forms/${form.id}/submissions?per_page=100&page=${page}`);
    if (!Array.isArray(batch) || !batch.length) break;
    subs.push(...batch);
    if (batch.length < 100) break;
  }
  const { getStore } = require("@netlify/blobs");
  const r = await takeIn(getStore({ name: "oks", siteID: SITE_ID, token: NT }), subs);
  console.log(`cyclefor-pull: ${subs.length} OKs in the form, ${r.added} new into the private queue, ${r.skipped} incomplete, spam or from a preview`);
}

if (require.main === module) main().catch((e) => { console.error(`cyclefor-pull: ${String(e.message).slice(0, 120)}`); process.exit(1); });
module.exports = { takeIn };
