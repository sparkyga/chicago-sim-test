import * as THREE from 'three';
import { ROLLERS, U } from './materials';

const N = 132, STEP = 1.25;
/** What a boat leaves behind: churned water in the middle and two low waves that run apart. One strip that lies on the lake, made wider with age by
 *  the graphics card, so that the arms stay sharp however far they are apart. */
export class Wake {
  readonly mesh: THREE.Mesh;
  /** Middle and time of birth; to the right, half the width at birth and strength. Two of each per point, one for either side. */
  private a = new Float32Array(N * 8); private b = new Float32Array(N * 8);
  private A: THREE.BufferAttribute; private B: THREE.BufferAttribute;
  private t = 0; private live = 0; private last = [NaN, 0, 0];
  private u = { uNow: { value: 0 }, uNight: U.uNight, uSwA: U.uSwA, uSwB: U.uSwB, uSwT: U.uSwT };

  constructor() {
    const g = new THREE.BufferGeometry(), side = new Float32Array(N * 2), idx: number[] = [];
    for (let i = 0; i < N; i++) { side[i * 2] = -1; side[i * 2 + 1] = 1; if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3)); g.setAttribute('at', (this.A = new THREE.BufferAttribute(this.a, 4))); g.setAttribute('b', (this.B = new THREE.BufferAttribute(this.b, 4))); g.setAttribute('side', new THREE.BufferAttribute(side, 1)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, uniforms: this.u,
      vertexShader: `attribute vec4 at, b; attribute float side; uniform float uNow; varying vec4 q; varying vec2 w; varying float k;${ROLLERS}
        void main() { float age = uNow - at.w, half_ = b.z + (1.1 + 1.5 * b.w) * age / (1.0 + age * 0.05) + 0.3; vec3 p = at.xyz + vec3(b.x, 0.0, b.y) * side * half_;
          p.y += rollers(p.xz).x; q = vec4(side, half_, age, b.z); w = p.xz; k = b.w; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `uniform float uNight; varying vec4 q; varying vec2 w; varying float k;
        float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main() {
          float d = abs(q.x) * q.y, age = q.z, m = n(w * 1.7) * 0.6 + n(w * 4.3) * 0.4, big = n(w * 0.45);
          // The middle goes from solid white to lace, bright threads around growing holes, then to nothing.
          float mid = q.w * (1.0 + 0.35 * age), web = 1.0 - abs(2.0 * n(w * 1.55 + 1.3 * vec2(m, big)) - 1.0), body = 1.35 * exp(-age * 0.95), lace = smoothstep(0.52 + 0.07 * age, 1.0, web * 0.72 + m * 0.42);
          float churn = smoothstep(mid, mid * 0.45, d + 0.55 * mid * (0.5 - m)) * min(1.0, body * (0.72 + 0.5 * m) + lace) * exp(-age * 0.30);
          float wide = 0.22 + 0.13 * age, arm = (1.0 - smoothstep(0.0, wide, abs(d - (q.y - wide - 0.1)))) * smoothstep(0.25, 0.75, m * 0.6 + big * 0.5 + 0.25 * k - age * 0.03) * exp(-age * 0.30) * smoothstep(0.05, 0.5, age);
          float a = max(churn * 0.92, arm * 0.75) * smoothstep(0.0, 0.25, k) * smoothstep(7.5, 5.5, age);
          if (a < 0.012) discard;
          gl_FragColor = vec4(vec3(0.90, 0.96, 0.97) * (1.0 - 0.75 * uNight), a);
        #include <colorspace_fragment>
        }`,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; this.mesh.visible = false;
  }

  private put(i: number, x: number, y: number, z: number, rx: number, rz: number, half: number, k: number) {
    for (const o of [i * 8, i * 8 + 4]) { this.a[o] = x; this.a[o + 1] = y; this.a[o + 2] = z; this.a[o + 3] = this.t; this.b[o] = rx; this.b[o + 1] = rz; this.b[o + 2] = half; this.b[o + 3] = k; }
  }
  /** Once a frame. (x, z) is the stern, `yaw` the heading, `k` how much water is moved, 0 for none. */
  update(dt: number, x = NaN, y = 0, z = 0, yaw = 0, half = 1, k = 0) {
    this.t += dt; this.u.uNow.value = this.t;
    if (this.live > 0) this.live -= dt;
    const [lx, , lz] = this.last, gone = !(x === x), far = Math.hypot(x - lx, z - lz), jump = !(far < 12);
    if (!gone && (k > 0.01 || this.live > 0)) {
      const rx = Math.cos(yaw), rz = -Math.sin(yaw);
      if (jump) for (let i = 0; i < N; i++) this.put(i, x, y, z, rx, rz, 0, 0); // nothing leads from there to here
      else if (far > STEP) { this.a.copyWithin(8, 0, (N - 1) * 8); this.b.copyWithin(8, 0, (N - 1) * 8); }
      if (jump || far > STEP) this.last = [x, y, z];
      this.put(0, x, y, z, rx, rz, half, k);
      if (k > 0.01) this.live = 8;
      this.A.needsUpdate = this.B.needsUpdate = true;
    }
    this.mesh.visible = this.live > 0;
  }
  /** Forget all of it. */
  clear() { this.last = [NaN, 0, 0]; this.live = 0; }
}
