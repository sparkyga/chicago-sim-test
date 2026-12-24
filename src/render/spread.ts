import * as THREE from 'three';

interface Lot { m: Float32Array; c?: Float32Array; n: number; x: number; z: number }
/** One drawn version, with a geometry for each distance band, and whether it is wanted in the current season. */
export interface Kind { lod: THREE.BufferGeometry[]; mat: THREE.Material; /** For shadows, where the shader moves the shape. */ depth?: THREE.Material; show?: () => boolean; /** Lies flat on the ground and is drawn in this many bands only. */ flat?: number }
interface Band { im: THREE.InstancedBufferAttribute; ic: THREE.InstancedBufferAttribute | null; meshes: THREE.InstancedMesh[]; n: number }

/** Trees or cars from every loaded chunk, sorted by distance into bands with less and less detail.
 *  One draw call per kind and band, however many chunks there are. */
export class Spread {
  readonly root = new THREE.Group();
  private lots = new Map<number, Lot>();
  private bands: Band[];
  private at: [number, number] = [1e9, 1e9];
  private dirty = false;

  /** `edges`: outer distance of each band. `cast`: how many bands throw shadows. */
  constructor(private kinds: Kind[], private paint: boolean, public edges: number[], public cast: number) { this.bands = edges.map((_, i) => this.make(64, i)); }

  private make(cap: number, i: number): Band {
    const im = new THREE.InstancedBufferAttribute(new Float32Array(cap * 16), 16), ic = this.paint ? new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3) : null;
    im.setUsage(THREE.DynamicDrawUsage); ic?.setUsage(THREE.DynamicDrawUsage);
    const meshes = this.kinds.map((k) => {
      const m = new THREE.InstancedMesh(k.lod[i], k.mat, 0);
      m.instanceMatrix = im;
      if (ic) m.instanceColor = ic;
      if (k.depth) m.customDepthMaterial = k.depth;
      m.frustumCulled = false; // spread around the camera in every direction
      m.receiveShadow = !k.flat; if (k.flat) m.renderOrder = 1;
      m.count = 0;
      this.root.add(m);
      return m;
    });
    return { im, ic, meshes, n: 0 };
  }

  add(key: number, t: { m: Float32Array; c?: Float32Array; n: number }, x: number, z: number) { if (t.n) { this.lots.set(key, { ...t, x, z }); this.dirty = true; } }
  remove(key: number) { if (this.lots.delete(key)) this.dirty = true; }

  /** Change the bands, for a lighter or a fuller picture. */
  set(edges: number[], cast: number) { if (edges.some((e, i) => e !== this.edges[i]) || cast !== this.cast) { this.edges = edges; this.cast = cast; this.dirty = true; } }

  /** None within r metres of a point: x, z, r. */
  without(gap: readonly [number, number, number] | null) { if (gap !== this.gap) { this.gap = gap; this.dirty = true; } }
  private gap: readonly [number, number, number] | null = null;

  /** Sort again once the camera has moved a few metres. */
  update(x: number, z: number) {
    if (this.dirty || Math.hypot(x - this.at[0], z - this.at[1]) >= 7) this.sort(x, z);
    this.bands.forEach((s, b) => this.kinds.forEach((k, i) => { const m = s.meshes[i]; m.count = s.n; m.visible = s.n > 0 && (!k.show || k.show()) && (!k.flat || b < k.flat); m.castShadow = b < this.cast && !k.flat; }));
  }

  private sort(x: number, z: number) {
    this.dirty = false;
    this.at = [x, z];
    let all = 0;
    for (const l of this.lots.values()) all += l.n;
    this.bands.forEach((s, i) => { if (s.im.count < all) { for (const m of s.meshes) { this.root.remove(m); m.dispose(); } this.bands[i] = this.make(Math.ceil(all * 1.3), i); } });
    const B = this.bands, E = this.edges.map((e) => e * e), L = E.length;
    for (const s of B) s.n = 0;
    for (const l of this.lots.values()) for (let i = 0; i < l.n; i++) {
      const o = i * 16, X = l.m[o + 12] + l.x, Z = l.m[o + 14] + l.z, d = (X - x) ** 2 + (Z - z) ** 2;
      let b = 0;
      while (b < L && d >= E[b]) b++;
      if (b === L || (this.gap && (X - this.gap[0]) ** 2 + (Z - this.gap[1]) ** 2 < this.gap[2] ** 2)) continue;
      const s = B[b], q = s.n * 16, A = s.im.array;
      for (let k = 0; k < 16; k++) A[q + k] = l.m[o + k];
      A[q + 12] = X; A[q + 14] = Z;
      if (s.ic) { const C = s.ic.array, e = i * 3, h = s.n * 3; C[h] = l.c![e]; C[h + 1] = l.c![e + 1]; C[h + 2] = l.c![e + 2]; }
      s.n++;
    }
    for (const s of B) for (const [v, w] of [[s.im, 16], [s.ic, 3]] as const) if (v && s.n) { v.clearUpdateRanges(); v.addUpdateRange(0, s.n * w); v.needsUpdate = true; }
  }
}
