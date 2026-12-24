"""Draws a mask from mask.mjs, green where one can drive, with a grid and points:   .venv/bin/python .v2/tools/race/mask.py in.json out.png scale [x,z ...]"""
import base64, json, sys
import numpy as np
from PIL import Image, ImageDraw
j = json.load(open(sys.argv[1])); s = float(sys.argv[3]); d = j['d']
m = np.frombuffer(base64.b64decode(j['m']), np.uint8).reshape(j['h'], j['w'])
lut = np.array([(230, 230, 230), (110, 190, 220), (250, 220, 130), (200, 60, 60), (90, 60, 40)], np.uint8)
im = Image.fromarray(lut[m]).resize((int(j['w'] * d * s), int(j['h'] * d * s)), Image.NEAREST); D = ImageDraw.Draw(im); g = 50 if s >= 1.5 else 100
for x in range(-(-int(j['x0']) // g) * g, int(j['x0'] + j['w'] * d), g):
    u = (x - j['x0']) * s; D.line([(u, 0), (u, im.height)], fill=(120, 120, 120)); D.text((u + 2, 1), str(x), fill=(0, 0, 0))
for z in range(-(-int(j['z0']) // g) * g, int(j['z0'] + j['h'] * d), g):
    v = (z - j['z0']) * s; D.line([(0, v), (im.width, v)], fill=(120, 120, 120)); D.text((2, v + 1), str(z), fill=(0, 0, 0))
P = [tuple((float(q) - o) * s for q, o in zip(a.split(','), (j['x0'], j['z0']))) for a in sys.argv[4:] if ',' in a]
for a in sys.argv[4:]:
    if a.endswith('.json'):
        D.line([((x - j['x0']) * s, (z - j['z0']) * s) for x, z in json.load(open(a))], fill=(120, 0, 200), width=2)
    if a.endswith('.gates'):
        for x1, z1, x2, z2, m in json.load(open(a)):
            D.line([(x1 - j['x0']) * s, (z1 - j['z0']) * s, (x2 - j['x0']) * s, (z2 - j['z0']) * s], fill=(255, 120, 0) if m in 'pairarch' else (0, 150, 60) if m == 'left' else (228, 0, 43), width=3)
if len(P) > 1: D.line(P, fill=(228, 0, 43), width=2)
for i, p in enumerate(P): D.ellipse([p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4], fill=(228, 0, 43)); D.text((p[0] + 5, p[1] - 5), str(i), fill=(0, 0, 0))
im.save(sys.argv[2])
