import type { V3 } from '../../anim/rig';
import { bank, type Bank, type Hoop } from './ball';
import { at, row, take, type Row } from './moves';
import { HOW, type Kind } from './shots';

const { sin, cos, min, max, hypot, atan2 } = Math, smooth = (a: number, b: number, x: number) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** The last two steps to a ring, for a layup or a dunk: from a place in a direction, how far until the ball leaves, how fast at the beginning. */
export interface Drive { kind: Kind; x: number; z: number; dx: number; dz: number; l: number; v: number; rise: number }
const R1 = row();
/** Plan it: the way, the throw off the glass, and where the ball is when it leaves. `y` is the ground, `size` the height of the figure (1 is the player). */
export function drive(h: Hoop, kind: Kind, x: number, z: number, v: number, y: number, size = 1): { way: Drive; bank: Bank | null; from: V3 } {
  const ball = at.ball(take(HOW[kind].move, 0, R1)).map((q) => q * size) as V3;
  let bx = h.x, bz = h.z, b: Bank | null = null;
  if (kind === 'layup') {
    // The ball leaves the hand a metre from the ring, not farther round than the board allows.
    const s = (x - h.x) * h.dx + (z - h.z) * h.dz, l = -(x - h.x) * h.dz + (z - h.z) * h.dx, a = max(-1, min(1, atan2(l, s)));
    bx += (h.dx * cos(a) - h.dz * sin(a)) * 1.02; bz += (h.dz * cos(a) + h.dx * sin(a)) * 1.02;
    b = bank(h, bx, y + ball[1], bz);
  }
  // The hips stay behind the ball and to the left of it. That turns the way a little, so work it out a few times.
  let tx = bx, tz = bz, dx = 0, dz = 0, l = 1;
  for (let i = 0; i < 4; i++) { dx = tx - x; dz = tz - z; l = hypot(dx, dz) || 1; dx /= l; dz /= l; tx = bx - dx * ball[0] + dz * ball[2]; tz = bz - dz * ball[0] - dx * ball[2]; }
  return { way: { kind, x, z, dx, dz, l: max(0.25, l), v, rise: HOW[kind].rise }, bank: b, from: [bx, y + ball[1], bz] };
}
/** Metres on the way, `t` seconds after it began. */
export function along(d: Drive, t: number) {
  const T = d.rise, on = d.kind === 'dunk' ? 0.35 : 1.5, u = min(1, t / T), v0 = min(d.v, (2.3 * d.l) / T) * T, v1 = on * T;
  if (t > T) return d.l + on * min(0.34, t - T);
  return u * (v0 + u * (3 * d.l - 2 * v0 - v1 + u * (v0 + v1 - 2 * d.l)));
}
/** Each foot stays where it came down until it leaves the ground again: right, left, and up. */
export function nail(d: Drive, t: number, r: Row, size = 1) {
  const T = t - d.rise, s = along(d, t);
  for (const [foot, a, b] of d.kind === 'dunk' ? DUNK : LAYUP) {
    const k = smooth(a - 0.05, a + 0.02, T) * (1 - smooth(b, b + 0.07, T));
    if (k <= 0) continue;
    const f = at.feet(r, foot);
    at.foot(r, foot, f[0] + ((along(d, d.rise + (a + b) / 2) - s) / size - 0.02 - f[0]) * k, f[2]);
  }
}
const LAYUP: [0 | 1, number, number][] = [[0, -0.76, -0.45], [1, -0.44, -0.23]], DUNK: [0 | 1, number, number][] = [[0, -0.74, -0.52], [1, -0.5, -0.32]];
