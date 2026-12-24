import * as THREE from 'three';
import { Mover } from '../../anim/mover';
import { B, Body, type V3 } from '../../anim/rig';
import { cone, type Field, melt, soft } from '../../anim/skin';
import { head as turnHead, nudge, reach, type Reach } from '../../anim/solve';
import { M, solid } from '../../game/art';
import { lambert } from '../../render/materials';
import { type People, type Person, WEAR } from '../../render/people';
import { Shape } from '../../world/build/shape';
import { type Grip, Hand, type Hold } from './hand';
import { Napkin } from './napkin';

/** Leopold: sixty, round, sleeves rolled up. Trunk and legs are those of everybody else and walk with the same engine; head, arms and hands are his own, because one sits
 *  half a metre away from them. All places are in the frame of the house. */

const { sin, cos, PI, min, max, hypot, abs, exp, sqrt, atan2 } = Math, TAU = PI * 2;
const SKIN = 0xe2ab86, SHIRT = 0xf1ece0, VEST = 0x2b2a30, GRAY = 0xb9b4aa, APRON = 0xece6d6;
const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const smooth = (k: number) => { k = clamp(k); return k * k * k * (k * (k * 6 - 15) + 10); };

// -------------------------------------------------------------------- face --
/** His head as one skin around a point inside of it, in the frame of the head bone: +x ahead, +y up, +z right. */
function skull(): THREE.Mesh {
  const egg = (c: V3, r: V3): Field => (x, y, z) => (hypot((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]) - 1) * min(...r), m = (f: (s: number) => Field) => [f(1), f(-1)];
  const F = melt(0.032, egg([-0.004, 0.112, 0], [0.112, 0.128, 0.1]), egg([0.03, 0.03, 0], [0.083, 0.075, 0.086]), ...m((s) => egg([0.052, 0.035, s * 0.05], [0.045, 0.045, 0.042])), egg([0.052, -0.035, 0], [0.05, 0.036, 0.055]), cone([-0.02, 0.02, 0], [-0.03, -0.07, 0], 0.066, 0.07));
  const G = melt(0.014, F, cone([0.1, 0.105, 0], [0.122, 0.077, 0], 0.012, 0.0165), egg([0.128, 0.071, 0], [0.021, 0.02, 0.0215]), ...m((s) => egg([0.113, 0.065, s * 0.018], [0.014, 0.0125, 0.0115])), ...m((s) => cone([0.093, 0.122, s * 0.018], [0.08, 0.124, s * 0.062], 0.0125, 0.012)));
  const E = melt(0.01, G, ...m((s) => egg([-0.012, 0.083, s * 0.103], [0.021, 0.034, 0.0135])));
  const ny = 40, nx = 52, pos: number[] = [], nrm: number[] = [], col: number[] = [], idx: number[] = [], C: V3 = [0.012, 0.07, 0], e = 0.0012, c0 = new THREE.Color(SKIN), hair = new THREE.Color(GRAY), c = new THREE.Color();
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    // Closer together where the nose and the eyes are.
    const w = (i / nx) * TAU, a = w - 0.42 * sin(w), b = (j / ny) * PI - PI / 2, d: V3 = [cos(b) * cos(a), sin(b), cos(b) * sin(a)]; let r = 0.26;
    for (let k = 0; k < 40; k++) { const q = E(C[0] + d[0] * r, C[1] + d[1] * r, C[2] + d[2] * r); r -= q * 0.8; if (abs(q) < 5e-5) break; }
    const p: V3 = [C[0] + d[0] * r, C[1] + d[1] * r, C[2] + d[2] * r]; let n: V3 = [E(p[0] + e, p[1], p[2]) - E(p[0] - e, p[1], p[2]), E(p[0], p[1] + e, p[2]) - E(p[0], p[1] - e, p[2]), E(p[0], p[1], p[2] + e) - E(p[0], p[1], p[2] - e)]; const l = hypot(...n) || 1; n = [n[0] / l, n[1] / l, n[2] / l];
    // Red nose and cheeks, gray hair around the back, the rest is long gone.
    const nose = soft(0.03, 0.012, hypot(p[0] - 0.135, p[1] - 0.07, p[2])), cheek = soft(0.045, 0.01, hypot(p[0] - 0.09, p[1] - 0.045, abs(p[2]) - 0.058)), tuft = soft(-0.012, -0.03, p[0] + 0.25 * max(0, p[1] - 0.12) - 0.005) * soft(0.004, 0.03, p[1] + 0.1 * p[0]) * soft(0.185, 0.155, p[1] + 0.35 * (p[0] + 0.1)) * (abs(p[2]) > 0.098 && p[0] > -0.036 ? 0 : 1), chin = soft(0.035, 0.0, p[1]) * soft(0.02, 0.06, p[0]);
    c.copy(c0); c.r *= 1 + 0.04 * (nose + cheek); c.g *= 1 - 0.26 * nose - 0.17 * cheek - 0.06 * chin; c.b *= 1 - 0.28 * nose - 0.18 * cheek + 0.02 * chin; c.lerp(hair, 0.94 * tuft);
    const puff = tuft * 0.011; pos.push(p[0] + n[0] * puff, p[1] + n[1] * puff, p[2] + n[2] * puff); nrm.push(...n); c.toArray(col, col.length);
    if (i && j) { const o = j * (nx + 1) + i, u = o - nx - 1; idx.push(u - 1, o, u, u - 1, o - 1, o); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setAttribute('tint', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const mat = lambert({ name: 'leopold', vHead: 'attribute vec3 tint;\nvarying vec3 vTint;', vBegin: 'vTint = tint;', fHead: 'varying vec3 vTint;', color: 'diffuseColor.rgb = vTint * (0.76 + 0.34 * max(0.0, dot(n, vec3(0.42, 0.82, 0.38))) + 0.08 * n.y); float edge = pow(1.0 - abs(dot(n, V)), 2.5); glow = diffuseColor.rgb * vec3(1.0, 0.62, 0.48) * edge * 0.14;' });
  mat.userData.own = true; return new THREE.Mesh(g, mat);
}
const piece = (f: (S: Shape) => void) => { const S = new Shape(); f(S); const m = solid(S); m.frustumCulled = false; return m; };
const EYE: V3 = [0.0865, 0.1, 0.0345];
const eyes = () => piece((S) => { for (const s of [1, -1]) { const [x, y, z] = EYE; S.ball(x, y, z * s, 0.0165, 0.0165, 0.0165, 12, 0xf6f1e6, M.GLOSS); S.ball(x + 0.0098, y - 0.0008, z * s - s * 0.0012, 0.0082, 0.0082, 0.0082, 10, 0x4a3524); S.ball(x + 0.0138, y - 0.0008, z * s - s * 0.0016, 0.0048, 0.0048, 0.0048, 8, 0x120e0c, M.GLOSS); S.ball(x + 0.0172, y + 0.0034, z * s + 0.0016, 0.0013, 0.0013, 0.0013, 5, 0xffffff, M.LIT); } });
/** The upper lid of one eye, around the middle of the ball: open it is turned back. */
const lids = () => piece((S) => { for (const s of [1, -1]) { const n = 10, r = 0.0178, p = (i: number, j: number): V3 => { const a = (i / n - 0.5) * PI, b = (j / 5) * 1.75; return [cos(b) * cos(a) * r, sin(b) * cos(a) * r + (j ? 0 : -0.0012), sin(a) * r + EYE[2] * s]; }; for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) S.quad(p(i + 1, j), p(i, j), p(i, j + 1), p(i + 1, j + 1), j ? 0xd99f7b : 0xb97f60, 0, true); } });
const brow = (s: number) => piece((S) => { const P: V3[] = [[0.024, -0.003, -0.0195 * s], [0.026, 0.004, -0.004 * s], [0.018, 0.0065, 0.013 * s], [0.002, 0.0, 0.029 * s]]; S.tube(P, [[0.005, 0.0065], [0.008, 0.009], [0.0078, 0.0085], [0.003, 0.004]], 8, 0xd8d3c8, M.FABRIC); for (let i = 0; i < 7; i++) { const z = (-0.016 + i * 0.006) * s; S.tube([[0.024 - i * 0.002, 0.004, z], [0.031 - i * 0.002, 0.0105 - (i % 2) * 0.004, z + 0.005 * s]], [0.0024, 0.0008], 4, 0xe6e2d8, M.FABRIC); } });
const stache = () => piece((S) => { for (const s of [1, -1]) { S.tube([[0.017, 0.003, 0], [0.02, 0.0, 0.016 * s], [0.013, -0.008, 0.036 * s], [-0.004, -0.011, 0.056 * s], [-0.016, 0.002, 0.072 * s], [-0.017, 0.015, 0.075 * s]], [[0.008, 0.007], [0.0125, 0.0135], [0.0125, 0.0145], [0.0092, 0.0105], [0.005, 0.0055], [0.0014, 0.0014]], 9, 0xdad5ca, M.FABRIC); for (let i = 0; i < 6; i++) S.tube([[0.024 - i * 0.004, 0.006 - i * 0.002, (0.006 + i * 0.008) * s], [0.028 - i * 0.0052, -0.011 - i * 0.001, (0.012 + i * 0.01) * s]], [0.0022, 0.001], 4, i % 2 ? 0xc4beb2 : 0xeeeae0, M.FABRIC); } });

/** What he wears over his stomach: waistcoat, watch chain, bow tie. In the frame of the spine bone, and the apron in that of the hips. */
const front = () => piece((S) => {
  const R = (y: number): V3 => { const k = sqrt(max(0, 1 - ((y - 0.055) / 0.29) ** 2)); return [0.055, 0.205 * k ** 0.8, 0.205 * k ** 0.75]; }, p = (y: number, a: number, o = 0): V3 => { const [x, rx, rz] = R(y), k = max(0.1, rx + o); return [x * (0.4 + 0.6 * min(1, k * 5)) + cos(a) * k * (cos(a) > 0 ? 1.12 + 0.12 * soft(0.2, 0, y) : 0.8) - 0.042, y, sin(a) * (rz + o)]; };
  const n = 26, ys = [-0.16, -0.12, -0.07, -0.01, 0.05, 0.11, 0.17, 0.22, 0.265, 0.3, 0.325];
  for (let j = 1; j < ys.length; j++) for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU, mid = atan2(sin((a + b) / 2), cos((a + b) / 2)), y = (ys[j - 1] + ys[j]) / 2, open = abs(mid) < max(0, y - 0.13) * 1.9; S.quad(p(ys[j - 1], b), p(ys[j - 1], a), p(ys[j], a), p(ys[j], b), open ? SHIRT : VEST, M.FABRIC); }
  for (const y of [-0.05, 0.01, 0.07, 0.125]) { const q = p(y, 0, 0.002); S.ball(q[0], q[1], q[2], 0.005, 0.008, 0.008, 8, 0xd8a83c, M.METAL); }
  const chain: V3[] = []; for (let i = 0; i <= 14; i++) { const a = -0.04 - (i / 14) * 0.75; chain.push(p(0.012 - 0.036 * sin((i / 14) * PI), a, 0.006)); } S.tube(chain, chain.map(() => 0.0026), 5, 0xd8a83c, M.METAL);
  const [bx, by] = p(0.312, 0, 0.012); for (const s of [1, -1]) { S.tube([[bx + 0.012, by + 0.012, 0], [bx + 0.018, by + 0.012, 0.018 * s], [bx + 0.008, by + 0.012, 0.045 * s]], [[0.006, 0.006], [0.009, 0.012], [0.008, 0.021]], 8, 0x8e2430, M.FABRIC); } S.ball(bx + 0.014, by + 0.012, 0, 0.009, 0.0105, 0.0085, 8, 0x7a1c28, M.FABRIC);
});
const apron = () => piece((S) => {
  const n = 12, ys = [0.055, 0.0, -0.08, -0.2, -0.34, -0.48], p = (j: number, i: number): V3 => { const u = (i / n) * 2 - 1, y = ys[j], a = u * (1.5 - j * 0.03), r = 0.246 - 0.05 * soft(0, 5, j) + 0.012 * sin(u * 9) * (j / 5); return [cos(a) * r * 1.02, y, sin(a) * (r - 0.034)]; };
  for (let j = 1; j < ys.length; j++) for (let i = 0; i < n; i++) S.quad(p(j, i + 1), p(j, i), p(j - 1, i), p(j - 1, i + 1), j === 1 ? 0xddd5c2 : APRON, M.FABRIC, true);
  const belt: V3[] = []; for (let i = 0; i <= 24; i++) { const a = (i / 24) * TAU; belt.push([cos(a) * (cos(a) > 0 ? 0.25 : 0.2), 0.05, sin(a) * 0.211]); } S.tube(belt, belt.map(() => 0.009), 6, 0xddd5c2, M.FABRIC);
});

// ------------------------------------------------------------------- hands --
/** What a hand is to do: this point of the hand (in the frame of the hand, of a right one) goes to that place, with the fingers and the palm facing so. */
export interface Goal { at: THREE.Vector3 | V3; of?: V3; tips: V3; palm: V3 }
/** Points of the hand. */
export const PINCH: V3 = [0.03, -0.142, -0.057], TIP: V3 = [0.043, -0.182, -0.012], PALM: V3 = [0.002, -0.066, -0.018], LAP: V3 = [0.004, -0.074, -0.03];
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), V = new THREE.Vector3(), V2 = new THREE.Vector3(), Q = new THREE.Quaternion(), MX = new THREE.Matrix4(), MF = new THREE.Matrix4(), MI = new THREE.Matrix4(), MA = new THREE.Matrix4(), MB = new THREE.Matrix4(), MC = new THREE.Matrix4(), ONE = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0);

/** The frame of a hand with its fingers along `tips` and its palm toward `palm`. */
export function turned(side: 0 | 1, tips: V3, palm: V3, o = new THREE.Quaternion()) { Y.set(...tips).normalize().negate(); Z.set(...palm).multiplyScalar(side ? 1 : -1); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); X.crossVectors(Y, Z); return o.setFromRotationMatrix(MX.makeBasis(X, Y, Z)); }

class Arm {
  /** Wrist, in the frame of the house, and how much of it counts: 0 swings along with the walk. */
  readonly p = new THREE.Vector3(); readonly q = new THREE.Quaternion(); k = 0; want = 0;
  readonly hand: Hand; readonly reach: Reach = { at: [0, 0, 0], palm: [0, 0, 0], tips: [0, 0, 0], wrist: true, k: 0 };
  /** Elbow turned outward. */
  elbow = 0;
  constructor(readonly side: 0 | 1, skin: number, cloth: number) { this.hand = new Hand(side, skin, cloth); }
  /** Where the wrist has to be for a goal. */
  solve(g: Goal, p: THREE.Vector3, q: THREE.Quaternion) { turned(this.side, g.tips, g.palm, q); const o = g.of ?? PALM; V.set(o[0], o[1], this.side ? -o[2] : o[2]).applyQuaternion(q); if (Array.isArray(g.at)) p.set(g.at[0], g.at[1], g.at[2]); else p.copy(g.at); return p.sub(V); }
}

export class Leopold {
  /** Everything of him but the trunk and the legs, which `people` draws. */
  readonly root = new THREE.Group();
  readonly person: Person; readonly body = new Body(); readonly arms: [Arm, Arm]; readonly napkin = new Napkin();
  x = 0; z = 0; yaw = -PI / 2;
  /** Bent over the table, turned to the left, both in radians. */
  lean = 0; twist = 0; private leanNow = 0; private twistNow = 0;
  /** What he looks at. Null: straight ahead. `tip` puts his head to one side. */
  look: THREE.Vector3 | null = null; tip = 0; brows = 0; shut = 0; talks = 0;
  private left = 0; private down = 0.1; private tipNow = 0; private browNow = 0; private lidNow = 0; private blink = 2; private t = 0; private wag = 0;
  private mover = new Mover(60); private lx = 0; private lz = 0; private began = false;
  private head = new THREE.Group(); private lid: THREE.Object3D; private stache: THREE.Object3D; private browR: THREE.Object3D; private browL: THREE.Object3D; private front: THREE.Object3D; private apron: THREE.Object3D;
  private lumps = [0, 1, 2, 3, 4].map(() => ({ at: new THREE.Vector3(), r: new THREE.Vector3(), q: new THREE.Quaternion() }));
  /** Where he walks to, and with which turn he ends. */
  private way: { x: number; z: number; yaw: number | null; v: number } | null = null;

  constructor(people: People, x: number, z: number, readonly y = 0) {
    this.x = x; this.z = z;
    this.person = people.add({ x, y, z, yaw: this.yaw, keen: true, phase: 0.3, folk: { skin: SKIN, hair: GRAY, top: SHIRT, low: 0x35343a, accent: VEST, wear: WEAR.own } });
    this.arms = [new Arm(0, SKIN, SHIRT), new Arm(1, SKIN, SHIRT)];
    this.lid = lids(); this.lid.position.set(EYE[0], EYE[1], 0); this.stache = stache(); this.browR = brow(1); this.browL = brow(-1);
    this.head.add(skull(), eyes(), this.lid, this.stache, this.browR, this.browL);
    this.front = front(); this.apron = apron();
    for (const o of [this.front, this.apron, this.head]) o.matrixAutoUpdate = false;
    this.root.add(this.head, this.front, this.apron, this.arms[0].hand.mesh, this.arms[1].hand.mesh, this.napkin.mesh);
    const [skullL, nose, neck, sr, sl] = this.lumps; skullL.r.set(0.133, 0.152, 0.121); nose.r.set(0.062, 0.042, 0.044); neck.r.set(0.12, 0.1, 0.11); sr.r.set(0.1, 0.09, 0.12); sl.r.copy(sr.r); this.napkin.lumps = this.lumps;
  }

  // -------------------------------------------------------------- doing --
  /** Bring a hand to a goal in so many seconds, over a small hill. Runs as a task: see `script.ts`. */
  *to(side: 0 | 1, g: Goal, seconds: number, o: { grip?: Hold | Grip; rate?: number; lift?: number; ease?: (k: number) => number } = {}): Generator<void, void, number> {
    const a = this.arms[side], p0 = new THREE.Vector3(), q0 = new THREE.Quaternion(), p1 = new THREE.Vector3(), q1 = new THREE.Quaternion(); this.take(side); p0.copy(a.p); q0.copy(a.q); a.solve(g, p1, q1); if (o.grip) a.hand.grip(o.grip, o.rate ?? 9);
    for (let t = 0; t < seconds;) { t += yield; const k = (o.ease ?? smooth)(clamp(t / seconds)); a.p.lerpVectors(p0, p1, k); a.p.y += (o.lift ?? 0) * sin(PI * clamp(t / seconds)); a.q.slerpQuaternions(q0, q1, k); }
  }
  /** Put a hand there at once: for whoever works out every picture. */
  set(side: 0 | 1, g: Goal) { const a = this.arms[side]; this.take(side); a.solve(g, a.p, a.q); }
  /** From now on the hand does what it is told. It begins where it is. */
  take(side: 0 | 1) { const a = this.arms[side]; if (a.want < 1 && a.k < 0.02) a.hand.wrist.decompose(a.p, a.q, V2); a.want = 1; }
  /** It hangs and swings again. */
  free(side: 0 | 1) { this.arms[side].want = 0; this.arms[side].hand.grip('rest', 5); }

  /** Walk there. */
  go(x: number, z: number, yaw: number | null = null, v = 0.95) { this.way = { x, z, yaw, v }; }
  get arrived() { return !this.way; }
  /** Stand there at once. */
  put(x: number, z: number, yaw: number) { this.x = x; this.z = z; this.yaw = yaw; this.way = null; this.began = false; for (const a of this.arms) { a.k = a.want = 0; a.hand.grip('rest'); a.hand.snap(); } this.lean = this.twist = this.leanNow = this.twistNow = 0; }

  // ------------------------------------------------------------- moving --
  update(dt: number) {
    this.t += dt; const { mover: O, body: b } = this, t = this.t;
    if (this.way && dt > 0) {
      const w = this.way, dx = w.x - this.x, dz = w.z - this.z, d = hypot(dx, dz), turn = (to: number, r: number) => { const e = atan2(sin(to - this.yaw), cos(to - this.yaw)); this.yaw += clamp(e, -r * dt, r * dt); return abs(e); };
      if (d > 0.02) { const off = turn(atan2(-dx, -dz), 4.2), v = min(w.v * clamp(1.4 - off), d / 0.22 + 0.06), s = min(d, v * dt); this.x += (dx / d) * s; this.z += (dz / d) * s; } else if (w.yaw === null || turn(w.yaw, 3.4) < 0.02) this.way = null;
    }
    const g = O.go; g.x = this.x; g.y = this.y; g.z = this.z; g.yaw = this.yaw; g.vx = dt > 0 && this.began ? (this.x - this.lx) / dt : 0; g.vz = dt > 0 && this.began ? (this.z - this.lz) / dt : 0; g.floor = null; g.style = 'heavy';
    if (!this.began) { O.reset(); this.began = true; } this.lx = this.x; this.lz = this.z;
    O.update(dt); b.copy(O.body);
    const soften = (a: number, to: number, r: number) => a + (to - a) * (1 - exp(-r * dt));
    this.leanNow = soften(this.leanNow, this.lean, 5); this.twistNow = soften(this.twistNow, this.twist, 5);
    const breath = 0.012 * sin(t * 1.5), L = this.leanNow; nudge(b, B.spine, -L * 0.52 + breath, this.twistNow * 0.4); nudge(b, B.chest, -L * 0.48 - breath * 0.6, this.twistNow * 0.6); b.solve();
    // From the frame of the figure into that of the house.
    MF.compose(V.set(this.x, this.y, this.z), Q.setFromAxisAngle(UP, this.yaw + PI / 2), ONE); MI.copy(MF).invert();
    let left = 0, down = 0.06; if (this.look) { V.copy(this.look).applyMatrix4(MI); const h = B.head * 3, dx = V.x - b.p[h], dy = V.y - b.p[h + 1] - 0.1, dz = V.z - b.p[h + 2]; left = clamp(atan2(-dz, dx), -1.3, 1.3); down = clamp(atan2(-dy, hypot(dx, dz)), -0.9, 0.95); }
    this.left = soften(this.left, left, 6.5); this.down = soften(this.down, down, 6.5); this.tipNow = soften(this.tipNow, this.tip, 5);
    turnHead(b, this.left, this.down + 0.012 * sin(t * 0.9) + 0.02 * this.wag * sin(t * 7.3), this.tipNow + 0.012 * sin(t * 0.67)); b.solve(B.collarR);
    for (const a of this.arms) {
      const s = a.side, H = s ? B.handL : B.handR; a.k += clamp((a.want - a.k), -dt * 3, dt * 6);
      if (a.k > 0.001) {
        const r = a.reach, at = r.at as V3; V.copy(a.p).applyMatrix4(MI).toArray(at); Q.setFromAxisAngle(UP, -(this.yaw + PI / 2)).multiply(a.q); V.set(0, -1, 0).applyQuaternion(Q).toArray(r.tips as V3); V.set(0, 0, s ? 1 : -1).applyQuaternion(Q).toArray(r.palm as V3); r.k = a.k * a.k * (3 - 2 * a.k); r.swivel = a.elbow; reach(b, s, r);
      }
      a.hand.update(dt); a.hand.place(this.joint(H, MA), this.joint(H - 1, MB), this.joint(H - 2, MC));
      if (a.want < 1 && a.k < 0.02) a.hand.wrist.decompose(a.p, a.q, V2);
    }
    this.person.x = this.x; this.person.z = this.z; this.person.yaw = this.yaw; (this.person.bones ??= { body: b }).body = b;
    // Face.
    this.wag = soften(this.wag, this.talks > 0 ? 1 : 0, 8); this.talks -= dt; if ((this.blink -= dt) < 0) this.blink = 1.8 + ((t * 7.7) % 3.1); const wink = this.blink < 0.13 ? 1 : 0;
    this.lidNow = soften(this.lidNow, max(this.shut, wink), 38); this.browNow = soften(this.browNow, this.brows, 9);
    this.joint(B.head, this.head.matrix); this.lid.rotation.z = 0.66 + 0.14 * this.browNow - 1.26 * this.lidNow; this.stache.position.set(0.108, 0.036 + 0.0034 * this.wag * (sin(t * 19) + sin(t * 12.7)), 0);
    this.browR.position.set(0.076, 0.127 + 0.013 * this.browNow, 0.037); this.browL.position.set(0.076, 0.127 + 0.013 * this.browNow, -0.037); this.browR.rotation.x = 0.36 + 0.1 * this.browNow; this.browL.rotation.x = -this.browR.rotation.x;
    this.joint(B.spine, this.front.matrix); this.joint(B.hips, this.apron.matrix); this.head.matrixWorldNeedsUpdate = this.front.matrixWorldNeedsUpdate = this.apron.matrixWorldNeedsUpdate = true;
    if (this.napkin.mesh.visible) {
      this.joint(B.head, MA); MA.decompose(V, Q, V2); const [k, n, c, r, l] = this.lumps; k.q.copy(Q); n.q.copy(Q); k.at.set(0.006, 0.082, 0).applyMatrix4(MA); n.at.set(0.106, 0.064, 0).applyMatrix4(MA); c.at.set(-0.02, -0.06, 0).applyMatrix4(MA);
      r.at.set(0, -0.01, 0).applyMatrix4(this.joint(B.upperR, MB)); l.at.set(0, -0.01, 0).applyMatrix4(this.joint(B.upperL, MB)); this.napkin.update(dt);
    }
  }
  /** The frame of a bone in the house. */
  joint(j: number, o: THREE.Matrix4) { return o.compose(V2.fromArray(this.body.p, j * 3), Q.fromArray(this.body.w, j * 4), ONE).premultiply(MF.compose(V.set(this.x, this.y, this.z), Q.setFromAxisAngle(UP, this.yaw + PI / 2), ONE)); }
  /** Where his eyes are. */
  eyes(o: THREE.Vector3) { return o.set(0.09, 0.1, 0).applyMatrix4(this.joint(B.head, MA)); }
}
