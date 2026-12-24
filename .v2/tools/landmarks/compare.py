"""Photo and ours side by side, from the same spot. First: . .v2/setup; game-up. Photos stay outside the repository.
  slot web .venv/bin/python .v2/tools/landmarks/compare.py OUT.jpg [--h 420] [--cols 2] [--size 900x600] [--opts "--time night --season winter --wait 3"] photo.jpg[@x0,y0,x1,y1]=view ...
A view is at:x,z,up,tx,tz,tup (from a point `up` metres above its ground towards another) or any view of tests/tools/shot.cjs. `-` instead of a photo shows ours alone.
The crop of a photo is in shares from 0 to 1."""
import sys, subprocess, shlex, os
from PIL import Image, ImageDraw
a = sys.argv[1:]; out = a.pop(0); H = 420; opts = []; pairs = []; cols = 1; size = (840, 560)
while a:
    k = a.pop(0)
    if k == '--h': H = int(a.pop(0))
    elif k == '--opts': opts = shlex.split(a.pop(0))
    elif k == '--cols': cols = int(a.pop(0))
    elif k == '--size': size = tuple(int(q) for q in a.pop(0).split('x'))
    else:
        p, v = k.split('=', 1)
        if v.startswith('at:'):  # at:x,z,up,tx,tz,tup   from a point above its ground towards another
            import math
            x, z, u, X, Z, U = [float(q) for q in v[3:].split(',')]; d = math.hypot(X - x, Z - z)
            v = f'free:{x},{z},{u},{math.atan2(-(X - x), -(Z - z)):.4f},{math.atan2(U - u, d):.4f}'
        pairs.append((p, v))
tmp = out + '.png'; R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
r = subprocess.run(['node', f'{R}/tests/tools/shot.cjs', tmp, '--cols', '4', '--size', f'{size[0]}x{size[1]}', *opts, *[v for _, v in pairs]], capture_output=True, text=True); print(r.stdout.strip()[-700:], r.stderr.strip()[-500:])
T = Image.open(tmp).convert('RGB'); C = min(4, len(pairs)); cells = []
for i, (p, v) in enumerate(pairs):
    o = T.crop(((i % C) * size[0], (i // C) * size[1], (i % C + 1) * size[0], (i // C + 1) * size[1])); o = o.resize((round(size[0] * H / size[1]), H), Image.LANCZOS)
    if p == '-': cells.append(o); continue
    f, _, q = p.partition('@'); im = Image.open(f).convert('RGB'); w, h = im.size
    if q: x0, y0, x1, y1 = [float(e) for e in q.split(',')]; im = im.crop((int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)))
    im = im.resize((max(1, round(im.size[0] * H / im.size[1])), H), Image.LANCZOS)
    c = Image.new('RGB', (im.size[0] + o.size[0] + 4, H), 'white'); c.paste(im, (0, 0)); c.paste(o, (im.size[0] + 4, 0)); cells.append(c)
rows = [cells[i:i + cols] for i in range(0, len(cells), cols)]; W = max(sum(c.size[0] + 8 for c in r) for r in rows)
S = Image.new('RGB', (W, len(rows) * (H + 8)), 'white')
for j, r in enumerate(rows):
    x = 0
    for c in r: S.paste(c, (x, j * (H + 8))); x += c.size[0] + 8
S.save(out, quality=88); os.remove(tmp); print(out, S.size)
