import * as THREE from 'three';
import type { Motion } from '../../anim/clips';
import { Sketch } from '../../anim/modes';
import { Mover } from '../../anim/mover';
import { Body } from '../../anim/rig';
import { pose, reach } from '../../anim/solve';
import { audio } from '../../core/audio';
import { chicagoHour } from '../../core/clock';
import { key } from '../../core/input';
import type { Act, Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { EYE } from '../../player/player';
import { U } from '../../render/materials';
import { People, WEAR, folk, type Folk, type Person } from '../../render/people';
import { card, judge } from '../../ui/card';
import { ball as ballShape, bat as batShape, GOLD, PALE, Signs, Trail, Words } from '../baseball/cues';
import { STEP, step, tamed, type Ball } from '../baseball/flight';
import { blend, play } from '../baseball/moves';
import { Mood } from '../courts/moods';
import { Poise } from '../courts/rooted';
import { stride } from '../hawk/bodies';
import { chartOf } from '../hawk/chart';
import './strikeout.css';
import { wrap } from '../hawk/legs';
import { Duel, GLOVE, KINDS, MEDALS, MEET, PAUSE, RUNS, STAND, THROW, WIND, type Call, type Said } from './duel';
import { Frame, LINE, YARDS, type Yard } from './places';
import { draw, type Drawn } from './yard';

/** Strikeout, the schoolyard game: a box on a wall, a rubber ball, one batter at a time. The rules are in duel.ts, the yard in yard.ts; here is what one sees and hears, and the buttons. */
const { hypot, min, max, abs, atan2, sin, cos, exp, PI } = Math, D = PI / 180;
const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v)), soft = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
const PITCH = key('Space', 'Space', 'Pitch'), CATCH = key('Space', 'Space', 'Catch'), SPOTS = key('KeyW', 'W A S D', 'Spot'), LEAVE = key('KeyE', 'E', 'Leave'), VIEW = key('KeyV', 'V', 'View'), AGAIN = key('Space', 'Space', 'Again');
const WORDS: Record<Call, string> = { strike: 'Strike', looking: 'Strike, looking', ball: 'Ball', foul: 'Foul', out: 'Out', single: 'Single', double: 'Double', triple: 'Triple', homer: 'Home run', walk: 'Ball four', k: 'Struck out', klooking: 'Struck out looking' };
const SHADE = 0, LAND = 1, DOT = 0, RING = 1;
/** Where the others wait for their turn, to the right of the box. */
const QUEUE = 3.6;
/** From behind the pitcher with a long lens, as on television: metres behind the line, to the right and up; the point on the wall it looks at, right and up; the lens. For a wide screen, an upright phone, and through one's own eyes on both. */
export const SEATS = { wide: [8, 1.3, 2.2, 0, 0, 15], tall: [7, 0.35, 3.0, -0.1, 0.2, 19], eyes: [-0.1, 0, 1.6, 0, 0.95, 20], tallEyes: [-0.1, 0, 1.6, 0, 0.9, 27] };

export class Strikeout {
  private act: Act; on = false; private D: Duel | null = null; private yard!: Yard;
  private live: { yard: Yard; F: Frame; drawn: Drawn; people: People; wait: Person[]; root: THREE.Object3D } | null = null;
  private group = new THREE.Group(); private white = ballShape('rubber'); private stick = batShape(); private trail = new Trail(120); private low = new Signs(['shade', 'spot']); private signs = new Signs(['dot', 'ring', 'ring']); private words: Words;
  /** The one at bat and the one who has just been. */
  private batters: Person[] = []; private S = [new Sketch(), new Sketch()]; private P = new Sketch(); private swung = 0;
  private mover = new Mover(23); private does: Record<string, Motion> = {}; private was = ''; private at = { x: 0, z: 0, yaw: 0 }; private thrown = 9; private lead = 0;
  private gait: Motion = { length: 1, loop: true, sample: (_, b) => { b.hips.set(this.mover.body.hips); b.q.set(this.mover.body.q); } };
  private ball: Ball | null = null; private acc = 0; private p = new THREE.Vector3(); private clock = 0; private over = 0;
  private first = false; private foot: 'first' | 'third' = 'third'; private pressed = { t: -1e9 }; private last = { yaw: 0, pitch: 0 }; private mouse = [0, 0]; private hits = 0; private bell = -1;
  private eye = new THREE.Vector3(); private look = new THREE.Vector3(); private fov = 30; private out = false; private fresh = true;

  constructor(private g: Game) {
    this.words = new Words(g, 3); this.group.name = 'strikeout'; this.group.visible = false; this.stick.scale.setScalar(0.92);
    this.group.add(this.white, this.stick, this.trail.mesh, this.low.mesh, this.signs.mesh); (this.signs.mesh.material as THREE.Material).depthTest = false; this.white.frustumCulled = this.stick.frustumCulled = this.white.castShadow = this.stick.castShadow = false;
    this.mover.onstep = (foot, force, x, z) => { const T = g.garage.tread; if (this.on) { T.on = true; T.step(foot, force, x, z, g.player.y + 0.6, this.at.yaw); } };
    g.stage.scene.add(this.group);
    this.act = { title: 'Strikeout', game: 'strikeout', keys: [], why: 'Finish the game first, or leave it with E', update: (dt) => this.update(dt), view: (dt, cam) => this.view(dt, cam), pose: (dt) => this.pose(dt), cancel: () => this.clean() };
    const note = () => { this.pressed.t = performance.now(); };
    for (const e of ['keydown', 'keyup']) addEventListener(e, (q) => { if (!(q as KeyboardEvent).repeat && (q as KeyboardEvent).code === 'Space') note(); }, true);
    for (const e of ['pointerdown', 'pointerup']) addEventListener(e, note, true);
  }
  peek() { return { duel: this.D, seats: SEATS, on: this.on, yard: this.yard, live: this.live, ball: this.p, out: this.out, batters: this.batters, stick: this.stick }; }

  // ---------------------------------------------------------------- the yard --
  build(y: Yard): Built {
    const { g } = this, F = new Frame(y), drawn = draw(g.world, y, F), people = new People(6, 170, 40), rnd = Math.random;
    // Those who come up later wait by the wall. The smallest ones are first in line.
    const wait = [0, 1, 2].map((i) => { const u = 1.1 + 0.5 * (i % 2), v = QUEUE + 0.3 + i * 0.95; return people.add({ x: F.x(u, v), z: F.z(u, v), y: g.world.surface(F.x(u, v), F.z(u, v)).y, yaw: F.yaw(0.9, i * 0.2 - 0.5), mode: 'stand', scale: 0.74 + 0.06 * i, phase: 0.1 + i * 0.3, folk: folk(rnd, { cold: this.cold }) }); });
    g.stage.scene.add(people.root); people.root.name = 'strikeout people';
    const root = drawn.B.group(...drawn.extra); root.children[1].castShadow = false; // the mesh over the windows
    this.live = { yard: y, F, drawn, people, wait, root };
    return { root, solids: drawn.B.solids, floors: drawn.B.floors, rooms: drawn.rooms, update: drawn.update, dispose: () => { if (this.on && this.yard === y) this.leave(); people.dispose(); people.root.removeFromParent(); if (this.live?.yard === y) this.live = null; } };
  }
  private get cold() { return U.uSnow.value > 0.05 || U.uLeaf.value < 0.25; }
  /** Somebody who bats: both hands free, nothing on the back. */
  private kid(): Folk { const f = folk(Math.random, { cold: this.cold }); f.wear &= ~(WEAR.bag | WEAR.backpack); return f; }
  each(dt: number) {
    const { g, live } = this; if (this.on) this.words.update(dt); if (!live) return;
    const P = g.player, x = live.F.x(LINE, 0.4), z = live.F.z(LINE, 0.4), d = hypot(P.x - x, P.z - z);
    if (!this.on && !g.act && g.garage.walking && d < 2.4 && abs(P.y - live.root.position.y) < 1.5) g.prompts.offer({ label: 'Pitch to the box', dist: d * 0.7, act: () => this.start(live.yard) });
    // A bell on the hour, as in every school, also when nobody is in it.
    const h = Math.floor(chicagoHour(g.truth.time)); if (this.bell >= 0 && h !== this.bell && h > 7 && h < 16) for (let i = 0; i < 26; i++) audio.tone(1180 + (i % 2) * 60, 0.07 * audio.near(live.F.x(0, 0), live.F.z(0, 0), 110), 0.09, 'square', i * 0.07, 0.004); this.bell = h;
    if (dt > 0 && !this.on) live.people.update(g.stage.camera.position);
  }

  // ---------------------------------------------------------------- the game --
  start(y: Yard) {
    const { g } = this, how = g.store.data.counts['how:strikeout'] ?? 0;
    g.garage.forget(); this.yard = y; this.on = true; this.foot = g.store.data.camera.foot; this.first = false; this.clock = 0; this.group.visible = true; g.player.autoRun = false;
    this.deal(); document.body.classList.add('pitching');
    if (how < 3) {
      g.store.data.counts['how:strikeout'] = how + 1; g.store.touch();
      g.hud.say(how === 0 ? g.hud.how('W A S D put the spot on the wall. Hold Space, let go when the ring closes.', 'The stick puts the spot on the wall. Hold Pitch, let go when the ring closes.') : how === 1 ? g.hud.how('F changes the pitch. They remember the last one, so give them another.', 'The button beside Pitch changes the pitch. They remember the last one, so give them another.') : 'With two strikes, put it a little off the corner. They chase it.', 7);
    }
    g.act = this.act;
  }
  private deal() {
    const { g, live } = this, L = live!; card(g).close(); this.over = 0; this.hits = 0; this.fresh = true; this.out = false; this.mouse = [0, 0];
    for (const b of this.batters) L.people.remove(b); this.batters = [0, 1].map((i) => L.people.add({ x: 0, y: 0, z: 0, hidden: i === 1, folk: this.kid() }));
    this.D = new Duel(g.world, this.yard, tamed(g.stage.conditions.wind)); this.D.say = (e) => this.heard(e); this.heard('next'); L.drawn.chalk([], 0);
    this.at = { x: L.F.x(LINE, 0), z: L.F.z(LINE, 0), yaw: L.F.yaw(-1, 0) }; this.mover.reset(); this.was = ''; this.thrown = 9; this.stay();
  }
  private stay() { const P = this.g.player; P.x = this.at.x; P.z = this.at.z; P.y = this.g.world.surface(P.x, P.z).y; P.vx = P.vy = P.vz = 0; P.grounded = true; P.eyeY = P.y + EYE; P.yaw = this.last.yaw = this.at.yaw; P.pitch = this.last.pitch = 0; }
  private leave() { if (this.g.act === this.act) this.g.act = null; this.clean(); }
  private clean() {
    if (!this.on) return;
    const { g, live } = this, P = g.player, st = g.stage; if (this.D) g.games.keep('strikeout', this.D.ks.length); this.on = false; card(g).close(); document.body.classList.remove('pitching'); this.group.visible = false; this.trail.clear(); this.signs.clear(); this.low.clear(); this.words.clear();
    if (live) for (const b of this.batters) live.people.remove(b); this.batters = []; this.D = null; this.ball = null;
    g.avatar.change(0.2); st.zoom = 0; st.lens(); g.rig.cut(); g.store.data.camera.foot = this.foot;
    P.vx = P.vy = P.vz = 0; P.pitch = 0; P.autoRun = false; P.eyeY = P.y + EYE;
  }

  private update(raw: number) {
    const { g } = this, I = g.input, d = this.D!, P = g.player;
    if (I.hit('KeyE')) { I.eat('KeyE'); this.leave(); return; }
    if (I.hit('KeyV')) { this.first = !this.first; g.store.data.camera.foot = this.foot; this.fresh = true; }
    KINDS.forEach((k, i) => { if (I.hit(`Digit${i + 1}`)) { I.eat(`Digit${i + 1}`); d.kind = k; } });
    if (I.hit('KeyF')) { I.eat('KeyF'); d.kind = KINDS[(KINDS.indexOf(d.kind) + 1) % KINDS.length]; audio.play('click'); }
    if (raw <= 0) return;
    this.clock += raw; this.thrown += raw;
    const go = I.hit('Space') || I.hit('Mouse0') || I.hit('Enter'), hold = I.held('Space') || I.held('Enter'); if (go) { I.eat('Space'); I.eat('Mouse0'); I.eat('Enter'); }
    if (d.phase === 'over') { this.over += raw; if (go && this.over > 0.9) { this.deal(); return; } this.walk(raw); this.stay(); this.keys(); return; }
    // Keys and sticks say where the spot is, not where it goes; the mouse moves it, and it stays there.
    const [f, r0] = I.move(), r = clamp(r0 + (I.held('ArrowRight') ? 1 : 0) - (I.held('ArrowLeft') ? 1 : 0), -1, 1), m = this.mouse, dx = -wrap(P.yaw - this.last.yaw), dy = P.pitch - this.last.pitch;
    if (dx || dy) { m[0] = clamp(m[0] + dx * 9, -1, 1); m[1] = clamp(m[1] + dy * 9, -1, 1); } if (abs(f) + abs(r) > 0.15) m[0] = m[1] = 0;
    const ago = I.padded ? raw / 2 : clamp((performance.now() - this.pressed.t) / 1000, 0, raw);
    if (d.phase === 'wind' && !hold && I.slipped('Space')) { d.phase = 'set'; d.t = 0; } // taken away, not let go
    const n = max(1, Math.ceil(raw * 55)); for (let i = 0; i < n && this.D === d; i++) d.step(raw / n, { sx: clamp(r + m[0], -1, 1), sy: clamp(f + m[1], -1, 1), hold, press: go && !i, ago: i === 0 ? ago : 0 });
    if (this.ball) { this.acc += raw; while (this.acc >= STEP) { this.acc -= STEP; step(this.ball, d.block); } }
    this.walk(raw); this.stay(); this.keys();
  }
  private keys() {
    const d = this.D!, t = this.g.hud.touch, kind = key('KeyF', 'F', THROW[d.kind].name), over = d.phase === 'over', can = d.phase === 'play' && d.coming < 9;
    this.act.keys = over ? [AGAIN, LEAVE] : t ? [can ? CATCH : PITCH, kind, LEAVE, VIEW] : [can ? CATCH : PITCH, kind, SPOTS, LEAVE, VIEW];
    const k = `${d.ks.length} ${d.ks.length === 1 ? 'strikeout' : 'strikeouts'}`, runs = `${d.runs} of ${RUNS} runs`;
    this.act.note = over ? k : t ? `${d.balls}-${d.strikes}, ${runs}` : `${d.balls}-${d.strikes} on batter ${d.n + 1}. ${d.bases}. ${runs}, ${k}`;
  }

  // ---------------------------------------------------------- what one hears --
  private heard(e: Said) {
    const { g } = this, d = this.D!, F = d.frame, L = this.live!;
    switch (e) {
      case 'wind': audio.hiss(420, 0.6, 0.05, 0.3, 0, 0.1); break;
      case 'throw': { audio.hiss(900, 0.7, 0.13, 0.13, 0, 0.02, 'bandpass', 1900); this.thrown = max(0, d.pitch!.e); this.trail.clear(); this.swung = 0; if (d.pitch!.hang > 0.6) this.words.on(1, d.pitch!.e < 0 ? 'Let go too early' : 'Held on too long', 0.5, 0.86, 1.1, 22); break; }
      // Rubber on brick, and the brick across the street.
      case 'wall': { audio.hiss(780, 1.4, 0.55, 0.05, 0, 0.001); audio.tone(210, 0.32, 0.07, 'triangle', 0, 0.001, 150); audio.hiss(700, 1.2, 0.13, 0.06, 0.21, 0.002); audio.hiss(620, 1, 0.06, 0.08, 0.4, 0.004); this.trail.clear(); const p = d.pitch!; if (abs(p.x) > 0.24 || p.y > 1.15) audio.hiss(2600, 2, 0.05, 0.3, 0.01, 0.002); break; }
      case 'bat': {
        const h = d.pitch!.hit!, v = clamp((h.v - 35) / 45); audio.hiss(1500, 1.2, 0.35 + 0.4 * v, 0.055, 0, 0.001); audio.tone(520, 0.24, 0.06, 'triangle', 0, 0.001, 330); this.trail.clear(); this.ball = { ...d.play!.ball }; this.acc = 0; d.block.reset();
        const s = d.play!.spot; this.out = !(s && s.t < 1.05); this.fresh = this.out; if (g.hud.touch) navigator.vibrate?.(14); // one that comes right back is seen from behind the pitcher
        if (d.play!.worth && !this.hits++ && (g.store.data.counts['how:strikeout'] ?? 0) < 4) g.hud.say('They had seen that one. Slower, or somewhere else.', 5);
        d.block.say = (k, b) => { const n = audio.near(b.x, b.z, 90); if (k === 'hop') audio.hiss(380, 0.9, 0.4 * n, 0.05, 0, 0.001); else if (k === 'side' || k === 'roof') { audio.hiss(170, 0.9, 0.7 * n, 0.16, 0, 0.001); audio.tone(120, 0.3 * n, 0.3, 'triangle', 0, 0.001, 88); } else if (k === 'wall') audio.hiss(780, 1.3, 0.5 * n, 0.05, 0, 0.001); else if (k === 'leaves') audio.hiss(3000, 0.5, 0.3 * n, 0.5, 0, 0.03); };
        break;
      }
      case 'whiff': audio.hiss(520, 0.7, 0.16, 0.16, 0, 0.05, 'bandpass', 1500); break;
      case 'dropped': if (!this.out) this.out = this.fresh = true; break; // past the pitcher, and past the camera behind them
      case 'caught': audio.hiss(560, 0.9, 0.7, 0.05, 0, 0.001); this.ball = null; if (g.hud.touch) navigator.vibrate?.(25); break;
      case 'call': {
        const c = d.call!, big = c === 'k' || c === 'klooking', good = big || c === 'out'; this.words.on(0, WORDS[c], 0.5, g.hud.touch && innerWidth < innerHeight ? 0.24 : 0.2, big ? 1.6 : 1.1, big ? 46 : 34);
        L.drawn.chalk(d.ks, d.runs);
        // The pitcher has an opinion too, not about every pitch.
        const bad = c === 'homer' || c === 'triple' || c === 'double' || c === 'walk'; if (big || bad || (c === 'out' && Math.random() < 0.4)) { this.feels = this.mood.next(!bad); this.feelsT = 0.35; }
        if (c === 'homer') this.words.on(2, this.yard.over, 0.5, g.hud.touch && innerWidth < innerHeight ? 0.29 : 0.27, 1.5, 22);
        if (big) { for (const q of [0, 0.16, 0.3]) audio.hiss(2300 + 500 * q, 1.4, 0.12, 0.1, 0.25 + q, 0.02); audio.play('clap', 0.4); } else if (c === 'out') audio.play('clap', 0.22); else if (!good && c !== 'ball' && c !== 'foul') { audio.play('clap', 0.3); audio.play('cheer', c === 'homer' ? 0.5 : 0.22); }
        break;
      }
      case 'next': {
        this.ball = null; this.batters.reverse(); const b = this.batters[0], n = d.n; if (!b) break;
        Object.assign(b, { folk: this.kid(), scale: 0.74 + min(0.32, 0.034 * n), hidden: false, phase: Math.random() }); b.x = F.x(1.4, QUEUE); b.z = F.z(1.4, QUEUE); b.y = d.y; b.yaw = F.yaw(0, -1);
        break;
      }
      case 'over': { this.over = 0; const R = judge(g, 'strikeout', d.ks.length); card(g).show({ title: 'Strikeout', big: String(d.ks.length), unit: d.ks.length === 1 ? 'strikeout' : 'strikeouts', ...R, art: this.map(), facts: [['Batters', String(d.n + 1)], ['Pitches', String(d.thrown)], ['Struck out looking', String(d.ks.filter((k) => k).length)]] }, 600); break; }
    }
  }

  /** The yard from above, the wall at the foot of the picture, with the arcs and a mark for every ball that was hit. */
  private map() {
    const d = this.D!, F = d.frame, y = this.yard, u = 27;
    return chartOf(this.g.world, { id: `k:${y.id}`, x: F.x(u, 0), z: F.z(u, 0), ux: F.ox, uz: F.oz, w: 66, h: 58 }, d.marks.map((m) => ({ x: m.x, z: m.z, how: m.worth > 3 ? 'fly' : m.worth ? 'hop' : 'lost', points: m.worth, visitors: false, back: false })), (c, at) => {
      c.strokeStyle = '#f6f3eac0'; c.lineWidth = 2.5; c.setLineDash([9, 4]);
      for (const r of y.arcs) { c.beginPath(); for (let i = 0; i <= 24; i++) { const e = -0.76 + (1.52 * i) / 24; c.lineTo(...at(F.x(cos(e) * r, sin(e) * r), F.z(cos(e) * r, sin(e) * r))); } c.stroke(); }
      c.setLineDash([]);
    });
  }

  // -------------------------------------------------------------- the bodies --
  /** The pitcher walks back to the line while the ball comes back, and goes to a ball that can be had. */
  private walk(dt: number) {
    const d = this.D!, F = d.frame, a = this.at, s = d.phase === 'play' ? d.play!.spot : null, me = this.mover.go; let tx = F.x(LINE, 0), tz = F.z(LINE, 0), top = 1.9, yaw = F.yaw(-1, 0);
    if (this.thrown < 0.62 || d.phase === 'wind') { me.vx = me.vz = 0; if (d.phase === 'wind') { const k = 1 - exp(-14 * dt); a.x += (tx - a.x) * k; a.z += (tz - a.z) * k; } return; }
    const far = hypot(tx - a.x, tz - a.z); d.away = far > 0.3 && d.phase !== 'play'; top += 3.5 * soft(0.8, 2.5, far); // from far away at a run, or the next batter would have to wait
    if (s) { tx = s.sx; tz = s.sz; top = 5.4; const q = this.ball; if (q) yaw = atan2(a.x - q.x, a.z - q.z); } else if (d.phase === 'play') { tx = a.x; tz = a.z; if (this.ball) yaw = atan2(a.x - this.ball.x, a.z - this.ball.z); }
    const dx = tx - a.x, dz = tz - a.z, l = hypot(dx, dz), v = l < 0.02 ? 0 : min(top, l * (s ? 6 : 3)), k = 1 - exp(-10 * dt); me.vx += ((l ? (dx / l) * v : 0) - me.vx) * k; me.vz += ((l ? (dz / l) * v : 0) - me.vz) * k;
    a.x += me.vx * dt; a.z += me.vz * dt; a.yaw = wrap(a.yaw + wrap(yaw - a.yaw) * (1 - exp(-8 * dt)));
  }
  private shown(name: string, make: (t: number) => void): Motion { return (this.does[name] ??= { length: 1, loop: false, sample: (t, b) => { make(t); pose(b as Body, this.P.p, 0); } }); }
  private readonly poise = new Poise(1.4); private both = 1;
  /** What came of it, shown as soon as the throw is over; and how long it still takes. */
  private readonly mood = new Mood(); private feels: Motion | null = null; private feelsT = 0; private showing = 0;
  private pose(dt: number) {
    const { g } = this, me = this.mover.go, d = this.D!, A = g.avatar, a = this.at, W = g.world, F = d.frame, y = W.surface(a.x, a.z).y, throws = d.phase === 'wind' || (this.thrown < 0.62 && d.phase !== 'set'), scoops = d.phase === 'play' && d.play!.spot && d.play!.spot.up < 0.75 && d.coming < 0.4 && d.coming > -0.3, now = throws ? 'throw' : scoops ? 'scoop' : 'stand';
    if (now !== this.was) { if (this.was === 'throw') { a.x -= F.ox * this.lead; a.z -= F.oz * this.lead; } if (now === 'stand') this.mover.adopt(A.body); this.was = now; }
    A.root.visible = !this.first; A.root.position.set(a.x, y, a.z); // through this lens an arm would be a wall
     A.root.rotation.set(0, a.yaw + PI / 2, 0);
    if (now === 'throw') {
      const t = d.phase === 'wind' ? min(-0.015, d.t - WIND) : this.thrown; this.lead = stride(this.P, t); // the long step ahead
      A.root.position.x -= F.ox * this.lead; A.root.position.z -= F.oz * this.lead; a.yaw = F.yaw(-1, 0); A.root.rotation.y = a.yaw + PI / 2; A.update(dt, 'ride', 0, { motion: { motion: this.shown('throw', (q) => { stride(this.P, q); }), t, grip: 0.55 } }); this.poise.settle(A, dt);
    }
    else if (now === 'scoop') A.update(dt, 'ride', 0, { motion: { motion: this.shown('scoop', (t) => { play(this.P, 'scoop', t); }), t: -d.coming, grip: 0.4 } }), this.poise.settle(A, dt);
    else {
      const q = this.mover.go, b = this.mover.body; q.x = a.x; q.y = y; q.z = a.z; q.yaw = a.yaw; q.ground = true; q.floor ??= (x, z) => W.surface(x, z).y; q.hands[0] = q.hands[1] = 1;
      const e = this.ball; if (e) { const l = (q.look ??= { yaw: 0, pitch: 0 }); l.yaw = wrap(atan2(a.x - e.x, a.z - e.z) - a.yaw); l.pitch = atan2(e.y - y - 1.6, max(0.5, hypot(e.x - a.x, e.z - a.z))); } else q.look = null;
      if (this.feels && (this.feelsT -= dt) <= 0) { this.mover.play(this.feels, { upper: true, fade: 0.22, out: 0.35 }); this.showing = this.feels.length; this.feels = null; } this.showing = max(0, this.showing - dt); if (d.phase === 'set' && this.showing > 0.3) { this.showing = 0; this.mover.stop(0.25); }
      this.mover.update(dt);
      const s = d.phase === 'play' ? d.play!.spot : null, k = s ? soft(0.7, 0.12, d.coming) : 0, up = s ? clamp(s.up, 0.8, 2.1) : 1.1; // the ball in both hands, or both hands for it
      // On the way somewhere the arms run along; only who stands, or has the ball coming, has both hands in front.
      this.both += (max(k, this.showing > 0.3 ? 0 : 1 - soft(1.0, 2.4, hypot(me.vx, me.vz))) - this.both) * (1 - exp(-9 * dt));
      reach(b, 0, { k: this.both, at: [0.26 + 0.1 * k, mix(1.10, up, k), 0.055], palm: [0.15 * k, 0.2 * k, -1], grip: 0.5 }); reach(b, 1, { k: this.both, at: [0.27 + 0.1 * k, mix(1.08, up - 0.02, k), -0.065], palm: [0.15 * k, 0.2 * k, 1], grip: 0.4 });
      A.update(dt, 'ride', 0, { motion: { motion: this.gait, t: 0, grip: 0.5 } }); this.poise.settle(A, dt);
    }
    this.bats(dt); this.live?.people.update(g.stage.camera.position); this.draw();
  }
  /** Where in the swing the batter is, in seconds from the meeting of bat and ball, and how far they are back in their stance. */
  private bones = { body: new Body(), grip: undefined as [number, number] | undefined };
  private swing(): [t: number, back: number] {
    const d = this.D!, p = d.pitch; if (d.phase === 'wind') return [max(-0.95, d.t - WIND - 0.5), 0];
    if (d.phase === 'pitch') { const c = d.t - d.due(p!); this.swung = p!.go ? (p!.hit ? c : c - clamp(p!.late, -0.2, 0.2)) : c < -0.24 ? c : -0.24 - (c + 0.24) * 0.9; return [clamp(this.swung, -0.95, 0.7), 0]; }
    if ((d.phase === 'play' || d.phase === 'back') && p) { const c = d.phase === 'play' ? d.t : this.swung + d.t; return p.go ? [min(0.7, c), soft(0.85, 1.4, c)] : [max(-0.95, -0.7 - d.t * 0.4), 0]; }
    return [-0.95, 0];
  }
  private bats(dt: number) {
    const d = this.D!, F = d.frame, [b, old] = this.batters, side = d.left ? -1 : 1; if (!b) return;
    // The one before walks off to the others, the next one comes up.
    if (old && !old.hidden) { if (d.phase === 'next' && d.n) { const [u, v] = F.uv(old.x, old.z), U1 = 2.1, V1 = QUEUE + 1.2, l = hypot(U1 - u, V1 - v); if (l < 0.3 || d.t > 1.45) old.hidden = true; else { const q = 2.6 * dt; old.x += (F.ox * (U1 - u) + F.rx * (V1 - v)) / l * q; old.z += (F.oz * (U1 - u) + F.rz * (V1 - v)) / l * q; old.yaw = F.yaw((U1 - u) / l, (V1 - v) / l); old.mode = 'walk'; old.speed = 2.6; old.bones = null; } } else old.hidden = true; }
    const U_ = STAND.u, V = side * (STAND.v * (0.55 + 0.45 * b.scale)), [u, v] = F.uv(b.x, b.z), l = hypot(U_ - u, V - v), comes = d.phase === 'next' && l > 0.05 && d.t > 0.15;
    if (comes) { const q = min(l, (d.t > PAUSE.next - 0.35 ? 9 : 3.1) * dt); b.x += (F.ox * (U_ - u) + F.rx * (V - v)) / l * q; b.z += (F.oz * (U_ - u) + F.rz * (V - v)) / l * q; b.yaw = F.yaw((U_ - u) / l, (V - v) / l); b.mode = 'walk'; b.speed = 3; b.bones = null; this.stick.visible = false; return; }
    if (d.phase === 'over') { b.bones = null; b.mode = 'cheer'; this.stick.visible = false; return; }
    b.x = F.x(U_, V); b.z = F.z(U_, V); b.mode = 'stand'; b.speed = 0; b.yaw = F.yaw(0, -side);
    const [t, back] = this.swing(), p = d.pitch, hit = p && p.go && d.phase !== 'back' ? p : null, q = hit ? d.at(hit, d.due(hit), [0, 0, 0]) : null, K = 1 / b.scale, meet = q ? { x: abs(V - q[2]) * K, y: q[1] * K, z: (d.left ? 1 : -1) * (MEET - U_) * K } : null;
    const S = this.S[0], B = play(S, 'swing', t, { left: d.left, meet: meet && { x: clamp(meet.x, 0.72, 1.35), y: clamp(meet.y, 0.45, 1.25), z: meet.z } }); 
    if (B && back > 0) { const o = [...B.knob, ...B.way]; play(this.S[1], 'swing', -0.95, { left: d.left }); blend(S, this.S[1], back, 0.06); for (let i = 0; i < 3; i++) { B.knob[i] = mix(o[i], B.knob[i], back); B.way[i] = mix(o[i + 3], B.way[i], back); } } // the bat back over the shoulder
    pose(this.bones.body, S.p, 0); this.bones.grip = S.p.grip; b.bones = this.bones;
    if (B) { const a = b.yaw + PI / 2, c = cos(a), n = sin(a), w = (x: number, y: number, z: number): [number, number, number] => [b.x + (x * c + z * n) * b.scale, b.y + y * b.scale, b.z + (-x * n + z * c) * b.scale]; this.stick.visible = true; this.stick.position.set(...w(...B.knob)); tmp.set(B.way[0] * c + B.way[2] * n, B.way[1], -B.way[0] * n + B.way[2] * c).normalize(); this.stick.quaternion.setFromUnitVectors(UP, tmp); this.stick.scale.setScalar(0.92 * b.scale); }
  }

  // ---------------------------------------------------------------- pictures --
  private draw() {
    const { g, signs: S, low: G, white, trail, p } = this, d = this.D!, F = d.frame, cam = g.stage.camera, C = cam.position, px = (2 * Math.tan((cam.fov * D) / 2)) / innerHeight, q = d.pitch; S.clear(); G.clear(); white.visible = true; let big = 1;
    if (d.phase === 'pitch' && q) { const w = d.at(q, d.t, [0, 0, 0]); p.set(F.x(w[0], w[2]), d.y + max(0.05, w[1]), F.z(w[0], w[2])); trail.add(p.x, p.y, p.z, 0.22); big = 1.5; }
    else if (d.phase === 'play' && this.ball) { const b = this.ball; p.set(b.x, b.y, b.z); if (b.state === 'fly') trail.add(p.x, p.y, p.z, 0.5); const y = g.world.surface(b.x, b.z).y, h = max(0, b.y - y); G.put(SHADE, b.x, y + 0.04, b.z, 0.14 + h * 0.03, 0.5 / (1 + h * 0.08)); }
    else if (d.phase === 'back' && q && (!q.go || !q.hit || d.call !== 'foul')) { // it hops off the wall and rolls to the foot
      const k = clamp(d.t / 1.35), e = 1 - (1 - k) ** 1.7, u = 0.06 + (LINE - 0.55) * e, v = q.x * (1 - e) + 0.1 * e, y = g.world.surface(F.x(u, v), F.z(u, v)).y; p.set(F.x(u, v), y + 0.037 + (k < 0.6 ? abs(cos(k * 9.4)) * q.y * (1 - k / 0.6) ** 2 : 0), F.z(u, v)); if (k >= 1) this.hold(p);
    } else if (d.phase === 'over' || d.phase === 'next' || d.phase === 'set' || d.phase === 'wind' || d.phase === 'back') this.hold(p); else white.visible = false;
    if (d.phase === 'wind' && d.t < 0.05) trail.clear();
    white.position.copy(p); white.scale.setScalar(max(0.0365 * big, hypot(p.x - C.x, p.y - C.y, p.z - C.z) * (d.phase === 'play' ? 3.6 : 2.6) * px)); white.rotation.set(this.clock * 14, this.clock * 5, 0);
    trail.color.setRGB(1, 0.72, 0.68); trail.draw(C, 4 * px, 0.03, d.phase === 'pitch' ? (this.first ? 0.3 : 0.6) : d.phase === 'play' && this.ball ? 0.75 : 0, d.phase === 'play' ? 0.35 : 0);
    // A chalk dot where it is meant to go, and the ring that closes on it.
    if (d.phase === 'set' || d.phase === 'wind' || d.phase === 'back' || d.phase === 'next') {
      const x = F.x(0.09, d.spot.x), z = F.z(0.09, d.spot.x), y = d.y + d.spot.y, left = WIND - d.t, w = d.phase === 'wind', now = w && abs(left) < 0.03; S.put(DOT, x, y, z, 0.045, w ? 1 : 0.85, now ? GOLD : PALE);
      if (w) S.put(RING, x, y, z, 0.075 + 0.62 * max(0, left) / WIND + 0.5 * max(0, -left), left < -0.02 ? max(0, 1 + left * 6) : 1, now ? GOLD : PALE);
    }
    const s = d.phase === 'play' ? d.play!.spot : null; if (s && d.coming > -GLOVE && d.coming < 1.4 && this.ball) { const now = abs(d.coming) < GLOVE * 0.7; S.put(RING, s.x, s.y, s.z, 0.2 + 1.1 * max(0, d.coming), 0.95, now ? GOLD : PALE); G.put(LAND, s.x, g.world.surface(s.x, s.z).y + 0.05, s.z, 0.7, 0.5); }
  }
  private hold(o: THREE.Vector3) { const A = this.g.avatar; A.root.updateMatrixWorld(true); return A.hand(0).localToWorld(o.set(0.02, -0.105, -0.045)); }

  private view(dt: number, cam: THREE.PerspectiveCamera) {
    const d = this.D; if (!d) return false;
    const { g, eye, look, first } = this, F = d.frame, st = g.stage, tall = cam.aspect < 0.9, base = (cam.fov * g.settings.fov) / (g.settings.fov + st.zoom), y = d.y, b = d.phase === 'play' ? this.ball : null;
    if (d.phase !== 'play' && this.out) { this.out = false; this.fresh = true; }
    const [back, right, up, v, h, lens] = SEATS[first ? (tall ? 'tallEyes' : 'eyes') : tall ? 'tall' : 'wide']; let fov = lens;
    if (this.out && b) { // from over the windows beside the box: the ball flies over the pitcher, across the arcs
      const s = this.yard.view, k = tall ? soft(0.05, 0.5, d.t) : soft(0.2, 0.9, d.t); to.set(F.x(0.7, s), y + 4.2, F.z(0.7, s)); aim.set(mix(this.at.x, b.x, 0.35 + 0.5 * k), mix(y + 1, max(y + 0.8, b.y), 0.4 + 0.4 * k), mix(this.at.z, b.z, 0.35 + 0.5 * k)); fov = tall ? 66 : 48;
      const c = d.play!.spot; if (tall && c && d.coming > 0) { // an upright screen is narrow: as long as the pitcher can still have it, the lens gives way, and the look follows the ball only as far as they stay in the picture
        const p = atan2(this.at.x - to.x, this.at.z - to.z), w = abs(wrap(atan2(b.x - to.x, b.z - to.z) - p)), turn = wrap(atan2(aim.x - to.x, aim.z - to.z) - p), l = hypot(aim.x - to.x, aim.z - to.z);
        fov = clamp((2 * Math.atan(Math.tan(min(1.2, w / 2 + 0.06)) / cam.aspect)) / D, 66, 84); const most = Math.atan(Math.tan((fov * D) / 2) * cam.aspect) - 0.06, a = p + clamp(turn, -most, most); aim.x = to.x + Math.sin(a) * l; aim.z = to.z + Math.cos(a) * l;
      }
    } else {
      const ahead = first ? 0.9 * soft(0, 0.35, this.thrown) * (1 - soft(1, 1.8, this.thrown)) : 0; to.set(F.x(LINE + back - ahead, right), y + up, F.z(LINE + back - ahead, right)); // the eyes go along with the throw
      aim.set(F.x(0, v), y + h, F.z(0, v));
      if (b) { // one that comes back: pitcher, ball and the place where they meet stay in the picture, whatever the shape of the screen
        const s = d.play!.spot, L: THREE.Vector3[] = [a1.set(b.x, max(y + 0.4, b.y), b.z), ...(first ? [] : [a2.set(this.at.x, y + 0.9, this.at.z)]), ...(s ? [a3.set(s.x, max(y + 0.5, s.y), s.z)] : [])], at = first || !this.fresh ? eye : to;
        for (const q of L) q.sub(at).normalize(); aim.set(0, 0, 0); for (const q of L) aim.add(q); aim.normalize(); let wide = 0, high = 0;
        for (const q of L) { wide = max(wide, abs(wrap(atan2(q.x, q.z) - atan2(aim.x, aim.z)))); high = max(high, abs(Math.asin(q.y) - Math.asin(aim.y))); }
        fov = clamp(max(2 * high / D + 12, 2 * Math.atan(Math.tan(wide + 0.05) / cam.aspect) / D), first ? 40 : 22, tall ? 84 : 66); aim.multiplyScalar(12).add(at);
      }
    }
    const k = this.fresh ? 1 : 1 - exp(-(this.out ? 7 : 6) * dt); eye.lerp(to, k); look.lerp(aim, k); this.fov += (fov - this.fov) * (this.fresh ? 1 : 1 - exp(-6 * dt)); this.fresh = false;
    cam.position.copy(eye); cam.lookAt(look); st.zoom = (g.settings.fov * this.fov) / base - g.settings.fov; st.lens();
    return true;
  }
}
const to = new THREE.Vector3(), aim = new THREE.Vector3(), a1 = new THREE.Vector3(), a2 = new THREE.Vector3(), a3 = new THREE.Vector3(), tmp = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

/** Put it into the game. */
export function schoolyard(g: Game) {
  const spots = YARDS.map((y) => { const F = new Frame(y); return { name: y.name, x: F.x(LINE + 1.2, 0.5), z: F.z(LINE + 1.2, 0.5), look: [y.box[0], y.box[1]] as [number, number] }; });
  g.games.add({ id: 'strikeout', name: 'Strikeout', say: (n) => `${n} ${n === 1 ? 'strikeout' : 'strikeouts'}`, medals: MEDALS, x: spots[0].x, z: spots[0].z, look: spots[0].look, spots });
  const game = new Strikeout(g);
  for (const y of YARDS) {
    const F = new Frame(y);
    g.world.clearing(y.clear.map(([u, v]): [number, number] => [F.x(u, v), F.z(u, v)]), { trees: true, furniture: true, cars: true });
    g.sites.add({ id: `strikeout:${y.id}`, x: F.x(LINE, 0), z: F.z(LINE, 0), r: 130, build: () => game.build(y) });
  }
  g.each.push((dt) => game.each(dt));
  return game;
}
