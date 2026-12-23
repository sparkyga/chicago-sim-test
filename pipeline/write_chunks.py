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
from scipy import ndimage as ndi
from common import CHUNK, CX0, CY1, LAT0, LON0, NCX, NCY, OUT, OUTER_HALF, OUTER_RES, PLAY, WORK, Grid, chunk_box, footprint, log

STAGE = int(sys.argv[sys.argv.index("--stage") + 1]) if "--stage" in sys.argv else 4
FLAT = STAGE == 1
FAR = 4  # far tiles are FAR x FAR chunks
G = {}


def init(flat, ponds=None):
    G["flat"], G["ponds"] = flat, ponds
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


def u16(v, lo):
    """Metres from a chunk edge as 16 bit fractions of the chunk."""
    return np.clip(np.round((np.asarray(v, float) - lo) * (65535 / CHUNK)), 0, 65535).astype(np.uint16)


def pond_map(have, gdir, dem):
    """Water level of every pond on a 2 m grid. The level comes from the ground around each spot, so a pond that lies
    along a slope follows it a little and never stands above its bank. One grid for the whole map: no steps at chunk borders."""
    n = int(CHUNK) // 2
    pond = np.zeros((NCY * n, NCX * n), bool)
    for i, j in have:
        pond[j * n: (j + 1) * n, i * n: (i + 1) * n] = np.load(gdir / f"{i}_{j}.npz")["ras"][1::4, 1::4] == K.POND
    lab, count = ndi.label(pond, np.ones((3, 3)))
    R, off = 10, np.stack(np.meshgrid(np.arange(-10, 11), np.arange(-10, 11)), -1).reshape(-1, 2)
    off = off[np.hypot(*off.T) <= R]
    level = np.zeros(pond.shape, np.float32)
    for q, box in enumerate(ndi.find_objects(lab), 1):
        m = np.pad(lab[box] == q, R)
        r, c = np.nonzero(m)
        y, x = CY1 - (r - R + box[0].start + 0.5) * 2, CX0 + (c - R + box[1].start + 0.5) * 2
        h = np.full(m.shape, np.nan, np.float32)
        h[r, c] = dem.bilinear(x, y)
        v = np.concatenate([np.nanpercentile(h[r[k: k + 20000, None] + off[:, 1], c[k: k + 20000, None] + off[:, 0]], 20, axis=1) for k in range(0, len(r), 20000)])
        a = np.zeros(m.shape, np.float32)
        a[r, c] = v
        a = ndi.gaussian_filter(a, 5) / np.maximum(ndi.gaussian_filter(m.astype(np.float32), 5), 1e-6)
        level[r - R + box[0].start, c - R + box[1].start] = a[r, c]
    if count:
        idx = ndi.distance_transform_edt(~pond, return_distances=False, return_indices=True)
        level = level[tuple(idx)]
    log("ponds", count)
    return level


def pond_levels(d, x0, y1):
    """Water height per vertex. Lake and river are level 0; ponds keep their own."""
    wk, wxy = d["wk"], d["wxy"].astype(float) * (CHUNK / 65535)
    wy = np.zeros(len(wk), np.int16)
    out = {}
    if (wk == K.POND).any():
        P = Grid(G["ponds"], CX0, CY1, 2.0)
        m = wk == K.POND
        wy[m] = cm(P.bilinear(x0 + wxy[m, 0], y1 - wxy[m, 1]))
        u, v = np.meshgrid(x0 + np.arange(32) * 8.0 + 4, y1 - np.arange(32) * 8.0 - 4)
        out["pl"] = cm(P.bilinear(u, v)).ravel()
    out["wy"] = wy
    return out


def decks(ds, x0, y1):
    """Deck triangles, kerbs and outer edges that fall in one chunk."""
    if not ds:
        return {}
    xy = np.concatenate([q[0] for q in ds]).reshape(-1, 2)
    z = np.concatenate([q[1] for q in ds]).ravel()
    k = np.repeat(np.concatenate([q[2] for q in ds]), 3)
    th = np.concatenate([np.full(len(q[2]) * 3, q[6]) for q in ds])
    X, Y, Z = u16(xy[:, 0], x0), u16(y1 - xy[:, 1], 0), cm(z)
    key = (X.astype(np.uint64) << np.uint64(48)) | (Y.astype(np.uint64) << np.uint64(32)) | ((Z.astype(np.int64) + 32768).astype(np.uint64) << np.uint64(8)) | k.astype(np.uint64)
    _u, first, inv = np.unique(key, return_index=True, return_inverse=True)
    A = dict(dxy=np.stack([X, Y], 1)[first].ravel(), dz=Z[first], dk=k[first].astype(np.uint8), dt=th[first].astype(np.uint8),
             di=inv.astype(np.uint16 if len(first) < 65536 else np.uint32).ravel())
    for name, col in (("dkb", 3), ("de", 4)):
        E = np.concatenate([q[col] for q in ds])
        A[name + "x"] = np.stack([u16(E[:, 0], x0), u16(y1 - E[:, 1], 0), u16(E[:, 3], x0), u16(y1 - E[:, 4], 0)], 1).ravel()
        A[name + "z"] = np.stack([cm(E[:, 2]), cm(E[:, 5])], 1).ravel()
    A["dek"] = np.concatenate([q[5] for q in ds]).astype(np.uint8)
    A["det"] = np.concatenate([np.full(len(q[5]), q[6]) for q in ds]).astype(np.uint8)
    return A


def upright(xy, tri):
    """Drop slivers that the 4 mm coordinate grid folded over."""
    if not len(tri):
        return tri
    p = xy.astype(np.int64)
    a, b, c = p[tri[:, 0]], p[tri[:, 1]], p[tri[:, 2]]
    return tri[(b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1]) < 0]


def near(job):
    i, j, bs, X = job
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
        if p.exists() and len(d["wk"]):
            A.update(pond_levels(d, x0, y1))
        A.update(decks(X.get("decks"), x0, y1))
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        if X.get("rails"):
            R = X["rails"]
            A["t0"] = np.concatenate([[0], np.cumsum([len(r[0]) for r in R])]).astype(np.uint32)
            q = np.concatenate([r[0] for r in R])
            A["txy"] = np.stack([cm(q[:, 0] - cx), cm(-(q[:, 1] - cy))], 1).ravel()
            A["tz"] = cm(np.concatenate([r[1] for r in R]))
            A["tf"] = np.concatenate([r[2] for r in R]).astype(np.uint8)
        T = X.get("trees")
        if T is not None and len(T):
            A.update(tx=u16(T[:, 0], x0), ty=u16(y1 - T[:, 1], 0), th=np.clip(np.round(T[:, 2] * 5), 1, 255).astype(np.uint8), tr=np.clip(np.round(T[:, 3] * 20), 1, 255).astype(np.uint8))
        C = X.get("cars")
        if C is not None and len(C):
            A.update(cx=u16(C[:, 0], x0), cy=u16(y1 - C[:, 1], 0), ca=np.round(C[:, 2] / (2 * np.pi) * 256).astype(int).astype(np.uint8), cv=C[:, 3].astype(np.uint8))
        Q = X.get("props")
        if Q is not None and len(Q):
            A.update(px=u16(Q[:, 0], x0), py=u16(y1 - Q[:, 1], 0), pt=Q[:, 2].astype(np.uint8), pa=np.round(Q[:, 3] / (2 * np.pi) * 256).astype(int).astype(np.uint8), pv=np.clip(Q[:, 4], 0, 255).astype(np.uint8))
    A.update(pack_buildings(bs, (x0 + x1) / 2, (y0 + y1) / 2, flat))
    blob = pack(A, {"i": i, "j": j})
    (OUT / "c" / f"{i}_{j}.bin").write_bytes(blob)
    return i, j, len(blob), len(bs)


def by_chunk(x, y):
    return np.floor((np.asarray(x) - CX0) / CHUNK).astype(int), np.floor((CY1 - np.asarray(y)) / CHUNK).astype(int)


def split_extras(ras):
    """Assign decks, rails, trees, cars and furniture to chunks."""
    X = {}
    D = pickle.loads((WORK / "decks.pkl").read_bytes())
    THICK = dict(motorway=11, road=10, foot=4, steps=3, boardwalk=3, platform=4)  # decimetres
    RAIL = dict(motorway=2, road=1, foot=1, steps=1, boardwalk=3, platform=4)
    rt = shapely.STRtree([shapely.LineString(r["xy"]) for r in D["rails"] if r["el"].any()])
    OPEN = pickle.loads((WORK / "streets_open.pkl").read_bytes()) if (WORK / "streets_open.pkl").exists() else {}  # from build_streets.py
    for d in D["decks"]:
        c = d["tri"].mean(1)
        ti, tj = by_chunk(c[:, 0], c[:, 1])
        sets = []
        for e in (d["kerb"], d["edge"]):
            m = (e[:, :2] + e[:, 3:5]) / 2 if len(e) else np.zeros((0, 2))
            sets.append(by_chunk(m[:, 0], m[:, 1]))
        kind = np.where(d["drop"] > 0.45, RAIL[d["kind"]], 0)
        kind[OPEN.get((d["id"], len(kind)), [])] = 0  # the road goes on there
        if d["kind"] == "platform":  # open towards the track, railed elsewhere
            m = (d["edge"][:, :2] + d["edge"][:, 3:5]) / 2
            by_track = np.zeros(len(m), bool)
            by_track[np.unique(rt.query(shapely.points(m), predicate="dwithin", distance=2.7)[0])] = True
            kind = np.where(by_track, 4, 1)
        for i, j in {(int(a), int(b)) for a, b in zip(ti, tj)}:
            m = (ti == i) & (tj == j)
            k, e = [(q[0] == i) & (q[1] == j) for q in sets]
            X.setdefault((i, j), {}).setdefault("decks", []).append((d["tri"][m], d["z"][m], d["k"][m], d["kerb"][k], d["edge"][e], kind[e], THICK[d["kind"]]))
    for r in D["rails"]:
        xy, z = r["xy"], r["z"]
        m = (xy[1:] + xy[:-1]) / 2
        ti, tj = by_chunk(m[:, 0], m[:, 1])
        f = (r["el"][1:] & r["el"][:-1]).astype(np.uint8) | (2 if r["net"] == "metra" else 0)
        s = 0
        for q in range(1, len(m) + 1):
            if q == len(m) or ti[q] != ti[s] or tj[q] != tj[s]:
                X.setdefault((int(ti[s]), int(tj[s])), {}).setdefault("rails", []).append((xy[s: q + 1], z[s: q + 1], np.append(f[s:q], f[q - 1])))
                s = q
    P = pickle.loads((WORK / "props.pkl").read_bytes())
    roads = shapely.union_all([shapely.Polygon(t) for d in D["decks"] if d["kind"] in ("road", "motorway") for t in d["tri"]]).buffer(0.5)
    P["trees"] = P["trees"][~shapely.contains_xy(roads, P["trees"][:, 0], P["trees"][:, 1])]  # none on a bridge or below it
    P["trees"] = settle_trees(P["trees"], ras)
    for name in ("trees", "cars", "props"):
        a = P[name]
        ti, tj = by_chunk(a[:, 0], a[:, 1])
        o = np.lexsort((tj, ti))
        cuts = np.nonzero(np.diff(ti[o]) | np.diff(tj[o]))[0] + 1
        for g in np.split(o, cuts):
            if len(g):
                X.setdefault((int(ti[g[0]]), int(tj[g[0]])), {})[name] = a[g]
    return X, D, P


def settle_trees(T, ras):
    """The laser finds the top of a crown, which often hangs over the road. Move the trunk to the nearest lawn or curb,
    and leave out trees with none close by, such as gantries over an expressway."""
    road = np.isin(np.arange(48), (K.STREET, K.HIGHWAY, K.PAINT_WHITE, K.PAINT_YELLOW, K.PAINT_GREEN, K.TRAIL, K.RIVER, K.POND, K.LAKE))
    soft = np.isin(np.arange(48), (K.LAWN, K.GRASS, K.MEADOW, K.WOODS, K.DIRT, K.FLOWERS))
    firm = np.isin(np.arange(48), (K.SIDEWALK, K.PAVED, K.PLAZA))
    c, r = ((T[:, 0] - CX0) * 2).astype(int), ((CY1 - T[:, 1]) * 2).astype(int)
    h, w = ras.shape
    ok = (c >= 12) & (r >= 12) & (c < w - 12) & (r < h - 12)
    bad = np.nonzero(ok & road[ras[r.clip(0, h - 1), c.clip(0, w - 1)] % 48])[0]
    o = np.arange(-11, 12)
    dc, dr = np.meshgrid(o, o)
    d = np.hypot(dc, dr) / 2
    T, keep, moved = T.copy(), np.ones(len(T), bool), 0
    for i in bad:
        k = ras[r[i] - 11: r[i] + 12, c[i] - 11: c[i] + 12] % 48
        for kinds, reach in ((soft, 5.4), (firm, 3.4)):
            e = np.where(kinds[k], d, 99)
            m = int(e.argmin())
            if e.flat[m] <= reach:
                # a step further in, so that the trunk does not stand on the edge
                f = 1 + 0.6 / max(e.flat[m], 0.5)
                T[i, 0], T[i, 1] = CX0 + (c[i] + dc.flat[m] * f + 0.5) / 2, CY1 - (r[i] + dr.flat[m] * f + 0.5) / 2
                moved += 1
                break
        else:
            keep[i] = False
    log("trees moved off the road", moved, "left out", int((~keep).sum()))
    return T[keep]


def main():
    t0 = time.time()
    B = pickle.loads((WORK / "buildings2.pkl").read_bytes())
    # Overwrite in place: a running dev server loses track of files that are
    # deleted and recreated. Stale files are removed at the end.
    (OUT / "c").mkdir(parents=True, exist_ok=True)
    (OUT / "far").mkdir(exist_ok=True)
    gdir = WORK / ("ground_flat" if FLAT else "ground")
    have = {tuple(map(int, p.stem.split("_"))) for p in gdir.glob("*.npz")}
    full = np.zeros((NCY * 512, NCX * 512), np.uint8)
    for i, j in have:
        full[j * 512: j * 512 + 512, i * 512: i * 512 + 512] = np.load(gdir / f"{i}_{j}.npz")["ras"]
    X, D, P = ({}, None, None) if FLAT else split_extras(full)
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
    x0, y1, dres = np.load(WORK / "dem_meta.npy")
    ponds = None if FLAT else pond_map(sorted(have), gdir, Grid(np.load(WORK / "dem.npy", mmap_mode="r"), x0, y1, dres))
    with mp.get_context("spawn").Pool(4, initializer=init, initargs=(FLAT, ponds)) as pool:
        res = pool.map(near, [(i, j, cell.get((i, j), []), X.get((i, j), {})) for i, j in sorted(have)], chunksize=8)
    log("near chunks", len(res), "bytes", sum(r[2] for r in res), f"{time.time()-t0:.0f}s")
    if not FLAT:
        x0, y1, dres = np.load(WORK / "dem_meta.npy")
        gdem = Grid(np.load(WORK / "dem.npy", mmap_mode="r"), x0, y1, dres)
        (OUT / "far" / "decks.bin").write_bytes(far_decks(D))
    fars = []
    for (I, J), bs in sorted(far.items()):
        cx, cy = CX0 + (I + 0.5) * FAR * CHUNK, CY1 - (J + 0.5) * FAR * CHUNK
        A = pack_buildings(bs, cx, cy, FLAT, far=True)
        if P is not None:
            T = P["trees"]
            m = (np.abs(T[:, 0] - cx) < FAR * CHUNK / 2) & (np.abs(T[:, 1] - cy) < FAR * CHUNK / 2) & (T[:, 2] > 5)
            T = T[m]
            ti, tj = by_chunk(T[:, 0], T[:, 1])
            A.update(tx=np.round((T[:, 0] - cx) * 50).astype(np.int16), ty=np.round(-(T[:, 1] - cy) * 50).astype(np.int16), tg=cm(gdem.bilinear(T[:, 0], T[:, 1])),
                     th=np.clip(np.round(T[:, 2] * 5), 1, 255).astype(np.uint8), tr=np.clip(np.round(T[:, 3] * 20), 1, 255).astype(np.uint8), tc=(tj * NCX + ti).astype(np.uint16))
        blob = pack(A, {"I": I, "J": J, "cx": cx, "cz": -cy})
        (OUT / "far" / f"{I}_{J}.bin").write_bytes(blob)
        fars.append([I, J, len(blob), len(bs)])
    log("far tiles", len(fars), "bytes", sum(f[2] for f in fars))
    # Overview: class ids at 2 m per pixel for the far ground and the maps.
    for b in B:
        foot = b["poly"] if FLAT or b["custom"] else footprint(b)
        for p in getattr(foot, "geoms", [foot]):
            rings = [np.stack([(c[:, 0] - CX0) * 2, (CY1 - c[:, 1]) * 2], 1) for c in map(shapely.get_coordinates, (p.exterior, *p.interiors))]
            cv2.fillPoly(full, [np.round(q * 16).astype(np.int32) for q in rings], K.BUILDING, shift=4)
    for d in D["decks"] if D else []:
        for k in np.unique(d["k"]):
            q = np.stack([(d["tri"][d["k"] == k][..., 0] - CX0) * 2, (CY1 - d["tri"][d["k"] == k][..., 1]) * 2], -1)
            cv2.fillPoly(full, list(np.round(q * 16).astype(np.int32)), int({K.PAINT_WHITE: K.STREET, K.PAINT_YELLOW: K.STREET}.get(int(k), k)), shift=4)
    small = full[2::4, 2::4]
    ov = {"cls": small.ravel()}
    if not FLAT:
        ov["hgt"] = overview_heights().ravel()
        # Past the mapped area the lake goes on. Without it the water there would count as shallow.
        outer = np.load(WORK / "outer.npy")
        r, c = np.nonzero(small == 0)
        u = ((CX0 + (c + 0.5) * 2 + OUTER_HALF) / OUTER_RES).astype(int)
        v = ((OUTER_HALF - CY1 + (r + 0.5) * 2) / OUTER_RES).astype(int)
        whole = small.copy()
        whole[r, c] = np.where(outer[np.clip(v, 0, len(outer) - 1), np.clip(u, 0, len(outer) - 1)] == 1, K.LAKE, 0)
        ov["aux"] = aux_raster(whole, P["props"]).ravel()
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
    keep = {OUT / "c" / f"{r[0]}_{r[1]}.bin" for r in res} | {OUT / "far" / f"{f[0]}_{f[1]}.bin" for f in fars} | {OUT / "far" / "decks.bin"}
    for p in [*(OUT / "c").iterdir(), *(OUT / "far").iterdir()]:
        if p not in keep:
            p.unlink()
    tot = sum(p.stat().st_size for p in OUT.rglob("*") if p.is_file())
    log(f"public/data {tot/1e6:.1f} MB, buildings {man['counts']}, {time.time()-t0:.0f}s")


def far_decks(D):
    """All decks and elevated track beds as one light mesh for the distance."""
    P, C, I, N, n = [], [], [], [], 0
    for d in D["decks"]:
        t = d["tri"].reshape(-1, 2)
        q = np.column_stack([t[:, 0], d["z"].ravel(), -t[:, 1]])
        P.append(q)
        C.append(np.repeat(np.where(np.isin(d["k"], (K.PAINT_WHITE, K.PAINT_YELLOW)), K.STREET, d["k"]), 3))
        i, j = by_chunk(*d["tri"].mean(1).T)
        N.append(np.repeat(j * NCX + i, 3))
        I.append(np.arange(n, n + len(q)))
        n += len(q)
    for r in D["rails"]:
        xy, z = r["xy"][::3], r["z"][::3]
        el = r["el"][::3]
        if len(xy) < 2:
            continue
        d = np.gradient(xy, axis=0)
        d /= np.maximum(np.hypot(d[:, 0], d[:, 1]), 1e-6)[:, None]
        w = np.stack([-d[:, 1], d[:, 0]], 1) * 1.5
        inside = np.abs(xy).max(1) < 4080  # 16-bit coordinates stop at 4,096 m
        for k in np.nonzero(el[1:] & el[:-1] & inside[1:] & inside[:-1])[0]:
            a, b, c, e = xy[k] + w[k], xy[k] - w[k], xy[k + 1] - w[k + 1], xy[k + 1] + w[k + 1]
            q = np.array([[a[0], z[k], -a[1]], [b[0], z[k], -b[1]], [c[0], z[k + 1], -c[1]], [e[0], z[k + 1], -e[1]]])
            P.append(q)
            C.append(np.full(4, K.TIES))
            i, j = by_chunk((xy[k, 0] + xy[k + 1, 0]) / 2, (xy[k, 1] + xy[k + 1, 1]) / 2)
            N.append(np.full(4, j * NCX + i))
            I.append(np.array([0, 1, 2, 0, 2, 3]) + n)
            n += 4
    P, C, N, I = np.vstack(P), np.concatenate(C), np.concatenate(N), np.concatenate(I)
    q = np.round(P * [8, 32, 8]).astype(np.int32)
    ok = (N >= 0) & (N < NCX * NCY)
    N = np.where(ok, N, 0)
    key, first, inv = np.unique(np.column_stack([q, C, N]), axis=0, return_index=True, return_inverse=True)
    inv = inv.ravel()
    return pack({"pos": key[:, :3].astype(np.int16).ravel(), "k": key[:, 3].astype(np.uint8), "ch": key[:, 4].astype(np.uint16), "i": inv[I].astype(np.uint32)})


def aux_raster(cls2, props):
    """4 m raster: street-lamp light, distance from shore, and how open the water is
    (0 in harbors and lagoons, 255 on the open lake)."""
    n = NCX * 64
    lamp = props[props[:, 2] == 0]
    A = np.zeros((n, n), np.float32)
    x, y = (lamp[:, 0] - CX0) / 4 - 0.5, (CY1 - lamp[:, 1]) / 4 - 0.5
    ix, iy = np.round(x).astype(int), np.round(y).astype(int)
    for a in range(-6, 7):
        for b in range(-6, 7):
            u, v = ix + a, iy + b
            ok = (u >= 0) & (v >= 0) & (u < n) & (v < n)
            d2 = ((u - x) ** 2 + (v - y) ** 2) * 16
            np.add.at(A, (v[ok], u[ok]), (np.exp(-d2 / 78) * np.where(lamp[:, 4] > 0, 1.0, 0.75))[ok])
    lake = (cls2 == K.LAKE).astype(np.uint8)
    d = cv2.distanceTransform(lake, cv2.DIST_L2, 5) * 2
    d = d.reshape(n, 2, n, 2).mean((1, 3))
    # Open water: what survives an opening wider than any harbor or lagoon, joined to the lake.
    k = lambda m: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(m / 4) | 1, int(m / 4) | 1))
    w4 = cv2.copyMakeBorder((d > 1).astype(np.uint8), 80, 80, 80, 80, cv2.BORDER_REPLICATE)
    op = cv2.morphologyEx(w4, cv2.MORPH_OPEN, k(300))
    _, lab = cv2.connectedComponents(op)
    op = (lab == np.bincount(lab[op > 0]).argmax()).astype(np.uint8)
    op = cv2.dilate(op, k(90))[80:-80, 80:-80] * (d > 0)
    op = cv2.GaussianBlur(op.astype(np.float32) * 255, (0, 0), 5)
    return np.stack([np.clip(A * 200, 0, 255), np.clip(d * 4, 0, 255), op, np.full_like(op, 255)], -1).astype(np.uint8)


def overview_heights():
    """Far terrain: heights every 8 m in centimetres."""
    x0, y1, res = np.load(WORK / "dem_meta.npy")
    dem = Grid(np.load(WORK / "dem.npy", mmap_mode="r"), x0, y1, res)
    gx, gy = np.meshgrid(CX0 + np.arange(NCX * 32 + 1) * 8.0, CY1 - np.arange(NCY * 32 + 1) * 8.0)
    return cm(dem.bilinear(gx, gy))


if __name__ == "__main__":
    main()
