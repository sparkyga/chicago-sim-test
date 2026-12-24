import * as THREE from 'three';
import { audio } from '../../../core/audio';
import { key, type Key } from '../../../core/input';
import { stand, type Pose } from '../../../game/avatar';
import type { Act, Game } from '../../../game/game';
import { EYE } from '../../../player/player';
import { inCut } from '../ground';
import { AIM, HOME, YAW_OUT, diamondY, fence, fieldY, fromHome, toHome } from '../plan';
import type { Crowd } from './crowd';
import { DOTS, MEETS, RING, SHADE, Signs, SPOT, Trail, Words, ball as ballShape, bat as batShape, snowy } from './draw';
import { FEET, MPH, STEP, carry, step, tamed, type Ball } from '../../baseball/flight';
import { Park, type Event } from './park';
import { batter, between, SWING, WHOLE } from './stance';
import { along, contact, LOFT, MEET, NAMES, nameOf, off, RIGHT, round, verdict, type Aim, type Hit, type Kind, type Pitch } from './swing';
import { EVERY, WINDUP, type Team, type Track } from './team';

/** Batting practice: ten pitches, one button, real air. */
export type Mark = 'homer' | 'hit' | 'out' | 'foul' | 'miss' | 'take';
export interface Score { marks: Mark[]; hits: number; homers: number; /** Feet. */ longest: number }
/** Whoever shows the round: the scoreboard. */
export interface Boards { round(s: Score, last: string): void; homer(feet: number, where: string): void; idle(): void }

/** An act that tells a test how things stand. */
export interface Play extends Act { peek: () => ReturnType<Batting['peek']> }
type Phase = 'ready' | 'windup' | 'pitch' | 'flight' | 'over';
const PITCHES = 10, D = Math.PI / 180;
const { min, max, abs, hypot, exp, sin, cos, atan2 } = Math;
const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v)), soft = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, lag = (rate: number, dt: number) => 1 - exp(-rate * dt);
/** Where the batter stands: metres toward the pitcher and to the left of the plate. */
const BOX = { f: 0.42, r: -0.97 };
/** Colours of the three pitches, for the trail and the ring. The ring turns gold when it is time to swing, as it does on the tennis courts. */
const TINT: Record<Kind, [number, number, number]> = { fastball: [0.97, 0.96, 0.92], changeup: [0.55, 0.83, 1], curveball: [1, 0.62, 0.74] }, GOLD = [1, 0.58, 0.07];
const SWINGS: Key = key('Space', 'Space', 'Swing'), AGAIN: Key = key('Space', 'Space', 'Another round'), LEAVE: Key = key('KeyE', 'E', 'Leave'), VIEW: Key = key('KeyV', 'V', 'View'), AIMS: Key = key('KeyW', 'W S', 'Aim');
const thousand = (n: number) => Math.round(n).toLocaleString('en-US');

/** What will come of a hit, worked out the moment it leaves the bat. */
interface Forecast extends Track { homer: boolean; foul: boolean; /** Metres it would carry, and where and when it first touches something. */ far: number; x: number; z: number; t: number; /** Worth flying after. */ long: boolean; /** Likely to come down outside. */ street: boolean; /** Feet from the plate where a ball on the ground would stop. */ stop: number }

export class Batting {
  private act: Play;
  on = false;
  private phase: Phase = 'ready';
  private t = 0; private wait = 0; private pause = 0;
  private pitches: Pitch[] = [];
  private score: Score = { marks: [], hits: 0, homers: 0, longest: 0 };
  private aim: Aim = { up: LOFT.start, side: 0 }; private moved = 9; private push = 0;
  /** Seconds since the swing began (or -1), when it meets the ball (-1 not swung yet, -2 it will miss, -3 it has), how late it was, what it makes of it, and how high over the ground. */
  private swing = -1; private due = -1; private late = 0; private hit: Hit | null = null; private meets = 0.85;
  private ball: Ball | null = null; private park: Park; private fore: Forecast | null = null; private acc = 0; private end = 0; private touched = false; private held = false; private where = '';
  /** Length of the hit in feet: to the first touch of the ground, or as far as it would have carried. 0 on the ground. */
  private feet = 0;
  /** The world slows down for a moment when everything went into the ball. */
  private slow = 0;
  private clock = 0; private since = 0; private from: Pose = stand();
  /** Swings since the last home run, and rounds in this visit. */
  private waited = 0; private rounds = 0; private said = false; private told = false; private roar = false;
  /** Kinds of pitches that have been named in this visit. */
  private named = new Set<Kind>(['fastball']);
  private first = false; private foot: 'first' | 'third' = 'first';
  private broken = false; private pressed = { t: -1e9 }; private tapped = false;

  private bat = batShape(); private white = ballShape(); private trail = new Trail(); private signs = new Signs(); private words: Words;
  private group = new THREE.Group();
  /** Where the camera is and which way it looks, with the speed of both. */
  private eye = new THREE.Vector3(); private drift = new THREE.Vector3(); private look = new THREE.Vector3(0, 0, -1); private turn = new THREE.Vector3(); private fov = 60; private cut = true;

  constructor(private g: Game, private team: Team, private crowd: Crowd, private boards: Boards, private rnd: () => number = Math.random) {
    this.park = new Park(g.world);
    this.park.say = (e, b) => this.heard(e, b);
    this.words = new Words(g);
    this.group.add(this.white, this.trail.mesh, this.signs.mesh);
    this.group.name = 'batting'; this.group.visible = false;
    this.white.frustumCulled = false; this.white.receiveShadow = false;
    g.stage.scene.add(this.group);
    this.act = { title: 'Batting practice', keys: [], why: 'Finish the round first, or leave it with E', update: (dt) => this.update(dt), view: (dt, cam) => this.view(dt, cam), pose: (dt) => this.pose(dt), cancel: () => this.clean(), peek: () => this.peek() };
    // The moment of a press, which may lie anywhere between two pictures.
    const note = () => { this.pressed.t = performance.now(); };
    addEventListener('keydown', (e) => { if (!e.repeat && (e.code === 'Space' || e.code === 'Enter')) note(); }, true);
    addEventListener('pointerdown', note, true);
    // On a phone a tap on the picture swings as well as the button does: the ring is what one looks at. The left side belongs to the stick.
    g.stage.renderer.domElement.addEventListener('pointerdown', (e) => { if (this.on && e.pointerType === 'touch' && e.clientX > innerWidth * 0.46) this.tapped = true; });
    // A long one in a round that is still going must not be lost with the page.
    addEventListener('pagehide', () => { const { best } = g.store.data; if (this.on && this.score.longest > (best.homer ?? 0)) { best.homer = this.score.longest; g.store.touch(); g.store.flush(); } });
    g.each.push((dt) => {
      if (this.on && !g.input.active) this.broken = true; // a menu is open
      if (this.on) this.words.update(dt);
    });
  }

  peek() { const b = this.ball; return { phase: this.phase, t: this.t, n: this.score.marks.length, score: this.score, pitch: this.pitches[this.score.marks.length] as Pitch | undefined, swing: this.swing, late: this.late, aim: { ...this.aim }, ball: b && { x: b.x, y: b.y, z: b.z, state: b.state, t: b.t }, fore: this.fore, first: this.first, feet: this.feet, where: this.where, team: this.team, waited: this.waited }; }

  /** Is the player close enough to the plate, and free? */
  offer() {
    const { g } = this, P = g.player, d = hypot(P.x - HOME.x, P.z - HOME.z);
    if (this.on || g.act || !g.garage.walking || d > 2.6 || abs(P.y - fieldY(P.x, P.z)) > 0.6 || !g.claims.free('wrigley', 'batting')) return;
    g.prompts.offer({ label: 'Step up to the plate', dist: d * 0.6, act: () => this.start() });
  }

  // ------------------------------------------------------------------ round --
  start() {
    if (!this.g.claims.take('wrigley', 'batting')) return; // the park is busy with something else
    const { g } = this, C = g.stage.camera, P = g.player, how = g.store.data.counts['how:bat'] ?? 0, v = g.garage.current, [mx, mz] = fromHome(9, 0);
    // No jetpack on the back, and no bicycle between the pitcher and the plate.
    if (v && (g.garage.riding || hypot(v.x - mx, v.z - mz) < 17)) g.garage.forget();
    this.act.why = g.hud.how('Finish the round first, or leave it with E', 'Finish the round first, or tap Leave');
    this.on = true; this.broken = this.tapped = false; this.first = false; this.foot = g.store.data.camera.foot;
    this.since = 0; this.said = this.told = false; this.clock = 0;
    this.aim = { up: LOFT.start, side: 0 }; this.moved = 0;
    this.from = stand();
    this.eye.copy(C.position); this.look.set(0, 0, -1).applyQuaternion(C.quaternion); this.drift.set(0, 0, 0); this.turn.set(0, 0, 0); this.fov = C.fov; this.cut = false;
    g.avatar.root.add(this.bat);
    this.group.visible = true;
    P.autoRun = false; P.vx = P.vy = P.vz = 0;
    this.deal(!g.games.rounds('homer') && !this.rounds);
    this.wait = 1.5;
    // Once through the numbers now, so that the first hit does not have to wait for them.
    const p = this.pitches[0], h = contact(0.03, this.aim, p, 0, () => 0.5)!; for (let i = 0; i < 3; i++) this.forecast(off({ ...h, up: (8 + i * 14) * D }, p));
    this.named = new Set(how < 3 ? ['fastball'] : ['fastball', 'changeup', 'curveball']);
    if (how < 3) { g.store.data.counts['how:bat'] = how + 1; g.store.touch(); g.hud.say(g.hud.how('Swing when the ring closes', 'Tap Swing when the ring closes. The stick aims.'), 6); }
    g.act = this.act;
    this.tell();
  }
  private deal(first: boolean) {
    this.pitches = round(this.rnd, first);
    this.score = { marks: [], hits: 0, homers: 0, longest: 0 };
    this.next(true);
    this.boards.round(this.score, '');
  }
  /** Ready for the next pitch. */
  private next(fresh = false) {
    this.phase = 'ready'; this.t = 0; this.wait = fresh ? 0.9 : 0.55 + this.pause; this.pause = 0;
    this.due = -1; this.hit = null; this.held = false;
    if (this.fore && !fresh && hypot(this.eye.x - HOME.x, this.eye.z - HOME.z) > 16) { this.cut = true; this.words.clear(1); }
    this.ball = null; this.fore = null; this.trail.clear();
    this.team.home();
  }

  /** Everything back as it was. */
  private clean() {
    if (!this.on) return;
    const { g } = this, P = g.player;
    if (this.phase !== 'over' && this.score.longest > (g.games.best('homer') ?? 0)) this.book();
    this.on = false;
    this.bat.removeFromParent(); this.group.visible = false; g.avatar.part('head').visible = true;
    this.trail.clear(); this.signs.clear(); this.words.clear();
    this.ball = null; this.fore = null; this.swing = -1; this.phase = 'ready';
    this.team.rest(); this.team.home(); this.boards.idle();
    g.claims.give('wrigley', 'batting');
    g.stage.zoom = 0; g.stage.lens(); g.rig.cut();
    g.store.data.camera.foot = this.foot;
    P.vx = P.vy = P.vz = 0; P.yaw = YAW_OUT; P.pitch = 0; P.eyeY = P.y + EYE; P.autoRun = false;
  }
  private leave() { this.g.act = null; this.clean(); }

  /** Put a round into the books: the longest hit, and a little XP, both looked after by the list of games. */
  private book() { if (this.score.longest > 0) this.g.games.result('homer', this.score.longest); }

  // ------------------------------------------------------------------- step --
  private update(raw: number) {
    const { g } = this, I = g.input;
    if (I.hit('KeyE')) { I.eat('KeyE'); this.leave(); return; }
    if (I.hit('KeyV')) { this.first = !this.first; g.store.data.camera.foot = this.foot; this.cut = this.phase !== 'flight'; }
    if (raw <= 0) return;
    this.clock += raw; this.since += raw;
    // A menu in the middle of a pitch: he throws that one again.
    if (this.broken) { this.broken = false; if (this.phase === 'windup' || this.phase === 'pitch') { this.team.rest(); this.next(true); this.swing = -1; } }
    let dt = raw;
    if (this.slow > 0) { this.slow -= raw; dt = raw * 0.12; }
    this.t += dt;
    this.aiming(raw);
    const go = I.hit('Space') || I.hit('Mouse0') || I.hit('Enter') || (this.tapped && this.phase !== 'flight' && this.phase !== 'over');
    this.tapped = false;
    if (go) { I.eat('Space'); I.eat('Mouse0'); I.eat('Enter'); }
    if (this.swing >= 0 && !(this.due > 0 && this.phase === 'pitch') && (this.swing += dt) > WHOLE && this.phase !== 'flight') this.swing = -1;
    if (this.phase === 'ready') {
      if (go) this.press(0, raw);
      if (this.t > this.wait) { this.phase = 'windup'; this.t = 0; this.team.wind(); }
    } else if (this.phase === 'windup') {
      if (go) this.press(0, raw);
      if (this.t >= WINDUP) { this.phase = 'pitch'; this.t -= WINDUP; this.trail.clear(); audio.hiss(900, 0.8, 0.05, 0.16, 0, 0.03, 'bandpass', 1700); this.thrown(); }
    }
    if (this.phase === 'pitch') this.pitching(go, raw); else if (this.phase === 'flight') this.flying(go, dt); else if (this.phase === 'over') { if (go && this.t > 0.8) { this.deal(false); } }
    this.stay();
    this.draw();
    this.act.keys = this.phase === 'over' ? [AGAIN, LEAVE, VIEW] : g.hud.touch ? [SWINGS, LEAVE, VIEW] : [SWINGS, AIMS, LEAVE, VIEW];
    this.act.note = this.note();
  }
  /** The ball has left the hand. A kind that is new gets its name, once. */
  private thrown() {
    const p = this.pitches[this.score.marks.length], [x, z] = fromHome(18.3, 1.9); // beside the pitcher, clear of the ball
    this.meets = p.y;
    if (this.named.has(p.kind)) return;
    this.named.add(p.kind); this.words.say(2, NAMES[p.kind], x, fieldY(x, z) + 1.35, z, 1.4);
  }
  private note() {
    const s = this.score, n = s.marks.length, hits = `${s.hits} ${s.hits === 1 ? 'hit' : 'hits'}`, over = this.phase === 'over';
    // Short on a phone, where a wide card would lie on the buttons. How far a ball went is written where it comes down, and on the scoreboard.
    if (this.g.hud.touch) return over ? `${hits}${s.homers ? `, ${s.homers} HR` : ''}${s.longest ? `, ${s.longest} ft` : ''}` : `${min(PITCHES, n + 1)} of ${PITCHES}, ${hits}`;
    const long = s.longest ? `, longest ${s.longest} ft` : '';
    return over ? `${hits}, ${s.homers} out of the park${long}` : `Pitch ${min(PITCHES, n + 1)} of ${PITCHES}, ${hits}${long}`;
  }
  /** The player stands in the box, whatever keys are held. */
  private stay() { const P = this.g.player, [x, z] = fromHome(BOX.f, BOX.r); P.x = x; P.z = z; P.y = fieldY(x, z); P.vx = P.vy = P.vz = 0; P.grounded = true; P.eyeY = P.y + EYE; P.yaw = YAW_OUT; P.pitch = 0; }

  /** Direction keys, stick or mouse move the aim a little. */
  private aiming(dt: number) {
    const { input: I, player: P, hud } = this.g, [f, r] = I.move(), side = clamp(r + (I.held('ArrowRight') ? 1 : 0) - (I.held('ArrowLeft') ? 1 : 0), -1, 1), want = hypot(f, side) > 0.12;
    this.push = want ? min(1, this.push + dt * 2.2) : 0;
    const k = (0.35 + 0.65 * this.push) * dt, up0 = this.aim.up, side0 = this.aim.side, mx = this.since < 0.4 || hud.touch ? 0 : -(P.yaw - YAW_OUT), my = this.since < 0.4 || hud.touch ? 0 : P.pitch;
    this.aim.up = clamp(this.aim.up + f * 34 * D * k + my * 0.5, LOFT.low, LOFT.high);
    this.aim.side = clamp(this.aim.side + side * 20 * D * k + mx * 0.3, -LOFT.side, LOFT.side);
    this.moved += dt;
    if (this.phase === 'flight' || this.phase === 'over') return;
    if (abs(this.aim.up - up0) + abs(this.aim.side - side0) > 0.02 * D) { this.moved = 0; const [x, y, z] = this.reach(1); this.words.say(2, nameOf(this.aim.up), x, y + 0.25, z, 0.9); }
  }
  /** A point on the line of the aim, `k` from 0 at the plate to 1 at its end. */
  private reach(k: number): [number, number, number] {
    const l = 1.1 + k * 7.6, a = this.aim, side = -25 * D * 0.5 + a.side, h = l * cos(a.up), [x, z] = fromHome(MEET + h * cos(side), h * sin(side));
    return [x, fieldY(x, z) + 0.95 + l * sin(a.up) - 0.012 * l * l * cos(a.up), z];
  }

  /** The button. `t` is the time in the pitch, `dt` the length of this picture. */
  private press(t: number, dt: number) {
    const ago = clamp((performance.now() - this.pressed.t) / 1000, 0, dt);
    if (this.phase !== 'pitch') { if (this.swing < 0 || this.swing > 0.36) { this.swing = 0; this.due = -1; this.whoosh(0.7); } return; }
    if (this.due !== -1 || (this.swing >= 0 && this.swing < 0.3)) return; // one swing for each
    const p = this.pitches[this.score.marks.length], at = t - ago;
    this.late = at - (this.g.hud.touch ? 0.045 : 0.02) + SWING - p.time;
    const c = this.g.stage.conditions.wind, w = tamed([c[0], c[1]]), into = max(0, -(w[0] * sin(AIM) - w[1] * cos(AIM)));
    // Wind in the face is made good in part, so that a home run stays possible. So is a long wait for one, most of all for the very first, but only for
    // a swing that is a little off: nobody's longest hit is a present.
    const patience = (this.g.quests.has('homerun') ? min(0.05, 0.004 * this.waited) : min(0.12, 0.008 * this.waited)) * min(1, abs(this.late) / 0.012);
    this.hit = contact(this.late, this.aim, p, 0.005 * into + patience, this.rnd);
    this.waited++;
    this.whoosh(1);
    this.swing = 0;
    // The bat waits for the ball after an early swing, and hurries after a late one. Early ones are met a little further in front, late ones deeper,
    // and there the bat is turned to where the ball is going to be.
    this.began = at; this.due = this.hit ? max(p.time + 0.09 * min(0, this.late), at + 0.05) : -2;
    if (!this.hit) return;
    const [f, y] = this.seen(p, this.due);
    this.meets = max(0.4, y); this.turned = clamp(Math.asin(clamp((0.6 - f) / 0.578, -1, 1)) + 0.16, -0.6, 1.1);
  }
  /** Time in the pitch at which the swing began, and how much further round or back than usual the bat is when it meets the ball. */
  private began = 0; private turned = 0;
  /** Where the pitch is after `t` seconds. One that is met late comes in slower at the very end, or the bat would never get to it. */
  private seen(p: Pitch, t: number) { const from = max(p.time, this.began); return along(p, this.due > 0 && t > from ? from + (t - from) * 0.35 : t, this.way); }
  private whoosh(n: number) { audio.hiss(500, 0.7, 0.10 * n, 0.15, 0.03, 0.05, 'bandpass', 1500); }

  private pitching(go: boolean, raw: number) {
    const p = this.pitches[this.score.marks.length];
    if (go) this.press(this.t, raw);
    if (this.due > 0) {
      this.swing = SWING * clamp((this.t - this.began) / max(0.02, this.due - this.began));
      if (this.t >= this.due) { this.meet(p); return; }
    }
    if (this.due === -2 && this.t > p.time) { this.due = -3; this.tellSwing(1.2); }
    if (this.t < p.time + 0.55) return;
    // It has gone by.
    audio.hiss(260, 0.8, 0.10, 0.09); // the pad behind the plate
    this.count(this.due === -3 ? 'miss' : 'take');
  }
  /** A word about a swing stands in the middle of the screen, over the plate, and stays there while the camera goes after the ball. */
  private tellSwing(seconds: number, more = '') { this.words.say(0, verdict(this.late) + more, NaN, this.first ? 0.42 : !this.g.hud.touch ? 0.45 : innerWidth < innerHeight ? 0.38 : 0.43, 0, seconds); }

  /** Bat on ball. */
  private meet(p: Pitch) {
    const { g } = this, h = this.hit!, e = abs(this.late), way = this.seen(p, this.due);
    const b = (this.ball = off(h, p)), [x, z] = fromHome(max(-0.6, way[0]), way[2]);
    b.x = x; b.z = z; b.y = fieldY(x, z) + max(0.3, way[1]);
    this.swing = SWING; this.phase = 'flight'; this.t = 0; this.acc = 0; this.end = 0; this.touched = this.roar = false; this.where = ''; this.feet = 0;
    this.park.reset(); this.park.wind = tamed(g.stage.conditions.wind);
    this.fore = this.forecast(b);
    const sweet = e < RIGHT && h.up > -5 * D && h.up < 45 * D;
    if (sweet) this.slow = 0.1;
    this.trail.clear(); this.trail.color.setRGB(1, 1, 1);
    // A clean hit cracks, a bad one only clacks.
    const solid = clamp((h.v / MPH - 50) / 45);
    audio.play('crack', 0.45 + 0.55 * solid); if (sweet) { audio.tone(150, 0.30, 0.16, 'sine', 0, 0.001, 70); audio.hiss(3200, 0.9, 0.25, 0.05, 0, 0.001); }
    if (g.hud.touch) navigator.vibrate?.(sweet ? 35 : 12);
    g.fx.burst(b.x, b.y, b.z, sweet ? 9 : 4, 2.2, { size: 0.03, life: 0.35, color: 0xf3ead6, alpha: 0.8, fall: 5 });
    this.tellSwing(0.95);
    this.team.chase(this.fore);
    if (this.fore.homer || (this.fore.long && this.fore.far > 100)) audio.play('cheer', 0.12 * min(1, this.crowd.fans.length / 15)); // they see it coming
  }

  /** Follow a copy of the ball over the field at once, for the camera and the fielders. */
  private forecast(b: Ball): Forecast {
    const q = { ...b }, p = new Park(null), pts: number[] = [];
    let down = -1, t = 0;
    p.wind = this.park.wind;
    const c = carry(b, fieldY(HOME.x, HOME.z), p.wind), f: Forecast = { pts, down, over: false, homer: false, foul: false, far: hypot(c.x - HOME.x, c.z - HOME.z), x: c.x, z: c.z, t: c.t, long: false, street: !inCut(c.x, c.z), stop: 0 };
    for (let i = 0; i < 9 / STEP && q.state !== 'rest' && !p.gone; i++) {
      if (t <= 0) { pts.push(q.x, q.y, q.z); t = EVERY; }
      step(q, p); t -= STEP;
      if (down < 0 && q.hits > 0) { down = pts.length / 3; f.x = q.x; f.z = q.z; f.t = q.t - b.t; }
    }
    pts.push(q.x, q.y, q.z);
    f.down = down; f.over = p.gone; f.homer = p.homer; f.foul = p.ruling === 'foul';
    f.long = !f.foul && (f.homer || (f.t > 2 && f.far > 62)); f.stop = hypot(q.x - HOME.x, q.z - HOME.z) * FEET;
    return f;
  }

  private flying(go: boolean, dt: number) {
    if (this.end) { this.move(dt); if ((this.end -= dt) <= 0) this.count(this.result()); return; }
    // A second press skips the rest.
    if (go && this.t > 0.7) { for (let i = 0; i < 110 && !this.end; i++) { this.t += 0.1; this.team.update(0.1, this.ball); this.move(0.1); this.judge(); } this.end = 0.35; return; }
    this.move(dt); this.judge();
  }
  /** Let the ball go on for a while, until somebody has it. */
  private move(dt: number) {
    const b = this.ball!, P = this.park, gap = this.fore!.long ? 1.1 : 0.45;
    if (this.held) return;
    this.acc += dt;
    while (this.acc >= STEP && b.state !== 'rest') { this.acc -= STEP; step(b, P); if (b.state === 'fly') this.trail.add(b.x, b.y, b.z, gap); }
    if (P.homer && b.hits && !this.touched) { this.touched = true; this.landed = this.t; }
    if (P.gone || P.homer || this.t < 0.4) return;
    const q = this.team.reach(b.x, b.y, b.z);
    if (!q) return;
    this.held = true; P.ruling = 'fair';
    if (!this.touched) { this.feet = this.now; audio.hiss(520, 0.9, 0.5 * audio.near(b.x, b.z, 260), 0.05, 0, 0.001); }
    b.x = q.x; b.z = q.z; b.y = q.y + 1.35; b.vx = b.vy = b.vz = 0;
  }
  private landed = 0;
  /** Feet from the plate to the ball. */
  private get now() { const b = this.ball!; return Math.round(hypot(b.x - HOME.x, b.z - HOME.z) * FEET); }
  /** Is it clear what has come of it? Then give it a moment on the screen. */
  private judge() {
    const P = this.park, b = this.ball!, f = this.fore!, rest = b.state === 'rest', since = this.t - this.landed;
    if (P.homer) {
      if (!this.feet && (this.touched || rest)) { this.feet = max(Math.round(f.far * FEET), this.where ? 0 : Math.round(fence(0).d)); this.words.say(1, `${this.feet} ft`, b.x, b.y + 1.5, b.z, 2.6, true); }
      if (rest || (this.touched && (since > 0.45 || P.street)) || this.t > 8) this.homer();
      return;
    }
    // While the word about the swing is still there, a foul goes into the same line.
    if (P.ruling === 'foul') { if (this.t < 0.7) this.tellSwing(0.95, ', foul'); else { this.words.clear(0); this.words.say(1, 'Foul', b.x, b.y + 1.2, b.z, 1); } this.end = this.t < 1 ? 0.95 : 0.6; return; }
    const caught = this.held && !this.touched;
    // A ball on the ground is worth watching until it is through the infield, or not.
    if (!this.held && !rest && !(this.touched && since > 0.35 && (this.feet > 0 || (this.now > 165 && this.t > 1.3) || (f.stop < 165 && this.t > 1.7))) && this.t < 8) return;
    this.end = caught ? 1 : 0.95;
    const ft = this.feet || this.now;
    this.words.say(1, caught ? `Caught, ${ft} ft` : this.where === 'ivy' ? `Off the ivy, ${ft} ft` : `${ft} ft`, b.x, max(b.y, fieldY(b.x, b.z)) + 1.6, b.z, this.end + 0.2);
    if (caught) { if (ft > 330) audio.play('aww', 0.5 * this.loud); } else if (this.result() === 'hit') this.crowd.react('clap', 1.8, ft > 300 ? 0.8 : 0.35);
  }
  /** How loud the people in the seats are together. */
  private get loud() { return min(1, this.crowd.fans.length / 14); }
  private homer() {
    const { g } = this, b = this.ball!, P = this.park, S = g.store.data, k = P.street ? (b.x > -372 ? 'onto Sheffield Avenue' : 'onto Waveland Avenue') : this.where || 'into the bleachers';
    this.end = 1.35; this.waited = 0;
    this.boards.homer(this.feet, k);
    // The very first one: the card of the quest takes the place of the one here, and the pitcher waits until it has been read.
    if (!g.quests.has('homerun')) { g.quests.complete('homerun'); this.pause = 2.4; }
    g.hud.announce('Home run', k[0].toUpperCase() + k.slice(1), '', true); // how far is written where it came down
    if (P.street && !S.counts.waveland) { S.counts.waveland = 1; g.store.touch(); g.progress.gain(100, `Hit one ${k}`); }
  }
  private result(): Mark {
    const P = this.park;
    if (P.homer) return 'homer';
    if (P.ruling === 'foul') return 'foul';
    if (this.held && !this.touched) return 'out';
    // Whatever gets out of the infield counts.
    return max(this.feet, this.now) > 150 ? 'hit' : 'out';
  }

  /** What the park has to say about the ball. */
  private heard(e: Event, b: Ball) {
    const near = audio.near(b.x, b.z, 330), d = Math.round(hypot(b.x - HOME.x, b.z - HOME.z) * FEET);
    if (this.park.homer && !this.roar) { this.roar = true; this.crowd.react('cheer', 5); audio.play('cheer', 0.9 * this.loud); } // the moment it is over the wall
    if ((e === 'fair' || e === 'foul') && !this.touched) { this.touched = true; this.landed = this.t; }
    if (e === 'fair') { if (b.state !== 'roll') audio.hiss(230, 0.8, 0.5 * near, 0.07); if (!this.feet && this.hit && this.hit.up > 5 * D && !this.where) this.feet = d; }
    if (e === 'ivy') { this.touched = true; this.landed = this.t; this.where ||= 'ivy'; if (!this.feet) this.feet = d; audio.hiss(1900, 0.6, 0.45 * near, 0.2, 0, 0.01); }
    if (e === 'basket' || e === 'pole') this.feet = 0; // it may have brushed something on the way: the length is that of a home run
    if (e === 'basket') { this.where = 'into the basket. That counts here'; audio.tone(620, 0.12 * near, 0.5, 'triangle', 0, 0.002); audio.hiss(3000, 0.8, 0.3 * near, 0.18); this.touched = true; this.landed = this.t; }
    if (e === 'pole') { this.where = 'off the foul pole'; for (const f of [517, 1240, 1930]) audio.tone(f, 0.22 * near + 0.03, 1.4, 'triangle', 0, 0.001); this.touched = true; this.landed = this.t; }
    if (e === 'thud' && !this.park.homer) audio.hiss(180, 0.8, 0.4 * near, 0.09);
    if (e === 'thud' && this.park.homer) audio.hiss(300, 0.8, 0.5 * near, 0.12);
    if (e === 'street' && this.park.homer && this.rnd() < 0.3) for (let i = 0; i < 3; i++) audio.tone(440, 0.018, 0.22, 'square', 1.6 + i * 0.5, 0.01, 520); // somebody's car alarm
  }

  /** Write a pitch into the score and go on. */
  private count(m: Mark) {
    const s = this.score, { g } = this;
    s.marks.push(m);
    if (m === 'homer') s.homers++;
    if (m === 'homer' || m === 'hit') s.hits++;
    if ((m === 'homer' || m === 'hit' || m === 'out') && this.feet > s.longest) s.longest = this.feet;
    this.boards.round(s, m);
    if (s.marks.length < PITCHES) {
      this.next();
      if (s.marks.length === 1) this.tell();
      // One more word for whoever has not found the button yet, or not the moment.
      const idle = s.marks.every((q) => q === 'take');
      if (!this.said && (idle ? s.marks.length === 2 : s.marks.length === 3 && !s.hits)) { this.said = true; g.hud.say(idle ? g.hud.how('Space swings the bat', 'Swing is the big button') : 'Go by the ring, not by the ball', 3.5); }
      return;
    }
    this.next(); this.phase = 'over'; this.t = 0; this.rounds++;
    this.book();
    const h = s.homers ? `${s.homers} home ${s.homers === 1 ? 'run' : 'runs'}` : `${s.hits} ${s.hits === 1 ? 'hit' : 'hits'}`;
    g.hud.say(s.longest ? `${h}, longest ${thousand(s.longest)} ft` : 'Ten pitches, no damage done', 4.5);
  }

  /** One line about the wind, once in a visit. */
  private tell() {
    if (this.told || !this.score.marks.length) return;
    this.told = true;
    const [x, z] = this.g.stage.conditions.wind, v = hypot(x, z) / MPH, out = (x * sin(AIM) - z * cos(AIM)) / MPH, across = (x * cos(AIM) + z * sin(AIM)) / MPH, n = Math.round(v);
    // Short, so that it stays clear of the card on a small screen.
    this.g.hud.say(v < 3 ? 'No wind today. Nobody to blame.' : abs(out) > abs(across) * 0.7 ? (out > 0 ? `Wind blows out at ${n} mph. Aim high.` : `Wind blows in at ${n} mph. Stay low.`) : `Wind blows to ${across > 0 ? 'right' : 'left'} field at ${n} mph`, 5);
  }

  // ---------------------------------------------------------------- picture --
  /** Is a pitch or a hit on its way? */
  get busy() { return this.on && (this.phase === 'pitch' || this.phase === 'flight'); }
  /** The ball in play, for whoever watches it. */
  get live() { return this.on && this.phase === 'flight' && !this.held ? this.ball : null; }
  /** Ball, trail, ring and dots for this moment. */
  private draw() {
    const { g, signs: S, trail, white } = this, cam = g.stage.camera, C = cam.position, n = this.score.marks.length, p = this.pitches[min(n, this.pitches.length - 1)], px = (2 * Math.tan((cam.fov * D) / 2)) / innerHeight;
    S.clear();
    let shown = false;
    if (this.phase === 'pitch') {
      const w = this.seen(p, this.t), [x, z] = fromHome(w[0], w[2]), g0 = fieldY(x, z), y = g0 + max(0.05, w[1]), [r, q, b] = TINT[p.kind], left = p.time - SWING - this.t;
      if (w[0] > -11) {
        shown = true; this.place(x, y, z, 4.4 * px, C);
        trail.color.setRGB(r, q, b); trail.add(x, y, z, 0.25);
        S.put(SHADE, x, g0 + 0.03, z, 0.16, 0.5);
      }
      // The ring closes on a small one, where bat and ball meet, just when it is time to swing, and springs back a little when the moment has gone.
      // Through the eyes of the batter it closes on the ball.
      if (this.due === -1 && left > -0.08) {
        const k = max(0, left) / (p.time - SWING), a = soft(0, 0.16, this.t) * (left < 0 ? 1 + left / 0.08 : 1), now = soft(0.05, 0.01, left), R = r + (GOLD[0] - r) * now, Q = q + (GOLD[1] - q) * now, B = b + (GOLD[2] - b) * now;
        if (this.first) S.put(RING, x, y, z, 0.07 + 0.9 * k, a, R, Q, B); else { const [X, Z] = fromHome(MEET, p.r), Y = fieldY(X, Z) + p.y; S.put(MEETS, X, Y, Z, 0.1, 0.5 * a); S.put(RING, X, Y, Z, 0.1 + 0.62 * k + 0.6 * max(0, -left), a, R, Q, B); }
      }
    } else if (this.phase === 'flight' && this.ball) {
      const b = this.ball, f = this.fore!;
      shown = !this.held || this.t < 0.2;
      if (shown) this.place(b.x, b.y, b.z, 3.3 * px, C);
      const up = this.park.gone ? 99 : b.y - diamondY(b.x, b.z);
      if (up < 40) S.put(SHADE, b.x, diamondY(b.x, b.z) + 0.05, b.z, 0.2 + up * 0.03, 0.5 / (1 + up * 0.05));
      if (f.long && !f.over && !this.touched && !this.held && this.t > 0.6) S.put(SPOT, f.x, fieldY(f.x, f.z) + 0.05, f.z, 1.3, 0.55 * soft(0.6, 1.1, this.t));
    }
    white.visible = shown;
    trail.draw(C, 5 * px, this.phase === 'pitch' ? 0.03 : 0.05, this.phase === 'pitch' ? 0.55 : this.phase === 'flight' ? 0.75 * (this.end ? clamp(this.end * 2) : 1) : 0);
    // The aim: clear while it moves, faint while he waits, all but gone when the ball is on its way.
    if (this.phase === 'ready' || this.phase === 'windup' || this.phase === 'pitch') {
      const a = max(this.phase === 'pitch' ? 0 : n < 2 && !this.rounds ? 0.7 : 0.3, 0.85 * (1 - soft(0.7, 1.4, this.moved))) * soft(0.5, 1, this.since);
      for (let i = 0; i < DOTS; i++) { const [x, y, z] = this.reach(i / (DOTS - 1)), near = this.first ? min(1, hypot(x - C.x, y - C.y, z - C.z) / 7) : 1; S.put(i, x, y, z, 0.034 * near * (1 + 0.5 * (i / DOTS)), a * (1 - 0.45 * (i / DOTS))); }
    }
  }
  private way: [number, number, number] = [0, 0, 0];
  /** Far away it is drawn larger than it is, or nobody would see it. */
  private place(x: number, y: number, z: number, px: number, C: THREE.Vector3) { const w = this.white; w.position.set(x, y, z); w.scale.setScalar(max(0.04, hypot(x - C.x, y - C.y, z - C.z) * px)); w.rotation.set(this.clock * 21, 0, this.clock * 9); (w.userData.snow !== snowy()) && this.tint(); }
  private tint() { const s = snowy(); this.white.userData.snow = s; const c = this.white.geometry.getAttribute('pcol') as THREE.BufferAttribute; for (let i = 0; i < c.count; i++) if (c.getW(i) > 0.02) c.setXYZ(i, 1, s ? 0.42 : 1, s ? 0.1 : 1); c.needsUpdate = true; }

  private pose(_dt: number) {
    const { g } = this, P = g.player, A = g.avatar;
    const watch = this.phase === 'flight' && this.fore!.long, turn = this.due > 0 ? this.turned : 0;
    const q = batter(this.swing, this.meets, turn, this.clock, watch), k = soft(0, 0.5, this.since);
    A.root.visible = true;
    // Seen through his own eyes the arms sink out of the picture once the ball is on its way.
    A.root.position.set(P.x, P.y - (this.first && this.phase === 'flight' ? 0.95 * soft(0.16, 0.5, this.t) : 0), P.z); A.root.rotation.set(0, YAW_OUT, 0); // facing the plate, the left shoulder to the pitcher
    A.snap(between(this.from, q.pose, k));
    A.part('head').visible = !this.first; // or one would look at the inside of one's own face
    const w = q.way, B = this.bat;
    B.position.set(q.knob[0], q.knob[1], q.knob[2]); B.quaternion.setFromUnitVectors(UP, aimed.set(w[0], w[1], w[2]).normalize());
    B.visible = k > 0.3;
  }

  // ----------------------------------------------------------------- camera --
  private view(dt: number, cam: THREE.PerspectiveCamera) {
    const { g } = this, st = g.stage, tall = cam.aspect < 0.9, b = this.phase === 'flight' ? this.ball : null, f = this.fore, base = (cam.fov * g.settings.fov) / (g.settings.fov + st.zoom), y0 = fieldY(HOME.x, HOME.z);
    const spot = (q: THREE.Vector3, F: number, r: number, up: number) => { const [x, z] = fromHome(F, r); q.set(x, y0 + up, z); };
    // Thumbs and messages need the lower part of a small screen. There one looks down more, which moves the plate up.
    const small = g.hud.touch || innerWidth < 1180;
    let rate = 7, k = 0, drop = 0, fov = this.first ? (tall ? 64 : 54) : tall ? (2 * atan2(0.27, cam.aspect)) / D : 41 * min(1.2, max(1, 1.6 / cam.aspect));
    if (this.first) { spot(to, BOX.f + 0.12, BOX.r + 0.1, 1.53); spot(rest, 18, 0.6, 0.1); rate = 16; } else if (tall) { spot(to, -6.3, 0.42, 2.3); spot(rest, 13, -0.85, small ? -1.66 : 1.35); } else { spot(to, -4.6, 0.72, 1.98); spot(rest, 14, -0.45, small ? -0.24 : 0.72); }
    if (b && f) {
      const d = hypot(b.x - HOME.x, b.z - HOME.z), up = b.y - y0;
      k = soft(0.02, 0.34, this.t);
      if (this.first) {
        // The eyes stay on the pitcher until the ball has come out in front.
        k = soft(2, 13, hypot(b.x - to.x, b.y - to.y, b.z - to.z)); fov = max(tall ? 30 : 22, fov * min(1, 40 / max(1, d)));
      } else if (f.long) {
        // Up and after it, some way behind and above, never into the bleachers.
        const [F, r] = toHome(b.x, b.z), a = atan2(r, max(1, F)), most = fence(clamp(a, -44 * D, 44 * D)).d - (f.street ? 5 : f.homer ? 13 : 9), go = min(most, max(0, d - (f.homer ? 25 : 21))), q = soft(0.2, 1.35, this.t), over = f.homer ? soft(0.55, 1, d / (most + 13)) : 0;
        spot(chase, go * cos(a) - 4.6 * (1 - q), go * sin(a), 3.2 + 0.7 * up * (1 - over * 0.6) + over * (f.street || this.park.street ? 25 : 12.5));
        to.lerp(chase, q);
        rate = 2.6 + 2.5 * q; fov += ((tall ? 74 : 54) - fov) * soft(0.1, 1.2, this.t) - (tall ? 10 : 8) * over;
        drop = 2.2 * q * (1 - over); // some of the ground stays in the picture
      } else { to.y += 1.1 * soft(0.2, 1, this.t); rate = 4; fov = max(tall ? 24 : 15, fov * min(1, 26 / max(1, d * 0.8))); }
    }
    if (this.cut) { this.eye.copy(to); this.drift.set(0, 0, 0); this.fov = fov; } else { glide(this.eye, to, this.drift, rate * 2, dt); this.fov += (fov - this.fov) * lag(5, dt); }
    const { eye, look } = this;
    want.copy(rest).sub(eye).normalize();
    if (b && k > 0) want.lerp(to.set(b.x - eye.x, max(y0 + 0.4, b.y) - drop - eye.y, b.z - eye.z).normalize(), k).normalize();
    if (this.cut) { look.copy(want); this.turn.set(0, 0, 0); } else { glide(look, want, this.turn, b ? 13 : 8, dt); look.normalize(); }
    this.cut = false;
    cam.position.copy(eye);
    // The ground may rise under a camera that swings low.
    cam.position.y = max(cam.position.y, fieldY(cam.position.x, cam.position.z) + 0.4);
    cam.lookAt(want.copy(cam.position).add(look));
    st.zoom = (g.settings.fov * this.fov) / base - g.settings.fov;
    st.lens();
    return true;
  }
}
const to = new THREE.Vector3(), rest = new THREE.Vector3(), want = new THREE.Vector3(), chase = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), aimed = new THREE.Vector3(), XYZ = ['x', 'y', 'z'] as const;
/** Move `q` to `goal` as if on a soft spring, with `v` as its speed: no jolt at the start, no swinging past the end. `w` is how stiff it is. */
function glide(q: THREE.Vector3, goal: THREE.Vector3, v: THREE.Vector3, w: number, dt: number) {
  const x = w * dt, k = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  for (const c of XYZ) { const d = q[c] - goal[c], t = (v[c] + w * d) * dt; v[c] = (v[c] - w * t) * k; q[c] = goal[c] + (d + t) * k; }
}
