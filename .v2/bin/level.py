#!/usr/bin/env python3
"""level: a page with `flat` counts for nothing once hung.ts knows the house as made by hand (look.ts, flatten). Fronts drawn before hung.ts knew them were drawn on a flat roof, so their pages get `level: true`, which counts always.
Run it right after hung.ts has been made again:   .venv/bin/python .v2/bin/level.py COMMIT      the commit whose hung.ts was the last one before; needs $OUT/pages.json of doubles.py. DRY=1 only counts"""
import collections, glob, json, os, re, subprocess, sys
sys.path.insert(0, 'pipeline')
from pathlib import Path
import shapely, numpy as np
from build_houses import unpack
P = json.load(open(os.environ.get('OUT', '/tmp/v2out') + '/pages.json')); P = P['pages'] if isinstance(P, dict) else P; F = [g for g in P if g.get('flat') and not g.get('level')]
spots = lambda t: shapely.STRtree(shapely.points([(float(x), float(z)) for x, z in re.findall(r'^\s*\[(-?[\d.]+), (-?[\d.]+)\]', t, re.M)]))
new, old = spots(open('src/world/hung.ts').read()), spots(subprocess.check_output(['git', 'show', sys.argv[1] + ':src/world/hung.ts'], text=True)); Tf = shapely.STRtree(shapely.points([g['at'] for g in F]))
m = json.load(open('public/data/manifest.json')); S = m['chunk']; hit = []
for i, j, *_ in m['chunks']:
    c = unpack(Path(f'public/data/c/{i}_{j}.bin')); o = (m['x0'] + (i + 0.5) * S, m['z0'] + (j + 0.5) * S); bp, pr, rv = c('bp0'), c('pr0'), c('rv0'); V = c('vxy').reshape(-1, 2) * 0.01; pf = c('proof')
    for b in range(len(bp) - 1):
        if not (pf[bp[b]:bp[b + 1]] >= 0).any(): continue
        g = shapely.Polygon(V[rv[pr[bp[b]]]:rv[pr[bp[b]] + 1]] + o); f = Tf.query(g, predicate='intersects')
        if len(f) and len(new.query(g, predicate='intersects')) and not len(old.query(g, predicate='intersects')): hit.append(F[f[0]])
print(len(hit), 'pages'); done = 0
for g in hit if not os.environ.get('DRY') else []:
    x, z = (f'{v:g}' if v % 1 else str(int(v)) for v in g['at']); n = 0
    for p in glob.glob('src/world/book/*.ts'):
        s = open(p).read(); t = re.sub(rf"(\{{ at: \[{re.escape(x)}, {re.escape(z)}\],.*?\bflat: true)(?!, level)", r"\1, level: true", s)
        if t != s: open(p, 'w').write(t); n += 1
    done += n > 0
    if not n: print('by hand:', g['file'], g['at'], str(g['what'])[:80])
print(done, 'written')
