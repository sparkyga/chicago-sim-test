"""Pack everything into public/data for the browser.

usage: write_chunks.py --stage 1   flat ground, box buildings from storey counts
       write_chunks.py             full data
"""
import json
import multiprocessing as mp
import pickle
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import classes as K
import cv2
import numpy as np
import shapely
from binfmt import pack
from common import CHUNK, CX0, CY1, LAT0, LON0, NCX, NCY, OUT, OUTER_HALF, OUTER_RES, PLAY, WORK, Grid, chunk_box, log

STAGE = int(sys.argv[sys.argv.index("--stage") + 1]) if "--stage" in sys.argv else 4
FLAT = STAGE == 1
FAR = 4  # far tiles are FAR x FAR chunks
G = {}


def init(flat):
    G["flat"] = flat
    x0, y1, res = np.load(WORK / "dem_meta.npy")
    G["dem"] = Grid(np.load(WORK / "dem.npy", mmap_mode="r"), x0, y1, res)


def cm(a):
    return np.clip(np.round(np.asarray(a, float) * 100), -32767, 32767).astype(np.int16)


def box_height(b):
    """Stage 1 height: storeys only, no LiDAR."""
    if b["levels"]:
        return min(b["levels"], 70) * 3.3 + 0.6
    return 3.5 if b["style"] == 0 else 9.0


def pack_buildings(bs, cx, cy, flat, far=False):
    """Struct-of-arrays building block, coordinates in cm from (cx, cy)."""
    A = {k: [] for k in ("bbase", "bgmed", "bh", "bstyle", "bseed", "bflag", "bfl", "byear", "bp0", "pz0", "pz1", "pr0", "proof", "rv0", "vxy", "vf", "roof", "bch")}
    A["bp0"].append(0)
    A["pr0"].append(0)
    A["rv0"].append(0)
    nv = 0
    for b in bs:
        gm = 0.0 if flat else b["gmed"]
        h = box_height(b) if flat else b["h"]
        A["bbase"].append(0.0 if flat else b["base"])
        A["bgmed"].append(gm)
        A["bh"].append(h)
        A["bstyle"].append(b["style"])
        A["bseed"].append(b["seed"])
        A["bflag"].append((1 if b.get("shop") else 0) | (2 if b["hsrc"] == "lidar" else 0) | (4 if b.get("custom") else 0))
        lv = b["levels"] or 0
        A["bfl"].append(int(min(lv, 255)))
        A["byear"].append(max(0, min(255, b["year"] - 1800)) if b["year"] > 1800 else 0)
        A["bch"].append(b.get("ch", 0))
        parts = [([b["poly"]], None, h)] if flat else b["parts"]
        for pi, (ps, lo, hi) in enumerate(parts):
            for qi, p in enumerate(ps):
                if far:
                    q = p.simplify(1.0)
                    if q.geom_type != "Polygon" or q.is_empty or q.area < 10:
                        q = p
                    p = shapely.orient_polygons(shapely.Polygon(q.exterior))
                roof = -1
                if b["roof"] and not flat and pi == 0:
                    f = b["roof"]
                    c = shapely.get_coordinates(b["poly"].centroid)[0]
                    hipk = -1.0
                    if f["kind"] == "hip":
                        uv = (shapely.get_coordinates(b["poly"].exterior) - c) @ np.array([[np.cos(b["th"]), -np.sin(b["th"])], [np.sin(b["th"]), np.cos(b["th"])]])
                        e = np.ptp(uv, axis=0)
                        w, ln = (e[1], e[0]) if f["axis"] == 0 else (e[0], e[1])
                        hipk = max(0.0, (ln - w) / 2)
                    roof = len(A["roof"]) // 8
                    ang = b["th"] + (0 if f["axis"] == 0 else np.pi / 2)
                    # distance axis d is 90 degrees left of the ridge direction
                    off = f["off"] if f["axis"] == 0 else -f["off"]
                    t0 = f["t0"]
                    A["roof"] += [c[0] - cx, c[1] - cy, ang, off, f["slope"], f["top"], t0, hipk]
                A["proof"].append(roof)
                A["pz0"].append(gm if lo is None else lo)
                A["pz1"].append(hi)
                rings = [p.exterior, *p.interiors]
                for ri, ring in enumerate(rings):
                    c = shapely.get_coordinates(ring)[:-1]
                    A["vxy"].append(np.stack([c[:, 0] - cx, -(c[:, 1] - cy)], 1))
                    fl = None if far or flat else b["flags"].get((pi, qi, ri))
                    if flat:
                        fl = b["flags"].get((0, 0, ri))
                    A["vf"].append(fl if fl is not None and len(fl) == len(c) else np.full(len(c), 2, np.uint8))
                    nv += len(c)
                    A["rv0"].append(nv)
                A["pr0"].append(len(A["rv0"]) - 1)
        A["bp0"].append(len(A["pz0"]))
    out = {
        "bbase": cm(A["bbase"]), "bgmed": cm(A["bgmed"]), "bh": cm(A["bh"]),
        "bstyle": np.array(A["bstyle"], np.uint8), "bseed": np.array(A["bseed"], np.uint16),
        "bflag": np.array(A["bflag"], np.uint8), "bfl": np.array(A["bfl"], np.uint8),
        "byear": np.array(A["byear"], np.uint8), "bp0": np.array(A["bp0"], np.uint32),
        "pz0": cm(A["pz0"]), "pz1": cm(A["pz1"]), "pr0": np.array(A["pr0"], np.uint32),
        "proof": np.array(A["proof"], np.int16), "rv0": np.array(A["rv0"], np.uint32),
        "vxy": (np.clip(np.round(np.vstack(A["vxy"]) * (50 if far else 100)), -32767, 32767).astype(np.int16).ravel() if nv else np.zeros(0, np.int16)),
        "vf": np.concatenate(A["vf"]).astype(np.uint8) if nv else np.zeros(0, np.uint8),
        "roof": np.array(A["roof"], np.float32),
    }
    if far:
        out["bch"] = np.array(A["bch"], np.uint16)
        del out["vf"], out["byear"], out["bfl"]
    return out


def upright(xy, tri):
    """Drop slivers that the 4 mm coordinate grid folded over."""
    if not len(tri):
        return tri
    p = xy.astype(np.int64)
    a, b, c = p[tri[:, 0]], p[tri[:, 1]], p[tri[:, 2]]
    return tri[(b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1]) < 0]


def near(job):
    i, j, bs = job
    flat = G["flat"]
    p = WORK / ("ground_flat" if flat else "ground") / f"{i}_{j}.npz"
    x0, y0, x1, y1 = chunk_box(i, j)
    A = {}
    if p.exists():
        d = np.load(p)
        nv = len(d["gxy"])
        it = np.uint16 if nv < 65536 else np.uint32
        A.update(gxy=d["gxy"].ravel(), gk=d["gk"], gi=upright(d["gxy"], d["gi"]).astype(it).ravel(), wxy=d["wxy"].ravel(), wk=d["wk"],
                 wi=upright(d["wxy"], d["wi"]).astype(np.uint16 if len(d["wxy"]) < 65536 else np.uint32).ravel(), sk=d["skirts"].ravel(), cls=d["ras"].ravel())
    if not flat:
        gx, gy = np.meshgrid(x0 + np.arange(129) * 2.0, y1 - np.arange(129) * 2.0)
        A["hgt"] = cm(G["dem"].bilinear(gx, gy)).ravel()
    A.update(pack_buildings(bs, (x0 + x1) / 2, (y0 + y1) / 2, flat))
    blob = pack(A, {"i": i, "j": j})
    (OUT / "c" / f"{i}_{j}.bin").write_bytes(blob)
    return i, j, len(blob), len(bs)


def main():
    t0 = time.time()
    B = pickle.loads((WORK / "buildings2.pkl").read_bytes())
    # Overwrite in place: a running dev server loses track of files that are
    # deleted and recreated. Stale files are removed at the end.
    (OUT / "c").mkdir(parents=True, exist_ok=True)
    (OUT / "far").mkdir(exist_ok=True)
    gdir = WORK / ("ground_flat" if FLAT else "ground")
    have = {tuple(map(int, p.stem.split("_"))) for p in gdir.glob("*.npz")}
    cell, far = {}, {}
    for b in B:
        c = b["poly"].centroid
        i = int((c.x - CX0) // CHUNK)
        j = int((CY1 - c.y) // CHUNK)
        if (i, j) not in have:
            continue
        b["ch"] = j * NCX + i
        cell.setdefault((i, j), []).append(b)
        if not (b["style"] in (0, 15) and b["h"] < 6):
            far.setdefault((i // FAR, j // FAR), []).append(b)
    with mp.get_context("spawn").Pool(4, initializer=init, initargs=(FLAT,)) as pool:
        res = pool.map(near, [(i, j, cell.get((i, j), [])) for i, j in sorted(have)], chunksize=8)
    log("near chunks", len(res), "bytes", sum(r[2] for r in res), f"{time.time()-t0:.0f}s")
    fars = []
    for (I, J), bs in sorted(far.items()):
        cx, cy = CX0 + (I + 0.5) * FAR * CHUNK, CY1 - (J + 0.5) * FAR * CHUNK
        A = pack_buildings(bs, cx, cy, FLAT, far=True)
        blob = pack(A, {"I": I, "J": J, "cx": cx, "cz": -cy})
        (OUT / "far" / f"{I}_{J}.bin").write_bytes(blob)
        fars.append([I, J, len(blob), len(bs)])
    log("far tiles", len(fars), "bytes", sum(f[2] for f in fars))
    # Overview: class ids at 2 m per pixel for the far ground and the maps.
    full = np.zeros((NCY * 512, NCX * 512), np.uint8)
    for i, j in have:
        full[j * 512: j * 512 + 512, i * 512: i * 512 + 512] = np.load(gdir / f"{i}_{j}.npz")["ras"]
    for b in B:
        c = shapely.get_coordinates(b["poly"].exterior)
        q = np.stack([(c[:, 0] - CX0) * 2, (CY1 - c[:, 1]) * 2], 1)
        cv2.fillPoly(full, [np.round(q * 16).astype(np.int32)], K.BUILDING, shift=4)
    small = full[2::4, 2::4]
    ov = {"cls": small.ravel()}
    if not FLAT:
        ov["hgt"] = overview_heights().ravel()
    outer = np.load(WORK / "outer.npy")
    ov["outer"] = np.where(outer == 1, K.LAKE, K.CITY).astype(np.uint8).ravel()
    (OUT / "overview.bin").write_bytes(pack(ov, {"on": outer.shape[0], "ohalf": OUTER_HALF, "ores": OUTER_RES, "w": small.shape[1], "h": small.shape[0], "res": 2, "hw": NCX * 32 + 1, "hh": NCY * 32 + 1, "hres": 8}))
    man = dict(
        stage=STAGE, flat=FLAT, origin=dict(lat=LAT0, lon=LON0), chunk=CHUNK, x0=CX0, z0=-CY1, nx=NCX, nz=NCY, far=FAR,
        play=[[x, -y] for x, y in PLAY], chunks=[list(r) for r in res], fars=fars, overview=dict(w=small.shape[1], h=small.shape[0], res=2.0),
        counts=dict(buildings=sum(r[3] for r in res), lidar=sum(b["hsrc"] == "lidar" for b in B)),
        maxTop=round(max(b["gmed"] + b["h"] for b in B if "ch" in b), 1),
    )
    (OUT / "manifest.json").write_text(json.dumps(man, separators=(",", ":")))
    keep = {OUT / "c" / f"{r[0]}_{r[1]}.bin" for r in res} | {OUT / "far" / f"{f[0]}_{f[1]}.bin" for f in fars}
    for p in [*(OUT / "c").iterdir(), *(OUT / "far").iterdir()]:
        if p not in keep:
            p.unlink()
    tot = sum(p.stat().st_size for p in OUT.rglob("*") if p.is_file())
    log(f"public/data {tot/1e6:.1f} MB, buildings {man['counts']}, {time.time()-t0:.0f}s")


def overview_heights():
    """Far terrain: heights every 8 m in centimetres."""
    x0, y1, res = np.load(WORK / "dem_meta.npy")
    dem = Grid(np.load(WORK / "dem.npy", mmap_mode="r"), x0, y1, res)
    gx, gy = np.meshgrid(CX0 + np.arange(NCX * 32 + 1) * 8.0, CY1 - np.arange(NCY * 32 + 1) * 8.0)
    return cm(dem.bilinear(gx, gy))


if __name__ == "__main__":
    main()
