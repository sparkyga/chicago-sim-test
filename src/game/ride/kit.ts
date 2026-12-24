import * as THREE from 'three';
import type { Sketch } from '../../anim/modes';
import { U } from '../../render/materials';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { PANE, solid } from '../art';
import { clamp, lag, mix, soft } from './feel';

/** Parts for vehicles one can look into: curved sheets of metal, glass, a wheel to steer with and the hands on it, doors. */

const { sin, cos, abs, sign, PI, min, max, hypot } = Math;
export type P = number[];

/** A curved sheet through rows of points. Seen from outside, a row runs to the right and the next one lies above it. Within the sheet the light runs smoothly. */
export function sheet(S: Shape, G: P[][], h: number, m = 0, both = false) {
  const R = G.length, C = G[0].length, sub = (a: P, b: P) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], N = G.map((row, i) => row.map((_, j) => {
    const u = sub(G[i][min(C - 1, j + 1)], G[i][max(0, j - 1)]), v = sub(G[min(R - 1, i + 1)][j], G[max(0, i - 1)][j]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = hypot(n[0], n[1], n[2]) || 1;
    return n.map((e) => e / l);
  }));
  for (const d of both ? [1, -1] : [1]) S.patch(G, N, h, m, d);
}
/** The other side of the car. */
export const flip = (G: P[][]) => G.map((r) => [...r].reverse().map((p) => [p[0], p[1], -p[2]]));
/** The same sheet on both sides. */
export function twin(S: Shape, G: P[][], h: number, m = 0, both = false) { sheet(S, G, h, m, both); sheet(S, flip(G), h, m, both); }

/** A flat plate with a round edge: the corners counter-clockwise from outside. */
export function plate(S: Shape, ring: P[], h: number, m = 0) {
  const n = ring.length, c = [0, 1, 2].map((e) => ring.reduce((a, p) => a + p[e], 0) / n); let v = [0, 0, 0];
  for (let i = 0; i < n; i++) { const a = ring[i], b = ring[(i + 1) % n]; v = [v[0] + (a[1] - c[1]) * (b[2] - c[2]) - (a[2] - c[2]) * (b[1] - c[1]), v[1] + (a[2] - c[2]) * (b[0] - c[0]) - (a[0] - c[0]) * (b[2] - c[2]), v[2] + (a[0] - c[0]) * (b[1] - c[1]) - (a[1] - c[1]) * (b[0] - c[0])]; }
  const l = hypot(v[0], v[1], v[2]) || 1, k = S.put(c[0], c[1], c[2], v[0] / l, v[1] / l, v[2] / l, h, m);
  for (const q of ring) S.put(q[0], q[1], q[2], v[0] / l, v[1] / l, v[2] / l, h, m);
  for (let i = 0; i < n; i++) S.idx.push(k, k + 1 + i, k + 1 + ((i + 1) % n));
}

/** Something to look through. */
export function glass(f: (S: Shape) => void) { const S = new Shape(); f(S); const m = new THREE.Mesh(geometry(S.done()), PANE); m.castShadow = false; m.receiveShadow = false; m.renderOrder = 3; return m; }
/** A lamp that can be switched on: a bright skin over the dull one. */
export function lamp(parent: THREE.Object3D, f: (S: Shape) => void) { const S = new Shape(); f(S); const m = solid(S); m.castShadow = false; m.visible = false; parent.add(m); return m; }

/** What one sees of blades that turn too fast to be seen: a thin veil with a bright edge and streaks. */
const VEIL = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uNight: U.uNight, uSkyMid: U.uSkyMid }, vertexShader: 'varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float uNight; uniform vec3 uSkyMid; varying vec2 q;
    void main() {
      float d = length(q), s = pow(0.5 + 0.5 * cos(atan(q.y, q.x) * 2.0), 6.0), k = (0.16 - 0.06 * d + 0.22 * s) * smoothstep(1.0, 0.985, d) + 0.12 * smoothstep(0.93, 0.955, d) * smoothstep(1.0, 0.985, d);
      gl_FragColor = vec4(mix(vec3(0.10, 0.11, 0.12), uSkyMid * 0.5, 0.25) * (1.0 - 0.7 * uNight), k);
      #include <colorspace_fragment>
    }`,
});
/** A round veil of radius `r` that lies across x, or with `flat` across y. */
export function veil(r: number, inner = 0.12, flat = false) {
  const o = new THREE.Mesh(new THREE.RingGeometry(inner, 1, 48, 2), VEIL), g = new THREE.Group(); o.scale.setScalar(r); if (flat) o.rotation.x = -PI / 2; else o.rotation.y = PI / 2; o.renderOrder = 4; g.add(o); g.visible = false; return g;
}

/** A wheel to steer with: where its middle is, how large it is, and how far its upper edge leans away from whoever holds it. Angles on it run from the right over the top. */
export interface Rim { x: number; y: number; z: number; r: number; rake: number }
export function rim(parent: THREE.Object3D, w: Rim, color: number, thick = 0.0125, spokes: (S: Shape) => void = () => {}) {
  const S = new Shape(), n = 28; S.tube(Array.from({ length: n + 1 }, (_, i) => [0, sin((i / n) * 2 * PI) * w.r, cos((i / n) * 2 * PI) * w.r]), Array(n + 1).fill(thick), 7, color, 0, false); spokes(S);
  const g = new THREE.Group(); g.position.set(w.x, w.y, w.z); g.rotation.set(0, 0, -w.rake, 'ZYX'); g.add(solid(S)); parent.add(g); return g;
}

/** Two hands on such a wheel. Each holds on to the rim and goes along with it; when it has gone as far as an arm goes, it lets go and takes hold anew, never both at once. */
export class Hands {
  /** How far the wheel is turned to the left, as it is shown. */
  turn = 0;
  /** Where on the rim each hand holds: right and left. */
  readonly grip: [number, number]; private readonly from: [number, number] = [0, 0]; private readonly to: [number, number] = [0, 0]; private readonly u: [number, number] = [1, 1]; private calm = 0;
  /** A hand that has something else to do: 1 is all of it. */
  readonly off: [number, number] = [0, 0];
  constructor(readonly w: Rim, private home: [number, number] = [0.32, PI - 0.42], private room = 1.15, private quick = 0.17) { this.grip = [home[0], home[1]]; }
  reset() { this.turn = 0; for (const i of [0, 1] as const) { this.grip[i] = this.home[i]; this.u[i] = 1; } }
  /** Is this hand on its way to a new place? */
  moving(i: 0 | 1) { return this.u[i] < 1; }
  /** `want`: how far the wheel should be turned. It goes there no faster than hands can. */
  update(want: number, dt: number, most = 9) {
    const step = clamp((want - this.turn) * (1 - Math.exp(-14 * dt)), -most * dt, most * dt), t = (this.turn += step), g = this.grip;
    this.calm = abs(step) < 0.25 * dt ? this.calm + dt : 0;
    for (const i of [0, 1] as const) {
      if (this.u[i] < 1) { this.u[i] = min(1, this.u[i] + dt / this.quick); const k = soft(0, 1, this.u[i]); g[i] = mix(this.from[i], this.to[i], k); continue; }
      const o = (1 - i) as 0 | 1, d = g[i] + t - this.home[i]; // how far it has been carried away
      if (this.u[o] < 1 || this.off[o] > 0.3) continue;
      if (abs(d) > this.room) this.go(i, this.home[i] - sign(d) * this.room * 0.55 - t); else if (this.calm > 0.5 && abs(d) > 0.3) { this.go(i, this.home[i] - t); this.calm = 0.2; }
    }
  }
  private go(i: 0 | 1, to: number) { this.from[i] = this.grip[i]; this.to[i] = to; this.u[i] = 0; }
  /** Put the hands of a pose on the rim. */
  hold(s: Sketch) {
    const { w } = this, sr = sin(w.rake), cr = cos(w.rake);
    for (const i of [0, 1] as const) {
      const a = this.grip[i] + this.turn, c = cos(a), n = sin(a), k = i ? -1 : 1, up = this.u[i] < 1 ? sin(this.u[i] * PI) : 0, r = w.r * (1 + 0.02 * up);
      // The way up on the wheel is ahead by the rake. Off the rim is toward the driver.
      s.hand(i, w.x + n * r * sr - up * 0.045 * cr, w.y + n * r * cr + up * 0.045 * sr, w.z + c * r).bar(i, c * k * sr, c * k * cr, -n * k).tips(i, 0.9 * cr - 0.35 * n * sr, -0.9 * sr - 0.35 * n * cr, -0.35 * c); s.p.grip[i] = 0.9 - 0.38 * up; // the fingers go over the rim, away from the driver
    }
  }
}

/** A door on hinges at its front edge: it opens as somebody comes and falls shut behind them. */
export class Door {
  k = 0; private v = 0; private want = 0; private was = 0;
  /** Called when it falls shut, and when it opens. */
  onshut: (() => void) | null = null; onopen: (() => void) | null = null;
  constructor(readonly o: THREE.Object3D, private wide: number, private side: 1 | -1) {}
  open(on: boolean) { const w = on ? 1 : 0; if (w !== this.want) { this.want = w; if (on) this.onopen?.(); } }
  update(dt: number) {
    if (!dt) return;
    const h = min(dt, 0.04), hz = this.want ? 190 : 230; this.v += ((this.want - this.k) * hz - this.v * (this.want ? 21 : 19)) * h; this.k += this.v * h;
    if (this.k < 0) { this.k = 0; this.v = 0; } if (this.want === 0 && this.was > 0.02 && this.k <= 0.02) this.onshut?.();
    this.was = this.k; this.o.rotation.y = this.side * this.wide * this.k;
  }
}
export { lag };
