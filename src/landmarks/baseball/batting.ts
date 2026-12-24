import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key, type Key } from '../../core/input';
import type { Act, Game } from '../../game/game';
import { EYE } from '../../player/player';
import { U } from '../../render/materials';
import { card, judge } from '../../ui/card';
import { Button, CODES, rumble } from './button';
import { EVERY, follow, type Met, type Way } from './catch';
import type { Crew, Fielder } from './crew';
import { ball as ballShape, dye, GOLD, snowy, Trail, Words } from './cues';
import { Eye, type Shot } from './eye';
import { carry, FEET, halved, MPH, STEP, step, tamed, type Ball } from './flight';
import { frame, own } from './frame';
import { DOTS, overhead } from './picture';
import { ahead, back, BIGGER, Plate, type Outcome } from './plate';
import { Radio } from './radio';
import { Derby, Nine, Practice, type Mark, type Mode, type Result, type Round } from './rounds';
import { shot, type Scene } from './shots';
import { crack } from './sounds';
import { styleOf, type Kind, type Pitch } from './swing';
import type { Event, Rules, Venue } from './venue';

/** Batting: practice, a derby, nine at-bats. One button and a mark to move, real air.
 *  The place is described in venue.ts, the swing is in plate.ts, what a pitch comes to in rounds.ts, the cameras in shots.ts; here is what holds them together: the balls in play, the sounds, the boards, the way in and out. */
export interface Play extends Act { peek: () => ReturnType<Batting['peek']> }
type Phase = 'title' | 'ready' | 'windup' | 'pitch' | 'play' | 'hero' | 'run' | 'told' | 'over';
const D = Math.PI / 180, { min, max, abs, hypot, sin, cos } = Math;
const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v)), soft = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
const SWINGS: Key = key('Space', 'Space', 'Swing'), LEAVE: Key = key('KeyE', 'E', 'Leave'), VIEW: Key = key('KeyV', 'V', 'View'), SIDE: Key = key('KeyF', 'F', 'Side'), PLACE: Key = key('KeyW', 'W A S D', 'Bat'), AGAIN: Key = key('Space', 'Space', 'Again'), NUMBERS = ['Digit1', 'Digit2', 'Digit3'];
export const MODES: { id: Mode; label: string; short: string }[] = [{ id: 'practice', label: 'Practice, ten pitches', short: 'Practice' }, { id: 'derby', label: 'Home run derby', short: 'Derby' }, { id: 'nine', label: 'Nine at-bats', short: 'Nine' }];
/** Seconds between two pitches of a derby, and how long before one the coach begins to throw. */
const BEAT = 3.4, COACH = 0.9;
/** The pitcher stands a little to the right of the line, and the coach of a derby so much closer. */
const BESIDE = 0.02, CLOSER = 0.74;
/** Seconds from the bat to first base, for whether a throw comes too late. */
const TO_FIRST = 4.2;

/** A ball in play, and what will come of it: worked out the moment it leaves the bat. */
export class Fly {
  on = false; ball!: Ball; way!: Way; pitch!: Pitch; out!: Outcome;
  /** The way of a home run through the real park and over the street. */
  readonly air: { x: number; y: number; z: number }[] = [];
  readonly park: Rules; readonly white: THREE.Mesh; readonly trail = new Trail(170);
  t = 0; acc = 0;
  /** Over the wall in fair ground, foul, worth flying after, likely to come down outside; metres it would carry, and where and when it first touches something. */
  homer = false; foul = false; long = false; street = false; far = 0; x = 0; z = 0; down = 0;
  /** Who gets it, what it is worth, when that is clear, and whether it is thrown to first. */
  got: { who: Fielder; met: Met } | null = null; mark: Mark = 'hit'; bases = 0; clear = 0; first = false;
  held = false; thrown = false; touched = false; landed = 0; where = ''; feet = 0; roar = false;
  /** Seconds that are left on the screen once it is clear, or -1; the result. */
  end = -1; result: Result | null = null;
  constructor(private b: Batting, world: Game['world']) { this.park = b.V.rules(world); this.park.say = (e, q) => b.heard(this, e, q); this.white = ballShape(); this.white.frustumCulled = false; this.white.receiveShadow = false; this.white.visible = false; }
  /** Feet from the plate to the ball. */
  get now() { return this.b.feet(this.ball.x, this.ball.z); }
}

export class Batting {
  private act: Play;
  on = false;
  round: Round | null = null;
  private phase: Phase = 'ready'; private t = 0; private wait = 0;
  private pitch: Pitch | null = null;
  readonly plate: Plate; readonly button: Button; private eye: Eye; private radio: Radio; private words: Words;
  private flies: Fly[]; private latest: Fly | null = null;
  /** The world stands still for a moment when bat and ball meet, and then goes on slowly for another. */
  private still = 0; private slow = 0;
  private clock = 0; private told = false; private broken = false; private rounds = 0; private hinted = 0; private quiet = 0; private gold = false;
  private foot: 'first' | 'third' = 'first'; private first = false;
  private named = new Set<Kind>(['fastball']);
  private group = new THREE.Group();
  private cutTo: Shot | null = null; private beat = 0;
  private hand = new THREE.Vector3(); private real: Rules;
  rnd: () => number = Math.random;

  constructor(private g: Game, readonly V: Venue, private crew: Crew) {
    this.plate = new Plate(g, V.d, { signs: ['shade', 'shade', 'shade', 'spot', 'spot', 'spot'] });
    this.flies = []; this.real = V.rules(g.world); this.balls(1);
    this.words = new Words(g, 5); this.eye = new Eye(g); this.radio = new Radio(g, 'Radio', Math.random, V.radio); this.button = new Button(g, () => this.on);
    this.group.name = 'batting'; this.group.visible = false;
    g.stage.scene.add(this.group);
    this.act = { title: '', keys: [], game: 'homer', why: 'Finish the round first, or leave it with E', update: (dt) => this.update(dt), view: (dt, cam) => this.view(dt, cam), pose: (dt) => this.pose(dt), cancel: () => this.clean(), peek: () => this.peek() };
    // A long one in a round that is still going must not be lost with the page.
    addEventListener('pagehide', () => { const { best } = g.store.data, r = this.round; if (this.on && r?.mode === 'practice' && r.score > (best.homer ?? 0)) { best.homer = r.score; g.store.touch(); g.store.flush(); } });
    g.each.push((dt) => { if (this.on && !g.input.active) this.broken = true; if (this.on) this.words.update(dt); });
  }

  /** A place ahead of the plate and to the right, in the world; and feet from the plate. */
  private from(f: number, r: number) { return ahead(this.V.d, f, r); }
  feet(x: number, z: number) { return Math.round(hypot(x - this.V.d.x, z - this.V.d.z) * FEET); }
  /** So many can be in the air at once. */
  private balls(n: number) { while (this.flies.length < n) { const f = new Fly(this, this.g.world); this.flies.push(f); this.group.add(f.white, f.trail.mesh); } }

  /** For tests. */
  peek() { const f = this.latest, b = f?.on ? f.ball : null; return { phase: this.phase, t: this.t, mode: this.round?.mode, round: this.round, pitch: this.plate.pitch ?? this.pitch, plate: this.plate.peek(), ball: b && { x: b.x, y: b.y, z: b.z, state: b.state, t: b.t }, fly: f, flies: this.flies.filter((q) => q.on).length, first: this.first, crew: this.crew, cut: this.cutTo }; }

  /** Is the player close enough to the plate, and free? */
  offer() {
    const { g, V } = this, P = g.player, d = hypot(P.x - V.d.x, P.z - V.d.z);
    if (this.on || g.act || !g.garage.walking || !g.question.root.hidden || d > 2.6 || abs(P.y - V.flat(P.x, P.z)) > 0.6 || !g.claims.free(V.place, 'batting')) return;
    g.prompts.offer({ label: 'Step up to the plate', dist: d * 0.6, act: () => void this.choose() });
  }
  private get modes() { return MODES.filter((m) => this.V.modes.includes(m.id)); }
  /** The first time it begins at once. */
  private async choose() {
    const { g, V } = this, L = this.modes;
    if (L.length < 2 || !g.games.rounds('homer')) { this.start(L[0].id); return; }
    const i = await g.ask(V.ask, 'What will it be?', L.map((m) => m.label), 'Not now');
    if (i !== null && !g.act && !this.on) this.start(L[i].id);
  }

  // ------------------------------------------------------------------ round --
  start(mode: Mode) {
    if (!this.on && !this.g.claims.take(this.V.place, 'batting')) return; // the place is busy with something else
    const { g, V } = this, P = g.player, fresh = !this.on, small = g.hud.touch;
    // No jetpack on the back, and no bicycle between the pitcher and the plate.
    g.garage.makeRoom((x, z) => { const [f, r] = back(V.d, x, z); return hypot(f - V.wall / 2, r) - 0.62 * V.wall; });
    if (fresh) {
      this.act.why = g.hud.how('Finish the round first, or leave it with E', 'Finish the round first, or tap Leave');
      this.on = true; this.broken = false; this.foot = g.store.data.camera.foot; this.first = this.told = false; this.hinted = 0;
      this.eye.take(); this.group.visible = true;
      P.autoRun = false; P.vx = P.vy = P.vz = 0;
      frame(true);
      this.plate.enter();
      g.act = this.act;
    } else this.plate.again(true);
    this.button.clear(); this.clock = 0; this.gold = false;
    const games = g.games.rounds('homer');
    this.round = mode === 'practice' ? new Practice(g, this.rnd, !games && !this.rounds, games > 1) : mode === 'derby' ? new Derby(g, this.rnd) : new Nine(g, this.rnd);
    const r = this.round; if (mode === 'derby') this.balls(3);
    this.act.title = r.title; this.act.game = r.id;
    this.drop(); V.boards.show(r.view()); this.field(mode); this.crew.reset(); this.words.clear();
    if (mode === 'practice') V.stands.close(); else V.stands.open(small || g.settings.viewRadius < 400, V.crowd.fans);
    this.plate.assist = r.assist; this.plate.blind = 0; this.plate.even = r.even; this.plate.speed = V.speed; this.plate.brisk = mode === 'derby';
    if (mode === 'practice') { this.go('ready'); this.wait = fresh ? 1.2 : 0.7; if (!fresh) this.eye.cut(); } else { this.go('title'); this.eye.cut(); this.headline(1, r.title, r.under, 0.12, 3); }
    V.begin?.(mode, this.white);
    // Once through the numbers now, so that the first hit does not have to wait for them.
    const f = this.flies[0]; f.ball = { x: V.d.x, y: V.flat(V.d.x, V.d.z) + 1, z: V.d.z, vx: 18, vy: 20, vz: -30, spin: 200, tilt: 0, state: 'fly', t: 0, hits: 0 }; this.forecast(f);
    const C = g.store.data.counts, n = C['how:bat'] ?? 0;
    if (mode === 'practice' && n < 3) { C['how:bat'] = n + 1; g.store.touch(); this.hinted = 1; g.hud.say(g.hud.how('Swing when the ring closes and turns gold', 'Tap Swing when the ring closes and turns gold'), 6); }
  }
  /** Who is on the field: a coach behind a screen and three who fetch, or a whole team. */
  private field(mode: Mode) {
    const { crew, round: r } = this, derby = mode === 'derby';
    crew.gold = false; crew.stand(this.V.mound - (derby ? CLOSER : 0), BESIDE);
    for (const f of crew.field) f.p.hidden = derby && !!f.post.near;
    if (r instanceof Nine) crew.change(r.arm.folk, r.arm.scale); else crew.change(null);
    this.V.screen(derby);
  }
  /** Is there snow, on the ground or in the air? */
  private get white() { return U.uSnow.value > 0.3 || this.g.stage.conditions.snow > 0.05; }
  private go(p: Phase) { this.phase = p; this.t = 0; }
  /** No ball anywhere. */
  private drop() { for (const f of this.flies) this.gone(f); this.latest = null; this.still = this.slow = 0; this.cutTo = null; this.V.hawks.go(); this.V.stands.toward(0, 0, 0); this.pitch = null; }
  private gone(f: Fly) { f.on = false; f.white.visible = false; f.trail.clear(); }

  /** Everything back as it was. */
  private clean() {
    if (!this.on) return;
    const { g, crew } = this, P = g.player, r = this.round;
    if (r?.mode === 'practice' && this.phase !== 'over' && r.score > (g.games.best('homer') ?? 0)) g.games.result('homer', r.score);
    this.on = false; this.round = null;
    this.plate.leave(); this.group.visible = false; this.drop(); this.words.clear();
    crew.rest(); crew.home(); crew.gold = false; crew.stand(this.V.mound, BESIDE); crew.change(null); for (const f of crew.field) f.p.hidden = false; this.V.screen(false);
    this.V.boards.idle(); this.V.stands.close(); this.V.crowd.heat = 0;
    card(g).close(); frame(false);
    g.claims.give(this.V.place, 'batting');
    this.eye.release(); g.store.data.camera.foot = this.foot;
    for (const f of this.flies.splice(1)) { f.white.removeFromParent(); f.white.geometry.dispose(); f.trail.dispose(); }
    P.vx = P.vy = P.vz = 0; P.yaw = -this.V.d.aim; P.pitch = 0; P.eyeY = P.y + EYE; P.autoRun = false;
  }
  private leave() { this.g.act = null; this.clean(); }

  // ------------------------------------------------------------------- step --
  private update(raw: number) {
    const { g, round: r } = this, I = g.input;
    if (I.hit('KeyE')) { I.eat('KeyE'); this.leave(); return; }
    if (I.hit('KeyV')) { I.eat('KeyV'); this.first = !this.first; g.store.data.camera.foot = this.foot; if (this.phase !== 'play') this.eye.cut(); }
    if (raw <= 0 || !r) return;
    if (I.hit('KeyF')) { I.eat('KeyF'); if (this.phase !== 'over' && !this.plate.flip()) g.hud.say('Between two pitches', 1.6); }
    this.clock += raw;
    // A menu in the middle of a pitch: they throw that one again.
    if (this.broken) this.mend();
    const ago = this.phase === 'over' ? null : this.button.read(raw);
    // Still for a moment, slow for a moment, then as always.
    const a = min(raw, this.still), b = min(raw - a, this.slow), dt = b * 0.3 + (raw - a - b); this.still -= a; this.slow -= b;
    this.t += dt;
    const swings = this.phase === 'ready' || this.phase === 'windup' || this.phase === 'pitch' || this.phase === 'run';
    if (swings) this.plate.steer(raw); else { g.player.yaw = -this.V.d.aim; g.player.pitch = 0; }
    for (const f of this.flies) if (f.on) this.move(f, dt);
    const o = this.plate.update(dt, raw);
    if (ago !== null && swings) this.plate.press(ago);
    if (this.phase === 'title') this.titles(ago); else if (this.phase === 'ready') this.readying(); else if (this.phase === 'windup') { const q = this.crew.arm; if (q !== null && q >= 0) this.release(q); }
    else if (this.phase === 'pitch') { if (o?.kind === 'hit') this.meet(o); else if (o) { this.missed(o); const r = this.round!; if (r.over || (r instanceof Nine && r.done)) this.go('told'); else this.after(o.kind === 'miss' ? 1.5 : 0.35, false); } }
    // Three strikes, a walk, the last pitch: a moment to see that, before somebody else stands there.
    else if (this.phase === 'told') { if (this.t > 2 || (ago !== null && this.t > 0.7)) this.after(0.35, false); }
    else if (this.phase === 'run') this.running(dt, o); else if (this.phase === 'play') this.watching(ago); else if (this.phase === 'hero') this.praise(ago); else this.next();
    if (!this.on) return;
    this.plate.stay();
    this.crew.update(dt, this.live);
    this.sounds(raw);
    this.draw();
    this.act.keys = this.phase === 'over' ? this.choices : g.hud.touch ? [SWINGS, LEAVE, VIEW, SIDE] : [SWINGS, PLACE, SIDE, VIEW, LEAVE];
    this.act.note = this.round?.note(g.hud.touch) ?? '';
  }
  private mend() {
    this.broken = false;
    if (this.phase === 'windup' || this.phase === 'pitch') { this.crew.rest(); this.plate.again(true); this.go('ready'); this.wait = 0.9; }
    else if (this.phase === 'run' && (this.plate.busy || this.crew.arm !== null)) { this.crew.rest(); this.plate.again(true); this.pitch = null; this.beat = 1.6; }
  }

  /** The seats fill, the title is read. */
  private titles(ago: number | null) {
    if (this.t < 3 && !(ago !== null && this.t > 0.6)) return;
    this.words.clear(1); this.words.clear(2); if (this.V.title) this.eye.cut();
    if (this.round!.mode === 'derby') { this.go('run'); this.beat = 1.4; } else { this.go('ready'); this.wait = 1.6; this.introduce(); }
  }
  /** Who throws now, in a game. */
  private introduce() { const r = this.round; if (r instanceof Nine && !r.over) { this.g.hud.line(r.arm.name, r.arm.line, 4.2); this.quiet = 5; } }
  private readying() {
    if (this.t < this.wait || !this.plate.ready) return;
    this.go('windup'); this.crew.wind(); this.pitch = this.round!.next(this.crew.letsGo()); this.plate.blind = this.round!.blind;
  }
  private release(ago: number) {
    const p = this.pitch!, k = p.kind as Kind;
    this.plate.assist = this.round!.assist; this.plate.throw(p, ago); this.pitch = null;
    if (this.phase === 'windup') this.go('pitch');
    // A kind that is new gets its name, once in a visit, beside the pitcher and clear of the ball.
    if (this.round!.mode !== 'derby' && !this.named.has(k)) { this.named.add(k); const [x, z] = this.from(this.V.mound - 0.1, 2.1); this.words.at(2, styleOf(p).name, x, this.V.flat(x, z) + 1.35, z, 1.5, 21); }
  }
  /** Nobody hit it. */
  private missed(o: Outcome) {
    const r = this.round!, strike = Plate.strike(o.pitch);
    r.idle(o, strike); this.V.boards.show(r.view());
    if (o.kind === 'miss') this.verdict(o);
    if (!(r instanceof Nine)) return;
    if (r.done === 'strikeout') { this.radio.say('strikeout'); this.V.crowd.groan(0.5); } else if (r.done === 'walk') { this.radio.say('walk'); this.V.stands.rise(0.3, 1.5); }
    if (o.kind === 'take') this.below(r.done === 'walk' ? 'Ball four' : r.done === 'strikeout' ? 'Strike three' : strike ? 'Strike' : 'Ball', r.done ? 1.7 : 0.9, 28);
  }
  /** On to the next pitch, or to the end. */
  private after(wait: number, cut: boolean) {
    const r = this.round!;
    if (r.over) { this.finish(); return; }
    if (r instanceof Nine && r.done) { cut = true; r.done = null; r.last = 'NOW PITCHING'; this.V.boards.show(r.view()); this.crew.change(r.arm.folk, r.arm.scale); wait = max(wait, 1.4); this.introduce(); }
    if (cut) { this.eye.cut(); this.words.clear(); }
    this.drop(); this.plate.again(cut); this.crew.home(); this.V.boards.count(null);
    this.go('ready'); this.wait = wait;
    this.hint();
  }
  /** What helps, when it helps: in the first three visits, once each. */
  private hint() {
    const { g, round: r } = this;
    if (!(r instanceof Practice)) return;
    const n = r.marks.length;
    if (n === (this.hinted ? 6 : 1)) this.wind(); // who is still being told how to swing does not need a second line in front of the pitcher
    if (n === 2 && this.hinted === 1) { this.hinted = 2; g.hud.say(r.marks.every((q) => q === 'take') ? g.hud.how('Space swings the bat', 'Swing is the big button') : g.hud.how('Put the bat where the ring is, with W A S D or the mouse', 'Put the bat where the ring is, with the stick'), 4.5); }
    if (n === 4 && this.hinted === 2) { this.hinted = 3; g.hud.say('A little under it flies farther', 4); }
  }

  /** The derby: a pitch every few seconds, whatever is still in the air. */
  private running(dt: number, o: Outcome | null) {
    const r = this.round as Derby, C = this.crew;
    if (o?.kind === 'hit') this.meet(o); else if (o) this.missed(o);
    const lost = this.flies.filter((f) => f.on && !f.homer && !f.result).length, busy = this.flies.some((f) => f.on);
    if (r.outs + lost >= 10) { if (!r.over || busy) this.wait = 0.7; else if ((this.wait -= dt) <= 0) this.finish(); return; }
    this.beat -= dt;
    if (this.pitch) { if (C.arm !== null && C.arm >= 0) { this.release(C.arm); this.beat = BEAT - COACH; } return; }
    if (this.beat > 0 || this.plate.busy || !this.flies.some((f) => !f.on)) return;
    // The last out: from now on they are gold.
    C.gold = r.outs + lost >= 9; if (C.gold && !this.gold) { this.gold = true; this.radio.say('gold', {}, true); }
    r.golden = C.gold; C.wind(COACH); this.pitch = r.next(C.letsGo());
  }

  /** Bat on ball. */
  private meet(o: Outcome) {
    const { g, crew } = this, h = o.hit!, f = this.flies.find((q) => !q.on)!, b = (f.ball = o.ball!);
    Object.assign(f, { on: true, pitch: o.pitch, out: o, t: 0, acc: 0, held: false, thrown: false, touched: false, landed: 0, where: '', feet: 0, roar: false, end: -1, result: null });
    this.latest = f;
    f.park.reset(); f.park.wind = halved(tamed(g.stage.conditions.wind), this.V.d.aim);
    this.forecast(f); this.rule(f);
    f.trail.clear(); const c = o.pitch.gold ? GOLD : snowy() ? [1, 0.55, 0.2] : [1, 1, 1]; f.trail.color.setRGB(c[0], c[1], c[2]); dye(f.white, !!o.pitch.gold);
    this.contact(h.v, b);
    this.verdict(o, f.foul && f.down < 1.2 ? ', foul' : '');
    const first = crew.field[0], h1 = this.V.base * Math.SQRT1_2, bag = this.from(h1 - 0.4, h1 - 0.4);
    crew.send(f.got, f, f.first && f.got!.who !== first ? this.from(h1, h1) : null);
    if (this.round!.mode !== 'derby') { this.go('play'); this.plate.holds = true; if (f.first && f.got!.who !== first) crew.cover(first, bag[0], bag[1]); }
    if (f.homer || (f.long && f.far > 100)) { audio.play('cheer', 0.12 * this.V.crowd.loud); this.V.stands.rise(0.45, 1.2); } // they see it coming
  }
  private contact(v: number, b: Ball) {
    const q = clamp((v - 55) / 50), { g } = this;
    this.still = 0.03 + 0.04 * q; this.slow = 0.05 + 0.07 * q;
    crack(q, 'hard', this.V.echo);
    if (g.hud.touch) navigator.vibrate?.(q > 0.8 ? 35 : 12);
    rumble(q);
    g.fx.burst(b.x, b.y, b.z, q > 0.8 ? 9 : 4, 2.2, { size: 0.03, life: 0.35, color: 0xf3ead6, alpha: 0.8, fall: 5 });
  }
  /** Words about the swing stand in the lower third beside the plate, on the side where nobody stands: clear of ball, batter, buttons and messages. */
  private below(text: string, seconds: number, size: number) { const t = this.g.hud.touch, tall = innerWidth < innerHeight; this.words.on(0, text, this.first || tall ? 0.5 : 0.5 + 0.13 * this.plate.side, t ? (tall ? 0.60 : 0.66) : min(0.785, 1 - 135 / innerHeight), seconds, t ? size * 0.8 : size); }
  /** Two lines, a large one and what goes with it. */
  private headline(i: number, a: string, b: string, y: number, seconds: number) { const t = this.g.hud.touch, big = t ? 38 : 64, less = t ? (b.length > 30 ? 15 : 18) : 24; this.words.on(i, a, 0.5, this.words.high(y), seconds, big); this.words.on(i + 1, b, 0.5, this.words.high(y) + (big * 0.62 + less * 0.95) / innerHeight, seconds, less); }
  private verdict(o: Outcome, more = '') { this.below(o.word + more, o.kind === 'miss' ? 1.3 : 1.15, 32); }

  /** Follow a copy of the ball over the field at once, for the cameras and the fielders. */
  private forecast(f: Fly) {
    const b = f.ball, V = this.V, H = V.d, p = V.rules(null); p.wind = f.park.wind;
    f.way = follow(b, p, H.y, 11, () => p.gone);
    const c = carry(b, V.flat(H.x, H.z), p.wind, p), d = p.gone || !f.way.down ? c : f.way.down;
    f.homer = p.homer; f.foul = p.ruling === 'foul'; f.far = hypot(c.x - H.x, c.z - H.z); f.street = false;
    f.x = d.x; f.z = d.z; f.down = d.t; f.long = !f.foul && (f.homer || (f.down > 2 && f.far > 62));
    // Behind the wall there are seats, boards and houses: once more through those, to know where it really lands.
    if (f.homer) { const q = { ...b }, W = this.real; W.reset(); W.wind = p.wind; const each = Math.round(EVERY / STEP); f.air.length = 0; for (let i = 0; i < 9 / STEP && q.state === 'fly' && !q.hits; i++) { if (i % each === 0) f.air.push({ x: q.x, y: q.y, z: q.z }); step(q, W); } f.x = q.x; f.z = q.z; f.down = q.t - b.t; f.street = W.street; }
  }
  /** What it is worth: known now, told when everybody has seen it. */
  private rule(f: Fly) {
    const h = f.out.hit!;
    f.got = null; f.bases = 0; f.first = false;
    if (f.homer) { f.mark = 'homer'; f.bases = 4; f.clear = 99; return; }
    if (f.foul) { f.mark = 'foul'; f.clear = min(f.down, 1.1); return; }
    // One of four really hard ones goes past an infielder.
    const slip = new Set(this.crew.field.filter((q) => q.post.near && h.v > 95 && this.rnd() < 0.25)), got = this.crew.first(f.way, this.V.short, (q) => !!q.p.hidden || slip.has(q));
    f.got = got;
    if (!got) { f.mark = 'hit'; f.bases = 2; f.clear = f.down + 0.6; return; }
    const m = got.met, [F, R] = back(this.V.d, m.x, m.z), h1 = this.V.base * Math.SQRT1_2;
    if (!m.hops) { f.mark = 'out'; f.clear = m.t; return; }
    if (this.round!.mode === 'derby') { f.mark = 'hit'; f.bases = 1; f.clear = min(f.down + 0.8, m.t); return; }
    if (got.who.post.near) { const at = m.t + 0.8 + hypot(F - h1, R - h1) / 30; f.first = true; f.mark = at < TO_FIRST ? 'out' : 'hit'; f.bases = at < TO_FIRST ? 0 : 1; f.clear = at; return; }
    const at = m.t + 0.9 + hypot(F, R) / 30; f.mark = 'hit'; f.bases = at < 6.4 ? 1 : at < 9 ? 2 : 3; f.clear = min(m.t + 0.25, f.down + 2.4);
  }

  /** Let a ball go on for a while. */
  private move(f: Fly, dt: number) {
    const b = f.ball, P = f.park, gap = f.long ? 1.1 : 0.45, m = f.got?.met, last = f === this.latest;
    f.t += dt;
    if (f.held) this.carried(f); else {
      f.acc += dt;
      while (f.acc >= STEP && b.state !== 'rest') { f.acc -= STEP; step(b, P); if (b.state === 'fly') f.trail.add(b.x, b.y, b.z, gap); }
      if (P.homer && b.hits && !f.touched) { f.touched = true; f.landed = f.t; }
      if (m && f.t >= m.t && !P.gone && !P.homer) { // into the glove
        f.held = true; f.got!.who.grabs(f.t); this.hand.set(b.x, b.y, b.z); P.ruling = 'fair'; if (!f.touched) f.feet = this.feet(m.x, m.z);
        audio.hiss(520, 0.9, 0.5 * audio.near(b.x, b.z, 260), 0.05, 0, 0.001); b.vx = b.vy = b.vz = 0;
      }
    }
    if (last && f.long && !f.held && !(P.homer && f.touched)) this.V.boards.count(f.t > 0.7 ? f.now : null);
    // Those around the place get up while it comes down.
    if (last && f.long) { const k = soft(f.down - 1.9, f.down - 0.3, f.t) * (f.touched ? 1 - soft(0, 1.5, f.t - f.landed) : 1); this.V.stands.toward(f.x, f.z, k * (f.homer ? 1 : 0.7), f.homer ? 15 : 24); }
    if (f.end >= 0) { if ((f.end -= dt) < 0) this.over(f); } else if (!f.result) this.judge(f);
  }
  /** In a glove, in a hand, or on its way to first base. */
  private carried(f: Fly) {
    const w = f.got!.who, b = f.ball, q = this.hand;
    if (w.holding || !f.first) { this.crew.people.hand(w.p, w.side, q); b.x = q.x; b.y = q.y; b.z = q.z; f.landed = f.t; return; }
    if (!f.thrown) { f.thrown = true; f.trail.clear(); audio.hiss(900, 0.8, 0.12 * audio.near(q.x, q.z, 120), 0.12, 0, 0.02, 'bandpass', 1700); }
    const h1 = this.V.base * Math.SQRT1_2, [x, z] = this.from(h1, h1), l = hypot(x - q.x, z - q.z), k = clamp((f.t - f.landed) / max(0.05, f.clear - f.landed));
    if (k >= 1 && b.hits !== 99) { b.hits = 99; audio.hiss(520, 0.9, 0.4 * audio.near(x, z, 200), 0.05, 0, 0.001); }
    b.x = mix(q.x, x, k); b.z = mix(q.z, z, k); b.y = mix(q.y, this.V.flat(x, z) + 1.35, k) + l * 0.18 * k * (1 - k);
    if (k < 1) f.trail.add(b.x, b.y, b.z, 0.45);
  }

  /** Is it clear what has come of it? Then it is told, and stays on the screen for a moment. */
  private judge(f: Fly) {
    const P = f.park, b = f.ball, rest = b.state === 'rest', since = f.t - f.landed, derby = this.round!.mode === 'derby', { words } = this;
    if (P.homer) {
      if (!f.feet && (f.touched || rest)) { f.feet = max(Math.round(f.far * FEET), f.where ? 0 : Math.round(this.V.wall * FEET)); if (!derby) words.at(1, `${f.feet} ft`, b.x, b.y + 1.5, b.z, 2.4, 46, true); else words.on(1, `${f.feet} ft`, 0.5, words.high(0.18), 1.5, 44); }
      if (rest || (f.touched && since > (P.street && this.cutTo ? 1.6 : 0.45)) || f.t > 9.5) this.homer(f);
      return;
    }
    if (f.t < f.clear && !(rest && f.t > max(1.2, f.down + 0.5))) return;
    const ft = f.feet || f.now;
    this.settle(f, ft);
    if (f.mark === 'foul') { if (f.t > 1) words.at(1, 'Foul', b.x, b.y + 1.2, b.z, 1, 28); if (Math.random() < 0.25) this.radio.say('foul'); f.end = derby ? 0 : 0.7; return; }
    const caught = f.held && !f.touched, line = caught ? `Caught${ft > 150 ? `, ${ft} ft` : ''}` : f.mark === 'out' ? 'Out at first' : f.where === 'ivy' ? `Off the ivy, ${ft} ft` : f.bases > 1 ? `${['', '', 'Double', 'Triple'][f.bases]}, ${ft} ft` : ft > 150 ? `${ft} ft` : 'Safe at first';
    if (!derby || caught) words.at(1, line, b.x, max(b.y, this.V.flat(b.x, b.z)) + 1.7, b.z, 1.25, 28);
    f.end = derby ? 0 : 1.05;
    if (caught && ft > 330) { this.V.crowd.groan(0.8); this.radio.say('wall'); } else if (f.mark === 'out') { if (Math.random() < 0.5) this.radio.say(caught ? 'caught' : 'out'); }
    else { this.V.crowd.react('clap', 1.8, ft > 300 ? 0.8 : 0.35); this.V.stands.rise(f.bases > 1 ? 0.7 : 0.35, 1.6); if (!derby) this.radio.say(f.bases > 1 ? 'double' : 'single'); }
  }
  /** Write down what it is. In a derby it counts at once, else when one goes on. */
  private settle(f: Fly, ft: number) {
    const h = f.out.hit!, r = this.round!, [F, R] = back(this.V.d, f.homer ? f.x : f.ball.x, f.homer ? f.z : f.ball.z);
    f.feet = ft; f.result = { mark: f.mark, bases: f.bases, feet: f.mark === 'homer' || f.mark === 'hit' ? ft : 0, mph: h.v, up: h.up, caught: f.held && !f.touched, f: F, r: R, gold: !!f.pitch.gold };
    if (r.mode === 'derby') { r.landed(f.result); this.V.boards.show(r.view()); }
  }
  private homer(f: Fly) {
    const { radio, V } = this, P = f.park, r = this.round!, h = f.out.hit!, k = (P.street && V.street?.(f.ball)) || f.where || 'into the bleachers', snow = this.white;
    this.settle(f, f.feet); f.end = r.mode === 'derby' ? 0.5 : 0.25;
    this.V.boards.homer(f.feet, k, h.v, h.up);
    const n = r.t.homers;
    if (!(r.mode === 'derby' && n > 0 && n % 5 === 0 && radio.say('hot', { n }))) { if (snow) radio.say('snow'); else if (P.street) radio.say('street'); else if (f.feet >= 430) radio.say('far', { ft: f.feet }); else radio.say('homer'); }
    V.out?.(P.street, snow, k);
  }
  /** Nothing more to see of it. */
  private over(f: Fly) {
    const { words, latest } = this;
    if (this.round!.mode === 'derby') { this.gone(f); if (latest === f) { this.latest = null; this.V.boards.count(null); this.V.stands.toward(f.x, f.z, 0); } this.crew.home(); return; }
    if (!f.homer || this.first || this.phase !== 'play') { this.close(f); return; }
    this.go('hero'); this.eye.cut(); this.cutTo = null; this.V.hawks.go(); this.plate.admire(); f.white.visible = false; f.trail.clear();
    words.clear(); this.headline(3, 'Home run', `${f.feet} ft, ${Math.round(f.out.hit!.v)} mph`, 0.17, 2.2);
  }
  private close(f: Fly) { const r = this.round!, far = hypot(this.eye.pos.x - this.V.d.x, this.eye.pos.z - this.V.d.z) > 16; r.landed(f.result!); this.V.boards.show(r.view()); this.after(0.35, f.long || f.t > 1.6 || far); }
  private watching(ago: number | null) {
    const f = this.latest;
    if (!f?.on) { this.after(0.3, true); return; }
    // A second press skips the rest.
    if (ago === null || this.t < 1.1 || f.end >= 0) return;
    for (let i = 0; i < 260 && f.on && !f.result; i++) { this.crew.update(0.05, f.ball); this.move(f, 0.05); }
    f.end = min(f.end, 0.15);
  }
  /** After a home run a look at who hit it. */
  private praise(ago: number | null) { if (this.t > 1.05) this.plate.trot(); if (this.t > 2.25 || (ago !== null && this.t > 0.3)) this.close(this.latest!); }

  /** What the park has to say about a ball. */
  heard(f: Fly, e: Event, b: Ball) {
    const near = audio.near(b.x, b.z, 330), d = this.feet(b.x, b.z), P = f.park, touch = () => { f.touched = true; f.landed = f.t; };
    if (P.homer && !f.roar) { // the moment it is over the wall
      f.roar = true; this.V.crowd.react('cheer', 5); audio.play('cheer', 0.9 * this.V.crowd.loud); this.V.stands.rise(1, 4.5);
      if (f.street && this.phase === 'play' && !this.first && (this.cutTo = this.V.corner?.(this.g.world, f.air) ?? null)) { this.eye.cut(); this.V.hawks.come(f.x, f.z, this.cutTo.eye, max(0.3, f.down - f.t)); }
    }
    if ((e === 'fair' || e === 'foul') && !f.touched) touch();
    if (e === 'fair') { if (b.state !== 'roll') audio.hiss(230, 0.8, 0.5 * near, 0.07); if (!f.feet && f.out.hit!.up > 5 && !f.where) f.feet = d; }
    if (e === 'ivy') { touch(); f.where ||= 'ivy'; if (!f.feet) f.feet = d; audio.hiss(1900, 0.6, 0.45 * near, 0.2, 0, 0.01); }
    if (e === 'basket' || e === 'pole') { f.feet = 0; touch(); } // it may have brushed something on the way: the length is that of a home run
    if (e === 'basket') { f.where = 'into the basket. That counts here'; audio.tone(620, 0.12 * near, 0.5, 'triangle', 0, 0.002); audio.hiss(3000, 0.8, 0.3 * near, 0.18); }
    if (e === 'pole') { f.where = 'off the foul pole'; for (const q of [517, 1240, 1930]) audio.tone(q, 0.22 * near + 0.03, 1.4, 'triangle', 0, 0.001); }
    if (e === 'thud') audio.hiss(P.homer ? 300 : 180, 0.8, (P.homer ? 0.5 : 0.4) * (this.cutTo ? 1 : near), 0.1);
    if (e === 'street' && this.cutTo && Math.random() < 0.55) for (let i = 0; i < 4; i++) audio.tone(440, 0.03, 0.22, 'square', 0.9 + i * 0.5, 0.01, 520); // somebody's car alarm
  }

  /** The end of a round: the books, and the card. */
  private finish() {
    const { g } = this, r = this.round!, p = g.games.list.find((q) => q.id === r.id)!;
    this.drop(); this.plate.again(true); this.crew.rest(); this.crew.home(); this.V.boards.count(null); this.V.boards.show(r.view());
    this.words.clear(); this.go('over'); this.eye.cut(); this.rounds++;
    // Nothing is not a result.
    const c = r.big(), q = r.score > 0 ? judge(g, r.id, r.score) : { record: false, next: p.medals ? `Bronze at ${p.say(p.medals[0])}` : '' };
    if (r.mode !== 'practice') { this.V.stands.rise(q.record ? 1 : 0.5, 3); if (q.record) audio.play('cheer', 0.7 * this.V.crowd.loud); }
    if (q.record) audio.play('found', 0.6);
    const colour = (d: { mark: Mark; gold: boolean }) => (d.mark === 'homer' ? (d.gold ? DOTS.gold : DOTS.homer) : d.mark === 'hit' ? DOTS.hit : d.mark === 'foul' ? DOTS.foul : DOTS.out);
    card(g).show({ title: r.title, big: c.big, unit: c.unit, ...q, facts: c.facts, art: (k, w, h) => overhead(k, w, h, this.V.outline(), this.V.base, r.t.dots.map((d) => ({ f: d.f, r: d.r, big: d.mark === 'homer', color: colour(d) }))), ...(c.line ? { who: 'Radio', says: c.line } : {}) }, 1e9);
    this.others = []; this.offers();
  }
  /** What one can do after a round: the same again, or another one by its number. A controller has no numbers, but two buttons that are free here. */
  private choices: Key[] = []; private others: { key: Key; mode: Mode }[] = []; private pads = false;
  private offers() {
    const pad = this.g.input.padded;
    if (this.others.length && pad === this.pads) return;
    this.pads = pad; let n = 0;
    this.others = this.modes.flatMap((m, i) => (m.id === this.round!.mode ? [] : [{ mode: m.id, key: pad ? key(['KeyH', 'KeyC'][n++], '', m.short) : key(NUMBERS[i], String(i + 1), m.short) }]));
    this.choices = [AGAIN, ...this.others.map((o) => o.key), LEAVE];
  }
  /** The first moment counts for nothing, because one is still swinging. */
  private next() {
    const I = this.g.input, hit = (c: string) => I.hit(c) && (I.eat(c), true);
    this.offers();
    const again = [...CODES].map(hit).some(Boolean), other = this.others.find((o) => hit(o.key.code));
    if (this.t < 0.7 || !(again || other)) return;
    this.start(again ? this.round!.mode : other!.mode); card(this.g).close();
  }

  /** One line about the wind, once in a visit. */
  private wind() {
    if (this.told) return;
    this.told = true;
    const [x, z] = this.g.stage.conditions.wind, A = this.V.d.aim, v = hypot(x, z) / MPH, out = (x * sin(A) - z * cos(A)) / MPH, across = (x * cos(A) + z * sin(A)) / MPH, n = Math.round(v);
    // Short, so that it stays clear of the card on a small screen.
    this.g.hud.say(v < 3 ? 'No wind today. Nobody to blame.' : abs(out) > abs(across) * 0.7 ? (out > 0 ? `Wind blows out at ${n} mph. Aim high.` : `Wind blows in at ${n} mph. Stay low.`) : `Wind blows to ${across > 0 ? 'right' : 'left'} field at ${n} mph`, 5);
  }
  /** Radio and crowd go along with what flies. */
  private sounds(dt: number) {
    const f = this.latest, k = f?.on && !f.foul ? (f.homer ? soft(0.2, f.down, f.t) : f.long ? 0.75 * soft(0.3, f.down, f.t) * (f.touched || f.held ? 0.3 : 1) : 0.25) : 0;
    this.V.crowd.heat = k; this.radio.update(dt, this.phase === 'over' ? 0.25 : 0.5, k);
    if ((this.quiet -= dt) < 0 && this.phase === 'ready' && this.round?.mode === 'nine' && Math.random() < dt * 0.05) this.radio.say('start');
  }

  // ---------------------------------------------------------------- picture --
  /** Is a pitch or a hit on its way? */
  get busy() { return this.on && (this.phase === 'pitch' || this.phase === 'play' || this.phase === 'run'); }
  /** The ball in play, for whoever watches it. */
  get live() { const f = this.latest; return f?.on && !f.held && f.end < 0 ? f.ball : null; }
  /** Balls, trails and their shadows for this moment. */
  private draw() {
    const { g, flies, plate, phase, V } = this, diamondY = V.d.y, cam = g.stage.camera, C = cam.position, px = (2 * Math.tan((cam.fov * D) / 2)) / innerHeight, S = plate.signs;
    plate.draw(cam, phase === 'play' || phase === 'hero' || phase === 'title' || phase === 'over');
    flies.forEach((f, i) => {
      S.hide(i); S.hide(3 + i);
      if (!f.on || phase === 'hero') return;
      // Far away it is drawn larger than it is, or nobody would see it.
      const b = f.ball, w = f.white, l = hypot(b.x - C.x, b.y - C.y, b.z - C.z), up = f.park.gone ? 99 : b.y - diamondY(b.x, b.z);
      w.visible = true; w.position.set(b.x, b.y, b.z); w.scale.setScalar(f.held && !f.thrown ? 0.045 : max(0.0366 * BIGGER.hard, l * 3.6 * px)); w.rotation.set(this.clock * 21, 0, this.clock * 9);
      f.trail.draw(C, 6.5 * px, 0.06, f.held && !f.thrown ? 0 : 0.85 * (f.end >= 0 ? clamp(f.end * 2.5) : 1), f.long ? 0.42 : 0.12);
      if (f.held) return;
      if (up < 40) S.put(i, b.x, diamondY(b.x, b.z) + 0.05, b.z, 0.2 + up * 0.03, 0.5 / (1 + up * 0.05));
      if (f.long && !f.homer && !f.touched && f.t > 0.6) S.put(3 + i, f.x, V.flat(f.x, f.z) + 0.05, f.z, 1.3, 0.55 * soft(0.6, 1.1, f.t));
    });
  }
  private pose(dt: number) { this.plate.first = this.first && this.phase !== 'over'; own(this.first && (this.phase === 'pitch' || this.phase === 'play' || this.phase === 'run')); this.plate.pose(this.still > 0 ? 0 : this.slow > 0 ? dt * 0.3 : dt); }
  private view(dt: number, cam: THREE.PerspectiveCamera) {
    const { plate, phase, latest } = this, s: Scene = { phase, t: this.t, side: plate.side, first: this.first && phase !== 'over', eyes: plate.eyes(), gaze: this.first ? plate.gaze() : null, fly: latest?.on ? latest : null, cut: this.cutTo, small: this.g.hud.touch || innerHeight < 500 };
    this.eye.go(shot(this.V, s, cam.aspect), dt * (this.still > 0 ? 0.25 : this.slow > 0 ? 0.5 : 1), cam, this.cutTo ? undefined : this.V.flat);
    return s.first ? 'own' : true;
  }
}
