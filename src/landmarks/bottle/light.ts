import * as THREE from 'three';
import { U } from '../../render/materials';

const { sin, cos, max, min, abs, atan2, PI } = Math;
/** The big dune at Bridgman lies 1.9 degrees north of east, on the horizon, and she stands a hand's breadth above that. */
const BEARING = 1.9, UP = 0.6;
/** What stands out there already, straight ahead of the beach: the lighthouse at the end of the jetty, which is 11 m high, and the lamp on the water crib. How many degrees her light keeps away from each. */
const TAKEN: [x: number, z: number, clear: number][] = [[2469.6, 600.5, 2.8], [6411, 410, 1.7]];
const FAR = 6000;
/** The way she is seen from here, as an angle from east towards south: the true one, or the next one farther north where nothing is in front of it. */
export function across(x: number, z: number): number {
  let d = BEARING;
  for (let i = 0; i < 40; i++, d += 0.5) if (TAKEN.every(([u, v, c]) => abs(d + (atan2(v - z, u - x) * 180) / PI) >= c)) break;
  return (-d * PI) / 180;
}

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
  if (s.wave) { const [a, l] = s.wave, u = t - a; if (u >= 0 && u < l) { const w = min(1, u / 0.3) * min(1, (l - u) / 0.7), p = sin(u * 2.5); return [max(k, w * (0.72 + 0.28 * cos(u * 5.0))), p * 0.95 * min(1, u / 0.6) * min(1, (l - u) / 0.5)]; } }
  return [k, 0];
}

/** One point of light on the horizon, and its short streak on the water. */
export class Lamp {
  readonly root = new THREE.Group();
  private dot: THREE.Mesh; private path: THREE.Mesh;
  private u = { uK: { value: 0 }, uH: { value: 800 }, uDots: { value: 1 }, uFog: U.uFog, uTime: U.uTime };
  /** How bright it is now, 0 to 1. */
  k = 0;

  constructor() {
    const mat = (vertexShader: string, fragmentShader: string, more: object = {}) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.u, vertexShader, fragmentShader, ...more });
    // A tenth of the haze reaches it: it is there because it has to be.
    this.dot = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat(
      `uniform float uK, uH, uDots; uniform vec2 uFog; varying vec2 q; varying float a;
       void main() { vec4 p = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); float d = max(1.0, -p.z), px = projectionMatrix[1][1] * uH * 0.5 / d, s = clamp(uH * 0.0185, 11.0 * uDots, 30.0 * uDots) / px;
         q = position.xy; p.xy += position.xy * s; a = uK * mix(1.0, exp(-max(0.0, d - uFog.x) * uFog.y), 0.1); gl_Position = projectionMatrix * p; }`,
      `varying vec2 q; varying float a;
       void main() { float r = length(q), core = smoothstep(0.155, 0.06, r), near = pow(max(0.0, 1.0 - r / 0.42), 3.0), wide = pow(max(0.0, 1.0 - r), 4.0);
         gl_FragColor = vec4((vec3(1.0, 0.80, 0.40) * core * 1.25 + vec3(1.0, 0.62, 0.20) * (near * 0.55 + wide * 0.10)) * a, 1.0);
         #include <colorspace_fragment>
       }`));
    // Broken up by the waves, from the horizon down to half way.
    this.path = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 24).rotateX(-PI / 2).translate(0, 0, -0.5), mat(
      `varying vec2 q; varying float d; void main() { float t = -position.z; d = 34.0 * pow(1500.0 / 34.0, t); q = vec2(position.x * 2.0, t); vec4 w = modelMatrix * vec4(position.x * d * 0.0090, 0.0, -d, 1.0); gl_Position = projectionMatrix * viewMatrix * w; }`,
      `uniform float uK, uTime; varying vec2 q; varying float d;
       float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
       float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
       void main() { float v = 60.0 / d, w = n(vec2(q.x * 0.9 + v * 3.0, v * 34.0 - uTime * 2.2)), u = n(vec2(v * 21.0 + 7.0, uTime * 0.9)), across = smoothstep(0.95, 0.15, abs(q.x * (1.0 + 0.9 * u) + (u - 0.5) * 0.8)), dash = smoothstep(0.40, 0.66, w), along = smoothstep(0.0, 0.5, q.y) * smoothstep(1.0, 0.94, q.y); // rows of small waves, nearer together towards the horizon
         gl_FragColor = vec4(vec3(1.0, 0.70, 0.30) * across * dash * along * along * uK * 0.42, 1.0);
         #include <colorspace_fragment>
       }`, { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }));
    for (const m of [this.dot, this.path]) { m.frustumCulled = false; m.renderOrder = 8; this.root.add(m); }
    this.root.visible = false;
  }

  /** Shine: how bright, which way (see `across`) and how many degrees to the side of that, as seen from `eye` on a picture `h` pixels high, `dots` of them to one of the screen's own: on a phone held sideways it would be lost otherwise. */
  show(k: number, way: number, side: number, eye: THREE.Vector3, h: number, dots = 1) {
    this.k = k; this.root.visible = k > 0.003;
    if (!this.root.visible) return;
    const a = way + (side * PI) / 180;
    this.u.uK.value = k; this.u.uH.value = h; this.u.uDots.value = dots;
    this.dot.position.set(eye.x + cos(a) * FAR, eye.y + FAR * Math.tan((UP * PI) / 180), eye.z + sin(a) * FAR);
    this.path.position.set(eye.x, 0.05, eye.z); this.path.rotation.y = -a - PI / 2;
  }
  dispose() { this.root.removeFromParent(); for (const m of [this.dot, this.path]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }
}
