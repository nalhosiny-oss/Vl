"""Writes public/offline/<course>.json — the list of files the «حمّل المقرر»
button saves on the student's device (all theory + practical pages of the
course, their labs, images and scripts; setup videos are left out: too large).

Run after adding or changing pages:   python tools/offline_manifest.py
(The automatic test fails if a list is out of date.)
"""
import hashlib
import json
import os
import re
import sys

PUB = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public"))
OUT = os.path.join(PUB, "offline")
SKIP_TOP = {"assets", "deck-img", "vote", "offline"}
SHARED = ["index.html", "assets/vl.css", "assets/vl.js", "assets/typo.js", "assets/report.js", "assets/offline.js",
          "assets/related.js", "concepts.html", "offline/concepts.json"]
REF = re.compile(r'(?:href|src|data-src)\s*=\s*"([^"#]+)"')
FONTS = re.compile(r'https://fonts\.googleapis\.com/css2\?[^"\']+')


def url_of(rel):
    rel = rel.replace(os.sep, "/")
    if rel.endswith(".html"):
        rel = rel[:-5]
        if rel == "index" or rel.endswith("/index"):
            rel = rel[:-5]
    return "/" + rel


def course_files(c):
    files = set(SHARED)
    for base in (c, os.path.join("assets", c)):
        for d, _, fs in os.walk(os.path.join(PUB, base)):
            for f in fs:
                if not f.lower().endswith(".mp4"):
                    files.add(os.path.relpath(os.path.join(d, f), PUB))
    fonts = set()
    # local files these pages point to (shared images, other folders)
    for rel in list(files):
        if not rel.endswith(".html"):
            continue
        p = os.path.join(PUB, rel)
        s = open(p, encoding="utf-8", errors="ignore").read()
        fonts.update(x.replace("&amp;", "&") for x in FONTS.findall(s))
        for u in REF.findall(s):
            if re.match(r"^(https?:|mailto:|tel:|data:|javascript:|//)", u) or "${" in u or "+" in u:
                continue
            u = u.split("?")[0]
            t = os.path.normpath(os.path.join(PUB, u.lstrip("/")) if u.startswith("/") else os.path.join(os.path.dirname(p), u))
            for cand in (t, t + ".html", os.path.join(t, "index.html")):
                if os.path.isfile(cand) and cand.startswith(PUB) and not cand.lower().endswith(".mp4"):
                    files.add(os.path.relpath(cand, PUB))
                    break
    h = hashlib.sha256()
    size = 0
    for rel in sorted(files):
        b = open(os.path.join(PUB, rel), "rb").read()
        h.update(rel.encode() + b)
        size += len(b)
    urls = sorted({url_of(r) for r in files})
    return {"v": h.hexdigest()[:12], "size": size, "files": urls, "fonts": sorted(fonts)}


def main():
    os.makedirs(OUT, exist_ok=True)
    courses = sorted(d for d in os.listdir(PUB) if os.path.isdir(os.path.join(PUB, d)) and d not in SKIP_TOP
                     and os.path.isfile(os.path.join(PUB, d, "index.html")))
    changed = []
    # page titles for the private usage report (/admin/usage)
    titles, tabs = {}, {}
    for c in courses:
        for base in (c, os.path.join("assets", c)):
            for d, _, fs in os.walk(os.path.join(PUB, base)):
                for f in fs:
                    if f.endswith(".html"):
                        rel = os.path.relpath(os.path.join(d, f), PUB)
                        src = open(os.path.join(PUB, rel), encoding="utf-8", errors="ignore").read()
                        m = re.search(r"<title>(.*?)</title>", src, re.S)
                        if m:
                            titles[url_of(rel)] = re.sub(r"\s+", " ", m.group(1)).strip()
                        tb = [(i, re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", l)).strip()[:80])
                              for i, l in re.findall(r'<[a-z]+[^>]*\sdata-t="([A-Za-z0-9_-]{1,24})"[^>]*>(.*?)</[a-z]+>', src, re.S)]
                        if tb and base.startswith("assets") and "report.js" in src:
                            seen = []
                            for i, l in tb:
                                if i not in [x[0] for x in seen]:
                                    seen.append([i, l])
                            tabs[url_of(rel)] = seen
    data = json.dumps({"courses": courses, "titles": titles, "tabs": tabs}, ensure_ascii=False, separators=(",", ":"), sort_keys=True)
    p = os.path.join(OUT, "titles.json")
    if (open(p, encoding="utf-8").read() if os.path.exists(p) else None) != data:
        changed.append("titles")
        if "--check" not in sys.argv:
            open(p, "w", encoding="utf-8").write(data)
    # cross-course concept links (needs titles.json just written)
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import concepts
    if concepts.main(check="--check" in sys.argv)[2]:
        changed.append("concepts")
    # what «حمّل المقرر» saves for each course (after concepts.json, which every course uses)
    for c in courses:
        data = json.dumps(course_files(c), ensure_ascii=False, separators=(",", ":"))
        p = os.path.join(OUT, c + ".json")
        old = open(p, encoding="utf-8").read() if os.path.exists(p) else None
        if old != data:
            changed.append(c)
            if "--check" not in sys.argv:
                open(p, "w", encoding="utf-8").write(data)

    # sitemap for search engines: home + every course page (theory and practical)
    pages = ["/", "/concepts"]
    for c in courses:
        for d, _, fs in os.walk(os.path.join(PUB, c)):
            for f in fs:
                if f.endswith(".html"):
                    pages.append(url_of(os.path.relpath(os.path.join(d, f), PUB)))
    pages = sorted(set(pages), key=lambda u: (u.count("/"), u))
    xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + \
        "".join(f"<url><loc>https://vl.najmalhosiny.com{u}</loc></url>\n" for u in pages) + "</urlset>\n"
    p = os.path.join(PUB, "sitemap.xml")
    if (open(p, encoding="utf-8").read() if os.path.exists(p) else None) != xml:
        changed.append("sitemap")
        if "--check" not in sys.argv:
            open(p, "w", encoding="utf-8").write(xml)
    if "--check" in sys.argv:
        if changed:
            sys.exit("offline lists out of date for: " + ", ".join(changed) + "  →  run: python tools/offline_manifest.py")
        print(f"offline lists up to date ({len(courses)} courses)")
    else:
        print(f"{len(courses)} courses, {len(changed)} lists updated")


main()
