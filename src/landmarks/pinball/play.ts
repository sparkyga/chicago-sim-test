import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import { talk } from '../../core/murmur';
import type { Builder } from '../../game/builder';
import type { Act, Game } from '../../game/game';
import { card, judge } from '../../ui/card';
import { el } from '../../ui/dom';
import { STEP } from './ball';
import { LAMP, Machine, POWER } from './cabinet';
import { type Crew, VOICE } from './crew';
import './play.css';
import { IN, RIG, SAL, STAND } from './plan';
import { BALLS, INNINGS, type Note, Round } from './rules';
import * as sound from './sounds';

/** Points for bronze, silver, gold and the dark medal. From whole games by made-up players, 150 each: a beginner has bronze in every second game, somebody with a few evenings behind them silver in every third, a good one gold in one of fourteen. */
export const MEDALS: [number, number, number] = [20000, 60000, 150000], TOP = 250000;
export const points = (n: number) => `${n.toLocaleString('en-US')} points`;
const LEAVE = key('KeyE', 'E', 'Leave'), AGAIN = key('Space', 'Space', 'Again'), FLIPS = [key('KeyA', 'A', 'Left flipper'), key('KeyD', 'D', 'Right flipper')], HALVES = ['KeyA', 'KeyD'] as const;
/** Every key for each of the two buttons. Not Shift: five times of that and Windows asks whether one needs help. */
const CODES = [['KeyA', 'ArrowLeft', 'Mouse0'], ['KeyD', 'ArrowRight', 'Mouse2']] as const, PADS = [[4, 6], [5, 7]] as const;
const mix = (a: number, b: number, k: number) => a + (b - a) * k, ease = (a: number, b: number, t: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };

/** What the room gives to the game. */
export interface Den { machine: Machine; crew: Crew; /** 1 the lamp over the machine is on. */ lamp: (k: number, torch: number) => void }

/** Somebody at the machine: buttons, camera, sounds, words, the raid, the card at the end. The game itself is a `Round` and goes in steps of its own. */
export class Play {
  round: Round | null = null;
  /** Anything that wants to know that a game was played to its end, and that the player has left. */
  onOver: (score: number) => void = () => {}; onLeave: () => void = () => {};
  private act: Act | null = null; private den: Den | null = null;
  private box = el('div', 'pinsay'); private text = el('span'); private worth = el('b'); private left = 0;
  private rest = 0; private was = [false, false, false]; private by: (string | null)[] = [null, null, null]; private seed = (Date.now() % 100000) + 1;
  private from = { p: new THREE.Vector3(), q: new THREE.Quaternion(), fov: 60, t: 0 }; private eye = new THREE.Vector3(); private ballAt = new THREE.Vector3(); private turn = new THREE.Quaternion(); private flat = new THREE.Euler(0, 0, 0, 'YXZ');
  private raidT = -1; private carded = false; private best = { ball: 0, from: 0 }; private hinted = 0;
  constructor(private g: Game, private B: Builder) { this.box.append(this.text, this.worth); this.box.setAttribute('role', 'status'); g.hud.root.append(this.box); }

  get on() { return !!this.act; }
  /** One line beside or above the table, for so many seconds. */
  private say(what: string, worth = 0, s = 1.8) { this.text.textContent = what; this.worth.textContent = worth ? worth.toLocaleString('en-US') : ''; this.box.classList.add('on'); this.left = s; }

  start(den: Den) {
    const { g } = this, P = g.player, c = g.stage.camera;
    this.den = den; this.from.p.copy(c.position); this.from.q.copy(c.quaternion); this.from.fov = c.fov; this.from.t = 0;
    const [x, y, z] = this.B.world(STAND.x, 0, STAND.z); P.vx = P.vy = P.vz = 0; P.autoRun = false;
    const act: Act = {
      title: 'North Side', keys: [], game: 'pinball', music: 'none', halves: HALVES, why: 'Not in the middle of a haircut',
      update: (dt) => { P.x = x; P.y = y; P.z = z; P.vx = P.vy = P.vz = 0; P.grounded = true; P.eyeY = y + 1.66; P.yaw = this.B.yaw(1, 0); this.update(dt); },
      view: (dt, cam) => this.view(dt, cam),
      pose: (dt) => { const R = g.avatar.root; R.visible = true; R.position.set(x, y, z); R.rotation.set(0, this.B.yaw(1, 0) + Math.PI / 2, 0); g.avatar.update(dt, 'stand', 0); this.hands(dt); },
      cancel: () => this.end(),
    };
    this.act = act; g.act = act; document.body.classList.add('pinball'); this.begin();
  }
  /** Leaning over the glass, a hand on each side of the box, and the fingers go with the buttons. One sees it on the way in, and in the mirror. */
  private pressed = [0, 0];
  private hands(dt: number) {
    for (const i of [0, 1] as const) this.pressed[i] += ((this.was[1 - i] ? 1 : 0) - this.pressed[i]) * (1 - Math.exp(-40 * dt));
    this.g.avatar.adjust((p) => { p.lean += 0.24; p.look = (p.look ?? 0) + 0.45; p.grip = [0.3, 0.3]; for (const i of [0, 1] as const) { const s = i ? -1 : 1, d = this.pressed[i]; p.hands[i] = [0.52, 0.9, (0.31 - 0.012 * d) * s]; p.palm![i] = [0, 0, -s]; p.tips![i] = [0.98, -0.15, 0]; p.bend![i] = [-0.8, -0.3, 0.7 * s]; } });
  }
  private begin() {
    const r = (this.round = new Round(this.seed++)), M = this.den!.machine; card(this.g).close(); this.carded = false; this.rest = 0; this.was.fill(false); this.by.fill(null); this.raidT = -1; this.best = { ball: 0, from: 0 };
    M.shown = 0; M.onDrum = sound.drum; sound.hear(1); sound.reset(); const told = r.tell; r.tell = (n) => { told(n); this.told(n); }; r.heard = (w, i, v) => { sound.touch(w, i, v); if (w === 'plunge') this.left = Math.min(this.left, 0.25); }; this.told({ what: 'serve', pay: 0, i: 1 });
  }
  /** E, a teleport, starting over: everything is as before. */
  private end() {
    const { g } = this, d = this.den; if (!this.act) return; this.act = null; this.round = null; this.den = null;
    document.body.classList.remove('pinball'); g.world.root.visible = true; sound.roll.stop(); card(g).close(); this.box.classList.remove('on'); g.stage.lens(); g.rig.cut();
    if (d) { d.machine.over = 0; d.machine.onDrum = () => {}; POWER.value = LAMP.value = 1; d.lamp(1, 0); d.crew.look(false); }
    this.onLeave();
  }

  private told(n: Note) {
    const r = this.round, { machine: M, crew } = this.den!; if (!r) return;
    M.heard(n); sound.told(n, r);
    const g = this.g, c = g.store.data.counts;
    switch (n.what) {
      case 'serve': this.best.from = r.score; if (this.hinted < 2 && !(c['rounds:pinball'] > 2)) { this.hinted++; this.say(g.hud.how('Hold Space, let go when the plunger is at the red lamp', 'Hold Plunger, let go at the red lamp. Then tap left and right', 'Hold A, let go when the plunger is at the red lamp'), 0, 7); } else if (r.ball === BALLS) this.say('Last ball', 0, 1.6); break;
      case 'exit': this.say('Off the Drive at the right street', n.pay); break;
      case 'orbit': this.say('The Drive. The tanks are lit', n.pay); break;
      case 'l': this.say(n.i > 1 ? 'All the way to Addison again' : n.i ? 'The L, second trip' : 'The L to Addison', n.pay); break;
      case 'inning': this.say(`Inning ${n.i} of ${INNINGS}`, n.pay); break;
      case 'game': this.say('Nine innings. That’s a ball game', n.pay, 3); break;
      case 'stars': this.say('Four stars. Bonus counts double', n.pay); break;
      case 'goat': this.say('G, O, A, T. The green gate is open', 0, 2.6); break;
      case 'letin': this.say('Let in, after all', n.pay, 2.6); break;
      case 'two': this.say('And one more ball', 0, 1.6); break;
      case 'again': this.say('That one didn’t count', 0, 2.2); break;
      case 'kick': if (n.i) this.say('Somebody kicks the leg', 0, 1.6); break;
      case 'shove': if (n.i > 1) this.say('One more and it’s a haircut', 0, 1.8); break;
      case 'bonus': if (n.i === r.stops * r.times - 1) this.say(r.times > 1 ? 'Bonus, twice' : 'Bonus', 0, 1.4); break;
      case 'drain': this.best.ball = Math.max(this.best.ball, r.score - this.best.from); break;
      case 'tilt': this.raidT = 0; this.box.classList.remove('on'); sound.whistle(); void crew; break;
    }
  }

  /** Is this button down, and with which key? */
  private down(i: number): string | null {
    const I = this.g.input;
    if (i < 2) { for (const c of CODES[i]) if (I.held(c)) return c; return I.padded && I.active && PADS[i].some((k) => I.trigger(k) > 0.35) ? 'pad' : null; }
    return I.held('Space') && !(I.padded && I.trigger(7) > 0.35 && !(I.trigger(0) > 0.4)) ? 'Space' : null; // the right trigger is a flipper here
  }
  private update(dt: number) {
    const { g, act } = this, I = g.input, r = this.round!, D = this.den!;
    if (I.hit('KeyE')) { I.eat('KeyE'); g.act = null; this.end(); return; }
    if (!(dt > 0)) return;
    if ((this.left -= dt) <= 0) this.box.classList.remove('on');
    // The presses since the last picture, each at its own moment: this frame shows the time from then to now.
    const n = Math.floor((this.rest += dt / STEP)), todo: [number, 'L' | 'R' | 'P', boolean][] = []; this.rest -= n;
    const over = r.phase === 'over', at = (c: string | null) => Math.max(0, Math.min(n, Math.floor(n + this.rest - (c && c !== 'pad' ? I.late(c) : 0) / STEP + 1e-6))); // the same step of the table, however the time is cut into pictures
    for (let i = 0; i < 3; i++) {
      const c = this.down(i), was = this.was[i], k = i ? (i > 1 ? 'P' : 'R') : 'L', tap = !c && !was ? (i < 2 ? CODES[i] : (['Space'] as const)).find((q) => I.hit(q)) : undefined;
      if (i === 2 && over) { this.was[2] = !!c; continue; }
      if (c && !was) { todo.push([at(c), k, true]); this.by[i] = c; if (i < 2) sound.flipper(true); } else if (!c && was) { if (i === 2 && I.slipped('Space')) r.pull = -1; else todo.push([at(this.by[i]), k, false]); if (i < 2) sound.flipper(false); }
      else if (tap) { const b = at(tap); todo.push([Math.max(0, b - 40), k, true], [b, k, false]); if (i < 2) sound.flipper(true); } // down and up between two pictures
      if (c) this.by[i] = c; this.was[i] = !!c;
    }
    todo.sort((a, b) => a[0] - b[0]);
    for (let i = 0, j = 0; i < n; i++) { while (j < todo.length && todo[j][0] <= i) { r.press(todo[j][1], todo[j][2]); j++; } r.step(); if (this.round !== r) return; }
    for (const q of todo) if (q[0] >= n) r.press(q[1], q[2]);
    for (const c of ['Space', 'Mouse0', 'KeyF', 'KeyH', 'KeyC']) if (!(c === 'Space' && over)) I.eat(c);

    if (over) {
      if (!this.carded && r.since > 0.9) this.finish(r);
      if (r.since > (this.carded ? 1.5 : 0.6) && I.hit('Space')) { I.eat('Space'); if (!this.carded) this.finish(r); this.begin(); return; }
    }
    this.raiding(dt, r, D);
    const b = r.field.balls.find((q) => q.at !== 'gone'); sound.roll.set(r.phase === 'raid' ? [] : r.field.balls);
    if (b) { const q = this.ballAt.set(b.y, b.z, b.x - 0.255); D.machine.table.localToWorld(q); }
    act!.keys = over ? [AGAIN, LEAVE] : r.phase === 'raid' ? [LEAVE] : [key('Space', 'Space', r.field.balls.some((q) => q.at === 'rest') ? 'Plunger' : 'Nudge'), ...FLIPS, LEAVE];
    act!.note = over ? 'Game over' : r.phase === 'raid' ? 'You’re here for a haircut' : `Ball ${r.ball} of ${BALLS}`;
  }
  /** For those who sit around: 1 it gets good, 2 very good. */
  get good() { const r = this.round; return !r ? 0 : r.score >= 60000 ? 2 : r.score >= 20000 ? 1 : 0; }
  get looks() { return this.round && this.raidT < 0 ? this.ballAt : null; }

  // ----------------------------------------------------------------- the raid --
  /** Whistle, the lamp goes out, the table turns over, a flashlight in the curtain, two words, and back again. */
  private raiding(dt: number, r: Round, D: Den) {
    if (this.raidT < 0) return;
    const was = this.raidT, t = (this.raidT += dt), long = r.raid, quick = long < 6, back = long - (quick ? 0.95 : 1.4), on = (s: number) => was < s && t >= s, M = D.machine;
    const [lit, one, two, dark] = quick ? [1.1, 1.35, 99, 2.6] : [2.3, 3.0, 4.9, 6.9];
    M.over = ease(0.2, 0.9, t) * (1 - ease(back, back + 0.7, t)); const off = ease(0.05, 0.12, t) * (1 - ease(back + 0.5, back + 0.6, t));
    POWER.value = 1 - off; LAMP.value = 1 - off * 0.85 + D.crew.shine * 0.75; D.lamp(1 - off, D.crew.shine);
    if (on(0.2) || on(back)) sound.swing(); if (on(0.88) || on(back + 0.68)) sound.lid();
    const [sx, , sz] = this.B.world(SAL.post[0], 0, SAL.post[1]), [hx, , hz] = this.B.world(8.7, 0, 1.75);
    if (on(lit - 0.25)) sound.draught(); if (on(lit)) { D.crew.look(true); audio.play('click', 0.7); }
    if (on(one)) talk(this.g, 'Hubert', quick ? 'Evening.' : 'Evening, Sal.', VOICE.Hubert, [hx, hz]); if (on(two)) talk(this.g, 'Sal', 'Evening.', VOICE.Sal, [sx, sz]);
    if (on(dark)) { D.crew.look(false); sound.draught(); }
    if (r.phase !== 'raid') { this.raidT = -1; M.over = 0; POWER.value = LAMP.value = 1; D.lamp(1, 0); D.crew.look(false); }
  }

  // ------------------------------------------------------------------ camera --
  private view(dt: number, cam: THREE.PerspectiveCamera): true | 'all' {
    const { B, g, from } = this, r = this.round, touch = g.input.touch, tall = cam.aspect < 1.1, f = Machine.frame(cam.aspect, { top: 0.012, bottom: touch && tall ? 108 / innerHeight : 0.012, side: 0.015 });
    const [x, y, z] = B.world(RIG.x + f.x, f.y, RIG.z); this.eye.set(x, y, z); this.turn.setFromEuler(this.flat.set(f.pitch, B.yaw(1, 0), 0)); let fov = f.fov, seen = false;
    if (r && r.phase === 'raid') { const long = r.raid, a = long < 6 ? 0.75 : 1.0, b = long - (long < 6 ? 1.05 : 1.6); if (this.raidT > a && this.raidT < b) { // from the corner behind the table: the board, those around it, and the curtain
      const k = (this.raidT - a) / (b - a), [ex, ey, ez] = B.world(IN.x1 - 0.22 - 0.1 * k, 2.02, 5.75 - 0.25 * k), [lx, ly, lz] = B.world(12.0, 0.98, 2.75); cam.position.set(ex, ey, ez); cam.up.set(0, 1, 0); cam.lookAt(lx, ly, lz); this.lens(cam, tall ? 74 : 52); return true; } else seen = this.raidT < a; }
    from.t = Math.min(1, from.t + dt / 0.55); const k = ease(0, 1, from.t); void seen; if (k >= 1) g.world.root.visible = false; // the city behind the walls need not be drawn
    if (k < 1) { cam.position.lerpVectors(from.p, this.eye, k); cam.quaternion.slerpQuaternions(from.q, this.turn, k); fov = mix(from.fov, fov, k); } else { cam.position.copy(this.eye); cam.quaternion.copy(this.turn); }
    this.lens(cam, fov);
    return 'all';
  }
  private lens(cam: THREE.PerspectiveCamera, fov: number) { if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); } }

  // ---------------------------------------------------------------- the card --
  private finish(r: Round) {
    this.carded = true; const { g } = this, s = r.score, first = !g.quests.has('haircut'); this.onOver(s);
    const j = judge(g, 'pinball', s), says = first ? 'Nice haircut.' : s >= MEDALS[2] ? 'I’d take my hat off, but then you see the haircut.' : j.record ? 'That goes on the mirror.' : r.raids > 2 ? 'Hubert says you need a trim more often than anybody.' : s >= MEDALS[1] ? 'They stood up. They don’t stand up for the mayor.' : s >= MEDALS[0] ? 'Somebody has done this before.' : r.trips === 0 ? 'Left flipper, late. That’s the L.' : r.innings + r.games === 0 ? 'Right flipper, and wait. That’s the ballpark.' : 'It’s the table. It’s always the table.';
    if (j.medal! >= 1) sound.knock(0.2);
    card(g).show({ title: 'North Side, 1953', big: s.toLocaleString('en-US'), ...j, facts: [['Best ball', Math.max(this.best.ball, 0).toLocaleString('en-US')], ['Trips on the L', String(r.trips)], ['Innings', String(r.games * INNINGS + r.innings)], ...(r.letins ? [['Let in', String(r.letins)] as [string, string]] : [])], who: 'Sal', says }, 20);
  }
}
