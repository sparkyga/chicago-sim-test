import type { ShapeGeo } from './shape';

/** Metres a face comes forward from the one it lies in: enough up to 130 m away, and nobody sees the step. */
const STEP = 0.005;
/** Closer than this two faces count as lying in one plane. */
const NEAR = 0.004;
/** From this much on it is plain which of two faces is meant to be in front. */
const SAME = 0.0004;
/** A flat piece: its corners `from` to `to` belong to nobody else, its triangles start at `tri`. */
interface Face { from: number; to: number; tri: number; tris: number; area: number; nx: number; ny: number; nz: number; look: number; u0: number; u1: number; v0: number; v1: number; d: number; up: number }

/** Two faces of different colours in one plane flicker, because the graphics chip rounds each of them in its own way. So the smaller one, which is the detail on the larger one, comes forward a little; of two that
 *  are alike it is the one drawn later. Changes the corners in place and says how many pieces it has moved. For shapes whose flat pieces have corners of their own, as all of Shape have. */
export function apart(g: ShapeGeo): number {
  const { pos: P, col: C, idx: I } = g, sets = new Map<number, Face[]>(), M = new Float32Array((P.length / 3) * 2); let last: Face | null = null, bent = false;
  const keep = () => { if (last && !bent && last.area > 0.002) { const k = (Math.round(last.nx * 60) + 64) * 16384 + (Math.round(last.ny * 60) + 64) * 128 + Math.round(last.nz * 60) + 64, L = sets.get(k); if (L) L.push(last); else sets.set(k, [last]); } last = null; };
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t], b = I[t + 1], c = I[t + 2], lo = Math.min(a, b, c), hi = Math.max(a, b, c), A = a * 3, B = b * 3, D = c * 3;
    const ux = P[B] - P[A], uy = P[B + 1] - P[A + 1], uz = P[B + 2] - P[A + 2], wx = P[D] - P[A], wy = P[D + 1] - P[A + 1], wz = P[D + 2] - P[A + 2]; let x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; const l = Math.sqrt(x * x + y * y + z * z);
    if (l < 1e-7) continue; x /= l; y /= l; z /= l;
    if (last && lo <= last.to && lo >= last.from) { // goes on with corners of the piece before
      if (last.nx * x + last.ny * y + last.nz * z < 0.9999) bent = true;
      last.area += l / 2; last.tris++; last.to = Math.max(last.to, hi); continue;
    }
    keep(); bent = false; last = { from: lo, to: hi, tri: t, tris: 1, area: l / 2, nx: x, ny: y, nz: z, look: (C[a * 4] << 24) | (C[a * 4 + 1] << 16) | (C[a * 4 + 2] << 8) | C[a * 4 + 3], u0: 0, u1: 0, v0: 0, v1: 0, d: 0, up: 0 };
  }
  keep();
  let moved = 0;
  for (const set of sets.values()) if (set.length > 1) for (const all of alike(set)) {
    // One direction for all of them, that of the largest: those of small faces are not exact enough for a hundred metres.
    const { nx, ny, nz } = all[0], flat = Math.abs(ny) > 0.7, ul = flat ? Math.hypot(nx, ny) : Math.hypot(nx, nz), ux = flat ? ny / ul : -nz / ul, uy = flat ? -nx / ul : 0, uz = flat ? 0 : nx / ul, vx = ny * uz - nz * uy, vy = nz * ux - nx * uz, vz = nx * uy - ny * ux;
    for (const f of all) {
      let d = 0; f.u0 = f.v0 = Infinity; f.u1 = f.v1 = -Infinity;
      for (let i = f.from; i <= f.to; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], u = x * ux + y * uy + z * uz, v = x * vx + y * vy + z * vz; M[i * 2] = u; M[i * 2 + 1] = v; d += x * nx + y * ny + z * nz; if (u < f.u0) f.u0 = u; if (u > f.u1) f.u1 = u; if (v < f.v0) f.v0 = v; if (v > f.v1) f.v1 = v; }
      f.d = d / (f.to - f.from + 1);
    }
    all.sort((p, q) => p.d - q.d); const over = new Map<Face, Face[]>();
    for (let s = 0, e = 1; s < all.length; s = e, e = s + 1) {
      while (e < all.length && all[e].d - all[e - 1].d < NEAR) e++;
      if (e - s < 2) continue;
      const run = e - s < 3 ? all.slice(s, e) : all.slice(s, e).sort((p, q) => p.u0 - q.u0), open: Face[] = [];
      for (const f of run) {
        let k = 0; for (const q of open) if (q.u1 > f.u0 + 0.01) { open[k++] = q; if (beside(q, f) && Math.abs(q.d - f.d) < NEAR && meet(I, M, q, f)) { const [a, b] = front(q, f) ? [q, f] : [f, q], L = over.get(a); if (L) L.push(b); else over.set(a, [b]); } } open.length = k; open.push(f);
      }
    }
    if (!over.size) continue;
    // Each lies a step before the highest of those below it, and what was a little before one that has come forward makes room.
    const at = (d: number) => { let a = 0, b = all.length; while (a < b) { const m = (a + b) >> 1; if (all[m].d < d) a = m + 1; else b = m; } return a; }, up = new Set<Face>();
    for (let go = 0, more = true; more && go < 6; go++) {
      more = false; for (const [f, L] of over) for (const q of L) { const w = q.up + STEP - (f.d - q.d); if (w > f.up + 1e-4) { f.up = w; more = true; up.add(f); } }
      if (more) for (const f of up) for (let i = at(f.d + NEAR); i < all.length && all[i].d < f.d + f.up + STEP; i++) { const q = all[i], w = f.up + Math.min(STEP, q.d - f.d) - (q.d - f.d); if (w > q.up + 1e-4 && beside(f, q) && f.u1 > q.u0 + 0.01 && q.u1 > f.u0 + 0.01 && meet(I, M, f, q)) { q.up = w; up.add(q); } }
    }
    for (const f of up) { moved++; for (let i = f.from; i <= f.to; i++) { P[i * 3] += nx * f.up; P[i * 3 + 1] += ny * f.up; P[i * 3 + 2] += nz * f.up; } }
  }
  return moved;
}

/** Faces that look the same way to a thirtieth of a degree, the largest first. The houses of a street are turned by a little more than that against each other, and measured along another one's wall theirs would seem to lean. */
function alike(set: Face[]): Face[][] {
  const out: Face[][] = []; set.sort((p, q) => q.area - p.area);
  next: for (const f of set) { for (const L of out) { const r = L[0]; if (Math.abs(r.nx - f.nx) + Math.abs(r.ny - f.ny) + Math.abs(r.nz - f.nz) < 6e-4) { L.push(f); continue next; } } out.push([f]); }
  return out.filter((L) => L.length > 1);
}
/** Of two colours, and at the same height or place along the wall. */
const beside = (p: Face, q: Face) => p.look !== q.look && p.v1 > q.v0 + 0.01 && q.v1 > p.v0 + 0.01;
/** Which of two is meant to be in front. */
const front = (p: Face, q: Face) => (Math.abs(p.d - q.d) > SAME ? p.d > q.d : Math.abs(p.area - q.area) > 0.1 * Math.max(p.area, q.area) ? p.area < q.area : p.from > q.from);
/** Whether two pieces share more than an edge: no side of either has the other one wholly outside, a centimetre of play. */
function meet(I: ShapeGeo['idx'], M: Float32Array, p: Face, q: Face) {
  for (let a = 0; a < p.tris; a++) for (let b = 0; b < q.tris; b++) if (cover(I, M, p.tri + a * 3, q.tri + b * 3) && cover(I, M, q.tri + b * 3, p.tri + a * 3)) return true;
  return false;
}
function cover(I: ShapeGeo['idx'], M: Float32Array, s: number, t: number) {
  const X = (i: number) => M[I[i] * 2], Y = (i: number) => M[I[i] * 2 + 1], turn = (X(s + 1) - X(s)) * (Y(s + 2) - Y(s)) - (Y(s + 1) - Y(s)) * (X(s + 2) - X(s)) < 0 ? -1 : 1;
  for (let k = 0; k < 3; k++) {
    const a = s + k, b = s + ((k + 1) % 3), ex = (X(b) - X(a)) * turn, ey = (Y(b) - Y(a)) * turn, l = Math.hypot(ex, ey) || 1; let inside = false;
    for (let j = 0; j < 3 && !inside; j++) inside = ex * (Y(t + j) - Y(a)) - ey * (X(t + j) - X(a)) > 0.01 * l;
    if (!inside) return false;
  }
  return true;
}
