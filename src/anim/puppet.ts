/** Bones of an animal: how it stands in rest, and where every bone is now.
 *
 *  An animal is built +x forward, +y up, +z to its right, in metres, feet on y = 0. A joint is a point of the resting body and the bone that hangs on it.
 *  Every bone has a matrix that takes the points of the resting skin to where they are now, seen from the animal's own place in the world: three rows of
 *  four numbers. Bones are set in two ways: `turn` bends one against its parent, `aim` lays one along a line, which is what legs and necks need that have
 *  to reach a certain spot. */
export interface Joint { up: number; x: number; y: number; z: number }

export class Puppet {
  readonly m: Float64Array;
  /** The line each bone follows in rest, and its sides: three times three numbers. */
  private readonly rest: Float64Array;
  /** What `at` and `way` have worked out. */
  x = 0; y = 0; z = 0;
  /** Everything is this much larger than it was drawn. */
  size = 1;

  constructor(readonly joints: readonly Joint[]) {
    const n = joints.length;
    this.m = new Float64Array(n * 12); this.rest = new Float64Array(n * 9);
    for (let i = 0; i < n; i++) { this.m[i * 12] = this.m[i * 12 + 5] = this.m[i * 12 + 10] = 1; this.axis(i, 1, 0, 0); }
  }

  /** Say along which line a bone runs in rest. */
  axis(j: number, x: number, y: number, z: number) {
    const l = Math.hypot(x, y, z) || 1, R = this.rest, o = j * 9;
    x /= l; y /= l; z /= l;
    let cx = -z * x, cy = -z * y, cz = 1 - z * z;
    const k = Math.hypot(cx, cy, cz) || 1;
    cx /= k; cy /= k; cz /= k;
    R[o] = x; R[o + 1] = y; R[o + 2] = z;
    R[o + 3] = cy * z - cz * y; R[o + 4] = cz * x - cx * z; R[o + 5] = cx * y - cy * x;
    R[o + 6] = cx; R[o + 7] = cy; R[o + 8] = cz;
  }

  /** Put a bone somewhere, turned by yaw (to the left), then pitch (front up), then roll (right side down). */
  set(j: number, X: number, Y: number, Z: number, pitch: number, yaw: number, roll: number) {
    const q = this.joints[j], M = this.m, o = j * 12, s = this.size, cp = Math.cos(pitch), sp = Math.sin(pitch), cw = Math.cos(yaw), sw = Math.sin(yaw), cr = Math.cos(roll), sr = Math.sin(roll);
    const a0 = cw * cp * s, a1 = (sw * sr - cw * sp * cr) * s, a2 = (cw * sp * sr + sw * cr) * s, b0 = sp * s, b1 = cp * cr * s, b2 = -cp * sr * s, c0 = -sw * cp * s, c1 = (sw * sp * cr + cw * sr) * s, c2 = (cw * cr - sw * sp * sr) * s;
    M[o] = a0; M[o + 1] = a1; M[o + 2] = a2; M[o + 3] = X - a0 * q.x - a1 * q.y - a2 * q.z;
    M[o + 4] = b0; M[o + 5] = b1; M[o + 6] = b2; M[o + 7] = Y - b0 * q.x - b1 * q.y - b2 * q.z;
    M[o + 8] = c0; M[o + 9] = c1; M[o + 10] = c2; M[o + 11] = Z - c0 * q.x - c1 * q.y - c2 * q.z;
  }

  /** Bend a bone against another one, its parent if none is named, about its own joint. */
  turn(j: number, pitch: number, yaw = 0, roll = 0, up = this.joints[j].up) {
    const q = this.joints[j], M = this.m, o = j * 12, p = up * 12, cp = Math.cos(pitch), sp = Math.sin(pitch), cw = Math.cos(yaw), sw = Math.sin(yaw), cr = Math.cos(roll), sr = Math.sin(roll);
    const a0 = cw * cp, a1 = sw * sr - cw * sp * cr, a2 = cw * sp * sr + sw * cr, b0 = sp, b1 = cp * cr, b2 = -cp * sr, c0 = -sw * cp, c1 = sw * sp * cr + cw * sr, c2 = cw * cr - sw * sp * sr;
    for (let r = 0; r < 12; r += 4) {
      const x = M[p + r], y = M[p + r + 1], z = M[p + r + 2], X = x * q.x + y * q.y + z * q.z + M[p + r + 3], u = x * a0 + y * b0 + z * c0, v = x * a1 + y * b1 + z * c1, w = x * a2 + y * b2 + z * c2;
      M[o + r] = u; M[o + r + 1] = v; M[o + r + 2] = w; M[o + r + 3] = X - u * q.x - v * q.y - w * q.z;
    }
  }

  /** Lay a bone along (ux, uy, uz), starting at (X, Y, Z), with its right side toward (sx, sy, sz). The direction has to be of length 1. */
  aim(j: number, X: number, Y: number, Z: number, ux: number, uy: number, uz: number, sx: number, sy: number, sz: number) {
    const q = this.joints[j], M = this.m, R = this.rest, o = j * 12, r = j * 9, S = this.size, d = sx * ux + sy * uy + sz * uz;
    sx -= d * ux; sy -= d * uy; sz -= d * uz;
    const l = S / (Math.hypot(sx, sy, sz) || 1);
    sx *= l; sy *= l; sz *= l;
    const vx = sy * uz - sz * uy, vy = sz * ux - sx * uz, vz = sx * uy - sy * ux; // side x line, already of the right size
    ux *= S; uy *= S; uz *= S;
    const a = R[r], b = R[r + 1], c = R[r + 2], e = R[r + 3], f = R[r + 4], g = R[r + 5], h = R[r + 6], i = R[r + 7], k = R[r + 8];
    const a0 = ux * a + vx * e + sx * h, a1 = ux * b + vx * f + sx * i, a2 = ux * c + vx * g + sx * k, b0 = uy * a + vy * e + sy * h, b1 = uy * b + vy * f + sy * i, b2 = uy * c + vy * g + sy * k, c0 = uz * a + vz * e + sz * h, c1 = uz * b + vz * f + sz * i, c2 = uz * c + vz * g + sz * k;
    M[o] = a0; M[o + 1] = a1; M[o + 2] = a2; M[o + 3] = X - a0 * q.x - a1 * q.y - a2 * q.z;
    M[o + 4] = b0; M[o + 5] = b1; M[o + 6] = b2; M[o + 7] = Y - b0 * q.x - b1 * q.y - b2 * q.z;
    M[o + 8] = c0; M[o + 9] = c1; M[o + 10] = c2; M[o + 11] = Z - c0 * q.x - c1 * q.y - c2 * q.z;
  }

  /** The bone moves with another one as if they were one piece. */
  tie(j: number, to: number) { this.m.copyWithin(j * 12, to * 12, to * 12 + 12); }

  /** Where a point of the resting body is now, if it hangs on this bone. The answer is in x, y, z. */
  at(j: number, x: number, y: number, z: number) {
    const M = this.m, o = j * 12;
    this.x = M[o] * x + M[o + 1] * y + M[o + 2] * z + M[o + 3]; this.y = M[o + 4] * x + M[o + 5] * y + M[o + 6] * z + M[o + 7]; this.z = M[o + 8] * x + M[o + 9] * y + M[o + 10] * z + M[o + 11];
    return this;
  }
  /** Which way a direction of the resting body points now, of length 1 if it had that before. */
  way(j: number, x: number, y: number, z: number) {
    const M = this.m, o = j * 12, k = 1 / this.size;
    this.x = (M[o] * x + M[o + 1] * y + M[o + 2] * z) * k; this.y = (M[o + 4] * x + M[o + 5] * y + M[o + 6] * z) * k; this.z = (M[o + 8] * x + M[o + 9] * y + M[o + 10] * z) * k;
    return this;
  }

  /** Copy all matrices into a texture, moved to a place in the world. */
  write(T: Float32Array, o: number, X: number, Y: number, Z: number) {
    const M = this.m, n = this.joints.length * 12;
    for (let i = 0; i < n; i += 4) { T[o + i] = M[i]; T[o + i + 1] = M[i + 1]; T[o + i + 2] = M[i + 2]; const r = i % 12; T[o + i + 3] = M[i + 3] + (r === 0 ? X : r === 4 ? Y : Z); }
  }
}

/** One leg in rest: points from the top down, and how it folds. */
export interface Leg {
  fore: boolean; right: boolean;
  /** Its bones: shoulder blade or -1, upper, lower, cannon or -1, foot. */
  j: [number, number, number, number, number];
  /** Upper end of the blade, shoulder or hip, elbow or stifle, wrist or hock, fetlock, and where the tip of the toes touches the ground.
   *  Legs without a cannon bone of their own (apes, bears and birds) have wrist or ankle and fetlock in the same place. */
  p: [number, number, number][];
  /** The middle joint points forward, as a knee does, or back, as an elbow and a bird's ankle do. */
  knee: 1 | -1;
}

/** What a leg is asked to do. Lengths in metres of the finished size, seen from the animal's place. */
export class Reach {
  /** Where it hangs and where its fetlock has to go. */
  hx = 0; hy = 0; hz = 0; fx = 0; fy = 0; fz = 0;
  /** Right side of the body. */
  sx = 0; sy = 0; sz = 1;
  /** Extra fold of the wrist or hock. */
  fold = 0;
}

/** Bends the leg so that it reaches from H to F. Gives by how much it was too short, in metres.
 *  A hind leg folds like a pantograph: thigh and cannon stay side by side. In a foreleg the cannon follows the forearm, and the wrist gives way only when asked to. */
export function limb(P: Puppet, L: Leg, q: Reach) {
  const S = P.size, [, A, B, C, D] = L.p, [, j1, j2, j3] = L.j;
  let dx = q.fx - q.hx, dy = q.fy - q.hy, dz = q.fz - q.hz, d = Math.hypot(dx, dy, dz) || 1e-6;
  const far = d;
  dx /= d; dy /= d; dz /= d;
  // The plane of the leg holds the line to the foot and stands square to the side of the body.
  let { sx, sy, sz } = q;
  const k = sx * dx + sy * dy + sz * dz;
  sx -= k * dx; sy -= k * dy; sz -= k * dz;
  const l = Math.hypot(sx, sy, sz) || 1;
  sx /= l; sy /= l; sz /= l;
  const ex = dy * sz - dz * sy, ey = dz * sx - dx * sz, ez = dx * sy - dy * sx; // forward in that plane
  const l1 = len(A, B) * S, l2 = len(B, C) * S, l3 = j3 < 0 ? 0 : len(C, D) * S;
  let a1: number, a2: number, a3: number;
  if (L.knee > 0) {
    const e = l3 ? lean(C, D) - lean(A, B) - q.fold : 0, u = l1 + l3 * Math.cos(e), v = l3 * Math.sin(e), m = Math.hypot(u, v);
    d = Math.min((m + l2) * 0.9995, Math.max(Math.abs(m - l2) * 1.001 + 1e-6, d));
    const w = Math.acos(clamp((m * m + d * d - l2 * l2) / (2 * m * d)));
    a1 = w - Math.atan2(v, u); a3 = a1 + e;
    a2 = Math.atan2(-m * Math.sin(w), d - m * Math.cos(w));
  } else {
    const e = l3 ? lean(C, D) - lean(B, C) - q.fold : 0, u = l2 + l3 * Math.cos(e), v = l3 * Math.sin(e), m = Math.hypot(u, v);
    d = Math.min((l1 + m) * 0.9995, Math.max(Math.abs(l1 - m) * 1.001 + 1e-6, d));
    a1 = -Math.acos(clamp((l1 * l1 + d * d - m * m) / (2 * l1 * d)));
    a2 = Math.atan2(-l1 * Math.sin(a1), d - l1 * Math.cos(a1)) - Math.atan2(v, u); a3 = a2 + e;
  }
  let X = q.hx, Y = q.hy, Z = q.hz, c = Math.cos(a1), s = Math.sin(a1), ux = dx * c + ex * s, uy = dy * c + ey * s, uz = dz * c + ez * s;
  P.aim(j1, X, Y, Z, ux, uy, uz, sx, sy, sz);
  X += ux * l1; Y += uy * l1; Z += uz * l1;
  c = Math.cos(a2); s = Math.sin(a2); ux = dx * c + ex * s; uy = dy * c + ey * s; uz = dz * c + ez * s;
  P.aim(j2, X, Y, Z, ux, uy, uz, sx, sy, sz);
  if (l3) {
    X += ux * l2; Y += uy * l2; Z += uz * l2;
    c = Math.cos(a3); s = Math.sin(a3);
    P.aim(j3, X, Y, Z, dx * c + ex * s, dy * c + ey * s, dz * c + ez * s, sx, sy, sz);
  }
  return Math.max(0, far - d);
}
type P3 = readonly [number, number, number];
const clamp = (v: number) => (v < -1 ? -1 : v > 1 ? 1 : v);
export const len = (a: P3, b: P3) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
/** How far a line leans forward on its way down. */
export const lean = (a: P3, b: P3) => Math.atan2(b[0] - a[0], a[1] - b[1]);
