import * as THREE from 'three';
import type { Motion } from '../../anim/clips';
import { Sketch } from '../../anim/modes';
import { Mover } from '../../anim/mover';
import { B as J, type Body } from '../../anim/rig';
import { head, pose, reach } from '../../anim/solve';
import { audio } from '../../core/audio';
import { chicagoHour } from '../../core/clock';
import { key, type Key } from '../../core/input';
import type { Act, Game } from '../../game/game';
import type { Built } from '../../game/sites';
import { paint } from '../../game/art';
import { EYE } from '../../player/player';
import { U } from '../../render/materials';
import { People, WEAR, folk, type Folk, type Person } from '../../render/people';
import { card, judge } from '../../ui/card';
import { ball as ballShape, bat as batShape, dye, glove, GOLD, PALE, Signs, Trail, Words } from '../baseball/cues';
import { STUFF, tamed } from '../baseball/flight';
import { play } from '../baseball/moves';
import { Radio } from '../baseball/radio';
import { Mood } from '../courts/moods';
import { Poise } from '../courts/rooted';
import { CLOSED } from '../street/closed';
import type { Solids } from '../../world/collision';
import type { Car } from './block';
import { body, KEYS, stride } from './bodies';
import { chart } from './chart';
import './hawk.css';
import { Eye } from './eye';
import { wrap, type Doing } from './legs';
import { PLACES, type Place, type Tip } from './places';
import { bars, corner, heap, neighbours } from './props';
import { BALLS, HEAVE, IDLE, MEDALS, MOST, PACE, Round, type Said } from './round';

/** Ballhawk: home runs come over the wall, and somebody has to be there. The rules are in round.ts, the camera in eye.ts; here is what one sees and hears, and the buttons. */
const { hypot, min, max, abs, atan2, sin, cos, exp, floor, PI } = Math, D = PI / 180;
const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v)), soft = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const REACH = key('Space', 'Space', 'Reach'), RUN = key('KeyW', 'W A S D', 'Run'), LEAVE = key('KeyE', 'E', 'Leave'), VIEW = key('KeyV', 'V', 'View'), THROW = key('Space', 'Space', 'Throw it back'), HOME_ = key('Space', 'Space', 'Throw it home'), KEEP = key('KeyE', 'E', 'Keep it'), AGAIN = key('Space', 'Space', 'Again');
/** Signs, in the order in which they are drawn. */
const SHADE = 0, TARGET = 1, CLOSING = 2, LAMP = 3, SIGNS = ['shade', 'spot', 'spot', 'dot', 'dot'] as const;

/** What the radio knows about whoever comes up. It is always right, but it does not say much. */
const HINT: Record<Tip, readonly string[]> = {
  west: ['A righty up. Pulls everything.', 'Righty. The left fielder takes two steps to the line.', 'A righty who has never hit one to right.'],
  east: ['A lefty up, going the other way today.', 'Lefty. Those tend to drift toward Sheffield.', 'A lefty up. The wind knows what to do.'],
  north: ['A righty up, going the other way today.', 'This one goes up toward Waveland, when it goes.', 'A righty. The center fielder has moved over.'],
  south: ['A lefty up. Pulls everything down the line.', 'Lefty. The first baseman has taken two steps back.', 'A lefty. Addison Street may want to look up.'],
  deep: ['A big one coming up. The neighbors have been warned.', 'This one hits them a long way. Back up a little.', 'Somebody up the block should move their car.'],
  short: ['High ones, from this one. High, not far.', 'This one hits them straight up. Stay close.', 'They just clear the wall, usually. Usually is enough.'],
};
/** In the park the bench knows, and it says so. */
const BENCH: Record<Tip, readonly string[]> = {
  west: ['Pulls everything toward the Drive, this one.', 'Watch the left side. Your left. No, the other one.'], east: ['This one hits toward the lake.', 'Late swing, always. Go toward the water.'], north: ['Up the middle, usually.'], south: ['Up the middle, usually.'],
  deep: ['Back up. This one eats well.', 'Way back. No, farther. There.'], short: ['Come in a little. More. There.', 'Small swing, this one. Come in.'],
};
const ANY = ['Somebody new at the plate.', 'Next one up. Look alive.', 'That one has never missed. That one has never hit it far, either.'], THIRD = ['Runner on third.', 'Runner on third. If you have it, throw it home.'];
const PLAIN = ['Next one up.', 'Here comes another one.', 'Somebody is on deck. Now somebody is up.'], THEIRS = ['Visitors.', 'For the visitors.', 'That’s the visitors.'];
/** Words for how one got it. */
const SAY = { fly: 'On the fly', hop: 'After one hop', pick: 'Picked up' } as const, HOW: Partial<Record<Doing, string>> = { dive: 'Flat out', leap: 'Off the ground', stretch: 'At full stretch', fish: 'From under a car' };

interface Corner { place: Place; people: People; mates: Person[]; rail: Person[]; bars: THREE.Mesh; glove: THREE.Object3D; root: THREE.Object3D; heap: THREE.Mesh | null; cars: Solids | null }
export class Hawk {
  private act: Act; on = false; private R: Round | null = null; private place: Place = PLACES[0];
  /** The corners that are built just now, by place. */
  private all = new Map<Place, Corner>();
  private get live() { return this.all.get(this.place) ?? null; }
  private group = new THREE.Group(); private balls = { hard: ballShape(), big: ballShape('big') }; private white = this.balls.hard; private r = STUFF.hard.r; private stick = batShape(); private trail = new Trail(150); private signs = new Signs(SIGNS); /** Seen through trees. */ private hoop = new Signs(['dot', 'ring']); private words: Words; private radio: Radio; private glare = sunburst(); private mitt = mitten();
  private eye: Eye; private first = false; private foot: 'first' | 'third' = 'third';
  private S = new Sketch(); private was: Doing | 'heave' | '' = 'run';
  private pressed = { t: -1e9 }; private last = { yaw: 0, pitch: 0 }; private clock = 0; private hush = 0; private over = 0; private seen = false; private glint = { from: 9, till: 9 };
  private alarm: { car: Car; t: number; next: number } | null = null; private rounds = 0; private roof: Car | null = null;
  /** Where the ball is drawn: the glove takes it over at the moment of the catch. */
  private at = new THREE.Vector3(); private ago = 0;

  constructor(private g: Game) {
    this.eye = new Eye(PI); this.words = new Words(g, 3); this.radio = new Radio(g);
    this.group.add(this.balls.hard, this.balls.big, this.stick, this.trail.mesh, this.signs.mesh, this.hoop.mesh, this.glare); (this.hoop.mesh.material as THREE.Material).depthTest = false; this.group.visible = false; this.group.name = 'hawk';
    this.mover.onstep = (foot, force, x, z) => { const T = g.garage.tread, m = this.R?.me; if (this.on && m) { T.on = true; T.step(foot, force, x, z, m.y + 0.6, m.yaw); } }; // sound, dust and prints by the ground
    for (const m of [this.balls.hard, this.balls.big, this.stick]) m.frustumCulled = m.receiveShadow = m.castShadow = m.visible = false; // its shadow is a sign
    g.stage.scene.add(this.group);
    this.act = { title: 'Ballhawk', game: 'hawk', keys: [], why: 'Finish the round first, or leave it with E', update: (dt) => this.update(dt), view: (dt, cam) => this.view(dt, cam), pose: (dt) => this.pose(dt), cancel: () => this.clean() };
    const note = () => { this.pressed.t = performance.now(); };
    addEventListener('keydown', (e) => { if (!e.repeat && (e.code === 'Space' || e.code === 'Enter')) note(); }, true); addEventListener('pointerdown', note, true);
  }
  /** For tests. */
  peek() { return { round: this.R, on: this.on, eye: this.eye, seen: this.seen, place: this.place, live: this.live, alarm: this.alarm, ball: this.at, first: this.first }; }

  // -------------------------------------------------------------- the corner --
  build(p: Place): Built {
    const { g } = this, w = g.world, B = corner(w, p), people = new People(p.rail.length + p.mates.length + 2, 190, 62), sheet = bars(w, p), own = neighbours(w, p), mitt = mitten(), [x, z, yaw] = p.chair;
    mitt.visible = !p.park; mitt.position.set(0.02, 0.50, 0.02); mitt.rotation.set(1.35, 0.5, 0.2);
    // The regulars stand about by the chair until something happens. One has a grey beard's worth of patience, both have a cap.
    const cold = this.cold, wear = (i: number): Folk => ({ skin: [0xe3ad88, 0x9a6038][i], hair: [0xa9a7a3, 0x2c1f18][i], top: [0x5a6b86, 0x8a6f58][i], low: [0x55606a, 0x6b5b4b][i], accent: [0x33486b, 0x4a5a44][i], wear: WEAR.cap | (cold ? WEAR.coat : i ? WEAR.vest : 0) });
    const mates = p.mates.map((_, i) => { const a = yaw + (i ? -0.9 : 0.95), X = x - sin(a) * 1.5, Z = z - cos(a) * 1.5; return people.add({ x: X, z: Z, y: w.surface(X, Z).y, yaw: atan2(X - x + (i ? 0.6 : -0.6), Z - z), mode: 'stand', scale: [0.97, 1.03][i], phase: 0.17 + i * 0.4, folk: wear(i), holds: p.park ? undefined : [null, mitten()] }); });
    g.stage.scene.add(people.root); people.root.name = 'hawk people';
    const root = B.group(mitt); root.children[1].castShadow = false; // the webbing of the chair
    if (own) { own.mesh.position.copy(sheet.position).negate(); sheet.add(own.mesh); } // they come and go with the sawhorses
    sheet.position.sub(root.position); sheet.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), -root.rotation.y); sheet.rotation.y = -root.rotation.y; root.add(sheet);
    this.all.set(p, { place: p, people, mates, rail: [], bars: sheet, glove: mitt, root, heap: null, cars: own?.solids ?? null });
    return { root, solids: B.solids, floors: B.floors, dispose: () => { if (this.on && this.place === p) this.leave(); people.dispose(); people.root.removeFromParent(); for (const m of mates) m.holds?.[1]?.removeFromParent(); this.all.delete(p); } };
  }
  private get cold() { return U.uSnow.value > 0.05 || U.uLeaf.value < 0.25; }

  /** Every frame, wherever one is. */
  each(dt: number) {
    const { g } = this, P = g.player; let near = 0;
    if (this.on) this.words.update(dt);
    for (const live of this.all.values()) {
      const [x, z] = live.place.chair, d = hypot(P.x - x, P.z - z);
      if (!this.on) {
        if (!g.act && g.garage.walking && !P.swimming && d < 2.4 && abs(P.y - live.root.position.y) < 1.2 && g.claims.free(live.place.claim ?? live.place.id, 'hawk')) g.prompts.offer({ label: live.place.park ? 'Play center field' : 'Pick up the glove', dist: d * 0.7, act: () => this.start(live.place) });
        for (const m of live.mates) { m.look = d < 7 ? { x: P.x, y: P.y + 1.55, z: P.z } : null; const ax = m.x - P.x, az = m.z - P.z, l = hypot(ax, az); if (l < 0.62 && l > 0.01) { m.x += (ax / l) * (0.62 - l); m.z += (az / l) * (0.62 - l); } }
        near = max(near, audio.near(x, z, 14));
      }
      if (dt > 0) { const c = g.stage.camera.position; for (const m of live.mates) m.simple = hypot(m.x - c.x, m.z - c.z) > 22; live.people.update(c); }
    }
    if (!this.on && near) this.radio.update(dt, 0.5 * near);
  }

  // --------------------------------------------------------------- the round --
  start(p: Place) {
    const { g } = this, P = g.player, how = g.store.data.counts['how:hawk'] ?? 0;
    if (!g.claims.take(p.claim ?? p.id, 'hawk')) return; // the street is busy with something else
    g.garage.forget(); // no bicycle in the street
    this.place = p; this.on = true; this.foot = g.store.data.camera.foot; this.first = false; this.rounds = 0; this.clock = 0;
    this.white.visible = false; this.white = this.balls[p.park ? 'big' : 'hard']; this.r = STUFF[p.park ? 'big' : 'hard'].r; this.stick.visible = !!p.park;
    this.group.visible = true; if (!p.park) g.avatar.hand(1).add(this.mitt); this.live!.glove.visible = false; this.team(true);
    this.eye.begin(p.start[2]); P.autoRun = false;
    if (this.live?.cars) g.world.collision.add(this.live.cars);
    this.deal();
    if (how < 3) {
      g.store.data.counts['how:hawk'] = how + 1; g.store.touch();
      g.hud.say(how === 0 ? g.hud.how('Get under the ring before it closes. Space reaches farther.', 'Get under the ring before it closes. Reach stretches farther.') : how === 1 ? (p.park ? 'You can see the bat. Go when it swings, not when the ring comes.' : 'The people up at the rail see it first. Go where they run.') : p.park ? 'Listen to the bench. It has seen all of them before.' : 'Listen to the radio. It knows who is up, and it’s never wrong.', 6);
    }
    if (p.park && !g.store.data.counts['how:bare']) { g.store.data.counts['how:bare'] = 1; g.store.touch(); g.hud.say('No gloves here. Nobody has ever had one.', 5); }
    g.act = this.act;
  }
  private deal() {
    const { g, place: p, live } = this;
    card(g).close(); this.over = 0; this.alarm = null; this.hush = 0; this.seen = false; this.was = 'run'; this.up = 0; this.mover.reset();
    CLOSED.box = p.shut; live!.bars.visible = true; document.body.classList.add('hawking');
    this.R = new Round(g.world, p, tamed(g.stage.conditions.wind)); this.R.say = (e) => this.heard(e);
    if (this.rounds++) { this.eye.begin(p.start[2]); this.R.T = -2.4; }
    this.pile(0); this.trail.clear(); this.stand();
    // Six people at the rail over the street, their backs to it.
    for (const q of live!.rail) live!.people.remove(q);
    const rnd = Math.random, F = this.R.face, a = p.rail[0] ?? [0, 0, 0], b = p.rail[p.rail.length - 1] ?? a, l = hypot(b[0] - a[0], b[2] - a[2]) || 1; this.way = [a[0], a[2], (b[0] - a[0]) / l, (b[2] - a[2]) / l, l];
    live!.rail = p.rail.map(([x, y, z], i) => { const o = 0.8 * (rnd() - 0.5); return live!.people.add({ x: x + this.way[2] * o + F.fx * 0.3, y, z: z + this.way[3] * o + F.fz * 0.3, yaw: p.start[2] + 0.5 * (rnd() - 0.5), mode: 'stand', simple: true, scale: 0.95 + 0.1 * rnd(), phase: rnd(), folk: { ...folk(rnd, { fan: true, cold: this.cold }), ...(this.cold ? {} : { top: [0xe9e4d6, 0xc94a3f, 0xe9e4d6, 0xe3c46a, 0xc94a3f, 0xe9e4d6][i] }) } }); });
    this.runs.fill(0); this.back.fill(0.3); this.errs = p.rail.map(() => { const a = rnd() * 2 * PI, r = 3.6 * Math.sqrt(rnd()); return [cos(a) * r, sin(a) * r]; });
  }
  /** The rail: where it begins, which way it runs, how long it is; and how far back from it each of them stands. */
  private way = [0, 0, 1, 0, 1]; private back = new Float32Array(8);
  private errs: number[][] = [];
  private stand() { const P = this.g.player, m = this.R!.me; P.x = m.x; P.z = m.z; P.y = m.y; P.vx = P.vz = P.vy = 0; P.grounded = true; P.eyeY = P.y + EYE; P.yaw = this.last.yaw = this.eye.yaw; P.pitch = this.last.pitch = 0; }

  private leave() { if (this.g.act === this.act) this.g.act = null; this.clean(); }
  /** Everything back as it was, whenever it ends. */
  private clean() {
    if (!this.on) return;
    const { g, live } = this, P = g.player, m = this.R!.me, st = g.stage;
    g.games.keep('hawk', this.R!.points);
    this.on = false; CLOSED.box = null; g.claims.give(this.place.claim ?? this.place.id, 'hawk'); card(g).close(); document.body.classList.remove('hawking');
    this.mitt.removeFromParent(); this.team(false); this.group.visible = false; this.trail.clear(); this.signs.clear(); this.hoop.clear(); this.words.clear();
    if (live?.cars) g.world.collision.remove(live.cars);
    if (live) { live.bars.visible = false; live.glove.visible = !live.place.park; this.pile(0); for (const q of live.rail) live.people.remove(q); live.rail = []; const [x, z, yaw] = live.place.chair; live.mates.forEach((q, i) => { const a = yaw + (i ? -0.9 : 0.95); q.x = x - sin(a) * 1.5; q.z = z - cos(a) * 1.5; q.y = g.world.surface(q.x, q.z).y; q.mode = 'stand'; q.speed = 0; q.pose = null; q.yaw = atan2(q.x - x, q.z - z); q.look = null; }); }
    g.avatar.part('head').visible = true; g.avatar.change(0.2);
    st.zoom = 0; st.lens(); g.rig.cut(); g.store.data.camera.foot = this.foot;
    const s = g.openSpot(m.x, m.z); P.place(s && hypot(s[0] - m.x, s[1] - m.z) < 4 ? s[0] : m.x, s && hypot(s[0] - m.x, s[1] - m.z) < 4 ? s[1] : m.z, this.eye.yaw); P.pitch = 0; P.autoRun = false;
    this.R = null;
  }

  private update(raw: number) {
    const { g } = this, I = g.input, R = this.R!, P = g.player, throwing = R.phase === 'throw' && R.wind < 0 && !R.flung;
    let keep = false;
    if (I.hit('KeyE')) { I.eat('KeyE'); if (throwing) keep = true; else { this.leave(); return; } }
    if (I.hit('KeyV')) { this.first = !this.first; g.store.data.camera.foot = this.foot; this.eye.cut(); }
    if (raw <= 0) return;
    this.clock += raw;
    for (let k = R.next.length ? 1 : 6; k > 0; k--) R.prepare(3); // a slice in every frame, long before anybody hits it, and more of them when none is ready
    // The mouse has turned the player: here it turns the picture for a while.
    this.eye.turn(wrap(P.yaw - this.last.yaw), P.pitch - this.last.pitch, raw);
    const go = I.hit('Space') || I.hit('Mouse0') || I.hit('Enter'), hold = I.held('Space') || I.held('Enter');
    if (go) { I.eat('Space'); I.eat('Mouse0'); I.eat('Enter'); }
    if (R.phase === 'over') { this.over += raw; if (go && this.over > 0.9) { this.deal(); return; } R.step(raw, IDLE); this.stay(); this.keys(); return; }
    const [f, r0] = I.move(), r = clamp(r0 + (I.held('ArrowRight') ? 1 : 0) - (I.held('ArrowLeft') ? 1 : 0), -1, 1), a = this.eye.yaw + this.eye.off, w = { ...IDLE, x: -sin(a) * f + cos(a) * r, z: -cos(a) * f - sin(a) * r, hold, keep };
    // Half a frame ago is the best guess for a controller, which is only read once a frame.
    this.ago = I.padded ? raw / 2 : clamp((performance.now() - this.pressed.t) / 1000, 0, raw);
    if (R.wind >= 0 && !hold && I.slipped('Space')) R.wind = -1; // taken away, not let go
    const n = max(1, Math.ceil(raw * 55)); R.view = this.eye.yaw;
    for (let i = 0; i < n && this.R === R; i++) { R.step(raw / n, { ...w, press: go && !i, ago: go && !i ? this.ago : 0, keep: keep && !i }); }
    this.stay(); this.sounds(raw); this.keys();
  }
  private stay() { const P = this.g.player, m = this.R!.me; P.x = m.x; P.z = m.z; P.y = m.y; P.vx = P.vy = P.vz = 0; P.grounded = true; P.eyeY = P.y + EYE; P.yaw = this.last.yaw = this.eye.yaw; P.pitch = this.last.pitch = 0; }
  private keys() {
    const R = this.R!, t = this.g.hud.touch, over = R.phase === 'over', K: Key[] = over ? [AGAIN, LEAVE] : R.phase === 'throw' && !R.flung ? (this.place.park ? [HOME_, KEEP] : [THROW, KEEP]) : t ? [REACH, LEAVE, VIEW] : [REACH, RUN, LEAVE, VIEW];
    this.act.keys = K;
    const p = `${R.points} ${R.points === 1 ? 'point' : 'points'}`, i = max(1, min(BALLS, R.n + (R.phase === 'lull' || R.hit?.dud ? 1 : 0)));
    this.act.note = over ? p : t ? `${i} of ${BALLS}, ${p}` : `Inning ${i} of ${BALLS}, ${p}`;
  }

  // ---------------------------------------------------------- what one hears --
  private heard(e: Said) {
    const { g } = this, R = this.R!, b = R.ball, me = R.me, near = b ? audio.near(b.x, b.z, 70) : 0, h = R.hit;
    switch (e) {
      case 'lull': if (R.phase === 'lull') this.announce(); break;
      case 'crack': {
        this.trail.clear(); this.seen = false; this.glint = this.sun(); this.roof = null;
        if (this.place.park) { audio.hiss(520, 0.9, 0.42, 0.07, 0.15, 0.001); audio.tone(196, 0.24, 0.10, 'triangle', 0.15, 0.001, 118); audio.tone(96, 0.2, 0.14, 'sine', 0.15, 0.001, 60); break; }
        // From the plate it takes 0.4 seconds, and arrives without its edge.
        audio.hiss(950, 1.1, 0.34, 0.06, 0.4, 0.001); audio.tone(430, 0.16, 0.07, 'triangle', 0.4, 0.001, 270);
        const loud = 1 - 0.35 * U.uSnow.value;
        audio.hiss(860, 0.45, 0.30 * loud, h!.dud ? 0.35 : 2.2, 0.55, 1.2); audio.hiss(1500, 0.7, 0.12 * loud, h!.dud ? 0.3 : 1.8, 0.6, 1.25);
        if (h!.dud) audio.hiss(500, 0.7, 0.26, 1.0, 1.8, 0.2, 'bandpass', 300); else if (h!.visitors) audio.hiss(420, 0.7, 0.24, 1.3, 1.5, 0.3, 'bandpass', 260);
        break;
      }
      case 'hop': { const v = min(1, abs(b!.vy) / 11); audio.hiss(310, 0.8, 0.5 * near * (0.3 + v), 0.05, 0, 0.001); audio.tone(170, 0.2 * near * v, 0.06, 'sine', 0, 0.001, 110); if (v > 0.25) g.fx.burst(b!.x, b!.y, b!.z, U.uSnow.value > 0.3 ? 12 : 5, 1.6 * v + 0.4, { size: 0.09, life: 0.5, color: U.uSnow.value > 0.3 ? 0xf4f7fa : 0xb8b0a2, alpha: 0.55, fall: 5 }); break; }
      case 'roof': {
        const c = R.block.carAt(b!.x, b!.z); audio.hiss(150, 0.9, 0.75 * near, 0.18, 0, 0.001); audio.tone(118, 0.42 * near, 0.34, 'triangle', 0, 0.001, 86);
        if (c && this.roof !== c) { this.roof = c; this.alarm = { car: c, t: 3.4, next: 0.25 }; this.radio.line('A car alarm has an opinion.'); }
        break;
      }
      case 'side': audio.hiss(210, 0.9, 0.5 * near, 0.12, 0, 0.001); audio.tone(150, 0.2 * near, 0.16, 'triangle', 0, 0.001, 100); break;
      case 'wall': audio.hiss(1050, 1.3, 0.4 * near, 0.045, 0, 0.001); audio.tone(260, 0.12 * near, 0.05, 'triangle', 0, 0.001); break;
      case 'pole': for (const f of [410, 1130, 1870]) audio.tone(f, 0.12 * near, 0.7, 'triangle', 0, 0.001); break;
      case 'leaves': audio.hiss(3200, 0.5, 0.34 * near, 0.55, 0, 0.03); audio.hiss(1700, 0.5, 0.2 * near, 0.4, 0.05, 0.05); g.fx.burst(b!.x, b!.y, b!.z, 9, 1.6, { size: 0.13, life: 1.5, color: [0x6f9a4a, 0x8ab05a, 0x587f3c], alpha: 0.9, fall: 2.2, up: 0.4 }); break;
      case 'under': this.words.at(1, 'Under a car', b!.x, b!.y + 1.9, b!.z, 1.6, 24); break;
      case 'early': this.words.at(0, 'Too early', me.x, me.y + 2.15, me.z, 0.9, 24); audio.hiss(420, 0.9, 0.5, 0.05); break;
      case 'miss': this.words.at(0, R.tried_ > 2.3 ? 'Out of reach' : 'Missed it', me.x, me.y + 2.1, me.z, 0.9, 24); break;
      case 'vault': audio.hiss(240, 0.8, 0.3, 0.09, 0.1); audio.tone(130, 0.12, 0.12, 'triangle', 0.1, 0.002, 100); audio.hiss(900, 0.6, 0.12, 0.2, 0.05, 0.08); break;
      case 'dive': audio.hiss(700, 0.5, 0.2, 0.25, 0, 0.05); audio.hiss(170, 0.8, 0.45, 0.18, 0.36, 0.01); break;
      case 'caught': {
        const q = R.got!, how = HOW[q.by]; audio.hiss(560, 0.9, 0.7, 0.045, 0, 0.001); audio.hiss(240, 0.8, 0.4, 0.07, 0, 0.001);
        this.words.on(0, `${how && q.how !== 'pick' ? how : q.by === 'fish' ? how : SAY[q.how]}, ${q.points}`, 0.5, g.hud.touch && innerWidth < innerHeight ? 0.2 : 0.74, PACE.mine, q.how === 'fly' ? 40 : 32);
        if (this.place.park) audio.tone(140, 0.3, 0.07, 'sine', 0, 0.001, 90); // a melon in bare hands
        if (q.how === 'fly') audio.play('cheer', this.place.park ? 0.12 : 0.3); if (g.hud.touch) navigator.vibrate?.(q.how === 'fly' ? 30 : 12);
        if (!h!.visitors) this.pile(R.marks.filter((m) => m.points && !m.visitors).length); this.trail.clear(); break;
      }
      case 'mate': this.words.at(0, 'Somebody else has it', b!.x, b!.y + 0.9, b!.z, 1.1, 24); audio.hiss(560, 0.9, 0.5 * near, 0.045, 0, 0.001); this.trail.clear(); this.sorry(); break;
      case 'lost': this.words.at(0, 'Gone', b!.x, b!.y + 1.2, b!.z, 1.1, 24); this.trail.clear(); this.sorry(); break;
      case 'chant': this.words.clear(0); if ((g.store.data.counts['how:back'] ?? 0) < 2) { g.store.data.counts['how:back'] = (g.store.data.counts['how:back'] ?? 0) + 1; g.store.touch(); const who = this.place.park ? 'Runner on third.' : 'It’s the visitors\'.'; g.hud.say(g.hud.how(`${who} Hold Space, let go when the ring closes.`, `${who} Hold the button, let go when the ring closes.`), 5); } break;
      case 'thrown': case 'short': audio.hiss(620, 0.6, 0.16, 0.16, 0, 0.04, 'bandpass', 1400); break;
      case 'back': if (this.place.park) { audio.hiss(560, 0.9, 0.3, 0.05); audio.play('cheer', 0.25); audio.play('clap', 0.3); this.words.on(0, 'Out at home, 2', 0.5, 0.32, 1.2, 36); break; }
        audio.play('cheer', 1); audio.play('cheer', 0.7); this.words.on(0, 'Thrown back, 2', 0.5, 0.32, 1.2, 36); if (!g.quests.has('sender')) g.quests.complete('sender'); break;
      case 'kept': this.hush = 2.6; break;
      case 'over9': this.finish(); break;
    }
  }
  /** A line about who comes up, so that one can already go where it may come down. */
  private announce() {
    const h = this.R!.next[0]; if (!h) return;
    const park = !!this.place.park, pick = (L: readonly string[]) => L[floor(Math.random() * L.length)], t = h.tip ? pick((park ? BENCH : HINT)[h.tip]) : pick(park ? ANY : PLAIN), first = this.R!.n === 0;
    if (first || h.visitors || h.tip || Math.random() < 0.4) this.g.hud.line(park ? 'Bench' : 'Radio', h.visitors ? `${pick(park ? THIRD : THEIRS)} ${h.tip ? t : ''}`.trim() : t, 3.4);
  }
  private sounds(dt: number) {
    const R = this.R!, T = R.T; this.hush = max(0, this.hush - dt);
    if (this.place.park) this.radio.update(dt, 0.2 * audio.near(this.place.chair[0], this.place.chair[1], 30)); // another game, somewhere
    else this.radio.update(dt, this.hush ? 0 : 0.42, R.phase === 'air' && T > 0.4 && T < 3.4 ? 1 : R.phase === 'throw' ? 0.6 : 0);
    // Throw it back: they clap in time and mean it.
    if (R.phase === 'throw' && !R.flung && !this.hush && !this.place.park) { this.beat -= dt; if (this.beat < 0) { this.beat = 0.46; this.bars_ = (this.bars_ + 1) % 4; if (this.bars_ < 3) { audio.hiss(1300, 0.8, 0.20, 0.06, 0, 0.002); audio.hiss(520, 0.6, 0.16, 0.2, 0, 0.02); } } }
    const A = this.alarm; if (A) { A.t -= dt; A.next -= dt; if (A.next < 0) { A.next = 0.42; const n = 0.05 * audio.near(A.car.x, A.car.z, 60); audio.tone(620, n, 0.17, 'square', 0, 0.01, 790); audio.tone(790, n, 0.17, 'square', 0.2, 0.01, 620); } if (A.t < 0) this.alarm = null; }
  }
  private beat = 0; private bars_ = 0;
  /** On a clear day the sun swallows it for a moment, unless one has sunglasses. */
  private sun() {
    const C = this.g.stage.conditions, h = chicagoHour(C.time), s = this.R!.hit!.spot;
    if (this.R!.hit!.dud || h < 10 || h >= 15 || C.cloud > 0.35 || C.rain > 0.05 || C.snow > 0.05 || this.g.store.data.look.glasses === 'shades' || Math.random() < 0.35) return { from: 9, till: 9 };
    const from = s.t - 2.5 + 0.9 * Math.random(); return { from, till: from + 0.4 };
  }
  private pile(n: number) { const L = this.live; if (!L) return; if (L.heap) { L.heap.removeFromParent(); L.heap.geometry.dispose(); } L.heap = heap(n); if (L.heap) L.root.add(L.heap); }

  private finish() {
    const { g } = this, R = this.R!, n = (h: string) => R.marks.filter((m) => m.how === h).length, back = R.marks.filter((m) => m.back).length;
    this.over = 0; document.body.classList.remove('hawking'); // what is said now belongs below the titles
    const j = judge(g, 'hawk', R.points);
    card(g).show({ title: 'Ballhawk', big: String(R.points), unit: `of ${MOST}`, ...j, art: chart(g.world, this.place, R.marks), facts: [['On the fly', String(n('fly'))], ['After a hop, or picked up', String(n('hop') + n('pick'))], [this.place.park ? 'Out at home' : 'Thrown back', `${back} of 2`]] }, 600);
    if (n('fly') >= 5 && !this.place.park && !g.quests.has('glovework')) g.quests.complete('glovework');
  }

  // --------------------------------------------------------------- the figure --
  private pose(dt: number) {
    const { g, S } = this, R = this.R!, A = g.avatar, me = R.me;
    A.root.visible = true; A.root.position.set(me.x, me.y, me.z); A.root.rotation.set(0, me.yaw + PI / 2, 0);
    const flung = R.flung, heave = R.phase === 'throw' && (R.wind >= 0 || (flung && flung.t < HEAVE.done)), what: Hawk['was'] = heave ? 'heave' : me.doing === 'catch' ? 'run' : me.doing;
    if (what !== this.was) { if (what === 'run') this.mover.adopt(A.body); this.was = what; }
    if (what === 'run') {
      const has = R.phase === 'mine' || R.phase === 'throw' ? R.phase : ''; // the hands go from one thing to the next instead of being there at once, and down when the ball is gone
      if (has !== this.had) { A.change(has === 'mine' ? 0.12 : 0.34); if (!has) this.up = 0; this.had = has; }
      this.go(dt); this.arms(dt); // real steps below, and the arms on top of them
      A.update(dt, 'ride', 0, { motion: { motion: this.gait, t: 0, grip: 0.3 } }); this.poise.settle(A, dt);
    } else {
      const t = what === 'heave' ? (flung ? flung.t : R.wind - HEAVE.wind) : me.t;
      if (what === 'heave') { const o = (R.ahead = stride(S, max(-0.95, t))); A.root.position.x -= sin(me.yaw) * o; A.root.position.z -= cos(me.yaw) * o; } // the long step ahead
      A.update(dt, 'ride', 0, { motion: { motion: (this.does[what] ??= shown(S, what as Exclude<Doing, 'run'> | 'heave')), t, grip: 0.45 } }); this.poise.settle(A, dt); // the figure finds its way into it by itself
      this.up = 0;
    }
    A.part('head').visible = !this.first;
    this.people(dt); this.draw();
  }

  /** The ball is somebody else's. Another way to take it each time, and not at all while one still runs or lies in the grass. */
  private readonly mood = new Mood();
  private sorry() { const m = this.R!.me; if (m.doing === 'run' && hypot(m.vx, m.vz) < 3.5) this.mover.play(this.mood.next(false), { upper: true, fade: 0.25, out: 0.35 }); }
  /** Hands and feet of whoever is not run by the engine. */
  private readonly poise = new Poise(1.4);
  /** The walking engine: it hears where the figure is and how fast it goes, and makes the steps. */
  private mover = new Mover(11);
  private gait: Motion = { length: 1, loop: true, sample: (_, b) => { b.hips.set(this.mover.body.hips); b.q.set(this.mover.body.q); } };
  private go(dt: number) {
    const R = this.R!, m = R.me, q = this.mover.go, W = this.g.world, b = R.ball && (R.phase === 'air' || R.phase === 'loose') && !R.hit!.dud ? R.ball : null;
    q.x = m.x; q.y = m.y; q.z = m.z; q.yaw = m.yaw; q.vx = m.vx; q.vz = m.vz; q.vy = 0; q.ground = true; q.floor ??= (x, z) => W.floor(x, z, this.R ? this.R.me.y + 0.6 : 1e3).y;
    if (!b) q.look = null; else { const l = (q.look ??= { yaw: 0, pitch: 0 }); l.yaw = wrap(atan2(m.x - b.x, m.z - b.z) - m.yaw); l.pitch = atan2(b.y - m.y - 1.6, max(0.5, hypot(b.x - m.x, b.z - m.z))); }
    q.hands[1] = this.up; this.mover.update(dt);
  }
  private does: Record<string, Motion> = {};
  /** How far the glove is up, 0 to 1, and what the hands had to do with the ball. */
  private up = 0; private had = '';
  private arms(dt: number) {
    const R = this.R!, m = R.me, b = this.mover.body, left = R.left, caught = R.phase === 'mine' || R.phase === 'throw', t = R.since;
    const want = caught ? 1 : (R.phase === 'air' || (R.phase === 'loose' && R.grab)) && !R.hit!.dud ? soft(0.8, 0.28, left) : 0;
    this.up = want >= this.up ? want : max(want, this.up - 3.2 * dt); // down again it takes its time
    if (this.up < 0.01) return;
    const glove_ = (x: number, y: number, z: number, k: number, grip = 0.1) => reach(b, 1, { at: [x, y, z], palm: [0.75, 0.45, 0.35], bend: [0.3, -1, -0.55], grip, k }), other = (x: number, y: number, z: number, k: number, grip = 0.2) => reach(b, 0, { at: [x, y, z], palm: [0.2, 0.1, -1], bend: [0.1, -1, 0.6], grip, k });
    const bare = !!this.place.park;
    if (!caught) { // up to where it will be, and at the very end exactly there
      const s = R.grab?.spot ?? m, f = -(s.x - m.x) * sin(m.yaw) - (s.z - m.z) * cos(m.yaw), r = (s.x - m.x) * cos(m.yaw) - (s.z - m.z) * sin(m.yaw), k = m.doing === 'catch' && R.grab ? soft(0.35, 0.08, left) : 0;
      if (this.first) {
        const B = R.ball, [nx, ny] = [b.p[J.neck * 3], b.p[J.neck * 3 + 1]], e = B ? clamp(atan2(B.y - m.y - 1.65, hypot(B.x - m.x, B.z - m.z)), -0.2, 1.35) : 0.8, q = soft(0.24, 0.03, left), u = this.up;
        glove_(0.46 + (nx + 0.13 + 0.40 * cos(e) - 0.46) * q, 1.24 + 0.42 * u + (ny + 0.17 + 0.40 * sin(e) - 1.66) * q, -0.30 + 0.25 * q, u); other(0.40, 1.06 + 0.26 * u, 0.26, 0.85 * u); return;
      }
      const X = 0.27 + (clamp(f, -0.2, 0.45) - 0.27) * k, Y = 1.60 + 0.2 * this.up, Z = -0.08 + (clamp(r, -0.4, 0.25) + 0.08) * k;
      if (bare) { glove_(X, Y, Z - 0.05, this.up); reach(b, 0, { at: [X, Y, Z + 0.17], palm: [0.75, 0.45, -0.35], grip: 0.1, k: this.up }); return; } // nobody catches a melon with one hand
      glove_(X, Y, Z, this.up); other(0.40, 1.24 + 0.24 * this.up, 0.22, 0.85 * this.up); return; // the other hand beside it, clear of the face
    }
    if (R.phase === 'throw' || (this.first && R.phase === 'mine')) { const e = this.first && R.phase === 'mine' ? 1 : 0; glove_(0.26 + 0.18 * e, 1.12 + 0.12 * e, -0.08 + 0.04 * e, 1, 0.6); other(0.27 + 0.17 * e, 1.14 + 0.13 * e, 0.05 + 0.03 * e, 1, 0.6); return; }
    // In to the chest, a look into it, then up with the ball for everybody to see.
    const k = soft(0, 0.24, t), h = soft(0.36, 0.78, t), out = sin(PI * h); // the hand goes up in front of the shoulder, not through the face glove_(0.26 - 0.04 * h, 1.78 - 0.62 * k - 0.08 * h, -0.06 - 0.14 * h, 1, 0.5);
    other(0.27 - 0.17 * h + 0.22 * out, 1.60 - 0.42 * k + 0.78 * h, 0.10 + 0.15 * h + 0.12 * out, 1, 0.6); head(b, -0.25 * h, 0.4 * k - 0.8 * h);
  }

  /** The regulars, and the six at the rail. */
  private people(dt: number) {
    const L = this.live, R = this.R!; if (!L) return;
    R.mates.forEach((m, i) => {
      const q = L.mates[i], v = m.speed; q.x = m.x; q.y = m.y; q.z = m.z; q.yaw = m.yaw; q.speed = v; q.mode = v > 0.35 ? 'walk' : 'stand';
      // Arms and trunk only: whoever catches it on the run runs on.
      q.over = m.does === 'catch' ? (m.since < 0.8 ? this.grabs[i] : null) : m.does === 'tip' && m.since < 1.3 ? this.tips[i] : null;
      q.look = R.ball && R.phase !== 'mine' ? R.ball : { x: R.me.x, y: R.me.y + 1.5, z: R.me.z };
    });
    // Who stands left of whom at the rail stays so: nobody has to get past anybody.
    const rank = this.place.rail.map((a) => this.place.rail.reduce((n, b) => n + ((b[0] - this.way[0]) * this.way[2] + (b[2] - this.way[1]) * this.way[3] < (a[0] - this.way[0]) * this.way[2] + (a[2] - this.way[1]) * this.way[3] ? 1 : 0), 0));
    const out = R.outward, caught = R.phase === 'mine' && R.got!.how === 'fly', chant = R.phase === 'throw' && !this.hush, [ox, oz, ux, uz, long] = this.way, F = R.face, home = this.place.start[2];
    L.rail.forEach((q, i) => {
      const x0 = this.place.rail[i], turned = R.phase !== 'lull' && !(R.phase === 'air' && (R.T < 1.2 + 0.12 * i || R.hit!.dud)) && R.phase !== 'over', s = R.hit && turned ? R.hit.spot : null, e = this.errs[i], tx = s ? s.x + e[0] : q.x, tz = s ? s.z + e[1] : 0, on = (x: number, z: number) => (x - ox) * ux + (z - oz) * uz;
      // They stream along the rail to where it will come down: that is seen from far away. Whoever is there leans over and points.
      // Side by side, also where the rail ends: all of them move up together, and none stands where another one does.
      const half = (L.rail.length - 1) / 2, goal = out ? clamp(on(out.x, out.z), min(long / 2, half * 0.8 - 2), max(long / 2, long + 2 - half * 0.8)) + clamp(e[0] * 0.7, -0.17, 0.17) + (rank[i] - half) * 0.8 : on(x0[0], x0[2]), at = on(q.x, q.z), go = goal - at, v = (out ? R.T > 1.2 + 0.09 * i : R.phase === 'lull' || R.phase === 'over') && abs(go) > 0.25 ? clamp(go * 2.4, -1, 1) * (out ? 4.2 : 2) : 0;
      this.runs[i] += (v - this.runs[i]) * (1 - exp(-7 * dt)); const u = this.runs[i], runs = abs(u) > 0.6, k = clamp((at + u * dt) / long);
      // The rail need not be quite straight: they keep to the line between the places where they stand.
      const j = min(this.place.rail.length - 2, floor(k * (this.place.rail.length - 1))), P = this.place.rail[j], Q = this.place.rail[j + 1], w = clamp((at + u * dt - on(P[0], P[2])) / (on(Q[0], Q[2]) - on(P[0], P[2]) || 1), -0.3, 1.3);
      this.back[i] += ((turned ? -0.12 : 0.35) - this.back[i]) * (1 - exp(-5 * dt)); q.x = P[0] + (Q[0] - P[0]) * w + F.fx * this.back[i]; q.z = P[2] + (Q[2] - P[2]) * w + F.fz * this.back[i];
      const yaw = runs ? atan2(-ux * u, -uz * u) : s ? atan2(q.x - tx, q.z - tz) : home + 0.4 * sin(i * 2.1); q.yaw = wrap(q.yaw + wrap(yaw - q.yaw) * (1 - exp(-9 * dt)));
      q.mode = runs ? 'walk' : caught ? (i % 2 ? 'clap' : 'cheer') : chant ? (i % 3 ? 'clap' : 'shout') : 'stand'; q.speed = abs(u);
      const far = s ? hypot(tx - q.x, tz - q.z) : 9, down = atan2(q.y + 1.4 - R.me.y, far);
      q.pose = out && !runs ? () => aimArm(this.Q[i], down, i) : null; q.look = R.ball && turned && !runs ? R.ball : null;
    });
  }
  /** How fast each of them runs along the rail. */
  private runs = new Float32Array(8);
  private grabs = [0, 1].map((): Motion => top(0.8, (S, t) => { play(S, 'catchHigh', t); })); private tips = [0, 1].map((): Motion => top(1.3, (S, t) => { play(S, KEYS.tip, t); }));
  private Q = Array.from({ length: 8 }, () => new Sketch());

  // ------------------------------------------------------- the park: at the plate --
  private two: Person[] = []; private W = [new Sketch(), new Sketch()];
  /** Somebody bats and somebody pitches; those who else stand on this field take a break. */
  private team(on: boolean) {
    const L = this.live, crew = this.g.stage.scene.children.find((o) => o.name === 'softball-people'); if (!L?.place.park) return;
    for (const q of this.two) L.people.remove(q); this.two = []; if (crew) crew.visible = !on;
    if (!on) return;
    const [x, , z] = L.place.bat, a = L.place.park.turn * D, s = sin(a), c = cos(a), y = (X: number, Z: number) => this.g.world.floor(X, Z, 9).y, at = (f: number, r: number): [number, number] => [x + s * f + c * r, z - c * f + s * r], [bx, bz] = at(-0.4, -0.95), [px, pz] = at(11.2, 0), f = (i: number) => { const q = folk(Math.random, { cold: this.cold }); q.wear &= ~(WEAR.bag | WEAR.backpack); if (i) q.wear |= WEAR.cap; return q; };
    this.two = [L.people.add({ x: bx, y: y(bx, bz), z: bz, yaw: -a - PI / 2, mode: 'stand', keen: true, folk: f(0) }), L.people.add({ x: px, y: y(px, pz), z: pz, yaw: PI - a, mode: 'stand', keen: true, scale: 1.05, folk: f(1) })];
  }
  /** The toss, the swing, and the ball on its way to the plate. */
  private pitch() {
    const R = this.R!, [b, p] = this.two; if (!b || !p || !this.live) return;
    const t = R.phase === 'lull' ? R.T : R.phase === 'air' ? min(R.T, 2) : 9, S = this.W[0], Q = this.W[1];
    if (t === 0.05 && b) b.phase = 0.3;
    // A lefty stands on the other side.
    const next = R.phase === 'lull' ? R.next[0] : R.hit, left = !!next?.lefty, [x, , z] = this.place.bat, a = this.place.park!.turn * D, side = left ? 0.95 : -0.95; b.x = x - sin(a) * 0.4 + cos(a) * side; b.z = z + cos(a) * 0.4 + sin(a) * side; b.yaw = -a + (left ? PI / 2 : -PI / 2);
    const B = play(S, 'swing', t > 1.6 ? -0.95 : clamp(t, -0.95, 0.7), { left }); b.pose = () => S.p; if (t > -2 && t < 1.2) { play(Q, 'underhand', clamp(t + 0.85, -1, 0.5)); p.pose = () => Q.p; } else p.pose = null;
    if (B) { const e = b.yaw + PI / 2, c = cos(e), n = sin(e); this.stick.position.set(b.x + B.knob[0] * c + B.knob[2] * n, b.y + B.knob[1], b.z - B.knob[0] * n + B.knob[2] * c); tmp.set(B.way[0] * c + B.way[2] * n, B.way[1], -B.way[0] * n + B.way[2] * c).normalize(); this.stick.quaternion.setFromUnitVectors(UP, tmp); }
    if (R.phase === 'lull' && t > -0.85) { const k = (t + 0.85) / 0.85, bat = this.place.bat; this.at.set(p.x + (bat[0] - p.x) * k, p.y + 0.8 + (bat[1] - p.y - 0.8) * k + 4 * 0.9 * k * (1 - k), p.z + (bat[2] - p.z) * k); this.white.visible = true; this.put(this.at, 2.2 * (2 * Math.tan((this.g.stage.camera.fov * D) / 2)) / innerHeight, this.g.stage.camera.position); }
  }

  // ----------------------------------------------------------------- pictures --
  private draw() {
    const { g, signs: S, white, trail } = this, R = this.R!, cam = g.stage.camera, C = cam.position, me = R.me, b = R.ball, W = g.world, px = (2 * Math.tan((cam.fov * D) / 2)) / innerHeight, touch = g.hud.touch;
    S.clear(); this.hoop.clear();
    const seen = !!b && (R.phase === 'air' || R.phase === 'loose') && !(R.T > this.glint.from && R.T < this.glint.till);
    // In sight as soon as nothing is between it and the eye.
    if (b && R.phase === 'air' && !this.seen && R.T > (this.place.park ? 0.1 : 1.4)) this.seen = R.block.sees(C.x, C.y, C.z, b.x, b.y, b.z);
    white.visible = this.glare.visible = false;
    if (b && (R.phase === 'air' || R.phase === 'loose')) {
      this.at.set(b.x, b.y, b.z);
      const left = R.left, take = left < 0.06 && !me.free ? soft(0.06, 0, left) : 0;
      if (take > 0) { g.avatar.root.updateMatrixWorld(true); this.palm(tmp); this.at.lerp(tmp, take * 0.9); }
      white.visible = seen; this.put(this.at, 3.4 * px * (touch ? 1.25 : 1), C);
      if (b.state === 'fly' && seen && !(this.first && hypot(b.x - C.x, b.y - C.y, b.z - C.z) < 3)) trail.add(b.x, b.y, b.z, 0.9); // not across one's own nose
      const y = W.surface(b.x, b.z).y, h = max(0, b.y - y);
      if (R.phase === 'loose' || b.x * R.face.fx + b.z * R.face.fz < R.face.end) S.put(SHADE, b.x, y + 0.04, b.z, 0.2 + h * 0.022, 0.55 / (1 + h * 0.03));
      if (!seen) { const d = hypot(b.x - C.x, b.y - C.y, b.z - C.z), G = this.glare, k = soft(0, 0.08, R.T - this.glint.from) * soft(0, 0.12, this.glint.till - R.T); G.visible = true; G.position.copy(this.at); G.scale.setScalar(d * (0.55 + 0.25 * k)); G.material.opacity = k; }
    } else if (R.phase === 'mine' || (R.phase === 'throw' && !R.flung)) { g.avatar.root.updateMatrixWorld(true); this.palm(this.at, R.phase === 'mine' && me.doing === 'run' ? R.since > 0.4 : R.phase === 'throw'); white.visible = true; white.position.copy(this.at); white.scale.setScalar(this.r); }
    else if (R.flung) { const q = R.flung.way, p = q.pts, i = min(q.n - 1, floor(R.flung.t / 0.05)); this.at.set(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]); white.visible = true; this.put(this.at, 3.4 * px, C); trail.add(this.at.x, this.at.y, this.at.z, 0.6); }
    else if (R.phase === 'theirs' && R.holder >= 0 && this.live) { this.live.people.hand(this.live.mates[R.holder], 1, this.at); white.visible = true; white.position.copy(this.at); white.scale.setScalar(this.r); }
    if (this.place.park) this.pitch();
    trail.color.setRGB(PALE[0], PALE[1], PALE[2]);
    trail.draw(C, 5 * px, 0.05, R.phase === 'air' || R.phase === 'loose' ? 0.8 : R.flung ? 0.6 : 0, 0.35);
    dye(white);
    // The ring: where to be, and when.
    const G = R.grab; if (G && (R.phase === 'air' || R.phase === 'loose')) {
      const q = G.ring(R.T), s = G.spot, y = this.lay(s.x, s.z), c = q.now ? GOLD : PALE, wide = hypot(s.x - C.x, s.z - C.z) * px * 2.2;
      if (q.a > 0) { S.put(TARGET, s.x, y, s.z, G.rules.near, 0.75 * q.a, c, 0, 0, max(1, wide / G.rules.near / 0.05)); S.put(CLOSING, s.x, y + 0.01, s.z, q.r, q.a, c, 0, 0, max(0.8, (1.5 * wide) / q.r / 0.05)); }
    }
    if (G && b && R.phase === 'air' && this.seen && R.left < G.rules.ring && (this.first || this.away(G.spot, cam))) {
      // Whoever looks up does not see the street, and now and then the ring lies beside the picture: then it closes on the ball too, and its arrow says where to run.
      const s = G.spot, q = G.ring(R.T), [mx, mz] = me.soon(max(0, R.left)), dx = s.x - mx, dz = s.z - mz, far = hypot(dx, dz), a = this.eye.yaw + this.eye.off, ok = far < G.rules.near, k = max(0, R.left) / G.rules.ring;
      // On the ball, or where the edge of the picture is nearest to it.
      tmp.set(b.x, b.y, b.z).project(cam); if (tmp.z > 1) tmp.set(0, 0.6, 0.5); tmp.x = clamp(tmp.x, -0.8, 0.8); tmp.y = clamp(tmp.y, -0.2, 0.72); tmp.z = 0.5; tmp.unproject(cam).sub(C).normalize().multiplyScalar(12).add(C);
      this.hoop.put(1, tmp.x, tmp.y, tmp.z, 12 * (0.03 + 0.17 * k) * (this.first ? 1 : 0.7), 0.95 * q.a, ok ? GOLD : PALE, atan2(-dx * sin(a) - dz * cos(a), dx * cos(a) - dz * sin(a)), ok ? 0 : min(1, 0.45 + far * 0.08), 1);
    }
    if (R.phase === 'throw' && !R.flung) {
      // Over the wall, straight ahead: a small ring that a large one closes on.
      const a = atan2(this.place.bat[0] - me.x, -(this.place.bat[2] - me.z)), x = me.x + sin(a) * 9, z = me.z - cos(a) * 9, y = me.y + (this.place.park ? 2.5 : 6.6), left = HEAVE.wind - R.wind, k = R.wind < 0 ? 1 : max(0, left) / HEAVE.wind, now = R.wind >= 0 && abs(left) < HEAVE.off;
      this.hoop.put(0, x, y, z, 0.13, 0.7, now ? GOLD : PALE); this.hoop.put(1, x, y, z, 0.34 + 1.5 * k, R.wind < 0 ? 0.45 : 0.95, now ? GOLD : PALE);
    }
    const A = this.alarm; if (A && (A.t * 2.4) % 1 > 0.5) for (const s of [0, 1]) { const u = A.car.l - 0.1, v = (s ? 1 : -1) * (A.car.w - 0.2), e = (A.car.hx * (C.x - A.car.x) + A.car.hz * (C.z - A.car.z)) > 0 ? 1 : -1; S.put(LAMP + s, A.car.x + e * u * A.car.hx - v * A.car.hz, A.car.y + 0.72, A.car.z + e * u * A.car.hz + v * A.car.hx, 0.2, 0.95, [1, 0.62, 0.12]); }
  }
  /** Is a place on the ground out of the picture? */
  private away(s: { x: number; z: number }, cam: THREE.PerspectiveCamera) { tmp.set(s.x, this.R!.me.y, s.z).project(cam); return tmp.z > 1 || abs(tmp.x) > 0.96 || abs(tmp.y) > 0.96; }
  /** Flat on whatever lies there: a street has a crown and a kerb. */
  private lay(x: number, z: number) { const W = this.g.world; let y = -1e9; for (const [a, c] of [[0, 0], [1.1, 0], [-1.1, 0], [0, 1.1], [0, -1.1]]) y = max(y, W.surface(x + a, z + c).y); return y + 0.05; }
  /** In the pocket of the glove, or between the fingers of the other hand. */
  private palm(o: THREE.Vector3, right = false) { const h = this.g.avatar.hand(right ? 0 : 1); const big = this.place.park ? 0.03 : 0; return h.localToWorld(right ? o.set(0.01, -0.1, -0.035 - big) : o.set(0.02, -0.12, 0.045 + big)); }
  private put(p: THREE.Vector3, k: number, C: THREE.Vector3) { const w = this.white; w.position.copy(p); w.scale.setScalar(max(this.r, hypot(p.x - C.x, p.y - C.y, p.z - C.z) * k)); w.rotation.set(this.clock * 17, 0, this.clock * 7); }

  /** Where the neck of the figure is. */
  private neck(o: THREE.Vector3) { const A = this.g.avatar; A.root.updateMatrixWorld(true); return A.root.localToWorld(o.fromArray(A.joint('neck'))); }
  private view(dt: number, cam: THREE.PerspectiveCamera) {
    const R = this.R; if (!R) return false;
    const { g } = this, st = g.stage, base = (cam.fov * g.settings.fov) / (g.settings.fov + st.zoom), fov = this.eye.look(dt, R, cam, this.first ? this.neck(tmp) : null, this.seen);
    st.zoom = (g.settings.fov * fov) / base - g.settings.fov; st.lens();
    return true;
  }
}
const tmp = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
/** What is left of a ball that crosses the sun: nothing but light. */
function sunburst() {
  const map = paint(128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); for (const [r, a] of [[0, 1], [0.16, 0.95], [0.34, 0.5], [0.62, 0.16], [1, 0]]) g.addColorStop(r, `rgba(255,246,214,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  map.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false, blending: THREE.AdditiveBlending })); s.visible = false; s.renderOrder = 14; s.name = 'glare';
  return s;
}
/** A glove without a shadow of its own: next to that of a whole figure nobody would see it. */
const mitten = () => { const m = glove(); m.castShadow = false; return m; };
/** Somebody leans over the rail and shows where it goes: `down` radians below level, straight ahead. */
function aimArm(S: Sketch, down: number, i: number) {
  S.rest(); const p = S.p, c = cos(down), s = sin(down), w = 0.02 * sin(U.uTime.value * 5 + i * 2);
  p.lean = 0.24; p.hip[0] = -0.04; p.look = 0.35; p.twist = 0.22;
  S.hand(0, 0.12 + 0.56 * c, 1.36 - 0.56 * s + w, 0.10).hand(1, 0.34, 1.05, -0.26); S.tips(0, c, -s, -0.05); p.point[0] = 1; p.grip[0] = 0.9; S.palm(1, 0, -1, 0); p.grip[1] = 0.5;
  S.foot(0, -0.12, 0.075, 0.13, 0, 0.1).foot(1, 0.10, 0.075, -0.13, 0, 0.1);
  return p;
}
/** A move for somebody else, on top of what their legs do. */
const top = (length: number, f: (S: Sketch, t: number) => void): Motion => { const S = new Sketch(); return { length, loop: false, sample: (t, b) => { f(S, t); pose(b as Body, S.p, 0); } }; };
/** A move of ours as something the figure can play. */
const shown = (S: Sketch, what: Exclude<Doing, 'run'> | 'heave'): Motion => ({ length: 1, loop: false, sample: (t, b) => { if (what === 'heave') stride(S, max(-0.95, t)); else body(S, what, t); pose(b as Body, S.p, 0); } });

/** Put it into the game. */
export function ballhawk(g: Game) {
  const p = PLACES[0], look = (q: Place): [number, number] => [q.chair[0], q.chair[1]];
  g.games.add({ id: 'hawk', name: 'Ballhawk', say: (n) => `${n} of ${MOST} points`, medals: MEDALS, x: p.chair[0] + 1.4, z: p.chair[1] + 1.2, look: look(p), spots: PLACES.map((q) => ({ name: q.name, x: q.chair[0] + 1.4, z: q.chair[1] + 1.2, look: look(q) })) });
  g.quests.add({ id: 'glovework', name: 'Glove work', what: 'Wait for home runs outside Wrigley Field and catch five on the fly in one round.', xp: 250, x: p.chair[0] + 1.4, z: p.chair[1] + 1.2, look: look(p) },
    { id: 'sender', name: 'Return to sender', what: 'You threw a visitors’ home run back over the wall. That’s how it’s done here.', xp: 200, secret: true });
  const hawk = new Hawk(g);
  for (const q of PLACES) for (const [x, z] of q.felled ?? []) g.world.clearing([[x - 1.2, z - 1.2], [x + 1.2, z - 1.2], [x + 1.2, z + 1.2], [x - 1.2, z + 1.2]], { furniture: false, cars: false });
  for (const q of PLACES) for (const [x, z] of q.signs ?? []) g.world.clearing([[x - 1.5, z - 1.5], [x + 1.5, z - 1.5], [x + 1.5, z + 1.5], [x - 1.5, z + 1.5]], { trees: false, cars: false });
  for (const q of PLACES) g.sites.add({ id: `hawk:${q.id}`, x: q.chair[0], z: q.chair[1], r: 120, build: () => hawk.build(q) });
  g.each.push((dt) => hawk.each(dt));
  return hawk;
}
