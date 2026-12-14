# Whatever You Feel Like Ride (West Valley Casual Bike Rides): research note

- Page: /rides/peoria-az-west-valley-casual-thursday-any-bike-ride/ (re-check, changed)
- Queue item: PHX-07 · Tier A
- Researched: 2026-12-14, 3:00–3:30 pm (America/Phoenix) by the Build loop run (ride-verifier desk)
- Facts confirmed: 11 (a page needs 3 of its own)
- Batch: `research/rides/upkeep/2026-12-14-phx-07-peoria.json`, applied through `tools/rides-apply.js` (outcome `changed`: only `season` changes, from "year-round" to null, because the run couldn't confirm it; everything else stands as listed, with a new check date, evidence line and sources)
- Revised after round 1 of the reviews (editor, source-credit): "Year-round" comes off the page
- How it was read: the Meetup group page, its iCal feed and the Dec 17 event page, fetched with curl; the event facts are the page's own data. No login.

## Facts
| Fact | Value on the page | Source title | URL (opened this run) | Supporting snippet |
|---|---|---|---|---|
| Name | Whatever You Feel Like Ride (our short form of the event's title) | Meetup event, Thu Dec 17, 2026 | https://www.meetup.com/west-valley-casual-bike-rides/events/317797033/ | title "Fixie, MTB, City Bike, Trike, Road... whatever you feel like, Ride" |
| Day and time | Every Thursday, 7:00 pm | Meetup event, Dec 17 | https://www.meetup.com/west-valley-casual-bike-rides/events/317797033/ | `dateTime: 2026-12-17T19:00:00-07:00`; series "Every week on Thursday until January 28, 2027" |
| The series' end | the Meetup series runs to Jan 28, 2027 | Meetup event, Dec 17 | https://www.meetup.com/west-valley-casual-bike-rides/events/317797033/ | series "Every week on Thursday until January 28, 2027" |
| Start | Rio Vista; the Meetup venue is Biscuits Cafe, 8877 W. Thunderbird Rd., Peoria | Meetup event, Dec 17 (venue and text) | https://www.meetup.com/west-valley-casual-bike-rides/events/317797033/ | venue "Biscuits Cafe, 8877 W. Thunderbird Rd., Peoria"; "We meet at Rio Vista, and ride 10-18 miles at night." |
| Distance, after dark | 10–18 miles at night | Meetup event, Dec 17 | https://www.meetup.com/west-valley-casual-bike-rides/events/317797033/ | "We meet at Rio Vista, and ride 10-18 miles at night." |
| Any bike | fixies, mountain bikes, e-bikes, gravel, road, trikes | Meetup event, Dec 17 | https://www.meetup.com/west-valley-casual-bike-rides/events/317797033/ | "Could be fixies, MTBs, eBikes, gravel, road bikes... whatever." (trikes: the title, "Trike") |
| Stops for water | stops as needed | Meetup event, Dec 17 | https://www.meetup.com/west-valley-casual-bike-rides/events/317797033/ | "We will stop as needed, but FLUIDS!" |
| Waiver | sign the group's waiver, linked on the event | Meetup event, Dec 17 | https://www.meetup.com/west-valley-casual-bike-rides/events/317797033/ | "Please take a moment to sign Waiver Form" |
| Helmet | no helmet, no ride | Meetup event, Dec 17 | https://www.meetup.com/west-valley-casual-bike-rides/events/317797033/ | "Unfortunately, if you don't have a helmet, we cannot let you ride with us, it's THAT important..." |
| Lights and water | front and rear lights, plenty of water | Meetup event, Dec 17 | https://www.meetup.com/west-valley-casual-bike-rides/events/317797033/ | "Bring front and rear lights, bring hydration!" |
| RSVP | RSVP on Meetup | Meetup event, Dec 17 | https://www.meetup.com/west-valley-casual-bike-rides/events/317797033/ | "If you've signed up for any of our events, and can't make it, please UNCHECK your RSVP..." |
| Relaxed, no-drop | relaxed; nobody gets left behind | West Valley Casual Bike Rides · Meetup group page (About) | https://www.meetup.com/west-valley-casual-bike-rides/ | "The focus of this group is to promote a healthy lifestyle and year-round activity in a relaxed social atmosphere." · "NOBODY GETS LEFT BEHIND." |
| Started 2012 | Started 2012 | Meetup group page (About) | https://www.meetup.com/west-valley-casual-bike-rides/ | "Bicycle rides for all skill levels since 2012." |
| Cost | free | Meetup event, Dec 17 (page data) | https://www.meetup.com/west-valley-casual-bike-rides/events/317797033/ | `feeSettings: null` (no fee on the event) |

## Still running?
Yes. The Dec 17, 2026 event is ACTIVE and in a weekly series to Jan 28, 2027; the iCal feed lists it (`DTSTART:20261217T190000`). `last_seen` 2026-12-14 (listed that day).

## Couldn't confirm
- **"Year-round"** (`season` from the September record). The group's About says it promotes "year-round activity", and the series runs to Jan 28, 2027; whether the Thursday ride itself runs every month isn't stated. Taken off the page (`season` null): the When line now shows the schedule with the series' end.
- **Route.** None posted.

## Left out on purpose
- The event host's name and the RSVP count.
