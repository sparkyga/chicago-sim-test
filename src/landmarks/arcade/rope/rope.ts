import * as THREE from 'three';
import { Sketch } from '../../../anim/modes';
import { audio } from '../../../core/audio';
import { key, type Key } from '../../../core/input';
import { talk, type Voice } from '../../../core/murmur';
import type { Act, Game } from '../../../game/game';
import { type Folk, type Person, WEAR } from '../../../render/people';
import { U } from '../../../render/materials';
import { card, judge } from '../../../ui/card';
import { Button, SLOW } from '../../baseball/button';
import { E, ease, warm } from '../../shows/kit';
import { type Hop, jumper, leap, rock, trip, turner } from './bodies';
import { LAST } from './chalk';
import { Cords } from './cords';
import { ASLANT, BEAT, HOME, HOWARD, Judge, RHYME, Skip, SLAPS, street, WIDE } from './rules';
import { END, PAD, Place, TOP, WAIT } from './scene';

const { min, max, hypot, abs, sin, cos, atan2, floor, round, PI } = Math;
type Stage = 'idle' | 'wait' | 'in' | 'jump' | 'trip' | 'rest' | 'out';
interface Pair { names: [string, string]; size: [number, number]; folk: (cold: boolean) => [Folk, Folk]; hz: number; voices: [Voice, Voice] }
const f = (skin: number, hair: number, top: number, low: number, accent: number, wear: number): Folk => ({ skin, hair, top, low, accent, wear });
const GIRLS: Pair = { names: ['Nia', 'June'], size: [0.83, 0.8], hz: 392, voices: [{ hz: 300, quick: 1.15 }, { hz: 325, quick: 1.2 }], folk: (cold) => [f(0x6b4630, 0x1d1512, cold ? 0x8e4a86 : 0xb0572f, 0x3a4358, 0xb4483f, WEAR.longHair | (cold ? WEAR.coat | WEAR.beanie : WEAR.shorts)), f(0xa9744f, 0x2a1b14, cold ? 0x39748a : 0x4f7f5d, 0x55586a, 0xd0a53c, cold ? WEAR.coat | WEAR.beanie : WEAR.cap)] };
const WOMEN: Pair = { names: ['Denise', 'Rosalind'], size: [0.98, 0.95], hz: 247, voices: [{ hz: 190, quick: 0.95 }, { hz: 175, quick: 0.9 }], folk: (cold) => [f(0x6b4630, 0x1d1512, cold ? 0x6a2f3c : 0x8a4a50, 0x2c2e36, 0x9a7a3a, WEAR.longHair | (cold ? WEAR.coat | WEAR.beanie : 0)), f(0x8a5c40, 0x3a3532, cold ? 0x3d4a3c : 0x54705e, 0x3b3638, 0x6d4a2c, cold ? WEAR.coat | WEAR.beanie : 0)] };
/** How they sing it: steps of a scale for the three syllables of each foot. */
const TUNE = [[4, 4, 2], [5, 4, 2], [4, 4, 2], [0, -9, -9]], SCALE = [1, 9 / 8, 5 / 4, 4 / 3, 3 / 2, 5 / 3];
const FAULTS = ["That's the rope.", 'It was there the whole time.', 'Everybody meets the rope.', 'The rope won.', 'It does that.'];

/** Two people turn two ropes, and nobody is in them. */
export class Rope {
  stage: Stage = 'idle'; act: Act | null = null; skip: Skip | null = null;
  readonly judge = new Judge();
  private place: Place | null = null; private cords: Cords | null = null; private pair: Pair = GIRLS; private two: Person[] = [];
  /** Seconds, and where that of slap 0 lies. Everything goes by this clock. */
  private T = 0; private zero = 0;
  /** In slaps: where the ropes are, where they belong, and at which slap the first hop is due. */
  p = 0; private first = 0;
  private amp = 1; private fall = 0; private s = 0; private caught: { rope: 0 | 1; x: number; y: number; z: number } | null = null;
  hop: Hop | null = null; private doom = false; private wrong = false;
  private at: [number, number] = [WAIT[0], WAIT[1]]; private from: [number, number] = [0, 0]; private yaw = 0;
  private planned = 0; private said = -1; private nod = 0; private told = 0; private tries = 0; private hours = -1; private look = 0;
  private S = [new Sketch(), new Sketch(), new Sketch()]; private hands = [0, 1].map(() => [new THREE.Vector3(), new THREE.Vector3()]);
  private cam = { pos: new THREE.Vector3(), turn: new THREE.Quaternion(), k: 0, set: false };
  readonly button: Button;

  constructor(private g: Game) { this.button = new Button(g, () => !!this.act && this.stage !== 'trip', true); }

  // -------------------------------------------------------------------- place --
  build() {
    const { g } = this, P = (this.place = new Place(g)), C = (this.cords = new Cords()), B = P.B;
    this.dress();
    return B.built({ extra: [...P.extra, C.root], rooms: [P.room], update: (dt: number, dist: number) => this.update(dt, dist), dispose: () => { for (const p of this.two) g.locals.dismiss(p); this.two = []; C.dispose(); this.place = null; this.cords = null; } });
  }
  /** After eight in the evening the girls are in bed. */
  private get late() { const h = Number(HOUR.format(this.g.stage.conditions.time)) % 24; return h >= 20 || h < 7; }
  private dress() {
    const { g } = this, w = this.late ? WOMEN : GIRLS, cold = !warm(g) || g.stage.conditions.snowCover > 0.2; this.pair = w; this.hours = w === WOMEN ? 1 : 0;
    for (const p of this.two) g.locals.dismiss(p);
    const looks = w.folk(cold); this.two = [0, 1].map((e) => { const [x, y, z] = this.place!.B.world(e ? END : -END, TOP, 0); return g.locals.extra({ x, y, z, yaw: e ? PI : 0, scale: w.size[e], folk: looks[e], mode: 'stand', phase: 0.2 + 0.5 * e, pose: () => this.S[e].p }); });
  }

  /** When a slap is, in seconds of the clock. */
  private when(q: number) { const j = q - this.first; return this.stage === 'jump' && j >= 0 ? (j < SLAPS.length ? this.zero + SLAPS[j].t : Infinity) : this.zero + (q - this.first) * BEAT; }
  private get t() { return this.T - this.zero; }
  /** Where the ropes belong now, in slaps. */
  private turn() {
    const t = this.t; if (this.stage !== 'jump' || t < 0) return this.first + t / BEAT;
    let j = min(SLAPS.length - 1, max(0, this.skip!.i - 2)); while (j + 1 < SLAPS.length && SLAPS[j + 1].t <= t) j++;
    return this.first + j + min(1.5, (t - SLAPS[j].t) / SLAPS[j].gap);
  }

  /** Every frame while the player is anywhere near. */
  private update(dt: number, dist: number) {
    const { g } = this, C = this.cords; if (!C || !this.place) return;
    if (dt > 0) this.T += dt;
    const active = !!this.act, near = audio.near(PAD.x, PAD.z, 44);
    if (!active && dt > 0) { const w = this.late ? 1 : 0; if (w !== this.hours && dist > 9) this.dress(); this.meet(dt, dist); }
    if (this.amp > 0.5 && this.stage !== 'trip' && this.stage !== 'rest') this.plan(near);
    this.follow(dt);
    this.figures(dt);
    if (dist < 60) C.update(this.hands, this.p, this.fall, this.caught);
    this.place.room.level = 0.62 * U.uNight.value;
    if (!active) { const c = g.stage.camera.position, [lx, , lz] = this.place.B.local(c.x, c.y, c.z); this.place.holder.rotation.y = atan2(lx - this.place.holder.position.x, lz - this.place.holder.position.z); }
  }

  /** The drawn ropes follow the clock, but wait at the feet for as long as a hop may still come. So they never go through a leg, and a press that counts is a hop that is seen to clear them. */
  private follow(dt: number) {
    if (this.stage === 'trip' || this.stage === 'rest' || this.amp < 0.05) return;
    const want = this.turn(), K = this.skip; let most = Infinity;
    if (this.stage === 'jump' && K) {
      const waits = this.first + K.i, h = this.hop, up = h && this.t > h.at + 0.03 && this.t < h.at + h.air - 0.03;
      most = waits + 0.09;
      if (K.i > 0 && !up && this.p < waits - 1 + 0.2) most = waits - 1 + 0.09; // pressed, but the feet are not off the ground yet
    }
    this.p = want > this.p + 3 || want < this.p - 3 ? want : min(most, this.p < want - 0.02 ? min(want, this.p + max(dt / BEAT, (want - this.p) * min(1, dt * 26))) : want);
  }

  /** Slaps and voices, a little ahead of time so that no picture can delay them. */
  private plan(near: number) {
    const ahead = this.T + 0.09; if (this.planned < this.p - 2) this.planned = floor(this.p);
    for (let n = 0; n < 4; n++) {
      const q = this.planned + 1, at = this.when(q); if (at > ahead) break; this.planned = q;
      const wait = max(0, at - this.T), j = q - this.first, near_ = q % 2 === 0; if (near <= 0) continue;
      const v = near * (this.act ? 1 : 0.85), S = this.stage === 'jump' && j >= 0 ? SLAPS[j] : null;
      audio.hiss(near_ ? 2300 : 1850, 0.8, 0.23 * v, 0.032, wait, 0.001); audio.hiss(620, 0.7, 0.16 * v, 0.055, wait, 0.002); audio.tone(near_ ? 96 : 84, 0.09 * v, 0.05, 'sine', wait, 0.002, 58); audio.hiss(900, 1.1, 0.022 * v, 0.16, max(0, wait - 0.02) + 0.1, 0.08, 'bandpass', 1700);
      if (S?.extra) audio.tone(this.pair.hz * 2, 0.02 * v, 0.12, 'triangle', wait, 0.004);
      if (this.act && this.stage === 'wait') { const l = q - this.told; if (l >= 0) this.sing(l % 24 >> 3, l % 8, wait, v, BEAT); }
      if (S && !S.extra) { const h = (S.at - HOME) / 50 - 1; this.sing(3 + (h >> 3), h % 8, wait, v, S.gap * (ASLANT[S.at] ? 2 : 1)); }
    }
  }
  /** Beat `b` of eight of a line: every second one carries a foot of three syllables. */
  private sing(l: number, b: number, wait: number, v: number, gap: number) {
    if (l >= RHYME.length) return; const { hz } = this.pair, P = this.pair;
    if (b === 0 && this.said !== l) { this.said = l; this.g.hud.line(P.names[l & 1], RHYME[l][1], gap * 8 - 0.35); }
    if (b % 2) return;
    TUNE[b / 2].forEach((n, i) => { if (n < 0) return; const F = hz * SCALE[n], w = wait + (i * gap * 2) / 3; for (const d of [0.997, 1.004]) audio.tone(F * d, (i ? 0.017 : 0.024) * v, gap * (b === 6 ? 1.1 : 0.42), 'triangle', w, 0.018, F * d * (b === 6 ? 0.96 : 0.99), [1100, 0.7]); });
  }

  /** Nobody calls. One of them nods at the gap. */
  private meet(dt: number, dist: number) {
    const { g } = this, P = g.player, [u, , v] = this.place!.B.local(P.x, P.y, P.z), on = g.garage.walking && P.grounded; this.nod = dist < 8 && on ? (this.nod + dt) % 6 : 0;
    this.amp += (1 - this.amp) * min(1, dt * 3); this.fall *= 1 - min(1, dt * 5); if (this.fall < 0.01) { this.fall = 0; this.caught = null; }
    if (!on || g.act) return;
    // Nobody walks through the ropes, or through those who turn them.
    const a = u / 2.0, b = v / 1.32, r = hypot(a, b); if (r < 1 && r > 0) this.push(u / r, v / r); else for (const e of [-END, END]) { const d = hypot(u - e, v); if (d < 0.42 && d > 0) this.push(e + ((u - e) / d) * 0.42, (v / d) * 0.42); }
    if (hypot(u, v) < 3.3) g.prompts.offer({ label: 'Jump in', dist: 0.6, act: () => this.begin() });
    if (this.pair === WOMEN && dist < 5 && !(this.look & 1)) { this.look |= 1; talk(g, 'Denise', 'The girls are in bed. Who do you think taught them?', WOMEN.voices[0], [PAD.x, PAD.z]); }
  }
  private push(u: number, v: number) { const P = this.g.player, [x, , z] = this.place!.B.world(u, 0, v); P.x = x; P.z = z; }

  /** Those who turn, and where that puts the ends of the ropes. */
  private figures(dt: number) {
    const w = this.pair, tired = this.stage === 'trip' || this.stage === 'rest' ? ease(this.s, 0.5, 1.1) : 0, nod = this.nod > 1.2 && this.nod < 2 ? 0.16 * sin(((this.nod - 1.2) / 0.8) * PI * 2) ** 2 : 0; void dt;
    for (const e of [0, 1] as const) {
      const S = this.S[e]; turner(S, this.p, e, this.amp * (1 - this.fall * 0.9), w.size[e], this.T, e ? nod : 0, tired);
      for (const i of [0, 1] as const) { const h = S.p.hands[i], k = w.size[e], rope = e ? 1 - i : i; this.hands[rope][e].set((e ? END : -END) + (e ? -1 : 1) * h[0] * k, TOP + h[1] * k, (e ? -1 : 1) * h[2] * k); }
    }
  }

  // -------------------------------------------------------------------- game --
  begin() {
    const { g } = this, P = g.player; if (g.act || !this.place) return;
    g.garage.makeRoom((x, z) => max(0, hypot(x - PAD.x, z - PAD.z) - 5.5));
    const [u, , v] = this.place.B.local(P.x, P.y, P.z); this.from = [u, v]; this.at = [u, v]; this.yaw = P.yaw; this.cam.set = false; this.cam.k = 0; this.tries = 0; this.to('out');
    this.button.clear(); card(g).close();
    const act: Act = { title: 'How far north?', game: 'rope', music: 'none', keys: [], why: 'Not while two ropes are turning', update: (dt) => this.run(dt), pose: (dt) => this.pose(dt), view: (dt, cam) => this.view(dt, cam), cancel: () => this.stop() };
    this.act = act; g.act = act;
    if (!g.games.rounds('rope')) this.say(0, g.hud.how('Go when the pink one slaps. Then once for every slap.', 'Go when the pink one slaps. Then tap for every slap.'));
  }
  private say(who: 0 | 1, line: string) { const w = this.pair; return talk(this.g, w.names[who], line, w.voices[who], [PAD.x, PAD.z]); }
  private to(s: Stage) { this.stage = s; this.s = 0; }

  private keys(): Key[] {
    const s = this.stage, label = s === 'wait' ? 'Jump in' : s === 'rest' ? 'Again' : 'Hop';
    return s === 'out' ? [E('Leave')] : [key('Space', 'Space', label), E('Leave')];
  }

  private run(dt: number) {
    const { g } = this, P = g.player, I = g.input, act = this.act!, place = this.place;
    if (!place) { this.leave(); return; }
    P.vx = P.vz = P.vy = 0; P.grounded = true; if (dt <= 0) return; this.s += dt;
    if (I.hit('KeyE') || I.hit('Backspace')) { I.eat('KeyE'); I.eat('Backspace'); this.leave(); return; }
    const ago = this.button.read(dt), hit = ago === null ? null : this.T + dt - ago; // the clock moves on after this, together with the ropes
    const s = this.stage;
    if (s === 'out') {
      // Out of the ropes, and round to where one waits.
      const k = min(1, this.s / max(0.35, hypot(this.from[0] - WAIT[0], this.from[1] - WAIT[1]) / 2.1)), q = k * k * (3 - 2 * k); this.at = [this.from[0] + (WAIT[0] - this.from[0]) * q, this.from[1] + (WAIT[1] - this.from[1]) * q];
      this.yaw = turnTo(this.yaw, k < 0.7 && this.from[1] < 1 ? -PI / 2 : PI / 2 - 0.25, dt * 7); this.fall = max(0, this.fall - dt * 2.2);
      if (k >= 1 && this.fall <= 0) { this.caught = null; const was = this.amp; this.amp = min(1, this.amp + dt * 1.8); if (was < 0.05) { this.first = floor(this.p); this.zero = this.T; this.planned = this.first; } if (this.amp >= 1) { this.to('wait'); this.told = 2 * Math.ceil((this.turn() + (this.g.games.rounds('rope') ? 1 : 5)) / 2); this.said = -1; } }
      act.note = '';
    } else if (s === 'wait') {
      this.yaw = turnTo(this.yaw, PI / 2 - 0.25, dt * 7); act.note = 'Go when the pink rope slaps'; place.sign('Division St', '1200 N');
      if (hit !== null) {
        const q = this.first + (hit - this.judge.late - this.zero) / BEAT, k = 2 * round(q / 2), off = (q - k) * BEAT; this.wrong = abs(off) > 0.19;
        this.zero += (k + 2 - this.first) * BEAT; this.first = k + 2; this.from = [this.at[0], this.at[1]]; g.hud.unsay(); this.to('in');
      }
    } else if (s === 'in') this.enter(dt);
    else if (s === 'jump') this.north(dt, hit);
    else if (s === 'trip') {
      this.amp = 1 - ease(this.s, 0, 0.35); this.fall = ease(this.s, 0.04, 0.55); this.fall *= this.fall;
      if (this.s > 1.0 && this.said !== -7) { this.said = -7; if (!this.skip?.done) this.say((this.tries & 1) as 0 | 1, FAULTS[(this.tries++) % FAULTS.length]); }
      if (this.s > 2.1) { this.count(true); this.to('rest'); this.s = 2.1; }
    } else if (s === 'rest' && (hit !== null || I.hit('Space'))) { card(g).close(); this.again(); }
    [P.x, , P.z] = place.B.world(this.at[0], 0, this.at[1]); P.y = place.B.y + TOP; P.eyeY = P.y + 1.66; P.yaw = this.yaw;
    if (this.act) act.keys = this.keys();
  }
  private again() { this.from = [this.at[0], this.at[1]]; this.skip = null; this.hop = null; this.doom = false; this.to('out'); this.place?.sign('Division St', '1200 N'); }

  /** A few steps, a leap, and in. `s` 0 is the press; the first hop is due two slaps after the one it was for. */
  private enter(dt: number) {
    const left = -this.t, all = 2 * BEAT, t = all - left, up = 0.5, down = 0.86, [u, v] = this.from; void dt;
    if (this.wrong) { // too soon or too late: the near rope is still there
      const k = ease(this.s, 0, 0.34); this.at = [u * (1 - 0.3 * k), v - 0.55 * k]; this.yaw = turnTo(this.yaw, PI / 2, 0.1);
      if (this.s > 0.34) this.catch(0);
      return;
    }
    const k = t < up ? 0.46 * (max(0, t) / up) ** 1.25 : 0.46 + 0.54 * ((min(t, down) - up) / (down - up)); this.at = [u * (1 - k), v * (1 - k)];
    this.yaw = turnTo(this.yaw, t < up ? PI / 2 : 0, dt * (t < up ? 9 : 7.5));
    this.act!.note = 'In. Now once for every slap';
    if (left <= WIDE + 0.02) { this.at = [0, 0]; this.skip = new Skip(this.judge); this.hop = null; this.doom = false; this.said = -1; this.to('jump'); this.north(0, null); }
  }
  /** How the leap goes, 0 to 1. */
  private get leap() { return (2 * BEAT + this.t - 0.5) / 0.36; }

  private north(dt: number, hit: number | null) {
    const K = this.skip!, now = this.t + dt, S = SLAPS[min(K.i, SLAPS.length - 1)], act = this.act!;
    if (hit !== null && !K.over && K.press(hit - this.zero)) {
      const h = this.hop, at = max(hit - this.zero, now - 0.03, h ? h.at + h.air + 0.015 : -9);
      // As long in the air as the rope needs: whoever was early stays up a little longer.
      const air = min(0.38, max(0.2, min(0.3, 0.5 * S.gap + 0.03), S.t + 0.34 * S.gap - at)); this.hop = { at, air, foot: h ? (-h.foot as 1 | -1) : 1 };
      if (K.fault) this.doom = true; else this.show(K);
      if (U.uSnow.value > 0.2) { const { g } = this, [x, y, z] = this.place!.B.world(0, 0.05, 0); g.fx.burst(x, y, z, 5, 0.6, { color: 0xffffff, size: 0.05, life: 0.5, fall: 3 }); }
    }
    K.run(now - dt - SLOW.touch); // a press is told up to so much later
    if (K.done) { if (now > this.hop!.at + this.hop!.air + 0.1) { this.said = -7; this.to('trip'); this.caught = null; this.say(0, "That's Evanston. We're not allowed to cross that street."); } return; }
    if (K.over) {
      const wait = this.doom ? max(SLAPS[K.i].t, this.hop!.at + this.hop!.air + 0.02) : 0;
      if (now >= wait) this.catch((((this.first + K.i) % 2) + 2) % 2 as 0 | 1);
      return;
    }
    const n = SLAPS[K.i]; act.note = ASLANT[n.at] || ASLANT[n.at + 50] ? `${ASLANT[n.at] ?? ASLANT[n.at + 50]} cuts in: one extra` : `${K.address} North`;
  }
  private show(K: Skip) {
    const a = SLAPS[K.i - 1], n = SLAPS[K.i], soon = n && (ASLANT[n.at] ?? ASLANT[n.at + 50]), hot = !!a.extra || !!soon;
    this.place!.sign(a.extra ? `${a.extra}!` : hot ? `${soon}, twice` : `${street(a.at)}`, `${a.at} N`, hot);
    if (soon && !n.extra && ASLANT[n.at + 50]) { audio.tone(this.pair.hz * 1.5, 0.05, 0.12, 'triangle', 0, 0.01); audio.tone(this.pair.hz * 1.5, 0.05, 0.16, 'triangle', n.gap * 0.5, 0.01); }
  }
  /** A rope hangs around an ankle. */
  private catch(rope: 0 | 1) { this.g.hud.unsay(); this.caught = { rope, x: this.at[0] + (this.skip ? 0.1 : -0.04), y: TOP + 0.075, z: this.at[1] + (this.skip ? 0 : -0.12) }; this.to('trip'); this.said = 0; audio.hiss(380, 0.8, 0.12, 0.12); audio.tone(130, 0.08, 0.16, 'triangle', 0.02, 0.005, 70); }

  /** The round is over: the best address, the card, and a chalk mark far from here. */
  private count(show: boolean) {
    const { g } = this, K = this.skip, n = K?.address ?? HOME; if (!K || !K.i) { this.skip = null; return; } this.skip = null;
    const j = judge(g, 'rope', n), c = g.store.data.counts, first = !c['rope:last']; c['rope:last'] = n; g.store.touch();
    if (n > 1600) g.quests.complete('rope');
    if (!show) return;
    const w = this.pair, says = K.done ? 'And we are not allowed to cross that street.' : n >= 4000 ? 'You are off the map. Really. Look it up.' : n >= 2800 ? 'People take a train for that.' : n > 1600 ? 'That is Lincoln Park. Wipe your feet.' : 'You are still in our neighborhood.';
    card(g).show({ title: 'How far north', big: String(n), unit: K.done ? 'Howard Street' : `North, ${street(n)}`, ...j, facts: first ? [['In chalk', `Halsted, at ${min(n, LAST)}`]] : undefined, who: w.names[1], says }, 20);
  }

  private stop() {
    const { g } = this; if (!this.act) return; this.act = null; this.count(false); card(g).close(); this.hop = null; this.doom = false; this.stage = 'idle'; this.button.clear();
    this.first = floor(this.p); this.zero = this.T - (this.p - this.first) * BEAT; this.planned = this.first; this.nod = 0;
    this.place?.sign('N Halsted St', '1200 N'); g.stage.zoom = 0; g.stage.lens();
  }
  private leave() {
    const { g } = this, P = g.player, a = this.act; this.stop(); if (g.act === a) g.act = null;
    if (this.place) { const [x, , z] = this.place.B.world(WAIT[0], 0, WAIT[1]); P.x = x; P.z = z; P.yaw = PI / 2; P.pitch = -0.1; }
  }

  // --------------------------------------------------------- figure and camera --
  private pose(dt: number) {
    const { g } = this, V = g.avatar, R = V.root, S = this.S[2], t = this.t, s = this.stage, P = g.player; let y = 0, q = null;
    if (s === 'jump') { const K = this.skip, n = K && SLAPS[min(K.i, SLAPS.length - 1)]; q = jumper(S, t, this.hop, n && !K.over ? n.t + this.judge.late : t + 1, n?.gap ?? BEAT); }
    else if (s === 'wait') q = rock(S, this.p, ease(this.s, 0, 0.7), this.T);
    else if (s === 'in' && !this.wrong && this.leap > 0) { const l = this.leap; y = l < 1 ? 0.9 * l * (1 - l) * 0.55 : 0; q = l < 1.15 ? leap(S, min(1, l), y) : jumper(S, t, null, 0, BEAT); }
    else if (s === 'trip' || s === 'rest') q = this.caught ? trip(S, this.s, this.hop?.foot ?? 1) : jumper(S, t, null, 99, BEAT);
    R.visible = true; R.scale.setScalar(1); R.position.set(P.x, P.y, P.z); R.rotation.set(0, this.yaw + PI / 2, 0);
    if (q) V.update(dt, 'ride', 0, { pose: q, exact: s === 'jump' && this.s > 0.12 }); else V.update(dt, 'stand', 0);
  }

  private view(dt: number, cam: THREE.PerspectiveCamera): boolean {
    const { g } = this, F = this.cam, B = this.place?.B; if (!B) return false;
    if (!F.set) { F.set = true; F.k = 0; F.pos.copy(cam.position); F.turn.copy(cam.quaternion); g.stage.zoom = 0; g.stage.lens(); }
    F.k = min(1, F.k + dt / 1.1); const k = F.k * F.k * (3 - 2 * F.k), a = cam.aspect;
    // From the side, so that one sees the ropes come; on an upright phone more along them, so that all three fit.
    // The feet are above the lines of the rhyme, and the sign is still in the picture.
    const up = a < 0.8, off = up ? 0.55 : 1.18, far = up ? 7.6 : 6.2, h = up ? 2.3 : 1.7, high = up ? 8.0 : 5.3, [x, y, z] = B.world(-cos(off) * far, h, sin(off) * far), [tx, ty, tz] = B.world(up ? 0.25 : 0.95, up ? 0.35 : 0.62, up ? -0.15 : -0.35);
    EYE.set(x, y, z); AIM.set(tx, ty, tz); MAT.lookAt(EYE, AIM, UPWARD); TURN.setFromRotationMatrix(MAT);
    cam.position.copy(F.pos).lerp(EYE, k); cam.quaternion.copy(F.turn).slerp(TURN, k);
    const { stage: S, settings: { fov } } = g; S.zoom = 0; S.lens(); const lens = (2 * Math.atan(high / 2 / far) * 180) / PI; S.zoom = fov * ((cam.fov * (lens / cam.fov) ** k) / cam.fov - 1); S.lens();
    const c = this.place!.holder, [lx, , lz] = B.local(cam.position.x, 0, cam.position.z); c.rotation.y = atan2(lx - c.position.x, lz - c.position.z);
    return true;
  }
}
const HOUR = new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/Chicago' });
const EYE = new THREE.Vector3(), AIM = new THREE.Vector3(), UPWARD = new THREE.Vector3(0, 1, 0), MAT = new THREE.Matrix4(), TURN = new THREE.Quaternion();
const turnTo = (a: number, b: number, k: number) => a + atan2(sin(b - a), cos(b - a)) * min(1, k);
export { HOWARD };
