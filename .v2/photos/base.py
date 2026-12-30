"""Common to the tools of the photo chain, see .v2/briefs/photos.md: the houses of a part with their front wall, the pictures of Mapillary around them, and a picture made straight on a wall.
No picture ever goes into the repository: everything that is fetched stays in $OUT/photos."""
import collections, concurrent.futures as cf, glob, json, math, os, re, subprocess, sys, threading, time, urllib.error, urllib.parse, urllib.request
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); os.chdir(ROOT); sys.path.insert(0, 'pipeline')
import numpy as np, pyproj, shapely
import look
from common import PLAY
D = os.environ.get('OUT', '/tmp/v2out') + '/photos'; os.makedirs(D + '/tiles', exist_ok=True); os.makedirs(D + '/raw', exist_ok=True)
UA = {'User-Agent': 'Claude-User/1.0 (reads reference photos)', 'Authorization': 'Bearer added-on-the-way'}
P_ = pyproj.Transformer.from_crs('EPSG:4326', '+proj=tmerc +lat_0=41.92 +lon_0=-87.65 +k=1 +x_0=0 +y_0=0 +ellps=GRS80 +units=m +no_defs', always_xy=True)
HAND = 4  # requests at once, no more
SLANT = float(os.environ.get('SLANT', 48))  # how far from the side a flat picture may look at a wall, in degrees: where only cameras rode that look ahead, 66 still shows a front, squeezed

def get(u, tries=4, head=UA, t=90):
    for k in range(tries):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=head), timeout=t).read()
        except urllib.error.HTTPError as e:
            if e.code in (400, 401, 403, 404): raise
            time.sleep(4 * (k + 1))
        except Exception: time.sleep(4 * (k + 1))
    raise OSError('no answer: ' + u[:90])

TILE = 150; F = 'id,computed_geometry,geometry,computed_compass_angle,computed_rotation,captured_at,is_pano,camera_parameters,camera_type,sequence,width,height'
def tile(i, j):
    f = f'{D}/tiles/{i}_{j}.json'
    if os.path.exists(f): return json.load(open(f))
    def ask(x0, y0, x1, y1):
        lo0, la0 = P_.transform(x0, y0, direction='INVERSE'); lo1, la1 = P_.transform(x1, y1, direction='INVERSE')
        d = json.loads(get('https://graph.mapillary.com/images?' + urllib.parse.urlencode({'fields': F, 'bbox': f'{lo0:.6f},{la0:.6f},{lo1:.6f},{la1:.6f}', 'limit': 2000})))['data']
        if len(d) < 1990 or x1 - x0 < 30: return d
        xm, ym = (x0 + x1) / 2, (y0 + y1) / 2; return ask(x0, y0, xm, ym) + ask(xm, y0, x1, ym) + ask(x0, ym, xm, y1) + ask(xm, ym, x1, y1)
    out = []
    for p in ask(i * TILE, j * TILE, (i + 1) * TILE, (j + 1) * TILE):
        g, r = p.get('computed_geometry'), p.get('computed_rotation')
        if not g or not r or not p.get('width'): continue
        x, y = P_.transform(*g['coordinates']); out.append([round(x, 2), round(y, 2), p['id'], time.strftime('%Y-%m-%d', time.gmtime(p['captured_at'] / 1000)), int(bool(p.get('is_pano'))), [round(v, 5) for v in r], p.get('camera_parameters') or [], p.get('camera_type') or '', p['width'], p['height'], p['sequence'], p.get('computed_compass_angle') or 0])
    json.dump(out, open(f, 'w')); return out

class Pics:
    """All pictures around the given houses."""
    def __init__(s, polys, reach=45):
        T = sorted({(i, j) for g in polys for a, b, c, d in [g.bounds] for i in range(math.floor((a - reach) / TILE), math.floor((c + reach) / TILE) + 1) for j in range(math.floor((b - reach) / TILE), math.floor((d + reach) / TILE) + 1)})
        with cf.ThreadPoolExecutor(HAND) as X: L = list(X.map(lambda t: tile(*t), T))
        s.all = [p for l in {p[2]: p for l in L for p in l}.values() for p in [l]]; s.tree = shapely.STRtree(shapely.points([(p[0], p[1]) for p in s.all]))
    def near(s, g, r): return [s.all[i] for i in s.tree.query(g, predicate='dwithin', distance=r)]

def upright(p):
    """World to camera. Flat pictures that were taken upside down come turned round already."""
    R = rot(p[5]); return np.diag([-1, -1, 1]) @ R if not p[4] and R[1, 2] > 0.3 else R
def rot(r):
    r = np.array(r, float); a = np.linalg.norm(r)
    if a < 1e-9: return np.eye(3)
    k = r / a; K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); return np.eye(3) + math.sin(a) * K + (1 - math.cos(a)) * K @ K

# ------------------------------------------------------------------ houses
class House: pass
_L = None
def city():
    global _L
    if _L is None:
        osm, B = look.load(); H = [b for b in B if b['poly'].area > 25]; _L = osm, H, shapely.STRtree([b['poly'] for b in H])
    return _L
def hoods(): return [(float(m[1]), float(m[2]), os.path.basename(f)[:-3]) for f in sorted(glob.glob('.v2/hoods/*.md')) if 'towers' not in f and 'parks' not in f for m in re.finditer(r'\[(-?[\d.]+), (-?[\d.]+)\]', open(f).read())]
def front(b):
    """The wall that the game calls the front: its ends as one sees them from the street, left first, and the way it looks."""
    f = (b.get('flags') or {}).get((0, 0, 0)); part = b['parts'][0][0][0] if b.get('parts') else b['poly']; C = list(part.exterior.coords)
    if f is None or len(f) < len(C) - 1: return None
    E = [(C[i], C[i + 1], math.dist(C[i], C[i + 1])) for i in range(len(C) - 1) if (int(f[i]) & 7) == 6] or [(C[i], C[i + 1], math.dist(C[i], C[i + 1])) for i in range(len(C) - 1) if (int(f[i]) & 3) == 2]
    if not E: return None
    (ax, ay), (bx, by), l = max(E, key=lambda e: e[2]); ux, uy = (bx - ax) / l, (by - ay) / l; nx, ny = uy, -ux
    if part.buffer(0.01).contains(shapely.Point((ax + bx) / 2 + nx * 0.3, (ay + by) / 2 + ny * 0.3)): nx, ny = -nx, -ny
    lx, ly = -ny, nx  # looking along -n, right is (-n) turned clockwise: (-ny, nx)
    R = (lx, ly); m = ((ax + bx) / 2, (ay + by) / 2); near = shapely.Polygon([(m[0] + R[0] * u + nx * v, m[1] + R[1] * u + ny * v) for u, v in ((-90, 5), (90, 5), (90, -7), (-90, -7))]).intersection(part); near = max(getattr(near, 'geoms', [near]), key=lambda g: g.distance(shapely.Point(m)) < 1 and g.area); W = [(p[0] - m[0]) * R[0] + (p[1] - m[1]) * R[1] for p in near.exterior.coords]  # the first metres of the house as wide as they are, with bays and what steps back
    return dict(m=m, n=(nx, ny), r=R, u0=min(W), u1=max(W))

# ------------------------------------------------------------------ pictures
LEAF = {1: 0, 2: 0, 3: 0, 4: 1, 11: 2, 12: 0, 5: 5, 10: 7}  # how much trees hide, by month; 9 for summer
def sight(p, h, b, H, T):
    """How good is this picture for this front? Less is better, None if it cannot be seen."""
    m, n, r = h['m'], h['n'], h['r']; dx, dy = p[0] - m[0], p[1] - m[1]; out = dx * n[0] + dy * n[1]; along = dx * r[0] + dy * r[1]; w = h['u1'] - h['u0']; mid = (h['u0'] + h['u1']) / 2; along -= mid
    if out < 5 or out > 42: return None
    slant = math.degrees(math.atan2(abs(along), out))
    if slant > (48 if p[4] else SLANT): return None
    if not p[4]:  # a flat picture has to hold the front
        R = upright(p); q = R @ np.array([m[0] + r[0] * mid - p[0], m[1] + r[1] * mid - p[1], 0.0]); f = (p[6] or [0.7])[0]
        if q[2] <= 0 or abs(q[0] / q[2]) * f > (0.42 if SLANT < 50 else 0.46) or p[7] not in ('perspective', 'fisheye', 'brown'): return None
        half = min(math.hypot(out, along), 60); need = math.atan2(w / 2, half); have = 0.5 / f if p[7] != 'fisheye' else 0.5 / f
        if need > have * 0.8: return None
    clear = 0
    for t in (0.12, 0.5, 0.88):
        e = (m[0] + r[0] * (h['u0'] + w * t) + n[0] * 0.4, m[1] + r[1] * (h['u0'] + w * t) + n[1] * 0.4); l = shapely.LineString([p[:2], e]); clear += not any(H[int(i)] is not b and H[int(i)]['poly'].area > 25 for i in T.query(l, predicate='intersects'))
    if clear < 2: return None
    y, mo = int(p[3][:4]), int(p[3][5:7]); px = p[8] / 360 if p[4] else p[8] * (p[6] or [0.7])[0] * math.pi / 180
    fine = math.degrees(w / math.hypot(out, along)) * px  # pixels the front is wide
    return (0 if p[4] else 18 if p[3] != '2019-07-15' else 60) + LEAF.get(mo, 9) * 1.6 + max(0, 2024 - y) * 2.2 + slant * 0.4 + max(0, slant - 26) * 1.5 + max(0, 230 - fine) * 0.05 + (3 - clear) * 8 + max(0, 9 - out) * 1.5

def raw(p):
    from PIL import Image
    f = f'{D}/raw/{p[2]}.jpg'
    if not os.path.exists(f) or not os.path.getsize(f):
        u = json.loads(get(f'https://graph.mapillary.com/{p[2]}?fields=thumb_original_url'))['thumb_original_url']; d = get(u, head={'User-Agent': UA['User-Agent']}); open(f + '.part', 'wb').write(d); os.replace(f + '.part', f)
    return np.asarray(Image.open(f).convert('RGB'))

def straight(a, p, h, ground, top, size, side=0.3, eye=2.4, foot=1.6, sky=2.2, shift=0.0):
    """The front as an elevation: made straight on the plane of the wall. Returns the picture, pixels a metre, and where its middle and the ground are."""
    W, Hh = size; m, n, r = h['m'], h['n'], h['r']; w = h['u1'] - h['u0']; mid = (h['u0'] + h['u1']) / 2; wide = max(w * (1 + 2 * side), 10); tall = top + foot + sky; s = min(W / wide, Hh / tall); wide, tall = W / s, Hh / s
    U = mid - shift + (np.arange(W) + 0.5) / s - wide / 2; Y = -foot + tall - (np.arange(Hh) + 0.5) / s
    UU, YY = np.meshgrid(U, Y); vx = m[0] + r[0] * UU - p[0]; vy = m[1] + r[1] * UU - p[1]; vz = YY - eye
    R = upright(p); X = R[0, 0] * vx + R[0, 1] * vy + R[0, 2] * vz; Yc = R[1, 0] * vx + R[1, 1] * vy + R[1, 2] * vz; Z = R[2, 0] * vx + R[2, 1] * vy + R[2, 2] * vz
    ih, iw = a.shape[:2]
    if p[4]: x = (0.5 + np.arctan2(X, Z) / (2 * math.pi)) * iw - 0.5; y = (0.5 + np.arctan2(Yc, np.hypot(X, Z)) / math.pi) * ih - 0.5; bad = None
    else:
        k = (list(p[6]) + [0, 0, 0])[:3]; bad = Z <= 0.01; Z = np.where(bad, 1, Z); xn, yn = X / Z, Yc / Z
        if p[7] == 'fisheye': q = np.hypot(xn, yn) + 1e-9; th = np.arctan(q); t2 = th * th; f = k[0] * th * (1 + k[1] * t2 + k[2] * t2 * t2) / q
        else: q = xn * xn + yn * yn; f = k[0] * (1 + k[1] * q + k[2] * q * q)
        L = max(iw, ih); x = xn * f * L + iw / 2 - 0.5; y = yn * f * L + ih / 2 - 0.5
        bad = bad | (x < 0) | (y < 0) | (x > iw - 1) | (y > ih - 1)
    x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); fx = (x - x0)[..., None]; fy = (y - y0)[..., None]; g = lambda yy, xx: a[np.clip(yy, 0, ih - 1), xx % iw if p[4] else np.clip(xx, 0, iw - 1)].astype(np.float32)
    o = (g(y0, x0) * (1 - fx) + g(y0, x0 + 1) * fx) * (1 - fy) + (g(y0 + 1, x0) * (1 - fx) + g(y0 + 1, x0 + 1) * fx) * fy
    if bad is not None: o[bad] = 40
    return np.clip(o, 0, 255).astype(np.uint8), s, wide, tall, foot
