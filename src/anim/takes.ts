/** The other ways to make the gestures of the wheel: whoever presses the same button again sees another one, which begins and ends differently. The first ones are in gestures.ts, and
 *  which belongs to which is in game/emotes.ts.
 *  Look at them: node tests/tools/strip.mjs out.png --sides behind,quarter --n 14 emote:clap#1 emote:clap#2 */
import { clip, clipsReady, type Motion } from './clips';
import { alive, bell, clamp, cut, drift, ramp, shoulders, span, tip } from './cut';
import { flow, type Stage } from './flow';
import * as G from './gestures';
import { DOING, type Sketch } from './modes';
import { move, type Key } from './moves';
import { B, type Body } from './rig';
import { nudge } from './solve';

const { sin, cos, exp, PI } = Math, { at, drawn, onHead, past, collars } = G, A = G.A;
type Two = Partial<Key>;
/** Whole poses for a gesture that ends by itself, with a breath in it. */
const told = (keys: Key[], top?: (t: number, b: Body) => void, calm = 0.6) => cut([{ m: move(keys) }], { top: (t, b) => { alive(b, t, calm); top?.(t, b); } });

// ---------------------------------------------------------------- applause --
/** Hands that meet at `x`, `y` in front of the body: `wide` is how far they are apart between two claps, and how the right one lies on the left. */
function claps(times: readonly (readonly [number, number])[], end: number, place: (t: number) => readonly [x: number, y: number, z: number, wide: number], body: (s: Sketch, t: number, hit: number, on: number) => void): Motion {
  const n = times.length;
  return drawn((s, t) => {
    const p = s.p, k = ramp(t, times[0][0] - 0.3, times[0][0] - 0.04) * (1 - ramp(t, end - 0.5, end - 0.05));
    let i = 0; while (i < n - 1 && t > times[i][0]) i++;
    const a = i ? times[i - 1][0] : times[0][0] - 0.3, b = times[i][0], u = clamp((t - a) / (b - a)), [x, y, z, most] = place(t), wide = (t > times[n - 1][0] ? 0 : sin(PI * u ** 0.85)) * most * (0.5 + 0.5 * times[i][1]);
    let hit = 0; for (const [c] of times) if (t > c) { const v = (t - c) / 0.06; hit += v * exp(1 - v); }
    DOING.stand(s, 3, 0.021, 0); const high = ramp(y, 1.4, 1.75);
    s.hand(0, x - 0.02 * wide, y + 0.012 + 0.05 * wide, z + 0.03 + 0.17 * wide).hand(1, x, y - 0.012 * wide, z - 0.03 - (0.06 + 0.11 * high) * wide);
    s.bend(0, -0.25 + 0.3 * high, -1, 0.95 + 0.6 * high).bend(1, -0.25 + 0.3 * high, -1, -0.85 - 0.7 * high).palm(0, -0.1, -0.1, -1).palm(1, 0.1, 0.35 * (1 - high), 1).tips(0, 0.62 - 0.5 * high, 0.8, -0.1).tips(1, 0.75 - 0.6 * high, 0.65 + 0.2 * high, 0.2);
    p.grip[0] = p.grip[1] = 0.3 - 0.2 * k; body(s, t, hit * k, k);
    if (k < 1) for (const h of [0, 1] as const) { const q = h ? -1 : 1, H = p.hands[h]; H[0] = 0.05 + (H[0] - 0.05) * k; H[1] = 0.865 + (H[1] - 0.865) * k; H[2] = q * 0.265 + (H[2] - q * 0.265) * k + q * 0.07 * sin(PI * k); }
  }, { length: end });
}
/** Small and quick, held to one side, with a nod: that was nice. */
export const CLAPS_SMALL: readonly (readonly [number, number])[] = [[0.38, 0.4], [0.6, 0.5], [0.81, 0.55], [1.03, 0.55], [1.25, 0.6], [1.46, 0.55], [1.68, 0.5], [1.92, 0.45], [2.2, 0.35]];
export const CLAP_SMALL = claps(CLAPS_SMALL, 2.95, (t) => [0.27, 1.27 + 0.02 * sin(t * 3), 0.1, 0.62], (s, t, hit, on) => {
  const p = s.p; s.hip(0, 0.913 - 0.004 * hit, 0.028 * on); p.hips[2] = -0.05 * on; p.chest[2] = 0.05 * on; p.twist = -0.12 * on; p.lean = 0.02 + 0.012 * hit; p.tilt = 0.13 * on; p.face = 0.14 * on; p.look = 0.05 + 0.2 * bell(t, 1.1, 0.5) + 0.2 * bell(t, 1.62, 0.5) + 0.05 * hit;
});
/** Slow at first, one by one, then faster and higher, and both fists at the end. */
export const CLAPS_SLOW: readonly (readonly [number, number])[] = [[0.42, 0.9], [1.14, 1], [1.76, 1], [2.24, 1], [2.6, 1], [2.88, 1], [3.12, 1], [3.36, 1], [3.6, 1]];
export const CLAP_SLOW = claps(CLAPS_SLOW, 4.5, (t) => { const h = ramp(t, 1.8, 3.0); return [0.34 - 0.18 * h, 1.12 + 0.62 * h, 0, 1.25 - 0.35 * h]; }, (s, t, hit, on) => {
  const p = s.p, h = ramp(t, 1.8, 3.0), w = sin((t - 0.4) * 2.6), up = span(t, 3.64, 3.86, 4.0, 4.4);
  s.hip(-0.01, 0.9 - 0.02 * hit, 0.024 * w * on); p.hips[2] = -0.05 * w * on; p.chest[2] = 0.04 * w * on; p.lean = 0.05 * (1 - h) - 0.05 * h + 0.03 * hit; p.look = 0.06 - 0.2 * h * on + 0.16 * hit; p.tilt = 0.05 * w * on; p.shrug[0][0] = p.shrug[1][0] = 0.1 * h * on;
  if (up) { for (const i of [0, 1] as const) { const z = i ? -1 : 1, H = p.hands[i]; H[0] += (0.06 - H[0]) * up; H[1] += (1.74 - H[1]) * up; H[2] += (z * 0.4 - H[2]) * up; s.bend(i, 0.1, -0.4, z).palm(i, 0.5 * up, 0, -z).tips(i, 0, 1, 0); p.grip[i] = 0.1 + 0.9 * up; } p.hip[1] += 0.012 * up; }
});

// ------------------------------------------------------------------ joy --
/** Yes! Down with the fist, once more, and up with it, off the ground. */
export const CHEER_FIST = (() => {
  const wide: Two = { rf: [0.02, 0.17, -14], lf: [0.12, -0.17, 12] }, low = (d: number): Two => ({ ...wide, hip: [0.0, 0.86 - d, 0], hl: 8, cl: 20, cy: -14, look: [4, -10], R: [0.2, 1.08, 0.27], eR: [-1, -0.5, 0.4], fR: [0.7, 0.5, -0.3], pR: [-0.5, 0.2, -1], gR: 1, L: [0.16, 0.95, -0.3], gL: 1 }),
    high = (d: number): Two => ({ ...wide, hip: [-0.01, 0.905 + d, 0], hl: -2, cl: -3, cy: 6, look: [0, 8], R: [0.26, 1.52, 0.3], eR: [-0.1, -1, 0.5], fR: [0, 1, 0], pR: [-1, 0, -0.2], gR: 1, L: [0.12, 1.0, -0.33], gL: 0.9 });
  return told([
    at(0), at(0.26, high(0)), at(0.46, { ...low(0), late: 1.25 }), at(0.62, low(-0.015)), at(0.84, high(0)), at(1.02, { ...low(0.02), late: 1.25 }), at(1.2, low(0.005)),
    at(1.42, { ...wide, hip: [-0.02, 0.76, 0], hl: 18, cl: 32, cy: -10, look: [0, -6], R: [0.02, 0.8, 0.34], gR: 1, L: [-0.05, 0.86, -0.36], gL: 1 }),
    at(1.66, { rf: [0.02, 0.17, -14, 40, 0], lf: [0.12, -0.17, 12, 40, 0], hip: [0.02, 0.985, 0], hl: -4, cl: -8, cy: 14, look: [0, 18], R: [0.1, 1.93, 0.18], eR: [0, 0, 1], fR: [0, 1, 0], pR: [0, 0, -1], gR: 1, L: [0.1, 1.05, -0.36], gL: 1 }),
    at(1.82, { rf: [0.02, 0.17, -14, 34, 0.2], lf: [0.12, -0.17, 12, 50, 0.24], hip: [0.02, 1.13, 0], hl: -4, cl: -8, cy: 16, look: [0, 20], R: [0.08, 2.1, 0.18], eR: [0, 0, 1], fR: [0, 1, 0], pR: [0, 0, -1], gR: 1, L: [0.08, 1.2, -0.4], gL: 1 }),
    at(2.02, { rf: [0.02, 0.17, -14, 20], lf: [0.12, -0.17, 12, 20], hip: [0.01, 0.93, 0], hl: 0, cl: 0, cy: 10, look: [0, 12], R: [0.1, 1.86, 0.2], eR: [0, 0, 1], fR: [0, 1, 0], pR: [0, 0, -1], gR: 1, L: [0.1, 1.0, -0.36], gL: 1 }),
    at(2.16, { ...wide, hip: [-0.01, 0.82, 0], hl: 9, cl: 14, cy: 6, look: [0, 6], R: [0.13, 1.76, 0.24], eR: [0, 0, 1], fR: [0, 1, 0], pR: [0, 0, -1], gR: 1, L: [0.1, 0.92, -0.34], gL: 1 }),
    ...[0, 1, 2, 3].map((i) => at(2.42 + i * 0.2, { ...wide, hip: [0, 0.905, i % 2 ? 0.02 : -0.01], cy: 4, look: [i % 2 ? 8 : -8, 6], R: [0.12, i % 2 ? 1.72 : 1.87, 0.24], eR: [0, 0, 1], fR: [0, 1, 0], pR: [0, 0, -1], gR: 1, L: [0.08, 0.95, -0.32], gL: 0.9 })),
    at(3.3, { ...wide, hip: [0, 0.91, 0], look: [0, -3], R: [0.24, 1.25, 0.32], gR: 0.6, L: [0.06, 0.89, -0.28], gL: 0.4 }), at(3.62, { look: [0, 2] }), at(3.9),
  ], undefined, 0.4);
})();
/** Hands to the head, cannot believe it, and then both arms wide open to the sky. */
export const CHEER_WOW = told([
  at(0), at(0.3, { hip: [-0.01, 0.9, 0], cl: 4, look: [0, 4], R: [0.24, 1.4, 0.3], L: [0.24, 1.4, -0.3], gR: 0.1, gL: 0.1 }),
  ...[0.55, 0.95, 1.3].map((t, i) => at(t, { hip: [-0.03, 0.89 - 0.01 * i, i === 1 ? 0.015 : -0.01], hl: -2, cl: i === 1 ? 2 : -4, look: [[0, -16, 14][i], i === 1 ? -4 : 6], R: [0.05, 1.66, 0.2], L: [0.05, 1.66, -0.2], eR: [0.35, 0, 1], eL: [0.35, 0, -1], gR: 0.1, gL: 0.1 })),
  at(1.58, { hip: [-0.03, 0.81, 0], hl: 10, cl: 22, look: [0, -6], R: [0.26, 1.28, 0.16], L: [0.26, 1.28, -0.16], gR: 0.8, gL: 0.8 }),
  at(1.9, { hip: [0.01, 0.925, 0], hl: -5, cl: -13, look: [0, 26], R: [0.02, 1.76, 0.58], L: [0.02, 1.76, -0.58], eR: [0, -0.6, 1], eL: [0, -0.6, -1], pR: [0.6, 0.7, 0], pL: [0.6, 0.7, 0], fR: [0, 0.8, 0.6], fL: [0, 0.8, -0.6], gR: 0.1, gL: 0.1, rf: [0.11, 0.13, -12], lf: [0.09, -0.13, 12] }),
  at(2.3, { hip: [0.01, 0.92, 0.02], hl: -4, cl: -12, cs: 4, look: [16, 24], R: [0.02, 1.73, 0.6], L: [0.02, 1.8, -0.56], eR: [0, -0.6, 1], eL: [0, -0.6, -1], pR: [0.6, 0.7, 0], pL: [0.6, 0.7, 0], fR: [0, 0.8, 0.6], fL: [0, 0.8, -0.6], gR: 0.1, gL: 0.1 }),
  at(2.7, { hip: [0.01, 0.92, -0.02], hl: -4, cl: -12, cs: -4, look: [-16, 24], R: [0.02, 1.8, 0.56], L: [0.02, 1.73, -0.6], eR: [0, -0.6, 1], eL: [0, -0.6, -1], pR: [0.6, 0.7, 0], pL: [0.6, 0.7, 0], fR: [0, 0.8, 0.6], fL: [0, 0.8, -0.6], gR: 0.1, gL: 0.1 }),
  at(3.1, { hip: [0, 0.91, 0], cl: 2, look: [0, 2], R: [0.2, 1.24, 0.44], L: [0.2, 1.24, -0.44] }), at(3.45, { cl: 3, look: [0, -5] }), at(3.8),
], (t, b) => { const k = span(t, 0.36, 0.55, 1.36, 1.52); for (const i of [0, 1] as const) { const z = i ? -1 : 1; onHead(b, i, [0.03, 0.17, 0.115 * z], [0.1, -0.35, -z], [-0.35, 0.75, -0.45 * z], k, [0.35, 0, z]); } shoulders(b, 0.12 * span(t, 0.4, 0.6, 1.3, 1.6)); });

// ---------------------------------------------------------- without a word --
/** What do I know? Both hands are thrown up and fall against the thighs. */
export const SHRUG_THROW = told([
  at(0), at(0.2, { hip: [0, 0.895, 0], cl: 8, look: [-6, -6], R: [0.12, 0.88, 0.24], L: [0.12, 0.88, -0.24] }), at(0.46, { hip: [-0.02, 0.925, 0], hl: -3, cl: -9, look: [-20, 12, 4], R: [0.24, 1.42, 0.42], L: [0.24, 1.4, -0.42], pR: [0.2, 1, -0.2], pL: [0.2, 1, 0.2], fR: [0.4, 0.4, 0.8], fL: [0.4, 0.4, -0.8], gR: 0.08, gL: 0.08 }),
  at(0.72, { hip: [-0.02, 0.92, 0], hl: -2, cl: -7, look: [-26, 14, 6], R: [0.24, 1.36, 0.45], L: [0.24, 1.34, -0.45], pR: [0.2, 1, -0.2], pL: [0.2, 1, 0.2], fR: [0.4, 0.3, 0.85], fL: [0.4, 0.3, -0.85], gR: 0.08, gL: 0.08 }),
  at(0.98, { hip: [0, 0.89, 0], hl: 3, cl: 9, look: [-6, -14, 2], R: [0.07, 0.88, 0.225], L: [0.07, 0.88, -0.225], pR: [0, 0, -1], pL: [0, 0, 1], gR: 0.1, gL: 0.1, late: 1.8 }), at(1.12, { hip: [0, 0.9, 0], hl: 3, cl: 8, look: [4, -16, 1], R: [0.08, 0.9, 0.235], L: [0.08, 0.9, -0.235], pR: [0, 0, -1], pL: [0, 0, 1], gR: 0.15, gL: 0.15 }),
  at(1.4, { hip: [0, 0.905, 0.004], cl: 6, look: [14, -12, -2] }), at(1.68, { cl: 4, look: [-8, -9, 1] }), at(2.0, { look: [0, -2] }), at(2.3),
], (t, b) => shoulders(b, 0.3 * span(t, 0.25, 0.45, 0.72, 0.9) - 0.1 * bell(t, 1.05, 0.4)));

/** Both hands over the face, a long breath, and they slide down. */
export const FACEPALM_BOTH = told([
  at(0), at(0.3, { hip: [0, 0.905, 0], cl: 5, look: [0, -8], R: [0.28, 1.28, 0.2], L: [0.28, 1.28, -0.2], gR: 0.1, gL: 0.1 }), at(0.6, { hip: [-0.02, 0.89, 0], hl: 5, cl: 16, look: [0, -26], R: [0.24, 1.42, 0.1], L: [0.24, 1.42, -0.1], eR: [0.1, -1, 0.7], eL: [0.1, -1, -0.7], gR: 0.1, gL: 0.1 }),
  at(1.1, { hip: [-0.02, 0.9, 0], hl: 3, cl: 10, look: [4, -20], R: [0.24, 1.44, 0.1], L: [0.24, 1.44, -0.1], eR: [0.1, -1, 0.7], eL: [0.1, -1, -0.7], gR: 0.1, gL: 0.1 }), at(1.6, { hip: [-0.02, 0.885, 0], hl: 6, cl: 18, look: [-4, -30], R: [0.24, 1.4, 0.1], L: [0.24, 1.4, -0.1], eR: [0.1, -1, 0.7], eL: [0.1, -1, -0.7], gR: 0.1, gL: 0.1 }),
  at(2.1, { hip: [-0.02, 0.91, 0], hl: -2, cl: -4, look: [0, 16], R: [0.2, 1.36, 0.11], L: [0.2, 1.36, -0.11], eR: [0, -1, 0.7], eL: [0, -1, -0.7], gR: 0.25, gL: 0.25 }), at(2.42, { hip: [0, 0.905, 0], cl: 7, look: [0, -8], R: [0.2, 0.98, 0.22], L: [0.2, 0.98, -0.22] }), at(2.75, { look: [0, -3] }), at(3.05),
], (t, b) => { const d = ramp(t, 1.55, 2.12), k = span(t, 0.42, 0.62, 2.02, 2.25); for (const i of [0, 1] as const) { const z = i ? -1 : 1; onHead(b, i, [0.14, 0.05 - 0.13 * d, 0.075 * z], [-1, 0.05, -0.25 * z], [-0.05, 0.95, -0.25 * z], k, [0.15, -1, 0.65 * z]); } shoulders(b, 0.16 * bell(t, 1.1, 0.9) - 0.08 * span(t, 1.5, 1.9, 2.2, 2.6)); });
/** Two fingers at the bridge of the nose, the other hand holds the elbow, and the head says no. */
export const FACEPALM_NOSE = told([
  at(0), at(0.32, { hip: [0, 0.91, 0.01], cl: 4, look: [12, 4], R: [0.28, 1.2, 0.18], L: [0.24, 1.02, -0.18] }), at(0.66, { hip: [-0.01, 0.905, 0.018], hl: 2, cl: 9, look: [0, -22], R: [0.24, 1.42, 0.07], eR: [0.1, -1, 0.35], L: [0.2, 1.1, 0.02], eL: [-0.2, -0.8, -0.8], fL: [0, 0.15, 1], pL: [-1, 0.2, 0], gR: 0.75, gL: 0.35 }),
  ...[1.0, 1.35, 1.7, 2.05].map((t, i) => at(t, { hip: [-0.01, 0.905, 0.018 - 0.004 * i], hl: 2, cl: 9 + (i === 3 ? 3 : 0), look: [i % 2 ? -11 : 11, -24], R: [0.24, 1.42, 0.07], eR: [0.1, -1, 0.35], L: [0.2, 1.1, 0.02], eL: [-0.2, -0.8, -0.8], fL: [0, 0.15, 1], pL: [-1, 0.2, 0], gR: 0.75, gL: 0.35 })),
  at(2.4, { hip: [0, 0.908, 0.004], cl: 2, look: [6, 8], R: [0.36, 1.26, 0.24], pR: [0, 1, -0.2], fR: [0.9, 0.3, 0.3], gR: 0.15, L: [0.16, 0.98, -0.16] }), at(2.72, { cl: 5, look: [0, -8], R: [0.14, 0.92, 0.27] }), at(3.05),
], (t, b) => onHead(b, 0, [0.165, 0.06, 0.03], [-0.75, 0.05, -0.6], [-0.35, 0.85, -0.3], span(t, 0.45, 0.66, 2.08, 2.28), [0.1, -1, 0.4]));

/** A hand on the heart, the other one behind the back, and a small one to each side. */
export const BOW_HEART = told((() => {
  const h: Two = { R: [0.17, 1.24, -0.03], eR: [-0.1, -0.9, 0.8], fR: [0.05, 0.2, -1], pR: [-1, 0, 0], gR: 0.12, L: [-0.17, 0.97, -0.02], eL: [-0.4, 0, -1], fL: [0, -0.3, 1], pL: [-1, 0, 0], gL: 0.3, rf: [0.06, 0.07, -8], lf: [0.05, -0.07, 8] };
  return [at(0), at(0.34, { hip: [0, 0.918, 0], cl: -2, look: [0, 6], R: [0.24, 1.14, 0.18], L: [-0.08, 0.94, -0.3], rf: [0.06, 0.07, -8, 6, 0.01] }), at(0.62, { ...h, hip: [0, 0.925, 0], cl: -3, look: [0, 7] }),
    at(1.05, { ...h, hip: [-0.1, 0.9, 0], hl: 24, cl: 40, look: [0, -34] }), at(1.32, { ...h, hip: [-0.1, 0.9, 0], hl: 25, cl: 42, look: [0, -36] }), at(1.7, { ...h, hip: [-0.02, 0.92, 0], hl: 3, cl: 3, look: [26, 4] }),
    at(1.98, { ...h, hip: [-0.05, 0.912, 0], hl: 10, cl: 17, cy: 14, look: [30, -14] }), at(2.26, { ...h, hip: [-0.01, 0.92, 0], hl: 2, cl: 3, look: [0, 5] }), at(2.54, { ...h, hip: [-0.05, 0.912, 0], hl: 10, cl: 17, cy: -14, look: [-30, -14] }),
    at(2.84, { ...h, hip: [0, 0.92, 0], cl: 1, look: [-8, 4] }), at(3.14, { hip: [0, 0.918, 0], look: [0, 2], R: [0.24, 1.02, 0.2], L: [-0.04, 0.92, -0.3] }), at(3.5)];
})());
/** With a coat that is not there: one foot behind the other, the knees give, and the hem is held out. */
export const BOW_CURTSY = told((() => {
  const hem = (y: number, z: number): Two => ({ R: [0.03, y, z], L: [0.03, y, -z], eR: [-0.4, -0.2, 1], eL: [-0.4, -0.2, -1], fR: [0.2, -1, 0.3], fL: [0.2, -1, -0.3], pR: [0, 0, -1], pL: [0, 0, 1], gR: 0.65, gL: 0.65 }), cross: Two = { rf: [-0.24, -0.09, -20, 32], lf: [0.09, -0.1, 18] };
  return [at(0), at(0.3, { hip: [0, 0.905, -0.03], look: [0, -8], ...hem(0.86, 0.29) }), at(0.62, { ...cross, hip: [-0.02, 0.915, -0.05], cl: -3, look: [0, 6], ...hem(0.99, 0.44) }), at(1.1, { ...cross, hip: [-0.06, 0.72, -0.05], hl: 6, cl: 15, look: [-6, -20, 6], ...hem(0.86, 0.5) }),
    at(1.4, { ...cross, hip: [-0.06, 0.705, -0.05], hl: 6, cl: 16, look: [-6, -24, 7], ...hem(0.85, 0.51) }), at(1.85, { ...cross, hip: [-0.03, 0.9, -0.045], cl: -2, look: [0, 9], ...hem(0.99, 0.44) }), at(2.2, { hip: [0, 0.915, -0.02], look: [8, 3, -5], R: [0.05, 0.92, 0.32], L: [0.05, 0.92, -0.32] }), at(2.5, { look: [0, 1] }), at(2.8)];
})());

/** One arm up, the other hand feels whether it is real, a kiss for it; and the same for the other one, shorter. */
export const FLEX_ONE = (() => {
  const w: Two = { rf: [0.02, 0.18, -18], lf: [0.12, -0.17, 14] }, R: Two = { R: [0.05, 1.62, 0.37], eR: [0.1, -0.12, 1], fR: [0, 0.4, -1], pR: [-0.4, -1, -0.3], gR: 1 }, L: Two = { L: [0.05, 1.62, -0.37], eL: [0.1, -0.12, -1], fL: [0, 0.4, 1], pL: [-0.4, -1, 0.3], gL: 1 };
  const feel = (d: number): Two => ({ ...w, ...R, hip: [0, 0.9, 0.022], hl: -2, cl: -3, cs: 5, cy: 6, look: [-58, 0, 6], L: [0.13, 1.44 + d, 0.2], eL: [0.5, -0.9, -0.4], fL: [-0.2, 0.3, 1], pL: [-0.5, 0.4, 0.2], gL: 0.15 });
  return told([
    at(0), at(0.28, { ...w, hip: [0, 0.885, 0], hl: 5, cl: 12, cy: -8, look: [-10, -8], R: [0.24, 0.95, 0.3], gR: 0.8, L: [0.1, 0.9, -0.28] }), at(0.6, { ...w, ...R, hip: [0, 0.908, 0.02], hl: -3, cl: -6, cs: 4, look: [-40, 6, 4], L: [0.02, 1.0, -0.23], eL: [-0.35, 0, -1], fL: [0.75, -0.45, 0.5], gL: 0.2 }),
    at(0.95, feel(0)), at(1.12, feel(-0.03)), at(1.28, feel(0)), at(1.44, feel(-0.03)), at(1.78, { ...w, ...R, R: [0.1, 1.6, 0.3], hip: [0, 0.905, 0.02], cs: 6, look: [-70, -6, 14], L: [0.06, 0.95, -0.28], gL: 0.3 }), at(1.96, { ...w, ...R, R: [0.09, 1.6, 0.3], hip: [0, 0.905, 0.024], cs: 7, look: [-72, -10, 17], L: [0.06, 0.94, -0.28] }),
    at(2.3, { ...w, hip: [0, 0.89, 0], hl: 3, cl: 8, look: [0, 0], R: [0.2, 1.1, 0.3], L: [0.24, 0.98, -0.3], gR: 0.6, gL: 0.8 }), at(2.62, { ...w, ...L, hip: [0, 0.908, -0.02], hl: -3, cl: -6, cs: -4, look: [44, 5, -4], R: [0.02, 1.0, 0.23], eR: [-0.35, 0, 1], fR: [0.75, -0.45, -0.5], gR: 0.2 }),
    at(2.95, { ...w, ...L, hip: [0, 0.905, -0.024], hl: -3, cl: -6, cs: -6, look: [60, 3, -7], R: [0.02, 1.0, 0.23], eR: [-0.35, 0, 1], fR: [0.75, -0.45, -0.5], gR: 0.2 }), at(3.3, { ...w, ...L, L: [0.05, 1.66, -0.38], hip: [0, 0.91, -0.02], hl: -3, cl: -7, cs: -5, look: [10, 8], R: [0.02, 1.0, 0.23], eR: [-0.35, 0, 1], fR: [0.75, -0.45, -0.5], gR: 0.2 }),
    at(3.65, { hip: [0, 0.905, 0], cl: 3, look: [0, -6], R: [0.08, 0.92, 0.28], L: [0.2, 1.05, -0.3] }), at(4.05),
  ], (t, b) => { const q = 0.005 * sin(t * 59) * (span(t, 0.6, 0.75, 1.9, 2.1) + span(t, 2.65, 2.8, 3.3, 3.5)); if (q) { nudge(b, B.chest, q); b.solve(); } }, 0.5);
})();
/** An archer: draws, aims a long way up, lets go, and looks after it. */
export const FLEX_ARCHER = (() => {
  const w: Two = { rf: [-0.16, 0.2, -50], lf: [0.22, -0.1, 0] }, bow = (r: number): Two => ({ ...w, hip: [0, 0.89, 0], hy: -40, cy: -58, cs: -6, look: [6, 14], L: [0.5, 1.68, -0.18], eL: [0, -1, -0.4], fL: [0.3, 1, 0], pL: [1, 0.1, 0.2], gL: 0.9, R: [0.46 - r, 1.62 - 0.06 * r, -0.1 + 0.3 * r], eR: [-0.6, 0.3, 1], fR: [0.9, 0.3, -0.3], pR: [-0.2, 0, -1], gR: 0.9 });
  return told([
    at(0), at(0.3, { hip: [0, 0.9, 0.01], cl: 4, look: [0, -4], R: [0.24, 1.05, 0.12], L: [0.28, 1.1, -0.16], gL: 0.8, rf: [-0.1, 0.18, -40, 10, 0.03] }), at(0.72, bow(0.02)), at(1.35, bow(0.42)), at(1.9, bow(0.45)), at(1.98, { ...bow(0.45), R: [-0.12, 1.55, 0.34], gR: 0.1, snap: true }), at(2.2, { ...bow(0.45), look: [6, 20], R: [-0.16, 1.5, 0.38], gR: 0.15, L: [0.51, 1.66, -0.18] }),
    at(2.7, { ...w, hip: [0, 0.9, 0], hy: -30, cy: -30, look: [8, 24], L: [0.36, 1.3, -0.24], gL: 0.5, R: [-0.02, 1.1, 0.36] }), at(3.0, { ...w, hip: [0, 0.905, 0], hy: -15, cy: -10, look: [4, 10], L: [0.05, 0.98, -0.23], eL: [-0.35, 0, -1], fL: [0.75, -0.45, 0.5], R: [0.04, 0.99, 0.23], eR: [-0.35, 0, 1], fR: [0.75, -0.45, -0.5], gL: 0.2, gR: 0.2 }),
    at(3.6, { ...w, hip: [0, 0.905, 0], hy: -12, cy: -6, look: [-2, 5], L: [0.05, 0.98, -0.23], eL: [-0.35, 0, -1], fL: [0.75, -0.45, 0.5], R: [0.04, 0.99, 0.23], eR: [-0.35, 0, 1], fR: [0.75, -0.45, -0.5], gL: 0.2, gR: 0.2 }), at(3.95, { hip: [0, 0.91, 0], look: [0, -3], rf: [-0.02, 0.15, -20, 12, 0.03] }), at(4.3),
  ], undefined, 0.4);
})();

/** Over one side and the other, a leg by its foot, the arms behind: without a recording. */
export const STRETCH_SIDES = (() => {
  const w: Two = { rf: [0.09, 0.2, -14], lf: [0.09, -0.2, 14] };
  const over = (d: 1 | -1, k: number): Two => ({ ...w, hip: [0, 0.905, -0.045 * d * k], hs: 6 * d * k, cs: 30 * d * k, look: [0, 4, 24 * d * k], ...(d > 0 ? { L: [0.04, 1.93 - 0.05 * k, 0.12 * k], eL: [0, 0.3, -1], fL: [0, 0.8, 0.6 * k], gL: 0.1, R: [0.03, 0.86, 0.29], eR: [-0.5, 0, 1], gR: 0.2 } : { R: [0.04, 1.93 - 0.05 * k, -0.12 * k], eR: [0, 0.3, 1], fR: [0, 0.8, -0.6 * k], gR: 0.1, L: [0.03, 0.86, -0.29], eL: [-0.5, 0, -1], gL: 0.2 }) }) as Two;
  const wing: Two = { R: [-0.27, 0.99, 0.05], L: [-0.27, 0.99, -0.05], eR: [-0.4, 0.2, 1], eL: [-0.4, 0.2, -1], pR: [0, 0, -1], pL: [0, 0, 1], fR: [-0.4, -1, 0], fL: [-0.4, -1, 0], gR: 0.5, gL: 0.5 };
  return told([
    at(0), at(0.45, { ...w, hip: [0, 0.905, 0], cl: 2, look: [0, 2], L: [0.12, 1.45, -0.5], eL: [0, -0.3, -1], gL: 0.1, rf: [0.09, 0.2, -14] }), at(1.0, over(1, 0.4)), at(1.55, over(1, 1)), at(2.1, over(1, 1.06)), at(2.65, { ...w, hip: [0, 0.905, 0], look: [0, 3], L: [0.14, 1.35, -0.48], eL: [0, -0.4, -1], R: [0.14, 1.35, 0.48], eR: [0, -0.4, 1], gR: 0.1, gL: 0.1 }),
    at(3.2, over(-1, 0.6)), at(3.65, over(-1, 1)), at(4.2, over(-1, 1.06)), at(4.75, { ...w, hip: [0, 0.905, 0], look: [0, 0], R: [0.08, 1.2, 0.48], L: [0.02, 0.92, -0.32] }), at(5.25, { ...w, ...wing, hip: [0, 0.91, 0], hl: -2, cl: -4, look: [0, 6], R: [-0.2, 0.9, 0.06], L: [-0.2, 0.9, -0.06] }),
    at(5.75, { ...w, ...wing, hip: [0.02, 0.92, 0], hl: -4, cl: -14, look: [0, 22], R: [-0.36, 1.05, 0.05], L: [-0.36, 1.05, -0.05], turn: collars(-2, -8) }), at(6.4, { ...w, ...wing, hip: [0.02, 0.922, 0], hl: -4, cl: -15, look: [0, 24], R: [-0.37, 1.07, 0.05], L: [-0.37, 1.07, -0.05], turn: collars(-2, -8) }),
    at(6.85, { hip: [0, 0.905, 0], cl: 5, look: [0, -6], R: [-0.05, 0.9, 0.32], L: [-0.05, 0.9, -0.32] }), at(7.15, { cl: 2, look: [-6, 0] }), at(7.6),
  ], undefined, 0.5);
})();

// ------------------------------------------------------------ on the ground --
/** Down without a hand: the ankles cross, and the seat goes straight to them. */
const FOLD: Stage[] = [
  { t: 0, p: () => {} }, { t: 0.32, p: (s) => { s.hip(-0.02, 0.84, 0).foot(0, 0.05, A + 0.02, -0.06, -0.15, 0.2).foot(1, -0.03, A, -0.02, 0, 0.1).hands(0.24, 0.98, 0.28); s.p.lean = 0.2; s.p.look = 0.35; } },
  { t: 0.74, p: (s) => { s.hip(-0.14, 0.42, 0).foot(0, 0.06, A + 0.05, -0.1, -0.35, 0.45).foot(1, 0.02, A + 0.05, 0.05, -0.35, 0.4).hands(0.32, 0.72, 0.28); s.p.lean = 0.55; s.p.look = 0.15; } }, { t: 1.1, p: (s) => { G.crossed(s); s.hands(0.22, 0.34, 0.24).palm(0, 0, -1, 0).palm(1, 0, -1, 0).tips(0, 1, -0.3, 0).tips(1, 1, -0.3, 0); s.p.lean = 0.26; s.p.look = 0.1; s.p.face = 0; } },
];
/** The right foot goes back, and over the ground, not through it. */
const STEP_BACK = (s: Sketch) => { s.hip(-0.03, 0.8, -0.01).foot(0, -0.12, 0.2, 0.105, -0.5).foot(1, 0.02, A, -0.105).hand(0, 0.14, 0.78, 0.26).hand(1, 0.18, 0.78, -0.24); s.p.lean = 0.24; s.p.look = 0.25; };
/** Cross-legged and upright, the hands on the knees; and the same with the chin on both fists. */
const upright = (s: Sketch) => { G.crossed(s); s.hand(0, 0.08, 0.275, 0.27).hand(1, 0.08, 0.275, -0.27).palm(0, 0, -1, 0).palm(1, 0, -1, 0).tips(0, 0.9, -0.55, 0.15).tips(1, 0.9, -0.55, -0.15).bend(0, -0.5, -0.4, 1).bend(1, -0.5, -0.4, -1); s.p.lean = 0.04; s.p.look = 0.04; s.p.face = 0; s.p.grip[0] = s.p.grip[1] = 0.2; };
const propped = (s: Sketch) => { G.crossed(s); s.hand(0, 0.19, 0.575, 0.05).hand(1, 0.19, 0.575, -0.05).bend(0, 0.25, -1, 0.55).bend(1, 0.25, -1, -0.55).tips(0, -0.35, 0.9, -0.15).tips(1, -0.35, 0.9, 0.15).palm(0, -0.7, 0.2, -0.6).palm(1, -0.7, 0.2, 0.6); s.p.lean = 0.56; s.p.look = -0.36; s.p.face = 0; s.p.grip[0] = s.p.grip[1] = 0.85; };
const sits = (from: number) => (t: number, b: Body) => { const k = ramp(t, from, from + 0.7); alive(b, t, 0.8 * k, 0.6, true); tip(b, k * 0.45 * drift(t * 0.7, 0.15), k * 0.08 * drift(t * 0.5, 0.6), k * 0.06 * drift(t * 0.4, 0.3)); };
/** Cross-legged: upright for a while, the chin on the fists, back on the hands, the face in the sun. */
export const SIT_CROSSED: Motion = flow([...FOLD, { t: 1.6, p: upright, hold: 7 }, { t: 2.3, p: propped, hold: 7 }, { t: 2.95, p: past(upright, (s) => { s.hand(0, -0.3, 0.2, 0.34).hand(1, -0.3, 0.2, -0.34); s.p.lean = 0; }) },
    { t: 3.5, p: past(upright, (s) => { s.hand(0, -0.52, A - 0.01, 0.23).hand(1, -0.52, A - 0.01, -0.23).tips(0, -0.9, 0, 0.4).tips(1, -0.9, 0, -0.4).bend(0, -1, 0.1, 0.5).bend(1, -1, 0.1, -0.5); s.p.lean = -0.32; s.p.chest[1] = 0.1; s.p.look = -0.22; s.p.grip[0] = s.p.grip[1] = 0.08; }), hold: 8 },
    { t: 4.1, p: past(upright, (s) => { s.hand(0, -0.25, 0.22, 0.34).hand(1, 0.05, 0.34, -0.3); s.p.lean = -0.05; s.p.face = 0.3; }) }, { t: 4.6, p: upright }], { back: 4, top: sits(1.1) });
/** Down over a squat with both hands in front, then on the heels, knees together; later the legs go to one side. */
export const SIT_KNEES: Motion = (() => {
  const kneel = (s: Sketch) => { s.hip(-0.3, 0.315, 0).foot(0, -0.36, 0.1, 0.09, 1.35).foot(1, -0.36, 0.1, -0.09, 1.35).hand(0, -0.06, 0.385, 0.12).hand(1, -0.06, 0.385, -0.12).palm(0, 0, -1, 0).palm(1, 0, -1, 0).tips(0, 0.9, -0.2, -0.4).tips(1, 0.9, -0.2, 0.4).bend(0, -0.7, -0.4, 0.7).bend(1, -0.7, -0.4, -0.7); s.p.seat = true; s.p.lean = 0.04; s.p.look = 0.05; s.p.grip[0] = s.p.grip[1] = 0.15; };
  return flow([{ t: 0, p: () => {} }, { t: 0.18, p: STEP_BACK }, { t: 0.36, p: (s) => { s.hip(-0.08, 0.6, 0).foot(0, -0.24, 0.13, 0.1, -0.75).foot(1, 0.06, A, -0.1).hand(0, 0.2, 0.62, 0.24).hand(1, 0.26, 0.64, -0.2); s.p.lean = 0.42; s.p.look = 0.25; } },
    { t: 0.72, p: (s) => { s.hip(-0.02, 0.5, 0.02).foot(0, -0.42, 0.14, 0.1, -1.2).foot(1, 0.02, 0.1, -0.1, -0.4).hand(0, 0.22, 0.42, 0.2).hand(1, 0.26, 0.5, -0.16); s.p.seat = true; s.p.lean = 0.24; s.p.look = 0.2; } }, { t: 1.05, p: (s) => { kneel(s); s.hip(-0.12, 0.49, 0).foot(0, -0.42, 0.11, 0.09, 1.25).foot(1, -0.42, 0.11, -0.09, 1.25); s.p.lean = 0.2; } },
    { t: 1.5, p: kneel, hold: 9 }, { t: 2.0, p: past(kneel, (s) => { s.hand(0, 0.08, 0.46, 0.02).hand(1, 0.08, 0.46, -0.02).palm(0, -0.8, 0.2, -0.4).palm(1, -0.8, 0.2, 0.4); s.p.lean = 0.16; s.p.look = 0.35; }), hold: 3.5 }, { t: 2.6, p: past(kneel, (s) => { s.p.look = -0.3; s.p.lean = -0.05; }), hold: 4 }, { t: 3.1, p: kneel }], { back: 5, top: sits(1.2) });
})();

/** Up from the heels: a foot comes forward, and the leg pushes. */
export const RISE_KNEES = flow([{ t: 0, p: (s) => { s.hip(-0.2, 0.42, 0).foot(0, -0.38, 0.12, 0.09, 1.3).foot(1, -0.38, 0.12, -0.09, 1.3).hand(0, 0.06, 0.52, 0.18).hand(1, 0.06, 0.52, -0.18); s.p.seat = true; s.p.lean = 0.24; s.p.look = -0.05; } },
  { t: 0.22, p: (s) => { s.hip(-0.06, 0.5, 0.02).foot(0, -0.42, 0.14, 0.1, -1.2).foot(1, 0.04, 0.09, -0.1, 0).hand(0, 0.1, 0.52, 0.24).hand(1, 0.24, 0.58, -0.16); s.p.seat = true; s.p.lean = 0.34; s.p.look = -0.1; } }, { t: 0.44, p: (s) => { s.hip(0.0, 0.74, 0.01).foot(0, -0.24, 0.14, 0.1, -0.8).foot(1, 0.05, A, -0.11).hand(0, 0.06, 0.72, 0.27).hand(1, 0.18, 0.72, -0.2); s.p.lean = 0.3; } }, { t: 0.66, p: (s) => { s.hip(0.01, 0.9, 0); s.p.lean = 0.07; } }]);

/** On hands and knees, and flat with the hands beside the shoulders. */
const kneesDown = (s: Sketch) => { s.hip(-0.17, 0.5, 0).foot(0, -0.6, 0.15, 0.1, -1.4).foot(1, -0.6, 0.15, -0.1, -1.4).hands(0.32, A - 0.01, 0.2).palm(0, 0, -1, 0).palm(1, 0, -1, 0).tips(0, 1, 0, 0).tips(1, 1, 0, 0); s.p.seat = true; s.p.lean = 1.38; s.p.hips[1] = 0.6; s.p.look = -0.3; };
const flatDown = (s: Sketch) => { s.hip(-0.35, 0.16, 0).foot(0, -1.17, 0.13, 0.1, -1.3).foot(1, -1.17, 0.13, -0.1, -1.3).hands(0.3, A - 0.01, 0.22).palm(0, 0, -1, 0).palm(1, 0, -1, 0).tips(0, 1, 0, 0).tips(1, 1, 0, 0); s.p.seat = true; s.p.lean = 1.25; s.p.hips[1] = 1.2; s.p.knee[0] = s.p.knee[1] = 0.9; s.p.look = -0.6; };
export const RISE_BELLY = flow([{ t: 0, p: flatDown }, { t: 0.36, p: kneesDown }, { t: 0.62, p: (s) => { s.hip(-0.03, 0.66, 0).hand(0, 0.12, 0.56, 0.28).hand(1, 0.24, 0.62, -0.2).foot(0, -0.24, 0.14, 0.1, -0.8).foot(1, 0.08, A, -0.11); s.p.lean = 0.62; s.p.look = -0.1; } }, { t: 0.86, p: (s) => { s.hip(0.01, 0.89, 0); s.p.lean = 0.1; } }]);

/** On the belly, the chin on the fists, and the feet swing in the air. */
export const LIE_BELLY: Motion = (() => {
  const belly = (s: Sketch) => { s.hip(-0.35, 0.115, 0).foot(0, -0.97, 0.46, 0.09, 0.9).foot(1, -0.88, 0.5, -0.07, 0.9).hand(0, 0.25, 0.33, 0.05).hand(1, 0.25, 0.33, -0.05).bend(0, 0.2, -1, 0.5).bend(1, 0.2, -1, -0.5).palm(0, -0.8, 0.1, -0.5).palm(1, -0.8, 0.1, 0.5).tips(0, -0.4, 0.9, -0.1).tips(1, -0.4, 0.9, 0.1); s.p.seat = true; s.p.lean = 1.12; s.p.hips[1] = 1.3; s.p.knee[0] = s.p.knee[1] = 1.0; s.p.chest[1] = -0.2; s.p.look = -0.85; s.p.grip[0] = s.p.grip[1] = 0.85; };
  return flow([{ t: 0, p: () => {} }, { t: 0.18, p: STEP_BACK }, { t: 0.36, p: (s) => { s.hip(-0.06, 0.6, 0).foot(0, -0.24, 0.17, 0.1, -0.85).foot(1, 0.05, A, -0.1).hand(0, 0.3, 0.42, 0.22).hand(1, 0.32, 0.44, -0.2); s.p.lean = 0.6; s.p.look = 0.2; } },
    { t: 0.54, p: (s) => { s.hip(-0.1, 0.56, 0).foot(0, -0.46, 0.17, 0.1, -1.2).foot(1, -0.26, 0.26, -0.1, -1.0).hands(0.34, 0.14, 0.2).palm(0, 0, -1, 0).palm(1, 0, -1, 0).tips(0, 1, 0, 0).tips(1, 1, 0, 0); s.p.lean = 1.1; s.p.look = -0.1; } }, { t: 0.76, p: kneesDown },
    { t: 1.0, p: (s) => { s.hip(-0.27, 0.36, 0).foot(0, -0.92, 0.2, 0.1, -1.3).foot(1, -0.92, 0.2, -0.1, -1.3).hands(0.31, A - 0.01, 0.21).palm(0, 0, -1, 0).palm(1, 0, -1, 0).tips(0, 1, 0, 0).tips(1, 1, 0, 0); s.p.seat = true; s.p.lean = 1.3; s.p.hips[1] = 0.9; s.p.knee[0] = s.p.knee[1] = 0.4; s.p.look = -0.4; } }, { t: 1.3, p: flatDown }, { t: 1.8, p: belly }, { t: 2.8, p: belly }], { back: 7, loose: true,
    top: (t, b) => { const k = ramp(t, 1.7, 2.4), g = 0.55 + 0.45 * sin(t * 0.5); for (const i of [0, 1] as const) nudge(b, i ? B.shinL : B.shinR, -0.32 * k * g * sin(t * 2.7 + i * 2.2)); tip(b, k * 0.3 * drift(t * 0.6, 0.35), 0, k * 0.1 * drift(t * 0.45, 0.8)); b.solve(); } });
})();
/** Flat on the back with everything stretched out, and arms and legs go up and down. In snow it leaves an angel. */
export const LIE_ANGEL: Motion = (() => {
  const flat = (k: number) => (s: Sketch) => { const a = 0.35 + 1.35 * k, z = 0.21 + 0.52 * sin(a), x = -0.8 - 0.52 * -cos(a); s.hip(-0.3, 0.115, 0).hand(0, x, 0.07, z).hand(1, x, 0.07, -z).bend(0, 0.1, -0.4, 1).bend(1, 0.1, -0.4, -1).palm(0, 0, 1, 0).palm(1, 0, 1, 0).tips(0, -cos(a), 0, sin(a)).tips(1, -cos(a), 0, -sin(a)).foot(0, 0.535 - 0.08 * k, 0.1, 0.11 + 0.26 * k, 1.35, 0.3).foot(1, 0.535 - 0.08 * k, 0.1, -0.11 - 0.26 * k, 1.35, 0.3); s.p.seat = true; s.p.lean = -1.46; s.p.hips[1] = -1.35; s.p.look = -1.35; s.p.grip[0] = s.p.grip[1] = 0.15; };
  return flow([...G.DOWN, { t: 1.35, p: (s) => { s.hip(-0.3, 0.12, 0).hand(0, -0.62, A - 0.01, 0.28).hand(1, -0.6, A - 0.01, -0.28).foot(0, 0.3, A, 0.12).foot(1, 0.34, A, -0.12).palm(0, 0, -1, 0).palm(1, 0, -1, 0).tips(0, -0.5, 0, 0.9).tips(1, -0.5, 0, -0.9); s.p.seat = true; s.p.lean = -0.72; s.p.look = -0.2; } }, { t: 2.1, p: flat(0.15), hold: 0.5 },
    ...[1, 0.05, 1, 0.05, 1, 0.05].map((k, i) => ({ t: 3.0 + i * 0.85, p: flat(k) })), { t: 8.3, p: flat(0.35), hold: 7 }, { t: 9.2, p: flat(0.15), hold: 0.5 }], { back: 5, loose: true, top: (t, b) => { nudge(b, B.chest, 0.018 * sin(t * 1.5) * ramp(t, 1.8, 2.4)); b.solve(B.chest); } });
})();

// -------------------------------------------------------------- the others --
/** With one arm, the other hand on the back: five, and five with the other. */
export const PUSHUPS_ONE = (() => {
  const REP = 1.45, SET = 5, SWAP = 1.3, HALF = REP * SET + SWAP;
  const work = drawn((s, T) => {
    const t = T % (HALF * 2), side = t < HALF ? 0 : 1, u = t % HALF, r = u < REP * SET ? (u / REP) % 1 : 0, n = Math.floor(u / REP), d = ramp(r, 0, 0.42) * (1 - ramp(r, 0.46, 1)) * 0.72, w = 0.25 + 0.15 * n, both = 1 - span(u, 0.0, 0.35, REP * SET + 0.05, REP * SET + 0.45);
    G.plank(s, 0.05 * both + d * (1 - both), 0.05 * w * d); const i = side as 0 | 1, o = (1 - i) as 0 | 1, z = i ? -1 : 1, H = s.p.hands[o], k = 1 - both, lift = sin(PI * k) * 0.1;
    s.p.hands[i][2] = z * (0.25 - 0.13 * k); s.foot(0, s.p.feet[0][0], 0.13, 0.09 + 0.14 * k, -1.25).foot(1, s.p.feet[1][0], 0.13, -0.09 - 0.14 * k, -1.25);
    const Y = s.p.hip[1] + 0.13; H[0] += (s.p.hip[0] + 0.12 - H[0]) * k; H[1] += (Y - H[1]) * k; H[2] += (-z * 0.05 - H[2]) * k - z * 0.55 * lift * 4; if (k > 0) s.palm(o, 0.1 * k, 2 * k - 1 || 0.01, 0).tips(o, 1 - 0.8 * k, 0, z * (0.12 + 0.88 * k)).bend(o, -0.75 + 0.85 * k, 0.25 + 0.25 * k, -z);
    s.p.hip[2] = 0.03 * z * k; s.p.chest[0] = 0.06 * z * k; s.p.grip[o] = 0.06 + 0.3 * k; const j = 0.008 * w * d * sin(T * 63) * k; s.p.hip[1] += j;
  });
  return cut([{ m: flow(G.PLANKED) }, { m: work, from: 0, to: 60 * HALF, fade: 0.1 }], { back: 1, grip: [0.06, 0.06] });
})();
/** Slow ones to get warm, then quick ones, and the breath comes back standing up, hands on the hips. `JACKS_STEPS` is when the feet land, `JACKS_ROUND` when it all begins again. */
const SLOW = 3, QUICK = 8, SLOWLY = 0.72, QUICKLY = 1.18, AIR = 4;
/** Seconds of one of them as it was recorded: `clip('jacks').length`, known once the recordings are there. */
export const jacksRound = (d: number) => (SLOW / SLOWLY + QUICK / QUICKLY) * d + AIR;
export const jacksSteps = (d: number) => Array.from({ length: SLOW + QUICK }, (_, i) => [0.36, 0.98].map((p) => i < SLOW ? (i * d + p) / SLOWLY : (SLOW * d) / SLOWLY + ((i - SLOW) * d + p) / QUICKLY)).flat();
export const JACKS_WARM: Motion = (() => {
  const air = drawn((s, t) => { const q = sin(t * 5.2), p = s.p, w = 0.025 * sin(t * 1.6); s.hip(0.01, 0.905, w); for (const i of [0, 1] as const) { const z = i ? -1 : 1; s.hand(i, 0.02, 1.0, z * 0.225 + w).bend(i, -0.35, 0, z).tips(i, 0.75, -0.45, -z * 0.5).palm(i, 0, 0, -z); p.grip[i] = 0.2; p.shrug[i][0] = 0.09 + 0.06 * q; } s.foot(0, 0.03, A, 0.16, 0, 0.15).foot(1, -0.02, A, -0.16, 0, 0.15); p.lean = -0.05 + 0.02 * q; p.chest[1] = -0.05 - 0.03 * q; p.look = -0.3 + 0.55 * ramp(t, 1.4, 2.4) * (1 - ramp(t, 3, 3.8)) + 0.05 * q; p.face = 0.2 * drift(t * 1.4, 0.7); });
  let built: Motion | null = null;
  const build = () => { const d = clip('jacks').length; return cut([{ m: 'jacks', from: 0, to: SLOW * d, speed: SLOWLY }, { m: 'jacks', from: 0, to: QUICK * d, speed: QUICKLY, fade: 0.05 }, { m: air, from: 0, to: AIR, fade: 0.45 }], { back: 0, grip: [0.25, 0.25] }); };
  return { length: 1, loop: true, grips: [0.25, 0.25], sample(t, o) { (clipsReady() ? (built ??= build()) : build()).sample(t, o); } };
})();
