#!/usr/bin/env python3
"""score-hubs.py: scores every hub in content/hubs.json and writes content/HUBS.md.

    python3 scripts/score-hubs.py            # write content/HUBS.md, print one line a hub
    python3 scripts/score-hubs.py --print    # print only (the "before" score for a pull request)
    python3 scripts/score-hubs.py --json /tmp/hubs.json

A hub's score, out of 100:
  40 × built          pages built ÷ (pages built + new pages planned); refreshes don't count here
  30 × passing        built pages that exist and pass scripts/check-pages.py
  20 × fresh          built pages whose Checked date is 90 days old or less (CLAUDE.md §6's fresh window)
  10 × linked         built pages linked from the hub page or one of its `also` pages
List pages (hubs, the riding page) carry no Checked box, so `fresh` counts only fact pages.
Standard library only. Exit 1 when content/hubs.json names a built page that doesn't exist.
"""
from __future__ import annotations

import argparse
import datetime as dt
import importlib.util
import json
import os
import sys

sys.dont_write_bytecode = True  # importing check-pages.py must not leave a __pycache__ in scripts/
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "cfc-site")
spec = importlib.util.spec_from_file_location("check_pages", os.path.join(ROOT, "scripts", "check-pages.py"))
CP = importlib.util.module_from_spec(spec)
spec.loader.exec_module(CP)


def page_file(path: str) -> str:
    return os.path.join(SITE, path.strip("/"), "index.html") if path.endswith("/") else os.path.join(SITE, path.lstrip("/"))


def hub_links(hub: dict) -> set[str]:
    links = set()
    for p in [hub.get("hub")] + list(hub.get("also") or []):
        if not p:
            continue
        f = page_file(p)
        if not os.path.exists(f):
            continue
        root = CP.parse(open(f, encoding="utf-8").read())
        for n in root.iter():
            h = n.attrs.get("href")
            if h and h.startswith("/"):
                links.add(CP.norm_path(h.split("#")[0].split("?")[0]))
    return links


def score(hub: dict, today: dt.date) -> dict:
    built = hub.get("built") or []
    new_planned = [p for p in hub.get("planned") or [] if p.get("action", "new") == "new"]
    refresh = [p for p in hub.get("planned") or [] if p.get("action") == "refresh"]
    linked_from = hub_links(hub)
    rows, missing = [], []
    for b in built:
        f = page_file(b["path"])
        if not os.path.exists(f):
            missing.append(b["path"])
            rows.append({"path": b["path"], "exists": False, "pass": False, "checked": None, "fresh": False, "linked": False, "fail": ["no such page"]})
            continue
        r = CP.check_page(f, today=today, fresh=False)
        checked = r.get("checked")
        fact = r["family"] != "list"
        fresh = bool(checked) and (today - dt.date.fromisoformat(checked)).days <= 90
        rows.append({"path": b["path"], "exists": True, "pass": not r["fail"], "checked": checked, "fact": fact,
                     "fresh": fresh, "linked": CP.norm_path(b["path"]) in linked_from or b["path"] == hub.get("hub"), "fail": r["fail"]})
    n = len(built)
    facts = [r for r in rows if r.get("fact", True)]
    part = {
        "built": n / (n + len(new_planned)) if n + len(new_planned) else 0.0,
        "passing": sum(r["pass"] for r in rows) / n if n else 0.0,
        "fresh": sum(r["fresh"] for r in facts) / len(facts) if facts else 0.0,
        "linked": sum(r["linked"] for r in rows) / n if n else 0.0,
    }
    total = round(40 * part["built"] + 30 * part["passing"] + 20 * part["fresh"] + 10 * part["linked"])
    nxt = sorted({p["queue"] for p in hub.get("planned") or []})
    return {"id": hub["id"], "title": hub["title"], "hub": hub.get("hub"), "track": hub.get("track"), "score": total, "parts": part,
            "built": n, "planned_new": len(new_planned), "refresh": len(refresh), "next": nxt, "rows": rows, "missing": missing}


def write_md(results: list[dict], today: dt.date) -> str:
    out = [
        "# Hub scores",
        "",
        f"Written by `python3 scripts/score-hubs.py` on {today.isoformat()} (Phoenix). Don't edit by hand.",
        "Score out of 100: 40 built (built ÷ built + new planned) · 30 passing the page check · 20 checked in the last 90 days · 10 linked from the hub. Weakest first.",
        "",
        "| Score | Hub | Hub page | Built | New planned | Refreshes | Passing | Fresh | Linked | Queue items |",
        "|---:|---|---|---:|---:|---:|---:|---:|---:|---|",
    ]
    for r in sorted(results, key=lambda r: (r["score"], r["id"])):
        p = r["parts"]
        out.append(f"| {r['score']} | {r['title']} | {('`' + r['hub'] + '`') if r['hub'] else '—'} | {r['built']} | {r['planned_new']} | {r['refresh']} | "
                   f"{round(100 * p['passing'])}% | {round(100 * p['fresh'])}% | {round(100 * p['linked'])}% | {', '.join(r['next']) or '—'} |")
    out += ["", "## What pulls each hub down", ""]
    for r in sorted(results, key=lambda r: (r["score"], r["id"])):
        bad = [x for x in r["rows"] if not x["pass"]]
        stale = [x for x in r["rows"] if x.get("fact", True) and x["exists"] and not x["fresh"]]
        unlinked = [x for x in r["rows"] if x["exists"] and not x["linked"]]
        if not (bad or stale or unlinked):
            continue
        out.append(f"### {r['title']} ({r['score']})")
        for x in bad[:8]:
            out.append(f"- fails the page check: `{x['path']}`: {x['fail'][0]}")
        if len(bad) > 8:
            out.append(f"- and {len(bad) - 8} more failing")
        if stale:
            out.append(f"- checked more than 90 days ago or undated: {len(stale)} page{'s' if len(stale) != 1 else ''}" + (f" (oldest: `{min(stale, key=lambda x: x['checked'] or '0')['path']}`, {min(stale, key=lambda x: x['checked'] or '0')['checked'] or 'no date'})" if stale else ""))
        if unlinked:
            out.append(f"- not linked from the hub page: {len(unlinked)} (first: `{unlinked[0]['path']}`)")
        out.append("")
    return "\n".join(out).rstrip() + "\n"


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="Score the hubs in content/hubs.json")
    ap.add_argument("--print", action="store_true", help="print only, don't write content/HUBS.md")
    ap.add_argument("--json")
    ap.add_argument("--today")
    a = ap.parse_args(argv)
    today = dt.date.fromisoformat(a.today) if a.today else CP.phx_today()
    data = json.load(open(os.path.join(ROOT, "content", "hubs.json"), encoding="utf-8"))
    results = [score(h, today) for h in data["hubs"]]
    for r in sorted(results, key=lambda r: (r["score"], r["id"])):
        print(f"{r['score']:>3}  {r['id']:<22} built {r['built']}, new planned {r['planned_new']}, refreshes {r['refresh']}")
    if not a.print:
        with open(os.path.join(ROOT, "content", "HUBS.md"), "w", encoding="utf-8") as fh:
            fh.write(write_md(results, today))
    if a.json:
        with open(a.json, "w", encoding="utf-8") as fh:
            json.dump(results, fh, indent=1)
    missing = [m for r in results for m in r["missing"]]
    for m in missing:
        print(f"FAIL content/hubs.json lists a built page that doesn't exist: {m}")
    return 1 if missing else 0


if __name__ == "__main__":
    sys.exit(main())
