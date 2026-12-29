#!/usr/bin/env python3
"""outline: the first half of an entry for the kit in hoods/lakeviewwest-flats.ts, from the survey: outline r, what each wall looks at (e), a point on the roof with its room (o), height h.

  .venv/bin/python .v2/bin/outline.py X,Z [X,Z …]        or lines that begin with x,z on stdin
A line each: x,z | r: […], e: '…', o: […], h: … | per wall: letter, length, which way it looks, metres to what it sees | tiers of the survey
f looks at a street without a house between, a at an alley, lane or gap under 4 m, n at a neighbor within a metre, p at a yard. Short jogs under 0.8 m are left out. Look at the letters before you use them."""
import math, re, sys
sys.path.insert(0, 'pipeline')
import shapely, look
osm, B = look.load(); G = [b for b in B if b['poly'].area > 14]; H = [b['poly'] for b in G]; T = shapely.STRtree(H)
KINDS = ('primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'pedestrian'); R = [(l[1], l[3].get('name', '')) for l in osm['lines'] if l[3].get('highway') in KINDS and l[3].get('tunnel') != 'yes']; RT = shapely.STRtree([r[0] for r in R])
S = [l[1] for l in osm['lines'] if l[3].get('highway') == 'service']; ST = shapely.STRtree(S)
def thin(P, t=0.8):
    q = list(shapely.simplify(shapely.geometry.polygon.orient(P, 1), 0.45).exterior.coords)[:-1]; go = True
    while go and len(q) > 4:
        go = False
        for i in range(len(q)):
            if math.dist(q[i], q[(i + 1) % len(q)]) < t:
                r = q[:i] + q[i + 1:]; k = shapely.Polygon(r)
                if k.is_valid and abs(k.area - P.area) < 0.03 * P.area: q = r; go = True; break
    return q
def one(x, z):
    k = min((int(i) for i in T.query(shapely.Point(x, -z), predicate='within')), key=lambda i: H[i].area, default=None)
    if k is None: return f'{x},{z} | no building there'
    b = G[k]; q = thin(H[k]); P = shapely.Polygon(q); e, info = '', []
    for i, a in enumerate(q):
        c = q[(i + 1) % len(q)]; l = math.dist(a, c); nx, ny = (c[1] - a[1]) / l, -(c[0] - a[0]) / l; votes, far = [], []
        for t in (0.2, 0.5, 0.8):
            m = (a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t); ray = shapely.LineString([(m[0] + nx * 0.15, m[1] + ny * 0.15), (m[0] + nx * 32, m[1] + ny * 32)]); o = shapely.Point(m)
            d = min([o.distance(shapely.intersection(H[j], ray)) for j in T.query(ray, predicate='intersects') if j != k], default=99); s = min([o.distance(shapely.intersection(R[j][0], ray)) for j in RT.query(ray, predicate='intersects')], default=99); y = min([o.distance(shapely.intersection(S[j], ray)) for j in ST.query(ray, predicate='intersects')], default=99)
            votes.append('n' if d < 1.1 else 'f' if s < min(d, 30) else 'a' if y < min(d, 9) or d < 4 else 'p'); far.append(min(d, s, y))
        v = max('fpan', key=lambda w: (votes.count(w), w == votes[1])); e += v; info.append(f"{v}{l:.0f}{'NE'[abs(nx) > abs(ny)] if (nx if abs(nx) > abs(ny) else ny) > 0 else 'SW'[abs(nx) > abs(ny)]}{min(99, far[1]):.0f}")
    c = shapely.maximum_inscribed_circle(P, 0.5); (ox, oy), r = c.coords[0], c.length
    tiers = sorted({(round(p[2] - b['base'], 1)) for p in b.get('parts') or [] if p[2]})
    return f"{x},{z} | r: [{', '.join(f'[{u:.1f}, {-v:.1f}]' for u, v in q)}], e: '{e}', o: [{ox:.0f}, {-oy:.0f}, {r:.1f}], h: {b.get('h') or 0:.1f} | {' '.join(info)} | {'/'.join(map(str, tiers))}{' pitched' if b.get('roof') else ''}"
if __name__ == '__main__':
    L = sys.argv[1:] or sys.stdin.read().splitlines()
    for l in L:
        if m := re.match(r'\s*(-?[\d.]+),\s*(-?[\d.]+)', l): print(one(float(m[1]), float(m[2])))
