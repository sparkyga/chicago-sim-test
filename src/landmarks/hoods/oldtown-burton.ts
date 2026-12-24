import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import { box, write, type Kit, type Place } from '../exteriors/kit';
import { ironFence } from './parts';

const B = M.BRICK, CUT = M.CONCRETE, BR = 0xa3806a, DARK = 0x24262a;

/** A round corner of brick from the ground to over the roof, its middle at (cx, cz), with bands of small panes or glass blocks between the angles a0 and a1. */
function drum(p: Place, cx: number, cz: number, r: number, H: number, open: [number, number, boolean][], a0: number, a1: number) {
  const S = p.draw, N = 16, P = (a: number, y: number, e = 0) => [cx + Math.cos(a) * (r + e), y, cz + Math.sin(a) * (r + e)], A = (i: number) => (Math.PI * 2 * i) / N;
  p.block(Array.from({ length: 10 }, (_, i): [number, number] => [cx + Math.cos((Math.PI * 2 * i) / 10) * r, cz + Math.sin((Math.PI * 2 * i) / 10) * r]), -0.4, H);
  for (let i = 0; i < N; i++) { const a = A(i + 1), b = A(i), m = (a + b) / 2, d = ((m - a0 + Math.PI * 4) % (Math.PI * 2)), glass = d < a1 - a0; let y = -0.4; const wall = (lo: number, hi: number) => S.quad(P(a, lo), P(b, lo), P(b, hi), P(a, hi), BR, B);
    if (glass) for (const [lo, hi, blocks] of open) { wall(y, lo); S.quad(P(a, lo, -0.1), P(b, lo, -0.1), P(b, hi, -0.1), P(a, hi, -0.1), blocks ? 0x8fa3a6 : 0x46545a, blocks ? M.GLOSS : M.WINDOW); const n = Math.round((hi - lo) / (blocks ? 0.36 : 0.55)); for (let j = 0; j <= n; j++) S.beam(P(a, lo + ((hi - lo) * j) / n, -0.07), P(b, lo + ((hi - lo) * j) / n, -0.07), j % n ? 0.035 : 0.1, blocks && j % n ? 0xc4cecd : DARK); S.beam(P(a, lo, -0.07), P(a, hi, -0.07), blocks ? 0.035 : 0.05, blocks ? 0xc4cecd : DARK); y = hi; }
    wall(y, H); S.quad(P(a, H), P(b, H), [cx, H, cz], [cx, H, cz], 0x6b6259); S.beam(P(a, H - 0.05, 0.02), P(b, H - 0.05, 0.02), 0.2, 0x8a6a56, B); }
}
/** Bits of stone and headers that stick out of the brick here and there. */
function bits(S: Shape, z0: number, z1: number, y0: number, y1: number, seed: number) { for (let i = 0; i < 26; i++) { const f = (n: number) => { const v = Math.sin(i * 12.9898 + n * 78.233 + seed) * 43758.5; return v - Math.floor(v); }, z = z0 + (z1 - z0) * f(1), y = y0 + (y1 - y0) * f(2); S.box(0.05, y, z, 0.1, 0.09 + f(3) * 0.12, 0.2 + f(4) * 0.2, [0xcfc4aa, 0x7d5a48, 0xb9ab92][i % 3], i % 3 === 1 ? B : CUT, 'k'); } }

/** Burton Place: the round corners of 151 and 161 that answer each other, and the round windows of 143. */
export function burtonrow(k: Kit) {
  k.cast = 90;
  const a = k.wall(1327.8, 1214.2, 1321.7, 1214.3), Q = Math.PI / 2; drum(a, -1.5, -1.65, 2, 10.9, [[0.7, 5.7, true], [6.9, 9.3, false]], -Q * 1.15, Q * 0.75); bits(a.draw, 0.6, 2.7, 0.8, 9, 1);
  const b = k.wall(1362.4, 1213.1, 1356.9, 1213.4); drum(b, -1.2, 1.3, 1.75, 12, [[0.8, 3.4, false], [4.5, 7.3, false], [8.3, 10.8, false]], -Q * 0.7, Q * 1.1); bits(b.draw, -2.5, -0.6, 0.8, 11, 7);
  const c = k.wall(1386.3, 1214.2, 1379.5, 1214.4), S = c.draw, STONE = 0xd2c7ae; S.box(0.08, 6, 1.7, 0.16, 12, 2.2, STONE, CUT, 'kb'); for (const y of [2.6, 6, 9.4]) { S.disc(0.18, y, 1.7, 0.86, 20, DARK); S.disc(0.2, y, 1.7, 0.72, 20, 0x46545a, M.WINDOW); S.box(0.22, y, 1.7, 0.03, 1.44, 0.05, DARK); S.box(0.22, y, 1.7, 0.03, 0.05, 1.44, DARK); } S.box(0.12, 11.6, 0, 0.24, 0.7, 6.8, STONE, CUT, 'k');
}

// Marshall Field Garden Apartments --------------------------------------------------------
/** Ends of the wings, from corner to corner, with the street before them. */
const WINGS = [[942.8, 1284.7, 942.3, 1265.1], [942.1, 1249.3, 940.9, 1204.7], [944.6, 1341.2, 944.4, 1325.6], [944.1, 1309.9, 943.4, 1290.3], [946, 1405.7, 945.4, 1386.1], [945.6, 1370.5, 945, 1350.2], [947.4, 1465.5, 946.9, 1446.2], [946.7, 1429.8, 946.2, 1410.9], [947.4, 1489.5, 947.1, 1470.8],
  [860.8, 1206.8, 861.3, 1226.2], [862, 1232.1, 862.5, 1251.5], [862.9, 1267.2, 863.4, 1286.9], [863.4, 1292.3, 863.9, 1312.1], [864.3, 1327.6, 864.8, 1347.2], [865.1, 1352.5, 865.5, 1372.2], [865.8, 1387.9, 866.9, 1431.9], [867.5, 1472.7, 868, 1491.9]];
/** On the edge of the roof over the middle of every wing a panel of sand-coloured concrete with a horse in a ring, bands of brick around the walls. */
export const wings = (east: boolean, from: number, to: number) => (k: Kit) => {
  k.cast = 0; const SAND = 0xcdb98f, BAND = 0x6f4d3e;
  for (const [ax, az, bx, bz] of WINGS) { const m = (az + bz) / 2; if (ax > 900 !== east || m < from || m >= to) continue;
    const p = k.wall(ax, az, bx, bz, 5.2), S = p.draw, L = Math.abs(bz - az), y = 16; for (const v of [12.35, 12.6]) S.box(0.05, v, 0, 0.1, 0.12, L, BAND, B, 'k'); if (!east) S.box(0.05, 0.95, 0, 0.1, 0.14, L, BAND, B, 'k');
    // Long green awnings over the shops toward Sedgwick Street.
    if (east) for (let i = 0, n = Math.round(L / 9.5), w = L / n; i < n; i++) { const a = -L / 2 + i * w + 0.5, b = a + w - 1, T = p.thin, G = 0x24584a; T.quad([0.06, 4.05, b], [1.35, 3.15, b], [1.35, 3.15, a], [0.06, 4.05, a], G, M.FABRIC); T.quad([1.35, 2.88, b], [1.35, 2.88, a], [1.35, 3.15, a], [1.35, 3.15, b], 0x1d4a3e, M.FABRIC); for (const z of [a, b]) T.quad([0.06, 4.05, z], [0.06, 2.95, z], [1.35, 2.95, z], [1.35, 3.15, z], 0x1d4a3e, M.FABRIC); }
    for (const z of L > 30 ? [-L / 4, L / 4] : [0]) { S.box(0.06, y + 0.35, z, 0.3, 2.3, 1.5, SAND, CUT); S.box(0.06, y - 0.1, z, 0.34, 1.1, 2.2, SAND, CUT); S.box(0.06, y + 1.6, z, 0.24, 0.3, 0.9, SAND, CUT);
      p.board(1.24, 1.24, HORSE, 0.24, y + 0.55, z, { key: 'horse', cut: true, px: 56 }); } }
};
const HORSE = (c: CanvasRenderingContext2D, w: number) => { c.clearRect(0, 0, w, w); c.lineWidth = w * 0.09; c.strokeStyle = '#9d8a62'; c.beginPath(); c.arc(w / 2, w / 2, w * 0.43, 0, 7); c.stroke(); c.fillStyle = '#8f7c56'; c.beginPath(); // a horse that rears, all angles
  ([[0.3, 0.78], [0.36, 0.56], [0.3, 0.46], [0.42, 0.42], [0.54, 0.4], [0.6, 0.26], [0.66, 0.2], [0.68, 0.27], [0.79, 0.34], [0.76, 0.4], [0.68, 0.38], [0.66, 0.52], [0.78, 0.5], [0.8, 0.6], [0.75, 0.58], [0.62, 0.6], [0.5, 0.6], [0.46, 0.68], [0.52, 0.8], [0.44, 0.8], [0.4, 0.68], [0.38, 0.8]] as const).forEach(([x, y], i) => (i ? c.lineTo(x * w, y * w) : c.moveTo(x * w, y * w))); c.closePath(); c.fill(); };
/** The way in at 1450 North Sedgwick, between two wings: a green front with the name over the doors, open to the garden behind. */
export function gardenGate(k: Kit) {
  k.cast = 60; const p = k.wall(942.3, 1265.1, 942.1, 1249.3), S = p.draw, G = 0x23483f, D = 0x1b332d, w = 6.4, h = 3.5;
  for (const s of [1, -1]) { p.box(-0.8, h / 2, s * (w / 2 - 0.55), 1.6, h, 1.1, G, 0, 'b'); win(S, 0.01, 0.75, s * (w / 2 - 0.55), 0.8, 2, { cols: 1, rows: 2, frame: D, trim: G, lit: true }); S.box(-0.8, h / 2, s * 1.35, 1.5, h, 0.14, D); p.block([[-1.55, s * 1.28], [-0.05, s * 1.28], [-0.05, s * 1.42], [-1.55, s * 1.42]], 0, h); }
  S.box(-0.8, h + 0.3, 0, 1.9, 0.6, w + 0.3, G); S.box(-0.8, h + 0.64, 0, 2.1, 0.1, w + 0.5, D); p.block([[-1.7, -w / 2], [0.1, -w / 2], [0.1, w / 2], [-1.7, w / 2]], h, h + 0.65);
  p.board(5.8, 0.42, (c, W, H) => { box(c, 0, 0, W, H, '#23483f'); write(c, 'MARSHALL FIELD GARDEN APARTMENTS', W / 2, H / 2, W * 0.97, H * 0.62, '#dfe6da', { weight: 700 }); }, 0.16, h + 0.3, 0); p.board(0.9, 0.4, (c, W, H) => { box(c, 0, 0, W, H, '#1b332d'); write(c, '1450', W / 2, H / 2, W * 0.8, H * 0.75, '#dfe6da', { lit: true }); }, 0.02, h - 0.28, 0); S.box(-0.1, h - 0.28, 0, 0.2, 0.46, 2.6, D);
  for (const s of [1, -1]) { const a = p.world(-0.3, 0, s * (w / 2)), b = p.world(-0.3, 0, s * 7.8); ironFence(k, [[a[0], a[2]], [b[0], b[2]]], { h: 1.9, gates: false }); }
}
