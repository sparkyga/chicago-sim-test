#!/usr/bin/env python3
"""dress: puts what helpers wrote about photos (see .v2/briefs/photos-helper.md) into the book and the hoods: changes the fields of pages where they stand, writes new pages for houses without one, and rows of parts for the walls.

  .venv/bin/python .v2/bin/dress.py answers.jsonl [more …] [--sure 0.5] [--dry]        overrides: a later line for the same place counts
New pages go into src/world/book/lincolnnorth-main.ts, parts into src/landmarks/hoods/lincolnnorth-main.ts; both keep a marker line, everything between is written again only for the places in the answers.
Pages written as lists or loops cannot be changed this way; they are named at the end."""
import json, math, os, re, subprocess, sys, collections
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path[:0] = ['pipeline', '.v2/bin']
args = sys.argv[1:]; sure = float(args[args.index('--sure') + 1]) if '--sure' in args else 0.5; DRY = '--dry' in args; files = [a for a in args if a.endswith('.jsonl')]
if not files: print(__doc__); sys.exit()
sys.argv = ['fronts.py', 'none']; import shapely, fronts as F
import gzip; SEEN = json.load(gzip.open('.v2/seen.json.gz'))['p']
IDX = open('src/world/book/index.ts').read(); keys = lambda n: set(re.findall(r'(\w+):', re.search(r'export const ' + n + r' = \{([^}]*)\}', IDX)[1]))
OK = {'kind': keys('KIND'), 'is': keys('IS'), 'trim': keys('TRIM'), 'frame': keys('FRAME'), 'metal': keys('METAL'), 'win': keys('WINDOW'), 'head': keys('OVER'), 'top': keys('CREST'), 'edge': keys('EDGE'), 'bay': keys('BAY'), 'porch': keys('ENTRY'), 'type': {'loggias', 'balconies', 'piers', 'boxes', 'slabs', 'ribbon', 'grid'}, 'sells': set(re.findall(r"'(\w+)'", re.search(r'TRADES = \[([^\]]*)\]', IDX)[1])) - {'none'}}
NUM, COL, BOO = {'floors', 'base', 'high', 'door', 'set'}, {'wall', 'side', 'roof', 'box'}, {'flat', 'round', 'shop', 'made'}; ORDER = ['at', 'what', 'kind', 'is', 'type', 'floors', 'base', 'high', 'flat', 'wall', 'side', 'box', 'round', 'trim', 'frame', 'metal', 'win', 'head', 'top', 'edge', 'marks', 'set', 'bay', 'door', 'porch', 'shop', 'sells', 'made', 'roof']
hexa = lambda v: v if isinstance(v, str) and re.fullmatch(r'0x[0-9a-fA-F]{6}', v) else None
def calm(v):
    """The light of the game makes colours stronger than a photo shows them: a fifth less of it."""
    v = hexa(v)
    if not v: return v
    c = [int(v[i:i + 2], 16) for i in (2, 4, 6)]; g = 0.3 * c[0] + 0.55 * c[1] + 0.15 * c[2]; k = 0.8 if max(c) - min(c) > 24 else 1; return '0x' + ''.join(f'{round(g + (e - g) * k):02x}' for e in c)
def ts(k, v):
    if k in OK: return f"'{v}'" if v in OK[k] else None
    if k in NUM: return f'{v:g}' if isinstance(v, (int, float)) and not isinstance(v, bool) else None
    if k in COL: return calm(v) or None
    if k in BOO: return 'true' if v is True else 'false' if v is False else None
    if k == 'marks': return '[' + ', '.join(f"'{m}'" for m in v if m in ('belt', 'quoins', 'garden', 'rough', 'ad')) + ']' if isinstance(v, list) else None
    if k == 'what': return "'" + v.replace('\\', '').replace("'", '’') + "'"
A = collections.OrderedDict(); bad = []
for f in files:
    for n, l in enumerate(open(f)):
        if not l.strip(): continue
        try: d = json.loads(l); d['at']; d['v']
        except Exception as e: bad.append(f'{f}:{n + 1} {e}'); continue
        A[d['at']] = d
TXT = {g: open(g).read().split('\n') for g in F.glob.glob('src/world/book/*.ts')}; WHERE = {}
for g, L in TXT.items():
    for n, l in enumerate(L):
        for m in re.finditer(r'\{ at: \[(-?[\d.]+), (-?[\d.]+)\]', l): WHERE.setdefault((float(m[1]), float(m[2])), (g, n, m.start()))
BASE = dict(frame=0.75, brick=1.05, greystone=1.35, courtyard=1.05, modern=0.15, civic=1.05, church=1.65); new, rows, lists, done = [], [], [], 0
def close(l, i):  # the end of the object that begins at i
    d = 0; q = None
    for j in range(i, len(l)):
        c = l[j]
        if q: q = None if c == q and l[j - 1] != '\\' else q
        elif c in "'\"": q = c
        elif c in '{[': d += 1
        elif c in '}]':
            d -= 1
            if not d: return j
def edit(l, i, ch):
    j = close(l, i); s = l[i:j + 1]
    for k, v in ch.items():
        m = re.search(r"(?<=[{,] )" + k + r": ('(?:[^'\\]|\\.)*'|\"[^\"]*\"|\[[^\]]*\]|[^,}]+?)(?=, | })", s)
        if v is None:
            if m: s = s[:m.start()] + s[m.end():]; s = s.replace(', , ', ', ').replace(',  }', ' }').replace(', }', ' }')
        elif m: s = s[:m.start()] + f'{k}: {v}' + s[m.end():]
        else: s = s[:-2] + f', {k}: {v} }}'
    return l[:i] + s + l[j + 1:]
def parts(b, page, d):
    """The wall, the heights of its storeys as look.ts works them out, and the parts."""
    st = ((b.get('tags') or {}).get('addr:street') or ''); st = re.sub(r'^(North|South|East|West) ', '', st); W = F.walls(b); S = SEEN.get(d['at'], []); w = None
    if d.get('wall') is not None: w = W[d['wall']]
    if not w and S and W:  # the wall the camera looks at
        p = next((p for p in S if p[7]), S[0]); c = (p[8], p[9])
        def face(o): (ax, az, bx, bz), l, name = o; mx, mz = (ax + bx) / 2, (az + bz) / 2; dx, dz = c[0] - mx, c[1] - mz; nx, nz = -(bz - az) / l, (bx - ax) / l; return (nx * dx + nz * dz) / max(1, math.hypot(dx, dz)) * math.sqrt(l) * (1.6 if name == st else 1)
        w = max(W, key=face)
    if not w: w = W[0] if W else None
    if not w: return None
    H = page.get('high') or b.get('h') or 9; shop = page.get('shop') or page.get('kind') == 'store' or page.get('sells'); k = page.get('kind') or 'brick'; base = page.get('base', BASE.get(k, 0)); top = 0.4 if k == 'frame' else 0.8; rec = page.get('floors') or b.get('levels') or 1; rec = int(float(rec)); tall = 5.4 if k in ('industrial', 'civic', 'bigbox') else 4.3
    h = H - 4.2 - top if shop else max(2, H - base - top); n = max(1, rec) - (1 if shop else 0); a = h / max(1, n); u = max(1, round(h / (tall - 0.9))) if a > tall else max(1, int(h // 2.7)) if a < 2.45 else max(1, n)
    if shop and h < 2.3: return w, H, 4.2, 3.2
    sp = (h / u - 3.45) * u; x = min(3, int((sp * 0.55) / 0.4 + 0.25)) if sp > 0 and k in ('brick', 'greystone', 'store', 'courtyard', 'modern') else 0; q = max(2.2, (h - x * 0.4) / u); return w, H, 4.2 if shop else base + q, q
TODAY = [tuple(map(float, m.groups())) for m in re.finditer(r'^  \[(-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), [\d.]+, .', open('src/landmarks/hoods/today.ts').read(), re.M)]
def fit(b, w, keep, shop, at):
    """Holds the parts against the real outline: how far the wall stands out at each, whether the survey has the bay already (then the part covers it), and leaves out fields that would hide names."""
    ax, az, bx, bz = w; L = math.hypot(bx - ax, bz - az); nx, nz = -(bz - az) / L, (bx - ax) / L; ring = b['poly'].exterior; out = []
    def off(t):
        x, z = ax + (bx - ax) * t, az + (bz - az) * t; q = shapely.intersection(shapely.LineString([(x + nx * 4, -(z + nz * 4)), (x - nx * 4, -(z - nz * 4))]), ring)
        c = [p for g in (getattr(q, 'geoms', None) or [q]) for p in g.coords] if not q.is_empty else []; return max(((p[0] - x) * nx + (-p[1] - z) * nz for p in c), default=0.0)
    n = max(4, int(L / 0.25)); P = [off(min(0.998, max(0.002, i / n))) for i in range(n + 1)]; span = lambda m, wd: P[max(0, int((m - wd / 2 / L) * n)):max(0, int((m + wd / 2 / L) * n)) + 1] or [0]
    for k, t in keep:
        t = dict(t); m = t.get(k) if k not in ('sign', 'cornice', 'mansard', 'piers') else t.get('at', 0.5) if k == 'sign' else 0.5; m = m if isinstance(m, (int, float)) else 0.5; wd = t.get('w', 2.4) if k not in ('cornice', 'mansard', 'piers', 'tower') else 0.4 if k == 'tower' else L; S = sorted(span(m, wd)); x = S[len(S) // 2] if k in ('escape', 'window', 'crest', 'door', 'sign') else S[-1]
        if k == 'bay':
            wide = span(m, wd + 3.5); lo = min(wide); hi = max(span(m, max(0.6, wd * 0.6))); i = min(n, max(0, int(m * n)))
            if hi - lo > 0.35 and hi - lo < 1.8:  # the survey has a bay here: cover it
                a = c = max(range(max(0, i - 6), min(n, i + 6) + 1), key=lambda j: P[j]); half = (hi + lo) / 2
                while a > 0 and P[a - 1] > lo + 0.1: a -= 1
                while c < n and P[c + 1] > lo + 0.1: c += 1
                g = (c - a) * L / n
                if g < 6.5: t['bay'] = round((a + c) / 2 / n, 3); t['w'] = round(g + 0.35, 2); t['d'] = round(hi - lo + 0.1, 2); x = lo
                else: x = S[len(S) // 2]
            else: x = S[len(S) // 2]
        if k == 'field' and shop and t['y'][0] < 4.1 and t['y'][1] > 3 and any(abs((mx - ax) * nx + (mz - az) * nz) < 3 and abs(((mx - ax) * (bx - ax) + (mz - az) * (bz - az)) / L / L - m) * L < wd / 2 for mx, mz in (((r[0] + r[2]) / 2, (r[1] + r[3]) / 2) for r in TODAY)): bad.append(f'{at} left out, it would hide a name: {json.dumps(t)}'); continue
        if abs(x) > 0.12: t['x'] = round(x, 2)
        out.append((k, t))
    for k, t in out:  # a way in stands before the field behind it
        if k == 'door': t['x'] = max([t.get('x', 0)] + [round(f.get('x', 0) + 0.08, 2) for q, f in out if q == 'field' and f['y'][0] < 2 and abs(f['field'] - t['door']) * L < f['w'] / 2])
    return out
PART = {'bay': ('w', 'd', 'f', 'as', 'c', 'm', 'trim', 'frame', 'n', 'top', 'up', 'roof'), 'tower': ('r', 'f', 'c', 'm', 'trim', 'frame', 'top', 'up', 'roof'), 'crest': ('w', 'h', 'as', 'c', 'm', 'trim'), 'cornice': ('h', 'step', 'up', 'at'), 'mansard': ('h', 'dormers', 'trim', 'at'), 'escape': ('w', 'f', 'c'), 'awning': ('w', 'c', 'y', 'as', 'd'), 'balcony': ('w', 'd', 'f', 'rail', 'slab'), 'field': ('w', 'y', 'c', 'm', 'd'), 'window': ('w', 'y', 'h', 'n', 'rows', 'trim', 'frame', 'round'), 'piers': ('w', 'y', 'c', 'm', 'd'), 'door': ('over', 'tint'), 'sign': ('at', 'w', 'y', 'h', 'bg', 'fg', 'serif', 'hang', 'out')}
NEED = {'bay': 'wfc', 'tower': 'rfc', 'crest': ('w', 'h', 'as', 'c'), 'mansard': 'h', 'escape': 'f', 'awning': 'wc', 'balcony': 'wf', 'field': 'wyc', 'window': 'wyh', 'piers': 'wyc', 'sign': ('at', 'w', 'y', 'h', 'bg', 'fg')}
def val(k, v):
    if isinstance(v, bool): return 'true' if v else 'false'
    if isinstance(v, str): return calm(v) if hexa(v) else "'" + v.replace("'", '’') + "'"
    if isinstance(v, list): return '[' + ', '.join(f'{e:g}' for e in v) + ']'
    return f'{v:g}'
for at, d in A.items():
    if d['v'] != 'fix' or d.get('sure', 1) < sure: continue
    x, z = map(float, at.split(',')); b = F.house(x, z)
    if not b: bad.append(f'{at} no building'); continue
    old = F.PG.get(id(b)); pg = dict(d.get('page') or {}); draw = [t for t in d.get('draw') or [] if isinstance(t, dict)]; S = [p for p in SEEN.get(at, []) if p[7]]; year = S[0][1][:4] if S else ''
    keep = []
    for t in draw:
        k = next((k for k in PART if k in t), None)
        if not k or any(t.get(n) is None for n in NEED.get(k, ())): bad.append(f'{at} part {json.dumps(t)}'); continue
        keep.append((k, t))
    if any(k == 'bay' for k, _ in keep): pg['bay'] = 'none'
    if keep: pg['made'] = True
    if d.get('what'): pg['what'] = d['what'].rstrip('.') + (f'; street photo of {year}' if year and 'photo' not in d['what'] else '')
    if pg.get('floors') == 1 and (pg.get('shop') or pg.get('kind') == 'store' or old and old.get('shop')): pg['floors'] = None  # one storey of shops: the rules know its height
    if pg.get('top') == 'gable' and (b.get('h') or 9) < 11: pg['floors'] = None  # nor can the eave of a low gabled house be told from a photo
    ch = {}
    for k, v in pg.items():
        if k not in ORDER or k == 'at': bad.append(f'{at} field {k}'); continue
        if v is None: ch[k] = None; continue
        t = ts(k, v)
        if t is None: bad.append(f'{at} {k}: {v}'); continue
        ch[k] = t
    if old:
        w = WHERE.get(tuple(old['at']))
        if not w: lists.append(f"{at} {old.get('what', '')[:70]} | {json.dumps(ch)}"); full = {**old, **{k: v for k, v in pg.items() if k in ORDER}}
        else:
            g, n, _ = w; l = TXT[g][n]; i = next(m.start() for m in re.finditer(r'\{ at: \[(-?[\d.]+), (-?[\d.]+)\]', l) if [float(m[1]), float(m[2])] == [float(v) for v in old['at']]); TXT[g][n] = edit(l, i, ch); full = {k: v for k, v in {**old, **pg}.items() if v is not None}; done += 1
    else: new.append((at, '  { ' + ', '.join([f'at: [{x:g}, {z:g}]'] + [f'{k}: {ch[k]}' for k in ORDER if ch.get(k)]) + ' },')); full = pg
    if keep and (q := parts(b, full, d)): (w, l, st), H, y, u = q; keep = fit(b, w, keep, u and y == 4.2, at); rows.append((at, st, w, H, y, u, keep, d.get('what', '')))
# parts: what is there already stays unless the answers have the same place
P = 'src/landmarks/hoods/lincolnnorth-main.ts'; have = collections.OrderedDict()
if os.path.exists(P):
    for l in open(P):
        if (m := re.match(r'  /\* (-?[\d.]+,-?[\d.]+) \*/', l)): have[m[1]] = l.rstrip('\n')
for at, d in A.items():
    if d['v'] == 'fix' and d.get('sure', 1) >= sure: have.pop(at, None)
for at, st, w, H, y, u, keep, what in rows:
    have[at] = f"  /* {at} */ {{ q: [{', '.join(f'{c:g}' for c in w)}], H: {H:.4g}, y: {y:.3g}, u: {u:.3g}, it: [" + ', '.join('{ ' + ', '.join([f'{k}: {val(k, t[k])}'] + [f'{n}: {val(n, t[n])}' for n in (*PART[k], 'x') if n in t and t[n] is not None and n != k]) + ' }' for k, t in keep) + f'] }}, // {what[:90]}'
N = 'src/world/book/lincolnnorth-main.ts'; pages = collections.OrderedDict()
if os.path.exists(N):
    for l in open(N):
        if (m := re.match(r'  \{ at: \[(-?[\d.]+), (-?[\d.]+)\]', l)): pages[f'{float(m[1]):.1f},{float(m[2]):.1f}'] = l.rstrip('\n')
for l in TXT.get(N, []):
    if (m := re.match(r'  \{ at: \[(-?[\d.]+), (-?[\d.]+)\]', l)): pages[f'{float(m[1]):.1f},{float(m[2]):.1f}'] = l
for at, l in new: pages[at] = l
print(f'{done} pages changed, {len(new)} new, {len(rows)} fronts with parts, {len(lists)} in lists, {len(bad)} faults')
if not DRY:
    for g, L in TXT.items():
        if g != N and open(g).read() != '\n'.join(L): open(g, 'w').write('\n'.join(L))
    open(N, 'w').write("import type { Page } from './index';\n\n/** Lakeview East and Lincoln Park north of Fullerton, the main streets: houses that had no page, after street photos (Mapillary contributors, CC BY-SA 4.0; the year stands in each line). Outline and height are from the survey. What hangs on\n *  fronts with `made` is in landmarks/hoods/lincolnnorth-main.ts. .v2/bin/dress.py wrote the first version of these lines, change them by hand. */\nexport const lincolnnorthMain: Page[] = [\n" + '\n'.join(pages.values()) + '\n];\n')
    open(P, 'w').write("import type { Game } from '../../game/game';\nimport { dressed, type Dress } from './lincolnnorth-dress';\n\n/** Fronts of the main streets of Lakeview East and Lincoln Park north of Fullerton as street photos show them: bays, turrets, edges of the roof, awnings, boards. The place of the building stands before each line. */\nconst F: Dress[] = [\n" + '\n'.join(have.values()) + "\n];\n/** Neighbours share a group: fronts within 45 m of the first one that has none. */\nexport function mainstreets(g: Game) {\n  const left = F.map((f) => ({ f, x: (f.q[0] + f.q[2]) / 2, z: (f.q[1] + f.q[3]) / 2 }));\n  while (left.length) { const a = left[0], near = left.filter((b) => Math.hypot(b.x - a.x, b.z - a.z) < 45), x = near.reduce((s, b) => s + b.x, 0) / near.length, z = near.reduce((s, b) => s + b.z, 0) / near.length; for (const b of near) left.splice(left.indexOf(b), 1); dressed(g, `ln:main${Math.round(a.x)},${Math.round(a.z)}`, x, z, near.map((b) => b.f)); }\n}\n")
for l in bad: print('fault:', l[:220])
for l in lists: print('list:', l[:420])
