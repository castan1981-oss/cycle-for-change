#!/usr/bin/env python3
"""page-weight.py: how many bytes a phone has to fetch before a page can show its first screen.

    python3 scripts/page-weight.py                 # the pages in loops/weight-baseline.json, against their numbers
    python3 scripts/page-weight.py / /rides/       # these pages only (a new one is reported, never failed)
    python3 scripts/page-weight.py --update        # write today's numbers as the baseline (only after they went down,
                                                   # or Robert said the growth is fine)

What is counted, from the files in cfc-site/ (no browser, no network):
  the page's HTML, every stylesheet it links, every script it loads by src, every font it preloads,
  and the largest image it preloads (the first-screen picture; two are listed by screen shape, a
  phone fetches one, so the bigger one is the worst case).
What is not: pictures further down the page, films, anything a script fetches later, and the
Google Analytics tag Netlify adds on deploy. So this is a floor for the first screen, not the
whole page, and it is the same number on every machine.

A page fails when it is more than 5% and more than 8 KiB heavier than its baseline. The baseline may
only go down, like design/lock-baseline.json. The speed budget itself is CLAUDE.md §3 and the
access-speed desk: under 3 s on cellular, checked on the deploy preview.

Standard library only. Exit 0 when nothing fails, 1 when something does, 2 on a usage error.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "cfc-site")
BASELINE = os.path.join(ROOT, "loops", "weight-baseline.json")
GROW_PCT = 5.0
GROW_BYTES = 8 * 1024

TAG = re.compile(r"<(link|script)\b[^>]*>", re.I)
ATTR = re.compile(r"([a-zA-Z-]+)\s*=\s*(?:\"([^\"]*)\"|'([^']*)'|([^\s>]+))")


def attrs(tag: str) -> dict:
    return {m.group(1).lower(): (m.group(2) or m.group(3) or m.group(4) or "") for m in ATTR.finditer(tag)}


def local(url: str, page_dir: str) -> str | None:
    """The file in cfc-site/ a URL on the page points at, or None for another host."""
    url = url.split("#")[0].split("?")[0].strip()
    if not url or re.match(r"^(https?:)?//", url) or url.startswith(("data:", "mailto:", "tel:")):
        return None
    path = os.path.join(SITE, url.lstrip("/")) if url.startswith("/") else os.path.join(page_dir, url)
    return os.path.normpath(path)


def page_file(page: str) -> str:
    rel = page.strip().lstrip("/")
    path = os.path.join(SITE, rel)
    return os.path.join(path, "index.html") if not rel.endswith(".html") else path


def weigh(page: str) -> dict:
    path = page_file(page)
    if not os.path.isfile(path):
        raise FileNotFoundError(page)
    html = open(path, encoding="utf-8", errors="replace").read()
    page_dir = os.path.dirname(path)
    parts = {"html": os.path.getsize(path), "css": 0, "js": 0, "fonts": 0, "image": 0}
    seen, missing = set(), []

    def add(kind: str, url: str, largest: bool = False) -> None:
        f = local(url, page_dir)
        if f is None or (f in seen and not largest):
            return
        if not os.path.isfile(f):
            missing.append(url)
            return
        seen.add(f)
        size = os.path.getsize(f)
        parts[kind] = max(parts[kind], size) if largest else parts[kind] + size

    for m in TAG.finditer(html):
        a = attrs(m.group(0))
        if m.group(1).lower() == "script":
            if a.get("src"):
                add("js", a["src"])
            continue
        rel = a.get("rel", "").lower().split()
        if "stylesheet" in rel and a.get("href"):
            add("css", a["href"])
        elif "preload" in rel:
            kind = a.get("as", "").lower()
            if kind == "font" and a.get("href"):
                add("fonts", a["href"])
            elif kind == "image":
                src = a.get("href") or a.get("imagesrcset", "").split(",")[0].strip().split(" ")[0]
                if src:
                    add("image", src, largest=True)
            elif kind == "style" and a.get("href"):
                add("css", a["href"])
            elif kind == "script" and a.get("href"):
                add("js", a["href"])
    parts["total"] = sum(parts.values())
    parts["missing"] = missing
    return parts


def kib(n: int) -> str:
    return f"{n / 1024:,.0f} KiB"


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("pages", nargs="*", help="page paths such as / or /rides/ (default: the baseline's pages)")
    ap.add_argument("--update", action="store_true", help="write today's numbers as the baseline")
    ap.add_argument("--json", metavar="FILE", help="also write the full result as JSON")
    args = ap.parse_args()

    base = {}
    if os.path.isfile(BASELINE):
        base = json.load(open(BASELINE, encoding="utf-8")).get("pages", {})
    pages = args.pages or sorted(base)
    if not pages:
        print("page-weight: no pages given and no baseline yet", file=sys.stderr)
        return 2

    failed, out = [], {}
    for page in pages:
        try:
            w = weigh(page)
        except FileNotFoundError:
            print(f"  FAIL  {page}: no such page in cfc-site/")
            failed.append(page)
            continue
        out[page] = w
        was = base.get(page)
        detail = f"html {kib(w['html'])} · css {kib(w['css'])} · js {kib(w['js'])} · fonts {kib(w['fonts'])} · image {kib(w['image'])}"
        if was is None:
            print(f"  new   {page}: {kib(w['total'])}  ({detail})")
        else:
            grew = w["total"] - was
            pct = 100.0 * grew / was if was else 0.0
            bad = grew > GROW_BYTES and pct > GROW_PCT
            mark = "FAIL " if bad else ("down " if grew < 0 else "ok   ")
            print(f"  {mark} {page}: {kib(w['total'])}  (was {kib(was)}, {pct:+.1f}%)  ({detail})")
            if bad:
                failed.append(page)
        for url in w["missing"]:
            print(f"        warning: {url} is linked and not in cfc-site/")

    if args.json:
        json.dump(out, open(args.json, "w", encoding="utf-8"), indent=2)
    if args.update:
        merged = dict(base)
        merged.update({p: w["total"] for p, w in out.items()})
        doc = {
            "note": "First-screen bytes per page (scripts/page-weight.py). May only go down; --update after it does.",
            "pages": dict(sorted(merged.items())),
        }
        with open(BASELINE, "w", encoding="utf-8") as f:
            json.dump(doc, f, indent=2)
            f.write("\n")
        print(f"page-weight: baseline written for {len(out)} page(s)")
        return 0
    if failed:
        print(f"page-weight: {len(failed)} page(s) got heavier than the baseline allows: {', '.join(failed)}")
        return 1
    print("page-weight: passes.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
