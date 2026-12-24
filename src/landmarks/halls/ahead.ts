import * as THREE from 'three';
import { geometry } from '../../render/models';
import type { Shape } from '../../world/build/shape';

/** Something slow to make: done a little per frame while the player is on the way, or all at once when it is needed now.
 *  The generator yields between pieces of a few milliseconds. What it makes is kept for the rest of the visit. */
export class Ahead<T> {
  private run: Generator<void, T> | null = null;
  private out: T | undefined;
  constructor(private make: () => Generator<void, T>) {}
  get ready() { return this.out !== undefined; }
  /** Something of it is there, if only a part. */
  get begun() { return this.ready || this.run !== null; }
  /** Spend up to this many milliseconds on it. */
  work(ms: number): boolean {
    if (this.out !== undefined) return true;
    this.run ??= this.make();
    const t0 = performance.now();
    do { const r = this.run.next(); if (r.done) { this.out = r.value; this.run = null; return true; } } while (performance.now() - t0 < ms);
    return false;
  }
  get(): T { this.work(Infinity); return this.out!; }
  /** Let go of it. Whoever wants it again has it made again. */
  forget(free: (o: T) => void) { const o = this.out; this.run = null; this.out = undefined; if (o !== undefined) free(o); }
}

/** Geometry that outlives the place it stands in, so coming back costs nothing. */
export function kept(S: Shape) { const g = geometry(S.done()); g.userData.shared = true; g.computeBoundingSphere(); return g; }
/** Mesh for kept geometry. */
export function put(g: THREE.BufferGeometry, m: THREE.Material, cast = false) { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; }
