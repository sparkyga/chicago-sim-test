import * as THREE from 'three';
import { FRESH } from '../../core/save';
import { Avatar, FORE, HIP, SHIN, THIGH, UPPER, type Pose } from '../../game/avatar';
import type { Shape } from '../../world/build/shape';
import type { Cast } from './cast';
import { plain } from './look';

type V = [number, number, number];
const { sin, cos, PI, min, max, hypot } = Math;

const JOINTS = ['thighR', 'shinR', 'footR', 'upperR', 'foreR', 'handR', 'thighL', 'shinL', 'footL', 'upperL', 'foreL', 'handL', 'torso', 'head'] as const;
/** Parts of one figure in a cast: its joints and then a racket. */
export const PARTS = JOINTS.length + 1;

/** Plain clothes in one dull colour each, like everyone else who lives here. */
export interface Wear { skin: number; hair: number; top: number; low: number; cap: number | null; cold: boolean; frame: number }

/** What to draw for each part, every one around its own joint. `far` has about half the corners. */
export function body(w: Wear, far = false): ((S: Shape) => void)[] {
  const n = far ? 4 : 7, arm = w.cold ? w.top : w.skin, leg = w.cold ? w.low : w.skin, side = (name: string) => (name.endsWith('R') ? 1 : -1);
  const parts = JOINTS.map((name) => (S: Shape) => {
    const s = side(name);
    if (name.startsWith('thigh')) {
      if (far && !w.cold) S.tube([[0, -0.2, 0], [0, -THIGH - 0.035, 0]], [0.074, 0.052], n, leg, 0, false); else S.tube([[0, 0.03, 0], [0, -0.18, 0], [0, -THIGH - 0.035, 0]], [0.083, 0.074, 0.052], n, leg, 0, false);
      if (!w.cold) S.tube([[0, 0.05, 0], [0, -0.27, 0]], [0.092, 0.095], n, w.low, 0, false);
    } else if (name.startsWith('shin')) {
      S.tube([[0, 0.045, 0], [0, -0.13, 0], [0, -SHIN, 0]], [0.053, 0.057, 0.037], n, leg, 0, false);
      if (!w.cold && !far) S.tube([[0, -0.3, 0], [0, -SHIN, 0]], [0.048, 0.044], n, 0xd9d6cc, 0, false);
    } else if (name.startsWith('foot')) S.box(0.055, -0.028, 0, 0.27, 0.085, 0.1, 0xc9c6bd, 0, 'b');
    else if (name.startsWith('upper')) {
      S.tube([[0, 0.02, 0], [0, -UPPER, 0]], [0.05, 0.04], n, arm, 0, false);
      if (!w.cold) S.tube([[0, 0.03, 0], [0, -0.16, 0]], [0.06, 0.063], n, w.top, 0, false);
    } else if (name.startsWith('fore')) S.tube([[0, 0.01, 0], [0, -FORE, 0]], [0.04, 0.029], n, arm, 0, false);
    else if (name.startsWith('hand')) { if (far) S.box(0, -0.035, 0, 0.06, 0.09, 0.05, w.skin); else S.ball(0, -0.035, 0.002 * s, 0.034, 0.05, 0.028, 5, w.skin); } else if (name === 'torso') {
      S.tube([[0, -0.1, 0], [0, 0.02, 0]], [[0.12, 0.09], [0.15, 0.108]], n + 2, w.low); // hips, shirt, and what joins the sleeves to it
      S.tube([[0, -0.03, 0], [0, 0.14, 0], [0, 0.34, 0], [0, 0.44, 0], [0, 0.5, 0]], [[0.17, 0.122], [0.152, 0.107], [0.187, 0.12], [0.145, 0.09], [0.066, 0.058]], n + 2, w.top);
      S.tube([[0, 0.425, -0.2], [0, 0.44, 0], [0, 0.425, 0.2]], [0.054, 0.07, 0.054], far ? 4 : 6, w.top);
      S.tube([[0, 0.46, 0], [0.008, 0.58, 0]], [0.05, 0.046], 5, w.skin, 0, false);
    } else {
      const k = far ? 6 : 8;
      S.ball(0, 0.095, 0, 0.1, 0.128, 0.09, k, w.skin);
      if (!far) { S.ball(0.1, 0.08, 0, 0.018, 0.022, 0.014, 4, w.skin); for (const e of [1, -1]) S.box(0.091, 0.108, e * 0.036, 0.012, 0.018, 0.014, 0x1f1a19, 0, 'k'); }
      S.ball(-0.045, 0.085, 0, 0.075, 0.085, 0.092, k - 1, w.hair, 0, -0.7, 0.7);
      if (w.cap === null) S.ball(-0.012, 0.11, 0, 0.108, 0.13, 0.098, k, w.hair, 0, 0.2, 1); else if (w.cold) S.ball(-0.006, 0.118, 0, 0.118, 0.145, 0.108, k, w.cap, 0, 0.05, 1); else { S.ball(-0.006, 0.12, 0, 0.116, 0.12, 0.106, k, w.cap, 0, 0.1, 1); S.box(0.14, 0.137, 0, 0.12, 0.014, 0.15, w.cap, 0, 'k'); }
    }
  });
  parts.push((S) => plain(S, w.frame, far ? 7 : 10));
  return parts;
}

/** Plain shapes for the shadow of a figure whose joints start at this part of a cast. */
export function shadow(first: number): [number, (S: Shape) => void][] {
  const limb = (l: number, r: number) => (S: Shape) => S.tube([[0, 0.02, 0], [0, -l, 0]], [r, r * 0.8], 3, 0, 0, false);
  const all = JOINTS.map((name, i): [number, (S: Shape) => void] | null => {
    if (name.startsWith('thigh')) return [i, limb(THIGH, 0.1)];
    if (name.startsWith('shin')) return [i, limb(SHIN + 0.06, 0.065)];
    if (name.startsWith('upper')) return [i, limb(UPPER, 0.062)];
    if (name.startsWith('fore')) return [i, limb(FORE + 0.08, 0.048)];
    if (name === 'torso') return [i, (S) => S.tube([[0, -0.09, 0], [0, 0.34, 0], [0, 0.52, 0]], [[0.155, 0.115], [0.187, 0.12], [0.07, 0.06]], 5, 0)];
    return name === 'head' ? [i, (S) => S.ball(0, 0.09, 0, 0.112, 0.155, 0.105, 5, 0)] : null;
  });
  return [...all.filter((q) => q !== null), [JOINTS.length, blade]].map(([i, f]) => [first + (i as number), f as (S: Shape) => void]);
}
/** The shadow of a racket. */
export function blade(S: Shape) { S.tube([[0, 0, 0], [0, 0.38, 0]], [0.018, 0.016], 3, 0, 0, false); for (const d of [1, -1]) S.disc(d * 0.008, 0.52, 0, 0.145, 6, 0, 0, d); }

/** Runs the player's own pose system without its body, and moves the parts of a cast instead. */
export class Puppet extends Avatar {
  constructor() { super(FRESH.look); }
  override dress() {
    const parts: Record<string, THREE.Object3D> = {};
    for (const n of JOINTS) this.root.add((parts[n] = new THREE.Group()));
    (this as unknown as { parts: typeof parts }).parts = parts;
  }
  /** Copy every joint into the cast, starting at part `from`. The racket is up to the caller. */
  show(c: Cast, from: number) {
    const P = (this as unknown as { parts: Record<string, THREE.Object3D> }).parts, R = this.root;
    JOINTS.forEach((n, i) => { v.copy(P[n].position).applyQuaternion(R.quaternion).add(R.position); c.put(from + i, v.x, v.y, v.z, q.copy(R.quaternion).multiply(P[n].quaternion)); });
  }
}
const v = new THREE.Vector3(), q = new THREE.Quaternion();

// ------------------------------------------------------------------- strokes --
/** From the hand to the middle of the strings. */
const ARM = 0.47;
interface Key { t: number; hand: V; dir: V; twist: number; left: V }
const READY: Key = { t: 0, hand: [0.34, 1.0, 0.12], dir: [0.5, 0.74, -0.45], twist: 0, left: [0.36, 1.12, -0.02] };
/** Forehand by time from the hit. The hit itself is put in where the ball is. */
const FORE_: Key[] = [
  { ...READY, t: -0.62 }, { t: -0.4, hand: [0.12, 1.12, 0.45], dir: [-0.1, 0.93, 0.35], twist: -0.55, left: [0.3, 1.16, 0.2] }, { t: -0.17, hand: [-0.22, 1.04, 0.5], dir: [-0.86, 0.44, 0.25], twist: -0.85, left: [0.36, 1.2, -0.06] },
  { t: -0.07, hand: [0.02, 0.9, 0.5], dir: [-0.62, -0.15, 0.77], twist: -0.55, left: [0.28, 1.16, -0.2] }, { t: 0, hand: [0, 0, 0], dir: [0, 0, 0], twist: -0.1, left: [0.16, 1.12, -0.3] },
  { t: 0.09, hand: [0.46, 1.27, 0.12], dir: [0.8, 0.44, 0.4], twist: 0.35, left: [0.16, 1.16, -0.32] }, { t: 0.22, hand: [0.3, 1.5, -0.2], dir: [0.05, 0.45, -0.89], twist: 0.6, left: [0.2, 1.24, -0.32] }, { t: 0.38, hand: [0.18, 1.46, -0.27], dir: [-0.42, 0.34, -0.84], twist: 0.52, left: [0.26, 1.26, -0.3] }, { ...READY, t: 0.66 },
];
const BACK_: Key[] = [
  { ...READY, t: -0.62 }, { t: -0.4, hand: [0.14, 1.1, -0.2], dir: [-0.1, 0.93, -0.35], twist: 0.6, left: [0.12, 1.18, -0.24] }, { t: -0.17, hand: [-0.1, 1.02, -0.42], dir: [-0.88, 0.4, -0.25], twist: 0.95, left: [-0.18, 1.06, -0.45] },
  { t: -0.07, hand: [0.06, 0.9, -0.42], dir: [-0.6, -0.12, -0.79], twist: 0.6, left: [0, 0.9, -0.5] }, { t: 0, hand: [0, 0, 0], dir: [0, 0, 0], twist: 0.15, left: [0, 0, 0] },
  { t: 0.09, hand: [0.46, 1.24, -0.04], dir: [0.8, 0.46, -0.38], twist: -0.25, left: [0.38, 1.22, -0.2] }, { t: 0.22, hand: [0.38, 1.48, 0.24], dir: [0.1, 0.74, 0.66], twist: -0.45, left: [0.2, 1.2, -0.22] }, { t: 0.38, hand: [0.3, 1.42, 0.34], dir: [-0.28, 0.82, 0.5], twist: -0.4, left: [0.16, 1.1, -0.28] }, { ...READY, t: 0.66 },
];

export interface Hold { hand: V; dir: V; twist: number; left: V; crouch: number }
export const ready = (): Hold => ({ hand: [...READY.hand], dir: [...READY.dir], twist: 0, left: [...READY.left], crouch: 0 });

/** The racket at t seconds from the hit, which happens at `c`: ahead, up, to the right. */
export function stroke(kind: 'fore' | 'back', t: number, c: V, out: Hold) {
  const K = kind === 'fore' ? FORE_ : BACK_, s = kind === 'fore' ? 1 : -1, tilt = max(-0.75, min(1.1, (c[1] - 1.12) * 1.1)), l = hypot(0.22, tilt, 0.975), d: V = [0.22 / l, tilt / l, (s * 0.975) / l];
  const at = (k: Key): Key => (k.t ? k : { ...k, dir: d, hand: [c[0] - d[0] * ARM, c[1] - d[1] * ARM, c[2] - d[2] * ARM], left: kind === 'fore' ? k.left : [c[0] - d[0] * (ARM - 0.09), c[1] - d[1] * (ARM - 0.09), c[2] - d[2] * (ARM - 0.09)] });
  let i = 0;
  while (i < K.length - 2 && t > K[i + 1].t) i++;
  const a = at(K[i]), b = at(K[i + 1]), u = min(1, max(0, (t - a.t) / (b.t - a.t))), k = t > -0.17 && t < 0.2 ? u : u * u * (3 - 2 * u), low = max(0, 0.95 - c[1]) * 0.55 * max(0, 1 - Math.abs(t) * 2.4);
  for (let e = 0; e < 3; e++) { out.hand[e] = a.hand[e] + (b.hand[e] - a.hand[e]) * k; out.dir[e] = a.dir[e] + (b.dir[e] - a.dir[e]) * k; out.left[e] = a.left[e] + (b.left[e] - a.left[e]) * k; }
  out.twist = a.twist + (b.twist - a.twist) * k;
  out.crouch = min(0.32, low);
  return out;
}

/** Ease one way of holding the racket into another. */
export function blend(a: Hold, b: Hold, k: number) {
  for (let e = 0; e < 3; e++) { a.hand[e] += (b.hand[e] - a.hand[e]) * k; a.dir[e] += (b.dir[e] - a.dir[e]) * k; a.left[e] += (b.left[e] - a.left[e]) * k; }
  a.twist += (b.twist - a.twist) * k; a.crouch += (b.crouch - a.crouch) * k;
}

const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), H = new THREE.Vector3();
/** Pose a body (the player's or a puppet's) with a racket. The hold is meant for someone looking straight at the net,
 *  whose way is `yaw`; the feet may point elsewhere (`feet`). Puts the racket into the cast. */
export function swing(A: Avatar, dt: number, x: number, y: number, z: number, yaw: number, feet: number, speed: number, h: Hold, cast: Cast, part: number) {
  // The hips take part of the turn of the shoulders, while the feet stay where they stand.
  const hips = 0.45 * h.twist, d = feet + hips - yaw, c = cos(d), s = sin(d), turn = (p: V): V => [p[0] * c - p[2] * s, p[1] - h.crouch * 0.5, p[0] * s + p[2] * c];
  A.root.position.set(x, y, z);
  A.root.rotation.set(0, feet + hips + PI / 2, 0);
  A.update(dt, 'stand', speed, { look: 0.05 });
  A.adjust((p: Pose) => {
    p.hands[0] = turn(h.hand); p.hands[1] = turn(h.left);
    p.bend = [[-0.6, -0.7, 0.8], [-0.6, -0.7, -0.8]];
    p.twist = max(-1.25, min(1.25, h.twist - d));
    // Limits rather than offsets: the pose of the last frame is what the next one starts from.
    p.hip[1] = min(p.hip[1], HIP - h.crouch - (speed < 0.4 ? 0.03 : 0)); p.lean = max(p.lean, h.crouch * 0.8);
    if (speed < 0.4) for (const i of [0, 1]) { const w = i ? -0.16 : 0.16; p.feet[i][0] = -w * sin(hips); p.feet[i][2] = w * cos(hips); }
  });
  // The racket goes on from the hand along its own direction, its face upright.
  A.root.updateMatrixWorld();
  H.copy(A.hand(0).position).applyMatrix4(A.root.matrixWorld);
  const cy = cos(yaw + PI / 2), sy = sin(yaw + PI / 2);
  Y.set(h.dir[0] * cy + h.dir[2] * sy, h.dir[1], -h.dir[0] * sy + h.dir[2] * cy).normalize();
  X.set(-Y.z, 0, Y.x);
  if (X.lengthSq() < 1e-4) X.set(1, 0, 0);
  X.normalize(); Z.crossVectors(X, Y).normalize();
  Q.setFromRotationMatrix(M.makeBasis(X, Y, Z));
  H.addScaledVector(Y, -0.05);
  cast.put(part, H.x, H.y, H.z, Q);
}
