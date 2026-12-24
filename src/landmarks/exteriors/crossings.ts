import * as THREE from 'three';
import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { groundMaterial } from '../../render/materials';
import { C, CURB_H, RAISE } from '../../world/classes';
import type { Shape } from '../../world/build/shape';
import { SERIF, warm, write, type Kit, type Place } from './kit';
import type { XZ } from './roofs';

/** Tools for bridges. The map knows them as a slab with a railing on thin posts; what makes each of them itself is drawn around that
 *  slab, which stays the floor for walkers, riders and traffic. */
const G = M.STEEL, CUT = M.CONCRETE, Q = Math.PI / 2;

/** A street over the water: its middle line from `a` to `b`, the height of the roadway at metres from `a`, how far the roadway reaches
 *  to the left (negative) and right of the line, and where the railings stand. In its frame x runs from `a` to `b`, z to the right,
 *  and y is the height above the lake. `deck` says where the slab is whole from side to side. `ends` are cross-sections of the
 *  street before and after it, from the slab outwards: [along, outer left, left curb, right curb, outer right]. `span` is how
 *  far loose strips of it reach, if further than that. `was` is the slab as the map has it: two cross-sections, [along, outer left, left curb, right
 *  curb, outer right]. It is pulled into shape by that, so new curbs on the map need new numbers here (`.v2/tools/tester/crossings.sim.mjs`). */
export interface Way { a: XZ; b: XZ; y: XZ[]; road: XZ; edge: XZ; deck?: XZ; ends?: [number[][], number[][]]; lines?: Line[]; span?: XZ; was?: number[][] }
/** A line on the road through points [along, across]. `turn` is a yellow line with a dashed one beside it, `gap` metres to the right. */
export interface Line { at: XZ[]; kind: 'double' | 'turn' | 'solid' | 'dash'; gap?: number }
export const long = (w: Way) => Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]);
export const turn = (w: Way) => Math.atan2(w.a[1] - w.b[1], w.b[0] - w.a[0]);
/** Height of the roadway at a distance from `a`. */
export function top(w: Way, s: number) { const y = w.y; let i = 0; while (i < y.length - 2 && y[i + 1][0] < s) i++; const [a, b] = [y[i], y[i + 1]], f = Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * f; }
/** World position of a point beside the line. */
export const spot = (w: Way, s: number, o: number): XZ => { const l = long(w), ux = (w.b[0] - w.a[0]) / l, uz = (w.b[1] - w.a[1]) / l; return [w.a[0] + ux * s - uz * o, w.a[1] + uz * s + ux * o]; };
export const over = (k: Kit, w: Way) => k.at(w.a[0], w.a[1], turn(w), 0);
/** The same frame for what shows from far away. */
export const aim = (S: Shape, w: Way) => S.at(w.a[0], 0, w.a[1], turn(w));

/** How far the approaches lap over the slab, whose ends are not cut square. */
const LAP = 3;
/** Take over the look of a crossing: its slab follows the profile, and its posts, lamps and railings are left to the module. The streets on both sides,
 *  their curbs and their lines come from the map, and the slab keeps its own height where it meets them, unless it should `join`. A bridge with `ends`
 *  draws all that itself, with pave(). `to`: railings beyond that stay as the map draws them. */
export function claim(g: Game, w: Way, o: { to?: number; side?: number; join?: boolean } = {}) {
  const [d0, d1] = w.deck ?? [0, long(w)], [e0, e1] = w.span ?? [0, long(w)], { to = e1 + 5, side = 1.6, join = false } = o, [l, r] = [w.edge[0] - side, w.edge[1] + side], ring = (s0: number, s1: number) => [spot(w, s0, l), spot(w, s1, l), spot(w, s1, r), spot(w, s0, r)], line = [w.a[0], w.a[1], w.b[0], w.b[1]] as [number, number, number, number];
  g.world.clearing(ring(e0 - 5, to), { trees: false, cars: false, rails: true });
  if (w.ends) g.world.level(ring(e0 - 5, to), line, w.y, w.was, [w.edge[0], ...w.road, w.edge[1]]); else g.world.level(join ? ring(e0 - 2, e1 + 2) : ring(d0 + 3, d1 - 3), line, w.y);
  w.ends?.forEach((E, i) => {
    const t = i ? 1 : -1, s0 = i ? d1 : d0, cut = (S: number[][], y: number) => { const ring = (l: number, r: number, d: number) => [...S.map((c) => spot(w, c[0], c[l] + d)), ...[...S].reverse().map((c) => spot(w, c[0], c[r] - d))]; g.world.clearing(ring(2, 3, 0.12), { trees: false, raised: y }); g.world.clearing(ring(1, 4, 0), { trees: false, furniture: false, cars: false, raised: y, beside: true }); }, X = (s: number) => [s, w.edge[0], ...w.road, w.edge[1]];
    cut([X(s0 - t * LAP), X(s0 - t * 0.5), ...E], -99); cut([X(s0 - t * 11), X(s0 - t * LAP)], Math.min(top(w, s0), top(w, s0 - t * 11)) - 1.1); // over the bank only what comes through the slab
  });
}

// ------------------------------------------------------------- steel ----
/** Bar between two points of an upright plane, `wz` wide across the plane and `wn` deep in it. */
export function strut(D: Shape, a: number[], b: number[], wz: number, wn: number, color: number, code: number = G, ends = false) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = ((-dy / l) * wn) / 2, ny = ((dx / l) * wn) / 2, h = wz / 2, P = (p: number[], s: number, t: number) => [p[0] + nx * s, p[1] + ny * s, p[2] + h * t];
  D.quad(P(a, 1, 1), P(b, 1, 1), P(b, 1, -1), P(a, 1, -1), color, code); D.quad(P(a, -1, -1), P(b, -1, -1), P(b, -1, 1), P(a, -1, 1), color, code);
  D.quad(P(a, -1, 1), P(b, -1, 1), P(b, 1, 1), P(a, 1, 1), color, code); D.quad(P(b, -1, -1), P(a, -1, -1), P(a, 1, -1), P(b, 1, -1), color, code);
  if (ends) { D.quad(P(b, -1, 1), P(b, -1, -1), P(b, 1, -1), P(b, 1, 1), color, code); D.quad(P(a, -1, -1), P(a, -1, 1), P(a, 1, 1), P(a, 1, -1), color, code); }
}
/** Rows of rivets along a bar of `strut`, on both of its faces. */
export function rivets(D: Shape, a: number[], b: number[], wz: number, wn: number, color: number, step = 0.22) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), n = Math.floor(l / step), ux = dx / l, uy = dy / l, r = 0.022; if (n < 1) return;
  for (const t of [1, -1]) for (const e of wn > 0.3 ? [wn / 2 - 0.055, 0.055 - wn / 2] : [0]) for (let i = 0; i < n; i++) { const s = (i + 0.5) * (l / n), x = a[0] + ux * s - uy * e, y = a[1] + uy * s + ux * e, z = a[2] + (t * wz) / 2, T = [x, y, z + t * 0.016], P = (p: number, q: number) => [x + ux * p * r - uy * q * r, y + uy * p * r + ux * q * r, z], [A, B, E, F] = t > 0 ? [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)] : [P(-1, 1), P(1, 1), P(1, -1), P(-1, -1)]; D.quad(A, B, T, F, color, G); D.quad(E, F, T, B, color, G); }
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
export interface Leaf { tip: number; crest: number; tail: number; high: number; low: number; y: (s: number) => number; paint: number; light: number; dark: number; n?: number; wall?: number }
/** Where the frame between the trusses stands: the first post beyond the crest. */
export const gate = (f: Leaf) => f.crest - Math.sign(f.crest - f.tip) * 2.5;
/** `still` is for a leaf that opens: the steel plate behind the crest is drawn there, since it stays where it is. */
export function rackLeaf(D: Shape, f: Leaf, z: number, under = true, still?: Shape) {
  const { tip, crest, tail, high, low, y, paint: c, light, dark, n = 5, wall = 0.95 } = f, h = Math.sign(crest - tip), L = Math.abs(crest - tip), B = Math.abs(tail - crest), base = y(crest);
  const up = (s: number) => { const u = Math.abs(s - tip) / L; return y(s) + (u <= 1 ? low + (high - low) * u ** 1.15 : high); };
  const flip = <T>(v: T[]) => (h < 0 ? v.reverse() : v);
  // Upper chord of the river arm, then the rack: a box with rails along its edges and rungs between them.
  girder(D, flip(Array.from({ length: 13 }, (_, i): XZ => { const s = tip + h * (L * i) / 12; return [s, up(s) - 0.05]; })), z, 0.62, 0.46, c);
  const m = 16, R: XZ[] = flip(Array.from({ length: m + 1 }, (_, i): XZ => { const a = (i / m) * Q; return [crest + h * B * Math.sin(a), base + 0.3 + (high - 0.3) * Math.cos(a)]; })), N = R.map((_, i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(m, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), off = (d: number) => R.map(([x, v], i): XZ => [x + N[i][0] * d, v + N[i][1] * d]);
  for (const e of [0.31, -0.31]) { girder(D, off(-0.36), z + e, 0.07, 0.72, c); girder(D, off(0.02), z + e * 0.93, 0.2, 0.09, light); girder(D, off(-0.72), z + e * 0.93, 0.18, 0.06, c); } girder(D, off(-0.2), z, 0.56, 0.05, dark);
  for (let i = 0; i < m; i++) { const k = Math.max(1, Math.round(Math.hypot(R[i + 1][0] - R[i][0], R[i + 1][1] - R[i][1]) / 0.3)); for (let j = 0; j < k; j++) { const q = (j + 0.5) / k, P = (o: number, d: number) => { const [ux, uy] = [N[i][1], -N[i][0]]; return [R[i][0] + (R[i + 1][0] - R[i][0]) * q + N[i][0] * d + ux * o, R[i][1] + (R[i + 1][1] - R[i][1]) * q + N[i][1] * d + uy * o]; }, [a, b] = [P(-0.055, -0.02), P(0.055, -0.02)], [a1, b1] = [P(-0.055, -0.18), P(0.055, -0.18)]; for (const [u, v] of [[a, b], [b, b1], [a1, a]]) D.quad([...u, z + 0.26], [...v, z + 0.26], [...v, z - 0.26], [...u, z - 0.26], light, G, true); } }
  D.box(crest, base + high + 0.06, z, 1.3, 0.14, 0.86, light, G); for (const e of [0.355, -0.355]) plate(D, [[crest - h * 1.5, up(crest - h * 1.5) + 0.12], [crest, base + high], [crest + h * 0.9, base + high - 0.02], [crest + h * 0.5, base + high - 0.95], [crest - h * 0.9, base + high - 1.05]], z + e, 0.04, c);
  // Legs in pairs that meet under the rack, laced between their two halves.
  const q = (b: number, d = 0.7) => [crest + h * B * b, base + 0.3 + (high - 0.3) * Math.sqrt(Math.max(0, 1 - b * b)) - d, z], foot = (b: number) => { const s = crest + h * B * b; return [s, y(s) + 0.1, z]; };
  for (const [t, b, w] of [[0.5, 0.6, 0.3], [0.46, 0.27, 0.36], [0.07, 0.13, 0.36], [0.0, -0.1, 0.36]]) laced(D, foot(b), q(t), 0.56, w, c, light);
  // The gate post beyond the crest is solid plate, broad at the top; from there posts and slanting bars go on to the tip.
  const X = (i: number) => crest - h * (2.5 + ((L - 2.8) * i) / n), V = (s: number, d = 0.25) => [s, up(s) - d, z], W = (s: number) => [s, y(s) + 0.1, z], g = X(0);
  for (const e of [0.27, -0.27]) plate(D, [[g - 0.62, up(g - 0.62) - 0.2], [g + 0.62, up(g + 0.62) - 0.2], [g + 0.34, y(g)], [g - 0.34, y(g)]], z + e, 0.06, c); strut(D, V(g), W(g), 0.5, 0.42, dark); for (const e of [0.52, -0.52]) rivets(D, [g + e, up(g) - 0.5, z], [g + e * 0.55, y(g) + 0.9, z], 0.61, 0.1, light, 0.16);
  strut(D, q(-0.02, 0.4), W(g - h * 0.1), 0.34, 0.26, c); strut(D, [crest + h * 0.2, base + high * 0.42, z], [g, y(g) + high * 0.42, z], 0.3, 0.16, c);
  for (let i = 1; i <= n; i++) { const s = X(i); laced(D, V(s), W(s), 0.5, 0.26, c, light); strut(D, V(X(i - 1)), W(s), 0.36, 0.26, c); if (i < n) strut(D, [X(i - 1), y(X(i - 1)) + 0.3, z], [s, up(s) - 0.4, z], 0.14, 0.14, c); const t = up(s); plate(D, [[s - 0.55, up(s - 0.55) - 0.16], [s + 0.55, up(s + 0.55) - 0.16], [s + 0.3, t - 0.95], [s - 0.3, t - 0.95]], z, 0.6, c); }
  // A wall of steel plate along the road under the rack, the edge of the roadway, and the lower chord in the shade, deepest at the bank.
  if (wall) for (const [W, u, v] of still ? [[still, tail + h * 0.35, crest], [D, crest, g]] as const : [[D, tail + h * 0.35, g]] as const) { const a = Math.min(u, v), b = Math.max(u, v), m = (a + b) / 2, l = b - a, n = still ? Math.max(2, Math.round(l / 1.7)) : 6; W.box(m, y(m) + wall / 2 - 0.1, z, l, wall, 0.8, c, G, 'bt'); W.box(m, y(m) + wall - 0.08, z, l + 0.1, 0.07, 0.96, light, G); W.box(m, y(m) + 0.1, z, l + 0.06, 0.08, 0.92, light, G); for (let i = 1; i < n; i++) for (const o of [0.42, -0.42]) W.box(a + (l * i) / n, y(m) + wall / 2 - 0.08, z + o, 0.09, wall - 0.1, 0.05, light, G); }
  const e0 = Math.min(tip, g), e1 = Math.max(tip, g); for (let i = 0; i < 6; i++) { const a = e0 + ((e1 - e0) * i) / 6, b = e0 + ((e1 - e0) * (i + 1)) / 6; strut(D, [a, y(a) + 0.13, z], [b, y(b) + 0.13, z], 0.66, 0.5, c); }
  if (!under) return;
  const dn = (s: number) => { const u = Math.min(1, Math.abs(s - tip) / L); return y(s) - 1.5 - 2.3 * u ** 1.7; }; girder(D, flip(Array.from({ length: 9 }, (_, i): XZ => { const s = tip + (h * L * i) / 8; return [s, dn(s)]; })), z, 0.5, 0.42, c);
  for (let i = 0; i <= n; i++) { const s = X(i); strut(D, [s, dn(s), z], [s, y(s) - 0.4, z], 0.34, 0.24, c); if (i) strut(D, [X(i - 1), dn(X(i - 1)), z], [s, y(s) - 0.9, z], 0.28, 0.2, c); }
}
/** The frame between two trusses, `s` along the bridge: a top beam whose ends curve up to the crests, a lower one on brackets with holes, crossed
 *  bars, and a shield with a name. */
export function portal(p: Place, s: number, z0: number, z1: number, y0: number, y1: number, c: number, light: number, dark: number, name?: string[]) {
  const D = p.draw, m = (z0 + z1) / 2, w = z1 - z0, beam = (a: number[], b: number[], t: number) => D.beam(a, b, t, c, G);
  for (const y of [y0, y1]) { for (const e of [0.18, -0.18]) D.box(s, y + e, m, 0.42, 0.1, w, c, G); const n = Math.round(w / 0.5); for (let i = 0; i < n; i++) { const a = z0 + (w * i) / n, b = z0 + (w * (i + 1)) / n, t = i % 2 ? 0.15 : -0.15; D.beam([s, y - t, a], [s, y + t, b], 0.06, light, G); } }
  const k = Math.max(2, Math.round(w / 3.1)); for (let i = 0; i < k; i++) { const a = z0 + (w * i) / k, b = z0 + (w * (i + 1)) / k, u = (a + b) / 2; beam([s, y0 + 0.2, a], [s, y1 - 0.2, b], 0.16); beam([s, y1 - 0.2, a], [s, y0 + 0.2, b], 0.16); for (const [y, z] of [[y0 + 0.28, b], [y1 - 0.28, b], [(y0 + y1) / 2, u]]) if (z < z1 - 0.2) D.box(s, y, z, 0.18, 0.5, 0.5, c, G); }
  for (const [z, t] of [[z0, 1], [z1, -1]]) {
    // Bracket: plate below a quarter circle, with three holes that get smaller.
    const r = Math.min(1.9, w * 0.32), P = (q: number) => [s, y0 - 0.15 - r * (1 - Math.cos(q)), z + t * r * (1 - Math.sin(q))]; for (let i = 0; i < 6; i++) { const [a, b] = [P((i / 6) * Q), P(((i + 1) / 6) * Q)]; for (const e of [0.05, -0.05]) D.quad([s + e, a[1], a[2]], [s + e, b[1], b[2]], [s + e, i < 3 ? y0 - 0.1 : b[1], i < 3 ? b[2] : z], [s + e, i < 3 ? y0 - 0.1 : a[1], i < 3 ? a[2] : z], c, G, true); D.quad([s + 0.16, a[1], a[2]], [s - 0.16, a[1], a[2]], [s - 0.16, b[1], b[2]], [s + 0.16, b[1], b[2]], light, G, true); }
    for (const [d, u, q] of [[0.34, 0.42, 0.17], [0.74, 0.34, 0.11], [0.32, 0.86, 0.11]]) for (const e of [0.062, -0.062]) D.disc(s + e, y0 - 0.12 - u * r * 0.36, z + t * d * r * 0.52, q, 12, dark);
  }
  if (name) { const W = 1.9, H = Math.min(1.35, y1 - y0 - 0.1); for (const a of [0, Math.PI]) p.board(W, H, shield(name), s + (a ? -0.12 : 0.12), (y0 + y1) / 2, m, { a, px: 120, key: name.join(), cut: true }); }
}
/** Beam that joins two crests, its ends swept up to them. */
export function sweep(D: Shape, s: number, z0: number, z1: number, y: number, c: number, light: number) {
  const n = 14, f = (i: number) => { const z = z0 + ((z1 - z0) * i) / n, d = Math.max(0, 1 - Math.min(z - z0, z1 - z) / Math.min(2.6, (z1 - z0) * 0.3)); return [y - 0.72 + 0.62 * d * d, z]; };
  for (let i = 0; i < n; i++) { const [a, u] = f(i), [b, v] = f(i + 1); for (const [h, w, k] of [[0, 0.3, light], [-0.34, 0.24, c]]) { D.quad([s + w, a + h, u], [s - w, a + h, u], [s - w, b + h, v], [s + w, b + h, v], k, G); D.quad([s + w, b + h - 0.07, v], [s - w, b + h - 0.07, v], [s - w, a + h - 0.07, u], [s + w, a + h - 0.07, u], k, G); } for (const e of [0.05, -0.05]) D.quad([s + e, a - 0.36, u], [s + e, b - 0.36, v], [s + e, b, v], [s + e, a, u], c, G, true); }
}
/** Shield with a gilded edge, as on the plaques of these bridges. */
const shield = (lines: string[]) => (q: CanvasRenderingContext2D, W: number, H: number) => {
  const P = (k: number) => { const X = (v: number) => W / 2 + (v - 0.5) * W * k, Y = (v: number) => H / 2 + (v - 0.5) * H * k; q.beginPath(); q.moveTo(X(0.36), Y(0.16)); q.lineTo(X(0.38), Y(0.05)); q.lineTo(X(0.5), Y(0)); q.lineTo(X(0.62), Y(0.05)); q.lineTo(X(0.64), Y(0.16)); q.lineTo(X(1), Y(0.42)); q.lineTo(X(0.72), Y(1)); q.lineTo(X(0.28), Y(1)); q.lineTo(X(0), Y(0.42)); q.closePath(); };
  P(0.98); q.fillStyle = '#b98a35'; q.fill(); P(0.9); q.fillStyle = '#efe6cd'; q.fill(); write(q, lines[0], W / 2, H * 0.17, W * 0.24, H * 0.14, '#6a4a28', { font: SERIF, weight: 700 }); lines.slice(1).forEach((t, i) => write(q, t, W / 2, H * (0.42 + i * 0.19), W * (0.72 - i * 0.14), H * 0.16, '#6a4a28', { font: SERIF, weight: 700 }));
};

/** Low truss beside the roadway whose upper edge flows down towards mid-river, as the city built them from the 1910s to the 1930s.
 *  `at` are its panel points from the bank to the tip with the height over the road; the bars lean towards the river. */
export function pony(D: Shape, at: XZ[], z: number, y: (s: number) => number, c: number, light: number, o: { round?: number; deep?: number; tail?: number } = {}) {
  const n = at.length, h = Math.sign(at[n - 1][0] - at[0][0]), { round = 0, deep = 3.4 } = o;
  // The chord is a smooth line through the panel points.
  const H = (s: number) => { const f = Math.max(0, Math.min(n - 1.001, at.findIndex((_, i) => i === n - 1 || (at[i + 1][0] - s) * h >= 0) + 0)), a = at[f], b = at[f + 1], p = at[Math.max(0, f - 1)], q = at[Math.min(n - 1, f + 2)], t = (s - a[0]) / (b[0] - a[0]), m0 = ((b[1] - p[1]) / (b[0] - p[0] || 1)) * (b[0] - a[0]), m1 = ((q[1] - a[1]) / (q[0] - a[0] || 1)) * (b[0] - a[0]); return (2 * t ** 3 - 3 * t * t + 1) * a[1] + (t ** 3 - 2 * t * t + t) * m0 + (-2 * t ** 3 + 3 * t * t) * b[1] + (t ** 3 - t * t) * m1; };
  const N = (n - 1) * 3, chord: XZ[] = Array.from({ length: N + 1 }, (_, i) => { const s = at[0][0] + ((at[n - 1][0] - at[0][0]) * i) / N; return [s, y(s) + H(s) - 0.28]; });
  // At the bank it bends down to the road, in one curve or straight.
  const s0 = at[0][0], top0 = y(s0) + at[0][1] - 0.28, end: XZ[] = round ? Array.from({ length: 7 }, (_, i) => { const a = ((6 - i) / 6) * (Math.PI / 2); return [s0 - h * round * Math.sin(a), y(s0) + 0.3 + (top0 - y(s0) - 0.3) * Math.cos(a)]; }) : [[s0 - h * 1.7, top0 - 1.1]];
  const all = [...end.slice(0, round ? 6 : 1), ...chord]; if (h < 0) all.reverse(); girder(D, all, z, 0.66, 0.56, c); for (let i = 0; i + 1 < all.length; i++) rivets(D, [...all[i], z], [...all[i + 1], z], 0.66, 0.56, light);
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
/** Wall of concrete across the bridge with round ends, from the river bed up to the slab. `skew` turns it: metres along per metre across. */
export function wallPier(p: Place, s: number, o0: number, o1: number, y1: number, t = 1.5, color = 0xb8ab92, y0 = -1.4, skew = 0) {
  const n = Math.hypot(1, skew), m = (o0 + o1) / 2, h = ((o1 - o0) * n) / 2, r = t / 2; p.frame(s + skew * m, 0, m, Math.atan2(skew, 1)); const D = p.draw;
  D.box(0, (y0 + y1) / 2, 0, t, y1 - y0, h * 2 - t, color, CUT, 'tb'); for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { const P = (q: number, y: number) => [Math.cos(q) * r * e, y, e * (h - r) + Math.sin(q) * r * e], a = (i / 6) * Math.PI, b = ((i + 1) / 6) * Math.PI; D.quad(P(b, y0), P(a, y0), P(a, y1), P(b, y1), color, CUT); }
  D.box(0, 0.28, 0, t + 0.5, 0.9, h * 2 + 0.3, 0x8d8573, CUT, 'b'); D.box(0, y1 - 0.25, 0, t + 0.24, 0.5, h * 2 + 0.1, color, CUT); p.bump(-r, r, -h, h, y0, y1); p.frame();
}
/** A row of round columns under a beam. */
export function bent(p: Place, s: number, o0: number, o1: number, y1: number, n: number, foot: (o: number) => number, color = 0xb8b1a2) {
  const D = p.draw; D.box(s, y1 - 0.5, (o0 + o1) / 2, 1.2, 1, o1 - o0, color, CUT); for (let i = 0; i < n; i++) { const o = o0 + 1 + ((o1 - o0 - 2) * i) / (n - 1), y = foot(o) - 0.4; D.cyl(s, o, y, y1 - 1, 0.5, 0.5, 12, color, CUT, false); D.box(s, y + 0.55, o, 1.5, 0.5, 1.5, 0x9d968a, CUT, 'b'); p.post(s, o, 0.52, y, y1); }
}
/** Height of what one would stand on near a height y, curbs included: the ground or a slab. */
export function skin(k: Kit, x: number, z: number, y: number) {
  k.look(x, z); const W = k.g.world, f = W.surface(x, z); let t = f.water || Math.abs(f.y - y) > 0.8 ? -99 : f.y; W.chunkAt(x, z)?.decks?.each(x, z, (h, _t, c) => { const v = h + RAISE[c]; if (Math.abs(v - y) < 0.8 && v > t) t = v; }); return t < -9 ? y : t;
}
/** Weeds and dry grass on a strip from x0 to x1 and z0 to z1. */
export function weeds(D: Shape, x0: number, x1: number, z0: number, z1: number, y: number | ((x: number, z: number) => number), n: number, seed = 1, h = 0.42) {
  let q = seed * 7919 + 3; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647, C = warm() ? [0x7f9a4e, 0x6d8a45, 0x94a85a, 0xb9a765, 0x8b9b52] : [0xb39a63, 0x9c8656, 0xc0a871, 0x8a7550, 0xa8935f];
  for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * rnd(), z = z0 + (z1 - z0) * rnd(), u = typeof y === 'number' ? y : y(x, z), c = C[Math.floor(rnd() * 5)], t = h * (0.55 + rnd() * 0.8); for (let j = 0; j < 4; j++) { const a = rnd() * 6.28, r = 0.03 + rnd() * 0.05, l = (rnd() - 0.5) * 0.34, m = (rnd() - 0.5) * 0.34, dx = Math.cos(a) * r, dz = Math.sin(a) * r; D.tri([x - dx, u - 0.03, z - dz], [x + dx, u - 0.03, z + dz], [x + l, u + t, z + m], c, M.FOLIAGE); D.tri([x + l, u + t, z + m], [x + dx, u - 0.03, z + dz], [x - dx, u - 0.03, z - dz], c, M.FOLIAGE); } }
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
  const [d0, d1] = w.span ?? [0, long(w)], mid = (w.edge[0] + w.edge[1]) / 2, near = new Set<NonNullable<ReturnType<Game['world']['chunkAt']>>>(), out = [new Map<number, number>(), new Map<number, number>()];
  for (let s = d0 - 8; s <= d1 + 8; s += 8) for (const o of w.edge) { const [x, , z] = p.world(s, 0, o); k.look(x, z); const c = k.g.world.chunkAt(x, z); if (c) near.add(c); }
  for (const c of near) for (const e of c.solids.segs) {
    const [s0, , o0] = p.local(e.ax, 0, e.az), [s1, , o1] = p.local(e.bx, 0, e.bz), a = Math.min(s0, s1), b = Math.max(s0, s1), m = (o0 + o1) / 2;
    if (b < d0 - 4 || a > d1 + 4 || m < w.edge[0] - 2.5 || m > w.edge[1] + 2.5 || Math.abs(m - mid) < 3 || Math.abs((e.y0 + e.y1) / 2 - top(w, (a + b) / 2)) > 1.5) continue;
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
export const barRail = (c: number, h = 1.12, gap = 0.19, G: number = M.STEEL): Rail => (D, a, b, _s, first) => {
  for (const q of first ? [a, b] : [b]) D.beam(lift(q, -0.5), lift(q, h - 0.02), 0.14, c, G);
  D.beam(lift(a, h), lift(b, h), 0.12, c, G); for (const y of [0.14, h - 0.16]) D.beam(lift(a, y), lift(b, y), 0.06, c, G);
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(l / gap)), u = [(b[0] - a[0]) / l, (b[2] - a[2]) / l]; for (let i = 1; i < n; i++) { const f = i / n, x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, z = a[2] + (b[2] - a[2]) * f, e = 0.014; D.quad([x - u[0] * e, y + 0.14, z - u[1] * e], [x + u[0] * e, y + 0.14, z + u[1] * e], [x + u[0] * e, y + h - 0.16, z + u[1] * e], [x - u[0] * e, y + h - 0.16, z - u[1] * e], c, 0, true); }
};
/** Round pipes on posts that lean out over the water. */
export const pipeRail = (c: number, ys: number[], r: number, o: { h?: number; lean?: number; post?: number; panel?: number; code?: number } = {}): Rail => (D, a, b, s, first) => {
  const { h = 1.12, lean = 0.16, post = 0.1, panel, code: G = 0 } = o, out = (y: number) => s * lean * (y / h); for (const q of first ? [a, b] : [b]) D.beam(lift(q, -0.4), lift(q, h, out(h)), post, c, G);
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
  const G = 0, D = p.draw, step = 2.6, free = (s: number) => !skip.some(([a, b]) => s > a && s < b); for (let s = s0; s < s1 - 0.1; s += step) { const e = Math.min(s1, s + step); if (!free((s + e) / 2)) continue; const a = [s, top(w, s) + 0.1, o], b = [e, top(w, e) + 0.1, o]; D.beam(a, lift(a, h), 0.1, c, G); for (const y of [h, h * 0.55]) D.beam(lift(a, y), lift(b, y), y === h ? 0.13 : 0.1, c, G); p.fence(s, o, e, o, Math.min(a[1], b[1]) - 0.3, Math.max(a[1], b[1]) + h - 0.12); }
}
/** Lamp on a dark steel pole that bends over the roadway. `t` is the way it bends across the bridge. */
export function davit(p: Place, s: number, y: number, o: number, t: 1 | -1, h = 9.2, reach = 2.8, c = 0x23272b) {
  const D = p.draw; D.cyl(s, o, y - 0.2, y + 0.35, 0.2, 0.17, 10, c, G); D.tube([[s, y, o], [s, y + h - 0.7, o], [s, y + h - 0.2, o + t * 0.16], [s, y + h, o + t * 0.6], [s, y + h + 0.06, o + t * reach]], [0.12, 0.09, 0.085, 0.075, 0.055], 8, c, G); D.box(s, y + h + 0.03, o + t * (reach + 0.3), 0.26, 0.12, 0.72, c, G); D.box(s, y + h - 0.045, o + t * (reach + 0.34), 0.18, 0.03, 0.5, 0xffe9c0, M.LAMP); p.post(s, o, 0.16, y, y + 3);
}
/** Cast name plate with gold letters on black, turned towards the boats. */
export function nameplate(p: Place, s: number, y: number, o: number, side: 1 | -1, text: string) { p.draw.box(s, y, o + side * 0.03, 2.1, 0.4, 0.06, 0x16181a, G); p.board(2, 0.34, (c, W, H) => { c.fillStyle = '#16181a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c9a23c'; c.lineWidth = H * 0.07; c.strokeRect(H * 0.08, H * 0.08, W - H * 0.16, H * 0.84); write(c, text, W / 2, H * 0.52, W * 0.86, H * 0.6, '#e2ba4c', { font: SERIF, weight: 700 }); }, s, y, o + side * 0.075, { a: (-side * Math.PI) / 2, px: 110, key: `name:${text}` }); }

// --------------------------------------------------------- pavement ----
/** What has been paved in a group so far, and its lines: one mesh each, however many pieces there are. */
const laid = new WeakMap<Kit, { mesh: THREE.Mesh; pos: number[]; nrm: number[]; cls: number[]; far: boolean }[]>();
let asphalt: THREE.Material | null = null, paint: THREE.Material | null = null;
/** Surfaces of the same stuff as the streets, in one mesh. World corners [x, y, z], anticlockwise from above; faces both ways if `both`.
 *  `reach`: how far off it is still drawn, for patches on ground that looks the same. Without it always, as for roads that carry something. */
export function paving(k: Kit, reach = 0) {
  const pos: number[] = [], nrm: number[] = [], cls: number[] = [];
  const quad = (a: number[], b: number[], c: number[], d: number[], kind: number, both = false) => {
    const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], w = [d[0] - b[0], d[1] - b[1], d[2] - b[2]], n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(n[0], n[1], n[2]) || 1, lie = Math.abs(n[1] / l) > 0.5;
    for (const s of both ? [1, -1] : [lie && n[1] < 0 ? -1 : 1]) for (const q of s < 0 ? [a, c, b, a, d, c] : [a, b, c, a, c, d]) { pos.push(q[0] - k.x, q[1] - k.y, q[2] - k.z); nrm.push((s * n[0]) / l, (s * n[1]) / l, (s * n[2]) / l); cls.push(kind); }
  };
  const done = (lines = false) => {
    if (!cls.length) return; if (lines && !paint) { paint = groundMaterial(); paint.polygonOffset = true; paint.polygonOffsetFactor = paint.polygonOffsetUnits = -3; }
    const two = laid.get(k) ?? []; laid.set(k, two); let b = two[+lines];
    if (!b || !k.extra.includes(b.mesh)) { const m = new THREE.Mesh(new THREE.BufferGeometry(), lines ? paint! : (asphalt ??= groundMaterial())); m.receiveShadow = true; k.extra.push(m); b = two[+lines] = { mesh: m, pos: [], nrm: [], cls: [], far: false }; }
    for (const [to, from] of [[b.pos, pos], [b.nrm, nrm], [b.cls, cls]]) for (const v of from) to.push(v);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nrm, 3)); g.setAttribute('cls', new THREE.Float32BufferAttribute(b.cls, 1)); g.computeBoundingSphere(); b.mesh.geometry.dispose(); b.mesh.geometry = g;
    b.far ||= !lines && !reach; b.mesh.userData.reach = lines ? 300 : b.far ? 0 : Math.max(reach, b.mesh.userData.reach ?? 0);
  };
  return { quad, done };
}
/** A piece of roadway or sidewalk laid over the map's: from s0 to s1 along, o0 to o1 across. A sidewalk covers whatever ledges lie there, a slab and
 *  the ground beside it, say, and one walks on it. */
export function patch(k: Kit, w: Way, s0: number, s1: number, o0: number, o1: number, kind: number = C.STREET) {
  const P = paving(k, 240), n = Math.ceil((s1 - s0) / 0.7), m = Math.ceil((o1 - o0) / 0.7), walk = kind === C.SIDEWALK, at = (s: number, o: number) => { const [x, z] = spot(w, s, o); return skin(k, x, z, top(w, s)); };
  const H = Array.from({ length: (n + 1) * (m + 1) }, (_, q) => { const i = Math.floor(q / (m + 1)), j = q % (m + 1), s = s0 + ((s1 - s0) * i) / n, o = o0 + ((o1 - o0) * j) / m; return walk && j ? Math.max(...[-0.6, 0, 0.6].flatMap((a) => [-0.6, 0, j < m ? 0.6 : 0].map((b) => at(s + a, o + b)))) : at(s, o); });
  const v = (i: number, j: number) => { const [x, z] = spot(w, s0 + ((s1 - s0) * i) / n, o0 + ((o1 - o0) * j) / m); return [x, H[i * (m + 1) + j] + 0.012, z]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = [v(i, j), v(i, j + 1), v(i + 1, j + 1), v(i + 1, j)] as const; P.quad(...q, kind); if (walk) k.floors.quad(...q, 0.3, kind); }
  P.done();
}
/** Lines on the roadway from s0 to s1, `o` metres beside its middle, or from one distance to another. */
export function stripes(k: Kit, w: Way, list: [o: number | XZ, s0: number, s1: number][], color: number = C.PAINT_WHITE) {
  const L = paving(k), l = long(w);
  for (const [o, s0, s1] of list) {
    const n = Math.ceil((s1 - s0) / 1.6), [o0, o1] = typeof o === 'number' ? [o, o] : o, v = (i: number, u: number) => { const s = s0 + ((s1 - s0) * i) / n, [x, z] = spot(w, s, o0 + ((o1 - o0) * i) / n + u), y = top(w, s); return [x, skin(k, x, z, s < 0 || s > l ? k.g.world.floor(x, z, y + 1).y : y) + 0.008, z]; };
    for (let i = 0; i < n; i++) L.quad(v(i, -0.06), v(i, 0.06), v(i + 1, 0.06), v(i + 1, -0.06), color);
  }
  L.done(true);
}
/** Between the end of a slab and the street the map leaves pits across the road. Each is closed by a strip from s0 to s1, level between the two and a
 *  hair below what lies right already. Lines go on over it: distance from the middle at both ends, and 1 for a yellow one. */
export function seams(k: Kit, w: Way, list: [s0: number, s1: number, lines: [number, number, 0 | 1][]][]) {
  const P = paving(k, 240), L = paving(k), a = w.road[0] - 0.1, b = w.road[1] + 0.1, m = Math.ceil(b - a);
  for (const [s0, s1, lines] of list) {
    const n = Math.max(2, Math.ceil((s1 - s0) / 0.6)), row = (s: number) => { const h = Array.from({ length: m + 1 }, (_, j) => { const q = [-0.3, 0, 0.3].map((d) => { const [x, z] = spot(w, s, Math.max(a + 0.6, Math.min(b - 0.6, a + ((b - a) * j) / m + d))); return skin(k, x, z, top(w, s)); }).sort((u, v) => u - v); return q[1]; }); return h; }, H = [row(s0), row(s1)];
    const y = (i: number, o: number) => { const f = Math.max(0, Math.min(m - 1e-6, ((o - a) / (b - a)) * m)), j = Math.floor(f), h = H.map((r) => r[j] + (r[j + 1] - r[j]) * (f - j)); return h[0] + ((h[1] - h[0]) * i) / n - 0.012; };
    const v = (i: number, o: number, up = 0) => { const [x, z] = spot(w, s0 + ((s1 - s0) * i) / n, o); return [x, y(i, o) + up, z]; }, at = (j: number) => a + ((b - a) * j) / m;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < m; j++) { const q = [v(i, at(j)), v(i, at(j + 1)), v(i + 1, at(j + 1)), v(i + 1, at(j))] as const; P.quad(...q, C.STREET); k.floors.quad(...q, 0.3, C.STREET); }
      for (const [o0, o1, yellow] of lines) { const o = (i: number) => o0 + ((o1 - o0) * i) / n; L.quad(v(i, o(i) - 0.06, 0.02), v(i, o(i) + 0.06, 0.02), v(i + 1, o(i + 1) + 0.06, 0.02), v(i + 1, o(i + 1) - 0.06, 0.02), yellow ? C.PAINT_YELLOW : C.PAINT_WHITE); }
    }
  }
  P.done(); L.done(true);
}
/** A parapet beside a walk that leads up to a bridge, where the bank falls away: points [along, across], the depth on their `side`. With `curb` the walk
 *  between that line and the parapet is laid level on a wall, for the survey likes to take the slope of a bank for sidewalk. */
export function guard(k: Kit, w: Way, side: 1 | -1, line: XZ[], curb?: number, rail: Rail = parapet(0xc6bda9, 0.85)) {
  const p = over(k, w), l = long(w), P = paving(k), y = (s: number, o: number) => { const [x, z] = spot(w, s, o); k.look(x, z); return k.g.world.floor(x, z, top(w, Math.max(0, Math.min(l, s))) + 1).y; }, v = (s: number, h: number, o: number) => { const [x, z] = spot(w, s, o); return [x, h, z]; };
  const cut = (step: number) => line.slice(1).flatMap((b, i) => { const a = line[i], n = Math.max(1, Math.round((b[0] - a[0]) / step)); return Array.from({ length: n }, (_, j): XZ => [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]); }).concat([line[line.length - 1]]);
  // The walk lies over the highest ledge around each point. Away from the bridge it begins as the ground does.
  const Q = cut(curb === undefined ? 2.6 : 0.9), away = Q[0][0] < l / 2 ? 0 : Q.length - 1, H = Q.map(([s, o], i) => {
    if (curb === undefined) { const h = y(s, o - side * 0.5); return [h, h]; } const h = y(s, curb + side * 0.3); if (i === away) return [h, Math.min(h, y(s, o - side * 0.4))];
    let m = h; for (const a of [-0.5, 0, 0.5]) for (const f of [0.2, 0.5, 0.8]) { const u = y(s + a, curb + (o - curb) * f); if (u > m && u < h + 0.35) m = u; } return [m, m];
  });
  if (curb !== undefined) for (let i = 0; i + 1 < Q.length; i++) {
    const [a, b] = [Q[i], Q[i + 1]], [ha, hb] = [H[i], H[i + 1]], q = [v(a[0], ha[0] + 0.012, curb), v(b[0], hb[0] + 0.012, curb), v(b[0], hb[1] + 0.012, b[1]), v(a[0], ha[1] + 0.012, a[1])] as const, dn = ([s, o]: XZ, h: number) => v(s, Math.min(h - 0.3, Math.max(-1.4, y(s, o + side * 0.5) - 0.7)), o);
    P.quad(...q, C.SIDEWALK); k.floors.quad(...q, 0.35, C.SIDEWALK); P.quad(dn(a, ha[1]), dn(b, hb[1]), q[2], q[3], C.WALL, true);
  }
  const at = (s: number) => { let i = 0; while (i < Q.length - 2 && Q[i + 1][0] < s) i++; const f = Math.min(1, Math.max(0, (s - Q[i][0]) / (Q[i + 1][0] - Q[i][0] || 1))); return H[i][1] + (H[i + 1][1] - H[i][1]) * f; }, L = cut(2.6);
  for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]], [ha, hb] = [at(a[0]), at(b[0])]; rail(p.draw, [a[0], ha, a[1]], [b[0], hb, b[1]], side, !i); p.fence(a[0], a[1], b[0], b[1], Math.min(ha, hb) - 0.6, Math.max(ha, hb) + 0.95); }
  P.done();
}
const at = (P: number[][], s: number, j: number) => { let i = 0; const up = P[P.length - 1][0] > P[0][0] ? 1 : -1; while (i < P.length - 2 && (P[i + 1][0] - s) * up < 0) i++; const [a, b] = [P[i], P[i + 1] ?? P[i]], f = Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0] || 1))); return a[j] + (b[j] - a[j]) * f; };

/** The road and its painted lines, from street to street. Beside the slabs the survey has gaps, loose curbs and strips of lawn: at each end lies one even
 *  piece that starts at the slab and widens or narrows until it meets the street's own curbs. Walls close it towards the river. */
export function pave(k: Kit, w: Way, guard: Rail = parapet(0xc6bda9, 0.85)) {
  const W = k.g.world, P = paving(k), L = paving(k), [d0, d1] = w.deck ?? [0, long(w)], ground = (s: number, o: number) => { const [x, z] = spot(w, s, o); k.look(x, z); const f = W.surface(x, z); return f.water ? -1 : f.y; }, bare = (s: number, o: number) => { const [x, z] = spot(w, s, o), f = W.surface(x, z); return f.water ? -1 : f.y - RAISE[f.cls]; };
  const COL = [0, 0.16, 0.33, 0.5, 0.67, 0.84, 1], top3 = (s: number, o: number, y: number) => { const [x, z] = spot(w, s, o); return [x, y, z]; };
  const solid = k.at(k.x, k.z, 0, 0), shut = (a: number[], b: number[], y0: number, y1: number) => { if (y1 > y0 + 0.5) solid.fence(a[0] - k.x, a[2] - k.z, b[0] - k.x, b[2] - k.z, y0, y1); }; // one cannot walk into the bank under the road
  const seen = edges(k, over(k, w), w), fenced = (s: number, o: number) => seen.some((L) => L.some(([a, b]) => Math.abs(a - s) < 0.8 && Math.abs(b - o) < 2.2));
  const heights = (w.ends ?? []).map((E, i) => {
    const t = i ? 1 : -1, s0 = i ? d1 : d0, S = [[s0 - t * LAP, w.edge[0], ...w.road, w.edge[1]], [s0, w.edge[0], ...w.road, w.edge[1]], ...E], end = S[S.length - 1][0], reach = Math.abs(end - S[0][0]), n = Math.max(3, Math.ceil(reach / 1.5)), sec = (s: number) => [1, 2, 3, 4].map((j) => at(S, s, j));
    const [, lc, rc] = sec(end), road = COL.map((c) => bare(end, lc + (rc - lc) * c)).sort((a, b) => a - b), y1 = road[3], line = (s: number) => top(w, s) + (y1 - top(w, end)) * Math.max(0, (s - s0) / (end - s0));
    // Level across, just above whatever lies there already. The last row takes the camber of the street.
    let Y = Array.from({ length: n + 1 }, (_, i) => { const s = S[0][0] + t * reach * (i / n), [, a, b] = sec(s); let y = line(s); if (i && i < n) for (const d of [-0.6, 0, 0.6]) for (const c of COL) { const h = bare(s + d, a + (b - a) * c); if (h > y && h < line(s) + 0.3) y = h; } return y; });
    for (let r = 0; r < 2; r++) Y = Y.map((y, i) => (i && i < n ? Math.max(y, (Y[i - 1] + Y[i + 1]) / 2) : y));
    const rows = Y.map((y, i) => { const s = S[0][0] + t * reach * (i / n), [lo, a, b, ro] = sec(s), O = COL.map((c) => a + (b - a) * c), f = Math.max(0, (i - n + 3) / 3), H = O.map((o) => { const h = f ? bare(s, o) : y; return y + (h < y + 0.35 && h > y - 0.9 ? (i === n ? h - y : Math.min(0, h - y) * f) : 0) + 0.018; }); return { s, O, H, lo, ro, l: 0, r: 0 }; });
    // Where another street joins from the side the road leans down to it, and the rows beside it halfway.
    for (const [j, e, y] of [[0, -1, 'lo'], [6, 1, 'ro']] as const) {
      const d = rows.map((r, i) => { const [x, z] = spot(w, r.s, r.O[j] + e * 0.8), q = W.surface(x, z), h = r.H[j] - q.y - 0.018; return i && Math.abs(r[y] - r.O[j]) < 0.4 && q.cls === C.STREET && h > 0 && h < 0.8 ? h : 0; });
      rows.forEach((r, i) => { const h = Math.max(d[i], i && i < n ? Math.max(d[i - 1], d[i + 1]) / 2 : 0); [1, 0.6, 0.25].forEach((f, q) => (r.H[j - e * q] -= h * f)); });
    }
    rows.forEach((r, i) => { const side = (o: number, h: number) => (i === n ? Math.min(h + 0.25, Math.max(h - 1.4, ground(r.s, o))) : h + CURB_H); r.l = side(r.lo, r.H[0]); r.r = side(r.ro, r.H[6]); });
    for (let i = 0; i < n; i++) {
      const A = rows[i], B = rows[i + 1], p = (r: typeof A, j: number, up = 0) => top3(r.s, r.O[j], r.H[j] + up);
      for (let j = 0; j < 6; j++) { P.quad(p(A, j), p(A, j + 1), p(B, j + 1), p(B, j), C.STREET); k.floors.quad(p(A, j), p(A, j + 1), p(B, j + 1), p(B, j), 0.35, C.STREET); }
      for (const [j, o, y] of [[0, 'lo', 'l'], [6, 'ro', 'r']] as const) {
        const e = j ? 1 : -1, walk = Math.abs(A[o] - A.O[j]) > 0.4 && Math.abs(B[o] - B.O[j]) > 0.4 ? 1 : 0, q = (r: typeof A) => (walk ? top3(r.s, r[o], r[y]) : p(r, j)), c = (r: typeof A, d: number, up: number) => top3(r.s, r.O[j] + e * d, r.H[j] + CURB_H + up);
        if (walk) { P.quad(c(A, 0, 0), c(B, 0, 0), q(B), q(A), C.SIDEWALK); k.floors.quad(c(A, 0, 0), c(B, 0, 0), q(B), q(A), 0.35, C.SIDEWALK); P.quad(p(A, j), p(B, j), c(B, 0, 0), c(A, 0, 0), C.CURB, true); P.quad(c(A, 0, 0.006), c(B, 0, 0.006), c(B, 0.16, 0.006), c(A, 0.16, 0.006), C.CURB); }
        const dn = (v: number[], s: number, o: number) => [v[0], Math.min(v[1] - 0.2, Math.max(-1.4, ground(s, o) - 0.7)), v[2]], u = q(A), v = q(B), oo = (r: typeof A) => (walk ? r[o] : r.O[j]) + e * 0.6, [a, b] = [dn(u, A.s, oo(A)), dn(v, B.s, oo(B))]; P.quad(a, b, v, u, C.WALL, true); if (Math.min(u[1] - a[1], v[1] - b[1]) > 1.4) shut(u, v, Math.min(a[1], b[1]), Math.min(u[1], v[1]) - 0.35);
      }
    }
    // Where the ground falls away beside the walk, and no railing of the slab stands there, a parapet keeps people up.
    for (const [o, y, e] of [['lo', 'l', -1], ['ro', 'r', 1]] as const) {
      const low = (r: (typeof rows)[0]) => ground(r.s, r[o] + e * 1.5) < r[y] - 1.3 && !fenced(r.s, r[o] + e * 0.2) && (r.s - s0) * t >= 0, open = rows.map(low), at = (r: (typeof rows)[0]) => [r.s, r[y], r[o] - e * 0.14];
      for (let i = 0; i < n; i++) { let j = i; while (j < n && open[j] && open[j + 1]) j++; if (Math.abs(rows[j].s - rows[i].s) > 3.2) { const p = over(k, w); for (let q = i; q < j; q++) { const [a, b] = [at(rows[q]), at(rows[q + 1])]; guard(p.draw, ...((t > 0 ? [a, b] : [b, a]) as [number[], number[]]), e, q === i); p.fence(a[0], a[2], b[0], b[2], Math.min(a[1], b[1]) - 0.6, Math.max(a[1], b[1]) + 0.95); } } i = j; } // no stumps
    }
    { const r = rows[0], q = (o: number, y: number) => top3(r.s, o, y), m = Array.from({ length: 5 }, (_, j) => r.lo + ((r.ro - r.lo) * j) / 4); for (let j = 0; j < 4; j++) { const g = (o: number) => Math.max(-1.4, Math.min(ground(r.s, o), ground(r.s - t, o)) - 0.7), h = r.H[0] - 0.3; const [a, b] = [q(m[j], Math.min(h, g(m[j]))), q(m[j + 1], Math.min(h, g(m[j + 1])))]; P.quad(a, b, q(m[j + 1], h), q(m[j], h), C.WALL, true); shut(a, b, Math.min(a[1], b[1]), h - 0.4); } } // the wall under the end of the slab
    return { t, s0: S[0][0], end, reach, n, rows };
  });
  // The slab of the map can have holes, most of all near its ends. What is open between two parts of it is closed by a strip just below its surface, which laps under it.
  { const g0 = d0 + (w.ends?.[0].length ? LAP - 0.2 : 0), g1 = d1 - (w.ends?.[1].length ? LAP - 0.2 : 0), n = Math.max(1, Math.round(g1 - g0)), C0 = 0.2, m = Math.ceil((w.edge[1] - w.edge[0]) / C0);
    for (let i = 0; i < n; i++) {
      const A = g0 + ((g1 - g0) * i) / n, B = g0 + ((g1 - g0) * (i + 1)) / n, S = [A + 0.02, (A + B) / 2, B - 0.02], T = top(w, (A + B) / 2);
      // Per strip across: -1 the map is not here yet, 0 open, else the kind of ground, and 0 wins.
      const kind = Array.from({ length: m }, (_, j) => { const o = Math.min(w.edge[1] - 0.05, w.edge[0] + (j + 0.5) * C0); let q = -1; for (const s of S) { const [x, z] = spot(w, s, o); k.look(x, z); const D = W.chunkAt(x, z); if (!D) return -1; let c = 0; D.decks?.each(x, z, (h, _t, e) => { if (Math.abs(h - T) < 0.6) c = e || C.STREET; }); if (!c) { const f = W.surface(x, z); if (!f.water && Math.abs(f.y - T) < 0.35) c = f.cls || C.STREET; } if (!c) return 0; q = c; } return q; });
      for (let j = 0; j < m; j++) {
        if (kind[j]) continue; let e = j; while (e + 1 < m && !kind[e + 1]) e++;
        const l = kind[j - 1] ?? 0, r = kind[e + 1] ?? 0, walk = l === C.SIDEWALK && r === C.SIDEWALK, up = (walk ? CURB_H : 0) - 0.012, a = Math.max(w.edge[0], w.edge[0] + j * C0 - 0.25), b = Math.min(w.edge[1], w.edge[0] + (e + 1) * C0 + 0.25), v = (s: number, o: number) => top3(s, o, top(w, s) + up);
        if (j && e < m - 1 && (e - j + 1) * C0 > 0.3) { const c = walk ? C.SIDEWALK : C.STREET, q = [v(A, a), v(A, b), v(B, b), v(B, a)] as const; P.quad(...q, c, true); k.floors.quad(...(q as unknown as [never, never, never, never]), 0.35, c); }
        j = e;
      }
    } }
  // Height of the road under a line: the approach, else the slab as it is drawn.
  const road = (s: number, o: number) => {
    for (const { t, s0, end, reach, n, rows } of heights) if ((s - s0) * t >= 0 && (end - s) * t >= 0) { const f = Math.min(n - 1e-6, (Math.abs(s - s0) / reach) * n), i = Math.floor(f), h = (r: (typeof rows)[0]) => { const c = Math.min(5.999, Math.max(0, ((o - r.O[0]) / (r.O[6] - r.O[0])) * 6)), j = Math.floor(c); return r.H[j] + (r.H[j + 1] - r.H[j]) * (c - j); }; return h(rows[i]) + (h(rows[i + 1]) - h(rows[i])) * (f - i); }
    const [x, z] = spot(w, s, o), T = top(w, s); let y: number | undefined; W.chunkAt(x, z)?.decks?.each(x, z, (h) => { if (Math.abs(h - T) < 0.5 && !(h < y!)) y = h; }); const b = bare(s, o); return Math.max(y ?? T, Math.abs(b - T) < 0.3 ? b : -9);
  };
  for (const { at: V, kind, gap = 0.28 } of w.lines ?? []) for (const [d, dash] of kind === 'double' ? [[-0.15, 0], [0.15, 0]] : kind === 'turn' ? [[0, 0], [gap, 1]] : [[0, kind === 'dash' ? 1 : 0]]) {
    const col = kind === 'double' || kind === 'turn' ? C.PAINT_YELLOW : C.PAINT_WHITE, [s0, s1] = [V[0][0], V[V.length - 1][0]], [on, all] = dash ? [3, 9] : [1.6, 1.6];
    for (let s = s0; s < s1 - 0.05; s += all) { const e = Math.min(s1, s + on), v = (s: number, u: number) => { const o = at(V, s, 1) + d + u; return top3(s, o, road(s, o) + 0.008); }; if (dash) { const m = (s + e) / 2; L.quad(v(s, -0.06), v(s, 0.06), v(m, 0.06), v(m, -0.06), col); L.quad(v(m, -0.06), v(m, 0.06), v(e, 0.06), v(e, -0.06), col); } else L.quad(v(s, -0.06), v(s, 0.06), v(e, 0.06), v(e, -0.06), col); }
  }
  P.done(); L.done(true);
}
