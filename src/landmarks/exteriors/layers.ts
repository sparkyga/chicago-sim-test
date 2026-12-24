import * as THREE from 'three';
import { Shape, type ShapeGeo } from '../../world/build/shape';

/** What is narrower on the screen than this many pixels is not drawn: it would only flicker. Bars, posts and wires stand free against the sky and show
 *  up to three times as far. Signs go a little earlier, when nobody can read them. */
const PX = 1.5, FREE = 3, SIGN_PX = 4;
/** Sizes in steps of 15 %, from one centimetre up. */
const STEPS = 56, step = (w: number) => Math.max(0, Math.min(STEPS - 1, Math.floor(Math.log(Math.max(w, 1e-6) / 0.01) / Math.log(1.15))));

/** A shape that remembers how wide its posts, pipes and balls are as a whole, because each of their faces is much narrower. */
export class Sized extends Shape {
  /** Index from, index to, width. */
  readonly whole: number[] = [];
  private one<R>(w: number, f: () => R): R { const a = this.idx.n, r = f(); this.whole.push(a, this.idx.n, w); return r; }
  override beam(...a: Parameters<Shape['beam']>) { return this.one(FREE * a[2], () => super.beam(...a)); }
  override cyl(...a: Parameters<Shape['cyl']>) { const r = Math.max(a[4], a[5]); return this.one(2 * r * (r < 0.15 ? FREE : 1), () => super.cyl(...a)); }
  override disc(...a: Parameters<Shape['disc']>) { return this.one(2 * a[3], () => super.disc(...a)); }
  override wheel(...a: Parameters<Shape['wheel']>) { return this.one(2 * a[3], () => super.wheel(...a)); }
  override ball(...a: Parameters<Shape['ball']>) { return this.one(2 * [a[3], a[4], a[5]].sort((p, q) => q - p)[1], () => super.ball(...a)); }
  override tube(...a: Parameters<Shape['tube']>) { const r = Math.max(...a[1].map((q) => (typeof q === 'number' ? q : Math.max(...q)))); return this.one(2 * r * (r < 0.15 ? FREE : 1), () => super.tube(...a)); }
}

/** How much of a sorted index to draw so that everything from a certain size on is there. */
export interface Layers { /** Number of indices with pieces at least `w` metres wide. */ from: (w: number) => number }

/** A closed block with walls on all sides: its outline as x, z, x, z …, and from where to where it goes up. */
export interface Closed { ring: number[]; y0: number; y1: number }
/** Says for every corner in which of the blocks it is buried, a bit each. The first 31 blocks count. */
function buried(pos: Float32Array, blocks: Closed[]): Uint32Array | null {
  if (!blocks.length) return null;
  const n = pos.length / 3, out = new Uint32Array(n), E = 0.02;
  blocks.slice(0, 31).forEach(({ ring: r, y0, y1 }, b) => {
    const X = r.filter((_, i) => i % 2 === 0), Z = r.filter((_, i) => i % 2), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z), m = X.length;
    for (let i = 0; i < n; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
      if (y < y0 || y > y1 - E || x < x0 || x > x1 || z < z0 || z > z1) continue;
      let c = false, near = Infinity;
      for (let j = 0, k = m - 1; j < m; k = j++) { const ax = X[j], az = Z[j], dx = X[k] - ax, dz = Z[k] - az; if (az > z !== Z[k] > z && x < (dx * (z - az)) / dz + ax) c = !c; const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); near = Math.min(near, Math.hypot(x - ax - dx * t, z - az - dz * t)); }
      if (c && near > E) out[i] |= 1 << b;
    }
  });
  return out;
}

/** Put the triangles of a model in order, the widest pieces first. `whole` lists parts that count as one piece. What has no area or is buried in one of the closed blocks goes. */
export function sortBySize(g: ShapeGeo, whole: number[], blocks: Closed[] = []): Layers {
  const { pos, idx } = g, n = idx.length / 3, at = new Uint8Array(n), count = new Uint32Array(STEPS + 1), under = buried(pos, blocks), GONE = 255;
  for (let t = 0; t < n; t++) {
    const a = idx[t * 3] * 3, b = idx[t * 3 + 1] * 3, c = idx[t * 3 + 2] * 3, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2], wx = ux - vx, wy = uy - vy, wz = uz - vz;
    // Its height over the longest side: the width of the strip it is half of.
    at[t] = step(Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / Math.sqrt(Math.max(ux * ux + uy * uy + uz * uz, vx * vx + vy * vy + vz * vz, wx * wx + wy * wy + wz * wz, 1e-12)));
  }
  for (let i = 0; i < whole.length; i += 3) { const k = step(whole[i + 2]); for (let t = whole[i] / 3; t < whole[i + 1] / 3; t++) if (at[t] < k) at[t] = k; }
  for (let t = 0; t < n; t++) {
    const a = idx[t * 3], b = idx[t * 3 + 1], c = idx[t * 3 + 2], same = (i: number, j: number) => pos[i * 3] === pos[j * 3] && pos[i * 3 + 1] === pos[j * 3 + 1] && pos[i * 3 + 2] === pos[j * 3 + 2];
    if ((under && under[a] & under[b] & under[c]) || same(a, b) || same(b, c) || same(a, c)) at[t] = GONE; else count[at[t]]++;
  }
  // `ends[k]`: how many triangles are of step k or wider.
  const ends = new Uint32Array(STEPS + 1); for (let k = STEPS - 1; k >= 0; k--) ends[k] = ends[k + 1] + count[k];
  const next = ends.slice(1), out = idx.slice(0, ends[0] * 3); // where the next one of each step goes: after all wider ones
  for (let t = 0; t < n; t++) if (at[t] !== GONE) { const o = next[at[t]]++ * 3; out[o] = idx[t * 3]; out[o + 1] = idx[t * 3 + 1]; out[o + 2] = idx[t * 3 + 2]; }
  g.idx = out;
  return { from: (w) => ends[step(w)] * 3 };
}

/** One mesh whose smaller pieces are left out from far away. */
export class Layered {
  /** Where the model stands, in columns of 16 m: it may go round a corner, and one box would hold everything inside the bend. */
  private boxes: THREE.Box3[];
  private now = -1;
  constructor(readonly mesh: THREE.Mesh, private from: (w: number) => number, private px = PX) {
    const P = mesh.geometry.getAttribute('position'), cells = new Map<number, THREE.Box3>(), v = new THREE.Vector3(), C = 16;
    for (let i = 0; i < P.count; i++) { v.set(P.getX(i), P.getY(i), P.getZ(i)); const k = Math.floor(v.x / C) * 4096 + Math.floor(v.z / C); let b = cells.get(k); if (!b) cells.set(k, (b = new THREE.Box3())); b.expandByPoint(v); }
    this.boxes = [...cells.values()];
  }
  private far(eye: THREE.Vector3) { let d = Infinity; for (const b of this.boxes) d = Math.min(d, b.distanceToPoint(eye)); return d; }
  /** Indices to draw for an eye at a place given in the frame of the mesh, with a lens that shows one metre at one metre `focal` pixels wide. */
  count(eye: THREE.Vector3, focal: number) { return this.from((this.far(eye) * this.px) / focal); }
  /** Says whether anything is left to draw. */
  see(eye: THREE.Vector3, focal: number): boolean { const n = this.count(eye, focal); if (n !== this.now) { this.now = n; this.mesh.geometry.setDrawRange(0, n); } return n > 0; }
}
export { SIGN_PX };
