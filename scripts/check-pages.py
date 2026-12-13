#!/usr/bin/env python3
"""check-pages.py: the page check every Build loop batch passes before it ships (loops/README.md).

    python3 scripts/check-pages.py                        # pages changed against origin/main
    python3 scripts/check-pages.py cfc-site/rides/<slug>/ /towns/arizona/phoenix/coffee/
    python3 scripts/check-pages.py --base main            # compare with another ref
    python3 scripts/check-pages.py --live https://deploy-preview-301--cycleforchange.netlify.app
    python3 scripts/check-pages.py --all --json /tmp/all.json   # audit every page (30 s; old hand pages fail)
    python3 scripts/check-pages.py --paths                # are the changed files all on APPROVAL.md's Tier A list?

A page fails when it:
  1. is a fact page (one ride, one event, one town guide page, one resource or guide page) and has no
     "Checked" box: a `.verified` line with "Checked" and a date no later than today in Phoenix, source
     links (outbound, in the line or in the page's `details.sources` fold, or on every place card of a
     town list page), and a way to send a correction (a /contact/ link, or the page's own report form,
     `#fix`, which CLAUDE.md §5 makes the correction path on directory pages);
  2. carries a retired phrase or banned word from CLAUDE.md §4 in its visible text, title, meta
     description or alt text;
  3. has an internal link or asset that doesn't resolve to a file in cfc-site/ (a link through a
     netlify.toml or _redirects rule resolves, with a warning);
  4. is indexable and missing from every sitemap, or is noindex and sitting in one;
  5. carries its own Google Analytics snippet (the GA4 tag G-DWNR81WXS3 is added by Netlify snippet
     injection, CLAUDE.md §7: a second copy double-counts), or is a fact page that doesn't load
     /chrome.js (the cfcTrack key events). With --live, the served page must carry G-DWNR81WXS3.

Standard library only (Python 3.11+), so it runs on Robert's Mac, a cloud session and CI alike.
Exit 0 when nothing fails, 1 when something does, 2 on a usage error. Warnings never fail a run.
The phrase lists mirror CLAUDE.md §4 and the build lints (scripts/build-events.js,
scripts/build-opinion.js, tools/verify-town.js). Keep them in step; CLAUDE.md wins.
"""
from __future__ import annotations

import argparse
import datetime as dt
import glob
import json
import os
import re
import subprocess
import sys
import tomllib
import urllib.parse
import urllib.request
from html.parser import HTMLParser
from zoneinfo import ZoneInfo

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ROOT, "cfc-site")
ORIGIN = "https://cycleforchange.org"
GA_ID = "G-DWNR81WXS3"
PHX = ZoneInfo("America/Phoenix")


def phx_today() -> dt.date:
    return dt.datetime.now(PHX).date()


# ——— the words (CLAUDE.md §4) ———————————————————————————————————————————————
FAIL_WORDS = [
    (r"\bleverag(e|es|ed|ing)\b", "banned word: leverage"),
    (r"\bsynerg(y|ies)\b", "banned word: synergy"),
    (r"\bjourney\b", "banned word: journey"),
    (r"\bpassionate about\b", "banned phrase: passionate about"),
    (r"\bthrilled to announce\b", "banned phrase: thrilled to announce"),
    (r"\bexcited to share\b", "banned phrase: excited to share"),
    (r"\$800\b|\btwo suitcases\b", "never-list: the $800 / two suitcases line"),
    (r"\best\.? ?2008\b", "never-list: est. 2008"),
    (r"\b(grew up|born|raised)\s+in\s+Prescott\b|\bPrescott native\b|\b(moved|came)\s+(here\s+)?from\s+Prescott\b",
     "never-list: Prescott as an origin"),
    (r"\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+(years?|months?|days?)\s+sober\b|\bsober since\b|\bsobriety date\b",
     "never-list: continuous-sobriety phrasing"),
    (r"\brelaps(e|es|ed|ing)\b", "never-list: relapse"),
    (r"\b7,?500[- ]miles?\b|\bswim[/,]\s?bike[/,]\s?(and\s)?run\b", "never-list: the 7,500-mile swim/bike/run framing"),
    (r"\byou decide who (they|the miles) ?(are|’re|'re)? for\b|\byou decide who they.re for\b", "never-list: you decide who they're for"),
    (r"\b10,000 miles for queer communities\b", "never-list: 10,000 miles for queer communities"),
    (r"\bpledge (a|per) mile\b|\bpledge your\b|\bsettle[- ]up\b|\bkit tiers?\b", "never-list: pledge / settle-up / kit tiers"),
    (r"\b[\d,]{1,6}\s*(/|of|out of)\s*10,000\b|\b\d{1,3}(\.\d)?\s?%\s+of\s+(the\s+)?10,000\b|\bif I fall behind\b",
     "never-list: miles shown against 10,000"),
    (r"\bIMPORTANT:|\bper the FAQ\b|\bwe confirmed\b|\bwould not load for us\b|\bweb-search budget\b|\bscheduled task\b",
     "research note on a page"),
]
WARN_WORDS = [
    (r"\bpledge\b(?!-per-mile)", "check: 'pledge' is never a verb for visitors"),
    (r"\bIronman\b", "check: Ironman (fine for a race's own name, never Robert's framing)"),
    (r"\b(hidden gem|must[- ]visit|must[- ]try|vibrant|eclectic|iconic|boasts|nestled|charming|bustling|world[- ]class|top[- ]notch|a mecca)\b",
     "voice: listicle word"),
    (r"\b(at|aged?)\s+4\d\b(?!\s*(mph|miles|mi|km|minutes|min|degrees|°))", "check: a number that may read as Robert's age"),
    (r"\bunverified\b|\bprovenance\b", "research word on a page"),
]
FAIL_RE = [(re.compile(p, re.I), m) for p, m in FAIL_WORDS]
WARN_RE = [(re.compile(p, re.I), m) for p, m in WARN_WORDS]

MONTHS = "January|February|March|April|May|June|July|August|September|October|November|December"
MON = "Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec"
DATE_RES = [
    re.compile(rf"\b({MONTHS}|{MON})\.?\s+(\d{{1,2}}),\s+(\d{{4}})\b"),
    re.compile(r"\b(\d{4})-(\d{2})-(\d{2})\b"),
]
MONTH3 = {m[:3].lower(): i + 1 for i, m in enumerate(MONTHS.split("|"))}


def find_dates(text: str) -> list[dt.date]:
    out = []
    for m in DATE_RES[0].finditer(text):
        try:
            out.append(dt.date(int(m.group(3)), MONTH3[m.group(1)[:3].lower()], int(m.group(2))))
        except (ValueError, KeyError):
            pass
    for m in DATE_RES[1].finditer(text):
        try:
            out.append(dt.date(int(m.group(1)), int(m.group(2)), int(m.group(3))))
        except ValueError:
            pass
    return out


# ——— a small DOM from the standard library ————————————————————————————————————————
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr", "use", "path", "circle", "rect", "line", "polyline", "polygon", "stop"}
SKIP_TEXT = {"script", "style", "noscript", "template", "svg"}


class Node:
    __slots__ = ("tag", "attrs", "children", "parent", "text", "idx")

    def __init__(self, tag, attrs, parent, idx):
        self.tag, self.attrs, self.parent, self.idx = tag, attrs, parent, idx
        self.children: list = []
        self.text: list[str] = []

    def cls(self) -> set[str]:
        return set((self.attrs.get("class") or "").split())

    def iter(self):
        yield self
        for c in self.children:
            yield from c.iter()

    def ancestors(self):
        p = self.parent
        while p is not None:
            yield p
            p = p.parent

    def get_text(self) -> str:
        parts = []

        def walk(n):
            if n.tag in SKIP_TEXT:
                return
            parts.extend(n.text)
            for c in n.children:
                walk(c)
        walk(self)
        return re.sub(r"\s+", " ", " ".join(parts)).strip()


class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node("#root", {}, None, 0)
        self.cur = self.root
        self.n = 0

    def handle_starttag(self, tag, attrs):
        self.n += 1
        node = Node(tag, {k: (v if v is not None else "") for k, v in attrs}, self.cur, self.n)
        self.cur.children.append(node)
        if tag not in VOID:
            self.cur = node

    def handle_startendtag(self, tag, attrs):
        self.n += 1
        self.cur.children.append(Node(tag, {k: (v if v is not None else "") for k, v in attrs}, self.cur, self.n))

    def handle_endtag(self, tag):
        n = self.cur
        while n is not None and n.tag != tag:
            n = n.parent
        if n is not None and n.parent is not None:
            self.cur = n.parent

    def handle_data(self, data):
        if data.strip():
            self.cur.text.append(data)


def parse(html: str) -> Node:
    t = Tree()
    t.feed(html)
    t.close()
    return t.root


# ——— the site: sitemaps, redirects, fact-page families ———————————————————————————————
_cache: dict = {}


def sitemap_paths() -> set[str]:
    if "sm" in _cache:
        return _cache["sm"]
    out = set()
    files = glob.glob(os.path.join(SITE, "sitemap*.xml")) + glob.glob(os.path.join(SITE, "**", "sitemap*.xml"), recursive=True)
    for f in set(files):
        if os.path.basename(f) == "sitemap.xml" and os.path.dirname(f) == SITE:
            continue  # the index
        for loc in re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", open(f, encoding="utf-8").read()):
            out.add(norm_path(urllib.parse.urlparse(loc).path))
    _cache["sm"] = out
    return out


def redirect_rules() -> list[tuple[str, bool]]:
    if "rr" in _cache:
        return _cache["rr"]
    rules = []
    toml_path = os.path.join(ROOT, "netlify.toml")
    if os.path.exists(toml_path):
        with open(toml_path, "rb") as fh:
            for r in tomllib.load(fh).get("redirects", []):
                rules.append(r.get("from", ""))
    red = os.path.join(SITE, "_redirects")
    if os.path.exists(red):
        for line in open(red, encoding="utf-8"):
            line = line.strip()
            if line and not line.startswith("#"):
                rules.append(line.split()[0])
    parsed = []
    for frm in rules:
        if frm.startswith("http"):
            u = urllib.parse.urlparse(frm)
            if not u.netloc.lower().endswith("cycleforchange.org"):
                continue  # another domain's rule (fruitloopphx.com/*) says nothing about our paths
            frm = u.path or "/"
        parsed.append((frm.rstrip("*"), frm.endswith("*")))
    _cache["rr"] = parsed
    return parsed


def redirected(path: str) -> bool:
    for frm, splat in redirect_rules():
        if ":" in frm:  # placeholder rules (/x/:id) — compare the fixed prefix
            frm = frm.split(":")[0]
            splat = True
        if splat and path.startswith(frm):
            return True
        if not splat and (path == frm or path.rstrip("/") == frm.rstrip("/")):
            return True
    return False


def ride_slugs() -> set[str]:
    if "rides" not in _cache:
        try:
            data = json.load(open(os.path.join(SITE, "rides", "rides.json"), encoding="utf-8"))
            rides = data["rides"] if isinstance(data, dict) else data
            _cache["rides"] = {r["slug"] for r in rides}
        except (OSError, ValueError, KeyError):
            _cache["rides"] = set()
    return _cache["rides"]


def event_slugs() -> set[str]:
    if "events" not in _cache:
        _cache["events"] = {os.path.basename(f)[:-5] for f in glob.glob(os.path.join(ROOT, "data", "events", "*.json")) if not os.path.basename(f).startswith("_")}
    return _cache["events"]


def norm_path(p: str) -> str:
    p = urllib.parse.unquote(p or "/")
    if p.endswith("index.html"):
        p = p[: -len("index.html")]
    if not p.endswith("/") and "." not in os.path.basename(p):
        p += "/"
    return p or "/"


def family(path: str) -> str:
    """ride | event | town | resource | list (hubs, lists, calendars and tools: no Checked box asked)."""
    parts = [x for x in path.strip("/").split("/") if x]
    if len(parts) == 2 and parts[0] == "rides" and parts[1] in ride_slugs():
        return "ride"
    if len(parts) == 2 and parts[0] == "events" and parts[1] in event_slugs():
        return "event"
    if parts[:1] == ["towns"] and len(parts) in (3, 4) and parts[1] != "art":
        return "town"
    if parts[:1] in (["resources"], ["guides"]) and len(parts) >= 2:
        return "resource"
    return "list"


# ——— one page ————————————————————————————————————————————————————————————————
def page_url_path(file: str) -> str:
    return norm_path("/" + os.path.relpath(file, SITE).replace(os.sep, "/"))


def is_outbound(href: str) -> bool:
    if not href.startswith(("http://", "https://")):
        return False
    host = urllib.parse.urlparse(href).netloc.lower()
    return not host.endswith("cycleforchange.org")


def resolve_local(ref: str, page_path: str) -> tuple[str, str] | None:
    """→ (status, target) where status is ok | redirect | missing; None when not a local link."""
    if not ref or ref.startswith(("#", "mailto:", "tel:", "sms:", "javascript:", "data:", "//", "blob:")):
        return None
    if re.match(r"^[a-z][a-z0-9+.-]*:", ref, re.I):
        if ref.startswith(("http://", "https://")) and urllib.parse.urlparse(ref).netloc.lower() in ("cycleforchange.org", "www.cycleforchange.org"):
            ref = urllib.parse.urlparse(ref).path or "/"
        else:
            return None
    clean = urllib.parse.unquote(ref.split("#")[0].split("?")[0])
    if not clean:
        return None
    target = clean if clean.startswith("/") else urllib.parse.urljoin(page_path, clean)
    if target.startswith(("/api/", "/.netlify/")):
        return None
    fs = os.path.normpath(os.path.join(SITE, target.lstrip("/")))
    if os.path.isfile(fs) or os.path.isfile(os.path.join(fs, "index.html")) or os.path.isfile(fs + ".html"):
        return ("ok", target)
    if redirected(target):
        return ("redirect", target)
    return ("missing", target)


def check_page(file: str, live: str | None = None, today: dt.date | None = None) -> dict:
    today = today or phx_today()
    path = page_url_path(file)
    fam = family(path)
    res = {"page": path, "file": os.path.relpath(file, ROOT), "family": fam, "fail": [], "warn": [], "checked": None}
    try:
        html = open(file, encoding="utf-8").read()
    except OSError as e:
        res["fail"].append(f"can't read the file: {e}")
        return res
    root = parse(html)
    nodes = list(root.iter())
    by_tag: dict[str, list[Node]] = {}
    for n in nodes:
        by_tag.setdefault(n.tag, []).append(n)

    metas = {(m.attrs.get("name") or m.attrs.get("property") or "").lower(): m.attrs.get("content", "") for m in by_tag.get("meta", [])}
    robots = metas.get("robots", "").lower()
    noindex = "noindex" in robots
    canon = next((l.attrs.get("href") for l in by_tag.get("link", []) if "canonical" in (l.attrs.get("rel") or "").split()), None)
    url_path = norm_path(urllib.parse.urlparse(canon).path) if canon else path

    # 2. words — visible text, title, description, alt
    body = next(iter(by_tag.get("body", [])), root)
    texts = [body.get_text(), " ".join(t.get_text() for t in by_tag.get("title", [])), metas.get("description", ""), metas.get("og:description", "")]
    texts += [n.attrs.get("alt", "") for n in nodes if n.attrs.get("alt")]
    blob = " \n ".join(texts)
    for rx, msg in FAIL_RE:
        m = rx.search(blob)
        if m:
            res["fail"].append(f'{msg}: "{context(blob, m)}"')
    for rx, msg in WARN_RE:
        m = rx.search(blob)
        if m:
            res["warn"].append(f'{msg}: "{context(blob, m)}"')

    # 3. internal links and assets
    refs = []
    for n in nodes:
        for attr in ("href", "src", "poster", "data-src", "xlink:href"):
            v = n.attrs.get(attr)
            if v:
                if n.tag == "link" and (n.attrs.get("rel") or "") in ("preconnect", "dns-prefetch", "alternate"):
                    continue
                refs.append(v.strip())
        for attr in ("srcset", "imagesrcset"):
            for part in (n.attrs.get(attr) or "").split(","):
                if part.strip():
                    refs.append(part.strip().split()[0])
    seen = set()
    for ref in refs:
        if ref in seen:
            continue
        seen.add(ref)
        r = resolve_local(ref, path)
        if r is None:
            continue
        if r[0] == "missing":
            res["fail"].append(f"broken internal link: {ref}")
        elif r[0] == "redirect":
            res["warn"].append(f"links through a redirect: {ref}")
    ids = {n.attrs["id"] for n in nodes if n.attrs.get("id")}
    for n in by_tag.get("a", []):
        h = n.attrs.get("href", "")
        if h.startswith("#") and len(h) > 1 and h[1:] not in ids and not h.startswith("#!"):
            res["warn"].append(f"same-page anchor with no target: {h}")

    # 4. sitemaps
    in_sm = url_path in sitemap_paths()
    if noindex and in_sm:
        res["fail"].append("noindex page is listed in a sitemap")
    if not noindex and not in_sm and not path.endswith(("404.html", "/404/")):
        (res["fail"] if fam != "list" else res["warn"]).append(f"indexable page missing from every sitemap ({url_path})")

    # 5. analytics
    if "googletagmanager.com/gtag/js" in html or GA_ID in html or re.search(r"gtag\(\s*['\"]config['\"]", html):
        res["fail"].append(f"carries its own Google Analytics snippet; {GA_ID} comes from Netlify snippet injection (CLAUDE.md §7)")
    loads_chrome = any((s.attrs.get("src") or "").split("?")[0] == "/chrome.js" for s in by_tag.get("script", []))
    if not loads_chrome and not noindex:
        (res["fail"] if fam != "list" else res["warn"]).append("doesn't load /chrome.js, so the key events (cfcTrack) never fire")
    if live:
        url = live.rstrip("/") + url_path
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "cfc-check-pages/1"})
            served = urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "replace")
            if GA_ID not in served:
                res["fail"].append(f"the served page has no {GA_ID} ({url}): is snippet injection on?")
        except Exception as e:  # noqa: BLE001 — any fetch failure is a fail in live mode
            res["fail"].append(f"couldn't fetch {url}: {e}")

    # 1. the Checked box
    box = checked_box(nodes, by_tag, fam, today)
    res["checked"] = box.get("date")
    if fam != "list":
        for f in box["fail"]:
            res["fail"].append(f)
        res["warn"].extend(box["warn"])
    return res


def context(blob: str, m: re.Match) -> str:
    a, b = max(0, m.start() - 30), min(len(blob), m.end() + 30)
    return re.sub(r"\s+", " ", blob[a:b]).strip()


def checked_box(nodes, by_tag, fam, today) -> dict:
    out = {"fail": [], "warn": [], "date": None}
    boxes = [n for n in nodes if "verified" in n.cls() and re.search(r"\b(Checked|checked)\b", n.get_text())]
    if not boxes:
        out["fail"].append('no "Checked" box: a .verified line that says Checked, with its date, its sources and a way to send a fix')
        return out
    box = boxes[-1]
    text = box.get_text()
    dates = find_dates(text)
    if not dates:
        out["fail"].append(f'the Checked box has no date: "{text[:90]}"')
    else:
        d = dates[0]
        out["date"] = d.isoformat()
        if d > today:
            out["fail"].append(f"the Checked date {d} is after today in Phoenix ({today})")
        elif (today - d).days > 150:
            out["warn"].append(f"checked {d}, more than 150 days ago")
    # sources
    srcs = [a for a in box.iter() if a.tag == "a" and is_outbound(a.attrs.get("href", ""))]
    if not srcs:
        for d in by_tag.get("details", []):
            if "sources" in d.cls():
                srcs += [a for a in d.iter() if a.tag == "a" and is_outbound(a.attrs.get("href", ""))]
    if not srcs and fam == "town":
        cards = [li for li in by_tag.get("li", []) if "place" in li.cls()]
        if cards and all(any(a.tag == "a" and is_outbound(a.attrs.get("href", "")) and "google.com/maps" not in a.attrs.get("href", "") for a in c.iter()) for c in cards):
            srcs = cards
    if not srcs:
        out["fail"].append("the Checked box has no source links (outbound links in the line, a details.sources fold, or each place card's own site)")
    # corrections
    contact = any(a.tag == "a" and (a.attrs.get("href") or "").startswith("/contact/") for a in box.iter())
    after = [n for n in nodes if n.idx > box.idx]
    contact = contact or any(n.tag == "a" and (n.attrs.get("href") or "").startswith("/contact/") and any("verified" in x.cls() or x.tag == "article" for x in n.ancestors()) for n in after[:400])
    report = any(n.attrs.get("id") == "fix" and any(c.tag == "form" for c in n.iter()) for n in nodes)
    if not (contact or report):
        out["fail"].append("no way to send a correction from the Checked box (a /contact/ link, or the page's #fix report form)")
    # where it sits
    art = next((a for a in box.ancestors() if a.tag in ("article", "main")), None)
    if art is not None:
        later = [h for h in art.iter() if h.tag == "h2" and h.idx > box.idx and not any(x.attrs.get("id") in ("fix", "host", "send-route", "takedown") or x.tag == "form" or "dir-report" in x.cls() for x in h.ancestors())]
        if later:
            out["warn"].append(f'the Checked box isn\'t at the end: "{later[0].get_text()[:50]}" comes after it')
    return out


# ——— the paths a Tier A batch may touch (loops/APPROVAL.md) ——————————————————————————
def glob_re(pattern: str) -> re.Pattern:
    out, i = "", 0
    while i < len(pattern):
        if pattern.startswith("**/", i):
            out, i = out + "(?:.*/)?", i + 3
        elif pattern.startswith("**", i):
            out, i = out + ".*", i + 2
        elif pattern[i] == "*":
            out, i = out + "[^/]*", i + 1
        elif pattern[i] == "?":
            out, i = out + "[^/]", i + 1
        else:
            out, i = out + re.escape(pattern[i]), i + 1
    return re.compile(f"^{out}$")


def approval_lists() -> tuple[list[str], list[str]]:
    text = open(os.path.join(ROOT, "loops", "APPROVAL.md"), encoding="utf-8").read()
    def block(name):
        m = re.search(rf"```{name}\n(.*?)```", text, re.S)
        if not m:
            sys.exit(f"loops/APPROVAL.md has no ```{name} block")
        return [l.strip() for l in m.group(1).splitlines() if l.strip() and not l.strip().startswith("#")]
    return block("tier-a-paths"), block("tier-b-paths")


def check_paths(base: str) -> int:
    def git(*a):
        return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True)
    mb = git("merge-base", "HEAD", base)
    ref = mb.stdout.strip() if mb.returncode == 0 else base
    changed = set(git("diff", "--name-only", ref).stdout.split()) | set(git("ls-files", "--others", "--exclude-standard").stdout.split())
    allow, deny = approval_lists()
    allow_re, deny_re = [glob_re(p) for p in allow], [glob_re(p) for p in deny]
    bad = []
    for f in sorted(changed):
        if any(r.match(f) for r in deny_re):
            bad.append(f"Tier B path: {f}")
        elif not any(r.match(f) for r in allow_re):
            bad.append(f"not on the Tier A list: {f}")
    if "loops/LOG.md" in changed:
        diff = git("diff", "-U0", ref, "--", "loops/LOG.md").stdout
        if any(l.startswith("-") and not l.startswith("---") for l in diff.splitlines()):
            bad.append("loops/LOG.md: a line was changed or removed (a run may only add one)")
    for b in bad:
        print(f"FAIL {b}")
    print(f"\ncheck-pages --paths: {len(changed)} files changed against {base}, {len(bad)} outside Tier A")
    return 1 if bad else 0


# ——— which pages ————————————————————————————————————————————————————————————
def changed_pages(base: str) -> list[str]:
    def git(*a):
        return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True)
    mb = git("merge-base", "HEAD", base)
    ref = mb.stdout.strip() if mb.returncode == 0 else base
    files = set()
    for args in (["diff", "--name-only", "--diff-filter=AMR", ref], ["ls-files", "--others", "--exclude-standard"]):
        r = git(*args)
        if r.returncode != 0:
            sys.exit(f"git {' '.join(args)} failed: {r.stderr.strip()} (is {base} fetched?)")
        files.update(r.stdout.split())
    return sorted(os.path.join(ROOT, f) for f in files if f.startswith("cfc-site/") and f.endswith(".html"))


def expand(arg: str) -> list[str]:
    cand = arg
    if arg.startswith("/") and not os.path.exists(arg):
        cand = os.path.join(SITE, arg.lstrip("/"))
    elif not os.path.isabs(arg):
        cand = os.path.join(ROOT, arg)
    if os.path.isdir(cand):
        return [os.path.join(cand, "index.html")] if os.path.isfile(os.path.join(cand, "index.html")) else sorted(glob.glob(os.path.join(cand, "**", "*.html"), recursive=True))
    if os.path.isfile(cand):
        return [cand]
    if os.path.isfile(cand + ".html"):
        return [cand + ".html"]
    sys.exit(f"no such page: {arg}")


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("pages", nargs="*", help="files, folders or site paths (default: pages changed against --base)")
    ap.add_argument("--base", default="origin/main")
    ap.add_argument("--all", action="store_true", help="every page in cfc-site (an audit; most old pages predate the Checked box)")
    ap.add_argument("--live", help="also fetch each page from this site (production or a deploy preview) and look for the GA4 tag")
    ap.add_argument("--json", help="write the full results here")
    ap.add_argument("--quiet", action="store_true", help="only failures and the summary")
    ap.add_argument("--paths", action="store_true", help="check the changed files against loops/APPROVAL.md's Tier A paths instead of pages")
    ap.add_argument("--today", help="YYYY-MM-DD, for tests")
    a = ap.parse_args(argv)
    if a.paths:
        return check_paths(a.base)
    today = dt.date.fromisoformat(a.today) if a.today else phx_today()
    if a.all:
        files = sorted(glob.glob(os.path.join(SITE, "**", "*.html"), recursive=True))
    elif a.pages:
        files = [f for p in a.pages for f in expand(p)]
    else:
        files = changed_pages(a.base)
    files = [f for f in files if "/node_modules/" not in f]
    if not files:
        print("check-pages: no pages to check (nothing under cfc-site/ changed)")
        return 0
    results = [check_page(f, live=a.live, today=today) for f in files]
    fails = [r for r in results if r["fail"]]
    for r in results:
        for m in r["fail"]:
            print(f"FAIL {r['page']}  {m}")
        if not a.quiet:
            for m in r["warn"]:
                print(f"warn {r['page']}  {m}")
    fams: dict[str, list[int]] = {}
    for r in results:
        f = fams.setdefault(r["family"], [0, 0])
        f[0] += 1
        f[1] += 1 if r["fail"] else 0
    print(f"\ncheck-pages {today}: {len(results)} pages, {len(fails)} failing · " + " · ".join(f"{k} {v[0] - v[1]}/{v[0]} pass" for k, v in sorted(fams.items())))
    if a.json:
        with open(a.json, "w", encoding="utf-8") as fh:
            json.dump({"today": today.isoformat(), "results": results}, fh, indent=1)
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
