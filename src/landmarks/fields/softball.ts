import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key, type Key } from '../../core/input';
import type { Act, Game } from '../../game/game';
import { EYE } from '../../player/player';
import { People, WEAR, type Folk, type Person } from '../../render/people';
import { U } from '../../render/materials';
import { card, judge } from '../../ui/card';
import { Button, CODES, rumble } from '../baseball/button';
import { follow, type Met } from '../baseball/catch';
import { Crew, type Fielder, type Post } from '../baseball/crew';
import { ball as ballShape, dye, GOLD, snowy, Trail, Words } from '../baseball/cues';
import { both, Eye, type Shot } from '../baseball/eye';
import { glance } from '../baseball/shots';
import { FEET, halved, STEP, step, STUFF, tamed, type Ball } from '../baseball/flight';
import { frame, own } from '../baseball/frame';
import { DOTS, overhead } from '../baseball/picture';
import { ahead, back, BIGGER, Plate, type Diamond, type Outcome } from '../baseball/plate';
import { Radio } from '../baseball/radio';
import { crack } from '../baseball/sounds';
import { ASSIST, lobbed, type Pitch } from '../baseball/swing';
import { Bases } from './bases';
import { FOUR, Inning, LEGS, NEXT, reaches, rule, THROW, type Play } from './inning';
import { bags, diamond, lineAt, type Field } from './plan';
import { Yard } from './yard';
import type { Event } from '../baseball/venue';

/** 16-inch softball in the parks: one inning, three outs, a pitcher who may fake, four fielders without gloves, ghosts on the bases. The rules are in inning.ts; here is what one sees and does.
 *  There is one of these for all fields: it moves to the one the player is near. */
type Phase = 'ready' | 'windup' | 'pitch' | 'play' | 'hero' | 'call' | 'over';
const { abs, atan2, cos, hypot, max, min, PI, sin } = Math, D = PI / 180;
const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v)), soft = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
const SWINGS: Key = key('Space', 'Space', 'Swing'), GO: Key = key('Space', 'Space', 'Go for it'), LEAVE: Key = key('KeyE', 'E', 'Leave'), VIEW: Key = key('KeyV', 'V', 'View'), SIDE: Key = key('KeyF', 'F', 'Side'), PLACE: Key = key('KeyW', 'W A S D', 'Bat'), AGAIN: Key = key('Space', 'Space', 'Again');
const NAMES = ['', 'first', 'second', 'third', 'home'];
/** What the people on the bench think of it. */
const BENCH = {
  short: ['We are short. Four in the field, and the ghosts run for you.', 'Short again. You bat, the ghosts run, everybody else is parking.'],
  fake: ['That was a fake. Two are allowed. It is in the rules.', 'The ball never left the hand. Yours was the only swing.', 'Old trick. They all do that.'],
  homer: ['Over the pennants. Somebody go and get it, we only have the one ball.', 'Gone. That is the good ball, too.', 'Way over. The next field says thank you.'],
  windows: ['Over the line, near the windows. That is an out and an apology.', 'Out. The lady in the corner house has a list.'],
  path: ['Over the path is one base. We did not make the rule. Well, we did.', 'One base. The joggers have asked us nicely.'],
  caught: ['Caught. Bare hands. Ask the fingers.', 'Up, down, caught. No gloves since 1887.', 'Had it all the way, if you ask the fielder.'],
  dropped: ['Dropped. That is what gloves are for. We do not have any.', 'Off the fingers. That one hurts until Thursday.'],
  first: ['Out by a step.', 'Thrown out. It was a good throw, for us.'],
  safe: ['Safe. Nobody saw a tag.', 'Safe. The ghosts are clapping. You have to know them.'],
  dared: ['Safe. Do not do that again. Do it again.', 'Made it. The throw is still thinking about it.'],
  tagged: ['Out. It was worth asking.', 'Tagged. Second base is not going anywhere, you know.'],
  walk: ['Four wide ones. Take your base.', 'A walk. The pitcher is saving the arm.'],
  strikeout: ['Three strikes at a ball the size of a melon.', 'Struck out. We will not tell anybody.'],
  mercy: ['Slaughter rule. They are going home, and so is the ball.'],
} as const;
type Says = keyof typeof BENCH;
const GHOST: Folk = { skin: 0xe4ebf2, hair: 0xdde5ee, top: 0xeef2f7, low: 0xdfe7f0, accent: 0xdde5ee, wear: 0 };
const cold = () => U.uSnow.value > 0.05 || U.uLeaf.value < 0.25;
const crowd = (i: number): Folk => ({ skin: [0x9a6038, 0xf3cfb3, 0x4b2c1c, 0xc78a5f, 0xe3ad88][i], hair: [0x1f1a19, 0xa9a7a3, 0x1f1a19, 0x2c1f18, 0x7a5232][i], top: [0x5d6f8c, 0x6b7f5a, 0x8c6a4f, 0x7a7f86, 0x4b6f63][i], low: [0x3d4a5c, 0x4a4f55, 0x3b4450, 0x55606a, 0x6b5b4b][i], accent: [0x33486b, 0x5a4a38, 0x2f5e4b, 0x33393d, 0x7d2f2a][i], wear: (i === 1 || i === 3 ? 0 : WEAR.cap) | (i === 3 ? WEAR.longHair : 0) | (cold() ? WEAR.coat : 0) });

/** A ghost on the bases: `at` counts bases from home, 1 to 4. */
interface Ghost { p: Person; at: number; to: number; gone: number }

export class Softball {
  private act: Act & { peek: () => ReturnType<Softball['peek']> };
  on = false; field!: Field; I = new Inning();
  readonly d: Diamond = { x: 0, z: 0, aim: 0, y: () => 0 };
  readonly plate: Plate; readonly button: Button; readonly people = new People(10, 220, 45); readonly crew: Crew;
  private eye: Eye; private radio: Radio; private words: Words; private bases: Bases;
  private phase: Phase = 'ready'; private t = 0; private wait = 0; private still = 0; private slow = 0; private clock = 0;
  private pitch: Pitch | null = null; private fakes = 0; private fooled = false;
  // The ball in play.
  private yard!: Yard; private probe!: Yard; private ball: Ball | null = null; private got: { who: Fielder; met: Met } | null = null; private what: Play | null = null; private out: Outcome | null = null;
  private acc = 0; private since = 0; private held = false; private thrown = false; private landed = 0; private told = false; private lands = { x: 0, z: 0, t: 0 }; private long = false; private feet = 0;
  private white = ballShape('big'); private trail = new Trail(120); private hand = new THREE.Vector3(); private group = new THREE.Group();
  /** The runner: bases that are safe, whether one more has been dared, and when. */
  private goal = 0; private dared = -1; private asked = false; private legs = { f: 0, r: 0, h: 0, v: 0 };
  private ghosts: Ghost[] = [];
  private first = false; private foot: 'first' | 'third' = 'first'; private broken = false; private bag: Partial<Record<Says, string[]>> = {};
  rnd: () => number = Math.random;

  constructor(private g: Game) {
    const spare: Post[] = [0, 1, 2, 3].map((i) => ({ f: 10, r: i, speed: LEGS.speed, notice: LEGS.notice, near: i < 2, folk: () => crowd(i + 1), scale: [0.98, 1.03, 1, 0.96][i] }));
    this.plate = new Plate(g, this.d, { make: 'big', signs: ['shade', 'spot', 'spot'] });
    this.crew = new Crew(this.d, this.people, { make: 'big', gloves: false, move: 'underhand', mound: { f: 11.6, r: 0 }, pitcher: () => crowd(0), scale: 1.05, posts: spare, after: { speed: 3.4, notice: 0.75 } });
    this.words = new Words(g, 4); this.eye = new Eye(g); this.radio = new Radio(g, 'Bench'); this.button = new Button(g, () => this.on); this.bases = new Bases(g);
    this.white.visible = false; this.white.frustumCulled = false; this.group.add(this.white, this.trail.mesh); this.group.name = 'softball'; this.group.visible = false; this.group.userData = { softball: this };
    this.people.root.visible = false; this.people.root.name = 'softball-people';
    g.stage.scene.add(this.group, this.people.root);
    this.act = { title: '16-inch softball', keys: [], game: 'sixteen', update: (dt) => this.update(dt), view: (dt, cam) => this.view(dt, cam), pose: (dt) => this.pose(dt), cancel: () => this.clean(), peek: () => this.peek() };
    g.each.push((dt) => { if (this.on && !g.input.active) this.broken = true; if (this.on) this.words.update(dt); });
  }
  /** For tests. */
  peek() { return { phase: this.phase, t: this.t, inning: this.I, pitch: this.plate.pitch ?? this.pitch, plate: this.plate.peek(), ball: this.ball, play: this.what, got: this.got, goal: this.goal, dared: this.dared, since: this.since, fakes: this.fakes, first: this.first, ghosts: this.ghosts.map((q) => q.at), legs: this.legs }; }

  // --------------------------------------------------------------- the place --
  /** Everybody goes to another field. */
  move(p: Field | null) {
    this.people.root.visible = !!p;
    if (!p || p === this.field) { if (p) this.crew.reset(); return; }
    const W = this.g.world;
    this.field = p; Object.assign(this.d, diamond(p, W)); this.yard = new Yard(W, p, this.d); this.probe = new Yard(W, p, this.d); this.yard.say = (e, b) => this.heard(e, b);
    const four = p.id === 'trebes' ? [[20, 2], [29, 0]] : FOUR(p);
    this.crew.field.forEach((f, i) => { const q = four[i]; f.p.hidden = !q; if (q) { f.post.f = q[0]; f.post.r = q[1]; } });
    this.crew.stand(p.mound, 0); this.crew.reset();
  }
  /** At the plate, and free? */
  offer() {
    const { g, d } = this, P = g.player, l = hypot(P.x - d.x, P.z - d.z);
    if (this.on || g.act || !g.garage.walking || !g.question.root.hidden || l > 2.6 || abs(P.y - d.y(P.x, P.z)) > 0.8 || !g.claims.free(`field:${this.field.id}`, 'sixteen')) return;
    g.prompts.offer({ label: 'Bat an inning', dist: l * 0.6, act: () => this.start() });
  }
  /** Every frame while the player is near and nobody bats. */
  idle(dt: number) { this.crew.pitcher.keen = this.on; if (!this.on) this.crew.update(dt, null); this.people.update(this.g.stage.camera.position); }

  // --------------------------------------------------------------- the round --
  start() {
    if (!this.on && !this.g.claims.take(`field:${this.field.id}`, 'sixteen')) return;
    const { g, d } = this, P = g.player, line = lineAt(this.field, 0), fresh = !this.on, C = g.store.data.counts;
    g.garage.makeRoom((x, z) => { const [f, r] = back(d, x, z); return hypot(f - line / 2, r) - 0.62 * line; });
    this.I = new Inning(); this.fakes = 0; this.clock = 0;
    if (fresh) {
      this.act.why = g.hud.how('Finish the inning first, or leave it with E', 'Finish the inning first, or tap Leave');
      this.on = true; this.broken = false; this.foot = g.store.data.camera.foot; this.first = false;
      this.eye.take(); this.group.visible = true; P.autoRun = false; P.vx = P.vy = P.vz = 0;
      frame(true); this.plate.enter(); g.act = this.act;
    } else this.eye.cut();
    this.plate.assist = ASSIST.park; this.plate.speed = this.field.speed; this.plate.blind = 0; this.plate.even = true;
    this.button.clear(); card(g).close(); this.crew.reset(); this.words.clear();
    this.next(fresh ? 1.6 : 1, true);
    if (!g.games.rounds('sixteen') && fresh) this.says('short', true);
    else if ((C['how:bat'] ?? 0) < 3) { C['how:bat'] = (C['how:bat'] ?? 0) + 1; g.hud.say(g.hud.how('Swing when the ring closes and turns gold', 'Tap Swing when the ring closes and turns gold'), 6); }
    if (this.field.over && fresh) g.hud.say(this.field.over === 'out' ? 'House rule: over the pennants is an out. Keep it low.' : 'House rule: over the pennants is one base.', 6);
    if (this.field.lake && fresh) g.hud.say('The wind comes off the lake, as always', 4);
  }
  private go(p: Phase) { this.phase = p; this.t = 0; }
  /** Somebody else bats, who looks exactly the same. */
  private next(wait: number, cut: boolean) {
    this.plate.again(cut); if (cut) { this.eye.cut(); this.words.clear(); this.haunt(); }
    this.ball = null; this.white.visible = false; this.trail.clear(); this.got = null; this.what = null; this.pitch = null; this.goal = 0; this.dared = -1; this.asked = false; this.told = false; this.legs.v = 0;
    this.crew.home(); this.bases.show(this.I);
    if (this.I.over) { this.finish(); return; }
    this.go('ready'); this.wait = wait;
  }
  private clean() {
    if (!this.on) return;
    const { g } = this, P = g.player;
    g.games.keep('sixteen', this.I.runs);
    this.on = false; this.plate.leave(); this.group.visible = false; this.trail.clear(); this.ball = null; this.what = null; this.words.clear(); this.bases.hide();
    for (const q of this.ghosts) this.people.remove(q.p); this.ghosts.length = 0;
    this.crew.rest(); this.crew.home(); card(g).close(); frame(false); g.claims.give(`field:${this.field.id}`, 'sixteen'); this.eye.release(); g.store.data.camera.foot = this.foot;
    P.vx = P.vy = P.vz = 0; P.yaw = -this.d.aim; P.pitch = 0; P.eyeY = P.y + EYE; P.autoRun = false;
  }
  private leave() { this.g.act = null; this.clean(); }
  private says(k: Says, must = false) { if (!must && Math.random() < 0.35) return; let b = this.bag[k]; if (!b?.length) b = this.bag[k] = [...BENCH[k]].sort(() => Math.random() - 0.5); if (must) this.g.hud.line('Bench', b.pop()!, 4.6); else this.radio.line(b.pop()!, 4.2); }

  // ----------------------------------------------------------------- a frame --
  private update(raw: number) {
    const { g, plate, crew } = this, Q = g.input;
    if (Q.hit('KeyE')) { Q.eat('KeyE'); this.leave(); return; }
    if (Q.hit('KeyV')) { Q.eat('KeyV'); this.first = !this.first; g.store.data.camera.foot = this.foot; if (this.phase !== 'play') this.eye.cut(); }
    if (raw <= 0) return;
    if (Q.hit('KeyF')) { Q.eat('KeyF'); if (this.phase !== 'over' && !plate.flip()) g.hud.say('Between two pitches', 1.6); }
    this.clock += raw; this.radio.update(raw, 0, 0);
    if (this.broken) { this.broken = false; if (this.phase === 'windup' || this.phase === 'pitch') { crew.rest(); plate.again(true); this.go('ready'); this.wait = 0.9; } }
    const ago = this.phase === 'over' ? null : this.button.read(raw), a = min(raw, this.still), b = min(raw - a, this.slow), dt = b * 0.3 + (raw - a - b); this.still -= a; this.slow -= b;
    this.t += dt;
    const swings = this.phase === 'ready' || this.phase === 'windup' || this.phase === 'pitch';
    if (swings) plate.steer(raw); else { g.player.yaw = -this.d.aim; g.player.pitch = 0; }
    if (this.what) { this.since += dt; this.fly(dt); }
    const o = plate.update(dt, raw);
    if (ago !== null && swings) { if (this.phase === 'windup' && crew.fake && !plate.busy) this.bite(); plate.press(ago); }
    if (this.phase === 'ready') { if (this.t > this.wait && plate.ready) this.wind(); }
    else if (this.phase === 'windup') this.winding();
    else if (this.phase === 'pitch') { if (o?.kind === 'hit') this.meet(o); else if (o) this.missed(o); }
    else if (this.phase === 'play') this.playing(ago);
    else if (this.phase === 'hero') { if (this.t > 1.05) plate.trot(); if (this.t > 2.2 || (ago !== null && this.t > 0.3)) this.next(0.8, true); }
    else if (this.phase === 'call') { if ((this.wait -= dt) <= 0 || (ago !== null && this.t > 0.35)) this.next(0.7, true); }
    else this.ending();
    if (!this.on) return;
    plate.stay(); crew.update(dt, this.ball && !this.held ? this.ball : null); this.haunting(dt); this.draw();
    this.act.keys = this.phase === 'over' ? [AGAIN, LEAVE] : this.open ? [GO, LEAVE] : g.hud.touch ? [SWINGS, LEAVE, VIEW, SIDE] : [SWINGS, PLACE, SIDE, VIEW, LEAVE];
    this.act.note = this.note();
  }
  private note() { const { runs, outs, balls, strikes } = this.I; return `${runs} ${runs === 1 ? 'run' : 'runs'}, ${outs} ${outs === 1 ? 'out' : 'outs'}${this.phase === 'over' ? '' : `, count ${balls}-${strikes}`}`; }

  // --------------------------------------------------------------- the pitch --
  /** Now and then the hand keeps the ball: twice at most, that is the rule. */
  private wind() {
    const fake = this.fakes < 2 && this.I.runs + this.I.outs + this.I.hits > 0 && this.rnd() < 0.2, { crew } = this;
    this.fooled = false; this.go('windup'); crew.wind(undefined, fake);
    if (fake) { this.fakes++; return; }
    this.fakes = 0;
    const from = crew.letsGo(), r = this.rnd, good = r() < 0.8, x = good ? 0.2 * (2 * r() - 1) : (r() < 0.5 ? 1 : -1) * (0.30 + 0.12 * r()), y = good ? 0.8 + 0.22 * (2 * r() - 1) : 0.8 + 0.4 * (2 * r() - 1);
    this.pitch = lobbed(2.2 + 1.6 * r(), y, x, from);
  }
  private winding() {
    const { crew } = this;
    if (crew.fake) { if (crew.arm === null) { if (this.fooled && this.strike(false)) return; this.go('ready'); this.wait = this.fooled ? 1.1 : 0.25; } return; }
    if (crew.arm !== null && crew.arm >= 0) { this.plate.throw(this.pitch!, crew.arm); this.pitch = null; this.go('pitch'); }
  }
  /** Swinging at a ball that never came is a strike. */
  private bite() { if (this.fooled) return; this.fooled = true; this.says('fake', true); this.word('Strike, a fake', 1.2); }
  /** Gives whether that was the third. */
  private strike(foul: boolean) { if (!this.I.strike(foul)) { this.bases.show(this.I); return false; } this.word('Strike three', 1.2); this.says('strikeout'); this.go('call'); this.wait = 1.3; this.bases.show(this.I); return true; }
  private missed(o: Outcome) {
    if (o.kind === 'miss') { this.word(o.word, 1.3); if (!this.strike(false)) this.next(1.4, false); return; }
    const good = abs(o.pitch.r) <= 0.29 && o.pitch.y >= 0.46 && o.pitch.y <= 1.14;
    this.word(good ? 'Strike' : 'Ball', 0.9);
    if (good) { if (!this.strike(false)) this.next(0.4, false); return; }
    if (this.I.ball()) { this.word('Ball four', 1.2); this.says('walk'); this.go('call'); this.wait = 1.2; this.bases.show(this.I); } else this.next(0.4, false);
  }

  // ----------------------------------------------------------------- the hit --
  private meet(o: Outcome) {
    const { g, d, field: p, crew, probe, yard } = this, h = o.hit!, b = (this.ball = o.ball!), q = clamp((h.v / p.speed - 0.5) / 0.45), [lx, lz] = [-sin(d.aim) * (p.lake ?? 0), cos(d.aim) * (p.lake ?? 0)], w = halved(tamed(g.stage.conditions.wind), d.aim);
    this.out = o; this.acc = this.since = this.landed = this.feet = 0; this.held = this.thrown = this.told = false; this.trail.clear();
    this.still = 0.03 + 0.04 * q; this.slow = 0.05 + 0.07 * q; crack(q, 'big', p.id === 'trebes' ? [[0.27, 0.13]] : []); rumble(q); if (g.hud.touch) navigator.vibrate?.(q > 0.8 ? 35 : 12);
    g.fx.burst(b.x, b.y, b.z, q > 0.8 ? 9 : 4, 2, { size: 0.03, life: 0.35, color: 0xf3ead6, alpha: 0.8, fall: 5 });
    probe.reset(); yard.reset(); probe.wind = yard.wind = [w[0] + lx, w[1] + lz];
    const way = follow(b, probe, d.y, 11, () => probe.homer), homer = probe.homer, foul = probe.ruling === 'foul', under = probe.under, got = homer ? null : crew.first(way);
    if (homer) { const q = { ...b }, W = new Yard(g.world, p, d); W.wind = probe.wind; for (let i = 0; i < 9 / STEP && q.state === 'fly' && !q.hits; i++) step(q, W); this.lands = { x: q.x, z: q.z, t: q.t }; } else { const e = way.down ?? way.end; this.lands = { x: e.x, z: e.z, t: e.t }; }
    const f = (this.what = rule(p, d, { homer, foul, under, mph: h.v, up: h.up, got: got?.met ?? null, way }, this.rnd)); this.got = got;
    this.long = !foul && (homer || this.lands.t > 1.5); this.goal = f.call === 'first' ? 1 : f.bases; this.dared = -1; this.asked = false;
    const B = bags(p), base = f.to ? ahead(d, ...B[f.to - 1]) : null, end = homer ? this.lands : way.end;
    crew.send(got, end, base, f.dropped);
    if (base) { const c = [...crew.field].filter((k) => k !== got?.who && !k.p.hidden).sort((a, k) => hypot(a.p.x - base[0], a.p.z - base[1]) - hypot(k.p.x - base[0], k.p.z - base[1]))[0]; if (c) crew.cover(c, base[0] + 0.5 * sin(d.aim), base[1] - 0.5 * cos(d.aim)); }
    this.word(o.word + (foul && this.lands.t < 1.2 ? ', foul' : ''), 1.15);
    dye(this.white, false); const c = snowy() ? [1, 0.55, 0.2] : [1, 1, 1]; this.trail.color.setRGB(c[0], c[1], c[2]);
    // The ghosts are off with the bat, unless it is going to be caught.
    if (f.call === 'safe' || f.call === 'first' || f.call === 'homer' || f.call === 'path') for (const k of this.ghosts) k.to = min(4, k.at + (f.call === 'first' ? 1 : f.bases));
    this.go('play'); this.plate.holds = true; this.crew.gold = false;
  }
  /** The ball: in the air, on the ground, in somebody's hands, on its way to a base. */
  private fly(dt: number) {
    const b = this.ball, f = this.what!, Y = this.yard, m = this.got?.met;
    if (!b) return;
    if (this.held) { this.carried(); return; }
    this.acc += dt;
    while (this.acc >= STEP && b.state !== 'rest') { this.acc -= STEP; step(b, Y); if (b.state === 'fly') this.trail.add(b.x, b.y, b.z, this.long ? 0.8 : 0.4); }
    if (Y.homer && !this.landed && b.hits) { this.landed = this.since; this.feet = Math.round(hypot(this.lands.x - this.d.x, this.lands.z - this.d.z) * FEET); }
    if (!m || Y.homer) return;
    if (f.dropped && this.since >= m.t && this.since < f.pick) { // through the fingers, and picked up a second later
      if (!this.landed) { this.landed = this.since; const k = 1 + this.rnd(); b.x = m.x; b.z = m.z; b.y = m.y; b.vx = b.vx * 0.12; b.vz = b.vz * 0.12; b.vy = 1.4 * k; b.state = 'fly'; b.spin = 0; audio.hiss(420, 0.9, 0.4 * audio.near(b.x, b.z, 120), 0.07, 0, 0.001); const w = follow(b, Y, this.d.y, 1.2); this.got!.who.take({ ...w.end, t: f.pick, up: 0.06, hops: 1, sx: w.end.x, sz: w.end.z, spare: 0, far: 0 }, f.to ? ahead(this.d, ...bags(this.field)[f.to - 1]) : null, false); }
      return;
    }
    if (this.since >= f.pick && f.pick > 0) { this.held = true; this.got!.who.grabs(this.since); this.hand.set(b.x, b.y, b.z); if (!this.feet) this.feet = Math.round(hypot(m.x - this.d.x, m.z - this.d.z) * FEET); audio.hiss(360, 0.9, 0.45 * audio.near(b.x, b.z, 140), 0.06, 0, 0.001); b.vx = b.vy = b.vz = 0; }
  }
  /** When the throw is at the base it goes to. */
  private get arrives() { const f = this.what!, m = this.got!.met, B = bags(this.field)[max(0, f.to - 1)], [F, R] = back(this.d, m.x, m.z); return this.dared >= 0 ? f.dare!.comes : f.pick + 0.85 + hypot(B[0] - F, B[1] - R) / THROW; }
  private carried() {
    const w = this.got!.who, b = this.ball!, q = this.hand, f = this.what!;
    if (w.holding || !f.to) { this.crew.people.hand(w.p, w.side, q); b.x = q.x; b.y = q.y; b.z = q.z; this.landed = this.since; return; }
    if (!this.thrown) { this.thrown = true; this.trail.clear(); audio.hiss(800, 0.8, 0.12 * audio.near(q.x, q.z, 90), 0.14, 0, 0.02, 'bandpass', 1500); }
    const [x, z] = ahead(this.d, ...bags(this.field)[f.to - 1]), l = hypot(x - q.x, z - q.z), k = clamp((this.since - this.landed) / max(0.05, this.arrives - this.landed)), y = this.d.y(x, z) + 1.1;
    if (k >= 1 && b.hits !== 99) { b.hits = 99; audio.hiss(360, 0.9, 0.4 * audio.near(x, z, 120), 0.06, 0, 0.001); }
    b.x = mix(q.x, x, k); b.z = mix(q.z, z, k); b.y = mix(q.y, y, k) + l * 0.34 * k * (1 - k); if (k < 1) this.trail.add(b.x, b.y, b.z, 0.4);
  }

  /** The runner, and what is left to decide. */
  private playing(ago: number | null) {
    const f = this.what!, T = this.since, { words, field: p, d } = this, B = bags(p), at = (n: number, up = 1.7) => { const [x, z] = ahead(d, ...B[n - 1]); return [x, d.y(x, z) + up, z] as const; };
    if (this.open && ago !== null) { this.asked = true; this.dared = T; this.goal++; for (const k of this.ghosts) k.to = min(4, k.to + 1); audio.tone(520, 0.12, 0.09, 'triangle', 0, 0.004, 780); words.clear(2); return; }
    if (this.told) { if (this.t > this.wait) this.settled(); return; }
    if (this.open) { if (!words.busy(2)) words.at(2, this.g.hud.how(`Space: go for ${NAMES[f.dare!.base]}`, `Go for ${NAMES[f.dare!.base]}?`), ...at(f.dare!.base, 2.1), 1.5, 24); } else words.clear(2);
    const b = this.ball!, tell = (text: string, x: number, y: number, z: number, wait: number, size = 30) => { this.told = true; this.wait = this.t + wait; words.at(1, text, x, y, z, wait, size); };
    switch (f.call) {
      case 'homer': if (this.landed && T > this.landed + 0.35) { tell(`${this.feet} ft`, b.x, b.y + 1.4, b.z, 0.5, 44); } break;
      case 'windows': if (this.landed && T > this.landed + 0.1) { audio.play('nope', 0.5); tell('Out. House rule', b.x, b.y + 1.4, b.z, 1.4); this.says('windows', true); } break;
      case 'path': if (this.landed && T > max(this.landed, reaches(1)) + 0.1) { tell('One base. House rule', ...at(1), 1.2); this.says('path'); } break;
      case 'foul': if (T > f.clear) { words.at(1, 'Foul', b.x, max(b.y, d.y(b.x, b.z)) + 1.2, b.z, 0.8, 28); this.told = true; this.wait = this.t + 0.7; } break;
      case 'caught': if (T > f.clear) { tell(this.probe.ruling === 'foul' ? 'Caught, in foul ground' : 'Caught', b.x, b.y + 0.7, b.z, 1.3); this.says('caught'); } break;
      case 'first': if (T > f.clear) { tell('Out at first', ...at(1), 1.2); this.says('first'); } break;
      default: {
        const n = this.goal, when = this.arrival(n);
        if (this.dared >= 0) { if (T > min(when, f.dare!.comes)) { const safe = when < f.dare!.comes; tell(safe ? 'Safe' : 'Out', ...at(n), 1.35, 40); this.says(safe ? 'dared' : 'tagged', true); if (safe) audio.play('cheer', 0.08); } }
        else if (T > when + (f.dare && !this.asked ? 0.35 : 0.1)) { tell(`Safe at ${NAMES[n]}`, ...at(n), 1.0); if (f.dropped) this.says('dropped', true); else this.says('safe'); }
      }
    }
  }
  /** When the runner is at base `n`. Whoever decides late starts late. */
  private arrival(n: number) { const f = this.what!; if (this.dared < 0 || n < f.dare!.base) return reaches(n); const last = reaches(n - 1), late = max(0, this.dared - (last - 0.3)); return last + NEXT + late * 1.3; }
  /** Can one go for one more right now? */
  private get open() { const f = this.what; if (this.phase !== 'play' || !f?.dare || this.dared >= 0 || this.told) return false; const at = reaches(f.bases); return this.since > at - 1.1 && this.since < at + 0.35; }

  /** The books of this play, and on. */
  private settled() {
    const f = this.what!, { I } = this, [F, R] = back(this.d, this.long && this.yard.homer ? this.lands.x : this.ball!.x, this.long && this.yard.homer ? this.lands.z : this.ball!.z), h = this.out!.hit!, m = this.got?.met, [mf, mr] = m ? back(this.d, m.x, m.z) : [F, R];
    const kind = f.call === 'homer' ? 'homer' : f.call === 'foul' ? 'foul' : f.call === 'safe' || f.call === 'path' ? 'hit' : 'out';
    I.dots.push({ f: kind === 'homer' ? F : mf, r: kind === 'homer' ? R : mr, kind: this.dared >= 0 && this.arrival(this.goal) >= f.dare!.comes ? 'out' : kind }); I.hardest = max(I.hardest, h.v); if (kind === 'homer' || kind === 'hit') I.longest = max(I.longest, this.feet);
    if (f.call === 'foul') { if (!this.strike(true)) this.next(0.5, this.long); return; }
    if (f.call === 'homer') { I.safe(4); this.bases.show(I); this.go('hero'); this.eye.cut(); this.plate.admire(); this.white.visible = false; this.trail.clear(); this.words.clear(); this.words.on(0, 'Home run', 0.5, this.words.high(0.17), 2.1, this.g.hud.touch ? 38 : 60); this.says('homer', true); return; }
    if (f.call === 'caught') I.caught(hypot(mf, mr)); else if (f.call === 'windows') I.caught(0); else if (f.call === 'first') I.grounded(); else if (f.call === 'path') I.safe(1);
    else if (this.dared >= 0) { I.dared++; if (this.arrival(this.goal) < f.dare!.comes) I.safe(this.goal); else I.tagged(this.goal); } else I.safe(this.goal);
    this.next(0.7, true);
  }
  heard(e: Event, b: Ball) {
    const near = audio.near(b.x, b.z, 180);
    if (e === 'fair' || e === 'foul') audio.hiss(200, 0.8, 0.5 * near, 0.09);
    if (e === 'thud') audio.hiss(260, 0.8, 0.45 * near, 0.12);
    if (e === 'over' && this.what?.call === 'homer') audio.play('cheer', 0.10);
  }

  // --------------------------------------------------------------- the ghosts --
  /** One on every base that is taken. */
  private haunt() {
    const want = this.I.on.flatMap((q, i) => (q ? [i + 1] : []));
    while (this.ghosts.length > want.length) this.people.remove(this.ghosts.pop()!.p);
    while (this.ghosts.length < want.length) this.ghosts.push({ p: this.people.add({ x: 0, y: 0, z: 0, folk: GHOST, scale: 0.98, phase: 0.3 * this.ghosts.length }), at: 1, to: 1, gone: 0 });
    this.ghosts.forEach((q, i) => { q.at = q.to = want[i]; q.gone = 0; q.p.hidden = false; this.put(q, 0); });
  }
  /** The way from base `i` to the next one, `u` from 0 to 1. The last one bends round whoever is still standing in the box, and goes on past the plate. */
  private lane(i: number, u: number): [number, number] {
    const B = [[0, 0] as [number, number], ...bags(this.field)], [a, b] = [B[i], B[i + 1]], s = this.plate.side, k = min(1, u), past = max(0, u - 1) * this.field.base, bend = i === 3 ? soft(0.6, 0.88, u) * (1 - soft(0.92, 1, u)) : 0;
    return [mix(a[0], b[0], k) + 1.25 * bend - 0.5 * past, mix(a[1], b[1], k) + (i === 3 ? 0.25 * s * soft(0.9, 1, u) : 0) + 0.8 * s * past];
  }
  private put(q: Ghost, v: number) {
    const i = min(3, Math.floor(q.at)), k = q.at - i, u = k || (v || i > 3 ? 0 : 0.9 / this.field.base), [f, r] = this.lane(i, u), [x, z] = ahead(this.d, f, r), p = q.p;
    p.x = x; p.z = z; p.y = this.d.y(x, z); p.mode = v ? 'walk' : 'stand'; p.speed = v;
    if (v) { const [tx, tz] = ahead(this.d, ...this.lane(i, u + 0.02)); p.yaw = atan2(p.x - tx, p.z - tz); } else p.yaw = atan2(p.x - this.d.x, p.z - this.d.z);
    p.look = v ? null : this.ball;
  }
  private haunting(dt: number) {
    for (const q of this.ghosts) {
      if (q.at < q.to) { q.at = min(q.to, q.at + dt / 2.7); this.put(q, q.at < q.to || q.at >= 4 ? this.field.base / 2.7 : 0); }
      if (q.at < 4 || q.p.hidden) continue;
      // Through the plate, a few steps, and gone.
      q.gone += dt; q.at = 4 + q.gone / 2.7; this.put(q, this.field.base / 2.7);
      if (q.gone > 0.5) { q.p.hidden = true; this.g.fx.burst(q.p.x, q.p.y + 1, q.p.z, 9, 0.9, { size: 0.12, life: 0.5, color: 0xe4ebf2, alpha: 0.55 }); }
    }
  }

  // ------------------------------------------------------------------ the end --
  private finish() {
    const { g, I, field: p } = this, C = g.store.data.counts, was = C[`sixteen:${p.id}`] ?? 0;
    this.go('over'); this.eye.cut(); this.crew.rest(); C[`sixteen:${p.id}`] = was + 1; g.store.touch();
    const q = I.runs > 0 ? judge(g, 'sixteen', I.runs) : { record: false, next: `Bronze at ${g.games.list.find((k) => k.id === 'sixteen')!.medals![0]} runs` };
    if (q.record) audio.play('found', 0.6);
    const line = Array.from({ length: 13 }, (_, i): [number, number] => { const a = (-45 + 7.5 * i) * D, l = lineAt(p, a); return [l * cos(a), l * sin(a)]; }), says = I.runs >= 20 ? BENCH.mercy[0] : I.runs ? '' : 'Three up, three down. The ghosts never got to stretch.';
    card(g).show({ title: '16-inch softball', big: String(I.runs), unit: I.runs === 1 ? 'run' : 'runs', ...q, facts: [['Hits', String(I.hits)], ['Home runs', String(I.homers)], ['Longest', I.longest ? `${I.longest} ft` : 'none'], ['Left on base', String(I.left)]], art: (c, w, h) => overhead(c, w, h, line, p.base, I.dots.map((k) => ({ f: k.f, r: k.r, big: k.kind === 'homer', color: k.kind === 'homer' ? DOTS.homer : k.kind === 'hit' ? DOTS.hit : k.kind === 'foul' ? DOTS.foul : DOTS.out }))), ...(says ? { who: 'Bench', says } : {}) }, 1e9);
    this.parks();
  }
  /** Innings in three parks. */
  private parks() { const { g } = this, C = g.store.data.counts, n = Object.keys(C).filter((k) => k.startsWith('sixteen:') && C[k] > 0).length; if (n >= 3) g.quests.complete('shorthanded'); }
  private ending() { const Q = this.g.input, again = [...CODES].map((c) => Q.hit(c) && (Q.eat(c), true)).some(Boolean); if (this.t > 0.7 && again) this.start(); }

  // -------------------------------------------------------------- the picture --
  private word(text: string, seconds: number) { const t = this.g.hud.touch, tall = innerWidth < innerHeight; this.words.on(0, text, tall ? 0.5 : 0.5 + 0.13 * this.plate.side, t ? (tall ? 0.60 : 0.66) : min(0.785, 1 - 135 / innerHeight), seconds, t ? 25 : 31); }
  private draw() {
    const { g, plate, ball: b, white: w } = this, cam = g.stage.camera, C = cam.position, px = (2 * Math.tan((cam.fov * D) / 2)) / innerHeight, S = plate.signs, f = this.what;
    plate.draw(cam, this.phase === 'play' || this.phase === 'hero' || this.phase === 'call' || this.phase === 'over');
    S.hide(0); S.hide(1); S.hide(2);
    if (!b || this.phase === 'hero' || this.phase === 'over') { w.visible = false; this.trail.draw(C, 0, 0, 0); return; }
    const l = hypot(b.x - C.x, b.y - C.y, b.z - C.z), up = b.y - this.d.y(b.x, b.z), free = !this.held || this.thrown;
    w.visible = true; w.position.set(b.x, b.y, b.z); w.scale.setScalar(free ? max(STUFF.big.r * BIGGER.big, l * 3.8 * px) : STUFF.big.r); w.rotation.set(this.clock * 6, 0, this.clock * 3);
    this.trail.draw(C, 6.5 * px, 0.08, free ? 0.8 : 0, this.long ? 0.4 : 0.12);
    if (free && up < 25) S.put(0, b.x, this.d.y(b.x, b.z) + 0.05, b.z, 0.26 + up * 0.03, 0.5 / (1 + up * 0.05));
    if (this.long && f?.call !== 'homer' && !this.held && !this.landed && this.since > 0.5 && this.since < this.lands.t) S.put(1, this.lands.x, this.d.y(this.lands.x, this.lands.z) + 0.06, this.lands.z, 1.2, 0.5 * soft(0.5, 1, this.since));
    // The ring around the next base closes when the throw comes.
    if (f?.dare && !this.told && this.since > reaches(f.bases) - 1.3 && (this.open || this.dared >= 0)) { const [x, z] = ahead(this.d, ...bags(this.field)[f.dare.base - 1]), k = clamp((f.dare.seen - this.since) / 3.4); S.put(2, x, this.d.y(x, z) + 0.08, z, 0.5 + 3.4 * k, 0.95, this.dared >= 0 ? GOLD : undefined); }
  }
  private pose(dt: number) {
    const k = this.still > 0 ? 0 : this.slow > 0 ? dt * 0.3 : dt, f = this.what, { plate } = this;
    // Through one's own eyes until the ball is away. The bases are seen from above, or nobody would know when to run.
    const eyes = this.first && this.phase !== 'hero' && this.phase !== 'over' && (this.phase !== 'play' || this.since < 0.45);
    if (plate.first && !eyes) this.eye.cut();
    plate.first = eyes; own(eyes && (this.phase === 'pitch' || this.phase === 'play'));
    if ((this.phase !== 'play' && this.phase !== 'call') || !f || f.call === 'foul' || f.call === 'homer' || f.call === 'windows' || this.since < 0.32) { plate.pose(k); return; }
    // Off to first, and on round the bases as far as it is safe.
    const L = this.legs, T = this.since, was = [L.f, L.r], stop = f.call === 'caught' ? 1 : this.goal, u = this.ran(T, stop), [F, R] = this.path(u, stop), first = L.v === 0 && u < 0.2;
    const v = k > 0 ? hypot(F - was[0], R - was[1]) / k : 0; if (!first && v > 0.4) { const h = this.d.aim + atan2(R - was[1], F - was[0]); L.h += atan2(sin(h - L.h), cos(h - L.h)) * (1 - Math.exp(-9 * k)); } else if (first) L.h = this.d.aim + 45 * D;
    L.f = F; L.r = R; L.v = first ? 0.01 : min(9, v);
    plate.run(k, F, R, L.h, first ? 0 : L.v);
  }
  /** How far the runner is after `t` seconds, in bases. */
  private ran(t: number, stop: number) {
    if (t < 0.32) return 0;
    const s = t - 0.32, one = s < 0.8 ? (s * s) / 1.6 : s - 0.4, v = 1 / (reaches(1) - 0.32 - 0.4);
    let u = min(1, one * v); if (u >= 1 && t > reaches(1)) for (let n = 1; n < 4 && t > reaches(n); n++) { const from = n + 1 === this.what!.dare?.base && this.dared >= 0 ? this.arrival(n + 1) - NEXT : reaches(n); u = n + clamp((t - from) / NEXT); }
    // Running through first base, slowing down before the others.
    return stop === 1 ? min(u + (u >= 1 ? 0.22 * (1 - Math.exp(-(t - reaches(1)) * 2.4)) : 0), 1.22) : u > stop - 0.12 ? stop - 0.12 + 0.12 * (1 - Math.exp(-(u - stop + 0.12) / 0.12)) : u;
  }
  private path(u: number, stop: number): [number, number] {
    const B = bags(this.field), box: [number, number] = [0.6, -1.05 * this.plate.side], n = min(3, Math.floor(u)), k = u - n, a = n ? B[n - 1] : box, b = B[n];
    if (stop === 1 && u > 1) { const c = B[0]; return [c[0] * u, c[1] * u + 0.25]; } // past the bag, over the orange half
    const out = (n + 1 < stop || n ? 1.5 : 0.35) * sin(PI * k), cx = B[1][0] / 2, mx = (a[0] + b[0]) / 2 - cx, mz = (a[1] + b[1]) / 2, ml = hypot(mx, mz) || 1;
    return [mix(a[0], b[0], k) + (mx / ml) * out, mix(a[1], b[1], k) + (mz / ml) * out];
  }
  private view(dt: number, cam: THREE.PerspectiveCamera): boolean | 'own' {
    const s = this.shot(cam);
    this.eye.go(s, dt * (this.still > 0 ? 0.25 : this.slow > 0 ? 0.5 : 1), cam, this.d.y);
    return this.plate.first ? 'own' : true;
  }
  /** A place on the field with a height over the plate. */
  private spot(f: number, r: number, up: number) { const [x, z] = ahead(this.d, f, r); return { x, y: this.d.y(this.d.x, this.d.z) + up, z }; }
  private shot(cam: THREE.PerspectiveCamera): Shot {
    const { plate, d, ball: b } = this, a = cam.aspect, s = plate.side, tall = a < 0.9, w = min(1.35, max(1, 1.6 / a)), small = this.g.hud.touch || innerHeight < 500, spot = (f: number, r: number, up: number) => this.spot(f, r, up), T = this.since;
    // Not on the way from third base, where the ghosts come in.
    if (this.phase === 'hero') return tall ? { eye: spot(6.6, -0.6 * s, 1.15), at: spot(0.5, -0.9 * s, 1.05), fov: 44, rate: 3 } : { eye: spot(5.8, -0.5 * s, 1.1), at: spot(0.4, -0.8 * s, 1.35), fov: 34 * w, rate: 3 };
    if (this.phase === 'over') return tall ? { eye: spot(5.4, 0.4 * s, 1.3), at: spot(0, -1.1 * s, 0.1), fov: 46, rate: 2 } : { eye: spot(5.2, -0.1, 1.25), at: spot(0.2, -1.05 * s - (small ? 2.6 : 1.5), 1.05), fov: 36 * w, rate: 2 };
    if (plate.first) { const e = plate.eyes(), look = plate.gaze(), rest = glance(e, spot(11.6, 0.4 * s, 1.0), look); return { eye: { x: e.x, y: e.y, z: e.z }, at: b && this.phase === 'play' ? this.mid(rest, { x: b.x, y: max(b.y, d.y(b.x, b.z) + 0.5), z: b.z }, soft(0.12, 0.4, T)) : rest, fov: tall ? 72 : 60, rate: 16, turn: look ? 22 : 12 }; }
    const bat: Shot = tall ? { eye: spot(-7.7, 0.3 * s, 2.3), at: spot(11.6, -0.4 * s, small ? 0.2 : 0.6), fov: 40, rate: 5, turn: 8 } : { eye: spot(-7.6, 0.5 * s, 2.0), at: spot(11.6, -0.3 * s, small ? 1.0 : 1.35), fov: 33 * w, rate: 5, turn: 8 };
    if (this.phase !== 'play' || !b || !this.what) return this.phase === 'call' ? { ...bat, eye: this.eye.pos.clone(), at: spot(11.6, 0, 1.2) } : bat;
    // Fly balls against the sky, everything else from high up behind the plate, where one sees runner, ball and bases.
    const [, R] = back(d, this.lands.x, this.lands.z), side = spot(-6, R > 0 ? -9 : 9, 6.2), over = tall ? { eye: spot(-15, 0, 17), at: spot(13.5, 0, 0) } : { eye: spot(-10.5, 0, 10.5), at: spot(13.2, 0, 0) }, k = this.long ? soft(this.lands.t - 0.5, this.lands.t + 0.3, T) : soft(0.35, 1.1, T);
    if (this.what.call === 'homer' || this.what.call === 'windows' || (this.long && k < 0.02)) { const eye = this.mid(bat.eye, side, soft(0, 1, T)), q = both(eye, b, { x: this.lands.x, y: d.y(this.lands.x, this.lands.z) + (this.yard.homer ? 1.5 : 1), z: this.lands.z }, a, tall ? 30 : 20 * w, tall ? 70 : 52); return { eye, at: q.at, fov: mix(bat.fov, q.fov, soft(0, 0.35, T)), rate: 6, turn: mix(6, 11, soft(0, 0.6, T)), lens: 7 }; }
    const fov = tall ? 64 : 41 * w, mine = this.ran(T, this.goal) > 0.2 ? 0.25 : 0, [lx, lz] = ahead(d, this.legs.f, this.legs.r);
    // From behind the plate it goes forward and up like a crane, round the hood of the backstop; from the side of a fly ball it is above that already.
    const top = tall ? spot(-2.6, 0, 9) : spot(-2.6, 0, 6.8), up = this.long ? this.mid(side, over.eye, k) : this.mid(this.mid(bat.eye, top, k), this.mid(top, over.eye, k), k);
    return { eye: up, at: this.mid(this.mid(bat.at, over.at, k), { x: mix(b.x, lx, 0.5), y: over.at.y, z: mix(b.z, lz, 0.5) }, k * mine), fov: mix(bat.fov, fov, k), rate: 4, turn: 6, lens: 4 };
  }
  private mid(a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }, k: number) { return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z: mix(a.z, b.z, k) }; }
}
