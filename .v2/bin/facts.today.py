"""Takes the names that the drawn fronts carry themselves out of today.ts ($OUT/facts/moved.json of facts.fronts.py), and puts back those they no longer do. What is out stands in .v2/new/fronts-moved.json."""
import json, os
f, m = 'src/landmarks/hoods/today.ts', '.v2/new/fronts-moved.json'; s = open(f).read(); old = json.load(open(m)) if os.path.exists(m) else []; new = json.load(open(os.environ['OUT'] + '/facts/moved.json'))
back = [q for q in old if q not in new and q not in s]; s = s.replace('const ROWS: Row[] = [\n', 'const ROWS: Row[] = [\n' + ''.join(q + '\n' for q in back), 1); n = 0
for q in new:
    if q + '\n' in s: s = s.replace(q + '\n', '', 1); n += 1
import re, math
W = [((float(a), float(b)), (float(c), float(d))) for a, b, c, d in re.findall(r'p: \[\[(-?[\d.]+), (-?[\d.]+)\], \[(-?[\d.]+), (-?[\d.]+)\]', open('src/landmarks/hoods/depaul-fronts.more.ts').read())]
def off(p, w):
    (ax, az), (bx, bz) = w; l = math.dist(*w); t = max(0, min(1, ((p[0] - ax) * (bx - ax) + (p[1] - az) * (bz - az)) / l / l)); return math.dist(p, (ax + (bx - ax) * t, az + (bz - az) * t))
def fwd(m):
    v = [float(m[i]) for i in range(1, 5)]
    if any(off((v[0], v[1]), w) < 1.6 and off((v[2], v[3]), w) < 1.6 for w in W) and not re.search(r"', [\d.]", m[0]): return re.sub(r"'\],", "', 0.44],", m[0], count=1)
    return m[0]
s = re.sub(r"^  \[(-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), .*$", fwd, s, flags=re.M)
open(f, 'w').write(s); json.dump(new, open(m, 'w'), indent=0, ensure_ascii=False); print(n, 'names moved,', len(back), 'back')
