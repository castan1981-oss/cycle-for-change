# Monday Night Meander (West Valley Casual Bike Rides): research note

- Page: /rides/peoria-az-monday-night-meander/ (re-check, changed)
- Queue item: PHX-07 · Tier A
- Researched: 2026-12-14, 3:00–3:30 pm (America/Phoenix) by the Build loop run (ride-verifier desk)
- Facts confirmed: 12 (a page needs 3 of its own)
- Revised after round 1 of the reviews (editor, source-credit, voice): the start's wording is ours, not the host's sentence; the visitor notes say the start can move and keep "chance of lightning"; kind of ride traced to the group's About
- Batch: `research/rides/upkeep/2026-12-14-phx-07-peoria.json`, applied through `tools/rides-apply.js` (outcome `changed`; the watcher's amber flag of Oct 26, "we list Monday 7:00 pm", is resolved by this re-check)
- How it was read: the Meetup group page, its iCal feed and two event pages, fetched with curl; the event facts are the page's own data (title, `dateTime`, venue, series, description). No login.

## Facts
| Fact | Value on the page | Source title | URL (opened this run) | Supporting snippet |
|---|---|---|---|---|
| The ride, and that it's weekly on Mondays | Every Monday | West Valley Casual Bike Rides · iCal feed | https://www.meetup.com/west-valley-casual-bike-rides/events/ical/ | `DTSTART:20261214T180000` "Monday Night Meander 15-20 miles"; `DTSTART:20261221T180000` "Monday Night Meander 15-20 miles" |
| Time now | 6:00 pm (Dec 14 and Dec 21, 2026) | Monday Night Meander 15-20 miles · Meetup event, Mon Dec 14, 2026 | https://www.meetup.com/west-valley-casual-bike-rides/events/317574636/ | `dateTime: 2026-12-14T18:00:00-07:00` |
| Time, a second date | 6:00 pm on Dec 21 | Monday Night Meander 15-20 miles · Meetup event, Mon Dec 21, 2026 | https://www.meetup.com/west-valley-casual-bike-rides/events/317666443/ | `dateTime: 2026-12-21T18:00:00-07:00` |
| The time moves with the season | between 6 and 7 pm with the time of year | Meetup event, Dec 14 | https://www.meetup.com/west-valley-casual-bike-rides/events/317574636/ | "Start times range between 6 - 7 pm depending on the time of year." |
| Start | Rio Vista park, 8866 W Thunderbird Rd, Peoria | Meetup event, Dec 14 (venue and description) | https://www.meetup.com/west-valley-casual-bike-rides/events/317574636/ | venue "8866 W Thunderbird Rd, Peoria, AZ"; "Our primary starting point will be Rio Vista park, but that is subject to change and may be updated." |
| Where in the park | in the lot's northeast corner, at its far end beyond the baseball fields | Meetup event, Dec 14 | https://www.meetup.com/west-valley-casual-bike-rides/events/317574636/ | "@ Rio Vista - We park at the very end of the parking lot on the NE corner after the baseball fields." |
| The start can change; check it on RSVP; hosts may change | Rio Vista park is the usual start, but the group says it can move, so check the start when you RSVP. The ride leader can change from week to week. | Meetup event, Dec 14 | https://www.meetup.com/west-valley-casual-bike-rides/events/317574636/ | "Our primary starting point will be Rio Vista park, but that is subject to change and may be updated." · "Please confirm the start location when you RSVP" · "Hosts may change weekly." |
| Distance | 15–20 miles | Meetup event, Dec 14 | https://www.meetup.com/west-valley-casual-bike-rides/events/317574636/ | "We will ride 15 - 20 miles." |
| Pace, and not a beginners ride | 11 to 13 mph; the group says it isn't a beginners ride | Meetup event, Dec 14 | https://www.meetup.com/west-valley-casual-bike-rides/events/317574636/ | "This is not a beginners ride, we aim to maintain a 11-13 mph pace." |
| Gear required, no earbuds | helmets, lights, flat-fixing kit; no earbuds | Meetup event, Dec 14 | https://www.meetup.com/west-valley-casual-bike-rides/events/317574636/ | "Helmets lights, and the tools/gear to change a flat required. No earbuds while riding" |
| Weather calls | no riding in rain or dust storms, or when lightning is possible; check the Meetup page an hour before | Meetup event, Dec 14 | https://www.meetup.com/west-valley-casual-bike-rides/events/317574636/ | "We will not ride during dust storms, in rain or chance of lightning." · "Please check with this site 1 hour before ride time to note any cancellation due to weather." |
| No-drop | nobody gets left behind | West Valley Casual Bike Rides · Meetup group page (About) | https://www.meetup.com/west-valley-casual-bike-rides/ | "NOBODY GETS LEFT BEHIND." |
| Kind of ride (the group's line for all its rides) | Social · Mixed | West Valley Casual Bike Rides · Meetup group page (About) | https://www.meetup.com/west-valley-casual-bike-rides/ | "Event activity level, route distance, ride surface and speed vary, based on group preference." · "The focus of this group is to promote a healthy lifestyle and year-round activity in a relaxed social atmosphere." |
| Started 2012 | Started 2012 (the group's own line, kept as the record had it) | Meetup group page (About; founded date in the page data 2012-06-04) | https://www.meetup.com/west-valley-casual-bike-rides/ | "Bicycle rides for all skill levels since 2012." |
| Cost | free | Meetup event, Dec 14 (page data) | https://www.meetup.com/west-valley-casual-bike-rides/events/317574636/ | `feeSettings: null` (no fee on the event) |
| The group's other rides | a Wednesday morning ride, a Thursday night ride on any bike, a True Beginner Ride | iCal feed | https://www.meetup.com/west-valley-casual-bike-rides/events/ical/ | "Sunrise Spokes & Smiles" (Wed Dec 16, 8:00 am) · "True Beginner Ride" (Wed Dec 16, 6:30 pm) · "Fixie, MTB, City Bike, Trike, Road... whatever you feel like, Ride" (Thu Dec 17, 7:00 pm) |

## What changed on the page
- Time 7:00 pm → 6:00 pm, with the group's own rule that it moves between 6 and 7 pm with the time of year.
- Pace "casual" → 11 to 13 mph, and the "beginner" tag comes off: the group now says the ride isn't for beginners.
- Start: the record's "West Valley Casual Bike Rides meet spot" is now Rio Vista park, with where in the lot. The address loses its ZIP code (not on the source). The map pin is unchanged.
- The Facebook group link comes off (`links.facebook` null): it wasn't opened this run, and the group posts each ride on Meetup, so the first button now goes to the Meetup group.
- Visitor notes (none before) and the description are rewritten from the event text.

## Still running?
Yes. The group lists the ride today (Mon Dec 14, 2026, 6:00 pm) and next week (Dec 21), both ACTIVE on Meetup. `last_seen` 2026-12-14.

## Couldn't confirm
- **The 6:30 pm on Dec 7** that the watcher saw: not opened this run, so the page says only December's 6:00 pm and the 6 to 7 pm range.
- **Route.** None posted on the events; the page keeps "Nobody has sent us this ride's route yet".

## Left out on purpose
- The event host's name (a private person) and the RSVP count.

## Leads (not sources)
- The watcher's Dec 7 flag (`data/rides-health.json`) pointed at the time change.
