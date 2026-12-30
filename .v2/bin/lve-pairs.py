#!/usr/bin/env python3
"""pairs: streets on sheets, every building as a pair: left the street photo, right the game from the same spot with the same lens. To look at while building, never to copy into the game.

  .venv/bin/python .v2/bin/lve-pairs.py DIR part "STREET RE" …      sheets DIR/01.jpg … of eight pairs, both sides of each street in the order of the numbers (odd, then even), and DIR/list.txt: n | x,z | address | height, storeys, year | page
  AT="x,z x,z"  only these buildings, in this order.   NTH=1 the second best picture, 2 the third.   ONLY=n,n…  only these numbers of the list (sheets are named o0-00.jpg …, the 0 is NTH)
  BIG=name  only the photos, large, three in a row, as DIR/name.jpg, GRID=1 with metres over the street and tenths of the front on them.  PER=8, W=470 H=420 size of a picture, SEASON=winter"""
import gzip, json, math, os, re, subprocess, sys, glob
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path[:0] = ['pipeline', '.v2/bin']
if len(sys.argv) < 2: print(__doc__); sys.exit()
import numpy as np, shapely, look; from PIL import Image, ImageDraw; from common import PLAY
from concurrent.futures import ThreadPoolExecutor
import straight
D = sys.argv[1]; os.makedirs(D, exist_ok=True); W, H, PER, NTH = (int(os.environ.get(k, v)) for k, v in (('W', 470), ('H', 420), ('PER', 8), ('NTH', 0))); OUT = os.environ.get('OUT', '/tmp/v2out'); W0 = W
S = json.load(gzip.open('.v2/seen.json.gz'))['p']; osm, B = look.load(); play = shapely.Polygon(PLAY); K = {}
for b in B:
    if b['poly'].area < 55 or not play.contains(b['poly'].centroid): continue
    q = b['poly'].representative_point(); K[f'{q.x:.1f},{-q.y:.1f}'] = b
f = f'{OUT}/full.json'; old = os.path.getmtime(f) if os.path.exists(f) else 0
if any(os.path.getmtime(g) > old for g in glob.glob('src/world/book/*.ts')): subprocess.run(['node', '.v2/bin/pages.mjs', f, 'full'], check=True, stdout=subprocess.DEVNULL)
G = json.load(open(f))['full']; T = shapely.STRtree([shapely.Point(p['at'][0], -p['at'][1]) for p in G])
def page(b): k = T.query(b['poly'], predicate='intersects'); return G[int(min(k))] if len(k) else None
if os.environ.get('AT'): xy = {k: eval(k) for k in K}; L = [min(xy, key=lambda k: math.dist(xy[k], eval(a))) for a in os.environ['AT'].split()]
else:
    pts = [(float(m[1]), float(m[2]), os.path.basename(g)[:-3]) for g in glob.glob('.v2/hoods/*.md') if 'towers' not in g and 'parks' not in g for m in re.finditer(r'\[(-?[\d.]+), (-?[\d.]+)\]', open(g).read())]; part = lambda x, z: min(pts, key=lambda a: (a[0] - x) ** 2 + (a[1] - z) ** 2)[2]; L = []
    for i, r in enumerate(sys.argv[3:]):
        for k, b in K.items():
            t = b.get('tags') or {}; n = re.match(r'\d+', t.get('addr:housenumber', '')); c = b['poly'].centroid
            if n and re.search(r, t.get('addr:street', '')) and S.get(k) and S[k][0][7] and part(c.x, -c.y) == sys.argv[2]: L.append((i, 1 - int(n[0]) % 2, int(n[0]), k))
    L = [l[3] for l in sorted(L)]
def shot(k):
    """camera, aim and frame: what the photo and the game share"""
    b = K[k]; v = (S.get(k) or [])[NTH:NTH + 1]
    if not v: return None
    p = v[0]; x, z = eval(k); t = max(0.0, 1 - 4 / max(4.1, math.hypot(x - p[8], z - p[9]))); ax, az = p[8] + (x - p[8]) * t, p[9] + (z - p[9]) * t; d = math.hypot(ax - p[8], az - p[9]); q = shapely.Point(p[8], -p[9])
    e = shapely.ops.nearest_points(q, b['poly'])[1]; d = max(4, math.hypot(e.x - p[8], -e.y - p[9])); rx, ry = (-(az - p[9]), -(ax - p[8])); l = math.hypot(ax - p[8], az - p[9]); fx, fy = (ax - p[8]) / l, -(az - p[9]) / l
    u = []
    for c in b['poly'].exterior.coords:
        dx, dy = c[0] - p[8], c[1] + p[9]; f = dx * fx + dy * fy; r = dx * fy - dy * fx
        if 0 < f < d + 7: u.append(r / f)
    a, z_ = (min(u), max(u)) if u else (-.5, .5); m = max(-.6, min(.6, (a + z_) / 2)); hw = max(3.2 / d, min(1.35, (z_ - a) / 2 + 2.2 / d)); turn = math.atan(m); cx, cy = fx * math.cos(turn) + fy * math.sin(turn), fy * math.cos(turn) - fx * math.sin(turn)
    top = min(1.75, ((b.get('h') or 8) + 3.6 - 2.2) / d); low = -min(0.6, 2.6 / d); s = max(hw * 2 / W, (top - low) / H); return dict(k=k, id=p[0], date=p[1], pano=p[5], off=p[4], fov=p[6], x=p[8], z=p[9], fx=cx, fz=-cy, s=s, mid=(top + low) / 2, d=round(d))
import shapely.ops
def wall_of(b, s):
    """The side of the outline that looks at the camera, left end first: the longest of those square to it."""
    g = b['poly'].simplify(.3).exterior; g = g if g.is_ccw else shapely.LinearRing(g.coords[::-1]); c = g.coords; best = None
    for (ax, ay), (bx, by) in zip(c[:-1], c[1:]):
        l = math.hypot(bx - ax, by - ay); nx, ny = (by - ay) / l, -(bx - ax) / l; mx, my = (ax + bx) / 2 - s['x'], (ay + by) / 2 + s['z']; f = -(nx * mx + ny * my); face = -(nx * s['fx'] - ny * s['fz'])
        if f > 1 and face > 0.5 and (best is None or l * face - 0.35 * f > best[0]): best = (l * face - 0.35 * f, (ax, ay), (bx, by))
    return best and best[1:]
def grid(im, s, b, w, h):
    """Metres over the street and tenths of the front drawn on the photo, for measuring."""
    e = wall_of(b, s)
    if not e: return
    d = ImageDraw.Draw(im); k = s['s'] * W0 / w; g0 = b.get('gmed') or 0
    def px(t, y): X, Y = e[0][0] + (e[1][0] - e[0][0]) * t - s['x'], e[0][1] + (e[1][1] - e[0][1]) * t + s['z']; f = X * s['fx'] - Y * s['fz']; r = -X * s['fz'] - Y * s['fx']; return (w / 2 + r / max(.5, f) / k, h / 2 - ((y - 2.2) / max(.5, f) - s['mid']) / k)
    for y in range(0, int(b.get('h') or 8) + 4): d.line([px(0, y), px(1, y)], fill=(255, 255, 0) if y % 3 == 0 else (90, 200, 255), width=1); d.text(px(0, y), str(y), fill=(255, 255, 255), font_size=11); d.text(px(.97, y), str(y), fill=(255, 255, 255), font_size=11)
    for t in range(11): d.line([px(t / 10, 0), px(t / 10, (b.get('h') or 8) + 3)], fill=(255, 80, 80) if t % 5 == 0 else (255, 170, 170), width=1); d.text(px(t / 10, 0), f'.{t}', fill=(255, 120, 120), font_size=12)
def photo(s, w=None, h=None):
    if not s: return None
    w, h = w or W, h or H; m = straight.meta(s['id'])
    if not m.get('computed_rotation') or m.get('camera_type') not in ('spherical', 'equirectangular'):
        im = Image.open(straight.get(m['thumb_2048_url'], f"i_{s['id']}.jpg")).convert('RGB'); iw, ih = im.size; off, fov = s['off'], s['fov']; c = iw / 2 + (off / (fov / 2) if fov > 100 else math.tan(math.radians(off)) / math.tan(math.radians(fov / 2))) * iw / 2
        q = iw * 0.55; x0 = min(max(0, c - q / 2), iw - q); im = im.crop((int(x0), int(ih * .05), int(x0 + q), int(ih * .92))); ImageDraw.Draw(im).line([(c - x0, 0), (c - x0, 30)], fill=(255, 0, 0), width=6); im.thumbnail((w, h)); O = Image.new('RGB', (w, h)); O.paste(im, (0, 0)); return O
    im = np.asarray(Image.open(straight.get(m['thumb_2048_url'], f"i_{s['id']}.jpg")).convert('RGB')); ih, iw = im.shape[:2]; f = np.array([s['fx'], -s['fz'], 0.0]); r = np.array([f[1], -f[0], 0.0]); k = s['s'] * W0 / w; u = (np.arange(w) - w / 2) * k; v = s['mid'] + (h / 2 - np.arange(h)) * k
    C = (f[None, None, :] + u[None, :, None] * r + v[:, None, None] * np.array([0, 0, 1.0])) @ straight.rot(m['computed_rotation']).T; lo = np.arctan2(C[..., 0], C[..., 2]); la = np.arctan2(-C[..., 1], np.hypot(C[..., 0], C[..., 2])); px = ((lo / (2 * math.pi) + 0.5) * iw) % iw; py = np.clip((0.5 - la / math.pi) * ih, 0, ih - 1.001)
    x0 = px.astype(int) % iw; y0 = py.astype(int); a = (px - np.floor(px))[..., None]; b = (py - y0)[..., None]; x1 = (x0 + 1) % iw; y1 = np.minimum(y0 + 1, ih - 1); return Image.fromarray(((im[y0, x0] * (1 - a) + im[y0, x1] * a) * (1 - b) + (im[y1, x0] * (1 - a) + im[y1, x1] * a) * b).astype('uint8'))
if __name__ == '__main__':
    def told(b):
        p = page(b)
        if not p: return 'NO PAGE'
        return ('MADE ' if p.get('made') else '') + json.dumps({a: (hex(c) if a in ('wall', 'side', 'roof', 'box') else c) for a, c in p.items() if a not in ('at', 'made', 'part')}, ensure_ascii=False)
    with open(f'{D}/list.txt', 'w') as f:
        for i, k in enumerate(L):
            b = K[k]; t = b.get('tags') or {}; f.write(f"{i} | {k} | {t.get('addr:housenumber', '')} {t.get('addr:street', '')} {t.get('name', '')} | {b.get('h') or 0:.1f} m, {b.get('levels') or '-'} fl, {b.get('year') or '----'} | {told(b)}\n")
    N = [int(a) for a in os.environ['ONLY'].split(',')] if os.environ.get('ONLY') else range(len(L)); N = [n for n in N if S.get(L[n])]; shots = {n: shot(L[n]) for n in N}; N = [n for n in N if shots[n]]
    if os.environ.get('BIG'):  # photos alone, large, three in a row, for drawing by hand: BIG=name writes DIR/name.jpg
        c = min(3, len(N)); O = Image.new('RGB', (c * (W + 4), -(-len(N) // c) * (H + 18)), (20, 20, 20)); d = ImageDraw.Draw(O)
        for i, n in enumerate(N): x, y = i % c * (W + 4), i // c * (H + 18); im = photo(shots[n]); os.environ.get('GRID') and grid(im, shots[n], K[L[n]], W, H); O.paste(im, (x, y + 18)); d.text((x + 4, y + 2), f"#{n} {(K[L[n]].get('tags') or {}).get('addr:housenumber', '')}  {L[n]}  {shots[n]['date']}", fill=(255, 255, 90), font_size=13)
        O.save(f"{D}/{os.environ['BIG']}.jpg", quality=88); sys.exit()
    os.makedirs(f'{D}/g', exist_ok=True); json.dump([dict(n=n, out=f'{D}/g/{n}.jpg', **shots[n]) for n in N], open(f'{D}/shots.json', 'w')); game = subprocess.Popen(['node', '.v2/bin/lve-pairs.cjs', f'{D}/shots.json', str(W), str(H)])
    def load(s):  # the photos come in while the game draws
        f = f"{OUT}/photo/c_{s['id']}_{s['k']}_{W}x{H}.jpg"
        try:
            if not os.path.exists(f): photo(s).save(f, quality=92)
        except Exception as e: print('no photo', s['id'], str(e)[:80])
    with ThreadPoolExecutor(3) as ex: list(ex.map(load, [s for s in shots.values() if s]))
    if game.wait(): sys.exit('the game drew nothing')
    for s in range(0, len(N), PER):
        O = Image.new('RGB', ((W * 2 + 12) * 2, (H + 20) * ((min(PER, len(N) - s) + 1) // 2)), (20, 20, 20)); d = ImageDraw.Draw(O)
        for i, n in enumerate(N[s:s + PER]):
            x, y = (i % 2) * (W * 2 + 12), (i // 2) * (H + 20); t = K[L[n]].get('tags') or {}; d.text((x + 4, y + 3), f"#{n}  {t.get('addr:housenumber', '')} {t.get('addr:street', '')}   {L[n]}   photo {shots[n]['date']} {shots[n]['d']} m  |  right: game", fill=(255, 255, 90), font_size=14)
            try: q = f"{OUT}/photo/c_{shots[n]['id']}_{shots[n]['k']}_{W}x{H}.jpg"; O.paste(Image.open(q) if os.path.exists(q) else photo(shots[n]), (x, y + 20))
            except Exception as e: d.text((x + 4, y + 40), str(e)[:60])
            if os.path.exists(g := f'{D}/g/{n}.jpg'): O.paste(Image.open(g), (x + W + 2, y + 20))
        O.save(f"{D}/{('o' + str(NTH) + '-') if os.environ.get('ONLY') else ''}{s // PER:02d}.jpg", quality=86)
    print(len(L), 'buildings,', len(N), 'pairs in', D)
