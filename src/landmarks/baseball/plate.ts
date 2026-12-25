import * as THREE from 'three';
import { audio } from '../../core/audio';
import type { V3 } from '../../anim/rig';
import { Sketch } from '../../anim/modes';
import { stand } from '../../game/avatar';
import type { Game } from '../../game/game';
import { EYE } from '../../player/player';
import { ball as ballShape, bat as batShape, dye, GOLD, INK, PALE, Signs, snowy, Trail, type Sign } from './cues';
import { STUFF, type Ball } from './flight';
import { BAT_DROP, blend, copy, mirror, play, span, type Bat, type Move } from './moves';
import { along, breaks, contact, MARK, MEET, off, say, styleOf, SPEED, SWING, TIMING, verdict, type Hit, type Pitch, type Side } from './swing';
import { Poise } from '../courts/rooted';

/** Somebody at the plate, for every game with a bat: the mark one moves, the ring that closes, the swing and the body that makes it.
 *  The game around it throws the pitches, asks once a picture what became of them, and does the rest. */
const { abs, atan2, cos, exp, hypot, max, min, PI, sin } = Math, D = PI / 180;
const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v)), soft = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** A diamond: the back tip of home plate, the heading from there over second base (radians clockwise from north), and the ground. */
export interface Diamond { x: number; z: number; aim: number; y: (x: number, z: number) => number }
/** Metres from home toward centre field and to the right of that line, to world x and z, and back. */
export const ahead = (d: Diamond, f: number, r: number): [number, number] => { const s = sin(d.aim), c = cos(d.aim); return [d.x + s * f + c * r, d.z - c * f + s * r]; };
export const back = (d: Diamond, x: number, z: number): [number, number] => { const s = sin(d.aim), c = cos(d.aim), dx = x - d.x, dz = z - d.z; return [dx * s - dz * c, dx * c + dz * s]; };

/** Where the figure of a batter stands: metres toward the pitcher, and away from the middle of the plate. The table of the swing puts the barrel over the plate from there. */
export const BOX = { f: 0.51, r: 1.053 };
/** How the ball is drawn on its way to the plate: so many times its size. */
export const BIGGER = { hard: 1.5, big: 1.2 };
/** Metres in front of the plate where a pitch that nobody hit has gone by for certain, and where it ends: past the camera, at the wall behind. */
const PAST = -2.5, WALL = -16;

/** What became of a pitch. `dx`, `dy` are ball minus bat after the assist, `late` seconds. */
export interface Outcome { kind: 'hit' | 'miss' | 'take'; late: number; dx: number; dy: number; hit: Hit | null; ball: Ball | null; word: string; pitch: Pitch }
type Doing = 'in' | 'wait' | 'load' | 'swing' | 'stumble' | 'sit' | 'knee' | 'back' | 'reset' | 'watch' | 'trot' | 'cross' | 'run';

export interface Options {
  make?: 'hard' | 'big';
  /** Signs the game needs for itself; it puts them with `plate.signs.put(0 …)`. They are drawn below those of the plate. */
  signs?: Sign[];
}

export class Plate {
  readonly make: 'hard' | 'big';
  readonly group = new THREE.Group();
  readonly signs: Signs; private own: number;
  /** 1 right-handed, -1 left-handed. */
  side: Side = 1;
  /** The bat mark: metres to the right of the plate, and up. */
  readonly mark: { x: number; y: number } = { x: MARK.x, y: MARK.y };
  /** Share of the way to the ball that the bat takes by itself, exit speed in mph, and how much of its way a pitch has gone when the ring comes. */
  assist = 0.6; speed = SPEED; blind = 0;
  /** Every kind of pitch comes off the bat equally hard. */
  even = true;
  /** Through the batter's own eyes. */
  first = false;
  rnd: () => number = Math.random;

  /** The pitch on its way, and seconds since the hand let it go. */
  pitch: Pitch | null = null; t = 0;
  /** The swing: whether there was one, when it began and when it is over the plate, in seconds of the pitch, and what those were at the press. */
  private asked = false; private began = 0; private due = 0; private base = 0; private made: Omit<Outcome, 'ball' | 'pitch'> | null = null; private gone = false;
  private moved = 9; private free = false; private want = { x: MARK.x, y: MARK.y };

  private doing: Doing = 'wait'; private age = 0; private from = -0.95; private meets: V3 = [0, 0, 0]; private aimed = false;
  private S = new Sketch(); private F = new Sketch(); private fade = 1; private over = 0.2; private lift = 0;
  private was: Bat = { knob: [0, 0, 0], way: [0, 1, 0], on: true };
  private clock = 0; private since = 0;
  /** A bat that has been let go. */
  private falls: { v: THREE.Vector3; spin: number; y: number } | null = null;
  readonly bat = batShape(); private white: THREE.Mesh; private trail = new Trail(64);
  /** One that has gone by, and how long it has been on its way. */
  private stray: { p: Pitch; t: number } | null = null;
  private at = new THREE.Vector3(); private head = new THREE.Vector3();

  constructor(private g: Game, readonly d: Diamond, o: Options = {}) {
    this.make = o.make ?? 'hard';
    this.signs = new Signs([...(o.signs ?? []), 'shade', 'bar', 'dot', 'ring']); this.own = o.signs?.length ?? 0;
    this.white = ballShape(this.make); this.white.frustumCulled = false; this.white.receiveShadow = false; this.white.visible = false;
    this.group.add(this.white, this.trail.mesh, this.signs.mesh);
    this.group.name = 'plate'; this.group.visible = false;
    g.stage.scene.add(this.group);
  }

  /** Step into the box. */
  enter() {
    const { g } = this;
    this.side = g.store.data.counts['bat:left'] ? -1 : 1;
    this.airs = this.told = 0; this.poise.reset(); this.pitch = this.stray = null; this.falls = null; this.made = null; this.since = 0; this.moved = 0; this.free = false; this.want.x = this.mark.x = MARK.x; this.want.y = this.mark.y = MARK.y;
    g.avatar.root.add(this.bat); this.bat.visible = false; this.group.visible = true;
    copy(this.S, standing());
    { const [x, z] = ahead(this.d, BOX.f, -BOX.r * this.side); this.head.set(x, this.d.y(x, z) + 1.45, z); }
    this.go('wait', 0.55, 0.05);
  }
  /** Everything back as it was. */
  leave() {
    this.pitch = this.stray = null; this.falls = null; this.bat.removeFromParent(); this.group.visible = false; this.white.visible = false; this.trail.clear(); this.signs.clear();
  }
  /** Is the batter ready, or nearly? */
  get ready() { return this.doing === 'wait' || this.doing === 'load' || ((this.doing === 'reset' || this.doing === 'back') && this.age > 1.1); }
  get busy() { return !!this.pitch && !this.gone; }
  /** Has this pitch been swung at? */
  get swung() { return this.asked; }

  // -------------------------------------------------------------- the pitch --
  /** A pitch leaves the hand now. `t` is how long ago that was. */
  throw(p: Pitch, t = 0) {
    this.pitch = p; this.t = t; this.airs = 0; this.asked = this.gone = false; this.made = null; this.stray = null;
    this.trail.clear(); dye(this.white, !!p.gold);
    if (this.doing === 'wait' || this.doing === 'load') this.go('load', 0.12);
  }
  /** Take a pitch back that has not been hit: a menu was opened. */
  drop() { this.pitch = this.stray = null; this.trail.clear(); if (this.doing === 'load') this.go('wait', 0.3, 0.03); }

  /** Keys, stick or mouse move the mark. Keys and stick put it somewhere and let it go back; the mouse leaves it where it is. */
  steer(dt: number) {
    const { input: I, player: P, hud } = this.g, [f, r] = I.move(), s = clamp(r + (I.held('ArrowRight') ? 1 : 0) - (I.held('ArrowLeft') ? 1 : 0), -1, 1), on = hypot(f, s) > 0.12, yaw = -this.d.aim;
    const mx = this.since < 0.4 || hud.touch ? 0 : -(P.yaw - yaw), my = this.since < 0.4 || hud.touch ? 0 : P.pitch;
    if (on) { this.free = false; this.want.x = MARK.x + s * MARK.dx; this.want.y = MARK.y + f * MARK.dy; }
    else if (abs(mx) + abs(my) > 1e-4) { this.free = true; this.want.x = clamp(this.want.x + mx * 0.5, -MARK.dx * 1.3, MARK.dx * 1.3); this.want.y = clamp(this.want.y + my * 0.5, MARK.y - MARK.dy * 1.25, MARK.y + MARK.dy * 1.25); }
    else if (!this.free) { this.want.x = MARK.x; this.want.y = MARK.y; }
    const x = this.mark.x, y = this.mark.y, k = 1 - exp(-MARK.glide * dt);
    this.mark.x += (this.want.x - x) * k; this.mark.y += (this.want.y - y) * k;
    this.moved = on || abs(this.mark.x - x) + abs(this.mark.y - y) > 0.004 ? 0 : this.moved + dt;
    P.yaw = yaw; P.pitch = 0;
  }

  /** The button went down `ago` seconds before this picture. Call it after `update`. Without a pitch it is a swing at the air. */
  press(ago: number) {
    const p = this.pitch;
    if (!p || this.gone) { if (this.doing !== 'swing' && this.doing !== 'cross' && this.doing !== 'trot') { if (this.early()) return; this.from = this.param(); this.base = this.began = 0; this.due = SWING; this.aimed = false; this.asked = true; this.reels = null; this.go('swing', 0.07); this.whoosh(0.7); } return; }
    if (this.asked) return; // one swing for each
    this.asked = true;
    const { mark, side, make } = this, at = max(0, this.t - ago), late = at + SWING - p.time, A = this.assist, dx = (p.r - mark.x) * (1 - A), dy = (p.y - mark.y) * (1 - A);
    const hit = contact(late, dx, dy, p.r, this.speed * (this.even ? 1 : styleOf(p).speed), this.rnd, make, side), v = verdict(late, dx, dy, hit, make, side);
    this.made = { kind: hit ? 'hit' : 'miss', late, dx, dy, hit, word: say(v) };
    // Never the same twice in a row: far off it is the seat of the trousers or a knee, close to it a stumble, a knee, or nothing but a look at the bat.
    this.reels = hit ? null : this.another(abs(late) > TIMING[make][3][0] && !this.brisk ? FAR : NEAR);
    // The bat waits for the ball after an early swing, and hurries after a late one. Early ones are met a little farther in front, late ones deeper.
    this.base = this.t; this.began = at; this.due = hit ? max(p.time + 0.09 * min(0, late), at + 0.05) : at + SWING;
    const q = this.seen(p, hit ? this.due : p.time), n = 0.7 * (STUFF[make].r + 0.033);
    // Where the best place of the barrel has to be: beside the ball by as much as the swing was off.
    const y = max(0.38, q[1] - (hit ? clamp(dy, -n, n) : dy)), x = q[2] - (hit ? clamp(side * dx, -0.2, 0.12) * side : dx);
    this.meets = [side * x + BOX.r, y, -(q[0] - BOX.f)]; this.aimed = true;
    this.from = this.doing === 'load' || this.doing === 'wait' ? this.param() : -0.15;
    this.go('swing', this.doing === 'load' ? 0 : 0.06);
    this.whoosh(1);
  }
  /** One swing at the air between two pitches. Nobody pitches to somebody who is still swinging, so more of them would hold up the game for as long as the button is tapped. */
  private early() {
    if (!this.airs++) return false;
    if (this.airs === 2 && this.told++ < 2) this.g.hud.say('Wait for the pitch, then swing once', 3);
    return true;
  }
  private airs = 0; private told = 0;
  private whoosh(n: number) { audio.hiss(500, 0.7, 0.10 * n, 0.15, 0.03, 0.05, 'bandpass', 1500); }
  private way: V3 = [0, 0, 0];
  /** Where a pitch is. One that is met late comes in slower at the very end, or the bat would never get to it. */
  private seen(p: Pitch, t: number) { const from = max(p.time, this.began); return along(p, this.made?.hit && t > from ? from + (t - from) * 0.35 : t, this.way); }

  /** A picture later. Gives the outcome of the pitch, once. `dt` may be slowed down, `raw` is real time. */
  update(dt: number, raw: number): Outcome | null {
    this.since += raw; this.clock += dt; this.age += dt; this.fade = min(1, this.fade + dt / this.over);
    this.act();
    const p = this.pitch, q = this.stray;
    if (q && along(q.p, (q.t += dt), this.way)[0] < WALL) { this.stray = null; audio.hiss(230, 0.8, 0.13, 0.09); audio.tone(88, 0.08, 0.08, 'sine', 0, 0.002, 60); }
    if (!p || this.gone) return null;
    this.t += dt;
    const m = this.made;
    if (m?.hit) {
      if (this.t < this.due) return null;
      this.gone = true;
      const w = this.seen(p, this.due), [x, z] = ahead(this.d, max(-0.6, w[0]), w[2]), b = off(m.hit, x, this.d.y(x, z) + max(0.3, w[1]), z, this.d.aim, this.make);
      this.trail.clear(); this.white.visible = false;
      return { ...m, ball: b, pitch: p };
    }
    if (along(p, this.t, this.way)[0] > PAST) return null;
    this.gone = true; this.stray = { p, t: this.t };
    return m ? { ...m, ball: null, pitch: p } : { kind: 'take', late: 0, dx: 0, dy: 0, hit: null, word: '', ball: null, pitch: p };
  }
  /** Is this pitch over the plate, between the knees and the chest? */
  static strike(p: Pitch) { return abs(p.r) <= 0.253 && p.y >= 0.48 && p.y <= 1.09; }

  // --------------------------------------------------------------- the body --
  /** Another way to wait for each pitch. */
  private manner = 0;
  private go(what: Doing, seconds = 0.2, lift = 0) {
    if (what === 'wait') this.manner = (this.manner + 1 + Math.floor(Math.random() * 2)) % 3;
    if (seconds > 0) { copy(this.F, this.S); this.was.knob = [...bats.knob]; this.was.way = [...bats.way]; this.was.on = bats.on; }
    this.doing = what; this.age = 0; this.fade = seconds > 0 ? 0 : 1; this.over = seconds || 1; this.lift = lift;
  }
  /** Place in the table of the swing: the load goes by the pitch, from its end on the button rules. */
  private param() {
    const p = this.pitch;
    if (this.doing !== 'load' || !p) return -0.95;
    const begin = max(0, p.time - 0.95), end = p.time - 0.15;
    return -0.95 + 0.80 * clamp((this.t - begin) / (end - begin));
  }
  /** Where the swing is: up to the ball in the time there is, then as it comes. */
  private get swing() { const t = this.base + this.age; return t < this.due ? this.from * (1 - clamp((t - this.began) / max(0.02, this.due - this.began))) : t - this.due; }
  /** One movement ends in the next. */
  private act() {
    const { doing, age } = this;
    if (doing === 'load' && this.pitch && this.t > this.pitch.time + 0.12) this.go('wait', 0.5, 0.05); // let it go: the foot comes back
    if (doing === 'swing') {
      const s = this.swing;
      if (this.reels && s > 0.20) { this.go(this.reels, 0); this.reels = null; this.age = s - 0.20; } else if (s > 0.95 && !this.holds) this.go('reset', 0.12);
    }
    if ((doing === 'stumble' || doing === 'sit' || doing === 'knee') && age > span(doing)[1] - span(doing)[0]) this.go('back', 0);
    if ((doing === 'reset' || doing === 'back') && age > span(doing)[1]) { this.go('wait', 0); if (this.pitch && !this.gone && !this.asked) this.go('load', 0.15); }
    if (doing === 'cross' && age > 0.85) { this.side = -this.side as Side; this.go('wait', 0.35, 0.05); }
  }
  /** Where a swing at nothing takes the body. It goes on although the round has gone on to the next pitch. `brisk`: no time to sit down. */
  private reels: 'sit' | 'stumble' | 'knee' | null = null; private misses = Math.floor(Math.random() * 6); private last: 'sit' | 'stumble' | 'knee' | null | undefined; brisk = false;
  /** The next way to miss out of a list. Both lists have the knee, so the one after it if that was the last one. */
  private another(L: typeof FAR | typeof NEAR) { let w = L[++this.misses % L.length]; if (w === this.last) w = L[++this.misses % L.length]; return (this.last = w); }
  /** Stay in the finish and look after the ball, until `again`. */
  holds = false;
  /** Gone: the bat falls, and one watches it. */
  admire() { if (this.doing === 'swing') { this.holds = true; this.go('watch', 0.18); } }
  /** Off to first base. */
  trot() { if (this.doing === 'watch') this.go('trot', 0); }
  /** The batter runs, and the bat stays behind. The game says every frame where: metres ahead of the plate and to the right, the heading in radians clockwise from north. Call it from the act's `pose`. */
  run(dt: number, f: number, r: number, heading: number, speed: number) {
    const { g, d } = this, A = g.avatar, R = A.root, [x, z] = ahead(d, f, r);
    if (this.doing !== 'run') { this.go('run', 0); this.holds = true; A.rebase(V.set(x, d.y(x, z), z), Q.setFromAxisAngle(UP, PI / 2 - heading)); } // out of the box in the pose of the swing, not turned round at once
    R.visible = true; R.position.set(x, d.y(x, z), z); R.rotation.set(0, PI / 2 - heading, 0);
    A.update(dt, 'stand', speed); this.poise.settle(A, dt); A.part('head').getWorldPosition(this.head);
    this.hang(null, 1, dt);
  }
  /** Ready for the next one. With `cut` nobody saw what happened in between. */
  again(cut = false) {
    this.holds = false; this.falls = null; this.pitch = null; this.asked = false; this.made = null; if (cut) this.stray = null; if (!this.stray) this.trail.clear();
    if (cut) { this.poise.reset(); this.reels = null; this.go('wait', 0); this.bat.visible = true; if (this.bat.parent !== this.g.avatar.root) this.g.avatar.root.add(this.bat); } else if (this.doing === 'watch' || this.doing === 'trot' || this.doing === 'run') this.go('wait', 0.5, 0.05);
  }
  /** To the other side of the plate. It is remembered. */
  flip() {
    if (this.doing !== 'wait' || this.busy) return false;
    const C = this.g.store.data.counts; C['bat:left'] = this.side > 0 ? 1 : 0; this.g.store.touch();
    this.go('cross', 0.15);
    return true;
  }

  /** A swing is quicker than anything else that arms do. */
  private readonly poise = new Poise(2);
  /** Put the figure into its pose, and the bat into its hands. Call it from the act's `pose`. */
  pose(dt: number) {
    const { g, S, d, doing, age } = this, A = g.avatar, R = A.root;
    let s = this.side, f = BOX.f, r = -BOX.r * s, yaw = -d.aim + (s > 0 ? 0 : PI), b: Bat | null = null;
    if (doing === 'cross' || doing === 'trot') { this.walk(dt); return; }
    if (doing === 'run') return;
    const how = { clock: this.clock, calm: 0, manner: this.manner, meet: null as null | { x: number; y: number; z: number } };
    let move: Move = 'swing', t = -0.95;
    if (doing === 'wait' || doing === 'in') how.calm = soft(0, 0.6, age); else if (doing === 'load') { t = this.param(); how.calm = 1 - soft(-0.95, -0.7, t); }
    else if (doing === 'swing') { t = this.swing; if (this.aimed) how.meet = { x: this.meets[0], y: this.meets[1], z: this.meets[2] }; } else { move = doing; t = age + span(doing)[0]; }
    b = play(S, move, t, how);
    if (b) { bats.knob = [...b.knob]; bats.way = [...b.way]; bats.on = b.on; }
    if (this.fade < 1) {
      const k = soft(0, 1, this.fade);
      copy(T, this.F); blend(T, S, k, this.lift); copy(S, T);
      if (b && this.was.on) for (let e = 0; e < 3; e++) { bats.knob[e] = mix(this.was.knob[e], bats.knob[e], k); bats.way[e] = mix(this.was.way[e], bats.way[e], k); }
    }
    if (s < 0) { copy(T, S); mirror(T.p); }
    const [x, z] = ahead(d, f, r);
    R.visible = true; R.position.set(x, d.y(x, z), z); R.rotation.set(0, yaw, 0);
    A.snap(s < 0 ? T.p : S.p); this.poise.settle(A, dt); A.part('head').getWorldPosition(this.head);
    this.hang(b, s, dt);
  }
  /** The bat in the hands, or on its way to the ground. */
  private hang(b: Bat | null, s: number, dt: number) {
    const B = this.bat, R = this.g.avatar.root;
    if (b && (this.doing !== 'watch' || this.age < BAT_DROP)) {
      if (B.parent !== R) R.add(B);
      this.falls = null;
      B.position.set(bats.knob[0], bats.knob[1], bats.knob[2] * s); B.quaternion.setFromUnitVectors(UP, V.set(bats.way[0], bats.way[1], bats.way[2] * s).normalize());
      B.visible = this.doing !== 'wait' || this.since > 0.3;
      return;
    }
    if (!this.falls) {
      if (B.parent !== R) return;
      this.group.attach(B); // from here on it belongs to the world
      this.falls = { v: new THREE.Vector3(0, -0.2, 0), spin: 0, y: this.d.y(B.position.x, B.position.z) };
    }
    const q = this.falls, w = V.set(0, 1, 0).applyQuaternion(B.quaternion), low = min(B.position.y, B.position.y + w.y * 0.82) - 0.03 - q.y;
    if (low > 0 || abs(w.y) > 0.03) {
      // It falls, and lies down when one end is on the ground.
      if (low > 0) { q.v.y -= 9.81 * dt; B.position.y += min(0, max(-low, q.v.y * dt)); }
      if (low < 0.25) { q.spin = min(7, q.spin + 26 * dt); const flat = V2.set(w.x, 0, w.z).normalize(), a = w.angleTo(flat), k = min(1, (q.spin * dt) / max(1e-4, a)); w.lerp(flat, k).normalize(); B.quaternion.setFromUnitVectors(UP, w); if (w.y < 0) B.position.y = max(B.position.y, q.y + 0.03 - w.y * 0.82); else B.position.y = max(q.y + 0.03, B.position.y); if (k >= 1 && q.v.y < -0.3) { audio.tone(620, 0.05, 0.05, 'triangle', 0, 0.001, 420); q.v.y = 0; } }
    }
  }
  /** On foot: round behind the plate to the other box, or down the line to first base. */
  private walk(dt: number) {
    const { g, d, side: s, doing, age } = this, A = g.avatar, R = A.root;
    let f = BOX.f, r = -BOX.r * s, vf = 0, vr = 0;
    if (doing === 'cross') { const u = clamp(age / 0.85), a = PI * soft(0, 1, u), w = (PI * 6 * u * (1 - u)) / 0.85; f = BOX.f - 0.75 * sin(a); r = -BOX.r * s * cos(a); vf = -0.75 * cos(a) * w; vr = BOX.r * s * sin(a) * w; }
    else { const v = 3.1 * soft(0, 0.5, age), l = 3.1 * (age < 0.5 ? 2 * age ** 3 - 2 * age ** 4 : age - 0.25); f += 0.3 * 0 + l * 0.707; r += 0.30 * s + l * 0.707; vf = v * 0.707; vr = v * 0.707; }
    const [x, z] = ahead(d, f, r), h = d.aim + atan2(vr, vf), old = R.rotation.y, to = PI / 2 - h, turn = atan2(sin(to - old), cos(to - old));
    R.position.set(x, d.y(x, z), z); R.rotation.set(0, old + turn * (1 - exp(-14 * dt)), 0);
    A.update(dt, 'stand', hypot(vf, vr)); this.poise.settle(A, dt); A.part('head').getWorldPosition(this.head);
    if (doing === 'cross') { this.bat.visible = true; const h = A.hand(0); if (this.bat.parent !== h) h.add(this.bat); this.bat.position.set(-0.09, -0.066, -0.02); this.bat.quaternion.setFromUnitVectors(UP, V.set(0.75, -0.6, 0.1).normalize()); } else this.hang(null, 1, dt);
  }

  // ------------------------------------------------------------ the picture --
  /** Ball, trail, ring and mark for this moment. `quiet` leaves the mark out, while the ball is in play. `busy` slots of the game's own stay as they are. */
  draw(cam: THREE.PerspectiveCamera, quiet = false) {
    const { signs: S, own: O, trail, white, d, pitch: p } = this, C = cam.position, px = (2 * Math.tan((cam.fov * D) / 2)) / innerHeight;
    for (let i = 0; i < 4; i++) S.hide(O + i);
    white.visible = false;
    const on = !!p && !this.gone, late = this.stray;
    let pull = 0, faint = 0.55;
    if (!on && late) { // on past the camera
      const w = along(late.p, late.t, this.way), [x, z] = ahead(d, w[0], w[2]), g0 = d.y(x, z), k = soft(-9.5, -6, w[0]);
      white.visible = true; white.position.set(x, g0 + w[1], z); white.scale.setScalar(STUFF[this.make].r * BIGGER[this.make]); this.spinning(late.p, styleOf(late.p).turn);
      if (k > 0) { trail.add(x, g0 + w[1], z, 0.25); S.put(O, x, g0 + 0.03, z, 0.14, 0.45 * k); }
      faint *= soft(-7, -1, w[0]);
    }
    if (on) {
      const w = this.seen(p, this.t), q = styleOf(p), [x, z] = ahead(d, w[0], w[2]), g0 = d.y(x, z), y = g0 + max(0.05, w[1]), size = STUFF[this.make].r * BIGGER[this.make], tint = q.tint, tail = p.gold ? GOLD : tint, left = p.time - SWING - this.t;
      white.visible = true; white.position.set(x, y, z); white.scale.setScalar(size); this.spinning(p, q.turn);
      trail.color.setRGB(tail[0], tail[1], tail[2]); trail.add(x, y, z, 0.25);
      S.put(O, x, g0 + 0.03, z, size * 2.6, 0.45);
      const show = this.blind * p.time;
      if (this.t > show) {
        // The ring closes where bat and ball meet, just when it is time to swing, and springs back a little when the moment has gone. Through the batter's eyes it closes on the ball.
        const k = max(0, left) / max(0.05, p.time - SWING - show), a = soft(show, show + 0.16, this.t) * (left < 0 ? 1 + left / 0.08 : 1), now = soft(0.05, 0.01, left), [X, Z] = ahead(d, MEET, p.r), Y = d.y(X, Z) + p.y, n = breaks(p);
        pull = this.assist * soft(show, show + 0.35, this.t);
        if (!this.asked && left > -0.08) {
          const c = [mix(tint[0], GOLD[0], now), mix(tint[1], GOLD[1], now), mix(tint[2], GOLD[2], now)] as const, r = 0.115 + 0.62 * k + 0.6 * max(0, -left);
          S.put(O + 2, X, Y, Z, 0.022, 0.55 * a);
          if (this.first) S.put(O + 3, x, y, z, 0.07 + 0.9 * k, a, c, n.a, n.k); else S.put(O + 3, X, Y, Z, r, a, c, n.a, n.k * (1 - now));
        }
      }
    }
    trail.draw(C, 7 * px, 0.045, on || late ? faint : 0);
    if (quiet || this.first || this.doing === 'cross') return;
    // The mark: clear while one moves it, faint while one waits. With a pitch on its way it goes along as far as the assist takes it.
    const X = this.mark.x + (p ? (p.r - this.mark.x) * pull : 0), Y = this.mark.y + (p ? (p.y - this.mark.y) * pull : 0), [x, z] = ahead(d, MEET, X), a = (this.asked ? 0.7 * (1 - soft(0, 0.3, this.age)) : max(on ? 0.62 : 0.34, 0.95 * (1 - soft(0.7, 1.5, this.moved)))) * soft(0.4, 1, this.since);
    S.put(O + 1, x, d.y(x, z) + Y, z, 0.19, a, snowy() ? INK : PALE, this.side > 0 ? -0.10 : PI + 0.10, 0.75, 0.20);
  }
  /** Seams that turn the way this pitch does. */
  private spinning(p: Pitch, [a, b, c]: readonly [number, number, number]) {
    const n = hypot(a, b, c), s = sin(this.d.aim), q = cos(this.d.aim); // right is (q, s), toward home is (-s, q)
    this.white.quaternion.setFromAxisAngle(V.set(q * a - s * c, b, s * a + q * c).normalize(), n * 2 * PI * this.t + (p.seed ?? 0));
  }
  /** Where the eyes of the batter are, for the first person: in the head, wherever that is. */
  eyes() { const s = this.head, l = 0.11; return this.at.set(s.x + sin(this.d.aim) * l, s.y + 0.10, s.z - cos(this.d.aim) * l); }
  /** Where bat and ball meet, and how much the eyes go there: from the moment the bat moves until it is through. */
  gaze() {
    if (this.doing !== 'swing' || !this.aimed) return null;
    const t = this.swing, k = soft(-0.12, -0.02, t) * (1 - soft(0.05, 0.22, t)), [x, z] = ahead(this.d, BOX.f - this.meets[2], (this.meets[0] - BOX.r) * this.side);
    return k > 0.01 ? { x, y: this.d.y(x, z) + this.meets[1], z, k } : null;
  }
  /** Keep the player in the box, whatever keys are held. */
  stay() { const P = this.g.player, [x, z] = ahead(this.d, BOX.f, -BOX.r * this.side); P.x = x; P.z = z; P.y = this.d.y(x, z); P.vx = P.vy = P.vz = 0; P.grounded = true; P.eyeY = P.y + EYE; }

  /** For tests. */
  peek() { return { doing: this.doing, age: this.age, t: this.t, pitch: this.pitch, asked: this.asked, due: this.due, made: this.made, mark: { ...this.mark }, side: this.side }; }
}
/** The ways to miss. */
const FAR = ['sit', 'knee'] as const, NEAR = ['stumble', null, 'knee'] as const;
/** What the bat shows now, before it is mirrored; and a sketch for passing. */
const bats: Bat = { knob: [0.1, 1, 0.2], way: [0, 1, 0], on: false }, T = new Sketch();
const UP = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), V = new THREE.Vector3(), V2 = new THREE.Vector3();
function standing() { const S = new Sketch(), p = stand(); S.rest(); S.p.hip = [...p.hip]; return S; }
