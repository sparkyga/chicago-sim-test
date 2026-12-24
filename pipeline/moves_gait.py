"""Loops of walking and running: strides are laid over each other in step, averaged, and given clean feet.

The travel goes along +x while working. Someone who walks sideways faces another way; backwards is made from the film run in reverse.
"""
import numpy as np
from moves_fit import *

N = 240  # moments per stride while working
PHI = np.arange(N) / N
SCALE = LEG / CMU_LEG
TRUNK, ARMS = ("hips", "spine", "chest", "neck", "head", "collarR", "collarL"), ("upper", "fore", "hand")
FULL = ["hips", "spine", "chest", "neck", "head", *(k + s for s in "RL" for k in ("collar", *ARMS, "thigh", "foot", "toe"))]
SIDES = (("R", 1), ("L", -1))
FLIP = {"R": "L", "L": "R"}


def fourier(v, keep):
    """A periodic curve with its overtones faded out above `keep`."""
    f = np.fft.rfft(v, axis=0)
    k = np.arange(len(f))
    g = np.where(k <= keep, 1, np.where(k < keep * 2, 0.5 + 0.5 * np.cos(np.pi * (k - keep) / keep), 0))
    return np.fft.irfft(f * g.reshape(-1, *[1] * (v.ndim - 1)), len(v), axis=0)


def step(x, a, b):
    u = np.clip((np.asarray(x) - a) / (b - a), 0, 1)
    return u * u * (3 - 2 * u)


def peaks(x, gap):
    i = [k for k in range(1, len(x) - 1) if x[k] >= x[k - 1] and x[k] > x[k + 1]]
    out = []
    for k in sorted(i, key=lambda q: -x[q]):
        if all(abs(k - o) > gap for o in out) and x[k] > np.mean(x):
            out.append(k)
    return sorted(out)


def signs(q):
    """Neighbours in a row of quaternions on the same side."""
    q = q.copy()
    q[1:] *= np.cumprod(np.where(np.einsum("ij,ij->i", q[1:], q[:-1]) < 0, -1, 1))[:, None]
    return q


def strides(name, t0=None, t1=None, rate=1.0, mirror=False, back=False, bends=30, gap=0.35):
    """Every full stride of a piece of walking, from one right foot at its foremost to the next, as periodic curves along a straight line."""
    T = Take(name, t0, t1, rate, mirror)
    if back:
        n = len(T.p)
        T.p, T.w = T.p[::-1], {k: r[np.arange(n)[::-1]] for k, r in T.w.items()}
        T.bend, T.knee, T.off = ({s: v[::-1] for s, v in d.items()} for d in (T.bend, T.knee, T.off))
        T.cut = (n - 1 - T.cut[1], n - 1 - T.cut[0])
    a, b = T.cut
    m, o = T.mid(), straight(T)
    slow = gaussian_filter1d(m, 0.35 / T.dt, axis=0, mode="nearest")
    go = np.gradient(slow, axis=0)[:, [0, 2]]
    go /= np.linalg.norm(go, axis=1, keepdims=True) + 1e-9
    face = gaussian_filter1d(heading(o["hips"]), 0.35 / T.dt, mode="nearest")
    foremost, out = {}, []
    for s in "RL":
        d = (T.p[:, SIDE[s]["ankle"]] - m)[:, [0, 2]]
        foremost[s] = [k for k in peaks(gaussian_filter1d(np.sum(d * go, 1), 0.02 / T.dt), gap / T.dt) if a <= k <= b]
    for k0, k1 in zip(foremost["R"], foremost["R"][1:]):
        mid = [k for k in foremost["L"] if k0 < k < k1]
        if len(mid) != 1 or not 0.38 < (mid[0] - k0) / (k1 - k0) < 0.62 or abs(face[k1] - face[k0]) > np.radians(bends):
            continue
        ph = np.append(PHI, 1)
        i = np.interp(ph, [0, 0.5, 1], [k0, mid[0], k1])
        at = lambda v: np.stack([np.interp(i, np.arange(len(v)), c) for c in v.reshape(len(v), -1).T], -1).reshape(len(i), *v.shape[1:])
        P, M, f = at(T.p), at(m), at(face[:, None])[:, 0]
        # Take the bend out of the way.
        d = M[-1] - M[0]
        turned = turn(-(np.arctan2(-d[2], d[0]) + (f[-1] - f[0]) * (ph - 0.5)))
        v = turned.apply(np.gradient(M, axis=0))
        v = np.vstack([v[:1] * 0, np.cumsum((v[1:] + v[:-1]) / 2, 0)])
        S = {"D": (k1 - k0) * T.dt, "go": v[-1, 0] * SCALE}
        line = v[-1] * ph[:, None]
        S["m"] = (v - line) * SCALE
        S["m"][:, 1] += (np.mean(M[:, 1]) * SCALE) - S["m"][:, 1].mean()
        S["q"] = {k: turned * R.from_quat(at(signs(o[k].as_quat()))) for k in FULL}
        for s in "RL":
            S["a" + s] = turned.apply(P[:, SIDE[s]["ankle"]] - M) * SCALE
            S["off" + s] = at(T.off[s][:, None].astype(float))[:N, 0]
            S["k" + s] = at(T.knee[s][:, None])[:N, 0]
        out.append(S)
    return out


def other(S):
    """The same stride with left and right swapped, half a stride later."""
    roll = lambda v: np.roll(v[:N], -N // 2, axis=0)
    o = {"D": S["D"], "go": S["go"], "m": roll(S["m"]) * [1, 1, -1], "q": {}}
    for k in FULL:
        o["q"][k] = R.from_quat(roll(S["q"][k[:-1] + FLIP[k[-1]] if k[-1] in "RL" else k].as_quat()) * [-1, -1, 1, 1])
    for s in "RL":
        o["a" + s] = roll(S["a" + FLIP[s]]) * [1, 1, -1]
        o["off" + s], o["k" + s] = roll(S["off" + FLIP[s]]), roll(S["k" + FLIP[s]])
    return o


def blend(rows, w):
    """Mean of rows of rotations with weights, one per row or one per row and moment."""
    q = [r.as_quat()[:N] for r in rows]
    q = [v * np.where(np.sum(v * q[0], -1, keepdims=True) < 0, -1, 1) for v in q]
    return R.from_quat(sum(np.reshape(u, (-1, 1)) * v for u, v in zip(w, q)))


def average(L, W, sym=1.0, arms="L"):
    """One stride out of many. `sym` 1 makes both sides alike, 0 leaves the limp of the actor. Then both arms are the left one, which was recorded better."""
    n, W = len(L), np.array(W, float)
    if sym:
        L, W = L + [other(S) for S in L], np.concatenate([W * (1 - sym / 2), W * sym / 2])
    W /= W.sum()
    A = {k: sum(w * S[k] for w, S in zip(W, L)) for k in ("D", "go")}
    A["m"] = fourier(sum(w * S["m"][:N] for w, S in zip(W, L)), 14)
    # Moments at a limit of a joint count little where there are others, and are left out where there are none.
    A["off"], A["q"] = {}, {}
    for s in "RL":
        good = np.array([np.clip(1 - S["off" + s], 0, 1) for S in L])
        A["off"][s] = np.any([np.roll((good * W[:, None]).sum(0) < 0.3, j) for j in range(-6, 7)], 0)  # and a little around them
        g = np.where(A["off"][s], W[:, None], good * W[:, None] + 1e-6)
        g /= g.sum(0)
        A["a" + s] = fourier(sum(w[:, None] * S["a" + s][:N] for w, S in zip(g, L)), 14)
        k = sum(w * S["k" + s] for w, S in zip(g, L))
        i = np.flatnonzero(~A["off"][s])[::6]
        A["k" + s] = fourier(CubicSpline(np.append(i, i[0] + N), np.append(k[i], k[i[0]]), bc_type="periodic")(np.arange(N) + N * (np.arange(N) < i[0])), 9)
    for k in FULL:
        u = W
        if sym == 1 and arms and k[:-1] in ARMS:
            u = np.where((np.arange(2 * n) < n) == (k[-1] == arms), W, 0)
        A["q"][k] = blend([S["q"][k] for S in L], u)
    return A


def soft_q(r, keep):
    q = r.as_quat()
    q *= np.where(np.sum(q * q[0], -1, keepdims=True) < 0, -1, 1)
    return R.from_quat(fourier(q, keep))


def slope(v, D):
    return (np.roll(v, -1, 0) - np.roll(v, 1, 0)) * N / (2 * D)


def ring(x, a, b):
    """Is phase x between a and b, going up and around?"""
    return (x - a) % 1 < (b - a) % 1


def feet(A, run=False, duty=None, wide=0.055, lift=0.018, strike=None, bend=None, land=None, give=None, bob=None, rise=0.30, sway=None, toe_in=0.0, speed=None, roll=1.0, push=62, sink=0.0):
    """Give an averaged stride feet that stand, and legs that reach them.

    duty    part of the stride a foot is on the ground (found by itself)     wide   least distance of a foot from the middle line
    bend    of the straightest standing knee, degrees                        land   bend of the knee when the heel comes down
    give    bend of the knee after landing (walking)                         bob    rise and fall of the hips in metres (else what follows from the legs)
    roll    how much the heel comes down and the toes push off, 1 as recorded     push   how far up the heel is when a runner takes off, degrees
    sink    lower the hips of a runner by so much
    """
    D, X, q = A["D"], PHI, A["q"]
    bend, land = np.radians(bend if bend is not None else 22 if run else 6), np.radians(land if land is not None else 17 if run else 7)
    P = lambda c, u: np.interp((np.asarray(u) % 1) * N, np.arange(N + 1), np.append(c, c[0]))
    P3 = lambda c, u: np.stack([P(c[:, j], u) for j in range(3)], -1)
    raw = {}
    for s, _ in SIDES:
        at = 0 if s == "R" else 0.5
        a = A["a" + s] + A["m"] - [A["m"][:, 0].mean(), 0, 0]
        flat = ring(X, at + (0.09 if run else 0.12), at + (0.24 if run else 0.40)) & ~A["off"][s]
        t = ((X - at) % 1) * D
        raw[s] = (a, *pitch_of(q["foot" + s]), flat, t, -np.polyfit(t[flat], a[flat, 0], 1)[0])
    v = A["v"] = speed or float(np.mean([r[-1] for r in raw.values()]))
    m = A["m"] - A["m"].mean(0)
    if sway:
        m[:, 2] *= min(1, sway / np.ptp(m[:, 2]))
    hip = {s: q["hips"].apply([0, 0, sg * HALF]) for s, sg in SIDES}
    A["on"], A["f"], A["g"], A["toe"], A["K"] = {}, {}, {}, {}, {}
    G = {}
    for s, sg in SIDES:
        at = 0 if s == "R" else 0.5
        a, pit, yaw, rol, flat, t, _ = raw[s]
        # When it lands and leaves: the heel stops, the ball starts.
        sp = lambda c: np.abs(slope((a + q["foot" + s].apply(c))[:, 0], D) + v)
        vh, vb, lim = np.minimum(sp(HEEL), sp(BALL)), sp(BALL), 0.35 * v + 0.1
        want = duty or (float(np.interp(v, [2.4, 3.3, 4.5], [0.37, 0.325, 0.27])) if run else 0.665 - 0.045 * (v - 0.8))
        i = lambda p: int(round(((at + p) % 1) * N)) % N
        hs = strike if strike is not None else 0.045 if run else next((p for p in np.arange(0.12, -0.04, -1 / N) if vh[i(p)] > lim), 0.03)
        to = hs + want if duty or run else next((p for p in np.arange(hs + want - 0.03, hs + want + 0.03, 1 / N) if vb[i(p)] > lim and not A["off"][s][i(p)]), hs + want)
        A["on"][s] = ((at + hs) % 1, (at + to) % 1)
        # The bend of the knee as recorded, but so that the straightest standing leg has `bend`, and soft after landing by `give`.
        k = A["k" + s]
        low = np.min(k[ring(X, at, at + (0.3 if run else 0.5))])
        k = np.maximum(k - low + bend, np.radians(3))
        if run:
            k = np.radians(20) + np.log1p(np.exp((k - np.radians(20)) * 25)) / 25  # never straight, and no corner where it stops
        if not run:
            p = (X - at) % 1
            w = np.where(p < 0.5, 1 - step(p, 0.40, 0.58), step(p, 0.93, 1.0))
            peak = np.max(k[ring(X, at + 0.05, at + 0.25)])
            goal = np.radians(give if give is not None else np.interp(v, [0.7, 1.3, 2.0], [13, 18, 24]))
            tame = bend + (k - bend) * min(1.15, (goal - bend) / max(0.01, peak - bend))
            k = k * (1 - w) + tame * w
            k = fourier(k + (land - P(k, at + hs)) * np.exp(-(((p - hs + 0.5) % 1 - 0.5) / 0.045) ** 2), 10)
        A["K"][s] = k
        psi, y0 = float(np.mean(yaw[flat])) + sg * toe_in, float(np.mean(a[flat, 1])) - ANKLE
        ph = np.append(np.arange(hs, to, 1 / N), to)
        down = np.where(ph < hs + (0.10 if run else 0.16), np.maximum(0, soft(P(pit, ph + at), np.radians(2.5))), 0)
        down = down * roll * np.clip((hs + (0.08 if run else 0.13) - ph) / 0.05, 0, 1) ** 0.5
        base = np.array([np.mean(a[flat, 0] + v * t[flat]), ANKLE, sg * max(wide, sg * np.mean(a[flat, 2]))])
        G[s] = dict(at=at, hs=hs, to=to, ph=ph, down=down, base=base, psi=psi, y0=y0)
    # The hips. In walking they ride on the leg that landed last; in running they fly, and only their mean height is looked for.
    def ahead(s):
        """How much too far ahead a foot lands for the leg."""
        g = G[s]
        h = P3(m + hip[s], np.array([g["at"] + g["hs"]]))[0]
        r = standing(g["down"][:1], g["psi"])[0] + [0, ANKLE, 0]
        x = np.sqrt(max(0.01, length(land) ** 2 - (h[1] - r[1]) ** 2 - (h[2] - g["base"][2]) ** 2))
        return g["base"][0] - v * D * g["hs"] + r[0] - h[0] - x

    if run:
        # In running they fly. They are as low as it takes to land with a bent knee well ahead, and to take off with the heel up by `push`.
        m[:, 1] -= m[:, 1].mean()
        m[:, 1] *= (bob or min(0.066, np.ptp(m[:, 1]))) / np.ptp(m[:, 1])
        lo, hi, wave = 0.74, 0.93, m[:, 1].copy()
        for _ in range(30):
            m[:, 1] = wave + (lo + hi) / 2
            back = np.mean([ahead(s) for s in "RL"])
            heel = []
            for s, sg in SIDES:
                g = G[s]
                H = P3(m + hip[s], np.array([g["at"] + g["to"]]))[0]
                c = np.linspace(0, -1.9, 96)
                far = np.linalg.norm(g["base"] - [back + v * D * g["to"], 0, 0] + standing(c, g["psi"]) - H, axis=1)
                heel.append(c[np.argmax(far < length(max(np.radians(20), P(A["K"][s], g["at"] + g["to"]))))] if far.min() < LEG else -1.9)
            lo, hi = (lo, (lo + hi) / 2) if np.mean(heel) < -np.radians(push) else ((lo + hi) / 2, hi)
        m[:, 1] -= sink
    else:
        # A smooth curve through what each standing leg asks for, above all at the moment it lands.
        base, want, weight = np.stack([np.ones(N), *(f(2 * np.pi * h * X) for h in range(1, 5) for f in (np.cos, np.sin))], -1), [], []
        for s, _ in SIDES:
            g = G[s]
            u = (X - g["at"] - g["hs"]) % 1
            heel = np.interp(u + g["hs"], g["ph"], g["down"]) + np.minimum(0, soft(raw[s][1], np.radians(2.5))) * (u > 0.2)
            ank = g["base"] - np.stack([v * D * (u + g["hs"]), 0 * u, 0 * u], -1) + standing(heel, g["psi"])
            d = ank - m * [1, 0, 1] - hip[s]
            want.append(d[:, 1] + np.sqrt(np.maximum(0.3, length(A["K"][s]) ** 2 - d[:, 0] ** 2 - d[:, 2] ** 2)))
            weight.append(np.where(u < 0.02, 5, np.where(u < 0.38, 1, np.where(u < 0.5, 0.15, 0))))
        W = np.sqrt(np.concatenate(weight))
        y = base @ np.linalg.lstsq(np.vstack([base, base]) * W[:, None], np.concatenate(want) * W, rcond=None)[0]
        m[:, 1] = y
        if bob:
            m[:, 1] = y.mean() + (y - y.mean()) * bob / np.ptp(y)
    # Feet that land too far ahead for the leg come back, both alike.
    shift = A["shift"] = float(np.mean([ahead(s) for s in "RL"])) if run else max(0, *(ahead(s) for s in "RL"))
    for s, sg in SIDES:
        a, pit, yaw, rol, flat, t, _ = raw[s]
        g = G[s]
        at, hs, to, ph, psi, y0 = (g[k] for k in ("at", "hs", "to", "ph", "psi", "y0"))
        base = g["base"] - [shift, 0, 0]
        # On the ground: down from the heel as recorded, then flat, then the heel rises as far as the leg pulls it up.
        level = base - np.array([v, 0, 0]) * (ph * D)[:, None]
        H, far = P3(m + hip[s], ph + at), length(P(A["K"][s], ph + at))
        lo, hi = np.full(len(ph), -1.9), np.zeros(len(ph))
        for _ in range(30):
            c = (lo + hi) / 2
            long = np.linalg.norm(level + standing(c, psi) - H, axis=1) > far
            lo, hi = np.where(long, lo, c), np.where(long, c, hi)
        up = np.minimum.accumulate(np.where(ph > hs + rise * (to - hs), (lo + hi) / 2, 0)) * roll  # a heel that has left the ground does not come back
        both = g["down"] + up
        ang = gaussian_filter1d(np.concatenate([both[:1].repeat(9), both, both[-1:] + (up[-1] - up[-2]) * np.arange(1, 10)]), 2.5)[9:-9]
        ang[0] = both[0]
        gnd, bent = level + standing(ang, psi), toes(ang)
        # In the air: through the recorded path, leaving and arriving the way the ground part does.
        ph2 = np.append(np.arange(to, 1 + hs, 1 / N), 1 + hs)
        dt = D / N
        v0 = (gnd[-2] - gnd[-4]) / (2 * dt)
        v1 = np.array([-0.65 * v, -0.5 if run else -0.22, 0])
        us = [to + u * (1 + hs - to) for u in ((0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 0.9) if run else (0.22, 0.34, 0.46, 0.58, 0.7, 0.84))]
        us = np.array([u for u in us if not A["off"][s][int(round(((at + u) % 1) * N)) % N]])
        kn = np.array([to, *us, 1 + hs]) * D
        mid = np.stack([P(a[:, 0], us + at) - shift, P(a[:, 1], us + at) - y0, base[2] + (P(a[:, 2], us + at) - np.mean(a[flat, 2])) * 0.8], -1)
        air = CubicSpline(kn, np.vstack([gnd[-1:], mid, gnd[:1]]), bc_type=((1, v0), (1, v1)))(ph2 * D)
        turned = lambda c, z: CubicSpline(kn, [z, *c, z], bc_type="clamped")(ph2 * D)
        aa = CubicSpline(kn, [ang[-1], *(P(np.unwrap(pit), us + at) * (roll if roll < 1 else 1)), ang[0]], bc_type=((1, 0.7 * (ang[-2] - ang[-4]) / (2 * dt)), (2, 0.0)))(ph2 * D)
        yy, rr = turned(np.clip(P(yaw, us + at), psi - 0.25, psi + 0.25), psi), turned(np.clip(P(rol, us + at), -0.3, 0.3) * 0.7, 0)
        u = (ph2 - to) / (1 + hs - to)
        tt = bent[-1] * (1 - np.clip(u / 0.3, 0, 1)) ** 2 + np.radians(6) * np.clip(u / 0.3, 0, 1) * np.clip((1 - u) / 0.1, 0, 1) + np.radians(8) * np.clip((u - 0.6) / 0.3, 0, 1) * np.clip((1 - u) / 0.06, 0, 1)
        # Clear the ground: the lowest point of the sole stays above it. Nor may the leg be stretched beyond what the knee did.
        r = R.from_euler("YZX", np.stack([yy, aa, rr], -1))
        low = np.minimum(np.minimum(r.apply(HEEL)[:, 1], r.apply(BALL)[:, 1]), r.apply(TIP)[:, 1] + 0.07 * np.sin(tt)) + air[:, 1]
        edge = np.minimum(1, np.minimum(u, 1 - u) * 9)
        air[:, 1] += gaussian_filter1d(np.maximum(0, np.sin(np.pi * np.clip(u, 0, 1)) ** 0.6 * lift - low), 5) * edge
        d = P3(m + hip[s], ph2 + at) - air
        n = np.linalg.norm(d, axis=1)
        air += d / n[:, None] * (gaussian_filter1d(np.maximum(0, n - length(np.maximum(0.7 * P(A["K"][s], ph2 + at), np.radians(5)))), 3) * np.minimum(1, np.minimum(u * 40, (1 - u) * 14)))[:, None]
        # Put both together, and lay them on the stride.
        full = np.concatenate([ph[:-1], ph2[:-1]])
        order = np.argsort((full + at) % 1)
        pos = ((full + at) % 1)[order]
        wrap = lambda c: np.interp(X, np.concatenate([[pos[-1] - 1], pos, [pos[0] + 1]]), np.concatenate([[c[order][-1]], c[order], [c[order][0]]]))
        F = np.vstack([gnd[:-1], air[:-1]])
        Q = np.concatenate([(turn(np.full(len(ang), psi)) * about(2, ang)).as_quat()[:-1], r.as_quat()[:-1]])
        Q *= np.where(np.sum(Q * Q[0], -1, keepdims=True) < 0, -1, 1)
        A["f"][s] = np.stack([wrap(F[:, c]) for c in range(3)], -1)
        A["g"][s] = R.from_quat(np.stack([wrap(Q[:, c]) for c in range(4)], -1))
        A["toe"][s] = wrap(np.concatenate([bent[:-1], tt[:-1]]))
    A["hips"] = m
    return A


def finish(A):
    """Solve the legs and pack everything."""
    q, m = A["q"], A["hips"]
    w, A["reach"] = dict(q), {}
    for s, sg in SIDES:
        w["thigh" + s], w["shin" + s], A["reach"][s] = knees(m + q["hips"].apply([0, 0, sg * HALF]), A["f"][s], q["thigh" + s].apply([1, 0, 0]))
        w["foot" + s] = A["g"][s]
        w["toe" + s] = A["g"][s] * about(2, A["toe"][s])
    A["w"] = w
    A["pose"] = pack(w, m)
    return A


def loop(parts, sym=1.0, run=False, keep=(6, 8, 12), arms="L", **o):
    """Average the strides of some pieces into one clean loop. A piece: clip, from, to, and a dict with rate, mirror, back or weight."""
    L, W = [], []
    for p in parts:
        k = dict(p[3]) if len(p) > 3 else {}
        w = k.pop("weight", 1.0)
        got = strides(*p[:3], **k)
        L += got
        W += [w / max(1, len(got))] * len(got)
    assert L, f"no strides in {parts}"
    A = average(L, W, sym, arms)
    for k in FULL:
        A["q"][k] = soft_q(A["q"][k], keep[0] if k in TRUNK else keep[1] if k[:-1] in ARMS else keep[2])
    A["n"] = len(L)
    return finish(feet(A, run, **o))


def euler(r):
    """Forward, sideways and twist of a limb, for turning them up or down."""
    return r.as_euler("ZXY")


def louder(A, bones, forward=1.0, up=0.0, twist=1.0, side=1.0):
    """More or less swing of some bones, about their mean, and `up` radians further forward."""
    for b in bones:
        e = euler(A["q"][b])
        m = e.mean(0)
        A["q"][b] = R.from_euler("ZXY", m + [up, 0, 0] + (e - m) * [forward, side, twist])


def sprint(parts, D=0.476, speed=8.6, **o):
    """Nobody sprints in the recordings. The trunk and arms of the fastest run, made bigger, on legs that follow what sprinters do:
    high knees, the heel up to the seat, a short push from the ball of the foot."""
    L = [S for p in parts for S in strides(*p[:3])]
    A = average(L, [1] * len(L), 1.0)
    for k in FULL:
        A["q"][k] = soft_q(A["q"][k], 4 if k in TRUNK else 6)
    A["D"] = D
    trunk = lambda b, lean, yaw: A["q"].__setitem__(b, R.from_euler("YZX", (e := A["q"][b].as_euler("YZX"), m := e.mean(0), np.array([0, np.radians(lean), 0]) + (e - m) * [yaw, 0.6, 0.8])[-1]))
    trunk("hips", -11, 1.3)
    trunk("spine", -14, 1.1)
    trunk("chest", -16, 1.0)
    trunk("neck", -9, 0.8)
    trunk("head", -4, 0.5)
    # Arms: hand from the hip to the chin, driven from the shoulder.
    bend = {}
    for s, sg in SIDES:
        at = 0 if s == "R" else 0.5
        e = euler(A["q"]["upper" + s])
        ph = (PHI - at) % 1
        fwd = CubicSpline([0, 0.12, 0.25, 0.4, 0.5, 0.62, 0.75, 0.9, 1], np.radians([-58, -46, -14, 30, 42, 36, 4, -44, -58]), bc_type="periodic")(ph)
        el = CubicSpline([0, 0.2, 0.42, 0.55, 0.75, 0.9, 1], np.radians([92, 78, 104, 112, 86, 84, 92]), bc_type="periodic")(ph)
        u = R.from_euler("ZXY", np.stack([fwd, 0 * fwd - sg * np.radians(13), sg * np.radians(16) + 0 * fwd], -1))
        fore = u * about(2, el)
        A["q"]["upper" + s], A["q"]["fore" + s] = u, fore * about(1, sg * np.radians(-14) + 0 * el)
        A["q"]["hand" + s] = A["q"]["fore" + s] * R.from_euler("YXZ", [sg * np.radians(-10), 0, np.radians(8)])
        A["q"]["collar" + s] = A["q"]["chest"] * about(1, -sg * 0.10 * np.sin(2 * np.pi * (ph - 0.27)))
    A["m"] = np.stack([0.012 * np.cos(4 * np.pi * (PHI - 0.05)), 0.021 * np.cos(4 * np.pi * (PHI - 0.40)), 0.008 * np.sin(2 * np.pi * PHI)], -1)
    hs = 0.045
    knots = np.array([0, 0.08, 0.15, 0.225, 0.30, 0.40, 0.50, 0.60, 0.68, 0.77, 0.87, 0.95, 1.0])
    curve = lambda v: CubicSpline(knots, np.radians(v), bc_type="periodic")
    thigh = curve([31, 14, -6, -25, -29, -9, 26, 56, 69, 66, 52, 39, 31])
    knee = curve([22, 37, 33, 21, 44, 96, 127, 120, 92, 58, 27, 17, 22])
    foot = curve([-3, -4, -22, -60, -82, -100, -98, -62, -26, -4, 5, 2, -3])
    A["off"] = {s: np.zeros(N, bool) for s in "RL"}
    for s, sg in SIDES:
        u = (PHI - (0 if s == "R" else 0.5) - hs) % 1
        th = A["q"]["hips"] * about(0, -sg * 0.03 + 0 * u)
        a, k = thigh(u), knee(u)
        plane = turn(heading(A["q"]["hips"]))
        dn = lambda x: np.stack([np.sin(x), -np.cos(x), 0 * x], -1)
        hip = A["q"]["hips"].apply([0, 0, sg * HALF])
        A["a" + s] = hip * [1, 1, 0.8] + turn(0 * u).apply(dn(a) * THIGH + dn(a - k) * SHIN)
        A["k" + s] = k
        A["q"]["thigh" + s] = turn(sg * -0.05 + 0 * u) * about(2, a)
        A["q"]["foot" + s] = turn(-sg * 0.07 + 0 * u) * about(2, foot(u))
        A["q"]["toe" + s] = A["q"]["foot" + s]
    A["n"] = len(L)
    return finish(feet(A, True, **(dict(speed=speed, duty=0.2, strike=hs, bob=0.042, bend=26, land=32, push=66, wide=0.03, rise=0.12) | o)))
