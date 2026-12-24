import * as THREE from 'three';
import { geometry } from '../../render/models';
import { propMaterial, U } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { clamp, cos, hypot, max, min, PI, seeded, sin, turnTo, type V3, yawTo } from './kit';

/** What a stone leaves on the water, and what swims there. */

const N = 72;
/** Thin rings that widen on the water and stay for a while. */
export class Rings {
  readonly mesh: THREE.Mesh;
  private at = new Float32Array(N * 4); private age = new Float32Array(N * 3); private next = 0; private live = 0;
  constructor() {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), 3)); g.setIndex([0, 2, 1, 0, 3, 2]);
    g.setAttribute('at', new THREE.InstancedBufferAttribute(this.at, 4)); g.setAttribute('age', new THREE.InstancedBufferAttribute(this.age, 3));
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, uniforms: { uNight: U.uNight },
      vertexShader: 'attribute vec4 at; attribute vec3 age; varying vec2 q; varying vec2 k; void main() { float f = clamp(age.x / age.y, 0.0, 1.0); q = position.xz; k = vec2(f, age.z); gl_Position = projectionMatrix * viewMatrix * vec4(at.xyz + vec3(position.x, 0.0, position.z) * at.w * (0.12 + 0.88 * sqrt(f)), 1.0); if (age.y <= 0.0 || age.x >= age.y) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }',
      fragmentShader: `uniform float uNight; varying vec2 q; varying vec2 k; void main() { float d = length(q), w = 0.05 + fwidth(d) * 1.5, r = smoothstep(w, 0.0, abs(d - 0.9)) + 0.7 * smoothstep(w, 0.0, abs(d - 0.62)) * step(0.12, k.x) + 0.45 * smoothstep(w, 0.0, abs(d - 0.36)) * step(0.3, k.x); float a = r * (1.0 - k.x) * k.y; if (a < 0.01) discard; gl_FragColor = vec4(vec3(0.93, 0.97, 0.98) * (1.0 - 0.38 * uNight), min(1.0, a));
        #include <colorspace_fragment>
      }`,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; this.mesh.visible = false; this.mesh.name = 'lawn-rings';
  }
  add(x: number, y: number, z: number, size: number, life: number, alpha = 0.9) { const i = this.next; this.next = (i + 1) % N; this.at.set([x, y, z, size], i * 4); this.age.set([0, life, alpha], i * 3); this.live = max(this.live, life); this.mesh.visible = true; this.send(); }
  update(dt: number) { if (this.live <= 0) { this.mesh.visible = false; return; } this.live -= dt; for (let i = 0; i < N; i++) this.age[i * 3] += dt; this.send(); }
  private send() { for (const n of ['at', 'age']) (this.mesh.geometry.getAttribute(n) as THREE.BufferAttribute).needsUpdate = true; }
}

const T = 26;
/** The way a stone has come, as a pale thread behind it: hardly there by day, plain at night. */
export class Trail {
  readonly mesh: THREE.Mesh;
  private p: V3[] = Array.from({ length: T }, () => [0, 0, 0]); private n = 0; private pos = new THREE.BufferAttribute(new Float32Array(T * 6), 3); private fade = new THREE.BufferAttribute(new Float32Array(T * 2), 1); private left = 0;
  private e = new THREE.Vector3(); private d = new THREE.Vector3(); private s = new THREE.Vector3();
  constructor() {
    const g = new THREE.BufferGeometry(), idx: number[] = []; for (let i = 0; i + 1 < T; i++) { const k = i * 2; idx.push(k, k + 1, k + 3, k, k + 3, k + 2); }
    g.setAttribute('position', this.pos); g.setAttribute('fade', this.fade); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uNight: U.uNight }, vertexShader: 'attribute float fade; varying float f; void main() { f = fade; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }', fragmentShader: `uniform float uNight; varying float f; void main() { gl_FragColor = vec4(0.90, 0.95, 1.0, f * f * (0.22 + 0.45 * uNight));
      #include <colorspace_fragment>
      }` }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 7; this.mesh.visible = false; this.mesh.name = 'lawn-trail';
  }
  clear() { this.n = 0; this.left = 0; this.mesh.visible = false; }
  add(x: number, y: number, z: number) { if (this.n === T) this.p.push(this.p.shift()!); else this.n++; const q = this.p[this.n - 1]; q[0] = x; q[1] = y; q[2] = z; this.left = 1; }
  /** Fades once nothing is added any more. */
  update(dt: number, cam: THREE.Vector3, moving: boolean) {
    if (!moving) this.left = max(0, this.left - dt * 1.6);
    if (!(this.mesh.visible = this.n > 2 && this.left > 0)) return;
    for (let i = 0; i < T; i++) {
      const k = min(i, this.n - 1), a = this.p[max(0, k - 1)], b = this.p[min(this.n - 1, k + 1)], q = this.p[k];
      this.e.set(q[0] - cam.x, q[1] - cam.y, q[2] - cam.z); const far = this.e.length(); this.d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); this.s.crossVectors(this.d, this.e); const l = this.s.length() || 1, w = (0.006 + far * 0.001) / l;
      for (const e of [0, 1]) { const v = e ? w : -w; this.pos.setXYZ(i * 2 + e, q[0] + this.s.x * v, q[1] + this.s.y * v, q[2] + this.s.z * v); this.fade.setX(i * 2 + e, i < this.n ? (k / this.n) * this.left : 0); }
    }
    this.pos.needsUpdate = this.fade.needsUpdate = true;
  }
}

/** Seconds from one set of waves to the next, how fast they come in, and how far apart the crests are. */
const SET = 9, COMES = 3.1, APART = 5.6, ROWS = 11, COLS = 27, WIDE = 27;
/** How rough it is right now compared to the average: waves come in sets, and between them it is calm. `far` metres out one sees what will be here in a while. */
export const swell = (t: number, far = 0) => 1 + 0.5 * sin(((t + far / COMES) / SET) * 2 * PI);
/** Rollers that come in toward somebody at the shore. The high ones break a little; where there are none, a lull is on its way. */
export class Swell {
  readonly mesh: THREE.Mesh;
  private edge: THREE.BufferAttribute; private at = { value: new THREE.Vector4() }; private sea = { value: new THREE.Vector4() };
  constructor() {
    // From the foot on the side of the shore over the crest to the back, metres.
    const across = [-1.15, -0.62, -0.32, -0.1, 0.08, 0.42, 1.0, 1.8], M = across.length, n = ROWS * COLS * M, pos = new Float32Array(n * 3), idx: number[] = [], g = new THREE.BufferGeometry();
    for (let r = 0, i = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) for (let m = 0; m < M; m++, i++) { pos.set([(c / (COLS - 1)) * 2 - 1, across[m], r], i * 3); if (c + 1 < COLS && m + 1 < M) idx.push(i, i + M, i + M + 1, i, i + M + 1, i + 1); }
    this.edge = new THREE.BufferAttribute(new Float32Array(n * 2), 2);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('edge', this.edge); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uNight: U.uNight, uTime: U.uTime, uAt: this.at, uSea: this.sea },
      vertexShader: `attribute vec2 edge; uniform vec4 uAt, uSea; varying vec4 t; varying vec2 p;
        void main() {
          const float APART = ${APART.toFixed(2)}, COMES = ${COMES.toFixed(2)};
          float run = uSea.x * COMES, d = (position.z + 1.0) * APART - mod(run, APART), k = floor((run + d) / APART + 0.5), u = position.x, high = 0.5 + 0.5 * sin((uSea.x + d / COMES) * ${((2 * PI) / SET).toFixed(5)});
          float e = d + 0.55 * sin(u * 4.1 + k * 1.7) + 0.22 * sin(u * 10.7 + k * 2.9), on = smoothstep(edge.x + 0.6, edge.x + 3.2, e) * smoothstep(edge.y - 1.0, edge.y - 8.0, e) * smoothstep(1.0, 0.75, abs(u)) * clamp(1.25 - e / 62.0, 0.0, 1.0);
          float big = high * high * (0.72 + 0.28 * sin(u * 6.3 + k * 2.3) * sin(u * 2.7 + k)), v = position.y * (0.7 + 0.5 * big), s = v < 0.0 ? 0.34 : 0.72, h = exp(-v * v / (s * s)), a = (0.015 + 0.30 * big) * on * uSea.y;
          float c = cos(uAt.w), n = sin(uAt.w), X = e + v, Y = u * ${WIDE.toFixed(1)};
          p = vec2(u * 9.0 + k * 3.7, v); t = vec4(big, on * uSea.y, h, v < 0.0 ? 1.0 : 0.0);
          gl_Position = projectionMatrix * viewMatrix * vec4(uAt.x + c * X + n * Y, uAt.y + 0.015 + a * h, uAt.z - n * X + c * Y, 1.0);
        }`,
      fragmentShader: `uniform float uNight, uTime; varying vec4 t; varying vec2 p;
        float h(vec2 v) { return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453); }
        float n(vec2 v) { vec2 i = floor(v), f = fract(v); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main() {
          // The side toward the shore is in its own shadow, the top breaks where it is high, the back shines a little.
          float face = t.w * smoothstep(0.03, 0.45, t.z) * smoothstep(1.02, 0.7, t.z), k = n(vec2(p.x * 2.6, p.y * 5.0 + uTime * 0.5)), foam = smoothstep(0.30, 0.72, t.x * (0.55 + 0.75 * n(vec2(p.x * 0.9, uTime * 0.13 + 4.0)))) * smoothstep(0.55, 0.95, t.z + 0.28 * (k - 0.5));
          float back = (1.0 - t.w) * smoothstep(0.05, 0.9, t.z);
          vec3 c = mix(mix(vec3(0.80, 0.90, 0.94), vec3(0.03, 0.16, 0.21), face), vec3(0.93, 0.97, 0.98), foam) * (1.0 - 0.66 * uNight);
          float a = t.y * max(max(face * 0.62, back * 0.20) * smoothstep(0.02, 0.4, t.x), foam * 0.92);
          if (a < 0.01) discard; gl_FragColor = vec4(c, min(1.0, a));
          #include <colorspace_fragment>
        }`,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; this.mesh.visible = false; this.mesh.name = 'lawn-waves';
  }
  /** In front of somebody at x, z who looks out along the heading `a` (as in Shape.at), over water of height `y`. `wet` says whether there is water at a point: the rollers keep away from the land. */
  lay(x: number, y: number, z: number, a: number, wet: (x: number, z: number) => boolean) {
    this.at.value.set(x, y, z, a);
    const c = cos(a), s = sin(a), M = this.edge.count / (ROWS * COLS), far = (ROWS + 1) * APART;
    for (let i = 0; i < COLS; i++) {
      const w = ((i / (COLS - 1)) * 2 - 1) * WIDE, on = (d: number) => wet(x + c * d + s * w, z - s * d + c * w);
      let d = 14; if (on(d)) { while (d > -2 && on(d)) d -= 0.5; } else { while (d < 40 && !on(d)) d += 0.5; } // from open water back to the shore, or out to where it begins
      let e = max(d + 1, 14); while (e < far && on(e)) e += 1.5;
      for (let r = 0; r < ROWS; r++) for (let m = 0; m < M; m++) this.edge.setXY((r * COLS + i) * M + m, d, e);
    }
    this.edge.needsUpdate = true;
  }
  /** `rough` is the average; the rollers of a set are higher than that, those of a lull hardly there. */
  show(t: number, rough: number) { this.mesh.visible = rough > 0.12; this.sea.value.set(t, clamp(rough * 3.4), 0, 0); }
}

/** Mallards on a pond, minding their own business. */
export class Ducks {
  readonly root = new THREE.Group();
  readonly all: { x: number; z: number; a: number; cx: number; cz: number; r: number; w: number; t: number; cross: number; hen: boolean }[] = [];
  private kinds: THREE.InstancedMesh[];
  private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private p = new THREE.Vector3(); private s = new THREE.Vector3(1, 1, 1);
  constructor(spots: [number, number, number][], readonly y: number) {
    const r = seeded(77);
    spots.forEach(([cx, cz, roam], i) => this.all.push({ x: cx, z: cz, a: 0, cx, cz, r: roam, w: (0.1 + 0.07 * r()) * (i % 2 ? 1 : -1), t: r() * 60, cross: 0, hen: i % 2 === 1 }));
    this.kinds = [false, true].map((hen) => { const o = new THREE.InstancedMesh(geometry(duck(hen).done()), FEATHERS, this.all.filter((d) => d.hen === hen).length); o.frustumCulled = false; this.root.add(o); return o; }); // nobody misses their shadow on the water
  }
  /** Closer to one of them than this many metres? They all stop and look. */
  hit(x: number, z: number, near = 1.5) { const d = this.all.find((q) => hypot(q.x - x, q.z - z) < near); if (d) for (const q of this.all) q.cross = 3.4 + (q === d ? 0.8 : 0); return !!d; }
  update(dt: number, eye: { x: number; z: number }) {
    const at = [0, 0];
    for (const d of this.all) {
      let bob = 0.012 * sin(d.t * 2.1);
      if (d.cross > 0) { d.cross -= dt; d.a += clamp(turnTo(d.a, yawTo(d.x, d.z, eye.x, eye.z) + PI / 2), -3.2 * dt, 3.2 * dt); bob += 0.02 * clamp(d.cross - 2.6); } else {
        // Round in slow loops, now and then a stop.
        const go = clamp(1.2 + sin(d.t * 0.31)); d.t += dt * go; const u = d.t * d.w * 2, X = d.cx + cos(u) * d.r + sin(d.t * 0.07) * 0.8, Z = d.cz + sin(u * 1.3) * d.r * 0.8, dx = X - d.x, dz = Z - d.z, l = hypot(dx, dz);
        if (l > 1e-4) { d.a += turnTo(d.a, Math.atan2(-dz, dx)) * min(1, dt * 2.4); const v = min(l, dt * 0.55); d.x += (dx / l) * v; d.z += (dz / l) * v; }
      }
      const k = d.hen ? 1 : 0; this.m.compose(this.p.set(d.x, this.y + bob, d.z), this.q.setFromEuler(this.e.set(0, d.a, 0)), this.s); this.kinds[k].setMatrixAt(at[k]++, this.m);
    }
    for (const o of this.kinds) o.instanceMatrix.needsUpdate = true;
  }
  dispose() { for (const o of this.kinds) { o.geometry.dispose(); o.dispose(); } }
}
const FEATHERS = propMaterial();
function duck(hen: boolean) {
  const S = new Shape(), B = hen ? 0x8a6a48 : 0xb7b4ad, H = hen ? 0x7a5c3c : 0x1f5a41;
  S.ball(0, 0.035, 0, 0.19, 0.085, 0.1, 10, B); S.ball(0.1, 0.045, 0, 0.1, 0.075, 0.085, 8, hen ? 0x7d5f40 : 0x5b3a2a); // body and breast
  S.quad([-0.15, 0.06, 0.05], [-0.26, 0.105, 0.0], [-0.26, 0.105, 0.0], [-0.15, 0.06, -0.05], hen ? 0x6b5035 : 0xf0eee6, 0, true); S.ball(-0.14, 0.06, 0, 0.07, 0.04, 0.05, 6, hen ? 0x6b5035 : 0x26282a); // tail
  for (const s of [1, -1]) S.ball(-0.02, 0.075, s * 0.062, 0.13, 0.045, 0.035, 7, hen ? 0x74573a : 0x9a968c); // wings
  S.tube([[0.13, 0.07, 0], [0.165, 0.14, 0], [0.175, 0.2, 0]], [0.04, 0.03, 0.03], 7, H); if (!hen) S.tube([[0.158, 0.115, 0], [0.163, 0.13, 0]], [0.0355, 0.0345], 7, 0xf3f1e8);
  S.ball(0.19, 0.222, 0, 0.05, 0.042, 0.038, 8, H); S.box(0.25, 0.212, 0, 0.062, 0.014, 0.036, hen ? 0xc8803a : 0xe0b53a); for (const s of [1, -1]) S.ball(0.212, 0.234, s * 0.032, 0.007, 0.007, 0.005, 5, 0x111111);
  return S;
}
