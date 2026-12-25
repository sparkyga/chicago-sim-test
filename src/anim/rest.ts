import { Sketch, drift } from './modes';
import type { V3 } from './rig';
import { ANKLE, type Pose } from './solve';

/** Somebody who sits and stays. Nobody holds one pose for minutes: they lean on their knees, fold their arms, cross a leg, put their hands beside them, stretch their legs, and now and then their back.
 *  The order is another one each time, hands, trunk and feet each go at their own moment, and what the eyes are asked to look at comes first. */

const { sin, max, min, random, PI } = Math;
const soft = (a: number, b: number, v: number) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
const away = (o: V3, a: V3, b: V3, k: number) => { for (let i = 0; i < 3; i++) o[i] = mix(a[i], b[i], k); return o; };

/** How much one can do on a seat: `still` only breathes and shifts, because the hands or feet belong somewhere; `tight` has knees against the row in front; `free` has room. */
export type Room = 'still' | 'tight' | 'free';
/** A way to sit: `z` is 1, or -1 for its mirror image; `x` and `y` are where the hips are. */
type Way = (s: Sketch, x: number, y: number, z: 1 | -1) => void;
const both = (z: 1 | -1, f: (i: 0 | 1, k: 1 | -1, first: boolean) => void) => { for (const i of [0, 1] as const) f(i, i ? -1 : 1, (z > 0) === !i); };

/** Elbows on the knees, one hand in the other. */
const knees: Way = (s, x, y, z) => { const p = s.p; p.lean = 0.6; p.hips[1] = 0.12; both(z, (i, k, a) => { s.hand(i, x + (a ? 0.47 : 0.44), y + (a ? 0.155 : 0.13), k * (a ? 0.03 : 0.045)).bend(i, -0.2, -1, 0.5 * k).tips(i, 0.75, -0.4, -0.6 * k).palm(i, -0.35, a ? -0.6 : 0.5, -0.7 * k).foot(i, x + (a ? 0.4 : 0.33), ANKLE, k * 0.16, 0, 0.18); p.grip[i] = 0.45; }); };
/** Arms folded, ankles crossed. */
const folded: Way = (s, x, y, z) => {
  const p = s.p; p.lean = -0.1;
  both(z, (i, k, a) => { s.hand(i, x + (a ? 0.205 : 0.18), y + (a ? 0.215 : 0.18), k * (a ? -0.075 : -0.085)).bend(i, 0.15, -1, 0.62 * k).tips(i, a ? -0.25 : -0.35, a ? 0.28 : -0.12, -k).palm(i, -1, a ? -0.1 : 0.1, 0.2 * k).foot(i, x + (a ? 0.5 : 0.46), ANKLE + (a ? 0.045 : 0), k * (a ? -0.02 : 0.03), a ? 0.3 : 0.1, 0.1); p.knee[i] = 0.25; p.grip[i] = a ? 0.15 : 0.3; p.shrug[i][1] = 0.16; });
};
/** One leg over the other, the hands on that knee. */
const over: Way = (s, x, y, z) => { const p = s.p; p.lean = -0.04; p.hips[2] = 0.05 * z; both(z, (i, k, a) => { if (a) { s.foot(i, x + 0.52, max(ANKLE + 0.06, y - 0.3), k * -0.11, 0.2, -0.1); p.knee[i] = -0.35; } else s.foot(i, x + 0.37, ANKLE, k * 0.09, 0, 0.08); s.hand(i, x + (a ? 0.33 : 0.27), y + (a ? 0.135 : 0.15), k * (a ? 0.04 : -0.005)).bend(i, -0.7, -0.6, 0.7 * k).palm(i, 0, -1, -0.1 * k).tips(i, 0.75, -0.05, -0.65 * k); p.grip[i] = 0.3; }); };
/** Hands beside one on the edge of the seat, shoulders up. */
const beside: Way = (s, x, y, z) => { const p = s.p; p.lean = 0.1; both(z, (i, k, a) => { s.hand(i, x + 0.13, y - 0.035, k * 0.275).bend(i, -1, 0, 0.45 * k).palm(i, 0, -1, 0).tips(i, 0.95, -0.35, 0.15 * k).foot(i, x + (a ? 0.3 : 0.36), ANKLE + (a ? 0.02 : 0), k * 0.1, a ? -0.25 : 0, 0.05); p.grip[i] = 0.35; p.shrug[i][0] = 0.12; }); };
/** Far down in the seat, legs long, hands on the belly. */
const long: Way = (s, x, y, z) => { const p = s.p; s.hip(x + 0.07, y - 0.012); p.lean = -0.3; p.hips[1] = -0.08; both(z, (i, k, a) => { s.hand(i, x + 0.165, y + (a ? 0.14 : 0.115), k * (a ? 0.035 : 0.02)).bend(i, -0.6, -0.5, 0.8 * k).palm(i, -0.75, -0.65, 0).tips(i, 0.3, -0.1, -0.95 * k).foot(i, x + (a ? 0.76 : 0.7), ANKLE + 0.012, k * (a ? 0.1 : 0.13), 0.42, 0.22); p.grip[i] = 0.25; }); };
const FREE: readonly Way[] = [knees, folded, over, beside, long], TIGHT: readonly Way[] = [knees, folded, beside];

/** Small things in between, with both hands: how long they take, and what they do at the part `u` of it, `k` strong. */
interface Bit { long: number; do(p: Required<Pose>, u: number, k: number, x: number, y: number): void }
const BITS: readonly Bit[] = [
  // Palms along the thighs and back.
  { long: 1.9, do(p, u, k) { const d = 0.085 * (0.5 - 0.5 * Math.cos(u * PI * 4)) * k; for (const h of p.hands) h[0] += d; p.lean += d * 1.3; } },
  // The neck, to one side and the other.
  { long: 2.6, do(p, u, k) { p.tilt += 0.3 * sin(u * PI * 2) * k; p.look += 0.12 * k; p.shrug[u < 0.5 ? 1 : 0][0] += 0.08 * k; } },
  // A long back: chest out, shoulders behind.
  { long: 2.4, do(p, _u, k) { p.lean -= 0.1 * k; p.chest[1] -= 0.16 * k; p.look -= 0.22 * k; p.shrug[0][0] += 0.1 * k; p.shrug[1][0] += 0.1 * k; p.shrug[0][1] -= 0.12 * k; p.shrug[1][1] -= 0.12 * k; } },
  // Both arms up over the head.
  { long: 3.8, do(p, u, k, x, y) { const q = soft(0.02, 0.4, u) * (1 - soft(0.58, 0.98, u)); p.lean -= 0.1 * q; p.chest[1] -= 0.12 * q; p.look -= 0.28 * q; for (const i of [0, 1] as const) { const z = i ? -1 : 1, h = p.hands[i], out = sin(q * PI); h[0] = mix(h[0], x + 0.02, q) + 0.22 * out; h[1] = mix(h[1], y + 0.97, q); h[2] = mix(h[2], z * 0.1, q) + z * 0.1 * out; away(p.palm[i]!, p.palm[i]!, UP, q); p.tips[i]![1] += 0.7 * out; p.tips[i]![2] -= z * 0.35 * q; p.bend[i]![2] += z * 0.8 * q; p.shrug[i][0] += 0.22 * q; } void k; } },
];
const UP: V3 = [0.05, 1, 0];

export class Rest {
  /** From where, to where, and in between. */
  private a = new Sketch(); private b = new Sketch(); private readonly s = new Sketch(); private way = -1; 
  private t = 0; private next = 7 + 7 * random(); private u = 1; private span = 1.1; private bit: Bit | null = null; private bt = 0; private due = 3 + 4 * random();
  private face = 0; private look = 0; private wait = 1; private toFace = 0; private toLook = 0; private readonly seed = random(); private born = true;

  /** Over to another way to sit; -1 is the one they sat down in. */
  take(w: number, z: 1 | -1, base: Pose, ways = FREE) {
    const o = this.a, [x, y] = base.hip; this.a = this.b; this.b = o; this.way = w; this.u = 0; this.span = 1 + 0.5 * random(); this.next = this.t + 9 + 13 * random();
    into(o, base); if (w < 0) { this.ease(o, ways === FREE ? 1 : 0.55); this.due = this.t + 2.5 + 3.5 * random(); return; }
    o.rest().hip(x, y); o.p.lean = 0; ways[w](o, x, y, z);
  }
  /** Nobody sits like for a photograph, back straight and both feet in line: a little lower, one foot ahead, the knees apart. */
  private ease(o: Sketch, k: number) { const p = o.p, a = this.seed < 0.5 ? 0 : 1; p.lean -= 0.08 * k; p.hips[1] -= 0.06 * k; p.chest[1] += 0.08 * k; p.feet[a][0] += 0.11 * k; p.feet[1 - a][0] -= 0.06 * k; p.feet[0][2] += 0.035 * k; p.feet[1][2] -= 0.035 * k; p.out[0] += 0.12 * k; p.out[1] += 0.12 * k; p.toe[1 - a] -= 0.12 * k; p.feet[1 - a][1] += 0.008 * k; }
  /** One of the small things. */
  little(n: number) { this.bit = BITS[n]; this.bt = 0; }

  /** The pose for this frame. `base` is how somebody sits down there; `asked` where the player looks, or null while the figure may look around by itself. `calm` keeps the head where it is, for whoever looks through these eyes. */
  pose(dt: number, base: Pose, room: Room, asked: { face: number; look: number } | null = null, calm = false): Pose {
    const s = this.s, p = s.p; this.t += dt;
    if (this.born) { this.born = false; into(this.b, base); into(this.a, base); if (room !== 'still' && !calm) { this.ease(this.b, room === 'free' ? 1 : 0.55); this.u = 0; this.span = 1.3; } } // down first, and then comfortable
    if (room === 'still') into(s, base, true);
    else {
      const [x, y] = base.hip, ways = room === 'free' ? FREE : TIGHT;
      if (calm) this.bit = null;
      if ((calm ? this.way >= 0 : this.t > this.next) && this.u >= 1 && !this.bit) {
        const n = this.way; let w = calm || (n >= 0 && random() < 0.3) ? -1 : Math.floor(random() * ways.length); if (w === n) w = (w + 1) % ways.length; // every third time back to where they began
        this.take(w, random() < 0.5 ? 1 : -1, base, ways);
      }
      this.u = min(1, this.u + dt / this.span); if (this.u < 1) go(p, this.a.p, this.b.p, this.u); else same(p, this.b.p);
      // The small things need hands that lie on the thighs.
      if (!calm && !this.bit && this.way < 0 && this.u >= 1 && this.t > this.due) this.little(Math.floor(random() * BITS.length));
      if (this.bit) { const B = this.bit, u = (this.bt += dt) / B.long; if (u >= 1) { this.bit = null; this.due = this.t + 7 + 11 * random(); this.next = max(this.next, this.t + 1.5); } else B.do(p, u, soft(0, 0.25, u) * (1 - soft(0.72, 1, u)), x, y); }
    }
    // Never quite still: the weight goes from one side to the other, the trunk follows late.
    const w = drift(this.t * 0.62, this.seed), v = drift(this.t * 0.62 - 0.5, this.seed);
    p.hip[2] += 0.012 * w; p.hips[2] -= 0.028 * w; p.chest[2] += 0.03 * v; p.lean += 0.014 * drift(this.t * 0.8, this.seed + 0.4); p.twist += 0.03 * v; p.tilt += 0.03 * drift(this.t * 0.5, this.seed + 0.7);
    // The eyes rest on something for a while and go on to the next, quickly. The chest comes along a little when it is far aside.
    if (asked) { this.toFace = asked.face; this.toLook = asked.look; this.wait = 1.5; } else if ((this.wait -= dt) < 0) { this.wait = 1.4 + 4.5 * random() * random() + 0.6; const far = random(); this.toFace = (random() < 0.5 ? -1 : 1) * (far < 0.35 ? 0.1 * random() : far < 0.8 ? 0.2 + 0.35 * random() : 0.6 + 0.35 * random()); this.toLook = -0.08 + 0.38 * random() * random(); }
    const e = 1 - Math.exp(-(asked ? 14 : 7) * dt), own = p.lean * 0.35; this.face += (this.toFace - this.face) * e; this.look += (this.toLook - this.look) * e;
    p.face = this.face; p.look = this.look - own; p.twist += 0.12 * this.face;
    p.seat = true;
    return p;
  }
}

/** Fill a sketch with a pose. Every wish for hands is there, so that nothing has to be faded when the next pose has it and this one has not; `bare` leaves them as they are. */
function into(o: Sketch, q: Pose, bare = false) {
  const p = o.rest().p, two = (a: [number, number], b?: readonly number[]) => { if (b) { a[0] = b[0]; a[1] = b[1]; } };
  o.hip(q.hip[0], q.hip[1], q.hip[2]); p.lean = q.lean; p.twist = q.twist ?? 0; p.tilt = q.tilt ?? 0; p.look = q.look ?? 0; p.face = q.face ?? 0;
  for (const [a, b] of [[p.hips, q.hips], [p.spine, q.spine], [p.chest, q.chest]] as const) if (b) for (let i = 0; i < 3; i++) a[i] = b[i];
  two(p.toe, q.toe); two(p.out, q.out); two(p.edge, q.edge); two(p.knee, q.knee); two(p.elbow, q.elbow); two(p.point, q.point); two(p.thumb, q.thumb); two(p.hold, q.hold); two(p.shrug[0], q.shrug?.[0]); two(p.shrug[1], q.shrug?.[1]);
  for (const i of [0, 1] as const) {
    const h = q.hands[i], f = q.feet[i], z = i ? -1 : 1; o.hand(i, h[0], h[1], h[2]); s3(p.feet[i], f);
    const B = q.bar?.[i], P = q.palm?.[i], T = q.tips?.[i], E = q.bend?.[i];
    if (E) o.bend(i, E[0], E[1], E[2]); else if (!B && !bare) o.bend(i, -1, -0.3, 0.6 * z);
    if (B) o.bar(i, B[0], B[1], B[2]); else { if (P) o.palm(i, P[0], P[1], P[2]); else if (!bare) o.palm(i, 0, -1, 0); if (T) o.tips(i, T[0], T[1], T[2]); else if (!bare) o.tips(i, 1, -0.12, -0.12 * z); }
    p.grip[i] = q.grip?.[i] ?? (B ? 0.92 : P || !bare ? 0.08 : 0.27);
  }
}
const s3 = (a: V3, b: readonly number[]) => { a[0] = b[0]; a[1] = b[1]; a[2] = b[2]; };

/** From one way to sit to the next: the trunk first, then a hand, the other one, a foot, the other one. A foot that goes somewhere is lifted, a hand too. */
function go(o: Required<Pose>, a: Required<Pose>, b: Required<Pose>, u: number) {
  const k = soft(0, 0.75, u);
  away(o.hip, a.hip, b.hip, k); o.lean = mix(a.lean, b.lean, k); o.twist = mix(a.twist, b.twist, k); o.tilt = mix(a.tilt, b.tilt, k);
  away(o.hips, a.hips, b.hips, k); away(o.spine, a.spine, b.spine, k); away(o.chest, a.chest, b.chest, k);
  for (const i of [0, 1] as const) {
    const h = soft(i ? 0.18 : 0.06, i ? 0.92 : 0.78, u), f = soft(i ? 0.42 : 0.2, i ? 1 : 0.76, u), A = a.feet[i], B = b.feet[i], d = min(1, 7 * (Math.abs(A[0] - B[0]) + Math.abs(A[2] - B[2])));
    away(o.hands[i], a.hands[i], b.hands[i], h); o.hands[i][1] += 0.045 * sin(PI * h); o.hands[i][0] += 0.03 * sin(PI * h);
    away(o.feet[i], A, B, f); o.feet[i][1] += 0.05 * d * sin(PI * f); o.toe[i] = mix(a.toe[i], b.toe[i], f) - 0.2 * d * sin(PI * f); o.out[i] = mix(a.out[i], b.out[i], f); o.edge[i] = mix(a.edge[i], b.edge[i], f); o.knee[i] = mix(a.knee[i], b.knee[i], f);
    o.elbow[i] = mix(a.elbow[i], b.elbow[i], h); o.grip[i] = mix(a.grip[i], b.grip[i], h); o.point[i] = mix(a.point[i], b.point[i], h); o.thumb[i] = mix(a.thumb[i], b.thumb[i], h); o.hold[i] = b.hold[i];
    for (const q of [0, 1] as const) o.shrug[i][q] = mix(a.shrug[i][q], b.shrug[i][q], h);
    for (const w of WISHES) { const p = a[w][i], q = b[w][i]; if (!p || !q) { o[w][i] = q ?? null; continue; } away((o[w][i] = KEEP[w][i]), p, q, h); }
  }
}
/** Nothing is on its way: the same pose again. */
function same(o: Required<Pose>, b: Required<Pose>) {
  s3(o.hip, b.hip); o.lean = b.lean; o.twist = b.twist; o.tilt = b.tilt; s3(o.hips, b.hips); s3(o.spine, b.spine); s3(o.chest, b.chest);
  for (const i of [0, 1] as const) {
    s3(o.hands[i], b.hands[i]); s3(o.feet[i], b.feet[i]); o.toe[i] = b.toe[i]; o.out[i] = b.out[i]; o.edge[i] = b.edge[i]; o.knee[i] = b.knee[i]; o.elbow[i] = b.elbow[i]; o.grip[i] = b.grip[i]; o.point[i] = b.point[i]; o.thumb[i] = b.thumb[i]; o.hold[i] = b.hold[i]; o.shrug[i][0] = b.shrug[i][0]; o.shrug[i][1] = b.shrug[i][1];
    for (const w of WISHES) { const q = b[w][i]; if (q) s3((o[w][i] = KEEP[w][i]) as V3, q); else o[w][i] = null; }
  }
}
const WISHES = ['bend', 'palm', 'tips', 'bar'] as const;
const KEEP = { bend: [[0, 0, 0], [0, 0, 0]] as V3[], palm: [[0, 0, 0], [0, 0, 0]] as V3[], tips: [[0, 0, 0], [0, 0, 0]] as V3[], bar: [[0, 0, 0], [0, 0, 0]] as V3[] };
