"""Brings the finished chunks up to date with pipeline/today.json (made by renew_find.py): takes out what is gone, puts in what is new, lays grass and gravel
where nothing followed. Only what changes is written; everything else stays as it is, to the byte. Run it after write_chunks.py, and build_houses.py after it.

    renew.py [--from COMMIT]     takes the chunks as they were at that commit, so that it can be run again and again
"""
import gzip
import json
import struct
import subprocess
import sys
import zlib
from collections import defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import classes as K
import numpy as np
import shapely
import today
from binfmt import DT, pack
from common import CHUNK, CX0, CY1, NCX, OUT, log
from write_chunks import FAR, pack_buildings

ND = {v: np.dtype("<" + v) for v in DT.values()}
PER_B = ("bbase", "bgmed", "bh", "bstyle", "bseed", "bflag", "bfl", "byear", "bch")
PER_P = ("pz0", "pz1", "proof")


# What an empty lot looks like: its ground, and patches in it. Kinds as in today.json, seen in the photo of 2025.
LAND = {"green": (K.LAWN, 0), "bare": (K.GRASS, K.DIRT), "site": (K.DIRT, K.GRASS), "paved": (K.PARKING, 0)}


def load(raw):
    raw = gzip.decompress(raw) if raw[:2] == b"\x1f\x8b" else raw
    n = struct.unpack("<I", raw[4:8])[0]
    head = json.loads(raw[8:8 + n])
    return {k: np.frombuffer(raw, ND[t], c, 8 + n + o).copy() for k, (t, o, c) in head["a"].items()}, head["m"]


def pieces(A):
    """The building block of a chunk or a far tile, one entry a building."""
    xy, vf, roof = A["vxy"].reshape(-1, 2), A.get("vf"), A["roof"].reshape(-1, 8)
    out = []
    for b in range(len(A["bh"])):
        p0, p1 = int(A["bp0"][b]), int(A["bp0"][b + 1])
        r0, r1 = int(A["pr0"][p0]), int(A["pr0"][p1])
        v0, v1 = int(A["rv0"][r0]), int(A["rv0"][r1])
        q = {k: A[k][b: b + 1] for k in PER_B if k in A} | {k: A[k][p0:p1] for k in PER_P}
        q.update(pr=np.diff(A["pr0"][p0: p1 + 1].astype(int)), rv=np.diff(A["rv0"][r0: r1 + 1].astype(int)), vxy=xy[v0:v1], roofs=roof[A["proof"][p0:p1][A["proof"][p0:p1] >= 0]])
        if vf is not None:
            q["vf"] = vf[v0:v1]
        out.append(q)
    return out


def join(L, like):
    """And back. `like`: the old arrays, for names, order and types."""
    cat = lambda k, d: np.concatenate([q[k] for q in L]) if L else np.zeros(0, d)
    run = lambda n: np.concatenate([[0], np.cumsum(n)]).astype(np.uint32)
    out, at = {}, 0
    proof = []
    for q in L:
        p = q["proof"].copy()
        p[p >= 0] = at + np.arange((p >= 0).sum())
        at += len(q["roofs"])
        proof.append(p)
    new = {"bp0": run([len(q["pz0"]) for q in L]), "pr0": run(cat("pr", int)), "rv0": run(cat("rv", int)), "vxy": cat("vxy", np.int16).ravel(), "roof": cat("roofs", np.float32).ravel(), "proof": np.concatenate(proof) if proof else np.zeros(0, np.int16)}
    for k in like:
        if k in new:
            out[k] = new[k].astype(like[k].dtype)
        elif k in PER_B or k in PER_P or k == "vf":
            out[k] = cat(k, like[k].dtype).astype(like[k].dtype)
        else:
            out[k] = like[k]
    return out


def one(b, cx, cy, far):
    A = pack_buildings([b], cx, cy, False, far=far)
    A["bch"] = A.get("bch", np.zeros(1, np.uint16))
    return pieces(A)[0]


def ring(q, scale):
    return q["vxy"][: q["rv"][0]].astype(float) * scale


def blobs(p, seed):
    """Patches of gravel in the grass of an empty lot, the same ones every time."""
    rnd = np.random.default_rng(seed)
    x0, y0, x1, y1 = p.bounds
    n = max(2, int(p.area / 45))
    out = []
    for _ in range(n):
        x, y, r = rnd.uniform(x0, x1), rnd.uniform(y0, y1), rnd.uniform(1.2, 2.9)
        a = np.sort(rnd.uniform(0, 2 * np.pi, 9))
        out.append(shapely.Polygon(np.stack([x + np.cos(a) * r * rnd.uniform(0.7, 1.3, 9), y + np.sin(a) * r * rnd.uniform(0.7, 1.3, 9)], 1)).buffer(0.25))
    return shapely.intersection(shapely.union_all(out), p.buffer(-0.4))


def ground(A, i, j, bare):
    """New ground where a house stood: what the houses hid was never made. `bare`: (outline, class or None for what the map has there)."""
    x0, y1 = CX0 + i * CHUNK, CY1 - j * CHUNK
    box = shapely.box(x0, y1 - CHUNK, x0 + CHUNK, y1)
    bare = [(shapely.intersection(p, box), k) for p, k in bare]
    bare = [(p, k) for p, k in bare if p.area > 0.5]
    if not bare or not len(A.get("gi", ())):
        return False
    s = CHUNK / 65535
    xy, gk, T = A["gxy"].reshape(-1, 2), A["gk"], A["gi"].reshape(-1, 3).astype(int)
    P = np.stack([x0 + xy[:, 0] * s, y1 - xy[:, 1] * s], 1)
    tri = shapely.polygons(P[T])
    tk = gk[T[:, 0]]
    cls = A["cls"].reshape(512, 512)
    tree = shapely.STRtree(tri)
    drop, add = set(), []
    for p, k in bare:
        ids = [q for q in tree.query(p, predicate="intersects") if q not in drop]
        if k is None:  # only where there is a hole
            hole = p.difference(shapely.union_all(tri[ids]).buffer(0.01)) if len(ids) else p
            over = [g for g, _ in add if g.intersects(p)]
            if over:  # what is left of triangles that were cut, and what was laid
                hole = hole.difference(shapely.union_all(over).buffer(0.01))
            for h in getattr(hole, "geoms", [hole]):
                if h.geom_type == "Polygon" and h.area > 0.3:
                    c = h.representative_point()
                    add.append((h, int(cls[min(511, int((y1 - c.y) * 2)), min(511, int((c.x - x0) * 2))]) or K.LAWN))
            continue
        hard = [q for q in ids if tk[q] in (*K.WATER, K.STREET, K.ALLEY, K.HIGHWAY, K.SIDEWALK, K.WALL, K.PAINT_WHITE, K.PAINT_YELLOW)]
        if hard:
            p = p.difference(shapely.union_all(tri[hard]).buffer(0.02))
        again = []
        for g, c in add:  # a neighbour has cut some of these triangles already: cut what is left of them
            if g.intersects(p) and g.intersection(p).area > 1e-4:
                r = g.difference(p)
                again += [(h, c) for h in getattr(r, "geoms", [r]) if h.geom_type == "Polygon" and h.area > 1e-3]
            else:
                again.append((g, c))
        add = again
        for q in ids:
            if q in hard or tri[q].intersection(p).area < 0.002:
                continue
            drop.add(q)
            for g in getattr(tri[q].difference(p), "geoms", [tri[q].difference(p)]):
                if g.geom_type == "Polygon" and g.area > 1e-3:
                    add.append((g, int(tk[q])))
        rest, spots = LAND[k]
        gravel = blobs(p, zlib.crc32(f"{p.centroid.x:.0f},{p.centroid.y:.0f}".encode())) if spots else shapely.Polygon()
        for g, kk in ((p.difference(gravel), rest), (gravel, spots)):
            add += [(h, kk) for h in getattr(g, "geoms", [g]) if h.geom_type == "Polygon" and h.area > 0.05]
        Y, X = np.mgrid[0:512, 0:512]
        a, b, c, d = p.bounds
        r0, r1, c0, c1 = max(0, int((y1 - d) * 2)), min(512, int((y1 - b) * 2) + 2), max(0, int((a - x0) * 2)), min(512, int((c - x0) * 2) + 2)
        gx, gy = x0 + (X[r0:r1, c0:c1] + 0.5) / 2, y1 - (Y[r0:r1, c0:c1] + 0.5) / 2
        m, g = shapely.contains_xy(p, gx, gy), shapely.contains_xy(gravel, gx, gy)
        cls[r0:r1, c0:c1][m] = np.where(g, spots or rest, rest)[m]
    if not add:
        return False
    # The ground follows the height grid at its corners only: no triangle longer than the 8 m of the others.
    cells = []
    for g, k in add:
        a, b, c, d = g.bounds
        if c - a < 8 and d - b < 8:
            cells.append((g, k))
            continue
        for u in np.arange(np.floor((a - x0) / 8) * 8 + x0, c, 8):
            for v in np.arange(np.floor((b - y1) / 8) * 8 + y1, d, 8):
                h = shapely.intersection(g, shapely.box(u, v, u + 8, v + 8))
                cells += [(q, k) for q in getattr(h, "geoms", [h]) if q.geom_type == "Polygon" and q.area > 1e-3]
    N, NK = [], []
    for g, k in cells:
        for t in shapely.get_parts(shapely.constrained_delaunay_triangles(g)):
            c = shapely.get_coordinates(t)[:3]
            if (c[1, 0] - c[0, 0]) * (c[2, 1] - c[0, 1]) - (c[2, 0] - c[0, 0]) * (c[1, 1] - c[0, 1]) < 0:
                c = c[::-1]
            N.append(c)
            NK.append(k)
    q = np.clip(np.round(np.stack([(np.array(N)[..., 0] - x0) / s, (y1 - np.array(N)[..., 1]) / s], -1)), 0, 65535).astype(np.uint32)
    keep = np.setdiff1d(np.arange(len(T)), list(drop))
    allq, allk = np.concatenate([xy[T[keep]].astype(np.uint32), q]).reshape(-1, 2), np.repeat(np.concatenate([tk[keep], np.array(NK, np.uint8)]), 3)
    key = (allq[:, 0].astype(np.uint64) << np.uint64(24)) | (allq[:, 1].astype(np.uint64) << np.uint64(8)) | allk.astype(np.uint64)
    uq, inv = np.unique(key, return_inverse=True)
    gxy = np.stack([(uq >> np.uint64(24)) & np.uint64(65535), (uq >> np.uint64(8)) & np.uint64(65535)], 1).astype(np.uint16)
    I = inv.reshape(-1, 3)
    v = gxy.astype(np.int64)
    a, b, c = v[I[:, 0]], v[I[:, 1]], v[I[:, 2]]
    I = I[(b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1]) < 0]
    A["gxy"], A["gk"], A["gi"] = gxy.ravel(), (uq & np.uint64(255)).astype(np.uint8), I.astype(np.uint16 if len(gxy) < 65536 else np.uint32).ravel()
    A["cls"] = cls.ravel()
    return True


def who(mid, seed, b, x, z):
    """The number of a house in its chunk: as it was made, or by its seed and place where the chunk was made anew."""
    if b[2] < len(mid) and mid[b[2]][0] == seed:
        return [b[2]]
    return [n for n, (s, u, v, _) in enumerate(mid) if s == seed and abs(u - x) < 9 and abs(-v - z) < 9]


def cells(a, b, c, d):
    """The chunks a box lies in."""
    return [(i, j) for i in range(int((a - CX0) // CHUNK), int((c - CX0) // CHUNK) + 1) for j in range(int((CY1 - d) // CHUNK), int((CY1 - b) // CHUNK) + 1)]


def spread(per, p, k):
    for ij in cells(*p.bounds):
        per[ij].append((p, k))


def fill(have, A_of):
    """The pits of 2017 filled: the height grid as it was in 2022, and the houses on it (those of today.json have been lifted already)."""
    hits, grid = [], {}
    get = lambda ij: A_of.setdefault(ij, None) or A_of.__setitem__(ij, load((OUT / "c" / f"{ij[0]}_{ij[1]}.bin").read_bytes())) or A_of[ij]
    for r in today.pits():
        for c, q, h in r["cells"]:
            grid[c, q] = max(h, grid.get((c, q), -9999))
            for i in {c // 128, (c - 1) // 128}:  # the edge belongs to both chunks
                for j in {q // 128, (q - 1) // 128}:
                    if (i, j) in have and 0 <= c - i * 128 <= 128 and 0 <= q - j * 128 <= 128:
                        A = get((i, j))[0]
                        k = (q - j * 128) * 129 + c - i * 128
                        A["hgt"][k] = max(h, A["hgt"][k])
        x, z = r["at"]
        for ij in cells(x - 60, -z - 60, x + 60, -z + 60):
            if ij in have:
                A = get(ij)[0]
                k = under_point(A, x - CX0 - (ij[0] + 0.5) * CHUNK, z + CY1 - (ij[1] + 0.5) * CHUNK, 0.01)
                if k is not None:
                    raise_(A, k, round(r["ground"] * 100))
                    hits.append(ij)
    log("houses lifted out of a pit", len(hits), "of", len(today.pits()))
    return grid


def under_point(A, x, z, scale):
    """The house of a chunk or a far tile that a point lies in."""
    xy, pt = A["vxy"].reshape(-1, 2), shapely.Point(x, z)
    for b in range(len(A["bh"])):
        r = int(A["pr0"][A["bp0"][b]])
        v = xy[int(A["rv0"][r]): int(A["rv0"][r + 1])]
        if v[:, 0].min() * scale <= x <= v[:, 0].max() * scale and v[:, 1].min() * scale <= z <= v[:, 1].max() * scale and shapely.Polygon(v * scale).buffer(0).contains(pt):
            return b


def raise_(A, b, g):
    d, p = g - int(A["bgmed"][b]), slice(int(A["bp0"][b]), int(A["bp0"][b + 1]))
    if d > 0:
        A["pz0"][p] = np.where(A["pz0"][p] == A["bgmed"][b], g, A["pz0"][p])
        A["bh"][b] -= d
        A["bgmed"][b] = g


def main():
    if "--from" in sys.argv:
        c = sys.argv[sys.argv.index("--from") + 1]
        subprocess.run(f"git checkout -q {c} -- public/data/c public/data/far public/data/overview.bin public/data/manifest.json", shell=True, check=True, cwd=OUT.parents[1])
    gone, new, lots = today.record()
    man = json.loads((OUT / "manifest.json").read_text())
    have = {(r[0], r[1]): r for r in man["chunks"]}
    cell = lambda x, z: (int((x - man["x0"]) // CHUNK), int((z - man["z0"]) // CHUNK))
    again = {b["id"]: b for b in new if b["id"][0] != "t"}
    out, todo = defaultdict(list), defaultdict(list)
    for g in gone:
        out[tuple(g["b"][:2])].append(g)
    for b in new:
        c = b["poly"].centroid
        b["cell"] = tuple(b["b"][:2]) if b["b"] else cell(c.x, -c.y)  # one that stood here before stays in its chunk
        b["ch"] = b["cell"][1] * NCX + b["cell"][0]
        todo[b["cell"]].append(b)
    solid = shapely.STRtree([b["poly"] for b in new])
    small = lambda st, h: st in (0, 15) and h < 6
    was = {}
    changed, miss, bare_all, taken = set(), 0, [], []
    A_of = {}
    for ij in sorted(set(out) | set(todo)):
        if ij in have:
            A_of[ij] = load((OUT / "c" / f"{ij[0]}_{ij[1]}.bin").read_bytes())
    for ij, (A, meta) in A_of.items():
        cx, cy = CX0 + (ij[0] + 0.5) * CHUNK, CY1 - (ij[1] + 0.5) * CHUNK
        L = pieces(A)
        mid = []
        for q in L:
            p = shapely.Polygon([(cx + x, cy - z) for x, z in ring(q, 0.01)])
            mid.append((int(q["bseed"][0]), p.centroid.x, p.centroid.y, p))
        kill = set()
        for g in out[ij]:
            k = who(mid, g["seed"], g["b"], *g["at"])
            if not k:
                miss += 1
                continue
            n = min(k, key=lambda n: abs(mid[n][1] - g["at"][0]) + abs(-mid[n][2] - g["at"][1]))
            kill.add(n)
            taken.append((ij, g["seed"], mid[n][1], mid[n][2]))
            bare_all.append((mid[n][3] if mid[n][3].is_valid else mid[n][3].buffer(0), g))
        put = {}
        fresh = []
        for b in todo[ij]:
            if b["id"] in again:
                k = who(mid, b["seed"], b["b"], *b["at"])
                if not k:
                    miss += 1
                    continue
                put[k[0]] = b
                was[b["id"]] = mid[k[0]][1:3]
            else:
                fresh.append(b)
        L = [one(put[n], cx, cy, False) if n in put else q for n, q in enumerate(L) if n not in kill] + [one(b, cx, cy, False) for b in fresh]
        A_of[ij] = (join(L, A), meta)
        changed.add(ij)
        have[ij][3] = len(L)
    log("chunks changed", len(changed), "houses not found", miss)
    # ---- the ground, the trees and the cars ----
    news = [b["poly"] for b in new]
    n_ground = 0
    per, holes = defaultdict(list), []
    for p, g in bare_all:
        rest = p
        hit = [news[q] for q in solid.query(p, predicate="intersects")]
        if hit:
            rest = p.difference(shapely.union_all(hit).buffer(0.05))
        if rest.is_empty or rest.area < 1:
            continue
        holes.append(rest)
    block, laid = {}, []
    for q in lots:
        if q["kind"] not in LAND or q["poly"].area > 9000:
            continue
        p = q["poly"].buffer(-0.05)
        if q["kind"] == "green":  # the rest of the lot is a garden already
            p = p.intersection(shapely.union_all([g for g, _ in bare_all if g.intersects(p)]).buffer(0.3))
        a, b, c, d = q["poly"].bounds
        for ij in cells(a, b, c, d):
            if ij in have:
                if ij not in block:
                    A = A_of[ij][0] if ij in A_of else load((OUT / "c" / f"{ij[0]}_{ij[1]}.bin").read_bytes())[0]
                    x, y = CX0 + (ij[0] + 0.5) * CHUNK, CY1 - (ij[1] + 0.5) * CHUNK
                    block[ij] = [shapely.Polygon([(x + u, y - v) for u, v in ring(h, 0.01)]).buffer(0.05) for h in pieces(A)]
                near = [h for h in block[ij] if h.intersects(p)]
                if near:
                    p = p.difference(shapely.union_all(near))
        for g in getattr(p, "geoms", [p]):
            if g.geom_type == "Polygon" and g.area > 4:
                spread(per, g, q["kind"])
                laid.append(g)
    done = shapely.STRtree(laid)
    for p in holes:  # what a house hid, but not where a whole lot was laid anew
        near = [laid[k] for k in done.query(p, predicate="intersects")]
        if near:
            p = p.difference(shapely.union_all(near))
        if p.area > 0.5:
            spread(per, p, None)
    for ij, L in per.items():
        if ij not in have:
            continue
        if ij not in A_of:
            A_of[ij] = load((OUT / "c" / f"{ij[0]}_{ij[1]}.bin").read_bytes())
        n_ground += ground(A_of[ij][0], *ij, L)
    log("chunks with new ground", n_ground)
    trees = cars = props = 0
    fresh_ = [b for b in new if b["id"] not in again]
    foot = shapely.STRtree([b["poly"].buffer(0.2) for b in fresh_])
    dug = shapely.STRtree([q["poly"].buffer(-0.6) for q in lots if q["kind"] == "site"])  # no tree outlives a building site
    for ij in list(A_of):
        A = A_of[ij][0]
        x0, y1 = CX0 + ij[0] * CHUNK, CY1 - ij[1] * CHUNK
        for kx, ky, rest in (("tx", "ty", ("th", "tr")), ("cx", "cy", ("ca", "cv")), ("px", "py", ("pt", "pa", "pv", "ph"))):
            if kx not in A or not len(A[kx]):
                continue
            pts = shapely.points(x0 + A[kx] * (CHUNK / 65535), y1 - A[ky] * (CHUNK / 65535))
            m = np.ones(len(pts), bool)
            if kx == "tx" and len(dug.geometries):
                m[np.unique(dug.query(pts, predicate="intersects")[0])] = False
            for t, h in zip(*foot.query(pts, predicate="intersects")):
                b = fresh_[h]
                edge = b["poly"].buffer(1.0, join_style="mitre").exterior
                q = edge.interpolate(edge.project(pts[t]))
                # A tree over a garage or beside an old house stands next to it. Where a new house was built it is gone.
                if kx == "tx" and (b["style"] == 0 or b["why"] == "missing before") and not len(foot.query(q, predicate="intersects")) and 0 < q.x - x0 < CHUNK and 0 < y1 - q.y < CHUNK:
                    A[kx][t], A[ky][t] = round((q.x - x0) * 65535 / CHUNK), round((y1 - q.y) * 65535 / CHUNK)
                else:
                    m[t] = False
            if m.all():
                continue
            trees += int((~m).sum()) if kx == "tx" else 0
            cars += int((~m).sum()) if kx == "cx" else 0
            props += int((~m).sum()) if kx == "px" else 0
            for k in (kx, ky, *rest):
                if k in A:
                    A[k] = A[k][m]
    log("trees", trees, "cars", cars, "things of the street", props, "that stood where a new house is")
    grid = fill(have, A_of)
    for ij, (A, meta) in A_of.items():
        blob = pack(A, meta)
        (OUT / "c" / f"{ij[0]}_{ij[1]}.bin").write_bytes(blob)
        have[ij][2] = len(blob)
    # ---- the city from afar ----
    fars = {(r[0], r[1]): r for r in man["fars"]}
    lost, put = defaultdict(list), defaultdict(list)
    for ij, seed, x, y in taken:
        lost[ij[0] // FAR, ij[1] // FAR].append((seed, x, y))
    for b in new:
        put[b["cell"][0] // FAR, b["cell"][1] // FAR].append(b)
    for IJ in sorted(set(lost) | set(put)):
        if IJ not in fars:
            continue
        f = OUT / "far" / f"{IJ[0]}_{IJ[1]}.bin"
        A, meta = load(f.read_bytes())
        cx, cy = meta["cx"], -meta["cz"]
        L = pieces(A)
        at = defaultdict(list)
        for n, q in enumerate(L):
            at[int(q["bseed"][0])].append((n, *ring(q, 0.02).mean(0)))
        def spot(seed, x, y):
            return next((n for n, u, v in at.get(seed, []) if abs(cx + u - x) < 14 and abs(cy - v - y) < 14), None)
        kill = {spot(*q) for q in lost[IJ]}
        swap, more = {}, []
        for b in put[IJ]:
            if b["cell"] not in have:
                continue
            n = spot(b["seed"], *was[b["id"]]) if b["id"] in was else None
            if small(b["style"], b["h"]):
                kill.add(n)
            elif n is not None:
                swap[n] = one(b, cx, cy, True)
            else:
                more.append(one(b, cx, cy, True))
        L = [swap.get(n, q) for n, q in enumerate(L) if n not in kill] + more
        blob = pack(join(L, A), meta)
        f.write_bytes(blob)
        fars[IJ][2:] = [len(blob), len(L)]
    for r in today.pits():
        x, z = r["at"]
        IJ = tuple(v // FAR for v in cells(x, -z, x, -z)[0])
        f = OUT / "far" / f"{IJ[0]}_{IJ[1]}.bin"
        if IJ in fars:
            A, meta = load(f.read_bytes())
            k = under_point(A, x - meta["cx"], z - meta["cz"], 0.02)
            if k is not None:
                raise_(A, k, round(r["ground"] * 100))
                blob = pack(A, meta)
                f.write_bytes(blob)
                fars[IJ][2] = len(blob)
    # ---- the map on the screen and the ground far away ----
    O, meta = load((OUT / "overview.bin").read_bytes())
    for (c, q), h in grid.items():
        if c % 4 == 0 and q % 4 == 0:
            k = q // 4 * meta["hw"] + c // 4
            O["hgt"][k] = max(h, O["hgt"][k])
    small_ = O["cls"].reshape(meta["h"], meta["w"])
    cls = {}
    def under(i, j):
        if (i, j) not in cls:
            A = A_of[i, j][0] if (i, j) in A_of else load((OUT / "c" / f"{i}_{j}.bin").read_bytes())[0]
            cls[i, j] = A["cls"].reshape(512, 512)
        return cls[i, j]
    def paint(p, f):
        a, b, c, d = p.bounds
        for r in range(max(0, int((CY1 - d) / 2)), min(meta["h"], int((CY1 - b) / 2) + 1)):
            for q in range(max(0, int((a - CX0) / 2)), min(meta["w"], int((c - CX0) / 2) + 1)):
                if shapely.contains_xy(p, CX0 + q * 2 + 1.25, CY1 - r * 2 - 1.25):
                    i, j = q // 128, r // 128
                    if (i, j) in have:
                        small_[r, q] = f(under(i, j)[(r % 128) * 4 + 2, (q % 128) * 4 + 2])
    for p, _ in bare_all:
        paint(p, lambda k: k)
    for p in news:
        paint(p, lambda k: K.BUILDING)
    O["cls"] = small_.ravel()
    (OUT / "overview.bin").write_bytes(pack(O, meta))
    man["counts"]["buildings"] = sum(r[3] for r in man["chunks"])
    (OUT / "manifest.json").write_text(json.dumps(man, separators=(",", ":")))
    log("done:", man["counts"])


if __name__ == "__main__":
    main()
