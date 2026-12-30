#!/usr/bin/env python3
"""beside: street photos of buildings next to the same buildings in the game, both upright and from the same standpoint. To look at while building, never to copy into the game.

  .venv/bin/python .v2/bin/beside.py out.jpg X,Z [X,Z …]      (the game server must run)   PER=8 (buildings a sheet; more go to out-2.jpg …)  PICK=0 (which of the three best pictures)  W=480 H=440  ONLY=1 (only the photos)  AT=ID (this picture of Mapillary for all)
X,Z@CX,CZ[,HW[,TOP]] in place of X,Z: a view straight at the point X,Z from the picture nearest to CX,CZ (of all pictures of Mapillary there, best since 2021), HW half its width and TOP its upper edge as slopes (1 = 45 degrees).
Under each pair: the number on the sheet, the point, date and distance of the picture, address and what the page says. The camera's place is off by up to four metres along the street."""
import json, math, os, re, subprocess, sys, gzip
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path.insert(0, 'pipeline'); sys.path.insert(0, '.v2/bin')
import numpy as np, shapely, shapely.ops; from PIL import Image, ImageDraw
import look, straight as S
OUT = os.environ.get('OUT', '/tmp/v2out'); W, H, PER, PICK = (int(os.environ.get(k, d)) for k, d in (('W', 480), ('H', 440), ('PER', 8), ('PICK', 0)))
if len(sys.argv) < 3: print(__doc__); sys.exit()
_, B = look.load(); G = [b for b in B if b['poly'].area > 25]; T = shapely.STRtree([b['poly'] for b in G]); SEEN = json.load(gzip.open('.v2/seen.json.gz'))['p']
PAGES = [(float(m[1]), float(m[2]), m[3]) for f in os.listdir('src/world/book') for m in re.finditer(r"\bat: \[(-?[\d.]+), (-?[\d.]+)\], what: '([^']*)", open('src/world/book/' + f).read())]; PT = shapely.STRtree([shapely.Point(p[0], -p[1]) for p in PAGES])
def frame(px, pz, b):
    """Direction, half width and top of the picture (as slopes) that hold the building."""
    q = np.array([px, -pz]); c = b['poly'].centroid; e = shapely.ops.nearest_points(shapely.Point(q), b['poly'])[1]; at = np.array([(c.x + 2 * e.x) / 3, (c.y + 2 * e.y) / 3]); f = at - q; f /= np.hypot(*f); r = np.array([f[1], -f[0]])
    near = shapely.distance(shapely.Point(q), b['poly']); P = np.array(b['poly'].exterior.coords) - q; k = P @ f; P = P[(k > 1) & (k < near + 9)]; s = (P @ r) / (P @ f)
    m = (s.min() + s.max()) / 2; f2 = f + r * m; f2 /= np.hypot(*f2); hw = min(1.3, (s.max() - s.min()) / 2 + 0.22); top = min(1.5, (b.get('h') or 9) / max(4, near) + 0.12); low = -0.3
    k = max(hw * 2 / W, (top - low) / H); mid = (top + low) / 2; return f2, k * W / 2, mid + k * H / 2, mid - k * H / 2
def photo(i, f, hw, top, low):
    m = S.meta(i); u = m.get('thumb_original_url') if not m['is_pano'] else None; im = np.asarray(Image.open(S.get(m['thumb_2048_url'], f'i_{i}.jpg')).convert('RGB')); h, w = im.shape[:2]
    if not m.get('computed_rotation'): return None
    if S.rot(m['computed_rotation'])[1, 2] > 0.3: im = im[::-1, ::-1]  # the camera hung upside down and its picture has been turned since
    s = hw * 2 / W; u = (np.arange(W) - W / 2) * s; v = top - np.arange(H) * s; F = np.array([*f, 0.0]); R = np.array([f[1], -f[0], 0.0]); D = F + u[None, :, None] * R + v[:, None, None] * np.array([0, 0, 1.0]); C = D @ S.rot(m['computed_rotation']).T
    if m['is_pano']: x = ((np.arctan2(C[..., 0], C[..., 2]) / (2 * math.pi) + 0.5) * w) % w; y = (0.5 - np.arctan2(-C[..., 1], np.hypot(C[..., 0], C[..., 2])) / math.pi) * h; ok = np.ones_like(x, bool)
    else:
        z = np.maximum(C[..., 2], 1e-6); a, b = C[..., 0] / z, C[..., 1] / z; p = (m.get('camera_parameters') or [0.8, 0, 0]) + [0, 0]; r2 = a * a + b * b
        if m.get('camera_type') == 'fisheye': r = np.sqrt(r2) + 1e-9; t = np.arctan(r); d = t / r * (1 + p[1] * t ** 2 + p[2] * t ** 4)
        else: d = np.clip(1 + p[1] * r2 + p[2] * r2 * r2, 0.5, 1.5)
        x = a * d * p[0] * max(w, h) + w / 2; y = b * d * p[0] * max(w, h) + h / 2; ok = (C[..., 2] > 0.05) & (x >= 0) & (x < w - 1) & (y >= 0) & (y < h - 1)
    o = im[np.clip(y, 0, h - 1).astype(int), np.clip(x, 0, w - 1).astype(int)].copy(); o[~ok] = 25; return Image.fromarray(o)
L = [(*map(float, a.split('@')[0].split(',')), [*map(float, a.split('@')[1].split(','))] if '@' in a else None) for a in sys.argv[2:]]; J, V = [], []
def nearest(cx, cz):
    P = [p for f in os.listdir(f'{OUT}/photo') if f.startswith('m_') and all(-60 < c - int(i) * 150 < 210 for c, i in zip((cx, cz), f[2:-5].split('_'))) for p in json.load(open(f'{OUT}/photo/{f}'))]; return sorted((p for p in P if p[5]), key=lambda p: math.hypot(p[0] - cx, p[1] - cz) + max(0, 2021 - int(p[4][:4])) * 2)
for x, z, at in L:
    if at:
        for p in nearest(at[0], at[1])[PICK:PICK + 4]:
            f = np.array([x - p[0], p[1] - z]); d = np.hypot(*f); hw = at[2] if len(at) > 2 else 0.9; top = at[3] if len(at) > 3 else hw * 2 * H / W - 0.3; fr = (f / d, hw, top, top - hw * 2 * H / W)
            try: im = photo(p[3], *fr)
            except Exception as e: print('  not read', p[3], str(e)[:90]); im = None
            if im: break
        else: print('nothing near', at); continue
        J.append((x, z, [p[3], p[4], round(d)], im, 'from %.0f,%.0f' % (p[0], p[1]), '')); V.append([p[0], p[1], float(fr[0][0]), float(-fr[0][1]), *fr[1:]]); continue
    k = T.query(shapely.Point(x, -z), predicate='intersects')
    if not len(k): print('no building at', x, z); continue
    b = G[int(k[0])]; q = b['poly'].representative_point(); v = [a for a in SEEN.get(f'{q.x:.1f},{-q.y:.1f}', []) if a[7]] or SEEN.get(f'{q.x:.1f},{-q.y:.1f}', [])
    if not v: print('no picture of', x, z); continue
    if os.environ.get('AT'): v = [a for l in SEEN.values() for a in l if a[0] == os.environ['AT']][:1]
    for p in v[PICK:] + v[:PICK]:
        try: fr = frame(p[8], p[9], b); im = photo(p[0], *fr)
        except Exception as e: print('  not read', p[0], str(e)[:90]); im = None
        if im: break
    if not im: print('no usable picture of', x, z); continue
    t = b.get('tags') or {}; g = [PAGES[i] for i in PT.query(b['poly'].buffer(0.3), predicate='intersects')]
    J.append((x, z, p, im, f"{t.get('addr:housenumber', '')} {t.get('addr:street', '')} {t.get('name', '')}".strip(), g[0][2] if g else '(no page)')); V.append([p[8], p[9], float(fr[0][0]), float(-fr[0][1]), fr[1], fr[2], fr[3]])
if not J: sys.exit()
json.dump([[*V[i], J[i][2][0], W, H] for i in range(len(J))], open(sys.argv[1].replace('.jpg', '.frames.json'), 'w'))
if os.environ.get('ONLY'):  # only the photos, large
    n = min(int(os.environ.get("COLS", 2)), len(J)); O = Image.new('RGB', (n * (W + 6), math.ceil(len(J) / n) * (H + 18)), (20, 20, 20)); d = ImageDraw.Draw(O)
    for i, j in enumerate(J): X, Y = (i % n) * (W + 6), (i // n) * (H + 18); O.paste(j[3], (X, Y + 16)); d.text((X + 3, Y + 2), f'#{i + 1}  {j[0]},{j[1]}  photo {j[2][1]} {j[2][2]} m   {j[4]}', fill=(255, 230, 120))
    O.save(sys.argv[1], quality=86); print(sys.argv[1], O.size); sys.exit()
g = f'{OUT}/beside-{os.getpid()}'; json.dump(V, open(g + '.json', 'w')); subprocess.run(['node', '.v2/bin/beside.cjs', g, str(W), str(H)], check=True)
for s in range(0, len(J), PER):
    K = J[s:s + PER]; n = 2 if len(K) > 1 else 1; O = Image.new('RGB', (n * (2 * W + 10), math.ceil(len(K) / n) * (H + 34)), (20, 20, 20)); d = ImageDraw.Draw(O)
    for i, (x, z, p, im, ad, what) in enumerate(K):
        X, Y = (i % n) * (2 * W + 10), (i // n) * (H + 34); O.paste(im, (X, Y)); O.paste(Image.open(f'{g}-{s + i}.jpg'), (X + W, Y)); d.text((X + 3, Y + H + 2), f'#{s + i + 1}  {x},{z}  photo {p[1]} {p[2]} m   {ad}', fill=(255, 230, 120)); d.text((X + 3, Y + H + 16), what[:150], fill=(220, 220, 220))
    o = sys.argv[1] if s == 0 else sys.argv[1].replace('.jpg', f'-{s // PER + 1}.jpg'); O.save(o, quality=84); print(o, O.size, ' '.join(f'#{s + i + 1}={k[0]},{k[1]}' for i, k in enumerate(K)))
for i in range(len(J)): os.remove(f'{g}-{i}.jpg')
os.remove(g + '.json')
