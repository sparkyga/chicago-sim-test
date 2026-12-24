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
