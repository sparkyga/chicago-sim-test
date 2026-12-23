import * as THREE from 'three';

interface Lot { m: Float32Array; c?: Float32Array; n: number; x: number; z: number }
/** One drawn version: a geometry for near or far, and whether it is wanted in the current season. */
export interface Kind { near: THREE.BufferGeometry; far: THREE.BufferGeometry; mat: THREE.Material; show?: () => boolean }

/** Trees or cars from every loaded chunk, sorted by distance into a detailed set and a plain one.
 *  Two draw calls per kind, however many chunks there are. */
export class Spread {
  readonly root = new THREE.Group();
  private lots = new Map<number, Lot>();
  private sets: { im: THREE.InstancedBufferAttribute; ic: THREE.InstancedBufferAttribute | null; meshes: THREE.InstancedMesh[]; n: number }[] = [];
  private at: [number, number] = [1e9, 1e9];
  private dirty = false;

  /** `split`: detailed up to here. `reach`: drawn up to here. `cast`: whether the plain ones throw shadows. */
  constructor(private kinds: Kind[], private paint: boolean, public split: number, public reach: number, private cast: boolean) { this.sets = [this.make(64, true), this.make(256, false)]; }

  private make(cap: number, near: boolean) {
    const im = new THREE.InstancedBufferAttribute(new Float32Array(cap * 16), 16), ic = this.paint ? new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3) : null;
    im.setUsage(THREE.DynamicDrawUsage); ic?.setUsage(THREE.DynamicDrawUsage);
    const meshes = this.kinds.map((k) => {
      const m = new THREE.InstancedMesh(near ? k.near : k.far, k.mat, 0);
      m.instanceMatrix = im;
      if (ic) m.instanceColor = ic;
      m.frustumCulled = false; // spread around the camera in every direction
      m.castShadow = near || this.cast; m.receiveShadow = true;
      m.count = 0;
      this.root.add(m);
      return m;
    });
    return { im, ic, meshes, n: 0 };
  }

  add(key: number, t: { m: Float32Array; c?: Float32Array; n: number }, x: number, z: number) { if (t.n) { this.lots.set(key, { ...t, x, z }); this.dirty = true; } }
  remove(key: number) { if (this.lots.delete(key)) this.dirty = true; }

  /** Sort again once the camera has moved a few metres. */
  update(x: number, z: number) {
    for (const s of this.sets) this.kinds.forEach((k, i) => { s.meshes[i].visible = s.n > 0 && (!k.show || k.show()); });
    if (!this.dirty && Math.hypot(x - this.at[0], z - this.at[1]) < 7) return;
    this.dirty = false;
    this.at = [x, z];
    let all = 0;
    for (const l of this.lots.values()) all += l.n;
    for (let i = 0; i < 2; i++) if (this.sets[i].im.count < all) this.grow(i, Math.ceil(all * 1.3));
    const [N, F] = this.sets, a = this.split ** 2, b = this.reach ** 2;
    N.n = F.n = 0;
    for (const l of this.lots.values()) for (let i = 0; i < l.n; i++) {
      const o = i * 16, X = l.m[o + 12] + l.x, Z = l.m[o + 14] + l.z, d = (X - x) ** 2 + (Z - z) ** 2;
      if (d > b) continue;
      const s = d < a ? N : F, q = s.n * 16, A = s.im.array;
      for (let k = 0; k < 16; k++) A[q + k] = l.m[o + k];
      A[q + 12] = X; A[q + 14] = Z;
      if (s.ic) { const C = s.ic.array, e = i * 3, h = s.n * 3; C[h] = l.c![e]; C[h + 1] = l.c![e + 1]; C[h + 2] = l.c![e + 2]; }
      s.n++;
    }
    for (const s of this.sets) {
      for (const [v, w] of [[s.im, 16], [s.ic, 3]] as const) if (v) { v.clearUpdateRanges(); v.addUpdateRange(0, s.n * w); v.needsUpdate = s.n > 0; }
      this.kinds.forEach((k, i) => { s.meshes[i].count = s.n; s.meshes[i].visible = s.n > 0 && (!k.show || k.show()); });
    }
  }

  private grow(i: number, cap: number) {
    const old = this.sets[i];
    for (const m of old.meshes) { this.root.remove(m); m.dispose(); }
    this.sets[i] = this.make(cap, i === 0);
  }
}
