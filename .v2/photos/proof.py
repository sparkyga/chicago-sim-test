#!/usr/bin/env python3
"""proof: how often lines read off strips (the set PART-test of strips.py) agree with lines of the same houses read off 360-degree pictures.   proof.py PART"""
import sys
from pick import *; from lines import read, kept, close
part = sys.argv[1]; X = f'{D}/{part}-test'; J = json.load(open(X + '/sheets.json')); L = read(X); K = kept(part, False); osm, H, T = city(); by = {b['id']: b for b in H}; at = list(K); Q = shapely.STRtree([shapely.Point(x, -z) for x, z in at]); C = collections.defaultdict(lambda: [0, 0]); n = collections.Counter()
for k, l in sorted(L.items()):
    j = J.get(str(k)); n[l['see'], l['sure']] += 1
    if not j or l['see'] not in 'yp': continue
    q = Q.query(by[j['id']]['poly'], predicate='intersects'); t = K[at[q[0]]][2]; s = l['sure']; v = {}
    v['floors'] = l['floors'].split('+')[0] == t['floors'].split('+')[0]; v['roof'] = l['roof'] == t['roof']
    if '-' not in (l['wall'], t['wall']): v['wall'] = close(l['wall'], t['wall']); v['material'] = l['wall'].split()[0] == t['wall'].split()[0]
    if '-' not in (l['bay'], t['bay']): v['bay'] = l['bay'].split()[:2] == t['bay'].split()[:2]
    if '-' not in (l['door'], t['door']): v['door'] = l['door'][0] == t['door'][0]
    for f, ok in v.items(): C[s, f][0 if ok else 1] += 1
    print(k, j['ad'], 'sure', s, '| wrong:', ' '.join(f for f, ok in v.items() if not ok) or 'nothing', '|', '|'.join(l[f] for f in ('floors', 'roof', 'wall', 'bay', 'door')), ' TRUE ', '|'.join(t[f] for f in ('floors', 'roof', 'wall', 'bay', 'door')), '|', l['why'])
print(dict(n)); print({f'{s} {f}': v for (s, f), v in sorted(C.items())})
