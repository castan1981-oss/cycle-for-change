<!-- Part of the house spec. CLAUDE.md is the index and holds the always-on rules; this is §3, moved here word for word on Dec 31, 2026. "CLAUDE.md §3" anywhere in the repo means this file. -->

## 3. Brand and design — the mark, After Hours, Overpass

**Creative Directive 002 (Dec 13, 2026): a creative specification is being written.** `design/CREATIVE-SPEC.md` (draft)
will win over every aesthetic rule in this section once Robert approves it; until then this section stands. It never
overrides safety, privacy, Strava, the never-list, people in pictures or the accessibility floor. The design source is
`design/tokens.json`; the components as they render today are on `/try/components/` (`node scripts/build-components.js`,
noindex; rebuild it after a chrome change). **The creative lock** (`node scripts/creative-lock.js`, on every PR by
`.github/workflows/creative-lock.yml`) fails a change that adds a removed or retired color, font or token, Google Fonts,
decorative monospace, capital labels outside buttons, grain, or a line kept out of copy; today's counts are in
`design/lock-baseline.json` and may only go down (`--update` after they do). No independent redesign: creative work waits
for the Creative Director's approved master compositions, built on `creative/staging`, merged by Robert. **Creative Ruling
002-A (Dec 13, 2026)** approved that foundation and settled the first decisions; they are in the specification's
"Rulings" section (the proposed homepage copy, no "three organizations" until the third is confirmed, `oct12-gravel-2` out
of documentary photography, three graded video templates archived, #283 and the other open previews held). **Founder
Approval 002-C** (Robert, the same day): Build-loop merges paused; "Watch it happen." is the shared closing statement;
"Recovery and the bike changed my life." stands alone on homepage screen 2; "Learning to race." heads screen 5. The
approved copy is `design/COPY-DECK.md`. **Creative Ruling 002-D** (the same day): website background and editorial films stay
clean, with no embedded headline, caption, decorative type, logo, watermark, animated overlay, filter or effect. A
failing film is rebuilt from its camera original (`tools/clean-film.py`), never by AI removal, a blur or a crop around
the words; until the original comes it stays as it is. The audit and what's waiting is `design/FILM-AUDIT.md`; the
failing films are `film_standard` in `design/tokens.json`, and the lock fails a page that adds one. **Creative Ruling 002-E** (the same
day): failing films are off the next staging composition (production untouched); the drawn films are an illustrative
review category (`film_graphic`); a split-screen shot is prepared as two full-frame candidates
(`tools/clean-film.py candidates`); Robert's library is inventoried read only (`design/INTAKE.md`,
`tools/media-intake.py`), and the inventory never goes in git. The Creative Director selects the media; Claude doesn't.
**Creative Ruling 002-D.1** (the same day): the clean canal cut `friends-3b` is selected (staging only, `/nov7/`), `friends-3a`
is archived off the repo and never published (`excluded_media`), and the film standard is permanent: camera originals over
social exports, natural HDR-to-SDR, no AI, no added type, grade, transition or reframing, posters that stand alone as
photographs; typography belongs to the page, not the footage. The method is `design/FILM-RECOVERY.md` (`tools/film-find.py`
finds a film's clips in his Photos library, read only; `tools/clean-film.py` rebuilds and encodes).

**Creative Directive 011, preliminary ruling** (Cadence, Dec 13, 2026): a sitewide graphic language drawn from verified
data, starting with five slots: R1 (ride page identity), R3 (week rhythm), R4 (pace and drop policy), R2 (ride share
card) and H1 (hub identity and share card). The audit and placement map is `design/SITEWIDE-VISUAL-INVENTORY.md`.
`scripts/graphics.js` is the system's data layer and rules: `rideFacts()` / `hubFacts()` hand a drawing only the
record's own fields (a missing one is null and named), `lint()` holds the build rules (approved tokens only, the page's
Overpass, no texture, named or hidden for screen readers, sized, no script, no loop, inside the ride page's 15 KB), and
`render()` is the one way a drawing reaches a page. **`RENDERERS` is empty and no generator calls it**: Claude does not
set a composition; a renderer is written only from Cadence's approved master at 390, 768 and 1440. The workbench is
`/try/components/#d011` (`node scripts/build-components.js`): each slot empty at its real width, with the facts real
rides would hand it. Existing tokens only; the mark sprite, the route engine and the terrain generators stay; How we
ride is the base for educational animation and the Fruit Loop keeps its chalk. Unused and failing film exports live in
`archive/film/` (not published; its README lists them and what still waits). The homepage, the private tools and
production are untouched, and `/nov7/` is not retired until Robert says. Tests: `tools/test/graphics.test.js`.

The identity was frozen until Dec 1, 2027 (Oct 18, 2026). Robert has opened it twice himself: the homepage direction
(Oct 26, below) and the mark and its pink (Nov 8–11, 2026, next). The freeze still holds for everyone else: a design
pass brings no new mark, palette or typeface. What he changed is written here; everything else stands.

### The mark (Nov 8, 2026; on every page since Nov 11)
- **cycle for**, lowercase, a rounded stencil, then **a pink plate: the blank**. Robert, Nov 8, 2026, on the ASSOS CORE
  kit proof (Nov 4): "the new logo is that lettering". The letters and the plate are traced from that proof: filled SVG
  paths in `scripts/mark-2027.js` (`#cfCycle`, `#cfFor`, `#cfPlate`), never a font, never redrawn. A plain plate, no
  rivets ("I don't like the rivet look").
- **The plate is the pink, #C2557F** (`--plate`). The proof's Pantone 7419 C (#B04A5B) read red on his phone (Nov 9: "Can
  we move to the more pink than red"; Nov 10: "Use the pink not the red going forward"; Nov 11, shown the homepage with
  it: "Yes!"). One pink on a light ground or a dark one; the letters take the ground's ink (bruise on light, plaster on
  dark).
- **One drawing, five cuts** (`mark-2027.js`): `LINE` (the logo: one line with the plate), `STACK` (cycle / for + the plate,
  for a square space), `WORD` (the words alone, for a sign whose plate is type), `CYCLE` and `FOR` (the two rows, for a
  stacked sign whose plate is type), and `FILE()` (a file of its own: the favicon, the share card). The paths sit once a
  page, in the header's mark (`CHROME.MARK`); every other copy is `<use>`. `/ride/` and `/try/checkin/` have no site
  header and carry their own copy. `cfc-site/brief/bw.js` draws the mark on a canvas from its own copy of the paths;
  `tools/test/brief-bw.test.js` keeps that copy identical.
- **A plate that carries a word** is HTML after the words: the pink, plaster type in Overpass 900, a 0.07em corner, set
  2.5° off square (`transform-origin:0 100%`), lifted 0.15 of the mark's height so it sits where the mark's own plate
  sits; it is as tall as that plate when its type is 0.58 of the mark's height. Plaster on the pink is 3.67:1, so a word
  on a `--plate` plate is **19px bold or bigger**; a plate with smaller type (the Ride with me date, the 2027 rows) is
  `--creosote`, the pink a step down (4.7:1).
- The mark only ever spells cycle for. The header: `LINE`, 30px tall (28 under 900, 21 under 360 so the bar fits a
  320px phone). The footer: cycle / for with "change" on the plate. The homepage's signs, `/about/`'s, `/cyclefor/`'s,
  `/nov7/`'s and `/ride/`'s: the words and a type plate (`/cyclefor/`'s plate sits under the words, because its word
  turns). The icons and the share card: `python3 tools/brand-files.py`.
- **Retired:** the Lane Paint stencil (the caps CYCLE FOR drawn as road-stencil strokes with a rose bar, `#lpC` …; Oct 5
  to Nov 11, 2026), its worn filters, and the bar that was smeared rose on light and powder rose on dark. The wheel
  and "10000" are not marks; the kit's mark is 10K. The wheel's old address (`/mark.svg`) and the three strokes'
  (`/assets/logo.svg`) serve the icon since Nov 11, 2026 (`tools/brand-files.py`): nothing links to them, and an old
  link must never show a retired mark.
- **Moved the same day** (Robert, Nov 11, 2026, after "Yes!": "Let's merge it. update anything that would be part of
  visibility … Just anything on the website"): the two things on the site that had the old logo baked into their
  pixels. The How we ride film is `how-we-ride-3` (§6: the answers on the pink plate, the end on cycle for + change);
  the `#today` photo is `oct12-gravel-2` (§5). The field-note templates wear the current chrome. Posts already on
  Instagram and Facebook stay as they are (he is archiving most of them).
  The print and social kit moved too (§5): `tools/cfc-kit/` draws the mark from `mark-2027.js`, and the "CFC Phone
  Kit" artifact was republished with every piece redone.
  The weekly carousel tool (`tools/week-kit/make.py`) draws the mark and the pink family too, and its look is the
  poster since the same day (§5).
- **Redone for posting the same day** (Robert, asked which old pieces to redo: "Can you just do it for me"): the How we
  ride reel for Instagram (speed + slices) with its five clips and cover, and the Oct 29 end card (cycle for change on
  the lane, Who do you cycle for?, 10,000). The files went to Robert in chat and their sources are in the claude.ai
  project docs; social cuts never go in git (§10).
- **Not moved yet** (each is its own pass): `templates/og/nov7.html` (unused); `kit-handoff/KIT-LOCK.md` (§9 still says
  the stencil family); the Nov 6 cover end cards and the other reels made before Nov 8 (their sources were session
  scratch built on Robert's own clips; the posted ones stay as they are).

### After Hours palette (token names are old; values are new — keep the names, every page uses them)
`--bone` concrete #E1DFDB · `--bone-2` #D7D5D0 · `--paper` plaster #EFEDEA · `--dust` patina
#A9BDB8 (`--dust-deep` #687F7C for hairlines that must be seen, 3.2:1 on concrete) · `--plate` the pink #C2557F, the
mark's plate · `--creosote` the pink a step down #B1406C, the accent · `--creosote-ink` #983359, small pink text on
light (4.5:1) · `--creosote-lift` and `--volt` the lifted pink #E3ABC0, pink on dark · `--mute` gunmetal #4A4E55 ·
`--pool` drained pool #2C4F55 (footer) · `--asphalt` bruise #1C1A22 · `--tar` #141218.

**Nov 11, 2026: the rose family is the mark's pink** (Robert, Nov 10: "Use the pink not the red going forward"). The same
three tokens do the same three jobs, moved from rose (hue 351°) to the plate's pink (hue 337°), each at the luminance the
rose it replaces had, so every contrast that passed still passes: smeared rose #A84C58 → #B1406C, rose ink #8F3E4A →
#983359, powder rose #D9B1AA → #E3ABC0. "Smeared rose" and "powder rose" are retired as colors; where this file still
says rose, read the pink. Hand pages with their own tokens (`/ride/`, `/try/checkin/`) and the few scripts that write a
color (`brief/card.js`, `brief/bw.js`, `tonight/tonight.js`, `img/home/dash-rose-2.svg`) carry the same values.

The pink means the blank and wet paint. Buttons and links are plaster/ink, not pink — **no pink on any hover or press**
(studio pass 1). Small rose text uses `--creosote-ink`. "Creosote", "volt" and "bone" are only token names now — never
colors, never words in copy or briefs.

**The one token block** (studio pass 1, end of `@layer base` in `/chrome.css`; mirrored at the end of `/home.css` without
`--sec` / `--band`): space `--s1…--s7` (8, 16, 24, 40, 64, 104, 168) and `--top --gap --sec --band --col-gap`; the fluid
type scale `--fs-small --fs-label --fs-body --fs-intro --fs-lede --fs-h4 --fs-h3 --fs-h2 --fs-display --fs-h1` and
`--measure` (30em); `--line-s` (the seen hairline, `--dust-deep`: folds, fields, picks); `--ring` (the focus ring: asphalt,
plaster inside the dark rooms — the closing block, footer, ridebar, help bar, the 988 door, `.theme-dark`); `--btn-h`
48 / `--btn-h-sm` 44; `--label` (13px / 700); motion `--t-color` 120ms, `--t-move` 200ms, `--t-open` 320ms, one
`--ease`. It never redeclares `--line`, `--line-d` or `--pad` (`/tonight/` re-points `--line`). Under reduced motion
the durations are 0 and one guard in `@layer base` stops every transition and animation.

### Type
- **Overpass only**, self-hosted from `cfc-site/fonts/` (OFL). Never load it from Google Fonts:
  Google's build treats the middot as a combining mark ("one·n·ten" renders "onenten").
  `overpass-latin.woff2` has that glyph reclassified (fontTools: GDEF class 3 → 1, dropped from the
  mark-to-base lookup); `overpass-latin-ext.woff2` is Google's file as served. The `@font-face`
  rules sit at the top of `/chrome.css` and `/home.css`; `CHROME.FONTS` is one preload.
  `--display`, `--body` and `--mono` all point at Overpass.
- Labels, eyebrows, kickers: **sentence case**, 13px / 700, gunmetal. Nothing under 12px.
- Text links: `.link`, 15px / 700, hairline underline. Its arrow is the link's affordance; no
  other arrows or chevrons as decoration.
- **Buttons alone keep caps** (a road sign): 13px / 800 / .04em. `.btn`, `.btn--bone`, `.btn--ink`,
  `.btn--ghost`, `.btn--sm`. One primary button per screen.

### Graphics
- **The mark family** — `cfc-site/rides/marks.svg`: a symbol sprite on a 24 grid, one 1.7 stroke,
  round caps, `currentColor`, `.mk` base class. Pick a mark by meaning, never to decorate. Add new
  marks to the sprite (homepage ones are inlined in build-home.js as `#mkPhx`, `#mkOjai`, `#mkSF`,
  `#mkRide`, `#mkWrite`, `#mkOrgs`, and the finder's `#mkGroup` / `#mkFinish`, also in the sprite as
  `m-group` / `m-finish`).
- Graphics are **drawn clean — never painted, worn or grained.** Nothing on the site wears a filter (the stencil's worn
  edges went with the stencil, Nov 11, 2026).
- Square corners, hairlines, no shadows, no pills, no gradient washes or grain over photos.
- **Photos have a clean edge** (studio pass 1, Oct 21, 2026; Robert: a feathered photo "looks unfinished"). Edge to
  edge on phones, on the grid on desktop (`.ph` + `--wide` 2:1 band, `--frame` 3:2, `--tall` / a lone portrait 4:5 on
  five of twelve columns). **No mask, no fade, no wash, no frame, no grade** — anywhere, the homepage hero's inner edge
  and `#today` included. Nothing laid over a picture except the homepage hero's measured flat scrim. The place · month
  caption sits under the photo on its left edge, 13px / 700 gunmetal. A wide band uses its own art-directed crops
  (`band` in `scripts/photos.js`), never `object-fit` guesses.

### Banned look
- Serif italic accents; small mono caps with middots; tracked caps labels; Claude's default three
  fonts.
- Retired forever: Outfit, Space Mono, Space Grotesk, Fraunces, JetBrains Mono, Anton; creosote
  green / volt yellow / old bone as colors; plum / cream / acid yellow; the `///` mark; the wheel;
  "10000" as a mark; the caps CYCLE FOR stencil and its rose bar; smeared rose, powder rose and Pantone 7419 C on a
  screen (they read red; the pink is #C2557F).

### Accessibility floor (check at the end of every design pass)
390px first. WCAG AA (the accent pink on concrete is 4.13:1 — only large text; small pink text is
`--creosote-ink`; plaster on the plate's pink is 3.67:1 — a word on it is 19px bold or bigger). Tap targets 44px. Visible focus. Labels on every field. A still, not a film, on
phones. Respect reduced motion. 988 + Trevor wherever mental health comes up.

### The Wrenches — the design studio (Oct 21, 2026)
The design studio is **The Wrenches** (Robert's name for it, Oct 21, 2026). Robert: "usability and an image that is
visually easy to navigate and enjoyable to look at … modern and high fashion in the sense that it looks polished."
Eight agents polish the site **inside** this frozen identity: `art-director`, `ux-architect`, `type-layout`, `design-system`,
`photo-editor`, `motion-interaction`, `usability-lab`, `design-critic` (roster in
`.claude/agents/README.md`). The bar — the eleven moves, the ten-line score, the six core tasks —
is `research/design/STUDIO.md`. `/design site | <page> | check <page>` runs a pass; notes go in
`research/design/<date>-<pass>/`. A pass ships only when the critic's cold score rises with no line
dropping, no core task gets slower, and `brand-ambassador` + `access-speed` pass — as one PR Robert
checks on his phone before it merges.
- **Two builders, no shared file.** A pass's brief names who owns which file: one builder owns the stylesheets, the
  other the generators, the photo system, the behaviour JS, the hand pages it names, images, tests and CLAUDE.md. They
  work at the same time, then the markup builder regenerates once (the §2 order) and the CSS builder fits its sheets to
  the rebuilt pages. Nobody hand-edits generated output. Nobody stashes, resets or `add -A`s in a shared checkout.
- **Rulings the studio keeps** (pass 1): one primary per screen; inner pages' header Ride with me is a line at ≥900 that
  fills on hover (the homepage header is its own); one fold marker (right edge, "+" then "−", never rotating); crumbs
  look like links (13px / 700, a patina hairline; the current page gunmetal); the tally line is `--fs-small`.
- **One ending.** Every inner page ends on the closing block (`CHROME.pledge()`, two actions: Ride with me and Find a
  group ride) as a full-width bruise field, with the footer flush under it in **drained pool** — on every page, the
  homepage included. Nothing in `<main>` comes after the closing block (apply-chrome.py moves a hand page's back link and
  notes above it). Resources pages close on `.fn-why` instead, as before.
- **One nav list.** Header: Find a ride · 2027 calendar · Towns · Guides · Resources (Guides replaced Field notes, which
  stays in the footer and on `/guides/`). The phone menu uses the same names. `/chrome.js` lights Guides on `/guides/`,
  `/field-notes/` and `/journal/`, Find a ride on `/brief/`, in the nav and the phone menu. 988 is tap-to-call in the
  menu and the footer. The footer's Ride column has Brief a ride (Events left it).
- **Copy is never invented by the studio.** Cutting repeated words is fine; every label it uses already exists on the
  site. A desk that wants one of Robert's rules changed writes it under "For Robert" in its brief.

### The editorial homepage (Oct 26, 2026)
Robert and Cadence (the art director he brought in) approved a new homepage direction on Oct 26, 2026, and Robert lifted
the freeze above for it ("Everything is to go you have my permission"): "a blend of MAAP's fashion-editorial energy and
ASSOS's precision, but original to Cycle for Change. Softer/feminine, premium and expressive." The brief is
`research/design/2026-10-26-editorial-home/` (with the Wrenches' and the desks' reviews). What it changes, on the
homepage only; every other rule in this section still holds there and everywhere else:
- **The first screen is his film, full screen** (`100svh`): `cfc-site/film/hero-phone-8.*` (608×1080, one full frame:
  the rail-yard take alone, uncut, 4.5 s, his face in the top quarter; phones and portrait screens) and
  `hero-wide-9.*` (1620×960, 88 frames: the wide left panel the words sit in, cut on its own clock — the red-rock road
  cropped to its lower part (a static region, rows 580–1493 of the clip, so the ridge and the roadside gate pillar sit
  higher as the camera tilts up; not a tracked crop), then the tunnel cropped low to the bike and his legs, then half a
  second of the wheel on the road, with a strip of grass verge and kerb at the top left (the palms shot's last 15
  frames, out 73–87; the shot's first 1.3 s is gone) — and the
  tall right panel, the rail-yard take uncut (its frames 54–141), so one face on the screen at a time; the gutter at 70%
  so no nav link sits on it; landscape ≥760px; every cut on a frame), cut by `python3 tools/hero-film.py --rail … --hit …`
  (`--n` numbers the phone film, `--wide-n` the wide one: they carry their own numbers, bump the one that was recut) from
  the clean clips Robert sent on Oct 27, 2026 after "the video needs to be changed" (v1–v8 used road-film-2; the v1
  three-band cut put seams through the type), car-free, only him recognisable. **It plays on phones too** (this replaces
  "a still, not a film, on phones" for the hero): muted, inline, looped, after load, never under reduced motion, Save-Data
  or a 2G/3G connection, paused off screen, with a Pause button always there (WCAG 2.2.2). The poster is the film's first
  frame and the page's LCP. Over it: the mark (the lowercase cycle for and its plate since Nov 8, 2026; it was the stencil), **one caption, "10,000
  miles. One year. All on the bike."** (`.hero-cap`, 700, small and quiet; Robert and Cadence, Oct 27, 2026: the two
  paragraphs came off so the footage carries the screen; each phrase is a no-wrap span so a phone breaks between them), one primary (Ride with me, `#heroRide`, the date on a rose plate) and two quiet links, "Find a group ride" (the
  approved direction) and, when there is a write-up, "Read the last ride" (Cadence's must, Oct 27, 2026: `NOTE.href` in
  build-home.js, his newest write-up, never the riding page; omitted when there is none). "Read the last ride" stays in
  `#road` too. **Oct 30, 2026: a third quiet link, "Give to my Center Ride Out"** (Robert: his Instagram bio sends people to
  the homepage, "I would rather they go to cycle for change and then click this link to go to the LGBT center"): his own
  fundraiser page on the Center's site (`CRO_GIVE` in build-home.js), also `#ride`'s primary ("Give to my ride"), the
  Center's "Give to the Center" in `#orgs`, and the first button in the Center Ride Out row on the riding page (`GIVE` in
  build-calendar.js). `hero-contrast.py` passes with it (links 7.8:1 and up). It comes off with the `#ride` rewrite after Apr 25, 2027. The scrim rides with the words, not the screen (`.hero-in::before`): it eases in over the 200px
  above the stencil, .6 at its top, .72 at the foot — measured against every frame of both films at nine screen sizes
  (3:1 for the stencil, 4.5:1 for the caption and the links): `python3 tools/hero-contrast.py` after any
  recut or change to the hero's type or scrim (exits 1 on a fail). Over the film the header is the site's solid bar on
  tar with a hairline, carrying only the menu (the nav links at ≥900); the mark and the header's Ride with me come back
  once the film has scrolled under it (the hero carries both, so nothing is said twice).
- **Two textures, small:** a fine asphalt aggregate (`img/home/asphalt-2.webp`, a 2x tile, opacity .24) on the two dark
  rooms only (`#road` and `#sign`), never on a photo; one lane dash at the head of each of the strip's three numbers
  only (`img/home/dash-rose-2.svg`, a drawn shape, no filter; -2 is the pink, Nov 11, 2026) — pink as wet paint, lined up with what it marks. The
  sign's dash is off (Oct 27, 2026: the blank is its plate; `dash-powder-2.svg` is unused).
  `python3 tools/home-art.py` draws them. Torn-paper captions and a drawn bicycle were in the approved direction and were
  cut in review (they read as decoration and no drawing was good enough); captions are plain place · month lines.
- **Rose on the homepage** is the blank, the plates, the lane paint and the log strokes. Nothing else.
- **The 2027 rides get a map** (≥760px; `tools/home-map.js` → `data/geo/home-2027.json` → `img/home/map-2027.svg`): a
  numbered square per ride at its start town (24px ink with a plaster numeral; a plaster square with a dashed patina
  edge when the date is projected or TBA; no radius, no shadow), the list's numbers in the same style, a small square
  for Phoenix, nothing drawn between (never a route we drew), numbers as HTML; the whole lower 48 with a margin, no Canada fill (any box cuts it with a straight edge). Rows are
  outlined date blocks (dashed when projected/TBA); from 1024 the map takes eight columns with the key and the dates note
  beside it, and the list runs in two columns under both.
- **One opener size** for the big section heads (`.story-h .year-h .orgs-h .find-h`, 800), 900 kept for the 10,000, the
  plates and the date numerals. Section labels on a hairline (`.rule`) only where the site already had the label.
- **The orgs sit on patina** (the soft room), with the 988 / Trevor line in the section.
- **Said once:** the 10,000 is the big plaster numeral in `#road`; the training count lives in the strip under the hero
  (`[data-miles]`); the page ends on its own sign, so the footer's sign is hidden on the homepage (and on `/about/`).
- The old road reel is gone from the homepage (the hero carries the footage); "Read the last ride" and the log stay in
  `#road`. **Oct 28, 2026: `#road` gets a film again** (Robert, sending his drone reel: "This another video that could go
  below the fold"): `film/road-film-3.*` (1440×810, 8 s, silent; `python3 tools/road-film.py --src …`, three of the reel's
  shots, what was left out and why in the tool's header), a 16:9 band between "miles in 2027, all on the bike." and the
  log, edge to edge on phones, with today's player (`smallFilm()` in /home.js: a still on phones until the disc is tapped,
  playing on a wide screen while it's on screen, never under reduced motion, Save-Data or a slow connection; the disc,
  `.today-play.road-play`, always there). The homepage loads `/chrome.css` then `/home.css` (the page in `@layer section`, the frame's homepage states
  unlayered at its foot), so its header, footer and bar are the site's own rules. The mark's paths live in the header's
  copy and every other copy on the page is a `<use>` of them; they are plain fills (no clip), so they draw while the
  header is hidden over the film.
- **His sentence is the story's standfirst** (Oct 27, 2026, off the hero): "I'd like to say I ride for everyone else. I ride
  because it changed me." (`.story-say`, `--fs-h3` 800) under "It always says cycling."; on phones head, sentence, portrait,
  lede; from 1024 it sits across from the head on columns 7–12 with the portrait under it (both boxes `display:contents`).
- Pass 37's phone rules below are kept where they still apply (say it once; the first screen's "who" is now his face in the
  film, with his name in the `<title>` and the meta description, not "I'm Robert"); the sign's question now lives in `#sign` at the foot of the page at every width.
- **Cadence's final notes (Oct 27, 2026; `research/design/2026-10-27-cadence-final/`):** the sections run hero · strip ·
  `#why` · `#road` · `#today` · `#orgs` · `#year` · `#ride` · `#find` · `#read` · `#sign` (markup order in build-home.js,
  no CSS `order`: the rooms alternate concrete / tar / concrete / patina / concrete / plaster, and the 988 line comes up
  sooner; `ORGS_S` and `RIDE_S` are two constants so the 2027 rides sit between them). The hero carries the second quiet
  link, Read the last ride (above). How this works is a ledger of three rows (no marks, no numerals). `#today` has **one
  film control**: the disc at the frame's bottom-left (`.today-play`, the site's film control, both glyphs inside it, the
  figure's `data-playing` picks one, the label says what it does next); the Play · 0:03 line under the film is gone; the film is a sibling of the photo (`.today-lead`, `.today-say`,
  `.today-film`, `.today-ph` on one grid, in that DOM order so the disc follows the ask link) with its own place · month
  caption from `today.json`'s `film.where`. On phones the film sits beside his line and the photo runs full bleed under
  both; from 1024 the film shares the line's column and the photo's foot. Save-Data or a slow connection keeps both
  films still until their control asks. The three plates under
  "It always says cycling" are cut (the sign already changes in `#today` and at the foot). The `#ride` facts are chrome's
  `.facts` grid; the find field carries `#mkSearch`. **The Ride with me bar is hidden at ≥900 on the homepage** (the
  header's Ride with me carries it there; phones keep the bar): the one exception to §1's "every page".

### The homepage on a phone (Pass 37, Oct 6, 2026)
Someone Robert trusts found the phone homepage "overwhelming and hard to figure out what it was all about"
(desktop "much better"). The rules that came out of it, all under 760px (tablets and desktop unchanged):
- **The first screen says what before it asks anything:** the sign, then the caption ("10,000 miles. One year. All on the
  bike." since Oct 27, 2026; it said "I'm Robert. In 2027 I ride 10,000 miles, all on the bike." and his line before),
  then the Ride with me tile and the quiet links. His face stays clear above the sign; the scrim is measured up from the foot of the screen.
- **"Who do you cycle for?" lives in `#why` on phones** (`.sign-play`, its own one-line sign), under the
  words that explain the sign. `/home.js` keeps every `[data-sign-plate]` and `[data-sign-input]` in step.
- **How this works is the second screen** (`main` is a flex column on phones; `#how` has `order:-1`). It has
  no links, so the tab order doesn't change. Don't put links in it without moving it in the markup instead.
- **Say it once.** No second bar at the foot (the Ride with me bar is the only one; the old tally `#bar`
  is gone), no ride count under the reel, no second 1,422 or counts table under the search.
- Check 390×844, 375×667, 360×640 and 430×932: everything down to the finder tiles on the first screen.

### Homepage version B — live since Dec 12, 2026
Robert, Dec 12, 2026: a story-led homepage in the direction of MAAP's art direction, to run as an A/B test against the
editorial homepage ("Can we do a home page a and b test with users" … "Yes please"). Shown the preview he said "Merge lets
see how it goes", so B is the homepage for everyone and no split is running. `cfc-site/index.html`
is written by **`node tools/home-b/build.js`** from `tools/home-b/page.html` (its own styles and script; no `/chrome.css`,
`/home.css` or `/home.js`); the mark still comes from `scripts/mark-2027.js`. While `tools/home-b/LIVE` exists, `scripts/build-home.js` leaves
`index.html` alone (delete that file, or pass `--version-a`, to go back to A; A's sheets and `/home.js` are untouched). Films `cfc-site/film/home-b-*-1.*` (the drone take as a 4.6 s loop, the dirt-road follow shot, the
road cut without the three shots §10 flags in road-film-2, the group ride; the friends film came off on Dec 13, 2026, Robert: no video with words in it, and its files stay in the repo unused), pictures
`cfc-site/img/home-b/*-1.*` (jpg + webp + avif).
- Where B differs from this file's rules, by his direction for this page: pink buttons and one pink room (§3 says the
  pink is only the blank); no place · month captions ("I dont like dates and location on the photos"); films play on
  phones while on screen (never under reduced motion, Save-Data or a slow connection; one Pause control); its own header
  and footer instead of the site's; the finish-line and sunrise photos (§10 "off the site until Robert says": he asked
  to keep both on this page).
- **The first screen is the rail-yard take again** (Dec 13, 2026; Robert, asked what happened to "hero video of me riding",
  then "That the hero build it"): version A's `hero-phone-8` on phones and portrait screens, `hero-wide-9` on a landscape
  screen 760 and up, the still under the film as the page's LCP and the film given its src by the page's script (none under
  reduced motion, Save-Data or a slow connection; a phone turned on its side gets the other one). On phones the words sit at
  the foot so his face stays clear; the words carry their own scrim (`.hero-copy::before`). `python3 tools/home-b/contrast.py`
  reads every line over every frame at nine sizes (exits 1 on a fail): run it after a recut or a change to the hero's words,
  layout or scrim. The drone loop (`home-b-hero-1.*`) stays in the repo, unused.
- **The first screen is the one take** (the evening of Dec 13, 2026; Robert, asked which hero should be live: "One-take film"): `hero-phone-13` (608 × 1080, 5.2 s: him riding at the camera on a desert road, teal jersey, a cloud sky; phones and portrait screens) and `hero-wide-11` (1620 × 960: wide 9's left panel beside the same take; landscape 760 and up), cut by `tools/hero-one-take.py` for #283 on Dec 9 (his pick "A"; brand gate and critic in `research/brand/2026-12-09-hero-one-take.md` and `research/design/2026-12-09-hero-one-take/`). The sky is bright behind the header, so the phone scrim holds .68 to .62 over the top 60px and is gone by 110px; `tools/home-b/contrast.py` passes at nine sizes. `hero-phone-8` / `hero-wide-9` stay in `/film/` (wide 9 feeds wide 11; version A still uses both).
- **Two films, not three** (Dec 22, 2026; Robert: "the home page seems like to many videos"): the hero and the dirt-road
  follow shot (`home-b-alone-1`) are the page's films. The road cut (`home-b-road-1`) came off: it opened on the same take
  as the hero and ran right under the other film on a phone. Its place in `.pair` is a still from that cut, the overhead
  gravel shot (`img/home-b/shadow-1.*`, a frame of his own footage, nothing added). The road cut's files stay in `/film/`, unused.
  Don't add a third film to this page without his word.
- **Not his words yet:** the sentence under "Learning to race." was drafted from his 2027 list. It went live as drafted on his
  "Merge"; it is still his to rewrite (§4). The third org reads "To be determined" on his word.
- Analytics: every event from the page carries `home_variant: "b"` (`home_variant_view`, `org_ride_click`,
  `ride_with_me_click`). Version A needs the same tag on main before a split is switched on. Netlify Split Testing
  turns Edge Functions off for the site while it runs; check `/api/strava` on both sides first.
