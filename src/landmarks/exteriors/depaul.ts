import * as THREE from 'three';
import { M } from '../../game/art';
import { treeMaterial, U } from '../../render/materials';
import { bareTreeGeometry, carGeometry, treeGeometry } from '../../render/models';
import type { Shape } from '../../world/build/shape';
import { fill, lantern, opening, path, pave, ring } from './arches';
import { person } from './figures';
import { box, label, SERIF, write, type Kit, type Place } from './kit';
import { bar, flat, inset, roofed, square, walls, type XZ } from './roofs';
import { skin } from './stages';

const B = M.BRICK, ST = M.STONE, CUT = M.CONCRETE, brick = 0x8a4a3c, st = 0xd8cdb6, hi = 0xe6ddc9;

/** Brick wall with the name of the campus, between two piers with lamps. */
export function depaul(k: Kit) {
  const p = k.at(-83.5, -500, Math.PI), D = p.draw;
  p.box(0, 0.55, 0, 0.5, 1.6, 6, brick, B, 'b'); D.box(0, 0.12, 0, 0.66, 0.6, 6.1, st, CUT, 'b'); D.box(0, 1.42, 0, 0.72, 0.18, 6.2, hi, CUT);
  for (const a of [0, Math.PI]) p.board(5, 0.72, label('DEPAUL UNIVERSITY', '#f4f1e8', '#1f4f9c', { border: '#d8cdb6', font: SERIF, weight: 700 }), a ? -0.265 : 0.265, 0.88, 0, { a, key: 'dep', px: 96 });
  for (const s of [1, -1]) { p.box(0, 1, s * 3.35, 0.85, 2.6, 0.85, brick, B, 'b'); D.box(0, 0.15, s * 3.35, 1, 0.7, 1, st, CUT, 'b'); D.box(0, 2.36, s * 3.35, 1.05, 0.2, 1.05, hi, CUT); D.box(0, 2.8, s * 3.35, 0.3, 0.55, 0.3, 0xffd999, M.LAMP); D.box(0, 3.1, s * 3.35, 0.44, 0.08, 0.44, 0x24282a); square(D, 0, s * 3.35, 3.14, 3.4, 0.22, 0.03, 0x24282a); for (let i = 0; i < 5; i++) D.ball(0.75 * (i % 2 ? 1 : -1), 0.22, s * (0.6 + i * 0.5), 0.34, 0.3, 0.34, 7, i % 2 ? 0x5a7f3f : 0xc9b23a, M.FOLIAGE); }
}

const HALL: XZ[] = [[-117.7, -521.4], [-117.6, -512.9], [-114.2, -513], [-113.9, -488.5], [-117.2, -488.4], [-117.1, -479.9], [-113.9, -479.9], [-113.8, -472.1], [-102.9, -472.3], [-103, -480], [-99.9, -480.1], [-100.1, -489.4], [-102, -489.4], [-102.3, -513.3], [-100.7, -513.3], [-100.9, -525.3], [-103, -525.3], [-103, -529], [-115, -528.8], [-114.9, -521.4]];
/** Gothic window in a wall that faces +x: `n` lights in two tiers under a round head, with a net of stone above them and a hood round it all. Its sill is at y. */
function tracery(D: Shape, x: number, y: number, z: number, w: number, h: number, n: number, on = false) {
  const r = w / 2, foot = h - r, u = w / n; fill(D, x + 0.03, y, z, r, foot, 0x333d42, on ? M.WINDOW : M.GLASS, 12); ring(D, x - 0.02, y, z, r, 0.2, foot, 0.12, light0, 0, { n: 12 }); ring(D, x, y, z, r + 0.2, 0.17, foot, 0.24, dim, 0, { n: 12, jambs: false }); D.box(x + 0.12, y - 0.1, z, 0.3, 0.2, w + 0.7, light0, 0, 'k'); for (const s of [1, -1]) D.box(x + 0.12, y + foot - 0.08, z + s * (r + 0.42), 0.26, 0.2, 0.36, dim, 0, 'k');
  const t = y + h * 0.42; D.box(x + 0.07, t, z, 0.1, 0.14, w, light0, 0, 'k');
  for (let i = 0; i < n; i++) { const m = z - r + u * (i + 0.5), top = (e: number) => foot + Math.sqrt(Math.max(0, r * r - (Math.abs(m - z) + e) ** 2)); if (i) D.box(x + 0.07, y + top(-u / 2) / 2, m - u / 2, 0.1, top(-u / 2), 0.09, light0, 0, 'ktb'); for (const q of [t - 0.1 - u / 2, y + foot - u * 0.35]) ring(D, x + 0.03, q, m, u / 2 - 0.09, 0.07, 0, 0.07, light0, 0, { n: 6, jambs: false }); if (Math.abs(m - z) < r * 0.8) D.box(x + 0.07, y + (foot + top(0)) / 2 + u * 0.1, m, 0.08, top(0) - foot + 0.1, 0.06, light0, 0, 'ktb'); }
}
/** Stepped buttress on a wall that faces +x: `h` high, with a slope at each step. */
function buttress(D: Shape, x: number, z: number, h: number, w = 0.62, d = 0.95) { const m = h * 0.6, P = (y0: number, y1: number, a: number, b: number) => D.quad([x + a, y0, z + w / 2], [x + a, y0, z - w / 2], [x + b, y1, z - w / 2], [x + b, y1, z + w / 2], dim, CUT); D.box(x + d / 2, m / 2 - 0.3, z, d, m + 0.6, w, lime, ST, 'kbt'); P(m, m + 0.75, d, d * 0.5); D.box(x + d * 0.25, (m + h) / 2, z, d * 0.5, h - m, w, lime, ST, 'kbt'); P(h, h + 0.6, d * 0.5, 0); for (const s of [1, -1]) D.quad([x, m, z + (s * w) / 2], [x + d, m, z + (s * w) / 2], [x + d * 0.5, m + 0.75, z + (s * w) / 2], [x, m + 0.75, z + (s * w) / 2], lime, ST); }
const lime = 0xd3c6ab, light0 = 0xe0d5bd, dim = 0xb8ab90, purple = 0x5f5e6a, copper = 0x5fa590;

/** Cortelyou Commons, the dining hall of the old seminary: a long hall of limestone with six traceried windows between buttresses, and a gabled house with an oriel at each end. Measured from two photos. */
export function commons(k: Kit) {
  const y = k.ground(-97, -500), p = k.at(-108.3, -500, 0, y), D = p.draw, E = 9.5, T = 13.9, R = HALL.map(([x, z]): XZ => [x + 108.3, z + 500]);
  walls(D, R, -0.8, E, lime, ST); p.block(R, -0.6, E); p.block(inset(R, -0.15), -0.6, 1.4);
  R.forEach((a, i) => {
    const b = R[(i + 1) % R.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])));
    D.box(0.1, 0.45, 0, 0.2, 1.8, l + 0.16, lime, ST, 'kb'); D.box(0.13, 1.42, 0, 0.26, 0.16, l + 0.22, light0, 0, 'k'); D.box(0.14, 8.3, 0, 0.28, 0.24, l + 0.24, dim, CUT, 'k'); D.box(0.05, E, 0, 0.42, 0.18, l + 0.2, light0, CUT);
    if (l > 15) { const n = 6, u = l / n; for (let j = 0; j < n; j++) { const z = -l / 2 + u * (j + 0.5); tracery(D, 0, 3.1, z, 1.95, 4.1, 3, j === 2); D.ball(0.3, 8.2, z, 0.12, 0.17, 0.16, 7, dim, CUT); if (j) buttress(D, 0, -l / 2 + u * j, 7.2); } }
    else if (l > 7 && l < 8.4) tracery(D, 0, 2.6, 0, 4.2, 5.2, 4, i > 9); // the ends of the hall beside the two houses
    else if (l > 10 && Math.abs(b[1] - a[1]) < 1) tracery(D, 0, 2.6, 0, 5, 6, 5, true); // the gable ends
    p.frame();
  });
  // Roofs: the hall between its parapets, cross roofs over the four houses, copper along the ridge.
  roofed(p, [0, -29], [0, 27.9], 5.9, E - 0.4, T, purple, M.SHINGLE, { wall: lime, wallCode: ST }); for (const e of [-29.05, 27.95]) for (const s of [1, -1]) bar(D, [s * 6.1, E, e], [0, T + 0.2, e], 0.4, light0, CUT); D.box(0, T + 0.02, -0.5, 0.36, 0.22, 56.6, copper, M.GLOSS);
  for (const [z, x, w] of [[-17.2, -9.4, 8.5], [15.9, -8.9, 8.6], [-19.3, 7.6, 12], [15.25, 8.4, 9.3]]) { const s = Math.sign(x), top = E + w * 0.44; roofed(p, [x - s * 0.05, z], [0, z], w / 2, E - 0.1, top, purple, M.SHINGLE, { wall: lime, wallCode: ST }); for (const e of [1, -1]) bar(D, [x + s * 0.05, E - 0.1, z + e * (w / 2 + 0.1)], [x + s * 0.05, top + 0.15, z], 0.34, light0, CUT); D.box(x / 2, top + 0.03, z, Math.abs(x) - 0.4, 0.2, 0.34, copper, M.GLOSS); D.box(x + s * 0.03, E + w * 0.2, z, 0.08, 1.3, 0.3, 0x333d42, M.GLASS, s > 0 ? 'k' : 'f'); }
  for (const [x, z, h] of [[0.8, -11.5, 3], [-0.6, 21, 3.4]]) { D.box(x, T + h / 2 - 0.8, z, 1.0, h + 1.6, 1.3, lime, ST, 'b'); for (const [e, w] of [[0, 0.2], [-0.3, 0.1]]) D.box(x, T + h + e, z, 1 + w * 2, 0.22, 1.3 + w * 2, light0, CUT); D.box(x, T + 0.1, z, 1.2, 0.3, 1.5, copper, M.GLOSS); }
  // The west houses are plain: two rows of small windows.
  for (const [x, z] of [[-9.35, -17.15], [-8.85, 15.85]]) { p.frame(x, 0, z, Math.PI); for (const e of [-2.4, 0, 2.4]) for (const v of [2.4, 5.6]) { D.box(0.05, v + 0.95, e, 0.1, 2.3, 1.7, light0, CUT, 'k'); opening(D, 0.1, v, e, 1.3, 1.9, { nx: 2, ny: 3, frame: 0x4a4a48, on: e === 0 && v > 4 }); } for (const s of [1, -1]) buttress(D, 0, s * 3.9, 8, 0.6, 0.7); p.frame(); }
  // The two houses on the street, each with an oriel in its gable and a door under it. The one to the south has the door everybody uses.
  for (const [x, z, w, south] of [[8.35, 15.25, 9.3, 1], [7.6, -19.3, 12, 0]] as number[][]) {
    p.frame(x, 0, z, 0); for (const s of [1, -1]) buttress(D, 0, s * (w / 2 - 0.5), 9, 0.8, 1.0);
    if (south) { p.bump(0, 1.3, -3.3, 2.1, -0.6, 5.5); D.box(0.65, 2.4, -0.6, 1.3, 6.2, 5.4, lime, ST, 'kb'); D.box(0.7, 5.5, -0.6, 1.5, 0.3, 5.7, light0, CUT, 'k'); D.quad([1.45, 5.65, 2.25], [1.45, 5.65, -3.45], [0, 6.1, -3.45], [0, 6.1, 2.25], dim, CUT); }
    // Oriel: a canted bay, five lights in front and one on each side.
    const o = 1.05, y0 = south ? 5.9 : 5.0, h = 3.9, a = 1.75, b = 2.35, wall = (za: number, zb: number, xa: number, xb: number, lo: number, hi: number, c: number, code: number) => D.quad([xa, lo, za], [xb, lo, zb], [xb, hi, zb], [xa, hi, za], c, code);
    for (const [lo, hi, c, g, e] of [[y0 - 0.2, y0 + 0.9, lime, ST, 0], [y0 + 0.9, y0 + h, 0x333d42, M.WINDOW, 0], [y0 + h, y0 + h + 1.1, lime, ST, 0.02]]) { wall(b + e, a + e, 0, o + e, lo, hi, c, g); wall(a + e, -a - e, o + e, o + e, lo, hi, c, g); wall(-a - e, -b - e, o + e, 0, lo, hi, c, g); }
    for (const [v, t] of [[y0 - 0.25, 0.26], [y0 + 0.92, 0.18], [y0 + h, 0.24], [y0 + h + 1.1, 0.2]]) { D.box(o / 2 + 0.05, v, 0, o + 0.2, t, a * 2 + 0.36, light0, CUT); for (const s of [1, -1]) D.quad([0, v + t / 2, s * (b + 0.2)], [o + 0.1, v + t / 2, s * (a + 0.1)], [o + 0.1, v - t / 2, s * (a + 0.1)], [0, v - t / 2, s * (b + 0.2)], light0, CUT); D.quad([0, v + t / 2, b + 0.2], [o + 0.12, v + t / 2, a + 0.12], [o + 0.12, v + t / 2, -a - 0.12], [0, v + t / 2, -b - 0.2], light0, CUT); }
    if (!south) for (const [e, q] of [[0.75, 1.5], [0.45, 1.0]]) D.box(o * e * 0.5, y0 - 0.5 - (0.75 - e) * 1.6, 0, o * e, 0.5, q * 2, light0, CUT);
    for (let i = 0; i <= 5; i++) D.box(o + 0.03, y0 + 2.4, -a + (a * 2 * i) / 5, 0.12, 3, i % 5 ? 0.09 : 0.18, light0, 0, 'tb'); for (let i = 0; i < 5; i++) for (const s of [0, 1]) ring(D, o + 0.01, y0 + 2.8 + s * 0.55, -a + (a * 2 * (i + 0.5)) / 5, 0.24, 0.07, 0, 0.07, light0, 0, { n: 6, jambs: false }); D.box(o + 0.04, y0 + 3.6, 0, 0.06, 0.1, a * 2, light0, 0, 'k'); for (const s of [1, -1]) D.beam([0.52, y0 + 0.9, s * (a + 0.3)], [0.52, y0 + h, s * (a + 0.3)], 0.1, light0); for (const e of [-1.1, 0, 1.1]) D.box(o + 0.04, y0 + h + 0.55, e, 0.1, 0.8, 0.42, dim, CUT, 'k');
    // The door: a pointed arch in a square label.
    const dx = south ? 1.3 : 0, dz = south ? -1.6 : 3.4, r = south ? 0.95 : 0.8, sp = south ? 2.0 : 1.7, f = south ? 0.18 : 0.75;
    D.box(dx + 0.05, f + (sp + r) / 2, dz, 0.1, sp + r + 0.8, r * 2 + 1.1, light0, CUT, 'k'); ring(D, dx + 0.08, f, dz, r, 0.24, sp - 0.2, 0.2, dim, CUT, { n: 10 }); fill(D, dx + 0.14, f, dz, r, sp - 0.2, 0x7a4226, M.BOARDS, 10); D.box(dx + 0.17, f + (sp + r) / 2 - 0.1, dz, 0.03, sp + r - 0.25, 0.05, 0x3d2114, 0, 'k'); for (const s of [1, -1]) { D.box(dx + 0.17, f + 1.45, dz + s * r * 0.45, 0.03, 0.62, r * 0.55, 0x4a4438, M.WINDOW, 'k'); D.box(dx + 0.2, f + 1.0, dz + s * 0.1, 0.04, 0.24, 0.05, 0xc9a24a, M.GLOSS); D.box(dx + 0.12, f + sp + r + 0.3, dz + s * (r + 0.05), 0.12, 0.4, 0.3, dim, 0, 'k'); lantern(D, dx + 0.1, f + 2.2, dz + s * (r + 0.75), 0.85); } D.box(dx + 0.14, f + sp + r + 0.55, dz, 0.18, 0.16, r * 2 + 1.3, light0, CUT, 'k');
    if (south) { for (const [e, v] of [[1.5, 0.09], [0.9, 0.18]]) p.floor(x + dx, z + dz - 1.5, x + dx + e, z + dz + 1.5, v, light0, CUT, 0.3); D.box(1.36, 1.42, -3.02, 0.06, 1.1, 0.7, 0x1d2326, 0, 'k'); for (const e of [1.0, 3.2]) opening(D, e < 2 ? 1.3 : 0, 1.6, e, 0.7, 1.5, { frame: light0, ny: 4, nx: 2 }); }
    else { p.floor(x, z + dz - 1.2, x + 1.2, z + dz + 1.2, 0.74, light0, CUT, 0.9); p.stairs(x + 2.6, 0, z + dz, x + 1.2, 0.74, z + dz, 2.2, light0, CUT); for (const e of [-3.4, 5]) opening(D, 0, 1.6, e, 0.9, 1.6, { frame: light0, ny: 4, nx: 2, on: e < 0 }); }
    p.frame();
  }
  p.board(0.6, 1.0, (c, w, h) => { box(c, 0, 0, w, h, '#1d2326'); ['DEPAUL', 'UNIVERSITY', '', 'CORTELYOU', 'COMMONS'].forEach((t, i) => t && write(c, t, w / 2, h * (0.16 + i * 0.17), w * 0.8, h * 0.1, '#e9e2d0', { font: SERIF, weight: 700 })); }, 8.35 + 1.4, 1.42, 15.25 - 3.02, { px: 150 });
  // Green rails and a hedge before the hall, lamps along the street.
  const green = 0x1f4a3c, X = 8.1; for (let i = 0; i < 26; i++) { const z = 9.4 - i * 0.85, g = p.under(X, z); D.box(X, g + 0.6, z, 0.045, 1.0, 0.045, green); if (i < 25) { D.beam([X, g + 1.08, z], [X, p.under(X, z - 0.85) + 1.08, z - 0.85], 0.07, green); D.beam([X, g + 0.2, z], [X, p.under(X, z - 0.85) + 0.2, z - 0.85], 0.045, green); for (const e of [0.21, 0.42, 0.63]) D.box(X, g + 0.64, z - e, 0.022, 0.86, 0.022, green, 0, 'tb'); D.box(X + 0.75, p.under(X + 0.75, z - 0.42) + 0.3, z - 0.42, 0.8, 0.85, 0.87, i % 2 ? 0x4a6e3c : 0x527843, M.FOLIAGE, 'b'); } } p.fence(X, 9.4, X, -11.9, -0.4, 1.1); p.block([[X + 0.35, 9.4], [X + 1.15, 9.4], [X + 1.15, -11.9], [X + 0.35, -11.9]], -0.4, 0.7);
  for (const z of [10.9, 0, -12.9]) { let x = 11; const road = () => { const [u, , v] = p.world(x, 0, z); return [1, 3, 4, 5].includes(k.g.world.classAt(u, v)); }; while (x > 9.7 && road()) x -= 0.25; x -= 0.4; const g = p.under(x, z), post = 0x6f8291; D.cyl(x, z, g - 0.1, g + 0.6, 0.18, 0.11, 10, post); D.cyl(x, z, g + 0.6, g + 3.2, 0.07, 0.05, 8, post); D.cyl(x, z, g + 3.15, g + 3.3, 0.09, 0.16, 10, post); D.ball(x, g + 3.58, z, 0.23, 0.32, 0.23, 12, 0xf2d58a, M.SIGN); D.cyl(x, z, g + 3.86, g + 4.0, 0.12, 0.02, 8, post); p.post(x, z, 0.16, g, g + 3.5); }
}

const BRK = 0x9c5542, PALE = 0xd8d5cc, FR = 0x4b4744;
/** Wide window in threes, with a stone lintel over it. */
const wide = (D: Shape, x: number, y: number, z: number, w: number, h: number, on: boolean, lintel = true) => { opening(D, x, y, z, w, h, { frame: FR, nx: 4, ny: 2, on, glass: 0x3c4a50 }); D.box(x + 0.05, y + h / 2, z, 0.09, h, 0.16, FR, 0, 'k'); D.box(x + 0.07, y - 0.1, z, 0.18, 0.16, w + 0.3, st, 0, 'k'); if (lintel) D.box(x + 0.06, y + h + 0.3, z, 0.14, 0.5, w + 0.5, PALE, CUT, 'k'); };
/** Part of a brick wall from z0 to z1, `n` windows on each of three floors. With `pale` the top floor is of stone. */
function wing(q: Place, z0: number, z1: number, n: number, H: number, o: { pale?: boolean; seed?: number; piers?: boolean; low?: boolean } = {}) {
  const D = q.draw, l = z1 - z0, m = (z0 + z1) / 2, u = l / Math.max(1, n), w = Math.min(3.1, u - 1.3), { pale, seed = 0, piers, low = true } = o, x = 0.14; skin(q, z0, z1, -0.4, pale ? 10.5 : H, BRK, B, x); D.box(0.14, 0.2, m, 0.28, 1.1, l, st, CUT, 'kb');
  for (const [y, h] of [[5.2, 0.28], [10.4, 0.26]]) D.box(0.16, y, m, 0.32, h, l + 0.04, PALE, CUT, 'k'); if (pale) { D.box(0.08, 12.6, m, 0.16, 4.2, l, PALE, CUT, 'k'); D.box(0.2, 14.75, m, 0.5, 0.3, l + 0.3, 0xa9acad); } else D.box(0.2, H, m, 0.55, 0.3, l + 0.3, st, CUT);
  for (let i = 0; i < n; i++) { const z = z0 + u * (i + 0.5), on = (e: number) => (i * 5 + e * 3 + seed) % 7 < 2; if (low) wide(D, x, 0.75, z, w, 2.0, on(0)); wide(D, x, 5.5, z, w, 2.3, on(1)); if (pale) for (const e of [-0.27, 0.27]) wide(D, 0.16, 10.65, z + e * u, w * 0.6, 1.95, on(2 + e), false); else wide(D, x, 10.7, z, w, 2.5, on(2)); if (piers) D.box(0.24, H / 2, z0 + u * i, 0.2, H, 0.7, BRK, B, 'kb'); }
}

/** Student center: the corner of Belden and Sheffield, brick under a top floor of pale stone, with a glass bay over the doors between two wings. Before it stands Monsignor Egan in bronze. */
export function studentCenter(k: Kit) {
  const y = k.ground(-304, -381), side = (ax: number, az: number, bx: number, bz: number) => k.wall(ax, az, bx, bz, y);
  // East side along Sheffield: nearly blank, with slots of glass. North side along Belden: the corner, then a long wing. The other two are plain.
  const e = side(-303.82, -326.42, -305.25, -366.85), E = e.draw; wing(e, -20.2, -8, 0, 15.6); wing(e, -8, 20.2, 5, 15.6, { seed: 3, piers: true }); for (const z of [-10.6, -16.6]) { E.box(0.18, 10.1, z, 0.08, 10, 1.0, FR, 0, 'k'); E.box(0.23, 10.1, z, 0.03, 9.8, 0.8, 0x3c4a50, M.WINDOW, 'k'); for (let i = 1; i < 6; i++) E.box(0.26, 5.1 + i * 1.65, z, 0.03, 0.08, 0.9, FR, 0, 'k'); } E.box(0.2, 1.3, -13.6, 0.1, 2.2, 2.6, 0x6f6a62, M.LOUVER, 'kb');
  const n = side(-315.92, -383.17, -373.69, -381.72); wing(n, 17.9, 28.9, 2, 15, { pale: true, seed: 1 }); wing(n, -28.9, 17.9, 9, 15.7, { seed: 4, piers: true }); n.draw.box(0.22, 7.8, 17.5, 0.34, 15.9, 0.9, BRK, B, 'kb');
  const c = side(-314.51, -376.08, -315.92, -383.17), C = c.draw; wing(c, -3.6, 3.6, 1, 15, { pale: true, seed: 5 }); for (const z of [-2.9, 3.0]) C.box(0.2, 2.2, z, 0.1, 1.7, 0.16, 0xf6f1e2, M.SIGN);
  c.board(5.4, 1.05, (g, w, h) => { box(g, 0, 0, w, h, '#9c5542'); write(g, 'DEPAUL UNIVERSITY', w / 2, h * 0.28, w * 0.96, h * 0.4, '#e9e6de', { font: SERIF, weight: 700, lit: true }); write(g, 'STUDENT CENTER', w / 2, h * 0.74, w * 0.8, h * 0.4, '#e9e6de', { font: SERIF, weight: 700, lit: true }); }, 0.16, 4.35, 0.2, { px: 90 }); for (const z of [28.4, 22.6]) n.draw.box(0.2, 2.2, z, 0.1, 1.7, 0.16, 0xf6f1e2, M.SIGN);
  wing(side(-382.15, -321.46, -308.1, -323.59), -37, 37, 13, 15.6, { seed: 2, piers: true }); wing(side(-308.1, -326.42, -303.82, -326.42), -2.1, 2.1, 1, 15.6, { seed: 6 }); wing(side(-308.1, -323.59, -308.1, -326.42), -1.4, 1.4, 0, 15.6); wing(side(-383.69, -368.28, -382.15, -321.46), -23.4, 23.4, 8, 15.6, { seed: 1 });
  // Behind the bay: glass doors below, the pale top floor above.
  for (const [ax, az, bx, bz] of [[-305.25, -366.85, -308.81, -373.95], [-308.81, -373.95, -314.51, -376.08]]) { const q = side(ax, az, bx, bz), D = q.draw, l = Math.hypot(bx - ax, bz - az), m = Math.round(l / 1.3); D.box(0.06, 5.2, 0, 0.12, 11.2, l + 0.2, 0x8f9594, 0, 'kb'); for (let i = 0; i < m; i++) opening(D, 0.12, 0.05, -l / 2 + (l * (i + 0.5)) / m, l / m - 0.12, 3.1, { frame: 0x8f9594, ny: 1, on: i % 3 !== 1, glass: 0x46545a }); D.box(0.1, 12.6, 0, 0.2, 4.2, l + 0.1, PALE, CUT, 'k'); D.box(0.22, 14.75, 0, 0.5, 0.3, l + 0.3, 0xa9acad); for (const f of [-0.25, 0.25]) wide(D, 0.2, 10.65, f * l, l * 0.36, 1.95, f > 0, false); }
  { const D = side(-305.25, -366.85, -308.81, -373.95).draw; D.box(0.6, 5.2, 3.6, 1.2, 11.2, 0.9, PALE, CUT, 'b'); }
  // The bay itself: glass on a curve from one wing to the other, a canopy under it on round columns.
  const A: XZ = [-305.1, -367.5], Z: XZ = [-314.4, -376.6], V: XZ = [-305.4, -377.8], N = 8, on = (t: number, d: number): XZ => { const s = 1 - t, X = s * s * A[0] + 2 * s * t * V[0] + t * t * Z[0], W = s * s * A[1] + 2 * s * t * V[1] + t * t * Z[1], dx = 2 * s * (V[0] - A[0]) + 2 * t * (Z[0] - V[0]), dz = 2 * s * (V[1] - A[1]) + 2 * t * (Z[1] - V[1]), l = Math.hypot(dx, dz); return [X - (dz / l) * d, W + (dx / l) * d]; };
  const b = k.at(-308, -373, 0, y), D = b.draw, P = (q: XZ, h: number) => { const [u, , v] = b.local(q[0], 0, q[1]); return [u, h, v]; }, ring = (d: number): XZ[] => Array.from({ length: N + 1 }, (_, i) => { const [u, , v] = P(on(i / N, d), 0); return [u, v] as XZ; });
  for (let i = 0; i < N; i++) {
    const p = on(i / N, 0), q = on((i + 1) / N, 0); for (let j = 0; j < 4; j++) { const lo = 3.7 + j * 1.75; D.quad(P(p, lo), P(q, lo), P(q, lo + 1.75), P(p, lo + 1.75), 0x55676b, (i * 3 + j) % 5 === 0 ? M.WINDOW : M.GLASS); D.beam(P(p, lo), P(q, lo), 0.09, 0xb7bcbc); } D.beam(P(p, 10.7), P(q, 10.7), 0.2, 0xb7bcbc); D.beam(P(p, 3.7), P(p, 10.7), 0.1, 0xb7bcbc);
    const r = on(i / N, 1.25), t = on((i + 1) / N, 1.25); D.quad(P(r, 3.3), P(t, 3.3), P(t, 3.7), P(r, 3.7), 0xc3c6c6); if (i % 3 === 1) { const m = on(i / N, 0.55), [u, , v] = P(m, 0); D.cyl(u, v, -0.1, 3.3, 0.26, 0.26, 14, 0xc9c8c2, CUT); b.post(u, v, 0.28, -0.1, 3.3); }
  }
  D.beam(P(Z, 3.7), P(Z, 10.7), 0.1, 0xb7bcbc); const back: XZ[] = [[-314.6, -375.9], [-308.8, -373.8], [-305.2, -366.8]].map((q) => { const [u, , v] = P(q as XZ, 0); return [u, v]; }), hood = [...ring(1.25), ...back], top = [...ring(0), ...back]; flat(D, hood, 3.7, 0xb0b3b3); flat(D, hood, 3.3, 0xdedcd4); flat(D, top, 10.72, 0x8d9293); b.block(hood, 3.3, 3.75); b.block(top, 3.7, 10.75); for (let i = 1; i < N; i += 2) { const [u, , v] = P(on(i / N, 0.7), 0); D.box(u, 3.27, v, 0.26, 0.05, 0.26, 0xffedc8, M.LAMP); }
  // On the roof the plant room, on the plaza planters and a banner.
  pave(k, [[-305.1, -366.9], [-302.4, -366.9], [-302.4, -386.6], [-316.4, -386.6]]);
  const roof = k.at(-326, -358, 0, y); roof.box(0, 16.4, 0, 12, 3.4, 9, 0xc4b59a, B, 'b'); for (const [x, z] of [[-309.6, -379.6], [-304.4, -375.4]]) { const t = k.at(x, z), T = t.draw; T.cyl(0, 0, 0, 0.75, 0.42, 0.52, 14, 0xd6d2c6, CUT); t.post(0, 0, 0.52, 0, 0.8); for (let i = 0; i < 9; i++) T.ball(Math.cos(i * 2.4) * 0.3, 0.86 + (i % 3) * 0.1, Math.sin(i * 2.4) * 0.3, 0.2, 0.18, 0.2, 6, i % 3 ? 0x4f7f3c : 0xc9455e, M.FOLIAGE); }
  const f = k.at(-300.4, -386.2, 0.785), F = f.draw; F.cyl(0, 0, -0.1, 5.4, 0.1, 0.07, 9, 0x2f5a48); for (const v of [5.1, 2.9]) F.beam([0, v, 0], [0, v, 0.95], 0.05, 0x2f5a48); f.post(0, 0, 0.12, 0, 5); f.board(0.8, 2.1, (g, w, h) => { box(g, 0, 0, w, h, '#1f4fa0'); g.fillStyle = '#f2c230'; for (let i = 0; i < 12; i++) { g.save(); g.translate(w / 2, h * 0.42); g.rotate(i * 0.5236); g.beginPath(); g.ellipse(0, -w * 0.24, w * 0.07, w * 0.13, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#4a2f1a'; g.beginPath(); g.arc(w / 2, h * 0.42, w * 0.14, 0, 7); g.fill(); write(g, 'DEPAUL', w / 2, h * 0.76, w * 0.84, h * 0.1, '#ffffff'); write(g, 'IN BLOOM', w / 2, h * 0.88, w * 0.7, h * 0.06, '#ffffff'); }, 0.03, 4.0, 0.5, { both: true, px: 110, key: 'dpflag' });
  // The monsignor, hands together, on a round table of stone with his name cut into its rim.
  const m = k.at(-306.9, -382.8, 0.785), S = m.draw, g = 0x6b9a86; for (const a of [0.5, 2.6, 4.7]) S.box(Math.cos(a) * 0.6, 0.12, Math.sin(a) * 0.6, 0.42, 0.42, 0.42, 0xb8a78e, CUT, 'b'); S.cyl(0, 0, 0.3, 0.82, 1.22, 1.22, 26, 0xd6c8b0, CUT); S.cyl(0, 0, 0.29, 0.3, 1.22, 1.22, 26, 0xa3967f); m.post(0, 0, 1.24, 0, 3.4);
  m.frame(0, 0.82, 0); person(S, { k: 1.36, rh: [0.33, 1.1, 0.05], lh: [0.34, 1.1, -0.05], re: [-0.5, -1, 0.6], le: [-0.5, -1, -0.6], look: [0.05, -0.12], rf: [0.1, 0, 0.14], lf: [-0.06, 0, -0.13] }, { skin: g, cloth: g, code: M.GLOSS, hem: 0.78, flare: 1.02, bulk: 1.34 }); S.ball(0.45, 1.5, 0, 0.09, 0.07, 0.1, 9, g, M.GLOSS); m.frame();
  const F1 = 18, arc = 2.9 / F1, fw = 2 * 1.235 * Math.tan(arc / 2); for (let i = 0; i < F1; i++) { const a = ((F1 - 1) / 2 - i) * arc; m.board(fw, 0.4, (h, w, v) => { box(h, 0, 0, w, v, '#d6c8b0'); h.save(); h.translate(-i * w, 0); write(h, 'MONSIGNOR JOHN EGAN', (F1 * w) / 2, v * 0.33, F1 * w * 0.8, v * 0.36, '#6b5b45', { font: SERIF, weight: 700 }); write(h, 'A TWENTIETH CENTURY PRIEST', (F1 * w) / 2, v * 0.74, F1 * w * 0.8, v * 0.24, '#6b5b45', { font: SERIF, weight: 700 }); h.restore(); }, Math.cos(a) * 1.237, 0.56, Math.sin(a) * 1.237, { a: -a, px: 170 }); }
}

const CARS: THREE.BufferGeometry[] = [];
/** A car parked on ground of its own, world x and z. It goes into the shell of the group, so it costs no draw call. */
function parked(k: Kit, type: number, x: number, z: number, a: number, paint: number) {
  const g = (CARS[type] ??= carGeometry(type, true)), P = g.getAttribute('position').array, N = g.getAttribute('normal').array, C = g.getAttribute('pcol').array, p = k.at(x, z, a), S = p.draw, v = S.v, half = type === 2 ? 2.5 : 2.32;
  for (let i = 0; i < P.length / 3; i++) { const c = (C[i * 4] << 16) | (C[i * 4 + 1] << 8) | C[i * 4 + 2], body = C[i * 4 + 3] > 127, glass = c === 0x1c2429; S.put(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 4] / 127, N[i * 4 + 1] / 127, N[i * 4 + 2] / 127, body ? paint : c, body ? M.GLOSS : glass ? M.GLASS : 0); }
  for (const i of g.index!.array) S.idx.push(v + i);
  p.bump(-half, half, -0.94, 0.94, 0, 1.5);
}

const LEAVES = treeMaterial(), WOOD = treeMaterial(); let models: THREE.BufferGeometry[] | null = null;
/** Trees the map does not have: world x and z, radius of the crown, height. They look like the mapped ones and turn with the season as those do. */
export function trees(k: Kit, spots: [number, number, number, number][]) {
  const T = new THREE.Matrix4(), make = (g: THREE.BufferGeometry, m: THREE.Material) => {
    const t = new THREE.InstancedMesh(g, m, spots.length); t.castShadow = t.receiveShadow = true; k.extra.push(t);
    spots.forEach(([x, z, r, h], i) => { const a = x * 1.3 + z * 0.7, c = Math.cos(a) * r, s = Math.sin(a) * r; t.setMatrixAt(i, T.set(c, 0, s, x - k.x, 0, h, 0, k.ground(x, z) - k.y, -s, 0, c, z - k.z, 0, 0, 0, 1)); }); return t;
  };
  models ??= [treeGeometry(1), bareTreeGeometry(1)]; const crown = make(models[0], LEAVES), bare = make(models[1], WOOD);
  for (const [x, z, , h] of spots) { const p = k.at(x, z); p.post(0, 0, Math.min(0.42, 0.1 + h * 0.018), 0, h * 0.5); }
  // Holes in the crowns in the weeks between bare and full, as in the world's own trees.
  k.each.push(() => { const l = U.uLeaf.value, half = l > 0.03 && l < 0.97, D = (LEAVES.defines ??= {}); crown.visible = l > 0.03; bare.visible = l < 0.95; if (half !== 'THIN' in D) { if (half) D.THIN = 1; else delete D.THIN; LEAVES.needsUpdate = true; } });
}

/** 2122 North Clark Street, where a garage stood until 1967 and seven men were shot in 1929: a lawn under maples behind a low black fence, bare earth in the corner that never sees the sun, and the parking lot of the apartment block next to it. Everything stands where a photo taken over the southern fence has it; the way in and the sign are ours. */
export function massacre(k: Kit) {
  const t = Math.atan2(0.41, 0.91), p = k.at(1009.6, -107.2, t), D = p.draw, black = 0x1a1c1d, W = (x: number, z: number): [number, number] => { const [X, , Z] = p.world(x, 0, z); return [X, Z]; };
  // The fence on two sides: posts with a collar and a small pyramid on top, thick pickets with cut corners, a way in between two of the posts.
  const post = (x: number, z: number, g = p.under(x, z)) => { D.box(x, g + 0.65, z, 0.21, 1.46, 0.21, black, 0, 'b'); D.box(x, g + 1.32, z, 0.25, 0.16, 0.25, 0x2a2d2e, M.ROCK); D.box(x, g + 1.43, z, 0.29, 0.06, 0.29, black); square(D, x, z, g + 1.46, g + 1.63, 0.13, 0.02, black); p.post(x, z, 0.16, g - 0.2, g + 1.6); };
  const run = (ax: number, az: number, bx: number, bz: number) => { const L = Math.hypot(bx - ax, bz - az), n = Math.round(L / 2.4), at = (f: number) => [ax + (bx - ax) * f, az + (bz - az) * f] as const; for (let i = 0; i <= n; i++) post(...at(i / n)); for (let i = 0; i < n; i++) { const a = at(i / n), b = at((i + 1) / n), g0 = p.under(...a), g1 = p.under(...b), m = 7; for (const y of [0.22, 1.02]) D.beam([a[0], g0 + y, a[1]], [b[0], g1 + y, b[1]], 0.06, black); for (let j = 1; j < m; j++) { const [x, z] = at((i + j / m) / n), g = g0 + ((g1 - g0) * j) / m; D.box(x, g + 0.68, z, 0.06, 1.26, 0.06, black, 0, 'tb'); square(D, x, z, g + 1.31, g + 1.35, 0.03, 0.015, black, 0, 0, true); } p.fence(...a, ...b, Math.min(g0, g1) - 0.3, Math.max(g0, g1) + 1.35); } };
  run(0, -17.5, 0, 0.2); run(0, 2.2, 0, 18.9); run(0, 18.9, -10.4, 18.9); const g = p.under(0, 2.2);
  p.board(0.62, 0.44, (c, w, h) => { box(c, 0, 0, w, h, '#22302a'); box(c, 4, 4, w - 8, h - 8, '#2d3f37'); ['PRIVATE LAWN', 'The wall that stood here', 'went to Canada, brick by brick.'].forEach((q, i) => write(c, q, w / 2, h * (0.25 + i * 0.25), w * (i ? 0.88 : 0.7), h * (i ? 0.14 : 0.18), '#e8e2cf', { font: SERIF, weight: 700 })); }, 0.07, g + 0.85, 3.4, { px: 260 }); D.box(0.03, g + 0.85, 3.4, 0.05, 0.48, 0.66, 0x22302a);
  // Worn ground: rings from bare earth to thin grass round a middle, laid over the ground. Bark round the trees.
  const EARTH = [0x6f6252, 0x6f6250, 0x70654d, 0x71694a, 0x727047, 0x747a47, 0x768649, 0x78934c], worn = (cx: number, cz: number, edge: number[][]) => { const n = edge.length, N = EARTH.length, P = (i: number, j: number) => { const [x, z] = edge[i % n], q = j ? (0.5 + (0.58 * j) / N) * (1 + 0.07 * Math.sin((i % n) * 2.7 + j)) : 0, X = cx + (x - cx) * q, Z = cz + (z - cz) * q; return [X, p.under(X, Z) + 0.075 - 0.004 * j, Z]; }; EARTH.forEach((c, j) => { for (let i = 0; i < n; i++) D.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), c, M.ROCK); }); };
  worn(-3.4, 14, [[-0.5, 8.6], [-1.6, 8.2], [-3.4, 8.9], [-4.7, 9.7], [-5.6, 10.9], [-6.2, 12.2], [-6.7, 13.6], [-7.2, 15.1], [-7.9, 16.6], [-7.6, 18.1], [-5.6, 18.4], [-3.6, 18.3], [-1.8, 18.4], [-0.4, 18.2], [-0.35, 16.4], [-0.4, 13.8], [-0.35, 11.2]]);
  for (const [x, z, r] of [[-1.6, -8.5, 1.5], [-1.9, -14.4, 1.7], [-1.5, 5.2, 1.0]]) worn(x, z, Array.from({ length: 9 }, (_, i) => [x + Math.cos(i * -0.698) * r * 0.75, z + Math.sin(i * -0.698) * r]));
  const maples = [[-11.3, 9.2, 4.6, 11.5], [-16, 13.7, 4.1, 10.5]]; for (const [x, z] of [...maples, [-14, -3.3]]) { const y = p.under(x, z); D.cyl(x, z, y - 0.1, y + 0.08, 1.3, 0.9, 12, 0x5a3b26, M.ROCK); }
  // The lot between the lawn and the alley, and the walk along the house. `pave` and `parked` leave a frame of their own behind.
  pave(k, [W(-14.2, -2.2), W(-14.2, 10.2), W(-33.2, 10.2), W(-33.2, -2.2)], 0x66686a, 0); pave(k, [W(-19.6, 10.2), W(-19.6, 18.6), W(-33.2, 18.6), W(-33.2, 10.2)], 0x66686a, 0); pave(k, [W(-7.2, -6.7), W(-7.2, -4.7), W(-14.1, -4.7), W(-14.1, -6.7)]); p.frame();
  const curb = (ax: number, az: number, bx: number, bz: number) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 2); for (let i = 0; i < n; i++) { const x0 = ax + ((bx - ax) * i) / n, z0 = az + ((bz - az) * i) / n, x1 = ax + ((bx - ax) * (i + 1)) / n, z1 = az + ((bz - az) * (i + 1)) / n; D.beam([x0, p.under(x0, z0) + 0.06, z0], [x1, p.under(x1, z1) + 0.06, z1], 0.18, 0xb9b1a1, CUT); } };
  curb(-18.2, -2.2, -14.1, -2.2); curb(-14.1, -2.2, -14.1, 10.3); curb(-14.1, 10.3, -19.5, 10.3); curb(-19.5, 10.3, -19.5, 18.6); curb(-19.5, 18.6, -33, 18.6);
  for (let i = 0; i < 3; i++) path(p, -18.9, -14.3, 4.75 + i * 2.6, 4.84 + i * 2.6, 0xd9d9d2, 0, 0.05); for (let i = 0; i < 6; i++) path(p, -30.6, -25.8, 0.1 + i * 2.75, 0.19 + i * 2.75, 0xd9d9d2, 0, 0.05);
  { const x = -18.3, z = 11.1, y = p.under(x, z); D.cyl(x, z, y - 0.1, y + 0.2, 0.3, 0.3, 10, 0xb0a999, CUT); D.box(x, y + 3.7, z, 0.17, 7.2, 0.17, 0x9d8a6a, 0, 'b'); D.box(x - 0.55, y + 7.2, z, 1.1, 0.12, 0.3, 0x55585a); D.box(x - 0.65, y + 7.13, z, 0.7, 0.03, 0.22, 0xffe7b8, M.LAMP, 't'); p.post(x, z, 0.24, y, y + 7); }
  // The house next door stands on a foot of grey-purple brick under a white edge; towards the street it is open below, and dark.
  { const y = p.under(-16, -5) - 0.2, h = 2.95, wall = 0x6f5d63, white = 0xe0dccf, foot = (x0: number, x1: number, z0: number, z1: number, c = wall, m: number = B) => D.box((x0 + x1) / 2, y + h / 2, (z0 + z1) / 2, x1 - x0, h, z1 - z0, c, m, 'b'), edge = (x0: number, x1: number, z0: number, z1: number) => D.box((x0 + x1) / 2, y + h + 0.27, (z0 + z1) / 2, x1 - x0, 0.54, z1 - z0, white, CUT);
    foot(-18.45, -14.05, -4.62, -4.42); foot(-14.24, -14.04, -6.7, -4.62); foot(-18.46, -18.26, -6.8, -4.62); foot(-23.1, -18.46, -6.82, -6.62); foot(-23.2, -23, -16.4, -6.62); foot(-14.04, -7.35, -6.72, -6.56, 0x131416, 0);
    edge(-18.6, -13.9, -4.62, -4.27); edge(-23.3, -18.5, -6.82, -6.42); edge(-13.95, -7.2, -6.72, -5.9); edge(-23.4, -23, -16.4, -6.42); D.box(-23.17, y + h / 2, -6.65, 0.34, h, 0.34, white, CUT, 'b'); for (const x of [-7.5, -10.8, -13.7]) D.box(x, y + h / 2, -6.1, 0.3, h, 0.3, white, CUT, 'b'); }
  // Cars as in the photo: a green van with its nose at the lawn, one across the end of the row, white ones by the alley. A skip across the alley.
  { const y = p.under(-40, 5); D.box(-40.2, y + 0.65, 5, 1.1, 1.3, 1.9, 0x9c2f2a, 0, 'b'); D.box(-40.2, y + 1.34, 5, 1.2, 0.08, 2, 0x26282a); p.bump(-40.8, -39.6, 4, 6, y, y + 1.35); }
  const T = 0, V = 2, H = 1, S = -Math.PI / 2, out = Math.PI, car = (type: number, x: number, z: number, a: number, c: number) => parked(k, type, ...W(x, z), t + a, c);
  car(V, -15.6, 8.6, 0, 0x4a635c); car(T, -18.8, 3.4, 0.02, 0x27332f); car(V, -15.2, 0.6, S, 0x34383d); car(V, -28.1, 7, 0, 0xc9ccca); car(T, -28.2, 4.2, 0.02, 0xd9dad6); car(H, -28.3, 1.5, out, 0x2a333c); car(T, -28.2, 12.5, out, 0x33433a);
  trees(k, maples.map(([x, z, r, h]) => [...W(x, z), r, h]));
}
