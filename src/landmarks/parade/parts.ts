import * as THREE from 'three';
import { bentDepth, propMaterial, type Bending } from '../../render/materials';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';

/** Many stiff things that all move by themselves, in one draw call: every corner knows which thing it belongs to, and the place of each is a row of a small texture. */
const HEAD = /* glsl */ `
attribute float part;
uniform sampler2D uParts;
vec3 pv, nv;
void stiff() {
  int o = int(part + 0.5);
  vec4 a = texelFetch(uParts, ivec2(0, o), 0), b = texelFetch(uParts, ivec2(1, o), 0), c = texelFetch(uParts, ivec2(2, o), 0), p = vec4(position, 1.0);
  pv = vec3(dot(a, p), dot(b, p), dot(c, p));
  nv = normalize(vec3(dot(a.xyz, normal), dot(b.xyz, normal), dot(c.xyz, normal)) + vec3(0.0, 1e-5, 0.0));
}
`;

export class Parts {
  readonly mesh: THREE.Mesh;
  private readonly data: Float32Array; private readonly tex: THREE.DataTexture;
  readonly n: number;
  /** One shape for each thing. A shape may stand in the list more than once. */
  constructor(list: Shape[]) {
    this.n = list.length;
    const geo = new Map<Shape, ReturnType<Shape['done']>>(), S = list.map((s) => { let q = geo.get(s); if (!q) geo.set(s, (q = s.done())); return q; }), V = S.reduce((a, s) => a + s.pos.length / 3, 0), I = S.reduce((a, s) => a + s.idx.length, 0);
    const pos = new Float32Array(V * 3), nrm = new Int8Array(V * 4), col = new Uint8Array(V * 4), idx = new Uint32Array(I), part = new Float32Array(V);
    let v = 0, i = 0;
    S.forEach((s, k) => { const n = s.pos.length / 3; pos.set(s.pos, v * 3); nrm.set(s.nrm, v * 4); col.set(s.col, v * 4); part.fill(k, v, v + n); for (let e = 0; e < s.idx.length; e++) idx[i++] = s.idx[e] + v; v += n; this.until.push(i); });
    const g = geometry({ pos, nrm, col, idx }); g.setAttribute('part', new THREE.BufferAttribute(part, 1));
    this.data = new Float32Array(this.n * 12); this.tex = new THREE.DataTexture(this.data, 3, this.n, THREE.RGBAFormat, THREE.FloatType);
    this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter; this.tex.generateMipmaps = false;
    const b: Bending = { name: 'parade', head: HEAD, call: 'stiff();', uniforms: { uParts: { value: this.tex } } }, m = propMaterial(false, b); m.userData.own = true;
    this.mesh = new THREE.Mesh(g, m); this.mesh.customDepthMaterial = bentDepth(b); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
    /** The same without a graphics card, for pictures in the tests. */
    this.mesh.userData.bent = () => {
      const P = new Float32Array(V * 3), N = new Float32Array(V * 3), D = this.data;
      for (let e = 0; e < V; e++) { const o = part[e] * 12, x = pos[e * 3], y = pos[e * 3 + 1], z = pos[e * 3 + 2], a = nrm[e * 4] / 127, c = nrm[e * 4 + 1] / 127, f = nrm[e * 4 + 2] / 127; for (let r = 0; r < 3; r++) { const q = o + r * 4; P[e * 3 + r] = D[q] * x + D[q + 1] * y + D[q + 2] * z + D[q + 3]; N[e * 3 + r] = D[q] * a + D[q + 1] * c + D[q + 2] * f; } }
      return { P, N };
    };
  }
  get triangles() { return this.mesh.geometry.getIndex()!.count / 3; }
  /** Where a thing is, in the world. */
  set(k: number, m: THREE.Matrix4) { const D = this.data, e = m.elements, o = k * 12; for (let r = 0; r < 3; r++) { D[o + r * 4] = e[r]; D[o + r * 4 + 1] = e[4 + r]; D[o + r * 4 + 2] = e[8 + r]; D[o + r * 4 + 3] = e[12 + r]; } }
  /** Draw only the first so many of them. */
  only(n: number) { this.mesh.geometry.setDrawRange(0, this.until[n]); }
  private readonly until: number[] = [0];
  hide(k: number) { this.data.fill(0, k * 12, k * 12 + 12); }
  send() { this.tex.needsUpdate = true; }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.tex.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh.customDepthMaterial?.dispose(); }
}
