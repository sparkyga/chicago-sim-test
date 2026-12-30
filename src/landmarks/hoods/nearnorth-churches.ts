import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { around, core, portal, sides } from '../exteriors/churches';
import { shellTop } from '../exteriors/facade';
import { write, railing, type Kit, type Place } from '../exteriors/kit';
import { bar, cross, pitched, roofed, square, stage, type XZ } from '../exteriors/roofs';
import { light, sash } from '../exteriors/windows';
import { B, block, CUT, parts, sheet } from './nearnorth-kit';

const Q = Math.PI / 2, G = M.GLOSS, SLATE = 0x545c66, IRON = 0x24282a;
const rect = (x0: number, x1: number, z0: number, z1: number): XZ[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** Triangle on a wall that faces +x. */
const tri = (S: Shape, x: number, z: number, w: number, y0: number, y1: number, c: number, code = 0) => S.tri([x, y0, z + w / 2], [x, y0, z - w / 2], [x, y1, z], c, code);

// ------------------------------------------------------ LaSalle Street Church ----
/** 1136 North LaSalle, built 1882-86 of rock-faced limestone, after photos: a great pointed window over a porch with a gable, copper shingles in the peak, and the tower
 *  at the corner with its green spire. */
export function lasalle(k: Kit) {
  const p = k.wall(1401.4, 1900.74, 1401.4, 1886.1, 5.35), D = p.draw, st = 0xc9bea5, trim = 0xddd4bf, H = M.HEWN, W = 7.32, L = 27.4, EA = 8.6, RI = 18.2;
  p.box(-L / 2, EA / 2 - 0.5, 0, L, EA + 1, W * 2, st, H, 'tb'); roofed(p, [-0.5, 0], [-L, 0], W, EA, RI, SLATE, M.SHINGLE, { wall: st, wallCode: H }); core(D, -L + 0.3, -0.8, W - 0.3, EA - 0.1);
  // The front stands a little over the roof, with a coping.
  for (const [x, s] of [[0, 1], [-0.55, -1]] as const) D.quad([x, EA, -W * s], [x, EA, W * s], [x, RI + 0.5, 0], [x, RI + 0.5, 0], st, H, true);
  for (const s of [1, -1]) bar(D, [-0.25, EA + 0.1, s * (W + 0.05)], [-0.25, RI + 0.75, 0], 0.55, trim, CUT); D.box(0.08, 0.35, 0, 0.3, 1.7, W * 2 + 0.2, trim, CUT, 'kb');
  tri(D, 0.05, 0, 4.5, 14.9, 18.1, 0x6f9a86, M.SHINGLE); D.box(0.08, 14.85, 0, 0.2, 0.2, 4.8, trim, CUT); for (const z of [-0.62, 0, 0.62]) light(D, 0.03, 13.1, z, 0.42, z ? 1.3 : 1.7, { pointed: true, trim, plain: 0x2b343b });
  light(D, 0.02, 4.7, 0.5, 5, 8.2, { pointed: true, trim }); for (const z of [-0.8, 0.5, 1.8]) D.box(0.1, 7, z, 0.08, 4.6, 0.12, trim, 0, 'ktb'); D.box(0.1, 9.2, 0.5, 0.08, 0.12, 5, trim, 0, 'k');
  for (const [a, r] of [[Q, 1.05], [Q + 2.1, 0.7], [Q - 2.1, 0.7]] as const) { const y = 10.5 + (r > 1 ? 0.55 : -0.35), z = 0.5 + Math.cos(a) * 1.1; D.tube(Array.from({ length: 13 }, (_, i) => [0.12, y + Math.sin(i * 0.5236) * r * 0.72, z + Math.cos(i * 0.5236) * r * 0.72]), Array(13).fill(0.055), 4, trim, CUT); }
  portal(p, 0, 0.5, 2, 4, trim, { pointed: true, gable: 2.7, d: 1.3 }); for (const s of [1, -1]) for (const e of [0, 0.5]) D.cyl(1.36, 0.5 + s * (1.25 + e * 0.6), 0.6, 2.7, 0.1, 0.1, 7, 0xb7ab90, CUT); cross(D, 1.35, 0.5, 7.4, 0.9, trim, CUT, Q);
  for (const z of [4.4, 6.1]) light(D, 0.02, 1.7, z, 0.5, 2.2, { pointed: true, trim, plain: 0x2b343b });
  for (const z of [7.1]) { D.box(0.35, 3.6, z, 0.9, 8.2, 0.9, st, H, 'kb'); D.quad([0.8, 7.7, z + 0.45], [0.8, 7.7, z - 0.45], [0, 9.2, z - 0.45], [0, 9.2, z + 0.45], trim); p.bump(0, 0.85, z - 0.5, z + 0.5, -0.5, 6); }
  // Tower: square, tapering in two steps, slim windows that climb, open arches for the bell, copper gables and the spire.
  const X = -1.7, Z = -5.6, h = 2.35, T = 21.6; p.box(X, 5, Z, h * 2 + 0.3, 11, h * 2 + 0.3, st, H, 'tb'); D.box(X, 10.6, Z, h * 2 + 0.5, 0.3, h * 2 + 0.5, trim, CUT); D.box(X, 16, Z, h * 2, 11.2, h * 2, st, H, 'b'); p.block(rect(X - h, X + h, Z - h, Z + h), 10, T + 2);
  around(p, X, Z, h, (E, i) => {
    if (i !== 2) { for (const [y, z] of [[2.2, 0], [6.6, 0.5], [12, -0.5]] as const) light(E, y < 10 ? 0.17 : 0.02, y, z, 0.6, 2.1, { pointed: true, trim, plain: 0x2b343b }); }
    E.box(0.1, 16.6, 0, 0.3, 0.24, h * 2 + 0.2, trim, CUT, 'k'); light(E, 0.02, 17.2, 0, 1.9, 3.4, { pointed: true, trim, plain: 0x17191a }); for (let j = 0; j < 4; j++) E.box(0.07, 17.7 + j * 0.45, 0, 0.1, 0.1, 1.8, 0x6b7a70, 0, 'k'); for (let j = 0; j < 6; j++) E.box(0.14, 21.0, -2 + j * 0.8, 0.26, 0.5, 0.34, trim, 0, 'k'); E.box(0.2, 21.4, 0, 0.5, 0.36, h * 2 + 0.5, 0x7fae9a, G, 'k');
    pitched(E, [0.24, 0], [-h, 0], 1.5, 21.6, 25.6, 0x7fae9a, M.SHINGLE);
  });
  for (const a of [1, -1]) for (const b of [1, -1]) square(D, X + a * h, Z + b * h, 21.5, 25, 0.36, 0.02, 0x6f9d8a, G); stage(D, X, Z, 21.6, 25.4, 2.9, 1.75, 8, 0x7fae9a, M.SHINGLE, { turn: Q / 4 }); stage(D, X, Z, 25.4, 33.8, 1.72, 0.05, 8, 0x3b4a4c, M.SHINGLE, { turn: Q / 4 }); D.ball(X, 33.9, Z, 0.16, 0.2, 0.16, 6, 0x7fae9a, G); p.post(X, Z, 1, 23, 33);
  // Buttresses and pairs of windows down both sides.
  sides(p, W, parts(-4.8, -L + 0.4, 5), (E, i) => { for (const z of [-0.75, 0.75]) light(E, 0.02, 2.6, z, 0.95, 4.4, { pointed: true, trim, tone: i }); E.box(0.3, 3, 2.3, 0.7, 7, 0.7, st, H, 'kb'); E.quad([0.65, 6.5, 2.65], [0.65, 6.5, 1.95], [0, 7.6, 1.95], [0, 7.6, 2.65], trim); E.box(0.12, EA - 0.15, 0, 0.3, 0.3, 4.6, trim, CUT, 'k'); });
  p.box(0.75, 0.05, 0.5, 1.7, 0.3, 3.8, trim, CUT, 'b');
}

// ----------------------------------------------- Annunciation Cathedral ----
/** 1017 North LaSalle, 1910, after photos: orange brick in flat courses, two towers with a balustrade on top, a porch of three arches under a pediment, a dome of old copper. */
export function annunciation(k: Kit) {
  const p = k.wall(1446.16, 2083.52, 1446.64, 2100.13, 5.6), D = p.draw, br = 0xcf9b69, back = 0x8f7360, tr = 0xb9af9b, W = 8.3, L = 31, EA = 11.4, UP = 1.7, DIM = 0x6d6558;
  // Behind the towers: common brick, a slate roof, a cross arm with a pediment on each side.
  p.box(-L / 2 - 1, EA / 2 - 0.5, 0, L - 2, EA + 1, W * 2 - 0.4, back, B, 'tb'); roofed(p, [-3, 0], [-L, 0], W - 0.1, EA, 15.2, 0x3f444c, M.SHINGLE, { wall: back, wallCode: B, hipB: 5 }); core(D, -L + 0.5, -3, W - 0.5, EA);
  const cx = -18; for (const s of [1, -1]) { p.box(cx, EA / 2, s * (W - 0.1), 8.4, EA + 2, 0.5, back, B, 'tb'); pitched(D, [cx, s * (W + 0.2)], [cx, 0], 4.4, EA + 0.6, 14.4, 0x3f444c, M.SHINGLE, { wall: back, wallCode: B, over: 0.35 }); for (const e of [1, -1]) bar(D, [cx + e * 4.7, EA + 0.55, s * (W + 0.32)], [cx, 14.75, s * (W + 0.32)], 0.4, 0x37352f, 0); D.box(cx, EA + 0.4, s * (W + 0.35), 9.4, 0.4, 0.5, 0x4a4238); }
  sides(p, W + 0.15, [cx], (E) => { light(E, 0.02, 5.9, 0, 2.9, 4.7, { trim: 0x9b7a62 }); for (const z of [-0.8, 0, 0.8]) light(E, 0.02, 3.4, z, 0.6, 1.8, { trim: 0x9b7a62 }); });
  sides(p, W - 0.2, [-8, -11.5, -25, -27.6, -30], (E, i) => { if (i < 2) { sash(E, 0, 2.6, 0, 1.4, 2.1, tr); light(E, 0.02, 7, 0, 1.5, 2.6, { trim: 0x9b7a62, tone: i }); } else light(E, 0.02, 3.6, 0, 1.2, 5.6, { trim: 0x9b7a62, tone: i }); E.box(0.12, EA - 0.2, 0, 0.3, 0.4, 3.3, 0x7a604f, B, 'k'); });
  // Dome on a drum of eight sides.
  { const x = cx, y = 13.2; stage(D, x, 0, y, 17.4, 3.75, 3.75, 8, 0x8a4f3a, B, { turn: Q / 4 }); stage(D, x, 0, 17.2, 17.75, 4.1, 4.2, 8, tr, CUT, { turn: Q / 4, cap: true }); for (let i = 0; i < 8; i++) { const a = i * Q / 2, r = 3.75 * Math.cos(Math.PI / 8); p.frame(x + Math.cos(a) * r, 0, -Math.sin(a) * r, a); light(D, 0.02, 14.4, 0, 1.15, 2.3, { trim: tr, tone: i }); D.box(0.05, 14.2, 0, 0.14, 0.2, 2.9, tr, CUT, 'k'); } p.frame();
    for (let j = 0; j < 5; j++) { const a = (j * Q) / 5, b = ((j + 1) * Q) / 5; stage(D, x, 0, 17.7 + Math.sin(a) * 3.3, 17.7 + Math.sin(b) * 3.3, 3.95 * Math.cos(a), Math.max(0.12, 3.95 * Math.cos(b)), 16, j % 2 ? 0x84968a : 0x7a8f83, G); } D.cyl(x, 0, 20.9, 21.5, 0.3, 0.16, 8, 0x84968a, G); cross(D, x, 0, 21.4, 1.5, 0xc9c2a8, G, Q); p.block(Array.from({ length: 8 }, (_, i): XZ => [x + Math.cos(i * Q / 2 + Q / 4) * 3.75, Math.sin(i * Q / 2 + Q / 4) * 3.75]), 11, 19.4); }
  // Towers.
  const bands = (E: Shape, a: number, b: number, y0: number, y1: number, x = 0) => { for (let y = y0; y < y1; y += 0.62) sheet(E, a, b, y, y + 0.07, 0xa87548, 0, x + 0.015); };
  for (const s of [1, -1]) {
    const Z = s * 5.75, h = 2.75, X = -2.2; p.box(X, 7, Z, h * 2, 15.8, h * 2, br, B, 'tb'); D.box(X, 17.6, Z, h * 2 - 0.5, 5.6, h * 2 - 0.5, br, B, 'b'); p.block(rect(X - h, X + h, Z - h, Z + h), 12, 21.4);
    around(p, X, Z, h, (E, i) => {
      if (i === 2) return; const inner = (i === 1 && s < 0) || (i === 3 && s > 0);
      E.box(0.1, 0.9, 0, 0.3, 2.4, h * 2 + 0.25, tr, CUT, 'kb'); E.box(0.12, 7.1, 0, 0.3, 0.34, h * 2 + 0.26, tr, CUT, 'k'); E.box(0.16, 14.3, 0, 0.36, 0.36, h * 2 + 0.36, tr, CUT, 'k'); E.box(0.3, 14.7, 0, 0.7, 0.34, h * 2 + 0.7, tr, CUT, 'k');
      if (inner) return; bands(E, -h, h, 2.4, 6.8); for (const y of [8.2, 13.4]) for (const z of [-2.25, 2.25]) E.box(0.04, y, z, 0.1, 0.4, 0.4, tr, CUT, 'k');
      light(E, 0.02, 8.1, 0, 2.2, 4.4, { trim: tr, tone: i }); if (i) shellTop(E, 0.02, 4.6, 0, 1.4, 0.16, br, br, tr, 8); else for (const z of [-0.75, 0.75]) light(E, 0.02, 2.9, z, 0.62, 2.4, { trim: tr, plain: 0x2b343b });
      sheet(E, -0.9, 0.9, 7.35, 8, DIM, 0, 0.02);
    });
    around(p, X, Z, h - 0.25, (E) => { for (const z of [-0.72, 0.72]) { light(E, 0.02, 15.5, z, 0.95, 3.2, { trim: tr, plain: 0xb9b8ae }); for (let j = 0; j < 5; j++) E.box(0.06, 15.8 + j * 0.42, z, 0.08, 0.08, 0.9, 0x8d8c82, 0, 'k'); } E.box(0.1, 15.4, 0, 0.24, 0.2, h * 2 - 0.4, tr, CUT, 'k'); E.box(0.18, 19.5, 0, 0.4, 0.3, h * 2 - 0.2, tr, CUT, 'k'); E.box(0.3, 19.95, 0, 0.66, 0.3, h * 2 + 0.1, tr, CUT, 'k');
      for (let j = 0; j < 7; j++) if (j !== 3) E.cyl(0.12, -1.9 + j * 0.63, 20.1, 20.95, 0.13, 0.09, 6, tr, CUT, false); E.box(0.12, 21.05, 0, 0.34, 0.2, h * 2 - 0.2, tr, CUT, 'k'); for (const z of [-2.3, 0, 2.3]) E.box(0.12, 20.6, z, 0.4, 1.0, 0.44, tr, CUT, 'k'); });
    D.quad([X - h, 20.1, Z + h], [X + h, 20.1, Z + h], [X + h, 20.1, Z - h], [X - h, 20.1, Z - h], 0x8d877a, CUT);
  }
  // The middle: a wide arched window under a pediment, and the porch.
  p.box(-1.5, 7, 0, 2.4, 15.8, 6.2, br, B, 'tb'); p.frame(-0.3, 0, 0); bands(D, -3.05, 3.05, 8.4, 13.6); light(D, 0.02, 8.6, 0, 3.7, 4.6, { trim: tr, tone: 2 }); for (const z of [-0.62, 0.62]) D.box(0.1, 10, z, 0.06, 2.8, 0.1, tr, 0, 'ktb');
  D.box(0.25, 14.2, 0, 0.7, 0.4, 6.4, tr, CUT, 'k'); D.quad([0.2, 14.4, 3.1], [0.2, 14.4, -3.1], [0.2, 16.1, 0], [0.2, 16.1, 0], tr, CUT); for (const s of [1, -1]) bar(D, [0.35, 14.55, s * 3.3], [0.35, 16.25, 0], 0.45, tr, CUT); D.tube(Array.from({ length: 17 }, (_, i) => [0.3, 15.05 + Math.sin(i * 0.3927) * 0.62, Math.cos(i * 0.3927) * 0.62]), Array(17).fill(0.09), 5, 0xd2c9b6, CUT); cross(D, 0.3, 0, 16.4, 1.3, 0xcfc6b2, CUT, Q); D.quad([-3.5, 14.4, 3.1], [0.2, 14.4, 3.1], [0.2, 16.1, 0], [-3.5, 16.1, 0], 0x3f444c, M.SHINGLE); D.quad([0.2, 14.4, -3.1], [-3.5, 14.4, -3.1], [-3.5, 16.1, 0], [0.2, 16.1, 0], 0x3f444c, M.SHINGLE); p.frame();
  // Porch: arches on short columns, three pairs of oak doors behind, a pediment with a cross.
  const PX = 1.9; p.floor(-0.4, -3.6, PX, 3.6, UP, 0xb9b2a2, CUT, 0.3); p.box(0.75, UP / 2 - 0.3, 0, 2.4, UP + 0.6, 7.2, tr, CUT, 'tb');
  for (const [z, w] of [[-2.05, 1.15], [0, 1.6], [2.05, 1.15]] as const) { D.box(-0.24, UP + 1.3, z, 0.1, 2.6, w, 0x5a3420, M.BOARDS, 'kb'); D.box(-0.18, UP + 1.3, z, 0.04, 2.6, 0.06, 0x2c1a10, 0, 'k'); for (const e of [1, -1]) D.box(-0.17, UP + 1.75, z + (e * w) / 4, 0.04, 1.1, w / 4, 0x2f3940, M.WINDOW, 'k'); D.box(-0.17, UP + 0.18, z, 0.05, 0.3, w - 0.1, 0xc9a24a, G, 'k'); shellTop(D, -0.26, UP + 2.62, z, w / 2, 0.06, 0x2f3940, 0x36424a, tr, 8); }
  { const N = 10, y0 = UP + 2.7, y1 = 6.1, col = (z: number, w = 0.42) => { D.cyl(PX - 0.3, z, UP + 0.2, y0 - 0.2, w / 2, w / 2 - 0.03, 9, 0xc7bda8, CUT); D.box(PX - 0.3, UP + 0.12, z, w + 0.2, 0.24, w + 0.2, tr, CUT); D.box(PX - 0.3, y0 - 0.12, z, w + 0.24, 0.28, w + 0.24, tr, CUT); p.post(PX - 0.3, z, 0.24, UP, y0); }; for (const z of [-3.2, -1.05, 1.05, 3.2]) col(z);
    const face = (x: number, m: number) => { for (const [c, r] of [[-2.12, 0.86], [0, 0.88], [2.12, 0.86]] as const) for (let i = 0; i < N; i++) { const a = (Math.PI * i) / N, b = (Math.PI * (i + 1)) / N, P = (t: number) => [x, y0 + Math.sin(t) * r, c + Math.cos(t) * r], u = P(a), v = P(b); D.quad(u, v, [x, y1, v[2]], [x, y1, u[2]], tr, CUT, true); if (m) D.quad(u, [PX - 0.62, u[1], u[2]], [PX - 0.62, v[1], v[2]], v, tr, CUT, true); } for (const [a, b] of [[-3.6, -2.98], [-1.26, -0.88], [0.88, 1.26], [2.98, 3.6]]) D.quad([x, y0, b], [x, y0, a], [x, y1, a], [x, y1, b], tr, CUT, true); }; face(PX, 1); face(PX - 0.62, 0);
    for (const s of [1, -1]) D.box(0.75, (y0 + y1) / 2, s * 3.5, 2.3, y1 - y0, 0.24, tr, CUT); D.box(0.8, y1 + 0.14, 0, 2.7, 0.3, 7.5, tr, CUT); D.quad([PX, y1 + 0.3, 3.5], [PX, y1 + 0.3, -3.5], [PX, 7.9, 0], [PX, 7.9, 0], tr, CUT); for (const s of [1, -1]) { bar(D, [PX + 0.12, y1 + 0.4, s * 3.75], [PX + 0.12, 8.05, 0], 0.4, 0xc7bda8, CUT); } D.quad([-0.3, y1 + 0.3, 3.6], [PX, y1 + 0.3, 3.6], [PX, 8, 0], [-0.3, 8, 0], 0x6d6a62, CUT); D.quad([PX, y1 + 0.3, -3.6], [-0.3, y1 + 0.3, -3.6], [-0.3, 8, 0], [PX, 8, 0], 0x6d6a62, CUT); cross(D, PX + 0.1, 0, 8.15, 1, tr, CUT, Q); p.block(rect(-0.3, PX, -3.6, 3.6), y1, 7);
  }
  // Steps between low walls, rails of iron, lamps.
  p.stairs(PX + 3.1, -0.1, 0, PX, UP, 0, 7, 0xbdb6a6, CUT); for (const s of [1, -1]) { p.box(PX + 1.5, 0.35, s * 3.75, 3.2, 1.5, 0.5, tr, CUT, 'b'); p.box(PX + 0.2, 0.85, s * 3.75, 0.7, 2.6, 0.7, tr, CUT, 'b'); } for (const z of [-1.1, 1.1]) { D.beam([PX + 3, 0.95, z], [PX + 0.1, UP + 0.95, z], 0.06, IRON); for (const x of [0.1, 1.5, 2.9]) D.beam([PX + x, UP * (1 - x / 3.1), z], [PX + x, UP * (1 - x / 3.1) + 1, z], 0.05, IRON); }
  p.board(1.2, 1.7, (c, w, h) => { c.fillStyle = '#1f2630'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c9a24a'; c.lineWidth = 2; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = '#d8b564'; c.textAlign = 'center'; c.font = `700 ${h * 0.075}px Georgia, serif`; ['ANNUNCIATION', 'GREEK ORTHODOX', 'CATHEDRAL'].forEach((t, i) => c.fillText(t, w / 2, h * (0.52 + i * 0.12), w * 0.86)); c.fillRect(w * 0.47, h * 0.14, w * 0.06, h * 0.24); c.fillRect(w * 0.36, h * 0.21, w * 0.28, h * 0.05); }, 0.62, 3.5, -4.35, { px: 90 });
}

// ------------------------------------------------------------ St. Joseph ----
/** 1107 North Orleans, 1878 and changed since: brown-yellow brick under a wide hipped roof, a round choir toward the trains. The old spire is gone; the bell hangs in a plain tower
 *  of concrete with a grid of openings, in the middle of a smooth front. */
export function joseph(k: Kit) {
  const p = k.wall(1061.4, 1958, 1061.9, 1979.9, 5.1), D = p.draw, br = 0xb39869, tr = 0xcfc4a8, W = 10.6, L = 44, EA = 10.6, RI = 18.6, roof = 0x5d4a42;
  p.box(-L / 2, EA / 2 - 0.5, 0, L, EA + 1, W * 2, br, B, 'tb'); pitched(D, [0, 0], [-L, 0], W, EA, RI, roof, M.SHINGLE, { wall: br, wallCode: B, hipB: 8, over: 0.5 }); p.slopes([0, 0], [-L, 0], W, EA, RI, 0); core(D, -L + 0.5, -0.4, W - 0.4, EA - 0.05);
  stage(D, -L, 0, -0.6, EA, 7.4, 7.4, 12, br, B); stage(D, -L, 0, EA - 0.2, 17.6, 7.9, 0.4, 12, roof, M.SHINGLE); p.block(Array.from({ length: 12 }, (_, i): XZ => [-L + Math.cos((i / 12) * Math.PI * 2) * 7.4, Math.sin((i / 12) * Math.PI * 2) * 7.4]), -0.5, EA);
  for (const e of [-2, -1, 0, 1, 2]) { const a = Math.PI + (e * Math.PI) / 6 + Math.PI / 12, r = 7.4 * Math.cos(Math.PI / 12); p.frame(-L + Math.cos(a) * r, 0, -Math.sin(a) * r, a); light(D, 0.02, 4, 0, 1.4, 5, { trim: tr, tone: e + 2 }); } p.frame();
  sides(p, W, parts(-3, -L + 2, 7), (E, i) => { light(E, 0.02, 3.4, 0, 1.9, 5.6, { trim: tr, tone: i }); E.box(0.25, 4.2, 2.9, 0.6, 9.4, 0.8, br, B, 'kb'); E.quad([0.55, 8.9, 3.3], [0.55, 8.9, 2.5], [0, 9.8, 2.5], [0, 9.8, 3.3], tr); E.box(0.12, EA - 0.3, 0, 0.3, 0.4, 5.9, tr, CUT, 'k'); });
  // West front, from two views from the air: a smooth cream gable, a dark strip of glass from the ground to the roof, and beside it the plain bell tower with a round-arched doorway at its foot.
  const FR = 0xe2d9c0; for (const [x, t] of [[0.03, 1], [-0.45, -1]] as const) { D.quad([x, -0.8, W * t], [x, -0.8, -W * t], [x, EA, -W * t], [x, EA, W * t], FR, CUT); D.tri([x, EA, W * t], [x, EA, -W * t], [x, RI + 0.5, 0], FR, CUT); } for (const s of [1, -1]) bar(D, [-0.2, EA + 0.05, s * (W + 0.05)], [-0.2, RI + 0.7, 0], 0.5, 0xd2c9b2, CUT);
  const X = 1.35, Z = -0.55, h = 1.75, w = 2.95, st = 0xd6ccb2, T = 25, box = (y: number, n: number) => D.box(X, y + n / 2, Z, h * 2, n, w * 2, st, CUT, 'b'); box(-0.8, T + 0.8); p.block(rect(-0.3, X + h, Z - w, Z + w), -0.5, T);
  sheet(D, Z + w + 0.15, Z + w + 1.5, 0.3, 14.6, 0x27313a, M.WINDOW, 0.06); for (let i = 1; i < 9; i++) sheet(D, Z + w + 0.15, Z + w + 1.5, 0.3 + i * 1.6, 0.4 + i * 1.6, 0x4a4d50, 0, 0.08);
  for (const [a, e, m] of [[0, X + h, w], [Math.PI, h - X, w], [Q, w, h], [-Q, w, h]] as const) { const side = Math.abs(a) === Q; if (side) p.frame(X, 0, Z - Math.sign(a) * w, a); else p.frame(a ? X - h : e, 0, Z, a); const n = side ? 3 : 4, g = side ? 0.95 : 1.12; for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) sheet(D, (i - (n - 1) / 2) * g - 0.34, (i - (n - 1) / 2) * g + 0.34, 19 + j * 1.05, 19.74 + j * 1.05, 0x3a3732, 0, 0.02); D.box(0.06, T - 0.1, 0, 0.2, 0.3, m * 2 + 0.2, 0xe2d9c0, CUT, 'k'); } p.frame();
  cross(D, X, Z, T, 1.8, 0x8d8c82, G, Q); p.frame(X + h, 0, Z, 0); light(D, 0.02, 0.1, 0, 2.6, 5.4, { trim: 0xe9e2cf, plain: 0x22262a }); for (const z of [-0.6, 0.6]) D.box(0.1, 1.3, z, 0.06, 2.5, 1.1, 0x5a3420, M.BOARDS, 'kb'); D.box(0.6, 0, 0, 1.2, 0.3, 4.2, tr, CUT, 'b'); p.frame();
}

// ------------------------------------------------- Church of the Ascension ----
/** The garden of the Church of the Ascension on LaSalle Drive, after photos: a stone fountain of two bowls between clipped hedges, an iron cross, a white statue, the
 *  fence with spear points. */
export function garden(k: Kit) {
  const p = k.at(1444.6, 1913.4, Math.PI, 5.35), D = p.draw, st = 0x8a8275, hedge = 0x4b7a3c, y0 = p.under(0, 0), box = (x: number, z: number, a: number, b: number, h = 0.55) => D.box(x, p.under(x, z) + h / 2 - 0.05, z, a, h, b, hedge, M.FOLIAGE, 'b');
  // Fountain
  D.cyl(0, 0, y0 - 0.1, y0 + 0.35, 1.2, 1.1, 14, st, CUT); D.cyl(0, 0, y0 + 0.3, y0 + 0.85, 0.3, 0.24, 10, st, CUT); D.cyl(0, 0, y0 + 0.8, y0 + 1.2, 0.35, 0.95, 14, st, CUT); D.cyl(0, 0, y0 + 1.1, y0 + 1.12, 0.86, 0.86, 14, 0x7fa9b3, M.POOL); D.cyl(0, 0, y0 + 1.1, y0 + 1.75, 0.17, 0.13, 8, st, CUT); D.cyl(0, 0, y0 + 1.7, y0 + 1.95, 0.15, 0.5, 12, st, CUT); D.cyl(0, 0, y0 + 1.9, y0 + 2.3, 0.1, 0.05, 8, st, CUT); D.ball(0, y0 + 2.4, 0, 0.13, 0.17, 0.13, 7, st, CUT); p.post(0, 0, 1.1, y0 - 0.2, y0 + 1.9);
  // Hedges in a square round it with openings, and balls of box.
  for (const s of [1, -1]) { box(1.4, s * 2.1, 2, 0.45); box(-1.4, s * 2.1, 2, 0.45); box(s * 2.4, 1.4, 0.45, 1.6); box(s * 2.4, -1.4, 0.45, 1.6); D.ball(s * 2.4, y0 + 0.6, 2.1, 0.55, 0.6, 0.55, 7, 0x568746, M.FOLIAGE); D.ball(s * 2.4, y0 + 0.6, -2.1, 0.55, 0.6, 0.55, 7, 0x568746, M.FOLIAGE); }
  for (let i = 0; i < 16; i++) { const a = i * 0.39, r = 1.65 + (i % 3) * 0.08; D.ball(Math.cos(a) * r, y0 + 0.16, Math.sin(a) * r, 0.17, 0.18, 0.17, 5, [0xd8607a, 0xe9e4da, 0xd9a13a][i % 3], M.FOLIAGE); }
  // Cross and statue
  cross(D, -3.2, 1.2, y0, 2.9, 0x6b4436, M.STEEL, Q); { const x = -3.4, z = -1.4, w = 0xe9e6dd; D.box(x, y0 + 0.3, z, 0.6, 0.7, 0.6, st, CUT); D.cyl(x, z, y0 + 0.65, y0 + 1.75, 0.26, 0.13, 9, w, CUT); D.ball(x, y0 + 1.6, z, 0.2, 0.26, 0.2, 7, w, CUT); D.ball(x, y0 + 1.96, z, 0.12, 0.16, 0.12, 7, w, CUT); for (const s of [1, -1]) D.beam([x, y0 + 1.65, z + s * 0.16], [x + 0.24, y0 + 1.3, z + s * 0.24], 0.09, w, CUT); p.post(x, z, 0.35, y0, y0 + 1.6); }
  railing(p, [[5.6, 5], [5.6, 0.9]], 1.15, IRON); railing(p, [[5.6, -0.9], [5.6, -4.2]], 1.15, IRON);
}

// ------------------------------------------------- Stranger's Home Church ----
/** 617 West Evergreen, built in 1901, after photos: dark brown brick under a black roof, a gable front between stepped piers with a blind pointed arch, a little porch with battlements. The
 *  great mural of 1972 that covered this front has been painted over; what shows is a pattern of our own in the same washed black and white. */
export function strangers(k: Kit) {
  const p = k.wall(499.2, 1517.1, 486.4, 1517.3, 5.35), D = p.draw, br = 0x6f5d50, W = 6.4, L = 18.9, EA = 5.6, RI = 11.4, wash = 0xb9b8b4, pale = 0xcfcdc6;
  p.box(-L / 2, EA / 2 - 0.5, 0, L, EA + 1, W * 2, br, B, 'tb'); roofed(p, [-0.4, 0], [-L, 0], W, EA, RI, 0x2b2d30, M.SHINGLE, { wall: br, wallCode: B, over: 0.25 }); core(D, -L + 0.3, -0.6, W - 0.3, EA - 0.05);
  for (const [x, s] of [[0.02, 1], [-0.42, -1]] as const) { D.quad([x, -0.8, W * s], [x, -0.8, -W * s], [x, EA, -W * s], [x, EA, W * s], wash, B); D.tri([x, EA, W * s], [x, EA, -W * s], [x, RI + 0.4, 0], wash, B); }
  for (const s of [1, -1]) { bar(D, [-0.18, EA + 0.05, s * W], [-0.18, RI + 0.65, 0], 0.5, pale, CUT); for (const [z, h] of [[W - 0.1, EA + 0.7], [3.3, 9.2]] as const) { D.box(0.14, h / 2 - 0.4, s * z, 0.6, h + 0.8, 0.7, wash, B, 'b'); D.box(0.14, h + 0.08, s * z, 0.76, 0.2, 0.84, pale, CUT); } light(D, 0.1, 2, s * 4.75, 0.95, 2.5, { pointed: true, trim: 0xe4e2dc, plain: 0xcfd0cc }); }
  cross(D, -0.18, 0, RI + 0.6, 1.3, pale, CUT, Q); D.box(0.12, 1.1, 0, 0.4, 0.22, W * 2 + 0.2, 0xd9d6ce, CUT, 'k');
  light(D, 0.03, 3, 0, 3.6, 5.9, { pointed: true, trim: pale, plain: 0x4a4d52 });
  // Brush marks: soft folds that rise on both sides, and rings with rays under the arch.
  const mural = (m: number) => (c: CanvasRenderingContext2D, w: number, h: number) => { c.clearRect(0, 0, w, h); let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < 90; i++) { const u = r(), v = r(), lean = m * (0.3 + u * 0.4); c.globalAlpha = 0.25 + r() * 0.3; c.strokeStyle = ['#23252a', '#33363c', '#d8dadb', '#565a60', '#1c1d21', '#eceded'][Math.floor(r() * 6)]; c.lineWidth = w * (0.02 + r() * 0.05); c.beginPath(); c.moveTo(u * w, v * h); c.bezierCurveTo(u * w + lean * w * 0.2, v * h - h * 0.08, u * w - lean * w * 0.2, v * h - h * 0.16, u * w + lean * w * 0.12, v * h - h * 0.24); c.stroke(); } c.globalAlpha = 1; };
  for (const s of [1, -1]) p.board(2.5, 4.6, mural(s), 0.04, 3.4, s * 4.85, { px: 48, key: `mur${s}` }); p.board(4.4, 1.6, mural(1), 0.05, 2.1, 0, { px: 48, key: 'murm' });
  p.board(2.9, 5, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#c9c6ba'; c.lineWidth = w * 0.022; c.globalAlpha = 0.7; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(w / 2, h * 0.62, w * (0.1 + i * 0.085), 0, 7); c.stroke(); } for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.12 + i * 0.095); c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * w * 0.47, h * 0.62 + Math.sin(a) * w * 0.47); c.lineTo(w / 2 + Math.cos(a) * w * 0.7, h * 0.62 + Math.sin(a) * w * 0.7); c.stroke(); } }, 0.09, 5.3, 0, { px: 56, key: 'murc' });
  // The porch to the right, with battlements and a brown door in a pointed arch.
  const Z = -W - 1.65; p.box(-2.3, 1.9, Z, 4.2, 4.8, 3.3, wash, B, 'tb'); D.quad([-4.4, 4.1, Z + 1.65], [-0.2, 4.1, Z + 1.65], [-0.2, 4.1, Z - 1.65], [-4.4, 4.1, Z - 1.65], 0x4a4a4a, CUT); for (const z of [-1.4, -0.47, 0.47, 1.4]) { D.box(-0.32, 4.6, Z + z, 0.4, z * z > 1 ? 1.2 : 0.8, 0.5, wash, B); D.box(-0.32, z * z > 1 ? 5.25 : 5.05, Z + z, 0.5, 0.14, 0.6, pale, CUT); }
  light(D, -0.17, 0.1, Z, 1.5, 3.1, { pointed: true, trim: pale, plain: 0xd8d4c8 }); D.box(-0.06, 1.2, Z, 0.06, 2.3, 1.5, 0x6a3b2a, M.BOARDS, 'kb'); D.box(0.25, 0, Z, 0.9, 0.36, 2.4, pale, CUT, 'b');
  sides(p, W, parts(-1.6, -L + 0.8, 5), (E, i) => { light(E, 0.02, 1.9, 0, 0.85, 2.4, { pointed: true, trim: 0xe4e2dc, plain: 0xcfd0cc }); E.box(0.1, 1.1, 0, 0.3, 0.2, 3.5, 0xd9d6ce, CUT, 'k'); void i; });
}

/** 1133 North LaSalle, 1882-87, after a photo from the street and the plan of its parish: rough grey limestone, the gable of the nave at the corner of Elm Street, a pointed doorway
 *  beside it, a lower wing with stone mullions under ivy; toward the garden painted brick. */
export function ascension(k: Kit) {
  const p = k.wall(1436.16, 1885.46, 1436.43, 1907.72, 5.4), D = p.draw, st = 0xc6b998, trim = 0xd8cfb8, HW = M.HEWN, Z = 4.75, W = 6.3, L = 32, EA = 8.2, RI = 17, grey = 0x7d848c;
  p.box(-L / 2, EA / 2 - 0.5, Z, L, EA + 1, W * 2, st, HW, 'tb'); roofed(p, [-0.5, Z], [-L, Z], W, EA, RI, SLATE, M.SHINGLE, { wall: st, wallCode: HW, over: 0.2 }); core(D, -L + 0.3, -0.8, W - 0.3, EA - 0.1, Z);
  for (const [x, s] of [[0.02, 1], [-0.52, -1]] as const) { D.quad([x, -0.8, Z + W * s], [x, -0.8, Z - W * s], [x, EA, Z - W * s], [x, EA, Z + W * s], st, HW); D.tri([x, EA, Z + W * s], [x, EA, Z - W * s], [x, RI + 0.5, Z], st, HW); }
  for (const s of [1, -1]) { bar(D, [-0.22, EA + 0.05, Z + s * (W + 0.05)], [-0.22, RI + 0.75, Z], 0.5, trim, CUT); D.box(0.3, 3.8, Z + s * (W - 0.4), 0.8, 8.6, 0.85, st, HW, 'kb'); D.quad([0.7, 8.1, Z + s * (W - 0.4) + 0.43], [0.7, 8.1, Z + s * (W - 0.4) - 0.43], [0, 9.6, Z + s * (W - 0.4) - 0.43], [0, 9.6, Z + s * (W - 0.4) + 0.43], trim); p.bump(0, 0.75, Z + s * (W - 0.4) - 0.45, Z + s * (W - 0.4) + 0.45, -0.5, 7); }
  light(D, 0.04, 7.0, Z, 1.7, 5.4, { pointed: true, trim, tone: 2 }); for (const s of [1, -1]) { D.box(0.1, 9.1, Z + s * 1.1, 0.2, 4.6, 0.24, trim, CUT, 'k'); D.quad([0.95, 5.55, Z + s * 1.25], [0.05, 5.55, Z + s * 1.25], [0.05, 6.3, Z], [0.95, 6.3, Z], 0x3a3532, M.SHINGLE, true); light(D, 0.04, 1.9, Z + s * 0.45, 0.4, 1.5, { trim, plain: 0x2b343b }); }
  D.box(0.24, 4.7, Z, 0.1, 1.9, 0.12, 0x4a3426); D.box(0.24, 5.15, Z, 0.1, 0.12, 1.2, 0x4a3426); D.box(0.32, 4.75, Z, 0.1, 1.1, 0.16, 0xc9a24a, M.GLOSS); D.beam([0.32, 5.05, Z], [0.32, 5.2, Z + 0.5], 0.09, 0xc9a24a, M.GLOSS); D.beam([0.32, 5.05, Z], [0.32, 5.2, Z - 0.5], 0.09, 0xc9a24a, M.GLOSS); // the crucifix under its little roof, 2024
  D.box(0.08, 5.6, Z, 0.24, 0.24, 10.6, trim, CUT, 'k'); D.box(0.08, 0.3, Z, 0.26, 1.6, W * 2, trim, CUT, 'kb'); cross(D, -0.22, Z, RI + 0.7, 1.5, trim, CUT, Q);
  // Doorway, and the wing that comes to the sidewalk beside it.
  const wing: XZ[] = [[1436.3, 1897.9], [1436.4, 1907.7], [1453.5, 1907.3], [1453.4, 1897.7]]; blockOf(p, wing, 8.4, (S, l, i) => { const h = l / 2; if (i === 0) { sheet(S, -h, h, -0.8, 8.4, st, HW); for (const y of [1.9, 5.3]) for (const z of [-0.7, -3.4]) { for (const u of [-0.62, 0, 0.62]) sash(S, 0.02, y, z + u, 0.5, 1.9, trim); } S.box(0.08, 4.6, 0, 0.22, 0.24, l, trim, CUT, 'k'); S.box(0.1, 8.3, 0, 0.32, 0.36, l + 0.1, trim, CUT, 'k'); S.box(0.08, 0.3, 0, 0.26, 1.3, l, trim, CUT, 'kb'); for (const z of [-0.7, -3.4]) sheet(S, z - 0.8, z + 0.8, 0.05, 0.75, 0x23282b, 0, 0.23); sheet(S, -h, h * 0.45, 7.55, 8.1, 0x6f9a4c, M.IVY, 0.12); sheet(S, -h, -h + 2.2, 1.4, 7.55, 0x67924a, M.IVY, 0.12); } else { sheet(S, -h, h, -0.8, 8.4, i === 1 ? grey : st, i === 1 ? B : HW); if (i === 1) for (const y of [1.6, 5]) for (const z of parts(-h + 1, h - 1, 5)) sash(S, 0, y, z, 1, 2, 0xd9d4c6); S.box(0.1, 8.2, 0, 0.3, 0.4, l + 0.1, trim, CUT, 'k'); } });
  portal(p, 0, -3, 2.1, 4.2, trim, { pointed: true, gable: 1.9, d: 0.8 }); D.box(0.86, 1.35, -3, 0.06, 2.7, 1.7, 0x97261f, M.BOARDS, 'kb'); p.box(1.2, 0, -3, 1, 0.3, 3.2, trim, CUT, 'b');
  // Halls behind and to the south, grey painted brick.
  for (const [r, h] of [[[[1453.5, 1897.7], [1453.6, 1914.2], [1460.6, 1914.1], [1460.7, 1918.5], [1475.6, 1918.4], [1475.4, 1897.5]], 9.2], [[[1468.3, 1884.2], [1468.3, 1897.6], [1477.4, 1897.5], [1477.2, 1884.1]], 9.8]] as [XZ[], number][]) blockOf(p, r, h, (S, l, i) => { const e = l / 2, b = h < 9.5; sheet(S, -e, e, -0.8, h, b ? grey : st, b ? B : HW); S.box(0.1, h - 0.2, 0, 0.3, 0.4, l + 0.1, trim, CUT, 'k'); if (l > 3.5) for (const y of [1.5, 5.3]) for (const z of parts(-e + 0.6, e - 0.6, Math.max(1, Math.round(l / 3.2)))) sash(S, 0, y, z, 1.05, 2.1, 0xd9d4c6, (i + Math.round(y)) % 3 === 0); });
  p.frame(-L / 2, 0, Z + W, -Q); for (const [i, x] of parts(-L / 2 + 1, L / 2 - 1.5, 7).entries()) { light(D, 0.02, 2.6, x, 1.5, 4.9, { pointed: true, trim, tone: i }); D.box(0.28, 3, x + 2.05, 0.65, 7.4, 0.7, st, HW, 'kb'); D.quad([0.6, 6.7, x + 2.4], [0.6, 6.7, x + 1.7], [0, 7.8, x + 1.7], [0, 7.8, x + 2.4], trim); } D.box(0.1, EA - 0.2, 0, 0.3, 0.36, L, trim, CUT, 'k'); p.frame();
  p.board(1, 2, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#2d5a4a'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * 0.3); c.quadraticCurveTo(w * 0.1, h * 0.08, w / 2, 0); c.quadraticCurveTo(w * 0.9, h * 0.08, w, h * 0.3); c.lineTo(w, h); c.fill(); c.fillStyle = '#efe8d4'; c.textAlign = 'center'; c.font = `700 ${h * 0.075}px Georgia, serif`; ['CHURCH', 'OF THE', 'ASCENSION'].forEach((t, i) => c.fillText(t, w / 2, h * (0.45 + i * 0.12), w * 0.86)); }, 0.85, 3.1, -6.1, { a: 0, cut: true, px: 80 });
}
/** A part of a church in world corners: walls by `f`, a flat roof, solid. */
const blockOf = (p: Place, r: XZ[], h: number, f: (S: Shape, l: number, i: number) => void) => block(p, r, -0.8, h, 0x8a877e, f);

/** Holy Family Lutheran Church, 542 West Hobbie, after photos from Larrabee Street: a hall of pebbled concrete panels in white frames with narrow windows of coloured glass, a thin roof on white beams
 *  that reaches out all round, a lower entry of glass with the name, and a tall white cross on the sidewalk. */
export function holyfamily(k: Kit) {
  const PEB = 0xb9ab90, WH = 0xebe8df, y = 4.85, hall: XZ[] = [[582, 2015.3], [582.9, 2037.6], [600.4, 2037.2], [599.6, 2014]], entry: XZ[] = [[584, 2037.6], [584.2, 2045.9], [599.9, 2045.7], [600.6, 2037.2]], p = k.at(591, 2030, 0, y), D = p.draw;
  blockOf(p, hall, 6.6, (S, l, i) => { const L = l / 2; sheet(S, -L, L, -0.8, 6.6, PEB, M.ROCK); sheet(S, -L, L, -0.8, 0.25, WH, CUT, 0.03); sheet(S, -L, L, 1.25, 1.5, WH, CUT, 0.03); const n = Math.round(l / 3.6); for (let j = 0; j <= n; j++) S.box(0.05, 4, Math.max(-L + 0.12, Math.min(L - 0.12, -L + (l * j) / n)), 0.16, 5.2, j % n ? 0.1 : 0.26, WH, CUT, 'kb'); parts(-L, L, n).forEach((z, j) => { sheet(S, z - 1.3, z + 1.3, 0.35, 1.15, 0x3a4044, M.GLASS, 0.03); for (const [u, v, c] of [[-0.9, j % 2 ? 2.1 : 4.2, 0x9a2f3a], [0.8, j % 2 ? 4.1 : 2.2, 0x2c4f8c]] as const) { sheet(S, z + u - 0.17, z + u + 0.17, v - 0.06, v + 1.5, 0x2a2d30, 0, 0.03); sheet(S, z + u - 0.11, z + u + 0.11, v, v + 1.44, (i + j) % 3 ? c : 0xc9962f, M.TAIL, 0.045); } sheet(S, z - 0.1, z + 0.1, 3.4, 3.6, 0x2a2d30, 0, 0.03); }); });
  blockOf(p, entry, 3.9, (S, l, i) => { const L = l / 2; sheet(S, -L, L, -0.8, 3.9, PEB, M.ROCK); sheet(S, -L, L, -0.8, 0.35, WH, CUT, 0.03); if (i === 0) { sheet(S, -L, -L + 4.6, 0, 3.7, 0x25292b, M.GLASS, 0.04); for (const z of [-L + 0.05, -L + 1.5, -L + 3, -L + 4.6]) S.box(0.06, 1.8, z, 0.12, 3.8, 0.12, WH, 0, 'kb'); p.board(4, 0.34, (c, w, h) => { c.fillStyle = '#25292b'; c.fillRect(0, 0, w, h); write(c, 'HOLY FAMILY LUTHERAN CHURCH', w / 2, h / 2, w * 0.96, h * 0.72, '#d9b65a', { weight: 700 }); }, 0.1, 3.3, -L + 2.35, { on: true }); } if (i === 1) strip2(S, L); });
  function strip2(S: Shape, L: number) { sheet(S, L - 5, L - 0.3, 0, 3.6, 0x25292b, M.WINDOW, 0.04); for (const z of [L - 0.3, L - 1.9, L - 3.4, L - 5]) S.box(0.06, 1.8, z, 0.12, 3.8, 0.12, WH, 0, 'kb'); }
  // Thin roofs on the ends of beams.
  for (const [x0, x1, z0, z1, h] of [[580.4, 602, 2012.6, 2038.6, 6.6], [582.4, 602, 2038.6, 2047.4, 3.9]]) { D.box((x0 + x1) / 2 - 591, h + 0.62, (z0 + z1) / 2 - 2030, x1 - x0, 0.26, z1 - z0, WH, CUT); D.box((x0 + x1) / 2 - 591, h + 0.24, (z0 + z1) / 2 - 2030, x1 - x0 - 3.2, 0.5, z1 - z0 - 2.6, 0x3a3f42, M.GLASS, 'tb'); const n = Math.round((z1 - z0) / 1.8); for (const z of parts(z0 + 0.4, z1 - 0.4, n)) D.box((x0 + x1) / 2 - 591, h + 0.36, z - 2030, x1 - x0 - 0.5, 0.3, 0.2, WH, CUT); p.block(rect(x0 - 591, x1 - 591, z0 - 2030, z1 - 2030), h, h + 0.75); }
  const cy = p.under(-9, 14.5); D.box(-9, cy + 5.2, 14.5, 0.3, 10.6, 0.3, WH, CUT); D.box(-9, cy + 8.3, 14.5, 0.28, 0.28, 3.3, WH, CUT); D.box(-9, cy + 0.1, 14.5, 0.8, 0.35, 0.8, 0xc9c4b6, CUT, 'b'); p.post(-9, 14.5, 0.25, cy, cy + 10);
}
