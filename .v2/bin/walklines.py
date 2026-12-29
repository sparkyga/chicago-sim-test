#!/usr/bin/env python3
"""Points on the sidewalks of some parts, one a metre, with the direction across: for tests/tools/narrow.mjs.   .venv/bin/python .v2/bin/walklines.py oldtown goldcoast > $OUT/points.json
  PATHS=1 the paths of parks, campuses and the lakefront instead, one point every two metres; `all` takes the whole map, `lake` the park along the water"""
import glob, json, math, os, re, sys
sys.path.insert(0, 'pipeline')
import shapely, look
from common import PLAY
osm, B = look.load(); want = set(sys.argv[1:]); play = shapely.Polygon(PLAY); R = []
pts = [(float(m[1]), float(m[2]), os.path.basename(f)[:-3]) for f in glob.glob('.v2/hoods/*.md') if 'towers' not in f and 'parks' not in f for m in re.finditer(r'\[(-?[\d.]+), (-?[\d.]+)\]', open(f).read())]
part = lambda x, z: min(pts, key=lambda a: (a[0] - x) ** 2 + (a[1] - z) ** 2)[2]
paths = bool(os.environ.get('PATHS')); step = 2 if paths else 1; FEET = {'footway', 'path', 'cycleway', 'pedestrian', 'track', 'bridleway'}
WEST = [(-3950, 330), (-3268, 480), (-2277, 850), (-1400, 930), (-668, 1080), (200, 1120), (900, 1480), (1500, 1800), (2000, 2130), (2300, 2200)]  # where Lincoln Park begins
def lake(x, z): return any(a <= z <= b and x > p + (q - p) * (z - a) / (b - a) for (a, p), (b, q) in zip(WEST, WEST[1:]))
for w, g, refs, t, *_ in osm['lines']:
    if (t.get('highway') not in FEET or t.get('footway') in ('sidewalk', 'crossing') or t.get('indoor') == 'yes' if paths else t.get('footway') != 'sidewalk') or g.length < 8 or t.get('tunnel') or t.get('bridge'): continue
    m = g.interpolate(g.length / 2)
    if not play.contains(m) or not (paths and ('all' in want or 'lake' in want and lake(m.x, -m.y))) and part(m.x, -m.y) not in want: continue
    for i in range(0, int(g.length), step):
        a, b, p = g.interpolate(max(0, i - 0.5)), g.interpolate(min(g.length, i + 1.5)), g.interpolate(i + 0.5); l = math.hypot(b.x - a.x, b.y - a.y) or 1; ux, uy = (b.x - a.x) / l, (b.y - a.y) / l
        R.append([round(p.x, 2), round(-p.y, 2), round(-uy, 3), round(-ux, 3)])
print(json.dumps(R)); print(len(R), 'points', file=sys.stderr)
