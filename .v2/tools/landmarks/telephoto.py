"""Like compare.py, for photos taken with a long lens: our picture is cut to its middle.
  slot web .venv/bin/python .v2/tools/landmarks/telephoto.py OUT.jpg [--h 700] "photo.jpg=x,z,up,tx,tz,tup,share"      share 0.3 keeps the middle third"""
import sys, subprocess, shlex, os, math
from PIL import Image
a = sys.argv[1:]; out = a.pop(0); H = 700; opts = []; P = []
while a:
    k = a.pop(0)
    if k == '--h': H = int(a.pop(0))
    elif k == '--opts': opts = shlex.split(a.pop(0))
    else:
        p, v = k.split('=', 1); q = [float(e) for e in v.split(',')]; x, z, u, X, Z, U, c = q; d = math.hypot(X - x, Z - z); P.append((p, f'free:{x},{z},{u},{math.atan2(-(X - x), -(Z - z)):.4f},{math.atan2(U - u, d):.4f}', c))
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..')); W0, H0 = 1500, 2000; tmp = out + '.png'
r = subprocess.run(['node', f'{R}/tests/tools/shot.cjs', tmp, '--cols', str(len(P)), '--size', f'{W0}x{H0}', *opts, *[v for _, v, _ in P]], capture_output=True, text=True); print(r.stdout.strip()[-300:], r.stderr.strip()[-300:])
Image.MAX_IMAGE_PIXELS = None; T = Image.open(tmp).convert('RGB'); cells = []
for i, (p, _, c) in enumerate(P):
    o = T.crop((i * W0, 0, (i + 1) * W0, H0)); w, h = W0 * c, H0 * c; o = o.crop((int(W0 / 2 - w / 2), int(H0 / 2 - h / 2), int(W0 / 2 + w / 2), int(H0 / 2 + h / 2))); o = o.resize((round(o.size[0] * H / o.size[1]), H), Image.LANCZOS)
    if p != '-':
        f, _, q = p.partition('@'); im = Image.open(f).convert('RGB'); w, h = im.size
        if q: x0, y0, x1, y1 = [float(e) for e in q.split(',')]; im = im.crop((int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)))
        cells.append(im.resize((round(im.size[0] * H / im.size[1]), H), Image.LANCZOS))
    cells.append(o)
S = Image.new('RGB', (sum(c.size[0] + 6 for c in cells), H), 'white'); x = 0
for c in cells: S.paste(c, (x, 0)); x += c.size[0] + 6
S.save(out, quality=88); os.remove(tmp); print(out, S.size)
