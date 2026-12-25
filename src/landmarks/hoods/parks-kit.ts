import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import type { Kit, Place } from '../exteriors/kit';
import { lay } from '../ground';
import { chute, deck, slide, spring, steps, swings, web } from './parks-play';

export type XZ = [number, number];
const { cos, max, min, PI, sin } = Math, STEEL = 0x9aa2a4, G = M.GLOSS;

/** What lies on the ground of a playground, as classes of the map: rubber in five colors, wood chips, concrete. */
/** Not a surface: takes a pool of the map away that is only wet concrete. */
export const DRY = -1;
export const BLUE = C.COURT, GREEN = C.PLAYGROUND, RED = C.TRACK, TAN = C.INFIELD, GREY = C.TRAIL, CHIPS = C.DIRT, SLAB = C.SIDEWALK, CREAM = C.PATH, TURF = C.PITCH;

/** A line of few points becomes a round one through all of them. `n` points between two. */
export function round(R: XZ[], n = 3): XZ[] {
  const m = R.length, q: XZ[] = [];
  for (let i = 0; i < m; i++) { const [a, b, c, d] = [R[(i + m - 1) % m], R[i], R[(i + 1) % m], R[(i + 2) % m]]; for (let j = 0; j < n; j++) { const t = j / n, f = (e: 0 | 1) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3); q.push([f(0), f(1)]); } }
  return q;
}
export const oval = (x: number, z: number, rx: number, rz = rx, a = 0, n = 20): XZ[] => Array.from({ length: n }, (_, i) => { const t = (i / n) * PI * 2, u = cos(t) * rx, v = sin(t) * rz; return [x + u * cos(a) + v * sin(a), z - u * sin(a) + v * cos(a)]; });
/** Outline of a path `w` metres wide along points of the world. */
export function band(L: XZ[], w: number, n = 2): XZ[] {
  const P: XZ[] = []; for (let i = 0; i + 1 < L.length; i++) { const [a, b, c, d] = [L[max(0, i - 1)], L[i], L[i + 1], L[min(L.length - 1, i + 2)]]; for (let j = 0; j < n; j++) { const t = j / n, f = (e: 0 | 1) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3); P.push([f(0), f(1)]); } } P.push(L[L.length - 1]);
  const side = (s: number): XZ[] => P.map(([x, z], i) => { const a = P[max(0, i - 1)], b = P[min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - ((b[1] - a[1]) / l) * s * (w / 2), z + ((b[0] - a[0]) / l) * s * (w / 2)]; }); return [...side(1), ...side(-1).reverse()];
}
export const rect = (x0: number, z0: number, x1: number, z1: number): XZ[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** Ground of a place: first everything inside `old` turns to `base`, where the map has another shape, then the sheets one after the other. Shrubs, small plants and fences by rule keep out of `old`. */
export function sheets(g: Game, old: XZ[] | null, base: number, list: [look: number, ring: XZ[], feel?: number][]) {
  if (old) {
    // A little wider than traced, so that nothing of the older outline is left along the edge.
    const mx = old.reduce((s, q) => s + q[0], 0) / old.length, mz = old.reduce((s, q) => s + q[1], 0) / old.length, wide: XZ[] = old.map(([x, z]) => { const l = Math.hypot(x - mx, z - mz) || 1; return [x + ((x - mx) / l) * 6, z + ((z - mz) / l) * 6]; });
    g.world.clearing(old, { trees: false, furniture: false, cars: false, plants: true }); lay(g, wide, base, base, [C.PLAYGROUND, C.INFIELD, C.SAND, C.DIRT]);
  }
  for (const [look, ring, feel] of list) if (look === DRY) lay(g, ring, C.SIDEWALK, C.PAVED, [C.POOL]); else lay(g, ring, look, feel ?? (look === SLAB || look === CREAM || look === GREY ? C.PAVED : C.PLAYGROUND));
}
/** Bare infield of a diamond, the round one of the city's parks: grass where the map had its own shape before. */
export function infield(g: Game, old: XZ[] | null, ring: XZ[], look: number = C.INFIELD) { if (old) lay(g, old, C.PITCH, C.PITCH, [C.INFIELD, C.SAND, C.DIRT]); lay(g, ring, look, C.INFIELD); }

/** Low curb of concrete around rubber or wood chips. */
export function rim(k: Kit, R: XZ[], o: { closed?: boolean; w?: number; up?: number; color?: number } = {}) {
  const { closed = true, w = 0.2, up = 0.06, color = 0xcfcabd } = o, p = k.at(R[0][0], R[0][1]), at = ([X, Z]: XZ) => { const [x, , z] = p.local(X, 0, Z); return [x, p.under(x, z) + up, z]; }, Q = R.map(at);
  for (let i = 0; i + (closed ? 0 : 1) < R.length; i++) p.draw.beam(Q[i], Q[(i + 1) % R.length], w, color, M.CONCRETE);
}
/** Wall to sit on, along world points. */
export function seatwall(k: Kit, R: XZ[], o: { h?: number; w?: number; color?: number; code?: number; closed?: boolean } = {}) {
  const { h = 0.45, w = 0.42, color = 0xc6c0b2, code = M.CONCRETE } = o, L = o.closed ? [...R, R[0]] : R;
  for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), p = k.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0])); p.box(0, h / 2 - 0.1, 0, l + w * 0.5, h + 0.2, w, color, code, 'b'); }
}
/** Six-sided roof on one mast or over a deck. */
export const hood = (p: Place, x: number, z: number, y: number, r: number, color: number, rise = 0.75) => { p.draw.cyl(x, z, y, y + rise, r, 0.12, 6, color, G); p.draw.cyl(x, z, y - 0.06, y, r, r, 6, color, G); };

export interface Combo { post: number; roof?: number | [number | null, number | null]; slide: number; tube?: number; panel?: number; h?: number; decks?: 1 | 2 | 3; hex?: boolean; net?: boolean }
/** Climbing towers along x: one, two or three decks with a bridge between them, steps on the side of -z, slides at both ends, a net. */
export function combo(k: Kit, x: number, z: number, a: number, o: Combo) {
  const p = k.at(x, z, a), n = o.decks ?? 2, h = o.h ?? 1.6, R = Array.isArray(o.roof) ? o.roof : [o.roof ?? null, o.roof ?? null], X = n === 1 ? [0] : n === 2 ? [-2.3, 2.3] : [-4, 0, 4], H = X.map((_, i) => (n === 1 ? h : i === 0 ? h + 0.25 : i === n - 1 ? h : h - 0.2)), last = n - 1;
  (k.root.userData.towers ??= []).push([x, z, a, X[last], H[last]]);
  X.forEach((u, i) => { const c = i === 0 ? R[0] : i === last ? R[1] : null, sq = c !== null && !o.hex; deck(p, u, 0, H[i], 1.5, { post: o.post, ...(sq ? { roof: c } : {}), panel: o.panel, open: `${i > 0 || o.net ? 'w' : ''}${i < last || i === last ? 'e' : ''}${i === last ? 'n' : ''}${i === 0 && (n > 1 || o.tube !== undefined) ? 's' : ''}` }); if (c !== null && o.hex) { const y = p.under(u, 0) + H[i]; for (const s of [1, -1]) p.draw.beam([u + s * 0.75, y + 0.9, 0], [u + s * 0.75, y + 2.15, 0], 0.09, o.post, G); hood(p, u, 0, y + 2.1, 1.35, c); } });
  for (let i = 0; i < last; i++) { const u0 = X[i] + 0.75, u1 = X[i + 1] - 0.75, y0 = p.under(X[i], 0) + H[i], y1 = p.under(X[i + 1], 0) + H[i + 1], A = p.world(u0 - 0.05, y0 - 0.02, 0), B = p.world(u1 + 0.05, y1 - 0.02, 0), m = 7; p.floors.ramp(A[0], A[1], A[2], B[0], B[1], B[2], 0.95, 0.12, C.PAVED); for (let j = 0; j < m; j++) { const t = (j + 0.5) / m; p.draw.box(u0 + (u1 - u0) * t, y0 + (y1 - y0) * t - 0.05, 0, ((u1 - u0) / m) * 0.86, 0.06, 0.95, 0x6b6f6c, M.CHECKER, 'b'); } for (const s of [0.5, -0.5]) p.rail(u0, y0, s, u1, y1, s, 0.88, o.post); }
  steps(p, X[last], -0.75, PI / 2, H[last], o.post); slide(p, X[last] + 0.75, 0, 0, H[last], o.slide);
  if (n > 1 || o.tube !== undefined) { if (o.tube !== undefined) chute(p, X[0], 0.75, -PI / 2, H[0], o.tube); else slide(p, X[0], 0.75, -PI / 2, H[0], o.slide); }
  if (o.net) { const u = X[0] - 0.75, y = p.under(u - 1.2, 0), q = (s: number, t: number) => [u - 1.3 * (1 - t), y + 0.1 + (H[0] - 0.1) * t, (s - 0.5) * 1.6]; for (let i = 0; i <= 4; i++) { p.draw.beam(q(i / 4, 0), q(i / 4, 1), 0.035, 0x2f3b45); p.draw.beam(q(0, i / 4), q(1, i / 4), 0.035, 0x2f3b45); } p.floors.quad(p.world(...(q(0, 0) as [number, number, number])), p.world(...(q(1, 0) as [number, number, number])), p.world(...(q(1, 1) as [number, number, number])), p.world(...(q(0, 1) as [number, number, number])), 0.1); }
}
/** Dome of bars to climb on. */
export function dome(p: Place, x: number, z: number, r: number, color: number, rope = false) {
  const y = p.under(x, z), D = p.draw, n = 7, at = (i: number, j: number): number[] => { const e = (j / 3) * (PI / 2) * 0.94, a = ((i + (j % 2) * 0.5) / n) * PI * 2; return [x + cos(a) * cos(e) * r, y + sin(e) * r * 0.8, z + sin(a) * cos(e) * r]; }, w = rope ? 0.035 : 0.05;
  for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) { D.beam(at(i, j), at(i, j + 1), w, color, G); D.beam(at(i + (j % 2 ? 1 : 0), j), at(i + (j % 2 ? 0 : -1), j + 1), w, color, G); if (j) D.beam(at(i, j), at(i + 1, j), w, color, G); } }
  p.block(oval(0, 0, r * 0.5, r * 0.5, 0, 8).map(([u, v]) => [x + u, z + v]), y, y + r * 0.72);
}
/** High arch with ropes under it, the newer sort of climbing frame. `l` metres along x. */
export function arch(p: Place, x: number, z: number, a: number, l: number, h: number, color: number, rope = 0x2f3b45) {
  p.frame(x, p.under(x, z), z, a); const D = p.draw, P = (t: number): number[] => [-l / 2 + l * t, sin(t * PI) * h, 0]; for (const s of [1, -1]) D.tube(Array.from({ length: 9 }, (_, i) => { const q = P(i / 8); return [q[0], q[1] - (i % 8 ? 0 : 0.1), s * (0.9 - 0.35 * sin((i / 8) * PI))]; }), Array(9).fill(0.07), 6, color, G);
  for (let i = 1; i < 8; i++) { const q = P(i / 8), e = 0.9 - 0.35 * sin((i / 8) * PI); D.beam([q[0], q[1], -e], [q[0], q[1], e], 0.035, rope); D.beam([q[0], q[1], 0], [q[0] * 0.75, 0.1, 0], 0.03, rope); } for (const s of [1, -1]) p.bump((s * l) / 2 - 0.15, (s * l) / 2 + 0.15, -1, 1, 0, 1); p.frame();
}
/** Shade of cloth between four masts, two corners higher than the others. */
export function sail(p: Place, x: number, z: number, a: number, w: number, d: number, h: number, color: number) {
  p.frame(x, 0, z, a); const c = cos(a), s = sin(a), q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v], i) => [(u * w) / 2, p.under(x + ((u * w) / 2) * c + ((v * d) / 2) * s, z - ((u * w) / 2) * s + ((v * d) / 2) * c) + h + (i % 2 ? 0.9 : 0), (v * d) / 2]), m = [0, (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4 - 0.25, 0], e = (i: number, j: number) => [(q[i][0] + q[j][0]) * 0.42, (q[i][1] + q[j][1]) / 2 - 0.12, (q[i][2] + q[j][2]) * 0.42];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; p.draw.cyl(q[i][0], q[i][2], q[i][1] - h - 1.2, q[i][1] + 0.12, 0.08, 0.07, 7, 0x5a6266, G); p.bump(q[i][0] - 0.08, q[i][0] + 0.08, q[i][2] - 0.08, q[i][2] + 0.08, 0, 3); p.thin.quad(q[i], e(i, j), m, m, color, M.FABRIC); p.thin.quad(e(i, j), q[j], m, m, color, M.FABRIC); } p.frame();
}
/** Mound of rubber one can run over, `h` metres high. */
export function hill(k: Kit, x: number, z: number, rx: number, rz: number, a: number, h: number, color: number) {
  const p = k.at(x, z, a), n = 12, V = (i: number, t: number): [number, number, number] => { const e = (i / n) * PI * 2, u = cos(e) * rx * t, v = sin(e) * rz * t; return [u, p.under(u, v) * (1 - (1 - t) * 0.5) + 0.03 + h * (t > 0.99 ? 0 : t > 0.6 ? 0.55 : 0.97), v]; };
  for (const [t, u] of [[1, 0.68], [0.68, 0.3]]) for (let i = 0; i < n; i++) { const q = [V(i + 1, t), V(i, t), V(i, u), V(i + 1, u)]; p.draw.quad(q[0], q[1], q[2], q[3], color, M.CONCRETE, true); p.floors.quad(p.world(...q[0]), p.world(...q[1]), p.world(...q[2]), p.world(...q[3]), 0.3, C.PLAYGROUND); }
  const top: [number, number, number] = [0, p.under(0, 0) + 0.03 + h, 0]; for (let i = 0; i < n; i++) { p.draw.quad(V(i + 1, 0.3), V(i, 0.3), top, top, color, M.CONCRETE, true); p.floors.quad(p.world(...V(i + 1, 0.3)), p.world(...V(i, 0.3)), p.world(...top), p.world(...top), 0.3, C.PLAYGROUND); }
}
export function seesaw(p: Place, x: number, z: number, a: number, color: number, l = 3) { p.frame(x, p.under(x, z), z, a); const D = p.draw; D.box(0, 0.22, 0, 0.3, 0.5, 0.3, 0x4b5154, G); D.beam([-l / 2, 0.32, 0], [l / 2, 0.68, 0], 0.13, color, G); for (const s of [1, -1]) { D.box((s * l) / 2, 0.55 + s * 0.19, 0, 0.36, 0.06, 0.34, 0x24282b); D.beam([s * (l / 2 - 0.3), 0.5 + s * 0.15, -0.2], [s * (l / 2 - 0.3), 0.85 + s * 0.15, 0.2], 0.04, STEEL); } p.bump(-l / 2, l / 2, -0.12, 0.12, 0, 0.6); p.frame(); }
/** Round steps of rubber or logs, each [x, z, height]. */
export function stones(p: Place, Q: [number, number, number][], color: number, r = 0.26, code: number = M.CONCRETE) { for (const [x, z, h] of Q) { const y = p.under(x, z); p.draw.cyl(x, z, y - 0.1, y + h, r, r * 0.94, 8, color, code); p.block(oval(x, z, r, r, 0, 6), y - 0.1, y + h); } }
export const boulder = (k: Kit, x: number, z: number, r: number, h: number, a = 0, color = 0xb3a88f) => { const p = k.at(x, z, a); p.draw.ball(0, h * 0.2, 0, r, h * 0.8, r * 0.7, 7, color, M.ROCK); p.block([[-r * 0.65, -r * 0.45], [r * 0.65, -r * 0.45], [r * 0.65, r * 0.45], [-r * 0.65, r * 0.45]], -0.2, h * 0.85); };
/** Little house to hide in, open to +x. */
export function playhouse(p: Place, x: number, z: number, a: number, wall: number, roof: number) { p.frame(x, p.under(x, z), z, a); const D = p.draw; for (const s of [1, -1]) { D.box(0, 0.65, s * 0.7, 1.3, 1.3, 0.08, wall, M.BOARDS); D.quad([-0.8, 1.2, s * 0.95], [0.8, 1.2, s * 0.95], [0.8, 1.95, 0], [-0.8, 1.95, 0], roof, G, true); } D.box(-0.62, 0.85, 0, 0.08, 1.7, 1.4, wall, M.BOARDS); D.box(-0.2, 0.36, 0, 0.8, 0.07, 1.3, wall, M.BOARDS); p.bump(-0.7, -0.55, -0.7, 0.7, 0, 1.8); for (const s of [1, -1]) p.bump(-0.65, 0.65, s * 0.7 - 0.05, s * 0.7 + 0.05, 0, 1.8); p.frame(); }

/** Short names for the pieces that stand free: place and turn in the world. */
export const swing = (k: Kit, x: number, z: number, a: number, n: number, color: number, cups = 0) => swings(k.at(x, z, a), 0, 0, 0, n, color, cups);
export const net = (k: Kit, x: number, z: number, r: number, h: number, mast: number, rope?: number) => web(k.at(x, z), 0, 0, r, h, mast, rope);
export const springs = (k: Kit, list: [x: number, z: number, a: number, color: number][]) => { for (const [x, z, a, c] of list) spring(k.at(x, z), 0, 0, a, c); };
