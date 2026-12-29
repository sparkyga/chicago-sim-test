/** Upright cuts in the ground. The survey knows a height every two metres, so below a bridge the bank slopes down across the sidewalk instead of standing behind a wall. A room is a strip of
 *  ground between two walls with a floor of its own: the triangles of the ground are cut exactly along its edge, inside they go down to the floor, outside everything stays as it is. */
export interface Room { /** x0, z0, x1, z1 in chunk metres, as everything here. */ box: number[]; /** Cross-sections one after the other: x and z on the left, on the right, height of the floor on the left and on the right. */ cut: Float32Array }
const N = 6;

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
  const { pos, nrm, cls, idx } = g, out: number[] = [], P: number[] = [], M: number[] = [], K: number[] = []; let laid = soil, v = cls.length;
  for (let t = 0; t < count; t += 3) {
    if (t === soil) laid = out.length;
    const I = [idx[t], idx[t + 1], idx[t + 2]], X = I.map((i) => pos[i * 3]), Z = I.map((i) => pos[i * 3 + 2]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z);
    const R = rooms.filter(({ box: b }) => x0 < b[2] && x1 > b[0] && z0 < b[3] && z1 > b[1]);
    if (!R.length) { out.push(...I); continue; }
    const c = cls[I[0]]; let rest: V[][] = [I.map((i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], nrm[i * 4] / 127, nrm[i * 4 + 1] / 127, nrm[i * 4 + 2] / 127, pos[i * 3 + 1] - bare(pos[i * 3], pos[i * 3 + 2])])], hit = false; const done: V[][] = [];
    for (const r of R) planes(r).forEach((L, i) => {
      const next: V[][] = [];
      for (const F of rest) {
        let inn = F; const off: V[][] = [];
        for (const s of L) { const [a, b] = split(inn, s); if (b.length) off.push(b); inn = a; if (!a.length) break; }
        if (!inn.length || !inn.some((p, k) => k > 1 && area(inn[0], inn[k - 1], p) > 1e-5)) { next.push(F); continue; }
        hit = true; next.push(...off);
        done.push(inn.map((p) => { const y = Math.min(p[1], level(r, i, p[0], p[2]) + p[6]), up = p[1] - y > 0.03 && p[4] > 0.4; return up ? [p[0], y, p[2], 0, 1, 0, p[6]] : [p[0], y, ...p.slice(2)]; }));
      }
      rest = next;
    });
    if (!hit) { out.push(...I); continue; }
    for (const F of [...done, ...rest]) {
      const k = v; for (const p of F) { P.push(p[0], p[1], p[2]); M.push(p[3] * 127, p[4] * 127, p[5] * 127, 0); K.push(c); v++; }
      for (let i = 2; i < F.length; i++) if (area(F[0], F[i - 1], F[i]) > 1e-5) out.push(k, k + i - 1, k + i);
    }
  }
  if (soil >= count) laid = out.length;
  const all = <T extends Float32Array | Int8Array | Uint8Array | Uint32Array>(a: T, b: ArrayLike<number>): T => { const n = new (a.constructor as new (n: number) => T)(a.length + b.length); n.set(a); n.set(b, a.length); return n; };
  return { pos: all(pos, P), nrm: all(nrm, M), cls: all(cls, K), idx: all(Uint32Array.from(out), idx.subarray(count)), laid };
}
