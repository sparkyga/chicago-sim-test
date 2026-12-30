"""Parts the city around the map by when somebody needs it, for a start that does not fetch the whole horizon:

  far.bin     tall and wide buildings, one pack per tile, end to end: seen from everywhere, so fetched at once
  rI_J.bin    rows of houses and clumps of trees of one square of 1, 2 x 2 or 4 x 4 tiles, whose first tile is I, J: fetched when somebody comes close enough to see them
  wide.bin    the coarse picture of the ground to the horizon in full: fetched when somebody flies or opens the map
  lights.bin  street lamps and the ways of cars: fetched when it gets dark

build_beyond.py writes them through `write`. By itself this script takes a far.bin apart that still has everything in it, and does nothing if it has not.
"""
import gzip
import json
import struct
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from binfmt import pack
from classes import LAWN

ND = {"u1": np.uint8, "i1": np.int8, "u2": np.uint16, "i2": np.int16, "u4": np.uint32, "i4": np.int32, "f4": np.float32}
ROWS, CLUMPS = ("rx", "ry", "rz", "rl", "rw", "ra", "rh", "rs", "rd", "rp"), ("kx", "ky", "kg", "kh", "kr")
LAMPS, CARS = ("mx", "my", "mz", "mk"), ("vx", "vy", "vz", "vu", "vw", "vs")


def hollow(coarse, box, res, fine_box, rim=1024):
    """The coarse picture of the ground without what lies well inside the fine one: nobody ever sees it there, and it does not pack."""
    x0, z0, x1, z1 = ((v - o) / res for v, o in zip((fine_box[0] + rim, fine_box[1] + rim, fine_box[2] - rim, fine_box[3] - rim), (*box, *box)))
    coarse = coarse.copy()
    coarse[int(z0): int(z1), int(x0): int(x1)] = LAWN
    return coarse


def plan(dst, a, m):
    """Writes the ground: with every fourth cell of the coarse picture to begin with, and all of it in a file of its own, for whoever flies or opens the map."""
    b = a["b"].reshape(m["bh"], m["bw"])
    wide = pack({"b": b.ravel()}, {k: m[k] for k in ("bw", "bh", "bx", "bz", "br")})
    (dst / "wide.bin").write_bytes(wide)
    blob = pack({**a, "b": b[::4, ::4].ravel()}, {**m, "bw": m["bw"] // 4, "bh": m["bh"] // 4, "br": m["br"] * 4})
    (dst / "plan.bin").write_bytes(blob)
    return f"plan.bin {len(blob) / 1e6:.2f} MB, wide.bin {len(wide) / 1e6:.2f} MB"


def together(tiles, keys, groups):
    """The arrays of several tiles one after the other, and how many of each group every tile has."""
    out = {"ti": np.array([k[0] for k in keys], np.uint8), "tj": np.array([k[1] for k in keys], np.uint8)}
    for n, names in groups.items():
        have = [k for k in keys if names[0] in tiles[k]]
        out[n] = np.array([len(tiles[k][names[0]]) if k in have else 0 for k in keys], np.uint16)
        if have:
            out.update({a: np.concatenate([tiles[k][a] for k in have]) for a in names})
    return out


def write(dst, tiles, index):
    """tiles: arrays by (column, row). Fills `far` and `rows` of the index."""
    nx, nz, A, near = index["nx"], index["nz"], index["around"], {(i, j) for i, j, *_ in index["near"]}
    man = json.loads((dst.parent / "manifest.json").read_text())
    inner = lambda i, j: A <= i < A + man["nx"] / man["far"] and A <= j < A + man["nz"] / man["far"]  # noqa: E731
    index["far"], blob, at = [], [], 0
    for (i, j), a in sorted(tiles.items(), key=lambda q: (q[0][1], q[0][0])):
        a = {k: v for k, v in a.items() if k not in (*ROWS, *CLUMPS, *LAMPS, *CARS)}
        if a:
            b = pack(a, {"I": i, "J": j, "cx": index["x0"] + (i + 0.5) * index["tile"], "cz": index["z0"] + (j + 0.5) * index["tile"]})
            index["far"].append([i, j, at, len(b)])
            blob.append(b)
            at += len(b)
    (dst / "far.bin").write_bytes(b"".join(blob))
    # Tiles of the map and the ones with single houses stay by themselves. Farther out four go into one, or sixteen: every piece costs a draw call for its houses and one for its trees.
    sets, used = [], set()
    low = {k for k, a in tiles.items() if "rx" in a or "kx" in a}
    for n in (4, 2):
        for j in range(0, nz, n):
            for i in range(0, nx, n):
                every = [(i + q % n, j + q // n) for q in range(n * n) if i + q % n < nx and j + q // n < nz]
                if any(k in near or k in used or inner(*k) for k in every):
                    continue
                used.update(every)
                sets.append((i, j, n, [k for k in every if k in low]))
    sets += [(i, j, 1, [(i, j)] if (i, j) in low else []) for i, j in sorted((low | near) - used, key=lambda q: (q[1], q[0]))]
    index["rows"] = [[i, j, n, 1 if keys else 0] for i, j, n, keys in sets if keys or n == 1]
    for p in dst.glob("r*_*.bin"):
        p.unlink()
    size = 0
    for i, j, _n, keys in sets:
        if keys:
            b = pack(together(tiles, keys, {"rn": ROWS, "kn": CLUMPS}))
            (dst / f"r{i}_{j}.bin").write_bytes(b)
            size += len(b)
    lit = sorted((k for k, a in tiles.items() if "mx" in a or "vx" in a), key=lambda q: (q[1], q[0]))
    b = pack(together(tiles, lit, {"mn": LAMPS, "vn": CARS}))
    (dst / "lights.bin").write_bytes(b)
    (dst / "index.json").write_text(json.dumps(index, separators=(",", ":")))
    return f"far.bin {at / 1e6:.2f} MB, rows {size / 1e6:.2f} MB in {len(index['rows'])} squares, lights {len(b) / 1e6:.2f} MB"


if __name__ == "__main__":
    dst = Path(__file__).resolve().parent.parent / "public" / "data" / "beyond"
    b = gzip.decompress((dst / "plan.bin").read_bytes())
    h = struct.unpack("<I", b[4:8])[0]
    head = json.loads(b[8: 8 + h])
    m, a = head["m"], {k: np.frombuffer(b, ND[t], c, 8 + h + at) for k, (t, at, c) in head["a"].items()}
    if m["bw"] == 2048:
        a["b"] = hollow(a["b"].reshape(m["bh"], m["bw"]), (m["bx"], m["bz"]), m["br"], (m["ax"], m["az"], m["ax"] + m["aw"] * m["ar"], m["az"] + m["ah"] * m["ar"])).ravel()
        print(plan(dst, a, m))
    index = json.loads((dst / "index.json").read_text())
    if "rows" in index:
        sys.exit("already apart")
    raw, tiles = (dst / "far.bin").read_bytes(), {}
    for i, j, o, n in index["far"]:
        b = gzip.decompress(raw[o: o + n])
        h = struct.unpack("<I", b[4:8])[0]
        tiles[i, j] = {k: np.frombuffer(b, ND[t], c, 8 + h + at) for k, (t, at, c) in json.loads(b[8: 8 + h])["a"].items()}
    print(write(dst, tiles, index))
