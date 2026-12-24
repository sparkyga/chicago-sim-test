import * as THREE from 'three';
import { U } from '../../render/materials';

const MAX = 420;

/** Halos around the amber lamps at night, all in one draw call. They blink in time with the lens itself (code 14 in `propMaterial`),
 *  and from far off a lamp stays a few pixels wide: that is how one sees road works two blocks ahead. */
export class Glow {
  private all: { home: string; l: number[] }[] = [];
  private mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  private at = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(THREE.DynamicDrawUsage);
  private wait = 0; private x = NaN; private z = NaN;

  constructor(scene: THREE.Object3D) {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('at', this.at); g.instanceCount = 0;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: U.uTime, uNight: U.uNight, uStill: U.uStill, uFog: U.uFog },
      vertexShader: `attribute vec4 at; uniform float uTime, uNight, uStill; uniform vec2 uFog; varying vec2 vP; varying float vA;
        void main() {
          vec4 p = viewMatrix * vec4(at.xyz, 1.0);
          float r = length(p.xyz), f = exp(-pow(max(r - uFog.x, 0.0) * uFog.y, 1.2)), s = max(at.w * 1.15, min(r * 0.0135, 1.2 + r * 0.0036));
          vA = step(fract(uTime * 0.85 + dot(floor(at.xz * 0.7), vec2(0.37, 0.61))), 0.42) * f * smoothstep(0.05, 0.5, uNight) * (1.0 - uStill);
          p.xyz *= 1.0 - min(0.3, r * 0.3) / r; // a little in front of the lamp, which would cut it in half
          p.xy += position.xy * s * step(0.01, vA); vP = position.xy;
          gl_Position = projectionMatrix * p;
        }`,
      fragmentShader: 'varying vec2 vP; varying float vA; void main() { float d = length(vP); if (d > 1.0) discard; gl_FragColor = vec4(vec3(1.0, 0.52, 0.10) * vA * (0.62 * pow(1.0 - d, 2.0) + 0.85 * smoothstep(0.26, 0.05, d)), 1.0); }',
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; this.mesh.visible = false;
    scene.add(this.mesh);
  }
  add(home: string, lamps: readonly (readonly number[])[]) { for (const l of lamps) this.all.push({ home, l: [...l] }); this.x = NaN; }
  remove(home: string) { this.all = this.all.filter((a) => a.home !== home); this.x = NaN; }

  update(dt: number, x: number, z: number) {
    this.mesh.visible = U.uNight.value > 0.05 && this.all.length > 0;
    if (!this.mesh.visible || ((this.wait -= dt) > 0 && this.x === this.x) || Math.hypot(x - this.x, z - this.z) < 25) return;
    this.wait = 0.5; this.x = x; this.z = z;
    if (this.all.length > MAX) this.all.sort((a, b) => Math.hypot(a.l[0] - x, a.l[2] - z) - Math.hypot(b.l[0] - x, b.l[2] - z));
    const n = Math.min(MAX, this.all.length);
    for (let i = 0; i < n; i++) this.at.setXYZW(i, ...(this.all[i].l as [number, number, number, number]));
    this.mesh.geometry.instanceCount = n; this.at.needsUpdate = true;
  }
}
