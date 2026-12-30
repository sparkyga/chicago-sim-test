#!/usr/bin/env python3
"""pairs: street photos of houses and the same houses in the game from the same standpoint, both turned square to the front wall. For comparing, house by house.

  . .v2/setup; game-up; .venv/bin/python .v2/bin/pairs.py outdir X,Z [X,Z …]        or  outdir @file (lines that start with x,z)
  N=2 (photos a house)  ROWS=4 COLS=2 (houses a sheet)  W=380 H=430 (size of one picture)  GAME=0 (photos only)  KEEP=1 (use the game pictures of the last run)
  SEASON=winter  SHIFT=m (moves every photo along the wall: the cameras are off by some metres)
Writes outdir/01.jpg …; the number over each house is its place in the list. Photos stay in $OUT, never in the repository."""
import json, math, os, re, subprocess, sys, gzip, concurrent.futures as cf
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path[:0] = ['pipeline', '.v2/bin']
import numpy as np, shapely, shapely.ops; from PIL import Image, ImageDraw
import straight as st, look
Image.MAX_IMAGE_PIXELS = None; E = os.environ; N, ROWS, COLS, W, H = (int(E.get(k, d)) for k, d in (('N', 2), ('ROWS', 4), ('COLS', 2), ('W', 380), ('H', 430))); SHIFT = float(E.get('SHIFT', 0)); UP = 2.3; TILTED = {'AD4VJX7QIhGKHPYNStpZrU'}  # drives whose recorded turn is wrong
# DRIFT: see drift.py
def faces(tags):
    """Does the front look north or south (1), east or west (0), or nobody knows (None)? After the street of the address."""
    s = (tags or {}).get('addr:street', ''); return None if re.search('Clark|Broadway|Lincoln|Clybourn|Milwaukee|Elston|Ogden', s) else 1 if s.startswith('West') else 0 if s.startswith('North') else None
def frame(poly, h, cam, axis=None, flat=False):
    """The wall that faces the camera (x, north): forward direction, right direction, depth, and the window in tangents. `flat`: an ordinary camera, looking at the middle of that wall instead of square to it."""
    q = shapely.Point(cam); best = None; cam = np.array(cam)
    for a, b in zip(poly.exterior.coords[:-1], poly.exterior.coords[1:]):
        l = math.dist(a, b); s = shapely.LineString([a, b])
        if l < 1.2: continue
        n = np.array([b[1] - a[1], a[0] - b[0]]) / l; m = np.array([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2])
        if n @ (cam - m) < 0: n = -n
        c = (cam - m) / math.dist(cam, m) @ n; v = l * max(0.02, c) ** 2 / (4 + shapely.distance(s, q)) * (1 if axis is None or abs(n[axis]) > 0.8 else 0.02)
        if shapely.LineString([m + n * 0.05, cam]).crosses(poly): v *= 0.1
        if best is None or v > best[0]: best = (v, n, m, a, b)
    _, n, m, a, b = best; f = -n; r = np.array([f[1], -f[0]]); d = float((m - cam) @ f)
    if flat or d < 2: f = (m - cam) / math.dist(m, cam); r = np.array([f[1], -f[0]]); d = float((m - cam) @ f); X = [float((np.array(p) - cam) @ r / max(1.5, (np.array(p) - cam) @ f)) * d for p in (a, b)]
    else: P = [np.array(p) - cam for p in poly.exterior.coords]; X = [float(p @ r) for p in P if p @ f < d + 5]
    x0, x1 = min(X) - 3.2, max(X) + 3.2
    if x1 - x0 > 34: c = min(max(0, x0 + 17), x1 - 17); x0, x1 = c - 17, c + 17
    top, low = h + 1.6 - UP, -UP - 0.4; s = max((x1 - x0) / W, (top - low) / H); cx = (x0 + x1) / 2; return f, r, d, (cx - s * W / 2) / d, s / d, (low + s * H) / d
def photo(i, f, r, u0, s, v0, W=W, H=H):
    m = st.meta(i); 
    if not m.get('computed_rotation') or not (m.get('thumb_original_url')): return None
    im = np.asarray(Image.open(st.get(m['thumb_original_url'], f'o_{i}.jpg')).convert('RGB')); h, w = im.shape[:2]; k = 4 if min(h, w) > 2500 else 1
    u = u0 + (np.arange(W) + 0.5) * s; v = v0 - (np.arange(H) + 0.5) * s; F, R_, U = np.array([*f, 0.0]), np.array([*r, 0.0]), np.array([0, 0, 1.0])
    C = (F[None, None] + u[None, :, None] * R_ + v[:, None, None] * U) @ st.rot(m['computed_rotation']).T; t = m.get('camera_type')
    if t in ('spherical', 'equirectangular'):
        px = ((np.arctan2(C[..., 0], C[..., 2]) / (2 * math.pi) + 0.5) * w) % w; py = (0.5 - np.arctan2(-C[..., 1], np.hypot(C[..., 0], C[..., 2])) / math.pi) * h; ok = np.ones(px.shape, bool)
    else:
        c = m.get('camera_parameters') or [0.6, 0, 0]; z = np.maximum(C[..., 2], 1e-3); x, y = C[..., 0] / z, C[..., 1] / z; q = x * x + y * y
        if t == 'fisheye': rr = np.sqrt(q) + 1e-9; th = np.arctan(rr); g = th / rr * (1 + th * th * (c[1] + th * th * c[2]))
        else: g = 1 + q * (c[1] + q * c[2])
        px = c[0] * x * g * max(w, h) + w / 2; py = c[0] * y * g * max(w, h) + h / 2; ok = (C[..., 2] > 0.05) & (px >= 0) & (px < w - 1) & (py >= 0) & (py < h - 1) & (q < 6)
        if ok.mean() < 0.35: return None
    px = np.clip(np.nan_to_num(px), 0, w - 1.001); py = np.clip(np.nan_to_num(py), 0, h - 1.001); x0 = px.astype(int); y0 = py.astype(int); a = (px - x0)[..., None]; b = (py - y0)[..., None]; x1 = (x0 + 1) % w; y1 = np.minimum(y0 + 1, h - 1)
    o = (im[y0, x0] * (1 - a) + im[y0, x1] * a) * (1 - b) + (im[y1, x0] * (1 - a) + im[y1, x1] * a) * b; o[~ok] = 40; return Image.fromarray(o.astype('uint8'))
if __name__ == '__main__':
    if len(sys.argv) < 3: print(__doc__); sys.exit()
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); L = [l.split()[0] for l in open(sys.argv[2][1:]) if re.match(r'-?\d', l)] if sys.argv[2][0] == '@' else sys.argv[2:]
    S = json.load(gzip.open('.v2/seen.json.gz'))['p']; osm, B = look.load(); T = shapely.STRtree([b['poly'] for b in B]); J = []; F = E.get('OUT', '/tmp/v2out') + '/drift.json'; DRIFT = json.load(open(F)) if os.path.exists(F) and E.get('DRIFT') != '0' else {}
    def one(a):
        x, z = map(float, a.split(',')); k = T.query(shapely.Point(x, -z), predicate='intersects'); b = B[int(k[0])]; q = b['poly'].representative_point(); ims = []; g = None
        for p in sorted(S.get(f'{q.x:.1f},{-q.y:.1f}', []), key=lambda p: (-p[7], -p[5])):
            if len(ims) == N: break
            if st.meta(p[0]).get('sequence') in TILTED: continue
            cam = (p[8], -p[9]); fr = frame(b['poly'], b.get('h') or 8, cam, faces(b.get('tags')), not p[5]); f, r, d, u0, s, v0 = fr
            if d < 2: continue
            o = DRIFT.get(p[0]); off = o[1] * (1 if r[o[0]] > 0 else -1) if o and p[5] and o[2] > 2 and o[3] > (0.03 if o[2] > 7 else 0.07) and abs(o[1]) < 6.5 else 0
            try: im = photo(p[0], f, r, u0 + (SHIFT + off) / d, s, v0)
            except Exception as e: print(a, 'photo not read', str(e)[:80]); im = None
            if im is None: continue
            ims.append((im, f"{p[1][:7]} {d:.0f}m" + (f' moved {off:+.1f}' if off else '')))
            if g is None: g = dict(a=a, x=p[8], z=p[9], fx=float(f[0]), fz=float(-f[1]), l=u0, r=u0 + s * W, t=v0, b=v0 - s * H)
        if g is None:
            c = b['poly'].centroid; e = max(zip(b['poly'].exterior.coords[:-1], b['poly'].exterior.coords[1:]), key=lambda s: 0); g = None
        return a, b, ims, g
    with cf.ThreadPoolExecutor(3) as ex: R = list(ex.map(one, L))
    if E.get('GAME') != '0':
        json.dump(dict(L=[g for *_, g in R if g]), open(f'{out}/all.json', 'w')); J = [g for *_, g in R if g and not (E.get('KEEP') and os.path.exists(f"{out}/g_{g['a']}.jpg"))]; json.dump(dict(W=W, H=H, up=UP, out=out, L=J), open(f'{out}/jobs.json', 'w'))
        if J: # two browsers, half the list each
            P = [subprocess.Popen(['slot', 'web', 'node', '.v2/bin/pairs.cjs', f'{out}/jobs.json', str(k)]) for k in range(2 if len(J) > 8 else 1)]; [p.wait() for p in P]
    n = ROWS * COLS; cw = (N + 1) * (W + 4) + 8; ch = H + 20
    for s in range(0, len(R), n):
        O = Image.new('RGB', (cw * COLS, ch * ROWS), (20, 20, 20)); dr = ImageDraw.Draw(O)
        for k, (a, b, ims, g) in enumerate(R[s:s + n]):
            x, y = (k % COLS) * cw, (k // COLS) * ch; t = b.get('tags') or {}; dr.text((x + 4, y + 4), f"#{s + k + 1}  {a}  {t.get('addr:housenumber', '')} {t.get('addr:street', '')}  {b.get('h') or 0:.1f}m {b.get('levels') or '-'}fl {b.get('year') or ''}   photo {' | '.join(c for _, c in ims) or 'NONE'} | GAME", fill=(255, 255, 120))
            for i, (im, _) in enumerate(ims): O.paste(im, (x + i * (W + 4), y + 20))
            f = f'{out}/g_{a}.jpg'
            if os.path.exists(f): O.paste(Image.open(f), (x + N * (W + 4), y + 20))
        O.save(f'{out}/{s // n + 1:02d}.jpg', quality=85)
    print(len(R), 'houses,', sum(bool(r[2]) for r in R), 'with photos,', math.ceil(len(R) / n), 'sheets in', out)
