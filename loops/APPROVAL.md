# What a Build loop run may merge on its own

The Build loop (loops/README.md) opens one pull request per batch. This file decides whether that pull
request may merge itself (**Tier A**) or waits for Robert (**Tier B**). CLAUDE.md wins over this file
wherever it is stricter. When a page could be either tier, it is Tier B.

**Runs merge on their own** (Robert, Dec 13, 2026, after the first batch waited on him twice: "I would want
them to merge and do everything on their own"). By this file a Tier A batch merges itself when the gates below
hold, and a run may fix and merge one build-script bug itself (**Loop fixes**, below). Tier B still waits for
him. The scheduled task's own prompt has the last word on whether a run merges at all: it paused merging on
Dec 13 (Founder Approval 002-C), and that pause holds until Robert changes that prompt.

A batch is one tier. **One Tier B page makes the whole batch Tier B.**

## Tier A: fact pages, merged by the run that built them

Only these, and only built from source pages opened in that run:

- **A group ride**: one record in `cfc-site/rides/rides.json`, added through `tools/merge-ride-research.js`
  or re-checked through `tools/rides-apply.js`, and the pages `tools/build-rides.js` writes from it.
- **An event**: `data/events/<slug>.json` and the pages `scripts/build-events.js` writes from it. Races,
  gravel events, tours and rides that aren't run as a fundraiser.
- **A town guide**: `data/towns/<id>.json` and the guide it builds: the guide's front page and its
  resource pages (routes, bike shops, coffee, restaurants, hotels, culture, bring your bike).
- **A resource page** here means one of those town-guide resource pages. The mental-health pages under
  `/resources/` and every hand-written page are never Tier A.

Size: up to 6 ride or event pages from one town, or 3 to 5 town-guide pages from one queue item.

## Tier B: always waits for Robert

Anything that is, says or touches:

- Robert in the first person, or his story, family, health or recovery. Anything about where or what he
  rides (`riding`, "I ride this one", write-ups, Today I rode for).
- Opinion pieces and Field notes.
- The organizations he supports (one·n·ten, the Los Angeles LGBT Center, San Francisco AIDS Foundation),
  donations, fundraising minimums or a fundraising ask. **Every event whose `type` is `charity`** (stricter
  than the brief: a charity ride's page is mostly about where the money goes).
- Queer statistics, or claims about health, suicide, substance use or housing.
- Anything naming a person who has died.
- The Fruit Loop and the Good Company rides.
- **A ride listed for a queer audience** (`inclusive_focus` has `lgbtq`, or the host's words name queer or
  trans riders). Stricter than the brief: Robert knows these scenes and his own ride is one of them.
- **Affiliate travel links** (`travel_links[].kind: "affiliate"`): they earn money.
- Bicycle Haüs's home-shop card (`home_shop: true`). It is his call.
- The homepage, navigation, header, footer, CSS, layout, forms, analytics, the dashboard, any script, any
  photo or film.
- `CLAUDE.md`, `loops/` (other than one new line in `loops/LOG.md`), `scripts/`, `tools/`, `.claude/`,
  `.github/`, `netlify.toml`, `netlify/`. That includes `loops/check-baseline.json`, the known failures: a run never
  adds to it, so a failure can't be quieted by listing it. The one exception is a loop fix (below), which has
  its own short list of files.
- `data/calendar-2027.json` (the "2027 Ride Directory" artifact owns it; its refresh overwrites hand edits).

## The gates: a Tier A pull request merges itself only when all of these hold

1. Every page in it is Tier A.
2. It touches only the paths below (`python3 scripts/check-pages.py --paths` says so).
3. `python3 scripts/check-pages.py` is clean, and the run looked at a 390 px screenshot of every new or
   changed fact page.
4. Every reviewer the batch needs wrote **PASS** on a read made after the last edit. The record names the
   commit it read. Nothing may be committed after that commit except the reviewers' own records and
   `loops/LOG.md` lines (adding the records moves the head, so the head itself can't be the commit read).
5. The pull request has no conflict and no failed or still-running check. If main moved while the batch was
   being read, the run tests the batch merged onto the newest main in a scratch worktree (`validate-rides.js`
   and the tests) before it merges.
6. The run hasn't already merged a batch. One batch a run; a loop fix is counted on its own, one a run.

The run merges only pull requests it opened, never pushes to main, and never merges a Tier B batch. After a
merge it waits for the deploy and opens each new page on cycleforchange.org; a page that isn't live after 15
minutes leads the run's summary, and the run merges nothing more.

## Loop fixes: a build-script bug the run fixes and merges itself

The first batch (PHX-01, Dec 13, 2026) was true and still failed its review, because the rides build printed
"same start" for a ride pinned only to its city. The fix was one line in `tools/build-rides.js`, and the batch
waited on Robert for it. A **loop fix** is that kind of change: small, in a generator or a check, made in its
own pull request and merged by the run that found it. A run may make one only when all of this holds.

1. **A reviewer's must-fix or the page check names the bug, on this run's batch.** The data is right and the
   build prints something untrue, or the check fails a page that is true. Nothing on the Tier A path list can
   fix it. A "could be better" or a "For Robert" note is not a reason for a loop fix.
2. **It is the smallest change that fixes that one bug**, about 40 lines of code at most (tests and rebuilt
   pages aside). It may touch only:
   - `tools/build-rides.js`, `tools/lib/**`, `tools/derive-ride-fields.js`, `tools/validate-rides.js`,
     `scripts/build-events.js`, `scripts/build-calendar.js`, `scripts/towns.js`;
   - `scripts/check-pages.py` and `scripts/score-hubs.py`;
   - `tools/test/**` (new or stricter tests);
   - the pages those builds rewrite;
   - one line in `CLAUDE.md` where it describes the changed behavior, and one changelog line;
   - the lesson count and list in `loops/README.md`, and `loops/LOG.md`.
3. **It never touches** the homepage or its builders (`scripts/build-home.js`, `tools/home-b/`),
   `scripts/chrome.js` (header, menu, footer, the closing block), `scripts/blocks.js` (the forms), any
   stylesheet or browser script, photos or film, `design/`, `data/` (a data change is a batch), `netlify/`,
   `netlify.toml`, `.github/`, `.claude/`, this file, `loops/check-baseline.json` or the schedule. It changes
   no word Robert wrote and nothing about how a page looks beyond the wrong words or markup the bug printed. It
   adds no rule to `CLAUDE.md` and removes none.
4. **It carries its lesson.** The same pull request adds the next lesson to `scripts/check-pages.py`
   (loops/README.md, "The lessons"), failing on main's pages and passing after the rebuild. Where the bug is
   in the check itself, the lesson is a test. A loop fix never removes or loosens a lesson, a test or a gate.
5. **Its own gates.** Branch `fix/<YYYY-MM-DD>-<short-name>` from main. `node tools/validate-rides.js` has 0
   errors, `node --test tools/test/*.test.js` passes, `python3 scripts/check-pages.py` is clean, and the builds
   were re-run and committed. The editor, who didn't write it, reads the diff and writes **PASS** in
   `trust/editor/<date>-<short-name>-fix.md` naming the commit. The pull request has no conflict and no failed
   or still-running check.
6. **Then the run merges it**, merges main into the batch, takes main's generated files, re-runs its data tool
   and the builds, and the batch's reviewers read once more. That third read is allowed only after a loop fix.
7. **One loop fix a run.** If it fails a gate, needs more than this section allows, or a second bug turns up,
   the run writes it up in the batch's pull request and both wait for Robert.
8. **If the fix breaks the deploy** (a failed production deploy on its merge commit, or the site not showing
   the change after 15 minutes), the run opens a pull request that reverts it, merges that once its checks are
   green, merges nothing else, and leads its summary with what happened.

## The paths a Tier A batch may touch

`check-pages.py --paths` reads these two lists. A changed file must match a line in the first list and no
line in the second. `*` stays inside one folder, `**` crosses folders. `loops/LOG.md` may only gain lines.

```tier-a-paths
cfc-site/rides/**
cfc-site/find-a-ride/**
cfc-site/events/**
cfc-site/towns/**
cfc-site/tonight/index.html
cfc-site/_redirects
cfc-site/sitemap.xml
cfc-site/sitemap-events.xml
cfc-site/sitemap-calendar.xml
cfc-site/llms.txt
cfc-site/feed.xml
data/events/*.json
data/towns/*.json
data/climate/*.json
data/ride-calendars.json
data/rides-changelog.json
data/rides-health.json
data/rides-hubs-history.json
data/geocode-cache.json
research/verify/**
research/rides/**
research/towns/**
research/events/**
trust/**
content/QUEUE.md
content/hubs.json
content/HUBS.md
loops/LOG.md
```

```tier-b-paths
**/*.css
**/*.js
cfc-site/index.html
cfc-site/fruitloop/**
data/towns/_template.json
data/events/center-ride-out.json
data/events/cycle-to-zero.json
data/events/el-tour-de-tucson.json
```

Generated `.js` and `.css` never come out of the builds, so a change to one is a hand change, and Tier B.
The three org and charity event files are Robert's (§1 of CLAUDE.md). A rebuild rewrites the menu count and
the Ride with me bar on every generated page, the Fruit Loop's and the riding page's included; that is
fine, because those pages' data didn't change. The Fruit Loop's record in `rides.json`, any record with an
LGBTQ focus and Bicycle Haüs's card in `data/towns/phoenix-az.json` must come through a Tier A batch
unchanged. A path can't see inside a file, so the source-and-credit reviewer checks those diffs.
