"""What lies along the edge of the map: which streets, alleys, lots, rails and water cross the line, and pictures of it from above.
Reads only public/data, so it works on any machine with numpy and PIL.

  .venv/bin/python -I .v2/tools/edge.py runs [--off 6]        what one meets walking along the line, `off` metres outside it (negative is inside)
  .venv/bin/python -I .v2/tools/edge.py strips OUT.png W|N|S  the line drawn level with 70 m on both sides, outside is up; numbers are metres along that side
"""
import gzip
import json
import struct
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

D = Path(__file__).resolve().parents[2] / "public" / "data"
NAME = {0: "nothing", 1: "STREET", 2: "EXPRESSWAY", 3: "ALLEY", 4: "service", 5: "parking", 6: "sidewalk", 7: "plaza", 8: "path", 9: "TRAIL", 10: "steps", 11: "lawn", 12: "grass", 13: "meadow", 14: "woods", 15: "flowers",
        16: "sand", 17: "rock", 18: "pier", 19: "pitch", 20: "court", 21: "track", 22: "playground", 23: "BALLAST", 24: "dirt", 25: "paved", 26: "pool", 27: "LAKE", 28: "RIVER", 29: "pond", 30: "STREET", 31: "STREET",
        32: "STREET", 33: "deck", 34: "infield", 35: "building", 36: "city", 37: "boardwalk", 38: "parking", 39: "court", 42: "TIES", 43: "PLATFORM"}
COLOR = {0: 0xDDDDDD, 1: 0x62646D, 2: 0xC57D8C, 3: 0xE08A3A, 4: 0x84827F, 5: 0x70717A, 6: 0xD3CCBF, 7: 0xD9CCB3, 8: 0xE0CFA6, 9: 0xC03BB0, 11: 0x91B76C, 12: 0x84B265, 13: 0xB5B866, 14: 0x5F8F53, 16: 0xF0DDAB, 17: 0xB3AEA4,
         18: 0xC3BEB3, 19: 0x7FAE63, 20: 0x4D86A8, 23: 0x94877B, 24: 0xB99A77, 25: 0xB7B2A8, 27: 0x3F93BD, 28: 0x5A8F86, 30: 0xF4F1EA, 31: 0xF3C64A, 35: 0x8D4A3A, 42: 0x5D5148, 43: 0xFF00FF}


def read(name):
    b = gzip.decompress((D / name).read_bytes())
    n = struct.unpack("<I", b[4:8])[0]
    h = json.loads(b[8: 8 + n])
    t = {"u1": np.uint8, "i2": np.int16}
    return {k: np.frombuffer(b, t[d], c, 8 + n + o) for k, (d, o, c) in h["a"].items() if d in t}, h["m"]


man = json.loads((D / "manifest.json").read_text())
A, M = read("overview.bin")
CLS, RES = A["cls"].reshape(M["h"], M["w"]), M["res"]
P = [tuple(p) for p in man["play"]]


def classes(x, z):
    u, v = np.floor((x - man["x0"]) / RES).astype(int), np.floor((z - man["z0"]) / RES).astype(int)
    ok = (u >= 0) & (v >= 0) & (u < M["w"]) & (v < M["h"])
    return np.where(ok, CLS[np.clip(v, 0, M["h"] - 1), np.clip(u, 0, M["w"] - 1)], 0)


def sides():
    """Sides of the outline over land: start, direction, outward normal, length. The lake side has no streets."""
    for (ax, az), (bx, bz) in zip(P, P[1:] + P[:1]):
        n = np.hypot(bx - ax, bz - az)
        ux, uz = (bx - ax) / n, (bz - az) / n
        if min(ax, bx) < 2300:
            yield (ax, az), (ux, uz), (uz, -ux), n


def runs(off):
    total = {}
    for a, u, o, n in sides():
        s = np.arange(0, n)
        k = [NAME.get(int(c), "?") for c in classes(a[0] + u[0] * s + o[0] * off, a[1] + u[1] * s + o[1] * off)]
        cut = [0, *[i for i in range(1, len(k)) if k[i] != k[i - 1]], len(k)]
        print(f"\nfrom {a} for {n:.0f} m, outside is ({o[0]:.2f}, {o[1]:.2f})\n" + " ".join(f"{k[i]}{j - i}" for i, j in zip(cut, cut[1:])))
        for i, j in zip(cut, cut[1:]):
            t = total.setdefault(k[i], [0, 0])
            t[0] += 1
            t[1] += j - i
    print("\nin all, times and metres")
    for k, (c, m) in sorted(total.items(), key=lambda q: -q[1][1]):
        print(f"{k:12} {c:4} {m:6}")


def strips(out, side, step=700, reach=70, px=2):
    lut = np.full((256, 3), 150, np.uint8)
    for k, h in COLOR.items():
        lut[k] = (h >> 16, (h >> 8) & 255, h & 255)
    names = json.loads((D / "names.json").read_text())["streets"]
    want = {"W": lambda o: o[0] < -0.7, "N": lambda o: o[1] < -0.7, "S": lambda o: o[1] > 0.7}[side]
    rows = []
    for a, u, o, n in sides():
        if not want(o):
            continue
        for s0 in np.arange(0, n, step):
            S, E = np.meshgrid(np.arange(s0, s0 + step, 1 / px), np.arange(reach, -reach, -1 / px))
            im = Image.fromarray(lut[classes(a[0] + u[0] * S + o[0] * E, a[1] + u[1] * S + o[1] * E)])
            d = ImageDraw.Draw(im)
            d.line([(0, reach * px), (im.width, reach * px)], fill=(255, 0, 0))
            for q in range(int(s0), int(s0 + step), 100):
                d.text(((q - s0) * px + 3, im.height - 13), str(q), fill=(255, 255, 255))
                d.line([((q - s0) * px, im.height - 12), ((q - s0) * px, im.height)], fill=(255, 255, 255))
            seen = set()
            for l in names["lines"]:
                for i in range(1, len(l) - 3, 2):  # streets that cross 6 m outside the line
                    x0, z0, x1, z1 = l[i: i + 4]
                    e0, e1 = ((x - a[0]) * o[0] + (z - a[1]) * o[1] - 6 for x, z in ((x0, z0), (x1, z1)))
                    if e0 * e1 >= 0:
                        continue
                    t = e0 / (e0 - e1)
                    q = (x0 + (x1 - x0) * t - a[0]) * u[0] + (z0 + (z1 - z0) * t - a[1]) * u[1] - s0
                    if 0 <= q < step and (l[0], round(q / 20)) not in seen:
                        seen.add((l[0], round(q / 20)))
                        d.text((q * px - 20, 2 + 13 * (len(seen) % 3)), names["names"][l[0]], fill=(255, 255, 0))
            rows.append(np.asarray(im))
            rows.append(np.zeros((6, im.width, 3), np.uint8))
    Image.fromarray(np.vstack(rows)).save(out)
    print(out, f"{len(rows) // 2} strips")


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["runs"]:
        runs(float(a[a.index("--off") + 1]) if "--off" in a else 6.0)
    elif a[:1] == ["strips"] and len(a) == 3 and a[2] in "WNS":
        strips(a[1], a[2])
    else:
        print(__doc__)
