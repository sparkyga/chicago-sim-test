#!/usr/bin/env python3
"""amend: changes pages of the book where they stand, or writes new ones, from lines of JSON.

  .venv/bin/python .v2/bin/amend.py changes.jsonl [NEWFILE.ts]       DRY=1 only says what it would do
A line: {"at": [x, z], "set": {"floors": 3, "wall": "0x8c5244", "marks": ["belt"]}, "drop": ["bay"], "note": "street photo of 2022"}
The page of the building that holds the point is looked for in the text of src/world/book, written as { at: [x, z], what: … } or as [x, z, 'what', { … }]. `set` replaces a key or adds it at the end (after a spread, so it counts),
`note` goes to the end of `what` in brackets. A building without a page gets one in NEWFILE (needs "what"), before the line that begins with `];`."""
import glob, json, os, re, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path.insert(0, 'pipeline')
import shapely, look
if len(sys.argv) < 2: print(__doc__); sys.exit()
_, B = look.load(); G = [b for b in B if b['poly'].area > 25]; T = shapely.STRtree([b['poly'] for b in G]); num = r'(-?\d+(?:\.\d+)?)'
F = {f: open(f).read() for f in sorted(glob.glob('src/world/book/*.ts')) if os.path.basename(f) not in ('index.ts', 'shelf.ts')}; new = sys.argv[2] if len(sys.argv) > 2 else None
def close(t, i):
    """The end of the bracket that opens at i; strings are skipped."""
    d = 0; q = None; j = i
    while j < len(t):
        c = t[j]
        if q: j += c == '\\'; q = None if c == q and t[j] == c else q
        elif c in '\'"`': q = c
        elif c in '{[(': d += 1
        elif c in '}])':
            d -= 1
            if not d: return j
        j += 1
    raise ValueError
def top(o):
    """The parts of an object's text { a: 1, b: [..] } at its first level, as [key, text]."""
    s = o[1:-1]; P = []; d = 0; q = None; k = 0; j = 0
    while j < len(s):
        c = s[j]
        if q:
            if c == '\\': j += 1
            elif c == q: q = None
        elif c in '\'"`': q = c
        elif c in '{[(': d += 1
        elif c in '}])': d -= 1
        elif c == ',' and not d: P.append(s[k:j].strip()); k = j + 1
        j += 1
    P.append(s[k:].strip()); return [[re.match(r'(\.\.\.)?[\w]*', p)[0] if ':' in p else p, p] for p in P if p]
js = lambda v: v if isinstance(v, str) and re.fullmatch(r'0x[0-9a-fA-F]{6}', v) else "'" + v.replace("'", '’') + "'" if isinstance(v, str) else '[' + ', '.join(map(js, v)) + ']' if isinstance(v, list) else json.dumps(v)
n = [0, 0, 0]; add = []
for l in open(sys.argv[1]):
    l = l.strip()
    if not l or l[0] != '{': continue
    c = json.loads(l); x, z = c['at']; k = T.query(shapely.Point(x, -z), predicate='intersects'); g = G[int(k[0])]['poly'] if len(k) else None; hit = None
    if g is None: print('no building', x, z); n[2] += 1; continue
    for f, t in F.items():
        for m in re.finditer(r"\bat: \[" + num + ', ' + num + r"\]|(?<=[\s\[(,])\[" + num + ', ' + num + ", '", t):
            a, b = (m[1], m[2]) if m[1] else (m[3], m[4])
            if abs(float(a) - x) < 60 and abs(float(b) - z) < 60 and g.contains(shapely.Point(float(a), -float(b))): hit = (f, m); break
        if hit: break
    S = c.get('set', {}); D = c.get('drop', [])
    if not hit:
        if not c.get('what') or not new: print('no page, no what:', x, z); n[2] += 1; continue
        add.append('  { ' + ', '.join([f'at: [{x}, {z}]', 'what: ' + js(c['what'] + (f" ({c['note']})" if c.get('note') else ''))] + [f'{a}: {js(v)}' for a, v in S.items()]) + ' },'); n[1] += 1; continue
    f, m = hit; t = F[f]
    if m[1]: i = t.rfind('{', 0, m.start()); e = close(t, i); o = t[i:e + 1]; w = None
    else: i0 = m.start(); e0 = close(t, i0); i = t.find('{', re.compile(r"'(?:[^'\\]|\\.)*'").search(t, i0).end(), e0); e = close(t, i) if i > 0 else -1; w = i0
    if i < 0 or (w is not None and e < 0): print('page of another shape', x, z, f); n[2] += 1; continue
    P = [p for p in top(t[i:e + 1]) if p[0] not in D]
    for a, v in S.items():
        q = next((p for p in P if p[0] == a and not p[1].startswith('...')), None); s = f'{a}: {js(v)}'
        if q: q[1] = s
        else: P.append([a, s])
    if c.get('note') and w is None:
        for p in P:
            if p[0] == 'what' and c['note'] not in p[1] and p[1][-1] in '\'"': p[1] = p[1][:-1] + f" ({c['note']})" + p[1][-1]
    t2 = t[:i] + '{ ' + ', '.join(p[1] for p in P) + ' }' + t[e + 1:]
    if c.get('note') and w is not None:
        s = re.compile(r"'(?:[^'\\]|\\.)*'").search(t2, w)
        if c['note'] not in s[0]: t2 = t2[:s.end() - 1] + f" ({c['note']})" + t2[s.end() - 1:]
    F[f] = t2; n[0] += 1
    if os.environ.get('DRY'): print(f, t2[i:i + 300])
if add: F[new] = re.sub(r'\n\];', lambda m: '\n' + '\n'.join(add) + '\n];', F[new], count=1)
if not os.environ.get('DRY'):
    for f, t in F.items():
        if open(f).read() != t: open(f, 'w').write(t)
print(f'{n[0]} pages changed, {n[1]} new, {n[2]} not')
