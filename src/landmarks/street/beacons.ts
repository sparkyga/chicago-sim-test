import * as THREE from 'three';
import { U } from '../../render/materials';
import { AMBULANCE, ENGINE, JOBS, POLICE } from './rigs';
import type { Car } from './traffic';

const MAX = 16, BLUE = new THREE.Color(0.1, 0.3, 1), RED = new THREE.Color(1, 0.07, 0.04), AMBER = new THREE.Color(1, 0.55, 0.08), SNOW = new THREE.Color(1, 0.95, 0.88);

/** The light that a flashing lamp throws: a halo around it, and after dark a pool on the road. One draw call, and none while nobody flashes. */
export class Beacons {
  readonly mesh: THREE.Mesh; private n = 0;
  private at = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); /** Colour, and how high it is above the road. */ private hue = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4);
  constructor() {
    const g = new THREE.InstancedBufferGeometry(), pos: number[] = [], idx: number[] = [];
    for (let q = 0; q < 2; q++) { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pos.push(x, y, q); idx.push(q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.instanceCount = 0;
    for (const [k, b] of [['at', this.at], ['hue', this.hue]] as const) { b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); }
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, uniforms: { uNight: U.uNight },
      vertexShader: `attribute vec4 at, hue; uniform float uNight; varying vec2 q; varying vec3 vC;
        void main() {
          q = position.xy; vec3 p; bool pool = position.z > 0.5;
          if (pool) { p = at.xyz + vec3(position.x * 9.0, 0.09 - hue.w, position.y * 9.0); vC = hue.rgb * 0.22 * uNight; }
          else { vec3 v = cameraPosition - at.xyz; float d = length(v); vec3 R = normalize(cross(vec3(0.0, 1.0, 0.0), v)), T = cross(v / d, R); p = at.xyz + (R * position.x + T * position.y) * (0.55 + 0.5 * uNight) * (1.0 + d * 0.012) + v / d * 0.35; vC = hue.rgb * (0.3 + 0.6 * uNight); }
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0) * (pool && uNight < 0.05 ? 0.0 : 1.0);
        }`,
      fragmentShader: `varying vec2 q; varying vec3 vC; void main() { float a = pow(max(0.0, 1.0 - length(q)), 2.2); gl_FragColor = vec4(vC * a, 1.0);
        #include <colorspace_fragment>
      }`,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 7; this.mesh.visible = false;
  }
  start() { this.n = 0; }
  /** The same rhythm as in the shader of the lamps (cars.ts): both sides by turns. */
  put(c: Car, size: number) {
    const e = c.job === ENGINE || c.job === AMBULANCE, p = c.job === POLICE, fast = e || p, [bx, by] = JOBS[c.job]!.beacon, t = U.uTime.value;
    for (const s of [0, 1]) {
      const u = (t * (fast ? 1.6 : 1.1) + s * 0.5) % 1, on = fast ? u < 0.14 || (u > 0.22 && u < 0.36) : u < 0.3;
      if (!on || this.n >= MAX) continue;
      const i = this.n++, z = (s ? 0.6 : -0.6) * c.hw, h = by * size, k = p ? BLUE : e ? (s && c.job === AMBULANCE && t % 2.5 < 1.25 ? SNOW : RED) : AMBER;
      this.at.setXYZW(i, c.x + c.hx * bx - c.hz * z, c.y + h, c.z + c.hz * bx + c.hx * z, 0); this.hue.setXYZW(i, k.r * size, k.g * size, k.b * size, h);
    }
  }
  end() { (this.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = this.n; this.mesh.visible = this.n > 0; if (this.n) for (const b of [this.at, this.hue]) { b.clearUpdateRanges(); b.addUpdateRange(0, this.n * 4); b.needsUpdate = true; } }
}
