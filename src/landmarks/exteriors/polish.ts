import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { around, core, foot, pier, rect, sides, span } from './churches';
import { clocks, dial } from './clock';
import { person } from './figures';
import { box, label, railing, SERIF, write, type Kit, type Place } from './kit';
import { band, bar, cross, pitched, roofed, square, stage } from './roofs';
import { light, rose, sash } from './windows';

/** The four churches of Wicker Park, Bucktown and Pulaski Park, drawn after photographs of them. */
const B = M.BRICK, CUT = M.CONCRETE, G = M.GLOSS, ROOF = M.SHINGLE, SLATE = 0x59636b, BRONZE = 0x4b4139, GOLD = 0xc9a24a, DARK = 0x20262b, Q = Math.PI / 2;

/** Origin (front door), ground height and turn of each church. +x points out of the front. */
const AT = {
  kostka: [-1038.1, 5.1, 1559.85, Math.PI + 0.0203], trinity: [-1055, 5, 1962.8, -0.01], orthodox: [-2653.9, 6.2, 1996.6, Math.PI + 0.0325], angels: [-1798, 5.75, 472.3, 0.027],
} as const;
type Name = keyof typeof AT;
const site = (k: Kit, n: Name) => { const [x, y, z, a] = AT[n]; return k.at(x, z, a, y); };

// ------------------------------------------------------------ pieces ----
/** Part of a flat ring on a wall that faces +x, `d` proud of it: from angle a0 to a1, 0 at the right (+z), a quarter turn at the top. */
export function arc(D: Shape, x: number, y: number, z: number, r0: number, r1: number, d: number, color: number, code = 0, a0 = 0, a1 = Math.PI, n = 14) {
  const P = (u: number, r: number, a: number) => [x + u, y + Math.sin(a) * r, z + Math.cos(a) * r];
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / n, b = a0 + ((a1 - a0) * (i + 1)) / n;
    D.quad(P(d, r1, a), P(d, r0, a), P(d, r0, b), P(d, r1, b), color, code);
    D.quad(P(0, r1, a), P(d, r1, a), P(d, r1, b), P(0, r1, b), color, code); D.quad(P(d, r0, a), P(0, r0, a), P(0, r0, b), P(d, r0, b), color, code);
  }
}
/** Round window with stone tracery: a cross of bars and a small ring in each corner. */
function wheel(D: Shape, x: number, y: number, z: number, r: number, trim: number, o: { rings?: number; ring?: number } = {}) {
  const { rings = 4, ring = r * 0.2 } = o, tones = [0x2b435d, 0x36536f, 0x28443b, 0x604b24];
  D.disc(x + 0.03, y, z, r, 24, 0x22303f, M.TAIL); arc(D, x, y, z, r, r + ring, 0.24, trim, CUT, 0, Math.PI * 2, 24);
  if (rings === 4) { for (const u of [-0.32, 0.32]) { const l = r * Math.sqrt(1 - u * u) * 2; D.box(x + 0.09, y + u * r, z, 0.1, r * 0.07, l, trim, 0, 'k'); D.box(x + 0.09, y, z + u * r, 0.1, l, r * 0.07, trim, 0, 'k'); } arc(D, x, y, z, r * 0.24, r * 0.32, 0.16, trim, 0, 0, Math.PI * 2, 12); }
  else arc(D, x, y, z, r * 0.44, r * 0.53, 0.16, trim, 0, 0, Math.PI * 2, 16);
  D.disc(x + 0.06, y, z, r * 0.24, 12, 0x604b24, M.TAIL);
  for (let i = 0; i < rings; i++) { const a = ((i + 0.5) / rings) * Math.PI * 2, q = rings === 4 ? r * 0.68 : r * 0.76, s = rings === 4 ? r * 0.19 : (r * 2.05) / rings, c = [y + Math.sin(a) * q, z + Math.cos(a) * q]; D.disc(x + 0.06, c[0], c[1], s, 10, tones[i % 4], M.TAIL); arc(D, x, c[0], c[1], s, s * 1.3, 0.14, trim, 0, 0, Math.PI * 2, 10); }
}
/** Bell opening: a dark arch in a broad stone surround, with a column in the middle and a ring over it. */
function bells(D: Shape, x: number, y: number, w: number, h: number, trim: number, o: { louvers?: boolean; z?: number } = {}) {
  const r = w / 2, s = y + h - r, z = o.z ?? 0;
  light(D, x, y, z, w, h, { trim, plain: DARK }); arc(D, x, s, z, r, r + 0.42, 0.26, trim, CUT); for (const e of [1, -1]) D.box(x + 0.13, y + (s - y) / 2, z + e * (r + 0.21), 0.26, s - y, 0.42, trim, CUT, 'kb');
  D.box(x + 0.12, y + (s - y) / 2, z, 0.16, s - y, 0.2, trim, 0, 'k'); D.box(x + 0.12, s, z, 0.18, 0.16, w, trim, 0, 'k'); arc(D, x, s + r * 0.45, z, r * 0.2, r * 0.34, 0.18, trim, 0, 0, Math.PI * 2, 10);
  if (o.louvers) for (let i = 1; i < 7; i++) D.box(x + 0.09, y + ((s - y) * i) / 7, z, 0.1, 0.1, w - 0.1, 0x6b5f50, 0, 'k');
  D.box(x + 0.16, y - 0.14, z, 0.34, 0.28, w + 1.1, trim, CUT, 'k');
}
/** Blocks along the top of a square tower: a corner piece and `n` between two corners. */
function merlons(S: Shape, x: number, z: number, half: number, y: number, h: number, n: number, w: number, color: number, code: number = CUT) {
  for (let i = 0; i < 4; i++) { const c = Math.cos(i * Q), s = Math.sin(i * Q); for (let j = 0; j <= n; j++) { const u = -half + (2 * half * j) / (n + 1); S.box(x + c * half - s * u, y + h / 2, z + s * half + c * u, w, j ? h * 0.7 : h, w, color, code, 'b'); } }
}
/** Pinnacle: a square shaft with a pointed cap. */
const pin = (S: Shape, x: number, z: number, y: number, h: number, w: number, color: number) => { S.box(x, y + h * 0.3, z, w, h * 0.6, w, color, CUT, 'b'); S.box(x, y + h * 0.6, z, w * 1.35, w * 0.3, w * 1.35, color, CUT); square(S, x, z, y + h * 0.62, y + h, w * 0.5, 0.04, color, CUT); };
/** Stone urn on a parapet. */
const urn = (S: Shape, x: number, z: number, y: number, s: number, color: number) => { S.box(x, y + s * 0.2, z, s * 0.7, s * 0.4, s * 0.7, color, CUT, 'b'); S.tube([[x, y + s * 0.4, z], [x, y + s * 0.7, z], [x, y + s * 1.2, z], [x, y + s * 1.45, z], [x, y + s * 1.8, z]], [s * 0.14, s * 0.36, s * 0.4, s * 0.16, s * 0.05], 8, color, CUT); };
/** Balustrade facing +x between z0 and z1. */
function balusters(D: Shape, x: number, z0: number, z1: number, y: number, h: number, color: number) {
  const n = Math.max(2, Math.round((z1 - z0) / 0.55)); D.box(x, y + 0.08, (z0 + z1) / 2, 0.36, 0.16, z1 - z0, color, CUT); D.box(x, y + h - 0.09, (z0 + z1) / 2, 0.42, 0.18, z1 - z0, color, CUT);
  for (let i = 0; i < n; i++) D.box(x, y + h / 2, z0 + ((z1 - z0) * (i + 0.5)) / n, 0.16, h - 0.3, 0.2, color, 0, 'tb');
}
/** Steps up to a porch, from x0 (top, height y) out to x1 (street, height y1) and `w` wide, walked as one slope, with cheeks and rails. */
function steps(p: Place, x0: number, x1: number, y: number, y1: number, w: number, color: number, rails: number[] = [], cheeks = true) {
  const D = p.draw, n = Math.round((y - y1) / 0.17), t = (x1 - x0) / n, h = (y - y1) / n;
  for (let i = 0; i < n; i++) { const top = y - h * (i + 0.5) + h / 2; D.box(x0 + t * (i + 0.5), (top + y1 - 0.5) / 2, 0, t + 0.01, top - y1 + 0.5, w, color, CUT, 'kb'); }
  p.floors.quad(p.world(x0, y, -w / 2), p.world(x1, y1 + 0.02, -w / 2), p.world(x1, y1 + 0.02, w / 2), p.world(x0, y, w / 2), 0.6);
  if (cheeks) for (const s of [1, -1]) p.box((x0 + x1) / 2 - 0.1, (y + y1 - 0.4) / 2, s * (w / 2 + 0.35), x1 - x0 - 0.2, y - y1 + 0.8, 0.7, color, CUT, 'b');
  for (const z of rails) { for (const f of [0.03, 0.5, 0.97]) { const X = x0 + (x1 - x0) * f, Y = y + (y1 - y) * f; D.beam([X, Y - 0.1, z], [X, Y + 0.95, z], 0.06, 0x2a2624, G); } for (const u of [0.5, 0.95]) D.beam([x0 + 0.1, y + u, z], [x1 - 0.1, y1 + u, z], 0.05, 0x2a2624, G); p.fence(x0, z, x1, z, y1, y + 1); }
}
/** Eaves that rise to a point over the middle of each side, as the carpenters' roofs of the Russian north do, and the tent roof on them. */
function peaked(S: Shape, x: number, z: number, r: number, y: number, lift: number, top: number, rt: number, over: number, roof: number, trim: number, wall: number) {
  const n = 8, t = Math.PI / 8, P = (a: number, q: number, h: number) => [x + Math.cos(a) * q, h, z + Math.sin(a) * q], cs = Math.cos(t);
  for (let i = 0; i < n; i++) {
    const a = t + (i / n) * Math.PI * 2, b = a + Math.PI / 4, m = (a + b) / 2, R = r + over, A = P(a, R, y - 0.1), C = P(b, R, y - 0.1), E = P(m, R * cs, y + lift), a1 = P(a, rt, top), b1 = P(b, rt, top), dn = (q: number[]) => [q[0], q[1] - 0.34, q[2]];
    // Roof over each half of the side, then the board along the eaves and the wall under the point.
    S.quad(E, A, a1, a1, roof, ROOF, true); S.quad(C, E, b1, b1, roof, ROOF, true); S.quad(E, a1, b1, b1, roof, ROOF, true);
    S.quad(dn(E), dn(A), A, E, trim, 0, true); S.quad(dn(C), dn(E), E, C, trim, 0, true);
    const w0 = P(a, r, y - 0.5), w1 = P(b, r, y - 0.5), wm = P(m, r * cs, y + lift - 0.34); S.quad(w1, w0, wm, wm, wall, CUT, true);
    S.quad(P(a, r, y - 0.4), dn(A), dn(E), wm, trim, 0, true); S.quad(dn(C), P(b, r, y - 0.4), wm, dn(E), trim, 0, true);
    S.beam(P(a, R * 0.96, y), a1, 0.13, trim); // the hips are boards too
  }
}
/** Window under a small pointed hood of painted wood. */
function hooded(D: Shape, x: number, y: number, z: number, w: number, h: number, trim: number, n = 2, m = 4) {
  D.box(x + 0.03, y + h / 2, z, 0.06, h, w, 0x2b343b, M.WINDOW, 'k');
  for (const s of [1, -1]) { D.box(x + 0.1, y + h / 2, z + s * (w / 2 + 0.1), 0.2, h, 0.22, trim, 0, 'k'); const a = [x + 0.2, y + h - 0.05, z + s * (w / 2 + 0.42)], b = [x + 0.2, y + h + w * 0.42 + 0.3, z]; D.beam(a, b, 0.24, trim); }
  D.quad([x + 0.04, y + h, z + w / 2], [x + 0.04, y + h, z - w / 2], [x + 0.04, y + h + w * 0.42, z], [x + 0.04, y + h + w * 0.42, z], 0x2b343b, M.GLASS);
  D.box(x + 0.12, y - 0.1, z, 0.28, 0.2, w + 0.6, trim, 0, 'k'); for (let i = 1; i < n; i++) D.box(x + 0.08, y + h / 2, z - w / 2 + (w * i) / n, 0.08, h, 0.09, trim, 0, 'k'); for (let i = 1; i <= m; i++) D.box(x + 0.08, y + (h * i) / m, z, 0.08, 0.08, w, trim, 0, 'k');
}

// ------------------------------------------------- seen from everywhere ----
/** Towers and domes, in world coordinates, which show from far beyond the detailed blocks. */
export function polishSteeples(S: Shape) {
  const at = (n: Name) => { const [x, y, z, a] = AT[n]; S.at(x, y, z, a); };
  at('kostka');
  { // Two towers. Lightning took the cupola of the south one, so it ends in its battlements.
    const b = 0xc3a67c, st = 0xe3dac5, X = -3.8;
    for (const s of [1, -1]) {
      const z = s * 8.85; S.box(X, 20.6, z, 7.2, 21, 7, b, B, 'tb'); S.box(X, 31.2, z, 7.9, 0.5, 7.7, st, CUT); S.box(X, 32, z, 7.3, 1.2, 7.1, b, B, 'b'); S.box(X, 32.7, z, 7.7, 0.3, 7.5, st, CUT, 'b'); merlons(S, X, z, 3.5, 32.8, 1.1, 5, 0.62, st);
      for (const i of [1, -1]) for (const j of [1, -1]) { S.box(X + i * 3.55, 30.6, z + j * 3.45, 0.95, 3.6, 0.95, st, CUT); S.box(X + i * 3.55, 28.9, z + j * 3.45, 0.7, 0.9, 0.7, st, CUT); }
    }
    const z = 8.85, t = Math.PI / 8;
    S.box(X, 34, z, 6, 2.2, 6, BRONZE, 0, 'b'); for (let i = 0; i < 4; i++) { const c = Math.cos(i * Q), s = Math.sin(i * Q), o = (u: number, y: number, v: number) => [X + c * u + s * v, y, z - s * u + c * v]; for (let e = 0; e < 8; e++) { const a = (e / 8) * Math.PI, g = ((e + 1) / 8) * Math.PI, R = 2.2; S.quad(o(3.05, 34, 0), o(3.05, 34, 0), o(3.05, 34 + Math.sin(a) * R, Math.cos(a) * R), o(3.05, 34 + Math.sin(g) * R, Math.cos(g) * R), BRONZE, 0, true); S.quad(o(3.2, 34 + Math.sin(a) * R, Math.cos(a) * R), o(1.6, 34 + Math.sin(a) * R, Math.cos(a) * R), o(1.6, 34 + Math.sin(g) * R, Math.cos(g) * R), o(3.2, 34 + Math.sin(g) * R, Math.cos(g) * R), 0x5d5249, 0, true); } }
    stage(S, X, z, 35, 37, 3, 2.3, 8, BRONZE, 0, { turn: t, cap: true }); for (let i = 0; i < 8; i++) { const a = t + (i / 8) * Math.PI * 2; bar(S, [X + Math.cos(a) * 2.05, 36.8, z + Math.sin(a) * 2.05], [X + Math.cos(a) * 2, 41, z + Math.sin(a) * 2], 0.52, BRONZE); }
    stage(S, X, z, 37, 40.6, 1.1, 1.1, 8, 0x2a2521, 0, { turn: t }); stage(S, X, z, 40.4, 41.3, 2.35, 2.35, 8, BRONZE, 0, { turn: t }); stage(S, X, z, 41.3, 41.6, 2.6, 2.6, 8, 0x5d5249, 0, { turn: t }); stage(S, X, z, 41.6, 44.4, 2.3, 1.5, 8, BRONZE, G, { turn: t }); stage(S, X, z, 44.4, 45.4, 1.5, 0.75, 8, BRONZE, G, { turn: t }); stage(S, X, z, 45.4, 47, 0.62, 0.62, 8, 0x2a2521, 0, { turn: t }); stage(S, X, z, 47, 48.1, 0.95, 0.1, 8, BRONZE, G, { turn: t }); cross(S, X, z, 48, 1.7, BRONZE, 0, Q);
  }
  at('trinity');
  { // Square belfry, open octagon, bronze dome with round eyes.
    const b = 0xbca88a, st = 0xd8cdb4, X = -3.9, t = Math.PI / 8;
    for (const s of [1, -1]) {
      const z = s > 0 ? 13.9 : -13.8;
      S.box(X, 21.9, z, 6.6, 7.4, 6.8, b, B, 'tb'); S.box(X, 25.5, z, 7.6, 0.5, 7.8, st, CUT); S.box(X, 25.95, z, 8.1, 0.4, 8.3, st, CUT); S.box(X, 26.5, z, 6.4, 0.8, 6.6, st, CUT, 'b');
      for (const i of [1, -1]) for (const j of [1, -1]) { square(S, X + i * 3, z + j * 3.1, 26.9, 28.9, 0.55, 0.16, st, CUT); S.box(X + i * 3, 22.1, z + j * 3.1, 1.1, 5.6, 1.1, st, CUT, 'tb'); S.box(X + i * 3, 24.6, z + j * 3.1, 1.35, 0.6, 1.35, st, CUT); }
      stage(S, X, z, 26.6, 28, 2.75, 2.75, 8, b, B, { turn: t, cap: true }); stage(S, X, z, 28, 31, 1.5, 1.5, 8, 0x2a2521, 0, { turn: t });
      for (let i = 0; i < 8; i++) { const a = t + (i / 8) * Math.PI * 2; bar(S, [X + Math.cos(a) * 2.5, 27.8, z + Math.sin(a) * 2.5], [X + Math.cos(a) * 2.5, 31.2, z + Math.sin(a) * 2.5], 0.66, b, B); }
      stage(S, X, z, 30.5, 31.5, 2.8, 2.8, 8, b, B, { turn: t }); stage(S, X, z, 31.5, 32, 3.35, 3.35, 8, st, CUT, { turn: t, cap: true });
      S.ball(X, 32, z, 2.95, 3.1, 2.95, 16, BRONZE, G, 0, 1); for (let i = 0; i < 4; i++) { const a = i * Q; S.tube([[X + Math.cos(a) * 2, 33.2, z + Math.sin(a) * 2], [X + Math.cos(a) * 3.15, 33.2, z + Math.sin(a) * 3.15]], [0.85, 0.85], 12, BRONZE, G); S.tube([[X + Math.cos(a) * 3.1, 33.2, z + Math.sin(a) * 3.1], [X + Math.cos(a) * 3.2, 33.2, z + Math.sin(a) * 3.2]], [0.55, 0.55], 12, 0x1f1b18); }
      S.cyl(X, z, 34.9, 35.6, 0.42, 0.26, 8, BRONZE, G); cross(S, X, z, 35.6, 2.6, 0x5d3f34, 0, Q);
    } }
  at('orthodox');
  { // Louis Sullivan's octagon and bell tower: pointed eaves, a slender neck and a gilded onion on each.
    const w = 0xe9dfca, wood = 0x9a6a4c, roof = 0x5b5650, t = Math.PI / 8, X = -19, T = -3.4;
    const onion = (x: number, y: number, r: number) => { S.tube([[x, y, 0], [x, y + r * 0.3, 0], [x, y + r * 0.95, 0], [x, y + r * 1.55, 0], [x, y + r * 1.95, 0], [x, y + r * 2.5, 0]], [r * 0.5, r * 0.88, r * 1.06, r * 0.78, r * 0.3, 0.07], 14, GOLD, G); const h = r * 1.8, q = y + r * 2.4; bar(S, [x, q, 0], [x, q + h, 0], 0.13, GOLD, G); bar(S, [x, q + h * 0.62, -h * 0.3], [x, q + h * 0.62, h * 0.3], 0.13, GOLD, G); bar(S, [x, q + h * 0.84, -h * 0.16], [x, q + h * 0.84, h * 0.16], 0.1, GOLD, G); bar(S, [x, q + h * 0.36, -h * 0.2], [x, q + h * 0.24, h * 0.2], 0.1, GOLD, G); };
    const neck = (x: number, y0: number, y1: number, r: number) => { stage(S, x, 0, y0, y1, r * 0.8, r * 0.8, 8, 0x4b3a2e, 0, { turn: t }); for (let i = 0; i < 8; i++) { const a = t + (i / 8) * Math.PI * 2; bar(S, [x + Math.cos(a) * r, y0, Math.sin(a) * r], [x + Math.cos(a) * r * 0.94, y1, Math.sin(a) * r * 0.94], r * 0.3, wood); } stage(S, x, 0, y1 - 0.12, y1 + 0.14, r * 1.35, r * 1.2, 8, GOLD, G, { turn: t, cap: true }); stage(S, x, 0, y0 - 0.1, y0 + 0.16, r * 1.4, r * 1.3, 8, wood, 0, { turn: t, cap: true }); };
    stage(S, X, 0, 9.5, 13.5, 6.6, 6.6, 8, w, CUT, { turn: t }); for (let i = 0; i < 8; i++) { const a = t + (i / 8) * Math.PI * 2; bar(S, [X + Math.cos(a) * 6.6, 10, Math.sin(a) * 6.6], [X + Math.cos(a) * 6.6, 13.5, Math.sin(a) * 6.6], 0.24, wood); }
    peaked(S, X, 0, 6.6, 13.6, 0.95, 17.6, 0.75, 1, roof, wood, w); neck(X, 17.5, 19.2, 0.62); onion(X, 19.3, 1.12);
    // Tower: closed shaft, belfry between posts, a flared skirt, a small storey of lattice windows, the tent.
    stage(S, T, 0, 8, 13.4, 3.12, 2.95, 8, w, CUT, { turn: t, cap: true }); stage(S, T, 0, 13.3, 13.6, 3.3, 3.3, 8, wood, 0, { turn: t, cap: true });
    for (let i = 0; i < 8; i++) {
      const a = t + (i / 8) * Math.PI * 2, b = a + Math.PI / 4, P = (q: number, r: number, y: number) => [T + Math.cos(q) * r, y, Math.sin(q) * r];
      bar(S, P(a, 2.8, 13.5), P(a, 2.8, 16.9), 0.36, wood); bar(S, P(a, 2.8, 14.45), P(b, 2.8, 14.45), 0.16, wood); S.quad(P(a, 2.75, 13.6), P(b, 2.75, 13.6), P(b, 2.75, 14.4), P(a, 2.75, 14.4), w, CUT, true);
      for (const [u, v] of [[a, b], [b, a]]) { const m = u + (v - u) * 0.34; bar(S, P(u, 2.8, 15.7), P(m, 2.72, 16.7), 0.14, wood); }
      S.quad(P(a, 3.95, 16.6), P(b, 3.95, 16.6), P(b, 3.95, 17.05), P(a, 3.95, 17.05), wood, 0, true); S.quad(P(a, 3.95, 17.05), P(b, 3.95, 17.05), P(b, 2.35, 17.75), P(a, 2.35, 17.75), roof, ROOF, true); S.quad(P(a, 2.6, 16.9), P(b, 2.6, 16.9), P(b, 3.95, 16.6), P(a, 3.95, 16.6), wood, 0, true);
      bar(S, P(a, 2.3, 17.6), P(a, 2.3, 20), 0.34, wood);
    }
    S.ball(T, 15.5, 0, 0.5, 0.6, 0.5, 10, 0x8a6a3a, G); S.cyl(T, 0, 14.7, 15.1, 0.72, 0.55, 12, 0x8a6a3a, G); S.beam([T, 15.9, -2.6], [T, 15.9, 2.6], 0.16, wood); stage(S, T, 0, 16.75, 16.95, 2.7, 2.7, 8, wood, 0, { turn: t });
    stage(S, T, 0, 17.6, 19.9, 2.2, 2.2, 8, 0x6a5444, M.LOUVER, { turn: t }); peaked(S, T, 0, 2.2, 19.8, 0.95, 23.4, 0.48, 0.8, roof, wood, wood); neck(T, 23.3, 24.7, 0.46); onion(T, 24.8, 1.02);
  }
  at('angels');
  { // Dome after St. Peter's in white terra cotta, a tall tower to the south and a shorter one to the north.
    const b = 0x916256, st = 0xebe4d4, tile = 0xdcd9cd, X = -48, N = 12;
    S.cyl(X, 0, 23, 26, 8.7, 8.7, 24, b, B, false); band(S, X, 0, 25.8, 26.5, 9.1, 9.1, 24, st, CUT); S.cyl(X, 0, 26.5, 31.4, 7.9, 7.9, 24, b, B, false); band(S, X, 0, 31.2, 32.1, 8.6, 8.8, 24, st, CUT); S.cyl(X, 0, 32.1, 32.8, 8.2, 8.1, 24, st, CUT);
    for (let i = 0; i < N; i++) { const a = ((i + 0.5) / N) * Math.PI * 2; S.cyl(X + Math.cos(a) * 8, Math.sin(a) * 8, 26.5, 31.3, 0.55, 0.5, 8, st, CUT, false); }
    S.ball(X, 32.7, 0, 8, 8.6, 8, 24, tile, M.TILE, 0, 0.975);
    for (let i = 0; i < N; i++) { const a = ((i + 0.5) / N) * Math.PI * 2, P = Array.from({ length: 6 }, (_, j) => { const e = (j / 5) * 1.33; return [X + Math.cos(a) * Math.cos(e) * 8.05, 32.7 + Math.sin(e) * 8.65, Math.sin(a) * Math.cos(e) * 8.05]; }); S.tube(P, [0.36, 0.34, 0.31, 0.27, 0.22, 0.16], 5, st, 0, false); const q = (i / N) * Math.PI * 2, e = 0.5, f = Math.cos(e) * 8, c = Math.cos(q), s = Math.sin(q), y = 32.7 + Math.sin(e) * 8.6; S.tube([[X + c * (f - 1), y, s * (f - 1)], [X + c * (f + 0.35), y, s * (f + 0.35)]], [0.78, 0.78], 10, st, CUT); S.tube([[X + c * f, y, s * f], [X + c * (f + 0.4), y, s * (f + 0.4)]], [0.46, 0.46], 10, 0x2b343b, M.GLASS); S.ball(X + c * 8.3, 33.6, s * 8.3, 0.4, 0.75, 0.4, 7, st, CUT); }
    band(S, X, 0, 40.8, 41.4, 2.2, 2.1, 14, st, CUT); S.cyl(X, 0, 41.4, 44, 0.95, 0.95, 12, 0x3a4146, M.GLASS); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; S.cyl(X + Math.cos(a) * 1.4, Math.sin(a) * 1.4, 41.4, 44, 0.22, 0.2, 6, st, CUT, false); } band(S, X, 0, 43.9, 44.4, 1.9, 1.9, 14, st, CUT); S.ball(X, 44.3, 0, 1.45, 1.3, 1.45, 12, tile, M.TILE, 0, 1); S.ball(X, 45.9, 0, 0.36, 0.36, 0.36, 8, 0x3a3630); cross(S, X, 0, 46.1, 2.4, 0x3a3630, 0, Q);
    for (const s of [1, -1]) {
      const z = s * 12.7, x = -4.9, y = s > 0 ? 31.4 : 25; // floor of the belfry
      S.box(x, (y + 11) / 2, z, 9, y - 11, 9, b, B, 'tb'); S.box(x, y - 1.7, z, 9.4, 0.5, 9.4, st, CUT); S.box(x, y, z, 9.8, 0.7, 9.8, st, CUT); S.box(x, y + 4.3, z, 8.8, 8, 8.8, b, B, 'tb'); for (const i of [1, -1]) for (const j of [1, -1]) S.box(x + i * 3.9, y + 4.3, z + j * 3.9, 1.5, 8, 1.5, b, B, 'tb');
      S.box(x, y + 8.6, z, 10.1, 0.6, 10.1, st, CUT); S.box(x, y + 9.3, z, 9, 1, 9, b, B, 'b'); merlons(S, x, z, 4.3, y + 9.7, 0.9, 2, 1.5, b, B); merlons(S, x, z, 4.3, y + 10.3, 0.35, 2, 1.65, st);
      for (let i = 0; i < 4; i++) { const c = Math.cos(i * Q), q = Math.sin(i * Q); S.box(x + c * 4.6, y + 9.1, z + q * 4.6, i % 2 ? 3.2 : 0.8, 1.3, i % 2 ? 0.8 : 3.2, st, CUT); }
    } }
}

// ------------------------------------------------------------ up close ----
export function kostka(k: Kit) {
  const p = site(k, 'kostka'), D = p.draw, b = 0xc3a67c, st = 0xe3dac5, H = 12.6, C = 8.1;
  // The street in front lies higher than the yard behind, so the foot goes down deeper there.
  for (const [x0, x1, h] of [[-50, -7, H], [-59, -50, 9.8], [-7.6, 0, 12.55]]) p.box((x0 + x1) / 2, -1.2, 0, x1 - x0 + 0.1, 2.4, h * 2 + 0.1, st, CUT, 'b');
  p.box(-28.5, 6.4, 0, 43, 14.2, H * 2, b, B, 'tb'); p.box(-3.8, 4, 0, 6.6, 9.4, 11, b, B, 'tb');
  foot(p, -50, -7, -H, H, 0.1); for (const s of [1, -1]) foot(p, -7.6, 0, s * 8.85 - 3.7, s * 8.85 + 3.7);
  // Side aisles under lean-to roofs, the nave higher between them.
  for (const s of [1, -1]) {
    const e = [[-7, 13.5, s * H], [-50, 13.5, s * H], [-50, 17.4, s * C], [-7, 17.4, s * C]];
    if (s > 0) D.quad(e[1], e[0], e[3], e[2], SLATE, ROOF, true); else D.quad(e[0], e[1], e[2], e[3], SLATE, ROOF, true);
    for (const x of [-50, -7]) D.quad([x, 13.5, s * H], [x, 13.5, s * C], [x, 17.4, s * C], [x, 17.4, s * C], b, B, true);
    D.box(-28.5, 13.4, s * (H + 0.12), 43.2, 0.5, 0.5, st, CUT); D.box(-25.3, 21.1, s * (C + 0.12), 50, 0.4, 0.5, st, CUT);
  }
  D.box(-25.2, 18.8, 0, 49.8, 5, C * 2, b, B, 'tb'); p.block(rect(-50, -0.3, -C, C), 13, 22);
  roofed(p, [-0.3, 0], [-50, 0], C, 21.3, 28.2, SLATE, ROOF, { wall: b, wallCode: B }); core(D, -49.4, -7.6, H - 0.6, 13); core(D, -49.4, -1, C - 0.6, 21);
  stage(D, -50, 0, -0.6, 21.3, C, C, 14, b, B); stage(D, -50, 0, 21.3, 28.2, C + 0.25, 0.05, 14, SLATE, ROOF); p.block(Array.from({ length: 10 }, (_, i): [number, number] => [-50 + Math.cos((i / 10) * Math.PI * 2) * C, Math.sin((i / 10) * Math.PI * 2) * C]), 0, 24);
  p.box(-54.5, 4.6, 0, 9, 10.4, 19.6, b, B, 'b'); D.box(-54.5, 9.7, 0, 9.3, 0.4, 19.9, st, CUT, 'b');
  for (let e = -2.5; e <= 2.5; e++) { const a = Math.PI + (e * Math.PI) / 7, q = C * Math.cos(Math.PI / 14); p.frame(-50 + Math.cos(a) * q, 0, -Math.sin(a) * q, a); light(D, 0, 11.4, 0, 1.8, 7.2, { trim: st, tone: e + 2.5 }); }
  p.frame(-59, 0, 0, Math.PI); for (const z of [-7.4, -3.7, 0, 3.7, 7.4]) light(D, 0, 2.6, z, 1.4, 4.4, { trim: st, plain: 0x2b343b }); p.frame(); sides(p, 9.8, [-56.4], (E) => light(E, 0, 2.6, 0, 1.4, 4.4, { trim: st, plain: 0x2b343b }));
  const xs = span(-8.5, -49, 7);
  sides(p, H, xs, (E, i) => { light(E, 0, 4.2, 0, 2.3, 7.2, { trim: st, tone: i }); }); sides(p, H, xs.slice(1).map((x) => x + 2.9), () => pier(p, 0, 0, 1, 1.1, 12.4, b, B, 0xd8cba8));
  sides(p, C, xs, (E, i) => light(E, 0, 18, 0, 1.6, 2.6, { trim: st, tone: i + 2 }));
  // The porch: three stone arches, a balustrade with urns, and a cross over the middle.
  const PX = 2.2; D.box(-0.2, 15, 0, 1, 14, 10.2, b, B, 'kb');
  p.floors.quad(p.world(-0.4, 1, -5.2), p.world(PX, 1, -5.2), p.world(PX, 1, 5.2), p.world(-0.4, 1, 5.2), 0.8); D.box(PX / 2, 0.3, 0, PX, 1.4, 10.6, st, CUT, 'kb'); steps(p, PX, PX + 1.7, 1, 0.15, 10.4, st, [-1.75, 1.75], false);
  D.box(-0.02, 4.6, 0, 0.7, 7.4, 10.2, 0x5b4c3d, 0, 'kb'); for (const z of [-3.4, 0, 3.4]) { D.box(0.36, 2.4, z, 0.1, 2.8, 2, 0x5a3420, M.BOARDS, 'k'); D.box(0.42, 2.4, z, 0.06, 2.8, 0.07, 0x2a1c14, 0, 'k'); D.disc(0.4, 4, z, 0.95, 16, 0x604b24, M.TAIL); }
  for (const z of [-5.05, -1.7, 1.7, 5.05]) { p.box(PX - 0.45, 2.5, z, 0.9, 3.4, 1.05, st, CUT, 'tb'); D.box(PX - 0.42, 1.3, z, 1.05, 0.7, 1.2, st, CUT, 'b'); D.box(PX - 0.42, 4.1, z, 1.05, 0.25, 1.2, st, CUT); }
  for (const z of [-3.38, 0, 3.38]) { arc(D, PX - 0.9, 4.2, z, 1.15, 1.95, 0.9, st, CUT); for (const s of [1, -1]) D.quad([PX - 0.02, 4.2, z + s * 1.7], [PX - 0.02, 4.2, z + s * 1.7], [PX - 0.02, 6.3, z + s * 1.7 - 0.01], [PX - 0.02, 6.3, z], st, CUT, true); }
  p.block([[PX - 0.9, -5.6], [PX, -5.6], [PX, 5.6], [PX - 0.9, 5.6]], 5.5, 9.6); D.box(PX / 2 - 0.2, 7.05, 0, PX + 0.35, 2.1, 11, st, CUT); D.box(PX / 2 - 0.1, 8.15, 0, PX + 0.8, 0.35, 11.5, 0xf0e8d6, CUT); D.box(PX + 0.02, 7.3, 0, 0.06, 0.7, 10.2, 0xcfc4ab, M.ROCK);
  for (const s of [1, -1]) D.box(PX / 2, 4.9, s * 5.45, PX, 6.4, 0.2, st, CUT);
  for (const z of [-5.2, -1.75, 1.75, 5.2]) { D.box(PX - 0.2, 8.95, z, 0.7, 1.3, 0.7, st, CUT, 'b'); urn(D, PX - 0.2, z, 9.6, 0.62, st); D.box(PX + 0.02, 5.4, z, 0.2, 5.4, 0.36, 0xf0e8d6, 0, 'k'); } for (const [a, c] of [[-4.85, -2.1], [2.1, 4.85]]) balusters(D, PX - 0.2, a, c, 8.33, 1.15, st);
  D.box(PX - 0.2, 9.3, 0, 0.5, 2, 2.2, st, CUT, 'b'); pitched(D, [PX + 0.05, 0], [PX - 0.45, 0], 1.3, 10.3, 11.4, st, CUT); cross(D, PX - 0.2, 0, 11.3, 1.7, st, CUT, Q); D.disc(PX + 0.07, 9.5, 0, 0.45, 12, 0x8d8068);
  // The wall between the towers: a great arch round a rose window, and a gable that climbs in steps with a pinnacle on each.
  const F = 0.3; for (const [r0, r1, d, c] of [[4.35, 4.62, 0.16, 0xb09268], [3.75, 3.95, 0.12, 0xb09268], [4.62, 4.8, 0.24, st]]) arc(D, F, 14.2, 0, r0, r1, d, c, c === st ? CUT : B, -0.25, Math.PI + 0.25, 20); wheel(D, F, 14.2, 0, 2.35, 0xd2c5a6, { rings: 10, ring: 0.55 });
  wheel(D, F, 19.6, 0, 0.55, st, { ring: 0.24, rings: 4 }); for (const s of [1, -1]) D.box(F + 0.03, 10.6, s * 4.9, 0.2, 3, 0.4, b, B, 'k');
  const G5: [number, number, number][] = [[4.9, 3.7, 21.4], [3.7, 2.5, 22.8], [2.5, 1.3, 24.2]];
  D.box(-0.2, 23.4, 0, 1, 5.2, 2.6, b, B, 'b'); for (const s of [1, -1]) for (const [z1, z0, y] of G5) { const m = (s * (z0 + z1)) / 2; D.box(-0.2, (19 + y) / 2, m, 1, y - 19, z1 - z0, b, B, 'b'); D.box(-0.15, y + 0.12, m, 1.3, 0.34, z1 - z0 + 0.2, st, CUT); D.box(0.1, y - 0.75, s * z1, 0.9, 1.5, 0.5, st, CUT); pin(D, -0.05, s * z1, y + 0.2, 2.3, 0.5, st); }
  D.box(-0.15, 26.1, 0, 1.2, 0.35, 3, st, CUT); arc(D, F, 24.2, 0, 0.85, 1.2, 0.25, st, CUT); D.box(F + 0.12, 22.7, 0, 0.26, 0.3, 2.4, st, CUT); D.disc(F + 0.02, 24.2, 0, 0.85, 14, 0x8d8068); D.box(F + 0.01, 23.5, 0, 0.04, 1.4, 1.7, 0x8d8068, 0, 'k'); for (const s of [1, -1]) { D.box(F + 0.12, 23.5, s * 1.02, 0.26, 1.4, 0.34, st, CUT, 'k'); pin(D, -0.1, s * 1.3, 26.2, 1.7, 0.42, st); }
  p.frame(F + 0.35, 22.85, 0); person(D, { k: 1.05, look: [0, 0.1], rh: [0.3, 1.2, 0.12], lh: [0.3, 1.05, -0.1] }, { skin: 0x5f8a78, cloth: 0x5f8a78, code: G, hem: 0.15, flare: 1.1 }); p.frame(); pitched(D, [0.4, 0], [-0.7, 0], 1.2, 26.2, 27.3, st, CUT); cross(D, -0.15, 0, 27.2, 1.9, 0x5fa08c, G, Q);
  // The towers.
  for (const s of [1, -1]) {
    const z = s * 8.85;
    p.box(-3.8, 4.9, z, 7.6, 10.8, 7.4, b, B, 'tb'); D.box(-3.8, 0.6, z, 7.9, 2, 7.7, st, CUT, 'b'); D.box(-3.8, 1.65, z, 8.1, 0.25, 7.9, 0xf0e8d6, CUT); p.block(rect(-7.6, 0, z - 3.7, z + 3.7), 8, 33.6);
    around(p, -3.8, z, 3.6, (E, i) => {
      const d = i % 2 ? -0.1 : 0, out = i === 0 || i === (s > 0 ? 3 : 1); // the other two look at the roof
      if (out) { light(E, d + 0.2, 3, 0, 2, 3.6, { trim: st }); light(E, d, 13, 0, 1.3, 6.2, { trim: st, tone: 2 }); for (const u of [-0.95, 0.95]) arc(E, d, 10.3, u, 0.55, 0.72, 0.1, 0xb09268, B); for (const e of [1, -1]) { E.box(d + 0.18, 15.2, e * 2.95, 0.5, 9.6, 1.1, b, B, 'kb'); E.quad([d + 0.55, 20, e * 2.95 + 0.62], [d + 0.55, 20, e * 2.95 - 0.62], [d, 21.6, e * 2.95 - 0.62], [d, 21.6, e * 2.95 + 0.62], st, CUT, true); E.box(d + 0.22, 19.9, e * 2.95, 0.66, 0.2, 1.24, st, CUT); } }
      if (i !== (s > 0 ? 1 : 3) || !out) wheel(E, d, 23.4, 0, 1.05, st, { rings: 8, ring: 0.36 });
      bells(E, d, 26.2, 2.3, 4, st, { louvers: true }); for (const y of [11.6, 21.8, 25.2]) E.box(d + 0.03, y, 0, 0.14, 0.18, 7.1, 0xb09268, B, 'k');
    });
  }
  p.block(rect(-6.6, -1, 6.05, 11.65), 32, 41.6); p.post(-3.8, 8.85, 1.4, 41, 49);
  const face: Parameters<typeof clocks>[1] = []; for (let i = 0; i < 4; i++) { const a = i * Q, x = -3.8 + Math.cos(a) * 3.12, z = 8.85 - Math.sin(a) * 3.12; p.board(2.5, 2.5, dial(), x, 34.55, z, { a, key: 'dialk', px: 90, cut: false }); const [X, Y, Z] = p.world(x, 34.55, z); face.push({ x: X, y: Y, z: Z, a: p.a + a, r: 1.25 }); } clocks(k, face);
  for (const s of [1, -1]) lantern(p, 0.55, s * 6.1, 3.4);
}

export function trinity(k: Kit) {
  const p = site(k, 'trinity'), D = p.draw, b = 0xbca88a, st = 0xbca88a, trim = 0xd8cdb4, roof = 0x606b66, Y = 1.9;
  // Aisles, nave, crossing and choir.
  p.box(-28, 7, 0.9, 40.8, 15.4, 27.2, st, B, 'tb'); p.box(-26, 9.5, 0.2, 46, 20.4, 15.8, st, B, 'tb'); D.box(-26, 20.2, 0.2, 46.2, 0.5, 16.4, trim, CUT, 't');
  roofed(p, [-3, 0.2], [-49, 0.2], 8.1, 20.4, 25, roof, ROOF, { wall: st, wallCode: B }); core(D, -47.8, -8.2, 12.8, 14.2, 0.9); core(D, -48.4, -3.6, 7.3, 20, 0.2); core(D, -40, -29.2, 17, 17, 0.9);
  for (const s of [1, -1]) { const z = 0.9 + s * 13.6, c = 0.2 + s * 7.9, e = [[-7.6, 14.7, z], [-48.4, 14.7, z], [-48.4, 18, c], [-7.6, 18, c]]; if (s > 0) D.quad(e[1], e[0], e[3], e[2], roof, ROOF, true); else D.quad(e[0], e[1], e[2], e[3], roof, ROOF, true); for (const x of [-48.4, -7.6]) D.quad([x, 14.7, z], [x, 14.7, c], [x, 18, c], [x, 18, c], st, B, true); D.box(-28, 14.6, z + s * 0.12, 41, 0.5, 0.5, trim, CUT); }
  p.box(-34.6, 8.4, 0.9, 12, 18.2, 35.4, st, B, 'tb'); roofed(p, [-34.6, 18.6], [-34.6, -16.8], 6.1, 17.5, 21.6, roof, ROOF, { wall: st, wallCode: B });
  for (const [z, s] of [[18.6, 1], [-16.8, -1]]) { D.box(-34.6, 17.4, z + s * 0.1, 12.6, 0.6, 0.7, trim, CUT); for (const e of [1, -1]) bar(D, [-34.6 + e * 6.3, 17.6, z + s * 0.1], [-34.6, 21.9, z + s * 0.1], 0.5, trim, CUT); p.frame(-34.6, 0, z, -s * Q); light(D, 0, 4.4, 0, 3.4, 10, { trim }); for (const u of [-3.9, 3.9]) light(D, 0, 4.4, u, 1.5, 8, { trim, tone: 3 }); p.frame(); }
  p.box(-53, 5.5, 1.8, 9.4, 12.4, 26.4, st, B, 'b'); D.box(-53, 11.6, 1.8, 9.7, 0.4, 26.7, trim, CUT, 'b');
  for (const s of [1, -1]) { p.frame(0, 0, 0.9 + s * 13.6, -s * Q); for (const x of [-11.5, -17.5, -23.5, -45]) light(D, 0, 4, s > 0 ? -x : x, 2, 7.6, { trim, tone: -Math.round(x) }); p.frame(0, 0, 0.2 + s * 7.9, -s * Q); for (const x of [-9, -14.5, -20, -25.5, -44.5]) sash(D, 0, 18.3, s > 0 ? -x : x, 1.6, 1.3, trim); p.frame(); }
  p.frame(-57.7, 0, 1.8, Math.PI); for (const z of [-10.4, -6.2, -2.1, 2.1, 6.2, 10.4]) light(D, 0, 2.8, z, 1.7, 6.2, { trim, plain: 0x2b343b }); p.frame(); for (const s of [1, -1]) { p.frame(-53, 0, 1.8 + s * 13.2, -s * Q); for (const z of [-2.4, 2.4]) light(D, 0, 2.8, z, 1.7, 6.2, { trim, plain: 0x2b343b }); p.frame(); } p.frame(-49, 0, 0.2, Math.PI); rose(D, 0, 17, 0, 1.7, trim); p.frame();
  for (const [a, c, d, e] of [[-48.4, -7.6, -12.7, 14.5], [-40.6, -28.6, -16.8, 18.6], [-57.7, -48.3, -11.4, 15]]) foot(p, a, c, d, e, 0.1); for (const z of [13.9, -13.8]) foot(p, -7.7, -0.1, z - 3.9, z + 3.9, 0.22);
  // A portico of four columns up a flight of steps, a pediment, and the gable with the statue behind it.
  p.box(-2.6, 8.7, 0, 1.6, 19, 19.8, b, B, 'kb'); D.box(-2.2, 0.5, 0, 2.4, 2, 19.8, trim, CUT, 'kb');
  p.box(-0.9, Y / 2 - 0.3, 0, 3.4, Y + 0.6, 14.6, trim, CUT, 'kb'); steps(p, 0.8, 4.4, Y, 0.12, 9.4, trim, [-2.4, 2.4]);
  for (const z of [-6.3, -2.15, 2.15, 6.3]) { p.column(-0.1, z, Y, 11.2, 0.52, trim, CUT, 14); D.box(-0.1, Y + 0.2, z, 1.35, 0.4, 1.35, trim, CUT); D.cyl(-0.1, z, 10.4, 11.3, 0.46, 0.8, 12, trim, CUT); D.box(-0.1, 11.35, z, 1.4, 0.22, 1.4, trim, CUT); }
  p.box(-0.95, 12.2, 0, 2.9, 1.5, 14.8, trim, CUT); D.box(-0.85, 13.1, 0, 3.5, 0.35, 15.8, trim, CUT); pitched(D, [0.55, 0], [-1.9, 0], 7.5, 13.3, 16.1, trim, CUT, { wall: b, wallCode: B }); for (const s of [1, -1]) bar(D, [0.7, 13.35, s * 7.8], [0.7, 16.25, 0], 0.42, trim, CUT); p.slopes([0.6, 0], [-1.9, 0], 7.7, 13.2, 16.2);
  p.board(12.4, 0.95, (c, W, H) => { box(c, 0, 0, W, H, '#cfc3a8'); write(c, 'KOŚCIÓŁ · ŚWIĘTEJ · TRÓJCY', W / 2, H / 2, W * 0.96, H * 0.72, '#e0b23c', { font: SERIF, weight: 700, outline: '#7a6238' }); }, 0.515, 12.2, 0, { px: 80 });
  // Three doors with a small pediment each, a barred window and a lantern over them.
  for (const z of [-4.2, 0, 4.2]) { p.frame(-1.8, Y, z); D.box(0.1, 1.7, 0, 0.2, 3.4, 2.7, trim, CUT, 'kb'); for (const s of [1, -1]) D.box(0.22, 1.3, s * 0.48, 0.06, 2.6, 0.92, 0x3f3630, M.BOARDS, 'kb'); D.box(0.21, 2.95, 0, 0.05, 0.6, 1.9, 0x604b24, M.TAIL, 'k'); pitched(D, [0.5, 0], [0, 0], 1.55, 3.5, 4.2, trim, CUT); D.box(0.1, 6.3, 0, 0.2, 1.7, 2.7, trim, CUT, 'k'); D.box(0.22, 6.3, 0, 0.05, 0.75, 1.4, 0x604b24, M.TAIL, 'k'); for (const u of [-0.35, 0, 0.35]) D.box(0.26, 6.3, u, 0.05, 0.75, 0.05, trim, 0, 'k'); p.frame(); lantern(p, -1.4, z, Y + 5); }
  for (const s of [1, -1]) { wheel(D, -1.8, 10, s * 8.7, 0.62, trim, { ring: 0.4 }); D.box(-1.68, 5.6, s * 8.7, 0.24, 3.6, 1.9, trim, CUT, 'k'); D.box(-1.55, 5.6, s * 8.7, 0.05, 3, 1.3, 0x2b343b, M.GLASS, 'k'); D.box(-1.7, 15.6, s * 8.8, 0.3, 1.5, 1.9, trim, CUT, 'k'); D.box(-1.54, 15.6, s * 8.8, 0.04, 1, 1.4, 0xa8967a, B, 'k'); }
  D.box(-2.2, 13.1, 0, 1.5, 0.4, 19.8, trim, CUT); D.box(-2.2, 18.2, 0, 1.8, 0.55, 20, trim, CUT); balusters(D, -1.9, -9.6, -7.2, 18.5, 1.1, trim); balusters(D, -1.9, 7.2, 9.6, 18.5, 1.1, trim); D.box(-2.2, 18.95, 0, 1, 1, 14, b, B, 'b'); D.box(-2.1, 19.5, 0, 1.3, 0.2, 14.4, trim, CUT); for (const s of [1, -1]) urn(D, -2, s * 6.9, 19.5, 0.75, trim);
  D.box(-2.4, 22.4, 0, 1.3, 5.8, 6.2, b, B, 'b'); for (const z of [-2.65, -1.75, 1.75, 2.65]) D.box(-1.7, 22.2, z, 0.4, 4.8, 0.5, trim, CUT, 'k'); D.box(-2.3, 20, 0, 1.7, 0.4, 6.6, trim, CUT); D.box(-2.3, 24.9, 0, 1.8, 0.45, 7, trim, CUT); pitched(D, [-1.45, 0], [-3.1, 0], 3.6, 25.1, 26.9, trim, CUT, { wall: b, wallCode: B }); for (const s of [1, -1]) bar(D, [-1.4, 25.2, s * 3.7], [-1.4, 27, 0], 0.3, trim, CUT); cross(D, -2.2, 0, 26.9, 2, 0xe6dfcf, CUT, Q);
  arc(D, -1.75, 22.9, 0, 0.95, 1.35, 0.3, trim, CUT); D.disc(-1.72, 22.9, 0, 0.95, 14, 0x8f7f66); D.box(-1.73, 21.9, 0, 0.04, 2, 1.9, 0x8f7f66, 0, 'k'); for (const s of [1, -1]) { D.box(-1.6, 21.9, s * 1.15, 0.3, 2, 0.4, trim, CUT, 'k'); for (let i = 0; i < 6; i++) { const a = (i / 6) * Q, c = ((i + 1) / 6) * Q, q = (t: number) => [-1.8, 19.6 + 2.6 * (1 - Math.sin(t)), s * (3.1 + 2.4 * (1 - Math.cos(t)))]; D.quad([-1.8, 19.6, s * 3.1], [-1.8, 19.6, s * 3.1], q(a), q(c), trim, CUT, true); bar(D, q(a), q(c), 0.34, trim, CUT); } }
  p.frame(-1.35, 20.9, 0); person(D, { k: 1.3, look: [0, 0.1], rh: [0.3, 1.35, 0.2], lh: [0.28, 1.1, -0.15] }, { skin: BRONZE, cloth: BRONZE, code: G, hem: 0.15, flare: 1.12, beard: true }); p.frame();
  // The towers: stone foot, brick with corner stones, a window in a frame under a small pediment, and the bell openings.
  for (const s of [1, -1]) {
    const z = s > 0 ? 13.9 : -13.8;
    p.box(-3.9, 8.8, z, 7.6, 18.6, 7.8, b, B, 'tb'); D.box(-3.9, 0.9, z, 8, 2.8, 8.2, trim, CUT, 'b'); D.box(-3.9, 13.6, z, 8.6, 0.6, 8.8, trim, CUT); D.box(-3.9, 18.4, z, 8, 0.5, 8.2, trim, CUT); p.block(rect(-7.7, -0.1, z - 3.9, z + 3.9), 8, 18.5); p.block(rect(-7.2, -0.6, z - 3.4, z + 3.4), 18, 26.5); p.block(rect(-6.6, -1.2, z - 2.7, z + 2.7), 26, 34); p.post(-3.9, z, 0.7, 33, 38);
    for (const i of [1, -1]) for (const j of [1, -1]) urn(D, -3.9 + i * 3.6, z + j * 3.7, 18.6, 0.75, trim);
    around(p, -3.9, z, 3.8, (E, i) => {
      const d = i % 2 ? 0.1 : 0;
      if (i !== 2) { E.box(d + 0.1, 5.3, 0, 0.2, 4, 2.4, trim, CUT, 'k'); E.box(d + 0.22, 5.3, 0, 0.05, 3.3, 1.7, 0x2b343b, M.WINDOW, 'k'); for (const y of [4.6, 5.9]) E.box(d + 0.25, y, 0, 0.05, 0.09, 1.7, trim, 0, 'k'); pitched(E, [d + 0.45, 0], [d, 0], 1.45, 7.4, 8.1, trim, CUT); E.box(d + 0.1, 10.2, 0, 0.2, 1.8, 2.1, trim, CUT, 'k'); E.box(d + 0.22, 10.2, 0, 0.05, 1.2, 1.5, 0x2b343b, M.WINDOW, 'k'); E.box(d + 0.25, 10.2, 0, 0.05, 1.2, 0.08, trim, 0, 'k'); E.box(d + 0.03, 1, 0, 0.42, 1, 1.7, 0x2b343b, M.GLASS, 'k'); }
      light(E, d, 14.4, 0, 1.3, 2.4, { trim, tone: 1 }); arc(E, d, 16.15, 0, 0.85, 1.25, 0.2, trim, CUT); pitched(E, [d + 0.55, 0], [d, 0], 3, 17.6, 18.9, trim, CUT); for (const e of [1, -1]) for (let j = 0; j < 9; j++) E.box(d + 0.05, 2.9 + j * 1.2, e * (j % 2 ? 3.42 : 3.3), 0.22, 0.7, j % 2 ? 0.95 : 1.2, trim, CUT, 'k');
      bells(E, d - 0.5, 19.9, 2.6, 4.9, trim); balusters(E, d - 0.2, -1.4, 1.4, 19.2, 1, trim); for (let j = 0; j < 7; j++) E.box(d + 0.35, 13.2, -3.6 + j * 1.2, 0.3, 0.25, 0.4, trim, CUT, 'k');
    });
  }
  // The iron fence along the sidewalk, open at the steps.
  for (const s of [1, -1]) railing(p, [[4.9, s * 5.2], [4.9, s * 9.7], [0.2, s * 9.7]], 1.5, 0x1d1f20);
}

export function orthodox(k: Kit) {
  const p = site(k, 'orthodox'), D = p.draw, w = 0xe9dfca, wood = 0x9a6a4c, roof = 0x5b5650, t = Math.PI / 8;
  const oct = (x: number, r: number): [number, number][] => Array.from({ length: 8 }, (_, i) => [x + Math.cos(t + (i / 8) * Math.PI * 2) * r, Math.sin(t + (i / 8) * Math.PI * 2) * r]);
  // Bell tower, which leans in a little, short nave, the square under the octagon, and the apse.
  stage(D, -3.4, 0, -0.5, 8.05, 3.42, 3.12, 8, w, CUT, { turn: t }); p.block(oct(-3.4, 3.35), -0.5, 14); p.block(oct(-3.4, 3), 14, 20); p.block(oct(-3.4, 1.4), 20, 24); p.post(-3.4, 0, 0.9, 24, 29);
  p.box(-8.4, 4.2, -0.3, 7.6, 9.4, 14, w, CUT, 'tb'); p.box(-19, 4.9, 0, 15.4, 10.8, 15.4, w, CUT, 'tb');
  // The nave roof swings up towards the tower like a boat.
  const curve = (s: number): [number, number][] => [[7.9, 8.5], [6.8, 8.55], [5.6, 8.9], [4.5, 9.7], [3.5, 10.8], [2.4, 11.6], [0, 12]].map(([z, y]) => [s * z - 0.3, y]);
  for (const s of [1, -1]) { const C = curve(s); for (let i = 0; i < C.length - 1; i++) { const [a, c] = [C[i], C[i + 1]], P = (x: number, q: [number, number], u = 0) => [x, q[1] + u, q[0]]; D.quad(P(-4.4, a), P(-12, a), P(-12, c), P(-4.4, c), roof, ROOF, true); D.quad(P(-4.3, a, -0.36), P(-4.3, c, -0.36), P(-4.3, c, 0.04), P(-4.3, a, 0.04), wood, 0, true); if (i > 0) D.quad([-4.6, 8, a[0]], [-4.6, 8, c[0]], P(-4.6, c, -0.05), P(-4.6, a, -0.05), w, CUT, true); } D.box(-8.2, 8.35, s * 7.45 - 0.3, 7.7, 0.4, 1, wood); }
  p.slopes([-4.6, -0.3], [-12, -0.3], 7.3, 8.6, 11.9);
  D.box(-19, 10.05, 0, 16.9, 0.45, 16.9, wood); D.box(-19, 10.32, 0, 17.1, 0.12, 17.1, 0x7c5239); square(D, -19, 0, 10.38, 11.7, 8.5, 5.4, roof, ROOF); p.block(oct(-19, 6.7), 10, 14); p.block(oct(-19, 3.6), 14, 17); p.post(-19, 0, 1.1, 17, 24);
  stage(D, -27, 0, -0.5, 8.2, 4.7, 4.7, 8, w, CUT, { turn: t }); peaked(D, -27, 0, 4.7, 8.2, 0.5, 11, 0.2, 0.6, roof, wood, w); p.block(oct(-27, 4.7), -0.5, 10);
  D.box(-8.4, 0.35, -0.3, 7.7, 1.5, 14.2, 0xc9bda5, CUT, 'tb'); D.box(-19, 0.35, 0, 15.6, 1.5, 15.6, 0xc9bda5, CUT, 'tb'); stage(D, -27, 0, -0.5, 1.1, 4.85, 4.85, 8, 0xc9bda5, CUT, { turn: t });
  // One great window in each long side, narrow ones along the nave, all under pointed hoods.
  for (const s of [1, -1]) { p.frame(-19, 0, s * 7.7, -s * Q); hooded(D, 0, 2.9, 0, 3, 5, wood, 4, 5); p.frame(-8.6, 0, -0.3 + s * 7, -s * Q); for (const z of [-1.7, 1.7]) hooded(D, 0, 3.6, z, 1.05, 3.2, wood); p.frame(); hooded(D, -4.6, 3.6, -0.3 + s * 5.2, 1.05, 3.2, wood); }
  foot(p, -12.2, -4.6, -7.3, 6.7, 0.1); foot(p, -26.7, -11.3, -7.7, 7.7, 0.14);
  // Windows of the drum and the apse, and the slits of the tower.
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, q = 6.6 * Math.cos(t); p.frame(-19 + Math.cos(a) * q, 0, -Math.sin(a) * q, a); hooded(D, 0, 10.9, 0, 1.05, 1.5, wood, 2, 1); }
  for (const e of [-1, 0, 1]) { p.frame(-27 + Math.cos(Math.PI + (e * Math.PI) / 4) * 4.34, 0, -Math.sin(Math.PI + (e * Math.PI) / 4) * 4.34, Math.PI + (e * Math.PI) / 4); hooded(D, 0, 3, 0, 1.1, 3, wood); }
  p.frame(); const f = -3.4 + 3.3 * Math.cos(t);
  for (const z of [-0.75, 0, 0.75]) { D.box(f - 0.02, 8.7, z, 0.12, 2.3, 0.42, 0x2b343b, M.WINDOW, 'k'); for (const s of [1, -1]) D.box(f, 8.7, z + s * 0.27, 0.2, 2.5, 0.12, wood, 0, 'k'); } D.box(f, 7.4, 0, 0.26, 0.16, 2.4, wood, 0, 'k'); D.box(f, 10, 0, 0.26, 0.16, 2.4, wood, 0, 'k');
  // The door under its canopy: a boat-shaped hood on brackets, sawn like lace, with a cross on top.
  D.box(f + 0.1, 1.5, 0, 0.16, 3.4, 2.1, 0x3a2016, M.BOARDS); for (const s of [1, -1]) { D.box(f + 0.18, 1.45, s * 0.5, 0.08, 2.8, 0.92, 0x9a5a30, M.BOARDS); D.box(f + 0.23, 1.3, s * 0.1, 0.05, 0.3, 0.05, GOLD, G); D.beam([f + 0.1, 2.5, s * 1.35], [f + 1.45, 3.3, s * 1.35], 0.16, wood); D.box(f + 0.12, 3, s * 1.35, 0.2, 1.3, 0.22, wood); }
  const L: [number, number][] = [[1.75, 3.15], [1.5, 3.2], [1.25, 3.5], [0.95, 4.15], [0.55, 4.65], [0, 4.95]];
  for (const s of [1, -1]) for (let i = 0; i < L.length - 1; i++) { const [a, c] = [L[i], L[i + 1]]; D.quad([f + 1.6, a[1], s * a[0]], [f - 0.05, a[1], s * a[0]], [f - 0.05, c[1], s * c[0]], [f + 1.6, c[1], s * c[0]], roof, ROOF, true); D.quad([f + 1.62, a[1] - 0.24, s * a[0] * 0.97], [f + 1.62, c[1] - 0.24, s * c[0] * 0.97], [f + 1.62, c[1] + 0.05, s * c[0]], [f + 1.62, a[1] + 0.05, s * a[0]], wood, 0, true); }
  for (let i = 0; i < 9; i++) { const z = -1.2 + i * 0.3, y = 3.25 + 1.3 * Math.sqrt(1 - Math.min(1, (z / 1.4) ** 2)); D.box(f + 1.58, (y + 3.3) / 2, z, 0.05, y - 3.1, 0.07, i % 2 ? GOLD : wood); } D.beam([f + 1.58, 3.15, 1.4], [f + 1.58, 3.15, -1.4], 0.14, wood); arc(D, f + 1.56, 3.5, 0, 0.42, 0.54, 0.1, GOLD, G, 0, Math.PI * 2, 14); cross(D, f + 1.5, 0, 4.95, 0.8, 0x4b3a2e, 0, Q);
  p.board(1.1, 0.7, label('HOLY TRINITY', '#f2dfae', '#33506a', { font: SERIF, weight: 700 }), f + 0.16, 2, 2.0 - 0.35, { px: 120 });
  // White garden walls on both sides of the way in.
  for (const s of [1, -1]) { p.box(0.9, 0.35, s * 5.6, 0.5, 1.5, 4.4, 0xe4dccb, CUT, 'b'); p.box(0.9, 0.6, s * 3.2, 0.7, 2, 0.7, 0xe4dccb, CUT, 'b'); square(D, 0.9, s * 3.2, 1.6, 2, 0.35, 0.05, 0xe4dccb, CUT); }
}

/** A wall lantern on an iron arm. Lights up at night. */
const lantern = (p: Place, x: number, z: number, y: number) => { const D = p.draw; D.beam([x - 0.4, y + 0.3, z], [x + 0.25, y + 0.42, z], 0.06, 0x24282a, G); D.box(x + 0.25, y, z, 0.24, 0.42, 0.24, 0xffe2a6, M.LAMP); D.box(x + 0.25, y + 0.26, z, 0.34, 0.08, 0.34, 0x24282a, G); D.box(x + 0.25, y - 0.24, z, 0.28, 0.06, 0.28, 0x24282a, G); };

/** Someone with wings, for the edge of a roof. */
function winged(D: Shape, x: number, y: number, z: number, h: number, a: number, c: number) {
  const s = Math.sin(a), e = Math.cos(a), P = (f: number, u: number, r: number) => [x + e * f + s * r, y + u * h, z - s * f + e * r];
  D.cyl(x, z, y, y + h * 0.62, h * 0.17, h * 0.09, 8, c, CUT, false); D.ball(x, y + h * 0.68, z, h * 0.1, h * 0.14, h * 0.1, 8, c, CUT); D.ball(x, y + h * 0.9, z, h * 0.065, h * 0.08, h * 0.065, 7, c, CUT);
  for (const r of [1, -1]) { D.quad(P(-h * 0.05, 0.72, r * h * 0.04), P(-h * 0.12, 1.08, r * h * 0.3), P(-h * 0.12, 0.6, r * h * 0.34), P(-h * 0.06, 0.34, r * h * 0.1), c, CUT, true); D.beam(P(0, 0.74, r * h * 0.09), P(h * 0.16, 0.6, r * h * 0.05), h * 0.05, c, CUT); }
}
export function angels(k: Kit) {
  const p = site(k, 'angels'), D = p.draw, b = 0x916256, st = 0xebe4d4, tile = 0xdcd9cd, lead = 0x86978f, H = 8.2, A = 16.2, Y = 1.75;
  // Aisles, nave, transept, choir.
  p.box(-39, 5.9, 0, 59.4, 13.2, A * 2, b, B, 'tb'); D.box(-39.1, 12.4, 0, 60.2, 0.6, A * 2 + 0.7, st, CUT, 't'); D.box(-39, 9, 0, 59.8, 0.3, A * 2 + 0.3, st, CUT, 'tb');
  for (const s of [1, -1]) {
    const e = [[-9.6, 12.7, s * (A + 0.3)], [-68.7, 12.7, s * (A + 0.3)], [-68.7, 15, s * H], [-9.6, 15, s * H]];
    if (s > 0) D.quad(e[1], e[0], e[3], e[2], lead, G, true); else D.quad(e[0], e[1], e[2], e[3], lead, G, true); D.quad([-68.7, 12.7, s * A], [-68.7, 12.7, s * H], [-68.7, 15, s * H], [-68.7, 15, s * H], b, B, true);
    // Two chapels stand up out of the aisle, each a brick block with round windows under a white dome.
    for (const x of [-16.6, -30.4]) {
      const z = s * 13.1; p.box(x, 14.1, z, 6.6, 4.4, 6.6, b, B, 'tb'); D.box(x, 16.3, z, 7.3, 0.5, 7.3, st, CUT); D.box(x, 13, z, 7, 0.3, 7, st, CUT); D.box(x, 16.8, z, 6.4, 0.7, 6.4, b, B, 'b'); D.box(x, 17.2, z, 6.9, 0.3, 6.9, st, CUT);
      band(D, x, z, 17.3, 17.8, 3.2, 3.2, 20, st, CUT); D.ball(x, 17.7, z, 3.05, 2.7, 3.05, 18, tile, M.TILE, 0, 1); D.cyl(x, z, 20.2, 20.7, 0.62, 0.5, 10, st, CUT); D.ball(x, 21, z, 0.45, 0.6, 0.45, 9, 0xb08a4a, G); p.post(x, z, 2.6, 16, 20.6); around(p, x, z, 3.3, (E) => wheel(E, 0, 14.7, 0, 0.62, st, { ring: 0.24 }));
    }
  }
  p.box(-36.5, 12, 0, 65, 24.8, H * 2, b, B, 'tb'); D.box(-36.5, 24.2, 0, 65.6, 0.8, H * 2 + 0.8, st, CUT, 't'); D.box(-36.5, 22.4, 0, 65.3, 0.3, H * 2 + 0.3, st, CUT, 'tb'); roofed(p, [-4, 0], [-69, 0], H + 0.1, 24.5, 26.6, lead, G, { wall: b, wallCode: B });
  core(D, -68, -10, A - 0.6, 12.2); core(D, -68.4, -4.6, H - 0.6, 24); core(D, -55.2, -39.2, 19.6, 24);
  p.box(-47.2, 12, 0, 17.2, 24.8, 40.4, b, B, 'tb'); D.box(-47.2, 24.2, 0, 17.8, 0.8, 41, st, CUT, 't'); roofed(p, [-47.2, 20.2], [-47.2, -20.2], 8.7, 24.5, 27.6, lead, G, { wall: b, wallCode: B });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; p.frame(-48 + Math.cos(a) * 7.8, 0, Math.sin(a) * 7.8, -a); light(D, 0, 27.2, 0, 1.7, 3.4, { trim: st, plain: 0x2b343b }); } p.frame();
  p.block(Array.from({ length: 12 }, (_, i): [number, number] => [-48 + Math.cos((i / 12) * Math.PI * 2) * 8.6, Math.sin((i / 12) * Math.PI * 2) * 8.6]), 24, 36); p.block(rect(-53, -43, -5, 5), 36, 40.5); p.post(-48, 0, 1.9, 40, 48);
  // Ends of the transept: a wheel window in a white ring, three narrow lights below, white bands.
  for (const s of [1, -1]) {
    p.frame(-47.2, 0, s * 20.2, -s * Q); for (const z of [-7.8, 7.8]) { D.box(0.16, 12.6, z, 0.4, 22.6, 1.5, b, B, 'kb'); D.box(0.22, 23.4, z, 0.6, 0.7, 1.8, st, CUT, 'k'); }
    wheel(D, 0, 16.6, 0, 2.9, st, { ring: 0.7 }); arc(D, 0, 16.6, 0, 4, 4.3, 0.18, st, CUT, 0, Math.PI, 18); for (const e of [1, -1]) D.box(0.1, 13.6, e * 4.6, 0.2, 0.3, 5, st, CUT, 'k'); for (const z of [-5, 5]) wheel(D, 0, 13, z * 0.9, 0.5, st, { ring: 0.24 });
    D.box(0.14, 10.6, 0, 0.36, 0.6, 17.3, st, CUT, 'k'); for (const z of [-3.6, -1.2, 1.2, 3.6]) light(D, 0, 4.4, z, 1.4, 5, { trim: st, tone: 2 }); D.box(0.14, 0.6, 0, 0.36, 1.8, 17.28, st, CUT, 'kb');
    for (const e of [1, -1]) bar(D, [0.1, 24.6, e * 9], [0.1, 28, 0], 0.6, st, CUT); p.frame();
  }
  const xs = [-11.8, -21.2, -25.8, -35.2]; sides(p, A, xs, (E, i) => { light(E, 0, 4.2, 0, 1.5, 3.8, { trim: st, tone: i }); E.box(0.1, 10.7, 0, 0.2, 1.7, 2.4, 0x7d5247, B, 'k'); }); sides(p, A, [-15, -18.2, -28.8, -32], (E, i) => light(E, 0, 4.2, 0, 1.1, 3.6, { trim: st, tone: i })); sides(p, A, [-13.4, -19.8, -27.2, -33.6, -37.6], (E) => E.box(0.12, 6.2, 0, 0.3, 12.4, 0.7, b, B, 'kb')); sides(p, H, span(-10, -38, 5), (E, i) => light(E, 0, 16, 0, 2.4, 5.6, { trim: st, tone: i + 1 })); sides(p, A, [-60, -65], (E, i) => light(E, 0, 3.2, 0, 2, 6.6, { trim: st, tone: i })); D.box(-39, 0.5, 0, 60.5, 1.6, A * 2 + 0.4, st, CUT, 'tb');
  p.frame(-69, 0, 0, Math.PI); rose(D, 0, 18.4, 0, 2.6, st); for (const z of [-5.4, 0, 5.4]) light(D, 0, 4, z, 2.2, 8.4, { trim: st, tone: 4 }); for (const z of [-12.4, 12.4]) light(D, 0, 3.2, z, 2, 6.6, { trim: st, plain: 0x2b343b }); p.frame();
  // The porch: a flight of steps, four pairs of columns, a balustrade with the arms of the church, white walls inside.
  p.box(-3.8, 6.02, 0, 1.6, 13, 16.4, st, CUT, 'kb'); D.box(-3.8, 18, 0, 1.6, 13, 16.4, b, B, 'kb'); p.box(-1.4, Y / 2 - 0.3, 0, 4, Y + 0.6, 16.4, st, CUT, 'kb'); steps(p, 0.6, 4.6, Y, 0.05, 14, 0xd6cebd, [-4.7, 0, 4.7]);
  for (const c of [-7.2, -2.5, 2.5, 7.2]) { D.box(0, Y + 0.25, c, 1.1, 0.5, 2.1, st, CUT); for (const e of [-0.52, 0.52]) { p.column(0, c + e, Y + 0.5, 11, 0.4, st, CUT, 14); D.cyl(0, c + e, 10.15, 10.95, 0.36, 0.58, 10, st, CUT); D.box(0, 11, c + e, 1, 0.2, 1, st, CUT); } }
  p.box(-1.5, 11.75, 0, 4.2, 1.3, 16.6, st, CUT); D.box(-1.4, 12.5, 0, 4.6, 0.35, 17.2, st, CUT); balusters(D, 0.35, -7.4, -2, 12.7, 1.25, st); balusters(D, 0.35, 2, 7.4, 12.7, 1.25, st); for (const z of [-7.8, -4.9, 4.9, 7.8]) D.box(0.35, 13.35, z, 0.7, 1.35, 0.8, st, CUT); D.box(0.35, 13.6, 0, 0.6, 1.9, 4, st, CUT); arc(D, 0.1, 14.5, 0, 0, 1.5, 0.6, st, CUT); D.ball(0.68, 14.3, 0, 0.12, 0.95, 0.75, 12, 0xd9cfb8, CUT); for (const s of [1, -1]) { D.ball(0.6, 13.9, s * 1.25, 0.2, 0.7, 0.4, 8, st, CUT); D.ball(0.6, 15.4, s * 0.55, 0.2, 0.3, 0.4, 8, st, CUT); }
  p.board(9.4, 0.62, (c, W, h) => { box(c, 0, 0, W, h, '#ebe4d4'); write(c, 'ST. MARY OF THE ANGELS', W / 2, h / 2, W * 0.94, h * 0.72, '#7a6a55', { font: SERIF, weight: 700 }); }, 0.615, 11.75, 0, { px: 80 });
  for (const z of [-5, 0, 5]) { p.frame(-3, Y, z); D.box(0.12, 2.2, 0, 0.24, 4.4, 3, st, CUT, 'kb'); for (const s of [1, -1]) D.box(0.26, 1.5, s * 0.52, 0.06, 3, 1, 0x7a2f26, M.BOARDS, 'kb'); D.box(0.27, 3.1, 0, 0.14, 0.2, 2.4, st, CUT, 'k'); light(D, 0.24, 4.7, 0, 1.9, 1.5, { trim: st, tone: 1 }); arc(D, 0.1, 5.25, 0, 1.15, 1.5, 0.34, st, CUT); p.frame(); lantern(p, -2.5, z + 2.5, Y + 3); }
  wheel(D, -3, 17.4, 0, 2.6, st, { ring: 0.65 }); arc(D, -3, 17.4, 0, 3.75, 4.35, 0.3, st, CUT, 0, Math.PI, 20); for (const s of [1, -1]) D.box(-2.85, 17.2, s * 5.6, 0.3, 0.5, 3.6, st, CUT, 'k'); D.box(-3.4, 24.6, 0, 1.4, 0.5, 16.4, st, CUT); D.box(-3.4, 22.6, 0, 1, 0.3, 16.4, st, CUT, 'k');
  for (const s of [1, -1]) {
    const z = s * 12.7; p.box(-4.9, 5.4, z, 9.4, 11.8, 9.4, b, B, 'tb'); D.box(-4.9, 0.6, z, 9.9, 1.8, 9.9, st, CUT, 'b'); D.box(-4.9, 11.7, z, 9.7, 1, 9.7, st, CUT, 't'); D.box(-4.9, 12.4, z, 10, 0.35, 10, st, CUT); D.box(-4.9, 13.4, z, 9.3, 0.3, 9.3, st, CUT); p.block(rect(-9.6, -0.2, z - 4.7, z + 4.7), 8, s > 0 ? 42 : 35.6);
    const y = s > 0 ? 31.4 : 25;
    around(p, -4.9, z, 4.5, (E, i) => {
      const out = i === 0 || i === (s > 0 ? 3 : 1);
      if (out) { for (const u of [-1.5, 1.5]) light(E, 0.2, 5.6, u, 1.1, 2.9, { trim: st, plain: 0x2b343b }); }
      if (out) { E.box(0.1, 16.3, 0, 0.3, 3.6, 2.5, st, CUT, 'k'); E.box(0.27, 16.2, 0, 0.05, 2.7, 1.4, 0x4b5a63, M.WINDOW, 'k'); arc(E, 0, 18, 0, 0, 1.45, 0.34, st, CUT, 0.5, Math.PI - 0.5, 8); E.box(0.24, 19.2, 0, 0.36, 0.8, 0.5, st, CUT, 'k'); E.box(0.2, 14.4, 0, 0.44, 0.3, 3, st, CUT, 'k'); }
      for (const u of [-2, 2]) { E.box(0.04, y - 5, u, 0.1, 1.6, 0.35, DARK, 0, 'k'); E.box(0.07, y - 6, u, 0.2, 0.24, 0.8, st, CUT, 'k'); }
      bells(E, -0.1, y + 1.5, 3, 6, st); E.box(0.08, y + 0.75, 0, 0.3, 0.6, 1, st, CUT, 'k'); for (const e of [1, -1]) E.box(0.2, y + 0.9, e * 3.4, 0.5, 0.5, 1.4, st, CUT, 'k');
    });
  }
  foot(p, -68.7, -9.3, -A, A); foot(p, -55.8, -38.6, -20.2, 20.2, 0.36); for (const s of [1, -1]) foot(p, -9.6, -0.2, s * 12.7 - 4.7, s * 12.7 + 4.7, 0.25);
  // The angels along the roof.
  for (const s of [1, -1]) { for (const x of [-12, -17.8, -23.6, -29.4, -35.2]) winged(D, x, 24.6, s * 8.3, 2.7, -s * Q, st); for (const x of [-39.4, -55]) winged(D, x, 24.6, s * 20.1, 2.7, -s * Q, st); winged(D, -47.2, 28, s * 20.1, 2.7, -s * Q, st); winged(D, -3.4, 24.8, s * 7, 2.7, 0, st); }
}
