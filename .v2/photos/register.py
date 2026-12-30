"""Where a picture was really taken: the line of roofs against the sky in the 360-degree picture is laid over the one the survey gives. Positions of rides are up to 5 m off, half a lot or more."""
from base import *
from scipy.ndimage import uniform_filter1d
AZ = 720
def cloud():
    """Points on every roof of the city, a metre apart: x, y, height above the lake."""
    f = f'{D}/roofs.npy'
    if os.path.exists(f): return np.load(f)
    osm, H, T = city(); out = []
    for b in H:
        g = b['poly']; x0, y0, x1, y1 = g.bounds; X, Y = np.meshgrid(np.arange(x0 + 0.3, x1, 1.1), np.arange(y0 + 0.3, y1, 1.1)); X, Y = X.ravel(), Y.ravel(); B = np.array(g.exterior.segmentize(1.0).coords); c = g.centroid
        B = B + (np.array([c.x, c.y]) - B) * 0.02; X, Y = np.r_[X, B[:, 0]], np.r_[Y, B[:, 1]]; k = shapely.contains_xy(g, X, Y); X, Y = X[k], Y[k]; f_ = b['roof']
        if f_:
            u = (X - c.x) * math.cos(b['th']) + (Y - c.y) * math.sin(b['th']); v = -(X - c.x) * math.sin(b['th']) + (Y - c.y) * math.cos(b['th']); d = v if f_['axis'] == 0 else u; Z = f_['top'] - f_['slope'] * abs(d - f_['off'])
        else:
            Z = np.full(len(X), b['gmed'] + 2.0)
            for gs, lo, hi in b['parts']:
                for q in gs: Z = np.maximum(Z, np.where(shapely.contains_xy(q.buffer(0.05), X, Y), hi, 0))
        out.append(np.stack([X, Y, Z], 1).astype(np.float32))
    a = np.concatenate(out); np.save(f, a); return a
_c = None
def around(x, y, r=62):
    global _c
    if _c is None: a = cloud(); a = a[np.argsort(a[:, 0], kind='stable')]; _c = a
    i, j = np.searchsorted(_c[:, 0], [x - r, x + r]); q = _c[i:j]; return q[np.abs(q[:, 1] - y) < r]
def skyness(a, p):
    """How much each direction looks like sky, by azimuth (720) and height over the horizon (0 to 80 degrees in half degrees)."""
    az = (np.arange(AZ) + 0.5) / AZ * 2 * math.pi; el = np.radians(np.arange(0, 80, 0.5) + 0.25); A, E = np.meshgrid(az, el); vx, vy, vz = np.sin(A) * np.cos(E), np.cos(A) * np.cos(E), np.sin(E)
    if not p[4]:
        h, w = a.shape[:2]; x, y, bad = lay(p, vx, vy, vz, w, h); x, y = (x + w / 2).astype(int), (y + h / 2).astype(int); bad |= (x < 0) | (y < 0) | (x >= w) | (y >= h); return sky(a[np.where(bad, 0, y), np.where(bad, 0, x)], ~bad)
    R = rot(p[5]); X, Y, Z = (R[k, 0] * vx + R[k, 1] * vy + R[k, 2] * vz for k in range(3)); h, w = a.shape[:2]; x = ((0.5 + np.arctan2(X, Z) / (2 * math.pi)) * w).astype(int) % w; y = np.clip((0.5 + np.arctan2(Y, np.hypot(X, Z)) / math.pi) * h, 0, h - 1).astype(int)
    return sky(a[y, x], np.ones(x.shape, bool))
def sky(c, see):
    c = c.astype(np.float32); r, g, b = c[..., 0], c[..., 1], c[..., 2]; low = b[60:][see[60:]]; hi = np.percentile(low if len(low) else b, 85); lum = b / max(hi, 60)
    s = np.clip((lum - 0.55) / 0.35, 0, 1) * np.clip((b - r + 14) / 14, 0, 1) * np.clip((b - g + 12) / 12, 0, 1); return s * see, see
GRID = np.arange(-7, 7.1, 1.0)
def place(a, p, ground):
    """How well the two lines of roofs fit when the picture is moved by so many metres east and north: a grid of 15 by 15."""
    S, see = skyness(a, p); C, N = (np.vstack([np.zeros((1, AZ)), np.cumsum(v, 0)]) for v in (S, see)); few = 150 if p[4] else 45; q = around(p[0], p[1])
    if len(q) < 400: return None
    keep = np.zeros(len(q), bool); eye = ground + 2.5  # only roofs that ever stand against the sky count: that leaves a quarter of the points
    for dx in (-7, -3.5, 0, 3.5, 7):
        for dy in (-7, -3.5, 0, 3.5, 7):
            x, y = q[:, 0] - p[0] - dx, q[:, 1] - p[1] - dy; d = np.maximum(np.hypot(x, y), 0.1); az = ((np.arctan2(x, y) / (2 * math.pi) % 1) * 240).astype(int) % 240; el = np.degrees(np.arctan2(q[:, 2] - eye, d)); el[d < 4] = 0; top = np.zeros(240); np.maximum.at(top, az, el); keep |= (el > top[az] - 1.5) & (d > 3)
    q = q[keep]; band = 14; n = np.arange(AZ); out = np.zeros((len(GRID), len(GRID)), np.float32)
    for i_, dx in enumerate(GRID):
        for j_, dy in enumerate(GRID):
            x, y = q[:, 0] - p[0] - dx, q[:, 1] - p[1] - dy; d = np.hypot(x, y); k = d > 4; az = ((np.arctan2(x[k], y[k]) / (2 * math.pi) % 1) * AZ).astype(int) % AZ; el = np.degrees(np.arctan2(q[k, 2] - eye, d[k])); top = np.zeros(AZ); np.maximum.at(top, az, el); top = np.maximum(top, np.maximum(np.roll(top, 1), np.roll(top, -1)))
            i = np.clip((top * 2).astype(int), 0, 158); u = np.minimum(i + band, 160); l = np.maximum(i - band, 0); up = (C[u, n] - C[i, n]) / np.maximum(1, N[u, n] - N[i, n]); dn = (C[i, n] - C[l, n]) / np.maximum(1, N[i, n] - N[l, n]); k = (top > 4) & (N[u, n] - N[i, n] > 0.6 * (u - i)) & (N[i, n] - N[l, n] > 0.6 * (i - l)); out[i_, j_] = float((up - dn)[k].mean()) if k.sum() > few else 0
    return out
DIST = np.hypot(*np.meshgrid(GRID, GRID, indexing='ij'))
def settle(L):
    """One ride: [(picture, grid)]. Pictures close to each other are off by the same, so their grids are added up. Gives the shift of each, and how much better it is than any other place."""
    out = {}
    for p, _ in L:
        N = [(math.exp(-((p[0] - o[0]) ** 2 + (p[1] - o[1]) ** 2) / (2 * 22 ** 2)), g) for o, g in L if math.dist(p[:2], o[:2]) < 60]; w = sum(n[0] for n in N); G = sum(n[0] * n[1] for n in N) / w - 0.0035 * DIST - 0.0006 * np.maximum(0, DIST - 4) ** 2
        i, j = np.unravel_index(G.argmax(), G.shape); fine = lambda a, k: 0 if k in (0, len(GRID) - 1) else float(np.clip((a[k - 1] - a[k + 1]) / (2 * (a[k - 1] - 2 * a[k] + a[k + 1]) - 1e-9), -0.5, 0.5))
        x, y = GRID[i] + fine(G[:, j], i), GRID[j] + fine(G[i], j); far = np.hypot(GRID[:, None] - x, GRID[None] - y) > 3.5; out[p[2]] = (round(float(x), 2), round(float(y), 2), round(float(G.max() - G[far].max()), 3), len(N))
    return out
