/** Hand-made moves out of whole poses, for everything that goes down to the ground or has to do with a thing: sitting, lying, push-ups, a chair, a rail.
 *
 *    const DOWN = flow([{ t: 0, p: (s) => {} }, { t: 0.5, p: (s) => { s.hip(-0.1, 0.6); s.p.lean = 0.5; } }, …], { back: 3, top: (t, b) => … });
 *
 *  Every key is a `Sketch` (modes.ts), filled from somebody who stands. The poses are worked out once. Between them each joint turns along a smooth way through all keys, so arms swing in
 *  curves and no elbow flips. A hand or a foot that is at the same place in two keys stays exactly there in between, whatever the body does above it.
 *  `hold` keeps a pose for so many seconds before the way goes on. With `back` the last key runs into that one again, for ever. */
import type { Motion } from './clips';
import { hand } from './cut';
import { Sketch } from './modes';
import { B, Body, N, type V3 } from './rig';
import { plant, pose } from './solve';

export interface Stage {
  t: number;
  p: (s: Sketch) => void;
  /** Seconds to stay like this. */
  hold?: number;
}
interface Pin { on: boolean; at: V3; q: Float32Array }
interface Still { t: number; of: number; hips: Float32Array; q: Float32Array; grip: [number, number]; point: [number, number]; rest: boolean; limbs: { at: V3; q: Float32Array }[] }
const LIMBS = [B.handR, B.handL, B.footR, B.footL], W = new Body();

export class Flow implements Motion {
  readonly loop: boolean; readonly length: number;
  readonly grips: [number, number] = [0.3, 0.3]; readonly points: [number, number] = [0, 0];
  private keys: Still[] | null = null; private pins: Pin[][] = [];
  private readonly times: { t: number; rest: boolean; of: number }[] = [];

  constructor(private stages: readonly Stage[], private o: { back?: number; top?: (t: number, b: Body) => void; /** `top` may move hands that the keys hold still. */ loose?: boolean } = {}) {
    this.loop = o.back !== undefined;
    let more = 0;
    stages.forEach((s, i) => { this.times.push({ t: s.t + more, rest: !!s.hold, of: i }); if (s.hold) { more += s.hold; this.times.push({ t: s.t + more, rest: true, of: i }); } });
    this.length = this.times[this.times.length - 1].t;
  }
  /** The time of a stage, with everything that is held before it. */
  at(stage: number) { return this.times.find((k) => k.of === stage)!.t; }

  private build(): Still[] {
    const S = new Sketch(), b = new Body(), made = this.stages.map((s) => {
      s.p(S.rest()); pose(b, S.p);
      return { hips: new Float32Array(b.hips), q: new Float32Array(b.q), grip: [...S.p.grip] as [number, number], point: [...S.p.point] as [number, number], limbs: LIMBS.map((l) => ({ at: [b.p[l * 3], b.p[l * 3 + 1], b.p[l * 3 + 2]] as V3, q: new Float32Array(b.w.subarray(l * 4, l * 4 + 4)) })) };
    });
    const K = this.times.map((k) => ({ t: k.t, rest: k.rest, of: k.of, ...made[k.of] }));
    this.pins = K.map((k, i) => { const n = K[i + 1]; return LIMBS.map((_, l) => { const a = k.limbs[l], c = n?.limbs[l], d = c ? Math.hypot(a.at[0] - c.at[0], a.at[1] - c.at[1], a.at[2] - c.at[2]) : 1; return { on: d < 0.012 && !(this.o.loose && l < 2 && n?.of === k.of), at: a.at, q: a.q }; }); }); // a pose that is only held needs no help, and a hand brought there again would lose the shoulders
    return (this.keys = K);
  }

  sample(t: number, out: Pick<Body, 'hips' | 'q'>) {
    const K = this.keys ?? this.build(), n = K.length, back = this.o.back === undefined ? -1 : this.times.findIndex((k) => k.of === this.o.back), b = W;
    let s = Math.max(0, t);
    if (back < 0) s = Math.min(s, this.length); else if (s >= this.length) { const a = K[back].t; s = a + ((s - a) % (this.length - a)); }
    let i = 0;
    while (i < n - 2 && s >= K[i + 1].t) i++;
    const a = K[i], c = K[i + 1], h = c.t - a.t || 1e-6, u = Math.min(1, (s - a.t) / h);
    // In a loop the last key is the one it goes back to, so the way before and after goes round.
    const p = i > 0 ? K[i - 1] : null, q = i < n - 2 ? K[i + 2] : back >= 0 ? K[back + 1] : null, hp = p ? a.t - p.t : 1, hq = i < n - 2 ? (q ? q.t - c.t : 1) : back >= 0 ? K[back + 1].t - K[back].t : 1;
    const u2 = u * u, u3 = u2 * u, c0 = 2 * u3 - 3 * u2 + 1, c1 = u3 - 2 * u2 + u, c2 = 3 * u2 - 2 * u3, c3 = u3 - u2, ka = p && !a.rest ? h / (h + hp) : 0, kc = q && !c.rest ? h / (h + hq) : 0;
    const way = (x: Float32Array, y: Float32Array, z: Float32Array | null, w: Float32Array | null, o: { [i: number]: number }, e: number, sz: number, sy: number, sw: number) => { const A = x[e], C = y[e] * sy, m = ka && z ? (C - z[e] * sz) * ka : 0, k = kc && w ? (w[e] * sw - A) * kc : 0; o[e] = c0 * A + c1 * m + c2 * C + c3 * k; };
    for (let e = 0; e < 3; e++) way(a.hips, c.hips, p?.hips ?? null, q?.hips ?? null, b.hips, e, 1, 1, 1);
    for (let j = 0; j < N * 4; j += 4) {
      const near = (z: Float32Array | undefined) => (z && a.q[j] * z[j] + a.q[j + 1] * z[j + 1] + a.q[j + 2] * z[j + 2] + a.q[j + 3] * z[j + 3] < 0 ? -1 : 1), sy = near(c.q), sz = near(p?.q), sw = near(q?.q);
      let l = 0;
      for (let e = j; e < j + 4; e++) { way(a.q, c.q, p?.q ?? null, q?.q ?? null, b.q, e, sz, sy, sw); l += b.q[e] * b.q[e]; }
      l = 1 / Math.sqrt(l || 1);
      for (let e = j; e < j + 4; e++) b.q[e] *= l;
    }
    b.solve();
    const P = this.pins[i];
    if (P[2].on) plant(b, 0, P[2].at, P[2].q); if (P[3].on) plant(b, 1, P[3].at, P[3].q);
    if (!this.o.loose) this.o.top?.(t, b);
    if (P[0].on) hand(b, 0, { at: P[0].at }); if (P[1].on) hand(b, 1, { at: P[1].at });
    if (this.o.loose) this.o.top?.(t, b);
    for (const e of [0, 1] as const) { this.grips[e] = a.grip[e] + (c.grip[e] - a.grip[e]) * c2; this.points[e] = a.point[e] + (c.point[e] - a.point[e]) * c2; }
    out.hips[0] = b.hips[0]; out.hips[1] = b.hips[1]; out.hips[2] = b.hips[2]; out.q.set(b.q);
  }
}
export const flow = (stages: readonly Stage[], o?: ConstructorParameters<typeof Flow>[1]) => new Flow(stages, o);
