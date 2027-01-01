# Cycle for Change — how this repo works (current as of Oct 6, 2026)

Read this before changing anything. It is the voice, brand, safety and build spec for
cycleforchange.org. It replaces the stacked pass notes that used to live here (they described
retired skins and the retired pledge); `git log -- CLAUDE.md` has them if you need history.
Where an older doc, comment or agent file disagrees with this one, this one wins.

## How this spec is laid out (Dec 31, 2026)

This file was 2,240 lines and loaded whole into every session and every loop run. It is now the index plus the
rules that apply to every change. Each other section was moved, word for word, into `docs/rules/`. Nothing was
rewritten or dropped. **"CLAUDE.md §N" anywhere in the repo (agents, commands, scripts, tests) means the file below.**

**Before you change anything, read the section file for what you are touching. It is not optional: the rules in it
bind exactly as they did when they lived here.**

| § | File | Read it before |
|---|---|---|
| 1 | this file, then `docs/rules/01-what-this-is.md` | touching Ride with me, the bar, the homepage's 2027 list, `/nov7/` |
| 2 | this file (Stack, Shipping), then `docs/rules/02-build.md` | running or editing any generator, stylesheet, `scripts/chrome.js`, a local preview |
| 3 | `docs/rules/03-brand.md` | **any** visual change: the mark, color, type, photos on a page, the homepage, a design pass. No new mark, palette or typeface; creative work waits for the Creative Director's approved masters |
| 4 | this file | every change (voice, the never-list, health safety) |
| 5 | `docs/rules/05-content.md` | field notes, opinion, ride write-ups, `/cyclefor/`, the Fruit Loop, the kits and carousel, reels, guides, town guides, event pages, the 2027 calendar, trust pages, the toolkit |
| 6 | `docs/rules/06-rides.md` | anything under `/rides/`, rides data, freshness, re-checks, community calendars, hubs, reviews, routes |
| 7 | `docs/rules/07-search.md` | titles, descriptions, JSON-LD, sitemaps, analytics, a PR's Search Lab line |
| 8 | `docs/rules/08-private-tools.md` | `/training/`, `/dashboard/`, `/map/`, `/offbike/`, the studio, rider pages (concept only) |
| 9 | `docs/rules/09-kit.md` | kit, `/kit-2027/`, `/style/`, `/make/`, `/finals/` |
| 10 | this file (people, cars, Strava), then `docs/rules/10-photos-film.md` | adding or changing any photo or film |
| 11 | `docs/rules/11-automation.md` | workflows, scheduled loops, the Build loop, form queues |
| 12 | `docs/rules/12-briefing.md` | `/brief/`, the route card, the desks |
| — | `docs/rules/CHANGELOG.md` | add one line there per pass, not here |

A new rule goes in its section file. It goes in this file only if it applies to every change.

## 1. What this is now

- **Robert Castan rides 10,000 miles in 2027, all on the bike.** It is his commitment. Nobody
  pledges, votes, signs a board or pays anything on the site. "Pledge" is never a verb for
  visitors. `/pledge/` 301s home (`netlify.toml`).
- **The story:** cycling changed his life. He'd like to say he cycles for everyone else; he's
  really cycling for himself. That honesty is the story. (Creative Ruling 002-A, Dec 13, 2026: the "for myself" line comes
  out of proposed brand copy; his journal and write-ups stay as he wrote them; new autobiographical copy needs his OK.) Recovery and queer identity can inform a
  piece lightly. They never headline it and they are never a credential.
- **The orgs he rides for:** one·n·ten (Phoenix), the Los Angeles LGBT Center, San Francisco AIDS
  Foundation. The money goes through their own rides, never through Robert or this site:
  - Cycling 4 one·n·ten — Nov 7, 2026 — **canceled** (Robert, Oct 15, 2026). Giving to one·n·ten goes to onenten.org.
  - Center Ride Out — April 2027, LA → Ojai and back (not LA to San Diego)
  - Cycle to Zero — May 2027
- **The big thing:** group rides everywhere. Robert shows up, rides, and writes up each ride (who
  he met, what happened) with his own video. Alongside that, the worldwide group-ride directory
  (`/rides/`), where every ride says when it was last checked.
- **The number:** bike miles since June 1, 2026. One number, everywhere, never a percentage, never shown
  against 10,000. The count restarts January 1, 2027 at midnight in Phoenix, on its own (Oct 26, 2026):
  `tools/lib/season.js` is the one switch. `netlify/functions/strava.js` counts only rides (never runs or swims) inside
  the season, and never serves a cached training total as the 2027 number. The words around the number come as two
  `[data-season]` spans (`seasonText()`): the build sets which one shows, `/chrome.js` and `/home.js` re-set it in the
  browser, and the deploy's tally pass (`scripts/tally.js`) flips the homepage's. `MANUAL_BONUS_MILES` is training only.
- **Everything funnels to the site and Instagram.** The site sends no email to visitors (Robert, Oct 9,
  2026): the footer's "Mile updates" column points at Instagram, there is no signup form. Instagram is
  **@cyclefor_** (Robert renamed the account on Nov 19, 2026; it was @cycl_eforchange, and never @cycle_forchange).
  The handle lives in `INSTAGRAM` in `scripts/chrome.js` and the Netlify env var `INSTAGRAM_HANDLE`; after a change, regenerate (§2).
- Primary internal link target: the homepage `/` or `/events/2027/riding/` ("Ride with me").
  Never `/pledge/`, never `/#board`.
- Ride with me, the bar, the 2027 list and `/nov7/`: `docs/rules/01-what-this-is.md`.

## 2. How the site is built

### Stack
- Static HTML/CSS/JS. No framework, no markdown rendering. Netlify **publishes `cfc-site/`**, not
  the repo root (`netlify.toml` → `publish = "cfc-site"`). Anything outside `cfc-site/` is not
  served. The repo-root `index.html`, `guides/`, `logo.css` and the `cfc-mark-*` / `cfc-roundel-*`
  SVGs are an old unpublished tree; don't build there.
- Netlify build command: `npm install && node scripts/build-opinion.js && node tools/build-rides.js && node scripts/build-events.js && node
  scripts/build-calendar.js && node scripts/build-review.js` (events and calendar since Oct 21, 2026, so a passed event date clears
  itself; the review page since Dec 13, 2026, so its ride list and its "From riders" list are the day's). If any of
  them fails, the deploy fails and the previous deploy stays live.
- Functions in `netlify/functions/`: `strava` (behind `/api/strava`, the tally), `strava-webhook`,
  `strava-connect`, `strava-week`, `mileage`, `instagram`, `submission-created`, `deploy-succeeded` (IndexNow, §7), `rsvp`
  (behind `/api/rsvp`, the Fruit Loop RSVP, §5), `review-in` (behind `/api/review`, a rider review into the private
  queue, §6), `ok-in` (behind `/api/ok`, a video OK into its private queue, §5), `inbox-in` (behind `/api/inbox`, a
  check-in or a route into the private inbox, §6), `apparel` (behind `/api/apparel`, the off-bike page, §8), `reviews-approved` (behind `/api/reviews/approved`, the reviews Robert
  already said post, for the hourly job, §6), `review` (the review email's Post it /
  Drop it), `training`, `dash`. The retired
  `votes` / `pledges` functions and the `/api/votes` redirect are being removed — don't call them,
  don't revive them, and never renew a Netlify token for them.

Generators, what is committed, styles, cascade layers and the local preview: `docs/rules/02-build.md`.

### Shipping
- Branch + PR, never push to main. List open PRs first (`gh api repos/castan1981-oss/cycle-for-change/pulls`);
  from the container GraphQL is blocked, so create/merge with `gh api …/pulls` and
  `gh api -X PUT …/pulls/N/merge`. Public-page PRs carry a Search Lab line (§7).
- **Verify before "done"** (Dec 31, 2026): run the `verify` skill (`.claude/skills/verify/SKILL.md`) before a PR is
  opened or updated and again on its deploy preview, and put its report in the PR. It runs the checks this file already
  names, in one order, plus `python3 scripts/page-weight.py` (first-screen bytes per page against
  `loops/weight-baseline.json`, which may only go down). Not wired into CI: it never blocks a Build loop batch.

## 4. Voice, the never-list, health safety

### Voice
Short sentences. Spoken rhythm. Plain. Anti-polish. Honest over impressive, specific over vague.
Write like a person, not a brand. Lived experience is experience, not advice.

Banned words anywhere (copy, meta, alt text, nav, captions): **leverage, synergy, "journey" as a
buzzword, "passionate about", "thrilled to announce", "excited to share".**

Copy style (content review, Oct 6, 2026 — Robert: grammar is "extremely important"): curly quotes
and apostrophes in visible text (the three page generators curl them as they write with
`scripts/curl-quotes.js`, text nodes only; hand pages are written with ’ “ ” directly — never run
either on Robert's journal, it is his raw writing); an en dash for ranges (Apr 23–25, $125–$300);
°F; US spelling; thousands separators (1,422); sentence case for eyebrows, kickers and headings;
day lists as "Tuesdays, Thursdays and Saturdays" / "Second and fourth Saturdays of the month"
(`dayPhrase` in tools/build-rides.js). Research notes never reach a page ("IMPORTANT:", "per the
FAQ", "we confirmed", "would not load for us").

### Never (auto-reject the draft)
- The "$800 / two suitcases" line. Prescott as an origin. "est. 2008". Robert's age (or a number
  that reads as it). Career bragging or résumé language.
- Any continuous-sobriety phrasing ("X years sober", "sober since", anything implying unbroken
  sobriety). Any reference to or hint of a relapse. "In recovery" is fine, lightly.
- Recovery or queer identity framed as a credential or headline.
- The 7,500-mile swim/bike/run or Ironman framing.
- Miles as a fraction or percentage of 10,000; progress bars against 10,000; "if I fall behind".
- "You decide who they're for", pledging, the board, votes, picks, settle-up, kit tiers, perks,
  "pledge a mile". "Pledge" as a verb for visitors.
- "10,000 miles for queer communities" — he rides for himself; the orgs get the rides' money.
- Machine-written ride recaps or Strava numbers turned into prose (§10).

### Health-content safety (queer mental health is YMYL)
- No medical claims you can't source. No diagnosis or treatment advice. Never say cycling treats
  or cures anything. Cite credible sources where a claim needs backing.
- Every mental-health page carries **988 Suicide & Crisis Lifeline** and **the Trevor Project
  1-866-488-7386** (LGBTQ youth).
- Resources pages (apply-chrome.py handles it): crisis line right under the h1, the quiet
  `.fn-why` close instead of the closing block, the phone-only `.help-bar` (tap to call 988) before
  `</main>`. `/resources/` opens on three doors (Right now · For me · For someone I love), **right under the h1, Right
  now first, then the intro** (studio pass 1: that satisfies both rules; Trevor is on the first screen at 375×667 and
  above the 988 bar at 390×844). Crisis info is never behind a tap.
- No mental-health language on town or ride pages; if any gets in, it needs 988 + Trevor.

## 10. Photos, video, Strava

- **No cars** in photos — no car, truck or van in any photo, not even parked far away. **Video from a ride
  is the exception** (Robert, Oct 8, 2026: "cars are ok in some video"): a parked or passing car in the
  background of ride footage is fine. The homepage hero and the homepage reel stay car-free.
- **Only Robert is recognisable.** Riders from behind or far off are fine; oncoming faces get
  cropped. Other people need their OK — for clips people send about what they cycle for, that's a cleared
  `/cyclefor/` OK (§5).
- Captions say where the picture was really taken (place · month).
- Every other photo and film rule (the hero, grading, cleared and held pictures, AVIF, the stockpile, clean film): `docs/rules/10-photos-film.md`.
- **Strava:** the tally and the ride log on the site may read Strava. Nothing else: **no Strava API
  data through any AI step or onto public pages beyond the tally / ride log.** Ride write-ups are
  Robert's own words, never machine-written recaps of Strava data. Bots and agents don't call
  `strava-week`.
