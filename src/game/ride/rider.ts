import * as THREE from 'three';
import { Sketch } from '../../anim/modes';
import { B, type V3 } from '../../anim/rig';
import type { Avatar } from '../avatar';
import type { Vehicle } from '../vehicles';
import type { Craft, Frame } from './craft';
import { Habit } from './habit';
import { Sway } from './sway';
import { clamp, lag, mix, soft, wrap } from './feel';
import { between, type Plan, Standing } from './transit';

const { min, max, abs, hypot, sin, cos, atan2, PI } = Math;
/** How fast somebody runs up to a vehicle, and the most time they take for it. */
const RUN = 7.5, LONG = 0.5;
/** Up from the ground and down into the saddle of something that has just appeared under one. */
const HOP: Plan = { time: 0.42, beside: [0, 0, 0], hip: { a: 0, b: 1, via: [[-0.02, 1.24, 0]] }, near: { a: 0.02, b: 0.95, via: [[0.04, 0.5, 0.3]] }, far: { a: 0.02, b: 0.95, via: [[0.04, 0.5, -0.3]] }, hold: { a: 0.1, b: 0.8 }, reach: { a: 0.1, b: 0.8 }, bow: [[0.3, 0.12, 0, 0], [1, 0, 0, 0]] };

/** The player's figure on a vehicle: getting on, riding, getting off. The vehicle answers from the first moment, the figure catches up. */
export class Rider {
  readonly s = new Sketch();
  readonly habit = new Habit(); readonly sway = new Sway();
  /** What they ride, or have just left. */
  private on: Vehicle | null = null;
  private phase: 'foot' | 'run' | 'up' | 'ride' | 'down' = 'foot';
  /** Seconds in which the figure goes over from what it did before. */
  private blend = 0.2; private u = 1; private time = 0.5; private side: 1 | -1 = -1; private plan: Plan = HOP;
  private readonly from = new Standing();
  /** The run up to it: places in the frame of the vehicle. */
  private way: [number, number][] = []; private long = 0; private yaw0 = 0;
  /** How far the figure is behind the player after getting off, in the world, and how fast that goes. */
  private readonly behind = new THREE.Vector3(); private left = 0; private span = 0.3;
  private readonly a: V3 = [0, 0, 0]; private readonly b: V3 = [0, 0, 0];

  constructor(private A: Avatar) {}

  /** Nothing to catch up with any more: after a teleport. */
  cut() { this.phase = 'foot'; this.on = null; this.left = 0; }
  /** Still on the way up? */
  get climbing() { return this.phase === 'run' || this.phase === 'up'; }

  /** One frame on a vehicle that has a craft. `first`: seen through their own eyes. */
  ride(dt: number, v: Vehicle, first = false) {
    const c = v.model.craft!, A = this.A, R = A.root, F = c.frame;
    if (this.on !== v || this.phase === 'foot' || this.phase === 'down') { this.begin(v, c); if (first && this.climbing) this.settle(c); }
    c.inside = first; c.sit(v.feel, this.s, dt);
    if (this.phase === 'run') { if (this.running(dt, c)) return; }
    if (this.phase === 'ride') { this.sway.add(dt, v.feel, this.s, c); this.habit.add(dt, v.feel, this.s, c); }
    if (this.phase === 'up') {
      this.u = min(1, this.u + dt / this.time);
      between(this.s, this.from, F, this.plan, this.side, this.u, this.floors(c));
      if (this.u > 0.86) c.doorway(this.side, false);
      if (this.u >= 1) this.phase = 'ride';
    }
    R.visible = true; R.scale.setScalar(c.hop === null && v.age < 0.5 ? v.model.root.scale.x : 1); R.position.copy(F.p); R.quaternion.copy(F.q);
    A.floor = this.phase === 'up' && this.u < 0.6 ? null : c.floor;
    A.update(dt, 'ride', 0, { pose: this.s.p, exact: true, steady: this.blend, astir: this.phase === 'up' });
  }

  private floors(c: Craft) { return (x: number, z: number) => { const o = c.frame.from(x, 0, z, this.b), y = c.ground(o[0], o[2], c.frame.p.y + 0.5); return abs(y - c.frame.p.y) > 0.5 ? (c.wet ? -9 : 0) : c.frame.into(o[0], y, o[2], this.b)[1]; }; }

  /** From wherever the figure is now. */
  private begin(v: Vehicle, c: Craft) {
    const A = this.A, R = A.root, F = c.frame, was = this.on, near = R.visible && R.position.distanceTo(F.p) < 7 + (c.half?.[0] ?? 0) && this.phase !== 'ride';
    this.on = v; this.left = 0; this.blend = 0.2; this.habit.stop(); this.sway.stop();
    if (!near && was !== v) { this.phase = 'ride'; this.blend = 0.001; return; } // from far away, or from one vehicle to the next
    const at = F.into(R.position.x, R.position.y, R.position.z, this.a), yaw = wrap(R.rotation.y - v.yaw - PI / 2);
    if (v.age < 0.2) { // it has just appeared: a hop, and one sits in it
      if (c.hop === null) { this.phase = 'ride'; this.blend = 0.001; return; }
      this.side = -1; this.plan = c.hop ?? HOP; this.time = this.plan.time; this.start(c); return;
    }
    const swims = c.swim && at[1] + A.body.hips[1] < 0.5, P = (this.plan = (swims && c.swim) || some(c) || HOP), side = (this.side = P.only !== undefined ? (P.only ? -1 : 1) : at[2] > 0 ? 1 : -1), [bx, bz] = [P.beside[0], P.beside[1] * side], w = c.half;
    // Round the corners of whatever is wide.
    this.way = [[at[0], at[2]]];
    if (w && abs(at[2]) < w[1] + 0.25 && abs(at[0]) > w[0] * 0.8) this.way.push([Math.sign(at[0]) * (w[0] + 0.35), side * (w[1] + 0.35)]); else if (w && at[2] * side < 0) this.way.push([(at[0] > 0 ? 1 : -1) * (w[0] + 0.45), at[2]], [(at[0] > 0 ? 1 : -1) * (w[0] + 0.45), side * (w[1] + 0.35)]);
    this.way.push([bx, bz]); c.doorway(side, true);
    this.long = 0; for (let i = 1; i < this.way.length; i++) this.long += hypot(this.way[i][0] - this.way[i - 1][0], this.way[i][1] - this.way[i - 1][1]);
    this.yaw0 = yaw;
    if (c.wet) { this.way = []; this.time = P.time + 0.07 * hypot(at[0] - bx, at[2] - bz); this.start(c); return; }
    if (this.long > 5.5) { this.phase = 'ride'; this.blend = 0.001; return; } // too far around: they are simply in
    if (this.long < 1) { this.time = P.time + 0.12 * this.long; this.start(c); return; }
    this.phase = 'run'; this.u = 0; this.time = min(LONG, 0.08 + this.long / RUN);
  }

  /** Through one's own eyes the view goes to the seat on the shortest way. What one sees of it are the hands, which come up and take hold. */
  private settle(c: Craft) {
    if (this.phase === 'run') { this.from.at(c.frame, this.plan.beside[0], this.plan.beside[1] * this.side, -this.side * -this.plan.beside[2], 0); this.A.rebase(c.frame.p, c.frame.q); c.mounted(this.side); }
    this.phase = 'up'; this.u = 0.6; this.time = max(this.plan.time, 0.9); this.blend = 0.001;
  }

  /** From standing or running beside it: the body goes over from where it is now. */
  private start(c: Craft) {
    const A = this.A, R = A.root, F = c.frame, S = this.from, b = A.body, V = POINT;
    const world = (i: number, o: V3) => { V.fromArray(b.p, i * 3).multiplyScalar(R.scale.x).applyQuaternion(R.quaternion).add(R.position); o[0] = V.x; o[1] = V.y; o[2] = V.z; };
    world(B.hips, S.hip); world(B.footR, S.feet[0]); world(B.footL, S.feet[1]); world(B.handR, S.hands[0]); world(B.handL, S.hands[1]);
    AHEAD.set(1, 0, 0).applyQuaternion(TURN.fromArray(b.w, 0).premultiply(R.quaternion)).applyQuaternion(TURN.copy(F.q).conjugate()); S.yaw = atan2(-AHEAD.z, AHEAD.x);
    A.rebase(F.p, F.q); A.change(0.16);
    c.mounted(this.side); this.phase = 'up'; this.u = 0;
  }

  /** Up to it with a few quick steps. True while it lasts. */
  private running(dt: number, c: Craft) {
    const A = this.A, R = A.root, F = c.frame, W = this.way;
    this.u = min(1, this.u + dt / this.time);
    const u = this.u; let d = this.long * (1 - (1 - u) * (1 - u) * (1 + 0.4 * u) * 1), i = 1;
    d = clamp(d, 0, this.long);
    for (; i < W.length - 1; i++) { const l = hypot(W[i][0] - W[i - 1][0], W[i][1] - W[i - 1][1]); if (d <= l) break; d -= l; }
    const p = W[i - 1], q = W[i], l = hypot(q[0] - p[0], q[1] - p[1]) || 1, k = min(1, d / l), x = mix(p[0], q[0], k), z = mix(p[1], q[1], k), o = F.from(x, 0, z, this.a), y = c.ground(o[0], o[2], F.p.y + 0.6), go = atan2(-(q[1] - p[1]), q[0] - p[0]);
    const face = this.yaw0 + wrap(go - this.yaw0) * soft(0, 0.25, u), end = -this.side * -this.plan.beside[2], turn = face + wrap(end - face) * soft(0.55, 1, u), f = yawOf(F);
    R.visible = true; R.scale.setScalar(1); R.position.set(o[0], abs(y - F.p.y) > 0.6 ? F.p.y : y, o[2]); R.rotation.set(0, f + turn, 0);
    A.floor = 0; A.update(dt, 'stand', 0, {});
    if (u < 1) return true;
    this.time = this.plan.time * 0.95; this.start(c);
    return false;
  }

  /** Which way the figure faces after `foot` has posed it, as the yaw of somebody on foot; null if it has not. Whoever goes on from there has to start with this, or the body turns with a jerk on its first step. */
  faces: number | null = null;
  /** On foot again. While the figure still gets down this poses it and gives true; `yaw` is where the player looks, `x`, `y`, `z` where they stand. */
  foot(dt: number, x: number, y: number, z: number, moving: boolean, first: boolean): boolean {
    const v = this.on, A = this.A, R = A.root;
    this.faces = null;
    if (!v) return false;
    const c = v.model.craft;
    if (this.phase === 'foot') { return false; }
    if (this.phase !== 'down') {
      const F = c?.frame;
      if (!c || !F || first || this.phase === 'run') { this.slip(x, y, z, first ? 0.3 : 0.25); return false; }
      const at = F.into(x, y, z, this.a), P = (this.plan = v.leaving ? DROP : (this.climbing && this.plan === c.swim ? c.swim : this.climbing ? this.plan : some(c)) || DROP), s = (this.side = at[2] > 0 ? 1 : -1), D = v.leaving || c.wet ? null : P.land ?? P.beside;
      if (D ? hypot(at[0] - D[0], abs(at[2]) - D[1]) > 4 : hypot(at[0], at[2]) > 6) { this.slip(x, y, z, 0.25); return false; } // let out somewhere else
      this.phase = 'down'; this.u = this.climbing ? this.u : 1; this.time = P.time * (P.down ?? 0.85);
      const L = P.land ?? P.beside, [bx, bo, turn] = v.leaving || c.wet ? [at[0], abs(at[2]), 0] as const : L, low = this.floors(c), n = s > 0 ? 0 : 1;
      this.from.at(F, bx, bo * s, s * turn, c.wet ? at[1] : low(bx, bo * s)); c.doorway(s, true);
      c.sit(v.feel, KEEP, 0.0001);
      // The foot that is on the ground already stays there. Otherwise it comes down first, close to the vehicle.
      const f = KEEP.p.feet[n], q = P.land?.[3]; if (!v.leaving && abs(f[1] - low(f[0], f[2])) < 0.14) F.from(f[0], f[1], f[2], this.from.feet[n]); else if (q && !v.leaving) F.from(q[0], low(q[0], q[1] * s) + 0.075, q[1] * s, this.from.feet[n]);
    }
    this.u = max(0, this.u - (dt / this.time) * (moving ? 1.5 : 1));
    const F = c!.frame, s = this.s;
    copy(s, KEEP); between(s, this.from, F, this.plan, this.side, this.u, this.floors(c!), true);
    R.visible = true; R.scale.setScalar(1); R.position.copy(F.p); R.quaternion.copy(F.q); A.floor = null;
    A.update(dt, 'ride', 0, { pose: s.p, exact: true, steady: true, astir: true });
    this.faces = yawOf(F) - PI / 2;
    if (this.u > (moving ? 0.12 : 0)) return true;
    // On its own feet: from here it walks to where the player is.
    c!.doorway(this.side, false);
    const h = A.body.hips, V = POINT.set(h[0], 0, h[2]).applyQuaternion(F.q).add(F.p), a = yawOf(F) + (this.from.yaw || 0);
    this.faces = a - PI / 2;
    A.rebase(FEET.set(V.x, y, V.z), TURN.setFromAxisAngle(UP, a));
    this.slip(x, y, z, moving ? 0.34 : 0);
    return false;
  }
  /** Walk the rest of the way. */
  private slip(x: number, y: number, z: number, span: number) { this.behind.copy(this.A.root.position); this.behind.x -= x; this.behind.y -= y; this.behind.z -= z; if (this.behind.length() > 5) this.behind.set(0, 0, 0); this.left = this.span = span || clamp(0.3 + 1.3 * this.behind.length(), 0.3, 1.1); this.phase = 'foot'; this.on = null; this.A.floor = 0; }
  /** How far the figure is still away from the player, added to its place. */
  late(dt: number, o: THREE.Vector3) { if (this.left <= 0) return false; this.left = max(0, this.left - dt); const k = this.left / this.span, e = k * k * (3 - 2 * k); o.addScaledVector(this.behind, e); return true; }
}
/** One of the ways to get on or off. */
const some = (c: Craft) => { const n = c.also?.length ?? 0, i = Math.floor(Math.random() * (n + 1)); return i < n ? c.also![i] : c.plan; };
const POINT = new THREE.Vector3(), FEET = new THREE.Vector3(), AHEAD = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), TURN = new THREE.Quaternion(), KEEP = new Sketch();
/** Down to the ground on the shortest way, from something that disappears. */
const DROP: Plan = { ...HOP, time: 0.4, down: 1, hip: { a: 0, b: 1, via: [[-0.02, 1.1, 0.35]] }, near: { a: 0.05, b: 0.9 }, far: { a: 0.1, b: 1, via: [[-0.1, 0.55, 0.1]] }, hold: { a: 0.3, b: 1 }, reach: { a: 0.3, b: 1 } };
/** Which way the frame looks, as the turn of a figure in the world. */
function yawOf(F: Frame) { AHEAD.set(1, 0, 0).applyQuaternion(F.q); return atan2(-AHEAD.z, AHEAD.x); }
function copy(o: Sketch, a: Sketch) {
  const p = o.p as unknown as Record<string, unknown>, q = a.p as unknown as Record<string, unknown>;
  o.rest();
  for (const k in q) { const v = q[k], w = p[k]; if (Array.isArray(v) && Array.isArray(w)) v.forEach((e, i) => { if (Array.isArray(e)) { if (Array.isArray(w[i])) e.forEach((n, j) => { (w[i] as number[])[j] = n as number; }); else w[i] = [...e]; } else w[i] = e; }); else p[k] = v; }
}
void sin; void cos; void lag;
