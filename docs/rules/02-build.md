<!-- Part of the house spec. CLAUDE.md is the index and holds the always-on rules; this is §2, moved here word for word on Dec 31, 2026 (Stack and Shipping stay in CLAUDE.md). "CLAUDE.md §2" anywhere in the repo means this file. -->

## 2. How the site is built (continued)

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
