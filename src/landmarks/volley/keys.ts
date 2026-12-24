/** Key poses for beach volleyball, right-handed, drawn and corrected as film strips.
 *
 *  Figure space as in src/anim/rig.ts: +x forward (toward the net), +y up, +z to the figure's right, metres, degrees, sand at y = 0.
 *  t = 0 is the touch. A key says:
 *    hip            middle of the hips (0.925 is standing straight)
 *    hy, hl, hs     hips turned to the left, leaning forward, tipped to the right;  cy, cl, cs the same for the chest, both counted from the figure
 *    look           head turned to the left, up
 *    R, L           wrists;  eR, eL the way the elbows point;  fR, fL the way the fingers point;  pR, pL the way the palms face
 *    rf, lf         ball of the foot: x, z, turned to the left, heel up in degrees, height off the ground
 *    ball           where the middle of the ball is, null when it is gone
 *    grip           fingers of both hands: 0 flat, 0.27 relaxed, 1 fist
 *  Between keys a smooth curve by time. A foot that carries weight has the same x and z in neighbouring keys. */
export type V = [number, number, number];
export interface Key { t: number; hip: V; hy?: number; hl?: number; hs?: number; cy?: number; cl?: number; cs?: number; look?: [number, number]; R: V; L: V; eR?: V; eL?: V; rf: number[]; lf: number[]; fR?: V; fL?: V; pR?: V; pL?: V; ball?: V | null; grip?: number }
export type Move = 'bump' | 'set' | 'spike' | 'tip' | 'block' | 'dig' | 'float' | 'highfive' | 'push';

/** Knees bent, arms open, never upright: how everybody waits between touches. */
export const WAIT: Omit<Key, 't'> = { hip: [-0.08, 0.78, 0], hl: 22, cl: 30, look: [0, 6], R: [0.34, 0.8, 0.2], L: [0.34, 0.8, -0.2], eR: [-0.8, -0.2, 0.6], eL: [-0.8, -0.2, -0.6], rf: [0.02, 0.28, -10, 8], lf: [0.12, -0.28, 10, 8] };

const bump: Key[] = [
  { ...WAIT, t: -0.6 },
  { t: -0.24, hip: [-0.1, 0.68, 0], hl: 26, cl: 32, look: [0, 8], R: [0.5, 0.66, 0.035], L: [0.5, 0.66, -0.035], eR: [0, -0.3, 0.6], eL: [0, -0.3, -0.6], rf: [0.02, 0.28, -10, 5], lf: [0.16, -0.26, 10, 0], fR: [0.7, -0.7, 0], fL: [0.7, -0.7, 0], ball: null },
  { t: 0, hip: [-0.02, 0.76, 0], hl: 20, cl: 24, look: [0, 6], R: [0.6, 0.84, 0.035], L: [0.6, 0.84, -0.035], eR: [0, -0.3, 0.6], eL: [0, -0.3, -0.6], rf: [0.02, 0.28, -10, 16], lf: [0.16, -0.26, 10, 4], fR: [0.8, -0.6, 0], fL: [0.8, -0.6, 0], ball: [0.5, 1.03, 0] },
  { t: 0.16, hip: [0.04, 0.88, 0], hl: 8, cl: 10, look: [0, 22], R: [0.62, 1.12, 0.035], L: [0.62, 1.12, -0.035], eR: [0, -0.3, 0.6], eL: [0, -0.3, -0.6], rf: [0.02, 0.28, -10, 34], lf: [0.16, -0.26, 10, 20], fR: [0.9, -0.3, 0], fL: [0.9, -0.3, 0], ball: null },
  { ...WAIT, t: 0.55 },
];
/** Fingers over the forehead; the ball rests in them for a tenth of a second. */
const set: Key[] = [
  { ...WAIT, t: -0.7 },
  { t: -0.3, hip: [0, 0.8, 0], hl: 8, cl: 2, look: [0, 52], R: [0.16, 1.6, 0.13], L: [0.16, 1.6, -0.13], eR: [0.3, -0.5, 0.9], eL: [0.3, -0.5, -0.9], rf: [0.12, 0.16, 0, 0], lf: [-0.04, -0.16, 8, 6], fR: [0.1, 0.9, -0.3], pR: [0.6, 0.4, -0.5], fL: [0.1, 0.9, 0.3], pL: [0.6, 0.4, 0.5], ball: null, grip: 0.12 },
  { t: -0.05, hip: [0, 0.79, 0], hl: 8, cl: 2, look: [0, 48], R: [0.12, 1.6, 0.12], L: [0.12, 1.6, -0.12], eR: [0.3, -0.4, 0.9], eL: [0.3, -0.4, -0.9], rf: [0.12, 0.16, 0, 4], lf: [-0.04, -0.16, 8, 10], fR: [0, 0.9, -0.3], pR: [0.7, 0.5, -0.4], fL: [0, 0.9, 0.3], pL: [0.7, 0.5, 0.4], ball: [0.2, 1.78, 0], grip: 0.12 },
  { t: 0.06, hip: [0.02, 0.94, 0], hl: 2, cl: 0, look: [0, 46], R: [0.24, 1.88, 0.12], L: [0.24, 1.88, -0.12], eR: [0.4, -0.5, 0.7], eL: [0.4, -0.5, -0.7], rf: [0.12, 0.16, 0, 34], lf: [-0.04, -0.16, 8, 40], fR: [0.4, 0.9, -0.1], pR: [0.7, 0.1, -0.7], fL: [0.4, 0.9, 0.1], pL: [0.7, 0.1, 0.7], ball: [0.32, 2.12, 0], grip: 0.1 },
  { t: 0.2, hip: [0.03, 0.96, 0], hl: 1, cl: 0, look: [0, 46], R: [0.28, 1.92, 0.18], L: [0.28, 1.92, -0.18], eR: [0.4, -0.5, 0.7], eL: [0.4, -0.5, -0.7], rf: [0.12, 0.16, 0, 38], lf: [-0.04, -0.16, 8, 44], fR: [0.7, 0.6, 0.3], pR: [0.5, -0.7, -0.4], fL: [0.7, 0.6, -0.3], pL: [0.5, -0.7, 0.4], ball: null, grip: 0.1 },
  { ...WAIT, t: 0.65 },
];
/** Left, long right step on the heel, left closes, both arms swing up, bow, whip. */
const spike: Key[] = [
  { t: -1.05, hip: [0, 0.86, 0], hl: 12, cl: 16, look: [0, 24], R: [0.2, 0.95, 0.28], L: [0.2, 0.95, -0.28], rf: [-0.36, 0.12, -5, 50, 0.04], lf: [0.3, -0.12, 0, -6] },
  { t: -0.74, hip: [0, 0.84, 0], hl: 16, cl: 20, look: [0, 26], R: [0.1, 0.95, 0.34], L: [0.1, 0.95, -0.34], rf: [0.46, 0.14, -25, -8, 0.012], lf: [-0.4, -0.12, 0, 60, 0.02] },
  { t: -0.52, hip: [-0.06, 0.7, 0], hy: -25, cy: -25, hl: 24, cl: 34, look: [0, 32], R: [-0.5, 0.98, 0.36], L: [-0.46, 0.98, -0.3], eR: [-0.3, 0.3, 0.8], eL: [-0.3, 0.3, -0.8], rf: [0.04, 0.17, -35, 0], lf: [0.28, -0.2, -45, 0] },
  { t: -0.34, hip: [0.04, 0.88, 0], hy: -28, cy: -30, hl: 6, cl: 4, look: [0, 40], R: [0.3, 1.0, 0.3], L: [0.36, 1.12, -0.22], eR: [-0.3, -0.7, 0.6], eL: [-0.3, -0.7, -0.6], rf: [0.04, 0.17, -35, 42], lf: [0.26, -0.2, -45, 40] },
  { t: -0.14, hip: [0.04, 1.26, 0], hy: -30, cy: -58, hl: -8, cl: -16, look: [0, 40], R: [-0.3, 1.98, 0.3], L: [0.34, 2.16, -0.08], eR: [-0.5, 0.5, 0.7], eL: [0.4, -0.6, -0.5], rf: [-0.3, 0.14, -30, 70, 0.52], lf: [-0.12, -0.14, -30, 65, 0.36], fR: [0.1, 1, 0], pR: [1, 0.2, 0] },
  { t: 0, hip: [0.04, 1.36, 0], hy: -2, cy: 4, hl: 4, cl: 6, cs: -12, look: [0, 34], R: [0.3, 2.28, 0.1], L: [0.2, 1.56, -0.26], eR: [0.3, 0, 0.8], eL: [-0.3, -0.7, -0.6], rf: [-0.2, 0.14, -10, 62, 0.5], lf: [-0.04, -0.12, -5, 60, 0.42], fR: [0.35, 0.93, 0], pR: [0.93, -0.3, 0], ball: [0.42, 2.44, 0.08] },
  { t: 0.08, hip: [0.04, 1.33, 0], hy: 14, cy: 26, hl: 12, cl: 24, look: [0, 20], R: [0.62, 2.0, 0.02], L: [0.1, 1.4, -0.32], eR: [0.4, -0.4, 0.7], eL: [-0.6, -0.4, -0.6], rf: [-0.08, 0.14, 0, 58, 0.46], lf: [0.04, -0.12, 0, 55, 0.42], fR: [0.75, -0.65, 0], pR: [-0.6, -0.75, 0], ball: null },
  { t: 0.2, hip: [0.04, 1.14, 0], hy: 16, cy: 30, hl: 14, cl: 24, look: [0, 12], R: [0.6, 1.38, -0.1], L: [0.05, 1.26, -0.36], rf: [0.04, 0.17, 0, 45, 0.2], lf: [0.1, -0.15, 0, 45, 0.18] },
  { t: 0.36, hip: [-0.02, 0.72, 0], hy: 6, cy: 10, hl: 20, cl: 28, look: [0, 10], R: [0.44, 0.88, 0.16], L: [0.26, 0.92, -0.34], rf: [0.06, 0.22, -8, 0], lf: [0.14, -0.22, 8, 0] },
  { ...WAIT, t: 0.75 },
];
/** The same run-up and jump, but the hand comes softly from below and pushes the ball over. */
const tip: Key[] = [
  ...spike.slice(0, 4),
  { t: -0.14, hip: [0.04, 1.26, 0], hy: -20, cy: -36, hl: -4, cl: -10, look: [0, 42], R: [0.02, 1.9, 0.32], L: [0.34, 2.0, -0.1], eR: [0, 0.2, 0.9], eL: [0.4, -0.6, -0.5], rf: [-0.24, 0.14, -25, 65, 0.48], lf: [-0.1, -0.14, -25, 60, 0.38], fR: [0.2, 1, 0], pR: [1, 0.2, 0] },
  { t: 0, hip: [0.04, 1.36, 0], hy: -4, cy: -4, hl: 2, cl: 2, cs: -10, look: [0, 40], R: [0.32, 2.2, 0.12], L: [0.22, 1.6, -0.24], eR: [0.3, -0.1, 0.8], eL: [-0.3, -0.7, -0.6], rf: [-0.18, 0.14, -10, 60, 0.48], lf: [-0.04, -0.12, -5, 58, 0.42], fR: [0.15, 1, 0], pR: [0.9, 0.45, 0], ball: [0.42, 2.4, 0.08] },
  { t: 0.12, hip: [0.05, 1.3, 0], hy: 6, cy: 8, hl: 4, cl: 6, look: [0, 34], R: [0.44, 2.18, 0.08], L: [0.16, 1.5, -0.28], eR: [0.4, -0.3, 0.7], eL: [-0.5, -0.5, -0.6], rf: [-0.08, 0.14, 0, 58, 0.42], lf: [0.02, -0.12, 0, 55, 0.38], fR: [0.4, 0.92, 0], pR: [0.9, -0.2, 0], ball: null },
  { t: 0.22, hip: [0.04, 1.12, 0], hy: 8, cy: 10, hl: 10, cl: 16, look: [0, 18], R: [0.5, 1.6, 0.1], L: [0.1, 1.3, -0.34], rf: [0.04, 0.17, 0, 45, 0.18], lf: [0.1, -0.15, 0, 45, 0.16] },
  { t: 0.36, hip: [-0.02, 0.72, 0], hy: 4, cy: 6, hl: 20, cl: 28, look: [0, 10], R: [0.4, 0.95, 0.2], L: [0.26, 0.92, -0.34], rf: [0.06, 0.22, -8, 0], lf: [0.14, -0.22, 8, 0] },
  { ...WAIT, t: 0.75 },
];
const block: Key[] = [
  { t: -0.6, hip: [-0.02, 0.8, 0], hl: 8, cl: 8, look: [0, 26], R: [0.2, 1.45, 0.24], L: [0.2, 1.45, -0.24], eR: [-0.2, -0.8, 0.6], eL: [-0.2, -0.8, -0.6], rf: [0.05, 0.18, 0, 0], lf: [0.05, -0.18, 0, 0], fR: [0.1, 1, 0], fL: [0.1, 1, 0], grip: 0.05 },
  { t: -0.36, hip: [-0.05, 0.68, 0], hl: 14, cl: 12, look: [0, 30], R: [0.2, 1.3, 0.26], L: [0.2, 1.3, -0.26], eR: [-0.2, -0.8, 0.6], eL: [-0.2, -0.8, -0.6], rf: [0.05, 0.18, 0, 6], lf: [0.05, -0.18, 0, 6], fR: [0.1, 1, 0], fL: [0.1, 1, 0], grip: 0.05 },
  { t: -0.2, hip: [0, 0.98, 0], hl: 0, cl: 0, look: [0, 26], R: [0.14, 1.9, 0.18], L: [0.14, 1.9, -0.18], eR: [0.3, -0.4, 0.8], eL: [0.3, -0.4, -0.8], rf: [0.04, 0.16, 0, 55, 0.02], lf: [0.04, -0.16, 0, 55, 0.02], fR: [0, 1, 0], pR: [1, 0, 0], fL: [0, 1, 0], pL: [1, 0, 0], grip: 0 },
  { t: 0, hip: [0, 1.32, 0], hl: 6, cl: 8, look: [0, 16], R: [0.4, 2.2, 0.13], L: [0.4, 2.2, -0.13], eR: [0.1, -0.2, 0.9], eL: [0.1, -0.2, -0.9], rf: [-0.06, 0.14, 0, 62, 0.44], lf: [-0.06, -0.14, 0, 62, 0.44], fR: [0.35, 0.93, 0.15], pR: [0.93, -0.35, 0], fL: [0.35, 0.93, -0.15], pL: [0.93, -0.35, 0], ball: [0.62, 2.42, 0], grip: 0 },
  { t: 0.16, hip: [0, 1.18, 0], hl: 4, cl: 6, look: [0, 10], R: [0.26, 1.95, 0.18], L: [0.26, 1.95, -0.18], eR: [0.1, -0.5, 0.8], eL: [0.1, -0.5, -0.8], rf: [0, 0.16, 0, 50, 0.24], lf: [0, -0.16, 0, 50, 0.24], ball: null },
  { t: 0.34, hip: [-0.05, 0.72, 0], hl: 18, cl: 22, look: [0, 6], R: [0.3, 1.1, 0.26], L: [0.3, 1.1, -0.26], rf: [0.05, 0.2, -6, 0], lf: [0.05, -0.2, 6, 0] },
  { ...WAIT, t: 0.75 },
];
/** Too far to run: a long step, one arm under the ball, chest down to the sand and up again. */
const dig: Key[] = [
  { ...WAIT, t: -0.5 },
  { t: -0.2, hip: [0.2, 0.62, 0.02], hy: -8, cy: -14, hl: 34, cl: 44, look: [0, 14], R: [0.72, 0.7, 0.2], L: [0.5, 0.78, -0.3], rf: [0.62, 0.16, -6, 0], lf: [-0.3, -0.16, 6, 55], fR: [0.9, -0.3, 0], pR: [0.2, 1, 0], ball: null },
  { t: 0, hip: [0.52, 0.42, 0], hy: -6, cy: -14, hl: 62, cl: 74, look: [0, 26], R: [1.36, 0.36, 0.18], L: [1.02, 0.14, -0.34], eR: [0, -0.8, 0.5], eL: [-0.6, 0.4, -0.7], rf: [0.16, 0.16, -4, 62, 0.03], lf: [-0.42, -0.14, 4, 72, 0.04], fR: [1, 0.1, 0], pR: [0, 1, 0], ball: [1.44, 0.52, 0.18] },
  { t: 0.16, hip: [0.66, 0.24, 0], hy: -2, cy: -4, hl: 78, cl: 80, look: [0, 34], R: [1.42, 0.27, 0.24], L: [1.22, 0.1, -0.36], eR: [-0.3, 0.3, 0.8], eL: [-0.3, 0.5, -0.8], rf: [-0.14, 0.16, 0, 74, 0.04], lf: [-0.2, -0.14, 0, 78, 0.06], ball: null },
  { t: 0.4, hip: [0.63, 0.32, 0], hl: 62, cl: 58, look: [0, 26], R: [1.1, 0.11, 0.3], L: [1.08, 0.11, -0.3], eR: [-0.6, 0.3, 0.8], eL: [-0.6, 0.3, -0.8], rf: [-0.05, 0.18, 0, 72, 0.02], lf: [-0.1, -0.16, 0, 74], ball: null },
  { t: 0.58, hip: [0.58, 0.46, 0], hl: 50, cl: 50, look: [0, 20], R: [1.0, 0.24, 0.28], L: [1.0, 0.16, -0.28], eR: [-0.6, 0.2, 0.8], eL: [-0.6, 0.2, -0.8], rf: [0.42, 0.22, 0, 20, 0.13], lf: [0.0, -0.17, 0, 68], ball: null },
  { t: 0.74, hip: [0.56, 0.57, 0], hl: 40, cl: 44, look: [0, 16], R: [0.92, 0.5, 0.26], L: [0.9, 0.52, -0.26], rf: [0.7, 0.2, 0, 0], lf: [0.14, -0.18, 0, 60], ball: null },
  { ...WAIT, t: 1.05, hip: [0.52, 0.78, 0], R: [0.94, 0.8, 0.2], L: [0.94, 0.8, -0.2], rf: [0.62, 0.28, -10, 8], lf: [0.72, -0.28, 10, 8] },
];
/** Standing float serve: the left hand lifts the ball, the right one hits through its middle, a step into the court. */
const float: Key[] = [
  { t: -1.05, hip: [0, 0.9, 0], hy: -20, cy: -22, hl: 3, cl: 5, look: [0, 4], R: [0.26, 1.02, 0.16], L: [0.4, 1.06, -0.02], rf: [-0.2, 0.16, -35, 0], lf: [0.2, -0.12, -10, 0], fL: [0.8, 0.3, 0], pL: [0, 1, 0], ball: [0.5, 1.14, 0.06], grip: 0.15 },
  { t: -0.6, hip: [-0.04, 0.88, 0], hy: -26, cy: -46, hl: 2, cl: 0, look: [0, 22], R: [-0.24, 1.5, 0.36], L: [0.48, 1.5, 0.02], eR: [-0.6, 0.1, 0.8], rf: [-0.2, 0.16, -40, 0], lf: [0.2, -0.12, -10, 10], fL: [0.5, 0.8, 0], pL: [-0.3, 1, 0], ball: [0.48, 1.86, 0.1], grip: 0.1 },
  { t: -0.28, hip: [0, 0.89, 0], hy: -28, cy: -58, hl: 0, cl: -8, look: [0, 38], R: [-0.3, 1.62, 0.3], L: [0.42, 1.72, -0.06], eR: [-0.4, 0.4, 0.9], rf: [-0.2, 0.16, -40, 20], lf: [0.34, -0.12, -8, -8], fR: [0.1, 1, 0], pR: [1, 0, 0], ball: [0.44, 2.52, 0.1], grip: 0.05 },
  { t: 0, hip: [0.18, 0.95, 0], hy: 0, cy: 4, hl: 5, cl: 8, cs: -10, look: [0, 30], R: [0.42, 1.86, 0.12], L: [0.24, 1.24, -0.24], eR: [0.3, -0.1, 0.8], rf: [-0.18, 0.16, -25, 58], lf: [0.34, -0.12, -5, 0], fR: [0.2, 0.98, 0], pR: [1, 0, 0], ball: [0.56, 2.04, 0.1], grip: 0.05 },
  { t: 0.12, hip: [0.24, 0.93, 0], hy: 12, cy: 22, hl: 8, cl: 16, look: [0, 18], R: [0.72, 1.6, 0.04], L: [0.14, 1.12, -0.3], eR: [0.3, -0.5, 0.7], rf: [-0.12, 0.16, -15, 62, 0.04], lf: [0.34, -0.12, -5, 0], fR: [0.6, 0.8, 0], pR: [0.8, -0.6, 0], ball: null },
  { t: 0.45, hip: [0.36, 0.86, 0], hl: 12, cl: 18, look: [0, 8], R: [0.66, 0.96, 0.18], L: [0.6, 0.98, -0.26], rf: [0.5, 0.2, -10, 0], lf: [0.34, -0.14, 0, 20], ball: null },
];
/** With the mate after a point. */
const highfive: Key[] = [
  { ...WAIT, t: -0.7, hip: [0, 0.91, 0], hl: 2, cl: 3, R: [0.1, 0.96, 0.27], L: [0.08, 0.96, -0.27], rf: [0.02, 0.14, -4, 0], lf: [0.06, -0.14, 6, 0] },
  { t: -0.28, hip: [-0.02, 0.88, 0], hl: 4, cl: 4, cy: -18, look: [0, 10], R: [0.02, 1.62, 0.36], L: [0.16, 0.98, -0.28], eR: [-0.4, -0.5, 0.7], rf: [-0.1, 0.15, -10, 20], lf: [0.12, -0.14, 4, 0], fR: [0, 1, 0], pR: [1, 0, 0], grip: 0.05 },
  { t: 0, hip: [0.08, 0.93, 0], hl: 3, cl: 5, cy: 6, look: [0, 12], R: [0.42, 1.76, 0.1], L: [0.1, 1.0, -0.3], eR: [0, -0.6, 0.7], rf: [-0.1, 0.15, -6, 45], lf: [0.12, -0.14, 4, 6], fR: [0.15, 1, 0], pR: [1, 0, 0], grip: 0 },
  { t: 0.12, hip: [0.08, 0.92, 0], hl: 3, cl: 4, cy: 2, look: [0, 10], R: [0.36, 1.66, 0.16], L: [0.1, 0.98, -0.3], eR: [0, -0.7, 0.6], rf: [-0.08, 0.15, -6, 38], lf: [0.12, -0.14, 4, 4], fR: [0.1, 1, 0], pR: [1, 0, 0], grip: 0.1 },
  { t: 0.6, hip: [0.02, 0.91, 0], hl: 2, cl: 3, look: [0, 4], R: [0.1, 0.96, 0.27], L: [0.08, 0.96, -0.27], rf: [0.04, 0.14, -4, 0], lf: [0.1, -0.14, 6, 0] },
];
/** Both hands under the ball and up: a lob over the net when there was no time to jump. */
const push: Key[] = bump.map((k) => ({ ...k }));

export const KEYS: Record<Move, Key[]> = { bump, set, spike, tip, block, dig, float, highfive, push };

/** A way along x by time, as pairs of [t, x]; straight between them, still before the first and after the last. */
const path = (P: [number, number][]) => (t: number) => { let i = 0; while (i < P.length - 1 && t > P[i + 1][0]) i++; const a = P[i], b = P[Math.min(i + 1, P.length - 1)]; return t <= a[0] || a === b ? a[1] : a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]); };
/** How far the body has come since t = 0 of the touch, counted from where it stands then. In `spike` and `tip` the keys go along with it;
 *  in the others they say where the body is seen from where it began. */
export const GO: Record<Move, (t: number) => number> = {
  bump: () => 0, push: () => 0, set: () => 0, block: () => 0, highfive: () => 0,
  spike: path([[-1.05, -1.24], [-0.74, -0.54], [-0.52, -0.12], [-0.34, -0.12], [0, 0], [0.36, 0.13]]),
  tip: path([[-1.05, -1.24], [-0.74, -0.54], [-0.52, -0.12], [-0.34, -0.12], [0, 0], [0.36, 0.13]]),
  dig: path([[-0.5, -0.52], [-0.2, -0.32], [0, 0], [0.16, 0.14], [0.42, 0.1], [0.72, 0.04], [1.05, 0]]),
  float: path([[-0.28, -0.18], [0, 0], [0.12, 0.06], [0.45, 0.18]]),
};
/** Do the keys already move with the body? If not, this is where the body is in them at t = 0. */
export const ROLLS: Partial<Record<Move, boolean>> = { spike: true, tip: true }, BASE: Partial<Record<Move, number>> = { dig: 0.52, float: 0.18 };
/** Where the ball is at the touch, seen from the body as it stands then: ahead, up, right. */
export const TOUCH: Record<Move, V> = { bump: [0.5, 1.03, 0], push: [0.5, 1.03, 0], set: [0.27, 1.96, 0], spike: [0.42, 2.44, 0.08], tip: [0.42, 2.4, 0.08], block: [0.62, 2.42, 0], dig: [0.92, 0.52, 0.18], float: [0.38, 2.04, 0.1], highfive: [0.42, 1.85, 0.1] };
/** When a move begins and ends, and from when to when its feet stay where they are. */
export const SPAN: Record<Move, { from: number; to: number; plant: [number, number]; /** The body waits here until the ball is let go. */ wait: number }> = {
  bump: { from: -0.34, to: 0.5, plant: [-0.26, 0.3], wait: -0.24 }, push: { from: -0.34, to: 0.5, plant: [-0.26, 0.3], wait: -0.24 },
  set: { from: -0.36, to: 0.6, plant: [-0.3, 0.36], wait: -0.12 }, spike: { from: -1.05, to: 0.7, plant: [-0.52, 0.5], wait: -0.14 }, tip: { from: -1.05, to: 0.7, plant: [-0.52, 0.5], wait: -0.14 },
  block: { from: -0.5, to: 0.7, plant: [-0.5, 0.5], wait: -0.36 }, dig: { from: -0.45, to: 0.95, plant: [-0.45, 0.95], wait: -0.12 }, float: { from: -1.05, to: 0.45, plant: [-1.05, 0.45], wait: -1.05 },
  highfive: { from: -0.6, to: 0.55, plant: [-0.6, 0.55], wait: -0.6 },
};
