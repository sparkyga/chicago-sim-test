import { C } from '../classes';

/** Upright cuts in the ground. The survey knows a height every two metres, so below a bridge the bank slopes down across the sidewalk instead of standing behind a wall. A room is a strip of
 *  ground between two walls with a floor of its own: the triangles of the ground are cut exactly along its edge, inside they go down to the floor, outside everything stays as it is. */
export interface Room { /** A street runs through: what the map took for the wall of a bank in there is roadway. */ road?: boolean; /** x0, z0, x1, z1 in chunk metres, as everything here. */ box: number[]; /** Cross-sections one after the other: x and z on the left, on the right, height of the floor on the left and on the right. */ cut: Float32Array }
const N = 6, GRASSY = new Set<number>([C.LAWN, C.GRASS, C.MEADOW, C.WOODS, C.DIRT, C.BALLAST]);

/** The sides of piece `i` of a room as lines (a, b, c) with a·x + b·z + c >= 0 inside: across at its start and its end, then left and right. */
function sides({ cut: q }: Room, i: number) {
  const o = i * N, e = o + N, L = [[q[o + 2], q[o + 3], q[o], q[o + 1]], [q[e], q[e + 1], q[e + 2], q[e + 3]], [q[o], q[o + 1], q[e], q[e + 1]], [q[e + 2], q[e + 3], q[o + 2], q[o + 3]]], mx = (q[o] + q[o + 2] + q[e] + q[e + 2]) / 4, mz = (q[o + 1] + q[o + 3] + q[e + 1] + q[e + 3]) / 4;
  return L.map(([ax, az, bx, bz]) => { const l = Math.hypot(bx - ax, bz - az) || 1, a = (az - bz) / l, b = (bx - ax) / l, c = -(a * ax + b * az), s = a * mx + b * mz + c < 0 ? -1 : 1; return [a * s, b * s, c * s]; });
}
const memo = new WeakMap<Room, number[][][]>();
const planes = (r: Room) => { let p = memo.get(r); if (!p) memo.set(r, (p = Array.from({ length: r.cut.length / N - 1 }, (_, i) => sides(r, i)))); return p; };
/** Height of the floor at a point of piece `i`. */
const level = (r: Room, i: number, x: number, z: number) => {
  const [t, f] = [0, 2].map((k) => { const [s, e] = planes(r)[i].slice(k, k + 2), u = Math.max(0, s[0] * x + s[1] * z + s[2]), v = Math.max(0, e[0] * x + e[1] * z + e[2]); return u / (u + v || 1); }), q = r.cut, o = i * N + 4;
  return (q[o] * (1 - f) + q[o + 1] * f) * (1 - t) + (q[o + N] * (1 - f) + q[o + N + 1] * f) * t;
};

const PAVED = new Set<number>([C.ALLEY, C.SERVICE, C.PARKING, C.PAVED, C.SIDEWALK, C.PLAZA]), SOIL = new Set<number>([C.LAWN, C.GRASS, C.MEADOW, C.WOODS, C.DIRT, C.BALLAST]);
/** Roadway that is steeper than one in two is no road but the slope below the end of a bridge: concrete. The map has made concrete of single triangles of a bank, those as steep as a wall, and a bank came out in
 *  teeth: steep paving between them is concrete too, and a few square metres of concrete in a steep bank of grass or gravel are the same as the rest of it. */
export function slopes(g: { pos: Float32Array; nrm: Int8Array; cls: Uint8Array; idx: Uint32Array }, soil: number) {
  const { pos: p, nrm, cls, idx } = g, as = new Map<number, number>(), twin = new Map<number, number>(), more: number[] = [], kind: number[] = [], corner = new Map<number, number[]>(), key = (i: number) => Math.round(p[i * 3] * 50) * 40000 + Math.round(p[i * 3 + 2] * 50), walls: number[] = [];
  /** Area on the ground if it is steeper than that, or 0. */
  const steep = (t: number, k = 0.5) => { const A = idx[t] * 3, B = idx[t + 1] * 3, D = idx[t + 2] * 3, ux = p[B] - p[A], uy = p[B + 1] - p[A + 1], uz = p[B + 2] - p[A + 2], vx = p[D] - p[A], vy = p[D + 1] - p[A + 1], vz = p[D + 2] - p[A + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; return Math.hypot(x, z) < k * Math.abs(y) ? 0 : Math.abs(y) / 2; };
  for (let t = 0; t < soil; t += 3) {
    const [i, j, k] = [idx[t], idx[t + 1], idx[t + 2]]; if (cls[i] === C.WALL && steep(t)) walls.push(t);
    if (cls[i] !== C.STREET && cls[i] !== C.HIGHWAY || Math.max(p[i * 3 + 1], p[j * 3 + 1], p[k * 3 + 1]) - Math.min(p[i * 3 + 1], p[j * 3 + 1], p[k * 3 + 1]) < 0.7) continue;
    if (steep(t)) as.set(t, C.WALL);
  }
  if (walls.length) {
    for (const t of walls) for (let c = 0; c < 3; c++) corner.set(key(idx[t + c]), []);
    const near = (t: number) => { let n = 0; for (let c = 0; c < 3; c++) if (corner.has(key(idx[t + c]))) n++; return n; };
    // The gaps between the teeth, with all corners on concrete. Whatever only touches it stays, or the teeth would grow downhill.
    const gaps: number[] = []; for (let t = 0; t < soil; t += 3) if (PAVED.has(cls[idx[t]]) && near(t) === 3 && steep(t)) gaps.push(t); for (const t of gaps) { as.set(t, C.WALL); walls.push(t); }
    for (const t of walls) for (let c = 0; c < 3; c++) corner.get(key(idx[t + c]))!.push(t);
    // What lies around each piece of concrete.
    const by = new Map<number, Map<number, number>>(); for (let t = 0; t < soil; t += 3) if (SOIL.has(cls[idx[t]]) && near(t) && steep(t, 0.35)) for (let c = 0; c < 3; c++) { const k = key(idx[t + c]); if (!corner.has(k)) continue; let m = by.get(k); if (!m) by.set(k, (m = new Map())); m.set(cls[idx[t]], (m.get(cls[idx[t]]) ?? 0) + steep(t, 0)); }
    const seen = new Set<number>();
    for (const w of walls) if (!seen.has(w)) {
      const L = [w], sum = new Map<number, number>(), K = new Set<number>(); let area = 0; seen.add(w);
      for (const t of L) { area += steep(t, 0); for (let c = 0; c < 3; c++) { const k = key(idx[t + c]); if (K.has(k)) continue; K.add(k); for (const o of corner.get(k)!) if (!seen.has(o)) { seen.add(o); L.push(o); } for (const [c2, a] of by.get(k) ?? []) sum.set(c2, (sum.get(c2) ?? 0) + a); } }
      const [best] = [...sum].sort((p, q) => q[1] - p[1]); if (best && area < 8 && best[1] > area * 1.5) for (const t of L) as.set(t, best[0]);
    }
  }
  for (const [t, to] of as) for (const c of [0, 1, 2]) { const o = idx[t + c], k = o * 64 + to; let w = twin.get(k); if (w === undefined) { twin.set(k, (w = cls.length + more.length)); more.push(o); kind.push(to); } idx[t + c] = w; }
  if (!more.length) return g;
  const pos = new Float32Array(p.length + more.length * 3), N2 = new Int8Array(nrm.length + more.length * 4), K = new Uint8Array(cls.length + more.length); pos.set(p); N2.set(nrm); K.set(cls);
  more.forEach((o, q) => { pos.set(p.subarray(o * 3, o * 3 + 3), p.length + q * 3); N2.set(nrm.subarray(o * 4, o * 4 + 4), nrm.length + q * 4); K[cls.length + q] = kind[q]; });
  return { pos, nrm: N2, cls: K, idx };
}

/** Floor of the room around a point, or Infinity outside of all. */
export function floorIn(rooms: readonly Room[], x: number, z: number) {
  let y = Infinity;
  for (const r of rooms) {
    const b = r.box; if (x < b[0] || x > b[2] || z < b[1] || z > b[3]) continue;
    const P = planes(r); for (let i = 0; i < P.length; i++) if (P[i].every(([a, c, d]) => a * x + c * z + d >= 0)) y = Math.min(y, level(r, i, x, z));
  }
  return y;
}

type V = number[]; // x, y, z, normal, height above the bare ground
/** Both halves of a convex face: before and behind a line. */
function split(F: V[], [a, b, c]: number[]): [V[], V[]] {
  const inn: V[] = [], out: V[] = [];
  F.forEach((p, i) => {
    const q = F[(i + 1) % F.length], u = a * p[0] + b * p[2] + c, v = a * q[0] + b * q[2] + c;
    if (u >= 0) inn.push(p); if (u <= 0) out.push(p);
    if (u * v < 0) { const t = u / (u - v), m = p.map((w, k) => w + (q[k] - w) * t); inn.push(m); out.push(m); }
  });
  return [inn.length > 2 ? inn : [], out.length > 2 ? out : []];
}
const area = (a: V, b: V, c: V) => { const [ux, uy, uz, vx, vy, vz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2], c[0] - a[0], c[1] - a[1], c[2] - a[2]]; return Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx); };

/** Cut the first `count` corners of `idx`, which are ground and curbs, along the edges of the rooms and lower what is inside. `bare` is the ground as surveyed. The first `soil` corners are
 *  the ground itself; how many of them there are afterwards comes back with the new arrays. */
export function carve(g: { pos: Float32Array; nrm: Int8Array; cls: Uint8Array; idx: Uint32Array }, rooms: readonly Room[], count: number, soil: number, bare: (x: number, z: number) => number) {
  const { pos, nrm, cls, idx } = g, out: number[] = [], P: number[] = [], M: number[] = [], K: number[] = [], skirt: number[] = []; let laid = soil, v = cls.length;
  for (let t = 0; t < count; t += 3) {
    if (t === soil) laid = out.length;
    const I = [idx[t], idx[t + 1], idx[t + 2]], X = I.map((i) => pos[i * 3]), Z = I.map((i) => pos[i * 3 + 2]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z);
    const R = rooms.filter(({ box: b }) => x0 < b[2] && x1 > b[0] && z0 < b[3] && z1 > b[1]);
    if (!R.length) { out.push(...I); continue; }
    const c = cls[I[0]]; let all: V[][] = [I.map((i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], nrm[i * 4] / 127, nrm[i * 4 + 1] / 127, nrm[i * 4 + 2] / 127, pos[i * 3 + 1] - bare(pos[i * 3], pos[i * 3 + 2])])], hit = false;
    for (const r of R) planes(r).forEach((L, i) => {
      const next: V[][] = [];
      for (const F of all) {
        let inn = F; const off: V[][] = [];
        for (const s of L) { const [a, b] = split(inn, s); if (b.length) off.push(b); inn = a; if (!a.length) break; }
        if (!inn.length || !inn.some((p, k) => k > 1 && area(inn[0], inn[k - 1], p) > 1e-5) || !inn.some((p) => p[1] > level(r, i, p[0], p[2]) + p[6] + 0.004)) { next.push(F); continue; }
        hit = true; next.push(...off);
        next.push(inn.map((p) => { const y = Math.min(p[1], level(r, i, p[0], p[2]) + p[6]), up = p[1] - y > 0.03 && p[4] > 0.4; return up ? [p[0], y, p[2], 0, 1, 0, p[6]] : [p[0], y, ...p.slice(2)]; }));
        // Where the ground outside is higher, a face closes the step.
        if (t < soil) inn.forEach((p, k) => {
          const e = inn[(k + 1) % inn.length], s = L.find(([a, b, d]) => Math.abs(a * p[0] + b * p[2] + d) < 2e-3 && Math.abs(a * e[0] + b * e[2] + d) < 2e-3); if (!s || Math.hypot(e[0] - p[0], e[2] - p[2]) < 0.02) return;
          const h = [[p, e], [e, p]].map(([q, w]) => { const n = 0.008 / Math.hypot(w[0] - q[0], w[2] - q[2]), x = q[0] + (w[0] - q[0]) * n, z = q[2] + (w[2] - q[2]) * n, f = floorIn(rooms, x - s[0] * 0.03, z - s[1] * 0.03); return [floorIn(rooms, x + s[0] * 0.003, z + s[1] * 0.003) + q[6], Math.min(q[1], f + q[6])]; }); // measured a hair away from the corners
          if (h[0][1] - h[0][0] < 0.003 && h[1][1] - h[1][0] < 0.003 || h.some(([lo]) => lo === Infinity)) return;
          const o = v; for (const [q, y] of [[p, h[0][0] - 0.4], [e, h[1][0] - 0.4], [e, Math.max(h[1][0], h[1][1])], [p, Math.max(h[0][0], h[0][1])]] as [V, number][]) { P.push(q[0], y, q[2]); M.push(s[0] * 127, 0, s[1] * 127, 0); K.push(GRASSY.has(c) && Math.max(h[0][1] - h[0][0], h[1][1] - h[1][0]) < 0.7 ? C.DIRT : C.WALL); v++; }
          skirt.push(...((e[2] - p[2]) * s[0] - (e[0] - p[0]) * s[1] < 0 ? [o, o + 1, o + 2, o, o + 2, o + 3] : [o, o + 2, o + 1, o, o + 3, o + 2]));
        });
      }
      all = next;
    });
    if (!hit) { out.push(...I); continue; }
    for (const F of all) {
      const k = v; for (const p of F) { P.push(p[0], p[1], p[2]); M.push(p[3] * 127, p[4] * 127, p[5] * 127, 0); K.push(c); v++; }
      for (let i = 2; i < F.length; i++) if (area(F[0], F[i - 1], F[i]) > 1e-5) out.push(k, k + i - 1, k + i);
    }
  }
  if (soil >= count) laid = out.length;
  out.push(...skirt); const land = out.length;
  const join = <T extends Float32Array | Int8Array | Uint8Array | Uint32Array>(a: T, b: ArrayLike<number>): T => { const n = new (a.constructor as new (n: number) => T)(a.length + b.length); n.set(a); n.set(b, a.length); return n; };
  return { pos: join(pos, P), nrm: join(nrm, M), cls: join(cls, K), idx: join(Uint32Array.from(out), idx.subarray(count)), flat: laid, land };
}

export const PAST = 6, RISE = 0.8, FAR = 0.6, /** The cut begins inside the wall. */ IN = 0.1;
/** The walls that the map has put into the banks beside streets stand on the line of a graded street, but the ground before them still slopes for a metre or two. The strip before each goes
 *  level from its foot, a little higher toward the street. Where a roadway lies before it that one says how high, for its grade is right while the foot of the wall was taken from the slope. Everything in units of the pack; `q` metres to one of them. */
export function fronts(a: Record<string, any>, q: number, wide = 4.6): Room[] {
  const { dex, dez, dek, det } = a, out: Room[] = [], N_ = new Map<string, [number, number, number, number]>(), key = (x: number, z: number) => `${x},${z}`; if (!dek) return out;
  const at = (i: number) => { const [ax, az, bx, bz] = [0, 1, 2, 3].map((n) => dex[i * 4 + n] * q), l = Math.hypot(bx - ax, bz - az) || 1; return { ax, az, bx, bz, l, nx: -(bz - az) / l, nz: (bx - ax) / l }; }, I: number[] = [];
  for (let i = 0; i < dek.length; i++) if (dek[i] === 5) { const e = at(i); if (e.l < 0.05) continue; I.push(i); for (const n of [0, 2]) { const k = key(dex[i * 4 + n], dex[i * 4 + n + 1]), v = N_.get(k) ?? [0, 0, -1e9, 0]; N_.set(k, [v[0] + e.nx, v[1] + e.nz, Math.max(v[2], dez[i * 2 + n / 2] * 0.01 - det[i] * 0.1 + 0.42), v[3] + 1]); } } // a wall is as thick as its higher end needs, so the true foot is the highest of those found at a corner
  // The nearest roadway in front of every corner of a wall, two metres of it: beyond may lie another one, lower.
  // A corner on the edge of the block is asked again by the next one, and both have to say the same: there only the heights they share count.
  const edge = (v: number) => (v < 0.02 ? 0 : v > 255.98 ? 128 : -1), h = a.hgt as Int16Array, road = (x: number, z: number, u: number, v: number) => { let y = Infinity, n = 0; const ex = edge(x), ez = edge(z); for (let d = 1.5; d < 9.5 && n < 4; d += 0.5) { const X_ = x + u * d, Z_ = z + v * d, m = ex < 0 && ez < 0 ? 0 : 0.8, X = Math.min(255.9, Math.max(0, X_)), Z = Math.min(255.9, Math.max(0, Z_)); if (Math.abs(X_ - X) > m + 0.1 || Math.abs(Z_ - Z) > m + 0.1 || !m && (X_ !== X || Z_ !== Z)) break; const c = a.cls[Math.floor(Z * 2) * 512 + Math.floor(X * 2)]; if (c === C.STREET || c === C.HIGHWAY) { n++; const i = Math.min(127, X / 2 | 0), j = Math.min(127, Z / 2 | 0), [i0, i1] = ex < 0 ? [i, i + 1] : [ex, ex], [j0, j1] = ez < 0 ? [j, j + 1] : [ez, ez]; y = Math.min(y, Math.min(h[j0 * 129 + i0], h[j0 * 129 + i1], h[j1 * 129 + i0], h[j1 * 129 + i1]) * 0.01); } } return y; };
  for (const [k, v] of N_) { const [x, z] = k.split(',').map((n) => +n * q), l = Math.hypot(v[0], v[1]) || 1, y = road(x, z, v[0] / l, v[1] / l); if (Math.abs(y - v[2]) < 3) v[2] = y + 0.04; } // farther below lies another road, at the foot of a terrace
  // The walls themselves reach down to it.
  const D = (a.det = det.slice()); for (const i of I) D[i] = Math.min(255, Math.max(D[i], Math.ceil((Math.max(...[0, 1].map((n) => dez[i * 2 + n] * 0.01 - N_.get(key(dex[i * 4 + n * 2], dex[i * 4 + n * 2 + 1]))![2])) + 0.4) * 10)));
  for (let i = 0; i < dek.length; i++) if (dek[i] === 6) for (const n of [0, 1]) { const v = N_.get(key(dex[i * 4 + n * 2], dex[i * 4 + n * 2 + 1])); if (v) D[i] = Math.min(255, Math.max(D[i], Math.ceil((dez[i * 2 + n] * 0.01 - v[2] + 0.4) * 10))); }
  for (const i of I) {
    const e = at(i), foot = (n: number) => N_.get(key(dex[i * 4 + n], dex[i * 4 + n + 1]))![2], far = (x: number, z: number, n: number, wide_ = wide) => { const [u, v] = N_.get(key(dex[i * 4 + n], dex[i * 4 + n + 1]))!, l = Math.hypot(u, v) || 1, c = Math.max(0.5, (u * e.nx + v * e.nz) / l); return [x + ((u / l) * wide_) / c, z + ((v / l) * wide_) / c]; };
    const [fa, fb] = [far(e.ax, e.az, 0), far(e.bx, e.bz, 2)], ya = foot(0), yb = foot(2), X = [e.ax, e.bx, fa[0], fb[0]], Z = [e.az, e.bz, fa[1], fb[1]];
    // Where a wall ends the strip goes on for a few metres and climbs, so that no step lies across the walk.
    for (const [n, x, z, f, y, s] of [[0, e.ax, e.az, fa, ya, -1], [2, e.bx, e.bz, fb, yb, 1]] as [number, number, number, number[], number, number][]) if (N_.get(key(dex[i * 4 + n], dex[i * 4 + n + 1]))![3] < 2) {
      const u = (e.nz * s) * PAST, v = (-e.nx * s) * PAST, P = [x, z, f[0], f[1], x + u, z + v, f[0] + u, f[1] + v], U = [0, 2, 4, 6].map((k) => P[k]), V = [1, 3, 5, 7].map((k) => P[k]);
      // Not into a road that lies higher up there.
      if ([0.2, 0.45, 0.7, 1].some((t) => [0.1, 0.5, 0.95].some((w) => { const X = x + (f[0] - x) * w + u * t, Z = z + (f[1] - z) * w + v * t; if (X < 0 || Z < 0 || X > 255.9 || Z > 255.9) return false; const c = a.cls[Math.floor(Z * 2) * 512 + Math.floor(X * 2)]; return (c === C.STREET || c === C.HIGHWAY) && h[Math.round(Z / 2) * 129 + Math.round(X / 2)] * 0.01 > y + 1; }))) continue;
      out.push({ box: [Math.min(...U), Math.min(...V), Math.max(...U), Math.max(...V)], cut: Float32Array.of(x, z, ...f, y, y + FAR, x + u, z + v, f[0] + u, f[1] + v, y + RISE, y + FAR + RISE) });
    }
    out.push({ box: [Math.min(...X) - 2 * IN, Math.min(...Z) - 2 * IN, Math.max(...X) + 2 * IN, Math.max(...Z) + 2 * IN], cut: Float32Array.of(...far(e.ax, e.az, 0, -IN), ...fa, ya, ya + FAR, ...far(e.bx, e.bz, 2, -IN), ...fb, yb, yb + FAR) });
  }
  return out;
}
