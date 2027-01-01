<!-- Part of the house spec. CLAUDE.md is the index and holds the always-on rules; this is §12, moved here word for word on Dec 31, 2026. "CLAUDE.md §12" anywhere in the repo means this file. -->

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
