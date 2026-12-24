import type { V3 } from '../anim/rig';
import { ANKLE, type Pose } from '../anim/solve';
import type { Climb } from './climb';

type Two = [V3, V3];
const { sin, cos, max, min, floor, PI } = Math, cl = (v: number) => max(0, min(1, v)), sm = (a: number, b: number, v: number) => { const k = cl((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** A foot on its way from a to b between the moments t0 and t1: up first, then ahead. */
const swing = (a: V3, b: V3, t: number, t0: number, t1: number, lift: number): V3 => { const d = t1 - t0, x = sm(t0 + d * 0.25, t1, t), y = sm(t0, t1 - d * 0.25, t); return [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * y + lift * sin(PI * cl((t - t0) / d)), a[2] + (b[2] - a[2]) * x]; };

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

/** The figure during a climb. Hands and feet stay where they have taken hold while the body goes past them. (x, y, z) is where the feet of the body are now. */
export function climbPose(c: Climb, x: number, y: number, z: number): Pose {
  if (c.ladder) return onLadder(c, y);
  const [ex, ez] = c.dir, { t, hold, kind, edge: E } = c, side = c.side, here = (p: V3): V3 => [(p[0] - x) * ex + (p[2] - z) * ez, p[1] - y, (p[2] - z) * ex - (p[0] - x) * ez];
  /** A place so far ahead of a point of the climb, to the right of it and above it, seen from the body. */
  const by = (p: V3, ahead: number, right: number, up: number): V3 => here([p[0] + ex * ahead - ez * right, p[1] + up, p[2] + ez * ahead + ex * right]);
  const hands = [here(c.hands[0]), here(c.hands[1])] as Two, end = (r: number, a = 0): V3 => by(c.to, a, r, ANKLE), from = (r: number, a = 0): V3 => by(c.from, a, r, ANKLE);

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
    const R = swing(from(0.1), by(E, 0.17, 0.1, ANKLE), t, 0.04, 0.4, 0.1), L = swing(from(-0.1, -0.12), end(-0.1, 0.1), t, 0.34, 0.95, 0.12);
    return { ...onEdge(hands, 0.5, [hold[0] * high, hold[1] * high], 0.16, 0.92), seat: true, hip: [-0.1 * (sm(0, 0.25, t) - sm(0.35, 0.8, t)), hip, 0], lean, look: 0.1 * lean, feet: [R, L], toe: [-0.25 * (sm(0.02, 0.15, t) - sm(0.25, 0.4, t)), -0.55 * (sm(0.12, 0.35, t) - sm(0.6, 0.92, t))] };
  }

  // Up by the hands: hang, a foot against the wall, pull, press, then a foot on top.
  const cross = kind === 'over', wet = kind === 'water', top = cross ? 0.5 : 0.7, on = E[1] - y, over = 1.28 - on, hang = sm(0.03, 0.16, t) - sm(top - 0.24, top, t), press = 0.35 * sm(top * 0.3, top * 0.6, t) + 0.65 * sm(top - 0.24, top - 0.02, t) - sm(top + 0.02, 0.98, t);
  const kick = (k: number): V3 => [-0.14 - 0.05 * k, 0.2 + 0.09 * sin(t * 24 + (k > 0 ? 0 : PI)), 0.11 * k], wall = (k: number, down: number): V3 => (wet && c.rise < 1 ? kick(k) : by(E, -0.1, 0.12 * k, -down));
  const W = [wall(1, 1.22), wall(-1, 0.92)] as Two, A = [mix(wet ? kick(1) : from(0.1), W[0], sm(0.02, 0.17, t)), mix(wet ? kick(-1) : from(-0.1, -0.1), W[1], sm(top * 0.3, top * 0.55, t))] as Two;
  // The leg that comes last hangs down until its turn.
  const loose = mix(A[1], [-0.08, 0.16, -0.12], sm(top * 0.72, top * 0.95, t));
  const feet: Two = cross
    // Out to the side and round: straight up under the hips the knee would not know where to go.
    ? [t < 0.64 ? swing(A[0], by(E, 0.02, 0.34, 0.12), t, 0.3, 0.62, 0.05) : swing(by(E, 0.02, 0.34, 0.12), end(0.1, 0.02), t, 0.66, 1, 0.1), t < 0.76 ? swing(loose, by(E, 0.08, -0.3, 0.16), t, 0.5, 0.76, 0.06) : swing(by(E, 0.08, -0.3, 0.16), end(-0.1, -0.05), t, 0.76, 1, 0.06)]
    : [swing(A[0], by(E, 0.18, 0.12, ANKLE), t, top * 0.62, top + 0.06, 0.08), swing(loose, end(-0.1, 0.1), t, top + 0.04, 1, 0.12)];
  return {
    ...onEdge(hands, over, hold, 0.12, 1), seat: true,
    hip: [-0.06 * hang - 0.05 * press, 0.89 - 0.1 * press - (cross ? 0.1 * (sm(0.4, 0.6, t) - sm(0.8, 1, t)) : 0), 0], lean: 0.06 + 0.08 * hang + 0.72 * press, look: -0.3 * hang + 0.12 * press, twist: cross ? 0.25 * press : 0,
    feet, toe: [0.4 * (sm(0.05, 0.18, t) - sm(top * 0.6, top * 0.8, t)) * (wet ? -1 : 1), (wet ? -0.5 : 0.35) * (sm(top * 0.3, top * 0.55, t) - sm(top * 0.7, top * 0.9, t)) - 0.6 * (sm(top * 0.75, top, t) - sm(0.8, 0.97, t))],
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
  const R = hand(0, 1.5, 1), L = hand(0.5, 1.2, -1), s = sin((h / 0.6) * PI * 2);
  return { seat: true, hip: [-0.07, 0.86, 0.025 * s], lean: 0.12, twist: 0.12 * s, chest: [0, 0, 0.06 * s], look: up < -0.2 ? 0.55 : -0.3, hands: [R[0], L[0]], bar: [R[1], L[1]], grip: [0.9, 0.9], feet: [foot(0.5, 0, 1), foot(0, 0.3, -1)], toe: [0.08, 0.08], out: [0.1, 0.1] };
}
