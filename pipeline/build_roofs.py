"""What colour every roof has, and how much stands on it: measured on the county's picture from the air of spring 2025.

    python pipeline/fetch_roofs.py      the picture, ten minutes, once
    python pipeline/build_roofs.py      writes public/data/roofs.bin, half a minute, the same every time

Reads the finished tiles, so it can run after any other script; run it again when houses.bin is made anew, for it goes by the order of the houses in there.
One byte a house: the lower five bits are a colour of the table in the header (0: not known), the upper three say how busy the roof is, from bare to full of decks and pots.
The picture shows roofs in full sun, white ones burnt out. So the middle tones are brought down to those of the game (GAIN, BEND), and what neighbours throw a shadow on does not count.
"""
import json
import sys
from multiprocessing import get_context
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np
from binfmt import pack
from build_houses import unpack
from common import OUT, log
from fetch_roofs import DIR, PX, SIDE
from PIL import Image, ImageDraw, ImageFilter

GAIN, BEND, COLOURS = 0.78, (1.24, 1.38, 1.27), 31
S = PX / SIDE


def photo():
    """All squares in one picture, and where its corner lies."""
    F = sorted(DIR.glob("*.jpg"))
    at = [tuple(map(int, f.stem.split("_"))) for f in F]
    x0, z0 = min(a[0] for a in at), min(a[1] for a in at)
    n = [(max(a[k] for a in at) - (x0, z0)[k]) // SIDE + 1 for k in (0, 1)]
    A = np.zeros((n[1] * PX, n[0] * PX, 3), np.uint8)
    for f, (x, z) in zip(F, at):
        i, j = (x - x0) // SIDE * PX, (z - z0) // SIDE * PX
        A[j:j + PX, i:i + PX] = np.asarray(Image.open(f))
    return A, x0, z0


def matched(m, H):
    """Tile, building, number in houses.bin: the way `dress` in look.ts finds them."""
    at, seed = H("at"), H("seed")
    for i, j, *_ in m["chunks"]:
        c = j * m["nx"] + i
        a = unpack(OUT / "c" / f"{i}_{j}.bin")
        k, end = int(at[c]) if c < len(at) else 0, int(at[c + 1]) if c + 1 < len(at) else 0
        T = {n: a(n) for n in ("bp0", "pr0", "rv0", "vxy", "pz1", "bstyle", "bseed", "proof")}
        for b in range(len(T["bstyle"])):
            t = k
            while t < end and seed[t] != T["bseed"][b]:
                t += 1
            if t < end:
                k = t + 1
                yield m["x0"] + (i + 0.5) * m["chunk"], m["z0"] + (j + 0.5) * m["chunk"], T, b, t


def measure(A, x0, z0, cx, cz, T, b):
    """Colour in the light and unrest of the roof of a building, or None."""
    p0, p1 = int(T["bp0"][b]), int(T["bp0"][b + 1])
    ring = lambda p: (T["vxy"].reshape(-1, 2)[T["rv0"][T["pr0"][p]]:T["rv0"][T["pr0"][p] + 1]] * 0.01 + (cx - x0, cz - z0)) * S  # noqa: E731
    R = ring(p0)
    lo, hi = np.floor(R.min(0)).astype(int) - 2, np.ceil(R.max(0)).astype(int) + 3
    if (lo < 0).any() or hi[0] > A.shape[1] or hi[1] > A.shape[0] or (hi - lo).max() > 1500:
        return None
    M = Image.new("L", tuple(int(v) for v in hi - lo))
    D = ImageDraw.Draw(M)
    D.polygon([tuple(q) for q in R - lo], fill=255)
    whole = np.asarray(M) > 0
    for p in range(p0 + 1, p1):
        if T["pz1"][p] > T["pz1"][p0] + 60:
            D.polygon([tuple(q) for q in ring(p) - lo], fill=0)
    if (np.asarray(M) > 0).sum() < 0.3 * whole.sum():
        M = Image.fromarray((whole * 255).astype(np.uint8))
    for k in (7, 5, 3):  # away from the edges, where the wall or the neighbor shows
        E = np.asarray(M.filter(ImageFilter.MinFilter(k))) > 0
        if E.sum() > 40:
            break
    else:
        return None
    C = A[lo[1]:hi[1], lo[0]:hi[0]][E].astype(float)
    # Not the crown of a tree over it, nor what lies in the shadow of a neighbor.
    sun = (C[:, 1] < np.maximum(C[:, 0] + 9, C[:, 2] + 14)) & (C.max(1) > 52)
    if sun.sum() < max(30, 0.3 * len(C)):
        return None
    calm = (C[:, 1] >= np.maximum(C[:, 0] + 9, C[:, 2] + 14)).mean() > 0.12 or sun.mean() < 0.55  # then the unrest is that of leaves and shadows
    C = C[sun]
    light = C @ (0.3, 0.59, 0.11)
    a, b_ = np.quantile(light, (0.45, 0.85))
    c = np.median(C[(light >= a) & (light <= b_)], 0)
    return c, min(float(np.mean(np.abs(light - np.median(light)))) / 60, 0.3 if calm else 1)


def table(C):
    """The colours that stand for all, darkest first: k-means that starts from evenly spaced ones, so that it always ends the same."""
    P = C[np.argsort(C.sum(1), kind="stable")]
    K = P[np.linspace(0, len(P) - 1, COLOURS).astype(int)]
    for _ in range(40):
        n = ((C[:, None] - K[None]) ** 2).sum(2).argmin(1)
        K = np.array([C[n == k].mean(0) if (n == k).any() else K[k] for k in range(COLOURS)])
    K = K[np.argsort(K.sum(1), kind="stable")]
    return K, ((C[:, None] - K[None]) ** 2).sum(2).argmin(1)


if __name__ == "__main__":
    m = json.loads((OUT / "manifest.json").read_text())
    H = unpack(OUT / "houses.bin")
    A, x0, z0 = photo()
    log("picture", A.shape)
    TODO = list(matched(m, H))

    def part(k):
        return [(t, *r, T["bstyle"][b], T["proof"][T["bp0"][b]] >= 0) for cx, cz, T, b, t in TODO[k::4] if (r := measure(A, x0, z0, cx, cz, T, b))]

    with get_context("fork").Pool(4) as pool:  # the picture is there for all four without a copy
        at, col, busy, *sort = zip(*sorted((r for q in pool.map(part, range(4)) for r in q), key=lambda r: r[0]))
    C = 255 * GAIN * (np.array(col) / 255) ** BEND
    C *= np.maximum(1, 66 / np.maximum(C.mean(1), 8))[:, None]  # tar is dark gray in the sun; what is darker lay in the shadow
    K, n = table(C)
    out = np.zeros(len(H("seed")), np.uint8)
    at = np.array(at)
    out[at] = n + 1 + 32 * np.clip(np.array(busy) * 8, 0, 7).astype(int)
    blob = pack({"roof": out}, {"colours": ["%02x%02x%02x" % tuple(int(round(v)) for v in k) for k in K]})
    (OUT / "roofs.bin").write_bytes(blob)
    log("roofs.bin", len(blob), "bytes,", len(at), "of", len(out), "houses;", "colours", ["%02x%02x%02x:%d" % (*map(int, k), (n == i).sum()) for i, k in enumerate(K)])
    flat = np.array([not p and s for s, p in zip(*sort)], bool)
    log("light of flat roofs, a tenth each:", np.quantile(C[flat].mean(1), np.linspace(0, 1, 11)).round().tolist(), "pitched:", np.quantile(C[[bool(p) for p in sort[1]]].mean(1), np.linspace(0, 1, 11)).round().tolist())
    log("unrest:", np.bincount(out[at] >> 5).tolist())
