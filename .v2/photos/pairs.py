#!/usr/bin/env python3
"""pairs: photo and game side by side, twelve houses on a sheet, the game seen from where the photo was taken. Needs game-up.

  .venv/bin/python .v2/photos/pairs.py SET [N=40 houses at random] [SEED=1] [ONLY=numbers,… | ALL=1 every house of the set] [OUT=name]      houses of a set of sheets.py whose lines were used
Writes $OUT/photos/SET/pairs-01.jpg …; under each pair what the helper read."""
import sys
if len(sys.argv) < 2: print(__doc__); sys.exit()
from pick import *; from lines import read, F
import random, tempfile, shutil
from PIL import Image, ImageDraw, ImageFont
X = D + '/' + sys.argv[1]; O = dict(a.split('=', 1) for a in sys.argv[2:]); J = json.load(open(X + '/sheets.json')); L = read(X); osm, H, T = city(); by = {b['id']: b for b in H}; random.seed(int(O.get('SEED', 1)))
pages = {(round(p['at'][0], 1), round(p['at'][1], 1)) for p in book()[1] if p['file'].endswith('Photos')}
K = sorted(map(int, J)) if O.get('ALL') else [int(k) for k in O['ONLY'].split(',')] if O.get('ONLY') else [n for n in L if L[n]['see'] == 'y' and str(n) in J and tuple(J[str(n)]['at']) in pages]
if not O.get('ONLY') and not O.get('ALL') and len(K) > int(O.get('N', 40)): K = sorted(random.sample(K, int(O.get('N', 40))))
CW, CH, W, HH, foot, sky = 500, 510, 330, 312, 1.6, 2.2; V = []; tmp = tempfile.mkdtemp()
for k in K:
    j = J[str(k)]; b = by[j['id']]; h = front(b); m, n, r = h['m'], h['n'], h['r']; cx, cy = j['cam'][0] + j['shift'][0], j['cam'][1] + j['shift'][1]; w = h['u1'] - h['u0']; mid = (h['u0'] + h['u1']) / 2; top = max(b['h'], 5)
    wide, tall = max(w * 1.6, 10), top + foot + sky; s = min(496 / wide, 470 / tall); wide, tall = 496 / s, 470 / s; d = (cx - m[0]) * n[0] + (cy - m[1]) * n[1]; al = (cx - m[0]) * r[0] + (cy - m[1]) * r[1]
    V.append(dict(k=k, x=round(cx, 2), z=round(-cy, 2), y=round(b['gmed'] + 2.4, 2), yaw=round(math.atan2(n[0], -n[1]), 4), d=round(d, 2), l=round(mid - wide / 2 - al, 2), r=round(mid + wide / 2 - al, 2), b=round(-foot - 2.4, 2), t=round(tall - foot - 2.4, 2), size=[W, HH], box=[k, *(int(v) for v in ((wide / 2 - w * 0.4) / wide * W, (wide / 2 + w * 0.4) / wide * W, max(0, (tall - foot - top * 0.8) / tall * HH), (tall - foot - top * 0.4) / tall * HH))]))
parts = [V[i::3] for i in range(3)]; ps = []
for i, q in enumerate(parts):
    if q: json.dump(q, open(f'{tmp}/v{i}.json', 'w')); ps.append(subprocess.Popen(['node', '.v2/photos/pairs.cjs', f'{tmp}/v{i}.json', tmp]))
for p in ps: p.wait()
FONT = ImageFont.load_default(12); per = 12; C = {}; out = []
for i in range(0, len(K), per):
    S = Image.new('RGB', ((W * 2 + 6) * 3, (HH + 44) * 4), (0, 0, 0)); d = ImageDraw.Draw(S)
    for q, k in enumerate(K[i:i + per]):
        j = J[str(k)]; f = f"{X}/{j['sheet']}.jpg"; C.setdefault(f, Image.open(f).convert('RGB')); g = [n for n in sorted(map(int, J)) if J[str(n)]['sheet'] == j['sheet']].index(k); a = C[f].crop((g % 4 * CW, g // 4 * CH + 40, g % 4 * CW + 496, g // 4 * CH + CH)).resize((W, HH)); x, y = q % 3 * (W * 2 + 6), q // 3 * (HH + 44); S.paste(a, (x, y + 30))
        if os.path.exists(f'{tmp}/{k}.jpg'): S.paste(Image.open(f'{tmp}/{k}.jpg').resize((W, HH)), (x + W, y + 30))
        l = L.get(k); d.text((x + 3, y), f"{k}  {j['ad']}  {j['year']}", fill=(255, 230, 0), font=FONT)
        if l: d.text((x + 3, y + 14), ' | '.join(l[c] for c in F[2:14]), fill=(255, 255, 255), font=FONT)
    f = f"{X}/{O.get('OUT', 'pairs')}-{i // per + 1:02d}.jpg"; S.save(f, quality=86); out.append(f); json.dump([v['box'] for v in V if v['k'] in K[i:i + per]], open(f[:-4] + '.json', 'w'))
shutil.rmtree(tmp); print('\n'.join(out))
