import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { glaze, mine } from '../exteriors/facade';
import { box, write, type Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { iron, rnd, words } from '../exteriors/townhouses';
import { B, block, CUT, parts, pole, sheet, strip, whole } from './nearnorth-kit';

const Q = Math.PI / 2;

// ------------------------------------------------- Walter Payton College Prep ----
/** The school of 2000 on Wells Street, after photos: buff brick in bands with slots under the roof, fins of pale stone, bays of glass between them, a hall under a
 *  barrel roof of glass behind; and the annex of 2015, brown brick with a lighter block that hangs over it and carries the number 34. */
const BUFF = 0xc0a06c, PALE = 0xdcd2bd, SAND = 0xcbbf9f, BROWN = 0x7f6f63, LIGHT = 0xb9ac94, STEEL = 0x8b979b;
const MAIN: XZ[] = [[1186.98, 2025.79], [1191.49, 2025.55], [1191.8, 2031], [1197.66, 2030.84], [1199.05, 2041.78], [1202.12, 2043.18], [1202.84, 2049.26], [1196.81, 2049.71], [1197.78, 2059.9], [1203.32, 2059.3], [1203.7, 2070.29], [1271.96, 2064.61], [1271.3, 2052.71], [1276.17, 2052.44], [1274.57, 2042.98], [1269.08, 2044], [1268.2, 2040.04], [1274.3, 2039.33], [1272.55, 2028.94], [1276.51, 2028.97], [1275.79, 2024.4], [1282.19, 2024.3], [1280.55, 2003.59], [1187.05, 2006.63]];
/** Buff brick from a to b: three floors of wide windows between bands of stone, slots on the fourth. */
function buff(S: Shape, a: number, b: number, H: number, seed: number) {
  sheet(S, a, b, -1, H, BUFF, B); for (const y of [0.35, 4.3, 8.2, 12.1]) sheet(S, a, b, y - 0.18, y + 0.18, PALE, CUT, 0.03); S.box(0.05, H - 0.15, (a + b) / 2, 0.16, 0.34, b - a, PALE, CUT, 'k');
  const n = Math.max(1, Math.round((b - a) / 4.2)), m = Math.max(1, Math.round((b - a) / 2.1));
  for (const [j, y] of [1.3, 5.3, 9.2].entries()) for (const z of parts(a, b, n)) strip(S, z, y, 2.9, 1.75, 3, { frame: 0xd9dcd9, seed: seed + j });
  for (const z of parts(a, b, m)) strip(S, z, 13.05, 0.62, 2.3, 1, { seed });
}
/** Pale ribbed concrete. */
function ribs(S: Shape, a: number, b: number, H: number) { sheet(S, a, b, -1, H, SAND, CUT); for (let y = 1.2; y < H; y += 1.25) sheet(S, a, b, y - 0.05, y + 0.05, 0xb0a588, 0, 0.02); S.box(0.05, H - 0.1, (a + b) / 2, 0.16, 0.24, b - a, PALE, CUT, 'k'); }
const glassy = (S: Shape, a: number, b: number, H: number, seed: number) => { glaze(S, 0.03, 0, H, a, b, Math.max(1, Math.round((b - a) / 1.5)), Math.round(H / 1.9), { glass: 0x4f7488, bar: 0xb4bec0, seed, lit: 0.45, wide: 0.17 }); sheet(S, a, b, -1, 0, PALE, CUT); };

export function payton(k: Kit) {
  const H = 16.6, { p } = whole(k, { ring: MAIN, y: 5.4, h: H, wall: BUFF, coping: PALE, roof: 0xb7b3a9, parapet: 0.7 }, (S, l, i, q) => {
    const L = l / 2;
    if (i >= 6 && i <= 9) ribs(S, -L, L, H);
    else if (i === 10) { ribs(S, L - 24, L, H); buff(S, -L, L - 24, H, 3); }
    else if (i === 11 || i === 13 || i === 17) { glassy(S, -L + 2, L, H, i); sheet(S, -L, -L + 2, -1, H, PALE, CUT); }
    else if (i === 21 || i === 22) buff(S, -L, L, H, i);
    else if (i === 15) { glassy(S, -L, L, H, i); }
    else if (i < 6) glassy(S, -L, L, H, i);
    else { sheet(S, -L, L, -1, H, PALE, CUT); for (const y of [4.3, 8.2, 12.1]) sheet(S, -L, L, y - 0.04, y + 0.04, 0xb4a98f, 0, 0.02); }
    if (i === 13) { // doors on Wells Street under a canopy of steel
      S.box(1.1, 3.35, 0, 2.2, 0.16, 6.4, STEEL, M.GLOSS); words(q, 'WALTER PAYTON COLLEGE PREP', 2.22, 3.62, 0, 6.2, 0.42, '#22366e', '#dfe3e2', { weight: 700 });
      for (const z of [-2, 0, 2]) strip(S, z, 0.06, 1.7, 2.7, 2, { frame: 0xb9c2c4, lit: 1, x: 0.06 });
    }
  });
  // The hall: a barrel of glass over the middle of the school, seen from the field and from the trains.
  { const S = p.draw, x0 = 1189.5, x1 = 1223, z0 = 2008.5, z1 = 2046, n = 10, mid = (x0 + x1) / 2, half = (x1 - x0) / 2, y0 = H - 0.7, top = 4.6, P = (j: number, z: number) => { const t = -1 + (2 * j) / n, [u, , v] = p.local(mid + half * t, 0, z); return [u, y0 + top * (1 - t * t) + 0.35, v]; }, low = (j: number, z: number) => { const a = P(j, z); return [a[0], y0, a[2]]; };
    for (let j = 0; j < n; j++) {
      for (let e = 0; e < 5; e++) { const a = z0 + ((z1 - z0) * e) / 5, b = z0 + ((z1 - z0) * (e + 1)) / 5; S.quad(P(j, b), P(j + 1, b), P(j + 1, a), P(j, a), (j + e) % 3 ? 0x6e8b99 : 0x7d9aa6, M.GLASS); }
      S.quad(low(j, z1), low(j + 1, z1), P(j + 1, z1), P(j, z1), 0x55788b, rnd(j) > 0.6 ? M.WINDOW : M.GLASS); S.quad(low(j + 1, z0), low(j, z0), P(j, z0), P(j + 1, z0), 0x55788b, M.GLASS);
      for (const z of [z0, z1]) S.beam(P(j, z), P(j + 1, z), 0.4, STEEL); for (const z of [z0 + 9, z0 + 18, z0 + 28]) S.beam(P(j, z), P(j + 1, z), 0.16, STEEL);
      S.beam(low(j, z1 + 0.05), P(j, z1 + 0.05), 0.12, STEEL);
    }
    const q = mine(p, [[x0, z0], [x0, z1], [x1, z1], [x1, z0]]); p.block(q, y0, y0 + 3.4);
  }
  // Pylons with the name, at the corner of the parking lot.
  for (const [x, z] of [[1277.5, 2068.2], [1280.2, 2067.9]]) { const [u, , v] = p.local(x, 0, z), y = p.under(u, v); p.box(u, y + 1.7, v, 1.5, 3.6, 1.1, BUFF, B, 'tb'); p.draw.box(u, y + 3.6, v, 1.8, 0.34, 1.4, PALE, CUT); p.draw.box(u, y + 0.3, v, 1.7, 0.7, 1.3, PALE, CUT, 'b'); }
  { const [u, , v] = p.local(1278.85, 0, 2068.05), y = p.under(u, v); p.box(u, y + 1.2, v, 2, 1.8, 0.5, PALE, CUT); for (const s of [1, -1]) p.board(1.9, 1.2, (c, W, h) => { box(c, 0, 0, W, h, '#dcd2bd'); ['WALTER PAYTON', 'COLLEGE PREP', 'HIGH SCHOOL'].forEach((t, i) => write(c, t, W / 2, h * (0.22 + i * 0.28), W * 0.9, h * 0.17, '#4a4338', { weight: 700 })); }, u, y + 1.35, v + s * 0.27, { a: -s * Q, key: 'wpcp' }); }
}

const ANNEX: XZ[] = [[1136.95, 2004.51], [1139.37, 2033.33], [1173.65, 2030.34], [1183.15, 2030.39], [1183.18, 2031.36], [1191.8, 2031], [1191.49, 2025.55], [1186.98, 2025.79], [1186.99, 2002.15], [1171.23, 2002.48], [1171.08, 2000.91]];
export function paytonAnnex(k: Kit) {
  const { p } = whole(k, { ring: ANNEX, y: 5.1, h: 13, wall: BROWN, coping: 0x6a5c52, roof: 0xb7b3a9, parapet: 0.5 }, (S, l, i) => {
    const L = l / 2; sheet(S, -L, L, -1, 13, BROWN, B); sheet(S, -L, L, -1, 0.35, 0xa39a8c, CUT, 0.03);
    if (i === 1 || i === 9) { const a = -L + 1.5, b = L - 1.5; for (const z of parts(a, b, 11)) strip(S, z, 1.1, 1.05, 1.05, 1, { frame: 0xe9e8e2, seed: i }); for (const z of parts(a, b, 14)) strip(S, z, 4.7, 1.0, 1.95, 1, { frame: 0xe9e8e2, seed: i + 1, rail: 0.35 }); }
    else if (i === 2 || i === 4) for (const y of [1.6, 5.4, 9.2]) strip(S, 0, y, 1.7, 1.7, 2, { frame: 0xe9e8e2, seed: y });
    else if (i === 7) for (const y of [1.3, 5.3, 9.3]) for (const z of parts(-L + 1, L - 1, 3)) strip(S, z, y, 3, 1.7, 3, { frame: 0xb9c2c4, seed: y });
    else if (i === 0) { for (const z of [-9, 9]) strip(S, z, 8.4, 0.8, 2, 1, { frame: 0xe9e8e2 }); strip(S, 1.5, 0.06, 3.4, 2.6, 4, { frame: 0x55585a, lit: 1 }); S.box(0.7, 2.95, 1.5, 1.4, 0.16, 4.4, 0x55585a, M.GLOSS); strip(S, 1.5, 6.4, 4.2, 1.6, 4, { frame: 0xe9e8e2 }); }
  });
  // The light block, a hand's breadth out from the west wall and almost a metre over the walls to the north and south.
  block(p, [[1138.2, 2003.45], [1140.85, 2034.1], [1173.7, 2031.25], [1171.05, 2000]], 7.4, 17.9, 0xb7b3a9, (S, l, i) => {
    const L = l / 2, lo = i === 0 ? 12.6 : 7.4; sheet(S, -L, L, lo, 17.9, LIGHT, B); S.box(0.02, 17.92, 0, 0.3, 0.16, l + 0.16, 0xa49a85, CUT);
    if (i === 1) { strip(S, L - 7, 11.6, 0.9, 2.9, 1, { frame: 0xe9e8e2 }); for (const [z, w, y] of [[3.4, 4.6, 12.6], [-4, 4.4, 14.4], [-10.5, 4.2, 12.6]]) strip(S, z, y, w, 1.15, 4, { frame: 0xe9e8e2, seed: z }); }
    if (i === 3) { strip(S, L - 2.4, 11.2, 0.8, 2.6, 1, { frame: 0xe9e8e2 }); strip(S, L - 7, 11.8, 4.4, 1.15, 3, { frame: 0xe9e8e2 }); strip(S, 3.5, 12.4, 5.2, 1.15, 4, { frame: 0xe9e8e2 }); strip(S, -6.5, 14.6, 2.2, 1.2, 2, { frame: 0xe9e8e2 }); strip(S, -L + 5.2, 10.6, 1.9, 3.6, 2, { frame: 0xe9e8e2 }); }
    if (!i) p.board(4.6, 4, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, '34', W / 2 + W * 0.02, H / 2 + H * 0.02, W * 0.94, H * 0.94, '#d6622a', { weight: 900 }); write(c, '34', W / 2, H / 2, W * 0.9, H * 0.88, '#25346b', { weight: 900 }); }, 0.09, 15.4, -L + 3.2, { on: true, cut: true, px: 60, key: 'n34' });
  }, LIGHT);
}
/** The soccer field between the annex and the trains: its goals. */
export function paytonField(k: Kit) {
  const p = k.at(1154, 2095), S = p.draw;
  for (const s of [1, -1]) { const z = s * 45.6, y = p.under(0, z), w = 0xf2f2ee; for (const e of [1, -1]) { S.box(e * 3.6, y + 1.2, z, 0.12, 2.4, 0.12, w); p.post(e * 3.6, z, 0.12, y, y + 2.4); S.beam([e * 3.6, y + 2.4, z], [e * 3.6, y + 0.05, z + s * 1.9], 0.07, w); } S.box(0, y + 2.4, z, 7.3, 0.12, 0.12, w); S.beam([-3.6, y + 0.06, z + s * 1.9], [3.6, y + 0.06, z + s * 1.9], 0.07, w); p.thin.quad([-3.6, y + 0.05, z + s * 1.9], [3.6, y + 0.05, z + s * 1.9], [3.6, y + 2.4, z], [-3.6, y + 2.4, z], 0xe6e9ea, M.MESH); }
}

// ----------------------------------------------- Skinner North Classical School ----
/** Built in 1961 as a school for the housing project, after a photo: three floors of dark windows between white posts, panels of light blue below them, and a white
 *  canopy on splayed legs full of mosaic. */
const NORTHRING: XZ[] = [[360.01, 1625.45], [360.39, 1645.44], [434.48, 1643.72], [434.61, 1650.41], [492.22, 1649.33], [491.88, 1631.68], [479.2, 1631.91], [479.08, 1625.84], [472.66, 1625.95], [472.52, 1618.9], [437.82, 1619.55], [437.9, 1623.95]];
const WEST: XZ[] = [NORTHRING[0], NORTHRING[1], NORTHRING[2], NORTHRING[11]], EAST: XZ[] = [[437.9, 1623.95], [434.48, 1643.72], ...NORTHRING.slice(3, 11)];
const BLUE = 0x9ad0e0, WHITE = 0xe9e8e2, TAN = 0xb79f7d;
export function skinner(k: Kit) {
  const H = 10.9, { p } = whole(k, { ring: WEST, y: 5.2, h: H, wall: WHITE, coping: WHITE, parapet: 0.4 }, (S, l, i) => {
    const L = l / 2; if (i === 0 || i === 2) { sheet(S, -L, L, -1, H, i ? WHITE : TAN, i ? CUT : B); if (!i) for (const y of [1, 4.5, 8]) strip(S, 0, y, 2.4, 1.9, 2, {}); return; }
    const n = 12, w = l / n; sheet(S, -L, L, -1, H, BLUE, M.TILE);
    for (let j = 0; j < n; j++) { const z = -L + w * (j + 0.5), door = i === 1 && j === 6; for (let f = 0; f < 3; f++) if (!(door && !f)) { strip(S, z, 0.95 + f * 3.45, w - 0.65, 2.15, 4, { frame: 0x4a4d50, seed: j * 3 + f + i, rail: 0.36 }); if ((j * 5 + f * 3 + i) % 4 === 1) S.box(0.22, 2.55 + f * 3.45, z + w * 0.18, 0.4, 0.45, 0.7, 0xd9d8d0); } }
    for (let j = 0; j <= n; j++) S.box(0.1, H / 2 - 0.5, Math.max(-L + 0.15, Math.min(L - 0.15, -L + w * j)), 0.3, H + 1, 0.3, WHITE, CUT, 'ktb');
    S.box(0.16, H - 0.18, 0, 0.44, 0.42, l + 0.3, WHITE, CUT, 'k'); sheet(S, -L, L, -1, 0.3, 0xa7a294, CUT, 0.04);
    if (i === 1) { const z = -L + w * 6.5; strip(S, z, 0.05, w - 0.7, 2.7, 4, { frame: 0x55585a, lit: 1 }); }
  });
  // Assembly hall and gymnasium at the east end: buff brick under a white band.
  whole(k, { ring: EAST, y: 5.2, h: 8.6, wall: TAN, coping: WHITE, parapet: 0.4 }, (S, l, i) => {
    const L = l / 2; sheet(S, -L, L, -1, 8.6, TAN, B); if (i < 1) return; S.box(0.08, 8.35, 0, 0.26, 0.5, l + 0.2, WHITE, CUT, 'k'); sheet(S, -L, L, -1, 0.3, 0xa7a294, CUT, 0.04);
    if (l > 12) { const n = Math.round(l / 5.2); for (const z of parts(-L, L, n)) { strip(S, z, 5.5, l / n - 0.9, 1.7, 4, { frame: 0x4a4d50, seed: z }); sheet(S, z - l / n / 2 + 0.45, z + l / n / 2 - 0.45, 4.6, 5.4, BLUE, M.TILE, 0.02); if (i === 2 && l > 40 && Math.abs(z) > 8) strip(S, z, 1.1, l / n - 1.6, 1.6, 3, { frame: 0x4a4d50, seed: z + 3 }); } if (i === 2) { strip(S, 0, 0.05, 3.6, 2.6, 4, { frame: 0x55585a, lit: 1 }); S.box(0.8, 2.9, 0, 1.6, 0.18, 5, WHITE, CUT); } }
  });
  // The canopy: a slab that rises to its front edge, on two pairs of splayed legs.
  const q = k.wall(394.4, 1644.7, 401.6, 1644.55, 5.2), S = q.draw, len = 6.6, t = (x: number) => 2.85 + x * 0.05;
  S.quad([0, t(0), 4.6], [len, t(len), 4.6], [len, t(len), -4.6], [0, t(0), -4.6], WHITE, CUT); S.quad([0, t(0) - 0.3, -4.6], [len, t(len) - 0.3, -4.6], [len, t(len) - 0.3, 4.6], [0, t(0) - 0.3, 4.6], 0xd3d0c6, CUT);
  S.quad([len, t(len) - 0.3, 4.6], [len, t(len) - 0.3, -4.6], [len, t(len), -4.6], [len, t(len), 4.6], WHITE, CUT); for (const s of [1, -1]) S.quad([0, t(0) - 0.3, s * 4.6], [len, t(len) - 0.3, s * 4.6], [len, t(len), s * 4.6], [0, t(0), s * 4.6], WHITE, CUT, true);
  const bits = [0xd2553c, 0xe3b23c, 0x3f8f6b, 0x3a6fa8, 0x8a4f8c, 0xe9e4d8];
  for (const s of [1, -1]) for (const x of [0.9, 5.4]) { const y = q.under(x, s * 3.3), g = (e: number, d: number, u: number) => [x + d, y - 0.1 + (t(x) - 0.25 - y) * e, s * (3.3 + 0.5 * e) + u]; for (let j = 0; j < 7; j++) for (const [d, a, b] of [[0.17, 0.42, -0.42], [-0.17, -0.42, 0.42]]) S.quad(g(j / 7, d, a), g(j / 7, d, b), g((j + 1) / 7, d, b), g((j + 1) / 7, d, a), bits[(j * 5 + (s > 0 ? 2 : 0) + (x > 3 ? 1 : 0)) % 6], M.TILE); for (const e of [0.42, -0.42]) S.quad(g(0, 0.17, e), g(0, -0.17, e), g(1, -0.17, e), g(1, 0.17, e), WHITE, CUT, true); q.post(x, s * 3.5, 0.35, y - 0.2, 2.7); }
  // Banner with the name, over the second floor.
  q.board(5, 1.1, (c, W, h) => { box(c, 0, 0, W, h, '#37386f'); box(c, 0, h * 0.94, W, h * 0.06, '#d8743a'); write(c, 'SKINNER NORTH', W / 2, h * 0.34, W * 0.86, h * 0.32, '#f0a24a', { weight: 800 }); write(c, 'CLASSICAL SCHOOL', W / 2, h * 0.7, W * 0.7, h * 0.18, '#f2ead6', { weight: 700 }); }, 0.3, 6.92, 0);
  p.frame();
  // Iron fence along the front with an opening at the drive.
  const f = k.at(397, 1651.6, 0), D = f.draw; for (const [a, b] of [[-36, -14], [9, 37]]) { const y0 = f.under((a + b) / 2, 0); for (let x = a; x < b - 0.1; x += (b - a) / 6) { const e = x + (b - a) / 6, m = (x + e) / 2; f.frame(m, f.under(m, 0), 0, -Q); iron(D, 0, -(e - x) / 2, (e - x) / 2, 0, 1.25, 0x23262a, 0.24); f.frame(); f.fence(x, 0, e, 0, y0 - 0.4, y0 + 1.3); } }
  pole(f, 12.5, 2.2, 8.5);
}

// --------------------------------------------- British International School ----
/** 814 West Eastman, 2008, after a photo: five floors, the long walls of cream metal in bands with ribbons of glass; a dark skin runs over the roof and down the end on
 *  Halsted Street, where a bay of blue glass hangs on it. */
const CREAM = 0xdcd3ba, COAL = 0x34363d;
export function british(k: Kit) {
  const H = 21.4, W: XZ[] = [[59.75, 1360.26], [60.23, 1381.99], [139.87, 1380.26], [139.39, 1358.54]];
  whole(k, { ring: W, y: 4.75, h: H, wall: COAL, coping: COAL, parapet: 0.8 }, (S, l, i, p) => {
    const L = l / 2; sheet(S, -L, L, -1, H, COAL, M.GLOSS);
    if (i === 1 || i === 3) {
      const e = i === 1 ? -1 : 1; // the end on Halsted Street
      for (const [a, b] of [[-0.95, -0.2], [-0.14, 0.93]]) {
        const u = e < 0 ? a * L + (a < -0.5 ? 1.2 : 0) : -b * L, v = e < 0 ? b * L : -a * L - (a < -0.5 ? 1.2 : 0), n = Math.round((v - u) / 1.45);
        for (let f = 0; f < 4; f++) { const y = 4.5 + f * 4.05; sheet(S, u, v, y, y + 3.85, CREAM, M.GLOSS, 0.12); for (let j = 1; j < 3; j++) sheet(S, u, v, y + j * 0.62 - 0.02, y + j * 0.62 + 0.02, 0xb2a98f, 0, 0.135);
          glaze(S, 0.13, y + 1.75, y + 3.35, u + 0.2, v - 0.2, Math.round(n / 1), 1, { glass: 0x4a5a62, bar: 0xb8b097, seed: f * 3 + i, lit: 0.4, wide: 0.07 }); }
        for (const z of [u, v]) S.box(0.06, 12.5, z, 0.14, 16.1, 0.12, 0xb2a98f, 0, 'k');
        // Ground floor: glass between panels in the colours of the school.
        glaze(S, 0.05, 0.5, 3.6, u, v, n, 1, { glass: 0x2f4a55, bar: COAL, seed: i + 9, lit: 0.7 }); parts(u, v, n).forEach((z, j) => { if (j % 3 !== 1) sheet(S, z - 0.6, z + 0.6, 0.5, 1.9, [0x2d7f8e, 0x58407e, 0x2c5f8a, 0x3a9a9a][(j * 3 + f0(u)) % 4], 0, 0.11); });
      }
      if (i === 1) p.board(7.4, 2, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'BRITISH INTERNATIONAL SCHOOL', w / 2, h * 0.3, w * 0.98, h * 0.26, '#26282c', { weight: 700 }); write(c, 'OF CHICAGO, LINCOLN PARK', w / 2, h * 0.68, w * 0.84, h * 0.24, '#26282c', { weight: 700 }); }, 0.17, 18.0 - 0.55, -L + 12, { on: true, cut: true, px: 80 });
      if (i === 1) { const z = -0.17 * L; strip(S, z + 6, 0.06, 3.6, 3, 4, { frame: 0x9aa2a4, lit: 1, x: 0.1 }); S.box(1, 3.5, z + 6, 2, 0.2, 5.4, COAL, M.GLOSS); }
    }
    if (i === 2) { // Halsted Street: seams, the hanging bay, a small blue sign
      for (let y = 3; y < H; y += 2.3) sheet(S, -L, L, y - 0.03, y + 0.03, 0x24262b, 0, 0.02);
      const z = -3.2, w = 6.4; S.box(0.55, 11.8, z, 1.1, 15.2, w, 0x23454f, M.GLOSS, 'k'); glaze(S, 1.12, 4.3, 19.3, z - w / 2 + 0.1, z + w / 2 - 0.1, 5, 10, { glass: 0x2f8aa0, bar: 0x1f3a44, seed: 5, lit: 0.35, wide: 0.12 });
      strip(S, 6.6, 9.2, 1.5, 4.4, 1, { frame: 0x2d7f8e, glass: 0x4aa3b8, lit: 0.9 }); glaze(S, 0.05, 0.4, 3.5, -L + 1, L - 1, 10, 1, { glass: 0x2f4a55, bar: 0x23262a, lit: 0.8 });
    }
    if (i === 0) for (let f = 0; f < 5; f++) for (const z of parts(-L + 1, L - 1, 4)) strip(S, z, 1.2 + f * 4.05, 3, 1.7, 2, { frame: 0x23262a, seed: f });
  });
  // The dark skin leans out at the foot of the end wall, as a fin at both corners.
  const p = k.wall(139.87, 1380.26, 139.39, 1358.54, 4.75), S = p.draw; for (const z of [10.86, -10.86]) for (const [y0, y1, d0, d1] of [[0, 2, 1.5, 0.9], [2, 5, 0.9, 0.4], [5, 9, 0.4, 0.08], [9, H, 0.08, 0.05]]) { const e = Math.sign(z), a = z, b = z - e * 1.1, F = e > 0 ? [a, b] : [b, a]; S.quad([d0, y0 - (y0 ? 0 : 0.6), F[0]], [d0, y0 - (y0 ? 0 : 0.6), F[1]], [d1, y1, F[1]], [d1, y1, F[0]], COAL, M.GLOSS); for (const s of [a, b]) S.quad([0, y0 - (y0 ? 0 : 0.6), s], [d0, y0 - (y0 ? 0 : 0.6), s], [d1, y1, s], [0, y1, s], COAL, M.GLOSS, true); if (!y0) p.bump(0, 1.3, Math.min(a, b), Math.max(a, b), -0.5, 3); }
}
const f0 = (u: number) => (u < 0 ? 1 : 2);

// -------------------------------------------------- 18th District, police ----
/** 1160 North Larrabee, 2001, after a photo: a hall of dark glass behind square columns of steel under a white roof that reaches far out, and beside it a wall of
 *  brown brick with a chequered band. */
export function police(k: Kit) {
  const H = 8.6, OCHRE = 0x9b7f68, ring: XZ[] = [[519.29, 1833.24], [521.04, 1907.67], [522.61, 1907.63], [522.85, 1917.9], [534.99, 1917.62], [534.73, 1906.26], [548.64, 1905.93], [548.12, 1883.69], [548.41, 1848.91], [548.51, 1829.94], [531.11, 1830.35], [531.17, 1832.95]];
  whole(k, { ring, y: 5.15, h: H, wall: OCHRE, coping: 0xd8d5ca, parapet: 0.6 }, (S, l, i, p) => {
    const L = l / 2; sheet(S, -L, L, -1, H, OCHRE, B); sheet(S, -L, L, -1, 0.5, 0xbdb39d, CUT, 0.03);
    if (i === 7) { sheet(S, -L, L, -1, H, 0x24282b, 0, 0.02); glaze(S, 0.05, 0.2, 7.9, -L, L, 20, 4, { glass: 0x2b3438, bar: 0xb7bcbc, seed: 3, lit: 0.5, wide: 0.08 }); strip(S, -L + 5.5, 0.05, 3.4, 2.7, 4, { frame: 0xb7bcbc, lit: 1, x: 0.07 }); }
    else if (i === 8 || i === 6) {
      for (const z of parts(-L + 0.8, L - 0.8, i === 8 ? 7 : 8)) strip(S, z, 6.1, 0.7, 1.5, 1, { seed: z });
      const n = Math.round(l / 0.42); for (let j = 0; j < n; j++) for (const r of [0, 1]) if ((j + r) % 2) { const z = -L + (l * (j + 0.5)) / n; sheet(S, z - l / n / 2, z + l / n / 2, 4.9 + r * 0.42, 5.32 + r * 0.42, 0xdccfb0, CUT, 0.025); }
      if (i === 8) p.board(13, 0.7, (c, W, h) => { c.clearRect(0, 0, W, h); write(c, 'CHICAGO POLICE DEPARTMENT', W / 2, h / 2, W * 0.98, h * 0.8, '#eceae2', { weight: 700 }); }, 0.09, 4.35, 0.5, { on: true, cut: true, px: 64 });
    } else if (l > 8) for (const y of [1.6, 5.6]) for (const z of parts(-L + 1, L - 1, Math.round(l / 5))) strip(S, z, y, 2, 1.3, 2, { seed: z + y });
  });
  // The roof over the hall, its columns, the canopy at the door.
  const q = k.wall(548.12, 1883.69, 548.41, 1848.91, 5.15), S = q.draw; S.box(0.7, 8.35, 0.2, 5.4, 0.35, 36.4, 0xe4e4df, CUT); S.box(0.95, 8.85, 0.2, 5.9, 0.66, 36.9, 0xd3d5d2, M.GLOSS); q.block([[-0.5, -18], [3.9, -18], [3.9, 18.6], [-0.5, 18.6]], 8.2, 9.2);
  for (const z of parts(-17.4, 17.8, 6)) { const y = q.under(2.7, z); S.box(2.7, (y + 8.2) / 2 - 0.05, z, 0.62, 8.2 - y + 0.1, 0.62, 0xa3a8a8, M.GLOSS, 'tb'); q.block([[2.39, z - 0.31], [3.01, z - 0.31], [3.01, z + 0.31], [2.39, z + 0.31]], y - 0.3, 8.2); }
  S.box(1.3, 3.0, -11.9, 2.4, 0.22, 4.6, 0xc9cccb, M.GLOSS); q.board(3.4, 0.42, (c, W, h) => { c.clearRect(0, 0, W, h); write(c, 'NEAR NORTH', W / 2, h / 2, W * 0.96, h * 0.86, '#e9e9e4', { weight: 700 }); }, 2.52, 3.36, -11.9, { cut: true });
  // Flags, stone planters and posts of steel on the sidewalk.
  pole(q, 5.3, -14.4, 9); pole(q, 5.3, -16.8, 9, 'city');
  for (const z of [-7, -2, 3, 8, 13]) { const y = q.under(5.4, z); q.box(5.4, y + 0.42, z, 1.1, 1, 1.1, 0xcdbfa2, CUT, 'b'); S.ball(5.4, y + 0.95, z, 0.45, 0.35, 0.45, 6, 0x4f7a42, M.FOLIAGE); for (const e of [1.2, 2.4]) { const v = q.under(5.4, z + e); S.cyl(5.4, z + e, v - 0.1, v + 0.95, 0.09, 0.09, 7, 0xb4b8b8, M.GLOSS); q.post(5.4, z + e, 0.1, v, v + 0.95); } }
}

// ------------------------------------------------------------- Jenner School ----
/** 1119 North Cleveland, opened in 2000, after a photo across Cleveland Avenue and a view from the air: orange brick under a toothed white edge; three rows of white windows in front of a taller slab,
 *  a tower at each end with a tall strip of glass, doors in the middle under a curved canopy, and a hall to the north. */
export function jenner(k: Kit) {
  const OR = 0xc4875a, RD = 0xa66a49, CRM = 0xece7da, y = 5.2, north: XZ[] = [[744.9, 1935.8], [745.4, 1961.8], [774, 1961.8], [773.8, 1954.6], [786.2, 1953.7], [786, 1934.8]], main: XZ[] = [[745.9, 1961.8], [748.1, 2027.2], [749.2, 2034.1], [775.7, 2033.8], [774, 1961.8]];
  const edge = (S: Shape, a: number, b: number, H: number) => { S.box(0.06, H - 0.12, (a + b) / 2, 0.22, 0.26, b - a + 0.1, CRM, CUT, 'k'); const n = Math.max(2, Math.round((b - a) / 0.9)); for (const z of parts(a, b, n)) sheet(S, z - 0.2, z + 0.2, H - 0.52, H - 0.25, CRM, 0, 0.05); }, bands = (S: Shape, a: number, b: number, H: number) => { for (const v of [4.05, 7.75]) if (v < H) sheet(S, a, b, v - 0.09, v + 0.09, CRM, CUT, 0.03); sheet(S, a, b, -1, 0.5, 0xb7ab90, CUT, 0.03); edge(S, a, b, H); };
  const win = { frame: CRM, glass: 0x465a66 };
  whole(k, { ring: north, y, h: 11.4, wall: OR, coping: CRM, roof: 0xe2dfd6, parapet: 0.6 }, (S, l) => { const L = l / 2; sheet(S, -L, L, -1, 11.4, OR, B); bands(S, -L, L, 11.4); if (l < 9) return; sheet(S, -L, L, 7.95, 9.9, RD, B, 0.02); const n = Math.max(2, Math.round(l / 7)); for (const z of parts(-L + 0.6, L - 0.6, n)) for (const u of [-1, 1]) { strip(S, z + u, 8.1, 1.4, 1.6, 2, { ...win, seed: z + u, x: 0.02 }); strip(S, z + u, 0.8, 1.3, 2.6, 2, { ...win, seed: z - u, rail: 0.7 }); } });
  whole(k, { ring: main, y, h: 11.6, wall: OR, coping: CRM, roof: 0xe2dfd6, parapet: 0.6 }, (S, l, i) => {
    const L = l / 2; sheet(S, -L, L, -1, 11.6, OR, B); bands(S, -L, L, 11.6); if (l < 9) return; const a = -L + (i === 3 ? 7.2 : 0.6), b = L - 6.6, n = Math.round((b - a) / 2.9); if (i === 0 || i === 3) sheet(S, a, b, 7.95, 10.2, RD, B, 0.02);
    for (const [j, z] of parts(a, b, n).entries()) { if (i !== 0 && i !== 3) { strip(S, z, 4.6, 1.7, 1.7, 2, { ...win, seed: z }); strip(S, z, 8.3, 1.7, 1.7, 2, { ...win, seed: z + 1 }); continue; } strip(S, z, 4.8, 1.9, 1.8, 2, { ...win, seed: j }); strip(S, z, 8.2, 1.9, 1.7, 2, { ...win, seed: j + 40, x: 0.02 }); if (i || Math.abs(z - (a + b) / 2) > 8) strip(S, z, 0.7, 1.7, 2.8, 2, { ...win, seed: j + 80, rail: 0.7 }); }
    if (i) return; const m = (a + b) / 2; strip(S, m, 0.05, 9, 3.1, 9, { frame: 0x8f979a, lit: 1 }); // doors, and the canopy that swings out over them
    const N = 8, P = (t: number, h: number) => [0.3 + 3.4 * (1 - t * t), h, m + t * 8]; for (let j = 0; j < N; j++) { const t = -1 + (2 * j) / N, u = t + 2 / N; S.quad(P(u, 3.35), P(t, 3.35), P(t, 3.95), P(u, 3.95), 0xd9dcda, M.GLOSS); S.quad([0, 3.95, m + u * 8], P(u, 3.95), P(t, 3.95), [0, 3.95, m + t * 8], CRM, CUT); S.quad([0, 3.35, m + t * 8], P(t, 3.35), P(u, 3.35), [0, 3.35, m + u * 8], CRM, CUT); }
  });
  // The taller slab behind, and the towers at its ends that come forward to the street.
  const p = k.at(760, 1998, 0, y), slab: XZ[] = [[755.5, 1967.5], [757.3, 2027.6], [775.55, 2027.3], [774.1, 1967.3]], tall = (ring: XZ[]) => block(p, ring, -1, 18.6, 0xe2dfd6, (S, l, i) => { const L = l / 2; sheet(S, -L, L, -1, 18.6, OR, B); edge(S, -L, L, 18.6); for (const v of [7.75, 11.4]) sheet(S, -L, L, v - 0.09, v + 0.09, CRM, CUT, 0.03); if (i === 0) { sheet(S, -1.55, 1.55, 0.1, 16, CRM, CUT, 0.04); glaze(S, 0.06, 0.3, 15.8, -1.35, 1.35, 3, 9, { glass: 0x465a66, bar: 0xb9bfc0, lit: 0.5, seed: l, wide: 0.1 }); } });
  block(p, slab, 11, 17, 0xe2dfd6, (S, l, i) => { const L = l / 2; sheet(S, -L, L, 11, 17, OR, B); edge(S, -L, L, 17); if (i === 2) for (const z of parts(-L + 1, L - 1, 12)) strip(S, z, 12.6, 3, 1.8, 3, { ...win, seed: z }); });
  tall([[745.7, 1961.3], [745.95, 1967.8], [774.2, 1967.6], [774.1, 1961.3]]); tall([[747.9, 2027.2], [748.85, 2034.4], [775.95, 2034.1], [775.75, 2027]]);
  pole(k.at(745.2, 2011.5, 0), -0.6, 0, 8.5);
}

// ------------------------------------------------------------ Salazar School ----
/** 160 West Wendell, built in 1883 as North Division High School by Julius Ender, after photos: red brick on a foot of limestone, tall sashes in twos and threes under hoods of cream stone,
 *  three round arches over the doors, a wide cornice of painted metal with a pediment in the middle. */
export function salazar(k: Kit) {
  const RED = 0xad5439, CR = 0xe4d8ba, ME = 0xcfc3a4, FT = 0xcbbf9f, H = 16.6, ring: XZ[] = [[1319.4, 2036.6], [1319.6, 2060.6], [1331.4, 2060.5], [1331.4, 2061.9], [1346.8, 2061.7], [1346.8, 2060.3], [1357.3, 2060.2], [1357.05, 2036.2]], F = [2.5, 7.1, 11.7];
  const sash = (S: Shape, z: number, y: number, h: number, s: number) => { sheet(S, z - 0.62, z + 0.62, y, y + h, 0xe9e6da, 0, 0.02); sheet(S, z - 0.52, z + 0.52, y + 0.08, y + h - 0.08, 0x44606c, rnd(s + z + y) > 0.6 ? M.WINDOW : M.GLASS, 0.035); sheet(S, z - 0.52, z + 0.52, y + h * 0.5 - 0.04, y + h * 0.5 + 0.04, 0xe9e6da, 0, 0.05); sheet(S, z - 0.025, z + 0.025, y, y + h, 0xe9e6da, 0, 0.045); if (rnd(s * 3 + z) > 0.8) S.box(0.22, y + 0.3, z, 0.42, 0.42, 0.7, 0xcac9bf); };
  /** `m` windows side by side with one hood over all of them, its ends hanging down, and a sill. */
  const set = (S: Shape, z: number, m: number, f: number) => { const y = F[f], h = f ? 3 : 3.2, w = m * 1.5; for (let i = 0; i < m; i++) sash(S, z - w / 2 + 1.5 * (i + 0.5), y, h, f * 7 + m); S.box(0.09, y - 0.12, z, 0.24, 0.22, w + 0.3, CR, CUT, 'k'); S.box(0.1, y + h + 0.22, z, 0.24, 0.42, w + 0.3, CR, CUT, 'k'); S.box(0.1, y + h + 0.48, z, 0.2, 0.2, w - 0.5, CR, CUT, 'k'); for (const s of [1, -1]) S.box(0.09, y + h - 0.28, z + s * (w / 2 + 0.05), 0.2, 0.62, 0.26, CR, CUT, 'k'); };
  whole(k, { ring, y: 5.35, h: H, wall: RED, coping: ME, parapet: 0.5 }, (S, l, i, q) => {
    const L = l / 2; sheet(S, -L, L, 1.7, H, RED, B); sheet(S, -L, L, -1, 1.7, FT, M.STONE, 0.05); S.box(0.09, 1.75, 0, 0.26, 0.2, l + 0.1, CR, CUT, 'k'); for (const y of [6.55, 11.15]) S.box(0.06, y, 0, 0.16, 0.2, l + 0.06, CR, CUT, 'k');
    // Cornice: a frieze, brackets, a slab that reaches out.
    S.box(0.08, H - 1.25, 0, 0.22, 0.3, l + 0.1, ME, 0, 'k'); S.box(0.24, H - 0.72, 0, 0.5, 0.24, l + 0.5, ME, 0, 'k'); S.box(0.42, H - 0.3, 0, 0.9, 0.34, l + 0.9, 0xe6dcc2, 0, 'k'); S.box(0.5, H - 0.05, 0, 1.06, 0.18, l + 1.1, ME, 0, 'k'); if (l > 3) { const n = Math.round(l / 0.9); for (const z of parts(-L, L, n)) S.box(0.28, H - 0.55, z, 0.5, 0.34, 0.2, 0xe6dcc2, 0, 'kt'); }
    if (l < 3) return;
    if (i === 3) { // the middle of the front
      for (const f of [0, 1, 2]) { for (const s of [1, -1]) set(S, s * 5.6, 2, f); if (f) set(S, 0, 3, f); }
      for (const z of [-1.95, 0, 1.95]) { win3(S, z); } S.box(0.3, 6.75, 0, 0.7, 0.3, 7.6, CR, CUT, 'k'); S.box(0.24, 7.0, 0, 0.5, 0.24, 7.2, CR, CUT, 'k'); q.board(5.6, 0.42, (c, W, h) => { c.fillStyle = '#e4d8ba'; c.fillRect(0, 0, W, h); write(c, 'NORTH DIVISION HIGH SCHOOL', W / 2, h / 2, W * 0.96, h * 0.72, '#6a5a40', { weight: 700 }); }, 0.2, 6.35, 0, { on: true });
      for (let j = 0; j < 4; j++) S.box(0.5 + j * 0.3, 0.5 - j * 0.17, 0, 1, 0.4, 6.4, FT, CUT, 'kb'); q.bump(0, 1, -3.2, 3.2, -0.4, 0.68);
      S.box(0.3, H + 0.5, 0, 0.7, 1, 9, ME, 0, 'b'); S.box(0.36, H + 1.02, 0, 0.9, 0.16, 9.4, 0xe6dcc2); S.quad([0.72, H + 1.1, 3.4], [0.72, H + 1.1, -3.4], [0.72, H + 2.3, 0], [0.72, H + 2.3, 0], ME, 0, true); S.disc(0.74, H + 1.55, 0, 0.42, 12, 0xe6dcc2); S.box(0.4, H + 2.45, 0, 0.5, 0.4, 0.6, 0xe6dcc2);
    } else { const groups = l < 13 ? [2, 3] : l < 26 ? [3, 2, 2, 3] : [3, 2, 3, 2, 3, 2, 3], total = groups.reduce((s, m) => s + m * 1.5, 0), gap = (l - total) / (groups.length + 1); let z = L - gap; for (const m of groups) { for (const f of [0, 1, 2]) set(S, z - m * 0.75, m, f); strip(S, z - m * 0.75, 0.35, m * 1.1, 0.95, m, { frame: 0xe9e6da }); z -= m * 1.5 + gap; } }
    function win3(T: Shape, z: number) { sheet(T, z - 0.75, z + 0.75, 0.75, 4.4, 0x2c3338, 0, 0.03); strip(T, z, 0.8, 1.3, 2.7, 2, { frame: 0xe9e6da, lit: 1, x: 0.04 }); const N = 8; for (let j = 0; j < N; j++) { const a = (Math.PI * j) / N, b = (Math.PI * (j + 1)) / N, P = (t: number, r: number, x: number) => [x, 4.4 + Math.sin(t) * r, z + Math.cos(t) * r]; T.quad([0.04, 4.4, z], [0.04, 4.4, z], P(b, 0.78, 0.04), P(a, 0.78, 0.04), 0x44606c, M.WINDOW); T.quad(P(a, 0.78, 0.2), P(a, 1.22, 0.2), P(b, 1.22, 0.2), P(b, 0.78, 0.2), j % 2 ? CR : 0xd6c9a8, CUT); T.quad(P(a, 1.22, 0.2), P(a, 1.22, 0), P(b, 1.22, 0), P(b, 1.22, 0.2), CR, CUT); } for (const s of [1, -1]) T.box(0.12, 2.55, z + s * 0.97, 0.3, 3.7, 0.4, CR, CUT, 'kb'); }
  });
  // Sign on two posts in the corner of the yard, and the iron fence along Wendell Street with its gate at the doors.
  const s = k.at(1314.5, 2061.5, -Q), D = s.draw; for (const z of [-1.1, 1.1]) D.box(0, 1.6, z, 0.16, 3.4, 0.16, 0x33383c); D.box(0, 2.7, 0, 0.3, 1.5, 2.8, 0x33383c); s.bump(-0.2, 0.2, -1.4, 1.4, -0.3, 3.4); for (const a of [0, Math.PI]) s.board(2.6, 1.3, (c, W, h) => { box(c, 0, 0, W, h, '#f2efe4'); box(c, 0, 0, W, h * 0.34, '#8c2f33'); write(c, 'SALAZAR SCHOOL', W / 2, h * 0.17, W * 0.9, h * 0.2, '#ffffff', { weight: 700 }); write(c, 'WELCOME', W / 2, h * 0.56, W * 0.6, h * 0.18, '#2b2b2b', { weight: 700 }); write(c, 'BIENVENIDOS', W / 2, h * 0.8, W * 0.7, h * 0.16, '#2b2b2b', { weight: 700 }); }, a ? -0.17 : 0.17, 2.7, 0, { a, key: 'slz' });
}
