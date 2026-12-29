#!/usr/bin/env python3
"""Every place where a street, a path or a sidewalk runs below something: below a road, the railroad, the L, a footbridge, or through a tunnel. Two views each, from both ends, as a list for tests/tools/tour.cjs.

  .venv/bin/python .v2/bin/under.py > $OUT/under.json        ONLY=foot (paths and tunnels), road, rail (what is above is a railroad or the L)   NEAR=x,z,r (only around a place)"""
import json, math, os, sys
sys.path.insert(0, 'pipeline')
import shapely
import look
from common import PLAY
osm, B = look.load(); play = shapely.Polygon(PLAY).buffer(15); only = os.environ.get('ONLY'); near = [float(v) for v in os.environ.get('NEAR', '').split(',')] if os.environ.get('NEAR') else None
lay = lambda t: int(t['layer']) if t.get('layer', '').lstrip('-').isdigit() else (1 if t.get('bridge') not in (None, 'no') else -1 if t.get('tunnel') == 'yes' else 0)
FOOT = {'footway', 'path', 'cycleway', 'pedestrian', 'steps', 'track'}; L = [(g, t) for wid, g, refs, t, *_ in osm['lines'] if (t.get('highway') or t.get('railway') in ('rail', 'subway', 'light_rail')) and play.intersects(g)]
over = [(g, t) for g, t in L if lay(t) > 0 or t.get('bridge') not in (None, 'no')]; low = [(g, t) for g, t in L if t.get('highway') and t.get('highway') not in ('service', 'proposed', 'construction') and t.get('bridge') in (None, 'no')]; T = shapely.STRtree([g for g, _ in over]); R = []
name = lambda t: t.get('name') or t.get('highway') or t.get('railway')
def put(x, y, ux, uy, half, a, b, kind):
    for v in R:
        if math.hypot(v[0] - x, v[1] - y) < 16 and abs(v[2] * ux + v[3] * uy) > 0.7: v[4] = max(v[4], half); v[6].add(b); return
    R.append([x, y, ux, uy, half, a, {b}, kind])
for g, t in low:
    if t.get('tunnel') == 'yes' and g.length > 10 and t['highway'] in FOOT | {'motorway_link', 'residential', 'secondary', 'primary'}:
        m, a, b = g.interpolate(0.5, True), g.coords[0], g.coords[-1]; l = math.hypot(b[0] - a[0], b[1] - a[1]) or 1; put(m.x, m.y, (b[0] - a[0]) / l, (b[1] - a[1]) / l, g.length / 2, name(t), 'TUNNEL', 'foot' if t['highway'] in FOOT else 'road')
    for k in T.query(g, predicate='intersects'):
        G, S = over[k]
        if lay(S) <= lay(t): continue
        for p in getattr(shapely.intersection(g, G), 'geoms', [shapely.intersection(g, G)]):
            if p.geom_type != 'Point' or not play.contains(p): continue
            s = g.project(p); a, b = g.interpolate(max(0, s - 2)), g.interpolate(min(g.length, s + 2)); l = math.hypot(b.x - a.x, b.y - a.y) or 1
            put(p.x, p.y, (b.x - a.x) / l, (b.y - a.y) / l, 6, name(t), name(S), 'rail' if S.get('railway') else 'foot' if t['highway'] in FOOT else 'road')
out = []
for x, y, ux, uy, half, a, b, kind in sorted(R, key=lambda v: (v[7], -v[1])):
    if only and kind != only or near and math.hypot(x - near[0], -y - near[1]) > near[2]: continue
    for s in (1, -1): d = half + 13; out.append([round(x - ux * d * s, 1), round(-y + uy * d * s, 1), 1.8, round(math.atan2(-ux * s, uy * s), 3), 0.02, f"{a[:18]} < {'+'.join(sorted(b))[:22]}"])
print(json.dumps(out)); print(f"{len(out) // 2} places, {len(out)} views;", {k: sum(v[7] == k for v in R) for k in ('foot', 'road', 'rail')}, file=sys.stderr)
