#!/usr/bin/env python3
"""sheets: contact sheets of the fronts of a part, twelve houses on one, made straight, numbered, to be read by a helper. See .v2/briefs/photos.md.

  .venv/bin/python .v2/photos/sheets.py PART [ONLY=regex of streets] [MAX=n houses] [NAME=name of the set]
  .venv/bin/python .v2/photos/sheets.py PART AGAIN=1 NAME=...        the second best picture of every house of that set whose lines say that it is hidden, wrong or not seen well
  .venv/bin/python .v2/photos/sheets.py PART REST=1   (the set PART-rest) the houses without a page after a photo in any branch: up to five other 360-degree pictures of each, but not the first choice of the first round (SEEN=2: nor that of the second); the one with the least leaves is taken. No picture from before a permit for a new building.
  HAND=1 also the houses that have a page after a photo.   AT=file with lines x,z: these houses and no others. AT=.v2/photos/judged.json NAME=judged HAND=1: the forty fixed places of judge.md.

Writes $OUT/photos/PART[-NAME]/s01.jpg … and sheets.json with what stands on them. The pictures are fetched four at a time and stay in $OUT."""
import sys
if len(sys.argv) < 2: print(__doc__); sys.exit()
from pick import *; from register import place, around, settle; from turn import turn; import base
import multiprocessing as mp
from PIL import Image, ImageDraw, ImageFont
part = sys.argv[1]; O = dict(a.split('=', 1) for a in sys.argv[2:] if '=' in a); REST = O.get('REST'); name = part + ('-' + O['NAME'] if O.get('NAME') else '-rest' if REST else ''); X_ = D + '/' + name; os.makedirs(X_, exist_ok=True); CW, CH, CAP, COLS, ROWS = 500, 470, 40, 4, 3
FONT = ImageFont.load_default(15); BIG = ImageFont.load_default(26)
def fetch(a):
    p, big = a
    try: fetched(p, big); return True
    except Exception as e: print('not read', p[2], str(e)[:60], file=sys.stderr); return False
def spot(a):
    p, ground, along = a
    try:
        im = raw(p); R = None
        if not p[4]: R, off, sure = turn(im, p, along); base.TURN[p[2]] = R; R = np.r_[R.ravel(), off, sure]
        return p[2], place(im, p, ground), R
    except Exception: return p[2], None, None
def moved(C):
    """The shift of every picture, from the line of roofs against the sky in it and in its neighbors on the same ride."""
    C = {a[0][2]: a for a in C}; f = f'{D}/grids.npz'; M = stored(f); t = f'{D}/turns.npz'; Z = stored(t); todo = [v for k, v in C.items() if k not in M or not v[0][4] and k not in Z]
    if todo:
        around(0, 0)
        with mp.Pool(4) as X:
            for i, r, R in X.imap_unordered(spot, todo, 8):
                if r is not None: M[i] = r
                if R is not None: Z[i] = R
        store(f, M); store(t, Z)
    base.TURN.update({k: v[:9].reshape(3, 3) for k, v in Z.items()})
    Q = collections.defaultdict(list); out = {}
    for p, *_ in C.values():
        if p[2] in M: Q[p[10]].append((p, M[p[2]]))
    for L in Q.values(): out.update(settle(L))
    return out
REST_LEAST = 0.028  # of 98 second pictures with less walls than that seven could be read, of 146 others 60
def leafy(a):
    """The score of a picture with what leaves hide of the front in it."""
    i, high, h, l, sh = a; p = list(l[1]); p[0] += sh[0]; p[1] += sh[1]
    try: o, s, wide, tall, foot = straight(raw(l[1]), p, h, 0, max(high, 5), (250, 236) if REST else (124, 118))
    except Exception: return i, 999, l
    w = h['u1'] - h['u0']; x0, x1 = int((wide - w) / 2 * s), int((wide + w) / 2 * s); y0, y1 = int((tall - foot - high) * s), int((tall - foot - 2) * s); c = o[max(0, y0):y1, x0:x1].astype(int); r, g, b = c[..., 0], c[..., 1], c[..., 2]
    if not c.size: return i, 999, l
    if REST: return i, l[0] + 60 * float((((g > r + 4) & (g > b + 8)) | (c.max(2) < 26)).mean()) - 260 * min(0.1, float(walls(o, 0.8))), l
    if not l[1][4]: return i, l[0] + 60 * float((((g > r + 4) & (g > b + 8)) | (c.max(2) < 26)).mean()) + 80 * float((c == 40).all(2).mean()), l
    return i, l[0] + 60 * float((((g > r + 4) & (g > b + 8)) | (c.max(2) < 26)).mean()), l
def lean(p, h): dx, dy = p[0] - h['m'][0], p[1] - h['m'][1]; return math.degrees(math.atan2(abs(dx * h['r'][0] + dy * h['r'][1] - (h['u0'] + h['u1']) / 2), dx * h['n'][0] + dy * h['n'][1]))
def cell(a):
    k, b, h, p, sh, cap = a
    try: im = raw(p)
    except Exception: return k, None
    q = list(p); q[0] += sh[0]; q[1] += sh[1]; o, s, wide, tall, foot = straight(im, q, h, 0, max(b['h'], 5), (CW - 4, CH)); wl = walls(o[:, 90:-90]) if REST else 1; im = Image.fromarray(o)
    if wl < REST_LEAST: return k, None
    c = np.sort(o.reshape(-1, 3).mean(1)); lo, hi = c[len(c) // 50], c[-len(c) // 50]
    if hi - lo < 190 or lo > 60: im = Image.fromarray(np.clip((o.astype(np.float32) - lo * 0.7) * (235 / max(60, hi - lo * 0.7)), 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(im); w = h['u1'] - h['u0']
    for u in (-w / 2, w / 2): x = (u + wide / 2) * s; d.line([(x, CH - 22), (x, CH)], fill=(255, 0, 0), width=4); d.line([(x, 0), (x, 12)], fill=(255, 0, 0), width=4)
    S = Image.new('RGB', (CW, CH + CAP), (0, 0, 0)); S.paste(im, (0, CAP)); d = ImageDraw.Draw(S); d.text((4, 4), str(k), fill=(255, 230, 0), font=BIG); d.text((52, 2), cap[0], fill=(255, 255, 255), font=FONT); d.text((52, 20), cap[1], fill=(170, 210, 255), font=FONT); return k, S
def other(L):
    """What the first two rounds did not look at: the picture with the best score, and the next one from another place. Of the others up to five, each from a place or a year of its own."""
    used = []
    for l in L:
        if len(used) < int(O.get('SEEN', 1)) and all(math.dist(l[1][:2], u[1][:2]) > 4 for u in used): used.append(l)
    out = []
    for l in L:
        if len(out) < 5 and l[0] < L[0][0] + 75 and not any(l[1][2] == u[1][2] for u in used) and all(math.dist(l[1][:2], c[1][:2]) > (4 if l[1][4] else 2.5) or l[1][3][:7] != c[1][3][:7] for c in out + used): out.append(l)
    return out
def main():
    t0 = time.time(); osm, H, T = city()
    if O.get('AT'): pt = shapely.points([(float(m[1]), -float(m[2])) for l in ([f'{x},{z}' for x, z in json.load(open(O['AT']))[part]] if O['AT'].endswith('.json') else open(O['AT'])) if (m := re.match(r'\s*(-?[\d.]+),\s*(-?[\d.]+)', l))]); S = [H[i] for i in dict.fromkeys(T.query(pt, predicate='within')[1].tolist())]
    else: S = houses(part, O.get('ONLY'))
    if REST: at = paged(part); Q = shapely.STRtree([b['poly'] for b in S]); done = set(Q.query(shapely.points([(x, -z) for x, z in at]), predicate='within')[1].tolist()) if at else set(); S = [b for i, b in enumerate(S) if i not in done and b['style'] not in (9, 10, 11, 12, 13)]
    K = known(S); S = [b for b, k in zip(S, K) if O.get('HAND') or k[0] != 'hand']
    A = [(b, h, [l for l in L if shows(l[1], b, yr, nw)]) for b, h, L in picks(S) for yr, nw in [(record(b)['year'], rebuilt(b))]]; A = [a for a in A if a[2]]; num = lambda b: int((re.match(r'\d+', streets(b)[1]) or [0])[0]); A.sort(key=lambda a: (streets(a[0])[0], num(a[0]) % 2, num(a[0]))); start = 1; tag = 's'
    if O.get('AGAIN'):
        from lines import read; old = json.load(open(X_ + '/sheets.json')); bad = {}
        for n, l in read(X_).items():
            if l['see'] != 'y': bad.setdefault(old[str(n)]['id'], []).append(old[str(n)])
        B = []
        for b, h, L in A:
            if b['id'] in bad: used = [q['pic'] for q in bad[b['id']]]; was = [q['cam'] for q in bad[b['id']]]; L = [l for l in L if l[1][2] not in used and all(math.dist(l[1][:2], c) > 4 for c in was)][:1]; B += [(b, h, L)] if L else []
        A = B; start = max(map(int, old)) + 1; tag = 'r'
    if O.get('MAX'): import random; random.seed(int(O.get('SEED', 1))); random.shuffle(A); A = A[:int(O['MAX'])]
    if REST: A = [(b, h, other(V)) for b, h, L in A if (V := [l for l in L if l[1][4]])]  # ordinary pictures: strips.py; A = [a for a in A if a[2]]
    few = []  # in months with leaves up to three pictures from other places are held against each other, and the one that shows most of the house is taken
    for b, h, L in A:
        if REST: few.append((b, h, L)); continue
        C = [L[0]]
        for l in L[1:]:
            if len(C) < (3 if LEAF.get(int(L[0][1][3][5:7]), 9) > 1 or not L[0][1][4] else 1) and l[0] < L[0][0] + 22 and all(math.dist(l[1][:2], c[1][:2]) > 3 or l[1][3] != c[1][3] for c in C): C.append(l)
        few.append((b, h, C))
    P = {}
    for b, h, L in few:
        for l in L: P[l[1][2]] = l[1], coarse(l[1], h) or P.get(l[1][2], (0, False))[1]
    with cf.ThreadPoolExecutor(HAND) as X: ok = dict(zip(P, X.map(fetch, P.values())))
    A = [(b, h, C) for b, h, L in few if (C := [l for l in L if ok[l[1][2]]])]; print(len(S), 'houses without a page of their own,', len(A), 'with a picture,', len(P), 'pictures,', round(time.time() - t0), 's', flush=True)
    M = moved([(l[1], b['gmed'], h['r']) for b, h, L in A for l in L]); zero = (0, 0, 0, 0); many = [(i, b['h'], h, l, M.get(l[1][2], zero)) for i, (b, h, L) in enumerate(A) if len(L) > 1 for l in L]
    with mp.Pool(4) as X:
        G = collections.defaultdict(list)
        for i, v, l in X.imap_unordered(leafy, many, 8): G[i].append((v, l))
    A = [(b, h, [min(G[i], key=lambda a: a[0])[1]] if i in G else L) for i, (b, h, L) in enumerate(A)]; print('best ones chosen', round(time.time() - t0), 's', flush=True)
    J, info = [], old if O.get('AGAIN') else {}
    for i, (b, h, L) in enumerate(A):
        k = start + i; s, p = L[0]; sh = M.get(p[2], zero); r = record(b); st, n = streets(b); q = b['poly'].representative_point(); w = h['u1'] - h['u0']; roof = {'gable': 'pitched', 'hip': 'pitched'}.get((b['roof'] or {}).get('kind'), 'flat')
        ad = f'{n} {st}'.replace('North ', 'N ').replace('West ', 'W ').replace(' Avenue', '').replace(' Street', '').strip() or '-'
        cap = (f"{ad}   photo {p[3][:7]}" + (f'  slant {lean(p, h):.0f}' if not p[4] else ''), f"{r['year'] or '?'}, {r['walls'] or '?'}, {str(r['levels']) + ' fl' if r['levels'] else '? fl'}, {w:.0f} m wide, {b['h']:.0f} m high, {roof}")
        info[k] = dict(id=b['id'], at=[round(q.x, 1), round(-q.y, 1)], ad=ad, pic=p[2], date=p[3], pano=p[4], cam=[p[0], p[1]], shift=sh, w=round(w, 1), h=round(b['h'], 1), roof=roof, part=part, score=round(s), **r); J.append((k, b, h, p, sh, cap))
    per = COLS * ROWS
    with mp.Pool(4) as X: C = dict(X.imap_unordered(cell, J, 6))
    if REST: J = [j for j in J if C.get(j[0])]; info = {k: v for k, v in info.items() if C.get(k)}
    N = 0
    for j in range(0, len(J), per):
        Sh = Image.new('RGB', (CW * COLS, (CH + CAP) * ROWS), (30, 30, 30)); N += 1
        for i, a in enumerate(J[j:j + per]):
            if C.get(a[0]): Sh.paste(C[a[0]], (i % COLS * CW, i // COLS * (CH + CAP)))
            info[a[0]]['sheet'] = f'{tag}{N:03d}'
        Sh.save(f'{X_}/{tag}{N:03d}.jpg', quality=86)
    json.dump(info, open(X_ + '/sheets.json', 'w')); print(N, 'sheets in', X_, round(time.time() - t0), 's')
if __name__ == '__main__': main()
