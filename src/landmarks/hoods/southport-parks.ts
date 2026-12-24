import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { canopy, win } from '../exteriors/facade';
import { group, write, type Kit } from '../exteriors/kit';
import { C } from '../../world/classes';
import { repave } from '../ground';
import { arches, bench, climber, mat, parkSign, pickets, rectangle, spinner, spot, swings, to, train, yard } from './southport-play';

/** Fellger, Juniper and Sheil Park after photos of the Park District. */
const B = M.BRICK, CUT = M.CONCRETE;

// ------------------------------------------------------------- Fellger ----
/** Belmont and Damen: a climbing frame in dark green with a shingled roof, a red train, swings, a spray post, a fence all round. */
export function fellger(k: Kit) {
  const p = k.at(-2400, -2203), S = p.draw, G = 0x1f6f55, s = -2184.9, e = -2363;
  pickets(p, [[-2436, s], [-2422, s]]); pickets(p, [[-2418.6, s], [-2394, s]]); pickets(p, [[-2391, s], [-2368, s]]); pickets(p, [[e, -2188.5], [e, -2203]]); pickets(p, [[e, -2206.4], [e, -2221.4]]);
  parkSign(p, [-2371.6, s + 0.1], -Math.PI / 2, 'FELLGER PARK', 1.2);
  // Soft ground: grey and green in place of the map's orange, as in the photos.
  const inside = (x: number, z: number) => ((x + 2417) / 17) ** 2 + ((z + 2203) / 13.6) ** 2 < 1 || ((x + 2387) / 12.6) ** 2 + ((z + 2210) / 8) ** 2 < 1 || (x > -2408 && x < -2390 && z < -2203 && z > -2214);
  mat(p, -2434, -2217, -2374.5, -2189.6, 0x9c948a, 0.05, inside); spot(p, -2387.5, -2210, 6.4, 0x6fa58c, 0.08, 22); spot(p, -2424, -2210.5, 3.4, 0x6fa58c, 0.08);
  climber(p, [-2413, -2201], 0.12, { post: G, panel: G, roof: 0x3c8f74, slide: 0x1c7a5d, bar: 0xb23a34 }, 'FELLGER PARK');
  train(p, [-2390, -2210], Math.PI / 2 + 0.05); swings(p, [-2404, -2210.4], Math.PI / 2, 4, G);
  // The spray post, a ring of drains under it.
  { const [u, v] = to(p, [-2424, -2210.5]), y = p.under(u, v); S.tube([[u, y, v], [u, y + 2.3, v], [u + 0.35, y + 2.75, v], [u + 0.85, y + 2.6, v]], [0.08, 0.08, 0.07, 0.07], 7, 0x3fb87a); S.ball(u + 0.9, y + 2.5, v, 0.13, 0.1, 0.13, 7, 0xe8e6de); p.post(u, v, 0.1, 0, y + 2.3); }
  for (const [x, z, a] of [[-2430.5, -2188, 0], [-2404, -2187.6, Math.PI / 2], [-2381, -2199.4, -Math.PI / 2], [-2374.6, -2199.4, -Math.PI / 2], [-2371.4, -2212, Math.PI]] as const) bench(p, [x, z], a);
}

// ------------------------------------------------------------- Juniper ----
/** Greenview and Waveland: the turning net on wood chips, a wall of limestone blocks to sit on round a plaza with a water table, a low climbing wall, junipers. */
export function juniper(k: Kit) {
  const p = k.at(-1395, -3179), S = p.draw, e = -1376.7, s = -3164.5;
  mat(p, -1411.4, -3190, -1381, -3165.6, 0xb48f62, 0.05, (x, z) => x > -1396 || z > -3178.5 - (x + 1396) * 0.2);
  pickets(p, [[e, -3195.2], [e, -3182]]); pickets(p, [[e, -3178.8], [e, s]]); pickets(p, [[-1414, -3195.2], [-1397.4, -3195.3]]); pickets(p, [[-1394.2, -3195.3], [e, -3195.2]]);
  parkSign(p, [e - 0.1, -3185.6], 0, 'JUNIPER PARK', 1.2);
  spinner(p, [-1388, -3180.5]);
  // Blocks of limestone in a bow, a paved round with a table of water in it.
  spot(p, -1402.6, -3171.6, 5, 0xb9a89a, 0.08, 22); for (let i = 0; i < 9; i++) { const a = -0.35 - i * 0.29, [u, v] = to(p, [-1402.6 + Math.cos(a) * 5.4, -3171.6 + Math.sin(a) * 5.4]), y = p.under(u, v); if (i === 4) continue; p.frame(u, y, v, -a); S.box(0, 0.22, 0, 0.62 + (i % 3) * 0.06, 0.52, 1.35, i % 2 ? 0xc7b694 : 0xb9a884, M.ROCK, 'b'); p.bump(-0.31, 0.31, -0.68, 0.68, 0, 0.48); p.frame(); }
  { const [u, v] = to(p, [-1402.6, -3171.6]), y = p.under(u, v); S.cyl(u, v, y, y + 0.62, 0.28, 0.22, 10, 0x8d8f8c, CUT); S.cyl(u, v, y + 0.6, y + 0.74, 0.95, 1.02, 16, 0xa9aaa4, CUT); S.cyl(u, v, y + 0.745, y + 0.75, 0.84, 0.84, 16, 0x5fa7bd, M.GLASS); p.post(u, v, 0.6, y, y + 0.75); }
  // The climbing wall: two leaning slabs with holds.
  { const [u, v] = to(p, [-1386.4, -3170.2]), y = p.under(u, v); p.frame(u, y, v, 0.35); for (const z of [-1.3, 1.3]) { S.box(0, 1, z, 0.34, 2.1, 2.3, z > 0 ? 0x5fae3f : 0x3f8f3a, 0, 'b'); for (let i = 0; i < 14; i++) for (const s2 of [1, -1]) S.box(s2 * 0.2, 0.3 + ((i * 0.53) % 1.6), z - 0.95 + ((i * 0.37) % 1.9), 0.1, 0.1, 0.16, [0xe9b820, 0xd8502f, 0x2f7fb8][i % 3]); p.bump(-0.17, 0.17, z - 1.15, z + 1.15, 0, 2.05); } p.frame(); }
  // Junipers, benches.
  for (const [x, z, h] of [[-1411.8, -3192.5, 2.6], [-1409.4, -3193.4, 2], [-1379.2, -3193, 2.3], [-1379, -3166.8, 2.7], [-1412.4, -3167, 2.4]]) { const [u, v] = to(p, [x, z]), y = p.under(u, v); for (let i = 0; i < 4; i++) S.cyl(u, v, y + (h * i) / 4.6, y + (h * (i + 1.7)) / 4.8, h * 0.27 * (1 - i * 0.2), h * 0.05, 8, i % 2 ? 0x3b6650 : 0x446f58, M.FOLIAGE); p.post(u, v, 0.3, y, y + h * 0.8); }
  for (const [x, z, a] of [[-1383.4, -3191.6, Math.PI / 2], [-1390, -3191.8, Math.PI / 2], [-1378.7, -3174, Math.PI]] as const) bench(p, [x, z], a, 0x7a5a3c);
}

// --------------------------------------------------------------- Sheil ----
/** The community center of 1976: brown brick, a row of tall slits upstairs, shop windows under grey awnings, the door in the corner under a green edge between two bowls of flowers. */
const BROWN = 0x80584a;
export function sheil(k: Kit) {
  const p = k.wall(-1147.27, -2873.65, -1146.42, -2837.8), S = p.draw, l = 35.86, H = 8.1, X = 0.36, door = -l / 2 + 5.2; // the reader's right, -z, is south
  const f = (x: number, z0: number, z1: number, y0: number, y1: number, c: number, m = 0) => S.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], c, m);
  // A skin of brick that stands out a little, so that the door lies back in its corner.
  f(X, door, l / 2, -0.6, H, BROWN, B); S.quad([X, -0.6, door], [0, -0.6, door], [0, H, door], [X, H, door], BROWN, B, true); S.quad([X, -0.6, l / 2], [0, -0.6, l / 2], [0, H, l / 2], [X, H, l / 2], BROWN, B, true); S.box(0.1, H + 0.06, (door + l / 2) / 2, 0.6, 0.14, l / 2 - door + 0.1, 0x5c4438, CUT); f(0.04, -l / 2, door, -0.6, H, BROWN, B); S.box(0, H + 0.06, (door - l / 2) / 2, 0.3, 0.14, door + l / 2, 0x5c4438, CUT); p.bump(0, X, door, l / 2, -0.6, H);
  const n = Math.floor((l / 2 - door - 1) / 1.35); for (let i = 0; i < n; i++) { const z = door + 0.95 + i * 1.35; f(X + 0.02, z - 0.27, z + 0.27, 5.15, 7.25, 0x1d2124, M.GLASS); for (const s of [1, -1]) S.box(X + 0.05, 6.2, z + s * 0.33, 0.12, 2.2, 0.12, 0x6d4a3e, B, 'kb'); S.quad([X + 0.02, 5.12, z + 0.27], [X + 0.14, 5, z + 0.27], [X + 0.14, 5, z - 0.27], [X + 0.02, 5.12, z - 0.27], 0x9a7564, CUT, true); }
  const bays = [door + 3.4, door + 10.6, door + 17.6, door + 25]; for (const [i, z] of bays.entries()) { win(S, X, 0.75, z, 4.9, 2.35, { cols: 6, rows: 1, frame: 0x24211f, trim: 0xa9a196, lit: i !== 2, bar: 0.09 }); canopy(p, X, z, 5.2, 2.35, 0.95, 1, 0x9b9284, 0.12, 0x867d70); }
  for (const [t, y, h, w] of [['BERNARD J. SHEIL PARK', 4.42, 0.42, 7.2], ['CHICAGO PARK DISTRICT', 3.95, 0.24, 5]] as const) p.board(w, h, (c, a, b) => { c.clearRect(0, 0, a, b); write(c, t, a / 2, b / 2, a * 0.98, b * 0.94, '#2a2320', { font: 'Overpass, Arial, sans-serif', weight: 800 }); }, X + 0.03, y, door + 5.2, { cut: true, px: 64 });
  // The corner: dark glass, a slab with a green edge, steps between two piers.
  const m = (door - l / 2) / 2; win(S, 0.05, 0.36, m, 3.9, 2.7, { cols: 4, rows: 1, frame: 0x24211f, sill: false, lit: true, bar: 0.1 }); S.box(0.62, 3.75, m, 1.3, 0.9, 5.2, BROWN, B); S.box(0.66, 4.26, m, 1.46, 0.16, 5.4, 0x2f6b54); S.quad([0, 3.29, m + 2.6], [0, 3.29, m - 2.6], [1.27, 3.29, m - 2.6], [1.27, 3.29, m + 2.6], 0xe2ddd2);
  for (const [x, y] of [[0.45, 0.32], [1.05, 0.16]] as const) p.box(x, y / 2 - 0.1, m, 0.75, y + 0.2, 3.1, 0xcfc9bb, CUT, 'b');
  for (const s of [1, -1]) { const z = m + s * 2.05; p.box(0.95, 0.5, z, 0.75, 1.3, 0.75, BROWN, B, 'b'); S.box(0.95, 1.18, z, 0.9, 0.12, 0.9, 0xcfc9bb, CUT); S.cyl(0.95, z, 1.24, 1.62, 0.18, 0.56, 14, 0xe6e2d8, CUT); S.ball(0.95, 1.66, z, 0.52, 0.34, 0.52, 7, 0x4f7a3a, M.FOLIAGE, 0); for (let i = 0; i < 9; i++) S.ball(0.95 + Math.cos(i * 2.4) * 0.36, 1.9 + (i % 3) * 0.05, z + Math.sin(i * 2.4) * 0.36, 0.09, 0.08, 0.09, 4, [0xb24a9a, 0xe58bb8, 0xf0e4ee][i % 3]); S.beam([0.3, 1.25, z - s * 0.55], [1.5, 0.9, z - s * 0.55], 0.045, 0xc4c6c4, M.METAL); for (const x of [0.35, 1.45]) S.beam([x, 0, z - s * 0.55], [x, x < 1 ? 1.23 : 0.92, z - s * 0.55], 0.045, 0xc4c6c4); }
  ground(k);
}
/** The playground on its south side: green rubber edged in blue, the row of red hoops, a slate wall set out like an old scoreboard. */
function ground(k: Kit) {
  const p = k.at(-1124, -2833.4);
  mat(p, -1141.4, -2837.4, -1111.4, -2829.3, 0x2f62a8, 0.045); mat(p, -1140, -2836.6, -1112.4, -2830.2, 0x8fae72, 0.065); spot(p, -1118, -2833.4, 2.7, 0xc98a6a, 0.085); spot(p, -1133, -2833.6, 2.2, 0xc98a6a, 0.085);
  arches(p, [-1126.5, -2833.3], Math.PI / 2);
  pickets(p, [[-1146, -2836.8], [-1146, -2834.6]]); pickets(p, [[-1146, -2831.6], [-1146, -2829.2]]);
  { const a = k.wall(-1135.65, -2837.57, -1110.67, -2838.58); a.board(5.2, 2.5, (c, w, h) => { c.fillStyle = '#1f6a50'; c.fillRect(0, 0, w, h); const t = (s: string, x: number, y: number, q: number, v: number) => write(c, s, w * x, h * y, w * q, h * v, '#e9efe6', { font: 'Overpass, Arial, sans-serif', weight: 700 }); t('NATIONAL', 0.26, 0.09, 0.4, 0.09); t('AMERICAN', 0.76, 0.09, 0.4, 0.09); for (let i = 0; i < 5; i++) for (const x of [0.04, 0.54]) { c.strokeStyle = 'rgba(233,239,230,.7)'; c.lineWidth = 2; for (let j = 0; j < 9; j++) c.strokeRect(w * (x + j * 0.046), h * (0.18 + i * 0.105), w * 0.046, h * 0.085); } t('BATTER', 0.2, 0.79, 0.22, 0.08); t('BALL', 0.42, 0.79, 0.14, 0.08); t('STRIKE', 0.62, 0.79, 0.2, 0.08); t('OUT', 0.82, 0.79, 0.12, 0.08); c.strokeStyle = 'rgba(240,244,240,.35)'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(w * ((i * 0.381) % 1), h * (0.3 + ((i * 0.27) % 0.5)), h * 0.06, i, i + 4); c.stroke(); } }, 0.05, 1.75, 5.5, { px: 56 }); a.draw.box(0.02, 1.75, 5.5, 0.05, 2.62, 5.32, 0x8a5b3a); }
  for (const x of [-1138.6, -1114]) bench(p, [x, -2829.9], Math.PI / 2, 0x2b2d30);
}

export function parks(g: Game) {
  yard(g, rectangle(-2434, -2218.5, -2374, -2190)); yard(g, rectangle(-2436.4, -2186, -2362.4, -2184)); yard(g, rectangle(-1398, -3190.4, -1379.5, -3165)); yard(g, rectangle(-1409, -3178, -1396, -3165)); yard(g, rectangle(-1146.4, -2838, -1110.6, -2828.9)); yard(g, rectangle(-1150.5, -2845, -1146, -2836.8));
  g.world.clearing(rectangle(-1147.6, -2873.4, -1146.1, -2838), { trees: false, furniture: false, cars: false, bare: true });
  repave(g, rectangle(-1146.3, -2837.4, -1141, -2828.9), { [C.GRASS]: C.PAVED, [C.LAWN]: C.PAVED });
  group(g, 'fellger', -2400, -2203, 230, fellger); group(g, 'juniper', -1395, -3180, 200, juniper); group(g, 'sheil', -1135, -2850, 'chunk', sheil);
}
