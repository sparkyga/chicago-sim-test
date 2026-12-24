"""Buildings by height over water level, for laying out ways between towers. Darker is higher; below LOW they are pale. A line of x,z points is drawn with its clearance.
  .venv/bin/python .v2/tools/plane/heights.py out.png x0 z0 x1 z1 px-per-metre low [x,z x,z ...]"""
import pickle, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
R = Path(__file__).resolve().parents[3]
x0, z0, x1, z1, s, low = [float(v) for v in sys.argv[2:8]]
way = [tuple(float(q) for q in a.split(',')) for a in sys.argv[8:]]
B = pickle.load(open(R / 'data/work/buildings2.pkl', 'rb'))
im = Image.new('RGB', (int((x1 - x0) * s), int((z1 - z0) * s)), 'white'); d = ImageDraw.Draw(im); f = ImageFont.load_default(11)
hit = []
for b in B:
    a = b['poly'].bounds
    if a[2] < x0 or a[0] > x1 or -a[1] < z0 or -a[3] > z1: continue
    for g, h in [(g, b['base'] + p[2]) for p in b['parts'] or [([b['poly']], None, b['h'])] for g in p[0]]:
        c = (236, 232, 226) if h < low else (int(230 - min(200, (h - low) * 2.2)), int(150 - min(130, (h - low) * 1.6)), 70)
        d.polygon([((p[0] - x0) * s, (-p[1] - z0) * s) for p in g.exterior.coords], fill=c)
        if h >= low: hit.append((g, h)); d.text(((g.centroid.x - x0) * s - 8, (-g.centroid.y - z0) * s - 5), f'{h:.0f}', fill='white', font=f)
for g in range(int(np.ceil(x0 / 100)) * 100, int(x1), 100): d.line([((g - x0) * s, 0), ((g - x0) * s, im.height)], fill=(170, 190, 220)); d.text(((g - x0) * s + 2, 1), str(g), fill='blue', font=f)
for g in range(int(np.ceil(z0 / 100)) * 100, int(z1), 100): d.line([(0, (g - z0) * s), (im.width, (g - z0) * s)], fill=(170, 190, 220)); d.text((2, (g - z0) * s + 1), str(g), fill='blue', font=f)
if way:
    from shapely.geometry import Point
    d.line([((a - x0) * s, (b - z0) * s) for a, b in way], fill='green', width=2)
    for a, b in way: r = min([g.distance(Point(a, -b)) for g, h in hit] or [999]); d.ellipse([((a - r - x0) * s, (b - r - z0) * s), ((a + r - x0) * s, (b + r - z0) * s)], outline='green'); print(f'{a:.0f},{b:.0f}: {r:.0f} m clear')
im.save(sys.argv[1]); print(sys.argv[1], im.size)
