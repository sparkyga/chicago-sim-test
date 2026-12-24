import type { V3 } from '../anim/rig';
import { ANKLE, type Pose } from '../anim/solve';

/** How somebody sits, stands and holds on while riding. The hands stay on bars and wheels when these turn, the feet on the pedals, and the head stays level. */

/** What a rider notices of the vehicle. Angles in radians: `steer` to the left, `roll` with the right side down, `pitch` nose up. */
export interface Going { steer: number; speed: number; roll: number; pitch: number; grounded: boolean; vy: number; /** 0 to 1; above 0.8 with everything there is. */ throttle: number; /** Angle of the pedals, and the beat of the goat's legs. */ crank: number; legs: number; /** Seconds. */ t: number;
  /** On the back of an animal: how far saddle and neck have moved from where they are at rest, ahead and up, and how much the back is tilted. */ saddle?: { x: number; y: number; tilt: number; nx: number; ny: number } }

const { sin, cos, abs, min, max, PI } = Math;
const soft = (a: number, b: number, v: number) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, clamp = (v: number, m: number) => max(-m, min(m, v));

/** Hands on a handlebar: `pivot` is the steering axis, `at` the right grip from there, `along` the way the grip runs toward the thumb. */
function bars(g: Going, pivot: V3, at: V3, along: V3): Pick<Pose, 'hands' | 'bar'> {
  const c = cos(g.steer), s = sin(g.steer), turn = (x: number, y: number, z: number): V3 => [x * c + z * s, y, z * c - x * s], hand = (k: number): V3 => { const p = turn(at[0], at[1], at[2] * k); return [pivot[0] + p[0], pivot[1] + p[1], pivot[2] + p[2]]; };
  return { hands: [hand(1), hand(-1)], bar: [turn(along[0], along[1], along[2]), turn(along[0], along[1], -along[2])] };
}
/** Hands on a steering wheel of radius `r` whose upper edge is tipped back by `tilt`. */
export function wheel(turned: number, c: V3, r: number, tilt: number, high = 0.45): Pick<Pose, 'hands' | 'bar'> {
  const rim = (a: number, k: number): [V3, V3] => { const y = sin(a) * r, z = cos(a) * r, u = cos(a) * k, w = -sin(a) * k; return [[c[0] - y * sin(tilt), c[1] + y * cos(tilt), c[2] + z], [-u * sin(tilt), u * cos(tilt), w]]; };
  const a = clamp(turned, 1.1), R = rim(high + a, 1), L = rim(PI - high + a, -1);
  return { hands: [R[0], L[0]], bar: [R[1], L[1]] };
}
/** A foot whose ball stands on a pedal at x, y. */
const pedal = (x: number, y: number, z: number, toe: number): V3 => { const c = cos(toe), s = sin(toe); return [x - 0.112 * c - 0.088 * s, y - 0.112 * s + 0.088 * c, z]; };
/** The head looks into the turn and stays level, the trunk a little. */
const level = (g: Going): Pick<Pose, 'face' | 'tilt' | 'chest'> => ({ face: clamp(g.steer * 0.7, 0.5), tilt: clamp(-g.roll * 0.65, 0.35), chest: [0, 0, clamp(-g.roll * 0.25, 0.15)] });

export const RIDERS: Record<string, (g: Going) => Pose> = {
  bike(g) {
    const a = -g.crank, up = soft(0.86, 0.98, g.throttle) * soft(0.5, 2.5, g.speed) * (g.grounded ? 1 : 0), air = g.grounded ? 0 : 0.06, v = min(1, abs(g.speed) / 12), P = level(g);
    const foot = (k: number) => { const q = a + (k > 0 ? 0 : PI), toe = -0.14 + 0.2 * sin(q); return { at: pedal(-0.08 + cos(q) * 0.17, 0.32 + sin(q) * 0.17, 0.14 * k, toe), toe }; }, R = foot(1), L = foot(-1), beat = sin(a);
    P.chest![2] += 0.035 * beat * (0.4 + up);
    return { ...P, ...bars(g, [0.42, 0.8, 0], [-0.112, 0.302, 0.285], [0.38, -0.04, -0.92]), seat: true, hip: [-0.25 + 0.15 * up, 1.09 + (0.11 + 0.02 * abs(beat)) * up + air, 0.012 * beat + 0.03 * beat * up], hips: [0, 0.1, 0.05 * beat], lean: 0.36 + 0.14 * v + 0.12 * up, look: -0.2 - 0.12 * v - 0.1 * up, feet: [R.at, L.at], toe: [R.toe, L.toe], knee: [-0.05, -0.05] };
  },
  scooter(g) {
    const push = clamp((g.throttle - 0.35) * 0.12, 0.1), deep = g.grounded ? 0.025 + 0.02 * soft(6, 11, g.speed) : -0.01;
    return { ...level(g), ...bars(g, [0.42, 0.34, 0], [-0.11, 0.72, 0.19], [0, 0, -1]), hip: [-0.11 + push * 0.4, 1.1 - deep, 0], lean: 0.07 + push, look: -0.05, feet: [[0.12, 0.2 + ANKLE, 0.035], [-0.2, 0.2 + ANKLE, -0.03]], toe: [0, 0], out: [0.05, 0.35] };
  },
  moped(g) { return { ...level(g), ...bars(g, [0.42, 0.65, 0], [-0.19, 0.475, 0.265], [0.2, -0.03, -1]), seat: true, hip: [-0.33, 0.985, 0], lean: 0.12 + 0.1 * soft(8, 17, g.speed), look: -0.08, feet: [[0.1, 0.315 + ANKLE, 0.12], [0.1, 0.315 + ANKLE, -0.12]], toe: [0, 0], knee: [0.05, 0.05] }; },
  jetski(g) { const v = soft(6, 24, abs(g.speed)), air = g.grounded ? 0 : 1; return { ...level(g), ...bars(g, [0.5, 0.88, 0], [-0.125, 0.172, 0.31], [0.25, 0.02, -0.96]), seat: true, hip: [-0.38 - 0.04 * v, 0.9 + 0.06 * v + 0.1 * air, 0], lean: 0.3 + 0.18 * v + 0.12 * air, look: -0.18 - 0.1 * v, feet: [[-0.04, 0.3 + ANKLE, 0.29], [-0.04, 0.3 + ANKLE, -0.29]], toe: [0.05, 0.05], knee: [0.1, 0.1] }; },
  boat(g) { const v = soft(5, 20, abs(g.speed)); return { ...level(g), ...wheel(g.steer * 1.8, [0.72, 0.86, 0.42], 0.17, 0.5), seat: true, hip: [0.06, 0.665, 0.42], lean: 0.03 + g.pitch * 0.5 + 0.02 * v * sin(g.t * 5), look: 0.02, feet: [[0.6, 0.15 + ANKLE, 0.52], [0.63, 0.15 + ANKLE, 0.32]], toe: [0.15, 0.15] }; },
  swan(g) {
    const a = -g.crank, foot = (k: number) => { const q = a + (k > 0 ? 0 : PI), toe = 0.72 + 0.16 * sin(q); return { at: pedal(0.42 + cos(q) * 0.15, 0.63 + sin(q) * 0.15, -0.27 + 0.18 * k, toe), toe }; }, R = foot(1), L = foot(-1), up = (q: number) => 0.045 * sin(q);
    return { ...level(g), seat: true, hip: [-0.37, 0.785, -0.27], lean: -0.05 + 0.02 * sin(a * 2), look: 0.04, hips: [0, 0, 0.03 * sin(a)], hands: [[-0.06, 0.86 + up(a - 0.9), -0.13], [-0.06, 0.86 + up(a - 0.9 + PI), -0.41]], palm: [[0, -1, 0], [0, -1, 0]], tips: [[1, 0.25, -0.2], [1, 0.25, 0.2]], feet: [R.at, L.at], toe: [R.toe, L.toe] };
  },
  hotdog(g) { const s = clamp(g.steer * 0.9, 0.5); return { ...level(g), seat: true, hip: [-0.28, 1.51, 0], lean: 0.05, look: 0, hands: [[0.215 - 0.03 * s, 1.895 + 0.06 * s, 0.1], [0.215 + 0.03 * s, 1.895 - 0.06 * s, -0.1]], bar: [[0.25, 0.55, -0.8], [0.25, 0.55, 0.8]], feet: [[0.28, 1.42 + ANKLE * 0.3, 0.1], [0.3, 1.42 + ANKLE * 0.3, -0.1]], toe: [0.4, 0.4] }; },
  hover(g) { return { ...level(g), ...wheel(g.steer * 1.8, [0.52, 1.36, -0.42], 0.15, 0.55), seat: true, hip: [0.03, 1.16, -0.42], lean: 0.02 + g.pitch * 0.5, look: 0, feet: [[0.55, 0.69 + ANKLE, -0.33], [0.58, 0.69 + ANKLE, -0.53]], toe: [0.1, 0.1] }; },
  goat(g) {
    const v = min(1, abs(g.speed) / 9), b = 0.5 * sin(g.legs * 2) * v, air = g.grounded ? 0 : 1, s = g.saddle ?? { x: 0, y: 0, tilt: 0, nx: 0, ny: 0 }, k = 0.6 * s.tilt; // the trunk evens out most of what the back does
    return { ...level(g), seat: true, hip: [-0.03 + 0.02 * b + s.x, 1.215 + 0.02 * b + s.y + 0.05 * air, 0], hips: [0, -0.08 * b - 0.4 * s.tilt, 0], lean: 0.16 + 0.16 * v - 0.07 * b + 0.12 * air + k, look: -0.06 - 0.14 * v + 0.05 * b, hands: [[0.44 + s.nx, 1.3 + s.ny, 0.115], [0.47 + s.nx, 1.27 + s.ny, -0.115]], palm: [[-0.1, -0.55, -0.8], [-0.1, -0.55, 0.8]], tips: [[0.8, -0.6, -0.1], [0.8, -0.6, 0.1]], grip: [0.6, 0.6], feet: [[0.1 - 0.05 * b + s.x, 0.5 + 0.8 * s.y, 0.31], [0.1 - 0.05 * b + s.x, 0.5 + 0.8 * s.y, -0.31]], toe: [0.12, 0.12], knee: [0.15, 0.15] };
  },
};
