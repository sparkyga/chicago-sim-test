import * as THREE from 'three';
import { M, PROP2 } from '../../game/art';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import type { World } from '../../world/world';
import { curtain, each, glaze, mine, volume } from './facade';
import { box, glow, lamplight, warm, write, type Kit, type Place } from './kit';
import { rim, shrub } from './townhouses';
import { flat, walls, type XZ } from './roofs';
import { championsGate, foundersClock } from '../hoods/wrigleyville-gate';
import { inside } from '../hoods/northcenter-shops';

/** What stands around the ballpark: the hotel across Clark Street, the offices at the head of Gallagher Way with their shops and the big screen, the
 *  pylon and the fountain on the plaza, and the glass hall on Addison Street. The map knows their outlines; the laser flew over them while they were building sites. */
const B = M.BRICK, CUT = M.CONCRETE, G = M.GLOSS, BRONZE = 0x3b3936, GREEN = 0x2f5b45, BROWN = 0x8a5140;

/** Lettering in front of a wall, in the frame that `each` or `p.frame` has set: `h` metres high, lit at night. */
const name = (p: Place, t: string, x: number, y: number, z: number, w: number, h: number, fg: string, bg: string, o: { font?: string; weight?: number } = {}) => p.board(w, h, (c, W, H) => { box(c, 0, 0, W, H, bg); write(c, t, W / 2, H / 2, W * 0.94, H * 0.78, fg, { lit: true, ...o }); }, x, y, z, { on: true, px: Math.min(110, 700 / w) });

/** What one sees through a shop window by day: a dark room, a few lamps, and tables, shirts, loaves or armchairs. One picture per kind for all windows. */
type Goods = 'tables' | 'shirts' | 'loaves' | 'chairs';
const goodsFor = (t: string): Goods => /STORE/.test(t) ? 'shirts' : /BAKERY|COFFEE/.test(t) ? 'loaves' : /HOTEL|BANK/.test(t) ? 'chairs' : 'tables';
const display = (p: Place, kind: Goods, x: number, y: number, z: number, w: number, h: number) => p.board(w, h, (c, W, H) => {
  const at = (n: number, i: number) => W * ((i + 0.5) / n), glass = '#2b3236'; lamplight(c, 0, 0, W, H, glass); box(c, 0, H * 0.86, W, H * 0.14, '#4a4038');
  if (kind === 'tables') { box(c, W * 0.3, H * 0.3, W * 0.4, H * 0.24, '#5b4030'); for (let i = 0; i < 9; i++) box(c, W * (0.32 + i * 0.042), H * (0.36 + (i % 2) * 0.03), W * 0.02, H * 0.13, ['#7fa56b', '#c98a3a', '#a9483a'][i % 3]); for (let i = 0; i < 4; i++) { box(c, at(4, i) - 1, 0, 2, H * 0.2, '#171412'); c.fillStyle = '#ffd68a'; c.beginPath(); c.ellipse(at(4, i), H * 0.22, W * 0.03, H * 0.035, 0, 0, 7); c.fill(); box(c, at(4, i) - W * 0.07, H * 0.68, W * 0.14, H * 0.03, '#8a5f3c'); box(c, at(4, i) - 2, H * 0.7, 4, H * 0.18, '#2a211b'); for (const e of [-1, 1]) box(c, at(4, i) + e * W * 0.09 - 3, H * 0.6, 6, H * 0.27, '#3a2b22'); } }
  if (kind === 'shirts') for (let i = 0; i < 7; i++) { const u = at(7, i), q = ['#2f5fc0', '#e9ebee', '#c8323a'][i % 3]; box(c, u - W * 0.042, H * 0.34, W * 0.084, H * 0.3, q); box(c, u - W * 0.06, H * 0.34, W * 0.12, H * 0.1, q); box(c, u - 1, H * 0.64, 3, H * 0.24, '#8b8f92'); box(c, u - W * 0.05, H * 0.08, W * 0.1, H * 0.03, '#fff0cc'); }
  if (kind === 'loaves') { for (const e of [0.34, 0.5, 0.66]) { box(c, W * 0.08, H * e, W * 0.84, H * 0.025, '#8a6a48'); for (let i = 0; i < 11; i++) { c.fillStyle = ['#d6a25a', '#b97a3c', '#e8c98a'][(i + Math.round(e * 10)) % 3]; c.beginPath(); c.ellipse(W * (0.13 + i * 0.074), H * (e - 0.03), W * 0.028, H * 0.035, 0, 0, 7); c.fill(); } } box(c, W * 0.1, H * 0.74, W * 0.8, H * 0.14, '#c9bfa8'); box(c, W * 0.3, H * 0.1, W * 0.4, H * 0.12, '#f3e6c4'); }
  if (kind === 'chairs') { for (let i = 0; i < 3; i++) { box(c, at(3, i) - W * 0.08, H * 0.62, W * 0.16, H * 0.2, i === 1 ? '#a9683a' : '#4f6a66'); box(c, at(3, i) - W * 0.1, H * 0.7, W * 0.2, H * 0.14, i === 1 ? '#8c5530' : '#40575a'); box(c, at(3, i) + W * 0.115, H * 0.4, 3, H * 0.45, '#b9a98a'); box(c, at(3, i) + W * 0.09, H * 0.32, W * 0.06, H * 0.1, '#ffe2a6'); } box(c, W * 0.38, H * 0.14, W * 0.24, H * 0.26, '#6f8f9a'); }
  for (let i = 0; i <= 3; i++) box(c, (W * i) / 3 - 2, 0, 4, H, '#24272a');
}, x, y, z, { on: true, key: `goods:${kind}`, px: 230 / w });

/** Shops on the ground floor of a modern building: glass between piers, a canopy, a name over every second bay. */
function shops(p: Place, S: Place['draw'], l: number, y0: number, y1: number, n: number, pier: number, code: number, names: string[], o: { frame?: number; cloth?: number[]; seed?: number } = {}) {
  const { frame = 0x24272a, cloth = [], seed = 1 } = o, w = l / n;
  for (let i = 0; i <= n; i++) S.box(0.16, (y0 + y1) / 2, -l / 2 + w * i, 0.36, y1 - y0, 0.8, pier, code, 'k');
  S.box(0.1, y1 - 0.35, 0, 0.3, 0.7, l, pier, code, 'k');
  for (let i = 0; i < n; i++) {
    const z = -l / 2 + w * (i + 0.5), t = names[i % Math.max(1, names.length)];
    curtain(S, 0.04, y0 + 0.35, y1 - 1.35, z - w / 2 + 0.4, z + w / 2 - 0.4, Math.max(2, Math.round((w - 0.8) / 1.5)), 1, { glass: 0x3d4a4f, bar: frame, lit: 0.95, seed: seed + i }); S.box(0.08, y0 + 0.15, z, 0.2, 0.5, w - 0.8, frame, 0, 'k');
    display(p, goodsFor(t || names[(i + names.length - 1) % Math.max(1, names.length)] || ''), 0.11, (y0 + y1 - 1) / 2, z, w - 1, y1 - y0 - 1.9);
    if (t) name(p, t, 0.3, y1 - 1.02, z, Math.min(w - 1.2, 0.36 * t.length + 0.8), 0.6, '#f6efdc', '#24272a'); S.box(0.12, y1 - 1.02, z, 0.32, 0.66, w - 0.8, 0x24272a, 0, 'k');
    if (cloth[i]) { const T = p.thin; T.quad([0.3, y1 - 1.35, z + w / 2 - 0.5], [1.5, y1 - 2, z + w / 2 - 0.5], [1.5, y1 - 2, z - w / 2 + 0.5], [0.3, y1 - 1.35, z - w / 2 + 0.5], cloth[i], M.FABRIC); T.quad([1.5, y1 - 2.25, z + w / 2 - 0.5], [1.5, y1 - 2.25, z - w / 2 + 0.5], [1.5, y1 - 2, z - w / 2 + 0.5], [1.5, y1 - 2, z + w / 2 - 0.5], cloth[i], M.FABRIC); }
  }
}

/** Storeys of hotel windows: a pale grid of slabs and piers, greenish glass with curtains drawn here and there. */
function rooms(S: Place['draw'], l: number, y0: number, n: number, h: number, seed: number, o: { grid?: number; glass?: number; cell?: number } = {}) {
  const { grid = 0xc6cac6, glass = 0x5d7d7a, cell = 3.6 } = o, m = Math.max(1, Math.round(l / cell)), w = l / m, r = (i: number) => { const v = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); };
  for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) {
    const y = y0 + h * j, z = -l / 2 + w * i, k = r(i * 17 + j), q = (a: number, b: number, c: number, code: number, x = 0.02) => S.quad([x, y + 0.35, z + b], [x, y + 0.35, z + a], [x, y + h - 0.12, z + a], [x, y + h - 0.12, z + b], c, code);
    q(0.2, w - 0.2, glass, k < 0.42 ? M.WINDOW : M.GLASS); if (k > 0.35) q(0.25, 0.25 + w * (0.12 + 0.2 * r(i + j * 9)), 0xb9c9c0, 0, 0.035); if (k > 0.6) q(w - 0.25 - w * 0.2, w - 0.25, 0xb9c9c0, 0, 0.035);
    S.box(0.06, y + h / 2 + 0.1, z + w * 0.56, 0.08, h - 0.4, 0.07, 0x4b5250, 0, 'ktb');
  }
  for (let j = 0; j <= n; j++) S.box(0.1, y0 + h * j + 0.12, 0, 0.26, 0.46, l + 0.12, grid, CUT, 'k');
  for (let i = 0; i <= m; i++) S.box(0.08, y0 + (h * n) / 2, -l / 2 + w * i, 0.2, h * n, 0.4, grid, CUT, 'ktb');
}

/** Hotel Zachary, 2018: two storeys of brown brick with shops and a terrace on top, five of rooms set back over them, a round glass tower on the corner, and a crown of brick with the name. */
export function zachary(k: Kit) {
  const y = 8.05, p = k.at(-600, -3080, 0, y), D = p.draw, H1 = 9.4, H2 = 26.4, ring = (r: XZ[]) => mine(p, r);
  const base = ring([[-650.93, -3112.74], [-639.88, -3094.06], [-634.3, -3097.65], [-613.31, -3062.75], [-618.86, -3059.54], [-605.73, -3037.82], [-600.1, -3041.5], [-594.84, -3031.91], [-581.22, -3032.08], [-575.83, -3032.63], [-571.28, -3034.01], [-566.98, -3036.69], [-565.23, -3039.53], [-565.18, -3041.1], [-565.89, -3043.07], [-619.48, -3131.62], [-626.19, -3127.75], [-627.9, -3130.54], [-648.24, -3118.7], [-646.23, -3115.59]]);
  volume(p, base, -1, H1, BROWN, B, { roof: 0x9d988c, parapet: 0.9 });
  each(p, base, (S, l, i) => {
    S.box(0.05, H1 + 0.02, 0, 0.36, 0.22, l + 0.1, 0x5b3a30, CUT, 'k'); if (l < 1.4) return;
    if (i === 14) { // Clark Street, a hundred metres of it
      shops(p, S, l, 0, 5, 14, BROWN, B, ['', 'TACOS', '', 'SMOKEHOUSE BBQ', '', 'HOTEL', '', 'BAKERY', '', 'BANK', '', '', 'BURGERS', ''], { seed: 3 });
      const n = 14, w = l / n; for (let j = 0; j < n; j++) { const z = -l / 2 + w * (j + 0.5); glaze(S, 0.04, 5.6, 8.3, z - w / 2 + 0.5, z + w / 2 - 0.5, 4, 2, { glass: 0x39464c, bar: 0x24272a, lit: 0.6, seed: j + 40 }); S.box(0.1, 6.9, z - w / 2, 0.3, 3.6, 0.8, BROWN, B, 'k'); }
    } else if (i >= 7 && i <= 13) { const n = Math.max(1, Math.round(l / 3.4)), w = l / n; for (let j = 0; j < n; j++) { const z = -l / 2 + w * (j + 0.5), h = w / 2 - 0.28; curtain(S, 0.04, 0.5, 3.9, z - h, z + h, 2, 1, { glass: 0x3d4a4f, bar: 0x24272a, lit: 0.95, seed: j + i }); inside(p, 'cafe', 0.052, 0.5 + 0.03, 3.9 - 0.03, z - h, z + h, 1); glaze(S, 0.04, 5.5, 8.4, z - h, z + h, 2, 2, { glass: 0x39464c, bar: 0x24272a, lit: 0.6, seed: j + i + 9 }); } S.box(0.1, 4.7, 0, 0.3, 0.7, l, 0x5b3a30, CUT, 'k'); }
    else { const n = Math.max(1, Math.round(l / 5)); for (let j = 0; j < n; j++) for (const h of [1.2, 5.8]) glaze(S, 0.03, h, h + 2, -l / 2 + (l * (j + 0.5)) / n - 1.2, -l / 2 + (l * (j + 0.5)) / n + 1.2, 2, 1, { glass: 0x39464c, bar: 0x24272a, lit: 0.4, seed: j + i * 3 }); }
  });
  // Rooms: one long wing along Clark Street, set back four metres, with a gap of balconies in the middle.
  const u = [-0.5181, -0.8553], out = [0.8553, -0.5181], at = (d: number, e: number): XZ => [-567.5 + u[0] * d - out[0] * e, -3045.5 + u[1] * d - out[1] * e], wing = (a: number, b: number, e0: number, e1: number) => ring([at(b, e1), at(a, e1), at(a, e0), at(b, e0)]);
  for (const [a, b, e0, e1, h] of [[13, 50, 4, 21, H2], [50, 58, 6.4, 19, H2 - 0.4], [58, 97, 4, 21, H2]] as const) { const r = wing(a, b, e0, e1); volume(p, r, H1 - 0.5, h, 0xaab0ac, 0, { roof: 0x9d988c, parapet: 0.5 }); each(p, r, (S, l, i) => { rooms(S, l, H1 + 0.3, 5, (h - H1 - 0.7) / 5, a + i * 7, { cell: i % 2 ? 4.2 : 3.6 }); if (a === 50 && i === 2) for (let j = 1; j < 5; j++) { const yy = H1 + 0.3 + ((h - H1 - 0.7) / 5) * j; S.box(1.2, yy, 0, 2.2, 0.16, l, 0x8d9391); S.box(2.26, yy + 0.6, 0, 0.05, 1, l, 0x4b5250, M.LOUVER); } }); }
  { const r = wing(30, 86, 5, 20); volume(p, r, H2 - 0.5, H2 + 4.2, 0xa5643f, B, { roof: 0x9d988c }); each(p, r, (S, l, i) => { for (let j = 0; j < 5; j++) S.box(0.05, H2 + 1.6 + j * 0.42, l * 0.18, 0.1, 0.1, l * 0.5, 0x7c452b, 0, 'k'); if (i === 2) name(p, 'HOTEL ZACHARY', 0.1, H2 + 2.4, -l / 2 + 8.5, 11, 1.3, '#f4efe2', '#a5643f', { font: "Georgia, serif", weight: 700 }); }); }
  // The tower on the corner.
  { const c = p.local(-576.5, 0, -3043.5), R = 7.3, N = 20, r: XZ[] = Array.from({ length: N }, (_, i) => { const a = -(i / N) * Math.PI * 2; return [c[0] + Math.cos(a) * R, c[2] + Math.sin(a) * R]; }); volume(p, r, H1 - 0.5, H2 + 0.6, 0x6d8488, 0, { roof: 0x9d988c, parapet: 0.6 });
    each(p, r, (S, l, i) => { for (let j = 0; j < 5; j++) { const h = (H2 - H1) / 5, yy = H1 + h * j; S.quad([0.03, yy, l / 2], [0.03, yy, -l / 2], [0.03, yy + h, -l / 2], [0.03, yy + h, l / 2], j % 2 ? 0x6f9095 : 0x688a90, (i * 7 + j * 3) % 5 ? M.GLASS : M.WINDOW); S.box(0.06, yy, 0, 0.1, 0.12, l + 0.02, 0xaeb9b8, 0, 'klr'); } S.box(0.07, (H1 + H2) / 2, -l / 2, 0.14, H2 - H1, 0.09, 0xaeb9b8, 0, 'ktb'); S.box(0.05, H2 + 0.55, 0, 0.3, 0.2, l + 0.1, 0xc6cac6, 0, 'k'); }); }
  // A pergola and a rail on the terrace.
  p.frame(); for (const d of [60, 78]) { const q = [at(d, 0.8), at(d + 12, 0.8), at(d + 12, 3.4), at(d, 3.4)].map(([x, z]) => { const [a, , b] = p.local(x, 0, z); return [a, b] as XZ; }); for (const [a, b] of q) D.box(a, H1 + 1.1, b, 0.2, 2.9, 0.2, 0x5d4632, M.BOARDS, 'b'); for (let j = 0; j <= 12; j++) { const f = j / 12, a = [q[0][0] + (q[1][0] - q[0][0]) * f, H1 + 2.6, q[0][1] + (q[1][1] - q[0][1]) * f], b = [q[3][0] + (q[2][0] - q[3][0]) * f, H1 + 2.6, q[3][1] + (q[2][1] - q[3][1]) * f]; D.beam(a, b, 0.14, 0x5d4632, M.BOARDS); } D.beam([q[0][0], H1 + 2.45, q[0][1]], [q[1][0], H1 + 2.45, q[1][1]], 0.2, 0x5d4632, M.BOARDS); D.beam([q[3][0], H1 + 2.45, q[3][1]], [q[2][0], H1 + 2.45, q[2][1]], 0.2, 0x5d4632, M.BOARDS); }
}

/** The offices of the ball club: dark metal and blue glass on a curve, one storey of shops with a roof terrace in front, brick toward Clark Street, and the screen everybody watches from the lawn. */
export function offices(k: Kit) {
  const y = 8.05, p = k.at(-590, -3190, 0, y), blue = 0x4d6e86, ring = (r: XZ[]) => mine(p, r), H = [5.5, 9.6, 22.2, 26.8, 31.4];
  const store: XZ[] = [[-606.07, -3167.28], [-599.03, -3170.28], [-584.93, -3173.88], [-570.57, -3174.82], [-561.94, -3174.22]], main: XZ[] = [[-609.71, -3176.26], [-596.03, -3181.25], [-586.13, -3183.24], [-577.35, -3184.46], [-562.08, -3184.35]];
  const steel = (S: Place['draw'], l: number, y0: number, y1: number, floors: number, seed: number, cell = 8.4) => { const n = Math.max(1, Math.round(l / cell)), h = (y1 - y0) / floors; glaze(S, 0.04, y0, y1, -l / 2, l / 2, n * 3, floors * 2, { glass: blue, bar: 0x2c2f31, lit: 0.4, seed }); for (let j = 0; j <= floors; j++) S.box(0.12, y0 + h * j, 0, 0.32, 0.75, l + 0.1, BRONZE, 0, 'k'); for (let i = 0; i <= n; i++) S.box(0.16, (y0 + y1) / 2, -l / 2 + (l * i) / n, 0.42, y1 - y0, 0.75, BRONZE, 0, 'ktb'); };
  // Shops.
  { const r = ring([[-609.71, -3176.26], ...store, [-562.08, -3184.35], [-577.35, -3184.46], [-586.13, -3183.24], [-596.03, -3181.25]]); volume(p, r, -1, H[0], BRONZE, 0, { roof: 0x8d877c, parapet: 0.15 });
    each(p, r, (S, l, i) => { if (i > 5) return; const n = Math.max(2, Math.round(l / 2.7)), w = l / n; curtain(S, 0.04, 0.12, 3.9, -l / 2, l / 2, n * 2, 2, { glass: 0x3f4a4d, bar: 0x1f2122, lit: 0.9, seed: i + 60 }); for (let j = 0; j <= n; j++) S.box(0.14, 2.6, -l / 2 + w * j, 0.3, 5.3, 0.3, BRONZE, 0, 'ktb'); S.box(0.5, 4.3, 0, 1, 0.16, l, BRONZE, 0, 'k'); S.box(0.1, 4.95, 0, 0.2, 1, l + 0.1, 0x33312f, M.LOUVER, 'k');
      for (let j = 0; j < n; j += 2) { const m = Math.min(2, n - j); display(p, i === 3 ? 'shirts' : i === 2 ? 'loaves' : 'tables', 0.11, 2.1, -l / 2 + w * (j + m / 2), w * m - 0.36, 3.2); }
      if (i === 3) { S.box(1, 4.6, 0, 1.6, 0.5, 6.4, BRONZE); name(p, 'TEAM STORE', 1.82, 4.85, 0, 5, 0.9, '#7fb0ff', '#232323'); } if (i === 2) name(p, 'COFFEE', 0.24, 4.95, 0, 2.6, 0.6, '#f4efe2', '#33312f'); }); }
  // Main part, the storey above it, the plant room on the roof.
  { const r = ring([...main, [-562.38, -3213.41], [-565.77, -3213.35], [-616.32, -3189.86]]); volume(p, r, H[0] - 1, H[2], BRONZE, 0, { roof: 0x8d877c });
    each(p, r, (S, l, i) => { if (i === 5 || i === 6) return; if (!i) { glaze(S, 0.04, H[0], H[2], -l / 2, l / 2, 9, 8, { glass: 0x5f8398, bar: 0x37424a, lit: 0.35, seed: 3 }); S.box(0.1, H[2], 0, 0.3, 0.6, l, BRONZE, 0, 'k'); } else steel(S, l, H[0], H[2], 4, i + 3, i === 4 ? 7.2 : 5); }); // the first part is all glass
    // The screen, over two storeys on the right.
    const [a, b] = [p.local(-577.6, 0, -3184.46), p.local(-562.6, 0, -3184.35)], l = Math.hypot(b[0] - a[0], b[2] - a[2]); p.frame((a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2, Math.atan2(-(b[0] - a[0]), -(b[2] - a[2]))); p.draw.box(0.55, 14.6, 0, 0.8, 7.4, l * 0.86, 0x17181a);
    p.board(l * 0.84, 7.1, (c, W, Hh) => { const s = c.createLinearGradient(0, 0, W, Hh); s.addColorStop(0, '#12305c'); s.addColorStop(1, '#1d5a49'); c.fillStyle = s; c.fillRect(0, 0, W, Hh); glow(c, W * 0.04, Hh * 0.07, W * 0.92, Hh * 0.86, '#1d4f86'); write(c, 'MOVIES', W * 0.5, Hh * 0.27, W * 0.7, Hh * 0.2, '#ffffff', { lit: true }); write(c, 'ON THE LAWN', W * 0.5, Hh * 0.5, W * 0.8, Hh * 0.17, '#ffd977', { lit: true }); write(c, 'BRING A BLANKET', W * 0.5, Hh * 0.75, W * 0.66, Hh * 0.1, '#e8eef4', { lit: true, weight: 600 }); }, 0.97, 14.6, 0, { on: true, px: 40 });
    p.frame(); const m = p.local(-603, 0, -3178.7); p.frame(m[0], 0, m[2], -Math.PI / 2 + 0.35); p.draw.box(0.5, 6.7, 0, 0.7, 1, 10.4, BRONZE); name(p, 'GALLAGHER WAY', 0.87, 6.7, 0, 9.6, 0.9, '#ffffff', '#3b3936'); p.frame(); }
  { const r = ring([[-638.97, -3211.8], [-625.01, -3189.65], [-565.29, -3191.1], [-565.77, -3213.35]]); volume(p, r, H[0], H[3], 0x55656b, 0, { roof: 0x8d877c }); each(p, r, (S, l, i) => { if (i === 1) glaze(S, 0.04, H[2], H[3] - 0.3, -l / 2, l / 2, 20, 1, { glass: 0x6d93a6, bar: 0x2c2f31, lit: 0.4, seed: 70 }); else steel(S, l, i === 3 ? H[2] : H[0], H[3], i === 3 ? 1 : 5, i + 20); S.box(0.1, H[3], 0, 0.3, 0.4, l, BRONZE, 0, 'k'); }); }
  { const r = ring([[-604.95, -3208.85], [-604.36, -3194.01], [-570.76, -3194.66], [-571.35, -3209.58]]); volume(p, r, H[3] - 0.5, H[4], BRONZE, 0, { roof: 0x8d877c }); each(p, r, (S, l, i) => { S.box(0.03, H[4] - 2.1, 0, 0.06, 3.6, l - 0.4, 0x46433f, M.LOUVER, 'k'); if (i === 1) name(p, 'GALLAGHER', 0.12, H[4] - 1.9, l / 2 - 7, 9.5, 1.7, '#f6f6f2', '#46433f'); }); }
  // A box of pale glass on the roof toward Clark Street, with a clock.
  { const r = ring([[-632.6, -3201.4], [-626.6, -3191.9], [-612.4, -3192.2], [-612.2, -3201.6]]), T = H[4] + 3.2; volume(p, r, H[3] - 0.5, T, 0x6c8c8b, 0, { roof: 0x8d877c, parapet: 0.1 }); each(p, r, (S, l, i) => { if (i > 1) return; glaze(S, 0.04, H[3], T - 0.1, -l / 2, l / 2, i ? 7 : 5, 3, { glass: 0x5d8280, bar: 0xb9c8c5, lit: 0.12, seed: 77 + i });
    p.board(4.4, 4.4, (c, W) => { c.clearRect(0, 0, W, W); c.translate(W / 2, W / 2); c.fillStyle = c.strokeStyle = '#ffffff'; for (let j = 0; j < 12; j++) { c.save(); c.rotate((j * Math.PI) / 6); c.fillRect(-W * 0.018, -W * 0.48, W * 0.036, W * (j % 3 ? 0.07 : 0.12)); c.restore(); } for (const [a, q, b] of [[-0.98, 0.26, 0.05], [1.05, 0.4, 0.036]]) { c.save(); c.rotate(a); c.fillRect((-W * b) / 2, -W * q, W * b, W * (q + 0.04)); c.restore(); } }, 0.16, T - 2.5, i ? l / 2 - 3.4 : 0, { on: true, cut: true, key: 'clock', px: 40 }); }); }
  // Brick wings toward the two streets, with plain square windows.
  for (const [r, h, n] of [[[[-622.51, -3179.15], [-613.32, -3164.16], [-606.07, -3167.28], [-613.11, -3183.67]], H[1], 2], [[[-639, -3207.9], [-622.5, -3179.2], [-613.1, -3183.7], [-625, -3189.7], [-638.97, -3211.8]], H[2], 5], [[[-630.22, -3216.03], [-630.14, -3212.1], [-562.4, -3213.4], [-562.46, -3217.33]], H[2], 5]] as [XZ[], number, number][]) {
    const q = ring(r); volume(p, q, -1, h, 0x9a5a42, B, { roof: 0x8d877c }); each(p, q, (S, l, e) => { if (l < 4) return; if (h === H[1] && !e) { S.box(0.35, 4.35, 0, 0.7, 0.2, l - 1, BRONZE, 0, 'k'); name(p, 'HOT CHICKEN', 0.74, 4.8, 0, 7.4, 0.95, '#f6efe0', '#a3262b'); } // 3649 N Clark, since February 2026
      const m = Math.max(1, Math.round(l / 4.4)), f = (h - 0.4) / n; S.box(0.05, h, 0, 0.3, 0.24, l + 0.1, 0x6b4030, CUT, 'k'); for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const z = -l / 2 + (l * (i + 0.5)) / m; glaze(S, 0.03, j ? f * j + 1 : 0.6, f * (j + 1) - 0.7, z - 1.35, z + 1.35, 3, 1, { glass: j ? 0x46606e : 0x3f4a4d, bar: 0x2c2f31, lit: j ? 0.4 : 0.9, seed: i + j * 5 + l, bare: true }); } });
  }
  // Roof terrace over the shops: rail, red umbrellas, a line of flags.
  { const q = store.map(([x, z]): XZ => { const [a, , b] = p.local(x, 0, z + 0.3); return [a, b]; }), T = 5.4, S = p.draw; for (let i = 0; i + 1 < q.length; i++) { const [a, b] = [q[i], q[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 1.8); for (const h of [0.4, 0.75, 1.1]) S.beam([a[0], T + h, a[1] - 0.6], [b[0], T + h, b[1] - 0.6], h > 1 ? 0.08 : 0.045, 0x24272a); for (let j = 0; j <= n; j++) { const f = j / n, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f - 0.6; S.beam([x, T, z], [x, T + 1.1, z], 0.06, 0x24272a); if (j % 2) { S.cyl(x, z - 2.6, T, T + 2.5, 0.04, 0.04, 6, 0xd9d6cc); S.cyl(x, z - 2.6, T + 2.15, T + 2.75, 1.35, 0.05, 8, 0xc03a30, M.FABRIC); } } p.fence(a[0], a[1] - 0.6, b[0], b[1] - 0.6, T, T + 1.1); } }
}

/** Glass hall on Addison Street, 2023, a sports bar since the betting windows closed in May 2026: green steel like the ballpark behind it, two tall storeys of panes, bulbs strung over the roof. */
export function sportsbook(k: Kit) {
  const y = k.ground(-400, -3030), p = k.at(-400, -3045, 0, y), r = mine(p, [[-437.76, -3040.7], [-437.75, -3037.85], [-405.32, -3038.92], [-405.32, -3037.19], [-377.15, -3037.76], [-377.64, -3060.13], [-378.9, -3063.6]]), H = 10.4, dark = 0x274b3a;
  walls(p.draw, r, -1, H, dark); flat(p.draw, r, H - 0.35, 0x8f8a80, CUT); walls(p.draw, [...r].reverse(), H - 0.35, H, dark); p.block(r, -1, H);
  each(p, r, (S, l, i) => {
    if (i !== 1 && i !== 3 && i !== 4) return;
    const n = Math.max(1, Math.round(l / 6.6)), w = l / n;
    for (let j = 0; j < n; j++) { const z = -l / 2 + w * (j + 0.5), a = z - w / 2 + 0.35, b = z + w / 2 - 0.35; curtain(S, 0.06, 0.55, 4.3, a, b, 4, 1, { glass: 0x33474a, bar: 0x1d3a2d, lit: 0.95, seed: j + i * 5 }); inside(p, 'cafe', 0.072, 0.55 + 0.03, 4.3 - 0.03, a, b, 2); curtain(S, 0.06, 5.5, 9.3, a, b, 4, 1, { glass: 0x4f7480, bar: 0x1d3a2d, lit: 0.7, seed: j + i * 9 }); }
    for (let j = 0; j <= n; j++) { S.box(0.2, H / 2, -l / 2 + w * j, 0.44, H, 0.6, GREEN, 0, 'ktb'); S.box(0.44, H / 2, -l / 2 + w * j, 0.06, H, 0.76, GREEN, 0, 'ktb'); }
    for (const [yy, h, d] of [[0.25, 0.7, 0.4], [4.9, 1, 0.3], [H - 0.5, 0.9, 0.36], [H + 0.02, 0.18, 0.6]]) S.box(d / 2, yy, 0, d, h, l + 0.3, GREEN, 0, 'k');
    if (i === 3) name(p, 'BAR AND KITCHEN', 0.34, 4.9, l / 2 - w * 0.5 - (n > 2 ? w * (n - 1) : 0) + 0, 5.4, 0.8, '#f4f1e6', '#2f5b45'); if (i === 4) name(p, 'SPORTS BAR', 0.34, 4.9, l / 2 - w * 0.6, 5, 0.8, '#f4f1e6', '#2f5b45');
  });
  // Lines of bulbs between masts on the roof.
  p.frame(); for (const [x0, z, n] of [[-18, 4.2, 3], [2, -3, 1], [6, 9, 1]]) for (let i = 0; i < n; i++) { const a = [x0 + i * 13, H + 3, z], b = [x0 + i * 13 + 13, H + 3, z], h = (t: number) => [a[0] + 13 * t, a[1] - 3.2 * t * (1 - t), z]; for (const q of i ? [b] : [a, b]) p.draw.beam([q[0], H - 0.4, z], q, 0.09, GREEN); for (let j = 0; j < 13; j++) { p.draw.beam(h(j / 13), h((j + 1) / 13), 0.02, 0x24272a); const v = h((j + 0.5) / 13); p.draw.box(v[0], v[1] - 0.08, z, 0.09, 0.12, 0.09, 0xffe9bd, M.LAMP, 't'); } }
}

/** Brick beds with flowers and trees, where the map has gardens: along Clark Street, at the south gate, and before the shops. */
const BEDS: XZ[][] = [
  [[-604.35, -3148.18], [-592.9, -3129.18], [-591.58, -3129.93], [-591.14, -3131.23], [-592.66, -3133.85], [-593.82, -3133.16], [-596.45, -3137.45], [-595.3, -3138.15], [-598.15, -3142.67], [-599.25, -3142.01], [-601.88, -3146.34], [-600.77, -3147], [-602.3, -3149.46]],
  [[-588.34, -3121.46], [-575.46, -3099.85], [-573.04, -3101.2], [-574.67, -3103.93], [-576.07, -3103.11], [-580.7, -3110.98], [-579.31, -3111.79], [-581.65, -3115.73], [-583.04, -3114.93], [-585.09, -3118.49], [-583.69, -3119.29], [-585.14, -3121.69], [-587.13, -3122.08]],
  [[-601.79, -3158.74], [-601.35, -3157.81], [-594.4, -3160.57], [-586.88, -3162.83], [-587.22, -3163.8], [-594.84, -3161.5]],
];
/** The tall name board at the edge of the plaza, which made room for the gate in 2026, the gate, the clock, the beds, and in summer the jets that jump out of the paving. */
export function plazaSigns(k: Kit) {
  { const p = k.at(-569, -3086.2, 0.535), D = p.draw; p.box(0, 0.5, 0, 1.1, 1.4, 3.4, 0x9a5a42, B, 'b'); D.box(0, 1.24, 0, 1.24, 0.1, 3.54, 0x94695b, CUT); p.box(0, 5.2, 0, 0.5, 8.2, 2.2, 0x26282b); D.box(0, 8.6, 0, 0.54, 2.5, 2.1, 0x7fa79f, M.GLASS); for (const s of [1, -1]) p.box(0, 5.4, s * 1.22, 0.62, 8.8, 0.26, 0x5a4a3a, M.BOARDS);
    for (const f of [0, Math.PI]) p.board(2.1, 5.8, (c, W, H) => { box(c, 0, 0, W, H, '#26282b'); c.save(); c.translate(W / 2, H / 2); c.rotate(Math.PI / 2); write(c, 'GALLAGHER WAY', 0, 0, H * 0.9, W * 0.5, '#f6f6f2', { lit: true }); c.restore(); }, f ? -0.27 : 0.27, 4.2, 0, { a: f, key: 'pylon', px: 90 }); }
  for (const r of BEDS) {
    const c = r.reduce((q, v) => [q[0] + v[0] / r.length, q[1] + v[1] / r.length], [0, 0]), p = k.at(c[0], c[1]), D = p.draw, q = mine(p, r), T = 0.72 + Math.max(...q.map(([x, z]) => p.under(x, z)));
    walls(D, q, T - 1.4, T, 0x9a5a42, B); flat(D, q, T - 0.1, 0x5a4634); p.block(q, T - 1.6, T); rim(D, q, T - 0.1, T + 0.04, 0.05, 0.3, 0x94695b);
    const inside = (x: number, z: number) => { let o = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [a, b] = q[i], [e, f] = q[j]; if (b > z !== f > z && x < ((e - a) * (z - b)) / (f - b) + a) o = !o; } return o; }, X = q.map((v) => v[0]), Z = q.map((v) => v[1]), x0 = Math.min(...X), z0 = Math.min(...Z), dx = Math.max(...X) - x0, dz = Math.max(...Z) - z0;
    for (let i = 0, n = 0; i < 900 && n < 28; i++) { const x = x0 + dx * ((i * 0.618034) % 1), z = z0 + dz * ((i * 0.754878) % 1); if (![[0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]].every(([a, b]) => inside(x + a, z + b))) continue; n++; const h = 0.3 + ((i * 7) % 5) * 0.07; shrub(D, x, T - 0.1, z, 0.28, h, n % 3 ? 0x5f8a43 : 0x4f7a3c, n % 3 ? 5 : 0, [0xf0c53c, 0xe8963a, 0xf4e3a0, 0xc8455a][(n * 7) % 4], i); }
  }
  fountain(k); championsGate(k); foundersClock(k);
}

/** Jets in a dark granite field in the middle of the plaza: children run through them from May to September. */
const FIELD = { x: -570.6, z: -3121.2, a: 0.1, hx: 6.4, hz: 4 };
function fountain(k: Kit) {
  const F = FIELD, p = k.at(F.x, F.z, F.a), D = p.draw, on = warm(), h = 0.03, N = 5, Mz = 4, u = (i: number, n: number, r: number) => -r + ((2 * r) * i) / n;
  // Slabs follow the ground, which is not quite level.
  for (let i = 0; i < N; i++) for (let j = 0; j < Mz; j++) { const q = [[i, j + 1], [i + 1, j + 1], [i + 1, j], [i, j]].map(([a, b]) => { const x = u(a, N, F.hx), z = u(b, Mz, F.hz); return [x, p.under(x, z) + h, z]; }); D.quad(q[0], q[1], q[2], q[3], (i + j) % 2 ? 0x3d4043 : 0x45484b, on ? G : CUT); }
  for (const [x0, z0, x1, z1] of [[-F.hx, -F.hz, F.hx, -F.hz], [F.hx, -F.hz, F.hx, F.hz], [F.hx, F.hz, -F.hx, F.hz], [-F.hx, F.hz, -F.hx, -F.hz]]) D.beam([x0, p.under(x0, z0) + 0.015, z0], [x1, p.under(x1, z1) + 0.015, z1], 0.09, 0xb8a58c);
  const jets: [number, number, number, number][] = []; for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) { const x = u(i + 0.5, 7, F.hx - 0.4), z = u(j + 0.5, 4, F.hz - 0.4), y = p.under(x, z) + h; D.cyl(x, z, y, y + 0.012, 0.13, 0.13, 8, 0x9aa0a2, G); jets.push([x, y, z, (i * 5 + j * 3) % 7]); }
  if (!on) return;
  // One jet is one small mesh: a thin stem that breaks up into drops. Its height comes and goes. All of them in one draw call.
  const S = new Shape(), w = 0xdcecf0; S.cyl(0, 0, 0, 0.78, 0.045, 0.022, 5, w, G, false); for (let i = 0; i < 9; i++) { const a = i * 2.4, e = 0.7 + ((i * 0.37) % 1) * 0.34, r = 0.015 + ((i * 0.61) % 1) * 0.1 * (e > 0.8 ? 1 : 0.6), s = 0.022 + ((i * 0.43) % 1) * 0.026, x = Math.cos(a) * r, z = Math.sin(a) * r; for (const t of [a, a + 1.57]) { const c = Math.cos(t) * s, d = Math.sin(t) * s; S.quad([x, e - s * 1.7, z], [x + c, e, z + d], [x, e + s * 1.4, z], [x - c, e, z - d], w, G); } }
  const m = new THREE.InstancedMesh(geometry(S.done()), PROP2, jets.length), o = new THREE.Object3D(); m.castShadow = false; m.receiveShadow = false; let t = 0;
  const set = () => { jets.forEach(([x, y, z, e], i) => { const s = Math.sin(t * 0.55 + e * 0.9) + 0.45 * Math.sin(t * 1.3 + e * 2.1), q = Math.max(0.05, 0.75 + s * 0.6), v = p.world(x, y, z); o.position.set(v[0] - k.x, v[1] - k.y, v[2] - k.z); o.rotation.y = t * 7 + i; o.scale.set(1, q * 1.15 + 0.03 * Math.sin(t * 23 + i), 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; };
  set(); m.userData.reach = 80; m.userData.mid = new THREE.Vector3(p.x - k.x, p.y - k.y, p.z - k.z); k.extra.push(m); m.frustumCulled = false; k.each.push((dt, d) => { if (!dt || d > 120) return; t += dt; set(); });
}

/** Press the boxes of the distant layer inside a ring down to `top`, where the survey has the height wrong. */
export function lowerFar(w: World, ring: XZ[], top: number) {
  const within = (x: number, z: number) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i], [e, f] = ring[j]; if (b > z !== f > z && x < ((e - a) * (z - b)) / (f - b) + a) c = !c; } return c; };
  const one = (o: THREE.Object3D) => {
    if (!(o instanceof THREE.Mesh) || !o.geometry.getAttribute('fst') || Math.hypot(o.position.x - ring[0][0], o.position.z - ring[0][1]) > 1500) return;
    const P = o.geometry.getAttribute('position') as THREE.BufferAttribute; let n = 0;
    for (let i = 0; i < P.count; i++) if (P.getY(i) + o.position.y > top && within(P.getX(i) + o.position.x, P.getZ(i) + o.position.z)) { P.setY(i, top - o.position.y); n++; }
    if (n) P.needsUpdate = true;
  };
  w.root.children.forEach(one); w.onFar.push(one); // some tiles come after the start
}
