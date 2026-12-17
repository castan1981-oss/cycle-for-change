# TriScottsdale Saturday Group Ride: research note

- Page: /rides/scottsdale-az-triscottsdale-saturday-group-ride/ (re-check, changed)
- Queue item: PHX-07 · Tier A
- Researched: 2026-12-17, 3:10–3:35 am (America/Phoenix) by the Build loop run (ride-verifier desk)
- Facts confirmed: 8 (a page needs 3 of its own)
- Batch: `research/rides/upkeep/2026-12-17-phx-07-scottsdale.json`, applied through `tools/rides-apply.js` (outcome `changed`)
- How it was read: **the club's calendar** is a public Google Sheet, read as CSV with curl (one request per tab). **The club's page** (triscottsdale.com) refuses this run's shell (connection reset), so it was read through the fetch tool, which returns a summary: the quotes below are what that tool returned, marked "(fetch tool)". It is not the page's raw HTML.

## Facts
| Fact | Value on the page | Source title | URL (opened this run) | Supporting snippet |
|---|---|---|---|---|
| Upcoming dates, and the time now | Sat Dec 19 and Sat Dec 26, 7:30 am | TriScottsdale Saturday Ride Calendar (2026 tab) | https://docs.google.com/spreadsheets/d/1icHTpSwPk8BtJCVjNJe_UbuF_DrIowfoVp0UIjHI9qE/export?format=csv&gid=98690271 | "Dec 19,,9 mile clockwise,https://www.strava.com/routes/3373506840964352762,7:30 AM" · "Dec 26,,special,,7:30 AM" |
| The calendar ends Dec 26 | posted dates run through Dec 26, 2026; none for 2027 | same (last row); the file's tabs | same; tabs gid 98690271 ("2026 SATURDAY RIDE CALENDAR"), gid 0 ("2025 SATURDAY RIDE CALENDAR"), gid 734422677 (a list of routes) | last row "Dec 26,,special,,7:30 AM"; no tab for 2027 |
| The 2026 pattern of times | 7:30 Jan–Feb, 7:00 March, 6:00 April to mid-June and Sept, 5:30 Jun 20–Aug 29, 6:30 Oct, 7:00 Nov (7:30 on Nov 28), 7:30 Dec | same 2026 tab | same | "Jan 3,,Los Gatos - Toms Thumb,…,7:30 AM" · "Mar 7,,9 mile,…,7:00 AM" · "Apr 4,,Los Gatos - Toms Thumb,…,6:00 AM" · "Jun 20,,Towers,…,5:30 AM" · "Sep 5,,special,,6:00 AM" · "Oct 3,Castle Creek Tri,special,,6:30 AM" · "Nov 7,,Towers,…,7:00 AM" · "Nov 28,,special,https://ridewithgps.com/routes/47958789,7:30 AM" |
| Route names | Towers, Los Gatos - Toms Thumb, 9 mile, or a "special" | same 2026 tab | same | route column: "Towers", "Los Gatos - Toms Thumb", "9 mile", "special" |
| Start | Village Tavern, 8787 N Scottsdale Rd | Group Workouts · TriScottsdale (fetch tool) | https://triscottsdale.com/group-workouts | Saturday: "Village Tavern, 8787 N. Scottsdale" (as returned by the fetch tool) |
| Start time varies; check the calendar | start time changes with the season; check the calendar | Group Workouts (fetch tool) | https://triscottsdale.com/group-workouts | "START TIME VARIES -CHECK CALENDAR" (as returned by the fetch tool) |
| Pace groups and length | A group 19 mph, B group 15 to 17 mph, about 50 to 60 miles | Group Workouts (fetch tool) | https://triscottsdale.com/group-workouts | `"A" group averages 19 mph. "B" group 15 to 17 mph. Ride approx. 50-60 miles.` (as returned by the fetch tool) |
| "Or just show up" | the club's page says "or just show up" | Group Workouts (fetch tool) | https://triscottsdale.com/group-workouts | the intro invites questions "(or just show up!)" (as returned by the fetch tool) |

## What changed on the page
- Time 6:30 am (October's) → 7:30 am. The page promised "Sat Dec 19, 6:30 am"; the club's calendar says 7:30.
- The schedule text leads with December's time and says the posted calendar runs through Dec 26, 2026 with no 2027 dates up. By the freshness rule that date takes the "Next ride" down after Dec 26 until someone re-checks (CLAUDE.md §6).
- Visitor notes lose "Early starts: bring lights in the darker months" (not the host's words) and say the posted dates end Dec 26.
- Source notes in the record say what the sheet's three tabs are.

## Still running?
Yes. The club's own calendar lists Dec 19 and Dec 26 at 7:30 am. `last_seen` 2026-12-17.

## Couldn't confirm
- **The waiver.** The record says the waiver is on the club's site. The fetch tool said the site has a separate Waiver page; that page wasn't opened.
- **2027 dates and times.** The calendar has none yet; the 2025 tab's times differ from 2026's in places (Apr 5, 2025 was 6:30 am; Apr 4, 2026 was 6:00), so 2027 can't be guessed.
- **A route file.** The calendar links Strava routes (Strava needs a login); we link nothing of Strava's.

## Left out on purpose
- The Strava route links (a login wall, and we never take a route from Strava).
- The Mesa Marathon, Tri4theCure and other race conflicts the calendar lists.

## Leads (not sources)
- The watcher's Dec 15 read of the same sheet (`data/rides-health.json`).
