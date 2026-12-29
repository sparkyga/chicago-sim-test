import * as THREE from 'three';
import { CARS } from '../world/palette';
import { Shape } from '../world/build/shape';
import type { Cabin } from './cabin';
import { lambert } from './materials';

/** Car bodies, for those at the curb and those in traffic. All of them sit in one texture, in three versions with less and less detail,
 *  and are looked up by vertex number, so cars of every kind go out in one draw call. +x forward, +y up, +z right. */

/** Alpha codes of the vertex colours. CAP and SLAB are the paint and the glass of a roof, where the snow stays longest. */
export const CODE = { PAINT: 255, CAP: 254, HEAD: 1, TAIL: 2, LEFT: 3, RIGHT: 4, GLASS: 5, SIGN: 6, SLAB: 7 } as const;
const { PAINT, CAP, HEAD, TAIL, LEFT, RIGHT, GLASS, SIGN, SLAB } = CODE;
const DARK = 0x1c2429, TRIM = 0x33373a, TYRE = 0x232325, HUB = 0xa9abad, W = 0xffffff;
interface Spec {
  /** Upper edge of the body from tail to nose, without the cabin; the last piece carries the headlights, the first the tail lights. */
  top: [number, number][];
  /** Cabin: foot of the rear window, rear and front edge of the roof, foot of the windshield; heights of the belt line and the roof. */
  cab: [number, number, number, number]; belt: number; roof: number;
  /** How much narrower the roof is on each side, where the side windows begin, pillars between them, width of the rear one. */
  slim: number; glass: number; posts: number[]; back: number;
  axles: [number, number]; /** Radius of the wheels, 0.34 if nothing is said. */ r?: number;
  /** Load bed of a pickup, from and to. */
  bed?: [number, number];
  /** Of today: lamps that are slits, black pillars, dark wheels with light spokes. `bar` is a red band from lamp to lamp behind, `brow` the upper end of the glass below a high roof. `nose` is what lies between the headlights: a slit with an opening low down, a small grille, two slots, or a smooth face without any. */
  now?: { nose: 'slit' | 'grille' | 'slots' | 'smooth'; bar?: true; brow?: number };
  /** The roof comes down by so much toward the rear, from this place on. */
  fall?: [number, number];
  /** Black plastic around the wheels and along the sill, up to this height. */
  clad?: number;
  rails?: true; /** A roof of dark glass. */ lid?: true; /** A spare wheel on the back door. */ spare?: true;
}
/** The first six are as long and wide as the places that the map keeps for cars (pipeline/build_curbs.py). Each of the others fits into one of these: see carOf in world/palette.ts. */
const SPECS: Spec[] = [
  { top: [[-2.375, 0.62], [-2.34, 1.05], [-1.86, 1.11], [1.14, 0.98], [1.96, 0.9], [2.31, 0.8], [2.375, 0.48]], cab: [-1.84, -0.86, 0.22, 1.14], belt: 1.04, roof: 1.45, slim: 0.25, glass: -1.84, posts: [-0.34], back: 0.34, axles: [-1.36, 1.46], r: 0.345, fall: [0.05, -0.2], now: { nose: 'slit', bar: true } }, // sedan
  { top: [[-2.325, 0.74], [-2.3, 1.06], [-2.22, 1.17], [1.06, 1.07], [1.98, 1.03], [2.27, 0.95], [2.325, 0.58]], cab: [-2.2, -1.74, 0.14, 1.06], belt: 1.1, roof: 1.68, slim: 0.2, glass: -2.2, posts: [-1.24, -0.32], back: 0.26, axles: [-1.33, 1.38], r: 0.365, fall: [0.06, -0.3], clad: 0.42, rails: true, now: { nose: 'grille' } }, // crossover
  { top: [[-2.075, 0.7], [-2.05, 0.99], [-1.98, 1.1], [1.0, 1.01], [1.74, 0.97], [2.02, 0.88], [2.075, 0.54]], cab: [-1.96, -1.5, 0.12, 1.0], belt: 1.05, roof: 1.57, slim: 0.2, glass: -1.96, posts: [-0.36], back: 0.42, axles: [-1.24, 1.32], r: 0.35, fall: [0.06, -0.2], clad: 0.4, now: { nose: 'slit' } }, // small crossover
  { top: [[-2.85, 0.74], [-2.84, 1.27], [-1.16, 1.27], [1.24, 1.25], [2.6, 1.21], [2.81, 1.12], [2.85, 0.66]], cab: [-1.16, -1.02, 0.46, 1.24], belt: 1.27, roof: 1.91, slim: 0.21, glass: -1.16, posts: [-0.06], back: 0.14, axles: [-1.72, 1.86], r: 0.4, clad: 0.46, now: { nose: 'slots' }, bed: [-2.74, -1.3] }, // pickup with four doors
  { top: [[-2.55, 0.74], [-2.53, 1.0], [-2.44, 1.13], [1.64, 1.0], [2.16, 0.93], [2.49, 0.83], [2.55, 0.5]], cab: [-2.42, -2.06, 0.5, 1.64], belt: 1.06, roof: 1.74, slim: 0.2, glass: -2.42, posts: [-1.2, 0.12], back: 0.2, axles: [-1.48, 1.58], r: 0.35, fall: [0.05, -0.6], now: { nose: 'slit', bar: true } }, // minivan
  { top: [[-2.95, 0.66], [-2.94, 1.2], [-2.92, 1.28], [2.04, 1.26], [2.66, 1.12], [2.91, 0.98], [2.95, 0.54]], cab: [-2.92, -2.88, 1.2, 2.04], belt: 1.27, roof: 2.52, slim: 0.13, glass: 0.86, posts: [], back: 0, axles: [-1.78, 2.06], r: 0.35, now: { nose: 'slots', brow: 2.06 } }, // delivery van
  { top: [[-2.34, 0.64], [-2.3, 0.98], [-1.72, 1.04], [1.0, 0.99], [1.99, 0.82], [2.27, 0.71], [2.34, 0.5]], cab: [-1.72, -0.8, 0.24, 1.0], belt: 1.0, roof: 1.44, slim: 0.26, glass: -1.72, posts: [-0.36], back: 0.3, axles: [-1.36, 1.4] }, // sedan of the nineties
  { top: [[-2.28, 0.7], [-2.26, 1.08], [-2.16, 1.12], [0.9, 1.08], [1.86, 0.98], [2.21, 0.84], [2.28, 0.56]], cab: [-2.16, -1.84, 0.02, 0.9], belt: 1.09, roof: 1.69, slim: 0.23, glass: -2.16, posts: [-1.25, -0.36], back: 0.2, axles: [-1.31, 1.39] }, // sport utility of the same time
  { top: [[-2.325, 0.72], [-2.29, 1.08], [-2.16, 1.14], [1.26, 0.98], [1.98, 0.88], [2.26, 0.79], [2.325, 0.46]], cab: [-2.14, -1.36, 0.2, 1.26], belt: 1.05, roof: 1.61, slim: 0.25, glass: -2.14, posts: [-0.42], back: 0.42, axles: [-1.38, 1.46], r: 0.37, fall: [0.06, -0.3], lid: true, now: { nose: 'smooth', bar: true } }, // electric crossover with the back of a coupe
  { top: [[-2.5, 0.76], [-2.48, 1.1], [-2.4, 1.22], [1.02, 1.15], [2.12, 1.11], [2.45, 1.02], [2.5, 0.62]], cab: [-2.38, -2.08, 0.1, 1.02], belt: 1.17, roof: 1.8, slim: 0.2, glass: -2.38, posts: [-1.42, -0.42], back: 0.22, axles: [-1.45, 1.5], r: 0.39, clad: 0.42, rails: true, now: { nose: 'grille', bar: true } }, // sport utility with three rows
  { top: [[-2.04, 0.7], [-2.02, 1.0], [-1.92, 1.09], [1.24, 0.99], [1.74, 0.91], [1.98, 0.81], [2.04, 0.48]], cab: [-1.9, -1.5, 0.28, 1.24], belt: 1.03, roof: 1.6, slim: 0.21, glass: -1.9, posts: [-0.3], back: 0.3, axles: [-1.3, 1.36], r: 0.34, fall: [0.07, -0.1], lid: true, now: { nose: 'smooth' } }, // small electric car
  { top: [[-2.12, 0.72], [-2.11, 1.08], [-2.08, 1.17], [0.8, 1.15], [2.08, 1.11], [2.29, 1.02], [2.325, 0.6]], cab: [-2.08, -2.0, 0.42, 0.8], belt: 1.16, roof: 1.84, slim: 0.14, glass: -2.08, posts: [-1.12, -0.24], back: 0.16, axles: [-1.24, 1.5], r: 0.4, clad: 0.46, spare: true, now: { nose: 'slots' } }, // square one for bad roads
];

/** Rear and front axle of each body, metres ahead of the middle. */
export const AXLES = SPECS.map((q) => q.axles);
/** Where people sit in each body, for render/cabin.ts. */
export const CABINS: Cabin[] = SPECS.map((q, b) => ({ x: q.cab, belt: q.belt, roof: q.roof, half: CARS[b][1] }));
/** Height of the headlights and of the tail lights. */
export const LAMPS = SPECS.map(({ top, now }): [number, number] => { const m = (p: [number, number], q: [number, number], v: number) => p[1] + (q[1] - p[1]) * v, n = top.length; return [m(top[n - 1], top[n - 2], now ? 0.82 : 0.63), m(top[0], top[1], now ? 0.8 : 0.67)]; });

type P3 = number[];
type Quad = (a: P3, b: P3, c: P3, d: P3, h: number, m?: number) => void;
function body(b: number, near: boolean) {
  const S = new Shape(), wheel: number[] = [], hub: number[] = [], down: number[] = [], { top, cab, belt, roof, slim, glass, posts, back, axles, bed, now, fall, clad = 0, rails, lid, spare, r: R = 0.34 } = SPECS[b], [, hw] = CARS[b], n = top.length, x0 = top[0][0], x1 = top[n - 1][0], SILL = clad ? 0.27 : 0.23, arch = R + (now ? 0.055 : 0.07), ARC = now ? 5 : 6;
  const both = (f: (s: 1 | -1, q: Quad) => void) => { for (const s of [1, -1] as const) f(s, (a, b, c, d, h, m = 0) => (s > 0 ? S.quad(a, b, c, d, h, m) : S.quad(d, c, b, a, h, m))); };
  const line = (x: number) => { let i = 0; while (i < n - 2 && top[i + 1][0] < x) i++; const [a, b] = [top[i], top[i + 1]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1); };
  // Sides, with openings for the wheels: bulging a little up to a crease below the windows, then leaning in.
  const at = top.map((p) => p[0]), IN = 0.07, crease = near ? 0.15 : 0, arcs = (x: number, k: number, r: number): [number, number] => [x - Math.cos((k / ARC) * Math.PI) * r, R + Math.sin((k / ARC) * Math.PI) * r];
  if (near) { at.push(x0 + 0.17, x1 - 0.17); for (const a of axles) for (let k = 0; k <= ARC; k++) at.push(arcs(a, k, arch)[0]); }
  at.sort((p, q) => p - q);
  const low = (x: number) => { if (near) for (const a of axles) { const d = Math.abs(x - a); if (d < arch - 1e-4) return R + Math.sqrt(arch * arch - d * d); } return SILL; };
  const full = (x: number) => Math.min(1, (x - x0) / 0.17, (x1 - x) / 0.17); // rounded off toward both ends
  const side = (x: number, y: number, t = line(x)) => hw - IN + full(x) * (IN - 0.05 * (1 - Math.min(1, Math.max(0, (y - SILL) / (t - crease - SILL)))));
  for (let i = 0; i + 1 < at.length; i++) {
    const a = at[i], c = at[i + 1];
    if (c - a < 1e-3) continue;
    const la = low(a + 1e-3), lc = low(c - 1e-3), ta = line(a), tc = line(c), za = hw - IN * (1 - full(a)), zc = hw - IN * (1 - full(c));
    both((s, q) => {
      if (near) { q([a, la, s * side(a, la, ta)], [c, lc, s * side(c, lc, tc)], [c, tc - crease, s * zc], [a, ta - crease, s * za], W, PAINT); q([a, ta - crease, s * za], [c, tc - crease, s * zc], [c, tc, s * (hw - IN)], [a, ta, s * (hw - IN)], W, PAINT); } else q([a, la, s * (hw - 0.03)], [c, lc, s * (hw - 0.03)], [c, tc, s * (hw - IN)], [a, ta, s * (hw - IN)], W, PAINT);
    });
  }
  // Bonnet, boot, front and back.
  for (let i = 0; i + 1 < n; i++) { const [a, c] = [top[i], top[i + 1]]; if (a[0] >= cab[0] - 1e-3 && c[0] <= cab[3] + 1e-3) continue; if (bed && a[0] < bed[1] && c[0] > bed[0]) continue; S.quad([a[0], a[1], hw - IN], [c[0], c[1], hw - IN], [c[0], c[1], IN - hw], [a[0], a[1], IN - hw], W, PAINT); }
  const f = top[n - 1], r = top[0], e = hw - IN;
  for (const [q, s, B] of [[f, 1, now ? SILL + 0.07 : 0.34], [r, -1, clad ? 0.48 : 0.4]] as const) { // bumpers: painted, with a dark lip below
    const x = (y: number) => q[0] - s * 0.05 * (1 - (y - SILL) / (q[1] - SILL)), g = (y0: number, y1: number, z0: number, z1: number, h: number, m: number) => (s > 0 ? S.quad([x(y0), y0, z0], [x(y0), y0, -z0], [x(y1), y1, -z1], [x(y1), y1, z1], h, m) : S.quad([x(y0), y0, -z0], [x(y0), y0, z0], [x(y1), y1, z1], [x(y1), y1, -z1], h, m));
    g(SILL, B, e, e, TRIM, 0); g(B, q[1], e, hw - IN, W, PAINT);
  }
  if (bed) { // rails, inner walls and floor
    const [p, q] = bed, y = belt, g = belt - 0.5, o = hw - IN, w = hw - 0.17, B = 0x2a2c2e;
    both((s, k) => { k([x0 + 0.01, y, s * o], [cab[0], y, s * o], [cab[0], y, s * w], [x0 + 0.01, y, s * w], W, PAINT); k([q, g, s * w], [p, g, s * w], [p, y, s * w], [q, y, s * w], B); });
    S.quad([x0 + 0.01, y, w], [p, y, w], [p, y, -w], [x0 + 0.01, y, -w], W, PAINT); S.quad([q, y, w], [cab[0], y, w], [cab[0], y, -w], [q, y, -w], W, PAINT);
    S.quad([p, g, -w], [p, y, -w], [p, y, w], [p, g, w], B); S.quad([q, g, w], [q, y, w], [q, y, -w], [q, g, -w], B); S.quad([p, g, w], [q, g, w], [q, g, -w], [p, g, -w], B);
  }
  // Cabin: glass all round, a roof with a rounded edge, then the pillars over the glass.
  const [a, bb, c, d] = cab, wb = hw - IN, wr = hw - slim, t = roof, tr = t - (fall?.[0] ?? 0), pk = fall?.[1] ?? c, ya = line(a), yd = line(d), /** How far out the side windows lie: one plane through their foot and the front of the roof, or the pillars would dip into the glass. */
    lean = (wr - wb) / (t - ya - ((yd - ya) * (c - a)) / (d - a)), zed = (x: number, y: number) => wb + lean * (y - ya - ((yd - ya) * (x - a)) / (d - a)), wq = zed(bb, tr), wp = zed(pk, t), blind = glass > a + 0.3, brow = now?.brow;
  S.quad([a, ya, -wb], [a, ya, wb], [bb, tr, wq], [bb, tr, -wq], blind ? W : DARK, blind ? PAINT : GLASS); S.quad([d, yd, wb], [d, yd, -wb], [c, t, -wr], [c, t, wr], DARK, GLASS);
  const lo = (x: number) => ya + ((yd - ya) * (x - a)) / (d - a), over = (x: number) => (x < pk ? tr + ((t - tr) * (x - bb)) / (pk - bb) : t);
  both((s, q) => { q([a, ya, s * wb], [d, yd, s * wb], [c, t, s * wr], [bb, tr, s * wq], DARK, GLASS); if (fall) q([bb, tr, s * wq], [c, t, s * wr], [pk, t, s * wp], [bb, tr, s * wq], DARK, GLASS); });
  const m = near ? 0.07 : 0, u = near ? 0.03 : 0, H = lid ? 0x14181b : W, K = lid ? SLAB : CAP, rims = fall ? [[bb, tr, wq], [pk, t, wp], [c, t, wr]] : [[bb, t, wq], [c, t, wr]], rows = rims.map(([x, y, z], i) => [x + (i ? (i === rims.length - 1 ? -m : 0) : m), y + u, z - m]);
  const r0 = S.v;
  for (let i = 0; i + 1 < rows.length; i++) {
    const [p, q, g, h] = [rows[i], rows[i + 1], rims[i], rims[i + 1]];
    S.quad([p[0], p[1], p[2]], [q[0], q[1], q[2]], [q[0], q[1], -q[2]], [p[0], p[1], -p[2]], H, K);
    if (near) both((s, k) => k([g[0], g[1], s * g[2]], [h[0], h[1], s * h[2]], [q[0], q[1], s * q[2]], [p[0], p[1], s * p[2]], W, CAP));
  }
  if (near) { S.quad([c, t, wr], [c, t, -wr], [c - m, t + u, m - wr], [c - m, t + u, wr - m], W, CAP); S.quad([bb, tr, -wq], [bb, tr, wq], [bb + m, tr + u, wq - m], [bb + m, tr + u, m - wq], W, CAP); }
  const r1 = S.v;
  const strip = (p0: number, p1: number, q0: number, q1: number, h = W, k: number = PAINT) => both((s, q) => { const w = (x: number, y: number) => [x, y, s * (zed(x, y) + 0.007)]; q(w(p0, lo(p0)), w(p1, lo(p1)), w(q1, over(q1)), w(q0, over(q0)), h, k); });
  if (blind) strip(a, glass, bb, glass); // no windows behind the seats
  if (near || b !== 5) { strip(d - 0.08, d, c - 0.06, c); if (back && (near || !bed)) strip(a, a + back, bb, bb + back * (now ? 0.6 : 0.75)); for (const x of posts) if (near || !now) strip(x - 0.045, x + 0.045, x - 0.045, x + 0.045, now ? 0x0c0e10 : W, now ? 0 : PAINT); }
  if (brow) { // a high roof: painted above the windshield and the doors
    if (near) S.quad([a - 0.06, 0.62, -0.008], [a - 0.06, 0.62, 0.008], [bb - 0.012, t - 0.06, 0.008], [bb - 0.012, t - 0.06, -0.008], TRIM); // two doors behind
    const k = (brow - yd) / (t - yd), x = d + (c - d) * k + 0.008, z = wb + (wr - wb) * k; S.quad([x, brow, z], [x, brow, -z], [c + 0.008, t, -wr], [c + 0.008, t, wr], W, PAINT);
    both((s, q) => q([glass, brow, s * (zed(glass, brow) + 0.009)], [x, brow, s * (zed(x, brow) + 0.009)], [c, t, s * (wr + 0.009)], [glass, t, s * (zed(glass, t) + 0.009)], W, PAINT));
  } else if (near && !now) both((s, q) => { const O = 0.008, y = t - 0.055; const e = a + ((bb - a) * (y - belt)) / (t - belt), g = d + ((c - d) * (y - belt)) / (t - belt); q([e, y, s * (zed(e, y) + O)], [g, y, s * (zed(g, y) + O)], [c, t, s * (wr + O)], [bb, t, s * (wq + O)], W, PAINT); });
  if (near && rails) both((s, q) => { const y = 0.075, z = wr - 0.045, p = bb + 0.2, g = c - 0.12; for (const [i, h, w] of [[p, g, 0.012], [g, p, -0.025]]) q([i, over(i) + 0.01, s * (z + w)], [h, over(h) + 0.01, s * (z + w)], [h, over(h) + y, s * z], [i, over(i) + y, s * z], 0x24282b); });
  if (near && now && !bed && !blind && bb - a < 0.8) { const x = bb - 0.13, w = wr - 0.05, y = tr + 0.005; S.quad([x, y, w], [bb + 0.02, y + 0.02, w], [bb + 0.02, y + 0.02, -w], [x, y, -w], W, PAINT); S.quad([x, y, -w], [bb, y - 0.05, -w], [bb, y - 0.05, w], [x, y, w], TRIM); } // a lip over the rear window
  // Lamps, grille and plate lie on the first and the last piece of the outline. u runs across the car, v up the piece.
  const face = (front: boolean) => {
    const p = front ? top[n - 1] : top[0], q = front ? top[n - 2] : top[1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = ((q[1] - p[1]) / l) * (front ? 1 : -1), ny = (Math.abs(q[0] - p[0]) / l);
    return (z0: number, z1: number, v0: number, v1: number, h: number, k = 0, O = 0.012, cut = 0) => {
      const w = (v: number, z: number) => [p[0] + (q[0] - p[0]) * v + nx * O, p[1] + (q[1] - p[1]) * v + ny * O, z];
      if (front) S.quad(w(v0, z1 - cut), w(v0, z0 + cut), w(v1, z0), w(v1, z1), h, k); else S.quad(w(v0, z0), w(v0, z1), w(v1, z1), w(v1, z0), h, k);
    };
  }, F = face(true), B = face(false), o = hw - IN, DIM = 0x24282b, nose = now?.nose, bar = now?.bar, tall = !bar && nose !== 'smooth'; // lamps behind: high ones at the corners, or low ones with a band between them
  if (now) {
    const low = (w: number, cut: number, y0: number, y1: number) => { const x = (y: number) => f[0] - 0.05 * (1 - (y - SILL) / (f[1] - SILL)) + 0.012; S.quad([x(y0), y0, w - cut], [x(y0), y0, cut - w], [x(y1), y1, -w], [x(y1), y1, w], DIM); }; // an opening in the bumper
    if (nose === 'slit') { F(0.01 - o, o - 0.01, 0.7, 0.94, DIM); low(0.5, 0.07, SILL + 0.1, f[1] - 0.03); }
    if (nose === 'grille') { F(0.53 - o, o - 0.53, 0.44, 0.94, DIM, 0, 0.012, 0.08); low(0.44, 0.05, SILL + 0.11, SILL + 0.19); }
    if (nose === 'slots') for (const v of [0.42, 0.72]) F(0.5 - o, o - 0.5, v, v + 0.2, DIM);
    if (nose === 'smooth') { F(0.01 - o, o - 0.01, 0.79, 0.85, DIM); low(0.4, -0.06, SILL + 0.09, SILL + 0.15); }
    if (bar) B(0.01 - o, o - 0.01, 0.7, 0.94, 0x4c1013);
  } else F(0.45 - o, o - 0.45, 0.2, 0.84, 0x16181a);
  for (const s of [1, -1]) {
    const z = (p: number, q: number): [number, number] => (s > 0 ? [o - p, o - q] : [q - o, p - o]), y = s > 0 ? RIGHT : LEFT;
    if (now) {
      F(...z(b === 5 ? 0.3 : 0.46, 0.02), 0.72, 0.92, 0x8a97a1, HEAD, 0.02); if (tall) B(...z(0.2, 0.005), 0.3, 0.98, 0xa81a1a, TAIL, 0.02); else B(...z(0.46, 0.005), 0.68, 0.97, 0xa81a1a, TAIL, 0.02);
      if (near) { F(...z(0.3, 0.03), 0.5, 0.6, 0xd98a1e, y, 0.02); if (tall) B(...z(0.2, 0.005), 0.14, 0.28, 0xc9731a, y, 0.02); else B(...z(0.32, 0.005), 0.54, 0.65, 0xc9731a, y, 0.02); }
    } else {
      F(...z(0.42, 0.09), 0.36, 0.9, 0xf4f3ea, HEAD); B(...z(0.34, 0.01), 0.42, 0.92, 0xb01c1c, TAIL);
      if (near) { F(...z(0.085, 0.005), 0.36, 0.9, 0xd98a1e, y); B(...z(0.43, 0.35), 0.42, 0.92, 0xc9731a, y); }
    }
  }
  if (near) {
    if (!spare) B(-0.17, 0.17, now ? 0.1 : 0.05, now ? 0.44 : 0.4, 0xe4e9ee, 0, 0.02);
    const px = d - (now ? 0.3 : 0.2), mid = posts.length ? posts[posts.length - 1] : glass;
    both((s, q) => {
      S.box(d - 0.18, belt + 0.07, s * (hw + 0.03), 0.12, 0.13, 0.25, now ? 0x1b1e20 : W, now ? 0 : PAINT, now ? 'b' : '');
      const door = (x: number) => { const z = s * (hw + 0.004), y0 = Math.max(0.3, clad, low(x)), y1 = line(x) - crease - 0.01; q([x - 0.006, y0, z], [x + 0.006, y0, z], [x + 0.006, y1, z], [x - 0.006, y1, z], TRIM); };
      for (const x of [mid, px, ...(b === 5 ? [-0.6] : now ? [Math.max(a + 0.12, axles[0] + arch * 0.72)] : [])]) door(x);
      if (now) for (const x of b === 5 ? [mid + 0.2] : [mid + 0.2, mid - 0.72]) { const z = s * (hw + 0.012), y = Math.min(belt - 0.2, line(x) - crease - 0.05); q([x - 0.09, y, z], [x + 0.09, y, z], [x + 0.09, y + 0.03, z], [x - 0.09, y + 0.03, z], 0x3b3f42); }
      else S.box(mid + 0.2, belt - 0.22, s * (hw + 0.006), 0.17, 0.028, 0.03, 0x8d9093, 0, s > 0 ? 'l' : 'r');
      const p = axles[0] + arch, g = axles[1] - arch, h = clad || SILL + 0.07; q([p, SILL, s * (hw - 0.04)], [g, SILL, s * (hw - 0.04)], [g, h, s * (side(0, h, belt) + 0.012)], [p, h, s * (side(0, h, belt) + 0.012)], TRIM);
      for (const x of axles) {
        q([x - arch, SILL, s * (hw - 0.3)], [x + arch, SILL, s * (hw - 0.3)], [x + arch, R + arch, s * (hw - 0.3)], [x - arch, R + arch, s * (hw - 0.3)], 0x0d0e0f); const A = now ? ARC : 4; for (let k = 0; k < A; k++) { const v = (i: number, z: number) => [x - Math.cos((i / A) * Math.PI) * arch, R + Math.sin((i / A) * Math.PI) * arch, s * z]; q(v(k, hw - 0.3), v(k + 1, hw - 0.3), v(k + 1, hw - 0.01), v(k, hw - 0.01), 0x0d0e0f); }
        if (clad) for (let k = 0; k < ARC; k++) { const v = (i: number, w: number) => { const [X, Y] = arcs(x, i, w); return [X, Y, s * (side(X, Y) + 0.014)]; }; q(v(k, arch), v(k + 1, arch), v(k + 1, arch + 0.065), v(k, arch + 0.065), TRIM); }
      }
    });
  } else if (clad) both((s, q) => q([x0 + 0.1, SILL, s * (hw - 0.015)], [x1 - 0.1, SILL, s * (hw - 0.015)], [x1 - 0.1, clad, s * (hw - 0.015)], [x0 + 0.1, clad, s * (hw - 0.015)], TRIM));
  if (spare) { const N = near ? 8 : 4, x = x0 - 0.19, ring = (k: number, X: number) => { const u = ((k + 0.5) / N) * 6.28319; return [X, 1.02 + Math.sin(u) * 0.35, Math.cos(u) * 0.35]; }; for (let k = 0; k < N; k++) S.quad(ring(k + 1, x), ring(k, x), ring(k, x0), ring(k + 1, x0), TYRE); for (let k = 0; k < N / 2 - 1; k++) S.quad(ring(0, x), ring(k * 2 + 1, x), ring(k * 2 + 2, x), ring(k * 2 + 3, x), 0x17191b); }
  // Underside, which closes the shadow, and the dark below the car on the road.
  S.quad([x0 + 0.05, SILL, -e], [x1 - 0.05, SILL, -e], [x1 - 0.05, SILL, e], [x0 + 0.05, SILL, e], 0x101112);
  const g0 = S.v;
  S.quad([x0 + 0.14, 0.025, hw - 0.1], [x1 - 0.14, 0.025, hw - 0.1], [x1 - 0.14, 0.025, 0.1 - hw], [x0 + 0.14, 0.025, 0.1 - hw], 0x15161a);
  for (let i = g0; i < S.v; i++) down.push(i);
  if (b === 0) S.box((bb + c) / 2, t + 0.1, 0, 0.2, 0.15, 0.62, 0xfff0b8, SIGN, 'b'); // roof light, on taxis only
  // Wheels. A front wheel keeps its side in `wheel`, a rear one the same plus or minus 10. `hub` is where the axle is, and ten times its height in millimetres.
  axles.forEach((x, i) => {
    for (const s of [1, -1]) {
      const v0 = S.v, z = s * (hw - 0.05), N = near ? 12 : 6, rim = R * (now ? 0.75 : 0.66), ring = (k: number, q: number, zz: number) => { const u = (k / N) * 6.28319 + 0.26; return [x + Math.cos(u) * q, R + Math.sin(u) * q, zz]; };
      const quad = (p: P3, q: P3, w: P3, k: P3, h: number) => (s > 0 ? S.quad(p, q, w, k, h) : S.quad(k, w, q, p, h)), disc = (q: number, zz: number, h: number) => { for (let k = 0; k < N / 2 - 1; k++) quad(ring(0, q, zz), ring(k * 2 + 1, q, zz), ring(k * 2 + 2, q, zz), ring(k * 2 + 3, q, zz), h); };
      if (near) {
        for (let k = 0; k < N; k++) quad(ring(k + 1, R, z), ring(k, R, z), ring(k, R, z - s * 0.21), ring(k + 1, R, z - s * 0.21), TYRE);
        disc(R, z, TYRE); disc(rim, z + s * 0.007, now ? 0x25282a : HUB);
        for (let k = 0; k < 5; k++) { const w = (u: number, q: number) => [x + Math.cos(u) * q, R + Math.sin(u) * q, z + s * 0.014], u = (k / 5) * 6.28319; if (now) quad(w(u - 0.9, 0.05), w(u - 0.13, rim * 0.97), w(u + 0.13, rim * 0.97), w(u + 0.9, 0.05), HUB); else quad(w(u, 0.075), w(u - 0.3, 0.185), w(u + 0.3, 0.185), w(u, 0.075), 0x3a3d40); }
      } else for (let k = 0; k < 2; k++) quad(ring(k * 3, R, z + s * 0.06), ring(k * 3 + 1, R, z + s * 0.06), ring(k * 3 + 2, R, z + s * 0.06), ring(k * 3 + 3, R, z + s * 0.06), TYRE);
      for (let v = v0; v < S.v; v++) { wheel[v] = i ? z - s * 0.1 : z - s * 0.1 + s * 10; hub[v] = Math.round(R * 1000) * 10 + x; }
    }
  });
  const q = S.done();
  if (near) for (let v = r0; v < r1; v++) if (Math.abs(q.pos[v * 3 + 2]) < Math.max(wr, wq, wp) - m + 1e-3 && q.pos[v * 3] > bb + m - 1e-3 && q.pos[v * 3] < c - m + 1e-3) hub[v] = 1; // these rise with the snow
  for (const i of down) { q.nrm[i * 4] = 0; q.nrm[i * 4 + 1] = -127; q.nrm[i * 4 + 2] = 0; }
  return { ...q, wheel, hub };
}

/** Hardly more than two boxes, for cars that are a few pixels high. */
function dot(b: number) {
  const S = new Shape(), { top, cab: [a, bb, c, d], roof: t, slim, glass, lid } = SPECS[b], [, hw] = CARS[b], n = top.length, L = [top[1], [a, SPECS[b].belt], [d, SPECS[b].belt], top[n - 2]], o = hw - 0.05, r = hw - slim, low = 0.3;
  for (const s of [1, -1]) {
    const q = (p: P3[], h: number, m = 0) => { if (s < 0) p.reverse(); S.quad(p[0], p[1], p[2], p[3], h, m); };
    for (let i = 0; i < 3; i++) q([[L[i][0], low, s * o], [L[i + 1][0], low, s * o], [L[i + 1][0], L[i + 1][1], s * o], [L[i][0], L[i][1], s * o]], W, PAINT);
    q([[a, L[1][1], s * o], [d, L[2][1], s * o], [c, t, s * r], [bb, t, s * r]], glass > a + 0.3 ? W : DARK, glass > a + 0.3 ? PAINT : GLASS);
    q([[L[0][0] + 0.5, 0.03, s * (o - 0.03)], [L[3][0] - 0.5, 0.03, s * (o - 0.03)], [L[3][0] - 0.5, low, s * (o - 0.03)], [L[0][0] + 0.5, low, s * (o - 0.03)]], TYRE);
  }
  for (const [i, k] of [[0, 1], [2, 3]]) S.quad([L[i][0], L[i][1], o], [L[k][0], L[k][1], o], [L[k][0], L[k][1], -o], [L[i][0], L[i][1], -o], W, PAINT);
  S.quad([bb, t, r], [c, t, r], [c, t, -r], [bb, t, -r], lid ? 0x14181b : W, lid ? SLAB : CAP);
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

/** `part(b)` fetches a vertex of body b: place `cp`, normal `cn`, colour and code `pcol`, wheel `wh`, where its axle is and how high that is. */
export const BODY = /* glsl */ `
uniform highp sampler2D uBody;
vec3 cp, cn; vec4 pcol; float wh, hub, hubY;
void part(int b) {
  int v = int(position.x + 0.5), r = (b + int(position.y + 0.5) * ${SPECS.length}) * 3;
  vec4 a = texelFetch(uBody, ivec2(v, r), 0), n = texelFetch(uBody, ivec2(v, r + 1), 0);
  pcol = texelFetch(uBody, ivec2(v, r + 2), 0); cp = a.xyz; wh = a.w; cn = n.xyz; hubY = floor(n.w * 0.1 + 0.5) * 0.001; hub = n.w - hubY * 10000.0;
}
`;
export const bodyUniform = { get value() { return texture(); } };

/** What the winter does to a car. `at` is the place on the car and a number of its own between 0 and 1, `cap` 1 on the roof and -1 on a window. Snow lies on whoever has not been driven since, and on the roofs of the lazy, but never on the windows of a car on the road; salt is on the sides of all but those that come from the wash. */
export const WINTER = /* glsl */ `
vec3 wintry(vec3 c, vec3 n, vec4 at, float cap, bool driven, inout vec3 shine) {
  if (gDry > 0.2) return c;
  float lazy = fract(at.w * 7.31), away = driven ? 1.0 : step(0.55, fract(at.w * 3.77)), up = smoothstep(0.45, 0.85, n.y);
  float salt = clamp(0.6 * (1.0 - uGreen) + 0.6 * uSnow, 0.0, 1.0) * (1.0 - 0.6 * uWet) * (0.15 + 0.85 * fract(at.w * 13.7));
  if (salt > 0.0) { float k = salt * (1.0 - up) * smoothstep(1.18, 0.3, at.y + 0.22 * vnoise(at.xz * vec2(2.6, 1.0) + at.w * 90.0)); c = mix(c, vec3(0.36, 0.365, 0.365), 0.46 * k); shine *= 1.0 - 0.8 * k; }
  c *= 1.0 - uWet * (0.12 + 0.26 * up);
  if (uSnow > 0.0) {
    float hold = mix(cap < 0.0 ? 0.66 : 0.95, cap > 0.5 ? mix(0.25, 0.9, lazy) : cap < 0.0 && driven ? -1.0 : 0.12, away), k = vnoise(at.xz * 0.9 + at.w * 60.0) * 0.55 + vnoise(at.xz * 3.1 + at.w * 60.0) * 0.45, s = up * smoothstep(1.02 - uSnow * hold, 1.22 - uSnow * hold, k + 0.18);
    c = mix(c, vec3(0.94, 0.97, 1.015), s); shine *= 1.0 - s;
  }
  return c;
}
`;

/** Cars at the curb. The first number of the instance colour is the red of the paint plus twice the body. */
const PARKED = 'float bd = floor(instanceColor.r * 0.5); part(int(bd + 0.5)); if (abs(pcol.a - 6.0) < 0.5) cp = vec3(0.0, 1.0, 0.0);';
export function parkedMaterial() {
  return lambert({
    name: 'car',
    uniforms: { uBody: bodyUniform },
    vHead: `${BODY}uniform float uDeep;\nvarying vec4 vCol;\nvarying vec4 vOn;\nvarying vec3 vTint;`,
    vNormal: `${PARKED}\nvec3 objectNormal = cn;`,
    vBegin: `transformed = cp; vCol = pcol; vTint = vec3(instanceColor.r - 2.0 * bd, instanceColor.gb);
      vec3 stood = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; seasonNow(stood); vOn = vec4(cp, fract(sin(dot(floor(stood.xz * 4.0), vec2(12.9898, 78.233))) * 43758.5453));
      if (wh == 0.0 && hub > 0.5) transformed.y += uDeep * (fract(vOn.w * 3.77) < 0.55 ? 0.62 : 0.4 * smoothstep(0.55, 0.9, fract(vOn.w * 7.31)));`,
    fHead: `varying vec4 vCol;\nvarying vec4 vOn;\nvarying vec3 vTint;\nuniform float uGreen;${WINTER}`,
    color: `vec3 c = pow(vCol.rgb, vec3(2.2));
      if (vCol.a > 200.0) c = vTint;
      float fr = 0.05 + 0.7 * pow(1.0 - max(dot(n, V), 0.0), 4.0);
      if (vCol.a > 4.5) glow = skyAt(reflect(-V, n)) * fr * 0.55;
      diffuseColor.rgb = wintry(c, n, vOn, abs(vCol.a - ${CAP}.0) < 0.5 || abs(vCol.a - ${SLAB}.0) < 0.5 ? 1.0 : vCol.a < 5.5 && vCol.a > 4.5 ? -1.0 : 0.0, false, glow);`,
  });
}
export function parkedDepth() {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.customProgramCacheKey = () => 'car-depth';
  m.onBeforeCompile = (s) => { s.uniforms.uBody = bodyUniform; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${BODY}`).replace('#include <begin_vertex>', `${PARKED}\nvec3 transformed = cp;`); };
  return m;
}
