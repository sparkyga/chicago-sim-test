"""Takes out of src/world/book/*.ts the older pages of houses that have one in depaul-fronts.ts now (the first page counts, the suite `book` wants one a house). node .v2/bin/pages.mjs $OUT/pages2.json first."""
import glob, json, os, re, sys
sys.path.insert(0, 'pipeline'); import look, shapely
_, B = look.load(); B = [b for b in B if b['poly'].area > 20]; T = shapely.STRtree([b['poly'] for b in B]); at = lambda x, z: {int(i) for i in T.query(shapely.Point(x, -z), predicate='intersects')}
J = json.load(open(os.environ['OUT'] + '/pages2.json'))['pages']; mine = set(); [mine.update(at(p[0], p[1])) for p in J if 'front by facts' in p[3]]
old = [p for p in J if 'front by facts' not in p[3] and at(p[0], p[1]) & mine]; S = {f: open(f).read() for f in glob.glob('src/world/book/*.ts') if not f.endswith('depaul-fronts.ts')}; n = 0; left = []; ROOF = json.load(open('.v2/new/fronts-roof.json')) if os.path.exists('.v2/new/fronts-roof.json') else {}; key = {}
for p in J:
    if 'front by facts' in p[3]:
        for i in at(p[0], p[1]): key[i] = f'{p[0]:g},{p[1]:g}'
num = lambda v: re.escape(f'{v:g}' if abs(v) < 100000 else str(v)) + r'(?:\.0)?'
pair = {'[': ']', '{': '}'}
def end(s, i):
    d = 0; q = None
    while i < len(s):
        c = s[i]
        if q:
            if c == '\\': i += 1
            elif c == q: q = None
        elif c in '\'"`': q = c
        elif c in '[{(': d += 1
        elif c in ']})':
            d -= 1
            if d == 0: return i + 1
        i += 1
for p in old:
    hit = False
    for f, s in S.items():
        m = re.search(r'(\{ at: )?\[' + num(p[0]) + ', ' + num(p[1]) + r'(?=[\],])', s)
        if not m: continue
        a = m.start(); b = end(s, a)
        if s[b:b + 1] == ',': b += 1
        r = re.search(r'roof: (0x[0-9a-f]{6})', s[a:b])
        for i in at(p[0], p[1]):
            if r and i in key: ROOF.setdefault(key[i], r[1])
        l0 = s.rfind('\n', 0, a) + 1; l1 = s.find('\n', b)
        if not s[l0:a].strip() and re.fullmatch(r'\s*(//.*)?', s[b:l1]): S[f] = s[:l0] + s[l1 + 1:]
        else: S[f] = s[:a] + s[b:].lstrip(' ')
        n += 1; hit = True; break
    if not hit: left.append((p[0], p[1], p[3][:50]))
json.dump(ROOF, open('.v2/new/fronts-roof.json', 'w'), indent=0)
for f, s in S.items(): open(f, 'w').write(s)
print(n, 'old pages out;', len(left), 'not found', left[:12])
