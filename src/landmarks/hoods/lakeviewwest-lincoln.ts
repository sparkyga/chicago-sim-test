import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { cornice } from '../exteriors/facade';
import { box, label, railing, write, SERIF, type Draw, type Kit, type Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { house, rnd } from '../exteriors/townhouses';
import { win } from './lakeviewwest-win';

/** Buildings of Lincoln Avenue, Belmont Avenue and Irving Park Road that are drawn whole, after photos. */
const B = M.BRICK, CUT = M.CONCRETE, G = M.GLASS, DARK = 0x2b2927;
/** A wall in the drawing frame from z0 to z1. */
const face = (S: Shape, x: number, z0: number, z1: number, y0: number, y1: number, c: number, m = 0) => S.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], c, m);

// ------------------------------------------------------------ the bank ----
const TERRA = 0xc7b48f, PALE = 0xd2c19d, BROWN = 0x5d4638, NOSE = 1.65;
/** The Marshfield Trust and Savings Bank, 3321 North Lincoln Avenue, William Gibbons Uffendell, 1924: a flatiron in terracotta the color of sand, tall arches along both streets,
 *  a round nose with the door, an attic over the cornice, a fire escape on the Marshfield side. */
export function bank(k: Kit) {
  const arc: XZ[] = Array.from({ length: 6 }, (_, i) => { const a = ((153 - i * 30.84) * Math.PI) / 180; return [-1665.82 + Math.cos(a) * NOSE, -2439.42 + Math.sin(a) * NOSE]; });
  const ring: XZ[] = [[-1686.42, -2476.19], ...arc, [-1665.04, -2482.43], [-1672.81, -2482.49], [-1672.68, -2479.13], [-1674.37, -2478.23], [-1676.02, -2481.6]];
  house(k, { ring, y: 6.4, h: 16.1, wall: TERRA, side: 0x9a8772, to: [[-0.89, 0.45], [1, 0], [0, 1]], parapet: 0.7, coping: PALE, code: CUT }, (S, l, i, p) => {
    if (i > 6) { face(S, 0, -l / 2, l / 2, -1, 16.1, 0x9a8772, B); return; }
    const round = i > 0 && i < 6, w = round ? l + 0.12 : l; face(S, 0, -l / 2, l / 2, -1, 16.1, TERRA, CUT); S.box(0.09, 0.3, 0, 0.18, 1.2, w, 0x8b8172, M.STONE, 'k');
    // Bands that run round the whole house.
    for (const [y, h, d] of [[7.55, 0.3, 0.16], [11.35, 0.5, 0.1], [15.2, 0.32, 0.22], [15.85, 0.3, 0.12]]) S.box(d / 2, y, 0, d, h, w + d * 0.4, PALE, CUT, 'k');
    if (round) { S.box(0.25, 12.15, 0, 0.5, 0.5, w + 0.28, PALE, CUT, 'k'); S.box(0.15, 11.8, 0, 0.3, 0.24, w + 0.15, 0xa8946f, CUT, 'k'); } else cornice(S, 0, 11.7, 0, w - 0.3, 0.5, 0.75, PALE, { step: 1.2, code: CUT, ends: 0.1 });
    const one = (y: number, z: number, W: number, h: number, s = 0) => win(S, 0.02, y, z, W, h, { cols: 1, rows: 2, frame: 0x3d342c, trim: PALE, head: 0.16, lit: rnd(i * 5 + z + y + s) > 0.55 });
    if (round) { if (i > 1 && i < 5) { one(8.3, 0, 0.66, 2.2); one(5, 0, 0.66, 2.1); one(12.95, 0, 0.66, 1.8); } else face(S, 0.04, -0.2, 0.2, 5, 10.5, PALE, CUT);
      for (let y = 0; y < 3; y++) S.box(0.06, 3.75 + y * 0.28, 0, 0.12, 0.12, w, y % 2 ? 0xa8946f : PALE, CUT, 'k');
      if (i === 3) { S.box(0.2, 1.75, 0, 0.9, 3.6, 2.3, PALE, CUT, 'k'); S.box(0.3, 3.55, 0, 1.2, 0.34, 2.7, PALE, CUT, 'k'); face(S, 0.67, -0.72, 0.72, 0, 2.95, BROWN); win(S, 0.68, 0.1, 0, 1.2, 2.2, { cols: 2, rows: 1, frame: DARK, sill: false, lit: true }); S.box(0.9, 0, 0, 0.6, 0.2, 1.9, 0x9a9184, CUT, 'k'); p.bump(0, 0.72, -1.2, 1.2, -1, 3.7); }
      return; }
    // Two long fronts. `s` 1: the nose is at the reader's right, so the arches count from the left end.
    const s = i ? 1 : -1, n = 7, plain = 5.6, m = (l - plain) / n;
    for (let j = 0; j < n; j++) { const z = -s * (l / 2 - m * (j + 0.5)), r = Math.min(1.75, m / 2 - 0.5), sp = 5.25, N = 10, P = (t: number, e: number, d: number) => [d, sp + Math.sin(t) * e, z + Math.cos(t) * e];
      face(S, 0.03, z - r, z + r, 3.35, 4.45, BROWN); for (let q = -2; q <= 2; q++) S.box(0.06, 3.9, z + (q * r) / 2.6, 0.06, 0.9, 0.12, 0x6d5444, 0, 'k'); win(S, 0.02, 0.75, z, r * 2, 2.6, { cols: 3, rows: 2, frame: DARK, sill: false, lit: j % 3 > 0 }); win(S, 0.02, 4.45, z, r * 2, 0.8 + r, { arch: true, cols: 3, rows: 1, frame: 0x3d342c, sill: false, lit: j % 2 > 0 });
      for (const e of [1, -1]) S.box(0.09, 2.6, z + e * (r + 0.2), 0.18, 5.3, 0.4, PALE, CUT, 'k'); for (let q = 0; q < N; q++) { const a = (Math.PI * q) / N, b = (Math.PI * (q + 1)) / N; S.quad(P(a, r, 0.18), P(a, r + 0.4, 0.18), P(b, r + 0.4, 0.18), P(b, r, 0.18), PALE, CUT); S.quad(P(a, r + 0.4, 0.18), P(a, r + 0.4, 0), P(b, r + 0.4, 0), P(b, r + 0.4, 0.18), PALE, CUT); }
      for (const e of [1, -1]) { one(8.35, z + e * 0.95, 1.2, 2.1, j); one(12.95, z + e * 0.95, 1.2, 1.8, j); } }
    const z = s * (l / 2 - plain / 2); one(8.35, z, 1.2, 2.1); one(5, z, 1.2, 2); one(12.95, z, 1.2, 1.8); win(S, 0.03, 0.4, z, 1.4, 3, { cols: 1, rows: 2, frame: DARK, trim: PALE, surround: 0.24, head: 0.3, lit: true });
    if (i) escape(S, p, z + 0.6, 0x24272a);
  });
  sculpture(k);
}
/** Iron landings with stairs between them. */
function escape(S: Shape, p: Place, z: number, c: number) {
  const ys = [4.6, 8.1, 12.6]; ys.forEach((y, i) => { S.box(0.65, y, z, 1.3, 0.07, 3.4, c); S.box(1.28, y + 1, z, 0.05, 0.06, 3.4, c); for (const e of [-1.68, 1.68]) S.box(0.65, y + 1, z + e, 1.3, 0.06, 0.05, c); for (let j = 0; j < 9; j++) { const u = z - 1.68 + j * 0.42; S.quad([1.28, y, u + 0.02], [1.28, y, u - 0.02], [1.28, y + 1, u - 0.02], [1.28, y + 1, u + 0.02], c, 0, true); }
    if (i < 2) { const t = ys[i + 1], q = i % 2 ? -1 : 1; for (const d of [0.55, 1.15]) S.beam([d, y, z - q * 1.5], [d, t, z + q * 1.5], 0.09, c); for (let j = 1; j < 12; j++) { const f = j / 12; S.box(0.85, y + (t - y) * f, z - q * 1.5 + q * 3 * f, 0.6, 0.04, 0.24, c); } } });
  S.beam([1.1, 1.9, z + 1.2], [1.1, 4.6, z + 1.2], 0.05, c); S.beam([1.1, 1.9, z + 0.8], [1.1, 4.6, z + 0.8], 0.05, c); for (let j = 0; j < 8; j++) S.box(1.1, 2.1 + j * 0.33, z + 1, 0.04, 0.04, 0.4, c); p.bump(0, 1.3, z - 1.7, z + 1.7, 4.5, 4.7);
}
/** The bed of grasses before the nose, and in it two dark slabs that leave the shape of a person between them, with a figure behind. */
function sculpture(k: Kit) {
  const p = k.at(-1663.4, -2431.2, -Math.PI / 2 + 0.24), S = p.draw, bed: XZ[] = [[-4.2, -1.7], [3.6, -0.75], [4.2, 0], [3.6, 0.75], [-4.2, 1.7]];
  for (let i = 0; i < 5; i++) { const a = bed[i], b = bed[(i + 1) % 5], l = Math.hypot(b[0] - a[0], b[1] - a[1]), y = p.under((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); p.frame((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); S.box(0, 0.2, 0, 0.34, 0.62, l + 0.3, 0xb3ab9c, CUT); p.frame(); }
  p.block(bed, -0.5, 0.5); const y0 = p.under(0, 0) + 0.42; S.quad([-4.2, y0, 1.7], [3.7, y0, 0.7], [3.7, y0, -0.7], [-4.2, y0, -1.7], 0x5d5638, 0, true);
  for (let i = 0; i < 90; i++) { const x = -3.9 + rnd(i) * 7.3, w = 1.45 - (x + 4.2) * 0.12, z = (rnd(i + 170) * 2 - 1) * w, h = 0.3 + rnd(i + 30) * 0.4, a = i * 1.3, c = Math.cos(a) * 0.09, s = Math.sin(a) * 0.09, e = (rnd(i + 50) - 0.5) * 0.4; for (const v of [e, -e - 0.1]) S.quad([x - c, y0, z - s], [x + c, y0, z + s], [x + c * 0.3 + v, y0 + h, z + s * 0.3 + e], [x - c * 0.3 + v, y0 + h, z - s * 0.3 + e], i % 4 ? 0x7d8048 : 0xa8935a, 0, true); }
  const IRON = 0x4a3d37, slab = (z: number, s: number, x: number) => { p.box(x, y0 + 0.08, z, 0.9, 0.2, 1, 0xb8b0a0, CUT); // `s` 1: hollowed on its right
    const out: [number, number][] = [[0, 0], [0.62, 0], [0.62, 0.95], [0.4, 1.25], [0.34, 1.55], [0.6, 1.72], [0.42, 1.92], [0.72, 2.1], [0.62, 2.34], [0.3, 2.42], [0.06, 2.2], [0, 1.6]]; const P = (d: number, [u, v]: [number, number]) => [x + d, y0 + 0.16 + v, z + s * (0.36 - u)];
    for (const d of [0.16, -0.16]) for (let i = 1; i + 1 < out.length; i++) S.quad(P(d, out[0]), P(d, out[i]), P(d, out[i + 1]), P(d, out[i + 1]), IRON, M.GLOSS, true); for (let i = 0; i < out.length; i++) S.quad(P(0.16, out[i]), P(0.16, out[(i + 1) % out.length]), P(-0.16, out[(i + 1) % out.length]), P(-0.16, out[i]), IRON, M.GLOSS, true); p.post(x, z, 0.4, y0, y0 + 2.5); };
  slab(0.62, 1, 0.6); slab(-0.62, -1, 0.6); S.cyl(-1, 0, y0, y0 + 0.18, 0.5, 0.5, 12, 0xb8b0a0, CUT); S.cyl(-1, 0, y0 + 0.18, y0 + 1.25, 0.2, 0.17, 8, IRON, M.GLOSS); S.ball(-1, y0 + 1.45, 0, 0.17, 0.42, 0.3, 9, IRON, M.GLOSS); S.ball(-1, y0 + 2.06, 0, 0.15, 0.21, 0.14, 9, IRON, M.GLOSS);
}

// --------------------------------------------------------- the bindery ----
const UMBER = 0x75604f, BUFF = 0xc2a066, GREEN = 0x2d463b, SILL = 0xb9b0a0;
/** The Monastery Hill Bindery, 1751 West Belmont Avenue: brown brick between piers of yellow, pointed heads with a gable of yellow brick over every three windows, and a door covered with the backs of books. */
export function bindery(k: Kit) {
  const ring: XZ[] = [[-1938.34, -2170.81], [-1937.58, -2132.86], [-1922.18, -2133.18], [-1922.63, -2153.77], [-1919.57, -2153.74], [-1919.89, -2171.27]];
  house(k, { ring, y: 5.75, h: 9.3, wall: UMBER, side: 0x8a7462, to: [0, -1], parapet: 0.8, coping: SILL }, (S, l, _i, p) => {
    const L = l / 2, door = 4.1, H = 9.3; face(S, 0, -L, L, -1, H, UMBER, B); face(S, 0.1, -L, L - door, -1, 1.1, 0xc3bba9, M.STONE); S.box(0.1, 1.12, -door / 2, 0.24, 0.16, l - door, SILL, CUT, 'k');
    for (const y of [8.05, 9]) face(S, 0.03, -L, L, y, y + (y > 9 ? 0.2 : 0.3), BUFF, B); for (let j = 0; j < 9; j++) face(S, 0.03, -L + 0.5 + j * 2, -L + 1.6 + j * 2, 8.55, 8.8, BUFF, B); S.box(0.06, 8.42, 0, 0.16, 0.12, l, SILL, CUT, 'k');
    const gable = (z: number, w: number, sp: number, rise: number, d: number) => { const r = w / 2; for (const e of [1, -1]) { const q = (u: number, v: number) => [d, sp + v, z + e * u], a = [[r, 0], [r - 0.12, rise * 0.42], [r * 0.52, rise * 0.72], [0, rise]] as const, t = 0.52; for (let i = 0; i < 3; i++) { const [u0, v0] = a[i], [u1, v1] = a[i + 1]; S.quad(q(u0, v0), q(u0 + (i ? t * 0.42 : t), v0 + (i ? t * 0.8 : 0)), q(u1 + (i === 2 ? 0 : t * 0.42), v1 + t * 0.8), q(u1, v1), BUFF, B, true); } } };
    /** A sash with a pointed head. */
    const pointed = (y: number, z: number, w: number, h: number, on: boolean) => { const r = w / 2; win(S, 0.02, y, z, w, h, { cols: 1, rows: 2, frame: GREEN, sill: false, lit: on }); const c = [0.04, y + h, z], up = [0.04, y + h + r * 1.25, z]; for (const e of [1, -1]) { const m = [0.04, y + h + r * 0.82, z + e * r * 0.7]; S.quad(c, c, m, [0.04, y + h, z + e * r], 0x2c353b, G, true); S.quad(c, c, up, m, 0x2c353b, G, true); S.quad([0.08, y + h, z + e * r], [0.08, y + h, z + e * (r + 0.2)], [0.08, y + h + r + 0.16, z + e * (r * 0.72 + 0.14)], [0.08, y + h + r * 0.82, z + e * r * 0.7], SILL, CUT, true); S.quad([0.08, y + h + r * 0.82, z + e * r * 0.7], [0.08, y + h + r + 0.16, z + e * (r * 0.72 + 0.14)], [0.08, y + h + r * 1.25 + 0.24, z], up, SILL, CUT, true); } };
    const w = (l - door) / 3; for (let j = 0; j < 3; j++) { const z = L - door - w * (j + 0.5); for (const u of [-1.25, 0, 1.25]) { win(S, 0.02, 1.5, z + u, 1, 2.35, { cols: 2, rows: 2, frame: GREEN, sill: false, lit: (j + u) % 2 > 0 }); pointed(4.95, z + u, 0.98, 1.35, j !== 1); face(S, 0.04, z + u - 0.45, z + u + 0.45, 4.3, 4.72, SILL, CUT); } for (const y of [1.42, 4.86]) S.box(0.08, y, z, 0.18, 0.14, 3.7, SILL, CUT, 'k'); face(S, 0.05, z - 0.7, z + 0.7, 7.05, 7.4, 0x8c7560, M.ROCK); gable(z, 3.75, 6.3, 1.65, 0.12); }
    for (let j = 0; j <= 3; j++) { const z = L - door - w * j + (j === 3 ? 0.3 : 0); S.box(0.13, 3.6, z, 0.26, 5.2, 0.62, BUFF, B, 'k'); S.box(0.17, 6.15, z, 0.34, 0.2, 0.8, SILL, CUT, 'k'); S.box(0.1, 0.4, z, 0.36, 1.5, 0.74, 0xc3bba9, M.STONE, 'k'); }
    // The door: books in rows, a pointed light over them, two piers of yellow brick.
    const z = L - door / 2 + 0.1; for (const e of [1, -1]) { S.box(0.2, 1.75, z + e * 1.3, 0.4, 3.9, 0.7, BUFF, B, 'k'); S.box(0.24, 3.72, z + e * 1.3, 0.48, 0.2, 0.86, SILL, CUT, 'k'); } gable(z, 1.9, 3.8, 1.25, 0.2); pointed(2.75, z, 1.8, 1.05, true); face(S, 0.05, z - 0.95, z + 0.95, 0, 2.75, GREEN);
    p.board(1.2, 2.1, (c, W, Hh) => { box(c, 0, 0, W, Hh, '#1f2b26'); const col = ['#7a2f2a', '#2f4a6b', '#b08a4a', '#3c5a40', '#8f6a4c', '#c9b98f', '#4a2f45', '#a3472f']; for (let r = 0; r < 7; r++) for (let x = W * 0.04, i = 0; x < W * 0.94; i++) { const t = W * (0.05 + rnd(r * 31 + i) * 0.06), y = Hh * (0.02 + r * 0.14); box(c, x, y, t - 1, Hh * 0.125, col[Math.floor(rnd(r * 17 + i * 3) * 8)]); box(c, x, y + Hh * 0.02, t - 1, 2, '#d8b867'); box(c, x, y + Hh * 0.09, t - 1, 1.5, '#d8b867'); x += t; } }, 0.08, 1.25, z, { on: true, px: 110 });
    for (const u of [-0.62, 0.62]) pointed(6.35, z + u, 0.75, 1, u > 0); S.box(0.08, 6.28, z, 0.18, 0.14, 2.6, SILL, CUT, 'k');
    const plate = (t: string[], w: number, h: number, y: number, at: number, key: string) => p.board(w, h, (c, W, Hh) => { box(c, 0, 0, W, Hh, '#2b2f31'); t.forEach((v, i) => write(c, v, W / 2, Hh * ((i + 0.5) / t.length), W * 0.9, (Hh / t.length) * 0.6, '#c9a860', { font: SERIF, weight: 700 })); }, 0.07, y, at, { on: true, px: 100, key });
    plate(['E. Hertzberg & Sons'], 3.1, 0.42, 5.75, z, 'hertz'); plate(['The Monastery Hill', 'Bindery'], 2.9, 0.62, 4.5, L - door - w * 1.5, 'hill'); S.box(0.35, 0.02, z, 0.7, 0.2, 2, SILL, CUT, 'k');
  });
}

// ------------------------------------------------- the diner, the market ----
/** Diner Grill, 1635 West Irving Park Road: a long white box with a white signboard, the door at the end toward Marshfield Avenue. */
export function diner(k: Kit) {
  const ring: XZ[] = [[-1704.74, -3790.97], [-1704.5, -3783.51], [-1692.0, -3783.7], [-1692.24, -3791.34]], W = 0xe6e4dd;
  house(k, { ring, y: 6.83, h: 3.75, wall: W, side: 0xcfcdc6, code: 0, to: [[0, -1], [1, 0]], parapet: 0.3, coping: 0xf0eee8 }, (S, l, i, p) => {
    face(S, 0, -l / 2, l / 2, -1, 3.75, W); S.box(0.06, 0.05, 0, 0.12, 0.5, l + 0.1, 0xb9b7b0, CUT, 'k'); S.box(0.1, 3.7, 0, 0.3, 0.14, l + 0.3, 0xf0eee8, 0, 'k'); S.box(0.04, 2.35, 0, 0.1, 0.1, l, 0xf4f2ec, 0, 'k');
    const sign: Draw = (c, w, h) => { box(c, 0, 0, w, h, '#1d1f20'); box(c, h * 0.06, h * 0.06, w - h * 0.12, h * 0.88, '#f5f4ee'); if (i === 2) { write(c, 'DINER', w / 2, h * 0.3, w * 0.8, h * 0.3, '#1d1f20', { weight: 900 }); write(c, 'GRILL', w / 2, h * 0.7, w * 0.8, h * 0.3, '#1d1f20', { weight: 900 }); return; } ['OPEN', '24', 'HOURS'].forEach((t, j) => write(c, t, w * 0.1, h * (0.22 + j * 0.28), w * 0.14, h * 0.22, '#1e6b45', { weight: 900 })); write(c, 'DINER GRILL', w * 0.52, h * 0.5, w * 0.6, h * 0.56, '#1d1f20', { weight: 900 }); write(c, 'SINCE 1937', w * 0.915, h * 0.5, w * 0.13, h * 0.24, '#1e6b45', { weight: 800 }); };
    if (i === 3) { const z = l / 2 - 2.3; face(S, 0.02, z - 0.95, z + 0.95, 0, 2.3, 0x2a2c2d); win(S, 0.03, 0.08, z, 1.75, 2.15, { cols: 2, rows: 1, frame: 0x55585a, sill: false, lit: true }); for (const u of [5.2, 6.9, 8.9, 10.4]) win(S, 0.02, 1.05, l / 2 - u, 1.35, 1, { cols: 1, rows: 1, frame: 0x2a2c2d, sill: false, lit: true }); S.box(0.12, 3, -0.2, 0.24, 0.95, 10.6, 0x1d1f20); p.board(10.5, 0.9, sign, 0.26, 3, -0.2, { on: true, px: 72 }); for (const [u, t, bg] of [[5.2, 'SLINGERS', '#f1efe6'], [8.9, 'OPEN', '#b3281e']] as const) p.board(0.6, 0.34, label(t, bg === '#b3281e' ? '#ffe9d8' : '#8c2a22', bg, { lit: true }), 0.09, 1.55, l / 2 - u, { on: true, px: 80 }); }
    else if (i === 2) { S.box(0.12, 3, 1.8, 0.24, 1, 2, 0x1d1f20); p.board(1.9, 0.94, sign, 0.26, 3, 1.8, { on: true, px: 72, key: 'dg2' }); }
  });
  const p = k.at(-1698.4, -3787.4), S = p.draw; S.cyl(1.6, 0.4, 3.4, 4.3, 0.42, 0.42, 10, 0xb9bcbd, M.METAL); S.box(-2, 3.8, 0.6, 1.6, 0.8, 1.2, 0xb9bcbd);
}
/** Paulina Market, 3501 North Lincoln Avenue: low, of red brick, a bowed entrance between two fins at the corner, blue awnings on both sides. */
export function market(k: Kit) {
  const c0: XZ = [-1852.72, -2806.6], c1: XZ = [-1846.6, -2800.86], mid: XZ = [-1851.3, -2802.05], q = (t: number): XZ => { const a = (1 - t) ** 2, b = 2 * t * (1 - t), c = t * t; return [a * c0[0] + b * mid[0] + c * c1[0], a * c0[1] + b * mid[1] + c * c1[1]]; };
  const ring: XZ[] = [[-1853.99, -2830.04], c0, q(0.33), q(0.67), c1, [-1816.14, -2801.2], [-1816.65, -2825.26], [-1821.71, -2825.36], [-1822.14, -2829.64], [-1823.35, -2830.71]], RED = 0x94584a, NAVY = 0x2a3350;
  house(k, { ring, y: 6.3, h: 4.7, wall: RED, side: 0x8b5a4c, to: [[-1, 0], [0, 1], [-0.7, 0.7]], parapet: 0.6, coping: 0x7a4438 }, (S, l, i, p) => {
    const bow = i > 0 && i < 4, H = 4.7; face(S, 0, -l / 2, l / 2, -1, H, RED, B); for (const y of [3.35, 4.2]) S.box(0.04, y, 0, 0.1, 0.12, l, 0x7a4438, B, 'k');
    if (bow) { S.box(0.06, 5, 0, 0.3, 0.7, l + 0.06, RED, B); win(S, 0.02, 0.1, 0, l - 0.24, 2.7, { cols: i === 2 ? 2 : 2, rows: 2, frame: DARK, sill: false, lit: true }); S.box(0.2, 2.95, 0, 0.4, 0.2, l + 0.2, 0x2d2b2a);
      if (i === 2) p.board(l * 1.9, 0.62, (c, W, h) => { c.clearRect(0, 0, W, h); write(c, 'PAULINA MARKET', W / 2, h / 2, W * 0.96, h * 0.86, '#26201e', { weight: 900 }); }, 0.62, 4.05, 0, { on: true, cut: true, px: 80 }); return; }
    const s = i ? 1 : -1, e = s * (l / 2); S.box(0.7, 2.9, e - s * 0.05, 1.8, 6.1, 0.5, RED, B, 'b'); S.cyl(1.55, e - s * 0.05, 5.7, 6.05, 0.3, 0.3, 10, 0x7a4438); p.bump(0, 1.6, Math.min(e, e - s * 0.4), Math.max(e, e - s * 0.4), -1, 5.9);
    p.board(1.9, 1.05, label('MARKET', '#7f2430', '#c98f92', { weight: 900 }), 0.06, 4.15, e - s * 1.6, { on: true, key: 'pm' });
    const n = i ? 5 : 4; for (let j = 0; j < n; j++) { const z = e - s * (3.4 + j * 5.2); if (Math.abs(z) > l / 2 - 1.6) continue; if (j < 2) { win(S, 0.02, 1, z, 2.6, 1.55, { cols: 3, rows: 1, frame: DARK, trim: 0x7a4438, lit: true }); const T = p.thin; T.quad([0.04, 3.25, z + 1.6], [1.05, 2.6, z + 1.6], [1.05, 2.6, z - 1.6], [0.04, 3.25, z - 1.6], NAVY, M.FABRIC); T.quad([1.05, 2.3, z + 1.6], [1.05, 2.3, z - 1.6], [1.05, 2.6, z - 1.6], [1.05, 2.6, z + 1.6], NAVY, M.FABRIC); for (const u of [1.6, -1.6]) T.quad([0.04, 3.25, z + u], [0.04, 2.3, z + u], [1.05, 2.3, z + u], [1.05, 2.6, z + u], NAVY, M.FABRIC); p.board(2.6, 0.22, label('PAULINA MEAT MARKET', '#f2ead6', '#2a3350', { pad: 0.02 }), 1.07, 2.45, z, { on: true, key: 'pmm', px: 90 }); } else S.box(0.03, 1.9, z, 0.08, 2.1, 2.6, 0x844c40, B, 'k'); }
  });
}

// --------------------------------------------------------- the library ----
/** Lincoln Belmont Branch Library, 1659 West Melrose Street, 1999: tan brick with bands of slate blue and pale stone, big letters on the wall, a tall pillar with the name in a round bed, and a fence round the garden. */
export function library(k: Kit) {
  const ring: XZ[] = [[-1741.25, -2274.48], [-1740.78, -2240.33], [-1705.36, -2240.83], [-1705.83, -2274.97]], TAN = 0xb79f7d, STONE = 0xd0bf9f, BLUE = 0x6f7c86, H = 6;
  house(k, { ring, y: 6.4, h: H, wall: TAN, side: TAN, to: [[0, -1], [1, 0], [-1, 0], [0, 1]], parapet: 0.8, coping: STONE }, (S, l, i, p) => {
    face(S, 0, -l / 2, l / 2, -1, H, TAN, B); S.box(0.08, 0.2, 0, 0.18, 1, l + 0.16, STONE, CUT, 'k'); S.box(0.05, 3.55, 0, 0.12, 0.3, l + 0.1, STONE, CUT, 'k'); for (const y of [4.05, 5.35]) S.box(0.04, y, 0, 0.09, 0.14, l + 0.06, BLUE, 0, 'k'); S.box(0.1, H - 0.18, 0, 0.24, 0.3, l + 0.2, STONE, CUT, 'k');
    const n = 8, w = l / n; for (let j = 0; j <= n; j++) S.box(0.06, 1.9, -l / 2 + j * w * 0.985 + 0.25, 0.14, 3.4, 0.5, STONE, CUT, 'k');
    for (let j = 0; j < n; j++) { const z = -l / 2 + w * (j + 0.5); if (i === 3 && (j === 3 || j === 4)) { win(S, 0.02, 0.1, z, w - 0.7, 3.2, { cols: 3, rows: 3, frame: 0x2f4d4a, sill: false, lit: true }); continue; } if (i === 3 || j % 2) { S.box(0.02, 1.9, z, 0.05, 2.3, w - 1.1, 0xa58c6b, B, 'k'); if (i !== 1 && i !== 3) win(S, 0.05, 1.3, z, 2.3, 2, { cols: 2, rows: 2, frame: 0x2f4d4a, sill: false, lit: j % 3 > 0 }); } else win(S, 0.02, 1.1, z, w - 1.1, 2.3, { cols: 3, rows: 2, frame: 0x2f4d4a, trim: STONE, lit: j % 4 > 0 }); }
    if (i === 3 || i === 2) { const z = i === 3 ? l * 0.27 : -l * 0.25; p.board(10.5, 1.15, (c, W, h) => { c.clearRect(0, 0, W, h); write(c, 'CHICAGO PUBLIC LIBRARY', W / 2, h * 0.34, W * 0.97, h * 0.58, '#3a3f43', { weight: 700 }); write(c, 'LINCOLN BELMONT BRANCH', W / 2, h * 0.84, W * 0.56, h * 0.24, '#3a3f43', { weight: 700 }); }, 0.1, 4.72, z, { on: true, cut: true, px: 64, key: 'cpl' }); }
    if (i === 3) S.box(0.75, 3.6, 0, 1.5, 0.2, w * 2, BLUE);
  });
  const p = k.at(-1700.7, -2275.9, 0.02), S = p.draw, y = p.under(0, 0); S.cyl(0, 0, y - 0.2, y + 0.55, 2.1, 2.1, 24, BLUE, M.TILE); S.cyl(0, 0, y + 0.55, y + 0.7, 2.25, 2.25, 24, STONE, CUT); p.post(0, 0, 2.1, y - 0.3, y + 0.7);
  for (let i = 0; i < 20; i++) { const a = i * 0.314 + 0.1, r = 1.45 + (i % 3) * 0.15; S.ball(Math.cos(a) * r, y + 0.72, Math.sin(a) * r, 0.36, 0.42, 0.36, 5, i % 2 ? 0x55803f : 0x628c48, M.FOLIAGE); }
  p.box(0, y + 1.2, 0, 1.25, 1.2, 2.5, STONE, CUT, 'b'); S.box(0, y + 1.86, 0, 1.4, 0.14, 2.65, STONE, CUT); S.box(0, y + 2.15, 0, 1.1, 0.46, 2.25, BLUE, M.TILE); p.box(0, y + 4.2, 0, 1, 3.7, 2.05, STONE, CUT); for (const a of [1, -1]) for (const b of [1, -1]) S.box(a * 0.5, y + 4.2, b * 1.02, 0.16, 3.7, 0.16, BLUE, M.TILE, 'tb'); S.box(0, y + 6.15, 0, 1.25, 0.24, 2.4, STONE, CUT); S.box(0, y + 6.36, 0, 1, 0.2, 2.1, STONE, CUT);
  const sign: Draw = (c, W, h) => { box(c, 0, 0, W, h, '#cfbf9f'); for (let i = 1; i < 5; i++) box(c, 0, (h * i) / 5, W, 2, '#b5a484'); ['THE', 'CHICAGO', 'PUBLIC', 'LIBRARY', '', 'LINCOLN', 'BELMONT', 'BRANCH'].forEach((t, i) => t && write(c, t, W / 2, h * (0.07 + i * 0.097), W * 0.86, h * 0.068, '#2f3437', { weight: 800 })); };
  for (const a of [0, Math.PI]) p.board(1.75, 3.6, sign, a ? -0.52 : 0.52, y + 4.2, 0, { a, key: 'pylon', px: 90 });
  railing(p, [[-6.9, -2], [-20.3, -2]], 1.5, 0x3a4350); for (let i = 0; i < 8; i++) { const x = -7.4 - i * 1.6, v = p.under(x, -1.3); S.ball(x, v, -1.3, 0.75, 0.55, 0.5, 6, 0x5d8a45, M.FOLIAGE, -0.1); }
}
