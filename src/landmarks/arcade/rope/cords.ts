import * as THREE from 'three';
import { M, solid } from '../../../game/art';
import { Shape } from '../../../world/build/shape';
import { TOP } from './scene';

const { sin, cos, min, max, PI, hypot } = Math;
/** Pieces of a rope. */
export const N = 24;
/** The ropes stand this far apart, reach so far out, up and down, and lag behind the hands by so much. */
const APART = 0.17, OUT = 0.93, UP = 1.24, DOWN = 1.06, LAG = 0.2, THICK = 0.0155;
/** Where in its turn a rope slaps the ground: its middle touches down 0.44 rad before the lowest point, and lags behind the hands. The feet are a little farther on. */
export const SLAP = 0.44 - 0.2;

/** Two ropes that turn against each other, half a turn apart. In the frame of the place: x along the ropes, z to the side, y up. Every piece is moved, nothing is made anew. */
export class Cords {
  readonly root = new THREE.Group();
  /** Points of both ropes, 25 each. */
  readonly pts = [0, 1].map(() => Array.from({ length: N + 1 }, () => new THREE.Vector3()));
  private bits: THREE.InstancedMesh[]; private knobs: THREE.Object3D[] = [];
  private rest = [0, 1].map(() => Array.from({ length: N + 1 }, () => new THREE.Vector3()));

  constructor() {
    // The same material as everything built by hand, so that floodlights and lamps reach them.
    this.bits = [0xf26a8d, 0xf4c63a].map((c) => { const S = new Shape(); S.cyl(0, 0, -0.5, 0.5, 1, 1, 6, c); const m = solid(S), I = new THREE.InstancedMesh(m.geometry, m.material, N); I.frustumCulled = false; I.castShadow = true; this.root.add(I); return I; });
    for (let i = 0; i < 4; i++) { const H = new Shape(); H.cyl(0, 0, -0.065, 0.065, 0.017, 0.015, 8, 0x3b3f46, M.FABRIC); const h = solid(H); this.knobs.push(h); this.root.add(h); }
  }

  /** The angle of a rope at time `p`, counted in slaps: 0 lowest, rising towards the other side. Rope 0 slaps at even ones. */
  static angle(k: 0 | 1, p: number) { return PI * (p - k) - SLAP; }

  /** `hands`: the ends of both ropes, [rope][south, north]. `p` in slaps. `fall` 0 turning, 1 on the ground; `ankle` a point it hangs on, for the rope that was not jumped. */
  update(hands: THREE.Vector3[][], p: number, fall = 0, caught: { rope: 0 | 1; x: number; y: number; z: number } | null = null) {
    for (const k of [0, 1] as const) {
      const P = this.pts[k], R = this.rest[k], [a, b] = hands[k], side = k ? -1 : 1, th = Cords.angle(k, p);
      for (let i = 0; i <= N; i++) {
        const s = i / N, q = sin(PI * s) ** 0.72, w = th - LAG * q, c = cos(w), v = P[i];
        // Sideways it swings out as far as the rope is long; what would be below the ground lies on it.
        v.set(a.x + (b.x - a.x) * s, a.y + (b.y - a.y) * s - q * c * (c > 0 ? DOWN : UP), a.z + (b.z - a.z) * s + q * side * (APART - OUT * sin(w)));
        v.z = v.z * q + (a.z + (b.z - a.z) * s) * (1 - q); 
        if (v.y < TOP + THICK) v.y = TOP + THICK;
      }
      if (fall > 0) {
        for (let i = 0; i <= N; i++) {
          const s = i / N, r = R[i], hang = min(1, min(s, 1 - s) * 5.2), near = s < 0.5 ? a : b;
          r.set(a.x + (b.x - a.x) * s, max(TOP + THICK, near.y * (1 - hang) ** 1.7), (k ? -0.42 : 0.42) * hang * (0.6 + 0.4 * sin(s * 9 + k * 2)) + (a.z + (b.z - a.z) * s) * (1 - hang));
          if (caught && caught.rope === k) { const g = max(0, 1 - Math.abs(s - 0.5) * 3.4), e = g * g * (3 - 2 * g); r.x += (caught.x + (s - 0.5) * 0.5 - r.x) * e; r.y += (caught.y - r.y) * e; r.z += (caught.z + 0.07 * cos((s - 0.5) * 9) - r.z) * e; }
          P[i].lerp(r, fall);
        }
      }
      const I = this.bits[k];
      for (let i = 0; i < N; i++) { const u = P[i], v = P[i + 1], l = max(1e-4, hypot(v.x - u.x, v.y - u.y, v.z - u.z)); D.subVectors(v, u).divideScalar(l); Q.setFromUnitVectors(Y, D); T.addVectors(u, v).multiplyScalar(0.5); X.compose(T, Q, Z.set(THICK, l * 1.04, THICK)); I.setMatrixAt(i, X); }
      I.instanceMatrix.needsUpdate = true;
      for (const e of [0, 1]) { const h = this.knobs[k * 2 + e], at = P[e ? N : 0], to = P[e ? N - 1 : 1]; D.subVectors(to, at).normalize(); h.position.copy(at); h.quaternion.setFromUnitVectors(Y, D); }
    }
  }
  dispose() { this.root.removeFromParent(); for (const b of this.bits) { b.geometry.dispose(); b.dispose(); } for (const k of this.knobs) (k as THREE.Mesh).geometry.dispose(); }
}
const D = new THREE.Vector3(), T = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(), Q = new THREE.Quaternion(), X = new THREE.Matrix4();
