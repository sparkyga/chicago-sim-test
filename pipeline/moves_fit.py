"""Puts recorded movement on the skeleton of src/anim/rig.ts.

Source: data/raw/moves/cmu_2020_dfe3e9e0.h5, clips of the CMU Graphics Lab Motion Capture Database as fitted to one body
by DeepMind's dm_control. That fit cuts joints off at limits and gives every actor the same bones, so feet slide and jerk:
a thigh goes back 20 degrees at most, a knee never below 1, and the right upper arm never hangs closer than 27 degrees,
because its limits were not mirrored. Only what is reliable is taken over: how trunk, head and arms are turned, how the hips
travel, where the feet are in the air. What a foot does on the ground is built anew: it lands on the heel, lies flat, rolls
over the ball and leaves, without sliding, and the legs are solved again to reach it.

Axes here are those of the rig: +x forward, +y up, +z right, turns about y are positive to the left.
"""
import re
import sys
from functools import lru_cache
from pathlib import Path

import h5py
import numpy as np
from scipy.interpolate import CubicSpline
from scipy.ndimage import gaussian_filter1d
from scipy.signal import butter, sosfiltfilt
from scipy.spatial.transform import Rotation as R

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw" / "moves" / "cmu_2020_dfe3e9e0.h5"
DT, UP = 0.03, 4  # seconds between recorded frames; how many times finer the work is done

# ---- the skeleton, read from the game's own file ----
_ts = (ROOT / "src" / "anim" / "rig.ts").read_text()
BONES = re.findall(r"'(\w+)'", re.search(r"BONES = \[(.*?)\]", _ts).group(1))
PARENT = [int(q) for q in re.search(r"PARENT: readonly number\[\] = \[(.*?)\]", _ts).group(1).split(",")]
_num = lambda name, key: float(re.search(rf"{name} = \{{[^}}]*\b{key}: ([\d.]+)", _ts).group(1))
THIGH, SHIN, ANKLE, HALF = (_num("LEG", k) for k in ("thigh", "shin", "ankle", "half"))
UPPER, FORE, SHOULDER = (_num("ARM", k) for k in ("upper", "fore", "half"))
LEG, TALL = THIGH + SHIN, THIGH + SHIN + ANKLE
B = {b: i for i, b in enumerate(BONES)}
_arm = lambda s: [[0, 0.17, 0.03 * s], [0, 0, (SHOULDER - 0.03) * s], [0, -UPPER, 0], [0, -FORE, 0]]
_leg = lambda s: [[0, 0, HALF * s], [0, -THIGH, 0], [0, -SHIN, 0], [0.115, -0.045, 0]]
REST = np.array([[0, TALL, 0], [0, 0.1, 0], [0, 0.15, 0], [0, 0.22, 0], [0.008, 0.08, 0], *_arm(1), *_arm(-1), *_leg(1), *_leg(-1)])
assert "[0.115, -0.045, 0]" in _ts and "[0, 0.17, 0.03 * s]" in _ts and "[0, 0.1, 0], [0, 0.15, 0], [0, 0.22, 0], [0.008, 0.08, 0]" in _ts, "rig.ts has changed"
TWIN = [BONES.index(b[:-1] + ("L" if b[-1] == "R" else "R")) if re.search("[RL]$", b) else i for i, b in enumerate(BONES)]

# Where a shoe touches the ground, from the ankle of a level foot: back of the heel, ball, tip. The toes bend this far before the tip takes over.
HEEL, BALL, TIP, BEND = np.array([-0.062, -ANKLE, 0]), np.array([0.115, -ANKLE, 0]), np.array([0.185, -ANKLE, 0]), np.radians(38)

# ---- the recordings ----
_f = None
BODY = dict(root=0, lowback=10, upback=11, thorax=12, neck0=13, neck1=14, head=15)
SIDE = {"L": dict(hip=1, knee=2, ankle=3, toe=4, collar=17, upper=18, fore=19, hand=21), "R": dict(hip=6, knee=7, ankle=8, toe=9, collar=24, upper=25, fore=26, hand=28)}
CMU_LEG = 0.485934 + 0.498832
_cols = lambda *c: R.from_matrix(np.array(c, float).T)
WORLD = R.from_matrix([[1, 0, 0], [0, 0, 1], [0, -1, 0]])
# The axes of a rig bone inside the recorded one.
AX_BODY, AX_FOOT, AX_ARM = _cols([0, 0, 1], [0, 1, 0], [-1, 0, 0]), _cols([0, -1, 0], [0, 0, 1], [-1, 0, 0]), _cols([0, 0, -1], [0, 1, 0], [1, 0, 0])
AX_HAND = {"L": _cols([-1, 0, 0], [0, 1, 0], [0, 0, -1]), "R": R.identity()}
# Columns of `joints`: thigh forward and back, knee, upper arm about z, y, x.
JOINT = {"L": dict(thigh=2, knee=3, arm=(34, 35, 36)), "R": dict(thigh=9, knee=10, arm=(46, 47, 48))}


def names():
    global _f
    _f = _f or h5py.File(RAW, "r")
    return [k[4:] for k in _f]


def turn(a):
    """Rotation about y, for one angle or many."""
    a = np.asarray(a, float)
    return R.from_rotvec(np.stack([0 * a, a, 0 * a], -1))


def about(axis, a):
    a = np.asarray(a, float)
    v = np.zeros(a.shape + (3,))
    v[..., axis] = a
    return R.from_rotvec(v)


def smooth_q(r, f):
    """Apply `f` to the four numbers of a row of rotations, with signs that do not jump."""
    q = r.as_quat()
    s = np.cumprod(np.where(np.einsum("ij,ij->i", q[1:], q[:-1]) < 0, -1, 1))
    q[1:] *= s[:, None]
    return R.from_quat(f(q))


def mean_q(r, w=None):
    return r.mean(w)


def heading(r):
    f = r.apply([1, 0, 0])
    return np.unwrap(np.arctan2(-f[..., 2], f[..., 0]))


class Take:
    """One recording in our axes, still in the size of the recorded body. `p` joints, `w` turns of our bones in the world."""

    def __init__(self, name, t0=None, t1=None, rate=1.0, mirror=False):
        names()
        g = _f["CMU_" + name]["walkers/walker_0"]
        P = g["body_positions"][()].reshape(31, 3, -1).transpose(2, 0, 1).astype(float)
        Q = g["body_quaternions"][()].reshape(31, 4, -1).transpose(2, 0, 1).astype(float)
        J = g["joints"][()].T.astype(float)
        a = 0 if t0 is None else max(0, int(round(t0 / DT)))
        b = len(P) if t1 is None else min(len(P), int(round(t1 / DT)) + 1)
        pad0, pad1 = min(a, 12), min(len(P) - b, 12)  # a little more on both sides, so that filters have something to hold on to
        P, Q, J = (v[a - pad0:b + pad1] for v in (P, Q, J))
        n = len(P)
        t = np.arange(n) * DT / rate
        self.dt = DT / rate / UP
        self.cut = (pad0 * UP, (n - 1 - pad1) * UP)
        tt = np.arange((n - 1) * UP + 1) * self.dt
        self.name, self.t = name, tt
        p = np.stack([P[..., 0], P[..., 2], -P[..., 1]], -1)
        fine = lambda v: CubicSpline(t, v)(tt)
        self.p = fine(p)
        rot = lambda i, ax: smooth_q(WORLD * R.from_quat(Q[:, i][:, [1, 2, 3, 0]]) * ax, fine)
        w = {k: rot(i, AX_BODY) for k, i in BODY.items()}
        for s, D in SIDE.items():
            for k in ("hip", "knee", "collar"):
                w[k + s] = rot(D[k], AX_BODY)
            for k in ("ankle", "toe"):
                w[k + s] = rot(D[k], AX_FOOT)
            for k in ("upper", "fore"):
                w[k + s] = rot(D[k], AX_ARM)
            w["hand" + s] = rot(D["hand"], AX_HAND[s])
        # The right upper arm again, from its joint angles: where it was cut off at the limit it hangs like the left one.
        raw = lambda i: R.from_quat(Q[:, i][:, [1, 2, 3, 0]])
        z, y, x = (J[:, c] for c in JOINT["R"]["arm"])
        arm = lambda z: about(2, z) * about(1, y) * about(0, x)
        rest = raw(SIDE["R"]["collar"]).inv() * raw(SIDE["R"]["upper"]) * arm(z).inv()
        k = np.clip((np.radians(-36) - z) / np.radians(27), 0, 1)
        up = raw(SIDE["R"]["collar"]) * rest * arm(z - np.radians(17) * k * k * (3 - 2 * k))
        w["upperR"] = smooth_q(WORLD * up * AX_ARM, fine)
        self.bend = {s: fine(J[:, i]) for s, i in (("L", 37), ("R", 49))}
        self.knee = {s: fine(J[:, D["knee"]]) for s, D in JOINT.items()}
        # Moments at which hip or knee hit a limit: the foot is not where it was.
        self.off = {}
        for s, D in JOINT.items():
            bad = (J[:, D["thigh"]] > np.radians(19.6)) | (J[:, D["knee"]] < np.radians(1.2))
            self.off[s] = np.interp(tt, t, bad) > 0
        self.w = w
        if mirror:
            self.mirror()

    def mirror(self):
        """The same movement with left and right swapped."""
        flip = lambda r: R.from_quat(r.as_quat() * [-1, -1, 1, 1])
        self.p = self.p * [1, 1, -1]
        self.p = self.p[:, [0, 6, 7, 8, 9, 5, 1, 2, 3, 4, 10, 11, 12, 13, 14, 15, 16, 24, 25, 26, 27, 28, 29, 30, 17, 18, 19, 20, 21, 22, 23]]
        w = {k: flip(r) for k, r in self.w.items()}
        self.w = {(k[:-1] + ("L" if k[-1] == "R" else "R") if k[-1] in "LR" else k): r for k, r in w.items()}
        self.bend, self.off, self.knee = ({"L": v["R"], "R": v["L"]} for v in (self.bend, self.off, self.knee))
        return self

    def rotate(self, a):
        """Turn everything about the vertical, by one angle or one per frame about the point below the hips."""
        q = turn(a)
        n = len(self.p)
        if np.ndim(a):
            self.p = np.stack([q.apply(self.p[:, i]) for i in range(31)], 1)
        else:
            self.p = q.apply(self.p.reshape(-1, 3)).reshape(n, 31, 3)
        self.w = {k: q * r for k, r in self.w.items()}
        return self

    def mid(self):
        """The point between the hip joints, which is where our hips bone starts."""
        return (self.p[:, 1] + self.p[:, 6]) / 2


# ---- what is straight for an actor ----
# The markers sat a little differently on every actor. A piece of plain walking or standing shows how: there the trunk is upright,
# the head level, the arms hang, the feet are flat when they stand. Everything else of that actor is measured from it.
# Clip, from, to, whether it walks.
PLAIN = {
    "001": ("001_01", 0.0, 0.6), "002": ("002_01", None, None), "005": ("005_01", None, None), "006": ("006_01", None, None), "007": ("007_01", None, None), "008": ("008_04", None, None),
    "009": ("009_12", 0.5, 5.0), "010": ("010_04", 1.0, 4.4), "013": ("013_11", 0.0, 0.8), "014": ("014_06", 0.0, 0.4), "015": ("015_01", 0.0, 9.0), "016": ("016_15", None, None), "017": ("017_08", 0.5, 7.0),
    "024": ("024_01", 0.0, 0.6), "025": ("025_01", 0.0, 1.0), "026": ("026_01", None, None), "027": ("027_02", 0.0, 1.0), "029": ("029_01", None, None), "031": ("031_01", 0.0, 1.0), "032": ("032_01", None, None),
    "035": ("035_01", None, None), "036": ("036_02", 0.0, 2.5), "037": ("037_01", None, None), "038": ("038_01", None, None), "039": ("039_11", None, None), "040": ("040_02", 1.0, 4.0), "041": ("041_02", 0.3, 2.0),
    "045": ("045_01", None, None), "046": ("046_01", None, None), "047": ("047_01", None, None), "049": ("049_01", None, None), "056": ("056_01", None, None), "060": ("060_02", 0.0, 2.0), "061": ("061_01", 0.0, 2.0), "069": ("069_24", None, None),
    "075": ("075_01", 3.6, 5.0), "076": ("076_11", None, None), "077": ("077_28", 6.0, 40.0), "078": ("078_02", 0.0, 0.3), "082": ("082_15", None, None), "083": ("083_36", 1.5, 8.0), "086": ("086_02", 1.0, 7.0),
    "090": ("090_06", 0.0, 1.6), "091": ("091_62", 1.0, 13.0), "104": ("104_55", 0.0, 1.0), "105": ("091_62", 1.0, 13.0), "107": ("107_14", None, None), "108": ("108_01", 1.4, 4.4), "114": ("114_13", None, None), "118": ("118_08", 0.0, 1.2),
    "120": ("120_20", 0.0, 60.0), "124": ("124_04", 0.0, 0.3), "127": ("127_37", 0.0, 0.6), "128": ("128_08", 0.8, 1.8), "132": ("132_46", 1.6, 9.5), "133": ("133_14", None, None), "139": ("139_28", 8.0, 24.0), "140": ("139_28", 8.0, 24.0), "143": ("143_32", 0.3, 5.0),
}


def deg(*a):
    return [np.radians(q) for q in a]


@lru_cache(None)
def neutral(actor):
    """Corrections per bone: what to turn a recorded bone by, in its own axes, so that plain is plain."""
    T = Take(*PLAIN[actor])
    a, b = T.cut
    sl = slice(a, b + 1)
    h = turn(-gaussian_filter1d(heading(T.w["root"]), 0.4 / T.dt, mode="nearest"))
    m = {k: mean_q((h * r)[sl]) for k, r in T.w.items()}
    K = {}
    # Upright means: hips a touch forward, chest too, the neck forward a little and the head level.
    for k, lean in (("root", -2), ("lowback", -2.5), ("upback", -3), ("thorax", -3), ("neck0", -9), ("neck1", -7), ("head", 0)):
        K[k] = m[k].inv() * about(2, np.radians(lean))
    walks = np.linalg.norm(np.ptp(T.p[sl, 0][:, [0, 2]], 0)) > 1.5
    for s, sg in (("R", 1), ("L", -1)):
        K["collar" + s] = m["collar" + s].inv() * m["thorax"] * K["thorax"]
        # The upper arm hangs 7 degrees off the body and swings about as far back as forward; the elbow bends straight ahead and a little inward.
        K["upper" + s] = m["upper" + s].inv() * R.from_euler("ZXY", [0.02 if walks else 0.0, -sg * np.radians(8), sg * np.radians(12)])
        # The wrist hangs loose with the thumb forward and a little in.
        rel = mean_q((T.w["fore" + s].inv() * T.w["hand" + s])[sl])
        K["hand" + s] = rel.inv() * R.from_euler("YXZ", [sg * np.radians(18), 0, np.radians(6)])
        # Knees point ahead, a little out.
        K["hip" + s] = m["hip" + s].inv() * R.from_euler("ZXY", [m["hip" + s].as_euler("ZXY")[0], m["hip" + s].as_euler("ZXY")[1], -sg * np.radians(4)])
        # A foot is flat where it stands longest: the quietest moments with the toes low.
        D = SIDE[s]
        sp = sum(np.linalg.norm(np.gradient(T.p[:, D[j]], T.dt, axis=0), axis=1) for j in ("ankle", "toe"))[sl]
        lo = T.p[sl, D["toe"], 1] - np.percentile(T.p[sl, D["toe"], 1], 5)
        ok = (sp <= np.percentile(sp, 18)) & (lo < 0.06)
        flat = mean_q((h * T.w["ankle" + s])[sl][ok])
        yaw = -sg * np.radians(6)
        K["ankle" + s] = flat.inv() * turn(yaw)
        K["toe" + s] = mean_q((h * T.w["toe" + s])[sl][ok]).inv() * turn(yaw)
        K["y" + s] = float(np.median((T.p[sl, D["ankle"], 1])[ok]))  # how high the ankle is then
    return K


def split(q, k=0.5):
    """A part of a rotation."""
    return R.from_rotvec(q.as_rotvec() * k)


def between(a, b, k=0.5):
    return a * split(a.inv() * b, k)


def straight(T, K=None):
    """The corrected turns of our bones in the world, without the legs, which are solved later."""
    K = K or neutral(T.name[:3])
    w = {k: r * K[k] for k, r in T.w.items() if k in K}
    o = {"hips": w["root"], "chest": w["thorax"], "spine": between(w["root"], w["thorax"], 0.5), "neck": between(w["neck0"], w["neck1"]), "head": w["head"]}
    o["spine"] = between(o["spine"], between(w["lowback"], w["upback"]), 0.5)
    for s in "RL":
        o["collar" + s] = w["collar" + s]
        o["upper" + s] = w["upper" + s]
        o["upper" + s], fore = elbow(w["upper" + s], np.maximum(T.bend[s], np.radians(5)), 1 if s == "R" else -1, o["chest"], T.dt)
        hand = T.w["fore" + s].inv() * T.w["hand" + s] * K["hand" + s]
        o["fore" + s], o["hand" + s] = wrist(fore, hand, 1 if s == "R" else -1)
        o["thigh" + s] = T.w["hip" + s] * K["hip" + s]
        o["foot" + s] = T.w["ankle" + s] * K["ankle" + s]
        o["toe" + s] = T.w["toe" + s] * K["toe" + s]
    return o


def elbow(upper, bend, sg, chest, dt):
    """The elbow is a hinge. With a nearly straight arm nobody can tell where it points, and the recording jumps about:
    then it turns to where a hanging elbow points, ahead and a little inward."""
    down, ahead = upper.apply([0, -1, 0]), upper.apply([1, 0, 0])
    rest = chest.apply([1, 0.0, -0.3 * sg])
    k = np.clip((np.degrees(bend) - 6) / 26, 0, 1)[:, None]
    e = ahead * k + rest * (1 - k) * 0.6
    e -= down * np.sum(e * down, -1, keepdims=True)
    e = gaussian_filter1d(e / np.linalg.norm(e, axis=1, keepdims=True), 0.03 / dt, axis=0, mode="nearest")
    e -= down * np.sum(e * down, -1, keepdims=True)
    e /= np.linalg.norm(e, axis=1, keepdims=True)
    u = R.from_matrix(np.stack([e, -down, np.cross(e, -down)], -1))
    return u, u * about(2, bend)


def wrist(fore, hand, sg, keep=0.75):
    """Share the turn of the palm between forearm and hand, and tame the wrist, which was recorded badly."""
    q = hand.as_quat()
    tw = 2 * np.arctan2(q[:, 1], q[:, 3])
    tw = np.arctan2(np.sin(tw), np.cos(tw))
    swing = (hand * about(1, -tw)).as_rotvec() * keep
    lim = np.radians(50)
    n = np.linalg.norm(swing, axis=1, keepdims=True)
    swing *= np.where(n > lim, lim / np.maximum(n, 1e-9), 1)
    tw = np.clip(tw, -1.5, 1.5)
    return fore * about(1, tw / 2), fore * about(1, tw / 2) * R.from_rotvec(swing) * about(1, tw / 2)


# ---- legs ----
def knees(hip, ankle, pole):
    """Turns of thigh and shin that put the ankle where it should be. `pole` is roughly where the knee points."""
    d = ankle - hip
    L = np.linalg.norm(d, axis=-1)
    reach = np.minimum(L, LEG * 0.9995)
    d = d / L[..., None]
    x = (THIGH**2 - SHIN**2 + reach**2) / (2 * reach)
    h = np.sqrt(np.maximum(0, THIGH**2 - x**2))
    side = pole - d * np.sum(pole * d, -1, keepdims=True)
    side /= np.linalg.norm(side, axis=-1, keepdims=True)
    knee = hip + d * x[..., None] + side * h[..., None]
    end = hip + d * reach[..., None]
    up = lambda a, b: (a - b) / np.linalg.norm(a - b, axis=-1, keepdims=True)
    z = np.cross(side, -d)  # the axis of the knee: +x turned to +y is about +z
    z /= np.linalg.norm(z, axis=-1, keepdims=True)

    def frame(y):
        return R.from_matrix(np.stack([np.cross(y, z), y, z], -1))

    return frame(up(hip, knee)), frame(up(knee, end)), L / LEG


def arms(shoulder, wrist_, pole):
    """Turns of upper arm and forearm that put the wrist where it should be. `pole` is where the elbow points."""
    d = wrist_ - shoulder
    L = np.linalg.norm(d, axis=-1)
    reach = np.clip(L, 0.06, (UPPER + FORE) * 0.997)
    d = d / L[..., None]
    x = (UPPER**2 - FORE**2 + reach**2) / (2 * reach)
    h = np.sqrt(np.maximum(0, UPPER**2 - x**2))
    out = pole - d * np.sum(pole * d, -1, keepdims=True)
    out /= np.linalg.norm(out, axis=-1, keepdims=True)
    joint, end = shoulder + d * x[..., None] + out * h[..., None], shoulder + d * reach[..., None]
    z = np.cross(out, d)
    z /= np.linalg.norm(z, axis=-1, keepdims=True)
    up = lambda a, b: (a - b) / np.linalg.norm(a - b, axis=-1, keepdims=True)
    frame = lambda y: R.from_matrix(np.stack([np.cross(y, z), y, z], -1))
    return frame(up(shoulder, joint)), frame(up(joint, end))


def length(bend):
    """How far apart hip and ankle are when the knee is bent by `bend`."""
    return np.sqrt(THIGH**2 + SHIN**2 + 2 * THIGH * SHIN * np.cos(bend))


def lowpass(v, dt, hz, order=2):
    n = len(v)
    if hz * 2 * dt >= 1:
        return v
    pad = min(n - 1, int(1.2 / (hz * dt)))
    return sosfiltfilt(butter(order, hz * 2 * dt, output="sos"), v, axis=0, padlen=pad)


def soft(a, dead):
    """Zero within `dead`, and smooth beyond it."""
    b = np.abs(a)
    return np.sign(a) * np.where(b < dead, 0, np.where(b < 3 * dead, (b - dead) ** 2 / (4 * dead), b - 2 * dead))


def pitch_of(r):
    """Toes up is positive, also beyond upright. Then what is left of the turn: yaw and roll."""
    e = r.as_euler("ZYX")
    return e[..., 0], e[..., 1], e[..., 2]


def toes(pitch):
    """How far the toes bend when the heel is up by `pitch` and they stay on the ground."""
    h = np.maximum(0, -np.asarray(pitch, float))
    return np.where(h < BEND * 0.7, h, BEND * 0.7 + BEND * 0.6 * np.tanh((h - BEND * 0.7) / (BEND * 0.6)))


def standing(pitch, yaw):
    """Where the ankle of a foot is, seen from where it is when it lies flat at the same place: up on the heel, on the ball, or on the tip."""
    p = np.asarray(pitch, float)
    flat = lambda a: np.stack([np.cos(a), np.sin(a), 0 * a], -1)  # a pitched +x
    rot = lambda a, v: np.stack([np.cos(a) * v[0] - np.sin(a) * v[1], np.sin(a) * v[0] + np.cos(a) * v[1], 0 * a], -1)
    heel = HEEL - rot(p, HEEL)
    lift = p + toes(p)  # pitch of the toes themselves, not above zero
    ball = TIP - flat(lift) * (TIP[0] - BALL[0])
    ball = ball + rot(lift, np.array([0, 0.03, 0])) - rot(p, BALL + [0, 0.03, 0])
    return turn(np.broadcast_to(yaw, p.shape)).apply(np.where((p > 0)[..., None], heel, ball).reshape(-1, 3)).reshape(p.shape + (3,))


def hermite(u, a, da, b, db):
    """From a to b with given slopes, u from 0 to 1."""
    u = u[:, None]
    return (2 * u**3 - 3 * u**2 + 1) * a + (u**3 - 2 * u**2 + u) * da + (3 * u**2 - 2 * u**3) * b + (u**3 - u**2) * db


def pack(world, hips):
    """World turns of all bones to turns relative to the parent."""
    n = len(hips)
    q = np.zeros((n, len(BONES), 4))
    for i, b in enumerate(BONES):
        q[:, i] = (world[b] if PARENT[i] < 0 else world[BONES[PARENT[i]]].inv() * world[b]).as_quat()
    q *= np.where(q[..., 3:] < 0, -1, 1)
    return hips, q


def solve(hips, q):
    """Places (n, bones, 3) and turns of all bones, as Body.solve does it."""
    n = len(hips)
    w, p = [None] * len(BONES), np.zeros((n, len(BONES), 3))
    for i in range(len(BONES)):
        r, P = R.from_quat(q[:, i]), PARENT[i]
        w[i] = r if P < 0 else w[P] * r
        p[:, i] = hips if P < 0 else p[:, P] + w[P].apply(REST[i])
    return p, w


def log(*a):
    print(*a, file=sys.stderr, flush=True)
