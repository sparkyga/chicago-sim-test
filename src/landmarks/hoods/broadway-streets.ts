import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { write, type Kit } from '../exteriors/kit';
import { mine } from '../exteriors/facade';
import { win } from './broadway-win';
import { flat, walls } from '../exteriors/roofs';
import { chimney, dormer, hipped, porch } from './broadway-houses';
import { ogive, plainArch } from './broadway-worship';
import * as P from './parts';

/** Apartment houses in the side streets east of Broadway, after photographs of 2010 to 2025: what a page of world/book/broadway.ts cannot say about them. */
const CUT = M.CONCRETE, B = M.BRICK, G = M.GLOSS, INK = 0x24282a;

/** A gable that stands on the edge of a roof: straight sides, or round. Both sides, stone along its rim. */
export function crest(D: Shape, y: number, z: number, w: number, h: number, br: number, st: number, round = false, x = 0.1) {
  const N = round ? 8 : 2, at = (i: number): [number, number] => { if (round) { const a = (Math.PI * i) / N; return [Math.cos(a) * w / 2, Math.sin(a) * h]; } return ([[w / 2, 0], [0, h], [-w / 2, 0]] as [number, number][])[i]; };
  for (let i = 0; i < N; i++) { const [a, u] = at(i), [b, v] = at(i + 1), q = (X: number, s: number, t: number) => [X, y + t, z + s]; D.quad(q(x, 0, 0), q(x, 0, 0), q(x, b, v), q(x, a, u), br, B); D.quad(q(x - 0.4, 0, 0), q(x - 0.4, 0, 0), q(x - 0.4, a, u), q(x - 0.4, b, v), br, B); D.beam(q(x - 0.18, a, u + 0.06), q(x - 0.18, b, v + 0.06), 0.52, st, CUT); }
}
const lozenge = (D: Shape, y: number, z: number, st: number) => { for (const [a, b] of [[0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]]) D.quad([0.13, y + a, z + b + 0.2], [0.13, y + a - 0.2, z + b], [0.13, y + a, z + b - 0.2], [0.13, y + a + 0.2, z + b], st, CUT); };

/** Sheridan Road and Briar Place, 1914: a row of steep gables with a figure of stone in each; across the street the same architect's bays under round gables. */
export function briar(k: Kit) {
  const br = 0x7f463a, st = 0xc8bda6; for (const [e, zs, h] of [[[844.62, -2073.85, 817.1, -2073.4], [-9.5], 13.1], [[855.35, -2074.01, 844.62, -2073.85], [1], 13.2], [[858.65, -2048.07, 858.23, -2071.4], [7.6, 0, -7.6], 13.2]] as const) { const p = k.wall(e[0], e[1], e[2], e[3]), D = p.draw; for (const z of zs) { crest(D, h - 0.2, z, 6.6, 4, br, st); lozenge(D, h + 1.3, z, st); D.box(0.12, h - 0.1, z, 0.12, 0.2, 6.6, st, CUT, 'k'); } }
  for (const [ax, az, bx, bz] of [[858.1, -2093.96, 857.99, -2098.52], [857.87, -2102.64, 857.91, -2107.67], [857.64, -2112.86, 857.53, -2117.58]]) { const p = k.wall(ax, az, bx, bz), D = p.draw; crest(D, 12.7, 0, 4.9, 1.7, 0x73493f, st, true, 0.25); D.box(0.2, 12.65, 0, 0.5, 0.26, 5, st, CUT, 'k'); D.ball(0.36, 13.6, 0, 0.1, 0.36, 0.5, 7, st, CUT); }
}

/** 500 W Barry, 1926: two bays of stone climb from over the door to the roof, three lights wide on every floor, teeth on top; a flat Tudor arch between them. */
export function barry(k: Kit) {
  const p = k.wall(644.9, -1980.29, 656.33, -1980.65), D = p.draw, st = 0xc4b89c, br = 0x805042, H = 16.2; D.box(0.1, H / 2, 0, 0.3, H + 1.2, 11.3, br, B, 'k'); for (const [y, h] of [[H + 0.65, 0.2]]) D.box(0.1, y, 0, 0.5, h, 11.5, st, CUT); crest(D, H + 0.6, 0, 4.2, 1.1, br, st);
  for (const z of [3.1, -3.1]) { D.box(0.75, 9.6, z, 1.1, 13.4, 1.9, st, CUT, 'k'); for (const s of [1, -1]) D.quad([1.3, 2.9, z + s * 0.95], [0.25, 2.9, z + s * 1.75], [0.25, 16.3, z + s * 1.75], [1.3, 16.3, z + s * 0.95], st, CUT, true); D.box(0.6, 2.85, z, 1.3, 0.3, 3, st, CUT); D.box(0.5, 2.5, z, 0.9, 0.4, 2.1, st, CUT); for (let f = 0; f < 4; f++) { win(D, 1.31, 3.9 + f * 3.15, z, 1.7, 1.95, { cols: 3, rows: 3, frame: 0xd8cfb8, trim: st, sill: false }); D.box(0.8, 3.45 + f * 3.15, z, 1.2, 0.16, 2.1, 0xb0a488, CUT, 'k'); } for (const u of [-0.75, 0, 0.75]) D.box(1.2, 16.6, z + u, 0.26, 0.6, 0.42, st, CUT); p.bump(0.2, 1.3, z - 1.3, z + 1.3, 2.7, 16.5); }
  D.box(0.36, 1.6, 0, 0.4, 3.9, 3.4, st, CUT, 'kb'); plainArch(D, 0.57, 0.1, 0, 2.4, 2.9, 0xb0a488, { glass: 0x1f2426 }); D.box(0.62, 1.1, 0, 0.06, 2.1, 1.9, 0x54301f, M.BOARDS, 'kb'); for (const z of [-5.1, 5.1]) win(D, 0.26, 1, z, 0.8, 1.6, { cols: 1, rows: 2, frame: INK, trim: st, surround: 0.2 }); for (const f of [0, 1, 2, 3]) win(D, 0.26, 4.2 + f * 3.15, 0, 1.3, 1.6, { cols: 2, rows: 2, frame: INK, trim: st, surround: 0.2 });
}

/** 610 W Surf, 1906: bays of black metal on both sides from the second floor to a black cornice, pale stone between them, a door under a stone gable. */
export function surf610(k: Kit) {
  const st = 0xbfb9ab, ink = 0x22262a, y0 = 4.4, y1 = 15; for (const F of [[[424.42, -1660.93], [425.47, -1659.86], [427.46, -1659.84], [428.23, -1660.75]], [[434.78, -1660.85], [435.68, -1659.93], [437.52, -1660.06], [438.59, -1661.27]]]) for (let i = 0; i < 3; i++) { const [a, b] = [F[i], F[i + 1]], p = k.wall(a[0], a[1], b[0], b[1], 5.4), D = p.draw, l = Math.hypot(b[0] - a[0], b[1] - a[1]); D.box(0.12, (y0 + y1) / 2, 0, 0.26, y1 - y0, l + 0.12, ink, G, 'k'); D.box(0.2, y1 + 0.2, 0, 0.7, 0.5, l + 0.5, ink, G); D.box(0.16, y0, 0, 0.5, 0.3, l + 0.3, ink, G); for (let f = 0; f < 3; f++) { win(D, 0.26, 5.4 + f * 3.3, 0, l - 0.55, 1.9, { cols: 1, rows: 2, frame: 0x3b4145, trim: ink, sill: false }); D.box(0.27, 4.85 + f * 3.3, 0, 0.06, 0.5, l - 0.5, 0x33383c, G, 'k'); } }
  const p = k.wall(428.23, -1660.75, 434.78, -1660.85, 5.4), D = p.draw; D.box(0.1, y1 + 0.05, 0, 0.6, 0.8, 6.7, ink, G); D.box(0.3, y1 + 0.5, 0, 1, 0.2, 6.9, ink, G); for (let i = 0; i < 14; i++) D.box(0.45, y1 - 0.1, -3.1 + i * 0.48, 0.3, 0.3, 0.16, ink, G); P.portal(p, { doors: 1, gable: 1.2, d: 0.35, steps: 0.06, arch: 'round', trim: st, lamps: false }); D.box(0.3, -0.12, 0, 0.66, 0.36, 2.6, st, 0, 'kb'); // the sidewalk runs along the wall
}

/** 506 W Oakdale, 1891: a round tower of limestone, a pair of arches on short columns before the door with a balcony on them, a small pointed gable. */
export function oakdale(k: Kit) {
  const st = 0xbfb6a2, lt = 0xd0c7b3, q = k.at(649.3, -1743.3, -Math.PI / 2, 5.2), E = q.draw, r = 2.35, N = 16; E.cyl(0, 0, -0.4, 14.4, r, r, N, st, CUT, false); q.post(0, 0, r, -0.4, 14.6); for (const [y, h, e] of [[4.6, 0.3, 0.14], [8.7, 0.24, 0.1], [10.4, 0.2, 0.1], [14.2, 0.5, 0.26], [0.6, 0.3, 0.14]]) E.cyl(0, 0, y, y + h, r + e, r + e, N, lt, CUT); E.cyl(0, 0, 14.6, 15.4, r + 0.1, r - 0.5, N, 0x4e5356, M.SHINGLE);
  for (const a of [-0.95, 0, 0.95]) { q.frame(Math.cos(a) * r * 0.985, 0, -Math.sin(a) * r * 0.985, a); for (const [y, h] of [[1.4, 2.7], [5.5, 2.7], [11, 2.1]]) win(E, 0.03, y, 0, 1.35, h, { cols: 1, rows: 2, frame: INK, trim: lt, head: 0.24 }); } q.frame();
  const p = k.wall(644.82, -1741.01, 649.7, -1741.13, 5.2), D = p.draw, z = 1.15, d = 1.6, y = 1.2, h = 4.3; p.floor(0, z - 1.6, d, z + 1.6, y, lt, CUT, 1.4); p.stairs(d + 2, 0, z, d, y, z, 1.5, lt, CUT); for (const s of [1, -1]) p.fence(d, z + s * 0.85, d + 2, z + s * 0.85, 0, y + 0.9); for (const u of [z - 1.45, z, z + 1.45]) { D.cyl(d - 0.2, u, y, y + 1.75, 0.19, 0.16, 9, lt, CUT, false); D.box(d - 0.2, y + 1.9, u, 0.46, 0.3, 0.46, lt, CUT); p.post(d - 0.2, u, 0.2, y, h); }
  for (const u of [z - 0.725, z + 0.725]) { const R = 0.6, sp = y + 2.05, n = 8, A = (i: number) => (Math.PI * i) / n; for (let i = 0; i < n; i++) for (const X of [d, d - 0.4]) D.quad([X, sp + Math.sin(A(i)) * R, u + Math.cos(A(i)) * R], [X, h, u + Math.cos(A(i)) * R * 1.2], [X, h, u + Math.cos(A(i + 1)) * R * 1.2], [X, sp + Math.sin(A(i + 1)) * R, u + Math.cos(A(i + 1)) * R], st, CUT, true); }
  D.box(d / 2, h + 0.12, z, d + 0.2, 0.26, 3.3, lt, CUT); p.bump(0, d, z - 1.6, z + 1.6, h, h + 0.3); D.box(d - 0.05, h + 1.1, z, 0.05, 0.05, 3, INK); for (let i = 0; i <= 18; i++) D.box(d - 0.05, h + 0.68, z - 1.5 + i / 6, 0.03, 0.85, 0.03, INK); crest(D, 13.3, z, 3, 2.4, st, lt); win(D, 0.12, 11, z, 0.9, 2, { arch: true, cols: 1, rows: 2, frame: INK, trim: lt, surround: 0.2 });
}

/** White Gothic doorways on ochre brick, 537 and 545 W Roscoe, 1927. */
export function roscoe(k: Kit) { for (const e of [[525.48, -2580.79, 517.71, -2580.54], [541.49, -2581.73, 534.02, -2581.49]]) { const p = k.wall(e[0], e[1], e[2], e[3]), D = p.draw, wh = 0xd9d2c0; D.box(0.2, 2.1, 0, 0.44, 4.8, 2.7, wh, CUT, 'kb'); ogive(D, 0.42, 0.1, 0, 1.4, 2.7, 0xbfb7a2, 0x54301f, M.BOARDS); crest(D, 4.4, 0, 2.4, 1.6, wh, 0xc9c1ac, false, 0.4); for (const s of [1, -1]) { D.box(0.42, 2.7, s * 1.35, 0.3, 5.6, 0.32, wh, CUT, 'k'); D.cyl(0.42, s * 1.35, 5.5, 6.5, 0.2, 0.02, 4, wh, CUT); } D.cyl(0.24, 0, 6, 7, 0.18, 0.02, 4, wh, CUT); D.box(0.1, 6.1, 0, 0.12, 0.5, 0.14, wh, CUT); } }

/** The doors at the back of the two old courts on Surf Street, and the porch of 523 W Belmont. */
export function doorways(k: Kit) {
  P.portal(k.wall(511.94, -1552.03, 496.85, -1551.38), { doors: 1, columns: true, gable: 1.5, name: 'GREEN BRIER', steps: 0.4, trim: 0xc9c0aa, h: 3 }); P.portal(k.wall(514.44, -1636.29, 523.89, -1636.52), { doors: 1, columns: true, gable: 1.3, name: 'COMMODORE', steps: 0.4, trim: 0xc9c0aa, h: 3 }); P.portal(k.wall(582.92, -2215.94, 576.98, -2215.99), { doors: 1, columns: true, steps: 0.8, trim: 0xb9ae98, h: 2.9, d: 1.3 });
}
/** 649 W Wellington, 1912: red brick, four rooms to a floor, a navy dormer in a broad roof, the porch across the front. */
export function wellington649(k: Kit) { const p = k.wall(325.52, -1815.19, 314.23, -1814.82), r = 0x8a4338; hipped(p, 11.3, 15.8, 7.3, 11.2, 0.95, 0x7a6a62, 0x2c3340); dormer(p.draw, -1.9, 0, 3, 8.3, 9.9, 3.2, { wall: 0x2f3a55, roof: 0x7a6a62, trim: 0x2c3340, n: 2, hip: true }); porch(p, { w: 11, d: 2.6, post: r, brick: r, roof: 0x7a6a62, trim: 0x2c3340, n: 4, at: 1.2, step: 2.8 }); chimney(p, -6, 5.1, 7, 12.6, r, 1.2, 0.8); }

/** 3160 N Broadway, finished in 2025: dark brick with frames and bands of white glazed brick, the terra cotta cornice and the plate MARTIN of the store that stood there before.
 *  The map still has that store, two storeys high; the new house is built round and over it. */
export function martin(k: Kit) {
  const br = 0x5a4138, wh = 0xdfdcd0, sh = 0xc9c5b7, H = 15.4, ring = mine(k.at(437, -2163, 0, 4.96), RING), q = k.at(437, -2163, 0, 4.96); walls(q.draw, ring, 4.4, H - 0.6, br, B); walls(q.draw, [...ring].reverse(), H - 1.4, H - 0.6, br, B); flat(q.draw, ring, H - 1.3, 0x8d8a83, CUT); q.block(ring, 4.4, H - 0.8);
  const top = ring.map(([x, z]): [number, number] => [x * 0.86 - 2.6, z * 0.8]); walls(q.draw, top, H - 1.3, H + 2.6, 0x6d6f70, G); flat(q.draw, top, H + 2.6, 0x8d8a83, CUT); q.block(top, H - 1.3, H + 2.6);
  const p = k.wall(456.1, -2155.4, 455.6, -2170.9, 4.96), D = p.draw, w = 15.4; D.box(0.1, (H + 4.3) / 2, 0, 0.3, H - 4.3, w, br, B, 'k'); for (const y of [4.45, 11.2, 13.9]) D.box(0.2, y, 0, 0.26, 0.3, w + 0.05, wh, CUT, 'k');
  for (const [z, b] of [[5.7, 2.5], [2.75, 0.95], [0, 1.9], [-2.75, 0.95], [-5.7, 2.5]]) { const n = b > 1 ? (b > 2 ? 3 : 2) : 1; D.box(0.24, 7.5, z, 0.14, 5.9, b + 0.7, wh, CUT, 'k'); win(D, 0.32, 4.75, z, b, 1.7, { cols: n, rows: 3, frame: INK, trim: wh, sill: false }); D.box(0.34, 7.2, z, 0.08, 1.1, b, sh, CUT, 'k'); win(D, 0.32, 7.95, z, b, 2.2, { cols: n, rows: 4, frame: INK, trim: wh, sill: false }); D.box(0.24, 12.55, z, 0.14, 2.5, b + 0.7, wh, CUT, 'k'); win(D, 0.32, 11.6, z, b, 1.95, { cols: n, rows: 4, frame: INK, trim: wh, sill: false }); }
  D.box(0.34, 14.45, 0, 0.5, 0.24, w + 0.2, wh, CUT, 'k'); for (let i = 0; i < 11; i++) D.box(0.44, 14.25, -w / 2 + (w * (i + 0.5)) / 11, 0.34, 0.36, 0.26, sh, CUT, 'k'); for (const [a, b, h] of [[7.7, 5.4, 15.5], [5.4, 3.3, 15.15], [3.3, 2.3, 15.55], [-2.3, -3.3, 15.55], [-3.3, -5.4, 15.15], [-5.4, -7.7, 15.5]]) { D.box(0, (14.4 + h) / 2, (a + b) / 2, 0.5, h - 14.4, a - b, br, B, 'b'); D.box(0, h + 0.06, (a + b) / 2, 0.66, 0.16, a - b + 0.1, wh, CUT); } D.box(0, 14.95, 0, 0.5, 1.2, 4.6, br, B, 'b'); crest(D, 15.5, 0, 4.7, 0.6, br, wh, false, 0.25); D.box(0.32, 15.1, 0, 0.12, 0.5, 2.2, wh, CUT, 'k');
  p.board(1.9, 0.42, (c, W, h) => { c.fillStyle = '#d9d5c8'; c.fillRect(0, 0, W, h); write(c, 'MARTIN', W / 2, h / 2, W * 0.86, h * 0.66, '#3a3a38', { weight: 700 }); }, 0.27, 10.75, 0, { px: 64 });
}
const RING: [number, number][] = [[418.41, -2170.27], [418.7, -2154.96], [456.1, -2155.4], [455.6, -2170.9]];
