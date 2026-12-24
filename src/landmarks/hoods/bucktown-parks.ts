import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { box, SANS, write, type Kit } from '../exteriors/kit';
import { clear } from '../exteriors/kit';
import { pave } from '../exteriors/masonry';
import type { XZ } from '../exteriors/roofs';
import { repave } from '../ground';
import * as P from './parts';

/** Parks between Damen, Western and the trail, after the pictures and descriptions of the Park District. */
const CUT = M.CONCRETE, GREEN = '#1f6b45', OFFICE = ['CHICAGO PARK DISTRICT'];

// ------------------------------------------------- Churchill Field Park ----
/** Home plate and the way from there over the pitcher to center field. Sixty feet from base to base, as in Little League. */
const HOME: XZ = [-2249.2, 638.4], AXIS = 1.073, LEG = 18.3;
const out = (d: number, a = 0): XZ => [HOME[0] + Math.cos(AXIS + a) * d, HOME[1] - Math.sin(AXIS + a) * d];
/** Bare ground of the infield, which the map leaves as grass. Call it while the module registers. */
export function churchillGround(g: Game) {
  const R: XZ[] = [out(-2.6), ...Array.from({ length: 15 }, (_, i) => out(25, -0.82 + (1.64 * i) / 14))]; const E = { [C.PITCH]: C.INFIELD, [C.LAWN]: C.INFIELD, [C.GRASS]: C.INFIELD };
  repave(g, R, E); clear(g, ...out(12), 15, { furniture: false }); clear(g, ...out(-3), 3);
}
export function churchill(k: Kit) {
  k.cast = 60; const flatBase = (q: XZ, w: number) => { const p = k.at(q[0], q[1], AXIS + Math.PI / 4); p.draw.box(0, 0.05, 0, w, 0.09, w, 0xf4f1e8, 0, 'b'); };
  flatBase(HOME, 0.43); for (const [d, a] of [[LEG, Math.PI / 4], [LEG, -Math.PI / 4], [LEG * Math.SQRT2, 0]]) flatBase(out(d, a), 0.4);
  { const [x, z] = out(14), p = k.at(x, z, AXIS); p.draw.cyl(0, 0, -0.1, 0.14, 1.7, 1.1, 14, 0xc09468); p.draw.box(0, 0.16, 0, 0.15, 0.05, 0.6, 0xf4f1e8); }
  // Chalk along both base lines.
  for (const s of [1, -1]) { const p = k.at(HOME[0], HOME[1], AXIS + (s * Math.PI) / 4); pave(p, 0.4, 24, -0.05, 0.05, 0xf1ede2, CUT, 1.4, 0.035); }
  P.backstop(k.at(...out(-3.6), AXIS), { w: 7, h: 4.2, wing: 4 });
  const beside = (d: number, s: number): XZ => [HOME[0] + Math.cos(AXIS + (s * Math.PI) / 4) * d + Math.cos(AXIS + s * 2.356) * 5.5, HOME[1] - Math.sin(AXIS + (s * Math.PI) / 4) * d - Math.sin(AXIS + s * 2.356) * 5.5];
  P.bleachers(k.at(...beside(9, 1), AXIS - Math.PI / 4), { w: 5, rows: 4 }); { const q = beside(12, -1); P.bench(k.at(q[0], q[1], AXIS + Math.PI / 4), { w: 4 }); }
  // The green board at the way in from Damen, the same at Winchester.
  sign(k, -2274.6, 611, Math.PI, 'CHURCHILL FIELD PARK'); sign(k, -2196.2, 600, 0, 'CHURCHILL FIELD PARK');
  P.ironFence(k, [[-2196.6, 588], [-2195.6, 628]], { gates: [[-2196, 612]], h: 1.2 });
}
/** Wide green board with white letters, on two black posts. */
function sign(k: Kit, x: number, z: number, a: number, name: string) {
  const p = k.at(x, z, a), D = p.draw, w = 3.1, y = 1.15; for (const s of [1, -1]) D.box(0, 0.75, s * (w / 2 - 0.12), 0.1, 1.6, 0.1, 0x1d2123, 0, 'b'); p.box(0, y, 0, 0.07, 0.72, w, 0x1f6b45);
  for (const f of [0, Math.PI]) p.board(w - 0.04, 0.68, (c, W, H) => { box(c, 0, 0, W, H, GREEN); write(c, name, W / 2, H * 0.38, W * 0.9, H * 0.42, '#ffffff', { font: SANS, weight: 900 }); write(c, 'chicago park district', W / 2, H * 0.76, W * 0.62, H * 0.17, '#ffffff', { font: SANS, weight: 700 }); box(c, W * 0.18, H * 0.9, W * 0.64, H * 0.025, '#ffffff'); }, f ? -0.045 : 0.045, y, 0, { a: f, key: `pk:${name}`, px: 64 });
}

// ------------------------------------------ Senior Citizens Memorial Park ----
/** Two round places under the trees, each half enclosed by curved walls of ribbed concrete with painted tiles on their ends; stone tables for chess with fixed chairs. */
const ROOMS: [number, number, number][] = [[-2967.3, -317.5, 0.6], [-2940.1, -328.6, 3.4]];
export function seniors(k: Kit) {
  k.cast = 70;
  for (const [x, z, open] of ROOMS) {
    const p = k.at(x, z), D = p.draw, R = 6.5, T = 0.34, H = 1.35, RIB = 0xb3aa98;
    for (const [from, to] of [[open + 0.75, open + 2.5], [open + 3.7, open + 5.5]]) {
      const n = 12, V = (a: number, r: number, y: number) => [Math.cos(a) * r, y, -Math.sin(a) * r], at = (i: number) => from + ((to - from) * i) / n;
      for (let i = 0; i < n; i++) {
        const a = at(i), b = at(i + 1); p.block([[Math.cos(a) * R, -Math.sin(a) * R], [Math.cos(b) * R, -Math.sin(b) * R], [Math.cos(b) * (R + T), -Math.sin(b) * (R + T)], [Math.cos(a) * (R + T), -Math.sin(a) * (R + T)]], -0.3, H);
        D.quad(V(b, R, -0.2), V(a, R, -0.2), V(a, R, H), V(b, R, H), RIB, CUT, true); D.quad(V(a, R + T, -0.2), V(b, R + T, -0.2), V(b, R + T, H), V(a, R + T, H), RIB, CUT, true); D.quad(V(a, R, H), V(a, R + T, H), V(b, R + T, H), V(b, R, H), 0xc3bbaa, CUT, true);
        for (const u of [0.17, 0.5, 0.83]) { const c = a + (b - a) * u; for (const r of [R - 0.03, R + T + 0.03]) D.quad(V(c + 0.008, r, -0.1), V(c - 0.008, r, -0.1), V(c - 0.008, r, H - 0.02), V(c + 0.008, r, H - 0.02), 0x857c6d, CUT, true); }
      }
      // The ends carry tiles painted by the neighbors.
      for (const [a, s] of [[from, 1], [to, -1]]) { const X = Math.cos(a) * (R + T / 2), Z = -Math.sin(a) * (R + T / 2); p.frame(X, 0, Z, a - (s * Math.PI) / 2); D.box(0.02, H / 2 - 0.05, 0, 0.1, H + 0.12, 0.62, 0xd8d4c8, CUT, 'b'); p.board(0.56, H - 0.1, tiles, 0.085, H / 2, 0, { on: true, key: 'tiles', px: 64 }); p.frame(); }
    }
    for (const [a, r] of [[open + 1.7, 3.1], [open + 4.6, 3.1], [open + 3.14, 0.4]]) table(k, x + Math.cos(a) * r, z - Math.sin(a) * r, a);
  }
  for (const [x, z, a] of [[-2952.5, -345, 0.8], [-2944, -352, 3.9], [-2936, -345.5, 0.75], [-2962, -336, 2.4], [-2931.5, -364, 2.2]]) P.bench(k.at(x, z, a), { w: 1.8 });
  sign(k, -2927.5, -366.5, -0.75, 'SENIOR CITIZENS MEMORIAL PARK');
  P.ironFence(k, [[-2977.5, -371], [-2925.6, -372.4], [-2923.6, -304.6]], { gates: [[-2960.6, -371.5], [-2926.5, -371.9], [-2924.4, -330]], gap: 3.4, h: 1.1 });
}
const tiles = (c: CanvasRenderingContext2D, W: number, H: number) => { const Q = ['#3f7fb5', '#e8dfc4', '#5c9a5a', '#d9a23c', '#b5503f', '#86b8cf'], n = 3, m = 7; box(c, 0, 0, W, H, '#efeadc'); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const w = W / n, h = H / m, v = (i * 5 + j * 3) % 6; box(c, i * w + 1, j * h + 1, w - 2, h - 2, Q[v]); c.fillStyle = Q[(v + 2) % 6]; c.beginPath(); c.arc(i * w + w / 2, j * h + h / 2, Math.min(w, h) * (0.16 + 0.06 * (j % 3)), 0, 7); c.fill(); } };
/** Concrete table with a chessboard let into it and four chairs on one leg. */
function table(k: Kit, x: number, z: number, a: number) {
  const p = k.at(x, z, a), D = p.draw, GREY = 0x8b8982; D.cyl(0, 0, -0.05, 0.68, 0.2, 0.17, 8, GREY, CUT); D.cyl(0, 0, 0.68, 0.77, 0.56, 0.58, 14, GREY, CUT); p.post(0, 0, 0.55, 0, 0.77);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) D.quad([-0.24 + i * 0.12, 0.78, -0.12 + j * 0.12], [-0.12 + i * 0.12, 0.78, -0.12 + j * 0.12], [-0.12 + i * 0.12, 0.78, -0.24 + j * 0.12], [-0.24 + i * 0.12, 0.78, -0.24 + j * 0.12], 0x3b3d3e);
  for (let i = 0; i < 4; i++) { const b = (i * Math.PI) / 2 + 0.78; p.frame(Math.cos(b) * 1.08, 0, -Math.sin(b) * 1.08, b + Math.PI); D.cyl(0, 0, -0.05, 0.4, 0.13, 0.1, 7, 0x6f6e6a, CUT); D.box(0, 0.44, 0, 0.46, 0.08, 0.46, 0x6f6e6a, CUT); D.quad([-0.2, 0.46, 0.23], [-0.2, 0.46, -0.23], [-0.33, 0.84, -0.2], [-0.33, 0.84, 0.2], 0x6f6e6a, CUT, true); if (i % 2) p.seat(0.42, 0.48); p.bump(-0.25, 0.23, -0.23, 0.23, 0, 0.46); p.frame(); }
}

// ------------------------------------------------------------ Ehrler Park ----
/** A playground on rubber, a net for volleyball on sand beside it, a fence along Cortland Street. */
export function ehrlerGround(g: Game) { repave(g, [[-2773, 397], [-2753.5, 397], [-2753.5, 415], [-2773, 415]], { [C.LAWN]: C.SAND, [C.GRASS]: C.SAND }); g.world.clearing([[-2774, 396], [-2752.5, 396], [-2752.5, 416], [-2774, 416]], { furniture: false, cars: false }); clear(g, -2806, 406, 13, { furniture: false }); }
export function ehrler(k: Kit) {
  k.cast = 70; P.playground(k.at(-2806, 406, 0.03), { size: 3, seed: 3 });
  { const p = k.at(-2763.2, 406, 0.03), D = p.draw; for (const s of [1, -1]) { D.cyl(0, s * 4.9, -0.1, 2.5, 0.06, 0.06, 8, 0x3a4044, M.GLOSS); p.post(0, s * 4.9, 0.1, 0, 2.5); } D.box(0, 1.95, 0, 0.02, 0.9, 9.6, 0xd9d6cc, M.MESH); for (const y of [1.5, 2.42]) D.box(0, y, 0, 0.04, 0.07, 9.7, 0xf1eee4); for (const [x, z, w, d] of [[0, 4.5, 16, 0.07], [0, -4.5, 16, 0.07], [8, 0, 0.07, 9], [-8, 0, 0.07, 9]]) D.box(x, 0.04, z, w, 0.03, d, 0x2f5fa0, 0, 'b'); }
  for (const [x, z, a] of [[-2783, 398, -Math.PI / 2], [-2791, 419, Math.PI / 2], [-2776.5, 406, 0]]) P.bench(k.at(x, z, a), { w: 1.8 });
  sign(k, -2797, 419.7, -Math.PI / 2, 'EHRLER PARK'); P.ironFence(k, [[-2852, 419.5], [-2743, 422.2]], { gates: [[-2836, 420], [-2784, 421.2], [-2750, 422]], h: 1.2 }); P.drinkingFountain(k.at(-2787, 418));
}
/** Boards at the other parks. */
export function boards(k: Kit) { k.cast = 0; P.parkSign(k.at(-2744.5, 620.5, 2.5), { name: 'DONT FRET PARK', lines: OFFICE }); }
export function boards512(k: Kit) { k.cast = 0; P.parkSign(k.at(-1563.5, 588.6, 2.6), { name: 'PARK NO. 512', lines: ['THE 606 · ASHLAND'] }); }
