import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { globe, shrub } from './brauer';
import { person } from './figures';
import { box, SERIF, write, type Kit, type Place } from './kit';
import { slab } from './monuments';
import { band, type XZ } from './roofs';

/** The Grant Monument, 1891. The lawn behind it lies one storey above the drive, so it is a terrace with a hall of arches on it, and the
 *  footpath from the pond runs through underneath. Everything is rock-faced stone with round bars where edges would be. */

type P3 = [number, number, number];
const G = M.GLOSS, S = M.STONE, R = M.ROCK, WALL = 0xc4bcaf, LITE = 0xd6cfc2, DIM = 0xb1a99c, DARK = 0x6f675c, IRON = 0x7b5b47;
/** Place of the monument: +x to the drive in the east. Heights are over 4 m: the path below, the terrace, the top of the walls of the hall. */
const AT: XZ = [1593.3, 271.4], TURN = 0.308, Y = 4, PATH = 0.05, TOP = 4.95, HEAD = 9.05;
/** The passage: half its width, where its vault springs, and the plane of its west end. */
const HALF = 2.45, SPRING = 1.35, WEST = -18.2;
const out = (x: number, z: number): XZ => [AT[0] + x * Math.cos(TURN) + z * Math.sin(TURN), AT[1] - x * Math.sin(TURN) + z * Math.cos(TURN)];
/** The stairs on both sides: from here to there along the wall, in metres from the middle of the arch, and their heights. */
const STAIR = { z0: 6.3, z1: 16.32, y0: 0.35, x: 1.15, w: 2.5 };
/** For the ground: the way through under the terrace lies level, where the survey only saw the lawn on top, and under the stairs it stays below them. */
export const PASSAGE = { path: [0, 2.2, -2.2].flatMap((z) => { const [a, b] = z ? [-15.5, -1.6] : [-19, 0]; return Array.from({ length: Math.floor(b - a) + 1 }, (_, i) => { const [x, w] = out(a + i, z); return [x, w, Y + PATH + 0.3, 0]; }); }), ring: [[-18.6, -2.7], [1.4, -2.7], [1.4, 2.7], [-18.6, 2.7]].map(([x, z]) => out(x, z)),
  stairs: [1, -1].map((s) => [0.4, 2].flatMap((x) => Array.from({ length: 11 }, (_, i) => { const t = i / 10, [X, Z] = out(x, s * (STAIR.z0 + (STAIR.z1 - STAIR.z0) * t)); return [X, Z, Y + STAIR.y0 + (TOP - STAIR.y0) * t - 0.12, 0]; }))), flanks: [1, -1].map((s) => [[-0.8, 4.6], [3.4, 4.6], [3.4, 17.6], [-0.8, 17.6]].map(([x, z]) => out(x, s * z))) };

// ---------------------------------------------------------------- stone ----
/** Round bar of stone. */
const roll = (D: Shape, a: P3, b: P3, r: number, color = LITE) => D.tube([a, b], [r, r], 8, color, R);
/** Post with a round head. */
const bollard = (D: Shape, x: number, z: number, y0: number, y1: number, r: number, color = WALL) => { D.cyl(x, z, y0, y1 - r * 0.8, r, r, 10, color, R, false); D.ball(x, y1 - r * 0.8, z, r, r * 0.8, r, 10, LITE, R, 0, 1); };
/** Round shaft with bars about it at the given heights. */
function shaft(D: Shape, x: number, z: number, y0: number, y1: number, rings: number[]) { D.cyl(x, z, y0, y1, 0.4, 0.4, 10, WALL, S, false); band(D, x, z, y0 - 0.5, y0, 0.12, 0.4, 10, DIM, R); for (const y of rings) { band(D, x, z, y - 0.15, y - 0.06, 0.42, 0.49, 10, LITE, R); D.cyl(x, z, y - 0.06, y + 0.06, 0.49, 0.49, 10, LITE, R, false); D.cyl(x, z, y + 0.06, y + 0.15, 0.49, 0.42, 10, LITE, R); } bollard(D, x, z, y1, y1 + 0.62, 0.36); }
/** Blocks with gaps between them under a round bar, from a to b. */
function parapet(p: Place, a: XZ, b: XZ, y: number, h: number, step = 1.75) {
  const D = p.draw, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step)); p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])));
  D.box(0, y + 0.09, 0, 0.5, 0.18, l, WALL, S, 'b'); for (let i = 0; i < n; i++) D.box(0, y + h * 0.42, -l / 2 + (l * (i + 0.5)) / n, 0.4, h * 0.56, (l / n) * 0.66, i % 2 ? DIM : WALL, R, 'tb'); D.box(0, y + h * 0.72, 0, 0.44, 0.1, l, LITE, R); roll(D, [0, y + h * 0.86, -l / 2 - 0.05], [0, y + h * 0.86, l / 2 + 0.05], h * 0.2); p.frame();
}
/** Long stones that point to the middle of an arch, every second one further out. In a frame with +x out of the wall. */
function voussoirs(D: Shape, m: number, y: number, r: number, long: number, n: number, d = 0.08) {
  for (let i = 0; i < n; i++) {
    const g = 0.012, a = (Math.PI * i) / n + g, b = (Math.PI * (i + 1)) / n - g, x = i % 2 ? d : d * 1.7, e = r + long * (i % 2 ? 0.92 : 1), q = (t: number, k: number, u: number) => [u, y + Math.sin(t) * k, m + Math.cos(t) * k], c = [WALL, LITE, DIM][(i * 2) % 3];
    D.quad(q(b, r, x), q(b, e, x), q(a, e, x), q(a, r, x), c, R); D.quad(q(b, e, x), q(b, e, -0.05), q(a, e, -0.05), q(a, e, x), c, R, true); D.quad(q(a, r, x), q(a, e, x), q(a, e, -0.05), q(a, r, -0.05), c, R, true); D.quad(q(b, r, -0.05), q(b, e, -0.05), q(b, e, x), q(b, r, x), c, R, true); D.quad(q(b, r, x), q(b, r, -0.3), q(a, r, -0.3), q(a, r, x), DIM, R, true);
  }
}

/** An opening in a wall: its middle, width, where the arch springs, and its sill. */
interface Hole { m: number; w: number; sp: number; sill: number }
/** Wall with round arches through it, `th` thick, standing at (x, z) and looking along `a`. The piers carry two bars where the arches begin. */
function arcade(p: Place, x: number, z: number, a: number, l: number, y0: number, y1: number, th: number, holes: Hole[], back = DIM) {
  const D = p.draw, H = [...holes].sort((u, v) => u.m - v.m); p.frame(x, 0, z, a);
  let at = -l / 2; const pier = (lo: number, hi: number, sp: number, sill: number) => {
    if (hi - lo < 0.02) return; D.quad([0, y0 - 0.02, hi], [0, y0 - 0.02, lo], [0, y1, lo], [0, y1, hi], WALL, S); D.quad([-th, y0 - 0.02, lo], [-th, y0 - 0.02, hi], [-th, y1, hi], [-th, y1, lo], back, S); p.bump(-th, 0, lo, hi, y0, y1);
    for (const y of [sp - 0.13, sp + 0.13]) D.tube([[-th * 0.7, y, lo + 0.02], [0.05, y, lo - 0.05], [0.05, y, hi + 0.05], [-th * 0.7, y, hi - 0.02]], [0.12, 0.13, 0.13, 0.12], 6, LITE, R, false);
    if (!sill) D.box(-th / 2 + 0.05, y0 + 0.18, (lo + hi) / 2, th + 0.22, 0.4, hi - lo + 0.12, DIM, R, 'b');
  };
  H.forEach((o, i) => {
    const r = o.w / 2, sp = y0 + o.sp, N = 8, top = (q: number) => sp + Math.sqrt(Math.max(0, r * r - q * q)); pier(at, o.m - r, sp, o.sill); at = o.m + r; if (i === H.length - 1) pier(at, l / 2, sp, o.sill);
    for (const s of [1, -1]) D.quad([0, y0, o.m + s * r], [-th, y0, o.m + s * r], [-th, sp, o.m + s * r], [0, sp, o.m + s * r], DARK, S, true);
    for (let k = 0; k < N; k++) { const q = -r + (o.w * k) / N, v = q + o.w / N, A = (Math.PI * k) / N, E = (Math.PI * (k + 1)) / N, P = (t: number, d: number) => [d, sp + Math.sin(t) * r, o.m + Math.cos(t) * r]; D.quad([0, top(v), o.m + v], [0, top(q), o.m + q], [0, y1, o.m + q], [0, y1, o.m + v], WALL, S); D.quad([-th, top(q), o.m + q], [-th, top(v), o.m + v], [-th, y1, o.m + v], [-th, y1, o.m + q], back, S); D.quad(P(E, 0), P(E, -th), P(A, -th), P(A, 0), DARK, S, true); }
    voussoirs(D, o.m, sp + 0.02, r, 0.62, o.w > 2 ? 11 : 9);
    if (o.sill) { D.box(-th / 2, y0 + o.sill / 2, o.m, th - 0.08, o.sill, o.w, WALL, S, 'blr'); p.bump(-th, 0, o.m - r, o.m + r, y0, y0 + o.sill); }
  });
  p.bump(-th, 0, -l / 2, l / 2, y0 + 2.95, y1); p.frame();
}

// ---------------------------------------------------------------- rider ----
/** The charger: heavy, on all fours, its neck arched. One unit is about a metre of a live horse; +x forward. */
function charger(D: Shape, k: number, c: number) {
  const q = (v: P3) => v.map((e) => e * k), t = (p: P3[], r: (number | [number, number])[], n = 9, col = c) => D.tube(p.map(q), r.map((e) => (typeof e === 'number' ? e * k : [e[0] * k, e[1] * k] as [number, number])), n, col, G);
  t([[-0.93, 1.2, 0], [-0.78, 1.16, 0], [-0.56, 1.13, 0], [-0.22, 1.1, 0], [0.12, 1.085, 0], [0.48, 1.13, 0], [0.71, 1.12, 0], [0.87, 1.06, 0]], [[0.09, 0.13], [0.25, 0.25], [0.3, 0.34], [0.32, 0.35], [0.32, 0.37], [0.29, 0.42], [0.24, 0.35], [0.12, 0.17]], 13);
  t([[0.56, 1.3, 0], [0.8, 1.56, 0], [0.99, 1.76, 0], [1.13, 1.87, 0]], [[0.18, 0.33], [0.13, 0.25], [0.105, 0.18], [0.09, 0.13]], 11); // neck
  t([[1.09, 1.9, 0], [1.22, 1.78, 0], [1.33, 1.57, 0], [1.44, 1.36, 0]], [[0.09, 0.1], [0.105, 0.16], [0.075, 0.105], [0.06, 0.07]], 9); // head
  for (const s of [1, -1]) D.beam(q([1.1, 1.96, s * 0.06]), q([1.15, 2.12, s * 0.075]), 0.055 * k, c, G);
  t([[0.52, 1.6, 0.05], [0.72, 1.78, 0.06], [0.93, 1.93, 0.05], [1.12, 2.0, 0.02]], [[0.06, 0.07], [0.08, 0.11], [0.075, 0.1], [0.05, 0.05]], 7); t([[0.6, 1.5, 0.16], [0.78, 1.66, 0.14], [0.95, 1.82, 0.11]], [0.05, 0.08, 0.05], 6); // mane
  t([[-0.9, 1.33, 0], [-1.08, 1.28, 0], [-1.18, 1.0, 0], [-1.24, 0.62, 0], [-1.31, 0.32, 0]], [0.05, 0.09, 0.12, 0.1, 0.03], 8); // tail
  for (const s of [1, -1]) {
    t([[0.66, 1.05, s * 0.17], [0.68, 0.74, s * 0.17], [0.63, 0.4, s * 0.16], [0.61, 0.15, s * 0.16], [0.66, 0.04, s * 0.16]], [0.17, 0.095, 0.068, 0.048, 0.07], 8);
    if (s > 0) t([[-0.62, 1.06, 0.18], [-0.56, 0.8, 0.18], [-0.75, 0.54, 0.17], [-0.6, 0.15, 0.17], [-0.52, 0.04, 0.17]], [0.24, 0.15, 0.08, 0.05, 0.07], 8); else t([[-0.66, 1.06, -0.18], [-0.7, 0.8, -0.18], [-0.95, 0.46, -0.17], [-1.0, 0.13, -0.17], [-0.95, 0.03, -0.17]], [0.24, 0.15, 0.08, 0.05, 0.07], 8);
    // Saddle cloth, reins.
    const a = [[-0.5, 1.43], [0.36, 1.47], [0.42, 1.12], [-0.52, 1.06]] as const, w = (u: readonly [number, number], z: number) => q([u[0], u[1], s * z]); D.quad(w(a[0], 0.17), w(a[1], 0.16), w(a[2], 0.335), w(a[3], 0.34), 0x4c382e, G, true); D.beam(q([1.4, 1.43, s * 0.06]), q([0.24, 1.62, s * 0.08]), 0.018 * k, 0x4c382e);
  }
}
function rider(D: Shape, k: number, c: number) {
  person(D, { k: k * 1.13, hips: [0.03, 1.29, 0], chest: [-0.03, 1.78, 0], look: [-0.12, 0.06], rf: [0.36, 0.86, 0.34], lf: [0.36, 0.86, -0.34], rk: [1, 0.3, 0.6], lk: [1, 0.3, -0.6], rh: [0.2, 1.47, 0.13], lh: [0.24, 1.42, -0.07] },
    { skin: c, cloth: c, code: G, beard: true, hem: 1.16, flare: 1.2, bulk: 1.12, hat: (s, a) => { band(s, a[0], a[2], a[1] + 0.02, a[1] + 0.07, 0.4, 0.38, 14, c, G); s.cyl(a[0], a[2], a[1] + 0.05, a[1] + 0.37, 0.22, 0.19, 12, c, G); } });
  D.beam([-0.05 * k, 1.1 * k, -0.4 * k], [-0.42 * k, 0.45 * k, -0.42 * k], 0.035 * k, c, G); // sword
}

// -------------------------------------------------------------- monument ----
export function grant(k: Kit) {
  const ring: XZ[] = [[1571.9, 256.5], [1573.1, 261.6], [1573.1, 265.1], [1572.2, 267.8], [1574.6, 272.1], [1577.2, 281.5], [1577.8, 286.3], [1581.5, 290.1], [1582.9, 295.1], [1601.7, 290], [1602.1, 288.6], [1601.6, 287], [1600.4, 286.2], [1597.7, 287], [1594.7, 275.8], [1591.9, 267], [1588.1, 255.8], [1590.8, 255], [1591.7, 253.6], [1591.2, 251.7], [1589.6, 250.7]];
  const p = k.at(AT[0], AT[1], TURN, Y), D = p.draw, n = ring.length, L = ring.map(([x, z]): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; });
  slab(p, ring, TOP, 0xc9c1b1, M.CONCRETE);
  // Solid under the lawn, but for the passage.
  const half = (s: number, at: number) => { const o: XZ[] = []; L.forEach((a, i) => { const b = L[(i + 1) % n], u = s * a[1] - at, v = s * b[1] - at; if (u >= 0) o.push(a); if (u * v < 0) { const f = u / (u - v); o.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } }); return o; };
  for (const s of [1, -1]) p.block(half(s, HALF), -2.5, TOP - 0.3); p.block([[WEST - 0.1, -HALF], [0.9, -HALF], [0.9, HALF], [WEST - 0.1, HALF]], SPRING + HALF + 0.05, TOP - 0.3); for (const s of [1, -1]) p.block([[WEST, s * 2.05], [0.9, s * 2.05], [0.9, s * HALF], [WEST, s * HALF]], SPRING + 1.3, TOP - 0.3);
  L.forEach((a, i) => {
    const b = L[(i + 1) % n], front = [4, 5, 9, 10, 11, 13, 14, 15, 17, 18, 19].includes(i), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (i === 14) return; // the front stands here
    if (i !== 4) D.quad([a[0], -1.6, a[1]], [b[0], -1.6, b[1]], [b[0], TOP, b[1]], [a[0], TOP, a[1]], WALL, S);
    if (!front) { p.fence(a[0], a[1], b[0], b[1], -1.6, TOP - 0.5); return; }
    const nx = (-(b[1] - a[1]) / l) * 0.24, nz = ((b[0] - a[0]) / l) * 0.24, A: XZ = [a[0] - nx, a[1] - nz], E: XZ = [b[0] - nx, b[1] - nz]; parapet(p, A, E, TOP - 0.02, 1); bollard(D, A[0], A[1], TOP - 0.1, TOP + 1.4, 0.34); p.block([[a[0], a[1]], [b[0], b[1]], [b[0] - nx * 2, b[1] - nz * 2], [a[0] - nx * 2, a[1] - nz * 2]], i === 4 ? TOP - 0.4 : -1.6, TOP + 1);
    roll(D, [a[0], TOP - 0.16, a[1]], [b[0], TOP - 0.16, b[1]], 0.17);
  });

  // The passage: a vault of rough stone from end to end, with a few lamps.
  const N = 12, prof = [[HALF, -0.6], ...Array.from({ length: N + 1 }, (_, i) => [Math.cos((Math.PI * i) / N) * HALF, SPRING + Math.sin((Math.PI * i) / N) * HALF]), [-HALF, -0.6]] as XZ[];
  for (let i = 0; i + 1 < prof.length; i++) { const [a, b] = [prof[i], prof[i + 1]]; for (let j = 0; j < 4; j++) { const x0 = WEST + ((0.95 - WEST) * j) / 4, x1 = WEST + ((0.95 - WEST) * (j + 1)) / 4; D.quad([x0, a[1], a[0]], [x1, a[1], a[0]], [x1, b[1], b[0]], [x0, b[1], b[0]], 0x958c7f, S, true); } }
  D.quad([WEST - 0.15, PATH + 0.03, HALF], [1.05, PATH + 0.03, HALF], [1.05, PATH + 0.03, -HALF], [WEST - 0.15, PATH + 0.03, -HALF], 0xb9ad97, M.CONCRETE); // the map draws no ground under a building
  for (const x of [-3.4, -8.8, -14.2]) { D.box(x, SPRING + HALF - 0.1, 0, 0.5, 0.14, 0.3, DARK); D.ball(x, SPRING + HALF - 0.2, 0, 0.17, 0.12, 0.12, 8, 0xffe9c0, M.LAMP); }
  /** Wall round the mouth of the passage, in a frame with +x out of it. */
  const mouth = (l: number, y1: number, long: number) => { for (const s of [1, -1]) { const [lo, hi] = s > 0 ? [HALF, l / 2] : [-l / 2, -HALF]; D.quad([0, -1.6, hi], [0, -1.6, lo], [0, y1, lo], [0, y1, hi], WALL, S); } const h = (u: number) => SPRING + Math.sqrt(Math.max(0, HALF * HALF - u * u)); for (let i = 0; i < N; i++) { const u = -HALF + (2 * HALF * i) / N, v = u + (2 * HALF) / N; D.quad([0, h(v), v], [0, h(u), u], [0, y1, u], [0, y1, v], WALL, S); } voussoirs(D, 0, SPRING, HALF, long, 13, 0.13); for (const s of [1, -1]) for (let j = 0; j < 3; j++) D.box(0.06 + (j % 2) * 0.05, PATH - 0.05 + j * 0.46, s * (HALF + 0.52 + (j % 2) * 0.1), 0.24, 0.42, 1.06 + (j % 2) * 0.2, [LITE, DIM, WALL][j], R, 'k'); };
  { const [a, b] = [L[4], L[5]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = (a[1] + b[1]) / 2; p.frame((a[0] + b[0]) / 2, 0, m, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); mouth(l, TOP, 0.95); for (const s of [1, -1]) D.box(0.12, 1.6, s * (l / 2 - 0.35), 0.5, 6.6, 0.8, DIM, S, 'bk'); p.frame(); }

  // Front to the drive: the great arch between two corners that spread toward the ground.
  const X = 0.95, W = 5; p.frame(X, 0, 0); mouth(W * 2, TOP + 0.1, 1.1); p.frame();
  for (const s of [1, -1]) {
    const f = [[TOP, 0, 0], [3.4, 0.06, 0.05], [1.9, 0.26, 0.2], [0.7, 0.62, 0.52], [-1.4, 1.35, 1.2]];
    for (let i = 0; i + 1 < f.length; i++) { const [y1, a1, b1] = f[i], [y0, a0, b0] = f[i + 1], zi = s * 4.0, q = (x: number, y: number, z: number): P3 => [x, y, z], F = [q(X + 0.16 + a0, y0, s * (W + b0)), q(X + 0.16 + a0, y0, zi), q(X + 0.16 + a1, y1, zi), q(X + 0.16 + a1, y1, s * (W + b1))]; if (s < 0) F.reverse(); D.quad(F[0], F[1], F[2], F[3], i % 2 ? DIM : WALL, S); D.quad(q(-0.4, y0, s * (W + b0)), q(X + 0.16 + a0, y0, s * (W + b0)), q(X + 0.16 + a1, y1, s * (W + b1)), q(-0.4, y1, s * (W + b1)), WALL, S, true); D.quad(q(X, y0, zi), q(X + 0.16 + a0, y0, zi), q(X + 0.16 + a1, y1, zi), q(X, y1, zi), DIM, S, true); }
    p.block([[-0.4, s * HALF], [X, s * HALF], [X, s * 4], [X + 0.6, s * 4], [X + 0.6, s * (W + 0.5)], [-0.4, s * (W + 0.5)]], -1.6, TOP);
  }
  // The band at the height of the terrace: two bars with small openings between them. The upper one is the sill of the windows.
  roll(D, [X + 0.08, TOP - 0.42, -W], [X + 0.08, TOP - 0.42, W], 0.18); D.box(X - 0.1, TOP + 0.24, 0, 0.1, 0.8, W * 2, 0x3d362f, 0, 'tb'); for (let i = 0; i < 15; i++) D.box(X, TOP + 0.24, -W + 0.35 + i * 0.665, 0.34, 0.8, 0.36, i % 2 ? WALL : LITE, R, 'tbk'); D.box(X - 0.05, TOP - 0.22, 0, 0.5, 0.14, W * 2, LITE, R); D.box(X - 0.05, TOP + 0.68, 0, 0.5, 0.12, W * 2, LITE, R); roll(D, [X + 0.1, TOP + 0.84, -W], [X + 0.1, TOP + 0.84, W], 0.17);
  p.block([[-0.4, -W], [X, -W], [X, W], [-0.4, W]], TOP - 0.3, TOP + 1);

  // The hall. Toward the drive its middle stands forward with three windows, and there is one more on either side.
  const x0 = -6, x1 = -0.12, Z = 7.6, th = 0.78, F1 = X - 0.12, fr = (m: number): Hole => ({ m, w: 1.35, sp: 1.95, sill: 1 });
  D.box((x0 + F1) / 2, TOP + 0.02, 0, F1 - x0 - 0.2, 0.05, Z * 2 - 0.2, 0xa8a094, M.TILE, 'b');
  arcade(p, F1, 0, 0, W * 2, TOP, HEAD, th, [fr(-2.95), fr(0), fr(2.95)]); for (const s of [1, -1]) { arcade(p, x1, s * 6.3, 0, 2.6, TOP, HEAD, th, [fr(0)]); D.quad([x1 - th, TOP, s * W], [F1, TOP, s * W], [F1, HEAD, s * W], [x1 - th, HEAD, s * W], WALL, S, true); p.block([[x1 - th, s * (W - 0.12)], [F1, s * (W - 0.12)], [F1, s * (W + 0.12)], [x1 - th, s * (W + 0.12)]], TOP, HEAD); roll(D, [x1 + 0.1, TOP + 0.84, s * W], [x1 + 0.1, TOP + 0.84, s * Z], 0.17); }
  arcade(p, x0, 0, Math.PI, Z * 2, TOP, HEAD, th, [-6.1, -3.05, 0, 3.05, 6.1].map((m) => ({ m, w: 1.5, sp: 2.05, sill: 0 }))); for (const s of [1, -1]) arcade(p, (x0 + x1) / 2, s * Z, -s * Math.PI / 2, x1 - x0, TOP, HEAD, th, [{ m: 0, w: 2.3, sp: 1.75, sill: 0 }]);
  D.quad([x0 + th, HEAD - 0.36, -Z + th], [F1 - th, HEAD - 0.36, -Z + th], [F1 - th, HEAD - 0.36, Z - th], [x0 + th, HEAD - 0.36, Z - th], 0x8f887d, M.CONCRETE); p.block([[x0, -Z], [x1, -Z], [x1, Z], [x0, Z]], HEAD - 0.35, HEAD + 0.36); p.block([[x1, -W], [F1, -W], [F1, W], [x1, W]], HEAD - 0.35, HEAD + 0.36);
  for (const z of [-4.2, 4.2]) { D.beam([-3, HEAD - 0.36, z], [-3, HEAD - 0.9, z], 0.04, DARK); D.ball(-3, HEAD - 1.05, z, 0.17, 0.19, 0.17, 9, 0xffe9c0, M.LAMP); }
  // Cornice, parapet, shafts at the corners.
  D.box((x0 + x1) / 2, HEAD + 0.18, 0, x1 - x0 + 0.34, 0.36, Z * 2 + 0.34, WALL, S, 'b'); D.box((x1 + F1) / 2, HEAD + 0.18, 0, F1 - x1 + 0.34, 0.36, W * 2 + 0.34, WALL, S, 'b');
  const run: [XZ, XZ][] = [[[x0, -Z], [x0, Z]], [[x0, Z], [x1, Z]], [[x1, Z], [x1, W]], [[F1, W], [F1, -W]], [[x1, -W], [x1, -Z]], [[x1, -Z], [x0, -Z]], [[x1, W], [F1, W]], [[F1, -W], [x1, -W]]];
  for (const [a, b] of run) { roll(D, [a[0], HEAD + 0.12, a[1]], [b[0], HEAD + 0.12, b[1]], 0.27); parapet(p, a, b, HEAD + 0.34, 0.86, 1.6); p.fence(a[0], a[1], b[0], b[1], HEAD + 0.1, HEAD + 1.1); }
  for (const z of [Z - 0.9, Z - 1.7]) for (const s of [1, -1]) D.box(x1 + 0.12, HEAD - 0.22, s * z, 0.4, 0.26, 0.4, DIM, R, 'tk');
  for (const s of [1, -1]) { shaft(D, F1, s * W, TOP - 0.7, HEAD + 0.95, [TOP - 0.42, TOP + 0.84, HEAD - 0.05, HEAD + 0.85]); for (const x of [x0, x1]) shaft(D, x, s * Z, TOP + 0.1, HEAD + 0.95, [TOP + 0.84, HEAD - 0.05, HEAD + 0.85]); }

  // Steps of stone under the statue, hollow like the foot of a tree, and the base of bronze with the name.
  const mx = -2.75; let y = HEAD + 0.3; D.box(mx, y + 0.35, 0, 5.0, 0.7, 9.3, WALL, S, 'b'); p.block([[mx - 2.5, -4.65], [mx + 2.5, -4.65], [mx + 2.5, 4.65], [mx - 2.5, 4.65]], y, y + 0.7); y += 0.7; for (const s of [1, -1]) { roll(D, [mx + s * 2.42, y, -4.6], [mx + s * 2.42, y, 4.6], 0.17); roll(D, [mx - 2.42, y, s * 4.56], [mx + 2.42, y, s * 4.56], 0.17); for (const e of [1, -1]) bollard(D, mx + s * 2.36, e * 4.5, y - 0.3, y + 0.82, 0.32); }
  for (const [w, d, h, c] of [[8.1, 4.2, 0.32, DIM], [7.3, 3.6, 0.32, WALL], [6.6, 3.1, 0.32, DIM], [6.15, 2.8, 0.32, WALL], [5.9, 2.6, 0.92, LITE]]) { p.box(mx, y + h / 2, 0, d, h, w, c, S, 'b'); y += h; }
  p.box(mx, y + 0.27, 0, 2.3, 0.54, 5.6, 0x7a5343, G, 'b'); p.board(2.7, 0.42, (q, w, h) => { box(q, 0, 0, w, h, '#7a5343'); write(q, 'GRANT', w / 2, h / 2, w * 0.94, h * 0.86, '#c9a47c', { font: SERIF, weight: 700 }); }, mx + 1.155, y + 0.28, 0, { px: 90 }); y += 0.54;
  p.frame(mx, y, 0, -Math.PI / 2); charger(D, 2.08, IRON); rider(D, 2.08, IRON); p.frame();

  // Stairs of stone along the wall, with a stepped cheek on the outside.
  for (const s of [1, -1]) {
    const { z0, z1, y0, x, w } = STAIR, up = (z: number) => y0 + ((TOP - y0) * (z - z0)) / (z1 - z0); p.stairs(x, y0, s * z0, x, TOP, s * z1, w, LITE, S);
    for (let i = 0; i < 5; i++) { const a = z0 - 0.3 + (i * (z1 - z0 + 0.3)) / 5, b = a + (z1 - z0 + 0.3) / 5, h = up(b) + 0.42; p.box(x + w / 2 + 0.22, (h - 1.4) / 2, s * (a + b) / 2, 0.46, h + 1.4, b - a, i % 2 ? DIM : WALL, S, 'b'); D.box(x + w / 2 + 0.22, h + 0.05, s * (a + b) / 2, 0.62, 0.13, b - a + 0.06, LITE, R); }
    bollard(D, x + w / 2 + 0.22, s * (z0 - 0.55), -0.4, up(z0) + 1.15, 0.32); p.post(x + w / 2 + 0.22, s * (z0 - 0.55), 0.32, -0.4, 1.5);
  }
  // Around it: lamps of the park at both ends, stones at the foot of the stairs, benches with the view, a board.
  for (const [x, z] of [[6.4, 6.4], [6.4, -6.4], [-8.6, 9.6], [-8.6, -9.6], [-21.5, 4.6], [-21.8, -4.4]]) globe(p, x, z);
  for (const s of [1, -1]) for (const [x, z, h, w] of [[4.3, 6.9, 0.95, 1.5], [4.9, 5.7, 0.6, 1.2]]) { const g = p.under(x, s * z); p.box(x, g + h / 2 - 0.3, s * z, 1.0, h + 0.6, w, [WALL, LITE][h > 0.8 ? 0 : 1], S, 'b'); D.box(x, g + h + 0.05, s * z, 1.14, 0.14, w + 0.14, LITE, R); }
  for (const [z, a] of [[8.4, -0.3], [2.9, 0], [-2.9, 0], [-7.4, 0.3]]) { p.frame(-13.6, TOP, z, a); for (const x of [0.13, -0.13]) D.box(x, 0.46, 0, 0.23, 0.06, 2.1, 0x9a7f5c, M.BOARDS); for (const y of [0.68, 0.86]) D.box(-0.3, y, 0, 0.05, 0.13, 2.1, 0x9a7f5c, M.BOARDS); for (const e of [-0.85, 0.85]) { D.box(-0.02, 0.21, e, 0.5, 0.44, 0.09, 0x3e4442); D.beam([-0.26, 0.42, e], [-0.33, 0.95, e], 0.06, 0x3e4442); } p.bump(-0.34, 0.26, -1.05, 1.05, 0, 0.48); p.frame(); }
  for (const [x, z, r, c] of [[-20.6, 7.2, 1.15, 0x4f7f3c], [-19.6, 9.6, 1.3, 0x5f8f42], [-20.8, -6.6, 1.15, 0x5f8f42], [-19.8, -9.2, 1.3, 0x4f7f3c], [8.2, 9.6, 1.2, 0x5f8f42], [7.0, 12.2, 1.4, 0x4f7f3c], [8.0, -9.6, 1.2, 0x4f7f3c], [6.6, -12.4, 1.35, 0x5f8f42]]) shrub(p, x, z, r, c);
  D.box(-8.3, TOP + 0.5, 1.5, 0.08, 1.0, 0.08, DARK); p.post(-8.3, 1.5, 0.1, TOP, TOP + 1.1); D.box(-8.3, TOP + 1.02, 1.5, 0.1, 0.05, 0.9, DARK); p.board(1.05, 0.6, (q, w, h) => { box(q, 0, 0, w, h, '#2f3b36'); write(q, 'ULYSSES S. GRANT', w / 2, h * 0.25, w * 0.86, h * 0.17, '#e8dfc6', { font: SERIF, weight: 700 }); ['He had been dead for six years', 'when they unveiled this in 1891.'].forEach((t, i) => write(q, t, w / 2, h * (0.55 + i * 0.21), w * 0.86, h * 0.13, '#e8dfc6', { font: SERIF, weight: 400 })); }, -8.36, TOP + 1.08, 1.5, { a: Math.PI, lean: 0.75, px: 260 });
}
