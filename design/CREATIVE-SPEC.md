# Cycle for Change — creative specification

**Status: draft.** Waiting on the Creative Director's master compositions and Robert's approval.
Nothing in this file is live. Production follows `CLAUDE.md` until Robert approves this file.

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

| # | Screen | Copy today (live, Homepage B) | Copy status |
|---|---|---|---|
| 1 | A ride can be more than a ride. | "A ride can be more than a ride." / "10,000 miles. Three organizations. One year of showing up." | Live. "Three organizations" while the third is to be determined: Robert's call. |
| 2 | It changed me. | "Recovery and the bike changed my life." / "I'd like to say I'm cycling for other people. I'm really cycling for myself. I'm cycling because it changed me. That's the story." | **The "for myself" sentences come out of proposed copy** (Directive 002). Nothing replaces them unless Robert writes it. |
| 3 | 10,000 miles. | "10,000 miles." / "Three organizations. One year of showing up." | Live. |
| 4 | The organizations. | "The orgs I ride for." and the two org cards, the third "To be determined". | Live. |
| 5 | Learning to race. | "I'm new to racing. In 2027 I line up anyway: …" | **Drafted, not Robert's words** (`CLAUDE.md` §3). Needs his rewrite or his OK. |
| 6 | The best part is who rides beside you. | "Part of the 10,000 miles. Come ride one." | Live. |
| 7 | Closing brand statement | The mark with "change" on the plate. | > _For the Creative Director._ |

The full copy deck, line by line with its source, is in the Creative Director package (`copy/homepage-copy.md`).

Fixed by Directive 002:

- The rail-yard take stays the hero baseline (`hero-phone-8` / `hero-wide-9`).
- Fewer autoplay films. Homepage B plays five today (the hero and four in the story: `home-b-alone`, `-road`,
  `-group`, `-friends`). > _For the Creative Director: which stay, which become stills._
- No invented autobiography. A screen without Robert's words waits for them.

> _For the Creative Director: one master composition per screen at 390, 768 and 1440 wide._

## 5. Photography and film

Directive 002: authentic documentary photography and film. Natural color. Clear images. Real effort, real
environments. "No artificial grain, filters, glitch, exaggerated grading or fabricated documentation of Robert's rides."

Every picture or film used is in `design/MEDIA-REGISTER.md` with its rights, people and restrictions first.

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

1. The mark's usage rights: traced from the ASSOS CORE kit proof; who drew the lettering and on what terms.
2. "Three organizations" in screens 1 and 3 while the third is to be determined.
3. The "Learning to race." sentence: his rewrite, or his OK as drafted.
4. Captions: none on Homepage B, place · month everywhere else.
5. The pink: buttons and one room on Homepage B; the plate only everywhere else.
6. Homepage B's own header and footer vs the site's chrome.
7. When the Dec 3 mint, wine and Overpass Mono come off the live site (one build, after approval).
8. `/try/2027-look/` (the Dec 3 preview with a grained photo): keep or remove.
9. Open draft PR #283 (a different hero take, Dec 9): close, or hold until the compositions arrive.
10. The closing block on every inner page (about 2,500 pages) says "I'd like to say I ride for everyone else. I ride
    because it changed me." (`pledge()` in `scripts/chrome.js`). Is that part of the contested language?
11. `/nov7/` (kept because the link is on social) carries a sign that reads cycle for + "me" ("Cycle for me. Ride with
    me in Phoenix."). Keep or retire.

## 9. How work moves

1. The Creative Director sends master compositions.
2. Robert approves them.
3. Claude builds them on a branch off `creative/staging`. The lock must pass. No independent redesign.
4. Robert checks the preview on his phone. Robert merges. Nothing merges itself while creative work is open (see the
   proposed pause of the Build loop's self-merge).

## 10. Changes to this file

- 2026-12-13 — Scaffold from Directive 002 (Claude): status, precedence, continuity, mission, the seven screens with
  today's copy and its status, open decisions. Creative sections left for the Creative Director.
