<!-- Part of the house spec. CLAUDE.md is the index and holds the always-on rules; this is §11, moved here word for word on Dec 31, 2026. "CLAUDE.md §11" anywhere in the repo means this file. -->

## 11. Automation in this repo

- `.github/workflows/cfc-loop.yml` — the content loop (manual run only until the December
  relaunch). Drafts one field note on the no-pledge model; Robert's voice pass decides.
- `.github/workflows/cfc-ride-recap.yml` — **disabled** (Oct 6, 2026): it sent Strava data through
  Claude onto a public page. Ride write-ups are Robert's.
- **Form entries never go to public issues** (Dec 13, 2026; Cadence's Ruling 010-B, the form privacy plan,
  https://claude.ai/artifact/4iBA3sGe6mu8AJeaKy4pAK). Reviews (#288), video OKs (#292), check-ins and routes (the
  inbox, Phases 1 and 2) each wait in a private queue Robert reads on `/dashboard/`. In `ride-reviews.yml` the hourly
  steps are backstops into those queues (`tools/reviews-pull.js`, `tools/cyclefor-pull.js`, `tools/checkins-pull.js`,
  `tools/routes-pull.js`): no issues, counts-only logs, and an entry sent from a deploy preview never reaches a live
  queue. The workflow has no `issues: write`. They need the `NETLIFY_API_TOKEN` / `NETLIFY_SITE_ID` repo secrets, which
  the repo doesn't have yet (every run so far skipped); adding them is safe now, and it also turns on the Monday
  ride-report pull (`tools/rides-reports.js`), which files report notes in public data files with emails and phone
  numbers taken out (`scrub()`). A script that opens issues never runs: `tools/test/form-issues-off.test.js` holds this.
- `rides-watch.yml`, `rides-reverify.yml`, `rides-weekly-rebuild.yml`, `rides-check.yml` — §6.
- Agents in `.claude/agents/` (see its README); commands `/rides`, `/town` in `.claude/commands/`.
- Content loops never touch `scripts/build-home.js`, `cfc-site/index.html`, `cfc-site/home.js` or
  `netlify/functions/`.
- **The Build loop** (Dec 13, 2026; modeled on castancollective.com's): small batches of fact pages (group rides,
  events, town guides) from `content/QUEUE.md`, each checked by `scripts/check-pages.py`, read by four reviewers
  (`trust/`), and merged by the run only when `loops/APPROVAL.md` calls it Tier A and every gate holds. The map of
  every loop and the rules for every page: `loops/README.md`. **Runs merge on their own** (Robert, Dec 13, 2026:
  "I would want them to merge and do everything on their own"): by `loops/APPROVAL.md` a Tier A batch merges itself,
  and a run may fix and merge one small build-script bug its reviewers found (a loop fix, with its lesson). Tier B
  still waits for him. The scheduled task's prompt has the last word: its Dec 13 merge pause (Founder Approval
  002-C) holds until Robert changes that prompt.
