import * as THREE from 'three';
import { audio } from '../../core/audio';
import { lambert } from '../../render/materials';

/** A small tock of wood on wood. */
export const tock = () => { audio.tone(620, 0.16, 0.05, 'triangle', 0, 0.001, 410); audio.tone(1240, 0.05, 0.03, 'sine', 0, 0.001); audio.hiss(1500, 1.4, 0.10, 0.03, 0, 0.001); };
/** What the same does to the city, `d` metres away: a blow one feels, glass that rattles, car alarms in three directions, and dogs. `panes` 1 in the lantern. */
export function boom(d: number, panes: number) {
  const k = Math.min(1, 0.35 + 500 / (d + 350)), A = audio;
  A.tone(52, 0.55 * k, 2.4, 'sine', 0, 0.012, 27); A.tone(86, 0.22 * k, 0.9, 'triangle', 0.01, 0.01, 40); A.hiss(110, 0.5, 0.75 * k, 2.8, 0, 0.02, 'lowpass', 42); A.hiss(420, 0.6, 0.16 * k, 1.1, 0.06, 0.05, 'bandpass', 160);
  if (panes > 0) for (let i = 0; i < 26; i++) { const t = 0.05 + i * 0.043 + Math.random() * 0.02, f = Math.exp(-i / 9) * panes; A.tone(2100 + Math.random() * 1500, 0.034 * f, 0.05, 'triangle', t, 0.001); A.hiss(3600 + Math.random() * 900, 5, 0.055 * f, 0.03, t, 0.001); }
  // Three cars, each with an alarm of its own.
  const q = 0.020 * k + 0.004; for (let i = 0; i < 9; i++) { A.tone(i % 2 ? 960 : 720, q, 0.22, 'square', 1.1 + i * 0.26, 0.01); if (i < 7) A.tone(540, q * 0.8, 0.3, 'sawtooth', 1.5 + i * 0.46, 0.02, 980); if (i < 5) A.tone(830, q * 0.7, 0.16, 'square', 2.0 + i * 0.62, 0.005); }
  for (const [t, f] of [[1.7, 420], [1.95, 400], [2.7, 300], [2.95, 290], [3.2, 310], [3.9, 520], [4.1, 500]]) { A.tone(f, 0.03 * k + 0.004, 0.11, 'sawtooth', t, 0.008, f * 0.62); A.hiss(f * 3, 1.2, 0.05 * k, 0.09, t, 0.006); }
}

const N = 34;
/** Dust that rolls away over the roofs from under something that was put down. */
export class Dust {
  readonly mesh: THREE.Mesh; private uT = { value: 0 }; private uR = { value: 30 }; private t = 99;
  constructor() {
    const g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(1, 1), s = new Float32Array(N * 4); for (let i = 0; i < N; i++) { s[i * 4] = (i / N) * Math.PI * 2 + Math.random() * 0.3; s[i * 4 + 1] = 0.6 + Math.random() * 0.7; s[i * 4 + 2] = 0.6 + Math.random() * 0.8; s[i * 4 + 3] = Math.random() * 6.28; }
    g.index = p.index; for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, p.getAttribute(k)); g.setAttribute('s', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = N;
    const m = lambert({ name: 'bigdust', uniforms: { uT: this.uT, uR: this.uR }, vHead: 'attribute vec4 s; uniform float uT, uR; varying vec3 vD;',
      vBegin: 'float a = 1.0 - exp(-uT * 0.62 * s.y), z = uR * (0.45 + 1.0 * a) * s.z; vec3 mid = vec3(cos(s.x) * uR * (0.75 + 1.5 * a * s.y), 6.0 + z * 0.32 + uT * 1.4 * s.z, sin(s.x) * uR * (0.75 + 1.5 * a * s.y)); float cr = cos(s.w + uT * 0.05), sr = sin(s.w + uT * 0.05); vec2 q = mat2(cr, sr, -sr, cr) * position.xy * z * 1.5; vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), W = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); transformed = mid + R * q.x + W * q.y; vD = vec3(position.xy * 2.0, s.w);',
      vNormal: 'vec3 objectNormal = vec3(0.0, 1.0, 0.0);', fHead: 'uniform float uT; varying vec3 vD;',
      color: 'float r = length(vD.xy), f = vnoise(vD.xy * 2.4 + vD.z * 9.0 - uT * 0.12) * 0.6 + vnoise(vD.xy * 5.5 + vD.z * 5.0) * 0.4; diffuseColor = vec4(vec3(0.60, 0.53, 0.44), smoothstep(1.0, 0.25, r + (f - 0.5) * 0.9) * 0.42 * smoothstep(0.0, 0.35, uT) * exp(-uT * 0.34)); glow = vec3(1.0, 0.7, 0.4) * 0.05 * uNight;', glow: '' }, { transparent: true, depthWrite: false });
    m.userData.own = true; this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 2;
  }
  go(x: number, y: number, z: number, r: number) { this.mesh.position.set(x, y, z); this.uR.value = r; this.t = 0; }
  update(dt: number) { this.t += dt; this.uT.value = this.t; this.mesh.visible = this.t < 11; }
}
