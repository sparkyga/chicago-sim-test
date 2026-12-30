#!/usr/bin/env python3
"""drift: how far the cameras of a drive are off along the street, found by laying the roof line of the photos over the roof line of the game pictures that pairs.py made.

  .venv/bin/python .v2/bin/drift.py outdir [outdir …]      (folders of pairs.py, with their g_*.jpg)  ->  $OUT/drift.json, which pairs.py reads
For each picture: axis (0 east, 1 north), metres by which the houses appear too far along it, weight, gain. pairs.py takes it off."""
import collections, gzip, json, math, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path[:0] = ['pipeline', '.v2/bin']; os.environ.setdefault('N', '1')
import numpy as np, shapely; from PIL import Image
import pairs, straight as st, look
def sky(im, game):
    a = im.astype(int); r, b, l = a[..., 0], a[..., 2], a.mean(-1); return ((b > r + 25) & (b > 120) | (l > (225 if game else 185)) & (b >= r - 6))
def line(m):  # for each column the row that parts sky above from things below best
    s = np.where(m, 1, -1); c = np.vstack([np.zeros((1, m.shape[1])), np.cumsum(s, 0)]); return np.argmax(2 * c - c[-1], 0)
if __name__ == '__main__':
    S = json.load(gzip.open('.v2/seen.json.gz'))['p']; osm, B = look.load(); T = shapely.STRtree([b['poly'] for b in B]); C = collections.defaultdict(list); K = np.arange(-5.5, 5.51, 0.25)  # not a whole lot (7.6 m), or the neighbour fits as well
    for o in sys.argv[1:]:
        for g in json.load(open(f'{o}/all.json'))['L']:
            f = f"{o}/g_{g['a']}.jpg"
            if not os.path.exists(f): continue
            x, z = map(float, g['a'].split(',')); G = np.asarray(Image.open(f)); H, W = G.shape[:2]; pairs.W, pairs.H = W, H
            for p in S.get(g['a'], []):
                if abs(p[8] - g['x']) > 0.01 or abs(p[9] - g['z']) > 0.01: continue
                b = B[int(T.query(shapely.Point(x, -z), predicate='intersects')[0])]; fr = pairs.frame(b['poly'], b.get('h') or 8, (p[8], -p[9]), pairs.faces(b.get('tags')), not p[5]); f_, r, d, u0, s, v0 = fr; pad = int(7.5 / d / s) + 1
                try: im = pairs.photo(p[0], f_, r, u0 - pad * s, s, v0, W + 2 * pad, H)
                except Exception: continue
                if im is None: continue
                q = line(sky(np.asarray(im), False)) * s * d; t = line(sky(G, True)) * s * d; ok = (t > 0.5) & (t < (H - 3) * s * d); e = []
                for k in K: o_ = pad + int(round(k / d / s)); v = q[o_:o_ + W]; e.append(float(np.minimum(np.abs(v - t), 4)[ok].mean()) if ok.sum() > 50 else 0)
                ax = 0 if abs(r[0]) > abs(r[1]) else 1; e = np.array(e); go = (st.rot(st.meta(p[0])['computed_rotation']).T @ np.array([0, 0, 1.0]))[ax]; C[st.meta(p[0]).get('sequence') + (' up' if go > 0 else ' down')].append((p[0], p[8], -p[9], ax, e if r[ax] > 0 else e[::-1], abs(d))); break
    F = os.environ.get('OUT', '/tmp/v2out') + '/drift.json'; D = json.load(open(F)) if os.path.exists(F) else {}
    # One picture alone may err (trees, wires), its neighbours on the same drive have about the same fault: every picture takes the mean of those within some 40 m, both sides of the street together.
    for q, L in sorted(C.items(), key=lambda a: -len(a[1])):
        out = []
        for i, x, y, ax, e, d in L:
            w = [(math.exp(-((x - a[1]) ** 2 + (y - a[2]) ** 2) / 2 / 40 ** 2), a[4]) for a in L if a[3] == ax]; m = sum(k * v for k, v in w) / sum(k for k, _ in w); k = int(np.argmin(m)); D[i] = [ax, float(K[k]), round(sum(k for k, _ in w), 1), round(float(m[22] - m[k]), 2)]; out.append((round(y if ax else x), float(K[k]), round(float(m[22] - m[k]), 2)))
        print(q, len(L), 'pictures; place along the street, metres north or east that the houses are off, how much better:', ' '.join(f'{a}:{b:+.1f}({c})' for a, b, c in sorted(set(out))))
    json.dump(D, open(F, 'w'), indent=0)
