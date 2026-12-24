import * as THREE from 'three';
import { B, type Body } from '../../anim/rig';
import { Keys, type Key } from './keys';

/** How the angler moves, as key poses (keys.ts). `tool` is the rod. `a` says how much the left hand is on the handle of the reel, `b` how much on the butt; the rest is as the key says.
 *  t = 0 is the moment that counts: the line leaves the rod, the hook sets, the fish leaves the hands. */

/** The rod in front, tip a little up: what everything begins and ends with. */
const HOLD: Omit<Key, 't'> = { hip: [-0.02, 0.905, 0], hl: 3, cl: 5, cy: -8, look: [3, -5], R: [0.27, 1.03, 0.17], L: [0.36, 1.0, 0.06], eR: [-0.8, -0.6, 0.3], eL: [-0.5, -0.8, -0.4], rf: [-0.1, 0.14, -14, 0], lf: [0.16, -0.13, 6, 0], tool: [0.87, 0.48, 0.02], a: 1 };
export const hold = new Keys([{ ...HOLD, t: 0 }]);

/** Over the shoulder. While the button is held the rod goes back to -0.22. */
export const cast = new Keys([
  { ...HOLD, t: -1.1 },
  { t: -0.5, hip: [-0.08, 0.895, 0.02], hl: -2, cl: -4, hy: -14, cy: -28, look: [0, 2], R: [0.02, 1.47, 0.29], L: [0.14, 1.26, 0.1], eR: [-0.2, -0.8, 0.6], eL: [0, -0.9, -0.3], rf: [-0.1, 0.14, -20, 0], lf: [0.16, -0.13, 6, 10], tool: [-0.6, 0.79, 0.1], b: 1 },
  { t: -0.22, hip: [-0.09, 0.885, 0.02], hl: -3, cl: -6, hy: -16, cy: -32, look: [0, 2], R: [-0.02, 1.46, 0.31], L: [0.12, 1.28, 0.12], eR: [-0.2, -0.8, 0.6], eL: [0, -0.9, -0.3], rf: [-0.1, 0.14, -20, 0], lf: [0.16, -0.13, 6, 12], tool: [-0.8, 0.59, 0.1], b: 1 },
  { t: -0.09, hip: [0.04, 0.885, 0], hl: 3, cl: 4, hy: 0, cy: -10, look: [0, 4], R: [0.21, 1.58, 0.21], L: [0.22, 1.3, 0.06], eR: [0.1, -0.7, 0.7], eL: [0, -0.9, -0.3], rf: [-0.1, 0.14, -16, 16], lf: [0.16, -0.13, 6, 0], tool: [-0.16, 0.98, 0.04], b: 1 },
  { t: 0, hip: [0.1, 0.885, 0], hl: 7, cl: 11, hy: 6, cy: 6, look: [0, 6], R: [0.5, 1.45, 0.13], L: [0.3, 1.16, 0], eR: [-0.1, -0.9, 0.4], eL: [-0.3, -0.9, -0.3], rf: [-0.1, 0.14, -12, 30], lf: [0.16, -0.13, 6, 0], tool: [0.72, 0.69, 0], b: 1 },
  { t: 0.16, hip: [0.12, 0.885, 0], hl: 9, cl: 14, hy: 6, cy: 6, look: [0, 8], R: [0.6, 1.24, 0.11], L: [0.32, 1.04, -0.04], eR: [-0.4, -0.9, 0.2], eL: [-0.6, -0.8, -0.3], rf: [-0.1, 0.14, -12, 34], lf: [0.16, -0.13, 6, 0], tool: [0.98, 0.18, 0], b: 1 },
  { t: 0.55, hip: [0.08, 0.895, 0], hl: 6, cl: 9, cy: 0, look: [0, 6], R: [0.47, 1.15, 0.13], L: [0.36, 1.02, -0.04], rf: [-0.1, 0.14, -12, 18], lf: [0.16, -0.13, 6, 0], tool: [0.93, 0.36, 0], b: 0.6, a: 0.2 },
  { ...HOLD, t: 1 },
]);

/** It is on: the rod goes up, one sits back into it. Goes on into `pump`. */
export const strike = new Keys([
  { ...HOLD, t: -0.3 },
  { t: 0, hip: [-0.08, 0.875, 0.02], hl: -4, cl: -8, cy: -14, look: [0, -8], R: [0.16, 1.32, 0.21], L: [0.28, 1.24, 0.05], eR: [-0.7, -0.5, 0.6], eL: [-0.3, -0.9, -0.4], rf: [-0.2, 0.16, -26, 0], lf: [0.2, -0.14, 4, 0], tool: [0.26, 0.96, 0], a: 1 },
  { t: 0.14, hip: [-0.12, 0.85, 0.02], hl: -8, cl: -13, cy: -14, look: [0, -10], R: [0.15, 1.36, 0.21], L: [0.28, 1.26, 0.05], eR: [-0.7, -0.5, 0.6], eL: [-0.3, -0.9, -0.4], rf: [-0.2, 0.16, -26, 0], lf: [0.2, -0.14, 4, 0], tool: [0.18, 0.98, 0], a: 1 },
  { t: 0.45, hip: [-0.08, 0.85, 0.02], hl: 0, cl: -2, cy: -10, look: [0, -10], R: [0.28, 1.18, 0.19], L: [0.38, 1.12, 0.04], rf: [-0.2, 0.16, -26, 0], lf: [0.2, -0.14, 4, 0], tool: [0.62, 0.78, 0], a: 1 },
]);

const BRACE = { rf: [-0.22, 0.17, -28, 0], lf: [0.22, -0.15, 4, 0], a: 1 };
const LOW: Omit<Key, 't'> = { hip: [0.02, 0.845, 0], hl: 8, cl: 12, cy: -8, look: [0, -10], R: [0.38, 1.1, 0.17], L: [0.47, 1.05, 0.04], eR: [-0.7, -0.6, 0.4], eL: [-0.5, -0.8, -0.4], ...BRACE, tool: [0.9, 0.42, 0] };
/** Fighting something heavy, over and over: lean back and lift for 1.1 s, then drop the rod and wind. */
export const pump = new Keys([
  { ...LOW, t: 0 },
  { t: 0.5, hip: [-0.06, 0.845, 0.01], hl: -2, cl: -4, cy: -10, look: [0, -10], R: [0.27, 1.21, 0.19], L: [0.37, 1.15, 0.05], eR: [-0.8, -0.5, 0.5], eL: [-0.4, -0.9, -0.4], ...BRACE, tool: [0.62, 0.78, 0] },
  { t: 1.1, hip: [-0.15, 0.835, 0.02], hl: -11, cl: -17, cy: -12, look: [0, -12], R: [0.16, 1.3, 0.21], L: [0.27, 1.23, 0.06], eR: [-0.9, -0.3, 0.6], eL: [-0.3, -0.9, -0.4], ...BRACE, tool: [0.26, 0.97, 0] },
  { t: 1.35, hip: [-0.12, 0.835, 0.02], hl: -8, cl: -12, cy: -12, look: [0, -12], R: [0.18, 1.27, 0.21], L: [0.3, 1.2, 0.06], eR: [-0.9, -0.3, 0.6], eL: [-0.3, -0.9, -0.4], ...BRACE, tool: [0.36, 0.93, 0] },
  { ...LOW, t: 2.4 },
], true);
/** A small one: one stands easy and only the hand turns. */
export const small = new Keys([{ ...HOLD, t: 0, hip: [-0.04, 0.9, 0], hl: 0, cl: 0, look: [0, -10], R: [0.27, 1.1, 0.18], tool: [0.72, 0.69, 0], rf: [-0.14, 0.15, -20, 0], lf: [0.18, -0.13, 5, 0] }]);
/** It runs: the arms go out and the rod bows to the water. */
export const run = new Keys([{ t: 0, hip: [0.05, 0.84, 0], hl: 10, cl: 16, cy: -4, look: [0, -4], R: [0.52, 1.14, 0.15], L: [0.6, 1.06, 0.03], eR: [-0.5, -0.8, 0.4], eL: [-0.4, -0.9, -0.4], ...BRACE, tool: [0.96, 0.27, 0] }]);
/** It jumps: both hands drop and give it line. */
export const bow = new Keys([{ t: 0, hip: [0.07, 0.83, 0], hl: 16, cl: 24, cy: -4, look: [0, 4], R: [0.5, 0.9, 0.16], L: [0.57, 0.86, 0.03], eR: [-0.6, -0.6, 0.5], eL: [-0.5, -0.7, -0.5], ...BRACE, tool: [0.985, 0.08, 0] }]);

/** Down on one knee at the edge: the free hand takes the fish, the other one lays the rod down. It lies there from `LAID` on. */
export const kneel = new Keys([
  { t: 0, hip: [-0.06, 0.85, 0], hl: -2, cl: -2, cy: -10, look: [0, -16], R: [0.18, 1.28, 0.25], L: [0.3, 1.1, 0.02], ...BRACE, a: 0.6, tool: [0.3, 0.95, 0.1] },
  { t: 0.42, hip: [0.02, 0.55, 0.02], hl: 18, cl: 30, cy: 10, look: [6, -44], R: [0.07, 0.96, 0.42], L: [0.56, 0.42, -0.16], eR: [-0.6, -0.3, 0.8], eL: [-0.2, -0.3, -0.9], rf: [-0.3, 0.16, -10, 78], lf: [0.34, -0.15, 4, 0], tool: [0.42, 0.88, 0.2], pL: [0.3, -0.8, 0.5] },
  { t: 0.72, hip: [0.04, 0.48, 0.02], hl: 26, cl: 44, cy: 10, look: [8, -52], R: [0.16, 0.5, 0.45], L: [0.66, 0.12, -0.12], eR: [-0.6, -0.1, 0.8], eL: [-0.2, -0.3, -0.9], rf: [-0.36, 0.16, -8, 86], lf: [0.34, -0.15, 4, 0], tool: [0.94, 0.3, 0.16], pL: [0.2, -0.2, 0.95] },
  { t: 0.95, hip: [0.04, 0.48, 0.02], hl: 26, cl: 45, cy: -4, look: [8, -52], R: [0.2, 0.13, 0.42], L: [0.66, 0.13, -0.12], eR: [-0.5, 0, 0.9], eL: [-0.2, -0.3, -0.9], rf: [-0.36, 0.16, -8, 86], lf: [0.34, -0.15, 4, 0], tool: [0.99, 0.02, 0.1], gR: 0.6, pL: [0.2, -0.2, 0.95] },
]);
export const LAID = 0.86;
const FISH = { pR: [0, 1, -0.25] as [number, number, number], pL: [0, 1, 0.25] as [number, number, number], fR: [0.75, 0, -0.65] as [number, number, number], fL: [0.75, 0, 0.65] as [number, number, number], gR: 0.42, gL: 0.42 };
const SHOW: Omit<Key, 't'> = { hip: [0.01, 0.92, 0.01], hl: -2, cl: -8, cs: 3, look: [0, 6], R: [0.4, 1.14, 0.16], L: [0.4, 1.14, -0.16], eR: [-0.5, -0.8, 0.5], eL: [-0.5, -0.8, -0.5], rf: [-0.04, 0.15, -8, 0], lf: [0.14, -0.15, 8, 0], ...FISH, ball: [0.48, 1.2, 0] };
const DOWN: Omit<Key, 't'> = { hip: [0.04, 0.48, 0.02], hl: 26, cl: 42, cy: 0, look: [0, -50], R: [0.58, 0.2, 0.17], L: [0.6, 0.18, -0.17], eR: [-0.4, -0.4, 0.8], eL: [-0.4, -0.4, -0.8], rf: [-0.36, 0.16, -8, 86], lf: [0.34, -0.15, 4, 0], ...FISH, ball: [0.68, 0.22, 0] };
/** Up with it, across both hands, and out to whoever looks. */
export const lift = new Keys([
  { ...DOWN, t: 0 },
  { t: 0.55, hip: [0.04, 0.74, 0], hl: 14, cl: 18, look: [0, -34], R: [0.38, 0.84, 0.17], L: [0.38, 0.84, -0.17], eR: [-0.6, -0.7, 0.4], eL: [-0.6, -0.7, -0.4], rf: [-0.16, 0.16, -8, 40], lf: [0.26, -0.15, 4, 0], ...FISH, ball: [0.45, 0.89, 0] },
  { ...SHOW, t: 1, cs: 0, cl: -7, look: [0, 2], R: [0.39, 1.12, 0.16], L: [0.39, 1.12, -0.16], ball: [0.47, 1.18, 0] },
  { ...SHOW, t: 1.5 },
]);
export const show = new Keys([{ ...SHOW, t: 0 }]);
/** Back into the water with both hands, a moment to watch it go, and up. The hands open at 0. */
export const letgo = new Keys([
  { ...SHOW, t: -1.05 },
  { ...DOWN, t: -0.35, look: [0, -52] },
  { t: 0, hip: [0.06, 0.46, 0.02], hl: 30, cl: 50, look: [0, -48], R: [0.7, 0.06, 0.13], L: [0.72, 0.06, -0.13], eR: [-0.4, -0.2, 0.8], eL: [-0.4, -0.2, -0.8], rf: [-0.36, 0.16, -8, 86], lf: [0.34, -0.15, 4, 0], ...FISH, ball: [0.84, 0, 0] },
  { t: 0.9, hip: [0.05, 0.47, 0.02], hl: 28, cl: 44, look: [4, -40], R: [0.62, 0.14, 0.18], L: [0.64, 0.14, -0.17], eR: [-0.4, -0.2, 0.8], eL: [-0.4, -0.2, -0.8], rf: [-0.36, 0.16, -8, 86], lf: [0.34, -0.15, 4, 0], ...FISH, gR: 0.2, gL: 0.2, ball: [0.84, -0.1, 0] },
  { t: 1.5, hip: [0.02, 0.52, 0.01], hl: 16, cl: 22, look: [6, -28], R: [0.34, 0.5, 0.17], L: [0.4, 0.52, -0.15], eR: [-0.4, -0.3, 0.8], eL: [-0.4, -0.3, -0.8], rf: [-0.36, 0.16, -8, 86], lf: [0.34, -0.15, 4, 0], pR: [0, -1, 0], pL: [0, -1, 0] },
  { t: 2.2, hip: [0, 0.92, 0], hl: 3, cl: 4, look: [0, -10], R: [0.12, 0.96, 0.27], L: [0.1, 0.96, -0.27], rf: [-0.02, 0.14, -6, 0], lf: [0.1, -0.14, 6, 0] },
]);
const STAND = { rf: [-0.02, 0.14, -8, 0], lf: [0.12, -0.14, 6, 0] };
/** Back into the water in an arc: the hands open at `TOSSED`. */
export const TOSSED = 0.4;
export const heave = new Keys([
  { ...SHOW, t: 0 },
  { ...SHOW, t: 0.2, hip: [-0.04, 0.86, 0], hl: 6, cl: 4, look: [0, -14], R: [0.32, 0.92, 0.16], L: [0.32, 0.92, -0.16], ball: [0.39, 0.98, 0], ...STAND },
  { ...SHOW, t: 0.4, hip: [0.07, 0.885, 0], hl: 8, cl: 17, look: [0, -12], R: [0.62, 1.05, 0.15], L: [0.62, 1.05, -0.15], ball: [0.7, 1.1, 0], ...STAND },
  { ...SHOW, t: 0.5, hip: [0.08, 0.885, 0], hl: 8, cl: 17, look: [0, -16], R: [0.64, 1.12, 0.2], L: [0.64, 1.12, -0.2], gR: 0.1, gL: 0.1, ball: [0.7, 1.1, 0], ...STAND },
  { t: 0.85, hip: [0.02, 0.905, 0], hl: 3, cl: 6, look: [0, -14], R: [0.24, 0.96, 0.27], L: [0.22, 0.95, -0.27], ...STAND },
]);
/** The rod lies on the right. The hand has it at `TAKEN`. */
export const TAKEN = 0.3;
export const pickup = new Keys([
  { t: 0, hip: [0.02, 0.9, 0], hl: 4, cl: 8, look: [-14, -30], R: [0.2, 0.9, 0.3], L: [0.16, 0.93, -0.27], ...STAND, tool: [0.99, 0.03, 0.1], gR: 0.2 },
  { t: 0.3, hip: [-0.02, 0.6, 0.04], hl: 38, cl: 60, cs: 6, look: [-12, -46], R: [0.2, 0.15, 0.42], L: [0.34, 0.5, -0.2], eR: [-0.5, 0.1, 0.9], ...STAND, tool: [0.99, 0.03, 0.1], gR: 0.7 },
  { t: 0.42, hip: [-0.02, 0.62, 0.04], hl: 36, cl: 56, cs: 5, look: [-8, -40], R: [0.2, 0.24, 0.4], L: [0.34, 0.54, -0.18], eR: [-0.5, 0, 0.9], ...STAND, tool: [0.95, 0.3, 0.08] },
  { ...HOLD, t: 0.95 },
]);
/** A small one comes up by the line, into the left hand, and is held out by the lip. */
export const one = new Keys([
  { ...HOLD, t: 0, R: [0.2, 1.24, 0.24], tool: [0.4, 0.92, 0.06], L: [0.44, 1.02, -0.06], a: 0, look: [0, -6], cl: 0, pL: [0.5, 0.2, 0.85], fL: [0.75, 0.6, -0.1], gL: 0.25 },
  { ...HOLD, t: 0.45, hip: [-0.02, 0.915, 0.01], hl: -1, cl: -4, cy: 4, look: [6, 0], R: [0.12, 1.02, 0.33], tool: [0.24, 0.96, 0.14], L: [0.37, 1.36, -0.17], eL: [-0.6, -0.75, -0.55], a: 0, pL: [0.35, -0.15, 0.95], fL: [0.85, 0.4, 0.2], gL: 0.75 },
  { ...HOLD, t: 0.8, hip: [-0.02, 0.915, 0.02], hl: -1, cl: -5, cy: 6, look: [8, 2], R: [0.11, 1.01, 0.34], tool: [0.22, 0.965, 0.14], L: [0.38, 1.35, -0.18], eL: [-0.6, -0.75, -0.55], a: 0, pL: [0.35, -0.15, 0.95], fL: [0.85, 0.4, 0.2], gL: 0.78 },
]);

/** Out over the water, and it drops back in. */
export const drop = new Keys([
  { ...HOLD, t: 0, hip: [-0.02, 0.915, 0.02], hl: -1, cl: -5, cy: 6, look: [8, 2], R: [0.11, 1.01, 0.34], tool: [0.22, 0.965, 0.14], L: [0.38, 1.35, -0.18], eL: [-0.6, -0.75, -0.55], a: 0, pL: [0.35, -0.15, 0.95], fL: [0.85, 0.4, 0.2], gL: 0.78 },
  { ...HOLD, t: 0.2, hip: [-0.03, 0.9, 0.01], hl: 2, cl: 0, cy: 8, look: [4, -14], R: [0.12, 1.0, 0.33], tool: [0.24, 0.96, 0.14], L: [0.3, 1.16, -0.25], eL: [-0.6, -0.75, -0.55], a: 0, pL: [0.35, -0.15, 0.95], fL: [0.9, 0.1, 0.2], gL: 0.78 },
  { ...HOLD, t: 0.4, hip: [0.04, 0.9, 0], hl: 6, cl: 14, cy: -6, look: [0, -22], R: [0.12, 1.0, 0.33], tool: [0.3, 0.95, 0.12], L: [0.64, 1.0, -0.12], eL: [-0.6, -0.75, -0.55], a: 0, pL: [0.1, -0.6, 0.8], fL: [0.95, 0.1, 0.2], gL: 0.05 },
  { ...HOLD, t: 0.8, look: [0, -14] },
]);

const REST: Omit<Key, 't'> = { hip: [-0.36, 0.45, 0], hl: 2, cl: 16, cy: -4, look: [2, -8], R: [0.02, 0.72, 0.19], L: [0.11, 0.7, 0.03], eR: [-0.7, -0.5, 0.6], eL: [-0.6, -0.5, -0.6], rf: [0.14, 0.17, -12, 0], lf: [0.2, -0.17, 10, 0], tool: [0.9, 0.43, 0.02], a: 1 };
/** Down onto the tackle box that stands behind one, the rod stays over the water. Nobody walks for it. */
export const sit = new Keys([
  { ...HOLD, t: 0 },
  { t: 0.45, hip: [-0.2, 0.68, 0], hl: 22, cl: 34, cy: -6, look: [2, -10], R: [0.2, 0.92, 0.19], L: [0.3, 0.9, 0.05], eR: [-0.7, -0.5, 0.6], eL: [-0.6, -0.5, -0.6], rf: [0.06, 0.16, -13, 0], lf: [0.18, -0.15, 8, 0], tool: [0.88, 0.47, 0.02], a: 1 },
  { ...REST, t: 0.85, cl: 22 },
  { ...REST, t: 1.2 },
]);

const SEAT: Omit<Key, 't'> = { hip: [-0.06, 0.47, 0], hl: 6, cl: 24, look: [0, -34], R: [0.32, 0.66, 0.16], L: [0.27, 0.58, -0.15], eR: [-0.5, -0.4, 0.8], eL: [-0.5, -0.4, -0.8], rf: [0.36, 0.19, -10, 0], lf: [0.4, -0.18, 12, 0], tool: [0.94, 0.34, -0.12], pL: [0, -1, 0], fL: [0.85, -0.1, 0.35], gL: 0.2 };
/** On a bucket over a hole 0.62 m ahead: a tap lifts the rod by the wrist. */
export const jig = new Keys([{ ...SEAT, t: 0 }, { ...SEAT, t: 0.1, cl: 22, R: [0.29, 0.73, 0.16], tool: [0.74, 0.67, -0.11] }, { ...SEAT, t: 0.42, R: [0.32, 0.67, 0.16], tool: [0.92, 0.39, -0.12] }, { ...SEAT, t: 0.8 }]);
/** Something is on, straight below. */
export const seated = new Keys([{ ...SEAT, t: 0, hip: [-0.07, 0.475, 0], hl: 0, cl: 8, look: [0, -34], R: [0.3, 0.94, 0.17], L: [0.36, 0.87, 0], tool: [0.72, 0.69, -0.1], pL: undefined, fL: undefined, a: 1 }]);
/** It is under the hole: down to it with the left hand. */
export const reachin = new Keys([
  { ...SEAT, t: 0, R: [0.27, 0.86, 0.26], tool: [0.5, 0.86, 0.1], cl: 14 },
  { ...SEAT, t: 0.45, hip: [-0.02, 0.475, 0], hl: 24, cl: 58, look: [0, -58], R: [0.16, 0.78, 0.45], eR: [-0.7, -0.4, 0.6], tool: [0.2, 0.96, 0.2], L: [0.6, 0.06, 0], eL: [-0.2, -0.2, -0.95], pL: [-0.2, -0.3, 0.9], fL: [0.3, -0.95, 0], gL: 0.5 },
]);

/** Held up, sitting: one hand, or both on the knees. The rod leans on the thigh, or lies on the ice. */
const LIFTED: Omit<Key, 't'> = { ...SEAT, hip: [-0.07, 0.475, 0], hl: 0, cl: 4, look: [6, 0], R: [0.2, 0.74, 0.27], tool: [0.6, 0.79, 0.1], L: [0.42, 1.12, -0.16], eL: [-0.5, -0.8, -0.5], pL: [0.35, -0.15, 0.95], fL: [0.85, 0.4, 0.2], gL: 0.78 };
export const bring = new Keys([{ ...SEAT, t: 0, hl: 20, cl: 48, look: [0, -52], R: [0.16, 0.78, 0.44], eR: [-0.7, -0.4, 0.6], tool: [0.22, 0.96, 0.2], L: [0.6, 0.16, 0], eL: [-0.2, -0.2, -0.95], pL: [-0.2, -0.3, 0.9], fL: [0.3, -0.95, 0], gL: 0.7 }, { ...LIFTED, t: 0.45 }, { ...LIFTED, t: 0.7, L: [0.42, 1.1, -0.16] }]);
const LAP: Omit<Key, 't'> = { ...SEAT, hip: [-0.07, 0.475, 0], hl: 0, cl: 6, look: [0, -10], R: [0.4, 0.88, 0.16], L: [0.4, 0.88, -0.16], eR: [-0.5, -0.7, 0.6], eL: [-0.5, -0.7, -0.6], ...FISH, tool: undefined, ball: [0.47, 0.95, 0] };
export const lap = new Keys([{ ...LAP, t: 0, hl: 22, cl: 52, look: [0, -54], R: [0.56, 0.2, 0.13], L: [0.58, 0.16, -0.12], ball: [0.62, 0.2, 0] }, { ...LAP, t: 0.5 }, { ...LAP, t: 0.8, cl: 4 }]);
/** Back down the hole, with one hand or two. The hands open at `TOSSED`. */
export const dropin = new Keys([{ ...LIFTED, t: 0 }, { ...LIFTED, t: 0.38, hl: 20, cl: 44, look: [0, -52], L: [0.6, 0.24, -0.02], eL: [-0.2, -0.2, -0.95], pL: [-0.2, -0.3, 0.9], fL: [0.3, -0.95, 0], gL: 0.15 }, { ...SEAT, t: 0.8 }]);
export const slip = new Keys([{ ...LAP, t: 0 }, { ...LAP, t: 0.38, hl: 24, cl: 54, look: [0, -56], R: [0.58, 0.2, 0.12], L: [0.6, 0.18, -0.12], gR: 0.15, gL: 0.15, ball: [0.62, 0.14, 0] }, { ...SEAT, t: 0.8 }]);

/** The lure is led round once more at one's feet: rod tip down to the water. */
export const eight = new Keys([{ ...HOLD, t: 0, hip: [0.03, 0.865, 0], hl: 12, cl: 20, cy: -6, look: [0, -34], R: [0.46, 0.98, 0.16], L: [0.4, 0.94, 0], eR: [-0.7, -0.5, 0.5], tool: [0.88, -0.47, 0] }]);

/** Drilling: the left hand holds the top, the right one winds. Two turns in 1.76 s; the drill sinks as the caller lets it. `tool` is left out, the drill stands by itself. */
export const auger = new Keys(Array.from({ length: 17 }, (_, i): Key => {
  const a = (i / 8) * Math.PI * 2, y = 1.04, c = Math.cos(a), s = Math.sin(a);
  return { t: i * 0.11, hip: [-0.1 + 0.015 * c, 0.86, 0.02 * s], hl: 20, cl: 32 + 3 * c, cy: -5 * s, look: [0, -52], R: [0.4 + 0.15 * c, y - 0.24, 0.15 * s], L: [0.38, y, -0.01], eR: [-0.5, -0.1, 0.9], eL: [-0.2, 0.1, -1], rf: [-0.04, 0.27, -20, 0], lf: [0.02, -0.27, 20, 0], pL: [0, -1, 0], fL: [0.9, 0, 0.3], gL: 0.7, pR: [-c * 0.5, -0.2, -s - 0.4], fR: [0.5, -0.5, -0.6], gR: 0.95 };
}), true);

/** Small and dry: a fist at the hip. The rod stays in the other hand's place, so this is for the left one. */
export const yes = new Keys([
  { ...HOLD, t: 0 },
  { ...HOLD, t: 0.18, hip: [-0.02, 0.87, 0], hl: 6, cl: 10, look: [0, -4], L: [0.36, 1.24, -0.16], eL: [-0.4, -0.9, -0.3], a: 0, gL: 1, fL: [0.2, 1, 0] },
  { ...HOLD, t: 0.32, hip: [-0.03, 0.91, -0.01], hl: -2, cl: -3, cy: 6, look: [-4, 4], L: [0.13, 1.06, -0.32], eL: [-1, -0.2, -0.3], a: 0, gL: 1, fL: [0.75, 0.6, 0.15] },
  { ...HOLD, t: 0.7, hip: [-0.03, 0.91, -0.01], hl: 0, cl: 0, cy: 2, look: [-3, 2], L: [0.15, 1.05, -0.31], eL: [-1, -0.2, -0.3], a: 0, gL: 1, fL: [0.75, 0.6, 0.15] },
  { ...HOLD, t: 1.15 },
]);
/** So close: the head goes back, the knees give, the free hand to the head. */
export const no = new Keys([
  { ...HOLD, t: 0 },
  { ...HOLD, t: 0.3, hip: [-0.06, 0.86, 0], hl: 6, cl: 1, cy: -2, look: [0, 18], R: [0.26, 0.96, 0.19], tool: [0.94, 0.3, 0.05], L: [0.09, 1.52, -0.11], eL: [0.35, 0, -1], a: 0, fL: [-0.8, 0.35, 0.5], gL: 0.12 },
  { ...HOLD, t: 0.75, hip: [-0.05, 0.865, 0], hl: 7, cl: 3, cy: -2, look: [0, 12], R: [0.26, 0.96, 0.19], tool: [0.94, 0.28, 0.05], L: [0.1, 1.51, -0.11], eL: [0.4, -0.1, -1], a: 0, fL: [-0.8, 0.35, 0.5], gL: 0.12 },
  { ...HOLD, t: 1.4, look: [0, -14], cl: 7 },
]);

export const MOVES: Record<string, Keys> = { hold, cast, strike, pump, small, run, bow, kneel, lift, show, letgo, heave, pickup, one, drop, sit, jig, seated, reachin, bring, lap, dropin, slip, eight, auger, yes, no };

const F = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), H = new THREE.Quaternion();
/** Put something that runs along +x with its lower side at -y into the right hand: it lies in the fist and points along `dir`, whatever the wrist makes of it. In the frame of the figure. */
export function inHand(b: Body, dir: ArrayLike<number>, at: THREE.Vector3, turn: THREE.Quaternion, i = 0) {
  const h = B.handR; H.fromArray(b.w, h * 4);
  at.set(0.004, -0.064, -0.032).applyQuaternion(H); at.x += b.p[h * 3]; at.y += b.p[h * 3 + 1]; at.z += b.p[h * 3 + 2];
  // Up and over in the plane ahead first, then the little it is off to the side: so the reel stays on the same side of the rod while it goes over the shoulder.
  const x = dir[i], y = dir[i + 1], z = dir[i + 2], el = Math.atan2(y, x);
  turn.setFromAxisAngle(F.set(0, 0, 1), el);
  S.set(x, y, z).normalize(); F.set(Math.cos(el), Math.sin(el), 0);
  turn.premultiply(Q.setFromUnitVectors(F, S));
}
