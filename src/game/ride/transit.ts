import type { Sketch } from '../../anim/modes';
import type { V3 } from '../../anim/rig';
import { ANKLE, HIP } from '../../anim/solve';
import type { Frame } from './craft';
import { clamp, mix, soft } from './feel';

/** Getting on and off: the way of hips, hands and feet between standing beside a vehicle and riding it. The vehicle obeys from the first moment; all of this is only what the figure does meanwhile. */

/** A place on the way, in the frame of the rider: ahead, up, and out to the side one comes from. */
export type Spot = readonly [ahead: number, up: number, out: number];
/** When a limb goes, as parts of the whole time, and what it goes round. */
export interface Way { a: number; b: number; via?: readonly Spot[] }
export interface Plan {
  /** Seconds it takes. */
  time: number;
  /** Where one stands beside it: ahead and out; and how far one is turned toward it there. */
  beside: readonly [ahead: number, out: number, turn: number];
  /** Where one stands after getting down, the same three numbers, and where the near foot has come down: ahead and out. */
  land?: readonly [ahead: number, out: number, turn: number, foot?: readonly [number, number]];
  hip: Way;
  /** The foot and the hand on the side one comes from, and the others. */
  near: Way; far: Way; hold: Way; reach: Way;
  /** Getting down: when the near foot comes to the ground, if it is still up on the vehicle. */
  lift?: Way;
  /** The trunk on the way: at which part, how much it bows and tips toward the vehicle, how much the body turns to it. */
  bow?: readonly (readonly [at: number, bow: number, tip: number, turn: number])[];
  /** Only from this side: 1 left, 0 right. */
  only?: 0 | 1;
  /** Getting down goes this much quicker or slower than getting up. */
  down?: number;
}

const { min, max, sin, atan2, hypot, PI } = Math;
/** A smooth way from `a` through some places to `b`. */
export function along(o: V3, a: V3, via: readonly Spot[], side: number, b: V3, u: number) {
  const n = via.length + 1, x = clamp(u, 0, 1) * n, i = min(n - 1, Math.floor(x)), t = x - i;
  for (let e = 0; e < 3; e++) {
    const at = (k: number) => (k <= 0 ? a[e] : k >= n ? b[e] : e === 2 ? via[k - 1][2] * side : via[k - 1][e]), p = at(i), q = at(i + 1), m = i ? (q - at(i - 1)) / 2 : (q - p) * 0.8, l = i + 1 < n ? (at(i + 2) - p) / 2 : (q - p) * 0.8, d = q - p;
    o[e] = p + t * (m + t * (3 * d - 2 * m - l + t * (m + l - 2 * d)));
  }
  return o;
}
const share = (w: Way, u: number) => soft(w.a, w.b, u);

/** Somebody who stands: hips, feet, hands and turn, kept in the world, because that is what they stand on. */
export class Standing {
  readonly hip: V3 = [0, 0, 0]; readonly feet: [V3, V3] = [[0, 0, 0], [0, 0, 0]]; readonly hands: [V3, V3] = [[0, 0, 0], [0, 0, 0]]; yaw = 0;
  /** Standing at a place of the frame, turned to the left by `yaw` against it. `floor` is the height of the ground there, in the frame. */
  at(F: Frame, x: number, z: number, yaw: number, floor: number) {
    const c = Math.cos(yaw), s = sin(yaw), put = (o: V3, a: number, y: number, b: number) => F.from(x + a * c + b * s, floor + y, z + b * c - a * s, o);
    put(this.hip, 0, HIP, 0); this.yaw = yaw;
    for (const i of [0, 1] as const) { const k = i ? -1 : 1; put(this.feet[i], 0.01 * k, ANKLE, 0.1 * k); put(this.hands[i], 0.06, 0.87, 0.26 * k); }
    return this;
  }
}

const H: V3 = [0, 0, 0], A: V3 = [0, 0, 0];
/** Turn the whole body to the left, wherever the pose has it. */
export function whole(s: Sketch, yaw: number) {
  const p = s.p;
  p.twist += yaw; p.hips[0] += 0.88 * yaw; p.spine[0] -= 0.4 * yaw; p.chest[0] += 0.4 * yaw; p.face += yaw;
}
/** The pose in `s` is that of somebody who rides. Bring it back to `u` on the way there: 0 stands beside the vehicle as `S`, 1 rides. `side` is 1 for the right one. */
export function between(s: Sketch, S: Standing, F: Frame, P: Plan, side: 1 | -1, u: number, floors: (x: number, z: number) => number, down = false) {
  const p = s.p, near = side > 0 ? 0 : 1, U = F.up, w = share(P.hip, u);
  // The trunk is upright in the world while one stands.
  let bow = 0, tip = 0, turn = 0;
  const B = P.bow;
  if (B) { let i = 0; while (i < B.length - 1 && u > B[i + 1][0]) i++; const a = u < B[0][0] ? [0, 0, 0, P.beside[2]] as const : B[i], b = u < B[0][0] ? B[0] : B[i + 1] ?? [1, 0, 0, 0] as const, k = soft(a[0], max(a[0] + 0.01, b[0]), u); bow = mix(a[1], b[1], k); tip = mix(a[2], b[2], k); turn = mix(a[3], b[3], k); }
  F.into(S.hip[0], S.hip[1], S.hip[2], A); along(H, A, P.hip.via ?? [], side, p.hip, w); p.hip[0] = H[0]; p.hip[1] = H[1]; p.hip[2] = H[2];
  const v = 1 - w, rx = atan2(U[0], U[1]), rz = atan2(U[2], U[1]);
  p.lean = mix(0.04 + rx, p.lean, w) + bow; p.look = mix(0.1, p.look, w) - bow * 0.45; p.tilt *= w;
  for (const a of [p.hips, p.spine, p.chest]) for (let e = 0; e < 3; e++) a[e] *= w;
  p.chest[2] += rz * v - side * tip; p.spine[2] -= side * tip * 0.4; p.hips[2] += rz * v * 0.5; p.twist *= w; p.face *= w;
  // At first turned as one stood, on the way as the plan has it.
  whole(s, mix(S.yaw, side * turn, soft(0, 0.3, u)) * (1 - soft(0.72, 1, u)));
  const yaw = mix(S.yaw, side * turn, soft(0, 0.35, u)) * (1 - soft(0.5, 1, u)), nf = p.feet[near], up = down && !!P.lift && nf[1] > floors(nf[0], nf[2]) + 0.17;
  for (const i of [0, 1] as const) {
    const z = i ? -1 : 1, W = i === near ? (up ? P.lift! : P.near) : P.far, k = share(W, u), f = p.feet[i], o = S.feet[i], go = k > 0 && k < 1 ? sin(k * PI) : 0;
    F.into(o[0], o[1], o[2], A); along(H, A, W.via ?? [], side, f, k);
    if (!W.via) H[1] += 0.09 * go * min(1, hypot(f[0] - A[0], f[2] - A[2]) * 2);
    // Never through the ground on the way.
    if (k < 1) { const y = floors(H[0], H[2]) + ANKLE + 0.01; if (H[1] < y) H[1] = y; }
    f[0] = H[0]; f[1] = H[1]; f[2] = H[2];
    p.toe[i] = mix(0, p.toe[i], k) - 0.55 * go; p.out[i] = mix(-z * yaw - 0.1 + 0.12, p.out[i], k); p.edge[i] *= k; p.knee[i] *= k;
  }
  // The leg that carries is only so long.
  if (P.lift && (!up || u < P.lift.a + 0.1)) { const x = nf[0] - p.hip[0], z = nf[2] - p.hip[2] - (near ? -1 : 1) * 0.07, l = Math.sqrt(max(0.3, 0.838 * 0.838 - x * x - z * z)); p.hip[1] = min(p.hip[1], nf[1] + l + 0.03); }
  for (const i of [0, 1] as const) {
    const W = i === near ? P.hold : P.reach, k = share(W, u), h = p.hands[i], o = S.hands[i];
    F.into(o[0], o[1], o[2], A); along(H, A, W.via ?? [], side, h, k); h[0] = H[0]; h[1] = H[1]; h[2] = H[2];
    p.hold[i] = Math.min(p.hold[i], soft(0.55, 1, k)); p.grip[i] = mix(0.27, p.grip[i], soft(0.8, 1, k)) + (k > 0.3 && k < 0.95 ? -0.15 : 0); p.point[i] *= k; p.thumb[i] *= k; p.elbow[i] *= k;
  }
  p.seat = true;
}
