"""Draws air courses on the map: water, sand, grass, docks, buildings (darker is higher), gates with their numbers and heights, and a smooth line through them.
First: node .v2/tools/plane/run.mjs .v2/tools/plane/layout.mjs
  .venv/bin/python .v2/tools/plane/chart.py out.png x0 z0 x1 z1 px-per-metre [course ...]"""
import json, os, pickle, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
R = Path(__file__).resolve().parents[3]; sys.path.insert(0, str(R / '.v2/tools/race'))
from chi import M, classes, color
out, x0, z0, x1, z1, s = sys.argv[1], *[float(v) for v in sys.argv[2:7]]; ids = sys.argv[7:]
r = M['overview']['res']; C = color(classes()); H, W = C.shape[:2]
u = (np.arange(int((x1 - x0) * s)) / s + x0 - M['x0']) / r; v = (np.arange(int((z1 - z0) * s)) / s + z0 - M['z0']) / r
im = Image.fromarray(C[np.clip(v.astype(int), 0, H - 1)][:, np.clip(u.astype(int), 0, W - 1)]).convert('RGB')
d, X, Z, f, big = ImageDraw.Draw(im, 'RGBA'), lambda x: (x - x0) * s, lambda z: (z - z0) * s, ImageFont.load_default(11), ImageFont.load_default(15)
for b in pickle.load(open(R / 'data/work/buildings2.pkl', 'rb')):
    a = b['poly'].bounds
    if a[2] < x0 or a[0] > x1 or -a[1] < z0 or -a[3] > z1: continue
    for g, h in [(g, b['base'] + p[2]) for p in b['parts'] or [([b['poly']], None, b['h'])] for g in p[0]]:
        k = min(1, max(0, (h - 8) / 110)); d.polygon([(X(p[0]), Z(-p[1])) for p in g.exterior.coords], fill=(int(205 - 120 * k), int(190 - 140 * k), int(180 - 120 * k)))
        if h > 45 and s >= 0.5: d.text((X(g.centroid.x) - 8, Z(-g.centroid.y) - 5), f'{h:.0f}', fill='white', font=f)
g = 100 if s > .45 else 200 if s > .2 else 500
for x in range(int(np.ceil(x0 / g)) * g, int(x1), g): d.line([(X(x), 0), (X(x), im.height)], fill=(90, 100, 110, 70)); d.text((X(x) + 2, 1), str(x), fill=(0, 0, 0), font=f)
for z in range(int(np.ceil(z0 / g)) * g, int(z1), g): d.line([(0, Z(z)), (im.width, Z(z))], fill=(90, 100, 110, 70)); d.text((2, Z(z) + 1), str(z), fill=(0, 0, 0), font=f)
P = [(X(a), Z(b)) for a, b in M['play']]; d.line(P + [P[0]], fill=(228, 0, 43), width=2)
INK = [(200, 20, 40), (20, 70, 200), (150, 60, 170), (10, 120, 60), (200, 110, 0), (90, 40, 20), (0, 110, 130)]
for i, c in enumerate(json.load(open(Path(os.environ.get('OUT', '/tmp/v2out')) / 'air.json'))):
    if ids and c['id'] not in ids: continue
    k, G = INK[i % 7], c['gates']; m = [(q['x'] + q['rx'] * (q['a'] + q['b']) / 2 * (1 if abs(q['a'] + q['b']) < 1 else .25), q['z'] + q['rz'] * (q['a'] + q['b']) / 2 * (1 if abs(q['a'] + q['b']) < 1 else .25)) for q in G]
    p = [(c['start']['x'], c['start']['z'])] + m + ([m[0]] if c['laps'] > 1 else []); L = []
    t = [(-np.sin(c['start']['yaw']), -np.cos(c['start']['yaw']))] + [(q['nx'], q['nz']) for q in G] + ([(G[0]['nx'], G[0]['nz'])] if c['laps'] > 1 else [])
    for (a, b, ta, tb) in zip(p, p[1:], t, t[1:]):
        l = np.hypot(b[0] - a[0], b[1] - a[1])
        for w in np.linspace(0, 1, 14): h1, h2, h3, h4 = 2*w**3-3*w**2+1, w**3-2*w**2+w, -2*w**3+3*w**2, w**3-w**2; L.append((X(h1*a[0]+h2*l*ta[0]+h3*b[0]+h4*l*tb[0]), Z(h1*a[1]+h2*l*ta[1]+h3*b[1]+h4*l*tb[1])))
    d.line(L, fill=k + (230,), width=2)
    sx, sz = p[0]; d.regular_polygon((X(sx), Z(sz), 6), 4, fill=k); d.ellipse([X(c['at']['x']) - 4, Z(c['at']['z']) - 4, X(c['at']['x']) + 4, Z(c['at']['z']) + 4], outline=k, width=2)
    for n, q in enumerate(G):
        a, b = max(q['a'], -46), min(q['b'], 46); d.line([(X(q['x'] + q['rx'] * a), Z(q['z'] + q['rz'] * a)), (X(q['x'] + q['rx'] * b), Z(q['z'] + q['rz'] * b))], fill=k, width=4)
        d.text((X(q['x']) + 7, Z(q['z']) - 7), f"{n+1}" + ('' if q['lo'] < -1e8 else f" {q['lo']:.0f}-{q['hi']:.0f}"), fill=(0, 0, 0), font=big, stroke_width=2, stroke_fill=(255, 255, 255))
im.save(out); print(out, im.size)
