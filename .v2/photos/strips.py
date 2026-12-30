#!/usr/bin/env python3
"""strips: ordinary street pictures (a phone in a car, a bicycle, looking ahead). The row of houses made flat, and under it the same row as the survey has it, drawn from the same spot.
The camera's turn is mended by the edges of the houses (turn.py). Its place cannot be: it is off by up to a lot. So the helper finds the house himself, by the drawing: heights, widths, gables, gaps, colours of neighbors that are known.

  .venv/bin/python .v2/photos/strips.py PART [MAX=n]             houses without a page after a photo in any branch: the set PART-strip
  .venv/bin/python .v2/photos/strips.py PART ALL=1                also those that have a 360-degree picture, once these were read and showed too little. Move the earlier set to PART-strip1 first
  NOT=2019-12-12       leaves out a drive by its day: on this one in Wicker Park and Bucktown only one house in nine could be told from its neighbor
  .venv/bin/python .v2/photos/strips.py PART TEST=1 MAX=n        houses that were read off 360-degree pictures: the set PART-test, to see how good this is
Then lines.py PART-strip --jobs, lines.py PART-strip, and lines.py PART-strip --keep."""
import os, sys
os.environ.setdefault('SLANT', '64')
if len(sys.argv) < 2: print(__doc__); sys.exit()
from pick import *; from turn import turn; from lines import kept
import base, multiprocessing as mp
from PIL import Image, ImageDraw, ImageFont
part = sys.argv[1]; O = dict(a.split('=', 1) for a in sys.argv[2:] if '=' in a); X_ = f"{D}/{part}-{'test' if O.get('TEST') else 'strip'}"; W, HP, HD, CAP = 990, 440, 320, 24
F1, F2 = ImageFont.load_default(15), ImageFont.load_default(24); EYE = 1.7
def pull(a):
    try: fetched(*a); return a[0][2], True
    except Exception as e: print('not read', a[0][2], str(e)[:60], file=sys.stderr); return a[0][2], False
def mend(a):
    p, along = a
    try: R, off, sure = turn(raw(p), p, along); return p[2], np.r_[R.ravel(), off, sure]
    except Exception: return p[2], None
def rate(a):
    """The score of a picture with what is missing of the front and what leaves hide."""
    i, high, h, s, p = a
    try: o, k, wide, tall, foot = straight(raw(p), p, h, 0, max(high, 5), (440, 200), side=max(0.4, 11 / max(3, h['u1'] - h['u0'])), eye=EYE)
    except Exception: return i, 999, p
    c = o[40:].astype(int); r, g, b = c[..., 0], c[..., 1], c[..., 2]; gone = (c == 40).all(2).mean(); blur = np.abs(np.diff(c.sum(2), axis=1)).mean()
    return i, s + 70 * float(((g > r + 6) & (g > b + 10)).mean()) + 110 * float(gone) + (15 if blur < 6 else 0) - 260 * min(0.1, float(walls(o, 1.0))), p
def drawing(p, h, ground, u0, s, foot, label):
    """The survey's houses round there, drawn on the same wall from the same spot."""
    osm, H, T = city(); S = 2; im = Image.new('RGB', (W * S, HD * S), (214, 226, 236)); d = ImageDraw.Draw(im); m, n, r = h['m'], h['n'], h['r']; C = np.array(p[:2], float); out = (C[0] - m[0]) * n[0] + (C[1] - m[1]) * n[1]; al = (C[0] - m[0]) * r[0] + (C[1] - m[1]) * r[1]; k = HD / HP
    def at(x, y, z):  # where the line from the camera to this point goes through the wall
        dx, dy = x - C[0], y - C[1]; f = -(dx * n[0] + dy * n[1]); f = np.maximum(f, 0.5); t = out / f; u = al + (dx * r[0] + dy * r[1]) * t; v = EYE + (z - ground - EYE) * t; return (u - u0) * s * S, (HP - (v + foot) * s) * k * S
    d.rectangle([0, (HP - foot * s) * k * S, W * S, HD * S], fill=(150, 150, 146)); B = []
    for i in T.query(shapely.Point(m).buffer(55)):
        b = H[int(i)]; g = b['poly']; c = g.centroid
        if (c.x - C[0]) * n[0] + (c.y - C[1]) * n[1] > -2 or g.distance(shapely.Point(m)) > 40: continue
        B.append((g.distance(shapely.Point(C)), b))
    names = []
    for _, b in sorted(B, key=lambda a: -a[0]):
        g = b['poly']; c = g.centroid; key = label.get(b['id']); col = np.array(key[1] if key else (190, 186, 180), float); P = np.array(shapely.segmentize(g.exterior, 0.7).coords); f = b['roof']
        def top(x, y):
            if f: q = -(x - c.x) * math.sin(b['th']) + (y - c.y) * math.cos(b['th']) if f['axis'] == 0 else (x - c.x) * math.cos(b['th']) + (y - c.y) * math.sin(b['th']); return f['top'] - f['slope'] * abs(q - f['off'])
            return max([hi for gs, lo, hi in b['parts'] for q in gs if q.distance(shapely.Point(x, y)) < 0.3] or [b['gmed'] + b['h']])
        Z = [top(x, y) for x, y in P]; Q = []
        for j in range(len(P) - 1):
            e = P[j + 1] - P[j]; w = np.array([e[1], -e[0]]); w = w / (np.linalg.norm(w) + 1e-9); mid = (P[j] + P[j + 1]) / 2
            if g.contains(shapely.Point(mid + w * 0.05)): w = -w
            if w @ (C - mid) <= 0: continue
            Q.append((-np.linalg.norm(mid - C), j, 0.62 + 0.38 * max(0, w @ np.array(n))))
        if f: R_ = [at(x, y, z) for (x, y), z in zip(P, Z)]; d.polygon([tuple(map(float, q)) for q in R_], fill=(120, 112, 108))
        for _, j, l in sorted(Q):
            q = [at(*P[j], b['gmed']), at(*P[j + 1], b['gmed']), at(*P[j + 1], Z[j + 1]), at(*P[j], Z[j])]; d.polygon([tuple(map(float, v)) for v in q], fill=tuple(int(v * l) for v in col)); d.line([tuple(map(float, q[2])), tuple(map(float, q[3]))], fill=(30, 30, 30), width=3)
        hb = front(b)
        if hb and hb['n'][0] * n[0] + hb['n'][1] * n[1] > 0.9:
            E = [(hb['m'][0] + hb['r'][0] * u, hb['m'][1] + hb['r'][1] * u) for u in (hb['u0'], hb['u1'])]; z = [top(*(np.array(e) * 0.97 + 0.03 * np.array([c.x, c.y]))) for e in E]; L = [at(*e, b['gmed']) for e in E]; M = [at(*e, v) for e, v in zip(E, z)]
            for a_, b_ in zip(L, M): d.line([tuple(map(float, a_)), tuple(map(float, b_))], fill=(30, 30, 30), width=4)
            names.append(((float(L[0][0]) + float(L[1][0])) / 2, float(L[0][1]), key, b))
    im = im.resize((W, HD), 3); d = ImageDraw.Draw(im)
    for x, y, key, b in names:
        x /= S; y = min(y / S, HD - 4)
        if not 0 < x < W: continue
        if key and key[0]: t = str(key[0]); w = d.textlength(t, font=F2); d.rectangle([x - w / 2 - 4, y - 66, x + w / 2 + 4, y - 38], fill=(200, 0, 0)); d.text((x - w / 2, y - 67), t, fill=(255, 255, 255), font=F2)
        t = f"{b['h']:.0f} m"; d.text((x - d.textlength(t, font=F1) / 2, y - 36), t, fill=(0, 0, 0), font=F1)
        if key and key[2]: d.text((x - d.textlength(key[2], font=F1) / 2, y - 19), key[2], fill=(0, 0, 0), font=F1)
    return im
def strip(a):
    k, p, h, ground, high, label, cap = a
    try: im = raw(p)
    except Exception: return k, None
    span = 28; foot = 1.6; s = min(W / span, HP / (high + foot + 1.2)); wide = W / s; mid = (h['u0'] + h['u1']) / 2; hh = {**h, 'u0': mid - 1, 'u1': mid + 1}
    o = straight(im, p, hh, 0, HP / s - foot - 2.2, (W, HP), side=(wide / 2 - 1) / 2, eye=EYE)[0]; c = o[(o != 40).any(2)].mean(1)
    if len(c) > 100:
        lo, hi = np.percentile(c, [2, 95]); v = np.clip((o.astype(np.float32) - lo * 0.6) * (225 / max(70, hi - lo * 0.6)), 0, 255); g = v.mean(); v = 255 * (v / 255) ** (0.8 if g < 95 else 1); v[(o == 40).all(2)] = 40; o = v.astype(np.uint8)
    if walls(o) < float(O.get('LEAST', 0.09)): return k, None
    S = Image.new('RGB', (W, CAP + HP + HD), (0, 0, 0)); S.paste(Image.fromarray(o), (0, CAP)); S.paste(drawing(p, h, ground, mid - wide / 2, s, foot, label), (0, CAP + HP)); ImageDraw.Draw(S).text((4, 3), cap, fill=(255, 255, 255), font=F1); return k, S
def colours():
    """What pages after photos say about walls, for the neighbors."""
    f = 'src/world/book/photo.ts'; HEX = [int(h, 16) for h in re.findall(r'0x([0-9a-f]{6})', re.search(r'WALL = \[(.*?)\];', open(f).read(), re.S)[1])]; out = {}
    for g in glob.glob('src/world/book/*-photos.ts'):
        for m in re.finditer(r"^  \[(-?[\d.]+), (-?[\d.]+), '.(..)(.)", open(g).read(), re.M): v = HEX[int(m[3], 36)]; out[float(m[1]), float(m[2])] = (v >> 16, v >> 8 & 255, v & 255), m[4]
    return out
def main():
    t0 = time.time(); os.makedirs(X_, exist_ok=True); osm, H, T = city(); S = houses(part); A0 = S; f = lambda b: (lambda q: (round(q.x, 1), round(-q.y, 1)))(b['poly'].representative_point())
    def inside(at): return set(shapely.STRtree([b['poly'] for b in S]).query(shapely.points([(x, -z) for x, z in at]), predicate='within')[1].tolist()) if at else set()
    if O.get('TEST'): truth = kept(part, True); done = inside([k for k, v in truth.items() if v[1] >= 0.02 and v[2]['see'] == 'y']); S = [b for i, b in enumerate(S) if i in done]
    else: done = inside(paged(part)); S = [b for i, b in enumerate(S) if i not in done]; S = [b for b, k in zip(S, known(S)) if k[0] != 'hand' and b['style'] not in (9, 10, 11, 12, 13)]
    was = {j['id'] for f_ in glob.glob(f'{D}/{part}-strip?*/sheets.json') for j in json.load(open(f_)).values()}; S = [b for b in S if b['id'] not in was]  # an earlier set that was read and moved to PART-strip1
    A = []
    for b, h, L in picks(S):
        yr, nw = record(b)['year'], rebuilt(b); L = [l for l in L if shows(l[1], b, yr, nw)]; C = []
        if O.get('NOT'): L = [l for l in L if l[1][3] not in O['NOT'].split(',')]
        if any(l[1][4] for l in L) and not O.get('TEST') and not O.get('ALL'): continue  # those go through sheets.py REST=1 first
        for l in L:
            if not l[1][4] and len(C) < 5 and l[0] < L[0][0] + 60 and all(math.dist(l[1][:2], c[1][:2]) > 2.5 or l[1][10] != c[1][10] for c in C): C.append(l)
        if C: A.append((b, h, C))
    if O.get('MAX'): import random; A.sort(key=lambda a: f(a[0])); random.seed(int(O.get('SEED', 1))); random.shuffle(A); A = A[:int(O['MAX'])]
    P = {}
    for b, h, L in A:
        for s, p in L: P[p[2]] = p, coarse(p, h) or P.get(p[2], (0, False))[1], h['r']
    with cf.ThreadPoolExecutor(HAND) as X: ok = dict(X.map(pull, [v[:2] for v in P.values()]))
    print(len(S), 'houses,', len(A), 'with an ordinary picture,', len(P), 'pictures', round(time.time() - t0), 's', flush=True); t = f'{D}/turns.npz'; Z = stored(t)
    with mp.Pool(4) as X: Z.update({i: v for i, v in X.imap_unordered(mend, [(P[i][0], P[i][2]) for i in P if ok[i] and i not in Z], 4) if v is not None})
    store(t, Z); base.TURN.update({k: v[:9].reshape(3, 3) for k, v in Z.items()}); G = collections.defaultdict(list)
    with mp.Pool(4) as X:
        for i, v, p in X.imap_unordered(rate, [(i, b['h'], h, s, p) for i, (b, h, L) in enumerate(A) for s, p in L if ok[p[2]] and p[2] in Z], 8): G[i].append((v, p))
    print('turned and rated', round(time.time() - t0), 's', flush=True); R = {}  # the pictures that show most houses first
    for i in G: b = min(G[i])[0]; R[i] = {p[2]: v for v, p in G[i] if v < b + 14 and v < float(O.get('WORST', 125))}  # beyond that hardly one in ten could be read
    groups = []; free = {i for i in R if R[i]}
    while free:
        by = collections.defaultdict(list)
        for i in free:
            for q in R[i]: by[q].append(i)
        best = None
        for q, I in by.items():
            for i in I:
                h = A[i][1]; mid = (h['u0'] + h['u1']) / 2; M = [j for j in I if abs((A[j][1]['m'][0] - h['m'][0]) * h['r'][0] + (A[j][1]['m'][1] - h['m'][1]) * h['r'][1]) < 11 and A[j][1]['n'][0] * h['n'][0] + A[j][1]['n'][1] * h['n'][1] > 0.95]
                c = (len(M), -sum(R[j][q] for j in M) / len(M))
                if best is None or c > best[0]: best = (c, q, i, M)
        _, q, i, M = best; groups.append((q, i, M)); free -= set(M)
    groups.sort(key=lambda g: (streets(A[g[1]][0])[0], f(A[g[1]][0]))); C = colours(); info = {}; J = []; num = 0; Tr = {b['id']: i for i, (b, h, L) in enumerate(A)}; cs = shapely.STRtree([shapely.Point(x, -z) for x, z in C]) if C else None; cv = list(C.values()); col = {}
    for i, k in zip(*[a.tolist() for a in cs.query([b['poly'] for b in H], predicate='intersects')]): col[H[i]['id']] = cv[k]
    for g, (q, i, M) in enumerate(groups):
        p = P[q][0]; h = A[i][1]; b0 = A[i][0]; M.sort(key=lambda j: (A[j][1]['m'][0] - h['m'][0]) * h['r'][0] + (A[j][1]['m'][1] - h['m'][1]) * h['r'][1]); lab = {}; ads = []
        for b in H:
            if b['id'] in col and b['poly'].distance(shapely.Point(h['m'])) < 40 and not (O.get('TEST') and b['id'] in Tr): lab[b['id']] = (None, col[b['id']][0], (col[b['id']][1] + ' fl') if col[b['id']][1] in '123456' else '')
        for j in M:
            num += 1; b, hj, _ = A[j]; r = record(b); st, n = streets(b); q_ = f(b); roof = {'gable': 'pitched', 'hip': 'pitched'}.get((b['roof'] or {}).get('kind'), 'flat'); ad = f'{n} {st}'.replace('North ', 'N ').replace('West ', 'W ').replace(' Avenue', '').replace(' Street', '').strip() or '-'
            lab[b['id']] = (num, (228, 222, 160), ''); ads.append(f"{num}: {ad}, {r['year'] or '?'}, {r['walls'] or '?'}, {roof}"); info[num] = dict(id=b['id'], at=list(q_), ad=ad, pic=q, date=p[3], pano=0, cam=[p[0], p[1]], shift=[0, 0, 0], w=round(hj['u1'] - hj['u0'], 1), h=round(b['h'], 1), roof=roof, part=part, score=round(min(G[j])[0]), sheet=f's{g // 4 + 1:03d}', strip=g % 4, base=b0['id'], high=round(max(max(A[j][0]['h'] for j in M), 6), 1), **r)
        J.append((g, p, h, b0['gmed'], max(max(A[j][0]['h'] for j in M), 6), lab, f"{p[3][:7]}   " + '   |   '.join(ads)))
    with mp.Pool(4) as X: I = dict(X.imap_unordered(strip, J, 3))
    J = [j for j in J if I.get(j[0])]; at_ = {j[0]: n for n, j in enumerate(J)}; I = {n: I[g] for g, n in at_.items()}; at_ = {f's{g // 4 + 1:03d}{g % 4}': n for g, n in at_.items()}; info = {k: {**v, 'sheet': f"s{at_[v['sheet'] + str(v['strip'])] // 4 + 1:03d}", 'strip': at_[v['sheet'] + str(v['strip'])] % 4} for k, v in info.items() if v['sheet'] + str(v['strip']) in at_}; num = len(info)
    for g in range(0, len(J), 4):
        Sh = Image.new('RGB', (W * 2 + 8, (CAP + HP + HD + 6) * 2), (60, 60, 60))
        for i in range(4):
            if I.get(g + i): Sh.paste(I[g + i], (i % 2 * (W + 8), i // 2 * (CAP + HP + HD + 6)))
        Sh.save(f'{X_}/s{g // 4 + 1:03d}.jpg', quality=87)
    json.dump(info, open(X_ + '/sheets.json', 'w')); print(num, 'houses on', len(J), 'strips,', math.ceil(len(J) / 4), 'sheets in', X_, round(time.time() - t0), 's')
if __name__ == '__main__': main()
