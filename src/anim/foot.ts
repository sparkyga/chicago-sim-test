/** How a shoe stands and rolls, and how two bones reach a point. The same rules as in `pipeline/moves_fit.py`. */
import { ARM, LEG } from './rig';
import { fromAxes, type Nums } from './quat';

const { sin, cos, sqrt, exp, max, min } = Math;
/** Points of the sole from the ankle of a level foot, along the foot: back of the heel, ball, tip of the toes. */
export const HEEL = -0.062, BALL = 0.115, TIP = 0.185;
const BEND = (38 * Math.PI) / 180, A = LEG.ankle, THICK = 0.03;

/** How far the toes bend when the heel is up by `pitch` (toes up is positive) and they stay on the ground. */
export const toes = (pitch: number) => { const h = max(0, -pitch); return h < BEND * 0.7 ? h : BEND * 0.7 + BEND * 0.6 * (1 - 2 / (exp((2 * (h - BEND * 0.7)) / (BEND * 0.6)) + 1)); /* tanh */ };

/** Where the ankle of a rolling foot is, from where it is when the foot lies level at the same place: out[0] along the foot, out[1] up. */
export function roll(pitch: number, out: Nums) {
  if (pitch === 0) { out[0] = out[1] = 0; return; }
  const s = sin(pitch), c = cos(pitch);
  if (pitch > 0) { out[0] = HEEL - (c * HEEL + s * A); out[1] = -A - (s * HEEL - c * A); return; }
  const l = pitch + toes(pitch), L = TIP - BALL, x = TIP - cos(l) * L - sin(l) * THICK, y = -A - sin(l) * L + cos(l) * THICK, by = -A + THICK;
  out[0] = x - (c * BALL - s * by); out[1] = y - (s * BALL + c * by);
}

/** Bend a leg so that its ankle reaches a point. Hip, ankle, and how far the knee points to the left; writes the turns of thigh and shin in figure space.
 *  The knee is given by its hinge, which stays level also when the thigh is up. Gives how far away the ankle was, as a part of the length of the leg. */
export function leg(Q: Nums, thigh: number, shin: number, hx: number, hy: number, hz: number, ax: number, ay: number, az: number, knee: number) {
  const dx = ax - hx, dy = ay - hy, dz = az - hz, x = sin(knee), z = cos(knee);
  return reach(Q, thigh, shin, LEG.thigh, LEG.shin, hx, hy, hz, ax, ay, az, -z * dy, z * dx - x * dz, x * dy, 1);
}
/** The same for an arm: shoulder, wrist, and the way the elbow points. */
export function arm(Q: Nums, upper: number, fore: number, hx: number, hy: number, hz: number, ax: number, ay: number, az: number, kx: number, ky: number, kz: number) { return reach(Q, upper, fore, ARM.upper, ARM.fore, hx, hy, hz, ax, ay, az, kx, ky, kz, -1); }

function reach(Q: Nums, a: number, b: number, l1: number, l2: number, hx: number, hy: number, hz: number, ax: number, ay: number, az: number, kx: number, ky: number, kz: number, side: 1 | -1) {
  let dx = ax - hx, dy = ay - hy, dz = az - hz;
  const far = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, L = max(Math.abs(l1 - l2) + 0.03, min(far, (l1 + l2) * 0.9995));
  dx /= far; dy /= far; dz /= far;
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = sqrt(max(0, l1 * l1 - x * x)), t = kx * dx + ky * dy + kz * dz;
  let sx = kx - dx * t, sy = ky - dy * t, sz = kz - dz * t;
  const n = sqrt(sx * sx + sy * sy + sz * sz);
  if (n < 1e-4) { sx = -dy; sy = dx; sz = 0; } else { sx /= n; sy /= n; sz /= n; }
  // Both bones point along -y; +y goes back up the bone. z is the axis of the hinge.
  const ux = -(dx * x + sx * h) / l1, uy = -(dy * x + sy * h) / l1, uz = -(dz * x + sz * h) / l1, vx = -(dx * (L - x) - sx * h) / l2, vy = -(dy * (L - x) - sy * h) / l2, vz = -(dz * (L - x) - sz * h) / l2;
  const zx = side * (dy * sz - dz * sy), zy = side * (dz * sx - dx * sz), zz = side * (dx * sy - dy * sx);
  fromAxes(Q, a, uy * zz - uz * zy, uz * zx - ux * zz, ux * zy - uy * zx, ux, uy, uz, zx, zy, zz);
  fromAxes(Q, b, vy * zz - vz * zy, vz * zx - vx * zz, vx * zy - vy * zx, vx, vy, vz, zx, zy, zz);
  return far / (l1 + l2);
}
