import * as THREE from 'three';
import { CARS } from '../world/palette';
import { Shape } from '../world/build/shape';
import type { Cabin } from './cabin';
import { lambert } from './materials';

/** Car bodies, for those at the curb and those in traffic. All of them sit in one texture, in three versions with less and less detail,
 *  and are looked up by vertex number, so cars of every kind go out in one draw call. +x forward, +y up, +z right. */

/** Alpha codes of the vertex colours. */
export const CODE = { PAINT: 255, HEAD: 1, TAIL: 2, LEFT: 3, RIGHT: 4, GLASS: 5, SIGN: 6 } as const;
const { PAINT, HEAD, TAIL, LEFT, RIGHT, GLASS, SIGN } = CODE;
const DARK = 0x1c2429, TRIM = 0x33373a, TYRE = 0x232325, HUB = 0xa9abad, W = 0xffffff;
/** Height of the hubs, for all bodies. */
export const HUB_Y = 0.34;

interface Spec {
  /** Upper edge of the body from tail to nose, without the cabin; the last piece carries the headlights, the first the tail lights. */
  top: [number, number][];
  /** Cabin: foot of the rear window, rear and front edge of the roof, foot of the windshield; heights of the belt line and the roof. */
  cab: [number, number, number, number]; belt: number; roof: number;
  /** How much narrower the roof is on each side, where the side windows begin, pillars between them, width of the rear one. */
  slim: number; glass: number; posts: number[]; back: number;
  axles: [number, number];
  /** Load bed of a pickup, from and to. */
  bed?: [number, number];
}
const SPECS: Spec[] = [
  { top: [[-2.375, 0.64], [-2.33, 0.98], [-1.74, 1.04], [1.0, 0.99], [2.02, 0.82], [2.3, 0.71], [2.375, 0.5]], cab: [-1.74, -0.8, 0.24, 1.0], belt: 1.0, roof: 1.44, slim: 0.26, glass: -1.74, posts: [-0.36], back: 0.3, axles: [-1.38, 1.42] }, // sedan
  { top: [[-2.325, 0.7], [-2.3, 1.08], [-2.2, 1.12], [0.92, 1.08], [1.9, 0.98], [2.25, 0.84], [2.325, 0.56]], cab: [-2.2, -1.88, 0.02, 0.92], belt: 1.09, roof: 1.69, slim: 0.23, glass: -2.2, posts: [-1.28, -0.36], back: 0.2, axles: [-1.33, 1.42] }, // SUV
  { top: [[-2.075, 0.66], [-2.05, 0.98], [-1.94, 1.03], [0.96, 0.98], [1.76, 0.83], [2.0, 0.72], [2.075, 0.5]], cab: [-1.94, -1.42, 0.16, 0.96], belt: 1.0, roof: 1.5, slim: 0.24, glass: -1.94, posts: [-0.4], back: 0.34, axles: [-1.27, 1.33] }, // hatchback
  { top: [[-2.85, 0.68], [-2.84, 1.12], [-0.72, 1.14], [1.2, 1.12], [2.42, 1.05], [2.77, 0.93], [2.85, 0.6]], cab: [-0.72, -0.58, 0.42, 1.2], belt: 1.13, roof: 1.86, slim: 0.24, glass: -0.72, posts: [0.12], back: 0.12, axles: [-1.72, 1.88], bed: [-2.74, -0.86] }, // pickup
  { top: [[-2.55, 0.7], [-2.53, 1.02], [-2.46, 1.07], [1.42, 1.0], [2.12, 0.87], [2.47, 0.74], [2.55, 0.52]], cab: [-2.46, -2.26, 0.3, 1.42], belt: 1.03, roof: 1.76, slim: 0.24, glass: -2.46, posts: [-1.16, 0.06], back: 0.14, axles: [-1.5, 1.58] }, // minivan
  { top: [[-2.95, 0.72], [-2.94, 1.14], [-2.9, 1.2], [1.76, 1.16], [2.58, 1.0], [2.88, 0.84], [2.95, 0.55]], cab: [-2.9, -2.86, 1.0, 1.76], belt: 1.17, roof: 2.5, slim: 0.12, glass: 0.7, posts: [], back: 0, axles: [-1.76, 1.92] }, // delivery van
];

/** Rear and front axle of each body, metres ahead of the middle. */
export const AXLES = SPECS.map((q) => q.axles);
/** Where people sit in each body, for render/cabin.ts. */
export const CABINS: Cabin[] = SPECS.map((q, b) => ({ x: q.cab, belt: q.belt, roof: q.roof, half: CARS[b][1] }));

type P3 = number[];
function body(b: number, near: boolean) {
  const S = new Shape(), wheel: number[] = [], hub: number[] = [], down: number[] = [], { top, cab, belt, roof, slim, glass, posts, back, axles, bed } = SPECS[b], [, hw] = CARS[b], n = top.length, x0 = top[0][0], x1 = top[n - 1][0], SILL = 0.23, R = HUB_Y, arch = R + 0.07;
  const both = (f: (s: 1 | -1, q: (a: P3, b: P3, c: P3, d: P3, h: number, m?: number) => void) => void) => { for (const s of [1, -1] as const) f(s, (a, b, c, d, h, m = 0) => (s > 0 ? S.quad(a, b, c, d, h, m) : S.quad(d, c, b, a, h, m))); };
  const line = (x: number) => { let i = 0; while (i < n - 2 && top[i + 1][0] < x) i++; const [a, b] = [top[i], top[i + 1]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1); };
  // Sides, with openings for the wheels: bulging a little up to a crease below the windows, then leaning in.
  const at = top.map((p) => p[0]), IN = 0.07, crease = near ? 0.15 : 0;
  if (near) { at.push(x0 + 0.17, x1 - 0.17); for (const a of axles) for (let k = 0; k <= 6; k++) at.push(a - Math.cos((k / 6) * Math.PI) * arch); }
  at.sort((p, q) => p - q);
  const low = (x: number) => { if (near) for (const a of axles) { const d = Math.abs(x - a); if (d < arch - 1e-4) return R + Math.sqrt(arch * arch - d * d); } return SILL; };
  for (let i = 0; i + 1 < at.length; i++) {
    const a = at[i], c = at[i + 1];
    if (c - a < 1e-3) continue;
    const la = low(a + 1e-3), lc = low(c - 1e-3), ta = line(a), tc = line(c), full = (x: number) => Math.min(1, (x - x0) / 0.17, (x1 - x) / 0.17); // rounded off toward both ends
    const z = (x: number, y: number, t: number) => hw - IN + full(x) * (IN - 0.05 * (1 - Math.min(1, Math.max(0, (y - SILL) / (t - crease - SILL))))), za = hw - IN * (1 - full(a)), zc = hw - IN * (1 - full(c));
    both((s, q) => {
      if (near) { q([a, la, s * z(a, la, ta)], [c, lc, s * z(c, lc, tc)], [c, tc - crease, s * zc], [a, ta - crease, s * za], W, PAINT); q([a, ta - crease, s * za], [c, tc - crease, s * zc], [c, tc, s * (hw - IN)], [a, ta, s * (hw - IN)], W, PAINT); } else q([a, la, s * (hw - 0.03)], [c, lc, s * (hw - 0.03)], [c, tc, s * (hw - IN)], [a, ta, s * (hw - IN)], W, PAINT);
    });
  }
  // Bonnet, boot, front and back.
  for (let i = 0; i + 1 < n; i++) { const [a, c] = [top[i], top[i + 1]]; if (a[0] >= cab[0] - 1e-3 && c[0] <= cab[3] + 1e-3) continue; if (bed && a[0] < bed[1] && c[0] > bed[0]) continue; S.quad([a[0], a[1], hw - IN], [c[0], c[1], hw - IN], [c[0], c[1], IN - hw], [a[0], a[1], IN - hw], W, PAINT); }
  const f = top[n - 1], r = top[0], e = hw - IN;
  for (const [q, s, B] of [[f, 1, 0.34], [r, -1, 0.4]] as const) { // bumpers: painted, with a dark lip below
    const x = (y: number) => q[0] - s * 0.05 * (1 - (y - SILL) / (q[1] - SILL)), g = (y0: number, y1: number, z0: number, z1: number, h: number, m: number) => (s > 0 ? S.quad([x(y0), y0, z0], [x(y0), y0, -z0], [x(y1), y1, -z1], [x(y1), y1, z1], h, m) : S.quad([x(y0), y0, -z0], [x(y0), y0, z0], [x(y1), y1, z1], [x(y1), y1, -z1], h, m));
    g(SILL, B, e, e, TRIM, 0); g(B, q[1], e, hw - IN, W, PAINT);
  }
  if (bed) { // rails, inner walls and floor
    const [p, q] = bed, y = 1.13, g = 0.7, o = hw - IN, w = hw - 0.17, B = 0x2a2c2e;
    both((s, k) => { k([x0 + 0.01, y, s * o], [cab[0], y, s * o], [cab[0], y, s * w], [x0 + 0.01, y, s * w], W, PAINT); k([q, g, s * w], [p, g, s * w], [p, y, s * w], [q, y, s * w], B); });
    S.quad([x0 + 0.01, y, w], [p, y, w], [p, y, -w], [x0 + 0.01, y, -w], W, PAINT); S.quad([q, y, w], [cab[0], y, w], [cab[0], y, -w], [q, y, -w], W, PAINT);
    S.quad([p, g, -w], [p, y, -w], [p, y, w], [p, g, w], B); S.quad([q, g, w], [q, y, w], [q, y, -w], [q, g, -w], B); S.quad([p, g, w], [q, g, w], [q, g, -w], [p, g, -w], B);
  }
  // Cabin: glass all round, a roof with a rounded edge, then the pillars over the glass.
  const [a, bb, c, d] = cab, wb = hw - IN, wr = hw - slim, t = roof, ya = line(a), yd = line(d), zed = (y: number) => wb + ((wr - wb) * (y - belt)) / (t - belt);
  S.quad([a, ya, -wb], [a, ya, wb], [bb, t, wr], [bb, t, -wr], glass > a + 0.3 ? W : DARK, glass > a + 0.3 ? PAINT : GLASS); S.quad([d, yd, wb], [d, yd, -wb], [c, t, -wr], [c, t, wr], DARK, GLASS);
  const lo = (x: number) => ya + ((yd - ya) * (x - a)) / (d - a);
  both((_s, q) => q([a, ya, _s * wb], [d, yd, _s * wb], [c, t, _s * wr], [bb, t, _s * wr], DARK, GLASS));
  const m = near ? 0.07 : 0, u = near ? t + 0.03 : t;
  S.quad([bb + m, u, wr - m], [c - m, u, wr - m], [c - m, u, m - wr], [bb + m, u, m - wr], W, PAINT);
  if (near) { S.quad([bb, t, wr], [c, t, wr], [c - m, u, wr - m], [bb + m, u, wr - m], W, PAINT); S.quad([c, t, -wr], [bb, t, -wr], [bb + m, u, m - wr], [c - m, u, m - wr], W, PAINT); S.quad([c, t, wr], [c, t, -wr], [c - m, u, m - wr], [c - m, u, wr - m], W, PAINT); S.quad([bb, t, -wr], [bb, t, wr], [bb + m, u, wr - m], [bb + m, u, m - wr], W, PAINT); }
  const strip = (p0: number, p1: number, q0: number, q1: number, y1 = t) => both((s, q) => { const O = 0.007, k = (x: number, y: number) => [x, y, s * (zed(y) + O)]; q(k(p0, lo(p0)), k(p1, lo(p1)), k(q1, y1), k(q0, y1), W, PAINT); });
  if (glass > a + 0.3) strip(a, glass, bb, glass); // no windows behind the seats
  if (near || b < 5) { strip(d - 0.08, d, c - 0.06, c); if (back) strip(a, a + back, bb, bb + back * 0.75); for (const x of posts) strip(x - 0.045, x + 0.045, x - 0.045, x + 0.045); }
  if (near) { both((s, q) => { const O = 0.008, y = t - 0.055; q([a + ((bb - a) * (y - belt)) / (t - belt), y, s * (zed(y) + O)], [d + ((c - d) * (y - belt)) / (t - belt), y, s * (zed(y) + O)], [c, t, s * (wr + O)], [bb, t, s * (wr + O)], W, PAINT); }); }
  // Lamps, grille and plate lie on the first and the last piece of the outline. u runs across the car, v up the piece.
  const face = (front: boolean) => {
    const p = front ? top[n - 1] : top[0], q = front ? top[n - 2] : top[1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = ((q[1] - p[1]) / l) * (front ? 1 : -1), ny = (Math.abs(q[0] - p[0]) / l), O = 0.012;
    return (z0: number, z1: number, v0: number, v1: number, h: number, k = 0) => {
      const w = (v: number, z: number) => [p[0] + (q[0] - p[0]) * v + nx * O, p[1] + (q[1] - p[1]) * v + ny * O, z];
      if (front) S.quad(w(v0, z1), w(v0, z0), w(v1, z0), w(v1, z1), h, k); else S.quad(w(v0, z0), w(v0, z1), w(v1, z1), w(v1, z0), h, k);
    };
  }, F = face(true), B = face(false), o = hw - IN;
  for (const s of [1, -1]) {
    const z = (p: number, q: number): [number, number] => (s > 0 ? [p, q] : [-q, -p]), y = s > 0 ? RIGHT : LEFT;
    F(...z(o - 0.42, o - 0.09), 0.36, 0.9, 0xf4f3ea, HEAD); B(...z(o - 0.34, o - 0.01), 0.42, 0.92, 0xb01c1c, TAIL);
    if (near) { F(...z(o - 0.085, o - 0.005), 0.36, 0.9, 0xd98a1e, y); B(...z(o - 0.43, o - 0.35), 0.42, 0.92, 0xc9731a, y); }
  }
  F(0.45 - o, o - 0.45, 0.2, 0.84, 0x16181a);
  if (near) {
    B(-0.17, 0.17, 0.05, 0.4, 0xe4e9ee);
    const px = d - 0.2;
    both((s, q) => {
      S.box(d - 0.18, belt + 0.07, s * (hw + 0.03), 0.12, 0.13, 0.25, W, PAINT);
      const door = (x: number, y0: number, y1: number) => { const z = s * (hw + 0.004); q([x - 0.006, y0, z], [x + 0.006, y0, z], [x + 0.006, y1, z], [x - 0.006, y1, z], TRIM); }, mid = posts.length ? posts[posts.length - 1] : glass;
      for (const x of [mid, px, ...(b === 5 ? [-0.6] : [])]) door(x, 0.3, line(x) - crease - 0.01);
      S.box(mid + 0.2, belt - 0.22, s * (hw + 0.006), 0.17, 0.028, 0.03, 0x8d9093, 0, s > 0 ? 'l' : 'r');
      q([axles[0] + arch, SILL, s * (hw - 0.045)], [axles[1] - arch, SILL, s * (hw - 0.045)], [axles[1] - arch, SILL + 0.07, s * (hw - 0.03)], [axles[0] + arch, SILL + 0.07, s * (hw - 0.03)], TRIM);
      for (const x of axles) { q([x - arch, SILL, s * (hw - 0.3)], [x + arch, SILL, s * (hw - 0.3)], [x + arch, R + arch, s * (hw - 0.3)], [x - arch, R + arch, s * (hw - 0.3)], 0x0d0e0f); for (let k = 0; k < 4; k++) { const v = (i: number, z: number) => [x - Math.cos((i / 4) * Math.PI) * arch, R + Math.sin((i / 4) * Math.PI) * arch, s * z]; q(v(k, hw - 0.3), v(k + 1, hw - 0.3), v(k + 1, hw - 0.01), v(k, hw - 0.01), 0x0d0e0f); } }
    });
  }
  // Underside, which closes the shadow, and the dark below the car on the road.
  S.quad([x0 + 0.05, SILL, -e], [x1 - 0.05, SILL, -e], [x1 - 0.05, SILL, e], [x0 + 0.05, SILL, e], 0x101112);
  const g0 = S.v;
  S.quad([x0 + 0.14, 0.025, hw - 0.1], [x1 - 0.14, 0.025, hw - 0.1], [x1 - 0.14, 0.025, 0.1 - hw], [x0 + 0.14, 0.025, 0.1 - hw], 0x15161a);
  for (let i = g0; i < S.v; i++) down.push(i);
  if (b === 0) S.box((bb + c) / 2, t + 0.1, 0, 0.2, 0.15, 0.62, 0xfff0b8, SIGN, 'b'); // roof light, on taxis only
  // Wheels. A front wheel keeps its side in `wheel`, a rear one the same plus or minus 10.
  axles.forEach((x, i) => {
    for (const s of [1, -1]) {
      const v0 = S.v, z = s * (hw - 0.05), N = near ? 12 : 6, ring = (k: number, q: number, zz: number) => { const u = (k / N) * 6.28319 + 0.26; return [x + Math.cos(u) * q, R + Math.sin(u) * q, zz]; };
      const quad = (p: P3, q: P3, w: P3, k: P3, h: number) => (s > 0 ? S.quad(p, q, w, k, h) : S.quad(k, w, q, p, h));
      for (let k = 0; k < N; k++) {
        if (near) S.quad(ring(k, R, z - s * 0.21), ring(k, R, z), ring(k + 1, R, z), ring(k + 1, R, z - s * 0.21), TYRE, 0);
        if (near) quad(ring(k, R, z), ring(k + 1, R, z), ring(k + 1, R * 0.64, z), ring(k, R * 0.64, z), TYRE);
      }
      if (near) { for (let k = 0; k < N / 2 - 1; k++) quad(ring(0, R * 0.64, z), ring(k * 2 + 1, R * 0.64, z), ring(k * 2 + 2, R * 0.64, z), ring(k * 2 + 3, R * 0.64, z), HUB); for (let k = 0; k < 5; k++) { const o = z + s * 0.006, w = (u: number, q: number) => [x + Math.cos(u) * q, R + Math.sin(u) * q, o], u = (k / 5) * 6.28319; quad(w(u, 0.075), w(u - 0.3, 0.185), w(u + 0.3, 0.185), w(u, 0.075), 0x3a3d40); } } else for (let k = 0; k < 2; k++) quad(ring(k * 3, R, z + s * 0.06), ring(k * 3 + 1, R, z + s * 0.06), ring(k * 3 + 2, R, z + s * 0.06), ring(k * 3 + 3, R, z + s * 0.06), TYRE);
      for (let v = v0; v < S.v; v++) { wheel[v] = i ? z - s * 0.1 : z - s * 0.1 + s * 10; hub[v] = x; }
    }
  });
  const q = S.done();
  for (const i of down) { q.nrm[i * 4] = 0; q.nrm[i * 4 + 1] = -127; q.nrm[i * 4 + 2] = 0; }
  return { ...q, wheel, hub };
}

/** Hardly more than two boxes, for cars that are a few pixels high. */
function dot(b: number) {
  const S = new Shape(), { top, cab: [a, bb, c, d], roof: t, slim, glass } = SPECS[b], [, hw] = CARS[b], n = top.length, L = [top[1], [a, SPECS[b].belt], [d, SPECS[b].belt], top[n - 2]], o = hw - 0.05, r = hw - slim, low = 0.3;
  for (const s of [1, -1]) {
    const q = (p: P3[], h: number, m = 0) => { if (s < 0) p.reverse(); S.quad(p[0], p[1], p[2], p[3], h, m); };
    for (let i = 0; i < 3; i++) q([[L[i][0], low, s * o], [L[i + 1][0], low, s * o], [L[i + 1][0], L[i + 1][1], s * o], [L[i][0], L[i][1], s * o]], W, PAINT);
    q([[a, L[1][1], s * o], [d, L[2][1], s * o], [c, t, s * r], [bb, t, s * r]], glass > a + 0.3 ? W : DARK, glass > a + 0.3 ? PAINT : GLASS);
    q([[L[0][0] + 0.5, 0.03, s * (o - 0.03)], [L[3][0] - 0.5, 0.03, s * (o - 0.03)], [L[3][0] - 0.5, low, s * (o - 0.03)], [L[0][0] + 0.5, low, s * (o - 0.03)]], TYRE);
  }
  for (const [i, k] of [[0, 1], [2, 3]]) S.quad([L[i][0], L[i][1], o], [L[k][0], L[k][1], o], [L[k][0], L[k][1], -o], [L[i][0], L[i][1], -o], W, PAINT);
  S.quad([bb, t, r], [c, t, r], [c, t, -r], [bb, t, -r], W, PAINT);
  S.quad([a, L[1][1], -o], [a, L[1][1], o], [bb, t, r], [bb, t, -r], DARK, GLASS); S.quad([d, L[2][1], o], [d, L[2][1], -o], [c, t, -r], [c, t, r], DARK, GLASS);
  S.quad([L[0][0], low, -o], [L[0][0], low, o], [L[0][0], L[0][1], o], [L[0][0], L[0][1], -o], 0x8a3a35, PAINT); S.quad([L[3][0], low, o], [L[3][0], low, -o], [L[3][0], L[3][1], -o], [L[3][0], L[3][1], o], W, PAINT);
  return { ...S.done(), wheel: [] as number[], hub: [] as number[] };
}

const parts = [SPECS.map((_, b) => body(b, true)), SPECS.map((_, b) => body(b, false)), SPECS.map((_, b) => dot(b))], most = parts.map((l) => Math.max(...l.map((q) => q.idx.length)));
let map: THREE.DataTexture | null = null;
/** Three rows per body: place and wheel, normal and hub, colour. First the near versions, then the others. */
function texture() {
  if (map) return map;
  const wide = most[0], rows = SPECS.length * 9, a = new Float32Array(wide * rows * 4);
  parts.forEach((l, k) => l.forEach((g, b) => {
    const r = (k * SPECS.length + b) * 3 * wide * 4;
    for (let i = 0; i < g.idx.length; i++) {
      const v = g.idx[i], o = r + i * 4, p = o + wide * 4, q = p + wide * 4;
      for (let c = 0; c < 3; c++) { a[o + c] = g.pos[v * 3 + c]; a[p + c] = g.nrm[v * 4 + c] / 127; a[q + c] = g.col[v * 4 + c] / 255; }
      a[o + 3] = g.wheel[v] ?? 0; a[p + 3] = g.hub[v] ?? 0; a[q + 3] = g.col[v * 4 + 3];
    }
  }));
  map = new THREE.DataTexture(a, wide, rows, THREE.RGBAFormat, THREE.FloatType);
  map.needsUpdate = true;
  return map;
}
/** The number of each vertex, and that of the version. Bodies with fewer triangles than others end in empty ones. */
function numbers(lod: number) {
  const n = most[lod], p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { p[i * 3] = i; p[i * 3 + 1] = lod; }
  return new THREE.BufferAttribute(p, 3);
}
/** The same bodies as plain geometry, for tools that draw without shaders. */
function plain(lod: number) {
  const got: THREE.BufferGeometry[] = [];
  return (b: number) => (got[b] ??= (() => { const q = parts[lod][b], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(q.pos, 3)); g.setAttribute('pcol', new THREE.BufferAttribute(q.col, 4, true)); g.setIndex(new THREE.BufferAttribute(q.idx, 1)); return g; })());
}
/** The mesh of one body for whoever draws a car into a shape of their own: `col` holds colour and code, 255 for paint. */
export const bodyMesh = (b: number) => parts[0][b];
export function bodies<T extends THREE.BufferGeometry>(g: T, lod: 0 | 1 | 2) { g.setAttribute('position', numbers(lod)); g.userData.body = plain(lod); return g; }

/** `part(b)` fetches a vertex of body b: place `cp`, normal `cn`, colour and code `pcol`, wheel `wh` and its hub. */
export const BODY = /* glsl */ `
uniform highp sampler2D uBody;
vec3 cp, cn; vec4 pcol; float wh, hub;
void part(int b) {
  int v = int(position.x + 0.5), r = (b + int(position.y + 0.5) * ${SPECS.length}) * 3;
  vec4 a = texelFetch(uBody, ivec2(v, r), 0), n = texelFetch(uBody, ivec2(v, r + 1), 0);
  pcol = texelFetch(uBody, ivec2(v, r + 2), 0); cp = a.xyz; wh = a.w; cn = n.xyz; hub = n.w;
}
`;
export const bodyUniform = { get value() { return texture(); } };

/** Cars at the curb. The first number of the instance colour is the red of the paint plus twice the body. */
const PARKED = 'float bd = floor(instanceColor.r * 0.5); part(int(bd + 0.5)); if (abs(pcol.a - 6.0) < 0.5) cp = vec3(0.0, 1.0, 0.0);';
export function parkedMaterial() {
  return lambert({
    name: 'car',
    uniforms: { uBody: bodyUniform },
    vHead: `${BODY}varying vec4 vCol;\nvarying vec3 vTint;`,
    vNormal: `${PARKED}\nvec3 objectNormal = cn;`,
    vBegin: 'transformed = cp; vCol = pcol; vTint = vec3(instanceColor.r - 2.0 * bd, instanceColor.gb);',
    fHead: 'varying vec4 vCol;\nvarying vec3 vTint;',
    color: `vec3 c = pow(vCol.rgb, vec3(2.2));
      if (vCol.a > 200.0) c = vTint;
      float fr = 0.05 + 0.7 * pow(1.0 - max(dot(n, V), 0.0), 4.0);
      if (vCol.a > 4.5) glow = skyAt(reflect(-V, n)) * fr * 0.55;
      diffuseColor.rgb = weathered(c, n, w, 0.95);`,
  });
}
export function parkedDepth() {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.customProgramCacheKey = () => 'car-depth';
  m.onBeforeCompile = (s) => { s.uniforms.uBody = bodyUniform; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${BODY}`).replace('#include <begin_vertex>', `${PARKED}\nvec3 transformed = cp;`); };
  return m;
}
