#!/usr/bin/env python3
"""rows: the strips of a set of strips.py beside the same row in the game, seen from the same spot. Needs game-up.

  .venv/bin/python .v2/photos/rows.py SET [N=20 strips at random] [SEED=1]      only strips with a house whose line was taken (sure 3)
Writes $OUT/photos/SET/rows-01.jpg …, six strips on a sheet: photo left, game right, the houses that were read under the red arrow in the game."""
import sys
if len(sys.argv) < 2: print(__doc__); sys.exit()
from pick import *; from lines import read
import random, tempfile, shutil
from PIL import Image, ImageDraw, ImageFont
X = D + '/' + sys.argv[1]; O = dict(a.split('=', 1) for a in sys.argv[2:]); J = json.load(open(X + '/sheets.json')); L = read(X); osm, H, T = city(); by = {b['id']: b for b in H}; W, HP, HD, CAP = 990, 440, 320, 24; G = collections.defaultdict(list)
for n, l in L.items():
    j = J.get(str(n))
    if j and l['see'] in 'yp' and l['sure'] >= 3 and 'base' in j: G[j['sheet'], j['strip']].append(n)
K = sorted(G); random.seed(int(O.get('SEED', 1))); K = sorted(random.sample(K, min(len(K), int(O.get('N', 20))))); V = []; w, hh = 660, 293; tmp = tempfile.mkdtemp(); put = {}
for i, k in enumerate(K):
    j = J[str(G[k][0])]; b = by[j['base']]; h = front(b); m, n, r = h['m'], h['n'], h['r']; cx, cy = j['cam']; s = min(W / 28, HP / (j['high'] + 2.8)); wide, tall = W / s, HP / s; mid = (h['u0'] + h['u1']) / 2; d = (cx - m[0]) * n[0] + (cy - m[1]) * n[1]; al = (cx - m[0]) * r[0] + (cy - m[1]) * r[1]
    V.append(dict(k=i, x=round(cx, 2), z=round(-cy, 2), y=round(b['gmed'] + 1.7, 2), yaw=round(math.atan2(n[0], -n[1]), 4), d=round(d, 2), l=round(mid - wide / 2 - al, 2), r=round(mid + wide / 2 - al, 2), b=round(-1.6 - 1.7, 2), t=round(tall - 1.6 - 1.7, 2), size=[w, hh])); put[i] = []
    for q in G[k]: g = front(by[J[str(q)]['id']]); u = (g['m'][0] - m[0]) * r[0] + (g['m'][1] - m[1]) * r[1] + (g['u0'] + g['u1']) / 2; put[i].append((q, (u - mid + wide / 2) / wide * w))
ps = []
for i in range(3):
    if V[i::3]: json.dump(V[i::3], open(f'{tmp}/v{i}.json', 'w')); ps.append(subprocess.Popen(['node', '.v2/photos/pairs.cjs', f'{tmp}/v{i}.json', tmp]))
for p in ps: p.wait()
F1 = ImageFont.load_default(12)
for a in range(0, len(K), 6):
    S = Image.new('RGB', (w * 2 + 6, (hh + 48) * 6)); D_ = ImageDraw.Draw(S)
    for y, i in enumerate(range(a, min(a + 6, len(K)))):
        k = K[i]; f = Image.open(f'{X}/{k[0]}.jpg').convert('RGB'); x0, y0 = k[1] % 2 * (W + 8), k[1] // 2 * (CAP + HP + HD + 6) + CAP; Y = y * (hh + 48) + 46; S.paste(f.crop((x0, y0, x0 + W, y0 + HP)).resize((w, hh)), (0, Y))
        if os.path.exists(f'{tmp}/{i}.jpg'): S.paste(Image.open(f'{tmp}/{i}.jpg').resize((w, hh)), (w + 6, Y))
        for t, (q, u) in enumerate(put[i][:3]): l = L[q]; D_.text((3, Y - 46 + t * 15), f"{q} {J[str(q)]['ad']}: " + ' | '.join(l[c] for c in ('floors', 'roof', 'wall', 'trim', 'bay', 'door', 'entry', 'windows', 'edge')) + '  // ' + l['why'], fill=(255, 235, 120), font=F1); D_.polygon([(w + 6 + u - 7, Y + 2), (w + 6 + u + 7, Y + 2), (w + 6 + u, Y + 16)], fill=(230, 0, 0)); D_.text((w + 6 + u + 9, Y + 1), str(q), fill=(230, 0, 0), font=F1)
    g = f"{X}/rows-{a // 6 + 1:02d}.jpg"; S.save(g, quality=86); print(g)
shutil.rmtree(tmp)
