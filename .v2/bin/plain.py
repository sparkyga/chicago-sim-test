#!/usr/bin/env python3
"""The buildings of your part that still have no page and nothing built by hand, those one sees most first.

  .venv/bin/python .v2/bin/plain.py oldtown goldcoast [N]        N lines a part, 60 without a number.   ALL=1: only the counts of every part
  x,z  front of the outline m2  height m  year  storeys  address, name or use"""
import collections, glob, math, os, re, sys
sys.path.insert(0, 'pipeline')
import shapely
import look
from common import PLAY
args = [a for a in sys.argv[1:] if not a.isdigit()]; N = next((int(a) for a in sys.argv[1:] if a.isdigit()), 60)
if not args and not os.environ.get('ALL'): print(__doc__); sys.exit()
osm, B = look.load(); play = shapely.Polygon(PLAY)
pts = [(float(m[1]), float(m[2]), os.path.basename(f)[:-3]) for f in glob.glob('.v2/hoods/*.md') if 'towers' not in f and 'parks' not in f for m in re.finditer(r'\[(-?[\d.]+), (-?[\d.]+)\]', open(f).read())]
part = lambda x, z: min(pts, key=lambda a: (a[0] - x) ** 2 + (a[1] - z) ** 2)[2]
num = r'(-?\d+(?:\.\d+)?)'
book = [(float(a), float(b)) for f in glob.glob('src/world/book/*.ts') for a, b in re.findall(r'\bat: \[' + num + ', ' + num + r'\]', open(f).read())]
hand = [(float(a), float(b)) for f in glob.glob('src/landmarks/**/*.ts', recursive=True) for a, b in re.findall(r"group\(\w+, [^,]+, " + num + ', ' + num, open(f).read())]
P = [b for b in B if play.contains(b['poly'].centroid) and b['poly'].area >= 55]; T = shapely.STRtree([b['poly'] for b in P]); done = set()
for L, r in ((book, 0.3), (hand, 5)):
    q = shapely.points([(x, -z) for x, z in L]); i, k = T.query(q, predicate='dwithin', distance=r); done |= set(k.tolist())
C, D = collections.Counter(), collections.defaultdict(list)
for i, b in enumerate(P):
    c = b['poly'].centroid; p = part(c.x, -c.y); C[p, 'all'] += 1
    if i in done or b.get('custom'): C[p, 'own'] += 1; continue
    D[p].append((math.sqrt(b['poly'].area) * (b.get('h') or 6), b))
if os.environ.get('ALL'):
    for p in sorted(D): print(f"{p:13s} {C[p, 'all']:6d} buildings over 55 m2, {C[p, 'own']:5d} with a look of their own, {sum(s > 160 for s, _ in D[p]):4d} plain ones that are large")
    sys.exit()
for p in args:
    print(f'## {p}')
    for s, b in sorted(D[p], key=lambda a: -a[0])[:N]:
        c, t = b['poly'].representative_point(), b.get('tags') or {}
        print(f"{c.x:.1f},{-c.y:.1f}  {b['poly'].area:5.0f} m2 {b.get('h') or 0:5.1f} m  {b.get('year') or '----'}  {b.get('levels') or '-'} fl  {t.get('addr:housenumber', '')} {t.get('addr:street', '')} {t.get('name', '')} {t.get('building', '') if t.get('building') != 'yes' else ''} {t.get('shop') or t.get('amenity') or ''}".rstrip())
