#!/usr/bin/env python3
"""readings: pages of the book out of what helpers read from street photos (one JSON object a house, see .v2/briefs/reading.md).

  .venv/bin/python .v2/bin/readings.py src/world/book/southport-seen.ts southportSeen "Heading of the file" a.jsonl [b.jsonl …]
Writes the whole file again each time. A house gets a page if it was clearly another one (fit 0 or 1), or has no page and small faults (fit 2, clearly seen). Houses drawn by hand (`made`) are left and listed.
Single-line pages that stand for the same house in other files of the part are taken out; what they know of the outline (flat, high, round, roof) goes along."""
import glob, gzip, json, math, os, re, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path[:0] = ['pipeline']
import shapely, look
OUT = os.environ.get('OUT', '/tmp/v2out'); out, name, head, files = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]; PRE = os.environ.get('OLD', 'southport,wrigleyville').split(',')
osm, B = look.load(); T = shapely.STRtree([b['poly'] for b in B])
def house(x, z): k = T.query(shapely.Point(x, -z), predicate='intersects'); return int(k[0]) if len(k) else None
# every page as it comes out, without those of this file
f = f'{OUT}/full.json'
keep = open(out).read() if os.path.exists(out) else None
if True: open(out, 'w').write(f"import type {{ Page }} from './index';\nexport const {name}: Page[] = [];\n")
subprocess.run(['node', '.v2/bin/pages.mjs', f, 'full'], check=True, stdout=subprocess.DEVNULL)
J = json.load(open(f)); old = {}
for p in J['pages']:
    p.pop('file', None)
    k = house(*p['at'])
    if k is not None: old.setdefault(k, p)
MEM = os.path.join(os.path.dirname(files[0]), 'older-pages.json'); mem = json.load(open(MEM)) if os.path.exists(MEM) else {}  # what the pages said that this file has replaced
for at, p in mem.items(): k = house(*map(float, at.split(','))); old.setdefault(k, p)
hung = {house(h[0], h[1]) for h in J['hung'] if len(h) < 3 or not h[2]}
import numpy as np
def eave(b):
    """Height of the front wall: to the edge of the roof."""
    r = b['roof']
    if not r: return b['h']
    c = b['poly'].centroid; X = shapely.get_coordinates(b['poly'].exterior) - [c.x, c.y]; u = X[:, 0] * math.cos(b['th']) + X[:, 1] * math.sin(b['th']); v = -X[:, 0] * math.sin(b['th']) + X[:, 1] * math.cos(b['th']); d = abs((v if r['axis'] == 0 else u) - r['off']); t = u if r['axis'] == 0 else v; k = max(0, (np.ptp(t) - np.ptp(v if r['axis'] == 0 else u)) / 2); d = np.maximum(d, abs(t - r['t0']) - k) if r['kind'] == 'hip' else d; return max(2.5, r['top'] - r['slope'] * d.max() - b['gmed'])
SAY = dict(kind='frame brick greystone courtyard store modern industrial bigbox'.split(), trim='limestone grey cream brown white dark green red'.split(), frame='black white green brown cream grey oxblood bronze'.split(), metal='black green brown cream'.split(), win='tall pair triple small steel wide slider french'.split(), head='stone arch round brick hood none wood full'.split(), top='coping metal stone step curve gable mansard piers'.split(), edge='none band frieze corbel'.split(), bay='none slant square turret'.split(), porch='none hood posts piers wide stack awning canopy slab'.split())
SEEN = json.load(gzip.open('.v2/seen.json.gz'))['p']
rows, left, seen = [], [], {}
for q in files:
    for l in open(q):
        d = json.loads(l) if l.strip() else None
        if d: seen[d['at']] = {**seen.get(d['at'], {}), **d}
for at, d in seen.items():
    x, z = map(float, at.split(',')); k = house(x, z); o = old.get(k); b = B[k]; t = b.get('tags') or {}; addr = f"{t.get('addr:housenumber', '')} {t.get('addr:street', '').replace('North ', 'N ').replace('West ', 'W ').replace(' Street', '').replace(' Avenue', '').replace(' Place', ' Pl')}".strip()
    if d.get('skip') or not d.get('see') or d.get('fit') is None or not d.get('kind') and not (d.get('set') or d['fit'] == 2 and d['see'] == 2 and d.get('wall')) or d['fit'] == 3 and not d.get('set'): continue
    if ((o and o.get('made')) or k in hung) and not d.get('set'): 
        if d['fit'] <= 1 or d.get('note'): left.append(f"{at} {addr} fit {d['fit']}: {d.get('note', '')[:300]}")
        continue
    small = d['fit'] == 2 and not d.get('set')
    if small and (d['see'] < 2 or 'wall' not in d): continue
    v = {a: w for a, w in (o or {}).items() if a not in ('at', 'what')} if small or not d.get('kind') else {};
    for a in ('wall', 'side', 'roof', 'box'):
        if isinstance(v.get(a), int): v[a] = f'0x{v[a]:06x}'
    base = dict(v); P = o or {}; pitched = b.get('roof') is not None
    for a, w in SAY.items():
        if d.get(a) in w: v[a] = d[a]
    if small and o: v = {**{a: w for a, w in v.items() if a in ('wall', 'trim', 'frame')}, **{a: w for a, w in base.items() if a not in ('wall', 'trim', 'frame')}}
    if d.get('fl') and not (small and o): v['floors'] = int(d['fl'])
    for a in ('high', 'round', 'roof'):
        if a in P: v[a] = P[a]
    if d.get('round'): v['round'] = True
    if d.get('gable') is False and (pitched or P.get('flat')): v['flat'] = True
    if d.get('gable') and not pitched and v.get('top') in (None, 'coping'): v['top'] = 'gable'
    if d.get('gable') and pitched and v.get('kind') == 'frame': v.pop('top', None)
    if 'top' not in v and d.get('gable') is False and not o: v['top'] = 'coping'
    if v.get('top') == 'metal' and 'metal' not in v: v['metal'] = 'brown'
    if d.get('low') and v.get('bay') not in (None, 'none') and not (small and o): v['oriel'] = True
    if d.get('gable') and not pitched and v.get('kind') in ('frame', 'brick') and v.get('fl' if 0 else 'floors') and not (small and o) and not (d.get('set') or {}).get('flat'):  # as .v2/photos/book.py does it: a dormer spoils the fit of the survey, the photo knows better
        import numpy as np; g = b['poly'].minimum_rotated_rectangle.exterior.coords; e1, e2 = np.subtract(g[1], g[0]), np.subtract(g[2], g[1]); w_, way = (np.hypot(*e1), e2) if np.hypot(*e1) < np.hypot(*e2) else (np.hypot(*e2), e1)
        if 4.5 < w_ < 11 and b['poly'].area < 260: top_ = b.get('h') or 8; ridge = top_ + 0.6; ev = min(max(0.8 + v['floors'] * 3.0 + 0.4, ridge - 1.05 * w_ / 2), ridge - 0.55 * w_ / 2); v['gable'] = [round(ev, 1), round(ridge, 1), round(math.degrees(math.atan2(way[1], way[0])) % 180)]; v.pop('top', None); v.pop('high', None); v.pop('flat', None)
    if d.get('wall'): v['wall'] = '0x' + d['wall'][1:].lower()
    if d.get('side_wall'): v['side'] = '0x' + d['side_wall'][1:].lower()
    if 'marks' in d: v['marks'] = [m for m in d['marks'] if m in ('belt', 'quoins', 'garden', 'rough')]
    if d.get('steps') is not None and not d.get('shop'): v['base'] = round(max(0.15, min(1.65, d['steps'] * 0.17)) / 0.15) * 0.15; v['base'] = round(v['base'], 2)
    if d.get('door') is not None: v['door'] = round(min(0.9, max(0.1, float(d['door']))), 2)
    if d.get('shop') or d.get('sells') or v.get('kind') == 'store': v['shop'] = True
    if d.get('sells'): v['sells'] = d['sells'] if isinstance(d['sells'], str) else d['sells'][0]
    if P.get('sells') and v.get('shop') and 'sells' not in v: v['sells'] = P['sells']
    if d.get('type'): v['type'] = d['type']
    n = re.sub(r"\s+", ' ', d.get('note') or '').replace("'", '’'); n = re.split(r'(?<=[.;]) ', n); s = ''
    for part in n:
        if len(s) + len(part) > 170 and s: break
        s += (' ' if s else '') + part
    s = re.sub(r'\b(Metres|WALL)\b.*$|\(records[^)]*\)', '', s).strip(); s = s[:1].lower() + s[1:]; S_ = sorted(SEEN.get(at, []), key=lambda p: (-p[7], -p[5])); year = S_[0][1][:4] if S_ else '2024'
    v.update({a: w for a, w in (d.get('set') or {}).items()})
    if v.get('floors') and not v.get('made'):  # as many storeys as the survey has room for (suite book)
        H_ = (v.get('gable') or [None])[0] or v.get('high') or eave(b) or 8; n_ = v['floors']; kd = v.get('kind') or ''; bs = v.get('base', {'frame': 0.75, 'greystone': 1.35, 'modern': 0.15}.get(kd, 1.05)); ed = 0.4 if kd == 'frame' else 0.8
        room = lambda n: (H_ - 5.0) / max(1, n - 1) if v.get('shop') or kd == 'store' else (H_ - bs - ed) / n
        while n_ > 1 and room(n_) < 2.65: n_ -= 1
        v['floors'] = n_ if 2.65 <= room(n_) <= 7.5 and (n_ > 1 or H_ > 6) else None
    if v.get('floors') == 1 and (v.get('shop') or v.get('kind') == 'store'): v['floors'] = None  # a shop of one floor has no floors over it to count
    for a in [a for a, w in v.items() if w is None]: v.pop(a)
    word = {'frame': 'boards', 'brick': 'brick', 'greystone': 'grey stone', 'store': 'a shop with floors above' if v.get('floors', 1) > 1 else 'a shop', 'courtyard': 'a block of flats', 'modern': 'a newer building', 'industrial': 'a workshop', 'bigbox': 'a store', 'civic': 'a public building', 'church': 'a church'}.get(v.get('kind'), 'a house')
    v['what'] = f"{addr}: {s.rstrip('.; ') if s and re.search('brick|board|stone|shingle|flat|house|shop|box', s[:60]) else word + (', ' + s.rstrip('.; ') if s else '')}; street photo of {d.get('year', year)}" + (', only partly seen' if d['see'] < 2 else ''); rows.append((k, x, z, v, o))
    if o: mem[at] = {a: o[a] for a in o if a not in ('at', 'what')}
order = 'what kind is floors base high flat gable round wall side roof trim frame metal win head top edge marks set bay oriel over attic foot doors door porch shop sells type box arch made'.split()
def lit(a, v): return v if a in ('wall', 'side', 'roof', 'box') and isinstance(v, str) else f'0x{v:06x}' if a in ('wall', 'side', 'roof', 'box') else 'true' if v is True else 'false' if v is False else str(v) if isinstance(v, (int, float)) else '[' + ', '.join(str(m) if isinstance(m, (int, float)) else f"'{m}'" for m in v) + ']' if isinstance(v, list) else "'" + v + "'"
T_ = "import type { Page } from './index';\n\n/** " + head + " */\nexport const " + name + ': Page[] = [\n' + ''.join('  { at: [%s, %s], %s },\n' % (x, z, ', '.join(f'{a}: {lit(a, v[a])}' for a in order if a in v)) for _, x, z, v, _ in rows) + '];\n'
open(out, 'w').write(T_)
gone = {r[0] for r in rows}; n = 0
for g in glob.glob('src/world/book/*.ts'):
    if g == out or not any(os.path.basename(g).startswith(p) for p in PRE): continue
    L = open(g).read().split('\n'); K = []
    for l in L:
        m = re.match(r'\s*\{ at: \[(-?[\d.]+), (-?[\d.]+)\].*\},\s*$', l)
        if m and house(float(m[1]), float(m[2])) in gone: n += 1; continue
        K.append(l)
    if len(K) != len(L): open(g, 'w').write('\n'.join(K))
json.dump(mem, open(MEM, 'w'), indent=0)
print(len(rows), 'pages,', n, 'older single lines taken out,', len(left), 'drawn by hand and left:'); print('\n'.join(left))
