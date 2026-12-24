import * as THREE from 'three';
import { U } from '../../render/materials';
import type { World } from '../../world/world';
import type { Line } from '../race';

const STEP = 11;
export interface Way { x: number; y: number; z: number; /** Metres since the start of the lap. */ s: number; /** The gate it leads to. */ gate: number }

/** Where a good run goes through a gate: near a single pylon, in the middle of anything else, and low where it may be low. */
export function through(W: World, l: Line): [number, number, number] {
  const k = l.g.line?.[0] ?? (l.mark === 'left' ? 12 : l.mark === 'right' ? -12 : 0), y = l.g.line?.[1] ?? (l.lo < -1e8 ? 6 : l.mark === 'ring' ? (l.lo + l.hi) / 2 : Math.max(l.lo + 4, Math.min(7, (l.lo + l.hi) / 2)));
  return [l.x + l.rx * k, W.surface(l.x, l.z).y + y, l.z + l.rz * k];
}

/** A smooth way from the start through all gates of a lap, and on to the first one if it is flown again. `P` are the points it goes through, if not the usual ones. */
export function way(W: World, plan: Line[], start: { x: number; z: number; yaw: number; y?: number }, loop: boolean, P = plan.map((l) => through(W, l))): Way[] {
  const n = plan.length, out: Way[] = [], y0 = W.surface(start.x, start.z).y;
  let s = 0;
  for (let i = 0; i < n; i++) {
    const last = i ? P[i - 1] : loop ? P[n - 1] : null, a: number[] = last ?? [start.x, y0 + (start.y ?? 2), start.z], b = P[i], next = P[i + 1] ?? (loop ? P[0] : null), before = i > 1 ? P[i - 2] : null;
    const q = i ? plan[i - 1] : loop ? plan[n - 1] : { nx: -Math.sin(start.yaw), nz: -Math.cos(start.yaw) }, l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), up = (u: number[] | null, w: number[] | null) => (u && w ? ((w[1] - u[1]) / Math.max(60, Math.hypot(w[0] - u[0], w[2] - u[2]))) * l : 0);
    const ta = [q.nx * l, up(before, b), q.nz * l], tb = [plan[i].nx * l, up(a, next), plan[i].nz * l], m = Math.max(2, Math.round(l / STEP));
    let p = a;
    for (let k = i ? 1 : 0; k <= m; k++) {
      const t = k / m, t2 = t * t, t3 = t2 * t, h = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2], c = [0, 1, 2].map((e) => h[0] * a[e] + h[1] * ta[e] + h[2] * b[e] + h[3] * tb[e]);
      c[1] = Math.max(c[1], W.surface(c[0], c[2]).y + 2.2);
      s += Math.hypot(c[0] - p[0], c[1] - p[1], c[2] - p[2]); p = c;
      out.push({ x: c[0], y: c[1], z: c[2], s, gate: i });
    }
  }
  return out;
}

/** Small dots in the air that run ahead toward the next two gates, so that one always knows where a course goes on. One draw. */
export class Trail {
  readonly points: THREE.Points;
  readonly path: Way[];
  private u = { uTime: U.uTime, uNight: U.uNight, uAt: { value: 0 }, uLap: { value: 1 }, uFar: { value: 1 }, uH: { value: 800 }, uShow: { value: 0 } };
  /** Metres since the start of the lap at every gate. */
  private at: number[];
  private n: number;

  constructor(W: World, plan: Line[], start: { x: number; z: number; yaw: number; y?: number }, private loop: boolean) {
    const p = (this.path = way(W, plan, start, loop)), g = new THREE.BufferGeometry(); this.n = plan.length;
    this.at = plan.map((_, i) => p.filter((q) => q.gate === i).at(-1)!.s);
    g.setAttribute('position', new THREE.Float32BufferAttribute(p.flatMap((q) => [q.x, q.y, q.z]), 3)); g.setAttribute('s', new THREE.Float32BufferAttribute(p.map((q) => q.s), 1));
    this.u.uLap.value = loop ? p.at(-1)!.s : 1e9;
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({
      name: 'trail', transparent: true, depthWrite: false, uniforms: this.u,
      vertexShader: `attribute float s; uniform float uTime, uAt, uLap, uFar, uH, uShow; varying float a; varying float b;
        void main() {
          vec4 p = viewMatrix * vec4(position, 1.0); float d = max(1.0, -p.z), q = s - uAt; if (q < -4.0) q += uLap;
          float run = fract((uTime * 95.0 - s) / 120.0); b = smoothstep(0.86, 1.0, run);
          a = uShow * smoothstep(8.0, 45.0, q) * (1.0 - smoothstep(uFar * 0.55, uFar, q)) * smoothstep(12.0, 34.0, d) * (0.62 + 0.38 * b);
          gl_Position = projectionMatrix * p; gl_PointSize = clamp(uH * projectionMatrix[1][1] * (0.55 + 0.4 * b) / d, uH * 0.0085, uH * 0.03);
          if (a < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: `uniform float uNight; varying float a; varying float b; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0) discard; vec3 c = mix(vec3(0.62, 0.36, 0.0), mix(vec3(1.0, 0.74, 0.10), vec3(1.0, 0.98, 0.9), b * 0.8), smoothstep(0.92, 0.68, d)); gl_FragColor = vec4(c, a * smoothstep(1.0, 0.8, d));
        #include <colorspace_fragment>
      }`,
    }));
    this.points.frustumCulled = false; this.points.renderOrder = 12;
  }
  /** `next` counts gates within a lap, `after` is the one behind it or -1; (x, z) is where the pilot is. */
  update(dt: number, next: number, after: number, x: number, z: number, h: number, on: boolean) {
    const { u, at, n, loop } = this;
    u.uShow.value += ((on && next >= 0 ? 1 : 0) - u.uShow.value) * Math.min(1, dt * 3); u.uH.value = h;
    this.points.visible = u.uShow.value > 0.01;
    if (next < 0) return;
    // How far along the way to the next gate one is: the closest point of that stretch.
    let best = 1e9, s = next ? at[next - 1] : 0;
    for (const p of this.path) if (p.gate === next) { const d = Math.hypot(p.x - x, p.z - z); if (d < best) { best = d; s = p.s; } }
    u.uAt.value = s;
    const to = after < 0 ? at[next] : after > next ? at[after] : loop ? at[n - 1] + at[after] : at[next];
    u.uFar.value = Math.max(60, Math.min(460, to - s + 40));
  }
  dispose() { this.points.removeFromParent(); this.points.geometry.dispose(); (this.points.material as THREE.Material).dispose(); }
}
