import { C } from '../classes';
import type { Pack } from '../format';
import { APRONS } from './aprons';
import { lookOf } from './look';

/** What is lawn on the map: many strips between a shop and the sidewalk are, because the map only knows the sidewalk itself. */
const SOFT = new Set<number>([C.LAWN, C.GRASS, C.MEADOW, C.FLOWERS, C.DIRT]), WALK = new Set<number>([C.SIDEWALK, C.PLAZA, C.PAVED, C.STREET]);
/** How far such a strip may reach. What is deeper is a garden or a park. */
const DEEP = 5.5;
/** A strip along a wall: from A to B, one way to the street (n), how far, and what the ground beyond is. */
export interface Strip { ax: number; az: number; ux: number; uz: number; nx: number; nz: number; t0: number; t1: number; d: number; to: number }

/** The strips before the shops of a block, in metres from its corner. `at` knows the ground. */
export function strips(a: Pack['a'], size: number, at: (x: number, z: number) => number): Strip[] {
  const { bp0, pr0, rv0, vxy, vf, bflag, pz0, bgmed } = a, half = size / 2, S: Strip[] = [];
  for (let b = 0; b < a.bstyle.length; b++) {
    if (bflag[b] & 4 || !lookOf(a, b).open) continue;
    for (let q = bp0[b]; q < bp0[b + 1]; q++) {
      if (pz0[q] > bgmed[b] + (q === bp0[b] ? 200 : 40)) continue; // above the ground
      const s = rv0[pr0[q]], m = rv0[pr0[q] + 1] - s, own: (Strip | null)[] = [];
      for (let i = 0; i < m; i++) {
        const o = s + i, j = s + ((i + 1) % m), ax = half + vxy[o * 2] * 0.01, az = half + vxy[o * 2 + 1] * 0.01, dx = vxy[j * 2] * 0.01 + half - ax, dz = vxy[j * 2 + 1] * 0.01 + half - az, L = Math.hypot(dx, dz); own.push(null);
        if ((vf[o] & 3) !== 2 || L < 0.8) continue;
        const ux = dx / L, uz = dz / L, nx = -uz, nz = ux; let d = 0, to = 0, soft = 0, hard = 0;
        for (let t = 0.4; t < L; t += Math.min(1.5, Math.max(0.5, L - 0.8))) {
          let w = 0.3; while (w < 1.6 && at(ax + ux * t + nx * w, az + uz * t + nz * w) === C.BUILDING) w += 0.25;
          const from = w; while (w < DEEP && SOFT.has(at(ax + ux * t + nx * w, az + uz * t + nz * w))) w += 0.25;
          const c = at(ax + ux * t + nx * (w + 0.1), az + uz * t + nz * (w + 0.1)); if (w === from) hard++; else if (WALK.has(c) && w < DEEP) { soft++; if (w > d) d = w; if (!to || c === C.SIDEWALK) to = c; } else hard -= 0.5;
        }
        if (soft && soft + hard > 0) own[i] = { ax, az, ux, uz, nx, nz, t0: -0.2, t1: L + 0.2, d: d + 0.3, to: to === C.STREET ? C.PAVED : to };
      }
      // Round a corner the strips of both walls meet.
      own.forEach((e, i) => { if (!e) return; const p = own[(i + m - 1) % m], f = own[(i + 1) % m]; if (p) e.t0 = -Math.min(DEEP, p.d); if (f) e.t1 += Math.min(DEEP, f.d); S.push(e); });
    }
  }
  return S;
}
/** Those that reach into another block of the map than the one the shop is in, from tests/sim/aprons.mjs: both ends of the wall and how far, in decimetres of the world. */
let far: number[][] | null = null;

/** The sidewalk goes on up to the windows of a shop: no lawn before them, and so no fence and no garden either. The triangles of the ground and its raster, which everything else goes by. */
export function pave(a: Pack['a'], size: number) {
  const cls = a.cls, n = Math.round(Math.sqrt(cls?.length ?? 0)), k = n / size; if (!n || !a.gk) return;
  const at = (x: number, z: number) => (x < 0 || z < 0 || x >= size || z >= size ? -1 : cls[Math.floor(z * k) * n + Math.floor(x * k)]), S = strips(a, size, at), [X0, Z0] = (a as unknown as { at?: number[] }).at ?? [1e9, 1e9];
  for (const [ax, az, bx, bz, d] of (far ??= APRONS.split(' ').filter(Boolean).map((t) => t.split(',').map((v) => +v / 10)))) {
    const x = ax - X0 + size / 2, z = az - Z0 + size / 2, L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L; if (x < -60 || z < -60 || x > size + 60 || z > size + 60) continue;
    S.push({ ax: x, az: z, ux, uz, nx: -uz, nz: ux, t0: 0, t1: L, d, to: C.SIDEWALK });
  }
  if (!S.length) return;
  for (const e of S) for (let t = e.t0; t < e.t1; t += 0.3) for (let d = 0; d < e.d; d += 0.3) { const x = e.ax + e.ux * t + e.nx * d, z = e.az + e.uz * t + e.nz * d; if (SOFT.has(at(x, z))) cls[Math.floor(z * k) * n + Math.floor(x * k)] = e.to; }
  // The triangles: whatever lies in a strip is cut off along its four sides.
  const q = size / 65535, XY: number[] = Array.from(a.gxy as ArrayLike<number>), K: number[] = Array.from(a.gk as ArrayLike<number>), out: number[] = [], first = K.length; let todo: number[][] = [];
  for (let i = 0; i < a.gi.length; i += 3) {
    const t = [a.gi[i], a.gi[i + 1], a.gi[i + 2]]; if (!SOFT.has(K[t[0]])) { out.push(...t); continue; }
    todo.push(t);
  }
  const add = (x: number, z: number, c: number) => { XY.push(Math.max(0, Math.min(65535, Math.round(x))), Math.max(0, Math.min(65535, Math.round(z)))); K.push(c); return K.length - 1; };
  for (const e of S) {
    const next: number[][] = [], ax = e.ax / q, az = e.az / q, far = (Math.max(-e.t0, e.t1) + e.d) / q;
    /** How far a corner lies inside each of the four sides. */
    const side = [(x: number, z: number) => (x - ax) * e.ux + (z - az) * e.uz - e.t0 / q, (x: number, z: number) => e.t1 / q - (x - ax) * e.ux - (z - az) * e.uz, (x: number, z: number) => (x - ax) * e.nx + (z - az) * e.nz + 0.3 / q, (x: number, z: number) => e.d / q - (x - ax) * e.nx - (z - az) * e.nz];
    for (const t of todo) {
      const X = t.map((i) => XY[i * 2]), Z = t.map((i) => XY[i * 2 + 1]);
      if (Math.min(...X) > ax + far || Math.max(...X) < ax - far || Math.min(...Z) > az + far || Math.max(...Z) < az - far || side.some((f) => f(X[0], Z[0]) <= 0 && f(X[1], Z[1]) <= 0 && f(X[2], Z[2]) <= 0)) { next.push(t); continue; }
      let poly = t; const c = K[t[0]], rest: number[][] = [];
      for (const f of side) {
        const v = poly.map((i) => f(XY[i * 2], XY[i * 2 + 1])), I: number[] = [], O: number[] = [];
        poly.forEach((i, m) => { const w = (m + 1) % poly.length, j = poly[w]; if (v[m] >= 0) I.push(i); if (v[m] <= 0) O.push(i); if (v[m] * v[w] < 0) { const g = v[m] / (v[m] - v[w]), p = add(XY[i * 2] + (XY[j * 2] - XY[i * 2]) * g, XY[i * 2 + 1] + (XY[j * 2 + 1] - XY[i * 2 + 1]) * g, c); I.push(p); O.push(p); } });
        if (O.length > 2 && v.some((w) => w < 0)) rest.push(O); poly = I; if (poly.length < 3) break;
      }
      if (poly.length < 3) { next.push(t); continue; }
      const fan = (P: number[], to: number[][]) => { for (let m = 1; m + 1 < P.length; m++) to.push([P[0], P[m], P[m + 1]]); };
      for (const P of rest) fan(P, next);
      const inside: number[][] = []; fan(poly.map((i) => add(XY[i * 2], XY[i * 2 + 1], e.to)), inside); for (const p of inside) out.push(...p);
    }
    todo = next;
  }
  if (K.length === first) return;
  for (const t of todo) out.push(...t);
  a.gxy = Uint16Array.from(XY); a.gk = Uint8Array.from(K); a.gi = K.length > 65535 || a.gi instanceof Uint32Array ? Uint32Array.from(out) : Uint16Array.from(out);
}
