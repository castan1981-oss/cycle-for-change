# brand-ambassador: phx-07-scottsdale, round 1

- Date: 2026-12-17 (America/Phoenix)
- Branch: batch/2026-12-17-phx-07-scottsdale
- Commit read: 8a1f672f458b13e117b127ce1c0badf52765d385 (`git rev-parse HEAD`)
- Queue item: PHX-07 · Tier A
- Pages: /rides/scottsdale-az-scottsdale-cycling-gainey-thursday/ ("Gainey Thursday (Hidden Hills)") · /rides/scottsdale-az-scottsdale-cycling-gainey-tuesday/ · /rides/scottsdale-az-triscottsdale-saturday-group-ride/ · /rides/scottsdale-az-cyclologic-sunday-gravel-ride/ · /rides/scottsdale-az-triscottsdale-thursday-six-hill-ride/
- Result: FAIL

What I read:
- the five entries in `research/rides/upkeep/2026-12-17-phx-07-scottsdale.json`, every `changes` field and each `evidence` / `note` line;
- the same records in `cfc-site/rides/rides.json` and the five lines in `data/rides-changelog.json` (`git show HEAD`);
- the five built pages as visible text, the title, the meta / og / twitter descriptions, and the `ride.ics` text, diffed against the parent commit;
- the five research notes in `research/verify/2026-12-17-*`, to tell the hosts' words from ours;
- `node scripts/creative-lock.js`: "creative lock: passes."
- `python3 scripts/check-pages.py`: 334 pages, 0 failing, 1 with known failures (a Phoenix ride outside this batch, in `loops/check-baseline.json`).

## Pages
- /rides/scottsdale-az-scottsdale-cycling-gainey-thursday/ — PASS. 0 must-fix.
  - The rename is the host's own title. The new pace, visitor notes, description and evidence line are short, plain and spoken. The notes say what the host said: lights, traffic laws, the regroup, the last-Thursday change.
  - "canceled" is in US spelling. The old "about 29 miles" is gone, and nothing replaces it. That is honest.
  - Nothing reads as a verdict. "The club rates it Advanced and hilly" says whose rating it is. "Fast" is the pace field, as the host put it.
  - Could be better 1 and 2.
- /rides/scottsdale-az-scottsdale-cycling-gainey-tuesday/ — FAIL. 1 must-fix: "cancelled" (British spelling) in the visitor notes, on a record this batch re-checked and re-stamped. The new description and address read plainly. "Out of north Scottsdale before sunrise most of the year" is plain and spoken. Could be better 4.
- /rides/scottsdale-az-triscottsdale-saturday-group-ride/ — PASS. 0 must-fix.
  - The new time, the schedule sentence and the visitor notes are honest about what is not posted. "No 2027 dates are up yet" and "check with the club for 2027" are plain.
  - The schedule sentence prints only in `ride.ics` and the Google Calendar details, not on the page. Its last sentence is a 55-word list of times (Could be better 6).
  - Could be better 3.
- /rides/scottsdale-az-cyclologic-sunday-gravel-ride/ — PASS. 0 must-fix. No visible word on the page changed. The changelog line ("couldn't confirm: …") is data only: nothing in `tools/build-rides.js` or the other generators reads `rides-changelog.json`, so no research note reaches a page.
- /rides/scottsdale-az-triscottsdale-thursday-six-hill-ride/ — PASS. 0 must-fix. The only change on the page is the generated Nearby row, which now reads "Gainey Thursday (Hidden Hills)". Its changelog line is data only, as above.

All five pages, checks in the order the agent file gives them:
- 1 Words: PASS. No banned word and no retired phrase in any new or changed field, title, meta description, `ride.ics` or changelog line. I searched for leverage, synergy, journey, passionate, thrilled, excited, pledge, vote, board, picks, Prescott, 2008, sober, relapse, suitcase, Ironman, 7,500, and miles against 10,000. The only hits were the town-guide "picks" tiles and the closing block's 10,000. Both are house chrome, identical to main.
- 2 Voice: PASS, with notes. Short sentences. The longest new ones are the Thursday evidence line (63 words, inside the house's range) and the Saturday list sentence (Could be better 6). No research notes on a page: no "we confirmed", "per the site", "couldn't confirm", "fetch tool", or "the page doesn't explain". "(read Dec 17, 2026)" is the house's attribution under How we know.
- 7 Health: PASS. No mental-health, recovery or queer framing in any record or page, beyond the house 988 and Trevor lines in the menu and footer.
- Nothing invented about Robert: PASS. The records say nothing about him. The Robert lines on the pages are house chrome, identical to main: "Only Robert sees it until he posts it", "Robert reads every route…", "Robert reads every one", and the closing block.
- Pledge, vote, board: PASS. None.
- Copy style: FAIL on one word, "cancelled" on Tuesday (Must fix 1). The rest passes: curly quotes and apostrophes on the pages (club’s, it’s, you’ll), no hyphen ranges ("30-minute" is a compound, "April to mid-June" and "June 20 to August 29" are spoken ranges), dates in the house form, sentence case except the hosts' own names and the club's "Advanced / Hilly" label.
- Review or verdict on a host (§6 "Riders say"): PASS. None.
- Look (3, 4, 6): not run. No stylesheet, script, image or film changed.

## Must fix
1. `research/rides/upkeep/2026-12-17-phx-07-scottsdale.json` → entry `scottsdale-az-scottsdale-cycling-gainey-tuesday` → add `changes.visitor_notes`. Re-apply through `tools/rides-apply.js` so `cfc-site/rides/rides.json` → `scottsdale-az-scottsdale-cycling-gainey-tuesday.visitor_notes` follows, then `node tools/build-rides.js`. Prints under "For visitors" on /rides/scottsdale-az-scottsdale-cycling-gainey-tuesday/.
   - Now: "Request to join the Strava club to see the route and any changes. Bring front and rear red lights: most of the year the ride starts in the dark. The club asks everyone to obey traffic laws, stop signs and lights. Two regroup points in Paradise Valley (Hummingbird Ln at Mockingbird Ln, then Desert Jewel Dr at N 54th St). If it's raining, it's likely cancelled."
   - Should be: "Request to join the Strava club to see the route and any changes. Bring front and rear red lights: most of the year the ride starts in the dark. The club asks everyone to obey traffic laws, stop signs and lights. Two regroup points in Paradise Valley (Hummingbird Ln at Mockingbird Ln, then Desert Jewel Dr at N 54th St). If it's raining, it's likely canceled."
   - Why:
     - CLAUDE.md §4's copy style says US spelling, and the house writes "canceled" (§1).
     - This batch already changed the same sentence to "canceled" on the Gainey Thursday record. The Tuesday record sits in the same batch and gets the same "Checked Dec 17, 2026" stamp, so a British spelling should not ride out under it.
     - The word is ours, not a quote. The host's own text is "CANCELLED", but our sentence is a paraphrase.
     - One word. If the run takes Could be better 4 in the same entry, apply both.

## Could be better
1. Thursday: the five hills and the B group are said four times on one page, and the pace line is close to the host's own sentence. The host's text: "Expect one steady hard effort up to the light with Shea Blvd and then a solid 30-min effort composed of 5 hills (B group skips the first hill)." Our `pace` keeps its order and its distinctive words ("one steady hard effort… a solid 30-minute effort… a B group skips the first hill"). The same facts are in the `description`, in the evidence, and in the first-time fold, because the pace prints twice. The pace is also what cuts the meta description off mid-clause: "…One steady hard effort, then a solid…". Moving the efforts into the description only, in our own words, fixes all three. It keeps every fact. For source-credit to judge on the paraphrase (the same pointer I gave on phx-01, round 1).
   - `scottsdale-az-scottsdale-cycling-gainey-thursday` → `changes.pace`
     - Now: "Fast. The club rates it Advanced and hilly. One steady hard effort, then a solid 30-minute effort over five hills; a B group skips the first hill."
     - Could be: "Fast. The club rates it Advanced and hilly. A B group skips the first hill."
   - `scottsdale-az-scottsdale-cycling-gainey-thursday` → `changes.description`
     - Now: "Scottsdale Cycling's fast Thursday-morning road ride, out of north Scottsdale before sunrise most of the year. After one steady hard effort up to the light at Shea Blvd, the group does five hills in Hidden Hills, about a 30-minute effort. A B group skips the first hill. The club rates it Advanced and hilly."
     - Could be: "Scottsdale Cycling's fast Thursday-morning road ride, out of north Scottsdale before sunrise most of the year. It starts with a steady hard push up to the light at Shea Blvd, then five hills in Hidden Hills that take about 30 minutes."
2. Thursday: "regroups at the top" has no "of what". The host says "a regroup at the top of Adero for a NEUTRAL DESCENT". Our line sits next to "the top of N 124th St", so it can be read as that street. Using the host's own noun is clearer and adds nothing new.
   - `scottsdale-az-scottsdale-cycling-gainey-thursday` → `changes.visitor_notes`, one clause
     - Now: "…the club adds Adero to the second hill and regroups at the top for a neutral descent."
     - Could be: "…the club adds Adero to the second hill and regroups at the top of Adero for a neutral descent."
3. Saturday: "7:30 AM" in How we know, "7:30 am" everywhere else on the page (When, Next ride, the title, the schedule). The capitals are the sheet's own. The house form is lowercase.
   - `scottsdale-az-triscottsdale-saturday-group-ride` → `changes.evidence`
     - Now: "…and Sat Dec 26 (special) at 7:30 AM and nothing after Dec 26;…"
     - Could be: "…and Sat Dec 26 (special) at 7:30 am and nothing after Dec 26;…"
4. Tuesday: "Request to join the Strava club" where Thursday, in the same batch, now says "ask to join". Same club, same sentence, two verbs.
   - `scottsdale-az-scottsdale-cycling-gainey-tuesday` → `changes.visitor_notes`, first words
     - Now: "Request to join the Strava club to see the route and any changes."
     - Could be: "Ask to join the Strava club to see the route and any changes."
5. Thursday and Tuesday descriptions open on the same frame ("Scottsdale Cycling's … Thursday-morning / Tuesday-morning road ride, out of north Scottsdale before sunrise most of the year"), and they sit in each other's Nearby row. They did before too ("rolling out of Gainey Village before sunrise"), so this is not new. They read a little like a template. Only the second sentence of each carries anything.
6. Saturday: the last sentence of `schedule` is one 55-word list of 2026 times. It prints only in the calendar file and the Google Calendar details, so a rider sees it when they save the ride. A full stop after "February" and one after "September" would make it three breaths, with the same facts.
7. For the editor, not a voice call:
   - The two Gainey rides share one pin and one start name, and the page says "same start" in each Nearby row. But their event pages give 8977 N Scottsdale Rd (Thursday) and 8989 N Scottsdale Rd (Tuesday).
   - The Tuesday event's title now ends in "[Dead Ride]" (research note, "Couldn't confirm"). It is not on our page. That was the right call, but someone who rides with the club should say what it means.
   - The Cyclologic JSON view says the gravel group is "taking Sundays off through the end of the year". The page stays listed with no next date, as the note says.

## For Robert
- "cancelled" is still in 51 records' visitor notes, descriptions, pace, schedule or evidence. Two are Scottsdale rides: the Tuesday ride above, and the Saturday Ride (TSR). It is not a batch's job to sweep them, but one pass through `rides-apply.js` would clear the lot. Round 1 of the Peoria batch counted 43 older ones.
- The generator prints a ride's whole schedule sentence under the When line when it differs from the short form. On Thursday that is "Every Thursday, 5:30 am" then the same again with the corner and the rain line. Peoria had the same stutter. This is a generator rule, not this batch's.
- Nothing new for the rules this round.
