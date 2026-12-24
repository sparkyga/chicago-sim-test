/** Key poses for baseball, right-handed, drawn and corrected as film strips on the new body. Start from these numbers; mirror them for left-handers.
 *
 *  Frame of the figure as in src/anim/rig.ts: +x ahead, +y up, +z to its right, metres, degrees. t = 0 is the moment that counts: contact, release, catch.
 *  The batter faces the plate: +x to the plate, the pitcher is at -z, the catcher at +z (as in V1).  Pitchers and fielders face where they throw: +x.
 *    hip            middle of the hips (0.9 is standing)      hy, cy  hips and chest turned to the left      cl, cs  chest leaning ahead, tipped to the right
 *    look           head turned to the left, down (both in the frame of the figure, not of the chest)
 *    R, L           hands (the thing in them, when `bar` is set);  eR, eL the way the elbows point;  pR, pL palms;  gR, gL  0 flat hand .. 1 fist
 *    rf, lf         ball of the foot: [x, z, turned to the left, heel up in degrees, height off the ground]
 *    bat            [x, y, z of the middle between both hands, around, up]: around 0 points to the plate, + to the catcher, - to the pitcher. Where a key with a bat
 *                   also has R, the top hand has let go: a wrist cannot follow the bat round the shoulder, and a one-handed finish looks right
 *  Between keys a smooth curve by time; `snap` runs straight to that key. A foot that carries weight keeps x and z.
 *
 *  To see them: put this folder at `.v2/briefs/w2-baseball/` of a workspace that has tests/tools/strip.mjs and src/anim/solve.ts (from "figure"), then
 *    node tests/tools/strip.mjs $OUT/a.png --sides side,behind,quarter --n 12 --to 1.65 --with .v2/briefs/w2-baseball/moves.ts "js:X.play('swing', A, t - 0.95)"
 *  Names: swing watch overhand underhand catchHigh catchBig dive scoop. Known faults: the left wrist flips at +0.05 of the swing, the arms are stiff 0.09 s after the overhand release. */
import * as THREE from 'three';
import { bat as batShape } from '../../../src/landmarks/wrigley/game/draw';
import type { Pose } from '../../../src/anim/solve';

export type V = [number, number, number];
export interface Key { t: number; hip: V; hy?: number; cy?: number; cl?: number; cs?: number; look?: [number, number]; R?: V; L?: V; eR?: V | null; eL?: V | null; pR?: V | null; pL?: V | null; gR?: number; gL?: number; rf: number[]; lf: number[]; bat?: [number, number, number, number, number]; snap?: boolean }
const D = Math.PI / 180;

/** The swing. The load goes by the pitcher (it begins when the ball leaves the hand), from -0.15 on it goes by the button. */
export const swing: Key[] = [
  { t: -0.95, hip: [-0.05, 0.83, 0.05], hy: -6, cy: -14, cl: 11, look: [74, 2], bat: [0.15, 1.33, 0.27, 122, 57], rf: [0.095, 0.338, -4, 0], lf: [0.144, -0.286, 8, 0] },
  { t: -0.50, hip: [-0.06, 0.84, 0.13], hy: -20, cy: -32, cl: 11, look: [78, 2], bat: [0.11, 1.35, 0.36, 128, 62], rf: [0.095, 0.338, -4, 0], lf: [0.147, -0.14, 0, 24, 0.13] },
  { t: -0.24, hip: [-0.04, 0.81, 0.07], hy: -10, cy: -32, cl: 12, look: [76, 6], bat: [0.09, 1.34, 0.40, 130, 60], rf: [0.095, 0.338, -4, 0], lf: [0.146, -0.459, 22, 12, 0.03] },
  { t: -0.15, hip: [-0.02, 0.80, 0.01], hy: 18, cy: -22, cl: 13, look: [72, 10], bat: [0.12, 1.29, 0.34, 124, 46], rf: [0.095, 0.338, 6, 14], lf: [0.145, -0.514, 34, 0] },
  { t: -0.08, hip: [0.0, 0.80, -0.03], hy: 48, cy: 6, cl: 14, look: [58, 18], bat: [0.22, 1.17, 0.22, 112, 16], rf: [0.095, 0.338, 26, 30], lf: [0.145, -0.514, 34, 0] },
  { t: -0.035, hip: [0.01, 0.81, -0.05], hy: 64, cy: 30, cl: 15, look: [44, 24], bat: [0.35, 1.05, -0.01, 72, -6], rf: [0.095, 0.338, 40, 42], lf: [0.145, -0.514, 34, 0] },
  { t: 0, hip: [0.02, 0.82, -0.07], hy: 74, cy: 47, cl: 15, look: [36, 27], bat: [0.41, 0.97, -0.21, -4, -13], rf: [0.095, 0.338, 50, 50], lf: [0.145, -0.514, 36, 0] },
  { t: 0.032, hip: [0.02, 0.83, -0.08], hy: 80, cy: 68, cl: 13, look: [34, 26], bat: [0.36, 1.0, -0.42, -68, -6], rf: [0.095, 0.338, 56, 55], lf: [0.145, -0.514, 38, 0] },
  { t: 0.075, hip: [0.02, 0.84, -0.09], hy: 84, cy: 90, cl: 9, look: [44, 18], bat: [0.14, 1.16, -0.52, -132, 14], R: [0.24, 1.10, -0.60], rf: [0.095, 0.338, 62, 60], lf: [0.145, -0.514, 38, 0] },
  { t: 0.145, hip: [0.02, 0.86, -0.10], hy: 88, cy: 106, cl: 4, look: [66, 4], bat: [0.0, 1.33, -0.48, -196, 34], R: [0.27, 1.14, -0.50], rf: [0.095, 0.338, 66, 62], lf: [0.145, -0.514, 40, 0] },
  { t: 0.29, hip: [0.02, 0.87, -0.11], hy: 90, cy: 112, cl: 1, look: [80, -4], bat: [-0.08, 1.40, -0.36, -240, 24], R: [0.29, 1.05, -0.42], rf: [0.095, 0.338, 68, 64], lf: [0.145, -0.514, 40, 0] },
  { t: 0.70, hip: [0.02, 0.875, -0.11], hy: 90, cy: 108, cl: 0, look: [84, -9], bat: [-0.09, 1.36, -0.35, -236, 18], R: [0.27, 0.98, -0.36], rf: [0.095, 0.338, 68, 62], lf: [0.145, -0.514, 40, 0] },
];

/** Overhand, from the stretch. The hand lets go 1.25 m ahead of the rubber, 1.7 m up, 0.36 to the right: that is where the ball has to appear. */
export const overhand: Key[] = [
  { t: -1.30, hip: [0.0, 0.89, 0.0], hy: -80, cy: -76, cl: 2, look: [-8, 2], R: [0.03, 1.10, 0.29], L: [0.11, 1.12, 0.28], eR: [-0.7, -1, 0.1], eL: [0.7, -1, 0.1], pR: [-0.3, 0, -1], pL: [0.2, 0, 1], gR: 0.7, gL: 0.6, rf: [0.008, 0.115, -86, 0], lf: [0.259, 0.078, -70, 0] },
  { t: -0.86, hip: [-0.02, 0.90, 0.02], hy: -96, cy: -92, cl: -2, look: [-4, 0], R: [-0.06, 1.16, 0.30], L: [0.02, 1.18, 0.30], eR: [-0.7, -1, 0.1], eL: [0.7, -1, 0.1], pR: [-0.3, 0, -1], pL: [0.2, 0, 1], gR: 0.7, gL: 0.6, rf: [0.008, 0.115, -86, 0], lf: [0.213, 0.376, -80, 30, 0.62] },
  { t: -0.52, hip: [0.18, 0.82, 0.02], hy: -88, cy: -92, cl: -4, look: [0, 0], R: [-0.16, 0.92, 0.20], L: [0.58, 1.20, 0.02], eR: [-0.8, 0.2, 0.3], eL: [0.2, -0.8, 0.4], pR: [0, -1, 0], pL: [0, -1, 0], gR: 0.7, gL: 0.4, rf: [0.008, 0.115, -84, 0], lf: [0.673, 0.111, -60, 10, 0.24] },
  { t: -0.26, hip: [0.52, 0.72, 0.0], hy: -58, cy: -84, cl: -6, look: [0, 0], R: [-0.02, 1.36, 0.24], L: [1.08, 1.32, -0.08], eR: [-0.7, 0.3, 0.6], eL: [0.1, -0.9, -0.3], pR: [-1, 0, 0], pL: [0, -1, 0], gR: 0.7, gL: 0.4, rf: [0.008, 0.115, -70, 26], lf: [1.256, -0.071, -14, -6, 0.02] },
  { t: -0.13, hip: [0.68, 0.71, -0.01], hy: -14, cy: -50, cl: 2, cs: -8, look: [0, 2], R: [0.42, 1.62, 0.44], L: [1.06, 1.20, -0.20], eR: [-0.2, -0.2, 1], eL: [0.1, -0.9, -0.5], pR: [-0.6, 0.6, 0], pL: [0, -1, 0], gR: 0.7, gL: 0.4, rf: [0.008, 0.115, -40, 46], lf: [1.274, -0.088, -6, 0] },
  { t: -0.05, hip: [0.76, 0.73, -0.02], hy: 4, cy: -6, cl: 16, cs: -14, look: [0, 4], R: [0.82, 1.72, 0.52], L: [1.02, 1.06, -0.28], eR: [0.7, -0.1, 0.7], eL: [-0.6, -0.8, -0.5], pR: [0.2, 0.9, 0], pL: [0, -1, 0.3], gR: 0.65, gL: 0.5, rf: [0.111, 0.009, -24, 58], lf: [1.274, -0.088, -4, 0] },
  { t: 0, hip: [0.80, 0.75, -0.02], hy: 8, cy: 14, cl: 26, cs: -16, look: [0, 6], R: [1.25, 1.68, 0.38], L: [0.98, 1.04, -0.30], eR: [0.3, -0.5, 0.8], eL: [-0.8, -0.6, -0.4], pR: [0.9, -0.4, 0], pL: [0, -1, 0.3], gR: 0.4, gL: 0.5, rf: [0.134, 0.004, -16, 62], lf: [1.274, -0.088, -4, 0] },
  { t: 0.09, hip: [0.85, 0.76, -0.02], hy: 14, cy: 38, cl: 40, cs: -10, look: [0, 4], R: [1.50, 1.02, 0.04], L: [0.94, 1.02, -0.32], eR: [0.0, -0.5, 0.9], eL: [-0.9, -0.5, -0.3], pR: [-0.2, -0.9, -0.3], pL: [0, -1, 0.3], gR: 0.3, gL: 0.5, rf: [0.237, 0.059, -10, 70, 0.1], lf: [1.274, -0.088, -4, 0] },
  { t: 0.22, hip: [0.94, 0.77, 0.0], hy: 18, cy: 52, cl: 46, cs: -4, look: [0, 0], R: [1.26, 0.66, -0.26], L: [0.92, 1.06, -0.30], eR: [0.3, 0.1, 0.9], eL: [-0.9, -0.5, -0.3], pR: [-0.6, 0, -0.8], pL: [0, -1, 0.3], gR: 0.3, gL: 0.5, rf: [0.679, 0.2, 0, 60, 0.26], lf: [1.274, -0.088, -4, 0] },
  { t: 0.48, hip: [1.14, 0.80, 0.02], hy: 4, cy: 14, cl: 24, look: [0, 2], R: [1.46, 0.86, 0.14], L: [1.46, 0.92, -0.16], gR: 0.3, gL: 0.5, rf: [1.314, 0.276, -8, 0], lf: [1.274, -0.172, 6, 0] },
  { t: 0.90, hip: [1.16, 0.89, 0.03], hy: 0, cy: 0, cl: 4, look: [0, 2], R: [1.24, 0.90, 0.26], L: [1.26, 0.96, -0.24], gR: 0.25, gL: 0.4, rf: [1.314, 0.236, -8, 0], lf: [1.254, -0.146, 8, 0] },
];
/** Underhand, for the big slow ball: one step, a long arm. Lets go 0.62 m ahead, 0.95 up. A fake is the same up to 0, then the hand keeps the ball and comes back down. */
export const underhand: Key[] = [
  { t: -1.00, hip: [0, 0.90, 0], cl: 3, look: [0, 4], R: [0.30, 1.04, 0.09], L: [0.30, 1.04, -0.07], pR: [0, 0.3, -1], pL: [0, 0.3, 1], gR: 0.3, gL: 0.3, rf: [0.134, 0.126, -8, 0], lf: [0.094, -0.126, 8, 0] },
  { t: -0.62, hip: [0.02, 0.88, 0.02], hy: -14, cy: -26, cl: 6, look: [0, 4], R: [0.02, 0.76, 0.30], L: [0.34, 1.00, -0.12], pR: [0.6, 0.2, -0.6], gR: 0.3, gL: 0.25, rf: [0.134, 0.126, -14, 0], lf: [0.165, -0.107, 4, 10, 0.05] },
  { t: -0.34, hip: [0.10, 0.85, 0.02], hy: -26, cy: -42, cl: 14, look: [0, 2], R: [-0.44, 0.92, 0.34], L: [0.46, 1.02, -0.22], pR: [0.4, -0.6, 0], gR: 0.3, gL: 0.2, rf: [0.134, 0.126, -18, 4], lf: [0.581, -0.1, 0, -10, 0.05] },
  { t: -0.16, hip: [0.26, 0.82, 0.0], hy: -14, cy: -22, cl: 18, look: [0, 2], R: [-0.10, 0.60, 0.32], L: [0.42, 1.04, -0.32], pR: [0.7, 0.5, 0], gR: 0.3, gL: 0.2, rf: [0.134, 0.126, -14, 24], lf: [0.675, -0.104, 2, 0] },
  { t: 0, hip: [0.34, 0.83, 0.0], hy: -2, cy: 0, cl: 12, look: [0, 0], R: [0.62, 0.95, 0.22], L: [0.36, 1.02, -0.36], pR: [0.4, 0.9, 0], gR: 0.2, gL: 0.2, rf: [0.134, 0.126, -10, 38], lf: [0.675, -0.104, 2, 0] },
  { t: 0.16, hip: [0.37, 0.86, 0.0], hy: 2, cy: 10, cl: 4, look: [0, -8], R: [0.70, 1.48, 0.14], L: [0.32, 0.98, -0.34], pR: [-0.6, 0.7, 0], gR: 0.2, gL: 0.2, rf: [0.134, 0.126, -8, 42], lf: [0.675, -0.104, 2, 0] },
  { t: 0.55, hip: [0.44, 0.88, 0.0], hy: 0, cy: 0, cl: 8, look: [0, -4], R: [0.72, 1.06, 0.20], L: [0.72, 1.06, -0.20], pR: [0.3, 0.9, 0], pL: [0.3, 0.9, 0], gR: 0.1, gL: 0.1, rf: [0.533, 0.2, -10, 0], lf: [0.653, -0.2, 10, 0] },
];
/** Glove hand (left) high in front of the face, the other one beside it, then in to the chest. */
export const catchHigh: Key[] = [
  { t: -0.60, hip: [0, 0.88, 0], cl: 4, look: [0, -34], R: [0.30, 1.10, 0.20], L: [0.32, 1.16, -0.18], gR: 0.15, gL: 0.15, rf: [0.162, 0.188, -14, 0], lf: [0.062, -0.188, 14, 0] },
  { t: -0.22, hip: [-0.02, 0.86, 0], cl: -6, look: [0, -44], R: [0.28, 1.62, 0.16], L: [0.30, 1.72, -0.04], pR: [0.5, 0.4, -0.6], pL: [0.8, 0.5, 0.2], gR: 0.1, gL: 0.1, rf: [0.162, 0.188, -14, 0], lf: [0.062, -0.188, 14, 0] },
  { t: 0, hip: [-0.02, 0.88, 0], cl: -8, look: [0, -46], R: [0.24, 1.76, 0.12], L: [0.26, 1.86, -0.03], pR: [0.4, 0.3, -0.8], pL: [0.8, 0.5, 0.2], gR: 0.15, gL: 0.35, rf: [0.162, 0.188, -14, 0], lf: [0.062, -0.188, 14, 0] },
  { t: 0.09, hip: [-0.02, 0.84, 0], cl: -4, look: [0, -30], R: [0.22, 1.62, 0.07], L: [0.22, 1.68, -0.04], pR: [0, 0, -1], pL: [0.5, 0.2, 0.8], gR: 0.4, gL: 0.8, rf: [0.162, 0.188, -14, 0], lf: [0.062, -0.188, 14, 0] },
  { t: 0.34, hip: [0, 0.86, 0], cl: 6, look: [0, 26], R: [0.26, 1.18, 0.05], L: [0.25, 1.18, -0.06], pR: [0, 0, -1], pL: [0.2, 0.3, 0.9], gR: 0.5, gL: 0.8, rf: [0.162, 0.188, -14, 0], lf: [0.062, -0.188, 14, 0] },
  { t: 0.80, hip: [0, 0.90, 0], cl: -2, look: [0, -6], R: [0.10, 0.92, 0.26], L: [0.20, 1.90, -0.24], pL: [1, 0.1, 0], gR: 0.4, gL: 0.8, rf: [0.143, 0.16, -10, 0], lf: [0.083, -0.16, 10, 0] },
];
/** Bare hands, big ball: palms up at the belly, elbows in, the whole body gives. */
export const catchBig: Key[] = [
  { t: -0.50, hip: [0, 0.86, 0], cl: 6, look: [0, -30], R: [0.34, 1.12, 0.14], L: [0.34, 1.12, -0.14], pR: [0.1, 1, -0.2], pL: [0.1, 1, 0.2], gR: 0.05, gL: 0.05, rf: [0.171, 0.232, -16, 0], lf: [0.091, -0.232, 16, 0] },
  { t: 0, hip: [0, 0.84, 0], cl: 6, look: [0, -12], R: [0.38, 1.16, 0.08], L: [0.38, 1.16, -0.08], pR: [0.1, 1, -0.3], pL: [0.1, 1, 0.3], gR: 0.05, gL: 0.05, rf: [0.171, 0.232, -16, 0], lf: [0.091, -0.232, 16, 0] },
  { t: 0.11, hip: [-0.03, 0.76, 0], cl: 16, look: [0, 22], R: [0.27, 0.92, 0.11], L: [0.27, 0.92, -0.11], pR: [0.1, 0.7, -0.7], pL: [0.1, 0.7, 0.7], gR: 0.15, gL: 0.15, rf: [0.171, 0.232, -16, 0], lf: [0.091, -0.232, 16, 0] },
  { t: 0.45, hip: [0, 0.88, 0], cl: 4, look: [0, 10], R: [0.26, 1.10, 0.12], L: [0.26, 1.06, -0.10], pR: [0, 0.2, -1], pL: [0, 0.6, 0.8], gR: 0.15, gL: 0.15, rf: [0.172, 0.204, -12, 0], lf: [0.092, -0.204, 12, 0] },
];
/** Flat out. The body flies 1.7 m: move the figure by `go` metres while it plays. */
export const dive: Key[] = [
  { t: -0.42, hip: [0.0, 0.78, 0], cl: 38, look: [0, -10], R: [0.10, 0.92, 0.32], L: [0.40, 1.00, -0.24], gR: 0.3, gL: 0.2, rf: [0.225, 0.1, 0, 10], lf: [-0.361, -0.09, 0, 50, 0.06] },
  { t: -0.24, hip: [0.10, 0.62, 0], hy: 4, cl: 62, look: [0, -22], R: [0.34, 0.84, 0.30], L: [0.66, 0.92, -0.14], pL: [0.6, -0.6, 0.2], gR: 0.2, gL: 0.1, rf: [-0.281, 0.1, 0, 60], lf: [-0.644, -0.1, 0, 80, 0.2] },
  { t: 0, hip: [0.0, 0.34, 0], cl: 84, look: [0, -34], R: [0.62, 0.30, 0.26], L: [0.98, 0.44, -0.10], pL: [0.3, 0.9, 0.2], pR: [0, -1, 0], gR: 0.1, gL: 0.4, rf: [-0.881, 0.12, 0, 88, 0.22], lf: [-0.921, -0.12, 0, 88, 0.34] },
  { t: 0.14, hip: [0.0, 0.17, 0], cl: 80, look: [0, -30], R: [0.56, 0.08, 0.28], L: [0.92, 0.20, -0.08], pL: [0.2, 1, 0], pR: [0, -1, 0], gR: 0.1, gL: 0.8, rf: [-0.901, 0.12, 0, 88, 0.05], lf: [-0.881, -0.12, 0, 88, 0.2] },
  { t: 0.55, hip: [0.0, 0.15, 0], cl: 72, look: [0, -34], R: [0.44, 0.08, 0.26], L: [0.70, 0.62, -0.16], pL: [1, 0.2, 0], pR: [0, -1, 0], gR: 0.1, gL: 0.8, rf: [-0.901, 0.12, 0, 88, 0], lf: [-0.841, -0.12, 0, 88, 0] },
];
/** Down for a ball on the ground, and up again with it. */
export const scoop: Key[] = [
  { t: -0.45, hip: [0, 0.80, 0], cl: 16, look: [0, 18], R: [0.32, 0.80, 0.20], L: [0.34, 0.80, -0.20], gR: 0.1, gL: 0.1, rf: [0.112, 0.248, -14, 0], lf: [0.212, -0.268, 14, 0] },
  { t: 0, hip: [-0.18, 0.52, 0], hy: 0, cl: 52, look: [0, 34], R: [0.46, 0.22, 0.10], L: [0.48, 0.12, -0.10], pR: [0.3, -0.2, -1], pL: [0.8, 0.5, 0], gR: 0.1, gL: 0.1, rf: [0.111, 0.292, -16, 0], lf: [0.252, -0.308, 14, 0] },
  { t: 0.14, hip: [-0.16, 0.55, 0], cl: 46, look: [0, 30], R: [0.32, 0.42, 0.08], L: [0.32, 0.40, -0.08], pR: [0, 0, -1], pL: [0, 0.2, 1], gR: 0.4, gL: 0.5, rf: [0.111, 0.292, -16, 0], lf: [0.252, -0.308, 14, 0] },
  { t: 0.42, hip: [0.02, 0.84, 0], hy: -30, cy: -40, cl: 6, look: [0, 0], R: [0.12, 1.16, 0.22], L: [0.20, 1.18, 0.08], pR: [0, 0, -1], pL: [0, 0, 1], gR: 0.6, gL: 0.5, rf: [0.074, 0.328, -50, 0], lf: [0.335, -0.18, 0, 0] },
];
/** Gone. The top hand leaves the bat, the bat slides out of the other one (let it fall from `bat` at 0.55), one breath of watching, then the trot. Begins where `swing` ends. */
export const watch: Key[] = [
  { t: 0, hip: [0.02, 0.875, -0.11], hy: 90, cy: 108, look: [84, -9], cl: 0, R: [0.27, 0.98, -0.36], L: [-0.10, 1.34, -0.34], gR: 0.25, gL: 1, rf: [0.095, 0.338, 68, 62], lf: [0.145, -0.514, 40, 0] },
  { t: 0.35, hip: [0.02, 0.89, -0.17], hy: 88, cy: 96, look: [88, -16], cl: -4, R: [0.26, 0.92, -0.32], L: [-0.34, 1.02, -0.34], gR: 0.25, gL: 0.9, rf: [0.095, 0.338, 76, 56], lf: [0.145, -0.514, 52, 0] },
  { t: 0.62, hip: [0.02, 0.90, -0.24], hy: 88, cy: 90, look: [90, -20], cl: -5, R: [0.25, 0.86, -0.30], L: [-0.28, 0.92, -0.32], gR: 0.25, gL: 0.15, rf: [0.131, -0.125, 84, 10], lf: [0.145, -0.514, 70, 0] },
  { t: 1.30, hip: [0.03, 0.905, -0.30], hy: 90, cy: 90, look: [92, -18], cl: -4, R: [0.25, 0.85, -0.30], L: [-0.22, 0.85, -0.33], gR: 0.25, gL: 0.25, rf: [0.132, -0.334, 84, 0], lf: [-0.084, -0.535, 92, 0] },
];

const TABLE: Record<string, Key[]> = { swing, overhand, underhand, catchHigh, catchBig, dive, scoop, watch };
const mix = (K: Key[], t: number, g: (k: Key) => number | undefined): number | undefined => {
  if (t <= K[0].t) return g(K[0]);
  const n = K.length; if (t >= K[n - 1].t) return g(K[n - 1]);
  let i = 0; while (t > K[i + 1].t) i++;
  const a = K[i], b = K[i + 1], p = K[Math.max(0, i - 1)], q = K[Math.min(n - 1, i + 2)], x1 = g(a), x2 = g(b); if (x1 === undefined || x2 === undefined) return x1 ?? x2;
  const h = b.t - a.t, u = (t - a.t) / h; if (b.snap) return x1 + (x2 - x1) * u;
  const m1 = i ? ((x2 - (g(p) ?? x1)) / (b.t - p.t)) * h : 0, m2 = i < n - 2 ? (((g(q) ?? x2) - x1) / (q.t - a.t)) * h : 0, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * x1 + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * x2 + (u3 - u2) * m2;
};
/** The pose of a move at a time. */
export function at(name: string, t: number): { pose: Pose; bat?: { knob: V; way: V } } {
  const K = TABLE[name], n = (f: (k: Key) => number | undefined, d = 0) => mix(K, t, f) ?? d, v = (f: (k: Key) => V | null | undefined): V | null => (K.some((k) => f(k)) ? ([0, 1, 2].map((e) => mix(K, t, (k) => f(k)?.[e]) ?? 0) as V) : null);
  const hy = n((k) => k.hy) * D, cy = n((k) => k.cy) * D, foot = (f: (k: Key) => number[]) => [0, 1, 2, 3, 4].map((e) => n((k) => f(k)[e] ?? 0)), rf = foot((k) => k.rf), lf = foot((k) => k.lf);
  const p: Pose = {
    hip: v((k) => k.hip)!, lean: n((k) => k.cl) * D, twist: cy, hips: [hy - 0.42 * cy, 0, 0], chest: [0, 0, n((k) => k.cs) * D], face: n((k) => k.look?.[0]) * D, look: n((k) => k.look?.[1]) * D / 0.6,
    hands: [[0, 0, 0], [0, 0, 0]], feet: [[0, 0, 0], [0, 0, 0]], toe: [-rf[3] * D, -lf[3] * D], out: [-(rf[2] * D) - 0.1, lf[2] * D - 0.1],
  };
  // From the ball of the foot, which stays where it is while the heel comes up and the foot turns on it, back to the ankle.
  for (const [i, f] of [[0, rf], [1, lf]] as const) { const e = f[3] * D, l = 0.115 * Math.cos(e) - 0.045 * Math.sin(e); p.feet[i] = [f[0] - l * Math.cos(f[2] * D), 0.03 + Math.max(0, f[4]) + 0.115 * Math.sin(e) + 0.045 * Math.cos(e), f[1] + l * Math.sin(f[2] * D)]; }
  const B = K[0].bat ? [0, 1, 2, 3, 4].map((e) => n((k) => k.bat![e])) : null;
  if (B) {
    const a = B[3] * D, u = B[4] * D, c = Math.cos(u), way: V = [c * Math.cos(a), Math.sin(u), c * Math.sin(a)], on = (d: number): V => [B[0] + way[0] * d, B[1] + way[1] * d, B[2] + way[2] * d];
    p.hands = [on(0.045), on(-0.045)]; p.bar = [way, way]; p.grip = [1, 1]; p.bend = [v((k) => k.eR) ?? undefined, v((k) => k.eL) ?? undefined] as never; if (!K.some((k) => k.eR || k.eL)) delete p.bend;
    const from = K.findIndex((k) => k.R); // the first key with the top hand off the bat
    if (from > 0 && t > K[from - 1].t + 0.02) { const F = K.slice(from), a0 = K[from - 1].t + 0.02, k = Math.min(1, (t - a0) / (F[0].t - a0)), q = [0, 1, 2].map((e) => mix(F, t, (o) => o.R![e])!); p.hands[0] = p.hands[0].map((h, e) => h + (q[e] - h) * k) as V; p.bar = [k < 0.5 ? way : null, way]; p.grip = [1 - 0.75 * k, 1]; }
    return { pose: p, bat: { knob: on(-0.115), way } };
  }
  p.hands = [v((k) => k.R)!, v((k) => k.L)!]; const eR = v((k) => k.eR), eL = v((k) => k.eL); if (eR && eL) p.bend = [eR, eL];
  p.palm = [v((k) => k.pR), v((k) => k.pL)]; p.grip = [n((k) => k.gR, 0.25), n((k) => k.gL, 0.25)];
  return { pose: p };
}
/** For the strip tool: put the pose on an avatar, with a bat if there is one. */
let stick: THREE.Mesh | null = null;
export function play(name: string, A: { root: THREE.Object3D; snap(p: Pose): void }, t: number) {
  const q = at(name, t); A.snap(q.pose);
  if (!q.bat) return;
  stick ??= batShape(); if (stick.parent !== A.root) A.root.add(stick);
  stick.position.set(...q.bat.knob); stick.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...q.bat.way).normalize()); stick.updateMatrixWorld(true);
}
