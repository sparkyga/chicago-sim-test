import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import type { Act, Game } from '../../game/game';
import { WEAR, type Folk, type Person } from '../../render/people';
import { card, judge } from '../../ui/card';
import { ease } from '../shows/kit';
import type { Booth } from './booth';
import type { Cow } from './cow';
import type { Hen } from './hen';
import { bird, blow, hello, nobody, RUNS, set, tock, visitor, wheel, wheeze } from './organ';
import { BOOTH, CASE, frame, LAMPS, lampAt, STAND } from './plan';
import { type Board, BLIND, EMPTY, line, OPENINGS, over, peck, put, winner } from './rules';

export const ID = 'ruth', MEDALS: [number, number, number] = [3, 6, 10];
/** What stood on the board when it was painted for the last time. */
export const BEFORE = 41218;
/** Where she waits, and where she stands to look at the cow: beside the window, where only one lamp is in reach. [to the visitor's right, ahead of the middle] */
const HOME = [0.20, 0.04], POST = [0.045, 0.13];
const { min, max, hypot, PI } = Math;
type Tuned = ReturnType<typeof hello>;

/** What hangs in the glass at night. */
export const NOTE = (theirs: number): [string, string] => ['BACK AT|SUNRISE', theirs ? 'She would rather|not talk about it.' : 'Still undefeated.'];

/** One visitor, one hen, nine lamps. */
export class Play {
  on = false;
  /** Hers to peck, ours to set, or a game that is over. */ phase: 'hers' | 'ours' | 'over' = 'over';
  b: Board = EMPTY; opened = 0; pecks = 0;
  booth: Booth | null = null; hen: Hen | null = null; cow: Cow | null = null;
  /** Seconds since the act began, since her turn began, since the game was over. */ T = 0; t = 0; done = 0;
  /** Counts what she did without looking, for the suite. */ blind = 0;
  /** For the suites: fixed luck. */ rnd: () => number = Math.random;
  /** Is it day, so that she works? Set from outside. */ awake = true;
  cursor = 4;
  /** The first game ever: the panel says how it goes. */ private fresh = false;
  private act: Act | null = null; private step: 'think' | 'go' | 'aim' | 'peck' | 'cow' | 'blind' = 'think'; private s = 0; private pick = -1;
  private tune: { t: Tuned; at: number; sick?: boolean } | null = null; private shown = { hers: 0, theirs: 0 }; private roll: { from: number; who: 'hers' | 'theirs'; to: number } | null = null;
  private eyes: [number, number] = [0, 0]; private slip = [0, 0]; private stuck = 0; private ray = new THREE.Raycaster(); private tapped: [number, number] | null = null;
  /** The end she did not see coming: seconds into it, and who came to look. */ private last = -1; private otto: Person | null = null; private hat: THREE.Object3D | null = null; private fed = false;

  constructor(private g: Game) {
    g.stage.renderer.domElement.addEventListener('pointerdown', (e) => { if (this.on && (e.pointerType === 'touch' || !g.input.locked)) this.tapped = [(e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2]; });
  }

  private get n() { return this.g.store.data.counts; }
  get hers() { return BEFORE + (this.n['ruth:won'] ?? 0); } get theirs() { return this.n['ruth:lost'] ?? 0; }
  /** Games in a row in which the visitor did not lose. */ get row() { return this.n['ruth:row'] ?? 0; }
  private near = () => min(1, 0.35 + 0.65 * audio.near(BOOTH.x, BOOTH.z, 30));
  /** A place in her room, in the world. */
  at(u: number, y: number, x: number): [number, number, number] { return this.booth!.B.world(x, y, -u); }
  /** Which way she faces in the world for a direction in the booth. */ private facing(du: number, dx: number) { return BOOTH.a + Math.atan2(du, dx); }
  /** Send her somewhere. */ private send(u: number, x: number, du: number, dx: number, v = 0.8) { const [X, , Z] = this.at(u, 0, x); this.hen!.go(X, Z, this.facing(du, dx), v); }
  private home(v = 0.8) { this.send(HOME[0], HOME[1], -0.45, 0.9, v); }

  /** Everything as when nobody plays. */
  rest() { this.shown.hers = this.hers; this.shown.theirs = this.theirs; this.roll = null; this.b = EMPTY; this.booth?.count(this.hers, this.theirs); this.booth?.board(EMPTY, null, false); this.booth?.mark(null); if (this.booth) this.booth.grain.visible = false; }

  // -------------------------------------------------------------------- begin --
  begin() {
    const { g } = this, P = g.player;
    if (g.act || !this.booth || !this.hen || !g.claims.take('farm', ID)) return;
    const [X, , Z] = frame().world(STAND, 0, 0.15), F = frame();
    this.on = true; this.T = 0; this.cursor = 4; this.last = -1; this.slip = [0, 0]; this.tapped = null;
    P.x = X; P.z = Z; P.y = g.world.floor(X, Z, P.y + 0.6).y; P.vx = P.vy = P.vz = 0; P.yaw = F.yaw(-1, 0); P.pitch = 0; P.eyeY = P.y + 1.66; P.grounded = true; P.autoRun = false; this.eyes = [P.yaw, 0];
    g.garage.makeRoom((x, z) => hypot(x - BOOTH.x, z - BOOTH.z) - 4);
    this.act = g.act = { title: 'Ruth', keys: [], note: '', game: ID, music: 'none', update: (dt) => this.update(dt), view: (dt, cam) => this.view(dt, cam), pose: (dt) => this.stand(dt), cancel: () => this.leave() };
    this.fresh = !g.games.rounds(ID);
    this.game();
  }

  private game() {
    const { n } = this, i = n['ruth:games'] ?? 0;
    n['ruth:games'] = i + 1; this.g.store.touch();
    this.b = EMPTY; this.opened = OPENINGS[i % 9]; this.pecks = 0; this.phase = 'hers'; this.t = 0; this.step = 'think'; this.s = 0; this.last = -1; this.fed = false;
    card(this.g).close(); this.booth!.say(''); this.booth!.grain.visible = false; this.settle(); this.play(hello(this.near)); this.hen!.be('look'); this.home(1.0); this.keys();
  }
  /** Numbers that were still on their way are there now. */
  private settle() { this.shown.hers = this.hers; this.shown.theirs = this.theirs; this.roll = null; this.booth!.count(this.shown.hers, this.shown.theirs); }
  private keys() { const a = this.act; if (a) a.keys = [key('Space', 'Space', this.phase === 'over' ? 'Again' : 'Set the lamp'), key('KeyE', 'E', 'Leave')]; }
  private play(t: Tuned, sick = false) { this.tune = { t, at: 0, sick }; }

  /** However it ends. */
  private leave() {
    if (!this.on) return; const { g } = this;
    this.on = false; this.act = null; this.tune = null; this.gone();
    if (this.last >= 0) this.won();
    if (this.row > (g.store.data.best[ID] ?? 0)) g.games.result(ID, this.row);
    card(g).close(); this.rest(); this.booth?.say(''); if (this.hen) { this.hen.be('look'); this.home(); }
    [g.player.yaw, g.player.pitch] = this.eyes; g.stage.lens(); g.rig.cut();
  }
  private gone() { if (this.otto) { this.otto.holds = undefined; this.g.locals.dismiss(this.otto); this.otto = null; } if (this.hat) { this.hat.removeFromParent(); this.hat.visible = false; } }

  // ------------------------------------------------------------------- frames --
  private update(dt: number) {
    const { g } = this, I = g.input, P = g.player;
    if (I.hit('KeyE')) { I.eat('KeyE'); g.act = null; this.leave(); audio.play('mount', 0.4); return; }
    // The mouse moves the frame from lamp to lamp and turns nobody round.
    this.slip[0] += -(P.yaw - this.eyes[0]); this.slip[1] += P.pitch - this.eyes[1]; P.yaw = this.eyes[0]; P.pitch = this.eyes[1]; P.vx = P.vy = P.vz = 0;
    if (dt <= 0) return;
    this.T += dt; this.t += dt; this.s += dt;
    const go = ['Space', 'Enter', 'Mouse0'].some((c) => I.hit(c)), tap = this.tap();
    this.steer(dt);
    if (this.phase === 'ours') { if (tap !== null) { this.cursor = tap; this.mine(tap); } else if (go) this.mine(this.cursor); } else if (this.phase === 'over') { if ((go || this.tapped) && this.done > (this.last >= 0 && this.last < 100 ? 17.2 : 0.55)) { if (this.awake) this.game(); else { g.act = null; this.leave(); g.hud.say('The sun is down. Ruth has gone to bed.'); return; } } }
    this.tapped = null;
    if (this.phase === 'hers') this.think();
    if (this.phase === 'over') { this.done += dt; if (this.last >= 0) this.finale(dt); else this.after(); }
    this.sing(dt); this.turn();
    const { booth: B } = this; B!.mark(this.phase === 'ours' ? this.cursor : null, this.T); this.lights();
    if (this.act) this.act.note = this.phase === 'over' ? (this.last >= 0 ? '' : this.b.includes('.') || winner(this.b) ? 'Bird wins' : 'Nobody wins') : this.phase === 'hers' ? 'Her turn' : this.row ? `Your turn. ${this.row} in a row without losing` : this.fresh && this.pecks < 3 ? g.hud.how('WASD chooses, Space sets', 'Tap a lamp', 'The stick chooses, A sets') : 'Your turn. Take your time';
  }

  /** Which lamp was tapped, or null. */
  private tap(): number | null {
    if (!this.tapped) return null;
    const { ray } = this, cam = this.g.stage.camera; ray.setFromCamera(new THREE.Vector2(...this.tapped), cam);
    const o = this.booth!.B.local(ray.ray.origin.x, ray.ray.origin.y, ray.ray.origin.z), q = ray.ray.at(10, new THREE.Vector3()), e = this.booth!.B.local(q.x, q.y, q.z), k = (CASE.front - o[0]) / (e[0] - o[0]), y = o[1] + (e[1] - o[1]) * k, u = -(o[2] + (e[2] - o[2]) * k);
    for (let i = 0; i < 9; i++) { const [a, b] = lampAt(i); if (Math.abs(u - a) < LAMPS.step / 2 && Math.abs(y - b) < LAMPS.step / 2) return i; }
    return null;
  }
  private steer(dt: number) {
    const I = this.g.input, [f, r] = I.move(false), hit = (a: string, b: string) => I.hit(a) || I.hit(b); let dx = (hit('KeyD', 'ArrowRight') ? 1 : 0) - (hit('KeyA', 'ArrowLeft') ? 1 : 0), dy = (hit('KeyS', 'ArrowDown') ? 1 : 0) - (hit('KeyW', 'ArrowUp') ? 1 : 0);
    // A stick steps once, and again when it is held.
    const keys = I.held('KeyW', 'KeyA', 'KeyS', 'KeyD'), out = !keys && hypot(f, r) > 0.55; if (!out) this.stuck = 0; else if ((this.stuck -= dt) <= 0) { this.stuck = this.stuck < -0.02 ? 0.34 : 0.26; if (Math.abs(r) > Math.abs(f)) dx = Math.sign(r); else dy = -Math.sign(f); }
    const S = this.slip; for (const i of [0, 1]) if (Math.abs(S[i]) > 0.10) { if (i) dy = -Math.sign(S[i]); else dx = Math.sign(S[i]); S[0] = S[1] = 0; } for (const i of [0, 1]) S[i] *= Math.exp(-dt * 1.5);
    if (!dx && !dy) return;
    const x = min(2, max(0, (this.cursor % 3) + dx)), y = min(2, max(0, Math.floor(this.cursor / 3) + dy)), n = y * 3 + x; if (n !== this.cursor) { this.cursor = n; if (this.phase === 'ours') audio.tone(1500, 0.025, 0.03, 'triangle'); }
  }

  // -------------------------------------------------------------------- moves --
  private mine(i: number) {
    if (this.b[i] !== '.') { audio.play('click', 0.35); return; }
    this.b = put(this.b, i, 'O'); set(this.near()); this.show();
    if (over(this.b)) { this.end(); return; }
    this.phase = 'hers'; this.t = this.s = 0; this.step = 'think'; this.hen!.be('think'); this.keys();
  }
  private show() { this.booth!.board(this.b, null, false); }

  /** Her turn. She looks, goes behind the lamp, takes aim with one eye and pecks. If the cow has something to say she runs to the window, looks out, and pecks what is there. */
  private think() {
    const H = this.hen!, C = this.cow!, first = !this.pecks, front = this.at(...lampAt(4), CASE.front);
    H.eye2 = [C.beast.x, C.beast.y + 1.3, C.beast.z];
    const deaf = first || this.b[BLIND] !== '.';
    if (C.calls && !deaf && (this.step === 'think')) { this.step = 'cow'; this.s = 0; H.be('cow'); this.look(); }
    switch (this.step) {
      case 'think':
        if (C.calls && !first) { if (H.mood !== 'cow') { H.be('cow'); this.look(); } this.s = min(this.s, 0.1); return; } // the lamp beside her is taken: she looks, and looks back in time
        if (first && this.t < 1.0) { H.eye = this.eye(); H.be('look'); return; }
        H.aim = front; H.be('think');
        if (this.s > (first ? 1.5 : 0.42)) { this.pick = first ? this.opened : peck(this.b, this.rnd); const [u] = lampAt(this.pick); this.step = 'go'; this.s = 0; H.be('look'); H.eye = this.at(...lampAt(this.pick), CASE.front); this.send(u + 0.02, 0.09, 0, 1, 1.05); }
        return;
      case 'go': if (H.there || this.s > 1.6) { this.step = 'aim'; this.s = 0; H.aim = this.at(...lampAt(this.pick), CASE.front - 0.035); H.be('aim'); } return;
      case 'aim': if (this.s > 0.24) { this.step = 'peck'; this.s = 0; H.be('peck'); } return;
      case 'cow': if ((H.there && this.s > 0.42) || this.s > 1.1) { this.step = 'blind'; this.s = 0; this.pick = BLIND; H.aim = this.at(...lampAt(BLIND), CASE.front - 0.03); H.be('blind'); this.blind++; } return;
      case 'peck': case 'blind': if (this.s > 0.085) this.pecked(); return;
    }
  }
  /** To the window, side on to the glass, the cow behind her. */
  look() { this.send(POST[0], POST[1], -1, 0.25, 1.3); }
  private pecked() {
    const blind = this.step === 'blind';
    this.b = put(this.b, this.pick, 'X'); this.pecks++; tock(this.near()); this.show();
    if (over(this.b)) { this.end(); return; }
    this.phase = 'ours'; this.t = 0; this.keys(); if (!blind) this.back = 0.16; else this.back = 1e9;
  }
  /** Seconds until she goes back to the window. */ private back = 0;

  /** What she does while it is not her turn. */
  idle(dt: number) {
    const H = this.hen!, C = this.cow, calls = !!C?.calls && this.phase !== 'over'; H.eye = this.on ? this.g.stage.camera.position.toArray() as [number, number, number] : this.eye();
    if (C) H.eye2 = [C.beast.x, C.beast.y + 1.3, C.beast.z];
    if (this.phase === 'ours' && this.on) { if (calls) { if (H.mood !== 'cow' && H.mood !== 'blind') { H.be('cow'); this.look(); } return; } if (this.back > 1e8 || H.mood === 'cow') { this.back = 0; } if ((this.back -= dt) < 0 && (H.mood === 'peck' || H.mood === 'cow' || H.mood === 'blind')) { H.be('look'); this.home(); } }
  }
  private eye(): [number, number, number] { const P = this.g.player; return [P.x, P.y + 1.6, P.z]; }

  // --------------------------------------------------------------- it is over --
  private end() {
    const w = winner(this.b), { n, g } = this;
    this.phase = 'over'; this.done = 0; this.keys();
    if (w === 'O') {
      n['ruth:lost'] = (n['ruth:lost'] ?? 0) + 1; n['ruth:row'] = this.row + 1; g.store.touch(); this.hen!.be('dread'); this.hen!.aim = this.at(...lampAt(BLIND), CASE.front);
      this.last = g.quests.has(ID) ? 100 : 0; /* from the second time on there is no speech, and no egg */ this.tune = null; this.streak(); return;
    }
    if (w === 'X') { const was = this.row; n['ruth:won'] = (n['ruth:won'] ?? 0) + 1; n['ruth:row'] = 0; g.store.touch(); this.booth!.say('BIRD WINS'); this.play(bird(this.near)); this.hen!.be('triumph'); this.send(HOME[0] + 0.12, 0, 0, 1, 1); if (was) this.tell(was, 'She ended it.'); else g.games.result(ID, 0); return; }
    n['ruth:row'] = this.row + 1; g.store.touch(); this.booth!.say('NOBODY WINS'); this.play(nobody(this.near)); this.hen!.be('look'); this.home(); this.streak();
  }
  /** A medal is told when it is reached. */
  private streak() { const r = this.row; if (MEDALS.includes(r) && r > (this.g.store.data.best[ID] ?? 0)) this.tell(r); }
  private tell(r: number, says?: string) { card(this.g).show({ title: 'Without losing to Ruth', big: `${r}`, unit: r === 1 ? 'game' : 'in a row', ...judge(this.g, ID, r), says }, 5); }

  /** After a game she has won: a lap of honour, one grain, and one more on the board. */
  private after() {
    const H = this.hen!, B = this.booth!, X = winner(this.b) === 'X', d = this.done, l = line(this.b);
    B.board(this.b, l, !!l && d < 2.4 && Math.floor(d * 5) % 2 === 1);
    if (!X) return;
    if (d > 0.7 && !this.roll && this.shown.hers < this.hers) { this.roll = { from: this.T, who: 'hers', to: this.hers }; wheel(this.near()); }
    if (d > 1.55 && H.mood === 'triumph') { H.be('look'); this.send(0.36, -0.06, 0.5, 0.75, 0.7); }
    // The grain comes down the spout and lies there for as long as it takes a hen.
    const q = B.grain, at = d - 1.7; if (at > 0 && !this.fed) { q.visible = true; const y = max(CASE.floor + 0.014, CASE.top - 0.16 - 4.9 * at * at); q.position.set(0.10 + 0.04 * min(1, at * 3), y, -0.50); if (y < CASE.floor + 0.02 && H.mood === 'look' && at > 0.3) { H.aim = this.at(0.50, CASE.floor + 0.014, 0.14); H.be('eat'); audio.tone(2300, 0.03 * this.near(), 0.03, 'triangle'); } if (H.mood === 'eat' && H.t > 0.42) { q.visible = false; this.fed = true; audio.tone(1500, 0.04 * this.near(), 0.03, 'triangle'); } }
    if (this.fed && H.mood === 'eat' && H.t > 0.85) { H.be('look'); this.home(); }
  }

  /** The visitor wins. Nobody has prepared anything for that. */
  private finale(dt: number) {
    const { g } = this, H = this.hen!, B = this.booth!, a = this.last, t = (this.last = a + dt), was = (s: number) => a < s && t >= s, l = line(this.b), again = a >= 100, d = this.done;
    B.board(this.b, l, !!l && d > 0.5 && d < 3.4 && Math.floor(d * 4) % 2 === 1);
    if (again) {
      if (was(100.9)) { B.say('THE VISITOR WINS'); audio.hiss(1200, 3, 0.05, 0.3); this.play(visitor(this.near), true); this.roll = { from: this.T, who: 'theirs', to: this.theirs }; wheel(this.near()); }
      if (was(102)) H.be('back'); if (H.mood === 'back' && !this.turned) { this.turned = true; this.send(HOME[0] + 0.06, 0, 0, -1, 0.6); } if (d > 3) this.last = -1; if (d > 3) { this.done = 3; this.turned = false; }
      return;
    }
    if (was(1.3)) { B.say('THE VISITOR WINS'); audio.hiss(1200, 3, 0.06, 0.35); audio.tone(118, 0.05, 0.5, 'sawtooth'); }
    if (was(1.9)) this.play(visitor(this.near), true);
    if (was(3.1)) { this.roll = { from: this.T, who: 'theirs', to: this.theirs }; wheel(1, true); }
    if (was(6.6)) { H.be('back'); this.send(HOME[0] + 0.10, 0.0, 0.15, -1, 0.45); }
    if (was(7.6)) this.come();
    if (this.otto) this.gesture(t - 7.6);
    if (was(9.8)) g.hud.line('Otto', 'What do we tell the children?', 3.6);
    if (was(12.3)) H.be('lay');
    if (was(14.2)) { B.egg.visible = true; audio.tone(520, 0.10, 0.10, 'sine', 0, 0.004, 860); audio.hiss(2400, 1, 0.04, 0.12, 0.02); }
    if (was(15.2)) g.hud.line('Otto', 'That has nothing to do with it.', 3.6);
    if (was(15.0)) { H.be('look'); this.home(0.4); }
    if (was(17.2)) { this.won(); this.keys(); }
  }
  private turned = false;
  /** Known from now on, whether or not somebody stayed for the egg. */
  private won() { const { g } = this; if (g.quests.has(ID)) return; g.quests.complete(ID); if (this.booth) this.booth.egg.visible = true; if (this.row > (g.store.data.best[ID] ?? 0) && !MEDALS.includes(this.row)) g.games.result(ID, this.row); }

  /** Otto has heard the organ. He stands beside the booth when one looks. */
  private come() {
    const { g } = this, [x, , z] = frame().world(0.95, 0, 1.55), y = g.world.floor(x, z, g.player.y + 0.6).y;
    this.otto = g.locals.extra({ x, y, z, yaw: frame().yaw(-0.55, -1), mode: 'stand', folk: { ...OTTO }, scale: 1 }); this.otto.keen = true; this.otto.look = new THREE.Vector3(...this.at(0.3, CASE.floor + 0.3, 0.1));
  }
  /** The hand goes to the cap, and the cap to the chest. */
  private gesture(t: number) {
    const q = this.otto!, up = ease(t, 0.7, 1.35), down = ease(t, 1.6, 2.4), bare = t > 1.45, r = (a: number, b: number, c: number) => (a + (b - a) * up) * (1 - down) + c * down;
    q.folk.wear = bare ? OTTO.wear & ~WEAR.cap : OTTO.wear; q.holds = bare && this.hat ? [this.hat, null] : undefined;
    const bow = 0.10 * down; q.pose = { hip: [0, 0.93, 0], lean: 0.03 + bow, look: -0.12 - bow * 1.6, hands: [[r(0.05, 0.20, 0.24), r(0.86, 1.70, 1.16), r(0.27, 0.10, 0.06)], [0.05, 0.86, -0.27]], feet: [[0.03, 0.085, 0.12], [-0.02, 0.085, -0.12]], grip: [0.2 + 0.6 * up, 0.2] };
  }
  /** His cap, made by the booth. */
  bring(hat: THREE.Object3D) { this.hat = hat; }

  // ------------------------------------------------------- organ, wheels, bulbs --
  private sing(dt: number) {
    const q = this.tune; if (!q) return; audio.own(); const a = q.at; q.at += dt; if (q.sick) { blow(q.at); if (a < RUNS && q.at >= RUNS) wheeze(this.near()); }
    q.t.play(a); if (q.at > q.t.length + 1) this.tune = null;
  }
  private turn() {
    const r = this.roll, S = this.shown; if (!r) return; const slow = r.who === 'theirs' && !this.g.quests.has(ID) ? 1.15 : 0.4, k = min(1, (this.T - r.from) / slow);
    // One that has never moved goes by jerks.
    S[r.who] = r.to - 1 + (slow > 1 ? (Math.floor(k * 4) + ease((k * 4) % 1, 0.55, 1)) / 4 : ease(k, 0, 1)); if (k >= 1) { S[r.who] = r.to; this.roll = null; } this.booth!.count(S.hers, S.theirs);
  }
  private lights() { const B = this.booth!, d = this.done; if (this.phase !== 'over') { B.blink(Math.floor(this.T * 1.6) % 2); return; } B.blink(this.last >= 0 && this.last < 1.3 ? -1 : winner(this.b) ? Math.floor(d * 5) % 2 : 2); }

  // --------------------------------------------------------- camera and figure --
  /** Straight in front, so near that head board and glass fill the screen, whatever its shape. For the end one steps back. */
  private view(_dt: number, cam: THREE.PerspectiveCamera) {
    const B = this.booth; if (!B) return false; const tall = cam.aspect < 1, t = this.last, wide = t >= 7.6 && t < 100, close = t >= 12.0 && t < 14.9;
    const fov = tall ? 60 : 44, v = Math.tan((fov * PI) / 360), h = v * cam.aspect, [w, y0, y1] = close ? [0.62, CASE.floor - 0.06, CASE.top] : [2.12, 0.95, 2.72], d = max(w / 2 / h, (y1 - y0) / 2 / v), k = wide && !close ? 1 : 0;
    const u = close ? 0.32 : k ? (tall ? -0.55 : -0.30) : 0, y = k ? 1.42 : (y0 + y1) / 2 - (tall ? (close ? 0.10 : 0.15) : 0), dist = CASE.front + (k ? max(3.0, 1.75 / h) : d), side = k ? 0.35 : 0;
    const low = close ? y + 0.05 : k ? y : 1.47, by = k || close ? 0 : tall ? 0 : 0.09, [X, Y, Z] = B.B.world(dist, low, -(u + side + by)), [tx, ty, tz] = B.B.world(0, y, -(u + by)); cam.position.set(X, Y, Z); cam.lookAt(tx, ty, tz); if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }
    return 'all' as const;
  }
  private stand(dt: number) { const { g } = this, A = g.avatar, P = g.player; A.root.position.set(P.x, P.y, P.z); A.root.rotation.set(0, P.yaw + PI / 2, 0); A.update(dt, 'stand', 0); }
}
export const OTTO: Folk = { skin: 0xe3ad88, hair: 0xa9a7a3, top: 0x4f6f9a, low: 0x55606a, accent: 0x9c3b2e, wear: WEAR.vest | WEAR.cap };
