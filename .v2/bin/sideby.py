#!/usr/bin/env python3
"""sideby: the street photo of a house and the game from the same standpoint, side by side, ten houses a sheet.

  .venv/bin/python .v2/bin/sideby.py outdir name X,Z [X,Z …]      outdir/name-1.jpg …; for each house: left the photo, right the game. PER=10 COLS=2 (pairs in a row)
  K=1 takes the second best picture     SHIFT=dx,dz moves the game's standpoint     WHAT=file.json (texts for the heads: {"x,z": "text"})   GAME=0 only the photos   SEASON=winter
The game must run (`game-up`). The camera of a photo is up to four metres off along the street."""
import gzip, json, math, os, subprocess, sys
if len(sys.argv) < 4: print(__doc__); sys.exit()
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); args = sys.argv[:]
import straight as S; from PIL import Image, ImageDraw
import look, shapely, shapely.ops; from concurrent.futures import ThreadPoolExecutor
osm, B = look.load(); T = shapely.STRtree([b['poly'] for b in B]); SEEN = json.load(gzip.open('.v2/seen.json.gz'))['p']; out, name = args[1:3]; os.makedirs(out, exist_ok=True)
W, H = map(int, os.environ.get('SIZE', '480x426').split('x')); K = int(os.environ.get('K', 0)); PER = int(os.environ.get('PER', 10)); COLS = int(os.environ.get('COLS', 2)); sh = [float(a) for a in os.environ.get('SHIFT', '0,0').split(',')]
what = json.load(open(os.environ['WHAT'])) if os.environ.get('WHAT') else {}; jobs = []
for a in args[3:]:
    x, z = map(float, a.split(',')); q = shapely.Point(x, -z); c = T.query(q, predicate='intersects'); b = B[min(c, key=lambda i: B[i]['poly'].area)] if len(c) else None; g = b['poly'] if b else q.buffer(4)
    r = g.representative_point(); v = SEEN.get(f'{r.x:.1f},{-r.y:.1f}')
    if not v: print(a, 'no photo'); continue
    p = v[min(K, len(v) - 1)]; e = shapely.Point(p[8], -p[9]); n = shapely.ops.nearest_points(e, g)[1]; d0 = math.hypot(n.x - e.x, n.y - e.y)
    # the front: the side of the outline nearest to the camera, its middle and its width as the camera sees it
    best = max(((shapely.LineString(s), s) for s in zip(g.exterior.coords[:-1], g.exterior.coords[1:])), key=lambda l: l[0].length / (1 + 0.6 * max(0, l[0].distance(e) - d0)) * (0.3 + abs((l[1][1][0] - l[1][0][0]) * (n.y - e.y) - (l[1][1][1] - l[1][0][1]) * (n.x - e.x)) / max(0.1, l[0].length * d0)))
    m = best[0].interpolate(0.5, normalized=True); wide = min(best[0].length, 30); jobs.append(dict(a=a, p=p, at=(m.x, -m.y), wide=max(7, wide), high=(b or {}).get('h') or 9))
def photo(j):
    p = j['p']; f = f'{out}/p_{p[0]}_{j["a"]}.jpg'
    if os.path.exists(f): return f
    try:
        im = S.view(p[0], j['at'], j['wide'], j['high'], (W * 3 // 2, H * 3 // 2)) if p[5] else None
        if im is None:
            t = f'{out}/t_{p[0]}.jpg'; u = json.load(open(S.get(f'https://graph.mapillary.com/{p[0]}?fields=thumb_2048_url', f'u_{p[0]}.json', {'Authorization': 'Bearer added-on-the-way'})))['thumb_2048_url']; im = Image.open(S.get(u, f'i_{p[0]}.jpg')).convert('RGB'); w, h = im.size
            if p[5]:
                import numpy as np; k = np.asarray(im); cw = int(w * 100 / 360); x0 = int(((p[4] / 360 + 0.5) % 1) * w - cw / 2); im = Image.fromarray(np.take(k, np.arange(x0, x0 + cw) % w, axis=1)[int(h * 0.22):int(h * 0.66)])
            else: mid = w / 2 + (p[4] / (p[6] / 2) if p[6] > 100 else math.tan(math.radians(p[4])) / math.tan(math.radians(p[6] / 2))) * w / 2; cw = w * 0.55; x0 = min(max(0, mid - cw / 2), w - cw); im = im.crop((int(x0), int(h * 0.05), int(x0 + cw), int(h * 0.92)))
            im.thumbnail((W * 3 // 2, H * 3 // 2))
        im.save(f, quality=88); return f
    except Exception as e: print(j['a'], 'photo not read', str(e)[:80]); return None
with ThreadPoolExecutor(3) as X: F = list(X.map(photo, jobs))
G = []
for i, j in enumerate(jobs):
    x, z = j['p'][8] + sh[0], j['p'][9] + sh[1]; d = math.hypot(j['at'][0] - x, j['at'][1] - z); hw = min(1.5, (j['wide'] / 2 + 3) / max(4, d)); top = min(1.6, (j['high'] + 1.5 - 2.2) / max(4, d)); low = -min(0.6, 2.6 / max(4, d)); s = max(hw * 2 / W, (top - low) / H); mid = (top + low) / 2
    G.append(dict(f=f'g_{name}_{i}.jpg', x=x, z=z, up=2.3, tx=j['at'][0], tz=j['at'][1], hw=hw, top=mid + H / 2 * s, low=mid - H / 2 * s))
if os.environ.get('GAME') != '0':
    json.dump(G, open(f'{out}/{name}.json', 'w')); r = subprocess.run(['node', f'{HERE}/sideby.cjs', f'{out}/{name}.json', out], env={**os.environ, 'SIZE': f'{W}x{H}', 'V2': os.path.dirname(HERE)}, capture_output=True, text=True); print((r.stdout + r.stderr)[-800:])
for s in range(0, len(jobs), PER):
    J = list(range(s, min(s + PER, len(jobs)))); O = Image.new('RGB', ((W * 2 + 10) * COLS, (H + 20) * math.ceil(len(J) / COLS)), (20, 20, 20)); d = ImageDraw.Draw(O)
    for n, i in enumerate(J):
        x, y = n % COLS * (W * 2 + 10), n // COLS * (H + 20); d.text((x + 4, y + 4), f'{i + 1}  {jobs[i]["a"]}  {what.get(jobs[i]["a"], "")}'[:130] + f'  {jobs[i]["p"][1][:4]}', fill=(255, 255, 255))
        for k, f in enumerate((F[i], f'{out}/g_{name}_{i}.jpg')):
            if f and os.path.exists(f): im = Image.open(f); im = im.resize((W, H)) if im.width * H == im.height * W else (im.thumbnail((W, H)) or im); O.paste(im, (x + k * W, y + 20))
    O.save(f'{out}/{name}-{s // PER + 1}.jpg', quality=84); print(f'{out}/{name}-{s // PER + 1}.jpg', O.size)
