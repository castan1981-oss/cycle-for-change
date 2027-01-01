<!-- Part of the house spec. CLAUDE.md is the index and holds the always-on rules; this is §10, moved here word for word on Dec 31, 2026 (no cars, only Robert, captions and the Strava rule stay in CLAUDE.md). "CLAUDE.md §10" anywhere in the repo means this file. -->

## 10. Photos, video, Strava (continued)

- The homepage hero (Pass 32) is Robert on the canal path, **clear, crisp, ungraded**:
  `img/sign-print-4.jpg` (1200×1600) and `-4-phone.jpg` (960×1280). Phones: the photo fills the
  first screen (`object-position:62% 0`), the sign sits over its lower half under a scrim sized to
  the picture. A full-resolution export would sharpen desktop at 2x — ask Robert when convenient.
  `tools/sr.py` (upscaling) needs opencv-contrib, which the sandbox lacks.
- Inner-page photos: originals in `cfc-site/photos/<key>.jpg`, **served ungraded** (studio pass 1, Oct 21, 2026: the
  Pass 6 high-key grade lifted the blacks and pulled skin toward bone; the hero has been "clear, crisp, ungraded" since
  Oct 5) as `cfc-site/img/ph/<key>-2.jpg` + `.avif` + `.webp`, registered in `scripts/photos.js`. To bring the grade back
  it's one setting (`CLEAN` in `tools/grade.py`). Never the first thing on a phone on a rides hub.
- **`crew` is cleared** (the sunset stop): Robert, Oct 26, 2026, said the second rider is someone he knows and that it's
  fine (the redesign handoff that day); this line said "no OK on record" until Creative Ruling 002-A corrected it on Dec 13,
  2026. The OK covers this photo only: `photos/crew.jpg`, `crew-2x.jpg` and Homepage B's `img/home-b/crew-1`. It is not
  an OK for other pictures of that rider or for anyone else in them.
- **Off the site until Robert says** (studio pass 1): `people` (the finish line: a second man's face and a crowd; Homepage B
  shows it on his word, §3) — riders-camelback runs in its place;
  `south-mountain` whole (a rider's face, front on, maybe not him) — `south-mountain-view` runs; `pv-camelback-road` (a
  pale shape behind a wall that may be a parked car) — Scottsdale's hub shows camelback-sunrise. The old card files
  (`card-pv`, `card-south`, `card-journal` — a parked car) are replaced by registry crops.
- **AVIF beside every JPG** (Oct 18, 2026, the audit's speed pass): `tools/grade.py` writes a `.avif` (quality 52,
  about 45% of the bytes at the same look) next to each graded JPG, and `figure()` serves it first in a `<picture>`
  with the JPG as the fallback. The homepage's hero, the reel's poster and the `#today` pictures have `.avif` and
  `.webp` siblings (Pillow, q52 / q78; `<picture>` sources and `imagesrcset` preloads in build-home.js; video posters
  use the WebP). A new picture gets its siblings the same way, same file number.
- **The stockpile** is on Robert's Mac, not in the repo: `~/Pictures/CFC Stockpile/` (photos in
  seven folders, clips, `index.html` to browse, `manifest.csv` with each file's Photos ID).
  `07-group-rides` has other people in it — ask before using any of it.
- **Bump the image number when a picture changes** — phones and Safari cache hard.
- Films: `/film/road-film-2.mp4` (the reel, 12 s; phones wait for a tap). Oct 6, 2026: the four
  clips with cars in them were cut and the poster is the drone frame (`road-film-2.jpg`). On the
  homepage it's a crisp 4:5 picture with a round plaster play button on the poster and a
  play/pause line under it (Robert: the feathered version "looks unfinished"). `home-film.mp4` is unused. Recut with `ffmpeg` (CRF ~30,
  `+faststart`, no audio). Social video cuts never go in git.
  Oct 26, 2026 (the editorial homepage): the homepage's film is the hero; the reel player is off the homepage. Oct 27:
  `hero-phone-8` / `hero-wide-9`, cut by `tools/hero-film.py` from two of the clean clips Robert sent (his rail-yard
  selfie-mount ride, `1789929494081.mov`, one continuous take; and three moving shots of his "CFC Reel Hit v3": the
  red-rock road with his shadow 8.24–9.86 s, the tunnel 6.32–7.17 s, the palms 9.94–11.26 s — wide 9 keeps only the
  palms' last half second, 10.74–11.24 s, the wheel on the road, and takes the road from a static lower region of the
  frame, rows 580–1493). Out of that reel: the
  black-kit ride at the camera (parked cars on the left), the bike lane (a white shape past the far kerb), the overlook
  (a smoke plume, a baked vignette), the tunnel's first 0.7 s (a red post behind his helmet), the far side of the street in the palms shot (a dark shape in an
  arched opening the brand gate couldn't clear, 10.07–10.67 s: the palms are cropped below it and are off the phone film)
  and the stills (other people).
  His first batch (Oct 27) had captions burned in or was photo slideshows; none of it is used. The clips stay out of git.
  Every frame of every shot used was looked at for vehicles. The v1–v8 hero was cut from road-film-2: **road-film-2 itself is not car-free**: the brand gate found a car at the far end of its
  road shot (8.25–9.55 s) and a parked vehicle in its sun shot (11.05–11.6 s), and couldn't clear a shape under the river
  shot (4.15–5.45 s); none of the three is in the hero. Recut it before it goes on any page again. His three-band reel
  (the handoff's test footage) stays out: a parked truck at the overlook, traffic in its last second, glitch frames, and
  512 px slivers too small for either frame; the tan-jersey peace sign is left out too (it reads as shirtless at a glance
  on a phone; Robert's call to bring it back).
- **Clean film** (Creative Ruling 002-D, Dec 13, 2026): no words, overlays, filters or effects in a website film. The
  canal film (`home-b-friends-1`, and `friends-2` on `/nov7/`) is rejected; the same evening it was rebuilt from his
  iPhone's own clips in Photos as `friends-3b` (Ruling 002-D.1 picked it over `friends-3a`, which is archived off the
  repo; `/nov7/` on staging plays 3b; `home-b-friends-2` is a 540×960 copy on no page). `shop-ride-7`, `tsr-1`,
  `home-b-group-1` and `group-ride-1` fail too and wait for their clips (`design/FILM-AUDIT.md`,
  `design/ORIGINALS-NEEDED.md`). A clean cut takes the next number. An iPhone's HDR goes to standard range through
  `tools/clean-film.py`'s chain (colors to BT.709 first, highlights rolled off, no push). The whole method:
  `design/FILM-RECOVERY.md`.
