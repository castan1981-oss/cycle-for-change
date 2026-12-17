# Gainey Tuesday (Flat Route) (Scottsdale Cycling): research note

- Page: /rides/scottsdale-az-scottsdale-cycling-gainey-tuesday/ (re-check, changed)
- Queue item: PHX-07 · Tier A
- Researched: 2026-12-17, 3:10–3:35 am (America/Phoenix) by the Build loop run (ride-verifier desk)
- Facts confirmed: 10 (a page needs 3 of its own)
- Batch: `research/rides/upkeep/2026-12-17-phx-07-scottsdale.json`, applied through `tools/rides-apply.js` (outcome `changed`)
- How it was read: the club's Strava event page, fetched with curl (the page's own embedded event data), and OpenStreetMap's address search for the street number. No login. Nothing from Strava's API.

## Facts
| Fact | Value on the page | Source title | URL (opened this run) | Supporting snippet |
|---|---|---|---|---|
| Next ride, day and time | Tuesdays, 5:30 am; next Tue, Dec 22 | Gainey Tuesday (Flat Route) · Strava club event, Scottsdale Cycling | https://www.strava.com/clubs/620243/group_events/814572 | `occurrenceDateTime: 2026-12-22T05:30:00`; page header "Dec 22 Tue 5:30 AM" |
| Meet-up address | 8989 N Scottsdale Rd, Scottsdale, AZ 85253 (it was 8977) | same | same | "8989 N Scottsdale Rd Scottsdale AZ 85253 United States" |
| The club's rating | Advanced and flat | same | same | `skillLevel: Advanced`, `terrain: Flat` (page: "Advanced / Flat") |
| Fast, quiet Paradise Valley roads | fast loop of quiet Paradise Valley roads | same | same | "The Tuesday Gainey is a fast paced group ride that loops through some of the quiet roads of Paradise Valley." |
| Crit-style sections, three efforts | a few crit-style sections, three main efforts | same | same | "Expect a few sections of crit style riding with fast cornering and three main efforts." |
| KOM and sprint points | a KOM point and a sprint point | same | same | "KOM Point:" "E Cheney Dr & N Hummingbird Ln" · "SPRINT Point:" "End of E Lafayette Blvd (before 44th st, westbound)" |
| Two regroup points | Hummingbird Ln at Mockingbird Ln; Desert Jewel Dr at N 54th St | same | same | "#1 E Hummingbird Ln & N Mockingbird Ln (Paradise Valley, AZ)" · "#2 E Desert Jewel Dr & N 54th St (Paradise Valley, AZ)" |
| Lights and traffic laws | front and rear red lights, starts in the dark most of the year; obey traffic laws | same | same | "Please always obey to traffic laws, stop signs and traffic lights and bring front and rear red lights for your bike as most of the year we start in the dark." |
| The club is invite-only; rain | ask to join; likely canceled in rain | Scottsdale Cycling · the club's description (in the event page's data) | https://www.strava.com/clubs/620243/group_events/814572 | "It's set as invite-only so we don't get "spam" riders!" · "And yes, if it's raining the ride is likely CANCELLED." |
| The address sits at the pin | 8989 N Scottsdale Rd is a building about 0.1 mile east of the record's pin (33.5671, -111.92575) at the same latitude | OpenStreetMap Nominatim search, "8989 N Scottsdale Rd, Scottsdale, AZ 85253" | https://nominatim.openstreetmap.org/search?q=8989+N+Scottsdale+Rd%2C+Scottsdale%2C+AZ+85253&format=json | building at lat 33.5670866, lon -111.9242786 |

## What changed on the page
- Start address 8977 → 8989 N Scottsdale Rd (the event's current address). The pin stays.
- Start text now says only what the event does: "from 8989 N Scottsdale Rd, the address on the club's event"; the start's name ("Gainey Village …", carried over from the old record) comes off (round 1, source-credit).
- The club's own event title, "Gainey Tuesday (Flat Route) [Dead Ride]", is in the visitor notes and the evidence line, with "the event doesn't say what the tag means, so check the Strava club before you go" (round 1, editor and source-credit). No meaning is guessed.
- "Request to join" → "Ask to join"; "cancelled" → "canceled" (US spelling; round 1, voice).
- Description loses "Same corner as the club's Thursday and Saturday rides" (the Saturday ride wasn't read this run; the Thursday event gives 8977).
- `drop_policy` groups → unknown: the event names regroup points but no groups.
- "Year-round" comes off the record (`season` null); the event lists weekly dates, the club doesn't say every month.

## Still running?
Yes. The event lists the next ride for Tue Dec 22, 2026 at 5:30 am. `last_seen` 2026-12-17.

## Couldn't confirm
- **"[Dead Ride]".** The event's title now ends in "[Dead Ride]" (the watcher saw it on Dec 15 too). The event doesn't say what the tag means, so the page quotes the title as the club wrote it, says the tag isn't explained and tells riders to check the Strava club. Nothing is guessed. If it means the ride is over, the date should come down. A person who rides with the club could say.
- **The start's name.** "Gainey Village, Scottsdale Rd and Doubletree Ranch Rd" came from the old record and is off the page now. The Shops at Gainey Village say they are "Located at Scottsdale & Doubletree" (https://www.experiencescottsdale.com/listing/the-shops-gainey-village/21231/, opened this run, with its address as 8787 N Scottsdale Rd), so the name is a fair place for a start near 8989, but the club's event doesn't use it.
- **Route and distance.** The route needs a login; no distance is posted.

## Left out on purpose
- The KOM and sprint streets' detail beyond what the page already says; leaders' names.

## Leads (not sources)
- research/rides/az/az-scottsdale-north.md ("Locals say…").
