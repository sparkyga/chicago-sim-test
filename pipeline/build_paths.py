"""Park paths that lie across something else, in the finished tiles. Run it after build_walks.py; it gives the same when it is run again.

  lots    a path of the map goes on as a strip of gravel over the asphalt of a parking lot or a drive: there the asphalt goes through
  stone   a path between the stone steps and blocks of the shore is concrete, not gravel
  walk    gravel between a sidewalk and the curb, or on the strip between two roadways, is sidewalk
  yard    the same in the concrete or the pavers of a yard, a school or a square
  patch   a slab of sidewalk or paving that lies as a patch in the middle of a path is path
  sliver  a strip of lawn less than 0.9 m wide, or a scrap of less than 2 m2, between two pavings is paving
  things  lamps, benches, racks and baskets in the way on a path move beside it (always, it finds nothing more the second time)
  crumb   what the cuts leave over beside all this goes with it
paths.json has places that no rule finds: the new kind of the ground, then a ring of x, z in the world (only path, paving, slab and lawn change there), or x, z and a radius (only path).

  .venv/bin/python pipeline/build_paths.py [--again] [--time] [--dry: only count and write the places to stdout]"""
from __future__ import annotations

import json
import sys
from multiprocessing import Pool
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_walks as W
import classes as K
import numpy as np
import shapely
from binfmt import pack

LOT, STONE, KERB = (K.PARKING, K.SERVICE, K.LOT_PAINT), (K.ROCK, K.STEPS, K.PIER), (K.SIDEWALK, K.STREET, K.HIGHWAY)
HARD, GREEN = (K.PATH, K.PLAZA, K.PAVED, K.SIDEWALK), (K.LAWN, K.GRASS, K.MEADOW)
KINDS = tuple(dict.fromkeys((*HARD, *LOT, *STONE, *GREEN, *KERB)))
TO = (K.PATH, K.PARKING, K.PAVED, K.PLAZA, K.SIDEWALK)  # what something can turn into here
FROM = (K.PATH, K.PLAZA, K.PAVED, K.SIDEWALK, *GREEN)
STEMS = {0: 0.35, 3: 0.8, 7: 0.6, 8: 0.45}  # lamp, bench, rack, basket: the room they take, as in build/props.ts
WAYS = {K.PATH, K.TRAIL}
SOFT = {*GREEN, K.WOODS, K.FLOWERS, K.DIRT, K.PAVED, K.PLAZA, K.ROCK, K.SAND}
DONE = 1
S, X0, Z0, DATA = W.S, W.X0, W.Z0, W.DATA


def outline(ij):
    """All kinds of ground of a tile that matter here, in metres of the world; nothing where there is no path."""
    _m, a = W.read(DATA / "c" / f"{ij[0]}_{ij[1]}.bin")
    if K.PATH not in a["gk"]:
        return None
    t = a["gi"].reshape(-1, 3)
    k, c = a["gk"][t[:, 0]], (a["gxy"].reshape(-1, 2) * (S / 65535) + [X0 + ij[0] * S, Z0 + ij[1] * S])[t]
    tri = shapely.polygons(c)
    big, out = shapely.area(tri) > 1e-6, {}
    path = W.union(tri[big & (k == K.PATH)])
    about = path.buffer(6, quad_segs=2)
    shapely.prepare(about)
    big &= np.isin(k, KINDS)  # only what lies near a path
    big[big] = shapely.intersects(about, tri[big])
    for w in KINDS:
        if (big & (k == w)).any():
            out[w] = path if w == K.PATH else W.union(tri[big & (k == w)])
    return out


def touch(q, near):
    """Which share of the outline of q lies at `near`."""
    return q.boundary.intersection(near).length / max(q.length, 1e-6)


def look(job):
    """What changes in one block of tiles: pairs of the new kind and the ground."""
    (u, v, w, h), O = job
    box = shapely.box(u, v, w, h)
    O = [{k: g for k, g in ((k, shapely.clip_by_rect(o[k], u - 8, v - 8, w + 8, h + 8)) for k in o) if not g.is_empty} for o in O]
    of = lambda ks: W.union([p for o in O for k in ks if k in o for p in W.parts(o[k], 1e-4)])  # noqa: E731
    path, lots, stone, hard, green = of((K.PATH,)), of(LOT), of(STONE), of(HARD), of(GREEN)
    out = []

    def between(what, wide):
        """Path with `what` on both sides, up to twice `wide` across."""
        if what.is_empty or path.is_empty:
            return []
        near, seam = what.buffer(wide, join_style="mitre", mitre_limit=2).buffer(-wide, join_style="mitre", mitre_limit=2), what.buffer(0.04)
        return [q for q in W.parts(path.intersection(near), 0.3) if touch(q, seam) > 0.55]

    out += [("lots", K.PARKING, q) for q in between(lots, 2.6)]
    out += [("stone", K.PAVED, q) for q in between(stone, 3.6)]
    seam = of((K.SIDEWALK,)).buffer(0.04)
    out += [("walk", K.SIDEWALK, q) for q in between(of(KERB), 2.2) if touch(q, seam) > 0.12]
    one = {k: of((k,)) for k in HARD}
    yard = W.union([one[K.SIDEWALK], one[K.PLAZA], one[K.PAVED]])
    for q in between(yard, 2.2):
        at = q.boundary.buffer(0.04)
        out.append(("yard", max((K.SIDEWALK, K.PLAZA, K.PAVED), key=lambda k: one[k].intersection(at).area), q))
    done = W.union([q for _n, _k, q in out])  # crumbs that the cuts above leave beside what they changed
    if not done.is_empty:
        rim, all_ = done.buffer(0.04), W.union([done, yard, lots, stone]).buffer(0.04)
        rest = path.difference(done)
        thin = rest.difference(rest.buffer(-0.35).buffer(0.37))
        crumbs = [q for q in W.parts(rest, 0.02) if q.area < 9]
        for q in [*crumbs, *(q for q in W.parts(thin, 0.02) if not any(q.within(c.buffer(0.03)) for c in crumbs))]:
            if touch(q, rim) > 0.15 and touch(q, all_) > 0.6:
                at = q.buffer(0.06)
                out.append(("crumb", max(out, key=lambda o: o[2].intersection(at).area)[1], q))
    slab = of((K.SIDEWALK, K.PAVED))
    seam = path.buffer(0.04)
    out += [("patch", K.PATH, q) for q in W.parts(slab, 0.05) if q.area < 40 and touch(q, seam) > 0.6]
    seam = hard.buffer(0.04)
    thin = [q for q in W.parts(green.difference(green.buffer(-0.45).buffer(0.47)), 0.2) if touch(q, seam) > 0.8]
    scraps = [q for q in W.parts(green, 0.2) if q.area < 2 and touch(q, seam) > 0.8]
    for q in [*scraps, *(q for q in thin if not any(q.within(s.buffer(0.03)) for s in scraps))]:
        near = q.buffer(0.1)
        kinds = {k: one[k].intersection(near).area for k in HARD}
        best = max(kinds, key=kinds.get)
        out.append(("sliver", best if best in TO else K.PAVED, q))
    return [(n, k, q) for n, k, q in out if box.contains(q.representative_point())]


def things(ij):
    """Lamps, benches, baskets, signs and racks that stand in the way on a park path step to the nearest place beside it, up to 3 m off."""
    f = DATA / "c" / f"{ij[0]}_{ij[1]}.bin"
    m, a = W.read(f)
    if "px" not in a or not len(a["px"]):
        return []
    cls, q, out = a["cls"].reshape(512, 512), S / 65535, []
    x, z = a["px"] * q, a["py"] * q
    walls = shapely.STRtree([])
    if "rv0" in a and len(a["vxy"]):
        v = a["vxy"].reshape(-1, 2) * 0.01 + S / 2
        walls = shapely.STRtree([shapely.Polygon(v[i:j]).buffer(0) for i, j in zip(a["rv0"][:-1], a["rv0"][1:]) if j - i > 2])
    ring = [(np.cos(t), np.sin(t)) for t in np.arange(0, 2 * np.pi, np.pi / 8)]

    def at(u, v):
        return int(cls[int(v * 2), int(u * 2)]) if 0 <= u < S and 0 <= v < S else -1

    for k in np.flatnonzero(np.isin(a["pt"], list(STEMS))):
        r = STEMS[int(a["pt"][k])]
        if at(x[k], z[k]) not in WAYS or ij[0] * S + X0 + x[k] < -1700 and 640 < ij[1] * S + Z0 + z[k] < 690:  # The 606 is narrow and high, what stands there stands there
            continue
        # how far the path goes on in each direction: with two metres to pass on one side it stands well at the edge
        far = [next((d for d in np.arange(0.25, 4, 0.25) if at(x[k] + u * d, z[k] + v * d) not in WAYS), 4) for u, v in ring]
        if max(far) >= r + 2 and min(far) <= r + 0.6:
            continue
        for d in np.arange(0.5, 3.1, 0.25):
            good = []
            for u, v in ring:
                X, Z = x[k] + u * d, z[k] + v * d
                if all(at(X + r * c, Z + r * s) in SOFT for c, s in [(0, 0), *ring[::2]]) and np.sort(np.hypot(x - X, z - Z))[0 if d > 1 else 1] > 1 and not len(walls.query(shapely.Point(X, Z), predicate="dwithin", distance=r + 0.3)):
                    good.append((X, Z))
            if good:
                X, Z = good[0]
                out.append((int(a["pt"][k]), round(X0 + ij[0] * S + float(x[k]), 1), round(Z0 + ij[1] * S + float(z[k]), 1), round(X0 + ij[0] * S + float(X), 1), round(Z0 + ij[1] * S + float(Z), 1)))
                x[k], z[k] = X, Z
                a["px"][k], a["py"][k] = round(X / q), round(Z / q)
                break
        else:
            out.append((int(a["pt"][k]), round(X0 + ij[0] * S + float(x[k]), 1), round(Z0 + ij[1] * S + float(z[k]), 1)))
    if "--dry" not in sys.argv and any(len(o) > 3 for o in out):
        f.write_bytes(pack(a, m))
    return out


def clear():
    with Pool() as p:
        R = [r for l in p.map(things, [(c[0], c[1]) for c in W.man["chunks"]], 8) for r in l]
    print(f"things in the way on paths: {sum(len(r) > 3 for r in R)} moved, {sum(len(r) == 3 for r in R)} without a place")
    if "--dry" in sys.argv:
        print(json.dumps(R))


def main():
    m, ov = W.read(DATA / "overview.bin")
    dry = "--dry" in sys.argv
    if m.get("paths") == DONE and "--again" not in sys.argv and not dry:
        print("paths across something else: done before")
        return
    todo = [(c[0], c[1]) for c in W.man["chunks"]]
    W.WALKS = tuple(dict.fromkeys((*TO, *FROM)))
    with Pool() as p:
        O = dict(zip(todo, p.map(outline, todo, 8)))
        W.tick("outlines")
        near = lambda i, j: [O[i + a, j + b] for a in (-1, 0, 1) for b in (-1, 0, 1) if O.get((i + a, j + b))]  # noqa: E731
        jobs = [((X0 + i * S, Z0 + j * S, X0 + i * S + S, Z0 + j * S + S), near(i, j)) for i, j in todo if O[i, j]]
        R = [r for l in p.map(look, jobs, 1) for r in l]
        W.tick("sorted")
        hand = Path(__file__).with_name("paths.json")
        for k, *ring in json.loads(hand.read_text()) if hand.exists() else []:
            if len(ring) == 3:  # the path within so many metres of a point
                about = shapely.Point(ring[:2]).buffer(ring[2])
                R += [("by hand", k, g) for o in O.values() if o for g in W.parts(o[K.PATH].intersection(about), 0.05)]
            else:
                R.append(("by hand", k, shapely.Polygon(np.reshape(ring, (-1, 2)))))
        for n in dict.fromkeys(r[0] for r in R):
            q = [r[2] for r in R if r[0] == n]
            print(f"{n}: {len(q)} places, {sum(g.area for g in q):.0f} m2")
        if dry:
            print(json.dumps([[n, int(k), *(round(float(c), 1) for c in g.representative_point().coords[0]), round(g.area, 1)] for n, k, g in R]))
            return
        areas = []  # no ground twice: what an earlier kind has, a later one leaves
        for w in W.WALKS:
            mine = []
            for g in (g for _n, k, g in R if k == w):
                for t in areas:
                    for c in t.query(g, predicate="intersects"):
                        g = g.difference(t.geometries[c].buffer(0.003))
                mine += W.parts(g, 0.01)
            areas.append(shapely.STRtree(mine))
        tiles = []
        for i, j in todo:
            box = shapely.box(X0 + i * S, Z0 + j * S, X0 + i * S + S, Z0 + j * S + S)
            mine = [W.union([c for k in a.query(box, predicate="intersects") for c in W.parts(a.geometries[k].intersection(box), 0)]) for a in areas]
            if sum(g.area for g in mine) > 0.05:
                tiles.append(((i, j), mine))
        done = p.map(W.repave, tiles, 2)
        W.tick("cut")
    far = ov["cls"].reshape(m["h"], m["w"])
    kinds = np.array(W.WALKS, np.uint8)
    for (i, j), b, _c, _n, _o, cls in done:
        (DATA / "c" / f"{i}_{j}.bin").write_bytes(b)
        part = far[j * 128:j * 128 + 128, i * 128:i * 128 + 128]
        n = np.stack([(cls.reshape(128, 4, 128, 4) == w).sum((1, 3)) for w in kinds])
        on = np.isin(part, kinds) & (n.sum(0) > 0)
        part[on] = kinds[n.argmax(0)][on]
    (DATA / "overview.bin").write_bytes(pack(ov, {**m, "paths": DONE}))
    print(f"{sum(d[2] for d in done):.0f} m2 changed in {len(done)} tiles, {sum(d[3] for d in done)} triangles there are {sum(d[4] for d in done)} now")


if __name__ == "__main__":
    main()
    clear()
