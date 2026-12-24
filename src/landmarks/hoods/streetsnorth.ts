import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { cornerTurret } from './parts';
import { bay } from '../exteriors/townhouses';
import { pitched, stage } from '../exteriors/roofs';
import { canopy, cornice, win } from '../exteriors/facade';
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
  group(g, 'clark3264', -180, -2392, 240, rosettes);
  group(g, 'halsted3356', 38, -2607, 240, painted);
  group(g, 'clark2531', 648, -985, 240, deming);
  group(g, 'belmont1138', -673, -2216, 220, hardware);
  group(g, 'lincoln3035', -1205, -1884, 220, rugs);
  group(g, 'lincoln2575', -272, -975, 200, diner);
  group(g, 'diversey601', 518, -1405, 240, pairs);
  group(g, 'clark2701', 484, -1280, 220, keys);
  group(g, 'lincoln3248', -1640, -2320, 200, gabled);
  group(g, 'broadway3121', 476, -2052, 240, medallion);
  group(g, 'ivanhoe', 148, -1856, 280, ivanhoe);
  group(g, 'belmont1362', -1134, -2212, 260, belport);
  group(g, 'belmont800', 45, -2236, 240, brackets);
  group(g, 'broadwaybelmont', 447, -2208, 280, turrets);
  group(g, 'clark3301', -168, -2430, 240, greenbay);
  group(g, 'halsted3441', 58, -2764, 220, olive);
  group(g, 'clark2754', 405, -1394, 240, blocks);
  group(g, 'broadway3108', 458, -2000, 200, gable3108);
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

/** A bay that the map has in its outline: metal or brick on all its sides, windows in every storey, painted panels between them and a cornice. */
function metalBay(k: Kit, pts: number[][], y: number, o: { y0: number; floors: number; unit: number; skin: number; trim: number; code?: number; panel?: Draw; key?: string; top?: number; frame?: number }) {
  const { y0, floors, unit, skin, trim, code = 0, panel, key, top = 0.9, frame = 0x2c2a28 } = o, end = y0 + floors * unit;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p, l] = face(k, [pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]], y), S = p.draw, w = Math.min(1.5, l - 0.42);
    sheet(S, -l / 2 - 0.02, l / 2 + 0.02, y0 - 0.3, end + top * 0.3, skin, code); S.box(0.16, y0 - 0.2, 0, 0.32, 0.24, l + 0.16, trim, CUT); S.box(0.14, end + top * 0.4, 0, 0.28, top * 0.9, l + 0.14, skin, 0, 'k'); S.box(0.28, end + top * 0.92, 0, 0.6, 0.2, l + 0.4, trim, CUT);
    for (let f = 0; f < floors; f++) { const v = y0 + f * unit; if (w > 0.4) win(S, 0.07, v + 0.95, 0, w, unit - 1.35, { cols: 1, rows: 2, frame, sill: false, trim, lit: lit(i * 3 + f + l * 9) }); S.box(0.1, v + 0.86, 0, 0.16, 0.12, l + 0.06, trim, 0, 'k'); if (panel && l > 0.8) p.board(l - 0.12, 0.68, panel, 0.085, v + 0.42, 0, { px: 60, key: `${key}${Math.round(l * 4)}` }); }
    if (l > 0.9) for (const s of [1, -1]) S.box(0.09, y0 + (floors * unit) / 2 + 0.4, s * (l / 2 - 0.08), 0.1, floors * unit - 0.8, 0.14, trim, 0, 'k');
  }
}

/** 3264 North Clark with its cream bays, and the green copper one of the narrow house next to it. */
function rosettes(k: Kit) {
  const panel: Draw = (c, W, H) => { box(c, 0, 0, W, H, '#d8c79d'); c.fillStyle = '#9b4036'; const n = Math.max(1, Math.round(W / H / 0.85)); for (let i = 0; i < n; i++) { const x = (W * (i + 0.5)) / n; c.beginPath(); c.arc(x, H * 0.5, H * 0.24, 0, 7); c.fill(); c.fillStyle = '#ead9b0'; c.beginPath(); c.arc(x, H * 0.5, H * 0.1, 0, 7); c.fill(); c.fillStyle = '#9b4036'; } c.fillRect(0, H * 0.06, W, H * 0.07); c.fillRect(0, H * 0.87, W, H * 0.07); };
  const o = { y0: 4.7, floors: 3, unit: 3.6, skin: 0xcdb98c, trim: 0xe0d2ab, panel, key: 'ros' };
  for (const q of [[[-171.5, -2387.6], [-171.3, -2389.3], [-172.1, -2390.8], [-173.4, -2391.1]], [[-173.7, -2391.6], [-173.4, -2393], [-174, -2394.2], [-175.7, -2394.7]], [[-178.8, -2400.2], [-178.4, -2401.5], [-179.3, -2403.1], [-180.8, -2403.2]], [[-182.3, -2405.8], [-182.1, -2407.2], [-182.4, -2408.3], [-183.7, -2408.7], [-184.4, -2408.4], [-185, -2407.5]], [[-189, -2407.4], [-189.9, -2408.5], [-191.6, -2408.3], [-192.4, -2407.3]], [[-196.3, -2407.3], [-197.2, -2408.2], [-198.7, -2408.3], [-199.5, -2407.2]]]) metalBay(k, q, 8.47, o);
  const green: Draw = (c, W, H) => { box(c, 0, 0, W, H, '#557f70'); c.strokeStyle = '#86ab9b'; c.lineWidth = 4; c.strokeRect(W * 0.08, H * 0.16, W * 0.84, H * 0.68); c.beginPath(); c.arc(W / 2, H / 2, H * 0.2, 0, 7); c.stroke(); };
  metalBay(k, [[-167.6, -2382.9], [-168.9, -2385.1]], 8.2, { y0: 4.5, floors: 2, unit: 3.6, skin: 0x557f70, trim: 0x6f9a89, panel: green, key: 'gr', top: 1.3 });
}

/** The corner of Halsted and Roscoe: pressed metal in dark blue with gold and red. */
function painted(k: Kit) {
  const panel: Draw = (c, W, H) => { box(c, 0, 0, W, H, '#24364a'); c.fillStyle = '#c79a45'; c.fillRect(0, 0, W, H * 0.08); c.fillRect(0, H * 0.92, W, H * 0.08); c.strokeStyle = '#c79a45'; c.lineWidth = 3; c.beginPath(); c.ellipse(W / 2, H / 2, W * 0.24, H * 0.26, 0, 0, 7); c.stroke(); c.fillStyle = '#a5463a'; c.beginPath(); c.ellipse(W / 2, H / 2, W * 0.13, H * 0.15, 0, 0, 7); c.fill(); c.strokeStyle = '#5d8a86'; for (const s of [1, -1]) { c.beginPath(); c.arc(W / 2 + s * W * 0.34, H / 2, H * 0.17, 0, 7); c.stroke(); } };
  const o = { y0: 4.6, floors: 2, unit: 3.45, skin: 0x2b4054, trim: 0x94773f, panel, key: 'pm', top: 1.2, frame: 0x6f3a33 };
  metalBay(k, [[42.2, -2611.2], [43.2, -2612.2], [43.1, -2613.8], [42, -2614.9], [40.2, -2615], [38.8, -2613.6]], 5.04, o); metalBay(k, [[42, -2598.8], [43.3, -2598.9], [43.3, -2603.1], [42.3, -2603.2]], 5.04, o);
  // A slate cap on the bay at the corner.
  const p = k.at(41.4, -2613.4, 0, 5.04); stage(p.draw, 0, 0, 12.75, 14.9, 2.3, 0.1, 8, 0x3b4046, M.SHINGLE);
}

/** 2531 North Clark: brick bays with a white frieze that rises over the edge of the roof, red tiles behind. */
function deming(k: Kit) {
  const swag: Draw = (c, W, H) => { box(c, 0, 0, W, H, '#e8e2d3'); c.strokeStyle = '#a99f8a'; c.lineWidth = 3; c.beginPath(); c.moveTo(W * 0.12, H * 0.3); c.quadraticCurveTo(W / 2, H * 0.95, W * 0.88, H * 0.3); c.stroke(); };
  for (const q of [[[641.6, -978.6], [643.9, -977.8], [645.4, -978.5], [646.4, -980]], [[651, -982.1], [652.8, -981.8], [654.3, -982.7], [655.1, -984.1]]]) {
    metalBay(k, q, 7.7, { y0: 4.7, floors: 2, unit: 3.2, skin: 0x86524a, trim: 0xe0d8c4, code: M.BRICK, top: 0.5 });
    for (let i = 0; i + 1 < q.length; i++) { const [p, l] = face(k, [q[i][0], q[i][1], q[i + 1][0], q[i + 1][1]], 7.7); p.draw.box(0.06, 12.4, 0, 0.3, 1.1, l + 0.1, 0xe8e2d3, CUT); p.draw.box(0.14, 13, 0, 0.5, 0.18, l + 0.3, 0xe8e2d3, CUT); if (l > 1) p.board(l - 0.1, 0.8, swag, 0.225, 12.4, 0, { px: 48, key: `sw${Math.round(l * 4)}` }); }
  }
  const [p, l] = face(k, [634.3, -995.8, 641.6, -978.6], 7.7), S = p.draw; cornice(S, 0.05, 11.3, 0, l, 0.6, 0.6, 0xe0d8c4, { step: 0.7, ends: 0.1 }); S.quad([0.3, 11.95, l / 2], [0.3, 11.95, -l / 2], [-3.4, 14.2, -l / 2], [-3.4, 14.2, l / 2], 0x9a4a3c, M.SHINGLE, true); S.box(0.1, 4.45, 0, 0.26, 0.4, l + 0.1, 0xe0d8c4, CUT, 'k');
}

/** 1138 West Belmont: a parapet with balustrades between brick piers, and next to it a shop in blue and white metal with an upright sign on the roof. */
function hardware(k: Kit) {
  const TAN = 0xb8a37b, CREAM = 0xd3c7a6, [p, l] = face(k, [-690.7, -2215.8, -655.4, -2216.3], 6.83), S = p.draw, W = 24, m = -l / 2 + W / 2;
  sheet(S, m - W / 2, m + W / 2, 4.1, 6.95, TAN, M.BRICK); for (const y of [4.35, 5.7]) S.box(0.09, y, m, 0.18, 0.12, W, CREAM, CUT, 'k'); S.box(0, 7.02, m, 0.46, 0.16, W, CREAM, CUT);
  for (const z of [m + W / 2 - 0.45, m + W / 2 - 7.2, m + 1.4, m, m - W / 2 + 5.4, m - W / 2 + 0.45]) S.box(0.1, 5.9, z, 0.34, 2.9, 0.8, TAN, M.BRICK, 'k');
  for (const [z, w] of [[m + W / 2 - 3.8, 5], [m + 4, 3.6], [m - 4, 5.6]]) { S.box(0.07, 6.3, z, 0.08, 0.85, w, 0x4b4335, 0, 'k'); for (let i = 0, n = Math.round(w / 0.42); i < n; i++) S.box(0.13, 6.3, z - w / 2 + (w * (i + 0.5)) / n, 0.14, 0.85, 0.17, CREAM, CUT, 'ktb'); S.box(0.13, 5.82, z, 0.2, 0.1, w + 0.1, CREAM, CUT, 'k'); S.box(0.13, 6.78, z, 0.2, 0.1, w + 0.1, CREAM, CUT, 'k'); }
  p.board(1.5, 0.5, (c, A, H) => { box(c, 0, 0, A, H, '#d3c7a6'); write(c, '1921', A / 2, H / 2, A * 0.7, H * 0.66, '#6d6049', { font: SERIF }); }, 0.12, 5.2, m + 0.7 + 5.5, { px: 60 });
  const n = l - W, z = l / 2 - n / 2; for (let i = 0; i < 6; i++) S.box(0.14, 4.35 + i * 0.4, z, 0.28 + (i % 2) * 0.06, 0.4, n - 0.1, i % 2 ? 0xe6e8ea : 0x3f6ea6, 0, 'k');
  const post = z + 1.6; S.box(-1, 9.6, post, 0.14, 5.6, 0.14, 0x3a3c3e); for (const e of [2.4, -2.4]) S.beam([-1, 7, post + e * 0.6], [-1, 11, post], 0.07, 0x3a3c3e);
  S.box(-1, 9.4, post, 1.1, 4.6, 0.34, 0xa8322c); for (const s of [1, -1]) p.board(1.1, 4.6, (c, A, H) => { box(c, 0, 0, A, H, '#a8322c'); 'HARDWARE'.split('').forEach((t, i) => write(c, t, A / 2, (H * (i + 0.5)) / 8, A * 0.6, (H / 8) * 0.74, '#f4ead6', { lit: true })); }, -1, 9.4, post + s * 0.185, { a: (-s * Math.PI) / 2, key: 'hw', px: 56 });
}

/** 3029 to 3037 North Lincoln: one green awning along the whole row and a round sign over it. */
function rugs(k: Kit) {
  const [q, w] = face(k, [-1224.3, -1891.4, -1207.8, -1875.7], 6.66), S = q.draw;
  canopy(q, 0.05, 0, w - 0.4, 3.1, 1.1, 1.5, 0x24503f, 0.45); q.board(9, 0.42, (c, W, H) => { box(c, 0, 0, W, H, '#24503f'); write(c, 'IMPORTED RUGS  ·  EST. 1938', W / 2, H / 2, W * 0.95, H * 0.74, '#efe6cd', { font: SERIF, weight: 700 }); }, 1.57, 2.88, 0, { px: 56 });
  sheet(S, -w / 2, w / 2, 4.1, 7.5, 0x744236, M.BRICK); for (const [i, [z, b]] of bays(w, 6, 0.4).entries()) win(S, 0.07, 4.9, z, b - (i % 2 ? 2 : 1.1), 2, { cols: i % 2 ? 2 : 3, rows: 2, trim: 0xd8ccb0, frame: 0x24403a, head: 0.2, lit: lit(i) });
  S.quad([0.5, 7.5, w / 2], [0.5, 7.5, -w / 2], [0.06, 9.25, -w / 2], [0.06, 9.25, w / 2], 0x4b5f54, M.SHINGLE); S.box(0.26, 7.45, 0, 0.54, 0.14, w, 0xcfc4a8, CUT); for (const s of [1, -1]) S.quad([0.5, 7.5, (s * w) / 2], [0.06, 9.25, (s * w) / 2], [0.06, 9.25, (s * w) / 2], [0.04, 7.5, (s * w) / 2], 0x744236, 0, true);
  const z = -2.2; S.box(0.9, 7.2, z, 0.16, 3, 0.16, 0x3a3c3e); S.beam([0, 6.4, z], [0.9, 6.4, z], 0.1, 0x3a3c3e); for (const s of [1, -1]) q.board(2, 2, (c, W, H) => { c.clearRect(0, 0, W, H); const o = (r: number, f: string) => { c.fillStyle = f; c.beginPath(); c.arc(W / 2, H / 2, W * r, 0, 7); c.fill(); }; o(0.48, '#e8d9b0'); o(0.42, '#8f2f2a'); o(0.3, '#e8d9b0'); write(c, 'RUGS', W / 2, H / 2, W * 0.5, H * 0.2, '#8f2f2a'); }, 0.9, 8.6, z + s * 0.09, { a: (-s * Math.PI) / 2, key: 'rug', px: 56, cut: true });
}

/** The diner at the crossing of three streets. */
function diner(k: Kit) {
  const [p, l] = face(k, [-281.7, -987, -258.5, -964.9], 6.3); const S = p.draw; canopy(p, 0.05, l / 2 - 5.2, 8, 2.9, 0.8, 1.2, 0x2f6fa5, 0.3);
  p.board(6.4, 0.9, (c, W, H) => { box(c, 0, 0, W, H, '#262a30'); write(c, 'DINER  ·  OPEN EARLY', W / 2, H / 2, W * 0.9, H * 0.56, '#f0eee6', { lit: true }); }, 0.12, 4.1, -l / 2 + 6, { px: 56 }); S.box(0.05, 4.1, -l / 2 + 6, 0.1, 1, 6.5, 0x262a30, 0, 'k');
  blade(p, 'DINER', { z: -l / 2 + 1.2, y: 3.1, h: 2.9, d: 0.75, body: 0x2f6fa5, css: '#2f6fa5', color: '#f4f2ea' });
}

/** 601 West Diversey: a floor of brown stone, round windows in pairs at the top, a cornice and pieces of balustrade over it. */
function pairs(k: Kit) {
  const BR = 0xb0915f, LIME = 0xc6b99b, BROWN = 0x5a3a33;
  for (const [q, n] of [[[522.4, -1414.9, 509.8, -1414.5], 3], [[523.7, -1374, 522.4, -1414.9], 9], [[509.8, -1414.5, 510.2, -1404], 2]] as [AB, number][]) {
    const [p, l] = face(k, q, 5.58), S = p.draw;
    sheet(S, -l / 2, l / 2, 13.5, 17.6, BR, M.BRICK); S.box(0.1, 13.5, 0, 0.24, 0.26, l + 0.1, LIME, CUT, 'k'); S.box(0.1, 4.55, 0, 0.28, 0.4, l + 0.1, LIME, CUT, 'k');
    for (const [i, [z]] of bays(l, n, 0.7).entries()) for (const e of [0.62, -0.62]) win(S, 0.07, 14, z + e, 0.86, 2.2, { cols: 1, rows: 2, arch: true, surround: 0.17, trim: 0xa38452, frame: 0x3b2d26, lit: lit(i * 2 + e) });
    cornice(S, 0.05, 17, 0, l, 0.6, 0.55, LIME, { step: 0.55, code: CUT, ends: 0.1 }); S.box(0, 17.72, 0, 0.34, 0.3, l, LIME, CUT);
    for (const [z, w] of bays(l, n, 0.7)) { const m = Math.min(2.4, w * 0.7); for (let i = 0; i < 6; i++) S.box(0, 18.15, z - m / 2 + (m * (i + 0.5)) / 6, 0.16, 0.6, 0.18, LIME, 0, 'tb'); S.box(0, 18.5, z, 0.3, 0.16, m + 0.3, LIME, CUT); for (const s of [1, -1]) S.box(0, 18.2, z + s * (m / 2 + 0.25), 0.36, 0.9, 0.44, LIME, CUT); }
    for (const [z, w] of bays(l, n * 2, 0.3).slice(0, l > 20 ? 4 : 99)) S.box(0.08, 2.1, z + w / 2, 0.2, 4.4, 0.5, BROWN, STONE, 'k');
  }
}

/** 2701 North Clark: a stone band over the shops and a long label moulding under the roof. */
function keys(k: Kit) {
  const LIME = 0xe2dccb;
  for (const q of [[475.5, -1283.8, 481, -1271.1], [481, -1271.1, 508, -1282.8]] as AB[]) {
    const [p, l] = face(k, q, 7.1), S = p.draw; S.box(0.1, 4.2, 0, 0.26, 0.36, l + 0.1, LIME, CUT, 'k'); S.box(0.06, 11.95, 0, 0.36, 0.2, l + 0.1, LIME, CUT);
    S.box(0.1, 11.4, 0, 0.2, 0.14, l - 2.4, LIME, CUT, 'k'); for (const s of [1, -1]) S.box(0.1, 11.2, s * (l / 2 - 1.2), 0.2, 0.5, 0.14, LIME, CUT, 'k');
  }
}

/** 3248 North Lincoln: cream blocks, a stepped gable with a roundel, two narrow niches, a carved line over the shop. */
function gabled(k: Kit) {
  const [p, l] = face(k, [-1630.5, -2325, -1633.9, -2331.8], 6.36), S = p.draw, Y0 = 3.95, CLAY = 0xcfbd96;
  // The outline of the gable from the reader's left to the right, in metres from the middle.
  const top: [number, number][] = [[l / 2, 8.3], [l / 2 - 0.75, 8.3], [l / 2 - 0.75, 8], [l / 2 - 1.7, 8], [l / 2 - 1.7, 8.35], [0.45, 9.05], [0.45, 9.25], [-0.45, 9.25], [-0.45, 9.05], [1.7 - l / 2, 8.35], [1.7 - l / 2, 8], [0.75 - l / 2, 8], [0.75 - l / 2, 8.3], [-l / 2, 8.3]];
  for (let i = 0; i + 1 < top.length; i++) { const [a, ya] = top[i], [b, yb] = top[i + 1]; if (a - b > 0.01) { S.quad([0.05, 7.4, a], [0.05, 7.4, b], [0.05, yb, b], [0.05, ya, a], CLAY, STONE); S.quad([-0.25, 7.4, b], [-0.25, 7.4, a], [-0.25, ya, a], [-0.25, yb, b], CLAY, STONE); S.quad([0.16, ya, a], [0.16, yb, b], [-0.3, yb + 0.1, b], [-0.3, ya + 0.1, a], 0xdccba4, CUT, true); S.quad([0.16, ya - 0.14, a], [0.16, yb - 0.14, b], [0.16, yb, b], [0.16, ya, a], 0xdccba4, CUT, true); } }
  sheet(S, -l / 2, l / 2, Y0, 7.42, CLAY); win(S, 0.07, 5.25, 0, 3.2, 1.5, { cols: 4, rows: 2, frame: 0x2f2a26, trim: 0xdccba4, sill: true, lit: true }); S.box(0.1, 5.02, 0, 0.18, 0.12, l, 0xb7a67f, CUT, 'k'); S.box(0.1, 7.35, 0, 0.18, 0.14, l, 0xb7a67f, CUT, 'k'); S.box(0.1, Y0 + 0.06, 0, 0.24, 0.2, l + 0.05, 0xdccba4, CUT, 'k');
  p.board(4, 0.56, (c, W, H) => { box(c, 0, 0, W, H, '#cbb98f'); c.strokeStyle = '#8f7f5c'; c.lineWidth = 3; c.strokeRect(3, 3, W - 6, H - 6); write(c, 'SCHMIDT & SON', W / 2, H / 2, W * 0.8, H * 0.52, '#7d6d4c', { font: SERIF, weight: 700 }); }, 0.07, 4.55, 0, { px: 60 });
  const niche: Draw = (c, W, H) => { box(c, 0, 0, W, H, '#cdbb94'); c.fillStyle = '#9d8d68'; c.beginPath(); c.moveTo(W * 0.2, H); c.lineTo(W * 0.2, H * 0.3); c.quadraticCurveTo(W * 0.24, H * 0.12, W / 2, H * 0.03); c.quadraticCurveTo(W * 0.76, H * 0.12, W * 0.8, H * 0.3); c.lineTo(W * 0.8, H); c.fill(); c.strokeStyle = '#d9c9a3'; c.lineWidth = 4; for (const y of [0.42, 0.68]) { c.beginPath(); c.moveTo(W * 0.2, H * y); c.quadraticCurveTo(W / 2, H * (y - 0.18), W * 0.8, H * y); c.stroke(); } };
  const round: Draw = (c, W, H) => { c.clearRect(0, 0, W, H); for (const [r, f] of [[0.48, '#b5a47c'], [0.38, '#d9c9a3'], [0.3, '#8d7d5a']] as const) { c.fillStyle = f; c.beginPath(); c.arc(W / 2, H / 2, W * r, 0, 7); c.fill(); } c.strokeStyle = '#d9c9a3'; c.lineWidth = W * 0.07; for (let i = 0; i < 3; i++) { const a = i * 2.094; c.beginPath(); c.arc(W / 2 + Math.cos(a) * W * 0.12, H / 2 + Math.sin(a) * H * 0.12, W * 0.11, a, a + 3); c.stroke(); } };
  for (const s of [1, -1]) { p.board(0.7, 1.75, niche, 0.075, 6.2, s * (l / 2 - 0.95), { px: 60, key: 'niche' }); p.board(0.5, 0.5, round, 0.08, 4.55, s * (l / 2 - 0.85), { px: 60, key: 'knot', cut: true }); p.board(0.44, 0.55, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#9d8d68'; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, H * 0.6); c.quadraticCurveTo(W * 0.8, H * 0.9, W / 2, H); c.quadraticCurveTo(W * 0.2, H * 0.9, 0, H * 0.6); c.fill(); }, 0.08, 7.75, s * (l / 2 - 1.2), { px: 60, key: 'arms', cut: true }); }
  p.board(0.84, 0.84, round, 0.08, 8.2, 0, { px: 60, key: 'knot2', cut: true });
}

/** 3121 North Broadway: white piers from the second floor to the roof, green panels with a dark medallion. */
function medallion(k: Kit) {
  const W = 0xe2e0d8, [p, l] = face(k, [478.1, -2067, 478.9, -2037], 4.88), S = p.draw, n = 11, b = bays(l, n, 1.6); sheet(S, -l / 2, l / 2, 3.7, 12.3, W, CUT);
  const m: Draw = (c, A, H) => { box(c, 0, 0, A, H, '#9cc4a8'); c.fillStyle = '#3e5a4a'; c.beginPath(); c.arc(A / 2, H / 2, H * 0.3, 0, 7); c.fill(); c.strokeStyle = '#cfe0d2'; c.lineWidth = 3; c.beginPath(); c.arc(A / 2, H / 2, H * 0.2, 0, 7); c.stroke(); };
  for (const [i, [z, w]] of b.entries()) for (let f = 0; f < 3; f++) { const y = 4.3 + f * 2.7; win(S, 0.07, y, z, w - 0.75, 1.75, { cols: 2, rows: 2, sill: false, frame: 0x2e2826, lit: lit(i * 3 + f) }); if (f) p.board(w - 0.75, 0.66, m, 0.08, y - 0.45, z, { px: 56, key: 'med' }); }
  for (let i = 0; i <= n; i++) S.box(0.16, 8.3, l / 2 - 1.6 - ((l - 3.2) * i) / n, 0.28, 8.4, 0.62, W, CUT, 'k'); S.box(0.1, 3.85, 0, 0.3, 0.4, l, W, CUT, 'k'); S.box(0.04, 12.4, 0, 0.44, 0.2, l + 0.1, W, CUT);
}

/** The Ivanhoe, 1920: walls of old brick with towers and battlements along Clark, a timbered bay over a wide arch, and the round plaster front of the shop. */
function ivanhoe(k: Kit) {
  const Y = 7.1, BR = 0x93775a, DARK_ = 0x7a4a3c, STONE_ = 0xc2b79f, WOOD = 0x3a2c25, PLASTER = 0xd9d2c2, [p, l] = face(k, [164.1, -1832.3, 143.2, -1866.2], Y), S = p.draw;
  const teeth = (z0: number, z1: number, y: number) => { const n = Math.max(1, Math.round((z1 - z0) / 1.1)), s = (z1 - z0) / n; for (let i = 0; i < n; i++) { S.box(-0.05, y + 0.3, z0 + s * (i + 0.5), 0.62, 0.6, s * 0.56, BR, M.BRICK, 'b'); S.box(-0.05, y + 0.64, z0 + s * (i + 0.5), 0.72, 0.1, s * 0.62, DARK_, M.BRICK); } };
  const wall = (z0: number, z1: number, h: number, x = 0.1) => { p.box(x - 0.3, h / 2, (z0 + z1) / 2, 0.6, h, z1 - z0, BR, M.BRICK); S.box(x - 0.28, h + 0.05, (z0 + z1) / 2, 0.7, 0.12, z1 - z0 + 0.05, DARK_, M.BRICK); };
  const quoin = (z: number, h: number, x: number) => { for (let i = 0; i * 0.55 < h - 0.3; i++) S.box(x, 0.3 + i * 0.55, z, 0.1, 0.46, i % 2 ? 0.7 : 0.42, STONE_, STONE, 'k'); };
  const door = (z: number, w: number, h: number, x: number, shut = false) => { win(S, x, 0.05, z, w, h, { cols: 2, rows: 3, arch: true, surround: 0.28, trim: STONE_, frame: WOOD, sill: false, glass: shut ? WOOD : 0x2c353b }); if (shut) for (let i = 0; i < 3; i++) S.box(x + 0.06, h * 0.45, z - w / 3 + (i * w) / 3, 0.05, h * 0.86, 0.04, 0x241b17); };
  const slit = (z: number, y: number, w: number, h: number, x: number) => { S.box(x, y + h / 2, z, 0.1, h + 0.4, w + 0.44, STONE_, STONE, 'k'); S.box(x + 0.05, y + h / 2, z, 0.06, h, w, WOOD, M.BOARDS, 'k'); };
  wall(16.6, l / 2, 7.6, 0.5); teeth(16.6, l / 2, 7.65); quoin(16.85, 7.4, 0.52); slit(18.3, 4.6, 0.6, 1.3, 0.52); door(18.2, 1.3, 2.7, 0.51);
  // Low wing with a timbered wall under a pent roof.
  wall(8, 16.6, 5.3); S.box(0.16, 3.6, 12.3, 0.16, 2, 8.4, PLASTER, 0, 'k'); for (let i = 0; i <= 8; i++) S.box(0.26, 3.6, 8.2 + i * 1.02, 0.12, 2.1, 0.17, WOOD, M.BOARDS, 'k'); for (const y of [2.6, 4.65]) S.box(0.27, y, 12.3, 0.14, 0.2, 8.5, WOOD, M.BOARDS, 'k');
  for (const i of [1, 2, 5, 6]) win(S, 0.27, 2.85, 8.2 + (i + 0.5) * 1.02, 0.78, 1.6, { cols: 2, rows: 3, frame: WOOD, sill: false, lit: true }); S.quad([0.95, 4.6, 16.6], [0.95, 4.6, 8], [-0.2, 5.9, 8], [-0.2, 5.9, 16.6], 0x4a4038, M.SHINGLE, true);
  wall(4.4, 8, 8, 0.45); teeth(4.4, 8, 8.05); quoin(4.65, 7.8, 0.47); quoin(7.75, 7.8, 0.47); slit(6.2, 5.2, 0.7, 1.4, 0.47); slit(6.2, 2, 0.6, 1.2, 0.47);
  // The timbered bay over the arch with the stone of 1920.
  wall(-0.9, 4.4, 7.4); { const z = 1.75, w = 4.6; S.quad([0.13, 0.05, z + w / 2], [0.13, 0.05, z - w / 2], [0.13, 2.3, z - w / 2], [0.13, 2.3, z + w / 2], PLASTER); for (let i = 0; i < 12; i++) { const a = (Math.PI * i) / 12, b = (Math.PI * (i + 1)) / 12, q = (t: number, r: number, x: number) => [x, 2.3 + Math.sin(t) * r * 0.42, z + Math.cos(t) * r]; S.quad([0.13, 2.3, z], q(a, w / 2, 0.13), q(b, w / 2, 0.13), [0.13, 2.3, z], PLASTER, 0, true); S.quad(q(a, w / 2, 0.24), q(a, w / 2 + 0.55, 0.24), q(b, w / 2 + 0.55, 0.24), q(b, w / 2, 0.24), DARK_, M.BRICK, true); }
    for (const s of [1, -1]) for (let i = 0; i < 8; i++) { const a = (Math.PI * i) / 8, b = (Math.PI * (i + 1)) / 8, q = (t: number, r: number) => [0.2, 0.9 + Math.sin(t) * r * 0.8, z + s * 1.25 + Math.cos(t) * r]; S.quad(q(a, 0.85), q(a, 1.05), q(b, 1.05), q(b, 0.85), DARK_, M.BRICK, true); }
    p.board(1.1, 0.62, (c, W, H) => { box(c, 0, 0, W, H, '#b9b1a0'); write(c, 'IVANHOE', W / 2, H * 0.32, W * 0.8, H * 0.28, '#777064', { font: SERIF, weight: 600 }); write(c, '1920', W / 2, H * 0.7, W * 0.42, H * 0.26, '#777064', { font: SERIF, weight: 600 }); }, 0.16, 2.35, z, { px: 64 });
    S.box(0.3, 5.75, z, 0.4, 2.9, w, PLASTER, 0, 'k'); for (let i = 0; i <= 5; i++) S.box(0.53, 5.75, z - w / 2 + (w * i) / 5, 0.1, 3, 0.18, WOOD, M.BOARDS, 'k'); for (const y of [4.4, 6.4, 7.2]) S.box(0.53, y, z, 0.12, 0.2, w + 0.2, WOOD, M.BOARDS, 'k');
    for (const [a, b] of [[-2.2, -1.5], [0.6, 1.3], [-0.4, -1.2], [2.2, 1.5]]) S.beam([0.54, 4.5, z + a], [0.54, 6.3, z + b], 0.13, WOOD, M.BOARDS); for (let i = 0; i < 5; i++) { const m = z - w / 2 + (w * (i + 0.5)) / 5; for (const s of [1, -1]) S.beam([0.54, 6.5, m - s * 0.36], [0.54, 7.1, m + s * 0.36], 0.09, WOOD, M.BOARDS); }
    for (let i = 0; i < 5; i++) S.box(0.42, 4.15, z - w / 2 + (w * (i + 0.5)) / 5, 0.6, 0.45, 0.5, DARK_, M.BRICK); }
  // The long wall with shuttered windows, a table of corbels and an arched door.
  wall(-12.4, -0.9, 7.1); for (let i = 0; i < 16; i++) S.box(0.2, 4.35, -12 + i * 0.72, 0.24, 0.3, 0.3, DARK_, M.BRICK, 'k'); S.box(0.22, 4.58, -6.6, 0.28, 0.16, 11.2, DARK_, M.BRICK, 'k'); for (const z of [-2.6, -5.2, -7.8, -10.4]) { S.box(0.12, 5.6, z, 0.06, 1.3, 1, WOOD, M.BOARDS, 'k'); S.box(0.13, 6.35, z, 0.1, 0.24, 1.3, DARK_, M.BRICK, 'k'); } door(-6.4, 1.5, 2.8, 0.11, true); slit(-3.2, 1.3, 0.6, 0.9, 0.11); slit(-9.8, 1.3, 0.6, 0.9, 0.11);
  wall(-l / 2, -12.4, 7.7); S.box(0.13, 1.6, -17.6, 0.08, 3, 2.6, 0x24282a, M.CHAINLINK, 'k');
  // The round turret on its corbel.
  { const z = -13.6, q = 1.55; S.tube([[0.35, 3.6, z], [0.35, 4.6, z], [0.35, 5.1, z]], [0.25, q * 0.92, q], 12, DARK_, M.BRICK); stage(S, 0.35, z, 5.1, 8.5, q, q, 12, BR, M.BRICK, { cap: true }); for (const y of [7.1, 7.8]) stage(S, 0.35, z, y, y + 0.16, q + 0.08, q + 0.08, 12, DARK_, M.BRICK, { cap: true }); for (let i = 0; i < 9; i++) { const a = -2 + i * 0.5; p.frame(0.35 + Math.cos(a) * q, 0, z - Math.sin(a) * q, a); p.draw.box(-0.1, 8.85, 0, 0.34, 0.6, 0.46, BR, M.BRICK, 'b'); if (i === 4 || i === 1) win(p.draw, 0.03, 5.6, 0, 0.62, 1.2, { cols: 2, rows: 1, arch: true, surround: 0.12, trim: DARK_, frame: WOOD, sill: true }); } p.frame(); }
  // The new front: red blocks below, plaster above, white battlements, three arches.
  const R: [number, number][] = [[143.4, -1867.4], [142.6, -1868.2], [139.1, -1868.4], [139, -1871.4], [135.6, -1873], [131, -1873.7], [123.7, -1872.4], [121.2, -1870.8], [120.7, -1868.9]], GREIGE = 0xb5a999, WHITE = 0xe0dace;
  for (let i = 0; i + 1 < R.length; i++) {
    const [q, m] = face(k, [...R[i], ...R[i + 1]] as AB, Y), D = q.draw, arch = i === 3 || i === 4 || i === 5;
    q.box(-0.1, 3.95, 0, 0.4, 7.9, m + 0.1, GREIGE, CUT); sheet(D, -m / 2, m / 2, 0, 2.7, 0x9c5a4a, M.BRICK, 0.14); D.box(0.16, 2.8, 0, 0.16, 0.36, m + 0.1, WHITE, CUT, 'k'); D.box(0.16, 7.75, 0, 0.3, 0.3, m + 0.16, WHITE, CUT);
    for (let j = 0, n = Math.max(1, Math.round(m / 0.95)); j < n; j++) D.box(0, 8.15, m / 2 - (m * (j + 0.5)) / n, 0.5, 0.56, (m / n) * 0.55, WHITE, CUT, 'b');
    if (arch) for (const [z, w] of bays(m, m > 6 ? 2 : 1, 0.2)) win(D, 0.2, 0.1, z, Math.min(3.2, w - 0.9), 4.3, { cols: 3, rows: 4, arch: true, surround: 0.42, trim: WHITE, frame: 0x2a2d30, sill: false, lit: true });
    if (i === 4) q.board(3.6, 0.8, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, 'WINE  ·  SPIRITS', W / 2, H / 2, W * 0.96, H * 0.6, '#8e2f2a', { lit: true }); }, 0.2, 6, 0, { px: 56, cut: true });
  }
}

/** 1362 West Belmont: a round bay of brown pressed metal at the corner with a tall shingled cone, a flat one round the corner on Southport. */
function belport(k: Kit) {
  const Y = 6.37, BROWN = 0x5d463f, PALE_ = 0x77605a, t = k.at(-1134.2, -2207.6, 0, Y), S = t.draw, r = 1.95;
  S.tube([[0, 3.3, 0], [0, 3.7, 0], [0, 4.2, 0]], [0.9, 1.6, r], 16, BROWN); stage(S, 0, 0, 4.1, 10.1, r, r, 16, BROWN, 0, { cap: true });
  for (const [y, h, e, c] of [[4.2, 0.2, 0.14, PALE_], [4.95, 0.12, 0.08, PALE_], [7.35, 0.16, 0.1, PALE_], [8.1, 0.26, 0.2, PALE_], [8.9, 0.12, 0.08, PALE_], [9.7, 0.2, 0.16, PALE_], [10, 0.22, 0.3, BROWN]] as const) stage(S, 0, 0, y, y + h, r + e, r + e, 16, c, 0, { cap: true, }); 
  for (let i = 0; i < 20; i++) { const a = -Math.PI + (i * Math.PI) / 10; S.box(Math.cos(a) * (r + 0.05), 8.55, Math.sin(a) * (r + 0.05), 0.12, 0.3, 0.12, PALE_); S.box(Math.cos(a) * (r + 0.04), 9.35, Math.sin(a) * (r + 0.04), 0.1, 0.36, 0.1, PALE_); }
  stage(S, 0, 0, 10.2, 14.9, r + 0.34, 0.05, 16, 0x8d857b, M.SHINGLE); S.tube([[0, 14.8, 0], [0, 15.3, 0]], [0.09, 0.02], 5, BROWN);
  for (const a of [-3, -2.2, -1.4, -0.6]) { t.frame(Math.cos(a) * r, 0, -Math.sin(a) * r, a); win(t.draw, 0.02, 5.2, 0, 1.05, 2.05, { cols: 1, rows: 2, frame: 0x2a2423, trim: PALE_, sill: false, lit: lit(a) }); } t.frame();
  metalBay(k, [[-1135.1, -2220.4], [-1135.9, -2221.1], [-1135.9, -2222.8], [-1135.3, -2223.6]], Y, { y0: 4.3, floors: 1, unit: 3.1, skin: BROWN, trim: PALE_, top: 0.6 });
  for (const q of [[-1132.5, -2206.8, -1127.6, -2206.9], [-1134.9, -2209.4, -1135.8, -2243.2]] as AB[]) { const [p, l] = q[1] === -2209.4 ? face(k, [-1135.9, -2243.2, -1134.9, -2209.4], Y) : face(k, q, Y); p.draw.box(0.05, 7.35, 0, 0.26, 0.7, l, BROWN, 0, 'k'); cornice(p.draw, 0.08, 7.65, 0, l, 0.5, 0.4, PALE_, { step: 0.5, ends: 0.05 }); }
}

/** 800 West Belmont: consoles in pairs under the roof, a red shop cornice with scrolls. */
function brackets(k: Kit) {
  const Y = 6.75, CREAM = 0xcbbf9f, RED_ = 0x8d3533;
  for (const q of [[35.1, -2229.4, 48.2, -2229.3], [48.2, -2229.3, 50.4, -2231.5], [50.4, -2231.5, 49.9, -2250.5]] as AB[]) {
    const [p, l] = face(k, q, Y), S = p.draw; S.box(0.1, 10.45, 0, 0.24, 0.24, l + 0.1, CREAM, CUT, 'k'); S.box(0.3, 11.05, 0, 0.7, 0.24, l + 0.4, CREAM, CUT); S.box(0.06, 11.45, 0, 0.3, 0.5, l, 0x9c7462, M.BRICK);
    const n = Math.max(1, Math.round(l / 1.7)); for (let i = 0; i < n; i++) for (const e of [0.16, -0.16]) S.box(0.28, 10.8, l / 2 - (l * (i + 0.5)) / n + e, 0.5, 0.34, 0.16, CREAM, CUT, 'k');
    S.box(0.16, 4.1, 0, 0.36, 0.62, l + 0.06, RED_, 0, 'k'); S.box(0.34, 4.5, 0, 0.74, 0.16, l + 0.4, RED_); for (let i = 0; i <= Math.max(1, Math.round(l / 3)); i++) S.box(0.4, 4.1, l / 2 - 0.15 - ((l - 0.3) * i) / Math.max(1, Math.round(l / 3)), 0.3, 0.72, 0.24, CREAM, CUT, 'k');
    if (l > 10) for (let i = 0; i < Math.round(l / 3); i++) { const z = l / 2 - (l * (i + 0.5)) / Math.round(l / 3); S.box(0.35, 4.12, z, 0.04, 0.3, 1.9, CREAM); S.box(0.37, 4.12, z, 0.03, 0.2, 1.78, RED_); }
  }
}

/** A round bay of pressed metal that hangs on a corner: a bowl under it, windows toward `at`, bands, and a cone or a flat top. */
function roundBay(k: Kit, x: number, z: number, y: number, o: { r: number; y0: number; floors: number; unit: number; skin: number; trim: number; at: number[]; cone?: number; roof?: number; n?: number; w?: number }) {
  const { r, y0, floors, unit, skin, trim, at, cone = 0, roof = 0x5b5650, n = 14, w = 0.95 } = o, t = k.at(x, z, 0, y), S = t.draw, end = y0 + floors * unit, ring = (v: number, h: number, e: number, c: number) => stage(S, 0, 0, v, v + h, r + e, r + e, n, c, 0, { cap: true });
  S.tube([[0, y0 - 0.95, 0], [0, y0 - 0.5, 0], [0, y0, 0]], [r * 0.5, r * 0.86, r], n, skin); stage(S, 0, 0, y0, end + 0.75, r, r, n, skin, 0, { cap: true });
  for (let f = 0; f < floors; f++) { const v = y0 + f * unit; ring(v, 0.16, 0.1, trim); ring(v + 0.72, 0.1, 0.06, trim); for (const a of at) { t.frame(Math.cos(a) * r, 0, -Math.sin(a) * r, a); win(t.draw, 0, v + 0.86, 0, w, unit - 1.2, { cols: 1, rows: 2, frame: 0xd8d4c8, trim, sill: false, lit: lit(a * 3 + f) }); t.draw.box(0.03, v + 0.44, 0, 0.08, 0.36, w * 0.8, trim, 0, 'k'); } } t.frame();
  ring(end + 0.05, 0.12, 0.08, trim); for (let i = 0; i < 18; i++) { const a = (i * Math.PI) / 9; S.box(Math.cos(a) * (r + 0.06), end + 0.44, Math.sin(a) * (r + 0.06), 0.14, 0.28, 0.14, trim); } ring(end + 0.66, 0.2, 0.28, skin);
  if (cone) { stage(S, 0, 0, end + 0.86, end + 0.86 + cone, r + 0.3, 0.05, n, roof, M.SHINGLE); S.tube([[0, end + 0.8 + cone, 0], [0, end + 1.3 + cone, 0]], [0.08, 0.02], 5, 0x3a3a3a); }
}

/** Broadway and Belmont, about 1890: three pointed bays of dark metal, a slate roof, a gable with round windows on Broadway, and a stone arch at the west end. */
function turrets(k: Kit) {
  const Y = 5.06, SK = 0x3b4148, TR = 0x59616a, SLATE = 0x585c60, RED_ = 0x86452f, LIME = 0xb9a78c;
  roundBay(k, 454, -2215.5, Y, { r: 1.75, y0: 4.7, floors: 2, unit: 3.15, skin: SK, trim: TR, at: [-0.5, 0.2, 0.9, 1.6, 2.3], cone: 4.7, roof: 0x8b8378 });
  const E: AB = [455, -2193.7, 454.7, -2214.1], N: AB = [452.3, -2216.4, 435.6, -2216.4];
  for (const [q, e] of [[E, true], [N, false]] as [AB, boolean][]) {
    const [p, l] = face(k, q, Y), S = p.draw; S.box(0.12, 11.2, 0, 0.34, 0.4, l, SK, 0, 'k');
    S.quad([0.3, 11.4, l / 2], [0.3, 11.4, -l / 2], [-1.5, 13.6, -l / 2 + 0.6], [-1.5, 13.6, l / 2 - 0.6], SLATE, M.SHINGLE, true); S.quad([-1.5, 13.6, l / 2 - 0.6], [-1.5, 13.6, 0.6 - l / 2], [-5, 13.7, 0.6 - l / 2], [-5, 13.7, l / 2 - 0.6], SLATE, M.CONCRETE, true); for (const s of [1, -1]) S.quad([0.3, 11.4, (s * l) / 2], [-1.5, 13.6, s * (l / 2 - 0.6)], [-5, 13.7, s * (l / 2 - 0.6)], [-5, 11.4, (s * l) / 2], SLATE, M.SHINGLE, true);
    // A bay with a pyramid of its own.
    const b = e ? l / 2 - 3.4 : -1.2, w = 1.15, side = (D: Shape) => { for (const v of [4.9, 8.05]) { win(D, 0.02, v + 0.75, 0, 1, 1.95, { cols: 1, rows: 2, frame: 0xd8d4c8, sill: false, trim: TR, lit: lit(v + b) }); D.box(0.03, v + 0.4, 0, 0.08, 0.4, 1, TR, 0, 'k'); } };
    const pts: [number, number][] = [[0, b + w + 0.65], [1, b + w], [1, b - w], [0, b - w - 0.65]];
    for (let i = 0; i < 3; i++) { const [xa, za] = pts[i], [xb, zb] = pts[i + 1], m = Math.hypot(xb - xa, zb - za); p.frame((xa + xb) / 2, 0, (za + zb) / 2, Math.atan2(xa - xb, za - zb)); const D = p.draw; D.quad([0, 4.6, m / 2], [0, 4.6, -m / 2], [0, 11.4, -m / 2], [0, 11.4, m / 2], SK); for (const v of [4.7, 7.95, 11.1]) D.box(0.06, v, 0, 0.16, 0.2, m + 0.1, TR); side(D); p.frame(); const top = [0.1, 14.6, b]; S.quad([xa * 1.12, 11.4, b + (za - b) * 1.12], [xb * 1.12, 11.4, b + (zb - b) * 1.12], top, top, 0x4c5054, M.SHINGLE, true); }
    S.quad([0, 4.6, pts[3][1]], [1, 4.6, pts[2][1]], [1, 4.6, pts[1][1]], [0, 4.6, pts[0][1]], SK, 0, true);
    if (e) { // the brick gable with two round windows
      const z = l / 2 - 8.6, h = 1.9; S.box(0.12, 11.3, z, 0.3, 3, h * 2, RED_, M.BRICK, 'k'); S.box(0.12, 12.95, z, 0.4, 0.2, h * 2 + 0.2, LIME, CUT); for (const s of [0.75, -0.75]) win(S, 0.28, 9.2, z + s, 0.95, 2.1, { cols: 1, rows: 2, arch: true, surround: 0.16, trim: 0x9c5a44, frame: 0xd8d4c8, lit: lit(s) }); S.box(0.2, 12.1, z, 0.2, 0.5, 2.2, 0x9c5a44, CUT, 'k');
      S.box(0.1, 13.2, -l / 2 + 4.4, 0.7, 4.4, 0.8, RED_, M.BRICK); S.box(0.1, 15.4, -l / 2 + 4.4, 0.9, 0.2, 1, LIME, CUT);
    } else { // chimneys, and the gable over the stone arch
      for (const z of [l / 2 - 3, 1.5]) { S.box(0.1, 13, z, 0.7, 4, 0.8, RED_, M.BRICK); S.box(0.1, 15.1, z, 0.9, 0.2, 1, LIME, CUT); }
      const z = -l / 2 + 1.7; S.box(0.14, 6.2, z, 0.3, 12.4, 2.9, RED_, M.BRICK, 'k'); S.quad([0.3, 12.4, z + 1.45], [0.3, 12.4, z - 1.45], [0.3, 15, z], [0.3, 15, z], RED_, M.BRICK); S.quad([0.34, 12.35, z + 1.6], [-0.6, 12.35, z + 1.6], [-0.6, 15.2, z], [0.34, 15.2, z], LIME, CUT, true); S.quad([0.34, 12.35, z - 1.6], [-0.6, 12.35, z - 1.6], [-0.6, 15.2, z], [0.34, 15.2, z], LIME, CUT, true); S.box(0.1, 15.5, z, 0.3, 0.7, 0.3, LIME, CUT);
      win(S, 0.3, 0.05, z, 1.5, 3, { cols: 2, rows: 2, arch: true, surround: 0.5, trim: LIME, frame: 0x2a2423, sill: false, lit: true }); for (const v of [5.2, 8.4]) win(S, 0.3, v, z, 1.1, 2.1, { cols: 1, rows: 2, surround: 0.2, trim: LIME, frame: 0xd8d4c8, lit: lit(v) });
    }
  }
}

/** 3301 North Clark: the round green bay at the corner of School Street and a square one beside it. */
function greenbay(k: Kit) {
  roundBay(k, -170.7, -2428, 8.66, { r: 1.55, y0: 4.7, floors: 2, unit: 3.3, skin: 0x2f5a4c, trim: 0x47796a, at: [-3.0, -2.25, -1.5, -0.75], cone: 0, w: 0.9 });
  metalBay(k, [[-165.2, -2427.88], [-164.6, -2427.1], [-162.9, -2427.1], [-162.3, -2427.95]], 8.66, { y0: 4.5, floors: 2, unit: 3.4, skin: 0x2f5a4c, trim: 0x47796a, top: 0.7, frame: 0xd8d4c8 });
}

/** 3441 North Halsted: cream bays with green and red panels. */
function olive(k: Kit) {
  const panel: Draw = (c, W, H) => { box(c, 0, 0, W, H, '#c9bf98'); box(c, W * 0.07, H * 0.14, W * 0.86, H * 0.72, '#7a3a34'); box(c, W * 0.12, H * 0.22, W * 0.76, H * 0.56, '#3f6b52'); c.strokeStyle = '#7fa287'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(W * (0.22 + i * 0.19), H * 0.5, H * 0.16, 0, 5); c.stroke(); } };
  for (const q of [[[58.4, -2770.4], [57.3, -2769.4], [57.4, -2767.6], [58.3, -2766.6]], [[58.4, -2761.3], [57.4, -2760.4], [57.5, -2758.7], [58.2, -2757.6]]]) metalBay(k, q, 4.79, { y0: 4.5, floors: 2, unit: 3.15, skin: 0xc9bf98, trim: 0xd9d0ac, panel, key: 'olv', top: 0.8, frame: 0x5a3630 });
}

/** 2742 to 2754 North Clark: grey blocks standing up along the edge of the roof, higher at the corner. */
function blocks(k: Kit) {
  const GREY = 0xa8a295; for (const q of [[414.7, -1402.2, 413.9, -1411.7], [417.8, -1382.8, 414.7, -1402.2], [413.9, -1411.7, 374.4, -1410.5]] as AB[]) { const [p, l] = face(k, q, 7.28), S = p.draw; S.box(0.12, 7.2, 0, 0.3, 0.24, l + 0.1, 0xb8b2a4, CUT, 'k'); S.box(0.1, 4.25, 0, 0.26, 0.3, l + 0.1, 0xb8b2a4, CUT, 'k'); for (let i = 0, n = Math.max(1, Math.round(l / 6)); i <= n; i++) { const z = l / 2 - 0.5 - ((l - 1) * i) / n; S.box(0, 8.5, z, 0.5, 0.9, 0.95, GREY, CUT); S.box(0, 8.98, z, 0.6, 0.14, 1.1, 0xb8b2a4, CUT); S.box(0.1, 7.75, z, 0.24, 0.7, 0.5, 0xb8b2a4, CUT, 'k'); } }
}

/** 3108 North Broadway: the cut corner under a gable with a cross of tiles, a band of green copper round it. */
function gable3108(k: Kit) {
  const Y = 4.79, GREY = 0x8d959b, WHITE = 0xdcdcd6;
  for (const q of [[446, -1997.9, 459.9, -1998.1], [459.9, -1998.1, 459.6, -2016.2]] as AB[]) { const [p, l] = face(k, q, Y), S = p.draw; sheet(S, -l / 2, l / 2, 3.6, 5.6, WHITE, M.BRICK); S.box(-0.1, 5.65, 0, 0.44, 0.24, l, GREY, 0); S.box(0.1, 5.35, 0, 0.16, 0.14, l, GREY, 0, 'k'); S.box(0.1, 3.75, 0, 0.18, 0.66, l, 0x7f9f8d, M.METAL, 'k'); for (let i = 0; i < 6; i++) S.box(0.2, 3.72, l / 2 - (l * (i + 0.5)) / 6, 0.02, 0.4, l / 8, 0x9a6a48, M.METAL, 'k'); for (let i = 0, n = Math.round(l / 4); i <= n; i++) S.box(0.12, 5.05, l / 2 - 0.4 - ((l - 0.8) * i) / n, 0.2, 0.9, 0.62, GREY, 0, 'k'); }
  const p = k.at(458.9, -1999.1, -Math.PI / 4, Y), S = p.draw, w = 1.75, x = 1.05;
  p.block([[0.2, -w], [x, -w], [x, w], [0.2, w]], 3.4, 7); S.quad([x, 3.45, w], [x, 3.45, -w], [x, 5.7, -w], [x, 5.7, w], WHITE, M.BRICK); S.quad([x, 5.7, w], [x, 5.7, -w], [x, 7.2, 0], [x, 7.2, 0], WHITE, M.BRICK); S.quad([-1.4, 5.7, -w], [-1.4, 5.7, w], [-1.4, 7.2, 0], [-1.4, 7.2, 0], WHITE, M.BRICK);
  for (const s of [1, -1]) { S.quad([x + 0.16, 5.62, s * (w + 0.12)], [-1.4, 5.62, s * (w + 0.12)], [-1.4, 7.34, 0], [x + 0.16, 7.34, 0], GREY, 0, true); S.quad([x + 0.16, 5.62, s * (w + 0.12)], [x + 0.16, 5.36, s * (w + 0.12)], [x + 0.16, 7.08, 0], [x + 0.16, 7.34, 0], GREY, 0, true); S.box(x + 0.06, 5.1, s * (w - 0.3), 0.16, 0.9, 0.56, GREY, 0, 'k'); S.quad([0.1, 3.45, s * w], [x, 3.45, s * w], [x, 5.7, s * w], [0.1, 5.7, s * w], WHITE, M.BRICK, true); }
  S.box(x + 0.05, 3.75, 0, 0.16, 0.66, w * 2, 0x7f9f8d, M.METAL, 'k');
  p.board(1.25, 1.25, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#7f888e'; c.fillRect(W * 0.32, 0, W * 0.36, H); c.fillRect(0, H * 0.32, W, H * 0.36); c.fillRect(W * 0.16, H * 0.16, W * 0.68, H * 0.68); c.strokeStyle = '#c9cfd2'; c.lineWidth = 3; for (const r of [0.3, 0.2]) { c.beginPath(); c.arc(W / 2, H / 2, W * r, 0, 7); c.stroke(); } for (let i = 0; i < 4; i++) { c.save(); c.translate(W / 2, H / 2); c.rotate((i * Math.PI) / 2); for (const e of [-0.08, 0, 0.08]) c.fillRect(W * e - 1, -H * 0.48, 2, H * 0.14); c.restore(); } }, x + 0.03, 5.75, 0, { px: 64, cut: true });
}
