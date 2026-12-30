#!/usr/bin/env python3
"""measure: metres on a wall out of a photo of beside.py.   .v2/bin/measure.py sheet.frames.json N ax,az,bx,bz px,py [px,py …]
N is the number of the building on the sheet (from 1), a and b are the ends of the wall in world metres as for k.wall (b lies to the reader's right), px,py pixels from the photo's own left upper corner.
Prints for each: metres from the middle of the wall as z of the place (left is +), height over the street (camera 2.5 m up, H=… to change it)."""
import json, math, os, sys
F = json.load(open(sys.argv[1]))[int(sys.argv[2]) - 1]; x, z, dx, dz, hw, top, low, pid, W, H = F; ax, az, bx, bz = map(float, sys.argv[3].split(',')); h = float(os.environ.get('H', 2.5))
rx, rz = -dz, dx; L = math.hypot(bx - ax, bz - az); ux, uz = (bx - ax) / L, (bz - az) / L; mx, mz = (ax + bx) / 2, (az + bz) / 2
for a in sys.argv[4:]:
    px, py = map(float, a.split(',')); s = (px / W * 2 - 1) * hw; v = top - (top - low) * py / H; wx, wz = dx + rx * s, dz + rz * s
    d = wx * uz - wz * ux; t = ((mx - x) * uz - (mz - z) * ux) / d; e = (x + wx * t - mx) * ux + (z + wz * t - mz) * uz; print(f'{a}: z {-e:.2f}  y {h + v * t:.2f}  (wall half {L / 2:.2f}, {t:.1f} m off)')
