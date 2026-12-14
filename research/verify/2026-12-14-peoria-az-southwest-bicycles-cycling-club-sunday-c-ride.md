# SWB C Ride (SouthWest Bicycles Cycling Club): research note

- Page: /rides/peoria-az-southwest-bicycles-cycling-club-sunday-c-ride/ (re-check, changed; the slug keeps "sunday" because slugs never change)
- Queue item: PHX-07 · Tier A
- Researched: 2026-12-14, 2:50–3:20 pm (America/Phoenix) by the Build loop run (ride-verifier desk)
- Facts confirmed: 9 (a page needs 3 of its own)
- Batch: `research/rides/upkeep/2026-12-14-phx-07-peoria.json`, applied through `tools/rides-apply.js` (outcome `changed`)
- How it was read: the club's RideWithGPS calendar feed and four event pages (their `.json`), fetched with curl; the club's own site read with a page fetch.

## Facts
| Fact | Value on the page | Source title | URL (opened this run) | Supporting snippet |
|---|---|---|---|---|
| Not a Sunday ride any more: most weekends, Saturday or Sunday | Most weekends, on a Saturday or a Sunday ("Some Saturdays and Sundays") | SouthWest Bicycles Cycling Club · RideWithGPS calendar feed | https://ridewithgps.com/organizations/14-southwest-bicycles-cycling-club/calendar.ics | C rides on Sat Oct 10, Sun Oct 18, Sun Oct 25, Sat Nov 7, Sun Nov 22, Sat Nov 28, Sun Dec 6, Sat Dec 12, Sat Dec 19, 2026 (e.g. "SWB C ride 25 miles. 4 Sons at the Grande", "SWB C ride - Vistancia") |
| Posted ride by ride on the calendar | each ride is its own event on the club's RideWithGPS calendar | Southwest Bicycles Cycling Club · club site, home | https://swbcc.clubexpress.com/ | "Click here to see our Ride Calendar on RideWithGPS (click on Events from the landing page)." |
| Start: the shop | the SouthWest Bicycles back lot in Peoria | SWB C ride - Vistancia · RideWithGPS event, Sat Dec 12 | https://ridewithgps.com/events/515710-swb-c-ride-vistancia | location "SouthWest Bicycles, 19027 N 83rd Ave #2, Peoria, Arizona 85382, USA" |
| Start: Surprise Community Park | Surprise Community Park | "C" Ride Surprise Park/SCW · RideWithGPS event, Sun Dec 6 | https://ridewithgps.com/events/514310-c-ride-surprise-park-scw | "We will start/end at Surprise Community Park and ride through Surprise, SCW, and the Grand." |
| Start: the Fry's at Jomax and Norterra, north Phoenix | the Fry's at Jomax Rd and Norterra Pkwy | SWB "C" & "B-/C+" Ride - Sonoran Preserve · RideWithGPS event, Sat Dec 19 | https://ridewithgps.com/events/515027-swb-c-b-c-ride-sonoran-preserve | "We'll start at the Fry's at Jomax and Norterra Parkway." (location "26300 N Norterra Pkwy, Phoenix, AZ 85085") |
| Pace | C pace: an average of 14 to 16 mph | "C" Ride Surprise Park/SCW, Dec 6 | https://ridewithgps.com/events/514310-c-ride-surprise-park-scw | ""C" paced ride with end average of 14-16 mph." |
| One rest stop | one rest and water stop | RideWithGPS events, Dec 6 and Dec 12 | https://ridewithgps.com/events/514310-c-ride-surprise-park-scw · https://ridewithgps.com/events/515710-swb-c-ride-vistancia | "One restroom/water break about 1/2 way through." · "One rest /water/ bathroom stop" |
| Distance | about 26 to 28 miles | RideWithGPS events, Dec 6, Dec 12, Dec 19 and Nov 22 (their routes) | https://ridewithgps.com/events/514310-c-ride-surprise-park-scw · https://ridewithgps.com/events/515710-swb-c-ride-vistancia · https://ridewithgps.com/events/515027-swb-c-b-c-ride-sonoran-preserve · https://ridewithgps.com/events/513336-swb-c-ride-starbucks-bell-citrus-to-fest | routes "26.24 mi Surprise Park/SCW"; "26 miles to Vistancia with an option for up to 5 more in Vistancia."; Sonoran Preserve route 42,875 m (26.6 mi); "SWB C ride Festival #1------- 27.5 miles" |
| Check the night before | leaders ask riders to check the calendar the night before | RideWithGPS events, Dec 6, Dec 12, Dec 19 | https://ridewithgps.com/events/515710-swb-c-ride-vistancia · https://ridewithgps.com/events/515027-swb-c-b-c-ride-sonoran-preserve | "CHECK THE NIGHT BEFORE FOR CHANGES OR UPDATES" · "Check back here for any updates the night before." |
| Time in December 2026 | 8:00 or 9:00 am | RideWithGPS events, Dec 6, Dec 12, Dec 19 | https://ridewithgps.com/events/514310-c-ride-surprise-park-scw · https://ridewithgps.com/events/515710-swb-c-ride-vistancia · https://ridewithgps.com/events/515027-swb-c-b-c-ride-sonoran-preserve | `starts_at` 2026-12-06T08:00, 2026-12-12T09:00, 2026-12-19T09:00 (-07:00) |
| Coffee after, some rides | Some rides end with coffee | RideWithGPS events, Dec 19 and Nov 22 | https://ridewithgps.com/events/515027-swb-c-b-c-ride-sonoran-preserve · https://ridewithgps.com/events/513336-swb-c-ride-starbucks-bell-citrus-to-fest | "Stick around after for coffee at the Fry's Starbucks if you'd like." |
| No-drop | the club calls its rides no-drop | club site, home | https://swbcc.clubexpress.com/ | "Our no-drop rides are designed to promote a love for casual, recreational cycling" |

## What changed on the page
- "Sunday C Ride, most Sundays at 6:30 am" becomes "SWB C Ride" (the club's own name for it), most weekends on a Saturday or a Sunday (`frequency: irregular`, days Saturday and Sunday). The page says "Some Saturdays and Sundays", shows no "Next ride", no Event markup and no calendar file, because the club posts each ride on its own day.
- No fixed start time and no single start (`start_hhmm`, `start_location` null): the schedule line names the starts used in December, and the visitor notes give December's times.
- The pace drops the September ride-key words ("brisk", "social but with the emphasis on riding", "a rest stop every 15 to 20 miles"): the ride key didn't load this run. What stays is the event's own line, 14 to 16 mph with one rest stop.
- Visitor notes: the September guest-ride rules come off (same reason as the Friday ride); the new line is the leaders' "check the night before".
- The first button goes to the club's RideWithGPS page (`links.website` null; the club site stays under "Where to find them").

## Still running?
Yes. The next C ride is posted for Sat Dec 19, 2026 at 9:00 am. `last_seen` 2026-12-14.

## Couldn't confirm
- **The ride key and guest rules**: the club's documents didn't load (see the Friday ride's note).
- **Kind of ride** ("Road", from the September record): the routes run through Surprise, Sun City West and Vistancia; the club doesn't say "road". Left as it was.

## Left out on purpose
- Leaders' names and phone numbers in the event text (private people).
- The Thanksgiving "Turkey Day C+/C Ride Panera to Vistancia" (Thu Nov 26): a holiday one-off.
- The B-level and all-levels rides on the same weekends: other rides.
