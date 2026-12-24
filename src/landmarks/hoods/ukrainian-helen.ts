import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { each, mine, win } from '../exteriors/facade';
import { box, write, type Kit } from '../exteriors/kit';
import { saint, strip } from '../exteriors/masonry';
import { bar, flat, square, walls, type XZ } from '../exteriors/roofs';
import * as P from './parts';

/** Saint Helen, across Augusta Boulevard at Oakley, 1965: a great oval of tan stone, and at the corner a slim stepped tower with a statue before it, between walls of concrete panels. The far side of
 *  the street is past the edge of what can be walked, but it is seen from close by. After a photograph from the opposite corner; heights from that and the laser. */
const TAN = 0xb8a27e, PANEL = 0xb59468, PALE = 0xc7ab80, DARK = 0x3a2c30, CUT = M.CONCRETE, Q = Math.PI / 2, Y = 6.4;
const OVAL: XZ[] = Array.from({ length: 32 }, (_, i) => { const a = -(i / 32) * Math.PI * 2; return [-2899.5 + Math.cos(a) * 23.5, 2319 + Math.sin(a) * 18.5]; });
const WINGS: XZ[] = [[-2884, 2312], [-2874.4, 2311], [-2873, 2307.3], [-2877.6, 2304.2], [-2880, 2302], [-2883.3, 2297.3], [-2888.7, 2300.4], [-2893.6, 2300.6], [-2893, 2306]];
const T = { x: -2877.9, z: 2302.1, a: Math.PI / 4 }; // the tower looks into the crossing

export function helenTop(S: Shape) {
  S.at(T.x, Y, T.z, T.a); S.box(0, 9.5, 0, 3.4, 20, 3.4, PANEL, CUT, 'tb'); S.box(0, 9.1, 0, 2.6, 19.2, 4.1, PANEL, CUT, 'b'); S.box(0, 9.1, 0, 4.1, 19.2, 2.6, PANEL, CUT, 'b'); square(S, 0, 0, 19.4, 21.9, 1.35, 1.2, PALE, CUT, 0, true); square(S, 0, 0, 21.9, 28.4, 0.6, 0.05, 0x8b9094, M.GLOSS); bar(S, [0, 28.2, 0], [0, 30, 0], 0.1, 0xd9d9d4, M.GLOSS); bar(S, [0, 29.4, -0.5], [0, 29.4, 0.5], 0.1, 0xd9d9d4, M.GLOSS);
}
export function helenFar(S: Shape) { helenTop(S); S.at(-2899.5, Y, 2319); const R = OVAL.map(([x, z]): XZ => [x + 2899.5, z - 2319]); walls(S, R.slice().reverse(), -0.5, 12.6, TAN, M.STONE); flat(S, R.slice().reverse(), 12.5, 0x9d998f, CUT); }

export function helen(k: Kit) {
  const p = k.at(-2890, 2315, 0, Y), D = p.draw, R = mine(p, OVAL).reverse(), W = mine(p, WINGS).reverse(); const cw = (r: XZ[]) => { let a = 0; r.forEach((q, i) => { const s = r[(i + 1) % r.length]; a += q[0] * s[1] - s[0] * q[1]; }); return a < 0 ? r : [...r].reverse(); }, O = cw(R), V = cw(W);
  walls(D, O, -0.6, 12.6, TAN, M.STONE); walls(D, [...O].reverse(), 11.8, 12.6, TAN, M.STONE); flat(D, O, 11.8, 0x9d998f, CUT); p.block(O, -0.6, 12.6); walls(D, V, -0.6, 9.4, PANEL, CUT); flat(D, V, 9.38, 0xa49b8c, CUT); p.block(V, -0.6, 9.4);
  each(p, O, (S, l) => { S.box(0, 12.65, 0, 0.5, 0.2, l + 0.1, PALE, CUT); S.box(0.04, 10.9, 0, 0.1, 0.1, l, 0xa08b69, 0, 'k'); });
  each(p, V, (S, l) => { S.box(0, 9.45, 0, 0.4, 0.2, l + 0.1, PALE, CUT); const n = Math.max(1, Math.round(l / 2.2)); for (let i = 1; i < n; i++) strip(S, 0.02, -l / 2 + (l * i) / n - 0.03, -l / 2 + (l * i) / n + 0.03, 0, 9.3, 0x86704f); for (const y of [2.9, 5.2, 7.5]) { strip(S, 0.02, -l / 2, l / 2, y - 0.03, y + 0.03, 0x86704f); for (let i = 1; i < n; i++) { const z = -l / 2 + (l * i) / n; S.quad([0.05, y, z + 0.17], [0.05, y - 0.17, z], [0.05, y, z - 0.17], [0.05, y + 0.17, z], 0x49535c); } } });
  tower(k); pylon(k, -2904.8, 2298.6); pylon(k, -2874.6, 2321); low(k);
}

/** The tower: bundled piers, slits of glass between them, two setbacks, a statue on a tall base. */
function tower(k: Kit) {
  const p = k.at(T.x, T.z, T.a, Y), D = p.draw; helenShaft(D, p); p.block([[-2.1, -2.1], [2.1, -2.1], [2.1, 2.1], [-2.1, 2.1]], -0.6, 20);
  p.box(2.3, 2, 0, 0.9, 5.2, 1.3, 0xd2b98f, CUT, 'b'); for (let i = 0; i < 4; i++) { D.box(2.79, 0.9 + i * 1.02, 0, 0.05, 0.86, 1.06, 0xc3a97e, CUT, 'k'); D.box(2.3, 1.38 + i * 1.02, 0, 0.98, 0.05, 1.38, 0xa68d66); for (const s of [1, -1]) { D.box(2.1, 0.9 + i * 1.02, s * 1.0, 0.24, 0.5, 0.5, 0xc7ab80, CUT, 'k'); D.disc(2.24, 0.9 + i * 1.02, s * 1.0, 0.13, 10, 0x4b5560, M.GLASS); } }
  D.box(2.3, 4.7, 0, 1.1, 0.2, 1.5, 0xeae5da, CUT); saint(D, 2.35, 4.8, 0, 2.9, 0xf2efe8, false);
}
function helenShaft(D: Shape, p: { frame: (x?: number, y?: number, z?: number, a?: number) => unknown }) {
  D.box(0, 9.5, 0, 3.2, 20, 3.2, PANEL, CUT, 'tb');
  for (let i = 0; i < 4; i++) { const a = i * Q; p.frame(Math.cos(a) * 1.6, 0, -Math.sin(a) * 1.6, a);
    for (const s of [1, -1]) { D.box(0.2, 8.9, s * 1.35, 0.5, 18.9, 0.62, PANEL, CUT, 'kb'); D.box(0.12, 9.6, s * 0.92, 0.3, 19.6, 0.26, PALE, CUT, 'kb'); D.quad([0.45, 18.35, s * 1.35 + 0.31], [0.45, 18.35, s * 1.35 - 0.31], [0, 19.1, s * 1.35 - 0.31], [0, 19.1, s * 1.35 + 0.31], PALE, CUT); strip(D, 0.02, s * 0.42 - 0.3, s * 0.42 + 0.3, 5.6, 19, DARK, M.WINDOW); for (let j = 0; j < 12; j++) D.box(0.05, 6.2 + j * 1.15, s * 0.42, 0.1, 0.32, 0.62, PALE, CUT, 'k'); }
    D.box(0.09, 9.8, 0, 0.22, 19.8, 0.2, PALE, CUT, 'kb'); }
  p.frame(); square(D, 0, 0, 19.4, 21.8, 1.5, 1.3, PALE, CUT, 0, true); for (let i = 0; i < 4; i++) { const a = i * Q; p.frame(Math.cos(a) * 1.42, 0, -Math.sin(a) * 1.42, a); for (const z of [-0.5, 0, 0.5]) strip(D, 0.06, z - 0.15, z + 0.15, 19.8, 21.3, DARK, M.WINDOW); for (const s of [1, -1]) D.box(0, 20.7, s * 1.25, 0.36, 2.9, 0.3, PALE, CUT, 'b'); } p.frame();
  square(D, 0, 0, 21.8, 22.4, 1.05, 0.62, PANEL, CUT); square(D, 0, 0, 22.2, 28.4, 0.58, 0.05, 0x8b9094, M.GLOSS); bar(D, [0, 28.2, 0], [0, 30, 0], 0.09, 0xd9d9d4, M.GLOSS); bar(D, [0, 29.4, -0.5], [0, 29.4, 0.5], 0.09, 0xd9d9d4, M.GLOSS);
}
/** Stepped end piece with a grid of windows and a cross of stone on it. */
function pylon(k: Kit, x: number, z: number) { const p = k.at(x, z, x < -2890 ? Q : 0, Y), D = p.draw; p.box(-1.2, 6.2, 0, 3.4, 13.6, 4.4, TAN, CUT, 'b'); for (const s of [1, -1]) D.box(-1.2, 6.6, s * 1.75, 3.7, 14.8, 0.5, PALE, CUT, 'b'); D.box(-1.2, 6.9, 0, 3.6, 15.6, 1.9, PALE, CUT, 'b'); for (let j = 0; j < 5; j++) for (const c of [-1.05, 0, 1.05]) strip(D, 0.62, c - 0.36, c + 0.36, 2.2 + j * 2.1, 3.9 + j * 2.1, 0x43353a, M.WINDOW); D.box(0.55, 14.9, 0, 0.3, 1.7, 0.32, 0x9c8058, CUT); D.box(0.55, 15.1, 0, 0.3, 0.32, 1.1, 0x9c8058, CUT); }
/** Low walls, doors under canopies, the lit sign of the parish. */
function low(k: Kit) {
  const n = k.at(-2915, 2301.6, Q, Y); n.box(-3, 2.2, 0, 7, 5.6, 9.6, TAN, M.STONE, 'b'); n.draw.box(-2.9, 5.05, 0, 7.3, 0.3, 10, PALE, CUT); for (const z of [-2.6, 0, 2.6]) win(n.draw, 0.5, 0.2, z, 1.9, 2.7, { cols: 2, rows: 2, frame: 0x3d3430, trim: PALE, sill: false, lit: true }); n.draw.box(1.4, 3.25, 0, 2.2, 0.26, 8.4, PALE, CUT);
  const s = k.at(-2884.5, 2295.2, Math.PI / 4), D = s.draw; for (const e of [1, -1]) D.box(0, 1.9, e * 1.55, 0.14, 4.2, 0.14, 0x2f6b4a); D.box(0, 3.1, 0, 0.3, 1.8, 3, 0x2f6b4a); for (const e of [0, Math.PI]) s.board(2.8, 1.6, (c, w, h) => { box(c, 0, 0, w, h, '#efeadb'); write(c, "SAINT HELEN'S", w / 2, h * 0.17, w * 0.86, h * 0.2, '#2f6b4a'); write(c, 'CATHOLIC CHURCH', w / 2, h * 0.37, w * 0.7, h * 0.1, '#2f6b4a', { weight: 700 }); ['MASS IN ENGLISH', 'MASS IN POLISH', 'MISA EN ESPANOL'].forEach((t, i) => write(c, t, w / 2, h * (0.54 + i * 0.16), w * 0.72, h * 0.1, '#23262a', { weight: 700 })); }, Math.cos(e) * 0.17, 3.1, 0, { a: e, key: 'helen' }); s.post(0, 0, 0.4, 0, 4);
}

/** The parish school toward Western: two pavilions with gables and stone crosses, a round arch over the stairs. */
export function helenSchool(k: Kit) {
  for (const [a, b, door] of [[-3008.95, -3000.6, true], [-2984.45, -2976.8, false]] as const) { const p = k.wall(b, 2300.55, a, 2300.8), l = b - a; P.parapet(p, { y: 12.4, w: l, h: 2.3, shape: 'gable', wall: 0x7a4438, medallion: false }); for (const s of [1, -1]) p.draw.box(-0.1, 12.9, s * (l / 2 - 0.4), 0.8, 1.9, 0.8, 0x7a4438, M.BRICK, 'b'); p.draw.box(-0.1, 15.3, 0, 0.18, 1.4, 0.18, 0xcfc6b4, CUT); p.draw.box(-0.1, 15.6, 0, 0.18, 0.18, 0.8, 0xcfc6b4, CUT); if (door) P.portal(p, { doors: 1, w: 2.6, h: 4.2, arch: 'round', name: 'SAINT HELEN SCHOOL', steps: 1.4, lamps: true }); }
}
