"""Drawn fronts on houses that somebody built on by hand before: x z address | what stands there (src/world/hung.ts, made by HUNG=1 of the suite houses)."""
import re, sys
sys.path.insert(0, 'pipeline'); import look, shapely
_, B = look.load(); T = shapely.STRtree([b['poly'] for b in B]); D = {}
at = lambda x, z: [int(i) for i in T.query(shapely.Point(x, -z), predicate='intersects')]
for m in re.finditer(r"\[(-?[\d.]+), (-?[\d.]+)[^\]]*\],? *// (.*)", open('src/world/hung.ts').read()):
    c = ' '.join(w.strip(',') for w in m[3].split() if not re.match(r'ext:(td|df)-', w) and 'signs' not in w)
    if c:
        for i in at(float(m[1]), float(m[2])): D[i] = c
for f in ('data', 'more'):
    for l in open(f'src/landmarks/hoods/depaul-fronts.{f}.ts'):
        m = re.match(r"  \[(-?[\d.]+), (-?[\d.]+), \{ p.*?(// .*)?$", l)
        if m:
            for i in at(float(m[1]), float(m[2])):
                if i in D: print(m[1], m[2], m[3], '|', D[i])
import glob, json
mine = {i: (m[0], m[1]) for f in ('src/landmarks/hoods/depaul-fronts.data.ts', 'src/world/book/depaul-fronts.ts') for m in re.findall(r'(?:at: |^  )\[(-?[\d.]+), (-?[\d.]+)', open(f).read(), re.M) for i in at(float(m[0]), float(m[1]))}
for f in glob.glob('src/landmarks/**/*.ts', recursive=True):
    if 'depaul-fronts' in f: continue
    for m in re.findall(r'world\.cut\((-?[\d.]+), (-?[\d.]+)', open(f).read()):
        for i in at(float(m[0]), float(m[1])):
            if i in mine: print('drawn whole:', *mine[i], f.split('/')[-1])
