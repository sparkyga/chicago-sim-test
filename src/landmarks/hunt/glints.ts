import * as THREE from 'three';

const N = 48;

/** Small four-pointed sparkles. One draw call for all of them, none when nothing glitters. */
export class Glints {
  readonly points: THREE.Points;
  private pos = new Float32Array(N * 3);
  /** Size in metres, age 0..1, spin, strength. */
  private dat = new Float32Array(N * 4);
  private col = new Float32Array(N * 3);
  private life = new Float32Array(N);
  private rise = new Float32Array(N);
  private next = 0;
  private live = 0;

  constructor() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('dat', new THREE.BufferAttribute(this.dat, 4));
    g.setAttribute('tint', new THREE.BufferAttribute(this.col, 3));
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uH: { value: 800 } },
      vertexShader: `attribute vec4 dat; attribute vec3 tint; uniform float uH; varying vec3 c; varying vec3 q;
        void main() {
          c = tint; q = vec3(sin(3.1416 * dat.y) * dat.w, dat.z, dat.y);
          vec4 p = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * p;
          gl_PointSize = clamp(dat.x * uH * projectionMatrix[1][1] * 0.5 / max(0.1, -p.z), 5.0, 150.0);
          if (q.x <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: `varying vec3 c; varying vec3 q;
        void main() {
          vec2 p = gl_PointCoord * 2.0 - 1.0;
          float a = q.y + q.z * 0.7, s = sin(a), k = cos(a), r = length(p);
          p = mat2(k, s, -s, k) * p;
          float ray = max(0.0, 1.0 - 30.0 * abs(p.x * p.y)) * max(0.0, 1.0 - r), core = exp(-r * r * 26.0);
          float o = clamp(ray * 1.25 + core, 0.0, 1.0) * q.x;
          if (o < 0.02) discard;
          gl_FragColor = vec4(mix(c, vec3(1.0, 0.98, 0.9), clamp(core * 1.3 + ray * 0.35, 0.0, 1.0)), o);
          #include <colorspace_fragment>
        }`,
    }));
    this.points.frustumCulled = false;
    this.points.renderOrder = 16;
    this.points.visible = false;
  }

  add(x: number, y: number, z: number, size: number, life: number, color = 0xffb520, strength = 1, rise = 0) {
    const i = this.next;
    this.next = (i + 1) % N;
    tint.setHex(color);
    this.pos.set([x, y, z], i * 3); this.dat.set([size, 0.001, Math.random() * 1.57, strength], i * 4); this.col.set([tint.r, tint.g, tint.b], i * 3);
    this.life[i] = life; this.rise[i] = rise;
    this.live = 1;
  }

  update(dt: number, height: number) {
    this.points.visible = this.live > 0;
    if (!this.live) return;
    (this.points.material as THREE.ShaderMaterial).uniforms.uH.value = height;
    this.live = 0;
    for (let i = 0; i < N; i++) {
      if (this.life[i] <= 0) continue;
      const a = (this.dat[i * 4 + 1] += dt / this.life[i]);
      this.pos[i * 3 + 1] += this.rise[i] * dt;
      if (a >= 1) { this.life[i] = 0; this.dat[i * 4 + 3] = 0; } else this.live++;
    }
    for (const k of ['position', 'dat', 'tint']) (this.points.geometry.getAttribute(k) as THREE.BufferAttribute).needsUpdate = true;
  }
}
const tint = new THREE.Color();
