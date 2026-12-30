#!/usr/bin/env python3
"""walls: the street walls of a house as `k.wall` wants them, from the left end to the right as one sees them from the street.   .venv/bin/python .v2/bin/walls.py X,Z …     N=2 the longest N walls that look at a street"""
import json, gzip, math, os, sys
sys.path.insert(0, 'pipeline'); import look, shapely, shapely.ops
osm, B = look.load(); T = shapely.STRtree([b['poly'] for b in B]); S = json.load(gzip.open('.v2/seen.json.gz'))['p']; N = int(os.environ.get('N', 1))
def walls(x, z):
    c = T.query(shapely.Point(x, -z), predicate='intersects'); b = B[min(c, key=lambda i: B[i]['poly'].area)]; g = shapely.geometry.polygon.orient(b['poly'].simplify(0.12), -1.0); R = list(g.exterior.coords)[:-1]  # clockwise seen from above with y north: the outside is on the left
    M = [R[0]]
    for i in range(1, len(R)):
        p, q = M[-1], R[(i + 1) % len(R)]; a = R[i]; cr = (a[0] - p[0]) * (q[1] - a[1]) - (a[1] - p[1]) * (q[0] - a[0]); l = math.hypot(a[0] - p[0], a[1] - p[1]) * math.hypot(q[0] - a[0], q[1] - a[1])
        if abs(cr) > 0.05 * l: M.append(a)
    E = []
    for i, a in enumerate(M):
        e = M[(i + 1) % len(M)]; l = math.hypot(e[0] - a[0], e[1] - a[1])
        if l < 1.2: continue
        nx, ny = -(e[1] - a[1]) / l, (e[0] - a[0]) / l; m = ((a[0] + e[0]) / 2, (a[1] + e[1]) / 2)
        free = 0
        for d in range(1, 26):
            if any(B[int(j)] is not b for j in T.query(shapely.Point(m[0] + nx * d, m[1] + ny * d), predicate='intersects')): break
            free = d
        E.append((l, free, e, a, (nx, ny)))  # the reader's left is the end of a clockwise edge
    r = g.representative_point(); v = S.get(f'{r.x:.1f},{-r.y:.1f}')
    if v and N == 1: cx, cy = v[0][8], -v[0][9]; E.sort(key=lambda w: -w[0] * (w[4][0] * (cx - (w[2][0] + w[3][0]) / 2) + w[4][1] * (cy - (w[2][1] + w[3][1]) / 2) > 0) / (4 + shapely.LineString(w[2:4]).distance(shapely.Point(cx, cy))) ** 1.5)
    else: E.sort(key=lambda w: -(w[0] * (w[1] >= 12)))
    return b, E[:N]
if __name__ == '__main__':
    if len(sys.argv) < 2: print(__doc__); sys.exit()
    for a in sys.argv[1:]:
        b, E = walls(*map(float, a.split(',')))
        for l, free, p, q, n in E: print(f"{a}  {(b['tags'].get('addr:housenumber') or '') + ' ' + (b['tags'].get('addr:street') or '')}  h {b.get('h') or 0:.1f}  L {l:.1f}  free {free}  [{p[0]:.2f}, {-p[1]:.2f}, {q[0]:.2f}, {-q[1]:.2f}]")
