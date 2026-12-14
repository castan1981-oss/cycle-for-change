# Cycle for Change — creative specification

**Status: draft, foundation approved.** Creative Ruling 002-A (Dec 13, 2026) approved the foundation for continued
staging development, and Founder Approval 002-C (Robert, the same day) settled four more decisions (§11). The approved
copy is `design/COPY-DECK.md`. The 002-B media package is delivered. Ruling 002-E (§11) takes the failing films off the
staging homepage and starts a read-only inventory of Robert's original media; the Creative Director selects from it and
then makes the master compositions (seven screens at 390, 768 and 1440). Ruling 002-D.1 selects the clean canal film
(`friends-3b`) and sets the permanent film standard (§5). Nothing in this file is live.
Production follows `CLAUDE.md` until Robert approves this file.

| | |
|---|---|
| Directive | Creative Directive 002, Creative Foundation (Dec 13, 2026) |
| Creative lead | Creative Director (ChatGPT, "Cadence") |
| Technical lead | Claude |
| Final authority and production approval | Robert Castan |
| Design source | `design/tokens.json` |
| Component reference | `/try/components/` (noindex; `node scripts/build-components.js`) |
| Enforcement | `node scripts/creative-lock.js` on every pull request (`.github/workflows/creative-lock.yml`) |
| Media rights | `design/MEDIA-REGISTER.md` |
| Approved copy | `design/COPY-DECK.md` |
| Approved by | — |
| Approved on | — |

## 0. What this file is, and what it overrides

Directive 002: "Create one authoritative creative specification that supersedes conflicting aesthetic instructions
once approved by Robert."

Once Robert approves it, this file wins over any **aesthetic** instruction elsewhere: `CLAUDE.md` §3, the Homepage B
exceptions, the Dec 3 "2027 look" notes, older pass notes, agent files, and project docs about look and motion.

It never overrides these. They stay exactly as written in `CLAUDE.md`:

- Safety: 988 and the Trevor Project (1-866-488-7386) on every mental-health page; the resources page rules (§4).
- Privacy: every form, the private tools (`/training/`, `/dashboard/`, `/map/`, the Fruit Loop tally), what they keep.
- Strava: the tally and the ride log only; no Strava data through any AI step or turned into prose (§10).
- The never-list and the voice rules (§4).
- People in pictures: no cars in photos; only Robert recognisable without an OK on record (§10).
- The accessibility floor: WCAG AA, 44px targets, visible focus, labels, reduced motion (§3).
- Integrations, URLs, redirects, analytics, forms and private tools (Directive 002, Automation).

If an approved composition conflicts with one of those, the composition changes, not the rule.

## 1. Concept

**The human side of endurance.** (Directive 002.)

MAAP and ASSOS are benchmarks for quality, not templates to copy.

> _For the Creative Director: the concept statement, what it is and is not, and how it reads on a phone. Robert's own
> words go here only as he gave them._

## 2. Brand continuity (decided by Directive 002)

Kept:

- **The mark.** The lowercase **cycle for** and its pink plate, from `scripts/mark-2027.js` (five cuts and `FILE()`).
  Subject to confirming usage rights (see `design/MEDIA-REGISTER.md`, row `mark`). Logo development is not reopened.
- **Overpass** as the only type family, self-hosted from `cfc-site/fonts/`.
- **After Hours** and the pink **#C2557F**, with its family: `#B1406C`, `#983359`, `#E3ABC0` (values in
  `design/tokens.json`).

Removed from the proposed system (still live on production until an approved build replaces them; the lock tracks
them as known debt so none are added):

- Mint `#9CF09A` (`--spark`) and wine `#5E1A3A` (`--wine`), from the Dec 3 "2027 look".
- Overpass Mono (decorative monospace) and the capital kickers that came with it.
- Tracked capital labels anywhere but buttons.
- Every retired treatment: grain, glitch, filters, the Lane Paint stencil, the wheel, `///`, "10000" as a mark, the
  retired fonts and colors listed in `design/tokens.json` → `retired`.

## 3. Mission constraints (Directive 002, verbatim where it matters)

- 10,000 miles in 2027, all on the bike.
- Donations go directly through each organization's own page.
- "No pledges, voting, payment processing or donor collection through CFC."
- Two confirmed organizations (Los Angeles LGBT Center, San Francisco AIDS Foundation); the third to be determined.
- "Preserve all existing safety requirements, privacy safeguards and Strava restrictions."

## 4. The homepage

Developed from Homepage B. Version A is not restored. About seven screens on a phone:

| # | Screen | Copy today (live, Homepage B) | Proposed copy and status |
|---|---|---|---|
| 1 | A ride can be more than a ride. | "A ride can be more than a ride." / "10,000 miles. Three organizations. One year of showing up." | **Ruled (002-A):** keep "A ride can be more than a ride." The line under it is "10,000 miles. / One year. / All on the bike." No "three organizations" until the third is confirmed. |
| 2 | It changed me. | "Recovery and the bike changed my life." / "I'd like to say I'm cycling for other people. I'm really cycling for myself. I'm cycling because it changed me. That's the story." | **Approved (002-C):** "Recovery and the bike changed my life." stands alone as the personal statement. The rest of the paragraph is out (002-A, 002-C). |
| 3 | 10,000 miles. | "10,000 miles." / "Three organizations. One year of showing up." | **Ruled (002-A):** "10,000 miles. / One year. / All on the bike." No "three organizations". Where the line sits between screens 1 and 3 is the composition's call; it is said once. |
| 4 | The organizations. | "The orgs I ride for." and the two org cards, the third "To be determined". | Live. |
| 5 | Learning to race. | "I'm new to racing. In 2027 I line up anyway: …" | **Approved (002-C):** "Learning to race." is the heading. The sentence under it is still drafted, not his words: pending. |
| 6 | The best part is who rides beside you. | "Part of the 10,000 miles. Come ride one." | Live. |
| 7 | Closing brand statement | The mark with "change" on the plate. | **Approved (002-C):** "Watch it happen." is the shared closing statement, here and on every inner page's closing block. |

The full copy deck, line by line with its source, is in the Creative Director package (`copy/homepage-copy.md`).

Fixed by Directive 002 and Ruling 002-A:

- The rail-yard take stays the hero baseline (`hero-phone-8` / `hero-wide-9`).
- Fewer autoplay films. Homepage B plays five today in production (the hero and four in the story: `home-b-alone`,
  `-road`, `-group`, `-friends`). On staging it plays three: Ruling 002-E took `home-b-group-1` and `home-b-friends-1`
  off the next composition because they fail 002-D. > _For the Creative Director: which stay, which become stills._
- The Creative Director selects the homepage's media; Claude does not (002-E).
- No invented autobiography. A screen without Robert's words waits for them. Replacement autobiographical copy needs
  Robert's approval (002-A).
- "Three organizations" is not said until the third is confirmed (002-A). The creative lock counts the phrase.

> _For the Creative Director: one master composition per screen at 390, 768 and 1440 wide._

## 5. Photography and film

Directive 002: authentic documentary photography and film. Natural color. Clear images. Real effort, real
environments. "No artificial grain, filters, glitch, exaggerated grading or fabricated documentation of Robert's rides."

Every picture or film used is in `design/MEDIA-REGISTER.md` with its rights, people and restrictions first.

Ruled (002-A):
- `oct12-gravel-2` is excluded from documentary photography (edited documentation). It is listed in
  `design/tokens.json` → `excluded_media`, and the lock fails a page that references it.
- Underground, Teal & Gold and Group Film are archived creative templates. They are kept, and their grades are never
  applied to new photography or footage by default (`design/tokens.json` → `archived_templates`).

Ruled (002-D): website background and editorial films stay clean. No embedded headlines, social captions,
decorative type, logos or watermarks, animated graphic overlays, or artificial filters and effects. Accessibility
captions and playback controls stay. A failing film is replaced from its camera original, keeping its natural color,
framing and movement (`tools/clean-film.py`), never by AI removal, a blur or a crop around the words; if the original
isn't found, Robert is asked for it and the film waits. The audit is `design/FILM-AUDIT.md`; the failing films are in
`design/tokens.json` → `film_standard`, and the lock fails a page that adds one.

Ruled (002-E): a failing film is not in the next staging composition (production keeps what it has until Robert says).
The two drawn films (`how-we-ride-3`, `fruit-loop-how-we-roll-2`) are illustrative: a creative review category of their
own (`design/tokens.json` → `film_graphic`), neither documentary footage nor failing. Where a failing film's shot is a
split screen, both of its pictures are prepared as full-frame candidates from their originals
(`tools/clean-film.py candidates`) and the Creative Director picks. Robert's own library is read through the read-only
intake (`design/INTAKE.md`, `tools/media-intake.py`): nothing on his Mac is changed, and the inventory stays out of git.
Nothing is generated, his appearance is never altered, and missing footage is never reconstructed.

**The film standard (Ruling 002-D.1, permanent).** CFC films should feel like being there, not like an ad: underground
cycling culture, real people, real movement, natural light, editorial restraint. Typography belongs to the website
composition, not inside the footage.
- Camera originals take precedence over social media exports.
- Natural HDR-to-SDR conversion is allowed. Skin tones, clothing colors and the light of the place stay as they were.
- No AI enhancement and no generated replacement footage.
- No stabilization, reframing or "cinematic" treatment that isn't needed. The cut keeps its framing, timing, speed and
  hard cuts; nothing is added (type, overlays, grading, transitions).
- Delivered light enough for the web without visibly degrading the footage.
- A poster frame is chosen to stand alone as an editorial photograph.
How a film is recovered and encoded to this standard: `design/FILM-RECOVERY.md`.

> _For the Creative Director: crop and framing rules, captions (Homepage B has none by Robert's direction; the rest of
> the site captions place · month), how a film sits on a screen, what a still looks like on a phone._

## 6. Type, color, space and motion

Values: `design/tokens.json`. The lock reads them.

> _For the Creative Director: how the scale is used on each screen, where the pink appears (Homepage B uses pink
> buttons and one pink room; the rest of the site keeps the pink to the plate), which grounds alternate._

## 7. Components

Today's components, as they render, are on `/try/components/`. That page is a reference, not a proposal.

> _For the Creative Director: which components the compositions use, and any change to them. Each change lands as a
> token or a rule here before it is built._

## 8. Open decisions for Robert

Not resolved here. Each needs Robert's word (or the Creative Director's composition, then Robert's word):

1. The mark's usage rights: traced from the ASSOS CORE kit proof; who drew the lettering and on what terms. (002-A keeps
   the mark subject to this.)
2. ~~"Three organizations" in screens 1 and 3.~~ Ruled 002-A: not announced until the third is confirmed.
3. The "Learning to race." sentence: his rewrite, or his OK as drafted.
4. Captions: none on Homepage B, place · month everywhere else.
5. The pink: buttons and one room on Homepage B; the plate only everywhere else.
6. Homepage B's own header and footer vs the site's chrome.
7. When the Dec 3 mint, wine and Overpass Mono come off the live site (one build, after approval). 002-A removed them from
   the proposed system; the live build waits for the compositions and Robert.
8. ~~`/try/2027-look/` (the Dec 3 preview with a grained photo).~~ Ruled 002-A: held with the other unresolved previews.
9. ~~Open draft PR #283.~~ Ruled 002-A: held.
10. ~~The closing block's "I'd like to say I ride for everyone else. I ride because it changed me."~~ **Approved 002-C:**
    the shared closing statement is "Watch it happen." The old line stays live in `pledge()` (`scripts/chrome.js`, about
    2,500 pages) until the approved build changes it once, at the source.
11. `/nov7/` (kept because the link is on social) carries a sign that reads cycle for + "me" ("Cycle for me. Ride with
    me in Phoenix."). Keep or retire.

## 9. How work moves

1. The Creative Director sends master compositions.
2. Robert approves them.
3. Claude builds them on a branch off `creative/staging`. The lock must pass. No independent redesign.
4. Robert checks the preview on his phone. Robert merges. Nothing merges itself while creative work is open: the Build
   loop's self-merge is paused (Founder Approval 002-C, applied Dec 13, 2026). It still researches, builds and opens
   pull requests, and writes in each one whether it would have merged.

## 10. Changes to this file

- 2026-12-13 — Creative Ruling 002-D.1 recorded (status, §5, §11): `friends-3b` selected, `friends-3a` archived, the
  permanent film standard, the 540×960 copy prepared, `design/FILM-RECOVERY.md`.
- 2026-12-13 — Creative Ruling 002-E recorded (status, §4, §5, §11): failing films off the staging homepage, the
  illustrative category, split-screen candidates in `tools/clean-film.py`, the read-only intake (`design/INTAKE.md`,
  `tools/media-intake.py`).
- 2026-12-13 — Creative Ruling 002-D recorded (§5, §11); the film audit, the `film` lock rule and `tools/clean-film.py`.

- 2026-12-13 — Creative Ruling 002-B recorded (§11); the media register gains the 002-B fields.
- 2026-12-13 — Founder Approval 002-C recorded (§11); §4, §8, §9 updated; `design/COPY-DECK.md` added.
- 2026-12-13 — Creative Ruling 002-A recorded (§11); §4, §5 and §8 updated to it.
- 2026-12-13 — Scaffold from Directive 002 (Claude): status, precedence, continuity, mission, the seven screens with
  today's copy and its status, open decisions. Creative sections left for the Creative Director.

## 11. Rulings

### Creative Ruling 002-A: Foundation Approval (Dec 13, 2026)

From the Creative Director, passed on by Robert. In force for the proposed system; nothing here is live.

- The technical foundation in PR #287 is approved for continued staging development: the design tokens, this
  specification, the component reference, the media register and the creative lock stay.
- Pausing automatic Tier A production merges during the redesign is recommended. **Robert must authorize the
  scheduled-task change.** Research, verification and content preparation continue.
- Mint, wine, decorative monospace and unnecessary capital labels are removed from the proposed creative system.
- The lowercase mark, the pink plate and Overpass stay, subject to resolving the mark's usage rights.
- PR #283 and the other unresolved creative previews are held.
- `oct12-gravel-2` is excluded from documentary photography.
- Underground, Teal & Gold and Group Film are preserved as archived creative templates. Their grades are not applied
  automatically to new photography or footage.
- The `crew` photo restriction is corrected to the documented clearance, within its scope (that photo and its copies).
- Proposed homepage copy: "10,000 miles. / One year. / All on the bike." "A ride can be more than a ride." stays.
- "Three organizations" is not announced until the third is confirmed.
- The contested "I ride for myself" language comes out of proposed brand copy. Robert's unedited journal is preserved.
  Replacement autobiographical copy needs Robert's approval.
- Do not merge or deploy. Next: visual production and creative review of the supplied media package.

### Creative Ruling 002-B (Dec 13, 2026): the media production package

Issued by Cadence (Creative Director) as a replacement text for the original 002-B, which never reached the technical
lead; received the afternoon of Dec 13. The four decisions it had put to Robert are approved in 002-C below.

- **Intention:** the human side of endurance. A documentary cycling identity with editorial restraint, built on Robert's
  own photography, films and experiences. MAAP, ASSOS and SYN are quality references, not brands to imitate. Not a
  synthetic cycling campaign.
- **The package** (`CFC-002B-MEDIA-PACKAGE.zip`): index and status; photography by subject with a numbered contact sheet;
  film with metadata and frame contact sheets; brand assets; homepage media mapping against the seven screens; staging
  references at 390, 768 and 1440; rights and restrictions (this register, with six fields added to every row); and
  `ORIGINALS-NEEDED.md`.
- **Originals:** website copies are fine for review and selection. Full-resolution camera originals (HEIC, JPEG, RAW;
  MOV or MP4 at native resolution and frame rate) are required for a selected asset when the website copy is too small,
  a crop would hurt it, an edit has altered it, a hero film needs a new crop, or it goes to high-resolution social or
  print. No upscaling. No screenshots in place of originals. Robert is never asked to export his whole library.
- **Photography integrity (non-negotiable):** never regenerate his face or body; never reconstruct his kit, tattoos or
  equipment; never fabricate documentary ride photography; no generative fill; no artificial grain, glitch, filters or
  exaggerated grading; natural light and real places; cropping and composition, not effects. Underground, Teal & Gold
  and Group Film stay archived.
- **Next:** the Creative Director makes the master compositions for all seven screens at 390, 768 and 1440. Claude builds
  approved compositions and does not reinterpret the direction. No production change, deployment or automatic merge.

### Founder Approval 002-C (Dec 13, 2026)

Authority: Robert Castan. Issued through Cadence, Creative Director. Robert approved all four outstanding decisions
presented in Creative Ruling 002-B.

1. **Automatic production merges are paused** during the creative transformation. Research, verification and content
   preparation continue. *Applied Dec 13, 2026, 1:39 pm Phoenix:* the "Cycle for Change build batch" scheduled task
   opens its pull request and never merges or pushes to main, until Robert ends the pause.
2. **"Watch it happen."** is the shared closing statement. Original journals, field notes and ride write-ups are
   preserved as written.
3. **"Recovery and the bike changed my life."** is the standalone personal statement for homepage screen 2.
4. **"Learning to race."** is the heading for homepage screen 5. Additional autobiographical copy remains pending.

Also from 002-C: keep every existing safety, privacy, accessibility and media-rights restriction; don't reopen settled
creative decisions; don't merge or deploy; PR #287 stays in staging. Next: the 002-B media package, then the Creative
Director's master compositions (seven screens at three widths) from authentic, approved media. No further creative
exploration is requested from Claude.

### Creative Ruling 002-D (Dec 13, 2026): clean film presentation

From the Creative Director, through Robert.

- The canal-side cycling video is rejected in its current form: it has words in the picture. Find its original,
  text-free version and replace the edited one with it, keeping natural color, framing and movement. If the original
  isn't available, flag it for Robert to get from his Mac. Never use AI to remove the words, blur them or crop around
  them.
- Audit every website film for embedded headlines, social captions, decorative typography, logos and watermarks,
  animated graphic overlays, and artificial filters and effects. Background and editorial films stay clean. Keep the
  accessibility captions and playback controls that are needed. Keep the other clean films as they are.
- A media correction, not a redesign. Built on staging for creative approval; production stays frozen (002-C).

*Done on staging, Dec 13:* the canal film is `home-b-friends-1` (homepage) and the same cut as `friends-2` (`/nov7/`).
Its clean clips weren't in the repo, Descript or Drive, and the Mac was offline: flagged for Robert
(`design/ORIGINALS-NEEDED.md`, item A), and the film stays unchanged until they arrive. The audit
(`design/FILM-AUDIT.md`) also fails `shop-ride-7`, `tsr-1`, `home-b-group-1` and `group-ride-1`, leaves
`home-b-alone-1` to confirm and the two drawn films to the Creative Director, and finds the rest clean. The rule is in
the lock; `tools/clean-film.py` rebuilds a film from its clips once they come.

*Later the same evening:* the canal film's clips were in Robert's Photos library. All ten shots are rebuilt from them
(`friends-3a` / `friends-3b`: same shots, framing, timing and real speed, no words, no grade; shot 4's split screen is
two full-frame candidates). `/nov7/` on staging plays `friends-3b` until the Creative Director picks; production is
unchanged.

### Creative Ruling 002-E (Dec 13, 2026): original media and master composition preparation

From the Creative Director, through Robert. Production stays frozen; Robert keeps final production authority.

- Record this ruling. Keep every approved token, line of copy and exclusion.
- Take the failing films off the next staging composition. Don't change production.
- Keep the illustrative films in a creative review category of their own.
- Prepare both original shots of the canal film's split screen as candidates, when the clips are available.
- Set up a read-only intake for Robert's Mac. Inventory the original photography and films without changing, deleting
  or reorganizing his library. Numbered contact sheets with file names, dates, dimensions and where the original is.
  Separate documentary photography, cycling films, personal history, community, racing and environmental imagery.
  Flag duplicates, edited exports and unresolved usage rights.
- Don't select final homepage media: the Creative Director selects. Don't generate replacement imagery, alter Robert's
  appearance or reconstruct missing footage. Don't start another homepage redesign. The Creative Director makes the
  seven master compositions at 390, 768 and 1440 after reviewing the media.

*Done on staging, Dec 13:* `home-b-group-1` and `home-b-friends-1` are off the staging homepage (`tools/home-b/page.html`,
rebuilt; the strip ends on the bike and the riders row at all three widths), and the lock's baseline went down by
their four references. `film_graphic` is the illustrative category. `tools/clean-film.py match` now keeps both halves of
a split screen, and `candidates` writes one plan per half, each a full frame of its own original; the self-test covers
it. The intake is `design/INTAKE.md` and `tools/media-intake.py` (tested). The inventory itself is delivered to Robert
privately, never committed: it describes his home, family and other people.

### Creative Ruling 002-D.1 (Dec 13, 2026): canal film recovery

From the Creative Director, through Robert. Conditional creative approval, staging only.

- CFC films should feel like being there, not like an ad: underground cycling culture, real people, real movement,
  natural light, editorial restraint.
- `friends-3b` is the canonical candidate. Keep shot 4 (the rider alongside). Archive `friends-3a` as an alternate and
  don't publish it. Keep the original framing, timing and speed, the natural camera colors and the hard cuts. No
  typography, graphic overlays, artificial grading or added transitions.
- The film standard, permanent (§5): camera originals over social exports; natural HDR-to-SDR conversion allowed;
  authentic skin tones, clothing colors and light; no AI enhancement or generated footage; no unnecessary stabilization,
  reframing or cinematic treatment; efficient web delivery without visible loss; posters that work as editorial
  photographs. Typography belongs to the website composition, not inside the footage.
- Keep `friends-3b` on staging `/nov7/`. Prepare the 540×960 copy for a future approved placement. Don't put the film
  back on the homepage. Record the selection here and in the media register. Keep the recovery plan and the encoding
  workflow reproducible. Recover the originals for items B to E the same way, with no new creative treatment.
- Before publication: Robert confirms permissions for riders who can be recognized and for footage someone else filmed.
  Final visual approval needs Cadence to review the rendered film itself: its loop, color, pacing and poster.
- Production stays frozen. No merge, no production deploy, no unrelated changes. Robert keeps final publishing
  authority.

*Done on staging, Dec 13:* `friends-3b` is unchanged as rendered and plays on `/nov7/` with a new poster, `friends-3b-2`
(shot 3 from the camera original: two riders from behind past the palms in the sunrise light; no face, no vehicle).
`friends-3a` is gone from the repo and the site, archived on Robert's Mac, and named in `excluded_media` so the lock
fails a page that brings it back. `home-b-friends-2` is the 540×960 copy, on no page. The method is written down in
`design/FILM-RECOVERY.md`, with `tools/film-find.py` (finds a film's clips in his Photos library, read only; tested) and
`tools/clean-film.py` (rebuilds and encodes; tested). B to E are being searched the same way
(`design/ORIGINALS-NEEDED.md`); their iCloud-only clips are queued for **Fetch from iCloud** on his Mac.
