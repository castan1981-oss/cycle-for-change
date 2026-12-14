# Film audit: Creative Ruling 002-D, clean film presentation

Cycle for Change · Dec 13, 2026 · staging (`creative/staging`). Production is frozen (Founder Approval 002-C): nothing
here is live.

**The ruling** (from the Creative Director, through Robert): the canal-side cycling video is rejected in its current
form because it has words in the picture. Replace it with its clean, text-free original, keeping its natural color,
framing and movement. If the original isn't available, flag it for Robert to get from his Mac. Never use AI to remove
the words, blur them or crop around them. Then audit every website film for embedded headlines, social captions,
decorative type, logos and watermarks, animated graphic overlays, and artificial filters and effects. Background and
editorial films stay clean; accessibility captions and playback controls stay; the clean films stay as they are. A
media correction, not a redesign.

## How it was checked

Every film in `cfc-site/film/` (19), against every page that uses it. Each was looked at frame by frame (contact
sheets at 2.5 to 6 frames a second, every shot of the canal film on its own), its poster too. A scan for anything
that stays still while the footage moves (a watermark or a corner logo does) found none in any film. Black level and
color were measured to back up what the eye saw. The sheets are `design/film-audit/live-films.jpg` (every film on a
page) and `design/film-audit/canal-film-shots.jpg` (the canal film, shot by shot).

## The canal film: rejected, waiting on the original

It is one 15-second cut on two pages:

| File | Where | Size |
|---|---|---|
| `home-b-friends-1` | The homepage (version B), "The ride": the tall film beside the group ride | 540×960 |
| `friends-2` | `/nov7/` ("Ride with me in Phoenix"), under "Most mornings, I don't ride alone." | 720×1280 |

What fails: a social caption burned into every shot ("Most mornings, I don't ride alone." / "I ride with my
friends." / "Queer. Not queer. Fast. Slow." / "Nobody has to shrink to fit in." / "Somebody always waits at the
top."), and one shot is a split screen. It is the web cut of the Instagram reel made for the one·n·ten push in early
October (PR #134, Oct 8, 2026); the words were part of that reel. No text-free version was ever in the repo.

The cut, shot by shot (the canal is shot 2):

| Shot | Time | What's in it | Words on it |
|---|---|---|---|
| 1 | 0.0–1.6 s | Riders ahead on a road at sunrise, long shadows | Most mornings, / I don't ride alone. |
| 2 | 1.6–3.0 s | **The canal at sunrise**: a rider in a bright jersey coming along the canal path | Most mornings, / I don't ride alone. |
| 3 | 3.0–4.5 s | Two riders past palms, a dog walker on the path | I ride with / my friends. |
| 4 | 4.5–5.7 s | Split screen: the group at the stone wall (top), a rider alongside (bottom) | I ride with / my friends. |
| 5 | 5.7–6.4 s | A rider in an orange jersey talking to the camera | Queer. Not queer. / Fast. Slow. |
| 6 | 6.4–7.8 s | A rider alongside, a park behind | Queer. Not queer. / Fast. Slow. |
| 7 | 7.8–9.4 s | A rider by a chain-link fence | Nobody has to / shrink to fit in. |
| 8 | 9.4–11.6 s | Riders from behind on a road, palms | Nobody has to / shrink to fit in. |
| 9 | 11.6–13.4 s | A rider coming up through desert green | Somebody always / waits at the top. |
| 10 | 13.4–14.9 s | A rider alongside at sunset | Somebody always / waits at the top. |
| 11 | 14.9–15.0 s | Two black frames | — |

**Where the originals were looked for (Dec 13):** the repo and its history (both films came in with the words; the
first cut, `nov7-friends-1`, PR #134, had them too), Descript (no clip from this ride), Google Drive (no video since
June), then Robert's Mac. His two reels of the same cut saved to Photos on Oct 8 (`C4ONT-words-on-screen-no-voice`,
`C4ONT-voiceover-a-touch-deeper`) carry words too, so neither is the clean version. The camera clips themselves are in
his Photos library: every video from June 1 to Oct 8 (1,239) was compared with the cut's shots by its Photos preview
frames, and each likely clip then checked frame by frame against the published film.

**Found on his Mac: seven of the ten shots, from the iPhone's own files.** Each is the whole camera frame (the cut
didn't crop), at real speed, checked frame by frame (a match of 0.97 to 0.999 on every frame, the words left out):

| Shot | Camera original | Date | From |
|---|---|---|---|
| 1 | IMG_9045 | Sep 19, 2026 | 0.20 s |
| 2, **the canal** | IMG_9029 | Sep 19, 2026 | 2.80 s |
| 3 | IMG_8327 | Sep 12, 2026 | 4.60 s |
| 6 | IMG_8327 | Sep 12, 2026 | 0.90 s |
| 7 | IMG_9046 | Sep 19, 2026 | 7.00 s |
| 9 | IMG_7282 | Aug 29, 2026 | 5.47 s |
| 10 | IMG_8327 | Sep 12, 2026 | 8.01 s |

![The published frame beside the same frame from the camera original](film-audit/canal-film-originals.jpg)

**Still to come, all iCloud-only (the Mac went to sleep before they downloaded):**

- Shot 5, the rider in the orange jersey: IMG_9028 (Sep 19, 13:31, 33 s).
- Shot 8, riders from behind: IMG_9555 (Sep 26, 13:44).
- Shot 4, the split screen. Its top picture, the group at the stone wall, is IMG_3179 (Sep 26, 16:04), a clip that
  came to him by Messages, so someone else filmed it; its bottom picture, a rider alongside, is IMG_8327 (Sep 12, here
  already). Under Ruling 002-E each becomes a full-frame candidate from its own original, and the Creative Director
  picks one or neither.

The download is queued: their Photos IDs are in the stockpile's `_tools/icloud_ids.txt`, and `Fetch from iCloud` in
the same folder pulls them into `_incoming/`. The plan with every shot found so far is `design/film-audit/friends-plan.json`.

**On staging until then:** `home-b-friends-1` is off the staging homepage (Ruling 002-E) and `friends-2` stays on
`/nov7/` as it is. Nothing was blurred, covered, cropped or regenerated. The creative lock counts both, so no page can
add them. A cut with seven clean shots and three captioned ones would still fail the ruling, so nothing is swapped
piecemeal.

**When the last three arrive** (`tools/clean-film.py`, tested on a captioned cut built from repo footage):

1. `python3 tools/clean-film.py match --film cfc-site/film/friends-2.mp4 --originals <the clips> --plan friends.json`
   finds each shot (which clip, which second, what speed, which part of the frame) from the picture itself, with the
   words ignored, and writes a sheet of the published frame beside the clean one. Shots 5 and 8 go into the plan;
   `candidates --shot 4` writes the two plans for the split screen, rendered side by side for the Creative Director.
2. `render` plays every shot again from its original, same frame, same timing, real speed, no grade, and writes
   `home-b-friends-2` (540×960, mp4, jpg, webp, `--like cfc-site/film/home-b-friends-1.mp4`) and `friends-3`
   (720×1280, mp4, webm, jpg), posters from the same moment as before. The iPhone's HDR is brought to standard range
   with its colors moved to the web's first and only the brightest highlights rolled off: no saturation or contrast
   push. Each file weighs what the one it replaces weighed (two-pass, the old film's bitrate), since camera footage
   left to a quality setting came out five times heavier. A trial of the seven found shots looks right at full size.
3. The pages point at the new numbers (`friends-3` on `/nov7/`; `home-b-friends-2` goes back on the homepage only if
   the composition asks for it). Their `aria-label`s change to describe the footage, since the words are no
   longer on screen. The lock count for the old files drops (`node scripts/creative-lock.js --update`).

Separate from this ruling and unchanged by it: shots 2–10 show other riders' faces, and no OKs are on record
(`design/MEDIA-REGISTER.md`, question 4). A clean cut doesn't settle that.

## Every film on a page

| Film | Where | Verdict | What |
|---|---|---|---|
| `hero-phone-8` | Homepage hero, phones | Clean | The rail-yard take, uncut, no grade |
| `hero-wide-9` | Homepage hero, landscape | Clean | Two panels of his own footage side by side, hard cuts, no type or grade |
| `home-b-alone-1` | Homepage, "The ride" (top band) | **To confirm** | Looks faded: its darkest tones sit at mid-gray in every frame (1st percentile 108 of 255; his other daylight films sit at 20–45). A fade filter or a flat camera profile; only the original tells which. Already required as original 4. |
| `home-b-road-1` | Homepage, "The ride" | Clean | His shots at real speed and color |
| `home-b-group-1` | Homepage, "The ride" | **Fails: filter** | The passing-rider shot carries a heavy vignette and a warm cast; the selfie's blacks are crushed and its color pushed (the most saturated footage on the site); the group photo at the wall is a still held for 3 s |
| `home-b-friends-1` | Homepage, "The ride" | **Rejected (002-D)** | The canal film, above |
| `friends-2` | `/nov7/` | **Fails: captions** | The same cut, above |
| `shop-ride-7` | Friday Shop Ride page | **Fails: type, overlays, filter** | Robert's CapCut cut: "WEEKEND / Loading" title, sliding bar and strip transitions, black-and-white sections, a flat orange end frame |
| `tsr-1` | TSR ride page | **Fails: effect** | The first 1.6 s are a teal duotone with flash cuts and one halftone frame; the rest is clean. Its poster (`tsr-1b`) is clean |
| `group-ride-1` | `/field-notes/phoenix-group-ride/` (noindex) | **Fails: filter** | The same footage and look as `home-b-group-1` |
| `about-bike-3` | `/about/` (noindex) | Clean | Cut from the clean part of the TSR footage |
| `how-we-ride-3` | 1,306 ride pages, `/rides/about/` | **Illustrative (002-E)** | An explainer drawn in code; the words are the film, not something laid over footage. Its own review category; left as is |
| `fruit-loop-how-we-roll-2` | `/fruitloop/`, its ride page | **Illustrative (002-E)** | The same, in the Fruit Loop's chalk look |

No film carries a logo or watermark laid over it (the CapCut and editor marks were cropped or filled before they went
up; a brand on a jersey or a cap is the real world, not an overlay). None has speech, so none has an accessibility
captions track to keep. Every playback control stays: the homepage's Pause, `/nov7/`'s play button, the ride pages'
tap to play.

**Not on any page** (no change; listed so none comes back by accident): `hero-phone-12` (grain, glitch, type and a
ring overlay, retired Dec 8), `road-film-2` (not car-free), `home-film` (the same faded look as `home-b-alone-1`),
`home-b-hero-1`, `road-film-3`, `today-oct12-1` (all three clean; the last two are version A's, not live).

## The rule, kept

`design/tokens.json` → `film_standard` lists the films that fail; `film_graphic` lists the drawn ones. The creative lock
(`scripts/creative-lock.js`, rule `film`) counts every page reference to a failing film, its encodes and its poster.
Today's references are its baseline: a page can lose one, never gain one. A clean replacement takes the next file
number, so it never counts. Tests: `tools/test/creative-lock.test.js`, `tools/test/clean-film.test.js`.

## Ruling 002-E (Dec 13, 2026)

- **Off the next staging composition:** `home-b-friends-1` and `home-b-group-1` are gone from the staging homepage
  (`tools/home-b/page.html`, rebuilt). Production is unchanged; so are the pages outside the homepage compositions
  (`friends-2` on `/nov7/`, `shop-ride-7`, `tsr-1`, `group-ride-1`) until a clean cut or Robert's call.
- **Illustrative films:** `how-we-ride-3` and `fruit-loop-how-we-roll-2` are a creative review category of their own
  (`film_graphic` in `design/tokens.json`). They are not documentary footage and not failing films; they stay where
  they are and are never candidates for a documentary screen.
- **The split screen:** shot 4 of the canal film will come as two full-frame candidates from its originals
  (`tools/clean-film.py candidates`), one per picture, for the Creative Director to pick.

## Waiting on

- **Robert:** for the canal film, only the three iCloud clips above (his Mac awake with Photos open is enough: the
  download is queued); then the clips for the other films listed in `design/ORIGINALS-NEEDED.md`, "Required by
  Ruling 002-D".
- **The Creative Director:** shot 4 of the canal film (from its two candidates, or none); whether `home-b-group-1`'s look and `home-b-alone-1`'s fade count as filters once the originals show what the camera
  saw; whether a film waits on the page or comes off while its original is found (today: it waits, unchanged).
