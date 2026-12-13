# Monday Morning Ride (Arizona Gravel Riders): research note

- Page: /rides/phoenix-az-arizona-gravel-riders-monday-morning-ride/ (new)
- Queue item: PHX-01 · Tier A
- Researched: 2026-12-13, 2:05–2:45 pm (America/Phoenix) by the Build loop run (ride-scout desk)
- Facts confirmed: 7 (a page needs 3 of its own)
- Revised after round 1 of the reviews (editor, source-credit, voice): `links.website` to null, `season` to null, schedule and description rewritten, DST row added
- Record: `research/rides/az/az-phx-01-2026-12-13.json`, merged through `tools/merge-ride-research.js` (confidence medium: the host states day and time with a dated 2026 signal, but the start isn't public)

## Facts
| Fact | Value on the page | Source title | URL (opened this run) | Supporting snippet |
|---|---|---|---|---|
| Host, and that it's a Phoenix club | Arizona Gravel Riders, Phoenix | Arizona Gravel Riders · Strava club page | https://www.strava.com/clubs/694852 | "Arizona Gravel Riders Phoenix, Arizona" |
| Day | Every Monday, morning | Arizona Gravel Riders · Strava club page (description) | https://www.strava.com/clubs/694852 | "We host a Monday morning ride" |
| Time, and why it moved | 6:30 am since Nov 2, 2026, moved in step with the rest of the country leaving daylight saving time | Club announcement "Monday Ride Time Change", posted by the club Oct 26, 2026 (in the club page's data) | https://www.strava.com/clubs/694852 | "Our Monday ride is moving its start time back to 6:30am in tandem with the rest of the country’s departure from Daylight Saving Time." |
| Time took effect Nov 2 | the club moved it to 6:30 on Nov 2, 2026 | Club announcement "Reminder: New Time starts tomorrow", posted by the club Nov 1, 2026 | https://www.strava.com/clubs/694852 | "Reminder 06:30 AM roll starts tomorrow." |
| Kind of riding | Gravel; around the state the club's rides take in canals, forest roads and back roads | Arizona Gravel Riders (the club's own site) | https://arizonagravelriders.wordpress.com/ | "We ride Arizona's backroads, forest roads and canals" |
| Who it's for | the club says one of its goals is getting people onto gravel for the first time | Arizona Gravel Riders · Strava club page (description) | https://www.strava.com/clubs/694852 | "We aim to introduce gravel riding and racing to those who haven't done it before." |
| Where rides are posted | Strava, per the club's own site; the page's first button and its day-of check line point to the Strava club (`links.website` is null, the club's site is under "Where to find them" and in the Checked line) | Arizona Gravel Riders (the club's own site) | https://arizonagravelriders.wordpress.com/ | "Strava is where we post all of our rides and serves as our source of truth." |
| When daylight saving time comes back | Mar 14, 2027 (the page tells riders to check the club's Strava page for the start time after that) | Daylight Saving Time 2027 · time.is (from the IANA time zone database) | https://time.is/DST_2027 | "United States Summer time starts … Transition time: 2027-03-14 07:00 UTC" |

The announcements are the club's own posts (`originator_type: club`, `announcement: true` in the Strava club page's page data, read with curl; the page loads without a login). Nothing from Strava's API: the public web page only, as the directory's other Strava-club rides are read.

## Still running?
The club's Nov 1, 2026 announcement sets the 6:30 am roll for Monday Nov 2. No later post cancels or ends the Monday ride (the club page's newest entries, to Dec 13, 2026, are rider questions and a race-weekend note). `last_seen` is 2026-11-01, so the page is well inside the 90-day window.

## Couldn't confirm
- **The start.** The ride's Strava event needs a login (the event link redirects to the club page). The start isn't on any public page, so `start_location` is null, the pin is the city (`geo_precision: "city"`), and the page tells visitors to join the club to see it.
- **The name "Coffee Grindin'".** That name comes only from btwphx's roundup (a lead). The club calls it "our Monday ride" / "a Monday morning ride", so the page uses "Monday Morning Ride".
- **Distance, pace, drop policy.** Not posted by the club. A rider's reply in the club feed (Oct 5, 2026) gave "Roughly 90 mins: 16 miles and 630'", but it isn't the club speaking, so it's left off.
- **The route.** The club's Oct 26 post jokes about a climb "up to Wrigley" and the "Biltmore balance beam", and a rider shared a route link on Nov 2; neither is the club's published route. Left off.
- **The time before Nov 2, and after Mar 14, 2027.** The club says 6:30 is the time while the rest of the country is off daylight saving time, but not what the time was before Nov 2 or will be after daylight saving time returns. So there's no `start_times` entry (the schema can't say "not posted yet"), and `season` is null rather than "year-round": nothing the club posted says the time holds all year. The schedule line tells riders to check the club's Strava page after Mar 14, 2027. Round 1 of the reviews caught this: my first snippet stopped short of the club's reason.

## Left out on purpose
- Every rider's name from the club feed (private people).
- The club's Tuesday "Gravelcross" evenings at Papago (club posts Nov 2 and Nov 16, 2026): dated one-offs in a series, not a weekly ride. A lead for a later run.

## The rest of PHX-01, not built this run
- **The Velo Wednesday Road.** Already listed: `phoenix-az-the-velo-wednesday-shop-ride` (Wednesdays 6:00 am from the shop). The Velo's own page lists one weekly ride, its Wednesday shop ride (https://www.thevelo.com/ride-with-us, opened today). Same ride; nothing new to build. The shop's Strava club (https://www.strava.com/clubs/velophx, opened today) posted on Dec 1, 2026 that the Dec 2 ride was cancelled for weather, which says it's still running; that's for the PHX-07 re-check, so `verified_on` on that record is left alone. The same feed has a "monthly Sunday South Mountain ride" moved to Dec 13, 2026, with no time, start or which Sunday: a lead for a later run.
- **Critical Mass Phoenix.** criticalmass.in's Phoenix page (https://criticalmass.in/phoenix, opened today) says nothing has come in from Phoenix for half a year and no ride is known. The newest other sign is a 2022 Downtown Phoenix article (a lead, from the Sept 30 report). Not built.
- **Black Girls Do Bike Phoenix.** The national chapters page answered with a bot wall (429). The chapter posts on a Facebook group only (Sept 30 report). Nothing loadable with a date. Not built.
- **PHX Bike Bus.** No host page found: three searches turned up other cities' school bike buses and Phoenix transit pages. Not built.

## Leads (not sources)
- btwphx's Nov 4–10 roundup (project doc "weekly-ride-carousel-nov-3-2026") named Coffee Grindin', The Velo Wednesday Road and PHX Bike Bus.
- `research/rides/az/az-phoenix-west-mtb-social.md` (Sept 30, 2026) named Critical Mass Phoenix and Black Girls Do Bike Phoenix.
- btwphx.com's calendar loads by script; its event pages read in this run are from 2022 and 2024. Not used.
