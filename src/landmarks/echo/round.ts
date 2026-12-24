import * as THREE from 'three';
import { hat } from '../../anim/wardrobe';
import { audio } from '../../core/audio';
import { key, type Key } from '../../core/input';
import { talk, type Voice } from '../../core/murmur';
import { paint, panel } from '../../game/art';
import type { Act, Game } from '../../game/game';
import type { Vehicle } from '../../game/vehicles';
import { card, judge } from '../../ui/card';
import { bike } from '../../game/ride/bike';
import { Words } from '../baseball/cues';
import { runs, wrap, type Status } from '../jobs/run';
import { CLOSED, type Shut } from '../street/closed';
import { COFFEE, DOG, HOLD, HOUSES, issue, MEDALS, money, PAPERS, Till, toss, WAY, type Throw } from './rules';
import { BIKE, BUNDLE, bundle, load, START, Street } from './street';

/** The paper round: a bike, twenty-six papers, twenty-four doors with a lamp on, and coffee in ninety seconds. */

const ID = 'papers', QUEST = 'echo', { sin, cos, hypot, abs, max, min, PI } = Math;
/** Old Town between Sedgwick and Crilly Court, without cars and people on the road for as long as the round lasts. */
const BOX: Shut = [928, 1192, 570, 806];
const PANE: Voice = { hz: 120, rough: 0.5, quick: 1.1 }, HAPPY: Voice = { hz: 210, quick: 1 };
const HOUR = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: 'numeric', hourCycle: 'h23', timeZone: 'America/Chicago' });
const hourOf = (t: Date) => { const p = HOUR.formatToParts(t), n = (k: string) => Number(p.find((e) => e.type === k)?.value ?? 0); return n('hour') + n('minute') / 60; };
const NOTE = 'Off to college. Please continue. 14 has a dog. The dog is fine. The window is not. Theo', MAIL = 'Heard you are better. Do not write. Theo';

export class Round {
  readonly till: Till; readonly street: Street;
  /** Seconds since the first turn of the pedals, metres along the way, and what the hand is doing. */
  t = 0; s = 0; ended = false;
  /** Every throw so far, for the card and the suite. */
  readonly throws: Throw[] = [];
  private v: Vehicle; private rack: THREE.Group; private act: Act; private words: Words;
  private down: { side: 1 | -1; at: number } | null = null; private cold = 0; private hint = { t: 0, text: '', hot: false }; private lost = 0; private barked = false; private slid = 0; private short = 0; private armed = 0; private last: 1 | -1 = 1; private coffee = false; private count = 0; private ping = 0;

  constructor(private g: Game, words: Words, private over: (r: Round) => void) {
    const I = g.input; this.words = words;
    const month = Number(new Intl.DateTimeFormat('en-US', { month: 'numeric', timeZone: 'America/Chicago' }).format(g.stage.conditions.time)), winter = month === 12 || month < 3;
    this.street = new Street(g, PAPERS, winter); this.till = new Till(HOUSES);
    this.v = g.garage.board('bike', START.x, START.z, START.yaw); this.rack = load(PAPERS); (this.v.model.steer?.[0] ?? this.v.model.root).add(this.rack);
    g.garage.hands = true; CLOSED.box = BOX; document.body.classList.toggle('delivering', g.hud.touch);
    const throws: Key[] = g.hud.touch ? [key('ArrowRight', '→', 'Right'), key('ArrowLeft', '←', 'Left')] : I.padded ? [key('KeyH', 'H', 'Throw left'), key('KeyF', 'F', 'Throw right')] : [key('Mouse0', 'Left button', 'Throw left'), key('Mouse2', 'Right button', 'Throw right')];
    this.act = { title: 'The paper round', why: 'You have papers to deliver', drives: true, run: 'Faster', game: ID, music: 'ride', keys: [...throws, key('Space', 'Space', 'Hop'), ...(g.hud.touch ? [] : [key('KeyE', 'E', 'Give up')])], update: (dt) => this.update(dt), cancel: () => this.stop() };
  }
  begin() {
    const { g } = this, first = g.games.best(ID) === undefined;
    if (!runs(g).start({ id: ID, name: 'Papers', tick: () => this.status(), over: () => { if (!this.ended) this.stop(true); } }, true)) { this.stop(); return; }
    g.act = this.act; g.rig?.cut?.(); rustling();
    this.say(first ? g.hud.how('Throw before the door, not at it. Left button left, right button right.', 'Throw before the door, not at it.', 'Throw before the door, not at it.') : 'Lamps are doors. 26 papers.', 7);
  }
  private say(text: string, t = 3, hot = false) { this.hint = { t, text, hot }; }

  private status(): Status | null {
    if (this.ended) return null;
    const { till } = this, [ax, az] = WAY.at(min(WAY.length, this.s + 16)), P = this.g.player, off = this.lost > 1.5;
    return { time: this.t, limit: COFFEE, left: `${till.papers} left, ${money(till.cents)}`, turn: wrap(P.yaw - Math.atan2(P.x - ax, P.z - az)), p: this.s / WAY.length, hint: off ? 'Back to the round' : this.hint.t > 0 ? this.hint.text : undefined, hot: off || this.hint.hot };
  }

  /** After the bike has moved. */
  private update(dt: number) {
    const { g, v, till, street } = this, I = g.input;
    if (!dt) return;
    street.update(dt); this.words.update(dt); this.hint.t -= dt; this.cold -= dt; this.armed -= dt;
    if (this.ended) { this.finish(dt); return; }
    if (g.garage.current !== v || !g.garage.riding) { this.stop(true); return; }
    const speed = hypot(v.vx, v.vz); if (this.t > 0 || speed > 0.6) this.t += dt;
    // How far along: looked for only close to where one was, because the first street is also the last.
    { let best = this.s, near = 1e9; for (let s = max(0, this.s - 12); s <= min(WAY.length, this.s + 30); s += 0.5) { const [x, z] = WAY.at(s), d = hypot(x - v.x, z - v.z); if (d < near - 0.01) { near = d; best = s; } } if (near < 16) { this.s = best; this.lost = 0; } else this.lost += dt; }
    if (this.lost > 14) { g.hud.say('The papers went back to the corner.', 4); this.stop(true); return; }

    // Which hand, and for how long.
    if (this.down) { const c = CODES[this.down.side], on = I.held(...c), k = this.t - this.down.at; if (!on || k > 0.75) { if (c.some((q) => I.slipped?.(q))) this.down = null; else this.throw(this.down.side, k >= HOLD); this.down = null; } }
    else if (this.cold <= 0) for (const side of [-1, 1] as const) if (CODES[side].some((c) => I.hit(c))) { if (!till.papers) { this.say('That was the last one'); audio.play('nope', 0.5); break; } this.down = { side, at: this.t }; this.last = side; if (!I.held(...CODES[side])) { this.throw(side, false); this.down = null; } break; }

    if (!this.coffee && this.t > COFFEE) { this.coffee = true; kettle(); if (!till.bonus) this.say('The coffee is ready.', 3); }
    // Number 14: a dog, and in winter ice.
    const d14 = street.doors[DOG], to14 = hypot(v.x - d14.x, v.z - d14.z); if (!this.barked && to14 < 17) { this.barked = true; woof(audio.near(d14.x, d14.z, 40)); }
    if (street.ice && hypot(v.x - street.ice.x, v.z - street.ice.z) < street.ice.r && v.grounded && speed > 3) { if (this.slid <= 0) { this.slid = 0.9; audio.play('step-ice', 1.4); audio.loop('skid', 0.1); this.say('Ice', 1.2); } v.yaw += sin(this.t * 7.5) * 1.15 * dt; }
    this.slid -= dt;
    // Doors one has gone past.
    const left = street.doors.findIndex((d, i) => d.s > this.s - 3 && !till.got[i]);
    if ((left < 0 || !till.papers) && !street.inAir && till.done(this.t)) { audio.play('ching'); this.words.at(2, '+$1.00', v.x - sin(v.yaw) * 5, v.y + 2.4, v.z - cos(v.yaw) * 5, 2, 34); this.say('Before the coffee. A dollar on top.', 4); }

    if (!g.hud.touch && I.hit('KeyE')) { I.eat('KeyE'); if (speed < 2) { this.stop(true); return; } this.say('Stop first'); }
    if (this.s > WAY.length - 7 && !street.inAir) { this.ended = true; runs(g).stop(); this.act.keys = [key('Space', 'Space', 'Again'), key('KeyE', 'E', 'Leave')]; this.act.run = ''; document.body.classList.remove('delivering'); this.show(); }
  }

  /** A paper leaves the hand. */
  private throw(side: 1 | -1, far: boolean) {
    const { v, till, street } = this, hx = -sin(v.yaw), hz = -cos(v.yaw), hit = toss(street.doors, v.x, v.z, v.vx, v.vz, hx, hz, side, far);
    if (till.papers <= 0) return;
    const rx = -hz * side, rz = hx * side, from = new THREE.Vector3(v.x + rx * 0.5 + hx * 0.2, v.y + 1.35, v.z + rz * 0.5 + hz * 0.2), cents = till.take(hit);
    this.cold = 0.16; this.armed = 0.42; this.last = side; this.throws.push(hit);
    const c = this.rack.children[till.papers]; if (c) c.visible = false;
    audio.hiss(900 + (far ? 300 : 0), 0.7, 0.14, 0.16, 0, 0.03, 'bandpass', 2200);
    street.fly(from, hit, far, v.vx, v.vz, () => this.land(hit, cents, far));
  }

  private land(t: Throw, cents: number, far: boolean) {
    const { g, street } = this, near = max(0.25, audio.near(t.x, t.z, 45)), d = t.door < 0 ? null : street.doors[t.door], y = d ? street.y[t.door] : g.world.surface(t.x, t.z).y, snow = t.fate === 'lawn' && g.stage.conditions.snowCover > 0.3;
    if (snow) { audio.hiss(320, 0.6, 0.5 * near, 0.09, 0, 0.004, 'lowpass'); audio.hiss(1300, 1, 0.12 * near, 0.07, 0.01, 0.01); } else if (t.fate !== 'window') { audio.tone(118, 0.16 * near, 0.09, 'sine', 0, 0.002, 70); audio.hiss(700, 0.8, 0.3 * near, 0.06, 0, 0.002, 'lowpass'); audio.hiss(3100, 0.7, 0.07 * near, 0.09, 0.02, 0.01); }
    if (cents > 0) { this.words.at(this.throws.length % 2, cents >= 50 ? 'Down the hall, 50¢' : `${cents}¢`, t.x, y + 1.5, t.z, 1.1, cents > 10 ? 32 : 24); for (let i = 0; i < (cents > 10 ? 2 : 1); i++) audio.tone(1568 * (1 + i * 0.335), 0.07, 0.35, 'sine', i * 0.07); }
    if (d && t.fate !== 'lawn' && t.fate !== 'wall' && t.fate !== 'window') street.out(t.door);
    if (t.fate === 'hall') talk(g, 'In the hall', HALLS[this.count++ % HALLS.length], HAPPY, [t.x, t.z]);
    if (t.fate === 'window') {
      for (let i = 0; i < 9; i++) audio.tone(2100 + Math.random() * 3600, 0.08 * near, 0.12 + Math.random() * 0.3, 'triangle', Math.random() * 0.16); audio.hiss(4200, 0.6, 0.4 * near, 0.2, 0, 0.002, 'highpass');
      if (t.door === DOG) { this.say('That one was broken before.', 3); woof(near); return; }
      street.broken(t); this.words.at(2, '−$1.00', t.x, y + 2.6, t.z, 1.6, 30); talk(g, 'A window', YELLS[min(YELLS.length - 1, this.till.windows - 1)], PANE, [t.x, t.z]);
    } else if (!cents && t.fate === 'lawn') {
      if (d && !far && abs(t.off) < 1 && ++this.short < 3) this.say('Hold a little longer for the far side.', 4);
      else if (this.throws.length < 8 && t.off > 1) this.say('Too late. It flies on with the bike.', 3); else if (this.throws.length < 8 && t.off < -1) this.say('Too early', 2);
    }
  }

  /** The till is counted: the card comes up, the bike rolls out. */
  private show() {
    const { g, till } = this, was = g.games.best(ID), j = judge(g, ID, till.cents), n = (f: Throw['fate']) => this.throws.filter((t) => t.fate === f).length, first = !g.quests.has(QUEST), better = was === undefined ? 0 : till.cents - was;
    // `judge` counts in cents.
    if (was !== undefined && better > 0) j.note = `New best, ${money(better)} more than before`;
    const mail = (g.games.medal(ID) >= 2) && !g.store.data.counts['echo:mail'];
    card(g).show({ title: 'The paper round', big: money(till.cents), ...j, facts: [['On the mat', `${n('mat')} of ${HOUSES}`], ...(n('hall') ? [['Down the hall', String(n('hall'))] as [string, string]] : []), ['Windows', String(till.windows)], ['Coffee', till.bonus ? `hot, ${money(till.bonus)}` : 'cold']], says: j.record && was !== undefined ? '“A record,” says nobody.' : till.cents ? 'Old Town reads.' : 'Old Town looks out of the window.' });
    if (mail) { g.store.data.counts['echo:mail'] = 1; g.store.touch(); }
    if (first && till.served) g.quests.complete(QUEST);
    this.count = min(14, Math.ceil(till.cents / 50)); this.ping = 0.5; if (mail) g.hud.say('There is mail at the bundle.', 5);
  }
  private finish(dt: number) {
    const { g, v } = this, I = g.input, k = Math.exp(-3.2 * dt); v.speed *= k; v.vx *= k; v.vz *= k;
    if (this.count > 0 && (this.ping -= dt) <= 0) { this.ping = 0.085; this.count--; audio.tone(1500 + Math.random() * 900, 0.06, 0.18, 'triangle'); }
    if (I.hit('Space')) { I.eat('Space'); this.stop(); this.over(this); return; }
    if (I.hit('KeyE') || g.garage.current !== v) { I.eat('KeyE'); this.stop(); g.garage.leave(); }
  }

  private gone = false;
  /** Put everything back, whatever ended it. */
  stop(say = false) {
    if (this.gone) return; this.gone = true;
    const { g } = this, was = this.ended; this.ended = true;
    if (g.act === this.act) g.act = null;
    if (runs(g).current?.id === ID) runs(g).stop();
    g.garage.hands = false; document.body.classList.remove('delivering'); if (CLOSED.box === BOX) CLOSED.box = null;
    this.rack.removeFromParent(); (this.rack.children[0] as THREE.Mesh | undefined)?.geometry.dispose(); this.street.dispose(); this.words.clear(); card(g).close();
    if (say && !was) g.hud.say(`The paper round stopped. ${money(this.till.cents)} in the pocket.`, 4);
  }
  /** Arms for the figure: back with the paper, out, and to the bar again. In the frame of the body. */
  arm(p: { hands: [number[], number[]]; twist?: number }) {
    const side = this.last, h = side > 0 ? 0 : 1; let k = 0, x = 0;
    if (this.down) { k = min(1, (this.t - this.down.at) / 0.1); x = 0; } else if (this.armed > 0) { const u = 1 - this.armed / 0.42; k = u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4; x = min(1, u / 0.3); } else return;
    const S = side * 1, to = [0.1 + 0.32 * x - 0.02, 1.28 + 0.16 * sin(x * PI), S * (0.12 + 0.62 * x)], a = p.hands[h]; for (let i = 0; i < 3; i++) a[i] += (to[i] - a[i]) * k; p.twist = (p.twist ?? 0) + S * (0.3 - 0.6 * x) * k;
  }
}
const CODES: Record<1 | -1, string[]> = { [-1]: ['Mouse0', 'ArrowLeft', 'KeyH'], 1: ['Mouse2', 'ArrowRight', 'KeyF'] };
const HALLS = ['Thank you. The hall needed that.', 'Slippers never felt so useful.', 'Straight to the kitchen. Good arm.'], YELLS = ['I know your boss.', 'I know your boss’s boss.', 'There is no boss, is there.'];

function rustling() { for (let i = 0; i < 4; i++) audio.hiss(2500 + Math.random() * 2200, 0.8, 0.07, 0.07, i * 0.08, 0.012); }
/** Somewhere in the block a kettle. */
function kettle() { audio.tone(1900, 0.05, 1.5, 'sine', 0, 0.5, 2350); audio.tone(2850, 0.02, 1.4, 'sine', 0.1, 0.5, 3500); }
/** The dog of number 14, behind a door. */
function woof(k: number) { for (const [t, f] of [[0, 330], [0.24, 300], [0.72, 345]]) { audio.tone(f, 0.17 * k, 0.12, 'sawtooth', t, 0.01, f * 0.55, [500, 1.2]); audio.hiss(760, 1.2, 0.22 * k, 0.09, t, 0.008, 'bandpass', 420); } }

/** The bundle and the bike on the corner, the notes, and the way into the round. */
export function round(g: Game) {
  const W = g.world; let now: Round | null = null, words: Words | null = null;
  g.games.add({ id: ID, name: 'The paper round', say: money, medals: MEDALS, x: 951, z: 788.6, look: [BUNDLE.x + 1, BUNDLE.z] });
  g.quests.add({ id: QUEST, name: 'The North Side Echo', what: 'Somebody left a bundle of newspapers and a bike in Old Town. The coffee is ready in ninety seconds.', xp: 100, x: 951, z: 788.6, look: [BUNDLE.x + 1, BUNDLE.z] });
  hat({ id: 'echo', name: 'Echo cap', color: 0xd99a1e, need: { best: ID, at: MEDALS[1], text: `${money(MEDALS[1])} on the paper round` } }, (S) => {
    S.ball(-0.005, 0.135, 0, 0.136, 0.141, 0.126, 18, 0xd99a1e, 0, 0.08, 1); S.box(0.165, 0.15, 0, 0.13, 0.012, 0.17, 0x1d1a17); S.ball(-0.005, 0.276, 0, 0.014, 0.008, 0.014, 6, 0x1d1a17);
    // ECHO across the front, five squares high, bent around the cap.
    const L = ['111100110100110', '011100100100011', '101101111101101', '010101101101010'], px = 0.0074;
    L.forEach((l, k) => { for (let i = 0; i < 15; i++) if (l[i] === '1') { const z = (7 - (k * 4 + (i % 3))) * px, /* read from the front, where the right hand is on the left */ y = 0.212 - Math.floor(i / 3) * px, f = Math.sqrt(max(0, 1 - ((y - 0.135) / 0.141) ** 2 - (z / 0.126) ** 2)); S.box(-0.005 + 0.136 * f, y, z, 0.006, px * 1.02, px * 1.02, 0x1d1a17); } });
  }, { hair: 'under' });
  W.clearing([[949, 784.8], [956, 784.8], [956, 789], [949, 789]], { cars: false });

  g.sites.add({ id: 'echo-round', x: 952, z: 787, r: 150, build() {
    const root = new THREE.Group(), y = W.surface(BUNDLE.x, BUNDLE.z).y, tied = bundle(true), loose = bundle(false), b = bike(), by = W.surface(BIKE.x, BIKE.z).y, note = noted();
    for (const q of [tied, loose]) { q.position.set(BUNDLE.x, y + 0.01, BUNDLE.z); q.rotation.y = 0.12; root.add(q); }
    b.root.position.set(BIKE.x, by + 0.005, BIKE.z); b.root.rotation.set(0.05, 0, 0); root.add(b.root); const full = load(PAPERS); (b.steer?.[0] ?? b.root).add(full); b.root.add(note);
    return { root, solids: { posts: [{ x: BUNDLE.x, z: BUNDLE.z, r: 0.24, y0: y - 0.1, y1: y + 0.36 }, { x: BIKE.x - 0.4, z: BIKE.z, r: 0.22, y0: by - 0.1, y1: by + 1 }, { x: BIKE.x + 0.45, z: BIKE.z, r: 0.22, y0: by - 0.1, y1: by + 1 }] }, update(_dt, dist) {
      const on = issue(hourOf(g.truth.time)), out = !!now; tied.visible = !on; loose.visible = !!on; b.root.visible = !out; full.visible = !!on;
      if (dist > 12 || g.act || !g.question.root.hidden || !g.garage.walking || g.player.swimming) return;
      const P = g.player, e = min(hypot(P.x - BUNDLE.x, P.z - BUNDLE.z), hypot(P.x - BIKE.x, P.z - BIKE.z)); if (e > 2.1 || abs(P.y - y) > 1.2) return;
      const c = g.store.data.counts, mail = c['echo:mail'] === 1, fresh = !c['echo:note'];
      if (!on) { g.prompts.offer({ label: 'Look at the bundle', dist: e, act: () => { void wait(); } }); return; }
      g.prompts.offer({ label: fresh || mail ? 'Read the note' : 'Take the round', dist: e, act: () => { if (fresh || mail) void read(mail); else start(); } });
    } };
  } });

  const mark = (k: string, v: number) => { g.store.data.counts[k] = v; g.store.touch(); };
  async function read(mail: boolean) { const a = await g.ask(mail ? 'By mail' : 'A note on the bike', mail ? MAIL : NOTE, ['Take the round'], 'Not now'); mark(mail ? 'echo:mail' : 'echo:note', mail ? 2 : 1); if (a === 0) start(); }
  /** Between the two editions the string is still on it. */
  async function wait() {
    const h = hourOf(g.truth.time), dawn = h < 5, a = await g.ask('The bundle', dawn ? 'Still tied. The morning edition begins at five.' : 'Still tied. The evening edition begins at four.', [dawn ? 'Make it morning' : 'Make it evening'], 'I will come back');
    if (a !== 0) return; g.outdoors({ time: dawn ? 'morning' : 'sunset' }); g.hud.say(`${dawn ? 'Morning' : 'Evening'} now. ${g.hud.how('N goes back to Chicago time.', 'Menu, then Settings goes back to Chicago time.')}`, 5);
  }
  function start() {
    if (g.act || g.races.on) return;
    now?.stop(); now = new Round(g, (words ??= new Words(g, 3)), () => { now = null; start(); }); now.begin();
  }
  g.each.push(() => { if (now && !g.act) { now.stop(); now = null; } });
  g.posed.push(() => { if (now && g.act?.game === ID && !now.ended) g.avatar.adjust((p) => now!.arm(p)); });
  playing = () => now;
}
/** The round that is on, for the suite. */
export let playing: () => Round | null = () => null;

/** The note on the bar, bleached by the sun. */
function noted(): THREE.Object3D {
  const p = panel(paint(192, 256, (c, w, h) => {
    c.fillStyle = '#efe6cc'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8d8fb0'; c.lineWidth = 5; c.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const y = 40 + i * 32, e = i === 5 ? 96 : 150 + ((i * 29) % 24); c.beginPath(); for (let x = 20; x < e; x += 6) c.lineTo(x, y + Math.sin(x * 0.5 + i * 2) * 6 * (x % 36 < 6 ? 0 : 1)); c.stroke(); }
  }), 0.15, 0.2, 0, true); p.rotation.y = -PI / 2; p.position.set(0.17, 0.84, 0.1); p.rotation.z = 0.08; return p;
}
