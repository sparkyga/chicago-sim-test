#!/usr/bin/env python3
"""pairs: photo and game side by side, twelve houses on a sheet, the game seen from where the photo was taken. Needs game-up.

  .venv/bin/python .v2/photos/pairs.py SET [N=40 houses at random] [SEED=1] [ONLY=numbers,… | ALL=1 every house of the set | AT=.v2/photos/judged.json the fixed forty] [OUT=name]      houses of a set of sheets.py whose lines were used
Writes $OUT/photos/SET/pairs-01.jpg …; under each pair what the helper read.

Did a change help? Photo, game before, game after, the two games in an order drawn by lot (prompt: judge.md):
  .venv/bin/python .v2/photos/pairs.py SET AB=before,after [ALL=1|AT=…|ONLY=…|N=…] [OUT=ab]      each a commit, or . for the game that runs at $URL; needs no game-up for commits
  .venv/bin/python .v2/photos/pairs.py SET COUNT=answers.txt [OUT=ab]                 the helper's lines against the lot
Writes $OUT/photos/SET/ab-01.jpg … and the lot to $OUT/ab/SET-ab.key.json: the helper must not see that file. A commit is drawn once a house, the pictures stay in $OUT/ab. The trees of the game are left out in both."""
import sys
if len(sys.argv) < 2: print(__doc__); sys.exit()
if any(a.startswith('COUNT=') for a in sys.argv):  # no map needed
    import json, math, os, re
    O = dict(a.split('=', 1) for a in sys.argv[2:]); key = json.load(open(f"{os.environ.get('OUT', '/tmp/v2out')}/ab/{sys.argv[1]}-{O.get('OUT', 'ab')}.key.json")); R = {}
    for q in open(O['COUNT']):
        if (m := re.match(r'\W*(\d+)\s*\|\s*(left|right|same)\b\s*\|?\s*(.*)', q)) and m[1] in key['left']: R[m[1]] = ('same' if m[2] == 'same' else ('before', 'after')[(key['left'][m[1]] == 'after') == (m[2] == 'left')], m[3].strip(' |\n'))
    n = {w: sum(r[0] == w for r in R.values()) for w in ('after', 'before', 'same')}; a, t = max(n['after'], n['before']), n['after'] + n['before']; p = min(1, 2 * sum(math.comb(t, i) for i in range(a, t + 1)) / 2 ** t) if t else 1
    for w in ('before', 'after'): print(f'{w} closer:'); [print(f'  {k}  {r[1]}') for k, r in R.items() if r[0] == w]
    print(f"{key['states'][0]} -> {key['states'][1]}: after closer {n['after']}, before closer {n['before']}, no difference {n['same']}, not answered {len(key['left']) - len(R)}. Chance alone gives a gap this wide in {f"{p:.1%}" if p >= 0.001 else "less than 0.1%"} of all cases."); sys.exit()
from pick import *; from lines import read, F
import random, tempfile, shutil, time
from PIL import Image, ImageDraw, ImageFont
X = D + '/' + sys.argv[1]; O = dict(a.split('=', 1) for a in sys.argv[2:]); J = json.load(open(X + '/sheets.json')); L = read(X); osm, H, T = city(); by = {b['id']: b for b in H}; random.seed(int(O.get('SEED', 1)))
pages = {(round(p['at'][0], 1), round(p['at'][1], 1)) for p in book()[1] if p['file'].endswith('Photos')}
AT = {tuple(q) for q in json.load(open(O['AT']))[sys.argv[1].split('-')[0]]} if O.get('AT') else None
K = sorted({tuple(J[n]['at']): int(n) for n in sorted(J, key=lambda n: (int(n) in L, L[int(n)]['see'] == 'y' if int(n) in L else 0, -int(n))) if not AT or tuple(J[n]['at']) in AT}.values()) if O.get('ALL') or AT else [int(k) for k in O['ONLY'].split(',')] if O.get('ONLY') else [n for n in L if L[n]['see'] == 'y' and str(n) in J and tuple(J[str(n)]['at']) in pages]
if not (O.get('ONLY') or O.get('ALL') or AT) and len(K) > int(O.get('N', 40)): K = sorted(random.sample(K, int(O.get('N', 40))))
CW, CH, W, HH, foot, sky = 500, 510, 330, 312, 1.6, 2.2; V = []; BARE = bool(O.get('AB') or O.get('BARE')); tmp = tempfile.mkdtemp()
for k in K:
    j = J[str(k)]; b = by[j['id']]; h = front(b); m, n, r = h['m'], h['n'], h['r']; cx, cy = j['cam'][0] + j['shift'][0], j['cam'][1] + j['shift'][1]; w = h['u1'] - h['u0']; mid = (h['u0'] + h['u1']) / 2; top = max(b['h'], 5)
    wide, tall = max(w * 1.6, 10), top + foot + sky; s = min(496 / wide, 470 / tall); wide, tall = 496 / s, 470 / s; d = (cx - m[0]) * n[0] + (cy - m[1]) * n[1]; al = (cx - m[0]) * r[0] + (cy - m[1]) * r[1]
    V.append(dict(k=k, bare=BARE, x=round(cx, 2), z=round(-cy, 2), y=round(b['gmed'] + 2.4, 2), yaw=round(math.atan2(n[0], -n[1]), 4), d=round(d, 2), l=round(mid - wide / 2 - al, 2), r=round(mid + wide / 2 - al, 2), b=round(-foot - 2.4, 2), t=round(tall - foot - 2.4, 2), size=[W, HH], box=[k, *(int(v) for v in ((wide / 2 - w * 0.4) / wide * W, (wide / 2 + w * 0.4) / wide * W, max(0, (tall - foot - top * 0.8) / tall * HH), (tall - foot - top * 0.4) / tall * HH))]))
def draw(V, to, url=None):
    ps = []
    for i, q in enumerate(V[i::3] for i in range(3)):
        if q: json.dump(q, open(f'{to}/v{i}.json', 'w')); ps.append(subprocess.Popen(['node', '.v2/photos/pairs.cjs', f'{to}/v{i}.json', to], env={**os.environ, **({'URL': url} if url else {})}))
    for p in ps: p.wait()
def state(name, port):
    """The game of a commit, drawn from every place of V: the folder with the pictures."""
    if name == '.': os.makedirs(tmp + '/now', exist_ok=True); draw(V, tmp + '/now'); return tmp + '/now'
    sha = subprocess.run(['git', 'rev-parse', '--short=10', name + '^{commit}'], check=True, capture_output=True, text=True).stdout.strip(); to = f"{os.path.dirname(D)}/ab/{sha}/{sys.argv[1]}-bare"; os.makedirs(to, exist_ok=True)
    todo = [v for v in V if not os.path.exists(f"{to}/{v['k']}.jpg")]
    if todo:
        t = tempfile.mkdtemp(); subprocess.run(f'git archive {sha} | tar -x -C {t}', shell=True, check=True); R = os.getcwd(); os.symlink(R + '/node_modules', t + '/node_modules')
        open(t + '/ab.config.mjs', 'w').write(f"import {{ mergeConfig }} from '{R}/node_modules/vite/dist/node/index.js'; import base from '{t}/vite.config.ts'; export default mergeConfig(base, {{ root: '{t}', cacheDir: '{t}/.vite', server: {{ port: {port}, strictPort: true, hmr: false, watch: null, fs: {{ strict: false }} }} }});")
        g = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', '--config', t + '/ab.config.mjs'], cwd=t, stdout=open(to + '/serve.log', 'w'), stderr=subprocess.STDOUT)
        try:
            for _ in range(120):
                if subprocess.run(['curl', '-s', '-m', '5', '-o', '/dev/null', f'http://localhost:{port}/']).returncode == 0: break
                time.sleep(0.5)
            draw(todo, to, f'http://localhost:{port}/')
        finally: g.terminate(); g.wait(); shutil.rmtree(t)
    return to
FONT = ImageFont.load_default(12); per = 12; C = {}; out = []
def photo(k):
    j = J[str(k)]; f = f"{X}/{j['sheet']}.jpg"; C.setdefault(f, Image.open(f).convert('RGB')); g = [n for n in sorted(map(int, J)) if J[str(n)]['sheet'] == j['sheet']].index(k); return C[f].crop((g % 4 * CW, g // 4 * CH + 40, g % 4 * CW + 496, g // 4 * CH + CH)).resize((W, HH))
if O.get('AB'):
    A = O['AB'].split(','); G = [state(a, 5290 + i) for i, a in enumerate(A)]; lot = random.SystemRandom(); left = {}; name = O.get('OUT', 'ab'); per = 10; B = ImageFont.load_default(15); K = [k for k in K if all(os.path.exists(f'{g}/{k}.jpg') for g in G)]
    for i in range(0, len(K), per):
        S = Image.new('RGB', ((W * 3 + 10) * 2, (HH + 24) * 5), (0, 0, 0)); d = ImageDraw.Draw(S)
        for q, k in enumerate(K[i:i + per]):
            a = lot.random() < 0.5; left[k] = 'after' if a else 'before'; x, y = q % 2 * (W * 3 + 10), q // 2 * (HH + 24); S.paste(photo(k), (x, y + 20))
            for u, g in enumerate(G[::-1] if a else G): S.paste(Image.open(f'{g}/{k}.jpg').resize((W - 2, HH)), (x + W * (u + 1) + 2, y + 20))
            for u, w in enumerate((f'{k}   photo', 'left', 'right')): d.text((x + W * u + 6, y + 1), w, fill=(255, 230, 0), font=B)
        f = f'{X}/{name}-{i // per + 1:02d}.jpg'; S.save(f, quality=88); out.append(f)
    json.dump(dict(states=A, left=left), open(f"{os.path.dirname(D)}/ab/{sys.argv[1]}-{name}.key.json", 'w')); shutil.rmtree(tmp); print('\n'.join(out)); sys.exit()
draw(V, tmp)
for i in range(0, len(K), per):
    S = Image.new('RGB', ((W * 2 + 6) * 3, (HH + 44) * 4), (0, 0, 0)); d = ImageDraw.Draw(S)
    for q, k in enumerate(K[i:i + per]):
        j = J[str(k)]; a = photo(k); x, y = q % 3 * (W * 2 + 6), q // 3 * (HH + 44); S.paste(a, (x, y + 30))
        if os.path.exists(f'{tmp}/{k}.jpg'): S.paste(Image.open(f'{tmp}/{k}.jpg').resize((W, HH)), (x + W, y + 30))
        l = L.get(k); d.text((x + 3, y), f"{k}  {j['ad']}  {j['year']}", fill=(255, 230, 0), font=FONT)
        if l: d.text((x + 3, y + 14), ' | '.join(l[c] for c in F[2:14]), fill=(255, 255, 255), font=FONT)
    f = f"{X}/{O.get('OUT', 'pairs')}-{i // per + 1:02d}.jpg"; S.save(f, quality=86); out.append(f); json.dump([v['box'] for v in V if v['k'] in K[i:i + per]], open(f[:-4] + '.json', 'w'))
shutil.rmtree(tmp); print('\n'.join(out))
