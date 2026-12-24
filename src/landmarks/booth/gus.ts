import { arms, type Cloth, NECK, shirt, shoes, surface, trousers, trunkWeight } from '../../anim/body';
import { B, type V3 } from '../../anim/rig';
import { around, chain, type Field, HIPS, melt, Skin } from '../../anim/skin';
import type { Pose } from '../../anim/solve';
import { Shape } from '../../world/build/shape';
import { moved, type Solid, solidOf } from './lens';
import { Sitter } from './sitter';

/** Gus, October 1936. Shirt sleeves, a vest, a tie from his brother, and one face that has to say everything, because he owns a single piece of chalk.
 *  All of it is worked out anew for every picture: a face that only turned its parts would be a puppet. */

const { sin, cos, abs, min, max, sqrt, PI, hypot } = Math, TAU = PI * 2;
const BAND = 0x241f1f, VEST = 0x3c4048, TIE = 0x7a2f38, PANTS = 0x4a4c52;

/** What a face does. 0 is Gus on a day when nothing happens. */
export interface Mien {
  /** Brows: how far up (cm), right and left, and their inner ends on top of that: up is worry, down is a frown. */
  brow: [number, number]; knit: number;
  /** How far the eyes are open, 1 as usual, and where they look: left and up. */
  lid: [number, number]; eyes: [number, number];
  /** The lower lids push up, as they do in a real smile. */
  squint?: number;
  /** The mouth: half its width (cm), how far open (cm), corners up (cm), and the whole of it to one side. */
  mouth: [wide: number, open: number, smile: number]; skew?: number; teeth?: boolean;
}

const egg = (c: V3, r: V3): Field => { const k = min(...r); return (x, y, z) => (hypot((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]) - 1) * k; };
/** Take one solid out of another, with a soft edge. */
const less = (k: number, F: Field, G: Field): Field => (x, y, z) => { const a = F(x, y, z), b = -G(x, y, z), q = max(0, k - abs(a - b)) / k; return max(a, b) + q * q * k * 0.25; };

const MID: V3 = [0.012, 0.075, 0], EYE: V3 = [0.0865, 0.108, 0.0415], BALL = 0.0245;

/** Somebody else with the same kind of face, for a picture of many. */
export interface Kin { skin?: number; hair?: number; /** How long, tall and wide the head is against his. */ k?: V3; stache?: boolean; specs?: boolean; bob?: boolean; /** Fewer corners: they stand far away. */ far?: boolean }
/** The head in its own frame: x ahead, y up from the joint, z to his right. */
export function headOf(m: Mien, bald: boolean, who: Kin = {}): Solid[] {
  const SKIN = who.skin ?? 0xe0ac8a, HAIR = who.hair ?? 0x5a4a40;
  const S = new Shape(), [wide, open, smile] = m.mouth.map((v, i) => (v / 100) * (i ? 1.15 : 1.22)), drop = open * 0.75, up = max(0, smile) * 0.55, sq = m.squint ?? 0;
  const skull = melt(0.03, egg([-0.004, 0.108, 0], [0.117, 0.136, 0.104]), egg([0.03, 0.03 - drop * 0.5, 0], [0.083, 0.07, 0.081]), egg([0.077, -0.016 - drop, 0], [0.034, 0.028, 0.036])),
    soft = melt(0.026, skull, egg([0.066, 0.052 + up, 0.05], [0.042, 0.034 + sq * 0.004, 0.034]), egg([0.066, 0.052 + up, -0.05], [0.042, 0.034 + sq * 0.004, 0.034]), egg([0.086, 0.139 + m.brow[0] * 0.004, 0.036], [0.026, 0.013, 0.036]), egg([0.086, 0.139 + m.brow[1] * 0.004, -0.036], [0.026, 0.013, 0.036]), egg([0.088, 0.03 - drop * 0.3, 0], [0.028, 0.026, 0.04])),
    hollow = less(0.018, soft, melt(0.004, egg([0.122, 0.106, 0.043], [0.026, 0.02, 0.024]), egg([0.122, 0.106, -0.043], [0.026, 0.02, 0.024]))),
    full = melt(0.014, hollow, chain([[0.092, 0.126, 0], [0.118, 0.098, 0], [0.139, 0.073, 0]], [0.011, 0.0125, 0.0205]), egg([0.12, 0.067, 0.0185], [0.0165, 0.013, 0.0135]), egg([0.12, 0.067, -0.0185], [0.0165, 0.013, 0.0135])),
    gap = open > 0.002 ? egg([0.118, 0.026 - drop * 0.35 - open * 0.2, (m.skew ?? 0) / 100], [0.034, max(0.004, open * 0.52), wide * 0.96]) : null, F = gap ? less(0.003, full, gap) : full;
  /** On the skin, seen from the front, `off` before it. */
  const on = (y: number, z: number, off = 0): V3 => { let a = 0, b = 0.2; for (let i = 0; i < 20; i++) { const x = (a + b) / 2; if (full(x, y, z) < 0) a = x; else b = x; } return [a + off, y, z]; };
  // The skin: rays from the middle of the head, closer together in front.
  const rows = who.far ? 32 : 64, cols = who.far ? 40 : 84, P = new Float32Array((rows + 1) * cols * 3), N = new Float32Array(P.length), G = new Float32Array((rows + 1) * cols), I: number[] = [], e = 0.0012;
  const tone = solidOf(ball(SKIN)).G[0], beard = tone * 0.8;
  for (let r = 0; r <= rows; r++) for (let c = 0; c < cols; c++) {
    const u = (c / cols) * TAU, a = u - 0.62 * sin(u), v = ((r / rows) * 2 - 1), t = (v * 0.86 + 0.14 * v ** 3) * PI * 0.4985, dx = cos(t) * cos(a), dy = sin(t), dz = cos(t) * sin(a);
    let lo = 0.03, hi = 0.24; for (let i = 0; i < 15; i++) { const q = (lo + hi) / 2; if (F(MID[0] + dx * q, MID[1] + dy * q, MID[2] + dz * q) < 0) lo = q; else hi = q; }
    const x = MID[0] + dx * lo, y = MID[1] + dy * lo, z = MID[2] + dz * lo, i = r * cols + c, f = F(x, y, z), gx = F(x + e, y, z) - f, gy = F(x, y + e, z) - f, gz = F(x, y, z + e) - f, l = hypot(gx, gy, gz) || 1;
    P.set([x, y, z], i * 3); N.set([gx / l, gy / l, gz / l], i * 3);
    // Shaved this morning, in a hurry. And the folds from the nose to the mouth, which know him better than he does.
    const chin = max(0, min(1, (0.045 - y) / 0.03)) * max(0, min(1, (x - 0.01) / 0.05)), fz = 0.026 + (0.066 - y) * 0.42 + max(0, smile) * 0.35, fold = y < 0.066 && y > 0.018 - drop && x > 0.06 ? max(0, 1 - abs(abs(z) - fz) / 0.0045) * min(1, (0.068 - y) / 0.02) * (0.16 + max(0, smile) * 14) : 0;
    G[i] = (tone + (beard - tone) * chin) * (1 - min(0.5, fold)); if (gap && gap(x, y, z) < 0.0016 && full(x, y, z) < -0.0012) G[i] = 0.012;
    if (r < rows) { const j = r * cols + (c + 1) % cols; I.push(i, i + cols, j + cols, i, j + cols, j); }
  }
  const out: Solid[] = [{ P, N, G, I, shine: 0.1 }];
  // Ears that a hat could rest on.
  for (const s of [1, -1]) { S.ball(-0.008, 0.088, s * 0.112, 0.024, 0.037, 0.011, 12, SKIN); S.ball(-0.001, 0.09, s * 0.12, 0.014, 0.024, 0.006, 10, 0xb98468); S.ball(-0.004, 0.06, s * 0.107, 0.012, 0.012, 0.009, 8, SKIN); }
  // Eyes.
  for (const s of [1, -1] as const) {
    const k = s > 0 ? 0 : 1, cx = EYE[0], cy = EYE[1], cz = EYE[2] * s, look: V3 = [cos(m.eyes[1]) * cos(m.eyes[0]), sin(m.eyes[1]), -cos(m.eyes[1]) * sin(m.eyes[0])];
    out.push(eyeball([cx, cy, cz], look));
    const top = (-0.1 + 0.62 * m.lid[k]), low = -0.5 + 0.24 * sq - 0.12 * max(0, m.lid[k] - 1), R = BALL * 1.1, n = 14;
    const at = (f: number, q: number, r = R): V3 => { const th = (q - 0.5) * PI * 0.94; return [cx + r * cos(th) * cos(f), cy + r * cos(th) * sin(f), cz + r * sin(th)]; };
    const lid = (f0: number, f1: number) => { for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const g = (q: number) => f0 + (f1 - f0) * q, a = at(g(j / 5), i / n), b = at(g(j / 5), (i + 1) / n), c = at(g((j + 1) / 5), (i + 1) / n), d = at(g((j + 1) / 5), i / n); if (f1 > f0) S.quad(b, a, d, c, SKIN); else S.quad(a, b, c, d, SKIN); } };
    lid(top, 1.9); lid(low, -1.7);
    S.tube(Array.from({ length: 11 }, (_, i) => at(top - 0.02, 0.06 + i * 0.088, R * 1.015)), Array.from({ length: 11 }, (_, i) => 0.0011 + 0.0011 * sin(i / 10 * PI)), 5, 0x2a2020, 0, false);
    // Brows like two brushes.
    const b = m.brow[k] / 100, q = 9;
    S.tube(Array.from({ length: q }, (_, i) => { const t = i / (q - 1), z = 0.0165 + 0.057 * t, y = 0.1475 + b * (0.6 + 0.4 * sin(t * PI)) + (1 - t) ** 1.6 * m.knit / 100 + 0.0085 * sin(min(1, t * 1.25) * PI * 0.62) - 0.017 * t ** 3; return on(y, z * s, 0.0022); }), Array.from({ length: q }, (_, i): [number, number] => { const t = i / (q - 1), r = 0.0068 * (1 - 0.55 * t) * min(1, 0.72 + t * 2); return [r, r * 0.8]; }), 7, HAIR);
  }
  // Lines on the forehead, for whoever raises brows.
  const worry = max(0, (m.brow[0] + m.brow[1]) / 2 - 0.25);
  if (worry > 0) for (const [i, y] of [0.178, 0.191, 0.203].entries()) S.tube(Array.from({ length: 11 }, (_, j) => { const t = j / 5 - 1; return on(y + worry * 0.003 - 0.004 * t * t + 0.0015 * sin(j * 1.7 + i), t * (0.046 - i * 0.007), -0.0006); }), Array.from({ length: 11 }, (_, j) => min(0.0019, 0.0009 + worry * 0.0007) * (1 - abs(j / 5 - 1) ** 3)), 4, 0xa87a5e, 0, false);
  // The mouth.
  { const my = 0.026 - drop * 0.35, sk = (m.skew ?? 0) / 100, n = 16, line = (t: number, o: number, off: number): V3 => { const rim = sqrt(max(0, 1 - t * t)), y = my + smile * t * t - smile * 0.45 + o * rim ** 0.8 + sk * t * 0.6; return on(y, t * wide + sk, off); };
    const lipU = open * 0.4, lipL = -open * 0.75, T = Array.from({ length: n + 1 }, (_, i) => -cos((i / n) * PI));
    if (m.teeth && open > 0.002) for (let i = 1; i < n - 1; i++) { const g = (t: number, f: number) => line(t, lipU + (lipL - lipU) * f, -0.004); S.quad(g(T[i], 0.42), g(T[i + 1], 0.42), g(T[i + 1], 0), g(T[i], 0), 0xf3eee0, 0, true); }
    const lip = (o: number, r: number, c: number) => S.tube(T.map((t) => line(t, o, 0.0008)), T.map((t) => r * (0.45 + 0.55 * sqrt(max(0, 1 - t * t)))), 7, c);
    if (open > 0.002) { lip(lipU, 0.0043, 0xa5665a); lip(lipL, 0.0055, 0xb07064); } else { lip(0.0026, 0.0036, 0xa5665a); lip(-0.0034, 0.0047, 0xb07064); lip(0, 0.0024, 0x5a2b28); }
  }
  if (who.stache) for (const s of [1, -1]) S.tube(Array.from({ length: 6 }, (_, i) => on(0.044 - 0.0016 * i * i * 0.3, s * (0.002 + i * 0.006), 0.004)), [0.007, 0.0075, 0.007, 0.006, 0.0045, 0.002], 6, HAIR);
  if (who.specs) for (const s of [1, -1]) { S.tube(Array.from({ length: 17 }, (_, i) => [0.121, 0.108 + sin(i * PI / 8) * 0.026, s * 0.042 + cos(i * PI / 8) * 0.026]), Array(17).fill(0.0028), 5, 0x2a2624, 0, false); S.beam([0.12, 0.115, s * 0.068], [0.0, 0.112, s * 0.11], 0.005, 0x2a2624); }
  if (who.bob) { S.ball(-0.018, 0.095, 0, 0.122, 0.135, 0.124, 20, HAIR, 0, -0.75, 0.6); for (const s of [1, -1]) S.ball(0.028, 0.07, s * 0.1, 0.05, 0.06, 0.024, 12, HAIR); }
  // Hair: enough at the sides, eleven on top.
  S.ball(-0.034, 0.1, 0, 0.096, 0.118, 0.1115, 22, HAIR, 0, -0.55, 0.42); for (const s of [1, -1]) S.box(0.018, 0.1, s * 0.1035, 0.02, 0.05, 0.008, HAIR);
  if (bald) for (let i = 0; i < 11; i++) { const z0 = 0.09 - i * 0.001, x = 0.045 - i * 0.0125; S.tube(Array.from({ length: 9 }, (_, j) => { const a = 0.35 + (j / 8) * 2.2, y = MID[1] + sin(a) * 0.17, z = cos(a) * 0.1; let lo = 0, hi = 1.4; for (let k = 0; k < 14; k++) { const q = (lo + hi) / 2; if (F(x, MID[1] + (y - MID[1]) * q, z * q) < 0) lo = q; else hi = q; } return [x + 0.004 * sin(j + i), MID[1] + (y - MID[1]) * lo + 0.0008, z * lo + z0 * 0]; }), Array.from({ length: 9 }, (_, j) => 0.0015 * (1 - (j / 8) * 0.6)), 4, HAIR); }
  out.push({ ...solidOf(S.done()), shine: 0.03 });
  if (who.k) for (const s of out) for (let i = 0; i < s.P.length; i++) s.P[i] *= who.k[i % 3];
  return out;
}
const ball = (c: number) => { const S = new Shape(); S.ball(0, 0, 0, 1, 1, 1, 3, c); return S.done(); };

/** White, iris, pupil, and the lamp in it. */
function eyeball(c: V3, look: V3): Solid {
  const n = 30, P: number[] = [], N: number[] = [], G: number[] = [], I: number[] = [], spot: V3 = [0.955, 0.24, -0.17];
  for (let r = 0; r <= n; r++) for (let k = 0; k <= n; k++) { const th = (r / n - 0.5) * PI * 0.98, f = (k / n - 0.5) * PI, x = cos(th) * cos(f), y = cos(th) * sin(f), z = sin(th), a = Math.acos(min(1, x * look[0] + y * look[1] + z * look[2])); P.push(c[0] + x * BALL, c[1] + y * BALL, c[2] + z * BALL); N.push(x, y, z); G.push(x * spot[0] + y * spot[1] + z * spot[2] > 0.9955 ? 1.9 : a < 0.3 ? 0.006 : a < 0.52 ? 0.045 : 0.82); if (r && k) { const i = r * (n + 1) + k; I.push(i, i - n - 2, i - n - 1, i, i - 1, i - n - 2); } }
  return { P: new Float32Array(P), N: new Float32Array(N), G: new Float32Array(G), I, shine: 0.12, flat: true };
}

/** His hat, sitting on the head. Pinched in front, a brim that has been through things. */
export function felt(dent = 1, FELT = 0x77706a, brim = 1): Solid {
  const S = new Shape(), n = 40, ring = (rx: number, rz: number, y: (a: number) => number, x = 0) => Array.from({ length: n }, (_, i): V3 => { const a = (i / n) * TAU; return [x + cos(a) * rx, y(a), sin(a) * rz]; });
  const edge = (a: number) => 0.152 + 0.012 * sin(a) ** 2 - 0.013 * max(0, cos(a)) ** 2 + 0.006 * max(0, -cos(a)), up = (R: V3[][], c: number) => { for (let r = 1; r < R.length; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; S.quad(R[r - 1][j], R[r - 1][i], R[r][i], R[r][j], c); } };
  up([ring(0.12, 0.112, () => 0.153), ring(0.15, 0.142, (a) => (edge(a) + 0.153) / 2 - 0.001), ring(0.187 * brim, 0.176 * brim, (a) => edge(a) - 0.002), ring(0.192 * brim, 0.181 * brim, (a) => edge(a) + 0.002), ring(0.187 * brim, 0.176 * brim, (a) => edge(a) + 0.006), ring(0.15, 0.142, (a) => (edge(a) + 0.163) / 2 + 0.001), ring(0.127, 0.119, () => 0.163)], FELT);
  up([ring(0.1275, 0.1195, () => 0.162), ring(0.129, 0.121, () => 0.165), ring(0.1265, 0.1185, () => 0.196), ring(0.124, 0.116, () => 0.197)], BAND);
  const pinch = (h: number) => Array.from({ length: n }, (_, i): V3 => { const a = (i / n) * TAU, k = 1 - 0.18 * h, p = 1 - 0.42 * h * dent * max(0, cos(a)) ** 2 * abs(sin(a)) ** 0.6; return [cos(a) * 0.1255 * k - 0.004 * h, 0.196 + h * (0.083 + 0.01 * cos(a)), sin(a) * 0.1175 * k * p]; });
  const top = pinch(1), crease = (k: number, d: number) => top.map(([x, y, z]): V3 => [x * k, y - d * dent, z * k]);
  up([pinch(0), pinch(0.3), pinch(0.6), pinch(0.88), top, crease(0.93, -0.004), crease(0.76, 0.004), crease(0.4, 0.02), crease(0.02, 0.024)], FELT);
  return { ...solidOf(S.done()), shine: 0 };
}

const SLEEVES: Cloth = { puff: 1.08, sleeve: [0.068, 0.062, 0.043], long: true, hem: -0.05 };
/** Shirt, vest, tie, trousers and hands. The head is not on it. */
export function gusBody(o: { vest?: number; tie?: number | null; shirt?: number; /** The coat is on: sleeves like the front, and what shows of the shirt is white. */ coat?: boolean; hand?: number } = {}): Sitter {
  const vest = o.vest ?? VEST, tie = o.tie === undefined ? TIE : o.tie, SHIRT = o.coat ? vest : o.shirt ?? 0xeeeae0, SKIN = o.hand ?? 0xe0ac8a, S = new Skin(), W = trunkWeight(), made = shirt(S, SHIRT, SLEEVES), T = new Shape().at(0, HIPS, 0), on = (y: number, a: number, off: number) => surface(made.trunk, y, a, off);
  trousers(S, PANTS, 0.857, 0.01, 0.012); shoes(S, 0x2c2622, 0x1c1917, 0, false, 1); arms(S, SKIN, 0.43);
  S.piece('head', SKIN, 0, () => { S.bands([[0.6, 0.048, 0.05, 0.014], [0.555, 0.05, 0.052, 0.009], [0.53, 0.05, 0.052, 0.007], [0.508, 0.052, 0.054, 0.004], [0.488, 0.055, 0.0585, 0.002], [0.47, 0.055, 0.059, 0]].map(([y, a, b, x]) => S.ring(around(16, [x, HIPS + y, 0], [1, 0, 0], [0, 0, 1], a, b), NECK))); });
  // The vest, as far as a lens can see it: open at the neck in a V, cut out around the arms, over the shoulders beside the collar.
  const Y = [-0.06, 0, 0.06, 0.12, 0.18, 0.24, 0.28, 0.31, 0.34, 0.37, 0.4], N = 10, O = 0.0085, V = (y: number) => 0.078 * min(1, max(0, (y - 0.19) / 0.21)) ** 0.9, hole = (y: number) => 0.128 + 0.05 * (1 - min(1, max(0, (y - 0.24) / 0.09))) ** 2;
  const front = (y: number, z: number): V3 => { let lo = 0, hi = 0.3; for (let i = 0; i < 18; i++) { const x = (lo + hi) / 2; if (made.trunk(x, HIPS + y, z) < 0) lo = x; else hi = x; } return [lo + O, y, z]; }, over = (x: number, z: number): V3 => { let lo = 0.36, hi = 0.6; for (let i = 0; i < 18; i++) { const y = (lo + hi) / 2; if (made.trunk(x, HIPS + y, z) < 0) lo = y; else hi = y; } return [x, lo + O, z]; };
  if (o.coat) { const F = [0.19, 0.24, 0.29, 0.34, 0.39, 0.43].map((y) => Array.from({ length: 9 }, (_, i) => { const p = front(y, (i / 4 - 1) * V(y)); p[0] -= 0.004; return p; })); for (let r = 1; r < F.length; r++) for (let i = 1; i < 9; i++) T.quad(F[r - 1][i], F[r - 1][i - 1], F[r][i - 1], F[r][i], 0xf0ede4); }
  for (const s of [1, -1]) {
    const face = (l: V3[][]) => { for (let r = 1; r < l.length; r++) for (let i = 1; i < l[r].length; i++) { const q = [l[r - 1][i], l[r - 1][i - 1], l[r][i - 1], l[r][i]]; if (s < 0) q.reverse(); T.quad(q[0], q[1], q[2], q[3], vest); } };
    face(Y.map((y) => Array.from({ length: N + 1 }, (_, i) => (y < 0.25 ? on(y, s * (Math.atan2(V(y), 0.11) + (PI * (y > 0.2 ? 0.45 : y > 0.15 ? 0.52 : 0.62) - Math.atan2(V(y), 0.11)) * (i / N)), O) : front(y, s * (V(y) + (hole(y) - V(y)) * (i / N)))))));
    const top = Y[Y.length - 1], x0 = front(top, s * 0.1)[0]; face([Array.from({ length: N + 1 }, (_, i) => front(top, s * (V(top) + (hole(top) - V(top)) * (i / N)))), ...[0.72, 0.4, 0, -0.5].map((k) => Array.from({ length: N + 1 }, (_, i) => over(x0 * k, s * (0.078 + 0.05 * (i / N)))))]);
    const rim = [...Y.filter((y) => y > 0.18).map((y) => { const p = front(y, s * V(y)); p[0] -= 0.001; return p; }), ...[0.72, 0.4, 0].map((k) => over(x0 * k, s * 0.078))]; T.tube(rim, rim.map(() => 0.0038), 5, 0x2b2e34, 0, false);
  }
  for (let i = 0; i < 5; i++) { const [x, y, z] = on(-0.03 + i * 0.052, 0.06, 0.012); T.ball(x, y, z, 0.004, 0.0075, 0.0075, 7, 0xb9b1a0); }
  // Collar and tie.
  for (const s of [1, -1]) { const a = on(0.452, s * 0.1, 0.018), b = on(0.405, s * 0.42, 0.014), c: V3 = [0.012, 0.51, s * 0.066], d: V3 = [0.054, 0.492, s * 0.022]; T.quad(...(s > 0 ? [a, d, c, b] : [b, c, d, a]) as [V3, V3, V3, V3], 0xfaf7ef, 0, true); }
  if (tie !== null) T.ball(...on(0.452, 0, 0.012), 0.014, 0.0165, 0.0165, 9, tie);
  if (tie !== null) { const strip = [[0.442, 0.011], [0.39, 0.017], [0.32, 0.022], [0.24, 0.025], [0.17, 0.026]]; for (let i = 1; i < strip.length; i++) { const q = (j: number, s: number) => { const [y, w] = strip[j], o = on(y, 0, 0.0115); return [o[0] - 0.003, o[1], s * w]; }, m = (j: number) => on(strip[j][0], 0, 0.0165); for (const s of [1, -1]) { const a = q(i - 1, s), b = q(i, s); if (s > 0) T.quad(b, m(i), m(i - 1), a, tie); else T.quad(m(i), b, a, m(i - 1), tie); } } }
  S.shape(T, 'torso', W);
  return new Sitter([{ geometry: S.geometry() }]);
}

/** Something in the frame of a bone, brought to where that is. */
export const placed = (s: Solid, M: number[]) => { const P = new Float32Array(s.P.length), N = new Float32Array(P.length); for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { P[i + k] = M[k] * s.P[i] + M[4 + k] * s.P[i + 1] + M[8 + k] * s.P[i + 2] + M[12 + k]; N[i + k] = M[k] * s.N[i] + M[4 + k] * s.N[i + 1] + M[8 + k] * s.N[i + 2]; } return { ...s, P, N }; };
/** Things held or worn: where they go is up to the pose. */
export interface Take { pose: Pose; mien: Mien; /** The hat: on the head, above it (metres, and how far tipped), or lying in the lap. */ hat: 'on' | 'lap' | 'hand' | { up: number; tip: number }; card?: string; /** Out of the middle of the stool, and turned to his left. */ x?: number; z?: number; a?: number }

let body: Sitter | null = null;
/** Everything of him for one picture. */
export function gus(t: Take): Solid[] {
  body ??= gusBody();
  const out = body.hold(t.pose), J = body.bone(B.head), put = placed;
  for (const s of headOf(t.mien, t.hat !== 'on')) out.push(put(s, J));
  const h = felt();
  const back = (up: number, tip: number, nod: number) => { const c = cos(tip), q = sin(tip), C = cos(nod), Q = sin(nod); return put(put(h, [C, Q, 0, 0, -Q, C, 0, 0, 0, 0, 1, 0, 0.035 * Q - 0.006, up - 0.004, 0, 1]), [1, 0, 0, 0, 0, c, q, 0, 0, -q, c, 0, 0, 0, 0, 1]); };
  if (t.hat === 'on') out.push(put(back(0.018, 0, 0.27), J));
  else if (typeof t.hat === 'object') { out.push(put(back(t.hat.up, t.hat.tip, 0.3), J)); }
  else if (t.hat === 'lap') { const c = cos(-1.0), s = sin(-1.0); out.push(put(h, [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0.3 + 0.16 * s, 0.87 - 0.16 * c, 0, 1])); } else { const M = body.bone(B.handR); out.push(put(h, [M[8], M[9], M[10], 0, -M[4], -M[5], -M[6], 0, M[0], M[1], M[2], 0, M[12] - M[4] * -0.02, M[13] - M[5] * -0.02, M[14] - M[6] * -0.02, 1])); }
  return t.x || t.z || t.a ? out.map((s) => moved(s, t.x ?? 0, 0, t.z ?? 0, t.a ?? 0)) : out;
}
