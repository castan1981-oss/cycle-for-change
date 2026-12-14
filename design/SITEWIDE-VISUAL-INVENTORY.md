# Sitewide visual inventory and placement map (Creative Directive 011)

**For:** the Creative Director (Cadence). **From:** Claude, technical lead. **Date:** Dec 13, 2026.
**Read from:** `creative/staging` at `6b03a8213`. Production is frozen and was not touched. Nothing here is live.

Directive 011 asks for an audit, an inventory and a placement map, and says: "Do not independently establish the
graphic style." This file follows that. It says what exists, where a graphic or a film could go, what verified data
could drive it, and what the technical limits are. It proposes no look, color, type treatment, illustration style or
motion language. Every "slot" below is an empty place with a size and a data source, waiting for a master graphic.

Runs alongside 002-E. It does not touch the homepage master compositions or the photography intake.

## 1. The short version

1. **The site is 2,561 pages and 2,349 of them are the ride directory.** Those pages carry almost no picture of their
   own. Two ride pages have a film of that ride, and both fail the clean-film rule. The other 1,429 have no photograph or film of their own.
2. **The reference page has no film of its own.** `/rides/phoenix-az-downtempo-ride/` plays How we ride, the same
   drawn film that sits on 1,306 pages. Its other graphic is the state locator map. If the reference is the drawn
   top-down treatment of that film, the engine that drew it is in the repo and can draw more
   (`tools/how-we-ride/`). Please confirm that reading (question 1, §9).
3. **Every page shares one share card.** 2,552 pages send `og-cfc-2.png` when someone posts the link. Only the Fruit
   Loop has its own. This is the largest single surface with no page-specific graphic.
4. **A lot is already drawn from data, in code.** Locator maps on all 1,431 ride pages, 66 state detail maps, 72 terrain
   contour drawings, an 88-symbol mark sprite, and a full route map with a climb chart. The route block is built and
   waits on route files: 2 of 1,431 rides have one.
5. **Verified data is uneven, and that decides what can scale.** Day, start time, start place and kind of ride are on
   95 to 100 percent of rides. Distance is on 49 percent. A route is on 0.1 percent. A system that needs a route
   reaches two pages; one that reads day, time, place and pace reaches nearly all of them.
6. **Staging is 20 commits behind main** (the `/review/` page, the private queues, #295). It needs main merged in
   before any build starts, so nothing here is counted twice or missed.

Sheets, in `design/visual-inventory/`:

| File | What it shows |
|---|---|
| `reference-downtempo-390.jpg` | The reference page, whole, at 390 wide, as it renders on staging |
| `films.jpg` | One frame from each of the 19 films in `cfc-site/film/`, grouped by status |
| `drawn-components.jpg` | The mark sprite, the contour art, the detail maps and the brand drawings, shown plain |
| `route-block.jpg` | The route block as built (map with named climbs, climb chart, street map), from the TSR page |
| `ride-locator-map.jpg` | The locator map every ride page carries |

## 2. Every page template and what it carries now

Counts are built pages on staging. "Marks" are symbols from the sprite. "Own picture" means a photograph, film or
drawing that belongs to that page and no other.

### The ride directory, built by `tools/build-rides.js` (2,349 pages)

| Template | Pages | Visual assets today | Own picture |
|---|---|---|---|
| Ride page `/rides/<slug>/` | 1,431 | About 18 marks. Locator map on all 1,431. How we ride on 1,305 (tap to play). Town-guide tiles. Route block on 2. Ride film on 2. Shop photo wall on 1. | 2 pages |
| City, country and topic hubs (`/rides/<st>/<city>/`, `/rides/<st>/<city>/<kind>/`, `/rides/gravel/` and the like) | 862 | About 13 marks. Area map on 213. Contour drawing on 55. Photographs on 62. | 55 pages (contour) |
| State hubs `/rides/<st>/` | 51 | State map with ride dots on all 51. Photographs on 26. | Map |
| Finder `/rides/` | 1 | US map with every ride, 12 marks, one photograph | Map |
| `/rides/about/` | 1 | How we ride with all nine in words | Film |
| `/rides/add/`, `/find-a-ride/` | 3 | Marks only, or one photograph | None |

### Events and calendar, built by `scripts/build-events.js` and `scripts/build-calendar.js` (49 pages)

| Template | Pages | Visual assets today | Own picture |
|---|---|---|---|
| Event page `/events/<slug>/` | 14 | Photographs (52 across the 14), about 18 marks, the town's contour drawing on 10 | Yes |
| Events by state | 10 | One or two photographs | Shared photos |
| Events index | 1 | Ten photographs | Shared photos |
| 2027 calendar (home, months, categories, riding, all) | 24 | About 107 marks a page; 15 photographs across two pages. Dense lists. | None |

### Town guides, built by `scripts/build-events.js` from `data/towns/` (105 pages)

| Template | Pages | Visual assets today | Own picture |
|---|---|---|---|
| Town guide `/towns/<state>/<town>/` | 18 | Photographs on 15, contour drawing on 13, about 12 marks | Yes |
| Town sub-pages (ride, coffee, fix, sleep, eat, culture) | 86 | About 41 marks a page. Photographs on 8. | Mostly none |
| Towns index | 1 | US map, 14 photographs | Map |

### Editorial, by hand with shared chrome (33 pages)

| Template | Pages | Visual assets today | Own picture |
|---|---|---|---|
| Guide `/guides/<slug>/` | 21 | One photograph on 11. No picture on 10. No diagrams, on pages about tire pressure, wheel sizes, spoke tension and tubeless setup. | 11 pages |
| Field note | 5 | One photograph on 4. One film (`group-ride-1`, fails 002-D). | Yes |
| Field notes index, guides index, journal | 4 | Card photographs | Shared photos |
| Resources (index, teens, young adults, adults) | 4 | One photograph on one page. Health-safety rules apply. | Almost none |

### Brand and single pages

| Page | Visual assets today |
|---|---|
| Homepage | Covered by 002-E and the master compositions. Out of scope here. |
| `/about/` | One film (`about-bike-3`), one photograph, one opening animation |
| `/fruitloop/` (3 pages) | How we roll, the chalk logo, its own share card |
| `/cyclefor/` | A canvas piece driven by script, 4 marks |
| `/nov7/` | One film (`friends-2`, fails 002-D), one photograph. The event was canceled. |
| `/tonight/`, `/brief/`, `/toolkit/` | One photograph or none. `/brief/` draws a ride card from a rider's file in the browser. |
| `/contact/`, `/privacy/`, `/methodology/`, 404 | None, or one photograph |
| `/review/` | On main, not yet on staging |
| `/training/`, `/dashboard/`, `/map/`, `/ride/` | Private tools or the check-in app. No site chrome. Suggest these stay out of scope. |

## 3. Film inventory

Nineteen films in `cfc-site/film/` (58 MB with posters). All are H.264 and silent. No page uses the `autoplay`
attribute; a script starts a film when it is on screen, on a wide screen, when the reader has not asked for reduced
motion. Phones get a still or tap to play. See `films.jpg`.

### Illustrated and educational (the `film_graphic` category, Ruling 002-E)

| Film | Size, length | Where | Source | Notes |
|---|---|---|---|---|
| **How we ride** `how-we-ride-3` | 720×1280, 1:15 | 1,305 ride pages and `/rides/about/` | `tools/how-we-ride/film.html`, rendered by `render.py`. In the repo. | Drawn in code from one clock; each frame is the same whichever frame came before, so it re-renders exactly. Nine chapters, each made to stand alone. Six riders from above on a lane, typography on screen. Not shown on Critical Mass, open streets, or in left-hand-traffic countries. Text version on `/rides/about/#how-we-ride`. |
| **How we roll** `fruit-loop-how-we-roll-2` | 720×1280, 1:24 | `/fruitloop/` and the Fruit Loop's ride page | **Not in the repo.** | The Fruit Loop's chalk version of the same idea. A different drawing style from How we ride. |

These are the only two. There is no other explainer, diagram film or animated graphic on the site. The Instagram
"speed + slices" cut of How we ride and the Left Field pieces live in the claude.ai project, not on the site.

### Documentary, on a page and passing

| Film | Size, length | Where |
|---|---|---|
| `hero-phone-8`, `hero-wide-9` | 608×1080 4.5 s; 1620×960 2.9 s | Homepage (002-E scope) |
| `home-b-alone-1`, `home-b-road-1` | 1280×720 9.8 s; 720×900 8.2 s | Homepage (002-E scope) |
| `about-bike-3` | 864×1080, 3.7 s | `/about/` |

### Documentary, failing the clean-film rule (002-D), 16 MB

`home-b-friends-1`, `friends-2`, `home-b-group-1`, `group-ride-1`, `shop-ride-7`, `tsr-1`. Details in
`design/FILM-AUDIT.md`. Three are still on inner pages on staging: `friends-2` on `/nov7/`, `group-ride-1` on one
field note, `shop-ride-7` on the Friday shop ride page. `tsr-1` was the TSR page's film.

### In the folder, on no page, 27 MB

`hero-phone-12` (carries the mark as type), `home-b-hero-1`, `home-film`, `road-film-2`, `road-film-3`,
`today-oct12-1`. Earlier cuts. Keep, archive or delete is Cadence's and Robert's call (question 6).

## 4. Drawn components that exist today

See `drawn-components.jpg`. All are drawn clean in SVG, take their color from the page, and are generated by a script
unless marked.

| Component | Where it lives | Count | Driven by | Reusable as is |
|---|---|---|---|---|
| The mark, five cuts | `scripts/mark-2027.js` | 5 | Fixed | Yes. Not reopened. |
| Mark sprite | `cfc-site/rides/marks.svg` | 88 symbols, 26 KB | Fixed. 24 grid, one 1.7 stroke. | Yes, with cleanup (below) |
| Locator and area maps | `mapFigure()` in `tools/build-rides.js` | 1,431 ride pages, 264 hubs | Ride coordinates, state outlines | Yes. Takes dots, labels, a ring, a zoom. |
| State and country detail maps | `tools/geo-detail.js` → `rides/maps/detail/` | 66 | Natural Earth, AWS terrain tiles | Yes |
| Base maps | `rides/maps/us.svg`, `world.svg` | 2 | Natural Earth | Yes |
| Terrain contour drawings | `tools/contour-art.js` → `rides/art/`, `towns/art/` | 59 and 13 | Elevation data at a town's coordinates | Yes. Any place with coordinates. |
| Route map with named climbs | `tools/route-map.py`, `rides/route.js` | 2 rides | A GPX file | Yes. Waits on files. |
| Climb chart | Same | 2 rides | A GPX file | Yes |
| Street route map | Same, OpenStreetMap credit | 2 rides | A GPX file | Yes |
| Ride card drawn in the browser | `cfc-site/brief/card.js` | 1 page | A rider's own file | Possibly; reads in the browser only |
| 2027 route drawings | `img/route-2027.svg`, `img/home/map-2027.svg` | 2 | By hand from the event list | The first uses mono caps; debt under Directive 002 |
| Shop wall line drawing | `rides/art/haus-wall-1.svg` | 1 | By hand | Saved, not shown |
| Share card renderer | `tools/brand-files.py`, `tools/og.py`, `templates/og/` | 1 card in use | The mark | Yes. Can render a card per page. |
| Film player | `cfc-site/rides/film.js`, 44 lines | Every film off the homepage | — | Yes |
| Code-drawn film engine | `tools/how-we-ride/` | 1 film | A script of scenes on one clock | Yes. The base for any new educational animation. |

Motion on the site today is small: two CSS animations in the stylesheets (`ab-open` on `/about/`, `gr-wall` on the
shop wall), the homepage's own, the film player, and hover and open transitions on three timings
(120, 200, 320 ms in `design/tokens.json`). There is no animation library, no Lottie and no scroll-driven motion.

Cleanup the sprite needs whatever the style becomes: two ids appear twice (`m-film`, `m-at`); `m-board`, `m-vote`,
`m-strava` and `m-no-card` are used on no page; `m-pledge` is on one. Pledge, board and vote are retired ideas.

## 5. Verified data a graphics system can read

Directive 011: "a scalable graphics system using verified ride, race and destination data." This is what is
verified and how far it reaches. A graphic should only read a field in this table, and a page without the field gets
no graphic for it. Nothing is estimated or filled in.

### Group rides, `cfc-site/rides/rides.json` (1,431 records, each with sources and a checked date)

| Field | Records | Share |
|---|---|---|
| Name, city, country, host, kind of ride (road 884, social 521, mountain 147, gravel 75, mixed 53) | 1,431 | 100% |
| Coordinates | 1,431 | 100%, but see the note |
| Days of the week; weekly, monthly or irregular | 1,420 | 99% |
| Start time | 1,374 | 96% |
| Start place by name | 1,356 | 95% |
| Pace, in the host's words | 1,251 | 87% |
| Drop policy known (no-drop 483, groups 285, drop 56) | 824 | 58% |
| Who it is made for | 714 | 50% |
| Distance | 697 | 49% |
| Length of the ride in minutes | 339 | 24% |
| Season months | 307 | 21% |
| Year founded | 94 | 7% |
| A route file | 2 | 0.1% |
| Rider reviews | A handful | — |

Note on coordinates: 970 rides are placed at their start point and 461 only at their city. A graphic that marks a
start point must use the first group only. The locator map already respects this.

### Races and events

| Source | Records | Fields with good cover |
|---|---|---|
| Event pages, `data/events/` | 14 | Distances 14, start coordinates 12, elevation gain 10, founded, terrain, cost |
| 2027 calendar, `data/calendar-2027.json` | 645 | Category and region 645, distances 579, confirmed dates 501, elevation 158, cause 184, start and end city 92 |

No event has a course file in the repo. A course line or profile for a race needs the organizer's file and its terms.

### Destinations

| Source | Records | Fields |
|---|---|---|
| Town guides, `data/towns/` | 18 | Coordinates, elevation, population, airports, and counted lists of rides, shops, coffee, hotels, restaurants |
| Climate normals, `data/climate/` | 18 | NOAA 1991–2020 monthly normals from the nearest station, with the station named |
| Terrain | Anywhere | Contours from public elevation tiles |

### Robert's own riding

The Strava rule stands and Directive 011 does not change it: the tally and the ride log only, no Strava data through
an AI step or turned into prose. His own route files in `data/routes/` (two today) are his to place.

## 6. Placement map

One row per place a graphic or film could go. "Reach" is how many pages could fill the slot with data that is
verified today. "Tier" is the motion tier from §7: 0 a still drawing, 1 a drawing that moves once on the page, 2 a
rendered film. The Creative Director decides which slots are used, what goes in them and what they look like.

### Ride page (1,431 pages). The reference template.

| # | Slot | Position now | Data it could read | Reach | Tier |
|---|---|---|---|---|---|
| R1 | Page identity at the top | Name and three fact rows; no picture on 1,429 pages | Name, kind, day, time, place, pace | 1,374 to 1,431 | 0 or 1 |
| R2 | Share card | One card for the whole site | Same as R1 | 1,431 | 0 |
| R3 | Week rhythm | Text: "Every Monday, 8:00 pm" | Days, frequency, start time | 1,374 | 0 or 1 |
| R4 | Pace and drop policy | Text rows | Pace words 1,251; drop policy 824 | 824 to 1,251 | 0 or 1 |
| R5 | Distance and time on the bike | Text, or absent | Distance 697; minutes 339 | 339 to 697 | 0 |
| R6 | Locator map | Built | Coordinates | 1,431 | 0, could be 1 |
| R7 | Route, climbs, climb chart | Built; empty state on 1,429 pages | A route file | 2 | 0 or 1 |
| R8 | Route empty state | Text and one button | None needed | 1,429 | 0 |
| R9 | Educational film | How we ride | — | 1,305 | 2 |
| R10 | Film of this ride | Two pages, both failing | Robert's own footage, clean | His rides only | 2 |
| R11 | Season | Text | Season months | 307 | 0 |
| R12 | Town-guide tiles | Seven tiles with marks | Town counts | Rides in the 18 towns | 0 |
| R13 | Rider reviews summary | Counts in text | Posted reviews | Few today | 0 |

### Ride hubs (913 pages: 862 hubs and 51 states)

| # | Slot | Data | Reach | Tier |
|---|---|---|---|---|
| H1 | Hub identity and share card | Place, ride count, kinds | 913 | 0 |
| H2 | Area map | Coordinates | Built on 264 of 913 | 0 or 1 |
| H3 | The week in this town | Days and times of every ride there | All hubs with rides | 0 or 1 |
| H4 | Terrain drawing | Elevation at the town | Built on 55; possible on all | 0 |
| H5 | Mix of rides | Kind, drop policy, pace | All | 0 |

### Events and calendar (49 pages)

| # | Slot | Data | Reach | Tier |
|---|---|---|---|---|
| E1 | Event identity and share card | Name, date, place, distances | 14 | 0 |
| E2 | Distances and climbing | Distances 14, elevation 10 | 10 to 14 | 0 or 1 |
| E3 | Course line and profile | A course file | **0 today.** Needs organizer files. | 0 or 1 |
| E4 | Typical weather for the date | Climate normals | Events in the 18 towns | 0 |
| E5 | Photograph or film | Robert's own, once he has ridden it | His events | 2 |
| C1 | The year at a glance | Dates, category, region | 501 dated of 645 | 0 or 1 |
| C2 | Month and category headers | Counts | 24 pages | 0 |
| C3 | Calendar row marks | Category, distance | 645 rows | 0 |

### Town guides (105 pages)

| # | Slot | Data | Reach | Tier |
|---|---|---|---|---|
| T1 | Town identity and share card | Name, state, elevation, counts | 18 guides, 86 sub-pages | 0 |
| T2 | Terrain drawing | Elevation | Built on 13 of 18 | 0 |
| T3 | Climate by month | NOAA normals | 18 | 0 or 1 |
| T4 | Getting there | Airports, coordinates | 18 | 0 |
| T5 | Sub-page headers (ride, coffee, fix, sleep, eat, culture) | Counts and picks | 86, mostly without a picture | 0 |
| T6 | Places on a map | Listed places | Only where a place has checked coordinates; not all do | 0 |

### Editorial (33 pages)

| # | Slot | Data | Reach | Tier |
|---|---|---|---|---|
| G1 | Technical diagram | The guide's own facts (tire pressure, wheel sizes, tread, width, spoke tension, hubs, tubeless, aero) | 9 gear guides | 0, 1 or 2 |
| G2 | Guide header and share card | Title | 21; 10 have no picture | 0 |
| G3 | Educational animation | Charity-ride how-tos (first ride, packing, fundraising) | 7 guides | 2 |
| F1 | Field note and opinion header | Robert's rule: his bikes, photos of him, or a graphic | 5 notes, the opinion series to come | 0 |
| F2 | Route of the ride written about | His own route file | Notes with a file | 0 or 1 |
| S1 | Resources pages | Health-safety rules decide. Suggest stills only, no motion. | 4 | 0 |

### Brand and utility pages

| # | Slot | Reach | Tier |
|---|---|---|---|
| B1 | `/about/` beyond its one film | 1 | Cadence's call |
| B2 | `/review/`, `/toolkit/`, `/tonight/`, `/brief/`, `/contact/` headers and share cards | 5 | 0 |
| B3 | 404 and empty states (no rides near you, no route yet, no reviews yet) | Sitewide | 0 |
| B4 | The closing block on every inner page ("Watch it happen.", 002-C) | About 2,550 | 0 or 1 |
| B5 | Loading and transition states of the finder and maps | 3 tools | 1 |

Where the reach is: R2, H1, E1, T1 and G2 together are a per-page share card for about 2,550 pages from one
renderer. R1, R3 and R4 put a graphic made of verified facts on about 1,370 ride pages. Everything that needs a route
or a course file reaches almost nothing until files arrive.

## 7. Technical plan: responsive, reduced motion, accessibility, performance

These are build rules, not style. They hold whatever the master graphics look like.

**Three tiers.** Every graphic is built as tier 0 first.

- **Tier 0, still.** Inline SVG written by the generator at build, colored from the tokens, no script. This is also
  what a reader with reduced motion, a slow connection or no script sees.
- **Tier 1, moves once.** The same SVG, animated with CSS when it comes on screen, once, then still. No loop. No
  library. No motion tied to scrolling.
- **Tier 2, rendered film.** For anything longer than a few seconds or with typography in motion: drawn in code on
  one clock with the How we ride engine, rendered to H.264 with an AVIF, WebP and JPEG poster. Tap to play.

**Responsive.** 390 first, then 768 and 1440, matching the master compositions. Art-directed versions for phone and
wide come as separate masters, never a crop guessed in CSS. Films: a 9:16 or 4:5 cut for phones and a wide cut where
the layout needs one. Every picture and film carries its width and height so nothing shifts as it loads.

**Reduced motion.** `chrome.css` already stops all animation and transition for readers who ask for it, on every page
that loads it. The homepage, `/ride/`, `/training/`, `/dashboard/` and `/map/` do not load it and carry their own
guard; any new motion there needs the same. Tier 1 shows its finished state. Tier 2 never starts itself. Nothing
flashes more than three times a second.

**Accessibility.** The floor in `CLAUDE.md` §3 stands: WCAG AA, 44 px targets, visible focus, a still on phones.

- A graphic that carries information has a text name and the same facts in the page as text. A graphic never holds
  the only copy of a fact.
- A decorative graphic is hidden from screen readers.
- The pink is 4.13:1 on the concrete ground, so it carries large type only. Graphics need a second cue besides color.
- An educational film with words has the same words on a page (How we ride already does). Films are silent, so no
  captions are needed; if one gets sound, it gets captions.
- Anything that moves for more than five seconds has a pause control.

**Performance.** Numbers to hold, measured on staging before a merge.

| Budget | Today | Proposed limit |
|---|---|---|
| Ride page HTML | 53 KB | Up to 15 KB more for all inline graphics |
| Requests above the fold for graphics | 1 (the sprite) | No new ones |
| Film before a tap | 0 bytes (`preload="none"`) | Stays 0 |
| Poster | 40 to 90 KB | 60 KB at 390 wide |
| Largest picture on first screen | A photograph or text | Never a film |
| Stylesheets | `chrome.css` 68 KB, `rides.css` 78 KB | No growth without removing something |
| Build | 2,349 ride pages on every deploy | Graphics computed in the same pass; no per-page image rendering at deploy |

The last row matters for share cards. Rendering 2,550 PNG cards on every deploy is too slow. Two ways that work:
render cards only for pages whose facts changed and commit them, or render on request through a function with a long
cache. That is a build decision I will bring once the card design exists.

**Enforcement.** The creative lock (`scripts/creative-lock.js`) already fails a pull request that adds a retired
color, font, grain or a failing film. Once the Creative Director approves the system, the lock can also hold: a film
registered as documentary carries no type; every graphic generator reads only fields listed in §5; no stock or
generated imagery enters `cfc-site/`.

## 8. What Directive 011's principles already rule out

Checked against the repo so nothing below gets proposed later.

- "No fabricated documentary footage": nothing generated, nothing reconstructed, Robert's appearance never altered
  (002-E). Stands.
- "No text burned into documentary films": the same rule as 002-D. Six films fail it today (§3).
- "Purpose-built educational animations may contain typography": matches the `film_graphic` category. How we ride
  and How we roll are the two.
- "No generic stock illustrations or decorative filler": there is no stock illustration on the site. Every drawing in
  §4 comes from data or from the mark.
- "Restrained use of approved CFC colors": mint, wine, Overpass Mono and the capital kickers are still on production
  as known debt (Directive 002). The reference page shows them in its labels and footer. A new graphic should not
  lean on any of them.

## 9. Questions for the Creative Director and Robert

1. **What is the reference?** The Downtempo page has no film of its own. Is the reference How we ride (the top-down
   drawn treatment), the page as a whole, or both?
2. **One educational style or two?** How we ride and How we roll are drawn differently. Does the Fruit Loop keep its
   chalk, or do educational films share one language?
3. **Which slots first?** §6 marks reach. My technical suggestion on order only: share cards, then R1/R3/R4 on ride
   pages, then guides diagrams, because that is where pages have nothing and data is complete.
4. **Routes.** The route block is the richest graphic on the site and shows on two pages. Should collecting route
   files from hosts become its own effort, or should the system be designed to not depend on them?
5. **Race courses.** None on file. Ask organizers, or leave course graphics out?
6. **Old films.** Six unused files (27 MB) and four failing files no page should add. Archive outside the site?
7. **The sprite.** 88 marks in one stroke. Kept and extended, or redrawn as part of the new system?
8. **Private tools and the check-in app.** In or out of the identity work?
9. **`/nov7/`.** The event was canceled and its film fails 002-D. Retire the page?

## 10. What I need to start building

From the Creative Director, per slot that is approved: the master graphic at 390, 768 and 1440; the rule for how it
changes with data (what a Monday looks like against a Saturday, a 12-mile ride against a 60); its still state; its
motion direction if it has one; and what it shows when a field is missing. From Robert: approval, and the answer to
question 1.

Then the order of work is: merge main into `creative/staging`; build each approved component once in
`scripts/` as a function that takes verified fields and returns SVG; show it on `/try/components/`; place it by
template; check 390 first, reduced motion, contrast and the budgets in §7; open a pull request to staging. Nothing
merges to production until Robert ends the freeze.
