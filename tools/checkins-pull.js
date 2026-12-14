#!/usr/bin/env node
/*
  checkins-pull.js — the hourly backstop for check-ins from /ride/ (the Netlify form "ride-checkin"). Dec 13, 2026, form
  privacy Phase 1: a check-in that needs a look ("something changed", or photos / a clip) goes into the private inbox
  Robert reads on /dashboard/ (netlify/functions/lib/inbox.js), never a public issue. A plain "yes, it's rolling" stays in
  Netlify alone. This takes in what the page (/api/inbox) and submission-created.js both missed.

    NETLIFY_API_TOKEN=… NETLIFY_SITE_ID=… node tools/checkins-pull.js

  The record (every field, the photos, the clip) stays in Netlify → Forms → ride-checkin. The inbox never holds a photo,
  the clip, a link to them, or where the rider was (only "0.4 mi from the start", as the page rounds it). Counts-only log.
*/
"use strict";
const { run } = require("./inbox-pull.js");
if (require.main === module) run("checkin", "checkins-pull").catch((e) => { console.error(`checkins-pull: ${String(e.message).slice(0, 120)}`); process.exit(1); });
