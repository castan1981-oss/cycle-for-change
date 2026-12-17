# editor: phx-07-scottsdale, round 2

- Date: 2026-12-17 (America/Phoenix)
- Branch: batch/2026-12-17-phx-07-scottsdale
- Commit read: f57017634f7daa34e11804404eb9ba4fa1a51ab8 (`git rev-parse HEAD`; merge base with origin/main 802c3f49e4df62f1d7004ad4556f0a3900a3751c)
- Queue item: PHX-07 · Tier A
- Pages: /rides/scottsdale-az-scottsdale-cycling-gainey-tuesday/ (changed) · /rides/scottsdale-az-triscottsdale-saturday-group-ride/ (changed) · /rides/scottsdale-az-scottsdale-cycling-gainey-thursday/ (not applied, page identical to main) · /rides/scottsdale-az-cyclologic-sunday-gravel-ride/ (unreachable, identical) · /rides/scottsdale-az-triscottsdale-thursday-six-hill-ride/ (unreachable, identical) · the rest of the rebuild (next-ride dates rolled)
- Result: PASS

What I did on Dec 17. I read my round 1 record and the source-credit and brand-ambassador round 1 records, then
`git diff 8a1f672f4 HEAD` and `git diff origin/main HEAD`. I compared `cfc-site/rides/rides.json` with
`git show origin/main:cfc-site/rides/rides.json` record by record. I re-read the rendered text, JSON-LD and
`ride.ics` of the Tuesday and Saturday pages and the whole Thursday page. I re-opened the Gainey Tuesday event page
with curl (https://www.strava.com/clubs/620243/group_events/814572, 200, no login, its `__NEXT_DATA__`): title
"Gainey Tuesday (Flat Route) [Dead Ride]", address "8989 N Scottsdale Rd Scottsdale AZ 85253 United States",
`occurrenceDateTime` 2026-12-22T05:30:00, Advanced / Flat; that is the note's quote, word for word. I did not redo the
other source reads: the round 1 reads of the Thursday event, the Saturday sheet, Cyclologic and Nominatim still
stand, and nothing the batch now says about them is new. Checks: `python3 scripts/check-pages.py`: 320 pages, 0
failing, 1 with known failures (`loops/check-baseline.json`, a Phoenix ride outside this batch). `python3
scripts/check-pages.py --paths`: 516 files changed against origin/main, 0 outside Tier A. `node
tools/validate-rides.js`: 1,432 rides, 0 errors. The queue's "22 of 57" (T1) recounts to 22 of 57 from the data.

## Pages
- **/rides/scottsdale-az-scottsdale-cycling-gainey-tuesday/: PASS.** 13 facts traced to
  `research/verify/2026-12-17-scottsdale-az-scottsdale-cycling-gainey-tuesday.md` (patched since round 1); 0 must-fix.
  - **Round 1 must-fix 2, closed.** The title is now on the page twice, in the club's own words: "How we know" ("lists
    Gainey Tuesday (Flat Route) [Dead Ride] for Tue Dec 22 at 5:30 am … the event doesn't say what "[Dead Ride]"
    means") and "For visitors" ("The club's event for this ride is titled "Gainey Tuesday (Flat Route) [Dead Ride]".
    The event doesn't say what the tag means, so check the Strava club before you go."). No meaning is guessed. "Ask
    to join" and "canceled" are in. The rendered text, the `.ics` and the LD carry none of the old "Gainey Village".
  - **Schedule and start.** Every Tuesday, 5:30 am; next Tue, Dec 22 (`2026-12-22T05:30:00`). "Every Tuesday" is the
    record's weekly rule; the event rolls forward by itself: the watcher's Dec 15 read has occurrence Dec 15
    (`data/rides-health.json`), mine today has Dec 22. Start "8989 N Scottsdale Rd, Scottsdale, AZ 85253" is the
    event's address, and the page now says it is the club's ("the address on the club's event"); no corner, no
    "Gainey Village", the Place name falls back to "Scottsdale, AZ".
  - **The ride.** Fast; quiet Paradise Valley roads; a few crit-style sections with fast cornering; three main
    efforts; Advanced / Flat; a KOM point and a sprint point; two regroup points (Hummingbird Ln at Mockingbird Ln,
    then Desert Jewel Dr at N 54th St); front and rear red lights, "most of the year we start in the dark"; obey
    traffic laws, stop signs and lights; invite-only; rain likely cancels. Each is a line in the note, each is in the
    event's data.
  - **Taken off, rightly.** "Year-round", "Same corner as the club's Thursday and Saturday rides", the pace-group
    drop policy (now unknown), the start's name.
  - **"Confirmed on the host's own page", a Dec 22 next ride and Event markup, given the tag: acceptable.** What the
    page confirms is the host's own listing: the title, the date, the address, the rating. It says so, and it says in
    the host's words that the tag is unexplained. The date is the host's listed date and the host's calendar is
    advancing it week to week. No red or amber flag is open for the ride, and none of `assess()`'s four triggers
    applies (`flagged`, `no-upcoming-date`, `feed-stopped`, `ran-out`), so the rules don't take the date down. The
    Event markup says only what the page says (name, Dec 22 5:30, 8989 N Scottsdale Rd, weekly on Tuesday, organizer
    the Strava club; no Offer). The risk that stays is that the tag, the "Next ride" row, the Event and the calendar
    file all sit above or outside the caution: the caution is in the page body, below the buttons. See Could be
    better 1 and For Robert 2.
  - **Nothing research-note-like leaked.** I searched the rendered text for "we confirmed", "per the", "couldn't
    confirm", "IMPORTANT", "fetch tool", "research", "unverified", "this run": none. "The event doesn't say what the
    tag means" is about the host's page, in plain words. Spelling: no "cancelled", no "Request to join".
  - **Actions.** The top of the page is the ride template as on main (Strava club, Add to calendar) and the page
    closes on the shared block's two (Ride with me, Find a group ride). No action was added.
- **/rides/scottsdale-az-triscottsdale-saturday-group-ride/: PASS.** 9 facts traced, 0 must-fix. The only change since
  round 1 is "7:30 am" for "7:30 AM" in the evidence line, which now reads the way the rest of the page does (title,
  When, Next ride, the first-time fold, the LD and the `.ics`). The rest is what I passed in round 1: Sat Dec 19 and Sat
  Dec 26 at 7:30 am from the club's sheet, the 2026 seasonal pattern, the calendar ending Dec 26, "or just show up",
  Village Tavern, 8787 N. Scottsdale. The `.ics` still says weekly to May 16, 2027 (For Robert 1, unchanged from round
  1).
- **/rides/scottsdale-az-scottsdale-cycling-gainey-thursday/: PASS (no change).** Round 1 must-fix 1 is closed by not
  applying the entry, and I accept that.
  - **Verified identical to main.** `cfc-site/rides/rides.json` has 1,432 records on both sides, none added or
    removed, and exactly two differ from `origin/main`: the Tuesday and the Saturday. The Thursday record, with its
    `verified_on` 2026-09-30, `last_seen` null, its three `sources` and its `links`, is equal. Its page `index.html`
    and `ride.ics` have no diff against `origin/main`, and its `live.json` entry is equal (207 other entries' `next`
    dates rolled, and nothing else moved on this ride). The changelog line is outcome `unreachable`, `fields: []`.
    Nothing is stamped.
  - **Why this is an acceptable way to close it.** The must-fix was that the page would say "Checked Dec 17, 2026.
    Confirmed on the host's own page." over a Ride with GPS route the club never posted. With nothing stamped the page
    keeps main's own check text ("Checked Dec 15, 2026. The host's own calendar lists the next ride.", the watcher's
    read, and "Checked Sep 30, 2026 against source 1, source 2, source 3" at the foot), so nothing says more than it
    did. CLAUDE.md §6: "`verified_on` is the clock. Never stamp it on a ride nobody checked", and here the record
    can't be applied cleanly. The alternative I named, a hand edit to `sources`, would have bypassed the one tool
    that writes `rides.json`; the other, a loop fix to `whereRoutesLive()`, the note says would change the route block
    on 12 other pages (its sources are the host's own organization page there), which is not a small fix.
  - **Nothing this batch changes makes the page worse than on main.** The page is byte-identical. Its Nearby row for
    the Tuesday ride is unchanged (the Tuesday's name did not change). Two edges, neither a must-fix: the Tuesday page
    now says "from 8989 N Scottsdale Rd" and the Thursday page still says "Gainey Village, … (southeast corner), 8977
    N Scottsdale Rd", while each Nearby row says "same start" (they share a pin, as before, on a street where the
    numbers are 12 apart; see Could be better 2); and the Thursday page still prints what the note says the event
    doesn't back up (29 miles, free, year-round, the corner), on its old check date (Could be better 3).
  - The note is honest: its heading says the page is unchanged and not stamped, "Facts confirmed at the source: 11 …
    None reached the page", and "Why it wasn't applied" gives the tool reason. Its own facts table traces what the
    page already says (Thursday 5:30 am, 8977 N Scottsdale Rd, Advanced and hilly, lights, rain). It also keeps the
    reviewers' round 1 wording ready for whoever applies it. I checked that wording against the event I read in round
    1: it is what the event gives.
- **/rides/scottsdale-az-cyclologic-sunday-gravel-ride/: PASS.** Record, page and `live.json` entry identical to main;
  `verified_on` 2026-09-30; nothing stamped. The note says what it couldn't confirm and who could.
- **/rides/scottsdale-az-triscottsdale-thursday-six-hill-ride/: PASS.** Record, page and `live.json` entry identical
  to main; the Nearby row now reads "Gainey Thursday" again, as on main, so that page has no diff at all. Nothing
  stamped.
- **The rest of the rebuild: PASS.** 516 files, 0 outside Tier A. The Phoenix guide's only changes are TriScottsdale's
  Saturday time, 6:30 am to 7:30 am, in the rides list, the restaurants page and the FAQ/ask data. `hubs.json` (rides)
  has no diff, so no redirect is owed. The rides sitemap moves lastmod dates only; no URL added or removed.
  `content/QUEUE.md` says what happened to each of the five accurately; `content/hubs.json` differs from main only in
  `updated`.

## Must fix
None.

## Could be better
1. **Gainey Tuesday, where the tag sits.** The "[Dead Ride]" caution is in the body, under "For visitors", and in the
   "How we know" box. The "Next ride" row at the top, the Event and the `.ics` (weekly to May 16, 2027) don't carry
   it. If the run can add a line the page prints high up (the pace row or the When line cannot take it without a
   generator change), a rider who stops at the top would see it. For now only `visitor_notes` and `evidence` can carry
   it, and that is where it is.
2. **"Same start" across the two Gainey pages.** The Tuesday ride now gives 8989 and the Thursday 8977 plus the old
   corner wording; each calls the other "same start" from one shared pin (33.5671, -111.92575, set Oct 9, 0.1 mile
   short of the 8989 building by OpenStreetMap). The pin wasn't re-checked this run (the notes say so). If the next
   pass can't put a source under the pin, `geo_precision: "city"` would drop the "same start" chips on those two and the
   TSR, Women's BOS and TriScottsdale rows that share it.
3. **The Thursday page keeps main's unconfirmed lines until a person acts.** Its own note says "free", "year-round",
   "29 miles / 1,100 ft", "same corner as the club's Saturday ride" and the corner and "Gainey Village" wording are not
   backed by the club's current event (the 29 miles came from a private rider's 2018 Ride with GPS route, which the
   page also prints as "The host posts routes on Ride with GPS."). That is how main already was; this batch doesn't add
   to it. It ages on the 90-day clock: "confirm with the host" from Dec 29, hidden at 150 days (Feb 27, 2027). The
   queue line says it "needs a person"; a person should look before Dec 29.
4. **The `unreachable` label for the Thursday.** The changelog line reads "couldn't confirm: Not applied …". The facts
   were confirmed; the tool couldn't apply them. `unreachable` is the nearest outcome the tool has, and the summary says
   why. A loop outcome like `blocked` would keep the label true.
5. **Gainey Tuesday, small things carried over, not changed by the batch.** "to see the route and any changes" ("and
   any changes" isn't the club's words); "out of north Scottsdale" (the Tuesday event gives only the address; the
   Thursday event says "North Scottsdale" for its own route); the subtitle "Scottsdale, AZ · Gainey Ranch · Road"
   (the record's neighborhood; the club's event doesn't name it); "Every Tuesday" rests on the event's occurrence
   rolling week to week, which the note doesn't say. Add that line to the note at the next re-check.
6. **Saturday, still true from round 1.** The club's page was read through a summarising tool; open the HTML and quote
   it at the next re-check. The note could quote the range for each season (Jan 3 to Feb 28, Dec 5 to Dec 26 all 7:30)
   instead of one row a month.
7. **The Phoenix town guide** (`data/towns/phoenix-az.json`) still carries the Gainey Village corner wording and the 29
   miles for the Gainey ride (round 1 note, unchanged). The two ride pages and the guide now say different things
   about the Tuesday ride's start. For the town re-check queue.
8. **The generated "When" stutter** on the Tuesday page ("Every Tuesday, 5:30 am" then the whole schedule sentence) is
   the generator's, as on Thursday and Peoria.

## For Robert
1. **The calendar file runs past the host's own end date** (carried from round 1). `rrule()` in `tools/build-rides.js`
   stops a recurrence at the hide date (now May 16, 2027 for the Saturday ride), not at `seriesEnd()` (Dec 26, 2026).
   The `.ics` comes down on Dec 27 when the ride goes undated, so the exposure is about ten days. Anyone who saved it
   keeps the weekly rule. Capping `UNTIL` at `seriesEnd()` is a small loop fix.
2. **Someone who rides with Scottsdale Cycling can say what "[Dead Ride]" means.** If it means the ride is over, the
   right move is `paused` or `ended` with the club's own words as `status_note`, and the Dec 22 date comes down. The
   watcher doesn't know the word (`rides-watch.js` reads "cancelled", "discontinued", "final ride", not "dead"); one
   line in its list would raise it by itself next Monday. Until then the page says what the host's page says.
3. **`rides-apply.js` can't take a source back out**, and `whereRoutesLive()` prints a stale source as the host's
   route (carried from round 1). It left the Thursday record unapplied, so five of the batch's rides were read and two
   could go out. Letting a batch entry replace `sources`, or having `whereRoutesLive()` read only `links`, closes it;
   the second changes 12 other pages' route blocks, so it needs a look first. The editor and source-credit desks
   want the lesson.
4. **There's still no way to put a caution on an `unreachable` ride without stamping it**: Cyclologic's Sunday ride
   reads "Year-round" while its own site data says Sundays are off to year end (undated, page last edited Jun 3, 2026).
   A call to the shop (the number is on its page) settles it.
