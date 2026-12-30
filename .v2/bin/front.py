#!/usr/bin/env python3
"""front: the front wall of houses as k.wall wants it (left and right end seen from the street), its length, the height over the street, how deep the house is, and what the map thinks of the roof.
  .venv/bin/python .v2/bin/front.py X,Z [X,Z …]"""
import gzip, json, math, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path[:0] = ['pipeline', '.v2/bin']
import numpy as np, shapely, look, pairs
S = json.load(gzip.open('.v2/seen.json.gz'))['p']; osm, B = look.load(); T = shapely.STRtree([b['poly'] for b in B])
for a in sys.argv[1:]:
    x, z = map(float, a.split(',')); b = B[int(T.query(shapely.Point(x, -z), predicate='intersects')[0])]; q = b['poly'].representative_point(); L = sorted(S.get(f'{q.x:.1f},{-q.y:.1f}', []), key=lambda p: (-p[7], -p[5]))
    if not L: print(a, 'no camera'); continue
    f, r, d, *_ = pairs.frame(b['poly'], 8, (L[0][8], -L[0][9]), pairs.faces(b.get('tags'))); n = -f; P = [np.array(p) for p in b['poly'].exterior.coords[:-1]]; D = max(p @ n for p in P); t = b.get('tags') or {}
    F = [p for p in P if p @ n > D - 3]; u = sorted(F, key=lambda p: p @ r); E = [(round(float(p @ r - u[0] @ r), 1), round(float(D - p @ n), 1)) for p in u]; lo, hi = u[0] @ r, u[-1] @ r; w = lambda s: (n * D + r * s)
    A, Z = w(lo), w(hi); print(f"{a} {t.get('addr:housenumber')} {t.get('addr:street')}: a [{A[0]:.1f}, {-A[1]:.1f}] b [{Z[0]:.1f}, {-Z[1]:.1f}] long {hi - lo:.1f} high {b.get('h') or 0:.1f} deep {D - min(p @ n for p in P):.1f} roof {b.get('roof')}; corners (metres from the left, set back): {E}")
