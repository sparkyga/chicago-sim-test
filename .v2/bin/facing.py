#!/usr/bin/env python3
"""One view of each building on a list, from across its street, for tests/tools/tour.cjs: to see many plain buildings, or the same ones before and after.

  .venv/bin/python .v2/bin/plain.py lincolneast 100 | .venv/bin/python .v2/bin/facing.py > $OUT/face.json       any lines that begin with x,z; the rest of the line is the label
  SLANT=30 turns the view by so many degrees to the side"""
import json, math, os, re, sys
sys.path.insert(0, 'pipeline')
import shapely
import look
osm, B = look.load(); H = [b['poly'] for b in B if b['poly'].area > 25]; O = [b for b in B if b['poly'].area > 25]; T = shapely.STRtree(H); slant = math.radians(float(os.environ.get('SLANT', 0)))
W = [(g, t.get('name', '')) for _, g, _, t, *_ in osm['lines'] if t.get('highway') in ('primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'pedestrian') and t.get('tunnel') != 'yes']; R = shapely.STRtree([w[0] for w in W]); out = []
for line in sys.stdin:
    m = re.match(r'\s*(-?[\d.]+),\s*(-?[\d.]+)\s*(.*)', line)
    if not m: continue
    c = shapely.Point(float(m[1]), -float(m[2])); i = T.query(c, predicate='within')
    if not len(i): continue
    b = O[i[0]]; P = b['poly']; own = (b.get('tags') or {}).get('addr:street'); best = None
    for k in R.query(P, predicate='dwithin', distance=60):  # the street of its address, else the nearest one it can be seen from
        g, n = W[k]; mid = P.centroid; q = g.interpolate(g.project(mid)); d = q.distance(P); sight = shapely.LineString([q, mid])
        hidden = sum(1 for j in T.query(sight, predicate='intersects') if j != i[0]); score = d + 60 * hidden - (25 if n == own else 0)
        if best is None or score < best[0]: best = (score, q, mid, d)
    if not best: print('no street:', line.strip(), file=sys.stderr); continue
    _, q, mid, d = best; vx, vy = q.x - mid.x, q.y - mid.y; l = math.hypot(vx, vy); vx, vy = vx / l, vy / l; a = slant; vx, vy = vx * math.cos(a) - vy * math.sin(a), vx * math.sin(a) + vy * math.cos(a)
    e = P.boundary.intersection(shapely.LineString([mid, (mid.x + vx * 200, mid.y + vy * 200)])); s = max([mid.distance(shapely.Point(p)) for f in getattr(e, 'geoms', [e]) for p in f.coords], default=0); x0, y0 = mid.x + vx * s, mid.y + vy * s
    w = P.minimum_rotated_rectangle.length / 4; far = min(38, max(17, 0.85 * w, 1.25 * (b.get('h') or 8))); ray = shapely.LineString([(x0 + vx * 6, y0 + vy * 6), (x0 + vx * far, y0 + vy * far)])
    for j in T.query(ray, predicate='intersects'):
        if j != i[0]: far = min(far, shapely.distance(shapely.Point(x0, y0), shapely.intersection(H[j], ray)) - 1.2)
    far = max(6, far); out.append([round(x0 + vx * far, 1), round(-(y0 + vy * far), 1), 2.6, round(math.atan2(vx, -vy), 3), round(min(0.35, max(-0.02, math.atan2((b.get('h') or 8) * 0.55 - 2.6, far))), 3), f"{m[1]},{m[2]} {re.sub(r'.* fl *', '', m[3])[:30]}"])
print(json.dumps(out)); print(len(out), 'views', file=sys.stderr)
