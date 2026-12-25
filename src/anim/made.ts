/** Moves that no recording had, made with `moves.ts`. They are also examples of how to use it. */
import { type Key, move, type Move } from './moves';

const kept = new Map<string, Move>();
const once = (name: string, make: () => Move) => { let m = kept.get(name); if (!m) kept.set(name, (m = make())); return m; };
const FEET = { rf: [0.11, 0.115, -9], lf: [0.09, -0.115, 9] } as const;
/** Hands on the thighs of somebody who sits. */
const LAP = (h: number): Pick<Key, 'R' | 'L' | 'pR' | 'pL' | 'eR' | 'eL'> => ({ R: [0.03, h + 0.172, 0.17], L: [0.05, h + 0.172, -0.17], pR: [0.1, -1, -0.15], pL: [0.1, -1, 0.15], eR: [-0.7, -0.3, 0.8], eL: [-0.7, -0.3, -0.8] });

/** Down on a seat behind the figure, `h` metres high: its front edge is at the heels, the hips end 0.36 m behind the place where it stood. */
export const sitDown = (h = 0.45) => once(`sit${h.toFixed(2)}`, () => move([
  { t: 0, hip: [0, 0.92, 0], hl: 2, cl: 3, ...FEET },
  { t: 0.28, hip: [-0.05, 0.89, 0], hl: 13, cl: 17, cy: -10, look: [-34, -22], R: [0.1, 0.85, 0.27], L: [0.17, 0.88, -0.25] },
  { t: 0.62, hip: [-0.2, 0.62 + h * 0.25, 0], hl: 34, cl: 45, look: [-8, -26], R: [0.17, 0.62 + h * 0.2, 0.2], L: [0.19, 0.62 + h * 0.2, -0.2], pR: [0, -1, 0], pL: [0, -1, 0] },
  { t: 0.98, hip: [-0.34, h + 0.13, 0], hl: 25, cl: 36, look: [0, -16], ...LAP(h) },
  { t: 1.14, hip: [-0.36, h + 0.098, 0], hl: 15, cl: 21, look: [0, -8], ...LAP(h) },
  { t: 1.42, hip: [-0.36, h + 0.105, 0], hl: 2, cl: 5, look: [0, 1], ...LAP(h) },
  { t: 1.8, hip: [-0.36, h + 0.1, 0], hl: -4, cl: 6, look: [4, -1], ...LAP(h) },
]));
/** Others do it otherwise: 1 looks round for the seat and feels for it with a hand, 2 lets go early and drops into it. All of them begin and end alike. */
export const sitDownAs = (way: number, h = 0.45) => (way === 1 ? once(`sitb${h.toFixed(2)}`, () => move([
  { t: 0, hip: [0, 0.92, 0], hl: 2, cl: 3, ...FEET },
  { t: 0.3, hip: [-0.03, 0.9, 0.02], hl: 8, cl: 12, cy: -24, look: [-58, -30], R: [-0.12, 0.8, 0.3], L: [0.14, 0.9, -0.24] },
  { t: 0.66, hip: [-0.19, 0.6 + h * 0.27, 0.02], hl: 30, cl: 38, cy: -16, look: [-30, -20], R: [-0.3, h + 0.1, 0.32], L: [0.2, 0.62 + h * 0.2, -0.2], pR: [0, -1, 0], pL: [0, -1, 0], eR: [-1, 0.2, 0.5] },
  { t: 1.0, hip: [-0.34, h + 0.125, 0.01], hl: 22, cl: 30, cy: -6, look: [-6, -12], ...LAP(h), R: [-0.3, h + 0.07, 0.31], eR: [-1, 0.2, 0.5] },
  { t: 1.2, hip: [-0.36, h + 0.1, 0], hl: 11, cl: 15, look: [0, -5], ...LAP(h), R: [-0.1, h + 0.2, 0.26] },
  { t: 1.5, hip: [-0.36, h + 0.104, 0], hl: 1, cl: 5, look: [2, 1], ...LAP(h) },
  { t: 1.8, hip: [-0.36, h + 0.1, 0], hl: -4, cl: 6, look: [4, -1], ...LAP(h) },
])) : way === 2 ? once(`sitc${h.toFixed(2)}`, () => move([
  { t: 0, hip: [0, 0.92, 0], hl: 2, cl: 3, ...FEET },
  { t: 0.24, hip: [-0.08, 0.86, 0], hl: 20, cl: 26, look: [0, -16], R: [0.16, 0.84, 0.28], L: [0.16, 0.84, -0.28] },
  { t: 0.56, hip: [-0.26, 0.56 + h * 0.24, 0], hl: 32, cl: 42, look: [0, -18], R: [0.24, 0.6 + h * 0.24, 0.25], L: [0.24, 0.6 + h * 0.24, -0.25] },
  { t: 0.8, hip: [-0.36, h + 0.09, 0], hl: 20, cl: 28, look: [0, -10], ...LAP(h) },
  { t: 1.0, hip: [-0.37, h + 0.112, 0], hl: 0, cl: 6, look: [0, 4], ...LAP(h) },
  { t: 1.3, hip: [-0.36, h + 0.098, 0], hl: -9, cl: 0, look: [0, 6], ...LAP(h) },
  { t: 1.8, hip: [-0.36, h + 0.1, 0], hl: -4, cl: 6, look: [4, -1], ...LAP(h) },
])) : sitDown(h));
/** Up again. First the feet go back and the nose comes over them, then the legs push. */
export const standUp = (h = 0.45) => once(`up${h.toFixed(2)}`, () => move([
  { t: 0, hip: [-0.36, h + 0.1, 0], hl: -4, cl: 6, look: [4, -1], ...FEET, ...LAP(h) },
  { t: 0.3, hip: [-0.33, h + 0.1, 0], hl: 20, cl: 30, look: [0, -8], ...LAP(h), R: [0.09, h + 0.2, 0.18], L: [0.11, h + 0.2, -0.18], rf: [0.05, 0.115, -9, 8] },
  { t: 0.52, hip: [-0.24, h + 0.17, 0], hl: 36, cl: 50, look: [0, -14], ...LAP(h), R: [0.14, h + 0.2, 0.18], L: [0.16, h + 0.2, -0.18] },
  { t: 0.82, hip: [-0.08, 0.6 + h * 0.36, 0], hl: 24, cl: 32, look: [0, -8], R: [0.18, 0.74, 0.23], L: [0.2, 0.74, -0.23], rf: [0.05, 0.115, -9] },
  { t: 1.12, hip: [0.02, 0.92, 0], hl: 4, cl: 6, look: [0, 0], R: [0.09, 0.88, 0.26], L: [0.1, 0.88, -0.26] },
  { t: 1.4, hip: [0, 0.92, 0], hl: 1, cl: 2, R: [0.05, 0.885, 0.265], L: [0.05, 0.885, -0.265], rf: [0.11, 0.115, -9] },
]));

/** Up with the hands on the edge of the seat: 1. Anything else is `standUp`. */
export const standUpAs = (way: number, h = 0.45) => (way === 1 ? once(`upb${h.toFixed(2)}`, () => move([
  { t: 0, hip: [-0.36, h + 0.1, 0], hl: -4, cl: 6, look: [4, -1], ...FEET, ...LAP(h) },
  { t: 0.3, hip: [-0.34, h + 0.1, 0], hl: 14, cl: 22, look: [0, -6], ...LAP(h), R: [-0.2, h + 0.07, 0.29], L: [-0.2, h + 0.07, -0.29], eR: [-1, 0.2, 0.4], eL: [-1, 0.2, -0.4], lf: [0.03, -0.115, 9, 8] },
  { t: 0.54, hip: [-0.24, h + 0.19, 0], hl: 30, cl: 42, look: [0, -10], R: [-0.2, h + 0.07, 0.29], L: [-0.2, h + 0.07, -0.29], pR: [0, -1, 0], pL: [0, -1, 0], eR: [-1, 0.2, 0.4], eL: [-1, 0.2, -0.4] },
  { t: 0.84, hip: [-0.07, 0.62 + h * 0.36, 0], hl: 20, cl: 27, look: [0, -5], R: [-0.02, 0.76, 0.29], L: [-0.02, 0.76, -0.29], lf: [0.03, -0.115, 9] },
  { t: 1.12, hip: [0.02, 0.925, 0], hl: 2, cl: 3, look: [0, 2], R: [0.04, 0.88, 0.28], L: [0.04, 0.88, -0.28] },
  { t: 1.4, hip: [0, 0.92, 0], hl: 1, cl: 2, R: [0.05, 0.885, 0.265], L: [0.05, 0.885, -0.265], lf: [0.09, -0.115, 9] },
])) : standUp(h));

/** Up from the ground. It begins in the last pose of `sitDown` in `modes.ts` (the gesture "Sit down"): one hand behind, one on the knee. The nose comes forward, the feet come in, the hand pushes, then the legs do. */
export const getUp = () => once('getUp', () => move([
  { t: 0, hip: [-0.24, 0.125, 0], hl: -11, cl: -11, look: [0, 0], R: [-0.53, 0.07, 0.2], L: [0.17, 0.5, -0.11], eR: [-1, 0.1, 0.55], fR: [-0.8, 0, 0.6], pR: [0, -1, 0], gR: 0.08, rf: [0.49, 0.16, -6, -14], lf: [0.315, -0.13, 6] },
  { t: 0.34, hip: [-0.22, 0.14, 0.02], hl: 8, cl: 24, look: [0, -10], R: [-0.44, 0.08, 0.27], L: [0.3, 0.44, -0.17], eR: [-1, 0.2, 0.55], fR: [-0.3, 0, 1], pR: [0, -1, 0], gR: 0.08, rf: [0.2, 0.17, -12, 0], lf: [0.2, -0.13, 6, 6] },
  { t: 0.66, hip: [-0.1, 0.3, 0.03], hl: 34, cl: 60, cy: 10, look: [0, -20], R: [-0.06, 0.2, 0.36], L: [0.46, 0.4, -0.2], gR: 0.15, rf: [0.2, 0.17, -12, 8], lf: [0.13, -0.13, 8, 16] },
  { t: 0.98, hip: [0, 0.55, 0.01], hl: 36, cl: 56, cy: 4, look: [0, -14], R: [0.24, 0.46, 0.27], L: [0.38, 0.52, -0.2], rf: [0.2, 0.17, -12], lf: [0.13, -0.13, 8] },
  { t: 1.32, hip: [0.05, 0.82, 0], hl: 16, cl: 24, look: [0, -6], R: [0.2, 0.74, 0.24], L: [0.22, 0.74, -0.24] },
  { t: 1.7, hip: [0.06, 0.92, 0], hl: 1, cl: 2, R: [0.11, 0.885, 0.265], L: [0.11, 0.885, -0.265] },
]));

/** Up onto something in front: a wall, a ledge, a box, `h` metres high (0.5 to 1.1), its edge 0.35 m ahead. Hands on it, a knee, then up. The figure ends 0.62 m ahead (`root` says so) and `h` higher, which whoever plays it adds in the last moment. */
export const climb = (h = 0.85) => once(`climb${h.toFixed(2)}`, () => {
  const on = (x: number, z: number): [number, number, number] => [x, h + 0.06, z], low = Math.max(0, 0.85 - h); // farther down to something low
  return move([
    { t: 0, hip: [0, 0.92, 0], hl: 2, cl: 3, ...FEET },
    { t: 0.22, hip: [0.02 - 0.1 * low, 0.82 - 0.2 * low, 0], hl: 20 + 40 * low, cl: 30 + 75 * low, look: [0, -28], R: on(0.42, 0.21), L: on(0.42, -0.21), pR: [0, -1, 0], pL: [0, -1, 0], eR: [-0.8, 0.1, 0.6], eL: [-0.8, 0.1, -0.6], rf: [0.11, 0.115, -9, 12], lf: [0.09, -0.115, 9, 8] },
    { t: 0.5, hip: [0.1, 0.8 + h * 0.24 - 0.1 * low, 0], hl: 38 + 20 * low, cl: 52 + 50 * low, look: [0, -30], R: on(0.44, 0.21), L: on(0.44, -0.21), pR: [0, -1, 0], pL: [0, -1, 0], eR: [-0.8, 0.3, 0.7], eL: [-0.8, 0.3, -0.7], rf: [0.2, 0.17, -20, 20, h * 0.75], lf: [0.12, -0.115, 9, 55, 0.02] },
    { t: 0.74, hip: [0.22, 0.46 + h * 0.88, 0.02], hl: 52, cl: 72, look: [0, -24], R: on(0.45, 0.21), L: on(0.45, -0.21), pR: [0, -1, 0], pL: [0, -1, 0], eR: [-0.8, 0.4, 0.7], eL: [-0.8, 0.4, -0.7], rf: [0.55, 0.16, -14, 0, h], lf: [0.05, -0.11, 6, 62, h * 0.3] },
    { t: 1.02, hip: [0.42, 0.68 + h, 0.02], hl: 30, cl: 40, look: [0, -14], R: [0.62, h + 0.66, 0.24], L: [0.7, h + 0.56, -0.18], rf: [0.55, 0.16, -14, 0, h], lf: [0.36, -0.12, 6, 45, h + 0.2], at: [0.25, 0] },
    { t: 1.3, hip: [0.6, 0.9 + h, 0], hl: 6, cl: 8, look: [0, -4], R: [0.68, h + 0.9, 0.26], L: [0.7, h + 0.9, -0.25], rf: [0.55, 0.16, -14, 0, h], lf: [0.72, -0.115, 8, 0, h], at: [0.55, 0] },
    { t: 1.6, hip: [0.62, 0.92 + h, 0], hl: 1, cl: 2, R: [0.67, h + 0.885, 0.265], L: [0.67, h + 0.885, -0.265], rf: [0.73, 0.115, -9, 0, h], lf: [0.72, -0.115, 8, 0, h], at: [0.62, 0] },
  ]);
});

/** A good laugh: the head goes back, the shoulders shake, a hand comes to the belly. */
export const laugh = (() => {
  const k: Key[] = [{ t: 0, hip: [0, 0.92, 0], cl: 2, ...FEET }], n = 9;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), a = Math.sin(Math.PI * Math.min(1, 0.25 + u * 1.1)), beat = i % 2 ? 1 : -1, back = -9 * a + 26 * u * u; // first back, then forward over it
    k.push({ t: 0.3 + i * 0.165, hip: [-0.02 * a - 0.02 * u, 0.915 - 0.02 * u - 0.008 * beat * a, 0], hl: back * 0.45 + 1.5 * beat * a, cl: back + 5 * beat * a, look: [6 - 14 * u, 22 * a - 26 * u * u + 4 * beat * a], R: [0.21 + 0.012 * beat, 1.05 - 0.05 * u, 0.02], L: [0.06, 0.92 - 0.02 * u, -0.27], pR: [-1, 0.05, 0.1], eR: [-0.5, -0.5, 0.8], turn: { collarR: [0, 0, -5 * a - 4 * beat * a], collarL: [0, 0, 5 * a + 4 * beat * a] } });
  }
  k.push({ t: 2.15, hip: [0, 0.92, 0], cl: 2, look: [0, 2], R: [0.05, 0.885, 0.265], L: [0.05, 0.885, -0.265] });
  return () => once('laugh', () => move(k));
})();
