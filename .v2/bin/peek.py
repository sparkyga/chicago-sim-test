#!/usr/bin/env python3
"""peek: any view out of a 360-degree picture, for corners and backs that pairs.py does not know.   .venv/bin/python .v2/bin/peek.py out.jpg cx,cz,tx,tz,width,height […]
Takes the 360-degree picture nearest to cx,cz (out of the squares `photo` has already asked for) and looks toward tx,tz; prints where the camera really is, so that `look` can stand there."""
import glob, json, math, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path[:0] = ['.v2/bin', 'pipeline']
import straight as st; from PIL import Image, ImageDraw
P = [p for f in glob.glob(st.R + '/m_*.json') for p in json.load(open(f)) if p[5]]; ims = []
for a in sys.argv[2:]:
    x, z, tx, tz, w, h = map(float, a.split(','))
    for p in sorted(P, key=lambda p: math.hypot(p[0] - x, p[1] - z))[:4]:
        m = st.meta(p[3]); im = st.view(p[3], (tx, tz), w, h, (620, 420))
        if im: ImageDraw.Draw(im).text((4, 4), f'{a} {p[4][:7]} from {p[0]:.0f},{p[1]:.0f}', fill=(255, 0, 0)); ims.append(im); print(a, 'camera', round(p[0], 1), round(p[1], 1), p[4]); break
O = Image.new('RGB', (1244, 424 * ((len(ims) + 1) // 2)))
for i, im in enumerate(ims): O.paste(im, ((i % 2) * 624, (i // 2) * 424))
O.save(sys.argv[1], quality=86)
