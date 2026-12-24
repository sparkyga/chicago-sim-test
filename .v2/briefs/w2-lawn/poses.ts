/** Key poses for bags, golf, skipping stones and fishing, right-handed, drawn and corrected as film strips. Start from these numbers.
 *
 *  Same format as `../w2-courts/poses.ts` (figure space of src/anim/rig.ts: +x forward, +y up, +z to the right, metres, degrees):
 *    hip  middle of the hips;  hy, hl, hs  hips turned left, leaning forward, tipped to the right;  cy, cl, cs  the chest, counted from the figure
 *    look  head turned left, up;  R, L  wrists;  eR, eL  where the elbows point;  fR, fL  fingers;  pR, pL  palms
 *    rf, lf  ball of the foot: [x, z, turned left, heel up, height off the ground];  tool  from the right hand along club, rod or auger
 *  t = 0 is the moment that counts: the bag, the stone, the line leaves the hand, the club meets the ball, the fish is hooked.
 *  Golf: the figure looks at the ball, the target is on its left (-z).
 *
 *  To see them: copy `w2-courts` and this folder to `.v2/briefs/`, then
 *    node tests/tools/strip.mjs $OUT/a.png --sides side,quarter,behind --n 11 --with .v2/briefs/w2-lawn/poses.ts "body:X.play('swing', b, t)"
 *  (for the things in the hands add to `shot()` of the kind `body` in tests/sim/strip.mjs what the top of `../w2-courts/poses.ts` says)
 *  Names: bag putt swing stone pick | cast strike pump kneel lift letgo jig auger | yes no */
import * as THREE from 'three';
import { B, type Body } from '../../../src/anim/rig';
import { at, put, type Key, type V } from '../w2-courts/solve';

// ------------------------------------------------------------------ bags
/** One step with the left foot, the arm swings like a pendulum. Hold = -0.75 to -0.3, let go of the button at -0.16. */
export const bag: Key[] = [
  { t: -1.0, hip: [0, 0.9, 0], hl: 4, cl: 6, look: [0, 0], R: [0.33, 1.04, 0.16], L: [0.27, 1.0, -0.1], eR: [-0.8, -0.6, 0.4], eL: [-0.8, -0.6, -0.4], rf: [0.06, 0.1, -8, 0], lf: [0.1, -0.1, 8, 0], fR: [0.9, 0.1, -0.2], pR: [0, 1, 0], ball: [0.44, 1.06, 0.14] },
  { t: -0.62, hip: [-0.02, 0.88, 0.02], hl: 9, cl: 13, cy: -8, look: [0, -4], R: [0.1, 0.8, 0.27], L: [0.24, 1.0, -0.2], rf: [0.06, 0.1, -8, 0], lf: [0.1, -0.1, 8, 6], ball: [0.12, 0.7, 0.27] },
  { t: -0.3, hip: [0.0, 0.86, 0.03], hl: 16, cl: 24, cy: -20, look: [0, -8], R: [-0.44, 0.96, 0.31], L: [0.34, 1.08, -0.2], eR: [-0.2, 0.2, 1], eL: [-0.4, -0.8, -0.5], rf: [0.06, 0.1, -8, 6], lf: [0.3, -0.1, 4, 8, 0.07], fR: [-0.7, 0.2, 0.2], pR: [0.2, -0.7, 0], ball: [-0.54, 0.98, 0.33] },
  { t: -0.14, hip: [0.18, 0.82, 0.01], hl: 17, cl: 24, cy: -12, look: [0, -4], R: [-0.12, 0.66, 0.29], L: [0.2, 1.04, -0.32], rf: [0.06, 0.1, -8, 28], lf: [0.56, -0.1, 2, 0], ball: [-0.12, 0.56, 0.29] },
  { t: 0, hip: [0.27, 0.8, 0], hl: 15, cl: 17, cy: 4, look: [0, 2], R: [0.76, 0.93, 0.17], L: [-0.02, 0.98, -0.42], eR: [-0.4, -0.9, 0.2], eL: [-0.8, -0.2, -0.6], rf: [0.06, 0.1, -8, 44], lf: [0.56, -0.1, 2, 0], fR: [0.8, 0.6, 0], pR: [-0.5, 0.8, 0], ball: [0.86, 1.0, 0.16] },
  { t: 0.12, hip: [0.31, 0.83, 0], hl: 9, cl: 9, cy: 14, look: [0, 6], R: [0.86, 1.38, 0.12], L: [-0.02, 1.0, -0.42], eR: [-0.2, -0.9, 0.3], eL: [-0.8, -0.2, -0.6], rf: [0.06, 0.1, -6, 54], lf: [0.56, -0.1, 2, 0], fR: [0.5, 0.85, 0], pR: [-0.85, 0.5, 0] },
  { t: 0.3, hip: [0.32, 0.85, 0], hl: 6, cl: 5, cy: 14, look: [0, 4], R: [0.78, 1.6, 0.12], L: [0.08, 0.98, -0.38], eR: [0.2, -0.9, 0.3], rf: [0.06, 0.1, -6, 56], lf: [0.56, -0.1, 2, 0], fR: [0.4, 0.9, 0], pR: [-0.9, 0.4, 0] },
  { t: 0.85, hip: [0.32, 0.86, 0], hl: 7, cl: 8, cy: 8, look: [0, 0], R: [0.74, 1.36, 0.16], L: [0.22, 0.94, -0.3], eR: [-0.1, -0.9, 0.3], rf: [0.08, 0.1, -6, 48], lf: [0.56, -0.1, 2, 0], fR: [0.7, 0.4, 0], pR: [-0.3, -0.9, 0] },
  { t: 1.35, hip: [0.42, 0.91, 0], hl: 3, cl: 4, look: [0, -2], R: [0.5, 0.97, 0.27], L: [0.46, 0.96, -0.27], rf: [0.46, 0.1, -8, 4], lf: [0.56, -0.1, 6, 0] },
];

// ------------------------------------------------------------------ golf
const PUTT: Omit<Key, 't'> = { hip: [-0.15, 0.87, 0], hl: 34, cl: 46, look: [0, -62], R: [0.33, 0.79, 0.03], L: [0.33, 0.87, -0.02], eR: [-0.5, -0.5, 0.7], eL: [-0.5, -0.5, -0.7], rf: [0.08, 0.15, -4, 0], lf: [0.08, -0.15, 8, 0], tool: [0.36, -0.93, 0], fR: [0.2, -0.9, -0.1], fL: [0.2, -0.9, 0.1] };
/** Shoulders and arms are one piece that rocks, hips and head stay where they are. Back in 0.35 to 0.9 s by strength (this is a medium one), 0.28 s down. */
export const putt: Key[] = [
  { ...PUTT, t: -1.2 }, { ...PUTT, t: -0.95 },
  { ...PUTT, t: -0.36, cs: 7, cy: -5, R: [0.34, 0.81, 0.27], L: [0.34, 0.89, 0.22], tool: [0.36, -0.9, 0.2] },
  { ...PUTT, t: -0.28, cs: 7, cy: -5, R: [0.34, 0.81, 0.28], L: [0.34, 0.89, 0.23], tool: [0.36, -0.9, 0.2] },
  { ...PUTT, t: 0, cs: 0, cy: 0, R: [0.33, 0.79, 0.0], L: [0.33, 0.87, -0.05], tool: [0.36, -0.93, 0.02] },
  { ...PUTT, t: 0.22, cs: -8, cy: 5, look: [6, -60], R: [0.34, 0.81, -0.29], L: [0.34, 0.89, -0.34], tool: [0.36, -0.88, -0.24] },
  { ...PUTT, t: 0.6, cs: -8, cy: 7, hl: 30, cl: 40, look: [44, -34], R: [0.36, 0.84, -0.29], L: [0.36, 0.92, -0.34], tool: [0.4, -0.86, -0.24] },
  { t: 1.3, hip: [-0.06, 0.92, 0], hl: 8, cl: 10, hy: 24, cy: 34, look: [66, -18], R: [0.34, 0.95, 0.02], L: [0.04, 0.95, -0.3], rf: [0.08, 0.15, -4, 0], lf: [0.08, -0.15, 20, 0], tool: [0.32, -0.94, 0.06], fR: [0.4, -0.8, 0] },
];
/** Full swing. The way back takes 0.95 s for full power: stop at the share of it that was held, then come down in 0.34 s. The finish is held until the ball lands. */
export const swing: Key[] = [
  { t: -1.5, hip: [-0.12, 0.86, 0], hl: 24, cl: 36, look: [0, -48], R: [0.37, 0.76, 0.02], L: [0.35, 0.85, -0.03], eR: [-0.4, -0.7, 0.5], eL: [-0.4, -0.7, -0.5], rf: [0.08, 0.23, -6, 0], lf: [0.08, -0.23, 20, 0], tool: [0.62, -0.78, -0.02], fR: [0.4, -0.85, -0.1], fL: [0.4, -0.85, 0] },
  { t: -1.29, hip: [-0.12, 0.86, 0.01], hy: -6, cy: -24, hl: 23, cl: 35, look: [0, -48], R: [0.36, 0.79, 0.27], L: [0.36, 0.87, 0.2], eR: [-0.4, -0.7, 0.5], eL: [-0.2, -0.9, -0.3], rf: [0.08, 0.23, -6, 0], lf: [0.08, -0.23, 20, 0], tool: [0.42, -0.6, 0.68] },
  { t: -1.02, hip: [-0.1, 0.87, 0.04], hy: -26, cy: -64, hl: 20, cl: 33, look: [0, -47], R: [0.2, 1.08, 0.52], L: [0.23, 1.12, 0.43], eR: [-0.3, -0.9, 0.4], eL: [0.4, -0.8, 0], rf: [0.08, 0.23, -6, 0], lf: [0.08, -0.23, 18, 4], tool: [-0.1, 0.94, 0.3] },
  { t: -0.55, hip: [-0.08, 0.88, 0.06], hy: -42, cy: -94, hl: 16, cl: 30, look: [-4, -46], R: [-0.05, 1.5, 0.4], L: [0.0, 1.53, 0.32], eR: [-0.4, -0.9, 0.5], eL: [0.5, -0.7, 0.1], rf: [0.08, 0.23, -6, 0], lf: [0.08, -0.23, 14, 12], tool: [-0.1, 0.12, -0.98] },
  { t: -0.34, hip: [-0.08, 0.87, 0.04], hy: -38, cy: -96, hl: 16, cl: 31, look: [-4, -46], R: [-0.05, 1.5, 0.41], L: [0.0, 1.53, 0.33], eR: [-0.4, -0.9, 0.5], eL: [0.5, -0.7, 0.1], rf: [0.08, 0.23, -6, 0], lf: [0.08, -0.23, 14, 8], tool: [-0.1, 0.12, -0.98] },
  { t: -0.18, hip: [-0.08, 0.84, -0.04], hy: -8, cy: -66, hl: 20, cl: 35, look: [0, -48], R: [0.08, 1.2, 0.46], L: [0.13, 1.25, 0.38], eR: [0.1, -1, 0.2], eL: [0.5, -0.8, 0], rf: [0.08, 0.23, -4, 6], lf: [0.08, -0.23, 20, 0], tool: [-0.42, 0.82, 0.38] },
  { t: -0.07, hip: [-0.1, 0.86, -0.09], hy: 20, cy: -22, hl: 22, cl: 36, cs: 6, look: [2, -48], R: [0.33, 0.86, 0.22], L: [0.35, 0.92, 0.14], eR: [0, -0.9, 0.3], eL: [0, -0.9, -0.3], rf: [0.08, 0.23, 2, 16], lf: [0.08, -0.23, 20, 0], tool: [0.12, -0.12, 0.98] },
  { t: 0, hip: [-0.1, 0.89, -0.12], hy: 38, cy: 6, hl: 20, cl: 33, cs: 10, look: [4, -48], R: [0.38, 0.78, -0.06], L: [0.37, 0.86, -0.13], eR: [-0.3, -0.8, 0.5], eL: [-0.3, -0.8, -0.5], rf: [0.08, 0.23, 8, 26], lf: [0.08, -0.23, 20, 0], tool: [0.6, -0.79, 0.12] },
  { t: 0.07, hip: [-0.09, 0.91, -0.14], hy: 54, cy: 36, hl: 16, cl: 28, cs: 12, look: [8, -44], R: [0.42, 0.94, -0.42], L: [0.34, 0.97, -0.46], eR: [0, -0.9, 0.3], eL: [-0.5, -0.8, -0.2], rf: [0.08, 0.23, 18, 40], lf: [0.08, -0.23, 20, 0], tool: [0.42, -0.3, -0.86] },
  { t: 0.19, hip: [-0.06, 0.93, -0.17], hy: 74, cy: 82, hl: 6, cl: 12, cs: 8, look: [40, -14], R: [0.12, 1.42, -0.5], L: [0.02, 1.4, -0.5], eR: [0.4, -0.8, -0.3], eL: [-0.6, -0.8, 0], rf: [0.08, 0.22, 36, 62], lf: [0.08, -0.23, 22, 0], tool: [-0.4, 0.78, -0.48] },
  { t: 0.4, hip: [-0.03, 0.95, -0.2], hy: 88, cy: 114, hl: 0, cl: -4, cs: 0, look: [84, 6], R: [-0.02, 1.62, -0.3], L: [-0.13, 1.58, -0.24], eR: [0.5, -0.7, -0.5], eL: [-0.8, -0.6, -0.2], rf: [0.07, 0.2, 60, 76], lf: [0.08, -0.23, 26, 0], tool: [-0.66, -0.3, 0.69] },
  { t: 1.1, hip: [-0.03, 0.95, -0.2], hy: 88, cy: 110, hl: 0, cl: -4, look: [86, 10], R: [0.0, 1.6, -0.32], L: [-0.11, 1.56, -0.27], eR: [0.5, -0.7, -0.5], eL: [-0.8, -0.6, -0.2], rf: [0.07, 0.2, 60, 76], lf: [0.08, -0.23, 26, 0], tool: [-0.66, -0.25, 0.7] },
  { t: 1.7, hip: [-0.02, 0.93, -0.12], hy: 72, cy: 78, hl: 2, cl: 3, look: [82, 4], R: [0.2, 1.12, -0.3], L: [0.08, 1.14, -0.34], rf: [0.07, 0.18, 40, 20], lf: [0.08, -0.23, 40, 0], tool: [0.1, 0.96, -0.24] },
];

// ------------------------------------------------------------------ stones
/** Side-arm and low: a stride, the hips first, the hand past the knee, a flick of the wrist at 0. Hold = up to -0.34. */
export const stone: Key[] = [
  { t: -1.3, hip: [0, 0.9, 0], hl: 4, cl: 6, hy: -10, cy: -16, look: [10, -4], R: [0.24, 1.0, 0.24], L: [0.26, 1.02, 0.02], rf: [-0.02, 0.13, -30, 0], lf: [0.12, -0.12, 0, 0], ball: [0.32, 1.02, 0.2] },
  { t: -0.62, hip: [-0.1, 0.87, 0.05], hl: 6, cl: 8, cs: 6, hy: -52, cy: -84, look: [-4, -4], R: [-0.36, 1.08, 0.46], L: [0.4, 1.16, 0.12], eR: [-0.5, -0.4, 0.7], eL: [0.2, -0.9, -0.2], rf: [-0.02, 0.13, -58, 0], lf: [0.12, -0.12, -20, 30, 0.1], ball: [-0.45, 1.1, 0.5] },
  { t: -0.34, hip: [0.04, 0.8, 0.05], hl: 10, cl: 12, cs: 18, hy: -34, cy: -80, look: [-4, -6], R: [-0.48, 0.92, 0.5], L: [0.5, 1.0, 0.0], eR: [-0.4, 0.1, 0.9], eL: [0, -0.9, -0.4], rf: [-0.02, 0.13, -58, 4], lf: [0.5, -0.12, 0, -8, 0.03], ball: [-0.57, 0.92, 0.56] },
  { t: -0.14, hip: [0.2, 0.74, 0.03], hl: 14, cl: 18, cs: 27, hy: 8, cy: -46, look: [0, -8], R: [-0.24, 0.66, 0.74], L: [0.3, 0.98, -0.34], eR: [0.4, -0.2, 0.9], eL: [-0.5, -0.5, -0.7], rf: [-0.02, 0.13, -48, 22], lf: [0.62, -0.12, 4, 0], ball: [-0.33, 0.63, 0.8] },
  { t: 0, hip: [0.29, 0.71, 0.0], hl: 16, cl: 21, cs: 27, hy: 34, cy: 6, look: [0, -8], R: [0.5, 0.6, 0.58], L: [0.08, 1.0, -0.44], eR: [0.1, -0.3, 0.9], eL: [-0.8, -0.2, -0.5], rf: [-0.02, 0.13, -34, 48], lf: [0.62, -0.12, 4, 0], fR: [0.9, 0, -0.35], pR: [0, 1, 0], ball: [0.62, 0.6, 0.54] },
  { t: 0.1, hip: [0.33, 0.74, -0.02], hl: 14, cl: 18, cs: 16, hy: 48, cy: 48, look: [0, -8], R: [0.62, 0.84, -0.1], L: [-0.04, 1.02, -0.36], eR: [0.4, -0.5, 0.6], eL: [-0.8, -0.2, -0.5], rf: [0.0, 0.13, -24, 62], lf: [0.62, -0.12, 6, 0], fR: [0.3, 0.2, -0.9] },
  { t: 0.26, hip: [0.36, 0.8, -0.02], hl: 10, cl: 13, cs: 6, hy: 50, cy: 62, look: [0, -6], R: [0.36, 1.14, -0.36], L: [0.02, 1.0, -0.38], eR: [0.7, -0.6, 0.2], rf: [0.1, 0.13, -10, 66, 0.04], lf: [0.62, -0.12, 8, 0] },
  { t: 0.7, hip: [0.44, 0.84, 0], hl: 10, cl: 15, hy: 16, cy: 18, look: [-4, -8], R: [0.62, 0.9, 0.14], L: [0.48, 0.92, -0.26], rf: [0.42, 0.14, -14, 0], lf: [0.62, -0.12, 8, 0] },
  { t: 1.4, hip: [0.46, 0.82, 0], hl: 18, cl: 26, look: [0, -4], R: [0.76, 0.72, 0.16], L: [0.8, 0.76, -0.14], eR: [-0.4, -0.2, 0.9], eL: [-0.4, -0.2, -0.9], rf: [0.42, 0.14, -14, 0], lf: [0.62, -0.12, 8, 0] },
];
/** Down for a stone, turning it over in the fingers on the way up. */
export const pick: Key[] = [
  { t: 0, hip: [0, 0.91, 0], hl: 3, cl: 4, look: [-20, -20], R: [0.12, 0.96, 0.27], L: [0.1, 0.96, -0.27], rf: [0.02, 0.14, -20, 0], lf: [0.14, -0.13, 6, 0] },
  { t: 0.42, hip: [-0.12, 0.46, 0.02], hy: -12, cy: -26, hl: 24, cl: 36, look: [-34, -46], R: [0.3, 0.16, 0.44], L: [0.34, 0.5, -0.12], eR: [-0.3, 0.2, 0.9], eL: [-0.3, -0.3, -0.9], rf: [0.02, 0.14, -20, 34], lf: [0.14, -0.13, 6, 0], fR: [0.4, -0.9, 0] },
  { t: 0.6, hip: [-0.12, 0.45, 0.02], hy: -12, cy: -26, hl: 25, cl: 38, look: [-34, -46], R: [0.34, 0.13, 0.4], L: [0.34, 0.5, -0.12], eR: [-0.3, 0.2, 0.9], eL: [-0.3, -0.3, -0.9], rf: [0.02, 0.14, -20, 34], lf: [0.14, -0.13, 6, 0], fR: [0.4, -0.9, 0], ball: [0.38, 0.05, 0.4] },
  { t: 1.05, hip: [0, 0.9, 0], hl: 6, cl: 10, look: [-6, -34], R: [0.3, 1.14, 0.12], L: [0.3, 1.1, -0.02], eR: [-0.6, -0.7, 0.5], eL: [-0.6, -0.7, -0.5], rf: [0.0, 0.13, -24, 0], lf: [0.13, -0.12, 2, 0], ball: [0.36, 1.18, 0.05] },
  { t: 1.4, hip: [0, 0.9, 0], hl: 4, cl: 6, hy: -10, cy: -16, look: [10, -4], R: [0.24, 1.0, 0.24], L: [0.26, 1.02, 0.02], rf: [-0.02, 0.13, -30, 0], lf: [0.12, -0.12, 0, 0], ball: [0.32, 1.02, 0.2] },
];

// ------------------------------------------------------------------ fishing: `tool` is the rod
const HOLD: Omit<Key, 't'> = { hip: [-0.02, 0.89, 0], hl: 3, cl: 6, cy: -8, look: [4, -4], R: [0.26, 1.04, 0.17], L: [0.36, 0.99, 0.03], eR: [-0.8, -0.6, 0.3], eL: [-0.5, -0.8, -0.4], rf: [-0.1, 0.14, -14, 0], lf: [0.16, -0.13, 6, 0], tool: [0.87, 0.48, 0] };
/** Over the shoulder. Hold = the rod goes back until -0.22. */
export const cast: Key[] = [
  { ...HOLD, t: -1.1 },
  { t: -0.5, hip: [-0.08, 0.89, 0.02], hl: -2, cl: -4, hy: -14, cy: -28, look: [0, 2], R: [-0.02, 1.52, 0.27], L: [0.12, 1.24, 0.1], eR: [-0.2, -0.8, 0.6], eL: [0, -0.9, -0.2], rf: [-0.1, 0.14, -20, 0], lf: [0.16, -0.13, 6, 10], tool: [-0.6, 0.79, 0.1] },
  { t: -0.22, hip: [-0.09, 0.88, 0.02], hl: -3, cl: -6, hy: -16, cy: -32, look: [0, 2], R: [-0.06, 1.5, 0.29], L: [0.1, 1.24, 0.12], eR: [-0.2, -0.8, 0.6], eL: [0, -0.9, -0.2], rf: [-0.1, 0.14, -20, 0], lf: [0.16, -0.13, 6, 12], tool: [-0.8, 0.59, 0.1] },
  { t: -0.09, hip: [0.04, 0.88, 0], hl: 3, cl: 4, hy: 0, cy: -10, look: [0, 4], R: [0.18, 1.62, 0.2], L: [0.22, 1.3, 0.06], eR: [0.1, -0.7, 0.7], eL: [0, -0.9, -0.3], rf: [-0.1, 0.14, -16, 16], lf: [0.16, -0.13, 6, 0], tool: [-0.16, 0.98, 0.04] },
  { t: 0, hip: [0.1, 0.88, 0], hl: 7, cl: 11, hy: 6, cy: 6, look: [0, 6], R: [0.48, 1.48, 0.12], L: [0.3, 1.16, 0.0], eR: [-0.1, -0.9, 0.4], eL: [-0.3, -0.9, -0.3], rf: [-0.1, 0.14, -12, 30], lf: [0.16, -0.13, 6, 0], tool: [0.72, 0.69, 0] },
  { t: 0.16, hip: [0.12, 0.88, 0], hl: 9, cl: 14, hy: 6, cy: 6, look: [0, 8], R: [0.58, 1.26, 0.1], L: [0.32, 1.04, -0.04], eR: [-0.4, -0.9, 0.2], eL: [-0.6, -0.8, -0.3], rf: [-0.1, 0.14, -12, 34], lf: [0.16, -0.13, 6, 0], tool: [0.98, 0.18, 0] },
  { t: 0.55, hip: [0.08, 0.89, 0], hl: 6, cl: 9, cy: 0, look: [0, 6], R: [0.46, 1.16, 0.12], L: [0.3, 1.0, -0.06], rf: [-0.1, 0.14, -12, 18], lf: [0.16, -0.13, 6, 0], tool: [0.93, 0.36, 0] },
  { ...HOLD, t: 1.0 },
];
/** It is on: the rod goes up, the feet brace. Goes on into `pump`. */
export const strike: Key[] = [
  { ...HOLD, t: -0.3 },
  { t: 0, hip: [-0.08, 0.86, 0.02], hl: -4, cl: -8, cy: -14, look: [0, -8], R: [0.12, 1.36, 0.2], L: [0.26, 1.24, 0.05], eR: [-0.7, -0.5, 0.6], eL: [-0.3, -0.9, -0.4], rf: [-0.2, 0.16, -26, 0], lf: [0.2, -0.14, 4, 0], tool: [0.26, 0.96, 0] },
  { t: 0.14, hip: [-0.12, 0.84, 0.02], hl: -8, cl: -13, cy: -14, look: [0, -10], R: [0.12, 1.4, 0.2], L: [0.26, 1.26, 0.05], eR: [-0.7, -0.5, 0.6], eL: [-0.3, -0.9, -0.4], rf: [-0.2, 0.16, -26, 0], lf: [0.2, -0.14, 4, 0], tool: [0.18, 0.98, 0] },
  { t: 0.45, hip: [-0.08, 0.84, 0.02], hl: 0, cl: -2, cy: -10, look: [0, -10], R: [0.26, 1.2, 0.18], L: [0.36, 1.12, 0.04], rf: [-0.2, 0.16, -26, 0], lf: [0.2, -0.14, 4, 0], tool: [0.62, 0.78, 0] },
];
const BRACE = { rf: [-0.22, 0.17, -28, 0], lf: [0.22, -0.15, 4, 0] };
/** Fighting something heavy, a loop of 2.4 s: lean back and lift, then drop the rod and wind. With a small fish only the hands move; `lean` turns trunk and rod to that side by up to 28 degrees. */
export const pump: Key[] = [
  { t: 0, hip: [0.02, 0.83, 0], hl: 8, cl: 12, cy: -8, look: [0, -10], R: [0.36, 1.12, 0.16], L: [0.45, 1.05, 0.04], eR: [-0.7, -0.6, 0.4], eL: [-0.5, -0.8, -0.4], ...BRACE, tool: [0.9, 0.42, 0] },
  { t: 0.5, hip: [-0.06, 0.83, 0.01], hl: -2, cl: -4, cy: -10, look: [0, -10], R: [0.24, 1.24, 0.18], L: [0.35, 1.15, 0.05], eR: [-0.8, -0.5, 0.5], eL: [-0.4, -0.9, -0.4], ...BRACE, tool: [0.62, 0.78, 0] },
  { t: 1.1, hip: [-0.15, 0.82, 0.02], hl: -11, cl: -17, cy: -12, look: [0, -12], R: [0.12, 1.34, 0.2], L: [0.25, 1.23, 0.06], eR: [-0.9, -0.3, 0.6], eL: [-0.3, -0.9, -0.4], rf: [-0.22, 0.17, -28, 0], lf: [0.22, -0.15, 4, 0], tool: [0.26, 0.97, 0] },
  { t: 1.35, hip: [-0.12, 0.82, 0.02], hl: -8, cl: -12, cy: -12, look: [0, -12], R: [0.15, 1.3, 0.2], L: [0.28, 1.2, 0.06], eR: [-0.9, -0.3, 0.6], eL: [-0.3, -0.9, -0.4], ...BRACE, tool: [0.36, 0.93, 0] },
  { t: 2.4, hip: [0.02, 0.83, 0], hl: 8, cl: 12, cy: -8, look: [0, -10], R: [0.36, 1.12, 0.16], L: [0.45, 1.05, 0.04], eR: [-0.7, -0.6, 0.4], eL: [-0.5, -0.8, -0.4], ...BRACE, tool: [0.9, 0.42, 0] },
];
/** Down on one knee at the edge, the free hand reaches for the fish. */
export const kneel: Key[] = [
  { t: 0, hip: [-0.06, 0.84, 0], hl: -2, cl: -2, cy: -10, look: [0, -16], R: [0.16, 1.3, 0.24], L: [0.3, 1.1, 0.02], ...BRACE, tool: [0.3, 0.95, 0.1] },
  { t: 0.5, hip: [0.02, 0.52, 0.02], hl: 18, cl: 30, cy: 10, look: [6, -44], R: [0.05, 0.98, 0.42], L: [0.56, 0.42, -0.16], eR: [-0.6, -0.3, 0.8], eL: [-0.2, -0.3, -0.9], rf: [-0.3, 0.16, -10, 78], lf: [0.34, -0.15, 4, 0], tool: [0.18, 0.97, 0.18] },
  { t: 0.85, hip: [0.04, 0.47, 0.02], hl: 26, cl: 44, cy: 16, look: [8, -52], R: [-0.02, 0.92, 0.46], L: [0.66, 0.12, -0.12], eR: [-0.6, -0.3, 0.8], eL: [-0.2, -0.3, -0.9], rf: [-0.36, 0.16, -8, 86], lf: [0.34, -0.15, 4, 0], tool: [0.14, 0.97, 0.22] },
];
/** Up with it, across both hands, and out to the camera. */
export const lift: Key[] = [
  { t: 0, hip: [0.04, 0.47, 0.02], hl: 26, cl: 42, cy: 0, look: [0, -50], R: [0.6, 0.2, 0.2], L: [0.62, 0.18, -0.2], eR: [-0.4, -0.4, 0.8], eL: [-0.4, -0.4, -0.8], rf: [-0.36, 0.16, -8, 86], lf: [0.34, -0.15, 4, 0], pR: [0, 1, 0], pL: [0, 1, 0], ball: [0.66, 0.24, 0] },
  { t: 0.55, hip: [0.04, 0.74, 0], hl: 14, cl: 18, look: [0, -34], R: [0.42, 0.86, 0.2], L: [0.42, 0.86, -0.2], eR: [-0.6, -0.7, 0.4], eL: [-0.6, -0.7, -0.4], rf: [-0.16, 0.16, -8, 40], lf: [0.26, -0.15, 4, 0], pR: [0, 1, 0], pL: [0, 1, 0], ball: [0.46, 0.93, 0] },
  { t: 1.0, hip: [0.02, 0.9, 0], hl: -2, cl: -7, look: [0, 2], R: [0.46, 1.16, 0.2], L: [0.46, 1.16, -0.2], eR: [-0.5, -0.8, 0.4], eL: [-0.5, -0.8, -0.4], rf: [-0.04, 0.15, -8, 0], lf: [0.14, -0.15, 8, 0], pR: [0, 1, 0], pL: [0, 1, 0], ball: [0.5, 1.24, 0] },
  { t: 1.5, hip: [0.01, 0.9, 0.01], hl: -2, cl: -8, cs: 3, look: [0, 6], R: [0.48, 1.18, 0.2], L: [0.48, 1.18, -0.2], eR: [-0.5, -0.8, 0.4], eL: [-0.5, -0.8, -0.4], rf: [-0.04, 0.15, -8, 0], lf: [0.14, -0.15, 8, 0], pR: [0, 1, 0], pL: [0, 1, 0], ball: [0.52, 1.26, 0] },
];
/** Back into the water with both hands, a moment to watch it go, and up. */
export const letgo: Key[] = [
  { ...lift[3], t: 0 },
  { ...lift[0], t: 0.7, look: [0, -52] },
  { t: 1.05, hip: [0.06, 0.45, 0.02], hl: 30, cl: 50, look: [0, -48], R: [0.7, 0.06, 0.14], L: [0.72, 0.06, -0.14], eR: [-0.4, -0.2, 0.8], eL: [-0.4, -0.2, -0.8], rf: [-0.36, 0.16, -8, 86], lf: [0.34, -0.15, 4, 0], pR: [0, 1, 0], pL: [0, 1, 0], ball: [0.8, 0.02, 0] },
  { t: 1.6, hip: [0.02, 0.5, 0.01], hl: 18, cl: 26, look: [6, -30], R: [0.4, 0.44, 0.16], L: [0.44, 0.46, -0.14], eR: [-0.4, -0.3, 0.8], eL: [-0.4, -0.3, -0.8], rf: [-0.36, 0.16, -8, 86], lf: [0.34, -0.15, 4, 0] },
  { t: 2.2, hip: [0, 0.91, 0], hl: 3, cl: 4, look: [0, -10], R: [0.12, 0.96, 0.27], L: [0.1, 0.96, -0.27], rf: [-0.02, 0.14, -6, 0], lf: [0.1, -0.14, 6, 0] },
];
/** On an upturned bucket (0.36 m) over a hole at x = 0.62. A tap lifts the rod by the wrist. Loop of 1.2 s with one tap. */
const SIT: Omit<Key, 't'> = { hip: [-0.06, 0.47, 0], hl: 6, cl: 24, look: [0, -34], R: [0.3, 0.66, 0.15], L: [0.26, 0.62, -0.16], eR: [-0.5, -0.4, 0.8], eL: [-0.5, -0.4, -0.8], rf: [0.36, 0.19, -10, 0], lf: [0.4, -0.18, 12, 0], tool: [0.94, 0.34, -0.06] };
export const jig: Key[] = [{ ...SIT, t: 0 }, { ...SIT, t: 0.1, cl: 22, R: [0.27, 0.74, 0.15], tool: [0.74, 0.67, -0.05] }, { ...SIT, t: 0.42, R: [0.3, 0.67, 0.15], tool: [0.92, 0.39, -0.06] }, { ...SIT, t: 1.2 }];
/** Drilling: the left hand holds the top, the right one winds. Two turns, the drill sinks 12 cm a turn. `tool` points down the drill from the left hand. */
export const auger: Key[] = Array.from({ length: 17 }, (_, i): Key => { const a = (i / 8) * Math.PI * 2, y = 1.04 - (i / 8) * 0.1, c = Math.cos(a), s = Math.sin(a); return { t: i * 0.11, hip: [-0.1 + 0.015 * c, 0.86 - (i / 8) * 0.05, 0.02 * s], hl: 20 + (i / 8) * 3, cl: 32 + (i / 8) * 4 + 3 * c, cy: -5 * s, look: [0, -52], R: [0.4 + 0.15 * c, y - 0.24, 0.15 * s], L: [0.38, y, -0.01], eR: [-0.5, -0.1, 0.9], eL: [-0.2, 0.1, -1], rf: [-0.04, 0.27, -20, 0], lf: [0.02, -0.27, 20, 0], pL: [0, -1, 0], fL: [0.9, 0, 0.3] }; });

// ------------------------------------------------------------------ how it went
/** Small and dry: a fist at the hip. */
export const yes: Key[] = [
  { t: 0, hip: [0, 0.91, 0], hl: 3, cl: 4, look: [0, 0], R: [0.12, 0.97, 0.27], L: [0.1, 0.96, -0.27], rf: [0.02, 0.14, -6, 0], lf: [0.08, -0.14, 6, 0] },
  { t: 0.18, hip: [0, 0.86, 0], hl: 6, cl: 10, look: [0, -4], R: [0.34, 1.22, 0.24], L: [0.14, 1.0, -0.28], eR: [-0.4, -0.9, 0.3], rf: [0.02, 0.14, -6, 0], lf: [0.08, -0.14, 6, 0], fR: [0.2, 1, 0] },
  { t: 0.32, hip: [-0.02, 0.9, 0.01], hl: -2, cl: -3, cy: -10, look: [6, 4], R: [0.12, 1.06, 0.33], L: [0.14, 1.02, -0.28], eR: [-1, -0.2, 0.3], rf: [0.02, 0.14, -6, 0], lf: [0.08, -0.14, 6, 0], fR: [0.7, 0.7, 0] },
  { t: 0.7, hip: [-0.02, 0.9, 0.01], hl: 0, cl: 0, cy: -6, look: [4, 2], R: [0.14, 1.06, 0.32], L: [0.12, 0.98, -0.27], eR: [-1, -0.2, 0.3], rf: [0.02, 0.14, -6, 0], lf: [0.08, -0.14, 6, 0], fR: [0.7, 0.7, 0] },
  { t: 1.1, hip: [0, 0.91, 0], hl: 3, cl: 4, look: [0, 0], R: [0.12, 0.97, 0.27], L: [0.1, 0.96, -0.27], rf: [0.02, 0.14, -6, 0], lf: [0.08, -0.14, 6, 0] },
];
/** So close: the head goes back, the knees give, both hands to the head. */
export const no: Key[] = [
  { t: 0, hip: [0, 0.91, 0], hl: 3, cl: 4, look: [0, 0], R: [0.12, 0.97, 0.27], L: [0.1, 0.96, -0.27], rf: [0.02, 0.14, -6, 0], lf: [0.08, -0.14, 6, 0] },
  { t: 0.3, hip: [-0.05, 0.84, 0], hl: 6, cl: 2, look: [0, 18], R: [0.07, 1.5, 0.12], L: [0.07, 1.5, -0.12], eR: [0.35, 0.0, 1], eL: [0.35, 0.0, -1], rf: [0.02, 0.14, -6, 0], lf: [0.08, -0.14, 6, 0], fR: [-0.8, 0.35, -0.5], fL: [-0.8, 0.35, 0.5] },
  { t: 0.75, hip: [-0.04, 0.85, 0], hl: 7, cl: 4, look: [0, 12], R: [0.08, 1.5, 0.12], L: [0.08, 1.5, -0.12], eR: [0.4, -0.1, 1], eL: [0.4, -0.1, -1], rf: [0.02, 0.14, -6, 0], lf: [0.08, -0.14, 6, 0], fR: [-0.8, 0.35, -0.5], fL: [-0.8, 0.35, 0.5] },
  { t: 1.4, hip: [0, 0.91, 0], hl: 3, cl: 6, look: [0, -14], R: [0.12, 0.97, 0.27], L: [0.1, 0.96, -0.27], rf: [0.02, 0.14, -6, 0], lf: [0.08, -0.14, 6, 0] },
];

export const MOVES: Record<string, { keys: Key[]; kind: 'bag' | 'putter' | 'club' | 'stone' | 'rod' | 'short' | 'fish' | 'auger' | '' }> = { bag: { keys: bag, kind: 'bag' }, putt: { keys: putt, kind: 'putter' }, swing: { keys: swing, kind: 'club' }, stone: { keys: stone, kind: 'stone' }, pick: { keys: pick, kind: 'stone' }, cast: { keys: cast, kind: 'rod' }, strike: { keys: strike, kind: 'rod' }, pump: { keys: pump, kind: 'rod' }, kneel: { keys: kneel, kind: 'rod' }, lift: { keys: lift, kind: 'fish' }, letgo: { keys: letgo, kind: 'fish' }, jig: { keys: jig, kind: 'short' }, auger: { keys: auger, kind: 'auger' }, yes: { keys: yes, kind: '' }, no: { keys: no, kind: '' } };
const name = (s: string) => /'(\w+)'/.exec(s)?.[1] ?? 'bag';
export const title = (s: string) => name(s);
export const length = (s: string) => { const K = MOVES[name(s)].keys; return K[K.length - 1].t - K[0].t; };
let last: any = null;
/** Called by the strip tool: pose the body t seconds after the first key. */
export function play(n: string, b: Body, t: number) { const K = MOVES[n].keys; last = at(K, K[0].t + t); put(b, last); }
const M = (c: number) => new THREE.MeshLambertMaterial({ color: c }), mesh = (g: THREE.BufferGeometry, c: number) => new THREE.Mesh(g, M(c));
const stick = (l: number, r0: number, r1: number, c: number, back = 0) => { const m = mesh(new THREE.CylinderGeometry(r1, r0, l + back, 6), c); m.geometry.translate(0, (l + back) / 2 - back, 0); return m; };
const T: Record<string, THREE.Object3D> = { bag: mesh(new THREE.BoxGeometry(0.15, 0.03, 0.15), 0xd0243a), stone: mesh(new THREE.SphereGeometry(0.045, 8, 5), 0x7b7f84), fish: mesh(new THREE.SphereGeometry(0.3, 10, 6), 0x6f8fa3) };
T.stone.scale.y = 0.4; T.fish.scale.set(0.16, 0.24, 1);
{ const g = (l: number, w: number, c: number) => { const o = new THREE.Group(), s = stick(l, 0.012, 0.007, 0x2b3034, 0.12), h = mesh(new THREE.BoxGeometry(0.03, 0.05, w), c); h.position.set(0, l, 0); o.add(s, h); return o; }; T.putter = g(0.84, 0.12, 0x8a9094); T.club = g(0.92, 0.1, 0xb9bec2); T.rod = stick(2.05, 0.012, 0.004, 0x23272b, 0.3); T.short = stick(0.6, 0.008, 0.004, 0xff7a2a, 0.14); const a = new THREE.Group(); a.add(stick(1.0, 0.012, 0.012, 0x59626a)); const s = mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.45, 8), 0xe88a3a); s.position.y = 0.78; a.add(s); T.auger = a; }
/** What the hands hold, for the picture. */
export function things(b: Body, s: string) {
  const m = MOVES[name(s)], o = m.kind ? T[m.kind] : null, out: THREE.Object3D[] = [];
  if (!o || !last) return out;
  if (m.kind === 'bag' || m.kind === 'stone' || m.kind === 'fish') { if (last.ball) { o.position.set(...(last.ball as V)); out.push(o); } }
  else { const L = m.kind === 'auger', i = (L ? B.handL : B.handR) * 3, d = new THREE.Vector3(...((L ? [0.03, -1, 0.01] : last.tool ?? [1, 0, 0]) as V)).normalize(); o.position.set(b.p[i], b.p[i + 1], b.p[i + 2]); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); out.push(o); }
  o.updateMatrixWorld(true);
  return out;
}
