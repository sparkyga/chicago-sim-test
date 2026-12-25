import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { glaze, mine, volume, win } from '../exteriors/facade';
import { SANS, write, type Draw, type Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { course, CUT, mass, sashes, sheet } from './northcenter-parts';
import { bikeRack, ironFence, playground } from './parts';
import { flagpole } from './parts/schools';

const B = M.BRICK, RED = 0x9d6450, DARK = 0x86594e, STRIPE = 0x6a4a43, STONE = 0xcdbfa4, GLASS = 0x5f7a7d, Y = 5.26, H = 15.4;
/** Courses of darker brick from y0 to y1 on a wall `l` long. */
const stripes = (S: Shape, l: number, y0: number, y1: number, z = 0) => { for (let y = y0; y < y1; y += 0.62) sheet(S, 0.025, y, y + 0.2, z - l / 2, z + l / 2, STRIPE, B); };
const letters: Draw = (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'OGDEN INTERNATIONAL', w / 2, h * 0.3, w * 0.98, h * 0.5, '#e6e2d6', { font: SANS, weight: 700 }); write(c, 'SCHOOL OF CHICAGO', w / 2, h * 0.8, w * 0.72, h * 0.32, '#e6e2d6', { font: SANS, weight: 600 }); };
/** Rows of windows in pairs under a band of stone, `n` over the length. */
function rows(S: Shape, l: number, ys: number[], n: number, seed: number, z0 = 0) { const c = l / n; for (const [j, y] of ys.entries()) { for (let i = 0; i < n; i++) sashes(S, y, z0 + l / 2 - (i + 0.5) * c, Math.min(2.7, c * 0.6), 1.75, 2, 0x39464a, seed + i * 3 + j * 17); S.box(0.05, y - 0.16, z0, 0.1, 0.18, l, STONE, CUT, 'k'); } }

/** Ogden School, 24 W Walton Street, 2011, after a photo of its corner at Dearborn and one from a tower: a block of red brick with darker courses over an open ground floor, a slanted bay of glass in it, the forecourt
 *  with its broad steps, long rows of windows toward Oak Street, and on the green roof a court behind high mesh. */
export function ogden(k: Kit) {
  const main: XZ[] = [[1684.5, 2177.3], [1684.6, 2189.2], [1704.6, 2188.9], [1704.6, 2203.1], [1714.8, 2203], [1714.8, 2199.6], [1740.4, 2199.3], [1740.7, 2217.1], [1787.7, 2216.5], [1787.1, 2172.7], [1767.3, 2173], [1767.4, 2176.1]];
  mass(k, main, Y, H, RED, (S, l, i, p) => {
    S.box(0.06, H - 0.12, 0, 0.36, 0.34, l + 0.1, STONE, CUT, 'k'); if (l > 3) course(S, 4.15, l, 0.3, 0.1, STONE);
    if (i === 0) { glaze(S, 0.05, 4.6, H - 1.1, -4.6, 1.2, 4, 5, { glass: GLASS, bar: 0x2f3a3b, lit: 0.4, seed: 4 }); sheet(S, 0.04, 0.05, 2.5, 3.2, 4.6, 0x394347); }
    else if (i === 4 || i === 2) { win(S, 0.02, 9.2, 0, Math.min(1.4, l * 0.5), 1.9, { cols: 1, rows: 2, trim: STONE }); }
    else if (i === 3) { glaze(S, 0.05, 0.95, 3.7, -4.2, 4.2, 6, 2, { glass: GLASS, bar: 0x2f3a3b, lit: 0.7, seed: 9 }); rows(S, l - 1, [6, 9.6], 3, 5); } // the doors stand here, in the corner of the forecourt
    else if (i === 5) rows(S, l - 1.5, [5.6, 9.2], 7, 11);
    else if (i === 6) { glaze(S, 0.05, 5, 11.4, 2.8, 8.0, 3, 5, { glass: 0x9aa39f, bar: 0x4c5656, lit: 0.3, seed: 3 }); win(S, 0.02, 1.1, -5, 1.6, 1.9, { trim: STONE }); }
    else if (i === 7) { // Walton Street: the hall and the gymnasium behind few, large windows
      for (const [n, z] of [18.5, 9.2, -0.2, -9.5, -18.6].entries()) { glaze(S, 0.05, 5.2, 7.6, z - 2.6, z + 2.6, 4, 2, { glass: GLASS, bar: 0x2f3a3b, lit: 0.4, seed: n + 20 }); if (n % 2 === 0) glaze(S, 0.05, 9.8, 13, z - 2.6, z + 2.6, 4, 2, { glass: GLASS, bar: 0x2f3a3b, lit: 0.4, seed: n + 40 }); S.box(0.06, 5.0, z, 0.12, 0.2, 5.6, STONE, CUT, 'k'); }
      sheet(S, 0.03, 0.2, 3.9, -l / 2, l / 2, 0xb08b72, CUT);
    } else if (i === 8) { // State Street
      p.board(9.6, 1.9, letters, 0.09, 6.4, -2, { on: true, cut: true, px: 54, key: 'og-name' }); glaze(S, 0.05, 1.0, 3.8, -20, -10, 6, 2, { glass: GLASS, bar: 0x2f3a3b, lit: 0.6, seed: 31 }); glaze(S, 0.05, 1.0, 3.8, 2, 14, 7, 2, { glass: GLASS, bar: 0x2f3a3b, lit: 0.6, seed: 32 });
      for (const [n, z] of [16, 9.5, 3].entries()) glaze(S, 0.05, 9.4, 12.6, z - 2.2, z + 2.2, 3, 2, { glass: GLASS, bar: 0x2f3a3b, lit: 0.4, seed: 50 + n }); glaze(S, 0.05, 4.6, H + 1, -20.8, -18.6, 1, 6, { glass: GLASS, bar: 0x2f3a3b, lit: 0.6, seed: 60 });
    } else if (i === 9) { sheet(S, 0.03, 0, 4, -l / 2, l / 2, DARK, B); glaze(S, 0.05, 4.8, H + 0.6, 5.4, 8.2, 2, 8, { glass: GLASS, bar: 0x2f3a3b, lit: 0.5, seed: 61 }); rows(S, 11, [5.5, 9], 3, 71, -3.4); }
    else if (i === 11) { rows(S, l - 2, [4.75, 8.1, 11.45], 19, 81); sheet(S, 0.05, 0.05, 3.7, -33, -26, 0x8d9496, M.LOUVER); sheet(S, 0.05, 0.05, 3.7, -22, -16, 0x22282a); }
  }, { low: 0.9, roof: 0x77806a });
  // The block at the corner of Dearborn and Walton: its walls begin over an open ground floor.
  const c: XZ[] = [[1684.8, 2189.2], [1684.9, 2209.8], [1704.7, 2209.5], [1704.6, 2188.9]], T = 16.7, base = 4.15;
  { const p = k.at(1694.75, 2199.4, 0, Y), r = mine(p, c), S = p.draw; volume(p, r, base, T, DARK, B, { roof: 0x77806a, parapet: 0.5 }); S.quad([r[0][0], base, r[0][1]], [r[3][0], base, r[3][1]], [r[2][0], base, r[2][1]], [r[1][0], base, r[1][1]], 0xb8b0a0, CUT); }
  { // toward Walton Street
    const p = k.wall(1684.9, 2209.8, 1704.7, 2209.5, Y), S = p.draw, l = 19.8; course(S, base + 0.2, l, 0.5, 0.08, STONE); stripes(S, l, base + 0.9, T - 0.6); S.box(0.05, T - 0.05, 0, 0.4, 0.28, l + 0.2, STONE, CUT, 'k');
    const z = -3.8, w = 7.4, y0 = 6.4, y1 = T - 1.6, out = 1.5, P = (v: number, u: number) => [0.35 + (out * (v - y0)) / (y1 - y0), v, z + u]; // the bay of glass leans out toward its top
    S.quad(P(y0, w / 2), P(y0, -w / 2), P(y1, -w / 2), P(y1, w / 2), 0x4c5c62, M.GLASS); for (const s of [1, -1]) { const a = P(y0, (s * w) / 2), b = P(y1, (s * w) / 2), q = [[0, y0, a[2]], a, b, [0, y1, b[2]]]; if (s < 0) q.reverse(); S.quad(q[0], q[1], q[2], q[3], 0x7f8f92, M.GLASS); }
    S.quad([0, y1, z + w / 2], P(y1, w / 2), P(y1, -w / 2), [0, y1, z - w / 2], 0x8d9698, 0, true); S.quad([0, y0, z - w / 2], P(y0, -w / 2), P(y0, w / 2), [0, y0, z + w / 2], 0x565e60, 0, true);
    for (let i = 0; i <= 8; i++) S.beam([P(y0, 0)[0] + 0.04, y0, z - w / 2 + (w * i) / 8], [P(y1, 0)[0] + 0.04, y1, z - w / 2 + (w * i) / 8], i % 8 ? 0.07 : 0.16, 0xb9c0c0); for (let j = 0; j <= 7; j++) { const v = y0 + ((y1 - y0) * j) / 7; S.beam([P(v, 0)[0] + 0.05, v, z + w / 2], [P(v, 0)[0] + 0.05, v, z - w / 2], j % 7 ? 0.06 : 0.16, 0xb9c0c0); }
    glaze(S, 0.05, 5.5, 6.3, z - 1.7, z + 1.7, 5, 1, { glass: 0xd9c98e, bar: 0x2f3a3b, lit: 1 }); p.block([[0, z - w / 2], [1.2, z - w / 2], [1.2, z + w / 2], [0, z + w / 2]], y0, y1);
    win(S, 0.03, 5.7, l / 2 - 0.85, 1.5, 3.3, { cols: 1, rows: 3, trim: STONE, lit: true }); // the window that goes round the corner
    for (const u of [9.35, 3.4, -3.4, -9.35]) { S.box(-0.55, base / 2 - 0.3, u, 1.1, base + 0.6, 1.1, DARK, B, 'tb'); p.block([[-1.1, u - 0.55], [0, u - 0.55], [0, u + 0.55], [-1.1, u + 0.55]], -0.6, base); }
    // Behind the piers stand the rooms of the ground floor, glass toward the walk.
    const d = 4.4; S.box(-d - 7.8, base / 2 - 0.3, 0, 15.6, base + 0.6, l - 0.1, DARK, B, 'tb'); p.block([[-d - 15.6, -l / 2], [-d, -l / 2], [-d, l / 2], [-d - 15.6, l / 2]], -0.6, base); glaze(S, -d + 0.05, 0.3, base - 0.35, -8.6, 8.6, 9, 2, { glass: GLASS, bar: 0x2f3a3b, lit: 0.6, seed: 12 });
    for (const [u, m] of [[6.4, 0x6a7f4a], [-6.4, 0x6a7f4a]] as const) { S.box(1.6, 0.25, u, 1.9, 0.9, 5, 0xb9b1a0, CUT, 'b'); S.box(1.6, 0.9, u, 1.5, 0.5, 4.6, m, M.FOLIAGE, 'b'); p.block([[0.65, u - 2.5], [2.55, u - 2.5], [2.55, u + 2.5], [0.65, u + 2.5]], -0.2, 0.75); }
  }
  { // toward Dearborn Street
    const p = k.wall(1684.8, 2189.2, 1684.9, 2209.8, Y), S = p.draw, l = 20.6; sheet(S, 0.02, -0.3, base, -l / 2 + 1.1, l / 2, DARK, B); course(S, base + 0.2, l, 0.5, 0.08, STONE); stripes(S, l, base + 0.9, T - 0.6); S.box(0.05, T - 0.05, 0, 0.4, 0.28, l + 0.2, STONE, CUT, 'k');
    glaze(S, 0.05, 10.6, 15.1, -8.9, -4.6, 4, 5, { glass: 0x8f9b8a, bar: 0x2f3a3b, lit: 0.8, seed: 14 }); win(S, 0.03, 5.7, -l / 2 + 0.85, 1.5, 3.3, { cols: 1, rows: 3, trim: STONE, lit: true }); win(S, 0.03, 6.9, -6.4, 1.2, 1.9, { cols: 1, rows: 2, lit: true }); win(S, 0.03, 5.4, 3.2, 1.1, 2.6, { cols: 1, rows: 3, lit: true });
    glaze(S, 0.05, base + 0.6, T - 1, 8.4, 9.9, 1, 9, { glass: GLASS, bar: 0x2f3a3b, lit: 0.5, seed: 15 }); for (const z of [-5.6, 2.4]) sheet(S, 0.04, 0.1, 2.4, z - 0.6, z + 0.6, 0x4b3a36);
  }
  { const p = k.wall(1704.7, 2209.5, 1704.6, 2203.1, Y), S = p.draw; stripes(S, 6.4, base + 0.9, T - 0.6); course(S, base + 0.2, 6.4, 0.5, 0.08, STONE); S.box(0.05, T - 0.05, 0, 0.4, 0.28, 6.5, STONE, CUT, 'k'); win(S, 0.03, 8.4, 0, 1.4, 4.2, { cols: 1, rows: 4, trim: STONE }); }
  // The stairs at Oak and State are a little higher.
  { const p = k.at(1784, 2178.4, 0, Y), r = mine(p, [[1781, 2172.8], [1781, 2184.6], [1787.2, 2184.6], [1787.1, 2172.7]]); volume(p, r, H - 1, T, RED, B, { roof: 0x77806a, parapet: 0.4 }); }
  // The forecourt: a floor of pavers a metre over the walk, broad steps at its western half, the play lot behind a low wall.
  { const y1 = 0.9, g = k.ground(1714, 2219) , p = k.at(1722.5, 2208.5, 0, g), S = p.draw, x0 = -17.6, x1 = 17.9, z0 = -9, z1 = 6.2, s0 = -16.4, s1 = -3.4, n = 6;
    p.floor(x0, -5.4, -7.8, z1, y1, 0xb6a99a, M.TILE, 0.9); p.floor(-7.8, z0, x1, z1, y1, 0xb6a99a, M.TILE, 0.9);
    p.stairs((s0 + s1) / 2, 0, z1 + n * 0.36, (s0 + s1) / 2, y1, z1, s1 - s0, 0xc7bca6, CUT);
    for (const x of [s0, -9.9, s1]) { S.beam([x, 1.0, z1 + 2.3], [x, y1 + 0.95, z1 + 0.05], 0.05, 0xd6dadb); S.beam([x, y1 + 0.95, z1 + 0.05], [x, y1 + 0.95, z1 - 0.5], 0.05, 0xd6dadb); S.beam([x, 0, z1 + 2.2], [x, 1.02, z1 + 2.2], 0.05, 0xd6dadb); S.beam([x, y1, z1 - 0.4], [x, y1 + 0.95, z1 - 0.4], 0.05, 0xd6dadb); }
    const w = (a: number, b: number) => { S.box((a + b) / 2, 0.75, z1 + 0.2, b - a, 1.9, 0.4, RED, B, 'b'); S.box((a + b) / 2, 1.74, z1 + 0.2, b - a + 0.1, 0.14, 0.56, STONE, CUT); p.block([[a, z1], [b, z1], [b, z1 + 0.4], [a, z1 + 0.4]], -0.5, 1.8); }; w(s1, x1); w(x0, s0);
    for (const [i, t] of ['WELCOME', 'BIENVENIDOS'].entries()) p.board(4.2, 0.95, (c, W, V) => { c.fillStyle = i ? '#b3282d' : '#2e7f86'; c.fillRect(0, 0, W, V); write(c, t, W / 2, V / 2, W * 0.86, V * 0.5, '#fff', { font: SANS, weight: 700 }); }, 3 + i * 4.8, 1.15, z1 + 0.43, { a: -Math.PI / 2, px: 40, key: `og${i}` });
    playground(k.at(1730.2, 2209.6, 0, g + y1), { size: 1, seed: 5, ground: 0x7a4a3e, w: 13, d: 8.6 });
  }
  for (const [x, f] of [[1743.5, 'us'], [1746, 'city']] as const) flagpole(k.at(x, 2219), { h: 11, flag: f });
  bikeRack(k.at(1690.5, 2215.2, Math.PI / 2), { n: 5 });
  // On the roof: the court in its cage, a path through the grass.
  { const p = k.at(1767.5, 2196, 0, Y + H - 0.9), S = p.draw, T2 = p.thin, a = 9.2, b = 12, h = 4; p.floor(-a, -b, a, b, 0.06, 0x7d3b34, M.TILE, 0.05); for (const s of [1, -1]) { T2.quad([-a, 0, s * b], [a, 0, s * b], [a, h, s * b], [-a, h, s * b], 0x4c5253, M.CHAINLINK); T2.quad([s * a, 0, -b], [s * a, 0, b], [s * a, h, b], [s * a, h, -b], 0x4c5253, M.CHAINLINK); p.fence(-a, s * b, a, s * b, 0, h); p.fence(s * a, -b, s * a, b, 0, h);
      for (const y of [0.05, h]) { S.beam([-a, y, s * b], [a, y, s * b], 0.06, 0x3f4546); S.beam([s * a, y, -b], [s * a, y, b], 0.06, 0x3f4546); } for (const x of [-a, 0, a]) S.beam([x, 0, s * b], [x, h, s * b], 0.09, 0x3f4546); for (const z of [-b / 2, b / 2]) S.beam([s * a, 0, z], [s * a, h, z], 0.09, 0x3f4546); }
    for (let i = 0; i < 9; i++) { const x = -12 - i * 5.4, z = -13.2 + Math.sin(i * 1.1) * 2; S.box(x, 0.02, z, 5.8, 0.06, 1.5, 0xc4b9a4, CUT, 'b'); } }
  ironFence(k, [[1722, 2166.5], [1779, 2166.2]], { h: 1.3, gates: false });
}
