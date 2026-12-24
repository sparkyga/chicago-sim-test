"""Single moves: a piece of a recording as it was, with feet that stand where they stand.

Every contact of a foot with the ground is found from its speed and height. The place it stood on is fixed, heel and ball roll and
pivot around it, and the way through the air is bent so that it starts and ends there.
"""
import numpy as np
from moves_fit import *
from moves_gait import SCALE, signs, step


@lru_cache(None)
def pace(actor):
    """How much farther the legs of an actor walk than the recorded path says, and how high the hips are for the floor.
    The fit gave everybody the same legs but left the path as it was."""
    from moves_gait import loop
    c, a, b = PLAIN[actor]
    T = Take(c, a, b)
    d = np.linalg.norm((T.mid()[T.cut[1]] - T.mid()[T.cut[0]])[[0, 2]])
    if d > 1.8:
        try:
            A = loop([(c, a, b)])
            return float(np.clip(A["v"] * A["D"] / A["go"], 0.95, 1.25))
        except AssertionError:
            pass
    return 1.12


def runs(mask):
    """Pieces [a, b) of a row where it is true."""
    d = np.diff(np.concatenate([[0], np.asarray(mask, int), [0]]))
    return list(zip(np.flatnonzero(d == 1), np.flatnonzero(d == -1)))


def close(mask, gap, least):
    """Fill short holes, then drop short pieces."""
    m = np.array(mask, bool)
    for a, b in runs(~m):
        if b - a < gap and a > 0 and b < len(m):
            m[a:b] = True
    for a, b in runs(m):
        if b - a < least:
            m[a:b] = False
    return m


class Piece:
    """One move, solved for our skeleton. `hips` and `q` in the frame of `root` (x, z, yaw per moment)."""


def piece(name, t0, t1, rate=1.0, mirror=False, still=None, face=None, hz=9.0, slow=0.42, low=0.065, feet=True, hold=(), air=(), floor=None, keep_y=False, scale=1.0, tall=None, reach=(), meet=None, anchor=None, shoulders=0.0, shiver=0.0):
    """
    still   the move stays on the spot: the frame does not travel    face    which way the figure faces at the start, degrees (0 = ahead)
    hz      cut-off of the smoothing                                 slow, low   a foot this slow (m/s) and this low (m) stands
    hold    contacts that were missed: (foot, from, to)              air     contacts that are none
    tall    how high the hips are when the figure stands straightest (else as recorded)
    reach   hands that must be somewhere: (side, bone, point in its frame, from, there, leaving, gone[, where the elbow points in the frame of the chest])
    meet    palms that meet: how far each wrist stays from the middle then      anchor  "end": the figure stands on its spot at the end
    """
    T = Take(name, t0, t1, rate, mirror)
    K, dt = neutral(name[:3]), T.dt
    o, m = straight(T), T.mid()
    n, (a, b) = len(m), T.cut
    actor = name[:3]
    go = pace(actor) * scale
    lp = lambda v, f=hz: lowpass(v, dt, f)
    o = {k: R.from_quat(lp(signs(r.as_quat()), hz if k[:4] not in ("foot", "toeR", "toeL") else hz * 1.3)) for k, r in o.items()}
    # Path of the hips on the ground, in our size, and the ankles from it.
    mid = np.stack([lp((m[:, 0] - m[a, 0]) * SCALE * go), m[:, 1] * SCALE, lp((m[:, 2] - m[a, 2]) * SCALE * go)], -1)
    mid[:, 1] = lp(mid[:, 1])
    ank = {s: lp((T.p[:, SIDE[s]["ankle"]] - m) * SCALE, hz * 1.4) + mid for s in "RL"}
    # Contacts.
    V = lambda v: np.linalg.norm(np.gradient(v, dt, axis=0), axis=1)
    on, pit, yaw = {}, {}, {}
    flat_y = {s: K["y" + s] * SCALE for s in "RL"}
    heights = np.concatenate([ank[s][:, 1] - flat_y[s] for s in "RL"])
    base = np.percentile(heights, 4) if floor is None else floor
    slowly = gaussian_filter1d(heading(o["hips"]), 0.1 / dt, mode="nearest")
    for s in "RL":
        pit[s], yw, _ = pitch_of(turn(-slowly) * o["foot" + s])
        pit[s], yaw[s] = np.unwrap(pit[s]), slowly + yw
        h, l = ank[s] + o["foot" + s].apply(HEEL), ank[s] + o["foot" + s].apply(BALL)
        y0 = flat_y[s] - ANKLE + base
        sp = np.minimum(np.where(h[:, 1] - y0 < low, V(h), 9), np.where(l[:, 1] - y0 < low, V(l), 9))
        ok = close(sp < slow, 0.07 / dt, 0.09 / dt) if feet else np.zeros(n, bool)
        for w, x, y in hold:
            if w == s:
                ok[max(0, a + int(x / dt)):a + int(y / dt) + 1] = True
        for w, x, y in air:
            if w == s:
                ok[max(0, a + int(x / dt)):a + int(y / dt) + 1] = False
        on[s] = ok
    # The floor under each contact, and the level it makes: recorded floors slope and drift.
    pts = []
    for s in "RL":
        for x, y in runs(on[s]):
            q = np.abs(pit[s][x:y]) < 0.2
            v = ank[s][x:y, 1][q] if q.any() else ank[s][x:y, 1] - standing(pit[s][x:y], 0)[:, 1]
            pts.append(((x + y) / 2, float(np.median(v)) - flat_y[s], s, x, y))
    if pts and not keep_y:
        pts.sort()
        xs, ys = np.array([p[0] for p in pts]), np.array([p[1] for p in pts])
        drift = gaussian_filter1d(np.interp(np.arange(n), xs, ys), 0.25 / dt, mode="nearest")
    else:
        drift = np.full(n, base)
    # Hips: as high over the floor as recorded, in the measure of our legs.
    H = mid.copy()
    H[:, 1] = (mid[:, 1] - drift) * riding(actor)
    if tall:
        H[:, 1] += tall - np.percentile(H[a:b + 1, 1], 85)
    A = Piece()
    A.f, A.g, A.toe, A.on = {}, {}, {}, {}
    for s, sg in (("R", 1), ("L", -1)):
        lateral = o["hips"].apply([0, 0, sg])
        # Our hips are narrower than theirs: the feet come in by as much.
        raw = ank[s] - lateral * (0.1215 * SCALE - HALF) * [1, 0, 1]
        raw[:, 1] += ANKLE - flat_y[s] - drift
        F, P, Y = raw.copy(), pit[s].copy(), yaw[s].copy()
        toe = pitch_of(o["foot" + s].inv() * o["toe" + s])[0]
        B_ = np.clip(toe, -0.1, 0.9)
        rest = o["foot" + s]
        G = signs(rest.as_quat())
        marks = []
        for x, y in runs(on[s]):
            # Where it rests nearly level for a while it is level.
            p = P[x:y]
            quiet = (np.abs(np.gradient(gaussian_filter1d(p, 0.03 / dt), dt)) < 0.5) & (np.abs(p) < np.radians(16))
            if quiet.sum() * dt > 0.12:
                p = p - np.median(p[quiet])
            p = np.clip(soft(p, np.radians(3.0)), -1.35, 0.6)
            w = Y[x:y]
            if np.ptp(gaussian_filter1d(w, 0.05 / dt, mode="nearest")) < np.radians(14):
                w = np.full(y - x, float(np.median(w)))
            else:
                w = gaussian_filter1d(w, 0.05 / dt, mode="nearest")
            # Where the ball of the foot is; it turns on the ball.
            level_ = raw[x:y] - standing(p, w)
            ball = level_ + turn(w).apply(BALL * [1, 0, 1])
            q = np.exp(-np.abs(p) * 6) * np.clip(np.minimum(np.arange(y - x) + 1, y - x - np.arange(y - x)) / (0.05 / dt), 0.05, 1)
            spot = np.sum(ball * q[:, None], 0) / q.sum()
            high = 0.0
            if keep_y:
                high = spot[1] - ANKLE
            spot[1] = ANKLE + high
            f = spot - turn(w).apply(BALL * [1, 0, 1]) + standing(p, w)
            marks.append((x, y, f, p, w))
        # Fill in the contacts and bend the flights between them.
        prev = None
        qg = lambda p, w: (turn(w) * about(2, p)).as_quat()
        nodes = []
        for x, y, f, p, w in marks:
            F[x:y] = f
            g = qg(p, w)
            G[x:y] = g * np.where(np.sum(g * G[x:y], -1, keepdims=True) < 0, -1, 1)
            B_[x:y] = toes(p)
            nodes.append((x, y, f[0] - raw[x], f[-1] - raw[y - 1], rest[x].inv() * R.from_quat(g[0]), rest[y - 1].inv() * R.from_quat(g[-1])))
        edges = [(None, 0)] + [(nd, nd[1]) for nd in nodes]
        ends = [(nd, nd[0]) for nd in nodes] + [(None, n)]
        for (nd0, x), (nd1, y) in zip(edges, ends):
            if y <= x:
                continue
            u = (np.arange(x, y) - x + 1) / (y - x + 1)
            e0 = nd0[3] if nd0 else (nd1[2] if nd1 else np.zeros(3))
            e1 = nd1[2] if nd1 else e0
            k = step(u, 0, 1)[:, None]
            F[x:y] = raw[x:y] + e0 * (1 - k) + e1 * k
            r0 = nd0[5] if nd0 else (nd1[4] if nd1 else R.identity())
            r1 = nd1[4] if nd1 else r0
            c = R.from_rotvec(r0.as_rotvec() * (1 - k) + r1.as_rotvec() * k)
            G[x:y] = (rest[x:y] * c).as_quat()
            if nd0:
                j = min(y - x, int(0.12 / dt))
                B_[x:x + j] += (B_[max(0, x - 1)] - B_[x]) * (1 - step(np.arange(j) / max(1, j), 0, 1))
            if nd1:
                j = min(y - x, int(0.08 / dt))
                B_[y - j:y] += (toes(nd1 and marks[nodes.index(nd1)][3][:1])[0] - B_[y - 1]) * step((np.arange(j) + 1) / j, 0, 1)
        G = signs(G)
        r = R.from_quat(G)
        # Nothing goes through the floor.
        lowest = np.minimum(np.minimum(r.apply(HEEL)[:, 1], r.apply(BALL)[:, 1]), r.apply(TIP)[:, 1] + 0.07 * np.sin(B_)) + F[:, 1]
        F[:, 1] += np.maximum(0, gaussian_filter1d(np.maximum(0, -lowest), 0.015 / dt) + np.maximum(0, -lowest) * 0.5)
        A.f[s], A.g[s], A.toe[s] = F, r, B_
        A.on[s] = [((x - a) * dt, (y - 1 - a) * dt) for x, y, *_ in marks]
    if tall:  # the weight of someone who stands is over the middle of the feet
        mid_ = (A.f["R"] + A.f["L"]) / 2
        ahead = o["hips"].apply([1, 0, 0]) * [1, 0, 1]
        k = slice(a, b + 1)
        H -= ahead * (np.median(np.sum((H - mid_) * ahead, 1)[k]) - 0.045)
    # Legs that would have to be longer pull the hips down.
    if feet:
        for _ in range(3):
            need = np.zeros(n)
            for s, sg in (("R", 1), ("L", -1)):
                d = H + o["hips"].apply([0, 0, sg * HALF]) - A.f[s]
                flat = np.linalg.norm(d[:, [0, 2]], axis=1)
                need = np.maximum(need, d[:, 1] - np.sqrt(np.maximum(0.02, length(np.radians(5)) ** 2 - flat**2)))
            need = np.maximum(0, need)
            H[:, 1] -= np.maximum(gaussian_filter1d(need, 0.04 / dt), need * 0.6)
    if shoulders or shiver:
        for s, sg in (("R", 1), ("L", -1)):
            o["collar" + s] = o["collar" + s] * about(0, -sg * shoulders + 0 * T.t)
        for k in ("chest", "head", "upperR", "upperL"):
            f = 7.5 + 0.7 * len(k)
            o[k] = o[k] * R.from_rotvec(np.stack([np.sin(2 * np.pi * f * T.t + len(k)), np.sin(2 * np.pi * (f + 1.3) * T.t), 0.6 * np.sin(2 * np.pi * (f - 0.9) * T.t)], -1) * (shiver * (0.55 + 0.45 * np.sin(2 * np.pi * 0.9 * T.t)))[:, None])
    hands(o, H, T.t - T.t[a], reach, meet)
    w = dict(o)
    for s, sg in (("R", 1), ("L", -1)):
        w["thigh" + s], w["shin" + s], _ = knees(H + o["hips"].apply([0, 0, sg * HALF]), A.f[s], o["thigh" + s].apply([1, 0, 0]))
        w["foot" + s], w["toe" + s] = A.g[s], A.g[s] * about(2, A.toe[s])
    # The frame that travels.
    psi = heading(o["hips"])
    if still is None:
        still = np.linalg.norm((H[b] - H[a])[[0, 2]]) < 0.5 and abs(psi[b] - psi[a]) < 0.8
    if still:
        root = np.zeros((n, 3))
        k = slice(b - int(0.2 / dt), b + 1) if anchor == "end" else slice(a, b + 1)
        root[:, :2] = np.mean([A.f[s][k][:, [0, 2]].mean(0) for s in "RL"], 0)
        root[:, 2] = np.median(psi[k if anchor == "end" else slice(a, min(b, a + int(0.5 / dt)) + 1)])
    else:
        g = lambda v, sec: gaussian_filter1d(v, sec / dt, axis=0, mode="nearest")
        root = np.stack([g(H[:, 0], 0.12), g(H[:, 2], 0.12), g(psi, 0.12)], -1)
    if face is not None:
        root[:, 2] -= np.radians(face)
    # Everything as seen from the frame, and the frame from where it starts.
    q = turn(-root[:, 2])
    hips = q.apply(H - np.stack([root[:, 0], 0 * root[:, 0], root[:, 1]], -1))
    A.world = w
    A.hips, A.q = pack({k: q * r for k, r in w.items()}, hips)
    r0 = root[a].copy()
    d = turn(-r0[2]).apply(np.stack([root[:, 0] - r0[0], 0 * root[:, 0], root[:, 1] - r0[1]], -1))
    A.root = np.stack([d[:, 0], d[:, 2], root[:, 2] - r0[2]], -1)
    A.dt, A.cut, A.H = dt, (a, b), H
    # Cut to the piece that was asked for.
    A.t = np.arange(b - a + 1) * dt
    A.hips, A.q, A.root = A.hips[a:b + 1], A.q[a:b + 1], A.root[a:b + 1]
    return A


def hands(o, H, t, reach, meet):
    """Move hands to where they must be, by solving the arms again."""
    at = {"hips": H}
    for k, r in (("spine", "hips"), ("chest", "spine"), ("neck", "chest"), ("head", "neck")):
        at[k] = at[r] + o[r].apply(REST[B[k]])
    sho, wri = {}, {}
    for s in "RL":
        c = at["chest"] + o["chest"].apply(REST[B["collar" + s]])
        sho[s] = c + o["collar" + s].apply(REST[B["upper" + s]])
        wri[s] = sho[s] + o["upper" + s].apply([0, -UPPER, 0]) + o["fore" + s].apply([0, -FORE, 0])
    goal = dict(wri)
    pole = {s: o["upper" + s].apply([-1, 0, 0]) for s in "RL"}
    if meet is not None:
        v = {s: o["chest"].inv().apply(wri[s] - at["chest"]) for s in "RL"}
        gap = v["R"][:, 2] - v["L"][:, 2]
        k = gap < np.percentile(gap, 12)
        d = np.mean((v["R"] - v["L"])[k], 0) / 2
        for s, sg in (("R", 1), ("L", -1)):
            z = sg * v[s][:, 2]
            v[s] = np.stack([v[s][:, 0] - sg * d[0], v[s][:, 1] - sg * d[1], sg * (meet + z - np.percentile(z, 3))], -1)
            goal[s] = at["chest"] + o["chest"].apply(v[s])
            pole[s] = o["chest"].apply([-0.25, -1, sg * 0.55])
    for s, bone, p, t0, t1, t2, t3, *el in reach:
        k = (step(t, t0, t1) * (1 - step(t, t2, t3)))[:, None]
        goal[s] = goal[s] * (1 - k) + (at[bone] + o[bone].apply(p)) * k
        if el:
            pole[s] = pole[s] * (1 - k) + o["chest"].apply(el[0]) * k
    low = 0.05  # nor through the floor
    for s in "RL":
        under = np.minimum(goal[s][:, 1], goal[s][:, 1] + o["hand" + s].apply([0, -0.09, 0])[:, 1])
        if under.min() < low:
            goal[s] = goal[s] + np.stack([0 * t, gaussian_filter1d(np.maximum(0, low - under), 3), 0 * t], -1)
        elif meet is None and not any(q[0] == s for q in reach):
            continue
        rel = o["fore" + s].inv() * o["hand" + s]
        tw = 2 * np.arctan2(*(o["upper" + s].inv() * o["fore" + s]).as_quat()[:, [1, 3]].T)
        o["upper" + s], fore = arms(sho[s], goal[s], pole[s])
        o["fore" + s] = fore * about(1, np.clip(np.arctan2(np.sin(tw), np.cos(tw)), -0.8, 0.8))
        o["hand" + s] = o["fore" + s] * rel
        if meet is not None:  # palms to each other, fingers up and ahead
            o["hand" + s] = o["chest"] * about(2, np.radians(118) + 0 * t) * about(1, (1 if s == "R" else -1) * np.clip((v[s][:, 2] * (1 if s == "R" else -1) - meet) * 2.0, 0, 0.5))


@lru_cache(None)
def riding(actor):
    """How much higher our hips ride than the recorded ones in our size, from plain walking or standing."""
    from moves_gait import loop
    c, a, b = PLAIN[actor]
    T = Take(c, a, b)
    x, y = T.cut
    m = T.mid()
    d = np.linalg.norm((m[y] - m[x])[[0, 2]])
    K = neutral(actor)
    lows = []
    for s in "RL":
        an = T.p[x:y + 1, SIDE[s]["ankle"], 1]
        lows.append(np.percentile(an, 10) - K["y" + s])
    raw = (np.mean(m[x:y + 1, 1]) - np.mean(lows)) * SCALE
    if d > 1.8:
        try:
            return float(np.clip(np.mean(loop([(c, a, b)])["hips"][:, 1]) / raw, 1.03, 1.10))
        except AssertionError:
            pass
    return float(np.clip(0.917 / raw, 1.03, 1.10))
