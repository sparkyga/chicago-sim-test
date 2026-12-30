#!/usr/bin/env python3
"""beside: houses of a street in walking order, each with its street photo above the same house in the game, seen from the same place through the same frame.

  .venv/bin/python .v2/bin/beside.py outdir "West North Avenue" [S|N|E|W]      sheets of ten; a side is the side of the street the houses stand on
  .venv/bin/python .v2/bin/beside.py outdir X,Z [X,Z …]                        these houses only
  FROM=0 TO=40 (a piece)   BOX=x0,x1,z0,z1 (only inside)   K=1 (the second best picture instead of the best)   YEAR=2019   GAME=1 (only the game's half again, photos from the last run)   SEASON=winter
Needs `game-up`. Writes outdir/NN.jpg, and outdir/index.txt: number | x,z | address | year of the photo | page of the book. The camera of a photo may be off by some metres: check with the neighbours."""
import concurrent.futures as F, glob, gzip, json, math, os, re, subprocess, sys
if len(sys.argv) < 3: print(__doc__); sys.exit()
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); os.chdir(ROOT); sys.path[:0] = ['pipeline', '.v2/bin']
import numpy as np, shapely; from PIL import Image, ImageDraw
import look, straight, frames
O, K, W, H = sys.argv[1], int(os.environ.get('K', 0)), 384, 344; os.makedirs(O + '/g', exist_ok=True)
G, T, L = frames.G, frames.T, []
def at(x, z): k = T.query(shapely.Point(x, -z), predicate='intersects'); return G[int(k[0])] if len(k) else None
if re.match(r'-?[\d.]+,-?[\d.]+$', sys.argv[2]): P = [tuple(map(float, a.split(','))) for a in sys.argv[2:]]
else:
    P = []; side = sys.argv[3] if len(sys.argv) > 3 else ''
    for b in G:
        if (b['tags'] or {}).get('addr:street') != sys.argv[2]: continue
        q = b['poly'].representative_point()
        if b['poly'].area < 55 or (b['tags'] or {}).get('building') in ('garage', 'garages', 'shed'): continue
        n = int((re.match(r'\d+', b['tags'].get('addr:housenumber', '0')) or [0])[0]); odd = {'S': 1, 'N': 0, 'E': 1, 'W': 0}.get(side)
        if odd is None or n % 2 == odd: P.append((q.x, -q.y, n))
    P.sort(key=lambda p: (p[2] % 2, p[2]))
    if any(p for p in P): xs = os.environ.get('BOX'); P = [p for p in P if not xs or (lambda b: b[0] <= p[0] <= b[1] and b[2] <= p[1] <= b[3])(list(map(float, xs.split(','))))]
P = P[int(os.environ.get('FROM', 0)):int(os.environ.get('TO', 9999))]
subprocess.run(['node', '.v2/bin/pages.mjs', O + '/pages.json'], check=True, stdout=subprocess.DEVNULL); PG = json.load(open(O + '/pages.json'))['pages']; PT = shapely.STRtree([shapely.Point(p[0], -p[1]) for p in PG])
for p in P:
    b = at(p[0], p[1])
    if not b: continue
    q = b['poly'].representative_point(); v = frames.best(b, since=os.environ.get('YEAR', '2017'))
    if not v: continue
    i = PT.query(b['poly'].buffer(0.3), predicate='intersects')
    t = b['tags'] or {}; L.append(dict(b=b, v=v, x=round(q.x, 1), z=round(-q.y, 1), who=f"{t.get('addr:housenumber', '')} {t.get('addr:street', '')}".strip(), page=(PG[int(min(i))][3] if len(i) else '')))
def frame(b, a):
    """How the house stands in the frame of one picture: the same rays are used for the game."""
    g = b['poly']; cx, cz = a[8], a[9]; pts = a[10]; c = g.centroid; b0 = math.atan2(c.x - cx, c.y + cz); A = [(math.atan2(x - cx, y + cz) - b0 + math.pi * 3) % (2 * math.pi) - math.pi for x, y in pts]; t0 = b0 + (min(A) + max(A)) / 2; f = (math.sin(t0), math.cos(t0))
    near = max(4, min(math.hypot(x - cx, y + cz) for x, y in pts)); m = 0; hw = min(1.25, max(math.tan(min(1.2, (max(A) - min(A)) / 2)) * 1.25, 5.5 / near)); high = b.get('h') or 8
    top = min(1.7, (high + 1.8 - 2.2) / near); low = -min(0.5, 2.8 / near); return dict(pic=a, cx=cx, cz=cz, yaw=math.atan2(-f[0], f[1]), f=f, m=m, s=max(hw * 2 / W, (top - low) / H), mid=(top + low) / 2)
def rays(l, M_, step=1):
    """Where each ray of the frame meets the picture, in parts of its width and height; nan outside."""
    a = l['pic']; w, h = M_.get('width') or 2048, M_.get('height') or 1536; R = straight.rot(M_['computed_rotation']); x = np.arange(0, W, step); y = np.arange(0, H, step)
    u = l['m'] + (x - W / 2) * l['s']; v = l['mid'] + (H / 2 - y) * l['s']; f = np.array([*l['f'], 0.0]); r = np.array([f[1], -f[0], 0.0]); C = (f[None, None, :] + u[None, :, None] * r + v[:, None, None] * np.array([0, 0, 1.0])) @ R.T
    if a[5]: return ((np.arctan2(C[..., 0], C[..., 2]) / (2 * math.pi) + 0.5) % 1), 0.5 + np.arctan2(C[..., 1], np.hypot(C[..., 0], C[..., 2])) / math.pi
    k = M_.get('camera_parameters') or [0.85, 0, 0]; zz = np.where(C[..., 2] > 0.05, C[..., 2], np.nan); xn, yn = C[..., 0] / zz, C[..., 1] / zz; M = max(w, h)
    if M_.get('camera_type') == 'fisheye': rr = np.hypot(xn, yn) + 1e-9; th = np.arctan(rr); q = th * (1 + k[1] * th ** 2 + k[2] * th ** 4) / rr
    else: rr = xn ** 2 + yn ** 2; q = np.where(rr < 2.5, 1 + k[1] * rr + k[2] * rr ** 2, np.nan)
    px, py = 0.5 + xn * q * k[0] * M / w, 0.5 + yn * q * k[0] * M / h; bad = ~((px >= 0) & (px < 1) & (py >= 0) & (py < 1)); px, py = np.where(bad, np.nan, px), np.where(bad, np.nan, py)
    return (1 - px, 1 - py) if R[1][2] > 0.5 else (px, py)  # a camera hung upside down: its pictures are kept turned upright, its rotation is not
def pick(l):
    """The picture that has most of the house, new ones first where it is even."""
    best = None
    for n, a in enumerate(l['v'][K:]):
        q = {**l, **frame(l['b'], a)}
        try:
            m_ = straight.meta(a[0]); 
            if not m_.get('computed_rotation'): continue
            px, _ = rays(q, m_, 16); sc = float(np.mean(~np.isnan(px[:, 5:-5]))) - n * 0.06
        except Exception as e: print('pick', a[0], str(e)[:80], file=sys.stderr); continue
        if not best or sc > best[0]: best = (sc, q, m_)
    return best
def photo(l):
    a = l['pic']
    try:
        im = np.asarray(Image.open(straight.get(l['meta']['thumb_2048_url'], f'i_{a[0]}.jpg')).convert('RGB')); h, w = im.shape[:2]; px, py = rays(l, l['meta']); bad = np.isnan(px) | np.isnan(py)
        o = im[np.clip(np.nan_to_num(py) * h, 0, h - 1).astype(int), np.clip(np.nan_to_num(px) * w, 0, w - 1).astype(int)]; o[bad] = (40, 40, 60); return Image.fromarray(o)
    except Exception as e: print('photo', l['x'], l['z'], str(e)[:90], file=sys.stderr); return None
with F.ThreadPoolExecutor(4) as X: Z = list(X.map(pick, L))
L = [{**z[1], 'meta': z[2], 'cover': z[0]} for z in Z if z]
if not os.environ.get('GAME'):
    with F.ThreadPoolExecutor(4) as X:
        for n, im in enumerate(X.map(photo, L)): (im or Image.new('RGB', (W, H), (70, 0, 0))).save(f'{O}/g/p{n}.png')
json.dump([[l['cx'], l['cz'], l['yaw'], l['m'], l['mid'], l['s']] for l in L], open(O + '/g/spots.json', 'w'))
subprocess.run(['node', '.v2/bin/beside.cjs', O + '/g', str(W), str(H)], check=True)
FACT = {}
for f in glob.glob(os.environ.get('OUT', '/tmp/v2out') + '/w/facts.txt'):
    for l in open(f): FACT[l.split(' | ')[0]] = l
with open(O + '/index.txt', 'w') as f:
    for n, l in enumerate(L): f.write(f"{n} | {l['x']},{l['z']} | {l['who']} | {l['pic'][1]} | {l['page'][:140]} | {' | '.join(FACT.get(str(l['x']).removesuffix('.0') + ',' + str(l['z']).removesuffix('.0'), '').strip().split(' | ')[2:6])[:420]}\n")
for k in range(0, len(L), 10):
    A = Image.new('RGB', ((W + 4) * 5, (H * 2 + 24) * 2), (15, 15, 15)); d = ImageDraw.Draw(A)
    for j, l in enumerate(L[k:k + 10]):
        x, y = (j % 5) * (W + 4), (j // 5) * (H * 2 + 24); d.text((x + 3, y + 3), f"{k + j}  {l['who']}  {l['pic'][1][:7]}  {l['x']},{l['z']}", fill=(255, 255, 120)); A.paste(Image.open(f'{O}/g/p{k + j}.png'), (x, y + 16)); A.paste(Image.open(f'{O}/g/g{k + j}.jpg'), (x, y + 18 + H))
    A.save(f'{O}/{k // 10:02d}.jpg', quality=82)
print(len(L), 'houses', O)
