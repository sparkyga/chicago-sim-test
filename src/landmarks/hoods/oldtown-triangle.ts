import { M } from '../../game/art';
import { win } from '../exteriors/facade';
import { write, type Kit, type Place } from '../exteriors/kit';
import { roofed, stage } from '../exteriors/roofs';
import { nameStone, portal } from './parts';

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
  // The four others, east of it. Gables of slate stand before the mansards, each with its own windows.
  const IRON = 0x3d3b38, gable = (q: Place, z: number, w: number, y: number, h: number, wall: number, arches: number[], ww: number, wh: number, d = 0.3) => {
    const T = q.draw, e = w / 2 + 0.2, f = y + 1.05, R = [[d, f, e], [-2.6, f, e], [-2.6, f + h, 0], [d, f + h, 0]].map(([a, b, c]) => [a, b, z + c]), L = [[-2.6, f, -e], [d, f, -e], [d, f + h, 0], [-2.6, f + h, 0]].map(([a, b, c]) => [a, b, z + c]);
    T.box(d / 2 - 0.4, (y + f) / 2, z, d + 0.8, f - y, w, wall, B, 'b'); T.quad([d, f, z + w / 2], [d, f, z - w / 2], [d, f + h, z], [d, f + h, z], wall, B); T.quad(R[1], R[0], R[3], R[2], SLATE, M.SHINGLE); T.quad(L[1], L[0], L[3], L[2], SLATE, M.SHINGLE, true); T.quad(R[0], R[1], R[2], R[3], SLATE, M.SHINGLE);
    for (const s of [1, -1]) T.beam([d + 0.05, f - 0.12, z + s * (w / 2 + 0.22)], [d + 0.05, f + h + 0.08, z], 0.2, IRON); T.cyl(d, z, f + h, f + h + 0.6, 0.07, 0.02, 5, IRON);
    for (const u of arches) win(T, d + 0.01, y + 0.35, z + u, ww, wh, { arch: true, cols: 1, rows: 2, frame: IRON, trim: 0x9a7a68, surround: 0.14 }); T.box(d + 0.12, y + 0.1, z, 0.3, 0.14, w + 0.2, 0x9a7a68, CUT, 'k');
  };
  /** Half-round bay of dark metal that hangs on the second floor. */
  const oriel = (q: Place, z: number, r: number, y0: number, y1: number) => { const T = q.draw; stage(T, 0, z, y0, y1, r, r, 12, IRON); stage(T, 0, z, y0 - 0.9, y0, r * 0.35, r, 12, IRON); stage(T, 0, z, y1, y1 + 0.18, r + 0.16, r + 0.16, 12, 0x2b2a28, 0, { cap: true }); for (const a of [-0.9, 0, 0.9]) { q.frame(Math.cos(a) * (r - 0.03), 0, z - Math.sin(a) * (r - 0.03), a); win(T, 0.02, y0 + 0.5, 0, r * 0.62, y1 - y0 - 0.95, { cols: 1, rows: 2, frame: 0x55524d, trim: IRON, sill: false, lit: a === 0 }); } q.frame(); };
  const hood = (q: Place, z: number, c: number) => { const T = q.draw; for (const s of [1, -1]) { T.box(1.35, 1.6, z + s * 0.85, 0.1, 2.9, 0.1, IRON); } T.quad([1.6, 3.02, z + 1.05], [1.6, 3.02, z - 1.05], [0.06, 3.75, z - 1.05], [0.06, 3.75, z + 1.05], c, M.SHINGLE, true); T.box(1.55, 2.98, z, 0.12, 0.2, 2.15, c); };
  /** The third floor is a mansard: slates before the wall, a frieze of dark metal under them, dormers. */
  const slate = (q: Place, l: number, top: number, dormers: number[]) => { const T = q.draw; T.quad([0.16, 8.1, l / 2], [0.16, 8.1, -l / 2], [0.05, top, -l / 2], [0.05, top, l / 2], SLATE, M.SHINGLE); T.box(0.18, 7.95, 0, 0.36, 0.34, l, IRON, 0, 'k'); T.box(0.1, top, 0, 0.3, 0.2, l, IRON, 0, 'k'); for (let i = 0, n = Math.round(l / 0.42); i < n; i++) T.box(0.2, 7.66, -l / 2 + (l * (i + 0.5)) / n, 0.22, 0.24, 0.16, IRON, 0, 'k');
    for (const z of dormers) { T.box(0.2, 9.75, z, 0.4, 2.3, 1.35, IRON, 0, 'k'); win(T, 0.4, 8.85, z, 0.95, 1.75, { cols: 1, rows: 2, frame: 0xb9b0a0, trim: IRON, sill: false }); T.box(0.26, 10.95, z, 0.6, 0.14, 1.6, IRON); } };
  const q0 = k.wall(1281.8, 778.9, 1287, 778.8); oriel(q0, 0.7, 1.45, 4.6, 7.9); gable(q0, 0.7, 3.4, 9, 2.9, 0x7f5349, [0.72, -0.72], 1.05, 1.95); hood(q0, -1.5, 0x2f5b46); slate(q0, 5.15, 12.1, [-1.85]);
  const q1 = k.wall(1287, 778.8, 1292.5, 778.8), T1 = q1.draw, tz = -1.85; stage(T1, 0.25, tz, 4.2, 11.3, 1.1, 1.1, 14, 0x8a5448, B); stage(T1, 0.25, tz, 3.4, 4.2, 0.4, 1.1, 14, 0x6f4238); stage(T1, 0.25, tz, 10.9, 11.4, 1.24, 1.24, 14, IRON); // the turret with its dome
  for (const [r0, r1, a, b] of [[1.22, 1.12, 11.4, 12], [1.12, 0.84, 12, 12.6], [0.84, 0.42, 12.6, 13.05], [0.42, 0.05, 13.05, 13.25]]) stage(T1, 0.25, tz, a, b, r0, r1, 14, 0x5b605d, M.GLOSS); T1.cyl(0.25, tz, 13.2, 14, 0.05, 0.02, 5, IRON);
  for (const a of [-0.75, 0.15]) for (const y of [5, 8.4]) { q1.frame(0.25 + Math.cos(a) * 1.07, 0, tz - Math.sin(a) * 1.07, a); win(T1, 0.02, y, 0, 0.62, 1.75, { cols: 1, rows: 2, frame: IRON, trim: 0x9a7a68, sill: true }); } q1.frame(); slate(q1, 5.45, 12, [0.9]);
  const q2 = k.wall(1292.5, 778.8, 1298.6, 778.6); oriel(q2, -1.2, 1.05, 4.6, 7.6); gable(q2, -1.2, 2.5, 8.7, 3.2, 0x8d4d41, [0], 1.05, 2.3); hood(q2, 1.6, 0x3d3b38); slate(q2, 6.05, 12, [1.5]);
  const q3 = k.wall(1298.6, 778.6, 1304.4, 778.5); gable(q3, 0.9, 2.5, 8.4, 3.1, 0x8f4c40, [0], 1.05, 2.3); for (const y of [1.15, 4.5]) q3.draw.box(0.04, y, 0, 0.08, 0.26, 5.7, 0xc9bca2, CUT, 'k'); slate(q3, 5.75, 11.9, [-1.6]);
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
  const p = k.wall(1119.93, 457.6, 1119.72, 447.3), S = p.draw, L = 10.3, W = 0xcdb27e, SIDING = 0xb9985e, ROOF = 0x5a5550, y = 5.95, top = 10.3, o = 1.7;
  roofed(p, [o, 0], [-13, 0], L / 2, y, top, ROOF, M.SHINGLE, { over: 0.55, wall: SIDING, wallCode: M.BOARDS });
  S.quad([0.02, y - 0.35, L / 2], [0.02, y - 0.35, -L / 2], [0.02, y, -L / 2], [0.02, y, L / 2], SIDING, M.BOARDS); S.quad([0, y, -L / 2], [0, y, L / 2], [o, y, L / 2], [o, y, -L / 2], 0xd8d6cd, M.BOARDS, true);
  for (const s of [1, -1]) { S.beam([o + 0.12, y - 0.35, s * (L / 2 + 0.5)], [o + 0.12, top + 0.08, 0], 0.26, W); for (const u of [0.12, 0.42, 0.7]) S.box(o + 0.12, y + (top - y) * u - 0.32, s * (L / 2) * (1 - u), 0.1, 0.42, 0.16, W); }
  for (const z of [-4.7, -1.6, 1.6, 4.7]) { S.beam([0.05, y - 1.5, z], [o - 0.1, y - 0.1, z], 0.16, W); S.beam([0.1, y - 1.6, z], [0.1, y, z], 0.18, W); S.beam([0.1, y - 0.12, z], [o, y - 0.12, z], 0.16, W); }
  for (const s of [1, -1]) win(S, o + 0.02, y + 0.75, s * 0.55, 0.8, 1.6, { arch: true, cols: 1, rows: 2, frame: W, trim: W, surround: 0.12 });
  // Veranda: on brackets left of the stairs.
  const a = -1.4, b = L / 2 - 0.1, f = 2.2, d = 1.25; p.box(d / 2, f - 0.1, (a + b) / 2, d, 0.2, b - a, W, M.BOARDS); S.box(d - 0.05, f + 0.92, (a + b) / 2, 0.14, 0.1, b - a, W); S.box(d - 0.05, f + 0.12, (a + b) / 2, 0.1, 0.08, b - a, W); p.fence(d, a, d, b, f - 0.2, f + 0.95).fence(0, b, d, b, f - 0.2, f + 0.95).fence(0, a, d, a, f - 0.2, f + 0.95);
  for (let i = 0, n = Math.round((b - a) / 0.24); i <= n; i++) S.cyl(d - 0.05, a + ((b - a) * i) / n, f + 0.12, f + 0.9, 0.05, 0.035, 5, W, 0, false); for (const z of [a, b]) { S.box(d - 0.05, f + 0.5, z, 0.2, 1.15, 0.2, W); S.beam([0.05, f + 0.92, z], [d, f + 0.92, z], 0.1, W); for (const u of [0.25, 0.55, 0.85]) S.cyl(d * u, z, f, f + 0.9, 0.05, 0.035, 5, W, 0, false); } for (const z of [a + 0.4, (a + b) / 2, b - 0.4]) S.beam([0.05, f - 1.2, z], [d - 0.1, f - 0.15, z], 0.14, W);
  // Charles Wacker's house beside it: a bay over two floors under a plain gable with a small arched window.
  const q = k.wall(1120.4, 465.2, 1119.95, 457.7), T = q.draw, C = 0x8d9399, V = 0xeceae3, h = 6.95, l = 7.6; roofed(q, [0.5, 0], [-14, 0], l / 2, h, 9.7, ROOF, M.SHINGLE, { over: 0.4, wall: C, wallCode: M.BOARDS }); for (const s of [1, -1]) T.beam([0.6, h - 0.25, s * (l / 2 + 0.35)], [0.6, 9.75, 0], 0.2, V);
  win(T, 0.52, h + 0.5, 0, 0.8, 1.1, { arch: true, cols: 1, rows: 2, frame: V, trim: V, surround: 0.1 });
  const e = 1.75, u = 0.95, R: [number, number][] = [[0, e + 1.7], [u, e + 0.95], [u, e - 0.95], [0, e - 1.7]]; q.block(R, 0.2, 6.7); for (let i = 0; i < 3; i++) { const [a0, b0] = [R[i], R[i + 1]], m = [(a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2], t = Math.atan2(-(b0[0] - a0[0]), -(b0[1] - a0[1])), g = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]); q.frame(m[0], 0, m[1], t); T.quad([0, 0, g / 2], [0, 0, -g / 2], [0, 6.7, -g / 2], [0, 6.7, g / 2], C, M.BOARDS); for (const y of [1.5, 4.4]) win(T, 0.02, y, 0, g * 0.62, 1.95, { cols: 1, rows: 2, frame: V, trim: V, head: 0.16 }); for (const y of [0.9, 3.8, 6.6]) T.box(0.05, y, 0, 0.16, 0.18, g + 0.08, V, 0, 'k'); } q.frame(); T.quad([0, 6.72, e + 1.75], [u + 0.1, 6.72, e + 1], [u + 0.1, 6.72, e - 1], [0, 6.72, e - 1.75], ROOF, M.SHINGLE);
  for (const s of [1, -1]) T.cyl(1.5, -2.2 + s * 0.8, 0.9, 3.35, 0.07, 0.06, 7, V); T.quad([1.75, 3.35, -1.1], [1.75, 3.35, -3.3], [0.05, 3.95, -3.3], [0.05, 3.95, -1.1], 0x5a5550, M.SHINGLE, true); T.box(1.7, 3.3, -2.2, 0.1, 0.3, 2.3, V); for (let i = 0; i < 8; i++) T.box(1.72, 3.98, -1.2 - i * 0.29, 0.03, 0.32, 0.05, 0x2a2624);
}

/** The former St. James Church on Orleans Street: a wide roof of brown shingles with chimneys over the row of arches. */
export function stjames(k: Kit) {
  const p = k.at(1059, 717.4, 0), S = p.draw, R = 0x86654f; roofed(p, [0.1, 12.4], [0.1, -12.4], 7, 7.9, 13.6, R, M.SHINGLE, { over: 0.45, hipA: 4, hipB: 4 });
  for (const [x, z] of [[-1.6, 7.6], [-1.6, 4.4], [1.6, -7.2]]) { S.box(x, 13, z, 0.9, 3.6, 1.2, 0x5f5650, B, 'b'); S.box(x, 14.85, z, 1.1, 0.16, 1.4, 0x4a433e); }
  for (const z of [-5, 0, 5]) { S.box(-4.6, 10.1, z, 1.6, 1.1, 1.5, 0x7a5c48, M.SHINGLE, 'b'); S.quad([-5.42, 9.7, z - 0.5], [-5.42, 9.7, z + 0.5], [-5.42, 10.45, z + 0.5], [-5.42, 10.45, z - 0.5], 0x2c353b, M.WINDOW); }
}

/** Old frame houses whose gable the survey took for a flat roof: 1802 North Lincoln Park West with white brackets under its eaves, 220 West Willow beside its brick twin. */
export function gables(k: Kit) {
  k.cast = 90;
  const one = (ax: number, az: number, bx: number, bz: number, deep: number, y: number, top: number, color: number, fancy: boolean) => {
    const p = k.wall(ax, az, bx, bz), S = p.draw, l = Math.hypot(bx - ax, bz - az), W = 0xe9e8e2; roofed(p, [0.1, 0], [-deep, 0], l / 2, y, top, 0x5a5550, M.SHINGLE, { over: 0.5, wall: color, wallCode: M.BOARDS });
    for (const s of [1, -1]) { S.beam([0.42, y - 0.28, s * (l / 2 + 0.42)], [0.42, top + 0.05, 0], 0.24, W); if (fancy) for (const u of [0.14, 0.4, 0.68]) S.box(0.3, y + (top - y) * u - 0.3, (s * l * (1 - u)) / 2, 0.24, 0.4, 0.16, W); }
    if (!fancy) { S.quad([0.06, 3.2, l / 2], [0.06, 3.2, -l / 2], [0.06, y, -l / 2], [0.06, y, l / 2], color, M.BOARDS); for (const z of [2.1, 0, -2.1]) win(S, 0.06, 3.95, z, 0.95, 2, { cols: 1, rows: 2, frame: W, trim: W, head: 0.16, surround: 0.12 }); }
    win(S, 0.12, y + (top - y) * 0.2, 0, 0.95, (top - y) * 0.42, { cols: 2, rows: 2, frame: W, trim: W, surround: 0.12 }); if (fancy) { const v = y + (top - y) * 0.2 + (top - y) * 0.42 + 0.14; S.quad([0.24, v, 0.85], [0.24, v, -0.85], [0.24, v + 0.4, 0], [0.24, v + 0.4, 0], W, 0, true); }
  };
  one(1125.5, 571.6, 1125.3, 562.2, 15, 7.05, 10.6, 0x5f6d66, true); one(1182.6, 643.6, 1189.4, 643.5, 17, 6.8, 9.7, 0xc0cad6, false);
}

/** The Crilly apartments: over every door the name of one of the builder's children in stone, at the two ends Eugenie and Florimond, as the streets were called. */
export function names(k: Kit) {
  k.cast = 0; const OLD = 0xd8c9a4;
  for (const [z0, z1, x, n] of [[730.8, 722.8, 1187.9, 'EDGAR'], [746.5, 739, 1188.3, 'ERMINIE'], [762.6, 754.7, 1188.8, 'OLIVER'], [778.6, 770.8, 1189.05, 'ISABELLE']] as const) { const p = k.wall(x, z1, x, z0); portal(p, { doors: 1, w: 1.15, h: 2.5, arch: 'round', name: n, steps: 0.3, lamps: false, d: 0.4, trim: OLD, door: 0x3a2a20 }); }
  portal(k.wall(1191, 782.6, 1200.4, 782.25), { doors: 1, w: 1.2, h: 2.5, arch: 'round', name: 'EUGENIE', steps: 0.3, lamps: true, d: 0.4, trim: OLD, door: 0x3a2a20 });
  nameStone(k.wall(1213.4, 718.3, 1203.6, 718.4), 'FLORIMOND', { y: 3.35, h: 0.26, z: -0.2, plate: OLD });
}
/** Dates and names on the fronts of Sedgwick and Willow streets, as the National Register lists them. */
export function dates(k: Kit) {
  k.cast = 0; const ST = 0xcfc4aa;
  { const p = k.wall(946.5, 606.1, 946.8, 615.7), S = p.draw, y = 14.9, r = 1.9; for (let i = 0; i < 10; i++) { const a = (Math.PI * i) / 10, b = (Math.PI * (i + 1)) / 10, q = (t: number, e: number, x: number) => [x, y + Math.sin(t) * e, Math.cos(t) * e]; S.quad(q(a, 0, 0.3), q(a, 0, 0.3), q(b, r, 0.3), q(a, r, 0.3), 0x8f5a48, B); S.quad(q(a, r, 0.36), q(a, r + 0.24, 0.36), q(b, r + 0.24, 0.36), q(b, r, 0.36), ST, CUT); S.quad(q(a, r + 0.24, 0.36), q(a, r + 0.24, 0), q(b, r + 0.24, 0), q(b, r + 0.24, 0.36), ST, CUT); S.quad(q(b, 0, 0), q(b, 0, 0), q(a, r + 0.24, 0), q(b, r + 0.24, 0), ST, CUT); } S.box(0.18, y - 0.1, 0, 0.42, 0.22, 4.6, ST, CUT);
    p.board(2.9, 1.25, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, '1881', w / 2, h * 0.27, w * 0.4, h * 0.32, '#e8dfc8'); write(c, 'DEPPE', w / 2, h * 0.72, w * 0.78, h * 0.4, '#e8dfc8'); }, 0.33, y + 0.78, 0, { cut: true, key: 'deppe' }); }
  { const p = k.wall(1167.5, 643.2, 1173.9, 643.1); nameStone(p, 'J. SOMMER 1887', { y: 10.7, h: 0.34, plate: ST }); }
  { const p = k.wall(930.1, 696.5, 929.8, 688.4), S = p.draw, y = 6.1; for (let i = -2; i < 14; i++) { const a = (Math.PI * i) / 11.5, b = (Math.PI * (i + 0.9)) / 11.5, q = (t: number, e: number) => [0.1, y + Math.sin(t) * e, 1.8 + Math.cos(t) * e]; S.quad(q(a, 1.25), q(a, 1.7), q(b, 1.7), q(b, 1.25), i % 2 ? 0x7a4636 : ST, i % 2 ? B : CUT); } } // the horseshoe
  { const p = k.wall(1108, 646.1, 1113.7, 646), S = p.draw; S.quad([0.95, 7.5, 2.1], [0.95, 7.5, -2.1], [0.95, 9.7, 0], [0.95, 9.7, 0], 0x8d4f42, B, true); for (const s of [1, -1]) { S.beam([1, 7.45, s * 2.25], [1, 9.8, 0], 0.18, ST); S.quad([0, 7.45, s * 2.25], [1, 7.45, s * 2.25], [1, 9.75, 0], [0, 9.75, 0], 0x5a5550, M.SHINGLE, true); }
    p.board(1.7, 0.85, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#cfc4aa'; c.beginPath(); c.arc(w / 2, h, w * 0.48, Math.PI, 0); c.fill(); write(c, '1891', w / 2, h * 0.68, w * 0.6, h * 0.42, '#5a4a3a'); }, 1.0, 8.1, 0, { cut: true, key: '1891' }); p.board(3.2, 0.42, (c, w, h) => { c.fillStyle = '#24513c'; c.fillRect(0, 0, w, h); write(c, 'MENOMONEE CLUB', w / 2, h / 2, w * 0.92, h * 0.66, '#f3eedc'); }, 0.95, 3.35, 0, { key: 'club' }); }
}

/** Garden walls of the fifties after photos: at Eugenie and Fern Court pale stones below and reused brick above, on Lincoln Park West behind the houses of Lincoln Avenue
 *  rubble in all colours. Each has a gap to walk through. */
export const gardenwalls = (fern: boolean) => (k: Kit) => {
  k.cast = 0; const rnd = (n: number) => { const v = Math.sin(n * 12.9898 + 4.1) * 43758.5; return v - Math.floor(v); };
  const run = (ax: number, az: number, bx: number, bz: number, h: number, rough: number, tones: number[], brick: number) => {
    const p = k.wall(ax, az, bx, bz), S = p.draw, l = Math.hypot(bx - ax, bz - az); p.box(-0.16, h / 2 - 0.15, 0, 0.32, h + 0.3, l, brick, B, 'b'); S.box(-0.16, h + 0.04, 0, 0.4, 0.1, l + 0.04, 0x8a705c, B);
    for (let r = 0, y = 0.02; y < rough - 0.1; r++) { const t = 0.2 + rnd(r * 7 + l) * 0.14; for (let z = -l / 2 + 0.02, i = 0; z < l / 2 - 0.1; i++) { const w = Math.min(l / 2 - 0.02 - z, 0.26 + rnd(r * 31 + i * 3 + l) * 0.5); for (const s of [1, -1]) { const x = s > 0 ? 0.03 : -0.35, a = z + 0.015, b = z + w - 0.015; if (s > 0) S.quad([x, y, b], [x, y, a], [x, y + t - 0.03, a], [x, y + t - 0.03, b], tones[Math.floor(rnd(r * 13 + i * 5) * tones.length)], M.STONE); else S.quad([x, y, a], [x, y, b], [x, y + t - 0.03, b], [x, y + t - 0.03, a], tones[Math.floor(rnd(r * 17 + i * 5) * tones.length)], M.STONE); } z += w; } y += t; }
  };
  if (fern) { const PALE = [0xd9cdb0, 0xcfc0a0, 0xc4b594, 0xe0d6be, 0xb9a988]; run(867, 780.6, 877.7, 780.4, 2, 1.05, PALE, 0xa58a72); run(877.7, 780.4, 877.75, 772.6, 2, 1.05, PALE, 0xa58a72); return; }
  const MIX = [0x9a9389, 0x7d756c, 0xb3a68f, 0x8f7a68, 0xc2b8a4, 0x6d6a68]; run(1145.3, 423.4, 1145.6, 431.4, 1.7, 1.65, MIX, 0x857a70); run(1145.7, 433.2, 1146, 443.5, 1.7, 1.65, MIX, 0x857a70);
};
