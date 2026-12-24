import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { inRing } from '../../world/collision';
import { SPOTS } from '../records/spots';
import { dice } from '../shows/kit';
import { box, SERIF, warm, write, type Kit, type Place } from './kit';
import { drift, Meadow } from './meadow';
import { flat, type XZ } from './roofs';

/** The Alfred Caldwell Lily Pool: a quiet, dark pond between ledges of thin-bedded limestone, with a terrace of flagstones, two shelters
 *  of heavy timber, a round bench under the trees, and lilies from bank to bank in summer. */

/** The pond, from the map. */
export const POND: XZ[] = [[1305.24, -594.51], [1308.21, -584.87], [1314.7, -574.25], [1314.27, -566.81], [1312.18, -560.47], [1312.53, -553.86], [1315.05, -550.68], [1319.6, -549.21], [1325.23, -543.53], [1328.46, -532.67], [1324.12, -517.15], [1324.68, -505.84], [1327.13, -499.31], [1330.02, -496.54], [1333.25, -496.54], [1337.14, -497.98], [1339.48, -510.95], [1344.26, -521.36], [1343.81, -528.8], [1335.91, -536.1], [1330.06, -546.98], [1329.89, -576.66], [1328.35, -587.25], [1321.88, -597.73], [1318.43, -600.94], [1315.32, -601.93], [1309.68, -601.99], [1305.87, -599.27]];
/** The way of a raft that ends at the bank (landmarks/records/pool.ts): no lilies on it. */
const RAFT: [XZ, XZ] = [[SPOTS.pool.rx - 0.3, SPOTS.pool.rz + 0.2], [SPOTS.pool.x, SPOTS.pool.z]];
/** Middle of the terrace with its two shelters, its turn, and the middle of the round bench east of the water. */
export const PAVILION: XZ = [1322.2, -538.4], TURN = 0.296, COUNCIL: XZ = [1348.6, -556];
/** Footpaths around the water, to keep plants and stones off them. */
const PATHS: XZ[][] = [[[1306.4, -607.38], [1302.86, -601.61], [1301.64, -592.62], [1304.2, -582.65], [1307.76, -576.23], [1309.1, -570.46], [1306.65, -564.48], [1305.76, -556.71], [1308.21, -550.07], [1318.11, -541.53], [1319.45, -531.67], [1317.11, -525.58], [1315.55, -514.72], [1319.46, -498.31], [1322.68, -492.99], [1326.35, -490.01], [1331.8, -488.34], [1342.21, -489.31]], [[1306.4, -607.38], [1313.65, -609.03], [1318.66, -608.14], [1324.29, -603.08], [1327.44, -598.72], [1330.34, -591.85], [1333.12, -580.22], [1335.35, -576.55], [1337.58, -567.47], [1341.58, -560.83], [1342.2, -555.92], [1342.14, -548.08], [1344.37, -542.31], [1350.15, -535.23], [1353.27, -524.37], [1358.39, -515.28]], [[1352.03, -528.67], [1347.28, -525.89], [1343.82, -516.81], [1345, -512.19], [1344.25, -508.32], [1346.5, -503.42]]];

const STONE = [0xc2b9a5, 0xafa591, 0xd0c8b6, 0xa3998a, 0xbab09a], WOOD = 0x6a4a3a, INNER = 0x4b382e, TOP = 0x82716a, B = M.BOARDS;
type P3 = [number, number, number];
const FLAT = new Float32Array(POND.flat());
const seg = (x: number, z: number, a: XZ, b: XZ) => { const ex = b[0] - a[0], ez = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez))); return Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t); };
/** Distance to the nearest path. */
const track = (x: number, z: number) => { let d = 1e9; for (const P of PATHS) for (let i = 0; i + 1 < P.length; i++) d = Math.min(d, seg(x, z, P[i], P[i + 1])); return d; };
/** Distance to the shore, negative in the water. */
const shore = (x: number, z: number) => { let d = 1e9; for (let i = 0; i < POND.length; i++) d = Math.min(d, seg(x, z, POND[i], POND[(i + 1) % POND.length])); return inRing(FLAT, x, z) ? -d : d; };

// -------------------------------------------------------------- stones ----
/** Upright sides and a level top for an outline of any turn. No side that lies whole behind `back`. */
function prism(S: Shape, ring: XZ[], y0: number, y1: number, color: number, code: number = M.ROCK, top = color, back = -1e9) {
  let a = 0; ring.forEach(([x, z], i) => { const [u, v] = ring[(i + 1) % ring.length]; a += x * v - u * z; }); const R = a > 0 ? [...ring].reverse() : ring;
  R.forEach((p, i) => { const q = R[(i + 1) % R.length]; if (p[0] < back && q[0] < back) return; S.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], color, code); });
  for (let i = 1; i + 1 < R.length; i += 2) { const p = R[0], q = R[i], r = R[i + 1], s = R[Math.min(i + 2, R.length - 1)]; S.quad([p[0], y1, p[1]], [q[0], y1, q[1]], [r[0], y1, r[1]], [s[0], y1, s[1]], top, 0); }
}
/** Broken outline of a flat stone, `d` deep and `w` wide. */
const broken = (x: number, z: number, d: number, w: number, r: () => number): XZ[] => ([[0.5, 0.32], [0.46, -0.36], [0.05, -0.5], [-0.5, -0.4], [-0.48, 0.38], [0.02, 0.5]] as XZ[]).map(([u, v]) => [x + d * (u + (r() - 0.5) * 0.17), z + w * (v + (r() - 0.5) * 0.15)]);
/** Flat stones on top of each other from y0 up to y1, each a little out of line. Gives the outline of the top one. Stones whose top lies below `wet` are not drawn: the water is dark. Nor are the backs of those below `bank`: they stick in it. */
function stack(S: Shape, x: number, z: number, d: number, w: number, y0: number, y1: number, r: () => number, back = 0.06, wet = -99, bank = -99) {
  let y = y0, R: XZ[] = [], i = 0; while (y < y1 - 0.03) { const t = Math.min(y1 - y, 0.09 + r() * 0.085), k = 1 - r() * 0.16; R = broken(x - back * i + (r() - 0.5) * 0.2, z + (r() - 0.5) * 0.24, d * k, w * (1 - r() * 0.14), r); const c = STONE[Math.floor(r() * 5)]; if (y + t > wet) prism(S, R, y - 0.01, y + t, c, M.ROCK, c, y + t < bank ? x - back * i - d * 0.3 : -1e9); y += t; i++; } return R;
}

// --------------------------------------------------------------- banks ----
/** All round the water: ledges here, plants there, and dark stone at the foot of the bank everywhere. */
function banks(k: Kit, water: number, P: Meadow) {
  const r = dice(4242), p = k.at(1326, -548, 0, water), D = p.draw, inside = (x: number, z: number) => { const c = Math.cos(TURN), s = Math.sin(TURN), dx = x - PAVILION[0], dz = z - PAVILION[1], u = dx * c - dz * s, v = dx * s + dz * c; return u > -4 && u < 5.4 && v > -9.6 && v < 9.4; };
  POND.forEach((a, i) => {
    const b = POND[(i + 1) % POND.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 1.75)), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, s = inRing(FLAT, (a[0] + b[0]) / 2 + uz * 0.5, (a[1] + b[1]) / 2 - ux * 0.5) ? 1 : -1, nx = uz * s, nz = -ux * s; // n points to the water
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, W = l / n, q = (o: number, e: number): XZ => [x + nx * o + ux * e * W * 0.52 - 1326, z + nz * o + uz * e * W * 0.52 + 548], h = k.ground(x - nx * 0.8, z - nz * 0.8) - water;
      if (inside(x, z)) continue;
      { const [u, v] = s > 0 ? [q(0.1, 1), q(0.1, -1)] : [q(0.1, -1), q(0.1, 1)], [e, f] = s > 0 ? [q(-0.7, 1), q(-0.7, -1)] : [q(-0.7, -1), q(-0.7, 1)]; D.quad([v[0], -0.4, v[1]], [u[0], -0.4, u[1]], [u[0], h * 0.55, u[1]], [v[0], h * 0.55, v[1]], 0x6d6455, M.ROCK); D.quad([v[0], h * 0.55, v[1]], [u[0], h * 0.55, u[1]], [e[0], h + 0.03, e[1]], [f[0], h + 0.03, f[1]], 0x7d7565, M.ROCK); }
      const ledge = drift(x, z, 13, 3), wide = W * (1.05 + r() * 0.35), A = Math.atan2(-nz, nx);
      if (ledge > 0.4) {
        // One stack at the water, a second step behind it where the bank is high enough for one.
        p.frame(x - nx * 0.35 - 1326, 0, z - nz * 0.35 + 548, A); const top = Math.max(0.25, h + 0.05 + (r() - 0.5) * 0.16), R = stack(D, 0.05, 0, 1.5, wide, -0.3, top, r, 0.06, -0.04, h - 0.03); turn(p, R, -0.4, top);
        if (ledge > 0.62 && track(x - nx * 1.9, z - nz * 1.9) > 2.2) { const y1 = top + 0.24 + r() * 0.3, R2 = stack(D, -1.25, (r() - 0.5) * 0.6, 1.25, wide * 0.9, h - 0.1, y1, r); turn(p, R2, h - 0.2, y1); if (ledge > 0.74) { const R3 = stack(D, -2.1, (r() - 0.5) * 0.8, 0.95, wide * 0.8, h, y1 + 0.3, r); turn(p, R3, h, y1 + 0.3); } }
        p.frame();
      } else if (r() < 0.85) { for (const [o, e] of [[0.35, -0.45], [0.05, 0.4]]) { const X = x + nx * o + ux * e * W, Z = z + nz * o + uz * e * W, c = r(); if (track(X, Z) < 1.5) continue; if (o > 0.2 && c < 0.6) P.reeds(X, water, Z, 0.7 + r() * 0.35); else P.sedge(X, Math.max(water, k.ground(X, Z)), Z, 1.2 + r() * 0.7); } }
      // Up the bank: ferns and grass, flowers in between.
      for (let e = 0; e < 2; e++) { const o = 1.7 + r() * 3.6, X = x - nx * o + ux * (r() - 0.5) * W, Z = z - nz * o + uz * (r() - 0.5) * W, c = r(); if (track(X, Z) < 1.5 || shore(X, Z) < 1.2 || (ledge > 0.62 && o < 3)) continue; const y = k.ground(X, Z); if (c < 0.4) P.sedge(X, y, Z, 1.5 + r() * 0.8); else if (c < 0.72) P.grass(X, y, Z, 0.8 + r() * 0.4); else P.bloom(X, y, Z, c < 0.8 ? 1 : c < 0.9 ? 3 : 0, 0.8 + r() * 0.3); }
    }
  });
}
/** What stands on a turned frame is solid too. */
function turn(p: Place, R: XZ[], y0: number, y1: number) { const X = R.map((q) => q[0]), Z = R.map((q) => q[1]), m = 0.08; p.bump(Math.min(...X) + m, Math.max(...X) - m, Math.min(...Z) + m, Math.max(...Z) - m, y0, y1); }

// ------------------------------------------------------------- terrace ----
/** The flagstones at the water, half a metre above it, and behind them a second level that meets the path. */
const QUAY = 0.6, BACK = 0.98;
const FRONT: XZ[][] = [[[1.5, 8.9], [3.7, 8.7], [4.35, 7.0], [1.5, 6.5]], [[1.5, 6.4], [4.4, 6.9], [5.0, 5.3], [4.92, 1.1], [1.5, 0.4]], [[1.5, 0.3], [4.92, 1.0], [4.86, -3.7], [1.5, -3.9]], [[1.5, -4.0], [4.86, -3.8], [4.55, -8.1], [2.6, -9.0], [1.4, -6.6]]];
const REAR: XZ[][] = [[[-2.1, 7.4], [1.55, 7.0], [1.5, 3.3], [-2.2, 3.1]], [[-2.2, 3.0], [1.2, 3.2], [0.75, 1.6], [0.65, 0.1], [0.8, -1.4], [1.2, -2.6], [-2.1, -2.7]], [[-2.1, -2.8], [1.4, -2.7], [1.5, -6.5], [-1.7, -6.9]]];
const STEP: XZ[] = [[-0.4, 3.6], [1.75, 3.5], [1.35, 1.7], [1.25, 0.1], [1.4, -1.5], [1.75, -2.9], [-0.4, -3]];

function terrace(k: Kit, water: number) {
  const p = k.at(PAVILION[0], PAVILION[1], TURN, water), D = p.draw, T = p.thin, r = dice(77);
  const shrink = (R: XZ[], d: number): XZ[] => { const cx = R.reduce((a, q) => a + q[0], 0) / R.length, cz = R.reduce((a, q) => a + q[1], 0) / R.length; return R.map(([x, z]) => { const l = Math.hypot(x - cx, z - cz); return [cx + ((x - cx) * (l - d)) / l, cz + ((z - cz) * (l - d)) / l]; }); };
  const TONE = [0xcfc7b5, 0xc5bcaa, 0xd6cfbf, 0xcac1ae];
  FRONT.forEach((R, i) => { prism(D, shrink(R, 0.03), QUAY - 0.15, QUAY, TONE[i], M.ROCK); prism(D, shrink(R, 0.2), QUAY - 0.29, QUAY - 0.13, STONE[1]); prism(D, shrink(R, 0.1), QUAY - 0.42, QUAY - 0.27, STONE[3]); prism(D, shrink(R, 0.42), -0.5, QUAY - 0.4, 0x6d6455); p.block(R, -0.5, QUAY); });
  D.quad([1.4, QUAY - 0.03, 8.6], [4.2, QUAY - 0.03, 6.6], [4.2, QUAY - 0.03, -8], [1.4, QUAY - 0.03, -6.6], 0x6b6353);
  prism(D, STEP, 0.3, (QUAY + BACK) / 2, STONE[0]); p.block(STEP, 0, (QUAY + BACK) / 2);
  REAR.forEach((R, i) => { prism(D, shrink(R, 0.03), BACK - 0.13, BACK, TONE[(i + 2) % 4], M.ROCK); prism(D, shrink(R, 0.12), 0.2, BACK - 0.11, STONE[(i * 2) % 5]); p.block(R, 0, BACK); });
  // Flat stones lead from the path to the back of the terrace.
  for (const [x, z, w] of [[-2.9, 1.9, 1.5], [-2.8, -0.2, 1.6], [-2.75, -2.1, 1.4]]) { const y = p.under(x, z); prism(D, broken(x, z, 1.2, w, r), y - 0.2, y + 0.05, TONE[1]); }

  // Stone at the feet of the posts and at both ends, ledges up the slope behind the path.
  const heap = (x: number, z: number, d: number, w: number, y0: number, y1: number) => { stack(D, x, z, d, w, y0, y1, r, 0.02); p.block([[x - d * 0.42, z - w * 0.42], [x + d * 0.42, z - w * 0.42], [x + d * 0.42, z + w * 0.42], [x - d * 0.42, z + w * 0.42]], y0 - 0.2, y1); };
  heap(2.35, 5.75, 1.7, 2.3, QUAY, 1.32); heap(2.3, -4.1, 1.6, 1.5, QUAY, 1.28); heap(2.2, -6.9, 1.6, 1.9, QUAY, 1.36); heap(2.7, 9.2, 2.3, 1.9, -0.3, 1.5); heap(1.0, -8.9, 2.2, 1.7, -0.2, 1.25); heap(-2.3, 8.6, 1.5, 1.5, 0.4, 1.55); heap(-2.1, -8.1, 1.7, 1.4, 0.4, 1.5);
  for (const [x, z, w, h] of [[-5.6, 3.4, 2.4, 0.5], [-5.7, 0.9, 2.6, 0.5], [-5.6, -1.7, 2.4, 0.5], [-6.9, 2.1, 2.6, 0.5], [-7.0, -0.7, 2.6, 0.45]]) { const y = p.under(x, z); heap(x, z, 1.25, w, y - 0.3, y + h); }

  // Two shelters. Everything in them lies: walls of thin courses, beams on beams, a frame of boards with open slots, a deck of slats.
  for (const [zc, s] of [[5.3, 1], [-5.35, -1]] as const) {
    const post = (x: number, z: number, y: number) => { for (const e of [-0.15, 0.15]) D.box(x, (y + 3.12) / 2, z + e, 0.26, 3.12 - y, 0.17, e < 0 ? WOOD : INNER, B, 'tb'); p.post(x, z, 0.24, y - 0.3, 3.1); };
    post(2.0, zc + s * 1.55, 1.2); post(2.0, zc - s * 0.85, 1.2); post(-1.75, zc + s * 1.75, BACK); post(-1.75, zc - s * 1.5, BACK);
    // Back wall and a short one at its outer end.
    const wall = (x: number, z0: number, z1: number, h: number, across = false) => { const l = Math.abs(z1 - z0), n = Math.max(1, Math.round(l / 1.15)); for (let y = BACK - 0.6, j = 0; y < BACK + h - 0.02; j++) { const t = 0.075 + r() * 0.05; for (let i = 0; i < n; i++) { const w = l / n + 0.02, c = z0 + (z1 - z0) * ((i + 0.5) / n) + (j % 2 ? 0.12 : -0.12) * (n > 1 ? 1 : 0), o = (r() - 0.5) * 0.1, col = STONE[Math.floor(r() * 5)]; if (across) D.box(c, y + t / 2, x + o, w, t, 0.42, col, M.ROCK, 'b'); else D.box(x + o, y + t / 2, c, 0.42, t, w, col, M.ROCK, 'b'); } y += t; } if (across) p.block([[z0, x - 0.2], [z1, x - 0.2], [z1, x + 0.2], [z0, x + 0.2]], BACK - 0.6, BACK + h); else p.block([[x - 0.2, z0], [x + 0.2, z0], [x + 0.2, z1], [x - 0.2, z1]], BACK - 0.6, BACK + h); };
    wall(-2.05, Math.min(zc - s * 1.35, zc + s * 1.5), Math.max(zc - s * 1.35, zc + s * 1.5), 1.62); wall(zc + s * 2.1, -1.7, -0.3, 1.5, true);
    // Seat along the wall.
    prism(D, broken(-1.4, zc, 0.85, 2.7, r), BACK, BACK + 0.36, STONE[1]); prism(D, broken(-1.38, zc, 0.95, 2.8, r), BACK + 0.36, BACK + 0.46, TONE[2]); p.block([[-1.8, zc - 1.3], [-0.98, zc - 1.3], [-0.98, zc + 1.3], [-1.8, zc + 1.3]], BACK, BACK + 0.46);
    // Beams along and across.
    for (const x of [2.0, -1.75]) for (const e of [-0.2, 0.2]) D.box(x + e, 3.24, zc, 0.12, 0.28, 6.2, e < 0 ? INNER : WOOD, B);
    for (const z of [zc + 1.9, zc + 0.6, zc - 0.6, zc - 1.9]) for (const e of [-0.13, 0.13]) D.box(0.35, 3.49, z + e, 6.4, 0.22, 0.1, INNER, B);
    const x0 = -2.9, x1 = 3.75, z0 = zc - 2.75, z1 = zc + 2.75, frame = (y0: number, y1: number, o: number) => { for (const x of [x0 - o, x1 + o]) D.box(x, (y0 + y1) / 2, zc, 0.09, y1 - y0, z1 - z0 + o * 2 + 0.09, WOOD, B); for (const z of [z0 - o, z1 + o]) D.box((x0 + x1) / 2, (y0 + y1) / 2, z, x1 - x0 + o * 2, y1 - y0, 0.09, WOOD, B); };
    frame(3.38, 3.62, 0); frame(3.86, 4.06, 0.04); for (let i = 0; i <= 11; i++) for (const z of [z0, z1]) D.box(x0 + ((x1 - x0) * i) / 11, 3.74, z, 0.1, 0.26, 0.07, INNER, B, 'tb'); for (let i = 1; i < 9; i++) for (const x of [x0, x1]) D.box(x, 3.74, z0 + ((z1 - z0) * i) / 9, 0.07, 0.26, 0.1, INNER, B, 'tb');
    for (let i = 0; i < 15; i++) D.box((x0 + x1) / 2, 3.9, z0 + 0.25 + (i * (z1 - z0 - 0.5)) / 14, x1 - x0, 0.06, 0.19, i % 3 ? TOP : WOOD, B);
    D.box(1.15, 4.18, zc - s * 0.25, 4.9, 0.22, 2.7, WOOD, B); D.box(1.15, 4.31, zc - s * 0.25, 5.1, 0.06, 2.9, TOP, B); D.box(-1.4, 4.12, zc + s * 0.3, 2.6, 0.12, 3.6, TOP, B); p.block([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 3.38, 4.06); p.block([[-1.3, zc - 1.6], [3.6, zc - 1.6], [3.6, zc + 1.6], [-1.3, zc + 1.6]], 4.06, 4.33);
    for (const [x, z] of [[1.0, zc - s * 0.9], [-0.7, zc + s * 0.9]]) { D.box(x, 2.92, z, 0.2, 0.26, 0.2, 0xffe2a6, M.LAMP); D.box(x, 3.07, z, 0.3, 0.05, 0.3, INNER); D.box(x, 2.77, z, 0.24, 0.04, 0.24, INNER); D.beam([x, 3.08, z], [x, 3.4, z], 0.04, INNER); }
    // Screens of upright slats.
    const screen = (ax: number, az: number, bx: number, bz: number, y0: number, y1: number) => { const l = Math.hypot(bx - ax, bz - az), n = Math.round(l / 0.125), ux = (bx - ax) / l, uz = (bz - az) / l; for (let i = 0; i <= n; i++) { const x = ax + (bx - ax) * (i / n), z = az + (bz - az) * (i / n), w = 0.029; T.quad([x - ux * w, y0, z - uz * w], [x + ux * w, y0, z + uz * w], [x + ux * w, y1, z + uz * w], [x - ux * w, y1, z - uz * w], i % 4 ? WOOD : 0x8a4f36, 0); } for (const y of [y0 + 0.12, y1 - 0.14]) D.beam([ax, y, az], [bx, y, bz], 0.07, INNER, B); p.fence(ax, az, bx, bz, y0 - 0.4, y1); };
    if (s < 0) { screen(2.45, -0.5, 2.45, -3.35, QUAY + 0.32, 2.35); heap(2.45, -0.35, 0.8, 0.7, QUAY, QUAY + 0.36); D.beam([2.45, QUAY, -3.35], [2.45, 2.4, -3.35], 0.12, INNER, B); D.beam([2.45, QUAY, -0.5], [2.45, 2.4, -0.5], 0.1, INNER, B); }
    screen(-1.75, zc - s * 1.65, -1.75, zc - s * 2.7, BACK + 0.1, 3.1); screen(0.1, zc + s * 2.1, 1.75, zc + s * 2.1, BACK + 0.1, 3.1);
  }
  // The long beams that tie both together.
  for (const e of [-0.09, 0.09]) { D.box(-0.6 + e, 3.02, 0, 0.09, 0.26, 17.6, e < 0 ? INNER : WOOD, B); D.box(2.5 + e, 3.02, 0.6, 0.09, 0.26, 9.4, e < 0 ? INNER : WOOD, B); }

  // One true sentence for everybody who wonders about the flowers.
  D.box(-2.35, BACK + 0.45, 0.4, 0.08, 1.1, 0.08, INNER); p.post(-2.35, 0.4, 0.1, BACK, BACK + 1.2); p.board(0.95, 0.55, (q, w, h) => { box(q, 0, 0, w, h, '#4d3d28'); write(q, 'ALFRED CALDWELL', w / 2, h * 0.24, w * 0.86, h * 0.2, '#ead9ab', { font: SERIF, weight: 700 }); ['He cashed in his life insurance', 'to buy the wildflowers.'].forEach((t, i) => write(q, t, w / 2, h * (0.55 + i * 0.22), w * 0.86, h * 0.13, '#ead9ab', { font: SERIF, weight: 400 })); }, -2.42, BACK + 1.1, 0.4, { a: Math.PI, lean: 0.35, px: 300 }); p.frame(-2.4, BACK + 1.1, 0.4, Math.PI); D.quad([-0.23, 0.3, -0.52], [0.17, -0.31, -0.52], [0.17, -0.31, 0.52], [-0.23, 0.3, 0.52], INNER, B); p.frame(); // it faces the path
  for (const [x, z, s] of [[-3.0, -9.4, 1], [-6.4, 6.6, 2]]) birch(p, x, z, s);
}

/** Birch: two or three white stems and a loose crown, bare in winter. */
function birch(p: Place, x: number, z: number, seed: number) {
  const D = p.draw, r = dice(seed * 911 + 3), y = p.under(x, z); for (let i = 0; i < 3; i++) { const a = i * 2.1 + r(), l = 0.5 + r() * 0.9, h = 6.5 + r() * 2.6, c = Math.cos(a), s = Math.sin(a), q = (t: number): P3 => [x + c * (0.12 + l * t), y + h * t - 0.1, z + s * (0.12 + l * t)]; D.tube([q(0), q(0.35), q(0.7), q(1)], [0.13, 0.1, 0.07, 0.03], 6, 0xe6e2d6); for (let j = 1; j < 6; j++) { const m = q(j * 0.12 + r() * 0.05); D.box(m[0] + c * 0.07, m[1], m[2] + s * 0.07, 0.1, 0.05, 0.14, 0x3a3733); } p.post(q(0)[0], q(0)[2], 0.16, y - 0.2, y + h); if (warm()) for (const t of [0.55, 0.78, 1]) { const m = q(t), k = 1.0 + r() * 0.5; D.ball(m[0] + (r() - 0.5) * 1.1, m[1] + 0.3, m[2] + (r() - 0.5) * 1.1, k, k * 0.82, k, 7, [0x9cc45c, 0x8bb550, 0xa8cc6a][i], M.IVY); } } // the crown turns with the trees
}

// ----------------------------------------------------------- the round bench ----
function council(k: Kit) {
  const high = Math.max(...Array.from({ length: 25 }, (_, i) => k.ground(COUNCIL[0] + Math.cos(i * 0.785) * 3.6 * Math.ceil(i / 8) / 3, COUNCIL[1] + Math.sin(i * 0.785) * 3.6 * Math.ceil(i / 8) / 3))), c = k.at(COUNCIL[0], COUNCIL[1], 0, high), E = c.draw, R = 3.9, N = 26, r = dice(5150), deep = Math.min(...Array.from({ length: 8 }, (_, i) => c.under(Math.cos(i * 0.785) * R, Math.sin(i * 0.785) * R)));
  E.cyl(0, 0, deep - 0.3, 0.05, R + 0.2, R + 0.2, 24, 0xc6b799);
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, l = (Math.PI * 2 * R) / N + 0.12; if (Math.abs(a - Math.PI) < 0.3) continue;
    c.frame(Math.cos(a) * R, 0, Math.sin(a) * R, -a);
    for (let j = 0; j < 5; j++) E.box((r() - 0.5) * 0.09, 0.09 + j * 0.092, (r() - 0.5) * 0.08, 0.56 + r() * 0.05, 0.088, l + 0.06, STONE[Math.floor(r() * 5)], M.ROCK, 'b');
    prism(E, broken(0, 0, 0.84, l * 1.12, r), 0.5, 0.59 + r() * 0.02, [0xd3cbba, 0xc7beab, 0xcdc5b3][i % 3]); E.box(0, deep / 2 - 0.2, 0, 0.66, -deep + 0.5, l, STONE[1], M.ROCK, 'tb'); c.bump(-0.36, 0.36, -l / 2, l / 2, deep - 0.3, 0.58); if (i % 3 === 1) c.frame(Math.cos(a) * R, 0, Math.sin(a) * R, Math.PI - a).seat(l, 0.6, [0]); c.frame();
  }
  c.floors.poly(Array.from({ length: 12 }, (_, i): XZ => [COUNCIL[0] + Math.cos(i * 0.5236) * R, COUNCIL[1] + Math.sin(i * 0.5236) * R]), c.y + 0.05, 0.3);
  // Way in: two broad steps between low stones. In the middle a short curved seat.
  for (const [x, h] of [[-R - 0.65, 0.66], [-R - 1.4, 0.33]]) { const y = deep * (1 - h) + 0.02; prism(E, broken(x, 0, 1.0, 2.3, r), y - 0.3, y, 0xcdc5b3); c.block([[x - 0.4, -1.1], [x + 0.4, -1.1], [x + 0.4, 1.1], [x - 0.4, 1.1]], y - 0.4, y); }
  for (const s of [1, -1]) for (const [x, z, h] of [[-R - 0.5, 1.75, 0.42], [-R - 1.6, 2.1, 0.3]]) { const y = c.under(x, s * z); stack(E, x, s * z, 1.05, 1.2, y - 0.2, y + h, r, 0); c.block([[x - 0.4, s * z - 0.45], [x + 0.4, s * z - 0.45], [x + 0.4, s * z + 0.45], [x - 0.4, s * z + 0.45]], y - 0.2, y + h); }
  for (const a of [-0.62, 0, 0.62]) { c.frame(Math.cos(a) * 1.7 - 0.3, 0, Math.sin(a) * 1.7, -a); for (let j = 0; j < 3; j++) E.box((r() - 0.5) * 0.05, 0.09 + j * 0.092, 0, 0.52, 0.088, 1.08, STONE[(j * 2 + 1) % 5], M.ROCK, 'b'); prism(E, broken(0, 0, 0.72, 1.24, r), 0.32, 0.41, 0xd3cbba); c.bump(-0.3, 0.3, -0.55, 0.55, 0, 0.41); c.frame(); }
}

// ------------------------------------------------------------ the fall ----
function fall(k: Kit, water: number) {
  const f = k.at(1306.8, -600.6, -0.75, water), F = f.draw, r = dice(31), S: [number, number, number][] = [[-1.7, 1.55, 3.9], [-0.7, 1.08, 3.4], [0.35, 0.62, 3.7], [1.35, 0.24, 3.0]];
  for (const [x, h, w] of S) { for (const e of [-0.29, 0.02, 0.31]) stack(F, x, e * w, 1.7, w * 0.42, -0.4, h + (e ? (r() - 0.2) * 0.16 : 0), r, 0.01); f.block([[x - 0.65, -w / 2], [x + 0.65, -w / 2], [x + 0.65, w / 2], [x - 0.65, w / 2]], -0.8, h + 0.04); }
  if (!warm()) return;
  S.slice(0, 3).forEach(([x, h], i) => { const d = h - S[i + 1][1]; F.box(x + 0.1, h + 0.03, 0, 1.3, 0.04, 0.9, 0x5b7a78, M.GLASS, 'b'); f.thin.quad([x + 1.02, h - d + 0.05, 0.5], [x + 1.02, h - d + 0.05, -0.5], [x + 0.78, h + 0.05, -0.45], [x + 0.78, h + 0.05, 0.45], 0xdcecee, M.GLOSS); F.ball(x + 1.0, h - d + 0.06, 0, 0.2, 0.08, 0.55, 7, 0xf1f7f6, 0, 0, 1); });
}

// --------------------------------------------------------------- water ----
/** Lilies from bank to bank, with dark water between the drifts: many small leaves nearby, fewer big ones from afar. */
function lilies(k: Kit, water: number, near: boolean) {
  const P = new Meadow(k.x, k.y, k.z, near ? 58 : 59), r = dice(near ? 90210 : 90211), lite = k.g.world.lite, st = near ? (lite ? 0.9 : 0.62) : 1.75, big = near ? (lite ? 1.53 : 1.1) : 3;
  for (let x = 1304; x < 1345; x += st) for (let z = -603; z < -495; z += st) {
    const X = x + (r() - 0.5) * st * 0.7, Z = z + (r() - 0.5) * st * 0.7, c = r(), d = r(), e = r(); if (shore(X, Z) > -0.55 - big * 0.2) continue;
    const g = drift(X, Z, 15, 5) * 0.75 + drift(X, Z, 5, 6) * 0.25; { const dx = X - PAVILION[0], dz = Z - PAVILION[1], u = dx * Math.cos(TURN) - dz * Math.sin(TURN), v = dx * Math.sin(TURN) + dz * Math.cos(TURN); if (u < 6.6 && v > -10 && v < 10) continue; } // clear water before the terrace
    if (g < 0.4 || c > (g - 0.4) * 9 || seg(X, Z, RAFT[0], RAFT[1]) < (near ? 1.25 : 1.6)) continue;
    P.pad(X, water + 0.055 + e * 0.03, Z, (0.2 + d * 0.17) * big, near ? c < 0.02 : false, e < 0.9 ? [0x8fbf3a, 0x7fb03a, 0xa3cc4c, 0x6d9f3a][Math.floor(d * 4)] : e < 0.985 ? 0xc9c545 : 0xc0803a);
  }
  return P;
}
/** Turtles in the sun on a log. */
function turtles(k: Kit, water: number) { const p = k.at(1336.4, -531.6, 0.6, water), D = p.draw; D.tube([[-1.7, -0.1, 0.1], [-0.6, 0.1, 0], [0.9, 0.12, 0.05], [2.0, 0.34, -0.1]], [0.16, 0.15, 0.13, 0.08], 7, 0x6b5a48, M.BOARDS); if (!warm()) return; for (const [x, a, s] of [[-0.55, 0.4, 1], [0.05, 0.2, 0.75], [0.85, 0.5, 0.95]]) { p.frame(x, 0.2 + (x > 0.5 ? 0.03 : 0), 0.02, a); D.ball(0, 0, 0, 0.15 * s, 0.1 * s, 0.12 * s, 8, 0x46503a, M.GLOSS, -0.1, 1); D.ball(0.17 * s, 0.05 * s, 0, 0.045 * s, 0.04 * s, 0.035 * s, 6, 0x5f6b3c); D.ball(0, 0.0, 0, 0.16 * s, 0.03, 0.13 * s, 8, 0xc0a24a); p.frame(); } }

/** Shrubs along the slopes, dense and dark, and a tall narrow conifer behind the terrace. */
function thicket(k: Kit) {
  const p = k.at(1326, -548, 0), D = p.draw, r = dice(818);
  for (const [X, Z, s] of [[1312.4, -545.2, 1.1], [1310.2, -541.6, 1.3], [1312.0, -536.0, 1.2], [1311.6, -530.4, 1.3], [1313.2, -519.6, 1.1], [1312.6, -511.6, 1.2], [1309.4, -557.8, 0.9], [1302.0, -570.6, 1.3], [1299.6, -580, 1.3], [1332.6, -566.0, 0.9], [1339.6, -541.8, 0.8], [1346.2, -533.4, 1.1], [1348.6, -519.6, 1.1], [1341.6, -505.8, 1.0], [1352.4, -551.0, 1.2], [1353.6, -556.6, 1.3], [1351.4, -561.8, 1.1], [1331.4, -606.2, 1.1], [1312.4, -613.2, 1.1], [1322.4, -486.6, 1.2], [1334.4, -484.6, 1.2]]) {
    if (track(X, Z) < 1.6 + s) continue; const x = X - 1326, z = Z + 548, y = p.under(x, z), c = [0x4f7d3a, 0x5f8f42, 0x456f36, 0x74994a][Math.floor(r() * 4)];
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + r() * 2, o = i ? s * 0.95 : 0, q = s * (i ? 0.72 : 1); D.ball(x + Math.cos(a) * o, y + q * 0.5, z + Math.sin(a) * o, q, q * 0.86, q, 7, c, M.FOLIAGE, -0.6, 1); } p.post(x, z, s * 0.6, y - 0.3, y + s);
  }
  { const x = 1310.6 - 1326, z = -563.6 + 548, y = p.under(x, z); D.cyl(x, z, y - 0.2, y + 5, 0.32, 0.22, 7, 0x7a5a45, M.BOARDS, false); for (const [a, b, q] of [[1.8, 8.5, 2.3], [6, 12.6, 1.8], [10.4, 16.6, 1.3], [14.6, 20.5, 0.8]]) D.cyl(x, z, y + a, y + b, q, 0.1, 9, 0x6b9150, M.FOLIAGE, false); p.post(x, z, 0.36, y - 0.3, y + 9); }
}

export function lilyPool(k: Kit) {
  const water = k.g.world.surface(1335, -520).y + 0.03, P = new Meadow(k.x, k.y, k.z, 1936);
  // Still and dark: under the trees the pool shows the sky and little else.
  { const S = k.at(1326, -548, 0, water).draw; flat(S, POND.map(([x, z]): XZ => [x - 1326, z + 548]), 0.025, 0x2b3a30, M.GLASS); } // the map lets the level vary by three centimetres
  banks(k, water, P); terrace(k, water); council(k); fall(k, water); turtles(k, water); thicket(k);
  if (P.size) k.patch(P.mesh(), 0, 135);
  for (const near of [true, false]) { const L = lilies(k, water, near); if (!L.size) continue; k.patch(L.mesh(), near ? 0 : 95, near ? 95 : Infinity); }
}
