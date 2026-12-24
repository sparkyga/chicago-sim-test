import { M } from '../../game/art';
import { win } from '../exteriors/facade';
import { box, write, type Kit } from '../exteriors/kit';
import { inset, walls, type XZ } from '../exteriors/roofs';
import { shop } from '../exteriors/townhouses';

const B = M.BRICK;
/** Carl Street Studios, 155 West Burton Place, after photos: the round corner of old brick, on every floor a wide curved window of many small panes. */
export function burton(k: Kit) {
  k.cast = 90;
  const p = k.wall(1356.9, 1213.4, 1349.5, 1213.6), S = p.draw, r = 2.75, cx = 0.1, cz = -0.75, H = 11.9, N = 14, BR = 0xa3806a, P = (a: number, y: number, e = 0) => [cx + Math.cos(a) * (r + e), y, cz + Math.sin(a) * (r + e)];
  const A = (i: number) => Math.PI / 2 - (Math.PI * i) / N, open = [[0.7, 3.2], [4.2, 7.2], [8.3, 11]];
  p.block(Array.from({ length: 8 }, (_, i): [number, number] => { const a = -Math.PI / 2 + (Math.PI * i) / 7; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; }), -0.4, H);
  for (let i = 0; i < N; i++) { const a = A(i), b = A(i + 1), glass = i > 1 && i < N - 2; let y = -0.4;
    const wall = (y0: number, y1: number) => S.quad(P(a, y0), P(b, y0), P(b, y1), P(a, y1), BR, B);
    if (!glass) wall(y, H); else { for (const [lo, hi] of open) { wall(y, lo); S.quad(P(a, lo, -0.12), P(b, lo, -0.12), P(b, hi, -0.12), P(a, hi, -0.12), 0x46545a, M.WINDOW); S.beam(P(a, lo, -0.08), P(a, hi, -0.08), 0.05, 0x24262a); for (let j = 0; j <= 5; j++) { const v = lo + ((hi - lo) * j) / 5; S.beam(P(a, v, -0.08), P(b, v, -0.08), j % 5 ? 0.045 : 0.12, 0x24262a); } y = hi; } wall(y, H); }
    S.quad(P(a, H), P(b, H), [cx, H, cz], [cx, H, cz], 0x6b6259); S.beam(P(a, H - 0.05, 0.02), P(b, H - 0.05, 0.02), 0.22, 0x8a6a56, B); if (glass) for (const [lo] of open) S.quad(P(a, lo - 0.02, 0.05), P(b, lo - 0.02, 0.05), P(b, lo, -0.12), P(a, lo, -0.12), 0x8a6a56, B); }
  // The low door on the left with its mosaic number.
  S.box(0.06, 1.15, 2.75, 0.14, 2.3, 1.05, 0x6b3a2a, M.BOARDS, 'k'); S.box(0.1, 2.4, 2.75, 0.2, 0.2, 1.5, 0xd9cfb8, M.CONCRETE, 'k');
  p.board(0.42, 0.5, (c, w, h) => { box(c, 0, 0, w, h, '#24406e'); const s = w / 7, C = ['#2f5f9a', '#c0533a', '#3f8f94', '#e4dcc6']; for (let i = 0; i < 7; i++) for (let j = 0; j < 8; j++) box(c, i * s + 1, j * s + 1, s - 2, s - 2, i > 0 && i < 6 && j > 0 && j < 7 ? '#eae6da' : C[(i * 3 + j) % 3]); write(c, '155', w / 2, h / 2, w * 0.6, h * 0.3, '#c0402c'); }, 0.08, 1.7, 3.55, { key: 'mosaic' });
}
/** The House of Glunz: a front of dark wood, gold letters on the board over it. */
export function glunz(k: Kit) {
  k.cast = 0;
  const p = k.wall(1275.3, 1776.1, 1275.1, 1760.5), S = p.draw, W = 0x2c211b;
  shop(p, S, { z: [-7.6, 7.6], name: 'THE HOUSE OF GLUNZ', fg: '#d9b45a', bg: '#1d1916', frame: W, door: 2.6, top: 4.35 });
}
/** The Emmel Building, 1357 North Wells: a small gable with the name on its cornice. */
export function emmel(k: Kit) {
  k.cast = 0;
  const p = k.wall(1288.95, 1396.7, 1289.05, 1406), S = p.draw, G = 0x3c6a58, D = 0x2c5145, y = 13.75;
  S.box(0.35, y + 0.35, 0, 0.5, 0.7, 4.4, G); S.box(0.4, y + 0.74, 0, 0.7, 0.12, 4.8, D); S.quad([0.6, y + 0.8, 2.3], [0.6, y + 0.8, -2.3], [0.6, y + 1.7, 0], [0.6, y + 1.7, 0], G, 0, true); for (const s of [1, -1]) { S.beam([0.62, y + 0.8, s * 2.4], [0.62, y + 1.78, 0], 0.16, D); S.box(0.35, y + 0.5, s * 4.2, 0.5, 0.9, 0.4, D); }
  p.board(2.6, 0.5, (c, w, h) => { box(c, 0, 0, w, h, '#3c6a58'); write(c, 'EMMEL', w / 2, h / 2, w * 0.8, h * 0.66, '#cfe0d2'); }, 0.62, y + 0.35, 0);
  shop(p, S, { z: [-4.2, 4.2], frame: G, door: 0, top: 3.9 });
}
/** The letters on the roof of the Hotel Lincoln: red on a white frame, toward the park and the crossing. */
export function hotel(k: Kit) {
  const y = 41, T = 0x55595b;
  for (const [a, b, w] of [[[1304, 534.9], [1292.1, 509.5], 17], [[1292.1, 509.5], [1267.4, 510], 17]] as const) {
    const p = k.wall(a[0], a[1], b[0], b[1]), S = p.draw, n = 9; for (const v of [y + 0.9, y + 3.5]) S.beam([-1.2, v, w / 2], [-1.2, v, -w / 2], 0.14, T);
    for (let i = 0; i < n; i++) { const z = -w / 2 + (w * i) / (n - 1); S.beam([-1.2, y - 0.6, z], [-1.2, y + 3.6, z], 0.12, T); S.beam([-3, y - 0.6, z], [-1.2, y + 2.6, z], 0.09, T); }
    p.board(w, 2.4, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, 'HOTEL LINCOLN', W / 2, H / 2, W * 0.98, H * 0.94, '#c03a2e', { weight: 800, outline: '#f4efe4' }); }, -1.08, y + 2.2, 0, { px: 30, cut: true, both: true, key: 'hotel' });
  }
  // The upright sign at the corner over Clark and Lincoln.
  const p = k.wall(1292.1, 509.5, 1267.4, 510), S = p.draw; S.box(1, 22, -10.6, 1.5, 11, 0.4, 0x7f2f28); for (const s of [1, -1]) p.board(1.4, 10.8, (c, W, H) => { box(c, 0, 0, W, H, '#8c332b'); 'LINCOLN'.split('').forEach((t, i) => write(c, t, W / 2, H * (0.1 + i * 0.133), W * 0.7, H * 0.1, '#f7ecd2', { lit: true })); }, 1, 22, -10.6 + s * 0.22, { a: s > 0 ? -Math.PI / 2 : Math.PI / 2, px: 40, key: 'upright' });
}
/** Row houses of Carl Sandburg Village: on dark brick a white bay for each, two storeys high, two arched panes side by side; a brown door under a white roof. */
export function sandburg(k: Kit) {
  k.cast = 0; const W = 0xe8e5dd, DOOR = 0x4a322a;
  const row = (x: number, z0: number, n: number, step: number) => { for (let i = 0; i < n; i++) {
    const z = z0 + i * step, p = k.wall(x, z - step / 2, x, z + step / 2), S = p.draw, b = step * 0.24; // looks west
    S.box(0.14, 2.95, b, 0.28, 5.9, 2.9, W, 0, 'k'); for (const s of [1, -1]) { win(S, 0.28, 3.1, b + s * 0.7, 1.15, 2.45, { arch: true, cols: 1, rows: 2, frame: W, sill: false, lit: (i + s) % 3 === 0 }); win(S, 0.28, 1.2, b + s * 0.7, 1.15, 0.8, { cols: 1, rows: 1, frame: W, sill: false }); } S.box(0.31, 2.95, b, 0.08, 5.9, 0.12, 0xd4d0c6, 0, 'k');
    S.quad([0.04, 0, -b + 1.35], [0.04, 0, -b - 1.35], [0.04, 2.3, -b - 1.35], [0.04, 2.3, -b + 1.35], DOOR, M.BOARDS); S.box(0.6, 2.42, -b, 1.2, 0.18, 3, W); for (const s of [1, -1]) S.box(1.12, 1.15, -b + s * 1.4, 0.09, 2.4, 0.09, W);
  } };
  row(1497.55, 1500, 5, 6.35); row(1496.8, 1470, 4, 6.55); row(1493.1, 1300, 7, 6.5); row(1492, 1271, 4, 6.55);
}
/** First Saint Paul's, by Edward Dart: blank walls of brown common brick that curve round the corner of LaSalle and Goethe, the higher drum over the altar, slits of glass where they part. */
const LOW: XZ[] = [[1434.31, 1545.28], [1434.2, 1544.83], [1429.27, 1544.94], [1429.24, 1548.14], [1427.87, 1548.13], [1428.33, 1566.58], [1428.62, 1567.8], [1430.73, 1571.16], [1432.4, 1572.4], [1434.23, 1573.17], [1438.18, 1573.21], [1440.95, 1571.79], [1442.83, 1569.61], [1443.87, 1568.23], [1444.35, 1564.57], [1445.39, 1564.6], [1443.35, 1547.09], [1442.33, 1546.11], [1435.83, 1546.25]];
const DRUM: XZ[] = [[1444.69, 1563.07], [1433.18, 1562.81], [1431.7, 1563.84], [1428.26, 1563.61], [1428.33, 1566.58], [1428.62, 1567.8], [1430.73, 1571.16], [1432.4, 1572.4], [1434.23, 1573.17], [1438.18, 1573.21], [1440.95, 1571.79], [1442.83, 1569.61], [1443.87, 1568.23], [1444.35, 1564.57], [1445.03, 1564.59]];
export function stpaul(k: Kit) {
  k.cast = 90; const p = k.at(1440, 1560, 0, 6.14), S = p.draw, BR = 0x94735e, CAP = 0x5d544c, at = (r: XZ[], d: number) => inset(r, -d).map(([x, z]): XZ => [x - 1440, z - 1560]);
  for (const [r, y0, y1] of [[LOW, -0.8, 8.75], [DRUM, 8.7, 14.6]] as const) { const q = at(r, 0.09); walls(S, q, y0, y1, BR, B); const c = at(r, 0.16); walls(S, c, y1 - 0.3, y1 + 0.06, CAP); }
  const cut = (x: number, z: number, a: number, y: number, w: number, h: number) => { const q = k.at(x, z, a, 6.14), D = q.draw; D.quad([0.13, y, w / 2], [0.13, y, -w / 2], [0.13, y + h, -w / 2], [0.13, y + h, w / 2], 0x3c4a50, M.WINDOW); D.box(0.15, y + h / 2, 0, 0.06, h, 0.06, CAP, 0, 'k'); for (const s of [1, -1]) D.box(0.14, y + h / 2, (s * w) / 2, 0.08, h, 0.07, CAP, 0, 'k'); };
  cut(1428.05, 1555.6, Math.PI, 0.8, 0.9, 7.2); cut(1427.9, 1549.6, Math.PI, 0.8, 0.9, 7.2); cut(1444.3, 1555.2, 0, 4.6, 0.9, 3.6);
  // The cross on the wall and the name at the corner.
  const w = k.wall(1427.87, 1548.13, 1428.33, 1566.58, 6.14), D = w.draw; D.box(0.22, 6, -6.6, 0.14, 3.4, 0.24, CAP); D.box(0.22, 6.7, -6.6, 0.14, 0.24, 1.7, CAP);
  w.board(5.6, 0.95, (g, W, H) => { g.clearRect(0, 0, W, H); write(g, "FIRST SAINT PAUL'S", W / 2, H * 0.3, W * 0.98, H * 0.44, '#e9e0cc'); write(g, 'EVANGELICAL LUTHERAN CHURCH', W / 2, H * 0.78, W * 0.98, H * 0.24, '#e9e0cc', { weight: 600 }); }, 0.12, 2.5, -4.9, { cut: true, key: 'paul' });
}
