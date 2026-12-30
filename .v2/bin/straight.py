#!/usr/bin/env python3
"""straight: a straightened view out of a 360-degree picture of Mapillary, looking at a building, with the exact turn of the camera (computed_rotation) instead of the compass.

  .venv/bin/python .v2/bin/straight.py out.jpg X,Z [X,Z …]      N=2 (pictures a building)  W=900 H=800 (size)
In code: view(id, (x, z) of the building's middle toward the camera, width of the house in m, height in m) -> PIL image, or None if the picture has no exact turn (then `photo` cuts by the compass)."""
import json, math, os, sys, urllib.request, gzip, io
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); sys.path.insert(0, 'pipeline')
import numpy as np, pyproj; from PIL import Image, ImageDraw
R = os.environ.get('OUT', '/tmp/v2out') + '/photo'; os.makedirs(R, exist_ok=True); UA = {'User-Agent': 'Claude-User/1.0 (reads reference photos, one at a time)'}
P_ = pyproj.Transformer.from_crs('EPSG:4326', '+proj=tmerc +lat_0=41.92 +lon_0=-87.65 +k=1 +x_0=0 +y_0=0 +ellps=GRS80 +units=m +no_defs', always_xy=True)
def get(u, f, head=None):
    f = f'{R}/{f}'
    if not os.path.exists(f):
        d = urllib.request.urlopen(urllib.request.Request(u, headers={**UA, **(head or {})}), timeout=60).read(); open(f + '.p', 'wb').write(d); os.replace(f + '.p', f)
    return f
def meta(i): return json.load(open(get(f'https://graph.mapillary.com/{i}?fields=id,sequence,thumb_2048_url,thumb_original_url,computed_rotation,computed_geometry,geometry,computed_altitude,camera_type,camera_parameters,is_pano,width,height', f'r_{i}.json', {'Authorization': 'Bearer added-on-the-way'})))
def rot(v):  # axis and angle to a matrix, world (east, north, up) to camera (right, down, forward)
    a = float(np.linalg.norm(v)); k = np.array(v) / a if a else np.zeros(3); K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); return np.eye(3) + math.sin(a) * K + (1 - math.cos(a)) * K @ K
def view(i, at, wide=8, high=9, size=(900, 800)):
    m = meta(i)
    if not m.get('computed_rotation') or m.get('camera_type') not in ('spherical', 'equirectangular'): return None
    im = np.asarray(Image.open(get(m['thumb_2048_url'], f'i_{i}.jpg')).convert('RGB')); h, w = im.shape[:2]; g = (m.get('computed_geometry') or m['geometry'])['coordinates']; x, y = P_.transform(g[0], g[1])
    dx, dy = at[0] - x, -at[1] - y; d = math.hypot(dx, dy); f = np.array([dx / d, dy / d, 0.0]); r = np.array([f[1], -f[0], 0.0]); up = np.array([0, 0, 1.0])
    hw = min(1.5, (wide / 2 + 3) / max(4, d)); top = min(1.6, (high + 1.5 - 2.2) / max(4, d)); low = -min(0.6, 2.6 / max(4, d)); W, H = size; s = max(hw * 2 / W, (top - low) / H); u = (np.arange(W) - W / 2) * s; v = (top + low) / 2 + (H / 2 - np.arange(H)) * s
    D = f[None, None, :] + u[None, :, None] * r + v[:, None, None] * up; C = D @ rot(m['computed_rotation']).T
    lo = np.arctan2(C[..., 0], C[..., 2]); la = np.arctan2(-C[..., 1], np.hypot(C[..., 0], C[..., 2])); px = ((lo / (2 * math.pi) + 0.5) * w) % w; py = np.clip((0.5 - la / math.pi) * h, 0, h - 1.001)
    x0 = px.astype(int) % w; y0 = py.astype(int); a = (px - np.floor(px))[..., None]; b = (py - y0)[..., None]; x1 = (x0 + 1) % w; y1 = np.minimum(y0 + 1, h - 1)
    return Image.fromarray(((im[y0, x0] * (1 - a) + im[y0, x1] * a) * (1 - b) + (im[y1, x0] * (1 - a) + im[y1, x1] * a) * b).astype('uint8'))
if __name__ == '__main__':
    if len(sys.argv) < 3: print(__doc__); sys.exit()
    S = json.load(gzip.open('.v2/seen.json.gz'))['p']; N = int(os.environ.get('N', 2)); size = (int(os.environ.get('W', 900)), int(os.environ.get('H', 800))); rows = []
    for a in sys.argv[2:]:
        x, z = map(float, a.split(',')); v = [p for p in S.get(f'{x:.1f},{z:.1f}', []) if p[5]][:N]; ims = []
        for p in v:
            # the middle between the house and its nearest wall, as in seen.py: a little in front of the middle
            t = max(0.0, 1 - 4 / max(4.1, math.hypot(x - p[8], z - p[9]))); im = view(p[0], (p[8] + (x - p[8]) * t, p[9] + (z - p[9]) * t), size=size); ims.append(im or Image.new('RGB', size, (60, 0, 0)))
        rows.append((a, v, ims))
    O = Image.new('RGB', ((size[0] + 6) * N, (size[1] + 20) * len(rows)), (20, 20, 20)); d = ImageDraw.Draw(O)
    for r, (a, v, ims) in enumerate(rows):
        d.text((4, r * (size[1] + 20) + 4), a + '  ' + ' | '.join(f'{p[1]} {p[2]} m' for p in v), fill=(255, 255, 255))
        for c, im in enumerate(ims): O.paste(im, (c * (size[0] + 6), r * (size[1] + 20) + 20))
    O.save(sys.argv[1], quality=82); print(sys.argv[1], O.size)
