import * as THREE from 'three';
import { U } from '../../render/materials';

const { sin, cos, max, min, atan2, hypot, PI } = Math;
/** Where the big dune at Bridgman lies: straight across, on the horizon, and a hand's breadth over it. */
export const DUNE = { x: 8146, z: 601, up: 0.6 };
const FAR = 6000;

/** A blink: when it goes on, and for how long. */
export type Blink = [on: number, long: number];
export interface Signal { blinks: Blink[]; /** The last one is swung from side to side: when, and for how long. */ wave?: Blink; /** Dark again. */ end: number }
const three = (at: number): Blink[] => [0, 1, 2].map((i) => [at + i * 0.85, 0.45]);

/** Winnie's answer, counted from the moment the player's lamp goes out for the third time. Three seconds of surf. Three blinks. A breath. Then she cannot help it:
 *  eleven in four seconds, none of them faster than three a second. Then one long one, swung from side to side. Then dark. */
export const ANSWER: Signal = (() => {
  const wild: Blink[] = []; let t = 3 + 2 * 0.85 + 0.45 + 1.5;
  for (const gap of [0.36, 0.34, 0.41, 0.34, 0.34, 0.44, 0.34, 0.36, 0.34, 0.39, 0.34]) { wild.push([t, 0.17]); t += gap; }
  return { blinks: [...three(3), ...wild], wave: [t + 0.95, 4.4], end: t + 0.95 + 4.4 };
})();
/** Later nights: three back, and sometimes a long one. */
export const HELLO: Signal = { blinks: three(2.2), end: 2.2 + 2.15 };
export const HELLO_LONG: Signal = { blinks: three(2.2), wave: [5.6, 2.2], end: 7.8 };

/** How bright at a second, and how far to the side, in degrees. A lamp needs a moment to come on. */
export function lamp(s: Signal, t: number): [number, number] {
  let k = 0;
  for (const [a, l] of s.blinks) if (t >= a && t < a + l + 0.09) k = max(k, min(1, (t - a) / 0.035) * (t < a + l ? 1 : 1 - (t - a - l) / 0.09));
  if (s.wave) { const [a, l] = s.wave, u = t - a; if (u >= 0 && u < l) { const w = min(1, u / 0.3) * min(1, (l - u) / 0.7), p = sin(u * 2.9); return [max(k, w * (0.72 + 0.28 * cos(u * 5.8))), p * 0.30 * min(1, u / 0.6) * min(1, (l - u) / 0.5)]; } }
  return [k, 0];
}

/** One point of light on the horizon, and its short streak on the water. */
export class Lamp {
  readonly root = new THREE.Group();
  private dot: THREE.Mesh; private path: THREE.Mesh;
  private u = { uK: { value: 0 }, uH: { value: 800 }, uFog: U.uFog, uTime: U.uTime };
  /** How bright it is now, 0 to 1. */
  k = 0;

  constructor() {
    const mat = (vertexShader: string, fragmentShader: string, more: object = {}) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.u, vertexShader, fragmentShader, ...more });
    // A tenth of the haze reaches it: it is there because it has to be.
    this.dot = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat(
      `uniform float uK, uH; uniform vec2 uFog; varying vec2 q; varying float a;
       void main() { vec4 p = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); float d = max(1.0, -p.z), px = projectionMatrix[1][1] * uH * 0.5 / d, s = clamp(uH * 0.022, 13.0, 34.0) / px;
         q = position.xy; p.xy += position.xy * s; a = uK * mix(1.0, exp(-max(0.0, d - uFog.x) * uFog.y), 0.1); gl_Position = projectionMatrix * p; }`,
      `varying vec2 q; varying float a;
       void main() { float r = length(q), core = smoothstep(0.17, 0.07, r), near = pow(max(0.0, 1.0 - r / 0.5), 3.0), wide = pow(max(0.0, 1.0 - r), 3.0);
         gl_FragColor = vec4((vec3(1.0, 0.93, 0.74) * core * 1.5 + vec3(1.0, 0.76, 0.36) * (near * 0.75 + wide * 0.16)) * a, 1.0);
         #include <colorspace_fragment>
       }`));
    // Broken up by the waves, from the horizon down to half way.
    this.path = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 24).rotateX(-PI / 2).translate(0, 0, -0.5), mat(
      `varying vec2 q; varying float d; void main() { float t = -position.z; d = 90.0 * pow(1200.0 / 90.0, t); q = vec2(position.x * 2.0, t); vec4 w = modelMatrix * vec4(position.x * d * 0.0105, 0.0, -d, 1.0); gl_Position = projectionMatrix * viewMatrix * w; }`,
      `uniform float uK, uTime; varying vec2 q; varying float d;
       float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
       float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
       void main() { float l = log(d) * 13.0, w = n(vec2(q.x * 1.6 + l * 0.3, l * 1.7 - uTime * 1.9)), across = smoothstep(1.0, 0.1, abs(q.x + (w - 0.5) * 0.9)), dash = smoothstep(0.42, 0.72, w), along = smoothstep(0.0, 0.35, q.y) * smoothstep(1.0, 0.86, q.y);
         gl_FragColor = vec4(vec3(1.0, 0.78, 0.42) * across * dash * along * uK * 0.34, 1.0);
         #include <colorspace_fragment>
       }`, { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }));
    for (const m of [this.dot, this.path]) { m.frustumCulled = false; m.renderOrder = 8; this.root.add(m); }
    this.root.visible = false;
  }

  /** Shine: how bright, how far to the side in degrees, as seen from `eye` on a picture `h` pixels high. */
  show(k: number, side: number, eye: THREE.Vector3, h: number) {
    this.k = k; this.root.visible = k > 0.003;
    if (!this.root.visible) return;
    const dx = DUNE.x - eye.x, dz = DUNE.z - eye.z, a = atan2(dz, dx) + (side * PI) / 180, D = max(FAR * 0.6, hypot(dx, dz));
    this.u.uK.value = k; this.u.uH.value = h;
    this.dot.position.set(eye.x + cos(a) * D, eye.y + D * Math.tan((DUNE.up * PI) / 180), eye.z + sin(a) * D);
    this.path.position.set(eye.x, 0.05, eye.z); this.path.rotation.y = -a - PI / 2;
  }
  dispose() { this.root.removeFromParent(); for (const m of [this.dot, this.path]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }
}
