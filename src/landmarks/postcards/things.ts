import * as THREE from 'three';
import type { Quad } from '../../anim/quad';
import { audio } from '../../core/audio';
import { M, sign, solid } from '../../game/art';
import type { Game } from '../../game/game';
import { Shape } from '../../world/build/shape';
import { body, far } from '../zoo/kinds';
import { Herd } from '../zoo/rig';
import { oar, rows, screws, sits, type Crowd, type Soul } from './crowd';

const { sin, cos, PI, hypot, atan2, max, min, floor, abs } = Math;
const IRON = 0x23292a, OAK = 0x7a5a3c, CREAM = 0xe8dcc0, RED = 0x6d2a22, BRASS = 0xc9a24c;
/** Anything that moves on its own that afternoon. With 0 seconds it stands as in the picture. */
export interface Thing { root: THREE.Object3D; update(dt: number): void; dispose(): void }
const drop = (o: THREE.Object3D) => { o.removeFromParent(); o.traverse((q) => { if (q instanceof THREE.Mesh) { q.geometry.dispose(); const m = q.material as THREE.Material & { map?: THREE.Texture }; if (m.userData?.own) m.map?.dispose(); } }); };

/** Gas lamps where electric ones will stand. */
export function gaslights(at: [number, number, number][]): Thing {
  const S = new Shape();
  S.cyl(0, 0, 0, 0.55, 0.16, 0.11, 8, IRON); S.cyl(0, 0, 0.55, 2.75, 0.062, 0.042, 8, IRON, 0, false); S.cyl(0, 0, 0.55, 0.62, 0.13, 0.09, 8, IRON); S.cyl(0, 0, 2.62, 2.70, 0.075, 0.075, 8, IRON); S.beam([0, 2.55, -0.32], [0, 2.55, 0.32], 0.035, IRON);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * 2 * PI + PI / 4, b = a + PI / 2, p = (q: number, r: number, y: number) => [cos(q) * r, y, sin(q) * r]; S.quad(p(b, 0.12, 2.76), p(a, 0.12, 2.76), p(a, 0.21, 3.22), p(b, 0.21, 3.22), 0xf4ead0, M.GLASS); S.quad(p(b, 0.25, 3.22), p(a, 0.25, 3.22), p(a, 0.06, 3.40), p(b, 0.06, 3.40), IRON); S.beam(p(a, 0.12, 2.76), p(a, 0.21, 3.22), 0.022, IRON); }
  S.box(0, 2.74, 0, 0.2, 0.04, 0.2, IRON); S.ball(0, 3.45, 0, 0.045, 0.07, 0.045, 6, IRON);
  const one = solid(S), m = new THREE.InstancedMesh(one.geometry, one.material as THREE.Material, max(1, at.length)), o = new THREE.Object3D();
  at.forEach(([x, y, z], i) => { o.position.set(x, y, z); o.rotation.y = i * 1.3; o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.count = at.length; m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  return { root: m, update() {}, dispose: () => { drop(m); m.dispose(); } };
}

// ------------------------------------------------------------------- boats --
/** Hull of a rowboat of the park, bow toward +x: 4.3 m long, planked, with three benches. */
function hull(S: Shape, color: number) {
  const X = [-2.05, -1.5, -0.7, 0.2, 1.0, 1.6, 2.02, 2.25], W = [0.46, 0.58, 0.67, 0.69, 0.60, 0.42, 0.18, 0.012], G = [0.46, 0.42, 0.39, 0.39, 0.42, 0.48, 0.56, 0.62], K = [0.0, -0.06, -0.1, -0.1, -0.08, -0.04, 0.05, 0.22];
  for (const s of [1, -1]) for (let i = 0; i + 1 < X.length; i++) {
    const at = (j: number, k: number, t = 0) => { const y = K[j] + (G[j] - K[j]) * k, w = max(0.004, W[j] * (0.52 + 0.48 * k ** 0.6) - t); return [X[j], y, s * w]; }, q = (a: number[], b: number[], c: number[], d: number[], h: number, m = 0) => (s > 0 ? S.quad(a, b, c, d, h, m) : S.quad(b, a, d, c, h, m));
    for (const [a, b] of [[0, 0.5], [0.5, 1]]) { q(at(i, a), at(i + 1, a), at(i + 1, b), at(i, b), color, M.GLOSS); q(at(i + 1, a, 0.03), at(i, a, 0.03), at(i, b, 0.03), at(i + 1, b, 0.03), 0xa98a62, M.BOARDS); }
    q(at(i, 1), at(i + 1, 1), at(i + 1, 1, 0.055), at(i, 1, 0.055), OAK); S.beam(at(i, 1.01), at(i + 1, 1.01), 0.035, OAK);
    if (s > 0) S.quad([X[i], K[i] + 0.055, W[i] * 0.5], [X[i + 1], K[i + 1] + 0.055, W[i + 1] * 0.5], [X[i + 1], K[i + 1] + 0.055, -W[i + 1] * 0.5], [X[i], K[i] + 0.055, -W[i] * 0.5], 0x9a7b55, M.BOARDS);
  }
  S.quad([X[0], K[0], -W[0] * 0.52], [X[0], K[0], W[0] * 0.52], [X[0], G[0], W[0]], [X[0], G[0], -W[0]], color, M.GLOSS, true);
  for (const [x, w] of [[-1.45, 0.98], [0.05, 1.18], [1.15, 0.90]]) S.box(x, 0.27, 0, 0.27, 0.035, w, 0xb08d60, M.PLANKS);
  for (const s of [1, -1]) S.box(-0.42, 0.44, s * 0.68, 0.07, 0.07, 0.03, IRON);
}
const SEAT = 0.29;
export interface Boat extends Thing { x: number; z: number; a: number; v: number; /** Where it is being rowed to, if anywhere. */ to: [number, number] | null; /** Which way she is to lie there. */ lies: number | null; lady: Soul | null; man: Soul; wave: number; /** What the lady's body does instead of sitting. */ pose: ((t: number) => import('../../anim/solve').Pose) | null }

/** A parasol, its stick along +x from the hand that holds it. */
export function parasol(c: number) {
  const S = new Shape(), n = 12, r = 0.52, x = 0.62; S.tube([[-0.12, 0, 0], [x + 0.06, 0, 0]], [0.009, 0.007], 5, OAK);
  const at = (i: number, k: number) => { const a = (i / n) * 2 * PI, q = 1 - 0.05 * (i % 2 ? 0 : 1) * k; return [x + 0.02 - 0.20 * k * k, cos(a) * r * k * q, sin(a) * r * k * q]; };
  for (let i = 0; i < n; i++) { S.quad(at(i, 0.5), at(i + 1, 0.5), at(i + 1, 0.02), at(i, 0.02), i % 2 ? c : 0xf4ecdc, M.FABRIC, true); S.quad(at(i, 1), at(i + 1, 1), at(i + 1, 0.5), at(i, 0.5), i % 2 ? c : 0xf4ecdc, M.FABRIC, true); }
  return solid(S, true);
}

/** A rowboat with somebody at the oars, his back to the bow, and perhaps a lady with a parasol in the stern. It goes round and round a quiet ellipse, or where it is sent. */
export function rowboat(g: Game, C: Crowd, n: number, course: { x: number; z: number; rx: number; rz: number; at: number; pace: number }, o: { color?: number; lady?: number; parasol?: number; man?: 'gent' | 'worker' } = {}): Boat {
  const root = new THREE.Group(), S = new Shape(); hull(S, o.color ?? [0x3f5a4c, 0x7a2f28, 0xe6dcc6, 0x2f4660][n % 4]); root.add(solid(S, true)); root.name = 'postcard-boat';
  const oars = [1, -1].map(() => { const O = new Shape(); O.tube([[-0.62, 0, 0], [1.55, 0, 0]], [0.02, 0.026], 6, 0xb58f5c); O.box(1.86, 0, 0, 0.66, 0.13, 0.018, 0xc9a873); const m = solid(O); root.add(m); return m; });
  const man = C.add(o.man ?? 'worker', n * 3 + 1, 0, 0, 0, 0, { mode: 'sit', scale: 1, simple: false }), lady = o.lady === undefined ? null : C.add('lady', o.lady, 0, 0, 0, 0, { mode: 'sit', scale: 0.96 });
  if (lady && o.parasol) lady.p.holds = [parasol(o.parasol), null];
  let t = course.at * 5 + n * 0.31, th = course.at * 2 * PI, bob = 0;
  const B: Boat = { root, x: 0, z: 0, a: 0, v: 0, to: null, lies: null, lady, man, wave: 0, pose: null, update(dt) {
    const eased = 0.72 + 0.28 * oar(t).wet; // she runs on between two strokes
    if (B.to) {
      const dx = B.to[0] - B.x, dz = B.to[1] - B.z, d = hypot(dx, dz), want = min(1.25, max(0, d - 0.05) * 0.6), turn = (B.lies !== null && d < 1.7 ? B.lies : atan2(-dz, dx)) - B.a, w = atan2(sin(turn), cos(turn));
      B.v += (want - B.v) * min(1, dt * 1.6); if (d > 0.5 || B.lies !== null) B.a += max(-0.75, min(0.75, w * 1.4)) * dt; const k = d > 0.01 ? min(1, (B.v * dt) / d) : 0; B.x += dx * k; B.z += dz * k; t += dt * (0.12 + 0.36 * min(1, B.v)) * (d > 0.3 ? 1 : 0);
    } else {
      const r = hypot(sin(th) * course.rx, cos(th) * course.rz) || 1; th += (abs(course.pace) * eased * dt) / r * Math.sign(course.pace); t += dt * 0.42;
      B.x = course.x + cos(th) * course.rx; B.z = course.z + sin(th) * course.rz; B.a = atan2(-cos(th) * course.rz * Math.sign(course.pace), -sin(th) * course.rx * Math.sign(course.pace)); B.v = abs(course.pace);
    }
    bob += dt; const y = g.world.surface(B.x, B.z).y, tip = 0.018 * sin(bob * 1.3 + n) + 0.02 * oar(t).x;
    root.position.set(B.x, y - 0.03 + 0.012 * sin(bob * 1.7 + n), B.z); root.rotation.set(0, B.a, tip); root.updateMatrixWorld();
    const c = cos(B.a), s = sin(B.a), put = (q: Soul, x: number, back: boolean) => { q.p.x = B.x + x * c; q.p.z = B.z - x * s; q.p.y = root.position.y + SEAT - 0.29 + x * tip; q.p.yaw = B.a - PI / 2 + (back ? PI : 0); };
    // `pose` counts from the feet, which stand on the bottom boards.
    put(man, 0.05, true); man.p.pose = () => rows(t, SEAT); if (lady) { put(lady, -1.45, false); const w = B.wave, now = bob, own = B.pose; lady.p.pose = own ? () => own(now) : () => sits(SEAT, !!o.parasol, now + n, w); }
    // The oars run through their locks and end where his hands are.
    const h = oar(t); oars.forEach((m, i) => { const e = i ? 1 : -1, hx = 0.05 - h.x * 0.99, hy = SEAT + h.y, hz = e * 0.17, lx = -0.42, ly = 0.48, lz = e * 0.68, dx = lx - hx, dy = ly - hy, dz = lz - hz, l = hypot(dx, dy, dz); m.position.set(hx + (dx / l) * 0.55, hy + (dy / l) * 0.55, hz + (dz / l) * 0.55); X.set(dx / l, dy / l, dz / l); m.quaternion.setFromUnitVectors(UX, X); });
  }, dispose: () => { drop(root); const p = lady?.p.holds?.[0]; if (p) drop(p); } };
  B.update(0);
  return B;
}
const UX = new THREE.Vector3(1, 0, 0), X = new THREE.Vector3();

// ------------------------------------------------------------- photographer --
/** A camera on three legs with a black cloth, and the man under it. */
export function photographer(g: Game, C: Crowd, x: number, z: number, yaw: number): Thing {
  const y = g.world.floor(x, z, 60).y, root = new THREE.Group(), S = new Shape(); root.position.set(x, y, z); root.rotation.y = yaw + PI / 2;
  for (const [u, w] of [[0.42, 0], [-0.26, 0.36], [-0.26, -0.36]]) S.beam([u, 0, w], [u * 0.12, 1.2, w * 0.12], 0.035, OAK);
  S.box(0, 1.23, 0, 0.3, 0.03, 0.26, OAK); S.box(-0.10, 1.40, 0, 0.05, 0.32, 0.32, 0x5c3a24, M.GLOSS); S.box(0.19, 1.38, 0, 0.04, 0.24, 0.24, 0x5c3a24, M.GLOSS); for (let i = 0; i < 6; i++) S.box(-0.055 + i * 0.04, 1.385, 0, 0.022, 0.29 - i * 0.012, 0.29 - i * 0.012, i % 2 ? 0x2a1c18 : 0x4a1f1a, M.FABRIC); S.at(0, 0, 0, 0); S.tube([[0.2, 1.38, 0], [0.29, 1.38, 0]], [0.05, 0.055], 10, BRASS, M.METAL);
  // The cloth: over the camera, over his head and down his back.
  const R = [[-0.03, 1.575, 0.17], [-0.25, 1.60, 0.19], [-0.45, 1.56, 0.23], [-0.64, 1.42, 0.27], [-0.74, 1.24, 0.29]];
  for (let i = 0; i + 1 < R.length; i++) { const [a, h, w] = R[i], [b, k, v] = R[i + 1]; S.quad([a, h, w * 0.7], [a, h, -w * 0.7], [b, k, -v * 0.7], [b, k, v * 0.7], 0x1b1918, M.FABRIC, true); for (const s of [1, -1]) S.quad([a, h, s * w * 0.7], [b, k, s * v * 0.7], [b + 0.02, k - 0.36, s * v], [a, h - 0.36, s * w], 0x1b1918, M.FABRIC, true); }
  root.add(solid(S, true));
  const m = C.add('gent', 4, x + sin(yaw) * 0.72, y, z + cos(yaw) * 0.72, yaw, { mode: 'stand' }); if (m.hat) m.hat.position.y = 0;
  m.p.pose = () => ({ hip: [-0.10, 0.88, 0], lean: 0.62, look: -0.35, hands: [[0.46, 1.20, 0.16], [0.44, 1.26, -0.16]], feet: [[0.06, 0.08, 0.13], [-0.16, 0.08, -0.13]], grip: [0.7, 0.4] });
  m.p.lives = false; if (m.hat) { drop(m.hat); m.hat = null; }
  return { root, update() {}, dispose: () => drop(root) };
}

// -------------------------------------------------------------- number man --
/** Somebody on a ladder at a front door, who takes off the old number and puts on the new one, and somebody beside him who says it out loud. */
export function ladder(g: Game, C: Crowd, at: { x: number; z: number; a: number }, n: number): Thing & { x: number; z: number; caller: Soul } {
  const root = new THREE.Group(), S = new Shape(), c = cos(at.a), s = sin(at.a), w = 0.95, X = at.x + s * w, Z = at.z + c * w, y = g.world.floor(X + 0.95 * c, Z - 0.95 * s, g.world.surface(X, Z).y + 0.8).y; // beside the door
  root.position.set(X, y, Z); root.rotation.y = at.a;
  for (const e of [0.2, -0.2]) S.beam([1.0, 0, e * 1.15], [0.06, 3.1, e * 0.8], 0.045, 0xa8845a); for (let i = 1; i < 10; i++) { const k = i / 10.4; S.beam([1.0 - 0.94 * k, 3.1 * k, 0.2 * (1.15 - 0.35 * k)], [1.0 - 0.94 * k, 3.1 * k, -0.2 * (1.15 - 0.35 * k)], 0.032, 0x9a764e); }
  S.box(1.35, 0.13, 0.75, 0.26, 0.26, 0.42, 0x6a4a30, M.BOARDS); S.beam([1.35, 0.36, 0.56], [1.35, 0.36, 0.94], 0.03, 0x6a4a30);
  root.add(solid(S)); const plate = sign('17', 0.36, 0.18, '#f3efe2', '#22407c'); plate.position.set(0.035, 2.52, -0.03); root.add(plate);
  const up = 0.94, m = C.add('worker', n * 3 + 4, X + 0.66 * c, y + up, Z - 0.66 * s, at.a + PI / 2), t0 = n; m.p.lives = false; m.p.pose = (t) => screws(t + t0);
  const caller = C.add('agent', n + 3, X + 1.75 * c - 0.75 * s, y, Z - 1.75 * s - 0.75 * c, at.a + PI / 2 - 0.35); caller.p.y = g.world.floor(caller.p.x, caller.p.z, y + 0.8).y; caller.p.look = { x: X, y: y + 2.4, z: Z }; caller.p.prop = 'paper'; caller.p.over = null;
  return { root, x: X, z: Z, caller, update() {}, dispose: () => drop(root) };
}

// --------------------------------------------------------------- streetcar --
/** Wooden streetcar with open platforms, a roof with a raised middle and a trolley pole. Front toward +x. */
function streetcar(): THREE.Group {
  const S = new Shape(), G = new THREE.Group(), L = 3.6, W = 1.12, F = 0.86, T = 3.02;
  S.box(0, 0.72, 0, L * 2 + 2.9, 0.16, 2 * W - 0.1, 0x3a2b22); S.box(0, F, 0, L * 2, 0.06, 2 * W, OAK, M.BOARDS);
  for (const s of [1, -1]) {
    S.box(0, F + 0.42, s * W, L * 2, 0.8, 0.05, RED, M.GLOSS); S.box(0, F + 0.86, s * (W + 0.012), L * 2, 0.07, 0.06, CREAM); S.box(0, F + 0.12, s * (W + 0.012), L * 2, 0.05, 0.06, BRASS); S.box(0, T - 0.22, s * W, L * 2, 0.36, 0.05, CREAM);
    for (let i = 0; i <= 8; i++) S.box(-L + (i / 8) * 2 * L, F + 1.35, s * W, 0.09, 0.95, 0.055, CREAM);
    for (let i = 0; i < 8; i++) { const x = -L + ((i + 0.5) / 8) * 2 * L; S.box(x, F + 1.62, s * (W - 0.01), 0.78, 0.03, 0.03, CREAM); }
    for (const e of [1, -1]) { S.beam([e * (L + 1.28), F - 0.1, s * (W - 0.12)], [e * (L + 1.28), T - 0.05, s * (W - 0.12)], 0.045, IRON); S.beam([e * (L + 0.62), F - 0.1, s * (W - 0.06)], [e * (L + 0.62), F + 1.0, s * (W - 0.06)], 0.035, BRASS, M.METAL); S.box(e * (L + 0.35), 0.45, s * (W - 0.02), 0.5, 0.05, 0.34, OAK); }
  }
  for (const e of [1, -1]) { // ends, platforms, dashboards, a lamp
    for (const s of [1, -1]) { S.box(e * L, F + 1.05, s * 0.76, 0.06, 2.06, 0.7, s > 0 ? RED : RED, M.GLOSS); S.box(e * (L + 0.005), F + 1.35, s * 0.76, 0.07, 0.72, 0.44, 0x2a3436, M.GLASS); }
    S.box(e * (L + 0.68), F - 0.06, 0, 1.36, 0.07, 2 * W - 0.2, OAK, M.BOARDS); S.box(e * (L + 1.36), F + 0.42, 0, 0.04, 0.95, 2 * W - 0.5, RED, M.GLOSS); S.box(e * (L + 1.37), F + 0.91, 0, 0.07, 0.05, 2 * W - 0.46, BRASS, M.METAL);
    S.tube([[e * (L + 1.38), F + 0.62, 0], [e * (L + 1.52), F + 0.62, 0]], [0.12, 0.14], 10, IRON); S.ball(e * (L + 1.52), F + 0.62, 0, 0.02, 0.115, 0.115, 10, 0xf6ecd0, M.GLASS);
  }
  // Roof: boards to both sides and the raised part with its little windows.
  const n = 8, prof = (k: number, r: number, h: number) => { const a = (k / n) * PI; return [T + sin(a) ** 0.7 * h, cos(a) * r]; };
  for (let k = 0; k < n; k++) { const [y0, z0] = prof(k, W + 0.12, 0.26), [y1, z1] = prof(k + 1, W + 0.12, 0.26); S.quad([-L - 1.45, y0, z0], [L + 1.45, y0, z0], [L + 1.45, y1, z1], [-L - 1.45, y1, z1], 0x8b8478, 0, true); for (const e of [1, -1]) S.quad([e * (L + 1.45), T, z0], [e * (L + 1.45), y0, z0], [e * (L + 1.45), y1, z1], [e * (L + 1.45), T, z1], CREAM, 0, true); }
  S.box(0, T + 0.36, 0, L * 2 + 0.6, 0.26, 1.2, CREAM); S.box(0, T + 0.51, 0, L * 2 + 0.8, 0.05, 1.36, 0x8b8478); for (const s of [1, -1]) for (let i = 0; i < 9; i++) S.box(-L + 0.4 + (i / 8) * (2 * L - 0.8), T + 0.37, s * 0.605, 0.5, 0.15, 0.012, 0x4a3a34, M.GLASS);
  // Benches along the sides and people's hats behind the glass come with the crowd.
  for (const s of [1, -1]) S.box(0, F + 0.42, s * 0.88, L * 2 - 0.3, 0.07, 0.42, 0xb08d60, M.BOARDS);
  // Underneath: a truck with two axles.
  S.box(0, 0.5, 0, 3.4, 0.2, 1.3, IRON); for (const x of [-1.05, 1.05]) for (const s of [1, -1]) S.wheel(x, 0.40, s * 0.72, 0.40, 0.1, 14, 0x3a3a38, 0x5a5550);
  S.beam([-L - 1.5, 0.35, -0.9], [-L - 1.5, 0.35, 0.9], 0.05, IRON); S.beam([L + 1.5, 0.35, -0.9], [L + 1.5, 0.35, 0.9], 0.05, IRON);
  S.box(-0.3, T + 0.6, 0, 0.5, 0.14, 0.3, IRON); S.beam([-0.3, T + 0.66, 0], [-4.7, WIRE - 0.03, 0], 0.045, IRON);
  G.add(solid(S, true));
  for (const s of [1, -1]) { const p = sign('ROSCOE  STREET', 3.2, 0.24, '#5a1f18', '#e8dcc0'); p.position.set(0, T - 0.22, s * (W + 0.03)); p.rotation.y = -s * PI / 2; G.add(p); }
  return G;
}
/** Height of the trolley wire over the street. */
const WIRE = 5.55;
const GAUGE = 0.72;

/** Rails in the brick, a wire on poles, and the streetcar that comes along, stops by the player, and goes on. */
export function carline(g: Game, C: Crowd, [ax, az, bx, bz]: [number, number, number, number], stop: number, start: number, poles = 8): Thing {
  const root = new THREE.Group(), S = new Shape(), W = g.world, L = hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, a = atan2(-uz, ux), n = floor(L / 4), y = (s: number) => { const x = ax + ux * s, z = az + uz * s; return W.surface(x, z).y; };
  const Y: number[] = []; for (let i = 0; i <= n; i++) Y.push(y((i / n) * L)); for (let k = 0; k < 2; k++) for (let i = 1; i < n; i++) Y[i] = (Y[i - 1] + 2 * Y[i] + Y[i + 1]) / 4;
  const at = (i: number, o: number, h: number) => { const s = (i / n) * L; return [ux * s - uz * o, Y[i] - Y[0] + h, uz * s + ux * o]; }, high = (s: number) => { const q = min(n - 1e-6, max(0, (s / L) * n)), i = floor(q); return Y[i] + (Y[i + 1] - Y[i]) * (q - i); };
  for (let i = 0; i < n; i++) { for (const o of [-GAUGE, GAUGE]) { S.quad(at(i, o + 0.075, 0.035), at(i + 1, o + 0.075, 0.035), at(i + 1, o - 0.075, 0.035), at(i, o - 0.075, 0.035), 0x6d6860, M.STEEL, true); S.quad(at(i, o + 0.03, 0.042), at(i + 1, o + 0.03, 0.042), at(i + 1, o - 0.02, 0.042), at(i, o - 0.02, 0.042), 0x9d978a, M.STEEL, true); } S.beam(at(i, 0, WIRE), at(i + 1, 0, WIRE), 0.022, 0x1c1a18); }
  // Poles beside the street, with an arm for the wire, and six wires more for the telegraph.
  const G = 32; let last: number[][] | null = null;
  for (let s = poles; s < L; s += G) {
    let o = 5; for (; o < 14; o += 0.4) { const q = W.surface(ax + ux * s - uz * o, az + uz * s + ux * o); if (q.cls === 6 || q.cls === 45) break; } if (o >= 14) continue; o += 0.5; // not in the middle of a crossing
    const x = ax + ux * s - uz * o, z = az + uz * s + ux * o, h = W.surface(x, z).y - Y[0], X = x - ax, Z = z - az;
    S.at(X, h, Z, a); S.cyl(0, 0, 0, 8.6, 0.15, 0.10, 7, 0x6a5442); S.beam([0, WIRE + 0.55, 0], [0, WIRE + 0.28, -o], 0.05, IRON); const now: number[][] = [];
    for (const [k, w] of [[8.2, 1.1], [7.7, 0.9]]) { S.box(0, k, 0, 0.09, 0.1, w * 2, 0x6a5442); for (const e of [-1, -0.45, 0.45, 1]) { S.cyl(0, e * w * 0.95, k + 0.05, k + 0.17, 0.03, 0.022, 5, 0x9fb4a8); now.push([X + e * w * 0.95 * sin(a), h + k + 0.17, Z + e * w * 0.95 * cos(a)]); } }
    S.at(0, 0, 0, 0);
    if (last) now.forEach((q, i) => { const p = last![i]; let was = p; for (let k = 1; k <= 4; k++) { const f = k / 4, r = [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f - 0.7 * 4 * f * (1 - f), p[2] + (q[2] - p[2]) * f]; S.beam(was, r, 0.014, 0x1c1a18); was = r; } });
    last = now;
  }
  const line = solid(S, true); line.castShadow = false; line.position.set(ax, Y[0], az); root.add(line);
  const car = streetcar(); root.add(car);
  const crew = [C.add('agent', 2, 0, 0, 0, 0, { style: 'plain' }), C.add('agent', 5, 0, 0, 0, 0, {}), C.add('gent', 7, 0, 0, 0, 0, { mode: 'sit', seat: 0.46 }), C.add('lady', 8, 0, 0, 0, 0, { mode: 'sit', seat: 0.46 }), C.add('gent', 10, 0, 0, 0, 0, { mode: 'sit', seat: 0.46 }), C.add('worker', 3, 0, 0, 0, 0, {})];
  const spots: [number, number, number][] = [[4.35, 0.1, 0], [-4.3, 0.35, PI], [2.2, 0.86, PI / 2], [0.4, -0.86, -PI / 2], [-1.6, 0.86, PI / 2], [-4.45, -0.72, -PI / 2 + 0.4]]; // along, across, turn from straight ahead (to the right)
  for (const q of crew) q.p.lives = q.p.mode !== 'sit';
  crew[0].p.pose = () => ({ hip: [0, 0.9, 0], lean: 0.05, hands: [[0.36, 1.08, 0.14], [0.34, 1.10, -0.2]], feet: [[0.04, 0.08, 0.12], [-0.06, 0.08, -0.12]], grip: [0.9, 0.9] });
  crew[5].p.led = { hand: 0, at: () => [0.12, 1.62, 0.30], bar: [0, 1, 0] };
  let s = start, v = 4.6, wait = 0, rang = false, tick = 0, called = false;
  const place = () => { const y0 = high(s - 1.05), y1 = high(s + 1.05), t = atan2(y1 - y0, 2.1), y = (y0 + y1) / 2 + 0.035, x = ax + ux * s, z = az + uz * s; car.position.set(x, y, z); car.rotation.set(0, a, t); crew.forEach((q, i) => { const [u, w, r] = spots[i], p = q.p; p.x = x + ux * u - uz * w; p.z = z + uz * u + ux * w; p.y = y + 0.84 + u * sin(t) + (p.mode === 'sit' ? 0.03 : 0); p.yaw = a - PI / 2 - r; p.on = { x, y, z, a }; }); };
  place();
  return { root, update(dt) {
    if (!(dt > 0)) return;
    const P = g.player, d = stop - s, me = (P.x - ax) * ux + (P.z - az) * uz - s, off = abs((P.x - ax) * -uz + (P.z - az) * ux), blocked = off < 1.7 && me > -4 && me < 11;
    const want = wait > 0 || blocked ? 0 : d > 0 ? min(4.6, 0.45 + d * 0.42) : 4.6;
    v += max(-2.6 * dt, min(1.5 * dt, want - v)); if (blocked && me < 6.2) v = 0; s += v * dt;
    if (!called && d < 0.35 && d > -1) { called = true; wait = 3.2; v = 0; }
    if (wait > 0 && (wait -= dt) <= 0) { bell(ax + ux * s, az + uz * s, 2); }
    if (!rang && d < 26 && d > 0) { rang = true; bell(ax + ux * s, az + uz * s, 1); } if (blocked && (tick -= dt) < 0) { tick = 1.6; bell(ax + ux * s, az + uz * s, 2); }
    if (s > L - 6) s = L - 6; place();
    audio.loop('hum', 0.5 * audio.near(car.position.x, car.position.z, 60) * min(1, v / 3), 0.45 + v * 0.05);
  }, dispose: () => drop(root) };
}
const bell = (x: number, z: number, n: number) => { const l = audio.near(x, z, 90); for (let i = 0; i < n; i++) { audio.tone(1180, 0.16 * l, 0.5, 'triangle', i * 0.22, 0.002); audio.tone(2790, 0.07 * l, 0.35, 'sine', i * 0.22, 0.002); } };

// ------------------------------------------------------------------- wagon --
/** A delivery wagon. The horse has gone this way for eleven years, and the driver reads the paper. */
export function wagon(g: Game, C: Crowd, [ax, az, bx, bz]: [number, number, number, number], start: number, words = 'ICE'): Thing {
  const root = new THREE.Group(), W = g.world, L = hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, a = atan2(-uz, ux), S = new Shape(), k = 1.24;
  S.box(0, 1.0, 0, 2.7, 0.1, 1.4, OAK, M.BOARDS); for (const s of [1, -1]) { S.box(-0.1, 1.78, s * 0.69, 2.4, 1.5, 0.05, 0xe4d6b4, M.GLOSS); S.box(-0.1, 1.08, s * 0.72, 2.5, 0.1, 0.05, RED); S.box(-0.1, 2.5, s * 0.72, 2.5, 0.08, 0.05, RED); } S.box(-1.3, 1.78, 0, 0.05, 1.5, 1.38, 0xe4d6b4); S.box(-0.05, 2.56, 0, 2.9, 0.07, 1.6, 0x6d6456); S.box(1.02, 1.45, 0, 0.5, 0.08, 1.2, OAK); S.box(0.8, 1.7, 0, 0.06, 0.45, 1.2, OAK); S.box(1.62, 1.1, 0, 0.5, 0.05, 1.3, OAK); S.quad([1.86, 1.1, 0.65], [1.86, 1.1, -0.65], [2.0, 1.55, -0.65], [2.0, 1.55, 0.65], OAK, 0, true);
  for (const s of [1, -1]) S.beam([1.5, 0.75, s * 0.42], [3.9, 1.12, s * 0.36], 0.05, OAK); S.box(0.95, 0.62, 0, 0.1, 0.1, 1.5, IRON); S.box(-0.9, 0.62, 0, 0.1, 0.1, 1.5, IRON);
  root.add(solid(S, true));
  const wheels = [[0.95, 0.46], [-0.9, 0.58]].flatMap(([x, r]) => [1, -1].map((s) => { const Q = new Shape(); for (let i = 0; i < 20; i++) { const p = (j: number, q: number, w: number) => [cos((j / 20) * 2 * PI) * q, sin((j / 20) * 2 * PI) * q, w]; for (const w of [0.03, -0.03]) S0(Q, p(i, r, w), p(i + 1, r, w), p(i + 1, r - 0.06, w), p(i, r - 0.06, w), 0x7a2f28); Q.quad(p(i, r, 0.03), p(i, r, -0.03), p(i + 1, r, -0.03), p(i + 1, r, 0.03), 0x3a3632, 0, true); } for (let i = 0; i < 10; i++) { const b = (i / 10) * 2 * PI; Q.beam([cos(b) * 0.05, sin(b) * 0.05, 0], [cos(b) * (r - 0.03), sin(b) * (r - 0.03), 0], 0.03, 0x7a2f28); } Q.tube([[0, 0, -0.08], [0, 0, 0.08]], [0.07, 0.07], 8, IRON); const m = solid(Q, true); m.position.set(x, r, s * 0.82); m.userData.r = r; root.add(m); return m; }));
  for (const s of [1, -1]) { const p = sign(words, 1.9, 0.62, '#5a1f18', '#e4d6b4'); p.position.set(-0.1, 1.86, s * 0.725); p.rotation.y = -s * PI / 2; root.add(p); }
  // The horse is the pony of the farm, as large as it would have liked to be.
  const B = body('pony', 0), herd = new Herd([B.model], [0, 1, 0], 60, [far('pony', 0)]), rig = B.move(k) as Quad, beast = herd.beasts[0]; beast.puppet = rig.P; beast.size = k; herd.mesh.frustumCulled = false; herd.mesh.castShadow = true;
  const man = C.add('worker', 9, 0, 0, 0, 0, { mode: 'sit', seat: 0.42, prop: 'paper' }), y = (s: number) => W.surface(ax + ux * s, az + uz * s).y;
  let s = start, v = 1.35, clop = 0;
  const place = (dt: number, first = false) => {
    const y0 = y(s - 0.9), y1 = y(s + 0.95), t = atan2(y1 - y0, 1.85), x = ax + ux * s, z = az + uz * s; root.position.set(x, (y0 + y1) / 2, z); root.rotation.set(0, a, t); for (const w of wheels) w.rotation.z -= (v * dt) / w.userData.r;
    man.p.x = x + ux * 0.98; man.p.z = z + uz * 0.98; man.p.y = root.position.y + 1.06; man.p.yaw = a - PI / 2; man.p.on = { x, y: root.position.y, z, a };
    const hx = x + ux * 3.15, hz = z + uz * 3.15, hy = y(s + 3.15), ground = (px: number, pz: number) => W.surface(px, pz).y; if (first) rig.place(hx, hy, hz, a, ground); else { rig.eye = null; rig.rate = 6; rig.update(dt, hx, hy, hz, a, ground); } beast.x = hx; beast.y = hy; beast.z = hz; beast.a = a;
  };
  place(0, true); for (let i = 0; i < 90; i++) { s += v / 60; place(1 / 60); } herd.sync(); // in the middle of a stride
  const all = new THREE.Group(); all.add(root, herd.mesh);
  return { root: all, update(dt) {
    if (!(dt > 0)) return;
    const P = g.player, me = (P.x - ax) * ux + (P.z - az) * uz - s, off = abs((P.x - ax) * -uz + (P.z - az) * ux), want = off < 1.5 && me > 0 && me < 7 ? 0 : 1.35; // it sees somebody in its way, he does not
    v += max(-2 * dt, min(dt, want - v)); if (s < L - 5) s += v * dt; else v = 0; place(dt); herd.sync();
    if (v > 0.3 && (clop -= dt * v) < 0) { clop = 0.36; const l = audio.near(root.position.x, root.position.z, 55); audio.hiss(1500 + Math.random() * 300, 2.2, 0.5 * l, 0.05, 0, 0.001); audio.tone(620 + Math.random() * 90, 0.12 * l, 0.05, 'triangle', 0, 0.001, 380); }
    audio.loop('skid', 0.05 * audio.near(root.position.x, root.position.z, 30) * v, 0.4);
  }, dispose: () => { drop(root); herd.mesh.removeFromParent(); herd.mesh.geometry.dispose(); herd.dispose(); } };
}
const S0 = (S: Shape, a: number[], b: number[], c: number[], d: number[], h: number) => S.quad(a, b, c, d, h, 0, true);
