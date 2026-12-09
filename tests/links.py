"""Checks every local link, image, script and embedded lab in public/*.html.
Fails if any target file is missing (broken link, missing figure, wrong path).

Usage:  python tests/links.py
"""
import os
import re
import sys
import urllib.parse

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public"))
REF = re.compile(r'(?:href|src|data-src)\s*=\s*"([^"#?]*)')
LIVE = re.compile(r"^/?(api|admin|vote)/")      # answered by the worker, not files

bad, n = {}, 0
for d, _, fs in os.walk(ROOT):
    for f in fs:
        if not f.endswith(".html"):
            continue
        p = os.path.join(d, f)
        s = open(p, encoding="utf-8", errors="ignore").read()
        for u in REF.findall(s):
            if not u or re.match(r"^(https?:|mailto:|tel:|data:|javascript:|//)", u) or "${" in u or "+" in u:
                continue
            n += 1
            u2 = urllib.parse.unquote(u)
            t = os.path.normpath(os.path.join(ROOT, u2.lstrip("/")) if u2.startswith("/") else os.path.join(d, u2))
            if LIVE.match(os.path.relpath(t, ROOT).replace(os.sep, "/") + "/"):
                continue
            if not (os.path.exists(t) or os.path.exists(t + ".html") or os.path.isfile(os.path.join(t, "index.html"))):
                bad.setdefault(u, []).append(os.path.relpath(p, ROOT))

print(f"{n} local links checked, {len(bad)} broken")
for u, ps in sorted(bad.items()):
    print(f"BROKEN {u}  ←  {len(ps)} page(s), e.g. {ps[0]}")
sys.exit(1 if bad else 0)
