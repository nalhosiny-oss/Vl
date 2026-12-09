"""Smoke test for every virtual-lab page.

Opens each public/assets/<course>/sim/*.html page in headless Chromium,
clicks every lab tab, and fails if any page throws a JavaScript error
or a local file (script, style, image) is missing.

Usage:
    python -m http.server 8765 --directory public &
    python tests/smoke.py [course ...]        # no course = all courses
"""
import glob
import os
import sys

from playwright.sync_api import sync_playwright

BASE = os.environ.get("BASE_URL", "http://127.0.0.1:8765")
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "assets")

courses = sys.argv[1:] or ["*"]
files = sorted(f for c in courses for f in glob.glob(os.path.join(ROOT, c, "sim", "*.html")))
if not files:
    sys.exit("no lab pages found")

bad = 0
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1280, "height": 900})
    errs = []
    page.on("pageerror", lambda e: errs.append("JS: " + str(e)[:200]))
    page.on("response", lambda r: errs.append(f"HTTP {r.status}: {r.url}")
            if r.status >= 400 and r.url.startswith(BASE) and "/api/" not in r.url else None)   # /api/ is answered by the worker, not the static server
    for f in files:
        rel = os.path.relpath(f, ROOT).replace(os.sep, "/")
        errs.clear()
        page.goto(f"{BASE}/assets/{rel}")
        page.wait_for_timeout(250)
        n = page.evaluate("document.querySelectorAll('[data-t]').length")
        for i in range(n):
            page.evaluate(f"document.querySelectorAll('[data-t]')[{i}].click()")
            page.wait_for_timeout(120)
        if errs:
            bad += 1
            print(f"FAIL {rel}")
            for e in errs[:3]:
                print("     " + e)
    browser.close()

print(f"{len(files)} pages checked, {bad} with errors")
sys.exit(1 if bad else 0)
