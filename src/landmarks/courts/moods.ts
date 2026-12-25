import type { Motion } from '../../anim/clips';
import { alive, cut, shoulders, span } from '../../anim/cut';
import { at, onHead } from '../../anim/gestures';
import { move, type Key } from '../../anim/moves';
import type { Body } from '../../anim/rig';

/** Glad and sorry, three ways each, for whoever plays something by a wall, on a lawn or behind a fence. Trunk, head and arms; the legs stay with whatever moves them. */
const mood = (K: Key[], up = 0, from = 0.3, to = 1, more?: (t: number, b: Body) => void): Motion => { const M = move(K), l = K[K.length - 1].t; return cut([{ m: M }], { top: (t, b) => { alive(b, t, 0.6); if (up) shoulders(b, up * span(t, from * 0.6, from, to, Math.min(l, to + 0.35))); more?.(t, b); } }); };
const FIST = { gR: 1, eR: [-0.7, -0.6, 0.5] as [number, number, number], fR: [0.45, 0.85, -0.2] as [number, number, number], pR: [-0.5, 0.3, -0.8] as [number, number, number] };
export const GLAD: readonly Motion[] = [
  // A fist, pulled down twice, the second time as if to make sure.
  mood([at(0), at(0.18, { hip: [0, 0.89, 0], cl: 8, look: [0, -4], R: [0.36, 1.42, 0.2], ...FIST }), at(0.36, { hip: [-0.01, 0.87, 0], cl: 0, cy: -10, look: [2, 2], R: [0.2, 1.08, 0.28], ...FIST }), at(0.56, { hip: [0, 0.895, 0], cl: 5, look: [0, 0], R: [0.33, 1.34, 0.21], ...FIST }), at(0.72, { hip: [-0.01, 0.875, 0], cl: 0, cy: -11, look: [3, 3], R: [0.19, 1.07, 0.28], ...FIST }), at(1.1, { cy: -6, look: [3, 3], R: [0.18, 1.06, 0.28], ...FIST }), at(1.5), at(1.7)]),
  // Both arms up, and a look at the sky.
  mood([at(0), at(0.16, { hip: [0, 0.875, 0], cl: 10, look: [0, -4], R: [0.1, 0.9, 0.34], L: [0.1, 0.9, -0.34] }), at(0.44, { hip: [0, 0.93, 0], cl: -6, look: [0, 16], R: [0.08, 1.9, 0.34], L: [0.08, 1.9, -0.34], eR: [0, -0.3, 1], eL: [0, -0.3, -1], pR: [0.9, 0, -0.3], pL: [0.9, 0, 0.3], fR: [0, 1, 0.15], fL: [0, 1, -0.15], gR: 0.6, gL: 0.6 }), at(1.0, { hip: [0, 0.92, 0], cl: -5, look: [2, 13], R: [0.07, 1.87, 0.37], L: [0.09, 1.88, -0.33], eR: [0, -0.3, 1], eL: [0, -0.3, -1], pR: [0.9, 0, -0.3], pL: [0.9, 0, 0.3], fR: [0, 1, 0.15], fL: [0, 1, -0.15], gR: 0.6, gL: 0.6 }), at(1.35, { cl: 4, look: [0, 0], R: [0.2, 1.2, 0.4], L: [0.2, 1.2, -0.4] }), at(1.7), at(1.9)], 0.16, 0.42, 1.05),
  // Nothing much: a nod, and a hand dusted off on the other.
  mood([at(0), at(0.3, { cl: 7, look: [0, -10], R: [0.27, 1.12, 0.03], L: [0.27, 1.08, -0.04], pR: [0, -0.4, -1], pL: [0, 0.4, 1], fR: [0.85, 0.4, -0.2], fL: [0.85, 0.4, 0.2], gR: 0.1, gL: 0.1 }), at(0.45, { cl: 7, look: [0, 4], R: [0.24, 1.05, 0.03], L: [0.29, 1.15, -0.04], pR: [0, 0.4, -1], pL: [0, -0.4, 1], fR: [0.85, 0.4, -0.2], fL: [0.85, 0.4, 0.2], gR: 0.1, gL: 0.1 }), at(0.6, { cl: 6, look: [0, -8], R: [0.29, 1.15, 0.03], L: [0.24, 1.05, -0.04], pR: [0, -0.4, -1], pL: [0, 0.4, 1], fR: [0.85, 0.4, -0.2], fL: [0.85, 0.4, 0.2], gR: 0.1, gL: 0.1 }), at(0.76, { cl: 6, look: [0, 3], R: [0.25, 1.06, 0.03], L: [0.28, 1.13, -0.04], pR: [0, 0.4, -1], pL: [0, -0.4, 1], fR: [0.85, 0.4, -0.2], fL: [0.85, 0.4, 0.2], gR: 0.1, gL: 0.1 }), at(1.15, { cl: 2, look: [0, 2] }), at(1.5)]),
];
const ON_HEAD = { eR: [0.25, 0.1, 1] as [number, number, number], eL: [0.25, 0.1, -1] as [number, number, number], pR: [-0.5, -0.8, -0.3] as [number, number, number], pL: [-0.5, -0.8, 0.3] as [number, number, number], fR: [-0.7, 0.2, -0.65] as [number, number, number], fL: [-0.7, 0.2, 0.65] as [number, number, number], gR: 0.15, gL: 0.15 };
export const SORRY: readonly Motion[] = [
  // Both hands on the head, and it takes a while.
  mood([at(0), at(0.2, { cl: 6, look: [0, 4], R: [0.24, 1.2, 0.3], L: [0.24, 1.2, -0.3] }), at(0.45, { hip: [-0.02, 0.9, 0], cl: -3, look: [0, 10], R: [0.09, 1.665, 0.125], L: [0.09, 1.665, -0.125], ...ON_HEAD }), at(1.2, { hip: [-0.02, 0.905, 0], cl: 2, look: [8, 2], R: [0.1, 1.66, 0.125], L: [0.1, 1.66, -0.125], ...ON_HEAD }), at(1.6, { cl: 8, look: [0, -14], R: [0.14, 1.0, 0.3], L: [0.14, 1.0, -0.3] }), at(2.1)], 0, 0.3, 1, (t, b) => { const k = span(t, 0.3, 0.46, 1.25, 1.5); for (const i of [0, 1] as const) { const s = i ? -1 : 1; onHead(b, i, [0.0, 0.2, 0.055 * s], [0, -1, -0.15 * s], [-0.35, 0.1, -0.9 * s], k, [0.25, 0.1, s]); } }),
  // Hands on the hips, eyes on the ground, a shake of the head.
  mood([at(0), at(0.4, { hip: [0, 0.91, 0.015], cl: 6, look: [0, -26], R: [-0.02, 1.0, 0.225], L: [-0.02, 1.0, -0.225], eR: [-0.5, 0, 1], eL: [-0.5, 0, -1], pR: [-0.1, -0.25, -1], pL: [-0.1, -0.25, 1], fR: [0.75, -0.55, -0.35], fL: [0.75, -0.55, 0.35], gR: 0.2, gL: 0.2 }), ...[0.75, 1.05, 1.35].map((t, i) => at(t, { hip: [0, 0.91, 0.015], cl: 7, look: [i % 2 ? -13 : 13, -25], R: [-0.02, 1.0, 0.225], L: [-0.02, 1.0, -0.225], eR: [-0.5, 0, 1], eL: [-0.5, 0, -1], pR: [-0.1, -0.25, -1], pL: [-0.1, -0.25, 1], fR: [0.75, -0.55, -0.35], fL: [0.75, -0.55, 0.35], gR: 0.2, gL: 0.2 })), at(1.8, { cl: 4, look: [0, -8] }), at(2.2)], 0.12, 0.4, 1.4),
  // The arm is thrown down: away with it.
  mood([at(0), at(0.2, { cl: -2, look: [0, 6], R: [0.12, 1.46, 0.34], eR: [-0.4, -0.5, 0.9], gR: 0.3 }), at(0.4, { hip: [0, 0.89, 0], cl: 14, cy: 10, look: [0, -16], R: [0.34, 0.9, 0.22], gR: 0.15 }), at(0.6, { hip: [0, 0.905, 0], cl: 8, cy: 4, look: [-10, -12], R: [0.1, 0.87, 0.3] }), at(1.1, { cl: 5, look: [-6, -8] }), at(1.6)]),
];
/** One after the other, never the same twice in a row. */
export class Mood { private n = Math.floor(Math.random() * 3); next(good: boolean): Motion { this.n += 1 + (Math.random() < 0.4 ? 1 : 0); return (good ? GLAD : SORRY)[this.n % 3]; } }
