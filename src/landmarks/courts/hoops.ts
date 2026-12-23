import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key, type Input } from '../../core/input';
import type { Prompts } from '../../core/prompts';
import type { Act, Game } from '../../game/game';
import { EYE } from '../../player/player';
import { U } from '../../render/materials';
import { Ball, helped, kindly, R, release, shoot, TOP, window as timing, type Hoop } from './ball';
import { basketball, Cast } from './cast';
import { Cues } from './cue';
import { CHAIN, HALF, type Court, type Group } from './data';
import { marks, NETS } from './look';
import { sound } from './sounds';

type V = [number, number, number];
const { sin, cos, PI, min, max, hypot, atan2 } = Math;
const smooth = (a: number, b: number, x: number) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: V, b: V, k: number): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const turnTo = (from: number, to: number) => { const d = (to - from) % (PI * 2); return d > PI ? d - PI * 2 : d < -PI ? d + PI * 2 : d; };

/** Metres off the paving at which a ball is thrown back, a player puts it down, and a player without it is done. */
const OUT = 2.2, LEAVE = 7, GONE = 16;
/** A shorter press than this is a feint. */
const FEINT = 0.2;
const KEYS = [key('Space', 'Space', 'Shoot'), key('KeyE', 'E', 'Put down'), key('KeyV', 'V', 'View')];

/** The basketball courts of one group while the map around them is loaded. */
interface Yard { group: Group; courts: Court[]; balls: Ball[]; turn: THREE.Quaternion[]; home: V[]; cast: Cast; cues: Cues }

/** A shot on its way. */
interface Shot { hoop: Hoop; far: number; late: number; aside: number; t: number; glass: boolean; iron: boolean; done: boolean; court: Court }

/** Shooting around: a ball lies at every court. The player walks about as always, only with a ball in the hands. */
export class Hoops {
  private yards: Yard[] = [];
  /** Where the player's ball is, while there is one. */
  private yard: Yard | null = null;
  private i = 0;
  private state: 'hands' | 'load' | 'loose' | 'back' = 'loose';
  /** Seconds in this state. */
  private t = 0;
  private beat = 0;
  private face = 0;
  /** Where the ball was when the hands got it, to ease from there: forward, right, up. */
  private from: V = [0, 0, 0];
  private aim: { hoop: Hoop; court: Court; off: number; far: number } | null = null;
  private shot: Shot | null = null;
  private toss: { x: number; y: number; z: number; T: number } | null = null;
  private outside = 0;
  /** Seconds left in which a made ball still finds its way back. */
  private home = 0;
  /** Baskets in a row. */
  run = 0;
  private tries = 0;
  private note = '';
  /** The arc stays for a moment after letting go. */
  private mark = { t: 9, x: 0, y: 0, z: 0, full: 0, from: 1, at: -1 };
  private act: Act;
  private legs: Input;
  private spin = new THREE.Vector3();
  private q = new THREE.Quaternion();

  constructor(private g: Game) {
    g.games.add({ id: 'hoops', name: 'Shooting hoops', say: (n) => (n === 1 ? '1 basket' : `${n} baskets in a row`), x: 225, z: -175 });
    const input = g.input, slow = () => (this.state === 'load' ? 0.3 : 1);
    // The same controls as walking, without the jump. The feet are slow while the ball goes up.
    this.legs = Object.create(input) as Input;
    this.legs.held = (...c: string[]) => input.held(...c.filter((k) => k !== 'Space' && (k !== 'ShiftLeft' && k !== 'ShiftRight' || slow() === 1)));
    this.legs.move = (a?: boolean) => { const m = input.move(a), k = slow(); return [m[0] * k, m[1] * k]; };
    this.act = { title: 'Shooting hoops', keys: KEYS, easy: true, arms: true, update: (dt) => this.update(dt), pose: (dt) => this.pose(dt), cancel: () => this.end() };
    g.each.push((dt) => this.each(dt));
  }

  /** The courts of a group have appeared. Gives what to add to the scene. */
  open(group: Group): { meshes: THREE.Mesh[]; close: () => void } | null {
    const courts = group.courts.filter((c) => c.kind <= HALF);
    if (!courts.length) return null;
    const W = this.g.world, hoops = courts.flatMap((c) => c.hoops), on = (x: number, z: number) => courts.find((c) => c.off(x, z) === 0);
    const balls = courts.map((): Ball => { const b: Ball = new Ball(hoops, { y: (x, z) => on(x, z)?.at(x, z) ?? W.floor(x, z, b.y + 0.1).y, bounce: (x, z) => (on(x, z) ? 1 - 0.12 * min(1, U.uSnow.value * 1.5) : 0.5) }); return b; });
    // Left lying near the middle, where it shows from every side.
    const home = courts.map((c, i): V => { const [x, z] = c.world(c.kind === HALF ? -0.4 * c.l : 0.9, i % 2 ? 1.7 : -1.4); return [x, c.at(x, z) + R, z]; });
    const y: Yard = { group, courts, balls, home, turn: courts.map((_, i) => new THREE.Quaternion().setFromEuler(new THREE.Euler(i * 1.7 + 0.5, i * 2.3, 0.4))), cast: new Cast([basketball(18), ...courts.map(() => basketball(10))], group.x, group.z, [-1, ...courts.keys()].map((i) => [i + 1, basketball(6)])), cues: new Cues([0, 1]) };
    balls.forEach((b, i) => { b.place(...home[i]); b.still = true; y.cast.put(i + 1, ...home[i], y.turn[i]); });
    y.cues.mesh.visible = false;
    y.cast.mesh.userData.yard = y; y.cast.mesh.userData.hoops = this; // for the tests
    this.yards.push(y);
    return { meshes: [y.cast.mesh, y.cues.mesh], close: () => { if (this.yard === y) { if (this.g.act === this.act) this.g.act = null; this.end(); this.yard = null; } this.yards.splice(this.yards.indexOf(y), 1); y.cast.dispose(); } };
  }

  private get ball() { return this.yard!.balls[this.i]; }
  private off(y: Yard, x: number, z: number) { let d = 1e9; for (const c of y.courts) d = min(d, c.off(x, z)); return d; }
  /** From the player's frame (forward, right, up from the feet) to the world. */
  private place(o: V): V { const P = this.g.player, s = sin(this.face), c = cos(this.face); return [P.x - s * o[0] + c * o[1], P.y + o[2], P.z - c * o[0] - s * o[1]]; }
  private mine(x: number, y: number, z: number): V { const P = this.g.player, s = sin(this.face), c = cos(this.face), dx = x - P.x, dz = z - P.z; return [-s * dx - c * dz, c * dx - s * dz, y - P.y]; }
  /** Seen through the player's own eyes, and not in the Look tab. */
  private get seen() { return this.g.first && this.g.studio === null; }

  // ------------------------------------------------------------ in the hands --
  private pick(y: Yard, i: number) {
    const { g } = this, P = g.player;
    this.yard = y; this.i = i;
    this.face = P.yaw;
    this.run = this.tries = 0;
    this.shot = null;
    this.note = g.games.rounds('hoops') ? (g.games.best('hoops') ? `Best run ${g.games.best('hoops')}` : '') : g.hud.how('Hold Space at a hoop, let go at the top', 'Hold Shoot at a hoop, let go at the top');
    this.grab();
    P.autoRun = false;
    marks.over(y.courts[i]);
    g.act = this.act;
  }

  private go(s: Hoops['state']) { this.state = s; this.t = 0; }
  private grab() { const b = this.ball; this.from = this.mine(b.x, b.y, b.z); this.go('hands'); this.beat = 0; this.outside = 0; b.touches.length = 0; sound.hands(); }

  /** Finish: the ball drops where it is, and the run counts. */
  private end() {
    const y = this.yard;
    if (y) {
      const b = this.ball;
      if (this.state !== 'loose') { const c = b.x, d = b.z, P = this.g.player; b.place(c, max(b.y, b.ground.y(c, d) + R), d); b.vx = P.vx * 0.5; b.vz = P.vz * 0.5; b.vy = 0; }
      y.cast.put(this.i + 1, b.x, b.y, b.z, y.turn[this.i]);
      y.cues.hide(0); y.cues.hide(1);
    }
    this.finish();
    this.state = 'loose';
    this.shot = null; this.aim = null;
    this.mark.t = 9;
    marks.over(null);
  }
  private finish() { const n = this.run; this.run = 0; if (n > 0) this.g.games.result('hoops', n); }
  /** Put the ball down in front of the feet and walk on. */
  private leave() { this.g.act = null; this.end(); }

  /** Which hoop the player is looking at, how far off to the side, and how far away it is. */
  private look() {
    const { g } = this, P = g.player, C = g.stage.camera.position, eye = this.seen ? P : C;
    let best = 1e9;
    this.aim = null;
    for (const court of this.yard!.courts) for (const hoop of court.hoops) {
      const far = hypot(hoop.x - P.x, hoop.z - P.z), off = turnTo(P.yaw, atan2(eye.x - hoop.x, eye.z - hoop.z)), score = Math.abs(off) + far * 0.012;
      // Close to a basket the angle to it changes with every step, so it may be farther off.
      if (far > 34 || Math.abs(off) > (far < 2.2 ? 1.9 : 0.5) || score > best) continue;
      best = score;
      this.aim = { hoop, court, off: far < 2.2 ? 0 : off, far };
    }
  }

  /** A phone held upright shows little to the sides, and its buttons cover the lower right. Held sideways it shows
   *  little above and below, like any very wide window, and the top is full of buttons. */
  private get tall() { return this.g.stage.camera.aspect < 0.9; }
  private get low() { return this.g.stage.camera.aspect > 1.95; }
  /** In first person things are held where they show: up and right of the middle of the picture, this far away. */
  private inView(up: number, right: number, far: number): V { const P = this.g.player, e = max(-0.25, min(0.8, P.pitch)) + up; return [far * cos(e) * cos(right), far * sin(right), P.eyeY - P.y + far * sin(e)]; }
  /** The way of the ball in the hands: forward, right, up. */
  private dribble(speed: number): V {
    const s = this.beat < 0.5 ? this.beat * 2 : (1 - this.beat) * 2, drop = 0.55 * s + 0.45 * s * s, o: V = this.seen ? this.tall ? this.inView(-0.42 - max(0, this.g.player.pitch), -0.03, 0.85) : this.inView((this.low ? -0.36 : -0.5) - max(0, this.g.player.pitch), 0.34, 0.8) : [0.36, 0.3, 0.84 + min(0.1, speed * 0.014)];
    o[0] += min(9, speed) * 0.035;
    const [x, , z] = this.place([o[0], o[1], 0]), low = this.ball.ground.y(x, z) + R - this.g.player.y;
    o[2] += (low - o[2]) * drop;
    return o;
  }
  /** Up from the hip to over the head, then slowly down again if nobody lets go. */
  private raise(t: number): V {
    const first = this.seen, P = this.g.player, up = t < TOP ? sin((max(0, t - 0.1) / (TOP - 0.1)) * PI / 2) : 1 - 4.7 * max(0, t - TOP - 0.1) ** 2;
    let low: V, top: V;
    if (first) [low, top] = this.low ? [this.inView(-0.36, 0.34, 0.62), this.inView(-0.03, 0.36, 0.62)] : [this.inView(-0.46, this.tall ? 0.15 : 0.24, 0.62), this.inView(0.27, 0.15, 0.62)]; else { low = [0.36, 0.1, 1.0]; top = [0.3, 0.05, 2.03 + this.hop(t)]; }
    // Close to the ring the ball has to start beside it.
    if (this.aim) { const h = this.aim.hoop, [x, , z] = this.place(top); if (!first || hypot(x - h.x, z - h.z) < 0.68) [top[0], top[1]] = this.mine(...((q) => [q[0], 0, q[1]] as V)(release(h, P.x, P.z))); }
    const o = mix(low, top, max(0, up));
    // Past the face on the right, so that the hoop stays in view.
    o[1] += (first && !this.tall && !this.low ? 0.1 : 0.03) * sin(PI * min(1, max(0, up)));
    return o;
  }
  /** Feet off the ground around the top of the motion. */
  private hop(t: number) { const k = (t - TOP) / 0.3; return Math.abs(k) < 1 ? 0.26 * (1 - k * k) * (this.aim && this.aim.far < 1.6 ? 0.6 : 1) : 0; }

  private update(dt: number) {
    const { g, legs } = this, P = g.player, y = this.yard!, b = this.ball, input = g.input;
    g.garage.update(dt, legs, MUTE, hypot(...g.stage.conditions.wind));
    if (g.garage.walking) P.update(dt, legs);
    g.garage.steps(dt);
    this.t += dt;
    if (input.hit('KeyE')) { input.eat('KeyE'); this.leave(); return; }
    const speed = hypot(P.vx, P.vz), off = this.off(y, P.x, P.z), held = this.state === 'hands' || this.state === 'load';
    if (off > (held ? LEAVE : GONE) || P.swimming) { if (held) g.hud.say('The ball stays at the court', 2.4); this.leave(); return; }

    // Which way the body faces.
    this.look();
    const want = this.state === 'load' && this.aim ? atan2(P.x - this.aim.hoop.x, P.z - this.aim.hoop.z) : this.seen || this.state === 'load' ? P.yaw : speed > 0.4 ? atan2(-P.vx, -P.vz) : this.face;
    this.face += turnTo(this.face, want) * (1 - Math.exp(-(this.state === 'load' ? 16 : 12) * dt));

    if (this.state === 'hands') {
      const was = this.beat;
      this.beat = (this.beat + dt * (1.75 + min(9, speed) * 0.06)) % 1;
      if (was < 0.5 && this.beat >= 0.5 && this.t > 0.12) { sound.bounce(4.2, 0.6); marks.add(b.x, b.z, 0.12); }
      this.carry(dt, this.dribble(speed), smooth(0, 0.2, this.t));
      if (input.hit('Space')) { this.from = this.mine(b.x, b.y, b.z); this.go('load'); }
    } else if (this.state === 'load') {
      if (this.seen) P.eyeY = P.y + EYE + this.hop(this.t) * 0.75;
      this.carry(dt, this.raise(this.t), smooth(0, 0.2, this.t));
      if (!input.held('Space')) { if (this.t < FEINT) { this.grab(); if (!this.tries) this.note = g.hud.how('Hold Space longer', 'Hold Shoot longer'); } else this.let(); } else if (this.t > TOP + 0.62) this.grab();
    } else {
      if (this.shot) this.shot.t += dt;
      this.home -= dt;
      const near = hypot(b.x - P.x, b.z - P.z);
      if (this.state === 'back') { this.bring(dt); return; }
      // Walk into the ball to have it again, or catch it out of the air.
      if (this.t > 0.5 && near < 0.95 && b.y - P.y < 2.15 && b.y > P.y - 0.4) { this.miss(true); this.grab(); return; }
      const wild = this.off(y, b.x, b.z);
      this.outside = wild > 0.3 ? this.outside + dt : 0;
      if (wild > OUT || this.outside > 1.6 || (wild > 0.2 && g.world.collision.blocked(b.x, b.z, b.y - 0.1, b.y + 0.1))) this.back();
    }
  }

  /** Move the ball along with the hands, turning as it goes. */
  private carry(dt: number, o: V, k: number) {
    const b = this.ball, was: V = [b.x, b.y, b.z], [x, yy, z] = this.place(mix(this.from, o, k));
    b.x = x; b.y = yy; b.z = z;
    if (dt > 0) { b.vx = (x - was[0]) / dt; b.vy = (yy - was[1]) / dt; b.vz = (z - was[2]) / dt; }
    b.wx = cos(this.face) * -3; b.wz = sin(this.face) * 3; b.wy = 0;
    if (this.state === 'load') b.wx = b.wz = 0;
  }

  /** Let go. */
  private let() {
    const { g, aim } = this, P = g.player, b = this.ball, feet = hypot(P.vx, P.vz), late = this.t - TOP - (g.input.touch ? 0.05 : 0.018);
    this.tries++;
    const T = TOP + (aim ? timing(aim.far, feet) : 0.06);
    this.mark = { t: 0, x: b.x, y: b.y, z: b.z, full: min(1.02, this.t / T), from: this.good(), at: aim ? min(1, max(0, (late + TOP) / T)) : -1 };
    if (aim) {
      const side = helped(aim.off);
      b.y = max(b.y, P.y + 1.35);
      shoot(b, aim.hoop, { late, aside: side, feet });
      this.shot = { hoop: aim.hoop, court: aim.court, far: aim.far, late, aside: side, t: 0, glass: false, iron: false, done: false };
    } else {
      const v = 6.4, s = sin(P.yaw), c = cos(P.yaw);
      b.vx = -s * v; b.vz = -c * v; b.vy = 5.4 + P.pitch * 2; b.wx = b.wz = 0;
      this.shot = null;
    }
    b.touches.length = 0; b.still = false; b.made = null;
    this.home = 0;
    this.go('loose');
    sound.whoosh(0.7);
  }
  private good() { const a = this.aim, w = a ? timing(a.far, hypot(this.g.player.vx, this.g.player.vz)) : 0.06; return (TOP - w) / (TOP + w); }

  /** Someone throws the ball back in. */
  private back() {
    const b = this.ball, P = this.g.player;
    this.miss(false);
    this.toss = { x: b.x, y: b.y, z: b.z, T: min(1.7, 0.75 + hypot(b.x - P.x, b.z - P.z) * 0.04) };
    this.go('back');
  }
  private bring(dt: number) {
    const c = this.toss!, b = this.ball, k = min(1, this.t / c.T), to = this.place([0.45, 0.1, 1.15]), d = hypot(to[0] - c.x, to[2] - c.z), was = [b.x, b.y, b.z];
    b.x = c.x + (to[0] - c.x) * k; b.z = c.z + (to[2] - c.z) * k; b.y = c.y + (to[1] - c.y) * k + 4 * (0.7 + d * 0.09) * k * (1 - k);
    if (dt > 0) { b.vx = (b.x - was[0]) / dt; b.vy = (b.y - was[1]) / dt; b.vz = (b.z - was[2]) / dt; }
    b.still = false;
    if (k >= 1) this.grab();
  }

  // ------------------------------------------------------------- counting --
  private score(h: Hoop) {
    const s = this.shot, { g } = this;
    if (!s || s.done) return;
    s.done = true;
    if (s.hoop !== h) return;
    this.run++;
    const half = s.court.kind === 0 && s.court.l > 10 && hypot(h.x - g.player.x, h.z - g.player.z) > s.court.l - 1.8, word = half ? 'From half court' : s.far > 8.4 ? 'From way out' : s.glass ? 'Off the glass' : s.iron ? 'In' : 'Swish';
    const best = g.games.best('hoops') ?? 0;
    this.note = this.run > 1 ? `${word}, ${this.run} in a row${this.run === best + 1 && best > 1 ? ', a new best' : ''}` : word;
  }
  /** The shot came to nothing. `caught` is a rebound out of the air. */
  private miss(caught: boolean) {
    const s = this.shot;
    if (!s || s.done || (caught && s.t < 0.35)) return;
    s.done = true;
    const w = timing(s.far);
    this.note = Math.abs(s.aside) > 0.05 && Math.abs(s.late) < w * 1.5 ? 'Wide' : s.late < -w * 0.7 ? 'A little early' : s.late > w * 0.7 ? 'A little late' : 'Rimmed out';
    this.finish();
  }

  // ------------------------------------------------------- always, for all balls --
  private each(dt: number) {
    const { g } = this, P = g.player;
    NETS.uSwish.value.z += dt; NETS.uCaught.value.z += dt;
    if (!this.yards.length) return;
    const on = g.act === this.act;
    for (const y of this.yards) {
      const far = hypot(y.group.x - P.x, y.group.z - P.z) - y.group.r > 150;
      y.cast.mesh.visible = !far;
      if (far) continue;
      y.cast.range(on && y === this.yard ? 0 : y.cast.ends[0], y.cast.ends[y.courts.length]);
      for (let i = 0; i < y.balls.length; i++) {
        const b = y.balls[i], my = on && y === this.yard && i === this.i, free = !my || this.state === 'loose';
        if (free && dt > 0) {
          if (!on || y !== this.yard) this.nudge(y, b);
          if (!b.still) {
            b.step(dt); b.loosen(dt, Math.random);
            this.hear(y, b, my);
          }
        }
        if (!b.still || my) {
          this.spin.set(b.wx, b.wy, b.wz);
          const w = this.spin.length();
          if (w > 0.01 && dt > 0) y.turn[i].premultiply(this.q.setFromAxisAngle(this.spin.divideScalar(w), w * dt)).normalize();
          if (my) y.cast.hide(i + 1); y.cast.put(my ? 0 : i + 1, b.x, b.y, b.z, y.turn[i]);
        }
        if (!g.act && g.settled && g.garage.walking && !P.swimming && Math.abs(b.y - P.y) < 1.2) { const d = hypot(b.x - P.x, b.z - P.z); if (d < 1.8) g.prompts.offer({ label: 'Pick up the ball', dist: d + 0.3, act: () => this.pick(y, i) }); }
      }
    }
    if (on) this.signs(dt);
  }

  /** Feet push a ball that lies about. It does not go far off the court. */
  private nudge(y: Yard, b: Ball) {
    const P = this.g.player, dx = b.x - P.x, dz = b.z - P.z, d = hypot(dx, dz), v = hypot(P.vx, P.vz);
    if (d < 0.5 && d > 0.01 && v > 0.8 && b.y - P.y < 0.4 && b.y > P.y - 0.1 && !this.g.act) { const k = v * 0.95 + 0.4; b.vx = (dx / d) * k * 0.7 + P.vx * 0.4; b.vz = (dz / d) * k * 0.7 + P.vz * 0.4; if (b.still) sound.hands(0.6); b.still = false; }
    if (!b.still && this.off(y, b.x, b.z) > OUT) { const c = y.courts.reduce((p, q) => (p.off(b.x, b.z) < q.off(b.x, b.z) ? p : q)), k = hypot(c.x - b.x, c.z - b.z) || 1; b.vx = ((c.x - b.x) / k) * 1.6; b.vz = ((c.z - b.z) / k) * 1.6; }
  }

  private hear(y: Yard, b: Ball, my: boolean) {
    for (const q of b.touches) {
      const n = audio.near(b.x, b.z, 45);
      if (q.what === 'floor') { sound.bounce(q.speed, n); if (q.speed > 1.2) marks.add(b.x, b.z, 0.13); if (my) { this.miss(false); if (this.home > 0) kindly(b, this.g.player.x, this.g.player.z); } }
      if (q.what === 'rim') { sound.rim(q.speed, n); if (my && this.shot) this.shot.iron = true; NETS.uSwish.value.set(q.hoop!.x, q.hoop!.z, 0.1, 0.16); }
      if (q.what === 'board') { sound.board(q.speed, n); if (my && this.shot) this.shot.glass = true; }
      if (q.what === 'post') sound.post(q.speed, n);
      if (q.what === 'net') { sound.net(n, !!(y.courts.find((c) => c.hoops.includes(q.hoop!))!.flags & CHAIN)); NETS.uSwish.value.set(q.hoop!.x, q.hoop!.z, 0.05, 1); if (my) this.score(q.hoop!); }
    }
    b.touches.length = 0;
    const h = b.made;
    if (h && b.y < h.y - 0.42) { b.made = null; if (my) { kindly(b, this.g.player.x, this.g.player.z); this.home = 2.6; } }
  }

  /** The arc beside the ball, and on a picture without shadows a soft one under it. */
  private signs(dt: number) {
    const y = this.yard!, b = this.ball, C = this.g.stage.camera.position, m = this.mark, side = this.seen && this.tall ? -1 : 1, size = (x: number, yy: number, z: number) => side * max(0.19, hypot(x - C.x, yy - C.y, z - C.z) * 0.062); // the arc is on the right, or where it fits
    m.t += dt;
    if (this.state === 'load') {
      const w = this.good(), T = (2 * TOP) / (1 + w);
      y.cues.show(0, b.x, b.y, b.z, size(b.x, b.y, b.z), smooth(0.05, 0.2, this.t) * (1 - smooth(T + 0.02, T + 0.3, this.t)), this.t / T, w);
    } else if (m.t < 0.75) y.cues.show(0, m.x, m.y, m.z, size(m.x, m.y, m.z), 1 - smooth(0.4, 0.75, m.t), m.full, m.from, m.at); else y.cues.hide(0);
    const up = b.y - b.ground.y(b.x, b.z) - R;
    if (!this.g.settings.shadows && up > 0.1) y.cues.show(1, b.x, b.y - up - R + 0.02, b.z, 0.13 + up * 0.02, 0.8 / (1 + up * 0.35)); else y.cues.hide(1);
    this.act.note = this.note;
  }

  /** The player's figure: walking as ever, with the hands on the ball. */
  private pose(dt: number) {
    const { g } = this, P = g.player, A = g.avatar, b = this.ball, first = this.seen, sp = hypot(P.vx, P.vz), load = this.state === 'load', s = sin(this.face), c = cos(this.face), hop = load ? this.hop(this.t) : 0;
    // In first person the shoulders come up and forward a little, so that the arms reach what is held in the picture.
    const k = first ? 0.12 : 0, lift = first ? 0.14 + P.eyeY - P.y - EYE - hop : 0;
    A.root.position.set(P.x - s * k, P.y + lift + hop + (first ? 0 : P.eyeY - P.y - EYE), P.z - c * k);
    A.root.rotation.set(0, this.face + PI / 2, 0);
    A.update(dt, P.grounded || (P.vy > -2 && P.vy <= 0) ? 'stand' : 'air', sp, { vy: P.vy, look: load || this.state === 'loose' ? 0.45 : 0.05 });
    const o = this.mine(b.x, b.y, b.z), x = o[0] - k, z = o[1], h = o[2] - lift - hop;
    // Right hand and left hand, with the way their elbows point.
    const hands = (r: V, re: V, l?: V, le?: V) => A.adjust((p) => { p.hands[0] = r; p.bend![0] = re; if (l) { p.hands[1] = l; p.bend![1] = le!; } });
    if (this.state === 'hands') hands([x - 0.05, max(h + 0.13, 0.86), z], [-1, 0.1, 0.7]);
    else if (load) { const u = smooth(0.05, 0.3, this.t); hands([x - 0.11 * u, h - 0.04 * u + 0.1 * (1 - u), z + 0.05], [-0.2, -1, 0.9], [x - 0.02, h - 0.02, z - 0.13], [-0.3, -0.9, -0.9]); } else if (this.mark.t < 0.55) { // follow through
      const u = 1 - smooth(0.3, 0.55, this.mark.t);
      hands([0.05 + 0.33 * u, 0.86 + 1.02 * u, 0.26 - 0.18 * u], [-0.2, -1, 0.9], [0.05 + 0.2 * u, 0.86 + 0.85 * u, -0.26 + 0.04 * u], [-0.3, -0.9, -0.9]);
    } else if (this.state === 'back' && this.t > this.toss!.T - 0.35) hands([0.36, 1.12, 0.16], [-1, -0.55, 0.4], [0.36, 1.12, -0.08], [-1, -0.55, -0.4]);
  }
}
/** The bike parked beside the court makes no offers while the hands are full. */
const MUTE = { offer() { /* nothing */ } } as unknown as Prompts;
