#!/usr/bin/env python3
"""elev: real measures of a building front from one photo, however crooked it was taken.

  .venv/bin/python .v2/tools/elev.py PHOTO f0.75 "u:left-right=37.5" -- ULABEL,VLABEL,PX,PY[,WLABEL] ...

Name the upright lines of the front (u) and the level ones (v), then give the pixels where they cross: `win1a,sill2,266,603`. Points that share a
name share a line, which is what makes it exact: 40 points of a front came out with an error of 1 to 2 pixels. One distance must be known, from the
map (pipeline/look.py) or a height. The answer lists all lines in metres: u to the reader's right, v up from the lowest, and where the camera stood.

  f0.75     focal length as a share of the longer side of the picture (35 mm equivalent / 43.3 x 1.25 for 4:3), or f? to let it be found
  WLABEL    a plane that stands forward (+) or back (-) from the front: an overhang, a recess. With u fixed at a corner it can carry a whole second
            front at a right angle, and its w are metres along that street.
  SHIFT=1   for photos with a shift lens, where all uprights are parallel (architects' photos)

Photos are only looked at. They never go into the repository."""
import os, sys, numpy as np
from PIL import Image
from scipy.optimize import least_squares
if '--' not in sys.argv: sys.exit(__doc__)
SHIFT = 'SHIFT' in os.environ; W, H = Image.open(sys.argv[1]).size; free = sys.argv[2] == 'f?'; F0 = (1.3 if free else float(sys.argv[2][1:])) * max(W, H); cut = sys.argv.index('--')
known = [(s[0], *s[2:].split('=')[0].split('-'), float(s.split('=')[1])) for s in sys.argv[3:cut]]; P = [a.split(',') for a in sys.argv[cut + 1:]]
U, V = (sorted({p[i] for p in P}) for i in (0, 1)); G = [''] + sorted({p[4] for p in P if len(p) > 4}); px = np.array([[float(p[2]), float(p[3])] for p in P]); nu, nv, nw = len(U), len(V), len(G)
iu, iv, iw = (np.array(a) for a in ([U.index(p[0]) for p in P], [V.index(p[1]) for p in P], [G.index(p[4]) if len(p) > 4 else 0 for p in P]))
def parts(x): return x[:3], x[3:6], x[6:6 + nu], x[6 + nu:6 + nu + nv], x[6 + nu + nv:6 + nu + nv + nw], np.exp(x[6 + nu + nv + nw]) if free else F0
def seen(x):
    (yaw, pitch, roll), C, u, v, w, F = parts(x); cy, sy, cp, sp, cr, sr = np.cos(yaw), np.sin(yaw), np.cos(pitch), np.sin(pitch), np.cos(roll), np.sin(roll)
    f = np.array([sy * cp, sp, cy * cp]); r = np.array([cy, 0, -sy]); D = np.stack([u[iu], v[iv], -w[iw]], 1) - C; a, b, c = D @ r, D @ np.cross(f, r), np.maximum(D @ f, .5)
    return np.stack([W / 2 + F * (a * cr - b * sr) / c, H / 2 + (x[-1] * H if SHIFT else 0) - F * (a * sr + b * cr) / c], 1)
def error(x):
    A, C, u, v, w, F = parts(x); T = {'u': (U, u), 'v': (V, v), 'w': (G, w)}; fix = [200 * (T[a][1][T[a][0].index(q)] - T[a][1][T[a][0].index(p)] - m) for a, p, q, m in known]
    return np.concatenate([(seen(x) - px).ravel(), fix, [50 * u[0], 50 * v[0], 20 * A[2], 500 * w[0], 300 * A[1] if SHIFT else 0], .05 * w[1:]])
mean = lambda idx, n, c: np.array([px[idx == q, c].mean() for q in range(n)]); best = None
for yaw in (-.8, -.5, -.2, .2, .5, .8):
    for k in (1.2, 2.2):
        D = known[0][3] * k; u0 = (mean(iu, nu, 0) - W / 2) / F0 * D; v0 = (H / 2 - mean(iv, nv, 1)) / F0 * D
        s = least_squares(error, np.concatenate([[yaw, .1, 0], [-np.sin(yaw) * D, 2, -np.cos(yaw) * D], u0 - u0[0], v0 - v0[0], np.zeros(nw), [np.log(F0)] if free else [], [.2] if SHIFT else []]), loss='soft_l1', f_scale=4, max_nfev=1500)
        if best is None or s.cost < best.cost: best = s
A, C, u, v, w, F = parts(best.x); e = np.hypot(*(seen(best.x) - px).T); row = lambda a, names, base=0: ' '.join(f'{n or "0"}={q - base:.2f}' for q, n in sorted(zip(a, names)))
print(f'error: median {np.median(e):.1f} px, worst', ', '.join(f'{P[j][0]},{P[j][1]} {e[j]:.0f}' for j in np.argsort(-e)[:3]), f'| f {F / max(W, H):.2f} | camera {C[0] - u.min():.1f} across, {C[1] - v.min():.1f} up, {-C[2]:.1f} away, turned {np.degrees(A[0]):.0f}, tilted {np.degrees(A[1]):.0f} degrees')
print('u ', row(u, U, u.min())); print('v ', row(v, V, v.min())); nw > 1 and print('w ', row(w, G))
