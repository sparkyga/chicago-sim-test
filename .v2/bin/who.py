#!/usr/bin/env python3
"""who: which buildings stand in a view of a tour, with their page. .venv/bin/python .v2/bin/who.py spots.json x,z [x,z …]     the eye as on the label; left to right"""
import json, math, re, sys, glob
sys.path.insert(0, 'pipeline')
import look, shapely
S = json.load(open(sys.argv[1])); osm, B = look.load(); T = shapely.STRtree([b['poly'] for b in B]); num = r'(-?\d+(?:\.\d+)?)'
P = [(float(m[1]), float(m[2]), f.split('/')[-1][:-3], m[3][:70]) for f in glob.glob('src/world/book/*.ts') for m in re.finditer(r"\bat: \[" + num + ', ' + num + r"\], what: '([^']*)", open(f).read())]; Q = shapely.STRtree([shapely.Point(p[0], -p[1]) for p in P])
for a in sys.argv[2:]:
    x, z = map(float, a.split(',')); s = min(S, key=lambda q: math.hypot(q[0] - x, q[1] - z)); seen = []; print(f'== {a}  {s[5]}')
    for d in range(-30, 31, 5):
        y = s[3] - math.radians(d); o = shapely.Point(s[0], -s[1]); ray = shapely.LineString([o, (s[0] - math.sin(y) * 70, -s[1] + math.cos(y) * 70)]); H = [B[i] for i in T.query(ray, predicate='intersects')]
        if not H: continue
        b = min(H, key=lambda b: b['poly'].distance(o))
        if id(b) in seen: continue
        seen.append(id(b)); c = b['poly'].representative_point(); t = b.get('tags') or {}; g = [P[i] for i in Q.query(b['poly'].buffer(0.3), predicate='intersects')]
        print(f"  {d:+3d}°  {c.x:.1f},{-c.y:.1f}  {b['poly'].area:.0f} m2 h {b['h']:.1f}  {t.get('addr:housenumber', '')} {t.get('addr:street', '')} {t.get('name', '')}", '| ' + '; '.join(f'{p[2]}: {p[3]}' for p in g[:2]) if g else '| no page')
