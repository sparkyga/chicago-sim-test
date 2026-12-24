import * as THREE from 'three';
import { U } from './materials';

const N = 700;

/** Small pool of soft round particles: spray, dust, smoke, confetti. */
export class Fx {
  /** Flat foam on water. */
  readonly foam: Foam;
  readonly points: THREE.Points;
  private pos = new Float32Array(N * 3);
  private col = new Float32Array(N * 4);
  private size = new Float32Array(N);
  private vel = new Float32Array(N * 3);
  private life = new Float32Array(N);
  private span = new Float32Array(N).fill(1);
  private grow = new Float32Array(N);
  private fall = new Float32Array(N);
  private alpha = new Float32Array(N);
  private next = 0;
  private live = 0;

  constructor() {
    this.foam = new Foam();
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('tint', new THREE.BufferAttribute(this.col, 4));
    g.setAttribute('size', new THREE.BufferAttribute(this.size, 1));
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uNight: U.uNight, uH: { value: 800 } }, // below: thin ones are mist and have no edge
      vertexShader: 'attribute vec4 tint; attribute float size; uniform float uH; varying vec4 c; void main() { c = tint; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = min(180.0, size * uH * projectionMatrix[1][1] * 0.5 / max(0.1, -p.z)); if (c.a <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }',
      fragmentShader: `uniform float uNight; varying vec4 c; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = c.a * smoothstep(1.0, mix(0.0, 0.55, smoothstep(0.12, 0.45, c.a)), d); if (a < 0.01) discard; gl_FragColor = vec4(c.rgb * (1.0 - 0.72 * uNight), a);
        #include <colorspace_fragment>
      }`,
    }));
    this.points.frustumCulled = false;
    this.points.renderOrder = 15;
  }

  /** One particle. `fall` is downward acceleration, `grow` metres per second. */
  add(x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, size: number, color: number, alpha = 0.7, grow = 0, fall = 0) {
    const i = this.next;
    this.next = (i + 1) % N;
    this.pos.set([x, y, z], i * 3); this.vel.set([vx, vy, vz], i * 3);
    const c = tmp.setHex(color);
    this.col.set([c.r, c.g, c.b, alpha], i * 4);
    this.size[i] = size; this.life[i] = this.span[i] = life; this.grow[i] = grow; this.fall[i] = fall; this.alpha[i] = alpha;
    this.live = N;
  }

  burst(x: number, y: number, z: number, n: number, speed: number, o: { life?: number; size?: number; color?: number | number[]; alpha?: number; grow?: number; fall?: number; up?: number } = {}) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.2832, s = speed * (0.35 + 0.65 * Math.random()), c = o.color ?? 0xffffff;
      this.add(x, y, z, Math.cos(a) * s, (o.up ?? speed) * (0.4 + 0.6 * Math.random()), Math.sin(a) * s, (o.life ?? 0.8) * (0.6 + 0.4 * Math.random()), o.size ?? 0.25, Array.isArray(c) ? c[i % c.length] : c, o.alpha ?? 0.7, o.grow ?? 0, o.fall ?? 9);
    }
  }

  update(dt: number, height: number) {
    this.foam.update(dt);
    (this.points.material as THREE.ShaderMaterial).uniforms.uH.value = height;
    this.points.visible = this.live > 0;
    if (!this.live) return;
    this.live = 0;
    for (let i = 0; i < N; i++) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt;
      const k = Math.max(0, this.life[i] / this.span[i]);
      if (k > 0) this.live++;
      this.vel[i * 3 + 1] -= this.fall[i] * dt;
      for (let a = 0; a < 3; a++) this.pos[i * 3 + a] += this.vel[i * 3 + a] * dt;
      this.size[i] += this.grow[i] * dt;
      this.col[i * 4 + 3] = this.alpha[i] * Math.min(1, k * 2);
    }
    for (const a of ['position', 'tint', 'size']) (this.points.geometry.getAttribute(a) as THREE.BufferAttribute).needsUpdate = true;
  }
}
const tmp = new THREE.Color();

const M = 420;
/** Foam patches that lie flat on the water. */
export class Foam {
  readonly mesh: THREE.Mesh;
  private at = new Float32Array(M * 3);
  private sz = new Float32Array(M * 3); // size, alpha, turn
  private born = new Float32Array(M * 3); // life left, life, growth
  private next = 0;
  private live = false;

  constructor() {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), 3));
    g.setIndex([0, 2, 1, 0, 3, 2]);
    g.setAttribute('at', new THREE.InstancedBufferAttribute(this.at, 3));
    g.setAttribute('sz', new THREE.InstancedBufferAttribute(this.sz, 3));
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, uniforms: { uNight: U.uNight, uFog: U.uFog },
      vertexShader: 'attribute vec3 at, sz; varying vec2 q; varying float a, seed; void main() { q = position.xz; a = sz.y; seed = sz.z; float c = cos(sz.z), s = sin(sz.z); vec2 r = mat2(c, s, -s, c) * position.xz * sz.x; gl_Position = projectionMatrix * viewMatrix * vec4(at + vec3(r.x, 0.0, r.y), 1.0); if (a <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }',
      fragmentShader: `uniform float uNight; varying vec2 q; varying float a, seed;
        float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main() { float d = length(q), k = n(q * 3.0 + seed * 9.0) * 0.6 + n(q * 7.0 + seed * 5.0) * 0.4; float m = smoothstep(1.0, 0.35, d) * smoothstep(0.30, 0.62, k + a * 0.35); if (m * a < 0.01) discard; gl_FragColor = vec4(vec3(0.90, 0.96, 0.97) * (1.0 - 0.75 * uNight), m * min(1.0, a * 1.4));
        #include <colorspace_fragment>
      }`,
    }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
  }

  add(x: number, y: number, z: number, size: number, life: number, grow: number, alpha = 0.7) {
    const i = this.next;
    this.next = (i + 1) % M;
    this.at.set([x, y, z], i * 3); this.sz.set([size, alpha, Math.random() * 6.28], i * 3); this.born.set([life, alpha / life, grow], i * 3);
    this.live = true;
  }

  update(dt: number) {
    this.mesh.visible = this.live;
    if (!this.live) return;
    this.live = false;
    for (let i = 0; i < M; i++) {
      if (this.born[i * 3] <= 0) continue;
      this.born[i * 3] -= dt;
      this.sz[i * 3] += this.born[i * 3 + 2] * dt;
      this.sz[i * 3 + 1] = Math.max(0, this.born[i * 3] * this.born[i * 3 + 1]);
      if (this.born[i * 3] > 0) this.live = true; else this.sz[i * 3 + 1] = 0;
    }
    for (const a of ['at', 'sz']) (this.mesh.geometry.getAttribute(a) as THREE.BufferAttribute).needsUpdate = true;
  }
}
