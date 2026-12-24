import type { Motion } from '../../anim/clips';
import { clip } from '../../anim/clips';
import { type Key, move, type Move } from '../../anim/moves';

/** Slapstick, key by key. Everything is in the frame of the figure: x ahead, which is toward the camera for somebody who faces it. All falls begin and end at the mark,
 *  with the feet at x = 0, so that whoever is hit is back in the picture for the next one. The order in all of them is the same: a very short surprise, a long way down,
 *  a stop in which nothing at all happens, and then a dignified way up. */
const kept = new Map<string, Move>(), once = (n: string, make: () => Move) => { let m = kept.get(n); if (!m) kept.set(n, (m = make())); return m; };
const D = Math.PI / 180, S = (a: number) => Math.sin(a * D), C = (a: number) => Math.cos(a * D);

const FEET = { rf: [0.1, 0.11, -12], lf: [0.1, -0.11, 12] } as const, HANG: Pick<Key, 'R' | 'L'> = { R: [0.04, 0.885, 0.25], L: [0.04, 0.885, -0.25] };
export const REST_KEY: Omit<Key, 't'> = { hip: [0, 0.92, 0], hl: 1, cl: 2, ...FEET, ...HANG };

/** Down under something, both hands on the hat. t runs from 0, standing, to 1, all the way down. */
export const duck = () => once('duck', () => move([
  { t: 0, ...REST_KEY },
  { t: 0.45, hip: [-0.1, 0.62, 0], hl: 34, cl: 40, look: [0, -4], R: [0.27, 1.2, 0.21], L: [0.27, 1.2, -0.21], eR: [0.5, -0.5, 1], eL: [0.5, -0.5, -1], fR: [0, 0.8, -0.6], fL: [0, 0.8, 0.6], gR: 0.1, gL: 0.1, rf: [0.1, 0.13, -20, 6], lf: [0.1, -0.13, 20, 6] },
  { t: 1, hip: [-0.13, 0.3, 0], hl: 38, cl: 42, look: [0, 10], R: [0.25, 0.88, 0.2], L: [0.25, 0.88, -0.2], eR: [0.6, -0.6, 1], eL: [0.6, -0.6, -1], fR: [-0.1, 0.8, -0.6], fL: [-0.1, 0.8, 0.6], gR: 0.1, gL: 0.1, rf: [0.1, 0.15, -26, 28], lf: [0.1, -0.15, 26, 28] },
]));

/** Over something: knees to the chin. 0.72 s, in the air from 0.1 to 0.62. */
export const hop = () => once('hop', () => move([
  { t: 0, hip: [0, 0.86, 0], hl: 10, cl: 14, R: [-0.12, 0.84, 0.3], L: [-0.12, 0.84, -0.3], ...FEET },
  { t: 0.08, hip: [-0.02, 0.78, 0], hl: 20, cl: 26, look: [0, -6], R: [-0.26, 0.86, 0.34], L: [-0.26, 0.86, -0.34] },
  { t: 0.2, hip: [0.02, 1.16, 0], hl: 6, cl: 8, look: [0, 4], R: [0.24, 1.72, 0.42], L: [0.24, 1.72, -0.42], rf: [0.06, 0.12, -14, 20, 0.3], lf: [0.06, -0.12, 14, 20, 0.3], gR: 0, gL: 0 },
  { t: 0.36, hip: [0, 1.3, 0], hl: 14, cl: 26, look: [0, -10], R: [0.36, 1.72, 0.6], L: [0.36, 1.72, -0.6], rf: [0.24, 0.2, -24, -14, 0.8], lf: [0.24, -0.2, 24, -14, 0.8], gR: 0, gL: 0 },
  { t: 0.52, hip: [0, 1.14, 0], hl: 8, cl: 12, look: [0, -8], R: [0.2, 1.4, 0.56], L: [0.2, 1.4, -0.56], rf: [0.12, 0.13, -14, 14, 0.24], lf: [0.12, -0.13, 14, 14, 0.24] },
  { t: 0.62, hip: [-0.03, 0.8, 0], hl: 22, cl: 28, look: [0, -4], R: [0.3, 0.96, 0.42], L: [0.3, 0.96, -0.42], rf: [0.1, 0.12, -14], lf: [0.1, -0.12, 14] },
  { t: 0.9, ...REST_KEY },
]));

/** Hit in the face by something that comes from the front. The head goes first, then everything whirls about one leg (whoever plays it turns the figure: `whirl`), and
 *  the knees take a while to agree with each other. 1.7 s. */
export const spin = () => once('spin', () => move([
  { t: 0, hip: [0, 0.92, 0], hl: 0, cl: 2, ...HANG, rf: [0.02, 0.02, -6], lf: [0.02, -0.14, 6] },
  { t: 0.07, hip: [-0.03, 0.9, 0], hl: -6, cl: -24, look: [-34, 44, 10], R: [0.3, 1.1, 0.4], L: [0.36, 1.2, -0.36], rf: [0.02, 0.02, -6], lf: [0.1, -0.16, 6, -10, 0.08], snap: true },
  { t: 0.24, hip: [0, 0.94, 0.02], hl: -4, cl: -10, cs: 12, look: [-30, 16, -8], R: [0.05, 1.42, 0.66], L: [0.08, 1.5, -0.62], gR: 0, gL: 0, rf: [0.02, 0.02, -6, 30], lf: [0.3, -0.42, 20, 0, 0.5] },
  { t: 0.62, hip: [0, 0.94, 0.02], hl: 0, cl: -4, cs: 8, look: [-20, 6, -6], R: [0.1, 1.36, 0.66], L: [0.1, 1.42, -0.62], gR: 0, gL: 0, rf: [0.02, 0.02, -6, 30], lf: [-0.1, -0.5, 20, 20, 0.42] },
  { t: 0.88, hip: [0.02, 0.76, -0.06], hl: 12, cl: 16, cs: -12, look: [14, -10, -16], R: [0.3, 1.0, 0.6], L: [0.2, 0.86, -0.56], rf: [0.05, 0.2, -26], lf: [0.08, -0.26, 26] },
  { t: 1.08, hip: [0, 0.8, 0.1], hl: 4, cl: -4, cs: 14, look: [-16, 14, 18], R: [0.06, 0.92, 0.5], L: [0.26, 1.02, -0.5] },
  { t: 1.28, hip: [0.02, 0.8, -0.07], hl: 12, cl: 14, cs: -8, look: [10, -12, -14], R: [0.24, 0.94, 0.42], L: [0.1, 0.86, -0.4] },
  { t: 1.5, hip: [0, 0.89, 0.02], hl: 3, cl: 2, cs: 3, look: [0, 4, 4], R: [0.08, 0.88, 0.3], L: [0.08, 0.88, -0.3] },
  { t: 1.75, hip: [0, 0.92, 0], hl: 1, cl: 2, ...HANG, rf: [0.05, 0.2, -26], lf: [0.08, -0.26, 26] },
]));
/** How far round he is, 0 to 1, for `spin`. */
export const whirl = (t: number) => { const u = Math.min(1, Math.max(0, (t - 0.05) / 0.82)); return 1 - (1 - u) ** 1.8; };

/** Height of the hips of somebody who lies flat. */
const LIE = 0.165, s0 = S;
/** Stiff as a board about the toes or the heels: hips, trunk and head at angle a, positive is forward. */
const board = (a: number, up = 0, more: Partial<Key> = {}): Omit<Key, 't'> => {
  const f = a >= 0 ? 1 : -1, x = 0.1 * Math.abs(s0(a)), l = 0.92, s = S(a), c = C(a), at = (h: number, out: number, z: number): [number, number, number] => [x * f + h * s + out * c, Math.max(0.07, h * c - out * s) + up, z];
  return { hip: [x * f + l * s, Math.max(LIE, l * c) + up, 0], hl: a, cl: a, look: [0, -a], R: at(0.9, 0.03, 0.24), L: at(0.9, 0.03, -0.24), rf: [f > 0 ? 0.1 : 0.1 + 0.06 * s, 0.1, -10, f > 0 ? Math.min(82, a) : a, up + (f > 0 ? 0 : 0.03 * -s)], lf: [f > 0 ? 0.1 : 0.1 + 0.06 * s, -0.1, 10, f > 0 ? Math.min(82, a) : a, up + (f > 0 ? 0 : 0.03 * -s)], ...more };
};

/** Hit on the back of the head: flat on the face, like a door. The heels come up once and drop. Then the hands find the ground, the behind goes up first, and the
 *  rest follows it. 3.3 s. */
export const plant = () => once('plant', () => move([
  { t: 0, ...REST_KEY },
  { t: 0.07, ...board(6), cl: 20, look: [0, -44], R: [-0.16, 0.92, 0.32], L: [-0.16, 0.92, -0.32], snap: true },
  { t: 0.24, ...board(24), look: [0, -14] },
  { t: 0.42, ...board(56), look: [0, -40] },
  { t: 0.54, ...board(88), hip: [1.0, LIE, 0], look: [0, -78], R: [0.96, 0.08, 0.34], L: [0.96, 0.08, -0.34], snap: true },
  { t: 0.66, ...board(88), hip: [1.0, 0.21, 0], hl: 94, cl: 84, look: [0, -70], R: [0.96, 0.12, 0.36], L: [0.96, 0.12, -0.36], rf: [0.34, 0.12, -10, 60, 0.42], lf: [0.32, -0.12, 10, 60, 0.36] },
  { t: 0.84, ...board(88), hip: [1.0, LIE, 0], look: [0, -80], R: [0.96, 0.08, 0.36], L: [0.96, 0.08, -0.36] },
  { t: 1.35, ...board(88), hip: [1.0, LIE, 0], look: [0, -80], R: [0.96, 0.08, 0.36], L: [0.96, 0.08, -0.36], stop: true },
  // The head comes up first and looks at the camera.
  { t: 1.62, ...board(86), hip: [0.98, LIE + 0.01, 0], cl: 66, look: [0, 4], R: [1.24, 0.08, 0.36], L: [1.24, 0.08, -0.36], pR: [0, -1, 0], pL: [0, -1, 0], eR: [-0.6, 0.8, 0.5], eL: [-0.6, 0.8, -0.5] },
  { t: 1.85, ...board(86), hip: [0.98, LIE + 0.01, 0], cl: 64, look: [0, 4], R: [1.24, 0.08, 0.36], L: [1.24, 0.08, -0.36], pR: [0, -1, 0], pL: [0, -1, 0], eR: [-0.6, 0.8, 0.5], eL: [-0.6, 0.8, -0.5] },
  { t: 2.2, hip: [0.46, 0.68, 0], hl: 108, cl: 128, look: [0, -96], R: [0.86, 0.07, 0.24], L: [0.86, 0.07, -0.24], pR: [0, -1, 0], pL: [0, -1, 0], rf: [0.1, 0.1, -10, 50], lf: [0.1, -0.1, 10, 50] },
  { t: 2.5, hip: [0.04, 0.9, 0], hl: 96, cl: 140, look: [0, -120], R: [0.42, 0.14, 0.2], L: [0.42, 0.14, -0.2], rf: [0.1, 0.1, -10], lf: [0.1, -0.1, 10] },
  { t: 2.78, hip: [-0.06, 0.92, 0], hl: 44, cl: 66, look: [0, -44], R: [0.44, 0.74, 0.18], L: [0.3, 0.66, -0.2], gR: 0.8 },
  { t: 3.06, hip: [0, 0.92, 0], hl: 2, cl: 0, look: [0, 0], R: [0.24, 1.6, 0.17], L: [0.06, 0.88, -0.26], eR: [0.2, -0.3, 1], gR: 0.7 },
  { t: 3.3, hip: [0, 0.92, 0], hl: 0, cl: 1, look: [0, -5], R: [0.2, 1.62, 0.17], L: [0.05, 0.885, -0.25], eR: [0.2, -0.3, 1], gR: 0.7 },
  { t: 3.62, ...REST_KEY },
]));

/** The feet go, from behind: for a moment he lies in the air. Lands on the back with both legs up, and they come down one after the other. Sits up like a lid. 3.5 s. */
export const swept = () => once('swept', () => move([
  { t: 0, ...REST_KEY },
  { t: 0.08, hip: [0.04, 0.92, 0], hl: -12, cl: 4, look: [0, -14], R: [0.1, 1.0, 0.36], L: [0.1, 1.0, -0.36], rf: [0.36, 0.11, -6, -10, 0.12], lf: [0.36, -0.11, 6, -10, 0.12], snap: true },
  { t: 0.22, hip: [0.02, 0.98, 0], hl: -52, cl: -26, look: [0, 4], R: [-0.02, 1.46, 0.6], L: [-0.02, 1.46, -0.6], gR: 0, gL: 0, rf: [0.78, 0.14, -8, -50, 0.86], lf: [0.72, -0.14, 8, -50, 0.74] },
  { t: 0.38, hip: [-0.06, 0.74, 0], hl: -84, cl: -74, look: [0, 40], R: [-0.4, 1.2, 0.62], L: [-0.4, 1.2, -0.62], gR: 0, gL: 0, rf: [0.7, 0.16, -8, -80, 1.16], lf: [0.74, -0.16, 8, -80, 1.02] },
  { t: 0.52, hip: [-0.1, LIE, 0], hl: -96, cl: -86, look: [0, 70], R: [-0.36, 0.08, 0.66], L: [-0.36, 0.08, -0.66], pR: [0, -1, 0], pL: [0, -1, 0], gR: 0, gL: 0, rf: [0.24, 0.16, -8, -90, 0.86], lf: [0.3, -0.16, 8, -90, 0.82], snap: true },
  { t: 0.64, hip: [-0.1, 0.23, 0], hl: -104, cl: -84, look: [0, 66], R: [-0.34, 0.12, 0.66], L: [-0.34, 0.12, -0.66], pR: [0, -1, 0], pL: [0, -1, 0], gR: 0, gL: 0, rf: [0.1, 0.2, -8, -90, 0.98], lf: [0.14, -0.2, 8, -90, 0.94] },
  { t: 0.95, hip: [-0.1, LIE, 0], hl: -92, cl: -86, look: [0, 78], R: [-0.36, 0.07, 0.62], L: [-0.36, 0.07, -0.62], pR: [0, -1, 0], pL: [0, -1, 0], rf: [0.14, 0.16, -8, -86, 0.86], lf: [0.2, -0.16, 8, -86, 0.84] },
  { t: 1.12, hip: [-0.1, LIE, 0], hl: -88, cl: -86, look: [0, 78], rf: [0.76, 0.14, -14, -74, 0.05], lf: [0.2, -0.16, 8, -86, 0.84] },
  { t: 1.36, hip: [-0.1, LIE, 0], hl: -88, cl: -86, look: [0, 78], rf: [0.76, 0.14, -14, -74, 0.05], lf: [0.2, -0.16, 8, -86, 0.8] },
  { t: 1.52, hip: [-0.1, LIE, 0], hl: -88, cl: -86, look: [0, 78], rf: [0.76, 0.14, -14, -74, 0.05], lf: [0.76, -0.14, 14, -74, 0.05] },
  { t: 1.95, hip: [-0.1, LIE, 0], hl: -88, cl: -86, look: [0, 78], R: [-0.36, 0.07, 0.62], L: [-0.36, 0.07, -0.62], pR: [0, -1, 0], pL: [0, -1, 0], stop: true },
  // Up like a lid.
  { t: 2.25, hip: [-0.1, LIE, 0], hl: -6, cl: 0, look: [0, 0], R: [0.26, 0.24, 0.16], L: [0.26, 0.24, -0.16], pR: [0, -1, 0], pL: [0, -1, 0] },
  { t: 2.45, hip: [-0.1, LIE, 0], hl: 0, cl: 6, look: [0, -26], R: [0.26, 0.24, 0.16], L: [0.26, 0.24, -0.16], pR: [0, -1, 0], pL: [0, -1, 0], rf: [0.76, 0.14, -14, -60, 0.05], lf: [0.76, -0.14, 14, -60, 0.05] },
  { t: 2.7, hip: [-0.1, LIE, 0], hl: 22, cl: 46, look: [0, -30], R: [0.56, 0.4, -0.02], L: [0.2, 0.24, -0.2], gR: 0.8, rf: [0.7, 0.14, -14, -54, 0.05], lf: [0.62, -0.14, 14, -50, 0.12] },
  { t: 3.0, hip: [-0.08, LIE, 0], hl: 0, cl: 4, look: [0, -4], R: [0.12, 0.86, 0.17], L: [0.1, 0.2, -0.24], eR: [0.3, -0.3, 1], gR: 0.7, rf: [0.5, 0.15, -14, -20], lf: [0.4, -0.15, 14] },
  { t: 3.22, hip: [-0.02, 0.24, 0], hl: 24, cl: 44, look: [0, -10], R: [0.36, 0.5, 0.2], L: [-0.18, 0.14, -0.28], rf: [0.24, 0.16, -14], lf: [0.2, -0.16, 14, 6] },
  { t: 3.46, hip: [0.06, 0.58, 0], hl: 34, cl: 52, look: [0, -12], R: [0.34, 0.52, 0.24], L: [0.3, 0.52, -0.24], rf: [0.18, 0.13, -14], lf: [0.16, -0.13, 14] },
  { t: 3.72, hip: [0.04, 0.9, 0], hl: 6, cl: 8, look: [0, 0], R: [0.1, 0.9, 0.27], L: [0.1, 0.9, -0.27], rf: [0.14, 0.12, -12], lf: [0.14, -0.12, 12] },
  { t: 3.95, ...REST_KEY },
]));

/** Hit in the face once too often: nothing happens for a moment, then he goes over backwards like a tree and stays there. 1.6 s, and the last picture holds. */
export const timber = () => once('timber', () => move([
  { t: 0, ...REST_KEY },
  { t: 0.06, ...REST_KEY, hip: [-0.02, 0.92, 0], cl: -8, look: [0, 34], snap: true },
  { t: 0.2, ...REST_KEY, cl: 0, look: [0, 0] },
  { t: 0.62, ...REST_KEY, stop: true },
  { t: 0.86, ...board(-10) },
  { t: 1.1, ...board(-34) },
  { t: 1.32, ...board(-88), hip: [-1.0, LIE, 0], look: [0, 80], snap: true },
  { t: 1.46, ...board(-88), hip: [-1.0, 0.23, 0], hl: -96, look: [0, 66], R: [-0.9, 0.2, 0.34], L: [-0.9, 0.2, -0.34], rf: [0.06, 0.12, -10, -80, 0.3], lf: [0.06, -0.12, 10, -80, 0.26] },
  { t: 1.64, ...board(-88), hip: [-1.0, LIE, 0], look: [0, 80], R: [-0.9, 0.07, 0.36], L: [-0.9, 0.07, -0.36], rf: [0.04, 0.12, -24, -76, 0.04], lf: [0.04, -0.12, 24, -76, 0.04], stop: true },
]));
/** Arms up, legs apart: what one does under a falling house, and what is left of one in it. Then down again, with dignity. 2 s. */
export const star = () => once('star', () => move([
  { t: 0, ...REST_KEY },
  { t: 0.16, hip: [0, 0.8, 0], hl: 8, cl: 10, look: [0, 30], R: [0.2, 1.2, 0.4], L: [0.2, 1.2, -0.4], rf: [0.06, 0.26, -30], lf: [0.06, -0.26, 30] },
  { t: 0.34, hip: [0, 0.82, 0], hl: 0, cl: -4, look: [0, 16], R: [0.06, 1.82, 0.5], L: [0.06, 1.82, -0.5], gR: 0, gL: 0, pR: [1, 0, 0], pL: [1, 0, 0], rf: [0.04, 0.4, -40], lf: [0.04, -0.4, 40], snap: true },
  { t: 1.3, hip: [0, 0.84, 0], hl: 0, cl: -4, look: [0, 4], R: [0.06, 1.82, 0.5], L: [0.06, 1.82, -0.5], gR: 0, gL: 0, pR: [1, 0, 0], pL: [1, 0, 0], stop: true },
  { t: 1.62, hip: [0, 0.86, 0], hl: 0, cl: 0, R: [0.16, 1.1, 0.42], L: [0.16, 1.1, -0.42], rf: [0.04, 0.4, -40], lf: [0.04, -0.4, 40] },
  { t: 1.85, hip: [0, 0.9, -0.03], hl: 1, cl: 2, ...HANG, rf: [0.1, 0.11, -12, 12, 0.03] },
  { t: 2.1, ...REST_KEY },
]));

/** Something small and heavy on the hat. The knees go together, the eyes do too. Whoever plays it lets him fall afterwards. 1.5 s. */
export const bonk = () => once('bonk', () => move([
  { t: 0, ...REST_KEY },
  { t: 0.07, hip: [0, 0.76, 0], hl: 6, cl: 10, look: [0, -26], R: [0.02, 0.8, 0.34], L: [0.02, 0.8, -0.34], gR: 0, gL: 0, rf: [0.08, 0.13, 14], lf: [0.08, -0.13, -14], snap: true },
  { t: 0.3, hip: [0, 0.88, 0.02], hl: 0, cl: 0, look: [0, 6, 6], R: [0.06, 0.94, 0.36], L: [0.06, 0.94, -0.36] },
  { t: 0.6, hip: [0, 0.84, 0.09], hl: 0, cl: -3, cs: 9, look: [6, 4, 16], R: [0.1, 0.98, 0.46], L: [0.04, 0.9, -0.32] },
  { t: 0.95, hip: [0, 0.83, -0.09], hl: 0, cl: 2, cs: -10, look: [-6, 2, -16], R: [0.04, 0.88, 0.32], L: [0.1, 0.98, -0.46] },
  { t: 1.25, hip: [0, 0.87, 0.04], hl: 0, cl: 0, cs: 4, look: [2, 6, 8], R: [0.06, 0.9, 0.36], L: [0.06, 0.9, -0.3] },
  { t: 1.5, ...REST_KEY },
]));

/** Lunch on a crate, 0.44 m high: up for a bite, down, chewing. Loops in 3.2 s, and at 0.75 the bread is in the mouth. */
export const lunch = () => once('lunch', () => {
  const sit: Omit<Key, 't'> = { hip: [-0.06, 0.55, 0], hl: 4, cl: 14, rf: [0.42, 0.17, -14], lf: [0.34, -0.17, 14], L: [0.24, 0.66, -0.2], pL: [0, -1, 0], R: [0.36, 0.86, 0.08], pR: [-0.5, 0.2, -1], gR: 0.6 };
  return move([
    { t: 0, ...sit, look: [0, -10] },
    { t: 0.55, ...sit, cl: 17, look: [0, -4], R: [0.29, 1.12, 0.04], eR: [0, -1, 0.7] },
    { t: 0.75, ...sit, cl: 20, look: [0, -8], R: [0.26, 1.13, 0.03], eR: [0, -1, 0.7] },
    { t: 1.05, ...sit, cl: 12, look: [0, 2], R: [0.36, 0.98, 0.08] },
    { t: 1.5, ...sit, cl: 12, look: [4, 0] }, { t: 1.9, ...sit, cl: 14, look: [2, -5] }, { t: 2.3, ...sit, cl: 12, look: [-3, 0] }, { t: 2.7, ...sit, cl: 14, look: [-2, -5] }, { t: 3.2, ...sit, look: [0, -10] },
  ], { loop: true });
});

/** The law looks at somebody on the ground, from close by. 2.4 s: down at 0.5, up again from 1.7. */
export const inspect = () => once('inspect', () => move([
  { t: 0, ...REST_KEY },
  { t: 0.5, hip: [-0.2, 0.9, 0], hl: 52, cl: 74, look: [0, -52], R: [0.12, 0.62, 0.22], L: [0.12, 0.62, -0.22], pR: [0, -1, 0], pL: [0, -1, 0], eR: [-0.6, 0.2, 1], eL: [-0.6, 0.2, -1] },
  { t: 1.7, hip: [-0.2, 0.9, 0], hl: 54, cl: 77, look: [8, -50], R: [0.12, 0.62, 0.22], L: [0.12, 0.62, -0.22], pR: [0, -1, 0], pL: [0, -1, 0], eR: [-0.6, 0.2, 1], eL: [-0.6, 0.2, -1] },
  { t: 2.4, ...REST_KEY },
]));
/** Two fingers to the brim. 1.5 s. */
export const salute = () => once('salute', () => move([
  { t: 0, ...REST_KEY },
  { t: 0.26, ...REST_KEY, cl: -3, look: [0, 3], R: [0.15, 1.58, 0.2], eR: [0.1, -0.35, 1], fR: [0.2, 0.75, -0.6], gR: 0 },
  { t: 0.9, ...REST_KEY, cl: -3, look: [0, 3], R: [0.15, 1.58, 0.2], eR: [0.1, -0.35, 1], fR: [0.2, 0.75, -0.6], gR: 0 },
  { t: 1.1, ...REST_KEY, R: [0.32, 1.3, 0.3], gR: 0 }, { t: 1.5, ...REST_KEY },
]));
/** What somebody turns into while a lion looks at them: one leg in the air, a palm tree, or a statue that points at something else. Each goes there in 0.16 s and stays. */
export const statue = (n: number) => once(`statue${n % 3}`, () => move(n % 3 === 0 ? [
  { t: 0, ...REST_KEY },
  { t: 0.16, hip: [0.02, 0.91, 0.03], hl: 6, cl: 8, cs: 4, look: [0, 6], R: [0.34, 1.42, 0.42], L: [0.3, 1.34, -0.5], pR: [0.6, -0.8, 0], pL: [0.6, -0.8, 0], gR: 0.45, gL: 0.45, eR: [-0.3, -0.6, 1], eL: [-0.3, -0.6, -1], rf: [0.06, 0.06, -8, 26], lf: [0.4, -0.12, 0, 10, 0.5], stop: true },
  { t: 3, hip: [0.02, 0.91, 0.03], hl: 6, cl: 8, cs: 5, look: [0, 6], R: [0.34, 1.41, 0.42], L: [0.3, 1.35, -0.5], pR: [0.6, -0.8, 0], pL: [0.6, -0.8, 0], gR: 0.45, gL: 0.45, eR: [-0.3, -0.6, 1], eL: [-0.3, -0.6, -1], rf: [0.06, 0.06, -8, 26], lf: [0.4, -0.12, 0, 10, 0.5], stop: true },
] : n % 3 === 1 ? [
  { t: 0, ...REST_KEY },
  { t: 0.16, hip: [0, 0.92, 0], hl: 0, cl: -2, look: [0, 2], R: [0.04, 1.86, 0.44], L: [0.04, 1.86, -0.44], fR: [0, -0.6, 1], fL: [0, -0.6, -1], gR: 0, gL: 0, eR: [0, 0.3, 1], eL: [0, 0.3, -1], rf: [0.08, 0.055, 0], lf: [0.08, -0.055, 0], stop: true },
  { t: 3, hip: [0, 0.92, 0], hl: 0, cl: -2, look: [0, 2], R: [0.04, 1.86, 0.44], L: [0.04, 1.86, -0.44], fR: [0, -0.6, 1], fL: [0, -0.6, -1], gR: 0, gL: 0, eR: [0, 0.3, 1], eL: [0, 0.3, -1], rf: [0.08, 0.055, 0], lf: [0.08, -0.055, 0], stop: true },
] : [
  { t: 0, ...REST_KEY },
  { t: 0.16, hip: [-0.02, 0.88, 0], hl: 2, cl: 2, cy: -30, look: [-70, 10], L: [0.1, 0.96, -0.2], R: [0.3, 1.5, 0.44], pL: [0, 0, 1], eL: [-0.6, 0, -1], fR: [0.5, 0.2, 0.9], gL: 0.6, gR: 0.4, rf: [0.24, 0.12, -30], lf: [-0.1, -0.13, 40], stop: true },
  { t: 3, hip: [-0.02, 0.88, 0], hl: 2, cl: 2, cy: -30, look: [-72, 10], L: [0.1, 0.96, -0.2], R: [0.3, 1.5, 0.44], pL: [0, 0, 1], eL: [-0.6, 0, -1], fR: [0.5, 0.2, 0.9], gL: 0.6, gR: 0.4, rf: [0.24, 0.12, -30], lf: [-0.1, -0.13, 40], stop: true },
]));
/** Straight up, and the legs are already running. 0.75 s, in the air from 0.08 to 0.68. */
export const fright = () => once('fright', () => move([
  { t: 0, ...REST_KEY },
  { t: 0.08, hip: [-0.06, 0.84, 0], hl: -6, cl: -10, look: [0, 8], R: [0.3, 1.3, 0.36], L: [0.3, 1.3, -0.36], gR: 0, gL: 0, snap: true },
  { t: 0.24, hip: [-0.06, 1.3, 0], hl: -4, cl: -12, look: [0, 4], R: [0.1, 2.1, 0.44], L: [0.1, 2.1, -0.44], gR: 0, gL: 0, rf: [0.42, 0.12, -10, -10, 0.7], lf: [-0.4, -0.12, 10, 40, 0.5] },
  { t: 0.36, hip: [-0.06, 1.38, 0], hl: -4, cl: -10, look: [0, 4], R: [0.16, 2.2, 0.4], L: [0.02, 2.14, -0.48], gR: 0, gL: 0, rf: [-0.36, 0.12, -10, 40, 0.6], lf: [0.42, -0.12, 10, -10, 0.8] },
  { t: 0.48, hip: [-0.06, 1.3, 0], hl: 0, cl: -6, look: [0, 4], R: [0.02, 2.1, 0.48], L: [0.16, 2.12, -0.4], gR: 0, gL: 0, rf: [0.42, 0.12, -10, -10, 0.66], lf: [-0.4, -0.12, 10, 40, 0.46] },
  { t: 0.64, hip: [-0.04, 0.94, 0], hl: 8, cl: 10, R: [0.24, 1.5, 0.4], L: [0.24, 1.5, -0.4], rf: [0.2, 0.12, -10, 0, 0.02], lf: [-0.2, -0.12, 10, 30, 0.02] },
  { t: 0.75, hip: [0, 0.8, 0], hl: 16, cl: 20, R: [0.3, 1.1, 0.34], L: [0.3, 1.1, -0.34], rf: [0.2, 0.12, -10], lf: [-0.2, -0.12, 10, 30] },
]));
/** Knees that knock. Loops in 0.32 s. */
export const tremble = () => once('tremble', () => { const k = (w: number, d: number): Omit<Key, 't'> => ({ hip: [-0.08, 0.83, 0.004 * w], hl: -4, cl: -8, look: [0, -8, w], R: [0.2, 1.3, 0.16 + 0.012 * w], L: [0.2, 1.32, -0.16 + 0.012 * w], pR: [0, 0, -1], pL: [0, 0, 1], gR: 0.5, gL: 0.5, rf: [0.1, 0.19, 24 + d], lf: [0.1, -0.19, -24 - d], turn: { thighR: [0, 0, -9 * w], thighL: [0, 0, -9 * w] } }); return move([{ t: 0, ...k(1, 0) }, { t: 0.08, ...k(-1, 0) }, { t: 0.16, ...k(1, 0) }, { t: 0.24, ...k(-1, 0) }, { t: 0.32, ...k(1, 0) }], { loop: true }); });
/** Nose to nose: as far back as one gets without moving one's feet, and the eyes go to the camera for help. Holds. */
export const recoil = () => once('recoil', () => move([
  { t: 0, hip: [-0.08, 0.84, 0], hl: -4, cl: -8, look: [0, -8], R: [0.2, 1.3, 0.16], L: [0.2, 1.32, -0.16], rf: [0.1, 0.19, 24], lf: [0.1, -0.19, -24] },
  { t: 0.45, hip: [0.02, 0.84, 0], hl: -16, cl: -34, look: [0, 6], R: [-0.16, 1.0, 0.4], L: [-0.16, 1.0, -0.4], gR: 0, gL: 0 },
  { t: 1.0, hip: [0.02, 0.84, 0], hl: -16, cl: -35, look: [0, 6], R: [-0.16, 1.0, 0.4], L: [-0.16, 1.0, -0.4], gR: 0, gL: 0 },
  { t: 1.4, hip: [0.02, 0.84, 0], hl: -16, cl: -35, look: [-62, 0], R: [-0.16, 1.0, 0.4], L: [-0.16, 1.0, -0.4], gR: 0, gL: 0 },
  { t: 3, hip: [0.02, 0.84, 0], hl: -17, cl: -36, look: [-64, 0], R: [-0.16, 1.0, 0.4], L: [-0.16, 1.0, -0.4], gR: 0, gL: 0, stop: true },
]));
/** A foot that somebody has put their chin on. Two pulls, a look at it, and then one gets comfortable. The right foot stays where it is. 4.4 s. */
export const tug = () => once('tug', () => { const F = { rf: [0.42, 0.1, -4], lf: [-0.1, -0.14, 20] } as const; return move([
  { t: 0, hip: [-0.02, 0.9, 0], hl: 0, cl: 0, look: [0, -30], ...HANG, ...F },
  { t: 0.35, hip: [-0.1, 0.84, 0], hl: 14, cl: 26, look: [0, -36], R: [0.34, 0.56, 0.18], L: [0.36, 0.56, 0.02], pR: [0, 0, -1], pL: [0, 0, 1], gR: 0.8, gL: 0.8, ...F },
  { t: 0.6, hip: [-0.26, 0.8, -0.02], hl: -8, cl: -4, look: [0, 10], R: [0.24, 0.62, 0.18], L: [0.26, 0.62, 0.02], gR: 0.9, gL: 0.9, ...F },
  { t: 0.95, hip: [-0.1, 0.84, 0], hl: 14, cl: 24, look: [0, -34], R: [0.34, 0.56, 0.18], L: [0.36, 0.56, 0.02], gR: 0.9, gL: 0.9, ...F },
  { t: 1.2, hip: [-0.3, 0.78, -0.02], hl: -14, cl: -10, look: [0, 16], R: [0.24, 0.62, 0.18], L: [0.26, 0.62, 0.02], gR: 0.9, gL: 0.9, ...F },
  { t: 1.6, hip: [-0.06, 0.9, 0], hl: 0, cl: 2, look: [0, -26], R: [0.05, 0.9, 0.27], L: [0.05, 0.9, -0.27], ...F },
  { t: 2.2, hip: [-0.05, 0.9, 0], hl: 0, cl: 2, look: [0, -26], R: [0.05, 0.9, 0.27], L: [0.05, 0.9, -0.27], ...F, stop: true },
  { t: 2.7, hip: [-0.04, 0.9, -0.03], hl: 0, cl: 4, cs: -3, look: [-56, 2], R: [0.02, 0.98, 0.21], L: [0.02, 0.98, -0.21], pR: [0.2, 0, -1], pL: [0.2, 0, 1], eR: [-0.8, 0, 1], eL: [-0.8, 0, -1], ...F },
  { t: 4.4, hip: [-0.04, 0.9, -0.04], hl: 0, cl: 4, cs: -4, look: [-60, 0], R: [0.02, 0.98, 0.21], L: [0.02, 0.98, -0.21], pR: [0.2, 0, -1], pL: [0.2, 0, 1], eR: [-0.8, 0, 1], eL: [-0.8, 0, -1], ...F, stop: true },
]); });
/** The recorded ones, for whoever only stands there. */
export const idle = (): Motion => clip('idle');
