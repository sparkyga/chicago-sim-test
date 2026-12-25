import * as THREE from 'three';
import { drift, type Sketch } from '../../anim/modes';
import { B, Body, LEG, type V3 } from '../../anim/rig';
import { trunk } from '../../anim/solve';
import type { Model } from '../models';
import type { Drive, Vehicle } from '../vehicles';
import { clamp, Feel, lag, mix, soft, Spring } from './feel';
import type { Plan } from './transit';

const { sin, cos, min, max, abs, sqrt, hypot, atan2, PI } = Math;

/** Height of the ground at a place of the world, not higher than `most`. */
export type Ground = (x: number, z: number, most: number) => number;

/** Where somebody sits, in the world: the vehicle, or its body on the springs. Places in it are ahead, up, to the right. */
export class Frame {
  readonly p = new THREE.Vector3(); readonly q = new THREE.Quaternion();
  /** The way up of the world, seen from in here. */
  readonly up: V3 = [0, 1, 0];
  take(o: THREE.Object3D) { this.p.copy(o.position); this.q.copy(o.quaternion); return this.lift(); }
  /** What hangs in something that has been taken over already. */
  inner(o: THREE.Object3D) { this.p.add(V.copy(o.position).applyQuaternion(this.q)); this.q.multiply(o.quaternion); return this.lift(); }
  lift() { V.set(0, 1, 0).applyQuaternion(Q.copy(this.q).conjugate()); this.up[0] = V.x; this.up[1] = V.y; this.up[2] = V.z; return this; }
  /** From the world into the frame, and back. */
  into(x: number, y: number, z: number, o: V3): V3 { V.set(x, y, z).sub(this.p).applyQuaternion(Q.copy(this.q).conjugate()); o[0] = V.x; o[1] = V.y; o[2] = V.z; return o; }
  from(x: number, y: number, z: number, o: V3): V3 { V.set(x, y, z).applyQuaternion(this.q).add(this.p); o[0] = V.x; o[1] = V.y; o[2] = V.z; return o; }
}
const V = new THREE.Vector3(), Q = new THREE.Quaternion(), W: V3 = [0, 0, 0], T: V3 = [0, 0, 0];

/** What the player looks at, seen from the vehicle: to the left and down, and how much that counts against what the ride asks for. */
export const EYES = { left: 0, down: 0, k: 0 };

/** A foot whose sole rests with its ball on a point: where the ankle is. Toes up is positive. */
export function ball(o: V3, x: number, y: number, z: number, toe: number) { const c = cos(toe), s = sin(toe); o[0] = x - 0.112 * c - 0.088 * s; o[1] = y - 0.112 * s + 0.088 * c; o[2] = z; return o; }

/** A foot that has its place on the vehicle, and may be put down on the ground or taken up again. On the ground it stays where it is in the world while the vehicle moves under the rider;
 *  if that gets too far, it takes a step. */
export class Leg {
  /** Ankle in the frame of the rider, toes up, turned outward, onto the outer edge. */
  readonly at: V3 = [0, 0, 0]; toe = 0; out = 0; edge = 0;
  /** Height of the ground under it in the frame, while it is down there. */
  floor: number | null = null;
  /** Wanted on the ground, and standing there now: 0 to 1 for how far it is down. */
  down = false; low = 0; planted = false;
  /** How far it may be left behind or be ahead before it takes a step, and how long a step takes. */
  back = -0.42; ahead = 0.42; pace = 0.24;
  private readonly from: V3 = [0, 0, 0]; private u = 1; private time = 0.3; private toe0 = 0; private out0 = 0; private edge0 = 0; private high = 0.05; private wide = 0;
  /** Ball of the foot on the ground of the world, and how the foot is turned there. */
  private X = 0; private Y = 0; private Z = 0; private a = 0; private fresh = true;

  constructor(readonly side: 0 | 1) {}

  /** Put it somewhere at once. */
  reset(down: boolean) { this.down = down; this.fresh = true; this.u = 1; this.planted = false; this.low = down ? 1 : 0; }
  /** Send it down to the ground or up to its place, in so many seconds. `high` is how far it is lifted on the way, `wide` how far it swings out around what is between. */
  send(down: boolean, seconds: number, high = 0.06, wide = 0.06) { if (down === this.down) return; this.down = down; this.go(seconds, high, wide); }
  private go(seconds: number, high: number, wide: number) { for (let i = 0; i < 3; i++) this.from[i] = this.at[i]; this.toe0 = this.toe; this.out0 = this.out; this.edge0 = this.edge; this.time = seconds; this.high = high; this.wide = wide; this.u = 0; this.planted = false; }
  /** On its way? */
  get moving() { return this.u < 1; }

  /** `ride`: the place on the vehicle now, with toes and turn. `x`, `z`: where on the ground it likes to stand, in the frame. `v` is how fast the vehicle goes ahead. */
  update(dt: number, F: Frame, ground: Ground, ride: V3, toe: number, out: number, x: number, z: number, turn: number, v: number) {
    const s = this.side ? -1 : 1;
    if (this.fresh) { this.fresh = false; if (!this.down) { this.at[0] = ride[0]; this.at[1] = ride[1]; this.at[2] = ride[2]; this.toe = toe; this.out = out; } else this.plant(F, ground, x, z, turn, 0); }
    if (this.down && this.planted) { // standing; a step when the vehicle has gone too far
      const b = F.into(this.X, this.Y, this.Z, T), dx = b[0] - 0.115 - x;
      if (dx < this.back || dx > this.ahead || b[1] < -0.22 || b[1] > 0.3) this.go(this.pace, 0.05, 0.02);
    }
    this.u = min(1, this.u + dt / this.time);
    const u = this.u, k = u * u * (3 - 2 * u);
    if (this.down) {
      if (!this.planted) this.plant(F, ground, x, z, turn, abs(v) > 0.25 ? clamp(v * 0.16, -0.3, 0.32) : 0); // ahead of where it is wanted, because the ground runs away under it
      if (u >= 1) this.planted = true;
      this.stand(F, x);
    } else { W[0] = ride[0]; W[1] = ride[1]; W[2] = ride[2]; GOAL.toe = toe; GOAL.out = out; GOAL.edge = 0; this.floor = null; }
    if (u < 1) {
      const e = sin(PI * u), f = this.from;
      for (let i = 0; i < 3; i++) this.at[i] = f[i] + (W[i] - f[i]) * k;
      this.at[1] += this.high * e; this.at[2] += s * this.wide * e;
      this.toe = mix(this.toe0, GOAL.toe, k) - 0.25 * e * (this.high > 0.03 ? 1 : 0); this.out = mix(this.out0, GOAL.out, k); this.edge = mix(this.edge0, GOAL.edge, k);
    } else { this.at[0] = W[0]; this.at[1] = W[1]; this.at[2] = W[2]; this.toe = GOAL.toe; this.out = GOAL.out; this.edge = GOAL.edge; }
    this.low = this.down ? k : 1 - k;
  }
  /** Choose the place on the ground. */
  private plant(F: Frame, ground: Ground, x: number, z: number, turn: number, lead: number) {
    F.from(x + 0.115 + lead, 0, z, T);
    this.X = T[0]; this.Z = T[2]; this.Y = ground(T[0], T[2], F.p.y + 0.5); this.a = turn;
    if (abs(this.Y - F.p.y) > 0.3) this.Y = F.p.y; // no ground there: as if it were level
  }
  /** Where the ankle is over the ball that stands: the heel comes up when the leg is left behind. */
  private stand(F: Frame, x: number) {
    const s = this.side ? -1 : 1, b = F.into(this.X, this.Y, this.Z, T), U = F.up, flat = -atan2(U[0], U[1]), heel = 0.75 * soft(0.12, 0.4, x - (b[0] - 0.115)), toe = flat - heel, c = cos(toe), n = sin(toe);
    if (b[1] < -0.22) b[1] = -0.22; // it has rolled off something: the foot hangs
    this.floor = b[1];
    // The joint of the toes is 3 cm above the ground, the ankle behind and above it.
    W[0] = b[0] + U[0] * 0.03 - 0.115 * c - 0.045 * n; W[1] = b[1] + U[1] * 0.03 - 0.115 * n + 0.045 * c; W[2] = b[2] + U[2] * 0.03;
    GOAL.toe = toe; GOAL.out = this.a; GOAL.edge = s * atan2(U[2], U[1]);
  }
}
const GOAL = { toe: 0, out: 0, edge: 0 };

/** One vehicle as somebody rides it: its moving parts, and how whoever sits on it holds on, leans, looks and pushes. Made together with the model. */
export abstract class Craft {
  readonly frame = new Frame();
  ground: Ground = (_x, _z, most) => most - 0.5;
  /** Ground under a foot that stands beside the vehicle, in the frame, for the toes. */
  floor: number | null = null;
  /** Turned on top of what the driving gives: the vehicle leans on its stand or on a leg, rocks under somebody who stands on the pedals. Right side down. */
  tilt = 0;
  /** How one gets on and off, what one does when it appears out of nothing (null: one is in it at once), and half its length and width, if one has to walk around it. */
  plan?: Plan; hop?: Plan | null; half?: [number, number];
  /** Other ways to do the same: every time one of them or `plan`. */
  also?: readonly Plan[];
  /** The way in for somebody who comes swimming: hands on the edge, the belly over it, the legs last. */
  swim?: Plan;
  /** Wheels that slide, 0 to 1. Where the exhaust comes out: ahead, up, right. */
  slip = 0; pipe?: readonly [number, number, number];
  /** Where the eyes rest while one rides, up from the horizon: far enough down that one sees what one holds. */
  gaze = -0.1;
  /** The player looks through the eyes of whoever rides. */
  inside = false;
  /** Where the eyes are, ahead of the joint of the neck and above it. */
  brow: readonly [number, number] = [0.13, 0.18];
  /** It floats: one jumps in from a dock or climbs in out of the water, and there is no ground beside it. */
  wet = false;
  protected readonly nod = new Spring(); protected readonly turn = new Spring(); private wander = 0;

  constructor(readonly model: Model) { model.craft = this; }

  /** Once a frame, after the vehicle has been put in its place: wheels, cranks, springs, lamps. */
  move(_f: Feel, _dt: number, _v: Vehicle, _q: Drive): void {}
  /** Fill in how the rider sits now, in the frame. */
  abstract sit(f: Feel, s: Sketch, dt: number): void;
  /** It has been put somewhere. */
  reset(_f: Feel) {}
  /** Somebody has begun to get on, from the right (1) or from the left (-1). */
  mounted(_side: 1 | -1) {}
  /** The door on that side, for somebody who comes or goes. */
  doorway(_side: 1 | -1, _open: boolean) {}
  /** The frame after `move`. */
  place(root: THREE.Object3D) { this.frame.take(root); }

  // ---- what all riders have in common ----
  /** Hands on a handlebar that turns about `px`, `py`: the right grip is at `x`, `y`, `z` from there, and runs along `ax`, `ay`, `az` toward the thumb. */
  protected bars(s: Sketch, steer: number, px: number, py: number, x: number, y: number, z: number, ax: number, ay: number, az: number) {
    const c = cos(steer), n = sin(steer);
    for (const i of [0, 1] as const) { const k = i ? -1 : 1; s.hand(i, px + x * c + z * k * n, py + y, z * k * c - x * n).bar(i, ax * c + az * k * n, ay, az * k * c - ax * n); }
    s.p.grip[0] = s.p.grip[1] = 0.92;
  }
  /** The head: it looks into the turn before the vehicle turns, stays level when that leans, and looks where the player looks if that has just changed. `lean` is the trunk's. */
  protected head(f: Feel, s: Sketch, dt: number, o: { lean?: number; down?: number; level?: number; reach?: number; about?: number } = {}) {
    const p = s.p, go = soft(0.6, 4, abs(f.v)), rest = 1 - soft(0.2, 1.4, abs(f.v)), k = EYES.k, back = f.v < -0.4 && f.gas < -0.1 ? 1 : 0;
    this.wander += dt;
    const into = clamp(0.24 * f.hand * go + 0.46 * f.w * (f.v < 0 ? -1 : 1), -0.85, 0.85) * (o.reach ?? 1), idle = rest * (o.about ?? 1) * 0.42 * drift(this.wander * 0.55, 0.3);
    const left = mix(into + idle, clamp(EYES.left, -1.25, 1.25), k) + back * (1 - k) * 1.05, down = mix((o.down ?? 0.05) + 0.05 * rest * drift(this.wander * 0.4, 0.8), clamp(EYES.down, -0.6, 0.8), k);
    p.face = this.turn.to(left, 2.4, 0.9, dt); const look = this.nod.to(down, 2.2, 0.85, dt);
    p.look = (look - p.lean * 0.35) / 0.6; // the solver adds a share of the lean
    p.tilt = clamp(-f.roll * (o.level ?? 0.72) - this.tilt * 0.8, -0.5, 0.5);
    return back;
  }
  /** Bring the hips down until both legs reach what they stand on. */
  protected within(s: Sketch, most = LEG.thigh + LEG.shin - 0.012) {
    const p = s.p;
    let low = 0;
    for (const i of [0, 1] as const) { const f = p.feet[i], dx = f[0] - p.hip[0], dz = f[2] - p.hip[2] - (i ? -1 : 1) * LEG.half, d = most * most - dx * dx - dz * dz, y = p.hip[1] - 0.01 - f[1]; if (d > 0) low = max(low, y - sqrt(d)); }
    p.hip[1] -= low;
    return low;
  }
  /** Reach for what the hands hold: with the shoulder first, then the trunk leans forward. `most` is how far a hand is from its shoulder with the elbow nearly straight. Nobody leans farther than `top` for it: then the hips slide forward.
   *  Forward it goes at once, back again without haste. */
  protected holds(s: Sketch, most = 0.545, top = 1, dt = 1) {
    const p = s.p, b = BODY, was = p.lean;
    for (let n = 0; n < 7; n++) {
      trunk(b, p); b.solve();
      let far = 0;
      for (const i of [0, 1] as const) {
        const o = (i ? B.upperL : B.upperR) * 3, h = p.hands[i]; if (p.hold[i] < 0.5) continue;
        const d = hypot(h[0] - b.p[o], h[1] - b.p[o + 1], h[2] - b.p[o + 2]) - most, a = p.shrug[i], more = clamp(d * 4, 0, 0.34 - a[1]); if (d > 0) { a[1] += more; far = max(far, d - 0.13 * a[1]); }
      }
      if (far < 0.002) break;
      const room = max(0, top - p.lean), more = min(0.25, far * 2.3); p.lean += min(room, more); if (more > room) p.hip[0] += min(0.05, (more - room) * 0.5);
    }
    this.out = max(p.lean - was, this.out - 0.7 * dt); p.lean = max(p.lean, min(top, was + this.out));
  }
  /** How far the trunk has gone out to reach something. */
  private out = 0;
}
const BODY = new Body();

/** A body that hangs on springs above its wheels: it dips when one brakes, sits back when one starts, leans out of a bend, bounces over a curb. */
export class Sprung {
  readonly pitch = new Spring(); readonly roll = new Spring(); readonly up = new Spring();
  /** `dive` and `lean` are radians for one m/s², `hz` and `firm` what the springs are like, `room` how far they give, `cy` the height it turns about. */
  constructor(private body: THREE.Object3D, private o: { dive: number; lean: number; hz: number; firm: number; room: number; cy: number }) {}
  reset() { this.pitch.set(0); this.roll.set(0); this.up.set(0); }
  update(f: Feel, dt: number) {
    const { o, body: b, up } = this;
    if (f.down === 0) up.v -= min(2.2, f.hit * 0.4);
    up.x = clamp(up.x - f.jolt * 0.75 - f.bump * 0.35, -o.room, o.room);
    const y = clamp(up.to(f.air > 0.03 ? o.room * 0.7 : 0, o.hz * 1.1, o.firm, dt), -o.room, o.room), p = this.pitch.to(clamp(f.a, -14, 14) * o.dive, o.hz, o.firm, dt), r = this.roll.to(clamp(f.c, -12, 12) * o.lean, o.hz * 0.95, o.firm, dt);
    b.rotation.set(r, 0, p); b.position.set(o.cy * sin(p), y + o.cy * (1 - cos(p) * cos(r)), -o.cy * sin(r)); // about a point above the road
  }
}

/** Lamps that are lit only now and then: each is a bright copy that lies on the dull one. The blinker follows whoever turns the wheel and holds it. */
export class Lamps {
  private want = 0; private side: -1 | 0 | 1 = 0; private t = 0; private rest = 0;
  constructor(private o: { brake?: THREE.Object3D; left?: THREE.Object3D; right?: THREE.Object3D; back?: THREE.Object3D }) { for (const q of Object.values(o)) q.visible = false; }
  /** On which side it blinks: 1 left, -1 right. */
  get blinks() { return this.side; }
  update(f: Feel, dt: number) {
    const o = this.o, h = abs(f.hand) > 0.45 && abs(f.v) < 12 ? Math.sign(f.hand) : 0;
    this.t += dt; this.want = h && h === Math.sign(this.want || h) ? this.want + h * dt : 0;
    if (abs(this.want) > 0.18) { if (this.side !== h) { this.side = h as 1 | -1; this.t = 0; } this.rest = 0.7; } else if ((this.rest -= dt) < 0 || !f.live) this.side = 0;
    const lit = this.t % 0.72 < 0.38;
    if (o.brake) o.brake.visible = f.live && (f.brake > 0.2 || (f.still > 0.1 && f.gas < 0.1)); if (o.back) o.back.visible = f.live && f.v < -0.1;
    if (o.left) o.left.visible = lit && this.side > 0; if (o.right) o.right.visible = lit && this.side < 0;
  }
}

/** Two wheels in a row, or a board: whoever rides has to put a foot down when it stands. */
export abstract class Cycle extends Craft {
  readonly legs = [new Leg(0), new Leg(1)] as const;
  /** The side on which it is put down: 0 right, 1 left. Chosen while it still rolls. */
  protected foot: 0 | 1 = 1;
  /** How much the weight is on that foot, 0 to 1. */
  protected rest = 0;
  /** The kick stand: 1 down. */
  protected prop = 1;

  /** Is it slow enough for a foot on the ground? */
  protected slow(f: Feel) { return f.air < 0.02 && f.gas > -0.05 && abs(f.v) < 1.15 && !(f.gas > 0.1); }
  reset(f: Feel) { for (const l of this.legs) l.reset(false); this.rest = f.live ? 0 : 1; }
  /** The foot on that side stays down, the other one goes over. */
  mounted(side: 1 | -1) { this.foot = side > 0 ? 0 : 1; this.legs[this.foot].reset(true); this.legs[1 - this.foot].reset(false); this.rest = 1; }
  protected walks(f: Feel) { return f.gas < -0.05 && f.v < 0.3 && f.air < 0.02; }
}

/** Seconds as the crow flies: a hand or a foot is quick over short ways and not much slower over long ones. */
export const quick = (a: V3, b: V3) => 0.12 + 0.16 * min(1, hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 0.6);
export { lag };
