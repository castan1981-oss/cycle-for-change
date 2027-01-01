<!-- Part of the house spec. CLAUDE.md is the index and holds the always-on rules; this is §9, moved here word for word on Dec 31, 2026. "CLAUDE.md §9" anywhere in the repo means this file. -->

## 9. Kit

**Locked Oct 19, 2026 (Colorway A):** `kit-handoff/KIT-LOCK.md` is the kit spec and wins on kit. The kit follows Lane Paint (After Hours palette, Overpass, the stencil family).
**10K is the wearable mark**; "10000" never goes on kit. Old lock specs (Creosote colors, Outfit,
volt whip, "YOU DECIDE" hem line) are retired. Packs and working files live in `kit-handoff/`
(local); treat anything there that predates Oct 5, 2026 as the previous state.

### The 2027 kit page (`/kit-2027/`, Dec 27, 2026)
Robert, Dec 27, 2026, on the page that shows Benson how the 2027 kit got to two colourways: "does it go CFC website so
this all lives with us but he can download anything he wants".
- **It shows the result, never the process** (Robert, the same evening: "Dont show my process"): the two kits, the
  files and what still needs real artwork. No rounds, no quotes from the chat, no references and no other brand named.
- **A hand page, unlisted**: `cfc-site/kit-2027/index.html`, no site chrome, no script, its own styles in the page,
  Overpass from `/fonts/`. noindex by meta and header (`netlify.toml`), in no sitemap, the nav, the footer or llms.txt,
  and nothing on the site links to it. No code to get in: it is a link he hands over.
- **The files are real files** in `cfc-site/kit-2027/files/`: ten SVGs (each kit's jersey front, back and bibs, the
  three marks, the glasses), a read-me and one zip of all of them. Lettering is outlines, so no font is needed. They
  download (`Content-Disposition`).
- **Everything on it is a mockup, and the page says so**: the CFC letters and HAÜS are set in stand-in fonts, the
  glasses are a rough redraw, the garments are flat sketches. The kit's CFC + blank lettering is a kit study: the mark
  on the site still only spells cycle for (§3). HAÜS on the sleeve is a concept at his ask; §5's rule stands on the
  public site (a credit, never a co-brand). Its teal ground and the kit's own colours are this page's only.
- Its source is outside the repo (the claude.ai chat that made the kit: the kit canvas and the page builder). To change
  it, rebuild there and replace the folder; no generator here touches it.

### The style pages list (`/style/`, Dec 27, 2026)
Robert: "Make something so I can get the link to all the working style pages on the website". A hand page,
`cfc-site/style/index.html`: one row per working style page (`/finals/`, `/offbike/`, `/offbike/studio/`, `/kit-2027/`,
`/try/2027-look/`, `/try/components/`) with Open and Copy link. Unlisted like them: noindex by meta and header, in no
sitemap, linked from nowhere. **Never a private link on it** (the designer's link, an invite, a tally key). A new working
style page gets a row here the day it ships.

### Show, then make (`/style/` and `/make/`, Dec 29, 2026)
Robert, Dec 29, 2026: the off-bike and bibs links were "complecated and not user feindly"; "We need less and easy for me to
show tge design and then move to whatbis needed to priduce." Two steps, two links:
- **1 · Show the designs** is `/finals/` as it was (the link for someone outside; unchanged).
- **2 · Print them** is `cfc-site/make/index.html` (a hand page, unlisted, noindex by meta and header, its own styles and
  one script). **Rebuilt simpler the same afternoon** (Robert: "I don't need this big, huge pick a size, pick a color
  style thing"; he designs, then sends "those files with a visual presentation of how it should be put on the shirt, and
  then Benson orders the exact sizes that he needs"; the samples on the studio page throw people off). One card per
  final pick on the studio's shelf (a code starting `F`, with a design): the approved picture and its caption (the
  finals page's own files and lock, matched by code through `f-picks.bin`) as the placement guide; one row per graphic
  (the main design and each of `more`) with its designed print size and color count read off the SVG; and **one button,
  "Download every file"**: a zip made in the browser with the lossless picture, an SVG, a PDF (the studio's jsPDF and
  svg2pdf.js) and a see-through PNG (300 dots an inch, stepped down for a phone's canvas) of each graphic, and a read-me
  with the sizes. **No studio button, no garment, size or color to pick**: Benson decides sizes with the printer. The kit's
  files are a fold at the foot (`/kit-2027/files/`). **Open to anyone with the link, no code and no sign-in** (Robert, an
  hour after it went live, on the locked screen: "Anyone can open no code"): it reads two open ops on `/api/studio`,
  `finals` and `finalart`, which give only a final pick's code, name and design files (`isFinal()`, `finalHead()` in
  `lib/studio.js`; never a note, a layout, a status or any other piece), and opens the approved pictures with the vote
  page's code written in the page (he has said early leaks don't matter). It sends no key or cookie; an old
  `#designer=` link still lands and the key is taken out of the address bar. Everything else on `/api/studio` still
  needs Benson's link or Robert's sign-in. It writes nothing, and no artwork is in the page or the repo.
  `/privacy/#studio` says so; keep the two in step. A new final shows by itself once its
  design is on the shelf (and its picture once it is in Final picks). **The process from here:** Robert designs with
  Claude in chat; when he says a piece is final, Claude makes its clean vector graphics at print size, puts them on the
  shelf under the next `F` code and adds the approved picture to Final picks. Nobody is sent to the studio or the vote
  to get a piece made; both stay up for anyone who wants them.
- `/style/` is those two rows; the vote, the studio, the kit page, the 2027 look and components sit under "Older working
  pages". Nothing was removed and every old link still opens. Still never a private link on it.

### The finals page (`/finals/`, Dec 28, 2026)
Robert, Dec 28, 2026: "I want to share with kale so he needs a bib and off bike only the finals link and its own page
for finished project approved to make." One hand page for someone outside (Kale Keltz, Bicycle Haüs, first):
`cfc-site/finals/index.html`, no site chrome, its own styles and one small script.
- **Only the finished pieces**: the off-bike final picks (F01 to F05, §8) and the 2027 kit's two colors (§9, the
  pictures are `/kit-2027/files/*.svg`). No vote, no archive, no studio, no downloads, no process, no other brand named.
- **The off-bike pictures stay locked in the repo.** The page opens the vote page's own `f-picks.bin` and
  `f-<key>-1254.bin` in the browser with the vote page's code, taken from the link's hash (`/finals/#<code>`) or typed
  into the field; the code is never written in the page. The page carries its own copy of the vote page's public salt,
  rounds and `v`: **after `pack.js` or `picks.js` changes the salt or `V`, copy `window.OFFBIKE` from
  `cfc-site/offbike/index.html` into this page's `G`.** A new final pick shows here by itself.
- Unlisted: noindex by meta and header, in no sitemap, linked from nowhere but `/style/`. Its closing line says every
  picture is a mockup and the kit's HAÜS lettering is a stand-in; keep that true until the real artwork is in.
