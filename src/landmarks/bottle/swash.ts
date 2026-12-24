import * as THREE from 'three';
import { U } from '../../render/materials';
import type { World } from '../../world/world';
import type { Post } from './shore';

const { sin, min, max, exp, PI } = Math;
/** Metres along the shore to either side, and from a little out in the water up the sand. */
const HALF = 6.5, LOW = -0.45, HIGH = 1.35, NA = 36, NU = 9;

/** What a small wave does when it is over: a thin sheet of water that runs up the sand with a line of foam in front, stands for a moment and slides back. */
export class Swash {
  readonly mesh: THREE.Mesh;
  /** How far up the water reaches now, in metres from the edge, and how fast that changes. */
  at = -0.4; speed = 0;
  /** A wave has just come in: how strong, 0 to 1. */
  onWave: (k: number) => void = () => {};
  private t = 9; private long = 4.5; private run = 0.5; private wait = 1; private wet = 0;
  private u = { uS: { value: -0.4 }, uWet: { value: 0 }, uAge: { value: 0 }, uSeed: { value: 0 }, uNight: U.uNight, uTime: U.uTime, uSky: U.uSkyMid, uSun: U.uSunCol };

  constructor(W: World, p: Post) {
    const pos: number[] = [], au: number[] = [], idx: number[] = [], [ox, oz] = p.out;
    for (let i = 0; i <= NA; i++) {
      const a = -HALF + (2 * HALF * i) / NA, x = p.x - oz * a, z = p.z + ox * a, d = p.edge(a);
      for (let j = 0; j <= NU; j++) { const u = LOW + ((HIGH - LOW) * j) / NU, X = x + ox * (d - u), Z = z + oz * (d - u), s = W.surface(X, Z); pos.push(X - p.x, (s.water ? max(0.02, 0.125 + u * 0.24) : s.y) + 0.018, Z - p.z); au.push(a, u); }
      if (i) for (let j = 0; j < NU; j++) { const o = i * (NU + 1) + j, b = o - NU - 1; idx.push(b, b + 1, o, o, b + 1, o + 1); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('au', new THREE.Float32BufferAttribute(au, 2)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, uniforms: this.u,
      vertexShader: 'attribute vec2 au; varying vec2 q; void main() { q = au; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uS, uWet, uAge, uSeed, uNight, uTime; uniform vec3 uSky, uSun; varying vec2 q;
        float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main() {
          float a = q.x, u = q.y, ends = smoothstep(${HALF.toFixed(1)}, ${(HALF - 3).toFixed(1)}, abs(a)), px = fwidth(u) + 0.004;
          // Tongues: the front is never straight, and it comes at a slant.
          float w = 0.15 * sin(a * 1.15 + uSeed) + 0.09 * sin(a * 2.7 + uSeed * 2.3) + 0.05 * (n(vec2(a * 5.0, uSeed)) - 0.5), front = uS + w * smoothstep(-0.2, 0.4, uS), wetness = uWet + w * 0.9;
          float in0 = smoothstep(px, -px, u - front), lace = n(vec2(a * 9.0 + uSeed, u * 14.0 - uS * 5.0)) * 0.6 + n(vec2(a * 23.0, u * 31.0 + uSeed)) * 0.4;
          float edge = smoothstep(0.13, 0.02, front - u) * in0, back = smoothstep(0.55, 0.0, front - u) * in0 * smoothstep(0.42, 0.72, lace + 0.12 * (1.0 - uAge));
          float foam = clamp(edge * (0.5 + 0.7 * lace) + back * 0.75, 0.0, 1.0) * (1.0 - 0.55 * uAge) * smoothstep(${LOW.toFixed(2)}, ${(LOW + 0.2).toFixed(2)}, u);
          vec3 light = uSky * 0.9 + uSun * 0.55 + 0.03, film = mix(uSky, vec3(0.23, 0.50, 0.50) * light, 0.45);
          float dark = smoothstep(px, -px, u - wetness) * (1.0 - in0) * 0.24 * smoothstep(-0.03, 0.05, u), wa = in0 * 0.40 * smoothstep(-0.12, 0.05, u);
          vec3 c = mix(mix(vec3(0.0), film, step(0.001, wa)), vec3(0.93, 0.97, 0.98) * mix(min(vec3(1.0), light * 1.15), vec3(0.17, 0.19, 0.24), uNight), foam);
          float al = max(max(dark, wa), foam * 0.92) * ends;
          if (al < 0.01) discard;
          gl_FragColor = vec4(c, al);
          #include <colorspace_fragment>
        }`,
    }));
    this.mesh.position.set(p.x, 0, p.z); this.mesh.renderOrder = 3; this.mesh.frustumCulled = false;
  }

  /** `k` 0 to 1 is how high the waves are. */
  update(dt: number, k: number) {
    if (!(dt > 0)) return;
    if (this.t < this.long) this.t += dt; else if ((this.wait -= dt) <= 0) { this.t = 0; this.long = 3.9 + Math.random() * 1.5; this.run = (0.40 + Math.random() * 0.42) * (0.55 + 0.75 * k); this.wait = 0.2 + Math.random() * 1.3; this.u.uSeed.value = Math.random() * 40; this.onWave(k); }
    const f = min(1, this.t / this.long), was = this.at, up = 0.30, low = -0.40;
    this.at = f < up ? low + (this.run - low) * sin((f / up) * PI / 2) : this.run - (this.run - low) * ((f - up) / (1 - up)) ** 1.7;
    this.speed = (this.at - was) / dt;
    this.wet = max(this.at, low + (this.wet - low) * exp(-dt / 7));
    this.u.uS.value = this.at; this.u.uWet.value = this.wet; this.u.uAge.value = f;
  }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}
