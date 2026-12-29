import { isWater, RAISE } from './classes';
import type { GroundGeo, HeightGrid } from './build/ground';

/** A piece of a way that runs below the ground: four corners in order, each x, z and the height of its floor. With `roof`, the height of the ceiling
 *  at its first and its last two corners, the ground stays whole above it and is as thick as from there up. Without one the ground is cut open over it, to the centimetre. */
export interface Bore { p: [number, number, number][]; cls: number; roof?: readonly [number, number]; /** Whatever the map draws below its ceiling belongs on top: a hollow of the survey at its mouth. */ whole?: true }

/** Height of the floor over a point, or null beside the piece. */
export const floorAt = ({ p }: Bore, x: number, z: number) => over(p, x, z);
/** The same for its ceiling. */
export const roofAt = ({ p, roof: r }: Bore, x: number, z: number) => over([[p[0][0], p[0][1], r![0]], [p[1][0], p[1][1], r![0]], [p[2][0], p[2][1], r![1]], [p[3][0], p[3][1], r![1]]], x, z);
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

/** What of a mesh is cut: `land` numbers of its index, and how many of them, `flat`, are the surface itself. */
type Cut = Pick<GroundGeo, 'pos' | 'nrm' | 'cls' | 'idx' | 'flat' | 'land'>;
/** The blanket of snow is cut like the ground below it, a little wider, so that no side of it is left along the cut. */
export function pierceSnow(d: { pos: Float32Array; nrm: Int8Array; sn: Uint8Array; idx: GroundGeo['idx'] }, rings: Float32Array[], H: HeightGrid) { const g: Cut = { pos: d.pos, nrm: d.nrm, cls: d.sn, idx: d.idx, flat: d.idx.length, land: d.idx.length }; pierce(g, rings, H, 0.04); d.pos = g.pos; d.nrm = g.nrm; d.sn = g.cls; d.idx = g.idx; }

/** Cut the drawn ground open over convex rings (x, z, … in chunk metres), curbs and banks too. What is left of a triangle stays in its plane, so its neighbours still fit.
 *  Bridges, which come after the ground in the list, stay. */
export function pierce(g: Cut, rings: Float32Array[], H: HeightGrid, wide = 0) {
  const C = g.cls.length / (g.pos.length / 3); refine(g, rings, H, C);
  const pos = Array.from(g.pos), nrm = Array.from(g.nrm), cls = Array.from(g.cls), n0 = pos.length / 3, end = g.land, out: number[] = []; let flat = 0, hit = false;
  /** Point between two corners, once for each pair, so that triangles side by side share it. */
  const made = new Map<string, number>(), mid = (i: number, j: number, t: number, key: string) => {
    const had = made.get(key); if (had !== undefined) return had; const k = pos.length / 3, m = (a: number[], w: number, c: number) => a[i * w + c] + (a[j * w + c] - a[i * w + c]) * t;
    for (let c = 0; c < 3; c++) pos.push(m(pos, 3, c)); for (let c = 0; c < 4; c++) nrm.push(Math.round(m(nrm, 4, c))); for (let c = 0; c < C; c++) cls.push(cls[i * C + c]); made.set(key, k); return k;
  };
  const R = rings.map((r) => { const n = r.length / 2; let a = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n; a += r[i * 2] * r[j * 2 + 1] - r[j * 2] * r[i * 2 + 1]; } const s = Math.sign(a), X = r.filter((_, i) => !(i % 2)), Z = r.filter((_, i) => i % 2);
    return { box: [Math.min(...X) - wide, Math.max(...X) + wide, Math.min(...Z) - wide, Math.max(...Z) + wide], L: Array.from({ length: n }, (_, i) => { const j = (i + 1) % n, ex = r[j * 2] - r[i * 2], ez = r[j * 2 + 1] - r[i * 2 + 1], l = Math.hypot(ex, ez) || 1; return [(-ez / l) * s, (ex / l) * s, ((ez * r[i * 2] - ex * r[i * 2 + 1]) / l) * s + wide]; }) }; });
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

/** So thick is what lies over a ceiling at least, where the survey lets the ground sag at a portal. */
const CRUST = 0.3;
/** Top of the ground over a covered piece: as the map has it, but never below the ceiling. */
export const lid = (h: number, cls: number, roof: number) => Math.max(isWater(cls) ? h : h + RAISE[cls], roof + CRUST);
/** The same for what is drawn. */
export function lift(g: { pos: Float32Array }, lids: readonly Bore[], up = 0) {
  const p = g.pos; for (const b of lids) { const [x0, x1, z0, z1] = boxOf(b); for (let i = 0; i < p.length; i += 3) { if (p[i] < x0 - 0.02 || p[i] > x1 + 0.02 || p[i + 2] < z0 - 0.02 || p[i + 2] > z1 + 0.02) continue; const y = roofAt(b, p[i], p[i + 2]); if (y !== null && (b.whole || p[i + 1] > y - 2) && p[i + 1] < y + CRUST + up) p[i + 1] = y + CRUST + up; } }
}

/** Around the cuts the ground may have been raised behind a wall. The triangles of the map are too large to follow that, so their long edges are halved, each by itself: two triangles beside
 *  each other always agree. */
function refine(g: Cut, rings: Float32Array[], H: HeightGrid, C: number) {
  const NEAR = 4.4, LONG = 1.9, pos = Array.from(g.pos), nrm = Array.from(g.nrm), cls = Array.from(g.cls), out: number[] = [], mids = new Map<number, number>(); let flat = 0;
  const B = rings.map((r) => { let [a, b, c, d] = [1e9, -1e9, 1e9, -1e9]; for (let i = 0; i < r.length; i += 2) { a = Math.min(a, r[i]); b = Math.max(b, r[i]); c = Math.min(c, r[i + 1]); d = Math.max(d, r[i + 1]); } return [a - NEAR, b + NEAR, c - NEAR, d + NEAR, r] as const; });
  const off = (x: number, z: number, ax: number, az: number, bx: number, bz: number) => { const ex = bx - ax, ez = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); return Math.hypot(x - ax - ex * t, z - az - ez * t); }, side = (ax: number, az: number, bx: number, bz: number, x: number, z: number) => (bx - ax) * (z - az) - (bz - az) * (x - ax);
  /** Does the line between two corners come near a cut? Measured and not sampled: what holds for a half has to hold for the whole, or a thin triangle is halved for ever. */
  const long = (i: number, j: number) => {
    const ax = pos[i * 3], az = pos[i * 3 + 2], bx = pos[j * 3], bz = pos[j * 3 + 2], l = Math.hypot(bx - ax, bz - az); if (l < LONG) return 0;
    for (const [x0, x1, z0, z1, r] of B) {
      if (Math.max(ax, bx) < x0 || Math.min(ax, bx) > x1 || Math.max(az, bz) < z0 || Math.min(az, bz) > z1) continue;
      for (let u = 0, v = r.length - 2; u < r.length; v = u, u += 2) { const cx = r[v], cz = r[v + 1], dx = r[u], dz = r[u + 1]; if (off(ax, az, cx, cz, dx, dz) < NEAR || off(bx, bz, cx, cz, dx, dz) < NEAR || off(cx, cz, ax, az, bx, bz) < NEAR || off(dx, dz, ax, az, bx, bz) < NEAR || (side(ax, az, bx, bz, cx, cz) * side(ax, az, bx, bz, dx, dz) < 0 && side(cx, cz, dx, dz, ax, az) * side(cx, cz, dx, dz, bx, bz) < 0)) return l; }
    }
    return 0;
  };
  const mid = (i: number, j: number) => {
    const key = Math.min(i, j) * 4194304 + Math.max(i, j), had = mids.get(key); if (had !== undefined) return had; const k = pos.length / 3, ax = pos[i * 3], az = pos[i * 3 + 2], bx = pos[j * 3], bz = pos[j * 3 + 2], x = (ax + bx) / 2, z = (az + bz) / 2;
    pos.push(x, (pos[i * 3 + 1] + pos[j * 3 + 1]) / 2 + H.at(x, z) - (H.at(ax, az) + H.at(bx, bz)) / 2, z); for (let c = 0; c < 4; c++) nrm.push(Math.round((nrm[i * 4 + c] + nrm[j * 4 + c]) / 2)); for (let c = 0; c < C; c++) cls.push(C > 1 ? Math.round((cls[i * C + c] + cls[j * C + c]) / 2) : cls[i]); mids.set(key, k); return k;
  };
  const go = (a: number, b: number, c: number) => {
    const E = [long(a, b), long(b, c), long(c, a)], m = Math.max(...E); if (!m) { out.push(a, b, c); return; }
    if (E[0] === m) { const k = mid(a, b); go(a, k, c); go(k, b, c); } else if (E[1] === m) { const k = mid(b, c); go(b, k, a); go(k, c, a); } else { const k = mid(c, a); go(c, k, b); go(k, a, b); }
  };
  for (let t = 0; t < g.land; t += 3) { if (t === g.flat) flat = out.length; const a = g.idx[t], b = g.idx[t + 1], c = g.idx[t + 2]; go(a, b, c); }
  if (g.land === g.flat) flat = out.length;
  g.idx = Uint32Array.from([...out, ...g.idx.subarray(g.land)]); g.pos = Float32Array.from(pos); g.nrm = Int8Array.from(nrm); g.cls = Uint8Array.from(cls); g.land = out.length; g.flat = flat;
}
