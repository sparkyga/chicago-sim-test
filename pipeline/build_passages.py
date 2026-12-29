#!/usr/bin/env python3
"""How high the ground lies on both sides of the ways that lead down to the tunnels for walkers (src/landmarks/exteriors/passages.data.ts), written to passages.banks.ts beside it.
The survey knows a height every two metres, so an upright wall is a slope in it: what counts is the ground two to four metres behind the wall. Where that lies hardly higher than the way
there is no wall and nothing is changed.   .venv/bin/python pipeline/build_passages.py"""
import gzip
import json
import math
import struct
import subprocess
import sys

import numpy as np

sys.path.insert(0, "pipeline")
from common import ROOT  # noqa: E402
from look import WORK, Grid  # noqa: E402

x0, y1, res = np.load(WORK / "dem_meta.npy")
dem = Grid(np.load(WORK / "dem.npy", mmap_mode="r"), x0, y1, res)
D = ROOT / "src/landmarks/exteriors"
JS = f"import('{D}/passages.data.ts').then((m) => console.log(JSON.stringify(m.PASSAGES)))"
ALL = json.loads(subprocess.check_output(["node", "--experimental-strip-types", "--no-warnings", "-e", JS]))
y = lambda x, z: float(dem.bilinear(x, -z))  # noqa: E731


def unit(a, b):
    l = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
    return (b[0] - a[0]) / l, (b[1] - a[1]) / l


def tile(i, j):
    f = ROOT / f"public/data/c/{i}_{j}.bin"
    if not f.exists():
        return None
    b = gzip.decompress(f.read_bytes())
    n = struct.unpack("<I", b[4:8])[0]
    h = json.loads(b[8:8 + n])["a"]
    t = {"u1": np.uint8, "i2": np.int16}
    return {k: np.frombuffer(b, t[h[k][0]], h[k][2], 8 + n + h[k][1]) for k in ("cls", "hgt")}


FRONT = {}  # the walls beside portals: a point, the way along, the way out, how far
ROAD, tiles = {1, 2, 3, 4, 5, 30, 31, 32, 41}, {}  # classes a street is made of, see src/world/classes.ts


def soil(w, reach=6.5):
    """Points of the height grid beside the open ways where the map is not as the survey has it, because a street was graded there. Not where the street itself is."""
    out, seen = [], set()
    for run in w["runs"]:
        if run.get("roof"):
            continue
        for a, b in zip(run["at"], run["at"][1:]):
            u, v = unit(a, b)
            l = math.dist(a[:2], b[:2])
            for x in range(int(min(a[0], b[0]) - reach) // 2 * 2, int(max(a[0], b[0]) + reach) + 2, 2):
                for z in range(int(min(a[1], b[1]) - reach) // 2 * 2, int(max(a[1], b[1]) + reach) + 2, 2):
                    s, d = (x - a[0]) * u + (z - a[1]) * v, abs((x - a[0]) * v - (z - a[1]) * u)
                    if (x, z) in seen or not -4 < s < l + 4 or d > run["half"] + reach - 2:
                        continue
                    i, j = (x + 3584) // 256, (z + 4352) // 256
                    t = tiles.setdefault((i, j), tile(i, j)) if (i, j) not in tiles else tiles[i, j]
                    if t is None:
                        continue
                    cu, cv = x + 3584 - i * 256, z + 4352 - j * 256
                    C = t["cls"].reshape(512, 512)[max(0, cv * 2 - 4):cv * 2 + 4, max(0, cu * 2 - 4):cu * 2 + 4]
                    if ROAD & set(np.unique(C).tolist()):
                        continue
                    seen.add((x, z))
                    h = y(x, z)
                    if abs(h - t["hgt"].reshape(129, 129)[cv // 2, cu // 2] * 0.01) > 0.15:
                        out.append([x, z, round(h, 2)])
    # Before the wall beside a portal the bank of the street has no place at all.
    for p, f, n, reach in FRONT.get(w["id"], []):
        for x in range(int(p[0] - 24) // 2 * 2, int(p[0]) + 26, 2):
            for z in range(int(p[1] - 24) // 2 * 2, int(p[1]) + 26, 2):
                s, d = (x - p[0]) * f[0] + (z - p[1]) * f[1], (x - p[0]) * n[0] + (z - p[1]) * n[1]
                i, j = (x + 3584) // 256, (z + 4352) // 256
                if (x, z) in seen or not (-6 < s < reach + 4 and 0.3 < d < 9):
                    continue
                t = tiles.setdefault((i, j), tile(i, j)) if (i, j) not in tiles else tiles[i, j]
                cu, cv = x + 3584 - i * 256, z + 4352 - j * 256
                if t is None or int(t["cls"].reshape(512, 512)[cv * 2, cu * 2]) in ROAD - {41}:
                    continue
                seen.add((x, z))
                h = y(x, z)
                if abs(h - t["hgt"].reshape(129, 129)[cv // 2, cu // 2] * 0.01) > 0.15:
                    out.append([x, z, round(h, 2)])
    return out


def inside(x, z, run):
    for a, b in zip(run["at"], run["at"][1:]):
        u, v = unit(a, b)
        s, d = (x - a[0]) * u + (z - a[1]) * v, abs((x - a[0]) * v - (z - a[1]) * u)
        if -0.1 < s < math.hypot(b[0] - a[0], b[1] - a[1]) + 0.1 and d < run["half"]:
            return True
    return False


def wing(w, e, side, reach):
    """A strip of ground along the wall beside a portal: 3 m wide, as high as the ground is where the survey no longer mixes it with the road."""
    run = w["runs"][0]
    P = run["at"]
    p, u = (P[0], unit(P[1], P[0])) if e == 0 else (P[-1], unit(P[-2], P[-1]))  # u leads out
    go = unit(P[0], P[1]) if e == 0 else u
    f = (run.get("face") or [None, None])[e] or (go[1], -go[0])  # along the wall, to the left of the way
    f = (f[0] * side, f[1] * side)
    n = (-f[1], f[0])
    n = n if n[0] * u[0] + n[1] * u[1] > 0 else (-n[0], -n[1])  # out of the wall
    near = run["half"] / abs(f[0] * go[1] - f[1] * go[0])
    steps = max(1, round((reach - near) / 1.5))
    at = []
    for i in range(steps + 1):
        s = near + (reach - near) * i / steps
        q = p[0] + f[0] * s, p[1] + f[1] * s
        h = float(np.median([y(q[0] + n[0] * d, q[1] + n[1] * d) for d in (3.1, 3.4, 3.7)]))
        at.append([round(q[0] + n[0] * 1.6, 2), round(q[1] + n[1] * 1.6, 2), round(h + 0.12, 2)])
    FRONT.setdefault(w["id"], []).append((p, f, n, reach))
    return {"half": 1.6, "lawn": True, "at": at}


out, wings, soils = {}, {}, {}
for w in ALL:
    ws = w.get("wings")
    wings[w["id"]] = [wing(w, e, side, ws[e][k]) for e in (0, 1) for k, side in enumerate((1, -1)) if ws[e][k]] if ws else []
    soils[w["id"]] = soil(w)
    w["runs"] += wings[w["id"]]
    rows = []
    for run in w["runs"]:
        P, row = run["at"], []
        for i, p in enumerate(P):
            u, v = unit(P[max(0, i - 1)], P[min(len(P) - 1, i + 1)])
            pair = []
            for k, (nx, nz) in enumerate([(v, -u), (-v, u)]):  # left, right
                half = p[3 + k] if len(p) > 3 + k and p[3 + k] is not None else run["half"]
                h = float(np.median([y(p[0] + nx * (half + d), p[1] + nz * (half + d)) for d in (2.4, 3, 3.6, 4.2)]))
                if run.get("roof"):  # behind the portal, where the road is whole again
                    s = 1 if i == 0 else -1
                    h = max(y(p[0] + s * u * d + nx * o, p[1] + s * v * d + nz * o) for d in (3, 4, 5) for o in (0, half))
                into = not run.get("roof") and any(o is not run and not o.get("roof") and inside(p[0] + nx * (half + 0.7), p[1] + nz * (half + 0.7), o) for o in w["runs"])  # another way begins there
                if ws and any(ws[e][k] and math.dist(p[:2], w["runs"][0]["at"][-e][:2]) < 0.1 for e in (0, 1)) and not run.get("roof") and not run.get("lawn"):
                    into = True  # the wall beside the portal stands there
                # Where a way begins the survey is right as it is.
                tip = i in (0, len(P) - 1) and not run.get("roof") and not run.get("lawn") and not any(o is not run and min(math.dist(p[:2], q[:2]) for q in o["at"]) < 2.45 for o in w["runs"])
                pair.append(round(h, 2) if h - p[2] > 0.7 and not into and not tip and run.get("free") != ("left", "right")[k] else None)
            if run.get("steps") and p[2] == max(q[2] for q in P):  # the ground a stair leads up to
                pair = [round(p[2] - 0.12, 2)] * 2
            row.append(pair)
        rows.append(row)
    out[w["id"]] = rows

def ramp():
    """The road tunnel at Oak Street (roadtunnel.data.ts): points of the height grid around its cuts that lie lower on the map than the survey has them, with the height some metres behind the wall."""
    import shapely
    js = f"import('{D}/roadtunnel.data.ts').then((m) => console.log(JSON.stringify(m.CUTS)))"
    got = {}
    for c in json.loads(subprocess.check_output(["node", "--experimental-strip-types", "--no-warnings", "-e", js])):
        g = shapely.Polygon(c["ring"])
        no = shapely.MultiLineString(c["not"])
        a, b, e, f = g.bounds
        for x in range(int(a - 10) // 2 * 2, int(e) + 12, 2):
            for z in range(int(b - 10) // 2 * 2, int(f) + 12, 2):
                p = shapely.Point(x, z)
                q = g.exterior.interpolate(g.exterior.project(p))
                d = p.distance(q)
                into = g.contains(p)  # just before the wall too, where the cut takes it away again: or the ground would slope down behind the wall
                if d > (2.1 if into else 9) or d < 0.05 or no.distance(p) < d + 0.3:
                    continue
                k = (-4.5 if into else max(d, 4.5)) / d
                h = y(q.x + (x - q.x) * k, q.y + (z - q.y) * k)
                i, j = (x + 3584) // 256, (z + 4352) // 256
                t = tiles.setdefault((i, j), tile(i, j)) if (i, j) not in tiles else tiles[i, j]
                if h - t["hgt"].reshape(129, 129)[(z + 4352 - j * 256) // 2, (x + 3584 - i * 256) // 2] * 0.01 > 0.15:
                    got[x, z] = round(h * 100)
    return [v for (x, z), h in sorted(got.items()) for v in (x, z, h)]


text = "import type { Run } from './passages.data';\n\n/** Written by pipeline/build_passages.py: for each tunnel, stretch and point the height of the ground behind the left and the right wall, null where there is none. */\n"
text += "export const BANKS: Record<string, (readonly [number | null, number | null])[][]> = {\n"
text += "".join(f"  {json.dumps(k)}: {json.dumps(v)},\n" for k, v in out.items()) + "};\n"
text += "/** The strips of ground before the walls beside the portals. Their banks follow after those of the way. */\nexport const WINGS: Record<string, Run[]> = {\n"
text += "".join(f"  {json.dumps(k)}: {json.dumps(v)},\n" for k, v in wings.items() if v) + "};\n"
text += "/** Points of the height grid where the map bent the ground for a street, with the height of the survey: x, z, y. */\nexport const SOIL: Record<string, (readonly [number, number, number])[]> = {\n"
text += "".join(f"  {json.dumps(k)}: {json.dumps(v)},\n" for k, v in soils.items() if v) + "};\n"
low = ramp()
text += f"/** The same around the cuts of the road tunnel at Oak Street, one point after the other: x, z, height in centimetres. */\nexport const RAMP: readonly number[] = {json.dumps(low)};\n"
(D / "passages.banks.ts").write_text(text)
print(f"{len(out)} tunnels, points of the ground put back: " + ", ".join(f"{k} {len(v)}" for k, v in soils.items() if v) + f", ramp {len(low) // 3}")
