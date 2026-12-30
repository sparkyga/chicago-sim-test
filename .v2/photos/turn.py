"""How far the turn of an ordinary picture is off. A house wall made flat with the right turn has its lintels, sills and cornices level and its corners upright; the ways of streets are known from the map. Nothing here needs the place of the camera."""
from base import *
from scipy.ndimage import gaussian_filter
def around_z(d): c, s = math.cos(d), math.sin(d); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1.0]])
def about(v, d): k = np.array(v, float); K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); return np.eye(3) + math.sin(d) * K + (1 - math.cos(d)) * K @ K
def edges(a):
    """Points of the picture where something has an edge: place, direction of the edge, strength. On a picture 900 wide."""
    from PIL import Image
    im = Image.fromarray(a); k = 900 / max(im.size); g = gaussian_filter(np.asarray(im.convert('L').resize((round(im.width * k), round(im.height * k)), 3), np.float32), 1.2); gy, gx = np.gradient(g)
    # directions taken over a small neighborhood: a straight edge has one, twigs have many
    Jx, Jy, Jq = (gaussian_filter(v, 3.0) for v in (gx * gx, gy * gy, gx * gy)); sum_ = Jx + Jy; one = np.hypot(Jx - Jy, 2 * Jq) / (sum_ + 1e-3); m = np.hypot(gx, gy); y, x = np.nonzero((one > 0.8) & (m > np.percentile(m, 70))); t = 0.5 * np.arctan2(2 * Jq[y, x], (Jx - Jy)[y, x]); return x - g.shape[1] / 2, y - g.shape[0] / 2, -np.sin(t), np.cos(t), np.minimum(m[y, x], 30), g.shape[1], g.shape[0]
def ray(p, x, y, wide, high):
    """Directions in the camera (right, down, ahead) of points of the picture: `lay` the other way round."""
    k = (list(p[6]) + [0, 0, 0])[:3]; f = k[0] * max(wide, high); u, v = x / f, y / f; r = np.hypot(u, v) + 1e-9; q = r.copy()
    if p[7] == 'fisheye':
        for _ in range(6): q = r / (1 + k[1] * q * q + k[2] * q ** 4)
        z = np.cos(np.minimum(q, 1.5)); s = np.sin(np.minimum(q, 1.5)) / r
    else:
        for _ in range(6): q = r / (1 + k[1] * q * q + k[2] * q ** 4)
        z = np.ones_like(r); s = q / r
    d = np.stack([u * s, v * s, z], -1); return d / np.linalg.norm(d, axis=-1, keepdims=True)
def turn(a, p, along):
    """The turn of the camera, mended. `along`: the way the wall runs (east, north). Returns the rotation, world to camera, by how many degrees it was off, and how sure that is."""
    x, y, tx, ty, w, W, Hh = edges(a); R0 = upright(p)
    if len(x) > 14000: i = np.random.default_rng(1).choice(len(x), 14000, replace=False); x, y, tx, ty, w = (v[i] for v in (x, y, tx, ty, w))
    d0, d1 = ray(p, x - 4 * tx, y - 4 * ty, W, Hh), ray(p, x + 4 * tx, y + 4 * ty, W, Hh); N = np.cross(d0, d1); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12  # each edge spans a plane with the camera; a line in the world along v has v in that plane
    A, B, U = np.array([along[0], along[1], 0.0]), np.array([-along[1], along[0], 0.0]), np.array([0, 0, 1.0]); s = math.radians(1.0)
    N_, w_ = N, w; N, w = N_[::3], w_[::3]
    def fit(R, s): V = np.stack([R @ v for v in (A, B, U)]); e = np.exp(-(np.arcsin(np.clip(N @ V.T, -1, 1)) / s) ** 2); return (w * e[:, 0]).sum() * 1.0 + (w * e[:, 1]).sum() * 0.8 + (w * e[:, 2]).sum() * 0.8
    ax = R0.T @ np.array([0, 0, 1.0]); ax[2] = 0; ax /= np.linalg.norm(ax); side = np.array([ax[1], -ax[0], 0.0]); best = (-1, None); base = fit(R0, s); seen = []
    for yaw in np.radians(np.arange(-14, 14.1, 1.0)):
        for tilt in np.radians((-6, -4, -2, 0, 2, 4, 6)):
            for roll in np.radians((-4, -2, 0, 2, 4)):
                v = fit(R0 @ around_z(yaw) @ about(side, tilt) @ about(ax, roll), s * 1.6); seen.append((v, yaw, tilt, roll))
    seen.sort(reverse=True); v, *q = seen[0]; rival = next((t[0] for t in seen if abs(t[1] - q[0]) > math.radians(4)), 0)
    N, w = N_, w_
    for step in (0.5, 0.25, 0.1):
        got = fit(R0 @ around_z(q[0]) @ about(side, q[1]) @ about(ax, q[2]), s); more = True
        while more:
            more = False
            for i in range(3):
                for o in (-1, 1):
                    c = list(q); c[i] += o * math.radians(step); g = fit(R0 @ around_z(c[0]) @ about(side, c[1]) @ about(ax, c[2]), s)
                    if g > got: q, got, more = c, g, True
    return R0 @ around_z(q[0]) @ about(side, q[1]) @ about(ax, q[2]), [round(math.degrees(v), 1) for v in q], round(v / max(rival, 1e-6), 3)
