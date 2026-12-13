# What a Build loop run may merge on its own

The Build loop (loops/README.md) opens one pull request per batch. This file decides whether that pull
request may merge itself (**Tier A**) or waits for Robert (**Tier B**). CLAUDE.md wins over this file
wherever it is stricter. When a page could be either tier, it is Tier B.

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
  adds to it, so a failure can't be quieted by listing it.
- `data/calendar-2027.json` (the "2027 Ride Directory" artifact owns it; its refresh overwrites hand edits).

## The gates: a Tier A pull request merges itself only when all of these hold

1. Every page in it is Tier A.
2. It touches only the paths below (`python3 scripts/check-pages.py --paths` says so).
3. `python3 scripts/check-pages.py` is clean, and the run looked at a 390 px screenshot of every new or
   changed fact page.
4. Every reviewer the batch needs wrote **PASS** on a read made after the last edit (the record names the
   commit it read, and that commit is the pull request's head).
5. The pull request has no conflict and no failed or still-running check.
6. The run hasn't already merged a pull request.

The run merges only the pull request it opened, never pushes to main, and never merges a Tier B batch.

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
