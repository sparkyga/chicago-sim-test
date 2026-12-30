#!/usr/bin/env python3
"""beside: the street photo of a building and, to its right, the game from the very same standpoint with the same lens. Six buildings a sheet, for helpers.

  .venv/bin/python .v2/bin/beside.py outdir X,Z [X,Z …]          or @file (a line each, x,z first)       writes outdir/01.jpg …
  PER=6 COLS=2 (buildings a sheet, in a row)  SIZE=500x450  SKIP=0 (1: the second best picture, 2 …)  PICK=x,z=id/x,z=id (this picture)  GAME=0 (photos only)  FRESH=1 (draw the game anew)  SEASON=winter  HI=1 (the pictures in full size, 3 to 10 MB each: signs can be read)
Views of the game are kept in $OUT/beside and drawn again after FRESH=1. Pictures are kept in $OUT/photo. Upright views from the exact turn of the camera, for 360-degree pictures and ordinary ones."""
import gzip, json, math, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import straight as S
np, Image, ImageDraw = S.np, S.Image, S.ImageDraw
import look, shapely
W, H = map(int, os.environ.get('SIZE', '500x450').split('x')); PER = int(os.environ.get('PER', 6)); COLS = int(os.environ.get('COLS', 2)); SKIP = int(os.environ.get('SKIP', 0)); G = os.environ.get('OUT', '/tmp/v2out') + '/beside'; os.makedirs(G, exist_ok=True)
if os.environ.get('HI'):  # straight.py asks for the small one
    get0, meta0 = S.get, S.meta
    S.meta = lambda i: {**(m := meta0(i)), 'thumb_2048_url': m.get('thumb_original_url') or m['thumb_2048_url']}; S.get = lambda u, f, head=None: get0(u, f.replace('i_', 'o_', 1) if f.startswith('i_') else f, head)
def frame(cam, at, wide, high):  # the same as in straight.view: half width, top, bottom and tangent a pixel
    d = math.hypot(at[0] - cam[0], at[1] - cam[1]); hw = min(1.5, (wide / 2 + 3) / max(4, d)); top = min(1.6, (high + 1.5 - 2.2) / max(4, d)); low = -min(0.6, 2.6 / max(4, d)); s = max(hw * 2 / W, (top - low) / H); m = (top + low) / 2; return s, m
def flat(i, cam, at, wide, high):
    """An ordinary picture turned upright; None without an exact turn."""
    m = S.meta(i); k = m.get('camera_parameters')
    if not m.get('computed_rotation') or not k or m.get('camera_type') not in ('perspective', 'brown', 'fisheye'): return None
    im = np.asarray(Image.open(S.get(m['thumb_2048_url'], f'i_{i}.jpg')).convert('RGB')); h, w = im.shape[:2]; d = math.hypot(at[0] - cam[0], at[1] - cam[1]); f = np.array([(at[0] - cam[0]) / d, -(at[1] - cam[1]) / d, 0]); r = np.array([f[1], -f[0], 0]); up = np.array([0, 0, 1.0])
    s, mid = frame(cam, at, wide, high); u = (np.arange(W) - W / 2) * s; v = mid + (H / 2 - np.arange(H)) * s; D = f[None, None, :] + u[None, :, None] * r + v[:, None, None] * up; C = D @ S.rot(m['computed_rotation']).T; z = C[..., 2]; ok = z > 0.05; z = np.where(ok, z, 1)
    x, y = C[..., 0] / z, C[..., 1] / z; q = np.hypot(x, y); K1, K2 = (k[1], k[2]) if len(k) == 3 else (0, 0)
    if m['camera_type'] == 'fisheye': t = np.arctan(q); g = t * (1 + K1 * t * t + K2 * t ** 4) / np.maximum(q, 1e-6)
    else: qq = np.minimum(q, 1.4); g = 1 + K1 * qq ** 2 + K2 * qq ** 4
    n = max(w, h); px = x * g * k[0] * n + w / 2; py = y * g * k[0] * n + h / 2; ok &= (px >= 0) & (px < w - 1) & (py >= 0) & (py < h - 1); o = im[np.clip(py, 0, h - 1).astype(int), np.clip(px, 0, w - 1).astype(int)]; o[~ok] = (40, 0, 40); return Image.fromarray(o) if ok.mean() > 0.25 else None
if __name__ == '__main__':
    if len(sys.argv) < 3: print(__doc__); sys.exit()
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); L = [a.split()[0] for b in sys.argv[2:] for a in (open(b[1:]).read().splitlines() if b[0] == '@' else [b]) if a.strip()]
    P = json.load(gzip.open('.v2/seen.json.gz'))['p']; _, B = look.load(); T = shapely.STRtree([b['poly'] for b in B]); pick = dict(a.split('=') for a in os.environ.get('PICK', '').split('/') if a); rows, views = [], []
    for a in L:
        x, z = map(float, a.split(',')); k = T.query(shapely.Point(x, -z), predicate='intersects'); b = max((B[int(i)] for i in k), key=lambda b: b['poly'].area, default=None); key = a
        if b and a not in P: q = b['poly'].representative_point(); key = f'{q.x:.1f},{-q.y:.1f}'
        v = P.get(key, []); v = [p for p in v if p[0] == pick[a]] or v if a in pick else v[SKIP:] + v[:SKIP]; hi = (b.get('h') or 9) if b else 9; got = None
        for p in v:
            cam = (p[8], p[9]); D = math.hypot(x - cam[0], z - cam[1]); t = min(1, max(3, shapely.distance(b['poly'], shapely.Point(cam[0], -cam[1])) if b else D - 4) / D); at = (cam[0] + (x - cam[0]) * t, cam[1] + (z - cam[1]) * t); wide = 9
            if b:  # as wide as it looks from there
                e = np.array(b['poly'].exterior.coords); f = np.array([at[0] - cam[0], -(at[1] - cam[1])]); f = f / np.linalg.norm(f); d = (e[:, 0] - cam[0]) * f[0] + (e[:, 1] + cam[1]) * f[1]; o = (e[:, 0] - cam[0]) * f[1] - (e[:, 1] + cam[1]) * f[0]; D = math.hypot(at[0] - cam[0], at[1] - cam[1]); near = d < d.min() + 14; g = (o / np.maximum(d, 3) * D)[near]; wide = min(60, 2 * max(abs(g.min()), abs(g.max())))
            try: im = S.view(p[0], at, wide, hi, (W, H)) if p[5] else flat(p[0], cam, at, wide, hi)
            except Exception as err: im = None; print(a, p[0], str(err)[:80], file=sys.stderr)
            if im: got = (p, cam, at, wide, im); break
        rows.append((a, b, hi, got))
        if got: s, mid = frame(got[1], got[2], got[3], hi); f = f"{G}/{a.replace(',', '_')}-{got[0][0]}-{W}x{H}.jpg"; rows[-1] += (f,)
        if got and os.environ.get('GAME') != '0' and (os.environ.get('FRESH') or not os.path.exists(f)): views.append([f, *got[1], *got[2], s, mid])
    if views: json.dump(views, open(f'{out}/views.json', 'w')); subprocess.run(['node', '.v2/bin/beside.cjs', f'{out}/views.json', f'{W}x{H}'], check=True)
    for n in range(0, len(rows), PER):
        R = rows[n:n + PER]; O = Image.new('RGB', ((W * 2 + 12) * COLS, (H + 22) * math.ceil(len(R) / COLS)), (20, 20, 20)); d = ImageDraw.Draw(O)
        for i, r in enumerate(R):
            a, b, hi, got = r[:4]; x0, y0 = i % COLS * (W * 2 + 12), i // COLS * (H + 22); t = (b or {}).get('tags') or {}; d.text((x0 + 4, y0 + 5), f"{a}  {t.get('addr:housenumber', '')} {t.get('addr:street', '')} {t.get('name', '')}  h {hi:.1f}  photo {got[0][1] if got else 'none'}", fill=(255, 255, 255), font_size=14)
            if got:
                O.paste(got[4], (x0, y0 + 20))
                if os.path.exists(r[4]): O.paste(Image.open(r[4]), (x0 + W + 2, y0 + 20))
        O.save(f'{out}/{n // PER + 1:02d}.jpg', quality=84)
    print(len(rows), 'buildings', sum(1 for r in rows if r[3]), 'with a picture', len(views), 'views drawn')
