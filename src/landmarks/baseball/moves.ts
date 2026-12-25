import { Sketch } from '../../anim/modes';
import type { V3 } from '../../anim/rig';
import type { Pose } from '../../anim/solve';

/** How the bodies move in every game with a bat or a glove: key poses made by hand, looked at as film strips from three sides.
 *
 *  Frame of the figure as in anim/rig.ts: +x ahead, +y up, +z to its right, metres, degrees. t = 0 is the moment that counts: contact, release, catch.
 *  All of them are right-handed; `play(..., { left: true })` mirrors them. A batter faces the plate: +x to the plate, the pitcher at -z, the catcher at +z.
 *  Pitchers and fielders face where they throw: +x. See `play` at the end for how to use them. */
type Foot = [x: number, z: number, /** Turned to the left. */ turn: number, /** Heel up. */ heel: number, /** Off the ground. */ up?: number];
/** Whatever a key leaves out goes on from the key before to the next one that has it. */
export interface Key {
  t: number;
  /** Middle of the hips; 0.9 is standing. */
  hip?: V3;
  /** Hips and chest turned to the left; chest leaning ahead, and tipped to the right. */
  hy?: number; cy?: number; cl?: number; cs?: number;
  /** Head turned to the left and down, in the frame of the figure. */
  look?: [number, number];
  /** Hands (the thing in them), the way the elbows point, the way the palms face, and the grip from 0, flat, to 1, a fist. */
  R?: V3; L?: V3; eR?: V3; eL?: V3; pR?: V3; pL?: V3; gR?: number; gL?: number;
  /** Ball of the foot. One that carries weight keeps x and z. */
  rf?: Foot; lf?: Foot;
  /** Middle between both hands on the bat, and the way of the bat: around (0 points to the plate, + to the catcher, - to the pitcher) and up. */
  bat?: [x: number, y: number, z: number, around: number, up: number];
  /** How far the top hand has left the bat for R, and how far its wrist has turned to rest, 0 to 1: a wrist cannot follow the bat round the shoulder. */
  off?: [hand: number, wrist: number];
  /** How the fingers of the right and the left hand lie around the bat: 0 points up, turning like a screw that goes into the barrel. The wrists roll by it. */
  roll?: [right: number, left: number];
  /** Straight to this key, not on a curve. */
  snap?: boolean;
}
const { sin, cos, min, max, asin, hypot, PI } = Math, D = PI / 180;

export const MOVES = {
  /** The swing. Up to -0.15 it goes by the pitch, from then on by the button. */
  swing: [
    { t: -0.95, off: [0, 0], hip: [-0.05, 0.83, 0.05], hy: -6, cy: -14, cl: 11, look: [74, 2], bat: [0.15, 1.33, 0.27, 122, 57], roll: [-14, -60], eR: [-0.43, -0.6, 0.68], eL: [0.58, -0.58, -0.58], rf: [0.095, 0.338, -4, 0], lf: [0.144, -0.286, 8, 0] },
    { t: -0.50, hip: [-0.06, 0.84, 0.13], hy: -20, cy: -32, cl: 11, look: [78, 2], bat: [0.2, 1.34, 0.39, 134, 52], roll: [-16, -61], eR: [-0.51, -0.48, 0.71], eL: [0.01, -0.83, -0.56], rf: [0.095, 0.338, -4, 0], lf: [0.147, -0.14, 0, 24, 0.13] },
    { t: -0.24, hip: [-0.04, 0.81, 0.07], hy: -10, cy: -32, cl: 12, look: [76, 6], bat: [0.19, 1.34, 0.42, 135, 50], roll: [-36, -66], eR: [-0.57, -0.4, 0.72], eL: [0.02, -0.64, -0.77], rf: [0.095, 0.338, -4, 0], lf: [0.146, -0.459, 22, 12, 0.03] },
    { t: -0.15, hip: [-0.02, 0.80, 0.01], hy: 18, cy: -22, cl: 13, look: [72, 10], bat: [0.21, 1.3, 0.33, 131, 36], roll: [-42, -57], eR: [-0.43, -0.72, 0.55], eL: [0.09, -0.66, -0.75], rf: [0.095, 0.338, 6, 14], lf: [0.145, -0.514, 34, 0] },
    { t: -0.08, hip: [0.0, 0.80, -0.03], hy: 48, cy: 6, cl: 14, look: [58, 18], bat: [0.33, 1.21, 0.17, 94, 6], roll: [-62, -36], eR: [-0.45, -0.82, 0.35], eL: [0.05, -0.76, -0.65], rf: [0.095, 0.338, 26, 30], lf: [0.145, -0.514, 34, 0] },
    { t: -0.035, hip: [0.01, 0.81, -0.05], hy: 64, cy: 30, cl: 15, look: [44, 24], bat: [0.49, 0.95, -0.09, 51, 4], roll: [-85, -98], eR: [-0.56, -0.78, 0.27], eL: [-0.72, -0.57, -0.4], rf: [0.095, 0.338, 40, 42], lf: [0.145, -0.514, 34, 0] },
    { t: 0, hip: [0.02, 0.82, -0.07], hy: 74, cy: 47, cl: 15, look: [36, 27], bat: [0.47, 0.87, -0.25, 1, -4], roll: [-84, -152], eR: [-0.48, -0.68, 0.55], eL: [-0.72, -0.29, -0.63], rf: [0.095, 0.338, 50, 50], lf: [0.145, -0.514, 36, 0] },
    { t: 0.032, hip: [0.02, 0.83, -0.08], hy: 80, cy: 68, cl: 13, look: [34, 26], bat: [0.38, 0.96, -0.41, -47, -2], roll: [-113, -192], eR: [0.43, -0.48, 0.76], eL: [-0.4, 0.09, -0.91], rf: [0.095, 0.338, 56, 55], lf: [0.145, -0.514, 38, 0] },
    { t: 0.052, off: [0, 0.03] },
    { t: 0.075, off: [1, 0.18], hip: [0.02, 0.84, -0.09], hy: 84, cy: 90, cl: 9, look: [44, 18], bat: [0.14, 1.15, -0.54, -110, 5], roll: [-179, -259], R: [0.24, 1.10, -0.60], eR: [0.92, -0.34, 0.19], eL: [-0.57, 0.01, -0.82], rf: [0.095, 0.338, 62, 60], lf: [0.145, -0.514, 38, 0] },
    { t: 0.145, hip: [0.02, 0.86, -0.10], hy: 88, cy: 106, cl: 4, look: [66, 4], bat: [0, 1.33, -0.48, -176, 35], roll: [-281, -331], R: [0.27, 1.14, -0.50], eR: [0.76, -0.64, 0.1], eL: [-0.87, -0.17, -0.47], rf: [0.095, 0.338, 66, 62], lf: [0.145, -0.514, 40, 0] },
    { t: 0.19, off: [1, 1] },
    { t: 0.29, hip: [0.02, 0.87, -0.11], hy: 90, cy: 112, cl: 1, look: [80, -4], bat: [-0.08, 1.4, -0.36, -232, 24], roll: [-290, -379], R: [0.29, 1.05, -0.42], eR: [0.7, -0.71, 0.08], eL: [-0.96, -0.29, -0.04], rf: [0.095, 0.338, 68, 64], lf: [0.145, -0.514, 40, 0] },
    { t: 0.70, hip: [0.02, 0.875, -0.11], hy: 90, cy: 108, cl: 0, look: [84, -9], bat: [-0.09, 1.36, -0.35, -236, 18], roll: [-262, -391], R: [0.27, 0.98, -0.36], eR: [0.7, -0.7, 0.09], eL: [-0.94, -0.33, 0], rf: [0.095, 0.338, 68, 62], lf: [0.145, -0.514, 40, 0] },
  ],
  /** Back into the box after a swing: the bat comes down in front, taps the plate, and goes up again. Begins where `swing` ends. */
  reset: [
    { t: 0, off: [1, 1], R: [0.27, 0.98, -0.36], hip: [0.02, 0.875, -0.11], hy: 90, cy: 108, cl: 0, look: [84, -9], bat: [-0.09, 1.36, -0.35, -236, 18], roll: [-262, -391], eR: [0.7, -0.7, 0.09], eL: [-0.94, -0.33, 0], rf: [0.095, 0.338, 68, 62], lf: [0.145, -0.514, 40, 0] },
    { t: 0.10, off: [1, 1] },
    { t: 0.26, R: [0.24, 1.18, -0.46], hip: [0.03, 0.88, -0.08], hy: 70, cy: 74, cl: 3, look: [60, 8], bat: [0.16, 1.24, -0.42, -130, 62], roll: [-262, -380], eR: [0.2, -1, 0.1], eL: [-0.6, -0.8, 0], rf: [0.095, 0.338, 48, 34], lf: [0.145, -0.514, 34, 0] },
    { t: 0.38, off: [0, 0] },
    { t: 0.52, hip: [0.0, 0.87, -0.02], hy: 26, cy: 20, cl: 12, look: [22, 34], bat: [0.40, 1.06, -0.12, -40, 24], roll: [-180, -200], eR: [-0.5, -1, 0.3], eL: [-0.2, -1, -0.4], rf: [0.095, 0.338, 8, 4], lf: [0.146, -0.42, 20, 14, 0.05] },
    { t: 0.76, hip: [-0.02, 0.85, 0.02], hy: 4, cy: 0, cl: 20, look: [14, 46], bat: [0.42, 0.93, 0.0, 2, -46], roll: [-95, -95], eR: [-0.6, -0.9, 0.4], eL: [0, -1, -0.5], rf: [0.095, 0.338, -4, 0], lf: [0.144, -0.286, 8, 0] },
    { t: 0.90, hip: [-0.02, 0.85, 0.02], hy: 2, cy: -2, cl: 18, look: [24, 36], bat: [0.42, 0.95, 0.01, 6, -42], roll: [-90, -90], eR: [-0.6, -0.9, 0.4], eL: [0.05, -1, -0.5], rf: [0.095, 0.338, -4, 0], lf: [0.144, -0.286, 8, 0] },
    { t: 1.16, hip: [-0.04, 0.84, 0.04], hy: -4, cy: -10, cl: 13, look: [62, 10], bat: [0.28, 1.20, 0.17, 74, 34], roll: [-50, -70], eR: [-0.5, -0.8, 0.6], eL: [0.4, -0.8, -0.55], rf: [0.095, 0.338, -4, 0], lf: [0.144, -0.286, 8, 0] },
    { t: 1.42, hip: [-0.05, 0.83, 0.05], hy: -6, cy: -14, cl: 11, look: [74, 2], bat: [0.15, 1.33, 0.27, 122, 57], roll: [-14, -60], eR: [-0.43, -0.6, 0.68], eL: [0.58, -0.58, -0.58], rf: [0.095, 0.338, -4, 0], lf: [0.144, -0.286, 8, 0] },
  ],
  /** Nothing but air: the swing takes the body along, the back foot has to follow. Goes on from `swing` at 0.20. */
  stumble: [
    { t: 0.20, off: [1, 1], hip: [0.02, 0.866, -0.105], hy: 89, cy: 110, cl: 2, look: [73, 0], bat: [-0.05, 1.38, -0.41, -206, 29], roll: [-286, -356], R: [0.28, 1.10, -0.46], eR: [0.74, -0.68, 0.1], eL: [-0.93, -0.24, -0.2], rf: [0.095, 0.338, 67, 63], lf: [0.145, -0.514, 40, 0] },
    { t: 0.36, hip: [0.08, 0.80, -0.21], hy: 118, cy: 146, cl: 12, cs: 9, look: [98, 20], bat: [-0.22, 1.30, -0.20, -246, 10], roll: [-270, -409], R: [0.24, 1.18, -0.62], eR: [0.6, -0.6, -0.5], eL: [-0.79, -0.46, 0.45], rf: [0.22, 0.02, 110, 26, 0.13], lf: [0.145, -0.514, 58, 8] },
    { t: 0.52, hip: [0.12, 0.76, -0.40], hy: 136, cy: 168, cl: 20, cs: 14, look: [112, 26], bat: [-0.34, 1.12, -0.08, -262, -4], roll: [-255, -472], R: [0.10, 1.20, -0.86], eR: [0.5, -0.6, -0.6], eL: [-0.82, -0.43, 0.66], rf: [0.17, -0.70, 132, 0], lf: [0.145, -0.514, 84, 22] },
    { t: 0.72, hip: [0.10, 0.80, -0.58], hy: 128, cy: 142, cl: 14, cs: 5, look: [104, 16], bat: [-0.30, 0.98, -0.34, -250, -22], roll: [-262, -427], R: [0.20, 1.06, -0.98], eR: [0.6, -0.7, -0.3], eL: [-0.88, -0.46, 0.38], rf: [0.17, -0.70, 126, 0], lf: [0.02, -0.72, 104, 14, 0.07] },
    { t: 0.98, hip: [0.02, 0.88, -0.66], hy: 108, cy: 110, cl: 5, look: [90, 14], bat: [-0.26, 0.92, -0.62, -236, -34], roll: [-300, -373], R: [0.24, 0.90, -0.88], eR: [0.7, -0.7, 0], eL: [-0.91, -0.4, 0.09], rf: [0.17, -0.70, 118, 0], lf: [-0.13, -0.74, 98, 0] },
    { t: 1.45, hip: [0.02, 0.90, -0.68], hy: 98, cy: 96, cl: 3, look: [70, 24], bat: [-0.24, 0.90, -0.66, -232, -38], roll: [-330, -362], R: [0.25, 0.87, -0.78], eR: [0.7, -0.7, 0], eL: [-0.9, -0.4, 0.1], rf: [0.17, -0.70, 118, 0], lf: [-0.13, -0.74, 98, 0] },
  ],
  /** A tenth of a second off, and all of it in the swing: once round and down on the seat of the trousers. Goes on from `swing` at 0.20. */
  sit: [
    { t: 0.20, off: [1, 1], hip: [0.02, 0.866, -0.105], hy: 89, cy: 110, cl: 2, look: [73, 0], bat: [-0.05, 1.38, -0.41, -206, 29], roll: [-286, -356], R: [0.28, 1.10, -0.46], eR: [0.74, -0.68, 0.1], eL: [-0.93, -0.24, -0.2], rf: [0.095, 0.338, 67, 63], lf: [0.145, -0.514, 40, 0] },
    { t: 0.38, hip: [0.0, 0.72, -0.16], hy: 118, cy: 150, cl: -8, cs: 12, look: [110, -4], bat: [-0.30, 1.30, -0.12, -250, 26], roll: [-290, -431], R: [0.20, 1.34, -0.52], eR: [0.7, -0.3, 0.3], eL: [-0.81, -0.22, 0.54], rf: [0.20, 0.0, 96, 20, 0.12], lf: [0.145, -0.514, 70, 24] },
    { t: 0.56, hip: [-0.02, 0.42, -0.02], hy: 128, cy: 138, cl: -20, cs: 4, look: [118, 4], bat: [-0.44, 1.05, 0.16, -276, 34], roll: [-290, -466], R: [0.26, 1.08, -0.28], eR: [0.8, 0.1, 0.5], eL: [-0.74, 0.15, 0.56], rf: [0.10, -0.46, 118, -16, 0.10], lf: [-0.10, -0.56, 112, -10, 0.03] },
    { t: 0.70, hip: [-0.02, 0.14, 0.10], hy: 122, cy: 124, cl: -14, look: [112, 18], bat: [-0.48, 0.52, 0.22, -262, -10], roll: [-200, -424], R: [0.22, 0.32, 0.26], eR: [0.8, 0.2, 0.5], eL: [-0.69, 0.15, 0.6], rf: [0.16, -0.60, 112, -30, 0.09], lf: [-0.16, -0.62, 122, -26, 0.06] },
    { t: 0.86, hip: [-0.02, 0.115, 0.10], hy: 118, cy: 116, cl: -20, look: [100, 6], bat: [-0.46, 0.22, 0.16, -250, -6], roll: [-150, -368], R: [0.26, 0.09, 0.34], eR: [0.8, 0.3, 0.4], eL: [-0.69, 0.2, 0.36], rf: [0.17, -0.58, 110, -24], lf: [-0.17, -0.60, 124, -22] },
    { t: 1.50, hip: [-0.02, 0.115, 0.10], hy: 116, cy: 110, cl: -16, look: [84, 12], bat: [-0.46, 0.20, 0.14, -248, -6], roll: [-140, -369], R: [0.26, 0.08, 0.34], eR: [0.8, 0.3, 0.4], eL: [-0.75, 0.39, 0.43], rf: [0.17, -0.58, 110, -24], lf: [-0.17, -0.60, 124, -22] },
    // Up again, a hand on the ground first.
    { t: 1.85, hip: [0.0, 0.30, -0.10], hy: 108, cy: 100, cl: 34, look: [92, 24], bat: [-0.40, 0.42, -0.30, -226, 10], roll: [-165, -412], R: [0.26, 0.12, 0.20], eR: [0.8, 0.3, 0.4], eL: [-0.91, -0.09, 0.33], rf: [0.17, -0.40, 108, 0], lf: [-0.10, -0.38, 104, 0] },
    { t: 2.20, hip: [0.02, 0.74, -0.36], hy: 98, cy: 92, cl: 30, look: [88, 16], bat: [-0.24, 0.78, -0.62, -222, -20], roll: [-262, -410], R: [0.26, 0.72, -0.62], eR: [0.8, -0.2, 0.4], eL: [-0.87, -0.22, 0.46], rf: [0.17, -0.40, 108, 0], lf: [-0.10, -0.38, 100, 0] },
    { t: 2.60, hip: [0.02, 0.90, -0.68], hy: 98, cy: 96, cl: 3, look: [70, 24], bat: [-0.24, 0.90, -0.66, -232, -38], roll: [-330, -362], R: [0.25, 0.87, -0.78], eR: [0.7, -0.7, 0], eL: [-0.9, -0.4, 0.1], rf: [0.17, -0.70, 118, 0], lf: [-0.13, -0.74, 98, 0] },
  ],
  /** From the end of `stumble` or `sit` back into the box, two steps, and the bat up again. */
  back: [
    { t: 0, off: [1, 1], hip: [0.02, 0.90, -0.68], hy: 98, cy: 96, cl: 3, look: [70, 24], bat: [-0.24, 0.90, -0.66, -232, -38], roll: [-330, -362], R: [0.25, 0.87, -0.78], eR: [0.7, -0.7, 0], eL: [-0.9, -0.4, 0.1], rf: [0.17, -0.70, 118, 0], lf: [-0.13, -0.74, 98, 0] },
    { t: 0.30, off: [1, 1], hip: [0.02, 0.88, -0.50], hy: 70, cy: 60, cl: 6, look: [50, 26], bat: [0.0, 0.98, -0.62, -150, -20], roll: [-300, -328], R: [0.30, 0.95, -0.46], eR: [0.2, -1, 0.2], eL: [-0.9, -0.56, 0.07], rf: [0.10, -0.20, 60, 30, 0.10], lf: [-0.13, -0.74, 90, 0] },
    { t: 0.52, off: [0.7, 0.6], hip: [0.0, 0.87, -0.22], hy: 40, cy: 30, cl: 10, look: [30, 34], bat: [0.28, 1.02, -0.34, -60, 0], roll: [-200, -275], R: [0.34, 1.02, -0.24], eR: [-0.4, -1, 0.3], eL: [-0.38, -0.93, -0.29], rf: [0.095, 0.338, 10, 0], lf: [-0.10, -0.70, 60, 26, 0.03] },
    { t: 0.78, off: [0, 0], hip: [-0.02, 0.85, 0.0], hy: 8, cy: 2, cl: 18, look: [14, 44], bat: [0.42, 0.94, -0.02, 0, -40], roll: [-98, -114], eR: [-0.6, -0.9, 0.4], eL: [-0.03, -1.03, -0.45], rf: [0.095, 0.338, -4, 0], lf: [0.08, -0.38, 20, 14, 0.06] },
    { t: 0.94, hip: [-0.02, 0.85, 0.02], hy: 2, cy: -2, cl: 18, look: [24, 36], bat: [0.42, 0.95, 0.01, 6, -42], roll: [-90, -90], eR: [-0.6, -0.9, 0.4], eL: [0.05, -1, -0.5], rf: [0.095, 0.338, -4, 0], lf: [0.144, -0.286, 8, 0] },
    { t: 1.20, hip: [-0.04, 0.84, 0.04], hy: -4, cy: -10, cl: 13, look: [62, 10], bat: [0.28, 1.20, 0.17, 74, 34], roll: [-50, -70], eR: [-0.5, -0.8, 0.6], eL: [0.4, -0.8, -0.55], rf: [0.095, 0.338, -4, 0], lf: [0.144, -0.286, 8, 0] },
    { t: 1.46, hip: [-0.05, 0.83, 0.05], hy: -6, cy: -14, cl: 11, look: [74, 2], bat: [0.15, 1.33, 0.27, 122, 57], roll: [-14, -60], eR: [-0.43, -0.6, 0.68], eL: [0.58, -0.58, -0.58], rf: [0.095, 0.338, -4, 0], lf: [0.144, -0.286, 8, 0] },
  ],
  /** Overhand, from the stretch. */
  overhand: [
    { t: -1.30, hip: [0.0, 0.89, 0.0], hy: -80, cy: -76, cl: 2, look: [-8, 2], R: [0.03, 1.10, 0.29], L: [0.11, 1.12, 0.28], eR: [-0.7, -1, 0.1], eL: [0.7, -1, 0.1], pL: [0.2, 0, 1], gR: 0.7, gL: 0.6, rf: [0.008, 0.115, -86, 0], lf: [0.259, 0.078, -70, 0] },
    { t: -0.86, hip: [-0.02, 0.90, 0.02], hy: -96, cy: -92, cl: -2, look: [-4, 0], R: [-0.06, 1.16, 0.30], L: [0.02, 1.18, 0.30], eR: [-0.7, -1, 0.1], eL: [0.7, -1, 0.1], pL: [0.2, 0, 1], gR: 0.7, gL: 0.6, rf: [0.008, 0.115, -86, 0], lf: [0.213, 0.376, -80, 30, 0.62] },
    { t: -0.52, hip: [0.18, 0.82, 0.02], hy: -88, cy: -92, cl: -4, look: [0, 0], R: [-0.16, 0.92, 0.20], L: [0.58, 1.20, 0.02], eR: [-0.65, -0.35, -0.6], eL: [0.2, -0.8, 0.4], pL: [0, -1, 0], gR: 0.7, gL: 0.4, rf: [0.008, 0.115, -84, 0], lf: [0.673, 0.111, -60, 10, 0.24] },
    { t: -0.42, R: [-0.29, 0.83, 0.10], eR: [-0.2, -0.45, -0.85], gR: 0.7 },
    { t: -0.33, R: [-0.25, 0.94, 0.13], eR: [-0.09, -0.46, -0.88], gR: 0.7 },
    { t: -0.26, hip: [0.52, 0.72, 0.0], hy: -58, cy: -84, cl: -6, look: [0, 0], L: [1.08, 1.32, -0.08], eL: [0.1, -0.9, -0.3], pL: [0, -1, 0], gL: 0.4, rf: [0.008, 0.115, -70, 26], lf: [1.256, -0.071, -14, -6, 0.02] },
    { t: -0.25, R: [-0.08, 1.22, 0.19], eR: [-0.45, -0.58, -0.68], gR: 0.7 },
    { t: -0.18, R: [0.18, 1.46, 0.05], eR: [-0.75, -0.65, 0.1], gR: 0.7 },
    { t: -0.13, hip: [0.68, 0.71, -0.01], hy: -14, cy: -50, cl: -2, cs: -14, look: [0, 2], L: [1.06, 1.20, -0.20], eL: [0.1, -0.9, -0.5], pL: [0, -1, 0], gL: 0.4, rf: [0.008, 0.115, -40, 46], lf: [1.274, -0.088, -6, 0] },
    { t: -0.12, R: [0.31, 1.39, 0.02], eR: [-0.52, -0.31, 0.8], gR: 0.7 },
    { t: -0.075, R: [0.4, 1.42, 0.1], eR: [0.24, 0.13, 0.96], gR: 0.7 },
    { t: -0.05, hip: [0.75, 0.75, -0.02], hy: 4, cy: -6, cl: 6, cs: -28, look: [0, 4], L: [1.02, 1.06, -0.28], eL: [-0.6, -0.8, -0.5], pL: [0, -1, 0.3], gL: 0.5, rf: [0.111, 0.009, -24, 58], lf: [1.274, -0.088, -4, 0] },
    { t: -0.045, R: [0.55, 1.5, 0.21], eR: [0.72, 0.15, 0.68], gR: 0.68 },
    { t: -0.022, R: [0.81, 1.62, 0.21], eR: [0.74, -0.21, 0.64], gR: 0.6 },
    { t: -0.008, R: [1.05, 1.62, 0.22], eR: [0.47, -0.47, 0.75], gR: 0.5 },
    { t: 0, R: [1.16, 1.56, 0.24], eR: [0.19, -0.54, 0.82], gR: 0.4, hip: [0.79, 0.785, -0.02], hy: 8, cy: 12, cl: 14, cs: -33, look: [0, 6], L: [0.98, 1.04, -0.30], eL: [-0.8, -0.6, -0.4], pL: [0, -1, 0.3], gL: 0.5, rf: [0.134, 0.004, -16, 62], lf: [1.274, -0.088, -4, 0] },
    { t: 0.016, R: [1.37, 1.37, 0.29], eR: [-0.44, -0.23, 0.87], gR: 0.3 },
    { t: 0.04, R: [1.53, 1.01, 0.27], eR: [-0.31, 0.44, 0.84], gR: 0.3 },
    { t: 0.075, R: [1.47, 0.7, 0.03], eR: [-0.06, -0.14, 0.99], gR: 0.3 },
    { t: 0.09, hip: [0.85, 0.76, -0.02], hy: 14, cy: 38, cl: 38, cs: -22, look: [0, 4], L: [0.94, 1.02, -0.32], eL: [-0.9, -0.5, -0.3], pL: [0, -1, 0.3], gL: 0.5, rf: [0.237, 0.059, -10, 70, 0.1], lf: [1.274, -0.088, -4, 0] },
    { t: 0.12, R: [1.41, 0.62, -0.13], eR: [-0.72, -0.2, 0.6], gR: 0.3 },
    { t: 0.19, R: [1.34, 0.64, -0.25], eR: [-0.92, 0.05, 0.25], gR: 0.3 },
    { t: 0.22, hip: [0.94, 0.77, 0.0], hy: 18, cy: 52, cl: 46, cs: -6, look: [0, 0], R: [1.29, 0.65, -0.26], L: [0.92, 1.06, -0.30], eR: [-0.9, 0.05, 0.3], eL: [-0.9, -0.5, -0.3], pL: [0, -1, 0.3], gR: 0.3, gL: 0.5, rf: [0.679, 0.2, 0, 60, 0.26], lf: [1.274, -0.088, -4, 0] },
    { t: 0.48, hip: [1.14, 0.80, 0.02], hy: 4, cy: 14, cl: 24, look: [0, 2], R: [1.46, 0.86, 0.14], L: [1.46, 0.92, -0.16], eR: [-0.8, -0.4, 0.5], eL: [-0.8, -0.4, -0.5], gR: 0.3, gL: 0.5, rf: [1.314, 0.276, -8, 0], lf: [1.274, -0.172, 6, 0] },
    { t: 0.90, hip: [1.16, 0.89, 0.03], hy: 0, cy: 0, cl: 4, look: [0, 2], R: [1.24, 0.90, 0.26], L: [1.26, 0.96, -0.24], eR: [-1, -0.3, 0.3], eL: [-1, -0.3, -0.3], gR: 0.25, gL: 0.4, rf: [1.314, 0.236, -8, 0], lf: [1.254, -0.146, 8, 0] },
  ],
  /** From the end of `overhand` back to the rubber, three small steps, and set for the next one. Ends where `overhand` begins. */
  stepback: [
    { t: 0, hip: [1.16, 0.89, 0.03], hy: 0, cy: 0, cl: 4, look: [0, 2], R: [1.24, 0.90, 0.26], L: [1.26, 0.96, -0.24], eR: [-1, -0.3, 0.3], eL: [-1, -0.3, -0.3], gR: 0.25, gL: 0.4, rf: [1.314, 0.236, -8, 0], lf: [1.254, -0.146, 8, 0] },
    { t: 0.22, hip: [1.00, 0.875, -0.02], hy: -4, cy: -2, cl: 5, look: [0, 2], R: [1.06, 0.89, 0.27], L: [1.14, 0.95, -0.28], rf: [0.98, 0.22, -12, 14, 0.07], lf: [1.254, -0.146, 8, 0] },
    { t: 0.42, hip: [0.80, 0.875, 0.05], hy: -14, cy: -8, cl: 4, look: [0, 2], R: [0.84, 0.90, 0.33], L: [0.98, 0.97, -0.20], pL: [0.21, 0.02, 1.01], rf: [0.62, 0.20, -26, 0], lf: [1.254, -0.146, 0, 20] },
    { t: 0.64, hip: [0.58, 0.87, 0.10], hy: -38, cy: -30, cl: 3, look: [-2, 2], R: [0.56, 0.95, 0.38], L: [0.78, 1.02, 0.0], eL: [-0.62, -0.44, -0.54], pL: [0.33, -0.36, 0.78], rf: [0.62, 0.20, -40, 0], lf: [0.70, -0.04, -34, 14, 0.06] },
    { t: 0.84, hip: [0.34, 0.875, 0.06], hy: -60, cy: -56, cl: 3, look: [-6, 2], R: [0.32, 1.02, 0.34], L: [0.44, 1.07, 0.20], eR: [-0.7, -1, 0.1], eL: [0.11, -0.99, -0.2], pL: [-0.15, -0.27, 0.91], gR: 0.6, gL: 0.5, rf: [0.62, 0.20, -58, 22], lf: [0.259, 0.078, -58, 0] },
    { t: 1.04, hip: [0.14, 0.88, -0.01], hy: -74, cy: -72, cl: 2, look: [-8, 2], R: [0.14, 1.07, 0.29], L: [0.22, 1.10, 0.27], pL: [0.22, 0.01, 0.97], rf: [0.28, 0.12, -78, 14, 0.06], lf: [0.259, 0.078, -70, 0] },
    { t: 1.24, hip: [0.0, 0.89, 0.0], hy: -80, cy: -76, cl: 2, look: [-8, 2], R: [0.03, 1.10, 0.29], L: [0.11, 1.12, 0.28], eR: [-0.7, -1, 0.1], eL: [0.7, -1, 0.1], pL: [0.2, 0, 1], gR: 0.7, gL: 0.6, rf: [0.008, 0.115, -86, 0], lf: [0.259, 0.078, -70, 0] },
  ],
  /** Underhand, for the big slow ball: one step, a long arm. A fake is the same up to 0, then the hand keeps the ball and comes back down. */
  underhand: [
    { t: -1.00, hip: [0, 0.90, 0], cl: 3, look: [0, 4], R: [0.30, 1.04, 0.09], L: [0.30, 1.04, -0.07], pR: [0, 0.3, -1], pL: [0, 0.3, 1], gR: 0.3, gL: 0.3, rf: [0.134, 0.126, -8, 0], lf: [0.094, -0.126, 8, 0] },
    { t: -0.62, hip: [0.02, 0.88, 0.02], hy: -14, cy: -26, cl: 6, look: [0, 4], R: [0.02, 0.76, 0.30], L: [0.34, 1.00, -0.12], pR: [0.6, 0.2, -0.6], gR: 0.3, gL: 0.25, rf: [0.134, 0.126, -14, 0], lf: [0.165, -0.107, 4, 10, 0.05] },
    { t: -0.34, hip: [0.10, 0.85, 0.02], hy: -26, cy: -42, cl: 14, look: [0, 2], R: [-0.44, 0.92, 0.34], L: [0.46, 1.02, -0.22], pR: [0.4, -0.6, 0], gR: 0.3, gL: 0.2, rf: [0.134, 0.126, -18, 4], lf: [0.581, -0.1, 0, -10, 0.05] },
    { t: -0.16, hip: [0.26, 0.82, 0.0], hy: -14, cy: -22, cl: 18, look: [0, 2], R: [-0.10, 0.60, 0.32], L: [0.42, 1.04, -0.32], pR: [0.7, 0.5, 0], gR: 0.3, gL: 0.2, rf: [0.134, 0.126, -14, 24], lf: [0.675, -0.104, 2, 0] },
    { t: 0, hip: [0.34, 0.83, 0.0], hy: -2, cy: 0, cl: 12, look: [0, 0], R: [0.62, 0.95, 0.22], L: [0.36, 1.02, -0.36], pR: [0.4, 0.9, 0], gR: 0.2, gL: 0.2, rf: [0.134, 0.126, -10, 38], lf: [0.675, -0.104, 2, 0] },
    { t: 0.16, hip: [0.37, 0.86, 0.0], hy: 2, cy: 10, cl: 4, look: [0, -8], R: [0.70, 1.48, 0.14], L: [0.32, 0.98, -0.34], pR: [-0.6, 0.7, 0], gR: 0.2, gL: 0.2, rf: [0.134, 0.126, -8, 42], lf: [0.675, -0.104, 2, 0] },
    { t: 0.55, hip: [0.44, 0.88, 0.0], hy: 0, cy: 0, cl: 8, look: [0, -4], R: [0.72, 1.06, 0.20], L: [0.72, 1.06, -0.20], pR: [0.3, 0.9, 0], pL: [0.3, 0.9, 0], gR: 0.1, gL: 0.1, rf: [0.533, 0.2, -10, 0], lf: [0.653, -0.2, 10, 0] },
  ],
  /** Glove hand (left) high in front of the face, the other one beside it, then in to the chest. */
  catchHigh: [
    { t: -0.60, hip: [0, 0.88, 0], cl: 4, look: [0, -34], R: [0.30, 1.10, 0.20], L: [0.32, 1.16, -0.18], pR: [0.2, 0.8, -0.6], pL: [0.35, 0.85, 0.4], gR: 0.15, gL: 0.15, rf: [0.162, 0.188, -14, 0], lf: [0.062, -0.188, 14, 0] },
    { t: -0.22, hip: [-0.02, 0.86, 0], cl: -6, look: [0, -44], R: [0.28, 1.62, 0.16], L: [0.30, 1.72, -0.04], pR: [0.5, 0.4, -0.6], pL: [0.8, 0.5, 0.2], gR: 0.1, gL: 0.1, rf: [0.162, 0.188, -14, 0], lf: [0.062, -0.188, 14, 0] },
    { t: 0, hip: [-0.02, 0.88, 0], cl: -8, look: [0, -46], R: [0.24, 1.76, 0.12], L: [0.26, 1.86, -0.03], pR: [0.4, 0.3, -0.8], pL: [0.8, 0.5, 0.2], gR: 0.15, gL: 0.35, rf: [0.162, 0.188, -14, 0], lf: [0.062, -0.188, 14, 0] },
    { t: 0.09, hip: [-0.02, 0.84, 0], cl: -4, look: [0, -30], R: [0.22, 1.62, 0.07], L: [0.22, 1.68, -0.04], pR: [0, 0, -1], pL: [0.5, 0.2, 0.8], gR: 0.4, gL: 0.8, rf: [0.162, 0.188, -14, 0], lf: [0.062, -0.188, 14, 0] },
    { t: 0.34, hip: [0, 0.86, 0], cl: 6, look: [0, 26], R: [0.26, 1.18, 0.05], L: [0.25, 1.18, -0.06], pR: [0, 0, -1], pL: [0.2, 0.3, 0.9], gR: 0.5, gL: 0.8, rf: [0.162, 0.188, -14, 0], lf: [0.062, -0.188, 14, 0] },
    { t: 0.80, hip: [0, 0.90, 0], cl: -2, look: [0, -6], R: [0.10, 0.92, 0.26], L: [0.20, 1.90, -0.24], pL: [1, 0.1, 0], gR: 0.4, gL: 0.8, rf: [0.143, 0.16, -10, 0], lf: [0.083, -0.16, 10, 0] },
  ],
  /** Bare hands, big ball: palms up at the belly, elbows in, the whole body gives. */
  catchBig: [
    { t: -0.50, hip: [0, 0.86, 0], cl: 6, look: [0, -30], R: [0.34, 1.12, 0.14], L: [0.34, 1.12, -0.14], pR: [0.1, 1, -0.2], pL: [0.1, 1, 0.2], gR: 0.05, gL: 0.05, rf: [0.171, 0.232, -16, 0], lf: [0.091, -0.232, 16, 0] },
    { t: 0, hip: [0, 0.84, 0], cl: 6, look: [0, -12], R: [0.38, 1.16, 0.08], L: [0.38, 1.16, -0.08], pR: [0.1, 1, -0.3], pL: [0.1, 1, 0.3], gR: 0.05, gL: 0.05, rf: [0.171, 0.232, -16, 0], lf: [0.091, -0.232, 16, 0] },
    { t: 0.11, hip: [-0.03, 0.76, 0], cl: 16, look: [0, 22], R: [0.27, 0.92, 0.11], L: [0.27, 0.92, -0.11], pR: [0.1, 0.7, -0.7], pL: [0.1, 0.7, 0.7], gR: 0.15, gL: 0.15, rf: [0.171, 0.232, -16, 0], lf: [0.091, -0.232, 16, 0] },
    { t: 0.45, hip: [0, 0.88, 0], cl: 4, look: [0, 10], R: [0.26, 1.10, 0.12], L: [0.26, 1.06, -0.10], pR: [0, 0.2, -1], pL: [0, 0.6, 0.8], gR: 0.15, gL: 0.15, rf: [0.172, 0.204, -12, 0], lf: [0.092, -0.204, 12, 0] },
  ],
  /** Flat out. The body flies `DIVE` metres: move the figure along while it plays. */
  dive: [
    { t: -0.42, hip: [0.0, 0.78, 0], cl: 38, look: [0, -10], R: [0.10, 0.92, 0.32], L: [0.40, 1.00, -0.24], gR: 0.3, gL: 0.2, rf: [0.225, 0.1, 0, 10], lf: [-0.361, -0.09, 0, 50, 0.06] },
    { t: -0.24, hip: [0.10, 0.62, 0], hy: 4, cl: 62, look: [0, -22], R: [0.34, 0.84, 0.30], L: [0.66, 0.92, -0.14], pL: [0.6, -0.6, 0.2], gR: 0.2, gL: 0.1, rf: [-0.281, 0.1, 0, 60], lf: [-0.644, -0.1, 0, 80, 0.2] },
    { t: 0, hip: [0.0, 0.34, 0], cl: 84, look: [0, -34], R: [0.62, 0.30, 0.26], L: [0.98, 0.44, -0.10], pL: [0.3, 0.9, 0.2], pR: [0, -1, 0], gR: 0.1, gL: 0.4, rf: [-0.881, 0.12, 0, 88, 0.22], lf: [-0.921, -0.12, 0, 88, 0.34] },
    { t: 0.14, hip: [0.0, 0.17, 0], cl: 80, look: [0, -30], R: [0.56, 0.08, 0.28], L: [0.92, 0.20, -0.08], pL: [0.2, 1, 0], pR: [0, -1, 0], gR: 0.1, gL: 0.8, rf: [-0.901, 0.12, 0, 88, 0.05], lf: [-0.881, -0.12, 0, 88, 0.2] },
    { t: 0.55, hip: [0.0, 0.15, 0], cl: 72, look: [0, -34], R: [0.44, 0.08, 0.26], L: [0.70, 0.62, -0.16], pL: [1, 0.2, 0], pR: [0, -1, 0], gR: 0.1, gL: 0.8, rf: [-0.901, 0.12, 0, 88, 0], lf: [-0.841, -0.12, 0, 88, 0] },
  ],
  /** An infielder who waits for the pitch: down on the balls of the feet, hands out in front. */
  ready: [
    { t: 0, hip: [0, 0.89, 0], cl: 4, look: [0, 2], R: [0.14, 0.92, 0.24], L: [0.14, 0.92, -0.24], gR: 0.3, gL: 0.3, rf: [0.11, 0.20, -12, 0], lf: [0.11, -0.20, 12, 0] },
    { t: 0.30, hip: [-0.10, 0.70, 0], cl: 40, look: [0, -4], R: [0.34, 0.62, 0.20], L: [0.34, 0.62, -0.20], gR: 0.2, gL: 0.2, rf: [0.11, 0.34, -18, 4], lf: [0.16, -0.34, 18, 4] },
    { t: 0.62, hip: [-0.06, 0.73, 0], cl: 36, look: [0, -6], R: [0.40, 0.70, 0.18], L: [0.40, 0.68, -0.18], pR: [0.5, 0.4, -0.7], pL: [0.6, 0.6, 0.5], gR: 0.15, gL: 0.1, rf: [0.15, 0.34, -18, 12], lf: [0.20, -0.34, 18, 12] },
    { t: 1.40, hip: [-0.05, 0.72, 0], cl: 37, look: [0, -6], R: [0.41, 0.66, 0.18], L: [0.41, 0.64, -0.18], pR: [0.5, 0.4, -0.7], pL: [0.6, 0.6, 0.5], gR: 0.15, gL: 0.1, rf: [0.15, 0.34, -18, 12], lf: [0.20, -0.34, 18, 12] },
  ],
  /** A long step to the left and the glove at the end of the arm. */
  stretch: [
    { t: -0.40, hip: [0, 0.80, 0], cl: 14, look: [10, -6], R: [0.24, 1.00, 0.26], L: [0.32, 1.02, -0.26], gR: 0.3, gL: 0.2, rf: [0.11, 0.20, -12, 4], lf: [0.12, -0.24, 16, 20, 0.05] },
    { t: -0.16, hip: [0.02, 0.76, -0.16], cl: 16, cs: -16, look: [36, -4], R: [0.12, 1.04, 0.36], L: [0.32, 1.14, -0.66], pL: [0.8, 0.3, 0.5], gR: 0.25, gL: 0.1, rf: [0.11, 0.20, -6, 20], lf: [0.16, -0.70, 40, -8, 0.03] },
    { t: 0, hip: [0.04, 0.70, -0.28], hy: 6, cy: 10, cl: 18, cs: -26, look: [50, -2], R: [0.02, 1.02, 0.34], L: [0.32, 1.14, -0.98], pL: [0.8, 0.2, 0.5], gR: 0.25, gL: 0.35, rf: [0.11, 0.20, 4, 36], lf: [0.16, -0.78, 42, 0] },
    { t: 0.10, hip: [0.04, 0.68, -0.30], hy: 10, cy: 14, cl: 20, cs: -26, look: [50, 8], R: [0.06, 0.96, 0.30], L: [0.26, 1.02, -0.92], pL: [0.6, 0.2, 0.7], gR: 0.25, gL: 0.85, rf: [0.11, 0.20, 8, 40], lf: [0.16, -0.78, 42, 0] },
    { t: 0.42, hip: [0.02, 0.84, -0.30], cl: 6, look: [6, 16], R: [0.26, 1.10, -0.20], L: [0.28, 1.12, -0.36], pL: [0.2, 0.3, 0.9], gR: 0.4, gL: 0.85, rf: [0.11, -0.06, -8, 8], lf: [0.14, -0.62, 20, 0] },
  ],
  /** The glove across the body, for a ball on the right. */
  backhand: [
    { t: -0.40, hip: [0, 0.80, 0], cl: 16, look: [-10, 10], R: [0.26, 0.98, 0.26], L: [0.34, 0.94, -0.20], eL: [-0.39, -0.77, -0.46], pL: [0.13, 0.36, 0.92], gR: 0.3, gL: 0.2, rf: [0.12, 0.24, -16, 20, 0.05], lf: [0.11, -0.20, 12, 4] },
    { t: -0.28, L: [0.39, 0.92, 0.08], eL: [0.15, 0.1, -0.9], pL: [-0.17, -0.78, 0.04] },
    { t: -0.16, hip: [0.02, 0.72, 0.14], hy: -24, cy: -36, cl: 24, look: [-36, 18], R: [0.02, 0.96, 0.46], L: [0.46, 0.80, 0.34], pL: [0.88, 0.13, -0.7], eL: [0.42, 0.69, 0.09], gR: 0.25, gL: 0.1, rf: [0.24, 0.66, -40, -8, 0.03], lf: [0.11, -0.20, -6, 24] },
    { t: 0, hip: [0.05, 0.64, 0.26], hy: -38, cy: -58, cl: 32, look: [-50, 26], R: [-0.10, 0.92, 0.44], L: [0.50, 0.58, 0.72], pL: [0.7, 0.1, -0.7], eL: [0.2, 0.9, 0.2], gR: 0.25, gL: 0.35, rf: [0.24, 0.72, -44, 0], lf: [0.11, -0.20, -20, 44] },
    { t: 0.10, hip: [0.05, 0.64, 0.27], hy: -38, cy: -56, cl: 32, look: [-46, 28], R: [-0.04, 0.90, 0.44], L: [0.44, 0.58, 0.66], pL: [1.39, -0.42, -0.01], eL: [0.22, 0.9, 0.16], gR: 0.25, gL: 0.85, rf: [0.24, 0.72, -44, 0], lf: [0.11, -0.20, -20, 46] },
    { t: 0.24, L: [0.39, 0.87, 0.51], eL: [0.11, 0.35, -0.75], pL: [0.52, -0.59, 0.21] },
    { t: 0.42, hip: [0.03, 0.84, 0.28], hy: -16, cy: -22, cl: 8, look: [-6, 10], R: [0.22, 1.10, 0.36], L: [0.28, 1.12, 0.20], eL: [-0.43, -0.8, -0.47], pL: [0.17, 0.25, 0.9], gR: 0.5, gL: 0.85, rf: [0.20, 0.60, -30, 0], lf: [0.12, 0.04, 0, 10] },
  ],
  /** Up for one over the wall or over the head. The feet leave the ground at -0.2. */
  leap: [
    { t: -0.55, hip: [0, 0.86, 0], cl: 6, look: [0, -36], R: [0.26, 1.10, 0.22], L: [0.30, 1.20, -0.18], pL: [0.2, 0.4, 0.9], gR: 0.2, gL: 0.15, rf: [0.13, 0.15, -10, 0], lf: [0.07, -0.15, 10, 0] },
    { t: -0.32, hip: [-0.06, 0.68, 0], cl: 24, look: [0, -44], R: [-0.10, 0.80, 0.30], L: [0.10, 0.90, -0.30], pL: [0.2, 0.2, 0.95], gR: 0.3, gL: 0.15, rf: [0.13, 0.15, -10, 0], lf: [0.07, -0.15, 10, 0] },
    { t: -0.19, hip: [0.02, 0.96, 0], cl: 2, look: [0, -46], R: [0.24, 1.34, 0.28], L: [0.26, 1.66, -0.16], pL: [0.7, 0.4, 0.5], gR: 0.2, gL: 0.1, rf: [0.13, 0.15, -10, 58], lf: [0.07, -0.15, 10, 58] },
    { t: 0, hip: [0.05, 1.27, 0], cl: -6, cs: 8, look: [0, -48], R: [0.10, 1.30, 0.44], L: [0.24, 2.30, -0.16], pL: [0.9, 0.4, 0], gR: 0.2, gL: 0.4, rf: [0.02, 0.14, -8, 62, 0.24], lf: [0.10, -0.14, 8, 46, 0.40] },
    { t: 0.10, hip: [0.06, 1.22, 0], cl: 0, cs: 6, look: [0, -30], R: [0.12, 1.24, 0.44], L: [0.24, 2.10, -0.14], pL: [0.8, 0.3, 0.3], gR: 0.25, gL: 0.85, rf: [0.06, 0.14, -8, 50, 0.22], lf: [0.12, -0.14, 8, 40, 0.30] },
    { t: 0.26, hip: [0.04, 0.80, 0], cl: 20, look: [0, 4], R: [0.24, 0.98, 0.40], L: [0.34, 1.34, -0.22], pL: [0.4, 0.3, 0.8], gR: 0.3, gL: 0.85, rf: [0.14, 0.18, -12, 6], lf: [0.10, -0.18, 12, 6] },
    { t: 0.60, hip: [0, 0.89, 0], cl: 0, look: [0, -4], R: [0.10, 0.92, 0.26], L: [0.20, 1.86, -0.24], pL: [1, 0.1, 0], gR: 0.4, gL: 0.85, rf: [0.14, 0.18, -12, 0], lf: [0.10, -0.18, 12, 0] },
  ],
  /** Down for a ball on the ground, and up again with it. */
  scoop: [
    { t: -0.45, hip: [0, 0.80, 0], cl: 16, look: [0, 18], R: [0.32, 0.80, 0.20], L: [0.34, 0.80, -0.20], gR: 0.1, gL: 0.1, rf: [0.112, 0.248, -14, 0], lf: [0.212, -0.268, 14, 0] },
    { t: 0, hip: [-0.18, 0.52, 0], hy: 0, cl: 52, look: [0, 34], R: [0.46, 0.22, 0.10], L: [0.48, 0.12, -0.10], pR: [0.3, -0.2, -1], pL: [0.8, 0.5, 0], gR: 0.1, gL: 0.1, rf: [0.111, 0.292, -16, 0], lf: [0.252, -0.308, 14, 0] },
    { t: 0.14, hip: [-0.16, 0.55, 0], cl: 46, look: [0, 30], R: [0.32, 0.42, 0.08], L: [0.32, 0.40, -0.08], pR: [0, 0, -1], pL: [0, 0.2, 1], gR: 0.4, gL: 0.5, rf: [0.111, 0.292, -16, 0], lf: [0.252, -0.308, 14, 0] },
    { t: 0.42, hip: [0.02, 0.84, 0], hy: -30, cy: -40, cl: 6, look: [0, 0], R: [0.12, 1.16, 0.22], L: [0.20, 1.18, 0.08], pR: [0, 0, -1], pL: [0, 0, 1], gR: 0.6, gL: 0.5, rf: [0.074, 0.328, -50, 0], lf: [0.335, -0.18, 0, 0] },
  ],
  /** Gone. The top hand has left the bat, the bat slides out of the other one (`BAT_DROP`), one breath of watching, then the trot. Begins where `swing` ends. */
  watch: [
    { t: 0, hip: [0.02, 0.875, -0.11], hy: 90, cy: 108, look: [84, -9], cl: 0, R: [0.27, 0.98, -0.36], L: [-0.075, 1.35, -0.385], eR: [0.7, -0.7, 0.09], eL: [-0.94, -0.33, 0], bat: [0, 0, 0, -236, 18], roll: [-262, -391], gR: 0.25, gL: 1, rf: [0.095, 0.338, 68, 62], lf: [0.145, -0.514, 40, 0] },
    { t: 0.35, hip: [0.02, 0.89, -0.17], hy: 88, cy: 96, look: [88, -16], cl: -4, R: [0.26, 0.92, -0.32], L: [-0.34, 1.02, -0.34], eR: [0.7, -0.7, 0], eL: [-0.85, 0.01, 0.11], bat: [0, 0, 0, -232, -30], roll: [-262, -385], gR: 0.25, gL: 0.95, rf: [0.095, 0.338, 76, 56], lf: [0.145, -0.514, 52, 0] },
    { t: 0.62, hip: [0.02, 0.90, -0.24], hy: 88, cy: 90, look: [90, -20], cl: -5, R: [0.25, 0.86, -0.30], L: [-0.28, 0.92, -0.32], eR: [0.7, -0.7, 0], eL: [-0.15, 0.06, -0.79], bat: [0, 0, 0, -226, -58], roll: [-262, -385], gR: 0.25, gL: 0.12, rf: [0.131, -0.125, 84, 10], lf: [0.145, -0.514, 70, 0] },
    { t: 1.30, hip: [0.03, 0.905, -0.30], hy: 90, cy: 90, look: [92, -18], cl: -4, R: [0.25, 0.85, -0.30], L: [-0.22, 0.85, -0.33], eR: [0.7, -0.7, 0], eL: [-0.8, -0.6, 0.3], gR: 0.25, gL: 0.25, rf: [0.132, -0.334, 84, 0], lf: [-0.084, -0.535, 92, 0] },
  ],
} satisfies Record<string, Key[]>;
export type Move = keyof typeof MOVES;
/** How far the body flies in a dive, and when the bat slides out of the hand while one watches. */
export const DIVE = 1.7, BAT_DROP = 0.55;
/** How far ahead of its beginning a figure stands after a pitch and after a lob. */
export const AHEAD = { overhand: 1.16, underhand: 0.44 };

// ---------------------------------------------------------------- the tables --
const COLUMNS: [keyof Key, number][] = [['hip', 3], ['hy', 1], ['cy', 1], ['cl', 1], ['cs', 1], ['look', 2], ['R', 3], ['L', 3], ['eR', 3], ['eL', 3], ['pR', 3], ['pL', 3], ['gR', 1], ['gL', 1], ['rf', 5], ['lf', 5], ['bat', 5], ['roll', 2], ['off', 2]];
const AT = {} as Record<keyof Key, number>;
let WIDTH = 0;
for (const [name, w] of COLUMNS) { AT[name] = WIDTH; WIDTH += w; }
/** One column with its own keys: a key that says nothing about it is left out, so a hand can have more keys than the feet. */
interface Track { at: number; w: number; n: number; t: Float64Array; v: Float64Array; /** Slopes at the keys. */ m: Float64Array; snap: boolean[] }
interface Table { from: number; to: number; tracks: Track[]; has: Set<keyof Key> }
function compile(K: Key[]): Table {
  const tracks: Track[] = [];
  for (const [name, w] of COLUMNS) {
    const Q = K.filter((k) => k[name] !== undefined), n = Q.length;
    if (!n) continue;
    const T: Track = { at: AT[name], w, n, t: Float64Array.from(Q, (k) => k.t), v: new Float64Array(n * w), m: new Float64Array(n * w), snap: Q.map((k) => !!k.snap) }, foot = name === 'rf' || name === 'lf';
    Q.forEach((k, i) => { const g = k[name] as number | number[]; for (let e = 0; e < w; e++) T.v[i * w + e] = Array.isArray(g) ? g[e] ?? 0 : g; });
    // Smooth through the keys; flat at both ends, and where a foot stands still.
    for (let i = 1; i < n - 1; i++) for (let e = 0; e < w; e++) { const p = T.v[(i - 1) * w + e], c = T.v[i * w + e], q = T.v[(i + 1) * w + e]; T.m[i * w + e] = foot && (p === c || c === q) ? 0 : (q - p) / (T.t[i + 1] - T.t[i - 1]); }
    tracks.push(T);
  }
  return { from: K[0].t, to: K[K.length - 1].t, tracks, has: new Set(tracks.map((t) => COLUMNS.find(([n]) => AT[n] === t.at)![0])) };
}
const TABLES = new Map<Key[], Table>(), table = (K: Key[]) => { let T = TABLES.get(K); if (!T) TABLES.set(K, (T = compile(K))); return T; };
/** Work the numbers of a move out again, after its keys were changed. */
export const forget = (K: Key[]) => TABLES.delete(K);
/** When a move begins and ends. */
export const span = (name: Move | Key[]): [number, number] => { const T = table(typeof name === 'string' ? (MOVES[name] as Key[]) : name); return [T.from, T.to]; };
const V = new Float64Array(WIDTH);
function sample(T: Table, t: number, out = V) {
  out.fill(0); out[AT.gR] = out[AT.gL] = 0.27;
  for (const { at, w, n, t: K, v, m, snap } of T.tracks) {
    if (t <= K[0] || n === 1) { for (let e = 0; e < w; e++) out[at + e] = v[e]; continue; }
    if (t >= K[n - 1]) { for (let e = 0; e < w; e++) out[at + e] = v[(n - 1) * w + e]; continue; }
    let i = 0; while (t > K[i + 1]) i++;
    const h = K[i + 1] - K[i], u = (t - K[i]) / h, u2 = u * u, u3 = u2 * u, a = i * w, b = a + w;
    if (snap[i + 1]) { for (let e = 0; e < w; e++) out[at + e] = v[a + e] + (v[b + e] - v[a + e]) * u; continue; }
    const p = 2 * u3 - 3 * u2 + 1, q = (u3 - 2 * u2 + u) * h, r = 3 * u2 - 2 * u3, s = (u3 - u2) * h;
    for (let e = 0; e < w; e++) out[at + e] = p * v[a + e] + q * m[a + e] + r * v[b + e] + s * m[b + e];
  }
}

// ------------------------------------------------------------------ the bat --
export const LENGTH = 0.85;
/** From the middle between both hands to the knob, and to the best place of the barrel. */
const KNOB = 0.115, SWEET = 0.585;
/** Knob of the bat and the way it points, in the frame of the figure. `on` is false when it lies on the ground. */
export interface Bat { knob: V3; way: V3; on: boolean }
/** Where the best place of the barrel meets the ball: in the frame of the figure, x to the plate, y up, z to the catcher. */
export interface Meet { x: number; y: number; z: number }
const bat: Bat = { knob: [0, 0, 0], way: [0, 1, 0], on: false };

const BOTH = [0, 1] as const;
/** Which way the thumb points of a hand that has let go of the bat. */
const REST: V3 = [-0.45, 0.6, -0.65];
const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v)), ease = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
const set = (a: V3, x: number, y: number, z: number) => { a[0] = x; a[1] = y; a[2] = z; return a; };

export interface How {
  /** Left and right swapped, for a left-hander. `Meet` is given for the mirrored figure as well. */
  left?: boolean;
  /** Where the bat has to be at t = 0. */
  meet?: Meet | null;
  /** Where the ball is at t = 0, for somebody who catches it: the glove goes there. */
  grab?: { x: number; y: number; z: number } | null;
  /** Seconds on a clock, for somebody who waits: the bat makes small circles, and they breathe. `calm` from 0 to 1 is how much. */
  clock?: number; calm?: number;
  /** What they do with it meanwhile: 0 small circles, 1 the bat rocks slowly toward the pitcher and back, 2 it hardly moves and the knees do. */
  manner?: number;
}
/** Fill the sketch with a moment of a move. Gives the bat if there is one in it: the same object every time. */
export function play(S: Sketch, name: Move | Key[], t: number, how: How = {}): Bat | null {
  const T = table(typeof name === 'string' ? (MOVES[name] as Key[]) : name), p = S.rest().p, has = T.has;
  sample(T, t);
  const hy = V[AT.hy] * D, cy = V[AT.cy] * D;
  set(p.hip, V[0], V[1], V[2]); p.lean = V[AT.cl] * D; p.twist = cy; p.hips[0] = hy - 0.42 * cy; p.chest[2] = V[AT.cs] * D; p.face = V[AT.look] * D; p.look = (V[AT.look + 1] * D) / 0.6;
  foot(S, 0, AT.rf); foot(S, 1, AT.lf);
  if (has.has('eR')) S.bend(0, V[AT.eR], V[AT.eR + 1], V[AT.eR + 2]);
  if (has.has('eL')) S.bend(1, V[AT.eL], V[AT.eL + 1], V[AT.eL + 2]);
  let b: Bat | null = null;
  if (has.has('bat')) {
    const o = AT.bat, k = clamp(V[AT.off]), q = clamp(V[AT.off + 1]);
    if (has.has('L')) return one(S, !!how.left);
    if (how.calm) { const m = how.manner ?? 0, n = how.calm * (m ? 0.35 : 1), c = how.clock ?? 0, w = c * 2.6; if (m === 1) { const q = how.calm * (0.5 - 0.5 * Math.cos(c * 2.1)); V[o + 3] -= 17 * q; V[o + 4] += 9 * q; p.twist += 0.05 * q; } else if (m === 2) { const q = how.calm * max(0, sin(c * 4.4)) * (sin(c * 0.8) > -0.2 ? 1 : 0.2); p.hip[1] -= 0.024 * q; V[o + 1] -= 0.018 * q; p.lean += 0.03 * q; } V[o] += 0.006 * sin(w * 0.5) * n; V[o + 1] += 0.008 * sin(c * 1.7) * n; V[o + 3] += 6 * sin(w) * n; V[o + 4] += 5 * sin(w * 1.31 + 1) * n; p.hip[1] += 0.004 * sin(c * 1.7) * n; p.hip[2] += 0.012 * sin(c * 0.9) * n; p.twist += 0.03 * sin(c * 0.9) * n; }
    if (how.meet) toward(S, how.left ? { x: how.meet.x, y: how.meet.y, z: -how.meet.z } : how.meet, t, T);
    const a = V[o + 3] * D, u = V[o + 4] * D, c = cos(u), w = bat.way;
    set(w, c * cos(a), sin(u), c * sin(a));
    const on = (i: 0 | 1, d: number) => S.hand(i, V[o] + w[0] * d, V[o + 1] + w[1] * d, V[o + 2] + w[2] * d);
    on(0, 0.045); on(1, -0.045); p.grip[0] = 1 - 0.75 * k; p.grip[1] = 1;
    // The hand that has let go turns on from where it was to where it rests.
    const d = hypot(mix(w[0], REST[0], q), mix(w[1], REST[1], q), mix(w[2], REST[2], q)) || 1;
    S.bar(1, w[0], w[1], w[2]).bar(0, mix(w[0], REST[0], q) / d, mix(w[1], REST[1], q) / d, mix(w[2], REST[2], q) / d);
    if (has.has('roll')) for (const i of BOTH) { // up, and to the side of the bat
      const [x, y, z] = p.bar[i]!, l = 1 / (hypot(x, z) || 1), ux = -x * y * l, uy = l - y * y * l, uz = -z * y * l, r = V[AT.roll + i] * D, c = cos(r), n = sin(r);
      S.tips(i, ux * c + (y * uz - z * uy) * n, uy * c + (z * ux - x * uz) * n, uz * c + (x * uy - y * ux) * n);
    }
    if (k > 0) { const h = p.hands[0]; for (let e = 0; e < 3; e++) h[e] = mix(h[e], V[AT.R + e], k); }
    set(bat.knob, V[o] - w[0] * KNOB, V[o + 1] - w[1] * KNOB, V[o + 2] - w[2] * KNOB); bat.on = true;
    b = bat;
  } else {
    if (has.has('R')) S.hand(0, V[AT.R], V[AT.R + 1], V[AT.R + 2]);
    if (has.has('L')) S.hand(1, V[AT.L], V[AT.L + 1], V[AT.L + 2]);
    if (has.has('pR')) S.palm(0, V[AT.pR], V[AT.pR + 1], V[AT.pR + 2]);
    if (has.has('pL')) S.palm(1, V[AT.pL], V[AT.pL + 1], V[AT.pL + 2]);
    p.grip[0] = V[AT.gR]; p.grip[1] = V[AT.gL];
    if (how.grab) {
      // The glove goes to the ball and gives with it; the other hand comes along halfway, the trunk a little.
      const k = t < 0 ? ease(-0.30, -0.03, t) : 1 - ease(0.06, 0.36, t), g = how.grab, L = T.tracks.find((q) => q.at === AT.L)!, i = max(0, L.t.indexOf(0)) * 3, dx = (g.x - L.v[i]) * k, dy = (g.y - L.v[i + 1]) * k, dz = (g.z - L.v[i + 2]) * k;
      const l = p.hands[1], r = p.hands[0]; l[0] += dx; l[1] += dy; l[2] += dz; r[0] += dx * 0.5; r[1] += dy * 0.5; r[2] += dz * 0.35;
      p.lean += clamp(0.35 * dx - 0.30 * dy, -0.2, 0.45); p.chest[2] += clamp(0.4 * dz, -0.4, 0.4); p.hip[0] += clamp(0.2 * dx, -0.12, 0.12); p.hip[1] += clamp(0.42 * dy, -0.30, 0.02);
    }
  }
  if (how.left) { mirror(p); if (b) { b.knob[2] *= -1; b.way[2] *= -1; } }
  return b;
}

/** A bat in the left hand alone. */
function one(S: Sketch, left: boolean): Bat | null {
  const p = S.p, a = V[AT.bat + 3] * D, u = V[AT.bat + 4] * D, c = cos(u), w = set(bat.way, c * cos(a), sin(u), c * sin(a)), L = AT.L, holds = V[AT.gL] > 0.5;
  S.hand(0, V[AT.R], V[AT.R + 1], V[AT.R + 2]).hand(1, V[L], V[L + 1], V[L + 2]);
  p.grip[0] = V[AT.gR]; p.grip[1] = V[AT.gL];
  S.bar(1, w[0], w[1], w[2]); // also after it is gone: the hand opens and stays as it was
  const d = KNOB - 0.045; set(bat.knob, V[L] - w[0] * d, V[L + 1] - w[1] * d, V[L + 2] - w[2] * d); bat.on = holds;
  if (left) { mirror(p); bat.knob[2] *= -1; bat.way[2] *= -1; }
  return bat;
}

/** From the ball of the foot, which stays where it is while the heel comes up and the foot turns on it, back to the ankle. */
function foot(S: Sketch, i: 0 | 1, c: number) {
  const p = S.p, a = V[c + 2] * D, e = V[c + 3] * D, l = 0.115 * cos(e) - 0.045 * sin(e);
  // With the toes up it stands on its heel.
  set(p.feet[i], V[c] - l * cos(a), max(0, V[c + 4]) + (e < 0 ? 0.075 * cos(e) - 0.085 * sin(e) : 0.03 + 0.115 * sin(e) + 0.045 * cos(e)), V[c + 1] + l * sin(a));
  p.toe[i] = -e; p.out[i] = (i ? a : -a) - 0.1;
}

/** Near the moment of the hit the bat goes where the ball is: hands, trunk and knees each do a part, and the way of the bat does the rest. */
function toward(S: Sketch, m: Meet, t: number, T: Table) {
  const k = t < 0 ? ease(-0.10, -0.012, t) : 1 - ease(0.012, 0.15, t);
  if (k <= 0) return;
  // Where the table alone would put the barrel at the hit.
  const B = T.tracks.find((q) => q.at === AT.bat)!, i = B.t.indexOf(0) * B.w, v = B.v, a0 = v[i + 3] * D, u0 = v[i + 4] * D, X = v[i] + cos(u0) * cos(a0) * SWEET, Y = v[i + 1] + sin(u0) * SWEET, Z = v[i + 2] + cos(u0) * sin(a0) * SWEET;
  const dx = m.x - X, dy = m.y - Y, dz = m.z - Z, o = AT.bat, p = S.p, low = max(0, -dy), high = max(0, dy);
  // The hands take most of the height; the rest is in the angle of the bat. Inside pitches are met with the hands drawn in and farther out in front.
  const hy = v[i + 1] + 0.62 * dy, up = asin(clamp((m.y - hy) / SWEET, -0.85, 0.85)), z = v[i + 2] + 0.55 * dz, side = asin(clamp((m.z - z) / (SWEET * cos(up)), -0.8, 0.8)), x = m.x - SWEET * cos(up) * cos(side);
  V[o] += (x - v[i]) * k; V[o + 1] += (hy - v[i + 1]) * k; V[o + 2] += (z - v[i + 2]) * k;
  V[o + 3] += (side - a0) / D * k; V[o + 4] += (up - u0) / D * k;
  const out = max(0, dx - 0.04); // arms are only so long: for a pitch outside the whole body goes along
  p.hip[0] += (0.24 * dx + 0.18 * out) * k; p.hip[1] -= 0.40 * low * k; p.hip[1] += 0.04 * high * k; p.hip[2] += 0.10 * dz * k;
  p.lean += (0.62 * low - 0.28 * high + 0.42 * dx + 0.55 * out) * k;
}

/** Swap left and right in a pose. */
export function mirror(p: Pose) {
  const two = (a?: [number, number]) => { if (a) { const q = a[0]; a[0] = a[1]; a[1] = q; } }, v = (a?: [V3 | null, V3 | null]) => { if (!a) return; const q = a[0]; a[0] = a[1]; a[1] = q; for (const e of a) if (e) e[2] = -e[2]; };
  p.hip[2] = -p.hip[2]; p.twist = -(p.twist ?? 0); p.face = -(p.face ?? 0); p.tilt = -(p.tilt ?? 0);
  for (const a of [p.hips, p.spine, p.chest]) if (a) { a[0] = -a[0]; a[2] = -a[2]; }
  v(p.hands); v(p.feet); v(p.bend); v(p.palm); v(p.tips);
  // What a hand holds runs from the little finger to the thumb on both sides.
  v(p.bar);
  two(p.toe); two(p.out); two(p.edge); two(p.grip); two(p.point); two(p.elbow); two(p.knee);
  if (p.shrug) { const q = p.shrug[0]; p.shrug[0] = p.shrug[1]; p.shrug[1] = q; }
  return p;
}

/** Make one sketch like another. */
export const copy = (a: Sketch, b: Sketch) => blend(a.rest(), b, 1);
/** Part of the way from one sketch to another, written into the first. Feet that move are lifted a little on the way. */
export function blend(a: Sketch, b: Sketch, k: number, lift = 0) {
  if (k <= 0) return a;
  const p = a.p, q = b.p, v = (x: number[], y: number[]) => { for (let i = 0; i < x.length; i++) x[i] = mix(x[i], y[i], k); };
  for (const i of [0, 1] as const) {
    const d = hypot(q.feet[i][0] - p.feet[i][0], q.feet[i][2] - p.feet[i][2]);
    v(p.hands[i], q.hands[i]); v(p.feet[i], q.feet[i]); v(p.shrug[i], q.shrug[i]);
    if (lift && d > 0.02) p.feet[i][1] += lift * min(1, d * 4) * sin(PI * clamp(k));
  }
  v(p.hip, q.hip); v(p.hips, q.hips); v(p.spine, q.spine); v(p.chest, q.chest); v(p.toe, q.toe); v(p.out, q.out); v(p.edge, q.edge); v(p.elbow, q.elbow); v(p.knee, q.knee); v(p.grip, q.grip); v(p.point, q.point);
  p.lean = mix(p.lean, q.lean, k); p.twist = mix(p.twist, q.twist, k); p.face = mix(p.face, q.face, k); p.look = mix(p.look, q.look, k); p.tilt = mix(p.tilt, q.tilt, k); p.seat = k < 0.5 ? p.seat : q.seat;
  // Directions: where both have one they are mixed, else the nearer one counts.
  for (const n of ['bend', 'bar', 'palm', 'tips'] as const) for (const i of [0, 1] as const) { const x = p[n][i], y = q[n][i]; if (x && y) v(x, y); else if (k >= 0.5) { if (y) a[n](i, y[0], y[1], y[2]); else p[n][i] = null; } }
  return a;
}
