import { Keyed, type Key } from '../../anim/keys';

/** Moves for bags and skipping stones, right-handed: key poses of anim/keys.ts. 0 is the moment when the thing leaves the hand. */

// ------------------------------------------------------------------ bags
/** Right foot of the thrower: it stays where it is all the time. */
const RF = [0, 0.11, -12], LF = [0.1, -0.1, 6], FRONT = [0.54, -0.1, 2];
const READY: Omit<Key, 't'> = { hip: [0.02, 0.905, 0], hl: 3, cl: 7, cy: -3, look: [0, -2], R: [0.31, 1.03, 0.1], L: [0.25, 0.99, -0.14], rf: [...RF, 0], lf: [...LF, 0], fR: [0.9, 0.05, -0.35], pR: [0, 1, 0.1], fL: [0.8, 0, 0.5], pL: [0, 1, 0], gR: 0.4, gL: 0.4 };
const DOWN: Omit<Key, 't'> = { hip: [0, 0.885, 0.02], hl: 8, cl: 13, cy: -8, look: [0, -4], aR: [2, 4, 0.985], L: [0.24, 1.0, -0.16], rf: [...RF, 0], lf: [...LF, 6], fR: [0.1, -1, 0], pR: [1, 0.1, 0], fL: [0.8, 0, 0.5], pL: [0, 1, 0], gR: 0.55, gL: 0.4 };
/** Back on both feet, and the next bag from the left hand into the right one. */
const AGAIN: Key[] = [
  { ...READY, t: 1.2, hip: [0.15, 0.875, 0.025], hl: 5, cl: 7, cy: 0, R: [0.56, 1.06, 0.2], L: [0.38, 0.98, -0.17], lf: [0.36, -0.1, 4, 6, 0.05], fR: [0.9, -0.2, 0], pR: [0, -0.6, -0.8], gR: 0.3 },
  { ...READY, t: 1.5, look: [2, -14], R: [0.36, 1.05, 0.04], pR: [0.1, -0.5, -0.8], fR: [0.8, -0.1, -0.6], gR: 0.25 },
  { ...READY, t: 1.72, look: [6, -26], R: [0.3, 1.07, -0.03], pR: [0.1, -0.6, -0.7], fR: [0.6, -0.1, -0.8], gR: 0.45 },
  { ...READY, t: 2.05 },
];
/** One step with the left foot, the arm swings like a pendulum. While the button is held it goes from -1 to -0.3. The left hand keeps the other bags. */
const slide: Key[] = [
  { ...READY, t: -1 },
  { ...DOWN, t: -0.68 },
  { ...DOWN, t: -0.48, hip: [-0.015, 0.875, 0.032], hl: 11, cl: 19, cy: -14, aR: [-32, 5, 0.985], L: [0.25, 1.0, -0.17], lf: [0.14, -0.1, 5, 14, 0.02], fR: [-0.45, -0.9, 0], pR: [0.9, -0.45, 0] },
  { ...DOWN, t: -0.3, hip: [-0.01, 0.865, 0.035], hl: 13, cl: 24, cy: -20, look: [0, -6], aR: [-58, 6, 0.98], L: [0.3, 1.0, -0.18], rf: [...RF, 4], lf: [0.27, -0.1, 4, 10, 0.06], fR: [-0.85, -0.53, 0], pR: [0.53, -0.85, 0] },
  { ...DOWN, t: -0.21, hip: [0.09, 0.845, 0.02], hl: 14, cl: 24, cy: -16, look: [0, -5], aR: [-46, 5, 0.985], L: [0.37, 0.99, -0.18], rf: [...RF, 14], lf: [0.47, -0.1, 3, -4, 0.02], fR: [-0.7, -0.7, 0], pR: [0.7, -0.7, 0] },
  { ...DOWN, t: -0.13, hip: [0.18, 0.828, 0.01], hl: 15, cl: 21, cy: -9, look: [0, -3], aR: [-14, 3, 0.985], L: [0.44, 0.975, -0.19], rf: [...RF, 24], lf: [...FRONT, 0], fR: [-0.25, -0.97, 0], pR: [0.97, -0.25, 0] },
  { ...DOWN, t: -0.06, hip: [0.235, 0.823, 0], hl: 13, cl: 17, cy: -1, look: [0, -1], aR: [22, 2, 0.98], L: [0.48, 0.965, -0.2], rf: [...RF, 33], lf: [...FRONT, 0], fR: [0.5, -0.86, 0], pR: [0.75, 0.65, 0], gR: 0.45 },
  { ...DOWN, t: 0, hip: [0.27, 0.825, 0], hl: 11, cl: 13, cy: 5, look: [0, 1], aR: [52, 1, 0.965], L: [0.5, 0.965, -0.21], rf: [...RF, 40], lf: [...FRONT, 0], fR: [1, -0.1, -0.1], pR: [0, 1, 0], gR: 0.2 },
  { ...DOWN, t: 0.1, hip: [0.31, 0.845, 0], hl: 8, cl: 8, cy: 12, look: [0, 4], aR: [95, 0, 0.96], L: [0.53, 0.98, -0.2], rf: [...RF, 50], lf: [...FRONT, 0], fR: [0.85, 0.5, -0.1], pR: [-0.5, 0.85, 0], gR: 0.1 },
  { ...DOWN, t: 0.24, hip: [0.33, 0.86, 0], hl: 5, cl: 4, cy: 14, look: [0, 3], aR: [122, 0, 0.93], L: [0.54, 0.99, -0.19], rf: [...RF, 54], lf: [...FRONT, 0], fR: [0.8, 0.6, -0.1], pR: [0.1, -0.2, -0.95], gR: 0.2 },
  { ...DOWN, t: 0.8, hip: [0.33, 0.868, 0], hl: 5, cl: 6, cy: 10, look: [0, 0], aR: [104, 0, 0.9], L: [0.54, 0.985, -0.18], rf: [...RF, 48], lf: [...FRONT, 0], fR: [0.9, 0.2, 0], pR: [0, -0.5, -0.8], gR: 0.3 },
  ...AGAIN,
];
/** Higher and slower: deep in the knees, up onto the toes, the hand ends over the head. */
const air: Key[] = slide.map((k): Key => {
  const more = { '-0.3': { hip: [-0.02, 0.845, 0.035], hl: 14, cl: 26, aR: [-54, 6, 0.98] }, '-0.21': { hip: [0.08, 0.815, 0.02], cl: 25 }, '-0.13': { hip: [0.17, 0.8, 0.01], cl: 19, look: [0, 2] }, '-0.06': { hip: [0.23, 0.825, 0], hl: 9, cl: 11, look: [0, 5], aR: [30, 2, 0.98], rf: [...RF, 38] },
    '0': { hip: [0.27, 0.868, 0], hl: 5, cl: 4, look: [0, 8], aR: [70, 1, 0.965], rf: [...RF, 50] }, '0.1': { hip: [0.32, 0.888, 0], hl: 1, cl: -1, look: [0, 13], aR: [120, 0, 0.97], rf: [...RF, 58], fR: [0.5, 0.85, -0.1], pR: [-0.85, 0.5, 0] },
    '0.24': { hip: [0.34, 0.895, 0], hl: -1, cl: -4, look: [0, 14], aR: [153, 2, 0.95], rf: [...RF, 60], fR: [0.55, 0.8, 0] }, '0.8': { hip: [0.34, 0.888, 0], hl: 1, cl: 0, look: [0, 5], aR: [140, 2, 0.91], rf: [...RF, 57] } } as Record<string, Partial<Key>>;
  return { ...k, ...more[String(k.t)] };
});
export const SLIDE = new Keyed(slide), AIRMAIL = new Keyed(air);
/** Everybody throws a little differently: a shoulder that drops on the way back, a smaller or bigger swing with a step to match. */
export function thrower(drop = 0, swing = 1): { slide: Keyed; air: Keyed } {
  if (!drop && swing === 1) return { slide: SLIDE, air: AIRMAIL };
  const own = (K: Key[]) => new Keyed(K.map((k): Key => { const back = k.t > -0.8 && k.t < 0.3 ? Math.min(1, (k.t + 0.8) / 0.4) * Math.min(1, (0.3 - k.t) / 0.3) : 0, x = k.lf[0]; return { ...k, cs: (k.cs ?? 0) + drop * back, hs: (k.hs ?? 0) + drop * 0.3 * back, hip: [k.hip[0] * swing, k.hip[1] + (1 - swing) * 0.25 * (0.905 - k.hip[1]), k.hip[2]], lf: [LF[0] + (x - LF[0]) * swing, ...k.lf.slice(1)], ...(k.aR ? { aR: [k.aR[0] * (k.t < 0 && k.t > -0.8 ? swing : 1), k.aR[1], k.aR[2]] } : {}) }; }));
  return { slide: own(slide), air: own(air) };
}

/** After a throw, on the feet where it ended: a fist at the hip, or a hand on top of the head. The left hand still has bags. */
const END: Omit<Key, 't'> = { ...slide[8], rf: [...RF, 48] };
export const YES = new Keyed([
  { ...END, t: 0 },
  { ...END, t: 0.17, hip: [0.29, 0.83, 0], hl: 9, cl: 13, cy: 6, look: [0, -5], aR: undefined, R: [0.62, 1.28, 0.2], L: [0.52, 0.96, -0.19], rf: [...RF, 26], fR: [0.75, 0.6, -0.1], pR: [-0.5, 0.3, -0.8], gR: 1 },
  { ...END, t: 0.33, hip: [0.27, 0.872, 0.01], hl: 1, cl: -2, cy: -12, look: [5, 3], aR: undefined, R: [0.37, 1.07, 0.3], L: [0.49, 0.98, -0.17], eR: [-1, -0.1, 0.4], rf: [...RF, 14], fR: [0.8, 0.6, 0], pR: [-0.5, 0.6, -0.6], gR: 1 },
  { ...END, t: 0.66, hip: [0.27, 0.868, 0.01], hl: 2, cl: 0, cy: -9, look: [4, 2], aR: undefined, R: [0.39, 1.06, 0.29], L: [0.49, 0.975, -0.17], eR: [-1, -0.2, 0.4], rf: [...RF, 14], fR: [0.8, 0.6, 0], pR: [-0.5, 0.6, -0.6], gR: 1 },
  { ...END, t: 1.05, hip: [0.29, 0.866, 0], aR: undefined, R: [0.62, 1.08, 0.22], L: [0.52, 0.98, -0.18], rf: [...RF, 30], fR: [0.9, 0, 0], pR: [0, -0.5, -0.8], gR: 0.3 },
]);
export const NO = new Keyed([
  { ...END, t: 0 },
  { ...END, t: 0.32, hip: [0.26, 0.825, 0], hl: 5, cl: -3, cy: 0, look: [-3, 20], aR: undefined, R: [0.33, 1.6, 0.17], L: [0.47, 0.93, -0.18], eR: [0.3, 0, 1], rf: [...RF, 16], fR: [-0.75, 0.15, -0.6], pR: [0.1, -1, -0.1], gR: 0.2 },
  { ...END, t: 0.85, hip: [0.26, 0.83, 0], hl: 6, cl: 0, cy: 0, look: [-3, 11], aR: undefined, R: [0.34, 1.6, 0.17], L: [0.47, 0.935, -0.18], eR: [0.3, 0, 1], rf: [...RF, 16], fR: [-0.75, 0.15, -0.6], pR: [0.1, -1, -0.1], gR: 0.2 },
  { ...END, t: 1.4, hip: [0.29, 0.858, 0], hl: 6, cl: 9, look: [0, -14], aR: undefined, R: [0.6, 1.04, 0.23], L: [0.52, 0.97, -0.18], rf: [...RF, 30], fR: [0.9, -0.2, 0], pR: [0, -0.5, -0.8], gR: 0.3 },
]);

/** The bag is still on its way, or slides: nobody keeps the hand up for that. Leaning along with it, or the hand comes down and the weight goes back a little. Both begin where the throw has got to after half a second. */
const LATE: Omit<Key, 't'> = { ...slide[slide.length - 5], aR: undefined, rf: [...RF, 46], lf: [...FRONT, 0], L: [0.54, 0.985, -0.18] };
export const GOES = [
  new Keyed([
    { ...LATE, t: 0, R: [0.86, 1.36, 0.16] }, { ...LATE, t: 0.4, hip: [0.35, 0.852, 0.02], hl: 7, cl: 13, cs: 6, cy: 6, look: [0, -3], R: [0.84, 1.12, 0.26], fR: [0.9, 0, 0.1], pR: [0, -1, 0], gR: 0.15 },
    { ...LATE, t: 1.0, hip: [0.36, 0.85, 0.035], hl: 7, cl: 14, cs: 11, cy: 4, look: [2, -4], R: [0.82, 1.1, 0.34], fR: [0.85, 0, 0.35], pR: [0, -1, 0], gR: 0.15 }, { ...LATE, t: 1.8, hip: [0.35, 0.855, 0.01], hl: 6, cl: 11, cs: 3, cy: 7, look: [-1, -3], R: [0.82, 1.09, 0.22], fR: [0.9, 0, 0], pR: [0, -1, 0], gR: 0.2 }, { ...LATE, t: 2.8, hip: [0.355, 0.853, 0.03], hl: 6, cl: 12, cs: 8, cy: 5, look: [1, -3], R: [0.82, 1.09, 0.3], fR: [0.9, 0, 0.2], pR: [0, -1, 0], gR: 0.2 },
  ]),
  new Keyed([
    { ...LATE, t: 0, R: [0.86, 1.36, 0.16] }, { ...LATE, t: 0.45, hip: [0.29, 0.862, 0.01], hl: 4, cl: 6, cy: -4, look: [0, -2], R: [0.52, 1.0, 0.27], rf: [...RF, 28], fR: [0.7, -0.6, 0], pR: [0, -0.3, -0.9], gR: 0.3 },
    { ...LATE, t: 0.95, hip: [0.24, 0.875, 0.02], hl: 2, cl: 4, cy: -8, look: [2, -2], R: [0.25, 0.99, 0.25], eR: [-0.4, 0, 1], rf: [...RF, 12], fR: [0.75, -0.45, -0.5], pR: [0, 0, -1], gR: 0.15 }, { ...LATE, t: 1.9, hip: [0.25, 0.872, 0.0], hl: 2, cl: 6, cy: -6, look: [-2, -3], R: [0.26, 0.985, 0.23], eR: [-0.4, 0, 1], rf: [...RF, 14], fR: [0.75, -0.45, -0.5], pR: [0, 0, -1], gR: 0.15 }, { ...LATE, t: 2.9, hip: [0.24, 0.875, 0.022], hl: 2, cl: 4, cy: -8, look: [2, -1], R: [0.25, 0.99, 0.25], eR: [-0.4, 0, 1], rf: [...RF, 12], fR: [0.75, -0.45, -0.5], pR: [0, 0, -1], gR: 0.15 },
  ]),
];
/** And how one takes it, besides the fist and the hand on the head: a finger that says "there", the whole thing waved away; and when it stops at the edge of the hole, the knees. */
export const THERE = new Keyed([
  { ...END, t: 0 }, { ...END, t: 0.25, hip: [0.3, 0.875, 0], hl: 4, cl: 4, cy: 8, look: [0, 0], aR: undefined, R: [0.84, 1.36, 0.12], rf: [...RF, 30], fR: [1, 0.05, -0.05], pR: [0, -0.4, -0.9], gR: 0.75 },
  { ...END, t: 0.42, hip: [0.29, 0.866, 0], hl: 4, cl: 6, cy: 8, look: [0, -3], aR: undefined, R: [0.86, 1.27, 0.12], rf: [...RF, 28], fR: [1, -0.1, -0.05], pR: [0, -0.4, -0.9], gR: 0.75 }, { ...END, t: 0.75, hip: [0.28, 0.87, 0], hl: 3, cl: 4, cy: 4, look: [2, 0], aR: undefined, R: [0.84, 1.34, 0.12], rf: [...RF, 26], fR: [1, 0, -0.05], pR: [0, -0.4, -0.9], gR: 0.75 },
  { ...END, t: 1.15, hip: [0.29, 0.866, 0], aR: undefined, R: [0.62, 1.08, 0.22], L: [0.52, 0.98, -0.18], rf: [...RF, 30], fR: [0.9, 0, 0], pR: [0, -0.5, -0.8], gR: 0.3 },
]);
export const OFF = new Keyed([
  { ...END, t: 0 }, { ...END, t: 0.26, hip: [0.29, 0.865, 0], hl: 4, cl: 4, cy: 14, look: [0, 0], aR: undefined, R: [0.62, 1.32, -0.02], rf: [...RF, 30], fR: [0.5, 0.75, -0.3], pR: [0.6, -0.5, 0], gR: 0.15 },
  { ...END, t: 0.5, hip: [0.26, 0.86, 0.01], hl: 5, cl: 8, cy: -10, cs: 3, look: [-18, -14], aR: undefined, R: [0.58, 0.98, 0.42], rf: [...RF, 22], fR: [0.8, -0.5, 0.4], pR: [0.1, -1, 0], gR: 0.1 }, { ...END, t: 0.9, hip: [0.26, 0.86, 0.01], hl: 5, cl: 10, cy: -6, look: [-20, -20], aR: undefined, R: [0.44, 0.95, 0.33], rf: [...RF, 20], fR: [0.7, -0.7, 0], pR: [0, -0.4, -0.9], gR: 0.3 },
  { ...END, t: 1.35, hip: [0.29, 0.86, 0], hl: 6, cl: 9, look: [0, -14], aR: undefined, R: [0.6, 1.04, 0.23], L: [0.52, 0.97, -0.18], rf: [...RF, 30], fR: [0.9, -0.2, 0], pR: [0, -0.5, -0.8], gR: 0.3 },
]);
export const EDGE = new Keyed([
  { ...END, t: 0 }, { ...END, t: 0.24, hip: [0.29, 0.78, 0], hl: 14, cl: 24, cy: 4, look: [0, 0], aR: undefined, R: [0.62, 1.14, 0.16], L: [0.52, 0.93, -0.18], rf: [...RF, 44], fR: [0.5, 0.85, 0], pR: [-0.3, 0.2, -0.9], gR: 1 }, { ...END, t: 0.6, hip: [0.28, 0.775, 0], hl: 12, cl: 14, cy: 2, look: [0, 14], aR: undefined, R: [0.55, 1.16, 0.19], L: [0.5, 0.93, -0.18], rf: [...RF, 42], fR: [0.5, 0.85, 0], pR: [-0.3, 0.2, -0.9], gR: 1 },
  { ...END, t: 1.15, hip: [0.29, 0.86, 0], hl: 6, cl: 9, look: [0, -10], aR: undefined, R: [0.6, 1.04, 0.23], L: [0.52, 0.97, -0.18], rf: [...RF, 30], fR: [0.9, -0.2, 0], pR: [0, -0.5, -0.8], gR: 0.3 },
]);

/** What a regular does between games: throws a bag up a little and catches it. It is in the air from UP to CATCH, seconds from the start. */
const WAIT: Omit<Key, 't'> = { ...READY, hip: [0.01, 0.905, 0.02], hs: -2, L: [0.07, 0.93, -0.215], fL: [0.35, -1, 0.25], pL: undefined, look: [0, -6], gR: 0.5 };
export const FLIP = new Keyed([
  { ...WAIT, t: 0 }, { ...WAIT, t: 1.0, hip: [0.01, 0.907, 0.026] },
  { ...WAIT, t: 1.2, hip: [0.01, 0.89, 0.024], R: [0.32, 0.96, 0.11], look: [0, -8] },
  { ...WAIT, t: 1.35, hip: [0.01, 0.907, 0.022], R: [0.33, 1.15, 0.11], look: [0, 0], gR: 0.08 },
  { ...WAIT, t: 1.6, hip: [0.01, 0.907, 0.018], R: [0.33, 1.07, 0.11], look: [0, 6], gR: 0.1 },
  { ...WAIT, t: 1.83, hip: [0.01, 0.9, 0.016], R: [0.32, 1.02, 0.11], look: [0, -4], gR: 0.5 },
  { ...WAIT, t: 1.97, hip: [0.01, 0.893, 0.014], R: [0.31, 0.97, 0.1], look: [0, -9] },
  { ...WAIT, t: 2.4, hip: [0.01, 0.905, -0.012], hs: 1 }, { ...WAIT, t: 3.7, hip: [0.01, 0.905, -0.02], hs: 2, look: [10, 0] }, { ...WAIT, t: 5.2, hip: [0.01, 0.905, 0.0], look: [-6, -2] }, { ...WAIT, t: 6 },
], { loop: true });
export const UP = 1.35, CATCH = 1.83;

// ---------------------------------------------------------------- stones
/** The right foot stays where it is, on its toes at the end; the left one strides toward the water and comes back. */
export const BR = [-0.02, 0.13, -34], BL = [0.13, -0.11, -4]; const FAR = [0.6, -0.11, 3];
const HOME: Omit<Key, 't'> = { hip: [0, 0.905, 0.01], hl: 3, cl: 6, hy: -10, cy: -14, look: [6, -8], R: [0.27, 1.03, 0.17], L: [0.28, 1.01, 0.0], rf: [...BR, 0], lf: [...BL, 0], fR: [0.75, 0.1, -0.6], pR: [0, 1, 0], fL: [0.5, 0.05, 0.85], pL: [0, 1, 0.1], gR: 0.24, gL: 0.35 };
/** Side-arm and low: a stride, the hips first, the hand past the knee, a flick of the wrist at 0. While the button is held it goes from -1.2 to -0.5. */
const stone: Key[] = [
  { ...HOME, t: -1.2 },
  { ...HOME, t: -0.86, hip: [-0.05, 0.89, 0.035], hl: 4, cl: 7, cs: 3, hy: -32, cy: -50, look: [2, -6], R: [0.0, 1.0, 0.42], L: [0.36, 1.1, 0.1], lf: [0.13, -0.11, -10, 12, 0.02], fR: [0.1, -0.1, 0.95], pR: [0, 0.95, 0.2], fL: undefined, pL: undefined, gL: 0.2 },
  { ...HOME, t: -0.5, hip: [-0.09, 0.872, 0.05], hl: 5, cl: 8, cs: 8, hy: -48, cy: -80, look: [-2, -5], R: [-0.44, 1.06, 0.4], L: [0.38, 1.12, 0.12], eR: [-0.3, -0.2, 0.9], lf: [0.16, -0.11, -14, 24, 0.09], fR: [-0.8, 0.3, 0.35], pR: [0.1, 0.8, -0.4], fL: [0.9, -0.1, 0.1], pL: undefined, gL: 0.15 },
  { ...HOME, t: -0.3, hip: [0.05, 0.815, 0.045], hl: 9, cl: 12, cs: 17, hy: -34, cy: -76, look: [-2, -6], R: [-0.44, 0.92, 0.42], L: [0.42, 1.02, 0.02], eR: [-0.2, 0, 0.95], rf: [...BR, 5], lf: [0.47, -0.11, -2, -8, 0.03], fR: [-0.75, -0.1, 0.55], pR: [0, 0.9, 0.2], fL: [0.9, -0.2, -0.1], pL: undefined, gL: 0.15 },
  { ...HOME, t: -0.18, hip: [0.15, 0.768, 0.035], hl: 12, cl: 15, cs: 23, hy: -10, cy: -58, look: [0, -7], R: [-0.265, 0.785, 0.47], L: [0.36, 0.98, -0.14], eR: [0.45, -0.1, 0.7], rf: [...BR, 16], lf: [...FAR, 0], fR: [-0.75, -0.25, 0.6], pR: [0.05, 0.95, 0.2], fL: undefined, pL: undefined, gL: 0.2 },
  { ...HOME, t: -0.08, hip: [0.23, 0.742, 0.02], hl: 14, cl: 18, cs: 26, hy: 14, cy: -30, look: [0, -8], R: [0.045, 0.7, 0.58], L: [0.28, 0.98, -0.3], eR: [0.75, -0.2, 0.5], rf: [...BR, 30], lf: [...FAR, 0], fR: [-0.35, -0.15, 0.9], pR: [0, 0.98, 0.15], fL: undefined, pL: undefined, gL: 0.25 },
  { ...HOME, t: 0, hip: [0.285, 0.728, 0.005], hl: 15, cl: 19, cs: 25, hy: 32, cy: 6, look: [0, -8], R: [0.52, 0.615, 0.49], L: [0.2, 0.98, -0.4], eR: [0.4, -0.4, 0.7], rf: [...BR, 42], lf: [...FAR, 0], fR: [0.85, 0, 0.45], pR: [0, 1, 0], fL: undefined, pL: undefined, gR: 0.2, gL: 0.25 },
  { ...HOME, t: 0.09, hip: [0.32, 0.745, -0.01], hl: 13, cl: 17, cs: 17, hy: 44, cy: 40, look: [0, -7], R: [0.66, 0.8, 0.04], L: [0.14, 1.0, -0.42], rf: [...BR, 54], lf: [...FAR, 0], fR: [0.45, 0.15, -0.88], pR: [0.1, 0.95, 0.2], fL: undefined, pL: undefined, gR: 0.15, gL: 0.25 },
  { ...HOME, t: 0.24, hip: [0.345, 0.785, -0.015], hl: 9, cl: 12, cs: 7, hy: 48, cy: 60, look: [0, -5], R: [0.44, 1.08, -0.3], L: [0.16, 0.98, -0.4], rf: [...BR, 58], lf: [...FAR, 0], fR: [-0.2, 0.55, -0.8], pR: [-0.6, 0.5, 0.5], fL: undefined, pL: undefined, gR: 0.25, gL: 0.3 },
  { ...HOME, t: 0.62, hip: [0.35, 0.81, 0], hl: 9, cl: 13, cs: 2, hy: 30, cy: 30, look: [0, -5], R: [0.55, 1.0, -0.08], L: [0.4, 0.9, -0.33], rf: [...BR, 50], lf: [...FAR, 0], fR: [0.6, 0, -0.75], pR: [-0.2, -0.7, 0.4], fL: undefined, pL: undefined, gR: 0.35, gL: 0.3 },
  // Down onto the front knee with the hands, to see how far it goes.
  { ...HOME, t: 1.0, hip: [0.32, 0.8, 0], hl: 15, cl: 24, cs: 0, hy: 14, cy: 8, look: [0, -3], R: [0.66, 0.74, 0.06], L: [0.68, 0.72, -0.16], rf: [...BR, 46], lf: [...FAR, 0], fR: [0.75, -0.45, -0.4], pR: [-0.4, -0.9, 0], fL: [0.8, -0.5, 0.2], pL: [-0.4, -0.9, 0], gR: 0.4, gL: 0.4 },
  { ...HOME, t: 1.42, hip: [0.2, 0.865, 0.02], hl: 8, cl: 12, hy: 0, cy: 0, look: [0, -5], R: [0.42, 0.93, 0.22], L: [0.44, 0.92, -0.2], rf: [...BR, 14], lf: [0.44, -0.11, 0, 10, 0.05], fR: undefined, pR: undefined, fL: undefined, pL: undefined, gR: 0.3, gL: 0.3 },
  { ...HOME, t: 1.78, hip: [0.01, 0.91, 0.01], hl: 3, cl: 5, look: [0, -4], R: [0.12, 0.95, 0.28], L: [0.14, 0.95, -0.24], fR: undefined, pR: undefined, fL: undefined, pL: undefined, gR: 0.3, gL: 0.3 },
];
export const STONE = new Keyed(stone);
/** Down to the pile beside the right foot, a stone is turned over in the fingers on the way up, and looked at. The hand has it from 0.62 on. */
const EMPTY: Omit<Key, 't'> = { ...stone[stone.length - 1] };
const taken: Key[] = [
  { ...EMPTY, t: 0 },
  { ...EMPTY, t: 0.4, hip: [-0.1, 0.56, 0.06], hy: -26, cy: -48, hl: 20, cl: 34, cs: 8, look: [-58, -44], R: [0.0, 0.2, 0.52], L: [0.26, 0.6, -0.02], rf: [...BR, 28], lf: [...BL, 0], fR: [0.1, -0.85, 0.4], gR: 0.2 },
  { ...EMPTY, t: 0.6, hip: [-0.1, 0.52, 0.06], hy: -28, cy: -50, hl: 22, cl: 37, cs: 9, look: [-60, -48], R: [0.0, 0.15, 0.56], L: [0.25, 0.56, 0.0], rf: [...BR, 32], lf: [...BL, 0], fR: [0.1, -0.9, 0.3], gR: 0.34 },
  // Held up beside the shoulder, edge on: whoever stands behind sees how flat it is.
  { ...EMPTY, t: 1.02, hip: [-0.01, 0.89, 0.02], hy: -14, cy: -20, hl: 4, cl: 6, look: [-46, -12], R: [0.33, 1.38, 0.37], L: [0.2, 0.98, -0.16], rf: [...BR, 2], fR: [0.78, 0.14, 0.42], pR: [0, 1, 0], fL: undefined, pL: undefined, gR: 0.24, gL: 0.4 },
  { ...EMPTY, t: 1.42, hip: [0, 0.905, 0.01], hy: -11, cy: -16, hl: 3, cl: 5, look: [-44, -10], R: [0.34, 1.39, 0.35], L: [0.2, 0.98, -0.15], fR: [0.8, 0.12, 0.38], pR: [0, 1, 0], fL: undefined, pL: undefined, gR: 0.24, gL: 0.4 },
  { ...HOME, t: 1.8 },
];
export const PICK = new Keyed(taken);
export const TOOK = 0.62;
/** Not this one: over the right shoulder with it. It leaves the hand at 0. */
const tossed: Key[] = [
  { ...HOME, t: -0.42 },
  { ...HOME, t: -0.2, hip: [0, 0.885, 0.01], cl: 10, look: [4, -12], R: [0.36, 0.9, 0.2], L: [0.24, 0.96, -0.12], fR: [0.9, -0.3, -0.2], fL: undefined, pL: undefined },
  { ...HOME, t: 0, hip: [-0.01, 0.91, 0.01], hl: 1, cl: -2, cs: -4, cy: -4, look: [10, 2], R: [0.1, 1.55, 0.27], L: [0.16, 0.96, -0.2], fR: [-0.6, 0.8, 0], pR: [-0.8, -0.5, 0], gR: 0.1, fL: undefined, pL: undefined },
  { ...HOME, t: 0.16, hip: [-0.01, 0.91, 0.01], hl: 1, cl: -3, cs: -4, cy: -4, look: [14, 4], R: [-0.02, 1.58, 0.28], L: [0.14, 0.95, -0.22], fR: [-0.9, 0.2, 0], pR: [-0.2, -0.95, 0], gR: 0.15, fL: undefined, pL: undefined },
  { ...EMPTY, t: 0.55 },
];
export const AWAY = new Keyed(tossed);
/** After a throw, on the feet where it ended: a fist, or both hands to the head. */
const SEEN: Omit<Key, 't'> = { ...stone[10] };
const glad: Key[] = [
  { ...SEEN, t: 0 },
  { ...SEEN, t: 0.2, hip: [0.29, 0.84, 0], hl: 9, cl: 12, hy: 6, cy: 6, look: [0, -4], R: [0.6, 1.26, 0.18], L: [0.44, 0.94, -0.26], rf: [...BR, 26], fR: [0.7, 0.65, -0.1], pR: [-0.5, 0.3, -0.8], fL: undefined, pL: undefined, gR: 1, gL: 0.5 },
  { ...SEEN, t: 0.37, hip: [0.27, 0.875, 0.01], hl: 1, cl: -2, hy: -4, cy: -12, look: [5, 4], R: [0.38, 1.08, 0.31], L: [0.38, 1.0, -0.27], eR: [-1, -0.1, 0.4], rf: [...BR, 14], fR: [0.8, 0.6, 0], pR: [-0.5, 0.6, -0.6], fL: undefined, pL: undefined, gR: 1, gL: 0.5 },
  { ...SEEN, t: 0.75, hip: [0.27, 0.87, 0.01], hl: 2, cl: 0, hy: -3, cy: -9, look: [4, 2], R: [0.4, 1.07, 0.3], L: [0.36, 0.98, -0.27], eR: [-1, -0.2, 0.4], rf: [...BR, 14], fR: [0.8, 0.6, 0], pR: [-0.5, 0.6, -0.6], fL: undefined, pL: undefined, gR: 1, gL: 0.4 },
  { ...stone[11], t: 1.15 },
];
const sad: Key[] = [
  { ...SEEN, t: 0 },
  { ...SEEN, t: 0.34, hip: [0.26, 0.835, 0], hl: 5, cl: 0, hy: 4, cy: 2, look: [0, 18], R: [0.36, 1.53, 0.13], L: [0.36, 1.53, -0.13], eR: [0.35, 0, 1], eL: [0.35, 0, -1], rf: [...BR, 16], fR: [-0.8, 0.35, -0.5], pR: undefined, fL: [-0.8, 0.35, 0.5], pL: undefined, gR: 0.2, gL: 0.2 },
  { ...SEEN, t: 0.85, hip: [0.26, 0.84, 0], hl: 6, cl: 2, hy: 4, cy: 2, look: [0, 11], R: [0.37, 1.53, 0.13], L: [0.37, 1.53, -0.13], eR: [0.4, -0.1, 1], eL: [0.4, -0.1, -1], rf: [...BR, 16], fR: [-0.8, 0.35, -0.5], pR: undefined, fL: [-0.8, 0.35, 0.5], pL: undefined, gR: 0.2, gL: 0.2 },
  { ...stone[11], t: 1.4, cl: 14, look: [0, -14] },
];
export const GLAD = new Keyed(glad), SAD = new Keyed(sad);

/** The stone is still on its way, and nobody stays in a lunge for that: back up onto both feet, by way of the knee or at once, and then one looks after it. Ends as `EMPTY`. */
const upKnee: Key[] = [{ ...SEEN, t: 0 }, { ...SEEN, t: 0.35, hip: [0.325, 0.795, 0.004], cl: 25, look: [0, -2] }, { ...stone[11], t: 0.8 }, { ...EMPTY, t: 1.2 }];
const upNow: Key[] = [
  { ...stone[9], t: 0 },
  // The back foot catches up in the air first, as after a long stride, then both go back.
  { ...stone[9], t: 0.26, hip: [0.36, 0.845, 0], hl: 6, cl: 9, hy: 14, cy: 12, look: [0, -3], R: [0.6, 1.02, 0.1], L: [0.46, 0.96, -0.3], rf: [0.1, 0.13, -20, 30, 0.07], lf: [...FAR, 0], fR: undefined, pR: undefined },
  { ...EMPTY, t: 0.5, hip: [0.4, 0.895, 0], hl: 2, cl: 4, look: [0, -3], R: [0.5, 0.98, 0.26], L: [0.5, 0.98, -0.26], rf: [0.42, 0.13, -14, 0], lf: [...FAR, 0] },
  { ...EMPTY, t: 0.9, hip: [0.3, 0.905, 0.01], look: [0, -2], R: [0.36, 0.96, 0.28], L: [0.36, 0.96, -0.25], rf: [0.42, 0.13, -14, 0], lf: [0.4, -0.11, 0, 8, 0.05] },
  { ...EMPTY, t: 1.25, hip: [0.12, 0.9, 0.01], look: [0, -2], R: [0.2, 0.95, 0.28], L: [0.22, 0.95, -0.24], rf: [0.2, 0.13, -24, 8, 0.05], lf: [...BL, 0] },
  { ...EMPTY, t: 1.55, look: [0, -2] },
];
/** Looking after it: a hand over the eyes; both on the hips; leaning along with it, as if that helped. The first second is the way there, then it goes to and fro. */
const HIPR: Partial<Key> = { R: [0.0, 1.0, 0.225], eR: [-0.4, 0, 1], fR: [0.75, -0.45, -0.5], pR: [0, 0, -1], gR: 0.15 }, HIPL: Partial<Key> = { L: [0.0, 1.0, -0.225], eL: [-0.4, 0, -1], fL: [0.75, -0.45, 0.5], pL: [0, 0, 1], gL: 0.15 };
const EYES: Partial<Key> = { R: [0.165, 1.6, 0.1], eR: [0.25, -0.3, 1], fR: [0.12, 0.12, -1], pR: [-0.15, -1, -0.1], gR: 0.06 }, GUIDE: Partial<Key> = { R: [0.4, 1.12, 0.2], L: [0.36, 1.06, -0.24], fR: [0.9, 0.1, -0.2], pR: [0, -1, 0], fL: [0.9, 0.1, 0.2], pL: [0, -1, 0], gR: 0.15, gL: 0.15 };
const shade: Key[] = [{ ...EMPTY, t: 0 }, { ...EMPTY, ...EYES, t: 0.55, hip: [0.02, 0.905, 0.025], hs: -2, look: [0, -2] }, { ...EMPTY, ...EYES, t: 1.6, hip: [0.035, 0.908, 0.03], hs: -2, cl: 7, look: [3, 0] }, { ...EMPTY, ...EYES, t: 2.9, hip: [0.02, 0.907, 0.012], cl: 4, look: [-3, 0] }, { ...EMPTY, ...EYES, t: 4.2, hip: [0.035, 0.908, 0.03], hs: -2, cl: 7, look: [2, 0] }];
const akimbo: Key[] = [{ ...EMPTY, t: 0 }, { ...EMPTY, ...HIPR, ...HIPL, t: 0.6, hip: [0.01, 0.905, -0.025], hs: 2, look: [0, -3] }, { ...EMPTY, ...HIPR, ...HIPL, t: 1.7, hip: [0.02, 0.905, -0.03], hs: 2, cs: 3, cl: 7, look: [2, 0] }, { ...EMPTY, ...HIPR, ...HIPL, t: 3, hip: [0.02, 0.905, 0.028], hs: -2, cs: -3, cl: 6, look: [-2, -1] }, { ...EMPTY, ...HIPR, ...HIPL, t: 4.4, hip: [0.02, 0.905, -0.03], hs: 2, cs: 2, cl: 7, look: [1, 0] }];
const along: Key[] = [{ ...EMPTY, t: 0 }, { ...EMPTY, ...GUIDE, t: 0.5, hip: [0.04, 0.875, 0.02], hl: 6, cl: 14, cs: 6, look: [0, -3], rf: [...BR, 6] }, { ...EMPTY, ...GUIDE, t: 1.2, hip: [0.07, 0.885, 0.045], hl: 7, cl: 16, cs: 11, look: [2, -2], rf: [...BR, 10] }, { ...EMPTY, ...GUIDE, t: 2.1, hip: [0.06, 0.885, 0.01], hl: 6, cl: 15, cs: 3, look: [0, -2], rf: [...BR, 8], L: [0.42, 1.12, -0.22] }, { ...EMPTY, ...GUIDE, t: 3.1, hip: [0.07, 0.885, 0.045], hl: 7, cl: 16, cs: 10, look: [2, -1], rf: [...BR, 10] }];
/** Places from which such a look begins again. */
export const AROUND = [1.6, 1.7, 1.2] as const;
/** And on both feet, how one takes it. Good: a fist pulled down, or both arms up. Bad: hands to the head, or the whole thing waved away. Close: the knees give, or the finger and thumb show by how much. */
const pump: Key[] = [{ ...EMPTY, t: 0 }, { ...EMPTY, t: 0.18, hip: [0.03, 0.87, 0.01], hl: 7, cl: 10, look: [0, -2], R: [0.36, 1.5, 0.2], fR: [0.2, 1, 0], gR: 1, gL: 0.5 }, { ...EMPTY, t: 0.36, hip: [0, 0.885, 0.015], hl: 3, cl: 2, cy: -12, look: [5, 3], R: [0.17, 1.08, 0.3], eR: [-1, -0.2, 0.4], fR: [0.75, 0.65, 0], pR: [-0.5, 0.6, -0.6], gR: 1, gL: 0.6 }, { ...EMPTY, t: 0.75, hip: [0, 0.905, 0.012], hl: 2, cl: 2, cy: -9, look: [4, 1], R: [0.19, 1.07, 0.29], eR: [-1, -0.2, 0.4], fR: [0.75, 0.65, 0], pR: [-0.5, 0.6, -0.6], gR: 1, gL: 0.5 }, { ...EMPTY, t: 1.15 }];
const arms: Key[] = [{ ...EMPTY, t: 0 }, { ...EMPTY, t: 0.16, hip: [0.02, 0.86, 0.01], hl: 8, cl: 12, R: [0.24, 0.95, 0.27], L: [0.24, 0.95, -0.25], gR: 0.8, gL: 0.8 }, { ...EMPTY, t: 0.42, hip: [0, 0.945, 0.01], hl: -2, cl: -5, look: [0, 8], R: [0.04, 1.83, 0.33], L: [0.05, 1.8, -0.35], eR: [0.2, -0.4, 1], eL: [0.2, -0.4, -1], rf: [...BR, 20], lf: [...BL, 18], gR: 1, gL: 1 }, { ...EMPTY, t: 0.85, hip: [0, 0.912, 0.01], hl: 0, cl: -3, look: [0, 5], R: [0.02, 1.78, 0.36], L: [0.03, 1.8, -0.34], eR: [0.2, -0.4, 1], eL: [0.2, -0.4, -1], gR: 0.9, gL: 0.9 }, { ...EMPTY, t: 1.4 }];
const head: Key[] = [{ ...EMPTY, t: 0 }, { ...EMPTY, t: 0.4, hip: [-0.01, 0.885, 0.01], hl: 3, cl: -4, look: [0, 16], R: [0.08, 1.63, 0.13], L: [0.08, 1.63, -0.13], eR: [0.35, 0, 1], eL: [0.35, 0, -1], fR: [-0.8, 0.35, -0.5], fL: [-0.8, 0.35, 0.5], gR: 0.2, gL: 0.2 }, { ...EMPTY, t: 0.9, hip: [-0.01, 0.89, 0.01], hl: 3, cl: -1, look: [0, 8], R: [0.09, 1.63, 0.13], L: [0.09, 1.63, -0.13], eR: [0.4, -0.1, 1], eL: [0.4, -0.1, -1], fR: [-0.8, 0.35, -0.5], fL: [-0.8, 0.35, 0.5], gR: 0.2, gL: 0.2 }, { ...EMPTY, t: 1.45, cl: 12, look: [0, -16] }];
const wave: Key[] = [{ ...EMPTY, t: 0 }, { ...EMPTY, t: 0.28, hip: [0.01, 0.905, 0.01], cy: 10, cl: 4, look: [0, 2], R: [0.36, 1.32, -0.02], fR: [0.5, 0.75, -0.3], pR: [0.6, -0.5, 0], gR: 0.15 }, { ...EMPTY, t: 0.5, hip: [0, 0.9, 0.02], cy: -14, cl: 9, cs: 4, look: [-20, -12], R: [0.34, 0.98, 0.42], fR: [0.8, -0.5, 0.4], pR: [0.1, -1, 0], gR: 0.1 }, { ...EMPTY, t: 0.8, cy: -10, cl: 10, look: [-26, -22], R: [0.16, 0.92, 0.33] }, { ...EMPTY, t: 1.25, cl: 8, look: [-8, -12] }];
const knees: Key[] = [{ ...EMPTY, t: 0 }, { ...EMPTY, t: 0.24, hip: [-0.03, 0.8, 0.01], hl: 15, cl: 24, look: [0, 0], R: [0.3, 1.18, 0.14], L: [0.3, 1.18, -0.14], eR: [-0.4, -0.6, 0.8], eL: [-0.4, -0.6, -0.8], gR: 1, gL: 1, rf: [...BR, 8] }, { ...EMPTY, t: 0.5, hip: [-0.02, 0.79, 0.01], hl: 13, cl: 16, look: [0, 14], R: [0.26, 1.2, 0.17], L: [0.26, 1.2, -0.17], eR: [-0.4, -0.6, 0.8], eL: [-0.4, -0.6, -0.8], gR: 1, gL: 1, rf: [...BR, 8] }, { ...EMPTY, t: 0.95, hip: [0, 0.89, 0.01], cl: 9, look: [0, -10] }, { ...EMPTY, t: 1.3 }];
const inch: Key[] = [{ ...EMPTY, t: 0 }, { ...EMPTY, t: 0.42, hip: [0.01, 0.905, 0.02], cl: 5, cy: 4, look: [0, -8], R: [0.36, 1.4, 0.1], fR: [0.25, 0.95, -0.2], pR: [-0.2, 0, -1], gR: 0.62 }, { ...EMPTY, t: 1.0, hip: [0.01, 0.905, 0.024], cl: 6, cy: 4, look: [-4, -6], R: [0.35, 1.42, 0.1], fR: [0.25, 0.95, -0.2], pR: [-0.2, 0, -1], gR: 0.66 }, { ...EMPTY, t: 1.45, look: [6, -8] }];
const LISTS = { up: [upKnee, upNow], watch: [shade, akimbo, along], good: [pump, arms], bad: [head, wave], close: [knees, inch] } as const;
type Ends = { [K in keyof typeof LISTS]: Keyed[] };

export interface Skips extends Ends { stone: Keyed; pick: Keyed; away: Keyed; glad: Keyed; sad: Keyed }
const ends = (fit: (k: Key[]) => Keyed): Ends => Object.fromEntries(Object.entries(LISTS).map(([n, l]) => [n, l.map((k) => fit([...k]))])) as Ends;
export const LEVEL: Skips = { stone: STONE, pick: PICK, away: AWAY, glad: GLAD, sad: SAD, ...ends((k) => new Keyed(k)) };
/** The same on a bank: every foot on the ground where it stands, the hips lower by half of that. `h` is the height of the ground at a point in the frame of the figure, metres. */
export function onBank(h: (x: number, z: number) => number): Skips {
  const foot = (f: number[]) => [f[0], f[1], f[2] ?? 0, f[3] ?? 0, (f[4] ?? 0) + Math.max(-0.16, Math.min(0.16, h(f[0], f[1])))];
  const fit = (K: Key[]) => new Keyed(K.map((k): Key => { const rf = foot(k.rf), lf = foot(k.lf); return { ...k, rf, lf, hip: [k.hip[0], k.hip[1] + (rf[4] + lf[4] - (k.rf[4] ?? 0) - (k.lf[4] ?? 0)) / 2, k.hip[2]] }; }));
  return { stone: fit(stone), pick: fit(taken), away: fit(tossed), glad: fit(glad), sad: fit(sad), ...ends(fit) };
}
