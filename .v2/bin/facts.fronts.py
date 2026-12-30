#!/usr/bin/env python3
"""Facts read off street photos (a line of JSON a house, see facts.fronts.md) into drawn fronts: src/landmarks/hoods/depaul-fronts.data.ts, pages src/world/book/depaul-fronts.ts.

  .venv/bin/python .v2/bin/facts.fronts.py $OUT/facts/*.jsonl       prints what is left out and why.   ONLY=x,z/x,z   ALL=1 also houses drawn by hand before
Places along the front are measured on the picture, so they are laid on the line of the wall as one sees it from the street. Names come from the city's licences (today.ts), else the sign says what is sold."""
import json, math, os, re, sys
sys.path.insert(0, 'pipeline')
import shapely, look
osm, B = look.load(); B = [b for b in B if b['poly'].area > 20]; T = shapely.STRtree([b['poly'] for b in B])
OUT = os.environ.get('OUT', '/tmp/v2out'); FIX = json.load(open('.v2/new/fronts-fix.json')) if os.path.exists('.v2/new/fronts-fix.json') else {}
ROAD = [(g, t.get('name', '')) for _, g, _, t, *_ in osm['lines'] if t.get('highway') in ('primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street')]; RT = shapely.STRtree([g for g, _ in ROAD])
J = json.load(open(OUT + '/pages.json')); hand = [p for p in J['pages'] if p[2] and 'by facts' not in p[3]]; HT = shapely.STRtree([shapely.Point(p[0], -p[1]) for p in hand])
import subprocess; TODAY = subprocess.run(['git', 'show', '67ec9870:src/landmarks/hoods/today.ts'], capture_output=True, text=True).stdout; NAMES = [(float(m[1]), float(m[2]), float(m[3]), float(m[4]), m[5].replace("\\'", "'"), m[0]) for m in re.finditer(r"^  \[(-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), -?[\d.]+, '((?:[^'\\]|\\.)*)'.*$", TODAY, re.M)]
MAT = dict(brick='brick', stone='stone', boards='boards', stucco='stone', block='rough', terra='stone', metal='plain', glass='plain', wood='boards', concrete='stone')
ROOM = [('coffee|cafe|tea|bakery|donut|pastr|ice|dessert|restaurant|bar|pub|tavern|food|pizza|taco|grill|wine|burger|sandwich|sushi|noodle|chicken|club|music|juice|kitchen|bagel', 'cafe'), ('cloth|dress|shoe|fashion|boutique|bridal|lingerie|apparel|sneaker|jean|tailor', 'clothes'), ('hair|nail|salon|barber|spa|beauty|skin|massage|laser|cosmetic|wax|brow|lash|facial|tan', 'salon'), ('gym|fitness|yoga|pilates|cycling|boxing|dance|martial', 'gym'), ('art|gallery|frame|jewel|rug|furniture|decor|design|bedding|gift|home|antique', 'art'), ('office|realt|bank|dent|insur|clinic|medical|law|school|optic|vet|chiro|learn|tutor|phone|therapy|for lease', 'office')]
WORD = {'for lease': 'FOR RENT', 'clothes': 'CLOTHING', 'restaurant': 'RESTAURANT', 'coffee': 'COFFEE', 'bar': 'BAR & GRILL', 'food': 'KITCHEN'}
hexa = lambda s, d=None: int(s[1:], 16) if isinstance(s, str) and re.fullmatch('#[0-9a-fA-F]{6}', s) else d
r2 = lambda v: round(v, 3)
def pairs(v): return [(a, b) for a, b in (v or [])]
def chain(b, no):
    """The wall at the street of the address, from the reader's left to the right, and that street's direction."""
    g = b['poly'].simplify(0.22); g = shapely.geometry.polygon.orient(g, 1); P = list(g.exterior.coords)[:-1]; c = g.centroid; best = None; own = re.sub(r'^[\d\-, ]+', '', no)
    for i in RT.query(g, predicate='dwithin', distance=45):
        l, n = ROAD[i]; q = l.interpolate(l.project(c)); d = q.distance(g); s = d - (60 if n and own.startswith(n) else 0)
        if best is None or s < best[0]: best = (s, q)
    if not best: return None
    vx, vy = best[1].x - c.x, best[1].y - c.y; L = math.hypot(vx, vy); vx, vy = vx / L, vy / L
    # square to the wall that looks to the street rather than to the bearing of the nearest point
    n = len(P); E = [(P[i], P[(i + 1) % n]) for i in range(n)]; f = max((e for e in E), key=lambda e: math.dist(*e) * max(0, ((e[1][1] - e[0][1]) * vx - (e[1][0] - e[0][0]) * vy) / max(0.01, math.dist(*e))) ** 3); l = math.dist(*f); vx, vy = (f[1][1] - f[0][1]) / l, -(f[1][0] - f[0][0]) / l
    out = [p[0] * vx + p[1] * vy for p in P]; lat = [-p[0] * vy + p[1] * vx for p in P]; m = max(out); near = [i for i in range(n) if out[i] > m - 3.2]
    a, z = min(near, key=lambda i: (round(lat[i], 1), -out[i])), max(near, key=lambda i: (round(lat[i], 1), out[i])); i = a; line = [a]
    while i != z: i = (i + 1) % n; line.append(i)
    if min(out[i] for i in line) < m - 6: line = [a, z]
    pts = [P[i] for i in line]; u = [lat[i] for i in line]; return pts, u
def share(line, v):
    """From a place on the picture to a share of the way along the wall."""
    pts, u = line; w = u[0] + (u[-1] - u[0]) * v; L = [math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1)]; s = 0
    for i, l in enumerate(L):
        if u[i] <= w <= u[i + 1] and u[i + 1] - u[i] > 0.05: return (s + l * (w - u[i]) / (u[i + 1] - u[i])) / sum(L)
        s += l
    return v
import gzip; DATE = {k: v[0][1] for k, v in json.load(gzip.open('.v2/seen.json.gz'))['p'].items() if v}
rows, pages, moved, seen, plain = [], [], [], set(), []
def lit(v):
    if isinstance(v, bool): return 'true' if v else 'false'
    if isinstance(v, str): return v if v.startswith('0x') else "'" + v.replace('\\', '').replace("'", '’') + "'"
    if isinstance(v, (int, float)): return f'{v:g}' if isinstance(v, int) or abs(v) >= 1000 else f'{round(v, 3):g}' if abs(v) < 3 else f'{round(v, 2):g}'
    if isinstance(v, (list, tuple)): return '[' + ', '.join(lit(x) for x in v) + ']'
    return '{ ' + ', '.join(f'{k}: {lit(x)}' for k, x in v.items()) + ' }'
H = lambda n: f'0x{n:06x}'
for f in sys.argv[1:]:
    for line in open(f):
        d = json.loads(line); at = d['at']; d.update(FIX.get(at, {}))
        if os.environ.get('ONLY') and at not in os.environ['ONLY'].split('/'): continue
        if d['seen'] == 'no' or d.get('skip') or not d.get('wall') or at in seen: continue
        if d.get('fit', 0) > 2 and not d.get('draw') or d.get('floors', 1) > 7: continue
        if (DATE.get(at, '9') < '2020' or re.search('racine|fullerton', f)) and not d.get('ok'): print(at, d['no'][:24], 'photo of', DATE[at], 'too poor to go by'); continue
        x, z = map(float, at.split(',')); k = [B[int(i)] for i in T.query(shapely.Point(x, -z), predicate='intersects')]; b = max(k, key=lambda b: b['poly'].area, default=None)
        if not b: print(at, 'no outline'); continue
        h = [hand[int(i)] for i in HT.query(b['poly'], predicate='contains')]
        if h and not d.get('draw') and not os.environ.get('ALL'): print(f"{at} {d['no'][:24]} fit {d.get('fit')}: by hand already: {h[0][3][:60]} | {d.get('diff', '')[:170]}"); continue
        if d.get('page'):
            near_ = lambda c, L: min(L, key=lambda k: sum((((c or 0) >> i & 255) - (L[k] >> i & 255)) ** 2 for i in (0, 8, 16))); g0 = [g for g in (d.get('ground') if isinstance(d.get('ground'), list) else [d.get('ground') or {}])]; shp = any(g.get('kind') == 'shop' for g in g0); t0 = (d.get('top') or {}).get('kind', 'coping'); w0 = d.get('wins') or [[0, 0.1]]; big = max(len(e) > 2 and e[2] or 1 for e in w0); q = dict(kind='store' if shp else {'boards': 'frame', 'stone': 'greystone'}.get(d.get('mat'), 'brick'), floors=(lambda e: 0 if d.get('nof') or shp and (d['floors'] < 2 or (e - 5.2) / (d['floors'] - 1) < 2.75) or not shp and (e - 1.4) / d['floors'] < 2.8 else d['floors'])((b.get('h') or 9) * (0.72 if d.get('roof') == 'gable' or t0 == 'gable' else 0.78 if d.get('roof') == 'mansard' else 1)), wall=H(hexa(d['wall'])), side=H(hexa(d.get('side'), 0x9a8468 if d.get('mat') == 'brick' else hexa(d['wall']))), trim=near_(hexa(d.get('trim'), 0xcfc6b2), dict(limestone=0xcfc3a6, grey=0x8f959b, white=0xeeeeea, cream=0xe0d6b8, brown=0x6b4a38, dark=0x2a2c2e, green=0x3f5a48, red=0x8a3a30)), frame=near_(hexa(d.get('frame'), 0x26282b), dict(black=0x26282b, white=0xe8e8e4, green=0x3f5a48, brown=0x5a4232, cream=0xd8cfb4, grey=0x8f959b)), win={3: 'triple', 2: 'pair'}.get(min(3, big), 'tall'), head={'stone': 'stone', 'arch': 'arch', 'round': 'round', 'hood': 'hood', 'brick': 'brick'}.get(d.get('head'), 'none'), top={'cornice': 'metal', 'brackets': 'metal', 'corbel': 'coping', 'step': 'step', 'pediment': 'metal', 'gable': 'gable'}.get(t0, 'coping') if d.get('roof') != 'mansard' else 'mansard', bay={'slant': 'slant', 'square': 'square', 'round': 'turret', 'turret': 'turret'}[d['bays'][0]['shape']] if d.get('bays') else 'none', roof='ROOF')
            if d.get('roof') == 'gable' or t0 == 'gable': c_ = chain(b, d['no'])[0]; q['gable'] = [round((b.get('h') or 9) * 0.72, 1), round((b.get('h') or 9), 1), round((math.degrees(math.atan2(c_[-1][1] - c_[0][1], c_[-1][0] - c_[0][0])) + 90) % 180)]
            if (d.get('door') or {}).get('u') is not None: q['door'] = round(min(0.95, max(0.05, d['door']['u'])), 2)
            q = {k: v for k, v in q.items() if v}; seen.add(at); plain.append(f"  {{ at: [{x}, {z}], what: {lit(d['no'].strip() + ', front by facts from a street photo: ' + d.get('diff', '')[:110].replace('game', 'map'))}, {lit(q)[2:-2]} }},"); continue
        ln = chain(b, d['no']); 
        if not ln: print(at, 'no street'); continue
        seen.add(at); pts, _ = ln; S = lambda v: r2(min(1, max(0, share(ln, v)))); n = d.get('floors', 2); hi = b.get('h') or 9; gable = d.get('roof') == 'gable'; G = d.get('ground') or {}; G = G if isinstance(G, list) else [G]
        man = d.get('roof') == 'mansard' and n > 1; Y = d.get('Y') or (hi * (0.74 if gable or man else 0.985)); per = Y / max(1, n - (1 if man else 0)); hi = max(hi, Y)
        if (per < 2.5 or per > 6.2) and not d.get('Y'): Y2 = n * 3.4 + 0.9 if per < 2.5 else n * 4.9; print(f'{at} {d["no"][:24]}: {n} floors in {Y:.1f} m, now {Y2:.1f}'); low = Y2 > Y * 1.12; Y = Y2
        else: low = bool(d.get('ring'))
        W = shapely.LineString(pts).length; wide = ln[1][-1] - ln[1][0]; multi = len(pts) > 2
        if W > 30 and not d.get('draw'): print(f"{at} {d['no'][:24]}: {W:.0f} m long, by hand: {d.get('diff', '')[:150]}"); seen.discard(at); continue
        shopped = any(g.get('kind') in ('shop', 'arcade') for g in G); rw = sorted(pairs(d.get('rows'))); need = n - (1 if shopped else 0)
        if need > 0 and (not d.get('wins') and not d.get('bays') and not d.get('balconies') or need - len(rw) > 1): print(f"{at} {d['no'][:24]}: too little seen, {len(rw)} rows for {n} floors"); seen.discard(at); continue
        if need - len(rw) == 1 and rw:  # the storey behind a tree, as the others
            st = rw[1][0] - rw[0][0] if len(rw) > 1 else 1 / n; lo = (rw[0][0] - st, rw[0][1] - st)
            if lo[0] > 0.06: rw.insert(0, lo)
            elif rw[-1][1] + st < 0.97: rw.append((rw[-1][0] + st, rw[-1][1] + st))
            else: rw.insert(0, (0.09, max(0.2, rw[0][0] - 0.1)))
        if rw and not man and not gable and not d.get('keep') and len(rw) > 1 and 1 - rw[-1][1] > 1.35 * (rw[1][0] - rw[0][0]): rw.append((rw[-1][0] + rw[1][0] - rw[0][0], min(0.93, rw[-1][1] + rw[1][0] - rw[0][0])))
        d['rows'] = rw
        r = dict(p=[[round(p[0], 2), round(-p[1], 2)] for p in pts], y=round(Y, 2), w=H(hexa(d['wall'])), s=H(hexa(d.get('trim'), 0xcfc6b2)))
        m = MAT.get(d.get('mat'), 'brick')
        if m == 'stone' and d.get('mat') == 'stone' and re.search(r'rough|rock', d.get('diff', '') + d.get('note', '')): m = 'rough'
        if m != 'brick': r['m'] = m
        if hexa(d.get('frame')) is not None: r['f'] = H(hexa(d['frame']))
        r['n'] = [[r2(a), r2(c)] for a, c in pairs(d.get('rows'))]; v = [[S(e[0]), r2(e[1] * wide / W), *([int(e[2])] if len(e) > 2 and e[2] > 1 else [])] for e in d.get('wins', [])]
        if multi and any(hexa(q.get('color')) not in (None, hexa(d['wall'])) for q in d.get('bays', [])): r['tint'] = [[S(q['u'][0]) - 0.02, S(q['u'][1]) + 0.02, H(hexa(q.get('color'), hexa(d['wall'])))] for q in d['bays']]
        if multi:  # the bay is in the outline: a window on every side of it that is wide enough
            for q in d.get('bays', []):
                s = 0
                for i in range(len(pts) - 1):
                    l = math.dist(pts[i], pts[i + 1]); mid = (ln[1][i] + ln[1][i + 1]) / 2; e = (mid - ln[1][0]) / wide
                    if q['u'][0] - 0.04 < e < q['u'][1] + 0.04 and l > 0.75 and not any(abs(w[0] - (s + l / 2) / W) * W < l / 2 for w in v): v.append([r2((s + l / 2) / W), r2(l * 0.72 / W), *([2] if l > 1.7 else [])])
                    s += l
            v.sort()
        if rw and v and not d.get('keep'):
            wd = sorted(e[1] for e in v)[len(v) // 2]; wd = min(wd, 1.5 / W) if wd * W > 2.4 else wd; blocks = [(e[0] - e[1] / 2, e[0] + e[1] / 2) for e in v] + [(S(q['u'][0]), S(q['u'][1])) for q in d.get('bays', []) + d.get('balconies', [])]; blocks.sort(); edge = 0; more = []
            for a_, b_ in blocks + [(1, 1)]:
                gap = (a_ - edge) * W
                if gap > 3.7: k_ = max(1, round(gap / 3.4) - (1 if gap > 6 else 0)); more += [[r2(edge + (a_ - edge) * (i + 0.5) / k_), r2(wd)] for i in range(k_)]
                edge = max(edge, b_)
            v = sorted(v + more)
        if multi and rw:
            s = 0
            for i in range(len(pts) - 1):
                l = math.dist(pts[i], pts[i + 1])
                if l > 1.15 and not any(s / W < e[0] < (s + l) / W for e in v): v.append([r2((s + l / 2) / W), r2(min(l * 0.62, 1.7) / W)])
                s += l
            v.sort()
        r['v'] = v; o = d.get('head', 'none'); r['o'] = o if o in ('stone', 'arch', 'round', 'hood', 'brick', 'none', 'awning') else 'none'
        if hexa(d.get('cloth')) is not None: r['oc'] = H(hexa(d['cloth']))
        T_ = [q for q in d.get('bays', []) if q['shape'] == 'turret' and (q['u'][0] < 0.08 or q['u'][1] > 0.92)][:1]; d['bays'] = [q for q in d.get('bays', []) if q not in T_]
        for q in T_: r['tur'] = [1 if q['u'][1] > 0.92 else 0, round(min(1.9, max(1.3, (q['u'][1] - q['u'][0]) * W * 0.45)), 2), r2(max(0, q['y'][0])), r2(min(1.2, q['y'][1])), H(hexa(q.get('color'), hexa(d['wall']))), *([d.get('cap', 'cone')] if q.get('roof') == 'cone' else [])]
        if man: r['man'] = [H(hexa(d.get('slate'), 0x5a6066)), round(max(2.2, hi - Y), 2), max(1, round(W / 3.6)), *([d['dormer']] if d.get('dormer') else [])]
        if not multi and d.get('bays'): r['bay'] = [[r2(q['u'][0]), r2(q['u'][1]), r2(max(0, q['y'][0])), r2(min(0.985, q['y'][1])), 'round' if q['shape'] in ('round', 'turret') else q['shape'], H(hexa(q.get('color'), hexa(d['wall']))), *([True] if q.get('roof') == 'cone' else [])] for q in d['bays'] if (q['u'][1] - q['u'][0]) * W > 1.2 and q['y'][1] - q['y'][0] > 0.12]
        if d.get('balconies'): r['bal'] = [[S(q['u'][0]), S(q['u'][1]), [r2(y) for y in q['y']], q['kind']] for q in d['balconies'] if q.get('y')]
        if d.get('belts'): r['belt'] = [r2(y) for y in d['belts']]
        t = d.get('top')
        if gable: r['top'] = ['gable', H(hexa((t or {}).get('color'), 0x3a3b3d)), r2(max(0.2, (hi - Y) / Y))]; r['back'] = round(math.sqrt(max(4, b['poly'].area / wide * b['poly'].area / wide)), 1)
        elif t: r['top'] = [t['kind'] if t['kind'] != 'gable' else 'step', H(hexa(t.get('color'), 0x3a3b3d)), r2(min(0.2, t.get('h', 0.05)))]
        shops = []
        for g in G:
            if g.get('kind') in ('shop', 'arcade') or g.get('glass') and g.get('kind') != 'home':
                u = g.get('u', [0, 1]); s = dict(u=[S(u[0]), S(u[1])], t=r2(min(g.get('top', 0.35), 5.2 / Y)), c=H(hexa(g.get('color'), 0x2b2c2e)), g=[[S(a), S(c)] for a, c in pairs(g.get('glass'))]); mm = MAT.get(g.get('mat'), 'plain')
                if mm not in ('plain',): s['m'] = mm
                if g.get('kind') == 'shop' and not d.get('keep') and not s.get('keep') and sum(c_ - a_ for a_, c_ in s['g']) < 0.3 * (s['u'][1] - s['u'][0]):  # panes that a car or a tree hid
                    bl = sorted([tuple(q_) for q_ in s['g']] + [(S(e) - 0.7 / W, S(e) + 0.7 / W) for e in g.get('doors', [])]); e0 = s['u'][0] + 0.3 / W; add = []
                    for a_, c_ in bl + [(s['u'][1] - 0.3 / W, 1)]:
                        if (a_ - e0) * W > 1.5: add.append([r2(e0), r2(a_ - 0.2 / W)])
                        e0 = max(e0, c_ + 0.2 / W)
                    s['g'] = sorted(s['g'] + add)
                if g.get('foot') is not None: s['f'] = r2(g['foot'])
                if g.get('doors'): s['d'] = [S(e) for e in g['doors']]
                if hexa(g.get('board')) is not None: s['b'] = H(hexa(g['board']))
                if hexa(g.get('ink')) is not None: s['i'] = g['ink'].lower()
                a, z2 = [shapely.line_interpolate_point(shapely.LineString(pts), s['u'][i] * W) for i in (0, 1)]; seg = shapely.LineString([a, z2]); here = [q for q in NAMES if seg.distance(shapely.Point((q[0] + q[2]) / 2, -(q[1] + q[3]) / 2)) < 1.0]
                sells = str(g.get('sells', '')).lower(); s['in'] = next((r_ for p, r_ in ROOM if re.search(p, sells)), ['shelves', 'art', 'clothes', 'art'][int(abs(x * 7 + z * 3)) % 4])
                if here: s['say'] = here[0][4]; moved += [q[5] for q in here if q[5] not in moved]
                elif g.get('keep'): s['say'] = g['say']
                elif g.get('board') or g.get('say'): s['say'] = WORD.get(sells) or sells.upper()[:22] or 'OPEN'
                w = g.get('awning')
                if w and w.get('u') and w.get('y'): s['a'] = [S(w['u'][0]), S(w['u'][1]), r2(w['y'][0]), r2(w['y'][1]), H(hexa(w.get('color'), 0x222426)), *([True] if w.get('round') else [])]
                shops.append(s)
            elif g.get('top') and g.get('color') and g['color'] != d['wall']: r['foot'] = [r2(g['top']), H(hexa(g['color'], hexa(d['wall']))), MAT.get(g.get('mat'), 'stone')]
        if shops: r['shop'] = shops
        q = d.get('door')
        if q and q.get('u') is not None: r['door'] = [[S(q['u']), round(min(1.9, max(0.85, q.get('w', 0.12) * wide)), 2), round(min(2.2, q.get('y', 0) * Y), 2) if q.get('steps') or q.get('y', 0) * Y > 0.4 else 0.05, H(hexa(q.get('color'), 0x2a2622)), *({'hood': ['hood'], 'posts': ['posts'], 'piers': ['posts'], 'awning': ['awning'], 'stone arch': ['arch']}.get(q.get('porch'), []))]]
        if d.get('hang'): r['hang'] = [[S(min(0.97, max(0.03, q['u'] if not isinstance(q['u'], list) else sum(q['u']) / 2))), r2(q['y'][0]), r2(q['y'][1]), q['say'][:22], H(hexa(q.get('color'), 0x2a2622)), (q.get('ink') or '#f2eee2').lower()] for q in d['hang'] if isinstance(q, dict) and q.get('y') and q.get('say') and q.get('keep')]
        r = {k: v for k, v in r.items() if v not in ([], None) or k in 'nv'}
        if low: r['ring'] = [[round(p[0], 2), round(-p[1], 2)] for p in shapely.geometry.polygon.orient(b['poly'].simplify(0.2), 1).exterior.coords[:-1]]
        rows.append((x, z, at, d, r)); side = hexa(d.get('side')); pages.append(f"  [{x}, {z}, {lit(d['no'].strip())}, {0 if low or d.get('nof') or shops and (n < 2 or (Y - 5.2) / (n - 1) < 2.75) or not shops and (Y - 0.8) / n < 2.75 else n}, {round(Y, 1)}, {H(hexa(d['wall']))}, {H(side) if side else H(0x9a8468 if m == 'brick' else hexa(d['wall']))}, {lit(m)}, {1 if shops else 0}],")
fl = lambda n, y, sh: 0 if y == 6.3 or sh and (n < 2 or (y - 5.2) / (n - 1) < 2.75) or not sh and (y - 0.8) / n < 2.75 else n  # what the suite book asks of a storey
for x, z, no, n, y, w, sd, m, sh in json.load(open('.v2/new/fronts-more.json')): pages.append(f"  [{x}, {z}, {lit(no)}, {fl(n, y, sh)}, {y}, {w}, {sd}, {lit(m)}, {sh}],")
if not rows: sys.exit('nothing')
rows.sort(key=lambda r: (round(r[0] / 90), r[1]))
open('src/landmarks/hoods/depaul-fronts.data.ts', 'w').write("import type { Row } from './depaul-fronts';\n\n/** Houses of Halsted, Lincoln, Clark and the streets between them, read off street photos of 2020 to 2024 (Mapillary, KartaView), house by house. Made by .v2/bin/facts.fronts.py, then mended by hand. The names are those of the city's licences of December 2026. */\nexport const FRONTS: [x: number, z: number, row: Row][] = [\n" + '\n'.join(f"  [{x}, {z}, {lit(r)}], // {d['no'].strip()}" for x, z, at, d, r in rows) + '\n];\n')
open('src/world/book/depaul-fronts.ts', 'w').write("import type { Page } from './index';\n\n/** Main streets of Lincoln Park and DePaul: what stands behind the fronts of landmarks/hoods/depaul-fronts.data.ts, read off street photos of 2020 to 2024. */\nconst ROWS: [x: number, z: number, no: string, floors: number, high: number, wall: number, side: number, kind: string, shop: number][] = [\n" + '\n'.join(pages) + "\n];\nexport const depaulfronts: Page[] = ROWS.map(([x, z, no, floors, high, wall, side, m, shop]) => ({ at: [x, z], what: `${no}: front by facts from a street photo`, kind: shop ? 'store' : m === 'boards' ? 'frame' : 'brick', floors: floors || undefined, base: 0.2, high, flat: true, wall, side, made: true, bay: 'none', porch: 'none', marks: [], edge: 'none', top: 'coping', head: 'none' }));\n\n/** Houses whose shape is more than such a front can say: the facts as an ordinary page. */\nconst PLAIN: Page[] = [\n" + '\n'.join(plain) + "\n];\ndepaulfronts.push(...PLAIN);\n")
json.dump(moved, open(OUT + '/facts/moved.json', 'w')); RF = json.load(open('.v2/new/fronts-roof.json')) if os.path.exists('.v2/new/fronts-roof.json') else {}; b_ = open('src/world/book/depaul-fronts.ts').read(); b_ = re.sub(r'^  \[(-?[\d.]+), (-?[\d.]+), (.*)\],$', lambda m: f"  [{m[1]}, {m[2]}, {m[3]}, {RF.get(f'{float(m[1]):g},{float(m[2]):g}', '0xdcdad3')}],", b_, flags=re.M).replace('shop: number][]', 'shop: number, roof: number][]').replace('m, shop]) =>', 'm, shop, roof]) =>').replace('wall, side, made', 'wall, side, roof, made'); b_ = re.sub(r"at: \[(-?[\d.]+), (-?[\d.]+)\](.*)roof: 'ROOF'", lambda m: f"at: [{m[1]}, {m[2]}]{m[3]}roof: {RF.get(f'{float(m[1]):g},{float(m[2]):g}', '0xdcdad3')}", b_); open('src/world/book/depaul-fronts.ts', 'w').write(b_)
print(len(rows), 'fronts,', len(moved), 'names of today.ts are on them now')
