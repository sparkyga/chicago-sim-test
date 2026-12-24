import sys, json
sys.path.insert(0, 'pipeline')
import numpy as np
from common import LAKE_Z, WORK, Grid
ras = WORK / 'ras'
g = json.loads((ras / 'grid.json').read_text()); print(g)
om = np.load(ras / 'omax.npy', mmap_mode='r'); gs = np.load(ras / 'gsum.npy', mmap_mode='r'); gc = np.load(ras / 'gcnt.npy', mmap_mode='r')
x0, y1, res = np.load(WORK / 'dem_meta.npy'); dem = Grid(np.load(WORK / 'dem.npy', mmap_mode='r'), x0, y1, res)
def prof(name, ax, az, bx, bz, half=0.6):
    L = np.hypot(bx - ax, bz - az); ux, uz = (bx - ax) / L, (bz - az) / L; out = []
    for t in np.arange(-6, min(L, 60), 2.0):
        v = []; w = []
        for s in np.arange(-half, half + .01, 0.5):
            for d in (0, .5, 1, 1.5):
                x = ax + ux * (t + d) - uz * s; z = az + uz * (t + d) + ux * s
                c = int((x - g['x0']) / g['res']); r = int((g['y1'] + z) / g['res'])
                a = om[r, c]
                if -1e8 < a < 700: v.append(a - LAKE_Z)
                if gc[r, c] > 0: w.append(gs[r, c] / gc[r, c] - LAKE_Z)
        out.append(f"{t:.0f}: top {np.median(v) if v else float('nan'):.2f} ({len(v)}) ground {np.median(w) if w else float('nan'):.2f} ({len(w)}) dem {float(dem.bilinear(ax + ux * t, -(az + uz * t))):.2f}")
    print(name); print('   ' + '\n   '.join(out))
prof('Belmont dock 8', 1114, -2647.4, 976.2, -2595.8)
prof('Belmont dock 1', 942.9, -2902.7, 871.4, -2881.4)
prof('Diversey dock 3', 1240.5, -1323.1, 1396.5, -1328.8)
