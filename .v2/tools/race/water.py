"""A picture of the map with a grid in metres, for laying out courses. Docks are dark, the edge of play is red.
  .venv/bin/python .v2/tools/race/water.py out.png x0 z0 x1 z1 pixels-per-metre      such as: water.py a.png 1950 400 2950 1500 1"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from chi import M, classes, color
x0, z0, x1, z1, s = [float(v) for v in sys.argv[2:7]]
r = M['overview']['res']
u0, v0, u1, v1 = [int(v) for v in ((x0 - M['x0']) / r, (z0 - M['z0']) / r, (x1 - M['x0']) / r, (z1 - M['z0']) / r)]
im = Image.fromarray(color(classes()[v0:v1, u0:u1])).resize((int((x1 - x0) * s), int((z1 - z0) * s)), Image.NEAREST if s > .5 else Image.LANCZOS)
d, X, Z, f = ImageDraw.Draw(im), lambda x: (x - x0) * s, lambda z: (z - z0) * s, ImageFont.load_default(12)
g = 100 if s > .6 else 200 if s > .25 else 500
for x in range(int(np.ceil(x0 / g)) * g, int(x1), g):
    d.line([(X(x), 0), (X(x), im.height)], fill=(160, 160, 160)); d.text((X(x) + 2, 1), str(x), fill=(0, 0, 0), font=f)
for z in range(int(np.ceil(z0 / g)) * g, int(z1), g):
    d.line([(0, Z(z)), (im.width, Z(z))], fill=(160, 160, 160)); d.text((2, Z(z) + 1), str(z), fill=(0, 0, 0), font=f)
P = [(X(a), Z(b)) for a, b in M['play']]
d.line(P + [P[0]], fill=(228, 0, 43), width=2)
im.save(sys.argv[1])
print(sys.argv[1], im.size)
