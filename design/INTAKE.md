# Photography and film intake from Robert's Mac (read only)

Creative Ruling 002-E, Dec 13, 2026. How Claude takes stock of Robert's own photographs and films for the Creative
Director without touching his library. Robert keeps final authority; Cadence selects; Claude inventories.

## The rules

1. **Read only.** A folder on the Mac is only ever added read-only, from the Claude desktop app ("Add folder") or a
   read-only access request that Robert approves. Nothing in it is written, moved, renamed, re-encoded, tagged or
   deleted. Photos' own library bundle is never opened; anything from Photos comes as an export Robert makes, or as the
   Photos ID he can look up.
2. **Copies, not the source.** Files are staged into the cloud workspace as copies. Everything made from them (the
   inventory, contact sheets, stills) is made from the copies and goes to Robert as a package. The original files stay
   where they are, byte for byte.
3. **Nothing private reaches the repo.** The repo is public. The inventory, its contact sheets and the notes about his
   library (his home, his dog, his family, other people's faces) never go in git, a pull request, an issue or a log.
   Only this workflow and the tool are in the repo. A picture enters the repo only when Cadence selects it and Robert
   approves it, and then as a website copy through `scripts/photos.js` like every other photograph.
4. **Stage the least that answers the question.** Thumbnails and posters for contact sheets; a full original only once
   it is selected, or to settle a question (a date, a match, whether a look is a filter). Before staging many large or
   cloud-only files, say so.
5. **No generated pictures.** Nothing is regenerated, upscaled, retouched or reconstructed. A missing shot stays
   missing and is listed as missing.

## The steps

1. **Connect.** Robert opens this chat in the Claude desktop app on the Mac. Claude asks for read-only access to the
   folders that hold the media (today: `~/Pictures/CFC Stockpile/` and `~/Pictures/Reel - On the bike/`).
2. **List.** `device_list_dir` with `recursive: true` saves the folder's listing (names, sizes, dates). The listing,
   not the staged files, is the record of what exists.
3. **Stage.** Copy the CFC Stockpile's `manifest.csv` and its `thumbs/` and video posters; for another folder, its
   phone-sized copies or a still from each clip. Fifty files a call.
4. **Inventory.** `python3 tools/media-intake.py inventory --listing <listing.json> --staged <staged root>
   [--manifest manifest.csv] [--notes notes.json] --out <dir outside git>` writes `inventory.csv` and `inventory.json`:
   one row per picture or film, with its number, file, date, place, dimensions, length, original availability, Photos
   ID, category and flags.
5. **Contact sheets.** `python3 tools/media-intake.py sheets --inventory <dir>/inventory.json --out <dir>` writes one
   numbered sheet per category (JPG and PDF). Under each picture: its number, file name, date, dimensions and where its
   original is. Nothing is written on a picture.
6. **Deliver.** The package goes to Robert in chat. Cadence selects from it; Claude stages the selected originals.

## The six categories (Ruling 002-E)

| Category | From the CFC Stockpile |
|---|---|
| Documentary photography | `01-riding`, `02-portraits`, `03-bike-and-gear`, `04-the-road` |
| Cycling films | `video/` |
| Personal history | `06-albus-and-the-airstream`, and anything a note marks personal |
| Community | `07-group-rides` |
| Racing | Only what a note marks (an event, a start line, a number): nothing is guessed |
| Environmental imagery | `05-desert-and-sky` |

A note can move a single item (`notes.json`: `{ "<file>": { "category": "racing", "flags": ["…"] } }`).

## The flags

- **Duplicate:** the same picture twice in the library, or a near copy from the same moment (compared by a small
  image fingerprint), and whether it is already on the site (which registry photo).
- **Edited export:** an edit file beside the original (a Photos `.aae`), an app's own export (Facetune, a drone app's
  "composed" export, a reel), or a known edit on the site's copy. A web copy (2400 px, location stripped) is marked as
  a copy, not an original.
- **Usage rights unresolved:** other people recognisable (the group-ride folder); a portrait whose photographer isn't
  recorded; anything a note marks. Unknown permission is never approval.
- **Private:** from a note only (his home, family, anything not for the site). Private items stay in the inventory so
  nothing is lost, and are never candidates.
- **Car:** from the stockpile's own car review, or a note. Photos with cars aren't candidates (CLAUDE.md §10).

## What the tool never does

It never opens a file on the Mac for writing, never deletes, never re-saves an original, never sends anything
anywhere but the output folder, and never writes inside the repo.
