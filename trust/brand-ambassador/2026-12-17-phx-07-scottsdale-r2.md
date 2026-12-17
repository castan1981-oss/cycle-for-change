# brand-ambassador: phx-07-scottsdale, round 2

- Date: 2026-12-17 (America/Phoenix)
- Branch: batch/2026-12-17-phx-07-scottsdale
- Commit read: f57017634f7daa34e11804404eb9ba4fa1a51ab8 (`git rev-parse HEAD`; merge base with main 802c3f49e4df62f1d7004ad4556f0a3900a3751c)
- Queue item: PHX-07 · Tier A
- Pages: /rides/scottsdale-az-scottsdale-cycling-gainey-thursday/ (not applied, page as on main) · /rides/scottsdale-az-scottsdale-cycling-gainey-tuesday/ · /rides/scottsdale-az-triscottsdale-saturday-group-ride/ · /rides/scottsdale-az-cyclologic-sunday-gravel-ride/ · /rides/scottsdale-az-triscottsdale-thursday-six-hill-ride/
- Result: PASS

What I read:
- round 1 (`trust/brand-ambassador/2026-12-17-phx-07-scottsdale-r1.md`) and the editor's and source-credit's round 1 records, for what they asked for;
- `git diff 8a1f672f4 HEAD` for `research/rides`, `cfc-site/rides/rides.json` and `data/rides-changelog.json`, and the records against main's (`802c3f49e`), field by field in Python: only Gainey Tuesday and the Saturday ride differ from main; Gainey Thursday, Cyclologic and Six-Hill are identical to main's records;
- the built pages as visible text (title, meta / og / twitter descriptions, the page body) and the `ride.ics` text for Tuesday and Saturday, diffed against main's pages; Thursday, Cyclologic and Six-Hill diffed against main too;
- `research/verify/2026-12-17-scottsdale-az-scottsdale-cycling-gainey-tuesday.md`, to tell the host's words from ours;
- `node scripts/creative-lock.js`: "creative lock: passes."
- `python3 scripts/check-pages.py`: 320 pages, 0 failing, 1 with known failures (the Phoenix Hiking and Biking Tuesday ride, outside this batch, in `loops/check-baseline.json`); list 30/30, ride 288/288, town 2/2.

## Pages
- /rides/scottsdale-az-scottsdale-cycling-gainey-thursday/ — PASS. Nothing from this batch is on it. The record, the page text and `ride.ics` are identical to main's. The batch's `unreachable` line in `data/rides-changelog.json` is data only (see Cyclologic below). The page still says "cancelled" in its visitor notes ("If it's raining, it's likely cancelled."). That is main's text and this batch did not touch or re-stamp the page, so it is not a must-fix here (For Robert 1).
- /rides/scottsdale-az-scottsdale-cycling-gainey-tuesday/ — PASS. Round 1's one must-fix is in: the visitor notes now end "it’s likely canceled." and there is no "cancelled" on the page or in `ride.ics`.
  - "Ask to join the Strava club" now matches the other Gainey record's wording in the notes the batch wrote.
  - The schedule line, "Every Tuesday, 5:30 am, from 8989 N Scottsdale Rd, the address on the club’s event. Rain usually cancels it.", is short and plain. The attribution is the house's own pattern ("the club’s words" on the Saturday pace line).
  - The "[Dead Ride]" lines do not read as research notes. "The event doesn’t say what the tag means, so check the Strava club before you go." tells a rider something real and says what to do. It describes the host's page, not our work: no "we", no "confirmed", no "per". The host's own title is in curly quotes. There is no verdict on the host and no guess at what the tag means.
  - The new start text, the dropped "Gainey Village" name and the "Same corner as…" sentence coming off leave the description plain and short.
  - Could be better 1 and 2.
- /rides/scottsdale-az-triscottsdale-saturday-group-ride/ — PASS. The evidence line now says "7:30 am", the house form, matching the title, the When line and the schedule. "Its posted dates end on Dec 26, 2026; check with the club for 2027." is plain and honest about what is not posted. Could be better 3 (not new this round).
- /rides/scottsdale-az-cyclologic-sunday-gravel-ride/ — PASS. Page text identical to main. Its changelog line ("couldn't confirm: …") is data only: the only file that reads `data/rides-changelog.json` is `tools/rides-apply.js`, which writes it, and no page generator reads it. None of it reaches a page (searched the built Scottsdale pages for "couldn't confirm": no hits).
- /rides/scottsdale-az-triscottsdale-thursday-six-hill-ride/ — PASS. Page text identical to main (its Nearby row is back to "Gainey Thursday", main's name). Changelog line is data only, as above.

All five pages, checks in the order the agent file gives them:
- 1 Words: PASS. Nothing added since round 1 carries a banned word or a retired phrase. I searched the batch's added lines (records, changelog, upkeep file) for leverage, synergy, journey, passionate, thrilled, excited, pledge, vote, board, picks, Prescott, 2008, sober, relapse, suitcase, Ironman, 7,500, 10,000, "you decide", queer, recovery, mental and the research-note words (we confirmed, per the, would not load, fetch, IMPORTANT). The only hits are "couldn't confirm" in the three changelog lines (house form, data only).
- 2 Voice: PASS. Short sentences, spoken. The longest new sentence is the Saturday schedule's list of 2026 times, which prints only in `ride.ics` and the Google Calendar details (Could be better 3). No research note on any page.
- 7 Health: PASS. No mental-health, recovery or queer framing in any changed field or page, beyond the house 988 and Trevor lines in the menu and footer, identical to main.
- Nothing invented about Robert: PASS. The records say nothing about him. The Robert lines on the pages are house chrome, identical to main ("Only Robert sees it until he posts it", "Robert reads every route…", the closing block).
- Pledge, vote, board: PASS. None.
- Copy style: PASS. The word round 1 failed on is fixed. Curly quotes and apostrophes in the rendered text (club’s, doesn’t, “[Dead Ride]”, it’s); US spelling ("canceled"); no hyphen ranges; sentence case apart from the club's own title and rating ("Advanced / Flat"); times as "5:30 am", "7:30 am". The straight apostrophes in `ride.ics` are the generator's plain-text file, the same as main.
- Review or verdict on a host (§6 "Riders say"): PASS. None.
- Look (3, 4, 6): not run. No stylesheet, script, image or film changed. The creative lock passes.
- "cancelled": 0 on the Tuesday page and `ride.ics`, 0 on the Saturday page and `ride.ics`. Thursday's page has 1, main's own text (see above).

## Must fix
- None.

## Could be better
1. Tuesday, `visitor_notes`: "the tag" is a half-step more insider than the evidence line's "what “[Dead Ride]” means". Both read fine. If the record is ever touched again, "The event doesn’t say what “[Dead Ride]” means, so check the Strava club before you go." says the same with no new word to learn.
2. Tuesday, the When fact now shows the short form and then the whole schedule under it: "Every Tuesday, 5:30 am" then "Every Tuesday, 5:30 am, from 8989 N Scottsdale Rd, the address on the club’s event. Rain usually cancels it." On main it showed "Year-round" under the short form. The record's `season` going to null is right, so the sentence now prints. Peoria's batch had the same stutter. It is the generator's rule, not this batch's (For Robert 2).
3. Saturday, `schedule`: the last sentence is one 55-word list of 2026 times (carried from round 1). A full stop after "February" and after "September" would make it three breaths with the same facts. It prints only in the calendar file and the Google Calendar details.
4. Saturday, the page still says "Year-round" in When while the visitor notes say the posted dates end Dec 26. Both are true, and "check with the club for 2027" carries the caveat. A data and editor call, not a voice one.
5. Tuesday page's Nearby row says "same start" next to Gainey Thursday, whose event address is 8977, while Tuesday's is now 8989. Both share one city-level pin. Not a voice call; it is the editor's, as in round 1 (point 7).

## For Robert
1. "cancelled" is still in 51 records' visitor notes, descriptions, pace, schedule, evidence or name: Gainey Thursday, TSR and others. It is not a batch's job to sweep them, but one pass through `rides-apply.js` would clear the lot.
2. The generator prints a ride's whole schedule under the When line when it differs from the short form, which repeats the day and time. A rule that drops the repeated opening, or prints only what the short form leaves out, would fix every page at once.
3. Gainey Thursday waits for a person: the club's event now names five hills and a B group, but the record still rests on a 2018 Ride with GPS route from a private rider and prints "about 29 miles" as the host's. The wording the reviewers asked for is in `research/verify/2026-12-17-scottsdale-az-scottsdale-cycling-gainey-thursday.md`.
4. Tuesday's event title ends in "[Dead Ride]" and nobody has said what it means. Someone who rides with the club could. If it means the ride is over, the date should come down.
