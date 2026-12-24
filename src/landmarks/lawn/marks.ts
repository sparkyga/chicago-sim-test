import * as THREE from 'three';
import { U } from '../../render/materials';
import type { V3 } from './kit';

/** Signs that lie on grass, felt, board or water, in one draw call. Kinds: 0 a ring, 1 a dent in the snow, 2 a soft light, 3 a soft shadow. The gold patch is a mesh of its own. */
export class Marks {
  readonly root = new THREE.Group();
  private pos: THREE.BufferAttribute; private tone: THREE.BufferAttribute; private mesh: THREE.Mesh;
  private patch: THREE.Mesh; private gpos: THREE.BufferAttribute; private uGold = { value: 0 }; private uRim = { value: 0 }; private gedge: THREE.BufferAttribute;
  static readonly RING = 0; static readonly DENT = 1; static readonly GLOW = 2; static readonly SHADE = 3;

  constructor(readonly n: number, readonly rows = 48) {
    const g = new THREE.BufferGeometry(), q = new Float32Array(n * 8), idx: number[] = [];
    for (let i = 0; i < n; i++) { q.set([-1, -1, 1, -1, 1, 1, -1, 1], i * 8); const k = i * 4; idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    this.pos = new THREE.BufferAttribute(new Float32Array(n * 12), 3); this.tone = new THREE.BufferAttribute(new Float32Array(n * 16), 4);
    g.setAttribute('position', this.pos); g.setAttribute('q', new THREE.BufferAttribute(q, 2)); g.setAttribute('tone', this.tone); g.setIndex(idx);
    // tone: kind, how golden, strength, width of the line.
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -10, uniforms: { uNight: U.uNight },
      vertexShader: 'attribute vec2 q; attribute vec4 tone; varying vec2 p; varying vec4 t; void main() { p = q; t = tone; gl_Position = tone.z > 0.0 ? projectionMatrix * viewMatrix * vec4(position, 1.0) : vec4(2.0, 2.0, 2.0, 1.0); }',
      fragmentShader: `uniform float uNight; varying vec2 p; varying vec4 t;
        void main() {
          const vec3 gold = vec3(1.0, 0.62, 0.10), dark = vec3(0.05, 0.08, 0.10); float d = length(p), e = max(fwidth(d), 1e-4), a = 0.0; vec3 c = vec3(0.97, 0.96, 0.92);
          if (t.x < 0.5) { float x = abs(d - 0.78), h = t.w, line = clamp((h - x) / e + 0.5, 0.0, 1.0), rim = clamp((h + max(e * 1.3, 0.05) - x) / e + 0.5, 0.0, 1.0); c = mix(dark, mix(c, gold, t.y), line); a = mix(rim * 0.55, 1.0, line); }
          else if (t.x < 1.5) { vec2 b = abs(p); float k = max(b.x, b.y); a = 0.55 * smoothstep(1.0, 0.62, k); c = vec3(0.30, 0.38, 0.48) * (1.0 - 0.75 * uNight); }
          else if (t.x < 2.5) { a = exp(-d * d * 3.2) - 0.04; c = mix(vec3(1.0, 0.95, 0.85), gold, t.y); }
          else { a = 0.5 * smoothstep(1.0, 0.2, d); c = vec3(0.02, 0.03, 0.05); }
          a *= t.z; if (a < 0.01) discard; gl_FragColor = vec4(c, a);
          #include <colorspace_fragment>
        }`,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 6;
    const h = new THREE.BufferGeometry(), gi: number[] = []; this.gpos = new THREE.BufferAttribute(new Float32Array(rows * 6), 3); this.gedge = new THREE.BufferAttribute(new Float32Array(rows * 4), 2); h.setAttribute('position', this.gpos); h.setAttribute('e', this.gedge);
    for (let i = 0; i + 1 < rows; i++) { const k = i * 2; gi.push(k, k + 2, k + 3, k, k + 3, k + 1); } h.setIndex(gi); h.setDrawRange(0, 0);
    this.patch = new THREE.Mesh(h, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8, uniforms: { uGold: this.uGold, uRim: this.uRim }, vertexShader: 'attribute vec2 e; varying vec2 q; void main() { q = e; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }', fragmentShader: `uniform float uGold, uRim; varying vec2 q;
      void main() { vec2 d = min(q, 1.0 - q) / max(fwidth(q), vec2(1e-5)); float k = uRim * (1.0 - smoothstep(1.2, 2.4, min(d.x, d.y))); gl_FragColor = vec4(mix(vec3(1.0, 0.62, 0.10), vec3(0.42, 0.20, 0.0), 0.75 * k), mix(uGold, min(1.0, uGold * 1.5), k));
      #include <colorspace_fragment>
      }` }));
    this.patch.frustumCulled = false; this.patch.renderOrder = 5;
    this.root.name = 'lawn-marks'; this.root.add(this.patch, this.mesh); this.clear();
  }
  /** Lay sign `i` flat with its middle at a point: half its size along two directions of the world. */
  put(i: number, kind: number, at: V3, x: V3, z: V3, o: { gold?: number; alpha?: number; line?: number } = {}) {
    for (const [k, [a, b]] of [[-1, -1], [1, -1], [1, 1], [-1, 1]].entries()) { this.pos.setXYZ(i * 4 + k, at[0] + x[0] * a + z[0] * b, at[1] + x[1] * a + z[1] * b, at[2] + x[2] * a + z[2] * b); this.tone.setXYZW(i * 4 + k, kind, o.gold ?? 0, o.alpha ?? 1, o.line ?? 0.14); }
    this.pos.needsUpdate = this.tone.needsUpdate = true;
  }
  /** Flat on level ground. */
  flat(i: number, kind: number, x: number, y: number, z: number, r: number, o: { gold?: number; alpha?: number; line?: number; turn?: number } = {}) { const c = Math.cos(o.turn ?? 0) * r, s = Math.sin(o.turn ?? 0) * r; this.put(i, kind, [x, y, z], [c, 0, -s], [s, 0, c], o); }
  hide(i: number) { for (let k = 0; k < 4; k++) this.tone.setZ(i * 4 + k, 0); this.tone.needsUpdate = true; }
  clear() { for (let i = 0; i < this.n; i++) this.hide(i); this.gold([], () => [0, 0, 0], 0); }
  /** The gold: rows of [across, from, to], and where such a place is in the world. With a dark rim where the ground is bright. */
  gold(rows: readonly (readonly [number, number, number])[], at: (u: number, w: number) => V3, alpha: number, rim = 0) {
    const n = Math.min(this.rows, rows.length);
    for (let i = 0; i < n; i++) { const [w, a, b] = rows[i]; this.gpos.setXYZ(i * 2, ...at(a, w)); this.gpos.setXYZ(i * 2 + 1, ...at(b, w)); this.gedge.setXY(i * 2, i / (n - 1 || 1), 0); this.gedge.setXY(i * 2 + 1, i / (n - 1 || 1), 1); }
    this.gpos.needsUpdate = this.gedge.needsUpdate = true; this.uGold.value = alpha; this.uRim.value = rim; this.patch.geometry.setDrawRange(0, n > 1 ? (n - 1) * 6 : 0); this.patch.visible = n > 1 && alpha > 0;
  }
  set glow(alpha: number) { this.uGold.value = alpha; }
  dispose() { this.root.removeFromParent(); for (const m of [this.mesh, this.patch]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }
}
