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
