import { M } from '../../game/art';
import { inRing } from '../../world/collision';
import { box, SERIF, warm, write, type Kit } from './kit';
import type { XZ } from './roofs';

/** The pond of the Alfred Caldwell Lily Pool, from the map. */
export const POND: XZ[] = [[1305.24, -594.51], [1308.21, -584.87], [1314.7, -574.25], [1314.27, -566.81], [1312.18, -560.47], [1312.53, -553.86], [1315.05, -550.68], [1319.6, -549.21], [1325.23, -543.53], [1328.46, -532.67], [1324.12, -517.15], [1324.68, -505.84], [1327.13, -499.31], [1330.02, -496.54], [1333.25, -496.54], [1337.14, -497.98], [1339.48, -510.95], [1344.26, -521.36], [1343.81, -528.8], [1335.91, -536.1], [1330.06, -546.98], [1329.89, -576.66], [1328.35, -587.25], [1321.88, -597.73], [1318.43, -600.94], [1315.32, -601.93], [1309.68, -601.99], [1305.87, -599.27]];
/** Middle of the pavilion, and of the round stone bench east of the water. */
export const PAVILION: XZ = [1322.2, -538.4], COUNCIL: XZ = [1348.6, -556];

const STONE = [0xb7ad97, 0xa89d87, 0xc6bda9, 0x9f9580], WOOD = 0x6b5138, DARK = 0x503d2a;

/** Shelves of limestone along the water, a shelter of heavy beams, a small fall at the north end and lilies in summer. */
export function lilyPool(k: Kit) {
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, W = k.g.world, water = W.surface(1335, -520).y;
  const flat = new Float32Array(POND.flat());
  // Shelves: every step of the bank gets a slab that hangs over the water, here and there two or three on top of each other.
  POND.forEach(([ax, az], i) => {
    const [bx, bz] = POND[(i + 1) % POND.length], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 1.7)), ux = (bx - ax) / l, uz = (bz - az) / l, mx = (ax + bx) / 2, mz = (az + bz) / 2, s = inRing(flat, mx + uz * 0.5, mz - ux * 0.5) ? 1 : -1, nx = uz * s, nz = -ux * s;
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n, x = ax + (bx - ax) * t - nx * 0.45, z = az + (bz - az) * t - nz * 0.45;
      if (Math.hypot(x - PAVILION[0], z - PAVILION[1]) < 7.5) continue;
      const g = k.ground(x - nx * 0.7, z - nz * 0.7), p = k.at(x, z, Math.atan2(-nz, nx), g), D = p.draw, w = l / n + 0.15 + rnd() * 0.5, high = (i * 5 + j * 3) % 11 < 3 ? 2 : 1, foot = Math.min(-0.25, water - g - 0.5);
      D.box(0.1, foot / 2 - 0.05, 0, 1.2, -foot, w, STONE[(i + j) % 4], M.ROCK, 'b'); D.box(0.15 + rnd() * 0.25, 0.02, (rnd() - 0.5) * 0.2, 1.7 + rnd() * 0.5, 0.2, w, STONE[(i * 3 + j) % 4], M.CONCRETE);
      if (high > 1) { D.box(-0.35, 0.22, (rnd() - 0.5) * 0.4, 1.3, 0.2, w * 0.8, STONE[(j + 2) % 4], M.CONCRETE, 'b'); if (rnd() < 0.5) { D.box(-0.6, 0.41, (rnd() - 0.5) * 0.5, 0.9, 0.18, w * 0.6, STONE[j % 4], M.CONCRETE, 'b'); p.block([[-1.05, -w * 0.3], [-0.15, -w * 0.3], [-0.15, w * 0.3], [-1.05, w * 0.3]], -0.2, 0.5); } }
      if (rnd() < 0.35) D.ball(-1.5 - rnd(), 0.15, (rnd() - 0.5) * 1.2, 0.45 + rnd() * 0.3, 0.4 + rnd() * 0.25, 0.5, 6, rnd() < 0.5 ? 0x6f9148 : 0x557f43, M.FOLIAGE, -0.4, 1);
      p.frame();
    }
  });
  // The pavilion on its terrace over the water: two roofs of beams laid on beams, joined by a long trellis.
  const y = Math.max(k.ground(1319.5, -537.5), k.ground(1320, -541)) + 0.04, p = k.at(PAVILION[0], PAVILION[1], 0.296, y), D = p.draw, low = water - y - 0.6;
  for (const [x0, x1, z0, z1, h, c] of [[-3.4, 2.6, -7.4, 0.2, 0, 0], [-3.4, 3.4, 0.1, 7.2, 0, 2], [2.4, 4.6, -6.4, -0.4, -0.18, 1], [3.2, 5.2, 1, 6.2, -0.18, 3]] as const) { p.floor(x0, z0, x1, z1, h, STONE[c], M.CONCRETE, h - low); }
  for (const x of [-3, -1.2, 0.6]) D.box(x, 0.006, 0, 0.05, 0.012, 14.4, 0x857b67, 0, 'b'); for (const z of [-5.4, -2.7, 2.3, 4.8]) D.box(-0.4, 0.007, z, 5.8, 0.012, 0.05, 0x857b67, 0, 'b');
  const pier = (x: number, z: number, h: number, w = 1.15) => { for (let i = 0; i < Math.round(h / 0.2); i++) D.box(x + ((i * 7) % 3 - 1) * 0.05, 0.1 + i * 0.2, z + ((i * 5) % 3 - 1) * 0.05, w - ((i * 3) % 4) * 0.06, 0.185, w * 0.9 - (i % 3) * 0.05, STONE[(i * 3 + 1) % 4], M.ROCK); p.block([[x - w / 2, z - w / 2], [x + w / 2, z - w / 2], [x + w / 2, z + w / 2], [x - w / 2, z + w / 2]], 0, h); };
  for (const [z, w, s] of [[-4.6, 4.9, 1], [4.3, 4.6, -1]] as const) {
    pier(-2.2, z - 1.5, 1.8); pier(-2.2, z + 1.5, 1.8); pier(1.5, z + s * 1.6, 0.8, 0.9);
    for (const x of [-2.2, 1.5]) for (const u of [-1.6, 1.6]) for (const e of [-0.13, 0.13]) D.box(x, 1.3, z + u + e, 0.17, 2.6, 0.12, WOOD, M.BOARDS, 'b'); for (const u of [-1.6, 1.6]) p.post(1.5, z + u, 0.22, 0, 2.6);
    for (const x of [-2.2, 1.5]) for (const e of [-0.14, 0.14]) D.box(x + e, 2.62, z, 0.12, 0.3, w + 1.7, DARK, M.BOARDS);
    for (let i = 0; i < 8; i++) D.box(-0.35, 2.84, z - w / 2 + (w * i) / 7, 5.9, 0.2, 0.13, i % 2 ? WOOD : 0x755a3f, M.BOARDS);
    p.box(-0.35, 3.0, z, 5.0, 0.12, w + 0.3, WOOD, M.BOARDS); D.box(-0.6, 3.12, z, 4.0, 0.13, w - 0.9, DARK, M.BOARDS); D.box(-0.9, 3.24, z, 2.8, 0.12, w - 2, 0x755a3f, M.BOARDS);
    D.box(-2.2, 1.95, z, 0.14, 0.26, 3.2, DARK, M.BOARDS); D.box(-2.35, 0.24, z, 0.6, 0.48, 2.2, STONE[2], M.ROCK, 'b'); p.block([[-2.65, z - 1.1], [-2.05, z - 1.1], [-2.05, z + 1.1], [-2.65, z + 1.1]], 0, 0.48);
    D.box(-0.35, 2.62, z, 0.24, 0.3, 0.24, 0xffe2a6, M.LAMP);
  }
  for (const x of [-2.2, -1.9, 1.35, 1.65]) D.box(x, 2.42, 0, 0.12, 0.24, 16.6, DARK, M.BOARDS); for (let i = 0; i < 7; i++) D.box(-0.3, 2.58, -1.7 + i * 0.55, 4.9, 0.1, 0.1, WOOD, M.BOARDS);
  // Council ring: a round bench of stacked stone with a seat in the middle, open to the path.
  const c = k.at(COUNCIL[0], COUNCIL[1], 0), E = c.draw, R = 3.9, N = 22, deep = Math.min(...Array.from({ length: 8 }, (_, i) => c.under(Math.cos(i * 0.785) * R, Math.sin(i * 0.785) * R)));
  E.cyl(0, 0, deep - 0.3, 0.05, R + 0.2, R + 0.2, 24, 0xb9ae97, M.CONCRETE);
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2; if (Math.abs(a - Math.PI) < 0.42) continue;
    const x = Math.cos(a) * R, z = Math.sin(a) * R, l = (Math.PI * 2 * R) / N + 0.12; c.frame(x, 0, z, -a);
    for (let j = 0; j < 3; j++) E.box(((i + j) % 3) * 0.03, 0.08 + j * 0.16, 0, 0.62, 0.155, l, STONE[(i + j * 2) % 4], M.ROCK, 'b'); E.box(0, 0.52, 0, 0.76, 0.1, l, STONE[2], M.CONCRETE); E.box(0, deep / 2 - 0.2, 0, 0.7, -deep + 0.4, l, STONE[1], M.ROCK, 'tb'); c.bump(-0.36, 0.36, -l / 2, l / 2, deep - 0.3, 0.56); c.frame();
  }
  c.floors.poly(Array.from({ length: 12 }, (_, i): XZ => [COUNCIL[0] + Math.cos(i * 0.5236) * R, COUNCIL[1] + Math.sin(i * 0.5236) * R]), c.y + 0.05, 0.3); for (const [x, h] of [[-R - 0.65, 0.66], [-R - 1.35, 0.33]]) c.box(x, deep * (1 - h) - 0.12, 0, 0.8, 0.28, 2.4, STONE[2], M.CONCRETE); c.box(0.2, 0.24, 0, 0.8, 0.4, 1.7, STONE[0], M.ROCK, 'b'); E.box(0.2, 0.47, 0, 0.95, 0.09, 1.85, STONE[2], M.CONCRETE);
  // The fall at the north end.
  const f = k.at(1306.8, -600.6, -0.75, water), F = f.draw; for (const [x, h, w] of [[-1.6, 1.5, 3.8], [-0.7, 1.05, 3.2], [0.2, 0.6, 3.6], [1.1, 0.2, 2.8]]) { F.box(x, h / 2 - 0.4, 0, 1.3, h + 0.6, w, STONE[Math.round(h * 4) % 4], M.ROCK, 'b'); F.box(x + 0.08, h - 0.02, 0.1, 1.45, 0.17, w + 0.25, STONE[2], M.CONCRETE); f.block([[x - 0.65, -w / 2], [x + 0.65, -w / 2], [x + 0.65, w / 2], [x - 0.65, w / 2]], -0.8, h + 0.06); }
  if (warm()) for (const [x, h, d] of [[-0.12, 1.42, 0.9], [0.78, 0.97, 0.45], [1.68, 0.52, 0.5]]) { f.thin.quad([x + 0.14, h - d, 0.55], [x + 0.14, h - d, -0.45], [x, h + 0.1, -0.4], [x, h + 0.1, 0.5], 0xdcecee, M.GLOSS); F.box(x - 0.45, h + 0.085, 0.05, 0.9, 0.03, 0.9, 0x9cc9cf, M.POOL, 'b'); }
  // A sign with one true sentence, on the terrace.
  p.box(-3.0, 0.6, 0.4, 0.07, 1.2, 0.07, DARK); p.board(0.95, 0.55, (q, w, h) => { box(q, 0, 0, w, h, '#4d3d28'); write(q, 'ALFRED CALDWELL', w / 2, h * 0.24, w * 0.86, h * 0.2, '#ead9ab', { font: SERIF, weight: 700 }); ['He cashed in his life insurance', 'to buy the wildflowers.'].forEach((t, i) => write(q, t, w / 2, h * (0.55 + i * 0.22), w * 0.86, h * 0.13, '#ead9ab', { font: SERIF, weight: 400 })); }, -2.95, 1.15, 0.4, { lean: 0.35, px: 300 });
  if (!warm()) return;
  // Lily pads in drifts, some in flower.
  const S = k.at(1325, -545, 0, water).draw, green = [0x5f8f3f, 0x74a24a, 0x4f7f3c];
  for (let i = 0, n = 0; i < 5000 && n < 620; i++) {
    const x = 1305 + rnd() * 39, z = -602 + rnd() * 105; if (Math.sin(x * 0.33 + z * 0.12) + Math.sin(z * 0.21) < 0.1 || !inRing(flat, x, z)) continue;
    if (![[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => inRing(flat, x + a * 1.3, z + b * 1.3))) continue;
    n++; const r = 0.2 + rnd() * 0.3, a = rnd() * 6, X = x - 1325, Z = z + 545, h = 0.035 + (i % 4) * 0.006, q = (e: number) => [X + Math.cos(a + e) * r, h, Z + Math.sin(a + e) * r];
    S.quad([X, h, Z], q(5.9), q(4.4), q(3), green[i % 3]); S.quad([X, h, Z], q(3), q(1.7), q(0.35), green[i % 3]);
    if (n % 9 === 0) { S.ball(X, h + 0.09, Z, 0.1, 0.09, 0.1, 6, n % 2 ? 0xf6f2ea : 0xefb6c8); S.ball(X, h + 0.16, Z, 0.035, 0.03, 0.035, 5, 0xe9c14a); }
  }
}
