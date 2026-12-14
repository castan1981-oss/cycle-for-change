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

## The canal film: rejected, rebuilt clean from its camera originals (Dec 13)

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

**Found on his Mac: all ten shots, from the iPhone's own files** (seven first, the last three once his Mac woke and
Photos downloaded them from iCloud). Each shot is checked frame by frame against the published film, the words left
out. Most are the whole camera frame; shots 5 and 8 were a zoomed framing in the cut, and the clean cut keeps exactly
that framing. All play at real speed:

| Shot | Camera original | Date | From | Framing |
|---|---|---|---|---|
| 1 | IMG_9045 | Sep 19, 2026 | 0.20 s | whole frame |
| 2, **the canal** | IMG_9029 | Sep 19, 2026 | 2.80 s | whole frame |
| 3 | IMG_8327 | Sep 12, 2026 | 4.60 s | whole frame |
| 4 | split screen: IMG_3179 over IMG_8327 | Sep 26 / Sep 12 | 0.61 s / 0.35 s | two candidates, below |
| 5 | IMG_9028 | Sep 19, 2026 | 16.38 s | zoomed, ×1.34 |
| 6 | IMG_8327 | Sep 12, 2026 | 0.90 s | whole frame |
| 7 | IMG_9046 | Sep 19, 2026 | 7.00 s | whole frame |
| 8 | IMG_9555 | Sep 26, 2026 | 0.00 s | zoomed, ×1.25 |
| 9 | IMG_7282 | Aug 29, 2026 | 5.47 s | whole frame |
| 10 | IMG_8327 | Sep 12, 2026 | 8.01 s | whole frame |

![The published frame beside the same frame from the camera original; shot 4 shows both candidates](film-audit/canal-film-originals.jpg)

What changes from the published cut is only what the ruling asks: the words are gone, and so is the warm grade (shot 5's
jersey was pushed to orange; on camera it's pink-red). Two of the published cut's in-between effects go with them: shot 8
opened on a 0.2 s wipe and shot 9 on a short blend, and both are hard cuts now. Shot 4 was a split screen, itself an
effect, so under Ruling 002-E each of its pictures becomes a full-frame candidate:

- **`friends-3a`**: shot 4 is the group at the stone wall (IMG_3179, Sep 26). Someone else filmed it and sent it to him
  by Messages; about a dozen faces, front on.
- **`friends-3b`**: shot 4 is the rider alongside (IMG_8327, Sep 12), his own clip, the same ride as shots 3, 6 and 10.

Everything else in the two cuts was identical: 720×1280, 15 s, at `friends-2`'s weight (two-pass to its bitrate). The
plan is `design/film-audit/friends-plan.json`.

**Selected (Ruling 002-D.1, below):** `friends-3b` is the canonical cut. `friends-3a` is archived as an alternate: never
published, gone from the repo and the site, kept on Robert's Mac only (`CFC Stockpile/_review/clean-film/archive/`, the
film and its plan), and named in `design/tokens.json` → `excluded_media` so the lock fails a page that brings it back.

**On staging:** `/nov7/` plays `friends-3b` with its new poster `friends-3b-2` (its `aria-label` describes the footage,
since no words are on screen; the page's own heading stays as page text). A 540×960 copy, `home-b-friends-2`, is made
for a future approved placement and is on no page. `home-b-friends-1` stays off the staging homepage (Ruling 002-E).
The old files stay in the repo as rejected and counted by the lock; nothing was painted out, blurred or cropped around.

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
| `friends-2` | `/nov7/` (production) | **Fails: captions** | The same cut, above |
| `friends-3b` | `/nov7/` on staging | **Clean, selected (002-D.1)** | The canal film rebuilt from its camera originals; shot 4 the rider alongside |
| `friends-3a` | none | **Archived (002-D.1)** | The alternate, shot 4 the group at the stone wall; off the repo, on Robert's Mac, never published |
| `home-b-friends-2` | none yet | **Clean, prepared** | `friends-3b` at 540×960 for a future approved placement (002-D.1) |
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
  (`tools/home-b/page.html`, rebuilt). Production is unchanged. Outside the homepage compositions, `/nov7/` on staging
  plays the clean canal cut (`friends-3b`) in place of `friends-2`; `shop-ride-7`, `tsr-1` and `group-ride-1` stay
  until a clean cut or Robert's call.
- **Illustrative films:** `how-we-ride-3` and `fruit-loop-how-we-roll-2` are a creative review category of their own
  (`film_graphic` in `design/tokens.json`). They are not documentary footage and not failing films; they stay where
  they are and are never candidates for a documentary screen.
- **The split screen:** shot 4 of the canal film comes as two full-frame candidates from its originals
  (`tools/clean-film.py candidates`), one per picture, for the Creative Director to pick: `friends-3a` and `friends-3b`.
  Picked: `friends-3b` (Ruling 002-D.1).

## Ruling 002-D.1 (Dec 13, 2026): the canal film selected

Conditional creative approval, staging only. What was done, on `creative/staging`:

- **The cut:** `friends-3b` is canonical, as rendered: shot 4 the rider alongside, the camera's own framing, timing and
  real speed, the natural HDR-to-SDR conversion and nothing else, the published cut's hard cuts. No type, overlay, grade
  or added transition. Its encodes are unchanged from the 002-D render.
- **The alternate:** `friends-3a` is archived (above). Not published anywhere.
- **The poster:** `friends-3b-2.jpg` replaces the first-frame poster. It is a frame of shot 3 (IMG_8327 at 5.6 s): two
  riders from behind on the road past the palms, the sunrise sky over them. It was pulled from the camera original
  through the same conversion at full 1080×1920 and only then scaled to 720×1280, so it is sharper than a frame of the
  encode. Chosen to stand alone as a photograph: one clear subject, the light of the morning, no face and no vehicle.
  Considered and passed over: the canal (shot 2; an oncoming rider's face and a possible vehicle far down the path).
  The poster is the Creative Director's to change.
- **The loop:** on `/nov7/` the film plays once and stops (no `loop`); the control then reads "Play again". The cut ends
  on two black frames, which is where the published cut ended. If a placement ever loops it, the seam is a hard cut from
  black into shot 1; that is for the Creative Director to see in the rendered film.
- **540 × 960:** `home-b-friends-2.mp4` (two-pass to `home-b-friends-1`'s bitrate, 1.7 MB) with a poster of the same
  frame (`.jpg`, `.webp`). On no page; the homepage stays without the canal film until a placement is approved.
- **Kept:** the plan (`design/film-audit/friends-plan.json`), the encoding workflow (`tools/clean-film.py render`) and
  the way the clips were found (`tools/film-find.py`): `design/FILM-RECOVERY.md`.

Before publication, still open: Robert's OK for the riders who can be recognized (shots 2–10), and Cadence's review of
the rendered film itself (its loop, color, pacing and poster) on the deploy preview.

## Waiting on

- **Robert:** the clips for the other failing films listed in `design/ORIGINALS-NEEDED.md`, "Required by Ruling
  002-D" (the canal film is done; B to E are being searched the same way, and the ones only in iCloud are queued for
  **Fetch from iCloud** on his Mac). The riders' OKs for `friends-3b` before it is published.
- **The Creative Director:** the rendered `friends-3b` (loop, color, pacing, poster); whether `home-b-group-1`'s look and
  `home-b-alone-1`'s fade count as filters once the originals show what the camera saw; whether a film waits on the page
  or comes off while its original is found (today: it waits, unchanged).

## Archived off the site (Directive 011, preliminary ruling, Dec 13, 2026)

Six exports that no staging page plays moved from `cfc-site/film/` to `archive/film/`, which Netlify does not publish:
`home-b-friends-1`, `friends-2`, `home-b-group-1`, `hero-phone-12`, `home-film` and `road-film-2`. Nothing was deleted
or re-encoded. `shop-ride-7`, `tsr-1` and `group-ride-1` fail the clean-film rule and are still on a page each; they stay
where they are until their camera originals come (002-D) or the Creative Director rules otherwise. The list and the
reasons are in `archive/film/README.md`.
