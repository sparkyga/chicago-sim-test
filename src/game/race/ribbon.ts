import * as THREE from 'three';
import { ROLLERS, U } from '../../render/materials';
import type { Replay } from './ghost';

const N = 24;
/** Seconds of its way that a ghost draws behind itself. Whoever drives at the end of the ribbon is that far behind. */
const TAIL = 1.6;

/** Where the ghost has just been, as a ribbon of light on the water or on the ground: the line it takes, and how far ahead it is. */
export class Ribbon {
  readonly mesh: THREE.Mesh;
  private p = new Float32Array(N * 6); private P = new THREE.BufferAttribute(this.p, 3); private x = new Float32Array(N); private y = new Float32Array(N); private z = new Float32Array(N);
  private u: { uCol: { value: THREE.Color }; uA: { value: number }; uNight: { value: number }; uSwA: { value: THREE.Vector4 }; uSwB: { value: THREE.Vector4 }; uSwT: { value: number } };

  constructor(color: number, private wet: boolean) {
    const g = new THREE.BufferGeometry(), q = new Float32Array(N * 4), idx: number[] = [];
    for (let i = 0; i < N; i++) { q[i * 4] = -1; q[i * 4 + 2] = 1; q[i * 4 + 1] = q[i * 4 + 3] = i / (N - 1); if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1); }
    g.setAttribute('position', this.P); g.setAttribute('q', new THREE.BufferAttribute(q, 2)); g.setIndex(idx);
    this.u = { uCol: { value: new THREE.Color(color) }, uA: { value: 0 }, uNight: U.uNight, uSwA: U.uSwA, uSwB: U.uSwB, uSwT: U.uSwT };
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, uniforms: this.u,
      vertexShader: `attribute vec2 q; varying vec3 v;${ROLLERS} void main() { vec4 p = modelMatrix * vec4(position, 1.0); ${wet ? 'p.y += rollers(p.xz).x;' : ''} v = vec3(q, smoothstep(7.0, 17.0, distance(cameraPosition, p.xyz))); gl_Position = projectionMatrix * viewMatrix * p; }`,
      fragmentShader: `uniform vec3 uCol; uniform float uA, uNight; varying vec3 v; void main() { float x = abs(v.x), core = smoothstep(0.55, 0.2, x), a = uA * v.z * pow(1.0 - v.y, 0.6) * mix(0.55 * smoothstep(1.0, 0.6, x) + 0.4 * core, 0.30 * smoothstep(1.0, 0.5, x) + 0.55 * core, uNight); if (a < 0.01) discard;
        gl_FragColor = vec4(mix(uCol, vec3(1.0), core * mix(0.12, 0.65, uNight)), a);
        #include <colorspace_fragment>
      }`,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; this.mesh.visible = false;
  }

  /** The way up to second `t`. `level` gives the height of the water. */
  show(run: Replay, t: number, a: number, level: (x: number, z: number) => number) {
    this.mesh.visible = a > 0.01;
    if (!this.mesh.visible) return;
    this.u.uA.value = a;
    const { x, y, z, p } = this;
    for (let i = 0; i < N; i++) { const s = run.at(Math.max(0, t - (i / (N - 1)) * TAIL)); x[i] = s.x; z[i] = s.z; y[i] = s.y; }
    const l = this.wet ? level(x[0], z[0]) + 0.07 : 0;
    for (let i = 0, rx = 1, rz = 0; i < N; i++) {
      const b = Math.max(0, i - 1), e = Math.min(N - 1, i + 1), dx = x[b] - x[e], dz = z[b] - z[e], d = Math.hypot(dx, dz), w = 0.8 - (0.45 * i) / N;
      if (d > 0.02) { rx = -dz / d; rz = dx / d; } // standing still it stays as it was
      const h = this.wet ? l : y[i] + 0.12;
      p.set([x[i] - rx * w, h, z[i] - rz * w, x[i] + rx * w, h, z[i] + rz * w], i * 6);
    }
    this.P.needsUpdate = true;
  }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}
