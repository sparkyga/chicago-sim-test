"""flat: the front of a building laid flat out of the wide pictures of drive 6191465 (seen square on, metres to scale). Used by rows.py; `python flat.py out.jpg X,Z …` for single ones.
The camera looks ahead and 22 degrees up, 118 degrees wide; a front shows best 30 to 57 degrees off the middle. LAG: how far the position runs ahead of the picture, in metres (7 to 8, counted off at 3827 N Clark by its number and at the alley beside 915 W Addison)."""
import sys, os, math, json, re, numpy as np
from PIL import Image
S, FOV, PITCH = '6191465', math.radians(118), math.radians(float(os.environ.get('CAM', 22))); LAG = float(os.environ.get('LAG', 7.5))
_c = {}
def drive(m):
    """The cameras with the direction of travel: the line through the positions near by, pointed the way the compass says. The list is not in the order of time."""
    if 'd' not in _c:
        P = np.array([p[:3] for p in m['FLAT'][S]['p']], float); out = []
        for k, p in enumerate(P):
            q = P[(np.hypot(P[:, 0] - p[0], P[:, 1] - p[1]) < 16)][:, :2]; ok = len(q) > 3; h = math.radians(p[2])
            if ok:
                e, v = np.linalg.eigh(np.cov((q - q.mean(0)).T)); d = v[:, 1]; g = math.atan2(d[0], -d[1]); ok = e[0] < 0.06 * e[1]
                if math.cos(g - h) < 0: g += math.pi
                # One compass in five points backward. Where hardly any neighbor agrees, the car went the other way.
                u = P[:, :2] - p[:2]; n = P[(np.hypot(*u.T) < 32) & (np.abs(u @ [math.cos(g), math.sin(g)]) < 1.6)]; same = np.mean(np.cos(np.radians(n[:, 2]) - g) > 0.7); other = np.mean(np.cos(np.radians(n[:, 2]) - g) < -0.7)
                if same < 0.36 * (same + other): g += math.pi; h += math.pi
                ok = ok and math.cos(g - h) > math.cos(math.radians(14)); h = g
            out.append((p[0] - math.sin(h) * LAG, p[1] + math.cos(h) * LAG, h, m['FLAT'][S]['p'][k][3], bool(ok)))
        _c['d'] = out
    return _c['d']
def lines(m):
    """All cameras with the heading of travel, of every drive."""
    if 'l' not in _c:
        import shapely; L = [(x, z, h) for x, z, h, u, ok in drive(m) if ok]
        for k, v in m['FLAT'].items():
            if k == S: continue
            for a, b in zip(v['p'][:-1], v['p'][1:]):
                if 2 < math.hypot(b[0] - a[0], b[1] - a[1]) < 60: L.append((a[0], a[1], math.atan2(b[0] - a[0], -(b[1] - a[1]))))
        _c['l'] = L; _c['t'] = shapely.STRtree([shapely.Point(p[0], -p[1]) for p in L])
    return _c['l'], _c['t']
def walls(m, o):
    """The fronts: for every street that was driven past it the longest edge that looks at it, as (ax, az, bx, bz, nx, nz), the longest first."""
    import shapely
    b = m['front'](o['x'], o['z']); P = b['poly'].simplify(0.8); cs = list(shapely.geometry.polygon.orient(P).exterior.coords); L, T = lines(m); out = []
    for (ax, ay), (bx, by) in zip(cs[:-1], cs[1:]):
        dx, dy = bx - ax, by - ay; l = math.hypot(dx, dy)
        if l < 2.5: continue
        nx, ny = dy / l, -dx / l; mx, my = (ax + bx) / 2, (ay + by) / 2; near = 99
        for q in T.query(shapely.Point(mx, my), predicate='dwithin', distance=34):
            x, z, h = L[int(q)]; vx, vy = x - mx, -z - my; d = nx * vx + ny * vy
            if 4 < d < 30 and abs(nx * math.sin(h) + ny * math.cos(h)) < 0.3: near = min(near, d)
        if near == 99: continue
        out.append((l - 0.8 * near, ax, -ay, bx, -by, nx, -ny))
    out.sort(reverse=True); keep = []
    for w in out:
        if all(w[5] * k[5] + w[6] * k[6] < 0.6 for k in keep): keep.append(w)
    # A wall that stands far behind the frontmost one is a yard, not a front.
    return [w[1:] for w in keep[:2]]
def wall(m, o): w = walls(m, o); return w[min(o.get('w', 0), len(w) - 1)] if w else None
def flat(m, o, n=2, pad=3.0, ppm=42, up=None, only=False):
    w = wall(m, o)
    if not w: return []
    ax, az, bx, bz, nx, nz = w; ux, uz = nz, -nx  # to the right, seen from the street
    if (bx - ax) * ux + (bz - az) * uz < 0: ax, az, bx, bz = bx, bz, ax, az
    L = math.hypot(bx - ax, bz - az)
    # The whole building along the wall, not only its longest edge.
    P = m['front'](o['x'], o['z'])['poly']; t = [(x - ax) * ux + (-y - az) * uz for x, y in P.exterior.coords]; t0, t1 = min(t), max(t)
    if t1 - t0 > 34: t0, t1 = max(t0, (t0 + t1) / 2 - 17), min(t1, (t0 + t1) / 2 + 17)
    H = min(up or o['h'] + 2.5, 24); mid = (t0 + t1) / 2; cand = []
    for i, (px, pz, h, u, ok) in enumerate(drive(m)):
        d = (px - ax) * nx + (pz - az) * nz
        if not ok or not 4 < d < 32: continue
        s = mid - ((px - ax) * ux + (pz - az) * uz); fx, fz = math.sin(h), -math.cos(h); along = fx * ux + fz * uz
        if abs(along) < 0.8 or s * along <= 0: continue
        off = math.degrees(math.atan2(abs(s), d)); off = 90 - off  # from the direction of travel
        far = math.degrees(math.atan2(d, abs(s) - (t1 - t0) / 2)) if abs(s) > (t1 - t0) / 2 else 90
        if off > 58 or off < 14: continue
        cand.append((abs(off - 43) + max(0, far - 57) * 1.5 + d * 0.4, i, px, pz, h, u, d))
    cand.sort(); pick = []
    for c in cand:
        e = (ax + ux * mid, az + uz * mid); sight = __import__('shapely').LineString([(c[2], -c[3]), (e[0] + nx * 0.5, -(e[1] + nz * 0.5))])
        if len(m['T'].query(sight, predicate='intersects')): continue
        if all(math.hypot(c[2] - k[2], c[3] - k[3]) > 2.5 for k in pick): pick.append(c)
        if len(pick) == n: break
    if only: return [c[5] for c in pick]
    out = []; X, Y = np.meshgrid(np.arange(t0 - pad, t1 + pad, 1 / ppm), np.arange(H, -1.2, -1 / ppm))
    for c in pick:
        _, i, px, pz, h, u, d = c; import base64
        try: im = np.asarray(Image.open(m['fetch']('https://cdn.kartaview.org/pr:sharp/' + base64.urlsafe_b64encode(('https://' + u).encode()).decode().rstrip('='), 'k_' + re.sub(r'\W', '_', u)[-60:] + '.jpg')).convert('RGB'))
        except Exception as e: print('not read', u, str(e)[:50]); continue
        wx, wz = ax + ux * X - px, az + uz * X - pz; wy = Y - 2.0  # the eye: 2 m over the walk
        fx, fz = math.sin(h), -math.cos(h); rx, rz = -fz, fx; F = wx * fx + wz * fz; Rr = wx * rx + wz * rz
        F2 = F * math.cos(PITCH) + wy * math.sin(PITCH); U2 = -F * math.sin(PITCH) + wy * math.cos(PITCH); r = np.hypot(Rr, U2); th = np.arctan2(r, F2); f = im.shape[1] / 2 / (FOV / 2)
        cx = im.shape[1] / 2 + f * th * Rr / r; cy = im.shape[0] / 2 - f * th * U2 / r; ok = (cx >= 0) & (cx < im.shape[1] - 1) & (cy >= 0) & (cy < im.shape[0] - 1)
        g = np.zeros((*X.shape, 3), 'uint8'); g[ok] = im[cy[ok].astype(int), cx[ok].astype(int)]
        out.append((Image.fromarray(g), d, i, (t0, t1, pad, ppm)))
    return out
