"""frames: which pictures of Mapillary have the whole front of a building in the frame. `photo` takes the nearest ones, and a camera that looks along the street has a house beside it cut off;
here every picture within 48 m counts by how large, how square and how complete it shows the walls that face it. best(building, n) -> pictures as in seen.json: [id, date, metres, 0, off, pano, fov, 1, x, z, points of its walls that are seen]
  .venv/bin/python .v2/bin/frames.py X0 X1 Z0 Z1      asks for all squares of this box once (kept in $OUT/photo), four at a time"""
import concurrent.futures as F, json, math, os, sys, time, urllib.parse, urllib.request
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path[:0] = ['pipeline', '.v2/bin']
import numpy as np, shapely, look, straight
R, TILE, UA = straight.R, 150, straight.UA; CACHE = {}
def ll(x, z): lo, la = straight.P_.transform(x, -z, direction='INVERSE'); return la, lo
def square(i, j):
    f = f'{R}/m_{i}_{j}.json'
    if (i, j) in CACHE: return CACHE[i, j]
    if not os.path.exists(f):
        la0, lo0 = ll(i * TILE, (j + 1) * TILE); la1, lo1 = ll((i + 1) * TILE, j * TILE); out = []
        u = 'https://graph.mapillary.com/images?' + urllib.parse.urlencode({'fields': 'id,computed_geometry,geometry,computed_compass_angle,compass_angle,captured_at,is_pano,camera_parameters,camera_type', 'bbox': f'{lo0:.6f},{la0:.6f},{lo1:.6f},{la1:.6f}', 'limit': 2000})
        for t in range(4):
            try: d = json.load(urllib.request.urlopen(urllib.request.Request(u, headers={**UA, 'Authorization': 'Bearer added-on-the-way'}), timeout=60)); break
            except Exception as e: time.sleep(3 * (t + 1)); d = None
        if d is None: print('square', i, j, 'not read', file=sys.stderr); return []
        for p in d.get('data', []):
            g = p.get('computed_geometry') or p.get('geometry'); c = p.get('computed_compass_angle'); c = p.get('compass_angle') if c is None else c
            if not g or c is None: continue
            x, y = straight.P_.transform(*g['coordinates'][:2]); k = p.get('camera_parameters') or []; fov = 360 if p.get('is_pano') else math.degrees(2 * math.atan(0.5 / k[0])) if k and k[0] else 66
            out.append([round(x, 1), round(-y, 1), round(c, 1), p['id'], time.strftime('%Y-%m-%d', time.gmtime((p.get('captured_at') or 0) / 1000)), 1 if p.get('is_pano') else 0, round(fov)])
        json.dump(out, open(f + '.p', 'w')); os.replace(f + '.p', f)
    CACHE[i, j] = json.load(open(f)); return CACHE[i, j]
osm, B = look.load(); G = [b for b in B if b['poly'].area > 25]; T = shapely.STRtree([b['poly'] for b in G])
def best(b, n=4, reach=48, since='2017'):
    g = b['poly']; c = g.centroid; cx, cz = c.x, -c.y; q = [p for i in range(math.floor((cx - 65) / TILE), math.floor((cx + 65) / TILE) + 1) for j in range(math.floor((cz - 65) / TILE), math.floor((cz + 65) / TILE) + 1) for p in square(i, j)]
    q = list({p[3]: p for p in q if p[4] >= since and abs(p[0] - cx) < 65 and abs(p[1] - cz) < 65}.values())
    if not q: return []
    P = shapely.points([p[0] for p in q], [-p[1] for p in q]); d = shapely.distance(P, g); I = [i for i in range(len(q)) if 4 < d[i] < reach]; E = shapely.geometry.polygon.orient(g).exterior.coords; W = [(a, e, math.hypot(e[0] - a[0], e[1] - a[1])) for a, e in zip(E[:-1], E[1:]) if math.hypot(e[0] - a[0], e[1] - a[1]) > 1.2]; seg, who = [], []
    for i in I:
        px, py, comp, fov, pano = q[i][0], -q[i][1], q[i][2], q[i][6], q[i][5]
        for k, (a, e, l) in enumerate(W):
            nx, ny = (e[1] - a[1]) / l, -(e[0] - a[0]) / l
            if (px - (a[0] + e[0]) / 2) * nx + (py - (a[1] + e[1]) / 2) * ny < 1: continue
            for t in (0.06, 0.28, 0.5, 0.72, 0.94):
                x, y = a[0] + (e[0] - a[0]) * t + nx * 0.25, a[1] + (e[1] - a[1]) * t + ny * 0.25; r = math.hypot(px - x, py - y); off = (math.degrees(math.atan2(x - px, y - py)) - comp + 540) % 360 - 180; seg.append(shapely.LineString([(px, py), (x, y)])); who.append((i, l / 5, ((px - x) * nx + (py - y) * ny) / r / r, pano or abs(off) < min(80, fov / 2 - 2), x, y))
    if not seg: return []
    hid = np.zeros(len(seg), bool); s, _ = T.query(np.array(seg), predicate='intersects'); hid[s] = True; A = {}
    for h, (i, l, w, ok, x, y) in zip(hid, who):
        if h: continue
        o = A.setdefault(i, [0, 0, 0, []]); o[0] += l * w; o[1] += l; o[2] += l * ok; o[3].append((round(x, 1), round(y, 1)))
    out = []
    for i, (size, total, shown, pts) in A.items():
        p = q[i]; f = shown / total; sc = min(size, 0.9) * f ** 2 * (1 + 0.05 * (int(p[4][:4]) - 2019)) * (1.15 if p[5] else 1)
        if f > 0.3: out.append((sc, [p[3], p[4], round(float(d[i])), 0, 0, p[5], p[6], 1, p[0], p[1], pts]))
    out.sort(key=lambda a: -a[0]); keep = []
    for s, p in out:  # not three of one second
        if all(math.hypot(p[8] - o[8], p[9] - o[9]) > 5 or p[1] != o[1] for o in keep): keep.append(p)
        if len(keep) == n: break
    return keep
if __name__ == '__main__':
    x0, x1, z0, z1 = map(float, sys.argv[1:5]); L = [(i, j) for i in range(math.floor(x0 / TILE), math.floor(x1 / TILE) + 1) for j in range(math.floor(z0 / TILE), math.floor(z1 / TILE) + 1)]
    with F.ThreadPoolExecutor(4) as X: N = sum(len(a) for a in X.map(lambda a: square(*a), L))
    print(len(L), 'squares', N, 'pictures')
