<!-- Part of the house spec. CLAUDE.md is the index and holds the always-on rules; this is §5, moved here word for word on Dec 31, 2026. "CLAUDE.md §5" anywhere in the repo means this file. -->

## 5. Content workflow

Every content page is a self-contained HTML file inside `cfc-site/`, wearing the shared chrome,
linking `/chrome.css` then `/styles.css` (absolute paths), ending on the shared closing block (no
page-specific CTA). `head()` in scripts/chrome.js adds " — Cycle for Change" only when the whole
title still fits 60 characters; generated ride pages drop the suffix. Internal link target: `/` or `/events/2027/riding/`. Point at the org rides (Center Ride Out
first, until it has passed) when the money comes up.

### Field notes (`/field-notes/<slug>/`)
- Templates: **`templates/field-notes/`** (`_template.html`, `_pillar-template.html`), outside the
  published folder (if they're still in `cfc-site/field-notes/`, that move hasn't landed yet).
  `python3 scripts/apply-chrome.py` keeps their head, header, footer and closing block current (Nov 11, 2026).
  Copy to `cfc-site/field-notes/<slug>/index.html`, fill every `{{PLACEHOLDER}}`. Tag is exactly
  "Place + Miles" (`place`) or "Mind + Miles" (`mind`, keeps the crisis-line block).
- Body copy is Robert's. If his words aren't there yet, leave the `.fn-todo` block and open the PR
  as a draft — never write his experiences for him.
- Publishing = three hand edits: the page, one row in `cfc-site/field-notes/index.html` (newest
  first), the URL in `cfc-site/sitemap-pages.xml`. Cross-link 2 related posts in `.fn-related`. Then
  `python3 scripts/apply-chrome.py`.

### Opinion (`/field-notes/<slug>/`, series page `/field-notes/opinion/`, Nov 18, 2026)
Robert's brief: first-person opinion backed by reporting, "a cyclist speaking honestly to other cyclists". Not a press
release, a product review or a paper. He writes five or six at a time and wants them out close together.
- **One file a piece: `data/opinion/<slug>.md`** (start from `data/opinion/_template.md`; files starting `_` are
  skipped). Front matter: `title` (sentence case), `slug`, `status` (`draft` | `ready`), `publish` (YYYY-MM-DD),
  `description` (70–160 characters), `dek` (the card line, one of his own sentences), `photo` (a key in
  scripts/photos.js), optional `updated`. Body: paragraphs, `## headings`, `> one pulled line`, `- lists`, `[n]` after a
  fact, and `## Sources` last, one a line as `n. What it is, who, when | https://…`.
- **The words are his.** He drafts in a claude.ai doc; the file carries that text as he left it. Claude lays it out,
  numbers the sources, fixes a typo. A change to a fact goes to him as a suggestion on the doc first, never straight
  into the file. Every page opens on the same line: "Opinion. The take is mine. The facts are sourced at the end."
- **Before a piece is marked ready, fact-check it**: open every source; a number carries its year in the sentence
  (an old figure is never stated as today's); a claim says no more than its source does (a panel of nine shops is
  "some shops told…", not "shops are…"); a manufacturer's policy is read off its own current page and the source line
  says "read <month year>"; one short quote a source at most. A brand or shop named in a piece is never a partner
  (Bicycle Haüs is his shop and stays named; it is a credit, never a co-brand).
- **Releasing a batch**: set each piece `status: ready` with its own `publish` date (two or three days apart reads as
  momentum), run `node scripts/build-opinion.js --check`, open one PR. Once he merges it, each piece goes live on its
  date at the 4 am deploy, joins `/field-notes/`, the series page, the sitemap and the feed, and links to the two newest
  others under "Keep reading". Nothing else to touch. A draft, a piece before its date and a piece that fails a check
  are never on the live site; a Netlify deploy preview shows all of them with a banner, noindex.
- **Pictures (Robert, Nov 18, 2026): his bikes, him, or a graphic.** Never a shop's or a brand's own photo, even for a
  piece about that shop. The registry key goes in `photo`.
- **The graphic** (`python3 tools/opinion-art.py [slug]`, committed; the deploy can't draw it): one line of his own
  (front matter `line`, else `dek`) big on the bruise ground in Overpass 800, the set-up in patina and the last sentence
  in plaster, the mark and "Opinion" under it. Two files in `cfc-site/img/op/`: `<slug>-og-N.png` (1200 × 630) is every
  piece's own share card; with `photo: graphic` it is also the picture on the page, and `<slug>-N.jpg` (1080 × 1350) is
  its card. Change the line, raise `art` (N) and redraw. No pink on the words: the pink is the plate.
- The chip is "Opinion" (the plain `.fn-chip`, no new color). No stylesheet of its own: `.fn-*` in `/styles.css`.

### Ride write-ups
One page per group ride Robert rides: who he met, what happened, his own video and photos, in
**his own words**. Claude can lay out the page, cut the video, fix a typo — not invent the story,
and not turn Strava data into a recap. People in it are only recognisable with their OK (§10).

### What do you cycle for? (`/cyclefor/`, Oct 12, 2026)
Robert's idea from a ride: every ride he says who he's riding for that day, and he asks everyone else for five
or ten seconds on video. The way in is **their own Instagram** (film it, post it, tag @cyclefor_). The page's
form is **the OK** that lets him use their clip in his reels, boosted posts and on the site.
- Hand page (`cfc-site/cyclefor/index.html` + `cyclefor.css` + `cyclefor.js`, on apply-chrome.py's list). The sign's
  blank turns through a few answers and shows theirs after they send. The homepage `#why` links here.
- The Netlify form `cycle-for`: what they cycle for, first name, Instagram, post link, optional clip, optional
  email, three required boxes (18+, they're in it and anyone else said OK, we can use it), `release`, `agreed_at`.
  A clip over 7.5 MB is shrunk in the browser (played once into a recorder at 720p, first 20 s); if that can't
  happen, the page tells them to post it and tag us instead.
- **The release wording is `data/releases/cyclefor-v2.md`** (Nov 19, 2026: the DM handle became @cyclefor_; v1 is what
  people agreed to before that and stays as it is). **Never edit either.** New wording = `cyclefor-v3.md` + the
  form's `release` value + the page text; the test (`tools/test/cyclefor.test.js`) keeps page and file identical.
- **Review is private** (Dec 13, 2026; form privacy Phase 3 after Cadence's Ruling 010-B; until then each OK was meant
  to become a public `release` issue, which never ran). An OK goes into a private queue (Netlify Blobs, store `oks`;
  previews `oks-preview`; `netlify/functions/lib/ok-queue.js`) that Robert reads in **`/dashboard/` → Content approval →
  Video OKs**: the name, the answer, the handle and post link, whether a clip came, the release version, the checklist,
  **Cleared** or **Drop it** (Drop takes it off his list; the record stays in Netlify). Three ways in, one entry: the page
  sends the words to `/api/ok` (`ok-in.js`) once Netlify takes the form, `submission-created.js` takes the same OK from the
  form, both on the page's random `ok_id` (a hidden field in the form); `tools/cyclefor-pull.js` is the hourly backstop
  for entries both missed (it needs the Netlify keys; counts-only log; never GitHub). Never the email, never the clip or
  a link to it: the record and the clip stay in Netlify → Forms → cycle-for. Tests: `tools/test/ok-queue.test.js`,
  `tools/test/cyclefor.test.js`. Take-backs come by Instagram DM: within 7 days delete our posts with it, take it off the
  site, stop any boost.
- Other people's faces in these clips are fine **with a cleared OK** (§10). Under 18: never.

### The Fruit Loop (`/fruitloop/`, Oct 23, 2026)
Robert's own ride: a queer social night ride, **every Friday from Fri, Dec 11, 2026** (Robert, Oct 25: "Every friday is the
ride second friday in december it starts"; it had been first Fridays from Dec 4), meet 5:30 pm, **roll 6:00** (Robert, Oct 23:
"lets meet at 5:30 and roll at 6"; it had been 7:00, then 5:30 for a few minutes), coffee about 7:45, **about 14 flat miles with
one stop** (Robert, Oct 23: "1 stop and then end at a gay coffee shop"; Oct 26: draft 7, "let me see 3" then "add this to all
the material"). **The loop, draft 7 (14.4 mi, 59 ft of gain, not ridden yet):** from the 2018 rainbow crosswalk at Central and
Portland, downtown first (2nd St, Monroe past Heritage Square, Washington west past Old City Hall on the 1981 Pride march route
to 15th Ave, two blocks short of the Capitol), 15th Ave north, Encanto Park and Willo, **3rd Ave north (the Sonoran Bikeway)
to where it ends above Indian School** (Robert, Oct 25: "up 3rd avenue"; the trans flag's corner, 3rd Ave and Indian School),
the alley path to 6th Dr and Glenrosa, **the one stop at the Melrose Curve** (7th Ave and Glenrosa, mile 7.6, about 15
minutes), 7th Ave north through the bend to the Grand Canal, the canal path east past Central and 7th St to 12th St (lit from
7th St east), 12th St south through Coronado to Roosevelt, Roosevelt west, 1st St north past 915, Portland west to the
crosswalk, and **coffee at the end, three blocks south of the start**. Draft 6 (8.2 mi, 3rd Ave up, 3rd St down) was the
short version; draft 5 (15.5 mi) went through Steele park and the Fruit Loop circuit twice. Files: `scratchpad/ride/v4/d7-line.json`,
`loop7.json` (the page's drawing), `files_d7.py` (GPX/FIT), the map page https://claude.ai/artifact/Y89z6wPyzUKEzDoLgDEFg3.
The intended finish is Skoden, inside Central Records, 824 N Central Ave (its co-owner calls it "a queer, Indigenous,
femme-led coffee shop", New Times), but **the page doesn't name it until they've said yes** (Oct 25, 2026: the page went live
first; the finish reads "over coffee, the spot gets named here once it's set"). Ask Central Records and Skoden (Friday hours at
7:45, ages, where 40 bikes go); The Churchill (901 N 1st St) is the backup. Name it in `build-fl7.py`'s place 7, the basics
and the ride record once it's set. Seven places on the drawing (the crosswalk, Old City Hall, the Capitol, the trans flag at
3rd and Indian School, the Curve, the Fruit Loop, coffee), one stop; passed: Heritage Square, CityScape, Encanto and Willo,
the canal, Coronado. No-drop, no sign-up (the page and everything printed leave out free, every Friday and 18 and up, Robert,
Oct 27). Streets and lit paths only: no dead-end detours, no climbs.
- **Its own page, on purpose** (Robert: "special, not like the rest, with a Fruit Loop logo"): `cfc-site/fruitloop/`
  (`index.html`, `fruitloop.css`, `fruitloop.js`; on apply-chrome.py's list with `/styles.css` + its own sheet; body
  `theme-dark fl-page`). A night page: bruise ground, the ride's wordmark, the next-ride date and countdown
  (`fruitloop.js`, every Friday from Dec 11, 2026, 6:00 pm Phoenix), the loop drawn from `loop7.json` with the seven place numbers (HTML buttons
  placed by percent over the SVG, the stop's plate bigger, hairline leaders from the start, the finish and the circuit;
  every story is in the list without the script), one light room for "How it works".
- **The logo (Oct 27, 2026) replaces the lockup below.** Robert's crayon drawing, his pick ("I want this logo. It's
  perfect."): the rainbow-and-trans arrow, THE FRUIT LOOP in black crayon with an O in the trans flag's colors, the six
  rainbow dashes and "A QUEER NIGHT RIDE THROUGH PHOENIX HISTORY." Master: `templates/fruitloop/logo-1.png` (1993 × 789);
  the page serves `cfc-site/fruitloop/logo-1.avif/.webp/.jpg` as the h1 (alt carries the words). Used exactly as given, on
  its own paper (#F5F3EE, sampled from the file) as a plate on the night ground, edge to edge on phones, 1080 wide on
  desktop: never redrawn, recolored, re-lettered or traced. It's the one place the site carries a hand-textured mark
  (the "drawn clean" rule is for everything else). A new version from Robert = `logo-2`. The kit and the stickers
  still carry the lockup until they're redone.
- **The lockup** (Robert's picks, Oct 25, 2026: "12 and 13" from the logo studies, then "Show em that design"): the
  **Progress chevron** (five nested chevrons, the Progress flag's hoist, pointing right) in front of **FRUIT LOOP** in
  pavement lettering — drawn SVG strokes (18, square ends), solid, no stencil bridges — with **the second O of LOOP in
  the trans flag's five bands**, wrapped along the stroke from the top centre. One drawing:
  `scratchpad/logo/lockup.py` (`horizontal()` viewBox `-9 -9 880 208`, `stacked()` without the chevron for narrow
  spots, `swap_board()` for the kit); the page's copy is `logo/lockup-inline.svg` (CSS vars, `currentColor`), read by
  `build-fl15.py`. "The" and the kicker start where the letters do (`padding-left: calc(min(100%,1080px) * .2273)`).
  The stencil still only ever spells CYCLE FOR. **The one place on the site with color outside After Hours** is this
  page: the six bars of the rainbow crosswalk the ride starts on and the Progress flag's five, all muted to sit with
  the palette (`--fl-red` … `--fl-violet`, `--fl-tb --fl-tp --fl-tw --fl-br --fl-bk` in fruitloop.css, scoped to
  `.fl`). On a light ground the trans O gets a bruise halo and the chevron bruise edges. Never cereal imagery: no
  rings, no toucan, the loop is the route.
- Short links in `netlify.toml`: `/fl` (the poster's QR, tagged `utm_source=poster`), `/fruity` (the handout stickers'
  QR, tagged `utm_source=sticker`) and `/fruit-loop`. **Its own address: fruitloopphx.com** (Robert, Oct 23: "its own address") 301s apex and www, every
  path, to `/fruitloop/` with no UTM tags. It needs the domain bought and added as a domain alias on this Netlify site; until
  then the rules sit idle. Its directory row
  is `phoenix-az-cycle-for-change-fruit-loop` (weekly, `first_ride: "2026-12-11"`, so nothing before Dec 11 is ever promised;
  `first_ride` is on `rides-apply.js`'s CHANGEABLE list since Oct 25, a host can move a first date).
- **The history is sourced, never invented, and credited**: most of it is Marshall Shore's work (his LGBTQ+ Tour of DTPHX
  and his Fruit Loop walking tour on Clio); the rest is Visit Phoenix, Cronkite News, Phoenix New Times, 12News, KTAR and the Phoenix Pride
  record. The sources and the date read are in the page's note. A new place needs a source.
- **The drawing is not a map.** No route file on the page until Robert has ridden it (§6 Routes: Robert's own ride file,
  never a route we drew). After his ride, his GPX goes in through `data/ride-routes.json` like any host's.
- **No photo rule in public** (Robert, Oct 27, 2026: "take the photo thing off everything"): no "Photos OK" sticker, no
  "no sticker, no photo", no "we never post who came" on the page, the kit, the record or anything printed. §10 still
  holds for what goes on the site and in our posts: only Robert recognisable, anyone else with their OK.
- **The RSVP** (Oct 30, 2026; Robert: "click this link yes I'm coming. No, I'm not that's it", a "maybe but keep me
  informed on upcoming events", and "I don't wanna try to get their information just the ones that want more
  information"). `cycleforchange.org/rsvp` → `/fruitloop/rsvp/` (noindex, no chrome, one column): the logo, the next
  Friday, "You coming?", three taps. **Yes, I'm coming** and **Can't make it** are counted and land on `/fruitloop/`;
  nothing about the person is sent but a random id the browser keeps, so a second tap changes the answer.
  **Maybe. Keep me posted** opens a form (first name, email or phone, one is enough), then `/fruitloop/`. Works without the
  script (plain posts, 303 to the ride page). `netlify/functions/rsvp.js` + `lib/fruitloop-rsvp.js` store it in Netlify Blobs
  (`fruitloop-rsvp`; deploy previews write to `fruitloop-rsvp-preview`): `r/<friday>/<answer>/<id>` and `c/<id>`. The
  Friday is the page's next ride on the same clock as `fruitloop.js`. Robert's tally is `/fruitloop/tally/#k=<key>`
  (counts for the next Friday, every Friday so far, the keep-posted list with Text / Email / Remove, copy all); the key's
  SHA-256 is in the lib, the key itself only in his link and the project doc "Fruit Loop RSVP" — never in the repo, a
  PR, an issue or a log. Contacts never go to GitHub; they're used only by Robert, by hand, for ride news (`/privacy/#fruit-loop`).
  Tests: `tools/test/fruitloop-rsvp.test.js`. Other questions still come by Instagram DM.
- **The chalk look** (Oct 27, 2026; Robert's "Brand Family Playbook" from ChatGPT: three brands, Cycle for Change the
  platform, the Fruit Loop the gathering, Queers on Bikes the invitation; "Nobody gets dropped" is the promise). **Everything
  Fruit Loop is chalk + photo**: his real photo with only the background darkened through his own cut-out masks (nothing in
  it redrawn, extended or made up), his crayon logo in white chalk on the night ground (`templates/fruitloop/logo-1-night.png`,
  made from his file by `tools/fruitloop-chalk/night.py`: black crayon to chalk white, colors kept, the white bands filled;
  never an AI redraw), lettering in Walter Turncoat (Apache 2.0, `templates/fruitloop/walter-turncoat.woff2`), all caps, a
  little chalk grain, a colored scribble under a line, the colors in `tools/fruitloop-chalk/lib.py` (night #1A181E, chalk
  white, pink, yellow, sky blue, blue, orange, green, purple). The playbook's own model flyer had an AI-re-rendered Robert
  (face redone, legs and shoes invented, the background swapped) and "Hosted by"; that one never goes anywhere. The chalk
  look is the Fruit Loop's only: the rest of the site stays Lane Paint (the playbook says its swatches don't replace the
  site's tokens). Kit and reel overlays: the launch kit canvas (https://claude.ai/artifact/Y1X1aU1asvEPRAf4P5HPRk).
- **The poster** (Oct 27, 2026): `#poster` on the page, after the basics — the words first on a phone, the poster beside them
  on desktop with a hairline edge, "Save the poster" plus the Story size and the 8.5 × 11 print PDF (QR to `/fl`, a third
  of an inch clear of the paper edge). One poster, three sizes and the reel overlays, all from
  `python3 tools/fruitloop-chalk/make.py <N>` (`-6` files now). **What the flyer says is Robert's call** (Oct 27): starts
  Friday, Dec 11; meet 5:30 pm, roll 6:00 pm; the rainbow crosswalk, Central Ave and Portland St; 14 flat miles, 14–16 mph
  pace (Robert, Oct 29: 10–12 was "way slow"); nobody gets dropped; a front and rear light; the link and @cyclefor_. **Never on the flyer: "free," "every
  Friday," "18 and up," "hosted by," or "the ride ends by riding it."** The page leaves them out too (Robert, Oct 27: "take
  all three off"); its share card is `og-fruitloop-3.jpg` (`tools/fruitloop-chalk/og.py`). The kicker (inside the logo) is "A queer night ride through Phoenix history"; the
  `<title>`, og/twitter titles and JSON-LD keep "a queer night ride in Phoenix" for search.
- **How we roll** (Oct 31, 2026): the How we ride film in the Fruit Loop's chalk look (his crayon logo as given on the end
  card, the approved reel end-card lines, ten things with "Lights on" first and "Nobody gets dropped. That's the promise."),
  `film/fruit-loop-how-we-roll-2.*` (1:24), `#how-we-roll` on the page after the basics and before the poster: words first on
  a phone, the film beside them on desktop, "Save the film", the ten in a fold. Never free, every Friday, 18 and up or
  hosted by in it. The host rider in it is Robert's red-dress look from the flyer. No "3 of 10" on any chapter (Robert,
  Oct 31: so each one can be shared on its own); `-2` is the cut without it.

### The print and social kit (`tools/cfc-kit/`, Oct 29, 2026)
Robert: "make something like this [the Fruit Loop kit] for Cycle for Change, all our print stuff and social", in the
site's look (his pick over the chalk). `python3 tools/cfc-kit/make.py` writes, into `tools/cfc-kit/.build/out/` (never
committed): **posts** (1080 × 1350) and **Stories** (1080 × 1920, top 200 / bottom 330 px left clear for Instagram's
bars): 10,000 miles · Who do you cycle for? · the ride and who it was for (the homepage's #today: its dated line "The
ride on Monday, October 12.", never "today", its plate and photo; or `--for "…" --date … --photo … --where …`, no photo
unless one is given; a word about the mind puts 988 and Trevor on the piece; the Story also comes blank, to type the
word on the plate) · three stats with their source and catch (`--stat <id>` for any other) · Ride with me
(the next of his 2027 rides) · the 2027 list · Find a group ride · the count; **reel** overlays (each on a flat tar
block, so it reads over footage; see-through outside it) and an end card; **print** as vector PDFs (8.5 × 11 flyer,
11 × 17 poster with the homepage's map, and every stat in the bank as a 5 × 7 card, one PDF, 1/8 in bleed); **stickers**
(cycle for + a wide blank plate to write on, 10K on its own, Who do you cycle for? with a QR), PDF with bleed + 300 dpi PNG.
Then `python3 tools/cfc-kit/kitpage.py` builds the "CFC Phone Kit" artifact's files (`.build/kit/`;
https://claude.ai/artifact/Uc4aoGeyh82Q87N2mUZLH1, republish that URL): every piece with
a Save button (the downloads capability); republish that artifact from those files (index.html is a whole page;
`full/` and `th/` keep their names), bump `V` when pictures change. `V` 3 is the kit with the mark (Nov 11, 2026).
- **The site's rules, nothing new**: the mark from `scripts/mark-2027.js` (`mark()` in lib.py: the logo on one line,
  the words alone, or stacked; only ever cycle for; Nov 11, 2026, it was the stencil), the blank as the mark's pink
  plate, empty or carrying a word in Overpass 900 (`sign()`: the site's plate, 2.5° off square; a date or an org on a
  small plate is the pink a step down), After Hours, Overpass from `cfc-site/fonts/`, a photo and a solid field one above the other
  (nothing on a photo) with its place · month line under it, photos only from the registry or `#today` (no cars, only
  Robert; his photos cropped to the waist). cycle for is never followed by a number: 10K stands on its own.
  `tools/test/kit-mark.test.js` keeps the kit's pinks the site's. Every line is a line the site
  already says or comes from data: the count from `/api/strava` (else `data/tally.json`, with `season.js`'s words),
  the rides from chrome.js `RIDING`, the directory count from `rides/live.json` (as build-home.js counts it).
- **The stat bank** is `data/stats/stat-bank.json`: a copy of Robert's "CFC Stat Bank" artifact (132 stats, each with
  org, report, year, URL, the catch). Fix or add stats in the artifact, then re-copy. The cards print the source, the
  catch and a QR to the report; `mh: true` ones carry 988 and Trevor (the substance-use stats too, since Oct 30). A card
is a column, so a long stat shrinks its line instead of running into the source. All 132 QR codes decode (zxing, 200 dpi).
The brand read: `research/brand/2026-10-29-cfc-kit.md` (its six blocks fixed Oct 30).
- **Short links** for the QR codes (netlify.toml): `/gr` → `/rides/`, `/2027` → `/events/2027/riding/`, `/cf` →
  `/cyclefor/`, tagged `utm_source=cfc-kit`.

### The weekly ride carousel (`tools/week-kit/`, Nov 3, 2026)
Robert, sending btwphx's weekly Valley ride round-up: "make something like this but way better and the whole idea is to
get visits to the website." `python3 tools/week-kit/make.py [--from YYYY-MM-DD] [--skip <slug> …] [--keep <slug> …]` writes into
`tools/week-kit/.build/out/` (never committed): the feed carousel (1080 × 1350: the cover, a slide per day, Saturday
or any day over nine rows split "Early." / "Less early.", the end card), the Story
frames (1080 × 1920: the week, then one per day, words clear of the top 200 / bottom 330, room for a link sticker under
"Tap the link."), `caption.txt` and `left-off.txt`. Every sheet ends on `cycleforchange.org/week` (§6, the this-week page).
- **Monday mornings, Monday to Sunday** (Robert, Nov 3, 2026: "Maybe we should do it for Monday morning"). The default
  week is this Monday on a Monday, else the next one, so the post shows the same seven days `/week` shows that morning.
  The scheduled task "Weekly ride carousel" runs it every Monday at 5:41 am Phoenix (after the 2 am watcher refreshes
  `data/rides-health.json`), on main, after `node tools/build-rides.js` brings `live.json` up to the day, and sends
  Robert the slides, the Stories, the caption and what was left off.
- **The rows are the page's rows**: `tools/week-kit/week.js` runs `tools/lib/week.js` over the listed rides (live.json
  decides what's listed, rides.json carries the full record), sorted by start then name, so the carousel and `/week`
  agree. The count on the cover is group rides only (open streets like Silent Sunday get a row, not a count). No key:
  each row says what it is in the site's own words (Waits for you, Pace groups, Drops, the pace and length from
  `pc`/`lg`, "Every other week, check first" on a biweekly ride with no posted week).
- **The post only prints what it can stand behind.** `week.js` gives each row a `doubt` from the site's own upkeep data
  (`tools/lib/rides-freshness.js` over `data/rides-health.json`): an open red flag; the host's page using ending words
  or showing no upcoming date; or the host's own calendar feed that used to list the ride and hasn't for 14+ days (a
  feed that never matched it is not evidence). Those rides stay off the post and go in `left-off.txt` with the reason;
  `/week` still lists them with its own nudges. `--keep <slug>` puts one back (Robert's call, or after a re-check);
  `--skip <slug>` leaves one off by hand. The left-off list is the re-check list (`/rides check <slug>`). Nov 9–15,
  2026: Night Rider Series @ Trail 100, Wednesday Night Roll, Chandler North Saturday Ride, Bear Claw, Stadium Ride
  (calendars), the R.T. O'Sullivan's Tuesday ride (no upcoming date).
- **His stamps** (`MINE`): "I ride this one." on the Friday Shop Ride (he rides it every Friday), "I wrote this one up."
  on TSR (his write-up on its page). Only rides he's said he rides or wrote up.
- **The look is the poster** (Nov 11, 2026). Robert, Nov 8: he doesn't like the paste-up wall. Nov 9, sending SLC Fixed's
  November ride poster: "Can we use some of these elements for design". Nov 11, asked whether to switch Monday's slides
  to it: "Can you just do it for me". A crumpled teal paper ground with new creases on every slide; one big word
  across the top in rough marker capitals, drawn as strokes in code, never a font (THIS WEEK, the day, SAVE THIS.); the
  one-liner on a paper strip ("38 group rides in the Valley. Nov 16–22."); taped paper cards with a header band in the
  plate's pink and the house `m-group` mark, rows with the name on the left, the time on the right in pink and the
  facts line under; Robert as a one-color print in bruise ink, cut out of `robert-peace` and cropped to the waist
  (`tools/week-kit/assets/print-robert-peace.png`, made once by `print.py`, which needs rembg; the Monday run doesn't),
  on the cover, the end card and any day with three rides or fewer; a waving checkered flag; the mark stacked on a
  square bruise badge; the link on a paper strip at the foot. Overpass for every word that isn't hand-lettered,
  sentence case, caps only in the lettering. The teal (44, 104, 113), the paper #F4F2ED and the lettering pink #F4AFC6
  are this piece's own; the plate pink is the site's. A card that can't hold its rows splits the day again (`parts()`,
  `day_shots()`), so a busy day never stops the run. Needs Playwright, Pillow and numpy only
  (`tools/test/kit-mark.test.js`). Photos only from the registry; only Robert recognisable. The paste-up wall (Nov 3
  to Nov 11) is in git history.

### Reels — the ride series (Nov 1, 2026; updated Nov 3 to Robert's later calls)
Robert's first reference was a "liminal" TikTok edit (black field, tiny labels at odd positions, glitch bursts, a word
scrambling into place, a big word on a plain card, scattered tiles, grain). The first CFC reel cut from it is the bike
reveal, "32 of 55" (the S-Works Crux 5 LTD, built at Bicycle Haüs, ridden the next morning), cut Nov 1, 2026 and put
through the ten-specialist panel (the `/brand-review` skill; cut and render script in the claude.ai chat that made it,
not here — social cuts never go in git, §10). Then Robert made two later calls that win over the panel's first draft:
the final Crux cut came back **with no grain, no glitch and no bolt**, and rebuilt **in the footage's original colors**
("I want to keep the original video colors", Nov 1); and on Nov 2 he asked for motion that stops looking like the
flat-vector Film Run style and loved the "Left Field" pilot ("I love this"). What holds now:
- **The bones** (every CFC Reel and Story, for the whole 2027 series): tar field for cards; Overpass, sentence case;
  numerals in plaster; **rose only on the blank and the plate**, never on a numeral; footage full screen **in its
  original color** (black and white with one kept red is retired as the default — only when he asks for it); labels on
  small tar plates, bottom left, two lines at most; hard cuts; the end is cycle for → the pink plate → "change" on it →
  `cycleforchange.org` (the mark since Nov 11, 2026; it was the stencil and its bar).
- **No costume by default:** no grain, no glitch, no bolt, no scanlines on a Reel unless Robert asks for them on that
  piece. Never on the site, stills, kit or print.
- **Motion direction — Left Field** (Nov 2, 2026; the `left-field` skill is the motion studio): "new aged urban", done
  with digital but not perfect. The pilot he loved: a paste-up wall, the summer poster torn off, halftone prints of his
  own photos, words on slapped paper strips, CYCLE FOR sprayed through a stencil card. Handmade-looking but crisp; never
  the flat-vector Film Run look, never sloppy.
- **Launch only** (the reveal, not the daily posts): the 3 × 3 number grid, the scattered tiles, the plaster card.
  The word scramble is out for good (the panel: the most date-stamped move of 2025–26).
- **Type in motion:** nothing under 28 px at 1080 wide; copy clear of the top 220, bottom 400 and right 140 px.
- **Copy:** miles as a whole number on screen ("37 miles", never "37.0"); the bike is only ever "the bike" (never
  "the one", the model name is its dateline once); stats in one order — climbing · time · average speed — and never
  top speed (the one number that is a flex); the hero line "10,000 miles. One year. All on the bike." whole, never
  split, never shown twice; his sentence whole, both halves, on plaster, two cards, two seconds; a manufacturer's badge
  or tagline words never typed (the badge can be in the frame); **Bicycle Haüs is a credit, once, on a plate on the
  build footage** ("Built at Bicycle Haüs." / "Scottsdale."), and in the end card's small line only — never a
  partner lockup, never on the blank (Robert, Nov 1: "I'm not riding for Bicycle Haüs"); the shop's logo on a shirt is
  cropped out. Every number comes from Strava for that ride (§10 allows it: it's his own ride, he posts it himself).
  **He rides two bikes in 2027** (the Crux and a Tarmac SL8; Robert, Nov 1), so no reel ever says one of them is *the*
  bike for the 10,000 — "This one's in.", never "This is the bike."; "All on the bike" is the category and stays.
- **Color held to one look across shots** (Robert, Nov 1): match exposure and white balance so the shop, the wall and the
  overpass read as one day; no stylised grade. The bike's red stays true to **the bike's own red as measured on Robert's
  shop photo of it** (hue 178.4, a hair cool of pure red; saturation about 212; brightness about 68 — deep candy red),
  never a brighter or more saturated red of our choosing (Robert: "pull that color … so it stays true").
- **Frame the whole bike** when the bike is the subject (Nov 3: every overpass moment shows the whole bike; a tight
  push-in that crops it was cut).
- No month or date on the reveal's labels (Robert, Nov 1: "Don't say September"); the ride's own Strava name ("New
  bike day.") can stand in.
- A Reel's cover is a frame with the bike full screen, not a type card.

### Today I rode for (`#today` on the homepage, Oct 12, 2026)
Every ride Robert says who he rode for that day. `data/today.json` (date, `for` = the plate, `line` = his words,
`photo`, `photo2`, `film`) → `todaySection()` in `scripts/build-home.js` → a light section after the 10,000 (`#road`)
and before the orgs: the sign with the day's word on the plate, his line, a link to `/cyclefor/`, his pictures (§3, the
editorial homepage, has the grid). Phones: words with the film beside them (a still until tapped, `/home.js`), then the
big photo full bleed; `photo2` is not shown. Media in `cfc-site/img/today/` and
`cfc-site/film/today-*` (iPhone HDR tone-mapped to SDR, no audio; bump the number on a recut). His words and his
pictures only; only Robert recognisable. Change the JSON and run `node scripts/build-home.js`.
**The Oct 12 photo is `oct12-gravel-2`** (Nov 11, 2026): the picture has that morning's route painted on the gravel
with the logo under it, and the logo was the old stencil. The old letters and plate came out, the hole was filled with
the photo's own gravel (patches copied from the clean gravel around it), and cycle for + change on the pink plate was
painted in the same spot at the same angle, in the route line's white. Nothing else in the photo was touched. If Robert
sends the original, redo it from that (the scripts are in the claude.ai project doc for this pass). A new day's photo
with paint on it uses the mark from `scripts/mark-2027.js`, never a redrawn one.

### Guides (`/guides/`)
Sorted by stage: 01 Pick a ride · 02 Get ready · 03 Raise the money, then "From the road" (field
notes, journal). New guides go in the right stage. The guide "Pledge-per-mile fundraising,
explained" keeps its name: it's about charity rides in general, not this site.
- **The tire-and-wheel guides are linked where their question comes up** (Oct 18, 2026; they had 2–7 inlinks
  each): a ride page's first-time fold gets a "Read" row by discipline (gravel → pressure, tread, tubeless;
  mountain bike → tubeless, flats, wheel sizes; a fast or drop road ride → width, aero, stiffness; `readRow()`,
  `GUIDES` in build-rides.js); an event page gets "Get the bike ready" by its kind (`READY`, `G` in
  build-events.js); a town guide gets one "Get the bike ready" line (`townReady()`, the goathead line in AZ, NM,
  NV, UT), its bike-shops and bring-your-bike pages a line each; the first-ride FAQ on `/rides/about/` has "What
  should I check on the bike first?"; the charity guides' "Keep reading" carries two; `/brief/`'s Carry line links
  the flats guide. Never a boilerplate list on every page.

- **05 Phoenix crews** (Oct 23, 2026): a hub page per crew that runs group rides here, from its own site, Strava
  club and Instagram, with a "not connected, nobody paid" line. First: `/guides/heavy-pedal/` (The Heavy Pedal: its two
  rides, the shop, the events) and `/guides/heavy-pedal/kit/` (lines, prices, fit, policies, from their product pages —
  we haven't worn it, never a review). Both target the brand's searches (`seo/keywords.json`, cluster "Heavy Pedal").
  Their ride pages link back through `data/ride-guides.json`. Never their logo or product photos; prices carry the date.

### Town guides (`/towns/<state>/<town>/`) — `/town`
- `/town <City, ST>`, `/town refresh <id>`, `/town next` (`.claude/commands/town.md`; team in
  `.claude/agents/README.md`). Only `town-editor` writes `data/towns/<id>.json`. Rules:
  `research/towns/SCOUT-RULES.md` (verified = fetched; unknown = null; queer-owned only in the
  business's own words). Shape: `data/SCHEMA.md`, `data/towns/_template.json`.
- Before the build: `node tools/verify-town.js data/towns/<id>.json` (`--all`, `--no-fetch`).
- A guide names a ride by slug (`{ride:<slug>|label}` in text, `ride_slug` on an entry); the build
  fills day/time/link from rides.json and fails on a slug that doesn't exist. Strip lines are
  counted from the data; never claim bike-friendly without a stated policy. Phone numbers are
  `tel:` links.
- `TOWNS.find({city, state, lat, lng})` (name → `covers[]` → nearest `destination` within 25 mi)
  and `TOWNS.strip(t)` are the one lookup — event pages, calendar rows, ride pages and city hubs
  all call it. Never hand-write a town strip.
- The queer lens informs the picks and never headlines a page.
- Guide pages are cards (Pass 35, `placeCard()` in build-events.js): mark, name, one short line (the
  optional `line`, else the note's first sentence), icon chips, icon facts, buttons (call · directions ·
  website · book), the rest of the note under "More". "What do you need?" toggles sit over the cards when
  two or more filters would split the list. No new prose on these pages; long text folds.
- **Bicycle Haüs (Scottsdale) is Robert's home shop** (`home_shop: true`, Phoenix guide only): first in
  the bike shops with the "My home shop" plate and his line. One shop on the whole site; never anywhere
  else (not the hub tile, not other towns, not the strip). Only what their own site says (no repair
  claims until it says so) — with one exception: the **Friday Shop Ride**
  (`scottsdale-az-bicycle-haus-friday-shop-ride`, Fridays 7:00 am, Paradise Valley loop to La Grande Orange) is
  listed on Robert's own word (he rides it every Friday, Oct 8, 2026) and linked from the card (`ride_slug`,
  shown as "The shop ride"). The owner, Kale Keltz, sends changes through "I run this ride" on the ride page.

- **Just ask** (Nov 15, 2026; Robert, on the Ojai pilot: "I like just ask"; every destination guide since Nov 16, "build
  the rest"): a `destination` guide gets a question box under its tagline ("Ask about Ojai") unless it sets `ask: false`. It answers from that guide's own places, the facts on their cards and its
  `faq`, matched in the browser (`cfc-site/events/ask.js`, data in the page as `#askData`, `askBlock()` in
  build-events.js). Nothing is sent anywhere and nothing typed is tracked; the line under the box says so, keep it
  true. No script: the tries are links to the guide's pages. Crisis words show 988 and the Trevor Project first. It
  never writes an answer of its own: an AI-written answer needs a function on the site's key with a spending cap,
  which is Robert's call and isn't built. `/privacy/#ask` says what it does; keep the two in step. Tests: `tools/test/town-ask.test.js`; bump `ASK_V` when
  ask.js changes.
- **A small town sets its reach** (`radius`, miles; Ojai is 8): the 25-mile lookup would have put Ojai's guide on
  Ventura's ride pages. Guerneville sets one too (Santa Rosa's ride is 16 miles off).
- **The weather** (Dec 3, 2026; Robert: "we can do better with the weather"): every town guide and event page ends its
  weather section as a dark room (`weatherBlock()` in build-events.js, `.wx-room` in `/chrome.css`, the live part in
  `/events/events.js`): now and the sun, the next ride window hour by hour (this morning before 9, else tomorrow from
  sunrise), the week as ruled rows (high / low, rain, wind from and mph, gusts when they run 8+ over), and two parts the
  build draws from NOAA's 1991–2020 normals at the nearest station: "Usually on <the ride's dates>" (event pages) and
  "Through the year" (twelve high-to-low bars, days with rain under each month, the ride's months in mint, this month
  marked). The normals are `data/climate/<town-id>.json`, fetched by hand with `NODE_USE_ENV_PROXY=1 node
  tools/climate-normals.js` (a new town: run it, add the station's plain name to `LABELS`); the deploy never fetches them.
  Open-Meteo stays the live forecast in the browser and rate-limits shared addresses, so a test here may need a stand-in.
- **A list page says what its own listings say** (Nov 16, 2026, the Ojai search pass): the hotels description counts the
  ones that state loaner bikes (`LENDS`), the coffee description names the first three (the restaurants description too, `eatDesc()`, Dec 8, 2026), the shops title leads with
  rental when a shop rents, the off-the-bike h1 lists the kinds the town has, the bring-your-bike title is its question,
  and the guide's FAQ heading is "Questions about cycling in <town>". Counts and names come from the data
  (`hotelDesc()`, `coffeeDesc()`, `shopDesc()`, `cultureTail()` in build-events.js), never typed.

### Event pages (`/events/<slug>/`): the line (Nov 15, 2026)
- Robert, on the Ojai pilot: "I like just ask but also the line, yes let's build this." A multi-day event lists its
  stops in order (`line` in `data/events/<slug>.json`, `lineBlock()` in build-events.js): "The route, stop by stop",
  a numbered square and a fold per stop with when you're there and, where the stop has a town guide, that guide's
  pages with the strip's own counts. A leg between stops is a line of text. Only what the organizer published; a
  stop with no guide says so by having no links. Never a drawn route (§6). Works without script.
- **Center Ride Out is an event page now** (`/events/center-ride-out/`, the first with a line: Los Angeles, Ojai, the
  coast near Santa Monica). `/guides/center-ride-out/` 301s to it (growth plan, Phase 3 action 6). **Cycle to Zero
  followed on Nov 16** (`/events/cycle-to-zero/`: San Francisco, Guerneville, San Francisco; its guide 301s too; the
  camp is named because the foundation names it: Camp Russian River and Johnson's Beach). The camp's
  location isn't published: never name or guess it. After the Center posts routes, the finish and the camp, re-read
  and update the event file and the line.

### 2027 calendar (`/events/2027/`)
- `data/calendar-2027.json` (600+ US rides and races) → `node scripts/build-calendar.js`. Schema in
  `data/SCHEMA.md` ("2027 calendar"). Edit the JSON, run the build, commit both.
- `confirmed` only when the organizer published it; `projected` keeps its `date_note` and says
  "projected (2026 was …)". No invented dates. Robert's own rides are `riding: true`.
- US only, except the rides outside the US Robert is doing (Oct 25, 2026: the Friends for Life Bike Rally, Toronto
  to Montréal, `region: "Canada"`, the one non-US region in `REGIONS`); the `/all/` lede and the method note say so
  from the count. Cycling 4 one·n·ten's projected 2027 edition (artifact id 477) is left out of every pull (§1).
- Research notes never reach a page (the build fails on "web-search budget", "this session",
  "provenance", "artifact", "scheduled task", "unverified").
- Refresh: `node tools/calendar-from-artifact.js <data.json>` pulls the "2027 Ride Directory"
  artifact's data in (slugs kept by id; dropped events retired with a reason); the twice-monthly
  task runs it, rebuilds, opens a PR — never hand-editing `index.html` or the gone `/pledge/`.
- `/all/` is the only calendar page with filters (`calendar.js`, filters in the URL's hash —
  `#type=gravel&far=200`; old `?` links still read); `where.json` sends old `/events/2027/#slug` links to the
  right month page. Oct 18, 2026: `/all/` rows are **light** (`eventHtml(e, { light: true })`: the summary and
  the links); the full panel is fetched from the row's month page the first time it opens (`data-src`, one fetch
  per month). The month pages carry the facts, notes and town strips; `/all/` never duplicates them.

### Trust pages (`/privacy/`, `/methodology/`, `/contact/`, Oct 19, 2026)
Hand pages on apply-chrome.py's list, written from the site's own code and rules, never from memory:
`/privacy/` (GA4 via Netlify, the six Netlify forms and where each entry goes — the review queue is the
public issue list, emails/files/photos never leave Netlify — browser storage, "near me", the outside
services a page talks to, the 7-day take-back), `/methodology/` (the source-plus-date rule, the 90/150
clock, the Monday watcher and re-check, pins and routes, the calendar's confirmed/projected rule, what is
software and what is a person), `/contact/` (the form, or an Instagram DM). **Nov 19, 2026: `/contact/` has a form** (Robert: "go"): the Netlify form
`contact` (topic, name, email, message, honeypot; `contact.css`, `contact.js`; works without script, back at `#sent`).
Entries stay in Netlify → Forms → contact and never go to the review queue, an issue or a page; Robert gets them by a
Netlify form notification he sets to his own inbox (the domain still has no MX, so no @cycleforchange.org address is
printed or promised). The site still sends no email: a reply is Robert's own. The page carries the no-list line, the
giving line and 988 + Trevor. `/contact/?about=listing&page=<path>` arrives with that topic picked; listing fixes for
one ride still belong to the ride page's own report form (no second "fix this" link on directory pages). The footer's
bottom line links all three (`.foot-trust` in chrome.js). When a form, a pull script, an analytics event
or a policy changes, change the page the same day and bump its "Updated" date. `/about/` waits for
Robert's words (the guides' Person bylines point there once it exists).

### The fundraising toolkit (`/toolkit/`, Nov 24, 2026)
Robert, Nov 24, 2026: a toolkit any charity rider can use to raise their minimum, built from the tools he already
uses, no accounts ("Go for it"; staged as a draft PR, not live until he says so). A hand page on apply-chrome.py's list
(`cfc-site/toolkit/index.html`, `toolkit.css`, `toolkit.js`), linked from Guides stage 03 and in `sitemap-pages.xml`.
- **Make your ask**: cycle for + a plate carrying who they ride for, their ride, when and their own giving link, under
  their photo (a photo and a solid field one above the other, nothing on the photo). **Show the miles**: every ride
  file they pick drawn as its outline, the miles added up as a whole number. A post (1080 × 1350) and a Story
  (1080 × 1920, top 200 / bottom 330 clear) of each; a phone gets the share sheet, a desktop a download.
- **Nothing is uploaded, stored or sent**: no form, no fetch, no storage (`tools/test/toolkit.test.js` fails on any of
  them). The page, its closing note and `/privacy/` all say so; keep the three in step. Ride files go through
  `BRIEF.parseAny` (export-and-drop, never an API, §10); the mark's paths are `BW.MARK` from `/brief/bw.js`, never a
  third copy. The mark still only spells cycle for; the rider's word is a type plate.
- The page raises no money and takes none: a rider's link is their own page on their ride's site.
- "How to ask" is the three stage-03 guides. Robert's own words on asking go there or here when he writes them; never
  written for him (§4).
- Not built: anything for the orgs (wait until riders use it), a QR, saved drafts.

### Mile-updates email — retired (Oct 9, 2026)
Robert isn't emailing from the site. The footer signup is gone and `submission-created.js` no longer
sends a welcome. `email/mile-updates.html` stays as a template only. Old `waitlist` submissions are
still in Netlify (Forms) if he ever wants them; don't email them without his say-so.
`cycleforchange.org` has no mail records (no SPF, DKIM, DMARC or MX) — it can't send or receive mail.
