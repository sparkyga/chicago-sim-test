import type * as THREE from 'three';
import type { Room } from '../../render/rooms';
import { Shape } from '../../world/build/shape';
import { Ahead, kept } from '../halls/ahead';
import { bar, face3, flatFace, innerFace, lathe, niche, plate, TAU, vert, type Face } from '../halls/form';
import { cell, type Cell } from './paint';
import { ARCHES, DEG, GATE, HALL, IN, NICHES, R, ROWS, Y } from './plan';
import { H } from './stone';
import { eagle, virtue, type Virtue } from './statues';

const { sin, cos, sqrt, PI, max, min, round, abs } = Math;
/** Marbles and paints. */
const PALE = 0xe2ded4, CREAM = 0xe9e2cf, RED = 0x4e2523, ROSE = 0x8c6a5e, GREY = 0xc9ccc4, GOLD = 0xdcb35c, OLD = 0x9c7430, IRON = 0x2b2620, HONEY = 0xd9a748, PEACH = 0xf0cda0, WOOD = 0x40210f, LEATHER = 0x47181b;
/** White marble in small changes of tone, so that the stones of an arch can be told apart. */
const TONES = [0xe4e0d6, 0xd9d4c6, 0xe8e5dc, 0xd2ccbb, 0xdfdbd2];
const VAULT = [0xe2ddd0, 0xdbd5c6, 0xe5e0d4, 0xdfd9cb];
const F = IN.wall, S0 = IN.spring, A = IN.a;

type V = number[];
/** Four corners, counter-clockwise from the lower left, with (a part of) a picture on them. A picture of another sheet goes by its number. */
export function pic(S: Shape, p: V[], n: Cell | number, code: number = H.ART, [u0, v0, u1, v1]: number[] = [0, 0, 1, 1]) { spot(S, p, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], n, code); }
/** The same with a place on the picture for each corner. */
export function spot(S: Shape, p: V[], uv: number[][], n: Cell | number, code: number) {
  const [a, b, c, d] = p, x = c[0] - a[0], y = c[1] - a[1], z = c[2] - a[2], u = d[0] - b[0], v = d[1] - b[1], w = d[2] - b[2], nx = y * w - z * v, ny = z * u - x * w, nz = x * v - y * u, l = Math.hypot(nx, ny, nz) || 1, k = S.v, q = typeof n === 'number' ? n : cell(n);
  p.forEach((e, i) => vert(S, e, nx / l, ny / l, nz / l, (round(max(0, min(1, uv[i][0])) * 255) << 16) | (round(max(0, min(1, uv[i][1])) * 255) << 8) | q, code));
  S.idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
}
/** Picture on a round wall, in n upright strips. */
export function pics(S: Shape, f: Face, s0: number, s1: number, y0: number, y1: number, o: number, n: Cell | number, code: number, k: number, r = [0, 0, 1, 1]) {
  for (let i = 0; i < k; i++) { const a = s0 + ((s1 - s0) * i) / k, b = s0 + ((s1 - s0) * (i + 1)) / k; pic(S, [f(a, y0, o), f(b, y0, o), f(b, y1, o), f(a, y1, o)], n, code, [r[0] + ((r[2] - r[0]) * i) / k, r[1], r[0] + ((r[2] - r[0]) * (i + 1)) / k, r[3]]); }
}
/** Straight frame behind an arch: metres outwards from the middle of the hall, height, and metres to the right as seen from there. */
const frame = (t: number) => { const c = cos(t), s = sin(t); return (u: number, y: number, v: number): V => [c * u - s * v, y, s * u + c * v]; };
/** Side walls of a passage: `d` 1 is the right one. Each runs to the right as seen from the middle, `u0` to `u1` outwards. */
const jamb = (t: number, d: number, v: number, u0: number, u1: number): Face => { const p = frame(t), q = d > 0 ? p(u1, 0, v) : p(u0, 0, -v); return flatFace(q[0], q[2], d > 0 ? t + PI : t); };

/** The round hall, drawn: floor and ledge, eight sectors from arch to arch, the dome. Its walls and floor are solid from outside.ts on. */
export const ROTUNDA = new Ahead(function* () {
  const C = new Shape(), D = new Shape(), sectors: THREE.BufferGeometry[] = [];
  lathe(C, [[16.0, Y.floor], [10.5, Y.floor], [5, Y.floor], [0.01, Y.floor]], PALE, H.FLOOR, { n: 72 }); belt(C); yield;
  for (let i = 0; i < 8; i++) {
    const S = new Shape(), a = ARCHES[i], b = i < 7 ? ARCHES[i + 1] : 360; pier(S, a * DEG, b * DEG, i); yield; arch(S, a * DEG, i); yield; behind(S, a * DEG, i); yield;
    for (const k of Object.keys(NICHES) as Virtue[]) if (NICHES[k] > a && NICHES[k] < b) { shrine(S, NICHES[k] * DEG, k); yield; }
    for (let k = 0; k < 24; k++) if (k * 15 >= a && k * 15 < b) upper(S, k); yield;
    sectors.push(kept(S)); yield;
  }
  yield* ringed(D); yield* dome(D);
  return { core: kept(C), sectors, dome: kept(D) };
});
/** Which parts of the hall an eye at (x, y, z) in the building's frame can see: all of it from inside and from the way in; from the steps what lies in line with the open door; nothing from anywhere else. */
export function seen(x: number, y: number, z: number, within: boolean) {
  if (within || (x > 0 && x < GATE.x + 0.1 && Math.abs(z) < 1.8 && y > 8 && y < 14.7)) return { core: true, dome: true, sector: () => true };
  if (x < GATE.x + 0.1) return { core: false, dome: false, sector: () => false };
  /** Where the line past a door post meets the far wall, 0 to 360 degrees. */
  const far = (v: number) => { const dx = GATE.x - x, dz = v - z, a = dx * dx + dz * dz, b = x * dx + z * dz, t = (-b + sqrt(max(0, b * b - a * (x * x + z * z - 121)))) / a; return ((Math.atan2(z + dz * t, x + dx * t) / DEG) + 360) % 360; }, a = far(1.2) - 9, b = far(-1.2) + 9;
  return { core: true, dome: (12.0 - y) / max(0.1, x - GATE.x) > 0.42, sector: (i: number) => i === 0 || i === 7 || (ARCHES[i] < b && ARCHES[i + 1] > a) };
}

/** Smooth column between two heights: plinth, round foot, shaft, plain capital. */
function post(S: Shape, x: number, z: number, y0: number, y1: number, r: number, shaft: number, code: number, t: number, o: { base?: number; cap?: number; n?: number; plinth?: number } = {}) {
  const { base = 0.26, cap = 0.24, n = 12, plinth = 0.13 } = o, T = { n, cx: x, cz: z }, lo = y0 + base, hi = y1 - cap, w = r * 2.5, q = r * 0.86;
  if (plinth) { S.at(x, 0, z, -t); S.box(0, y0 + plinth / 2, 0, w, plinth, w, PALE, H.WHITE, 'b'); S.at(0, 0, 0); }
  lathe(S, [[r * 1.24, y0 + plinth], [r * 1.3, y0 + plinth + (base - plinth) * 0.35], [r * 1.18, y0 + plinth + (base - plinth) * 0.75], [r * 1.02, lo]], PALE, H.WHITE, { ...T, smooth: true });
  lathe(S, [[r, lo], [r * 0.985, lo + (hi - lo) * 0.33], [r * 0.93, lo + (hi - lo) * 0.7], [q, hi]], shaft, code, { ...T, smooth: true });
  if (!cap) return;
  lathe(S, [[q, hi], [q * 1.08, hi + cap * 0.12], [q, hi + cap * 0.24], [q, hi + cap * 0.42], [q * 1.32, hi + cap * 0.7]], PALE, H.WHITE, T);
  S.at(x, 0, z, -t); S.box(0, y1 - cap * 0.15, 0, q * 2.7, cap * 0.3, q * 2.7, PALE, H.WHITE, 't'); S.at(0, 0, 0);
}

/** Mouldings of the lower order over a stretch of wall: lintel, dark red band, cornice in three steps. */
function order(S: Shape, f: Face, s0: number, s1: number, o: number, n = 1, g0 = 0, g1 = g0, ends = !!(g0 || g1)) {
  /** Front and underside, ends if they are seen. */
  const lip = (a: number, b: number, y0: number, y1: number, p: number, q: number, a1 = a, b1 = b) => { if (a1 > a) S.quad(f(a, y0, 0), f(a1, y0, 0), f(a1, y0, p), f(a, y0, p), PALE, H.WHITE); if (b1 < b) S.quad(f(b1, y0, 0), f(b, y0, 0), f(b, y0, p), f(b1, y0, p), PALE, H.WHITE); plate(S, f, a, b, y0, y1, q, PALE, H.WHITE, n); for (let i = 0; i < n; i++) { const u = a + ((b - a) * i) / n, v = a + ((b - a) * (i + 1)) / n; S.quad(f(u, y0, p), f(v, y0, p), f(v, y0, q), f(u, y0, q), PALE, H.WHITE); } if (ends) { S.quad(f(a, y0, 0), f(a, y0, q), f(a, y1, q), f(a, y1, 0), PALE, H.WHITE); S.quad(f(b, y0, q), f(b, y0, 0), f(b, y1, 0), f(b, y1, q), PALE, H.WHITE); } };
  lip(s0, s1, 11.98, 12.22, -0.02, o + 0.03); plate(S, f, s0, s1, 12.22, 12.5, o, RED, H.ROSSO, n); if (ends) { S.quad(f(s0, 12.22, 0), f(s0, 12.22, o), f(s0, 12.5, o), f(s0, 12.5, 0), RED, H.ROSSO); S.quad(f(s1, 12.22, o), f(s1, 12.22, 0), f(s1, 12.5, 0), f(s1, 12.5, o), RED, H.ROSSO); }
  let p = o, e = 0; for (const [y0, y1, d] of [[12.5, 12.58, 0.05], [12.58, 12.7, 0.15], [12.7, 12.82, 0.27]]) { lip(s0 - g0 * d, s1 + g1 * d, y0, y1, p, o + d, s0 - g0 * e, s1 + g1 * e); p = o + d; e = d; }
  for (let i = 0; i < n; i++) { const a = s0 - g0 * 0.27, b = s1 + g1 * 0.27, u = a + ((b - a) * i) / n, v = a + ((b - a) * (i + 1)) / n; S.quad(f(u, 12.82, o + 0.27), f(v, 12.82, o + 0.27), f(v, 12.82, -0.02), f(u, 12.82, -0.02), PALE, H.WHITE); }
}

/** A stretch of the lower wall between two arches: coursed marble, its order, the mosaic over it, and the columns at both ends. */
function pier(S: Shape, t0: number, t1: number, i: number) {
  const tc = (t0 + t1) / 2, h = ((t1 - t0) / 2) * F, f = innerFace(F, tc), wide = h > 4, w = h - 1.91, e = h - 1.39, n = wide ? 6 : 3;
  // Foot, dado of streaked marble, wall.
  bar(S, f, -w, w, Y.floor, 9.0, 0, 0.05, PALE, H.WHITE, n); plate(S, f, -w, w, 9.0, 9.42, 0.012, GREY, H.CIPOLLINO, n); if (wide) { for (const d of [-1, 1]) plate(S, f, d > 0 ? 0.66 : -w, d > 0 ? w : -0.66, 9.42, 11.98, 0, PALE, H.WALL, 3); } else plate(S, f, -w, w, 9.42, 11.98, 0, PALE, H.WALL, n);
  if (wide) { for (const d of [-1, 1]) order(S, f, d > 0 ? 0.66 : -e, d > 0 ? e : -0.66, 0.02, 3); } else order(S, f, -e, e, 0.02, n);
  for (const d of [-1, 1]) {
    // The order breaks forward over the columns and turns into the passage; a wreath on each block.
    const a = d > 0 ? e - 0.6 : -e, ta = d > 0 ? t1 : t0, g = jamb(ta, -d, 1.39, F - 0.1, IN.back + 0.1), l = IN.back + 0.2 - F, p = frame(ta);
    order(S, f, a, a + 0.6, 0.09, 1, 0.4); order(S, g, 0, l, 0, 1, d > 0 ? 1 : 0.2, d > 0 ? 0.2 : 1);
    pic(S, [f(a + 0.17, 12.23, 0.1), f(a + 0.43, 12.23, 0.1), f(a + 0.43, 12.49, 0.1), f(a + 0.17, 12.49, 0.1)], 'wreath'); for (const s of [0.36, l - 0.36]) pic(S, [g(s - 0.13, 12.23, 0.012), g(s + 0.13, 12.23, 0.012), g(s + 0.13, 12.49, 0.012), g(s - 0.13, 12.49, 0.012)], 'wreath');
    { const u = (v: number) => sqrt((F + 0.01) ** 2 - v * v), q = [p(u(1.36), 11.98, -d * 1.36), p(IN.back + 0.1, 11.98, -d * 1.36), p(IN.back + 0.1, 11.98, -d * 1.99), p(u(1.99), 11.98, -d * 1.99)]; if (d > 0) S.quad(q[3], q[2], q[1], q[0], PALE, H.WHITE); else S.quad(q[0], q[1], q[2], q[3], PALE, H.WHITE); }
    // End of the wall behind the columns.
    const e0 = 1.91 / F, k = jamb(ta, -d, F * sin(e0), F * cos(e0), IN.back + 0.02), m = IN.back + 0.02 - F * cos(e0); plate(S, k, 0, m, Y.floor, 9.0, 0.02, PALE, H.WHITE); plate(S, k, 0, m, 9.0, 9.42, 0.01, GREY, H.CIPOLLINO); plate(S, k, 0, m, 9.42, 12.0, 0, PALE, H.WALL);
    const kind = [H.CIPOLLINO, H.BRECCIA, H.BRECCIA, H.CIPOLLINO, H.BRECCIA, H.CIPOLLINO, H.BRECCIA, H.BRECCIA][d > 0 ? (i + 1) % 8 : i];
    for (const u of [F + 0.3, IN.back - 0.28]) { const [x, , z] = p(u, 0, -d * 1.575); post(S, x, z, Y.floor, 11.98, 0.265, PALE, kind, ta, { n: 12 }); }
  }
  // Wall over the order, cut out round the arches.
  const Q = 2.42, X: number[] = []; for (let k = 0; k <= 7; k++) X.push(-h + Q * sin((k / 7) * PI / 2)); for (let k = 1; k < (wide ? 5 : 2); k++) X.push(-h + Q + ((2 * h - 2 * Q) * k) / (wide ? 5 : 2)); for (let k = 7; k >= 0; k--) X.push(h - Q * sin((k / 7) * PI / 2));
  const foot = (x: number) => { const d = h - abs(x); return d < Q ? S0 + sqrt(max(0, Q * Q - d * d)) : S0; };
  for (let k = 0; k + 1 < X.length; k++) { const a = X[k], b = X[k + 1]; S.quad(f(a, foot(a), 0), f(b, foot(b), 0), f(b, 15.98, 0), f(a, 15.98, 0), TONES[(k >> 1) % 5], H.WHITE); }
  // The mosaic, bounded by arcs round the arches.
  const y0 = 13.35, y1 = 14.97, side = (y: number) => h - sqrt(2.5 ** 2 - (y - S0 + 0.03) ** 2), W = side(y1), N = wide ? 10 : 6, M = 8, pic0: Cell = wide ? (`w${{ 1: 0, 2: 1, 5: 2, 6: 3 }[i] ?? 0}` as Cell) : (`n${{ 3: 0, 4: 1, 7: 2, 0: 3 }[i] ?? 0}` as Cell);
  const at = (j: number, k: number) => { const y = y0 + ((y1 - y0) * k) / M, s = side(y) * ((2 * j) / N - 1); return { p: f(s, y, 0.015), uv: [(s + W) / (2 * W), k / M] }; };
  for (let k = 0; k < M; k++) for (let j = 0; j < N; j++) { const q = [at(j, k), at(j + 1, k), at(j + 1, k + 1), at(j, k + 1)]; spot(S, q.map((e) => e.p), q.map((e) => e.uv), pic0, H.MOSAIC); }
  if (wide) return;
  // Bronze grille of the heating, and flags on the two walls opposite the door.
  pics(S, f, -0.7, 0.7, 9.02, 9.45, 0.05, 'grille', H.ART, 2);
  if (i === 3 || i === 4) for (let k = 0; k < 4; k++) banner(S, f, -1.02 + k * 0.58, 0.42 + (k % 2) * 0.05, i === 4 && k === 2 ? 'flag2' : 'flag', k === 3 ? 1.12 : 1);
}

/** Flag on a stand, hanging down in folds. */
function banner(S: Shape, f: Face, s: number, o: number, n: Cell, k: number) {
  const [x, , z] = f(s, 0, o), y1 = Y.floor + 2.35 * k, T = { n: 8, cx: x, cz: z }; lathe(S, [[0.13, Y.floor], [0.12, Y.floor + 0.05], [0.03, Y.floor + 0.12], [0.017, Y.floor + 0.2], [0.015, y1]], GOLD, H.GOLD, T); S.ball(x, y1 + 0.05, z, 0.035, 0.07, 0.035, 6, GOLD, H.GOLD);
  const m = 9, g = (j: number, v: number): V => { const a = (j / m) * TAU, e = (0.05 + 0.12 * v ** 0.7) * (1 + 0.32 * cos(a * 4 + v * 2)), q = f(s + 0.03 + v * 0.10 + cos(a) * e, y1 - 0.06 - v * 1.28 * k - max(0, cos(a)) * 0.10 * v, o + sin(a) * e * 0.7); return q; };
  for (let i = 0; i < 4; i++) for (let j = 0; j < m; j++) spot(S, [g(j, (i + 1) / 4), g(j + 1, (i + 1) / 4), g(j + 1, i / 4), g(j, i / 4)].reverse(), [[i / 4, 1 - j / m], [i / 4, 1 - (j + 1) / m], [(i + 1) / 4, 1 - (j + 1) / m], [(i + 1) / 4, 1 - j / m]], n, H.ART);
}

/** One arch: two rings of wedge stones, a round moulding between them, the vault under it. */
function arch(S: Shape, t: number, i: number) {
  const f = innerFace(F, t), N = 13, p = frame(t), P = (r: number, e: number, o: number) => f(cos(e) * r, S0 + sin(e) * r, o);
  for (let k = 0; k < N * 2; k++) { const a = PI * (1 - k / N / 2), b = PI * (1 - (k + 1) / N / 2); for (const [r0, r1, o] of [[A, 1.94, -0.07], [2.0, 2.43, -0.01]]) S.quad(P(r0, a, o), P(r0, b, o), P(r1, b, o), P(r1, a, o), 0xada697, H.PLAIN); }
  for (let k = 0; k < N; k++) for (let j = 0; j < 2; j++) {
    const a = PI * (1 - (k + j / 2) / N), b = PI * (1 - (k + (j + 1) / 2) / N), c = TONES[(k * 2 + i) % 5], d = TONES[(k * 3 + i + 1) % 5], g = 0.0022;
    const a1 = j ? a : a - g, b1 = j ? b + g : b;
    S.quad(P(A, a1, -0.06), P(A, b1, -0.06), P(1.94, b1, -0.06), P(1.94, a1, -0.06), c, H.WHITE); S.quad(P(2.0, a1, 0), P(2.0, b1, 0), P(2.43, b1, 0), P(2.43, a1, 0), d, H.WHITE);
    S.quad(P(1.94, a, -0.06), P(1.94, b, -0.06), P(2.0, b, 0.035), P(2.0, a, 0.035), PALE, H.WHITE); S.quad(P(2.0, a, 0.035), P(2.0, b, 0.035), P(2.05, b, 0), P(2.05, a, 0), PALE, H.WHITE);
    const q = P(A, a, -0.06), r = P(A, b, -0.06), z = (v: V, e: number): V => { const s = p(IN.back + 0.02, v[1], cos(e) * A); return s; };
    S.quad(z(q, a), z(r, b), r, q, TONES[(k * 2 + i + 1) % 5], H.WHITE);
  }
}

/** What stands behind an arch: a vaulted bay with a lantern, and at its end the painting, a yellow lobby, the light of a gallery or of a window. The first one is the way in. */
function behind(S: Shape, t: number, i: number) {
  const p = frame(t), u0 = IN.back, v = i ? 1.95 : 1.62, u1 = i ? 14.15 : GATE.x, m = (u0 + u1) / 2, um = i ? m : 12.9;
  // The wall over the arch as seen from behind.
  const back: Face = (s, y, o) => p(u0 + o, y, -s); for (let k = 0; k < 26; k++) { const a = PI * (1 - k / 26), b = PI * (1 - (k + 1) / 26); S.quad(back(cos(a) * A, S0 + sin(a) * A, 0), back(cos(b) * A, S0 + sin(b) * A, 0), back(cos(b) * A, 15.4, 0), back(cos(a) * A, 15.4, 0), PALE, H.WHITE); } for (const d of [-1, 1]) plate(S, back, d > 0 ? A : -v, d > 0 ? v : -A, S0, 15.4, 0, PALE, H.WHITE);
  // Side walls with the order running on, and a column in each far corner.
  for (const d of [-1, 1]) {
    const g = jamb(t, d, v, u0, u1), l = u1 - u0;
    plate(S, g, 0, l, Y.floor, 9.0, 0.03, PALE, H.WHITE); plate(S, g, 0, l, 9.0, 9.42, 0.01, GREY, H.CIPOLLINO); plate(S, g, 0, l, 9.42, 11.98, 0, PALE, H.WALL); order(S, g, 0, l, 0.02);
    for (const u of i ? [u1 - 0.36] : [12.2, 14.4]) { const q = p(u, 0, d * (v - (i ? 0.34 : 0.10))); post(S, q[0], q[2], Y.floor, 11.98, 0.265, PALE, i === 4 ? H.BRECCIA : i === 2 || i === 6 ? H.BRECCIA : H.CIPOLLINO, t); const m = d > 0 ? u1 - u : u - u0, o = i ? 0.64 : 0.4; order(S, g, m - 0.32, m + 0.32, o, 1, 1); pic(S, [g(m - 0.13, 12.23, o + 0.01), g(m + 0.13, 12.23, o + 0.01), g(m + 0.13, 12.49, o + 0.01), g(m - 0.13, 12.49, o + 0.01)], 'wreath'); }
  }
  if (!i) { // the way in: a round vault up to the bronze door
    const n = 12; for (let k = 0; k < n; k++) for (let j = 0; j < 4; j++) { const a = PI * (1 - k / n), b = PI * (1 - (k + 1) / n), x0 = u0 + ((u1 - u0) * j) / 4, x1 = u0 + ((u1 - u0) * (j + 1)) / 4, q = (u: number, e: number) => p(u, S0 + sin(e) * v * 0.98, cos(e) * v); S.quad(q(x0, a), q(x1, a), q(x1, b), q(x0, b), VAULT[(k + j * 2) % 4], H.WHITE); }
    gate(S, p); lantern(S, p, um, 14.4); return;
  }
  // Shallow dome resting on four arches.
  const hv = v, hu = (u1 - u0) / 2, R2 = hv * hv + hu * hu, top = (a: number, b: number) => S0 - 0.12 + sqrt(max(0, R2 * 1.02 - a * a - b * b)), N = 8, G = (a: number, b: number) => p(m + a * hu, top(a * hu, b * hv), b * hv);
  for (let j = 0; j < N; j++) for (let k = 0; k < N; k++) { const a0 = (j / N) * 2 - 1, a1 = ((j + 1) / N) * 2 - 1, b0 = (k / N) * 2 - 1, b1 = ((k + 1) / N) * 2 - 1; S.quad(G(a0, b0), G(a1, b0), G(a1, b1), G(a0, b1), VAULT[(j * 2 + k * 3) % 4], H.WHITE); }
  for (const d of [-1, 1]) { const g = jamb(t, d, v, u0, u1), l = u1 - u0; for (let k = 0; k < 8; k++) { const a = (l * k) / 8, b = (l * (k + 1)) / 8; S.quad(g(a, S0, 0), g(b, S0, 0), g(b, top(a + (b - a) - l / 2, hv), 0), g(a, top(a - l / 2, hv), 0), PALE, H.WHITE); } }
  // End wall with its opening.
  const w: Face = (s, y, o) => p(u1 - o, y, s), kind = i === 4 ? 'altar' : i === 3 || i === 5 ? 'lobby' : i === 2 || i === 6 ? 'gallery' : 'window', a = kind === 'altar' ? 1.22 : kind === 'window' ? 0.62 : 1.08, y0 = kind === 'altar' ? 9.55 : kind === 'window' ? 10.4 : Y.floor, sp = kind === 'altar' ? 12.3 : kind === 'window' ? 12.9 : 11.5;
  const K = 12, O = [0, 0.25, 0.5, 0.75].map((k) => k * (v - a)), X = [...O.map((k) => k - v), ...Array.from({ length: K + 1 }, (_, k) => -a * cos((k / K) * PI)), ...O.map((k) => v - k).reverse()], hi = (s: number) => top(hu, s), lo = (s: number) => (kind === 'window' ? sp : sp + sqrt(max(0, a * a - s * s)));
  for (let k = 0; k + 1 < X.length; k++) { const s0 = X[k], s1 = X[k + 1], out = abs(s0 + s1) / 2 > a; S.quad(w(s0, out ? 11.98 : lo(s0), 0), w(s1, out ? 11.98 : lo(s1), 0), w(s1, hi(s1), 0), w(s0, hi(s0), 0), TONES[k % 5], H.WHITE); if (out) { plate(S, w, s0, s1, Y.floor, 9.42, 0, GREY, H.CIPOLLINO); plate(S, w, s0, s1, 9.42, 11.98, 0, PALE, H.WALL); } }
  if (y0 > Y.floor) { plate(S, w, -a, a, Y.floor, 9.0, 0.02, PALE, H.WHITE); plate(S, w, -a, a, 9.0, y0 - 0.12, 0.01, GREY, H.CIPOLLINO); bar(S, w, -a, a, y0 - 0.12, y0, 0, 0.05, PALE, H.WHITE); }
  // White moulding round the opening.
  const E = kind === 'window' ? [[-a, y0], [-a, sp], [a, sp], [a, y0]] : [[-a, y0], ...Array.from({ length: K + 1 }, (_, k) => [-a * cos((k / K) * PI), sp + sin((k / K) * PI) * a]), [a, y0]], dp = kind === 'altar' ? 0.12 : 0.35;
  for (let k = 0; k + 1 < E.length; k++) { const [s0, q0] = E[k], [s1, q1] = E[k + 1], g = (s: number, q: number) => { const e = Math.hypot(s, max(0, q - sp)) || 1; return kind === 'window' ? [s * 1.14, q > y0 ? q + 0.1 : q] : [s + (q > sp ? (s / e) * 0.13 : s > 0 ? 0.13 : -0.13), q + (q > sp ? ((q - sp) / e) * 0.13 : 0)]; }, [a0, b0] = g(s0, q0), [a1, b1] = g(s1, q1); S.quad(w(a0, b0, 0.04), w(s0, q0, 0.04), w(s1, q1, 0.04), w(a1, b1, 0.04), PALE, H.WHITE); S.quad(w(s0, q0, 0.04), w(s0, q0, -dp), w(s1, q1, -dp), w(s1, q1, 0.04), PALE, H.WHITE); }
  if (kind === 'altar') { const uv = (s: number, y: number) => [(s + a) / (2 * a), (y - y0) / (sp + a - y0)]; for (let k = 0; k < K; k++) { const s0 = E[k + 1][0], s1 = E[k + 2][0], q = [[s0, y0], [s1, y0], [s1, lo(s1)], [s0, lo(s0)]]; spot(S, q.map(([s, y]) => w(s, y, -0.11)), q.map(([s, y]) => uv(s, y)), 'altar', H.ART); } }
  else if (kind === 'window') pics(S, w, -a, a, y0, sp, -0.34, 'day', H.GLASS, 1);
  else if (kind === 'gallery') { // a corner of the long gallery beside it, with its tall windows
    const g: Face = (s, y, o) => p(u1 + 1.5 - o, y, s); plate(S, g, -1.5, 1.5, Y.floor, 13.2, 0, 0xc9a869, H.PLAIN, 3); for (const d of [-0.72, 0.72]) pics(S, g, d - 0.55, d + 0.55, 9.0, 12.4, 0.03, 'day', H.GLASS, 1);
    for (const d of [-1, 1]) plate(S, jamb(t, d, 1.5, u1 + 0.2, u1 + 1.55), 0, 1.35, Y.floor, 13.2, 0, 0xc9a869, H.PLAIN); S.quad(p(u1 + 0.2, 13.2, -1.5), p(u1 + 1.55, 13.2, -1.5), p(u1 + 1.55, 13.2, 1.5), p(u1 + 0.2, 13.2, 1.5), CREAM, H.PLAIN);
    balusters(S, p);
  } else lobby(S, p, u1 + 0.35, i);
  lantern(S, p, IN.spot, top(IN.spot - m, 0));
  if (kind !== 'gallery') rope(S, p);
}

/** The bronze door from inside: a grille with daylight behind it. */
function gate(S: Shape, p: (u: number, y: number, v: number) => V) {
  const x = GATE.x - 0.04, w: Face = (s, y, o) => p(x - o, y, s), h = 1.55, sp = 12.85, n = 12, K = 0x2f2a20, G = 1.1;
  for (const d of [-1, 1]) { plate(S, w, d > 0 ? G : -1.7, d > 0 ? 1.7 : -G, Y.floor, 12.0, 0, K, H.BRONZE); for (let i = 0; i < 4; i++) bar(S, w, d > 0 ? G + 0.06 : -h, d > 0 ? h : -G - 0.06, 8.85 + i * 0.78, 9.5 + i * 0.78, 0, 0.03, 0x4d4230, H.BRONZE); bar(S, w, d * G - 0.05, d * G + 0.05, Y.floor, 12.0, 0, 0.08, 0x4d4230, H.BRONZE); }
  bar(S, w, -1.7, 1.7, 12.0, 12.42, 0, 0.07, K, H.BRONZE, 1);
  // Half round light over it, with a sun of bars; the wall round that.
  for (let i = 0; i < n; i++) { const a = PI * (1 - i / n), b = PI * (1 - (i + 1) / n), q = (e: number, r: number, o: number) => w(cos(e) * r, max(12.42, sp - 0.43 + sin(e) * r), o); S.quad(q(a, 0.01, 0), q(b, 0.01, 0), q(b, h, 0), q(a, h, 0), 0xd4e2ea, H.PALE); if (i) S.beam(q(a, 0.5, 0.03), q(a, h, 0.03), 0.045, K, H.BRONZE); for (const r of [0.5, 1.02]) S.beam(q(a, r, 0.03), q(b, r, 0.03), 0.06, K, H.BRONZE); S.quad(q(a, h, 0.02), q(b, h, 0.02), w(cos(b) * 1.75, 14.7, 0.02), w(cos(a) * 1.75, 14.7, 0.02), PALE, H.WHITE); }
}

/** Yellow round room behind the passages: a half drum with a low vault, a pair of doors, a lamp, an eagle on a stand. */
function lobby(S: Shape, p: (u: number, y: number, v: number) => V, u: number, i: number) {
  const r = 1.55, n = 10, y1 = 11.3, f = (a: number, y: number, k = 1): V => p(u - 0.1 + sin(a) * r * k, y, -cos(a) * r * k * 1.12);
  for (let k = 0; k < n; k++) { const a = (k / n) * PI, b = ((k + 1) / n) * PI; S.quad(f(a, Y.floor), f(b, Y.floor), f(b, 9.1), f(a, 9.1), PALE, H.WHITE); S.quad(f(a, 9.1), f(b, 9.1), f(b, y1), f(a, y1), HONEY, H.PLAIN);
    pic(S, [f(a, y1), f(b, y1), f(b, y1 + 0.75, 0.86), f(a, y1 + 0.75, 0.86)], 'lace', H.ART, [k / n, 0, (k + 1) / n, 1]); S.quad(f(a, y1 + 0.75, 0.86), f(b, y1 + 0.75, 0.86), p(u - 0.1, y1 + 1.35, 0), p(u - 0.1, y1 + 1.35, 0), HONEY, H.PLAIN); }
  const d: Face = (s, y, o) => p(u - 0.1 + r - 0.09 - o, y, s); bar(S, d, -0.72, 0.72, Y.floor, 11.2, -0.1, 0.02, PALE, H.WHITE); pics(S, d, -0.58, 0.58, Y.floor, 11.05, 0.03, 'door', H.ART, 1);
  { const [x, , z] = p(u + 0.75, 0, 0), T = { n: 10, cx: x, cz: z }; S.beam([x, 12.4, z], [x, 11.55, z], 0.015, IRON); lathe(S, [[0.01, 11.18], [0.13, 11.22], [0.2, 11.33], [0.2, 11.38]], 0xffe2ae, H.GLOW, { ...T, smooth: true }); }
  { const [x, , z] = p(u + 0.35, 0, i === 3 ? 0.92 : -0.92), T = { n: 8, cx: x, cz: z }; lathe(S, [[0.2, Y.floor], [0.2, 8.8], [0.11, 8.95], [0.09, 9.6], [0.17, 9.72], [0.17, 9.8], [0.05, 9.85], [0.07, 10.02], [0.12, 10.12], [0.05, 10.2]], IRON, H.BRONZE, T); eagle(S, x, 10.18, z, 0, 0.36, IRON, H.BRONZE); }
}

/** Marble balustrade across a bay, where its floor ends. */
function balusters(S: Shape, p: (u: number, y: number, v: number) => V) {
  const u = 11.62; for (const [y, h, d] of [[8.8, 0.2, 0.3], [9.62, 0.14, 0.34]]) { const c = p(u, y, 0), a = p(u, y, 1), t = Math.atan2(-(a[2] - c[2]), a[0] - c[0]); S.at(c[0], y, c[2], t); S.box(0, 0, 0, 3.6, h, d, PALE, H.WHITE); S.at(0, 0, 0); }
  for (let k = -7; k <= 7; k++) { const [x, , z] = p(u, 0, k * 0.235); if (abs(k) === 7) { S.at(x, 0, z, 0); S.box(0, 9.22, 0, 0.3, 0.66, 0.3, PALE, H.WHITE, 'tb'); S.at(0, 0, 0); } else lathe(S, [[0.055, 8.9], [0.05, 8.98], [0.085, 9.14], [0.05, 9.34], [0.045, 9.45], [0.07, 9.55]], PALE, H.WHITE, { n: 6, cx: x, cz: z, smooth: true }); }
}
/** Red velvet rope between two brass posts: this far and no further. */
function rope(S: Shape, p: (u: number, y: number, v: number) => V) {
  const u = 11.35; for (const v of [-1.22, 0, 1.22]) { const [x, , z] = p(u, 0, v), T = { n: 8, cx: x, cz: z }; lathe(S, [[0.15, Y.floor], [0.14, 8.74], [0.03, 8.8], [0.022, 9.6], [0.05, 9.64], [0.03, 9.7], [0.01, 9.73]], GOLD, H.GOLD, T); }
  for (const a of [-1.22, 0]) S.tube([0, 0.25, 0.5, 0.75, 1].map((k) => p(u, 9.56 - sin(k * PI) * 0.26, a + k * 1.22)), [0.022, 0.026, 0.028, 0.026, 0.022], 6, 0x7d1522, H.CLOTH, false);
}
/** Alabaster bowl in a pierced bronze crown, on long chains. */
function lantern(S: Shape, p: (u: number, y: number, v: number) => V, u: number, top: number) {
  const [x, , z] = p(u, 0, 0), T = { n: 12, cx: x, cz: z }; S.beam([x, top, z], [x, 13.75, z], 0.03, IRON, H.BRONZE); lathe(S, [[0.03, 13.62], [0.08, 13.7], [0.03, 13.78]], IRON, H.BRONZE, T);
  for (let k = 0; k < 4; k++) { const a = k * (PI / 2) + 0.4; S.beam([x + cos(a) * 0.03, 13.68, z + sin(a) * 0.03], [x + cos(a) * 0.25, 12.66, z + sin(a) * 0.25], 0.018, IRON, H.BRONZE); }
  lathe(S, [[0.265, 12.42], [0.275, 12.5], [0.265, 12.6], [0.285, 12.64]], IRON, H.BRONZE, T); for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; S.at(x + cos(a) * 0.277, 12.52, z + sin(a) * 0.277, -a); S.box(0, 0, 0, 0.01, 0.075, 0.09, 0xffcf7a, H.GLOW, 'k'); } S.at(0, 0, 0);
  lathe(S, [[0.03, 11.98], [0.13, 12.02], [0.21, 12.13], [0.25, 12.28], [0.262, 12.43]], 0xf7d59a, H.GLOW, { ...T, smooth: true }); lathe(S, [[0.005, 11.78], [0.03, 11.84], [0.02, 11.92], [0.06, 11.96], [0.05, 12.0]], IRON, H.BRONZE, T);
}

/** Niche with its gilt figure: pedestal, two dark columns, the name on the red band, a pediment. */
function shrine(S: Shape, t: number, who: Virtue) {
  const c = cos(t), n = sin(t), f: Face = (s, y, o) => [c * (F - o) - n * s, y, n * (F - o) + c * s], a = 0.585, foot = 9.64, sp = 11.5, y1 = 12.22, T = 14;
  for (const [y0, q, h, o, c, m] of [[Y.floor, 8.98, 1.27, 0.80, PALE, H.WHITE], [8.98, 9.5, 1.17, 0.60, GREY, H.CIPOLLINO], [9.5, 9.55, 1.21, 0.65, PALE, H.WHITE], [9.55, foot, 1.27, 0.72, PALE, H.WHITE]] as const) bar(S, f, -h, h, y0, q, -0.05, o, c, m, 1);
  // Lining a little in front of the wall, with the opening in it.
  const P = Array.from({ length: T + 1 }, (_, i) => { const e = PI * (1 - i / T); return [cos(e) * a, sp + sin(e) * a]; }), o = 0.07, w = 0.70;
  for (const d of [-1, 1]) plate(S, f, d > 0 ? a : -w, d > 0 ? w : -a, foot, y1, o, PALE, H.WHITE); for (let i = 0; i < T; i++) S.quad(f(P[i][0], P[i][1], o), f(P[i + 1][0], P[i + 1][1], o), f(P[i + 1][0], y1, o), f(P[i][0], y1, o), PALE, H.WHITE);
  for (const d of [-1, 1]) { S.quad(...(d > 0 ? [f(w, foot, o), f(w, foot, 0), f(w, y1, 0), f(w, y1, o)] : [f(-w, foot, 0), f(-w, foot, o), f(-w, y1, o), f(-w, y1, 0)]) as [V, V, V, V], PALE, H.WHITE); bar(S, f, d > 0 ? a - 0.02 : -w, d > 0 ? w : -a + 0.02, 11.42, 11.5, o, o + 0.05, PALE, H.WHITE); }
  for (let i = 0; i < T; i++) { const g = (k: number, r: number, q: number) => f((P[k][0] / a) * r, sp + ((P[k][1] - sp) / a) * r, q); S.quad(g(i, a, o + 0.05), g(i + 1, a, o + 0.05), g(i + 1, a + 0.1, o + 0.05), g(i, a + 0.1, o + 0.05), PALE, H.WHITE); S.quad(g(i, a + 0.1, o + 0.05), g(i + 1, a + 0.1, o + 0.05), g(i + 1, a + 0.13, o), g(i, a + 0.13, o), PALE, H.WHITE); S.quad(g(i, a, -0.03), g(i + 1, a, -0.03), g(i + 1, a, o + 0.05), g(i, a, o + 0.05), PALE, H.WHITE); }
  for (const d of [-1, 1]) { const q = [f(d * a, foot, -0.03), f(d * a, foot, o + 0.05), f(d * a, sp, o + 0.05), f(d * a, sp, -0.03)] as [V, V, V, V]; if (d > 0) S.quad(...q, PALE, H.WHITE); else S.quad(q[1], q[0], q[3], q[2], PALE, H.WHITE); }
  niche(S, f, a, foot, sp, 0, 0xeae0c8, H.PLAIN, 0xeae0c8, H.PLAIN);
  { const rim = Array.from({ length: 13 }, (_, k) => f(-cos((k / 12) * PI) * a, foot, -sin((k / 12) * PI) * a * 0.86)); for (let i = 1; i < rim.length; i++) face3(S, f(0, foot, 0.02), rim[i], rim[i - 1], PALE, H.WHITE); }
  // Garland over the arch.
  for (const d of [-1, 1]) for (let i = 0; i < 4; i++) S.ball(...(f(d * (0.08 + i * 0.13), 12.15 - i * i * 0.004, o + 0.05) as [number, number, number]), 0.085 - i * 0.008, 0.045, 0.05, 6, PALE, H.WHITE);
  const dark = who === 'charity' || who === 'justice', shaft = dark ? H.BLACK : H.ROSSO, col = who === 'brothers' ? 0x4c2422 : ROSE;
  for (const d of [-1, 1]) { const [x, , z] = f(d * 0.875, 0, 0.33), T = { n: 14, cx: x, cz: z }; post(S, x, z, foot, 12.04, 0.178, col, shaft, t, { base: 0.17, cap: 0, plinth: 0.06, n: 14 }); lathe(S, [[0.155, 12.0], [0.17, 12.03], [0.155, 12.05], [0.165, 12.1], [0.2, 12.14]], GOLD, H.GOLD, T); ionic(S, f, d * 0.875, 0.33); disc(S, f, d * 0.98, 12.36, 0.56, 0.115); }
  bar(S, f, -1.13, 1.13, y1, 12.5, 0, 0.545, RED, H.ROSSO, 1); pics(S, f, -0.86, 0.86, 12.235, 12.485, 0.553, who, H.ART, 1, [0.02, 0, 0.98, 1]);
  bar(S, f, -1.16, 1.16, 12.5, 12.6, 0, 0.60, PALE, H.WHITE, 1); pics(S, f, -1.16, 1.16, 12.505, 12.6, 0.607, 'egg', H.ART, 2, [0, 0, 1, 1]); bar(S, f, -1.21, 1.21, 12.6, 12.71, 0, 0.70, PALE, H.WHITE, 1); bar(S, f, -1.27, 1.27, 12.71, 12.82, 0, 0.78, PALE, H.WHITE, 1);
  // Pediment: a recessed field between two raking cornices.
  const ap = 13.27; S.quad(f(-1.1, 12.82, 0.55), f(1.1, 12.82, 0.55), f(0, ap - 0.1, 0.55), f(0, ap - 0.1, 0.55), PALE, H.WHITE);
  for (const d of [-1, 1]) { const q = (s: number, y: number, e: number) => f(d * s, y, e), Q = (a: V, b: V, c: V, e: V) => (d > 0 ? S.quad(a, b, c, e, PALE, H.WHITE) : S.quad(e, c, b, a, PALE, H.WHITE)); Q(q(0, ap - 0.17, 0.78), q(1.27, 12.82, 0.78), q(1.27, 12.84, 0.78), q(0, ap, 0.78)); Q(q(0, ap - 0.17, 0.55), q(1.27, 12.82, 0.55), q(1.27, 12.82, 0.78), q(0, ap - 0.17, 0.78)); Q(q(0, ap, 0.78), q(1.27, 12.84, 0.78), q(1.27, 12.84, 0), q(0, ap, 0)); }
  virtue(S, who, ...(f(0, foot, 0.0) as [number, number, number]), t + PI, GOLD, H.GOLD);
  // Grilles and chairs on both sides, and a small sign.
  for (const d of [-1, 1]) { pics(S, f, d > 0 ? 1.42 : -2.2, d > 0 ? 2.2 : -1.42, 9.02, 9.44, 0.05, 'grille', H.ART, 1, [0, 0, 0.62, 1]); chair(S, f, d * 1.84); }
  { const [x, , z] = f(1.36, 0, 0.95); lathe(S, [[0.13, Y.floor], [0.12, 8.73], [0.012, 8.75], [0.01, 9.72]], IRON, H.BRONZE, { n: 8, cx: x, cz: z }); pic(S, [f(1.22, 9.72, 0.98), f(1.5, 9.72, 0.98), f(1.5, 9.86, 0.86), f(1.22, 9.86, 0.86)], 'label'); }
}
/** Ionic capital in gold and white: two scrolls to the front, two to the back. */
function ionic(S: Shape, f: Face, s: number, o: number) {
  bar(S, f, s - 0.19, s + 0.19, 12.185, 12.22, o - 0.18, o + 0.19, CREAM, H.WHITE); bar(S, f, s - 0.16, s + 0.16, 12.12, 12.185, o - 0.14, o + 0.175, GOLD, H.GOLD);
  for (const d of [-1, 1]) for (const [r, e, h, m] of [[0.085, 0.18, CREAM, H.WHITE], [0.06, 0.192, OLD, H.GOLD], [0.042, 0.2, CREAM, H.WHITE], [0.024, 0.21, GOLD, H.GOLD]] as const) disc(S, f, s + d * 0.165, 12.105, o + e, r, h, m, r > 0.08 ? 0.34 : 0);
}
/** Round disc on a face, `th` thick. */
function disc(S: Shape, f: Face, s: number, y: number, o: number, r: number, h = CREAM, m: number = H.WHITE, th = 0.03) {
  const n = r < 0.05 ? 8 : 12, q = (k: number, e: number) => f(s + cos((k / n) * TAU) * r, y + sin((k / n) * TAU) * r, e), c = f(s, y, o); for (let k = 0; k < n; k++) { face3(S, c, q(k, o), q(k + 1, o), h, m); if (th) S.quad(q(k, o - th), q(k + 1, o - th), q(k + 1, o), q(k, o), h, m); }
}
/** Square stick with closed ends. */
function stick(S: Shape, a: V, b: V, w: number, h: number, m: number) {
  S.beam(a, b, w, h, m); const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), u = d.map((e) => e / l), k = Math.hypot(u[0], u[2]), s = k < 0.05 ? [1, 0, 0] : [-u[2] / k, 0, u[0] / k], t = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]], c = (p: V, i: number, j: number) => p.map((e, n) => e + ((s[n] * i + t[n] * j) * w) / 2);
  S.quad(c(a, -1, -1), c(a, 1, -1), c(a, 1, 1), c(a, -1, 1), h, m); S.quad(c(b, -1, 1), c(b, 1, 1), c(b, 1, -1), c(b, -1, -1), h, m);
}
/** Wooden armchair with a leather seat, its back to the wall. */
function chair(S: Shape, f: Face, s: number) {
  const q = (a: number, y: number, o: number) => f(s + a, Y.floor + y, 0.34 + o); for (const [a, o, h] of [[-0.24, 0.02, 0.86], [0.24, 0.02, 0.86], [-0.25, 0.46, 0.64], [0.25, 0.46, 0.64]]) stick(S, q(a, 0, o), q(a, h, o), 0.045, WOOD, H.PLAIN);
  bar(S, (a, y, o) => q(a, y, o), -0.25, 0.25, 0.42, 0.48, 0.02, 0.48, LEATHER, H.CLOTH); for (const a of [-0.25, 0.25]) stick(S, q(a, 0.64, 0.02), q(a, 0.64, 0.5), 0.05, WOOD, H.PLAIN); bar(S, (a, y, o) => q(a, y, o), -0.24, 0.24, 0.56, 0.90, 0.0, 0.05, LEATHER, H.CLOTH); stick(S, q(-0.27, 0.91, 0.02), q(0.27, 0.91, 0.02), 0.06, WOOD, H.PLAIN); stick(S, q(-0.24, 0.16, 0.24), q(0.24, 0.16, 0.24), 0.03, WOOD, H.PLAIN);
}

/** Garlands all round, the ledge over them. */
function belt(S: Shape) {
  const o = { n: 72, flip: true }; for (let i = 0; i < 72; i++) { const f = innerFace(F, (i + 0.5) * (TAU / 72)), h = (PI * F) / 72; pics(S, f, -h, h, 15.31, 15.95, 0.02, 'swag', H.ART, 1); }
  lathe(S, [[F, 15.95], [F - 0.05, 15.96], [F - 0.09, 16.04], [F - 0.17, 16.1], [F - 0.17, 16.17], [F - 0.02, 16.2]], PALE, H.WHITE, o); lathe(S, [[F, 16.2], [F, 16.56]], PALE, H.WALL, o); lathe(S, [[F, 16.56], [F + 0.06, IN.ledge], [IN.up + 0.02, IN.ledge]], PALE, H.WHITE, o);
}

/** Marbles of the upper columns, one after the other from the one right of the door. */
const RANK = 'RVBRBPBOGBSRRSOBGPBBOGRR';
/** One twenty-fourth of the upper wall: a column, and beside it a window or a painting. */
function upper(S: Shape, i: number) {
  const tc = (i * 15 + 7.5) * DEG, x = cos(tc) * IN.cols, z = sin(tc) * IN.cols, k = RANK[i], y0 = IN.ledge, [h, m] = ({ R: [0x4a2220, H.ROSSO], O: [ROSE, H.ROSSO], P: [0x3a201f, H.ROSSO], B: [0, H.BLACK], V: [0, H.VERDE], S: [0, H.VERDE], G: [0, H.VERDE] } as Record<string, [number, number]>)[k];
  post(S, x, z, y0, 22.74, 0.36, h, m, tc, { base: 0.27, cap: 0, plinth: 0, n: 14 }); corinth(S, x, z, 22.72, IN.beam, 0.31, tc);
  const t = i * 15 * DEG, U = IN.up, f = innerFace(U, t), e = 7.5 * DEG * U, w = 1.02, hi = 21.05;
  // Strips of marble behind the columns, plain lintel, a carved band and beads.
  for (const d of [-1, 1]) { plate(S, f, d > 0 ? w : -e, d > 0 ? e : -w, y0, 21.5, 0, PALE, H.WHITE); bar(S, f, d > 0 ? w + 0.03 : -w - 0.14, d > 0 ? w + 0.14 : -w - 0.03, y0, 21.5, 0, 0.07, PALE, H.WHITE); }
  plate(S, f, -w, w, hi, 21.5, 0, PALE, H.WHITE); pics(S, f, -e, e, 21.5, 21.8, 0.03, 'vine', H.ART, 2); for (const [a, b, d] of [[21.8, 21.88, 0.08], [21.88, 21.96, 0.13]]) bar(S, f, -e, e, a, b, 0, d, PALE, H.WHITE, 2);
  pics(S, f, -e, e, 21.96, 23.26, 0.01, 'medal', H.ART, 2);
  if (i % 2) { // painting, in a flat frame
    const n = `m${(i - 1) / 2}` as Cell; pics(S, f, -w, w, y0, hi, -0.05, n, H.ART, 2); for (const d of [-1, 1]) S.quad(...((d > 0 ? [f(w, y0, -0.06), f(w, y0, 0), f(w, hi, 0), f(w, hi, -0.06)] : [f(-w, y0, 0), f(-w, y0, -0.06), f(-w, hi, -0.06), f(-w, hi, 0)]) as [V, V, V, V]), OLD, H.GOLD); S.quad(f(-w, hi, 0), f(-w, hi, -0.08), f(w, hi, -0.08), f(w, hi, 0), OLD, H.GOLD); S.quad(f(-w, y0, -0.08), f(-w, y0, 0), f(w, y0, 0), f(w, y0, -0.08), OLD, H.GOLD);
  } else { // window in a deep splayed opening
    const g = innerFace(R.hall, t), a = 0.80, b0 = 17.05, b1 = 21.22, q = [f(-w, y0, 0), f(w, y0, 0), f(w, hi, 0), f(-w, hi, 0)], r = [g(-a, b0, 0), g(a, b0, 0), g(a, b1 - 0.05, 0), g(-a, b1 - 0.05, 0)];
    S.quad(q[0], q[1], r[1], r[0], PALE, H.WHITE); S.quad(q[3], r[3], r[2], q[2], PALE, H.WHITE); S.quad(q[1], q[2], r[2], r[1], PALE, H.WHITE); S.quad(q[0], r[0], r[3], q[3], PALE, H.WHITE); pic(S, r, 'window', H.GLASS);
  }
}
/** Gilt capital with two rows of curling leaves and scrolls under the corners. */
function corinth(S: Shape, x: number, z: number, y0: number, y1: number, r: number, t: number) {
  const T = { n: 12, cx: x, cz: z }, h = y1 - y0, m = H.GOLD; lathe(S, [[r * 1.02, y0 - 0.05], [r * 1.14, y0 - 0.02], [r * 1.02, y0 + 0.02], [r * 1.02, y0 + h * 0.3], [r * 1.15, y0 + h * 0.6], [r * 1.4, y0 + h * 0.85]], 0x37280f, m, { ...T, smooth: true });
  const leaf = (a: number, r0: number, b: number, l: number, w: number, c: number) => { const u = [cos(a), sin(a)], v = [-sin(a), cos(a)], P = (d: number, y: number, s: number): V => [x + u[0] * d + v[0] * s, y, z + u[1] * d + v[1] * s], K: [number, number, number][] = [[r0, 0, 0.8], [r0 * 1.14, 0.62, 1], [r0 * 1.56, 0.98, 0.55], [r0 * 1.62, 0.78, 0.15]]; for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const [d0, q0, w0] = K[i], [d1, q1, w1] = K[i + 1], a0 = P(d0 + 0.025, b + q0 * l, 0), a1 = P(d1 + 0.025, b + q1 * l, 0), b0 = P(d0, b + q0 * l, s * w * w0), b1 = P(d1, b + q1 * l, s * w * w1); if (s > 0) S.quad(b0, a0, a1, b1, c, m); else S.quad(a0, b0, b1, a1, c, m); } };
  for (let i = 0; i < 8; i++) { const a = t + (i / 8) * TAU; leaf(a + PI / 8, r * 1.02, y0 + h * 0.02, h * 0.40, 0.095, 0x9c7a3a); leaf(a, r * 1.06, y0 + h * 0.10, h * 0.58, 0.10, 0x80622c); }
  for (let i = 0; i < 4; i++) { const a = t + PI / 4 + (i * PI) / 2, P = (d: number, y: number): V => [x + cos(a) * d, y, z + sin(a) * d]; S.tube([P(r * 1.2, y0 + h * 0.52), P(r * 1.45, y0 + h * 0.76), P(r * 1.78, y0 + h * 0.86)], [0.03, 0.04, 0.035], 5, 0xae8a44, m, false); S.ball(...(P(r * 1.80, y0 + h * 0.76) as [number, number, number]), 0.062, 0.062, 0.062, 5, 0xae8a44, m); }
  // The slab on top curves inwards between its corners.
  const C: [number, number][] = []; for (let i = 0; i < 4; i++) for (const [d, k] of [[-0.09, 1.66], [0.09, 1.66], [0.42, 1.34], [PI / 4, 1.24], [PI / 2 - 0.42, 1.34]]) C.push([t + PI / 4 + (i * PI) / 2 + d, r * k]); const q = (i: number, y: number, k = 1): V => { const [a, d] = C[i % C.length]; return [x + cos(a) * d * k, y, z + sin(a) * d * k]; }, a0 = y0 + h * 0.875;
  for (let i = 0; i < C.length; i++) { S.quad(q(i + 1, a0, 0.95), q(i, a0, 0.95), q(i, y1), q(i + 1, y1), 0xc29d54, m); S.quad(q(i, a0, 0.95), q(i + 1, a0, 0.95), [x, a0, z], [x, a0, z], 0x6b4d1d, m); }
}

/** The ring the columns carry: warm coves behind it, the four words on its face, teeth, beads and brackets up to the foot of the dome. */
function* ringed(S: Shape) {
  const o = { n: 72, flip: true }; for (const [p, h] of [[[[IN.up, 23.26], [10.9, 23.28], [10.88, 23.4]], CREAM], [[[10.88, 23.4], [10.72, 23.5], [10.62, 23.62]], PEACH], [[[10.62, 23.62], [10.58, 23.64], [10.58, 23.78]], CREAM], [[[10.58, 23.78], [10.42, 23.88], [10.3, 24.02], [10.24, 24.2]], PEACH], [[[10.24, 24.2], [10.0, 24.22]], CREAM]] as [[number, number][], number][]) lathe(S, p, h, H.PLAIN, o);
  const n = 96; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU, q = (t: number, r: number, y: number): V => [cos(t) * r, y, sin(t) * r], u0 = i % 2 ? 0.5 : 0, u1 = u0 + 0.5, k = 288;
    // Underside, first moulding, words.
    pic(S, [q(a, 10.02, IN.beam), q(b, 10.02, IN.beam), q(b, IN.ring, IN.beam), q(a, IN.ring, IN.beam)], 'vine', H.ART, [u0, 0, u1, 1]); pic(S, [q(a, IN.ring, IN.beam), q(b, IN.ring, IN.beam), q(b, IN.ring + 0.03, 23.8), q(a, IN.ring + 0.03, 23.8)], 'egg', H.ART, [u0, 0, u1, 1]);
    const w = (i % 32) / 32; pic(S, [q(a, IN.ring + 0.03, 23.8), q(b, IN.ring + 0.03, 23.8), q(b, IN.ring + 0.03, 24.27), q(a, IN.ring + 0.03, 24.27)], 'words', H.ART, [w, 0, w + 1 / 32, 1]);
    const P: [number, number, number][] = [[9.68, 24.27, 0], [9.6, 24.46, 26], [9.52, 24.6, 46], [9.17, 24.72, 104], [9.16, 24.92, 138], [9.4, 25.36, 200], [9.42, 25.46, 214], [9.71, 25.92, 288]];
    for (let j = 0; j + 1 < P.length; j++) { const [r0, y0, v0] = P[j], [r1, y1, v1] = P[j + 1]; pic(S, [q(a, r0, y0), q(b, r0, y0), q(b, r1, y1), q(a, r1, y1)], 'cornice', H.ART, [u0, v0 / k, u1, v1 / k]); } if (i % 24 === 23) yield; }
}

/** Coffered dome: five rings of twenty-four octagons, diamonds between them, and the glass in the middle. */
function* dome(S: Shape) {
  const D = IN.dome, C = 15 * DEG;
  for (let r = 0; r < 5; r++) for (let i = 0; i < 24; i++) {
    if (i % 8 === 0) yield;
    const t0 = (i * 15 - 7.5) * DEG, e0 = ROWS[r] * DEG, de = (ROWS[r + 1] - ROWS[r]) * DEG, k = cos(e0 + de / 2);
    /** A point of the cell (0 to 1 both ways), so deep behind the ribs. */
    const at = (u: number, v: number, d = 0): V => { const t = t0 + u * C, e = e0 + v * de, q = D + d * k; return [cos(t) * cos(e) * q, IN.dy + sin(e) * q, sin(t) * cos(e) * q]; };
    const oct = (a: number) => { const b = a * 0.4142; return [[b, -a], [a, -b], [a, b], [b, a], [-b, a], [-a, b], [-a, -b], [-b, -a]].map(([x, y]) => [0.5 + x, 0.5 + y]); };
    const band = (a: number[][], b: number[][], da: number, db: number) => { for (let j = 0; j < 8; j++) { const q = [a[j], a[(j + 1) % 8], b[(j + 1) % 8], b[j]], z = [da, da, db, db]; spot(S, q.map(([u, v], m) => at(u, v, z[m])), q, 'coffer', H.DOME); } };
    const E = oct(0.5), a = oct(0.408); band(E, a, 0, 0); for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const q = [[x, y], [x ? 1 : 0, y ? 0.7071 : 0.2929], [x ? 0.7071 : 0.2929, y ? 1 : 0]]; const s = (x === y) ? [q[0], q[2], q[1]] : [q[0], q[1], q[2]]; spot(S, [...s, s[2]].map(([u, v]) => at(u, v)), [...s, s[2]], 'coffer', H.DOME); }
    band(a, oct(0.326), 0, 0.17); band(oct(0.326), oct(0.243), 0.17, 0.17); band(oct(0.243), oct(0.225), 0.17, 0.34); { const b = oct(0.225); for (const q of [[0, 1, 2, 3], [0, 3, 4, 7], [4, 5, 6, 7]]) spot(S, q.map((j) => at(b[j][0], b[j][1], 0.34)), q.map((j) => b[j]), 'coffer', H.DOME); }
    // The rose hangs free in front of the ground.
    for (let j = 0; j < 8; j++) { const g = (e: number, q: number, d: number) => at(0.5 + cos(e) * q, 0.5 + sin(e) * q, d), e = (j * PI) / 4 + PI / 8, w = PI / 8; S.quad(g(e, 0.02, 0.10), g(e + w, 0.085, 0.24), g(e, 0.135, 0.20), g(e - w, 0.085, 0.24), j % 2 ? 0x7d6230 : 0x664f25, H.GOLD); }
  }
  // Dark green moulding with gilt edges, the pale ring, the gilt hoop, the sunburst, its boss.
  const o = { n: 48, flip: true }, e = ROWS[5] * DEG, r0 = cos(e) * D, y0 = IN.dy + sin(e) * D;
  lathe(S, [[r0, y0], [r0 - 0.05, y0 - 0.02]], GOLD, H.GOLD, o); lathe(S, [[r0 - 0.05, y0 - 0.02], [r0 - 0.24, y0 - 0.02]], 0x1f4340, H.PLAIN, o); lathe(S, [[r0 - 0.24, y0 - 0.02], [r0 - 0.30, y0 + 0.02], [r0 - 0.30, y0 + 0.12]], GOLD, H.GOLD, o);
  lathe(S, [[r0 - 0.30, y0 + 0.12], [4.1, 36.1], [3.5, 36.72]], 0xffffff, H.PALE, { ...o, smooth: true }); lathe(S, [[3.5, 36.72], [3.48, 36.6], [3.4, 36.56], [3.3, 36.6], [3.26, 36.74]], OLD, H.GOLD, o);
  const N = 32, q = (a: number, r: number, y: number): V => [cos(a) * r, y, sin(a) * r]; for (let i = 0; i < N; i++) for (const [ra, ya, rb, yb] of [[3.27, 36.74, 1.9, 37.15], [1.9, 37.15, 0.4, 37.3]]) { const a = (i / N) * TAU, b = ((i + 1) / N) * TAU, uv = (t: number, r: number) => [0.5 + (cos(t) * r) / 6.6, 0.5 + (sin(t) * r) / 6.6]; spot(S, [q(a, ra, ya), q(b, ra, ya), q(b, rb, yb), q(a, rb, yb)], [uv(a, ra), uv(b, ra), uv(b, rb), uv(a, rb)], 'sun', H.SUN); }
  lathe(S, [[0.02, 36.72], [0.42, 36.78], [0.66, 36.95], [0.72, 37.15], [0.68, 37.3]], 0x8a6428, H.GOLD, { n: 20, smooth: true });
}

/** Light for people in the hall: a box to the walls below, and narrower ones above that stay inside the masonry,
 *  because whatever is in a box gets its light, the outside of the dome too. */
export function hallRooms(): Room[] {
  const base = { x: HALL.x, z: HALL.z, a: HALL.a, color: 0xffe4c4, level: 0.62, keep: 0 };
  return [{ ...base, hx: R.hall, hz: R.hall, y0: 8.4, y1: 16.6 }, { ...base, hx: 9.4, hz: 9.4, y0: 16.6, y1: 32 }, { ...base, hx: 6.2, hz: 6.2, y0: 32, y1: 36.2 }];
}
