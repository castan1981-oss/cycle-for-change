# Archived film exports

Creative Directive 011, preliminary ruling (Cadence, Dec 13, 2026): "Preserve original documentary footage. Archive
unused and noncompliant exports outside the deployable site."

Netlify publishes `cfc-site/` only, so nothing in this folder is served. Nothing here was deleted or re-encoded: each
file is the export as it was in `cfc-site/film/`, moved with its posters. These are exports, not camera originals; the
originals are Robert's own clips and stay with him (`design/INTAKE.md`).

Moved Dec 13, 2026, on `creative/staging`. Each was on no page of the staging site when it moved.

| Film | Why it is here |
|---|---|
| `home-b-friends-1` | Fails the clean-film rule (002-D): captions burned into every shot. Off the homepage since Dec 13. |
| `friends-2` | The same cut at 720×1280. On staging `/nov7/` plays the clean rebuild, `friends-3b`. |
| `home-b-group-1` | Fails the clean-film rule (002-D): a heavy vignette and a pushed grade. Off the staging homepage (002-E). |
| `hero-phone-12` | An unused hero loop (Dec 4). No page plays it. |
| `home-film` | Unused since October. `tools/clean-film.py selftest` reads it from here. |
| `road-film-2` | The old homepage reel. Off the homepage since Oct 26; not car-free. |

Still in `cfc-site/film/` and waiting on a decision, because a page plays them today: `shop-ride-7`, `tsr-1` and
`group-ride-1` (all three fail the clean-film rule; Ruling 002-D keeps a failing film where it is until its camera
original comes). Also still there, unused on the live homepage but needed by the editorial homepage's build if it is
ever switched back and by the clean-film self-test: `road-film-3`, `home-b-hero-1`, `today-oct12-1`. (`friends-3a`, the
canal film's alternate, was archived to Robert's Mac by Ruling 002-D.1 and is not in the repo.)

To bring one back: `git mv archive/film/<name>.* cfc-site/film/`.
