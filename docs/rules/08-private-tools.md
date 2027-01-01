<!-- Part of the house spec. CLAUDE.md is the index and holds the always-on rules; this is §8, moved here word for word on Dec 31, 2026. "CLAUDE.md §8" anywhere in the repo means this file. -->

## 8. Rider pages — CONCEPT ONLY, do not build (Oct 4, 2026)

Robert's idea: riders post a ride (ride file, photos, a clip, a few words) in two minutes, it lands
on a rider profile, bots stay out, Google trusts it. **Nothing is built and nothing ships until he
says so** — this note is here so rides/towns work doesn't contradict the plan.
- Plan: "CFC Ride Profiles — Concept" (https://claude.ai/code/artifact/bae9be7e-9c4e-4ffc-967b-a68da75a93f6);
  mockup: https://claude.ai/artifact/16m6iotqqBvnNqUMHvkGZP
- Pages would live under `/riders/<handle>/` and `/riders/<handle>/<date>-<slug>/`. `/rides/` stays
  the group-ride finder. Sign-up open to anyone 18+. Other riders' miles show only on their own
  profile; the 10K stays Robert's.
- When built: **no Strava API data on any public page or through any AI step** (Strava API Policy
  §2.3, §5.3, §6.2) — Garmin Connect Activity API (credited) or a dropped .fit/.gpx; Strava is a
  plain link out. Ride pages noindex until the rider is Verified/Known and the page has their own
  words or photos; rider links `rel="ugc"`; rider text never machine-written. Privacy by default:
  first/last half mile cut, home zones, date only, location stripped from media, Garmin rides
  arrive as private drafts.
- Open: apply to the Garmin Connect Developer Program under Cycle for Change LLC when he's ready.
  Moving the live counter to Garmin settles §2.3 for it too.

### Training (`/training/`, Nov 23, 2026) — the first built piece of this section
Robert, Nov 23, 2026: "a complete separate login for this, cycleforchange.org/training … after we get it done, present it
to Benson and see if he would like to use that". For him first, then maybe others (his answers the same day: who signs
in at first is him and John; it links his TrainingPeaks plan, his rides off his Garmin and his 2027 events).
- **A private tool, not a page of the site**: `node scripts/build-training.js` → `cfc-site/training/index.html` (its own
  `training.css` / `training.js`, no site chrome, like `/ride/`; `V` in the build script). noindex by meta and header,
  never in a sitemap, the nav or llms.txt. build-calendar.js runs it at its end, because the page carries the rides he's
  doing (chrome.js `RIDING`) for its "Next on the calendar" row.
- **Two invited people, no sign-up.** `netlify/functions/training.js` (behind `/api/training`) and
  `netlify/functions/lib/training.js`: Robert (athlete) and John Benson (coach: sees Robert's week, writes the week's
  note, changes nothing else). An invite is a private link, `/training/#invite=<key>`; only each key's SHA-256 is in the
  lib (the repo is public). The links are in Robert's hands and the claude.ai project doc "training-login" — never in the
  repo, a PR, an issue or a log. Opening one sets that person's password (scrypt, salted) and signs them in; a new
  link is a new key and a new hash in `USERS`. Sessions are a cookie (HttpOnly, Secure, SameSite=Lax, 30 days) whose
  hash is what the store keeps. Eight wrong passwords in fifteen minutes and that name waits.
- **The plan comes from TrainingPeaks' own calendar feed** (their Settings → Account → Calendar link, a premium
  feature: 5 days back, 14 ahead). Robert pastes it on the page; the server keeps it, reads it at most every 15
  minutes, and never sends it back to a browser. Only `https://…trainingpeaks.com/…` is taken (`feedUrl()`), so the
  function can't be pointed anywhere else. A workout's words are shown as written, never rewritten or summarised.
- **Rides come from files, never Strava** (§10 and the rule above): the file off his Garmin is read in the browser by
  `/brief/engine.js` (`parseAny`) and only the day, miles, moving time, climbing and the file's name are saved. The
  one Strava number on the page is the site's own count from `/api/strava`.
- Storage: Netlify Blobs, store `training` (previews: `training-preview`); the keys are listed at the top of the lib.
  `/privacy/#training` says what's kept; keep the two in step. Tests: `tools/test/training.test.js`.
- **The training team** (Nov 23, 2026; Robert: "Create a team of specialists, writers, trainers, all of it … We need to
  design the best. I think this could be an app in the future"): eleven agents in `.claude/agents/` (`training-lead`,
  `coach-desk`, `athlete-experience`, `coach-experience`, `data-integrations`, `metrics-analyst`, `training-writer`,
  `privacy-security`, `app-architect`, `training-critic`, `training-lab`; roster in `.claude/agents/README.md`). The bar,
  the core tasks, the ten-line score and the build order are `research/training/TRAINING.md`; `/training` runs a pass.
  The product carries a coach's plan; it never makes one, never gives health advice (§4), never borrows another
  product's named score. The team is **The Rollers** (Robert, Nov 23, 2026: "I trust the team to choose"; the lead's pick).
- **Not built:** other riders' accounts, a rider's numbers on a ride page ("Add your ride" on the Nov 23 canvas),
  sending a workout to a bike computer, anything public. Each waits for Robert's word.

### The dashboard (`/dashboard/`, Nov 29, 2026)
Robert, Nov 29, 2026: "I would just like to go to cycle for change, open up a dashboard through the website, and that
has everything that you've made … it gets mixed in with all my personal photos"; "one login for access to all of the
dashboards … organized on one page in blocks … I wouldn't wanna go more than like 6 to 8 blocks".
- **A private tool, not a page of the site**: `node scripts/build-dashboard.js` → `cfc-site/dashboard/index.html` (its
  own `dash.css` / `dash.js`, no site chrome; `V` in the build script; build-calendar.js runs it at its end). noindex by
  meta and header, never in a sitemap, the nav or llms.txt.
- **One login: it is `/training/`'s.** Same password, same cookie (`lib/training.js`). Robert only; the coach's sign-in
  opens `/training/` and nothing here. Don't add a second sign-in for a new private page: put it behind this one.
- **Blocks, eight at most** (his number). The blocks and the links inside them are in the store (`doc/blocks`), never
  in the repo or the page's files: both are public and some links are his private tools (one is the Regroup read, §
  above: never named on the site). Change them with `tools/made-put.py --blocks blocks.json`, no deploy needed.
- **Made** is the first block: every post, reel and graphic Claude makes goes there with `tools/made-put.py` (title,
  kind, caption, files; `--ask` when it needs his OK). He opens it, shares it from the page (the phone's share sheet)
  or saves it to Files; nothing has to pass through Photos. His answer on an `--ask` piece comes back in
  `tools/made-put.py --list` (`ok`, `said`). Stand-ins and tests never go to the live store.
- **Content approval** shows, in this order: rider reviews (§6), video OKs (§5), check-ins and routes (the private
  inbox, §6), the `--ask` pieces he hasn't answered, and the repo's open pull requests (read in his browser from
  GitHub's public API). A review he posts goes on the site within a day through the hourly job (§6), at once if a
  `GITHUB_TOKEN` is ever set in Netlify.
- **Master list**: the claude.ai project doc "master-list" is the master; `tools/made-put.py --master` puts a copy here.
- `netlify/functions/dash.js` (behind `/api/dash`) and `netlify/functions/lib/dash.js`. The uploader's key is only its
  SHA-256 in the lib; the key is a file on Robert's Mac (`.git/cfc-dash-key` in his copy of the repo, untracked), so
  `made-put.py` runs there. Never in the repo, a PR, an issue, a log or a chat; never print it.
  Files are stored in parts of 3 MB (a function call carries 6 MB). Storage: Netlify Blobs, store `dash` (previews:
  `dash-preview`); the keys are listed at the top of the lib. Tests: `tools/test/dash.test.js`.
- **Not built:** adding a file from the page itself, live numbers inside the Social and SEO blocks (they link to the
  trackers), merging a pull request from the page.

### The whole map (`/map/`, Dec 1, 2026)
Robert, Dec 1, 2026: "Can we turn this into a page on the website and it has a password to get in then I could just
give Steve but this is all he can see."
- **One page, one password of its own.** It shows what was built from June 1 to Dec 1, 2026 (the counts, the ride dot
  map, the eight parts, the teams, the schedule, the timeline, his dated 2027 rides). The password opens this page and
  nothing else: it is not a sign-in, it has no cookie, and it is no part of `/training/` or `/dashboard/`. This is the
  one exception to "don't add a second sign-in": it is for someone outside, who must not get his login.
- **The file is ciphertext.** The repo and the site's files are public, so `cfc-site/map/index.html` is the lock screen
  plus the page encrypted (AES-256-GCM, key from the password by PBKDF2-SHA256, 600,000 rounds). The browser decrypts
  it; the tab remembers the password until it closes (`sessionStorage`). `tools/map-lock.js` + `tools/map-lock.html`
  make it: `MAP_PASSWORD='…' node tools/map-lock.js <plain.html>`. **The plain page and the password never go in git,
  a doc or a log.** The plain page's source is the claude.ai artifact "Cycle for Change, the whole map"
  (https://claude.ai/artifact/BPR8mAFkg5TSrmf61UDgTK); for the site it loads Overpass from `/fonts/`, not Google.
- noindex by meta and header, never in a sitemap, the nav, the footer or llms.txt. No generator touches it. To change
  the password or the page, run the tool again and commit the new file; the old password stops working on deploy.
- Its counts are a snapshot read from this repo on Dec 1, 2026 (the page says so). It leaves out the mile count (§10),
  canceled rides and anything private.

### Off-bike 2027 (`/offbike/`, Dec 21, 2026)
Robert, Dec 21, 2026, on the apparel concepts Cadence drew (218 of them, from the first mockups to the pop-up
candidates): "This should be on the site … I just wanna password … I would love to share this so that I can get it
figured out before the first of the year." The people he invites go through every piece one at a time, Pass, Maybe or
Keep; the tally is his alone. **Not a store**: no prices, sizes, ordering or checkout, and nothing on it is approved to
be made.
- **It asks about the newest 36 only** (Robert, Dec 21, 2026, the same afternoon: "That page is too complicated … leave
  all the rest in the archive"; asked which, the newest sets, "if 36 matches better, do 36"; same address, "I don't
  want a new page"). Vote and "All 36" carry the pop-up, minimal and experimental sets (`NEWSETS` in `offbike.js`;
  `DROP` takes one out by id). The other 182 are the **Archive** tab: looked through by set, no Pass, Maybe or Keep,
  no note. Results rank the 36 only. No status filters.
  In "All 36" the experimental set is two rows, Experimental · CFC (12) and Experimental · HAÜS (8) (Robert, the same
  day: "I want the experimental ones to haus and cfc in the designs").
- **The collaboration set comes first** (Robert, Dec 21, 2026, sending Cadence's twelve CFC × HAÜS pieces, J01 to J12:
  "this is what it loads", for the two people at the shop he is sending it to). The catalog is 230; the set is `joint`
  ("CFC × HAÜS"), first in the catalog so Vote and "All 48" open on it; the page asks about 48 (12 + 36) and the
  Archive is still 182. The two earlier both-name pieces (X01, X02) stay in the Archive. These are concepts: using the
  shop's mark on anything sold needs the shop's yes first. `pack.js` keeps the salt between packs, so adding artwork
  under the same code leaves people signed in.
- **Every piece is asked about again** (Robert, Dec 21, 2026, the evening; asked which pieces should go back into the
  vote: "Everything", and "not lose what people have voted on and left comments"). `ASK_ALL` in `offbike.js` is the one
  switch: Vote and "All 230" carry the whole catalog, the collaboration set still first, and the Archive tab is gone
  while nothing is archived. Answers and notes are kept by piece id (`v/<random id>`), so what anyone gave before, on
  any piece, is still theirs and still counts; Results rank all 230. `NEWSETS` stays for the day he narrows it again.
- **A private tool, not a page of the site**: `node scripts/build-offbike.js` → `cfc-site/offbike/index.html` (its own
  `offbike.css` / `offbike.js`, no site chrome; `V` in the build script). noindex by meta and header, never in a
  sitemap, the nav or llms.txt.
- **One code for everyone, no name** (Robert, Dec 21, 2026, a few hours after launch: "Early leaks don't matter, and I
  don't want people to have to use their name, just a simple 2027 is the code"). The code is 2027 and can be said out
  loud; it is a courtesy lock, not a secret (four digits against a public repo can be guessed). Each browser makes
  itself a random id and its answers are kept under that, so a person's place is saved on that phone only; Results
  lists them as Person 1, 2, 3. It runs on trust. **This is the one private page that doesn't use `/training/`'s
  sign-in**, because its readers aren't him; its **Results tab does**: it shows only when he is signed in on
  `/dashboard/`, never with the code.
- **The artwork is locked in the repo** (the repo is public): `tools/offbike/pack.js` seals the catalog and the source
  sheets into `cfc-site/offbike/art/*.bin` (AES-256-GCM) with a key made from the password (PBKDF2, 600,000 rounds);
  the page opens them in the browser. Half of that key is the pass the page shows `/api/apparel`; only its SHA-256 is in
  `netlify/functions/lib/offbike-gate.json`. **The readable sheets and `catalog.json` are never in the repo, a PR, an issue
  or a log.** A new code or new artwork: `OFFBIKE_PASS='…' node tools/offbike/pack.js <folder>`, then the build, commit both.
- Storage: Netlify Blobs, store `apparel` (previews: `apparel-preview`): `v/<random id>` = the answers and notes, when
  saved; no name. Nothing else. Rules in `netlify/functions/lib/apparel.js`; tests
  `tools/test/offbike.test.js` (they fail if a readable sheet or the catalog's words reach the page).
- **Its words are his approved screens** (Dec 21): "Vote", "Help pick the pop-up." Those are about shirts on this page
  only; §4's never-list still holds everywhere else (nobody votes or picks anything about the miles or the orgs).
- The HAÜS pieces are concepts drawn at his ask; §5's rule stands on the public site (a credit, never a co-brand).
  Pieces carrying "It changed me." are flagged "Copy to be replaced"; archive pieces say they'd be redrawn.
- `/privacy/#offbike` says what's kept; keep the two in step.
- **Final picks** (Dec 26, 2026; Robert sent the two approved mockups with a build note): a compact "Final picks"
  section over the All view's rows (`#oFinal`, filled by `offbike.js` once the code has opened it): two cards, the crew
  first and the tee second, one column on a phone and two from 640, each opening the page's own viewer with no Pass,
  Maybe, Keep or note. **They are his selections, not the result of a vote**: no part of the catalog, no id, no answer,
  so every count, answer, note and saved place is untouched and Results never lists them. Their pictures and words
  are locked like the rest: `OFFBIKE_PASS='…' node tools/offbike/picks.js <folder outside the repo>` (a `picks.json` and
  the supplied 640 and 1254 WebP files with the JPEG as fallback, sealed as supplied, never redrawn or cropped) →
  `cfc-site/offbike/art/f-picks.bin` and `f-<key>*.bin`. Running it again replaces them (never a second copy);
  `pack.js` leaves them alone on a catalog repack, but a new code or a new salt needs `picks.js` run again. A card asks
  for one picture, sized to the card. Mockups only: no price, size, date or ordering. Tests in `tools/test/offbike.test.js`.
- **The files for Benson** (the same day; Robert, saying yes to the merge: "make it easy for benson to get the files he
  needs"). A final pick's viewer has **"Download this picture"** for anyone in with the code: the lossless original
  (`f-<key>-src.bin`, the 1254 PNG as supplied), opened in the browser and saved as `F01-<name>.png`; nothing is sent.
  For him signed in and for the browser holding the designer's link it also has **"Size it in the studio"**: each pick
  has a code (`F01`, `F02`, in `picks.json`) and goes on the studio shelf under it, once. The studio adds the picks to
  its own copy of the vote page's list (`finals()` in `designer.js`, each on a sheet of its own), so a final pick is a
  piece like any other there: its picture, the download, the cut-out on the right garment, Make the file, the printer
  step. The codes are in no catalog, so nothing can be answered about them. Vote page `V` 9, studio `V` 14.
- **Four final picks** (later the same day; Robert, sending two more mockups: "These two need to go to the final page
  for benson"): F03, the helmet tee, and F04, the rider crewneck, after F01 and F02, the same card and the same files.
  Their originals are 2,508 px, so the list carries each original's own size (`srcSize`, read off the PNG by
  `picks.js`) and the studio lays the pick's sheet out by it; the page's pictures are still 640 and 1254. All four are
  on the studio shelf as "FINAL to order" with his note. Vote page `V` 10, studio `V` 15.
- **F03 shows front and back** (Dec 27, 2026; Robert, on the helmet tee: "This needs the haus on the back and watch it
  happen on the sleeve", then, shown that: "The helmit nees to be on tye front with cfc upand down and house on the back
  warch it happen stays"). Front: the helmet, moved up, with cycle for turned to run up the left chest. Back: HAÜS
  across the shoulders. The "Watch it happen." tag is on the left sleeve (it left the hem). The picture is one square
  with both views, made from his own mockup (the prints and the tag are the mockup's own pixels, moved or turned; the
  cloth under them filled from the shirt's own cloth; the back is the same shirt mirrored with the neck closed). It is
  a mockup of where things go, not print art. Only F03's picture and words changed; the other three picks were
  re-sealed as they were. **The chest logo is cfc** (the same evening; Robert picked a tonal cfc from a round of logo
  studies, "3 is it now apply our font", then "apply this to helmit shirt"): the c and f lifted from the mark's own
  traced letters (the c twice), a shade up from the cloth, with a small plate in the tee's own coral, running up the
  left chest where cycle for ran. It is a study on a mockup: the mark on the site still only spells cycle for (§3).
  Vote page `V` 14. **Layout 5, no tag** (later that evening; shown ten rearrangements of the same four pieces with the
  salmon swapped for mint, Robert: "5 is good no watch it happen"): front, HAÜS over the helmet; back, the tonal cfc
  just below the neck with a mint plate (#9CF09A, the 2027 look's mint, in place of the tee's coral; it ran up the
  spine for a few minutes, then Robert: "the CFC is good just below the neck"); the "Watch it happen." tag is off the
  tee. Same four-piece source, same method. Vote page `V` 17 (after main brought F05 in; all five picks re-sealed, F05 as it was).

### The off-bike studio (`/offbike/studio/`, Dec 21, 2026)
Robert, Dec 21, 2026: "there's got to be some sort of program that helps you put together sizing of the iron-on stencils
… design one that we can use ourselves … hosted on the website, just like we did the pop-up logo design page."
- **A private tool, not a page of the site**: `node scripts/build-offbike-studio.js` → `cfc-site/offbike/studio/index.html`
  (its own `studio.css` / `studio.js`, no site chrome; `V` in the build script). noindex by meta and by `/offbike/*`'s
  header, never in a sitemap, the nav or llms.txt. **No code to get in**: it holds nothing private (the mark, and
  whatever file he adds, which stays on his phone). The off-bike artwork stays locked on `/offbike/`; the studio opens
  it only inside the designer side, in the browser, with the pop-up's own code (below).
- **What it does**: pick a tee, sweatshirt, hoodie, bottle or cap, a size and a color (or type the two measurements);
  drop the mark (one line or stacked) or his own file on a usual spot (left chest, center chest, full front, hem tag,
  back neck, full back; one side, both sides or all the way around a bottle; a cap's front panel); drag, pinch or step
  it by the quarter inch. Every number is inches laid flat: width, the art's top below the collar seam, off center in
  the wearer's left and right. It warns on a soft file (under 150 dots an inch at that width), a width outside the
  usual range, art on a hoodie pocket or near a side seam. "The same look on every size" scales the width with the chest.
- **What comes out**: the placement card (1080 × 1350, the picture and every number), the art at true size in three
  files (Robert, Dec 21, 2026: "I just need a vector file for each graphic. SVG, PNG, PDF"): an **SVG** and a **PDF**
  that stay vector when the art is (the mark, or an SVG he added: `pieceSvg()`; the PDF is made in the browser by the
  site's own copies of jsPDF and svg2pdf.js in `studio/vendor/`, loaded only on that tap), and a **PNG** that
  carries its own size (`withDpi()` writes pHYs; 300 dots an inch unless the phone can't hold it). A PNG or photo he
  added rides inside the SVG and PDF as a picture, and the page says so. All three mirrored on ask, and
  print sheets at true size on Letter, A4, Tabloid or A3 with a 1 inch check (`pack()`; a piece too big says so).
- **Nothing is uploaded by the studio itself**: no fetch, no form in `studio.js` or the page (`tools/test/offbike-studio.test.js` fails on either; the designer side below is the one exception and has its own rules). A file is read in
  the browser and kept in IndexedDB, the layout in localStorage. `/privacy/#studio` says so; keep the two in step.
- The sizes are typical unisex blanks and the spots are common shop starting points, both said as such on the page;
  the garments are flat drawings. Heat, time and pressure are never given: they come from the transfer's maker.
- The mark's paths reach the page from `scripts/mark-2027.js` through the build (`window.CFC_MARK`); after a change to
  the mark, rebuild this page too. The look is `/offbike/`'s own tokens, nothing new (Directive 011).
- **A finished pop-up piece is a vector master** (the same ask): redrawn as an SVG with its lettering turned into
  outlines (Overpass set by HarfBuzz, never live text, so a printer needs no font), added to the studio as that SVG.
  Every other format comes out of the studio from it.
- **The designer side** (Dec 21, 2026; Robert: "What if I want my designer to be able use the website like a tool",
  then, asked who: "Its benson he is great ok make this work"). "The pieces", at the top of the same page, shut until
  it is opened: a shelf of the pieces kept from the pop-up, each with a code and a short name. The designer opens one,
  adds its **master art** (an SVG; the page checks it for pictures inside, live lettering and its colors), sets it on
  the garment with the studio's own controls, **saves that layout to the piece**, takes the **printer pack** (the piece
  at every size as SVG, PDF and PNG plus the numbers, one zip made in the browser) and **sends it to Robert** with a
  note. Robert approves it or sends it back with what to change; an approved piece is locked until he opens it again.
  Only he approves, reopens or removes. He also sees "Kept on the pop-up" (pieces with a Keep, most kept first) to put
  on the shelf: the tally stays his, the designer never sees it.
  - **Who gets in**: Robert by `/training/`'s sign-in (the dashboard's; the coach's opens nothing here) and the
    designer by a private link, `/offbike/studio/#designer=<key>`. Only the key's SHA-256 is in
    `netlify/functions/lib/studio.js` (`DESIGNER`); the link is in Robert's hands and never in the repo, a PR, an issue
    or a log. A new link is a new key and a new hash. The 2027 code opens nothing here.
  - `cfc-site/offbike/studio/designer.js` (by hand) is **the one script on the page that talks to the site**, only to
    `/api/studio` (`netlify/functions/studio.js`), and only once the link or his sign-in has opened it; `studio.js` still
    sends nothing (it hands designer.js what it needs as `window.CFCStudioPage`). A plain visitor's page makes no call.
  - Storage: Netlify Blobs, store `studio` (previews: `studio-preview`): `p/<id>` the piece (code, name, where it
    stands, the saved layout, the note and the reply), `a/<id>` its master art as SVG text. Master art is refused, never
    repaired, if it carries a script, an event handler, a foreignObject or a link to a file somewhere else. The readable
    pop-up catalog still never comes here: a shelf piece is a code and a name someone typed, and art the designer drew.
  - `/privacy/#studio` says what the designer side keeps; keep the two in step. Tests:
    `tools/test/offbike-designer.test.js`.
  - **Made easy for two** (the same evening; Robert: "We work really close together so i want everything fixed and
    easy to use for both thats tye goal easy colaberation"). **From the vote page in one tap**: a piece's pop-up on
    `/offbike/` has "Size it in the studio" (`#oStudio`, shown only to him signed in and to a browser holding the
    designer's link, never to a voter); it puts the piece on the shelf (a code already there is that piece, never a
    second one) and opens `/offbike/studio/#piece=<id>` on it. **The pop-up's picture shows on the piece**, front and
    back, with its garment and note: opened in the browser from the locked files in `/offbike/art/` with the pop-up's
    own code (kept by that browser once the vote page has been opened, else asked for once; `window.OFFBIKE` on the
    studio page is the pop-up's public salt). This is the one place the studio opens the pop-up's art, only inside
    the designer side; nothing readable goes to the server, the repo or a log. A piece with no layout starts on the
    garment the pop-up names. **Notes are one thread** on each piece (`msgs`: "robert" or "designer", the kind, the
    words, when; 60 kept): either of them adds a note any time (`say`), and send, send back and approve write into
    it; sending back needs a note and sets the piece to "Back with changes". **A picture works as art** (PNG, JPEG or
    WebP, about 3 MB, drawn down in the browser if heavier) so sizing can start before the vector exists; the page
    says it is a picture and gives its dots an inch at the width set. **Whose move it is** leads the shelf ("Your
    move"), and "Pieces" in the header is the door and carries the count. **The dashboard** counts pieces waiting on
    him in Content approval and lists them ("Apparel pieces from the designer"), each a link that opens the piece.
  - **In plain words, one step at a time** (later the same evening; Robert: "Make it extremly intuitive like for like
    just a normal person"). The shelf is cards: the piece's vote-page picture, its name, its code and where it stands in
    plain words by who is reading ("Your turn", "Waiting on Robert", "Benson is working on it", "Approved. Ready to
    print.": `plain()`); the two of them are "Robert" and "Benson" on the page, and your own notes say "You". An open
    piece takes the page over (`body.d-open`: the studio's opener and the shelf step aside, "All pieces" goes back)
    and runs as numbered steps: 1 The design, 2 Pick what it goes on, 3 Put it on, 4 Send it, 5 One file at a time.
    One pink line under the name says what to do now, and **a bar at the foot always carries the one next button**
    (`nextStep()`: Add the design, Pick where it goes, Send it to Robert; for him Approve it with Ask for a change
    beside it; Download the print files once approved). **There is no save button**: the layout saves itself a moment
    after anything on the garment changes (`studio.js` calls `CFCStudioPage.onChange`; the bar says Saving, then
    Saved), and Send saves first. In a piece the studio's own art chooser is hidden (the design is the piece's), and
    "Where" waits for the design. The words: "the design" (never master art), "print files" (never printer pack),
    "the vote page" (never the pop-up). An empty shelf says how to fill it and links the vote page.
  - **The picture as a file** (Dec 21, 2026; Robert: "He needs the files so he can edit"): a piece's vote-page picture
    has "Download this picture" under it (front or back), cut from its sheet in the browser at the sheet's own size and
    handed over as a PNG. It is the only file a pop-up piece has until someone draws it; the step-one line says so.
    Nothing is sent. `V` 6.
  - **One piece on the garment at a time** (Dec 21, 2026): opening a piece takes any other shelf piece's art off the
    drawing (each layout is saved with its own piece), so two designs never show on one shirt. `V` 7. The first two
    vector designs (07, J01) were drawn as SVG with outlined Overpass and loaded onto the live shelf the same evening;
    their source is outside the repo.
  - **Every piece opens on its shirt** (Dec 21, 2026; Robert: "I want everytging perfect so can you redesign it that
    way"). A piece with no drawn design opens with its vote-page picture cut out (`cutout()` in designer.js: the wall,
    the garment, its cloth color from the sleeves and hem, the ink that isn't cloth) and set on the right garment in
    the picture's own cloth color, at the width and drop the picture shows against the body (`standFor()`,
    `setStand()`). It is made in the browser from the locked sheet and never sent or kept; the page says it is for
    size and place only and can't be printed, and Send still needs the drawn design. Opening saves nothing; a change
    saves the layout, and the drawn design takes that layout over when it is added. About six in seven pieces cut
    cleanly (197 of 230 on Dec 21); a bone tee on a bone wall or a tiny mark gives nothing, and those keep the
    download-and-add path. **Colors of a drawn design change in the studio**: each color in an SVG design is a swatch
    under "The design"; a new color rewrites that fill or stroke (`recolor()`) and saves the design. `V` 8.
  - **Make the file** (Dec 22, 2026; Robert: "push a button and it creates the file we use so that we can start to edit
    it instead of you checking to see if anything's on the shelf"). A piece with no design has one button, in step 1 and
    on the foot bar, for both of them: the vote page's picture is cut out (`cutout()`), drawn up to about 1,400 px and
    traced in the browser (`trace()` in designer.js: up to six flat colors, a shade of the same ink and an ink-and-cloth
    edge folded into their color, cloth in shadow dropped, each color's outline followed and smoothed into curves, one
    path a color), saved as the piece's design (`art.made: "trace"`) and handed over as `<code>-design.svg`. It is a
    start to edit and the page says so on the piece ("Made from the vote page's picture…"), never "Good file". **What it
    can't draw it says plainly** (`TRICKY`: shading or more colors than flat shapes hold, crumbs, too much detail, a cut
    that fails) and asks for a clean redraw instead of saving a bad file. It can't tell when the cut has lost part of a
    design (a garment photographed at a tilt, a bone tee on a bone wall): the person checks it against the picture,
    which sits above it. On the 218-piece catalog of Dec 21: 31 gave no cut, 11 were called tricky, the rest drew;
    the newer sets draw well, the old photo-style archive pieces often don't. "Download the design file" hands over
    any SVG design as it stands. `V` 9.
  - **A clean redraw** (the same ask): "Ask for a clean redraw" on a piece with no design or a traced one (or the
    button asks by itself, with the reason). The piece carries `redraw: { at, by, why }`, the shelf says "Waiting on a
    clean redraw", and a file added by hand or "Take the ask back" ends it. **The redraw check** is a scheduled Claude
    task with a key of its own (`DRAWER` in `lib/studio.js`, only its hash; the key lives in that task): it may list the
    waiting pieces, read the design on one and put an SVG on one, nothing else, and never on an approved piece.
    `tools/offbike/redraw.js` is its hands (`list`, `get <id> <folder outside the repo>`, `put <id> file.svg`): the
    sheets it opens go to a folder outside the repo and never into git. A redrawn file is `art.made: "redraw"`, shapes
    only (lettering as outlines), with a note on the thread marked "Claude"; the piece stays a draft for the two of
    them to check. `/privacy/#studio` says all of it.
  - **For the printer** (Dec 22, 2026; Robert: "we could just put in their information and what they ask for, and then
    it gives them specifically what those printers need … easy … at the end"). Step 5 of an open piece, once it has a
    design and a place (step 6 is the old "One file at a time"): pick a printer, tap "Make their files", get one zip made
    that printer's way with a read-me of the sizes, how many, where to send it and what they asked. A printer is a name,
    the file types (PNG, PDF, SVG), the PNG's dots an inch, mirrored or not, see-through or white, space around the
    design, every size or only the one set, a start for file names, where the files go and a note (`cleanPrinters()`
    in `lib/studio.js`, twelve at most, kept at `doc/printers` so both of them see one list; ops `printers` and
    `setprinters`). Two starting points until they save their own: "Printed transfers" (PNG, 300) and "Cut vinyl" (PDF
    and SVG); what a printer takes is the printer's to say. Space and a white ground are added round the same shapes
    (`frameSvg()`); a PNG too big for the device's canvas steps its dots an inch down (`fitDpi()`: about 16 million
    dots on a phone, 64 on a computer) and the read-me and the page say so. An approved piece's foot button is "Make
    the printer's files". Nothing is sent to a printer by the site. Not built: Illustrator or EPS files, Pantone or CMYK
    conversion, many pieces laid out on one roll. `V` 10.
  - **Tested and fixed** (Dec 22, 2026; Robert: "make a couple agents that goes and use the systems and report any thing
    that was not working", then "I would rather get this cleaned up and super usable"). Two testers walked the vote page
    and the studio at phone size; what they found is fixed and held by "what the testers found on Dec 22 stays fixed" in
    `tools/test/offbike-designer.test.js`. The rules that came out of it: **opening a piece puts the site's saved layout
    on the garment**, never the one this device remembers, unless this device has a change still waiting to send
    (`dirty`, kept in localStorage as `cfc-studio-unsent`); **the foot bar says Saved only when the site has what is on
    screen** ("Not saved. Trying again…" on a failure, another try every few seconds, when the connection returns and
    when the page closes); **an approved piece's controls are off** (`lock()`, `inert`); an empty garment is saved, so
    "Take it off" stays off (`laid()` in `lib/studio.js` is the test for a layout that can be sent or approved); the
    designer moving, recoloring or swapping a sent piece takes it back from Robert and says so, and "Take it back" does
    it on purpose (`unsend`); Robert can add, place and approve a piece on his own; in an open piece a spot moves the
    design (a second copy is "Add a second spot") and the design follows a change of garment (`B.onProd`); a vector
    design's PNG is drawn from the SVG at the size asked; a heavy photo goes in as a JPEG that fits; the cut-out drops
    sleeve-shadow specks at its edges and says when a hem label or second block was left out; the shelf is read again
    every half minute, so the other person's note or change shows without a reload; the browser's Back closes a piece;
    a code the vote page doesn't have is refused; the printers list is read again before one change is saved; Person 1
    stays Person 1 in Results (`first` on a voter's record). "Download the print files" is gone: For the printer is
    the one way to a zip. `V` 11. A second pass of the testers added: Robert approves the version his page read (`at` goes with approve; the site answers "changed" and he looks again), a waiting change is dropped when the piece has moved on since (`dirty` holds the piece's `at`), and the vote page's picture goes back on a piece with no design each time it opens.
  - **Several designs on one piece** (Dec 22, 2026; Robert: "he should … be able to have the ability to pull multiple
    designs into any piece"; asked how: mix any). A piece keeps its main design and up to five more (`more`, `a/<id>.<n>`,
    `MAX_MORE`): "Add another design" (a file) or "bring one in from another piece" (`copyart`, a copy of that piece's
    main design, so later changes there don't follow). Step 1 lists them ("Designs on this piece") with "Place this one"
    and Remove; a placement carries which design it is (`a` in the spec; none is the main one), so each has its own spot
    and size and the printer's files hold all of them. Colors, the checks and Make the file are still the main design's.
  - **Ask Claude to do it** (the same message: "you should have some way to take the notes and apply them after the
    submit"; asked how, he left it to Claude). A button beside "Just leave the note": the note becomes the piece's `ask`
    and the shelf says "Waiting on Claude". The scheduled check (the redraw check, same key) lists it, may put a changed
    design file on the piece (`art`), change its layout (`lay`) and must answer (`done`, a note marked "Claude"); the ask
    is then done. Plain notes between the two of them are never acted on. Never on a piece nobody asked about, never on
    an approved one; a note it can't act on gets an answer saying so and nothing changes. `tools/offbike/redraw.js` has
    `lay` and `done`. `/privacy/#studio` says it. `V` 12.
  - Not built: an alert off the site when a piece moves (the site sends no email), AI or PDF files as art (SVG or a
    picture), more than one designer,
    changing the shapes or the words inside a design (that is a new file).
- Not built: sleeves, socks and bike kit panels, gang sheets for a transfer printer's roll. Each waits for Robert's word.
