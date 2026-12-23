import earcut from 'earcut';
import type { Shape } from '../../world/build/shape';
import type { Place } from './kit';

export type XZ = [number, number];

/** Pitched roof along a ridge from a to b, in the drawing frame. `half` is the distance from ridge to eaves. An end is a gable
 *  in the wall's colour, or hipped if it has a run in metres. */
export function pitched(S: Shape, a: XZ, b: XZ, half: number, y0: number, y1: number, color: number, code = 0, o: { hipA?: number; hipB?: number; wall?: number; wallCode?: number; over?: number } = {}) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], { hipA = 0, hipB = 0, wall = color, wallCode = code, over = 0 } = o, drop = (over * (y1 - y0)) / half;
  /** `d` along the ridge, `s` across it. */
  const P = (d: number, s: number, y: number) => [a[0] + u[0] * d - u[1] * s, y, a[1] + u[1] * d + u[0] * s], h = half + over, e = y0 - drop, oa = hipA ? over : over * 0.8, ob = hipB ? over : over * 0.8;
  S.quad(P(-oa, h, e), P(l + ob, h, e), P(l - hipB + (hipB ? 0 : ob), 0, y1), P(hipA - (hipA ? 0 : oa), 0, y1), color, code, over > 0);
  S.quad(P(l + ob, -h, e), P(-oa, -h, e), P(hipA - (hipA ? 0 : oa), 0, y1), P(l - hipB + (hipB ? 0 : ob), 0, y1), color, code, over > 0);
  if (hipA) S.quad(P(-oa, -h, e), P(-oa, h, e), P(hipA, 0, y1), P(hipA, 0, y1), color, code, over > 0); else S.quad(P(0, -half, y0), P(0, half, y0), P(0, 0, y1), P(0, 0, y1), wall, wallCode);
  if (hipB) S.quad(P(l + ob, h, e), P(l + ob, -h, e), P(l - hipB, 0, y1), P(l - hipB, 0, y1), color, code, over > 0); else S.quad(P(l, half, y0), P(l, -half, y0), P(l, 0, y1), P(l, 0, y1), wall, wallCode);
}

/** The same as part of a building: drawn, and solid enough to land on. */
export function roofed(p: Place, a: XZ, b: XZ, half: number, y0: number, y1: number, color: number, code = 0, o: Parameters<typeof pitched>[8] = {}) { pitched(p.draw, a, b, half, y0, y1, color, code, o); p.slopes(a, b, half, y0, y1, Math.min(o.hipA ?? 0, o.hipB ?? 0)); }

/** Flat-sided tower stage or spire with n sides: radius r0 at y0, r1 at y1. `turn` 0 puts a corner on +x. Stages above the
 *  ground get an underside, because most of them stick out over the one below. */
export function stage(S: Shape, x: number, z: number, y0: number, y1: number, r0: number, r1: number, n: number, color: number, code = 0, o: { turn?: number; cap?: boolean } = {}) {
  const t = o.turn ?? 0, foot = y0 > 2, P = (i: number, r: number, y: number) => { const a = t + (i / n) * Math.PI * 2; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; };
  for (let i = 0; i < n; i++) {
    S.quad(P(i + 1, r0, y0), P(i, r0, y0), P(i, r1, y1), P(i + 1, r1, y1), color, code);
    if (o.cap && r1 > 0.02) S.quad([x, y1, z], [x, y1, z], P(i + 1, r1, y1), P(i, r1, y1), color, code);
    if (foot) S.quad([x, y0, z], [x, y0, z], P(i, r0, y0), P(i + 1, r0, y0), color);
  }
}
/** Round band or cornice, closed below. */
export function band(S: Shape, x: number, z: number, y0: number, y1: number, r0: number, r1: number, n: number, color: number, code = 0) {
  S.cyl(x, z, y0, y1, r0, r1, n, color, code);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2; S.quad([x, y0, z], [x, y0, z], [x + Math.cos(a) * r0, y0, z + Math.sin(a) * r0], [x + Math.cos(b) * r0, y0, z + Math.sin(b) * r0], color); }
}
/** The same on a square, sized by half its side and turned by `turn`. */
export const square = (S: Shape, x: number, z: number, y0: number, y1: number, h0: number, h1: number, color: number, code = 0, turn = 0, cap = false) => stage(S, x, z, y0, y1, h0 * Math.SQRT2, h1 * Math.SQRT2, 4, color, code, { turn: turn + Math.PI / 4, cap });

/** A square bar from a to b with closed ends. */
export function bar(S: Shape, a: number[], b: number[], w: number, color: number, code = 0) {
  S.beam(a, b, w, color, code);
  const d = b.map((q, i) => q - a[i]), l = Math.hypot(d[0], d[1], d[2]), u = d.map((q) => q / l), f = Math.hypot(u[0], u[2]), s = f < 0.05 ? [1, 0, 0] : [-u[2] / f, 0, u[0] / f], t = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]];
  const c = (p: number[], i: number, j: number) => p.map((q, k) => q + ((s[k] * i + t[k] * j) * w) / 2);
  S.quad(c(a, 1, -1), c(a, 1, 1), c(a, -1, 1), c(a, -1, -1), color, code); S.quad(c(b, -1, -1), c(b, -1, 1), c(b, 1, 1), c(b, 1, -1), color, code);
}

/** Latin cross, its arms along x turned by `turn`. */
export function cross(S: Shape, x: number, z: number, y: number, h: number, color: number, code = 0, turn = 0) {
  const c = Math.cos(turn) * h * 0.3, s = Math.sin(turn) * h * 0.3, t = h * 0.085;
  bar(S, [x, y - 0.2, z], [x, y + h, z], t, color, code); bar(S, [x - c, y + h * 0.68, z - s], [x + c, y + h * 0.68, z + s], t, color, code);
}

/** Move every edge of a mapped outline inwards by `d`. Mapped outlines have their inside on the left when read as x east, z south. */
export function inset(ring: XZ[], d: number): XZ[] {
  const n = ring.length, L = ring.map((p, i) => { const q = ring[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l; return { x: p[0] + uz * d, z: p[1] - ux * d, ux, uz }; });
  return ring.map((p, i) => {
    const a = L[(i + n - 1) % n], b = L[i], k = a.ux * b.uz - a.uz * b.ux;
    if (Math.abs(k) < 0.05) return [b.x, b.z];
    const t = ((b.x - a.x) * b.uz - (b.z - a.z) * b.ux) / k, q: XZ = [a.x + a.ux * t, a.z + a.uz * t];
    return Math.hypot(q[0] - p[0], q[1] - p[1]) > d * 3 ? [b.x, b.z] : q;
  });
}

/** Steep slope all round an outline, for mansards: from the outline at y0 to the inset one at y1, with a flat top. */
export function skirt(S: Shape, ring: XZ[], y0: number, y1: number, d: number, color: number, code = 0, top?: number) {
  const R = inset(ring, d), n = ring.length;
  for (let i = 0; i < n; i++) { const p = ring[i], q = ring[(i + 1) % n], r = R[(i + 1) % n], s = R[i]; S.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [r[0], y1, r[1]], [s[0], y1, s[1]], color, code); }
  if (top !== undefined) flat(S, R, y1, top);
  return R;
}

/** Level surface seen from above, for any outline without holes. */
export function flat(S: Shape, ring: XZ[], y: number, color: number, code = 0) {
  const t = earcut(ring.flat()), v = (p: XZ) => [p[0], y, p[1]];
  for (let i = 0; i < t.length; i += 3) { const [a, b, c] = [ring[t[i]], ring[t[i + 1]], ring[t[i + 2]]], up = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) < 0; if (up) S.quad(v(a), v(b), v(c), v(c), color, code); else S.quad(v(a), v(c), v(b), v(b), color, code); }
}

/** Upright walls round an outline. */
export function walls(S: Shape, ring: XZ[], y0: number, y1: number, color: number, code = 0) {
  ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; S.quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], color, code); });
}
