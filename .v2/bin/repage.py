#!/usr/bin/env python3
"""repage: change what pages of the book say, from a list, one building a line. A page that exists is changed where it stands; a building without one gets a new page in the file given.

  .venv/bin/python .v2/bin/repage.py src/world/book/wickerpark-photos.ts changes.txt [DRY=1]

A line:  x,z | set | key=value key=value … | anything          `key=` alone takes a key out. Values: 0x… numbers, true/false, words, marks=belt+garden (marks=none for an empty list).  what=… last, may have blanks
Lines with `ok`, `?`, `new` and those that begin with # are left alone. `photo=2019` puts "street photo of 2019" at the end of `what` (once)."""
import glob, os, re, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path.insert(0, 'pipeline')
import shapely, look
if len(sys.argv) < 3: print(__doc__); sys.exit()
osm, B = look.load(); G = [b for b in B if b['poly'].area > 25]; T = shapely.STRtree([b['poly'] for b in G])
order = re.findall(r"import\('\./([\w-]+)'\)", open('src/world/book/shelf.ts').read()); num = r'(-?\d+(?:\.\d+)?)'
KEYS = {'kind', 'is', 'floors', 'base', 'high', 'flat', 'wall', 'side', 'roof', 'round', 'trim', 'frame', 'metal', 'win', 'head', 'top', 'edge', 'marks', 'set', 'bay', 'type', 'box', 'door', 'porch', 'shop', 'sells', 'arch', 'made'}
VAL = {'kind': 'garage frame brick greystone courtyard store modern industrial bigbox civic towerOld towerConcrete towerGlass church deck canopy', 'trim': 'limestone grey cream brown white dark green red', 'frame': 'black white green brown cream grey oxblood bronze', 'metal': 'black green brown cream', 'win': 'tall pair triple small steel wide class slider french',
 'head': 'stone arch round brick hood none wood full fifties', 'top': 'coping metal stone step curve gable mansard piers', 'edge': 'none band frieze corbel', 'bay': 'none slant square turret', 'type': 'loggias balconies piers boxes slabs ribbon grid', 'porch': 'none hood posts piers wide stack awning canopy slab', 'arch': 'pointed round',
 'sells': 'tavern restaurant taqueria pizza cafe cleaner hair clothes grocer bakery bank dentist books hardware florist liquor nails optician phone furniture realty tailor pet bike laundry gym noodles jeweler gallery'}
def ts(k, v):
    if k == 'marks': m = [a for a in re.split(r'[+,]', v) if a in ('belt', 'quoins', 'garden', 'rough', 'ad')]; return '[' + ', '.join(f"'{a}'" for a in m) + ']'
    if k in VAL:
        if v not in VAL[k].split(): raise ValueError(f'{k}={v}')
        return f"'{v}'"
    if k in ('wall', 'side', 'roof', 'box'):
        if not re.fullmatch(r'0x[0-9a-fA-F]{6}', v): raise ValueError(f'{k}={v}')
        return v.lower()
    if v in ('true', 'false'): return v
    float(v); return v
new = sys.argv[1]; F = {}; IDX = []
for n in order:
    f = f'src/world/book/{n}.ts'; F[f] = open(f).read().split('\n')
    for i, l in enumerate(F[f]):
        m = re.match(r"\s*\{ at: \[" + num + ', ' + num + r'\], .*\},?\s*(//.*)?$', l)
        if m: IDX.append((float(m[1]), float(m[2]), f, i))
        elif (m := re.search(r"at: \[" + num + ', ' + num + r'\]', l)) and 'what: ' in l and l.count('at: [') == 1: IDX.append((float(m[1]), float(m[2]), f, i))
if new not in F: F[new] = open(new).read().split('\n')
PT = shapely.STRtree([shapely.Point(p[0], -p[1]) for p in IDX]); n = [0, 0]; add = []; bad = []
def change(l, kv):
    for k, v in kv:
        pat = r", " + k + r": (\[[^\]]*\]|'(?:[^'\\]|\\.)*'|\"[^\"]*\"|[^,}]+?)(?=, \w+: |, \.\.\.| \})"
        l = re.sub(pat, '', l)
        if v is not None: l = re.sub(r' \}(,?)(\s*(//.*)?)$', lambda m: f', {k}: {v} }}{m[1]}{m[2]}', l)
    return l
for raw in open(sys.argv[2]):
    p = [a.strip() for a in raw.strip().split('|')]
    if raw.startswith('#') or len(p) < 3 or not p[1].startswith('set'): continue
    try:
        x, z = map(float, p[0].split(',')); k = T.query(shapely.Point(x, -z), predicate='intersects')
        if not len(k): raise ValueError('no building')
        b = G[int(k[0])]; body = p[2]; what = None
        if (m := re.search(r'\bwhat=(.*)$', body)): what = m[1].strip(); body = body[:m.start()]
        kv, photo = [], None
        for a in body.split():
            key, _, v = a.partition('=')
            if key == 'photo': photo = v; continue
            if key not in KEYS: raise ValueError(a)
            kv.append((key, ts(key, v) if v else None))
        q = [IDX[i] for i in PT.query(b['poly'].buffer(0.05), predicate='intersects')]; q.sort(key=lambda a: list(F).index(a[2]))
        note = f'after a street picture of {photo}' if photo else None
        if q:
            f, i = q[0][2:]; l = change(F[f][i], kv); m = re.search(r"what: ('(?:[^'\\]|\\.)*'|\"[^\"]*\")", l)
            if m:
                w = what or m[1][1:-1]
                if note: w = re.sub(r'(, |; |\()?(records?, )?no photo( of (a|the) front)?\)?', '', w); w = re.sub(r',? ?(after|by) records?$|[;,] records$', '', w).rstrip(' ,;'); w = re.sub(r'; after a street picture of \d{4}$', '', w) + '; ' + note
                w = w.replace("\\'", "'"); w = ('"' + w + '"') if "'" in w else f"'{w}'"; l = l[:m.start(1)] + w + l[m.end(1):]
            if l != F[f][i]: F[f][i] = l; n[0] += 1
        elif any(v is not None for _, v in kv) or what:
            t = b['tags'] or {}; w = what or f"{t.get('addr:housenumber', '')} {re.sub(r'^(North|West|South|East) ', lambda m: m[1][0] + ' ', re.sub(r' (Street|Avenue|Boulevard|Court|Road|Place)$', '', t.get('addr:street', '')))}".strip() or 'A house without an address'; w += ('; ' + note) if note and note not in w else ''
            w = ('"' + w + '"') if "'" in w else f"'{w}'"; add.append(f"  {{ at: [{x:g}, {z:g}], what: {w}" + ''.join(f', {k}: {v}' for k, v in kv if v is not None) + ' },'); n[1] += 1
    except Exception as e: bad.append(f'{raw.strip()[:110]}  <- {e}')
if add:
    L = F[new]; e = max(i for i, l in enumerate(L) if l.strip() == '];'); L[e:e] = add
if not os.environ.get('DRY'):
    for f, L in F.items():
        s = '\n'.join(L)
        if s != open(f).read(): open(f, 'w').write(s)
print(n[0], 'pages changed,', n[1], 'new;', len(bad), 'lines not read'); print('\n'.join(bad))
