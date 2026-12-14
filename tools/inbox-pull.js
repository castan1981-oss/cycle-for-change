/*
  inbox-pull.js — shared by the two hourly backstops (tools/checkins-pull.js, tools/routes-pull.js). Dec 13, 2026, form
  privacy Phases 1 and 2: until then each check-in that needed a look and each route was meant to become a PUBLIC GitHub
  issue. That never ran (the repo has no Netlify keys) and never will: they go into the private inbox Robert reads on
  /dashboard/ (netlify/functions/lib/inbox.js), normally the moment they're sent (/api/inbox and submission-created.js).
  This takes in anything both missed, from the form's own entries, once each. An entry sent from a deploy preview (a
  test) never reaches the live inbox. The workflow's log is public, so this prints counts only. No GitHub at all.
*/
"use strict";
const I = require("../netlify/functions/lib/inbox.js");

const NETLIFY = "https://api.netlify.com/api/v1";

async function run(kind, tag) {
  const { NETLIFY_API_TOKEN: NT, NETLIFY_SITE_ID: SITE_ID } = process.env;
  if (!NT || !SITE_ID) { console.log(`${tag}: skipped (no NETLIFY_API_TOKEN / NETLIFY_SITE_ID)`); return; }
  const get = async (url) => {
    const res = await fetch(url, { headers: { authorization: `Bearer ${NT}`, "user-agent": `cfc ${tag}`, accept: "application/json" } });
    if (!res.ok) throw new Error(`Netlify said ${res.status}`);
    return res.json();
  };
  const name = I.KINDS[kind].form;
  const forms = await get(`${NETLIFY}/sites/${encodeURIComponent(SITE_ID)}/forms`);
  const form = (forms || []).find((x) => x.name === name);
  if (!form) { console.log(`${tag}: no "${name}" form yet`); return; }
  const subs = [];
  for (let page = 1; page < 100; page++) {
    const batch = await get(`${NETLIFY}/forms/${form.id}/submissions?per_page=100&page=${page}`);
    if (!Array.isArray(batch) || !batch.length) break;
    subs.push(...batch);
    if (batch.length < 100) break;
  }
  const { getStore } = require("@netlify/blobs");
  const r = await I.takeIn(kind, getStore({ name: I.KINDS[kind].store, siteID: SITE_ID, token: NT }), subs);
  console.log(`${tag}: ${subs.length} entries in the form, ${r.added} new into the private inbox, ${r.skipped} not kept (a plain yes, incomplete, spam or from a preview)`);
}

module.exports = { run };
