import { M } from '../../game/art';
import { dice } from '../shows/kit';
import { bronze } from '../zoo/bronze';
import * as Z from '../zoo/beasts';
import { box, SERIF, write, type Kit, type Place } from './kit';

/** The ways into the zoo, after photos: in the west a block of smooth limestone with three bronze bears, in the south walls of split stone with
 *  a bronze branch from one to the other, at the farm white timber. +x points out of the zoo, the origin is the middle of the way. */
type P3 = [number, number, number];
const LIME = 0xd3cab8, SPLIT = [0xbdb5a4, 0xc9c2b2, 0xb0a897, 0xd2ccbe, 0xa9a08f], BRONZE = 0x5b5f58, LEAF = [0x4a554b, 0x59665a, 0x3f4a42], IRON = 0x23282a, LETTER = '#6d5230';

/** Fence of black bars from one point to another, `h` high. */
function bars(p: Place, ax: number, az: number, bx: number, bz: number, h = 2.1, every = 0.16) {
  const D = p.draw, l = Math.hypot(bx - ax, bz - az), y0 = p.under(ax, az), y1 = p.under(bx, bz), at = (t: number, v: number): P3 => [ax + (bx - ax) * t, y0 + (y1 - y0) * t + v, az + (bz - az) * t], n = Math.round(l / every), ux = ((bx - ax) / l) * 0.011, uz = ((bz - az) / l) * 0.011;
  for (const v of [0.18, h - 0.22]) D.beam(at(0, v), at(1, v), 0.045, IRON); for (const t of [0, 1]) D.beam(at(t, -0.2), at(t, h + 0.1), 0.09, IRON);
  for (let i = 1; i < n; i++) { const a = at(i / n, 0.05), b = at(i / n, h); D.quad([a[0] - ux, a[1], a[2] - uz], [a[0] + ux, a[1], a[2] + uz], [b[0] + ux, b[1], b[2] + uz], [b[0] - ux, b[1], b[2] - uz], IRON, 0, true); }
  p.fence(ax, az, bx, bz, Math.min(y0, y1) - 0.3, Math.max(y0, y1) + h);
}
const letters = (p: Place, text: string[], w: number, h: number, x: number, y: number, z: number, a: number) => p.board(w, h, (c, W, H) => { const n = text.length; text.forEach((t, i) => write(c, t, W / 2, (H * (i + 0.5)) / n, W * 0.96, (H / n) * 0.72, LETTER, { font: SERIF, weight: 700 })); }, x, y, z, { a, px: 110, cut: true });

/** West gate. */
export function westGate(k: Kit) {
  k.cast = 90;
  const p = k.at(1250.6, -189.7, Math.atan2(0.279, -0.96)), D = p.draw, half = 3.7;
  // The block, with a corner toward whoever comes along the street: two faces with the name, a dark base, bears on top.
  const R: [number, number][] = [[0.5, -half - 0.45], [1.5, -half - 6.3], [-1.2, -half - 6.7], [-2.7, -half - 0.9]], g = Math.min(...R.map(([x, z]) => p.under(x, z))), top = Math.max(...R.map(([x, z]) => p.under(x, z))) + 2.75;
  R.forEach((a, i) => {
    const b = R[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, q = (t: number, y: number, d = 0): P3 => [a[0] + (b[0] - a[0]) * t + nx * d, y, a[1] + (b[1] - a[1]) * t + nz * d], n = Math.max(2, Math.round(l / 1.45));
    D.quad(q(1, g - 0.4), q(0, g - 0.4), q(0, top), q(1, top), LIME, M.CONCRETE); D.quad(q(1, g - 0.4, 0.05), q(0, g - 0.4, 0.05), q(0, g + 0.32, 0.05), q(1, g + 0.32, 0.05), 0x4b5054, M.GLOSS); D.quad(q(1, g + 0.32, 0.05), q(0, g + 0.32, 0.05), q(0, g + 0.34, 0), q(1, g + 0.34, 0), 0x4b5054);
    // Joints: courses of 62 cm, every other one shifted by half a stone.
    for (let c = 1; c * 0.62 < top - g; c++) { const y = top - c * 0.62; D.quad(q(1, y - 0.008, 0.004), q(0, y - 0.008, 0.004), q(0, y + 0.008, 0.004), q(1, y + 0.008, 0.004), 0x9b9282); for (let j = 0; j <= n; j++) { const t = (j + (c % 2 ? 0.5 : 0)) / n; if (t > 0.01 && t < 0.99) D.quad(q(t + 0.007 / l, y, 0.004), q(t - 0.007 / l, y, 0.004), q(t - 0.007 / l, y + 0.62, 0.004), q(t + 0.007 / l, y + 0.62, 0.004), 0x9b9282); } }
  });
  D.quad([R[3][0], top, R[3][1]], [R[0][0], top, R[0][1]], [R[1][0], top, R[1][1]], [R[2][0], top, R[2][1]], 0xc2b9a7, M.CONCRETE); p.block(R, g - 0.5, top);
  { const [a, b] = [R[0], R[1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(-(b[0] - a[0]) / l, -(b[1] - a[1]) / l); letters(p, ['LINCOLN PARK', 'ZOO'], 3.5, 1.35, (a[0] + b[0]) / 2 + 0.012 * Math.cos(t), g + 1.72, (a[1] + b[1]) / 2 - 0.012 * Math.sin(t), t); }
  { const [a, b] = [R[3], R[0]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(-(b[0] - a[0]) / l, -(b[1] - a[1]) / l); letters(p, ['LINCOLN PARK', 'ZOO'], 2.5, 0.96, (a[0] + b[0]) / 2 + 0.012 * Math.cos(t), g + 1.72, (a[1] + b[1]) / 2 - 0.012 * Math.sin(t), t); }
  const big = Z.bear({ k: 0.98, hex: 0x4a4e4a, low: 0x3f4340, snout: 0x555a55 }, 1), h1 = bronze(p, 'bear', big, -0.7, top, -half - 2.6, { a: -1.25, v: 0.9, color: 0x59605f, pose: { neck: -0.12, head: -0.3 } });
  { const f: P3 = [Math.cos(-1.25), 0, -Math.sin(-1.25)], at = (u: number, v: number, w: number): P3 => [h1[0] + f[0] * u - f[2] * w, h1[1] + v, h1[2] + f[2] * u + f[0] * w]; // the fish, across its mouth
    D.tube([at(0.36, -0.36, -0.36), at(0.38, -0.29, -0.2), at(0.39, -0.25, 0), at(0.38, -0.27, 0.2), at(0.36, -0.33, 0.33)], [[0.012, 0.03], [0.035, 0.075], [0.04, 0.085], [0.03, 0.06], [0.012, 0.018]], 7, 0x8a9290, M.GLOSS); D.quad(at(0.36, -0.3, 0.32), at(0.35, -0.44, 0.45), at(0.35, -0.36, 0.42), at(0.35, -0.27, 0.47), 0x8a9290, M.GLOSS); D.quad(at(0.35, -0.27, 0.47), at(0.35, -0.36, 0.42), at(0.35, -0.44, 0.45), at(0.36, -0.3, 0.32), 0x8a9290, M.GLOSS); }
  bronze(p, 'bear', Z.bear({ k: 0.72, hex: 0x4a4e4a, low: 0x3f4340, snout: 0x555a55 }, 1), -0.5, top, -half - 4.5, { a: -0.5, act: 'sit', color: 0x59605f });
  bronze(p, 'bear', Z.bear({ k: 0.78, hex: 0x4a4e4a, low: 0x3f4340, snout: 0x555a55 }, 1), -0.2, top, -half - 5.9, { a: 1.9, v: 0.8, at: 0.6, color: 0x59605f, pose: { neck: -0.35, head: -0.2 } });
  p.block([[-1.6, -half - 6.3], [0.4, -half - 6.3], [0.2, -half - 1.4], [-1.5, -half - 1.4]], top, top + 0.95);
  // Across the way a pier, both leaves of the gate folded back, and the fence that goes on from here.
  const y = p.under(0, half + 0.5); for (const [w, h, b] of [[0.86, 2.3, 0], [1.02, 0.36, 0], [1.02, 0.16, 2.3]]) D.box(0, y + b + h / 2 - (b ? 0 : 0.2), half + 0.5, w, h + (b ? 0 : 0.4), w, b || h < 1 ? 0xbfb6a4 : LIME, M.CONCRETE, b ? '' : 'b'); p.block([[-0.43, half + 0.07], [0.43, half + 0.07], [0.43, half + 0.93], [-0.43, half + 0.93]], y - 0.4, y + 2.46);
  D.cyl(0, half + 0.5, y + 2.44, y + 2.62, 0.09, 0.07, 8, IRON); D.ball(0, y + 2.82, half + 0.5, 0.21, 0.23, 0.21, 10, 0xfff0d2, M.LAMP);
  bars(p, -0.3, half + 0.1, -2.6, half + 0.35); bars(p, -2.7, -half - 0.75, -4.9, -half - 0.55); bars(p, 0, half + 0.93, -0.3, half + 6.4); bars(p, -1.2, -half - 6.7, -1.7, -half - 11.6);
}

/** Wall of split limestone, about `l` long, of courses of uneven stones that stand in and out a little. */
function split(p: Place, z0: number, z1: number, h: number, thick: number, seed: number) {
  const D = p.draw, r = dice(seed), lo = Math.min(z0, z1), hi = Math.max(z0, z1), g = Math.min(p.under(0, lo), p.under(0, hi)), top = Math.max(p.under(0, lo), p.under(0, hi)) + h;
  D.box(0, (g + top) / 2 - 0.2, (lo + hi) / 2, thick - 0.1, top - g + 0.4, hi - lo - 0.1, 0x8f8776, M.ROCK, 'b');
  for (let y = g - 0.1, c = 0; y < top - 0.02; c++) {
    const e = Math.min(top - y, 0.13 + r() * 0.13); let z = lo - (c % 2 ? 0 : 0.03);
    while (z < hi - 0.04) { const w = Math.min(hi - z, 0.3 + r() * 0.62), t = thick + r() * 0.09; D.box((r() - 0.5) * 0.03, y + e / 2, z + w / 2, t, e - 0.014, w - 0.016, SPLIT[Math.floor(r() * 5)], M.ROCK, y + e > top - 0.03 ? 'b' : 'tb'); z += w; }
    y += e;
  }
  p.block([[-thick / 2, lo], [thick / 2, lo], [thick / 2, hi], [-thick / 2, hi]], g - 0.5, top); return top;
}
/** Leaf on a branch: a folded diamond. */
function leaf(p: Place, q: P3, a: number, e: number, s: number, c: number) { const T = p.thin, u: P3 = [Math.cos(a) * Math.cos(e) * s, Math.sin(e) * s, Math.sin(a) * Math.cos(e) * s], v: P3 = [-Math.sin(a) * s * 0.34, s * 0.12, Math.cos(a) * s * 0.34], at = (t: number, w: number): P3 => [q[0] + u[0] * t + v[0] * w, q[1] + u[1] * t + Math.abs(w) * v[1], q[2] + u[2] * t + v[2] * w]; T.tri(at(0, 0), at(0.45, 1), at(1, 0), c, M.GLOSS); T.tri(at(0, 0), at(1, 0), at(0.45, -1), c, M.GLOSS); }

/** South gate: the branch reaches from wall to wall over the way, with a monkey, a bird and a snake in it. */
export function southGate(k: Kit) {
  k.cast = 90;
  const p = k.at(1364.4, 51.4, Math.atan2(-0.99, 0.12)), D = p.draw, half = 2.6, r = dice(77), top = Math.max(split(p, -half - 0.1, -half - 4.6, 2.75, 0.75, 5), split(p, half + 0.1, half + 3.7, 2.45, 0.75, 9));
  letters(p, ['LINCOLN PARK', 'ZOO'], 3.1, 1.15, 0.44, top - 1.25, -half - 2.35, 0); letters(p, ['LINCOLN PARK', 'ZOO'], 3.1, 1.15, -0.44, top - 1.25, -half - 2.35, Math.PI); letters(p, ['ZOO'], 1.5, 0.7, 0.44, top - 1.2, half + 1.9, 0);
  // Three stems that twist around each other, thick at the big wall, thin at the other end.
  const Z0 = -half - 2.2, Z1 = half + 2.6, stem = (t: number, j: number): P3 => { const w = 0.3 * Math.sin(t * Math.PI) + 0.07, a = t * 9 + j * 2.1; return [Math.cos(a) * w * 0.7, top + 0.12 + Math.sin(t * Math.PI) * 1.45 + Math.sin(t * 7 + 0.4) * 0.16 + Math.sin(a) * w * 0.6 - t * 0.25, Z0 + (Z1 - Z0) * t]; };
  for (let j = 0; j < 3; j++) D.tube(Array.from({ length: 27 }, (_, i) => stem(i / 26, j)), Array.from({ length: 27 }, (_, i) => (0.105 - 0.062 * (i / 26)) * (j ? 0.72 : 1)), 6, j === 1 ? 0x4b4e44 : BRONZE, M.GLOSS);
  for (let i = 0; i < 26; i++) { const t = 0.04 + (i / 26) * 0.93, q = stem(t, i % 3), a = r() * 6.28, l = 0.35 + r() * 0.5, e: P3 = [q[0] + Math.cos(a) * l * 0.45, q[1] + l * (i % 4 === 3 ? -0.7 : 0.75), q[2] + Math.sin(a) * l]; D.tube([q, [(q[0] + e[0]) / 2, (q[1] + e[1]) / 2 + 0.06, (q[2] + e[2]) / 2], e], [0.035, 0.025, 0.012], 5, BRONZE, M.GLOSS); for (let j = 0; j < 5; j++) { const f = 0.3 + j * 0.17; leaf(p, [q[0] + (e[0] - q[0]) * f, q[1] + (e[1] - q[1]) * f, q[2] + (e[2] - q[2]) * f], a + (j % 2 ? 1.1 : -1.1), 0.1 + r() * 0.7, 0.3 + r() * 0.2, LEAF[(i + j) % 3]); } }
  { const q = stem(0.42, 0); bronze(p, 'macaque', Z.macaque(1), q[0] + 0.02, q[1] + 0.1, q[2], { a: 0.4, size: 0.95, way: 'ape', act: 'sit', color: 0x5b5a50 }); }
  { const q = stem(0.7, 0), y = q[1] + 0.12; D.ball(q[0], y + 0.13, q[2], 0.1, 0.13, 0.17, 8, BRONZE, M.GLOSS); D.ball(q[0], y + 0.3, q[2] + 0.12, 0.075, 0.08, 0.09, 8, BRONZE, M.GLOSS); D.tube([[q[0], y + 0.31, q[2] + 0.18], [q[0], y + 0.31, q[2] + 0.32], [q[0], y + 0.26, q[2] + 0.42]], [0.05, 0.042, 0.012], 6, 0x6a5a3c, M.GLOSS); D.tube([[q[0], y + 0.1, q[2] - 0.12], [q[0], y + 0.02, q[2] - 0.42]], [0.06, 0.03], 6, BRONZE, M.GLOSS); }
  { const N = 22; D.tube(Array.from({ length: N }, (_, i): P3 => { const t = 0.8 + (i / N) * 0.13, q = stem(t, 1), a = i * 0.95; return [q[0] + Math.cos(a) * 0.13, q[1] + Math.sin(a) * 0.13 + 0.02, q[2]]; }).concat([[0.2, stem(0.94, 1)[1] + 0.36, stem(0.94, 1)[2] + 0.12], [0.34, stem(0.94, 1)[1] + 0.42, stem(0.94, 1)[2] + 0.2]]), Array(N).fill(0.035).concat([0.04, 0.02]), 6, 0x3f8a5a, M.GLOSS); }
  // On the big wall an antelope with long twisted horns.
  const h = bronze(p, 'deer', Z.deer(false, 1), 0, top + 0.02, -half - 3.3, { a: -1.35, size: 1.12, way: 'grazer', color: 0x4f4a3f, pose: { neck: 0.12, head: 0.1 } });
  for (const s of [1, -1]) D.tube(Array.from({ length: 13 }, (_, i): P3 => { const t = i / 12, a = t * 8.6 * s; return [h[0] + s * 0.05 + Math.cos(a) * 0.09 * (1 - t * 0.5) + s * t * 0.16, h[1] - 0.05 + t * 0.82, h[2] - t * 0.3 + Math.sin(a) * 0.09 * (1 - t * 0.5)]; }), Array.from({ length: 13 }, (_, i) => 0.035 - i * 0.0024), 6, 0x3f3b32, M.GLOSS);
  // The gate itself, folded back, and the fence beside the walls.
  bars(p, -0.45, half + 0.15, -2.6, half + 0.3, 1.9); bars(p, -0.45, -half - 0.15, -2.6, -half - 0.3, 1.9); bars(p, 0, half + 3.7, -0.6, half + 8.4, 1.9); bars(p, 0, -half - 4.6, -0.5, -half - 8.8, 1.9);
}

/** Way into the farm: posts and beams of white timber with a painted board, and a rail on both sides. */
export function farmGate(k: Kit) {
  k.cast = 80;
  const p = k.at(1322.6, 264.3, Math.atan2(0.527, -0.85)), D = p.draw, half = 2.3, W = 0xf3f0e6, y = Math.max(p.under(0, -half), p.under(0, half));
  for (const s of [1, -1]) { const z = s * (half + 0.15), g = p.under(0, z); p.box(0, (g + y + 3.5) / 2 - 0.1, z, 0.26, y + 3.5 - g + 0.2, 0.26, W, M.BOARDS, 'b'); D.box(0, y + 3.56, z, 0.38, 0.1, 0.38, W); D.beam([0, y + 2.55, z], [0, y + 3.3, z - s * 0.75], 0.15, W); D.box(0, g + 0.2, z, 0.36, 0.5, 0.36, 0x8d8375, M.ROCK, 'b'); D.box(0.16, y + 2.6, z, 0.12, 0.3, 0.16, 0xffe6b0, M.LAMP); for (const h of [0.42, 0.86]) D.beam([0, g + h, z], [0, p.under(0, z + s * 2.6) + h, z + s * 2.6], 0.12, W, M.BOARDS); const e = p.under(0, z + s * 2.6); p.box(0, e + 0.5, z + s * 2.6, 0.18, 1.2, 0.18, W, M.BOARDS, 'b'); p.fence(0, z, 0, z + s * 2.6, Math.min(g, e) - 0.2, Math.max(g, e) + 1); }
  D.box(0, y + 3.35, 0, 0.2, 0.24, half * 2 + 1.3, W, M.BOARDS); D.box(0, y + 2.42, 0, 0.12, 0.12, half * 2 + 0.3, W);
  // A roof like the one of the barn, over the board.
  for (const s of [1, -1]) { D.beam([0, y + 3.5, s * 1.5], [0, y + 4.1, s * 1.05], 0.14, W); D.beam([0, y + 4.1, s * 1.05], [0, y + 4.42, 0], 0.14, W); } D.quad([0.02, y + 3.46, 1.45], [0.02, y + 3.46, -1.45], [0.02, y + 4.08, -1.02], [0.02, y + 4.08, 1.02], 0xa43b30, M.BOARDS, true); D.quad([0.02, y + 4.08, 1.02], [0.02, y + 4.08, -1.02], [0.02, y + 4.38, 0], [0.02, y + 4.38, 0], 0xa43b30, M.BOARDS, true);
  for (const a of [0, Math.PI]) p.board(3.7, 0.72, (c, w, h) => { box(c, 0, 0, w, h, '#f3f0e6'); box(c, w * 0.012, h * 0.06, w * 0.976, h * 0.88, '#a43b30'); write(c, 'FARM-IN-THE-ZOO', w / 2, h * 0.5, w * 0.9, h * 0.52, '#f7f1e2', { weight: 800 }); }, 0.075 * Math.cos(a), y + 2.88, 0, { a, px: 150, key: 'farmgate' });
}
