import * as THREE from 'three';
import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { groundMaterial } from '../../render/materials';
import { C, CURB_H } from '../../world/classes';
import type { Shape } from '../../world/build/shape';
import { SERIF, write, type Kit, type Place } from './kit';
import type { XZ } from './roofs';

/** Tools for bridges. The map knows them as a slab with a railing on thin posts; what makes each of them itself is drawn around that
 *  slab, which stays the floor for walkers, riders and traffic. */
const G = M.GLOSS, CUT = M.CONCRETE;

/** A street over the water: its middle line from `a` to `b`, the height of the roadway at metres from `a`, how far the roadway reaches
 *  to the left (negative) and right of the line, and where the railings stand. In its frame x runs from `a` to `b`, z to the right,
 *  and y is the height above the lake. */
export interface Way { a: XZ; b: XZ; y: XZ[]; road: XZ; edge: XZ }
export const long = (w: Way) => Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]);
export const turn = (w: Way) => Math.atan2(w.a[1] - w.b[1], w.b[0] - w.a[0]);
/** Height of the roadway at a distance from `a`. */
export function top(w: Way, s: number) { const y = w.y; let i = 0; while (i < y.length - 2 && y[i + 1][0] < s) i++; const [a, b] = [y[i], y[i + 1]], f = Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * f; }
/** World position of a point beside the line. */
export const spot = (w: Way, s: number, o: number): XZ => { const l = long(w), ux = (w.b[0] - w.a[0]) / l, uz = (w.b[1] - w.a[1]) / l; return [w.a[0] + ux * s - uz * o, w.a[1] + uz * s + ux * o]; };
export const over = (k: Kit, w: Way) => k.at(w.a[0], w.a[1], turn(w), 0);
/** The same frame for what shows from far away. */
export const aim = (S: Shape, w: Way) => S.at(w.a[0], 0, w.a[1], turn(w));

/** Take over the look of a crossing: its slab follows the profile, and its posts, lamps and railings are left to the module. */
export function claim(g: Game, w: Way, o: { from?: number; to?: number; side?: number; level?: boolean } = {}) {
  const { from = -5, to = long(w) + 5, side = 1.6, level = true } = o, [l, r] = [w.edge[0] - side, w.edge[1] + side], ring = [spot(w, from, l), spot(w, to, l), spot(w, to, r), spot(w, from, r)];
  g.world.clearing(ring, { trees: false, cars: false, rails: true });
  if (level) g.world.level(ring, [w.a[0], w.a[1], w.b[0], w.b[1]], w.y);
}

// ------------------------------------------------------------- steel ----
/** Bar between two points of an upright plane, `wz` wide across the plane and `wn` deep in it. */
export function strut(D: Shape, a: number[], b: number[], wz: number, wn: number, color: number, code: number = G, ends = false) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = ((-dy / l) * wn) / 2, ny = ((dx / l) * wn) / 2, h = wz / 2, P = (p: number[], s: number, t: number) => [p[0] + nx * s, p[1] + ny * s, p[2] + h * t];
  D.quad(P(a, 1, 1), P(b, 1, 1), P(b, 1, -1), P(a, 1, -1), color, code); D.quad(P(a, -1, -1), P(b, -1, -1), P(b, -1, 1), P(a, -1, 1), color, code);
  D.quad(P(a, -1, 1), P(b, -1, 1), P(b, 1, 1), P(a, 1, 1), color, code); D.quad(P(b, -1, -1), P(a, -1, -1), P(a, 1, -1), P(b, 1, -1), color, code);
  if (ends) { D.quad(P(b, -1, 1), P(b, -1, -1), P(b, 1, -1), P(b, 1, 1), color, code); D.quad(P(a, -1, -1), P(a, -1, 1), P(a, 1, 1), P(a, 1, -1), color, code); }
}
/** Box girder along points [x, y] of the plane at z: arches, upper chords, curved racks. */
export function girder(D: Shape, pts: XZ[], z: number, wz: number, wn: number | ((i: number) => number), color: number, code: number = G) {
  const n = pts.length, d = typeof wn === 'number' ? () => wn : wn;
  const N = pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  const P = (i: number, s: number, t: number) => [pts[i][0] + (N[i][0] * d(i) * s) / 2, pts[i][1] + (N[i][1] * d(i) * s) / 2, z + (wz * t) / 2];
  for (let i = 0; i + 1 < n; i++) {
    D.quad(P(i, 1, 1), P(i + 1, 1, 1), P(i + 1, 1, -1), P(i, 1, -1), color, code); D.quad(P(i, -1, -1), P(i + 1, -1, -1), P(i + 1, -1, 1), P(i, -1, 1), color, code);
    D.quad(P(i, -1, 1), P(i + 1, -1, 1), P(i + 1, 1, 1), P(i, 1, 1), color, code); D.quad(P(i + 1, -1, -1), P(i, -1, -1), P(i, 1, -1), P(i + 1, 1, -1), color, code);
  }
}
/** Two plates held together by a zigzag of flat bars, as posts were built around 1900. It lies in the plane at z and is `w` wide across it. */
export function laced(D: Shape, a: number[], b: number[], w: number, d: number, color: number, inner = color) {
  for (const s of [1, -1]) strut(D, [a[0], a[1], a[2] + s * (w / 2 - 0.03)], [b[0], b[1], b[2] + s * (w / 2 - 0.03)], 0.07, d, color);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(l / (w * 1.15))), at = (f: number, s: number, o: number) => [a[0] + ((b[0] - a[0]) * (f * l + o)) / l, a[1] + ((b[1] - a[1]) * (f * l + o)) / l, a[2] + s * (w / 2 - 0.05)];
  for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; D.quad(at(i / n, -s, 0), at(i / n, -s, 0.09), at((i + 1) / n, s, 0), at((i + 1) / n, s, -0.09), inner, G, true); }
}
/** Sharp-cornered plate in the plane at z, seen from both sides. Corners [x, y] in order. */
export function plate(D: Shape, c: XZ[], z: number, t: number, color: number) {
  let area = 0; c.forEach((p, i) => { const q = c[(i + 1) % c.length]; area += p[0] * q[1] - q[0] * p[1]; });
  const R = area > 0 ? c : [...c].reverse(), v = (p: XZ, s: number) => [p[0], p[1], z + (s * t) / 2];
  for (let i = 1; i + 1 < R.length; i++) { D.quad(v(R[0], 1), v(R[i], 1), v(R[i + 1], 1), v(R[i + 1], 1), color, G); D.quad(v(R[0], -1), v(R[i + 1], -1), v(R[i], -1), v(R[i], -1), color, G); }
}

/** One leaf of a bridge of the first Chicago type. Behind the crest the upper edge is a quarter circle with rungs, on which wheels ran
 *  that pulled the leaf up; towards the river it swoops down to the tip. Metres along the bridge: `tip` in mid-river, `crest`, `tail`. */
export interface Leaf { tip: number; crest: number; tail: number; high: number; low: number; y: (s: number) => number; paint: number; light: number; dark: number; n?: number }
export function rackLeaf(D: Shape, f: Leaf, z: number, under = true) {
  const { tip, crest, tail, high, low, y, paint: c, light, dark, n = 5 } = f, h = Math.sign(crest - tip), L = Math.abs(crest - tip), B = Math.abs(tail - crest), base = y(crest);
  const up = (s: number) => { const u = Math.abs(s - tip) / L; return y(s) + (u <= 1 ? low + (high - low) * u ** 2.1 : high); };
  // Upper chord, then the rack.
  const chord: XZ[] = Array.from({ length: 13 }, (_, i) => { const s = tip + h * (L * i) / 12; return [s, up(s)]; }); if (h < 0) chord.reverse(); girder(D, chord, z, 0.56, 0.5, c);
  const R: XZ[] = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * (Math.PI / 2); return [crest + h * B * Math.sin(a), base + 0.3 + (high - 0.3) * Math.cos(a)]; }); if (h < 0) R.reverse();
  girder(D, R, z, 0.66, 0.62, c);
  for (let i = 0; i + 1 < R.length; i++) for (let j = 0; j < 4; j++) {
    const f0 = (j + 0.25) / 4, f1 = (j + 0.72) / 4, [a, b] = [R[i], R[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), N = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], P = (q: number, o: number, e: number) => [a[0] + (b[0] - a[0]) * q + N[0] * o, a[1] + (b[1] - a[1]) * q + N[1] * o, z + e];
    D.quad(P(f0, 0.33, 0.2), P(f1, 0.33, 0.2), P(f1, 0.33, -0.2), P(f0, 0.33, -0.2), dark); // the gaps between the rungs
  }
  for (const e of [0.3, -0.3]) girder(D, R.map(([x, v], i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(12, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x - ((b[1] - a[1]) / l) * 0.36, v + ((b[0] - a[0]) / l) * 0.36]; }), z + e, 0.12, 0.14, light);
  // What stands under the rack: a leaning pair near its foot, a tall pair under the crest.
  const q = (b: number) => [crest + h * B * b, base + 0.3 + (high - 0.3) * Math.sqrt(Math.max(0, 1 - b * b)) - 0.3, z], foot = (b: number) => [crest + h * B * b, y(crest + h * B * b) + 0.1, z];
  laced(D, foot(0.62), q(0.7), 0.5, 0.26, c, light); strut(D, foot(0.45), q(0.68), 0.44, 0.34, c); laced(D, foot(0.22), q(0.06), 0.5, 0.3, c, light); laced(D, foot(-0.02), q(0.02), 0.5, 0.3, c, light);
  strut(D, [crest + h * B * 0.24, base + high * 0.42, z], [crest - h * 0.1, base + high * 0.42, z], 0.3, 0.16, c);
  // Posts and slanting bars of the river arm. The first post carries the portal and is the heaviest.
  const X = (i: number) => crest - h * (2.4 + ((L - 2.7) * i) / n), V = (s: number) => [s, up(s) - 0.2, z], W = (s: number) => [s, y(s) + 0.1, z];
  strut(D, V(X(0)), W(X(0)), 0.6, 0.62, c); plate(D, [[X(0) - 0.9, up(X(0) - 0.9)], [X(0) + 0.9, up(X(0) + 0.9)], [X(0) + 0.28, up(X(0)) - 1.7], [X(0) - 0.28, up(X(0)) - 1.7]], z, 0.5, c); strut(D, [crest, base + high - 0.4, z], W(X(0)), 0.36, 0.26, c);
  for (let i = 1; i <= n; i++) { const s = X(i); laced(D, V(s), W(s), 0.46, 0.24, c, light); strut(D, V(X(i - 1)), W(s), 0.34, 0.24, c); }
  // Edge of the roadway, and the lower chord in the water's shade, deepest at the bank.
  const e0 = Math.min(tip, tail), e1 = Math.max(tip, tail), m = 6; for (let i = 0; i < m; i++) { const a = e0 + ((e1 - e0) * i) / m, b = e0 + ((e1 - e0) * (i + 1)) / m; strut(D, [a, y(a) + 0.15, z], [b, y(b) + 0.15, z], 0.62, 0.7, c); }
  if (!under) return;
  const dn = (s: number) => { const u = Math.min(1, Math.abs(s - tip) / L); return y(s) - 1.5 - 2.3 * u ** 1.7; }, Y: XZ[] = Array.from({ length: 9 }, (_, i) => { const s = tip + (h * L * i) / 8; return [s, dn(s)]; }); if (h < 0) Y.reverse(); girder(D, Y, z, 0.5, 0.42, c);
  for (let i = 0; i <= n; i++) { const s = X(i); strut(D, [s, dn(s), z], [s, y(s) - 0.4, z], 0.34, 0.24, c); if (i) strut(D, [X(i - 1), dn(X(i - 1)), z], [s, y(s) - 0.9, z], 0.28, 0.2, c); }
}
/** Bracing between two trusses over the roadway, with a name plate in the middle: two laced beams, crossed bars, brackets at the posts. */
export function portal(p: Place, s: number, z0: number, z1: number, y0: number, y1: number, c: number, light: number, name?: (q: CanvasRenderingContext2D, w: number, h: number) => void) {
  const D = p.draw, m = (z0 + z1) / 2, w = z1 - z0; for (const y of [y0, y1]) for (const e of [0.17, -0.17]) D.box(s, y + e, m, 0.4, 0.09, w, c, G);
  const n = Math.round(w / 0.55); for (const y of [y0, y1]) for (let i = 0; i < n; i++) { const a = z0 + (w * i) / n, b = z0 + (w * (i + 1)) / n, t = i % 2 ? 0.15 : -0.15; D.beam([s, y - t, a], [s, y + t, b], 0.05, light, G); }
  const k = Math.max(2, Math.round(w / 2.6)); for (let i = 0; i < k; i++) { const a = z0 + (w * i) / k, b = z0 + (w * (i + 1)) / k; D.beam([s, y0 + 0.2, a], [s, y1 - 0.2, b], 0.13, c, G); D.beam([s, y1 - 0.2, a], [s, y0 + 0.2, b], 0.13, c, G); }
  for (const [z, t] of [[z0, 1], [z1, -1]]) for (let i = 0; i < 5; i++) { const a = (i / 5) * (Math.PI / 2), b = ((i + 1) / 5) * (Math.PI / 2), P = (q: number) => [s, y0 - 0.1 - 1.7 * (1 - Math.cos(q)), z + t * (0.2 + 1.7 * (1 - Math.sin(q)))]; D.beam(P(a), P(b), 0.2, c, G); D.quad(P(a), P(b), [s, y0 - 0.1, z + t * 0.2], [s, y0 - 0.1, z + t * 0.2], c, G, true); }
  if (name) for (const a of [0, Math.PI]) p.board(1.9, y1 - y0 - 0.45, name, s + (a ? -0.09 : 0.09), (y0 + y1) / 2, m, { a, px: 110, key: `portal${p.x}`, cut: true });
}

/** Low truss beside the roadway whose upper edge flows down towards mid-river, as the city built them from the 1910s to the 1930s.
 *  `at` are its panel points from the bank to the tip with the height over the road; the bars lean towards the river. */
export function pony(D: Shape, at: XZ[], z: number, y: (s: number) => number, c: number, light: number, o: { round?: number; deep?: number; tail?: number } = {}) {
  const n = at.length, h = Math.sign(at[n - 1][0] - at[0][0]), { round = 0, deep = 3.4 } = o;
  // The chord is a smooth line through the panel points.
  const H = (s: number) => { const f = Math.max(0, Math.min(n - 1.001, at.findIndex((_, i) => i === n - 1 || (at[i + 1][0] - s) * h >= 0) + 0)), a = at[f], b = at[f + 1], p = at[Math.max(0, f - 1)], q = at[Math.min(n - 1, f + 2)], t = (s - a[0]) / (b[0] - a[0]), m0 = ((b[1] - p[1]) / (b[0] - p[0] || 1)) * (b[0] - a[0]), m1 = ((q[1] - a[1]) / (q[0] - a[0] || 1)) * (b[0] - a[0]); return (2 * t ** 3 - 3 * t * t + 1) * a[1] + (t ** 3 - 2 * t * t + t) * m0 + (-2 * t ** 3 + 3 * t * t) * b[1] + (t ** 3 - t * t) * m1; };
  const N = (n - 1) * 3, chord: XZ[] = Array.from({ length: N + 1 }, (_, i) => { const s = at[0][0] + ((at[n - 1][0] - at[0][0]) * i) / N; return [s, y(s) + H(s) - 0.28]; });
  // At the bank it bends down to the road, in one curve or straight.
  const s0 = at[0][0], top0 = y(s0) + at[0][1] - 0.28, end: XZ[] = round ? Array.from({ length: 7 }, (_, i) => { const a = ((6 - i) / 6) * (Math.PI / 2); return [s0 - h * round * Math.sin(a), y(s0) + 0.3 + (top0 - y(s0) - 0.3) * Math.cos(a)]; }) : [[s0 - h * 1.7, top0 - 1.1]];
  const all = [...end.slice(0, round ? 6 : 1), ...chord]; if (h < 0) all.reverse(); girder(D, all, z, 0.66, 0.56, c);
  if (round) { const e = s0 - h * round; for (let i = 0; i < 6; i++) plate(D, [end[i], end[i + 1], [end[i + 1][0], y(s0) + 0.3], [end[i][0], y(s0) + 0.3]], z, 0.3, c); strut(D, [e, y(e) + 0.2, z], [s0, y(s0) + 0.2, z], 0.6, 0.5, c); } else { const e = s0 - h * 1.7; strut(D, [e, top0 - 1.2, z], [e, y(e) + 0.1, z], 0.6, 0.6, c); laced(D, [e + h * 0.05, y(e) + 0.2, z], [s0 - h * 0.1, top0 - 0.5, z], 0.5, 0.26, c, light); }
  for (let i = 0; i < n; i++) {
    const s = at[i][0], t = y(s) + at[i][1] - 0.4, w = i ? 0.46 : 0.6; if (i === n - 1) { strut(D, [s, t, z], [s, y(s), z], 0.56, 0.3, c); break; }
    laced(D, [s, y(s) + 0.1, z], [s, t, z], 0.56, w, c, light);
    const u = at[i + 1][0], g = Math.min(1, (t - y(s)) * 0.42); plate(D, [[s - h * w / 2, t + 0.1], [s + h * (w / 2 + g), t + 0.06], [s + h * (w / 2 + g * 0.38), t - g * 0.55], [s + h * w / 2, t - g], [s - h * w / 2, t - g]], z, 0.5, c);
    if (at[i + 1][1] > 1.2) strut(D, [s + h * w * 0.3, t - 0.1, z], [u - h * 0.1, y(u) + 0.2, z], 0.42, 0.38, c);
  }
  const m = 8, a = at[0][0], b = at[n - 1][0]; for (let i = 0; i < m; i++) { const q = a + ((b - a) * i) / m, r = a + ((b - a) * (i + 1)) / m, [u, v] = h > 0 ? [q, r] : [r, q]; strut(D, [u, y(u) + 0.12, z], [v, y(v) + 0.12, z], 0.6, 0.44, c); }
  // Below the road the leaf is deepest where it turns, at the pier.
  const dn = (s: number) => { const u = Math.abs(s - b) / Math.abs(a - b); return y(s) - 1.35 - (deep - 1.35) * u ** 1.6; }, Y: XZ[] = Array.from({ length: 9 }, (_, i) => { const s = b + ((a - b) * i) / 8; return [s, dn(s)]; }); if (Y[0][0] > Y[8][0]) Y.reverse(); girder(D, Y, z, 0.6, 0.4, c);
  for (let i = 0; i < n - 1; i++) { const s = at[i][0], u = at[i + 1][0]; strut(D, [s, dn(s), z], [s, y(s) - 0.4, z], 0.4, 0.3, c); strut(D, [s, y(s) - 0.95, z], [u, dn(u), z], 0.3, 0.22, c); }
}

// --------------------------------------------------- piers and water ----
/** Beams from side to side under the slab. */
export function joists(D: Shape, w: Way, s0: number, s1: number, step: number, color: number, deep = 0.5) { for (let s = s0; s <= s1; s += step) D.box(s, top(w, s) - 1.02 - deep / 2, (w.edge[0] + w.edge[1]) / 2, 0.3, deep, w.edge[1] - w.edge[0] - 0.5, color, 0, 't'); }
/** Edge beam in front of the side of the slab, with stiffeners. `up` and `dn` are measured from the roadway. */
export function fascia(D: Shape, w: Way, s0: number, s1: number, side: 0 | 1, up: number, dn: number, color: number, o: { code?: number; ribs?: number; lip?: number; out?: number } = {}) {
  const { code = G, ribs = 0, lip, out = 0.06 } = o, t = side ? 1 : -1, n = Math.max(1, Math.round((s1 - s0) / 8)), z = w.edge[side] + t * (out + 0.07);
  for (let i = 0; i < n; i++) { const a = s0 + ((s1 - s0) * i) / n, b = s0 + ((s1 - s0) * (i + 1)) / n, m = (up + dn) / 2; strut(D, [a, top(w, a) + m, z], [b, top(w, b) + m, z], 0.14, up - dn, color, code, true); if (lip !== undefined) for (const e of [up, dn]) strut(D, [a, top(w, a) + e, z + t * 0.05], [b, top(w, b) + e, z + t * 0.05], 0.3, 0.09, lip, code, true); }
  if (ribs) for (let s = s0 + ribs / 2; s < s1; s += ribs) D.box(s, top(w, s) + (up + dn) / 2, z + t * 0.12, 0.08, up - dn, 0.12, color, code);
}
/** Wall of concrete across the bridge with round ends, from the river bed up to the slab. */
export function wallPier(p: Place, s: number, o0: number, o1: number, y1: number, t = 1.5, color = 0xb8ab92, y0 = -1.4) {
  const D = p.draw, r = t / 2; D.box(s, (y0 + y1) / 2, (o0 + o1) / 2, t, y1 - y0, o1 - o0 - t, color, CUT, 'tb'); for (const [o, e] of [[o0 + r, -1], [o1 - r, 1]]) for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI, b = ((i + 1) / 6) * Math.PI, P = (q: number, y: number) => [s + Math.cos(q) * r * (e > 0 ? 1 : -1), y, o + Math.sin(q) * r * e]; D.quad(P(b, y0), P(a, y0), P(a, y1), P(b, y1), color, CUT, false); }
  D.box(s, 0.28, (o0 + o1) / 2, t + 0.5, 0.9, o1 - o0 + 0.3, 0x8d8573, CUT, 'b'); p.block([[s - r, o0], [s + r, o0], [s + r, o1], [s - r, o1]], y0, y1);
}
/** A row of round columns under a beam. */
export function bent(p: Place, s: number, o0: number, o1: number, y1: number, n: number, foot: (o: number) => number, color = 0xb8b1a2) {
  const D = p.draw; D.box(s, y1 - 0.5, (o0 + o1) / 2, 1.2, 1, o1 - o0, color, CUT); for (let i = 0; i < n; i++) { const o = o0 + 1 + ((o1 - o0 - 2) * i) / (n - 1), y = foot(o) - 0.4; D.cyl(s, o, y, y1 - 1, 0.5, 0.5, 12, color, CUT, false); D.box(s, y + 0.55, o, 1.5, 0.5, 1.5, 0x9d968a, CUT, 'b'); p.post(s, o, 0.52, y, y1); }
}
/** Bundle of timber piles bound with chain, for ships to lean on. Placed in world metres. */
export function piles(k: Kit, x: number, z: number, r: number, h: number, seed = 1) {
  const p = k.at(x, z, 0, 0), D = p.draw, wood = [0x7d7264, 0x6a5f52, 0x8c8272, 0x73685a]; let q = seed * 7919 + 1; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const put = (a: number, b: number) => { const u = 0.15 + rnd() * 0.05, t = h * (0.82 + rnd() * 0.24); D.cyl(a, b, -1.5, t, u + 0.03, u, 7, wood[Math.floor(rnd() * 4)], M.BOARDS); };
  const n = Math.round((Math.PI * 2 * r) / 0.38); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + rnd() * 0.1; put(Math.cos(a) * r, Math.sin(a) * r); } put(0, 0); if (r > 0.6) for (let i = 0; i < 5; i++) { const a = i * 1.257; put(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5); }
  for (const y of [h * 0.52, h * 0.52 + 0.12, h * 0.52 + 0.24]) D.cyl(0, 0, y, y + 0.1, r + 0.2, r + 0.2, 14, 0x3a322b, 0, false);
  p.post(0, 0, r + 0.2, -1.6, h);
}
/** Round concrete fender in a yellow steel jacket. World metres. */
export function drum(k: Kit, x: number, z: number, r: number, h: number, color = 0xd3bf52) {
  const p = k.at(x, z, 0, 0), D = p.draw; D.cyl(0, 0, -1.4, h, r, r, 18, 0x8f897c, CUT); D.cyl(0, 0, h * 0.28, h - 0.12, r + 0.09, r + 0.09, 18, color, 0, false); D.cyl(0, 0, h - 0.12, h - 0.1, r + 0.09, r + 0.09, 18, color);
  for (let i = 0; i < 18; i += 2) { const a = ((i + 0.5) / 18) * Math.PI * 2; D.beam([Math.cos(a) * (r + 0.1), h * 0.28, Math.sin(a) * (r + 0.1)], [Math.cos(a) * (r + 0.1), h - 0.12, Math.sin(a) * (r + 0.1)], 0.1, 0xb9a640); } p.post(0, 0, r + 0.1, -1.5, h);
}

// --------------------------------------------------------- railings ----
/** Where the mapped railings run, which hold people whatever they look like: [along, across] every half metre, left side and right side. */
export function edges(k: Kit, p: Place, w: Way): [XZ[], XZ[]] {
  const l = long(w), mid = (w.edge[0] + w.edge[1]) / 2, near = new Set<NonNullable<ReturnType<Game['world']['chunkAt']>>>(), out = [new Map<number, number>(), new Map<number, number>()];
  for (let s = -8; s <= l + 8; s += 8) for (const o of w.edge) { const [x, , z] = p.world(s, 0, o); k.look(x, z); const c = k.g.world.chunkAt(x, z); if (c) near.add(c); }
  for (const c of near) for (const e of c.solids.segs) {
    const [s0, , o0] = p.local(e.ax, 0, e.az), [s1, , o1] = p.local(e.bx, 0, e.bz), a = Math.min(s0, s1), b = Math.max(s0, s1), m = (o0 + o1) / 2;
    if (b < -4 || a > l + 4 || m < w.edge[0] - 2.5 || m > w.edge[1] + 2.5 || Math.abs(m - mid) < 3 || Math.abs((e.y0 + e.y1) / 2 - top(w, (a + b) / 2)) > 1.5) continue;
    const S = out[m < mid ? 0 : 1]; for (let q = Math.ceil(a * 2); q <= b * 2; q++) { const o = o0 + ((o1 - o0) * (q / 2 - s0)) / (s1 - s0 || 1), have = S.get(q); if (have === undefined || Math.abs(o - mid) > Math.abs(have - mid)) S.set(q, o); }
  }
  return out.map((S) => [...S].sort((a, b) => a[0] - b[0]).map(([q, o]): XZ => [q / 2, o])) as [XZ[], XZ[]];
}
export type Rail = (D: Shape, a: number[], b: number[], side: 1 | -1, first: boolean) => void;
/** Draw a railing along a traced edge, a piece per `step` metres. Corners get [along, height, across]. */
export function trace(D: Shape, w: Way, line: XZ[], side: 1 | -1, step: number, draw: Rail, o: { from?: number; to?: number; lift?: number } = {}) {
  const { from = -99, to = 999, lift = CURB_H } = o, L = line.filter(([s]) => s >= from && s <= to); let first = true;
  for (let i = 0; i < L.length;) { let j = i; while (j + 1 < L.length && L[j + 1][0] - L[i][0] <= step + 0.01 && L[j + 1][0] - L[j][0] < 0.8) j++; if (j === i) { i++; first = true; continue; } const P = (q: XZ) => [q[0], top(w, q[0]) + lift, q[1]]; draw(D, P(L[i]), P(L[j]), side, first); first = false; if (j + 1 < L.length && L[j + 1][0] - L[j][0] >= 0.8) { i = j + 1; first = true; } else i = j; if (i === L.length - 1) break; }
}
const lift = (p: number[], y: number, o = 0) => [p[0], p[1] + y, p[2] + o];
/** Upright bars between broad posts under a round handrail. */
export const barRail = (c: number, h = 1.12, gap = 0.19): Rail => (D, a, b, _s, first) => {
  for (const q of first ? [a, b] : [b]) D.beam(lift(q, -0.5), lift(q, h - 0.02), 0.14, c, G);
  D.beam(lift(a, h), lift(b, h), 0.12, c, G); for (const y of [0.14, h - 0.16]) D.beam(lift(a, y), lift(b, y), 0.06, c, G);
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(l / gap)), u = [(b[0] - a[0]) / l, (b[2] - a[2]) / l]; for (let i = 1; i < n; i++) { const f = i / n, x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, z = a[2] + (b[2] - a[2]) * f, e = 0.014; D.quad([x - u[0] * e, y + 0.14, z - u[1] * e], [x + u[0] * e, y + 0.14, z + u[1] * e], [x + u[0] * e, y + h - 0.16, z + u[1] * e], [x - u[0] * e, y + h - 0.16, z - u[1] * e], c, 0, true); }
};
/** Round pipes on posts that lean out over the water. */
export const pipeRail = (c: number, ys: number[], r: number, o: { h?: number; lean?: number; post?: number; panel?: number } = {}): Rail => (D, a, b, s, first) => {
  const { h = 1.12, lean = 0.16, post = 0.1, panel } = o, out = (y: number) => s * lean * (y / h); for (const q of first ? [a, b] : [b]) D.beam(lift(q, -0.4), lift(q, h, out(h)), post, c, G);
  ys.forEach((y, i) => { const R = i ? r * 0.62 : r; D.tube([lift(a, y, out(y)), lift(b, y, out(y))], [R, R], 7, c, G, false); });
  if (panel !== undefined) D.quad(lift(a, 0.1, out(0.1)), lift(b, 0.1, out(0.1)), lift(b, h - 0.2, out(h - 0.2)), lift(a, h - 0.2, out(h - 0.2)), panel, M.CHAINLINK, true);
};
/** Concrete parapet with panels let into it, and a steel pipe on top if wanted. */
export const parapet = (c: number, h = 0.95, pipe?: number, down = 1): Rail => (D, a, b, s, first) => {
  const L = [a[0], a[1], a[2]], R = [b[0], b[1], b[2]], T = 0.34, q = (p: number[], y: number, o: number) => [p[0], p[1] + y, p[2] + s * o];
  const f = (o: number, y0: number, y1: number, col: number, out: boolean) => { const v = [q(L, y0, o), q(R, y0, o), q(R, y1, o), q(L, y1, o)]; if (out === s > 0) D.quad(v[0], v[1], v[2], v[3], col, CUT); else D.quad(v[1], v[0], v[3], v[2], col, CUT); };
  f(0.1, -down, h, c, true); f(0.1 - T, -0.1, h, c, false); f(0.125, h * 0.2, h * 0.72, 0xa89c84, true); f(0.075 - T, h * 0.2, h * 0.72, 0xa89c84, false);
  const t = [q(L, h, 0.16), q(R, h, 0.16), q(R, h, 0.04 - T), q(L, h, 0.04 - T)]; if (s > 0) D.quad(t[0], t[1], t[2], t[3], c, CUT); else D.quad(t[3], t[2], t[1], t[0], c, CUT);
  for (const p of first ? [a, b] : [b]) D.box(p[0], p[1] + h / 2, p[2] - s * (T / 2 - 0.1), 0.5, h + 0.12, T + 0.14, c, CUT, 'b');
  if (pipe !== undefined) { const y = h + 0.34, o = 0.1 - T / 2; D.tube([q(L, y, o), q(R, y, o)], [0.075, 0.075], 7, pipe, G, false); for (const p of first ? [a, b] : [b]) D.beam(q(p, h, o), q(p, y, o), 0.09, pipe, G); }
};
/** Barrier between roadway and sidewalk: two pipes or plates on short posts. Stops bicycles, can be jumped. */
export function barrier(p: Place, w: Way, o: number, s0: number, s1: number, c: number, skip: [number, number][] = [], h = 0.78) {
  const D = p.draw, step = 2.6, free = (s: number) => !skip.some(([a, b]) => s > a && s < b); for (let s = s0; s < s1 - 0.1; s += step) { const e = Math.min(s1, s + step); if (!free((s + e) / 2)) continue; const a = [s, top(w, s) + 0.1, o], b = [e, top(w, e) + 0.1, o]; D.beam(a, lift(a, h), 0.1, c, G); for (const y of [h, h * 0.55]) D.beam(lift(a, y), lift(b, y), y === h ? 0.13 : 0.1, c, G); p.fence(s, o, e, o, Math.min(a[1], b[1]) - 0.3, Math.max(a[1], b[1]) + h - 0.12); }
}
/** Lamp on a dark steel pole that bends over the roadway. `t` is the way it bends across the bridge. */
export function davit(p: Place, s: number, y: number, o: number, t: 1 | -1, h = 9.2, reach = 2.8, c = 0x23272b) {
  const D = p.draw; D.cyl(s, o, y - 0.2, y + 0.35, 0.2, 0.17, 10, c, G); D.tube([[s, y, o], [s, y + h - 0.7, o], [s, y + h - 0.2, o + t * 0.16], [s, y + h, o + t * 0.6], [s, y + h + 0.06, o + t * reach]], [0.12, 0.09, 0.085, 0.075, 0.055], 8, c, G); D.box(s, y + h + 0.03, o + t * (reach + 0.3), 0.26, 0.12, 0.72, c, G); D.box(s, y + h - 0.045, o + t * (reach + 0.34), 0.18, 0.03, 0.5, 0xffe9c0, M.LAMP); p.post(s, o, 0.16, y, y + 3);
}
/** Cast name plate with gold letters on black, turned towards the boats. */
export function nameplate(p: Place, s: number, y: number, o: number, side: 1 | -1, text: string) { p.draw.box(s, y, o + side * 0.03, 2.1, 0.4, 0.06, 0x16181a, G); p.board(2, 0.34, (c, W, H) => { c.fillStyle = '#16181a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c9a23c'; c.lineWidth = H * 0.07; c.strokeRect(H * 0.08, H * 0.08, W - H * 0.16, H * 0.84); write(c, text, W / 2, H * 0.52, W * 0.86, H * 0.6, '#e2ba4c', { font: SERIF, weight: 700 }); }, s, y, o + side * 0.075, { a: (-side * Math.PI) / 2, px: 110, key: `name:${text}` }); }

// --------------------------------------------------------- pavement ----
/** Pavement of the same stuff as the streets, as a mesh of its own, with floors to stand on. World corners [x, y, z]. */
export class Paving {
  private pos: number[] = []; private nrm: number[] = []; private cls: number[] = [];
  constructor(private k: Kit) {}
  quad(a: number[], b: number[], c: number[], d: number[], cls: number, floor = true) {
    const { k } = this, u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], w = [d[0] - b[0], d[1] - b[1], d[2] - b[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(n[0], n[1], n[2]) || 1, up = n[1] < 0 && Math.abs(n[1] / l) > 0.5;
    for (const q of up ? [a, c, b, a, d, c] : [a, b, c, a, c, d]) { this.pos.push(q[0] - k.x, q[1] - k.y, q[2] - k.z); const s = up ? -1 : 1; this.nrm.push((n[0] / l) * s, (n[1] / l) * s, (n[2] / l) * s); this.cls.push(cls); }
    if (floor) k.floors.quad(a, b, c, d, 0.35, cls);
  }
  done() {
    if (!this.cls.length) return;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3)); g.setAttribute('cls', new THREE.Float32BufferAttribute(this.cls, 1)); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, (Paving.mat ??= groundMaterial())); m.receiveShadow = true; this.k.extra.push(m);
  }
  private static mat: THREE.Material | null = null;
}
/** The last metres between the street and the slab. The survey has gaps, loose curbs and slivers of lawn there; this lays one even
 *  piece over them, from `reach` metres before the end of the slab. `line` is where the double yellow line runs. */
export function apron(k: Kit, w: Way, end: 0 | 1, reach: number, o: { line?: number; left?: number; right?: number; over?: number } = {}) {
  const W = k.g.world, l = long(w), P = new Paving(k), t = end ? 1 : -1, s0 = end ? l : 0, N = Math.max(3, Math.round(reach / 1.2)), { left = w.edge[0], right = w.edge[1], over: lap = 0.5 } = o;
  const across = [left, w.road[0], ...Array.from({ length: 5 }, (_, i) => w.road[0] + ((w.road[1] - w.road[0]) * (i + 1)) / 6), w.road[1], right];
  const g = (s: number, u: number) => { const [x, z] = spot(w, s, u); k.look(x, z); return W.surface(x, z).y; };
  // Heights at the street end come from the street, at the other from the slab; between them a straight line that clears every loose piece below.
  const far = across.map((u, j) => { const e = s0 + t * reach, side = j === 0 || j === across.length - 1, y = g(e, j === 0 ? u + 0.3 : j === across.length - 1 ? u - 0.3 : u) - (side ? CURB_H : 0), m = g(e, (w.road[0] + w.road[1]) / 2); return Math.abs(y - m) < 0.6 ? y : m; }), deck = top(w, s0 - t * lap), smooth = far.map((_, j) => { const q = far.slice(Math.max(0, j - 1), j + 2); return q.reduce((a, b) => a + b) / q.length; });
  const rows = Array.from({ length: N + 1 }, (_, i) => { const f = i / N, s = s0 - t * lap + t * (reach + lap) * f; return { s, y: across.map((u, j) => { let y = deck + (smooth[j] - deck) * f + 0.018; if (i < N) for (const d of [-0.5, 0, 0.5]) { const h = g(s + d, u); if (h > y && h < y + 0.2) y = h + 0.012; } return y; }) }; });
  for (let i = 0; i < N; i++) {
    const A = rows[i], B = rows[i + 1], at = (r: typeof A, j: number, up = 0) => { const [x, z] = spot(w, r.s, across[j]); return [x, r.y[j] + up, z]; };
    for (let j = 1; j < across.length - 2; j++) P.quad(at(A, j), at(A, j + 1), at(B, j + 1), at(B, j), C.STREET);
    for (const [e, r] of [[0, 1], [across.length - 1, across.length - 2]]) {
      const flat = (q: typeof A) => { const [x, z] = spot(w, q.s, across[e]); return [x, q.y[r] + CURB_H, z]; }; P.quad(flat(A), at(A, r, CURB_H), at(B, r, CURB_H), flat(B), C.SIDEWALK); P.quad(at(A, r), at(B, r), at(B, r, CURB_H), at(A, r, CURB_H), C.CURB, false); P.quad(at(B, r), at(A, r), at(A, r, CURB_H), at(B, r, CURB_H), C.CURB, false);
      const dn = (q: number[]) => [q[0], q[1] - 1.6, q[2]], a = flat(A), b = flat(B); P.quad(dn(a), dn(b), b, a, C.WALL, false); P.quad(dn(b), dn(a), a, b, C.WALL, false);
    }
    if (o.line !== undefined) for (const d of [-0.15, 0.15]) { const v = (r: typeof A, u: number) => { const [x, z] = spot(w, r.s, u); let j = 1; while (j < across.length - 3 && across[j + 1] < u) j++; const f = (u - across[j]) / (across[j + 1] - across[j]); return [x, r.y[j] + (r.y[j + 1] - r.y[j]) * f + 0.012, z]; }; P.quad(v(A, o.line + d - 0.06), v(A, o.line + d + 0.06), v(B, o.line + d + 0.06), v(B, o.line + d - 0.06), C.PAINT_YELLOW, false); }
  }
  P.done();
}
