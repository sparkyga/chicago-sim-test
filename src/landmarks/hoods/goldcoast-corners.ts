import { M } from '../../game/art';
import { win } from '../exteriors/facade';
import type { Game } from '../../game/game';
import { box, group, SANS, SERIF, write, type Kit } from '../exteriors/kit';
import * as P from './parts';
import { bay, cloth, crown, door, front, pane, type Wall } from './oldtown-fronts';
import { letters, lunette, rib } from './oldtown-corner';

/** Corners of the Gold Coast and the Crilly row on Wells Street, after street photos of 2019, 2022 and 2023 (Mapillary). */
const B = M.BRICK, CUT = M.CONCRETE, COAL = 0x232527, WHITE = 0xe6e3da;

/** 1700 to 1720 N Wells, 1893: red-brown brick with bays of cream metal over one long shop front of black iron, a cream cornice, a round bay on the corner of Eugenie Street. */
const ROW: [number, number, number, number, string, string][] = [[1250.58, 781.39, 1250.43, 773.85, 'CHASE', '#9fc0e8'], [1250.43, 773.85, 1250.32, 767.31, '', ''], [1250.32, 767.31, 1250.22, 761.54, 'ADELAIDE', '#e9e2cf'], [1250.22, 761.54, 1250.1, 755.04, 'FLEET FEET', '#f0ede4'], [1250.1, 755.04, 1250, 749.07, '', ''], [1250, 749.07, 1249.88, 742.73, '', ''], [1249.88, 742.73, 1249.77, 736.75, '', ''], [1249.77, 736.75, 1249.65, 730.15, '', ''], [1249.65, 730.15, 1249.55, 724.52, '', ''], [1249.55, 724.52, 1249.44, 717.55, 'GREEN', '#e6e3da']];
function crilly(k: Kit) {
  k.cast = 80; const BR = 0x7c483b, C = 0xd9d0ba, K = 0x1d1e20, y0 = k.wall(ROW[4][0], ROW[4][1], ROW[4][2], ROW[4][3]).y;
  ROW.forEach(([ax, az, bx, bz, name, ink], i) => {
    const { p, S, L } = front(k, [ax, az, bx, bz], { h: 11.6, from: 3.9, wall: BR, bands: [[7.65, 0.2, C], [10.6, 0.3, C]] }, y0), s = i % 2 ? 1 : -1, z = s * (L - 1.75), w = i ? 2.5 : 3.0;
    bay(p, z, w, 0.95, 4.45, 11.5, 2, C, { light: C, trim: 0xe6decb, wh: 2.1, cap: 0.7 }); for (const y of [4.9, 8.3]) for (const e of i ? [-s * (L - 1.2)] : [1.3, 3.0]) win(S, 0.02, y, e, 0.95, 2.1, { cols: 1, rows: 2, frame: K, trim: C, head: 0.2, lit: (i + y) % 3 < 1 }); crown(S, 11.5, L, C, { h: 0.75, d: 0.5 });
    // The iron front: slim columns, panes from knee to lintel, a door to the flats at the dark end.
    S.box(0.0, 1.9, 0, 0.05, 4.4, L * 2, K, 0, 'kb'); S.box(0.14, 3.75, 0, 0.34, 0.5, L * 2, K, 0, 'k'); S.box(0.24, 4.05, 0, 0.5, 0.14, L * 2, 0x2c2e30, 0, 'k'); const f = -s * (L - 0.75); door(S, 0.1, f, 0x2a2b2d, { w: 0.9, h: 2.3, trim: K }); const a = s > 0 ? L - 0.15 : L - 1.5, b = s > 0 ? -L + 1.5 : -L + 0.15; pane(p, 1.85, (a + b) / 2, a - b, 2.9, K, { kind: i % 3 === 1 ? 'table' : 'goods', seed: 60 + i, step: 1.6 }); for (const e of [L - 0.08, -L + 0.08, f + s * 0.65]) { S.cyl(0.2, e, -0.3, 3.5, 0.1, 0.09, 8, K); S.box(0.2, 3.4, e, 0.28, 0.2, 0.28, K); }
    if (name) letters(p, name, 0.33, 3.75, (a + b) / 2, Math.min(a - b, name.length * 0.36), 0.34, ink, { font: SANS });
  });
  const q = front(k, [1239.4, 781.63, 1250.58, 781.39], { h: 11.6, from: 3.9, wall: BR, bands: [[7.65, 0.2, C], [10.6, 0.3, C]], rows: [4.9, 8.3].map((y) => ({ y, h: 2.1, w: 0.95, z: [4.4, 1.9, -0.6], trim: C })) }, y0); crown(q.S, 11.5, q.L, C, { h: 0.75, d: 0.5 }); q.S.box(0.0, 1.9, 0, 0.05, 4.4, q.L * 2, BR, B, 'kb'); q.S.box(0.03, 1.9, -q.L + 1.9, 0.06, 4.2, 3.8, K, 0, 'kb'); pane(q.p, 1.85, -q.L + 1.9, 3.4, 2.9, K, { x: 0.07, kind: 'bare', seed: 3 });
  P.cornerTurret(k.at(1250.2, 781.0, -Math.PI / 4, y0), { r: 1.35, y0: 4.3, y1: 12.1, floors: 2, top: 'flat', rise: 0.4, wall: C, trim: 0xe6decb, finial: 'none' });
  const n = front(k, [1249.44, 717.55, 1233.82, 717.82], { h: 11.6, from: 3.9, wall: BR, bands: [[7.65, 0.2, C], [10.6, 0.3, C]], rows: [4.9, 8.3].map((y) => ({ y, h: 2.1, w: 0.95, z: [4.2, 1.2, -1.8, -4.8], trim: C })) }, y0); crown(n.S, 11.5, n.L, C, { h: 0.75, d: 0.5 }); n.S.box(0.0, 1.9, 0, 0.05, 4.4, n.L * 2, BR, B, 'kb'); n.S.box(0.03, 1.9, n.L - 1.9, 0.06, 4.2, 3.8, K, 0, 'kb'); pane(n.p, 1.85, n.L - 1.9, 3.4, 2.9, K, { x: 0.07, kind: 'table', seed: 4 }); P.cornerTurret(k.at(1249.1, 717.9, Math.PI / 4, y0), { r: 1.35, y0: 4.3, y1: 12.1, floors: 2, top: 'flat', rise: 0.4, wall: C, trim: 0xe6decb, finial: 'none' });
}

/** 1118 N State at the corner north of Mariano Park: a corner shop painted white, its parapet in curves, a band of black and white tiles over the panes. */
function velvet(k: Kit) {
  const W: [Wall, number][] = [[[1784.85, 1978.52, 1784.59, 1968.8], 0], [[1784.59, 1968.8, 1772.57, 1969.12], 1]], y0 = k.wall(...W[0][0]).y;
  for (const [w, e] of W) { const { p, S, L } = front(k, w, { h: 7.6, wall: WHITE, code: CUT }, y0); S.box(0.04, 7.6, 0, 0.3, 0.2, L * 2, 0xcfcabd, CUT); for (const z of e ? [4.2, -0.2, -4.4] : [3, -0.4, -3.4]) { S.box(0.04, 5.35, z, 0.08, 1.5, 2.6, WHITE, CUT, 'k'); for (const o of [-0.8, 0, 0.8]) win(S, 0.06, 4.7, z + o, 0.72, 1.35, { cols: 1, rows: 2, frame: 0xf0ede4, trim: WHITE, sill: false, lit: o === 0 }); }
    pane(p, 1.5, 0, L * 2 - 1.0, 2.3, WHITE, { kind: 'table', seed: 71 + e, step: 1.5 }); S.box(0.06, 0.2, 0, 0.14, 0.7, L * 2, 0x8c4a3a, B, 'kb'); p.board(L * 2, 0.7, (c, X, Y) => { const n = Math.round((X / Y) * 4); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) box(c, (X * i) / n, (Y * j) / 4, X / n + 1, Y / 4 + 1, (i + j) % 2 ? '#1d1e20' : '#efece4'); }, 0.12, 3.15, 0, { on: true, key: `checks${e}` });
    if (e) { const r = 2.6; S.box(-0.05, 8.1, 0, 0.3, 1.0, 9.0, WHITE, CUT, 'b'); lunette(S, 0.1, 8.55, 0, r, 1.35, WHITE, CUT); rib(S, 0.12, 8.55, 0, r, 1.35, 0.16, 0xcfcabd, CUT, 12); letters(p, 'VELVET TACO', 0.2, 4.05, 0, 7.6, 0.85, '#b9b3a6', { font: SANS, weight: 900, outline: '#3a3733' }); } else letters(p, 'velvet taco', 0.2, 4.05, 0, 3.6, 0.6, '#c8455f', { font: SERIF, italic: true, lit: true }); }
}
/** 1050 N State: a low white pub under a cloth of dark green all round, a green door, signs that glow in the windows. */
function pub(k: Kit) {
  const G = 0x1f4636, W: [Wall, string][] = [[[1785.46, 2035.54, 1785.12, 2021.97], "DUBLIN'S   BAR & GRILL"], [[1774.06, 2035.69, 1785.46, 2035.54], "DUBLIN'S PUB"], [[1785.12, 2021.97, 1773.85, 2022.11], "DUBLIN'S PUB"]], y0 = k.wall(...W[0][0]).y;
  W.forEach(([w, t], i) => { const { p, S, L } = front(k, w, { h: 3.9, wall: WHITE, code: CUT }, y0); S.box(0.04, 0.25, 0, 0.12, 0.7, L * 2, 0x2a2c2d, 0, 'kb'); S.box(0.02, 3.95, 0, 0.3, 0.18, L * 2, 0x2f5a48); cloth(p, -L + 0.05, L - 0.05, 2.75, 1.05, G, { rise: 0.95, skirt: 0.34 }); letters(p, t, 1.14, 2.58, 0, Math.min(L * 1.6, t.length * 0.36), 0.28, '#efeadb', { font: SERIF });
    const n = i ? 3 : 4; for (let j = 0; j < n; j++) { const z = L - (L * 2 * (j + 0.5)) / n; if (!i && j === 1) { S.box(0.06, 1.2, z, 0.12, 2.4, 1.3, 0x2f6a4f, M.BOARDS, 'kb'); continue; } pane(p, 1.6, z, 1.7, 1.3, G, { kind: 'bar', seed: 80 + j + i }); if (j % 2 === 0) p.board(0.7, 0.6, (c, X, Y) => { c.clearRect(0, 0, X, Y); c.lineWidth = Y * 0.08; c.strokeStyle = j ? '#ff5a4a' : '#5ae07a'; c.beginPath(); if (j) c.arc(X / 2, Y / 2, Y * 0.34, 0, 7); else c.rect(X * 0.2, Y * 0.15, X * 0.6, Y * 0.7); c.stroke(); }, 0.16, 1.7, z, { on: true, cut: true, key: `neon${j ? 1 : 0}` }); } });
}
/** 1201 N Dearborn at Division Street, 1920s: tan terra cotta with a rich edge over the shops, a bright screen at the corner. */
function dearborn1201(k: Kit) {
  const T = 0xc2a984, W: [Wall, number][] = [[[1672.07, 1738.18, 1672.46, 1774.55], 0], [[1672.46, 1774.55, 1712.76, 1774.11], 1]], y0 = k.wall(...W[0][0]).y;
  for (const [w, e] of W) { const { p, S, L } = front(k, w, { h: 9.6, from: 4.35, wall: T, code: CUT }, y0), n = 9, u = (L * 2) / n; S.box(0.25, 9.4, 0, 0.7, 0.4, L * 2 + 0.3, 0xd2bd98, CUT); S.box(0.12, 8.8, 0, 0.35, 0.5, L * 2, 0xb0966f, CUT, 'k'); for (let i = 0; i < n * 4; i++) S.box(0.36, 9.0, L - (L * 2 * (i + 0.5)) / (n * 4), 0.3, 0.3, 0.28, 0xd2bd98, CUT); S.box(0.05, 10.0, 0, 0.3, 0.9, L * 2, T, CUT, 'b');
    for (let i = 0; i < n; i++) { const z = L - u * (i + 0.5); S.disc(0.22, 10.05, z, 0.36, 10, 0xd8c6a4); for (const o of [-1.3, 0, 1.3]) win(S, 0.03, 5.7, z + o, 1.05, 2.3, { cols: 1, rows: 2, frame: 0x3a4038, trim: T, sill: false, lit: (i + o) % 3 === 0 }); S.box(0.1, 4.9, z, 0.22, 0.5, u - 0.8, 0x33483c, 0, 'k'); }
    for (let i = 0; i <= n; i++) S.box(0.14, 6.8, Math.max(-L + 0.35, Math.min(L - 0.35, L - u * i)), 0.32, 5, 0.6, T, CUT, 'k'); const z = e ? L - 3 : -L + 3; p.board(4.2, 2.6, (c, X, Y) => { const g = c.createLinearGradient(0, 0, X, Y); g.addColorStop(0, '#2d3f9a'); g.addColorStop(1, '#b23a6a'); c.fillStyle = g; c.fillRect(0, 0, X, Y); write(c, 'TONIGHT', X / 2, Y * 0.32, X * 0.8, Y * 0.26, '#fff', { font: SANS, lit: true }); write(c, 'ON DIVISION ST', X / 2, Y * 0.68, X * 0.8, Y * 0.18, '#ffe58a', { font: SANS, lit: true }); }, 0.32, 6.9, z, { on: true, key: 'ledscreen' }); }
}
/** 40 to 50 W Schiller at Dearborn: three storeys of red brick with a net of pale headers, corners and window frames of limestone, a great round arch over the way in. */
function schiller40(k: Kit) {
  const BR = 0x8f5442, ST = 0xc6bba4, W: [Wall, number][] = [[[1593.34, 1341.88, 1639.67, 1341.01], 1], [[1639.67, 1341.01, 1638.93, 1312.56], 0]], y0 = k.wall(...W[0][0]).y;
  for (const [w, e] of W) { const { p, S, L } = front(k, w, { h: 13.4, wall: BR, trim: ST, bands: [[1.3, 0.25, ST], [8.8, 0.3, ST]] }, y0); S.box(0.03, 0.4, 0, 0.14, 1.8, L * 2, 0xb3a78f, CUT, 'kb'); S.box(0.12, 13.4, 0, 0.45, 0.35, L * 2 + 0.2, ST, CUT); for (const s of [1, -1]) for (let i = 0; i < 17; i++) S.box(0.08, 1.8 + i * 0.7, s * (L - (i % 2 ? 0.45 : 0.6)), 0.18, 0.5, i % 2 ? 0.9 : 1.2, ST, CUT, 'k');
    for (let y = 2.2; y < 13; y += 0.55) for (let z = -L + 1.6 + (Math.round(y / 0.55) % 2) * 0.55; z < L - 1.5; z += 1.1) S.quad([0.015, y, z + 0.14], [0.015, y, z - 0.14], [0.015, y + 0.13, z - 0.14], [0.015, y + 0.13, z + 0.14], 0xb98a70);
    const Z = e ? [19.4, 13.6, 7.8, -3.5, -9.5, -15.5, -20.3] : [10, 4, -4, -10]; for (const z of Z) { for (const [y, h, n] of [[2.3, 2.7, 3], [6.1, 2.0, 2], [9.8, 2.1, 2]]) { const v = n * 0.95 + 0.4; S.box(0.05, y + h / 2, z, 0.12, h + 0.7, v + 0.35, ST, CUT, 'k'); for (let i = 0; i < n; i++) win(S, 0.12, y, z + (i - (n - 1) / 2) * 0.98, 0.78, h, { cols: 2, rows: 3, frame: 0x4a4a44, trim: ST, sill: false, lit: (Math.round(z) + i + Math.round(y)) % 4 === 0 }); } }
    if (e) { const z = 2.2; S.box(0.14, 2.7, z, 0.4, 5.4, 4.6, ST, CUT, 'kb'); lunette(S, 0.35, 5.4, z, 2.3, 2.3, ST, CUT); for (let j = 0; j < 3; j++) rib(S, 0.38 + j * 0.02, 4.4, z, 1.25 + j * 0.3, 1.25 + j * 0.3, 0.24, j % 2 ? 0xb3a78f : 0xd6ccb6, CUT, 12); S.box(0.36, 2.2, z, 0.04, 4.5, 2.4, 0x2a2320, 0, 'kb'); lunette(S, 0.39, 4.4, z, 1.2, 1.2, 0x5a5340, M.WINDOW); S.box(0.4, 1.7, z, 0.06, 3.0, 1.9, 0x4a2f22, M.BOARDS, 'kb'); win(S, 0.05, 9.8, z, 2.4, 2.1, { cols: 4, rows: 2, frame: 0x4a4a44, trim: ST, head: 0.25 }); P.parapet(p, { y: 13.4, z: -15.5, w: 7, h: 2.6, shape: 'gable', wall: BR, trim: ST, x: 0.05 }); }
    S.quad([-0.2, 13.5, L - 0.3], [-0.2, 13.5, -L + 0.3], [-3.4, 16.2, -L + 3], [-3.4, 16.2, L - 3], 0x4f4a48, M.SHINGLE, true); }
}
/** The foot of 1516 N State: two storeys of ribbed pale concrete under the glass, slits, a dark way in and two black gates. */
function state1516(k: Kit) {
  const C = 0xd6ccba, { p, S, L } = front(k, [1739.39, 1126.18, 1737.97, 1097.56], { h: 9.2, wall: 0xc9bda9, code: M.CORRUGATED }); S.box(0.35, 8.4, 0, 0.9, 1.7, L * 2 + 0.3, C, CUT); for (const z of [L - 0.4, 4.2, -4.4, -L + 0.4]) S.box(0.35, 3.7, z, 0.9, 7.9, 0.8, C, CUT, 'b'); for (let i = 0; i < 4; i++) S.box(0.04, 4.0, 12.6 - i * 0.95, 0.08, 1.3, 0.42, 0x2c3236, M.WINDOW, 'k'); for (let i = 0; i < 3; i++) S.box(0.04, 4.0, -5.8 - i * 0.95, 0.08, 1.3, 0.42, 0x2c3236, M.WINDOW, 'k');
  p.frame(); p.box(1.2, 4.6, 0, 2.6, 1.2, 8.8, C, CUT); p.frame(0.06); S.box(0.04, 2.0, 0, 0.06, 4.0, 7.6, 0x1f2224, 0, 'kb'); pane(p, 1.8, 0, 7.0, 3.3, COAL, { x: 0.08, kind: 'bare', seed: 9 }); S.box(0.05, 1.3, -6.7, 0.1, 2.6, 3.6, 0x1c1d1f, M.CORRUGATED, 'kb'); S.box(0.05, 2.6, -11.3, 0.1, 5.2, 4.0, 0x1c1d1f, M.CORRUGATED, 'kb');
}
/** The garage under the town houses of 1000 N State: a closed wall of dark brick three storeys high, one tall slot, an upright sign. */
function garage1000(k: Kit) {
  const BR = 0x6b3f34, W: Wall[] = [[1787.95, 2124.6, 1787.6, 2073.6], [1787.6, 2073.6, 1766.2, 2073.8], [1768.72, 2124.99, 1787.37, 2124.43]], y0 = k.wall(...W[0]).y;
  W.forEach((w, i) => { const { p, S, L } = front(k, w, { h: 11.2, wall: BR, deep: 0.8 }, y0); S.box(0.1, 11.2, 0, 0.5, 0.25, L * 2 + 0.1, 0x8a7a6a, CUT); if (i === 1) { S.box(0.05, 1.4, 5, 0.08, 2.8, 2.2, 0x1f2022, 0, 'kb'); cloth(p, 3, 7, 2.7, 1.4, 0x1c1d1f, { rise: 0.9 }); } if (i) return; S.box(0.05, 6, -14.5, 0.06, 7.5, 0.5, 0x1b1c1e, 0, 'k'); p.frame(); p.box(0.9, 7.0, -23.2, 1.2, 6.4, 0.4, 0x1a1b1d, 0); p.frame(0.06); for (const s of [1, -1]) p.board(1.0, 6.0, (c, X, Y) => { box(c, 0, 0, X, Y, '#1a1b1d'); [..."MORTON'S"].forEach((t, j) => write(c, t, X / 2, Y * (0.07 + j * 0.122), X * 0.7, Y * 0.085, '#f0ece0', { font: SERIF, lit: true })); }, 0.85, 7.0, -23.2 + s * 0.22, { on: true, a: s > 0 ? -Math.PI / 2 : Math.PI / 2, key: 'upright1000' }); });
}

export function corners(g: Game) {
  group(g, 'gc-crillyrow', 1250, 753, 230, crilly); group(g, 'gc-velvet', 1779, 1974, 200, velvet); group(g, 'gc-pub', 1779, 2029, 180, pub); group(g, 'gc-dearborn1201', 1690, 1758, 240, dearborn1201);
  group(g, 'gc-schiller40', 1617, 1328, 240, schiller40); group(g, 'gc-state1516', 1739, 1112, 220, state1516); group(g, 'gc-garage1000', 1767, 2103, 240, garage1000);
}
