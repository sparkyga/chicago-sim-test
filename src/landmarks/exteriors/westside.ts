import { M, solid } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { ribbon } from './bloomingdale/places';
import { box, SANS, SERIF, warm, write, type Kit, type Place } from './kit';
import { bar, inset, skirt, square, type XZ } from './roofs';
import { sash } from './windows';

/** Smaller things on the west side: the fieldhouses of two parks and the stairs down to the Blue Line. */
const G = M.GLOSS, CUT = M.CONCRETE, Q = Math.PI / 2;

/** Broad tiled roof with wide eaves on a mapped outline, over walls that end at `y`. */
function hat(p: Place, ring: XZ[], y: number, h: number, deep: number, over: number, color: number, soffit: number) {
  const D = p.draw, R = inset(ring, -over), n = R.length;
  R.forEach((a, i) => { const b = R[(i + 1) % n], c = ring[(i + 1) % n], d = ring[i]; D.quad([a[0], y, a[1]], [d[0], y + 0.05, d[1]], [c[0], y + 0.05, c[1]], [b[0], y, b[1]], soffit, M.BOARDS, true); D.quad([a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + 0.24, b[1]], [a[0], y + 0.24, a[1]], soffit, 0); });
  skirt(D, R, y + 0.24, y + h, deep, color, M.TILE, color); p.block(R, y, y + h * 0.55);
}
const lamp = (p: Place, x: number, y: number, z: number) => { const D = p.draw; D.box(x + 0.12, y + 0.3, z, 0.26, 0.05, 0.05, 0x24282a, G); D.box(x + 0.22, y, z, 0.22, 0.42, 0.22, 0xffe2a6, M.LAMP); D.box(x + 0.22, y + 0.24, z, 0.32, 0.07, 0.32, 0x24282a, G); };
/** Round-headed door of a public building, in a stone frame with the name over it. */
function entry(p: Place, w: number, h: number, name: string, stone: number, css: string, z = 0) {
  const D = p.draw, W = w + 1.5; p.bump(0, 0.45, z - W / 2, z + W / 2, -0.3, h + 1.5);
  D.box(0.22, (h + 1.4) / 2 - 0.2, z, 0.44, h + 1.8, W, stone, CUT, 'kb'); D.box(0.3, h + 1.5, z, 0.76, 0.26, W + 0.4, stone, CUT);
  p.board(W - 0.4, 0.62, (c, a, b) => { box(c, 0, 0, a, b, css); write(c, name, a / 2, b / 2, a * 0.92, b * 0.72, '#4a4036', { font: SERIF, weight: 700 }); }, 0.455, h + 0.95, z, { px: 110 });
  D.box(0.46, h / 2, z, 0.05, h, w, 0x2b343b, M.WINDOW, 'kb'); for (const s of [1, -1]) { D.box(0.5, 1.2, z + (s * w) / 4, 0.06, 2.4, w / 2 - 0.08, 0x5a3420, M.BOARDS, 'kb'); D.box(0.54, 1.55, z + (s * w) / 4, 0.04, 1.2, w / 2 - 0.5, 0x2b343b, M.WINDOW, 'kb'); D.box(0.56, 1.1, z + s * 0.12, 0.05, 0.3, 0.05, 0xc9a24a, G); lamp(p, 0.4, 2.3, z + s * (W / 2 - 0.3)); }
  D.box(0.5, 2.5, z, 0.1, 0.12, w, stone, 0, 'k'); D.box(0.75, 0.02, z, 1, 0.2, W, 0xb9b3a4, CUT, 'b');
}

const local = (p: Place, ring: XZ[]) => ring.map(([x, z]): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; });

/** Holstein Park: a two-storey brick fieldhouse of 1912 with a porch in the middle of each long side. */
const HOLSTEIN: XZ[] = [[-2940.4, -200.14], [-2940.03, -185.84], [-2922.04, -186.3], [-2921.86, -179.23], [-2916.98, -179.35], [-2916.9, -176.39], [-2905.08, -176.7], [-2905.15, -179.23], [-2900.59, -179.35], [-2900.78, -186.61], [-2882.19, -187.08], [-2882.55, -201.12], [-2900.84, -200.65], [-2900.9, -202.89], [-2922.15, -202.34], [-2922.1, -200.61]];
export function holsteinHouse(k: Kit) {
  const y = k.g.world.surface(-2911, -172).y, p = k.at(-2911, -190, 0, y), st = 0xd8ccb2, tile = 0x5f7a63, H = 12.5 + 5.91 - y;
  // The mapped roof is flat. The tiled one is a guess after other fieldhouses by the same architect.
  hat(p, local(p, HOLSTEIN), H, 2.2, 3, 0.9, tile, 0x6b4a34);
  HOLSTEIN.forEach((a, i) => { const b = HOLSTEIN[(i + 1) % HOLSTEIN.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 4) return; const q = k.wall(a[0], a[1], b[0], b[1], y), E = q.draw; E.box(0.1, 0.45, 0, 0.2, 1.5, l + 0.2, st, CUT, 'kb'); E.box(0.09, 6.35, 0, 0.2, 0.4, l + 0.1, st, CUT, 'k'); E.box(0.12, H - 0.45, 0, 0.26, 0.5, l + 0.1, st, CUT, 'k'); for (const s of [1, -1]) if (l > 9) for (let j = 0; j < 9; j++) E.box(0.05, 1.6 + j * 1.25, s * (l / 2 - (j % 2 ? 0.3 : 0.42)), 0.12, 0.8, j % 2 ? 0.6 : 0.84, st, CUT, 'k'); });
  const s = k.wall(-2916.9, -176.39, -2905.08, -176.7, y), S = s.draw; entry(s, 2.6, 3.4, 'HOLSTEIN PARK', st, '#d8ccb2');
  // A flag over the door, and a board with what goes on inside.
  S.cyl(1.3, 4.6, -0.2, 9.5, 0.06, 0.04, 8, 0xc3c8ca, G); S.ball(1.3, 9.55, 4.6, 0.1, 0.1, 0.1, 8, 0xc9a24a, G); s.post(1.3, 4.6, 0.12, 0, 9); s.board(1.8, 1.1, (c, W, h) => { box(c, 0, 0, W, h, '#ffffff'); box(c, 0, h / 6, W, h / 6, '#8fcbe8'); box(c, 0, (h * 4) / 6, W, h / 6, '#8fcbe8'); c.fillStyle = '#e4002b'; for (let j = 0; j < 4; j++) { c.beginPath(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, r = h * (i % 2 ? 0.06 : 0.135); c.lineTo(W * (0.2 + 0.2 * j) + Math.sin(a) * r, h / 2 - Math.cos(a) * r); } c.fill(); } }, 1.3, 8.85, 5.55, { both: true, px: 70 });
  s.board(1.5, 1, (c, W, h) => { box(c, 0, 0, W, h, '#2f4a35'); write(c, 'TODAY', W / 2, h * 0.2, W * 0.5, h * 0.15, '#f2ead2'); ['DANCE  9', 'SWIMMING  1', 'BASKETBALL  4', 'CHESS  6'].forEach((t, i) => write(c, t, W / 2, h * (0.42 + i * 0.15), W * 0.8, h * 0.1, '#d9cfae', { font: SANS, weight: 600 })); }, 0.13, 1.9, -3.9, { px: 120 }); S.box(0.06, 1.9, -3.9, 0.12, 1.1, 1.6, 0x24382a, 0, 'k');
}

/** Something laid on the ground from corner to corner, in squares that follow its height. `skip` leaves squares out by their middle. */
function carpet(k: Kit, p: Place, [x0, z0, x1, z1]: number[], color: number, code: number, skip: (x: number, z: number) => boolean = () => false, up = 0.03) {
  const cuts = (a: number, b: number) => { const l = [a]; for (let v = Math.ceil(a / 2) * 2; v < b; v += 2) if (v > a + 0.01) l.push(v); return [...l, b]; }, X = cuts(x0, x1), Z = cuts(z0, z1), v = (x: number, z: number) => [x - p.x, k.ground(x, z) + up - p.y, z - p.z];
  for (let j = 0; j + 1 < Z.length; j++) for (let i = 0; i + 1 < X.length; i++) if (!skip((X[i] + X[i + 1]) / 2, (Z[j] + Z[j + 1]) / 2)) p.draw.quad(v(X[i], Z[j + 1]), v(X[i + 1], Z[j + 1]), v(X[i + 1], Z[j]), v(X[i], Z[j]), color, code);
}
/** The pool behind the fieldhouse: a deck of concrete behind a fence, lanes on the floor, two high chairs. Empty when it is cold. */
const POOL = [-2935.3, -229.9, -2889.3, -215.1], YARD = [-2940.6, -233.3, -2885.6, -202.9];
export function holsteinPool(k: Kit) {
  const on = warm(), y = Math.max(...[[0, 1], [2, 1], [0, 3], [2, 3]].map(([i, j]) => k.ground(POOL[i], POOL[j]))), p = k.at(-2912.3, -222.5, 0, y), D = p.draw, X = 23, Z = 7.4, T = new Shape();
  carpet(k, p, YARD, 0xc9c3b6, CUT, (x, z) => x > POOL[0] && x < POOL[2] && z > POOL[1] && z < POOL[3]);
  for (const s of [1, -1]) { D.box(0, 0.05, s * (Z + 0.16), X * 2 + 0.9, 0.3, 0.55, 0xe9e6dc, CUT, 'b'); D.box(s * (X + 0.16), 0.05, 0, 0.55, 0.3, Z * 2 - 0.2, 0xe9e6dc, CUT, 'b'); D.box(0, 0.13, s * (Z - 0.125), X * 2, 0.14, 0.03, 0x2f62a0, M.TILE); }
  D.quad([-X, 0.09, Z], [X, 0.09, Z], [X, 0.09, -Z], [-X, 0.09, -Z], on ? 0x7fd0dc : 0xb9d3d6, on ? M.POOL : CUT); for (let i = -2; i <= 2; i++) D.box(0, 0.095, i * 2.4, X * 2 - 3, 0.012, 0.24, on ? 0x2f7fa0 : 0x47779a); 
  for (const [x, s] of [[-17, 1], [17, 1], [-17, -1], [17, -1]]) for (const e of [0.3, -0.3]) D.tube([[x + e, 0.06, s * (Z - 0.2)], [x + e, 0.85, s * (Z - 0.05)], [x + e, 1, s * (Z + 0.2)], [x + e, 0.85, s * (Z + 0.45)], [x + e, 0.2, s * (Z + 0.5)]], [0.025, 0.025, 0.025, 0.025, 0.025], 6, 0xd5dadb, G);
  for (const x of [-10, 10]) { p.frame(x, 0.12, Z + 1.1, Q); for (const e of [0.45, -0.45]) { D.beam([0.35, 0, e], [0.12, 1.75, e], 0.07, 0xf1efe6); D.beam([-0.55, 0, e], [-0.2, 2.5, e], 0.07, 0xf1efe6); D.beam([0.2, 2.05, e], [-0.3, 2.05, e], 0.06, 0xf1efe6); } for (let i = 0; i < 4; i++) D.box(0.3 - i * 0.045, 0.38 + i * 0.4, 0, 0.06, 0.06, 0.9, 0xf1efe6); D.box(-0.05, 1.78, 0, 0.5, 0.06, 0.94, 0xf1efe6); D.box(-0.22, 2.2, 0, 0.05, 0.5, 0.94, 0xc8392f); if (on) { D.cyl(-0.3, 0, 1.8, 3.6, 0.025, 0.025, 6, 0xe5e2d8); D.cyl(-0.3, 0, 3.15, 3.65, 1.15, 0.03, 8, 0xc8392f, 0, false); D.cyl(-0.3, 0, 3.13, 3.15, 1.15, 1.15, 8, 0xa32f27); } p.bump(-0.6, 0.4, -0.5, 0.5, 0, 1.8); p.frame(); }
  // Fence with a way in on both sides, next to the house.
  const [x0, z0, x1, z1] = YARD, line: XZ[][] = [[[x1, z1 - 2.2], [x1, z0], [x0, z0], [x0, z1 - 2.2]]], h = 2.2;
  for (const l of line) for (let i = 0; i + 1 < l.length; i++) { const [a, b] = [l[i], l[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 3), at = (t: number, u: number) => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return [x - p.x, k.ground(x, z) + u - p.y, z - p.z]; }; for (let j = 0; j < n; j++) { const q = at(j / n, 0), r = at((j + 1) / n, 0), qt = at(j / n, h), rt = at((j + 1) / n, h); D.beam(q, qt, 0.06, 0x8f9799, G); D.beam(qt, rt, 0.05, 0x8f9799, G); T.quad(at(j / n, 0.05), at((j + 1) / n, 0.05), rt, qt, 0xa7afb3, M.CHAINLINK); p.fence(q[0], q[2], r[0], r[2], Math.min(q[1], r[1]) - 0.3, Math.max(qt[1], rt[1])); } D.beam(at(1, 0), at(1, h), 0.06, 0x8f9799, G); }
  const m = solid(T, true); m.position.set(p.x - k.x, p.y - k.y, p.z - k.z); k.extra.push(m);
}
/** What leads up to the front door: a walk from the sidewalk, lamps and benches. */
export function holsteinWalk(k: Kit) { ribbon(k, [[-2911, -175], [-2911, -173.9], [-2913, -173.5], [-2919, -173.6], [-2928, -176.4], [-2940.6, -177.2]], 2.4); for (const [x, z] of [[-2914.6, -175.1], [-2907.4, -175.1]]) globe(k.at(x, z), 3.2); }

/** The dog run in Walsh Park: gravel behind a fence, two gates so that nobody slips out, a hydrant that never had water. */
const RUN: XZ[] = [[-1514.1, 641.1], [-1515.76, 643.2], [-1515.57, 646.1], [-1513.34, 647.5], [-1509.51, 653.55], [-1507.98, 656.7], [-1507.21, 660.25], [-1506, 673.8], [-1505.29, 676.2], [-1503.07, 678.6], [-1500.79, 680.5], [-1497.37, 681.5]];
export function dogRun(k: Kit) {
  const p = k.at(-1501, 660), D = p.draw, T = new Shape(), at = (z: number) => { let i = 0; while (i < RUN.length - 2 && RUN[i + 1][1] < z) i++; const [a, b] = [RUN[i], RUN[i + 1]]; return a[0] + (b[0] - a[0]) * Math.min(1, Math.max(0, (z - a[1]) / (b[1] - a[1]))); }, wall = (z: number) => -1494.35 + ((z - 640.62) / 43) * 1.73;
  field(k, p, at, wall, 641.1, 681.5, 0xcbbb9c, M.ROCK, 0.07); field(k, p, () => -1496.95, () => -1494.9, 681.5, 685.8, 0xc3bcad, CUT);
  const h = 1.5, steel = 0x2b3134, mesh = (a: XZ, b: XZ, gate = false) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.6)), v = (t: number, u: number) => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return [x - p.x, k.ground(x, z) + u - p.y, z - p.z]; }; for (let i = 0; i < n; i++) { const q = v(i / n, 0), r = v((i + 1) / n, 0); D.beam(q, v(i / n, h), 0.06, steel); D.beam(v(i / n, h), v((i + 1) / n, h), 0.045, steel); D.beam(v(i / n, 0.06), v((i + 1) / n, 0.06), 0.03, steel); T.quad(v(i / n, 0.05), v((i + 1) / n, 0.05), v((i + 1) / n, h), v(i / n, h), 0x3a4144, M.CHAINLINK); if (!gate) p.fence(q[0], q[2], r[0], r[2], Math.min(q[1], r[1]) - 0.3, Math.max(q[1], r[1]) + h); } D.beam(v(1, 0), v(1, h), 0.06, steel); };
  for (let i = 0; i + 1 < RUN.length; i++) mesh(RUN[i], RUN[i + 1]); mesh([-1494.35, 640.62], RUN[0]); mesh([-1494.35, 640.62], [-1492.62, 683.6]); mesh([-1492.62, 683.6], [-1494.85, 683.45]); mesh([-1494.85, 683.45], [-1494.93, 685.8]); mesh([-1497.37, 681.5], [-1496.95, 685.8]); mesh([-1496.95, 685.8], [-1496.6, 686.75], true); mesh([-1497.3, 681.6], [-1496.9, 680.7], true); // the gates stand open
  const m = solid(T, true); m.position.set(p.x - k.x, p.y - k.y, p.z - k.z); k.extra.push(m);
  { const [x, z] = [3.3, -5], y = p.under(x, z), red = 0xc4382c; D.cyl(x, z, y - 0.1, y + 0.08, 0.2, 0.19, 10, red); D.cyl(x, z, y + 0.08, y + 0.56, 0.125, 0.12, 10, red); D.ball(x, y + 0.58, z, 0.145, 0.13, 0.145, 10, red); D.cyl(x, z, y + 0.68, y + 0.76, 0.04, 0.035, 6, 0xe6c14a); for (const e of [1, -1]) D.tube([[x, y + 0.4, z + e * 0.1], [x, y + 0.4, z + e * 0.22]], [0.06, 0.065], 8, 0xe6c14a); p.post(x, z, 0.18, y, y + 0.7); }
  for (const [x, z, a] of [[5.6, -13, Math.PI], [6.3, 6, Math.PI]] as const) { const y = p.under(x, z); p.frame(x, y, z, a); for (const e of [0.75, -0.75]) { D.box(0, 0.2, e, 0.42, 0.42, 0.07, steel, 0, 'b'); D.beam([-0.2, 0.4, e], [-0.3, 0.86, e], 0.05, steel); } for (let i = 0; i < 4; i++) D.box(-0.16 + i * 0.12, 0.44, 0, 0.1, 0.04, 1.8, 0x7f8a86); for (let i = 0; i < 3; i++) D.box(-0.225 - i * 0.03, 0.56 + i * 0.13, 0, 0.035, 0.1, 1.8, 0x7f8a86); p.bump(-0.32, 0.25, -0.9, 0.9, 0, 0.5); p.frame(); }
  const b = k.at(-1498.4, 686.2, -Q), E = b.draw; for (const e of [0.62, -0.62]) { E.beam([0, -0.1, e], [0, 1.75, e], 0.07, 0x3c2c1e, M.BOARDS); b.post(0, e, 0.08, 0, 1.7); } E.box(0, 1.25, 0, 0.06, 0.8, 1.4, 0x24382a);
  b.board(1.34, 0.74, (c, W, H) => { box(c, 0, 0, W, H, '#2f4a35'); write(c, 'DOG PARK', W / 2, H * 0.24, W * 0.72, H * 0.26, '#f2ead2', { weight: 900 }); ['Dogs run. People stand around.', 'Close both gates.'].forEach((t, i) => write(c, t, W / 2, H * (0.55 + i * 0.22), W * 0.86, H * 0.12, '#d9cfae', { font: SANS, weight: 600 })); }, 0.036, 1.25, 0, { px: 170 });
}

/** Wicker Park: a low brick house with cut corners under a tiled roof, and a lantern in the middle. */
const WICKER: XZ[] = [[-2233.93, 1320.38], [-2233.76, 1337.15], [-2230.73, 1340.06], [-2227.54, 1339.94], [-2227.55, 1341.16], [-2230.93, 1344.48], [-2230.96, 1348.75], [-2227.78, 1351.52], [-2223.2, 1351.41], [-2223.22, 1353.54], [-2213.02, 1353.32], [-2213.0, 1351.64], [-2208.58, 1351.52], [-2205.36, 1348.35], [-2205.47, 1343.92], [-2208.8, 1340.85], [-2208.79, 1339.48], [-2206.5, 1339.49], [-2203.28, 1336.47], [-2203.45, 1319.87], [-2206.47, 1316.95], [-2231.02, 1317.5]];
export function wickerHouse(k: Kit) {
  const y = k.g.world.surface(-2218, 1357).y, p = k.at(-2218.5, 1330, 0, y), D = p.draw, st = 0xd8ccb2, tile = 0x7d4a38, H = 5.8 + 6.38 - y;
  hat(p, local(p, WICKER), H, 1.7, 3.2, 0.8, tile, 0x5a4030);
  // The lantern: eight-foot square, glazed all round.
  D.box(0, H + 2, 2, 5, 1.2, 5, st, CUT, 'b'); for (let i = 0; i < 4; i++) { p.frame(Math.cos(i * Q) * 2.3, 0, 2 - Math.sin(i * Q) * 2.3, i * Q); D.box(0.04, H + 3.3, 0, 0.08, 1.4, 4.4, 0x3a4a52, M.WINDOW, 'k'); for (let j = 0; j <= 4; j++) D.box(0.1, H + 3.3, -2.2 + j * 1.1, 0.16, 1.5, 0.16, st, 0, 'k'); } p.frame(); D.box(0, H + 3.3, 2, 4.5, 1.4, 4.5, 0x2b343b, 0, 'tb'); square(D, 0, 2, H + 4, H + 5.7, 2.95, 0.12, tile, M.TILE); D.cyl(0, 2, H + 5.6, H + 6.7, 0.07, 0.03, 6, 0x24282a, G);
  WICKER.forEach((a, i) => { const b = WICKER[(i + 1) % WICKER.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 3) return; const E = k.wall(a[0], a[1], b[0], b[1], y).draw; E.box(0.08, 0.35, 0, 0.16, 1.3, l + 0.12, st, CUT, 'kb'); E.box(0.07, H - 0.35, 0, 0.16, 0.4, l + 0.08, st, CUT, 'k'); });
  const s = k.wall(-2223.22, 1353.54, -2213.02, 1353.32, y); s.frame(); entry(s, 2.4, 2.7, 'WICKER PARK', st, '#d8ccb2'); for (const z of [-3.6, 3.6]) sash(s.draw, 0, 1.4, z, 1.5, 2.1, st, true);
}

/** Way down to the Blue Line at Division: a flight of steps between low walls, under a canopy of dark steel with a glass roof that was put over it in
 *  the 2020s. It opens to the north for `n` = 1. The trains below are not on this map, so a board sends people on. */
export const subway = (x: number, z: number, n: 1 | -1) => (k: Kit) => {
  const p = k.at(x, z, n > 0 ? Q : -Q), D = p.draw, W = 2.3, L = 6.4, H = 3.02, steel = 0x55636b, wall = 0xb4aea1, rail = 0xc8ccca, pane = 0xbcdedb; // +x looks out of the way in
  for (const s of [1, -1]) { D.box(-0.1, 0.18, s * (W / 2 - 0.1), L - 0.2, 0.56, 0.2, wall, CUT, 'b'); D.box(-0.1, 0.49, s * (W / 2 - 0.1), L - 0.2, 0.06, 0.26, 0xc8c2b5, CUT, 'b'); } D.box(-L / 2 + 0.1, 1.2, 0, 0.16, 2.6, W, 0x2c3b45, 0, 'b');
  // The ground cannot be opened here, so the flight is drawn as treads that get darker.
  for (let i = 0; i < 12; i++) { const t = 1 - i / 11, c = Math.round(22 + 125 * t * t); D.box(L / 2 - 0.25 - i * 0.49, 0.03, 0, 0.47, 0.03, W - 0.42, (c << 16) | (c << 8) | Math.round(c * 0.94)); D.box(L / 2 - 0.04 - i * 0.49, 0.055, 0, 0.05, 0.02, W - 0.42, i < 6 ? 0xd9b23c : 0x4a3f20); }
  // Four frames, a beam along each side that sticks out in front, and the roof held a hand above them.
  for (let i = 0; i < 4; i++) { const X = L / 2 - 0.7 - i * 1.82; for (const s of [1, -1]) D.box(X, H / 2, s * (W / 2 - 0.1), 0.2, H, 0.17, steel, G, 'b'); D.box(X, H - 0.16, 0, 0.2, 0.32, W - 0.3, steel, G); D.box(X - 0.16, H - 0.36, 0, 0.07, 0.05, W - 0.6, 0xfff3d8, M.LAMP); for (const s of [0.86, -0.86]) D.cyl(X, s, H, H + 0.2, 0.045, 0.045, 7, 0x2f373b, G); }
  for (const s of [1, -1]) { D.box(0.15, H + 0.02, s * (W / 2 - 0.02), L + 0.9, 0.34, 0.14, steel, G); D.box(L / 2 + 0.56, H - 0.02, s * (W / 2 - 0.02), 0.12, 0.44, 0.2, steel, G); for (const y of [0.92, 1.9]) D.beam([-L / 2 + 0.1, y, s * (W / 2 - 0.1)], [L / 2 - 0.7, y, s * (W / 2 - 0.1)], 0.035, 0x7f8b91, G); for (let i = 0; i < 6; i++) if (i % 2) D.beam([L / 2 - 1.6 - i * 0.91, 0.5, s * (W / 2 - 0.1)], [L / 2 - 1.6 - i * 0.91, H, s * (W / 2 - 0.1)], 0.03, 0x7f8b91, G); bar(D, [L / 2 - 0.2, 0.95, s * (W / 2 - 0.3)], [-1.4, 0.3, s * (W / 2 - 0.3)], 0.05, rail, G); }
  for (let i = 0; i < 4; i++) D.box(L / 2 - 0.24 - i * 1.82, H + 0.27 + (i ? 0 : 0.02), 0, 1.78, 0.05, W + 0.5, pane, G);
  // The blue fin that marks it from far away.
  D.box(L / 2 - 0.36, 1.62, W / 2 + 0.1, 0.42, 3.34, 0.12, 0x1f74c6, G, 'b'); p.post(L / 2 - 0.36, W / 2 + 0.08, 0.12, -0.2, 3.2);
  D.box(L / 2 + 0.55, H + 0.03, 0, 0.12, 0.34, W - 0.28, 0xb9bec0, G); for (const f of [0, Math.PI]) p.board(W - 0.36, 0.27, (c, a, b) => { box(c, 0, 0, a, b, '#23272a'); write(c, n > 0 ? 'N Ashland Ave' : '1200 N Milwaukee Ave', a / 2, b * 0.52, a * 0.86, b * 0.6, '#f1eedd', { font: SANS, weight: 600, lit: true }); }, L / 2 + 0.55 + (f ? -0.066 : 0.066), H + 0.03, 0, { a: f, px: 130, key: `div${n}` });
  p.board(W - 0.62, 0.36, (c, a, b) => { box(c, 0, 0, a, b, '#1f74c6'); box(c, 0, b * 0.6, a, b * 0.4, '#d9e6ee'); write(c, 'Division', a * 0.3, b * 0.31, a * 0.5, b * 0.42, '#ffffff', { font: SANS, weight: 700, lit: true }); write(c, 'Blue Line', a * 0.8, b * 0.8, a * 0.34, b * 0.26, '#16191b', { font: SANS, weight: 700 }); }, L / 2 - 2.36, 2.36, 0, { px: 130, key: 'division' });
  // Screen at the foot of the stairs, and the board that says where the trains are.
  p.board(1.2, 0.8, (c, a, b) => { box(c, 0, 0, a, b, '#101418'); write(c, 'BLUE LINE', a / 2, b * 0.18, a * 0.7, b * 0.14, '#7fd3f2', { font: SANS, weight: 700, lit: true }); [['O’Hare', '4 min'], ['Forest Park', '7 min'], ['O’Hare', '12 min']].forEach(([t, m], i) => { write(c, t, a * 0.32, b * (0.42 + i * 0.2), a * 0.48, b * 0.12, '#ffffff', { font: SANS, weight: 600, lit: true }); write(c, m, a * 0.82, b * (0.42 + i * 0.2), a * 0.26, b * 0.12, '#f2b632', { font: SANS, weight: 600, lit: true }); }); }, -L / 2 + 0.2, 1.55, 0, { px: 90, key: 'divscreen' });
  p.block([[-L / 2, -W / 2], [L / 2 - 0.5, -W / 2], [L / 2 - 0.5, W / 2], [-L / 2, W / 2]], -0.3, H + 0.3);
  { const X = L / 2 + 0.02, t: [string, number][] = [['STAIRS CLOSED', 0.3], ['BLUE LINE TRAINS', 0.56], ['AT DAMEN', 0.76]]; for (const s of [0.36, -0.36]) D.beam([X - 0.02, 0, s], [X - 0.02, 1.02, s], 0.04, 0x3a4347); D.box(X, 0.72, 0, 0.03, 0.62, 0.8, 0x2b3032); p.board(0.78, 0.6, (c, a, b) => { box(c, 0, 0, a, b, '#f2b632'); c.strokeStyle = '#1d1d1b'; c.lineWidth = b * 0.03; c.strokeRect(b * 0.05, b * 0.05, a - b * 0.1, b * 0.9); for (const [w, y] of t) write(c, w, a / 2, b * y, a * 0.82, b * 0.17, '#1d1d1b', { font: SANS, weight: 800 }); }, X + 0.017, 0.72, 0, { px: 200, key: 'divclosed' }); }
};

/** Street lamp of the shopping streets: a black fluted post with a white globe. */
export function globe(p: Place, h = 3.5) {
  const D = p.draw, c = 0x23282a; D.cyl(0, 0, -0.1, 0.18, 0.24, 0.22, 8, c, G); D.tube([[0, 0.18, 0], [0, 0.5, 0], [0, 0.72, 0], [0, 0.8, 0]], [0.17, 0.13, 0.12, 0.085], 8, c, G); D.cyl(0, 0, 0.8, h, 0.078, 0.06, 8, c, G); D.tube([[0, h, 0], [0, h + 0.1, 0], [0, h + 0.2, 0]], [0.07, 0.13, 0.12], 8, c, G);
  D.tube([[0, h + 0.18, 0], [0, h + 0.3, 0], [0, h + 0.46, 0], [0, h + 0.6, 0], [0, h + 0.7, 0], [0, h + 0.76, 0]], [0.13, 0.21, 0.22, 0.15, 0.06, 0.05], 10, 0xfff1d2, M.LAMP); D.ball(0, h + 0.8, 0, 0.045, 0.06, 0.045, 6, 0xe9e2cf); p.post(0, 0, 0.17, -0.1, h);
}
/** Ground cover between two lines that run south, each given as x at z, in pieces that follow the grid of the ground so that it lies flat on it. */
function field(k: Kit, p: Place, west: (z: number) => number, east: (z: number) => number, z0: number, z1: number, color: number, code: number, up = 0.03) {
  const v = (x: number, z: number) => [x - p.x, k.ground(x, z) + up - p.y, z - p.z], fit = (x: number, z: number) => Math.min(east(z), Math.max(west(z), x)), Z = [z0]; for (let z = Math.floor(z0 / 2) * 2 + 2; z < z1; z += 2) Z.push(z); Z.push(z1);
  for (let j = 0; j + 1 < Z.length; j++) { const [a, b] = [Z[j], Z[j + 1]]; for (let x = Math.floor(Math.min(west(a), west(b)) / 2) * 2; x < Math.max(east(a), east(b)); x += 2) { const q = [fit(x, b), fit(x + 2, b), fit(x + 2, a), fit(x, a)]; if (q[1] - q[0] + q[2] - q[3] > 0.05) p.draw.quad(v(q[0], b), v(q[1], b), v(q[2], a), v(q[3], a), color, code); } }
}
/** The square at the Polish Triangle: brick underfoot, trees in low iron fences, lamps. */
const TRIANGLE: XZ[] = [[-1434.9, 1805.6], [-1434.9, 1834.95], [-1401.2, 1834.95], [-1401.6, 1833.9]];
/** Trees of the map that stand inside a box, as world x, z. */
function treesIn(k: Kit, x0: number, z0: number, x1: number, z1: number): XZ[] { const c = k.g.world.chunkAt((x0 + x1) / 2, (z0 + z1) / 2), out: XZ[] = []; k.look((x0 + x1) / 2, (z0 + z1) / 2); if (c) for (let o = 0; o < c.trees.length; o += 16) { const x = c.x0 + c.trees[o + 12], z = c.z0 + c.trees[o + 14]; if (c.trees[o + 5] > 0.5 && x > x0 && x < x1 && z > z0 && z < z1) out.push([x, z]); } return out; }
export function triangle(k: Kit) {
  const p = k.at(k.x, k.z, 0, k.y), D = p.draw, [A, , B, E] = TRIANGLE, v = (x: number, z: number, up = 0.03) => [x - k.x, k.ground(x, z) + up - k.y, z - k.z], east = (z: number) => (z > E[1] ? B[0] : A[0] + ((E[0] - A[0]) * (z - A[1])) / (E[1] - A[1]));
  field(k, p, () => A[0], east, A[1], B[1], BRICKS, M.BRICK);
  // Pavement in front of the stairs, where the map has a strip of gravel.
  for (let i = 0; i < 3; i++) D.quad(v(-1440, 1826 + i * 2), v(-1434.9, 1826 + i * 2), v(-1434.9, 1824 + i * 2), v(-1440, 1824 + i * 2), 0xd8d1c4, CUT);
  for (const [x, z] of treesIn(k, A[0] + 0.6, A[1], B[0], B[1] - 0.6)) { if (x > east(z) - 0.8) continue;
    const y = k.ground(x, z), r = 0.8; p.frame(x - k.x, y - k.y, z - k.z); D.box(0, 0.02, 0, r * 2, 0.06, r * 2, 0x54463a, M.ROCK, 'b');
    for (let s = 0; s < 4; s++) { p.frame(x - k.x, y - k.y, z - k.z, s * Q); for (const h of [0.08, 0.3]) D.beam([r, h, -r], [r, h, r], 0.022, 0x1f2325, G); for (let i = 0; i < 8; i++) D.beam([r, 0.02, -r + (i * r * 2) / 8], [r, 0.34, -r + (i * r * 2) / 8], i ? 0.014 : 0.04, 0x1f2325, G); } p.frame();
    p.fence(x - r - k.x, z - r - k.z, x + r - k.x, z - r - k.z, y - 0.1 - k.y, y + 0.32 - k.y); p.fence(x + r - k.x, z - r - k.z, x + r - k.x, z + r - k.z, y - 0.1 - k.y, y + 0.32 - k.y); p.fence(x + r - k.x, z + r - k.z, x - r - k.x, z + r - k.z, y - 0.1 - k.y, y + 0.32 - k.y); p.fence(x - r - k.x, z + r - k.z, x - r - k.x, z - r - k.z, y - 0.1 - k.y, y + 0.32 - k.y);
  }
  for (const [x, z] of [[-1438.6, 1804.2], [-1438.4, 1832.6], [-1429.2, 1826.9], [-1420.9, 1821.4], [-1399.4, 1835.6]]) globe(k.at(x, z), 3.3);
}
const BRICKS = 0xbfa59c;
