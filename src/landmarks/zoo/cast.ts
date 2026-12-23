import * as THREE from 'three';

/** Gives a mesh a second list of triangles, used for its shadows only. The index holds the drawn list first
 *  and the shadow list behind it. */
export function split(mesh: THREE.Mesh, at: () => { drawn: number; from: number; dark: number }) {
  mesh.onBeforeShadow = (_r, _o, _c, _s, g) => { const { from, dark } = at(); g.setDrawRange(from, dark); };
  mesh.onAfterShadow = (_r, _o, _c, _s, g) => { g.setDrawRange(0, at().drawn); };
}

/** Lets a large mesh throw shadows from the parts near the viewer only. */
export class NearShadow {
  /** Middle, first index and number of indices of every square of the mesh. */
  private cells: [number, number, number, number][] = [];
  private n: number;
  private range: { drawn: number; from: number; dark: number };
  private x = NaN; private z = NaN;
  private v = new THREE.Vector3();

  constructor(readonly mesh: THREE.Mesh, readonly reach: number, private size = 12) {
    const g = mesh.geometry, p = g.getAttribute('position').array, I = g.index!.array, n = (this.n = I.length), sets = new Map<number, number[]>();
    let last = -1, list: number[] = []; // neighbours in the list are mostly neighbours in the world
    for (let t = 0; t < n; t += 3) {
      const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3], i = Math.floor((p[a] + p[b] + p[c]) / 3 / size), j = Math.floor((p[a + 2] + p[b + 2] + p[c + 2]) / 3 / size), k = (i + 4096) * 8192 + j + 4096;
      if (k !== last) { last = k; const s = sets.get(k); if (s) list = s; else sets.set(k, (list = [])); }
      list.push(t);
    }
    const J = I instanceof Uint16Array ? new Uint16Array(n * 2) : new Uint32Array(n * 2);
    let o = 0;
    for (const [k, list] of sets) { const from = o; for (const t of list) { J[o++] = I[t]; J[o++] = I[t + 1]; J[o++] = I[t + 2]; } this.cells.push([(Math.floor(k / 8192) - 4096 + 0.5) * size, ((k % 8192) - 4096 + 0.5) * size, from, o - from]); }
    g.setIndex(new THREE.BufferAttribute(J, 1));
    this.range = { drawn: n, from: n, dark: 0 };
    g.setDrawRange(0, n);
    split(mesh, () => this.range);
  }

  /** Where the viewer is, in world metres. */
  update(x: number, z: number) {
    if (Math.hypot(x - this.x, z - this.z) < 3) return;
    this.x = x; this.z = z;
    const { v, mesh, n, size } = this, a = mesh.geometry.index!, J = a.array as Uint16Array;
    mesh.updateWorldMatrix(true, false);
    mesh.worldToLocal(v.set(x, 0, z));
    let o = n;
    for (const [cx, cz, from, count] of this.cells) if (Math.hypot(Math.max(0, Math.abs(v.x - cx) - size / 2), Math.max(0, Math.abs(v.z - cz) - size / 2)) < this.reach) { J.copyWithin(o, from, from + count); o += count; }
    this.range.dark = o - n;
    mesh.castShadow = o > n;
    a.clearUpdateRanges(); a.addUpdateRange(n, Math.max(1, o - n)); a.needsUpdate = true;
  }
}
