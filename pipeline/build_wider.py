"""Sidewalks at least a metre and a half wide, in the finished tiles. Run it after build_rounds.py; a second run changes nothing.

The curbs are drawn from the width of a street, the lawns and houses are surveyed: between the two there was sometimes only half a metre of sidewalk. Three things, by the list wider.json:
  pave   lawn beside such a sidewalk becomes sidewalk, up to WIDE from the curb
  back   where a house stands closer to the curb than FRONT, its corners step back to that line, never more than STEP: the survey of roofs and the curbs are both good to about a metre
  out    where neither is possible, the curb steps out into the parking lane, and no car parks there

  .venv/bin/python pipeline/build_wider.py [--find] [--dry]      15 seconds; --find makes the first two parts of wider.json anew (one minute, needs data/work, and the tiles as build_rounds.py leaves them); what is under `by hand` stays"""
from __future__ import annotations

import json
import sys
from multiprocessing import Pool
from pathlib import Path

import build_walks as W
import classes as K
import numpy as np
import shapely
from binfmt import pack
from build_walks import DATA, S, X0, Z0, man, parts, read, union

WIDE, FRONT, STEP, LEAST = 1.55, 1.4, 1.3, 1.25  # widened to; a house stands this far from the curb; it steps back so far at most; narrower than this is too narrow
REACH, FINE = 4.5, 20  # how far across one looks, steps in a metre
SOFT = (K.LAWN, K.GRASS, K.MEADOW, K.WOODS, K.FLOWERS, K.DIRT)
PAVED = [K.ALLEY, K.SERVICE, K.PARKING, K.SIDEWALK, K.PLAZA, K.PATH, K.TRAIL, K.STEPS, K.PIER, K.PAVED, K.DECK, K.BOARDWALK, K.PLATFORM, K.TACTILE]
ROADS = [k for k in K.LOW if k != K.WALL]
HOUSE = 255
LIST = Path(__file__).parent / "wider.json"
PER_CAR = ["cx", "cy", "ca", "cv"]


# ------------------------------------------------------------- the list --
def points():
    """A point every metre on the sidewalks of the map, with the way across: line, x, z, nx, nz."""
    import look
    from common import PLAY

    play, out = shapely.transform(shapely.Polygon(PLAY), lambda c: c * [1, -1]).buffer(10), []
    shapely.prepare(play)
    for n, (_w, g, _r, t, *_) in enumerate(look.load()[0]["lines"]):
        if t.get("footway") != "sidewalk" or t.get("tunnel") or t.get("bridge") or g.length < 4:
            continue
        g = shapely.transform(g, lambda c: c * [1, -1])
        if not play.intersects(g):
            continue
        d = np.arange(0.5, g.length, 1)
        p, a, b = (shapely.get_coordinates(shapely.line_interpolate_point(g, np.clip(e, 0, g.length))) for e in (d, d - 0.6, d + 0.6))
        u = (b - a) / np.maximum(np.hypot(*(b - a).T), 1e-6)[:, None]
        out.append(np.column_stack([np.full(len(d), n), p, -u[:, 1], u[:, 0]])[shapely.contains_xy(play, *p.T)])
    return np.concatenate(out)


def houses(a, i, j):
    at, v, out = [X0 + i * S + S / 2, Z0 + j * S + S / 2], a["vxy"].reshape(-1, 2) / 100, []
    for b in range(len(a["bstyle"])):
        for p in range(a["bp0"][b], a["bp0"][b + 1]):
            r = a["pr0"][p]
            if a["pz0"][p] < a["bgmed"][b] + 200 and a["rv0"][r + 1] - a["rv0"][r] > 2:
                out.append(shapely.make_valid(shapely.Polygon(v[a["rv0"][r]:a["rv0"][r + 1]] + at)))
    return out


def across(job):
    """What a tile has on the lines across: point, from, to, kind of ground, or a house."""
    (i, j), n, P = job
    if not len(n):
        return np.zeros((0, 4))
    _, a = read(DATA / "c" / f"{i}_{j}.bin")
    t, A = a["gi"].reshape(-1, 3), P[:, 1:3] - P[:, 3:] * REACH
    seg, tri = shapely.linestrings(np.stack([A, P[:, 1:3] + P[:, 3:] * REACH], 1)), shapely.polygons((a["gxy"].reshape(-1, 2) * (S / 65535) + [X0 + i * S, Z0 + j * S])[t])
    H, kinds = houses(a, i, j), a["gk"][t[:, 0]]
    out = []
    for G, k in ((tri, kinds), (np.array(H, object), np.full(len(H), HOUSE))):
        if len(G):
            s, h = shapely.STRtree(G).query(seg, predicate="intersects")
            g = shapely.intersection(seg[s], G[h])
            c, w = shapely.get_coordinates(g, return_index=True)
            d = ((c - A[s[w]]) * P[s[w], 3:]).sum(1)
            lo, hi = np.full(len(g), 99.0), np.full(len(g), -1.0)
            np.minimum.at(lo, w, d), np.maximum.at(hi, w, d)
            ok = hi - lo > 1e-3
            out.append(np.column_stack([n[s], lo, hi, k[h]])[ok])
    return np.concatenate(out)


def find():
    P = points()
    I, J = ((P[:, 1:3] - [X0, Z0]) // S).astype(int).T
    jobs = []
    for i, j in ((c[0], c[1]) for c in man["chunks"]):
        x, z = P[:, 1] - X0 - i * S, P[:, 2] - Z0 - j * S
        n = np.flatnonzero((x > -REACH) & (x < S + REACH) & (z > -REACH) & (z < S + REACH))
        jobs.append(((i, j), n, P[n]))
    with Pool() as pool:
        R = np.concatenate(pool.map(across, jobs, 4))
    R = R[np.lexsort((R[:, 3] == HOUSE, R[:, 0]))]  # houses lie over the ground
    at = np.searchsorted(R[:, 0], np.arange(len(P) + 1))
    size, mid = round(2 * REACH * FINE) + 1, round(REACH * FINE)
    a, b, kind = np.round(R[:, 1] * FINE).astype(int).tolist(), (np.round(R[:, 2] * FINE).astype(int) + 1).tolist(), R[:, 3].astype(int).tolist()
    code = np.zeros(256, np.uint8)  # 1 paving, 2 roadway, 3 lawn, 4 house
    code[PAVED], code[ROADS], code[list(SOFT)], code[HOUSE] = 1, 2, 3, 4
    code = bytes(code)
    pave, back, few = {}, {}, 0
    for n in range(len(P)):
        g = bytearray(size)
        for r in range(at[n], at[n + 1]):
            v = bytes([code[kind[r]]])
            g[a[r]:b[r]] = v * (b[r] - a[r])
        g = np.frombuffer(bytes(g[:size]), np.uint8)
        d = np.flatnonzero(np.diff(g, prepend=9, append=9))
        runs = [(int(u), int(v), int(g[u])) for u, v in zip(d, d[1:])]
        near = [r for r in runs if r[2] == 1 and r[0] - 1.6 * FINE < mid < r[1] + 1.6 * FINE]
        if near:
            u, v, _ = max(near, key=lambda r: r[1] - r[0])
        else:  # the line lies in the roadway, with lawn beside it
            edge = [(abs(p[1] - mid), p[1], s) for p, q in zip(runs, runs[1:]) for s in [1 if q[2] == 3 else -1] if {p[2], q[2]} == {2, 3} and abs(p[1] - mid) < 3 * FINE and (q if s > 0 else p)[1] - (q if s > 0 else p)[0] > 1.2 * FINE]
            if not edge:
                continue
            _, u, _s = min(edge)
            v = u
        if (v - u) / FINE >= LEAST:
            continue
        lo, hi = g[u - 1] if u else 0, g[v] if v < size else 0
        if 2 not in (lo, hi) or lo == hi:
            continue
        few += 1
        s, curb, far = (1, u, v) if lo == 2 else (-1, v, u)  # s: away from the street
        o = lambda e: e / FINE - REACH  # noqa: E731
        if (hi if s > 0 else lo) == 3:
            end = curb + s * round(WIDE * FINE)
            e = far
            while 0 < e < size and abs(e - curb) < (WIDE + 0.6) * FINE and g[e - (s < 0)] == 3:
                e += s
            pave[n] = (o(curb) - s * 0.05, o(e if abs(e - curb) < (WIDE + 0.6) * FINE else end), o(far))
        elif (hi if s > 0 else lo) == 4 and FRONT - (v - u) / FINE <= STEP:
            back[n] = (o(curb), o(curb) + s * FRONT)
    out = {}
    for name, D, least in (("pave", pave, 4), ("back", back, 2)):
        rows, run = [], []
        for n in [*sorted(D), 10**9]:
            if run and (n - run[-1] > 4 or P[n][0] != P[run[-1]][0] or abs(D[n][0] - D[run[-1]][0]) > 1.5):
                if len(run) >= least:
                    e = {m: D[m] for m in run}
                    ends = 2 if name == "pave" else 1
                    first, last = [m for m in range(run[0] - ends, run[0]) if m >= 0 and P[m][0] == P[run[0]][0]], [m for m in range(run[-1] + 1, run[-1] + 1 + ends) if m < len(P) and P[m][0] == P[run[0]][0]]
                    if name == "pave":  # one calm line, not a tooth at every metre, and at both ends back to how wide the walk was
                        w = np.array([D[m][1] - D[m][0] for m in run])
                        w = np.abs(np.pad(w, 4, mode="edge"))
                        w = np.lib.stride_tricks.sliding_window_view(np.lib.stride_tricks.sliding_window_view(w, 5).max(1), 5).mean(1)
                        t = np.sign(D[run[0]][1] - D[run[0]][0])
                        e = {m: (D[m][0], D[m][0] + t * float(v)) for m, v in zip(run, w)}
                    head, tail = ((D[run[q]][0], D[run[q]][2] if name == "pave" else D[run[q]][1]) for q in (0, -1))
                    L = [*((m, head) for m in first[:1]), *e.items(), *((m, tail) for m in last[-1:])]
                    side = [shapely.LineString([P[m][1:3] + P[m][3:] * w[q] for m, w in L]).simplify(0.06) for q in (0, 1)]
                    rows.append([[[round(float(c), 2) for c in p] for p in l.coords] for l in side])
                run = []
            if n < 10**9:
                run.append(n)
        out[name] = rows
    old = json.loads(LIST.read_text()) if LIST.exists() else {}
    out = {**out, "by hand": old.get("by hand", {"pave": [], "back": [], "out": []})}
    LIST.write_text(dump(out))
    print(f"{few} m of sidewalk narrower than {LEAST} m between the curb and a lawn or a house; wider.json: {len(out['pave'])} lawns to pave, {len(out['back'])} houses to step back")


def dump(d):
    row = lambda r: "  " + json.dumps(r, separators=(",", ":"))  # noqa: E731
    block = lambda l: "[" + ("\n" + ",\n".join(map(row, l)) + "\n" if l else "") + "]"  # noqa: E731
    return "{" + ",\n".join(f'"{k}": ' + (block(v) if isinstance(v, list) else "{" + ",\n".join(f'"{q}": {block(w)}' for q, w in v.items()) + "}") for k, v in d.items()) + "}\n"


# ------------------------------------------------------------- the tiles --
def ring(r):
    """The ground between two lines: the curb, and how far the sidewalk reaches."""
    return shapely.make_valid(shapely.Polygon([*r[0], *r[1][::-1]]))


def steps(a, i, j, B):
    """Corners of houses that stand between the curb and the line go to the line."""
    at = np.array([X0 + i * S + S / 2, Z0 + j * S + S / 2])
    v, n = a["vxy"].reshape(-1, 2) / 100 + at, 0
    for r in B:
        g, line = ring(r).buffer(0.02), shapely.LineString(r[1])
        x0, z0, x1, z1 = g.bounds
        c = np.flatnonzero((v[:, 0] > x0) & (v[:, 0] < x1) & (v[:, 1] > z0) & (v[:, 1] < z1))
        c = c[shapely.contains_xy(g, *v[c].T)]
        if len(c):
            p = shapely.points(v[c])
            to = shapely.get_coordinates(shapely.line_interpolate_point(line, shapely.line_locate_point(line, p)))
            go = np.hypot(*(to - v[c]).T) > 0.02
            v[c[go]] = to[go]
            n += int(go.sum())
        # A front whose corners both stand beyond the ends of the line steps back as a whole.
        way = np.subtract(r[1][len(r[1]) // 2], r[0][len(r[0]) // 2])
        way = way / np.hypot(*way)
        for p in range(len(a["pr0"]) - 1):
            for q in range(a["pr0"][p], a["pr0"][p + 1]):
                e = np.arange(a["rv0"][q], a["rv0"][q + 1])
                if not (v[e, 0].min() < x1 and v[e, 0].max() > x0 and v[e, 1].min() < z1 and v[e, 1].max() > z0):
                    continue
                for _ in range(8):
                    E = shapely.linestrings(np.stack([v[e], v[np.roll(e, -1)]], 1))
                    cut = shapely.intersection(E, g)
                    deep = np.array([shapely.hausdorff_distance(line, shapely.union(line, k)) if l > 0.3 else 0 for k, l in zip(cut, shapely.length(cut))])
                    m = int(deep.argmax())
                    if deep[m] < 0.06:
                        break
                    for k in (e[m], np.roll(e, -1)[m]):
                        if shapely.distance(line, shapely.Point(v[k])) > 0.03:
                            v[k] += way * deep[m]
                            n += 1
    a["vxy"] = np.round((v - at) * 100).astype(np.int16).ravel()
    return n


def curbs(a, box):
    """The curbs inside a box, in units of the tile, made anew from the triangles there, as build_ground.py makes them."""
    x0, z0, x1, z1 = box
    inside = lambda x, z: (x >= x0) & (x <= x1) & (z >= z0) & (z <= z1)  # noqa: E731
    sk = a["sk"].reshape(-1, 6).astype(np.int64)
    old = inside((sk[:, 0] + sk[:, 2]) / 2, (sk[:, 1] + sk[:, 3]) / 2)
    e = {}
    for g, k, t in ((a["gxy"], a["gk"], a["gi"]), (a["wxy"], a["wk"], a["wi"])):
        t, q = t.reshape(-1, 3), g.reshape(-1, 2).astype(np.int64)
        c = q[t]
        c = c[inside(c[..., 0], c[..., 1]).any(1)], k[t[:, 0]][inside(c[..., 0], c[..., 1]).any(1)]
        for p, w in zip(c[0].tolist(), c[1].tolist()):
            for m in range(3):
                e[(*p[m], *p[(m + 1) % 3])] = w
    lvl = lambda k: 0 if k in K.WATER else 1 if k in K.LOW else 2  # noqa: E731
    new = [[*c, k, e[(*c[2:], *c[:2])]] for c, k in e.items() if (*c[2:], *c[:2]) in e and lvl(k) > lvl(e[(*c[2:], *c[:2])]) and inside((c[0] + c[2]) / 2, (c[1] + c[3]) / 2)]
    a["sk"] = np.concatenate([sk[~old], np.array(new, np.int64).reshape(-1, 6)]).astype(np.uint16).ravel()


def tile(job):
    (i, j), pave, back, out = job
    f = DATA / "c" / f"{i}_{j}.bin"
    was, q, changed, more, less = f.read_bytes(), S / 65535, 0.0, 0, 0
    none, (_m, a) = shapely.Polygon(), read(f)

    def fresh(l, of, c=a["cls"].reshape(512, 512)):  # not done already, or only its edge is left
        v, u = np.nonzero(np.isin(c, of))
        return union([g for g in map(ring, l) if shapely.contains_xy(g, X0 + i * S + u * 0.5 + 0.25, Z0 + j * S + v * 0.5 + 0.25).any()]).intersection(box)

    box = shapely.box(X0 + i * S, Z0 + j * S, X0 + i * S + S, Z0 + j * S + S)
    for l, of in ((pave + back, (*SOFT, K.BUILDING)), (out, (*SOFT, *K.LOW))):
        G = union([g for g in shapely.get_parts(fresh(l, of)) if g.geom_type == "Polygon" and g.area > 0.05])
        if not G.is_empty:
            _, b, m2, t0, t1, _c = W.repave(((i, j), [G, none, none], of))
            if m2 > 0.05:
                f.write_bytes(b)
                changed, more = changed + m2, more + t1 - t0
    m, a = read(f)
    moved = gone = 0
    for _ in range(4):  # one line may lead on from another
        now = steps(a, i, j, back)
        moved += now
        if not now:
            break
    for r in out:
        g = ring(r)
        x0, z0, x1, z1 = g.bounds
        curbs(a, [round((c - o) / q) for c, o in zip((x0 - 1, z0 - 1, x1 + 1, z1 + 1), (X0 + i * S, Z0 + j * S) * 2)])
        # Nobody parks on it: a car is about five metres long and two wide.
        x, z, d = X0 + i * S + a["cx"] * q, Z0 + j * S + a["cy"] * q, a["ca"] / 256 * 2 * np.pi
        car = shapely.buffer(shapely.linestrings(np.stack([np.column_stack([x - np.cos(d) * 1.5, z + np.sin(d) * 1.5]), np.column_stack([x + np.cos(d) * 1.5, z - np.sin(d) * 1.5])], 1)), 1.05)
        keep = ~shapely.intersects(car, g)
        gone += int((~keep).sum())
        if not keep.all():
            for k in PER_CAR:
                a[k] = a[k][keep]
    if moved or out:
        f.write_bytes(pack(a, m))
    return changed, more, moved, gone, f.read_bytes() != was


def main():
    if "--find" in sys.argv:
        find()
    D = json.loads(LIST.read_text())
    rows = {k: D.get(k, []) + D["by hand"].get(k, []) for k in ("pave", "back", "out")}
    if "--dry" in sys.argv:
        return
    jobs = {}
    for k, l in rows.items():
        for r in l:
            x0, z0, x1, z1 = ring(r).bounds
            for i in range(int((x0 - X0) // S), int((x1 - X0) // S) + 1):
                for j in range(int((z0 - Z0) // S), int((z1 - Z0) // S) + 1):
                    jobs.setdefault((i, j), {"pave": [], "back": [], "out": []})[k].append(r)
    have = {(c[0], c[1]) for c in man["chunks"]}
    with Pool() as pool:
        R = pool.map(tile, [(ij, d["pave"], d["back"], d["out"]) for ij, d in sorted(jobs.items()) if ij in have], 2)
    print(f"{sum(r[0] for r in R):.0f} m2 more of sidewalk, {sum(r[1] for r in R)} triangles more, {sum(r[2] for r in R)} corners of houses stepped back, {sum(r[3] for r in R)} parked cars gone, {sum(r[4] for r in R)} tiles changed")


if __name__ == "__main__":
    main()
