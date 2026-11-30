"""Count the simulated experiments (tabs) in all lab pages and write the number into public/index.html.

Run after adding or removing labs:  python tools/update_counts.py
"""
import glob, os, re, sys

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
n = 0
for f in glob.glob(os.path.join(root, 'assets', '*', 'sim', '*.html')):
    s = open(f, encoding='utf-8').read()
    n += len(set(re.findall(r'data-t="([^"]+)"', s))) or 1
idx = os.path.join(root, 'index.html')
s = open(idx, encoding='utf-8').read()
s2 = re.sub(r'const NEXP = \d+;', 'const NEXP = %d;' % n, s)
if s2 != s:
    open(idx, 'w', encoding='utf-8').write(s2)
print('simulated experiments:', n)
if '--check' in sys.argv and s2 != s:
    sys.exit('index.html count was out of date (now fixed locally)')
