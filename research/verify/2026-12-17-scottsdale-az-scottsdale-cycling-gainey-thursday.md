# Gainey Thursday (Scottsdale Cycling): research note

- Page: /rides/scottsdale-az-scottsdale-cycling-gainey-thursday/ (re-read, NOT applied: the page is unchanged and not stamped)
- Queue item: PHX-07 · Tier A
- Researched: 2026-12-17, 3:10–3:35 am (America/Phoenix) by the Build loop run (ride-verifier desk)
- Facts confirmed at the source: 11 (a page needs 3 of its own). None reached the page; see below.
- Batch: `research/rides/upkeep/2026-12-17-phx-07-scottsdale.json`, outcome `unreachable` (nothing changes but the changelog; see "Why it wasn't applied")
- How it was read: the club's Strava event page, fetched with curl; the facts are the page's own embedded event data (`occurrences[]`: date, title, skill level, terrain, address, description) and the club's description. No login. Nothing from Strava's API.

## Facts
| Fact | Value on the page | Source title | URL (opened this run) | Supporting snippet |
|---|---|---|---|---|
| Next ride, day and time | Thursdays, 5:30 am; next Thu, Dec 17 | Gainey Thursday (Hidden Hills) · Strava club event, Scottsdale Cycling | https://www.strava.com/clubs/620243/group_events/815123 | `occurrenceDateTime: 2026-12-17T05:30:00`; page header "Dec 17 Thu 5:30 AM" |
| The ride's name | Gainey Thursday (Hidden Hills) | same | same | title "Gainey Thursday (Hidden Hills)" |
| Meet-up address | 8977 N Scottsdale Rd, Scottsdale, AZ 85253 (unchanged) | same | same | "8977 N Scottsdale Rd, Scottsdale, AZ 85253" |
| The club's rating | Advanced and hilly | same | same | `skillLevel: Advanced`, `terrain: Hilly` (page: "Advanced / Hilly") |
| Fast, five hills in Hidden Hills | fast; five hills | same | same | "The Thursday Gainey is a fast paced group ride that hits 5 hills in the Hidden Hills 'hood in North Scottsdale." |
| The efforts, and the B group | one steady hard effort up to the light at Shea Blvd, then a 30-minute effort over five hills; a B group skips the first hill | same | same | "Expect one steady hard effort up to the light with Shea Blvd and then a solid 30-min effort composed of 5 hills (B group skips the first hill)." |
| Regroup | at the top of N 124th St | same | same | "#1 At the top of N 124th St" (under "Regroup points:") |
| Last Thursday of the month | Adero added to the second hill; regroup at the top; neutral descent | same | same | "We will be adding Adero to hill #2 on last Thursday of each month with a regroup at the top of Adero for a NEUTRAL DESCENT." |
| Lights and traffic laws | front and rear red lights, most of the year it starts in the dark; obey traffic laws, stop signs and lights | same | same | "Please always obey to traffic laws, stop signs and traffic lights and bring front and rear red lights for your bike as most of the year we start in the dark." |
| The club is invite-only | ask to join to see the route and any changes | Scottsdale Cycling · the club's description (in the event page's data) | https://www.strava.com/clubs/620243/group_events/815123 | "*** INVITE YOURSELF TO THE CLUB." · "It's set as invite-only so we don't get "spam" riders!" |
| Rain | likely canceled | same | same | "And yes, if it's raining the ride is likely CANCELLED." |

## Why it wasn't applied
Round 1 of the reviews (trust/editor, trust/source-credit, 2026-12-17) found that a re-stamp of this record would leave a stale source on a page that says "Confirmed on the host's own page". The record's `sources` holds a 2018 Ride with GPS route from a private rider's account (https://ridewithgps.com/routes/29074769, 29.2 mi). `tools/lib/routes.js` `whereRoutesLive()` reads `sources`, so the page prints "The host posts routes on Ride with GPS." with a button to that route, and the Checked box lists it. `tools/rides-apply.js` can only add to `sources` (it isn't in CHANGEABLE), so a re-check can't remove it. A loop fix (`whereRoutesLive` reading only `links`) would also change the route block on 12 other pages whose RideWithGPS source is the host's own organization page, so it wasn't made. The record stays as listed (`verified_on` 2026-09-30) and ages on the 90-day clock. It needs a person: either retire the source, or hand over the club's event as the new record. The replacement wording the reviewers asked for is below, ready for that.

## What would change on the page (not applied)
- Name "Gainey Thursday" → "Gainey Thursday (Hidden Hills)", the host's own title.
- Description and pace rewritten from the event's text (five hills, the 30-minute effort, the B group). The old "about 29 miles with roughly 1,100 feet" and "same corner as the club's Saturday ride" are gone (see below).
- `drop_policy` unknown → groups: the host names a B group. (The page now says "splits into pace groups".)
- Visitor notes add the regroup and the last-Thursday change.
- "Year-round" and "free" come off (the event doesn't say either).
- The links keep only the Strava event; the 2018 route page comes off (the `sources` entry can't be removed by a re-check).
- Reviewers' round 1 wording, for whoever applies it: start `schedule` "Every Thursday, 5:30 am, from 8977 N Scottsdale Rd, the address on the club's event. Rain usually cancels it." and `start_location` `{name: null, address: "8977 N Scottsdale Rd, Scottsdale, AZ 85253"}` (the club gives no corner and no Gainey Village); a description and pace in our own words ("a hard, steady effort to Shea Blvd, then about 30 minutes over five hills, with the B group leaving out the first hill"); `drop_policy` may be `unknown`, since "B group skips the first hill" is about the route.

## Still running?
Yes. The event lists the next ride for Thu Dec 17, 2026 at 5:30 am. `last_seen` 2026-12-17.

## Couldn't confirm
- **Distance and climbing.** The old record said about 29 miles and 1,100 feet. That came from a Ride with GPS route titled "Scottsdale's Thursday Morning Group Ride "Gainey"" (https://ridewithgps.com/routes/29074769, opened this run: 47.1 km, 334 m of gain, created Dec 22, 2018). The club's event now describes a different shape (efforts and five hills) and gives no distance, so the figure is off the page.
- **Cost.** The event doesn't mention a price, so "free" is off.
- **"Year-round."** The event lists weekly dates; the club doesn't say it runs every month.
- **The start's name and corner.** "Gainey Village, Scottsdale Rd and Doubletree Ranch Rd (southeast corner)" is carried over from the record (the Oct 9 pin fix; research/rides/az/az-scottsdale-north.md notes that locals mean Gainey Village by "Gainey"). The event gives only the address. OpenStreetMap (Nominatim, this run) finds 8977 N Scottsdale Rd as a street, not a building, so the pin isn't re-checked.
- **The route.** The Strava event's route needs a login.

## Left out on purpose
- The five hills' street names (not needed to ride with the group; the leader knows them).
- Any rider's or leader's name.

## Leads (not sources)
- The watcher's Dec 15 read of the same event (`data/rides-health.json`).
