#!/usr/bin/env node
/*
  routes-pull.js — the hourly backstop for routes the people who run a ride send from its page (the Netlify form
  "ride-route", "Send us the route"). Dec 13, 2026, form privacy Phase 2: each one goes into the private inbox Robert
  reads on /dashboard/ (netlify/functions/lib/inbox.js), never a public issue. This takes in what the page (/api/inbox)
  and submission-created.js both missed.

    NETLIFY_API_TOKEN=… NETLIFY_SITE_ID=… node tools/routes-pull.js

  The record (every field, the route file, the sender's email) stays in Netlify → Forms → ride-route. The inbox holds the
  file's name, never the file or a link to it, and never the email. Counts-only log.

  To put a route up: download the file from Netlify, save it as data/routes/<slug>/<posted>.gpx, add the ride's entry to
  data/ride-routes.json (fields in tools/lib/routes.js), run python3 tools/route-build.py <slug> and
  node tools/build-rides.js, open a PR. Or tell Claude "put up the route for <ride>". Drop it on the dashboard.
*/
"use strict";
const { run } = require("./inbox-pull.js");
if (require.main === module) run("route", "routes-pull").catch((e) => { console.error(`routes-pull: ${String(e.message).slice(0, 120)}`); process.exit(1); });
