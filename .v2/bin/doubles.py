#!/usr/bin/env python3
"""doubles: buildings with two pages. The first in the order of shelf.ts counts, so a page drawn by hand is lost behind a line of a `…-photos.ts`.
.venv/bin/python .v2/bin/doubles.py [all]     first what a photo line hides; `all` also the rest. About twenty seconds."""
import collections, json, os, subprocess, sys
sys.path.insert(0, 'pipeline')
import look, shapely
out = os.environ.get('OUT', '/tmp/v2out') + '/pages.json'
subprocess.run(['node', '.v2/bin/pages.mjs', out], env={**os.environ, 'FULL': '1'}, check=True)
P = json.load(open(out)); P = P['pages'] if isinstance(P, dict) else P
osm, B = look.load(); T = shapely.STRtree([b['poly'] for b in B]); by = collections.defaultdict(list); none = 0
for g in P:
    p = shapely.Point(g['at'][0], -g['at'][1]); i = [k for k in T.query(p, predicate='intersects')] or [k for k in T.query(p.buffer(0.3), predicate='intersects')]
    if i: by[i[0]].append(g)
    else: none += 1
D = [v for v in by.values() if len(v) > 1]; hid = [v for v in D if v[0]['file'].endswith('Photos')]
print(f'{len(P)} pages, {none} on no building of the map data; {len(D)} buildings with two pages or more, {len(hid)} of them with a photo line in front')
for v in hid + (D if 'all' in sys.argv else []): print('  '.join(f"{g['file']}: {g['at'][0]},{g['at'][1]} {'MADE ' if g.get('made') else ''}{str(g.get('what'))[:90]} |" for g in v))
