import * as THREE from 'three';
import type { Game } from '../../game/game';
import { RAT } from '../exteriors/parks';
import { Flesh, METAL, PLAIN, CLOTH, SKIN, FUR, type V3 } from './flesh';
import { BRIDE, GROOM, LOOKS, SIZE } from './plot';
import { Body, BONES, rat, ry, rz, mul, type Pose } from './rat';
import { GLOW, Skin } from './skin';
import { at, DOWNWARD, during, ease, lerp, near, Track, UPWARD } from './walk';

const { sin, cos, max, min, PI } = Math;
/** Half a walnut on four buttons, a handle bent from a hairpin, and in it somebody new. */
function shell(S: Flesh, b: number, wheel: number) {
  S.base = 0; const on: [number, number, number] = [b, b, 0], R = (x: number, w: number, d: number) => ({ at: [x, 5.0 - d * 0.0, 0] as V3, w: 0, d: 0, u: [0, d, 0] as V3, v: [0, 0, w] as V3, on });
  S.loft([R(-3.4, 0.2, 0.2), R(-3.0, 1.3, 1.5), R(-1.8, 2.2, 2.4), R(0, 2.5, 2.7), R(1.8, 2.2, 2.4), R(3.0, 1.2, 1.4), R(3.5, 0.15, 0.2)], 12, (p) => (sin(p[0] * 3.1 + sin(p[2] * 2.2) * 1.4) > 0.5 ? 0x8a5f38 : 0xb0824f), PLAIN, { along: 'free', arc: [0.25, 0.75], both: true });
  S.ball([-0.3, 4.6, 0], [2.7, 0.7, 1.9], 9, 4, 0xf3efe4, CLOTH, on); S.ball([-1.5, 5.4, 0], [0.75, 0.7, 0.7], 8, 5, 0xc09070, FUR, on); S.ball([-0.75, 5.35, 0], [0.2, 0.18, 0.2], 6, 3, 0xe58f8a, SKIN, on); for (const s of [1, -1]) S.ball([-1.75, 6.05, s * 0.6], [0.14, 0.42, 0.40], 7, 4, 0xe0a095, SKIN, on);
  for (const s of [1, -1]) S.loft([{ at: [-2.8, 5.2, s * 1.3], w: 0.12, d: 0.12, on }, { at: [-4.6, 7.2, s * 1.2], w: 0.12, d: 0.12, on }, { at: [-5.4, 7.7, s * 0.9], w: 0.12, d: 0.12, on }], 5, 0x33363a, METAL); S.box([-5.4, 7.7, 0], [0.25, 0.25, 1.9], 0x33363a, METAL, on);
  [[-1.9, 1], [-1.9, -1], [1.9, 1], [1.9, -1]].forEach(([, s], i) => { const w: [number, number, number] = [wheel + i, wheel + i, 0], h = [0xc8453a, 0x3f7fb0, 0xd9b04a, 0x4f8a43][i]; S.loft([{ at: [0, 0, 0.16 * s], w: 0, d: 0, on: w }, { at: [0, 0, 0.16 * s], w: 0, d: 0, u: [1.2, 0, 0], v: [0, 1.2, 0], on: w }, { at: [0, 0, -0.16 * s], w: 0, d: 0, u: [1.2, 0, 0], v: [0, 1.2, 0], on: w }, { at: [0, 0, -0.16 * s], w: 0, d: 0, on: w }], 14, h, PLAIN, { along: 'free' }); for (const [x, y] of [[0.3, 0.3], [-0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]]) S.ball([x, y, 0.17 * s], [0.13, 0.13, 0.04], 5, 2, 0x1c1c1c, PLAIN, w); });
}

/** Some nights they are out for a walk, and nod to whoever they know. */
export class Pram {
  readonly root = new THREE.Group(); private K: Skin | null = null; private B: Body[] = []; private T: Track[] = []; private t = -1; private rest = 6; private y = 0;
  constructor(private g: Game) { this.root.name = 'wedding-pram'; }
  private build() {
    const S = new Flesh(); [GROOM, BRIDE].forEach((n, i) => rat(S, i * BONES, { ...LOOKS[n], wears: i ? ['flower', 'beads'] : ['bow'] })); shell(S, 2 * BONES, 2 * BONES + 1); this.K = new Skin(S, 2 * BONES + 5); this.root.add(this.K.mesh);
    this.B = [0, 1].map((i) => new Body(this.K!.table, i * BONES, SIZE[i])); this.y = this.g.world.surface(RAT[0], RAT[1]).y; this.root.position.set(RAT[0], this.y, RAT[1]);
    this.T = [-0.045, 0.045].map((q, i) => new Track(SIZE[i], [6.4, q], DOWNWARD, [{ t: 0, to: [[1.5, q], [0.5, q]], by: 15.5 }, { t: 24, to: [[0.36, q * 2.2], [0.3, q - 0.12], [0.42, q - 0.2 * (i ? -1 : 1)], [1.2, q], [6.4, q]], by: 47 }]));
  }
  get out() { return this.t >= 0; }
  update(dt: number, dist: number, may: boolean) {
    const g = this.g, P = g.player;
    if (this.t < 0) { this.root.visible = false; if (!may || dist > 24 || dist < 2.5 || (this.rest -= dt) > 0) return; if (!this.K) this.build(); this.t = 0; }
    this.t += dt; const t = this.t, K = this.K!; if (t > 47.3 || !may && dist > 30) { this.t = -1; this.rest = 90 + Math.random() * 120; this.root.visible = false; return; }
    this.root.visible = true; const poses: (Pose & { way: number })[] = [], level = (x: number, z: number) => g.world.surface(RAT[0] + x, RAT[1] + z).y - this.y + 0.004 + g.world.snow(RAT[0] + x, RAT[1] + z), nod = during(t, 17.4, 18.6, 0.35) + during(t, 19.2, 20.0, 0.25), px = P.x - RAT[0], pz = P.z - RAT[1];
    this.T.forEach((T, i) => { const p = T.pose(t); poses.push(p); p.y = level(p.x, p.z); const a = Math.atan2(-(pz - p.z), px - p.x), d = near(0, a - p.yaw, 1), k = during(t, 15.6, 23.4, 0.5); p.head = [lerp(p.head[0], 0.32, k) - 0.55 * nod, lerp(p.head[1], max(-1.2, min(1.2, d)), k), 0]; p.lean += 0.12 * nod; p.sniff = t * 6 + i; if ((t * 0.9 + i) % 2.7 < 0.13) p.eyes = 0.1; if (i === 0) p.paws = [{ c: [4.4, 7.6, 1.1] }, { c: [4.4, 7.6, -0.3] }]; else p.paws = [{ c: [2.4, 7.2, 1.0] }, { c: [1.4, 8.4, -3.2] }]; this.B[i].put(p); });
    const p = poses[0], k = 0.01, x = p.x + cos(p.yaw) * 0.105 + sin(p.yaw) * 0.004, z = p.z - sin(p.yaw) * 0.105 + cos(p.yaw) * 0.004, y = level(x, z), rock = 0.05 * sin(t * 4) * during(t, 15.5, 23.5), R = mul(ry(p.yaw), rz(rock)); K.thing(2 * BONES, R, x, y, z, k);
    [[-1.9, 1], [-1.9, -1], [1.9, 1], [1.9, -1]].forEach(([u, s], i) => { const v = s * 1.7; K.thing(2 * BONES + 1 + i, mul(ry(p.yaw), rz(-((p.way * 2 * 0.05) / 0.012))), x + (cos(p.yaw) * u + sin(p.yaw) * v) * k, y + 0.012, z + (-sin(p.yaw) * u + cos(p.yaw) * v) * k); });
    GLOW.uDim.value = 1; GLOW.uCold.value = 0.32; K.flush(); void ease; void UPWARD; void PI;
  }
  dispose() { this.K?.tex.dispose(); this.K = null; this.t = -1; }
}
