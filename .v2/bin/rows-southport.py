#!/usr/bin/env python3
"""rows-southport: the buildings along a street in walking order, with what the map knows, the page, and the best street photo.

  .venv/bin/python .v2/bin/rows-southport.py southport,wrigleyville "West Roscoe Street" [x0 z0 x1 z1] > list
  x,z  number  height floors year front-metres  photo(date metres 360)  P page / H by hand / - nothing : text"""
import glob, gzip, json, math, os, re, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path.insert(0, 'pipeline')
import shapely, look
def load(parts, street=None, box=None):
    osm, B = look.load(); S = json.load(gzip.open('.v2/seen.json.gz'))['p']; f = os.environ.get('OUT', '/tmp/v2out') + '/pages.json'
    if not os.path.exists(f) or any(os.path.getmtime(g) > os.path.getmtime(f) for g in glob.glob('src/world/book/*.ts') + ['src/world/hung.ts']): subprocess.run(['node', '.v2/bin/pages.mjs', f], check=True, stdout=subprocess.DEVNULL)
    J = json.load(open(f)); T = shapely.STRtree([b['poly'] for b in B]); page = {}
    for p in J['pages'] + [[h[0], h[1], 1, 'hung', None] for h in J['hung']]:
        for i in T.query(shapely.Point(p[0], -p[1]), predicate='dwithin', distance=0.3): page.setdefault(int(i), p)
    pts = [(float(m[1]), float(m[2]), os.path.basename(f)[:-3]) for f in glob.glob('.v2/hoods/*.md') if 'towers' not in f and 'parks' not in f for m in re.finditer(r'\[(-?[\d.]+), (-?[\d.]+)\]', open(f).read())]
    part = lambda x, z: min(pts, key=lambda a: (a[0] - x) ** 2 + (a[1] - z) ** 2)[2]; out = []
    for i, b in enumerate(B):
        t = b.get('tags') or {}; c = b['poly'].centroid; x, z = c.x, -c.y
        if b['poly'].area < 55 or (street and t.get('addr:street') != street) or (box and not (box[0] <= x <= box[2] and box[1] <= z <= box[3])): continue
        if part(x, z) not in parts: continue
        q = b['poly'].representative_point(); v = [p for p in S.get(f'{q.x:.1f},{-q.y:.1f}', [])]
        out.append(dict(x=round(q.x, 1), z=round(-q.y, 1), n=t.get('addr:housenumber', ''), s=t.get('addr:street', ''), h=b.get('h') or 0, fl=b.get('levels'), year=b.get('year'), area=b['poly'].area, photos=v, page=page.get(i), poly=b['poly'], name=t.get('name', '')))
    return out
if __name__ == '__main__':
    box = list(map(float, sys.argv[3:7])) if len(sys.argv) > 6 else None; R = load(sys.argv[1].split(','), sys.argv[2] or None, box); num = lambda r: int(re.match(r'\d*', r['n'].replace('-', ' '))[0] or 0)
    for r in sorted(R, key=lambda r: (num(r) % 2, num(r))):
        p = r['photos'][0] if r['photos'] else None; g = r['page']
        print(f"{r['x']},{r['z']}  {r['n']}  {r['h']:.1f}m {r['fl'] or '-'}fl {r['year'] or '----'} {r['area']:.0f}m2  {(p[1][:4] + ' ' + str(p[2]) + 'm' + (' 360' if p[5] else '') + ('' if p[7] == 2 else ' (other street)')) if p else 'no photo'}  {'-' if not g else ('H' if g[2] else 'P') + ': ' + g[3]} {r['name']}")
