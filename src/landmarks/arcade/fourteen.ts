import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key, type Key } from '../../core/input';
import { sunAt } from '../../core/sun';
import { decalMaterial } from '../../render/materials';
import { DISPLAY, paint } from '../../game/art';
import type { Act, Game } from '../../game/game';
import { LAT, LON } from '../../render/atmosphere';
import { card, judge } from '../../ui/card';
import { ANKLE, HIP, type Pose } from '../../game/avatar';
import { Torch } from '../bottle/torch';
import { E, ease } from '../shows/kit';
import { HIGH, Loop, type Way, WIDE } from './loop';
import { write } from './letters';
import { kid, mother, Pane } from './panes';
import { PANES, TOWER, Wall, windowAt } from './wall';

const { min, max, hypot, abs, sin, cos, atan2, PI, random } = Math;
/** The window that cannot sleep, and the hall next to it: from the left, and the row of windows. The lobby and what is above it take three rows, and nobody counts them. */
export const KID: [number, number] = [3, 15], MOM: [number, number] = [4, 15];
/** The lowest floor that is played on. Trees hide what is below. */
const LOW = TOWER.floors - HIGH;
/** From here one sees it, and this is where the lens goes: above the trees beside the path. */
export const SPOT = { x: 2080, z: 640, r: 135 }, EYE: [number, number, number] = [2074, 23, 634];
/** Seconds at which it blinks. Everybody knows that there are two knocks missing. */
const KNOCK = [0, 0.5, 0.75, 1, 1.5], LIT = 0.14, REST = 7.5;
/** Two answers this far apart. */
const NEAR = 0.2, FAR = 1.2;
const WHITE = [1.75, 1.72, 1.6], FRONT = [2, 1.96, 1.85], CAR = [1.7, 0.66, 0.1], LAST = [1.7, 0.2, 0.12], RIDER = [0.28, 0.72, 2], WARM = [1.5, 1.16, 0.74], DARK = [0, 0, 0];
const MINE = 'fourteen:best', NIGHTS = 'fourteen:nights', WINS = 'fourteen:wins', MOVED = 'fourteen:moved';
/** How long before it blinks again, in seconds of play. */
const SLEEP = 150;

type Wait = number | (() => boolean);
interface Shot { at: [number, number, number]; w: number; h: number }
const mid = (col: number, floor: number) => windowAt(col, floor), M14 = mid(KID[0], KID[1]), BOTH = mid(KID[0] + 0.5, KID[1]);
/** What fills the picture: the whole wall, one window, two of them. */
const ALL: Shot = { at: mid(5.5, LOW + HIGH / 2 - 0.5), w: 43.5, h: HIGH * TOWER.high + 5.5 }, ONE: Shot = { at: M14, w: 5.6, h: 6.8 }, TWO: Shot = { at: BOTH, w: 10.5, h: 9 };

/** The flashlight held high over the head, so that it can be seen from far away, and from behind. */
const HIGHUP = (up: number, t: number): Pose => ({
  hip: [0, HIP, 0.01 * sin(t * 0.8)], lean: 0.02 - 0.05 * up, twist: 0.06 * up, look: -0.12 * up,
  hands: [[0.05 + 0.13 * up, 0.86 + 1.02 * up, 0.27 + 0.1 * sin(up * PI) + 0.04 * up], [0.05, 0.86, -0.26]], bar: [[0.3 + 0.7 * up, -0.95 + 1.02 * up, 0], null], palm: [null, null], grip: [0.92, 0.3],
  feet: [[-0.07, ANKLE, 0.13], [0.09, ANKLE, -0.13]], toe: [0, 0],
});

/** Somebody on the 14th floor of a tower at the beach cannot sleep. */
export class Fourteen {
  private wall: Wall | null = null; private pane: Pane | null = null; private hall: Pane | null = null; private halo: THREE.Sprite | null = null; private paper: THREE.Mesh | null = null;
  private clock = 0; private rest = 0; private gaze = 0; private seen = 0; private asked: number[] = []; private leafT = 0; private shut = false; private lit = false;
  /** What goes on during a visit, step by step, and what it waits for. */
  private plan: Generator<Wait, void> | null = null; private wait: Wait = 0; private skips = false; private shown = 0;
  act: Act | null = null;
  game: Loop | null = null;
  /** For the suite: what the wall says. */
  text: string[] = [];
  private t = 0; private stage: 'answer' | 'show' | 'play' | 'still' | 'back' = 'answer';
  private from = { pos: new THREE.Vector3(), turn: new THREE.Quaternion(), fov: 60, set: false }; private go = 0; private goal = 0; private shot: Shot = ONE; private at = new THREE.Vector3(); private box = [ONE.w, ONE.h]; private soft = 4;
  private torch: Torch | null = null; private lamp: () => boolean = () => false; private aimYaw = 0; private bodyYaw = 0;
  private best = 0; private moved = false; private swipe = [0, 0]; private yaw = 0; private pitch = 0;
  private people: ((t: number) => void) | null = null; private since = 0;

  /** Whatever of this is in the city, whether it shows or not. */
  private root = new THREE.Group();
  constructor(private g: Game) { this.root.name = 'fourteen'; g.stage.scene.add(this.root); }

  // ------------------------------------------------------------------ before --
  private get store() { return this.g.store.data.counts; }
  /** Dark enough for windows to be what one sees of a house, and no fog. */
  get night() { const c = this.g.stage.conditions; return (sunAt(c.time, LAT, LON).elevation * 180) / PI < -6 && c.visibility > 2600; }
  /** Does it blink at the moment? */
  get calls() { const { g } = this; return !g.act && !g.races.on && this.rest <= 0 && this.night && g.claims.calls('beach', 'fourteen'); }
  /** Somewhere from where one could answer. */
  private get here() { const P = this.g.player; return hypot(P.x - SPOT.x, P.z - SPOT.z) < SPOT.r && P.y < 25; }

  private build() {
    const s = this.root; this.wall = new Wall(s); this.pane = new Pane(s, KID[0], KID[1]); this.hall = new Pane(s, MOM[0], MOM[1]);
    const t = paint(64, 64, (c) => { const q = c.createRadialGradient(32, 32, 1, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,0.75)'); q.addColorStop(0.18, 'rgba(255,248,225,0.32)'); q.addColorStop(1, 'rgba(255,240,205,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); });
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); this.halo.scale.setScalar(13); this.halo.position.set(...windowAt(KID[0], KID[1], 2.4)); this.halo.visible = false; s.add(this.halo);
    const p = paint(256, 160, (c, w, h) => { c.fillStyle = '#f7f2e2'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(60,110,190,0.35)'; c.lineWidth = 2; for (let y = 30; y < h; y += 26) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.fillStyle = '#c62f2a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 70px ${DISPLAY}`; c.save(); c.translate(w / 2, 50); c.rotate(-0.05); c.fillText('AWAKE', 0, 0); c.restore(); c.save(); c.translate(w / 2 + 6, 116); c.rotate(0.03); c.fillText('LATER', 0, 0); c.restore(); });
    this.paper = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 1.3), decalMaterial(p, 0)); this.paper.position.set(...windowAt(KID[0], KID[1], 0.05)); this.paper.rotation.y = this.pane.mesh.rotation.y; this.paper.rotation.z = 0.04; s.add(this.paper);
  }

  /** Is a crown in the way? Leaves count as air for the walls of the city, but nobody sees a lamp through a maple. Asked once in a while. */
  private leafy() {
    const c = this.g.stage.camera.position, dx = M14[0] - c.x, dy = M14[1] - c.y, dz = M14[2] - c.z, l = hypot(dx, dz);
    for (const k of this.g.world.chunks.values()) {
      const m = k.trees; if (hypot(k.x0 + 120 - c.x, k.z0 + 120 - c.z) > 500) continue;
      for (let i = 0; i < m.length; i += 16) {
        const x = m[i + 12] + k.x0 - c.x, z = m[i + 14] + k.z0 - c.z, s = (x * dx + z * dz) / l; if (s < 0.5 || s > l - 4) continue;
        const r = hypot(m[i], m[i + 2]) * 0.8, h = m[i + 5], off = abs(x * dz - z * dx) / l, y = c.y + (dy * s) / l - (m[i + 13] + 0.64 * h);
        if (off < r && abs(y) < 0.32 * h * Math.sqrt(1 - (off / r) ** 2)) return true;
      }
    }
    return false;
  }

  /** Every frame, wherever the player is. */
  update(dt: number) {
    const { g } = this, P = g.player, d = hypot(P.x - M14[0], P.z - M14[2]);
    if (!this.act && d > 1400) { if (this.halo) this.halo.visible = false; return; }
    if (!this.wall) this.build();
    const wall = this.wall!, halo = this.halo!, eye = g.stage.camera.position, far = hypot(eye.x - M14[0], eye.y - M14[1], eye.z - M14[2]);
    this.paper!.visible = !this.night && d < 260 && g.quests.at('fourteen') >= 0;
    if (dt > 0 && g.input.active) this.rest = max(0, this.rest - dt);
    g.claims.passes('fourteen', !this.night);
    if (this.act) { halo.visible = false; wall.update(dt, far); return; }
    if (!this.calls) { if (this.lit || wall.busy) { wall.all(null); wall.update(dt, far); this.lit = false; } halo.visible = false; this.gaze = this.seen = this.clock = 0; this.asked.length = 0; return; }
    // Five times, and then it waits for the other two.
    this.clock = (this.clock + dt) % REST;
    const on = KNOCK.some((k) => this.clock >= k && this.clock < k + LIT); this.lit = true;
    wall.window(KID[0], KID[1], on ? WHITE : DARK); wall.update(dt, far); halo.visible = on;
    if (dt <= 0) return; // a frame in which nothing happens is no frame in which nobody looked
    if (!this.here) { this.gaze = 0; return; }
    if ((this.leafT -= dt) < 0) { this.leafT = 0.4; this.shut = this.leafy() || g.world.hidden(eye.x, eye.y, eye.z, M14[0], M14[1], M14[2] - 1); }
    // Whoever looks at it for two seconds may answer with a button.
    const f = new THREE.Vector3(0, 0, -1).applyQuaternion(g.stage.camera.quaternion), off = Math.acos(min(1, ((M14[0] - eye.x) * f.x + (M14[1] - eye.y) * f.y + (M14[2] - eye.z) * f.z) / far)), looks = !this.shut && off < 0.17;
    this.gaze = looks ? min(4, this.gaze + dt) : max(0, this.gaze - dt * 2);
    if (!this.shut && off < 0.5 && (this.seen += dt) > REST * 1.4) g.quests.hint('fourteen');
    const I = g.input;
    if (!this.shut && off < 0.9 && I.active && ((I.hit('KeyF')) || (I.hit('KeyH') && g.garage.riding))) this.answer();
    if (this.gaze > 2 && g.garage.walking && P.grounded && !g.emote) g.prompts.offer({ label: 'Blink back', dist: 1.2, act: () => this.begin(true) });
  }
  /** One flash or one honk. Two of them, not too far apart, are an answer. */
  private answer() {
    const now = performance.now() / 1000, l = this.asked.at(-1); this.asked.push(now); if (this.asked.length > 4) this.asked.shift();
    if (l !== undefined && now - l >= NEAR && now - l <= FAR) { this.asked.length = 0; this.begin(false); }
  }
  /** Clapping counts as well. */
  clap(id: string) { if (id === 'clap' && this.calls && this.here && !this.shut) this.soon = 1.1; }
  private soon = 0;
  later(dt: number) { if (this.soon > 0 && (this.soon -= dt) <= 0 && this.calls && this.here) { this.g.emote = null; this.begin(false); } }

  // ------------------------------------------------------------------- visit --
  /** From now on it is in the list of games. */
  known: () => void = () => {};
  begin(lamp: boolean) {
    const { g } = this, P = g.player, G = g.garage;
    if (g.act || !this.wall) return;
    if (G.riding) { if (g.garage.flying || Math.abs(G.current!.speed) > 3) return; G.leave(); }
    const c = this.store; c[NIGHTS] = (c[NIGHTS] ?? 0) + 1; g.store.touch(); g.claims.answer('fourteen');
    this.t = this.go = this.goal = this.best = 0; this.moved = false; this.from.set = false; this.game = null; this.text = []; this.shot = ONE; this.at.set(...ONE.at); this.box = [ONE.w, ONE.h]; this.people = null; this.since = 0;
    this.aimYaw = atan2(-(M14[0] - P.x), -(M14[2] - P.z)); this.bodyYaw = P.yaw; this.yaw = P.yaw; this.pitch = P.pitch; this.stage = 'answer';
    this.plan = this.evening(lamp); this.wait = 0; this.skips = false;
    if (lamp) { this.torch = new Torch(); g.stage.scene.add(this.torch.root); }
    const act: Act = { title: 'Act like a building', keys: [], music: 'none', game: 'loop', why: 'Not while somebody is writing to you', update: (dt) => this.run(dt), pose: (dt) => this.pose(dt), view: (dt, cam) => this.view(dt, cam), cancel: () => this.stop() };
    this.known(); this.act = act; g.act = act;
  }

  /** Everything back as it was. Also after a teleport. */
  private stop() {
    const { g } = this; if (!this.act) return;
    if (this.game && !this.game.over && this.game.cars > 0) this.count(this.game.cars);
    this.act = null; this.plan = null; this.game = null; this.people = null; this.rest = SLEEP; this.text = [];
    this.torch?.dispose(); this.torch = null; this.wall?.all(null); this.wall?.update(0, 100); this.pane?.hide(); this.hall?.hide();
    g.stage.zoom = 0; g.stage.lens();
  }

  private count(cars: number) { const { g } = this; this.best = max(this.best, cars); return judge(g, 'loop', cars); }

  private keys(): Key[] {
    const t = this.g.hud.touch;
    if (this.stage === 'play') return [...(t ? [] : [key('KeyW', 'W A S D', 'Steer')]), E('Leave')];
    if (this.stage === 'show') return [E('Go on')];
    return this.stage === 'still' ? [] : [E('Leave')];
  }

  private run(dt: number) {
    const { g } = this, P = g.player, I = g.input, act = this.act!;
    P.vx = P.vz = P.vy = 0; this.t += dt; this.since += dt;
    // A finger that swipes turns the view in the rest of the game. Here it turns the train.
    const dx = P.yaw - this.yaw, dy = P.pitch - this.pitch;
    if (this.stage !== 'answer') { P.yaw = this.yaw; P.pitch = this.pitch; } else { this.yaw = P.yaw; this.pitch = P.pitch; }
    if (dt <= 0) return;
    const e = I.hit('KeyE') || I.hit('Backspace'), on = e || I.hit('Space') || I.hit('Enter'); if (e) { I.eat('KeyE'); I.eat('Backspace'); }
    if (this.stage === 'play') this.steer(dx, dy, dt);
    if (this.stage === 'still') { if (this.t > 0 && (on || hypot(...I.move()) > 0.3 || ['KeyF', 'KeyH', 'ArrowLeft', 'ArrowRight', 'KeyC'].some((k) => I.hit(k)) || (I.touch && hypot(dx, dy) > 0.02))) { if (this.moved && e) { this.leave(); return; } this.moved = true; } }
    else if (e && (this.stage === 'play' || this.stage === 'answer' || this.stage === 'back')) { this.leave(); return; }
    else if (on && this.skips && this.t - this.shown > 0.42) { // never so quickly that a whole wall flickers
      this.skips = false; this.wait = 0; }
    // By day nobody can read windows.
    if (!this.night && this.goal !== 0) { this.leave(); return; }
    if (typeof this.wait === 'number') this.wait -= dt;
    for (let n = 0; n < 9 && this.plan && (typeof this.wait === 'number' ? this.wait <= 0 : this.wait()); n++) {
      const q = this.plan.next(); if (q.done) { this.finish(); return; }
      this.wait = q.value;
    }
    if (!this.act) return;
    this.people?.(this.since);
    act.keys = this.keys();
  }
  private finish() { const { g } = this, a = this.act; this.stop(); if (g.act === a) g.act = null; this.after(); }
  private leave() { const { g } = this, a = this.act; this.stop(); if (g.act === a) g.act = null; }

  private steer(dx: number, dy: number, dt: number) {
    const { g } = this, I = g.input, L = this.game!, s = 0.0021 * g.settings.sensitivity;
    const press: [string, Way][] = [['KeyW', 0], ['ArrowUp', 0], ['KeyD', 1], ['ArrowRight', 1], ['KeyS', 2], ['ArrowDown', 2], ['KeyA', 3], ['ArrowLeft', 3]];
    for (const [k, w] of press) if (I.hit(k)) L.turn(w);
    // The stick, and a finger anywhere else: one turn for each stroke.
    const [f, r] = I.move(), l = hypot(f, r);
    if (l > 0.55 && !I.held('KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown') && abs(abs(f) - abs(r)) > 0.12) { const w: Way = abs(f) > abs(r) ? (f > 0 ? 0 : 2) : r > 0 ? 1 : 3; if (w !== this.tilt) { this.tilt = w; L.turn(w); } } else if (l < 0.35) this.tilt = -1;
    if (I.touch) {
      const S = this.swipe; S[0] -= dx / s / 2.5; S[1] += ((g.settings.invertY ? -1 : 1) * dy) / s / 2.5;
      if (hypot(S[0], S[1]) > 24) { L.turn(abs(S[0]) > abs(S[1]) ? (S[0] > 0 ? 1 : 3) : S[1] > 0 ? 0 : 2); S[0] = S[1] = 0; } else if (!dx && !dy) { S[0] *= 1 - min(1, dt * 6); S[1] *= 1 - min(1, dt * 6); }
    }
    const was = L.cars;
    L.run(dt, (got) => { this.beat++; const k = this.beat % 2; audio.hiss(k ? 1500 : 1150, 1.4, 0.09, 0.022); audio.tone(k ? 168 : 126, 0.05, 0.035, 'triangle'); if (got) this.chime(L.cars); });
    if (L.cars !== was || !this.act!.note) this.act!.note = `${L.cars} ${L.cars === 1 ? 'car' : 'cars'}`;
    this.show(L);
  }
  private tilt = -1; private beat = 0;
  /** Doors opening: two notes down. Every fifth car a third one. */
  private chime(n: number) { audio.tone(784, 0.028, 0.42, 'sine'); audio.tone(622, 0.03, 0.6, 'sine', 0.17); if (n % 5 === 0) { audio.tone(932, 0.024, 0.7, 'sine', 0.36); audio.tone(1245, 0.008, 0.5, 'sine', 0.36); } }

  /** The train on the wall. */
  private show(L: Loop) {
    const w = this.wall!, T = L.train, last = T.length - 1, on = new Map(T.map((c, i) => [c, i === 0 ? FRONT : i === last ? LAST : CAR])), k = 0.72 + 0.28 * sin(this.t * 4.2);
    if (L.rider >= 0 && !on.has(L.rider)) on.set(L.rider, RIDER.map((v) => v * k));
    for (let c = 0; c < WIDE * HIGH; c++) w.window(c % WIDE, LOW + Math.floor(c / WIDE), on.get(c) ?? DARK);
  }

  // ------------------------------------------------------------------- pages --
  /** Words on the wall. Somebody runs from switch to switch, so they do not all come at once. */
  private page(lines: string[], big = 1, color: readonly number[] = WARM) {
    const w = this.wall!, on = new Set(write(lines, PANES, HIGH, big).map(([x, y]) => y * PANES + x)); this.text = lines; this.shown = this.t;
    for (let y = 0; y < HIGH; y++) for (let x = 0; x < PANES; x++) { const l = on.has(y * PANES + x); w.set(x, LOW + y, l ? color : DARK, l ? 0.1 + 0.32 * random() : 0.05 * random()); }
    for (let i = 0; i < 9; i++) audio.hiss(1300 + 900 * random(), 1.6, 0.035, 0.02, 0.1 + 0.32 * random());
    if (this.act) this.act.note = lines.join(' ').replace('BUILD- ING', 'BUILDING').toLowerCase().replace(/^./, (c) => c.toUpperCase());
  }
  private *say(...pages: string[][]): Generator<Wait, void> { for (const p of pages) { this.page(p); this.skips = true; yield 1.15 + 0.3 * p.length; } this.skips = false; }
  private look(shot: Shot, soft = 2.2) { this.shot = shot; this.soft = soft; }

  private *evening(lamp: boolean): Generator<Wait, void> {
    const { g } = this, w = this.wall!, c = this.store, n = c[NIGHTS], pane = this.pane!, mine = () => max(19, c[MINE] ?? 19);
    w.window(KID[0], KID[1], DARK);
    if (lamp) { // the figure lifts the flashlight and blinks twice
      this.stage = 'answer'; const t0 = this.t; let k = 0; const at = [0.75, 1.25]; this.lamp = () => at.some((a) => this.t - t0 > a && this.t - t0 < a + 0.2);
      yield () => { const l = this.lamp(); if (l && !k) audio.play('click'); k = l ? 1 : 0; return this.t - t0 > 1.75; };
    } else yield 0.35;
    this.stage = 'show'; this.goal = 1; this.since = 0;
    // Somebody is very glad.
    this.people = (t) => { const a = max(0, t - 0.9), hop = a < 2.2 ? abs(sin(a * 5.2)) * (1 - ease(a, 1.4, 2.2)) : 0; pane.draw(ease(t, 0.2, 0.5) * (1 - ease(t, 4.1, 4.25)), (q) => kid(q, t, hop, ease(t, 1, 1.4) * (1 - ease(t, 3.3, 3.8)), t > 3.4 && t < 3.52 || t > 3.7 && t < 3.82 ? 1 : 0)); };
    for (let i = 0; i < 4; i++) audio.tone(620 + 90 * i, 0.012, 0.09, 'triangle', 1 + i * 0.6, 0.01, 760 + 90 * i);
    yield 4.2; this.people = null; pane.hide();
    // Floor by floor, from the top.
    this.look(ALL, 1.5);
    for (let f = TOWER.floors; f >= 0; f--) { w.floor(f, DARK); audio.tone(52 + f * 1.6, 0.05, 0.09, 'triangle'); audio.hiss(700, 1.2, 0.03, 0.03); yield 0.052; }
    audio.tone(41, 0.13, 0.9, 'sine'); yield 1;
    if (n === 1) { this.page(['HI'], 2, WHITE); this.skips = true; yield 1.7; yield* this.say(['YOU', 'SAW IT'], ['I AM', 'ON 14'], ['I CANT', 'SLEEP'], ['PLAY', 'TRAIN?']); } else {
      yield* this.say(['HI', 'AGAIN']);
      if (c[MOVED] === 1) { c[MOVED] = 2; yield* this.say(['MOM', 'SAW', 'YOU'], ['SHE', 'WAVED']); } else if (c[MOVED] === 3) { c[MOVED] = 0; yield* this.say(['NICE', 'ACTING']); }
      if ((c[WINS] ?? 0) > 0 && !c['fourteen:told']) { c['fourteen:told'] = 1; yield* this.say(['I TOLD', 'MY', 'CLASS'], ['THEY', 'SAID', 'SURE']); } else if (n === 2) yield* this.say(['I HAVE', 'THE', 'FUSES']);
      if ((c['fourteen:brag'] ?? 0) === 1) { c['fourteen:brag'] = 2; yield* this.say(['NOW I', 'GOT', String(mine())]); }
      g.store.touch();
    }
    let won = false;
    for (let r = 0; r < 3 && !won; r++) {
      if (r) yield* this.say(['AGAIN']); else if (n === 1) yield* this.say(['BLUE', 'WANTS', 'A RIDE']);
      const L = (this.game = new Loop(1 + Math.floor(random() * 1e9), g.hud.touch && g.stage.camera.aspect < 0.8 ? 5 : 0)); this.stage = 'play'; this.text = []; this.act!.note = g.hud.how('Any direction and it leaves', 'Swipe, or use the stick'); this.swipe = [0, 0]; this.tilt = -1;
      yield () => L.over;
      this.stage = 'show'; yield* this.wreck(L);
      const j = this.count(L.cars), cars = L.cars; won = cars > mine(); this.game = null; this.act!.note = j.note;
      if (L.full) yield* this.say(['THAT IS', 'ALL OF', 'US']);
      yield* this.say([String(cars), cars === 1 ? 'CAR' : 'CARS']);
      if (won) { this.page(['YOU', 'WIN'], 1, WHITE); this.skips = true; yield 2; c[WINS] = (c[WINS] ?? 0) + 1; c[MINE] = c[WINS] === 2 ? cars + 2 : max(mine(), cars - 2); if (c[WINS] === 2) c['fourteen:brag'] = 1; g.store.touch(); } else yield* this.say(['I GOT', String(mine())]);
    }
    yield* this.say(['MOM', 'IS UP']); yield* this.say(['ACT', 'LIKE A', 'BUILD-', 'ING']);
    yield* this.mom();
    // The two that were missing.
    this.look(ONE, 2.4); yield 0.9;
    for (let i = 0; i < 2; i++) { w.window(KID[0], KID[1], WHITE); audio.tone(196, 0.05, 0.1, 'triangle'); audio.hiss(900, 1.4, 0.05, 0.03); yield 0.16; w.window(KID[0], KID[1], DARK); yield 0.34; }
    yield 0.9;
    this.stage = 'back'; this.goal = 0; this.act!.note = ''; yield 1.7;
  }

  /** The passengers get off, from the front to the back. */
  private *wreck(L: Loop): Generator<Wait, void> {
    const w = this.wall!, T = [...L.train], put = (c: number, k: readonly number[]) => w.window(c % WIDE, LOW + Math.floor(c / WIDE), k), q = min(0.09, 1.3 / T.length);
    audio.tone(110, 0.16, 0.5, 'triangle', 0, 0.005, 62); audio.hiss(420, 0.8, 0.12, 0.3); put(T[0], LAST); if (L.rider >= 0) put(L.rider, DARK); yield 0.55;
    for (let i = 0; i < T.length; i++) { put(T[i], DARK); if (i % 2 === 0) audio.tone(420 - (300 * i) / T.length, 0.03, 0.08, 'triangle'); yield q; }
    yield 0.35;
  }

  /** Everything is ordinary within a fifth of a second, and now nobody moves. */
  private *mom(): Generator<Wait, void> {
    const w = this.wall!, hall = this.hall!; this.text = [];
    for (let f = TOWER.floors; f >= 0; f--) if (f !== KID[1]) { w.floor(f, null); if (f % 6 === 0) yield 0.034; }
    w.floor(KID[1], null); for (const [x, y] of [KID, MOM]) w.window(x, y, DARK);
    audio.hiss(520, 0.9, 0.07, 0.12); this.stage = 'still'; this.t = 0; this.act!.note = 'You are a building.'; this.look(TWO, 1.5); yield 1.9;
    audio.tone(240, 0.03, 0.05, 'square', 0, 0.002, 190, [900, 2]); this.since = 0; let near = 0, away = 6.4;
    this.people = (t) => {
      const dt = 1 / 60; near += ((this.moved && t > 1.4 ? 1 : 0) - near) * min(1, dt * 4);
      if (this.moved && t < 5.4 && away < 7.6) away = max(away, 7.6);
      const x = 1.12 - 0.5 * ease(t, 0.5, 1.8) + 0.5 * ease(t, away - 1.2, away);
      hall.draw(ease(t, 0, 0.12) * (1 - ease(t, away + 0.2, away + 0.3)), (q) => mother(q, t, x, near, ease(t, 2.5, 3) * (1 - ease(t, 3.7, 4.1)), near > 0.5 ? ease(t, away - 3, away - 2.6) * (1 - ease(t, away - 1.7, away - 1.3)) : 0));
    };
    yield () => this.since > away + 0.3;
    audio.tone(240, 0.03, 0.05, 'square', 0, 0.002, 170, [900, 2]); hall.hide(); this.people = null;
    this.store[MOVED] = this.moved ? 1 : 3; this.g.store.touch(); this.act!.note = this.moved ? 'That was not a building.' : 'Nobody suspects a thing.'; this.stage = 'back'; yield 1;
  }

  /** The lens is back. */
  private after() {
    const { g } = this, c = this.store, b = this.best, G = g.games, m = G.medal('loop', b), p = G.list.find((q) => q.id === 'loop')!, top = G.best('loop') ?? 0;
    if (b > 0) card(g).show({ title: 'Act like a building', big: String(b), unit: b === 1 ? 'car' : 'cars', medal: m, note: b >= top ? 'Your best so far' : `Your best is ${p.say(top)}`, good: b >= top, next: m < 3 && G.medal('loop') < 3 ? `${['Bronze', 'Silver', 'Gold'][G.medal('loop')]} at ${p.say(p.medals![G.medal('loop')])}` : '' });
    if ((c[WINS] ?? 0) > 0 || c[NIGHTS] >= 3) g.quests.complete('fourteen');
  }

  // ----------------------------------------------------------- figure and lens --
  private pose(dt: number) {
    const { g } = this, P = g.player, V = g.avatar, R = V.root, T = this.torch; R.visible = true;
    this.bodyYaw += atan2(sin(this.aimYaw - this.bodyYaw), cos(this.aimYaw - this.bodyYaw)) * min(1, dt * 5);
    R.scale.setScalar(1); R.position.set(P.x, P.y, P.z); R.rotation.set(0, this.bodyYaw + PI / 2, 0);
    if (!T) { V.update(dt, 'stand', 0); return; }
    const up = ease(this.t, 0.05, 0.6) * (this.stage === 'answer' ? 1 : 0.9);
    V.update(dt, 'ride', 0, { pose: HIGHUP(up, this.t) }); R.updateMatrixWorld(true);
    const h = V.hand(0); h.updateWorldMatrix(true, false); A.set(0.004, -0.07, -0.03).applyMatrix4(h.matrixWorld); B.set(0.3 + 0.7 * up, -0.95 + 1.02 * up, 0).normalize().transformDirection(R.matrixWorld);
    T.root.position.copy(A).addScaledVector(B, 0.03); T.root.quaternion.setFromUnitVectors(Y, B); T.set(this.stage === 'answer' && this.lamp()); T.root.visible = !g.first || this.stage === 'answer';
  }

  private view(dt: number, cam: THREE.PerspectiveCamera): boolean | 'all' {
    const { g } = this, S = g.stage, F = this.from, { fov } = g.settings;
    if (this.stage === 'answer') { // the eyes go to the tower by themselves
      const P = g.player, k = min(1, dt * 3.2); P.yaw += atan2(sin(this.aimYaw - P.yaw), cos(this.aimYaw - P.yaw)) * k; P.pitch += (0.1 - P.pitch) * k; this.yaw = P.yaw; this.pitch = P.pitch;
      F.set = false; return false;
    }
    if (!F.set) { F.set = true; F.pos.copy(cam.position); F.turn.copy(cam.quaternion); S.zoom = 0; S.lens(); F.fov = cam.fov; }
    this.go += Math.sign(this.goal - this.go) * min(abs(this.goal - this.go), dt / (this.goal ? 1.9 : 1.6));
    const k = this.go * this.go * (3 - 2 * this.go), s = this.shot, q = 1 - Math.exp(-this.soft * dt);
    this.at.x += (s.at[0] - this.at.x) * q; this.at.y += (s.at[1] - this.at.y) * q; this.at.z += (s.at[2] - this.at.z) * q;
    for (const [i, v] of [s.w, s.h].entries()) this.box[i] *= (v / this.box[i]) ** q;
    cam.position.set(...EYE).lerp(F.pos, 1 - k);
    const far = cam.position.distanceTo(this.at), tall = cam.aspect < 0.8, h = max(this.box[1], (this.box[0] * 0.93) / cam.aspect), lens = (2 * Math.atan(h / 2 / far) * 180) / PI;
    A.copy(this.at); if (tall) A.y -= h * 0.035; // buttons at the bottom of an upright phone
    MAT.lookAt(cam.position, A, Y); TURN.setFromRotationMatrix(MAT); cam.quaternion.copy(F.turn).slerp(TURN, k);
    // The lens closes evenly to the eye, not in degrees.
    const want = F.fov * (lens / F.fov) ** k; S.zoom = 0; S.lens(); S.zoom = fov * (want / cam.fov - 1); S.lens();
    return g.first ? 'all' : true;
  }
}
const A = new THREE.Vector3(), B = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), MAT = new THREE.Matrix4(), TURN = new THREE.Quaternion();

/** For the suites. */
export const seat: { it: Fourteen | null } = { it: null };
export function fourteen(g: Game) {
  const F = (seat.it = new Fourteen(g));
  g.quests.add({ id: 'fourteen', name: 'Act like a building', secret: true, xp: 300, hint: 'Five blinks. Two are missing.', what: 'Played trains with somebody on the 14th floor.' });
  // The list of games names the place and what to do there: before somebody has found it, that would give the secret away.
  F.known = () => { if (!g.games.list.some((q) => q.id === 'loop')) g.games.add({ id: 'loop', name: 'Act like a building', say: (n) => `${n} ${n === 1 ? 'car' : 'cars'}`, x: 2067, z: 655, look: [M14[0], M14[2]], medals: [10, 19, 30] }); };
  if (g.quests.has('fourteen') || g.games.best('loop') !== undefined) F.known();
  g.news.add({ id: 'fourteen', ad: 'TO WHOEVER BLINKS BACK: same time tomorrow.', head: 'TOWER DARK FOR THREE MINUTES. "NOTHING," SAYS FLOOR 14.' });
  // One made-up tree beside the path stood exactly between the start of a new game and the window.
  g.world.clearing([[2045, 690], [2055, 690], [2055, 701], [2045, 701]], { trees: true, furniture: false, cars: false });
  g.onEmote.push((id) => F.clap(id));
  g.each.push((dt) => { F.update(dt); F.later(dt); });
}
