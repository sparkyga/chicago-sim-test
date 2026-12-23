import * as THREE from 'three';

/** Quiet signs over the picture, all in one draw call:
 *  0 an arc beside a ball, 1 a soft shadow on the ground, 2 a thin ring on the ground, 3 a ring around a ball. */
export class Cues {
  readonly mesh: THREE.Mesh;
  private place: THREE.Vector4[] = []; private look: THREE.Vector4[] = [];
  /** Kinds in the order of the calls to `show`. */
  constructor(readonly kinds: number[]) {
    const pos: number[] = [], id: number[] = [], idx: number[] = [], n = kinds.length;
    kinds.forEach((k, i) => { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x, y, k); id.push(i); } idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); this.place.push(new THREE.Vector4()); this.look.push(new THREE.Vector4()); });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('id', new THREE.Float32BufferAttribute(id, 1)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
      uniforms: { uPlace: { value: this.place }, uLook: { value: this.look } },
      vertexShader: `attribute float id; uniform vec4 uPlace[${n}], uLook[${n}]; varying vec2 q; varying float k; varying vec4 v;
        void main() {
          int i = int(id + 0.5); vec4 p = uPlace[i]; k = position.z; v = uLook[i]; q = position.xy;
          vec4 e;
          if (k > 0.5 && k < 2.5) e = viewMatrix * vec4(p.x + position.x * p.w, p.y, p.z - position.y * p.w, 1.0);
          else { e = viewMatrix * vec4(p.xyz, 1.0); e.xy += vec2(position.x * p.w, position.y * abs(p.w)); if (k > 2.5) e.xyz *= 0.75; else e.z += 0.14; } // the ring stays clear of the ground
          gl_Position = v.w > 0.0 ? projectionMatrix * e : vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      // Arc: v.x how full, v.y from where it is right, v.z where it was let go (or -1), v.w strength.
      fragmentShader: `varying vec2 q; varying float k; varying vec4 v;
        void main() {
          float d = length(q), e = max(fwidth(d), 1e-4), a = 0.0; vec3 c = vec3(0.97, 0.96, 0.92);
          if (k < 0.5) {
            float t = atan(q.y, q.x) / 2.3 + 0.5, w = clamp(e * 2.0, 0.020, 0.07), r = 0.84, x = abs(d - r); // t: 0 at the lower end, 1 at the upper one
            if (q.x < 0.0 || t < -0.05 || t > 1.05) discard;
            float ft = max(fwidth(t), 1e-4), ends = clamp(t / ft + 0.5, 0.0, 1.0) * clamp((1.0 - t) / ft + 0.5, 0.0, 1.0), good = clamp((t - v.y) / ft + 0.5, 0.0, 1.0) * ends, on = clamp((v.x - t) / ft + 0.5, 0.0, 1.0);
            float h = w * mix(1.0, 1.9, good), line = clamp((h - x) / e + 0.5, 0.0, 1.0) * ends, rim = clamp((h + max(e * 1.6, 0.012) - x) / e + 0.5, 0.0, 1.0) * ends;
            // Dark edge, so that it shows on a white board as well as against the trees.
            c = mix(vec3(0.05, 0.08, 0.10), mix(c, vec3(1.0, 0.66, 0.13), good), line);
            a = mix(rim * 0.42, mix(mix(0.42, 1.0, on), mix(0.75, 1.0, on), good), line);
            if (v.z >= 0.0) { float m = clamp((0.020 - abs(t - v.z)) / ft + 0.5, 0.0, 1.0) * clamp((w * 3.4 - x) / e + 0.5, 0.0, 1.0); a = max(a, m); c = mix(c, vec3(1.0), m); }
          } else if (k < 1.5) { a = 0.55 * smoothstep(1.0, 0.25, d); c = vec3(0.02, 0.03, 0.05); }
          else if (k < 2.5) a = clamp((0.05 - abs(d - 0.93)) / e + 0.5, 0.0, 1.0);
          else a = clamp((v.x - abs(d - 0.93)) / e + 0.5, 0.0, 1.0);
          a *= v.w;
          if (a < 0.01) discard;
          gl_FragColor = vec4(c, a);
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(g, m);
    m.userData.own = true;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 12;
  }
  /** Place sign i. `size` is its half width in metres, negative to mirror it, `alpha` 0 hides it. */
  show(i: number, x: number, y: number, z: number, size: number, alpha: number, a = 0, b = 0, c = -1) { this.place[i].set(x, y, z, size); this.look[i].set(a, b, c, alpha); this.mesh.visible = true; }
  hide(i: number) { this.look[i].w = 0; if (this.look.every((l) => l.w <= 0)) this.mesh.visible = false; }
}
