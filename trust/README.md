# trust/: the reviewers' records

Every Build loop batch (loops/README.md) is read by reviewers who each write one record a round here. A
Tier A batch merges itself only if every reviewer's newest record says **PASS** and names the commit that
is the pull request's head (loops/APPROVAL.md, gate 4). Records are never edited after they're written; a
second read is a new file with the next round number.

| Folder | Reviewer | Agent |
|---|---|---|
| `trust/editor/` | editor: every fact traced to a research note | `.claude/agents/editor.md` |
| `trust/source-credit/` | source and credit: the organizer's own page, linked, credited, nothing reused | `.claude/agents/source-credit.md` |
| `trust/brand-ambassador/` | voice: CLAUDE.md §4, retired phrases, banned words, nothing invented about Robert | `.claude/agents/brand-ambassador.md` |
| `trust/care-reviewer/` | care: queer communities, health, recovery | `.claude/agents/care-reviewer.md` |

## The file

`trust/<agent>/<YYYY-MM-DD>-<batch>-r<round>.md`, the date in Phoenix, `<batch>` the branch's short name
(`batch/2026-12-14-phx-01` → `phx-01`), round 1 or 2.

```markdown
# <reviewer>: <batch>, round <n>

- Date: 2026-12-14 (America/Phoenix)
- Branch: batch/2026-12-14-phx-01
- Commit read: <full SHA of the commit the reviewer read>
- Queue item: PHX-01 · Tier A
- Pages: /rides/phoenix-az-…/ · …
- Result: PASS | FAIL

## Pages
- /rides/phoenix-az-…/ — PASS. 7 facts traced.
- /rides/… — FAIL. 2 must-fix.

## Must fix
1. `cfc-site/rides/rides.json` → `phoenix-az-….visitor_notes`
   - Now: "…"
   - Should be: "…"
   - Why: the host's page says … (https://…, opened 2026-12-14)

## Could be better
- (never fails a batch)

## For Robert
- (a rule this reviewer thinks should change; it never changes the rule itself)
```

A FAIL with an empty "Must fix" list isn't allowed: name the line or pass the page.
