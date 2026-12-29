#!/usr/bin/env python3
"""facts: one line for each building on a list with all that open records know, to write its page from.

  .venv/bin/python .v2/bin/plain.py lakevieweast 700 | .venv/bin/python .v2/bin/facts.py > $OUT/facts.txt        any lines that begin with x,z

A line: x,z | address | front x depth, which way the front looks, height of walls, top of roof (^ pitched) | year, walls, flats, class of the county, what it says about the use | permits for new buildings since 2006 |
licences in force at the address | metres to the nearest picture of the street camera. Asks the data portals of the county and the city once for the whole box, keeps the answers in $OUT/facts. In the order of streets and numbers."""
import collections, glob, json, math, os, re, sys, time, urllib.parse, urllib.request
sys.path.insert(0, 'pipeline')
import pyproj, shapely, look
from common import LAT0, LON0
D = os.environ.get('OUT', '/tmp/v2out') + '/facts'; os.makedirs(D, exist_ok=True); PLANE = f'+proj=tmerc +lat_0={LAT0} +lon_0={LON0} +k=1 +x_0=0 +y_0=0 +ellps=WGS84'
to, back = pyproj.Transformer.from_crs('EPSG:4326', PLANE, always_xy=True), pyproj.Transformer.from_crs(PLANE, 'EPSG:4326', always_xy=True)
L = [(float(m[1]), float(m[2])) for l in sys.stdin if (m := re.match(r'\s*(-?[\d.]+),(-?[\d.]+)', l))]
if not L: sys.exit(__doc__)
x0, x1, z0, z1 = min(p[0] for p in L) - 60, max(p[0] for p in L) + 60, min(p[1] for p in L) - 60, max(p[1] for p in L) + 60
(w, s), (e, n) = back.transform(x0, -z1), back.transform(x1, -z0); box = f"{x0:.0f}_{x1:.0f}_{z0:.0f}_{z1:.0f}"
def ask(name, base, res, **k):
    f = f'{D}/{name}_{box}.json'
    if not os.path.exists(f):
        time.sleep(1); u = f'https://{base}/resource/{res}.json?' + urllib.parse.urlencode({'$' + a: b for a, b in k.items()} | {'$limit': 50000})
        d = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Claude-User/1.0 (reads public records, one request at a time)'}), timeout=200).read(); open(f, 'wb').write(d); print(name, len(json.loads(d)), file=sys.stderr)
    return json.load(open(f))
CO, CI = 'datacatalog.cookcountyil.gov', 'data.cityofchicago.org'
lots = {p['pin']: p for p in ask('lots', CO, 'nj4t-kc8j', select='pin,class,lat,lon', where=f"year='2025' and lat>{s:.5f} and lat<{n:.5f} and lon>{w:.5f} and lon<{e:.5f}")}
heads = sorted({p[:7] for p in lots}); big = {}
for b in ask('big', CO, 'csik-bsws', select='keypin,pins,class_es,yearbuilt,tot_units,property_type_use', where='year=2024 and (' + ' or '.join(f"starts_with(keypin,'{q[:2]}-{q[2:4]}-{q[4:7]}')" for q in heads) + ')'):
    for p in re.findall(r'[\d-]{18}', b.get('pins') or b['keypin']): big[p.replace('-', '')] = b
q = f"latitude between '{s:.5f}' and '{n:.5f}' and longitude between '{w:.5f}' and '{e:.5f}'"
new = ask('new', CI, 'ydr8-5enu', select='issue_date,street_number,street_direction,street_name,work_description,latitude,longitude', where=f"permit_type='PERMIT - NEW CONSTRUCTION' and {q}")
lic = ask('lic', CI, 'uupf-x98q', select='doing_business_as_name,license_description,business_activity,address,latitude,longitude', where=q)
osm, B = look.load(); G = [b for b in B if b['poly'].area > 25]; T = shapely.STRtree([b['poly'] for b in G]); R = shapely.STRtree([l[1] for l in osm['lines'] if l[3].get('highway') in ('primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street')])
roads = [l for l in osm['lines'] if l[3].get('highway') in ('primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street')]
rec = [r for r in json.load(open('pipeline/homes.json'))]; rt = shapely.STRtree([shapely.Point(r[0], -r[1]) for r in rec])
cam = os.environ.get('OUT', '/tmp/v2out') + '/street/all2.json'; C = [(p[0], p[1]) for l in json.load(open(cam)).values() for p in l] if os.path.exists(cam) else []
def under(rows, la, lo, r=6):
    H = collections.defaultdict(list); rows = [x for x in rows if x.get(la)]
    if rows:
        X, Y = to.transform([float(x[lo]) for x in rows], [float(x[la]) for x in rows]); i, k = T.query(shapely.points(X, Y), predicate='dwithin', distance=r)
        seen = {}
        for a, b in zip(i.tolist(), k.tolist()):
            d = shapely.distance(shapely.Point(X[a], Y[a]), G[b]['poly'])
            if a not in seen or d < seen[a][0]: seen[a] = (d, b)
        for a, (d, b) in seen.items(): H[b].append(rows[a])
    return H
LOT, NEW, LIC = under(list(lots.values()), 'lat', 'lon', 3), under(new, 'latitude', 'longitude', 12), under(lic, 'latitude', 'longitude', 8)
W = {0: '', 1: 'wood', 2: 'brick', 3: 'wood+brick', 4: 'stucco'}; out = []
for x, z in L:
    k = T.query(shapely.Point(x, -z), predicate='within')
    if not len(k): continue
    k = min(k, key=lambda k: G[k]['poly'].area); b = G[k]; P = b['poly']; t = b.get('tags') or {}; a = f"{t.get('addr:housenumber', '')} {t.get('addr:street', '')}".strip(); c = P.centroid
    own = [r for i in R.query(P, predicate='dwithin', distance=70) if (r := roads[i])[3].get('name') == t.get('addr:street')] or [roads[R.nearest(P)]]; g = min(own, key=lambda r: r[1].distance(c))[1]; q = g.interpolate(g.project(c)); dx, dy = q.x - c.x, q.y - c.y; l = math.hypot(dx, dy); dx, dy = dx / l, dy / l
    V = [((p[0] - c.x) * -dy + (p[1] - c.y) * dx, (p[0] - c.x) * dx + (p[1] - c.y) * dy) for p in P.exterior.coords]; fw = max(v[0] for v in V) - min(v[0] for v in V); fd = max(v[1] for v in V) - min(v[1] for v in V); face = 'NE'[abs(dx) > abs(dy)] if (dx if abs(dx) > abs(dy) else dy) > 0 else 'SW'[abs(dx) > abs(dy)]
    h = b.get('h') or 0; ps = [p for p in b.get('parts') or []]; roof = b.get('roof'); r = [rec[i] for i in rt.query(P, predicate='intersects')]; r = r[0] if r else None; lt = LOT.get(k, []); bg = next((big[p['pin']] for p in lt if p['pin'] in big), None)
    tiers = '/'.join(sorted({f"{p[2] - b['base']:.0f}" for p in ps if p[2]}, key=float)) if len(ps) > 1 else ''
    out.append(((re.sub(r'^\S+ ', '', a), int((re.match(r'\d+', a) or [0])[0])), f"{x:g},{z:g} | {a} | {fw:.0f}x{fd:.0f} {P.area:.0f}m2 {face} h{h:.1f}{'^' if roof else ''} {tiers} {t.get('building:levels') or ''}{'fl' if t.get('building:levels') else ''} | {(r[3] if r else 0) or b.get('year') or '----'} {W[r[2]] if r else ''} {str(r[5]) + 'f' if r and r[5] else ''} {'/'.join(sorted({p['class'] for p in lt}))} {(bg or {}).get('property_type_use', '')} {(bg or {}).get('tot_units', '')}{'' if not bg else 'u ' + str(bg.get('yearbuilt', ''))} | "
        + '; '.join(f"{p['issue_date'][:4]} {p.get('street_number')} {p.get('street_name')}: {p.get('work_description', '')[:170].lower()}" for p in NEW.get(k, [])[:2]) + ' | ' + '; '.join(sorted({f"{p.get('doing_business_as_name')} ({(p.get('business_activity') or p.get('license_description'))[:50]})" for p in LIC.get(k, [])})[:5]) + f" | {min((math.hypot(q[0] - x, q[1] - z) for q in C), default=999):.0f}"))
for _, l in sorted(out): print(l)
