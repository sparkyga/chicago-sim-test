import type * as THREE from 'three';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { group, shell, type Kit } from './kit';

/** Tall things show from far beyond the detailed blocks. Out there each has a plain stand-in, all of them one shape and one draw call.
 *  When the real thing is in the picture, its stand-in leaves the index; when it goes, the stand-in comes back. */
export class Standins {
  private at = new Map<string, [number, number]>(); private index!: THREE.BufferAttribute; private all!: Uint16Array | Uint32Array;

  constructor(private g: Game, private S: Shape) {}

  /** `draw` makes the stand-in in world coordinates, `parts` the real thing, as a group like any other. The mapped box of the building,
   *  which reaches `r` metres from the middle `m`, is cut off at `top` for it, but only what is higher than `from`: a tower may touch lower houses. */
  add(id: string, x: number, z: number, [mx, mz, r, top, from]: number[], draw: (S: Shape) => void, ...parts: ((k: Kit) => void)[]) {
    this.g.world.lowerFar([[mx - r, mz - r], [mx - r, mz + r], [mx + r, mz + r], [mx + r, mz - r]], top, from);
    const a = this.S.idx.n; draw(this.S); this.at.set(id, [a, this.S.idx.n]);
    group(this.g, id, x, z, 'chunk', ...parts, (k) => { let gone = false; k.each.push(() => { if (!gone && k.root.parent) this.show(id, !(gone = true)); }); k.gone.push(() => { if (gone) this.show(id, true); }); });
  }

  mesh() { const m = shell(this.S); m.castShadow = false; m.name = 'steeples'; this.index = m.geometry.index!; this.all = this.index.array.slice() as Uint16Array; return m; }

  private show(id: string, on: boolean) {
    const [a, b] = this.at.get(id)!, q = this.index; if (on) q.array.set(this.all.subarray(a, b), a); else q.array.fill(0, a, b);
    q.addUpdateRange(a, b - a); q.needsUpdate = true;
  }
}
