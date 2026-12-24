import * as THREE from 'three';
import { HeightGrid } from '../../world/build/ground';
import { C, RAISE } from '../../world/classes';
import type { Chunk, World } from '../../world/world';
import { CONCOURSE_Y, DIAMOND, DUGOUTS, FIELD, FT, SHEFFIELD_X, S_SHOPS, at, diamondY, fieldY, inside, locate, street, toHome, type Dugout, type P2 } from './plan';

/** The mapped terrain runs straight through the building: a hill where the seats are, and nothing below street level.
 *  Here it is cut out along the outer walls, and the height of the ground inside comes from `groundAt`. */

const xs = (r: readonly P2[]) => [Math.min(...r.map((p) => p[0])), Math.max(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1])), Math.max(...r.map((p) => p[1]))];
/** The outer walls, a little inside their outer face. */
export const CUT: P2[] = [
  [-539.85, -3208.4], [-539.85, -3217.2], [-505.5, -3218.1], [-385.3, -3220.9], [-379.7, -3217.9], [-374.9, -3213.6], [-372.4, -3210.6], [-368.6, -3204.6], [-367.1, -3114.3], [SHEFFIELD_X - 0.2, -3113.6], [SHEFFIELD_X - 0.2, -3073.2],
  at(52, 24.2), ...Array.from({ length: 53 }, (_, i) => at(52 - i, 29.4)),
];
const [CX0, CX1, CZ0, CZ1] = xs(CUT), [FX0, FX1, FZ0, FZ1] = xs(FIELD);
export const inCut = (x: number, z: number) => x > CX0 && x < CX1 && z > CZ0 && z < CZ1 && inside(CUT, x, z);
export const inField = (x: number, z: number) => x > FX0 && x < FX1 && z > FZ0 && z < FZ1 && inside(FIELD, x, z);

/** Grass of the field. Between it and the walls lies the warning track. */
export const GRASS: P2[] = [
  [-492.08, -3136.87], [-488.85, -3177.8], [-490.31, -3193.8], [-490.39, -3196.88], [-489.51, -3198.99], [-487.89, -3200.9], [-486.06, -3201.78], [-467.87, -3201.84], [-466.77, -3201.62], [-463.76, -3198.78], [-428.47, -3195.12],
  [-419.74, -3193.88], [-412.33, -3191.68], [-405.58, -3187.73], [-399.79, -3182.18], [-395.75, -3175.02], [-393.55, -3168.87], [-389.15, -3136.5], [-386.73, -3131.53], [-385.48, -3120.63], [-385.92, -3118.8], [-387.09, -3117.2],
  [-406.17, -3114.64], [-463.91, -3092.2], [-484.89, -3091.77], [-487.17, -3092.06], [-488.85, -3093.23], [-490.84, -3095.2], [-491.57, -3097.69],
];
/** Is it dirt here? The same shapes are drawn by the shader in field.ts. */
export function isDirt(x: number, z: number) {
  const [f, r] = toHome(x, z), a = (f + r) * Math.SQRT1_2, b = (f - r) * Math.SQRT1_2, B = 90 * FT, near = (p: P2, d: number) => Math.hypot(x - p[0], z - p[1]) < d;
  if (!inside(GRASS, x, z) || near(DIAMOND.mound, DIAMOND.moundR) || Math.hypot(f - 0.3, r) < DIAMOND.plateR) return true;
  if (near(DIAMOND.first, DIAMOND.plateR) || near(DIAMOND.second, DIAMOND.plateR) || near(DIAMOND.third, DIAMOND.plateR)) return a > -0.9 && b > -0.9;
  if (a > 0.9 && a < B - 0.9 && b > 0.9 && b < B - 0.9) return false;
  if (Math.max(a, b) < B - 0.9) return Math.min(a, b) > -0.9;
  return Math.min(a, b) > -1.6 && near(DIAMOND.rubber, DIAMOND.dirtR);
}

/** Position along and into a dugout: u from its first end, w from the wall away from the field. */
export const inDugout = (d: Dugout, x: number, z: number): P2 & { l: number } => {
  const dx = x - d.a[0], dz = z - d.a[1], l = Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1]), ux = (d.b[0] - d.a[0]) / l, uz = (d.b[1] - d.a[1]) / l;
  return Object.assign([dx * ux + dz * uz, dx * d.n[0] + dz * d.n[1]] as P2, { l });
};
/** The steps down begin this far out in the warning track, and end as far in. */
export const STEP_OUT = 0.8;
function dugoutY(d: Dugout, x: number, z: number): number | null {
  const q = inDugout(d, x, z), [u, w] = q;
  if (u < 0 || u > q.l || w > d.depth || w < -STEP_OUT) return null;
  const top = fieldY(x, z);
  if (u < d.step || u > q.l - d.step) return Math.max(d.floor, top - ((w + STEP_OUT) / (STEP_OUT * 2)) * (top - d.floor));
  return w < 0 ? null : d.floor;
}

const mix = (a: number, b: number, f: number) => a + (b - a) * Math.min(1, Math.max(0, f));
/** Halls behind the gates in the grandstand: frames, with the street outside. */
export const HALLS: [number, number][] = [[12, 14], [24, 28]];
/** The pavement in front of these gates as it is drawn, at every frame. The floors of the halls end just below it. */
const DOORSTEP: Record<number, number> = { 12: 8.568, 13: 8.541, 14: 8.544, 24: 8.176, 25: 8.166, 26: 8.162, 27: 8.158, 28: 8.149 };
const doorstep = (k: number) => { const i = Math.floor(k), a = DOORSTEP[i] ?? street(k), b = DOORSTEP[i + 1] ?? a; return a + (b - a) * (k - i) - 0.012; };
/** Offsets between which the floor of a hall slopes. */
export const HALL_S = [S_SHOPS + 1, 26];
/** Level of the concourse under the stands. It drops from the street to the level of the field inside the gate halls. */
export function concourseY(k: number, s: number) {
  let y = CONCOURSE_Y;
  if (k < 3) y = mix(7.62, CONCOURSE_Y, (k + 0.6) / 3.4); else if (k > 49) y = mix(CONCOURSE_Y, 6.02, (k - 49) / 3.2);
  if (s > HALL_S[0]) for (const [a, b] of HALLS) if (k >= a - 0.02 && k <= b + 0.02) y = mix(CONCOURSE_Y, doorstep(Math.min(b, Math.max(a, k))), (s - HALL_S[0]) / (HALL_S[1] - HALL_S[0]));
  return y;
}
/** Gate of a corner yard. The sidewalk lies higher than the yard, so the floor climbs over the last `run` metres before the line from a to b
 *  on which the ground of the city is cut. `ya` and `yb` are the heights of the sidewalk at both ends of it. */
export interface Sill { a: P2; b: P2; ya: number; yb: number; run: number }
export const SILLS: Record<'left' | 'right', Sill> = { left: { a: [-539.85, -3217.2], b: [-505.5, -3218.1], ya: 7.926, yb: 7.45, run: 3 }, right: { a: [SHEFFIELD_X - 0.2, -3073.2], b: at(52, 24.2), ya: 6.134, yb: 6.378, run: 3 } };
/** Metres along that line from a, metres from it, and its length. */
const beside = ({ a, b }: Sill, x: number, z: number) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l; return { u: (x - a[0]) * ux + (z - a[1]) * uz, d: Math.abs((x - a[0]) * uz - (z - a[1]) * ux), l }; };
const climb = (s: Sill, x: number, z: number, y: number) => { const { u, d, l } = beside(s, x, z), top = s.ya + ((s.yb - s.ya) * u) / l - 0.012; return top > y ? mix(top, y, d / s.run) : y; };
/** Lines on which a drawn floor has to be cut to follow the slope: where it ends, and some across, through the whole yard, so that all pieces share their corners. */
export function creases(s: Sill): [P2, P2][] {
  const { a, b, run } = s, l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, side = inside(CUT, a[0] + ux - uz, a[1] + uz + ux) ? 1 : -1, p = (u: number, d: number): P2 => [a[0] + ux * u - uz * side * d, a[1] + uz * u + ux * side * d], n = Math.ceil(l / 2.5);
  return [[p(-2, run), p(l + 2, run)], ...Array.from({ length: n - 1 }, (_, i): [P2, P2] => [p((l * (i + 1)) / n, -1), p((l * (i + 1)) / n, 60)])];
}
const serviceY = (x: number) => mix(fieldY(-376.4, -3120), 5.82, (x + 376.4) / 9.8), rightY = (x: number, z: number) => climb(SILLS.right, x, z, mix(6.12, 5.84, (-3073 - z) / 40)), leftY = (x: number, z: number) => climb(SILLS.left, x, z, mix(7.76, 7.5, (x + 540) / 44));
export const yardY = { left: leftY, right: rightY, service: serviceY, /** Passage from the right field yard to the drive. */ pass: (x: number, z: number) => mix(rightY(x, -3113.4), serviceY(x), (-3113.4 - z) / 4.3), lobby: 5.42 };

/** Lowest floor one can stand on anywhere inside the outer walls. */
export function groundAt(x: number, z: number): number {
  for (const d of DUGOUTS) { const y = dugoutY(d, x, z); if (y !== null) return y; }
  if (inField(x, z)) return diamondY(x, z);
  if (z < -3190 && x > -400) return yardY.lobby;
  if (x > -377 && z < -3113.4) return z > -3117.7 ? yardY.pass(x, z) : z > -3123 ? yardY.service(x) : yardY.lobby;
  if (x > -373 && z < -3064) return yardY.right(x, z);
  if (z < -3208 && x > -495.85) return yardY.lobby;
  const { k, s } = locate(x, z);
  if (k < (s > 17.9 ? 0.01 : -0.6) && s < 31) return yardY.left(x, z);
  return concourseY(k, s);
}
const classOf = (x: number, z: number) => (inField(x, z) ? (isDirt(x, z) ? C.INFIELD : C.PITCH) : C.PAVED);

class Regraded extends HeightGrid {
  constructor(base: HeightGrid, private x0: number, private z0: number) { super(base.h, base.n, base.step); }
  at(x: number, z: number) { const X = x + this.x0, Z = z + this.z0; return inCut(X, Z) ? groundAt(X, Z) - RAISE[C.PAVED] : super.at(x, z); }
}

type V = number[]; // x, y, z, nx, ny, nz
/** Cut a convex piece in two along the line through a and b, where that part of the line crosses it. */
export function split(piece: V[], ax: number, az: number, bx: number, bz: number): V[][] {
  const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, d = piece.map((p) => (p[0] - ax) * uz - (p[2] - az) * ux);
  if (d.every((q) => q >= -1e-4) || d.every((q) => q <= 1e-4)) return [piece];
  const P: V[] = [], N: V[] = [];
  let t0 = Infinity, t1 = -Infinity;
  piece.forEach((p, i) => {
    const q = piece[(i + 1) % piece.length], e = d[i], g = d[(i + 1) % piece.length];
    if (e >= -1e-4) P.push(p);
    if (e <= 1e-4) N.push(p);
    if ((e > 1e-4 && g < -1e-4) || (e < -1e-4 && g > 1e-4)) { const f = e / (e - g), c = p.map((v, j) => v + (q[j] - v) * f); P.push(c); N.push(c); const t = (c[0] - ax) * ux + (c[2] - az) * uz; t0 = Math.min(t0, t); t1 = Math.max(t1, t); } else if (Math.abs(e) <= 1e-4) { const t = (p[0] - ax) * ux + (p[2] - az) * uz; t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
  });
  return t1 < 1e-4 || t0 > l - 1e-4 || P.length < 3 || N.length < 3 ? [piece] : [P, N];
}

const SKIRT = 0.5;
/** Take the triangles inside the ring out of a ground mesh and trim those that cross it. */
function carve(g: THREE.BufferGeometry, ring: P2[]) {
  const P = g.getAttribute('position').array as Float32Array, N = g.getAttribute('normal').array as Int8Array, K = g.getAttribute('cls').array as Uint8Array, I = g.index!.array, n0 = P.length / 3;
  const [x0, x1, z0, z1] = xs(ring), idx: number[] = [], pos: number[] = [], nrm: number[] = [], cls: number[] = [];
  let changed = false;
  for (let t = 0; t < I.length; t += 3) {
    const v = [I[t], I[t + 1], I[t + 2]], X = v.map((i) => P[i * 3]), Z = v.map((i) => P[i * 3 + 2]), a0 = Math.min(...X), a1 = Math.max(...X), b0 = Math.min(...Z), b1 = Math.max(...Z);
    if (a1 < x0 || a0 > x1 || b1 < z0 || b0 > z1) { idx.push(...v); continue; }
    let pieces: V[][] = [v.map((i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 4], N[i * 4 + 1], N[i * 4 + 2]])];
    for (let i = 0; i < ring.length; i++) {
      const p = ring[i], q = ring[(i + 1) % ring.length];
      if (Math.max(p[0], q[0]) < a0 || Math.min(p[0], q[0]) > a1 || Math.max(p[1], q[1]) < b0 || Math.min(p[1], q[1]) > b1) continue;
      pieces = pieces.flatMap((c) => split(c, p[0], p[1], q[0], q[1]));
    }
    const mid = (c: V[]) => inside(ring, c.reduce((s, p) => s + p[0], 0) / c.length, c.reduce((s, p) => s + p[2], 0) / c.length), left = pieces.filter((c) => !mid(c));
    if (left.length === pieces.length) { idx.push(...v); continue; }
    changed = true;
    for (const c of left) {
      const o = n0 + cls.length;
      for (const p of c) { pos.push(p[0], p[1], p[2]); nrm.push(p[3], p[4], p[5], 0); cls.push(K[v[2]]); }
      for (let i = 1; i + 1 < c.length; i++) idx.push(o, o + i, o + i + 1);
      // Where the cut lies in a gate, one sees its edge from inside: a face like that of a curb, down to below the floor there.
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l;
        c.forEach((p, j) => {
          const q = c[(j + 1) % c.length], off = (e: V) => Math.abs((e[0] - a[0]) * uz - (e[2] - a[1]) * ux);
          if (off(p) > 2e-3 || off(q) > 2e-3) return;
          const s = (p[0] - a[0]) * ux + (p[2] - a[1]) * uz, t = (q[0] - a[0]) * ux + (q[2] - a[1]) * uz, lo = Math.max(0, Math.min(s, t)), hi = Math.min(l, Math.max(s, t));
          if (hi - lo < 1e-3) return;
          const e = (d: number) => { const f = (d - s) / (t - s); return p.map((w, n) => w + (q[n] - w) * f); }, g = s < t ? [e(lo), e(hi)] : [e(hi), e(lo)], sg = s < t ? 1 : -1, m = n0 + cls.length; // the piece lies on the left of p to q, seen from above, so the hole is on its right
          for (const [w, h] of [[g[0], 0], [g[0], SKIRT], [g[1], SKIRT], [g[1], 0]] as const) { pos.push(w[0], w[1] - h, w[2]); nrm.push(-uz * sg * 127, 0, ux * sg * 127, 0); cls.push(C.CURB); }
          idx.push(m, m + 1, m + 2, m, m + 2, m + 3);
        });
      }
    }
  }
  if (!changed) return;
  const join = <T extends Float32Array | Int8Array | Uint8Array>(a: T, b: number[]) => { const r = new (a.constructor as new (n: number) => T)(a.length + b.length); r.set(a); r.set(b, a.length); return r; };
  g.setAttribute('position', new THREE.BufferAttribute(join(P, pos), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(join(N, nrm), 4, true));
  g.setAttribute('cls', new THREE.BufferAttribute(join(K, cls), 1));
  g.setIndex(new THREE.BufferAttribute(n0 + cls.length < 65536 ? new Uint16Array(idx) : new Uint32Array(idx), 1));
}

/** The whole block of the ballpark is paved with brick, from the walls to the curbs and across the plaza. The map has it as sidewalk, plaza, gravel path and strips of grass. */
const BLOCK: P2[] = [[-543.5, -3026.3], [-358.6, -3021.7], [-361.5, -3227], [-663.5, -3227]], [BX0, BX1, BZ0, BZ1] = xs(BLOCK), PAVING = new Set<number>([C.PATH, C.PLAZA, C.SIDEWALK, C.PAVED, C.STEPS]), SOFT = new Set<number>([C.LAWN, C.GRASS, C.FLOWERS]);
/** The one lawn that stays. */
const LAWN: P2[] = [[-601.6, -3152], [-589.6, -3132.6], [-581.5, -3131.4], [-571, -3134.4], [-567.8, -3138.6], [-564.6, -3139.6], [-564.6, -3157.2], [-568.6, -3162.6], [-577.4, -3162.8], [-595.8, -3158.9], [-601.4, -3156.6]];
function repave(c: Chunk) {
  if (c.x0 > BX1 || c.x0 + 256 < BX0 || c.z0 > BZ1 || c.z0 + 256 < BZ0) return;
  const here = (x: number, z: number) => x > BX0 && x < BX1 && z > BZ0 && z < BZ1 && inside(BLOCK, x, z), turns = (k: number, x: number, z: number) => PAVING.has(k) || (SOFT.has(k) && !inside(LAWN, x, z));
  for (const o of c.group.children) if (o instanceof THREE.Mesh && !(o instanceof THREE.InstancedMesh) && o.geometry.getAttribute('cls') && o.geometry.getAttribute('normal')) {
    const P = o.geometry.getAttribute('position'), K = o.geometry.getAttribute('cls') as THREE.BufferAttribute, I = o.geometry.index!;
    // By triangle: a corner may be shared with a piece that stays as it is.
    for (let t = 0; t < I.count; t += 3) { const v = [I.getX(t), I.getX(t + 1), I.getX(t + 2)]; const x = (P.getX(v[0]) + P.getX(v[1]) + P.getX(v[2])) / 3 + c.x0, z = (P.getZ(v[0]) + P.getZ(v[1]) + P.getZ(v[2])) / 3 + c.z0; if (here(x, z)) for (const i of v) if (turns(K.getX(i), x, z)) K.setX(i, C.BRICKS); }
    K.needsUpdate = true;
  }
  if (c.cls) for (let i = 0; i < c.cls.length; i++) { const x = c.x0 + ((i % 512) + 0.5) / 2, z = c.z0 + (Math.floor(i / 512) + 0.5) / 2; if (here(x, z) && turns(c.cls[i], x, z)) c.cls[i] = C.BRICKS; }
}

function regrade(c: Chunk) {
  if (c.x0 > CX1 || c.x0 + 256 < CX0 || c.z0 > CZ1 || c.z0 + 256 < CZ0) return;
  const ring = CUT.map(([x, z]): P2 => [x - c.x0, z - c.z0]);
  for (const o of c.group.children) if (o instanceof THREE.Mesh && !(o instanceof THREE.InstancedMesh) && o.geometry.getAttribute('cls') && o.geometry.getAttribute('normal')) carve(o.geometry, ring);
  c.H = new Regraded(c.H, c.x0, c.z0);
  // What is underfoot, for steps, wheels and dust.
  if (!c.cls) return;
  const X: number[] = [];
  for (let v = 0; v < 512; v++) {
    const z = c.z0 + (v + 0.5) / 2;
    if (z < CZ0 || z > CZ1) continue;
    X.length = 0;
    for (let i = 0, j = CUT.length - 1; i < CUT.length; j = i++) { const [xi, zi] = CUT[i], [xj, zj] = CUT[j]; if (zi > z !== zj > z) X.push(((xj - xi) * (z - zi)) / (zj - zi) + xi); }
    X.sort((p, q) => p - q);
    for (let i = 0; i + 1 < X.length; i += 2) for (let u = Math.max(0, Math.ceil((X[i] - c.x0) * 2 - 0.5)); u < Math.min(512, (X[i + 1] - c.x0) * 2 - 0.5); u++) c.cls[v * 512 + u] = classOf(c.x0 + (u + 0.5) / 2, z);
  }
}

/** The mapped bandstand is a plain grey box. It goes, because the plaza has a proper one: x from, x to, z from, z to. */
const BOX = [-573, -565.2, -3110.9, -3104.9];
function strike(c: Chunk, w: World) {
  if (c.x0 > BOX[1] || c.x0 + 256 < BOX[0] || c.z0 > BOX[3] || c.z0 + 256 < BOX[2]) return;
  const within = (x: number, z: number) => x > BOX[0] && x < BOX[1] && z > BOX[2] && z < BOX[3];
  for (const o of c.group.children) if (o instanceof THREE.Mesh && o.geometry.getAttribute('wuv')) {
    const P = o.geometry.getAttribute('position'), I = o.geometry.index!, X = c.x0 + o.position.x, Z = c.z0 + o.position.z;
    for (let t = 0; t < I.count; t += 3) if ([0, 1, 2].every((k) => { const v = I.getX(t + k); return within(P.getX(v) + X, P.getZ(v) + Z); })) { const v = I.getX(t); I.setX(t + 1, v); I.setX(t + 2, v); }
  }
  const dead = c.solids.prisms.filter((p) => p.minX > BOX[0] && p.maxX < BOX[1] && p.minZ > BOX[2] && p.maxZ < BOX[3]);
  w.collision.remove({ prisms: dead, segs: [], posts: [] });
  c.solids.prisms = c.solids.prisms.filter((p) => !dead.includes(p));
}

/** Call once, when the module registers. */
export function prepareGround(w: World) { w.onChunk.push((c, on) => { if (on) { repave(c); regrade(c); strike(c, w); } }); }
