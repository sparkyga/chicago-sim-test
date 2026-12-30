#!/usr/bin/env python3
"""readings: what helpers read off the sheets of pairs.py (briefs/lve-reading.md) becomes pages of the book.

  .venv/bin/python .v2/bin/readings.py DIR [DIR …]            writes src/world/book/lakevieweast-seen.ts from DIR/read.jsonl and takes the lines of the pages it replaces out of their files
  DRY=1 only says what would happen.  SKIP="x,z …" buildings that stay as they are.   DIR/fix.jsonl: my own corrections, the same fields, read last ("skip": true leaves a building alone)

A page that is drawn by hand (made) keeps its page. What a reading does not say stays as the old page had it. Reading twice gives the same file: $OUT/before.json keeps the pages as they were before the first run."""
import glob, gzip, json, os, re, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path[:0] = ['pipeline']
if len(sys.argv) < 2: print(__doc__); sys.exit()
import shapely, look
OUT = os.environ.get('OUT', '/tmp/v2out'); FILE = 'src/world/book/lakevieweast-seen.ts'; STORE = '.v2/seen-lakevieweast.json'; DRY = os.environ.get('DRY')
S = json.load(gzip.open('.v2/seen.json.gz'))['p']; osm, B = look.load(); K = {}
for b in B:
    q = b['poly'].representative_point(); K[f'{q.x:.1f},{-q.y:.1f}'] = b
OK = dict(kind='garage frame brick greystone courtyard store modern industrial bigbox civic towerOld towerConcrete towerGlass church deck canopy', trim='limestone grey cream brown white dark green red', frame='black white green brown cream grey oxblood bronze', metal='black green brown cream',
          win='tall pair triple small steel wide class slider french', head='stone arch round brick hood none wood full fifties', top='coping metal stone step curve gable mansard piers', edge='none band frieze corbel', bay='none slant square turret', type='loggias balconies piers boxes slabs ribbon grid', porch='none hood posts piers wide stack awning canopy slab',
          sells='tavern restaurant taqueria pizza cafe cleaner hair clothes grocer bakery bank dentist books hardware florist liquor nails optician phone furniture realty tailor pet bike laundry gym noodles jeweler gallery'); OK = {k: set(v.split()) for k, v in OK.items()}
ORDER = 'at what kind is floors base high flat wall side roof round trim frame metal win head top edge marks set bay type box door porch shop sells arch made'.split()
full = json.load(open(f'{OUT}/full.json'))['full']; T = shapely.STRtree([shapely.Point(p['at'][0], -p['at'][1]) for p in full])
store = json.load(open(STORE)) if os.path.exists(STORE) else {}; told = dict(kept=0, fits=0, hidden=0, other=0, page=0); lines = {}
J = json.load(open(f'{OUT}/full.json')); HUNG = shapely.STRtree([shapely.Point(x, -z) for x, z in J['hung']])
c = f'{OUT}/cleared.json'
if not os.path.exists(c) or any(os.path.getmtime(g) > os.path.getmtime(c) for g in glob.glob('src/landmarks/**/*.ts', recursive=True)): import subprocess; subprocess.run(['node', 'tests/tools/cleared.mjs', c], check=True, stdout=subprocess.DEVNULL)
WHOLE = shapely.union_all([shapely.Polygon([(x, -z) for x, z in r]).buffer(0) for r in json.load(open(c)) if len(r) > 2]); shapely.prepare(WHOLE)
ORIELS = json.load(open('.v2/oriels-at.json')) if os.path.exists('.v2/oriels-at.json') else {}
DECKS = json.load(open('.v2/decks-at.json')) if os.path.exists('.v2/decks-at.json') else {}
FIT = json.load(open('.v2/fit-lakevieweast.json')) if os.path.exists('.v2/fit-lakevieweast.json') else {}
def hexa(v):
    """A colour as read, with a sixth of its strength taken out where it is strong: the light of the game makes red and orange brick glow more than the street does."""
    v = int(v, 16) if isinstance(v, str) else v; c = [v >> 16, v >> 8 & 255, v & 255]; g = c[0] * .3 + c[1] * .59 + c[2] * .11; k = 0.17 * min(1, max(0, (max(c) - min(c)) / max(1, max(c)) - 0.25) / 0.2); return sum(round(a + (g - a) * k) << s for a, s in zip(c, (16, 8, 0)))
for d in sys.argv[1:]:
    L = {l.split(' | ')[0]: l.split(' | ')[1:3] for l in open(f'{d}/list.txt')}; R = {}
    shots = {str(s['n']): s for s in json.load(open(f'{d}/shots.json'))}
    for f in ('read.jsonl', 'fix.jsonl'):
        if not os.path.exists(f'{d}/{f}'): continue
        for l in open(f'{d}/{f}'):
            if not l.strip(): continue
            try: r = json.loads(l)
            except ValueError as e: print('not read:', d, l[:80]); continue
            R[str(r['n'])] = {**R.get(str(r['n']), {}), **r} if f == 'fix.jsonl' else r
    for n, r in R.items():
        at, address = L[n]; b = K[at]
        if at in os.environ.get('SKIP', '').split() or r.get('skip'): told['kept'] += 1; store.pop(at, None); continue
        if r.get('fits') and not r.get('take'): told['fits'] += 1; continue
        if r.get('seen') == 'other': told['other'] += 1; print('other:', d.split('/')[-1], n, at, address, r.get('note', '')[:140]); continue
        k = [int(i) for i in T.query(b['poly'], predicate='intersects')]; old = dict(full[min(k)]) if k else {}
        if at in store: old = dict(store[at]['old'])
        whole, hung = WHOLE.intersection(b['poly']).area > 0.6 * b['poly'].area, len(HUNG.query(b['poly'], predicate='intersects')) > 0
        if old.get('made') or whole and at not in DECKS:  # drawn by hand, or something hangs on it: only a look with one's own eyes changes that
            told['kept'] += 1; store.pop(at, None); print('by hand:', d.split('/')[-1], n, at, address, 'whole' if whole else 'made', '|', r.get('why')); continue
        if r.get('seen') == 'hidden' and len(r) < 6: told['hidden'] += 1; continue
        p = {a: c for a, c in old.items() if a not in ('part', 'what')}; x, z = map(float, at.split(',')); p['at'] = [x, z]
        for a, v in OK.items():
            if a in r:
                if r[a] in v: p[a] = r[a]
                elif r[a]: print('unknown:', d.split('/')[-1], n, a, r[a])
        for a in ('wall', 'side', 'box'):
            if r.get(a): p[a] = hexa(r[a])
        if isinstance(r.get('floors'), int): p['floors'] = r['floors']
        if at in FIT: p.update(floors=FIT[at]) if FIT[at] else p.pop('floors', None)  # storeys the measured height has room for
        if isinstance(r.get('door'), (int, float)) and 0 <= r['door'] <= 1: p['door'] = r['door']
        if 'marks' in r: p['marks'] = [m for m in r['marks'] if m in ('belt', 'quoins', 'garden', 'rough')]
        if 'shop' in r: p['shop'] = bool(r['shop']); p.pop('sells', None) if not r['shop'] else None
        if r.get('shop') is False and p.get('kind') == 'store': p['kind'] = 'brick'
        if p.get('shop') or p.get('sells'): p['base'] = 0.2
        elif isinstance(r.get('steps'), (int, float)): p['base'] = round(min(1.9, max(0.15, 0.18 * r['steps'])), 2)
        if p.get('kind') not in ('modern', 'courtyard', 'towerConcrete', 'towerGlass'): p.pop('type', None); p.pop('box', None)
        if p.get('type') != 'boxes': p.pop('box', None)
        if p.get('win') == 'class' and p.get('kind') != 'civic': p['win'] = 'triple'
        if r.get('roof') == 'flat' and b.get('roof'): p['flat'] = True
        elif r.get('roof') in ('gable', 'side', 'hip', 'mansard'): p.pop('flat', None)
        for a in ('high', 'base', 'round', 'roof', 'door', 'flat'):  # my corrections may say these too
            if a in r and a != 'roof' and a in ('high', 'base', 'round', 'flat'): p[a] = r[a]
        if ORIELS.get(at): p.update(ORIELS[at]); 'top' in ORIELS[at] and p.pop('metal', None)  # its cornice is drawn by hand
        if hung or at in ORIELS or at in DECKS: p.update(made=True, bay='none', porch='none')  # the walls stay flat behind what hangs on them
        note = re.sub(r'\s+', ' ', r.get('note') or r.get('front') or '').strip(); note = (note if len(note) < 190 else note[:190].rsplit(' ', 1)[0]).rstrip('.;:, '); year = shots[n]['date'][:4] if n in shots else '2022'
        old_what = old.get('what', ''); m = re.search(r'\b(1[89]\d\d|20[0-2]\d)s?\b', old_what.split(':')[0]); a = re.sub(r'^(\S+) (North|South|West|East) (.*?) (Street|Avenue|Parkway|Place|Road|Boulevard|Drive|Court)\b', lambda q: f'{q[1]} {q[2][0]} {q[3]}', address).strip()
        p['what'] = f"{a}{', ' + m[1] if m else ''}: {note + '; ' if note else ''}photo of {year}"; store[at] = dict(old={**old, 'part': None}, page=p); told['page'] += 1
def js(v): return json.dumps(v, ensure_ascii=False) if not isinstance(v, str) else "'" + v.replace('\\', '').replace("'", '’') + "'"
def line(p): return '  { ' + ', '.join(f"{a}: {('0x%06x' % p[a]) if a in ('wall', 'side', 'roof', 'box') else '[' + ', '.join(js(m) for m in p[a]) + ']' if a in ('marks', 'at') else js(p[a])}" for a in ORDER if a in p and p[a] is not None and p[a] is not False) + ' },'
print(told, len(store), 'pages in all')
if DRY: sys.exit()
json.dump(store, open(STORE, 'w'), ensure_ascii=False, separators=(',', ':'), indent=0)
PH = {tuple(map(float, m)) for m in re.findall(r'^  \[(-?[\d.]+), (-?[\d.]+),', open('src/world/book/lakevieweast-photos.ts').read(), re.M)}; store = {k: v for k, v in store.items() if tuple(map(float, k.split(','))) not in PH}  # the chain of .v2/photos knows these better
P = [store[k]['page'] for k in sorted(store, key=lambda k: (store[k]['page']['what'].split(':')[0].split(' ', 1)[-1], store[k]['page']['at'][1]))]; C = [P[i:i + 250] for i in range(0, len(P), 250)]
open(FILE, 'w').write("import type { Page } from './index';\n\n/** Lake View between Greenview and Pine Grove, as street photos of the open archive Mapillary show it: storeys, brick, windows, bays, doors and shops of each front were read off a photo beside the same view of the game.\n *  Size and height are from the survey, roofs from the picture from the air, years from the records. These pages come before all others of this part. */\n" + ''.join(f"const s{i}: Page[] = [\n" + '\n'.join(map(line, c)) + '\n];\n' for i, c in enumerate(C)) + f"export const seen: Page[] = [{', '.join(f'...s{i}' for i in range(len(C)))}];\n")
G = shapely.STRtree([K[k]['poly'] for k in store]); gone = 0
for f in glob.glob('src/world/book/*.ts'):
    if f == FILE: continue
    t = open(f).read().split('\n'); keep = []
    for l in t:
        m = re.match(r'^\s*\{ at: \[(-?[\d.]+), (-?[\d.]+)\],.*\},?\s*$', l)
        if m and len(G.query(shapely.Point(float(m[1]), -float(m[2])), predicate='intersects')): gone += 1; continue
        keep.append(l)
    if len(keep) < len(t): open(f, 'w').write('\n'.join(keep))
print(gone, 'older pages taken out')
