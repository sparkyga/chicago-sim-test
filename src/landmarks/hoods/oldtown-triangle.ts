import { M } from '../../game/art';
import { win } from '../exteriors/facade';
import type { Kit } from '../exteriors/kit';
import { roofed, stage } from '../exteriors/roofs';

const CUT = M.CONCRETE, B = M.BRICK;

/** 172 West Eugenie, the end of Harald Hansen's row, after a photo: a square bay with an arched window under a steep slate gable, a mansard beside it. */
export function corner172(k: Kit) {
  k.cast = 90;
  const RED = 0x9c5746, TRIM = 0x8a4a3b, SLATE = 0x65716d, FR = 0x4a4038, p = k.wall(1275.6, 779, 1281.8, 778.9), S = p.draw, y1 = 9.6, w = 3.7, z = 1.15, d = 0.75;
  p.block([[0, z - w / 2], [d, z - w / 2], [d, z + w / 2], [0, z + w / 2]], -0.3, y1); S.box(d / 2, y1 / 2 - 0.15, z, d, y1 + 0.3, w, RED, B, 'kb');
  for (const y of [1.1, 4.45, 7.9]) S.box(d / 2 + 0.05, y, z, d + 0.14, 0.24, w + 0.14, TRIM, CUT, 'k');
  for (const y of [1.55, 4.9]) { win(S, d, y, z, 1.5, 2.45, { cols: 1, rows: 2, frame: FR, trim: TRIM, head: 0.24 }); for (const s of [1, -1]) win(S, d, y, z + s * 1.35, 0.7, 2.45, { cols: 1, rows: 2, frame: FR, trim: TRIM, head: 0.24 }); }
  // The gable: brick with an arch in it, small slates over that, a steep roof behind.
  const x = d + 0.12, g = 5.1, b = y1 + 1.2; S.box(x / 2, (y1 + b) / 2, z, x, b - y1, w + 0.25, RED, B, 'kb'); S.quad([x, b, z + w / 2 + 0.12], [x, b, z - w / 2 - 0.12], [x, b + g, z], [x, b + g, z], SLATE, M.SHINGLE);
  S.box(x, 9.2, z, 0.1, 0.01, 0.01, RED); win(S, x + 0.02, 8.55, z, 1.7, 2.35, { arch: true, cols: 1, rows: 2, frame: FR, trim: TRIM, surround: 0.24 });
  for (const s of [1, -1]) { const e = z + s * (w / 2 + 0.25); S.beam([x + 0.05, b - 0.1, e], [x + 0.05, b + g + 0.1, z], 0.24, 0x4c4a44); const q = [[x, b - 0.05, e], [-3.4, b - 0.05, e], [-3.4, b + g, z], [x, b + g, z]]; if (s > 0) S.quad(q[1], q[0], q[3], q[2], SLATE, M.SHINGLE); else S.quad(q[0], q[1], q[2], q[3], SLATE, M.SHINGLE); }
  S.quad([-3.4, b, z - w / 2 - 0.25], [-3.4, b, z + w / 2 + 0.25], [-3.4, b + g, z], [-3.4, b + g, z], RED, B); S.cyl(x - 0.1, z, b + g, b + g + 0.9, 0.12, 0.02, 6, 0x4c4a44); S.ball(x - 0.1, b + g + 0.45, z, 0.17, 0.17, 0.17, 6, 0x4c4a44);
  p.slopes([-3.4, z], [x, z], w / 2 + 0.2, b, b + g);
  // 170 next door: green canopy on posts over the steps.
  const q = k.wall(1281.8, 778.9, 1287, 778.8), T = q.draw, G = 0x2f5b46; for (const s of [1, -1]) { T.box(1.35, 1.6, -0.9 + s * 0.85, 0.12, 2.9, 0.12, G); T.beam([0.05, 3.2, -0.9 + s * 0.85], [1.35, 3.05, -0.9 + s * 0.85], 0.1, G); }
  T.quad([1.6, 3.02, 0.15], [1.6, 3.02, -1.95], [0.06, 3.75, -1.95], [0.06, 3.75, 0.15], G, M.SHINGLE, true); T.box(1.55, 2.98, -0.9, 0.12, 0.2, 2.15, G); stage(T, 0.55, 1.4, 11.6, 14.2, 1.15, 0.05, 8, SLATE, M.SHINGLE);
}

/** 309 West Eugenie, after photos: blue-green boards over the upper floors, their lower edge rounded where the windows are. */
export function studio309(k: Kit) {
  k.cast = 0;
  const p = k.wall(1068.9, 807.6, 1061, 807.9), S = p.draw, TEAL = 0x3f7f86, DARK = 0x23555b, L = 7.9, top = 9.75, low = 6.5;
  S.quad([0.07, low, L / 2 - 1.1], [0.07, low, -L / 2 + 0.15], [0.07, top, -L / 2 + 0.15], [0.07, top, L / 2 - 1.1], TEAL, M.BOARDS);
  S.quad([0.05, 3.75, L / 2 - 0.05], [0.05, 3.75, -L / 2 + 0.05], [0.05, low, -L / 2 + 0.05], [0.05, low, L / 2 - 0.05], 0xb98058, B);
  // Two tongues with round corners that come down over the windows of the second floor.
  for (const [z, w] of [[1.35, 2.5], [-2.55, 1.9]]) { const y = 4.35, r = 0.35; S.quad([0.07, y + r, z + w / 2], [0.07, y + r, z - w / 2], [0.07, low, z - w / 2], [0.07, low, z + w / 2], TEAL, M.BOARDS); S.quad([0.07, y, z + w / 2 - r], [0.07, y, z - w / 2 + r], [0.07, y + r, z - w / 2], [0.07, y + r, z + w / 2], TEAL, M.BOARDS); win(S, 0.08, y + 0.35, z, w - 0.7, 1.35, { cols: w > 2 ? 2 : 1, rows: 2, frame: DARK, trim: DARK, lit: w > 2 }); }
  for (const [z, w] of [[1.4, 1.7], [-1.9, 0.95]]) win(S, 0.08, 7.55, z, w, 1.15, { cols: w > 1 ? 2 : 1, rows: 2, frame: 0xe4e2da, trim: DARK, sill: false }); S.box(0.1, top, -0.5, 0.16, 0.14, L - 1.2, DARK, 0, 'k');
}

/** Before 1734, 1738 and 1740 North Wells: garden walls of old brick from 1954 with a band of coloured tiles, open at the walks to the doors. */
const TILES = [0xc0533a, 0xd9b34c, 0x4f8a7a, 0x2f5f86, 0xe4dcc6, 0x3b3a3c, 0x7c4a68, 0xc98a4a];
export function goldgarden(k: Kit) {
  k.cast = 0;
  for (const [zs, zn, doorZ, h, gay] of [[670.1, 663.4, 666.8, 1.75, 1], [660.9, 653.5, 657.2, 1.7, 0]] as const) {
    const x = 1249.6, p = k.wall(x, zs, x, zn), S = p.draw, L = zs - zn, mid = (zs + zn) / 2, gap = doorZ - mid;
    for (const [a, b] of [[-L / 2, gap - 0.85], [gap + 0.85, L / 2]]) { if (b - a < 0.4) continue; const m = (a + b) / 2, l = b - a; p.box(0, h / 2 - 0.15, m, 0.26, h + 0.3, l, 0xa8886c, B, 'b'); S.box(0, h + 0.05, m, 0.34, 0.1, l + 0.06, 0x8f6f56, B);
      if (gay) for (let i = 0, n = Math.floor(l / 0.19); i < n; i++) for (const r of [0, 1]) S.quad([0.145, h - 0.4 + r * 0.17, a + 0.19 * (i + 1)], [0.145, h - 0.4 + r * 0.17, a + 0.19 * i + 0.02], [0.145, h - 0.25 + r * 0.17, a + 0.19 * i + 0.02], [0.145, h - 0.25 + r * 0.17, a + 0.19 * (i + 1)], TILES[(i * 5 + r * 3 + (i >> 2)) % 8], M.TILE); }
  }
  // Kogen-Miller Studios: bits of tile and stone laid into the brick, a slit with a red frame.
  const p = k.wall(1249.4, 683.7, 1249.2, 677.4), S = p.draw; for (let r = 0; r < 12; r++) for (let i = 0; i < 9; i++) { const u = Math.sin(r * 12.9 + i * 78.2) * 43758.5, f = u - Math.floor(u); if (f > 0.55) continue; const z = -2.9 + i * 0.66 + f * 0.4, y = 0.7 + r * 0.3, w = 0.16 + f * 0.5; S.quad([0.03, y, z + w / 2], [0.03, y, z - w / 2], [0.03, y + 0.09, z - w / 2], [0.03, y + 0.09, z + w / 2], [0xd9cfb8, 0xb0563f, 0xcfc4aa, 0xe4dcc6, 0x8f6f56][Math.floor(f * 9) % 5], M.TILE); }
}

/** Frederick Wacker's house, 1838 North Lincoln Park West, after a photo: the gable of a chalet far out over the front on carved brackets, a hanging veranda with white
 *  balusters beside the stairs. */
export function wacker(k: Kit) {
  k.cast = 90;
  const p = k.wall(1119.93, 457.6, 1119.72, 447.3), S = p.draw, L = 10.3, W = 0xe9e8e2, SIDING = 0xb3bcb8, ROOF = 0x5a5550, y = 8.3, top = 12.1, o = 1.7;
  roofed(p, [o, 0], [-13, 0], L / 2, y, top, ROOF, M.SHINGLE, { over: 0.55, wall: SIDING, wallCode: M.BOARDS });
  S.quad([0.02, y - 0.35, L / 2], [0.02, y - 0.35, -L / 2], [0.02, y, -L / 2], [0.02, y, L / 2], SIDING, M.BOARDS); S.quad([0, y, -L / 2], [0, y, L / 2], [o, y, L / 2], [o, y, -L / 2], 0xd8d6cd, M.BOARDS, true);
  for (const s of [1, -1]) { S.beam([o + 0.12, y - 0.35, s * (L / 2 + 0.5)], [o + 0.12, top + 0.08, 0], 0.26, W); for (const u of [0.12, 0.42, 0.7]) S.box(o + 0.12, y + (top - y) * u - 0.32, s * (L / 2) * (1 - u), 0.1, 0.42, 0.16, W); }
  for (const z of [-4.7, -1.6, 1.6, 4.7]) { S.beam([0.05, y - 1.5, z], [o - 0.1, y - 0.1, z], 0.16, W); S.beam([0.1, y - 1.6, z], [0.1, y, z], 0.18, W); S.beam([0.1, y - 0.12, z], [o, y - 0.12, z], 0.16, W); }
  for (const s of [1, 0, -1]) win(S, o + 0.02, y + 0.65, s * 1.05, 0.78, s ? 1.35 : 1.75, { arch: true, cols: 1, rows: 2, frame: W, trim: W, surround: 0.12 });
  // Veranda: on brackets left of the stairs.
  const a = -0.4, b = L / 2 - 0.1, f = 2.05, d = 1.25; p.box(d / 2, f - 0.1, (a + b) / 2, d, 0.2, b - a, W, M.BOARDS); S.box(d - 0.05, f + 0.92, (a + b) / 2, 0.14, 0.1, b - a, W); S.box(d - 0.05, f + 0.12, (a + b) / 2, 0.1, 0.08, b - a, W); p.fence(d, a, d, b, f - 0.2, f + 0.95).fence(0, b, d, b, f - 0.2, f + 0.95).fence(0, a, d, a, f - 0.2, f + 0.95);
  for (let i = 0, n = Math.round((b - a) / 0.24); i <= n; i++) S.cyl(d - 0.05, a + ((b - a) * i) / n, f + 0.12, f + 0.9, 0.05, 0.035, 5, W, 0, false); for (const z of [a, b]) { S.box(d - 0.05, f + 0.5, z, 0.2, 1.15, 0.2, W); S.beam([0.05, f + 0.92, z], [d, f + 0.92, z], 0.1, W); for (const u of [0.25, 0.55, 0.85]) S.cyl(d * u, z, f, f + 0.9, 0.05, 0.035, 5, W, 0, false); } for (const z of [a + 0.4, (a + b) / 2, b - 0.4]) S.beam([0.05, f - 1.2, z], [d - 0.1, f - 0.15, z], 0.14, W);
}

/** The former St. James Church on Orleans Street: a wide roof of brown shingles with chimneys over the row of arches. */
export function stjames(k: Kit) {
  const p = k.at(1059, 717.4, 0), S = p.draw, R = 0x86654f; roofed(p, [0.1, 12.4], [0.1, -12.4], 7, 7.9, 13.6, R, M.SHINGLE, { over: 0.45, hipA: 4, hipB: 4 });
  for (const [x, z] of [[-1.6, 7.6], [-1.6, 4.4], [1.6, -7.2]]) { S.box(x, 13, z, 0.9, 3.6, 1.2, 0x5f5650, B, 'b'); S.box(x, 14.85, z, 1.1, 0.16, 1.4, 0x4a433e); }
  for (const z of [-5, 0, 5]) { S.box(-4.6, 10.1, z, 1.6, 1.1, 1.5, 0x7a5c48, M.SHINGLE, 'b'); S.quad([-5.42, 9.7, z - 0.5], [-5.42, 9.7, z + 0.5], [-5.42, 10.45, z + 0.5], [-5.42, 10.45, z - 0.5], 0x2c353b, M.WINDOW); }
}
