# Film recovery: the standard and the workflow

Cycle for Change · Creative Ruling 002-D.1 (Dec 13, 2026) · staging. How a website film that fails the clean-film
standard is rebuilt from what the camera recorded, so the next one is done the same way. Written from the canal film
(`friends-3b`), the first one done end to end. Production is frozen (Founder Approval 002-C): nothing here deploys.

## The standard (permanent)

CFC films should feel like being there, not like an ad: underground cycling culture, real people, real movement,
natural light, editorial restraint. Typography belongs to the website composition, not inside the footage.

- **Camera originals first.** A clip as the camera recorded it beats any export. An Instagram, CapCut or Messages
  export is never the source, even when it's the sharpest file around.
- **Natural conversion only.** iPhone footage is HDR (HLG). It goes to standard range through one fixed chain
  (below): colors to BT.709 first, highlights rolled off, nothing pushed. Skin, jerseys and the light of the place
  stay as they were.
- **Nothing generated.** No AI enhancement, no upscaling, no AI removal of words or objects, no replacement footage.
  A shot whose original can't be found waits; it is never rebuilt from the published copy.
- **The cut is kept, not re-made.** The published cut's shots, framing, timing, real speed and hard cuts. Nothing
  added: no type, overlay, grade, transition, stabilization or reframing. Where the published cut had an effect
  (a wipe, a blend, a split screen), the effect goes and the camera's picture stays; a split screen becomes one
  full-frame candidate per picture and the Creative Director picks.
- **Light, not degraded.** Encoded two-pass to the weight of the film it replaces, so a page doesn't get heavier.
- **The poster is a photograph.** Chosen from the camera original to stand alone: one clear subject, the place's
  light, no face that isn't cleared, no vehicle.
- **People.** Only Robert recognizable, unless the person said yes (`CLAUDE.md` §10). A clean cut doesn't settle
  that: Robert confirms the riders, and who filmed any clip that came from someone else, before publication.

## Where the originals are

Robert's Photos library on his Mac (`~/Pictures/Photos Library.photoslibrary`), connected to the session read only.
The CFC Stockpile holds only a few clips. Nothing in Photos is opened for writing, moved, renamed or edited; a clip
that is only in iCloud is downloaded by Photos itself, unedited, into the stockpile's `_incoming/`.

## The workflow

1. **Know the cut.** Note every shot of the failing film: where it starts and ends, what's in it, what's laid over
   it. `tools/clean-film.py` finds the cuts itself; a contact sheet at a few frames a second shows the overlays.
2. **Find the clips.** `tools/film-find.py` reads every video in a date window from the library's database (opened
   immutable) and compares each with the film by the preview frames Photos keeps, so iCloud-only clips are searched
   without downloading anything. It ranks clips per shot, keeps camera originals in a list of their own (edited
   exports would crowd them out), and writes a sheet to look at. Pick the window from what the film shows and when it
   was posted; mask a caption band with `--mask`.

   ```
   python3 tools/film-find.py --film cfc-site/film/<film>.mp4 --library "<Photos Library.photoslibrary>" \
       --from YYYY-MM-DD --to YYYY-MM-DD --out <folder on his Mac> [--mask 0.5:0.7] \
       [--queue 2 --ids "<CFC Stockpile>/_tools/icloud_ids.txt"]
   ```

   The ranking is a shortlist, never the answer. On the canal film it put the true clip in the top three camera
   clips for eight of nine single-picture shots.
3. **Get the files.** Clips on the Mac are copied as they are. iCloud-only clips: `--queue` adds their Photos IDs to
   `_tools/icloud_ids.txt`, then **Fetch from iCloud** (double-click, in `CFC Stockpile/_tools/`) has Photos export
   the unedited originals to `_incoming/<Photos ID>/`. It needs the Mac awake and Photos open.
4. **Match frame by frame.** `tools/clean-film.py match` finds, for every shot, the clip, the second it starts, the
   speed and the framing (feature matching, then a pixel check). A shot it can't place, or places loosely, says
   "needs a call"; a person checks it against the published frame before anything is rendered. A split screen keeps
   both halves; `candidates` writes one plan per picture.

   ```
   python3 tools/clean-film.py match --film cfc-site/film/<film>.mp4 --originals <folder> --plan <plan.json>
   python3 tools/clean-film.py candidates --plan <plan.json> --shot N
   ```

5. **Render.** Only when every shot is found. The plan goes into `design/film-audit/` (file names and seconds, no
   pictures); the originals never go into git.

   ```
   python3 tools/clean-film.py render --plan <plan.json> --originals <folder> --out cfc-site/film/<name>-N.mp4 --webm
   python3 tools/clean-film.py render --plan <plan.json> --originals <folder> --out cfc-site/film/<name>-N.mp4 \
       --size 540x960 --like cfc-site/film/<the 540-wide film it would replace>.mp4
   ```

   What `render` does, every time: each shot cut from its clip at the found second and speed, scaled and placed with
   the found framing (snapped to the exact whole frame when the fit is within 2.5% scale, 0.6° and 4% offset), the HDR
   chain `zscale=t=linear:npl=203 → zscale=p=bt709 → tonemap=mobius:param=0.3:desat=0 → zscale=t=bt709:m=bt709:r=tv`,
   a lossless master, then two-pass x264 (preset medium, `+faststart`, no audio) to the replaced film's bitrate, and
   two-pass VP9 to its webm's. Matching is seeded, so a run gives the same plan twice.
6. **The poster.** A frame from the camera original through the same chain at full resolution, then scaled down
   (sharper than a frame of the encode), saved as JPG and, where the page uses them, WebP and AVIF. A new poster
   takes a new file number.
7. **Check it.** Frame by frame against the published cut, shot by shot (pixel match on the whole-frame shots; the
   canal film's ran 0.97 to 0.999). Play it on the page at 390 wide in the deploy preview. Look at every frame for
   words, faces and vehicles.
8. **Record it.** A clean cut takes the next file number, so the lock never counts it. Update `design/FILM-AUDIT.md`,
   `design/MEDIA-REGISTER.md` and `design/media-register.csv`, `design/ORIGINALS-NEEDED.md`, and the lock baseline
   (`node scripts/creative-lock.js --update`) once a page's count of failing films goes down. An alternate that
   isn't picked leaves the repo, is kept on Robert's Mac, and goes in `excluded_media`.
9. **Hand it over.** The Creative Director reviews the rendered film (loop, color, pacing, poster) on the deploy
   preview; Robert confirms the people and any third-party footage. Robert merges. Nothing merges itself.

## Done this way

| Film | Shots | Clips | Status |
|---|---|---|---|
| The canal film (`friends-2`, `home-b-friends-1`) | 10 | 8 iPhone clips, Aug 29 to Sep 26, 2026 | Rebuilt as `friends-3b` (selected, 002-D.1); alternate `friends-3a` archived |
| `shop-ride-7` (B) | about 20 | iPhone, DJI, HOVER drone, Oct 9 | Searching; drone and black-and-white shots found; iCloud clips queued |
| `tsr-1` (C) | 40 short shots | iPhone, Oct 10 | Searching; headlight, road and group clips found; queued |
| `home-b-group-1` (D) | 4 | iPhone, Sep 26 | Passing rider and the stone wall found; the selfie still missing; queued |
| `home-b-alone-1` (E) | 1 | iPhone, June | One candidate checked and ruled out; the next is queued |

Details and clip names: `design/ORIGINALS-NEEDED.md`.
