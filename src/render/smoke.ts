import * as THREE from 'three';
import { U } from './materials';

const N = 1400, GAP = 0.75; // enough for fifteen seconds at full speed, the puffs closer together than they are wide
/** A line of smoke that hangs in the air: every puff is written once and grows and fades in the shader, so a long loop costs nothing. */
export class Smoke {
  readonly points: THREE.Points;
  private at = new Float32Array(N * 3); private born = new Float32Array(N * 2).fill(-1e3);
  private next = 0; private from = 0; private now = 0; private last = -1e3; private away: [number, number, number] = [NaN, 0, 0];
  private u = { uNight: U.uNight, uH: { value: 800 }, uNow: { value: 0 }, uLife: { value: 15 }, uWind: { value: new THREE.Vector2() }, uTint: { value: new THREE.Color(1, 1, 1) }, uFat: { value: 1 } };

  /** `fat` makes the puffs bigger, for smoke that is seen from far away. */
  constructor(fat = 1) {
    this.u.uFat.value = fat;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.at, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('born', new THREE.BufferAttribute(this.born, 2).setUsage(THREE.DynamicDrawUsage));
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({
      name: 'smoke', transparent: true, depthWrite: false, uniforms: this.u,
      vertexShader: `attribute vec2 born; uniform float uH, uNow, uLife, uFat; uniform vec2 uWind; varying float a; varying float k;
        void main() {
          float t = uNow - born.x, f = t / uLife, w = (1.15 + 1.6 * sqrt(max(t, 0.0))) * (0.85 + 0.3 * born.y) * uFat; k = born.y;
          vec3 q = position; q.xz += uWind * t * 0.35 + vec2(sin(k * 40.0 + t * 0.3), cos(k * 27.0 + t * 0.25)) * 0.12 * t; q.y += sin(k * 63.0) * 0.06 * t;
          vec4 p = viewMatrix * vec4(q, 1.0);
          gl_Position = projectionMatrix * p; gl_PointSize = min(uH * 0.3, w * uH * projectionMatrix[1][1] * 0.5 / max(0.1, -p.z));
          a = (1.0 - f) * min(1.0, t * 14.0) * 0.4 / (0.7 + 0.3 * w / uFat) * smoothstep(5.0, 15.0, -p.z);
          if (f >= 1.0 || t < 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: `uniform float uNight; uniform vec3 uTint; varying float a; varying float k; void main() { vec2 q = gl_PointCoord - 0.5; float d = length(q) * 2.0, b = a * smoothstep(1.0, 0.25, d); if (b < 0.01) discard; gl_FragColor = vec4(uTint * (1.0 - 0.7 * uNight) * (0.9 - 0.12 * q.y * 2.0), b);
        #include <colorspace_fragment>
      }`,
    }));
    this.points.frustumCulled = false; this.points.renderOrder = 13; this.points.visible = false;
  }

  /** Lay smoke from where it last was to here. A pause leaves a gap. */
  to(x: number, y: number, z: number, on: boolean) {
    const p = this.away;
    if (!on) { p[0] = NaN; return; }
    if (Number.isNaN(p[0]) || Math.hypot(x - p[0], y - p[1], z - p[2]) > 30) { this.away = [x, y, z]; return; }
    const d = Math.hypot(x - p[0], y - p[1], z - p[2]), n = Math.floor(d / GAP);
    for (let i = 1; i <= n; i++) { const k = (i * GAP) / d; this.puff(p[0] + (x - p[0]) * k, p[1] + (y - p[1]) * k, p[2] + (z - p[2]) * k); }
    if (n) { const k = (n * GAP) / d; p[0] += (x - p[0]) * k; p[1] += (y - p[1]) * k; p[2] += (z - p[2]) * k; }
  }
  private puff(x: number, y: number, z: number) {
    const i = this.next; this.next = (i + 1) % N; this.last = this.now;
    this.at[i * 3] = x; this.at[i * 3 + 1] = y; this.at[i * 3 + 2] = z; this.born[i * 2] = this.now; this.born[i * 2 + 1] = Math.random();
  }
  /** `h` is the height of the picture in pixels. */
  update(dt: number, h: number, wind: [number, number]) {
    this.now += dt; this.u.uNow.value = this.now; this.u.uH.value = h; this.u.uWind.value.set(...wind);
    this.points.visible = this.now - this.last < this.u.uLife.value;
    if (this.next === this.from) return;
    // All of it, 28 KB: sending only what is new would lose the puffs of every frame that is not drawn.
    for (const n of ['position', 'born']) this.points.geometry.getAttribute(n).needsUpdate = true;
    this.from = this.next;
  }
  get alive() { return this.points.visible; }
}

const K = 40;
/** Two thin white lines that hard turns draw from the wing tips. */
export class Streaks {
  readonly mesh: THREE.Mesh;
  private pts = new Float32Array(K * 2 * 4); private pos = new Float32Array(K * 2 * 6); private a = new Float32Array(K * 2 * 2); private n = 0; private gap = 0;
  constructor() {
    const g = new THREE.BufferGeometry(), idx: number[] = [];
    for (let s = 0; s < 2; s++) for (let i = 1; i < K; i++) { const o = (s * K + i) * 2; idx.push(o - 2, o - 1, o, o, o - 1, o + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('a', new THREE.BufferAttribute(this.a, 1).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      name: 'streaks', transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uNight: U.uNight },
      vertexShader: 'attribute float a; varying float v; void main() { v = a; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uNight; varying float v; void main() { if (v < 0.01) discard; gl_FragColor = vec4(vec3(1.0 - 0.6 * uNight), v);\n#include <colorspace_fragment>\n}',
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 14; this.mesh.visible = false;
  }
  /** Add both tips; `k` is how strong the streak is here, 0 to 1. */
  add(dt: number, tips: [number, number, number][], k: number, cam: THREE.Vector3) {
    const { pts: p } = this;
    if ((this.gap -= dt) <= 0) {
      this.gap = 0.028;
      for (let s = 0; s < 2; s++) { const o = s * K * 4; p.copyWithin(o + 4, o, o + (K - 1) * 4); }
      this.n = k > 0.02 ? K : Math.max(0, this.n - 1);
    }
    for (let s = 0; s < 2; s++) { const o = s * K * 4; p[o] = tips[s][0]; p[o + 1] = tips[s][1]; p[o + 2] = tips[s][2]; p[o + 3] = k; }
    this.mesh.visible = this.n > 0;
    if (!this.mesh.visible) return;
    for (let s = 0; s < 2; s++) for (let i = 0; i < K; i++) {
      const o = (s * K + i) * 4, q = (s * K + Math.min(K - 1, i + 1)) * 4, r = (s * K + Math.max(0, i - 1)) * 4, x = p[o], y = p[o + 1], z = p[o + 2], tx = p[q] - p[r], ty = p[q + 1] - p[r + 1], tz = p[q + 2] - p[r + 2], ex = cam.x - x, ey = cam.y - y, ez = cam.z - z;
      let sx = ty * ez - tz * ey, sy = tz * ex - tx * ez, sz = tx * ey - ty * ex;
      const f = i / (K - 1), w = (0.025 + 0.07 * f) / (Math.hypot(sx, sy, sz) || 1), e = (s * K + i) * 6;
      sx *= w; sy *= w; sz *= w;
      this.pos[e] = x + sx; this.pos[e + 1] = y + sy; this.pos[e + 2] = z + sz; this.pos[e + 3] = x - sx; this.pos[e + 4] = y - sy; this.pos[e + 5] = z - sz;
      this.a[(s * K + i) * 2] = this.a[(s * K + i) * 2 + 1] = p[o + 3] * (1 - f) * 0.7;
    }
    this.mesh.geometry.getAttribute('position').needsUpdate = true; this.mesh.geometry.getAttribute('a').needsUpdate = true;
  }
}
