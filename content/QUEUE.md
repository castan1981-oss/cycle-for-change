# Build queue

The Build loop (loops/README.md) takes the **first item whose status is `next` or `open`**, top to bottom,
and the planned pages in `content/hubs.json` that name it. Tiers come from loops/APPROVAL.md; an item
marked B never merges itself. Statuses: `open` (not started), `next` (take this one), `in PR #n` (a pull
request is open), `done PR #n`, `waiting` (needs Robert), `blocked` (needs a change outside the loop).
When an item ships, the run sets its status and moves its pages from planned to built in `hubs.json`.

Batch size: up to 6 ride or event pages from one town, or 3 to 5 town-guide pages from one item. An
item with more pages than a batch takes runs until it's done. A lead is where to look, never a source.

No gear reviews, ever.

## Targets (Robert, Dec 13, 2026: "your prompts should feel a little delusional")

Set near impossible on purpose; the checks keep them honest. Every run reports where each one stands in its
pull request. They steer the order inside a track; they never skip a gate or a tier.

| # | Target | Today (Dec 13, 2026) | How it's measured | Who moves it |
|---|---|---|---|---|
| T1 | Every Phoenix metro group ride checked at its source in the last 30 days (the site's own rule is 90) | 14 of 57 (Dec 14: 18 of 57 with PR #300; Dec 17: 22 of 57, 2 of them from the Scottsdale batch) | `verified_on` of the rides `content/hubs.json` lists under phoenix-rides | PHX-07 re-checks, Monday's job |
| T2 | All 12 of Robert's 2027 rides have an event page, and each ride's town a full guide, before Feb 6, 2027 | 5 of 12 event pages | `content/hubs.json` hub events-2027-riding; the guides in Track 3 and TWN items | EVT-01 to EVT-07 (four wait for Robert: charity), FRT, TWN |
| T3 | Every mistake the site has fixed once is a check that fails the build | 15 lessons (L1–L15) and 3 site checks in `scripts/check-pages.py`; 36 pages on the known list | `loops/check-baseline.json` shrinks to nothing; a new fix gets a lesson the same day | Robert's merges (scripts/ and loops/ are Tier B) |
| T4 | Every rule in CLAUDE.md is either a check or cut, and the file is half its size | 1,694 lines | lines in CLAUDE.md; rules with a lesson | Robert (CLAUDE.md is his) |

## Track 1 · Phoenix metro, in full

Group rides first, one town a batch, then the Phoenix guide. Lead lists: the Nov 3 carousel project doc
("Leads from btwphx's Nov 4–10 post"), `research/rides/az/*.md` ("Couldn't confirm"). Most of these live on
Facebook, Instagram or invite-only Strava clubs; a ride whose only page doesn't load stays off and goes
back in the item's notes for Robert.

| ID | Item | Pages | Tier | Status | Notes |
|---|---|---|---|---|---|
| PHX-01 | Phoenix: new group rides | PHX Bike Bus · Critical Mass Phoenix · The Velo Wednesday Road · Coffee Grindin' (Arizona Gravel Riders) · Black Girls Do Bike Phoenix | A | done PR #289 | Dec 13, 2026: Coffee Grindin' built as Arizona Gravel Riders' Monday Morning Ride (Phoenix; the club says "our Monday ride", the page's name is ours from those words; start only on its Strava event). Re-check its start time the week of Mar 14, 2027. The Velo Wednesday Road is the listed Wednesday shop ride, nothing new. PHX Bike Bus, Critical Mass Phoenix and Black Girls Do Bike Phoenix: no page with a date loaded (search, criticalmass.in, a bot wall), so they wait for Robert. Leads for a later run: The Velo's monthly Sunday South Mountain ride, Arizona Gravel Riders' Tuesday Gravelcross nights at Papago |
| PHX-02 | Gilbert: new group rides | East Valley Short Loop (EVSL), Tue and Thu 5:30 am | A | waiting | One ride. If the scout finds more Gilbert rides on loadable pages, they join (up to 6). Dec 14, 2026: EVSL's Strava page didn't load (403, then a failed fetch), its last post seen was Aug 21, 2025 (past the 12-month gate) and its schedule is on Facebook; no other Gilbert ride outside Global Bikes (at its cap). Waits for Robert (`research/verify/2026-12-14-phx-02-to-06-leads.md`) |
| PHX-03 | Mesa: new group rides | CPR Ride · BikeMesa third-Friday ride · Hawesaholics / Babes Ride On (MTB) | A | waiting | Mesa has no listed ride yet: its first hub page may appear (the build handles it). Dec 14, 2026: no page for CPR Ride or BikeMesa's ride (searches found only city classes and annual events); Hawesaholics is Facebook only. Waits for Robert |
| PHX-04 | Tempe: new group rides | ASU Cycling Friday Ride · TBL Major Taylor Phoenix Riders · BABES Ride · Venture West SoMo Thursday night ride | A | waiting | ASU's calendar was stale since 2023; Venture West's shop town to confirm. Dec 14, 2026: The Friday Ride's Strava club (strava.com/clubs/TheFR, "Every Friday since 1999", departs Tempe, 6:00 am Oct–Apr) loads but has no dated post and no start: the best lead for a later run. The rest are Facebook only. Waits for Robert |
| PHX-05 | Scottsdale: new group rides | Moxie Le GRVL Group Ride | A | waiting | Moxie Multisport's town to confirm. Scottsdale already has 14 Valley rides. Dec 14, 2026: no page for the ride or the shop's rides found. Waits for Robert |
| PHX-06 | West Valley: new group rides | SouthWest Bicycles Cycling Club Sunday D ride | A | waiting | One slot under the 3-per-host cap. Fixie Fun waits: West Valley Casual Bike Rides already has 6 listed, over the cap (Robert's call which stay). Dec 14, 2026: the club's RideWithGPS calendar has had no D ride since Sept 27, 2026, so there's no weekly D ride to list; look again if D rides come back |
| PHX-07 | Valley re-check | The Valley rides last checked before Oct 1, 2026 that Monday's job hasn't reached, up to 6 from one town a batch | A | next | Through `tools/rides-apply.js` only. Skip while a `rides-upkeep` pull request is open. Never stamp `verified_on` on a ride nobody confirmed. Peoria in PR #300 (Dec 14, 2026: 4 rides, all 4 changed). Scottsdale on Dec 17, 2026: 5 rides read, 2 changed (Gainey Tuesday, now with the club's own "[Dead Ride]" title on the page; TriScottsdale Saturday, now 7:30 am), 3 couldn't be applied and stay as listed (Cyclologic Sunday Gravel: the shop's page and its JSON view disagree about Sundays off; TriScottsdale Six-Hill Thursday: no dated page; Gainey Thursday: the club's event now describes a different ride, but the record's stale 2018 Ride with GPS source can't be retired through `rides-apply.js`, so a re-stamp would keep printing it as the host's route; that needs a person). Still before Oct 1: Scottsdale 3 (those three), Goodyear 2, Sun City 2, Chandler 1, Phoenix 1, Gilbert 1, Surprise 1, Tempe 2. Next town: Goodyear and Sun City |
| PHX-08 | Queer and women's-focus rides | OutCyclists (LGBT road club, Scottsdale) · Phoenix Gravel Collective | B | waiting | Tier B: a queer audience. Research and stage them; Robert decides |
| PHX-09 | Robert's own rides | The Fruit Loop (back in spring 2027) · the Good Company rides | B | waiting | Nothing until Robert says what, where and when |
| PHX-10 | Phoenix guide, part 1 | routes · bike shops · coffee | A | open | Re-read every listing at its own page; add what the scouts find. Bicycle Haüs's home-shop card stays exactly as it is. Leave the guide's `verified` alone (loops/README.md, rule 8) |
| PHX-11 | Phoenix guide, part 2 | restaurants ("food") · hotels ("places to stay") · culture · bring your bike ("travel links": airports, airline bike fees, shipping, rental, transit rules) · the guide's front page | A | open | Stamp the guide's `verified` here, if PHX-10 shipped within 30 days |
| PHX-12 | Phoenix affiliate booking links | `travel_links` of kind `affiliate` | B | waiting | Money: only if Robert wants them |

## Track 2 · Tucson

| ID | Item | Pages | Tier | Status | Notes |
|---|---|---|---|---|---|
| TUS-01 | Tucson: group rides | New rides from `@ride-scout`, target 6 | A | open | Leads: `research/rides/az/az-tucson-north-state.md`; Fair Wheel Bikes' Tuesday Morning Ride (6:30 am, 825 E University Blvd) against the listed TMFR record (7:00) |
| TUS-02 | Oro Valley and Marana: group rides | New rides, target 6 | A | open | |
| TUS-03 | Tucson guide, part 1 | routes · bike shops · coffee | A | open | |
| TUS-04 | Tucson guide, part 2 | restaurants · hotels · culture · bring your bike · front page | A | open | Stamp `verified` if TUS-03 shipped within 30 days |

## Track 3 · The towns of the 2027 fundraising rides

Robert's charity rides and their towns: Tour de Palm Springs (Palm Springs), Center Ride Out (Los Angeles,
Ojai), Cycle to Zero and the Recovery Ride (San Francisco, Guerneville), Cycle for the Cause (New York),
Friends for Life (Toronto to Montréal). El Tour de Tucson is Track 2. The guides are fact pages (Tier A);
nothing on them talks about the ride's money or the orgs.

| ID | Item | Pages | Tier | Status | Notes |
|---|---|---|---|---|---|
| FRT-01 | Palm Springs guide, part 1 | routes · coffee · bike shops | A | open | The coffee page fails the page check today: a card with no site of its own |
| FRT-02 | Palm Springs guide, part 2 | restaurants · hotels · culture · bring your bike · front page | A | open | The restaurants page fails the same way |
| FRT-03 | Los Angeles guide, part 1 | routes · coffee · bike shops | A | open | Last checked Sept 30, 2026: the oldest destination guide |
| FRT-04 | Los Angeles guide, part 2 | restaurants · hotels · culture · bring your bike · front page | A | open | |
| FRT-05 | Ojai guide | culture · coffee · bike shops | A | open | The culture page fails the page check: cards with no site of their own |
| FRT-06 | San Francisco guide, part 1 | routes · coffee · bike shops | A | open | The coffee page fails the page check: a card with no site of its own |
| FRT-07 | San Francisco guide, part 2 | restaurants · hotels · culture · bring your bike · front page | A | open | |
| FRT-08 | Guerneville guide | routes · coffee · bike shops | A | open | |
| FRT-09 | New York becomes a full guide | new: routes · coffee · culture | A | open | Today an event-host page with restaurants, hotels and shops only. `kind: "destination"` follows the Ojai pattern |
| FRT-10 | New York guide, part 2 | new: bring your bike · refresh: restaurants · hotels · bike shops · front page | A | open | |
| FRT-11 | Toronto and Montréal | town guides | B | blocked | Town guides are US-only in `scripts/build-events.js` (state, NOAA normals). Needs Robert's call on a build change |

## Track 4 · 2027 events that still lack a page

Robert's own 2027 rides first, then Arizona's calendar. Charity rides are Tier B (loops/APPROVAL.md). Dates
only from the organizer; projected stays projected. A page never says Robert is riding it unless the
calendar's `riding` (his word) does.

| ID | Item | Pages | Tier | Status | Notes |
|---|---|---|---|---|---|
| EVT-01 | Fountain Hills events | Belgian Waffle Ride Arizona (Mar 5–6) · Specialized Cactus Cup (Mar 12) | A | open | Both at McDowell Mountain Regional Park. The Phoenix guide covers Fountain Hills (`covers`), so the strip comes for free |
| EVT-02 | Monterey | Sea Otter Classic (Apr 15–18) | A | open | No Monterey town guide; the page runs without a strip |
| EVT-03 | Chino Valley | Chino Grinder (Oct 16, projected) | A | open | The event build's lint refuses "Prescott" anywhere in event data: describe the place without it |
| EVT-04 | Palm Springs | Tour de Palm Springs (Feb 6) | B | waiting | Charity ride |
| EVT-05 | New York | Cycle for the Cause (Sep 24–26) | B | waiting | Charity ride, HIV/AIDS, the NYC LGBT Center: care reviewer too |
| EVT-06 | Toronto to Montréal | Friends for Life Bike Rally (Aug 1–6) | B | waiting | Charity ride, HIV/AIDS; outside the US (see FRT-11) |
| EVT-07 | San Francisco | Recovery Ride | B | waiting | Recovery; date TBA. Waits for a date and Robert |
| EVT-08 | Phoenix | Valley of the Sun Stage Race (from Feb 12) | A | open | |
| EVT-09 | Tucson area | Tucson Bicycle Classic · 24 Hours in the Old Pueblo · Mt. Lemmon Hill Climb · Owl's Head Butte Metric Century | A | open | Two are projected dates. Mt. Lemmon Gravel Grinder waits for a date |
| EVT-10 | Patagonia | Ruta del Jefe · Spirit World 100 | A | open | |
| EVT-11 | Sacaton | Rez Gravel (Jan 9) | A | open | A benefit weekend on the Gila River Indian Community: state the beneficiary as a fact from the organizer, never an ask. Soonest date in the queue |
| EVT-12 | Northern Arizona, one town a batch | Pinyons and Pines (Flagstaff) · Tour of the White Mountains (Pinetop-Lakeside) · Pedal the Petrified (Holbrook) | A | open | Pedal the Petrified has no organizer URL in the calendar yet |
| EVT-13 | Southern Arizona | Arizona Trail Race | A | open | |
| EVT-14 | Arizona charity rides | Tour de Cure Arizona · HonorHealth Tour de Scottsdale · Bike MS Arizona · El Tour de Zona · Project Echelon Fondo | B | waiting | Charity rides |
| EVT-15 | Prescott | Whiskey Off-Road | B | blocked | The event build refuses the word "Prescott" (CLAUDE.md's rule is about Robert's origin, the lint is wider). Robert's call |

## Track 5 · Towns of Robert's other 2027 rides (target T2)

The towns of his non-charity rides that have no full guide yet. Same `/town` team, same rules.

| ID | Item | Pages | Tier | Status | Notes |
|---|---|---|---|---|---|
| TWN-01 | Emporia, Kansas (Unbound Gravel) | routes · coffee · culture · bring your bike, then refresh restaurants · hotels · bike shops | A | open | Today an event-host page (restaurants, hotels, shops only, checked Sept 15). Two batches |
| TWN-02 | Monterey, California (Sea Otter Classic) | a new guide: routes · bike shops · coffee, then the rest | A | open | No guide yet. Opens with `@town-editor` Job 1 |
| TWN-03 | Chino Valley, Arizona (Chino Grinder) | a new guide: routes · bike shops · coffee | A | open | A small town: set `radius`. The event build refuses the word "Prescott", so the guide can't name the town next door |
