<!-- Part of the house spec. CLAUDE.md is the index and holds the always-on rules; this is §6, moved here word for word on Dec 31, 2026. "CLAUDE.md §6" anywhere in the repo means this file. -->

## 6. The group-ride directory (`/rides/`) — the rides system

### Data
- `cfc-site/rides/rides.json`, **schema v3** (`data/SCHEMA.md` → "Group rides"; code contract
  `tools/lib/rides-schema.js`): `country`, `region`, `kind` (group-ride · open-streets ·
  critical-mass · training-series), `status`, `name_en`, `language`, `visitor_notes`,
  `distance_km`, `last_seen`, `evidence`, `refresh {method, watch_url, feed_url, notes}`; `state`
  is US-only. rides.json is written by the merge and apply tools, never by hand. Run
  `node tools/derive-ride-fields.js` after any edit.
- **`start_times`**: the host's own table of start-time changes,
  `[{ "from": "2026-10-10", "start_hhmm": "07:00" }]`. `S.startOn(ride, date)` is the one lookup —
  cards, titles, JSON-LD, live.json, one .ics VEVENT per stretch, ride.js, /tonight/ and the
  watcher all use it. Only what the host published.
- derive-ride-fields rules: `season: "year-round"` never gets `season_months`; a weekly ride never
  gets a `monthly_rule`; month words are whole words ("market" isn't March). Irregular rides say
  "Some Mondays", never "Every Monday". Cases in `tools/test/derive-ride-fields.test.js`.
- `tools/lib/ride-facts.js` is the one source of pace and length text (`pc`/`lg`; tests in
  `tools/test/ride-facts.test.js`). A posted average beats a keyword. E-bike facts come only from
  the ride's own text.

### Freshness — `tools/lib/rides-freshness.js` is the one policy
- Every row says "Checked <date>"; every ride page has a checked block (how, evidence, last seen).
- ≤90 days = fresh. 90–150 = listed with "confirm with the host". 150+ = off every list,
  index.json, live.json, the sitemap and "nearby"; its page stays with a banner, `noindex`, no
  Event markup, no .ics.
- A red flag (`data/rides-health.json`) or a rider's gone/changed report shows a warning for 14
  days, then hides the ride until a person re-checks it. Ended rides keep a page for a year. .ics
  files stop at the hide date.
- **A date we can't stand behind comes down** (Nov 19, 2026; Robert, after msp.bike: "fix anything like this
  anywhere"). `assess()` sets `undated` on a listed, active ride when a red flag or rider report is open (`flagged`),
  the watcher saw the host's page date it in the past (`no-upcoming-date`), the calendar that used to list it hasn't
  for 14 days and nobody has checked at the source since (`feed-stopped`), or our own schedule text names an end date,
  with its year, that has passed and nobody has checked since (`ran-out`, `seriesEnd()`). An undated ride stays
  listed and keeps its schedule line, but has no "Next ride", no Event markup, no `ride.ics`, no row on `/week` (it
  folds under "on the host's own calendar") or `/tonight/`, and its checked block says why. It goes up the re-check
  queue (`QUEUE.undated`). Only a re-check through `rides-apply.js` clears it. The Oct 18 rule still stands for a
  page whose wording moved or lost a time: those keep the date with a nudge. 92 rides lost a date the day this
  shipped, 66 of them promising a ride within a month. Tests: `tools/test/undated.test.js`.
- **`verified_on` is the clock. Never stamp it on a ride nobody checked.**
- Seasonal-break rides must not show a "Next ride" or `EventScheduled`.

### Adding rides
- Scouts follow `research/rides/world/BRIEF.md` (Arizona-style hunting: `research/rides/az/BRIEF-AZ.md`;
  deep sweeps: `research/rides/deep/BRIEF-DEEP.md`, `deep/second-pass/BRIEF-SECOND-PASS.md`) and
  write research JSON. Parallel scouts each get their own scratch folder.
- `node tools/merge-ride-research.js <files>` — gates: high/medium confidence only, evidence under
  12 months, no undated news-only rides, dedupe by city + day + time + host unless the starts
  differ, **3 rides per host** (counting rides already listed), the LGBTQ never-list, geocoding,
  derive. If it says "merged N" with N below "accepted", re-run (Nominatim 429s; the geocoder backs
  off and retries).
- **`NO_LGBTQ_LISTING`**: never list LGBTQ-focused rides in countries that criminalise or ban
  gatherings / "propaganda". The merge refuses them.
- Proof that works: public Strava club event pages (no login), Meetup, RideWithGPS
  (`events.json?organization_id=<id>`, `organizations/<id>-<slug>/calendar.ics`), public Google
  Calendar `.ics` (`calendar.google.com/calendar/ical/<id>/public/basic.ics` — the id is in the
  club page's iframe), WordPress events calendars (POST `/wp-admin/admin-ajax.php` with the page's
  nonce), ClubExpress, NEMBA chapter pages, `criticalmass.in`. Shop pages with no dates are
  `medium` at best. Instagram/Facebook-only leads go in the area report for Robert to confirm.
- The WebSearch cap is shared by every agent in a session; plan scout waves around it.

### Community calendars (Nov 19, 2026)
- A maintainer of msp.bike (the Twin Cities' community calendar) wrote to Robert: our Twin Cities pages linked
  `msp.bike/events` or Instagram instead of each event's own page, our `.ics` files copied their calendar and so never
  heard about their changes, and some pages were out of date. All three were true. Robert: fix what we said we'd fix.
- **A ride a community calendar carries** has a row in `data/ride-calendars.json` (`data/SCHEMA.md`;
  `tools/lib/ride-calendars.js`). Its page links the ride's own page on the calendar, by the calendar's name; never the
  calendar's front page when the ride has a page of its own; never the raw Google Calendar feed. The calendar is never
  "the host". **No `ride.ics` and no Google Calendar link from us**: "Add to calendar on msp.bike" goes to their page.
  One credit line under "Where to find them". `/ride/` reads the same thing from `live.json` (`cal`).
- The build fails on a ride that leans on a calendar and has no row, so a scout's new Twin Cities ride can't ship without
  it. A new calendar in another town: add it under `calendars`, then a row per ride, each event page opened that day.
- We still read their public calendar to re-check (that's what keeps our page honest); we don't republish it.
- **A dated series that has run out is on a break, not "active".** The Oct 1 check listed fall series with end dates in
  the schedule text and left them `active`; the page then promised a "Next ride" in November. A re-check of a series
  whose last posted date has passed is `seasonal-break` with the plain reason, until the next dates are posted.
- `/methodology/` says this in "Rides from a community calendar"; keep the two in step.
- **Nov 20, 2026: fifteen more calendars** (Robert: "Start the longer run"): shift2bikes.org, chicagogrouprides.com,
  sadlebred.com, dallasbicyclecoalition.org, hbl.org, bikelb.com, weeklyrides.com, everydayrides.com,
  longbeachbikerides.com, themiamibikescene.com, yourgroupride.com, detroitgreenways.org, wisconsinbikefed.org,
  events.queencity.bike, austinbikegroups.com: 135 more rides. These were picked from our own dated notes and the
  sites' names, **not opened that day** (web fetches needed an approval nobody was there to give), so: `what` is only
  what our notes already said (else the line is just "Listed on <name>."), `checked` is the ride's own last check,
  and the button says "See it on <name>" (only msp.bike has `adds` and `first`, because its pages were read).
  `own_hosts` exempts a site's own rides (the Dallas coalition's, Bike Long Beach's). The other shared sites still
  wait for someone to open them; `node tools/audit-ride-sources.js` lists them.
- **Shared sites** (Nov 19, 2026): a site that carries rides for three or more different hosts
  (`RC.sharedSites()`, worked out from the data on every build; the big platforms excepted) is never "the host's
  website" on a ride page. Its button, the first-time fold and "Check … before you go" carry the site's own name
  (`hbl.org ↗`). 197 pages. **A raw calendar feed is never a button or the check link** (`RC.isFeed()`).
- **The audit**: `node tools/audit-ride-sources.js` reads the data and the watcher's file (it fetches nothing) and lists
  shared sites not yet in `data/ride-calendars.json`, raw-feed links, undated rides, run-out series and the re-check
  backlog. The Nov 19 run is `research/rides/audit/2026-11-19-sources.md` (+ `.json`). 69 shared sites are waiting
  for a person's call on which are community calendars like msp.bike (credit line, no calendar copy): add those to
  `data/ride-calendars.json` one at a time, each event page opened that day. Not every shared site is one (NEMBA's
  chapters and Rapha's clubhouses are the host's own).

### Hubs and redirects
- Hub names follow the data. The ten biggest cities keep their hub name against a busy suburb; a
  city with 8+ rides of its own gets its own hub 6+ miles out (`OWN_MIN`, `OWN_GAP`). A hub whose
  rides are a subset of a bigger hub's is dropped.
- **After every merge**, diff `cfc-site/rides/hubs.json` against
  `git show origin/main:cfc-site/rides/hubs.json` and add a 301 in `netlify.toml` for each hub
  that vanished — including its sub-pages (`/rides/tx/frisco/*`). Never leave a redirect pointing
  at a URL that no longer exists.
- World pages: `/rides/<country-slug>/`, world city hubs (2+ rides within 40 km),
  `/rides/united-states/`. US URLs never change. World pages say "local time" and km first.
  Optional `data/rides-countries.json` adds a "Riding in <country>" block.
- Homepage and menu ride counts come from the data (build-home.js, chrome.js) — rebuild, don't
  hand-type them.

- **Hubs are sticky by a mile** (Oct 23, 2026): a hub in the last build's `hubs.json` keeps its page until it sits
  `HUB_HOLD` (1 mi) inside `HUB_GAP`. City centroids move as rides are added; two new Phoenix rides moved Phoenix's
  half a mile and swapped `/rides/az/peoria/` for `/rides/az/goodyear/`. Build from the committed `hubs.json`.
- **Named-ride hubs** (Oct 26, 2026; growth plan Phase 4 "a"): `/rides/critical-mass/` (`criticalMassPage()` in
  build-rides.js) lists every listed `kind: "critical-mass"` ride by country, each row with its next date (`card(r, { next })`,
  worked out at build time from the ride's own rule), the Fridays line from the data, "What Critical Mass is" from two dated
  sources in a fold, and the list paragraph. Every listed Critical Mass ride page links up to it (`guideLine()`); it's in the
  rides sitemap. Bike Party and open streets come next, the same way.
- **Phoenix group rides this week** (Nov 3, 2026; Robert's weekly Instagram carousel): `/rides/az/phoenix/this-week/`
  (`phoenixWeekPage()` in build-rides.js) lists every listed ride in the Valley (Arizona, within 45 miles of 33.4771,
  -112.0445: `PHOENIX_WEEK` in `tools/lib/week.js`, the one constant) for the seven days starting the build's day, Phoenix
  time: one section per day, start-time order, each row the ride's own card with that day's start (`S.startOn`; a biweekly
  ride with no posted week adds the ride page's "confirm which week with the host"). `weekOf()` steps `nextOccurrence()`
  through the window and adds the host's posted dates (one row per instant); both live in `tools/lib/schedule.js` (moved
  out of build-rides.js unchanged), so first_ride (no Fruit Loop before Dec 11), breaks, seasons, biweekly weeks, monthly
  rules and start_times all hold. Rides with no time the schedule can work out fold under the days ("Also in the Valley, on
  the host's own calendar"). Each day carries `data-ymd` and a few lines of script hide a day already past in Phoenix, so a
  missed rebuild never shows yesterday (no script: every day shows). CollectionPage + ItemList, no Event markup (the ride
  pages carry theirs); in the rides sitemap and the hub history; the Phoenix hub links in ("This week, day by day"). The
  carousel prints `cycleforchange.org/week` (`netlify.toml`, 302, tagged `utm_source=instagram`). The window rolls with the
  daily rebuild, so the page matches the carousel on the day it's posted; later that week it has dropped the days gone and
  added the next ones. Tests: `tools/test/week.test.js`.
- **Biweekly rides with a posted date** run on that date's weeks (`dates` on a `biweekly` ride; `data/SCHEMA.md`), so
  "Next ride" lands on the right Saturday instead of the next one.

### Upkeep (plain-words version: `tools/RIDES-UPKEEP.md`)
- Mondays, Phoenix time: 2 am `rides-watch.yml` (`tools/rides-reports.js` pulls the ride-report
  form, `tools/rides-watch.js` reads every ride's pages and feeds → `data/rides-health.json`,
  `data/rides-queue.json/.md`, the "Rides to re-check" issue); 3 am `rides-reverify.yml` runs
  `/rides refresh 80` (`.claude/commands/rides.md`, `@ride-verifier`) through
  `tools/rides-apply.js` — the only way a re-check reaches rides.json — and opens a PR labelled
  `rides-upkeep`; 4 am `rides-weekly-rebuild.yml` forces a deploy. `node tools/validate-rides.js`
  gates every change (`rides-check.yml`). Tests: `node --test tools/test/*.test.js`.
- Every ride was checked Sept 15–Oct 4, 2026, so they all age out together (most hide by mid-March
  2027). The re-check has to actually run each week, at ~110 rides a week, or the directory empties. Until Oct 21,
  2026 it never did: the verifiers ran in the background and died with the Action. They run in the foreground now, and
  a run that pushes no branch fails red ("Did it ship?").
- Organizer flow: "I run this ride" with an email is a host update — no public warning, no hide
  clock, top of the queue for a person to confirm by reply. The form never stamps `verified_on`.
  A link ending in `#fix` (the host emails, Oct 24, 2026) opens the form with "Something changed" and "I run
  this ride" already picked (`cfc-site/events/report.js`). The only links to it on the site are the host's own doors
  under "You run this ride?" (below), so a rider never arrives with it ticked by accident. Keep it that way.
- **The ride page's doors and "You run this ride?"** (Nov 23, 2026; Robert: people don't fully understand the site, and
  a host who doesn't like a listing or sees it's wrong should be able to change it or have it removed). Every listed
  ride page has three doors under its buttons (`rideDoors()` in build-rides.js: The route → `#route`, Who rode it →
  `#robert` or `#reviews`, You run this ride? → `#host`) and, above the report form, the host's section (`hostBlock()`,
  `#host`): Fix something → `#fix`, Send the route → `#send-route`, Take it down → `#takedown`. `#takedown` opens the
  report form on a new kind, **"Take it off the site" (`remove`)**, with "I run this ride" ticked. `tools/rides-reports.js`
  files every `remove` like a host update (first in the queue for a person, never a public warning, never the hide
  clock; one not ticked as the host says so in `said`). A person takes the ride down; nothing comes down by itself.
  The doors reuse the tile styles (`kindDoor()`), no new CSS. The fuller design (the page folding behind the doors,
  a rider's own ride file and numbers, training) is the "Ride page, your stats, training" canvas
  (https://claude.ai/artifact/NzwjCR2mVZiiSmPxvHbC5Y); rider stats and training are §8 territory and not built.
- Commands: `/rides status`, `/rides check <slug>`, `/rides refresh [N]`, `/rides discover <area>`,
  `/rides add <name or URL>`.

### Film and rider reviews on ride pages (Oct 8, 2026)
- **Film:** `data/ride-films.json` → `{ slug: [{ src, poster, width, height, seconds, caption, alt, added }] }`;
  the first shows at the top of the page: beside the name, facts and buttons on desktop, edge to edge under the name on phones (`.ride--film`, `.gr-top`; a VideoObject in the LD). 4:5, H.264, no
  audio, `+faststart`, files in `cfc-site/film/` (bump the number on a recut). Plays like the homepage reel.
  Now: `shop-ride-7.mp4` (7 s, 864×1080, silent): Robert's own CapCut cut of the Oct 9, 2026 shop ride ("Weekend / Loading" title baked in), his call over the Claude cut — the CapCut watermark band cropped off, 9:16 cropped to 4:5, metadata stripped. The people in it are Robert's call (he made and chose it, Oct 9). The earlier cuts (`shop-ride-5` Sept 25, `shop-ride-6` Oct 9) and the TikTok clip (Central Ave, not this ride) are gone. Raw clips and social cuts live outside the repo.
  TSR (`scottsdale-az-scottsdale-cycling-saturday-ride`): `tsr-1.mp4` (11 s, 864×1080, silent), Robert's own clip of his first TSR, Oct 10, 2026 — iPhone HDR (HLG) tone-mapped to SDR, 4:5, metadata stripped. Poster `tsr-1b.jpg/.webp/.avif` (studio pass 1): the sharp frame at 4.2 s, cut at x ≥ 200 so a car on the far road stays out (the poster is a still, so the no-cars rule holds). Its caption keeps its place: "From the ride, Scottsdale · Oct 2026". His own review of that ride is the first in `data/ride-reviews.json` (his words, sent in chat, Oct 10).
- **Builds from the shop** (Oct 9, 2026): `data/ride-walls.json` → a photo collage edge to edge across the top of
  a ride page (`tiles[]`: src, size, name, one line, alt), credit line under it. The Friday Shop Ride's: six of
  Bicycle Haüs's own build photos from their Instagram in `cfc-site/img/haus/` — **used with the shop's OK**
  (Robert, Oct 9). Robert's Crux 5 LTD first. Photos only — no captions, no credit line, no words baked into a photo (Robert, Oct 9: the labels were cheesy; the Crux's Instagram text was painted out → `crux-ltd-2.jpg`). Laid out as the shop floor: every bike on one hairline, tops stepping up and down, the Crux tallest; phones get the same skyline as a swipe strip. The line-art
  version is saved, not shown: `rides/art/haus-wall-1.svg` (`python3 tools/draw-haus-wall.py`, `saved_drawing`).
- **"I rode it"** (Oct 13, 2026): Robert's own write-up of a ride he rode, on that ride's page, under the route and
  above the reviews. Studio pass 1: the newest one is one tap from the homepage ("Read the last ride", and the log row
  from that day, both from `data/ride-notes.json` in build-home.js), and the ride page's tag row carries an "I rode it"
  chip to `#robert`. `data/ride-notes.json` → `{ slug: [{ id, date, line, paras[] }] }` (`data/SCHEMA.md`), newest
  first; four paragraphs show, the rest under "The rest of it" (both crawled). **His words only** — never written,
  tidied or recapped from Strava (§4, §10); people he names are his call. Now: TSR, Sat, Oct 10, 2026, his first one.
  A review (`data/ride-reviews.json`) is the short form, capped at 600 characters; a write-up is the long one.
- **Riders say** (Dec 13, 2026, Cadence's Ruling 010-B, "Rider intelligence, not ratings"; Robert: "People who put on
  group rides might get angry"): a group ride gets tips, not ratings. The block beside the film (or alone) is "Riders
  say": how many riders it speaks for ("From one rider so far." / "From N riders."), then the pace, the regroup, a first
  group ride and the group's size, each with every answer and its count (`RV.ridersSay()`, `sayText()`: one tip never
  reads as everyone, a split reads as a split, N/A isn't counted), the tips (the newest three, the rest folded), "Run this
  ride? If a tip is out of date, tell us." to the host's `#fix` form, and "Pass on a tip". **Never** stars, scores,
  rankings, percentages, a negative verdict, "would ride it again", or one host set against another. Only v 3 tips count;
  a v 1 or v 2 review shows its words and its pace (and regroup), never its welcome or go-back answer, and is never read
  as an answer to the new questions. **The button opens `/review/?ride=<slug>`** (the one form, below); a link to
  `#review` lands on the button and `/rides/ride.js` sends it on. The ride page's own form (the Netlify form `ride-review`: again yes/no, pace, words
  20–600, first name, from, optional email) is retired; the reviews it brought in keep their v 1 shape and still show.
  The tag at the top of the page links `#reviews` once there's one. `/shopride` → the shop ride's reviews.
- **Nothing shows until Robert has read it, and nothing unread is public** (Dec 13, 2026; Cadence's Ruling 010-A:
  "Unmoderated submissions must not enter a publicly accessible GitHub issue queue." Until that day every review became
  a public GitHub issue). A review goes from `/api/review` (`netlify/functions/review-in.js`) into **a private queue**:
  Netlify Blobs, store `reviews` (deploy previews write to `reviews-preview`, which nothing publishes), rules in
  `netlify/functions/lib/review-queue.js`. Robert reads it in **`/dashboard/` → Content approval → Rider reviews** (his
  one sign-in; the coach's opens nothing there): the ride's name, the four answers, the line, the flags, **Post it** or
  **Drop it** (a second tap to drop). Post writes the review into `data/ride-reviews.json` on main through the GitHub API
  when `GITHUB_TOKEN` is set in Netlify (fine-grained, Contents read/write, this repo only; **none is set**, Robert,
  Dec 13, 2026: "You do what is best"). Without it the review is marked approved, and the hourly `ride-reviews.yml`
  (`tools/reviews-pull.js`) reads `/api/reviews/approved` (`reviews-approved.js`: approved reviews only, only what goes
  on the page, never an unread one or a flag), re-checks each one, writes it and commits to main with the Action's own
  token: no key anywhere. GitHub runs that job two or three times a day, so the dashboard says "within a day" and links
  the job's Run workflow button for sooner. A review already in the file on main leaves the queue (`settle()`, read
  from the public raw file). Drop deletes it; a posted one leaves the queue once it's in the file. The hourly job also takes
  any entry of the two old Netlify review forms (`ride-review`, `review`) into the queue, once each, and its log prints
  counts only (the log is public). **No review ever becomes an issue** (`ride-review-post.yml` and `tools/reviews-post.js`
  are gone). If Resend is set up in Netlify, each review is also emailed to him (`lib/review-mail.js`, to
  `REVIEWS_EMAIL`, from Resend's shared sender `onboarding@resend.dev` unless `REVIEWS_FROM` is set) with **Post it /
  Drop it** buttons. They open `netlify/functions/review.js`: a confirm page (a GET never changes anything, since mail
  apps pre-open links), then the same post (or drop) as the dashboard's. Links are signed (`REVIEWS_SECRET`,
  `lib/review-link.js`) and carry the review; they last 60 days. A connection can send 12 reviews an hour (a one-way
  code of its address and the hour, never kept with a review, cleared within hours); 500 unread is the cap.
  Rules in `tools/lib/reviews.js` (tests: `tools/test/reviews.test.js`, `tools/test/review-queue.test.js`). Never edit a
  rider's words beyond that, never write a review, never post one he hasn't approved. Never send review content to a
  GitHub issue, a PR, a log or anything else public before he posts it.
- The committed ride pages can lag `data/ride-reviews.json` until the next local rebuild; the deploy is
  what counts (Netlify runs `tools/build-rides.js` on every deploy).
- **The review page, `/review/`** (Dec 13, 2026; Cadence's Directive 010 for Robert's "Would you ride with them again?"
  carousel: "Riders helping riders find the right group ride or race. A community resource, not a review system for
  Cycle for Change events."). `node scripts/build-review.js` writes `cfc-site/review/index.html`, `thanks/` (where the
  form lands without the script, noindex) and `picks.json` (every listed ride from `live.json`, every 2027 calendar
  event); `review.css` and `review.js` beside them are by hand (bump `V` in the script). The deploy runs it last.
  The headline is "Ride it. / Pass it on." (Ruling 010-B; it was "Ride it. Review it."), the label and title "Group ride
  tips and race reviews"; the approved copy and spec for the page, Riders say and the campaign are
  `research/design/2026-12-13-rider-tips/COPY-DECK.md` (it moves into `design/COPY-DECK.md` when PR #287 merges).
  Dark, the carousel's look: tar, big tight type, numbered steps, no cards, no pills. **The pink in three places only**
  (Cadence's Ruling 010-A): the headline plate, the picked answer (lifted pink with a 3px pink underline, so it reads
  without color) and the send button (the lifted pink with tar type, 9.7:1; hover and press go to plaster; the one
  button on the site the frame's button rules don't decide, set outside the layer at the foot of `review.css`). The
  step numbers and labels are patina. Never "Cycle for Change rides": they are other people's. Its closing block's
  line is "Watch it happen." (`CHROME.pledge({ line })` in build-review.js), the line Ruling 010-A resolved against
  Founder Approval 002-C for this page; the rest of the site keeps its closing line until Robert says otherwise.
  - **Without the page script it still works** (Ruling 010-A: no circular path): both question sets show with a line
    over each (the race set's fields are `e_<key>`), a box asks which ride or race it was (`ride_said`), and the form
    posts to `/api/review`, which answers 303 to `/review/thanks/` or a short page that says what's missing and points
    back to the form. A typed review waits on the dashboard until he pastes the ride's page address and posts it.
  - **The shape**, in `tools/lib/reviews.js`: which ride (`kind` `ride` or `event`, the slug in `ride`), four answers
    by kind (`QUESTIONS`, the only place the wording lives; `TAGS` are the words under a posted one), one optional line
    (links, emails and phone numbers come out). **No name, no place, no email is asked**, and nothing typed in those
    fields is kept. **v 3** (since Ruling 010-B): a group ride's four, the approved wording only: Was the pace as posted?
    (About right / Faster / Slower / Not posted → `right` / `harder` / `easier` / `unposted`), Did the group regroup?,
    Good for a first group ride? (Yes / Maybe / Not really → `first`), How big was the group? (Under 10 / 10–25 / 26–50 /
    51+ → `size`: `under10` … `51plus`); the line is "One tip for the next rider". The welcome and go-back questions are
    gone for group rides, not kept privately. A race or event keeps the four Ruling 010-A approved: was the course as
    described, was the event well organized (the key is still `run`), did you feel welcome, would you do it again; it
    shows as a race review, never mixed with tips. **v 2** (the first evening's form) is read back with `QUESTIONS_V2`
    and never counted. `RV.anon()`, `isEvent()`, `isTip()` are the one test for each.
  - **Where it shows:** a group ride's posted review on its ride page and in "From riders" on `/review/`; a race's on
    `/review/` only, until event pages carry reviews. The hourly publish checks a slug against the repo's own lists
    (`tools/lib/review-targets.js`). **Signed and anonymous say which they are** (Ruling 010-A): an old-form review (v 1)
    shows the first name and "Signed · <month>", a new one "A rider" and "Anonymous · <month>", and a list with a signed
    one carries the line "Signed reviews came in before Dec 13, 2026, when the form asked for a first name. Tips and
    reviews since then are anonymous." (`SIGNED_NOTE` in build-rides.js and build-review.js).
  - **The one form** (Dec 13, 2026): a ride page's "Pass on a tip" opens `/review/?ride=<slug>`, and the
    check-in's "How was it?" step (`cfc-site/ride/`, `ride.js` v6) asks the same four group-ride questions as chips and
    sends to `/api/review`, no name. `tools/test/review-page.test.js` keeps the check-in's words equal to `QUESTIONS.ride`.
  - `?ride=<slug>` / `?race=<slug>` arrives with it picked (a QR at a ride; the general QR is
    `https://cycleforchange.org/review/?utm_source=qr`). `/privacy/#review` says what the form asks and where it goes;
    keep the two in step. Tests: `tools/test/reviews.test.js` (v 2 cases), `tools/test/review-page.test.js` and
    `tools/test/review-queue.test.js`.
- **How we ride** (Oct 31, 2026; Robert: "put the Fruit Loop on that page and the other on the ride pages"): the
  group-ride etiquette film, nine things (question, the answer on the plate, one line on why; the flat rule is "Two stay
  with you", his Oct 30 call; no "3 of 9" on any chapter, Robert, Oct 31: so each one can be shared on its own).
  `film/how-we-ride-3.*` (720×1280, 1:15, silent H.264 + jpg/webp/avif poster), drawn in
  code from one clock and rendered frame by frame. **Nov 11, 2026: the source is in the repo**, `tools/how-we-ride/`
  (`film.html`, the page that draws it; `python3 tools/how-we-ride/render.py --n N` shoots and encodes it; `-3` is the cut
  with the mark: each answer on the pink plate in plaster type, 2.5° off square, the riders and labels in the pink
  family, the end on cycle for + change. A frame is the same whichever frame was drawn before it, so the workers'
  seams don't show. The "speed + slices" reel for Instagram is a separate cut; it was redone with the mark the same
  day, and its source and render are in the claude.ai project docs).
  `howWeRideBlock()` in build-rides.js puts it on every **listed** ride page after "First time on this ride?", tap to play
  (`data-film-tap`), with one line and "Read the nine instead" → `/rides/about/#how-we-ride`, where the film sits with all
  nine in words (`HOW_STEPS`): one page carries the text, not 1,300 copies. Not on Critical Mass or open streets, and not
  in left-hand-traffic countries (`LEFT_TRAFFIC`: the riders keep right). The Fruit Loop's own row gets How we roll
  instead (`HOW_FILMS.fruitloop`). `/rides/film.js` plays every `[data-film]` on a page (moved out of ride.js so the about
  page and `/fruitloop/` can use it). A recut bumps the file number.

### Routes on ride pages (Oct 9, 2026)
A rider asked TSR on Instagram for "an actual route" because the written directions didn't work on a map, then
for the pace. Every ride page now answers that, or says where the answer lives.
- **With a route:** "This week's route" / "The route" right under the buttons: distance · climbing · pace on the
  flats (mph) · if you come off; the map (OSM tiles, tinted quiet, the line in rose); a climb chart you drag along
  (or arrow keys) that moves a dot on the map; the host's turns (tap one → the map zooms there); "Download the GPX";
  "Directions to the start" (the route's own first point). `/rides/route.js` loads only on those pages.
- **Without one (every ride today):** a short "The route" block: where the host posts routes (Ride with GPS,
  Komoot, the Strava club — `RT.whereRoutesLive`) or "Nobody has sent us this ride's route yet", and the form.
- **Where routes come from:** only the people who run the ride, or Robert's own ride file with their OK. Never
  Strava's API (§8, §10), never a route we drew. "Send us the route" (Netlify form `ride-route`, a file upload,
  on every listed ride page) → **the private inbox** Robert reads on `/dashboard/` → Content approval → Routes (Dec 13,
  2026; form privacy Phase 2; until then an issue labelled `route` was planned and never ran). The page sends the words
  to `/api/inbox` once Netlify takes the form, `submission-created.js` takes the same entry from the form, both on the
  page's random `route_id`; `tools/routes-pull.js` is the hourly backstop. The inbox holds the ride, the sender's name
  and role, the file's name and size, a link only to a route site, pace, drop, regroup and weekly: never the email,
  the file or a link to it (they stay in Netlify → Forms → ride-route). Rules in `netlify/functions/lib/inbox.js`
  (store `routes`; previews `routes-preview`); tests `tools/test/inbox.test.js`. Robert taps Done or Drop it; to put
  one up he tells Claude "put up the route for <ride>".
- **Putting one up:** save the file as `data/routes/<slug>/<posted>.gpx`; add the entry to `data/ride-routes.json`
  (`gpx, posted, from, by, for_date, pace_mph, drop, regroup, cues, note` — rules in `tools/lib/routes.js`);
  `python3 tools/route-build.py <slug>` (Pillow + network: OSM tiles one ride at a time, opentopodata heights when
  the GPX has none) writes `cfc-site/rides/routes/<slug>/` (route JSON, map JPG, the GPX); then
  `node tools/build-rides.js`. The deploy only reads what's committed. `routes/` survives the rides build's wipe.
- Weekly routes (TSR): `for_date` = the ride's date. After it passes the page says "The route from Sat, Oct 10.
  Routes change every week; this week's isn't in yet." Turns (`cues`) only in the host's words, with miles.
- Pins: 485 of 1,423 rides have only a city-level pin (`geo_precision: "city"`). Route pages use the route's
  first point for directions. A city pin is not a start: a Nearby row says neither "same start" nor a distance when
  either ride has one (Dec 13, 2026; `nearText()` in build-rides.js, lesson L15 in `scripts/check-pages.py`). Oct 9 fixed the three Gainey Village rides (pin was 0.6 mi south, by Hash Kitchen)
  and Yuma's Foothills ride, through `rides-apply.js` with `checked_on` = their old `verified_on` (a pin fix
  isn't a re-check). Batch: `research/rides/upkeep/2026-10-09-start-pins.json`. Oct 19 (Tier A batch 1, #190):
  24 more pins, 940 → 964; the part reports list what a person could check by hand. Learned: a `changed` entry flips a
  `seasonal-break` / `paused` ride back to `active` (rides-apply.js), so a pin on a ride that's off for the season waits
  for its spring re-check or a pin-only path in the tool; a start that moves every week or month stays at the city pin;
  Google Calendar embeds need the decoded `c_…@group.calendar.google.com` id for the public .ics (the base64 `src` 404s);
  parallel verifiers each need their own scratch subfolder.

### UI rules that still hold
- **Step down, don't scroll.** Every page asks one question with a few big picks: `/find-a-ride/`
  asks what kind; `/rides/` asks where (the tap-a-state map, Every state, Outside the US, six
  cities); a state → cities, who's riding, other towns; a city → two picks, then doors, then
  "All N rides, with filters" (`/<place>/all/`, the only page with the full filter panel).
- `LIST_MAX = 12` rows on a place page before a pick (tested). A door with one ride goes straight to
  it; a door with none is quiet.
- Explaining text goes under a fold (`fold()` → `<details class="gr-fold">`), crawled but one tap
  away. `/rides/about/` is the explaining page; `/rides/add/` is the form.
- **The list-page paragraph** (Oct 26, 2026; growth plan Phase 4 "b"): every hub, facet, day, state, country, "all"
  and other-towns page carries "About these N rides" — one fold, one paragraph written from that page's rides by
  `tools/lib/list-lede.js` (`aboutList()` in build-rides.js): the days and the big one, the earliest and latest start,
  weekday evenings, no-drop and beginners, who else they're made for, the bikes, how often, the checked window. A
  sentence only when the rides back it; numerals, never a sentence that opens on one; no clock, so the same rides write
  the same words. `focus` keeps a page from repeating itself (a Saturday page doesn't say Saturday). 907 pages.
  Tests: `tools/test/list-lede.test.js`.
- The row (`card()` in build-rides.js and `hub.js`, kept in step): mark · name · when · town · one
  line (wait · pace · length · checked). Distance from a point only relative to the reader
  ("3 mi away"), never on static pages.
- Search (`CFCFind` in `rides.js`): every word must match; zero results never dead-end. Filter
  tiles show live counts; a tile that would leave nothing is `aria-disabled`.
- Maps: `data/geo/outlines.json` (`tools/geo-outlines.js`) + `data/geo/detail.json`
  (`tools/geo-detail.js`; `npm i --no-save pngjs`, `NODE_USE_ENV_PROXY=1` behind a proxy); phones
  zoom by region (`mapZoom()`, `/rides/map.js`). Route art: `node tools/contour-art.js` on the Mac.
  Some map colors are still the old palette — fix toward After Hours when touched.
- Ride page: When / Starts at / Pace above the buttons; the first-time fold opens on beginner and
  no-drop rides; "First group ride? Start here" links `/rides/about/#first-ride`.
- `/tonight/` reads `live.json`. One Netlify form for every directory: `ride-report` (markup in
  `scripts/blocks.js`, submit script `/events/report.js`).
