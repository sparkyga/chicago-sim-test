import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { win } from '../exteriors/facade';
import { group, SANS, SERIF, type Kit } from '../exteriors/kit';
import { iron } from '../exteriors/townhouses';
import { cloth, door, front, pane, type Wall } from './oldtown-fronts';
import { letters, lunette, rib } from './oldtown-corner';

/** Armitage, Lincoln and Division Street and two large buildings that were guessed before, after street photos of 2018 to 2023 (Mapillary). */
const B = M.BRICK, CUT = M.CONCRETE, COAL = 0x232527;

/** 525 W Armitage: two storeys of dark brick under a high slate mansard, a bay of white stone at the corner, a porch of dark wood behind a low white wall. */
function a525(k: Kit) {
  const BR = 0x5f3c32, ST = 0xd9d4c6, SL = 0x3d3f43, H = 7.3, W: [Wall, number][] = [[[643.79, 204.0, 635.71, 204.33], 1], [[635.71, 204.33, 636.26, 232.23], 0]], y0 = k.wall(...W[0][0]).y;
  for (const [w, n] of W) { const { p, S, L } = front(k, w, { h: H, wall: BR, trim: ST, rows: n ? [{ y: 4.6, h: 1.5, w: 0.7, z: [2.6, 1.3], cap: 'slab' }] : [1.5, 4.5].map((y) => ({ y, h: 2.0, w: 1.0, z: [4, 0, -4, -8, -11.6] })) }, y0); S.box(0.2, H, 0, 0.8, 0.35, L * 2 + 0.6, 0x2c2e31); S.quad([0.2, H + 0.1, L], [0.2, H + 0.1, -L], [-0.9, 11.3, -L], [-0.9, 11.3, L], SL, M.SHINGLE); iron(S, -0.9, -L + 0.4, L - 0.4, 11.3, 0.5);
    const z = n ? -L + 1.7 : L - 1.9; p.frame(); p.box(0.5, 3.6, z, 1.4, 7.6, 3.2, ST, CUT, 'b'); p.frame(0.06); for (const y of [1.6, 4.7]) { for (const e of [0.75, -0.75]) win(S, 1.15, y, z + e, 0.95, 2.0, { cols: 1, rows: 1, frame: COAL, trim: ST }); S.box(1.2, y - 0.45, z, 0.1, 0.2, 3.2, 0xc4beae, CUT, 'k'); } S.box(0.5, H + 0.05, z, 2.0, 0.4, 3.8, 0x2c2e31);
    if (n) { door(S, 1.2, 1.5, 0x3a2a22, { trim: BR }); p.floor(0.05, 0.4, 2.2, L, 1.1, 0xc4beae, CUT, 1.2); for (const e of [0.5, 2.7]) S.box(2.0, 2.3, e, 0.2, 2.4, 0.2, 0x4a3328, 0, 'tb'); S.box(1.1, 3.6, 1.6, 2.3, 0.3, 2.9, 0x4a3328); S.box(2.3, 0.7, L / 2 + 0.2, 0.25, 1.6, L - 0.2, ST, CUT, 'b'); p.block([[0, 0.4], [2.4, 0.4], [2.4, L], [0, L]], -0.3, 1.1); } else p.box(-1.0, 12.0, -6, 0.9, 4.2, 1.8, BR, B, 'b'); }
}
/** 623 W Armitage: a narrow house all in black, its roof slopes far out over the front, one red door. */
function a623(k: Kit) { const K = 0x2b2c2f, { S, L } = front(k, [446.11, 207.09, 439.7, 207.35], { h: 8.6, wall: K, code: M.BOARDS }); S.quad([2.1, 9.7, L + 0.3], [2.1, 9.7, -L - 0.3], [-6, 8.7, -L - 0.3], [-6, 8.7, L + 0.3], 0x3a3c3f, M.CORRUGATED); S.quad([-6, 8.4, L + 0.3], [-6, 8.4, -L - 0.3], [2.1, 9.4, -L - 0.3], [2.1, 9.4, L + 0.3], 0x4a3a2e, M.BOARDS); S.box(2.08, 9.55, 0, 0.1, 0.34, L * 2 + 0.6, K); for (const s of [1, -1]) { S.box(1.9, 4.6, s * (L + 0.1), 0.16, 10, 0.16, K, 0, 'tb'); S.quad([0, 9.0, s * (L + 0.02)], [2.1, 9.4, s * (L + 0.02)], [2.1, 9.7, s * (L + 0.02)], [0, 9.6, s * (L + 0.02)], K, 0, true); }
  win(S, 0.05, 4.6, -0.7, 1.1, 2.3, { cols: 1, rows: 2, frame: 0x53565a, trim: K, lit: true }); S.box(0.03, 5.4, 1.5, 0.06, 2.6, 1.4, 0x3a454a, M.WINDOW, 'k'); iron(S, 1.2, -L + 0.2, L - 0.2, 4.3, 1.0); S.box(0.6, 4.25, 0, 1.3, 0.12, L * 2, K); S.box(0.06, 1.35, -1.7, 0.08, 2.7, 1.2, 0xa8322a, 0, 'kb'); S.box(0.1, 1.3, -1.7, 0.06, 2.4, 0.9, 0x1f2022, 0, 'kb'); S.box(0.04, 1.5, 1.2, 0.06, 1.8, 2.2, 0x39454a, M.WINDOW, 'k');  }
/** 1921 to 1933 N Lincoln: a nearly blind front of red brick over a cellar kitchen, its name in red light on a round board; beside it five storeys over an open garage, black balconies in two stacks. */
function ranalli(k: Kit) {
  const BR = 0x99503c, { p, S, L } = front(k, [1069.05, 306.24, 1078.18, 314.24], { h: 9.4, wall: BR, bands: [[9.2, 0.22, 0x7f3f2f], [6.1, 0.12, 0x7f3f2f]] }); for (const [z, y, w, h] of [[L - 0.9, 4.2, 0.9, 1.7], [L - 0.9, 7.2, 0.9, 1.3], [0.4, 4.1, 2.4, 1.3], [-3.0, 4.1, 0.9, 1.3]]) win(S, 0.03, y, z, w, h, { cols: w > 1 ? 3 : 1, rows: 1, frame: COAL, trim: 0xb8a48c }); pane(p, 1.5, 0.2, 4.4, 1.5, COAL, { kind: 'bar', seed: 7 }); cloth(p, -2.2, 2.6, 2.4, 1.0, 0x1f2022); cloth(p, -4.6, -3.0, 2.4, 1.0, 0x1f2022); S.box(0.05, 1.1, -3.8, 0.06, 2.2, 1.0, 0x2a2320, 0, 'kb');
  p.frame(); S.cylZ(1.2, 4.0, L - 2.4, 0.95, 0.3, 20, 0x5a1c1c); S.beam([0, 5.2, L - 2.4], [1.4, 5.0, L - 2.4], 0.07, COAL); p.frame(0.06); for (const s of [1, -1]) letters(p, "RANALLI'S", 1.14, 4.0, L - 2.4 + s * 0.17, 1.75, 0.4, '#ff6a5a', { font: SERIF, lit: true, a: s > 0 ? -Math.PI / 2 : Math.PI / 2 });
}
function lincoln1933(k: Kit) {
  const BR = 0x99503c, { S, L } = front(k, [1078.24, 314.48, 1085.97, 323.2], { h: 16.6, wall: BR, bands: [[16.3, 0.25, 0x7f3f2f]] }); S.box(0.03, 1.8, 0, 0.06, 4.0, L * 2 - 1.2, 0x1d1c1b, 0, 'kb'); S.box(0.25, 4.2, 0, 0.6, 1.0, L * 2, BR, B); for (const s of [1, -1]) S.box(0.25, 2, s * (L - 0.35), 0.6, 4.6, 0.7, BR, B, 'b'); S.box(0.3, 0.5, 1.8, 0.4, 1.4, L, BR, B, 'b');
  for (let f = 0; f < 4; f++) { const y = 5.0 + f * 2.85; for (const z of [L - 2.1, -L + 2.1]) { S.box(0.03, y + 1.1, z, 0.06, 2.2, 2.4, 0x3c474c, M.WINDOW, 'k'); S.box(0.75, y - 0.1, z, 1.4, 0.14, 3.2, 0x2a2b2d); iron(S, 1.42, z - 1.6, z + 1.6, y, 1.0, 0x1d1e20); for (const s of [1, -1]) S.beam([0.1, y + 1.0, z + s * 1.6], [1.42, y + 1.0, z + s * 1.6], 0.05, 0x1d1e20); } win(S, 0.03, y + 0.6, 0, 0.7, 1.0, { cols: 1, rows: 1, frame: COAL, trim: BR }); } S.box(-0.4, 17.6, 0, 1.2, 2.2, 2.6, BR, B, 'b');
}
/** 225 W Division, an animal hospital of 1969: dark brown brick between piers, a row of barrel vaults along the edge of its roof, slits for windows. */
function vaults(k: Kit) {
  const BR = 0x5d463a, W: [Wall, number][] = [[[1206.09, 1805.52, 1176.23, 1805.59], 6], [[1176.23, 1805.59, 1176.27, 1827.46], 0], [[1206.14, 1827.4, 1206.09, 1805.52], 0]], y0 = k.wall(...W[0][0]).y;
  for (const [w, n] of W) { const { p, S, L } = front(k, w, { h: 6.2, wall: n ? BR : 0xa08a5e }, y0); if (!n) continue; const u = (L * 2) / n; for (let i = 0; i <= n; i++) S.box(0.2, 3.0, Math.max(-L + 0.3, Math.min(L - 0.3, L - u * i)), 0.5, 6.8, 0.6, BR, B, 'b'); for (let i = 0; i < n; i++) { const z = L - u * (i + 0.5), r = u / 2 - 0.1; lunette(S, 0.1, 6.1, z, r, 1.7, BR, B); rib(S, 0.45, 6.1, z, r - 0.1, 1.6, 0.26, 0xcfc8b8, CUT, 12); for (let j = 0; j < 8; j++) { const q = (t: number, x: number) => [x, 6.2 + Math.sin(t) * 1.75, z + Math.cos(t) * r]; S.quad(q((Math.PI * j) / 8, 0.5), q((Math.PI * (j + 1)) / 8, 0.5), q((Math.PI * (j + 1)) / 8, -20), q((Math.PI * j) / 8, -20), 0x9c968a, CUT, true); } if (i !== 2) for (const e of [1.1, -1.1]) S.box(0.04, 3.2, z + e, 0.06, 4.6, 0.36, 0x23282b, M.WINDOW, 'k'); else { S.box(0.05, 1.5, z, 0.08, 3.2, 3.4, 0x2a2d2f, 0, 'kb'); for (const e of [0.75, -0.75]) S.box(0.1, 1.3, z + e, 0.05, 2.5, 1.3, 0x57503f, M.WINDOW, 'k'); S.box(0.2, 3.9, z, 0.2, 0.9, 4, 0x2f4d78, 0); letters(p, 'PET HOSPITAL', 0.32, 3.9, z, 3.5, 0.5, '#efede6', { font: SANS }); } } }
}
/** The foot of The Venetian at 230 W Division: orange brick with openings behind white lattice, over the shops. */
function venetian(k: Kit) {
  const { S, L } = front(k, [1153.68, 1784.56, 1213.02, 1783.94], { h: 11.4, from: 4.4, wall: 0xb5693f, bands: [[11.1, 0.35, 0xe0d8c4], [4.4, 0.3, 0xe0d8c4]] }), n = 9, u = (L * 2) / n, W = 0xe9e6dc;
  for (let i = 0; i < n; i++) { const z = L - u * (i + 0.5); S.box(0.03, 7.9, z, 0.06, 4.6, 4.6, 0x3a3834, 0, 'k'); for (const e of [2.3, -2.3]) S.box(0.12, 7.9, z + e, 0.16, 4.8, 0.2, W, 0, 'k'); for (const y of [5.6, 10.2]) S.box(0.12, y, z, 0.16, 0.2, 4.8, W, 0, 'k'); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const y = 6.36 + b * 1.54, v = z + (a - 1) * 1.54; S.beam([0.12, y - 0.76, v - 0.76], [0.12, y + 0.76, v + 0.76], 0.1, W); S.beam([0.12, y + 0.76, v - 0.76], [0.12, y - 0.76, v + 0.76], 0.1, W); rib(S, 0.13, y, v, 0.38, 0.38, 0.1, W, 0, 6); } }
}
/** 1552 N North Park, 2017: seven storeys of red-brown brick at the corner of North Avenue, a round stack of balconies under a ring of white beams. */
function park1552(k: Kit) {
  const BR = 0x8a4a3c, W = 0xe6e2d6, { p } = front(k, [1095.48, 1026.24, 1094.56, 1000.98], { h: 0.4, wall: BR }), q = k.at(1093.6, 1002.2, Math.PI / 4, p.y), D = q.draw, r = 3.7, n = 20; q.block(Array.from({ length: 10 }, (_, i): [number, number] => [Math.cos(i * 0.628) * r, Math.sin(i * 0.628) * r]), 3.3, 22); D.cyl(0, 0, -0.4, 21.8, 2.5, 2.5, n, 0x4a5257, M.WINDOW);
  for (let f = 0; f < 7; f++) { const y = 3.5 + f * 2.75; D.cyl(0, 0, y - 0.25, y, r, r, n, W, CUT); if (f) for (let i = -8; i <= 8; i++) { const a = i * 0.21, x = Math.cos(a) * (r - 0.1), z = Math.sin(a) * (r - 0.1); D.box(x, y + 0.5, z, 0.05, 1.0, 0.05, W, 0, 'tb'); if (i < 8) { const b = a + 0.21; D.beam([x, y + 1.0, z], [Math.cos(b) * (r - 0.1), y + 1.0, Math.sin(b) * (r - 0.1)], 0.07, W); } } }
  for (const a of [-1.65, -0.55, 0.55, 1.65]) D.cyl(Math.cos(a) * (r - 0.35), Math.sin(a) * (r - 0.35), -0.3, 24.4, 0.42, 0.42, 8, BR, B); for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, b = ((i + 1) / n) * 6.283; D.beam([Math.cos(a) * r, 24.4, Math.sin(a) * r], [Math.cos(b) * r, 24.4, Math.sin(b) * r], 0.4, W); }
}
export function armitage(g: Game) {
  const L: [string, number, number, number, (k: Kit) => void][] = [['ot-a525', 640, 212, 190, a525], ['ot-a623', 443, 207, 170, a623], ['ot-ranalli', 1074, 310, 190, ranalli], ['ot-lincoln1933', 1082, 319, 200, lincoln1933], ['ot-vaults', 1191, 1810, 200, vaults], ['ot-venetian', 1183, 1784, 240, venetian], ['ot-park1552', 1094, 1001, 300, park1552]];
  for (const [id, x, z, r, f] of L) group(g, id, x, z, r, f);
}
