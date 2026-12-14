# All Levels: Show & Go (SouthWest Bicycles Cycling Club): research note

- Page: /rides/peoria-az-southwest-bicycles-cycling-club-friday-show-and-go/ (re-check, changed)
- Queue item: PHX-07 · Tier A
- Researched: 2026-12-14, 2:50–3:20 pm (America/Phoenix) by the Build loop run (ride-verifier desk)
- Facts confirmed: 9 (a page needs 3 of its own)
- Revised after round 1 of the reviews (editor, source-credit, voice): the description and pace no longer follow the leader's own sentences (pace is now "All levels. No speed is posted."); "canceled" in US spelling; kind of ride traced to the club's home page
- Batch: `research/rides/upkeep/2026-12-14-phx-07-peoria.json`, applied through `tools/rides-apply.js` (outcome `changed`; the watcher's amber flag of Dec 7, "we list Friday 7:00 am", is resolved by this re-check)
- How it was read: the club's RideWithGPS calendar feed and two event pages (their `.json`), fetched with curl; the club's own site (swbcc.clubexpress.com) read with a page fetch.

## Facts
| Fact | Value on the page | Source title | URL (opened this run) | Supporting snippet |
|---|---|---|---|---|
| Every Friday | Every Friday | SouthWest Bicycles Cycling Club · RideWithGPS calendar feed | https://ridewithgps.com/organizations/14-southwest-bicycles-cycling-club/calendar.ics | "All Levels: Show & Go" on Fri Oct 16, Oct 23, Nov 6, 13, 20, 27, Dec 4, 11 and 18, 2026; Oct 30 "Cancelled due to a conflict with contractors: All Levels: Show & Go" |
| The start time moves with the season | 7:00 am in October 2026, 7:30 in November, 8:00 or 8:30 in December | RideWithGPS calendar feed | https://ridewithgps.com/organizations/14-southwest-bicycles-cycling-club/calendar.ics | `DTSTART` 20261016T070000, 20261023T070000; 20261106T073000 … 20261127T073000; 20261204T080000, 20261211T083000, 20261218T080000 |
| Next ride's time | 8:00 am (Fri Dec 18, 2026) | All Levels: Show & Go · RideWithGPS event, Dec 18 | https://ridewithgps.com/events/517449-all-levels-show-go | `starts_at: 2026-12-18T08:00:00-07:00`; "8:0am Start" (the leader's typo for 8:00) |
| Start | SouthWest Bicycles, 19027 N 83rd Ave #2, Peoria, in the back lot | RideWithGPS event, Dec 18 | https://ridewithgps.com/events/517449-all-levels-show-go | location "SouthWest Bicycles, 19027 N 83rd Ave #2, Peoria, Arizona 85382, in the back lot" |
| All levels; no set route; no speed posted | All levels. No speed is posted. A road ride with no set route (description); the leader posts suggested routes and the group picks where to go on the day (visitor notes) | RideWithGPS event, Dec 18 | https://ridewithgps.com/events/517449-all-levels-show-go | "All Level Ride. You show up and we'll figure out where to go to. The posted routes are just a suggestion." |
| The 8:30 week | 8:30 am on Dec 11 | All Levels: Show & Go · RideWithGPS event, Dec 11 | https://ridewithgps.com/events/515703-all-levels-show-go | `starts_at: 2026-12-11T08:30:00-07:00`; "8:30am Start" |
| Kind of ride | Road | Southwest Bicycles Cycling Club · club site, home | https://swbcc.clubexpress.com/ | "Our ride leaders plan routes that utilize public roads and paths." |
| Where the club posts its rides | the club's RideWithGPS calendar (the page's first button) | Southwest Bicycles Cycling Club · club site, home | https://swbcc.clubexpress.com/ | "Click here to see our Ride Calendar on RideWithGPS (click on Events from the landing page)." |
| No-drop | the club calls its rides no-drop | club site, home; RideWithGPS club page title | https://swbcc.clubexpress.com/ · https://ridewithgps.com/organizations/14-southwest-bicycles-cycling-club | "Our no-drop rides are designed to promote a love for casual, recreational cycling" · title "No-drop rides in a safe, casual, supportive environment" |

## What changed on the page
- Time 7:00 am → 8:00 am, with the season's pattern in the schedule line.
- The pace line is now "All levels. No speed is posted." It loses "The club's ride key says all rides are no-drop" (the ride key, a document in the club's library, didn't load this run; the no-drop line now rests on the club's home page) and the leader's own sentence, which isn't a pace. The description says "with no set route" in our words.
- Visitor notes: the September guest-ride rules (ride once as a guest, a waiver each time, join after one ride, helmet required) came from two club documents that didn't load this run, so they come off. The new line is what the event says: the leader posts the time and suggested routes, and the group picks where to go.
- The first button goes to the club's RideWithGPS page, where each Friday's time and any cancellation are posted (`links.website` null; the club site stays under "Where to find them").

## Still running?
Yes. Posted for Fri Dec 18, 2026 at 8:00 am; every Friday since Oct 16 except Oct 30 (cancelled). `last_seen` 2026-12-14.

## Couldn't confirm
- **The club's ride key and guest rules** (`docs.ashx?id=1399215`, `id=697420`): a 403 from the shell, and the page fetch needed an approval nobody was there to give. The document library lists a "Ride Key to SWBCC Rides" folder and a "Waivers" folder (https://swbcc.clubexpress.com/content.aspx?page_id=86&club_id=298879, opened), but not their text.
- **Oct 9.** No Friday ride is on the calendar that day; no reason given.

## Left out on purpose
- Ride leaders' names and phone numbers in the event text (private people).
- The Dec 25 "All Levels Xmas Morning Ride: Youngtown Loop" (8:30 am): a holiday ride with another name and route.
