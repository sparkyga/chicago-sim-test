#!/usr/bin/env python3
"""How high the ground lies on both sides of the ways that lead down to the tunnels for walkers (src/landmarks/exteriors/passages.data.ts), written to passages.banks.ts beside it.
The survey knows a height every two metres, so an upright wall is a slope in it: what counts is the ground two to four metres behind the wall. Where that lies hardly higher than the way
there is no wall and nothing is changed.   .venv/bin/python pipeline/build_passages.py"""
import json
import math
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


def inside(x, z, run):
    for a, b in zip(run["at"], run["at"][1:]):
        u, v = unit(a, b)
        s, d = (x - a[0]) * u + (z - a[1]) * v, abs((x - a[0]) * v - (z - a[1]) * u)
        if -0.1 < s < math.hypot(b[0] - a[0], b[1] - a[1]) + 0.1 and d < run["half"]:
            return True
    return False


def wing(w, e, side, reach):
    """A strip of ground along the wall beside a portal: 2 m wide, as high as the ground is where the survey no longer mixes it with the road."""
    run = w["runs"][0]
    P = run["at"]
    p, u = (P[0], unit(P[1], P[0])) if e == 0 else (P[-1], unit(P[-2], P[-1]))  # u leads out
    go = unit(P[0], P[1]) if e == 0 else u
    f = (run.get("face") or [None, None])[e] or (go[1], -go[0])  # along the wall, to the left of the way
    f = (f[0] * side, f[1] * side)
    n = (-f[1], f[0])
    n = n if n[0] * u[0] + n[1] * u[1] > 0 else (-n[0], -n[1])  # out of the wall
    near = run["half"] / abs(f[0] * go[1] - f[1] * go[0])
    steps = max(1, round((reach - near) / 2.4))
    at = []
    for i in range(steps + 1):
        s = near + (reach - near) * i / steps
        q = p[0] + f[0] * s, p[1] + f[1] * s
        h = float(np.median([y(q[0] + n[0] * d, q[1] + n[1] * d) for d in (2.6, 3, 3.6)]))
        at.append([round(q[0] + n[0] * 1.1, 2), round(q[1] + n[1] * 1.1, 2), round(h + 0.12, 2)])
    return {"half": 1.1, "lawn": True, "at": at}


out, wings = {}, {}
for w in ALL:
    ws = w.get("wings")
    wings[w["id"]] = [wing(w, e, side, ws[e][k]) for e in (0, 1) for k, side in enumerate((1, -1))] if ws else []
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
                pair.append(round(h, 2) if h - p[2] > 0.7 and not into else None)
            if run.get("steps") and p[2] == max(q[2] for q in P):  # the ground a stair leads up to
                pair = [round(p[2] - 0.12, 2)] * 2
            row.append(pair)
        rows.append(row)
    out[w["id"]] = rows
text = "import type { Run } from './passages.data';\n\n/** Written by pipeline/build_passages.py: for each tunnel, stretch and point the height of the ground behind the left and the right wall, null where there is none. */\n"
text += "export const BANKS: Record<string, (readonly [number | null, number | null])[][]> = {\n"
text += "".join(f"  {json.dumps(k)}: {json.dumps(v)},\n" for k, v in out.items()) + "};\n"
text += "/** The strips of ground before the walls beside the portals. Their banks follow after those of the way. */\nexport const WINGS: Record<string, Run[]> = {\n"
text += "".join(f"  {json.dumps(k)}: {json.dumps(v)},\n" for k, v in wings.items() if v) + "};\n"
(D / "passages.banks.ts").write_text(text)
print(f"{len(out)} tunnels")
