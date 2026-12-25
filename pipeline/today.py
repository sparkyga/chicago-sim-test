"""Shared by renew_find.py and renew.py: the houses as they are in the chunks, and the surveys of 2017 and 2022 on one grid."""
from __future__ import annotations

import gzip
import json
import struct
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import numpy as np
import shapely
from build_houses import unpack
from common import OUT, WORK

STYLES = "garage frame brick greystone courtyard store modern industrial bigbox civic tower_old tower_concrete tower_glass church parking canopy".split()
COLS = ("bbase", "bgmed", "bh", "bstyle", "bseed", "bflag", "bfl", "byear")


def about(path):
    """The few words at the head of a pack."""
    raw = gzip.decompress(path.read_bytes())
    return json.loads(raw[8:8 + struct.unpack("<I", raw[4:8])[0]])["m"]


def chunks():
    man = json.loads((OUT / "manifest.json").read_text())
    return man, {(i, j): unpack(OUT / "c" / f"{i}_{j}.bin") for i, j, *_ in man["chunks"]}


def houses(man, blocks):
    """Every building of every chunk: outline and parts in local metres (E, N)."""
    B, size = [], man["chunk"]
    for (i, j), a in sorted(blocks.items()):
        cx, cz = man["x0"] + (i + 0.5) * size, man["z0"] + (j + 0.5) * size
        bp, pr, rv, xy, vf = a("bp0"), a("pr0"), a("rv0"), a("vxy").reshape(-1, 2) * 0.01, a("vf")
        pz0, pz1, proof, col = a("pz0") * 0.01, a("pz1") * 0.01, a("proof"), {k: a(k) for k in COLS}
        for b in range(len(col["bh"])):
            parts, rings0 = [], None
            for q in range(int(bp[b]), int(bp[b + 1])):
                rings = [np.stack([cx + xy[s:e, 0], -(cz + xy[s:e, 1])], 1) for s, e in ((int(rv[r]), int(rv[r + 1])) for r in range(int(pr[q]), int(pr[q + 1])))]
                p = shapely.Polygon(rings[0], rings[1:])
                parts.append((p if p.is_valid else p.buffer(0), float(pz0[q]), float(pz1[q])))
                rings0 = rings0 or rings
            g = float(col["bgmed"][b]) * 0.01
            foot = shapely.union_all([p for p, lo, _ in parts if lo <= g + 0.02]) if len(parts) > 1 else parts[0][0]
            B.append(dict(i=i, j=j, b=b, seed=int(col["bseed"][b]), poly=foot, parts=parts, g=g, base=float(col["bbase"][b]) * 0.01, h=float(col["bh"][b]) * 0.01, style=int(col["bstyle"][b]), flag=int(col["bflag"][b]),
                          levels=int(col["bfl"][b]), year=int(col["byear"][b]) + 1800 if col["byear"][b] else 0, pitched=bool(proof[int(bp[b])] >= 0), vf=vf[int(rv[int(pr[int(bp[b])])]):int(rv[int(pr[int(bp[b])]) + 1])]))
    return B


class Survey:
    """Heights above the lake on a grid of half a metre: `s17`, `s22` the surface, `g22` the bare ground."""

    def __init__(self):
        w = WORK / "now"
        g = json.loads((w / "grid.json").read_text())
        self.x0, self.y1, self.res = g["x0"], g["y1"], g["res"]
        self.a = {k: np.load(w / f"{k}.npy", mmap_mode="r") for k in ("s17", "s22", "g22")}

    def at(self, k, x, y):
        a, r = self.a[k], self.res[k]
        return a[np.clip(((self.y1 - np.asarray(y)) / r).astype(int), 0, a.shape[0] - 1), np.clip(((np.asarray(x) - self.x0) / r).astype(int), 0, a.shape[1] - 1)] - 175.60

    def cells(self, poly, inset=0.6, step=0.5):
        q = poly.buffer(-inset)
        if q.is_empty or q.area < 3:
            q = poly
        x0, y0, x1, y1 = q.bounds
        X, Y = np.meshgrid(np.arange(np.floor(x0 / step) * step + step / 2, x1, step), np.arange(np.floor(y0 / step) * step + step / 2, y1, step))
        m = shapely.contains_xy(q, X, Y)
        return X[m], Y[m]


def pits():
    """pipeline/pits.json: the ground beside houses whose lot was a building pit when the map was measured."""
    f = Path(__file__).resolve().parent / "pits.json"
    return [dict(r, pt=shapely.Point(r["at"][0], -r["at"][1])) for r in json.loads(f.read_text())] if f.exists() else []


def lift(b, g):
    """A house stands on the street and not in its pit: a measured top stays where it is, one taken from the floors goes up along."""
    d = g - b["gmed"]
    if d <= 0:
        return
    if b["hsrc"] == "lidar":
        b["h"] -= d
    else:
        b["parts"] = [(ps, None if lo is None else lo + d, hi + d) for ps, lo, hi in b["parts"]]
        if b["roof"]:
            b["roof"] = dict(b["roof"], top=b["roof"]["top"] + d)
    b["gmed"] = g


def record():
    """pipeline/today.json, with outlines in local metres (E, N): what is gone, what is new, which lots are empty."""
    f = Path(__file__).resolve().parent / "today.json"
    if not f.exists():
        return [], [], []
    d = json.loads(f.read_text())
    poly = lambda rings: shapely.Polygon([(x, -z) for x, z in rings[0]], [[(x, -z) for x, z in r] for r in rings[1:]])
    out = []
    for r in d["houses"]:
        parts = [([poly(p) for p in ps], lo, hi) for lo, hi, ps in r["parts"]]
        flags, k = {}, 0
        for pi, (ps, _, _) in enumerate(parts):
            for qi, p in enumerate(ps):
                for ri in range(1 + len(p.interiors)):
                    flags[pi, qi, ri] = np.array(r["flags"][k], np.uint8)
                    k += 1
        out.append(dict(src="now", id=r["id"], poly=max(parts[0][0], key=lambda p: p.area), tags=r["tags"], cid="", city=None, year=r["year"], levels=float(r["levels"]), hsrc="lidar" if r["measured"] else "levels", roof=r["roof"], parts=parts, h=r["h"], base=r["base"], gmed=r["g"],
                        th=r["th"], flags=flags, front=r["front"], seed=r["seed"], style=r["style"], shop=bool(r["shop"]), custom=False, why=r["why"], at=r["at"], b=r["b"]))
    for r in pits():
        for b in out:
            if b["poly"].contains(r["pt"]):
                lift(b, r["ground"])
    return d["gone"], out, [dict(kind=q["kind"], poly=poly([q["ring"]])) for q in d["lots"]]


def update(B):
    """The list of buildings2.pkl brought up to date: a house measured again keeps its place, a new one comes at the end. In the order of the chunks."""
    gone, new, _ = record()
    if not new:
        return B
    lost = {(g["seed"], round(g["at"][0]), round(g["at"][1])) for g in gone}
    here = lambda b: (b["seed"], round(b["poly"].centroid.x), round(-b["poly"].centroid.y))
    near = lambda k: [(k[0], k[1] + i, k[2] + j) for i in (0, -1, 1) for j in (0, -1, 1)]
    again = {b["id"]: b for b in new if b["id"][0] != "t"}
    out = [again.get(b["id"], b) for b in B if not any(k in lost for k in near(here(b)))] + [b for b in new if b["id"][0] == "t"]
    tree = shapely.STRtree([b["poly"] for b in out])
    for r in pits():
        for k in tree.query(r["pt"], predicate="intersects"):
            lift(out[k], r["ground"])
    return out
