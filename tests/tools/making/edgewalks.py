#!/usr/bin/env python3
"""Walks that the rule cannot lay because the sidewalk lies in the next block of the map: from the foot of the steps straight to the nearest sidewalk.
  node tests/tools/walks.mjs --json walks.json      then      .venv/bin/python tests/tools/making/edgewalks.py walks.json      writes src/landmarks/exteriors/edgewalks.data.ts, which mends.ts paves"""
import collections, json, math, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); sys.path.insert(0, 'pipeline')
import numpy as np, shapely, shapely.ops, build_walks as W, look
S, X0, Z0, OUT = W.man['chunk'], W.man['x0'], W.man['z0'], 'src/landmarks/exteriors/edgewalks.data.ts'
have = {(c[0], c[1]) for c in W.man['chunks']}; B = [shapely.Polygon([(x, -y) for x, y in b['poly'].exterior.coords]) for b in look.load()[1]]; T = shapely.STRtree(B); keep = {}
def tris(i, j):
    if (i, j) not in keep:
        m, a = W.read(W.DATA / 'c' / f'{i}_{j}.bin'); t = a['gi'].reshape(-1, 3); keep[i, j] = (a['gk'][t[:, 0]], shapely.polygons((a['gxy'].reshape(-1, 2) / 65535 * S + [X0 + i * S, Z0 + j * S])[t]))
    return keep[i, j]
out, why = [], collections.Counter()
for x, z, *_ in json.load(open(sys.argv[1])).get('edge of a tile, no walk', []):
    p = shapely.Point(x, z); near = []; R = 9
    for i in {int((x + d - X0) // S) for d in (-R, R)}:
        for j in {int((z + d - Z0) // S) for d in (-R, R)}:
            if (i, j) in have: k, P = tris(i, j); hit = np.flatnonzero((k == 6) & shapely.dwithin(P, p, R)); near += list(P[hit])
    if not near: why['no sidewalk within nine metres'] += 1; continue
    q = shapely.ops.nearest_points(shapely.unary_union(near), p)[0]; d = p.distance(q)
    if d < 0.35: why['there already'] += 1; continue
    u = ((q.x - x) / d, (q.y - z) / d); way = shapely.LineString([(x + u[0] * 0.3, z + u[1] * 0.3), (q.x, q.y)]).buffer(0.55, cap_style='flat')
    if any(B[i].intersection(way).area > 0.1 for i in T.query(way)): why['a house in between'] += 1; continue
    out.append([round(v, 2) for v in (x - u[0] * 0.3, z - u[1] * 0.3, q.x + u[0] * 0.25, q.y + u[1] * 0.25)]); why['laid'] += 1
rows = ',\n  '.join(', '.join(json.dumps(r) for r in out[i:i + 5]) for i in range(0, len(out), 5))
open(OUT, 'w').write(f"/** Made by tests/tools/making/edgewalks.py: walks from steps to a sidewalk in the next block of the map, from x, z to x, z. */\nexport const EDGEWALKS: [number, number, number, number][] = [\n  {rows},\n];\n"); print(dict(why))
