#!/usr/bin/env python3
"""homes: which homes are of wood and which of brick, from the public records of the Cook County Assessor. The rules draw lots for it, and are wrong for one in three.

  .venv/bin/python .v2/bin/homes.py X0 X1 Z0 Z1      in world metres, for example -1960 -1160 -3800 -1390 (under a minute); prints two lists for a page file

Paste them as `const WOOD` and `const BRICK` as in src/world/book/lakeviewwest.ts. Left out: homes the rules have right, homes with a page, mixed walls, stucco, condominiums.
Joined by address, so houses without a number on the map are left out too. Reads the data only, and writes nothing into public/data."""
import collections, glob, json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path
R = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(R / 'pipeline')); sys.stdout, out = sys.stderr, sys.stdout
import numpy as np, pyproj, shapely
import build_houses as H
from common import LAT0, LON0
if len(sys.argv) != 5: sys.exit(__doc__)
x0, x1, z0, z1 = map(float, sys.argv[1:]); back = pyproj.Transformer.from_crs(f'+proj=tmerc +lat_0={LAT0} +lon_0={LON0} +k=1 +x_0=0 +y_0=0 +ellps=WGS84', 'EPSG:4326', always_xy=True)
(w, s), (e, n) = back.transform(x0, -z1), back.transform(x1, -z0)
def ask(name, **k):
    time.sleep(0.4); u = f'https://datacatalog.cookcountyil.gov/resource/{name}.json?' + urllib.parse.urlencode({'$' + a: b for a, b in k.items()})
    return json.loads(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'reference-reader/1.0 (generic automated client)'}), timeout=60).read())
P = ask('nj4t-kc8j', select='pin,class', where=f"year='2025' and lat>{s:.5f} and lat<{n:.5f} and lon>{w:.5f} and lon<{e:.5f}", limit=100000)
pins = sorted({p['pin'] for p in P if p['class'].startswith('2') and p['class'] not in ('299', '200', '241')}); C, A = [], {}
for i in range(0, len(pins), 250):
    q = 'year=2025 and pin in(' + ','.join(f"'{v}'" for v in pins[i:i + 250]) + ')'
    C += ask('x54s-btds', select='pin,char_yrblt,char_ext_wall', where=q, limit=2000); A.update({a['pin']: a.get('prop_address_full', '') for a in ask('3723-97qp', select='pin,prop_address_full', where=q, limit=1000)})
SHORT = dict(NORTH='N', SOUTH='S', WEST='W', EAST='E', AVENUE='AVE', STREET='ST', PLACE='PL', BOULEVARD='BLVD', ROAD='RD', DRIVE='DR', COURT='CT', PARKWAY='PKWY', TERRACE='TER')
short = lambda t: (lambda v: ' '.join([SHORT.get(v[0], v[0]), *v[1:-1], SHORT.get(v[-1], v[-1])]))(t.upper().split())
by = collections.defaultdict(list)
for c in C:
    m = re.match(r'(\d+)\s+([NSEW]\s+.*?\s+(?:AVE|ST|PL|BLVD|RD|DR|CT|PKWY|TER))\b', A.get(c['pin'], '').upper())
    if m: by[f'{m[1]} {m[2]}'].append(c)
got = {}
class Done(Exception): pass
def stop(_):  # what the rules chose, before anything is written
    f = sys._getframe(1).f_locals; got.update(B=f['B'], style=np.array(f['style'])); raise Done
H.pack = stop
try: H.main()
except Done: pass
pts = [(float(a), float(b)) for f in glob.glob(str(R / 'src/world/book/*.ts')) for a, b in re.findall(r"\[(-?[\d.]+), (-?[\d.]+)[\],]", open(f).read())]
pts = [p for p in pts if x0 - 60 < p[0] < x1 + 60 and z0 - 60 < p[1] < z1 + 60]; homes = {'WOOD': [], 'BRICK': []}; all_ = 0
for b, st in zip(got['B'], got['style']):
    t, c = b['tags'], b['poly'].centroid
    if not (x0 < c.x < x1 and z0 < -c.y < z1) or b['poly'].area < 55 or st not in (1, 2, 3) or not t.get('addr:street') or not re.match(r'\d', t.get('addr:housenumber', '')): continue
    key = re.match(r'\d+', t['addr:housenumber'])[0] + ' ' + short(t['addr:street']); walls = {v.get('char_ext_wall') for v in by.get(key, [])}
    if len(walls) != 1: continue
    all_ += 1; wall = walls.pop(); kind = 'WOOD' if st != 1 and wall == 'Frame' else 'BRICK' if st == 1 and wall == 'Masonry' else None
    if not kind or any(b['poly'].contains(shapely.Point(x, -z)) for x, z in pts): continue
    p = b['poly'].representative_point(); homes[kind].append((key.split()[1:], int(key.split()[0]), f"[{p.x:.1f}, {-p.y:.1f}, '{key.title()}', {int(float(by[key][0].get('char_yrblt') or 0))}]".replace("O'", 'O’')))
for k, L in homes.items():
    L = [v[2] for v in sorted(L)]; print(f'const {k}: Home[] = [', *('  ' + ', '.join(L[i:i + 6]) + ',' for i in range(0, len(L), 6)), '];', sep='\n', file=out)
print(f'{all_} homes found in the records; wood drawn as brick: {len(homes["WOOD"])}, brick drawn as wood: {len(homes["BRICK"])}', file=sys.stderr)
