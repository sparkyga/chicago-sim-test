import { B, Body, type V3 } from '../../anim/rig';
import { keyed, Sketch } from '../../anim/modes';
import { grab, pose as solve, reach, type Pose, type Reach } from '../../anim/solve';
import { R } from './ball';

/** How a body plays basketball: key poses, made by hand after recordings, and what turns them into a pose of anim/solve.ts with the hands on the ball.
 *
 *  Figure space: +x ahead (toward the ring), +y up, +z to the figure's right, metres, degrees. t = 0 is the moment the ball leaves the hands.
 *  Everything ends up in rows of numbers (`Row`), so that two moments can be mixed, left and right swapped, and legs and arms taken from different times. */

type Hand = { /** Way the palm faces, and way the fingers point. */ n: V3; f: V3; /** Way the elbow points. */ e: V3; /** The wrist, for a hand that is not on the ball. */ at?: V3; /** 0 flat to 1 fist. */ g?: number };
/** `h` and `c`: hips and chest, each turned to the left, leaning forward, tipped to the right, counted from the figure. `look`: left, up.
 *  Feet: the ball of the foot [ahead, right, turned to the left, heel up, height off the ground]. A foot that carries stays where it is from key to key. */
interface Key { t: number; hip: V3; h?: V3; c?: V3; look?: [number, number]; rf: number[]; lf: number[]; ball?: V3; R: Hand; L: Hand; /** Shoulders up. */ up?: number }

const D = Math.PI / 180, { sin, cos, asin, atan2, hypot, min, max } = Math;
const on = (n: V3, f: V3, e: V3, g = 0.2): Hand => ({ n, f, e, g }), free = (at: V3, n: V3, f: V3, e: V3, g = 0.25): Hand => ({ at, n, f, e, g });
/** A hand that hangs at the side, and one held out a little for balance. */
const DOWN_R = free([0.05, 0.862, 0.258], [-0.3, 0, -1], [0.12, -1, 0], [-1, 0, 0.28]), DOWN_L = free([0.04, 0.858, -0.258], [-0.3, 0, 1], [0.12, -1, 0], [-1, 0, -0.28]);

// ------------------------------------------------------------------- the keys --
/** The end of every shot at the rim: the wrist hangs over, the arm stays up. */
const FLICK = (at: V3): Hand => free(at, [-0.42, -0.9, 0.02], [0.86, -0.44, -0.08], [0.6, -0.5, 0.35], 0.12);
/** And how it is held while the ball flies: long and high, then a little lower. */
const STAY = FLICK([0.43, 1.84, 0.13]), SINK = FLICK([0.45, 1.74, 0.14]);
/** Behind the ball at the waist; laid back under it; pushing it up and out. And the hand that only guides. */
const POCKET = on([0.86, 0.14, -0.48], [-0.05, 0.96, 0.24], [-0.85, -0.35, 0.55]), SET = on([0.44, 0.9, -0.06], [-0.9, 0.44, 0.02], [0.85, -0.45, 0.16]), PUSH = on([0.92, 0.38, -0.06], [-0.32, 0.95, 0], [0.75, -0.5, 0.3]);
const GUIDE = on([0.12, 0.12, 0.98], [0.42, 0.9, -0.12], [-0.25, -0.75, -0.75], 0.16), GUIDE_UP = on([0.02, 0.05, 1], [0.2, 0.97, -0.04], [0.35, -0.6, -0.8], 0.14);

const JUMP: Key[] = [
  { t: -0.68, hip: [0, 0.87, 0], h: [-5, 6, 0], c: [-10, 12, 0], look: [0, 6], rf: [0.13, 0.15, -4, 0], lf: [0, -0.15, 8, 0], ball: [0.3, 1.01, 0.1], R: POCKET, L: GUIDE },
  { t: -0.44, hip: [-0.07, 0.755, 0.01], h: [-6, 15, 0], c: [-12, 20, 0], look: [0, 12], rf: [0.13, 0.15, -4, 2], lf: [0, -0.15, 8, 3], ball: [0.31, 0.95, 0.1], R: POCKET, L: GUIDE },
  { t: -0.27, hip: [-0.01, 0.89, 0], h: [-6, 4, 0], c: [-11, 4, 0], look: [0, 15], rf: [0.13, 0.15, -4, 24], lf: [0, -0.15, 8, 26], ball: [0.27, 1.4, 0.11], R: on([0.6, 0.78, -0.18], [-0.72, 0.68, 0.06], [0.45, -0.88, 0.3]), L: on([0.08, 0.1, 1], [0.3, 0.94, -0.06], [0.1, -0.75, -0.8]) },
  { t: -0.12, hip: [0, 1.11, 0], h: [-5, 0, 0], c: [-10, -4, 0], look: [0, 17], rf: [0.1, 0.13, -3, 55, 0.13], lf: [-0.02, -0.13, 6, 56, 0.13], ball: [0.17, 1.86, 0.12], R: SET, L: GUIDE_UP, up: 0.05 },
  { t: 0, hip: [0.01, 1.2, 0], h: [-3, 0, 0], c: [-7, -4, 0], look: [0, 18], rf: [0.09, 0.12, -2, 60, 0.235], lf: [-0.02, -0.12, 6, 60, 0.235], ball: [0.31, 2.2, 0.1], R: PUSH, L: free([0.2, 1.96, -0.06], [0.05, 0, 1], [0.15, 0.98, 0.05], [0.4, -0.55, -0.8], 0.12), up: 0.1 },
  { t: 0.07, hip: [0.02, 1.19, 0], h: [-2, 0, 0], c: [-6, -2, 0], look: [0, 18], rf: [0.09, 0.12, -2, 56, 0.215], lf: [-0.02, -0.12, 6, 57, 0.215], R: FLICK([0.33, 2.08, 0.1]), L: free([0.19, 1.86, -0.11], [0.05, 0, 1], [0.2, 0.98, 0], [0.3, -0.6, -0.8], 0.15), up: 0.1 },
  { t: 0.23, hip: [0.02, 0.95, 0], h: [0, 4, 0], c: [-4, 3, 0], look: [0, 17], rf: [0.12, 0.15, -3, 14], lf: [0, -0.15, 7, 14], R: FLICK([0.34, 1.83, 0.11]), L: free([0.24, 1.5, -0.2], [0, -0.35, 0.94], [0.72, 0.65, 0.05], [0, -0.75, -0.7]), up: 0.04 },
  { t: 0.35, hip: [-0.03, 0.83, 0], h: [0, 11, 0], c: [-3, 10, 0], look: [0, 14], rf: [0.13, 0.15, -4, 0], lf: [0, -0.15, 8, 0], R: FLICK([0.42, 1.78, 0.12]), L: free([0.26, 1.2, -0.23], [0, -0.6, 0.8], [0.85, 0.35, 0.1], [-0.3, -0.8, -0.6]) },
  { t: 0.62, hip: [0, 0.905, 0], h: [0, 3, 0], c: [-3, 4, 0], look: [0, 14], rf: [0.13, 0.15, -4, 0], lf: [0, -0.15, 8, 0], R: STAY, L: free([0.16, 1.0, -0.26], [-0.1, -0.4, 0.9], [0.75, -0.6, 0], [-0.6, -0.7, -0.5]) },
  { t: 0.8, hip: [0, 0.91, 0], h: [0, 3, 0], c: [-2, 4, 0], look: [0, 13], rf: [0.13, 0.15, -4, 0], lf: [0, -0.15, 8, 0], R: SINK, L: free([0.13, 0.95, -0.26], [-0.1, -0.4, 0.9], [0.7, -0.65, 0], [-0.6, -0.7, -0.5]) },
  { t: 1.2, hip: [0, 0.915, 0], h: [0, 2, 0], c: [0, 3, 0], look: [0, 8], rf: [0.13, 0.15, -4, 0], lf: [0, -0.15, 8, 0], R: DOWN_R, L: DOWN_L },
];
/** Two steps and one hand off the glass. The feet are put on the ground of the world by whoever plays it: here they only say how high they are and how they are turned. */
const LAYUP: Key[] = [
  { t: -0.8, hip: [0, 0.86, 0], h: [6, 12, 0], c: [10, 16, 0], look: [0, 10], rf: [0.4, 0.08, 0, -6], lf: [-0.42, -0.08, 0, 58, 0.06], ball: [0.4, 0.98, 0.14], R: on([0.35, -0.6, -0.72], [0.85, 0.5, 0.05], [-0.8, -0.3, 0.6]), L: on([0.15, 0.75, 0.64], [0.9, 0.1, -0.35], [-0.6, -0.7, -0.6]) },
  { t: -0.6, hip: [0, 0.84, 0], h: [0, 13, 0], c: [0, 14, 0], look: [0, 16], rf: [0, 0.09, 0, 4], lf: [0.02, -0.1, 0, 34, 0.2], ball: [0.35, 1.06, 0.18], R: on([0.5, 0.2, -0.84], [0.5, 0.86, 0.1], [-0.8, -0.4, 0.55]), L: on([0.12, 0.5, 0.86], [0.8, 0.5, -0.3], [-0.5, -0.7, -0.6]) },
  { t: -0.42, hip: [0, 0.84, 0], h: [-6, 10, 0], c: [-9, 9, 0], look: [0, 22], rf: [-0.4, 0.09, 0, 60, 0.05], lf: [0.44, -0.08, 0, -8], ball: [0.32, 1.2, 0.2], R: on([0.6, 0.5, -0.62], [-0.2, 0.9, 0.35], [-0.5, -0.7, 0.55]), L: on([0.05, 0.25, 0.97], [0.55, 0.8, -0.2], [-0.3, -0.75, -0.65]) },
  { t: -0.24, hip: [0.01, 0.98, 0], h: [-9, 2, 0], c: [-14, 0, 0], look: [-3, 30], rf: [0.24, 0.12, 0, 38, 0.4], lf: [-0.03, -0.06, 0, 46], ball: [0.27, 1.6, 0.21], R: on([0.42, 0.85, -0.3], [-0.72, 0.68, 0.1], [0.5, -0.8, 0.4]), L: on([0.02, 0.12, 0.99], [0.4, 0.9, -0.1], [0.1, -0.8, -0.7]), up: 0.05 },
  { t: -0.08, hip: [0.02, 1.2, 0], h: [-6, 0, -3], c: [-10, -4, -6], look: [-5, 34], rf: [0.26, 0.12, 0, 44, 0.6], lf: [-0.16, -0.06, 0, 66, 0.2], ball: [0.28, 2.06, 0.2], R: on([0.4, 0.91, -0.1], [-0.88, 0.45, 0.05], [0.8, -0.45, 0.4]), L: free([0.3, 1.52, -0.2], [0.1, 0.1, 1], [0.5, 0.86, 0], [0.2, -0.8, -0.6]), up: 0.12 },
  { t: 0, hip: [0.02, 1.27, 0], h: [-4, 0, -4], c: [-6, -4, -8], look: [-5, 34], rf: [0.22, 0.12, 0, 46, 0.57], lf: [-0.2, -0.06, 0, 66, 0.29], ball: [0.36, 2.3, 0.18], R: on([0.8, 0.6, -0.05], [-0.55, 0.84, 0], [0.7, -0.4, 0.5]), L: free([0.28, 1.46, -0.29], [0, -0.3, 0.95], [0.75, 0.6, -0.1], [0.1, -0.8, -0.7]), up: 0.18 },
  { t: 0.12, hip: [0.02, 1.2, 0], h: [0, 2, -2], c: [0, 0, -3], look: [0, 30], rf: [0.13, 0.12, 0, 48, 0.32], lf: [-0.1, -0.08, 0, 58, 0.26], R: FLICK([0.38, 2.04, 0.17]), L: free([0.25, 1.36, -0.33], [0, -0.6, 0.8], [0.85, 0.3, -0.1], [-0.2, -0.8, -0.6]), up: 0.1 },
  { t: 0.33, hip: [-0.02, 0.8, 0], h: [0, 13, 0], c: [0, 15, 0], look: [0, 16], rf: [0.18, 0.13, -4, 0], lf: [-0.06, -0.13, 6, 8], R: free([0.3, 1.25, 0.33], [0, -0.8, -0.5], [0.85, 0.3, 0.1], [-0.6, -0.7, 0.6]), L: free([0.24, 1.08, -0.34], [0, -0.8, 0.5], [0.85, 0.2, -0.1], [-0.6, -0.7, -0.6]) },
  { t: 0.62, hip: [0, 0.9, 0], h: [0, 5, 0], c: [0, 6, 0], look: [0, 12], rf: [0.18, 0.13, -4, 0], lf: [-0.06, -0.13, 6, 0], R: DOWN_R, L: DOWN_L },
];
/** For the low ring: off the left foot, over it with one hand, and hanging on it for a moment. */
const DUNK: Key[] = [
  { t: -0.8, hip: [0, 0.86, 0], h: [6, 13, 0], c: [8, 16, 0], look: [0, 12], rf: [0.4, 0.08, 0, -6], lf: [-0.42, -0.08, 0, 58, 0.06], ball: [0.38, 1.0, 0.15], R: on([0.35, -0.6, -0.72], [0.85, 0.5, 0.05], [-0.8, -0.3, 0.6]), L: on([0.15, 0.75, 0.64], [0.9, 0.1, -0.35], [-0.6, -0.7, -0.6]) },
  { t: -0.6, hip: [0, 0.82, 0], h: [0, 14, 0], c: [-2, 14, 0], look: [0, 20], rf: [-0.1, 0.09, 0, 18], lf: [0.2, -0.1, 0, 14, 0.16], ball: [0.33, 1.06, 0.19], R: on([0.5, 0.2, -0.84], [0.5, 0.86, 0.1], [-0.8, -0.4, 0.55]), L: on([0.12, 0.5, 0.86], [0.8, 0.5, -0.3], [-0.5, -0.7, -0.6]) },
  { t: -0.5, hip: [0, 0.79, 0], h: [-5, 13, 0], c: [-10, 10, 0], look: [0, 24], rf: [-0.38, 0.09, 0, 60, 0.05], lf: [0.45, -0.08, 0, -8], ball: [0.3, 1.14, 0.2], R: on([0.6, 0.4, -0.7], [-0.1, 0.9, 0.4], [-0.6, -0.6, 0.6]), L: on([0.05, 0.3, 0.95], [0.6, 0.75, -0.2], [-0.4, -0.7, -0.6]) },
  { t: -0.32, hip: [0.02, 1.0, 0], h: [-10, 1, 0], c: [-17, -4, 0], look: [0, 30], rf: [0.24, 0.12, 0, 40, 0.42], lf: [-0.04, -0.06, 0, 48], ball: [0.24, 1.62, 0.24], R: on([0.35, 0.85, -0.4], [-0.75, 0.62, 0.2], [0.2, -0.8, 0.6]), L: on([0.02, 0.12, 0.99], [0.4, 0.9, -0.1], [0.1, -0.8, -0.7]), up: 0.06 },
  { t: -0.12, hip: [0.02, 1.42, 0], h: [-15, -2, 0], c: [-25, -10, 0], look: [0, 30], rf: [0.02, 0.14, 0, 60, 0.66], lf: [-0.26, -0.08, 0, 70, 0.48], ball: [0.02, 2.4, 0.3], R: on([0.45, 0.88, -0.12], [-0.85, 0.5, 0.15], [-0.3, 0.1, 0.95], 0.35), L: free([0.38, 1.86, -0.14], [0, -0.1, 1], [0.6, 0.8, 0], [0.2, -0.8, -0.5]), up: 0.2 },
  { t: 0, hip: [0.04, 1.555, 0], h: [-6, 2, 0], c: [-10, 2, 0], look: [0, 14], rf: [-0.06, 0.16, 0, 60, 0.7], lf: [-0.2, -0.1, 0, 68, 0.62], ball: [0.4, 2.53, 0.12], R: on([0.86, -0.42, -0.05], [0.45, 0.89, 0], [0.1, 0, 0.95], 0.4), L: free([0.31, 1.77, -0.3], [0, -0.5, 0.85], [0.8, 0.5, 0], [-0.2, -0.8, -0.6]), up: 0.28 },
  { t: 0.12, hip: [0.0, 1.49, 0], h: [2, 10, 0], c: [2, 6, 0], look: [0, -4], rf: [-0.2, 0.15, 0, 62, 0.62], lf: [-0.34, -0.11, 0, 68, 0.66], R: free([0.31, 2.41, 0.1], [0.3, -0.95, 0], [0.92, 0.3, 0], [0, -0.3, 0.9], 0.9), L: free([0.24, 1.58, -0.34], [0, -0.7, 0.7], [0.85, 0.2, 0], [-0.4, -0.7, -0.6]), up: 0.26 },
  { t: 0.3, hip: [0.02, 1.46, 0], h: [0, 8, 0], c: [0, 5, 0], look: [0, -16], rf: [-0.12, 0.15, 0, 58, 0.58], lf: [-0.26, -0.12, 0, 64, 0.62], R: free([0.31, 2.41, 0.1], [0.3, -0.95, 0], [0.92, 0.3, 0], [0, -0.3, 0.9], 0.9), L: free([0.2, 1.45, -0.36], [0, -0.7, 0.7], [0.85, 0.1, 0], [-0.5, -0.7, -0.6]), up: 0.26 },
  { t: 0.44, hip: [-0.04, 1.2, 0], h: [0, 8, 0], c: [0, 9, 0], look: [0, -12], rf: [-0.02, 0.17, -4, 45, 0.32], lf: [-0.16, -0.15, 4, 50, 0.32], R: free([0.42, 1.75, 0.24], [0.1, -0.9, -0.2], [0.8, 0.5, 0], [-0.2, -0.6, 0.8], 0.3), L: free([0.28, 1.25, -0.38], [0, -0.8, 0.5], [0.85, 0.1, 0], [-0.5, -0.7, -0.6]), up: 0.08 },
  { t: 0.62, hip: [-0.12, 0.74, 0], h: [0, 18, 0], c: [0, 24, 0], look: [0, -6], rf: [0.0, 0.2, -8, 0], lf: [-0.14, -0.18, 8, 0], R: free([0.36, 0.98, 0.36], [0, -0.9, -0.4], [0.85, 0.1, 0.1], [-0.6, -0.6, 0.6]), L: free([0.32, 0.98, -0.36], [0, -0.9, 0.4], [0.85, 0.1, -0.1], [-0.6, -0.6, -0.6]) },
  { t: 1.0, hip: [-0.1, 0.91, 0], h: [0, 3, 0], c: [0, 4, 0], look: [0, 10], rf: [0.0, 0.17, -5, 0], lf: [-0.14, -0.16, 7, 0], R: DOWN_R, L: DOWN_L },
];
/** Underhand: from between the knees, with both hands, up onto the toes. */
const BOTH_R = on([0.1, 0.34, -0.93], [0.93, -0.32, -0.02], [-0.6, 0, 0.9]), BOTH_L = on([0.1, 0.34, 0.93], [0.93, -0.32, 0.02], [-0.6, 0, -0.9]);
const UNDER: Key[] = [
  { t: -0.95, hip: [0, 0.89, 0], h: [0, 8, 0], c: [0, 13, 0], look: [0, 8], rf: [0.05, 0.24, -14, 0], lf: [0.05, -0.24, 14, 0], ball: [0.36, 0.88, 0], R: BOTH_R, L: BOTH_L },
  { t: -0.5, hip: [-0.17, 0.655, 0], h: [0, 32, 0], c: [0, 44, 0], look: [0, 4], rf: [0.05, 0.24, -14, 0], lf: [0.05, -0.24, 14, 0], ball: [0.06, 0.4, 0], R: on([-0.35, 0.2, -0.92], [0.5, -0.86, -0.06], [-0.5, 0.2, 0.9]), L: on([-0.35, 0.2, 0.92], [0.5, -0.86, 0.06], [-0.5, 0.2, -0.9]) },
  { t: -0.4, hip: [-0.17, 0.65, 0], h: [0, 32, 0], c: [0, 45, 0], look: [0, 6], rf: [0.05, 0.24, -14, 0], lf: [0.05, -0.24, 14, 0], ball: [0.03, 0.4, 0], R: on([-0.38, 0.2, -0.91], [0.46, -0.88, -0.06], [-0.5, 0.2, 0.9]), L: on([-0.38, 0.2, 0.91], [0.46, -0.88, 0.06], [-0.5, 0.2, -0.9]) },
  { t: -0.14, hip: [-0.02, 0.86, 0], h: [0, 11, 0], c: [0, 15, 0], look: [0, 14], rf: [0.05, 0.24, -14, 14], lf: [0.05, -0.24, 14, 14], ball: [0.55, 0.96, 0], R: on([0.05, 0.4, -0.91], [0.98, 0.1, 0.1], [-0.3, -0.5, 0.8]), L: on([0.05, 0.4, 0.91], [0.98, 0.1, -0.1], [-0.3, -0.5, -0.8]) },
  { t: 0, hip: [0.02, 0.95, 0], h: [0, 1, 0], c: [0, 0, 0], look: [0, 21], rf: [0.05, 0.24, -14, 34], lf: [0.05, -0.24, 14, 34], ball: [0.52, 1.6, 0], R: on([-0.2, 0.45, -0.87], [0.7, 0.7, 0.1], [-0.1, -0.7, 0.7]), L: on([-0.2, 0.45, 0.87], [0.7, 0.7, -0.1], [-0.1, -0.7, -0.7]), up: 0.05 },
  { t: 0.16, hip: [0.02, 0.96, 0], h: [0, 0, 0], c: [0, -4, 0], look: [0, 25], rf: [0.05, 0.24, -14, 36], lf: [0.05, -0.24, 14, 36], R: free([0.33, 1.77, 0.2], [-0.75, 0.3, -0.55], [0.25, 0.96, 0.1], [0, -0.7, 0.7], 0.1), L: free([0.33, 1.77, -0.2], [-0.75, 0.3, 0.55], [0.25, 0.96, -0.1], [0, -0.7, -0.7], 0.1), up: 0.12 },
  { t: 0.62, hip: [0, 0.91, 0], h: [0, 2, 0], c: [0, 3, 0], look: [0, 18], rf: [0.05, 0.24, -14, 0], lf: [0.05, -0.24, 14, 0], R: free([0.32, 1.5, 0.21], [-0.6, 0.2, -0.7], [0.4, 0.9, 0.1], [-0.2, -0.8, 0.6], 0.15), L: free([0.32, 1.5, -0.21], [-0.6, 0.2, 0.7], [0.4, 0.9, -0.1], [-0.2, -0.8, -0.6], 0.15) },
  { t: 1.05, hip: [0, 0.915, 0], h: [0, 2, 0], c: [0, 3, 0], look: [0, 8], rf: [0.05, 0.24, -14, 0], lf: [0.05, -0.24, 14, 0], R: DOWN_R, L: DOWN_L },
];
/** The left shoulder to the ring, one long arm over the head, off the left foot. */
const HOOK: Key[] = [
  { t: -0.5, hip: [0, 0.86, 0.02], h: [-42, 8, 0], c: [-52, 12, 0], look: [-8, 8], rf: [-0.06, 0.16, -50, 0], lf: [0.12, -0.08, -40, 0], ball: [0.2, 1.04, 0.24], R: on([0.8, 0.35, 0.48], [-0.35, 0.93, -0.1], [-0.8, -0.5, -0.1]), L: on([-0.8, 0.3, 0.5], [0.3, 0.6, 0.72], [0.5, -0.8, -0.2]) },
  { t: -0.3, hip: [0.04, 0.8, 0.04], h: [-66, 8, 0], c: [-80, 10, 3], look: [-10, 14], rf: [-0.16, 0.12, -76, 22], lf: [0.17, 0.05, -78, 0], ball: [-0.12, 1.1, 0.36], R: on([0.55, 0.75, 0.36], [-0.5, 0.65, -0.55], [-0.7, -0.6, -0.2]), L: free([0.28, 1.24, 0.3], [-0.8, -0.2, 0.5], [0.3, 0.75, 0.55], [0.7, -0.7, 0.1]) },
  { t: -0.12, hip: [0.07, 0.98, 0.04], h: [-74, 2, 0], c: [-88, 2, -7], look: [-8, 20], rf: [-0.02, 0.24, -80, 40, 0.34], lf: [0.15, 0.05, -80, 45], ball: [-0.46, 1.6, 0.2], R: on([0.1, 0.97, 0.2], [-0.95, 0.12, -0.25], [-0.3, -0.8, 0.5], 0.3), L: free([0.45, 1.5, 0.16], [-0.4, -0.5, 0.75], [0.75, 0.65, 0.1], [0.3, -0.85, 0.3]), up: 0.1 },
  { t: 0, hip: [0.09, 1.12, 0.03], h: [-72, 0, -3], c: [-82, 0, -12], look: [-4, 24], rf: [0.02, 0.24, -80, 48, 0.42], lf: [0.13, 0.04, -80, 60, 0.12], ball: [0.02, 2.29, 0.14], R: on([0.8, 0.6, 0], [-0.55, 0.83, 0], [-0.5, -0.3, 0.75], 0.25), L: free([0.47, 1.46, 0.12], [-0.3, -0.6, 0.7], [0.85, 0.5, 0], [0.2, -0.9, 0.2]), up: 0.22 },
  { t: 0.14, hip: [0.09, 1.08, 0.02], h: [-60, 0, -3], c: [-56, 0, -10], look: [0, 23], rf: [0.03, 0.22, -65, 42, 0.24], lf: [0.13, 0.03, -72, 56, 0.08], R: free([0.36, 2.02, 0.12], [0.2, -0.97, 0], [0.96, 0.15, 0], [0.1, -0.4, 0.85], 0.12), L: free([0.36, 1.26, -0.06], [-0.1, -0.6, 0.75], [0.85, 0.4, 0], [0, -0.85, -0.3]), up: 0.14 },
  { t: 0.36, hip: [0.04, 0.82, 0.02], h: [-34, 9, 0], c: [-24, 10, 0], look: [0, 17], rf: [0.03, 0.2, -36, 0], lf: [0.13, -0.06, -45, 0], R: free([0.41, 1.56, 0.12], [0, -0.96, 0], [0.96, 0, -0.1], [0, -0.7, 0.7], 0.15), L: free([0.22, 1.05, -0.2], [0, -0.7, 0.7], [0.85, 0, 0], [-0.4, -0.8, -0.5]) },
  { t: 0.6, hip: [0.02, 0.9, 0.01], h: [-20, 4, 0], c: [-14, 5, 0], look: [0, 16], rf: [0.03, 0.2, -30, 0], lf: [0.13, -0.06, -34, 0], R: free([0.39, 1.52, 0.13], [0, -0.96, 0], [0.96, 0.05, -0.1], [0, -0.7, 0.7], 0.15), L: free([0.14, 0.98, -0.24], [-0.1, -0.4, 0.9], [0.7, -0.6, 0], [-0.7, -0.6, -0.4]) },
  { t: 1.0, hip: [0, 0.915, 0], h: [-8, 2, 0], c: [0, 3, 0], look: [0, 10], rf: [0.03, 0.18, -14, 0], lf: [0.08, -0.12, -8, 0], R: DOWN_R, L: DOWN_L },
];
/** The back to the ring, over the head with both hands, then a look over the shoulder. Here +x points away from the ring. */
const BACK: Key[] = [
  { t: -0.8, hip: [0, 0.88, 0], h: [0, 10, 0], c: [0, 16, 0], look: [0, 0], rf: [0.05, 0.19, -10, 0], lf: [0.05, -0.19, 10, 0], ball: [0.35, 0.98, 0], R: BOTH_R, L: BOTH_L },
  { t: -0.45, hip: [-0.06, 0.75, 0], h: [0, 18, 0], c: [0, 25, 0], look: [32, 8], rf: [0.05, 0.19, -10, 0], lf: [0.05, -0.19, 10, 0], ball: [0.37, 0.83, 0], R: BOTH_R, L: BOTH_L },
  { t: -0.16, hip: [0.06, 0.92, 0], h: [0, -5, 0], c: [0, -11, 0], look: [6, 44], rf: [0.05, 0.19, -10, 24], lf: [0.05, -0.19, 10, 24], ball: [0.34, 1.76, 0], R: on([-0.1, 0.25, -0.96], [0.3, 0.94, 0.1], [0.3, -0.7, 0.7]), L: on([-0.1, 0.25, 0.96], [0.3, 0.94, -0.1], [0.3, -0.7, -0.7]), up: 0.08 },
  { t: 0, hip: [0.12, 0.96, 0], h: [0, -13, 0], c: [0, -25, 0], look: [0, 72], rf: [0.05, 0.19, -10, 36], lf: [0.05, -0.19, 10, 36], ball: [-0.12, 2.08, 0], R: on([-0.35, 0.3, -0.89], [-0.45, 0.89, 0.05], [0.4, -0.3, 0.9]), L: on([-0.35, 0.3, 0.89], [-0.45, 0.89, -0.05], [0.4, -0.3, -0.9]), up: 0.16 },
  { t: 0.14, hip: [0.14, 0.95, 0], h: [0, -15, 0], c: [0, -30, 0], look: [0, 80], rf: [0.05, 0.19, -10, 34], lf: [0.05, -0.19, 10, 34], R: free([-0.36, 1.84, 0.2], [-0.5, -0.6, -0.6], [-0.86, 0.45, 0.1], [0.3, 0.1, 0.9], 0.1), L: free([-0.36, 1.84, -0.2], [-0.5, -0.6, 0.6], [-0.86, 0.45, -0.1], [0.3, 0.1, -0.9], 0.1), up: 0.16 },
  { t: 0.32, hip: [0.08, 0.92, 0], h: [-22, -8, 0], c: [-38, -16, 0], look: [-60, 44], rf: [0.04, 0.2, -40, 18], lf: [0.07, -0.17, -10, 30], R: free([-0.2, 1.5, 0.44], [-0.4, -0.5, -0.8], [-0.4, 0.7, 0.5], [-0.3, -0.5, 0.85], 0.15), L: free([0.36, 1.5, -0.34], [-0.4, -0.4, 0.8], [0.4, 0.85, -0.3], [0.4, -0.4, -0.85], 0.15), up: 0.08 },
  { t: 0.52, hip: [0.03, 0.9, 0], h: [-50, 0, 0], c: [-85, -2, 0], look: [-140, 22], rf: [0, 0.22, -85, 0], lf: [0.12, -0.14, -40, 22], R: free([0.02, 1.02, 0.31], [-0.2, -0.3, -0.9], [0.4, -0.9, 0], [-0.9, -0.2, 0.5]), L: free([0.25, 1.02, 0.08], [-0.2, -0.3, 0.9], [0.5, -0.85, 0], [0.4, -0.7, -0.6]) },
  { t: 1.05, hip: [0.02, 0.91, 0], h: [-55, 1, 0], c: [-88, 1, 0], look: [-142, 20], rf: [0, 0.22, -85, 0], lf: [0.12, -0.14, -40, 16], R: free([0.0, 0.9, 0.3], [-0.2, 0, -1], [0.2, -1, 0], [-0.9, -0.2, 0.5]), L: free([0.26, 0.92, 0.06], [-0.2, 0, 1], [0.2, -1, 0], [0.4, -0.7, -0.6]) },
];
/** Down to a crate on the right and back into the pocket, which is where a jump shot begins. Starts at 0. */
const CRATE: Key[] = [
  { t: 0, hip: [0, 0.89, 0], h: [0, 4, 0], c: [-3, 5, 0], look: [0, 14], rf: [0.13, 0.15, -4, 0], lf: [0, -0.15, 8, 0], R: STAY, L: free([0.2, 1.1, -0.25], [-0.1, -0.4, 0.9], [0.75, -0.6, 0], [-0.6, -0.7, -0.5]) },
  { t: 0.16, hip: [-0.03, 0.73, -0.02], h: [-26, 20, 0], c: [-48, 36, 6], look: [-55, -34], rf: [0.13, 0.15, -8, 0], lf: [0, -0.15, 2, 24], ball: [0.24, 0.6, 0.52], R: on([-0.1, -0.5, -0.86], [0.4, -0.85, -0.3], [-0.7, 0.1, 0.8]), L: on([0, -0.3, 0.95], [0.5, -0.8, 0.2], [0.1, -0.8, -0.5]) },
  { t: 0.22, hip: [-0.03, 0.725, -0.02], h: [-26, 20, 0], c: [-46, 36, 6], look: [-44, -26], rf: [0.13, 0.15, -8, 0], lf: [0, -0.15, 2, 26], ball: [0.26, 0.64, 0.48], R: on([0.05, -0.3, -0.95], [0.5, -0.75, -0.3], [-0.7, 0.1, 0.8]), L: on([0, -0.1, 0.99], [0.6, -0.7, 0.1], [0.1, -0.8, -0.5]) },
  { t: 0.42, hip: [0, 0.87, 0], h: [-5, 6, 0], c: [-10, 12, 0], look: [0, 6], rf: [0.13, 0.15, -4, 0], lf: [0, -0.15, 8, 0], ball: [0.3, 1.01, 0.1], R: POCKET, L: GUIDE },
];
/** Standing with the ball: ready to shoot, on the hip, and hands out for a ball that is coming. */
const HOLD: Key[] = [{ t: 0, hip: [0, 0.885, 0], h: [-3, 5, 0], c: [-6, 9, 0], look: [0, 5], rf: [0.13, 0.15, -4, 0], lf: [0, -0.15, 8, 0], ball: [0.3, 1.02, 0.09], R: POCKET, L: GUIDE }];
const HIP: Key[] = [{ t: 0, hip: [0, 0.905, -0.035], h: [3, 0, -5], c: [2, 1, 3], look: [0, 4], rf: [0.08, 0.16, -14, 0], lf: [0, -0.12, 10, 0], ball: [0.05, 1.04, 0.32], R: on([-0.1, -0.35, -0.93], [0.88, -0.4, 0.05], [-0.95, 0.1, 0.45]), L: free([0.03, 0.99, -0.23], [-0.2, 0, 1], [0.7, -0.45, 0.4], [-0.4, 0, -1]) }];
const REACH: Key[] = [
  { t: 0, hip: [0, 0.91, 0], h: [0, 3, 0], c: [0, 5, 0], look: [0, 6], rf: [0.08, 0.16, -8, 0], lf: [-0.02, -0.16, 10, 0], R: DOWN_R, L: DOWN_L },
  { t: 1, hip: [-0.02, 0.82, 0], h: [0, 9, 0], c: [0, 14, 0], look: [0, 4], rf: [0.08, 0.18, -8, 0], lf: [-0.02, -0.18, 10, 0], R: free([0.42, 1.18, 0.12], [0.75, 0, -0.6], [0.35, 0.93, 0.05], [-0.7, -0.6, 0.6], 0.15), L: free([0.42, 1.18, -0.12], [0.75, 0, 0.6], [0.35, 0.93, -0.05], [-0.7, -0.6, -0.6], 0.15) },
];
/** Waiting without a ball: hands on the hips, hands on the knees to get some air, palms rubbed together, arms folded. Two moments each, to go to and fro between. */
const AKIMBO: Key[] = [
  { t: 0, hip: [0, 0.905, 0.03], h: [0, 1, 4], c: [4, 1, -3], look: [0, 6], rf: [0.06, 0.17, -12, 0], lf: [0.05, -0.15, 14, 0], R: free([-0.02, 1.0, 0.235], [-0.1, -0.25, -1], [0.75, -0.55, -0.35], [-0.5, 0, 1], 0.2), L: free([-0.02, 1.0, -0.215], [-0.1, -0.25, 1], [0.75, -0.55, 0.35], [-0.5, 0, -1], 0.2), up: 0.04 },
  { t: 1, hip: [0, 0.905, -0.03], h: [0, 1, -4], c: [-6, 0, 3], look: [0, 9], rf: [0.06, 0.17, -12, 0], lf: [0.05, -0.15, 14, 0], R: free([-0.02, 1.0, 0.215], [-0.1, -0.25, -1], [0.75, -0.55, -0.35], [-0.5, 0, 1], 0.2), L: free([-0.02, 1.0, -0.235], [-0.1, -0.25, 1], [0.75, -0.55, 0.35], [-0.5, 0, -1], 0.2), up: 0.07 },
];
const KNEES: Key[] = [
  { t: 0, hip: [-0.17, 0.79, 0], h: [0, 34, 0], c: [0, 50, 0], look: [0, 4], rf: [0.08, 0.2, -12, 0], lf: [0.08, -0.2, 12, 0], R: free([0.128, 0.6, 0.19], [-0.35, -0.9, -0.1], [0.75, -0.5, 0.35], [-0.6, 0.2, 0.75], 0.3), L: free([0.128, 0.6, -0.19], [-0.35, -0.9, 0.1], [0.75, -0.5, -0.35], [-0.6, 0.2, -0.75], 0.3), up: 0.1 },
  { t: 1, hip: [-0.17, 0.795, 0], h: [0, 33, 0], c: [0, 46, 0], look: [0, 10], rf: [0.08, 0.2, -12, 0], lf: [0.08, -0.2, 12, 0], R: free([0.128, 0.603, 0.19], [-0.35, -0.9, -0.1], [0.75, -0.5, 0.35], [-0.6, 0.2, 0.75], 0.3), L: free([0.128, 0.603, -0.19], [-0.35, -0.9, 0.1], [0.75, -0.5, -0.35], [-0.6, 0.2, -0.75], 0.3), up: 0.16 },
];
const RUB: Key[] = [
  { t: 0, hip: [-0.01, 0.875, 0], h: [0, 6, 0], c: [0, 10, 0], look: [0, 6], rf: [0.08, 0.19, -10, 0], lf: [0.0, -0.18, 12, 0], R: free([0.31, 1.07, 0.045], [0, -0.05, -1], [0.92, 0.36, -0.14], [-0.5, -0.75, 0.6], 0.1), L: free([0.26, 1.05, -0.045], [0, 0.05, 1], [0.92, 0.36, 0.14], [-0.5, -0.75, -0.6], 0.1) },
  { t: 1, hip: [-0.01, 0.875, 0], h: [0, 6, 0], c: [0, 10, 0], look: [0, 6], rf: [0.08, 0.19, -10, 0], lf: [0.0, -0.18, 12, 0], R: free([0.26, 1.05, 0.045], [0, 0.05, -1], [0.92, 0.36, -0.14], [-0.5, -0.75, 0.6], 0.1), L: free([0.31, 1.07, -0.045], [0, -0.05, 1], [0.92, 0.36, 0.14], [-0.5, -0.75, -0.6], 0.1) },
];
/** On a miss the arms come down and the shoulders with them. */
const SAG: Key[] = [
  { t: 0, hip: [0, 0.905, 0], h: [0, 3, 0], c: [-3, 4, 0], look: [0, 14], rf: [0.13, 0.15, -4, 0], lf: [0, -0.15, 8, 0], R: STAY, L: free([0.16, 1.0, -0.26], [-0.1, -0.4, 0.9], [0.75, -0.6, 0], [-0.6, -0.7, -0.5]) },
  { t: 0.45, hip: [-0.02, 0.88, 0], h: [0, 5, 0], c: [0, 15, 0], look: [-6, -24], rf: [0.13, 0.15, -4, 0], lf: [0, -0.15, 8, 0], R: free([0.12, 0.83, 0.25], [-0.3, 0, -1], [0.1, -1, 0], [-0.9, -0.2, 0.5]), L: free([0.12, 0.83, -0.25], [-0.3, 0, 1], [0.1, -1, 0], [-0.9, -0.2, -0.5]), up: -0.12 },
  { t: 0.95, hip: [-0.02, 0.89, 0], h: [0, 5, 0], c: [0, 12, 0], look: [6, -16], rf: [0.13, 0.15, -4, 0], lf: [0, -0.15, 8, 0], R: free([0.12, 0.84, 0.25], [-0.3, 0, -1], [0.1, -1, 0], [-0.9, -0.2, 0.5]), L: free([0.12, 0.84, -0.25], [-0.3, 0, 1], [0.1, -1, 0], [-0.9, -0.2, -0.5]), up: -0.1 },
  { t: 1.4, hip: [0, 0.915, 0], h: [0, 2, 0], c: [0, 3, 0], look: [0, 6], rf: [0.13, 0.15, -4, 0], lf: [0, -0.15, 8, 0], R: DOWN_R, L: DOWN_L },
];
/** Off the iron: the hands go to the head, the knees give. Nothing but net: the arm that threw pulls a fist down, or both go up. All of them begin where the arm is still up. */
const UP_L = free([0.16, 1.0, -0.26], [-0.1, -0.4, 0.9], [0.75, -0.6, 0], [-0.6, -0.7, -0.5]);
const ARGH: Key[] = [
  SAG[0],
  { t: 0.3, hip: [-0.03, 0.84, 0], h: [0, 9, 0], c: [0, 4, 0], look: [0, 16], rf: [0.13, 0.15, -4, 0], lf: [0, -0.15, 8, 0], R: free([0.1, 1.66, 0.12], [-0.5, -0.85, -0.2], [-0.75, 0.3, -0.55], [0.35, 0, 1], 0.2), L: free([0.1, 1.66, -0.12], [-0.5, -0.85, 0.2], [-0.75, 0.3, 0.55], [0.35, 0, -1], 0.2) },
  { t: 0.7, hip: [-0.03, 0.865, 0], h: [0, 7, 0], c: [0, 6, 0], look: [-4, 4], rf: [0.13, 0.15, -4, 0], lf: [0, -0.15, 8, 0], R: free([0.11, 1.65, 0.12], [-0.5, -0.85, -0.2], [-0.75, 0.3, -0.55], [0.35, 0, 1], 0.2), L: free([0.11, 1.65, -0.12], [-0.5, -0.85, 0.2], [-0.75, 0.3, 0.55], [0.35, 0, -1], 0.2) },
  SAG[3],
];
const FIST: Key[] = [
  SAG[0],
  { t: 0.2, hip: [0, 0.86, 0], h: [0, 8, 0], c: [2, 10, 0], look: [0, 6], rf: [0.13, 0.15, -4, 0], lf: [0, -0.15, 8, 0], R: free([0.36, 1.42, 0.17], [-0.6, 0, -0.8], [0.3, 0.95, 0], [-0.5, -0.8, 0.5], 1), L: UP_L },
  { t: 0.36, hip: [-0.01, 0.875, 0], h: [0, 4, 0], c: [-12, 3, 0], look: [4, 6], rf: [0.13, 0.15, -4, 0], lf: [0, -0.15, 8, 0], R: free([0.2, 1.08, 0.28], [-0.5, 0.5, -0.7], [0.75, 0.65, 0], [-1, -0.2, 0.4], 1), L: UP_L },
  { t: 0.7, hip: [0, 0.9, 0], h: [0, 3, 0], c: [-9, 3, 0], look: [4, 4], rf: [0.13, 0.15, -4, 0], lf: [0, -0.15, 8, 0], R: free([0.21, 1.07, 0.28], [-0.5, 0.5, -0.7], [0.75, 0.65, 0], [-1, -0.2, 0.4], 1), L: UP_L },
  SAG[3],
];
const BOTH_UP: Key[] = [
  SAG[0],
  { t: 0.32, hip: [0, 0.945, 0], h: [0, -1, 0], c: [-2, -4, 0], look: [0, 14], rf: [0.13, 0.15, -4, 14], lf: [0, -0.15, 8, 14], R: free([0.06, 1.88, 0.3], [0.9, 0, -0.3], [0, 1, 0.1], [0.2, -0.4, 1], 0.15), L: free([0.08, 1.86, -0.3], [0.9, 0, 0.3], [0, 1, -0.1], [0.2, -0.4, -1], 0.15), up: 0.08 },
  { t: 0.75, hip: [0, 0.912, 0], h: [0, 0, 0], c: [2, -3, 0], look: [0, 9], rf: [0.13, 0.15, -4, 0], lf: [0, -0.15, 8, 0], R: free([0.04, 1.84, 0.33], [0.9, 0, -0.3], [0, 1, 0.1], [0.2, -0.4, 1], 0.15), L: free([0.06, 1.86, -0.31], [0.9, 0, 0.3], [0, 1, -0.1], [0.2, -0.4, -1], 0.15), up: 0.06 },
  SAG[3],
];
/** The dribble of somebody who stands: low, the other arm in front. The hand itself is put on the ball by `bounce`. */
const LOW: Key[] = [{ t: 0, hip: [-0.05, 0.8, 0], h: [-4, 15, 0], c: [-8, 22, 0], look: [0, 8], rf: [-0.05, 0.22, -12, 0], lf: [0.19, -0.2, 6, 0], ball: [0.4, 0.8, 0.31], R: on([0, -1, 0], [0.95, 0.05, -0.1], [-0.9, 0.1, 0.5], 0.1), L: free([0.32, 1.02, -0.25], [0, -0.5, 0.85], [0.75, 0.55, 0.3], [-0.6, -0.5, -0.7]) }];
/** Down to a ball on the ground and up with it, in both hands. Starts at 0. */
const SIDE_R = on([-0.14, 0.3, -0.94], [0.72, -0.69, 0], [-0.35, 0.35, 0.9], 0.2), SIDE_L = on([-0.14, 0.3, 0.94], [0.72, -0.69, 0], [-0.35, 0.35, -0.9], 0.2);
const SCOOP: Key[] = [
  { t: 0, hip: [0, 0.88, 0], h: [0, 6, 0], c: [0, 12, 0], look: [0, -30], rf: [0.17, 0.14, -8, 0], lf: [-0.16, -0.14, 10, 14], R: free([0.28, 0.82, 0.2], [-0.2, -0.3, -0.9], [0.6, -0.8, 0], [-0.8, -0.2, 0.55]), L: free([0.28, 0.82, -0.2], [-0.2, -0.3, 0.9], [0.6, -0.8, 0], [-0.8, -0.2, -0.55]) },
  { t: 0.34, hip: [-0.12, 0.5, 0], h: [0, 34, 0], c: [0, 62, 0], look: [0, -34], rf: [0.17, 0.14, -8, 0], lf: [-0.2, -0.14, 10, 46], ball: [0.4, 0.13, 0.02], R: SIDE_R, L: SIDE_L },
  { t: 0.43, hip: [-0.11, 0.54, 0], h: [0, 32, 0], c: [0, 56, 0], look: [0, -26], rf: [0.17, 0.14, -8, 0], lf: [-0.2, -0.14, 10, 44], ball: [0.4, 0.24, 0.02], R: SIDE_R, L: SIDE_L },
  { t: 0.76, hip: [0, 0.875, 0], h: [-2, 6, 0], c: [-5, 11, 0], look: [0, 4], rf: [0.17, 0.14, -8, 0], lf: [-0.1, -0.14, 10, 8], ball: [0.32, 1.02, 0.06], R: BOTH_R, L: BOTH_L },
];
/** Down on one knee, the ball held against the left hip, and two strokes of chalk. Starts at 0. */
const HIP_L = on([-0.1, -0.35, 0.93], [0.88, -0.4, -0.05], [-0.95, 0.1, -0.45]), CHALKED = (x: number, y: number, z: number): Hand => free([x, y + 0.075, z], [0.1, -0.98, -0.1], [0.94, -0.3, 0.1], [-0.3, 0.55, 0.8], 0.6);
const KNEEL = { h: [-6, 32, 0] as V3, c: [-14, 54, 0] as V3, rf: [0.24, 0.17, -6, 0], lf: [-0.36, -0.11, 4, 64], L: HIP_L };
const CHALK: Key[] = [
  { t: 0, hip: [0, 0.905, 0.03], h: [-3, 0, 5], c: [-2, 1, -3], look: [0, -8], rf: [0.08, 0.13, -8, 0], lf: [-0.04, -0.14, 12, 0], ball: [0.05, 1.04, -0.32], L: HIP_L, R: DOWN_R },
  { t: 0.3, hip: [-0.1, 0.5, 0], look: [0, -36], ball: [0.0, 0.58, -0.32], R: CHALKED(0.36, 0.02, 0.12), ...KNEEL },
  { t: 0.42, hip: [-0.08, 0.49, 0], look: [4, -34], ball: [0.0, 0.58, -0.32], R: CHALKED(0.55, 0.02, -0.06), ...KNEEL },
  { t: 0.52, hip: [-0.08, 0.495, 0], look: [-4, -34], ball: [0.0, 0.58, -0.32], R: CHALKED(0.55, 0.06, 0.13), ...KNEEL },
  { t: 0.66, hip: [-0.1, 0.495, 0], look: [2, -36], ball: [0.0, 0.58, -0.32], R: CHALKED(0.36, 0.02, -0.04), ...KNEEL },
  { t: 1, hip: [0, 0.905, 0.03], h: [-3, 0, 5], c: [-2, 1, -3], look: [0, 4], rf: [0.08, 0.13, -8, 0], lf: [-0.04, -0.14, 12, 0], ball: [0.05, 1.04, -0.32], L: HIP_L, R: DOWN_R },
];

// ---------------------------------------------------------------- rows of numbers --
/** Where things are in a row. */
const HP = 1, CH = 4, HH = 7, FACE = 10, LOOK = 11, FT = 12, TOE = 18, OUT = 20, BALL = 22, HANDS = 25, WIDE = 15, UP = HANDS + 2 * WIDE, SIZE = UP + 1;
/** In a hand: palm (3), way it faces (3), fingers (3), elbow (3), on the ball, how closed, and one to spare. */
const PALM = 0, FACES = 3, TIPS = 6, ELBOW = 9, ON = 12, GRIP = 13;
export type Row = number[];
export const row = (): Row => new Array(SIZE).fill(0);

/** Turned to the left, then leaning the way one faces, then tipped, as the keys have it; the same as anim/solve.ts wants it: turned first, everything else about the axes of the figure. */
function angles([y, l, s]: V3): V3 {
  const cy = cos(y * D), sy = sin(y * D), cl = cos(-l * D), sl = sin(-l * D), cs = cos(s * D), ss = sin(s * D);
  // Ry * Rz * Rx, row by row as far as needed.
  const r00 = cy * cl, r01 = -cy * sl * cs + sy * ss, r02 = cy * sl * ss + sy * cs, r11 = cl * cs, r21 = sy * sl * cs + cy * ss;
  return [atan2(r02, r00), asin(max(-1, min(1, r01))), atan2(r21, r11)];
}
const unit = (v: V3): V3 => { const l = hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** From the wrist to the skin of the palm: along the hand, and out of it. */
const ALONG = 0.064, OUT_OF = 0.017;

function rows(K: Key[]): Row[] {
  let ball: V3 = K.find((k) => k.ball)?.ball ?? [0.3, 1, 0.1];
  return K.map((k) => {
    const r = row(); ball = k.ball ?? ball;
    r[0] = k.t; k.hip.forEach((v, i) => { r[HP + i] = v; });
    angles(k.c ?? [0, 0, 0]).forEach((v, i) => { r[CH + i] = v; }); angles(k.h ?? [0, 0, 0]).forEach((v, i) => { r[HH + i] = v; });
    r[FACE] = (k.look?.[0] ?? 0) * D; r[LOOK] = -(k.look?.[1] ?? 0) * D;
    [k.rf, k.lf].forEach(([x, z, turn, heel, high = 0], i) => {
      // The ankle, from where the ball of the foot is.
      const a = turn * D, b = -heel * D, u = -0.115 * cos(b) - 0.045 * sin(b), v = -0.115 * sin(b) + 0.045 * cos(b);
      r[FT + i * 3] = x + u * cos(a); r[FT + i * 3 + 1] = 0.03 + high + v; r[FT + i * 3 + 2] = z - u * sin(a); r[TOE + i] = b; r[OUT + i] = (i ? a : -a) - 0.1;
    });
    ball.forEach((v, i) => { r[BALL + i] = v; });
    [k.R, k.L].forEach((h, i) => {
      const o = HANDS + i * WIDE, n = unit(h.n), f = unit(h.f), at = h.at;
      for (let e = 0; e < 3; e++) { r[o + PALM + e] = at ? at[e] + f[e] * ALONG + n[e] * OUT_OF : ball[e] - n[e] * R; r[o + FACES + e] = n[e]; r[o + TIPS + e] = f[e]; r[o + ELBOW + e] = h.e[e]; }
      r[o + ON] = at ? 0 : 1; r[o + GRIP] = h.g ?? 0.25;
    });
    r[UP] = k.up ?? 0;
    return r;
  });
}

const ALL = { jump: rows(JUMP), layup: rows(LAYUP), dunk: rows(DUNK), under: rows(UNDER), hook: rows(HOOK), back: rows(BACK), crate: rows(CRATE), hold: rows([...HOLD, { ...HOLD[0], t: 1 }]), hip: rows([...HIP, { ...HIP[0], t: 1 }]), reach: rows(REACH), akimbo: rows(AKIMBO), knees: rows(KNEES), rub: rows(RUB), sag: rows(SAG), argh: rows(ARGH), fist: rows(FIST), arms: rows(BOTH_UP), low: rows([...LOW, { ...LOW[0], t: 1 }]), scoop: rows(SCOOP), chalk: rows(CHALK) };
export type Move = keyof typeof ALL;
/** Seconds of a scoop at which the hands are at the ball, and when it is over. */
export const AT_BALL = 0.34, SCOOPED = 0.76;
/** Seconds of a move: when it begins, counted from letting go, and when it is over. */
export const span = (m: Move): [number, number] => [ALL[m][0][0], ALL[m][ALL[m].length - 1][0]];

const T1 = row(), T2 = row();
/** What a body does at `t` seconds. With `legs` the hips, the back and the feet are taken from another moment: a player who does not let go comes down again with the ball still over the head. */
export function take(m: Move, t: number, out: Row, legs = t): Row {
  keyed(ALL[m], t, out);
  if (legs !== t) {
    keyed(ALL[m], legs, T1);
    const dy = T1[HP + 1] - out[HP + 1], dx = T1[HP] - out[HP];
    for (let i = HP; i < BALL; i++) if (i !== FACE && i !== LOOK) out[i] = T1[i];
    out[BALL] += dx; out[BALL + 1] += dy;
    for (const o of [HANDS, HANDS + WIDE]) { out[o + PALM] += dx; out[o + PALM + 1] += dy; }
  }
  for (const o of [HANDS, HANDS + WIDE]) out[o + ON] = max(0, min(1, out[o + ON]));
  return out;
}
/** The ways to wait, and how each goes on: `t` in seconds. Nobody is short of breath who has hardly run. */
export const WAITS = ['reach', 'akimbo', 'rub', 'knees'] as const;
export function waits(m: (typeof WAITS)[number], t: number, out: Row): Row {
  const k = m === 'akimbo' ? 0.5 - 0.5 * cos(min(1, max(0, (t % 7) - 2.6) / 0.9) * Math.PI) * (t % 14 < 7 ? 1 : -1) : m === 'knees' ? 0.5 + 0.5 * sin(t * 3.9) : m === 'rub' ? (t % 3.4 < 1.9 ? 0.5 + 0.5 * sin(t * 19) : 0.5) : 0;
  return take(m, k, out);
}
/** Part of the way from one row to another. */
export function mix(a: Row, b: Row, k: number, out: Row): Row { for (let i = 0; i < SIZE; i++) out[i] = a[i] + (b[i] - a[i]) * k; return out; }
/** Left and right swapped. */
export function mirror(r: Row, out: Row): Row {
  T2.splice(0, SIZE, ...r);
  const z = (i: number) => { out[i] = -T2[i]; };
  for (let i = 0; i < SIZE; i++) out[i] = T2[i];
  z(HP + 2); z(CH); z(CH + 2); z(HH); z(HH + 2); z(FACE); z(BALL + 2);
  for (const s of [0, 1]) {
    const o = 1 - s;
    for (let e = 0; e < 3; e++) out[FT + s * 3 + e] = T2[FT + o * 3 + e] * (e === 2 ? -1 : 1);
    out[TOE + s] = T2[TOE + o]; out[OUT + s] = T2[OUT + o];
    for (let e = 0; e < WIDE; e++) out[HANDS + s * WIDE + e] = T2[HANDS + o * WIDE + e] * (e < 12 && e % 3 === 2 ? -1 : 1);
  }
  return out;
}

/** Numbers of a row by name, for whoever wants to read or change some of them. */
export const at = {
  ball: (r: Row): V3 => [r[BALL], r[BALL + 1], r[BALL + 2]],
  setBall(r: Row, x: number, y: number, z: number) { r[BALL] = x; r[BALL + 1] = y; r[BALL + 2] = z; },
  /** Middle of the hips. */
  hip: (r: Row) => r[HP + 1],
  /** Place of a foot, which side it is, and how high. */
  foot(r: Row, i: 0 | 1, x: number, z: number, y = r[FT + i * 3 + 1], toe = r[TOE + i]) { r[FT + i * 3] = x; r[FT + i * 3 + 1] = y; r[FT + i * 3 + 2] = z; r[TOE + i] = toe; },
  feet: (r: Row, i: 0 | 1): V3 => [r[FT + i * 3], r[FT + i * 3 + 1], r[FT + i * 3 + 2]],
  toe: (r: Row, i: 0 | 1) => r[TOE + i],
  /** Hips and chest tipped to the right, the head with them. */
  tilt(r: Row, a: number) { r[HP + 2] += 0.09 * a; r[HH + 2] += 0.35 * a; r[CH + 2] += a; for (const o of [HANDS, HANDS + WIDE]) { r[o + PALM + 2] += 0.42 * a; } },
  /** Toes that tap: somebody waits. `t` in seconds. */
  tap(r: Row, t: number) { const u = t % 7.3; if (u < 1.35) r[TOE] += 0.3 * Math.abs(sin((u / 0.45) * Math.PI)); },
  look(r: Row, left: number, down: number) { r[FACE] = left; r[LOOK] = down; },
  /** Take a hand off the ball and put its palm there instead. */
  palm(r: Row, i: 0 | 1, p: V3) { const o = HANDS + i * WIDE; for (let e = 0; e < 3; e++) r[o + PALM + e] = p[e]; r[o + ON] = 0; },
  /** The same with everything about it: the way the palm faces, the fingers and the elbow point, how far it is closed. */
  hand(r: Row, i: 0 | 1, p: V3, n: V3, f: V3, e: V3, g: number) { const o = HANDS + i * WIDE; at.palm(r, i, p); for (let j = 0; j < 3; j++) { r[o + FACES + j] = n[j]; r[o + TIPS + j] = f[j]; r[o + ELBOW + j] = e[j]; } r[o + GRIP] = g; },
  /** Is this hand on the ball? 0 to 1. */
  on: (r: Row, i: 0 | 1) => r[HANDS + i * WIDE + ON],
};

// ------------------------------------------------------------ from a row to a pose --
const TRY = new Body(), WISH: Reach = { at: [0, 0, 0] };
/** Fill a sketch from a row. `ball` is where the ball really is, in the frame of the figure: hands that hold it go there, wherever the keys had it. */
export function fill(S: Sketch, r: Row, ball: V3 | null = null): Pose {
  S.rest();
  const p = S.p, y = r[HP + 1], sits = y < 0.7, cy = r[CH], cl = r[CH + 1], cs = r[CH + 2], hy = r[HH], hl = r[HH + 1], hs = r[HH + 2];
  // Heights here are those of the joint; a pose wants it a little lower, and lets legs straighten by themselves.
  const u = max(0, min(1, (y - 0.55) / 0.33));
  S.hip(r[HP], y + 0.01 - 0.032 * u * u * (3 - 2 * u), r[HP + 2]);
  // `trunk` spreads lean and twist over the back. Here hips and chest have their own, so take off what it adds.
  const [h1, h2] = sits ? [0.34, 0.33] : cl < 0 ? [0.3, 0.32] : [0.5, 0.24], t1 = sits ? 0.12 : 0.42, t2 = sits ? 0.4 : 0.26, H = p.hips, M = p.spine, C = p.chest;
  p.lean = cl; p.twist = cy;
  H[0] = hy - cy * t1; H[1] = hl - cl * h1; H[2] = hs;
  M[0] = (hy + cy) / 2 - cy * (t1 + t2) - H[0]; M[1] = (hl + cl) / 2 - cl * (h1 + h2) - H[1] * 0.5; M[2] = (hs + cs) / 2 - H[2] * 0.15;
  C[0] = -M[0]; C[1] = -M[1]; C[2] = cs - M[2];
  p.face = r[FACE]; p.look = (r[LOOK] - cl * 0.35) / 0.6;
  p.shrug[0][0] = p.shrug[1][0] = r[UP];
  for (const i of [0, 1] as const) {
    S.foot(i, r[FT + i * 3], r[FT + i * 3 + 1], r[FT + i * 3 + 2], r[TOE + i], r[OUT + i]);
    const o = HANDS + i * WIDE; S.bend(i, r[o + ELBOW], r[o + ELBOW + 1], r[o + ELBOW + 2]); S.palm(i, r[o + FACES], r[o + FACES + 1], r[o + FACES + 2]); S.tips(i, r[o + TIPS], r[o + TIPS + 1], r[o + TIPS + 2]); p.grip[i] = r[o + GRIP];
    lay(p, i, r, ball);
  }
  solve(TRY, p);
  touch(p);
  return p;
}
const WANT: [V3, V3] = [[0, 0, 0], [0, 0, 0]];
/** Where the palm should be. */
function lay(p: Pose, i: 0 | 1, r: Row, ball: V3 | null) {
  const o = HANDS + i * WIDE, k = r[o + ON], w = WANT[i], h = p.hands[i], l = hypot(r[o + FACES], r[o + FACES + 1], r[o + FACES + 2]) || 1;
  for (let e = 0; e < 3; e++) { const b = ball ? ball[e] : r[BALL + e]; w[e] = r[o + PALM + e] + k * (b - (r[o + FACES + e] / l) * R - r[o + PALM + e]); h[e] = w[e]; }
}
/** `solve` puts the hand near the place it is given; a palm on a ball has to be there to the millimetre. */
function touch(p: Pose) { for (const i of [0, 1] as const) lead(TRY, p, i, WANT[i]); }
/** Bring the palm of a solved body to a place, and the pose with it. */
export function lead(b: Body, p: Pose, i: 0 | 1, w: V3) {
  for (let pass = 0; pass < 2; pass++) {
    const q = palm(b, i), h = p.hands[i];
    let off = 0;
    for (let e = 0; e < 3; e++) { const d = w[e] - q[e]; h[e] += d; off = max(off, Math.abs(d)); }
    if (off < 0.001) break;
    reach(b, i, grab(WISH, p, i));
  }
}
const Q: V3 = [0, 0, 0];
/** The skin of the palm of a solved body, in the frame of the figure. */
export function palm(b: Body, i: 0 | 1, out: V3 = Q): V3 {
  const j = i ? B.handL : B.handR, w = b.w, a = w[j * 4], c = w[j * 4 + 1], d = w[j * 4 + 2], v = w[j * 4 + 3], y = -ALONG, z = i ? OUT_OF : -OUT_OF, tx = 2 * (c * z - d * y), ty = 2 * (0 - a * z), tz = 2 * (a * y);
  out[0] = b.p[j * 3] + v * tx + c * tz - d * ty; out[1] = b.p[j * 3 + 1] + y + v * ty + d * tx - a * tz; out[2] = b.p[j * 3 + 2] + z + v * tz + a * ty - c * tx;
  return out;
}

// ------------------------------------------------------------------- dribbling --
/** Parts of a bounce: the hand pushes the ball down, it falls, comes up again, and the hand takes it in. */
const PUSH_TO = 0.22, DOWN = 0.46, MEET = 0.72;
/** How high it is, from the ground to the top of the hand's way, when it leaves the hand: a dribbling arm never gets straight. */
const LEAVES = 0.82;
/** Height of the ball during one bounce, 0 to 1 of the way from the ground (`low`) to the hand (`high`), at a part `b` of it. The hand has it at 0. */
export function bounce(b: number) {
  const u = b - Math.floor(b), leave = LEAVES, meet = 0.9;
  if (u < PUSH_TO) { const k = u / PUSH_TO; return 1 - (1 - leave) * k * k; } // faster and faster, still in the hand
  if (u < DOWN) { const k = (u - PUSH_TO) / (DOWN - PUSH_TO); return leave * (1 - k * (0.82 + 0.18 * k)); }
  if (u < MEET) { const k = (u - DOWN) / (MEET - DOWN); return meet * k * (1.55 - 0.55 * k); }
  const k = (u - MEET) / (1 - MEET); return meet + (1 - meet) * k * (2 - k);
}
/** An arm that reaches down onto the ball. */
export function arm(p: Pose, i: 0 | 1, palm: V3) { const s = i ? -1 : 1; p.hands[i] = [palm[0], palm[1], palm[2]]; p.palm![i] = [0.08, -1, 0]; p.tips![i] = [0.96, 0.04, -0.12 * s]; p.bend![i] = [-0.95, 0.15, 0.5 * s]; const g: [number, number] = [p.grip?.[0] ?? 0.3, p.grip?.[1] ?? 0.3]; g[i] = 0.1; p.grip = g; }
/** Where somebody dribbles, in front of the feet and to the side of the hand: ahead, height of the top, right. The faster, the higher and the farther ahead. */
export function carried(speed: number): V3 { const k = max(0, min(1, (speed - 0.2) / 1.2)), go = k * k * (3 - 2 * k); return [0.4 + (min(7, speed) * 0.014 - 0.03) * go, 0.8 + 0.13 * go, 0.31 - 0.02 * go]; }
/** Is a hand on it? 1 while it pushes or takes the ball in; in between the hand waits a little above. */
export const handed = (b: number) => { const u = b - Math.floor(b); return u < PUSH_TO || u > MEET ? 1 : 0; };
/** The moment of a bounce at which the ball hits the ground. */
export const HIT = DOWN;
/** Height of the hand (as in `bounce`) that goes with the ball: it follows down, stops, and comes back up to meet it. */
export function follow(b: number) {
  const u = b - Math.floor(b);
  if (u < PUSH_TO || u > MEET) return bounce(u);
  const k = (u - PUSH_TO) / (MEET - PUSH_TO), s = k * k * (3 - 2 * k);
  return LEAVES + (0.9 - LEAVES) * s - 0.05 * sin(Math.PI * min(1, k * 1.35)) * (1 - s * 0.6);
}
