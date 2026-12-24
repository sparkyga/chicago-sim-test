import * as THREE from 'three';
import { U } from '../../render/materials';

/** Fireflies over the lawns and the street, and the drops of the sprinkler: two clouds of points, worked out on the graphics card. */
const FLIES = 30, DROPS = 700;
const points = (n: number, data: Record<string, number[]>, m: THREE.ShaderMaterial) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Array(n * 3).fill(0), 3)); for (const [k, v] of Object.entries(data)) g.setAttribute(k, new THREE.Float32BufferAttribute(v, v.length / n)); const p = new THREE.Points(g, m); p.frustumCulled = false; p.visible = false; return p; };
const SIZE = 'uniform float uH; float sized(float s, vec4 p) { return clamp(s * uH * projectionMatrix[1][1] / max(0.1, -p.z), 1.5, 60.0); }';

export class Fireflies {
  readonly mesh: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private u = { uT: { value: 0 }, uN: { value: 0 }, uH: { value: 400 } };
  /** Where they fly: x, z and the ground there. The first one is the one that everybody sees first. */
  constructor(home: readonly (readonly [number, number, number])[]) {
    const at: number[] = [], seed: number[] = []; for (let i = 0; i < FLIES; i++) { const [x, z, y] = home[i % home.length], a = i * 2.4, r = i < home.length ? 0 : 1.6; at.push(x + Math.cos(a) * r, y, z + Math.sin(a) * r); seed.push((i * 0.618) % 1, i); }
    this.mesh = points(FLIES, { at, seed }, new THREE.ShaderMaterial({ name: 'july-flies', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.u,
      vertexShader: `uniform float uT, uN; attribute vec3 at; attribute vec2 seed; varying float on; ${SIZE} void main() {
        float s = seed.x * 6.283, T = uT * (0.8 + 0.4 * seed.x); vec3 p = at + vec3(1.1 * sin(T * 0.31 + s) + 0.4 * sin(T * 0.9 + s * 3.0), 0.75 + 0.55 * seed.x + 0.35 * sin(T * 0.43 + s * 2.0), 1.1 * cos(T * 0.27 + s * 1.7) + 0.35 * sin(T * 0.8 + s));
        // A light that comes up quickly, goes slowly, and rises while it does.
        float c = fract(uT / (3.4 + 2.6 * seed.x) + seed.x * 5.3 * step(0.5, seed.y)); on = smoothstep(0.0, 0.06, c) * (1.0 - smoothstep(0.1, 0.30, c)) * smoothstep(seed.y, seed.y + 0.8, uN); p.y += 0.35 * smoothstep(0.0, 0.3, c);
        vec4 q = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * q; gl_PointSize = on > 0.003 ? sized(0.11, q) : 0.0; }`,
      fragmentShader: `varying float on; void main() { float d = length(gl_PointCoord - 0.5) * 2.0, a = on * (exp(-d * d * 7.0) * 0.4 + smoothstep(0.24, 0.1, d)); if (d > 1.0 || a < 0.004) discard; gl_FragColor = vec4(vec3(0.86, 1.0, 0.28) * a * 1.25, 1.0);
        #include <colorspace_fragment>
      }` })) as typeof this.mesh; this.mesh.name = 'july-flies'; this.mesh.renderOrder = 16;
  }
  /** `n` of them are about. */
  update(dt: number, n: number, height: number) { this.u.uT.value += dt; this.u.uN.value = n; this.u.uH.value = height; this.mesh.visible = n > 0; }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}

export class Spray {
  readonly mesh: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private u = { uT: { value: 0 }, uK: { value: 0 }, uA: { value: 0 }, uNight: U.uNight, uH: { value: 400 } };
  /** Radians the bar is turned at the moment: the whole sheet of water leans that way. */
  angle = 0; private t = 0;
  constructor(x: number, y: number, z: number, a: number) {
    const seed: number[] = []; for (let i = 0; i < DROPS; i++) seed.push((i % 11) / 10 - 0.5 + 0.03 * Math.sin(i * 91.7), (Math.abs(Math.sin(i * 12.9898) * 43758.5453)) % 1, (Math.abs(Math.sin(i * 78.233) * 9631.17)) % 1);
    this.mesh = points(DROPS, { seed }, new THREE.ShaderMaterial({ name: 'july-spray', transparent: true, depthWrite: false, uniforms: this.u,
      vertexShader: `uniform float uT, uK; attribute vec3 seed; varying float a; ${SIZE} void main() {
        // Each drop left its hole a while ago, and the bar stood differently then.
        float age = mod(seed.y * 1.45 + uT, 1.45), T = uT - age, ang = 0.95 * sin(T * 0.85), out0 = seed.x * 0.75; vec3 v = vec3(sin(out0), 1.0, 0.0) * 5.4; v = vec3(v.x, v.y * cos(ang), v.y * sin(ang) * 0.62); v *= 0.94 + 0.12 * seed.z;
        vec3 p = vec3(seed.x * 0.4, 0.09, 0.0) + v * age + vec3(0.0, -4.9 * age * age * 0.92, 0.0); a = uK * step(0.0, p.y) * (0.75 - 0.35 * age);
        vec4 q = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * q; gl_PointSize = a > 0.0 ? sized(0.022 + 0.03 * age * seed.z, q) : 0.0; }`,
      fragmentShader: `uniform float uNight; varying float a; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; gl_FragColor = vec4(mix(vec3(0.94, 0.96, 1.0), vec3(0.42, 0.50, 0.62), uNight), a * (1.0 - d * d));
        #include <colorspace_fragment>
      }` })) as typeof this.mesh; this.mesh.name = 'july-spray'; this.mesh.position.set(x, y, z); this.mesh.rotation.y = a; this.mesh.renderOrder = 13;
  }
  /** Gives true once a stroke, when the water comes down on this side. */
  update(dt: number, k: number, height: number) { this.t += dt; this.u.uT.value = this.t; this.u.uK.value = k; this.u.uH.value = height; const was = this.angle; this.angle = Math.sin(this.t * 0.85); this.mesh.visible = k > 0.01; return k > 0.5 && ((was < 0.6 && this.angle >= 0.6) || (was > -0.6 && this.angle <= -0.6)); }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}

const TRAIL = 80, SPARKS = 70;
/** The burning end of a sparkler: a white heart, sparks that fly off it, and the line it has written, which fades. */
export class Sparks {
  readonly mesh: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private at = new THREE.BufferAttribute(new Float32Array(TRAIL * 3 + SPARKS * 3 + 3), 3); private seed: THREE.BufferAttribute; private next = 0; private due = 0; private t = 0;
  private u = { uT: { value: 0 }, uK: { value: 0 }, uHead: { value: new THREE.Vector3() }, uH: { value: 400 } };
  constructor() {
    const n = TRAIL + SPARKS + 1, s: number[] = []; for (let i = 0; i < n; i++) s.push(i < TRAIL ? 0 : i < TRAIL + SPARKS ? 1 : 2, i < TRAIL ? -99 : (i * 0.618034) % 1); // which of the three it is; when it was written, or its dice
    this.mesh = points(n, {}, new THREE.ShaderMaterial({ name: 'july-sparks', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.u,
      vertexShader: `uniform float uT, uK; uniform vec3 uHead; attribute vec2 seed; varying vec4 c; ${SIZE} void main() {
        vec3 p = position; float s = 0.0; c = vec4(0.0);
        if (seed.x < 0.5) { float a = clamp(1.0 - (uT - seed.y) / 1.5, 0.0, 1.0); c = vec4(1.0, 0.55 + 0.3 * a, 0.18 + 0.4 * a * a, a * a * 0.8); s = 0.035 + 0.03 * a; }
        else if (seed.x < 1.5) { float g = floor(uT * 5.0 + seed.y * 7.0), f = fract(uT * 5.0 + seed.y * 7.0), a = fract(sin(g * 12.9 + seed.y * 78.2) * 437.5) * 6.283, b = fract(sin(g * 39.3 + seed.y * 11.1) * 957.3) * 2.0 - 1.0, r = sqrt(1.0 - b * b); p = uHead + vec3(cos(a) * r, b, sin(a) * r) * 0.24 * sqrt(f) - vec3(0.0, 0.09 * f * f, 0.0); c = vec4(1.0, 0.86, 0.55, uK * (1.0 - f)); s = 0.022; }
        else { p = uHead; c = vec4(1.0, 0.9, 0.7, uK * (0.8 + 0.2 * sin(uT * 61.0))); s = 0.34; }
        vec4 q = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * q; gl_PointSize = c.a > 0.004 ? sized(s, q) : 0.0; }`,
      fragmentShader: `varying vec4 c; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; float a = c.a * (0.55 * exp(-d * d * 5.0) + smoothstep(0.45, 0.05, d) * 0.7); gl_FragColor = vec4(c.rgb * a * 1.3, 1.0);
        #include <colorspace_fragment>
      }` })) as typeof this.mesh; this.mesh.name = 'july-sparks'; this.mesh.renderOrder = 17;
    this.at.setUsage(THREE.DynamicDrawUsage); this.mesh.geometry.setAttribute('position', this.at); this.seed = new THREE.Float32BufferAttribute(s, 2); this.seed.setUsage(THREE.DynamicDrawUsage); this.mesh.geometry.setAttribute('seed', this.seed);
  }
  private last = new THREE.Vector3();
  /** Null: it has gone out, and the line fades. */
  update(dt: number, head: THREE.Vector3 | null, height: number) {
    this.t += dt; const u = this.u; u.uT.value = this.t; u.uH.value = height; u.uK.value = Math.max(0, Math.min(1, u.uK.value + (head ? dt * 6 : -dt * 5))); if (head) u.uHead.value.copy(head);
    if (head) { this.mesh.visible = true; this.due = 1.6; const d = this.last.distanceTo(head); if (d > 0.022) { const n = Math.min(6, Math.ceil(d / 0.03)); for (let i = 1; i <= n; i++) { const j = this.next; this.next = (j + 1) % TRAIL; const k = d > 1 ? 1 : i / n; this.at.setXYZ(j, this.last.x + (head.x - this.last.x) * k, this.last.y + (head.y - this.last.y) * k, this.last.z + (head.z - this.last.z) * k); this.seed.setY(j, this.t); } this.at.needsUpdate = this.seed.needsUpdate = true; this.last.copy(head); } }
    else if (this.mesh.visible && (this.due -= dt) < 0) this.mesh.visible = false;
  }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
