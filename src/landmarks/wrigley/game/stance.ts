import { ANKLE, type Pose } from '../../../game/avatar';

/** A right-handed batter, in the avatar's frame: +x to the plate, +y up, +z to the catcher, so the pitcher is at -z. */
type V = [number, number, number];
/** Seconds from the start of a swing to the ball. */
export const SWING = 0.11;
/** Middle of both hands, the way of the bat (around: 0 to the plate, positive to the catcher; up), and the body. */
interface Key { t: number; hands: V; around: number; up: number; twist: number; lean: number; hip: V; back: V; front: V; heel: number }
const back: V = [-0.02, ANKLE, 0.37], front: V = [0.03, ANKLE, -0.3];
const KEYS: Key[] = [
  { t: 0, hands: [0.17, 1.35, 0.27], around: 2.35, up: 0.98, twist: -0.28, lean: 0.12, hip: [-0.05, 0.85, 0.07], back, front, heel: 0 },
  { t: 0.04, hands: [0.13, 1.3, 0.28], around: 2.1, up: 0.62, twist: -0.32, lean: 0.14, hip: [-0.04, 0.84, 0.04], back, front: [0.05, ANKLE + 0.02, -0.38], heel: 0 },
  { t: 0.078, hands: [0.31, 1.14, 0.09], around: 1.15, up: 0.05, twist: 0.12, lean: 0.17, hip: [-0.02, 0.84, -0.01], back, front: [0.05, ANKLE, -0.42], heel: -0.25 },
  { t: SWING, hands: [0.42, 1.0, -0.18], around: -0.16, up: -0.2, twist: 0.56, lean: 0.19, hip: [0, 0.84, -0.05], back, front: [0.05, ANKLE, -0.42], heel: -0.5 },
  { t: 0.15, hands: [0.38, 1.1, -0.32], around: -1.35, up: 0.04, twist: 0.95, lean: 0.13, hip: [0.01, 0.85, -0.07], back: [0, ANKLE + 0.02, 0.35], front: [0.05, ANKLE, -0.42], heel: -0.75 },
  { t: 0.23, hands: [0.2, 1.36, -0.36], around: -2.75, up: 0.5, twist: 1.2, lean: 0.05, hip: [0.02, 0.87, -0.09], back: [0.03, ANKLE + 0.05, 0.32], front: [0.05, ANKLE, -0.42], heel: -1 },
  { t: 0.36, hands: [0.08, 1.44, -0.3], around: -3.7, up: 0.42, twist: 1.28, lean: 0, hip: [0.02, 0.88, -0.1], back: [0.04, ANKLE + 0.06, 0.31], front: [0.05, ANKLE, -0.42], heel: -1.05 },
];
const LAST = KEYS[KEYS.length - 1];
/** Seconds the finish is held, and then to be ready again. */
const HELD = 0.85, AGAIN = 0.55;
/** A whole swing, from the first move until the batter waits again. */
export const WHOLE = LAST.t + HELD + AGAIN;
const mix = (a: number, b: number, k: number) => a + (b - a) * k, soft = (k: number) => k * k * (3 - 2 * k), v3 = (a: V, b: V, k: number): V => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

export interface Batter { pose: Pose; /** Knob of the bat and the way it points, both in the avatar's frame. */ knob: V; way: V }
/** The batter `t` seconds into a swing, or waiting when it is negative. `height` is where the ball is met, metres over
 *  the ground, and `turn` how far round the bat is by then. `hold` keeps the finish, for a ball worth watching. */
export function batter(t: number, height: number, turn: number, clock: number, hold = false): Batter {
  let a = KEYS[0], b = KEYS[0], k = 0;
  const end = LAST.t + HELD;
  if (t > LAST.t && (hold || t < end)) a = b = LAST; else if (t >= end) { a = LAST; b = { ...KEYS[0], around: KEYS[0].around - Math.PI * 2 }; k = soft(Math.min(1, (t - end) / AGAIN)); } else if (t > 0) { let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1].t) i++; a = KEYS[i]; b = KEYS[i + 1]; k = (t - a.t) / (b.t - a.t); k = mix(k, soft(k), 0.35); }
  const hands = v3(a.hands, b.hands, k), hip = v3(a.hip, b.hip, k);
  let around = mix(a.around, b.around, k), up = mix(a.up, b.up, k), twist = mix(a.twist, b.twist, k), lean = mix(a.lean, b.lean, k);
  // How near this is to the moment of the hit: there the bat follows the ball.
  const at = Math.max(0, 1 - Math.abs(t - SWING) / 0.045);
  if (at > 0) { hands[1] += (height - 0.85) * 0.62 * at; up += (Math.asin(Math.max(-0.9, Math.min(0.9, (height - (1 + (height - 0.85) * 0.62)) / 0.59))) - KEYS[3].up) * at; around += turn * at; const low = Math.max(0, 0.85 - height) * at; hip[1] -= low * 0.42; lean += low * 0.9; }
  // While he waits the bat makes small circles, and he breathes.
  const idle = t <= 0 ? 1 : t > end ? k : 0;
  if (idle) { const w = clock * 2.6; around += 0.10 * Math.sin(w) * idle; up += 0.09 * Math.sin(w * 1.31 + 1) * idle; hands[1] += 0.006 * Math.sin(clock * 1.7) * idle; hip[1] += 0.004 * Math.sin(clock * 1.7) * idle; twist += 0.02 * Math.sin(clock * 0.9) * idle; }
  const c = Math.cos(up), way: V = [c * Math.cos(around), Math.sin(up), c * Math.sin(around)], on = (d: number): V => [hands[0] + way[0] * d, hands[1] + way[1] * d, hands[2] + way[2] * d], open = Math.max(0, Math.min(1, t / SWING)) * (1 - (t > end ? k : 0));
  const heel = mix(a.heel, b.heel, k), feet: [V, V] = [v3(a.back, b.back, k), v3(a.front, b.front, k)];
  return {
    knob: on(-0.11), way,
    pose: { hip, lean, twist, look: 0.02, face: 1.22, hands: [on(0.045), on(-0.045)], feet, toe: [heel, 0], bar: [way, way], out: [0.1, 0.25], bend: [[-0.5, -1, mix(0.7, 0.1, open)], [mix(0.6, -0.1, open), -1, mix(-0.5, -0.6, open)]] },
  };
}

/** Halfway from one way of standing to another. */
export function between(p: Pose, q: Pose, k: number): Pose {
  if (k >= 1) return q;
  const m = (a = 0, b = 0) => mix(a, b, k), B: [V, V] = [[-1, -0.55, 0.4], [-1, -0.55, -0.4]], P = [p.bend?.[0] ?? B[0], p.bend?.[1] ?? B[1]], Q = [q.bend?.[0] ?? B[0], q.bend?.[1] ?? B[1]];
  return { bar: q.bar, out: q.out, hip: v3(p.hip, q.hip, k), lean: m(p.lean, q.lean), twist: m(p.twist, q.twist), look: m(p.look, q.look), face: m(p.face, q.face), hands: [v3(p.hands[0], q.hands[0], k), v3(p.hands[1], q.hands[1], k)], feet: [v3(p.feet[0], q.feet[0], k), v3(p.feet[1], q.feet[1], k)], toe: [m(p.toe?.[0], q.toe?.[0]), m(p.toe?.[1], q.toe?.[1])], bend: [v3(P[0], Q[0], k), v3(P[1], Q[1], k)] };
}
