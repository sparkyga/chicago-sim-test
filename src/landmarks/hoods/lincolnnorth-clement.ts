import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { corbels, path, planks, ring } from '../exteriors/arches';
import { core, rect, span } from '../exteriors/churches';
import { railing, type Kit, type Place } from '../exteriors/kit';
import { arc, knob, lancet, steps } from '../exteriors/masonry';
import { bar, cross, pitched, roofed, stage } from '../exteriors/roofs';

/** St. Clement, 1918, after photos from the front, the northwest and above: a cross of pale limestone with a green dome, two square belfries under black tiles, a rose of
 *  twelve petals in three of its gables, three doors under small gables of their own, and a round choir with a lower ring about it. The outline is the measured one; heights are
 *  read off the photos and fit the 27.9 m of the survey, which are the cross. The east side follows the west side. */
const ST = M.STONE, CUT = M.CONCRETE, G = M.GLOSS, Q = Math.PI / 2, TAU = Math.PI * 2;
const STONE = 0xcfc7b6, TRIM = 0xdcd5c5, TILE = 0x3d4348, COPPER = 0x86ab94, RIB = 0x6f9a87, DARK = 0x262c33, BLUE = 0x3c4a63, WOOD = 0x4a3026;
/** Middle of the front, ground and turn: +x points out of the front, to the south. */
export const AT: [number, number, number, number] = [319.98, 7.45, -894.97, -Q + 0.0417];
/** Towers, nave, transept, crossing, choir. */
const TW = 4.4, TZ = 6.1, NAVE = 7.6, CX = -26.1, ARM = 13.2, HALF = 8.2, CUBE = 18.1, APSE = -35.3;

/** Rose window: a deep moulded ring with twelve blocks on it, twelve petals on little columns round a hub. */
function rose(D: Shape, x: number, y: number, z: number, r: number) {
  D.disc(x + 0.02, y, z, r, 24, BLUE, M.TAIL); D.disc(x + 0.03, y, z, r * 0.97, 24, 0x4d5c70, M.WINDOW);
  arc(D, x, y, z, r, r + 0.32, 0.16, TRIM, CUT, 0, TAU, 24); arc(D, x, y, z, r + 0.32, r + 0.62, 0.34, STONE, CUT, 0, TAU, 24); arc(D, x, y, z, r + 0.62, r + 0.74, 0.42, TRIM, CUT, 0, TAU, 24);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU, P = (e: number, t = a): number[] => [x + 0.14, y + Math.sin(t) * e, z + Math.cos(t) * e];
    D.beam(P(r * 0.2), P(r * 0.62), 0.13, TRIM); if (!(i % 3)) { const [bx, by, bz] = P(r + 0.47); D.box(bx + 0.22, by, bz, 0.2, 0.3, 0.3, TRIM); }
    const m = a + TAU / 24, [, my, mz] = P(r * 0.68, m), k = r * 0.68 * Math.sin(TAU / 24) * 0.98; arc(D, x + 0.06, my, mz, k, k + 0.12, 0.1, TRIM, 0, m - Q - 0.25, m + Q + 0.25, 7);
  }
  arc(D, x, y, z, r * 0.13, r * 0.23, 0.18, TRIM, CUT, 0, TAU, 12); arc(D, x, y, z, r * 0.94, r, 0.12, TRIM, 0, 0, TAU, 24);
}
/** Coping of a gable: a slab, with steps of little blocks hanging under it, and a stone cross in a ring on top. */
function gable(D: Shape, x: number, half: number, y0: number, y1: number, top = true) {
  for (const s of [1, -1]) { bar(D, [x, y0, s * half], [x, y1, 0], 0.5, TRIM, CUT); const n = Math.round(half / 0.62); for (let i = 0; i < n; i++) { const e = (i + 0.6) / n; D.box(x + 0.08, y0 + (y1 - y0) * (1 - e) - 0.72, s * half * e, 0.3, 0.5, 0.32, TRIM, 0, 'k'); } bar(D, [x - 0.02, y0 - 1, s * half], [x - 0.02, y1 - 1, 0], 0.2, TRIM); }
  if (top) { D.box(x, y1 + 0.4, 0, 0.4, 0.5, 0.45, TRIM, CUT); arc(D, x - 0.08, y1 + 1.05, 0, 0.24, 0.42, 0.16, TRIM, 0, 0, TAU, 10); for (const [h, w] of [[0.95, 0.16], [0.16, 0.95]]) D.box(x, y1 + 1.05, 0, 0.18, h, w, TRIM); }
}
/** Small windows with round heads in one wall. */
const lights = (D: Shape, y: number, zs: number[], w: number, h: number, o: { ring?: number } = {}) => { for (const z of zs) lancet(D, 0, y, z, w, h, { trim: TRIM, glass: DARK, ring: 0.16, n: 6, ...o }); };

function belfry(p: Place, s: 1 | -1) {
  const D = p.draw, h = TW / 2, x = -h - 0.1, z = s * TZ, T = 17.2;
  p.block(rect(x - h, x + h, z - h, z + h), -0.6, T); D.box(x, 6.2, z, TW, 13.6, TW, STONE, ST, 'tb'); D.box(x, 0.5, z, TW + 0.3, 2.2, TW + 0.3, STONE, ST, 'b'); D.box(x, 1.62, z, TW + 0.36, 0.16, TW + 0.36, TRIM);
  // Belfry: dark inside, three arches on two pairs of columns, a heavy cornice, black tiles.
  D.box(x, 14.4, z, TW - 1, 3.2, TW - 1, 0x1c1f22, 0, 'tb'); D.box(x, 13, z, TW + 0.3, 0.26, TW + 0.3, TRIM, CUT);
  for (let i = 0; i < 4; i++) { const a = i * Q; p.frame(x + Math.cos(a) * h, 0, z - Math.sin(a) * h, a);
    const R = 0.5, at = [-1.12, 0, 1.12], sp = 14.85; for (const e of [1, -1]) D.box(-0.25, 14.5, e * 1.94, 0.5, 2.8, 0.52, STONE, CUT, 'tb');
    // Wall over the arches, cut along them.
    for (const m of at) for (let j = 0; j < 8; j++) { const t = (Math.PI * j) / 8, u = (Math.PI * (j + 1)) / 8, c = (q: number): [number, number] => [sp + Math.sin(q) * R, m + Math.cos(q) * 0.56], [ya, za] = c(t), [yb, zb] = c(u); D.quad([0, ya, za], [0, yb, zb], [0, 15.95, zb], [0, 15.95, za], STONE, CUT); D.quad([0, ya, za], [-0.4, ya, za], [-0.4, yb, zb], [0, yb, zb], TRIM); }
    for (const m of at) ring(D, -0.02, sp, m, R + 0.03, 0.13, 0, 0.1, TRIM, 0, { n: 8, jambs: false });
    for (const m of [-0.56, 0.56]) { D.cyl(-0.12, m, 13.3, 14.6, 0.13, 0.11, 7, TRIM); D.cyl(-0.42, m, 13.3, 14.6, 0.13, 0.11, 6, TRIM); D.box(-0.25, 14.72, m, 0.6, 0.26, 0.34, TRIM); D.box(-0.25, 13.22, m, 0.56, 0.18, 0.34, TRIM); }
    corbels(D, 0, 16.35, -h, h, TRIM, 0, { step: 0.55, h: 0.36, d: 0.22 }); D.box(0.12, 16.05, 0, 0.24, 0.14, TW + 0.3, TRIM, 0, 'k');
    if (i !== 1 && i !== 3 || (i === 1 ? s < 0 : s > 0)) { // the two sides that show
      for (const q of [0.32, 0.18]) ring(D, 0, 11.15, 0, q + 0.28, 0.16, 0, 0.12 + (0.32 - q), TRIM, 0, { n: 8, jambs: false }); D.box(0.07, 8.6, 0.62, 0.14, 5.2, 0.16, TRIM, 0, 'k'); D.box(0.07, 8.6, -0.62, 0.14, 5.2, 0.16, TRIM, 0, 'k');
      D.box(0.03, 9.9, 0, 0.06, 2.4, 0.42, DARK, M.WINDOW, 'k'); D.box(0.03, 7, 0, 0.06, 1.9, 0.42, DARK, M.WINDOW, 'k'); D.box(0.12, 5.9, 0, 0.26, 0.24, 1.7, TRIM, 0, 'k'); D.box(0.05, 5.1, 0, 0.1, 0.8, 0.8, TRIM, CUT, 'k');
      lights(D, 2.3, [-0.95, 0, 0.95], 0.42, 1.25); D.box(0.17, 0.55, 0.6, 0.06, 0.9, 0.4, DARK, M.GLASS, 'k'); D.box(0.17, 0.55, -0.6, 0.06, 0.9, 0.4, DARK, M.GLASS, 'k');
    } p.frame(); }
  D.box(x, T - 0.42, z, TW + 0.7, 0.32, TW + 0.7, TRIM, CUT); stage(D, x, z, T - 0.26, T + 1.75, (h + 0.55) * Math.SQRT2, 0.1, 4, TILE, M.SHINGLE, { turn: Math.PI / 4 }); for (let i = 0; i < 4; i++) { const a = i * Q + Math.PI / 4, r = (h + 0.55) * Math.SQRT2; D.beam([x + Math.cos(a) * r, T - 0.2, z + Math.sin(a) * r], [x, T + 1.8, z], 0.16, 0x33383c); } knob(D, x, T + 2.1, z, 0.24, 0.42, 0x2b3034, 7); p.block(rect(x - 1.4, x + 1.4, z - 1.4, z + 1.4), T, T + 1.4);
}

/** The three doors: arches in a stone porch, a gable over each, piers with pointed caps between them. */
function doors(p: Place) {
  const D = p.draw, S = 3.05, F = 1.25, X = 1.15, R = 0.92, sp = F + 2.55, top = 5.35;
  p.floor(-0.6, -4.9, X + 0.5, 4.9, F, 0xc9c1b0, CUT, 1.6);
  for (const z of [-S, 0, S]) {
    planks(D, -0.02, F, z, R, 2.62, WOOD); D.disc(0.02, sp + 0.05, z, R, 14, 0x3a2a20, M.BOARDS);
    for (let i = 0; i < 10; i++) { const a = (Math.PI * i) / 10, b = (Math.PI * (i + 1)) / 10, c = (t: number): [number, number] => [sp + Math.sin(t) * R, z + Math.cos(t) * R], [ya, za] = c(a), [yb, zb] = c(b); D.quad([X, ya, za], [X, yb, zb], [X, top, zb], [X, top, za], STONE, CUT); D.quad([X, ya, za], [0, ya, za], [0, yb, zb], [X, yb, zb], TRIM, CUT); }
    ring(D, X, sp, z, R, 0.2, 0, 0.1, TRIM, 0, { jambs: false }); ring(D, X, sp, z, R + 0.2, 0.16, 0, 0.2, STONE, 0, { jambs: false });
    pitched(D, [X, z], [0, z], 1.18, top, top + 0.95, 0xb9b2a2, CUT, { wall: STONE, wallCode: CUT }); p.frame(X + 0.05, 0, z); for (const s of [1, -1]) { bar(D, [0, top - 0.04, s * 1.24], [0, top + 1.05, 0], 0.22, TRIM); for (let i = 0; i < 3; i++) D.box(0.06, top + 0.78 - i * 0.29 - 0.25, s * (0.2 + i * 0.34), 0.14, 0.2, 0.16, TRIM, 0, 'k'); } knob(D, 0, top + 1.25, 0, 0.17, 0.26, TRIM, 6); p.frame();
  }
  for (let i = 0; i < 4; i++) { const z = -4.58 + i * S, w = S - R * 2; p.box(X / 2, (F + sp) / 2, z, X, sp - F, w, STONE, CUT, 'kb'); D.box(X / 2, (sp + top) / 2, z, X, top - sp, w, STONE, CUT, 'kb');
    D.box(X + 0.12, 3.1, z, 0.5, 6.4, 0.62, STONE, CUT, 'kb'); D.box(X + 0.12, 5.9, z, 0.7, 0.2, 0.82, TRIM); stage(D, X + 0.12, z, 6, 6.75, 0.5, 0.03, 4, TRIM, CUT, { turn: Math.PI / 4 }); for (const s of [1, -1]) D.cyl(X + 0.12, z + s * 0.45, F, sp, 0.1, 0.1, 7, TRIM); }
  steps(p, X + 0.5, X + 3.1, F, 0.02, 9.4, 0xc3bbaa, [-4.5, -S / 2, S / 2, 4.5], false);
  for (const z of [-S / 2 - 0.05, S / 2 + 0.05, -4.9, 4.9]) { const x = X + 3.6, y = p.under(x, z); D.cyl(x, z, y - 0.1, y + 0.3, 0.16, 0.12, 8, 0x202426); D.cyl(x, z, y + 0.3, y + 2.6, 0.06, 0.05, 6, 0x202426); D.box(x, y + 2.86, z, 0.26, 0.46, 0.26, 0xffe2a6, M.LAMP); D.box(x, y + 3.13, z, 0.38, 0.1, 0.38, 0x202426); p.post(x, z, 0.14, y, y + 3); }
}

export function clement(k: Kit) {
  const [X, Y, Z, A] = AT, p = k.at(X, Z, A, Y), D = p.draw;
  // Front between the towers, and the nave behind it.
  D.box(-0.9, 6.2, 0, 1.2, 13.6, 8, STONE, ST, 'tb'); pitched(D, [-0.3, 0], [-1.5, 0], 4.2, 12.6, 16.6, TILE, M.SHINGLE, { wall: STONE, wallCode: ST }); p.block(rect(-1.5, 0, -4.2, 4.2), -0.6, 13.6); p.frame(-0.3); gable(D, 0.12, 4.2, 12.65, 16.8); rose(D, 0, 9.4, 0, 2.05); p.frame();
  for (const s of [1, -1] as const) belfry(p, s);
  doors(p);
  p.box(-10.4, 4.6, 0, 18, 10.4, NAVE * 2, STONE, ST, 'tb'); roofed(p, [-1.4, 0], [-19, 0], NAVE, 9.8, 15.4, TILE, M.SHINGLE, { wall: STONE, wallCode: ST, over: 0.25 }); core(D, -18, -4.7, NAVE - 0.5, 9.6);
  for (const s of [1, -1]) { p.frame(0, 0, s * NAVE, -s * Q); const u = (x: number) => (s > 0 ? -x : x); for (const x of [-7.2, -11, -14.8]) lights(D, 4.6, [u(x)], 1.3, 3.8); for (const x of [-7.2, -11, -14.8]) lights(D, 0.9, [u(x)], 0.6, 1.3); corbels(D, 0, 9.45, u(-4.7) < u(-18) ? u(-4.7) : u(-18), u(-4.7) < u(-18) ? u(-18) : u(-4.7), TRIM, 0, { step: 0.8 }); p.frame(); }
  // Transept: the same gable twice, a rose over two windows, and a little round turret with a green cap at its corners.
  D.box(CX, 6.4, 0, HALF * 2, 14, ARM * 2, STONE, ST, 'tb'); p.block(rect(CX - HALF, CX + HALF, -ARM, ARM), -0.6, 13.4); roofed(p, [CX, ARM - 0.1], [CX, -ARM + 0.1], HALF, 13.4, 17, COPPER, G, { wall: STONE, wallCode: ST });
  for (const s of [1, -1]) {
    p.frame(CX, 0, s * ARM, -s * Q); gable(D, 0.06, HALF - 0.4, 13.2, 17.1); rose(D, 0, 9.3, 0, 2.05); lights(D, 2.6, [-2.4, 2.4], 0.95, 2.7); lights(D, 2.9, [0], 0.95, 2.4); D.box(0.1, 1.7, 0, 0.2, 0.2, HALF * 2 + 0.1, TRIM, 0, 'k'); for (const e of [1, -1]) D.box(0.12, 6.4, e * (HALF - 0.7), 0.24, 13.4, 1.4, STONE, ST, 'k'); p.frame();
    for (const e of s > 0 ? [1, -1] : []) { const x = CX + e * (HALF - 0.35), z = s * (ARM - 0.9); D.cyl(x, z, -0.6, 7.2, 1.6, 1.6, 14, STONE, ST, false); D.cyl(x, z, 6.9, 7.3, 1.8, 1.85, 14, TRIM, CUT); D.ball(x, 7.3, z, 1.62, 1.35, 1.62, 14, COPPER, G, 0, 1); knob(D, x, 8.75, z, 0.14, 0.3, RIB); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; p.frame(x + Math.cos(a) * 1.57, 0, z + Math.sin(a) * 1.57, -a); lights(D, 4.7, [0], 0.36, 1.5, { ring: 0.1 }); } p.frame(); p.post(x, z, 1.6, -0.5, 8); }
  }
  // Crossing, drum and dome.
  D.box(CX, 15.4, 0, 15.4, 5.5, 15.4, STONE, ST, 'b'); D.box(CX, CUBE - 0.1, 0, 16, 0.36, 16, TRIM, CUT); D.box(CX, CUBE - 1, 0, 15.6, 0.16, 15.6, TRIM); p.block(rect(CX - 7.7, CX + 7.7, -7.7, 7.7), 12, CUBE);
  const N = 24, r = 6.5, y0 = CUBE + 0.05, y1 = 20.75; D.cyl(CX, 0, y0, y1, r, r, N, STONE, CUT, false);
  for (let i = 0; i < N; i++) { const a = ((i + 0.5) / N) * TAU, c = Math.cos(a), s = Math.sin(a); p.frame(CX + c * r * 0.992, 0, s * r * 0.992, -a); lights(D, 18.7, [0], 0.72, 1.55, { ring: 0.12 }); const b = (i / N) * TAU; p.frame(CX + Math.cos(b) * r, 0, Math.sin(b) * r, -b); D.box(0.3, 19.6, 0, 0.8, 3, 0.55, STONE, CUT, 'b'); D.box(0.32, 21.15, 0, 0.9, 0.16, 0.66, TRIM); stage(D, 0.3, 0, 21.2, 21.75, 0.36, 0.2, 4, TRIM, CUT, { turn: Math.PI / 4, cap: true }); }
  p.frame(); D.cyl(CX, 0, 20.6, 20.95, r + 0.3, r + 0.42, N, TRIM, CUT);
  const H = 5.35, P = (i: number, j: number, m: number, e = 0) => { const a = (i / m) * TAU, t = (j / 9) * 1.5; return [CX + Math.cos(a) * (Math.cos(t) * 6.55 + e), 20.9 + Math.sin(t) * H + e * 0.4, Math.sin(a) * (Math.cos(t) * 6.55 + e)]; };
  for (let i = 0; i < 48; i++) for (let j = 0; j < 9; j++) D.quad(P(i + 1, j, 48), P(i, j, 48), P(i, j + 1, 48), P(i + 1, j + 1, 48), i % 2 ? COPPER : 0x7da08b);
  p.block(Array.from({ length: 12 }, (_, i): [number, number] => [CX + Math.cos((i / 12) * TAU) * 6.4, Math.sin((i / 12) * TAU) * 6.4]), 17, 23.4); p.block(Array.from({ length: 10 }, (_, i): [number, number] => [CX + Math.cos((i / 10) * TAU) * 4, Math.sin((i / 10) * TAU) * 4]), 23, 25.6);
  D.cyl(CX, 0, 26.1, 26.45, 0.6, 0.45, 10, RIB, G); knob(D, CX, 26.65, 0, 0.3, 0.3, RIB, 8); cross(D, CX, 0, 26.7, 1.25, RIB, G, Q);
  // Choir: a low ring under a green roof, a round wall with a frieze of arches, a flat cone of copper.
  const M2 = 28, low = 8.8, up = 6.9, wall = (rr: number, ya: number, yb: number) => { for (let i = 0; i < M2; i++) { const a = Q + (i / M2) * Math.PI, b = Q + ((i + 1) / M2) * Math.PI, c = (t: number, y: number, q = rr) => [APSE + Math.cos(t) * q, y, Math.sin(t) * q]; D.quad(c(b, ya), c(a, ya), c(a, yb), c(b, yb), STONE, ST); } };
  const band = (rr: number, y: number, h: number, d: number, c = TRIM) => { for (let i = 0; i < M2; i++) { const a = Q + (i / M2) * Math.PI, b = Q + ((i + 1) / M2) * Math.PI, q = (t: number, e: number, yy: number) => [APSE + Math.cos(t) * e, yy, Math.sin(t) * e]; D.quad(q(b, rr + d, y), q(a, rr + d, y), q(a, rr + d, y + h), q(b, rr + d, y + h), c); D.quad(q(b, rr + d, y + h), q(a, rr + d, y + h), q(a, rr, y + h), q(b, rr, y + h), c); D.quad(q(a, rr + d, y), q(b, rr + d, y), q(b, rr, y), q(a, rr, y), c); } };
  wall(low, -0.6, 6.3); wall(up, 6.3, 13.4); band(low, 6.2, 0.35, 0.25); band(low, 1.7, 0.18, 0.12); band(up, 13.1, 0.4, 0.4); band(up, 11.2, 0.16, 0.14);
  const cone = (r0: number, ya: number, r1: number, yb: number) => { for (let i = 0; i < M2; i++) { const a = Q + (i / M2) * Math.PI, b = Q + ((i + 1) / M2) * Math.PI, q = (t: number, e: number, y: number) => [APSE + Math.cos(t) * e, y, Math.sin(t) * e]; D.quad(q(b, r0, ya), q(a, r0, ya), q(a, r1, yb), q(b, r1, yb), i % 2 ? COPPER : 0x7da08b); } };
  cone(low + 0.3, 6.5, up, 7.7); cone(up + 0.45, 13.5, 0.1, 15);
  const half = (rr: number): [number, number][] => Array.from({ length: 11 }, (_, i) => { const a = Q + (i / 10) * Math.PI; return [APSE + Math.cos(a) * rr, Math.sin(a) * rr]; });
  p.block(half(low), -0.6, 6.6); p.block(half(up), 6, 13.6);
  span(Q + 0.12, Q + Math.PI - 0.12, 9).forEach((a) => { p.frame(APSE + Math.cos(a) * low * 0.996, 0, Math.sin(a) * low * 0.996, -a); lights(D, 3.4, [0], 0.7, 1.7); D.box(0.04, 0.9, 0, 0.08, 0.8, 0.6, DARK, M.GLASS, 'k'); p.frame(APSE + Math.cos(a) * up * 0.996, 0, Math.sin(a) * up * 0.996, -a); lights(D, 8.4, [0], 0.9, 2.1); });
  for (let i = 0; i < 26; i++) { const a = Q + ((i + 0.5) / 26) * Math.PI; p.frame(APSE + Math.cos(a) * up, 0, Math.sin(a) * up, -a); D.box(0.12, 11.9, 0.4, 0.24, 1.3, 0.16, TRIM, 0, 'kt'); ring(D, 0, 12.55, 0, 0.3, 0.12, 0, 0.22, TRIM, 0, { n: 5, jambs: false }); }
  p.frame();
  loggia(p);
  // Forecourt from the steps to the sidewalk, and the low fence beside it.
  path(p, 4.2, 14.6, -4.8, 4.8, 0xcbc4b4, CUT, 0.05); for (const s of [1, -1]) railing(p, [[4.6, s * 5.4], [14, s * 5.4]], 0.7, 0x24282a);
}
/** The wing to the priests' house: round windows with a frieze below, an open gallery on short posts under a tiled roof above. */
function loggia(p: Place) {
  const D = p.draw, z0 = -19.5, z1 = -8.3, m = (z0 + z1) / 2, l = z1 - z0, x = -0.6, d = 4.6, H = 4.9; p.box(x - d / 2, H / 2 - 0.3, m, d, H + 0.6, l, STONE, ST, 'b'); D.box(x - d + 0.9, 6.3, m, 1.6, 2.8, l, 0x5b5348, 0, 'b'); p.block(rect(x - d, x - d + 1.7, z0, z1), H, 7.8);
  p.frame(x, 0, m); lights(D, 2.1, span(-l / 2 + 0.3, l / 2 - 0.3, 6), 1.05, 1.75); D.box(0.1, H, 0, 0.36, 0.26, l, TRIM, CUT, 'k'); D.box(0.06, 1.5, 0, 0.12, 0.16, l, TRIM, 0, 'k'); for (const z of span(-l / 2 + 1, l / 2 - 1, 4)) D.box(0.03, 0.6, z, 0.06, 0.7, 0.9, DARK, M.GLASS, 'k'); corbels(D, 0, 4.6, -l / 2, l / 2, TRIM, 0, { step: 0.6, h: 0.3 });
  for (let i = 0; i <= 6; i++) D.box(-0.25, 6.05, -l / 2 + 0.2 + ((l - 0.4) * i) / 6, 0.26, 2.2, 0.26, 0x4a3a2c, 0, 'tb'); D.box(-0.25, 5.65, 0, 0.1, 0.1, l, 0x4a3a2c); D.box(-0.25, 7.25, 0, 0.34, 0.24, l, 0x4a3a2c); p.frame();
  roofed(p, [x - d / 2, z1], [x - d / 2, z0], d / 2 + 0.35, 7.35, 8.7, TILE, M.SHINGLE, { wall: STONE, over: 0.1 });
}
