import * as THREE from 'three';
import { U } from './materials';
import { LIGHTS, LIGHTS_AT } from './patch';

const MANY = 1600;
/** The glow in the air around street lamps, one soft point each: hardly there on a clear night, wide in fog, rain and falling snow. One draw call. */
export class Halos {
  readonly points: THREE.Points;
  private lots = new Map<number, Float32Array>();
  private pos = new Float32Array(MANY * 3);
  private at = new THREE.BufferAttribute(this.pos, 3);
  private u = { uScale: { value: 400 }, uAir: { value: 0 }, uNight: U.uNight, uFog: U.uFog, uGrid: U.uGrid, ...LIGHTS };
  private dirty = false;

  constructor() {
    const g = new THREE.BufferGeometry(); this.at.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.at); g.setDrawRange(0, 0);
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({
      name: 'halos', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.u as never,
      vertexShader: `uniform float uScale, uAir, uNight; uniform vec2 uFog; uniform vec4 uGrid; varying float a; varying vec3 tint;
        ${LIGHTS_AT}
        void main() { vec4 p = viewMatrix * vec4(position, 1.0); float d = length(p.xyz);
          a = uNight * exp(-pow(max(d - uFog.x, 0.0) * uFog.y, 1.2) * 0.7) * smoothstep(420.0, 260.0, d) * mix(0.34, 0.62, uAir);
          tint = vec3(1.0, 0.70, 0.38); if (uTouched > 0.0) { tint = lampAt(tint, paintAt(position.xz)); a *= 1.0 - darkAt(position.xz); } // lamps of another colour, or put out
          p.xyz *= 1.0 - min(0.5 / d, 0.5); // in front of its own lamp
          gl_Position = projectionMatrix * p; gl_PointSize = clamp(uScale * projectionMatrix[1][1] * mix(2.0, 6.5, uAir) / max(d, 1.0), 2.0, 260.0); }`,
      fragmentShader: `varying float a; varying vec3 tint; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; float g = 1.0 - d; gl_FragColor = vec4(tint * a * (g * g * 0.55 + pow(g, 7.0) * 0.8), 1.0);
        #include <colorspace_fragment>
      }`,
    }));
    this.points.frustumCulled = false; this.points.renderOrder = 6; this.points.name = 'halos'; this.points.visible = false;
    this.points.onBeforeRender = (r) => { this.u.uScale.value = r.getDrawingBufferSize(size).y * 0.5; };
  }
  /** Heads of the lamps of a chunk, x y z in the world. */
  add(key: number, heads: number[]) { if (heads.length) { this.lots.set(key, new Float32Array(heads)); this.dirty = true; } }
  remove(key: number) { if (this.lots.delete(key)) this.dirty = true; }
  /** `air`: how much there is in the air to light up, 0 to 1. */
  update(air: number) {
    this.points.visible = U.uNight.value > 0.02; this.u.uAir.value = air;
    if (!this.dirty || !this.points.visible) return;
    this.dirty = false; let n = 0;
    for (const l of this.lots.values()) { const k = Math.min(l.length, MANY * 3 - n); this.pos.set(l.subarray(0, k), n); n += k; }
    this.at.clearUpdateRanges(); this.at.addUpdateRange(0, n); this.at.needsUpdate = true; this.points.geometry.setDrawRange(0, n / 3);
  }
}
const size = new THREE.Vector2();
