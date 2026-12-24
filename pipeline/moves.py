"""Movement library: chosen pieces of motion capture on the game's skeleton.

  .venv/bin/python pipeline/moves.py               builds public/data/moves.bin and prints a check of every clip
  .venv/bin/python pipeline/moves.py wave twist    only these, without writing (to try a change)

Source: 836 clips of the CMU Graphics Lab Motion Capture Database in the form published with dm_control (data/raw/moves,
not in git). moves_fit.py puts them on our bones, moves_gait.py makes loops of walking and running, moves_piece.py single moves.
Motion capture data from mocap.cs.cmu.edu, created with funding from NSF EIA-0196217.

Format of moves.bin (binfmt.py): `lo`, `hi` are the low and high bytes of all numbers, channel after channel, each as second
differences in zigzag. Meta: `scale`, and `clips`, each [name, samples, seconds, flags, speed, contacts, channels per bone].
Channels per bone: 0 never moves (one value each), 1 only a hinge about z, 3 x y z with w > 0, 4 all four. Before the bones come
the hips (3), and for moves that travel the frame (x, z, turn). Flags: 1 loops, 2 travels, 4 runs.
"""
import os
import sys

os.environ.setdefault("OMP_NUM_THREADS", "1")  # many small jobs side by side
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from binfmt import pack as container
from moves_fit import *
from moves_gait import N, SIDES, loop, sprint
from moves_piece import piece

OUT = ROOT / "public" / "data" / "moves.bin"
SCALE_Q = 8192

W = lambda *n: [k if isinstance(k, tuple) else (k, None, None) for k in n]
RUN9 = W(*(f"009_{i:02d}" for i in (1, 2, 3, 4, 5, 6, 10, 11)))

# ---- walking and running, one stride each: name, pieces to average, options of moves_gait.feet ----
LOOPS = {
    # The plain walk at five speeds. The same four actors in all of them as far as they go, so that it stays one person.
    "walk06": ([("120_20", 2, 12), ("120_20", 28, 45), ("077_28", 6, 40)], dict(sway=0.055)),
    "walk10": (W("007_03", "007_04", "008_04", "016_15"), dict(sway=0.05)),
    "walk13": (W("007_01", "007_02", "007_06", "016_58", "035_01"), dict(sway=0.045)),
    "walk16": (W("008_01", "008_02", "008_03", "007_09", "016_21"), {}),
    "walk20": (W("007_12", "008_06", "008_08", "132_20", "132_22"), {}),
    "jog": (W("016_35", "016_36", "035_18"), dict(run=True)),
    "run": (RUN9 + W("035_18", "035_25", "035_26", "016_35", "016_46"), dict(run=True)),
    "fast": (W("016_46", "127_07", "128_02"), dict(run=True)),
    "sprint": (W("016_46"), dict(sprint=True)),
    # Styles
    "stroll": ([("091_02", 4, 13)], dict(sway=0.05)),
    "jaunty": ([("091_03", 4, 14), ("091_04", 3, 14)], dict(sway=0.05)),
    "heavy": ([("091_11", 4, 14)], dict(wide=0.085, give=22)),
    "tired": ([("077_30", 4, 20)], dict(sway=0.06, bend=14, give=24, land=14)),
    "old": ([("091_25", 4, 24), ("091_21", 4, 29)], dict(sway=0.06, bend=18, give=26, land=18, roll=0.7)),
    "sad": ([("091_13", 4, 22), ("091_14", 4, 21)], dict(sway=0.05)),
    "careful": ([("132_48", 1.6, 12.6), ("132_49", 1.6, 13)], dict(sway=0.07)),
    "hurried": (W("132_20", "132_21", "132_22", "132_19"), {}),
    "zombie": ([("091_05", 4, 20), ("091_08", 4, 30)], dict(bob=0.034, wide=0.08, sway=0.075)),
    "sneak": ([("077_33", 10, 48), ("077_31", 4, 34)], dict(bend=38, give=54, land=42, sway=0.08, bob=0.04, roll=0.6)),
    "march": ([("132_37", 2, 50)], dict(sway=0.05, bob=0.04)),
    "kicks": ([("132_55", 2, 16)], dict(sway=0.06, give=24, bob=0.045)),
    "wild": ([("132_54", 2, 46)], dict(sway=0.06)),
    "swagger": ([("132_44", 2, 40), ("132_42", 1.4, 5.6)], dict(sway=0.07, wide=0.075)),
    "strut": ([("091_26", 3, 15)], dict(sym=0.0, arms=None, sway=0.05)),
    "rope": ([("132_01", 3, 11)], dict(wide=0.012, sway=0.04)),
    "crouch": ([("132_15", 2, 50)], dict(bend=46, give=60, land=48, sway=0.06, bob=0.035)),
    "carry": ([("114_14", 0, 20)], dict(sway=0.05)),
}

# ---- single moves: name, clip, from, to, options of moves_piece.piece and of `make` ----
PIECES = {
    # Standing around
    "idle": ("077_02", 0.0, 15.4, dict(loop=(9, 15), mix=0.6, tall=0.916, fps=10)),
    "idle_look": ("082_08", 0.0, 8.5, dict(loop=(6, 8), mix=0.6, tall=0.916, fps=10)),
    "idle_hips": ("077_02", 4.0, 15.0, dict(loop=(5, 9), mix=0.6, tall=0.916, fps=10, reach=[("R", "hips", (0.0, 0.135, 0.205), -9, -8, 90, 91, (-0.45, -0.1, 1)), ("L", "hips", (0.02, 0.125, -0.205), -9, -8, 90, 91, (-0.4, -0.15, -1))])),
    "idle_wait": ("041_10", 0.0, 32.4, dict(loop=(9, 15), mix=0.5, tall=0.912, fps=12)),
    "idle_crossed": ("077_02", 3.0, 13.0, dict(loop=(5, 9), mix=0.6, tall=0.916, fps=10, reach=[("R", "chest", (0.155, 0.015, -0.115), -9, -8, 90, 91, (0.1, -1, 0.75)), ("L", "chest", (0.175, 0.055, 0.105), -9, -8, 90, 91, (0.1, -1, -0.75))])),
    "idle_cold": ("077_02", 0.0, 10.0, dict(loop=(3, 6), mix=0.5, tall=0.905, fps=24, shoulders=0.16, shiver=0.012, reach=[("R", "chest", (0.15, 0.06, -0.135), -9, -8, 90, 91, (0.35, -1, 0.35)), ("L", "chest", (0.175, 0.0, 0.125), -9, -8, 90, 91, (0.35, -1, -0.35))])),
    "stretch": ("086_02", 25.9, 29.6, dict(tall=0.918, fps=15)),
    "yawn": ("015_12", 22.6, 25.9, dict(tall=0.918, fps=15)),
    # Gestures
    "wave": ("014_26", 7.35, 9.4, dict(tall=0.914, fps=24)),
    "point": ("032_09", 1.35, 4.5, dict(tall=0.914, fps=20)),
    "clap": ("029_07", 2.9, 6.5, dict(loop=(1.4, 3), mix=0.25, meet=0.02, tall=0.914, fps=30)),
    "cheer": ("014_07", 5.7, 10.3, dict(fps=24)),
    "safe": ("031_01", 13.9, 15.95, dict(tall=0.914, fps=20)),  # the umpire's sign
    "traffic": ("013_27", 19.5, 34.5, dict(loop=(4, 9), mix=0.4, tall=0.912, fps=20)),
    "scratch": ("040_10", 19.0, 21.7, dict(tall=0.912, fps=20, reach=[("R", "head", (-0.05, 0.13, 0.20), 0.2, 0.75, 1.75, 2.3)])),
    "watch": ("040_10", 4.3, 6.3, dict(tall=0.912, fps=20)),
    "drink": ("086_02", 61.9, 66.6, dict(tall=0.916, fps=15, reach=[("R", "head", (0.175, 0.0, 0.055), 0.7, 1.5, 3.1, 3.9, (0.35, -1, 0.8))])),
    "pickup": ("075_12", 0.0, 2.75, dict(fps=20)),
    "bow": ("027_08", 4.6, 7.4, dict(fps=20)),
    # Jumping, falling, getting up
    "jump": ("016_03", 0.55, 2.75, dict(fps=30)),
    "hop": ("049_02", 1.95, 3.05, dict(fps=30)),
    "leap": ("049_05", 0.0, 1.25, dict(fps=30, still=False)),
    "leap_two": ("075_02", 0.0, 2.25, dict(fps=30, still=False)),
    "roll": ("128_10", 0.0, 3.4, dict(fps=30, still=False)),
    "getup_back": ("139_18", 0.6, 6.6, dict(fps=20, feet_from=2.6, still=True, anchor="end")),
    "getup_front": ("140_01", 1.2, 6.6, dict(fps=20, feet_from=3.0, still=True, anchor="end")),
    "duck": ("128_04", 0.25, 1.05, dict(fps=30, still=False)),
    # Starting, stopping, turning
    "start_run": ("104_55", 1.5, 3.4, dict(fps=30, still=False)),
    "stop_run": ("143_02", 0.0, 1.6, dict(fps=30, still=False)),
    "stop_run2": ("104_57", 0.0, 2.6, dict(fps=30, still=False)),
    "start_walk": ("069_03", 0.6, 2.4, dict(fps=30, still=False)),
    "stop_walk": ("016_32", 1.6, 4.2, dict(fps=24, still=False)),
    "turn_left": ("069_17", 1.1, 2.6, dict(fps=24, still=False)),
    "turn_right": ("069_18", 1.1, 2.7, dict(fps=24, still=False)),
    "cut_left": ("016_41", 0.0, 1.28, dict(fps=30, still=False)),
    "cut_right": ("016_43", 0.0, 1.65, dict(fps=30, still=False)),
    # Dances
    "twist": ("015_04", 110.6, 114.2, dict(loop=(1.2, 3.2), mix=0.25, fps=24)),
    "cabbage": ("015_04", 116.9, 122.7, dict(loop=(2, 5), mix=0.25, fps=24)),
    "egyptian": ("015_05", 99.0, 103.2, dict(loop=(2, 4), mix=0.3, fps=24)),
    "pony": ("015_04", 133.0, 139.3, dict(loop=(1.4, 5), mix=0.25, fps=24)),
    "salsa": ("060_02", 4.0, 12.2, dict(loop=(1.6, 5), mix=0.3, fps=24)),
    "groove": ("015_05", 109.7, 116.0, dict(loop=(1.4, 5), mix=0.3, fps=24)),
    # Balls, boxing, exercise
    "dribble": ("006_12", 0.0, 10.0, dict(loop=(1.0, 4), mix=0.2, fps=30)),
    "shoot": ("006_15", 1.5, 3.7, dict(fps=30)),
    "freethrow": ("124_04", 2.9, 5.5, dict(fps=30)),
    "layup": ("124_06", 1.8, 4.3, dict(fps=30, still=False)),
    "box_stance": ("015_04", 160.5, 167.4, dict(loop=(2.5, 6), fps=20)),
    "punches": ("015_04", 167.6, 170.9, dict(fps=30)),
    "kick": ("086_03", 29.3, 31.2, dict(fps=30)),
    "jacks": ("013_29", 0.0, 4.2, dict(loop=(0.8, 2.6), mix=0.15, fps=30)),
    "squats": ("086_02", 9.0, 15.0, dict(loop=(2, 3.4), mix=0.3, fps=20)),
    "toes": ("014_20", 15.4, 22.0, dict(loop=(1.5, 5), mix=0.3, fps=20)),
    "lunge_punch": ("086_02", 73.8, 79.4, dict(loop=(0.8, 3), mix=0.2, fps=24)),
}


def signed(q):
    """No jumps of sign along time, and w above zero where it can be."""
    q = q.copy()
    for i in range(1, len(q)):
        q[i] *= np.where(np.sum(q[i] * q[i - 1], -1, keepdims=True) < 0, -1, 1)
    q *= np.where(q[..., 3].mean(0) < 0, -1, 1)[None, :, None]
    return q


def A_ends(A, i, j):
    p, _ = solve(A.hips[[i, j]], A.q[[i, j]])
    return p[1] - p[0]


def seam(A, least, most, mix):
    """The two moments of a piece, `least` to `most` seconds apart, that are most alike. The piece between them becomes a loop: `mix` seconds are
    blended over the cut."""
    m, st = int(mix / A.dt), 3
    n = len(A.t) - m
    p, _ = solve(A.hips, A.q)
    v = gaussian_filter1d(np.gradient(p, A.dt, axis=0), 0.02 / A.dt, axis=0)
    weight = np.ones(len(BONES))
    weight[[B[k + s] for k in ("foot", "toe") for s in "RL"]] = 3
    weight[[B["handR"], B["handL"], B["hips"]]] = 1.5
    best = None
    for i in range(0, max(1, n - int(least / A.dt)), st):
        J = np.arange(i + int(least / A.dt), min(n, i + int(most / A.dt)), st)
        if len(J):
            d = np.sum(np.linalg.norm(p[J] - p[i], axis=2) * weight, 1) + 0.1 * np.sum(np.linalg.norm(v[J] - v[i], axis=2) * weight, 1)
            j = int(np.argmin(d))
            if best is None or d[j] < best[0]:
                best = (float(d[j]), i, int(J[j]))
    cost, i, j = best
    q = signed(np.concatenate([A.q[i:j], A.q[j:j + m]]))
    h, out = A.hips[i:j].copy(), q[:j - i].copy()
    u = (np.arange(m) + 0.5) / m
    u = (u * u * (3 - 2 * u))[:, None]
    tail = q[j - i:] * np.where(np.sum(q[j - i:] * out[:m], -1, keepdims=True) < 0, -1, 1)
    out[:m] = tail * (1 - u[..., None]) + out[:m] * u[..., None]
    out /= np.linalg.norm(out, axis=-1, keepdims=True)
    h[:m] = A.hips[j:j + m] * (1 - u) + h[:m] * u
    # Facing ahead on the average, with the feet around the middle.
    a = turn(-float(np.angle(np.mean(np.exp(1j * heading(R.from_quat(out[:, 0])))))))
    p, _ = solve(h, out)
    c = np.mean([p[:, B["foot" + s]].mean(0) for s in "RL"], 0) * [1, 0, 1]
    h, out[:, 0] = a.apply(h - c), (a * R.from_quat(out[:, 0])).as_quat()
    return h, signed(out), float(np.mean(np.linalg.norm(A_ends(A, i, j), axis=1))), (i * A.dt, j * A.dt)


def make(name):
    """One clip, ready to be stored: hips, turns and frame at its own rate, contacts, and how good it is."""
    if name in LOOPS:
        parts, o = LOOPS[name]
        o = dict(o)
        A = sprint(parts, **{k: v for k, v in o.items() if k != "sprint"}) if o.pop("sprint", 0) else loop(parts, **o)
        n = 48 if A["D"] < 1.6 else 64
        i = np.arange(n) * N // n if N % n == 0 else (np.arange(n) * N / n).round().astype(int)
        hips, q = A["pose"]
        q = signed(q)
        return dict(name=name, hips=hips[i], q=q[i], root=None, T=A["D"], loop=True, run=bool(LOOPS[name][1].get("run") or LOOPS[name][1].get("sprint")), v=A["v"],
                    on=[[round(float(x), 4) for x in A["on"][s]] for s in "RL"], check=check(hips, q, A["D"] / N, A["on"], A["v"], True), note=f"{A['n']} strides")
    clip, t0, t1, o = PIECES[name]
    o = dict(o)
    w, mix, tall, fps = o.pop("loop", None), o.pop("mix", 0.4), o.pop("tall", None), o.pop("fps", 30)
    late = o.pop("feet_from", None)
    if w and "still" not in o:
        o["still"] = True
    if late:  # lying down, feet do not stand
        o["air"] = [(s, -1, late) for s in "RL"]
    A = piece(clip, t0, t1, tall=tall, **o)
    note, root, T = "", A.root, A.t[-1]
    if w:
        hips, q, cost, (a, b) = seam(A, *w, mix)
        T, note, root = len(q) * A.dt, f"seam {cost * 100:.1f} cm at {t0 + a:.2f} and {t0 + b:.2f}", None
        n = max(8, int(round(T * fps)))
        x = np.arange(n) * len(q) / n
        wrap = lambda v: np.concatenate([v, v[:1]])
        ends = {s: [(max(0, x0 - a), min(T, y0 - a)) for x0, y0 in A.on[s] if y0 > a and x0 < b] for s in "RL"}
    else:
        hips, q = A.hips, signed(A.q)
        if np.abs(root - root[0]).max() < 0.02:
            root = None
        n = int(round(T * fps)) + 1
        x = np.linspace(0, len(q) - 1, n)
        wrap = lambda v: v
        ends = {s: [(max(0, x0), min(T, y0)) for x0, y0 in A.on[s] if y0 > 0 and x0 < T] for s in "RL"}
    at = lambda v: np.stack([np.interp(x, np.arange(len(wrap(v))), c) for c in wrap(v).reshape(len(wrap(v)), -1).T], -1).reshape(n, *v.shape[1:])
    Q = signed(np.concatenate([q, q[:1]]))[:-1] if w else q
    g = at(gaussian_filter1d(Q, 0.25 / fps / A.dt, axis=0, mode="wrap" if w else "nearest"))
    g /= np.linalg.norm(g, axis=-1, keepdims=True)
    return dict(name=name, hips=at(hips), q=g, root=None if root is None else at(root), T=T, loop=bool(w), run=False, v=0.0, on=[[[round(float(a), 2), round(float(b), 2)] for a, b in ends[s]] for s in "RL"],
                check=check(hips, Q, A.dt, ends, 0.0, bool(w), root), note=note)


def check(hips, q, dt, on, v, ring, root=None):
    """How far a standing foot slips at the point it stands on (cm, over a whole contact), bend of knees and elbows, the fastest turn of a joint
    (degrees per second, and which), and the lowest point of the soles."""
    p, w = solve(hips, q)
    n, t = len(p), np.arange(len(p)) * dt
    if root is not None:
        r = turn(root[:, 2])
        p = np.stack([r.apply(p[:, i]) for i in range(len(BONES))], 1) + np.stack([root[:, 0], 0 * root[:, 0], root[:, 1]], -1)[:, None]
        w = [r * x for x in w]
    slip = 0
    for s in "RL":
        f, tw = w[B["foot" + s]], w[B["toe" + s]]
        at = np.stack([p[:, B["foot" + s]] + f.apply(HEEL), p[:, B["foot" + s]] + f.apply(BALL), p[:, B["toe" + s]] + tw.apply(TIP - BALL + [0, -0.03, 0])], 1)
        for a, b in ([on[s]] if v else on[s]):
            if v:
                i = (np.arange(int(a * n) + 2, int(a * n) + int(((b - a) % 1) * n) - 1))
                x = at[i % n] + (i * v * dt)[:, None, None] * [1, 0, 0]
            else:
                x = at[int(a / dt):int(b / dt) + 1]
            if len(x) > 3:
                k = np.argmin(x[:-1, :, 1], 1)
                j = np.arange(len(k))
                slip = max(slip, np.linalg.norm(np.sum((x[j + 1, k] - x[j, k])[:, [0, 2]], 0)))
    knee = np.degrees([-R.from_quat(q[:, B["shin" + s]]).as_rotvec()[:, 2] for s in "RL"])
    elbow = np.degrees([2 * np.arctan2(q[:, B["fore" + s], 2], np.linalg.norm(q[:, B["fore" + s]][:, [1, 3]], axis=1)) for s in "RL"])
    Q = np.concatenate([q, q[:1]]) if ring else q
    d = np.degrees((R.from_quat(Q[:-1].reshape(-1, 4)).inv() * R.from_quat(Q[1:].reshape(-1, 4))).magnitude().reshape(len(Q) - 1, -1)) / dt
    k = np.unravel_index(np.argmax(d), d.shape)
    low = min(float(np.min(p[:, B["foot" + s], 1] + np.minimum(w[B["foot" + s]].apply(HEEL)[:, 1], w[B["foot" + s]].apply(BALL)[:, 1]))) for s in "RL")
    return dict(slip=slip * 100, knee=(knee.min(), knee.max()), elbow=(elbow.min(), elbow.max()), fast=d.max(), which=f"{BONES[k[1]]} at {k[0] / len(d):.2f}", low=low * 100, hips=(hips[:, 1].min(), hips[:, 1].max()))


def encode(C):
    """Numbers of a clip, channel after channel, and how many each bone has."""
    n, q = len(C["q"]), C["q"]
    ch, kinds = [], ""
    row = lambda v, s: ch.append(np.round(np.asarray(v) * s).astype(np.int64))
    for c in range(3):
        row(C["hips"][:, c], SCALE_Q)
    if C["root"] is not None:
        for c in range(3):
            row(C["root"][:, c], SCALE_Q / 2)
    for b in range(len(BONES)):
        v = q[:, b]
        if np.ptp(v, 0).max() < 0.0015:
            kinds += "0"
            ch.extend(np.round(v[:1, c] * SCALE_Q).astype(np.int64) for c in range(4))
        elif np.abs(v[:, :2]).max() < 0.002 and v[:, 3].min() > 0.15:
            kinds += "1"
            row(v[:, 2], SCALE_Q)
        elif v[:, 3].min() > 0.3:
            kinds += "3"
            for c in range(3):
                row(v[:, c], SCALE_Q)
        else:
            kinds += "4"
            for c in range(4):
                row(v[:, c], SCALE_Q)
    out = []
    for c in ch:
        d = np.diff(np.concatenate([[0, 0], c]), 2) if len(c) > 1 else c
        out.append(np.where(d < 0, -2 * d - 1, 2 * d))
    z = np.concatenate(out)
    assert z.max() < 65536, C["name"]
    return z.astype(np.uint16), kinds


def main(argv):
    names = [a for a in argv if not a.startswith("-")] or [*LOOPS, *PIECES]
    wrong = [n for n in names if n not in LOOPS and n not in PIECES]
    if wrong:
        sys.exit(f"No clip called {', '.join(wrong)}")
    with ProcessPoolExecutor(3) as pool:
        clips = list(pool.map(make, names))
    data, meta = [], []
    for C in clips:
        z, kinds = encode(C)
        data.append(z)
        c = C["check"]
        meta.append([C["name"], len(C["q"]), round(C["T"], 4), C["loop"] * 1 + (C["root"] is not None) * 2 + C["run"] * 4, round(C["v"], 3), C["on"], kinds])
        log(f"{C['name']:12s} {C['T']:5.2f} s {len(C['q']):4d} samples {C['v']:5.2f} m/s  slip {c['slip']:4.1f} cm  knee {c['knee'][0]:3.0f}..{c['knee'][1]:3.0f}  elbow {c['elbow'][0]:3.0f}..{c['elbow'][1]:3.0f}  fastest {c['fast']:5.0f} deg/s {c['which']:14s} sole {c['low']:5.1f} cm  hips {c['hips'][0]:.2f}..{c['hips'][1]:.2f}  {C['note']}")
    z = np.concatenate(data)
    blob = container({"lo": (z & 255).astype(np.uint8), "hi": (z >> 8).astype(np.uint8)}, {"scale": SCALE_Q, "clips": meta})
    log(f"{len(clips)} clips, {sum(C['T'] for C in clips):.0f} s, {len(blob) / 1024:.0f} KB")
    if len(names) == len(LOOPS) + len(PIECES) or "--write" in argv:
        OUT.write_bytes(blob)
        log(OUT)
    return clips


if __name__ == "__main__":
    main(sys.argv[1:])
