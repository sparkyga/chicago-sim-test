#!/usr/bin/env python3
"""walls-wickerpark: the walls of buildings that look at a street, as corners for `k.wall(ax, az, bx, bz)` (+x points out of it).
  .venv/bin/python .v2/bin/walls-wickerpark.py X,Z [X,Z …]      address, height over the ground; each wall over 2.5 m with nothing before it for 9 m: corners, length, compass"""
import math, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path.insert(0, 'pipeline')
import look, shapely
if len(sys.argv) < 2: print(__doc__); sys.exit()
osm, B = look.load(); G = [b for b in B if b['poly'].area > 12]; T = shapely.STRtree([b['poly'] for b in G])
for a in sys.argv[1:]:
    x, z = map(float, a.split(',')); k = T.query(shapely.Point(x, -z), predicate='intersects')
    if not len(k): print(a, 'nothing'); continue
    b = G[int(k[0])]; t = b['tags'] or {}; print(f"{a} {t.get('addr:housenumber', '')} {t.get('addr:street', '')} h {b.get('h') or 0:.1f} {b['poly'].area:.0f} m2", 'parts ' + '/'.join(f"{p[2] - b['base']:.1f}" for p in b['parts'] if p[2]) if b.get('parts') and len(b['parts']) > 1 else '')
    g = shapely.geometry.polygon.orient(b['poly'].simplify(0.12)); E = list(g.exterior.coords)
    for p, q in zip(E[:-1], E[1:]):
        l = math.hypot(q[0] - p[0], q[1] - p[1])
        if l < 2.5: continue
        nx, ny = (q[1] - p[1]) / l, -(q[0] - p[0]) / l; m = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); r = shapely.LineString([(m[0] + nx * 0.4, m[1] + ny * 0.4), (m[0] + nx * 9, m[1] + ny * 9)])
        if any(G[int(i)] is not b for i in T.query(r, predicate='intersects')): continue
        # k.wall: outward normal is (-(bz - az), bx - ax) in x, z
        print(f"   {p[0]:.2f}, {-p[1]:.2f}, {q[0]:.2f}, {-q[1]:.2f}   {l:.1f} m  {'NE E SE S SW W NW N'.split()[int(((math.degrees(math.atan2(nx, ny)) - 22.5) % 360) // 45)]}")
