"""Building permits of the city since the laser survey (April 2017): what was torn down, what is new. Public records; only address, date and what was done, no persons.
   .venv/bin/python .v2/bin/permits.py    writes .v2/permits/<part>.md"""
import json, re, glob, math, collections, urllib.parse, urllib.request, sys, os
sys.path.insert(0, 'pipeline'); from common import _to_local
U = 'https://data.cityofchicago.org/resource/ydr8-5enu.json?'; W = "issue_date>'2017-04-01' and latitude between '41.8985' and '41.9555' and longitude between '-87.6895' and '-87.61'"
pts = [(float(m[1]), float(m[2]), os.path.basename(f)[:-3]) for f in glob.glob('.v2/hoods/*.md') if 'towers' not in f for m in re.finditer(r'\[(-?[\d.]+), (-?[\d.]+)\]', open(f).read())]
out = collections.defaultdict(list); n = collections.Counter()
for t, k in (('PERMIT - WRECKING/DEMOLITION', 'down'), ('PERMIT - NEW CONSTRUCTION', 'new')):
    o = 0
    while True:
        q = urllib.parse.urlencode({'$select': 'issue_date,street_number,street_direction,street_name,work_description,latitude,longitude', '$where': f"permit_type='{t}' and {W}", '$order': 'issue_date', '$limit': 1000, '$offset': o})
        r = json.load(urllib.request.urlopen(U + q))
        for p in r:
            d = re.sub(r'\s+', ' ', p.get('work_description', '')).lower()
            x, y = _to_local.transform(float(p['longitude']), float(p['latitude'])); z = -y
            part = min(pts, key=lambda a: (a[0] - x) ** 2 + (a[1] - z) ** 2)[2]; small = bool(re.search('garage', d)) and not re.search('residence|dwelling|building with|story|storey|mixed', d.replace('garage', ''))
            out[part].append((k, p['issue_date'][:10], f"{p.get('street_number')} {p.get('street_direction')} {p.get('street_name','').title()}", round(x), round(z), small, d[:170])); n[k, small] += 1
        o += 1000
        if len(r) < 1000: break
for part, L in out.items():
    T = [f'# Building permits since the laser survey: {part}', '', 'x east, z south, metres (the point of the address, up to 30 m off). `down` torn down, `new` built or being built; a permit is not yet a building. Garages at the end.', '']
    for g in (False, True):
        T += ['## ' + ('Garages' if g else 'Buildings'), ''] + [f'- {k} {d} {a} [{x}, {z}] {w}' for k, d, a, x, z, s, w in sorted(L, key=lambda q: (q[2].split(' ', 1)[1], int(q[2].split()[0]), q[1])) if s == g] + ['']
    open(f'.v2/permits/{part}.md', 'w').write('\n'.join(T))
print(n, {k: len(v) for k, v in out.items()})
