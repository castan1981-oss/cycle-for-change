---
name: verify
description: Check a change to cycleforchange.org before telling Robert it is done. Runs the repo's own checks in one order, looks at the changed pages on a phone-sized screen, checks the deploy preview, and reports what ran and what it showed. Use before opening or updating any pull request that touches cfc-site/, a generator, data, or netlify/, and again on the deploy preview before asking Robert to merge.
---

# Verify

Nothing is "done" until this has run and the report at the end is in the pull request. `CLAUDE.md` is
the house spec and wins over this file. This skill adds no rules; it runs the ones the repo already has,
in one order, so none is skipped.

Run from the repo root. Stop at the first step that fails, fix it, and start again from step 1.

## 1. Rebuild what the change touches

If a generator, its data, or `scripts/chrome.js` changed, regenerate first (`CLAUDE.md` §2, "Generators",
and the full order after a chrome change). Never check hand-edited output.

## 2. The checks that need no browser

```
node --test tools/test/*.test.js        # about 90 s
node tools/validate-rides.js
node scripts/creative-lock.js           # a removed color, font, token, grain or caps label
python3 scripts/check-pages.py          # changed pages: Checked box, retired phrases, links, sitemaps, analytics
python3 scripts/page-weight.py          # first-screen bytes against loops/weight-baseline.json
```

Also, only when the change touches them:

- the homepage hero's film, words or scrim: `python3 tools/home-b/contrast.py` (version B, live) and
  `python3 tools/hero-contrast.py` (version A)
- an opinion piece: `node scripts/build-opinion.js --check`
- a town guide: `node tools/verify-town.js data/towns/<id>.json`
- a Build loop batch: `python3 scripts/check-pages.py --paths` (Tier A path list, `loops/APPROVAL.md`)

`page-weight.py` fails a page that is more than 5% and more than 8 KiB heavier than its baseline. If a page
got heavier on purpose, say so in the report and leave the baseline alone: only Robert's OK, or a number
that went down, changes it (`--update`). A changed page that is not in the baseline: run it by path
(`python3 scripts/page-weight.py /its/path/`) and report the number.

## 3. Look at it on a phone

For each page the change touches (for a generator, one page of each type it writes):

- Serve `cfc-site/` with an in-process `http.server` from the same Python script that drives Playwright
  (`CLAUDE.md` §2, "Local preview"). Screenshots go in a scratch folder, never the repo.
- Shoot 390×844 first, then 1440×900. Open the screenshots and look at them.
- Check: nothing scrolls sideways; the first screen says what the page is; every link and button on the
  changed part goes somewhere real; tap targets are 44px; no console errors; the page still works with
  JavaScript off where `CLAUDE.md` says it must.
- Read the changed words against §4 (the never-list and banned words). Copy that is Robert's is never
  written or tidied for him.

If Playwright can't run in this session, say so in the report. Don't claim the look was checked.

## 4. The deploy preview

After the pull request is open and Netlify has built it:

```
python3 scripts/check-pages.py --live https://deploy-preview-<N>--cycleforchange.netlify.app
```

Then load each changed page on the preview at 390 wide and confirm what step 3 showed, plus anything
only a deploy has: redirects in `netlify.toml`, functions behind `/api/`, the analytics tag. The speed
budget is under 3 s on cellular (`CLAUDE.md` §3, the access-speed desk); if the change added a picture,
a film, a font or a script to a first screen, time the preview on a throttled connection and report it.

## 5. Report

Put this in the pull request description and in the message to Robert. Plain words, no more than this:

```
Verified <date>
- Tests: <N> pass · rides valid · creative lock passes · page check passes
- Weight: <page> <N> KiB (was <N>) …            ← only pages that moved, or "no change"
- Looked at: <pages> at 390 and 1440             ← or "not looked at: <why>"
- Preview: <url> checked / not built yet
- Not checked: <anything skipped, and why>
```

A step that was skipped goes under "Not checked". Never leave it out, and never write "passes" for a
check that did not run.
