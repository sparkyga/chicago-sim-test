import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { cornerTurret } from './parts';
import { bay } from '../exteriors/townhouses';
import { pitched, stage } from '../exteriors/roofs';
import { cornice, win } from '../exteriors/facade';
import { blade, box, clear, group, quarter, write, SERIF, type Draw, type Kit, type Place } from '../exteriors/kit';

/** Main streets north of Fullerton Avenue: the rows of shops: what is added by hand, see world/book/streetsnorth.ts for the walls themselves. */
export function streetsnorth(g: Game) {
  // The best fronts are not hidden behind a tree.
  for (const [x, z, r] of [[-369, -2206, 6], [-1568, -2207, 6], [-1580, -2193, 5], [-1561, -2171, 8], [-693, -1362, 6], [-1700, -2460, 6], [-1650, -2181, 6], [-1660, -2181, 6], [-1671, -2181, 6]]) clear(g, x, z, r, { furniture: false });
  quarter(g, 'lincolnbelmont', -1560, -2180, [
    ['lba:1600', -1579, -2205, 260, deco],
    ['lba:klee', -1580, -2165, 260, klee],
    ['lba:goldblatt', -1462, -2118, 300, goldblatt],
    ['lba:belmont', -1661, -2176, 280, theatre],
    ['lba:citizens', -1618, -2272, 240, citizens],
  ]);
  group(g, 'lincoln3316', -1700, -2456, 260, terracotta);
  quarter(g, 'lincolnwellington', -1205, -1826, [['lw:3010', -1186, -1824, 220, taproom], ['lw:3014', -1205, -1842, 220, colonnade]]);
  group(g, 'lincolnracine', -702, -1358, 300, corner2780);
  group(g, 'belmontbank', -369, -2200, 280, trust);
  group(g, 'clark2616', 520, -1112, 240, castle);
  group(g, 'halsted3500', 30, -2855, 240, cornelia);
  quarter(g, 'belmonthalsted', 150, -2207, [
    ['bh:3171', 85, -2204, 220, saloon], ['bh:739', 124, -2208, 240, tudor], ['bh:711', 218, -2208, 240, belmar], ['bh:705', 235, -2204, 240, schoeneman],
  ]);
  group(g, 'bakery3329', -1692, -2487, 200, bakery);
  group(g, 'broadway3418', 389, -2655, 240, balls);
}

const CUT = M.CONCRETE, STONE = M.STONE;
type AB = [number, number, number, number];
/** A face of a mapped house, from corner to corner as in its outline, with the height of its street and its length. Local z runs to the reader's left. */
const face = (k: Kit, [a, b, c, d]: AB, y: number): [Place, number] => [k.wall(a, b, c, d, y), Math.hypot(c - a, d - b)];
/** A sheet of wall just before the mapped one, from y0 to y1. */
const sheet = (S: Shape, z0: number, z1: number, y0: number, y1: number, color: number, code: number = STONE, x = 0.05) => S.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], color, code);
const seeded = (n: number) => { const v = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
const lit = (n: number) => seeded(n) > 0.55;
/** n places side by side: the middle of each and its width. */
const bays = (l: number, n: number, edge = 0): [number, number][] => Array.from({ length: n }, (_, i) => [l / 2 - edge - ((l - edge * 2) * (i + 0.5)) / n, (l - edge * 2) / n]);

/** 1600 West Belmont: black glazed tiles with white ornament, all of it painted. */
function deco(k: Kit) {
  const BLACK = '#23262e', WHITE = '#e9e8e0', H0 = 4.05, H1 = 9.15;
  const art = (l: number, seed: number): Draw => (c, W, H) => {
    const u = W / l, y = (m: number) => (H1 - m) * u; box(c, 0, 0, W, H, BLACK);
    c.strokeStyle = 'rgba(150,160,180,.22)'; c.lineWidth = 1; for (let m = H0; m < H1; m += 0.42) { c.beginPath(); c.moveTo(0, y(m)); c.lineTo(W, y(m)); c.stroke(); } for (let x = 0; x < l; x += 0.78) { c.beginPath(); c.moveTo(x * u, 0); c.lineTo(x * u, H); c.stroke(); }
    const flower = (x: number, m: number, r: number) => { c.fillStyle = WHITE; for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; c.beginPath(); c.ellipse(x + Math.cos(a) * r * 0.5, m + Math.sin(a) * r * 0.5, r * 0.5, r * 0.3, a, 0, 7); c.fill(); } c.fillStyle = BLACK; c.beginPath(); c.arc(x, m, r * 0.16, 0, 7); c.fill(); };
    // The large band at the top: arrows from both sides toward flowers and pairs of shells.
    const n = Math.max(2, Math.round(l / 1.5)), s = W / n, t = y(8.95), b = y(8.12), mid = (t + b) / 2, h = b - t;
    box(c, 0, y(9.08), W, h * 0.07, WHITE); box(c, 0, y(8.06), W, h * 0.07, WHITE);
    for (let i = 0; i < n; i++) {
      const x = s * i; c.strokeStyle = WHITE; c.lineWidth = Math.max(2, u * 0.05);
      for (let e = 0; e < 5; e++) for (const q of [1, -1]) { const v = x + s / 2 + q * s * (0.16 + e * 0.066); c.beginPath(); c.moveTo(v + q * s * 0.035, t + h * 0.06); c.lineTo(v, mid); c.lineTo(v + q * s * 0.035, b - h * 0.06); c.stroke(); }
      if (i % 2) flower(x + s / 2, mid, h * 0.34); else { c.fillStyle = WHITE; for (const q of [1, -1]) { c.beginPath(); c.ellipse(x + s / 2, mid + q * h * 0.24, s * 0.1, h * 0.23, 0, 0, 7); c.fill(); } }
    }
    // Scallops over the windows and small fans under them.
    for (const [m, r, up] of [[7.02, 0.16, 1], [4.42, 0.19, 1]] as const) { box(c, 0, y(m) + 1, W, u * 0.06, WHITE); const q = Math.round(l / (r * 2.4)), w = W / q; for (let i = 0; i < q; i++) { c.fillStyle = WHITE; c.beginPath(); c.moveTo(w * (i + 0.12), y(m)); c.quadraticCurveTo(w * (i + 0.5), y(m) - r * u * 2.3 * up, w * (i + 0.88), y(m)); c.fill(); c.fillStyle = BLACK; c.beginPath(); c.moveTo(w * (i + 0.36), y(m)); c.quadraticCurveTo(w * (i + 0.5), y(m) - r * u * 1.1, w * (i + 0.64), y(m)); c.fill(); } }
    const cols = Math.max(1, Math.round(l / 1.75)), w = W / cols;
    for (let i = 0; i < cols; i++) {
      const x = w * (i + 0.5), a = w * 0.33; box(c, x - a - u * 0.07, y(6.72), a * 2 + u * 0.14, u * 1.96, '#5b5f66');
      const on = lit(seed + i); c.save(); c.globalAlpha = on ? 0.62 : 1; if (on) c.clearRect(x - a, y(6.66), a * 2, u * 1.84); c.fillStyle = on ? '#b3aa92' : '#7f888e'; c.fillRect(x - a, y(6.66), a * 2, u * 1.84); c.restore(); box(c, x - a, y(5.76), a * 2, u * 0.06, '#4a4e55');
    }
    for (let i = 0; i <= cols; i++) for (let j = 0; j < 4; j++) { const x = w * i, a = u * 0.23; box(c, x - a, y(6.62 - j * 0.48), a * 2, u * 0.26, WHITE); c.fillStyle = BLACK; c.beginPath(); c.arc(x, y(6.49 - j * 0.48), u * 0.06, 0, 7); c.fill(); }
  };
  const F: AB[] = [[-1586.4, -2198.1, -1572.3, -2198.6], [-1572.3, -2198.6, -1572.8, -2214.4], [-1572.8, -2214.4, -1574.6, -2217.6]];
  F.forEach((q, i) => {
    const [p, l] = face(k, q, 6.27), S = p.draw;
    p.board(l, H1 - H0, art(l, i * 11), 0.07, (H0 + H1) / 2, 0, { px: 62 });
    S.box(0.02, H1 + 0.06, 0, 0.3, 0.14, l + 0.1, 0xd9d8d0, CUT, 'k'); S.box(0.1, H0 - 0.08, 0, 0.24, 0.14, l + 0.08, 0xd9d8d0, CUT, 'k'); S.box(0.09, 7.86, 0, 0.12, 0.08, l + 0.06, 0xd9d8d0, 0, 'k');
  });
}

/** Klee Brothers, 1930: smooth pale stone, fluted piers, windows in broad groups, the name high up. */
function klee(k: Kit) {
  const SKIN = 0xcfc4ae, F: [AB, number][] = [[[-1571.1, -2177.2, -1595.2, -2176.6], 4], [[-1562.6, -2160.5, -1571.1, -2177.2], 3], [[-1562.4, -2147.4, -1562.6, -2160.5], 2]];
  F.forEach(([q, n], f) => {
    const [p, l] = face(k, q, 6.22), S = p.draw, edge = 0.9;
    sheet(S, -l / 2, l / 2, 4.75, 12.75, SKIN); S.box(0, 12.8, 0, 0.3, 0.16, l + 0.06, 0xbfb298, CUT, 'k');
    for (const [z, w] of bays(l, n, edge)) for (const [y, h] of [[5.35, 2.35], [8.55, 2.25]]) win(S, 0.055, y, z, w * 0.76, h, { cols: 3, rows: 2, trim: 0xbfb298, frame: 0x3a3d3c, lit: lit(z * 7 + y + f) });
    for (let i = 0; i <= n; i++) { const z = l / 2 - edge - ((l - edge * 2) * i) / n, broad = i % n ? 0.34 : 0.62; for (const e of i % n ? [-0.18, 0.18] : [-0.44, -0.15, 0.15, 0.44]) S.box(0.13, 8, z + e * (broad > 0.5 ? 1 : 0.9), 0.18, 6.1, 0.15, SKIN, CUT, 'kb'); }
    // Black glass over the shops, with the name.
    S.box(0.1, 4.3, 0, 0.2, 0.84, l + 0.08, 0x1d1c1c, M.TILE, 'k'); p.board(Math.min(8.4, l * 0.7), 0.62, (c, W, H) => { box(c, 0, 0, W, H, '#1d1c1c'); write(c, 'KLEE BROS. & CO.', W / 2, H / 2, W * 0.92, H * 0.7, '#f1ead8', { lit: true }); }, 0.215, 4.3, 0, { px: 64, key: 'klee' });
    if (f === 1) p.board(11.6, 1.25, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, 'KLEE BROS. & CO.', W / 2 + 3, H / 2 + 3, W * 0.97, H * 0.72, 'rgba(70,58,42,.9)'); write(c, 'KLEE BROS. & CO.', W / 2, H / 2, W * 0.97, H * 0.72, '#7a4434'); }, 0.1, 11.85, 0, { px: 56, cut: true });
  });
}

/** Goldblatt's tower, seven storeys of the same yellow brick as the long front on both sides of it. */
function goldblatt(k: Kit) {
  const a: [number, number] = [-1455.6, -2111.5], b: [number, number] = [-1467.4, -2122.8], [p, l] = face(k, [...b, ...a], 6.41), S = p.draw, BRICK = 0xc9ad78, STONE_ = 0xd8cba8, top = 26.8;
  p.box(-5, (13.6 + top) / 2, 0, 10, top - 13.6, l, BRICK, M.BRICK, 'b'); S.box(-5, top + 0.1, 0, 10.3, 0.24, l + 0.3, STONE_, CUT, 'b');
  sheet(S, -l / 2, l / 2, 5.4, top - 0.02, BRICK, M.BRICK, 0.09); for (const s of [1, -1]) S.box(0.05, (5.4 + top) / 2, s * l / 2, 0.12, top - 5.4, 0.04, BRICK, M.BRICK, 'k');
  for (const z of [l / 2 - 0.75, 0, -l / 2 + 0.75]) S.box(0.2, 14.4, z, 0.3, 18, 1.3, STONE_, CUT, 'k');
  for (const z of [l / 4, -l / 4]) {
    S.box(0.11, 14.2, z, 0.06, 17.6, 3.3, 0x7d5b3c, M.BRICK, 'k');
    for (let i = 0; i < 6; i++) for (const e of [1, 0, -1]) win(S, 0.15, 6.1 + i * 2.92, z + e * 1.12, 0.94, 1.95, { cols: 1, rows: 2, sill: false, frame: 0x2f3530, lit: lit(i * 3 + e + z) });
    for (let i = 0; i < 9; i++) { const t = (Math.PI * (i + 0.5)) / 9; S.box(0.2, 22.9 + Math.sin(t) * 0.95, z + Math.cos(t) * 1.75, 0.24, 0.42, 0.62, STONE_, CUT, 'k'); }
  }
  for (const [x, z, a2] of [[-5, l / 2, -Math.PI / 2], [-5, -l / 2, Math.PI / 2]] as const) { p.frame(x, 0, z, a2); for (let i = 0; i < 4; i++) for (const e of [-2.6, 0, 2.6]) win(p.draw, 0.02, 15 + i * 2.92, e, 1.3, 1.9, { cols: 1, rows: 2, trim: STONE_, lit: lit(i + e) }); p.frame(); }
  // The parapet: a row of beads, a medallion and a rosette in both corners.
  p.board(l - 0.8, 1.5, (c, W, H) => { box(c, 0, 0, W, H, '#d3c5a0'); c.fillStyle = '#8d7c5b'; for (let i = 0; i < 46; i++) c.fillRect(W * (0.14 + (i * 0.72) / 46), H * 0.4, 3, H * 0.26); for (const [x, r] of [[0.07, 0.34], [0.5, 0.3], [0.93, 0.34]]) { c.strokeStyle = '#8d7c5b'; c.lineWidth = 4; for (const e of [1, 0.6, 0.25]) { c.beginPath(); c.arc(W * x, H * 0.52, H * r * e, 0, 7); c.stroke(); } } }, 0.12, 25.5, 0, { px: 48 });
  // Pale stone and a rosy band over the shops, all along the store.
  const [q, m] = face(k, [-1502, -2155.7, -1448.4, -2104.6], 6.41), T = q.draw; T.box(0.12, 4.75, 0, 0.24, 1.15, m, 0xc98f74, CUT, 'k'); for (const y of [4.12, 5.4]) T.box(0.16, y, 0, 0.34, 0.2, m + 0.05, 0xdcd0b4, CUT, 'k'); for (let i = 0; i < 14; i++) T.box(0.15, 4.75, m / 2 - 0.4 - (i * (m - 0.8)) / 13, 0.34, 1.15, 0.36, 0xdcd0b4, CUT, 'k');
}

/** Citizens State Bank: a limestone front with tall pilasters, name in the frieze; the storeys behind and the corner are new. */
function citizens(k: Kit) {
  const [p, l] = face(k, [-1606, -2277.6, -1632.2, -2277.2], 6.35), S = p.draw, LIME = 0xc6bca4, W = 18.6, z0 = -l / 2 + W / 2, H = 10.4, n = 5, w = W / n;
  p.box(0.22, H / 2, z0, 0.44, H, W, 0x33363a, 0, 'k');
  for (let i = 0; i <= n; i++) { const z = z0 + W / 2 - i * w + (i === 0 ? -0.42 : i === n ? 0.42 : 0), t = i % n ? 0.95 : 1.05; p.box(0.52, 4, z, 0.7, 8, t, LIME, STONE, 'k'); S.box(0.56, 0.5, z, 0.86, 1, t + 0.16, 0xb0a68f, STONE, 'k'); S.box(0.56, 7.85, z, 0.84, 0.36, t + 0.2, LIME, CUT, 'k'); }
  for (let i = 0; i < n; i++) { const z = z0 + W / 2 - (i + 0.5) * w; win(S, 0.45, 0.3, z, w - 1.15, 4.3, { cols: 2, rows: 3, sill: false, frame: 0x24362f, lit: true }); S.box(0.5, 5.2, z, 0.2, 1, w - 0.95, 0x7c7a55, CUT, 'k'); win(S, 0.45, 5.8, z, w - 1.15, 2, { cols: 2, rows: 1, sill: false, frame: 0x24362f, lit: lit(i) }); }
  S.box(0.45, 8.65, z0, 0.9, 1.3, W, LIME, STONE, 'k'); p.board(12.5, 0.6, (c, a, h) => { box(c, 0, 0, a, h, '#c0b69e'); write(c, 'CITIZENS STATE BANK OF CHICAGO', a / 2, h / 2, a * 0.97, h * 0.7, '#6f6652', { font: SERIF, weight: 600 }); }, 0.915, 8.66, z0, { px: 56 });
  cornice(S, 0.9, 9.3, z0, W, 0.55, 0.6, LIME, { step: 0.62, code: CUT, ends: 0.2 }); S.box(0.42, 10.3, z0, 0.8, 0.85, W, LIME, STONE);
}

/** 3316 North Lincoln, about 1930: pale terra cotta with piers that rise over the parapet and carved bands between the windows. */
function terracotta(k: Kit) {
  const [p, l] = face(k, [-1695, -2446.2, -1705.4, -2466], 6.37), S = p.draw, CLAY = 0xd3c8b0, DARK_ = 0xb6a88a;
  sheet(S, -l / 2, l / 2, 4.6, 21.7, CLAY, CUT); S.box(0, 21.75, 0, 0.4, 0.16, l, CLAY, CUT, 'k');
  S.box(0.12, 4.05, 0, 0.3, 1.3, l + 0.1, 0x3b3835, STONE, 'k');
  const B = bays(l, 5, 0.75), leaf: Draw = (c, W, H) => { box(c, 0, 0, W, H, '#cfc3a9'); c.strokeStyle = c.fillStyle = '#93866a'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const x = (W * (i + 0.5)) / 3; for (const r of [0.34, 0.2]) { c.beginPath(); c.arc(x, H / 2, H * r, 0, 7); c.stroke(); } for (let a = 0; a < 6; a++) { c.beginPath(); c.arc(x + Math.cos(a * 1.047) * H * 0.27, H / 2 + Math.sin(a * 1.047) * H * 0.27, H * 0.07, 0, 7); c.fill(); } } };
  const crown: Draw = (c, W, H) => { box(c, 0, 0, W, H, '#d3c8b0'); c.strokeStyle = '#8f8266'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { const a = (W * i) / 6, b = (W * (i + 1)) / 6, m = (a + b) / 2; c.beginPath(); c.moveTo(a + 3, H); c.quadraticCurveTo(a + 3, H * 0.42, m, H * 0.2); c.quadraticCurveTo(b - 3, H * 0.42, b - 3, H); c.stroke(); c.fillStyle = '#a4977a'; c.beginPath(); c.arc(m, H * 0.62, H * 0.1, 0, 7); c.fill(); } };
  B.forEach(([z, w], b) => {
    win(S, 0.06, 5.0, z, w - 1.1, 2.7, { cols: 3, rows: 2, frame: 0x6b4a34, sill: false, lit: lit(b) });
    for (let f = 0; f < 3; f++) { const y = 9.2 + f * 3.55; for (let i = -1; i < 2; i++) win(S, 0.06, y, z + i * ((w - 1.1) / 3), 0.86, 2.15, { cols: 1, rows: 2, frame: 0x4b4640, sill: false, lit: lit(b * 5 + f * 3 + i) }); p.board(w - 1.15, 1.02, leaf, 0.075, y - 0.72, z, { px: 44, key: 'leaf' }); }
    p.board(w - 1.15, 1.7, crown, 0.075, 19.6, z, { px: 44, key: 'crown' });
    for (const e of [-0.5, 0.5]) S.box(0.13, 14.9, z + e * ((w - 1.1) / 3), 0.18, 12.9, 0.2, CLAY, CUT, 'kb');
    S.box(0.1, 8.1, z, 0.18, 0.3, w - 1, DARK_, CUT, 'k');
  });
  for (let i = 0; i <= 5; i++) { const z = l / 2 - 0.75 - ((l - 1.5) * i) / 5, broad = i < 2 || i > 3; S.box(0.16, 13.4, z, 0.32, 17.6 + (broad ? 0.9 : 0.3), broad ? 0.86 : 0.6, CLAY, CUT, 'kb'); S.box(0.16, broad ? 22.75 : 22.4, z, 0.2, 0.7, 0.3, CLAY, CUT, 'b'); }
}

/** 3010 North Lincoln: eight round windows under a curved gable and a pointed one. */
function taproom(k: Kit) {
  const [p, l] = face(k, [-1177.4, -1816.1, -1194, -1832.1], 6.47), S = p.draw, WALL = 0xd6cca6, TRIM_ = 0xe0d8b8;
  sheet(S, -l / 2, l / 2, 4.1, 9.8, WALL, CUT);
  for (const [i, [z]] of bays(l, 8, 0.6).entries()) win(S, 0.06, 5.5, z, 1.5, 2.75, { cols: 2, rows: 2, arch: true, surround: 0.2, trim: TRIM_, frame: 0x2a2c2c, lit: lit(i) });
  for (const [z] of bays(l, 8, 0.6).slice(1)) S.box(0.1, 6.7, z + l / 16 - 0.05, 0.14, 2.5, 0.2, TRIM_, CUT, 'k');
  cornice(S, 0.05, 8.75, 0, l, 0.42, 0.5, TRIM_, { step: 0.5, code: CUT, ends: 0.05 }); S.box(-0.05, 9.85, 0, 0.35, 0.2, l, TRIM_, CUT);
  const top = (z: number, w: number, h: number, round: boolean) => { const n = round ? 10 : 2, y = 9.7, q = (i: number): [number, number] => { const u = i / n; return [z + w / 2 - w * u, y + (round ? Math.sin(Math.PI * u) : 1 - Math.abs(u * 2 - 1)) * h]; }; for (let i = 0; i < n; i++) { const [a, ya] = q(i), [b, yb] = q(i + 1); for (const x of [0.06, -0.24]) S.quad([x, y, a], [x, y, b], [x, yb, b], [x, ya, a], WALL, CUT, true); S.quad([-0.3, ya, a], [0.16, ya, a], [0.16, yb, b], [-0.3, yb, b], TRIM_, CUT, true); } };
  top(-l / 4, l * 0.26, 1.7, false); top(l / 4, l * 0.2, 1.3, true); for (const z of [l / 2 - 0.4, 0, -l / 2 + 0.4]) S.box(0.02, 10.1, z, 0.5, 0.9, 0.7, TRIM_, CUT);
  S.box(0.1, 4.3, 0, 0.26, 0.7, l, 0x2b2b2a, 0, 'k'); p.board(6.6, 0.62, (c, W, H) => { box(c, 0, 0, W, H, '#e6cf74'); write(c, 'TAP ROOM', W / 2, H / 2, W * 0.8, H * 0.68, '#2a2622', { lit: true }); }, 0.24, 4.3, l / 2 - 4, { px: 56 });
}

/** 3014 to 3022 North Lincoln: a long row of tall windows with clustered columns between them, rough stone below and above. */
function colonnade(k: Kit) {
  const [p, l] = face(k, [-1194, -1832.1, -1215.5, -1852.6], 6.51), S = p.draw, LIME = 0xc0b69c, n = 14;
  sheet(S, -l / 2, l / 2, 4.2, 10.7, LIME); S.box(0.12, 5.3, 0, 0.2, 0.75, l, 0xaaa088, M.ROCK, 'k'); S.box(0.14, 5.74, 0, 0.3, 0.16, l, LIME, CUT, 'k');
  for (const [i, [z, w]] of bays(l, n, 0.8).entries()) { win(S, 0.06, 5.95, z, w - 0.62, 2.75, { cols: 1, rows: 2, sill: false, frame: 0x34322e, lit: lit(i * 3) }); for (const e of [0.12, -0.12]) S.box(0.17, 7.2, z + w / 2 + e, 0.2, 2.5, 0.15, LIME, CUT, 'kb'); S.box(0.19, 8.55, z + w / 2, 0.28, 0.24, 0.56, LIME, CUT, 'k'); S.box(0.17, 9.2, z + w / 2, 0.12, 0.3, 0.3, 0xaaa088, CUT, 'k'); }
  S.box(0.12, 9.2, 0, 0.16, 0.7, l, 0xaaa088, M.ROCK, 'k'); cornice(S, 0.05, 9.55, 0, l, 0.5, 0.55, LIME, { step: 0.55, code: CUT, ends: 0.05 }); S.box(-0.02, 10.6, 0, 0.36, 0.9, l, LIME, STONE);
}

/** 2780 North Lincoln: red brick with a slate mansard between brick piers, green metal bays, and the round tower at the point. */
function corner2780(k: Kit) {
  const A: AB = [-687.9, -1347.6, -708.1, -1367], B: AB = [-711, -1365.8, -710.5, -1337.9], BR = 0x7f4a40, GREEN = 0x3f5a50, SLATE = 0x454b50, Y = 6.58, LIME = 0xc9bda4;
  for (const [q, at] of [[A, [0.24, 0.62]], [B, [0.3, 0.68]]] as [AB, number[]][]) {
    const [p, l] = face(k, q, Y), S = p.draw, n = 7;
    S.quad([0.1, 13.1, l / 2], [0.1, 13.1, -l / 2], [0.03, 16.75, -l / 2], [0.03, 16.75, l / 2], SLATE, M.SHINGLE); S.box(0, 16.8, 0, 0.4, 0.2, l, GREEN, 0, 'k');
    cornice(S, 0.05, 12.55, 0, l, 0.5, 0.55, GREEN, { step: 0.7, ends: 0.05 }); S.box(0.16, 4.3, 0, 0.34, 0.46, l + 0.1, GREEN, 0, 'k');
    for (let i = 0; i <= n; i++) { const z = l / 2 - 0.4 - ((l - 0.8) * i) / n; S.box(0.12, 15.2, z, 0.5, 4.6, 0.6, BR, M.BRICK, 'k'); S.box(0.14, 17.6, z, 0.66, 0.24, 0.8, LIME, CUT); S.box(0.14, 16.4, z, 0.6, 0.18, 0.72, LIME, CUT, 'k'); }
    for (const [i, [z]] of bays(l, n, 0.4).entries()) for (const e of [0.72, -0.72]) { win(S, 0.14, 13.6, z + e, 0.95, 1.9, { cols: 1, rows: 2, frame: 0xd8d4c4, trim: GREEN, surround: 0.14, lit: lit(i + e) }); }
    for (const t of at) bay(p, [q[0], q[1]], [q[2], q[3]], t - 0.055, t + 0.055, 0.85, 5.1, 11.9, GREEN, (D, w, i) => { for (const y of [5.9, 9.3]) win(D, 0.02, y, 0, i === 1 ? w * 0.72 : w * 0.6, 2, { cols: 1, rows: 2, frame: 0xd8d4c4, sill: false, lit: lit(i + y + t) }); }, { code: 0, cap: GREEN });
  }
  const p = k.at(-709.9, -1367.1, 0, Y), S = p.draw; // the tower
  stage(S, 0, 0, 12.3, 17.6, 2.35, 2.35, 16, BR, M.BRICK); for (const [y, h, r, c] of [[12.3, 0.4, 2.55, GREEN], [17.2, 0.3, 2.5, LIME], [17.5, 0.35, 2.8, GREEN], [17.85, 0.25, 3, 0x2f3b36]] as const) stage(S, 0, 0, y, y + h, r - 0.12, r, 16, c, 0, { cap: true });
  for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12; S.box(Math.cos(a) * 2.5, 17.32, Math.sin(a) * 2.5, 0.2, 0.26, 0.2, LIME); }
  for (const a of [1.95, 2.75, 3.55, 4.35]) { p.frame(Math.cos(a) * 2.33, 0, -Math.sin(a) * 2.33, a); win(p.draw, 0.03, 13.7, 0, 1.05, 2.2, { cols: 1, rows: 2, frame: 0xd8d4c4, trim: LIME, head: 0.24, lit: lit(a) }); } p.frame();
}

/** The door of the Belmont-Sheffield bank: three storeys high, round, bronze that has turned green, columns beside it; shells along the edge of the roof. */
function trust(k: Kit) {
  const N: AB = [-350.4, -2201.1, -388.3, -2200.5], E: AB = [-350, -2171.4, -350.4, -2201.1], LIME = 0xcfc3a8, GREEN = 0x6f9c90, DARKG = 0x4d7469, y = 7.38;
  const [p] = face(k, N, y), S = p.draw, R = 2.6, foot = 9.6;
  sheet(S, -5.6, 5.6, 0, 14.9, LIME, STONE, 0.12); for (const s of [1, -1]) S.box(0.06, 7.4, s * 5.6, 0.14, 14.9, 0.1, LIME, STONE, 'k');
  // Bronze and glass in the arch.
  S.quad([0.15, 0, R], [0.15, 0, -R], [0.15, foot, -R], [0.15, foot, R], GREEN); for (let i = 0; i < 10; i++) { const a = (Math.PI * i) / 10, b = (Math.PI * (i + 1)) / 10; S.quad([0.15, foot, 0], [0.15, foot + Math.sin(a) * R, Math.cos(a) * R], [0.15, foot + Math.sin(b) * R, Math.cos(b) * R], [0.15, foot, 0], GREEN, 0, true); }
  for (const [z, w, h] of [[0, 1.5, 6], [1.7, 0.95, 5.2], [-1.7, 0.95, 5.2]]) win(S, 0.17, 5.5, z, w, h, { cols: 2, rows: 5, sill: false, frame: DARKG, trim: GREEN, lit: true });
  S.box(0.3, 4.9, 0, 0.36, 0.9, R * 2, GREEN, CUT, 'k'); S.box(0.42, 3.55, 0, 0.6, 0.6, 2.6, GREEN, CUT, 'k'); S.box(0.46, 3.95, 0, 0.7, 0.16, 2.9, DARKG, 0, 'k');
  for (const z of [0, 1.75, -1.75]) win(S, 0.2, 0.05, z, z ? 1.05 : 1.7, 3.05, { cols: z ? 1 : 2, rows: 2, sill: false, frame: DARKG, lit: true });
  for (let i = 0; i < 12; i++) { const a = (Math.PI * i) / 12, b = (Math.PI * (i + 1)) / 12, q = (t: number, r: number, x: number) => [x, foot + Math.sin(t) * r, Math.cos(t) * r]; for (const [r0, r1, x, c] of [[R, R + 0.45, 0.42, LIME], [R + 0.45, R + 1.05, 0.3, 0xd9ceb4]] as const) { S.quad(q(a, r0, x), q(a, r1, x), q(b, r1, x), q(b, r0, x), c, CUT, true); S.quad(q(a, r0, x), q(b, r0, x), q(b, r0, 0.12), q(a, r0, 0.12), c, CUT, true); } }
  for (const s of [1, -1]) { S.box(0.27, foot / 2, s * (R + 0.52), 0.32, foot, 1.04, LIME, STONE, 'k'); p.column(0.85, s * (R + 0.72), 0.4, 0, 7.2, LIME, CUT); S.box(0.85, 7.5, s * (R + 0.72), 1, 0.5, 1, LIME, CUT); S.box(0.85, 0.3, s * (R + 0.72), 1.05, 0.6, 1.05, LIME, CUT); }
  S.box(0.24, 13.55, 0, 0.32, 0.34, 9.4, 0xd9ceb4, CUT, 'k'); p.board(5.4, 0.6, (c, W, H) => { box(c, 0, 0, W, H, '#cabfa5'); write(c, 'BELMONT-SHEFFIELD TRUST', W / 2, H / 2, W * 0.95, H * 0.62, '#5f5646', { font: SERIF, weight: 700 }); }, 0.42, 13.0, 0, { px: 60 });
  for (const [z, h] of [[4.45, 8.6], [-4.45, 8.6], [4.45, 5.6], [-4.45, 5.6]]) win(S, 0.13, h, z, 1.1, 2, { cols: 1, rows: 2, frame: 0x2a2f30, trim: LIME, lit: lit(z + h) });
  // A strong band under the fifth floor and shells on the parapet, on both streets.
  for (const e of [N, E]) { const [q, m] = face(k, e, y), D = q.draw; D.box(0.2, 15.2, 0, 0.44, 0.4, m + 0.3, LIME, CUT, 'k'); D.box(0.16, 21.3, 0, 0.36, 0.34, m + 0.2, LIME, CUT, 'k'); for (let i = 0, n = Math.round(m / 1.35); i < n; i++) { const z = m / 2 - (m * (i + 0.5)) / n; D.quad([0.1, 21.85, z + 0.42], [0.1, 21.85, z - 0.42], [0.06, 22.5, z - 0.2], [0.06, 22.5, z + 0.2], 0xd9ceb4, CUT, true); } }
}

/** 2616 North Clark: a slate spire on the round corner, stone gables with urns before the roof. */
function castle(k: Kit) {
  const GREY = 0x9b958a, SLATE = 0x33363c, Y = 7.38, t = k.at(526, -1112.8, 0, Y), S = t.draw;
  stage(S, 0, 0, 14.6, 17.2, 3.1, 3.1, 8, GREY, STONE, { cap: true }); stage(S, 0, 0, 14.4, 14.8, 3.3, 3.45, 8, 0xaaa498, CUT, { cap: true }); stage(S, 0, 0, 17, 17.35, 3.3, 3.45, 8, 0xaaa498, CUT, { cap: true });
  stage(S, 0, 0, 17.3, 23.4, 3, 0.12, 8, SLATE, M.SHINGLE); stage(S, 0, 0, 23.3, 24.4, 0.1, 0.03, 6, SLATE);
  for (let i = 0; i < 8; i++) { const a = -2.4 + i * 0.7854 + 0.3927; if (Math.cos(a) < -0.5) continue; t.frame(Math.cos(a) * 2.87, 0, -Math.sin(a) * 2.87, a); win(t.draw, 0.03, 15.1, 0, 1.15, 1.7, { cols: 1, rows: 2, frame: 0x2b2c2c, trim: 0xaaa498, lit: lit(i) }); } t.frame();
  for (const q of [[525.4, -1107.6, 509.7, -1101.2], [525.4, -1120.2, 528.9, -1114.9], [508.5, -1118.6, 523.5, -1123.7]] as AB[]) {
    const [p, l] = face(k, q, Y), D = p.draw, n = l > 9 ? 2 : 1; if (q[1] === -1107.6) continue;
    for (const [z] of bays(l, n)) { const x = 0.25, w = 1.35; D.box(x, 16.1, z, 0.5, 2.8, w * 2, GREY, STONE); D.quad([x + 0.25, 17.5, z + w], [x + 0.25, 17.5, z - w], [x + 0.25, 19.6, z], [x + 0.25, 19.6, z], GREY, STONE); D.quad([x + 0.3, 17.4, z + w + 0.1], [x - 1.8, 17.4, z + w + 0.1], [x - 1.8, 19.8, z], [x + 0.3, 19.8, z], SLATE, 0, true); D.quad([x + 0.3, 17.4, z - w - 0.1], [x - 1.8, 17.4, z - w - 0.1], [x - 1.8, 19.8, z], [x + 0.3, 19.8, z], SLATE, 0, true); for (const e of [0.5, -0.5]) win(D, x + 0.26, 15.6, z + e, 0.75, 1.6, { cols: 1, rows: 2, frame: 0x2b2c2c, trim: 0xaaa498, lit: lit(z + e) }); for (const s of [1, -1]) { D.box(x + 0.1, 17.6, z + s * w, 0.42, 1.5, 0.42, GREY, CUT); D.tube([[x + 0.1, 18.35, z + s * w], [x + 0.1, 18.75, z + s * w], [x + 0.1, 19.3, z + s * w]], [0.16, 0.24, 0.03], 6, GREY); } }
  }
}

/** 3500 North Halsted: balconies between the red piers, stripes of stone below, white ornament over every pier. */
function cornelia(k: Kit) {
  const F: [AB, number][] = [[[-0.8, -2839.1, 36.5, -2839.9], 7], [[36.5, -2839.9, 35.8, -2873.5], 6]], CREAM = 0xdcd2b8, IRON = 0x2a2d30;
  for (const [q, n] of F) {
    const [p, l] = face(k, q, 4.67), S = p.draw, w = l / n;
    for (let i = 0; i <= n; i++) { const z = l / 2 - (l * i) / n + (i === 0 ? -0.5 : i === n ? 0.5 : 0); S.box(0.12, 8.2, z, 0.3, 16.4, 1, 0x85493b, M.BRICK, 'k'); for (let j = 0; j < 6; j++) S.box(0.14, 0.7 + j * 0.62, z, 0.34, 0.3, 1.06, CREAM, CUT, 'k'); S.box(0.16, 15.9, z, 0.42, 1.5, 0.34, CREAM, CUT, 'k'); S.box(0.16, 16.35, z, 0.44, 0.34, 1.15, CREAM, CUT, 'k'); S.box(0.16, 15.2, z, 0.4, 0.3, 0.7, CREAM, CUT, 'k'); }
    for (let i = 1; i < n; i += 2) for (let f = 0; f < 3; f++) { const z = l / 2 - w * (i + 0.5), y = 5.1 + f * 3.95, b = w - 1.3; p.box(0.75, y, z, 1.4, 0.16, b, 0x3a3c3e); S.box(1.42, y + 1.05, z, 0.05, 0.06, b, IRON); for (const s of [1, -1]) S.box(0.75, y + 1.05, z + (s * b) / 2, 1.4, 0.06, 0.05, IRON); for (let j = 0; j <= 12; j++) S.box(1.42, y + 0.55, z - b / 2 + (b * j) / 12, 0.03, 1, 0.03, IRON); }
  }
}

/** 3418 North Broadway: a cornice under the top floor, small gables on the parapet and stone balls on the corners. */
function balls(k: Kit) {
  const STONE_ = 0xcdc2a8;
  for (const q of [[381.9, -2640.2, 395.8, -2640.3], [396.3, -2641.4, 382.8, -2670.8]] as AB[]) {
    const [p, l] = face(k, q, 4.92), S = p.draw; cornice(S, 0.05, 10.35, 0, l, 0.5, 0.5, 0x6d5a4c, { step: 0.6, ends: 0.1 }); S.box(0.1, 14.35, 0, 0.36, 0.2, l + 0.1, STONE_, CUT); S.box(0.04, 14.75, 0, 0.3, 0.7, Math.min(4, l * 0.3), 0x7a4a3e, M.BRICK, 'b'); S.box(0.06, 15.15, 0, 0.4, 0.16, Math.min(4.2, l * 0.31), STONE_, CUT);
    for (const s of [1, -1]) { const z = s * (l / 2 - 0.35); S.box(-0.1, 14.8, z, 0.6, 0.8, 0.6, STONE_, CUT); S.tube([[-0.1, 15.2, z], [-0.1, 15.35, z], [-0.1, 15.65, z], [-0.1, 15.95, z], [-0.1, 16.05, z]], [0.12, 0.3, 0.4, 0.26, 0.05], 8, STONE_, CUT); }
  }
}

/** 3171 North Halsted, a saloon of 1912: a cornice of stone that flares out, brick basketwork under it, two stone bands. */
function saloon(k: Kit) {
  const LIME = 0xc7bba2;
  for (const q of [[99.9, -2210.2, 72.5, -2209.9], [72.5, -2209.9, 70.8, -2208.1], [70.8, -2208.1, 71.3, -2182.1]] as AB[]) {
    const [p, l] = face(k, q, 6.36), S = p.draw, y = 7.35;
    S.quad([0.05, y, l / 2], [0.05, y, -l / 2], [0.62, y + 0.75, -l / 2 - 0.25], [0.62, y + 0.75, l / 2 + 0.25], LIME, CUT); S.box(0.3, y + 0.84, 0, 0.72, 0.2, l + 0.5, LIME, CUT); for (let i = 0, n = Math.round(l / 0.55); i < n; i++) S.box(0.3, y + 0.32, l / 2 - (l * (i + 0.5)) / n, 0.1, 0.5, 0.08, 0xa89c84, 0, 'k');
    S.box(0.07, y - 0.08, 0, 0.18, 0.18, l + 0.05, LIME, CUT, 'k');
    if (l > 5) p.board(l - 0.2, 0.36, (c, W, H) => { box(c, 0, 0, W, H, '#7a4338'); c.fillStyle = '#945a4b'; const s = H / 3; for (let i = 0; i * s < W; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) c.fillRect(i * s + 1, j * s + 1, s - 2, s - 2); }, 0.06, y - 0.37, 0, { px: 48 });
  }
}

/** 739 West Belmont: stone arches over the shops, pinnacles beside the corner bays, battlements. */
function tudor(k: Kit) {
  const LIME = 0xcabfa7, BR = 0x7c473c, [p, l] = face(k, [135.1, -2211, 113.9, -2210.4], 5.41), S = p.draw;
  for (let i = 0, n = 15; i < n; i++) { const z = l / 2 - (l * (i + 0.5)) / n; if (i % 2 === 0) { S.box(-0.05, 18.4, z, 0.4, 1, l / n, BR, M.BRICK, 'b'); S.box(-0.05, 18.95, z, 0.5, 0.16, l / n + 0.1, LIME, CUT); } }
  for (const [y, h] of [[4.45, 0.4], [7.3, 0.2], [14.6, 0.24], [17.9, 0.26]]) S.box(0.1, y, 0, 0.26, h, l + 0.1, LIME, CUT, 'k');
  for (const z of [l / 2 - 0.4, l / 2 - 4.6, -l / 2 + 4.6, -l / 2 + 0.4]) { S.box(0.14, 16.4, z, 0.3, 3.4, 0.36, LIME, CUT, 'k'); S.tube([[0.14, 18.1, z], [0.14, 19.9, z]], [0.24, 0.03], 4, LIME, CUT); }
  for (const e of [1, -1]) for (let i = 0; i < 3; i++) { const z = e * (l / 2 - 2.5) + (i - 1) * 1.25; S.quad([0.09, 17, z + 0.55], [0.09, 17, z - 0.55], [0.09, 17.75, z], [0.09, 17.75, z], LIME, CUT); }
  for (let i = 0; i < 5; i++) { const z = l / 2 - (l * (i + 0.5)) / 5, w = l / 5; for (const s of [1, -1]) { S.box(0.13, 2.1, z + s * (w / 2), 0.28, 4.4, 0.5, LIME, STONE, 'k'); S.quad([0.2, 4.3, z + s * (w / 2 - 0.2)], [0.2, 3.35, z + s * (w / 2 - 0.2)], [0.2, 4, z], [0.2, 4.3, z], LIME, STONE, true); } }
}

/** The Belmar: a smooth stone base and round medallions that stand over the edge of the roof. */
function belmar(k: Kit) {
  const LIME = 0xd0c6ae, [p, l] = face(k, [226, -2212.5, 211, -2212.2], 4.62), S = p.draw;
  S.box(0.1, 4.5, 0, 0.26, 0.5, l + 0.1, LIME, CUT, 'k'); S.box(0.1, 14.7, 0, 0.24, 0.22, l + 0.1, LIME, CUT, 'k'); S.box(0.1, 17.4, 0, 0.24, 0.3, l + 0.1, LIME, CUT, 'k');
  for (const z of [l / 2 - 1.5, 0, 1.5 - l / 2]) { S.box(0.05, 18.4, z, 0.34, 1.5, 2, LIME, CUT); p.board(1.5, 1.2, (c, W, H) => { box(c, 0, 0, W, H, '#cbc1a9'); c.strokeStyle = '#8f8670'; c.lineWidth = 4; for (const r of [0.42, 0.3]) { c.beginPath(); c.arc(W / 2, H / 2, H * r, 0, 7); c.stroke(); } c.fillStyle = '#8f8670'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(W / 2 + Math.cos(i * 1.047) * H * 0.17, H / 2 + Math.sin(i * 1.047) * H * 0.17, H * 0.07, 0, 7); c.fill(); } }, 0.24, 18.45, z, { px: 48, key: 'medal' }); }
  for (const z of [-3.2, 3.2]) for (const s of [1, -1]) S.box(0.09, 11, z + s * 1.75, 0.16, 12.6, 0.24, 0xa88c5f, M.BRICK, 'k');
}

/** The house of the Schoeneman family: rough red granite, a tower with a pointed roof, and a porch of round arches on polished columns. */
function schoeneman(k: Kit) {
  const RED_ = 0x8a625a, SMOOTH = 0x9c736a; cornerTurret(k.at(237.9, -2206.1, Math.PI / 3, 4.57), { r: 1.95, y0: 0, y1: 10.2, floors: 3, top: 'cone', rise: 4.4, wall: RED_, code: STONE, trim: SMOOTH, roof: 0x4b4b50 });
  const [p, l] = face(k, [235.6, -2207, 229, -2207], 4.57), S = p.draw, w = 5, z = -l / 2 + w / 2 + 0.2, d = 2.2;
  p.box(d / 2, 0.35, z, d, 0.7, w, SMOOTH, STONE); p.box(d + 0.35, 0.12, z + 0.9, 0.7, 0.36, 1.7, SMOOTH, CUT); p.box(d + 0.12, 0.3, z + 0.9, 0.34, 0.5, 1.7, SMOOTH, CUT);
  S.box(d / 2, 3.95, z, d, 0.9, w, SMOOTH, STONE); for (const s of [w / 2 - 0.22, -0.05, -w / 2 + 0.22]) { S.cyl(d - 0.25, z + s, 0.7, 3.15, 0.17, 0.17, 8, 0x6b3f3a); S.box(d - 0.25, 3.3, z + s, 0.5, 0.36, 0.5, SMOOTH, CUT); S.box(d - 0.25, 0.8, z + s, 0.46, 0.22, 0.46, SMOOTH, CUT); }
  for (const [a, b] of [[-0.05, w / 2 - 0.22], [-w / 2 + 0.22, -0.05]]) { const m = z + (a + b) / 2, r = (b - a) / 2; for (let i = 0; i < 6; i++) { const t = (Math.PI * i) / 6, u = (Math.PI * (i + 1)) / 6, q = (e: number): [number, number] => [3.1 + Math.sin(e) * r * 0.42, m + Math.cos(e) * r]; const [ya, za] = q(t), [yb, zb] = q(u); S.quad([d, ya, za], [d, yb, zb], [d, 3.6, zb], [d, 3.6, za], SMOOTH, STONE, true); } }
  for (let i = 0; i <= 10; i++) S.box(d - 0.1, 4.75, z - w / 2 + 0.15 + (i * (w - 0.3)) / 10, 0.14, 0.7, 0.14, SMOOTH, CUT, 'tb'); S.box(d - 0.1, 5.15, z, 0.26, 0.16, w, SMOOTH, CUT);
  win(S, 0.05, 0.75, z + 0.9, 1.3, 2.4, { cols: 2, rows: 1, sill: false, frame: 0x4a2f22, lit: true });
  pitched(S, [-0.02, 0], [-9, 0], l / 2, 10.3, 13.6, 0x4b4b50, M.SHINGLE, { wall: RED_, wallCode: STONE, over: 0.2 }); win(S, 0.02, 10.9, 0, 0.9, 1.3, { cols: 1, rows: 1, arch: true, surround: 0.16, trim: SMOOTH, frame: 0x2b2726, sill: false });
  p.board(l - 0.4, 0.6, (c, W, H) => { box(c, 0, 0, W, H, '#8a625a'); c.fillStyle = '#b08a80'; const s = H / 2; for (let i = 0; i * s < W; i++) c.fillRect(i * s, (i % 2) * s, s, s); }, 0.06, 7.35, 0, { px: 36 });
}

/** The old bakery: an upright sign with lamps round its edge. */
function bakery(k: Kit) { const [p, l] = face(k, [-1697.1, -2496.4, -1690, -2482.9], 6.53); blade(p, 'BAKERY', { z: l / 2 - 1.6, y: 4, h: 5.6, d: 1.25, body: 0x23262a, css: '#23262a', color: '#f3ead2', edge: 0xc9a24a }); }

/** The Belmont Theatre of 1925: eight twisted columns between two pavilions of brick with baroque window frames, a balustrade and urns over all. */
function theatre(k: Kit) {
  const CREAM = 0xd6cab0, PALE_ = 0xe0d6be, BR = 0x86684f, [p, l] = face(k, [-1644, -2176, -1686.7, -2175.1], 6.03), S = p.draw, W = 35, m = l / 2 - W / 2 - 0.2, end = 6.6, C = W - end * 2, n = 9, w = C / n;
  p.box(-0.36, 10.2, m, 0.8, 11.4, W, BR, M.BRICK); S.box(0.16, 5.15, m, 0.4, 0.7, W + 0.1, CREAM, CUT, 'k'); S.box(0.24, 5.6, m, 0.56, 0.22, W + 0.2, PALE_, CUT, 'k');
  // The hall of columns: small arches below, tall windows, lattice with a roundel over them.
  sheet(S, m - C / 2, m + C / 2, 5.6, 14.3, 0xb7ab90, CUT, 0.07); sheet(S, m - W / 2, m + W / 2, 3.7, 4.9, 0xa89c83, CUT, 0.07);
  const lattice: Draw = (c, A, H) => { box(c, 0, 0, A, H, '#cfc3a8'); c.fillStyle = '#a89b80'; const s = A / 9; for (let i = 0; i < 9; i++) for (let j = 0; j * s < H; j++) c.fillRect(i * s + s * 0.25, j * s + s * 0.25, s * 0.5, s * 0.5); c.fillStyle = '#d8cdb4'; c.beginPath(); c.arc(A / 2, H * 0.56, A * 0.33, 0, 7); c.fill(); c.strokeStyle = '#857a62'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#978b71'; c.beginPath(); c.arc(A / 2, H * 0.5, A * 0.12, 0, 7); c.fill(); c.beginPath(); c.ellipse(A / 2, H * 0.68, A * 0.18, A * 0.12, 0, Math.PI, 0); c.fill(); };
  for (let i = 0; i < n; i++) { const z = m + C / 2 - w * (i + 0.5); win(S, 0.08, 6, z, 1.05, 1.5, { cols: 1, rows: 1, arch: true, sill: false, surround: 0.12, trim: PALE_, frame: 0x5a5244, lit: lit(i) }); win(S, 0.08, 7.95, z, w - 0.85, 3.3, { cols: 2, rows: 4, frame: 0x4a453c, trim: PALE_, lit: lit(i * 5 + 1) }); p.board(w - 0.7, 2.5, lattice, 0.1, 12.75, z, { px: 48, key: 'lattice' }); }
  for (let i = 1; i < n; i++) {
    const z = m + C / 2 - w * i, x = 0.52, pts = Array.from({ length: 19 }, (_, j) => { const a = j * 1.05; return [x + Math.cos(a) * 0.075, 7.9 + j * 0.31, z + Math.sin(a) * 0.075]; });
    S.box(x, 6.6, z, 0.74, 1.8, 0.74, CREAM, CUT, 'b'); S.box(x, 7.6, z, 0.86, 0.22, 0.86, PALE_, CUT); S.tube(pts, pts.map(() => 0.33), 7, CREAM, CUT);
  }
  S.box(0.42, 14.6, m, 0.9, 0.6, W + 0.4, CREAM, CUT); for (let i = 0; i < 48; i++) S.box(0.9, 15, m + W / 2 - ((i + 0.5) * W) / 48, 0.24, 0.24, 0.3, CREAM); S.box(0.55, 15.25, m, 1.25, 0.26, W + 0.9, PALE_, CUT);
  for (let i = 0; i <= n; i++) { const z = m + C / 2 - w * i; S.box(0.4, 14, z, 0.78, 0.7, 0.8, CREAM, CUT); }
  // Balustrade and urns.
  S.box(0.3, 15.55, m, 0.5, 0.34, W + 0.2, CREAM, CUT); S.box(0.3, 16.75, m, 0.5, 0.2, W + 0.2, PALE_, CUT); S.box(-0.1, 16.1, m, 0.14, 1, W, 0x9b8e74, CUT);
  for (let i = 0; i < 60; i++) { const z = m + W / 2 - ((i + 0.5) * W) / 60; S.box(0.3, 16.18, z, 0.18, 1, 0.2, CREAM, 0, 'tb'); }
  const urn = (z: number, h = 1.9) => { S.box(0.3, 16.35, z, 0.66, 1.3, 0.8, CREAM, CUT); const y = 16.95, q = h / 1.9; S.tube([[0.3, y, z], [0.3, y + 0.25 * q, z], [0.3, y + 0.6 * q, z], [0.3, y + 0.95 * q, z], [0.3, y + 1.15 * q, z], [0.3, y + 1.6 * q, z], [0.3, y + 1.9 * q, z]], [0.3, 0.16, 0.36, 0.3, 0.16, 0.22, 0.05], 7, CREAM, CUT); };
  for (let i = 0; i <= n; i += 1) if (i % 2 === 1 || i === 0 || i === n) urn(m + C / 2 - w * i); for (const s of [1, -1]) { urn(m + s * (W / 2 - 0.5)); urn(m + s * (W / 2 - 1.5), 2.3); }
  // Pavilions: brick between corners of cut stone, a frame like an altar, an oval shield over it.
  const shield: Draw = (c, A, H) => { c.clearRect(0, 0, A, H); const o = (rx: number, ry: number, f: string) => { c.fillStyle = f; c.beginPath(); c.ellipse(A / 2, H / 2, A * rx, H * ry, 0, 0, 7); c.fill(); }; c.fillStyle = '#d6cab0'; for (let i = 0; i < 12; i++) { const a = i * 0.5236; c.beginPath(); c.arc(A / 2 + Math.cos(a) * A * 0.36, H / 2 + Math.sin(a) * H * 0.39, A * 0.13, 0, 7); c.fill(); } o(0.38, 0.4, '#d6cab0'); o(0.29, 0.33, '#8f8267'); o(0.24, 0.28, '#cdc1a6'); c.strokeStyle = '#8f8267'; c.lineWidth = 4; for (let i = -2; i < 3; i++) { c.beginPath(); c.ellipse(A / 2, H / 2 + i * H * 0.09, A * 0.17, H * 0.03, 0, 0, Math.PI); c.stroke(); } };
  for (const s of [1, -1]) {
    const z = m + s * (W / 2 - end / 2);
    for (const e of [1, -1]) for (let i = 0; i < 12; i++) S.box(0.07, 5.98 + i * 0.7, z + e * (end / 2 - (i % 2 ? 0.45 : 0.32)), 0.16, 0.66, i % 2 ? 0.9 : 0.64, PALE_, CUT, 'k');
    S.box(0.42, 5.75, z, 0.86, 0.5, 4.3, CREAM, CUT); S.box(0.3, 5.35, z, 0.6, 0.4, 3.4, CREAM, CUT); sheet(S, z - 1.95, z + 1.95, 6, 11.2, CREAM, CUT, 0.09);
    win(S, 0.11, 6.4, z, 1.7, 3.9, { cols: 2, rows: 6, arch: true, sill: false, surround: 0.3, trim: PALE_, frame: 0x8a7e66, lit: true });
    for (const e of [1, -1]) { S.tube([[0.34, 6, z + e * 1.65], [0.34, 7.2, z + e * 1.65], [0.34, 8.6, z + e * 1.65], [0.34, 10.3, z + e * 1.65]], [0.22, 0.3, 0.2, 0.26], 6, CREAM, CUT); S.box(0.34, 10.5, z + e * 1.65, 0.6, 0.4, 0.66, PALE_, CUT); S.tube(Array.from({ length: 7 }, (_, i) => { const a = i * 0.75; return [0.4, 11.45 + Math.sin(a) * (0.55 - i * 0.06), z + e * (1.35 + Math.cos(a) * (0.55 - i * 0.06))]; }), [0.14, 0.14, 0.14, 0.14, 0.13, 0.12, 0.1], 5, PALE_, CUT); }
    S.box(0.4, 10.85, z, 0.8, 0.3, 4.3, PALE_, CUT); S.box(0.3, 11.5, z, 0.5, 1, 1.3, CREAM, CUT); S.quad([0.56, 11.95, z + 0.95], [0.56, 11.95, z - 0.95], [0.56, 12.65, z], [0.56, 12.65, z], PALE_, CUT, true);
    p.board(1.9, 2.3, shield, 0.14, 13.25, z, { px: 60, key: 'shield', cut: true });
  }
}
