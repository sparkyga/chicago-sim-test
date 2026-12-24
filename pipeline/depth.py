"""How deep the lake is: the fourth channel of `aux` in overview.bin, as the distance from the nearest beach in quarter metres.
Harbor walls, docks, piers and rocks stand in deep water; it shelves at sand, and steeply where grass comes down to it. Bridges are no shore.

    python pipeline/depth.py        reads the finished chunks and writes only that channel of public/data/overview.bin
"""
import gzip
import json
import struct
from pathlib import Path

import numpy as np
from scipy.ndimage import binary_dilation, distance_transform_edt

import classes as K
from binfmt import pack

BANK = [K.LAWN, K.GRASS, K.MEADOW, K.WOODS, K.FLOWERS, K.DIRT]
STEEP = 4  # a grassy bank drops off this many times faster than a beach


def depth_raster(bare):
    """Quarter metres on a 4 m raster, from the class ids at 2 m before decks and buildings were painted over them."""
    n = bare.shape[0] // 2
    d = np.minimum(distance_transform_edt(bare != K.SAND), distance_transform_edt(~np.isin(bare, BANK)) * STEEP) * 2
    d = np.maximum(d - 1, 0)  # to the edge of the cell, not its middle
    q = np.clip(np.round(d.reshape(n, 2, n, 2).mean((1, 3)) * 4), 0, 255).astype(np.uint8)
    # Deep enough is deep, and dry land says nothing: long runs of one value pack well.
    near = binary_dilation((bare == K.LAKE).reshape(n, 2, n, 2).any((1, 3)), iterations=2)
    return np.where(near & (q < 184), q, 255).astype(np.uint8)


def unpack(path):
    b = gzip.decompress(Path(path).read_bytes())
    n = struct.unpack("<I", b[4:8])[0]
    head = json.loads(b[8:8 + n])
    return {k: np.frombuffer(b, "<" + t[0] + t[1], size, 8 + n + off) for k, (t, off, size) in head["a"].items()}, head["m"]


if __name__ == "__main__":
    data = Path(__file__).resolve().parent.parent / "public" / "data"
    man = json.loads((data / "manifest.json").read_text())
    ov, meta = unpack(data / "overview.bin")
    small = ov["cls"].reshape(man["overview"]["h"], -1).copy()
    for i, j, *_ in man["chunks"]:
        a, _ = unpack(data / "c" / f"{i}_{j}.bin")
        if "cls" in a:
            small[j * 128:j * 128 + 128, i * 128:i * 128 + 128] = a["cls"].reshape(512, 512)[2::4, 2::4]
    aux = ov["aux"].reshape(-1, 4).copy()
    aux[:, 3] = depth_raster(small).ravel()
    ov["aux"] = aux.ravel()
    (data / "overview.bin").write_bytes(pack(ov, meta))
