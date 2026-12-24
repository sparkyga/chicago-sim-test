import * as THREE from 'three';
import { U } from './materials';

/** One sheet, spread like a fan from the lowest parcel to the highest: where either leaves the hull (metres ahead and to the right), how fast it goes to
 *  the right, how fast the highest goes up and the share of that for the lowest, the seconds in the air, and how much water it is, 0 to about 1.6. `soft` begins out of nothing, for water that no hull touches. */
export interface Sheet { x0: number; r0: number; x1: number; r1: number; out0: number; out1: number; up: number; low: number; life: number; k: number; soft?: boolean }
const ALONG = 9, OFF = 11;

/** Water that a hull throws up. Not drops but whole sheets: each one is made of everything that left the hull within the last moments, every
 *  parcel where it has flown to by now, torn open more the longer it is in the air. So a turn, a slide and a jump can be read from the spray. */
export class Spray {
  readonly mesh: THREE.Mesh;
  private g = new THREE.InstancedBufferGeometry();
  private from: THREE.InstancedBufferAttribute; private way: THREE.InstancedBufferAttribute; private amt: THREE.InstancedBufferAttribute;
  private u = { uT: { value: 0 }, uAt: { value: new THREE.Vector4() }, uGo: { value: new THREE.Vector3() }, uDry: { value: 0 }, uNight: U.uNight };

  /** `most` sheets at a time. */
  constructor(most = 3) {
    this.from = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4); this.way = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4); this.amt = new THREE.InstancedBufferAttribute(new Float32Array(most * 2), 2);
    const g = this.g, p: number[] = [], idx: number[] = [];
    for (let j = 0; j <= OFF; j++) for (let i = 0; i <= ALONG; i++) { p.push(i / ALONG, j / OFF, 0); if (i && j) { const a = j * (ALONG + 1) + i; idx.push(a, a - 1, a - ALONG - 2, a, a - ALONG - 2, a - ALONG - 1); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.setAttribute('from', this.from); g.setAttribute('way', this.way); g.setAttribute('amt', this.amt);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u,
      // uAt: place and heading of the hull. uGo: how it moves, x and z, and how fast it turns. uDry: seconds since it last touched the water.
      vertexShader: `attribute vec4 from, way; attribute vec2 amt; uniform float uT, uDry; uniform vec4 uAt; uniform vec3 uGo; varying vec4 q; varying vec3 e; // a soft sheet has its share with a minus
        void main() { float s = position.x, t = position.y * way.w, a = uAt.w - uGo.z * t, c = cos(a), n = sin(a);
          float ahead = mix(from.x, from.z, s), right = mix(from.y, from.w, s) + mix(way.x, way.y, s) * t * (1.0 - 0.3 * position.y), h = way.z * mix(abs(amt.y), 1.0, s) * t - 5.2 * t * t;
          vec3 w = vec3(uAt.x - uGo.x * t * 0.42 - n * ahead + c * right, uAt.y + max(h, 0.0), uAt.z - uGo.y * t * 0.42 - c * ahead - n * right);
          q = vec4(s, position.y, uT - t, amt.x); e = vec3(1.0 + way.z * 0.3, t < uDry ? 0.0 : smoothstep(-0.16, 0.04, h), amt.y < 0.0 ? smoothstep(0.0, 0.4, position.y) : 1.0); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
      fragmentShader: `uniform float uNight; varying vec4 q; varying vec3 e;
        float r(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(r(i), r(i + vec2(1, 0)), f.x), mix(r(i + vec2(0, 1)), r(i + vec2(1, 1)), f.x), f.y); }
        void main() {
          // The pattern belongs to the parcel: at which angle it left, and when.
          float l = q.x * e.x, m = n(vec2(l * 2.3, q.z * 9.0)) * 0.46 + n(vec2(l * 6.0 + 7.0, q.z * 23.0)) * 0.34 + n(vec2(l * 15.0, q.z * 51.0)) * 0.20;
          float tear = mix(0.10, 0.80, pow(q.y, 0.75)) + 0.34 * pow(q.x, 3.0) - 0.22 * min(q.w, 1.3), a = smoothstep(tear, tear + 0.20, m) * smoothstep(1.0, 0.7, q.y) * smoothstep(1.0, 0.86, q.x) * e.y * e.z * smoothstep(0.04, 0.3, q.w);
          if (a < 0.015) discard;
          gl_FragColor = vec4(mix(vec3(0.62, 0.80, 0.88), vec3(0.96, 0.985, 1.0), smoothstep(tear, tear + 0.5, m + 0.12)) * (1.0 - 0.74 * uNight), a * 0.88);
        #include <colorspace_fragment>
        }`,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; this.mesh.visible = false;
  }

  /** Once a frame. Without sheets nothing is drawn. */
  update(dt: number, sheets: Sheet[] = [], x = 0, y = 0, z = 0, yaw = 0, vx = 0, vz = 0, turn = 0, dry = 0) {
    const u = this.u;
    u.uT.value = (u.uT.value + dt) % 600;
    const n = (this.g.instanceCount = sheets.length);
    this.mesh.visible = n > 0;
    if (!n) return;
    sheets.forEach((s, i) => { this.from.setXYZW(i, s.x0, s.r0, s.x1, s.r1); this.way.setXYZW(i, s.out0, s.out1, s.up, s.life); this.amt.setXY(i, s.k, s.soft ? -s.low : s.low); });
    this.from.needsUpdate = this.way.needsUpdate = this.amt.needsUpdate = true;
    u.uAt.value.set(x, y, z, yaw); u.uGo.value.set(vx, vz, turn); u.uDry.value = dry;
  }
}
