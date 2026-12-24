/** The one skeleton that every human figure in the game uses: the player, passers-by, ballplayers, locals.
 *
 *  Figure space: +x forward, +y up, +z to the figure's right, metres, feet on y = 0. (In the world a figure is turned by yaw + 90°.)
 *  Rest pose: standing straight, legs straight, arms hanging, palms to the thighs, toes forward. In rest every bone is unturned, so its axes
 *  are the figure's axes. A bone turns about its own start. Quaternions are x, y, z, w and are relative to the parent.
 *
 *  Signs, for a turn of `a` about one axis:
 *    z  +a: arms and thighs swing FORWARD, the trunk and head lean BACK (forward lean is -a), a shin bends the WRONG way (knee flexion is -a),
 *           an elbow bends (+a brings the hand up in front), toes go UP (+a dorsiflexion)
 *    y  +a: turn to the LEFT, like the player's yaw
 *    x  +a: the top of the trunk or head tips toward +z, to the RIGHT; a hanging right arm swings toward the body, a left arm away from it
 *  Mirroring left and right turns (x, y, z, w) into (-x, -y, z, w) and swaps the bones of the two sides. */
export type V3 = [number, number, number];

export const BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'collarR', 'upperR', 'foreR', 'handR', 'collarL', 'upperL', 'foreL', 'handL', 'thighR', 'shinR', 'footR', 'toeR', 'thighL', 'shinL', 'footL', 'toeL'] as const;
export type Bone = (typeof BONES)[number];
/** Number of a bone, as in `B.handR`. */
export const B = Object.fromEntries(BONES.map((b, i) => [b, i])) as Record<Bone, number>;
export const N = BONES.length;
/** Parents come before their children. */
export const PARENT: readonly number[] = [-1, 0, 1, 2, 3, 2, 5, 6, 7, 2, 9, 10, 11, 0, 13, 14, 15, 0, 17, 18, 19];
/** The same bone on the other side. */
export const TWIN: readonly number[] = BONES.map((b) => { const o = /[RL]$/.test(b) ? b.slice(0, -1) + (b.endsWith('R') ? 'L' : 'R') : b; return BONES.indexOf(o as Bone); });

/** Lengths. The figure is 1.76 m tall with its hair. */
export const LEG = { thigh: 0.43, shin: 0.42, ankle: 0.075, half: 0.085 }, ARM = { upper: 0.27, fore: 0.25, half: 0.19 };
/** Height of the hips with straight legs. */
export const TALL = LEG.thigh + LEG.shin + LEG.ankle;

const side = (s: number): V3[] => [[0, 0.17, 0.03 * s], [0, 0, (ARM.half - 0.03) * s], [0, -ARM.upper, 0], [0, -ARM.fore, 0]];
const leg = (s: number): V3[] => [[0, 0, LEG.half * s], [0, -LEG.thigh, 0], [0, -LEG.shin, 0], [0.115, -0.045, 0]];
/** Where each bone starts, from the start of its parent. The hips from the ground. */
export const REST: readonly V3[] = [[0, TALL, 0], [0, 0.1, 0], [0, 0.15, 0], [0, 0.22, 0], [0.008, 0.08, 0], ...side(1), ...side(-1), ...leg(1), ...leg(-1)];

/** One figure: how its bones are turned, and where that puts them. */
export class Body {
  /** Where the hips are, in figure space. */
  readonly hips = new Float32Array(REST[0]);
  /** Turns relative to the parent, four numbers a bone. */
  readonly q = new Float32Array(N * 4);
  /** Turns in figure space, filled by `solve`. */
  readonly w = new Float32Array(N * 4);
  /** Starts of the bones in figure space, filled by `solve`. */
  readonly p = new Float32Array(N * 3);

  constructor() { this.rest(); }
  rest() { this.hips.set(REST[0]); this.q.fill(0); for (let i = 3; i < N * 4; i += 4) this.q[i] = 1; this.solve(); }
  copy(b: Body) { this.hips.set(b.hips); this.q.set(b.q); this.w.set(b.w); this.p.set(b.p); return this; }

  /** Work out places and turns in figure space, from bone `from` on. */
  solve(from = 0) {
    const { q, w, p, hips } = this;
    for (let i = from; i < N; i++) {
      const a = i * 4, o = i * 3, P = PARENT[i];
      if (P < 0) { p[o] = hips[0]; p[o + 1] = hips[1]; p[o + 2] = hips[2]; w[a] = q[a]; w[a + 1] = q[a + 1]; w[a + 2] = q[a + 2]; w[a + 3] = q[a + 3]; continue; }
      const c = P * 4, X = w[c], Y = w[c + 1], Z = w[c + 2], W = w[c + 3], x = q[a], y = q[a + 1], z = q[a + 2], v = q[a + 3], r = REST[i], rx = r[0], ry = r[1], rz = r[2]; // not [rx, ry, rz] = …: that makes an iterator, for every bone of everybody in every picture
      w[a] = W * x + X * v + Y * z - Z * y; w[a + 1] = W * y - X * z + Y * v + Z * x; w[a + 2] = W * z + X * y - Y * x + Z * v; w[a + 3] = W * v - X * x - Y * y - Z * z;
      const tx = 2 * (Y * rz - Z * ry), ty = 2 * (Z * rx - X * rz), tz = 2 * (X * ry - Y * rx);
      p[o] = p[P * 3] + rx + W * tx + Y * tz - Z * ty; p[o + 1] = p[P * 3 + 1] + ry + W * ty + Z * tx - X * tz; p[o + 2] = p[P * 3 + 2] + rz + W * tz + X * ty - Y * tx;
    }
    return this;
  }

  /** Swap left and right. */
  mirror() {
    const { q, hips } = this;
    hips[2] = -hips[2];
    for (let i = 0; i < N; i++) {
      const j = TWIN[i];
      if (j < i) continue;
      for (let k = 0; k < 4; k++) { const s = k < 2 ? -1 : 1, a = q[i * 4 + k], b = q[j * 4 + k]; q[i * 4 + k] = s * b; q[j * 4 + k] = s * a; }
    }
    return this.solve();
  }
}
