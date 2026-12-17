# source-credit: phx-07-scottsdale, round 2

- Date: 2026-12-17 (America/Phoenix)
- Branch: batch/2026-12-17-phx-07-scottsdale
- Commit read: f57017634f7daa34e11804404eb9ba4fa1a51ab8 (compared with origin/main 802c3f49e4df62f1d7004ad4556f0a3900a3751c)
- Queue item: PHX-07 · Tier A
- Pages: /rides/scottsdale-az-scottsdale-cycling-gainey-tuesday/ (changed) · /rides/scottsdale-az-triscottsdale-saturday-group-ride/ (changed) · /rides/scottsdale-az-scottsdale-cycling-gainey-thursday/ (not applied, byte-identical to main) · /rides/scottsdale-az-cyclologic-sunday-gravel-ride/ (couldn't confirm, byte-identical to main) · /rides/scottsdale-az-triscottsdale-thursday-six-hill-ride/ (couldn't confirm, byte-identical to main) · the rides, events, calendar and town-guide rebuild (516 files against main)
- Result: PASS

Round 1 had seven must-fix items. I read what the round-1 fixes changed (`git diff 8a1f672f4 HEAD` on
`research/rides`, `rides.json`, the changelog and `content/`) and compared the whole branch with main again. I
opened the sources again today with curl: both Strava club event pages (814572 and 815123, each page's
`__NEXT_DATA__`: title, skill level, terrain, address, the event description, and the club's description lines about
invite-only and rain) and the TriScottsdale 2026 Saturday calendar sheet as CSV (gid 98690271, every row from Nov 7 to
Dec 26). I did not re-open triscottsdale.com (it resets curl; round 1 read it twice through the page-fetch tool and both
reads matched the note). I ran a word-run comparison of every changed Tuesday field against the event's title and
description: the longest run shared is 6 words, and it is the host's own title quoted on purpose.

## Pages
- /rides/scottsdale-az-scottsdale-cycling-gainey-tuesday/: PASS. 12 facts traced. Round-1 items 6 and 7 are in.
  - Check 1: 5:30 am Tuesdays and the next ride, Tue Dec 22 (`occurrenceDateTime 2026-12-22T05:30:00`), the address
    8989 N Scottsdale Rd, Advanced / Flat, the fast quiet Paradise Valley loop, the crit-style sections and three
    efforts, the KOM and sprint points, the two regroup points, lights and traffic laws, the invite-only club and rain
    all match the club's event and its description, opened today.
  - Item 6, start: `schedule` is "Every Tuesday, 5:30 am, from 8989 N Scottsdale Rd, the address on the club's event.
    Rain usually cancels it." and `start_location` is `{name: null, address: "8989 N Scottsdale Rd, Scottsdale, AZ
    85253"}`. The page's "Starts at", the Map link, the Google Calendar location and the `ride.ics` LOCATION all print
    only that address. "Gainey Village" is on the page nowhere (0 hits in the HTML). "Same corner as the club's
    Thursday and Saturday rides" is gone.
  - Item 7, the title: the club's event is titled "Gainey Tuesday (Flat Route) [Dead Ride]" (confirmed today). The
    page quotes it in "For visitors" ("The event doesn't say what the tag means, so check the Strava club before you
    go.") and in "How we know" (evidence: "...[Dead Ride] for Tue Dec 22 ... the event doesn't say what "[Dead Ride]"
    means."). No meaning is guessed and the club is named and linked as the place to check. The batch's wording differs
    from mine in small ways ("The club's event for this ride is titled ..." as its own sentence; "Ask to join"; "canceled")
    and says the same thing.
  - Check 2: "Hosted by Scottsdale Cycling (Strava club)"; the first button "Strava club" is the club page, "Join the
    Strava club" and "More" are the club and its event (`links.strava`, `links.other`); "Checked Dec 17, 2026 against
    source 1, source 2" links the event and the club. The route block reads "Routes go up in the host's Strava club.
    Ask to join there to see them." and no Ride with GPS link is on the page. No community calendar carries this ride
    and `data/ride-calendars.json` has no diff.
  - Check 3: pass. `description` shares 4 words with the event ("most of the year"), `pace` 3. `visitor_notes` and
    `evidence` share 6, the host's quoted title. The `ride.ics` and the Google Calendar link are built from our own
    record, not from any calendar.
  - Check 4: pass. The page's start is the club's address and nothing more. "Drop policy" is unknown, "Year-round" is
    off. The tag the host put on its own event is on the page in the host's words.
- /rides/scottsdale-az-triscottsdale-saturday-group-ride/: PASS. 8 facts traced. The evidence line now reads "7:30 am"
  (was "7:30 AM"); the sheet still lists Sat Dec 19 (9 mile clockwise) and Sat Dec 26 (special) at 7:30 AM and nothing
  after Dec 26, and the other months' times in the schedule sentence match the sheet (Nov 7, 14 and 21 at 7:00, Nov 28
  at 7:30, Dec 5 to Dec 26 at 7:30). Checks 1 to 4 are as in round 1: the club's own page and its own calendar sheet,
  linked and credited ("Host's website", "More", "Check the host's page"), our words for the schedule and the visitor
  note, nothing the club didn't say. `data/ride-calendars.json` has no diff.
- /rides/scottsdale-az-scottsdale-cycling-gainey-thursday/: PASS as a batch decision, nothing to trace. The record in
  `rides.json` is byte-identical to origin/main (`verified_on` 2026-09-30, `status` active), and so are its page and its
  `ride.ics`: no file under that ride's folder is in the diff. Round-1 must-fix items 1 to 5 (description, pace,
  evidence, the stale `sources` entry, the start wording) are resolved by not stamping the record. See "Leaving it as
  listed" below.
- /rides/scottsdale-az-cyclologic-sunday-gravel-ride/: PASS. Record and page byte-identical to main (`verified_on`
  2026-09-30). One changelog line (`unreachable`). Nothing stamped.
- /rides/scottsdale-az-triscottsdale-thursday-six-hill-ride/: PASS. Record and page byte-identical to main
  (`verified_on` 2026-09-30). One changelog line (`unreachable`). Nothing stamped. Its Nearby row now carries Gainey
  Thursday under the name main has (the round-1 rename is gone).
- Check 5, the records a Tier A batch leaves alone: pass. Compared with main with a script: 1,432 records on both
  sides, 0 added, 0 removed, 2 changed (Gainey Tuesday and TriScottsdale Saturday). The Fruit Loop's record
  (`phoenix-az-cycle-for-change-fruit-loop`), all 47 records with `lgbtq` in `inclusive_focus` and the Bicycle Haüs
  Friday Shop Ride are byte-identical. `data/towns/*.json` (so the `home_shop` card), `data/events/*.json`
  (center-ride-out, cycle-to-zero, el-tour-de-tucson) and `data/ride-calendars.json` have no diff; those three event
  pages are not in the rebuild diff either. The events, calendar and sitemap rebuild moved only their "generated" and
  "updated" dates (4 lines). The Phoenix guide's pages changed only in TriScottsdale Saturday's time, 6:30 am to 7:30
  am (two files). `python3 scripts/check-pages.py --paths`: "516 files changed against origin/main, 0 outside Tier A".
  `python3 scripts/check-pages.py` (warnings filtered): "320 pages, 0 failing, 1 with known failures
  (loops/check-baseline.json)", the known one a Meetup feed button on a ride outside this batch. No Tier B record was
  touched, so the batch is Tier A. No file outside data, generated output, content, research and trust is in the diff.
- Check 6, people: pass. No rider's or leader's name and no private phone number is on a page or in the data. The one
  phone number is Cyclologic's own shop line, in the batch file's note and the Cyclologic research note, as in round 1.
  The Thursday note says "a private rider's account" and does not name it.

## Leaving Gainey Thursday as listed
I judge this acceptable for a Tier A batch, and the batch leaves that page no worse than main has it.
- The page and record are byte-identical to main, so the batch adds no claim there. What it avoids is the harm round 1
  found: stamping "Checked Dec 17" and "Confirmed on the host's own page" over a page that still prints a private
  rider's 2018 Ride with GPS route as "The host posts routes on Ride with GPS." The page keeps its own honest age: "How we
  know" says "fetched Sept 30, 2026", the Checked block carries the 90-day clock, and on Dec 29 the page flips to
  "confirm with the host" by itself.
- The reason it can't be fixed here holds. `rides-apply.js` can't retire a `sources` entry (`sources` isn't in
  `CHANGEABLE`, line 125 unions it) and `whereRoutesLive()` reads `sources` (`tools/lib/routes.js` line 72). I counted
  the other option too: 12 records have a Ride with GPS URL only in `sources` (organization and event pages, none of
  them a `/routes/` page), so a loop fix that stops reading `sources` would have changed 12 other route blocks. That is
  the reason the batch gives, and it is true.
- The queue line, the batch note and the changelog entry all say the record "stays as listed and waits for a person".
  The research note keeps the reviewers' replacement wording (start, description, pace, drop policy) for whoever applies it.
- The page does keep what main has: "about 29 miles", "Year-round", "free", the southeast-corner start wording and the
  Ride with GPS route as the host's, none of it on the club's event page today. These came from the 2018 route and the
  Oct 9 pin fix, not from this batch. See "Could be better" for how a later run can clear them.

## Must fix
None.

## Could be better
- Gainey Thursday, for the next person or loop fix. A scoped way to close the stale source with no other page changing:
  have `whereRoutesLive()` skip a single-route URL (`ridewithgps.com/routes/<id>`) that appears only in `sources` and
  not in the host's `links`. Today that is 0 records besides the Thursday record once its `links` entry comes off (I
  counted: no record has a `/routes/` URL only in `sources`). It needs its lesson in `scripts/check-pages.py`, a test in
  `tools/test/routes.test.js` and the rebuild, and the editor reads a loop fix's diff. After that, the reviewers'
  wording in the research note applies as written: schedule "Every Thursday, 5:30 am, from 8977 N Scottsdale Rd, the
  address on the club's event. Rain usually cancels it.", `start_location` `{name: null, address: "8977 N Scottsdale Rd,
  Scottsdale, AZ 85253"}`, a description and pace in our own words ("a hard, steady effort to Shea Blvd, then about 30
  minutes over five hills, with the B group leaving out the first hill"), the 2018 route off `links`. Until then the page's
  "about 29 miles" and "free" stay on it.
- Gainey Thursday's changelog line says `unreachable`, but the club's page opened fine; the outcome is the nearest label
  for "read, not applied". The summary text says what happened ("Not applied ..."), so nothing is hidden, and nothing
  reads the changelog onto a page. A "not applied" outcome would say it better.
- Tuesday, `schedule`: "Rain usually cancels it" is carried over; the club says the ride "is likely CANCELLED" in the
  rain. "Rain likely cancels it" would be the club's word. Harmless.
- Tuesday, `description`: "out of north Scottsdale" is our locator. The Tuesday event gives only the street address; the
  same club's Thursday event calls the same area "North Scottsdale". Not a pace, start, price or distance claim.
- Tuesday, "Nearby rides": "same start" still prints beside Gainey Thursday, the TSR, Women's BOS and TriScottsdale's
  Tuesday ride, from pins that sit at one spot (Tuesday and Thursday share 33.5671, -111.92575; TSR's Village Tavern
  pin is 33.56566, -111.92447). The events give three addresses (8989, 8977, 8787). The Oct 9 pin is `geo_precision:
  "start"`, so the L15 lesson (city pins only) doesn't catch it; main has the same chips. It rests on a corner idea no
  club page says. Round 1 said the same.
- Tuesday and Saturday, `.ics` and the Google Calendar link: the weekly rule runs to the 150-day hide date (May 16, 2027)
  and the Saturday sheet ends Dec 26. The Saturday page's "Next ride" and the `.ics` come down on their own on Dec 27
  (`ran-out`). Same note as round 1 ("For Robert").
- Saturday, `pace`: still shares an 11-word run with the club's pace line (carried over, untouched). If a later batch
  wants it clean: "A group: 19 mph average. B group: 15 to 17 mph. About 50 to 60 miles, the club's numbers."
- Phoenix town guide (`data/towns/phoenix-az.json`, no diff in this batch): still says "Gainey Village, the southeast
  corner of Scottsdale Rd and Doubletree Ranch Rd" in the lines round 1 listed, and gives the Gainey loop as 29 miles
  "per the RideWithGPS page". It agrees with the Thursday page (unchanged) and now disagrees with the Tuesday page, which
  drops "Gainey Village". The next town batch should bring the guide in line with whatever the Thursday page becomes.
- Cyclologic and Six-Hill pages: both still say "Checked Sep 30, 2026", Cyclologic's page keeps its Sunday-mornings
  promise next to the shop's undated "Sundays off through the end of the year", and the Six-Hill page shows a "Next ride"
  with no dated source. Both go to "confirm with the host" at Dec 29. The pull request should keep telling Robert.

## For Robert
- `tools/rides-apply.js` can't retire a source. It cost this batch one re-check (Gainey Thursday), as it cost Peoria a
  stale line in "Checked … against". Two small ways to close it: let a re-check's entry carry `drop_sources` with a
  reason in the changelog (a Tier B change to `rides-apply.js`), or the scoped `whereRoutesLive()` fix above, which
  touches no other page today.
- A tag like "[Dead Ride]" on a host's own event has no home in the rules, and the watcher's list of ending words
  (cancelled, discontinued, final ride) doesn't include it. The page now carries the host's title and sends riders to the
  club, and the Tuesday date still shows as the next ride. Someone who rides with Scottsdale Cycling could say what it
  means; if it means the ride is over, the right record is `paused` or `ended` with the club's words as `status_note`.
- Capping a saved calendar rule at an end date the ride's own schedule names (`seriesEnd()`) is a one-line loop fix
  (the Saturday `.ics`, and Peoria's Thursday ride).
