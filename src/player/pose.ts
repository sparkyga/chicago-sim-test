import type { V3 } from '../anim/rig';
import { ANKLE, type Pose } from '../anim/solve';
import type { Climb } from './climb';

type Two = [V3, V3];
const { sin, cos, max, min, floor, PI } = Math, cl = (v: number) => max(0, min(1, v)), sm = (a: number, b: number, v: number) => { const k = cl((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** A foot on its way from a to b between the moments t0 and t1: up first, then ahead. */
const swing = (a: V3, b: V3, t: number, t0: number, t1: number, lift: number): V3 => { const d = t1 - t0, x = sm(t0 + d * 0.25, t1, t), y = sm(t0, t1 - d * 0.25, t); return [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * y + lift * sin(PI * cl((t - t0) / d)), a[2] + (b[2] - a[2]) * x]; };

/** Over an edge: the foot comes up behind it before it goes across, and down on the other side only when it is well past it. */
const across = (a: V3, top: V3, b: V3, t: number, t0: number, t1: number, t2: number): V3 => {
  if (t < t1) { const d = t1 - t0, x = sm(t0 + d * 0.35, t1 + d * 0.2, t), y = sm(t0, t1 - d * 0.12, t); return [a[0] + (top[0] - a[0]) * x, a[1] + (top[1] - a[1]) * y, a[2] + (top[2] - a[2]) * x]; }
  const x0 = sm(t0 + (t1 - t0) * 0.35, t1 + (t1 - t0) * 0.2, t1), d = t2 - t1, x = cl((t - t1) / (d * 0.72)), y = sm(t1 + d * 0.22, t2, t), g = 1 - (1 - x) * (1 - x), m = 1 - (1 - x0) * (1 - x);
  return [a[0] + (top[0] - a[0]) * min(1, m) + (b[0] - top[0]) * g, top[1] + (b[1] - top[1]) * y, top[2] + (b[2] - top[2]) * g];
};

/** Hands that are not on anything, right one first: where they are, where the palm faces and the fingers point. */
const FREE = (x: number, y: number): [Two, Two, Two] => [[[x, y, 0.27], [x, y, -0.27]], [[0, -0.15, -1], [0, -0.15, 1]], [[0.45, -1, 0], [0.45, -1, 0]]];
/** Hands on an edge at (x, y) that take hold with weight `hold`. Below the edge they hang from it by the fingers, above it the palms press down on it: `over` is how far the shoulders are above it. */
function onEdge(at: Two, over: number, hold: number[], x: number, y: number): Pick<Pose, 'hands' | 'palm' | 'tips' | 'grip'> {
  const a = (PI / 2) * sm(-0.3, 0.3, over), s = sin(a), c = cos(a), [H, P, T] = FREE(x, y);
  return {
    hands: [0, 1].map((i) => mix(H[i], [at[i][0] - 0.07 + 0.08 * s, at[i][1] - 0.05 + 0.05 * s, at[i][2]], hold[i])) as Two,
    palm: [0, 1].map((i) => mix(P[i], [c, -s, 0], hold[i])) as Two, tips: [0, 1].map((i) => mix(T[i], [s, c, i ? 0.12 : -0.12], hold[i])) as Two,
    grip: [0.3 + hold[0] * (0.25 - 0.45 * s), 0.3 + hold[1] * (0.25 - 0.45 * s)],
  };
}

/** The same with left and right the other way round. */
function flip(p: Pose): Pose {
  const n = (v?: number) => (v === undefined ? v : -v), z = (a?: V3 | null): V3 | null => (a ? [a[0], a[1], -a[2]] : null), two = <T>(a?: readonly T[]) => (a ? [a[1], a[0]] as [T, T] : undefined), dir = (a?: readonly (V3 | null)[] | null) => (a ? [z(a[1]), z(a[0])] as [V3 | null, V3 | null] : undefined), turn = (a?: V3): V3 | undefined => a && [-a[0], a[1], -a[2]];
  return { ...p, hip: z(p.hip)!, twist: n(p.twist), face: n(p.face), tilt: n(p.tilt), hands: dir(p.hands) as Two, feet: dir(p.feet) as Two, palm: dir(p.palm), tips: dir(p.tips), bend: dir(p.bend), bar: dir(p.bar), toe: two(p.toe), out: two(p.out), knee: two(p.knee), grip: two(p.grip), hips: turn(p.hips), spine: turn(p.spine), chest: turn(p.chest) };
}

/** The figure during a climb. Hands and feet stay where they have taken hold while the body goes past them. (x, y, z) is where the feet of the body are now. */
export function climbPose(c: Climb, x: number, y: number, z: number): Pose {
  if (c.ladder) return onLadder(c, y);
  if (c.kind !== 'vault') return c.side < 0 ? flip(make(c, x, y, z, -1)) : make(c, x, y, z, 1);
  // The knees are soft when the feet arrive, the trunk comes forward over them.
  const p = make(c, x, y, z, 1), k = sm(0.66, 1, c.t); p.hip[1] -= 0.11 * k; p.hip[0] -= 0.03 * k; p.lean += 0.16 * k; return p;
}
/** With `m` -1 in the mirror: right is left, and `flip` turns it back. */
function make(c: Climb, x: number, y: number, z: number, m: 1 | -1): Pose {
  const [ex, ez] = c.dir, { t, kind, edge: E } = c, side = c.side, here = (p: V3): V3 => [(p[0] - x) * ex + (p[2] - z) * ez, p[1] - y, m * ((p[2] - z) * ex - (p[0] - x) * ez)];
  /** A place so far ahead of a point of the climb, to the right of it and above it, seen from the body. */
  const by = (p: V3, ahead: number, right: number, up: number): V3 => here([p[0] + ex * ahead - ez * right * m, p[1] + up, p[2] + ez * ahead + ex * right * m]);
  const hold = m > 0 ? c.hold : [c.hold[1], c.hold[0]], hands = (m > 0 ? [here(c.hands[0]), here(c.hands[1])] : [here(c.hands[1]), here(c.hands[0])]) as Two, end = (r: number, a = 0): V3 => by(c.to, a, r, ANKLE), from = (r: number, a = 0): V3 => by(c.from, a, r, ANKLE);

  if (kind === 'vault' && c.style === 1) {
    // Both hands on top at arm's length, the hips come up behind them, the knees go through between the arms.
    const u = sin(PI * cl(t * 1.12)), a = sm(0, 0.28, t) - sm(0.4, 0.85, t), H = onEdge(hands, 0.6, hold, 0.26, 1.06), leg = (k: number, lag: number): V3 => { const q = sm(0.22 + lag, 0.86 + lag, t); return [-0.34 * sin(PI * cl(t * 2.2)) * (1 - q) + 0.3 * q, ANKLE + (0.55 - 0.08 * q) * u, 0.09 * k]; };
    return { ...H, seat: true, hip: [-0.12 * a, 0.89 - 0.12 * u, 0], lean: 0.12 + 0.82 * a + 0.16 * u, look: -0.15 * a, chest: [0, 0.12 * u, 0], feet: [leg(1, side > 0 ? 0 : 0.05), leg(-1, side > 0 ? 0.05 : 0)], toe: [-0.5 * a - 0.1 * u, -0.5 * a - 0.1 * u], knee: [0.05, 0.05] };
  }
  if (kind === 'vault' && c.style! > 1) {
    // One leg after the other, each over the edge at its own place: at a run like over a hurdle, slowly with both hands on top.
    const run = c.style === 2, way = Math.hypot(c.to[0] - c.from[0], c.to[2] - c.from[2]) || 1, te = ((E[0] - c.from[0]) * ex + (E[2] - c.from[2]) * ez) / way, t1 = max(0.2, min(0.55, te - (run ? 0.34 : 0.1) / way)), t2 = max(t1 + 0.22, min(0.86, te + (run ? 0.2 : 0.24) / way)), up = sin(PI * cl(t)), k = side;
    const lead = (run ? 0.09 : 0.17) * k, wide = (run ? 0.27 : 0.2) * -k, over1 = by(E, 0.03, lead, run ? 0.17 : 0.15), over2 = by(E, 0.02, wide, 0.2);
    const first = across(from(0.1 * k), over1, end(0.09 * k, run ? 0.16 : 0.06), t, 0, t1, 0.9), last = across(from(-0.1 * k), over2, end(-0.1 * k, run ? -0.1 : -0.06), t, t2 * 0.3, t2, 1), feet = (k > 0 ? [first, last] : [last, first]) as Two, H = onEdge(hands, 0.6, hold, 0.24, 1.04);
    // A leg is only so long: what is still far behind has left the ground.
    for (const f of feet) { const d = Math.hypot(f[0], f[1] - 0.86, f[2]); if (d > 0.8) { const q = 0.8 / d; f[0] *= q; f[1] = 0.86 + (f[1] - 0.86) * q; f[2] *= q; } }
    // At a run the arm on the other side reaches ahead with the leg.
    if (run) { const a = sm(0, t1, t) - sm(t2, 1, t), i = k > 0 ? 1 : 0; H.hands[i] = [0.24 + 0.24 * a, 1.04 + 0.16 * a, (i ? -1 : 1) * (0.25 - 0.08 * a)]; H.hands[1 - i] = [0.2 - 0.34 * a, 1.04 + 0.02 * a, (i ? 1 : -1) * (0.27 + 0.1 * a)]; }
    const toe = (on: number) => -0.45 * sin(PI * cl(on)), T = [toe(t / t1) * (run ? -0.2 : 1), toe((t - t2 * 0.35) / (t2 * 0.8))];
    return { ...H, seat: true, hip: [run ? 0 : -0.05 * up, 0.89 - (run ? 0.02 : 0.08) * up, (run ? 0 : 0.05 * k) * up], lean: 0.1 + (run ? 0.34 : 0.3) * up, twist: (run ? 0.22 : -0.1) * k * up, hips: [0, 0, (run ? 0.1 : -0.16) * k * up], look: -0.06 * up, feet, toe: (k > 0 ? T : [T[1], T[0]]) as [number, number], out: (k > 0 ? [0, 0.4 * up] : [0.4 * up, 0]) as [number, number], knee: (k > 0 ? [0, 0.5 * up] : [0.5 * up, 0]) as [number, number] };
  }
  if (kind === 'vault') {
    // One hand on top, the legs together past the other side of it, the trunk leans over the hand.
    const up = sin(PI * cl(t)), w = side > 0 ? 1 : 0, back = 1 - t, H = onEdge(hands, 0.6, hold, 0.2 + 0.15 * up, 1.0 + 0.12 * up);
    const leg = (k: number, lag: number): V3 => { const u = sin(PI * cl(t * 1.12 - lag)); return [(k * side > 0 ? 0.12 * back + 0.3 * t : -0.2 * back - 0.16 * t) * (1 - u) + (0.32 - 0.3 * t) * u, ANKLE + 0.52 * u, 0.1 * k + side * 0.34 * u]; };
    H.hands[1 - w] = [0.22 + 0.1 * up, 1.02 + 0.16 * up, (w ? 1 : -1) * (0.3 + 0.14 * up)];
    return { ...H, seat: true, hip: [-0.04, 0.89 - 0.2 * up, side * 0.1 * up], lean: 0.12 + 0.5 * up, twist: -side * 0.15 * up, hips: [0, 0, -side * 0.32 * up], spine: [0, 0, -side * 0.12 * up], chest: [0, 0, -side * 0.16 * up], feet: [leg(1, side > 0 ? 0.12 : 0), leg(-1, side > 0 ? 0 : 0.12)], toe: [-0.35 * up, -0.35 * up], look: -0.1 * up, knee: [side * 0.2 * up, -side * 0.2 * up] };
  }

  if (kind === 'step') {
    // A foot on top, the hands beside it if it is high, and up over that knee. The hips take their own way, or the legs would have to stretch.
    const hip = c.from[1] + 0.87 + (c.to[1] + 0.03 - c.from[1]) * sm(0.16, 0.92, t) - y, on = E[1] - y, high = sm(0.6, 0.85, c.rise), bow = Math.acos(max(0.3, min(1, (on + 0.55 - hip) / 0.42))), lean = (0.3 + 0.75 * bow) * (sm(0, 0.24, t) - sm(0.45, 0.95, t));
    const late = 0.45 + 0.13 * sm(0.75, 1.1, c.rise), R = swing(from(0.1), by(E, 0.14, 0.1, ANKLE), t, -0.04, late, 0.04), L = swing(from(-0.1, -0.12), end(-0.1, 0.1), t, 0.34, 0.95, 0.12);
    return { ...onEdge(hands, 0.5, [hold[0] * high, hold[1] * high], 0.16, 0.92), seat: true, hip: [-0.1 * (sm(0, 0.25, t) - sm(0.35, 0.8, t)), hip, 0], lean, look: 0.1 * lean, feet: [R, L], toe: [-0.25 * (sm(0.02, 0.15, t) - sm(late - 0.2, late, t)), -0.55 * (sm(0.12, 0.35, t) - sm(0.6, 0.92, t))] };
  }

  // Up by the hands: hang, a foot against the wall, pull, press, then a foot on top.
  const cross = kind === 'over', wet = kind === 'water', kneel = c.style === 1, top = cross ? 0.5 : 0.7, on = E[1] - y, over = 1.28 - on, hang = sm(0.03, 0.16, t) - sm(top - 0.24, top, t), press = 0.35 * sm(top * 0.3, top * 0.6, t) + 0.65 * sm(top - 0.24, top - 0.02, t) - sm(top + 0.02, 0.98, t);
  const kick = (k: number): V3 => [-0.14 - 0.05 * k, 0.2 + 0.09 * sin(t * 24 + (k > 0 ? 0 : PI)), 0.11 * k], wall = (k: number, down: number): V3 => (wet && c.rise < 1 ? kick(k) : by(E, -0.1, 0.12 * k, -down));
  const W = [wall(1, 1.22), wall(-1, 0.92)] as Two, A = [mix(wet ? kick(1) : from(0.1), W[0], sm(0.02, 0.17, t)), mix(wet ? kick(-1) : from(-0.1, -0.1), W[1], sm(top * 0.3, top * 0.55, t))] as Two;
  // The leg that comes last hangs down until its turn.
  const loose = mix(A[1], [-0.08, 0.16, -0.12], sm(top * 0.72, top * 0.95, t));
  const feet: Two = cross
    // Out to the side and round: straight up under the hips the knee would not know where to go.
    ? [t < 0.64 ? swing(A[0], by(E, 0.02, 0.34, 0.12), t, 0.3, 0.62, 0.05) : swing(by(E, 0.02, 0.34, 0.12), end(0.1, 0.02), t, 0.66, 1, 0.1), t < 0.76 ? swing(loose, by(E, 0.08, -0.3, 0.16), t, 0.5, 0.76, 0.06) : swing(by(E, 0.08, -0.3, 0.16), end(-0.1, -0.05), t, 0.76, 1, 0.06)]
    : [kneel ? (t < top + 0.04 ? swing(A[0], by(E, -0.34, 0.17, 0.06), t, top * 0.6, top + 0.02, 0) : swing(by(E, -0.34, 0.17, 0.06), by(E, 0.2, 0.12, ANKLE), t, top + 0.04, top + 0.2, 0.09)) : swing(A[0], by(E, 0.18, 0.12, ANKLE), t, top * 0.62, top + 0.06, 0.08), swing(loose, end(-0.1, 0.1), t, top + 0.04, 1, 0.12)];
  return {
    ...onEdge(hands, over, hold, 0.12, 1), seat: true,
    hip: [-0.06 * hang - 0.05 * press, 0.89 - 0.1 * press - (cross ? 0.1 * (sm(0.4, 0.6, t) - sm(0.8, 1, t)) : 0), 0], lean: 0.06 + 0.08 * hang + 0.72 * press, look: -0.3 * hang + 0.12 * press, twist: cross ? 0.25 * press : 0,
    feet, toe: [0.4 * (sm(0.05, 0.18, t) - sm(top * 0.6, top * 0.8, t)) * (wet ? -1 : 1) - (kneel ? 1.1 * (sm(top * 0.72, top, t) - sm(top + 0.05, top + 0.19, t)) : 0), (wet ? -0.5 : 0.35) * (sm(top * 0.3, top * 0.55, t) - sm(top * 0.7, top * 0.9, t)) - 0.6 * (sm(top * 0.75, top, t) - sm(0.8, 0.97, t))],
  };
}

/** How far a foot stays below the feet of the body before it takes the next rung. */
const LOW = 0.05;
/** On a ladder of world/ladders.ts: rungs every 0.3 m, the highest 0.12 m below the top, 0.26 m ahead of the body, with rails that go on above. Opposite hand and foot move together, two rungs at a time. */
function onLadder(c: Climb, y: number): Pose {
  const l = c.ladder!, first = l.y1 - 0.12, h = y - LOW - first, up = c.speed;
  /** Height of a hand or foot over the feet of the body, and how far it is on its way to the next hold. */
  const hold = (phase: number, from: number): [number, number] => { const q = h / 0.6 + phase, n = floor(q), u = max(0, (q - n) * 2 - 1); return [0.6 * (n + u * u * (3 - 2 * u)) + from - h - LOW, sin(u * PI)]; };
  const hand = (phase: number, from: number, k: number): [V3, V3] => { const [v, a] = hold(phase, from), top = first - y, r = sm(top + 0.02, top + 0.25, v); return [[0.26 - 0.07 * a, v, k * (0.13 + 0.08 * r)], mix([0, 0, -k], [0, 1, 0], r)]; }; // above the last rung they hold the rails
  const foot = (phase: number, from: number, k: number): V3 => { const [v, a] = hold(phase, from); return [0.155 - 0.1 * a, v + 0.093, 0.1 * k]; };
  const R = hand(0, 1.5, 1), L = hand(0.5, 1.2, -1), s = sin((h / 0.6) * PI * 2), work = min(1, Math.abs(up) / 1.2), pull = work * cos((h / 0.6) * PI * 4 - 0.6); // the legs push twice in a round, and the hips rise with them
  return { seat: true, hip: [-0.075 - 0.02 * pull, 0.86 + 0.022 * pull, 0.036 * s], lean: 0.12 + 0.05 * pull, twist: 0.17 * s, hips: [-0.12 * s, 0, 0.07 * s], chest: [0, 0, 0.09 * s], face: -0.12 * s, look: up < -0.2 ? 0.55 : -0.3, hands: [R[0], L[0]], bar: [R[1], L[1]], grip: [0.9, 0.9], feet: [foot(0.5, 0, 1), foot(0, 0.3, -1)], toe: [0.08, 0.08], out: [0.1, 0.1] };
}
