# Media rights and release register

Creative Directive 002 (Dec 13, 2026): "Establish a media rights and release register." Every picture, film, mark and
typeface the site uses or keeps, with who is in it, who owns it, what release covers it and what may not be done with it.
The full table, one row per file, is `design/media-register.csv`. Read from the repo at the Directive 002 staging
branch on Dec 13, 2026; page counts are pages that reference the file that day.

**Before any picture or film goes into an approved composition, its row must say who owns it and that everyone
recognisable in it has said yes.** A blank or "not on record" is a question for Robert, not a yes.

## Counts

- Photo sources (`cfc-site/photos/`): 48. Live on at least one page: 31.
- Films (`cfc-site/film/*.mp4`): 19. Live: 13.
- Other rows (mark, fonts, logos, sets, people's clips): 9.

## Rights questions (for Robert; 5 and 6 settled by Ruling 002-A)

1. **The mark.** Traced from the ASSOS CORE kit proof (Nov 4, 2026). Who drew the lettering, and on what terms
   Cycle for Change uses it, is not on record. Directive 002 keeps the mark "subject to confirming usage rights".
2. **Who took the photos of Robert** that aren't selfies (`portrait`, `robert-boise`, `robert-camelback`,
   `robert-desert`, `robert-peace`, `crew`). The photographer holds the copyright unless they've handed it over.
3. **The finish-line photo** (`finish-line`, live on Homepage B as `finish-1`) looks like an event photographer's
   picture, with a second rider and a crowd recognisable. No license or OK is on record.
4. **Other riders' faces in films**: `friends-2` (`/nov7/`), `group-ride-1` (a field note), `home-b-friends-1`
   and `home-b-group-1` (Homepage B), `shop-ride-7` (Robert's call, Oct 9). No OKs are on record beyond his call.
5. ~~The second rider in `crew`.~~ **Settled by Ruling 002-A:** cleared by Robert on Oct 26, 2026; `CLAUDE.md` §10
   now says so. The OK covers this photo only (`crew`, `crew-2x`, Homepage B's `crew-1`).
6. ~~`oct12-gravel-2`.~~ **Settled by Ruling 002-A:** excluded from documentary photography (edited documentation).
   The creative lock fails a page that references it.

## Restricted or flagged

| id | kind | status | people | rights | restriction |
|---|---|---|---|---|---|
| `card-pv-duo` | photo | unused | Robert (shadow) | Robert (selfie or his own camera) | Old card file, replaced by registry crops |
| `card-south-duo` | photo | unused | None | Robert (selfie or his own camera) | Old card file, replaced by registry crops |
| `crew-2x` | photo | unused | Robert and a second rider, both recognisable | Someone else took it; photographer not on record | Cleared for this photo only (crew, crew-2x, Homepage B crew-1). Not an OK for other pictures of that rider or anyone else |
| `crew-haus` | photo | unused | Robert | Robert (selfie or his own camera) | Shop jersey: a credit at most, never a partner (§5) |
| `crew` | photo | live (Homepage B as crew-1) | Robert and a second rider, both recognisable | Someone else took it; photographer not on record | Cleared for this photo only (crew, crew-2x, Homepage B crew-1). Not an OK for other pictures of that rider or anyone else |
| `finish-line-2x` | photo | unused | Robert, a second rider and a crowd, recognisable | Event photo; photographer and license not on record | Off the rest of the site (§10). Third-party photographer likely: confirm license before any new use |
| `finish-line` | photo | live (Homepage B as finish-1, on Robert's word) | Robert, a second rider and a crowd, recognisable | Event photo; photographer and license not on record | Off the rest of the site (§10). Third-party photographer likely: confirm license before any new use |
| `mural-2x` | photo | unused | None | Robert's library; photographer not recorded | Mural artwork in frame: credit or crop if it becomes the subject |
| `mural` | photo | unused | None | Robert's library; photographer not recorded | Mural artwork in frame: credit or crop if it becomes the subject |
| `portrait` | photo | unused | Robert | Someone else took it; photographer not on record |  |
| `pv-camelback-road` | photo | unused | None | Robert's library; photographer not recorded | Off the site (§10): may show a parked car |
| `robert-boise` | photo | live | Robert | Someone else took it; photographer not on record |  |
| `robert-camelback` | photo | live | Robert | Someone else took it; photographer not on record |  |
| `robert-desert` | photo | unused | Robert | Someone else took it; photographer not on record |  |
| `robert-peace` | photo | live (also the weekly carousel print) | Robert | Someone else took it; photographer not on record | Reads as no jersey at a glance on a phone: the Creative Director's call |
| `south-mountain` | photo | live as the south-mountain-view crop only | A rider front on, maybe not Robert | Robert's library; photographer not recorded | Whole frame off the site (§10) |
| `friends-2` | film | live (/nov7/) | Other riders' faces | Robert (selfie or his own camera) | Faces need OKs or a recut before any new use |
| `fruit-loop-how-we-roll-2` | film | live (/fruitloop/, its ride page) | Drawn figures only | Made in code for CFC | Fruit Loop look only |
| `group-ride-1` | film | live (/field-notes/phoenix-group-ride/) | Other riders recognisable | Robert (selfie or his own camera) | Faces need OKs |
| `hero-phone-12` | film | unused (retired Dec 8) | Robert | Robert (selfie or his own camera) | Retired treatments baked in: never reuse (Directive 002) |
| `hero-phone-8` | film | live (homepage hero, phones) | Robert only | Robert (selfie or his own camera) | Hero baseline (Directive 002) |
| `hero-wide-9` | film | live (homepage hero, landscape) | Robert only | Robert (selfie or his own camera) | Hero baseline (Directive 002) |
| `home-b-friends-1` | film | live (Homepage B) | Other riders | Robert (selfie or his own camera) | Same footage family as friends-2: confirm OKs |
| `home-b-group-1` | film | live (Homepage B) | Other riders | Robert (selfie or his own camera) | Confirm faces are from behind or cleared |
| `road-film-2` | film | unused | Robert; riders ahead | Robert (selfie or his own camera) | Never on a page again without a recut |
| `shop-ride-7` | film | live (Friday Shop Ride page) | Other riders | Robert (selfie or his own camera) | Baked-in type: a recut would need his raw clips |
| `today-oct12-1` | film | unused (Homepage A #today) | Robert | Robert (selfie or his own camera) | Mural artwork in frame |
| `mark` | mark | live (every page) |  | NOT CONFIRMED: who drew the lettering (the hired designer, or the kit maker's art team) and what license Cycle for Change holds | Confirm usage rights before the creative spec is approved (Directive 002) |
| `overpass` | font | live |  | SIL Open Font License 1.1 | Self-hosted only |
| `overpass-mono` | font | live |  | SIL Open Font License 1.1 | Removed by Directive 002 from the proposed system |
| `fruit-loop-logo` | logo | live (/fruitloop/) |  | Robert's own drawing | Used exactly as given; Fruit Loop only |
| `walter-turncoat` | font | kit only, not on pages |  | Apache License 2.0 | Fruit Loop only |
| `haus-builds` | photo set | live (Friday Shop Ride page) |  | Bicycle Haüs | That page only; the Crux photo had Instagram text painted out (crux-ltd-2) |
| `oct12-gravel-2` | photo | excluded (Ruling 002-A); not live |  | Robert (selfie or his own camera) | EXCLUDED from documentary photography (Ruling 002-A): edited documentation. Listed in design/tokens.json excluded_media; the creative lock fails a page that uses it |
| `homepage-b-stills` | photo set | live (Homepage B) | See the source rows | See the source rows | finish-1 and crew-1 carry the source rows' notes |
| `cyclefor-clips` | video (people's own) | none on the site yet | The senders | The senders | 18+ only; 7-day take-back |

## Clear to brief from (no one else recognisable, no car, Robert's own camera or library)

`bike-detail-2x`, `bike-detail`, `bike-wall`, `boise-river-path`, `camelback-sunrise`, `canal-sunrise`, `empty-road`, `encinitas-beach`, `flagstaff-dusk`, `gravel-pines`, `gravel-road`, `haus-road`, `hills-road`, `hood-from-air`, `phx-canal`, `phx-skyline`, `pv-cloud-road`, `pv-dusk`, `pv-golden-climb`, `pv-morning-road`, `pv-shadow`, `pv-sunrise-bars`, `ride-lavender`, `riders-camelback`, `robert-selfie-camelback`, `sawtooth-calm`, `sawtooth-lake`, `sawtooth-road`, `seattle-path`, `sedona-road`, `stanley-dock`, `vest-ride`.

Ownership for these is "Robert's library" from where they came (his phone and the stockpile on his Mac); the
person who pressed the shutter is not recorded for each. A selfie or over-the-bars shot is his own.

## The rules every row is held to

- No cars in photos; ride video may show a car in the background (`CLAUDE.md` §10). The homepage hero stays car-free.
- Only Robert recognisable, unless the person has said yes; for clips people send, a cleared `/cyclefor/` OK.
- Natural color. No grain, filters, glitch or heavy grading, and nothing fabricated (Directive 002).
- Social cuts and raw clips stay out of git.

## Keeping it current

A new picture or film gets its row in `design/media-register.csv` in the same pull request that adds it. A changed
release or a new OK updates the row the day it's given, with the date.
