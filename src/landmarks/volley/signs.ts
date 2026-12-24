import * as THREE from 'three';
import { U } from '../../render/materials';

/** Quiet signs over the picture, all in one draw call: soft shadows, rings on the sand, rings around the ball, a line down from it, and where one aims. */
export type Sign = 'shade' | 'land' | 'aim' | 'line' | 'ring';
const KIND: Record<Sign, number> = { shade: 0, land: 1, aim: 2, line: 3, ring: 4 };
export const GOLD = [1, 0.66, 0.1] as const, PALE = [0.98, 0.97, 0.93] as const, GREY = [0.62, 0.64, 0.66] as const;

export class Signs {
  readonly mesh: THREE.Mesh;
  private place: THREE.Vector4[]; private look: THREE.Vector4[]; private more: THREE.Vector4[];
  constructor(readonly kinds: readonly Sign[]) {
    const n = kinds.length, pos: number[] = [], id: number[] = [], idx: number[] = [];
    this.place = kinds.map(() => new THREE.Vector4()); this.look = kinds.map(() => new THREE.Vector4()); this.more = kinds.map(() => new THREE.Vector4());
    kinds.forEach((k, i) => { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(x * 1.2, y * 1.2, KIND[k]); id.push(i); } idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('id', new THREE.Float32BufferAttribute(id, 1)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uPlace: { value: this.place }, uLook: { value: this.look }, uMore: { value: this.more }, uNight: U.uNight },
      vertexShader: `attribute float id; uniform vec4 uPlace[${n}], uLook[${n}], uMore[${n}]; varying vec2 q; varying vec4 v, w; varying float k;
        void main() {
          int i = int(id + 0.5); vec4 p = uPlace[i]; v = uLook[i]; w = uMore[i]; q = position.xy; k = position.z; vec4 e;
          if (k < 2.5) { e = viewMatrix * vec4(p.x + q.x * p.w, p.y, p.z - q.y * p.w, 1.0); e.xyz *= 0.996; }
          else if (k < 3.5) { float t = q.y * 0.5 + 0.5; e = viewMatrix * vec4(p.x, mix(w.x, p.y, t), p.z, 1.0); e.x += q.x * p.w * 1.6; }
          else { e = viewMatrix * vec4(p.xyz, 1.0); e.xy += q * p.w; e.xyz *= 0.93; }
          gl_Position = v.w > 0.0 ? projectionMatrix * e : vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      // more: ring and land x = half thickness as a part of the radius, y = how full the disc inside is; line x = where it ends; aim nothing.
      fragmentShader: `uniform float uNight; varying vec2 q; varying vec4 v, w; varying float k;
        void main() {
          float d = length(q), e = max(fwidth(d), 1e-4), a = 0.0; vec3 c = v.rgb; const vec3 dark = vec3(0.05, 0.08, 0.10);
          if (k < 0.5) { a = 0.6 * smoothstep(1.0, 0.15, d); c = vec3(0.02, 0.03, 0.05); }
          else if (k < 1.5) { float h = max(w.x, e * 0.9), x = abs(d - 0.9), l = clamp((h - x) / e + 0.5, 0.0, 1.0), o = clamp((h + 0.05 + e - x) / e + 0.5, 0.0, 1.0); a = max(max(l, o * 0.38), w.y * clamp((0.9 - d) / e + 0.5, 0.0, 1.0)); c = mix(o > 0.01 && d > 0.9 - h - 0.06 ? dark : c, c, max(l, w.y > 0.0 && d < 0.9 - h - 0.05 ? 1.0 : 0.0)); }
          else if (k < 2.5) { // a dashed ring with a dot
            float x = abs(d - 0.86), l = clamp((0.055 + e * 0.5 - x) / e + 0.5, 0.0, 1.0) * step(0.32, abs(fract(atan(q.y, q.x) / 6.28318 * 8.0) - 0.5) * 2.0), o = clamp((0.16 - d) / e + 0.5, 0.0, 1.0); a = max(l, o); }
          else if (k < 3.5) { a = clamp((1.0 - abs(q.x) * 1.0) * 1.4, 0.0, 1.0) * smoothstep(-1.2, -0.6, q.y); }
          else { float h = max(w.x, e * 0.8), x = abs(d - 0.9), l = clamp((h - x) / e + 0.5, 0.0, 1.0), o = clamp((h + 0.03 + e * 1.2 - x) / e + 0.5, 0.0, 1.0); a = max(max(l, o * 0.42), w.y * (1.0 - smoothstep(0.55, 1.0, d))); c = mix(dark, c, w.y > 0.0 ? 1.0 : l); }
          a *= v.w; if (a < 0.01) discard;
          gl_FragColor = vec4(c, a);
          #include <colorspace_fragment>
        }`,
    });
    this.mesh = new THREE.Mesh(g, m);
    m.userData.own = true;
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 13; this.mesh.visible = false; this.mesh.name = 'volleysigns';
  }
  /** Show sign `i`: its middle, half its size in metres, how strong, a colour, and what its kind needs. */
  put(i: number, x: number, y: number, z: number, size: number, alpha: number, [r, g, b]: readonly number[] = PALE, a = 0.03, b2 = 0) { this.place[i].set(x, y, z, size); this.look[i].set(r, g, b, alpha); this.more[i].set(a, b2, 0, 0); if (alpha > 0) this.mesh.visible = true; }
  hide(i: number) { this.look[i].w = 0; }
  clear() { for (const l of this.look) l.w = 0; this.mesh.visible = false; }
}
