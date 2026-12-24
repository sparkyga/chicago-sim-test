import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key, type Input } from '../../core/input';
import type { Prompts } from '../../core/prompts';
import type { Act, Game } from '../../game/game';
import { EYE } from '../../player/player';
import { U } from '../../render/materials';
import { Ball, helped, kindly, R, rebound, release, shoot, TOP, window as timing, type Hoop } from './ball';
import { basketball, Cast } from './cast';
import { Cues, PULL } from './cue';
import { arcAt, CHAIN, HALF, type Court, type Group } from './data';
import { Arms, grips, Sight } from './hands';
import { marks, NETS } from './look';
import { sound } from './sounds';

type V = [number, number, number];
const { sin, cos, PI, min, max, hypot, atan2 } = Math;
const smooth = (a: number, b: number, x: number) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: V, b: V, k: number): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const turnTo = (from: number, to: number) => { const d = (to - from) % (PI * 2); return d > PI ? d - PI * 2 : d < -PI ? d + PI * 2 : d; };

/** Metres off the paving at which a ball is thrown back, a player puts it down, and a player without it is done. */
const OUT = 2.2, LEAVE = 7, GONE = 16;
/** A shorter press than this is a feint. From closer than CLOSE nearly everything goes in, so it does not count. */
const FEINT = 0.2, CLOSE = 1.8;
/** The feet leave the ground this long before the top of the motion, and are back as long after it. */
const RISE = 0.3;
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
  /** Seconds since the motion of a shot began, for the jump that goes with it. 9 when there is none. */
  private air = 9;
  /** Seconds left in which a made ball still finds its way back. */
  private home = 0;
  /** Baskets in a row. */
  run = 0;
  private tries = 0;
  private note = '';
  /** The arc stays for a moment after letting go: where the ball was, in the world and seen from the eye. */
  private mark = { t: 9, x: 0, y: 0, z: 0, eye: [0, 0, 0] as V, full: 0, from: 1, at: -1 };
  /** The number over the board after a basket. */
  private tally = { t: 9, hoop: null as Hoop | null, n: 0, best: false };
  private sight = new Sight();
  private arms: Arms | null = null;
  /** How far the hands have come up for a ball on its way back. */
  private reach = 0;
  /** A menu is or was open. */
  private menu = false;
  /** Metres since the last footprint, and which foot it was. */
  private walked = 0; private shoe = 1;
  private act: Act;
  private legs: Input;
  private spin = new THREE.Vector3();
  private q = new THREE.Quaternion();

  constructor(private g: Game) {
    g.games.add({ id: 'hoops', name: 'Shooting hoops', say: (n) => (n === 1 ? '1 basket' : `${n} baskets in a row`), x: 225, z: -175, look: [224.7, -167.2] });
    const input = g.input, slow = () => (this.state === 'load' || this.air < TOP + RISE ? 0.3 : 1);
    // The same controls as walking. The feet are slow while the ball goes up, and Space only jumps, for a rebound, when the ball is out of the hands (and never starts the jetpack).
    this.legs = Object.create(input) as Input;
    this.legs.held = (...c: string[]) => input.held(...c.filter((k) => (k !== 'Space' || ((this.state === 'loose' || this.state === 'back') && slow() === 1 && !g.garage.riding)) && (k !== 'ShiftLeft' && k !== 'ShiftRight' || slow() === 1)));
    this.legs.move = (a?: boolean) => { const m = input.move(a), k = slow(); return [m[0] * k, m[1] * k]; };
    this.act = { title: 'Shooting hoops', keys: KEYS, easy: true, arms: true, update: (dt) => this.update(dt), pose: (dt) => this.pose(dt), cancel: () => this.end() };
    g.each.push((dt) => this.each(dt));
    // A run that is still going when the page is closed must not be lost. If the player comes back, it goes on as if nothing had been.
    let was: number | null = null;
    const keep = () => { const { best } = g.store.data, b = best.hoops ?? 0; if (this.run <= b) return; was = b; best.hoops = this.run; g.store.touch(); g.store.flush(); };
    addEventListener('pagehide', keep);
    document.addEventListener('visibilitychange', () => { const { best } = g.store.data; if (document.hidden) keep(); else if (was !== null) { if (was) best.hoops = was; else delete best.hoops; was = null; g.store.touch(); } });
  }

  /** The courts of a group have appeared. Gives what to add to the scene. */
  open(group: Group): { meshes: THREE.Mesh[]; close: () => void } | null {
    const courts = group.courts.filter((c) => c.kind <= HALF);
    if (!courts.length) return null;
    const W = this.g.world, hoops = courts.flatMap((c) => c.hoops), on = (x: number, z: number) => courts.find((c) => c.off(x, z) === 0);
    const balls = courts.map((): Ball => { const b: Ball = new Ball(hoops, { y: (x, z) => on(x, z)?.at(x, z) ?? W.floor(x, z, b.y + 0.1).y, bounce: (x, z) => (on(x, z) ? 1 - 0.12 * min(1, U.uSnow.value * 1.5) : 0.5) }); return b; });
    // Left lying near the middle, where it shows from every side.
    const home = courts.map((c, i): V => { const [x, z] = c.world(c.kind === HALF ? -0.4 * c.l : 0.9, i % 2 ? 1.7 : -1.4); return [x, c.at(x, z) + R, z]; });
    const y: Yard = { group, courts, balls, home, turn: courts.map((_, i) => new THREE.Quaternion().setFromEuler(new THREE.Euler(i * 1.7 + 0.5, i * 2.3, 0.4))), cast: new Cast([basketball(28), ...courts.map(() => basketball(10))], group.x, group.z, [-1, ...courts.keys()].map((i) => [i + 1, basketball(6)])), cues: new Cues([0, 1, 4]) };
    balls.forEach((b, i) => { b.place(...home[i]); b.still = true; y.cast.put(i + 1, ...home[i], y.turn[i]); });
    y.cues.mesh.visible = false;
    if (!this.arms) this.dress(group.x, group.z);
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

  /** Arms in the player's colours, made anew when they have changed. */
  private dress(x: number, z: number) {
    const l = this.g.store.data.look, id = `${l.skin} ${l.top} ${x}`, old = this.arms;
    if (old?.look === id) return;
    this.arms = new Arms(id, l, x, z);
    this.arms.mesh.visible = false;
    const { scene, camera, renderer } = this.g.stage;
    if (old) { if (old.mesh.parent) scene.add(this.arms.mesh); old.dispose(); } else renderer.compile?.(this.arms.mesh, camera, scene); // so that nothing stops for a moment when the first ball is picked up
  }

  // ------------------------------------------------------------ in the hands --
  private pick(y: Yard, i: number) {
    const { g } = this, P = g.player;
    this.yard = y; this.i = i;
    this.dress(y.group.x, y.group.z);
    g.stage.scene.add(this.arms!.mesh);
    this.air = 9; this.reach = 0; this.tally.t = 9;
    this.face = P.yaw;
    this.run = this.tries = 0;
    this.shot = null;
    this.note = g.games.rounds('hoops') ? (g.games.best('hoops') ? `Best run ${g.games.best('hoops')}` : '') : g.hud.how('Hold Space, let go in the gold', 'Hold Shoot, let go in the gold');
    this.grab();
    P.autoRun = false;
    marks.over(y.courts[i]);
    g.act = this.act;
  }

  private go(s: Hoops['state']) { this.state = s; this.t = 0; this.arms?.ease(s === 'load' ? 0.16 : s === 'hands' ? 0.2 : 0.07); }
  private grab() { const b = this.ball; this.from = this.mine(b.x, b.y, b.z); this.go('hands'); this.beat = 0; this.outside = 0; b.touches.length = 0; sound.hands(); }

  /** Finish: the ball drops where it is, and the run counts. */
  private end() {
    const y = this.yard;
    if (y) {
      const b = this.ball;
      if (this.state !== 'loose') { const c = b.x, d = b.z, P = this.g.player; b.place(c, max(b.y, b.ground.y(c, d) + R), d); b.vx = P.vx * 0.5; b.vz = P.vz * 0.5; b.vy = 0; }
      y.cast.put(this.i + 1, b.x, b.y, b.z, y.turn[this.i]);
      for (let i = 0; i < 3; i++) y.cues.hide(i);
    }
    this.arms?.mesh.removeFromParent();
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

  /** A point of the first-person picture in the player's frame. */
  private shown(o: V): V { const P = this.g.player, q = this.sight.level(o); return [q[0], q[1], q[2] + P.eyeY - P.y]; }
  /** The way of the ball in the hands: forward, right, up. `most` ends the way down early, for the hand that rides on it. */
  private dribble(speed: number, most = 1): V {
    // It rides in the hand for almost half of the time, slowly turning round at the top, and is quick below.
    const s = max(0, (this.beat < 0.5 ? this.beat : 1 - this.beat) * 2.222 - 0.111), drop = min(most, s < 0.6 ? 1.19 * s * s : 1.4286 * (s - 0.3)), S = this.sight, o: V = this.seen ? this.shown(S.at(S.hold.low)) : [0.36 + min(9, speed) * 0.026, 0.3, 0.84 + min(0.1, speed * 0.014)];
    const [x, , z] = this.place([o[0], o[1], 0]), low = this.ball.ground.y(x, z) + R - this.g.player.y;
    o[2] += (low - o[2]) * drop;
    return o;
  }
  /** Up from the hip to over the head, then slowly down again if nobody lets go: how far up, 0 to 1. */
  private lift(t: number) { return max(0, t < TOP ? sin((max(0, t - 0.1) / (TOP - 0.1)) * PI / 2) : 1 - 4.7 * max(0, t - TOP - 0.1) ** 2); }
  private raise(t: number): V {
    const first = this.seen, P = this.g.player, S = this.sight, up = this.lift(t), low: V = first ? this.shown(S.at(S.hold.from)) : [0.36, 0.1, 1.0], top: V = first ? this.shown(S.at(S.hold.top)) : [0.25, 0.05, 1.93 + this.hop()];
    // Close to the ring the ball has to start beside it.
    if (this.aim) { const h = this.aim.hoop, [x, , z] = this.place(top); if (!first || hypot(x - h.x, z - h.z) < 0.68) [top[0], top[1]] = this.mine(...((q) => [q[0], 0, q[1]] as V)(release(h, P.x, P.z))); }
    const o = mix(low, top, up);
    // Past the face on the right, so that the hoop stays in view.
    o[1] += (first ? 0.05 : 0.03) * sin(PI * min(1, up));
    return o;
  }
  /** The jump: how far the feet are off the ground around the top of the motion, less when right under a ring. */
  private hop() { const k = (this.air - TOP) / RISE; return Math.abs(k) < 1 ? 0.26 * (1 - k * k) * (this.aim ? 0.6 + 0.4 * smooth(1.2, 2.2, this.aim.far) : 1) : 0; }

  private update(dt: number) {
    const { g, legs } = this, P = g.player, y = this.yard!, b = this.ball, input = g.input;
    g.garage.update(dt, legs, MUTE, hypot(...g.stage.conditions.wind));
    if (g.garage.walking) P.update(dt, legs);
    g.garage.steps(dt);
    this.t += dt;
    this.air = this.state === 'load' ? this.t : min(9, this.air + dt);
    if (this.seen && this.air < TOP + RISE) P.eyeY = P.y + EYE + this.hop() * 0.75;
    if (input.hit('KeyE')) { input.eat('KeyE'); this.leave(); return; }
    const speed = hypot(P.vx, P.vz), off = this.off(y, P.x, P.z), held = this.state === 'hands' || this.state === 'load';
    if (off > (held ? LEAVE : GONE) || P.swimming) { if (held) g.hud.say('The ball stays at the court', 2.4); this.leave(); return; }

    // Shoes in the snow, left and right.
    if (P.grounded && (this.walked += speed * dt) > 0.7) { this.walked = 0; this.shoe = -this.shoe; marks.add(P.x + cos(P.yaw) * 0.1 * this.shoe, P.z - sin(P.yaw) * 0.1 * this.shoe, 0.1, 0.75); }
    // Which way the body faces.
    this.look();
    const want = this.state === 'load' && this.aim ? atan2(P.x - this.aim.hoop.x, P.z - this.aim.hoop.z) : this.state === 'load' ? P.yaw : speed > 0.4 ? atan2(-P.vx, -P.vz) : this.face;
    if (this.seen) { this.face = P.yaw; this.sight.from(P.x, P.eyeY, P.z, P.yaw, P.pitch, g.stage.camera.aspect); } else this.face += turnTo(this.face, want) * (1 - Math.exp(-(this.state === 'load' ? 16 : 12) * dt));

    if (this.state === 'hands') {
      const was = this.beat;
      this.beat = (this.beat + dt * (1.75 + min(9, speed) * 0.06)) % 1;
      if (was < 0.5 && this.beat >= 0.5 && this.t > 0.12) { sound.bounce(4.2, 0.6); marks.add(b.x, b.z, 0.12); }
      this.carry(dt, this.dribble(speed), smooth(0, 0.2, this.t));
      // A key that is still down from before the catch counts as well.
      if (input.hit('Space') || (this.t < 0.06 && this.run + this.tries > 0 && input.held('Space'))) { this.from = this.mine(b.x, b.y, b.z); this.go('load'); this.air = 0; sound.hands(0.8); }
    } else if (this.state === 'load') {
      this.carry(dt, this.raise(this.t), smooth(0, 0.2, this.t));
      if (!input.held('Space')) { if (input.slipped('Space')) { this.air = 9; this.grab(); } else if (this.t < FEINT) { this.air = 9; this.grab(); if (!this.tries) this.note = g.hud.how('Hold Space longer', 'Hold Shoot longer'); } else this.let(); } else if (this.t > TOP + 0.62) this.grab();
    } else {
      if (this.shot) this.shot.t += dt;
      this.home -= dt;
      const near = hypot(b.x - P.x, b.z - P.z);
      if (this.state === 'back') { this.bring(dt); return; }
      // Walk into the ball to have it again, or catch it out of the air.
      if (this.t > 0.5 && near < 0.95 && b.y - P.y < 2.15 && b.y > P.y - 1.2) { this.miss(true); this.grab(); return; }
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
    if (this.t < TOP - RISE) this.air = 9; // gone before the jump
    const T = TOP + (aim ? timing(aim.far, feet) : 0.06);
    this.mark = { t: 0, x: b.x, y: b.y, z: b.z, eye: this.sight.see(b.x, b.y, b.z), full: min(1.02, this.t / T), from: this.good(), at: aim ? min(1, max(0, (late + TOP) / T)) : -1 };
    if (aim) {
      const side = helped(aim.off);
      b.y = max(b.y, P.y + 1.35);
      shoot(b, aim.hoop, { late, aside: side, feet });
      this.shot = { hoop: aim.hoop, court: aim.court, far: aim.far, late, aside: side, t: 0, glass: false, iron: false, done: false };
    } else {
      const v = 6.4, s = sin(P.yaw), c = cos(P.yaw);
      b.vx = -s * v; b.vz = -c * v; b.vy = 5.4 + P.pitch * 2; b.wx = b.wz = 0;
      this.shot = null;
      this.note = 'Look at a hoop first';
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
    const c = this.toss!, b = this.ball, k = min(1, this.t / c.T), to = this.seen ? this.sight.world(this.sight.at(this.sight.hold.got)) : this.place([0.45, 0.1, 1.15]), d = hypot(to[0] - c.x, to[2] - c.z), was = [b.x, b.y, b.z];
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
    if (s.far < CLOSE) { this.note = `Too close to count${this.run > 1 ? `, still ${this.run} in a row` : ''}`; return; }
    this.run++;
    const how = s.glass ? 'off the glass' : s.iron ? 'rattled in' : 'swish', from = s.court.kind === 0 && s.court.l > 10 && s.far > s.court.l - 2 ? 'from half court' : s.far > 8.4 ? 'from way out' : s.far > arcAt(s.court) ? 'from behind the arc' : '';
    const best = g.games.best('hoops') ?? 0, word = from ? `${how} ${from}` : how, row = this.run > 1 ? `, ${this.run} in a row` : '';
    this.note = word[0].toUpperCase() + word.slice(1) + row;
    this.tally = { t: this.run > 1 ? 0 : 9, hoop: h, n: this.run, best: best > 1 && this.run > best };
    if (this.run === 10 && best < 10) g.games.result('hoops', 10); // the headband comes at once, not after the next miss
  }
  /** The shot came to nothing, if it had not come to something before. `caught` is a rebound out of the air. */
  private miss(caught: boolean) {
    const s = this.shot;
    if (!s || s.done || (caught && s.t < 0.35)) return false;
    s.done = true;
    const w = timing(s.far), far = Math.abs(s.late) > max(0.13, w * 2) ? 'Much too' : 'A little';
    this.note = Math.abs(s.aside) > 0.05 && Math.abs(s.late) < w * 1.5 ? `Wide ${s.aside > 0 ? 'right' : 'left'}` : s.late < -w * 0.7 ? `${far} early` : s.late > w * 0.7 ? `${far} late` : s.iron ? 'Rimmed out' : 'Just missed';
    if (s.far >= CLOSE) this.finish();
    return true;
  }

  // ------------------------------------------------------- always, for all balls --
  private each(dt: number) {
    const { g } = this, P = g.player;
    NETS.uSwish.value.z += dt; NETS.uCaught.value.z += dt;
    if (!this.yards.length) return;
    const on = g.act === this.act;
    // A menu in the middle of a shot: the ball goes back to the hands. Afterwards the sleeves may have changed.
    if (on && !g.input.active) { this.menu = true; if (this.state === 'load') { this.air = 9; this.grab(); } } else if (on && this.menu) { this.menu = false; this.dress(this.yard!.group.x, this.yard!.group.z); }
    if (this.arms) this.arms.mesh.visible = on && this.seen;
    for (const y of this.yards) {
      const far = hypot(y.group.x - P.x, y.group.z - P.z) - y.group.r > 150;
      y.cast.mesh.visible = !far;
      if (far) continue;
      y.cast.range(on && y === this.yard ? 0 : y.cast.ends[0], y.cast.ends[y.courts.length]);
      for (let i = 0; i < y.balls.length; i++) {
        const b = y.balls[i], my = on && y === this.yard && i === this.i, free = !my || this.state === 'loose';
        if (free && dt > 0) {
          if (!my) this.nudge(y, b, on);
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
  private nudge(y: Yard, b: Ball, on: boolean) {
    const P = this.g.player, dx = b.x - P.x, dz = b.z - P.z, d = hypot(dx, dz), v = hypot(P.vx, P.vz);
    if (d < 0.5 && d > 0.01 && v > 0.8 && b.y - P.y < 0.4 && b.y > P.y - 0.1 && (!this.g.act || on)) { const k = v * 0.95 + 0.4; b.vx = (dx / d) * k * 0.7 + P.vx * 0.4; b.vz = (dz / d) * k * 0.7 + P.vz * 0.4; if (b.still) sound.hands(0.6); b.still = false; }
    if (!b.still && this.off(y, b.x, b.z) > OUT) { const c = y.courts.reduce((p, q) => (p.off(b.x, b.z) < q.off(b.x, b.z) ? p : q)), k = hypot(c.x - b.x, c.z - b.z) || 1; b.vx = ((c.x - b.x) / k) * 1.6; b.vz = ((c.z - b.z) / k) * 1.6; }
  }

  private hear(y: Yard, b: Ball, my: boolean) {
    for (const q of b.touches) {
      const n = audio.near(b.x, b.z, 45);
      if (q.what === 'floor') { sound.bounce(q.speed, n); if (q.speed > 1.2) marks.add(b.x, b.z, 0.13); if (my) { const P = this.g.player; if (this.miss(false)) rebound(b, P.x, P.z); if (this.home > 0) kindly(b, P.x, P.z); } }
      if (q.what === 'rim') { sound.rim(q.speed, n); if (my && this.shot) this.shot.iron = true; NETS.uSwish.value.set(q.hoop!.x, q.hoop!.z, 0.1, 0.16); }
      if (q.what === 'board') { sound.board(q.speed, n); if (my && this.shot) this.shot.glass = true; }
      if (q.what === 'post') sound.post(q.speed, n);
      if (q.what === 'net') { sound.net(n, !!(y.courts.find((c) => c.hoops.includes(q.hoop!))!.flags & CHAIN)); NETS.uSwish.value.set(q.hoop!.x, q.hoop!.z, 0.05, 1); if (my) this.score(q.hoop!); }
    }
    b.touches.length = 0;
    const h = b.made;
    if (h && b.y < h.y - 0.42) { b.made = null; if (my) { kindly(b, this.g.player.x, this.g.player.z); this.home = 2.6; } }
  }

  /** The arc beside the ball, the number over the board, and on a picture without shadows a soft one under the ball. */
  private signs(dt: number) {
    const y = this.yard!, b = this.ball, C = this.g.stage.camera.position, m = this.mark, n = this.tally, S = this.sight, first = this.seen, w = this.good(), T = (2 * TOP) / (1 + w), load = this.state === 'load';
    m.t += dt; n.t += dt;
    // In first person it stays where the ball goes up to, nearer than the arms that pass it. From behind it goes along, on the side away from the hoop.
    const [ha, hb, hc] = S.hold.top, near = S.at([ha, hb, hc * 0.44]), [x, yy, z] = first ? S.world([near[0] + PULL, near[1], near[2]]) : load ? [b.x, b.y, b.z] : [m.x, m.y, m.z], size = first ? 0.084 * S.hold.arc : -max(0.19, hypot(x - C.x, yy - C.y, z - C.z) * 0.072);
    if (load) y.cues.show(0, x, yy, z, size, smooth(0, 0.12, this.t) * (1 - smooth(T + 0.02, T + 0.3, this.t)), this.t / T, w); else if (m.t < 0.75) y.cues.show(0, x, yy, z, size, 1 - smooth(0.4, 0.75, m.t), m.full, m.from, m.at); else y.cues.hide(0);
    const up = b.y - b.ground.y(b.x, b.z) - R;
    if (!this.g.settings.shadows && up > 0.1) y.cues.show(1, b.x, b.y - up - R + 0.02, b.z, 0.13 + up * 0.02, 0.8 / (1 + up * 0.35)); else y.cues.hide(1);
    if (n.t < 1.9 && n.hoop) {
      // Over the board, or on phones, where the buttons are up there, on the board beside the square: on the side that the panels leave free.
      const h = n.hoop, a = this.g.stage.camera.aspect, over = a > 0.9 && a < 1.95, d = hypot(h.x - C.x, h.y - C.y, h.z - C.z), k = over ? max(0.17, d * 0.042) : max(0.22, d * 0.05), back = over ? 0 : 0.34, left = over ? 0 : a > 1 ? 0.6 : -0.6;
      y.cues.show(2, h.x - h.dx * back - h.dz * left, h.y + (over ? 0.98 + k + 0.12 * smooth(0, 0.3, n.t) : 0.36), h.z - h.dz * back + h.dx * left, k * (0.8 + 0.2 * smooth(0, 0.15, n.t)), smooth(0, 0.1, n.t) * (1 - smooth(1.4, 1.9, n.t)), n.n, n.best ? 1 : 0);
    } else y.cues.hide(2);
    this.act.note = this.note;
  }

  private hopped = 0;
  /** The player's figure: walking as ever, with the hands on the ball. In first person it only throws the shadow, and the arms are drawn on their own. */
  private pose(dt: number) {
    const { g } = this, P = g.player, A = g.avatar, b = this.ball, first = this.seen, sp = hypot(P.vx, P.vz), load = this.state === 'load', hop = this.hop();
    A.root.position.set(P.x, P.y + hop, P.z);
    A.root.rotation.set(0, this.face + PI / 2, 0);
    // The jump of a shot is only in the picture.
    const rise = dt > 0 ? (hop - this.hopped) / dt : 0; this.hopped = hop;
    A.update(dt, P.grounded && hop < 0.015 ? 'stand' : 'air', sp, { vy: hop ? rise : P.vy, look: load || this.state === 'loose' ? -0.45 : 0.05 });
    const [x, z, up] = this.mine(b.x, b.y, b.z), h = up - hop;
    // A ball on its way back, and how far the hands have come up for it.
    const dx = b.x - P.x, dz = b.z - P.z, near = hypot(dx, dz), coming = this.state === 'back' ? this.t > this.toss!.T - 0.4 : this.state === 'loose' && this.t > 0.6 && near < 2.6 && dx * b.vx + dz * b.vz < -0.6 * near;
    this.reach += ((coming ? 1 : 0) - this.reach) * (1 - Math.exp(-10 * dt));
    // Right hand and left hand, with the way their elbows point.
    const hands = (r: V, re: V, l?: V, le?: V, how?: [V, V, V?, V?]) => A.adjust((p) => { p.hands[0] = r; p.bend![0] = re; if (l) { p.hands[1] = l; p.bend![1] = le!; } if (how) { p.palm![0] = how[0]; p.tips![0] = how[1]; if (how[2]) { p.palm![1] = how[2]; p.tips![1] = how[3]!; } p.grip = [0.16, 0.16]; } });
    if (this.state === 'hands') { if (this.t < 0.16 && h > 0.6) hands([x - 0.04, h, z + 0.13], [-1, -0.4, 0.5], [x - 0.04, h, z - 0.13], [-1, -0.4, -0.5], [[0.2, 0, -1], [1, 0.35, 0], [0.2, 0, 1], [1, 0.35, 0]]); else hands([x - 0.05, max(h + 0.13, 0.86), z], [-1, 0.1, 0.7], undefined, undefined, [[0.1, -1, 0], [1, -0.05, -0.1]]); }
    else if (load) { const u = smooth(0.05, 0.3, this.t); hands([x - 0.11 * u, h - 0.04 * u + 0.1 * (1 - u), z + 0.05], [-0.2, -1, 0.9], [x - 0.02, h - 0.02, z - 0.13], [-0.3, -0.9, -0.9], [[0.9, 0.5 * u, -0.1], [-0.35 * u, 1, 0], [0.15, 0, 1], [0.35, 1, 0]]); } else if (this.mark.t < 0.55) { // follow through
      const u = 1 - smooth(0.3, 0.55, this.mark.t);
      hands([0.05 + 0.33 * u, 0.86 + 1.02 * u, 0.26 - 0.18 * u], [-0.2, -1, 0.9], [0.05 + 0.2 * u, 0.86 + 0.85 * u, -0.26 + 0.04 * u], [-0.3, -0.9, -0.9], u > 0.5 ? [[-0.2, -1, 0], [1, -0.25, -0.05], [0.2, 0, 1], [0.4, 1, 0]] : undefined);
    } else if (this.reach > 0.02) { const k = this.reach; hands([0.05 + 0.37 * k, 0.86 + 0.32 * k, 0.26 - 0.11 * k], [-1, -0.55, 0.4], [0.05 + 0.37 * k, 0.86 + 0.32 * k, -0.26 + 0.11 * k], [-1, -0.55, -0.4]); }
    if (!first || !this.arms) return;
    const S = this.sight;
    this.arms.draw(dt, S.eye, S.view, this.state === 'hands' ? grips.dribble(S.see(...this.place(this.dribble(sp, 0.16)))) : load ? grips.lift(S.see(b.x, b.y, b.z), this.lift(this.t)) : this.mark.t < 0.65 ? grips.follow(this.mark.eye, this.mark.t) : grips.wait(S.at(S.hold.got), this.reach));
  }
}
/** The bike parked beside the court makes no offers while the hands are full. */
const MUTE = { offer() { /* nothing */ } } as unknown as Prompts;
