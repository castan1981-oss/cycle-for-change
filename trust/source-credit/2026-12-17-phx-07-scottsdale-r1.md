# source-credit: phx-07-scottsdale, round 1

- Date: 2026-12-17 (America/Phoenix)
- Branch: batch/2026-12-17-phx-07-scottsdale
- Commit read: 8a1f672f458b13e117b127ce1c0badf52765d385 (compared with origin/main 802c3f49e4df62f1d7004ad4556f0a3900a3751c)
- Queue item: PHX-07 · Tier A
- Pages: /rides/scottsdale-az-scottsdale-cycling-gainey-thursday/ (changed) · /rides/scottsdale-az-scottsdale-cycling-gainey-tuesday/ (changed) · /rides/scottsdale-az-triscottsdale-saturday-group-ride/ (changed) · /rides/scottsdale-az-cyclologic-sunday-gravel-ride/ (couldn't confirm, not changed) · /rides/scottsdale-az-triscottsdale-thursday-six-hill-ride/ (couldn't confirm, not changed) · the rides, events, calendar and town-guide rebuild (529 files against main)
- Result: FAIL

I opened the sources again myself today. With curl: both Strava club event pages (815123 and 814572, their
`__NEXT_DATA__`: title, level, terrain, address, the full description, the club's own description), the club's
Google Sheet as CSV (the 2026 tab, every row), and the Ride with GPS route 29074769. triscottsdale.com resets curl's
connection, so I read it twice through the page-fetch tool with different questions: the Saturday and Thursday
entries word for word, the "Check our Calendar" link, the Waiver links and the "or just show up" sentence. Both reads
agree with the note's quotes, and the Saturday times match the sheet. I then compared every sentence the batch wrote
with the source text, run by run. A public Strava club event page is the club's own page (CLAUDE.md §6, "Proof that
works"), and I agree with that here: it is the club's own event page, and it is where this batch's facts for the two
Gainey rides came from. For the Saturday ride the club's own calendar sheet is the source, and the club's page links
it. Every quote in the two Gainey notes is verbatim from the raw event data (whole sentences, or whole list lines
like "#1 At the top of N 124th St"), and the Saturday quotes are verbatim from the sheet's rows. The facts are
paraphrased except where the must-fix items below say otherwise.

## Pages
- /rides/scottsdale-az-scottsdale-cycling-gainey-thursday/: FAIL, 5 must-fix (items 1 to 5).
  - Check 1: pass for the facts that changed. All 11 in the note trace to the club's event 815123: Thu Dec 17 at 5:30
    am, the name "Gainey Thursday (Hidden Hills)", 8977 N Scottsdale Rd, Advanced / Hilly, fast, the five hills, the B
    group that skips the first hill, the regroup at the top of N 124th St, Adero on the last Thursday with a neutral
    descent, lights and traffic laws, invite-only, rain likely cancels. The club is named and linked (first button
    "Strava club", "Check the host's page", "Join the Strava club", "More"). Taking off "year-round", "free", the
    29-mile figure and the 2018 route link from `links` is right.
  - Check 3: FAIL. `description`, `pace` and the `evidence` line carry the host's sentence with words swapped, an
    8-word run in two of them (items 1 to 3). `visitor_notes` shares "at the top of N 124th St" (7 words, a street
    instruction) and nothing else of length.
  - Check 2 and 4: FAIL. "The host posts routes on Ride with GPS" and a "Routes on Ride with GPS" button point at a
    private rider's 2018 route, not the club's (item 4). The "(southeast corner)" and "Gainey Village" start wording is
    not on the club's page (item 5).
  - Not a fail, see "Could be better": `drop_policy` "groups" ("Splits into pace groups") from "B group skips the first
    hill".
- /rides/scottsdale-az-scottsdale-cycling-gainey-tuesday/: FAIL, 2 must-fix (items 6 and 7).
  - Check 1: pass for the facts that changed. 8989 N Scottsdale Rd, Tue Dec 22 at 5:30 am, Advanced / Flat, the KOM and
    sprint points, two regroup points, lights, invite-only and rain all trace to the club's event 814572. Taking off
    "year-round" and "Same corner as the club's Thursday and Saturday rides" is right (the addresses no longer match).
    `drop_policy` going to unknown is right: the event names regroup points and no groups.
  - Check 3: pass. The longest run shared with the event is 6 words ("bring front and rear red lights", an instruction
    to riders); the `description` shares 4. The carried-over `pace` and `description` are close paraphrases (reordered,
    three-word runs at most).
  - Check 4: FAIL. The page keeps "Gainey Village (Scottsdale Rd and Doubletree Ranch Rd)" beside the club's new address,
    and says nothing of the "[Dead Ride]" tag the club's own title carries (items 6 and 7).
- /rides/scottsdale-az-triscottsdale-saturday-group-ride/: PASS. 8 facts traced.
  - Check 1: the club's own two pages. Sat Dec 19 and Sat Dec 26 at 7:30 AM, no later dates, the route names (Towers, Los
    Gatos - Toms Thumb, 9 mile, special), and the 2026 pattern of times (7:30 Jan to Feb, 7:00 Mar, 6:00 Apr to mid June
    and Sept with Apr 18 at 6:30, 5:30 from Jun 20 to Aug 29, 6:30 Oct, 7:00 Nov with Nov 28 at 7:30, 7:30 Dec) match the
    CSV (Mar 28, with three race conflicts, has no time). Village Tavern, 8787 N. Scottsdale, "START TIME VARIES -CHECK
    CALENDAR", the two pace groups and 50-60 miles, and "(or just show up!)" match the club's page. The waiver "on the
    club's site" is real: the page links "Waiver" and "WAIVER" (triscottsdale.com/waiver and /waiver-1), though the
    batch's note lists it as unopened. The sheet is the club's own: its page says "Check our Calendar for routes and
    start times" and links that exact Sheet. It is not another site's calendar.
  - Check 2: "Hosted by TriScottsdale"; the first button, "Host's website", is the club's page; "More" and the "Check the
    host's page" line are the club's own calendar sheet. triscottsdale.com carries one host, so it is the host's website
    (no shared site). No community calendar carries the ride and `data/ride-calendars.json` has no diff. The page shows
    no raw feed as a button or check link: the sheet's `edit?usp=sharing` link is the one riders see, and the CSV export
    shows only as a citation, "source 3", in the Checked line (`check-pages.py` L1 is clean; see "Could be better").
  - Check 3: pass. The schedule sentence summarises the club's times in our words and doesn't copy its rows or its
    structure. `ride.ics` and the Google Calendar link are built from our own record, not from the sheet. One carried-over
    line, the `pace`, shares an 11-word run with the club's pace line (see "Could be better").
  - Check 4: pass. "Early starts: bring lights in the darker months" is gone because it wasn't the club's. The
    7:30 am start is the club's posted time for the only two dates it has up, and the page says the posted dates end
    Dec 26 with no 2027 dates. The "Next ride" comes down by itself after Dec 26 (`ran-out`).
- /rides/scottsdale-az-cyclologic-sunday-gravel-ride/: PASS. Nothing changed. The record is byte-identical to main
  (verified_on 2026-09-30, still `active`), only a changelog line was added, and no page of it was rebuilt. Nothing was
  stamped, as `unreachable` intends. The note's one fact that could change the page (the JSON view's "taking Sundays off
  through the end of the year") is not on the page, which is right: it is undated and conflicts with the served page.
- /rides/scottsdale-az-triscottsdale-thursday-six-hill-ride/: PASS. Nothing changed. The record is byte-identical to main
  (verified_on 2026-09-30), only a changelog line was added. The one line of its page that moved is the Nearby row's name
  for Gainey Thursday. Nothing was stamped.
- Check 5, the records a Tier A batch leaves alone: pass. A script compared `cfc-site/rides/rides.json` with main: 1,432
  records on both sides, 0 added, 0 removed, 3 changed (the three above). The Fruit Loop's record
  (`phoenix-az-cycle-for-change-fruit-loop`), all 47 records with `lgbtq` in `inclusive_focus` and the Bicycle Haüs Friday
  Shop Ride are byte-identical. `data/towns/*.json` (so Bicycle Haüs's `home_shop` card), `data/events/*.json`
  (center-ride-out, cycle-to-zero, el-tour-de-tucson) and `data/ride-calendars.json` have no diff. The Phoenix guide
  pages changed only where a ride's name or time moved (the Gainey Thursday name, TriScottsdale's 6:30 am to 7:30 am);
  the home-shop card is untouched. `python3 scripts/check-pages.py --paths`: 529 files, 0 outside Tier A.
  `python3 scripts/check-pages.py`: 0 failing. No Tier B record was touched, so the batch is still Tier A.
- Check 6, people: pass. No rider's or leader's name, and no private phone number, is on a page, in the data or in the
  notes. The one phone number (the shop's, 480-699-5358) is Cyclologic's own, from its own pages, and sits in the batch
  file's note and the Cyclologic research note (the changelog's clipped line cuts it off). The Ride with GPS route in
  item 4 belongs to a private rider's account; I have not written the account's name here and the page doesn't print
  it, but the page links to that rider's route.

## Must fix
`cfc-site/rides/rides.json` is written by the tools, never by hand. Put each change below in
`research/rides/upkeep/2026-12-17-phx-07-scottsdale.json` and re-apply that batch on main's `rides.json` with
`node tools/rides-apply.js`, then run `node tools/build-rides.js`, `node scripts/build-events.js` and
`node scripts/build-calendar.js` again. I dry-ran items 1 to 3 and 5 to 7 that way on scratch copies of main's data
(nothing in the repo): the batch applies, validation shows no new errors, and `derive-ride-fields` keeps the days, the
5:30 am times and `season` null. None of the replacement sentences shares more than 4 words with its source, apart
from the host's own title quoted in item 7. Item 4 cannot be done through the batch file; it says why and what the run
can do. Update the matching "Value on the page" cells and the "Couldn't confirm" lines in the two Gainey notes to match.

1. `cfc-site/rides/rides.json` → `scottsdale-az-scottsdale-cycling-gainey-thursday.description` (batch entry
   `changes.description`)
   - Now: "Scottsdale Cycling's fast Thursday-morning road ride, out of north Scottsdale before sunrise most of the year. After one steady hard effort up to the light at Shea Blvd, the group does five hills in Hidden Hills, about a 30-minute effort. A B group skips the first hill. The club rates it Advanced and hilly."
   - Should be: "Scottsdale Cycling's fast Thursday-morning road ride, out of north Scottsdale before sunrise most of the year. It opens with a single steady, hard effort to the light at Shea Blvd, then five hills in Hidden Hills, about 30 minutes of effort. Riders in the B group leave out the first hill. The club rates it Advanced and hilly."
   - Why: "one steady hard effort up to the light" is 8 words in a row from the club's sentence, "Expect one steady hard effort up to the light with Shea Blvd and then a solid 30-min effort composed of 5 hills (B group skips the first hill)." (https://www.strava.com/clubs/620243/group_events/815123, opened 2026-12-17). The rest of the sentence follows the host's order with light swaps. The replacement keeps every fact: one steady hard effort, to the light at Shea Blvd, five hills in Hidden Hills, about 30 minutes, the B group leaves out the first hill, Advanced and hilly.

2. `cfc-site/rides/rides.json` → `scottsdale-az-scottsdale-cycling-gainey-thursday.pace` (batch entry `changes.pace`)
   - Now: "Fast. The club rates it Advanced and hilly. One steady hard effort, then a solid 30-minute effort over five hills; a B group skips the first hill."
   - Should be: "Fast. The club rates it Advanced and hilly. A hard, steady effort to Shea Blvd, then about 30 minutes over five hills, with the B group leaving out the first hill."
   - Why: the last sentence is the same host sentence as item 1 with a clause cut and two words swapped ("and then" → ", then", "composed of 5" → "over five"), same order, plus a 6-word run ("b group skips the first hill"). It shows in the Pace fact, the first-time fold and the JSON-LD. Source as item 1. The pace words the site reads off it ("steady", "fast") don't change.

3. `research/rides/upkeep/2026-12-17-phx-07-scottsdale.json` → entry `scottsdale-az-scottsdale-cycling-gainey-thursday` → `evidence`
   (it becomes `rides.json` → `….evidence`, shown under "How we know")
   - Now: "Scottsdale Cycling's Strava event page (read Dec 17, 2026) lists Gainey Thursday (Hidden Hills) for Thu Dec 17 at 5:30 am from 8977 N Scottsdale Rd, rated Advanced / Hilly; its text describes one steady hard effort up to the light at Shea Blvd and then five hills in Hidden Hills, with a B group that skips the first hill."
   - Should be: "Scottsdale Cycling's Strava event page (read Dec 17, 2026) lists Gainey Thursday (Hidden Hills) for Thu Dec 17 at 5:30 am from 8977 N Scottsdale Rd, rated Advanced / Hilly; its text describes a hard, steady effort to the light at Shea Blvd, then five hills in Hidden Hills, with a B group that leaves out the first hill."
   - Why: the same 8-word run, "one steady hard effort up to the light" (source as item 1).

4. `cfc-site/rides/rides.json` → `scottsdale-az-scottsdale-cycling-gainey-thursday.sources`
   - Now: ["https://www.strava.com/clubs/620243/group_events/815123", "https://www.strava.com/clubs/620243", "https://ridewithgps.com/routes/29074769"]
   - Should be: ["https://www.strava.com/clubs/620243/group_events/815123", "https://www.strava.com/clubs/620243"]
   - Why: https://ridewithgps.com/routes/29074769 is a 2018 Ride with GPS route titled "Scottsdale's Thursday Morning Group Ride "Gainey"" (opened 2026-12-17: 29.2 mi, +1097 ft), made by a private rider's own account, not the club's. The batch's own note says the club's event now describes a different ride, drops the 29-mile figure, and says "The links keep only the Strava event; the 2018 route page comes off." It hasn't come off. `RT.whereRoutesLive()` (`tools/lib/routes.js` lines 71 to 74) reads `sources` as well as `links`, so the page still prints "The host posts routes on Ride with GPS.", a "Routes on Ride with GPS" button to that route, and "Checked Dec 17, 2026 against … source 3" linking it. The Strava club is the host, and it posts no routes on Ride with GPS. That is a route claim the organizer never made, and a private rider's page presented as the organizer's (checks 1 and 4).
   - How: no batch entry can do this. `rides-apply.js` unions `sources` (line 125) and `sources` is not in `CHANGEABLE`. Two ways to close it, the run's call: (a) a way for a re-check to retire a source with its reason in the changelog (a `tools/rides-apply.js` change, which is Tier B); or (b) a loop fix in `tools/lib/routes.js`: `whereRoutesLive` reads the host's own `links` only (drop `...(r.sources || [])` on line 72; the Strava club line already reads `links.strava`), with its lesson in `scripts/check-pages.py`, a test in `tools/test/routes.test.js` and the rebuild. After (b) this page's route block reads "Routes go up in the host's Strava club. Ask to join there to see them." like the Tuesday page, and "source 3" stays in the Checked line as a citation of a page the run did open (a "Could be better"). The batch can't pass while "The host posts routes on Ride with GPS." is on this page.

5. `cfc-site/rides/rides.json` → `scottsdale-az-scottsdale-cycling-gainey-thursday.schedule` and `.start_location` (batch entry
   `changes.schedule` and `changes.start_location`)
   - Now, schedule: "Every Thursday, 5:30 am, from the southeast corner of Scottsdale Road and Doubletree Ranch Road (Gainey Village). Rain usually cancels it."
   - Should be, schedule: "Every Thursday, 5:30 am, from 8977 N Scottsdale Rd, the address on the club's event. Rain usually cancels it."
   - Now, start_location: {"name": "Gainey Village, Scottsdale Rd and Doubletree Ranch Rd (southeast corner)", "address": "8977 N Scottsdale Rd, Scottsdale, AZ 85253"}
   - Should be, start_location: {"name": null, "address": "8977 N Scottsdale Rd, Scottsdale, AZ 85253"} (`start_location` merges in `rides-apply.js`, so `name: null` clears the name; every place the build reads it falls back to the address, so "Starts at", the Google Maps link, the About paragraph, `ride.ics` LOCATION and the Event place all show the club's address.)
   - Why: the club's event gives one thing, "8977 N Scottsdale Rd, Scottsdale, AZ 85253", with no corner and no Gainey Village (https://www.strava.com/clubs/620243/group_events/815123, opened 2026-12-17). The batch's note agrees ("Couldn't confirm: The start's name and corner … The event gives only the address") and still leaves both on a page it stamps "Confirmed on the host's own page" (loops/README rules 1 and 2; check 4). The only sources I found for "southeast corner" are the 2018 private-rider route above ("Every Tus and Thurs morning from Double Tree and Scottsdale (South East Corner) clipping in at 5...", https://ridewithgps.com/routes/29074769, opened 2026-12-17), which the batch otherwise treats as out of date, and the Oct 9 pin fix (`research/rides/upkeep/2026-10-09-start-pins.json`), which moved the Gainey pins to "the southeast corner" on the strength of the Strava address and OpenStreetMap's intersection; only The Saturday Ride's own Instagram says the corner, and that is another ride. "Gainey Village" is only the "locals say" lead in `research/rides/az/az-scottsdale-north.md`. People will stand at that corner in the dark at 5:30 am. The ride's name keeps "Gainey", which is the club's own.

6. `cfc-site/rides/rides.json` → `scottsdale-az-scottsdale-cycling-gainey-tuesday.schedule` and `.start_location` (batch entry
   `changes.schedule` and `changes.start_location`)
   - Now, schedule: "Every Tuesday, 5:30 am, from Gainey Village (Scottsdale Rd and Doubletree Ranch Rd). Rain usually cancels it."
   - Should be, schedule: "Every Tuesday, 5:30 am, from 8989 N Scottsdale Rd, the address on the club's event. Rain usually cancels it."
   - Now, start_location: {"name": "Gainey Village, Scottsdale Rd and Doubletree Ranch Rd", "address": "8989 N Scottsdale Rd, Scottsdale, AZ 85253"}
   - Should be, start_location: {"name": null, "address": "8989 N Scottsdale Rd, Scottsdale, AZ 85253"}
   - Why: the club's event gives only "8989 N Scottsdale Rd Scottsdale AZ 85253 United States" (https://www.strava.com/clubs/620243/group_events/814572, opened 2026-12-17). The batch moved the address from 8977 to 8989 and kept a name that no longer sits with it. The note's own source gives Gainey Village's address as 8787 N Scottsdale Rd (https://www.experiencescottsdale.com/listing/the-shops-gainey-village/21231/, as the note records), and the note puts 8989 about 0.1 mile east of the pin at the corner. The note admits "the club's event doesn't use" the name. Same reasons as item 5; the name shows in "Starts at", the lede, `ride.ics` and the Event place.

7. `cfc-site/rides/rides.json` → `scottsdale-az-scottsdale-cycling-gainey-tuesday.visitor_notes` (batch entry `changes.visitor_notes`) and the
   entry's `evidence`
   - Now, visitor_notes: "Request to join the Strava club to see the route and any changes. Bring front and rear red lights: most of the year the ride starts in the dark. The club asks everyone to obey traffic laws, stop signs and lights. Two regroup points in Paradise Valley (Hummingbird Ln at Mockingbird Ln, then Desert Jewel Dr at N 54th St). If it's raining, it's likely cancelled."
   - Should be, visitor_notes: "Request to join the Strava club to see the route and any changes. The club's event page titles this ride \"Gainey Tuesday (Flat Route) [Dead Ride]\"; the club doesn't say what the tag means, so check the Strava club before you go. Bring front and rear red lights: most of the year the ride starts in the dark. The club asks everyone to obey traffic laws, stop signs and lights. Two regroup points in Paradise Valley (Hummingbird Ln at Mockingbird Ln, then Desert Jewel Dr at N 54th St). If it's raining, it's likely cancelled."
   - Now, evidence: "Scottsdale Cycling's Strava event page (read Dec 17, 2026) lists Gainey Tuesday (Flat Route) for Tue Dec 22 at 5:30 am from 8989 N Scottsdale Rd, rated Advanced / Flat, with a KOM point, a sprint point and two regroup points."
   - Should be, evidence: "Scottsdale Cycling's Strava event page (read Dec 17, 2026) lists Gainey Tuesday (Flat Route) [Dead Ride] for Tue Dec 22 at 5:30 am from 8989 N Scottsdale Rd, rated Advanced / Flat, with a KOM point, a sprint point and two regroup points; the event doesn't say what \"[Dead Ride]\" means."
   - Why: the club's own event is titled "Gainey Tuesday (Flat Route) [Dead Ride]" (https://www.strava.com/clubs/620243/group_events/814572, opened 2026-12-17; the watcher read the same title on Dec 15, `data/rides-health.json`). The batch's note puts it under "Couldn't confirm" and the page says nothing: it prints "Confirmed on the host's own page", "Next ride Tue, Dec 22", and Event markup with `EventScheduled`, and the evidence line trims the title. loops/README rule 2 says what can't be confirmed is left out "and the page says so" in `visitor_notes`; a rider who turns up at 5:30 am in the dark is the cost of staying silent. The replacement quotes the host's words, guesses no meaning and points to the club. If someone who rides with the club says the tag means the ride is over, the right move is `paused` or `ended` with the host's own words as `status_note`; see "For Robert".

## Could be better
- Saturday ride, `pace`: "A group averages 19 mph. B group 15 to 17 mph. About 50 to 60 miles (the club's words)." shares an 11-word run with the club's `"A" group averages 19 mph. "B" group 15 to 17 mph. Ride approx. 50-60 miles.` I passed it because the batch didn't touch it, the line is two speeds and a length, and it says whose words they are. If a later batch wants it clean: "A group: 19 mph average. B group: 15 to 17 mph. About 50 to 60 miles, the club's numbers." (The `description` already says it in our words.)
- Saturday ride, `.ics` and the Google Calendar link: our own weekly rule runs every Saturday at 7:30 am to 2027-05-16 (`UNTIL=20270516`), though the club has posted nothing after Dec 26 and its own 2026 times drop to 6:00 am in April. The event's note carries the caveat ("The posted calendar runs through Dec 26, 2026, and no 2027 dates are up yet. … Confirm with the host"), and the page's "Next ride" comes down on its own after Dec 26. Capping the rule at the end date the schedule names would match the page. See "For Robert".
- Saturday ride, "Checked … against": source 3 is the raw CSV export of the club's sheet. It is a citation, never a button or the check link, as in the Peoria records, and `rides-apply.js` can't drop a source. The sheet's `edit` link says the same thing without printing a feed.
- Saturday ride, `season`: the When line reads "Every Saturday, 7:30 am" over "Year-round" while `visitor_notes` says to check the club for 2027. Year-round rests on the club's 2025 and 2026 calendars both running January to December, so I left it, but "Year-round" next to "no 2027 dates" is a tension a reader can feel.
- Thursday ride, `drop_policy`: "groups" prints "Splits into pace groups" and, in the first-time fold, "Pick the slowest one your first time". The club says "(B group skips the first hill)": a B group, about the route, not pace groups. The Tuesday record went to unknown for the same kind of text. "Unknown" would match.
- Both Gainey rides, pins: each is still `geo_precision: "start"` at 33.5671, -111.92575, set on Oct 9 from the corner idea in item 5. The note says the pin "isn't re-checked", the Thursday address is only a street in OpenStreetMap, and the Tuesday address's building sits 0.1 mile east of it. The "same start" chips between the Gainey, TSR, Women's BOS and TriScottsdale rows rest on it. Without a confirmed spot, `geo_precision: "city"` would stop saying "same start".
- Both Gainey rides: the club's two events give different addresses (8977 and 8989), 12 numbers apart. Both are printed as the club gives them. Someone could ask the club which is right.
- Gainey Thursday, `visitor_notes`, and Tuesday's: "to see the route and any changes" — the Strava page says details need a sign-up ("Sign Up to see these details and more") and the club is invite-only; "and any changes" is not the club's. Carried over; harmless.
- Notes: the Thursday note's Leads should record the 2018 route's own sentence about the corner (it is where the page's corner wording came from), and the Saturday note's "Couldn't confirm: The waiver" can now say the page links it.
- Phoenix town guide (`data/towns/phoenix-az.json`, no diff in this batch): lines 47, 123, 451, 488, 525, 540, 760 and 896 carry the same "Gainey Village, the southeast corner of Scottsdale Rd and Doubletree Ranch Rd" wording. After items 5 and 6 land, the next town batch should bring the guide in line, or the ride pages and the guide will say different things.
- Cyclologic and Six-Hill pages: both still say "Checked Sep 30, 2026". Cyclologic's page keeps its Sunday-mornings promise while the shop's JSON view says Sundays are off to year end (undated); the Six-Hill page still shows "Next ride Thu, Dec 17". Both follow the 90-day clock to Dec 29, and the pull request should keep telling Robert, as the notes plan.

## For Robert
- `tools/rides-apply.js` can only add sources (`sources` merges and isn't in `CHANGEABLE`); the Peoria record said the same. Until now that left a stale source in a "Checked … against" line. Here a stale source also prints a public claim, "The host posts routes on Ride with GPS.", because `RT.whereRoutesLive()` reads `sources` as well as the host's `links`. A way to retire a source with its reason in the changelog, or `whereRoutesLive` reading only the host's own links (a loop fix, item 4), would close both. Today the only ways to stop it are a loop fix or waiting for you.
- A tag like "[Dead Ride]" on a host's own event has no home in the rules. `rides-watch.js` knows "cancelled", "discontinued", "final ride" and the rest, not "dead". If it means the ride is over, the watcher should have raised it; if it means something else, nobody on our side can tell. Someone who rides with Scottsdale Cycling could say. Until then I'd rather the page carry the host's words than say "confirmed" alone, and you might want the Tuesday date down.
- `build-rides.js` caps a saved calendar rule at the 150-day hide date or the season's end, but not at an end date the ride's own schedule names (`seriesEnd()`). The Saturday ride's `.ics` therefore promises 7:30 am Saturdays for five months after the club's last posted date. Peoria's Thursday ride ("the Meetup series runs to Jan 28, 2027") has the same shape. Capping `UNTIL` at `seriesEnd()` is a small loop fix if you want it; this record doesn't ask for one.
