<!-- Part of the house spec. CLAUDE.md is the index and holds the always-on rules; this is §1, moved here word for word on Dec 31, 2026 (the first bullets of §1 stay in CLAUDE.md). "CLAUDE.md §1" anywhere in the repo means this file. -->

## 1. What this is now (continued)

- **Ride with me = the next ride Robert is doing** (Pass 36). **Oct 25, 2026: the one list is the calendar.**
  `RIDING` in `scripts/chrome.js` reads `data/calendar-2027.json` (`riding: true`, date order, TBA last); `NEXT_RIDES`
  is the confirmed-date rides from it (`until` = last day, Phoenix time) — a projected or TBA date never goes on the
  bar. To add or drop one of his rides: mark it `on_list` in the "2027 Ride Directory" artifact and pull it in
  (`tools/calendar-from-artifact.js`, §5), or flip `riding` in the JSON if the artifact can't wait — the refresh
  overwrites `riding` from the artifact's `on_list`, so the artifact has to agree. `SHORT` and `WHERE` in chrome.js are
  the house phrasings ("Sea Otter Classic", "LA to Ojai and back"); everything else is the calendar's own text.
  **Oct 27, 2026: the Fruit Loop heads the bar's list until its first Friday** (`FRUIT_LOOP` in chrome.js, until 2026-12-11,
  → `/fruitloop/`; Robert wanted it on the homepage's first screen "in case people go to the home page"). It's his own
  ride, not a calendar event, so it never reaches `RIDING`, the homepage's 2027 list or the riding page. After Dec 11 the bar
  rolls on to Tour de Palm Springs.
  **Nov 3, 2026: El Tour de Tucson 2026 (Sat, Nov 21) heads the list until that day** (`EL_TOUR_2026` in chrome.js,
  → `/events/el-tour-de-tucson/`, "102, 62 or 32 miles"; Robert: "add tour de tucson this month to home page"). He rides
  it this month; the Fruit Loop takes the first screen back on Nov 22 by itself. The 2027 edition stays on the calendar
  as before.
  Tour de Palm Springs (Feb 6, 2027) is first because it's first (Robert, Oct 21: his next ride). Each `href` opens
  that ride's row on the riding page, open (`/events/2027/riding/#<slug>`; studio pass 1). The nav button, the menu,
  the closing block, the homepage's first-screen tile (`#heroRide`) and the bar at the foot of every page (`.ridebar`,
  `/ridebar.js`, its last day in `data-until`) all point at the first one still ahead; the script re-picks in the
  browser and rolls on its own. Never on `/resources/` (the 988 bar owns that spot).
  **The homepage lists all of them** (`#year`, "The 2027 rides I'm doing", `yearSection()` in build-home.js): one row
  per ride, date order, the row is the link to its riding-page row; the plate carries the blank only on his orgs' rides
  (Center Ride Out → "the Center", Cycle to Zero → "SFAF"); a projected or TBA date is greyed and says so in the row's
  line; the count under Find a group ride ("13, so far") comes from the same list.
  As of Dec 3, 2026 the list is 12 (Robert took The Mid South off on Dec 1): Tour de Palm Springs (Feb 6), Belgian Waffle Ride
  Arizona (Mar 5–6), Sea Otter Classic (Apr 15–18), Center Ride Out (Apr 23–25), Cycle to Zero (May 21–23), Unbound Gravel
  (Jun 3–6), Seattle to Portland (Jul 10–11), Friends for Life Bike Rally (Toronto to Montréal, Aug 1–6), Cycle for the
  Cause (Sep 24–26), Chino Grinder (Oct 16, projected), El Tour de Tucson (Nov 20, projected), Recovery Ride (TBA).
  The homepage `#ride` section stays written for Center Ride Out (since Oct 15, 2026): it's about where the money goes
  (§5), and Palm Springs isn't one of his three orgs' rides. After Apr 25, 2027: rewrite it for the next org ride and
  rebuild everything.
- **Oct 15, 2026: Cycling 4 one·n·ten (Nov 7) is canceled and off the site** (Robert: "get anything for that ride
  off of the website"). Nothing links to it and it's not on the 2027 calendar, not even the retired list. **`/nov7/` stays** because
  Robert put the link on social media, and it **never announces anything** (Robert, Oct 16: few people signed up,
  they don't need to know): a landing page, "Ride with me in Phoenix" (Robert, Oct 16: "everything above the fold, buttons,
  less verbiage"): the photo, the sign (CYCLE FOR + "me"), four big buttons that all fit a phone's first screen down
  to 375×548 — Find a group ride (ink, → /rides/az/phoenix/), Ride with me in 2027 (→ /events/2027/riding/), Read the
  blog (→ his newest write-up, now TSR's `#robert`), Follow on Instagram — then the friends film cut to 15 s (`/film/friends-2.*`, captions in the picture; on
  `creative/staging` the clean rebuild `friends-3b` with its poster `friends-3b-2`, Rulings 002-D and 002-D.1). No sliding Ride with me bar there. noindex, not in the sitemap. Never 404 or redirect it; never point anything at it; never write "canceled" on it.
