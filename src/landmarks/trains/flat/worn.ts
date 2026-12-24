import * as THREE from 'three';
import type { Bone } from '../../../anim/rig';
import { geometry } from '../../../render/models';
import type { People, Person } from '../../../render/people';
import { Shape } from '../../../world/build/shape';
import { CLEAN } from './deck';

const M = new THREE.Matrix4(), NONE = new THREE.Matrix4().makeScale(0, 0, 0);
/** What people wear on top of the plain figure, each piece in the frame of a bone: x ahead, y up along the bone, z to their right. All of it is one draw call. */
export class Worn {
  readonly mesh: THREE.BatchedMesh;
  private list: { p: Person; bone: Bone; id: number; also?: (m: THREE.Matrix4) => void }[] = [];
  constructor(parts: { p: Person; bone: Bone; draw: (S: Shape) => void; also?: (m: THREE.Matrix4) => void }[]) {
    const geos = parts.map((q) => { const S = new Shape(); q.draw(S); const g = geometry(S.done()); if (g.index!.array instanceof Uint32Array) return g; g.setIndex(new THREE.BufferAttribute(new Uint32Array(g.index!.array), 1)); return g; });
    this.mesh = new THREE.BatchedMesh(parts.length, geos.reduce((a, g) => a + g.attributes.position.count, 0), geos.reduce((a, g) => a + g.index!.count, 0), CLEAN);
    geos.forEach((g, i) => { this.list.push({ p: parts[i].p, bone: parts[i].bone, also: parts[i].also, id: this.mesh.addInstance(this.mesh.addGeometry(g)) }); g.dispose(); });
    this.mesh.frustumCulled = false; this.mesh.perObjectFrustumCulled = false; this.mesh.sortObjects = false; this.mesh.castShadow = false; this.mesh.receiveShadow = true;
  }
  /** After `people.update`. */
  update(people: People) { for (const w of this.list) { if (w.p.hidden || !people.bone(w.p, w.bone, M)) this.mesh.setMatrixAt(w.id, NONE); else { w.also?.(M); this.mesh.setMatrixAt(w.id, M); } } }
  dispose() { this.mesh.dispose(); }
}

/** Loose things of one month in one draw call: they get their places as objects do, and `done` sends them. */
export class Loose {
  readonly mesh: THREE.BatchedMesh; readonly list: THREE.Object3D[] = [];
  constructor(shapes: Shape[]) {
    const geos = shapes.map((S) => { const g = geometry(S.done()); g.setIndex(new THREE.BufferAttribute(new Uint32Array(g.index!.array), 1)); return g; });
    this.mesh = new THREE.BatchedMesh(shapes.length, geos.reduce((a, g) => a + g.attributes.position.count, 0), geos.reduce((a, g) => a + g.index!.count, 0), CLEAN);
    for (const g of geos) { this.mesh.addInstance(this.mesh.addGeometry(g)); this.list.push(new THREE.Object3D()); g.dispose(); }
    this.mesh.frustumCulled = false; this.mesh.perObjectFrustumCulled = false; this.mesh.sortObjects = false; this.mesh.castShadow = this.mesh.receiveShadow = true;
  }
  done() { this.list.forEach((o, i) => { if (o.visible) { o.updateMatrix(); this.mesh.setMatrixAt(i, o.matrix); } else this.mesh.setMatrixAt(i, NONE); }); }
  dispose() { this.mesh.dispose(); }
}
