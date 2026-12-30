#!/usr/bin/env python3
"""tint: holds the colours of the palette against the photos, on the sheets of pairs.py: for every word how red and how blue the front is in the photo and in the game (against green), and how light. .venv/bin/python .v2/photos/tint.py SET [glob of pairs, pairs-*]"""
import collections, glob, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from lines import D, read
X = D + '/' + sys.argv[1]; R = read(X); W, HH = 330, 312; C = collections.defaultdict(list)
def tone(a):
    """The colour of most of the wall: the middle of the pixels that are neither sky, glass nor deep shadow."""
    p = a.reshape(-1, 3).astype(float); l = p.mean(1); s = p[(l > np.percentile(l, 35)) & (l < np.percentile(l, 85)) & (l < 245)]; return np.median(s, 0) if len(s) > 60 else None
for f in sorted(glob.glob(f'{X}/{sys.argv[2] if len(sys.argv) > 2 else "pairs-*"}.jpg')):
    K = json.load(open(f[:-4] + '.json')) if os.path.exists(f[:-4] + '.json') else []; im = np.asarray(Image.open(f).convert('RGB'))
    for q, (k, u0, u1, y0, y1) in enumerate(K):
        x, y = q % 3 * (W * 2 + 6), q // 3 * (HH + 44) + 30; a = im[y + y0:y + y1, x + u0:x + u1]; b = im[y + y0:y + y1, x + W + u0:x + W + u1]; s, t = tone(a), tone(b)
        if s is not None and t is not None and R[k]['wall'] != '-': C[R[k]['wall'].replace('shingles', 'boards').replace('stucco', 'boards').replace('panels', 'boards')].append([s[0] / s[1], s[2] / s[1], s.mean(), t[0] / t[1], t[2] / t[1], t.mean()])
print('word                 n   photo r/g b/g light   game r/g b/g light')
for w, v in sorted(C.items(), key=lambda a: -len(a[1])): m = np.median(v, 0); print(f'{w:18s} {len(v):3d}   {m[0]:.2f} {m[1]:.2f} {m[2]:4.0f}        {m[3]:.2f} {m[4]:.2f} {m[5]:4.0f}')
