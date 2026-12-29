import { isWater, RAISE } from './classes';
import type { GroundGeo } from './build/ground';

/** A piece of a way that runs below the ground: four corners in order, each x, z and the height of its floor. With `roof`, the height of the ceiling
 *  at its first and its last two corners, the ground stays whole above it and is as thick as from there up. Without one the ground is cut open over it, to the centimetre. */
export interface Bore { p: [number, number, number][]; cls: number; roof?: readonly [number, number] }

/** Height of the floor over a point, or null beside the piece. */
export const floorAt = ({ p }: Bore, x: number, z: number) => over(p, x, z);
/** The same for its ceiling. */
export const roofAt = ({ p, roof: r }: Bore, x: number, z: number) => over([[p[0][0], p[0][1], r![0]], [p[1][0], p[1][1], r![0]], [p[2][0], p[2][1], r![1]], [p[3][0], p[3][1], r![1]]], x, z)!;
function over(p: Bore['p'], x: number, z: number): number | null {
  for (const [a, b, c] of [[p[0], p[1], p[2]], [p[0], p[2], p[3]]]) {
    const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(d) < 1e-9) continue;
    const u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (z - c[1])) / d, v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (z - c[1])) / d, w = 1 - u - v;
    if (u > -1e-4 && v > -1e-4 && w > -1e-4) return u * a[2] + v * b[2] + w * c[2];
  }
  return null;
}
/** The piece under a point, and how high its floor lies there. Where two meet the lower one counts. */
export function boreAt(bores: readonly Bore[], x: number, z: number): { b: Bore; y: number } | null {
  let best: { b: Bore; y: number } | null = null;
  for (const b of bores) { const y = floorAt(b, x, z); if (y !== null && (!best || (!b.roof && best.b.roof ? true : !b.roof === !best.b.roof && y < best.y))) best = { b, y }; }
  return best;
}
export const boxOf = ({ p }: Bore) => { const X = p.map((q) => q[0]), Z = p.map((q) => q[1]); return [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)]; };

/** Cut the drawn ground open over convex rings (x, z, … in chunk metres), curbs and banks too. What is left of a triangle stays in its plane, so its neighbours still fit.
 *  Bridges, which come after the ground in the list, stay. */
export function pierce(g: GroundGeo, rings: Float32Array[]) {
  const pos = Array.from(g.pos), nrm = Array.from(g.nrm), cls = Array.from(g.cls), n0 = pos.length / 3, end = g.land, out: number[] = []; let flat = 0, hit = false;
  /** Point between two corners, once for each pair, so that triangles side by side share it. */
  const made = new Map<string, number>(), mid = (i: number, j: number, t: number, key: string) => {
    const had = made.get(key); if (had !== undefined) return had; const k = pos.length / 3, m = (a: number[], w: number, c: number) => a[i * w + c] + (a[j * w + c] - a[i * w + c]) * t;
    for (let c = 0; c < 3; c++) pos.push(m(pos, 3, c)); for (let c = 0; c < 4; c++) nrm.push(Math.round(m(nrm, 4, c))); cls.push(cls[i]); made.set(key, k); return k;
  };
  const R = rings.map((r) => { const n = r.length / 2; let a = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n; a += r[i * 2] * r[j * 2 + 1] - r[j * 2] * r[i * 2 + 1]; } const s = Math.sign(a), X = r.filter((_, i) => !(i % 2)), Z = r.filter((_, i) => i % 2);
    return { box: [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)], L: Array.from({ length: n }, (_, i) => { const j = (i + 1) % n, ex = r[j * 2] - r[i * 2], ez = r[j * 2 + 1] - r[i * 2 + 1], l = Math.hypot(ex, ez) || 1; return [(-ez / l) * s, (ex / l) * s, ((ez * r[i * 2] - ex * r[i * 2 + 1]) / l) * s]; }) }; });
  for (let t = 0; t < end; t += 3) {
    const tri = [g.idx[t], g.idx[t + 1], g.idx[t + 2]], X = tri.map((v) => pos[v * 3]), Z = tri.map((v) => pos[v * 3 + 2]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z);
    let polys = [tri];
    R.forEach(({ box: b, L }, r) => {
      if (x0 > b[1] || x1 < b[0] || z0 > b[3] || z1 < b[2]) return;
      const next: number[][] = [];
      for (const poly of polys) {
        // What lies outside of one edge after the other is kept, the rest goes on to the next edge. What is inside of all is dropped.
        const kept: number[][] = []; let rest = poly;
        for (let e = 0; e < L.length && rest.length > 2; e++) {
          const [a, c, d] = L[e], D = rest.map((v) => { const q = a * pos[v * 3] + c * pos[v * 3 + 2] + d; return Math.abs(q) < 1e-4 ? 0 : q; }), inn: number[] = [], o: number[] = [];
          rest.forEach((v, i) => { const j = (i + 1) % rest.length, w = rest[j]; if (D[i] >= 0) inn.push(v); if (D[i] <= 0) o.push(v); if (D[i] * D[j] < 0) { const [p, q, P, Q] = v < w ? [v, w, D[i], D[j]] : [w, v, D[j], D[i]], k = mid(p, q, P / (P - Q), `${p},${q},${r},${e}`); inn.push(k); o.push(k); } });
          if (D.some((q) => q < 0)) kept.push(o);
          rest = D.some((q) => q > 0) ? inn : [];
        }
        if (rest.length > 2) { hit = true; next.push(...kept); } else next.push(poly); // it was only near: left as it is
      }
      polys = next;
    });
    for (const p of polys) for (let i = 1; i + 1 < p.length; i++) out.push(p[0], p[i], p[i + 1]);
    if (t + 3 === g.flat) flat = out.length;
  }
  if (!hit) return;
  const idx = Uint32Array.from([...out, ...g.idx.subarray(end)]);
  if (pos.length / 3 > n0) { g.pos = Float32Array.from(pos); g.nrm = Int8Array.from(nrm); g.cls = Uint8Array.from(cls); }
  g.idx = idx; g.land = out.length; g.flat = flat;
}

/** Top of the ground over a covered piece, as the map has it. */
export const lid = (h: number, cls: number) => (isWater(cls) ? h : h + RAISE[cls]);
