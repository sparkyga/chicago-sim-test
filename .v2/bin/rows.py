#!/usr/bin/env python3
"""rows: the buildings that drives with an ordinary camera saw, street by street, house after house, each with its photo above the game from the same standpoint.

  .venv/bin/python .v2/bin/rows.py list > $OUT/rows.json        every building of .v2/flat.json with a picture (needs `photo` once for the pages)
  .venv/bin/python .v2/bin/rows.py spots rows.json "W Addison" > spots.json     the standpoints of a street, `.` for all, for tour.cjs (--cols 1 --rows 1 --size 840x630 --near 140)
  .venv/bin/python .v2/bin/rows.py sheet rows.json "W Addison" tourdir outdir [per]     sheets, photo above, game below, to one scale; tourdir is the tour of ALL rows. Red: the ends of the building and its measured height, yellow: its neighbors"""
import json, math, os, re, sys, collections, importlib.machinery, importlib.util
sys.path.insert(0, 'pipeline'); a = sys.argv[1:]
if not a: print(__doc__); sys.exit()
def photo():
    sys.argv = ['photo', '--none']; os.environ['SRC'] = 'karta'
    src = open('.v2/bin/photo').read().split("import shapely.ops\nif sys.argv[1] == '--cover'")[0]; m = {'__file__': os.path.abspath('.v2/bin/photo'), '__name__': 'photo'}; exec(compile(src + '\nimport shapely.ops\n', 'photo', 'exec'), m); return m
SH = {'North': 'N', 'West': 'W', 'Avenue': 'Ave', 'Street': 'St', 'Road': 'Rd', 'Drive': 'Dr'}
if a[0] == 'list':
    m = photo(); import shapely; out = []; pages = json.load(open(os.environ['OUT'] + '/pages.json')); Q = shapely.STRtree([shapely.Point(p[0], -p[1]) for p in pages['pages']]); HQ = shapely.STRtree([shapely.Point(p[0], -p[1]) for p in pages['hung']])
    cam = [p for v in m['FLAT'].values() for p in v['p']]; CT = shapely.STRtree([shapely.Point(p[0], -p[1]) for p in cam])
    roads = [l for l in m['osm']['lines'] if l[3].get('highway') in ('primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'trunk') and l[3].get('name')]; RT = shapely.STRtree([l[1] for l in roads])
    for b in m['H']:
        P = b['poly']
        if P.area < 40 or not len(CT.query(P, predicate='dwithin', distance=45)): continue
        r = P.representative_point(); L = m['best'](r.x, -r.y); L = [p for p in L if p[4] < 42]
        if not L: continue
        p = L[0]; q = shapely.Point(p[9], -p[10]); rd = roads[RT.nearest(q)]; st = rd[3]['name']; ln = rd[1]; t = b.get('tags') or {}; s = ln.project(r); A, B = ln.interpolate(max(0, s - 2)), ln.interpolate(min(ln.length, s + 2)); side = 1 if (B.x - A.x) * (r.y - A.y) - (B.y - A.y) * (r.x - A.x) > 0 else -1
        e = shapely.ops.nearest_points(q, P)[1]; ns = abs(B.y - A.y) > abs(B.x - A.x); sd = ('E' if r.x > ln.interpolate(s).x else 'W') if ns else ('N' if r.y > ln.interpolate(s).y else 'S')
        pg = [pages['pages'][i] for i in Q.query(P.buffer(0.2), predicate='intersects')]; hu = len(HQ.query(P.buffer(0.2), predicate='intersects'))
        c = P.centroid; out.append(dict(x=round(r.x, 1), z=round(-r.y, 1), st=st, side=sd, k=round(-c.y if ns else c.x, 1), adr=f"{t.get('addr:housenumber', '')} {t.get('addr:street', '')}".strip(), name=t.get('name', ''), h=round(b.get('h') or 0, 1), area=round(P.area), year=b.get('year'), fl=b.get('levels'), page=[g[3] for g in pg][:2], made=bool(hu or any(g[2] for g in pg)), pic=[list(q) for q in L[:4]], c=[round(c.x, 1), round(-c.y, 1)], e=[round(e.x, 1), round(-e.y, 1)]))
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import flat; two = []
    for o in out:
        for w in range(max(1, len(flat.walls(m, o)))): two.append({**o, 'w': w})
    out = two; out.sort(key=lambda o: (o['st'], o['side'], o['k'], o['w']))
    for i, o in enumerate(out): o['i'] = i
    json.dump(out, sys.stdout); C = collections.Counter((o['st'], o['side']) for o in out)
    print(len(out), *[f'{k[0]} {k[1]}: {v}, {sum(1 for o in out if (o["st"], o["side"]) == k and not o["page"])} without a page' for k, v in sorted(C.items())], sep='\n', file=sys.stderr); sys.exit()
R = json.load(open(a[1]))
R = [o for o in R if re.search(a[2], o['st'] + ' ' + o['side'])]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import flat, shapely; m = photo(); FT = math.tan(math.radians(30)); SIZE = (840, 630); PPM = 28
def geo(o):
    """The front as a line, its ends seen from the street, and how far off the eye stands: never in a house across."""
    w = flat.wall(m, o)
    if not w: ex, ez = o['e']; cx, cz = o['c']; l = math.hypot(ex - cx, ez - cz) or 1; nx, nz = (ex - cx) / l, (ez - cz) / l; ax, az = ex, ez; t0, t1 = -5, 5; ux, uz = nz, -nx
    else:
        ax, az, bx, bz, nx, nz = w; ux, uz = nz, -nx
        if (bx - ax) * ux + (bz - az) * uz < 0: ax, az, bx, bz = bx, bz, ax, az
        t = [(x - ax) * ux + (-y - az) * uz for x, y in m['front'](o['x'], o['z'])['poly'].exterior.coords]; t0, t1 = min(t), max(t)
        if t1 - t0 > 34: t0, t1 = max(t0, (t0 + t1) / 2 - 17), min(t1, (t0 + t1) / 2 + 17)
    s = (t0 + t1) / 2; d = max(21 if o['h'] < 15 else 27, (t1 - t0 + 10) / 2 / FT * 0.75); p = (ax + ux * s, az + uz * s); r = shapely.LineString([(p[0] + nx * 1.5, -(p[1] + nz * 1.5)), (p[0] + nx * d, -(p[1] + nz * d))]); q = shapely.Point(p[0], -p[1])
    for i in m['T'].query(r, predicate='intersects'):
        if m['H'][int(i)] is not m['front'](o['x'], o['z']): d = min(d, max(9, m['H'][int(i)]['poly'].distance(q) - 1.5))
    return ax, az, nx, nz, ux, uz, t0, t1, d
if a[0] == 'spots':
    S = []
    for o in R:
        ax, az, nx, nz, ux, uz, t0, t1, d = geo(o); s = (t0 + t1) / 2; x, z = ax + ux * s + nx * d, az + uz * s + nz * d
        S.append([round(x, 1), round(z, 1), 2.4, round(math.atan2(nx, nz), 4), 0.0, o['adr'][:24]])
    json.dump(S, sys.stdout); print(len(S), file=sys.stderr); sys.exit()
from PIL import Image, ImageDraw
per = int(a[5]) if len(a) > 5 else 5; os.makedirs(a[4], exist_ok=True); W = 500
for n in range(0, len(R), per):
    cells = []
    for o in R[n:n + per]:
        ax, az, nx, nz, ux, uz, t0, t1, far = geo(o); hi = min(o['h'] + 3, 20); wide = t1 - t0 + 10; sc = min(27, (W - 6) / wide); size = (int(wide * sc), int((hi + 1.2) * sc)); ims = []
        for im, dist, i, _ in (flat.flat(m, o, 2, pad=5, ppm=40, up=hi) if flat.wall(m, o) else []):
            im = im.resize(size); d = ImageDraw.Draw(im)
            for q in m['T'].query(shapely.Point(o['c'][0], -o['c'][1]), predicate='dwithin', distance=45):
                P = m['H'][int(q)]['poly']; v = [((x - ax) * nx + (-y - az) * nz, (x - ax) * ux + (-y - az) * uz) for x, y in P.exterior.coords]; near = max(p[0] for p in v)
                if abs(near) > 5: continue
                g = [p[1] for p in v if p[0] > near - 3]; own = m['H'][int(q)] is m['front'](o['x'], o['z'])
                for e in (min(g), max(g)):
                    if t0 - 5 < e < t1 + 5: x = (e - t0 + 5) * sc; d.line([(x, 0), (x, 14 if own else 8)], fill=(255, 0, 0) if own else (255, 200, 0), width=3)
            y = (hi - o['h']) * sc; d.line([(0, y), (12, y)], fill=(255, 0, 0), width=3); ims.append((im, f'2022 {dist:.0f} m'))
        if not ims:
            for p in [tuple(p) for p in o['pic']][:2]:
                try: im = m['picture'](p); im.thumbnail((W - 6, 420)); ims.append((im, f'{p[3]} {p[4]} m {p[5]} deg')); break
                except Exception as e: print('not read', o['adr'], str(e)[:60])
        g = Image.open(f"{a[3]}/{o['i']:02d}.jpg"); k = SIZE[1] / 2 / (far * FT); w = wide * k; y0, y1 = SIZE[1] / 2 - (hi - 2.4) * k, SIZE[1] / 2 + 3.6 * k
        g = g.crop((int(SIZE[0] / 2 - w / 2), int(y0), int(SIZE[0] / 2 + w / 2), int(y1))).resize((size[0], size[1])); ims.append((g, 'game')); cells.append((o, ims))
    HP = max(sum(i[0].height + 3 for i in c[1]) for c in cells); O = Image.new('RGB', (W * per, HP + 28), (18, 18, 18)); d = ImageDraw.Draw(O)
    for c, (o, ims) in enumerate(cells):
        y = 28; d.text((c * W + 3, 2), f"{o['x']},{o['z']} {o['adr']} {o['name'][:20]} h{o['h']} {o['year'] or ''}{' other side' if o.get('w') else ''}", fill=(255, 255, 160)); d.text((c * W + 3, 14), f"{'MADE ' if o['made'] else ''}{(o['page'] or ['NO PAGE'])[0][:80]}", fill=(160, 220, 255))
        for im, t in ims: O.paste(im, (c * W, y)); d.text((c * W + 16, y + 2), t, fill=(255, 0, 255)); y += im.height + 3
    O.save(f'{a[4]}/{n // per:02d}.jpg', quality=88)
print(len(R), 'views')
