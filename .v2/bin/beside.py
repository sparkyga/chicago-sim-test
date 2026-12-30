#!/usr/bin/env python3
"""beside: buildings on a sheet, the street photo above and the game below, both from the very standpoint of the camera with the same upright picture. Photos are looked at, never copied.

  .venv/bin/python .v2/bin/beside.py list part [part …]          every building of these parts with a photo and everything over 55 m2 without one, street by street, both sides in the order of the numbers:
                                                                x,z | address | m2, height, storeys, year | photo date, metres | the page: file:line, or `drawn whole`, or `by rule`      STREET='Broadway|Clark'
  .venv/bin/python .v2/bin/beside.py sheet outdir x,z [x,z …]    sheets of ten (or a file with lines that begin with x,z)      PICK=1 the second best photo instead of the best      GAME=0 only the photos
                                                                Besides the sheets p<number>.jpg is the photo alone in twice the size. URL as for the browser tests; put `slot web` in front. About two seconds a building
Written for flat pictures and 360-degree ones alike; one without an exact turn of the camera is left out and named."""
import glob, gzip, json, math, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path[:0] = ['pipeline', '.v2/bin']
import numpy as np, shapely, look; from PIL import Image, ImageDraw
from straight import get, meta, rot, P_
OUT = os.environ.get('OUT', '/tmp/v2out'); osm, B = look.load(); H = [b for b in B if b['poly'].area > 25]; T = shapely.STRtree([b['poly'] for b in H]); S = json.load(gzip.open('.v2/seen.json.gz'))['p']
if len(sys.argv) < 3: print(__doc__); sys.exit()
def house(x, z):
    k = T.query(shapely.Point(x, -z), predicate='intersects'); return H[int(min(k, key=lambda i: H[int(i)]['poly'].area))] if len(k) else None
def key(b): q = b['poly'].representative_point(); return f'{q.x:.1f},{-q.y:.1f}'
def photos(b): return sorted((p for p in S.get(key(b), []) if p[7]), key=lambda p: (-p[7], 0 if p[5] else 1))
def frame(b, p):
    """Where the camera stands and what part of the upright picture is kept: x, z, direction (east, north), half width, top and low as tangents."""
    g = b['poly']; m = meta(p[0]); c = (m.get('computed_geometry') or m['geometry'])['coordinates']; x, y = P_.transform(c[0], c[1]); o = shapely.Point(x, y); e = shapely.get_point(shapely.shortest_line(o, g), 1); C = g.centroid
    d = max(4.0, shapely.distance(o, g)); a = math.atan2((e.y + C.y) / 2 - y, (e.x + C.x) / 2 - x); L = [((math.atan2(v - y, u - x) - a + math.pi) % (2 * math.pi) - math.pi) for u, v in g.exterior.coords]
    # the part of the outline that one sees: angles up to 55 degrees to each side, its middle is the middle of the picture
    lo, hi = max(-0.95, min(L)), min(0.95, max(L)); a += (lo + hi) / 2; hw = min(1.5, math.tan(min(1.0, (hi - lo) / 2)) + 3.0 / d); h = b.get('h') or 9; top = min(1.9, (h + 1.5 - 2.2) / d); low = -min(0.6, 2.6 / d); return x, -y, math.cos(a), math.sin(a), hw, top, low, m
def upright(p, F, W, HH):
    x, z, fx, fy, hw, top, low, m = F
    if not m.get('computed_rotation'): return None
    im = np.asarray(Image.open(get(m['thumb_2048_url'], f'i_{p[0]}.jpg')).convert('RGB')); h, w = im.shape[:2]; f = np.array([fx, fy, 0.0]); r = np.array([fy, -fx, 0.0]); up = np.array([0, 0, 1.0]); s = max(hw * 2 / W, (top - low) / HH)
    u = (np.arange(W) - W / 2) * s; v = (top + low) / 2 + (HH / 2 - np.arange(HH)) * s; D = f[None, None, :] + u[None, :, None] * r + v[:, None, None] * up; C = D @ rot(m['computed_rotation']).T
    if m.get('camera_type') in ('spherical', 'equirectangular'): px = ((np.arctan2(C[..., 0], C[..., 2]) / (2 * math.pi) + 0.5) * w) % (w - 1); py = np.clip((np.arctan2(C[..., 1], np.hypot(C[..., 0], C[..., 2])) / math.pi + 0.5) * h, 0, h - 1.001); ok = np.ones(px.shape, bool)
    else:
        k = (m.get('camera_parameters') or [0.85, 0, 0]) + [0, 0]; q = np.maximum(1e-3, C[..., 2]); a, b_ = C[..., 0] / q, C[..., 1] / q; t = a * a + b_ * b_
        if m.get('camera_type') == 'fisheye': rr = np.sqrt(t) + 1e-9; th = np.arctan(rr); dd = th / rr * (1 + k[1] * th ** 2 + k[2] * th ** 4)
        else: dd = 1 + k[1] * t + k[2] * t * t
        n = max(w, h); px = k[0] * dd * a * n + w / 2; py = k[0] * dd * b_ * n + h / 2; ok = (C[..., 2] > 0) & (px >= 0) & (px < w - 1) & (py >= 0) & (py < h - 1) & (t < 6); px = np.clip(px, 0, w - 1.001); py = np.clip(py, 0, h - 1.001)
        if ok.mean() < 0.25: return None
    x0, y0 = px.astype(int), py.astype(int); a, b_ = (px - x0)[..., None], (py - y0)[..., None]; x1, y1 = np.minimum(x0 + 1, w - 1), np.minimum(y0 + 1, h - 1)
    o = (im[y0, x0] * (1 - a) + im[y0, x1] * a) * (1 - b_) + (im[y1, x0] * (1 - a) + im[y1, x1] * a) * b_; o[~ok] = 24; return Image.fromarray(o.astype('uint8'))
def address(b): t = b.get('tags') or {}; return t.get('addr:housenumber', ''), re.sub(r'^(North|South|East|West) ', '', t.get('addr:street', ''))
def pages():
    """Where the page of a building stands, by a point in its outline: file:line and the first words of what it is. Pages written as lists count too."""
    f = f'{OUT}/pages.json'; old = os.path.getmtime(f) if os.path.exists(f) else 0
    if any(os.path.getmtime(g) > old for g in glob.glob('src/world/book/*.ts') + ['src/world/hung.ts']): subprocess.run(['node', '.v2/bin/pages.mjs', f], check=True, stdout=subprocess.DEVNULL)
    text = {g: open(g).read().split('\n') for g in glob.glob('src/world/book/*.ts')}; at = {}
    for g, L in text.items():
        for n, l in enumerate(L):
            for m in re.finditer(r'\[(-?\d+(?:\.\d+)?), ?(-?\d+(?:\.\d+)?)[,\]]', l): at.setdefault((float(m[1]), float(m[2])), f'{os.path.basename(g)}:{n + 1}')
    out = {}
    for x, z, made, what, *_ in json.load(open(f))['pages']:
        if (b := house(x, z)): out[key(b)] = f"{at.get((x, z), '?')}{' made' if made else ''} {what[:110]}"
    return out
if sys.argv[1] == 'list':
    from common import PLAY
    num = r'(-?\d+(?:\.\d+)?)'; pts = [(float(m[1]), float(m[2]), os.path.basename(f)[:-3]) for f in glob.glob('.v2/hoods/*.md') if 'towers' not in f and 'parks' not in f for m in re.finditer(r'\[(-?[\d.]+), (-?[\d.]+)\]', open(f).read())]; play = shapely.Polygon(PLAY)
    part = lambda x, z: min(pts, key=lambda a: (a[0] - x) ** 2 + (a[1] - z) ** 2)[2]; PG = pages(); c = f'{OUT}/cleared.json'; subprocess.run(['node', 'tests/tools/cleared.mjs', c], check=True, stdout=subprocess.DEVNULL)
    whole = shapely.union_all([shapely.Polygon([(x, -z) for x, z in r]).buffer(0) for r in json.load(open(c)) if len(r) > 2]); shapely.prepare(whole); rows = []; RE = re.compile(os.environ.get('STREET', '.'))
    WAY = [(g, re.sub(r'^(North|South|East|West) ', '', t['name'])) for _, g, _, t, *_ in osm['lines'] if t.get('highway') in ('primary', 'secondary', 'tertiary', 'residential', 'unclassified') and t.get('name')]; WT = shapely.STRtree([w[0] for w in WAY])
    for b in H:
        g = b['poly']; q = g.centroid
        if g.area < 55 or not play.contains(q) or part(q.x, -q.y) not in sys.argv[2:]: continue
        n, s = address(b)
        if not s: s = WAY[int(WT.nearest(g))][1]
        if not RE.search(s): continue
        k = key(b); p = photos(b); d = whole.intersection(g).area > 0.6 * g.area; m = re.match(r'\d+', n); rows.append((s, int(m[0]) % 2 if m else 2, int(m[0]) if m else 0, f"{k} | {n} {s} | {g.area:.0f} m2 h {b.get('h') or 0:.1f} {b.get('levels') or '-'} fl {b.get('year') or '----'} | {p[0][1] + ' ' + str(p[0][2]) + ' m' if p else 'no photo'} | {'drawn whole ' if d else ''}{PG.get(k, '' if d else 'by rule')}"))
    for r in sorted(rows): print(r[3])
    sys.exit()
o = sys.argv[2]; os.makedirs(o, exist_ok=True); A = []
for a in sys.argv[3:]: A += [m[0] for l in open(a) if (m := re.match(r'-?[\d.]+,-?[\d.]+', l))] if os.path.exists(a) else [a]
W, HH, CO = 400, 400, 5; pick = int(os.environ.get('PICK', 0)); V = []
def one(a):
    b = house(*map(float, a.split(',')))
    if not b: return a, None, None, None, 'no building here'
    v = photos(b)
    for p in v[pick:] + v[:pick]:
        try:
            F = frame(b, p); im = upright(p, F, W * 2, HH * 2)
            if im: im.save(f'{o}/p{A.index(a)}.jpg', quality=88); im = im.resize((W, HH), Image.LANCZOS); return a, b, F[:7], im, f'{p[1]} {p[2]}m'
        except Exception as e: err = str(e)[:60]
    return a, b, None, None, 'no photo with an exact turn' if v else 'no photo'
with ThreadPoolExecutor(6) as X: V = list(X.map(one, A))
J = [(i, *v[2]) for i, v in enumerate(V) if v[2]]
if os.environ.get('GAME') != '0' and J: json.dump({'W': W, 'H': HH, 'V': J, 'out': o}, open(f'{o}/views.json', 'w')); subprocess.run(['node', '.v2/bin/beside.cjs', f'{o}/views.json'], check=True)
L = [i for i, v in enumerate(V) if v[2]]
for i, v in enumerate(V):
    if not v[2]: print(v[0], v[4])
for s in range(0, len(L), 10):
    Q = L[s:s + 10]; R = Image.new('RGB', (CO * (W + 4), math.ceil(len(Q) / CO) * (2 * HH + 40)), (20, 20, 20)); d = ImageDraw.Draw(R)
    for j, i in enumerate(Q):
        a, b, F, im, say = V[i]; x, y = j % CO * (W + 4), j // CO * (2 * HH + 40); n, st = address(b); d.rectangle((x, y, x + W, y + 34), (150, 30, 30) if j % 2 else (30, 60, 150)); d.text((x + 4, y + 3), f"{i}: {n} {st}  {b.get('h') or 0:.0f} m high", fill=(255, 255, 255), font_size=15); d.text((x + 4, y + 20), f'{a}  photo {say}', fill=(255, 255, 255), font_size=12)
        R.paste(im, (x, y + 36)); f = f'{o}/g{i}.jpg'
        if os.path.exists(f): R.paste(Image.open(f), (x, y + 38 + HH))
    f = f'{o}/s{s // 10:02d}.jpg'; R.save(f, quality=86); print(f, f'{Q[0]}-{Q[-1]}')
