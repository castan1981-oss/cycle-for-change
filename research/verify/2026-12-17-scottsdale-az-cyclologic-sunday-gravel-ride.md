# Cyclologic Sunday Gravel Ride: research note

- Page: /rides/scottsdale-az-cyclologic-sunday-gravel-ride/ (re-check, couldn't confirm; no change to the page)
- Queue item: PHX-07 · Tier A
- Researched: 2026-12-17, 3:10–3:35 am (America/Phoenix) by the Build loop run (ride-verifier desk)
- Facts confirmed that change the page: 0. The ride stays as listed and keeps its Sept 30 check date; it ages off on the 90-day clock.
- Batch: `research/rides/upkeep/2026-12-17-phx-07-scottsdale.json` (outcome `unreachable`)
- How it was read: the shop's Shop Rides page as served (HTML) and its JSON view (`?format=json`), both fetched with curl. The Instagram that posts each week's time and place needs a login and wasn't read.

## What the sources say
| What | Source | URL (opened this run) | Snippet |
|---|---|---|---|
| The page as a visitor sees it describes the ride, no dates | Shop Rides · Cyclologic | https://www.cyclologic.com/shoprides | "We roll at a different time, and from a different place every week." · "To keep in the know, make sure to check out our Instagram page or call the shop" |
| The page's JSON view carries an announcement the served page doesn't show | Shop Rides · Cyclologic (`?format=json`, `mainContent`) | https://www.cyclologic.com/shoprides?format=json | "The Cyclologic Gravel Group has wrapped up another season of Chino Grinder prep, and your fearless leaders are going to take Sundays off through the end of the year." |
| The JSON view says the page was last edited Jun 3, 2026 | same | same | `collection.updatedOn` 2026-06-03T18:39:58Z |

## Still running?
Couldn't tell. Nothing on the host's pages is dated after June, and no upcoming date is listed.

## Couldn't confirm
- **Whether Sundays are on.** The two views of the shop's page disagree and neither is dated: the served page shows the ride with no announcement, and the JSON view shows "Sundays off through the end of the year". A search result (not opened) puts Chino Grinder 2026 on Oct 17, which would fit the announcement being this year's, but nothing on the page says so. Left as listed; flagged for Robert in the pull request.
- **Each week's time and place.** Instagram only.

## What a person could check
- Call the shop (480-699-5358, on its own pages) or open its Instagram (instagram.com/cyclologic).

## Leads (not sources)
- Chino Grinder 2026's date (Oct 17): search results for the race, not opened.
