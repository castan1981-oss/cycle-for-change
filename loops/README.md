# Loops: what runs on cycleforchange.org, and the rules every page follows

Robert asked for the site to be built by loops the way castancollective.com is: small batches that check
themselves, merge themselves when they're safe, and wait for him when they aren't. This folder is the map.
`CLAUDE.md` is the house spec and wins over anything here that is looser.

## Where things live

| Path | What it is |
|---|---|
| `loops/README.md` | This map, and the page rules below. |
| `loops/APPROVAL.md` | Tier A (merges itself) and Tier B (waits for Robert), the merge gates, and the paths a Tier A batch may touch. |
| `loops/LOG.md` | One line per run, newest last. Runs add a line; nobody rewrites one. |
| `content/QUEUE.md` | The build order: item IDs in tracks, each with its tier and status. |
| `content/hubs.json` | Every subject as a hub: its hub page, the pages built and the pages planned (slug, title, queue item, tier). |
| `content/HUBS.md` | The hub scores, written by `python3 scripts/score-hubs.py`. Never edit by hand. |
| `scripts/check-pages.py` | The page check (the Checked box, retired phrases, internal links, sitemaps, analytics) and `--paths` (the Tier A path list). |
| `scripts/page-weight.py` | First-screen bytes per page against `loops/weight-baseline.json`. Run by the `verify` skill; not a merge gate. |
| `scripts/score-hubs.py` | Scores each hub in `content/hubs.json` and writes `content/HUBS.md`. |
| `research/verify/` | One research note per page per run, `YYYY-MM-DD-<topic>.md` (format in its README). |
| `trust/<reviewer>/` | The reviewers' dated PASS or FAIL records (format in `trust/README.md`). |
| `.claude/agents/` | The agents. The four reviewers are below; the builders are the existing desks. |

## Every loop that touches the site

| Loop | When | What it does | Merges itself? |
|---|---|---|---|
| **Build** (this folder) | Robert's scheduled task, one batch a run | Takes the next item in `content/QUEUE.md`, researches it, builds the pages, checks them, opens a `batch/` pull request | Tier A only, when every gate in `APPROVAL.md` holds; and one loop fix a run (`APPROVAL.md`, "Loop fixes") |
| Rides watch | Mondays 2 am Phoenix (`rides-watch.yml`) | Reads every ride's pages and feeds → `data/rides-health.json`, the re-check queue, the "Rides to re-check" issue | No pull request |
| Rides re-check | Mondays 3 am (`rides-reverify.yml`) | `/rides refresh 110` through `tools/rides-apply.js`, a `rides-upkeep` pull request | No, Robert merges |
| Rides rebuild | Daily 4 am (`rides-weekly-rebuild.yml`) | Forces a deploy so next-ride dates stay current | Nothing to merge |
| Rides check | Every pull request and push (`rides-check.yml`) | `tools/validate-rides.js` and the tests | A gate |
| Reviews, check-ins, routes, releases in | Hourly (`ride-reviews.yml`) | Nothing becomes an issue (Dec 13, 2026): reviews, video OKs, check-ins and routes wait in private queues he reads on `/dashboard/`; this takes in form entries the pages missed and writes the reviews he posted into `data/ride-reviews.json` on main | His Post it on the dashboard is the approval |
| 2027 Ride Directory refresh | 1st and 15th, 7 am (claude.ai scheduled task) | Re-reads the artifact, `tools/calendar-from-artifact.js`, a pull request | No |
| Weekly ride carousel | Mondays 5:41 am (claude.ai scheduled task) | `tools/week-kit/make.py`, sends Robert the slides | Nothing in git |
| Field-notes content loop | Manual only (`cfc-loop.yml`, `loop-state.json`) | Drafts one field note for Robert's voice pass | No. The Build loop never touches it |
| Ride recap | Disabled (`cfc-ride-recap.yml`) | It turned Strava data into prose. Stays off (CLAUDE.md §10, §11) | — |
| Deploy | Every merge to main (Netlify) | Re-runs the rides, events and calendar builds, then IndexNow | — |
| Search Lab | Mondays (`seo/`) | Reads each pull request's Search Lab line | — |

## The Build loop, one run

The run's own prompt is Robert's scheduled task. In short:

1. **Setup.** Fetch main. Read `CLAUDE.md` and the section files it points to for this batch (`docs/rules/06-rides.md` for rides, `docs/rules/05-content.md` for events and town guides, `docs/rules/07-search.md` always), this file, `APPROVAL.md`, `content/QUEUE.md`, `content/hubs.json`.
2. **Wait if work is waiting.** Four or more open `batch/` pull requests: build nothing. Never build a page
   an open pull request touches. A rides batch waits while a `rides-upkeep` pull request is open (both
   rewrite the same generated files).
3. **Pick.** The next unfinished item in `content/QUEUE.md`, and its planned pages in `content/hubs.json`.
   A batch is up to 6 ride or event pages from one town, or 3 to 5 town-guide pages from one item. Tier
   from `APPROVAL.md`; one Tier B page makes the batch Tier B.
4. **Research, page by page.** The desk that owns the family does it (table below). One note per page in
   `research/verify/`. A page with fewer than three confirmed facts of its own isn't built this run.
5. **Build** the way the family is built (table below). Link it from its hub, put it in its sitemap, end it
   on the Checked box.
6. **Check.** `node tools/validate-rides.js` and `node --test tools/test/*.test.js` for a rides batch (the
   tests rewrite `cfc-site/about/index.html` and `cfc-site/review/`; restore them with
   `git checkout -- cfc-site/about/index.html cfc-site/review` before committing). `python3 scripts/check-pages.py` until clean. `python3 scripts/score-hubs.py`. Serve
   `cfc-site/` locally and look at a 390 px screenshot of each new or changed fact page (CLAUDE.md §2,
   "Local preview"). The reviewers read and write their records (below). Fix the must-fix items, read
   again. Two rounds at most; a batch that still fails waits for Robert. The one exception: when the must-fix is
   a bug in the build or the check and the batch's own data is right, the run makes a loop fix (`APPROVAL.md`),
   rebuilds on it and has the reviewers read a third time.
7. **Ship.** Branch `batch/<YYYY-MM-DD>-<short-name>`. Update the item in `content/QUEUE.md` and the hub in
   `content/hubs.json`, add one line to `loops/LOG.md`. One pull request, with the Search Lab line
   (CLAUDE.md §7).
8. **Merge or wait** by `APPROVAL.md`. `python3 scripts/check-pages.py --paths` must pass for a self-merge.
   After the deploy preview is up, `python3 scripts/check-pages.py --live <preview URL>` confirms the GA4
   tag on the served pages. The `loops/LOG.md` line goes in last, with the final review records, so it says
   only what happened. After the merge, the run opens each new page on the live site.

### How each page family is built

| Family | Data | Build | Who researches | Hub | Sitemap |
|---|---|---|---|---|---|
| Group ride | `cfc-site/rides/rides.json` (schema v3), only through `tools/merge-ride-research.js` (new) or `tools/rides-apply.js` (re-check) | `node tools/build-rides.js` (it writes the hubs, `live.json` and `rides/sitemap.xml`). Also `scripts/build-events.js` and `scripts/build-calendar.js` when an existing ride's day, time or status changed | `@ride-scout` (new, `research/rides/…`), `@ride-verifier` (re-check, `research/rides/upkeep/…`) | its city hub, e.g. `/rides/az/phoenix/` (automatic) | automatic |
| Event | `data/events/<slug>.json` (`data/SCHEMA.md`, "Event") | `node scripts/build-events.js` | `@events-analyst` (`research/events/<slug>.md`) | `/events/`, its state page, its town guide (automatic) | `sitemap-events.xml` (automatic) |
| Town guide | `data/towns/<id>.json` (`data/SCHEMA.md`, "Town") | `node tools/verify-town.js data/towns/<id>.json`, then `node scripts/build-events.js` | the `/town` team: `@town-editor` and its eight scouts, `@town-verifier`, `@voice-editor`, `@seo-geo-editor` | `/towns/`, the guide's own strip (automatic) | `sitemap-events.xml` (automatic) |
| 2027 calendar row | `data/calendar-2027.json` | `node scripts/build-calendar.js` | Robert's artifact and its refresh | `/events/2027/` | automatic |
| Field notes, opinion, guides, `/resources/`, toolkit | hand-written HTML, or `data/opinion/*.md` | `apply-chrome.py`, `build-opinion.js` | Robert's words | — | `sitemap-pages.xml` by hand |

The last two rows are listed so nobody builds them from this loop: the calendar is the artifact's, and
the hand-written pages are Robert's (Tier B, `APPROVAL.md`).

The generators link a new page from its hub and put it in its sitemap themselves; never add either by
hand to a generated page. Never hand-edit generated output: change the data, run the build, commit both.

### When a rebase meets generated files

Two batches that both ran a build will conflict in `cfc-site/`. Never merge generated files by hand:
take main's copy of everything under `cfc-site/` that a build writes, keep your data change, run the same
builds again, commit. Data files (`rides.json`) merge as data: re-run the tool that wrote your records
(`merge-ride-research.js` refuses a slug that's already in) instead of splicing JSON.

## The lessons: every fixed mistake is a check

Robert, Dec 13, 2026, sending "turn every bug we've ever fixed into a property test": `scripts/check-pages.py`
carries each mistake the site has made and fixed once as a check with the date it was learned (`LESSONS`, L1 to
L15: the msp.bike copying, Event markup on gone dates, the Nov 7 ride, pledge links, retired Instagram handles,
Google Fonts, the stylesheet version, retired marks and fonts, addresses at a domain with no mail, the home shop,
the Fruit Loop's words, a second fix link, crisis lines, private pages, a start measured from a city pin) and three site checks (S1 every sitemap URL
is a real page and not a redirect, S2 the files that must always exist, S3 release wordings never edited).

- **When a mistake is fixed, its lesson is added the same day**, at the end, with its date and the CLAUDE.md
  section: in the loop fix's own pull request when a run fixes it (`APPROVAL.md`, "Loop fixes"), otherwise by
  Robert's merge. A run that finds a mistake no lesson catches says so in its pull request.
- **Known failures** are `loops/check-baseline.json`: the pages that already failed when a check was added (36 on
  Dec 13, 2026). They don't block a batch; a new failure does, and a known one that gets fixed is reported so it can
  come off. Only Robert's merge changes that file (it's in loops/), so a run can't quiet a failure by listing it.
  `--no-baseline` shows everything.
- On a committed page that wasn't rebuilt, a "next ride" date that has passed is a warning: the deploy rebuilds every
  ride page daily. On a page a batch just built, it fails.

## The reviewers

Every batch gets the first three; the fourth joins for any page touching queer communities, health or
recovery. Each writes one dated record a round under `trust/<agent>/` with PASS or FAIL, the commit it read
and exact replacements for every must-fix item (`trust/README.md`).

| Reviewer | Agent | Reads for |
|---|---|---|
| Editor | `@editor` | Every fact traced to a line in `research/verify/` opened this run; the Checked box; freshness. |
| Source and credit | `@source-credit` | Every ride or event from the organizer's own page, linked and credited; no other calendar's listing or wording reused; the records Tier A can't change. |
| Voice | `@brand-ambassador` | CLAUDE.md §4 voice, retired phrases, banned words; nothing invented about Robert. |
| Care | `@care-reviewer` | Queer communities, health, recovery: safe framing, the host's own words, 988 and Trevor where mental health comes up. |

The builders don't review their own pages. A reviewer that wants a rule changed writes it under
"For Robert" in its record; it never changes the rule. The editor also reads a loop fix's diff before the run
merges it (`APPROVAL.md`, "Loop fixes").

## The rules for every page

These hold on every page the loop builds. Where CLAUDE.md is stricter, CLAUDE.md wins.

1. **Every fact comes from a source page opened in this run**: names, addresses, days, times, paces,
   distances, routes, prices, dates. The organizer's or business's own page first; dated local news only to
   tell whether something is still running. Never from memory, an older note, another calendar or a search
   snippet. A ride also passes `merge-ride-research.js`'s gates (confidence, evidence under 12 months, 3 rides
   per host, the LGBTQ never-list).
2. **If a fact can't be confirmed, it's left out, and the page says so** in its own words where the family
   has a place for it (`visitor_notes`, a `date_note`, "not posted yet"). Unknown is null. A page needs three
   confirmed facts of its own, or it waits.
3. **A ride page shows the route, pace and the basics.** A map or GPX only where the organizer publishes
   one. House rule (CLAUDE.md §6, "Routes"): we link the organizer's published route; we put a route file
   or map on our own page only from the people who run the ride, with their OK in `data/ride-routes.json`.
   We never draw one and never take one from Strava.
4. **Paraphrase. Never copy another site's sentences or listings.** A ride or event that a community
   calendar carries gets its own page linked by name and a credit line (CLAUDE.md §6, "Community
   calendars"). No `.ics` copy of someone else's calendar.
5. **Never invent anything about Robert.** No pledge, vote or board language. Where he rides, what he
   thinks, what he did: only his own words, and those pages are Tier B. Every retired phrase and brand rule
   in CLAUDE.md §3 and §4 holds.
6. **No place and date captions on photos, and no new photos at all** from this loop. (CLAUDE.md §10 still
   says captions name place and month, and Robert has since said he doesn't want them on his own
   graphics and on homepage B. The loop adds no photos, so it never has to choose.)
7. **Each page ends with a Checked box**: the date it was checked (America/Phoenix), the sources as links,
   and a way to send a correction. On the generated families that box already exists: the `.verified`
   line with its date, the sources fold (or the host links on a ride page, or each place card's own site
   on a town list page), and the page's own report form (`#fix`). CLAUDE.md §5 makes that form the
   correction path on directory pages and asks for no second "fix this" link there, so the `/contact/`
   link goes only on a hand-written page (`/contact/?about=listing&page=<path>`).
8. **Never overstate a check date.** `verified_on` on a ride is stamped only through `rides-apply.js` or the
   merge, for a ride somebody checked this run. A town guide has one `verified` for all its pages, so a
   batch that re-checked only some sections leaves it alone (the older date understates; that's fine) and
   stamps it only in the batch that finishes a full pass of the guide. A route has its own `verified`.
9. **No new CSS, layout or design changes, and no new photos.** Existing classes and existing builds only.
10. **No mental-health language on ride, event or town pages** (CLAUDE.md §4). Where it gets in, it needs
    988 and the Trevor Project 1-866-488-7386, and the batch is Tier B.
11. **Strava**: a link out, never data. Nothing from Strava's API on a page or through a step of this loop.
12. **People**: no private person's name or phone number on a page (a host's public club page is the
    contact). Faces only Robert's (and the loop adds no pictures anyway).
13. **The home shop**: Bicycle Haüs is only Robert's home shop on the Phoenix guide, and only on his word.
    Regroup's public rides are normal rows; nothing on the site talks about Regroup otherwise.

## What a run never does

Edit `CLAUDE.md`, `docs/rules/`, `loops/` (beyond its `LOG.md` lines), `scripts/`, `tools/`, `.claude/`, `netlify.toml`
or its own schedule, outside the few files a loop fix may touch (`APPROVAL.md`, "Loop fixes"). Push to main.
Merge a pull request it didn't open, more than one batch and one loop fix a run, or any Tier B batch. If one
of those files looks wrong and a loop fix can't mend it, the run says so in its pull request and its summary.
