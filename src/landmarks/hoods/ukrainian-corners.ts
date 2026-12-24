import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { apron } from '../exteriors/arches';
import { rect } from '../exteriors/churches';
import { each, mine, win } from '../exteriors/facade';
import { awning, box, write, type Kit, type Place } from '../exteriors/kit';
import { arc, fan, run, strip, type ZY } from '../exteriors/masonry';
import { bar, flat, pitched, roofed, walls, type XZ } from '../exteriors/roofs';

/** Single buildings that people in East Village know by sight, each after a photograph. */
const B = M.BRICK, CUT = M.CONCRETE, G = M.GLOSS, SH = M.SHINGLE, Q = Math.PI / 2;
const rnd = (n: number) => { const v = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };

/** 1611 West Division, 2013: eleven floors on a triangle of pavement by the Blue Line. Pale panels and dark ones in upright strips, windows between them that never line up,
 *  a glass ground floor, and on the west wall a picture 28 metres high that looks like bark. */
export function tower(k: Kit) {
  const ring: XZ[] = [[-1500.3, 1867.4], [-1500.1, 1877.1], [-1493.2, 1877], [-1492.8, 1897.9], [-1467.1, 1897.3], [-1467.7, 1868.6], [-1471.5, 1864.7], [-1493.7, 1865.2], [-1493.6, 1867.3]];
  const p = k.at(-1482, 1882, 0, 5.3), D = p.draw, R = mine(p, ring), H = 38.6, LOW = 4.6, FL = (H - LOW - 0.5) / 10, DARK = 0x34373c, PALE = [0xc6c9cc, 0xbcc0c4, 0xcfd1d3];
  walls(D, R, LOW, H, DARK); walls(D, R, -0.5, LOW, 0x2b2e32); flat(D, R, H - 0.4, 0xa9a69e, CUT); p.block(R, -0.5, H); p.box(2, H + 1.6, 1, 13, 4, 15, 0x8d9195, M.CORRUGATED, 'b');
  each(p, R, (S, l, i) => {
    if (l < 3) { strip(S, 0.03, -l / 2, l / 2, LOW, H, PALE[1]); return; }
    // Shop windows below, under a dark band.
    const n = Math.round(l / 2.9); for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n; strip(S, 0.03, z - l / n / 2 + 0.12, z + l / n / 2 - 0.12, 0.25, 3.7, 0x51636c, M.WINDOW); strip(S, 0.045, z - l / n / 2 + 0.12, z + l / n / 2 - 0.12, 2.85, 2.95, 0x24272b); } S.box(0.12, LOW - 0.25, 0, 0.3, 0.5, l + 0.2, 0x4a4e53, 0, 'k');
    if (i === 0 || i === 2) { strip(S, 0.05, -l / 2, l / 2, LOW + 0.05, H - 0.1, PALE[1]); p.board(l - 0.3, 28, bark, 0.06, LOW + 15.2, 0, { on: true, px: 14, key: `bark${i}` }); return; }
    // Strips 0.92 m wide. In each, panels run over one to three floors; a window takes the place of a panel on most floors.
    const c = Math.round(l / 0.92), w = l / c; for (let j = 0; j < c; j++) { const z = l / 2 - w * (j + 0.5), group = Math.floor(j / 2 + i); for (let f = 0; f < 10;) { const y = LOW + 0.05 + FL * f, u = rnd(group * 17.3 + f * 3.1 + i * 7), open = rnd(j * 5.7 + f * 1.9 + i * 31) < 0.56 && u < 0.8;
      if (open) { strip(S, 0.03, z - w / 2 + 0.05, z + w / 2 - 0.05, y + 0.35, y + FL - 0.15, 0x66757e, rnd(j + f * 13) < 0.45 ? M.WINDOW : M.GLASS); strip(S, 0.045, z - w / 2 + 0.05, z + w / 2 - 0.05, y + 1.05, y + 1.12, DARK); f++; }
      else { const m = Math.min(10 - f, 1 + Math.floor(u * 2.6)); strip(S, 0.07, z - w / 2 + 0.02, z + w / 2 - 0.02, y + 0.02, y + FL * m - 0.02, u > 0.93 ? 0x4a4d52 : PALE[(j + f) % 3]); f += m; } } }
    S.box(0.05, H + 0.02, 0, 0.3, 0.26, l + 0.1, 0x3f4247, 0, 'k');
  });
}
/** Bark: long plates in greys and browns with bright seams. A design of our own. */
const bark = (c: CanvasRenderingContext2D, w: number, h: number) => { c.fillStyle = '#8d8374'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = rnd(i) * w, y = rnd(i + 300) * h, a = h * (0.03 + rnd(i + 600) * 0.13), b = w * (0.02 + rnd(i + 900) * 0.05); c.fillStyle = ['#6d6256', '#a79b88', '#c9bfa9', '#5a5148', '#93775a', '#7f8a86'][i % 6]; c.beginPath(); c.moveTo(x, y - a / 2); c.quadraticCurveTo(x + b, y, x + b * 0.2, y + a / 2); c.quadraticCurveTo(x - b, y + a * 0.1, x, y - a / 2); c.fill(); } };

/** The old Pure Dairy on Augusta Boulevard, 1920s: a front of white glazed brick, a green course through it, four small gables on its edge. Behind it since 2020 the five floors
 *  of dark brick for which it was kept. */
export function dairy(k: Kit) {
  const f = k.wall(-2200.8, 2258.4, -2170.4, 2257.8, 6.23), D = f.draw, L = 30.4, WHITE = 0xe6e6df, GREEN = 0x2f5a48, T = 5.2, d = 32.6, DK = 0x5d4d48, H = 17;
  f.block(rect(-4.4, 0, -L / 2, L / 2), -0.5, T - 0.6); f.block(rect(-d, -4.3, -L / 2 + 0.6, L / 2 - 0.6), -0.5, H);
  // White front: wall, green course, copings that rise over each bay, windows set deep, an entrance passage.
  const gab = [11.4, 3.8, -3.8, -11.4], bays: [number, number][] = [[11, 4.4], [3.8, 3.4], [-3, 1.9], [-7.4, 2.8], [-12, 2.4]]; D.quad([0, -0.5, L / 2], [0, -0.5, -L / 2], [0, T, -L / 2], [0, T, L / 2], WHITE, B); D.quad([-0.35, T - 0.9, -L / 2], [-0.35, T - 0.9, L / 2], [-0.35, T, L / 2], [-0.35, T, -L / 2], WHITE, B); strip(D, 0.02, -L / 2, L / 2, 3.72, 3.92, GREEN, M.TILE); strip(D, 0.02, -L / 2, L / 2, 0.12, 0.3, GREEN, M.TILE);
  for (const z of gab) { const q: ZY[] = [[z + 2, T], [z + 1.5, T + 0.42], [z + 0.9, T + 0.5], [z, T + 0.85], [z - 0.9, T + 0.5], [z - 1.5, T + 0.42], [z - 2, T]]; for (const [x, s] of [[0, 1], [-0.35, -1]]) fan(D, (s > 0 ? [...q].reverse() : q).map(([a, y]) => [x, y, a]), WHITE, B); run(D, -0.42, q, 0.12, 0.5, 0xb9bdb8); D.box(0.2, T - 0.1, z, 0.4, 0.05, 0.05, 0x24282a); D.cyl(0.4, z, T - 0.32, T - 0.1, 0.18, 0.06, 8, 0x2b3a34, G); D.ball(0.4, T - 0.36, z, 0.1, 0.08, 0.1, 6, 0xffe2a6, M.LAMP); }
  for (const s of [L / 2 - 0.55, 7.6, 0, -7.6, -L / 2 + 0.55]) D.box(-0.17, T + 0.04, s, 0.5, 0.12, Math.abs(s) > 14 ? 1.2 : 3.6, 0xb9bdb8, CUT); for (const s of [1, -1]) { D.box(-2.25, 2.2, s * (L / 2 - 0.17), 4.3, 5.4, 0.3, DK, B, 'b'); }
  for (const [z, w] of bays) { const open = w < 2; strip(D, 0.03, z - w / 2, z + w / 2, open ? 0 : 0.75, 3.1, open ? 0x2a2523 : 0x3f3430, open ? 0 : M.WINDOW); if (open) { D.box(0.05, 1.2, z, 0.06, 2.4, 1.1, 0x6a4636, M.PLANKS, 'k'); D.box(0.1, 3.2, z, 0.3, 0.14, w + 0.2, 0x4a3a34); } else { for (let i = 0; i <= 4; i++) strip(D, 0.05, z - w / 2 + (w * i) / 4 - 0.04, z - w / 2 + (w * i) / 4 + 0.04, 0.75, 3.1, 0x4a3029); strip(D, 0.05, z - w / 2, z + w / 2, 2.35, 2.43, 0x4a3029); D.box(0.16, 0.6, z, 0.34, 0.3, w + 0.1, 0x6e5a4c, B, 'k'); for (let i = 0; i < Math.floor(w / 0.55); i++) D.ball(0.16, 0.85, z - w / 2 + 0.35 + i * 0.55, 0.16, 0.2, 0.26, 6, 0x4f7a40, M.FOLIAGE); } }
  flat(D, rect(-4.4, -0.35, -L / 2, L / 2), T - 0.9, 0x8e8a82, CUT);
  // The house behind.
  const R = rect(-d, -4.3, -L / 2 + 0.6, L / 2 - 0.6); walls(D, [...R].reverse(), 0, H, DK, B); walls(D, R, H - 0.7, H, DK, B); flat(D, R, H - 0.7, 0x8e8a82, CUT); f.box(-d / 2 - 3, H + 0.9, 0, 9, 3, 14, 0x55504c, 0, 'b');
  const front = (S: Shape, l: number, main: boolean) => { const n = main ? 6 : Math.max(3, Math.round(l / 4.4)); for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n; for (let e = 0; e < 5; e++) { const y = 1 + e * 3.25; if (main && e === 0) continue; if (main && (j === 0 || j === n - 1) && e < 4) { strip(S, 0.02, z - 1.9, z + 1.9, y - 0.25, y + 2.5, 0x2b2725); strip(S, 0.03, z - 0.9, z + 0.9, y - 0.2, y + 2.1, 0x54626a, M.WINDOW); S.box(0.06, y + 0.35, z, 0.08, 1.05, 3.8, 0x33302e, 0, 'k'); S.box(0.1, y - 0.3, z, 0.2, 0.22, 4, 0xa59c90, CUT, 'k'); } else win(S, 0, y, z, main ? 2.5 : 1.7, 2.2, { cols: main ? 3 : 2, rows: 2, frame: 0x2a2624, trim: 0xb0a698, lit: rnd(j * 3 + e * 7 + l) < 0.45 }); } if (main && j) S.box(0.12, 8.6, -l / 2 + (l * j) / n, 0.24, 15.6, 0.55, 0x84503f, B, 'kb'); } S.box(0.06, H - 1.2, 0, 0.12, 0.24, l, GREEN, M.TILE, 'k'); S.box(-0.1, H + 0.03, 0, 0.6, 0.16, l + 0.2, 0x9c948a, CUT, 'k'); };
  for (const [x, z, a, l, m] of [[-4.3, 0, 0, L - 1.2, 1], [-d, 0, Math.PI, L - 1.2, 0], [-d / 2 - 2.15, L / 2 - 0.6, -Q, d - 4.3, 0], [-d / 2 - 2.15, -L / 2 + 0.6, Q, d - 4.3, 0]] as const) { f.frame(x, 0, z, a); front(D, l, !!m); } f.frame(); apron(f, -L / 2, L / 2, 1.2);
}

/** The tavern at Wolcott and Thomas: orange brick with stone keys over the windows, a crest in the gable, a skirt of shingles over a ground floor clad in cream boards. */
export function tavern(k: Kit) {
  const S1 = 0xb97a4e, STONE = 0xc9bfaa, CREAM = 0xd9c9a0, WOOD = 0x5f3324, SHG = 0x9a6a48, H = 8.3, w = 8.2, y0 = 6.21;
  const face = (p: Place, l: number, wins: number[], doors: number[], small: number[], gable: boolean) => {
    const D = p.draw; strip(D, 0.05, -l / 2, l / 2, 3, H, S1, B); strip(D, 0.06, -l / 2, l / 2, -0.4, 3.05, CREAM, M.PLANKS); D.box(0.1, 0.05, 0, 0.12, 0.5, l, 0x8a7f70, CUT, 'k');
    for (const z of wins) { win(D, 0.06, 4.75, z, 1.05, 2, { cols: 1, rows: 2, frame: 0xe9e4d8, trim: STONE, sill: false, lit: z > 0 }); D.box(0.14, 4.62, z, 0.22, 0.2, 1.7, STONE, CUT, 'k'); for (const s of [-0.55, 0.55]) D.box(0.12, 4.42, z + s, 0.16, 0.24, 0.16, STONE, CUT, 'k'); for (const s of [1, -1]) for (let i = 0; i < 4; i++) D.box(0.08, 5 + i * 0.5, z + s * 0.7, 0.07, 0.26, i % 2 ? 0.2 : 0.34, 0xd0a878, B, 'k'); D.box(0.1, 6.95, z, 0.12, 0.4, 1.5, 0xd0a878, B, 'k'); D.box(0.13, 7.0, z, 0.18, 0.56, 0.3, STONE, CUT, 'k'); }
    D.box(0.09, 7.62, 0, 0.09, 0.22, l, 0xd3b083, B, 'k'); D.box(0, H + 0.02, 0, 0.42, 0.16, l + 0.1, STONE, CUT); if (gable) { fan(D, [[0.05, H, 2.2], [0.05, H, -2.2], [0.05, H + 0.95, -1], [0.05, H + 0.95, 1]], S1, B); run(D, -0.2, [[2.3, H + 0.02], [1, H + 1.04], [-1, H + 1.04], [-2.3, H + 0.02]], 0.16, 0.4, STONE, CUT); D.box(0.12, 8.1, 0, 0.14, 1.05, 0.7, STONE, CUT, 'k'); D.ball(0.18, 8.1, 0, 0.07, 0.36, 0.24, 8, 0xb5ab95, CUT); }
    // The skirt of shingles, its soffit with small lamps.
    D.quad([0.95, 3.0, l / 2 + 0.9], [0.95, 3.0, -l / 2 - 0.9], [0.07, 4.35, -l / 2], [0.07, 4.35, l / 2], SHG, SH); D.quad([0.05, 2.98, -l / 2 - 0.9], [0.95, 2.98, -l / 2 - 0.9], [0.95, 2.98, l / 2 + 0.9], [0.05, 2.98, l / 2 + 0.9], 0xcfc2a2); D.box(0.95, 2.98, 0, 0.06, 0.16, l + 1.85, 0x7a5338); for (let i = 0; i < 4; i++) D.box(0.5, 2.96, (i - 1.5) * (l / 4), 0.18, 0.03, 0.18, 0xfff1cf, M.LAMP, 't');
    for (const z of doors) { D.box(0.1, 1.15, z, 0.1, 2.3, 1.05, WOOD, 0, 'k'); strip(D, 0.16, z - 0.27, z + 0.27, 1.1, 2, 0x33302c, M.WINDOW); for (const s of [-0.13, 0, 0.13]) strip(D, 0.17, z + s - 0.012, z + s + 0.012, 1.1, 2, 0x8a7a5a); D.box(0.4, 0.05, z, 0.7, 0.18, 1.4, 0xb5afa2, CUT, 'b'); D.ball(0.18, 1.05, z - 0.4, 0.04, 0.04, 0.04, 6, 0xc9a24a, G); }
    for (const z of small) { D.box(0.1, 1.75, z, 0.08, 0.72, 1.0, 0x2b2622, 0, 'k'); strip(D, 0.145, z - 0.42, z + 0.42, 1.47, 2.03, 0x3c3a34, M.WINDOW); D.box(0.24, 1.2, z, 0.3, 0.2, 1.05, 0x5a3b28); for (let i = 0; i < 5; i++) D.ball(0.28, 1.36 + (i % 2) * 0.07, z - 0.42 + i * 0.21, 0.17, 0.17, 0.17, 6, i % 3 === 1 ? 0xa34a5a : 0x5c8a42, M.FOLIAGE); }
  };
  const a = k.wall(-2044.33, 2074.3, -2044.2, 2074.3 + w, y0); face(a, w, [2.6, 0, -2.6], [2.3, -3.2], [-0.4], true); const b = k.wall(-2030.3, 2074.08, -2044.33, 2074.3, y0); face(b, 14, [-5.2, -2.6, 1.4, 4.6], [3.9], [-4.4, -1.8], false);
}

/** The house at Damen and Haddon, about 1886: a great round window in red brick on rough stone, deep eaves of brown shingles over it, a porch with turned posts. */
export function haddon(k: Kit) {
  const p = k.wall(-2273.6, 1989.3, -2273.8, 1980, 6.2), D = p.draw, RED = 0xa04a34, ROOF = 0x5c4438, BLUE = 0xc3d2dc, STONE = 0xb8ae9e, W = 4.65, N = -W, Y = 5.9; // -z is north: Haddon Avenue
  const body: XZ[] = [[-15, W], [-2.6, W], [-2.6, 1.1], [0, 1.1], [0, N], [-15, N]], ring = [...body].reverse(); p.block(body, -0.5, Y); walls(D, ring, 1.35, Y, RED, B); walls(D, ring.map(([x, z]): XZ => [x * 1.006 + 0.05, z * 1.012]), -0.5, 1.5, STONE, M.HEWN);
  // Eaves far out, a hipped roof, dormers under small hips of their own.
  D.box(-7.5, Y + 0.02, 0, 16.4, 0.16, W * 2 + 1.5, 0x6e5547); roofed(p, [0.75, 0], [-15.75, 0], W + 0.8, Y + 0.08, 8.9, ROOF, SH, { hipA: 5, hipB: 5 });
  const dormer = (x: number, z: number, w: number, y: number, top: number, n: number, a = 0) => { p.frame(x, 0, z, a); D.box(-1.3, (Y + y) / 2 + 0.1, 0, 2.6, y - Y, w, ROOF, SH, 'b'); for (let i = 0; i < n; i++) { const c = (i - (n - 1) / 2) * (w / n); win(D, 0.01, Y + 0.45, c, w / n - 0.22, y - Y - 0.55, { cols: 1, rows: 2, frame: BLUE, trim: BLUE, sill: false, surround: 0.08, lit: i === 1 }); } D.box(-1.2, y + 0.02, 0, 3.2, 0.14, w + 0.9, 0x6e5547); pitched(D, [0.45, 0], [-3.2, 0], w / 2 + 0.45, y + 0.06, top, ROOF, SH, { hipA: w / 2 }); p.frame(); };
  dormer(-0.35, -1.8, 3.1, 7.75, 9.3, 3); dormer(-1.9, 2.9, 1.7, 7.35, 8.5, 1); dormer(-7, N + 0.3, 3, 7.6, 8.9, 2, Q);
  // The great window: a round of brick courses, square lights of pale blue wood, a lattice in the head.
  const c = -1.75, r = 1.7, s = 3.35; for (const [a, b, col] of [[r, r + 0.3, 0x8f3f2c], [r + 0.3, r + 0.42, 0xb8614a], [r + 0.42, r + 0.72, 0x8f3f2c]]) arc(D, 0, s, c, a, b, 0.06 + (b - r) * 0.12, col, B, -0.75, Math.PI + 0.75, 20); arc(D, 0.02, s, c, 0, r, 0, 0x3b2a22, M.LOUVER, 0, Math.PI, 16); strip(D, 0.03, c - r + 0.05, c + r - 0.05, 1.7, s + 0.95, 0x46565e, M.WINDOW);
  for (const z of [-r + 0.08, -0.62, 0.62, r - 0.08]) D.box(0.07, 1.7 + 1.3, c + z, 0.12, 2.62, 0.16, BLUE, 0, 'k'); for (const y of [1.7, 3.3, s + 0.95]) D.box(0.07, y, c, 0.13, 0.15, r * 2 - 0.05, BLUE, 0, 'k'); D.box(0.12, 1.55, c, 0.3, 0.2, r * 2 + 0.7, STONE, CUT, 'k'); for (const z of [-1, 0, 1]) win(D, 0.12, 0.35, c + z * 1.1, 0.75, 0.75, { cols: 1, rows: 1, frame: BLUE, trim: STONE, lit: false });
  for (const [x, w] of [[-4, 1.1], [-8.2, 1.9], [-12.4, 1.1]]) { p.frame(x, 0, N, Q); win(D, 0, 2.3, 0, w, 2.2, { cols: w > 1.5 ? 2 : 1, rows: 2, frame: BLUE, trim: STONE, head: 0.26, lit: w > 1.5 }); } p.frame();
  // Porch: floor, posts, rail, spindles under a shingled roof that leans on the wall.
  p.box(-1.1, 0.6, 2.9, 3, 1.2, 3.6, 0xd6d9d6, M.BOARDS, 'b'); { const q = (x: number, z: number) => p.world(x, 1.2, z); p.floors.quad(q(-2.6, 4.7), q(0.4, 4.7), q(0.4, 1.1), q(-2.6, 1.1)); } strip(D, 0.42, 1.2, 4.6, -0.1, 0.95, 0x9aa09c, M.LOUVER);
  for (const z of [1.35, 2.6, 4.5]) { D.box(0.25, 1.75, z, 0.15, 1.1, 0.15, 0xe9ece8, 0, 'b'); D.cyl(0.25, z, 2.3, 3.5, 0.075, 0.055, 7, 0xe9ece8); D.box(0.25, 3.62, z, 0.15, 0.3, 0.15, 0xe9ece8, 0, 'b'); } for (const y of [1.35, 2.1, 3.3, 3.75]) D.box(0.25, y, 3.55, 0.08, 0.07, 1.95, 0xe9ece8); D.box(0.25, 3.75, 2, 0.08, 0.08, 1.3, 0xe9ece8); for (let i = 0; i < 9; i++) { D.box(0.25, 1.72, 2.8 + i * 0.2, 0.04, 0.75, 0.05, 0xe9ece8, 0, 'tb'); D.box(0.25, 3.52, 2.8 + i * 0.2, 0.04, 0.4, 0.05, 0xe9ece8, 0, 'tb'); }
  D.quad([0.75, 3.75, W + 0.5], [0.75, 3.75, 0.95], [-2.6, 5.5, 0.95], [-2.6, 5.5, W + 0.5], ROOF, SH, true); for (const z of [0.95, W + 0.5]) bar(D, [0.75, 3.72, z], [-2.6, 5.46, z], 0.14, 0x6e5547); p.fence(0.3, 2.7, 0.3, 4.6, 1.1, 2.2); p.stairs(2, 0.02, 1.95, 0.4, 1.2, 1.95, 1.25, 0xb5bab8, 0);
  p.frame(-2.6, 0, 2.6, 0); D.box(0.05, 2.35, -0.6, 0.1, 2.2, 1, 0x6b4a34, M.PLANKS, 'k'); strip(D, 0.11, -0.9, -0.3, 2.3, 3.2, 0x3f4a50, M.WINDOW); win(D, 0, 2, 1.1, 0.9, 1.7, { cols: 1, rows: 2, frame: BLUE, trim: BLUE }); p.frame();
  for (const [x, z] of [[-3, 3.6], [-9, -2.6]]) { D.box(x, 8.7, z, 0.8, 2.6, 0.7, RED, B, 'b'); D.box(x, 10.05, z, 0.98, 0.2, 0.88, STONE, CUT); }
}

/** Music bar at Western and Cortez, after a written description: yellow brick with few and small windows, a maroon awning that promises dancing. Its name is left out. */
export function musicBar(k: Kit) {
  const p = k.wall(-3052.8, 2159, -3052.3, 2176.6, 6.24), D = p.draw, M0 = 0x6a2430;
  D.box(0.08, 1.15, -3.4, 0.12, 2.3, 1.9, 0x2a211e, 0, 'k'); for (const s of [-0.47, 0.47]) { strip(D, 0.15, -3.4 + s - 0.36, -3.4 + s + 0.36, 1, 2, 0x34302a, M.WINDOW); D.ball(0.18, 1.02, -3.4 + s * 0.2, 0.04, 0.04, 0.04, 6, 0xc9a24a, G); }
  awning(p, -3.4, 6.6, 2.75, 1.3, M0); p.board(6.5, 0.46, (c, w, h) => { box(c, 0, 0, w, h, '#6a2430'); write(c, 'MUSIC  FRIENDLY  DANCING', w / 2, h / 2, w * 0.86, h * 0.62, '#efe6d2'); }, 1.32, 2.6, -3.4);
}
