import * as THREE from 'three';
import { U } from '../../render/materials';
import { Shape } from '../../world/build/shape';
import { M, solid } from '../art';

/** What lies on the water of a course and lifts a boat: floating ramps, driven up along `yaw`, and a field of steep waves that roll toward `yaw`. */
export interface Ramp { x: number; z: number; yaw: number; /** Length, width, height of the high end. */ l: number; w: number; h: number }
export interface Swell { x: number; z: number; yaw: number; /** Half the size along and across. */ l: number; w: number; /** Height from trough to crest, and from crest to crest. */ h: number; every: number }
export interface Bumps { ramps?: Ramp[]; swell?: Swell[] }

const PACE = 2.4;
/** Height of the ramp under a point, 0 beside it, and how steep it is. */
export function ramp(b: Bumps, x: number, z: number): [number, Ramp | null] {
  for (const r of b.ramps ?? []) { const s = Math.sin(r.yaw), c = Math.cos(r.yaw), dx = x - r.x, dz = z - r.z, u = (-s * dx - c * dz) / r.l + 0.5, v = Math.abs(c * dx - s * dz); if (u > 0 && u < 1 && v < r.w / 2 + 0.3) return [r.h * u ** 1.3, r]; }
  return [0, null];
}
const fade = (k: number) => { const t = Math.max(0, Math.min(1, (1 - k) / 0.35)); return t * t * (3 - 2 * t); };
/** Height of the waves at a point and time. Never below the lake, which is drawn flat. */
export function swell(b: Bumps, x: number, z: number, t: number): number {
  let y = 0;
  for (const w of b.swell ?? []) { const s = Math.sin(w.yaw), c = Math.cos(w.yaw), dx = x - w.x, dz = z - w.z, u = -s * dx - c * dz, v = c * dx - s * dz, f = fade(Math.abs(u) / w.l) * fade(Math.abs(v) / w.w); if (f > 0) y += w.h * f * (0.5 + 0.5 * Math.sin(((u - t * PACE) * Math.PI * 2) / w.every + 0.5 * Math.sin(v * 0.13))) ** 1.4; }
  return y;
}

/** The ramps and waves to look at. `clock` gives the time the waves are at. */
export function build(b: Bumps, y: number, clock: () => number): { root: THREE.Object3D; update: () => void; dispose: () => void } {
  const root = new THREE.Group(), own: { dispose(): void }[] = [], S = new Shape();
  for (const r of b.ramps ?? []) {
    const s = Math.sin(r.yaw), c = Math.cos(r.yaw), p = (u: number, v: number, h: number) => [r.x - s * (u - 0.5) * r.l + c * v, y + h, r.z - c * (u - 0.5) * r.l - s * v], n = 12, half = r.w / 2, H = (u: number) => r.h * u ** 1.3 - 0.02;
    for (let i = 0; i < n; i++) {
      const a = i / n, e = (i + 1) / n, hot = i % 3 === 1;
      S.quad(p(a, half, H(a)), p(e, half, H(e)), p(e, -half, H(e)), p(a, -half, H(a)), hot ? 0xf2c230 : 0xe9e6dc, 0, true);
      for (const k of [half, -half]) S.quad(p(a, k, -0.4), p(e, k, -0.4), p(e, k, H(e)), p(a, k, H(a)), i % 2 ? 0xd9342b : 0xf6f3ea, 0, true);
    }
    S.quad(p(1, half, -0.4), p(1, -half, -0.4), p(1, -half, H(1)), p(1, half, H(1)), 0x24506e, M.BOARDS, true);
    for (const k of [half, -half]) S.tube([p(0, k, 0.05), p(0.5, k, 0.05), p(1, k, 0.05)], [0.34, 0.34, 0.34], 10, 0x2f6f9c, M.GLOSS);
  }
  if (b.ramps?.length) { const m = solid(S); m.castShadow = m.receiveShadow = true; root.add(m); }
  const mats: THREE.ShaderMaterial[] = [];
  for (const w of b.swell ?? []) {
    // Only light and shade on a sheet that rises: the lake below gives the colour, at any hour.
    const g = new THREE.PlaneGeometry(w.w * 2, w.l * 2, Math.min(60, Math.round(w.w)), Math.min(150, Math.round(w.l * 1.2))); g.rotateX(-Math.PI / 2);
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uL: { value: w.l }, uW: { value: w.w }, uH: { value: w.h }, uK: { value: (Math.PI * 2) / w.every }, uNight: U.uNight, uSunDir: U.uSunDir },
      vertexShader: `uniform float uT, uL, uW, uH, uK; varying float s, h, f; varying vec2 q; varying vec3 P;
        float fd(float k) { return smoothstep(0.0, 1.0, clamp((1.0 - k) / 0.35, 0.0, 1.0)); }
        void main() { float u = -position.z, v = position.x; f = fd(abs(u) / uL) * fd(abs(v) / uW); float a = (u - uT * ${PACE.toFixed(1)}) * uK + 0.5 * sin(v * 0.13), b = 0.5 + 0.5 * sin(a); h = pow(b, 1.4); s = 0.7 * pow(max(b, 0.001), 0.4) * cos(a) * uK * uH * f; q = position.xz;
          vec4 p = modelMatrix * vec4(v, h * uH * f + 0.03, position.z, 1.0); P = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
      fragmentShader: `uniform float uNight; varying float s, h, f; varying vec2 q; varying vec3 P;
        float hs(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }
        void main() { float foam = smoothstep(0.80, 0.97, h) * smoothstep(0.35, 0.7, n(P.xz * vec2(1.3, 1.3)) * 0.6 + n(P.xz * 3.7) * 0.4) * f, d = clamp(s * 4.0, -1.0, 1.0);
          vec3 c = mix(d > 0.0 ? vec3(0.03, 0.20, 0.34) : vec3(0.62, 0.84, 0.92), vec3(0.93, 0.97, 0.98), foam) * (1.0 - 0.75 * uNight); float a = max(foam * 0.9, min(0.62, abs(d) * 0.6 + 0.12 * h * f)); if (a < 0.01) discard; gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
        }`,
    }), m = new THREE.Mesh(g, mat);
    m.position.set(w.x, y, w.z); m.rotation.y = w.yaw; m.renderOrder = 3; root.add(m); mats.push(mat); own.push(g, mat);
  }
  return { root, update() { for (const m of mats) m.uniforms.uT.value = clock(); }, dispose() { for (const o of own) o.dispose(); root.removeFromParent(); root.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); }); } };
}
