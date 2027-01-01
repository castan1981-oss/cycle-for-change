# Cycle for Change — how this repo works (current as of Oct 6, 2026)

Read this before changing anything. It is the voice, brand, safety and build spec for
cycleforchange.org. It replaces the stacked pass notes that used to live here (they described
retired skins and the retired pledge); `git log -- CLAUDE.md` has them if you need history.
Where an older doc, comment or agent file disagrees with this one, this one wins.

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
- **Ride with me = the next ride Robert is doing** (Pass 36). **Oct 25, 2026: the one list is the calendar.**
  `RIDING` in `scripts/chrome.js` reads `data/calendar-2027.json` (`riding: true`, date order, TBA last); `NEXT_RIDES`
  is the confirmed-date rides from it (`until` = last day, Phoenix time) — a projected or TBA date never goes on the
  bar. To add or drop one of his rides: mark it `on_list` in the "2027 Ride Directory" artifact and pull it in
  (`tools/calendar-from-artifact.js`, §5), or flip `riding` in the JSON if the artifact can't wait — the refresh
  overwrites `riding` from the artifact's `on_list`, so the artifact has to agree. `SHORT` and `WHERE` in chrome.js are
  the house phrasings ("Sea Otter Classic", "LA to Ojai and back"); everything else is the calendar's own text.
  **Oct 27, 2026: the Fruit Loop heads the bar's list until its first Friday** (`FRUIT_LOOP` in chrome.js, until 2026-12-11,
  → `/fruitloop/`; Robert wanted it on the homepage's first screen "in case people go to the home page"). It's his own
  ride, not a calendar event, so it never reaches `RIDING`, the homepage's 2027 list or the riding page. After Dec 11 the bar
  rolls on to Tour de Palm Springs.
  **Nov 3, 2026: El Tour de Tucson 2026 (Sat, Nov 21) heads the list until that day** (`EL_TOUR_2026` in chrome.js,
  → `/events/el-tour-de-tucson/`, "102, 62 or 32 miles"; Robert: "add tour de tucson this month to home page"). He rides
  it this month; the Fruit Loop takes the first screen back on Nov 22 by itself. The 2027 edition stays on the calendar
  as before.
  Tour de Palm Springs (Feb 6, 2027) is first because it's first (Robert, Oct 21: his next ride). Each `href` opens
  that ride's row on the riding page, open (`/events/2027/riding/#<slug>`; studio pass 1). The nav button, the menu,
  the closing block, the homepage's first-screen tile (`#heroRide`) and the bar at the foot of every page (`.ridebar`,
  `/ridebar.js`, its last day in `data-until`) all point at the first one still ahead; the script re-picks in the
  browser and rolls on its own. Never on `/resources/` (the 988 bar owns that spot).
  **The homepage lists all of them** (`#year`, "The 2027 rides I'm doing", `yearSection()` in build-home.js): one row
  per ride, date order, the row is the link to its riding-page row; the plate carries the blank only on his orgs' rides
  (Center Ride Out → "the Center", Cycle to Zero → "SFAF"); a projected or TBA date is greyed and says so in the row's
  line; the count under Find a group ride ("13, so far") comes from the same list.
  As of Dec 3, 2026 the list is 12 (Robert took The Mid South off on Dec 1): Tour de Palm Springs (Feb 6), Belgian Waffle Ride
  Arizona (Mar 5–6), Sea Otter Classic (Apr 15–18), Center Ride Out (Apr 23–25), Cycle to Zero (May 21–23), Unbound Gravel
  (Jun 3–6), Seattle to Portland (Jul 10–11), Friends for Life Bike Rally (Toronto to Montréal, Aug 1–6), Cycle for the
  Cause (Sep 24–26), Chino Grinder (Oct 16, projected), El Tour de Tucson (Nov 20, projected), Recovery Ride (TBA).
  The homepage `#ride` section stays written for Center Ride Out (since Oct 15, 2026): it's about where the money goes
  (§5), and Palm Springs isn't one of his three orgs' rides. After Apr 25, 2027: rewrite it for the next org ride and
  rebuild everything.
- **Oct 15, 2026: Cycling 4 one·n·ten (Nov 7) is canceled and off the site** (Robert: "get anything for that ride
  off of the website"). Nothing links to it and it's not on the 2027 calendar, not even the retired list. **`/nov7/` stays** because
  Robert put the link on social media, and it **never announces anything** (Robert, Oct 16: few people signed up,
  they don't need to know): a landing page, "Ride with me in Phoenix" (Robert, Oct 16: "everything above the fold, buttons,
  less verbiage"): the photo, the sign (CYCLE FOR + "me"), four big buttons that all fit a phone's first screen down
  to 375×548 — Find a group ride (ink, → /rides/az/phoenix/), Ride with me in 2027 (→ /events/2027/riding/), Read the
  blog (→ his newest write-up, now TSR's `#robert`), Follow on Instagram — then the friends film cut to 15 s (`/film/friends-2.*`, captions in the picture; on
  `creative/staging` the clean rebuild `friends-3b` with its poster `friends-3b-2`, Rulings 002-D and 002-D.1). No sliding Ride with me bar there. noindex, not in the sitemap. Never 404 or redirect it; never point anything at it; never write "canceled" on it.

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

### Generators — edit the source, run the script, commit both
| Script | Writes |
|---|---|
| `node scripts/build-home.js` | `cfc-site/index.html` (the homepage). Never hand-edit index.html. |
| `node tools/build-rides.js` | everything under `cfc-site/rides/` and `cfc-site/find-a-ride/` (pages, `index.json`, `live.json`, `hubs.json`, `.ics`, maps, sitemap) |
| `node scripts/build-events.js` | `cfc-site/events/<slug>/`, `/events/`, `/towns/…`, `sitemap-events.xml` |
| `node scripts/build-calendar.js` | `cfc-site/events/2027/` (home, months, categories, `riding/`, `all/`, `where.json`), `sitemap-calendar.xml` |
| `scripts/chrome.js` | the shared `<head>`, header + phone menu, tally line, closing block (`CHROME.pledge()` — old name, no-pledge copy, no "10000" numeral), footer (Mile updates → Instagram). Required by every generator. `CSS_V` is the one stylesheet version (below). |
| `python3 scripts/apply-chrome.py` | puts chrome.js onto the hand-written pages (guides, field notes, resources, journal, tonight, nov7, 404) and refreshes their closing block (`section.pledge`, `.fn-why` on resources); the two field-note templates in `templates/field-notes/` get the same chrome (Nov 11, 2026), so a new note never starts from an old header |
| `scripts/photos.js` + `node scripts/apply-photos.js` | the photo registry (src, size, alt, place · month caption, crop, `band` crops, `figure(key, {cls, line, caption})`, `card(key)`); apply-photos rewrites the figures, the pillar heroes, the "From the road" cards and their JSON-LD image baked into hand pages |
| `python3 tools/grade.py --all --only <key>-2` | writes `cfc-site/photos/<key>.jpg` into `cfc-site/img/ph/<key>-2.jpg` **clean** (ungraded since studio pass 1; portraits 1440 tall, landscapes 1600 wide, q76) with `.avif` and `.webp` beside it; `box` crops are plain crops of his file. `--only` keeps live photos from re-encoding. |
| `node scripts/build-brief.js` | `cfc-site/brief/index.html` (wears the chrome; bump `V` when the engine, page script or sheet changes) |
| `python3 tools/print.py` | the Pass 27 screenprint. Not used on the hero since Pass 32; kept for reference. |
| `scripts/towns.js`, `scripts/blocks.js` | the one town lookup + strip; the shared ride-report form and how-it's-built tiles |
| `node scripts/tally.js` | the baked tally on the homepage: reads `/api/strava` (the one place the site may read Strava), keeps `data/tally.json`, and rewrites every `[data-miles]`, the four "last rides" rows and the `#tallyData` JSON that `/home.js` paints first. build-home.js applies the copy; build-rides.js refreshes it live on every deploy. Never type the number. Tests: `tools/test/tally.test.js`. |
| `python3 tools/road-film.py --src …` | the film under the 10,000 in `#road` (`cfc-site/film/road-film-N.*`, from his own footage, car-free; Oct 28, 2026) |
| `python3 tools/hero-film.py` + `python3 tools/hero-contrast.py` | the homepage hero films (`cfc-site/film/hero-*-N.*`, from his own footage, car-free) and the check that the hero's type reads on every frame of them (§3, the editorial homepage) |
| `scripts/mark-2027.js` | the mark (§3): the traced "cycle for" and its plate, as `LINE` / `STACK` / `WORD` / `CYCLE` / `FOR` for pages and `FILE()` for a file of its own. Required by chrome.js, build-home.js and build-about.js. Change the mark here and nowhere else, then regenerate (below) and run `python3 tools/brand-files.py`. |
| `python3 tools/brand-files.py` | the files that carry the mark with no page around them: `cfc-site/favicon.svg`, `favicon-180.png`, `favicon-512.png` and the share card `og-cfc-N.png` (it writes `templates/og/cfc.html` too). A changed card gets a new number (`--n`) and `OG_IMAGE` moves in chrome.js and build-rides.js; a changed icon keeps its name and `ICON_V` in chrome.js goes up. The addresses that used to serve an old card or an old logo are rewritten with the current one (`og-cfc.png`, `og-image.png`; `mark.svg`, `assets/logo.svg`), so a link from last year never shows a retired mark (`tools/test/brand-files.test.js`). |
| `node scripts/build-opinion.js` | the opinion series (§5): `cfc-site/field-notes/<slug>/` for each live piece in `data/opinion/`, the series page `cfc-site/field-notes/opinion/`, its cards on `/field-notes/` and its URLs in `sitemap-pages.xml` (both between marker comments). Runs first on every deploy. `--preview` shows drafts (never commit that), `--check` runs the rules, `--queue` lists what is live, scheduled and in draft. Tests: `tools/test/opinion.test.js`. |
| `node scripts/build-about.js` | `cfc-site/about/index.html` from `data/about.json` (his words; noindex while a section is waiting). Wears the chrome. |
| `python3 tools/how-we-ride/render.py --n N` | How we ride, the film on the ride pages (§6): `cfc-site/film/how-we-ride-N.mp4` and its jpg / webp / avif poster, shot frame by frame from `tools/how-we-ride/film.html` (the mark from mark-2027.js, the font and the asphalt tile from `cfc-site/`). A new cut takes the next number; `HOW_FILMS` in build-rides.js follows and the old files go. Tests: `tools/test/how-we-ride.test.js`. |
| `node scripts/build-signals.js` | `cfc-site/llms.txt` (what the site is, for AI search; counts from the data) and `cfc-site/feed.xml` (RSS of guides, field notes, journal, event and town pages, newest first by the sitemaps' lastmod). build-rides.js runs it last on every build, so the deploy keeps them current. Tests: `tools/test/build-signals.test.js`. |

After a change to `scripts/chrome.js`, regenerate everything that wears it, the same day, in this
order (events and calendar read rides' `live.json`): `node scripts/build-home.js && node scripts/build-about.js && node
tools/build-rides.js && node scripts/build-events.js && node scripts/build-calendar.js && node
scripts/build-brief.js && node scripts/apply-photos.js && python3 scripts/apply-chrome.py`, then
`node --test tools/test/*.test.js && node tools/validate-rides.js`. Never hand-edit one page's chrome.

**One stylesheet version (studio pass 1, Oct 21, 2026).** `CSS_V` in `scripts/chrome.js` goes on every stylesheet link
(`head()` replaces any old `?v=` on a section sheet), on `/chrome.js`, and on `/home.css` and `/home.js` (build-home.js).
Bump it whenever a stylesheet or `/chrome.js` changes and run the regeneration above: the sheets share cascade layers,
so a page must never pair an old `/chrome.css` with new section sheets. `netlify.toml`'s cache headers are untouched.
Check after: no page links a bare `chrome.css"`. (`/ride/` keeps its own `ride.css?v=`; it and `/try/checkin/` are
hand pages with no site chrome, so a change to the mark or the pink is made in them by hand.)

### Committed vs built on deploy
- Committed: source, data and every generator's output (homepage, events, towns, calendar, and the
  rides pages as of your commit). Netlify reruns `tools/build-rides.js`, `scripts/build-events.js` and
  `scripts/build-calendar.js` on every deploy, so ride pages, event pages, "next ride" dates and freshness
  hiding are computed at deploy time; a daily workflow forces a deploy. Commit the rides rebuild with a data change so the diff can be reviewed.

### Styles and behaviour
- Inner pages load `/chrome.css` (tokens, type, buttons, nav, closing block, footer, `.ph`
  figure), then their section sheet (`styles.css` with its `.fn-*`/`.res-*`/`.jr-*` classes,
  `events.css`, `calendar.css`, `rides.css`, `tonight.css`). The homepage loads `/home.css` +
  `/home.js`. Share image: `/og-cfc.png`.
- `/chrome.js` paints the tally into `[data-cur]` from `/api/strava`; a failed feed leaves "—",
  never 0. Nothing else carries `data-cur` (the Ride with me bar's date is `data-until`). The tally line under the
  header is a link to the live count (`/#road`); it has no dot.
- **Cascade layers (studio pass 1).** `/chrome.css` opens with `@layer base, section;`. The generic base (tokens, type,
  `.btn`, `.link`, `.field`, `.ph`, `.pledge`, the one token block, the element type rules, the reduced-motion guard)
  is `@layer base`; every section sheet is wrapped in `@layer section{…}`; the frame (nav, menu, tally line, footer,
  ridebar, `.theme-dark`) and the system rules (focus, button, link, pick, field, door, row, fold, fact grid, the
  closing field) are unlayered at the end of `/chrome.css`, so no section sheet can undo them. `/home.css` and
  `/nov7/nov7.css` are not layered. A new rule in a section sheet goes inside its `@layer section`, at the end.

### Local preview
- Serve `cfc-site/` with an **in-process** `http.server` started from the same Python script that
  drives Playwright (a backgrounded `python3 -m http.server &` dies between tool calls). Check 390px
  first, then 820, 1024, 1440.
- Headless Chromium can't decode H.264. To test the films, make VP9 copies in a scratch folder and
  serve those; never commit them.
- After a picture changes, bump the file number (`sign-print-4.jpg` → `-5`). Safari and phones cache
  images hard.

### Shipping
- Branch + PR, never push to main. List open PRs first (`gh api repos/castan1981-oss/cycle-for-change/pulls`);
  from the container GraphQL is blocked, so create/merge with `gh api …/pulls` and
  `gh api -X PUT …/pulls/N/merge`. Public-page PRs carry a Search Lab line (§7).
- **Verify before "done"** (Dec 31, 2026): run the `verify` skill (`.claude/skills/verify/SKILL.md`) before a PR is
  opened or updated and again on its deploy preview, and put its report in the PR. It runs the checks this file already
  names, in one order, plus `python3 scripts/page-weight.py` (first-screen bytes per page against
  `loops/weight-baseline.json`, which may only go down). Not wired into CI: it never blocks a Build loop batch.

## 3. Brand and design — the mark, After Hours, Overpass

**Creative Directive 002 (Dec 13, 2026): a creative specification is being written.** `design/CREATIVE-SPEC.md` (draft)
will win over every aesthetic rule in this section once Robert approves it; until then this section stands. It never
overrides safety, privacy, Strava, the never-list, people in pictures or the accessibility floor. The design source is
`design/tokens.json`; the components as they render today are on `/try/components/` (`node scripts/build-components.js`,
noindex; rebuild it after a chrome change). **The creative lock** (`node scripts/creative-lock.js`, on every PR by
`.github/workflows/creative-lock.yml`) fails a change that adds a removed or retired color, font or token, Google Fonts,
decorative monospace, capital labels outside buttons, grain, or a line kept out of copy; today's counts are in
`design/lock-baseline.json` and may only go down (`--update` after they do). No independent redesign: creative work waits
for the Creative Director's approved master compositions, built on `creative/staging`, merged by Robert. **Creative Ruling
002-A (Dec 13, 2026)** approved that foundation and settled the first decisions; they are in the specification's
"Rulings" section (the proposed homepage copy, no "three organizations" until the third is confirmed, `oct12-gravel-2` out
of documentary photography, three graded video templates archived, #283 and the other open previews held). **Founder
Approval 002-C** (Robert, the same day): Build-loop merges paused; "Watch it happen." is the shared closing statement;
"Recovery and the bike changed my life." stands alone on homepage screen 2; "Learning to race." heads screen 5. The
approved copy is `design/COPY-DECK.md`. **Creative Ruling 002-D** (the same day): website background and editorial films stay
clean, with no embedded headline, caption, decorative type, logo, watermark, animated overlay, filter or effect. A
failing film is rebuilt from its camera original (`tools/clean-film.py`), never by AI removal, a blur or a crop around
the words; until the original comes it stays as it is. The audit and what's waiting is `design/FILM-AUDIT.md`; the
failing films are `film_standard` in `design/tokens.json`, and the lock fails a page that adds one. **Creative Ruling 002-E** (the same
day): failing films are off the next staging composition (production untouched); the drawn films are an illustrative
review category (`film_graphic`); a split-screen shot is prepared as two full-frame candidates
(`tools/clean-film.py candidates`); Robert's library is inventoried read only (`design/INTAKE.md`,
`tools/media-intake.py`), and the inventory never goes in git. The Creative Director selects the media; Claude doesn't.
**Creative Ruling 002-D.1** (the same day): the clean canal cut `friends-3b` is selected (staging only, `/nov7/`), `friends-3a`
is archived off the repo and never published (`excluded_media`), and the film standard is permanent: camera originals over
social exports, natural HDR-to-SDR, no AI, no added type, grade, transition or reframing, posters that stand alone as
photographs; typography belongs to the page, not the footage. The method is `design/FILM-RECOVERY.md` (`tools/film-find.py`
finds a film's clips in his Photos library, read only; `tools/clean-film.py` rebuilds and encodes).

**Creative Directive 011, preliminary ruling** (Cadence, Dec 13, 2026): a sitewide graphic language drawn from verified
data, starting with five slots: R1 (ride page identity), R3 (week rhythm), R4 (pace and drop policy), R2 (ride share
card) and H1 (hub identity and share card). The audit and placement map is `design/SITEWIDE-VISUAL-INVENTORY.md`.
`scripts/graphics.js` is the system's data layer and rules: `rideFacts()` / `hubFacts()` hand a drawing only the
record's own fields (a missing one is null and named), `lint()` holds the build rules (approved tokens only, the page's
Overpass, no texture, named or hidden for screen readers, sized, no script, no loop, inside the ride page's 15 KB), and
`render()` is the one way a drawing reaches a page. **`RENDERERS` is empty and no generator calls it**: Claude does not
set a composition; a renderer is written only from Cadence's approved master at 390, 768 and 1440. The workbench is
`/try/components/#d011` (`node scripts/build-components.js`): each slot empty at its real width, with the facts real
rides would hand it. Existing tokens only; the mark sprite, the route engine and the terrain generators stay; How we
ride is the base for educational animation and the Fruit Loop keeps its chalk. Unused and failing film exports live in
`archive/film/` (not published; its README lists them and what still waits). The homepage, the private tools and
production are untouched, and `/nov7/` is not retired until Robert says. Tests: `tools/test/graphics.test.js`.

The identity was frozen until Dec 1, 2027 (Oct 18, 2026). Robert has opened it twice himself: the homepage direction
(Oct 26, below) and the mark and its pink (Nov 8–11, 2026, next). The freeze still holds for everyone else: a design
pass brings no new mark, palette or typeface. What he changed is written here; everything else stands.

### The mark (Nov 8, 2026; on every page since Nov 11)
- **cycle for**, lowercase, a rounded stencil, then **a pink plate: the blank**. Robert, Nov 8, 2026, on the ASSOS CORE
  kit proof (Nov 4): "the new logo is that lettering". The letters and the plate are traced from that proof: filled SVG
  paths in `scripts/mark-2027.js` (`#cfCycle`, `#cfFor`, `#cfPlate`), never a font, never redrawn. A plain plate, no
  rivets ("I don't like the rivet look").
- **The plate is the pink, #C2557F** (`--plate`). The proof's Pantone 7419 C (#B04A5B) read red on his phone (Nov 9: "Can
  we move to the more pink than red"; Nov 10: "Use the pink not the red going forward"; Nov 11, shown the homepage with
  it: "Yes!"). One pink on a light ground or a dark one; the letters take the ground's ink (bruise on light, plaster on
  dark).
- **One drawing, five cuts** (`mark-2027.js`): `LINE` (the logo: one line with the plate), `STACK` (cycle / for + the plate,
  for a square space), `WORD` (the words alone, for a sign whose plate is type), `CYCLE` and `FOR` (the two rows, for a
  stacked sign whose plate is type), and `FILE()` (a file of its own: the favicon, the share card). The paths sit once a
  page, in the header's mark (`CHROME.MARK`); every other copy is `<use>`. `/ride/` and `/try/checkin/` have no site
  header and carry their own copy. `cfc-site/brief/bw.js` draws the mark on a canvas from its own copy of the paths;
  `tools/test/brief-bw.test.js` keeps that copy identical.
- **A plate that carries a word** is HTML after the words: the pink, plaster type in Overpass 900, a 0.07em corner, set
  2.5° off square (`transform-origin:0 100%`), lifted 0.15 of the mark's height so it sits where the mark's own plate
  sits; it is as tall as that plate when its type is 0.58 of the mark's height. Plaster on the pink is 3.67:1, so a word
  on a `--plate` plate is **19px bold or bigger**; a plate with smaller type (the Ride with me date, the 2027 rows) is
  `--creosote`, the pink a step down (4.7:1).
- The mark only ever spells cycle for. The header: `LINE`, 30px tall (28 under 900, 21 under 360 so the bar fits a
  320px phone). The footer: cycle / for with "change" on the plate. The homepage's signs, `/about/`'s, `/cyclefor/`'s,
  `/nov7/`'s and `/ride/`'s: the words and a type plate (`/cyclefor/`'s plate sits under the words, because its word
  turns). The icons and the share card: `python3 tools/brand-files.py`.
- **Retired:** the Lane Paint stencil (the caps CYCLE FOR drawn as road-stencil strokes with a rose bar, `#lpC` …; Oct 5
  to Nov 11, 2026), its worn filters, and the bar that was smeared rose on light and powder rose on dark. The wheel
  and "10000" are not marks; the kit's mark is 10K. The wheel's old address (`/mark.svg`) and the three strokes'
  (`/assets/logo.svg`) serve the icon since Nov 11, 2026 (`tools/brand-files.py`): nothing links to them, and an old
  link must never show a retired mark.
- **Moved the same day** (Robert, Nov 11, 2026, after "Yes!": "Let's merge it. update anything that would be part of
  visibility … Just anything on the website"): the two things on the site that had the old logo baked into their
  pixels. The How we ride film is `how-we-ride-3` (§6: the answers on the pink plate, the end on cycle for + change);
  the `#today` photo is `oct12-gravel-2` (§5). The field-note templates wear the current chrome. Posts already on
  Instagram and Facebook stay as they are (he is archiving most of them).
  The print and social kit moved too (§5): `tools/cfc-kit/` draws the mark from `mark-2027.js`, and the "CFC Phone
  Kit" artifact was republished with every piece redone.
  The weekly carousel tool (`tools/week-kit/make.py`) draws the mark and the pink family too, and its look is the
  poster since the same day (§5).
- **Redone for posting the same day** (Robert, asked which old pieces to redo: "Can you just do it for me"): the How we
  ride reel for Instagram (speed + slices) with its five clips and cover, and the Oct 29 end card (cycle for change on
  the lane, Who do you cycle for?, 10,000). The files went to Robert in chat and their sources are in the claude.ai
  project docs; social cuts never go in git (§10).
- **Not moved yet** (each is its own pass): `templates/og/nov7.html` (unused); `kit-handoff/KIT-LOCK.md` (§9 still says
  the stencil family); the Nov 6 cover end cards and the other reels made before Nov 8 (their sources were session
  scratch built on Robert's own clips; the posted ones stay as they are).

### After Hours palette (token names are old; values are new — keep the names, every page uses them)
`--bone` concrete #E1DFDB · `--bone-2` #D7D5D0 · `--paper` plaster #EFEDEA · `--dust` patina
#A9BDB8 (`--dust-deep` #687F7C for hairlines that must be seen, 3.2:1 on concrete) · `--plate` the pink #C2557F, the
mark's plate · `--creosote` the pink a step down #B1406C, the accent · `--creosote-ink` #983359, small pink text on
light (4.5:1) · `--creosote-lift` and `--volt` the lifted pink #E3ABC0, pink on dark · `--mute` gunmetal #4A4E55 ·
`--pool` drained pool #2C4F55 (footer) · `--asphalt` bruise #1C1A22 · `--tar` #141218.

**Nov 11, 2026: the rose family is the mark's pink** (Robert, Nov 10: "Use the pink not the red going forward"). The same
three tokens do the same three jobs, moved from rose (hue 351°) to the plate's pink (hue 337°), each at the luminance the
rose it replaces had, so every contrast that passed still passes: smeared rose #A84C58 → #B1406C, rose ink #8F3E4A →
#983359, powder rose #D9B1AA → #E3ABC0. "Smeared rose" and "powder rose" are retired as colors; where this file still
says rose, read the pink. Hand pages with their own tokens (`/ride/`, `/try/checkin/`) and the few scripts that write a
color (`brief/card.js`, `brief/bw.js`, `tonight/tonight.js`, `img/home/dash-rose-2.svg`) carry the same values.

The pink means the blank and wet paint. Buttons and links are plaster/ink, not pink — **no pink on any hover or press**
(studio pass 1). Small rose text uses `--creosote-ink`. "Creosote", "volt" and "bone" are only token names now — never
colors, never words in copy or briefs.

**The one token block** (studio pass 1, end of `@layer base` in `/chrome.css`; mirrored at the end of `/home.css` without
`--sec` / `--band`): space `--s1…--s7` (8, 16, 24, 40, 64, 104, 168) and `--top --gap --sec --band --col-gap`; the fluid
type scale `--fs-small --fs-label --fs-body --fs-intro --fs-lede --fs-h4 --fs-h3 --fs-h2 --fs-display --fs-h1` and
`--measure` (30em); `--line-s` (the seen hairline, `--dust-deep`: folds, fields, picks); `--ring` (the focus ring: asphalt,
plaster inside the dark rooms — the closing block, footer, ridebar, help bar, the 988 door, `.theme-dark`); `--btn-h`
48 / `--btn-h-sm` 44; `--label` (13px / 700); motion `--t-color` 120ms, `--t-move` 200ms, `--t-open` 320ms, one
`--ease`. It never redeclares `--line`, `--line-d` or `--pad` (`/tonight/` re-points `--line`). Under reduced motion
the durations are 0 and one guard in `@layer base` stops every transition and animation.

### Type
- **Overpass only**, self-hosted from `cfc-site/fonts/` (OFL). Never load it from Google Fonts:
  Google's build treats the middot as a combining mark ("one·n·ten" renders "onenten").
  `overpass-latin.woff2` has that glyph reclassified (fontTools: GDEF class 3 → 1, dropped from the
  mark-to-base lookup); `overpass-latin-ext.woff2` is Google's file as served. The `@font-face`
  rules sit at the top of `/chrome.css` and `/home.css`; `CHROME.FONTS` is one preload.
  `--display`, `--body` and `--mono` all point at Overpass.
- Labels, eyebrows, kickers: **sentence case**, 13px / 700, gunmetal. Nothing under 12px.
- Text links: `.link`, 15px / 700, hairline underline. Its arrow is the link's affordance; no
  other arrows or chevrons as decoration.
- **Buttons alone keep caps** (a road sign): 13px / 800 / .04em. `.btn`, `.btn--bone`, `.btn--ink`,
  `.btn--ghost`, `.btn--sm`. One primary button per screen.

### Graphics
- **The mark family** — `cfc-site/rides/marks.svg`: a symbol sprite on a 24 grid, one 1.7 stroke,
  round caps, `currentColor`, `.mk` base class. Pick a mark by meaning, never to decorate. Add new
  marks to the sprite (homepage ones are inlined in build-home.js as `#mkPhx`, `#mkOjai`, `#mkSF`,
  `#mkRide`, `#mkWrite`, `#mkOrgs`, and the finder's `#mkGroup` / `#mkFinish`, also in the sprite as
  `m-group` / `m-finish`).
- Graphics are **drawn clean — never painted, worn or grained.** Nothing on the site wears a filter (the stencil's worn
  edges went with the stencil, Nov 11, 2026).
- Square corners, hairlines, no shadows, no pills, no gradient washes or grain over photos.
- **Photos have a clean edge** (studio pass 1, Oct 21, 2026; Robert: a feathered photo "looks unfinished"). Edge to
  edge on phones, on the grid on desktop (`.ph` + `--wide` 2:1 band, `--frame` 3:2, `--tall` / a lone portrait 4:5 on
  five of twelve columns). **No mask, no fade, no wash, no frame, no grade** — anywhere, the homepage hero's inner edge
  and `#today` included. Nothing laid over a picture except the homepage hero's measured flat scrim. The place · month
  caption sits under the photo on its left edge, 13px / 700 gunmetal. A wide band uses its own art-directed crops
  (`band` in `scripts/photos.js`), never `object-fit` guesses.

### Banned look
- Serif italic accents; small mono caps with middots; tracked caps labels; Claude's default three
  fonts.
- Retired forever: Outfit, Space Mono, Space Grotesk, Fraunces, JetBrains Mono, Anton; creosote
  green / volt yellow / old bone as colors; plum / cream / acid yellow; the `///` mark; the wheel;
  "10000" as a mark; the caps CYCLE FOR stencil and its rose bar; smeared rose, powder rose and Pantone 7419 C on a
  screen (they read red; the pink is #C2557F).

### Accessibility floor (check at the end of every design pass)
390px first. WCAG AA (the accent pink on concrete is 4.13:1 — only large text; small pink text is
`--creosote-ink`; plaster on the plate's pink is 3.67:1 — a word on it is 19px bold or bigger). Tap targets 44px. Visible focus. Labels on every field. A still, not a film, on
phones. Respect reduced motion. 988 + Trevor wherever mental health comes up.

### The Wrenches — the design studio (Oct 21, 2026)
The design studio is **The Wrenches** (Robert's name for it, Oct 21, 2026). Robert: "usability and an image that is
visually easy to navigate and enjoyable to look at … modern and high fashion in the sense that it looks polished."
Eight agents polish the site **inside** this frozen identity: `art-director`, `ux-architect`, `type-layout`, `design-system`,
`photo-editor`, `motion-interaction`, `usability-lab`, `design-critic` (roster in
`.claude/agents/README.md`). The bar — the eleven moves, the ten-line score, the six core tasks —
is `research/design/STUDIO.md`. `/design site | <page> | check <page>` runs a pass; notes go in
`research/design/<date>-<pass>/`. A pass ships only when the critic's cold score rises with no line
dropping, no core task gets slower, and `brand-ambassador` + `access-speed` pass — as one PR Robert
checks on his phone before it merges.
- **Two builders, no shared file.** A pass's brief names who owns which file: one builder owns the stylesheets, the
  other the generators, the photo system, the behaviour JS, the hand pages it names, images, tests and CLAUDE.md. They
  work at the same time, then the markup builder regenerates once (the §2 order) and the CSS builder fits its sheets to
  the rebuilt pages. Nobody hand-edits generated output. Nobody stashes, resets or `add -A`s in a shared checkout.
- **Rulings the studio keeps** (pass 1): one primary per screen; inner pages' header Ride with me is a line at ≥900 that
  fills on hover (the homepage header is its own); one fold marker (right edge, "+" then "−", never rotating); crumbs
  look like links (13px / 700, a patina hairline; the current page gunmetal); the tally line is `--fs-small`.
- **One ending.** Every inner page ends on the closing block (`CHROME.pledge()`, two actions: Ride with me and Find a
  group ride) as a full-width bruise field, with the footer flush under it in **drained pool** — on every page, the
  homepage included. Nothing in `<main>` comes after the closing block (apply-chrome.py moves a hand page's back link and
  notes above it). Resources pages close on `.fn-why` instead, as before.
- **One nav list.** Header: Find a ride · 2027 calendar · Towns · Guides · Resources (Guides replaced Field notes, which
  stays in the footer and on `/guides/`). The phone menu uses the same names. `/chrome.js` lights Guides on `/guides/`,
  `/field-notes/` and `/journal/`, Find a ride on `/brief/`, in the nav and the phone menu. 988 is tap-to-call in the
  menu and the footer. The footer's Ride column has Brief a ride (Events left it).
- **Copy is never invented by the studio.** Cutting repeated words is fine; every label it uses already exists on the
  site. A desk that wants one of Robert's rules changed writes it under "For Robert" in its brief.

### The editorial homepage (Oct 26, 2026)
Robert and Cadence (the art director he brought in) approved a new homepage direction on Oct 26, 2026, and Robert lifted
the freeze above for it ("Everything is to go you have my permission"): "a blend of MAAP's fashion-editorial energy and
ASSOS's precision, but original to Cycle for Change. Softer/feminine, premium and expressive." The brief is
`research/design/2026-10-26-editorial-home/` (with the Wrenches' and the desks' reviews). What it changes, on the
homepage only; every other rule in this section still holds there and everywhere else:
- **The first screen is his film, full screen** (`100svh`): `cfc-site/film/hero-phone-8.*` (608×1080, one full frame:
  the rail-yard take alone, uncut, 4.5 s, his face in the top quarter; phones and portrait screens) and
  `hero-wide-9.*` (1620×960, 88 frames: the wide left panel the words sit in, cut on its own clock — the red-rock road
  cropped to its lower part (a static region, rows 580–1493 of the clip, so the ridge and the roadside gate pillar sit
  higher as the camera tilts up; not a tracked crop), then the tunnel cropped low to the bike and his legs, then half a
  second of the wheel on the road, with a strip of grass verge and kerb at the top left (the palms shot's last 15
  frames, out 73–87; the shot's first 1.3 s is gone) — and the
  tall right panel, the rail-yard take uncut (its frames 54–141), so one face on the screen at a time; the gutter at 70%
  so no nav link sits on it; landscape ≥760px; every cut on a frame), cut by `python3 tools/hero-film.py --rail … --hit …`
  (`--n` numbers the phone film, `--wide-n` the wide one: they carry their own numbers, bump the one that was recut) from
  the clean clips Robert sent on Oct 27, 2026 after "the video needs to be changed" (v1–v8 used road-film-2; the v1
  three-band cut put seams through the type), car-free, only him recognisable. **It plays on phones too** (this replaces
  "a still, not a film, on phones" for the hero): muted, inline, looped, after load, never under reduced motion, Save-Data
  or a 2G/3G connection, paused off screen, with a Pause button always there (WCAG 2.2.2). The poster is the film's first
  frame and the page's LCP. Over it: the mark (the lowercase cycle for and its plate since Nov 8, 2026; it was the stencil), **one caption, "10,000
  miles. One year. All on the bike."** (`.hero-cap`, 700, small and quiet; Robert and Cadence, Oct 27, 2026: the two
  paragraphs came off so the footage carries the screen; each phrase is a no-wrap span so a phone breaks between them), one primary (Ride with me, `#heroRide`, the date on a rose plate) and two quiet links, "Find a group ride" (the
  approved direction) and, when there is a write-up, "Read the last ride" (Cadence's must, Oct 27, 2026: `NOTE.href` in
  build-home.js, his newest write-up, never the riding page; omitted when there is none). "Read the last ride" stays in
  `#road` too. **Oct 30, 2026: a third quiet link, "Give to my Center Ride Out"** (Robert: his Instagram bio sends people to
  the homepage, "I would rather they go to cycle for change and then click this link to go to the LGBT center"): his own
  fundraiser page on the Center's site (`CRO_GIVE` in build-home.js), also `#ride`'s primary ("Give to my ride"), the
  Center's "Give to the Center" in `#orgs`, and the first button in the Center Ride Out row on the riding page (`GIVE` in
  build-calendar.js). `hero-contrast.py` passes with it (links 7.8:1 and up). It comes off with the `#ride` rewrite after Apr 25, 2027. The scrim rides with the words, not the screen (`.hero-in::before`): it eases in over the 200px
  above the stencil, .6 at its top, .72 at the foot — measured against every frame of both films at nine screen sizes
  (3:1 for the stencil, 4.5:1 for the caption and the links): `python3 tools/hero-contrast.py` after any
  recut or change to the hero's type or scrim (exits 1 on a fail). Over the film the header is the site's solid bar on
  tar with a hairline, carrying only the menu (the nav links at ≥900); the mark and the header's Ride with me come back
  once the film has scrolled under it (the hero carries both, so nothing is said twice).
- **Two textures, small:** a fine asphalt aggregate (`img/home/asphalt-2.webp`, a 2x tile, opacity .24) on the two dark
  rooms only (`#road` and `#sign`), never on a photo; one lane dash at the head of each of the strip's three numbers
  only (`img/home/dash-rose-2.svg`, a drawn shape, no filter; -2 is the pink, Nov 11, 2026) — pink as wet paint, lined up with what it marks. The
  sign's dash is off (Oct 27, 2026: the blank is its plate; `dash-powder-2.svg` is unused).
  `python3 tools/home-art.py` draws them. Torn-paper captions and a drawn bicycle were in the approved direction and were
  cut in review (they read as decoration and no drawing was good enough); captions are plain place · month lines.
- **Rose on the homepage** is the blank, the plates, the lane paint and the log strokes. Nothing else.
- **The 2027 rides get a map** (≥760px; `tools/home-map.js` → `data/geo/home-2027.json` → `img/home/map-2027.svg`): a
  numbered square per ride at its start town (24px ink with a plaster numeral; a plaster square with a dashed patina
  edge when the date is projected or TBA; no radius, no shadow), the list's numbers in the same style, a small square
  for Phoenix, nothing drawn between (never a route we drew), numbers as HTML; the whole lower 48 with a margin, no Canada fill (any box cuts it with a straight edge). Rows are
  outlined date blocks (dashed when projected/TBA); from 1024 the map takes eight columns with the key and the dates note
  beside it, and the list runs in two columns under both.
- **One opener size** for the big section heads (`.story-h .year-h .orgs-h .find-h`, 800), 900 kept for the 10,000, the
  plates and the date numerals. Section labels on a hairline (`.rule`) only where the site already had the label.
- **The orgs sit on patina** (the soft room), with the 988 / Trevor line in the section.
- **Said once:** the 10,000 is the big plaster numeral in `#road`; the training count lives in the strip under the hero
  (`[data-miles]`); the page ends on its own sign, so the footer's sign is hidden on the homepage (and on `/about/`).
- The old road reel is gone from the homepage (the hero carries the footage); "Read the last ride" and the log stay in
  `#road`. **Oct 28, 2026: `#road` gets a film again** (Robert, sending his drone reel: "This another video that could go
  below the fold"): `film/road-film-3.*` (1440×810, 8 s, silent; `python3 tools/road-film.py --src …`, three of the reel's
  shots, what was left out and why in the tool's header), a 16:9 band between "miles in 2027, all on the bike." and the
  log, edge to edge on phones, with today's player (`smallFilm()` in /home.js: a still on phones until the disc is tapped,
  playing on a wide screen while it's on screen, never under reduced motion, Save-Data or a slow connection; the disc,
  `.today-play.road-play`, always there). The homepage loads `/chrome.css` then `/home.css` (the page in `@layer section`, the frame's homepage states
  unlayered at its foot), so its header, footer and bar are the site's own rules. The mark's paths live in the header's
  copy and every other copy on the page is a `<use>` of them; they are plain fills (no clip), so they draw while the
  header is hidden over the film.
- **His sentence is the story's standfirst** (Oct 27, 2026, off the hero): "I'd like to say I ride for everyone else. I ride
  because it changed me." (`.story-say`, `--fs-h3` 800) under "It always says cycling."; on phones head, sentence, portrait,
  lede; from 1024 it sits across from the head on columns 7–12 with the portrait under it (both boxes `display:contents`).
- Pass 37's phone rules below are kept where they still apply (say it once; the first screen's "who" is now his face in the
  film, with his name in the `<title>` and the meta description, not "I'm Robert"); the sign's question now lives in `#sign` at the foot of the page at every width.
- **Cadence's final notes (Oct 27, 2026; `research/design/2026-10-27-cadence-final/`):** the sections run hero · strip ·
  `#why` · `#road` · `#today` · `#orgs` · `#year` · `#ride` · `#find` · `#read` · `#sign` (markup order in build-home.js,
  no CSS `order`: the rooms alternate concrete / tar / concrete / patina / concrete / plaster, and the 988 line comes up
  sooner; `ORGS_S` and `RIDE_S` are two constants so the 2027 rides sit between them). The hero carries the second quiet
  link, Read the last ride (above). How this works is a ledger of three rows (no marks, no numerals). `#today` has **one
  film control**: the disc at the frame's bottom-left (`.today-play`, the site's film control, both glyphs inside it, the
  figure's `data-playing` picks one, the label says what it does next); the Play · 0:03 line under the film is gone; the film is a sibling of the photo (`.today-lead`, `.today-say`,
  `.today-film`, `.today-ph` on one grid, in that DOM order so the disc follows the ask link) with its own place · month
  caption from `today.json`'s `film.where`. On phones the film sits beside his line and the photo runs full bleed under
  both; from 1024 the film shares the line's column and the photo's foot. Save-Data or a slow connection keeps both
  films still until their control asks. The three plates under
  "It always says cycling" are cut (the sign already changes in `#today` and at the foot). The `#ride` facts are chrome's
  `.facts` grid; the find field carries `#mkSearch`. **The Ride with me bar is hidden at ≥900 on the homepage** (the
  header's Ride with me carries it there; phones keep the bar): the one exception to §1's "every page".

### The homepage on a phone (Pass 37, Oct 6, 2026)
Someone Robert trusts found the phone homepage "overwhelming and hard to figure out what it was all about"
(desktop "much better"). The rules that came out of it, all under 760px (tablets and desktop unchanged):
- **The first screen says what before it asks anything:** the sign, then the caption ("10,000 miles. One year. All on the
  bike." since Oct 27, 2026; it said "I'm Robert. In 2027 I ride 10,000 miles, all on the bike." and his line before),
  then the Ride with me tile and the quiet links. His face stays clear above the sign; the scrim is measured up from the foot of the screen.
- **"Who do you cycle for?" lives in `#why` on phones** (`.sign-play`, its own one-line sign), under the
  words that explain the sign. `/home.js` keeps every `[data-sign-plate]` and `[data-sign-input]` in step.
- **How this works is the second screen** (`main` is a flex column on phones; `#how` has `order:-1`). It has
  no links, so the tab order doesn't change. Don't put links in it without moving it in the markup instead.
- **Say it once.** No second bar at the foot (the Ride with me bar is the only one; the old tally `#bar`
  is gone), no ride count under the reel, no second 1,422 or counts table under the search.
- Check 390×844, 375×667, 360×640 and 430×932: everything down to the finder tiles on the first screen.

### Homepage version B — live since Dec 12, 2026
Robert, Dec 12, 2026: a story-led homepage in the direction of MAAP's art direction, to run as an A/B test against the
editorial homepage ("Can we do a home page a and b test with users" … "Yes please"). Shown the preview he said "Merge lets
see how it goes", so B is the homepage for everyone and no split is running. `cfc-site/index.html`
is written by **`node tools/home-b/build.js`** from `tools/home-b/page.html` (its own styles and script; no `/chrome.css`,
`/home.css` or `/home.js`); the mark still comes from `scripts/mark-2027.js`. While `tools/home-b/LIVE` exists, `scripts/build-home.js` leaves
`index.html` alone (delete that file, or pass `--version-a`, to go back to A; A's sheets and `/home.js` are untouched). Films `cfc-site/film/home-b-*-1.*` (the drone take as a 4.6 s loop, the dirt-road follow shot, the
road cut without the three shots §10 flags in road-film-2, the group ride; the friends film came off on Dec 13, 2026, Robert: no video with words in it, and its files stay in the repo unused), pictures
`cfc-site/img/home-b/*-1.*` (jpg + webp + avif).
- Where B differs from this file's rules, by his direction for this page: pink buttons and one pink room (§3 says the
  pink is only the blank); no place · month captions ("I dont like dates and location on the photos"); films play on
  phones while on screen (never under reduced motion, Save-Data or a slow connection; one Pause control); its own header
  and footer instead of the site's; the finish-line and sunrise photos (§10 "off the site until Robert says": he asked
  to keep both on this page).
- **The first screen is the rail-yard take again** (Dec 13, 2026; Robert, asked what happened to "hero video of me riding",
  then "That the hero build it"): version A's `hero-phone-8` on phones and portrait screens, `hero-wide-9` on a landscape
  screen 760 and up, the still under the film as the page's LCP and the film given its src by the page's script (none under
  reduced motion, Save-Data or a slow connection; a phone turned on its side gets the other one). On phones the words sit at
  the foot so his face stays clear; the words carry their own scrim (`.hero-copy::before`). `python3 tools/home-b/contrast.py`
  reads every line over every frame at nine sizes (exits 1 on a fail): run it after a recut or a change to the hero's words,
  layout or scrim. The drone loop (`home-b-hero-1.*`) stays in the repo, unused.
- **The first screen is the one take** (the evening of Dec 13, 2026; Robert, asked which hero should be live: "One-take film"): `hero-phone-13` (608 × 1080, 5.2 s: him riding at the camera on a desert road, teal jersey, a cloud sky; phones and portrait screens) and `hero-wide-11` (1620 × 960: wide 9's left panel beside the same take; landscape 760 and up), cut by `tools/hero-one-take.py` for #283 on Dec 9 (his pick "A"; brand gate and critic in `research/brand/2026-12-09-hero-one-take.md` and `research/design/2026-12-09-hero-one-take/`). The sky is bright behind the header, so the phone scrim holds .68 to .62 over the top 60px and is gone by 110px; `tools/home-b/contrast.py` passes at nine sizes. `hero-phone-8` / `hero-wide-9` stay in `/film/` (wide 9 feeds wide 11; version A still uses both).
- **Two films, not three** (Dec 22, 2026; Robert: "the home page seems like to many videos"): the hero and the dirt-road
  follow shot (`home-b-alone-1`) are the page's films. The road cut (`home-b-road-1`) came off: it opened on the same take
  as the hero and ran right under the other film on a phone. Its place in `.pair` is a still from that cut, the overhead
  gravel shot (`img/home-b/shadow-1.*`, a frame of his own footage, nothing added). The road cut's files stay in `/film/`, unused.
  Don't add a third film to this page without his word.
- **Not his words yet:** the sentence under "Learning to race." was drafted from his 2027 list. It went live as drafted on his
  "Merge"; it is still his to rewrite (§4). The third org reads "To be determined" on his word.
- Analytics: every event from the page carries `home_variant: "b"` (`home_variant_view`, `org_ride_click`,
  `ride_with_me_click`). Version A needs the same tag on main before a split is switched on. Netlify Split Testing
  turns Edge Functions off for the site while it runs; check `/api/strava` on both sides first.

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

## 5. Content workflow

Every content page is a self-contained HTML file inside `cfc-site/`, wearing the shared chrome,
linking `/chrome.css` then `/styles.css` (absolute paths), ending on the shared closing block (no
page-specific CTA). `head()` in scripts/chrome.js adds " — Cycle for Change" only when the whole
title still fits 60 characters; generated ride pages drop the suffix. Internal link target: `/` or `/events/2027/riding/`. Point at the org rides (Center Ride Out
first, until it has passed) when the money comes up.

### Field notes (`/field-notes/<slug>/`)
- Templates: **`templates/field-notes/`** (`_template.html`, `_pillar-template.html`), outside the
  published folder (if they're still in `cfc-site/field-notes/`, that move hasn't landed yet).
  `python3 scripts/apply-chrome.py` keeps their head, header, footer and closing block current (Nov 11, 2026).
  Copy to `cfc-site/field-notes/<slug>/index.html`, fill every `{{PLACEHOLDER}}`. Tag is exactly
  "Place + Miles" (`place`) or "Mind + Miles" (`mind`, keeps the crisis-line block).
- Body copy is Robert's. If his words aren't there yet, leave the `.fn-todo` block and open the PR
  as a draft — never write his experiences for him.
- Publishing = three hand edits: the page, one row in `cfc-site/field-notes/index.html` (newest
  first), the URL in `cfc-site/sitemap-pages.xml`. Cross-link 2 related posts in `.fn-related`. Then
  `python3 scripts/apply-chrome.py`.

### Opinion (`/field-notes/<slug>/`, series page `/field-notes/opinion/`, Nov 18, 2026)
Robert's brief: first-person opinion backed by reporting, "a cyclist speaking honestly to other cyclists". Not a press
release, a product review or a paper. He writes five or six at a time and wants them out close together.
- **One file a piece: `data/opinion/<slug>.md`** (start from `data/opinion/_template.md`; files starting `_` are
  skipped). Front matter: `title` (sentence case), `slug`, `status` (`draft` | `ready`), `publish` (YYYY-MM-DD),
  `description` (70–160 characters), `dek` (the card line, one of his own sentences), `photo` (a key in
  scripts/photos.js), optional `updated`. Body: paragraphs, `## headings`, `> one pulled line`, `- lists`, `[n]` after a
  fact, and `## Sources` last, one a line as `n. What it is, who, when | https://…`.
- **The words are his.** He drafts in a claude.ai doc; the file carries that text as he left it. Claude lays it out,
  numbers the sources, fixes a typo. A change to a fact goes to him as a suggestion on the doc first, never straight
  into the file. Every page opens on the same line: "Opinion. The take is mine. The facts are sourced at the end."
- **Before a piece is marked ready, fact-check it**: open every source; a number carries its year in the sentence
  (an old figure is never stated as today's); a claim says no more than its source does (a panel of nine shops is
  "some shops told…", not "shops are…"); a manufacturer's policy is read off its own current page and the source line
  says "read <month year>"; one short quote a source at most. A brand or shop named in a piece is never a partner
  (Bicycle Haüs is his shop and stays named; it is a credit, never a co-brand).
- **Releasing a batch**: set each piece `status: ready` with its own `publish` date (two or three days apart reads as
  momentum), run `node scripts/build-opinion.js --check`, open one PR. Once he merges it, each piece goes live on its
  date at the 4 am deploy, joins `/field-notes/`, the series page, the sitemap and the feed, and links to the two newest
  others under "Keep reading". Nothing else to touch. A draft, a piece before its date and a piece that fails a check
  are never on the live site; a Netlify deploy preview shows all of them with a banner, noindex.
- **Pictures (Robert, Nov 18, 2026): his bikes, him, or a graphic.** Never a shop's or a brand's own photo, even for a
  piece about that shop. The registry key goes in `photo`.
- **The graphic** (`python3 tools/opinion-art.py [slug]`, committed; the deploy can't draw it): one line of his own
  (front matter `line`, else `dek`) big on the bruise ground in Overpass 800, the set-up in patina and the last sentence
  in plaster, the mark and "Opinion" under it. Two files in `cfc-site/img/op/`: `<slug>-og-N.png` (1200 × 630) is every
  piece's own share card; with `photo: graphic` it is also the picture on the page, and `<slug>-N.jpg` (1080 × 1350) is
  its card. Change the line, raise `art` (N) and redraw. No pink on the words: the pink is the plate.
- The chip is "Opinion" (the plain `.fn-chip`, no new color). No stylesheet of its own: `.fn-*` in `/styles.css`.

### Ride write-ups
One page per group ride Robert rides: who he met, what happened, his own video and photos, in
**his own words**. Claude can lay out the page, cut the video, fix a typo — not invent the story,
and not turn Strava data into a recap. People in it are only recognisable with their OK (§10).

### What do you cycle for? (`/cyclefor/`, Oct 12, 2026)
Robert's idea from a ride: every ride he says who he's riding for that day, and he asks everyone else for five
or ten seconds on video. The way in is **their own Instagram** (film it, post it, tag @cyclefor_). The page's
form is **the OK** that lets him use their clip in his reels, boosted posts and on the site.
- Hand page (`cfc-site/cyclefor/index.html` + `cyclefor.css` + `cyclefor.js`, on apply-chrome.py's list). The sign's
  blank turns through a few answers and shows theirs after they send. The homepage `#why` links here.
- The Netlify form `cycle-for`: what they cycle for, first name, Instagram, post link, optional clip, optional
  email, three required boxes (18+, they're in it and anyone else said OK, we can use it), `release`, `agreed_at`.
  A clip over 7.5 MB is shrunk in the browser (played once into a recorder at 720p, first 20 s); if that can't
  happen, the page tells them to post it and tag us instead.
- **The release wording is `data/releases/cyclefor-v2.md`** (Nov 19, 2026: the DM handle became @cyclefor_; v1 is what
  people agreed to before that and stays as it is). **Never edit either.** New wording = `cyclefor-v3.md` + the
  form's `release` value + the page text; the test (`tools/test/cyclefor.test.js`) keeps page and file identical.
- **Review is private** (Dec 13, 2026; form privacy Phase 3 after Cadence's Ruling 010-B; until then each OK was meant
  to become a public `release` issue, which never ran). An OK goes into a private queue (Netlify Blobs, store `oks`;
  previews `oks-preview`; `netlify/functions/lib/ok-queue.js`) that Robert reads in **`/dashboard/` → Content approval →
  Video OKs**: the name, the answer, the handle and post link, whether a clip came, the release version, the checklist,
  **Cleared** or **Drop it** (Drop takes it off his list; the record stays in Netlify). Three ways in, one entry: the page
  sends the words to `/api/ok` (`ok-in.js`) once Netlify takes the form, `submission-created.js` takes the same OK from the
  form, both on the page's random `ok_id` (a hidden field in the form); `tools/cyclefor-pull.js` is the hourly backstop
  for entries both missed (it needs the Netlify keys; counts-only log; never GitHub). Never the email, never the clip or
  a link to it: the record and the clip stay in Netlify → Forms → cycle-for. Tests: `tools/test/ok-queue.test.js`,
  `tools/test/cyclefor.test.js`. Take-backs come by Instagram DM: within 7 days delete our posts with it, take it off the
  site, stop any boost.
- Other people's faces in these clips are fine **with a cleared OK** (§10). Under 18: never.

### The Fruit Loop (`/fruitloop/`, Oct 23, 2026)
Robert's own ride: a queer social night ride, **every Friday from Fri, Dec 11, 2026** (Robert, Oct 25: "Every friday is the
ride second friday in december it starts"; it had been first Fridays from Dec 4), meet 5:30 pm, **roll 6:00** (Robert, Oct 23:
"lets meet at 5:30 and roll at 6"; it had been 7:00, then 5:30 for a few minutes), coffee about 7:45, **about 14 flat miles with
one stop** (Robert, Oct 23: "1 stop and then end at a gay coffee shop"; Oct 26: draft 7, "let me see 3" then "add this to all
the material"). **The loop, draft 7 (14.4 mi, 59 ft of gain, not ridden yet):** from the 2018 rainbow crosswalk at Central and
Portland, downtown first (2nd St, Monroe past Heritage Square, Washington west past Old City Hall on the 1981 Pride march route
to 15th Ave, two blocks short of the Capitol), 15th Ave north, Encanto Park and Willo, **3rd Ave north (the Sonoran Bikeway)
to where it ends above Indian School** (Robert, Oct 25: "up 3rd avenue"; the trans flag's corner, 3rd Ave and Indian School),
the alley path to 6th Dr and Glenrosa, **the one stop at the Melrose Curve** (7th Ave and Glenrosa, mile 7.6, about 15
minutes), 7th Ave north through the bend to the Grand Canal, the canal path east past Central and 7th St to 12th St (lit from
7th St east), 12th St south through Coronado to Roosevelt, Roosevelt west, 1st St north past 915, Portland west to the
crosswalk, and **coffee at the end, three blocks south of the start**. Draft 6 (8.2 mi, 3rd Ave up, 3rd St down) was the
short version; draft 5 (15.5 mi) went through Steele park and the Fruit Loop circuit twice. Files: `scratchpad/ride/v4/d7-line.json`,
`loop7.json` (the page's drawing), `files_d7.py` (GPX/FIT), the map page https://claude.ai/artifact/Y89z6wPyzUKEzDoLgDEFg3.
The intended finish is Skoden, inside Central Records, 824 N Central Ave (its co-owner calls it "a queer, Indigenous,
femme-led coffee shop", New Times), but **the page doesn't name it until they've said yes** (Oct 25, 2026: the page went live
first; the finish reads "over coffee, the spot gets named here once it's set"). Ask Central Records and Skoden (Friday hours at
7:45, ages, where 40 bikes go); The Churchill (901 N 1st St) is the backup. Name it in `build-fl7.py`'s place 7, the basics
and the ride record once it's set. Seven places on the drawing (the crosswalk, Old City Hall, the Capitol, the trans flag at
3rd and Indian School, the Curve, the Fruit Loop, coffee), one stop; passed: Heritage Square, CityScape, Encanto and Willo,
the canal, Coronado. No-drop, no sign-up (the page and everything printed leave out free, every Friday and 18 and up, Robert,
Oct 27). Streets and lit paths only: no dead-end detours, no climbs.
- **Its own page, on purpose** (Robert: "special, not like the rest, with a Fruit Loop logo"): `cfc-site/fruitloop/`
  (`index.html`, `fruitloop.css`, `fruitloop.js`; on apply-chrome.py's list with `/styles.css` + its own sheet; body
  `theme-dark fl-page`). A night page: bruise ground, the ride's wordmark, the next-ride date and countdown
  (`fruitloop.js`, every Friday from Dec 11, 2026, 6:00 pm Phoenix), the loop drawn from `loop7.json` with the seven place numbers (HTML buttons
  placed by percent over the SVG, the stop's plate bigger, hairline leaders from the start, the finish and the circuit;
  every story is in the list without the script), one light room for "How it works".
- **The logo (Oct 27, 2026) replaces the lockup below.** Robert's crayon drawing, his pick ("I want this logo. It's
  perfect."): the rainbow-and-trans arrow, THE FRUIT LOOP in black crayon with an O in the trans flag's colors, the six
  rainbow dashes and "A QUEER NIGHT RIDE THROUGH PHOENIX HISTORY." Master: `templates/fruitloop/logo-1.png` (1993 × 789);
  the page serves `cfc-site/fruitloop/logo-1.avif/.webp/.jpg` as the h1 (alt carries the words). Used exactly as given, on
  its own paper (#F5F3EE, sampled from the file) as a plate on the night ground, edge to edge on phones, 1080 wide on
  desktop: never redrawn, recolored, re-lettered or traced. It's the one place the site carries a hand-textured mark
  (the "drawn clean" rule is for everything else). A new version from Robert = `logo-2`. The kit and the stickers
  still carry the lockup until they're redone.
- **The lockup** (Robert's picks, Oct 25, 2026: "12 and 13" from the logo studies, then "Show em that design"): the
  **Progress chevron** (five nested chevrons, the Progress flag's hoist, pointing right) in front of **FRUIT LOOP** in
  pavement lettering — drawn SVG strokes (18, square ends), solid, no stencil bridges — with **the second O of LOOP in
  the trans flag's five bands**, wrapped along the stroke from the top centre. One drawing:
  `scratchpad/logo/lockup.py` (`horizontal()` viewBox `-9 -9 880 208`, `stacked()` without the chevron for narrow
  spots, `swap_board()` for the kit); the page's copy is `logo/lockup-inline.svg` (CSS vars, `currentColor`), read by
  `build-fl15.py`. "The" and the kicker start where the letters do (`padding-left: calc(min(100%,1080px) * .2273)`).
  The stencil still only ever spells CYCLE FOR. **The one place on the site with color outside After Hours** is this
  page: the six bars of the rainbow crosswalk the ride starts on and the Progress flag's five, all muted to sit with
  the palette (`--fl-red` … `--fl-violet`, `--fl-tb --fl-tp --fl-tw --fl-br --fl-bk` in fruitloop.css, scoped to
  `.fl`). On a light ground the trans O gets a bruise halo and the chevron bruise edges. Never cereal imagery: no
  rings, no toucan, the loop is the route.
- Short links in `netlify.toml`: `/fl` (the poster's QR, tagged `utm_source=poster`), `/fruity` (the handout stickers'
  QR, tagged `utm_source=sticker`) and `/fruit-loop`. **Its own address: fruitloopphx.com** (Robert, Oct 23: "its own address") 301s apex and www, every
  path, to `/fruitloop/` with no UTM tags. It needs the domain bought and added as a domain alias on this Netlify site; until
  then the rules sit idle. Its directory row
  is `phoenix-az-cycle-for-change-fruit-loop` (weekly, `first_ride: "2026-12-11"`, so nothing before Dec 11 is ever promised;
  `first_ride` is on `rides-apply.js`'s CHANGEABLE list since Oct 25, a host can move a first date).
- **The history is sourced, never invented, and credited**: most of it is Marshall Shore's work (his LGBTQ+ Tour of DTPHX
  and his Fruit Loop walking tour on Clio); the rest is Visit Phoenix, Cronkite News, Phoenix New Times, 12News, KTAR and the Phoenix Pride
  record. The sources and the date read are in the page's note. A new place needs a source.
- **The drawing is not a map.** No route file on the page until Robert has ridden it (§6 Routes: Robert's own ride file,
  never a route we drew). After his ride, his GPX goes in through `data/ride-routes.json` like any host's.
- **No photo rule in public** (Robert, Oct 27, 2026: "take the photo thing off everything"): no "Photos OK" sticker, no
  "no sticker, no photo", no "we never post who came" on the page, the kit, the record or anything printed. §10 still
  holds for what goes on the site and in our posts: only Robert recognisable, anyone else with their OK.
- **The RSVP** (Oct 30, 2026; Robert: "click this link yes I'm coming. No, I'm not that's it", a "maybe but keep me
  informed on upcoming events", and "I don't wanna try to get their information just the ones that want more
  information"). `cycleforchange.org/rsvp` → `/fruitloop/rsvp/` (noindex, no chrome, one column): the logo, the next
  Friday, "You coming?", three taps. **Yes, I'm coming** and **Can't make it** are counted and land on `/fruitloop/`;
  nothing about the person is sent but a random id the browser keeps, so a second tap changes the answer.
  **Maybe. Keep me posted** opens a form (first name, email or phone, one is enough), then `/fruitloop/`. Works without the
  script (plain posts, 303 to the ride page). `netlify/functions/rsvp.js` + `lib/fruitloop-rsvp.js` store it in Netlify Blobs
  (`fruitloop-rsvp`; deploy previews write to `fruitloop-rsvp-preview`): `r/<friday>/<answer>/<id>` and `c/<id>`. The
  Friday is the page's next ride on the same clock as `fruitloop.js`. Robert's tally is `/fruitloop/tally/#k=<key>`
  (counts for the next Friday, every Friday so far, the keep-posted list with Text / Email / Remove, copy all); the key's
  SHA-256 is in the lib, the key itself only in his link and the project doc "Fruit Loop RSVP" — never in the repo, a
  PR, an issue or a log. Contacts never go to GitHub; they're used only by Robert, by hand, for ride news (`/privacy/#fruit-loop`).
  Tests: `tools/test/fruitloop-rsvp.test.js`. Other questions still come by Instagram DM.
- **The chalk look** (Oct 27, 2026; Robert's "Brand Family Playbook" from ChatGPT: three brands, Cycle for Change the
  platform, the Fruit Loop the gathering, Queers on Bikes the invitation; "Nobody gets dropped" is the promise). **Everything
  Fruit Loop is chalk + photo**: his real photo with only the background darkened through his own cut-out masks (nothing in
  it redrawn, extended or made up), his crayon logo in white chalk on the night ground (`templates/fruitloop/logo-1-night.png`,
  made from his file by `tools/fruitloop-chalk/night.py`: black crayon to chalk white, colors kept, the white bands filled;
  never an AI redraw), lettering in Walter Turncoat (Apache 2.0, `templates/fruitloop/walter-turncoat.woff2`), all caps, a
  little chalk grain, a colored scribble under a line, the colors in `tools/fruitloop-chalk/lib.py` (night #1A181E, chalk
  white, pink, yellow, sky blue, blue, orange, green, purple). The playbook's own model flyer had an AI-re-rendered Robert
  (face redone, legs and shoes invented, the background swapped) and "Hosted by"; that one never goes anywhere. The chalk
  look is the Fruit Loop's only: the rest of the site stays Lane Paint (the playbook says its swatches don't replace the
  site's tokens). Kit and reel overlays: the launch kit canvas (https://claude.ai/artifact/Y1X1aU1asvEPRAf4P5HPRk).
- **The poster** (Oct 27, 2026): `#poster` on the page, after the basics — the words first on a phone, the poster beside them
  on desktop with a hairline edge, "Save the poster" plus the Story size and the 8.5 × 11 print PDF (QR to `/fl`, a third
  of an inch clear of the paper edge). One poster, three sizes and the reel overlays, all from
  `python3 tools/fruitloop-chalk/make.py <N>` (`-6` files now). **What the flyer says is Robert's call** (Oct 27): starts
  Friday, Dec 11; meet 5:30 pm, roll 6:00 pm; the rainbow crosswalk, Central Ave and Portland St; 14 flat miles, 14–16 mph
  pace (Robert, Oct 29: 10–12 was "way slow"); nobody gets dropped; a front and rear light; the link and @cyclefor_. **Never on the flyer: "free," "every
  Friday," "18 and up," "hosted by," or "the ride ends by riding it."** The page leaves them out too (Robert, Oct 27: "take
  all three off"); its share card is `og-fruitloop-3.jpg` (`tools/fruitloop-chalk/og.py`). The kicker (inside the logo) is "A queer night ride through Phoenix history"; the
  `<title>`, og/twitter titles and JSON-LD keep "a queer night ride in Phoenix" for search.
- **How we roll** (Oct 31, 2026): the How we ride film in the Fruit Loop's chalk look (his crayon logo as given on the end
  card, the approved reel end-card lines, ten things with "Lights on" first and "Nobody gets dropped. That's the promise."),
  `film/fruit-loop-how-we-roll-2.*` (1:24), `#how-we-roll` on the page after the basics and before the poster: words first on
  a phone, the film beside them on desktop, "Save the film", the ten in a fold. Never free, every Friday, 18 and up or
  hosted by in it. The host rider in it is Robert's red-dress look from the flyer. No "3 of 10" on any chapter (Robert,
  Oct 31: so each one can be shared on its own); `-2` is the cut without it.

### The print and social kit (`tools/cfc-kit/`, Oct 29, 2026)
Robert: "make something like this [the Fruit Loop kit] for Cycle for Change, all our print stuff and social", in the
site's look (his pick over the chalk). `python3 tools/cfc-kit/make.py` writes, into `tools/cfc-kit/.build/out/` (never
committed): **posts** (1080 × 1350) and **Stories** (1080 × 1920, top 200 / bottom 330 px left clear for Instagram's
bars): 10,000 miles · Who do you cycle for? · the ride and who it was for (the homepage's #today: its dated line "The
ride on Monday, October 12.", never "today", its plate and photo; or `--for "…" --date … --photo … --where …`, no photo
unless one is given; a word about the mind puts 988 and Trevor on the piece; the Story also comes blank, to type the
word on the plate) · three stats with their source and catch (`--stat <id>` for any other) · Ride with me
(the next of his 2027 rides) · the 2027 list · Find a group ride · the count; **reel** overlays (each on a flat tar
block, so it reads over footage; see-through outside it) and an end card; **print** as vector PDFs (8.5 × 11 flyer,
11 × 17 poster with the homepage's map, and every stat in the bank as a 5 × 7 card, one PDF, 1/8 in bleed); **stickers**
(cycle for + a wide blank plate to write on, 10K on its own, Who do you cycle for? with a QR), PDF with bleed + 300 dpi PNG.
Then `python3 tools/cfc-kit/kitpage.py` builds the "CFC Phone Kit" artifact's files (`.build/kit/`;
https://claude.ai/artifact/Uc4aoGeyh82Q87N2mUZLH1, republish that URL): every piece with
a Save button (the downloads capability); republish that artifact from those files (index.html is a whole page;
`full/` and `th/` keep their names), bump `V` when pictures change. `V` 3 is the kit with the mark (Nov 11, 2026).
- **The site's rules, nothing new**: the mark from `scripts/mark-2027.js` (`mark()` in lib.py: the logo on one line,
  the words alone, or stacked; only ever cycle for; Nov 11, 2026, it was the stencil), the blank as the mark's pink
  plate, empty or carrying a word in Overpass 900 (`sign()`: the site's plate, 2.5° off square; a date or an org on a
  small plate is the pink a step down), After Hours, Overpass from `cfc-site/fonts/`, a photo and a solid field one above the other
  (nothing on a photo) with its place · month line under it, photos only from the registry or `#today` (no cars, only
  Robert; his photos cropped to the waist). cycle for is never followed by a number: 10K stands on its own.
  `tools/test/kit-mark.test.js` keeps the kit's pinks the site's. Every line is a line the site
  already says or comes from data: the count from `/api/strava` (else `data/tally.json`, with `season.js`'s words),
  the rides from chrome.js `RIDING`, the directory count from `rides/live.json` (as build-home.js counts it).
- **The stat bank** is `data/stats/stat-bank.json`: a copy of Robert's "CFC Stat Bank" artifact (132 stats, each with
  org, report, year, URL, the catch). Fix or add stats in the artifact, then re-copy. The cards print the source, the
  catch and a QR to the report; `mh: true` ones carry 988 and Trevor (the substance-use stats too, since Oct 30). A card
is a column, so a long stat shrinks its line instead of running into the source. All 132 QR codes decode (zxing, 200 dpi).
The brand read: `research/brand/2026-10-29-cfc-kit.md` (its six blocks fixed Oct 30).
- **Short links** for the QR codes (netlify.toml): `/gr` → `/rides/`, `/2027` → `/events/2027/riding/`, `/cf` →
  `/cyclefor/`, tagged `utm_source=cfc-kit`.

### The weekly ride carousel (`tools/week-kit/`, Nov 3, 2026)
Robert, sending btwphx's weekly Valley ride round-up: "make something like this but way better and the whole idea is to
get visits to the website." `python3 tools/week-kit/make.py [--from YYYY-MM-DD] [--skip <slug> …] [--keep <slug> …]` writes into
`tools/week-kit/.build/out/` (never committed): the feed carousel (1080 × 1350: the cover, a slide per day, Saturday
or any day over nine rows split "Early." / "Less early.", the end card), the Story
frames (1080 × 1920: the week, then one per day, words clear of the top 200 / bottom 330, room for a link sticker under
"Tap the link."), `caption.txt` and `left-off.txt`. Every sheet ends on `cycleforchange.org/week` (§6, the this-week page).
- **Monday mornings, Monday to Sunday** (Robert, Nov 3, 2026: "Maybe we should do it for Monday morning"). The default
  week is this Monday on a Monday, else the next one, so the post shows the same seven days `/week` shows that morning.
  The scheduled task "Weekly ride carousel" runs it every Monday at 5:41 am Phoenix (after the 2 am watcher refreshes
  `data/rides-health.json`), on main, after `node tools/build-rides.js` brings `live.json` up to the day, and sends
  Robert the slides, the Stories, the caption and what was left off.
- **The rows are the page's rows**: `tools/week-kit/week.js` runs `tools/lib/week.js` over the listed rides (live.json
  decides what's listed, rides.json carries the full record), sorted by start then name, so the carousel and `/week`
  agree. The count on the cover is group rides only (open streets like Silent Sunday get a row, not a count). No key:
  each row says what it is in the site's own words (Waits for you, Pace groups, Drops, the pace and length from
  `pc`/`lg`, "Every other week, check first" on a biweekly ride with no posted week).
- **The post only prints what it can stand behind.** `week.js` gives each row a `doubt` from the site's own upkeep data
  (`tools/lib/rides-freshness.js` over `data/rides-health.json`): an open red flag; the host's page using ending words
  or showing no upcoming date; or the host's own calendar feed that used to list the ride and hasn't for 14+ days (a
  feed that never matched it is not evidence). Those rides stay off the post and go in `left-off.txt` with the reason;
  `/week` still lists them with its own nudges. `--keep <slug>` puts one back (Robert's call, or after a re-check);
  `--skip <slug>` leaves one off by hand. The left-off list is the re-check list (`/rides check <slug>`). Nov 9–15,
  2026: Night Rider Series @ Trail 100, Wednesday Night Roll, Chandler North Saturday Ride, Bear Claw, Stadium Ride
  (calendars), the R.T. O'Sullivan's Tuesday ride (no upcoming date).
- **His stamps** (`MINE`): "I ride this one." on the Friday Shop Ride (he rides it every Friday), "I wrote this one up."
  on TSR (his write-up on its page). Only rides he's said he rides or wrote up.
- **The look is the poster** (Nov 11, 2026). Robert, Nov 8: he doesn't like the paste-up wall. Nov 9, sending SLC Fixed's
  November ride poster: "Can we use some of these elements for design". Nov 11, asked whether to switch Monday's slides
  to it: "Can you just do it for me". A crumpled teal paper ground with new creases on every slide; one big word
  across the top in rough marker capitals, drawn as strokes in code, never a font (THIS WEEK, the day, SAVE THIS.); the
  one-liner on a paper strip ("38 group rides in the Valley. Nov 16–22."); taped paper cards with a header band in the
  plate's pink and the house `m-group` mark, rows with the name on the left, the time on the right in pink and the
  facts line under; Robert as a one-color print in bruise ink, cut out of `robert-peace` and cropped to the waist
  (`tools/week-kit/assets/print-robert-peace.png`, made once by `print.py`, which needs rembg; the Monday run doesn't),
  on the cover, the end card and any day with three rides or fewer; a waving checkered flag; the mark stacked on a
  square bruise badge; the link on a paper strip at the foot. Overpass for every word that isn't hand-lettered,
  sentence case, caps only in the lettering. The teal (44, 104, 113), the paper #F4F2ED and the lettering pink #F4AFC6
  are this piece's own; the plate pink is the site's. A card that can't hold its rows splits the day again (`parts()`,
  `day_shots()`), so a busy day never stops the run. Needs Playwright, Pillow and numpy only
  (`tools/test/kit-mark.test.js`). Photos only from the registry; only Robert recognisable. The paste-up wall (Nov 3
  to Nov 11) is in git history.

### Reels — the ride series (Nov 1, 2026; updated Nov 3 to Robert's later calls)
Robert's first reference was a "liminal" TikTok edit (black field, tiny labels at odd positions, glitch bursts, a word
scrambling into place, a big word on a plain card, scattered tiles, grain). The first CFC reel cut from it is the bike
reveal, "32 of 55" (the S-Works Crux 5 LTD, built at Bicycle Haüs, ridden the next morning), cut Nov 1, 2026 and put
through the ten-specialist panel (the `/brand-review` skill; cut and render script in the claude.ai chat that made it,
not here — social cuts never go in git, §10). Then Robert made two later calls that win over the panel's first draft:
the final Crux cut came back **with no grain, no glitch and no bolt**, and rebuilt **in the footage's original colors**
("I want to keep the original video colors", Nov 1); and on Nov 2 he asked for motion that stops looking like the
flat-vector Film Run style and loved the "Left Field" pilot ("I love this"). What holds now:
- **The bones** (every CFC Reel and Story, for the whole 2027 series): tar field for cards; Overpass, sentence case;
  numerals in plaster; **rose only on the blank and the plate**, never on a numeral; footage full screen **in its
  original color** (black and white with one kept red is retired as the default — only when he asks for it); labels on
  small tar plates, bottom left, two lines at most; hard cuts; the end is cycle for → the pink plate → "change" on it →
  `cycleforchange.org` (the mark since Nov 11, 2026; it was the stencil and its bar).
- **No costume by default:** no grain, no glitch, no bolt, no scanlines on a Reel unless Robert asks for them on that
  piece. Never on the site, stills, kit or print.
- **Motion direction — Left Field** (Nov 2, 2026; the `left-field` skill is the motion studio): "new aged urban", done
  with digital but not perfect. The pilot he loved: a paste-up wall, the summer poster torn off, halftone prints of his
  own photos, words on slapped paper strips, CYCLE FOR sprayed through a stencil card. Handmade-looking but crisp; never
  the flat-vector Film Run look, never sloppy.
- **Launch only** (the reveal, not the daily posts): the 3 × 3 number grid, the scattered tiles, the plaster card.
  The word scramble is out for good (the panel: the most date-stamped move of 2025–26).
- **Type in motion:** nothing under 28 px at 1080 wide; copy clear of the top 220, bottom 400 and right 140 px.
- **Copy:** miles as a whole number on screen ("37 miles", never "37.0"); the bike is only ever "the bike" (never
  "the one", the model name is its dateline once); stats in one order — climbing · time · average speed — and never
  top speed (the one number that is a flex); the hero line "10,000 miles. One year. All on the bike." whole, never
  split, never shown twice; his sentence whole, both halves, on plaster, two cards, two seconds; a manufacturer's badge
  or tagline words never typed (the badge can be in the frame); **Bicycle Haüs is a credit, once, on a plate on the
  build footage** ("Built at Bicycle Haüs." / "Scottsdale."), and in the end card's small line only — never a
  partner lockup, never on the blank (Robert, Nov 1: "I'm not riding for Bicycle Haüs"); the shop's logo on a shirt is
  cropped out. Every number comes from Strava for that ride (§10 allows it: it's his own ride, he posts it himself).
  **He rides two bikes in 2027** (the Crux and a Tarmac SL8; Robert, Nov 1), so no reel ever says one of them is *the*
  bike for the 10,000 — "This one's in.", never "This is the bike."; "All on the bike" is the category and stays.
- **Color held to one look across shots** (Robert, Nov 1): match exposure and white balance so the shop, the wall and the
  overpass read as one day; no stylised grade. The bike's red stays true to **the bike's own red as measured on Robert's
  shop photo of it** (hue 178.4, a hair cool of pure red; saturation about 212; brightness about 68 — deep candy red),
  never a brighter or more saturated red of our choosing (Robert: "pull that color … so it stays true").
- **Frame the whole bike** when the bike is the subject (Nov 3: every overpass moment shows the whole bike; a tight
  push-in that crops it was cut).
- No month or date on the reveal's labels (Robert, Nov 1: "Don't say September"); the ride's own Strava name ("New
  bike day.") can stand in.
- A Reel's cover is a frame with the bike full screen, not a type card.

### Today I rode for (`#today` on the homepage, Oct 12, 2026)
Every ride Robert says who he rode for that day. `data/today.json` (date, `for` = the plate, `line` = his words,
`photo`, `photo2`, `film`) → `todaySection()` in `scripts/build-home.js` → a light section after the 10,000 (`#road`)
and before the orgs: the sign with the day's word on the plate, his line, a link to `/cyclefor/`, his pictures (§3, the
editorial homepage, has the grid). Phones: words with the film beside them (a still until tapped, `/home.js`), then the
big photo full bleed; `photo2` is not shown. Media in `cfc-site/img/today/` and
`cfc-site/film/today-*` (iPhone HDR tone-mapped to SDR, no audio; bump the number on a recut). His words and his
pictures only; only Robert recognisable. Change the JSON and run `node scripts/build-home.js`.
**The Oct 12 photo is `oct12-gravel-2`** (Nov 11, 2026): the picture has that morning's route painted on the gravel
with the logo under it, and the logo was the old stencil. The old letters and plate came out, the hole was filled with
the photo's own gravel (patches copied from the clean gravel around it), and cycle for + change on the pink plate was
painted in the same spot at the same angle, in the route line's white. Nothing else in the photo was touched. If Robert
sends the original, redo it from that (the scripts are in the claude.ai project doc for this pass). A new day's photo
with paint on it uses the mark from `scripts/mark-2027.js`, never a redrawn one.

### Guides (`/guides/`)
Sorted by stage: 01 Pick a ride · 02 Get ready · 03 Raise the money, then "From the road" (field
notes, journal). New guides go in the right stage. The guide "Pledge-per-mile fundraising,
explained" keeps its name: it's about charity rides in general, not this site.
- **The tire-and-wheel guides are linked where their question comes up** (Oct 18, 2026; they had 2–7 inlinks
  each): a ride page's first-time fold gets a "Read" row by discipline (gravel → pressure, tread, tubeless;
  mountain bike → tubeless, flats, wheel sizes; a fast or drop road ride → width, aero, stiffness; `readRow()`,
  `GUIDES` in build-rides.js); an event page gets "Get the bike ready" by its kind (`READY`, `G` in
  build-events.js); a town guide gets one "Get the bike ready" line (`townReady()`, the goathead line in AZ, NM,
  NV, UT), its bike-shops and bring-your-bike pages a line each; the first-ride FAQ on `/rides/about/` has "What
  should I check on the bike first?"; the charity guides' "Keep reading" carries two; `/brief/`'s Carry line links
  the flats guide. Never a boilerplate list on every page.

- **05 Phoenix crews** (Oct 23, 2026): a hub page per crew that runs group rides here, from its own site, Strava
  club and Instagram, with a "not connected, nobody paid" line. First: `/guides/heavy-pedal/` (The Heavy Pedal: its two
  rides, the shop, the events) and `/guides/heavy-pedal/kit/` (lines, prices, fit, policies, from their product pages —
  we haven't worn it, never a review). Both target the brand's searches (`seo/keywords.json`, cluster "Heavy Pedal").
  Their ride pages link back through `data/ride-guides.json`. Never their logo or product photos; prices carry the date.

### Town guides (`/towns/<state>/<town>/`) — `/town`
- `/town <City, ST>`, `/town refresh <id>`, `/town next` (`.claude/commands/town.md`; team in
  `.claude/agents/README.md`). Only `town-editor` writes `data/towns/<id>.json`. Rules:
  `research/towns/SCOUT-RULES.md` (verified = fetched; unknown = null; queer-owned only in the
  business's own words). Shape: `data/SCHEMA.md`, `data/towns/_template.json`.
- Before the build: `node tools/verify-town.js data/towns/<id>.json` (`--all`, `--no-fetch`).
- A guide names a ride by slug (`{ride:<slug>|label}` in text, `ride_slug` on an entry); the build
  fills day/time/link from rides.json and fails on a slug that doesn't exist. Strip lines are
  counted from the data; never claim bike-friendly without a stated policy. Phone numbers are
  `tel:` links.
- `TOWNS.find({city, state, lat, lng})` (name → `covers[]` → nearest `destination` within 25 mi)
  and `TOWNS.strip(t)` are the one lookup — event pages, calendar rows, ride pages and city hubs
  all call it. Never hand-write a town strip.
- The queer lens informs the picks and never headlines a page.
- Guide pages are cards (Pass 35, `placeCard()` in build-events.js): mark, name, one short line (the
  optional `line`, else the note's first sentence), icon chips, icon facts, buttons (call · directions ·
  website · book), the rest of the note under "More". "What do you need?" toggles sit over the cards when
  two or more filters would split the list. No new prose on these pages; long text folds.
- **Bicycle Haüs (Scottsdale) is Robert's home shop** (`home_shop: true`, Phoenix guide only): first in
  the bike shops with the "My home shop" plate and his line. One shop on the whole site; never anywhere
  else (not the hub tile, not other towns, not the strip). Only what their own site says (no repair
  claims until it says so) — with one exception: the **Friday Shop Ride**
  (`scottsdale-az-bicycle-haus-friday-shop-ride`, Fridays 7:00 am, Paradise Valley loop to La Grande Orange) is
  listed on Robert's own word (he rides it every Friday, Oct 8, 2026) and linked from the card (`ride_slug`,
  shown as "The shop ride"). The owner, Kale Keltz, sends changes through "I run this ride" on the ride page.

- **Just ask** (Nov 15, 2026; Robert, on the Ojai pilot: "I like just ask"; every destination guide since Nov 16, "build
  the rest"): a `destination` guide gets a question box under its tagline ("Ask about Ojai") unless it sets `ask: false`. It answers from that guide's own places, the facts on their cards and its
  `faq`, matched in the browser (`cfc-site/events/ask.js`, data in the page as `#askData`, `askBlock()` in
  build-events.js). Nothing is sent anywhere and nothing typed is tracked; the line under the box says so, keep it
  true. No script: the tries are links to the guide's pages. Crisis words show 988 and the Trevor Project first. It
  never writes an answer of its own: an AI-written answer needs a function on the site's key with a spending cap,
  which is Robert's call and isn't built. `/privacy/#ask` says what it does; keep the two in step. Tests: `tools/test/town-ask.test.js`; bump `ASK_V` when
  ask.js changes.
- **A small town sets its reach** (`radius`, miles; Ojai is 8): the 25-mile lookup would have put Ojai's guide on
  Ventura's ride pages. Guerneville sets one too (Santa Rosa's ride is 16 miles off).
- **The weather** (Dec 3, 2026; Robert: "we can do better with the weather"): every town guide and event page ends its
  weather section as a dark room (`weatherBlock()` in build-events.js, `.wx-room` in `/chrome.css`, the live part in
  `/events/events.js`): now and the sun, the next ride window hour by hour (this morning before 9, else tomorrow from
  sunrise), the week as ruled rows (high / low, rain, wind from and mph, gusts when they run 8+ over), and two parts the
  build draws from NOAA's 1991–2020 normals at the nearest station: "Usually on <the ride's dates>" (event pages) and
  "Through the year" (twelve high-to-low bars, days with rain under each month, the ride's months in mint, this month
  marked). The normals are `data/climate/<town-id>.json`, fetched by hand with `NODE_USE_ENV_PROXY=1 node
  tools/climate-normals.js` (a new town: run it, add the station's plain name to `LABELS`); the deploy never fetches them.
  Open-Meteo stays the live forecast in the browser and rate-limits shared addresses, so a test here may need a stand-in.
- **A list page says what its own listings say** (Nov 16, 2026, the Ojai search pass): the hotels description counts the
  ones that state loaner bikes (`LENDS`), the coffee description names the first three (the restaurants description too, `eatDesc()`, Dec 8, 2026), the shops title leads with
  rental when a shop rents, the off-the-bike h1 lists the kinds the town has, the bring-your-bike title is its question,
  and the guide's FAQ heading is "Questions about cycling in <town>". Counts and names come from the data
  (`hotelDesc()`, `coffeeDesc()`, `shopDesc()`, `cultureTail()` in build-events.js), never typed.

### Event pages (`/events/<slug>/`): the line (Nov 15, 2026)
- Robert, on the Ojai pilot: "I like just ask but also the line, yes let's build this." A multi-day event lists its
  stops in order (`line` in `data/events/<slug>.json`, `lineBlock()` in build-events.js): "The route, stop by stop",
  a numbered square and a fold per stop with when you're there and, where the stop has a town guide, that guide's
  pages with the strip's own counts. A leg between stops is a line of text. Only what the organizer published; a
  stop with no guide says so by having no links. Never a drawn route (§6). Works without script.
- **Center Ride Out is an event page now** (`/events/center-ride-out/`, the first with a line: Los Angeles, Ojai, the
  coast near Santa Monica). `/guides/center-ride-out/` 301s to it (growth plan, Phase 3 action 6). **Cycle to Zero
  followed on Nov 16** (`/events/cycle-to-zero/`: San Francisco, Guerneville, San Francisco; its guide 301s too; the
  camp is named because the foundation names it: Camp Russian River and Johnson's Beach). The camp's
  location isn't published: never name or guess it. After the Center posts routes, the finish and the camp, re-read
  and update the event file and the line.

### 2027 calendar (`/events/2027/`)
- `data/calendar-2027.json` (600+ US rides and races) → `node scripts/build-calendar.js`. Schema in
  `data/SCHEMA.md` ("2027 calendar"). Edit the JSON, run the build, commit both.
- `confirmed` only when the organizer published it; `projected` keeps its `date_note` and says
  "projected (2026 was …)". No invented dates. Robert's own rides are `riding: true`.
- US only, except the rides outside the US Robert is doing (Oct 25, 2026: the Friends for Life Bike Rally, Toronto
  to Montréal, `region: "Canada"`, the one non-US region in `REGIONS`); the `/all/` lede and the method note say so
  from the count. Cycling 4 one·n·ten's projected 2027 edition (artifact id 477) is left out of every pull (§1).
- Research notes never reach a page (the build fails on "web-search budget", "this session",
  "provenance", "artifact", "scheduled task", "unverified").
- Refresh: `node tools/calendar-from-artifact.js <data.json>` pulls the "2027 Ride Directory"
  artifact's data in (slugs kept by id; dropped events retired with a reason); the twice-monthly
  task runs it, rebuilds, opens a PR — never hand-editing `index.html` or the gone `/pledge/`.
- `/all/` is the only calendar page with filters (`calendar.js`, filters in the URL's hash —
  `#type=gravel&far=200`; old `?` links still read); `where.json` sends old `/events/2027/#slug` links to the
  right month page. Oct 18, 2026: `/all/` rows are **light** (`eventHtml(e, { light: true })`: the summary and
  the links); the full panel is fetched from the row's month page the first time it opens (`data-src`, one fetch
  per month). The month pages carry the facts, notes and town strips; `/all/` never duplicates them.

### Trust pages (`/privacy/`, `/methodology/`, `/contact/`, Oct 19, 2026)
Hand pages on apply-chrome.py's list, written from the site's own code and rules, never from memory:
`/privacy/` (GA4 via Netlify, the six Netlify forms and where each entry goes — the review queue is the
public issue list, emails/files/photos never leave Netlify — browser storage, "near me", the outside
services a page talks to, the 7-day take-back), `/methodology/` (the source-plus-date rule, the 90/150
clock, the Monday watcher and re-check, pins and routes, the calendar's confirmed/projected rule, what is
software and what is a person), `/contact/` (the form, or an Instagram DM). **Nov 19, 2026: `/contact/` has a form** (Robert: "go"): the Netlify form
`contact` (topic, name, email, message, honeypot; `contact.css`, `contact.js`; works without script, back at `#sent`).
Entries stay in Netlify → Forms → contact and never go to the review queue, an issue or a page; Robert gets them by a
Netlify form notification he sets to his own inbox (the domain still has no MX, so no @cycleforchange.org address is
printed or promised). The site still sends no email: a reply is Robert's own. The page carries the no-list line, the
giving line and 988 + Trevor. `/contact/?about=listing&page=<path>` arrives with that topic picked; listing fixes for
one ride still belong to the ride page's own report form (no second "fix this" link on directory pages). The footer's
bottom line links all three (`.foot-trust` in chrome.js). When a form, a pull script, an analytics event
or a policy changes, change the page the same day and bump its "Updated" date. `/about/` waits for
Robert's words (the guides' Person bylines point there once it exists).

### The fundraising toolkit (`/toolkit/`, Nov 24, 2026)
Robert, Nov 24, 2026: a toolkit any charity rider can use to raise their minimum, built from the tools he already
uses, no accounts ("Go for it"; staged as a draft PR, not live until he says so). A hand page on apply-chrome.py's list
(`cfc-site/toolkit/index.html`, `toolkit.css`, `toolkit.js`), linked from Guides stage 03 and in `sitemap-pages.xml`.
- **Make your ask**: cycle for + a plate carrying who they ride for, their ride, when and their own giving link, under
  their photo (a photo and a solid field one above the other, nothing on the photo). **Show the miles**: every ride
  file they pick drawn as its outline, the miles added up as a whole number. A post (1080 × 1350) and a Story
  (1080 × 1920, top 200 / bottom 330 clear) of each; a phone gets the share sheet, a desktop a download.
- **Nothing is uploaded, stored or sent**: no form, no fetch, no storage (`tools/test/toolkit.test.js` fails on any of
  them). The page, its closing note and `/privacy/` all say so; keep the three in step. Ride files go through
  `BRIEF.parseAny` (export-and-drop, never an API, §10); the mark's paths are `BW.MARK` from `/brief/bw.js`, never a
  third copy. The mark still only spells cycle for; the rider's word is a type plate.
- The page raises no money and takes none: a rider's link is their own page on their ride's site.
- "How to ask" is the three stage-03 guides. Robert's own words on asking go there or here when he writes them; never
  written for him (§4).
- Not built: anything for the orgs (wait until riders use it), a QR, saved drafts.

### Mile-updates email — retired (Oct 9, 2026)
Robert isn't emailing from the site. The footer signup is gone and `submission-created.js` no longer
sends a welcome. `email/mile-updates.html` stays as a template only. Old `waitlist` submissions are
still in Netlify (Forms) if he ever wants them; don't email them without his say-so.
`cycleforchange.org` has no mail records (no SPF, DKIM, DMARC or MX) — it can't send or receive mail.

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

## 7. Search and the Search Lab

- One target query per page: in the `<title>`, the `<h1>` and an `<h2>`. Titles fit 60
  characters (`head()` drops the brand suffix when it won't fit).
- Event markup only for a date still ahead, and never for a red-flagged, hidden or one-source ride. An
  amber flag (the host's page wording moved, a time went missing) keeps the "confirm with the host" nudge on
  the page and keeps the Event: the markup says what the page says (Oct 18, 2026, Robert's OK — 174 pages,
  Critical Mass London among them, had a date on the page and no Event while their amber flags waited for
  a re-check). The rides rebuild runs daily (`rides-weekly-rebuild.yml`) so next-ride dates stay current.
- Real `<meta name="description">`, `<link rel="canonical">`, clean heading order, descriptive
  `alt` on every image.
- **Ride pages answer first** (Oct 25, 2026, the 500K plan): the description leads with when, from where and cost
  (`answerDescription()` in build-rides.js) — a ride on a monthly rule with its next date ("Next ride Fri, Oct 30, 7:30 pm
  GMT from South Bank…"), a weekly ride with its day and time, which never go stale in a snippet; then the kind of ride,
  distance and pace, and the checked date. Monthly-rule rides put "next <Mon D>" in the `<title>` when it fits; a name
  that already says the city doesn't repeat it. Only what the page says.
- A short quotable answer near the top (`.fn-lede` / `.lede`) so assistants can cite it.
- JSON-LD matches the page (field notes: `BlogPosting`, author Robert Castan, publisher Cycle for
  Change). Nothing in the LD that isn't on the page.
- New URLs go in the right sitemap (`sitemap-pages.xml`, `sitemap-events.xml`, `sitemap-calendar.xml`,
  `rides/sitemap.xml`). A redirected URL never sits in a sitemap. `/sitemap.xml` is the index, written from its
  children by `scripts/sitemap-index.js` (each child's lastmod = the newest inside it; every generator runs it at
  the end, Oct 25, 2026). Never hand-edit it.
- Prefer fewer, fuller pages over more, thinner ones. Single-ride pages earn most of the clicks;
  thin city and filter pages earn almost none.
- **AI search is welcome** (Oct 18, 2026): `robots.txt` names the AI crawlers (GPTBot, OAI-SearchBot, ClaudeBot,
  PerplexityBot, Google-Extended, Applebot-Extended…) with an explicit Allow — the competitors block them, and the
  directory is meant to be the cited answer. `/llms.txt` and `/feed.xml` come from `scripts/build-signals.js`; every
  page's `<head>` links the feed. A free ride's Event carries an `Offer` at 0 (`offersLd()` in build-rides.js); an event page's Event carries Offers only from `offers` in its data (the organizer's published price, currency and on-sale status for that edition, `offersLd()` in build-events.js; Nov 24, 2026, after Search Console flagged bare Offers for missing price, priceCurrency and availability) and none when the price isn't known; the
  hubs (`/towns/`, `/field-notes/`, `/tonight/`) carry CollectionPage / WebPage markup. `/tonight/` gets a crawlable
  "Evening rides, by city and day" block (the directory's six cities, rides from 5 pm) written by build-rides.js between
  the `evenings` markers in `cfc-site/tonight/index.html`.
- **IndexNow** (Oct 21, 2026): after every production deploy, `netlify/functions/deploy-succeeded.js` reads the live
  sitemaps and sends Bing (and the other IndexNow engines) the URLs whose lastmod is in the last two days, plus `/`,
  `/rides/`, `/events/2027/` and `/tonight/`. Bing feeds ChatGPT search and Copilot. The key is public by design:
  `cfc-site/02fdf11f9a0f2fd20baefc2d59a0addc.txt` — never delete or rename it. Rules in `netlify/functions/lib/indexnow.js`;
  by hand: `NODE_USE_ENV_PROXY=1 node tools/indexnow.js --dry-run` (or `--all`, `--since <date>`). Only our own sitemap
  URLs are ever sent. Google doesn't read IndexNow; it reads the sitemaps. Tests: `tools/test/indexnow.test.js`.
- **Search Lab** (`seo/README.md`, `seo/crawl.mjs`, `seo/keywords.json`): every PR that changes
  public pages gets one line in its description —
  `Search Lab: <what should move> · <which measure> · read <date>` (2 weeks out for indexing, 4
  for rankings). The Monday run reads these.

### Analytics
- Google Analytics 4, property "Cycle for Change", measurement ID `G-DWNR81WXS3`. The tag is added by
  **Netlify snippet injection** (Site settings → Build & deploy → Post processing), not by the repo —
  don't add a second copy. Search Console: the `https://cycleforchange.org/` URL-prefix property.
- Key events, sent from `/chrome.js` and `/home.js` via `cfcTrack()` only when `gtag` exists:
  `sign_up` (retired with the signup, Oct 9, 2026), `org_ride_click` (a tap to RunSignup / one·n·ten / the Center /
  SFAF), `ride_host_click` (a tap out to a group ride's host), `finder_click` (a homepage finder
  tile: `group_rides` or `events`), `ride_bar_click` (a tap on the Ride with me bar). No personal data in any event.

## 8. Rider pages — CONCEPT ONLY, do not build (Oct 4, 2026)

Robert's idea: riders post a ride (ride file, photos, a clip, a few words) in two minutes, it lands
on a rider profile, bots stay out, Google trusts it. **Nothing is built and nothing ships until he
says so** — this note is here so rides/towns work doesn't contradict the plan.
- Plan: "CFC Ride Profiles — Concept" (https://claude.ai/code/artifact/bae9be7e-9c4e-4ffc-967b-a68da75a93f6);
  mockup: https://claude.ai/artifact/16m6iotqqBvnNqUMHvkGZP
- Pages would live under `/riders/<handle>/` and `/riders/<handle>/<date>-<slug>/`. `/rides/` stays
  the group-ride finder. Sign-up open to anyone 18+. Other riders' miles show only on their own
  profile; the 10K stays Robert's.
- When built: **no Strava API data on any public page or through any AI step** (Strava API Policy
  §2.3, §5.3, §6.2) — Garmin Connect Activity API (credited) or a dropped .fit/.gpx; Strava is a
  plain link out. Ride pages noindex until the rider is Verified/Known and the page has their own
  words or photos; rider links `rel="ugc"`; rider text never machine-written. Privacy by default:
  first/last half mile cut, home zones, date only, location stripped from media, Garmin rides
  arrive as private drafts.
- Open: apply to the Garmin Connect Developer Program under Cycle for Change LLC when he's ready.
  Moving the live counter to Garmin settles §2.3 for it too.

### Training (`/training/`, Nov 23, 2026) — the first built piece of this section
Robert, Nov 23, 2026: "a complete separate login for this, cycleforchange.org/training … after we get it done, present it
to Benson and see if he would like to use that". For him first, then maybe others (his answers the same day: who signs
in at first is him and John; it links his TrainingPeaks plan, his rides off his Garmin and his 2027 events).
- **A private tool, not a page of the site**: `node scripts/build-training.js` → `cfc-site/training/index.html` (its own
  `training.css` / `training.js`, no site chrome, like `/ride/`; `V` in the build script). noindex by meta and header,
  never in a sitemap, the nav or llms.txt. build-calendar.js runs it at its end, because the page carries the rides he's
  doing (chrome.js `RIDING`) for its "Next on the calendar" row.
- **Two invited people, no sign-up.** `netlify/functions/training.js` (behind `/api/training`) and
  `netlify/functions/lib/training.js`: Robert (athlete) and John Benson (coach: sees Robert's week, writes the week's
  note, changes nothing else). An invite is a private link, `/training/#invite=<key>`; only each key's SHA-256 is in the
  lib (the repo is public). The links are in Robert's hands and the claude.ai project doc "training-login" — never in the
  repo, a PR, an issue or a log. Opening one sets that person's password (scrypt, salted) and signs them in; a new
  link is a new key and a new hash in `USERS`. Sessions are a cookie (HttpOnly, Secure, SameSite=Lax, 30 days) whose
  hash is what the store keeps. Eight wrong passwords in fifteen minutes and that name waits.
- **The plan comes from TrainingPeaks' own calendar feed** (their Settings → Account → Calendar link, a premium
  feature: 5 days back, 14 ahead). Robert pastes it on the page; the server keeps it, reads it at most every 15
  minutes, and never sends it back to a browser. Only `https://…trainingpeaks.com/…` is taken (`feedUrl()`), so the
  function can't be pointed anywhere else. A workout's words are shown as written, never rewritten or summarised.
- **Rides come from files, never Strava** (§10 and the rule above): the file off his Garmin is read in the browser by
  `/brief/engine.js` (`parseAny`) and only the day, miles, moving time, climbing and the file's name are saved. The
  one Strava number on the page is the site's own count from `/api/strava`.
- Storage: Netlify Blobs, store `training` (previews: `training-preview`); the keys are listed at the top of the lib.
  `/privacy/#training` says what's kept; keep the two in step. Tests: `tools/test/training.test.js`.
- **The training team** (Nov 23, 2026; Robert: "Create a team of specialists, writers, trainers, all of it … We need to
  design the best. I think this could be an app in the future"): eleven agents in `.claude/agents/` (`training-lead`,
  `coach-desk`, `athlete-experience`, `coach-experience`, `data-integrations`, `metrics-analyst`, `training-writer`,
  `privacy-security`, `app-architect`, `training-critic`, `training-lab`; roster in `.claude/agents/README.md`). The bar,
  the core tasks, the ten-line score and the build order are `research/training/TRAINING.md`; `/training` runs a pass.
  The product carries a coach's plan; it never makes one, never gives health advice (§4), never borrows another
  product's named score. The team is **The Rollers** (Robert, Nov 23, 2026: "I trust the team to choose"; the lead's pick).
- **Not built:** other riders' accounts, a rider's numbers on a ride page ("Add your ride" on the Nov 23 canvas),
  sending a workout to a bike computer, anything public. Each waits for Robert's word.

### The dashboard (`/dashboard/`, Nov 29, 2026)
Robert, Nov 29, 2026: "I would just like to go to cycle for change, open up a dashboard through the website, and that
has everything that you've made … it gets mixed in with all my personal photos"; "one login for access to all of the
dashboards … organized on one page in blocks … I wouldn't wanna go more than like 6 to 8 blocks".
- **A private tool, not a page of the site**: `node scripts/build-dashboard.js` → `cfc-site/dashboard/index.html` (its
  own `dash.css` / `dash.js`, no site chrome; `V` in the build script; build-calendar.js runs it at its end). noindex by
  meta and header, never in a sitemap, the nav or llms.txt.
- **One login: it is `/training/`'s.** Same password, same cookie (`lib/training.js`). Robert only; the coach's sign-in
  opens `/training/` and nothing here. Don't add a second sign-in for a new private page: put it behind this one.
- **Blocks, eight at most** (his number). The blocks and the links inside them are in the store (`doc/blocks`), never
  in the repo or the page's files: both are public and some links are his private tools (one is the Regroup read, §
  above: never named on the site). Change them with `tools/made-put.py --blocks blocks.json`, no deploy needed.
- **Made** is the first block: every post, reel and graphic Claude makes goes there with `tools/made-put.py` (title,
  kind, caption, files; `--ask` when it needs his OK). He opens it, shares it from the page (the phone's share sheet)
  or saves it to Files; nothing has to pass through Photos. His answer on an `--ask` piece comes back in
  `tools/made-put.py --list` (`ok`, `said`). Stand-ins and tests never go to the live store.
- **Content approval** shows, in this order: rider reviews (§6), video OKs (§5), check-ins and routes (the private
  inbox, §6), the `--ask` pieces he hasn't answered, and the repo's open pull requests (read in his browser from
  GitHub's public API). A review he posts goes on the site within a day through the hourly job (§6), at once if a
  `GITHUB_TOKEN` is ever set in Netlify.
- **Master list**: the claude.ai project doc "master-list" is the master; `tools/made-put.py --master` puts a copy here.
- `netlify/functions/dash.js` (behind `/api/dash`) and `netlify/functions/lib/dash.js`. The uploader's key is only its
  SHA-256 in the lib; the key is a file on Robert's Mac (`.git/cfc-dash-key` in his copy of the repo, untracked), so
  `made-put.py` runs there. Never in the repo, a PR, an issue, a log or a chat; never print it.
  Files are stored in parts of 3 MB (a function call carries 6 MB). Storage: Netlify Blobs, store `dash` (previews:
  `dash-preview`); the keys are listed at the top of the lib. Tests: `tools/test/dash.test.js`.
- **Not built:** adding a file from the page itself, live numbers inside the Social and SEO blocks (they link to the
  trackers), merging a pull request from the page.

### The whole map (`/map/`, Dec 1, 2026)
Robert, Dec 1, 2026: "Can we turn this into a page on the website and it has a password to get in then I could just
give Steve but this is all he can see."
- **One page, one password of its own.** It shows what was built from June 1 to Dec 1, 2026 (the counts, the ride dot
  map, the eight parts, the teams, the schedule, the timeline, his dated 2027 rides). The password opens this page and
  nothing else: it is not a sign-in, it has no cookie, and it is no part of `/training/` or `/dashboard/`. This is the
  one exception to "don't add a second sign-in": it is for someone outside, who must not get his login.
- **The file is ciphertext.** The repo and the site's files are public, so `cfc-site/map/index.html` is the lock screen
  plus the page encrypted (AES-256-GCM, key from the password by PBKDF2-SHA256, 600,000 rounds). The browser decrypts
  it; the tab remembers the password until it closes (`sessionStorage`). `tools/map-lock.js` + `tools/map-lock.html`
  make it: `MAP_PASSWORD='…' node tools/map-lock.js <plain.html>`. **The plain page and the password never go in git,
  a doc or a log.** The plain page's source is the claude.ai artifact "Cycle for Change, the whole map"
  (https://claude.ai/artifact/BPR8mAFkg5TSrmf61UDgTK); for the site it loads Overpass from `/fonts/`, not Google.
- noindex by meta and header, never in a sitemap, the nav, the footer or llms.txt. No generator touches it. To change
  the password or the page, run the tool again and commit the new file; the old password stops working on deploy.
- Its counts are a snapshot read from this repo on Dec 1, 2026 (the page says so). It leaves out the mile count (§10),
  canceled rides and anything private.

### Off-bike 2027 (`/offbike/`, Dec 21, 2026)
Robert, Dec 21, 2026, on the apparel concepts Cadence drew (218 of them, from the first mockups to the pop-up
candidates): "This should be on the site … I just wanna password … I would love to share this so that I can get it
figured out before the first of the year." The people he invites go through every piece one at a time, Pass, Maybe or
Keep; the tally is his alone. **Not a store**: no prices, sizes, ordering or checkout, and nothing on it is approved to
be made.
- **It asks about the newest 36 only** (Robert, Dec 21, 2026, the same afternoon: "That page is too complicated … leave
  all the rest in the archive"; asked which, the newest sets, "if 36 matches better, do 36"; same address, "I don't
  want a new page"). Vote and "All 36" carry the pop-up, minimal and experimental sets (`NEWSETS` in `offbike.js`;
  `DROP` takes one out by id). The other 182 are the **Archive** tab: looked through by set, no Pass, Maybe or Keep,
  no note. Results rank the 36 only. No status filters.
  In "All 36" the experimental set is two rows, Experimental · CFC (12) and Experimental · HAÜS (8) (Robert, the same
  day: "I want the experimental ones to haus and cfc in the designs").
- **The collaboration set comes first** (Robert, Dec 21, 2026, sending Cadence's twelve CFC × HAÜS pieces, J01 to J12:
  "this is what it loads", for the two people at the shop he is sending it to). The catalog is 230; the set is `joint`
  ("CFC × HAÜS"), first in the catalog so Vote and "All 48" open on it; the page asks about 48 (12 + 36) and the
  Archive is still 182. The two earlier both-name pieces (X01, X02) stay in the Archive. These are concepts: using the
  shop's mark on anything sold needs the shop's yes first. `pack.js` keeps the salt between packs, so adding artwork
  under the same code leaves people signed in.
- **Every piece is asked about again** (Robert, Dec 21, 2026, the evening; asked which pieces should go back into the
  vote: "Everything", and "not lose what people have voted on and left comments"). `ASK_ALL` in `offbike.js` is the one
  switch: Vote and "All 230" carry the whole catalog, the collaboration set still first, and the Archive tab is gone
  while nothing is archived. Answers and notes are kept by piece id (`v/<random id>`), so what anyone gave before, on
  any piece, is still theirs and still counts; Results rank all 230. `NEWSETS` stays for the day he narrows it again.
- **A private tool, not a page of the site**: `node scripts/build-offbike.js` → `cfc-site/offbike/index.html` (its own
  `offbike.css` / `offbike.js`, no site chrome; `V` in the build script). noindex by meta and header, never in a
  sitemap, the nav or llms.txt.
- **One code for everyone, no name** (Robert, Dec 21, 2026, a few hours after launch: "Early leaks don't matter, and I
  don't want people to have to use their name, just a simple 2027 is the code"). The code is 2027 and can be said out
  loud; it is a courtesy lock, not a secret (four digits against a public repo can be guessed). Each browser makes
  itself a random id and its answers are kept under that, so a person's place is saved on that phone only; Results
  lists them as Person 1, 2, 3. It runs on trust. **This is the one private page that doesn't use `/training/`'s
  sign-in**, because its readers aren't him; its **Results tab does**: it shows only when he is signed in on
  `/dashboard/`, never with the code.
- **The artwork is locked in the repo** (the repo is public): `tools/offbike/pack.js` seals the catalog and the source
  sheets into `cfc-site/offbike/art/*.bin` (AES-256-GCM) with a key made from the password (PBKDF2, 600,000 rounds);
  the page opens them in the browser. Half of that key is the pass the page shows `/api/apparel`; only its SHA-256 is in
  `netlify/functions/lib/offbike-gate.json`. **The readable sheets and `catalog.json` are never in the repo, a PR, an issue
  or a log.** A new code or new artwork: `OFFBIKE_PASS='…' node tools/offbike/pack.js <folder>`, then the build, commit both.
- Storage: Netlify Blobs, store `apparel` (previews: `apparel-preview`): `v/<random id>` = the answers and notes, when
  saved; no name. Nothing else. Rules in `netlify/functions/lib/apparel.js`; tests
  `tools/test/offbike.test.js` (they fail if a readable sheet or the catalog's words reach the page).
- **Its words are his approved screens** (Dec 21): "Vote", "Help pick the pop-up." Those are about shirts on this page
  only; §4's never-list still holds everywhere else (nobody votes or picks anything about the miles or the orgs).
- The HAÜS pieces are concepts drawn at his ask; §5's rule stands on the public site (a credit, never a co-brand).
  Pieces carrying "It changed me." are flagged "Copy to be replaced"; archive pieces say they'd be redrawn.
- `/privacy/#offbike` says what's kept; keep the two in step.
- **Final picks** (Dec 26, 2026; Robert sent the two approved mockups with a build note): a compact "Final picks"
  section over the All view's rows (`#oFinal`, filled by `offbike.js` once the code has opened it): two cards, the crew
  first and the tee second, one column on a phone and two from 640, each opening the page's own viewer with no Pass,
  Maybe, Keep or note. **They are his selections, not the result of a vote**: no part of the catalog, no id, no answer,
  so every count, answer, note and saved place is untouched and Results never lists them. Their pictures and words
  are locked like the rest: `OFFBIKE_PASS='…' node tools/offbike/picks.js <folder outside the repo>` (a `picks.json` and
  the supplied 640 and 1254 WebP files with the JPEG as fallback, sealed as supplied, never redrawn or cropped) →
  `cfc-site/offbike/art/f-picks.bin` and `f-<key>*.bin`. Running it again replaces them (never a second copy);
  `pack.js` leaves them alone on a catalog repack, but a new code or a new salt needs `picks.js` run again. A card asks
  for one picture, sized to the card. Mockups only: no price, size, date or ordering. Tests in `tools/test/offbike.test.js`.
- **The files for Benson** (the same day; Robert, saying yes to the merge: "make it easy for benson to get the files he
  needs"). A final pick's viewer has **"Download this picture"** for anyone in with the code: the lossless original
  (`f-<key>-src.bin`, the 1254 PNG as supplied), opened in the browser and saved as `F01-<name>.png`; nothing is sent.
  For him signed in and for the browser holding the designer's link it also has **"Size it in the studio"**: each pick
  has a code (`F01`, `F02`, in `picks.json`) and goes on the studio shelf under it, once. The studio adds the picks to
  its own copy of the vote page's list (`finals()` in `designer.js`, each on a sheet of its own), so a final pick is a
  piece like any other there: its picture, the download, the cut-out on the right garment, Make the file, the printer
  step. The codes are in no catalog, so nothing can be answered about them. Vote page `V` 9, studio `V` 14.
- **Four final picks** (later the same day; Robert, sending two more mockups: "These two need to go to the final page
  for benson"): F03, the helmet tee, and F04, the rider crewneck, after F01 and F02, the same card and the same files.
  Their originals are 2,508 px, so the list carries each original's own size (`srcSize`, read off the PNG by
  `picks.js`) and the studio lays the pick's sheet out by it; the page's pictures are still 640 and 1254. All four are
  on the studio shelf as "FINAL to order" with his note. Vote page `V` 10, studio `V` 15.
- **F03 shows front and back** (Dec 27, 2026; Robert, on the helmet tee: "This needs the haus on the back and watch it
  happen on the sleeve", then, shown that: "The helmit nees to be on tye front with cfc upand down and house on the back
  warch it happen stays"). Front: the helmet, moved up, with cycle for turned to run up the left chest. Back: HAÜS
  across the shoulders. The "Watch it happen." tag is on the left sleeve (it left the hem). The picture is one square
  with both views, made from his own mockup (the prints and the tag are the mockup's own pixels, moved or turned; the
  cloth under them filled from the shirt's own cloth; the back is the same shirt mirrored with the neck closed). It is
  a mockup of where things go, not print art. Only F03's picture and words changed; the other three picks were
  re-sealed as they were. **The chest logo is cfc** (the same evening; Robert picked a tonal cfc from a round of logo
  studies, "3 is it now apply our font", then "apply this to helmit shirt"): the c and f lifted from the mark's own
  traced letters (the c twice), a shade up from the cloth, with a small plate in the tee's own coral, running up the
  left chest where cycle for ran. It is a study on a mockup: the mark on the site still only spells cycle for (§3).
  Vote page `V` 14. **Layout 5, no tag** (later that evening; shown ten rearrangements of the same four pieces with the
  salmon swapped for mint, Robert: "5 is good no watch it happen"): front, HAÜS over the helmet; back, the tonal cfc
  just below the neck with a mint plate (#9CF09A, the 2027 look's mint, in place of the tee's coral; it ran up the
  spine for a few minutes, then Robert: "the CFC is good just below the neck"); the "Watch it happen." tag is off the
  tee. Same four-piece source, same method. Vote page `V` 17 (after main brought F05 in; all five picks re-sealed, F05 as it was).

### The off-bike studio (`/offbike/studio/`, Dec 21, 2026)
Robert, Dec 21, 2026: "there's got to be some sort of program that helps you put together sizing of the iron-on stencils
… design one that we can use ourselves … hosted on the website, just like we did the pop-up logo design page."
- **A private tool, not a page of the site**: `node scripts/build-offbike-studio.js` → `cfc-site/offbike/studio/index.html`
  (its own `studio.css` / `studio.js`, no site chrome; `V` in the build script). noindex by meta and by `/offbike/*`'s
  header, never in a sitemap, the nav or llms.txt. **No code to get in**: it holds nothing private (the mark, and
  whatever file he adds, which stays on his phone). The off-bike artwork stays locked on `/offbike/`; the studio opens
  it only inside the designer side, in the browser, with the pop-up's own code (below).
- **What it does**: pick a tee, sweatshirt, hoodie, bottle or cap, a size and a color (or type the two measurements);
  drop the mark (one line or stacked) or his own file on a usual spot (left chest, center chest, full front, hem tag,
  back neck, full back; one side, both sides or all the way around a bottle; a cap's front panel); drag, pinch or step
  it by the quarter inch. Every number is inches laid flat: width, the art's top below the collar seam, off center in
  the wearer's left and right. It warns on a soft file (under 150 dots an inch at that width), a width outside the
  usual range, art on a hoodie pocket or near a side seam. "The same look on every size" scales the width with the chest.
- **What comes out**: the placement card (1080 × 1350, the picture and every number), the art at true size in three
  files (Robert, Dec 21, 2026: "I just need a vector file for each graphic. SVG, PNG, PDF"): an **SVG** and a **PDF**
  that stay vector when the art is (the mark, or an SVG he added: `pieceSvg()`; the PDF is made in the browser by the
  site's own copies of jsPDF and svg2pdf.js in `studio/vendor/`, loaded only on that tap), and a **PNG** that
  carries its own size (`withDpi()` writes pHYs; 300 dots an inch unless the phone can't hold it). A PNG or photo he
  added rides inside the SVG and PDF as a picture, and the page says so. All three mirrored on ask, and
  print sheets at true size on Letter, A4, Tabloid or A3 with a 1 inch check (`pack()`; a piece too big says so).
- **Nothing is uploaded by the studio itself**: no fetch, no form in `studio.js` or the page (`tools/test/offbike-studio.test.js` fails on either; the designer side below is the one exception and has its own rules). A file is read in
  the browser and kept in IndexedDB, the layout in localStorage. `/privacy/#studio` says so; keep the two in step.
- The sizes are typical unisex blanks and the spots are common shop starting points, both said as such on the page;
  the garments are flat drawings. Heat, time and pressure are never given: they come from the transfer's maker.
- The mark's paths reach the page from `scripts/mark-2027.js` through the build (`window.CFC_MARK`); after a change to
  the mark, rebuild this page too. The look is `/offbike/`'s own tokens, nothing new (Directive 011).
- **A finished pop-up piece is a vector master** (the same ask): redrawn as an SVG with its lettering turned into
  outlines (Overpass set by HarfBuzz, never live text, so a printer needs no font), added to the studio as that SVG.
  Every other format comes out of the studio from it.
- **The designer side** (Dec 21, 2026; Robert: "What if I want my designer to be able use the website like a tool",
  then, asked who: "Its benson he is great ok make this work"). "The pieces", at the top of the same page, shut until
  it is opened: a shelf of the pieces kept from the pop-up, each with a code and a short name. The designer opens one,
  adds its **master art** (an SVG; the page checks it for pictures inside, live lettering and its colors), sets it on
  the garment with the studio's own controls, **saves that layout to the piece**, takes the **printer pack** (the piece
  at every size as SVG, PDF and PNG plus the numbers, one zip made in the browser) and **sends it to Robert** with a
  note. Robert approves it or sends it back with what to change; an approved piece is locked until he opens it again.
  Only he approves, reopens or removes. He also sees "Kept on the pop-up" (pieces with a Keep, most kept first) to put
  on the shelf: the tally stays his, the designer never sees it.
  - **Who gets in**: Robert by `/training/`'s sign-in (the dashboard's; the coach's opens nothing here) and the
    designer by a private link, `/offbike/studio/#designer=<key>`. Only the key's SHA-256 is in
    `netlify/functions/lib/studio.js` (`DESIGNER`); the link is in Robert's hands and never in the repo, a PR, an issue
    or a log. A new link is a new key and a new hash. The 2027 code opens nothing here.
  - `cfc-site/offbike/studio/designer.js` (by hand) is **the one script on the page that talks to the site**, only to
    `/api/studio` (`netlify/functions/studio.js`), and only once the link or his sign-in has opened it; `studio.js` still
    sends nothing (it hands designer.js what it needs as `window.CFCStudioPage`). A plain visitor's page makes no call.
  - Storage: Netlify Blobs, store `studio` (previews: `studio-preview`): `p/<id>` the piece (code, name, where it
    stands, the saved layout, the note and the reply), `a/<id>` its master art as SVG text. Master art is refused, never
    repaired, if it carries a script, an event handler, a foreignObject or a link to a file somewhere else. The readable
    pop-up catalog still never comes here: a shelf piece is a code and a name someone typed, and art the designer drew.
  - `/privacy/#studio` says what the designer side keeps; keep the two in step. Tests:
    `tools/test/offbike-designer.test.js`.
  - **Made easy for two** (the same evening; Robert: "We work really close together so i want everything fixed and
    easy to use for both thats tye goal easy colaberation"). **From the vote page in one tap**: a piece's pop-up on
    `/offbike/` has "Size it in the studio" (`#oStudio`, shown only to him signed in and to a browser holding the
    designer's link, never to a voter); it puts the piece on the shelf (a code already there is that piece, never a
    second one) and opens `/offbike/studio/#piece=<id>` on it. **The pop-up's picture shows on the piece**, front and
    back, with its garment and note: opened in the browser from the locked files in `/offbike/art/` with the pop-up's
    own code (kept by that browser once the vote page has been opened, else asked for once; `window.OFFBIKE` on the
    studio page is the pop-up's public salt). This is the one place the studio opens the pop-up's art, only inside
    the designer side; nothing readable goes to the server, the repo or a log. A piece with no layout starts on the
    garment the pop-up names. **Notes are one thread** on each piece (`msgs`: "robert" or "designer", the kind, the
    words, when; 60 kept): either of them adds a note any time (`say`), and send, send back and approve write into
    it; sending back needs a note and sets the piece to "Back with changes". **A picture works as art** (PNG, JPEG or
    WebP, about 3 MB, drawn down in the browser if heavier) so sizing can start before the vector exists; the page
    says it is a picture and gives its dots an inch at the width set. **Whose move it is** leads the shelf ("Your
    move"), and "Pieces" in the header is the door and carries the count. **The dashboard** counts pieces waiting on
    him in Content approval and lists them ("Apparel pieces from the designer"), each a link that opens the piece.
  - **In plain words, one step at a time** (later the same evening; Robert: "Make it extremly intuitive like for like
    just a normal person"). The shelf is cards: the piece's vote-page picture, its name, its code and where it stands in
    plain words by who is reading ("Your turn", "Waiting on Robert", "Benson is working on it", "Approved. Ready to
    print.": `plain()`); the two of them are "Robert" and "Benson" on the page, and your own notes say "You". An open
    piece takes the page over (`body.d-open`: the studio's opener and the shelf step aside, "All pieces" goes back)
    and runs as numbered steps: 1 The design, 2 Pick what it goes on, 3 Put it on, 4 Send it, 5 One file at a time.
    One pink line under the name says what to do now, and **a bar at the foot always carries the one next button**
    (`nextStep()`: Add the design, Pick where it goes, Send it to Robert; for him Approve it with Ask for a change
    beside it; Download the print files once approved). **There is no save button**: the layout saves itself a moment
    after anything on the garment changes (`studio.js` calls `CFCStudioPage.onChange`; the bar says Saving, then
    Saved), and Send saves first. In a piece the studio's own art chooser is hidden (the design is the piece's), and
    "Where" waits for the design. The words: "the design" (never master art), "print files" (never printer pack),
    "the vote page" (never the pop-up). An empty shelf says how to fill it and links the vote page.
  - **The picture as a file** (Dec 21, 2026; Robert: "He needs the files so he can edit"): a piece's vote-page picture
    has "Download this picture" under it (front or back), cut from its sheet in the browser at the sheet's own size and
    handed over as a PNG. It is the only file a pop-up piece has until someone draws it; the step-one line says so.
    Nothing is sent. `V` 6.
  - **One piece on the garment at a time** (Dec 21, 2026): opening a piece takes any other shelf piece's art off the
    drawing (each layout is saved with its own piece), so two designs never show on one shirt. `V` 7. The first two
    vector designs (07, J01) were drawn as SVG with outlined Overpass and loaded onto the live shelf the same evening;
    their source is outside the repo.
  - **Every piece opens on its shirt** (Dec 21, 2026; Robert: "I want everytging perfect so can you redesign it that
    way"). A piece with no drawn design opens with its vote-page picture cut out (`cutout()` in designer.js: the wall,
    the garment, its cloth color from the sleeves and hem, the ink that isn't cloth) and set on the right garment in
    the picture's own cloth color, at the width and drop the picture shows against the body (`standFor()`,
    `setStand()`). It is made in the browser from the locked sheet and never sent or kept; the page says it is for
    size and place only and can't be printed, and Send still needs the drawn design. Opening saves nothing; a change
    saves the layout, and the drawn design takes that layout over when it is added. About six in seven pieces cut
    cleanly (197 of 230 on Dec 21); a bone tee on a bone wall or a tiny mark gives nothing, and those keep the
    download-and-add path. **Colors of a drawn design change in the studio**: each color in an SVG design is a swatch
    under "The design"; a new color rewrites that fill or stroke (`recolor()`) and saves the design. `V` 8.
  - **Make the file** (Dec 22, 2026; Robert: "push a button and it creates the file we use so that we can start to edit
    it instead of you checking to see if anything's on the shelf"). A piece with no design has one button, in step 1 and
    on the foot bar, for both of them: the vote page's picture is cut out (`cutout()`), drawn up to about 1,400 px and
    traced in the browser (`trace()` in designer.js: up to six flat colors, a shade of the same ink and an ink-and-cloth
    edge folded into their color, cloth in shadow dropped, each color's outline followed and smoothed into curves, one
    path a color), saved as the piece's design (`art.made: "trace"`) and handed over as `<code>-design.svg`. It is a
    start to edit and the page says so on the piece ("Made from the vote page's picture…"), never "Good file". **What it
    can't draw it says plainly** (`TRICKY`: shading or more colors than flat shapes hold, crumbs, too much detail, a cut
    that fails) and asks for a clean redraw instead of saving a bad file. It can't tell when the cut has lost part of a
    design (a garment photographed at a tilt, a bone tee on a bone wall): the person checks it against the picture,
    which sits above it. On the 218-piece catalog of Dec 21: 31 gave no cut, 11 were called tricky, the rest drew;
    the newer sets draw well, the old photo-style archive pieces often don't. "Download the design file" hands over
    any SVG design as it stands. `V` 9.
  - **A clean redraw** (the same ask): "Ask for a clean redraw" on a piece with no design or a traced one (or the
    button asks by itself, with the reason). The piece carries `redraw: { at, by, why }`, the shelf says "Waiting on a
    clean redraw", and a file added by hand or "Take the ask back" ends it. **The redraw check** is a scheduled Claude
    task with a key of its own (`DRAWER` in `lib/studio.js`, only its hash; the key lives in that task): it may list the
    waiting pieces, read the design on one and put an SVG on one, nothing else, and never on an approved piece.
    `tools/offbike/redraw.js` is its hands (`list`, `get <id> <folder outside the repo>`, `put <id> file.svg`): the
    sheets it opens go to a folder outside the repo and never into git. A redrawn file is `art.made: "redraw"`, shapes
    only (lettering as outlines), with a note on the thread marked "Claude"; the piece stays a draft for the two of
    them to check. `/privacy/#studio` says all of it.
  - **For the printer** (Dec 22, 2026; Robert: "we could just put in their information and what they ask for, and then
    it gives them specifically what those printers need … easy … at the end"). Step 5 of an open piece, once it has a
    design and a place (step 6 is the old "One file at a time"): pick a printer, tap "Make their files", get one zip made
    that printer's way with a read-me of the sizes, how many, where to send it and what they asked. A printer is a name,
    the file types (PNG, PDF, SVG), the PNG's dots an inch, mirrored or not, see-through or white, space around the
    design, every size or only the one set, a start for file names, where the files go and a note (`cleanPrinters()`
    in `lib/studio.js`, twelve at most, kept at `doc/printers` so both of them see one list; ops `printers` and
    `setprinters`). Two starting points until they save their own: "Printed transfers" (PNG, 300) and "Cut vinyl" (PDF
    and SVG); what a printer takes is the printer's to say. Space and a white ground are added round the same shapes
    (`frameSvg()`); a PNG too big for the device's canvas steps its dots an inch down (`fitDpi()`: about 16 million
    dots on a phone, 64 on a computer) and the read-me and the page say so. An approved piece's foot button is "Make
    the printer's files". Nothing is sent to a printer by the site. Not built: Illustrator or EPS files, Pantone or CMYK
    conversion, many pieces laid out on one roll. `V` 10.
  - **Tested and fixed** (Dec 22, 2026; Robert: "make a couple agents that goes and use the systems and report any thing
    that was not working", then "I would rather get this cleaned up and super usable"). Two testers walked the vote page
    and the studio at phone size; what they found is fixed and held by "what the testers found on Dec 22 stays fixed" in
    `tools/test/offbike-designer.test.js`. The rules that came out of it: **opening a piece puts the site's saved layout
    on the garment**, never the one this device remembers, unless this device has a change still waiting to send
    (`dirty`, kept in localStorage as `cfc-studio-unsent`); **the foot bar says Saved only when the site has what is on
    screen** ("Not saved. Trying again…" on a failure, another try every few seconds, when the connection returns and
    when the page closes); **an approved piece's controls are off** (`lock()`, `inert`); an empty garment is saved, so
    "Take it off" stays off (`laid()` in `lib/studio.js` is the test for a layout that can be sent or approved); the
    designer moving, recoloring or swapping a sent piece takes it back from Robert and says so, and "Take it back" does
    it on purpose (`unsend`); Robert can add, place and approve a piece on his own; in an open piece a spot moves the
    design (a second copy is "Add a second spot") and the design follows a change of garment (`B.onProd`); a vector
    design's PNG is drawn from the SVG at the size asked; a heavy photo goes in as a JPEG that fits; the cut-out drops
    sleeve-shadow specks at its edges and says when a hem label or second block was left out; the shelf is read again
    every half minute, so the other person's note or change shows without a reload; the browser's Back closes a piece;
    a code the vote page doesn't have is refused; the printers list is read again before one change is saved; Person 1
    stays Person 1 in Results (`first` on a voter's record). "Download the print files" is gone: For the printer is
    the one way to a zip. `V` 11. A second pass of the testers added: Robert approves the version his page read (`at` goes with approve; the site answers "changed" and he looks again), a waiting change is dropped when the piece has moved on since (`dirty` holds the piece's `at`), and the vote page's picture goes back on a piece with no design each time it opens.
  - **Several designs on one piece** (Dec 22, 2026; Robert: "he should … be able to have the ability to pull multiple
    designs into any piece"; asked how: mix any). A piece keeps its main design and up to five more (`more`, `a/<id>.<n>`,
    `MAX_MORE`): "Add another design" (a file) or "bring one in from another piece" (`copyart`, a copy of that piece's
    main design, so later changes there don't follow). Step 1 lists them ("Designs on this piece") with "Place this one"
    and Remove; a placement carries which design it is (`a` in the spec; none is the main one), so each has its own spot
    and size and the printer's files hold all of them. Colors, the checks and Make the file are still the main design's.
  - **Ask Claude to do it** (the same message: "you should have some way to take the notes and apply them after the
    submit"; asked how, he left it to Claude). A button beside "Just leave the note": the note becomes the piece's `ask`
    and the shelf says "Waiting on Claude". The scheduled check (the redraw check, same key) lists it, may put a changed
    design file on the piece (`art`), change its layout (`lay`) and must answer (`done`, a note marked "Claude"); the ask
    is then done. Plain notes between the two of them are never acted on. Never on a piece nobody asked about, never on
    an approved one; a note it can't act on gets an answer saying so and nothing changes. `tools/offbike/redraw.js` has
    `lay` and `done`. `/privacy/#studio` says it. `V` 12.
  - Not built: an alert off the site when a piece moves (the site sends no email), AI or PDF files as art (SVG or a
    picture), more than one designer,
    changing the shapes or the words inside a design (that is a new file).
- Not built: sleeves, socks and bike kit panels, gang sheets for a transfer printer's roll. Each waits for Robert's word.

## 9. Kit

**Locked Oct 19, 2026 (Colorway A):** `kit-handoff/KIT-LOCK.md` is the kit spec and wins on kit. The kit follows Lane Paint (After Hours palette, Overpass, the stencil family).
**10K is the wearable mark**; "10000" never goes on kit. Old lock specs (Creosote colors, Outfit,
volt whip, "YOU DECIDE" hem line) are retired. Packs and working files live in `kit-handoff/`
(local); treat anything there that predates Oct 5, 2026 as the previous state.

### The 2027 kit page (`/kit-2027/`, Dec 27, 2026)
Robert, Dec 27, 2026, on the page that shows Benson how the 2027 kit got to two colourways: "does it go CFC website so
this all lives with us but he can download anything he wants".
- **It shows the result, never the process** (Robert, the same evening: "Dont show my process"): the two kits, the
  files and what still needs real artwork. No rounds, no quotes from the chat, no references and no other brand named.
- **A hand page, unlisted**: `cfc-site/kit-2027/index.html`, no site chrome, no script, its own styles in the page,
  Overpass from `/fonts/`. noindex by meta and header (`netlify.toml`), in no sitemap, the nav, the footer or llms.txt,
  and nothing on the site links to it. No code to get in: it is a link he hands over.
- **The files are real files** in `cfc-site/kit-2027/files/`: ten SVGs (each kit's jersey front, back and bibs, the
  three marks, the glasses), a read-me and one zip of all of them. Lettering is outlines, so no font is needed. They
  download (`Content-Disposition`).
- **Everything on it is a mockup, and the page says so**: the CFC letters and HAÜS are set in stand-in fonts, the
  glasses are a rough redraw, the garments are flat sketches. The kit's CFC + blank lettering is a kit study: the mark
  on the site still only spells cycle for (§3). HAÜS on the sleeve is a concept at his ask; §5's rule stands on the
  public site (a credit, never a co-brand). Its teal ground and the kit's own colours are this page's only.
- Its source is outside the repo (the claude.ai chat that made the kit: the kit canvas and the page builder). To change
  it, rebuild there and replace the folder; no generator here touches it.

### The style pages list (`/style/`, Dec 27, 2026)
Robert: "Make something so I can get the link to all the working style pages on the website". A hand page,
`cfc-site/style/index.html`: one row per working style page (`/finals/`, `/offbike/`, `/offbike/studio/`, `/kit-2027/`,
`/try/2027-look/`, `/try/components/`) with Open and Copy link. Unlisted like them: noindex by meta and header, in no
sitemap, linked from nowhere. **Never a private link on it** (the designer's link, an invite, a tally key). A new working
style page gets a row here the day it ships.

### Show, then make (`/style/` and `/make/`, Dec 29, 2026)
Robert, Dec 29, 2026: the off-bike and bibs links were "complecated and not user feindly"; "We need less and easy for me to
show tge design and then move to whatbis needed to priduce." Two steps, two links:
- **1 · Show the designs** is `/finals/` as it was (the link for someone outside; unchanged).
- **2 · Print them** is `cfc-site/make/index.html` (a hand page, unlisted, noindex by meta and header, its own styles and
  one script). **Rebuilt simpler the same afternoon** (Robert: "I don't need this big, huge pick a size, pick a color
  style thing"; he designs, then sends "those files with a visual presentation of how it should be put on the shirt, and
  then Benson orders the exact sizes that he needs"; the samples on the studio page throw people off). One card per
  final pick on the studio's shelf (a code starting `F`, with a design): the approved picture and its caption (the
  finals page's own files and lock, matched by code through `f-picks.bin`) as the placement guide; one row per graphic
  (the main design and each of `more`) with its designed print size and color count read off the SVG; and **one button,
  "Download every file"**: a zip made in the browser with the lossless picture, an SVG, a PDF (the studio's jsPDF and
  svg2pdf.js) and a see-through PNG (300 dots an inch, stepped down for a phone's canvas) of each graphic, and a read-me
  with the sizes. **No studio button, no garment, size or color to pick**: Benson decides sizes with the printer. The kit's
  files are a fold at the foot (`/kit-2027/files/`). **Open to anyone with the link, no code and no sign-in** (Robert, an
  hour after it went live, on the locked screen: "Anyone can open no code"): it reads two open ops on `/api/studio`,
  `finals` and `finalart`, which give only a final pick's code, name and design files (`isFinal()`, `finalHead()` in
  `lib/studio.js`; never a note, a layout, a status or any other piece), and opens the approved pictures with the vote
  page's code written in the page (he has said early leaks don't matter). It sends no key or cookie; an old
  `#designer=` link still lands and the key is taken out of the address bar. Everything else on `/api/studio` still
  needs Benson's link or Robert's sign-in. It writes nothing, and no artwork is in the page or the repo.
  `/privacy/#studio` says so; keep the two in step. A new final shows by itself once its
  design is on the shelf (and its picture once it is in Final picks). **The process from here:** Robert designs with
  Claude in chat; when he says a piece is final, Claude makes its clean vector graphics at print size, puts them on the
  shelf under the next `F` code and adds the approved picture to Final picks. Nobody is sent to the studio or the vote
  to get a piece made; both stay up for anyone who wants them.
- `/style/` is those two rows; the vote, the studio, the kit page, the 2027 look and components sit under "Older working
  pages". Nothing was removed and every old link still opens. Still never a private link on it.

### The finals page (`/finals/`, Dec 28, 2026)
Robert, Dec 28, 2026: "I want to share with kale so he needs a bib and off bike only the finals link and its own page
for finished project approved to make." One hand page for someone outside (Kale Keltz, Bicycle Haüs, first):
`cfc-site/finals/index.html`, no site chrome, its own styles and one small script.
- **Only the finished pieces**: the off-bike final picks (F01 to F05, §8) and the 2027 kit's two colors (§9, the
  pictures are `/kit-2027/files/*.svg`). No vote, no archive, no studio, no downloads, no process, no other brand named.
- **The off-bike pictures stay locked in the repo.** The page opens the vote page's own `f-picks.bin` and
  `f-<key>-1254.bin` in the browser with the vote page's code, taken from the link's hash (`/finals/#<code>`) or typed
  into the field; the code is never written in the page. The page carries its own copy of the vote page's public salt,
  rounds and `v`: **after `pack.js` or `picks.js` changes the salt or `V`, copy `window.OFFBIKE` from
  `cfc-site/offbike/index.html` into this page's `G`.** A new final pick shows here by itself.
- Unlisted: noindex by meta and header, in no sitemap, linked from nowhere but `/style/`. Its closing line says every
  picture is a mockup and the kit's HAÜS lettering is a stand-in; keep that true until the real artwork is in.

## 10. Photos, video, Strava

- **No cars** in photos — no car, truck or van in any photo, not even parked far away. **Video from a ride
  is the exception** (Robert, Oct 8, 2026: "cars are ok in some video"): a parked or passing car in the
  background of ride footage is fine. The homepage hero and the homepage reel stay car-free.
- **Only Robert is recognisable.** Riders from behind or far off are fine; oncoming faces get
  cropped. Other people need their OK — for clips people send about what they cycle for, that's a cleared
  `/cyclefor/` OK (§5).
- Captions say where the picture was really taken (place · month).
- The homepage hero (Pass 32) is Robert on the canal path, **clear, crisp, ungraded**:
  `img/sign-print-4.jpg` (1200×1600) and `-4-phone.jpg` (960×1280). Phones: the photo fills the
  first screen (`object-position:62% 0`), the sign sits over its lower half under a scrim sized to
  the picture. A full-resolution export would sharpen desktop at 2x — ask Robert when convenient.
  `tools/sr.py` (upscaling) needs opencv-contrib, which the sandbox lacks.
- Inner-page photos: originals in `cfc-site/photos/<key>.jpg`, **served ungraded** (studio pass 1, Oct 21, 2026: the
  Pass 6 high-key grade lifted the blacks and pulled skin toward bone; the hero has been "clear, crisp, ungraded" since
  Oct 5) as `cfc-site/img/ph/<key>-2.jpg` + `.avif` + `.webp`, registered in `scripts/photos.js`. To bring the grade back
  it's one setting (`CLEAN` in `tools/grade.py`). Never the first thing on a phone on a rides hub.
- **`crew` is cleared** (the sunset stop): Robert, Oct 26, 2026, said the second rider is someone he knows and that it's
  fine (the redesign handoff that day); this line said "no OK on record" until Creative Ruling 002-A corrected it on Dec 13,
  2026. The OK covers this photo only: `photos/crew.jpg`, `crew-2x.jpg` and Homepage B's `img/home-b/crew-1`. It is not
  an OK for other pictures of that rider or for anyone else in them.
- **Off the site until Robert says** (studio pass 1): `people` (the finish line: a second man's face and a crowd; Homepage B
  shows it on his word, §3) — riders-camelback runs in its place;
  `south-mountain` whole (a rider's face, front on, maybe not him) — `south-mountain-view` runs; `pv-camelback-road` (a
  pale shape behind a wall that may be a parked car) — Scottsdale's hub shows camelback-sunrise. The old card files
  (`card-pv`, `card-south`, `card-journal` — a parked car) are replaced by registry crops.
- **AVIF beside every JPG** (Oct 18, 2026, the audit's speed pass): `tools/grade.py` writes a `.avif` (quality 52,
  about 45% of the bytes at the same look) next to each graded JPG, and `figure()` serves it first in a `<picture>`
  with the JPG as the fallback. The homepage's hero, the reel's poster and the `#today` pictures have `.avif` and
  `.webp` siblings (Pillow, q52 / q78; `<picture>` sources and `imagesrcset` preloads in build-home.js; video posters
  use the WebP). A new picture gets its siblings the same way, same file number.
- **The stockpile** is on Robert's Mac, not in the repo: `~/Pictures/CFC Stockpile/` (photos in
  seven folders, clips, `index.html` to browse, `manifest.csv` with each file's Photos ID).
  `07-group-rides` has other people in it — ask before using any of it.
- **Bump the image number when a picture changes** — phones and Safari cache hard.
- Films: `/film/road-film-2.mp4` (the reel, 12 s; phones wait for a tap). Oct 6, 2026: the four
  clips with cars in them were cut and the poster is the drone frame (`road-film-2.jpg`). On the
  homepage it's a crisp 4:5 picture with a round plaster play button on the poster and a
  play/pause line under it (Robert: the feathered version "looks unfinished"). `home-film.mp4` is unused. Recut with `ffmpeg` (CRF ~30,
  `+faststart`, no audio). Social video cuts never go in git.
  Oct 26, 2026 (the editorial homepage): the homepage's film is the hero; the reel player is off the homepage. Oct 27:
  `hero-phone-8` / `hero-wide-9`, cut by `tools/hero-film.py` from two of the clean clips Robert sent (his rail-yard
  selfie-mount ride, `1789929494081.mov`, one continuous take; and three moving shots of his "CFC Reel Hit v3": the
  red-rock road with his shadow 8.24–9.86 s, the tunnel 6.32–7.17 s, the palms 9.94–11.26 s — wide 9 keeps only the
  palms' last half second, 10.74–11.24 s, the wheel on the road, and takes the road from a static lower region of the
  frame, rows 580–1493). Out of that reel: the
  black-kit ride at the camera (parked cars on the left), the bike lane (a white shape past the far kerb), the overlook
  (a smoke plume, a baked vignette), the tunnel's first 0.7 s (a red post behind his helmet), the far side of the street in the palms shot (a dark shape in an
  arched opening the brand gate couldn't clear, 10.07–10.67 s: the palms are cropped below it and are off the phone film)
  and the stills (other people).
  His first batch (Oct 27) had captions burned in or was photo slideshows; none of it is used. The clips stay out of git.
  Every frame of every shot used was looked at for vehicles. The v1–v8 hero was cut from road-film-2: **road-film-2 itself is not car-free**: the brand gate found a car at the far end of its
  road shot (8.25–9.55 s) and a parked vehicle in its sun shot (11.05–11.6 s), and couldn't clear a shape under the river
  shot (4.15–5.45 s); none of the three is in the hero. Recut it before it goes on any page again. His three-band reel
  (the handoff's test footage) stays out: a parked truck at the overlook, traffic in its last second, glitch frames, and
  512 px slivers too small for either frame; the tan-jersey peace sign is left out too (it reads as shirtless at a glance
  on a phone; Robert's call to bring it back).
- **Clean film** (Creative Ruling 002-D, Dec 13, 2026): no words, overlays, filters or effects in a website film. The
  canal film (`home-b-friends-1`, and `friends-2` on `/nov7/`) is rejected; the same evening it was rebuilt from his
  iPhone's own clips in Photos as `friends-3b` (Ruling 002-D.1 picked it over `friends-3a`, which is archived off the
  repo; `/nov7/` on staging plays 3b; `home-b-friends-2` is a 540×960 copy on no page). `shop-ride-7`, `tsr-1`,
  `home-b-group-1` and `group-ride-1` fail too and wait for their clips (`design/FILM-AUDIT.md`,
  `design/ORIGINALS-NEEDED.md`). A clean cut takes the next number. An iPhone's HDR goes to standard range through
  `tools/clean-film.py`'s chain (colors to BT.709 first, highlights rolled off, no push). The whole method:
  `design/FILM-RECOVERY.md`.
- **Strava:** the tally and the ride log on the site may read Strava. Nothing else: **no Strava API
  data through any AI step or onto public pages beyond the tally / ride log.** Ride write-ups are
  Robert's own words, never machine-written recaps of Strava data. Bots and agents don't call
  `strava-week`.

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

## 12. The briefing engine and the trust desk (Oct 17, 2026)

Robert's direction from the "most useful cycling websites" reel (RideBriefing, Bike Insights):
**every ride page tells you what you're riding into, every fact says who checked it and when, and
nobody needs an account.** The plan (page system, team, funnel, build order):
https://claude.ai/artifact/QKG9zHH8dYZtjnFcYgLpCv (republish that URL to update).

### `/brief/` — the ride briefing
- `scripts/build-brief.js` → `cfc-site/brief/index.html`. The engine is `cfc-site/brief/engine.js`
  (pure functions, tested in `tools/test/brief-engine.test.js`); the page is `brief.js` + `brief.css`.
  Bump `V` in the build script when any of the three changes, then rebuild.
- Drop a ride file → distance, climbing, high point, loop; the climb chart coloured by grade (patina → powder
  rose → smeared rose → rose ink → asphalt, never green-to-red); climbs by a stated rule (3% over 200 m,
  100 ft of gain, Strava's length × grade categories); times at a flat speed (slower up, faster down,
  an estimate); **weather at up to eight points at the hour you reach them** (Open-Meteo hourly, °F,
  wind as head / cross / tail against the route's heading, sunrise); Wear and Carry from the house
  table (`wear()`); bottles from `water()` with the desert heat lines; a share link that carries the
  route (a polyline in the hash, so it works for anyone); the GPX back out.
- **Free, no account, nothing stored.** The file never leaves the browser. The only requests are to
  Open-Meteo (heights when the file has none; the forecast) and carry sample coordinates. No cookies,
  no storage, no form. The page says exactly this under "How it's worked out" and in the verification
  line; keep both true.
- **Files** (Oct 18, 2026): GPX, TCX, and **FIT** straight off a Garmin, Wahoo or Hammerhead (`parseFIT()`: record
  messages only, developer fields skipped, no CRC check), and Garmin Connect's "Export original" zip as it comes
  (`unzipFirst()`, DecompressionStream in the browser, zlib in node). `parseAny(file)` is the one door the page uses.
  A recorded file gives the start clock and the moving speed, so there is nothing to type. Strava and Garmin stay
  export-and-drop on purpose: no API, no sign-in, nothing stored (§8, §10). The Garmin Connect Developer Program
  (pushed rides) is the only "connect" path the rules allow, and only for Robert's own rides, when he applies.
- Heights: the file's, or Open-Meteo's 90 m model when the file has none; never a route we drew,
  never Strava's API (§10). A sample ride (`cfc-site/brief/sample.gpx`) is Robert's own file or
  nothing. Now: his Oct 13, 2026 Garmin ride ("Central Phoenix, a Tuesday", exported from Garmin Connect in his
  browser), the first and last mile cut so his street isn't on the site, every third point kept (330 KB).
- Words inside a stretched SVG are banned (they squash): the chart's axis, the climb numbers and the
  map's marks are HTML positioned by percent (`drawProfile()`, `drawMap()` are the pattern).
- **The route card** (Oct 18, 2026; Robert's reference: Eat Sleep Cycle Nice's "route of the month" post):
  `cfc-site/brief/card.js` draws the route as one line with its points named — start and finish, each
  climb's top with its height and mile, the host's regroup and stops — labels on square plates with
  hairline leaders, placed clear of the line and of each other, never in the title block. One `layout()`,
  two painters: `svg()` for pages, `paint()` onto a canvas. It is "The route" on `/brief/` and the
  **poster** there (1080 × 1350 PNG, title, date, `cycleforchange.org/brief`; optionally over the rider's
  own photo with a flat asphalt band under the words, no wash, no grain). It is also the drawn route on
  **every ride page that has a route** (`routeCard()` in build-rides.js, above the street map), with a
  **"Brief this ride"** button: `/brief/` opened on the host's GPX at the ride's next start and the host's
  pace, nothing to type. Overpass, sentence case, "Climb 1 · 2,355 ft · mile 8.5"; never a mono-caps label.
- **The black-and-white poster** (Oct 30, 2026; Robert's pick from a Ventum × Society of Cyclist pop-up-ride post, "goes
  over a picture well"): the poster's second look on `/brief/` ("Look": Route card · Black and white), `cfc-site/brief/bw.js`
  (`layout()` tested in `tools/test/brief-bw.test.js`, `paint()` onto a canvas, `gray()` for the photo). The rider's photo
  in black and white under a flat 22% tar, the route as one white line with a dot at each end (a loop gets one), the ride's
  name top left, distance and climbing up the right edge, the mark (cycle for and its pink plate) over the day and the roll-out time
  bottom right, `cycleforchange.org/brief` bottom left; a feed post (1080 × 1350) and a Story (1080 × 1920, top 200 /
  bottom 330 clear). **The one place the site's words sit on a photo and run in spaced capitals** (Robert's OK, Oct 30,
  2026): inside the picture only, never on a page; the page around it keeps every §3 rule. Nothing to fill in: the words
  come from the briefing. Robert's own fuller version (his Strava rides, a meeting point, "× who you ride with") is the
  "CFC Route Poster" artifact (https://claude.ai/artifact/J5bb9vQpLMDy2132Pz257y; it reads his Strava as him, in his own
  Claude — the site never does, §10).
- **Compare** (the Bike Insights idea): drop a second GPX on `/brief/` and both climb charts sit on one
  distance-and-height scale (patina and powder rose), a seven-row table, and the difference in sentences
  from `compare()` in the engine (same within 5%; "hillier" is ft per mile; "steepest" is the steepest
  tenth of a mile; times at one flat speed). The share link carries both rides (`b` in the hash).
- Not yet in the engine: surface and road mix (the `surface-analyst` desk does it offline for site
  routes), refill points (the `water-heat` desk, per route), hazards. The page doesn't pretend.

### The desks
Nineteen specialist agents in `.claude/agents/`, cut by what can be wrong, not by page: Route
(route-analyst, climb-specialist, surface-analyst, pace-timing), Conditions (weather-on-the-road,
water-heat, wear-carry, hazards), Local (ride-verifier, ride-scout, the town scouts, checkin-steward),
Money and orgs (orgs-giving, events-analyst), Story (story-editor, brand-ambassador, graphics-maps),
Trust (editor, consent-legal, search-answers, access-speed, analytics-growth). The roster, who writes
what, and the freshness table the Editor holds every page to are in `.claude/agents/README.md`.
`/brief <ride-slug>` runs the desks on a listed ride's route (`.claude/commands/brief.md`).

The one rule: **a fact is a source plus a date, or it isn't on the page.** Every public page ends on
a verification line (what was checked, by which desk, from which source, on which date). The Editor
would rather leave a field blank than guess; so would you.

### The page system (to build, in this order; each step ships something a rider can use)
1. `/brief/` (done). 2. Group-ride pages get the engine: the route card and "Brief this ride" are on every
ride page with a route (done, Oct 18); this week's weather inline on the page is still to come.
3. Climb pages (`/climbs/<id>/`); compare is done on `/brief/`. 4. Org pages (`/for/<org>/`, 990-sourced, the money sentence) and the 2027 event pages
briefed day by day. 5. Phoenix town page with the climate window and the one-morning ride, then
Tucson. 6. `/10000/` and the ride log, live by January 1. Each page type has one reader, one shape,
two exits; the shapes are on the plan canvas.

## Changelog (one line per pass; details in git history and the claude.ai project docs)

- 2026-09-18 — Coming-soon gate lifted; field notes, guides, resources, journal served.
- 2026-09-27 — Homepage redesign live; every inner page on the shared chrome (Passes 2–4: homepage, directories, story pages).
- 2026-09-29 — Pass 5 "the in-between" (UX research); Pass 6 brighten + the graphic system, the mark family.
- 2026-09-30 — Passes 7–12: photos dissolve into the page, posters, route art, marks everywhere, calendar + resources marks.
- 2026-09-30 — Rides go worldwide (schema v3, freshness policy, upkeep workflows); town guides; Arizona sweep, `start_times`.
- 2026-10-01 — Pass 13 honest live line; Pass 14 filter tiles; Pass 15 step down, don't scroll; the deep sweep (1,275 rides).
- 2026-10-02 — Passes 16–21: drawn maps, phone map zoom, terrain/water/roads, calendar step-down, find-a-ride by kind, folds; second pass (1,407 rides); Search Lab started.
- 2026-10-03 — Pass 22 ten-rider critique fixes; Pass 23 single-photo hero.
- 2026-10-04 — Pass 24 films + the stockpile; Pass 25 Robert's photos on ~40 pages; no-cars rule; rider pages concept.
- 2026-10-05 — Pass 26 Lane Paint + no pledge (`/pledge/` → home); 26b self-hosted Overpass, closing blocks refreshed.
- 2026-10-05 — Passes 27–29: lane-paint homepage, screenprint (later dropped), type retyped (no tracked caps; buttons keep caps).
- 2026-10-05 — Pass 30 clean paint, first screen on phones; Pass 31 org/step marks drawn clean; Pass 32 clear ungraded hero photo.
- 2026-10-06 — Instruction files rewritten to the no-pledge model; ride-recap bot disabled; mile-updates email rebuilt.
- 2026-10-06 — Pass 34: the first screen gets two finder tiles (Group rides, Events) with their own marks; the reel is a crisp 4:5 picture with a real play button, recut to 12 s without the car clips.
- 2026-10-06 — Pass 35: town guide pages as cards with icons, chips, real buttons and folds; "What do you need?" filters; nine new marks (call, clock, box, key, gear, fit, build, watch, effort); coffee's mark is the cup; Bicycle Haüs first in Phoenix as Robert's home shop.
- 2026-10-06 — Pass 36: Ride with me goes to the next ride (one·n·ten, Nov 7): a tile on the homepage's first screen and a bar at the foot of every page as you scroll.
- 2026-10-06 — Pass 37: the homepage on a phone, said plainly — who and what on the first screen, How this works second, the sign's question moved to It always says cycling, one bar at the foot instead of two, repeats cut (12% shorter). Desktop and tablets pixel-identical.
- 2026-10-08 — `/nov7/`: the shareable page for Cycling 4 one·n·ten with its own share card (`tools/og.py`); every Ride with me points there until Nov 7.
- 2026-10-08 — Friday Shop Ride (Bicycle Haüs) listed and linked from the home-shop card; ride pages get "From the ride" (film) and "Rider reviews" (form, moderated through issues + the `post` label); cars OK in ride video.
- 2026-10-08 — `/nov7/`: the 26 s ride-with-friends film under the first screen; on desktop the hero is the riding wall (three panels of group-ride footage) with a light wash under the words.
- 2026-10-09 — No site email: the footer signup becomes "Mile updates" → Instagram, the welcome email is gone, reviews come in as hourly GitHub issues (email optional via Resend's shared sender); the "10000" numeral comes off the closing block.
- 2026-10-09 — Routes on ride pages: map, climb chart, turns, GPX and pace from the people who run the ride (`data/ride-routes.json` → `tools/route-build.py`); "Send us the route" on every ride page → `route` issues; Gainey Village and Yuma pins fixed; the blank Strava button under "Where to find them" fixed (hub link styles were leaking).
- 2026-10-12 — `/cyclefor/`: "What do you cycle for?" Five seconds on video, post it and tag @cycl_eforchange, give us the OK (Netlify form `cycle-for`, release `data/releases/cyclefor-v1.md`, in-browser clip shrink, hourly `release` issues to review); the homepage question links to it.
- 2026-10-12 — Homepage `#today`: "Today I rode for mental clarity" — the sign with the day's word, his line, the route-on-gravel photo, the LOVE-wall bike and a 3 s loop of him at the wall (`data/today.json`).
- 2026-10-13 — "I rode it" on ride pages: Robert's own long write-up of a ride, in his words (`data/ride-notes.json`), first one TSR, Oct 10.
- 2026-10-15 — Cycling 4 one·n·ten (Nov 7) is canceled: off NEXT_RIDES, the homepage org card and `#ride` (now Center Ride Out), the riding page and the Phoenix town page; `/nov7/` says so.
- 2026-10-15 — Everything for that ride comes off the site (homepage, riding page, Phoenix guide, the 2027 calendar, films, share card); `/nov7/` is a short noindex "canceled" page for the links already on social.
- 2026-10-16 — `/nov7/` says nothing about the ride: "Ride with me in Phoenix" (his rides, the friends film cut to 15 s, what's next); the ride is off the retired list too.
- 2026-10-16 — `/nov7/` is a landing page: the sign and four big buttons on the first screen (group ride, 2027 rides, blog, Instagram), the friends film below.
- 2026-10-16 — Two Valley women's rides (Femmes Friday, Women's BOS, PhxWmn); Phoenix guide routes 8 → 12 (Tempe Town Lake loop, Brown's Ranch, Bartlett Dam Rd, Seven Springs, the guide's first gravel); a top-10 city inside the radius now always names the metro hub (two Scottsdale rides had renamed `/rides/az/phoenix/`). Tempe has 3 provable rides, short of a hub (`research/rides/az/az-tempe-mesa-2026-10-16.md`).
- 2026-10-17 — `/brief/`, the ride briefing (drop a GPX: climbs, weather where you'll be when you get there, wear, water, back by; free, no account, nothing stored); the briefing team and the trust desk (19 agents, the freshness table, the verification line); `/brief` command; the plan canvas.
- 2026-10-18 — Phase 2 of the growth plan: /brief/ linked, Tempe → Phoenix, noindex on rides.json and /photos/, the re-check's output shown; an amber flag no longer strips a ride page's Event markup (red flags and one-source rides still do).
- 2026-10-18 — `/brief/`: the plan folds to one line (start time and speed read from a recorded ride); compare (two rides on one chart, the difference in sentences); the route card (the route drawn with its climbs named) as the map, as a 1080×1350 poster, and on every ride page that has a route, with "Brief this ride" (the briefing at the ride's next start, nothing to type).
- 2026-10-18 — `/brief/` reads FIT (off the unit) and TCX, and Garmin Connect's zipped export, through one door (`parseAny`); the start time and speed come off the file.
- 2026-10-18 — The tire-and-wheel guides get their inlinks (growth audit): a "Read" row on 285 gravel, mountain-bike and fast-road ride pages, "Get the bike ready" on the 12 event pages and 16 town guides, a line on the shop and bring-your-bike pages, a first-ride FAQ entry, two per charity guide, the brief's Carry line — every one of the ten guides now has 22–220 inlinks, each where its question comes up.
- 2026-10-18 — Homepage numbers and speed (growth audit): the tally baked from `/api/strava` on every deploy (`scripts/tally.js`; the HTML said 3,573 to crawlers while people saw 3,848) and `/home.js` paints the page's own copy, not one of its own; "The ride on Monday, October 12" instead of "Today's ride"; AVIF/WebP for the hero, the reel poster, the `#today` pictures and every registry photo (mobile Lighthouse 72 → 88 locally, LCP 5.0 → 3.9 s, 959 → 596 KiB); the dead grain filter dropped from the hero.
- 2026-10-18 — `/events/2027/all/` goes light (growth audit): 1.4 MB and 30,000 DOM nodes → 0.77 MB and 12,000; rows carry the summary and links, the full panel arrives from the month page on open; the filters moved from `?query` to `#hash`, so the fifty crawlable copies of the page are gone.
- 2026-10-18 — The crawl signals (growth audit, apply-now list): `/llms.txt` and `/feed.xml` (`scripts/build-signals.js`, run by the rides build), the AI crawlers named in robots.txt, `/strava-setup` 301, the footer's Journal link to `/journal/`, an Offer on free rides' Event markup, CollectionPage on the hubs, and a crawlable evening-rides block on `/tonight/`; the `.ics` files out of the index (#183).
- 2026-10-19 — Trust pages: `/privacy/`, `/methodology/`, `/contact/` (week 1 of the content plan), linked from every footer and from `/rides/about/`; a Trust section in llms.txt.
- 2026-10-21 — The Wrenches, studio pass 1: photos clean-edged and ungraded (`-2` files, AVIF/WebP), rule-breaking photos swapped for ones that pass; one ending (bruise closing field, drained-pool footer), Guides in the header, the tally line a link; Ride with me opens Tour de Palm Springs' row (Robert: his next ride) on the riding page, links first; his write-up one tap from the homepage; `/rides/` cities in the hero; event pages name, date, sign-up first; `/resources/` opens on its doors; cascade layers and one `CSS_V` on every stylesheet.
- 2026-10-19 — Rides re-check, Tier A batch 1: the 63 best-earning pages pinned to a city and the 31 amber flags re-checked at their sources; 24 start pins, 5 confirmed, 35 changed, 2 seasonal breaks, 6 unconfirmed; Critical Mass London confirmed and pinned.
- 2026-10-21 — IndexNow (the 500K plan, AI-search desk): every production deploy tells Bing which pages changed (`deploy-succeeded`), the key file at the root, `tools/indexnow.js` for a full send.
- 2026-10-21 — The Monday re-check actually re-checks: verifiers in the foreground, background tasks off for the step, a red run when nothing ships, 110 rides a week.
- 2026-10-21 — Event pages and the 2027 calendar rebuild on every deploy, after the rides (a passed event date no longer keeps its Event markup until someone rebuilds by hand).
- 2026-10-23 — The Fruit Loop: `/fruitloop/` (Robert's queer First Friday night ride from Dec 4, 2026), its directory row tagged LGBTQ+, `/fl` and `/fruit-loop`; `first_ride` in the rides schema so a ride that hasn't started never promises a date before its first (build-rides, live.json, /tonight/, the validator). Same day: its own night page and wordmark, then the route cleaned up for a social ride (about 21 flat miles, the canal path, `/fruity` for the handout stickers), then one stop and coffee at the end (about 15 flat miles, the Curve, coffee three blocks south) and a 6:00 roll-out; `duration_min` counts the minutes after the hours ("2 hours 45 minutes" = 165; 11 rides corrected).
- 2026-10-23 — The Heavy Pedal: Heavy Saturday (Arcadia) and Heavy Thursday (Sunnyslope) listed; `/guides/heavy-pedal/` and `/kit/` as the first "Phoenix crews" hub on the brand's searches; biweekly rides take a posted week; hubs hold by a mile.
- 2026-10-24 — Stable form ids on ride pages (`rv-*`, `rt-*`, no build-order counter): a rebuild of the same data now changes 0 files (was ~1,400), so re-check PRs show only what changed.
- 2026-10-24 — `#fix` opens the report form for hosts ("I run this ride" ticked) for the info-ask emails; the report form's field ids hang off its element id, not a build-order counter.
- 2026-10-25 — The Fruit Loop is weekly: every Friday from Dec 11, 2026 (page, countdown, record, `.ics` weekly rule, kit, stickers, plan); the finish stays "over coffee" on the page until the shop says yes; the page goes live (#201 merged) so the posts and stickers have somewhere to point.
- 2026-10-25 — The Fruit Loop lockup: the Progress chevron and the trans O (Robert's picks) on `/fruitloop/` and across the kit; `CSS_V` 48.
- 2026-10-26 — The Fruit Loop is draft 7, about 14 miles (downtown, up 3rd Ave, the canal to 12th St, down through Coronado): the page's drawing and places, the record, the kit, the stickers, the plan.
- 2026-10-25 — Answer-first ride pages: descriptions lead with when, where and cost (1,293 pages); monthly-rule rides carry their next date in the title (Critical Mass, bike parties); city names stop repeating; doubled periods in ledes gone.
- 2026-10-25 — The sitemap index is written from its children (`scripts/sitemap-index.js`, run by every generator): each child's lastmod is the newest date inside it, not the Oct 6 it said for three weeks.
- 2026-10-25 — The 2027 rides on the homepage (`#year`): all 13 Robert is doing, date order, from the calendar; the Oct 21 artifact refresh pulled in (640 events, 11 dates moved to confirmed, the Friends for Life Bike Rally and the Jonathan Pon Memorial Ride added; the Nov 7 ride's 2027 projection left out); `NEXT_RIDES` reads the same list, confirmed dates only; `CSS_V` 49.
- 2026-10-25 — The year at a glance on `/events/2027/riding/` (`yearPoster()` in build-calendar.js, `.cal-year` in calendar.css): the night poster from the "The 2027 calendar" canvas (https://claude.ai/artifact/QmWdhNccLAoKJNEAaYms5S — Robert: "the first one") above the rows: twelve month grids on bruise, every day he rides a powder-rose square, projected dates outlined, each ride a link that opens its row; `CSS_V` 50. The canvas's lime poster stays a canvas thing.
- 2026-10-26 — The list-page paragraph: "About these N rides" on all 907 hub, facet, day, state and all pages, written from each page's own rides (days, first and last start, after-work rides, no-drop, beginners, who they're for, bikes, how often, the checked window), folded under the picks.
- 2026-10-26 — `/rides/critical-mass/`: every Critical Mass we list (36 in 35 cities, 7 countries) by country with its next date, a sourced "What Critical Mass is", linked from all 36 ride pages; `/find-a-ride/`'s Ride with me tile no longer says "six".
- 2026-10-26 — The editorial homepage (Robert and Cadence's approved direction, §3; staged as a PR, not live until Robert approves): his film full screen (one frame on phones, two panels on wide screens, from road-film-2's four clean shots, every frame checked by `tools/hero-contrast.py`), the numbers under lane-paint dashes, the story with his photographs, 10,000 and the last rides, the 2027 rides on a map with date blocks, the orgs on patina, the sign at the foot; `/chrome.css` now loads on the homepage too; `CSS_V` 53. Eight rounds with the Wrenches (the critic's last cold read 40 vs 37 for live, photography held by the footage), the brand gate (passes), the access desk (its five fixes in) and the usability lab (task 4, the latest write-up, slower by the one-button hero: Robert's call); the art director's rulings in `research/design/2026-10-26-editorial-home/sign-off.md`. Fact desk (research/events/2026-10-26-homepage-facts.md): Seattle to Portland is 206 miles, one or two days; The Mid South shows Mar 11 until the organizer posts its last day; SFAF's "No one turned away for cost" is cut (their site doesn't say it).
- 2026-10-27 — The staged homepage's hero recut from the clean clips Robert sent ("the video needs to be changed"): `hero-phone-8` / `hero-wide-8` — his rail-yard take (one continuous shot: the whole phone film, and the tall panel on wide screens), and the red-rock road, the tunnel and the palms (cropped low) from his Reel Hit v3 in the wide panel; the brand gate's three blocks fixed (an uncleared shape across the street cropped out, a judder from joins off the frame grid, two of him at once); `tools/hero-contrast.py` passes at nine sizes; the critic's blind reads 22 vs 18 for v8 on the first cut, 23 vs 19 on the fixed one (photography level, no line down); still staged, not live.
- 2026-10-27 — Cadence's final notes on the staged homepage (`research/design/2026-10-27-cadence-final/`): Read the last ride on the first screen (the hero's second quiet link); the sections reordered so the rooms alternate (why · road · today · orgs · year · ride · find · read · sign) and the 988 line comes up sooner; `#today` on one grid with one film control (the disc) and a place · month caption on the film; the three plates under "It always says cycling" cut; the `#ride` facts on chrome's `.facts`, the find field with its mark, the rides count in `#road` as a numeral over its label; the Ride with me bar hidden at ≥900 on the homepage; the wide hero film recut as `hero-wide-9` (88 frames: the road from a static lower region, the tunnel, half a second of the wheel on the road with a strip of grass verge at the top left; the phone film stays 8); `CSS_V` 55; still staged, not live.
- 2026-10-27 — The homepage hero says one thing (Robert and Cadence): "10,000 miles. One year. All on the bike." under the stencil; the two paragraphs come off and his sentence becomes the story's standfirst (across from the head on wide screens); `hero-contrast.py` reads the caption; `CSS_V` 56; staged first.
- 2026-10-27 — The Fruit Loop poster: Robert's ChatGPT flyer through the brand review panel, rebuilt from the page's own lockup and type (`tools/fruitloop-poster.py`: feed, Story, 8.5 × 11 PDF with the `/fl` QR), on `/fruitloop/#poster`; the page kicker is now "A queer night ride through Phoenix history".
- 2026-10-27 — The Fruit Loop logo is Robert's crayon drawing (his pick): the page's h1 on its own paper plate, the poster's top band and the share card (`og-fruitloop-2.jpg`); his original photo in the poster (`-4` files; no "hosted by", no "ends by riding it").
- 2026-10-27 — The Fruit Loop goes chalk (Robert's brand playbook): the flyer rebuilt on his real photo, his logo in white chalk from his own file, Walter Turncoat lettering (`tools/fruitloop-chalk/`, `-5` files on `/fruitloop/#poster`); no free, every Friday, 18 and up or hosted by on the flyer; reel overlays and the chalk kit on the launch kit canvas.
- 2026-10-27 — The Fruit Loop page drops every Friday, free and 18 and up (Robert); the chalk share card `og-fruitloop-3.jpg`.
- 2026-10-27 — Ride with me points at the Fruit Loop until Dec 11 (Robert: a button on the homepage's first screen): the homepage tile, the header button, the menu, the closing block and the bar on every page; `CSS_V` 57 for the Fruit Loop sheet.
- 2026-10-27 — The Fruit Loop's photo rule comes off everything (Robert): the page's How it works and its "why" line, the directory record's visitor notes, place card 6, the how-it-works slide, the Photos OK sticker.
- 2026-10-28 — `#road` gets a film again: Robert's drone reel cut to 8 s, silent, 16:9 (`tools/road-film.py`, `road-film-3`: the drone over him on the desert road, the lookout, the mountain road; the sunset bike, the canal path, the bridge and the side-on shot left out), under the 10,000 with today's player (`smallFilm()`); `CSS_V` 58.
- 2026-10-28 — The count is bike miles only (runs and swims were being added in) and restarts by itself at midnight on Jan 1, 2027 in Phoenix (`tools/lib/season.js`, both wordings on every page, `tools/test/strava-count.test.js`); the `/tonight/` Flyer redrawn in Overpass and After Hours without the never-list line it carried; `CSS_V` 59. (Made Oct 26 as #211, rebuilt on top of the road film.)
- 2026-10-29 — The Fruit Loop's pace is about 14 to 16 mph (Robert: 10 to 12 was "way slow"): the poster in all three sizes (`-6`), the page's basics and How it works, the directory record (host update), the how-it-works slide, the 11 × 17 poster and reel sticker 4. The Story survey's "how fast" choices are left as asked.
- 2026-10-29 — The print and social kit (`tools/cfc-kit/`, Robert: "something like this for cyc for all our prints stuff and social"): posts, Stories, reel overlays, the flyer, the 11 × 17 poster, all 132 stats as 5 × 7 cards and three stickers, in the site's look, from the site's data; the stat bank copied to `data/stats/`; short links `/gr`, `/2027`, `/cf`; the "CFC Phone Kit" artifact to save them from.
- 2026-10-30 — Give to my Center Ride Out (Robert: the Instagram bio lands on the homepage): his fundraiser page
  (give.lalgbtcenter.org/fundraiser/7694885) as the hero's third quiet link, `#ride`'s primary, the Center's give link in
  `#orgs` and the first button in the riding page's Center Ride Out row; "Sign up with the Center" stays as a link.
- 2026-10-30 — The Fruit Loop RSVP (Robert): `/rsvp` → yes, can't make it, or keep me posted; yes and no are counts and go
  to `/fruitloop/`, maybe leaves a name and an email or phone; Robert's private tally at `/fruitloop/tally/`; `/privacy/` says what's kept.
- 2026-10-31 — How we ride on every listed group-ride page (after "First time on this ride?", tap to play) and on
  `/rides/about/#how-we-ride` with the nine in words; How we roll on `/fruitloop/#how-we-roll` and the Fruit Loop's row;
  `/rides/film.js`; `CSS_V` 60. Same PR: `/chrome.js` and `/home.js` toggle only `[data-season="2027"]` and
  `[data-season="training"]` — the bare `[data-season]` from Oct 28 hid the whole article on every ride page (they carry the
  ride's riding months as `data-season`); `tools/test/season-selector.test.js` keeps it that way.
- 2026-10-31 — Both films lose the "3 of 9" / "3 of 10" line over each chapter (Robert: share each one on its own): `how-we-ride-2`,
  `fruit-loop-how-we-roll-2`, new posters.
- 2026-11-01 — Reels, the ride series: the "32 of 55" bike reveal, through the ten-specialist panel; the bones every CFC
  Reel keeps (tar plates, Overpass, the stencil end), what's launch-only, the copy rules; Bicycle Haüs is a credit, not a
  partner (§5). Updated Nov 3 to Robert's later calls: original color, no grain/glitch/bolt unless asked, Left Field motion.
- 2026-10-31 — `/brief/`'s poster gets a second look, black and white (Robert's pick from a pop-up-ride post): the rider's
  photo in black and white, the route in white over it, the words in spaced capitals, a post and a Story size
  (`cfc-site/brief/bw.js`, `V` 9); the one place the site's words sit on a photo, inside the picture only (§12).
- 2026-11-03 — `/rides/az/phoenix/this-week/`, "Phoenix group rides this week" (the weekly carousel's `/week` link): every listed Valley ride within 45 miles for the seven days from the build's day, day by day, from the ride pages' own schedule code (now `tools/lib/schedule.js`, used by `tools/lib/week.js`); a past day hides itself if a rebuild is missed; the Phoenix hub links in.
- 2026-11-03 — The weekly ride carousel (`tools/week-kit/`): "Phoenix group rides this week" for Instagram, feed and Stories, from the same week code as `/week`, in Left Field paste-up; first run Nov 4–10 (42 group rides, Night Rider left off pending a re-check).
- 2026-11-03 — The weekly carousel moves to Monday mornings, Monday to Sunday (Robert), as a scheduled task; rides the upkeep data doubts stay off the post and are listed with the reason (`doubt` in `tools/week-kit/week.js`, `--keep` to put one back).
- 2026-11-03 — El Tour de Tucson 2026 (Nov 21) is Ride with me until it's ridden (the homepage tile, header, menu,
  closing block and bar; the Fruit Loop is back on Nov 22). The story's lede opens "Recovery and the bike changed my
  life." (Robert's pick of the quiet way to say it: no year, no number, nowhere else on the site).
- 2026-11-11 — The mark on every page (Robert, Nov 8: "the new logo is that lettering"; Nov 10: "Use the pink not the red
  going forward"; Nov 11, on the homepage with it: "Yes!"): the lowercase cycle for and its plate (`scripts/mark-2027.js`)
  in the header and the footer of every page, the signs on the homepage, `/about/`, `/cyclefor/`, `/nov7/`, `/ride/` and
  `/try/checkin/`, the black-and-white poster on `/brief/`, the favicon, the touch icons and a new share card
  (`og-cfc-2.png`, `tools/brand-files.py`). The plate is the pink #C2557F (it was Pantone 7419 C on the Nov 8 homepage
  preview), and the rose tokens moved to the same pink family at the luminance they had. The Lane Paint stencil is
  retired. The header fits a 320px phone (it ran 10px over before). `CSS_V` 62, `/brief/` `V` 10, `ICON_V` 2.
- 2026-11-11 — The old logo comes out of the two things that had it baked in (Robert: "update anything that would be part
  of visibility … Just anything on the website"): How we ride is `how-we-ride-3` on 1,308 ride pages and `/rides/about/`
  (the answers on the pink plate, the end on cycle for + change; its source and render are now `tools/how-we-ride/`),
  and the `#today` photo is `oct12-gravel-2` (the old stencil taken off the gravel, the mark painted in its place).
  The field-note templates wear the current chrome (`apply-chrome.py` keeps them).
- 2026-11-11 — The print and social kit makes the mark (`tools/cfc-kit/`: `mark()` and `sign()` from `mark-2027.js`, the
  pink family, a whole-page `kitpage.py`); the "CFC Phone Kit" artifact republished with all 35 pieces redone.
  The weekly carousel tool gets the mark and the pinks (`mark_svg()`); its new look still waits on Robert's word.
- 2026-11-11 — The last two old-logo addresses: `/mark.svg` (the wheel) and `/assets/logo.svg` (the three strokes, with a
  swim, bike, run label) were still served, linked from nowhere. They serve the icon now, written by
  `tools/brand-files.py` with the old share cards' addresses; `tools/test/brand-files.test.js` keeps them current.
- 2026-11-11 — Monday's ride slides are the poster (Robert: "Can you just do it for me"): `tools/week-kit/make.py` makes
  the Nov 9 poster look (teal paper, marker lettering, taped cards, Robert as a one-color print, the mark on a badge)
  from the same rows, caption and left-off list, with nothing new for the Monday task to install; the paste-up wall
  is retired.
- 2026-11-11 — For posting, redone with the mark: the How we ride reel (speed + slices, its five clips and cover) and
  the Oct 29 end card. Nothing in the repo but these notes; the sources are in the claude.ai project docs.
- 2026-11-13 — The first screen gives (Robert: "donate to this ride or donate to that ride … ride with me underneath"; one·n·ten
  comes off, "I don't want people to donate to them unless they have a ride"): two plaster tiles in the hero, Give to my Center
  Ride Out and Give to my Cycle to Zero (dates from the calendar, `giveTile()` in build-home.js), Ride with me under them as a
  clear tile, then Find a group ride and Read the last ride. one·n·ten is off the homepage's orgs (now two), `/about/`'s roll
  call and llms.txt; his own line on `/cyclefor/` is left as he wrote it. `CTZ_GIVE` is his own Cycle to Zero fundraiser page
  (donate.sfaf.org/fundraiser/7720349, sent the same day), on the hero tile, `#orgs` and the riding page's Cycle to Zero row. `CSS_V` 63. Staged as a preview PR.
- 2026-11-15 — The Ojai pilot (Robert: "I like just ask but also the line, yes let's build this"): the Ojai town guide
  (`/towns/california/ojai/`, every place read at its own page), Just ask on it, Center Ride Out moved from a guide to
  the event template with the first route line, and a town's own `radius`. Search Console's read behind it (town
  pages: 405 impressions, 0 clicks in 90 days; the bike-specific questions rank, the plain ones don't) is in the
  claude.ai project doc "ojai-pilot-town-traffic-nov-15-2026".
- 2026-11-16 — The rest of the Ojai pilot (Robert: "Push and build the rest"; #245 merged first): Just ask on every
  destination guide; the Guerneville town guide (`/towns/california/guerneville/`); Cycle to Zero on the event template
  with its route line; list pages' titles and descriptions written from their own listings; `/privacy/#ask`. No stylesheet changed.
- 2026-11-19 — `/contact/` gets a form (Netlify form `contact`: topic, name, email, message; entries stay in Netlify
  and reach Robert, never the public queue); `/privacy/` says six forms and what this one keeps. No sheet of the
  site's changed (`/contact/contact.css` is new), so `CSS_V` stays.
- 2026-11-19 — The homepage orgs lede says the minimums are paid (Robert, on his two-rides reel: "I've already paid for all the minimums. So every dollar you donate goes straight to those organizations."): "I already paid the minimums for both rides, so every dollar you give goes to them." One sentence in `ORGS_S` (build-home.js); no sheet changed.
- 2026-11-19 — Community calendars (msp.bike wrote in): the 17 Twin Cities rides link their own event page on msp.bike
  by name with a credit line, get no `.ics` or Google Calendar copy from us ("Add to calendar on msp.bike"), and were
  re-checked at the source that day: 4 still running, 13 on a seasonal break (four of them had been
  promising a November date for a series that had ended). `data/ride-calendars.json`, `/methodology/`, `/ride/` v2.
- 2026-11-19 — The audit after msp.bike (`tools/audit-ride-sources.js`): a date our own upkeep data doubts comes down
  (`undated` in rides-freshness: 92 rides, 66 promising a ride within a month), a site that carries three or more
  hosts' rides is never called the host's website (197 pages), a raw calendar feed is never a button, and undated
  rides go to the top of Monday's re-check. 69 shared sites and the re-check backlog are written up in
  `research/rides/audit/2026-11-19-sources.md`.
- 2026-11-20 — Fifteen more community calendars get the msp.bike treatment (135 rides: a credit line, the ride's own
  page there when it has one, no calendar copy from us), from our own dated notes; `what`, `adds`, `first` and
  `own_hosts` in `data/ride-calendars.json`. The queue file re-sorted so the rides whose date came down go first, and
  the re-check job run by hand on 125 of them.
- 2026-11-19 — Instagram is @cyclefor_ (Robert renamed the account; it was @cycl_eforchange): every link and mention on the site, the JSON-LD `sameAs`, llms.txt, the function's default, the kit and Fruit Loop tools, the Fruit Loop's spring poster (`spring-2`, the handle repainted on the same ground); the `/cyclefor/` release is `cyclefor-v2` (the DM handle is in its wording). Posts already on Instagram keep the old handle in their pixels. The Netlify env var `INSTAGRAM_HANDLE` is Robert's to change.
- 2026-11-23 — Ride pages get doors (The route, Who rode it, You run this ride?) and the host's section: fix something, send the route, or take it down ("Take it off the site", kind `remove`, filed like a host update).
- 2026-11-23 — `/training/`: a private page with its own sign-in for Robert and his coach (two invite links, no sign-up): the day's workout and the week from his TrainingPeaks calendar link, rides dropped from the Garmin file, the coach's note, the next ride on the calendar; `/api/training`, `/privacy/#training`.
- 2026-11-23 — The training team is The Rollers (Robert left the name to the team).
- 2026-11-23 — The training team: eleven specialist agents, the bar (`research/training/TRAINING.md`) and the `/training` command, for the product at `/training/`.
- 2026-11-23 — The shared sites were opened (Robert: "go"). Eleven more community calendars, 52 rides, each site and
  event page opened that day: nolasocialride.org, bikedurham.org, bikethewoodlands.org, milwaukeebikerides.com,
  reconnectrochester.org, bikeeastbay.org, thetrellisphilly.com, orca.bike, bikeiowacity.com, renowheelmen.org,
  fallsareabicyclists.org. The line: a calendar or directory whose job is listing the place's rides gets rows; a
  roundup on a club's, shop's, city's or paper's site does not. Every call is in
  `research/rides/audit/2026-11-23-shared-sites.md`. The 36 rides whose date had come down were re-checked
  (`research/rides/upkeep/2026-11-23-undated.json`): 26 on a seasonal break, 6 still unconfirmed.
- 2026-11-24 — Ranking tune-up, the first one that could push (four weeks of blocked runs): event pages with a date ahead answer first (`answerFirst()` in build-events.js: name, year, date and town, then the first line of the sign-up note, then the distances, whole sentences, 155 at most; so the first sentence of `registration_note` is the one that carries the deadline); sign-up facts re-read at the organizers' pages for Unbound, Leadville, Seattle to Portland and Triple Bypass (now dated Jul 10, 2027); El Tour de Tucson's page says the 2027 date isn't posted; the gravel calendar page's title leads with "Gravel races 2027"; two shops added to Tucson's bike shops, each from its own page; two rides re-checked.
- 2026-12-01 — Ranking tune-up: a state events page lists the 2027 calendar's rows for that state under its own event pages (`stateCalendar()` in build-events.js; Texas goes from 1 event to 21) and says "1 cycling event", not "1 cycling events"; the multi-day tours calendar page's title leads with "Multi-day bike tours 2027" and the count, like gravel's; the charity-rides calendar page links the two fundraising guides by name.
- 2026-11-29 — `/dashboard/`: Robert's one page behind `/training/`'s sign-in. Eight blocks at most, set from the store; Made holds everything Claude makes (sent with `tools/made-put.py`, shared from the page); Content approval, the master list; `/api/dash`.
- 2026-11-18 — The opinion series: `data/opinion/<slug>.md` → `scripts/build-opinion.js` → `/field-notes/<slug>/`, the series page `/field-notes/opinion/`, cards, sitemap; runs first on every deploy so a ready piece goes live on its `publish` date. First piece in draft: "Your bike shop is your home".
- 2026-11-24 — `/toolkit/`, the charity ride fundraising toolkit (Robert: "Go for it"): make your ask (cycle for + who you ride for, your ride, your giving link, your photo) and show the miles (every ride file drawn, the miles added up), as a post and a Story, drawn in the browser with no account and nothing uploaded; linked from Guides stage 03; staged as a draft PR.
- 2026-12-03 — The 2027 look, a preview only (`/try/2027-look/`, `node scripts/build-look-2027.js`; noindex, in no sitemap, linked from nowhere; the live homepage is untouched). Robert, sending MAAP LaB posters: the site's logo going one way and that look the other, "when they hit, that's what I want you to make and that's gonna be our new design"; shown the homepage that way: "I would be down to adopting this hue and these color patterns"; asked whether to stage it: "I think we should do that". From the site: the mark and its plate, bruise, plaster, the lifted pink, Overpass, the homepage's words. New, on this page only until he says: Overpass Mono (self-hosted, `cfc-site/fonts/overpass-mono-latin.woff2`) for numerals, dates and labels in caps; a mint spark #9CF09A on the dark ground; wine #5E1A3A on a lifted-pink field with ruled rows; one black-and-white photo with a fine grain and words over it (`tools/look-2027-art.py`). §3's rules (no mono caps, no grain, nothing on a photo) still hold everywhere else. The design boards are the canvas https://claude.ai/artifact/F1wErZ85gGUPk7rf1WQyXp (republish that URL to update).
- 2026-12-03 — The 2027 look, pass 1: type and color across the site, as a preview PR (Robert, asked whether to start with "the colors and type across the whole site as a preview": "That would be great"). One block at the end of `/chrome.css` (unlayered): `--mono` is Overpass Mono (self-hosted, labels, dates and small facts on every page that wears the chrome), the short kickers (`.eyebrow`, `.lab`, `.label`, fact terms) run in capitals at 500, and in the dark rooms (closing block, footer, `.theme-dark`) they take the mint `--spark` #9CF09A; `--wine` #5E1A3A is declared for the pink fields the page passes bring. Buttons, links, form controls, folds and map lettering stay Overpass (`--ui`). `CSS_V` 65. No sideways scroll gained on 20 page types at 360, 390 and 1440 against main. Pages with their own sheet and no chrome (`/ride/`, `/try/checkin/`, `/nov7/`, `/training/`, `/dashboard/`, the Fruit Loop RSVP) are untouched. Not live until he merges; §3's "Overpass only" and "sentence case" lines change with it when he does.
- 2026-12-03 — The 2027 look, pass 2: the homepage, as a preview PR (Robert, after pass 1 merged: "There is no change when i open homepage"; its own sheet had nothing in `--mono`). One block at the end of `/home.css`, markup untouched: the strip under the film is a dark room with its three numbers in thin Overpass Mono in the mint; the 10,000 and the rides count in `#road` in the mint; `#year` is the lifted pink with wine ink and ruled rows; `.rule` and the `#road` labels in mono capitals. The hero, its film and scrim are untouched (`hero-contrast.py` not affected). `CSS_V` 66. Not live until he merges.
- 2026-12-03 — The 2027 look, pass 3: the town guides, on the same preview PR as pass 2 (Robert, with six screenshots: the towns map "looks … incomplete, unpolished" and the rest "need to have easier ways to be organized so that they're visual"). The map: two regions in one state no longer share the state's name (`regionsOf()` in towns-map.js: "Los Angeles area", "Guerneville area"), names in sentence case at 600. A guide's tiles carry their count as a big thin numeral (`.res-n`, from `count()`); a list page opens on its count (`.list-n`); the place cards are ruled, numbered rows on the lifted pink in wine with the first button filled (`.places--cards`, one block at the end of `/chrome.css`); the A to Z rows' right-hand labels in mono capitals. `CSS_V` 67. Not live until he merges.
- 2026-12-03 — The 2027 look, the navigation pass, on the same preview PR (Robert: "look at this from the perspective of someone trying to navigate the website"). Every page of a town guide opens on the whole guide in one row (`guideStrip()` in build-events.js, `.tg-strip`): the town, then each page with its count, the page you're on underlined and slid into view on a phone (`/chrome.js` 4b). A guide's tiles come before its Ask box. `/towns/` runs full guides, map, event towns (only the towns that aren't a full guide, so no tile shows twice), A to Z; its jump row is four even links. A map region shared by one state is named for its busiest town (the most rides within 15 miles): "San Francisco area", not "Guerneville area". `CSS_V` 70. Not live until he merges.
- 2026-12-03 — The weather, as a preview PR (Robert: "we can do better with the weather"): town guides and event pages get a dark weather room: now and the sun, tomorrow morning hour by hour, the week as rows with wind direction and gusts, the usual weather for a ride's dates and the year as twelve bars, from NOAA's 1991–2020 normals at the nearest station (`tools/climate-normals.js` → `data/climate/`). Event pages months out lead with what it's usually like on the ride's dates instead of a forecast for today. `CSS_V` 75, `events.js` v40. Not live until he merges.
- 2026-12-03 — The Mid South comes off Robert's 2027 list (he took it off Dec 1; the "2027 Ride Directory" already had it off): `riding: false`, the homepage map redrawn (`tools/home-map.js`, 12 rides), the homepage list, the riding page and the Ride with me bar on every page.
- 2026-12-08 — Ranking tune-up: five 2027 calendar rows re-read at their sources (24 Hours in the Old Pueblo is wait list only, Whiskey Off-Road and Valley of the Sun registration open, Old Man Winter dated Feb 7 by its sign-up page with the price rise on Jan 11, True Grit Epic dated Mar 18–20 by its organizer's announcement); the calendar's description names century rides; town restaurant pages' descriptions name their first three places (`eatDesc()` in build-events.js). The ride pages wait on the open re-check PRs again.
- 2026-12-08 — The homepage hero is Robert's own cut as a loop (his Dec 4 cut; he said merge on Dec 8): `film/hero-phone-12.*` (`tools/hero-loop.py`, his 15.35 s cut whole, started on the pink card, the editor's watermark filled in), one film for every screen, shown uncropped with nothing over it; the rest of the first screen takes the frame's own ground color (`--loop-ground`, `.hero--loop` in `/home.css`). His cut carries grain, glitch frames and "cycle for 2027": his call, on this film only; §3's rules stand everywhere else. `tools/hero-contrast.py` doesn't read this layout yet (no words over the film on phones). `CSS_V` 76.
- 2026-12-15 — Ranking tune-up: the Leadville event page says the 2027 lottery closed Dec 15, with results Jan 6 and registration Jan 7 (re-read at the race series' lottery page); Evergreen's town page opens on the Triple Bypass and Team Evergreen; `/guides/` and the pledge-per-mile guide get titles and descriptions in searched words (the guide's from its own example). Ride pages wait on the open re-check PR again.
- 2026-12-15 — Pages that don't rank get fixed, never noindexed (Robert: "if something isn't being ranked, we need fix it"). First group, the city day pages (43 of 138 drew no impressions in 60 days, each with one link in, from its hub): a ride on one or two days links up to its hub's day page in Nearby ("Tuesday group rides in Chandler →", `ridePage()` in build-rides.js). The re-check of Dec 15 merged with redirects for the two hubs that lost their rides (Hyannis, Abu Dhabi).
- 2026-12-15 — The Monday rides re-check merges its own pull request (Robert: "I don't wanna have to merge. You can do it"): on unless the repo variable `RIDES_AUTOMERGE` is "false", after the validator, tests and build, and never when a hub vanished with no 301 in `netlify.toml` (the run goes red instead). The weekly tune-up merges its own too; changes to pages with his byline still wait for his yes.
- 2026-12-01 — `/map/`, the whole map: one page of everything built since June 1, locked with a password of its own (ciphertext in the repo, decrypted in the browser; `tools/map-lock.js`). noindex, linked from nowhere.
- 2026-12-08 (later) — The loop hero came off the same day (Robert: "I just don't like it, and I've had some people give me some bad feedback"). The homepage hero is the film it was before: `hero-phone-8` / `hero-wide-9`, the mark and the caption over it (§3, the editorial homepage). Only `scripts/build-home.js` and `cfc-site/index.html` changed back; the `.hero--loop` rules in `/home.css`, the loop code in `/home.js`, `film/hero-phone-12.*` and `tools/hero-loop.py` stay in the repo unused, so `CSS_V` stays 76. The Dec 4 phone fixes to `#ride` and `#today` stay live.
- 2026-12-12 — Homepage version B is live (Robert: "Merge lets see how it goes"): the story-led page (the drone film, It changed me, five films and four photos edge to edge, 10,000 miles, Learning to race, three orgs with the third to be determined, the invitation), written by `tools/home-b/build.js`; `scripts/build-home.js` stands down while `tools/home-b/LIVE` exists. Version A's generator, sheets and script are untouched, so going back is one file and one run.
- 2026-12-13 — Version B's first screen is the rail-yard take again (Robert: "That the hero build it"): `hero-phone-8` / `hero-wide-9` in place of the drone loop, the words at the foot on phones with their own scrim, `tools/home-b/contrast.py` passes at nine sizes.
- 2026-12-13 (evening) — The homepage's first screen is the one take (Robert: "One-take film"): `hero-phone-13` / `hero-wide-11` from #283 built into version B in place of the rail-yard take, the phone's top scrim deepened so the mark and Menu read over the sky (`tools/home-b/contrast.py` passes). #283 closed, its films carried here. Rollback point: branch `rollback/2026-12-13-pre-hero` (main at 29ac476).
- 2026-12-13 — The shared closing statement on `creative/staging` is "Watch it happen." (Founder Approval 002-C; Robert, Directive 011-A: "Resolve the retired closing statement"): the default line in `pledge()`, on 2,539 inner pages; an event he's riding keeps its own line; the homepage and production untouched.
- 2026-12-13 — Directive 011, preliminary ruling, on `creative/staging`: main merged in (staging's homepage kept as 002-E left it); `scripts/graphics.js` (the five slots' facts and build rules, no drawing) and the workbench on `/try/components/#d011`; six unused or failing film exports moved to `archive/film/`; the inventory in `design/SITEWIDE-VISUAL-INVENTORY.md`.
- 2026-12-13 — `/review/`, the review page (Cadence's Directive 010 and Ruling 010-A; staged as PR #288, not live until Robert says): riders review group rides and races, four taps and a line, no name; the one review form for the site (ride pages and the check-in open it); reviews wait in a private queue Robert reads on `/dashboard/`, never a public issue; works without the page script; signed and anonymous reviews labelled.
- 2026-12-13 — Video OKs go private (form privacy Phase 3; staged on top of #288): `/cyclefor/`'s OKs wait in a private queue Robert reads on `/dashboard/` (Cleared or Drop), never a public issue; `/api/ok`, `submission-created.js` and the hourly backstop all land on one entry; `/privacy/` says so, and that the check-in and route notes are switched off.
- 2026-12-13 — #288 and #292 merged on Robert's go ("Good to go. Merge and get everything done"). Check-ins and routes go private (form privacy Phases 1 and 2): the private inbox (`lib/inbox.js`, `/api/inbox`, `submission-created.js`, the two hourly backstops), Check-ins and Routes on `/dashboard/`, `ride.js` v5 and `/rides/ride.js` v43; no hourly step opens an issue and the workflow lost `issues: write`; preview entries never reach a live queue (reviews too); ride-report notes lose emails and phone numbers before they're filed; `/privacy/` says all of it.
- 2026-12-13 — Posting a review needs no key (Robert: "You do what is best"): the hourly job reads the approved reviews from `/api/reviews/approved` and commits them with its own token; the dashboard says "within a day" and links Run workflow for sooner.
- 2026-12-13 — The canal film rebuilt clean on `creative/staging` (Ruling 002-D): all ten shots from Robert's iPhone clips in Photos, `friends-3a` / `friends-3b` (shot 4's two candidates), `/nov7/` on staging plays 3b; `tools/clean-film.py` gains the natural HDR chain, whole-frame snapping, a fixed seed and two-pass encoding to the old film's weight.
- 2026-12-13 — Ruling 002-D.1 on `creative/staging`: `friends-3b` selected with a new poster (`friends-3b-2`, shot 3 from the camera original), `friends-3a` archived off the repo (`excluded_media`), `home-b-friends-2` (540×960, on no page), the permanent film standard and `design/FILM-RECOVERY.md`; `tools/film-find.py` finds a film's clips in his Photos library, read only (tested).
- 2026-12-13 — The Build loop, set up as a pull request for Robert (not live until he merges): `loops/` (the map, the page rules, Tier A and B, the log), `content/QUEUE.md` and `content/hubs.json` (Phoenix metro, Tucson, the fundraising-ride towns, the 2027 events without a page), `scripts/check-pages.py` and `scripts/score-hubs.py`, `research/verify/`, `trust/`, two new reviewers (`source-credit`, `care-reviewer`) and loop sections for `editor` and `brand-ambassador`.
- 2026-12-13 — Nearby rows stop measuring from city pins (Robert approved it on #289): `nearText()` prints no "same start" or distance when either ride has only a city pin (about 720 "same start" rows were wrong); lesson L15 in `scripts/check-pages.py` keeps it that way.
- 2026-12-13 — Rider tips, not ratings (Cadence's Ruling 010-B; Robert: "People who put on group rides might get angry"): a group ride's four questions are now pace as posted, regroup, good for a first group ride and group size (form v 3; welcome and go-back gone, not kept privately); ride pages show "Riders say" with counts and tips and the host's "If a tip is out of date, tell us"; no verdict shows anywhere, old reviews included; races keep their four; `/review/` is "Ride it. Pass it on."; the check-in, the dashboard and `/privacy/` follow. Robert approved the staging screens, slides and Story the same evening ("I approve these") and it went live; an old ride review is labelled "Group ride review", never a tip.
- 2026-12-13 — The Build loop's rules for running on its own (Robert: "I would want them to merge and do everything on their own"): by `loops/APPROVAL.md` a Tier A batch merges itself, and a run may make and merge one loop fix, a small build-script bug its reviewers found, with its lesson ("Loop fixes"). It takes effect when Robert changes the scheduled task's prompt, which still pauses merging. First batch live the same day: PHX-01, Arizona Gravel Riders' Monday Morning Ride (#289).
- 2026-12-21 — Off-bike 2027 (`/offbike/`; Robert: "This should be on the site … I just wanna password"): the 218 apparel concepts as a private page, one at a time, Pass, Maybe or Keep; one password and a first name; the artwork locked in the repo and opened in the browser; the tally behind his own sign-in. Live the same day on his "Yes"; `/privacy/#offbike` says what it keeps.
- 2026-12-21 — Off-bike 2027 opens with a code, 2027, and asks for no name (Robert: "Early leaks don't matter, and I don't want people to have to use their name"): each browser keeps a random id for its own answers; Results lists Person 1, 2, 3; `/privacy/#offbike` follows.
- 2026-12-21 — Off-bike 2027 asks about the newest 36 pieces only (Robert: "too complicated"); the other 182 are a view-only Archive tab on the same page.
- 2026-12-21 — The off-bike studio (`/offbike/studio/`; Robert: a program for sizing the iron-on transfers, "one that we can use ourselves", on the site): art on a tee, sweatshirt, hoodie, bottle or cap in real inches, a placement card, the art at true size, print sheets. Nothing uploaded; `/privacy/#studio` says so.
- 2026-12-21 — The studio saves each piece as SVG, PDF and PNG (Robert: "I just need a vector file for each graphic"): vector when the art is vector, at the size set, mirrored on ask; the PDF is made in the browser.
- 2026-12-21 — Off-bike 2027 gets the twelve CFC × HAÜS collaboration pieces (J01 to J12) as their own set, first on the page: 230 in the catalog, 48 asked about, 182 in the Archive; answers and the code unchanged.
- 2026-12-21 — Off-bike 2027 asks about every piece again (Robert: "Everything", without losing votes or comments): all 230 in the vote, no Archive tab; answers and notes kept by piece id.
- 2026-12-26 — Off-bike 2027 gets "Final picks" over the All view: Robert's two approved mockups, locked like the rest and kept out of the vote (`tools/offbike/picks.js`); every answer, note and saved place unchanged. Live the same day on his "Yes", with the files for Benson: the original picture as a download and each pick as a studio piece (F01, F02). Two more that afternoon on his word (F03 the helmet tee, F04 the rider crewneck).
- 2026-12-27 — Off-bike 2027, P05 is the faded grape crew with riding glasses on the back (Robert: twenty logo placements for the back, "None are good"; a real graphic instead, "The glasses but better", "The purple", on "a color sweater we have", faded grape: "Yes!"): the front keeps the HAÜS oval and gets a "Watch it happen." tag at the bottom corner ("The front bottom watch it happen"), the back gets the pixel shield glasses with a pink lens, and the cycle for mark small under the collar where the small HAÜS was ("Cfc bellow the neck", after trying it up and down and eighteen wilder ways), cream and pink. Its sheet (`b-40.bin`) and its name in the catalog were re-sealed, same code and salt; its id, answers and notes are untouched. The grape is a recolor of the orange mockup, not a photo of the blank. The same day, on his word ("Perfect update and make this a final for benson"), it is the fifth final pick, F05 "Faded Grape Glasses Crewneck" (key `glasses`): one square picture of the front and back, its original 2,508 px, sealed with F01 to F04 by `tools/offbike/picks.js`. Vote page `V` 12, studio `V` 16.
- 2026-12-21 — The off-bike studio gets a designer side (Robert: "What if I want my designer to be able use the website like a tool … Its benson"): a shelf of kept pieces, master art as SVG with checks, the layout saved to the piece, a printer pack of every size, and a send to Robert, who approves or sends back. A private link for the designer; `/privacy/#studio` follows.
- 2026-12-21 — The designer side made easy for two (Robert: "easy colaberation"): "Size it in the studio" on a piece in the vote page (him and the designer only), the pop-up's picture on the piece, one notes thread, a picture as art until the vector exists, whose move it is on the shelf, "Pieces" in the header, and waiting pieces on the dashboard.
- 2026-12-21 — The designer side in plain words (Robert: "extremly intuitive like for like just a normal person"): picture cards, whose turn it is, numbered steps, one next button at the foot of the screen, no save button (it saves itself), and everyday words throughout.
- 2026-12-21 — The studio hands over a piece's vote-page picture as a file (Robert: "He needs the files so he can edit"): "Download this picture" on every piece, so Benson has something to draw from.
- 2026-12-21 — The studio shows one piece on the garment at a time; the first two designs (07, J01) drawn as vector files and loaded onto the shelf, so Benson adjusts them in the studio.
- 2026-12-21 — Every studio piece opens on its shirt (Robert: "I want everytging perfect"): a piece with no drawn design shows its vote-page picture cut out, on the right color garment at the picture's size, for sizing only; the colors of a drawn design change in the studio.
- 2026-12-22 — The studio makes the file (Robert: "push a button and it creates the file we use"): Make the file traces a piece's vote-page picture into an editable SVG in the browser and saves it on the piece; what it can't draw asks for a clean redraw, which a scheduled check picks up with a key of its own (`tools/offbike/redraw.js`).
- 2026-12-22 — The studio's last step is For the printer (Robert: "it gives them specifically what those printers need"): pick a printer, get one zip made the way it asked (file types, dots an inch, mirrored, background, space, sizes, file names) with a sheet of the sizes; the printers are a short list both of them keep.
- 2026-12-22 — The studio after two testers used it (Robert: "get this cleaned up and super usable"): the saved layout always shows, Saved means saved, approved pieces are locked for real, the printer step fills in on every path, photos and vector PNGs come out right, and about thirty smaller fixes.
- 2026-12-22 — The studio takes several designs on one piece (a file, or one brought in from another piece) and a note can be sent to Claude with "Ask Claude to do it": the scheduled check changes the design or the layout and answers on the piece.
- 2026-12-22 — The studio after the second tester's read: a design is no longer carried to a bottle or a cap (it broke the layout and the printer's files), a spot tap moves the design on that side only, buttons aren't swapped out under a finger, Saved shows only when the site has a layout. `V` 13.
- 2026-12-22 — Ranking tune-up (second versions of two Broken changes): an event page's description says what the event is first, from the first sentence of its summary, then the date (`answerFirst()` in build-events.js); the gravel calendar page's description names Unbound Gravel, SBT GRVL and Belgian Waffle Ride (`GRAVEL_NAMES`); every hub and area facet and day page's title carries its ride count, "No-drop group rides in Arizona (37 rides)" (the 225 list pages that drew no impressions in 60 days, group 2); the Seattle to Portland and Tour de Palm Springs calendar rows carry the dates and prices their organizers' pages give today.
- 2026-12-27 — `/kit-2027/`: the 2027 kit's process page for Benson on the site (Robert: "so this all lives with us but he can download anything he wants"): where the two kits landed, the path there, what still needs real artwork, and the ten vector files plus a zip as downloads. Unlisted and noindex; staged as a draft PR.
- 2026-12-27 (later) — `/kit-2027/` shows the kits and the files only (Robert: "Dont show my process"): the path, the reference pictures and the references note came off.
- 2026-12-27 — `/style/`: one unlisted page listing the working style pages (off-bike, the studio, the 2027 kit, the 2027 look, components), each with Open and Copy link (Robert: "so I can get the link").
- 2026-12-28 — `/finals/`: the finished 2027 pieces on one page to show Kale (Robert): the five off-bike final picks, opened from their locked files with the code in the link, and the kit in its two colors. Unlisted; a row for it on `/style/`. Staged as a PR.
- 2026-12-29 — Ranking tune-up: bike-shop and hotel list pages name their first three places and carry a count in the title; state and country ride pages say "Group bike rides in …" and no longer cut their description off mid-list (words only).
- 2026-12-31 — The `verify` skill and `scripts/page-weight.py`: one ordered check before any change is called done, with first-screen page weights on a baseline (Robert: "Yes" to a verify step and numbers to hit).
