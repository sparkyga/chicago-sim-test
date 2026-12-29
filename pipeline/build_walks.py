"""Moves the things on the sidewalks that are in the way, in the finished tiles and in street.bin, by the list walks.json: benches, lamps, signs, racks, baskets, boxes.

The list is made by `node tests/tools/walks.mjs --lanes L` and then `node tests/tools/passage.mjs --lanes L --write pipeline/walks.json`: kind, x, z, and the new x and z, or nothing more for
what is taken away. A thing that is not found where the list says has been moved already, so the script gives the same when it is run again. Run it after build_curbs.py and build_street.py."""
from __future__ import annotations

import gzip
import json
import struct
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np
from binfmt import pack

DATA = Path(__file__).resolve().parent.parent / "public" / "data"
T = {"u1": np.uint8, "i1": np.int8, "u2": np.uint16, "i2": np.int16, "u4": np.uint32, "i4": np.int32, "f4": np.float32}
PER = ["px", "py", "pt", "pa", "pv", "ph"]


def read(f):
    b = gzip.decompress(f.read_bytes())
    n = struct.unpack("<I", b[4:8])[0]
    h = json.loads(b[8:8 + n])
    return h.get("m", {}), {k: np.frombuffer(b, T[d], m, 8 + n + o).copy() for k, (d, o, m) in h["a"].items()}


def change(a, names, x, z, t, rows, put, near):
    """Moves what the rows name among the things at x, z; returns how many were found."""
    keep, found = np.ones(len(x), bool), 0
    for k, u, v, *to in rows:
        d = np.where((t == k) & keep, np.hypot(x - u, z - v), 9)
        i = int(d.argmin()) if len(d) else -1
        if i < 0 or d[i] > near:
            continue
        found += 1
        if to:
            put(i, *to)
        else:
            keep[i] = False
    if not keep.all():
        for k in names:
            if k in a:
                a[k] = a[k][keep]
    return found


def main():
    man = json.loads((DATA / "manifest.json").read_text())
    S, X0, Z0 = man["chunk"], man["x0"], man["z0"]
    rows = json.loads((Path(__file__).parent / "walks.json").read_text())
    tiles, found = {}, 0
    for r in rows:
        if r[0] < 16:
            tiles.setdefault((int((r[1] - X0) // S), int((r[2] - Z0) // S)), []).append(r)
    for (i, j), mine in sorted(tiles.items()):
        f = DATA / "c" / f"{i}_{j}.bin"
        m, a = read(f)
        x0, z0, q = X0 + i * S, Z0 + j * S, S / 65535

        def put(k, x, z, a=a, x0=x0, z0=z0, q=q):
            a["px"][k], a["py"][k] = round((x - x0) / q), round((z - z0) / q)

        n = change(a, PER, x0 + a["px"] * q, z0 + a["py"] * q, a["pt"], mine, put, 0.04)
        found += n
        if n:
            f.write_bytes(pack(a, m))
    f = DATA / "street.bin"
    m, a = read(f)

    def put(k, x, z):
        a["x"][k], a["z"][k] = round((x - m["x0"]) * 8), round((z - m["z0"]) * 8)

    n = change(a, ["x", "z", "t", "a", "v"], m["x0"] + a["x"] / 8, m["z0"] + a["z"] / 8, a["t"], [r for r in rows if r[0] >= 16], put, 0.04)
    if n:
        f.write_bytes(pack(a, m))
    print(f"walks: {len(rows)} on the list, {found} moved or taken away in {len(tiles)} tiles, {n} in street.bin")


main()
