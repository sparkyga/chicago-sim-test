#!/usr/bin/env python3
"""The result of tests/tools/planes.mjs (--out planes.json) by neighborhood, what was built by hand only: which group, how much, where the worst is.
  python3 .v2/bin/planes_by_part.py planes.json [least m² of a group, 0.3]"""
import collections, glob, json, os, re, sys
A = json.load(open(sys.argv[1])); least = float(sys.argv[2]) if len(sys.argv) > 2 else 0.3
pts = [(float(m[1]), float(m[2]), os.path.basename(f)[:-3]) for f in glob.glob('.v2/hoods/*.md') for m in re.finditer(r'\[(-?[\d.]+), (-?[\d.]+)\]', open(f).read()) if 'towers' not in f and 'parks' not in f]
JOIN = {'wrigleyville': 'southport', 'lincolnnorth': 'broadway', 'lincolnwest': 'depaul', 'nearnorth': 'lincolneast', 'goldcoast': 'oldtown', 'ukrainian': 'westtown', 'gooseisland': 'westtown'}
G = {}
for f in A:
    for n in {s for s in f['sites'] if s}: G.setdefault(n, []).append(f)
P = collections.defaultdict(list)
for n, L in G.items():
    s = sum(f['area'] for f in L)
    if s < least: continue
    w = max(L, key=lambda f: f['area']); p = min(pts, key=lambda a: (a[0] - w['x']) ** 2 + (a[1] - w['z']) ** 2)[2]; P[JOIN.get(p, p)].append((s, n, L))
for p in sorted(P):
    print(f"\n## {p}: {sum(len(q[2]) for q in P[p])} places in {len(P[p])} groups, {sum(q[0] for q in P[p]):.0f} m²\n")
    for s, n, L in sorted(P[p], reverse=True): print(f"- `{n.replace('ext:', '')}` {s:.1f} m²: " + '; '.join(f"{f['x']:.1f},{f['z']:.1f} up {f['up']:.1f} ({f['area']:.1f} m² {f['lies']}{'' if f['gap'] < 2e-4 else ', %.0f mm' % (f['gap'] * 1000)})" for f in sorted(L, key=lambda f: -f['area'])[:4]))
