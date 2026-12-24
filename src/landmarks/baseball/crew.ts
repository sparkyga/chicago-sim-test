import * as THREE from 'three';
import { audio } from '../../core/audio';
import { Body, B, type V3 } from '../../anim/rig';
import { Sketch } from '../../anim/modes';
import { pose as solve } from '../../anim/solve';
import type { Folk, People, Person } from '../../render/people';
import { meet, type Met, type Way } from './catch';
import { ball as ballShape, dye, glove as gloveShape } from './cues';
import { STUFF } from './flight';
import { AHEAD, blend, copy, play, span, type Move } from './moves';
import { ahead, back, BIGGER, type Diamond } from './plate';

/** Everybody on the field but the batter: a pitcher and whoever fetches the ball. They stand, get ready, run to where the ball will be, take it the way it comes, and throw.
 *  What becomes of a hit is known the moment it leaves the bat; they only have to do it. */
const { abs, atan2, cos, exp, hypot, max, min, PI, sin } = Math;
const turnTo = (from: number, to: number) => atan2(sin(to - from), cos(to - from)), clamp = (v: number, a = 0, b = 1) => min(b, max(a, v));

/** A place in the field: metres toward centre and to the right, how fast somebody runs from there, and how long it takes them to see where the ball goes. */
export interface Post { f: number; r: number; speed: number; notice: number; /** An infielder: gets down when the pitch comes, and throws to first. */ near?: boolean; folk: () => Folk; scale?: number }

/** Where the ball is in the hand that is about to let go, in the frame of the figure. */
function inHand(move: 'overhand' | 'underhand', make: 'hard' | 'big', out: V3 = [0, 0, 0]): V3 {
  const S = new Sketch(), b = new Body();
  play(S, move, 0); solve(b, S.p);
  const h = held(make), q = b.w, i = B.handR * 4, a = q[i], c = q[i + 1], d = q[i + 2], w = q[i + 3], tx = 2 * (c * h[2] - d * h[1]), ty = 2 * (d * h[0] - a * h[2]), tz = 2 * (a * h[1] - c * h[0]);
  out[0] = b.p[B.handR * 3] + h[0] + w * tx + c * tz - d * ty; out[1] = b.p[B.handR * 3 + 1] + h[1] + w * ty + d * tx - a * tz; out[2] = b.p[B.handR * 3 + 2] + h[2] + w * tz + a * ty - c * tx;
  return out;
}
/** Middle of a ball held in the right hand, in the frame of the hand. */
const held = (make: 'hard' | 'big'): V3 => { const r = STUFF[make].r * BIGGER[make]; return [0.004, -0.088, -0.014 - r]; };

type Doing = 'stand' | 'ready' | 'run' | 'move' | 'throw' | 'look';
/** What somebody has to do about a hit. */
interface Job { at: Met; move: Move; grab: V3; x: number; z: number; yaw: number; drops: boolean; to: [number, number] | null; got: boolean; let: boolean }

export class Fielder {
  readonly p: Person; readonly S = new Sketch(); private F = new Sketch();
  doing: Doing = 'stand'; t = 0;
  private job: Job | null = null; private goal: [number, number] | null = null; private wait = 0;
  constructor(readonly post: Post, private crew: Crew, people: People, who?: Person) {
    const [x, z] = ahead(crew.d, post.f, post.r);
    this.p = who ?? people.add({ x, y: crew.d.y(x, z), z, yaw: 0, scale: post.scale ?? 1, folk: post.folk(), phase: (abs(post.f * 0.137 + post.r * 0.071) % 1), holds: crew.gloves ? [null, gloveShape()] : undefined });
    this.p.yaw = this.toward(crew.d.x, crew.d.z);
  }
  get home() { return ahead(this.crew.d, this.post.f, this.post.r); }
  private toward(x: number, z: number) { return atan2(this.p.x - x, this.p.z - z); }
  /** At once, for when nobody has been watching. */
  reset() { const [x, z] = this.home; Object.assign(this.p, { x, z, y: this.crew.d.y(x, z), mode: 'stand', speed: 0, pose: null, look: null }); this.p.folk = this.post.folk(); this.p.yaw = this.toward(this.crew.d.x, this.crew.d.z); this.job = null; this.goal = null; this.doing = 'stand'; this.t = 0; this.p.keen = false; }

  /** Down on the balls of the feet. */
  ready() { if (this.doing === 'stand' && !this.goal) { this.doing = 'ready'; this.t = 0; } }
  /** The pitch has gone by. */
  easy() { if (this.doing === 'ready') { this.doing = 'stand'; this.t = 0; } }
  /** Walk back to where one belongs. */
  goHome(wait = 0.3) { const [x, z] = this.home; this.job = null; this.p.look = null; this.p.keen = false; this.goal = hypot(this.p.x - x, this.p.z - z) > 0.5 ? [x, z] : null; this.wait = wait + 0.4 * this.p.phase; if (this.doing !== 'move' && this.doing !== 'throw') { this.doing = this.goal ? 'run' : 'stand'; this.t = 0; } }
  /** Where they stand now, for working out who gets there. */
  runner() { return { x: this.p.x, z: this.p.z, speed: this.post.speed, notice: this.post.notice, reach: this.post.near ? 1 : 1.1, high: 2.5 }; }

  /** Go and get it. `to` is where it is thrown afterwards. */
  take(m: Met, to: [number, number] | null, drops: boolean) {
    const { d } = this.crew, p = this.p, k = p.scale, dx = m.x - p.x, dz = m.z - p.z, l = hypot(dx, dz) || 1, H = atan2(p.x - d.x, p.z - d.z), up = m.up / k; // facing home
    // Which way it comes to them, seen by somebody who stands there and faces the plate.
    const late = m.far > 0.35 && m.spare < 0.05, right = dx * cos(H) - dz * sin(H) > 0;
    const move: Move = late && m.far > 0.75 && l > 2.5 && up < 1.3 ? 'dive' : up > 2.12 ? 'leap' : late && up < 1.5 && (right || up > 0.45) ? (right ? 'backhand' : 'stretch') : up > (this.crew.make === 'big' ? 1.75 : 1.45) ? 'catchHigh' : up > 0.5 ? 'catchBig' : 'scoop', yaw = move === 'dive' ? atan2(-dx, -dz) : H;
    // Where the glove of that move is by itself, and so where the figure stands: the rest is done by the arm.
    const g = GLOVE[move], y = clamp(up, max(0.08, g[1] - 0.6), g[1] + (move === 'backhand' ? 0.6 : 0.35)), a = yaw + PI / 2, X = g[0] * k, Z = g[2] * k, c = cos(a), s = sin(a);
    let x = m.x - (X * c + Z * s), z = m.z - (-X * s + Z * c);
    if (hypot(m.sx - m.x, m.sz - m.z) > 0.05) { x = m.sx; z = m.sz; }
    const ex = m.x - x, ez = m.z - z, fx = (ex * c - ez * s) / k, fz = (ex * s + ez * c) / k;
    this.job = { at: m, move, grab: [clamp(fx, -0.2, 0.95), y, clamp(fz, -0.95, 0.75)], x, z, yaw, drops, to, got: false, let: false };
    this.goal = [x, z]; this.wait = this.post.notice; this.doing = this.doing === 'ready' ? 'ready' : 'stand'; this.t = 0; p.keen = true;
  }
  /** Run along a few steps, to be there if something happens. */
  follow(x: number, z: number, wait: number) { this.job = null; this.goal = [x, z]; this.wait = wait; }
  get busy() { return !!this.job; }
  /** Anywhere but at home, or on the way there. */
  get away() { return !!this.job || !!this.goal || this.doing === 'move' || this.doing === 'throw'; }
  /** Has it, and has not thrown it yet. */
  get holding() { return !!this.job && this.job.got && !this.job.let && !this.job.drops; }

  /** The hand that has the ball: the left one catches, the right one throws. */
  get side(): 0 | 1 { return this.doing === 'throw' && this.t > 0.1 ? 0 : 1; }

  /** `clock` seconds since the ball was hit, or -1; `eye` is what they look at. */
  update(dt: number, clock: number, eye: { x: number; y: number; z: number } | null) {
    const p = this.p, j = this.job;
    this.t += dt;
    p.look = eye;
    if (j && clock >= 0 && this.doing !== 'move' && this.doing !== 'throw') {
      const [from] = span(j.move), start = j.at.t + max(from, j.move === 'dive' ? -0.42 : -0.5);
      if (clock >= start && hypot(p.x - j.x, p.z - j.z) < (j.move === 'dive' ? 2.4 : 1.6)) { this.doing = 'move'; p.keen = true; if (j.move === 'dive') p.yaw = j.yaw; }
    }
    if (this.doing === 'move' && j) {
      const t = clock - j.at.t, [, to] = span(j.move), left = max(0.02, -t);
      // The last step ends just when the ball is there.
      if (t < 0) { const k = min(1, dt / left); p.x += (j.x - p.x) * k; p.z += (j.z - p.z) * k; } else { p.x = j.x; p.z = j.z; }
      p.yaw += turnTo(p.yaw, j.yaw) * (1 - exp(-16 * dt));
      play(this.S, j.move, t, { grab: { x: j.grab[0], y: j.grab[1], z: j.grab[2] } });
      p.pose = this.own; p.mode = 'stand'; p.speed = 0;
      if (t > 0.25 && j.move !== 'dive') p.look = null;
      if (t >= to) { if (j.to && !j.drops) { this.doing = 'throw'; this.t = 0; copy(this.F, this.S); } else if (t > to + (j.move === 'dive' ? 0.4 : 0.5)) { this.doing = 'stand'; this.t = 0; p.pose = null; this.goal = null; this.job = j.got && clock >= 0 ? j : null; } }
    } else if (this.doing === 'throw' && j?.to) {
      const t = -0.46 + this.t, yaw = this.toward(j.to[0], j.to[1]);
      p.yaw += turnTo(p.yaw, yaw) * (1 - exp(-18 * dt));
      play(this.S, 'overhand', t); p.pose = this.own; p.look = null;
      if (this.t < 0.2) { copy(T, this.S); copy(this.S, this.F); const k = this.t / 0.2; blend(this.S, T, k * k * (3 - 2 * k), 0.06); } // out of the scoop
      if (t >= 0) j.let = true;
      if (t > 0.86) { const a = p.yaw + PI / 2, l = AHEAD.overhand * p.scale; p.x += cos(a) * l; p.z -= sin(a) * l; this.doing = 'stand'; p.pose = null; this.t = 0; this.job = null; this.goal = null; }
    } else if (this.goal && (this.wait -= dt) <= 0) {
      const dx = this.goal[0] - p.x, dz = this.goal[1] - p.z, l = hypot(dx, dz), top = j ? this.post.speed : 3;
      // Whoever has time does not hurry: they are there half a second early.
      const v = j ? min(top * 1.04, max(l / max(0.12, j.at.t - clock - 0.45), min(top, 2.2))) : min(top, l * 2.5 + 0.5);
      if (l < 0.12) { if (!j) this.goal = null; p.mode = 'stand'; p.speed = 0; p.yaw += turnTo(p.yaw, j ? j.yaw : this.toward(this.crew.d.x, this.crew.d.z)) * (1 - exp(-9 * dt)); if (!j) this.doing = 'stand'; } else {
        const s = min(l, v * dt); p.x += (dx / l) * s; p.z += (dz / l) * s; p.mode = 'walk'; p.speed = v; p.yaw += turnTo(p.yaw, atan2(-dx, -dz)) * (1 - exp(-12 * dt)); this.doing = 'run';
        if (v > 2 && audio.near(p.x, p.z, 18) > 0.02 && Math.random() < dt * 5) audio.play('step-soft', 0.4 * audio.near(p.x, p.z, 18));
      }
      p.pose = null;
    } else if (this.doing === 'ready') { play(this.S, 'ready', min(this.t * 1.1, 1.4)); this.S.p.hip[2] += 0.02 * sin(this.t * 3.1 + p.phase * 6); p.pose = this.own; p.speed = 0; p.mode = 'stand'; }
    else { p.pose = null; p.mode = 'stand'; p.speed = 0; const f = eye ?? this.crew.d; p.yaw += turnTo(p.yaw, this.toward(f.x, f.z)) * (1 - exp(-6 * dt)); }
    p.y = this.crew.d.y(p.x, p.z); p.simple = !p.keen;
  }
  private own = () => this.S.p;
  /** The ball has reached the glove, `clock` seconds after the hit. True once. */
  grabs(clock: number) { const j = this.job; if (!j || j.got || clock < j.at.t) return false; j.got = true; return true; }
  get drop() { return this.job?.drops ?? false; }
}
/** For passing. */
const T = new Sketch();
/** Where the glove hand is at the catch in each move, by the tables. */
const GLOVE = { leap: [0.24, 2.30, -0.16], catchHigh: [0.26, 1.86, -0.03], catchBig: [0.38, 1.16, 0], scoop: [0.48, 0.12, -0.10], stretch: [0.32, 1.14, -0.98], backhand: [0.50, 0.58, 0.72], dive: [0.98, 0.44, -0.10] } as Record<Move, V3>;

export interface CrewOptions { make?: 'hard' | 'big'; gloves?: boolean; move?: 'overhand' | 'underhand'; /** Where the pitcher stands. */ mound: { f: number; r: number }; pitcher: () => Folk; scale?: number; posts: Post[]; /** The pitcher goes after balls too: how fast, and how soon. */ after?: { speed: number; notice: number } }

export class Crew {
  readonly make: 'hard' | 'big'; readonly gloves: boolean; readonly move: 'overhand' | 'underhand';
  readonly pitcher: Person; readonly field: Fielder[];
  /** Seconds to the moment the hand lets go: below 0 before it, or null while nobody throws. */
  arm: number | null = null;
  private after = -1; private S = new Sketch(); private white: THREE.Mesh; private hand0: V3; mound: { f: number; r: number };
  /** Seconds since the ball was hit, or -1. */
  clock = -1; private calm = 0;
  /** In the parks there is only one ball: the pitcher has none until the play is over. */
  private lent = false;
  /** A pitch that is only pretended: the hand keeps the ball. */
  fake = false;

  constructor(readonly d: Diamond, readonly people: People, o: CrewOptions) {
    this.make = o.make ?? 'hard'; this.gloves = o.gloves ?? true; this.move = o.move ?? 'overhand'; this.mound = { ...o.mound };
    this.white = ballShape(this.make); const h = held(this.make); this.white.position.set(...h); this.white.scale.setScalar(STUFF[this.make].r * BIGGER[this.make]);
    const hold = new THREE.Group(); hold.add(this.white);
    const [x, z] = ahead(d, o.mound.f, o.mound.r);
    this.pitcher = people.add({ x, y: d.y(x, z), z, yaw: -d.aim + PI, scale: o.scale ?? 1.04, phase: 0.3, folk: o.pitcher(), holds: [hold, this.gloves ? gloveShape() : null], keen: true });
    this.wear = this.usual = o.pitcher; this.hand0 = inHand(this.move, this.make);
    this.field = o.posts.map((q) => new Fielder(q, this, people));
    if (o.after) this.self = new Fielder({ f: o.mound.f + 0.4, r: o.mound.r, ...o.after, near: true, folk: () => this.wear(), scale: o.scale ?? 1.04 }, this, people, this.pitcher);
  }
  /** The pitcher as a fielder, for games in which that happens. */
  readonly self: Fielder | null = null;
  private get all() { return this.self ? [...this.field, this.self] : this.field; }
  private wear: () => Folk; private readonly usual: () => Folk;
  /** Everybody where they belong, at once. */
  reset() { const p = this.pitcher; this.self?.reset(); this.arm = null; this.after = -1; this.clock = -1; this.fake = this.lent = false; this.white.visible = true; this.place(); p.pose = null; p.mode = 'stand'; p.folk = this.wear(); for (const f of this.field) f.reset(); }
  private place() { const p = this.pitcher, [x, z] = ahead(this.d, this.mound.f, this.mound.r); p.x = x; p.z = z; p.y = this.d.y(x, z); p.yaw = -this.d.aim + PI; }
  /** Somebody else throws now, or with null the usual one again. */
  change(folk: Folk | null, scale = 1.04) { this.wear = folk ? () => folk : this.usual; this.pitcher.folk = this.wear(); this.pitcher.scale = scale; }
  /** Put the pitcher somewhere else. */
  stand(f: number, r: number) { this.mound = { f, r }; this.place(); }

  /** Where the ball is when the hand lets go: metres toward centre, up, to the right; as `Pitch.from` wants it. */
  letsGo(): [number, number, number] {
    const p = this.pitcher, k = p.scale, a = p.yaw + PI / 2, [mx, mz] = ahead(this.d, this.mound.f, this.mound.r), h = this.hand0, x = mx + (h[0] * cos(a) + h[2] * sin(a)) * k, z = mz + (-h[0] * sin(a) + h[2] * cos(a)) * k, [f, r] = back(this.d, x, z);
    return [f, this.d.y(mx, mz) + h[1] * k - this.d.y(x, z), r];
  }
  /** Begin to throw. The ball leaves the hand after `seconds`; less than the whole motion begins in the middle of it. */
  wind(seconds = -span(this.move)[0], fake = false) { this.arm = -seconds; this.after = -1; this.fake = fake; dye(this.white, this.gold); this.white.visible = true; this.place(); for (const f of this.field) if (f.post.near) f.ready(); }
  /** The ball they throw next is a gold one. */
  gold = false;
  /** Stop in the middle of it. */
  rest() { this.arm = null; this.after = -1; this.lent = false; this.white.visible = true; this.pitcher.pose = null; for (const f of this.field) f.easy(); }

  /** Who gets a hit first, and when? `skip` leaves some out. */
  first(way: Way, bounds?: (x: number, z: number) => readonly [number, number], skip?: (f: Fielder) => boolean): { who: Fielder; met: Met } | null {
    let who: Fielder | null = null, met: Met | null = null;
    for (const f of this.all) { if (f.p.hidden || skip?.(f)) continue; const m = meet(way, f.runner(), bounds); if (m && (!met || m.t < met.t - 1e-6 || (abs(m.t - met.t) < 0.06 && m.far < met.far))) { who = f; met = m; } }
    return who && met ? { who, met } : null;
  }
  /** The ball has been hit. Whoever gets it goes, the others take a few steps. */
  send(got: { who: Fielder; met: Met } | null, end: { x: number; z: number }, to: [number, number] | null = null, drops = false) {
    this.clock = 0;
    if (this.self && got?.who === this.self) { this.arm = null; this.after = -1; this.white.visible = false; }
    for (const f of this.all) {
      if (got && f === got.who) { f.take(got.met, to, drops); continue; }
      if (f === this.self) continue;
      const x = got ? got.met.x : end.x, z = got ? got.met.z : end.z, l = hypot(x - f.p.x, z - f.p.z), k = min(0.28, 7 / max(7, l));
      if (l < 55) f.follow(f.p.x + (x - f.p.x) * k, f.p.z + (z - f.p.z) * k, f.post.notice + 0.1 + 0.3 * f.p.phase); else f.easy();
    }
  }
  /** Let somebody run to a place, such as a bag, to take a throw there. */
  cover(f: Fielder, x: number, z: number) { f.follow(x, z, 0.15); }
  /** The play is over; everybody walks back. */
  home() { this.clock = -1; this.lent = false; if (this.arm === null && !this.self?.away) this.white.visible = true; for (const f of this.field) f.goHome(); if (this.self?.away) this.self.goHome(0); }

  /** Every frame. `eye` is the ball in play, or null for the batter. */
  update(dt: number, eye: { x: number; y: number; z: number } | null) {
    const p = this.pitcher, S = this.S, own = this.own, over = span(this.move)[1];
    if (this.clock >= 0) this.clock += dt;
    if (this.self?.away) { this.self.update(dt, this.clock, eye); if (!this.self.away) { this.place(); this.white.visible = true; p.keen = true; } }
    else if (this.arm !== null) {
      const was = this.arm; this.arm += dt;
      const t = this.arm;
      if (this.fake && t > 0) { // the hand keeps it and comes back down the same way
        play(S, this.move, max(-0.62, -t * 0.9)); if (t > 0.75) { this.arm = null; this.after = 5; }
      } else {
        play(S, this.move, t);
        if (was < 0 && t >= 0) { this.white.visible = false; this.lent = !this.gloves; audio.hiss(900, 0.8, 0.05 * max(0.25, audio.near(p.x, p.z, 60)), 0.16, 0, 0.03, 'bandpass', 1700); }
        if (t > over + 0.1) { this.arm = null; this.after = 0; }
      }
      p.pose = own; p.look = t > 0.3 && eye ? eye : null; this.calm = 0;
    } else if (this.after >= 0 && this.move === 'overhand') { this.after += dt; play(S, 'stepback', this.after - 0.15); p.pose = own; p.look = eye; if (this.after > 1.45) this.white.visible = true; }
    else {
      this.after = this.after >= 0 ? this.after + dt : -1;
      if (this.after > 0.6 && !this.lent) this.white.visible = true;
      play(S, this.move, span(this.move)[0]); this.calm += dt; S.p.hip[2] += 0.012 * sin(this.calm * 1.1); S.p.look += 0.05 * sin(this.calm * 0.7); p.pose = own; p.look = eye;
    }
    for (const f of this.field) f.update(dt, this.clock, eye);
  }
  private own = () => this.S.p;
  /** Clothes for the weather. */
  dress() { this.pitcher.folk = this.wear(); for (const f of this.field) f.p.folk = f.post.folk(); }
}
