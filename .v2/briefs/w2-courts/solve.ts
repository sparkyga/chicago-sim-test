// Key poses in figure space put on the bones of src/anim/rig.ts. A helper to look at poses.ts, not game code: in the game the keys go into the tool for
// hand-made moves (src/anim). This folder expects to lie in `.v2/briefs/w2-courts/` of a workspace.
import * as THREE from 'three';
import { B, Body, PARENT, REST } from '../../../src/anim/rig';

export type V = [number, number, number];
/** hip: middle of the hips. hy/hl/hs: hips turned left, leaning forward, tipped to the right. cy/cl/cs: the same for the chest, all counted from the figure's frame, not from the hips.
 *  look: head turned left, up. R/L: wrists. eR/eL: way the elbows point. rf/lf: ball of the foot [x, z, turned left, heel up in degrees, height off the ground].
 *  fR/fL: way the fingers point, pR/pL: way the palms face (optional). */
export interface Key { t: number; hip: V; hy?: number; hl?: number; hs?: number; cy?: number; cl?: number; cs?: number; look?: [number, number]; R: V; L: V; eR?: V; eL?: V; rf: number[]; lf: number[]; fR?: V; fL?: V; pR?: V; pL?: V; tool?: V; ball?: V | null; snap?: boolean }
type Full = Required<Omit<Key, 'tool' | 'ball' | 'fR' | 'fL' | 'pR' | 'pL'>> & Key;
const D = Math.PI / 180, X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), v = (a: V | number[]) => new THREE.Vector3(a[0], a[1], a[2]);
const full = (k: Key): Full => ({ hy: 0, hl: 0, hs: 0, cy: 0, cl: 0, cs: 0, look: [0, 0], eR: [-0.5, -0.8, 0.45], eL: [-0.5, -0.8, -0.45], snap: false, ...k }) as Full;
/** Smooth curve through the keys: Catmull-Rom by time, or a straight run where a key says snap. */
export function at(K: Key[], t: number): Full {
  const F = K.map(full), n = F.length; if (t <= F[0].t) return F[0]; if (t >= F[n - 1].t) return F[n - 1];
  let i = 0; while (t > F[i + 1].t) i++;
  const a = F[i], b = F[i + 1], p = F[Math.max(0, i - 1)], q = F[Math.min(n - 1, i + 2)], h = b.t - a.t, u = (t - a.t) / h, u2 = u * u, u3 = u2 * u;
  const one = (x0: number, x1: number, x2: number, x3: number) => { if (b.snap) return x1 + (x2 - x1) * u; const m1 = i ? ((x2 - x0) / (b.t - p.t)) * h : 0, m2 = i < n - 2 ? ((x3 - x1) / (q.t - a.t)) * h : 0; return (2 * u3 - 3 * u2 + 1) * x1 + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * x2 + (u3 - u2) * m2; };
  const out: any = { t, snap: false };
  for (const k of ['hip', 'hy', 'hl', 'hs', 'cy', 'cl', 'cs', 'look', 'R', 'L', 'eR', 'eL', 'rf', 'lf', 'fR', 'fL', 'pR', 'pL', 'tool', 'ball'] as const) {
    const g = (o: any) => o[k]; if (g(a) === undefined || g(b) === undefined || g(a) === null || g(b) === null) { out[k] = u < 0.5 ? g(a) : g(b); continue; }
    if (typeof g(a) === 'number') out[k] = one(g(p) ?? g(a), g(a), g(b), g(q) ?? g(b)); else out[k] = g(a).map((_: number, e: number) => one(g(p)?.[e] ?? g(a)[e], g(a)[e] ?? 0, g(b)[e] ?? 0, g(q)?.[e] ?? g(b)[e] ?? 0));
  }
  for (const f of ['rf', 'lf'] as const) out[f][4] = Math.max(0, out[f][4] ?? 0);
  return out;
}
const turn = (y: number, l: number, s: number) => new THREE.Quaternion().setFromAxisAngle(Y, y * D).multiply(new THREE.Quaternion().setFromAxisAngle(Z, -l * D)).multiply(new THREE.Quaternion().setFromAxisAngle(X, s * D));
const M = new THREE.Matrix4();
/** Turn whose -y runs along `down` and whose z is as near as can be to `side`. */
const hang = (down: THREE.Vector3, side: THREE.Vector3) => { const y = down.clone().negate().normalize(), z = side.clone().addScaledVector(y, -side.dot(y)).normalize(), x = new THREE.Vector3().crossVectors(y, z); return new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(x, y, z)); };
/** Middle joint of a limb. */
const mid = (a: THREE.Vector3, b: THREE.Vector3, l1: number, l2: number, hint: THREE.Vector3) => { const d = b.clone().sub(a); let l = d.length(); d.divideScalar(l || 1); const end = l > l1 + l2 - 0.004 ? a.clone().addScaledVector(d, (l = l1 + l2 - 0.004)) : b.clone(); const x = (l1 * l1 - l2 * l2 + l * l) / (2 * l), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), s = hint.clone().addScaledVector(d, -hint.dot(d)).normalize(); return [a.clone().addScaledVector(d, x).addScaledVector(s, h), end] as const; };
/** Put a pose on a body. */
export function put(b: Body, k: Full) {
  const W: THREE.Quaternion[] = [], P: THREE.Vector3[] = [], set = (n: number, q: THREE.Quaternion) => { W[n] = q; }, place = (n: number) => { const p = PARENT[n]; P[n] = v(REST[n] as V).applyQuaternion(W[p]).add(P[p]); };
  const hips = turn(k.hy, k.hl, k.hs), chest = turn(k.cy, k.cl, k.cs), head = turn(k.look[0], -k.look[1], 0);
  set(B.hips, hips); P[B.hips] = v(k.hip); set(B.spine, hips.clone().slerp(chest, 0.5)); set(B.chest, chest); place(B.spine); place(B.chest); set(B.neck, chest.clone().slerp(head, 0.45)); set(B.head, head); place(B.neck); place(B.head);
  for (const [s, C, U, F, H, w, e, f, p] of [[1, B.collarR, B.upperR, B.foreR, B.handR, k.R, k.eR, k.fR, k.pR], [-1, B.collarL, B.upperL, B.foreL, B.handL, k.L, k.eL, k.fL, k.pL]] as const) {
    // A raised arm lifts the collar bone, one that reaches forward pulls it along.
    set(C, chest.clone()); place(C); const to = v(w), dir = to.clone().sub(P[C].clone().add(v([0, 0, 0.16 * s]).applyQuaternion(chest))).normalize().applyQuaternion(chest.clone().invert()), up = Math.max(0, dir.y + 0.15) * 26, fore = dir.x * 14;
    set(C, chest.clone().multiply(new THREE.Quaternion().setFromAxisAngle(X, -s * up * D)).multiply(new THREE.Quaternion().setFromAxisAngle(Y, s * fore * D))); place(U);
    const a = P[U], [m, end] = mid(a, to, 0.27, 0.25, v(e)), n = m.clone().sub(a).cross(end.clone().sub(m)); if (n.lengthSq() < 1e-6) n.set(0, 0, 1); // the elbow bends about +z
    set(U, hang(m.clone().sub(a), n)); P[F] = m; set(F, hang(end.clone().sub(m), n)); P[H] = end;
    if (f) { const d = v(f).normalize(), side = p ? v(p).normalize() : n.clone(); const palm = p ? side : new THREE.Vector3(0, 0, -s); const y = d.clone().negate(), z0 = palm.clone().multiplyScalar(-s), z = z0.addScaledVector(y, -z0.dot(y)).normalize(), x = new THREE.Vector3().crossVectors(y, z); set(H, new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(x, y, z))); } else set(H, W[F].clone());
  }
  for (const [s, T, S, F, O, f] of [[1, B.thighR, B.shinR, B.footR, B.toeR, k.rf], [-1, B.thighL, B.shinL, B.footL, B.toeL, k.lf]] as const) {
    set(T, hips); P[T] = v(REST[T] as V).applyQuaternion(hips).add(P[B.hips]);
    const q = turn(f[2] ?? 0, f[3] ?? 0, 0), ball = v([f[0], 0.03 + (f[4] ?? 0), f[1]]), ankle = v([-0.115, 0.045, 0]).applyQuaternion(q).add(ball), out = v([1, 0.1, s * 0.12]).applyQuaternion(new THREE.Quaternion().setFromAxisAngle(Y, (f[2] ?? 0) * D * 0.75 + k.hy * D * 0.25)), [m, end] = mid(P[T], ankle, 0.43, 0.42, out), n = end.clone().sub(m).cross(m.clone().sub(P[T])); if (n.lengthSq() < 1e-6) n.set(0, 0, 1).applyQuaternion(q);
    set(T, hang(m.clone().sub(P[T]), n)); set(S, hang(end.clone().sub(m), n)); set(F, q); set(O, turn(f[2] ?? 0, Math.min(0, f[3] ?? 0) * 0, 0));
  }
  b.hips.set(k.hip);
  for (let i = 0; i < W.length; i++) { const q = PARENT[i] < 0 ? W[i] : W[PARENT[i]].clone().invert().multiply(W[i]); b.q.set([q.x, q.y, q.z, q.w], i * 4); }
  b.solve();
}
