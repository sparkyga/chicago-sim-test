import * as THREE from 'three';
import type { Game } from '../../game/game';

/** Layer of meshes that somebody else draws. No camera looks at it. */
const ASIDE = 30;
interface Item { m: THREE.Mesh; root: THREE.Object3D; id: number; inst: number; from: number; n: number; dead: boolean; seen: boolean; cast: boolean; spare: boolean }

/** Draws the meshes of many groups in one call: all that share a material and stand still. A park has forty small groups in sight, and forty calls with forty
 *  more for their shadows are more work for a phone than their triangles. The meshes stay in their groups, and whoever hides one, changes how much of its
 *  index is drawn or turns its shadow off does so there, as with any other; before every picture it is read from them. */
export class Bulk {
  private static all = new WeakMap<Game, Map<THREE.Material, Bulk>>();
  /** The one for a material, or null where nothing is drawn (tests without a browser). */
  static of(g: Game, mat: THREE.Material): Bulk | null {
    if (!g.stage.before) return null;
    let l = this.all.get(g); if (!l) this.all.set(g, (l = new Map()));
    let b = l.get(mat); if (!b) l.set(mat, (b = new Bulk(g, mat)));
    return b;
  }

  readonly mesh: THREE.BatchedMesh;
  private items: Item[] = [];
  private on = false;
  /** Vertices and indices there is room for. More than 65,536 corners from the start, or the index would have to change its kind. */
  private room = [70000, 140000];
  private constructor(g: Game, mat: THREE.Material) {
    const m = (this.mesh = new THREE.BatchedMesh(256, this.room[0], this.room[1], mat));
    m.name = `bulk-${mat.name}`; m.frustumCulled = false; m.sortObjects = false; m.receiveShadow = true; m.castShadow = false; m.matrixAutoUpdate = false; m.visible = false;
    m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    const draw = m.onBeforeShadow.bind(m), only = (shadow: boolean) => { for (const q of this.items) if (q.seen && !q.cast) m.setVisibleAt(q.inst, !shadow); };
    m.onBeforeShadow = (...a: Parameters<typeof draw>) => { only(true); draw(...a); };
    m.onAfterShadow = () => only(false);
    g.stage.before.push(() => this.look());
    this.begin = (like) => {
      this.begin = null;
      // One triangle without size, or three.js would get the program ready for a mesh that has no normals yet.
      const t = new THREE.BufferGeometry(); for (const [k, a] of Object.entries(like.attributes)) t.setAttribute(k, new THREE.BufferAttribute(new (a.array.constructor as new (n: number) => THREE.TypedArray)(3 * a.itemSize), a.itemSize, a.normalized)); t.setIndex([0, 1, 2]);
      m.addGeometry(t);
      // Until its shader is there the groups draw themselves.
      const go = () => { this.on = true; g.stage.scene.add(m); };
      if (g.sites.warm) g.sites.warm(m).then(go, go); else go();
    };
  }
  private begin: ((like: THREE.BufferGeometry) => void) | null;

  /** Take over a mesh that belongs to a group: it goes when the group has been taken away. Its place in the group must not change any more.
   *  `spare`: nobody else has or reads this geometry, so its numbers are let go once they are here. How long its index is and how large it is stays known. */
  take(m: THREE.Mesh, root: THREE.Object3D, spare = false) { this.begin?.(m.geometry); this.items.push({ m, root, id: -1, inst: -1, from: 0, n: -1, dead: false, seen: false, cast: false, spare }); m.userData.bulk = this.mesh.name; }
  /** The group is given up. It may stay in the picture for a while until something new takes its place. */
  leave(root: THREE.Object3D) { for (const q of this.items) if (q.root === root) q.dead = true; }

  private look() {
    if (!this.on) return;
    let any = false, cast = false, gone = false;
    for (let i = this.items.length - 1; i >= 0; i--) {
      const q = this.items[i], { m } = q, there = q.root.parent !== null;
      if (q.dead && !there) { if (q.id >= 0) { this.mesh.deleteGeometry(q.id); gone = true; } this.items.splice(i, 1); continue; }
      const { start, count } = m.geometry.drawRange, n = Math.min(count, m.geometry.index!.count - start), seen = there && q.root.visible && m.visible && n > 0;
      if (seen && q.id < 0) this.send(q);
      if (seen !== q.seen && q.id >= 0) this.mesh.setVisibleAt(q.inst, seen);
      q.seen = seen; if (!seen) continue;
      if (n !== q.n || start !== q.from) { q.n = n; q.from = start; this.range(q.id, start, n); }
      q.cast = m.castShadow; any = true; cast ||= q.cast;
    }
    this.mesh.visible = any; this.mesh.castShadow = cast;
    if (gone) this.shrink();
  }

  /** Close the gaps that removed pieces have left. */
  private pack() { this.mesh.optimize(); for (const o of this.items) if (o.id >= 0 && o.n >= 0) this.range(o.id, o.from, o.n); } // it moves them about

  /** After a busy place most of the room would stay empty for the rest of the visit, here and on the graphics chip. */
  private shrink() {
    if (this.room[0] <= 140000) return;
    let v = 0, i = 0; for (const { id, m: { geometry: G } } of this.items) if (id >= 0) { v += G.getAttribute('position').count; i += G.index!.count; }
    if (v > this.room[0] * 0.35 || i > this.room[1] * 0.35) return;
    this.pack(); this.room = [Math.max(70000, Math.ceil(v * 1.5)), Math.max(140000, Math.ceil(i * 1.5))]; this.mesh.setGeometrySize(this.room[0], this.room[1]);
  }

  /** Which part of the index of a piece is drawn. Three.js has no way of its own to say so. */
  private range(id: number, start: number, n: number) { const B = this.mesh as unknown as { _geometryInfo: { indexStart: number; start: number; count: number }[]; _visibilityChanged: boolean }, i = B._geometryInfo[id]; i.start = i.indexStart + start; i.count = n; B._visibilityChanged = true; }

  private send(q: Item) {
    const B = this.mesh, G = q.m.geometry, nv = G.getAttribute('position').count, ni = G.index!.count, free = () => B.unusedVertexCount >= nv && B.unusedIndexCount >= ni;
    if (!free()) this.pack();
    if (!free()) { const [v, i] = this.room; this.room = [Math.max(v, Math.ceil((v - B.unusedVertexCount + nv) * 1.4)), Math.max(i, Math.ceil((i - B.unusedIndexCount + ni) * 1.4))]; B.setGeometrySize(this.room[0], this.room[1]); }
    if (B.instanceCount >= B.maxInstanceCount) B.setInstanceCount(B.maxInstanceCount * 2);
    if (!G.boundingSphere) G.computeBoundingSphere();
    q.id = B.addGeometry(G); q.inst = B.addInstance(q.id); q.m.updateWorldMatrix(true, false); B.setMatrixAt(q.inst, q.m.matrixWorld);
    q.n = -1; q.m.layers.set(ASIDE);
    if (q.spare) { G.dispose(); for (const a of [...Object.values(G.attributes), G.index!] as THREE.BufferAttribute[]) a.array = new (a.array.constructor as new (n: number) => THREE.TypedArray)(0); }
  }
}
