import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import { box, SANS, SERIF, write, type Kit, type Place, type Type } from '../exteriors/kit';
import { iron } from '../exteriors/townhouses';
import { cloth, crown, door, front, houses, pane, store, type Wall } from './oldtown-fronts';

/** Wells Street and North Avenue around their corner, after street photos of 2022 and 2023 (Mapillary). Widths and heights were measured in the photos. */
const B = M.BRICK, CUT = M.CONCRETE, COAL = 0x232527;

/** Letters that stand on a wall by themselves. */
export function letters(p: Place, t: string, x: number, y: number, z: number, w: number, h: number, color: string, o: Type & { a?: number } = {}) { p.board(w, h, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, t, W / 2, H / 2, W * 0.98, H * 0.94, color, o); }, x, y, z, { cut: true, on: true, a: o.a, key: `cut:${t}:${color}` }); }
/** A round or oval pane, or a hole, flat on a wall. */
export function oval(S: Shape, x: number, y: number, z: number, rz: number, ry: number, color: number, code = 0, n = 18) { const q = (i: number) => { const a = (Math.PI * 2 * i) / n; return [x, y + Math.sin(a) * ry, z - Math.cos(a) * rz]; }; for (let i = 0; i < n; i++) S.tri([x, y, z], q(i + 1), q(i), color, code); }
/** The upper part of an arch filled in, its springing at y; `ry` its rise. */
export function lunette(S: Shape, x: number, y: number, z: number, r: number, ry: number, color: number, code = 0, n = 10) { const q = (i: number) => { const a = (Math.PI * i) / n; return [x, y + Math.sin(a) * ry, z + Math.cos(a) * r]; }; for (let i = 0; i < n; i++) S.tri([x, y, z], q(i), q(i + 1), color, code); }
/** A raised band along an arch. */
export function rib(S: Shape, x: number, y: number, z: number, r: number, ry: number, t: number, color: number, code = 0, n = 10) { const q = (i: number, e: number) => { const a = (Math.PI * i) / n; return [x, y + Math.sin(a) * (ry + e), z + Math.cos(a) * (r + e)]; }; for (let i = 0; i < n; i++) S.quad(q(i, 0), q(i, t), q(i + 1, t), q(i + 1, 0), color, code, true); }
/** An awning that bulges like a barrel, from z0 to z1, its foot at y. */
export function barrel(p: Place, z0: number, z1: number, y: number, h: number, d: number, color: number, skirt = 0.35) {
  const T = p.thin, n = 6, q = (i: number, z: number) => { const a = (Math.PI / 2) * (i / n); return [0.05 + Math.cos(a) * d, y + Math.sin(a) * h, z]; };
  for (let i = 0; i < n; i++) T.quad(q(i, z1), q(i, z0), q(i + 1, z0), q(i + 1, z1), color, M.FABRIC); T.quad([0.05 + d, y - skirt, z1], [0.05 + d, y - skirt, z0], [0.05 + d, y, z0], [0.05 + d, y, z1], color, M.FABRIC);
  for (const z of [z0, z1]) for (let i = 0; i < n; i++) T.quad([0.05, y - skirt, z], [0.05 + d, y - skirt, z], q(i, z), q(i + 1, z), color, M.FABRIC);
}

/** 1639: a supermarket until 2018, closed since: yellow plaster with its old name over terra-cotta coloured brick, the windows covered with white boards. */
function e1639(k: Kit) {
  const BR = 0xa45f48, Y = 0xd2bd86, { p, S, L } = front(k, [1277.68, 856.31, 1278.9, 919.46], { h: 4.15, wall: BR }); S.box(0.06, 6.35, 0, 0.24, 4.4, L * 2, Y, CUT, 'kb'); S.box(0.1, 8.6, 0, 0.5, 0.16, L * 2, 0x4a4238); S.box(0.12, 4.12, 0, 0.3, 0.14, L * 2, 0xb8a470, CUT, 'k');
  for (const [z, w] of [[24.2, 5], [17.6, 4.4], [7.9, 4.4], [-0.8, 4.7], [-8.1, 3.8]]) { S.box(0.03, 2.15, z, 0.08, 3.4, w, 0xe4dfd2, 0, 'kb'); S.box(0.06, 3.9, z, 0.12, 0.12, w + 0.2, 0xb8b09c, CUT, 'k'); }
  S.box(0.03, 2.2, 12.4, 0.1, 3.2, 1.9, 0xe9e3d2, 0, 'k'); S.box(0.05, 1.7, -10.4, 0.1, 3.3, 1.0, 0x6c7072, 0, 'kb'); store(p, { z: [-28.5, -19.5], top: 4.0, frame: 0x2c423a, bg: '#2c423a', name: 'WELLS STREET KITCHEN', door: -24, seed: 7, kind: 'table' }); S.box(0.05, 1.8, -15, 0.1, 3.4, 4.6, 0x6c7072, M.CORRUGATED, 'kb');
  letters(p, 'Treasure Island', 0.24, 6.75, -2.6, 25.5, 2.5, '#b3252c', { font: SERIF, weight: 900 }); for (const z of [13.5, 9.6, 4.9, 1, -3.6]) { S.beam([0.1, 5.0, z], [0.75, 5.3, z], 0.05, COAL); S.box(0.78, 5.22, z, 0.26, 0.2, 0.3, COAL); }
}
/** 1601, the drugstore at the corner: a closed wall of orange-red brick with blind arches, small oval windows, white globe lamps and large red script. */
const RB = 0x96422f;
function drug(k: Kit, w: Wall) {
  const { p, S, L } = front(k, w, { h: 6.2, wall: RB, bands: [[6.0, 0.24, 0x7c3527]] }); S.box(0.05, 0.3, 0, 0.12, 0.8, L * 2, 0x833828, B, 'kb'); return { p, S, L };
}
export const niche = (S: Shape, z: number, w: number, y: number, h: number, c = 0x833726) => { const r = w / 2; S.box(0.0, y + (h - r) / 2, z, 0.02, h - r, w, c, B, 'kb'); lunette(S, 0.012, y + h - r, z, r, r, c, B); rib(S, 0.03, y + h - r, z, r, r, 0.14, 0xa34c37, B); };
const plate = (p: Place, t: string, y: number, z: number, w: number) => p.board(w, 0.52, (c, W, H) => { box(c, 0, 0, W, H, '#e8e6e0'); write(c, t, W / 2, H / 2, W * 0.8, H * 0.72, '#b0353a', { font: SANS, weight: 500 }); }, 0.1, y, z, { on: true, key: `pl:${t}` });
function drugWells(k: Kit) {
  const { p, S } = drug(k, [1278.6, 938.32, 1279.1, 964.22]); for (const z of [11.05, 9.1, 7.4, 5.75, 4.05, 2.35, 0.75, -0.95]) { oval(S, 0.02, 2.75, z, 0.72, 0.42, 0x7a3323, B); oval(S, 0.04, 2.75, z, 0.58, 0.31, 0x23282b, M.WINDOW); }
  for (const z of [9.6, 6.1, 2.6]) rib(S, 0.03, 4.55, z, 1.55, 0.85, 0.16, 0xa34c37, B); for (const z of [9.1, 7.4, 5.75, 4.05, 2.35]) { S.beam([0.05, 4.3, z], [0.45, 4.45, z], 0.05, COAL); for (const [a, b] of [[-0.24, 0], [0.24, 0], [0, 0.26]]) S.ball(0.48, 4.6 + b, z + a, 0.17, 0.17, 0.17, 7, 0xf6f1e2, M.LAMP); }
  for (const z of [-3, -4.95, -6.9]) niche(S, z, 1.33, 0.5, 2.3); plate(p, 'CLINIC', 3.82, -1.7, 2.9); plate(p, 'PHARMACY', 3.82, -7.1, 3.9); letters(p, 'Walgreens', 0.14, 5.0, -4.95, 11.4, 1.7, '#c0282c', { font: SERIF, italic: true, weight: 800 }); entry(p, S, -10.9);
}
/** The way in at the corner, under a wide arch; a white square with a clock over it. */
function entry(p: Place, S: Shape, z: number) { S.box(0.02, 1.2, z, 0.05, 2.6, 3.3, 0x1c1a19, 0, 'kb'); lunette(S, 0.05, 2.5, z, 1.65, 0.95, 0x1c1a19); rib(S, 0.07, 2.5, z, 1.65, 0.95, 0.2, 0x6f3020, B); for (const s of [0.8, -0.8]) S.box(0.06, 1.2, z + s, 0.04, 2.2, 1.35, 0x57503f, M.WINDOW, 'k'); p.board(0.95, 0.95, (c, W, H) => { box(c, 0, 0, W, H, '#f0eee8'); c.strokeStyle = '#33363a'; c.lineWidth = W * 0.05; c.beginPath(); c.arc(W / 2, H / 2, W * 0.34, 0, 7); c.moveTo(W / 2, H * 0.28); c.lineTo(W / 2, H / 2); c.lineTo(W * 0.68, H * 0.56); c.stroke(); }, 0.12, 5.1, z - 0.8, { on: true, key: 'drugclock' }); }
function drugNorth(k: Kit) {
  const { p, S, L } = drug(k, [1279.1, 964.22, 1348.88, 962.92]); entry(p, S, L - 2.0); plate(p, 'PHOTO', 3.7, 28.6, 3.9); plate(p, 'PHARMACY', 3.7, 23, 5); plate(p, 'CLINIC', 3.7, 17.9, 3); letters(p, 'Walgreens', 0.14, 5.0, 25.0, 13.4, 1.75, '#c0282c', { font: SERIF, italic: true, weight: 800 });
  for (let z = 26.5; z > 25; z -= 1.95) niche(S, z, 1.33, 0.5, 2.2); for (let i = 0; i < 28; i++) { const z = 20.6 - i * 1.95; if (i === 13) { S.box(0.04, 1.2, z, 0.08, 2.4, 1.2, 0x5c4638, 0, 'kb'); continue; } niche(S, z, 1.33, 0.5, 2.2); } for (let i = 0; i < 12; i++) rib(S, 0.03, 4.3, 10.2 - i * 3.9, 1.6, 1.0, 0.16, 0xa34c37, B);
}
/** 1551: six storeys of red-brown brick, the two outer blocks higher, dark balconies between them, a foot of limestone, yellow awnings. */
function e1551(k: Kit) {
  const BR = 0x985847, ST = 0xc9c1ae, { p, S, L } = front(k, [1282.88, 1018.6, 1283.2, 1036.43], { h: 19.4, wall: BR, from: 5.6 }), Y = [6.25, 9.4, 12.55, 15.7, 18.85]; S.box(-0.03, 2.6, 0, 0.08, 6.2, L * 2, ST, CUT, 'kb'); for (const y of [1.2, 2.2, 3.2, 4.2]) S.box(0.015, y, 0, 0.03, 0.06, L * 2, 0xaaa18e, 0, 'k');
  for (const [a, b] of [[L, 3.0], [-2.5, -L]]) { S.box(-1.4, 20.9, (a + b) / 2, 3.0, 3.6, a - b, BR, B, 'b'); S.box(-1.4, 22.75, (a + b) / 2, 3.2, 0.22, a - b + 0.1, ST, CUT); S.box(0.16, 21.9, (a + b) / 2, 0.12, 0.16, a - b, ST, CUT, 'k'); }
  Y.forEach((y, i) => { S.box(0.05, y - 0.32, 0, 0.12, 0.2, L * 2, ST, CUT, 'k'); if (i < 4) { S.box(0.03, y + 1.15, 0.25, 0.04, 2.5, 5.3, 0x1f2224, 0, 'k'); S.box(0.1, y + 0.95, 0.25, 0.04, 0.05, 5.3, COAL, 0, 'k'); S.box(0.06, y + 2.5, 0.25, 0.14, 0.2, 5.5, ST, CUT, 'k'); iron(S, 0.1, -2.4, 2.9, y - 0.1, 1.05); }
    for (const [z, w, c] of [[8.4, 0.62, 1], [5.6, 2.9, 4], [-4.95, 2.9, 4], [-7.95, 0.62, 1]]) { win(S, 0.03, y, z, w, 2.05, { cols: c, rows: 2, bar: 0.1, frame: 0x24272a, sill: false, lit: (i + c) % 3 === 0 }); S.box(0.06, y + 2.2, z, 0.12, 0.18, w + 0.3, ST, CUT, 'k'); } });
  S.box(0.08, 5.55, 0, 0.2, 0.3, L * 2, ST, CUT, 'k'); store(p, { z: [-5.4, 6.6], top: 4.3, frame: COAL, bg: '#1d1f20', name: 'PHILZ COFFEE', door: 0.8, seed: 15, kind: 'table' }); cloth(p, 2.4, 6.6, 3.1, 1.0, 0xe0b52e); cloth(p, -5.4, -0.8, 3.1, 1.0, 0xe0b52e); S.box(0.08, 1.3, -6.8, 0.06, 2.6, 1.4, 0x17181a, 0, 'kb');
}
/** 1560: a hall of dark brown brick, a gable in low steps, one wide flat arch, a sign in turquoise. */
function w1560(k: Kit) {
  const BR = 0x6b4b42, { p, S, L } = front(k, [1256.33, 1018.9, 1256.18, 1010.25], { h: 5.6, wall: BR }); for (const s of [1, -1]) { S.box(0.02, 3, s * (L - 0.28), 0.34, 7.0, 0.56, BR, B, 'b'); S.box(0.02, 6.55, s * (L - 0.28), 0.46, 0.14, 0.7, 0x8a7a6c, CUT); }
  const G: [number, number][] = [[L - 0.56, 5.9], [1.6, 6.1], [0, 6.75], [-1.6, 6.1], [-L + 0.56, 5.9]]; for (let i = 0; i < 4; i++) { const [a, b] = [G[i], G[i + 1]]; S.quad([0.06, 5.5, a[0]], [0.06, 5.5, b[0]], [0.06, b[1], b[0]], [0.06, a[1], a[0]], BR, B, true); S.beam([0.04, a[1], a[0]], [0.04, b[1], b[0]], 0.2, 0x8a7a6c, CUT); }
  S.box(0.08, 1.6, 0.6, 0.05, 3.3, 6.0, 0x1c1b1b, 0, 'kb'); lunette(S, 0.105, 3.2, 0.6, 3.0, 0.75, 0x1c1b1b); rib(S, 0.12, 3.2, 0.6, 3.0, 0.75, 0.22, 0x5a3d35, B); pane(p, 1.5, -0.9, 2.6, 2.4, 0x2c2a28, { x: 0.12, kind: 'table', seed: 3 }); S.box(0.13, 1.5, 2.3, 0.05, 2.9, 1.9, 0x26292a, 0, 'kb');
  S.box(0.14, 4.95, -1.7, 0.1, 0.85, 3.5, 0x2f7a78, 0, 'k'); letters(p, 'POTBELLY SANDWICHES', 0.2, 4.95, -1.7, 3.3, 0.5, '#f3ecd6', { font: SERIF });
}
/** 1562, the corner: one low hall painted white, black letters, black awnings over large panes on both streets. */
function fox(k: Kit, w: Wall, A: [number, number][], name: number) {
  const W = 0xe2e0d8, { p, S, L } = front(k, w, { h: 5.3, wall: W }); S.box(0.05, 5.25, 0, 0.22, 0.14, L * 2 + 0.1, 0xcfccc2, CUT); S.box(0.03, 0.15, 0, 0.12, 0.7, L * 2, 0xd3d0c6, B, 'kb');
  for (const [a, b] of A) { pane(p, 1.85, (a + b) / 2, a - b - 0.35, 2.4, COAL, { kind: 'goods', seed: Math.round(a * 3) }); cloth(p, b, a, 3.0, 1.0, 0x222426, { rise: 1.25, skirt: 0.22 }); } letters(p, 'FOXTROT MARKET', 0.1, 4.72, name, 6.6, 0.55, '#1f2123', { font: SANS, weight: 800 }); return { p, S, L };
}
function foxEast(k: Kit) { const { p, S } = fox(k, [1255.58, 1010.13, 1255.23, 996.55], [[2.9, -1.15], [-1.35, -4.85], [-5.0, -6.75]], -3.1); p.board(1.3, 1.4, (c, W, H) => { box(c, 0, 0, W, H, '#2a2c2d'); ['COFFEE', 'LUNCH', 'BREAKFAST', 'WINE'].forEach((t, i) => write(c, t, W / 2, H * (0.2 + i * 0.2), W * 0.7, H * 0.12, '#e9e6da')); }, 0.08, 1.85, 4.6, { on: true, key: 'foxmenu' }); S.box(0.09, 1.1, 1.8, 0.1, 2.3, 1.7, 0x191a1b, 0, 'kb'); }
function foxNorth(k: Kit) { fox(k, [1255.23, 996.55, 1232.07, 997.13], [[11.5, 10.1], [9.9, 6.9], [6.5, 3.6], [3.2, -0.4], [-0.8, -4.5], [-5.0, -7.1]], 7.2); }
/** 1563, the corner: dark red brick, a wide window in a flat arch and a single one to a floor, an attic of small ones; below a bulging red-orange awning over tiles in red and white. */
const DR = 0x84402f, stripes = (S: Shape, a: number, b: number) => { for (let i = 0; i < 4; i++) S.box(0.1, 0.12 + i * 0.2, (a + b) / 2, 0.14, 0.2, a - b, i % 2 ? 0xece6da : 0xb8342b, 0, 'kb'); };
function corner1563(k: Kit) {
  const { p, S, L } = front(k, [1280.44, 995.38, 1280.57, 1001.68], { h: 14.2, from: 3.6, wall: DR, trim: 0x6c3326, rows: [{ y: 4.7, h: 2.3, w: 0.95, z: [-2.0] }, { y: 8.2, h: 2.3, w: 0.95, z: [-2.0] }, { y: 11.7, h: 1.25, w: 0.62, z: [2.0, 1.05, 0.1, -2.0], cap: 'none', rows: 1 }], bands: [[7.4, 0.3, 0x74382a], [11.0, 0.35, 0x74382a]] });
  for (const y of [4.7, 8.2]) { win(S, 0.02, y, 1.0, 2.6, 2.1, { cols: 3, rows: 2, frame: 0x24272a, sill: true, trim: 0x6c3326, lit: y < 6 }); lunette(S, 0.05, y + 2.1, 1.0, 1.3, 0.35, 0x3a4348, M.WINDOW); rib(S, 0.07, y + 2.1, 1.0, 1.3, 0.35, 0.22, 0x6c3326, B); } crown(S, 14.0, L, 0x1d1f20, { h: 0.95, d: 0.6 });
  S.box(0.0, 1.8, 0, 0.06, 4.0, L * 2, DR, B, 'kb'); stripes(S, L, -L); pane(p, 1.85, -0.3, 3.6, 1.9, 0xe6e2d8, { kind: 'table', seed: 9 }); S.box(0.08, 1.2, 2.45, 0.06, 2.4, 1.0, 0x55503f, M.WINDOW, 'kb'); barrel(p, -L, L, 3.0, 1.3, 1.1, 0xc4452c); letters(p, "McDONALD'S", 1.2, 3.35, 0, 4.4, 0.5, '#f0c23a', { font: SANS });
}
function corner1563n(k: Kit) {
  const Z = [15.4, 9.9, 7.4, 4.6, 1.8, -1.0, -3.8, -6.5, -12.6, -15.6], { p, S, L } = front(k, [1315.49, 994.69, 1280.44, 995.38], { h: 14.2, from: 3.6, wall: DR, trim: 0x6c3326, rows: [4.7, 8.2].map((y) => ({ y, h: 2.2, w: 0.95, z: Z })), bands: [[7.4, 0.3, 0x74382a], [11.0, 0.35, 0x74382a]] }); for (const z of Z) win(S, 0.02, 11.7, z, 0.62, 1.2, { cols: 1, rows: 1, frame: 0x24272a, sill: false }); crown(S, 14.0, L, 0x1d1f20, { h: 0.95, d: 0.6 });
  for (const z of [12.7, -9.4]) { p.frame(); p.block([[0, z + 1.3], [0.9, z + 0.8], [0.9, z - 0.8], [0, z - 1.3]], 4.4, 10.9); p.frame(0.06); const G = 0x5d655f; for (const [a, b] of [[[0, z + 1.35], [0.9, z + 0.8]], [[0.9, z + 0.8], [0.9, z - 0.8]], [[0.9, z - 0.8], [0, z - 1.35]]]) { S.quad([a[0], 4.4, a[1]], [b[0], 4.4, b[1]], [b[0], 10.9, b[1]], [a[0], 10.9, a[1]], G); S.quad([0, 3.8, z], [0, 3.8, z], [b[0], 4.4, b[1]], [a[0], 4.4, a[1]], G, 0, true); S.quad([a[0], 10.9, a[1]], [b[0], 10.9, b[1]], [0, 11.4, z], [0, 11.4, z], G, 0, true); }
    for (const y of [5.1, 8.4]) win(S, 0.91, y, z, 1.15, 1.9, { cols: 1, rows: 2, frame: 0x24272a, trim: G, sill: false }); }
  S.box(0.0, 1.8, 0, 0.06, 4.0, L * 2, DR, B, 'kb'); stripes(S, -8.5, -L); pane(p, 1.85, -13, 8.2, 1.9, 0xe6e2d8, { kind: 'table', seed: 10 }); barrel(p, -L, -8.5, 3.0, 1.3, 1.1, 0xc4452c); letters(p, "McDONALD'S", 1.2, 3.35, -13, 4.4, 0.5, '#f0c23a', { font: SANS });
  for (const [z, n] of [[-5, 1], [0, 0], [5, 1], [10, 0], [14.7, 1]] as const) { if (n) pane(p, 1.75, z, 3.2, 2.2, 0x2c2622, { kind: 'bare', seed: 4 }); else { door(S, 0.1, z + 1, 0x3a2a24); win(S, 0.02, 1.0, z - 1, 1.1, 1.8, { cols: 1, rows: 2, trim: 0x6c3326 }); } }
}
/** 1447 at Burton Place: three storeys of faded red brick under a bare parapet, three windows in dark hoods to a floor, a round black awning. */
function burton1447(k: Kit) {
  const { p, S, L } = front(k, [1286.2, 1215.0, 1286.24, 1221.48], { h: 12.9, wall: 0xa3644c, trim: 0x4b453f, rows: [4.9, 8.3].map((y) => ({ y, h: 2.2, w: 1.0, z: [2.0, 0, -2.0], cap: 'arch' as const })), bands: [[12.7, 0.25, 0x8c7a66]] }); store(p, { z: [-L, L], top: 3.9, frame: 0x1d1c1b, door: 0.2, seed: 21, kind: 'bar' }); barrel(p, -L, L, 3.0, 1.1, 1.3, 0x1e1e1f, 0.4); letters(p, 'Burton Place', 1.38, 2.82, 1.4, 2.6, 0.4, '#cfa43c', { font: SERIF, italic: true }); S.box(0.06, 12.0, 0, 0.12, 0.12, L * 2, 0x8c5442, B, 'k');
}
/** 145 W North, the corner of LaSalle Drive: painted white, a higher block over the way in. */
function white145(k: Kit) {
  const W = 0xe4e2da, { p, S, L } = front(k, [1381.36, 993.27, 1365, 993.49], { h: 4.9, wall: W }); S.box(0.06, 4.9, 0, 0.3, 0.16, L * 2 + 0.1, 0xd2cfc5, CUT); const a = 3.7, b = -1.6, m = (a + b) / 2; S.box(0.05, 3, m, 0.5, 6.2, a - b, W, B, 'b'); S.box(-0.4, 5.6, m, 1.4, 1.1, a - b, W, B, 'b');
  S.box(0.32, 1.45, m, 0.04, 3.0, 4.0, 0x2b2927, 0, 'kb'); S.box(0.35, 1.35, m - 0.6, 0.06, 2.7, 1.4, 0xa8663a, M.BOARDS, 'kb'); letters(p, 'SHARPEVISION', 0.36, 3.95, m, 4.2, 0.42, '#2a2c2e', { font: SANS, weight: 600 }); letters(p, 'MODERN LASIK', 0.36, 3.5, m, 2.1, 0.2, '#2a2c2e', { font: SANS, weight: 500 });
  for (const [z, w] of [[5.7, 1.9], [-3.4, 2.6]]) { S.box(0.03, 1.95, z, 0.06, 2.0, w, 0x1e2224, M.WINDOW, 'k'); S.box(0.06, 0.85, z, 0.16, 0.12, w + 0.2, 0xd2cfc5, CUT, 'k'); }
}
function white145w(k: Kit) { const W = 0xe4e2da, { S, L } = front(k, [1381.63, 1012.36, 1381.36, 993.27], { h: 4.9, wall: W }); S.box(0.06, 4.9, 0, 0.3, 0.16, L * 2 + 0.1, 0xd2cfc5, CUT); for (const z of [7, 2.4, -2.4, -7]) { S.box(0.03, 2, z, 0.06, 2.0, 2.4, 0x1e2224, M.WINDOW, 'k'); S.box(0.06, 0.92, z, 0.16, 0.12, 2.6, 0xd2cfc5, CUT, 'k'); } for (const z of [L - 0.3, 4.7, 0, -4.7, -L + 0.3]) S.box(0.08, 2.4, z, 0.2, 5.0, 0.6, W, B, 'b'); }
/** 121 to 129, 1950s: a wall of glass under a long white edge that rises at both ends. */
function strip121(k: Kit) {
  for (const [w, names] of [[[1444.5, 991.53, 1416.25, 991.62], ['IMMEDIATE CARE', '', 'PEKING CHINESE FOOD', '']], [[1413.99, 997.28, 1415.15, 1021.49], ['', '', '']], [[1447.36, 1014.57, 1447.23, 993.39], ['', '', '']]] as [Wall, string[]][]) {
    const { p, S, L } = front(k, w, { h: 3.0, wall: 0x3a3d3f, code: 0 }), W = 0xe5e2d9, n = names.length, u = (L * 2 - 1.2) / n; for (const s of [1, -1]) { S.box(0.1, 1.6, s * (L - 0.4), 0.3, 3.4, 0.8, 0xa69a88, M.HEWN, 'b'); S.quad([0.9, 3.0, s * L], [0.9, 3.0, s * (L - 4)], [0.9, 4.0, s * (L - 4)], [0.9, 4.45, s * L], W, 0, true); }
    S.box(0.45, 3.5, 0, 0.92, 1.0, L * 2, W, 0); S.box(0.45, 2.98, 0, 0.95, 0.06, L * 2, 0x8f8c84, 0); names.forEach((t, i) => { const z = L - 0.6 - u * (i + 0.5); pane(p, 1.5, z, u - 0.2, 2.7, 0x9da2a4, { kind: t ? (i ? 'table' : 'bare') : 'bare', seed: i + 31 }); S.box(0.09, 1.1, z + u / 2 - 0.9, 0.08, 2.2, 1.0, 0x8a3a34, 0, 'kb'); if (t) letters(p, t, 0.95, 3.45, z, Math.min(u - 0.4, t.length * 0.33), 0.42, i ? '#4a4038' : '#b0353a', { font: SANS }); });
  }
}
/** Piper's Alley along North Avenue, west of its corner block: brown-red brick in deep joints over a foot of rusticated limestone, tall panels of pale stone with crimson banners, an arched window over the way in. */
function alley(k: Kit) {
  const BR = 0x7d4a3c, ST = 0xcbc3b1, { p, S, L } = front(k, [1179.36, 967.04, 1224.99, 966.5], { h: 13.6, from: 4.5, wall: BR }); S.box(0.03, 2.2, 0, 0.24, 5.0, L * 2, ST, CUT, 'kb'); for (const y of [0.9, 1.7, 2.5, 3.3, 4.1]) S.box(0.16, y, 0, 0.03, 0.05, L * 2, 0xa9a190, 0, 'k'); S.box(0.12, 4.75, 0, 0.4, 0.3, L * 2, 0xd9d2c2, CUT, 'k');
  for (let y = 5.9; y < 13; y += 1.15) S.box(0.09, y, 0, 0.03, 0.09, L * 2, 0x5f382e, 0, 'k'); S.box(0.1, 13.35, 0, 0.5, 0.7, L * 2 + 0.1, 0xd0c8b7, CUT); S.box(0.18, 12.9, 0, 0.5, 0.16, L * 2, 0xe0d9c9, CUT, 'k');
  for (const z of [19.6, 14.4, 9.2, 4.0, -1.2, -17.6]) { S.box(0.1, 9.1, z, 0.12, 5.6, 2.1, 0xd6cfbf, CUT, 'k'); S.box(0.16, 11.95, z, 0.2, 0.22, 2.7, 0xe0d9c9, CUT, 'k'); S.box(0.16, 6.15, z, 0.2, 0.18, 2.4, 0xe0d9c9, CUT, 'k'); for (const s of [1, -1]) { p.board(0.85, 4.4, (c, W, H) => { box(c, 0, 0, W, H, '#a31f38'); c.save(); c.translate(W / 2, H / 2); c.rotate(Math.PI / 2); write(c, 'PIPERS ALLEY', 0, 0, H * 0.84, W * 0.55, '#f1e6da'); c.restore(); }, 0.75, 9.2, z + s * 0.02, { on: true, a: s > 0 ? -Math.PI / 2 : Math.PI / 2, key: 'piperbanner' }); } for (const y of [7.0, 11.4]) S.beam([0.1, y, z], [1.2, y, z], 0.05, COAL); }
  // The way in: a tall arch of glass over a marquee, signs hung beside it.
  const z = -9.6; S.box(0.12, 8.6, z, 0.06, 3.4, 4.6, 0x35454c, M.GLASS, 'k'); lunette(S, 0.15, 10.3, z, 2.3, 2.1, 0x35454c, M.GLASS); rib(S, 0.18, 10.3, z, 2.3, 2.1, 0.3, 0xe0d9c9, CUT); for (const e of [2.4, -2.4]) S.box(0.16, 8.6, z + e, 0.14, 3.4, 0.28, 0xe0d9c9, CUT, 'k'); for (const e of [-1.5, -0.5, 0.5, 1.5]) S.box(0.19, 9.4, z + e, 0.06, 5, 0.07, COAL, 0, 'k'); for (const y of [7.9, 9.1, 10.3]) S.box(0.19, y, z, 0.06, 0.07, 4.6, COAL, 0, 'k');
  S.box(0.1, 1.9, z, 0.1, 3.9, 5.6, 0x1f1d1c, 0, 'kb'); for (const e of [1.4, -1.4]) S.box(0.17, 1.5, z + e, 0.05, 2.8, 2.4, 0x5a503e, M.WINDOW, 'k'); p.box(1.1, 4.9, z, 2.2, 1.7, 6.2, 0xe9e4d8, 0); S.box(1.1, 5.9, z, 2.35, 0.4, 6.4, 0xb4325a, 0); p.board(5.6, 1.4, (c, W, H) => { box(c, 0, 0, W, H, '#f4efdf'); ['COMEDY TONIGHT', 'IMPROV  AND  SKETCH', 'SHOPS  FOOD  THEATER'].forEach((t, i) => write(c, t, W / 2, H * (0.2 + i * 0.3), W * 0.86, H * 0.2, '#25272a', { font: SANS })); }, 2.22, 4.9, z, { on: true, key: 'pipermarquee' });
  for (const [a, b, n] of [[22.2, 17.4, 1], [16.8, 13.4, 2], [12.8, 7.8, 1], [7.2, 2.4, 1], [1.8, -3.4, 0], [-13.6, -17.4, 0], [-18, -22.2, 0]]) { const m = (a + b) / 2; pane(p, 1.75, m, a - b - 0.4, 2.7, COAL, { x: 0.18, kind: n === 2 ? 'bare' : 'goods', seed: Math.round(a) }); if (n) cloth(p, b, a, 3.0, 0.95, 0x1f2122, { rise: 0.8 }); }
}
/** The higher part behind the theater's fronts on Wells Street: the page of the block ends where the wall on North Avenue does. */
function upstairs(k: Kit) { const p = k.wall(1253.3, 948.2, 1253.08, 910.1), S = p.draw; S.box(-9, 15.9, 0, 17.8, 5, 38, 0x8f6c55, B, 'b'); S.box(-9, 18.45, 0, 17.4, 0.12, 37.6, 0x9a958a, CUT, 'b'); }
/** The garage of Piper's Alley at 230: one wall of red brick with two rows of round openings, arches of every width in its foot. */
function pipers(k: Kit) {
  k.cast = 90; const BR = 0x874438, DK = 0x22262a, { p, S, L } = front(k, [1116.1, 968.17, 1179.36, 967.04], { h: 14.9, wall: BR, deep: 0.5 }); S.box(-0.2, 15.6, -30.3, 0.7, 1.9, 2.8, BR, B, 'b'); S.box(0.02, 14.95, 0, 0.6, 0.12, L * 2, 0x7a3529, CUT, 'b');
  for (let i = -3; i <= 9; i++) { const z = 13.08 - i * 4.47; for (const [y, a, b] of [[12.3, 1.66, 1.66], [8.0, 1.76, 1.12]]) { oval(S, 0.02, y, z, a + 0.12, b + 0.12, 0x6f2f25, B, 24); oval(S, 0.04, y, z, a, b, DK, 0, 24); S.box(0.06, y - b / 2, z, 0.05, b, 0.1, 0xc4c6c4, 0, 'k'); S.box(0.06, y + 0.02, z, 0.05, 0.07, a * 1.9, 0x8d9294, 0, 'k'); if (i % 3 !== 1) S.box(0.055, y + b * 0.66, z + 0.2, 0.03, 0.12, a * 0.9, 0xe8ecec, M.SIGN, 'k'); } S.box(0.05, 10.3, z + 2.2, 0.1, 0.2, 0.2, 0x6a2d23, 0); S.box(0.05, 10.3, z + 1.1, 0.1, 0.2, 0.2, 0x6a2d23, 0); }
  const low = (z: number, w: number, y: number, r: number) => { S.box(0.03, y / 2 - 0.2, z, 0.05, y + 0.4, w, DK, 0, 'kb'); lunette(S, 0.055, y, z, w / 2, r, DK); }, blindArch = (z: number, w: number) => { S.box(0.02, 3.6, z, 0.04, 1.5, w, 0x7e372b, B, 'k'); lunette(S, 0.04, 4.35, z, w / 2, w * 0.36, 0x7e372b, B); };
  for (const [z, w] of [[28.4, 2.9], [24.4, 2.9], [20.2, 2.9], [16.6, 2.9], [13.1, 2.9]]) { blindArch(z, w); low(z, w, 2.85, 0.02); S.box(0.07, 1.3, z, 0.05, 2.5, w - 0.4, 0x4c463b, M.WINDOW, 'k'); } low(6.0, 7.0, 2.7, 0.95); pane(p, 1.5, 6, 6.2, 2.3, DK, { x: 0.07, kind: 'table', seed: 2 }); low(-0.3, 3.1, 2.4, 0.5); low(-4.7, 3.4, 2.55, 0.35); pane(p, 1.55, -4.7, 3.0, 2.0, DK, { x: 0.07, kind: 'bare', seed: 3 }); low(-9.2, 3.2, 2.4, 0.5);
  store(p, { z: [-19.2, -11.4], top: 3.6, frame: 0x1f2224, panel: BR, door: -15, seed: 5, kind: 'bare' }); cloth(p, -19.2, -11.4, 2.7, 1.1, 0x1c1d20, { rise: 1.1 }); S.box(0.03, 1.7, -24.3, 0.06, 4.2, 8.4, 0x17191b, 0, 'kb'); S.box(0.2, 3.95, -24.3, 0.3, 0.3, 8.6, 0xcaa12e, 0); S.box(0.05, 1.2, -30.3, 0.06, 2.4, 1.3, 0x2c2320, 0, 'kb'); for (const z of [22.3, 14.9, 10.6, 1.6, -2.4, -7]) S.box(0.14, 2.3, z, 0.2, 0.75, 0.24, 0xe6e4da, M.LAMP); p.board(0.6, 3.0, (c, W, H) => { box(c, 0, 0, W, H, '#1d1f22'); 'PARK'.split('').forEach((t, i) => write(c, t, W / 2, H * (0.15 + i * 0.235), W * 0.8, H * 0.19, i ? '#f0ece0' : '#d8433a')); }, 0.1, 2, -19.8, { on: true, key: 'pipark' });
}
/** 1548 at Wieland Street, once a factory: white piers of concrete that rise over the roof, wide panes between strips of red brick. */
function loft(k: Kit, w: Wall, n: number) {
  const W = 0xd9d5ca, { p, S, L } = front(k, w, { h: 21.4, wall: W, code: CUT }), u = (L * 2 - 0.9) / n; for (let i = 0; i <= n; i++) S.box(0.14, 10.9, L - 0.45 - u * i, 0.3, 22.2, 0.9, 0xe2dfd5, CUT, 'b'); S.box(0.1, 4.75, 0, 0.26, 0.35, L * 2, 0xe2dfd5, CUT, 'k'); S.box(0.05, 21.4, 0, 0.3, 0.3, L * 2, 0xcfccc0, CUT);
  for (let i = 0; i < n; i++) { const z = L - 0.45 - u * (i + 0.5), c = u - 0.95; for (let f = 0; f < 5; f++) { const y = 5.75 + f * 3.15; S.box(0.03, y - 0.45, z, 0.06, 0.85, c, 0x8a4a3a, B, 'k'); win(S, 0.03, y, z, c, 2.2, { cols: 3, rows: 2, bar: 0.11, frame: 0x2c3438, sill: false, lit: (i * 2 + f) % 5 === 0 }); } if ((i + n) % 3) win(S, 0.03, 0.9, z, c, 2.9, { cols: 3, rows: 2, frame: 0x2c3438, sill: false, lit: i % 2 === 0 }); else S.box(0.03, 3.1, z, 0.05, 1.0, c, 0x33383a, 0, 'k'); }
  if (n === 6) { S.box(0.05, 1.3, L - 2.7, 0.08, 2.7, 2.6, 0x23262a, 0, 'kb'); cloth(p, L - 4.6, L - 0.8, 2.8, 1.2, 0x2c4f8a, { rise: 0.6 }); }
}
/** 1640: the wing before the tower: fins of dark brown brick two storeys high, bands of cream concrete, a tall window over the way in. */
function w1640(k: Kit) {
  const BR = 0x483230, C = 0xd8cfb8, { p, S, L } = front(k, [1252.91, 861.78, 1252.34, 827.94], { h: 9.4, wall: 0x2a2f33, code: M.GLASS }); S.box(0.2, 9.4, 0, 0.6, 0.85, L * 2, C, CUT, 'b'); const F = [16.1, 13.3, 10.5, 7.7, 4.9, 2.1, -6.9, -9.7, -12.5, -15.4];
  for (const z of F) S.box(0.45, 4.6, z, 0.95, 9.6, 1.75, BR, B, 'b'); F.forEach((a, i) => { const b = F[i + 1]; if (b === undefined || a === 2.1) return; const z = (a + b) / 2; S.box(0.12, 4.4, z, 0.26, 0.85, 1.05, C, CUT, 'k'); pane(p, 2.0, z, 1.0, 3.4, COAL, { kind: 'bare', seed: i }); });
  const z = -2.4; for (let i = 0; i <= 6; i++) S.box(0.1, 6.7, z + 3.3 - i * 1.1, 0.12, 4.6, 0.08, COAL, 0, 'k'); S.box(0.1, 6.4, z, 0.12, 0.1, 6.6, COAL, 0, 'k'); pane(p, 1.7, z, 6.6, 3.0, COAL, { kind: 'bare', seed: 8 }); p.box(1.1, 3.7, z, 2.0, 0.9, 7.2, 0x1f2122, 0); letters(p, '1640', 2.12, 3.7, z, 1.1, 0.4, '#e8e4d8', { font: SANS }); cloth(p, -14.7, -10.2, 3.0, 1.0, 0x2456a6); letters(p, 'ATHLETICO', 1.1, 2.86, -12.4, 2.6, 0.3, '#f0eee6', { font: SANS });
}

/** The groups, before `settled`. The garage and the tall fronts have groups of their own, because one sees them from farther away. */
export function corner() {
  houses(1278, 888, e1639); houses(1279, 951, drugWells); houses(1300, 964, drugNorth); houses(1283, 1027, e1551); houses(1256, 1014, w1560); houses(1255, 1003, foxEast); houses(1244, 997, foxNorth); houses(1281, 998, corner1563); houses(1298, 995, corner1563n);
  houses(1286, 1218, burton1447); houses(1372, 994, white145); houses(1381, 1003, white145w); houses(1430, 1003, strip121); houses(1202, 967, alley); houses(1245, 930, upstairs); houses(1253, 845, w1640);
}
export const garage = pipers, loftNorth = (k: Kit) => loft(k, [1177.9, 997.55, 1150.08, 998.9], 6), loftEast = (k: Kit) => loft(k, [1178.47, 1032.55, 1177.9, 997.55], 7);
