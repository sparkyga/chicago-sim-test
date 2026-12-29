#!/usr/bin/env python3
"""Every street of your part, both sides, as a list of views for tests/tools/tour.cjs: from the opposite sidewalk straight at the fronts, 2.6 m up, street by street in walking order.

  .venv/bin/python .v2/bin/walkall.py oldtown nearnorth > $OUT/spots.json          parts as in .v2/hoods; prints to stderr how many views and which streets
  STEP=34 (metres between two views)   STREETS="North Wells Street,West Eugenie Street" (only these)   MAIN=1 (only main streets)   BACKS=1 (along the alleys instead)
  WALKS=1 (what a walker sees: on the sidewalks of the map, 1.7 m up, looking along the walk, every other view the other way; the place to find what overlaps: fences, stairs, trees, signs)
  PATHS=1 (the same along the paths of parks, campuses and the lakefront; `all` instead of parts takes the whole map)   LANES=1 (the same along the alleys)
  node tests/tools/tour.cjs $OUT/spots.json $OUT/walk --cols 5 --rows 4 --size 480x270 --life 0 --wait 0 --season winter --near 260      sheets of 20, about a second a view; --from and --to for a piece

The label is the street, the side one looks at and x,z of the eye; the houses in the middle of the picture stand about 14 to 20 m ahead of it."""
import collections, glob, json, math, os, re, sys
sys.path.insert(0, 'pipeline')
import shapely
import look
from common import PLAY
if len(sys.argv) < 2: print(__doc__); sys.exit()
osm, B = look.load(); step = float(os.environ.get('STEP', 34)); only = [s for s in os.environ.get('STREETS', '').split(',') if s]
pts = [(float(m[1]), float(m[2]), os.path.basename(f)[:-3]) for f in glob.glob('.v2/hoods/*.md') if 'towers' not in f and 'parks' not in f for m in re.finditer(r'\[(-?[\d.]+), (-?[\d.]+)\]', open(f).read())]
want = set(sys.argv[1:]); play = shapely.Polygon(PLAY).buffer(20)
KIND = {'service'} if os.environ.get('BACKS') else {'primary', 'secondary', 'tertiary'} if os.environ.get('MAIN') else {'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'pedestrian'}
part = lambda x, z: min(pts, key=lambda a: (a[0] - x) ** 2 + (a[1] - z) ** 2)[2]
houses = [b['poly'] for b in B if b['poly'].area > 25]; tree = shapely.STRtree(houses); out = collections.defaultdict(list)
walks = 'walk' if os.environ.get('WALKS') else 'path' if os.environ.get('PATHS') else 'lane' if os.environ.get('LANES') else ''
FEET = {'footway', 'path', 'cycleway', 'pedestrian', 'track', 'bridleway'}
fits = {'walk': lambda t: t.get('footway') == 'sidewalk', 'lane': lambda t: t.get('highway') == 'service' and t.get('service') == 'alley', 'path': lambda t: t.get('highway') in FEET and t.get('footway') not in ('sidewalk', 'crossing') and t.get('tunnel') != 'yes' and t.get('indoor') != 'yes'}.get(walks)
for wid, g, refs, t, *_ in osm['lines']:
    if walks:
        if not fits(t) or g.length < 12: continue
        n = max(1, round(g.length / step))
        for i in range(n):
            m = g.interpolate((i + 0.5) * g.length / n); a, b = g.interpolate(max(0, (i + 0.5) * g.length / n - 1.5)), g.interpolate(min(g.length, (i + 0.5) * g.length / n + 1.5)); l = math.hypot(b.x - a.x, b.y - a.y) or 1; way = 1 if (i + wid) % 2 else -1; vx, vy = (b.x - a.x) / l * way, (b.y - a.y) / l * way
            if play.contains(m) and (walks == 'path' and 'all' in want or part(m.x, -m.y) in want): out['walks', ''].append((round(m.x / 60) * 1e5 - m.y, [round(m.x, 1), round(-m.y, 1), 1.7, round(math.atan2(-vx, vy), 3), -0.1, walks]))
        continue
    if t.get('highway') not in KIND or t.get('tunnel') == 'yes' or KIND == {'service'} and t.get('service') != 'alley': continue
    name = t.get('name', 'alley' if KIND == {'service'} else 'no name')
    if only and name not in only: continue
    n = max(1, round(g.length / step))
    for i in range(n):
        s = (i + 0.5) * g.length / n; p, q = g.interpolate(max(0, s - 1)), g.interpolate(min(g.length, s + 1)); l = math.hypot(q.x - p.x, q.y - p.y) or 1; ux, uy = (q.x - p.x) / l, (q.y - p.y) / l; m = g.interpolate(s)
        if not play.contains(m) or part(m.x, -m.y) not in want: continue
        for side in (1, -1):
            vx, vy = -uy * side, ux * side; ray = shapely.LineString([(m.x + vx * 3, m.y + vy * 3), (m.x + vx * 34, m.y + vy * 34)]); back = shapely.LineString([(m.x, m.y), (m.x - vx * 14, m.y - vy * 14)])
            if not len(tree.query(ray, predicate='intersects')): continue
            hit = tree.query(back, predicate='intersects'); room = min([shapely.distance(shapely.Point(m.x, m.y), shapely.intersection(houses[k], back)) for k in hit], default=99); off = min(9 if KIND != {'service'} else 1.5, max(0, room - 1.2))
            x, y = m.x - vx * off, m.y - vy * off; face = 'N' if vy > 0.7 else 'S' if vy < -0.7 else 'E' if vx > 0 else 'W'
            out[name, face].append((ux * m.x + uy * m.y if abs(ux) > abs(uy) and ux > 0 or abs(uy) >= abs(ux) and uy > 0 else -ux * m.x - uy * m.y, [round(x, 1), round(-y, 1), 2.6, round(math.atan2(-vx, vy), 3), -0.02, f"{re.sub('^(North|South|West|East) ', '', name)} {face}"]))
R = [v for k in sorted(out) for _, v in sorted(out[k], key=lambda a: a[0])]
print(json.dumps(R)); print(f"{len(R)} views, {math.ceil(len(R) / 20)} sheets of 20:", ', '.join(f"{k[0]} {k[1]} {len(v)}" for k, v in sorted(out.items())), file=sys.stderr)
