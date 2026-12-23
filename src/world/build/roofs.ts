import type { Pack } from '../format';
import { roofY, type RoofParams } from '../collision';

/** Ridge line, slope and hip length of a pitched part, or undefined when flat. */
export function roofParams(a: Pack['a'], q: number, cx = 0, cz = 0): RoofParams | undefined {
  const o = a.proof[q] * 8, r = a.roof;
  if (o < 0) return undefined;
  return { cx: cx + r[o], cz: cz - r[o + 1], ca: Math.cos(r[o + 2]), sa: Math.sin(r[o + 2]), off: r[o + 3], slope: r[o + 4], top: r[o + 5], t0: r[o + 6], hipk: r[o + 7], min: a.pz0[q] * 0.01 + 1.6 };
}

/** The lowest edge of a pitched roof. */
export function eaveOf(a: Pack['a'], q: number, r: RoofParams): number {
  let y = Infinity;
  for (let i = a.rv0[a.pr0[q]]; i < a.rv0[a.pr0[q] + 1]; i++) y = Math.min(y, roofY(r, a.vxy[i * 2] * 0.01, a.vxy[i * 2 + 1] * 0.01));
  return y;
}

/** Where along a wall (0..1) the roof edge bends: at the ridge and hip lines. */
export function wallCuts(r: RoofParams, ax: number, az: number, bx: number, bz: number): number[] {
  const D = (x: number, z: number) => -(x - r.cx) * r.sa - (z - r.cz) * r.ca - r.off;
  const T = (x: number, z: number) => (x - r.cx) * r.ca - (z - r.cz) * r.sa - r.t0;
  const da = D(ax, az), db = D(bx, bz), ta = T(ax, az), tb = T(bx, bz), ts = [0, 1];
  const cross = (u: number, w: number) => { if (u < 0 !== w < 0 && Math.abs(u - w) > 1e-6) { const t = u / (u - w); if (t > 0.01 && t < 0.99) ts.push(t); } };
  cross(da, db);
  if (r.hipk >= 0) for (const m of [1, -1]) for (const n of [1, -1]) cross(m * ta - r.hipk - n * da, m * tb - r.hipk - n * db);
  return ts.sort((m, n) => m - n);
}

/** Clip a ring (flat x, z pairs) to the half-plane a*x + b*z <= c. */
function clip(p: ArrayLike<number>, a: number, b: number, c: number): number[] {
  const out: number[] = [];
  const n = p.length;
  for (let i = 0; i < n; i += 2) {
    const x = p[i], z = p[i + 1], u = p[(i + 2) % n], w = p[(i + 3) % n];
    const d = a * x + b * z - c, e = a * u + b * w - c;
    if (d <= 0) out.push(x, z);
    if (d < 0 !== e < 0 && d !== 0 && e !== 0) { const t = d / (d - e); out.push(x + (u - x) * t, z + (w - z) * t); }
  }
  return out;
}

export interface Plane { ring: number[]; n: [number, number, number]; tn: [number, number]; dn: [number, number] }

/** Cut an outline into the two or four planes of its roof. */
export function roofPlanes(outer: ArrayLike<number>, r: RoofParams): Plane[] {
  const dn: [number, number] = [-r.sa, -r.ca], tn: [number, number] = [r.ca, -r.sa]; // directions of d and t in world x, z
  const d0 = dn[0] * r.cx + dn[1] * r.cz + r.off, t0 = tn[0] * r.cx + tn[1] * r.cz + r.t0, len = Math.hypot(1, r.slope), out: Plane[] = [];
  const add = (ring: number[], g: [number, number], s: number) => { if (ring.length >= 6) out.push({ ring, n: [(s * g[0] * r.slope) / len, 1 / len, (s * g[1] * r.slope) / len], tn, dn }); };
  for (const s of [1, -1]) {
    let p = clip(outer, -s * dn[0], -s * dn[1], -s * d0);
    if (r.hipk >= 0) for (const e of [1, -1]) p = clip(p, e * tn[0] - s * dn[0], e * tn[1] - s * dn[1], e * t0 - s * d0 + r.hipk);
    add(p, dn, s);
  }
  if (r.hipk >= 0) for (const e of [1, -1]) {
    let p: ArrayLike<number> = outer;
    for (const s of [1, -1]) p = clip(p, s * dn[0] - e * tn[0], s * dn[1] - e * tn[1], s * d0 - e * t0 - r.hipk);
    add(p as number[], tn, e);
  }
  return out;
}
export { roofY };
