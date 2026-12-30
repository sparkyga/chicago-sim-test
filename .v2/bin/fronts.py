#!/usr/bin/env python3
"""fronts: for buildings on a list what one needs to write or change a page and to draw on the walls: every wall that looks at a street, as [ax, az, bx, bz] from its left end to its right end seen from the street, its length,
the street, how high the walls are, and the page as it is now.
  .venv/bin/python .v2/bin/fronts.py list.txt | x,z …"""
import json, os, re, subprocess, sys, math
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path[:0] = ['pipeline']
import shapely, look, glob
if len(sys.argv) < 2: print(__doc__); sys.exit()
osm, B = look.load(); H = [b for b in B if b['poly'].area > 25]; T = shapely.STRtree([b['poly'] for b in H]); f = os.path.join(os.environ.get('OUT', '/tmp'), 'pagesfull.json')
if not os.path.exists(f) or any(os.path.getmtime(g) > os.path.getmtime(f) for g in glob.glob('src/world/book/*.ts')): subprocess.run(['node', '.v2/bin/pages.mjs', f, 'full'], check=True, stdout=subprocess.DEVNULL)
house = lambda x, z: (lambda k: H[int(min(k, key=lambda i: H[int(i)]['poly'].area))] if len(k) else None)(T.query(shapely.Point(x, -z), predicate='intersects'))
PG = {}
for p in json.load(open(f))['pages']:
    b = house(*p['at'])
    if b: PG[id(b)] = p
WAY = [(g, t['name']) for _, g, _, t, *_ in osm['lines'] if t.get('highway') in ('primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'trunk') and t.get('name')]; WT = shapely.STRtree([w[0] for w in WAY])
def walls(b, least=3.5):
    g = b['poly'].simplify(1.3); c = list(shapely.geometry.polygon.orient(g, 1).exterior.coords); out = []
    for (x0, y0), (x1, y1) in zip(c[:-1], c[1:]):  # counterclockwise: outside is to the right
        l = math.hypot(x1 - x0, y1 - y0)
        if l < least: continue
        nx, ny = (y1 - y0) / l, -(x1 - x0) / l; mx, my = (x0 + x1) / 2, (y0 + y1) / 2; ray = shapely.LineString([(mx + nx * 0.3, my + ny * 0.3), (mx + nx * 32, my + ny * 32)]); hit = [(ray.project(shapely.intersection(ray, WAY[int(i)][0]).centroid), WAY[int(i)][1]) for i in WT.query(ray, predicate='intersects')]
        if not hit: continue
        d, name = min(hit)
        if any(H[int(i)] is not b and shapely.intersection(ray, H[int(i)]['poly']).length > 1 and ray.project(shapely.intersection(ray, H[int(i)]['poly']).centroid) < d for i in T.query(ray, predicate='intersects')): continue
        # seen from outside the counterclockwise edge runs from left to right
        out.append(([round(x0, 2), round(-y0, 2), round(x1, 2), round(-y1, 2)], round(l, 1), re.sub(r'^(North|South|East|West) ', '', name)))
    return sorted(out, key=lambda w: -w[1])
if __name__ == '__main__':
    A = []
    for a in sys.argv[1:]: A += [m[0] for l in open(a) if (m := re.match(r'-?[\d.]+,-?[\d.]+', l))] if os.path.exists(a) else [a]
    for n, a in enumerate(A):
        b = house(*map(float, a.split(',')))
        if not b: print(n, a, 'no building'); continue
        t = b.get('tags') or {}; p = dict(PG.get(id(b)) or {}); [p.pop(k, None) for k in ('at',)]
        hx = json.dumps({k: (f'0x{v:06x}' if k in ('wall', 'side', 'roof', 'box') else v) for k, v in p.items()}, ensure_ascii=False).replace('"', '')
        print(f"#{n} {a} | {t.get('addr:housenumber', '')} {t.get('addr:street', '')} | walls {b.get('h') or 0:.1f} m, {b.get('levels') or '-'} floors, {b.get('year') or 'year ?'} | fronts: " + '; '.join(f'{w[2]} {w[1]} m' for w in walls(b)[:4]) + f' | page: {hx if p else "none, by rule"}')
