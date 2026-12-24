import type { V3 } from '../../anim/rig';
import { ANKLE, type Pose } from '../../anim/solve';
import type { Look } from '../../core/save';
import { dice, write, span, type C } from '../bottle/pencil';
import { type Take, gus } from './gus';
import { expose, type Gray, grayMap, sheet, type Solid, type View } from './lens';
import { dressed, type Sitter } from './sitter';

/** What happens behind the dark glass: a stool, a curtain, a lamp that means it, and a strip of paper that runs on to the next picture. */

const { sin, cos, min, max, floor, exp, abs } = Math;
/** Dots of one picture on the strip. */
export const W = 480, H = 360;
export const LENS: View = { at: [1.42, 1.15, 0], to: [0, 1.075, 0], fov: 0.6, lamp: [1.38, 1.5, -0.3], fill: 0.2, reach: 1.36 };
/** Height of the hips on the stool. */
export const SEAT = 0.58;

/** The curtain behind the sitter, in folds that hang a little differently every time somebody has pulled at it. */
function curtain(seed: number, dark = 0.2): Solid {
  const n = 150, P: number[] = [], N: number[] = [], G: number[] = [], I: number[] = [], r = dice(seed), a = r() * 6, b = r() * 6, X = (z: number) => -0.36 + 0.026 * sin(z * 21 + a + 1.4 * sin(z * 3.1 + b)) + 0.012 * sin(z * 47 + b);
  for (let i = 0; i <= n; i++) { const z = -1.1 + (2.2 * i) / n, d = (X(z + 0.002) - X(z - 0.002)) / 0.004, l = Math.hypot(1, d); for (const y of [0.3, 1.0, 1.9]) { P.push(X(z), y, z); N.push(1 / l, 0, -d / l); G.push(dark); } if (i) for (const k of [0, 1]) { const p = (i - 1) * 3 + k, q = i * 3 + k; I.push(q, p, p + 1, q, p + 1, q + 1); } }
  return { P: new Float32Array(P), N: new Float32Array(N), G: new Float32Array(G), I };
}

// ------------------------------------------------------------- cardboard --
const cards = new Map<string, Gray | undefined>();
/** One side of a carton, and somebody's best capitals. */
export function carton(text: string, seed = text.length * 7 + text.charCodeAt(0), mine = false): HTMLCanvasElement {
  const e = document.createElement('canvas'); e.width = 660; e.height = 420; const c = e.getContext('2d') as C, r = dice(seed), lines = text.split('\n');
  c.fillStyle = mine ? '#d9b78a' : '#cdaa7c'; c.beginPath(); const q = (x: number, y: number) => c.lineTo(x + (r() - 0.5) * 7, y + (r() - 0.5) * 7); for (let i = 0; i <= 9; i++) q(8 + i * 71.5, 8); for (let i = 1; i <= 6; i++) q(652, 8 + i * 67); for (let i = 1; i <= 9; i++) q(652 - i * 71.5, 412); for (let i = 1; i < 6; i++) q(8, 412 - i * 67); c.closePath(); c.fill();
  c.save(); c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 44; i++) { c.fillStyle = `rgba(${i % 2 ? '255,240,210' : '90,60,30'},.05)`; c.fillRect(0, i * 9.6, 660, 4.8); } if (!mine) { c.strokeStyle = 'rgba(80,50,25,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 330 + r() * 30); c.lineTo(660, 320 + r() * 30); c.stroke(); } c.restore();
  const wide = max(...lines.map((l) => span(l))), size = min(620 / wide * 88, 352 / lines.length / 1.24, 150), gap = size * 1.24, y0 = 210 - (gap * (lines.length - 1)) / 2 + size / 2;
  c.fillStyle = '#1c1715'; lines.forEach((l, i) => { const w = span(l) * size / 100; write(c, l, 330 - w / 2, y0 + i * gap, { size, width: size * 0.15, r, wild: mine ? 0.25 : 0.42 }); });
  return e;
}
const card = (text: string, mine: boolean) => { const k = `${mine}${text}`; if (!cards.has(k)) cards.set(k, grayMap(carton(text, undefined, mine))); return cards.get(k); };
/** Held up in front of the chest: `at` is its middle, `back` tips its upper edge away from the lens. */
const held = (text: string, mine: boolean, at: V3, back: number, roll: number, k = 1): Solid => {
  const w = 0.2 * k, h = 0.125 * k, p = (u: number, v: number): V3 => { const a = u * cos(roll) - v * sin(roll), b = u * sin(roll) + v * cos(roll); return [at[0] - b * sin(back), at[1] + b * cos(back), at[2] - a]; };
  return sheet(p(-w, -h), p(w, -h), p(w, h), p(-w, h), card(text, mine), 0xcdaa7c);
};

// ----------------------------------------------------------------- poses --
/** On the stool, hands in the lap. */
export const seated = (): Pose => ({ hip: [0, SEAT, 0], lean: 0.05, twist: 0, look: 0, face: 0, tilt: 0, hands: [[0.27, SEAT + 0.11, 0.1], [0.27, SEAT + 0.11, -0.1]], palm: [[0, -1, 0], [0, -1, 0]], tips: [[0.6, -0.2, -0.8], [0.6, -0.2, 0.8]], grip: [0.25, 0.25], seat: true, feet: [[0.38, ANKLE, 0.11], [0.38, ANKLE, -0.11]], toe: [0, 0] });
export const CARD: V3 = [0.36, 0.93, 0];
/** Both hands at the edges of a piece of cardboard: fingers behind it, thumbs in front. */
export const holding = (p: Pose, at: V3 = CARD, k = 1): Pose => { p.hands = [[at[0] - 0.055, at[1] - 0.05, 0.236 * k + at[2]], [at[0] - 0.055, at[1] - 0.05, -0.236 * k + at[2]]]; p.palm = [[0.2, 0, -1], [0.2, 0, 1]]; p.tips = [[0.75, 0.62, -0.25], [0.75, 0.62, 0.25]]; p.grip = [0.42, 0.42]; p.thumb = [0.5, 0.5]; p.elbow = [0.25, 0.25]; return p; };

/** Gestures for the flash. Each is one pose; what lies between two of them the body finds by itself. */
export interface Act { id: string; name: string; pose: () => Pose }
const at = (f: (p: Pose) => void) => () => { const p = seated(); f(p); return p; };
export const ACTS: readonly Act[] = [
  { id: 'still', name: 'Sit up straight', pose: at((p) => { p.lean = 0; p.look = -0.03; }) },
  { id: 'idea', name: 'Good idea', pose: at((p) => { p.hands[0] = [0.26, 1.12, 0.26]; p.palm![0] = [1, 0, -0.1]; p.tips![0] = [0.05, 1, 0.12]; p.grip = [0.9, 0.25]; p.point = [1, 0]; p.elbow = [0.3, 0]; p.tilt = 0.16; p.lean = 0.02; }) },
  { id: 'cheer', name: 'Arms up', pose: at((p) => { p.hands = [[0.12, 1.4, 0.34], [0.12, 1.4, -0.34]]; p.palm = [[1, 0, 0], [1, 0, 0]]; p.tips = [[0, 1, 0.2], [0, 1, -0.2]]; p.grip = [0.95, 0.95]; p.shrug = [[0.25, 0], [0.25, 0]]; p.lean = -0.06; p.look = -0.1; }) },
  { id: 'think', name: 'Think', pose: at((p) => { p.hands[0] = [0.165, 1.0, 0.055]; p.palm![0] = [-0.55, 0.2, -0.75]; p.tips![0] = [0.25, 0.8, -0.45]; p.grip = [0.85, 0.3]; p.point = [0.8, 0]; p.hands[1] = [0.2, 0.86, 0.1]; p.palm![1] = [-0.2, 0.9, 0.2]; p.tips![1] = [0.1, 0, 1]; p.lean = 0.14; p.look = 0.05; p.tilt = 0.1; p.face = 0.32; }) },
  { id: 'cheeks', name: 'Face in hands', pose: at((p) => { p.hands = [[0.19, 1.05, 0.108], [0.19, 1.05, -0.108]]; p.palm = [[-0.35, 0.35, -1], [-0.35, 0.35, 1]]; p.tips = [[-0.25, 1, -0.12], [-0.25, 1, 0.12]]; p.grip = [0.12, 0.12]; p.lean = 0.24; p.look = -0.06; p.elbow = [-0.2, -0.2]; }) },
  { id: 'lens', name: 'Lean in', pose: at((p) => { p.lean = 0.42; p.look = -0.12; p.face = -0.06; p.tilt = -0.12; p.hands = [[0.42, SEAT + 0.12, 0.14], [0.42, SEAT + 0.12, -0.14]]; }) },
  { id: 'aside', name: 'Look away', pose: at((p) => { p.twist = 0.5; p.face = 0.85; p.look = -0.16; p.tilt = -0.05; }) },
  { id: 'salute', name: 'Salute', pose: at((p) => { p.hands[0] = [0.13, 1.215, 0.235]; p.palm![0] = [0.1, -0.85, -0.3]; p.tips![0] = [-0.08, 0.5, -0.86]; p.grip = [0.02, 0.25]; p.elbow = [0.5, 0]; p.lean = -0.03; p.look = -0.06; }) },
];
export const actOf = (id: string) => ACTS.find((a) => a.id === id) ?? ACTS[0];

/** Him. The keys are what the strips remember. */
const G = (f: (p: Pose) => void, rest: Omit<Take, 'pose'>): (() => Take) => () => { const p = seated(); f(p); return { ...rest, pose: p }; };
export const GUS: Record<string, () => Take> = {
  // Somebody in his picture. He was just going to straighten his tie.
  oh: G((p) => { p.lean = -0.1; p.look = 0.0; p.face = 0.05; p.twist = 0.1; p.tilt = 0.05; p.shrug = [[0.35, 0], [0.3, 0]]; p.hands = [[0.215, 0.985, 0.03], [0.3, 0.98, -0.3]]; p.palm = [[-0.7, 0, -0.5], [1, 0, 0.2]]; p.tips = [[0, 0.55, -0.8], [0.1, 1, -0.15]]; p.grip = [0.7, 0.05]; }, { mien: { brow: [1.7, 1.75], knit: 0.35, lid: [1.42, 1.42], eyes: [0, 0.02], mouth: [1.35, 2.9, 0] }, hat: { up: 0.055, tip: 0.1 }, z: 0.02 }),
  who: G((p) => { holding(p); p.lean = 0.1; p.look = 0.02; p.face = -0.12; p.tilt = 0.09; }, { mien: { brow: [1.15, -0.5], knit: -0.35, lid: [1.05, 0.72], eyes: [0.1, 0.03], mouth: [1.9, 0, -0.35], skew: 0.35 }, hat: 'on' }),
  year: G((p) => { holding(p); p.lean = 0.04; p.look = -0.02; p.face = 0.06; p.tilt = -0.05; }, { mien: { brow: [0.7, 0.9], knit: 0.55, lid: [1.12, 1.12], eyes: [-0.05, 0], mouth: [1.7, 0, -0.1] }, hat: 'on' }),
  cubs: G((p) => { holding(p, [0.4, 0.94, 0]); p.lean = 0.24; p.look = -0.05; p.face = 0; p.tilt = 0.03; }, { mien: { brow: [0.95, 0.95], knit: 1.25, lid: [1.24, 1.24], eyes: [0, 0.05], squint: 0.3, mouth: [2.2, 1.0, 0.55], teeth: true }, hat: 'on' }),
  when: G((p) => { holding(p, [0.42, 0.95, 0]); p.lean = 0.3; p.look = -0.06; p.face = -0.03; p.tilt = -0.04; }, { mien: { brow: [1.6, 1.6], knit: 0.7, lid: [1.36, 1.36], eyes: [0, 0.05], squint: 0.5, mouth: [2.7, 1.8, 0.95], teeth: true }, hat: 'on' }),
  then: G((p) => { holding(p, [0.42, 0.93, 0]); p.lean = 0.26; p.look = -0.03; p.face = 0.05; p.tilt = 0.07; }, { mien: { brow: [-0.3, 1.5], knit: 0.3, lid: [0.95, 1.3], eyes: [0, 0.04], mouth: [1.9, 0.5, -0.5], skew: 0.3 }, hat: 'on' }),
  // Eighty years. He is good with numbers.
  lap: G((p) => { p.hands = [[0.24, 0.81, 0.2], [0.24, 0.81, -0.2]]; p.palm = [[0.2, 0.1, -1], [0.2, 0.1, 1]]; p.tips = [[0.9, 0.5, -0.25], [0.9, 0.5, 0.25]]; p.grip = [0.4, 0.4]; p.lean = 0.13; p.look = 0.3; p.face = 0.16; p.tilt = 0.05; }, { mien: { brow: [0.25, 0.3], knit: 0.85, lid: [0.62, 0.62], eyes: [0.12, -0.3], mouth: [1.75, 0, -0.12] }, hat: 'lap' }),
  rush: G((p) => { holding(p); p.lean = 0.03; p.look = 0; p.face = -0.05; p.tilt = 0.1; }, { mien: { brow: [0.55, 0.55], knit: 0.45, lid: [0.9, 0.9], eyes: [0, 0.02], squint: 0.85, mouth: [2.75, 0, 1.15] }, hat: 'on' }),
  // 1936, in October, by himself: his own strip, which has been hanging in the frame ever since.
  sit: G((p) => { p.lean = 0; p.look = -0.04; p.face = 0.03; }, { mien: { brow: [0.25, 0.25], knit: 0, lid: [0.95, 0.95], eyes: [0, 0.02], mouth: [1.9, 0, 0.05] }, hat: 'on' }),
  tip: G((p) => { p.hands[0] = [0.17, 1.335, 0.235]; p.palm![0] = [-0.3, 0, -1]; p.tips![0] = [0.45, 0.8, -0.35]; p.grip = [0.55, 0.25]; p.look = 0.04; p.face = -0.16; p.tilt = -0.1; }, { mien: { brow: [0.9, 0.9], knit: 0.2, lid: [0.9, 0.9], eyes: [0, 0.05], squint: 0.7, mouth: [2.5, 0, 0.8] }, hat: { up: 0.085, tip: 0.3 } }),
  sly: G((p) => { p.twist = -0.35; p.face = 0.25; p.lean = 0.12; p.tilt = 0.14; p.look = 0.03; }, { mien: { brow: [-0.2, 1.4], knit: -0.2, lid: [0.75, 1.0], eyes: [0.1, 0], squint: 0.4, mouth: [2.4, 0, 0.6], skew: 0.5 }, hat: 'on' }),
  wave: G((p) => { p.hands[0] = [0.23, 1.16, 0.3]; p.palm![0] = [1, 0, -0.1]; p.tips![0] = [0.05, 1, 0.22]; p.grip = [0.05, 0.25]; p.lean = 0; p.look = -0.02; p.face = -0.1; p.tilt = 0.08; }, { mien: { brow: [0.9, 0.9], knit: 0.3, lid: [1.02, 1.02], eyes: [0, 0.02], squint: 0.8, mouth: [2.7, 1.3, 0.85], teeth: true }, hat: 'on' }),
};

// ------------------------------------------------------------ the pictures --
let last: { key: string; sitter: Sitter } | null = null;
const sitterFor = (look: Look) => { const key = JSON.stringify(look); if (last?.key !== key) { last?.sitter.dispose(); last = { key, sitter: dressed(look) }; } return last.sitter; };
/** One plate before it is developed. The seed says how the curtain hangs and how well anybody sat still. */
export function you(look: Look, act: string, text: string | null, seed: number, k = 2): Generator<void, Float32Array> {
  const r = dice(seed), p = text ? holding(seated()) : actOf(act).pose(), off = () => (r() - 0.5) * 2; r();
  p.face = (p.face ?? 0) + off() * 0.05; p.tilt = (p.tilt ?? 0) + off() * 0.05; p.look = (p.look ?? 0) + off() * 0.03;
  const l = sitterFor(look).hold(p, { shut: seed % 11 === 4 }); if (text) l.push(held(text, true, CARD, 0.1, off() * 0.05));
  return shoot(l, seed, k);
}
export function him(key: string, text: string | null, seed: number, k = 2): Generator<void, Float32Array> {
  const t = (GUS[key] ?? GUS.oh)(), l = gus(t);
  if (text) { const [a, b] = t.pose.hands; l.push(held(text, false, [a[0] + 0.055, a[1] + 0.05, (a[2] + b[2]) / 2 + (t.z ?? 0)], 0.1, key === 'who' ? 0.05 : key === 'when' ? -0.07 : -0.02)); }
  return shoot(l, seed, k, 0.13);
}
function shoot(l: Solid[], seed: number, k: number, dark = 0.2) {
  const r = dice(seed + 5); r();
  return expose(W * k, H * k, { ...LENS, at: [LENS.at[0], LENS.at[1] + (r() - 0.5) * 0.01, (r() - 0.5) * 0.02], roll: (r() - 0.5) * 0.035 }, [curtain(seed, dark), ...l]);
}

/** Developed, fixed, and wrung out: from light to a picture of `W` by `H`. `old` for paper that has seen ninety years. */
export function* develop(c: CanvasRenderingContext2D, plate: Float32Array, seed: number, k = 2, w = W, h = H, o: { grain?: number; warm?: number } = {}): Generator<void> {
  const img = c.createImageData(w, h), D = img.data, r = dice(seed + 31), L = new Float32Array(w * h), n = w * h; if (!D) return;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) s += min(3, plate[(y * k + b) * w * k + x * k + a]); L[y * w + x] = s / k / k; }
  yield; // Where there was too much light it runs over a little.
  const glow = blur(L.map((v) => max(0, v - 0.8)), w, h, floor(w / 55)), g0 = new Float32Array(n); for (let i = 0; i < n; i++) g0[i] = r() + r() - 1; const g1 = blur(g0.slice(), w, h, 1), G = o.grain ?? 1, warm = o.warm ?? 0;
  yield; const sharp = blur(L.slice(), w, h, 1); yield;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!x && y % 90 === 89) yield; const i = y * w + x, u = x / w - 0.5, v = y / h - 0.5; let e = (L[i] * 0.55 + sharp[i] * 0.45 + glow[i] * 0.9) * (1.1 - 0.95 * (u * u + v * v));
    e = 1 - exp(-1.75 * max(0, e)); e = e ** 0.52; e = e * e * (3 - 2 * e) * 0.62 + e * 0.38; // the toe and the shoulder of the paper
    const mid = 0.35 + 0.65 * (1 - abs(2 * e - 0.9)); e += (g1[i] * 0.2 + g0[i] * 0.028) * mid * G; e = 0.055 + 0.9 * min(1, max(0, e));
    D[i * 4] = 255 * min(1, e * (1.004 + 0.012 * warm) + 0.006 + 0.02 * warm); D[i * 4 + 1] = 255 * (e * (0.995 - 0.03 * warm) + 0.004 * warm); D[i * 4 + 2] = 255 * e * (0.965 - 0.12 * warm); D[i * 4 + 3] = 255;
  }
  c.putImageData(img, 0, 0);
}
function blur(a: Float32Array, w: number, h: number, r: number): Float32Array {
  const b = new Float32Array(a.length), n = 2 * r + 1;
  for (let y = 0; y < h; y++) { let s = 0; const q = y * w; for (let i = -r; i <= r; i++) s += a[q + min(w - 1, max(0, i))]; for (let x = 0; x < w; x++) { b[q + x] = s / n; s += a[q + min(w - 1, x + r + 1)] - a[q + max(0, x - r)]; } }
  for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += b[min(h - 1, max(0, i)) * w + x]; for (let y = 0; y < h; y++) { a[y * w + x] = s / n; s += b[min(h - 1, y + r + 1) * w + x] - b[max(0, y - r) * w + x]; } }
  return a;
}
