import * as THREE from 'three';
import { Supple } from './courts/supple';
import { audio } from '../core/audio';
import { key } from '../core/input';
import type { Act, Game } from '../game/game';
import type { Avatar } from '../game/avatar';
import type { Local } from '../game/locals';
import { EYE } from '../player/player';
import { U } from '../render/materials';
import { People } from '../render/people';
import type { Built } from '../game/sites';
import { card, judge } from '../ui/card';
import { Trail } from './baseball/cues';
import { warm } from './shows/kit';
import { dress, dye, PLACES, Score, TOWEL, volleyball, type Frame, type Place, type Yard } from './volley/court';
import { Body, brush, dressed, fist, friend, how, joss, PAIRS, tired, type Pair } from './volley/crew';
import { GESTURES } from './volley/figure';
import { hypot, Match, NET, R, RING, RUN, SNOW, WIDE, type Man, type News, type P3 } from './volley/match';
import { cradled } from './volley/moves';
import { GOLD, GREY, PALE, Signs } from './volley/signs';
import { sound } from './volley/sounds';

/** Beach volleyball, two against two: king of the beach. You and Joss stay on the court as long as you win; whoever loses walks off and the next pair comes on,
 *  a little better. Rules, ball and timing are in volley/match.ts, how bodies move in volley/figure.ts and volley/keys.ts, the courts in volley/court.ts. */

const { min, max, abs, exp, tan, atan, sin, cos, PI, sign } = Math;
const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v)), smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const HIT = key('Space', 'Space', 'Hit'), SOFT = key('KeyC', 'C', 'Soft'), VIEW = key('KeyV', 'V', 'View'), LEAVE = key('KeyE', 'E', 'Leave'), FIVE = key('KeyE', 'E', 'High five'), AGAIN = key('Space', 'Space', 'Again');
const PLAY = [HIT, SOFT, VIEW, LEAVE], OVER = [AGAIN, LEAVE], HANDS = [FIVE];
/** Strength of the first pair, and what every next one has more: tests/sim/volley.sim.mjs plays rows of games with people of five skills to find these. */
export const FIRST = 0.05, MORE = 0.09, FRIENDS = 0.28;
export const strength = (n: number) => min(1.3, FIRST + MORE * n);
const SHADE = 0, LAND = 1, AIM = 2, LINE = 3, GOAL = 4, CLOSE = 5;
const MINE = 'volley:row', TAUGHT = 'volley:taught', SERVED = 'volley:served';

/** One place while the player is near. */
interface Live {
  p: Place; yard: Yard; f: Frame; people: People; ball: THREE.Mesh; score: Score; signs: Signs; trail: Trail; flame: THREE.Mesh | null;
  cold: boolean; m: Match;
  joss: Body; friend: Body; them: [Body, Body]; next: [Body, Body] | null; pair: Pair; coming: Pair | null; rest: Body[]; watch: Body[]; busy: { m: Match; b: Body[]; ball: THREE.Mesh; at: [number, number]; seen: Seen; wait: number }[];
  /** The ball as it is drawn. */
  seen: Seen;
  /** What goes on while the player does not play: they play for fun, or have a break. */
  idle: 'play' | 'break'; since: number; order: number[]; turn: number;
  lit: boolean; spark: number;
}
/** Where a ball was drawn last, in the frame of the court. When it changes hands and the hands are not quite where the match has them, it is taken there quickly. */
interface Seen { x: number; y: number; z: number; from: string; dx: number; dy: number; dz: number; k: number; long: number }
const seen = (): Seen => ({ x: 0, y: -9, z: 0, from: '', dx: 0, dy: 0, dz: 0, k: 1, long: 1 });
type Mode = 'enter' | 'lesson' | 'game' | 'change' | 'five' | 'card';

/** Registers the courts and the game. */
export function volley(g: Game) { new Volley(g); }

export class Volley {
  readonly live = new Map<string, Live>();
  /** Where the player is playing. */
  on: Live | null = null;
  mode: Mode = 'enter';
  match: Match = new Match();
  /** Pairs beaten in a row. */
  row = 0;
  private me = new Body(null, null, 0.37);
  private act: Act;
  private t = 0; private modeT = 0;
  private note = '';
  /** Seen from the side, or from behind; the other way round after V. */
  private flip = false;
  private cam = { k: 0, p: new THREE.Vector3(), q: new THREE.Quaternion(), x: 0, z: 0, push: 0, side: true };
  private foot: 'first' | 'third' = 'first';
  private down = ''; private let = { t: 9, size: 0, q: 0 };
  private stats = { kills: 0, saves: 0, best: 0, long: 0 };
  private closed = 0; private frame = 0;
  /** When two hands meet. */
  private slaps = 0;
  private local: Local;
  private spin = new THREE.Quaternion(); private roll = new THREE.Vector3(1, 0, 0);

  constructor(private g: Game) {
    const north = PLACES[0], at = (p: Place, x: number, z: number): [number, number] => { const c = cos(p.a), s = sin(p.a); return [p.x + x * c + z * s, p.z - x * s + z * c]; };
    const spots = PLACES.map((p) => { const [x, z] = at(p, -3.2, 7.2); return { p, name: p.name, x, z, look: [p.x, p.z] as [number, number] }; });
    g.games.add({
      id: 'volley', name: 'King of the beach', say: (n) => (n === 1 ? 'one pair' : `${n} pairs in a row`), x: spots[0].x, z: spots[0].z, look: spots[0].look, medals: [2, 5, 8], top: 12,
      // In winter only one net is left.
      get spots() { return warm(g) ? spots : spots.slice(0, 1); },
    });
    g.quests.add({ id: 'kings', name: 'Five in a row', what: 'Beach volleyball: beat five pairs in a row, with Joss. North Avenue Beach has a net all year.', xp: 60, x: spots[0].x, z: spots[0].z, look: spots[0].look, count: () => `${min(5, max(g.games.best('volley') ?? 0, g.store.data.counts[MINE] ?? 0))} of 5` });
    const [jx, jz] = at(north, ...JOSS_AT(north));
    this.local = { id: 'joss', name: 'Joss', job: 'always here', x: jx, z: jz, yaw: north.a - PI / 2 + 1.1, mode: 'stand', folk: joss(false), when: () => this.resting(), lines: [
      'I never get tired of this. My knees do.', 'Watch the ball, not me. I look the same every day.', () => { const n = g.games.best('volley') ?? 0; return n ? `Your best is ${n === 1 ? 'one pair' : `${n} in a row`}. I remember all of them.` : 'Winners stay on. It’s a simple rule and it makes for long evenings.'; }, 'In winter there’s one net left, a fire, and the same people. We just fall softer.', 'If they wait in the corner, that’s because you keep going there.',
    ] };
    g.locals.add(this.local);
    this.act = { title: 'Beach volleyball', keys: PLAY, easy: true, asks: () => this.asks(), game: 'volley', update: (dt) => this.update(dt), view: (dt, cam) => this.look(dt, cam), pose: (dt) => this.pose(dt), cancel: () => this.end(true) };
    for (const p of PLACES) {
      const L = p.half + 5, ring = (x0: number, x1: number, z0: number, z1: number) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => at(p, x, z));
      g.world.clearing(ring(-L, L, -9.5, 9.5)); g.world.clearing(ring(-L, L, 9, 17.5), { cars: false }); // the picture is taken from there
      g.sites.add({ id: `volley:${p.id}`, x: p.x, z: p.z, r: 200, build: () => this.build(p) });
    }
    g.each.push((dt) => this.each(dt));
  }

  // -------------------------------------------------------------------- places --
  private build(p: Place): Built {
    const { g } = this, cold = !warm(g), id = `volley:${p.id}`;
    if (cold && !p.winter) return { update: () => { if (warm(g)) g.sites.drop(id); } };
    const yard = dress(g, p, cold), people = new People(26, 150, 60), root = new THREE.Group(), signs = new Signs(['shade', 'land', 'aim', 'line', 'ring', 'ring']), score = new Score(), trail = new Trail(26), ball = volleyball(), order = shuffle(PAIRS.length), pair = PAIRS[order[0]];
    dye(ball, cold);
    const body = (folk: Parameters<People['add']>[0]['folk'], size = 1) => { const b = new Body(people, folk!).cool(cold); b.size = size; b.A.onstep = (x, z, k) => this.step(l, x, z, k); return b; }, f = yard.frame;
    const l: Live = { p, yard, f, people, ball, score, signs, trail, flame: null, cold, m: new Match(Math.random, false, p.half, [0.42, 0.5, FRIENDS, FRIENDS]), joss: body(joss(cold)), friend: body(friend(cold)), them: [body(dressed(pair, 0, cold, 0), pair.size[0]), body(dressed(pair, 1, cold, 1), pair.size[1])], next: null, pair, coming: null, rest: [], watch: [], busy: [], idle: 'play', since: 0, order, turn: 0, lit: false, spark: 0, seen: seen() };
    l.them.forEach((b, i) => { b.A.left = pair.left === i; });
    for (let i = 0; i < p.watch; i++) { // a few who only watch, along the far side
      const b = body(dressed(PAIRS[order[5 + (i % 5)]], (i % 2) as 0 | 1, cold, i + 2), 0.96 + 0.02 * i), x = (p.watch === 1 ? -7 : -6.8 + i * 2.6) + sin(i * 9) * 0.5, z = p.side - 0.45 * (i % 2); b.put(x, z, -PI / 2 + sin(i * 5) * 0.3); b.rests = i % 3 === 1 || cold ? 'stand' : 'sand'; if (cold && p.fire) b.put(p.fire[0] - 1.0, p.fire[1] + 0.55, -0.5); l.watch.push(b);
    }
    if (cold && p.fire) { l.flame = flames(); root.add(l.flame); }
    // Others play on the nets beside this one.
    if (!cold) for (const [x, z] of p.busy) {
      const m = new Match(Math.random, false, 8, [0.3, 0.45, 0.35, 0.4]), k = l.busy.length, b = [0, 1, 2, 3].map((i) => { const q = PAIRS[order[7 + ((k + (i >> 1)) % 3)]]; return body(dressed(q, (i % 2) as 0 | 1, false, i), q.size[i % 2]); }), o = volleyball(); m.start(); root.add(o);
      l.busy.push({ m, b, ball: o, at: [x, z], seen: seen(), wait: 0 });
    }
    this.softly(l);
    score.lay(f, -2.2, WIDE + 2.4, 2.9, 2.9, PI / 2); score.mesh.visible = false;
    root.add(yard.group, people.root, signs.mesh, score.mesh, trail.mesh, ball);
    root.userData.volley = this; // for the tests
    this.live.set(p.id, l);
    return {
      root, solids: yard.built.solids, floors: yard.built.floors,
      update: () => { if (this.on !== l && warm(g) === l.cold) { g.sites.drop(id); return; } this.lamps(l); },
      dispose: () => { if (this.on === l) { if (g.act === this.act) g.act = null; this.end(true); } this.live.delete(p.id); if (l.lit) g.rooms.remove(...yard.bulbs); people.dispose(); trail.dispose(); },
    };
  }
  private lamps(l: Live) {
    const n = U.uNight.value, on = n > 0.03 && l.yard.bulbs.length > 0;
    if (on !== l.lit) { l.lit = on; if (on) this.g.rooms.add(...l.yard.bulbs); else this.g.rooms.remove(...l.yard.bulbs); }
    for (const r of l.yard.bulbs) r.level = (l.p.flood ? 0.62 : 0.5) * n;
  }

  /** The four who play for fun take their places. */
  private softly(l: Live) {
    const m = l.m, all = [l.friend, l.joss, ...l.them];
    l.idle = 'play'; l.since = 0;
    all.forEach((b, i) => { const q = m.men[i]; b.man = q; b.goal = null; if (!b.x && !b.z) b.put(q.x, q.z, q.face); else { q.x = b.x; q.z = b.z; q.face = b.face; } });
    m.setLevel(0, 0.4); m.setLevel(1, FRIENDS); m.start(); if (l.seen.y >= 0) m.from(l.seen);
  }
  /** A break: Joss has some water, the others sit down. */
  private pause(l: Live) {
    l.idle = 'break'; l.since = 0;
    const [bx, bz, ba] = l.p.bench, c = cos(ba), s = sin(ba);
    for (const b of [l.friend, l.joss, ...l.them]) b.man = null;
    l.joss.send(...JOSS_AT(l.p), faceOf(l.p), 'stand');
    l.them.forEach((b, i) => { const v = i ? 0.45 : -0.45; b.send(bx + 0.34 * c + v * s, bz - 0.34 * s + v * c, ba, 'bench'); });
    this.aside(l, 1.55);
  }
  /** The friend goes to her towel, in winter to the fire. */
  private aside(l: Live, v: number) { const f = l.p.fire; if (l.cold && f) l.friend.send(f[0] + 1.0, f[1] + 0.75, PI + 0.64, 'stand', v); else l.friend.send(TOWEL, l.p.side, -PI / 2, 'sand', v); }
  /** Joss stands about and has time to talk. */
  private resting() { const l = this.near; return !!l && l !== this.on && l.idle === 'break' && !l.joss.goal && l.since > 1; }
  /** The place the player is nearest to. */
  private get near(): Live | null { let best: Live | null = null, d = 1e9; const P = this.g.player; for (const l of this.live.values()) { const e = hypot(l.p.x - P.x, l.p.z - P.z); if (e < d) { d = e; best = l; } } return best; }

  // --------------------------------------------------------------------- joining --
  private start(l: Live) {
    const { g } = this, P = g.player, C = g.stage.camera, S = g.store.data, m = (this.match = new Match(Math.random, true, l.p.half, [0.5, 0.5, 0.05, 0.05]));
    this.on = l; this.t = this.second = 0; this.flip = false; this.down = ''; this.let.t = 9; this.closed = 0;
    this.row = S.counts[MINE] ?? 0; this.stats = { kills: 0, saves: 0, best: 0, long: 0 };
    this.foot = S.camera.foot; P.autoRun = false;
    g.garage.makeRoom((x, z) => { const [u, w] = l.f.local(x, z); return max(abs(u) - l.p.half - 3, abs(w) - WIDE - 3); });
    this.cam.k = 0; this.cam.p.copy(C.position); this.cam.q.copy(C.quaternion); this.cam.side = this.sideways; this.cam.x = this.cam.z = this.cam.push = 0;
    // The friend sits down for the player, Joss and the others stay.
    if (l.idle === 'break' && g.locals.figure(this.local)) l.joss.put(...JOSS_AT(l.p), faceOf(l.p));
    const [x, z] = l.f.local(P.x, P.z), q = m.men;
    l.friend.man = null; this.aside(l, 1.7);
    this.me.put(clamp(x, -l.p.half - 3, -0.6), clamp(z, -WIDE - 3, WIDE + 3), P.yaw + PI / 2 - l.p.a); this.me.A.onstep = (u, v, k, i) => this.tread(l, u, v, k, i);
    [this.me, l.joss, ...l.them].forEach((b, i) => { b.man = q[i]; b.goal = null; q[i].x = b.x; q[i].z = b.z; q[i].face = b.face; });
    for (const b of l.them) if (b.x < 0.5) { b.man!.x = 1; }
    this.strong(l);
    g.act = this.act;
    if (!S.counts[TAUGHT]) { this.go('lesson'); this.note = this.how(); g.hud.line('Joss', 'Hold to get ready. Let go when the rings meet.', 5); m.teach(() => { S.counts[TAUGHT] = 1; g.store.touch(); this.begin(0); }); } else this.begin(this.row ? 1 : 0);
    if (l.seen.y >= 0) m.from(l.seen); // the same ball
  }
  /** The pair on the court gets its strength from how many were beaten before it, and its ways from who they are. */
  private strong(l: Live) { const n = strength(this.row), m = this.match, q = l.pair; m.setLevel(1, n); for (const k of m.mates(1)) { k.skill.run += q.run ?? 0; k.skill.dig += q.dig ?? 0; k.skill.hit += q.hit ?? 0; } }
  private how() { return this.g.hud.how('Hold Space, let go when the rings meet', 'Hold Hit, let go when the rings meet'); }
  private go(m: Mode) { this.mode = m; this.modeT = 0; }
  private begin(server: 0 | 1) {
    const l = this.on!, m = this.match;
    this.go('game'); m.start(server); m.run = U.uSnow.value > 0.35 ? SNOW : RUN;
    this.note = this.row ? `${this.row} in a row` : 'First to five';
    this.written(l); l.score.write(0, 0, this.row, l.p.id === 'field');
    this.call(l);
  }
  /** The next pair turns up and waits by the bench. */
  private call(l: Live) {
    if (l.next) return;
    const p = PAIRS[l.order[(l.turn = (l.turn + 1) % l.order.length)]]; if (p === l.pair) { this.call(l); return; }
    const [bx, bz, ba] = l.p.bench, c = cos(ba), s = sin(ba), [from, ...via] = l.p.way; // around the bench to its front
    l.coming = p;
    l.next = [0, 1].map((i) => {
      const b = new Body(l.people, dressed(p, i as 0 | 1, l.cold, l.turn * 2 + i)).cool(l.cold); b.size = p.size[i]; b.A.left = p.left === i; b.A.onstep = (x, z, k) => this.step(l, x, z, k);
      b.put(from[0] + i * 1.1, from[1], PI); const v = i ? 0.45 : -0.45; b.send(bx + 0.34 * c + v * s, bz - 0.34 * s + v * c, ba, 'bench', 1.7, [...via.slice(0, 1), [bx + 1.1 * c + v * s, bz - 1.1 * s + v * c]]);
      return b;
    }) as [Body, Body];
  }
  /** Whoever lost goes to the side and claps, the next two come on. */
  private change(l: Live) {
    const off = l.them, on = l.next, m = this.match;
    off.forEach((b, i) => { b.man = null; b.send(5.4 + i, -5.1 - i * 0.2, -PI / 2 + 0.3, 'stand', 1.7); l.rest.push(b); });
    // Whoever lost before them goes home.
    while (l.rest.length > 2) this.off(l, l.rest.shift()!);
    if (!on) { this.call(l); return; }
    l.pair = l.coming!; l.them = on; l.next = null;
    on.forEach((b, i) => { const q = m.men[2 + i]; q.x = b.x; q.z = b.z; q.face = b.face; q.vx = q.vz = 0; q.doing = null; q.busy = 0; b.rests = 'stand'; b.goal = null; b.man = q; });
    this.strong(l); this.call(l);
  }

  /** Away along the path, and out of the world where nobody looks. */
  private off(l: Live, b: Body) { const [to, ...via] = l.p.way; b.man = null; b.act(null); b.send(to[0], to[1], 0, 'gone', 1.6, [...via].reverse()); l.watch.push(b); }

  // --------------------------------------------------------------------- leaving --
  /** Everything back as it was. `gone`: the player was taken away. */
  private end(gone = false) {
    const l = this.on, { g } = this, P = g.player, S = g.store.data, m = this.match;
    if (!l) return;
    this.on = null;
    card(g).close();
    // Walking off while behind ends the row; otherwise it waits.
    if (this.mode === 'game' || this.mode === 'change' || this.mode === 'five') {
      const behind = this.mode === 'game' && m.pts[1] > m.pts[0], best = g.games.best('volley') ?? 0;
      if (this.row > best) g.games.result('volley', this.row);
      if (behind && this.row) { S.counts[MINE] = 0; if (!gone) g.hud.say(`The streak ends at ${this.row === 1 ? 'one pair' : `${this.row} pairs`}`); } else if (behind) S.counts[MINE] = 0; else if (this.row && !gone) g.hud.say(`${this.row === 1 ? 'One pair' : `${this.row} pairs`} beaten. The streak waits for you.`);
    }
    g.store.touch();
    l.signs.clear(); l.trail.clear(); l.score.mesh.visible = false;
    g.stage.camera.near = 0.12; g.stage.zoom = 0; g.stage.lens();
    S.camera.foot = this.foot; g.rig.cut();
    P.vx = P.vy = P.vz = 0; P.pitch = 0; P.autoRun = false; P.eyeY = P.y + EYE;
    if (abs(l.f.local(P.x, P.z)[0]) < 0.5) { [P.x, P.z] = l.f.world(-1, l.f.local(P.x, P.z)[1]); } // never under the net
    this.me.man = null;
    // The people who stay have a break.
    for (const b of [...l.rest, ...(l.next ?? [])]) this.off(l, b); l.rest = []; l.next = null;
    this.pause(l);
  }

  /** Seconds in which a second E ends the match. */
  private second = 0;
  /** In the middle of a match it takes two presses. Before the first ball, between two pairs and on the card there is nothing to lose. */
  private asks() {
    const m = this.match;
    if (!this.on || this.mode !== 'game' || m.phase === 'over' || (!(m.pts[0] + m.pts[1]) && m.phase !== 'rally')) return false;
    this.second = 2.6; audio.play('click'); return true;
  }

  // --------------------------------------------------------------------- playing --
  private get sideways() { return (this.g.stage.camera.aspect >= 0.95) !== this.flip; }

  private update(dt: number) {
    const { g } = this, input = g.input, l = this.on!, m = this.match, S = g.store.data;
    this.t += dt; this.modeT += dt; this.let.t += dt;
    if (input.hit('KeyE') && this.t > 0.4) {
      input.eat('KeyE');
      if (this.mode === 'five') { this.slap(l); return; }
      if (this.second > 0 || !this.asks()) { g.act = null; this.end(); return; }
    }
    this.act.title = (this.second -= dt) > 0 ? g.hud.how('E again ends the match', 'Leave again ends the match') : 'Beach volleyball'; this.act.why = g.hud.how('Finish the match first, or leave it with E', 'Finish the match first, or tap Leave');
    if (input.hit('KeyV')) { this.flip = !this.flip; S.camera.foot = this.foot; }
    if (this.sideways !== this.cam.side) { this.cam.k = 0; // after V, or when a phone was turned
      this.cam.p.copy(g.stage.camera.position); this.cam.q.copy(g.stage.camera.quaternion); this.cam.side = this.sideways; this.written(l); }
    // The stick means what one sees.
    let [up, right] = input.move(); right = clamp(right + (input.held('ArrowRight') ? 1 : 0) - (input.held('ArrowLeft') ? 1 : 0), -1, 1);
    if (this.cam.side) { m.pad.x = right; m.pad.z = -up; } else { m.pad.x = up; m.pad.z = right; }
    if (this.mode === 'card') { m.pad.x = m.pad.z = 0; if (input.hit('Space') && this.modeT > 0.8) { input.eat('Space'); card(g).close(); this.again(l); } } else this.button(input, dt);
    m.step(min(dt, 0.1)); for (const n of m.news.splice(0)) this.hear(l, m, n, 1);
    if (this.mode === 'game' && m.phase === 'over' && this.modeT > 0.2) this.won(l);
    if (this.mode === 'change') this.between(l);
    if (this.mode === 'five') { if (this.modeT > 12) this.go('change'); else this.greet(l); }
    if (this.slaps && m.t >= this.slaps) { this.slaps = 0; sound.five(0.8); }
    this.act.keys = this.mode === 'card' ? OVER : this.mode === 'five' ? HANDS : PLAY; this.act.note = this.mode === 'game' && (m.phase === 'ready' || m.phase === 'toss') && m.serving.human ? 'Your serve' : this.note;
    // The player is where the figure is, for the map and for what comes after.
    const me = m.men[0], P = g.player; [P.x, P.z] = l.f.world(me.x, me.z); P.y = l.f.y(me.x, me.z); P.vx = P.vy = P.vz = 0; P.grounded = true; P.eyeY = P.y + EYE; P.yaw = l.f.yaw(me.face);
  }
  /** The score lies where the picture has room for it: in front of our half, or from behind beside the court. A narrow screen has none, there the panel says it. */
  private written(l: Live) { if (this.cam.side) l.score.lay(l.f, -2.2, WIDE + 2.4, 2.9, 2.9, PI / 2); else l.score.lay(l.f, -2.6, WIDE + 2.3, 2.7, 3.2, 0); l.score.mesh.visible = this.cam.side || this.g.stage.camera.aspect > 1.2; }
  /** Space and C are the same button, but C makes it soft. */
  private button(input: Game['input'], dt: number) {
    const m = this.match, now = input.held('Space') ? 'Space' : input.held('KeyC') ? 'KeyC' : '', lag = 0.5 * min(dt, 0.1) + (input.touch ? 0.037 : 0.007); // a picture hears of the button half its own length late, whatever that is
    if (this.down && !input.held(this.down)) {
      const was = this.down; this.down = '';
      if (input.slipped(was)) m.drop(); else { const due = m.due; m.let(was === 'KeyC', lag); if (due !== null && m.due !== due) this.froze(m.t - lag - due); }
    }
    if (!this.down && now) { this.down = now; m.press(lag); }
  }
  /** The rings stay for a moment where they were when the button came up. */
  private froze(e: number) { const L = this.let; L.t = 0; L.size = e; L.q = abs(e) < 0.055 ? 2 : abs(e) < 0.12 ? 1 : 0; sound.now(L.q === 2); }

  /** Everything the match has to tell. `loud` is less for people who play somewhere else. */
  private hear(l: Live, m: Match, n: News, loud: number, at: [number, number] = [0, 0]) {
    const f = l.f, near = (x: number, z: number, r = 46) => { const [X, Z] = f.world(x + at[0], z + at[1]); return audio.near(X, Z, r) * loud; }, mine = m === this.match && this.on === l, ours = mine || m === l.m;
    switch (n.what) {
      case 'touch': {
        const b = n.ball, k = near(b.x, b.z);
        if (n.kind === 'pass' || n.kind === 'free') sound.pass(n.q, k); else if (n.kind === 'set') sound.set(k); else if (n.soft) sound.tip(k); else sound.hit(n.kind === 'serve' ? 0.45 : 0.5 + 0.5 * n.q, k);
        if (ours) this.spinUp(m, n.kind);
        if (mine && n.man.human) { if (n.kind === 'pass' && n.hard > 0.45 && n.q > 0.12) this.stats.saves++; }
        if (mine) this.stats.long = max(this.stats.long, m.crossings);
        if (mine && n.kind === 'serve' && n.man.human) this.g.store.data.counts[SERVED] = 1;
        break;
      }
      case 'bounce': { const b = n.ball; sound.sand(n.v, near(b.x, b.z), U.uSnow.value > 0.35); this.dust(l, b.x + at[0], b.z + at[1], 8, 1.5); break; }
      case 'net': sound.net(n.v, near(0, n.ball.z)); if (ours) l.yard.nets[0].hit(n.ball.z, n.ball.y, clamp(n.v / 16, 0.15, 0.6) * sign(m.last ? (m.last.side ? -1 : 1) : 1)); break;
      case 'block': sound.block(near(0, n.ball.z)); if (ours) l.yard.nets[0].hit(n.ball.z, NET, 0.12); break;
      case 'mine': if (ours) sound.mine(near(n.man.x, n.man.z, 30) * 0.8); break;
      case 'throw': if (ours) this.spinUp(m, 'throw'); sound.tip(near(n.man.x, n.man.z, 30) * 0.5); break;
      case 'catch': sound.pass(0, near(n.man.x, n.man.z, 34) * 0.32); if (mine && this.mode === 'game' && n.man.human && !this.g.store.data.counts[SERVED]) this.g.hud.line('Joss', 'Your serve. Once to throw it up, once more when the rings meet.', 6); if (mine && this.mode === 'game' && n.man.human && l.joss.man && Math.random() < 0.6) l.joss.act(GESTURES.clap(0.8)); break;
      case 'pick': sound.step(0.7, near(n.man.x, n.man.z, 30), U.uSnow.value > 0.35); break;
      case 'jump': this.dust(l, n.man.x + at[0], n.man.z + at[1], 4, 0.9); break;
      case 'dive': sound.dive(near(n.man.x, n.man.z)); this.dust(l, n.man.x + at[0], n.man.z + at[1], 14, 1.7); break;
      case 'point': this.after(l, m, n, mine, loud); break;
      case 'lesson': if (mine && this.mode === 'lesson') { if (n.good) { sound.claps(1, 0.5, 0.6); l.joss.act(GESTURES.clap(0.9)); } this.note = n.step === 0 ? (n.good ? 'Again' : this.how()) : n.step === 1 && n.good ? 'Now over the net' : this.how(); if (n.good && n.step === 1) this.g.hud.line('Joss', 'Now one at the net. Hold, you jump by yourself. Let go at the top.', 5); } break;
    }
  }
  /** Faces after a point. */
  private after(l: Live, m: Match, n: Extract<News, { what: 'point' }>, mine: boolean, loud: number) {
    const bodies = m === l.m || mine ? [mine ? this.me : l.friend, l.joss, ...l.them] : l.busy.find((b) => b.m === m)!.b, win = bodies.slice(n.side * 2, n.side * 2 + 2), lose = bodies.slice(2 - n.side * 2, 4 - n.side * 2), kill = n.why === 'kill' || n.why === 'block' || n.why === 'ace' || n.why === 'tip';
    win.forEach((b, i) => { if (b === this.me && mine) { if (kill) b.act({ f: fist, t: -0.25, long: 1.1 }); return; } if (Math.random() < 0.75) b.act(kill && !i ? { f: fist, t: -0.3 - 0.2 * Math.random(), long: 1.1 } : GESTURES.clap(1.1 + 0.6 * Math.random())); });
    const argue = !mine ? false : n.side === 0 && l.pair.argue;
    lose.forEach((b, i) => { if (b === this.me) return; if (argue && i === 0) { b.act({ f: how, t: -0.5, long: 1.7 }); return; } if (b.man && b.man.busy > m.t) { b.act({ f: brush, t: -0.9, long: 2.4 }); return; } if (Math.random() < 0.4) b.act({ f: Math.random() < 0.5 ? how : tired, t: -0.3, long: 1.6 }); });
    if (!mine) return;
    l.score.write(m.pts[0], m.pts[1], this.row, l.p.id === 'field'); l.trail.clear();
    if (n.side === 0 && n.by.human && kill) this.stats.kills++;
    if (n.side === 0) sound.claps(min(5, 1 + l.watch.length + l.rest.length), 0.5 * loud, kill ? 1.4 : 0.8);
    for (const b of [...l.watch, ...l.rest, l.friend]) if (kill && !b.goal && b.rests === 'stand' && Math.random() < 0.6) b.act(GESTURES.clap(1.3));
    const [a, b] = m.pts; this.note = `${a}-${b}${this.row ? `, ${this.row} in a row` : ''}${m.won === null && a === 4 && b === 4 ? ', next one wins' : ''}`;
  }

  /** A game is over. */
  private won(l: Live) {
    const { g } = this, m = this.match, S = g.store.data;
    if (m.won === 0) {
      this.row++; S.counts[MINE] = this.row; g.store.touch(); this.stats.best = max(this.stats.best, this.row);
      l.score.write(m.pts[0], m.pts[1], this.row, l.p.id === 'field');
      this.note = this.row === 1 ? 'One pair beaten' : `${this.row} in a row`;
      sound.claps(min(5, 2 + l.watch.length + l.rest.length), 0.7, 2); l.joss.act(GESTURES.cheer(1.3));
      if (this.row >= 5 && !g.quests.has('kings')) g.quests.complete('kings');
      if (this.row >= 5 && this.row % 5 === 0) { this.go('five'); this.note = `${this.row} in a row`; l.joss.man = null; } else this.go('change');
      this.closed = 0;
      return;
    }
    // The row is over.
    const n = this.row; S.counts[MINE] = 0; this.row = 0; g.store.touch(); this.go('card');
    for (const b of l.them) b.act(GESTURES.clap(1.8));
    card(g).show({ title: 'King of the beach', big: String(n), unit: n === 1 ? 'pair' : 'pairs in a row', ...judge(g, 'volley', n), facts: [['Your kills', String(this.stats.kills)], ['Hard ones you got', String(this.stats.saves)], ['Longest rally', `${this.stats.long} times over the net`]], who: 'Joss', says: SAYS[n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : 3][Math.floor(Math.random() * 2)] }, 60);
    this.note = 'Winners stay on. Not us.';
  }
  /** Losers off, the next ones on, and a game with them. */
  private between(l: Live) {
    if (this.closed === 0 && this.modeT > 0.5) { this.closed = 1; this.change(l); }
    if (this.closed === 1 && this.modeT > 1.2 && l.next !== null && l.pair) { this.closed = 2; for (const b of l.rest) b.act(GESTURES.clap(1.8)); this.begin(1); this.note = `${this.row === 0 ? '' : this.row === 1 ? 'One beaten. ' : `${this.row} in a row. `}Next: ${l.pair.names.join(' and ')}`; }
  }
  /** Space on the card: a new row. */
  private again(l: Live) { this.stats = { kills: 0, saves: 0, best: 0, long: 0 }; this.row = 0; this.match.pts = [0, 0]; this.go('change'); this.closed = 0; this.note = 'First to five'; l.score.write(0, 0, 0, l.p.id === 'field'); }

  // ------------------------------------------------------------------- high five --
  /** Joss comes over and holds a hand up: beside the player as the picture shows them, so that neither hides the other. */
  private greet(l: Live) {
    const me = this.match.men[0], j = l.joss, side = this.cam.side, s = side ? (me.x > -1.7 ? -1 : 1) : me.z > 0 ? -1 : 1, x = me.x + (side ? 0.95 * s : 0), z = me.z + (side ? 0 : 0.95 * s);
    if (j.man || hypot((j.goal ?? j).x - x, (j.goal ?? j).z - z) < 0.3) return;
    j.send(x, z, side ? (s > 0 ? PI : 0) : s > 0 ? PI / 2 : -PI / 2, 'stand', 2.6);
  }
  private slap(l: Live) {
    const m = this.match, me = m.men[0], j = l.joss, d = hypot(me.x - j.x, me.z - j.z);
    if (d > 2.2) return;
    const a = Math.atan2(-(j.z - me.z), j.x - me.x), at = m.t + 0.5, go = (x: number, z: number, h: number) => ({ move: 'highfive' as const, at, x, z, face: h, held: false, loose: null, lift: 1, ball: { x: (me.x + j.x) / 2, y: 1.86, z: (me.z + j.z) / 2 } });
    me.face = a; me.doing = go(me.x, me.z, a); const q = m.men[1]; q.x = j.x; q.z = j.z; q.face = a + PI; q.doing = go(j.x, j.z, a + PI); q.vx = q.vz = 0; j.man = q; j.goal = null;
    this.slaps = at; this.go('change'); this.closed = 0; this.modeT = -1.2;
  }

  // ---------------------------------------------------------------- picture --
  /** From the side, because height is everything here; on an upright phone from behind. */
  private look(dt: number, cam: THREE.PerspectiveCamera) {
    const { g, cam: c } = this, l = this.on;
    if (!l) return false;
    const m = this.match, me = m.men[0], st = g.stage, wide = cam.aspect, side = c.side, b = m.where(B), y0 = l.f.y0, e = 1 - exp(-2.2 * dt);
    c.x += (clamp(b.x * 0.5 + me.x * 0.5, -8, 8) - c.x) * e; c.z += (clamp(me.z, -4, 4) - c.z) * e; c.push += ((me.doing && (me.doing.move === 'spike' || me.doing.move === 'tip' || me.doing.move === 'block') ? 1 : 0) - c.push) * (1 - exp(-3 * dt));
    c.k = min(1, c.k + dt / 0.9);
    let high: number;
    if (side) {
      // A little to our side of the net, so that the near post stands before the net and before nobody.
      const back = wide < 1.5 ? 16.2 : 15; to.set(...world(l.f, -1.2 + c.x * 0.09, back - 0.7 * c.push), y0 + 3.4); aimAt.set(...world(l.f, 0.1 + c.x * 0.16, 0), y0 + 1.6 + 0.15 * c.push); high = wide > 1.95 ? 40 : wide < 1.5 ? min(62, (atan(tan((74 * PI) / 360) / wide) * 360) / PI) : 46;
    } else { const H = l.p.half; to.set(...world(l.f, -H - 7 + clamp(me.x + H * 0.6, -3, 2) * 0.25, c.z * 0.5), y0 + 5); aimAt.set(...world(l.f, 0.6, c.z * 0.22), y0 + 0.9 + 0.3 * c.push); high = wide > 0.95 ? 44 : 55; }
    swap(to); swap(aimAt);
    aim.lookAt(to, aimAt, UP); turn.setFromRotationMatrix(aim);
    const k = smooth(0, 1, c.k); cam.position.lerpVectors(c.p, to, k); cam.quaternion.slerpQuaternions(c.q, turn, k);
    // The stage fits the lens to the shape of the screen; that is taken out again.
    const fov = g.settings.fov, base = (cam.fov * fov) / (fov + st.zoom), want = (high * fov) / base - fov;
    st.zoom += (want - st.zoom) * (1 - exp(-6 * dt)); cam.near = c.k < 0.7 ? 0.12 : 3.5; st.lens();
    return true;
  }

  private readonly arms = new Supple(1.3);
  private pose(dt: number) {
    const l = this.on; if (!l) return;
    const A = this.g.avatar as Avatar, b = this.me, [X, Z] = l.f.world(b.x, b.z);
    A.root.position.set(X, l.f.y(b.x, b.z) - 0.02, Z); A.root.rotation.set(0, l.f.turn(b.face), 0);
    A.snap(b.A.S.p); if (this.arms.settle(A.body, dt)) A.figure.set(A.body);
  }

  /** A little sand, or snow, where a foot comes down hard. */
  private dust(l: Live, x: number, z: number, n: number, up: number) { const [X, Z] = l.f.world(x, z), P = this.g.player; if (hypot(X - P.x, Z - P.z) > 40) return; const snow = U.uSnow.value > 0.35; this.g.fx.burst(X, l.f.y(x, z) + 0.05, Z, n, 0.9, { color: snow ? 0xf2f6fb : [0xe3c88f, 0xd8bb80, 0xeed7a4], size: snow ? 0.12 : 0.09, life: 0.5, up, fall: 8, alpha: 0.6 }); }
  /** The player's own steps sound and leave prints as they do everywhere. */
  private tread(l: Live, x: number, z: number, k: number, i: 0 | 1) { const { g } = this, [X, Z] = l.f.world(x, z); g.garage.tread.on = true; g.avatar.onstep?.(i, k, X, Z); if (k > 0.9) this.dust(l, x, z, 3, 0.8); }
  private step(l: Live, x: number, z: number, k: number) { const [X, Z] = l.f.world(x, z), n = audio.near(X, Z, 34); if (n > 0.01) sound.step(k, n, U.uSnow.value > 0.35); if (k > 0.6 && Math.random() < 0.6) this.dust(l, x, z, 2, 0.7); }
  private spinUp(m: Match, kind: string) { const a = m.heading, f = this.on?.f ?? this.near?.f; if (!f) return; const [u, v] = f.world(a[0], a[1]), [o, p] = f.world(0, 0), dx = u - o, dz = v - p, l = hypot(dx, dz) || 1; this.roll.set(dz / l, kind === 'serve' ? 0.02 : 0.2, -dx / l).normalize().multiplyScalar(kind === 'hit' ? 26 : kind === 'serve' ? 0.6 : 5); }

  // ------------------------------------------------------------------ every frame --
  private each(dt: number) {
    const { g } = this, P = g.player, on = this.on !== null && g.act === this.act;
    if (this.on && !on) { this.end(true); return; }
    for (const l of this.live.values()) {
      const d = hypot(l.p.x - P.x, l.p.z - P.z), playing = l === this.on;
      l.people.root.visible = l.ball.visible = d < 150;
      if (d > 150) continue;
      const run = playing ? (g.input.active ? dt : 0) : min(dt, 0.1);
      for (const n of l.yard.nets) n.update(run);
      if (!playing) this.idle(l, run, d);
      this.bodies(l, run, playing);
      this.ball(l, run, playing);
      if (playing) this.signs(l); else if (!g.act && g.settled && g.garage.walking && !P.swimming && d < 22) this.offer(l);
      for (const b of l.busy) {
        b.m.step(run); for (const n of b.m.news.splice(0)) this.hear(l, b.m, n, 0.5, b.at);
        if (b.m.phase === 'over') b.m.start();
      }
      if (l.flame) this.burn(l, dt);
    }
  }
  private offer(l: Live) {
    const P = this.g.player, [x, z] = l.f.local(P.x, P.z), d = hypot(max(0, abs(x) - l.p.half), max(0, abs(z) - WIDE));
    if (d > 2.6 || abs(P.y - l.f.y0) > 1.6) return;
    const n = this.g.store.data.counts[MINE] ?? 0;
    this.g.prompts.offer({ label: n ? `Join in, ${n} in a row` : 'Join in', dist: 2.45 + 0.05 * d, act: () => this.start(l) });
  }
  /** They play, have a break, and play again. */
  private idle(l: Live, dt: number, d: number) {
    l.since += dt;
    const q = this.g.stage.conditions, bad = q.rain > 0.45, m = l.m;
    if (l.idle === 'play') {
      if (d < 130) { m.step(dt); for (const n of m.news.splice(0)) this.hear(l, m, n, 0.7); }
      if (m.phase === 'over') m.start();
      if (m.phase === 'point' && (l.since > 75 || bad)) this.pause(l);
    } else if (l.since > 34 && !bad && !this.talking) this.softly(l);
  }
  /** Is somebody standing there talking to Joss? */
  private get talking() { const P = this.g.player; return !!this.g.locals.figure(this.local) && hypot(P.x - this.local.x, P.z - this.local.z) < 4; }

  private bodies(l: Live, dt: number, playing: boolean) {
    const m = playing ? this.match : l.m, b = m.where(B), t = m.t, ready = waits(m) ? 1 : 0.35, look = (q: Body) => (playing || l.idle === 'play' ? b : null) && q.rests !== 'gone' ? b : null;
    for (const q of playing ? [this.me, l.joss, ...l.them] : [l.friend, l.joss, ...l.them]) if (q.man) { q.holds = m.holds(q.man); q.calm = eases(m, q.man); } else q.holds = false;
    if (playing) this.me.update(dt, l.f, t, b, ready);
    // The other side of the net and whoever watches have the simple body, and from afar nobody has to be worked out.
    const eye = this.g.stage.camera.position, away = (x: number, z: number) => { const [X, Z] = l.f.world(x, z); return hypot(X - eye.x, Z - eye.z); }, far = away(0, 0) > 66;
    for (const q of [l.friend, l.joss, ...l.them, ...(l.next ?? []), ...l.rest, ...l.watch]) { q.far = far; if (q.person) q.person.simple = away(q.x, q.z) > 19.5; q.update(dt, l.f, t, look(q), ready); }
    // Joss himself is there while he can be talked to.
    const real = this.g.locals.figure(this.local), here = hypot(this.local.x - l.f.world(...JOSS_AT(l.p))[0], this.local.z - l.f.world(...JOSS_AT(l.p))[1]) < 1;
    if (this.near === l && !here) { [this.local.x, this.local.z] = l.f.world(...JOSS_AT(l.p)); this.local.yaw = l.f.yaw(faceOf(l.p)); this.local.folk = joss(l.cold); }
    l.joss.hide(!!real && here && !l.joss.man && !l.joss.goal);
    for (let i = l.watch.length - 1; i >= 0; i--) if (l.watch[i].rests === 'gone') { l.watch[i].leave(); l.watch.splice(i, 1); }
    this.frame++;
    for (const [k, c] of l.busy.entries()) {
      const e = c.m.where(E), d = away(...c.at), due = d < 14 || (this.frame + k) % 2 === 0; c.wait += dt;
      if (due) c.b.forEach((q, i) => { const n = c.m.men[i]; Q.x = n.x; Q.z = n.z; q.man = n; q.holds = c.m.holds(n); q.calm = eases(c.m, n); q.far = d > 66; q.person!.simple = d > 15; q.update(c.wait, off(l.f, c.at), c.m.t, e, waits(c.m) ? 1 : 0.35); });
      if (due) c.wait = 0;
      this.inHands(c.m, c.b, e); this.place(c.ball, off(l.f, c.at), this.follow(c.seen, e, c.m, dt), 1.3, null, dt);
    }
    l.people.update(this.g.stage.camera.position);
  }
  private place(o: THREE.Mesh, f: { world(x: number, z: number): [number, number]; y(x: number, z: number): number; y0: number }, b: P3, big: number, spin: THREE.Vector3 | null, dt: number) {
    const [X, Z] = f.world(b.x, b.z), low = clamp((1.2 - b.y) / 1.2); o.position.set(X, f.y0 + (f.y(b.x, b.z) - f.y0) * low + max(b.y, R * big), Z); o.scale.setScalar(R * big);
    if (spin) { const w = spin.length(); if (w > 0.01) { AX.copy(spin).divideScalar(w); this.spin.setFromAxisAngle(AX, w * dt); o.quaternion.premultiply(this.spin); } }
  }
  /** While somebody has it, it is between his hands, wherever his body has them. */
  private inHands(m: Match, bodies: Body[], o: P3) {
    const who = m.inHand; if (!who) return;
    const c = cos(who.face), s = sin(who.face), d = who.doing, g = d ? cradled(d.move, m.t - d.at, G3) : null, h = bodies[who.id].A.S.p.hands, x = g ? g[0] : (h[0][0] + h[1][0]) / 2 + 0.09, z = g ? g[2] : (h[0][2] + h[1][2]) / 2;
    o.x = who.x + c * x + s * z; o.y = g ? g[1] : (h[0][1] + h[1][1]) / 2 + 0.05; o.z = who.z - s * x + c * z;
  }
  /** From hand to hand without a jump. */
  private follow(q: Seen, b: P3, m: Match | null, dt: number): P3 {
    const from = !m ? 'lies' : m.inHand ? `hands ${m.inHand.id}` : m.heading[0] || m.heading[1] ? 'flies' : 'free';
    if (from !== q.from && q.y >= 0 && !(from === 'flies' && q.from === 'free')) { q.dx = q.x - b.x; q.dy = q.y - b.y; q.dz = q.z - b.z; const l = hypot(q.dx, q.dy, q.dz); q.k = 0; q.long = clamp(l / 9, 0.1, 0.9); }
    q.from = from; q.k = min(1, q.k + dt / q.long);
    if (q.k < 1) { const e = 1 - smooth(0, 1, q.k), up = q.long > 0.3 ? 2.4 * q.long * q.k * (1 - q.k) : 0; b.x += q.dx * e; b.y += q.dy * e + up; b.z += q.dz * e; }
    q.x = b.x; q.y = b.y; q.z = b.z;
    return b;
  }
  private ball(l: Live, dt: number, playing: boolean) {
    const m = playing ? this.match : l.m, b = m.where(B), small = this.g.input.touch ? 1.7 : 1.4, rest = l.idle === 'break' && !playing;
    if (rest) { const [x, z] = JOSS_AT(l.p); b.x = x + 0.5; b.z = z + 0.4; b.y = R; } else this.inHands(m, [playing ? this.me : l.friend, l.joss, ...l.them], b);
    this.follow(l.seen, b, rest ? null : m, dt);
    this.place(l.ball, l.f, b, small, m.heading[0] ? this.roll : null, dt);
    if (playing) { const a = m.arc, o = l.ball.position; if (a && m.phase === 'rally' && a.speed > 9.5) l.trail.add(o.x, o.y, o.z, 0.25); else if (l.trail.length) l.trail.clear(); l.trail.draw(this.g.stage.camera.position, 0.007, 0.05, 0.5); }
  }

  /** Rings, the shadow and the line of the ball, and where one aims. */
  private signs(l: Live) {
    const m = this.match, S = l.signs, f = l.f, o = l.ball.position, cam = this.g.stage.camera, b = l.seen, up = b.y, p = m.plan, touch = this.g.input.touch, px = pixels(o, cam);
    const flat = (i: number, x: number, z: number, size: number, a: number, c: readonly number[], t = 0.03, fill = 0) => { const [X, Z] = f.world(x, z); S.put(i, X, f.y(x, z) + 0.035, Z, size, a, c, t, fill); };
    flat(SHADE, b.x, b.z, 0.17 + 0.03 * up, 0.9 / (1 + 0.16 * up), PALE);
    if (up > 4 && m.arc) { const [X, Z] = f.world(b.x, b.z); S.put(LINE, X, o.y - 0.2, Z, 0.8 / px, 0.32 * smooth(4, 4.6, up), PALE, f.y(b.x, b.z)); } else S.hide(LINE);
    const due = m.due, left = due === null ? 9 : due - m.t, mine = !!p?.man.human;
    // Where it comes down on our side: gold is yours, grey is Joss's.
    if (p && p.man.side === 0 && (m.phase === 'rally' || m.phase === 'lesson') && m.arc) { const k = p.at - m.t; flat(LAND, p.ball.x, p.ball.z, 0.42 + 0.22 * clamp(k / 1.2), (p.out ? 0.35 : mine ? 0.95 : 0.6) * smooth(0, 0.15, m.t - m.arc.t), mine ? GOLD : GREY, mine ? 0.075 : 0.05, mine ? 0.16 : 0); } else S.hide(LAND);
    const to = m.aimed(B2); if (to) flat(AIM, to.x, to.z, 0.55, 0.75, PALE); else S.hide(AIM);
    // The white ring closes onto the thin gold one, which lights up shortly before.
    const R0 = max(0.23, (touch ? 17 : 13) / px), hot = left < 0.2;
    if (due !== null && left < RING + 0.12 && left > -0.22) {
      const a = smooth(RING + 0.12, RING - 0.1, left);
      S.put(GOAL, o.x, o.y, o.z, R0, a, GOLD, hot ? 0.12 : 0.055, hot ? 0.38 : 0); S.put(CLOSE, o.x, o.y, o.z, max(R0 * 0.5, R0 + left * 1.35), a * (left < -0.05 ? 0.5 : 1), PALE, 0.05 / (1 + max(0, left) * 3));
    } else if (this.let.t < 0.34) {
      const L = this.let, k = 1 - L.t / 0.34;
      S.put(GOAL, o.x, o.y, o.z, R0 * (1 + (1 - k) * (L.q === 2 ? 0.9 : 0.25)), k, L.q ? GOLD : GREY, L.q === 2 ? 0.14 : 0.07, L.q === 2 ? 0.4 * k : 0); if (L.q < 2) S.put(CLOSE, o.x, o.y, o.z, max(R0 * 0.45, R0 - L.size * 1.35), k * 0.9, L.q ? PALE : GREY, 0.05); else S.hide(CLOSE);
    } else { S.hide(GOAL); S.hide(CLOSE); }
  }

  private burn(l: Live, dt: number) {
    const [x, z] = l.p.fire!, [X, Z] = l.f.world(x, z), y = l.f.y(x, z), t = U.uTime.value, m = l.flame!, P = this.g.player;
    m.position.set(X, y + 0.62, Z); m.rotation.y = t * 1.7; m.scale.set(1 + 0.12 * sin(t * 17), 0.85 + 0.2 * sin(t * 11) + 0.12 * sin(t * 23), 1 + 0.1 * sin(t * 13));
    if ((l.spark -= dt) > 0) return; l.spark = 0.05 + 0.16 * Math.random();
    const near = hypot(X - P.x, Z - P.z); if (near > 60) return;
    this.g.fx.add(X + (Math.random() - 0.5) * 0.3, y + 1.0, Z + (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.5, 1.2 + Math.random(), (Math.random() - 0.5) * 0.5, 0.8, 0.045, 0xffb040, 1, 0, 0.6); if (Math.random() < 0.25) this.g.fx.add(X, y + 1.3, Z, 0.25, 0.7, 0.1, 2.4, 0.35, 0x8a8f96, 0.16, 0.3, 0);
    sound.fire(audio.near(X, Z, 24));
  }
}
/** Does everybody stand ready: is the ball in play, or about to be? */
const waits = (m: Match) => m.phase === 'rally' || m.phase === 'toss' || m.phase === 'lesson' || (m.phase === 'ready' && m.holds(m.serving));
/** Has this one nothing to do but walk and stand about? Whoever serves walks to the line, and Joss throws the balls of the lesson without hurry. */
const eases = (m: Match, k: Man) => (m.phase === 'lesson' ? k.id > 0 : !waits(m) || (m.phase === 'ready' && k === m.serving));
/** Where Joss stands in a break: beside the post on the far side. */
const JOSS_AT = (p: Place): [number, number] => [-1.7, p.side - 0.1], faceOf = (_p: Place) => -PI / 2 + 0.25;
const SAYS = [['They were good. Or we were cold. Again?', 'Everybody starts at zero. Again?'], ['The wind did that. Again?', 'My knees say sit down. I say again.'], ['Now that was a streak. Again?', 'People stopped to watch. Two, I think.'], ['I’ll tell this one at home.', 'Nobody here has seen that before. Well, I have.']];
/** The frame of a net beside the court. */
const off = (f: Frame, at: [number, number]): Frame => { NEAR.world = (x: number, z: number) => f.world(x + at[0], z + at[1]); NEAR.y = (x: number, z: number) => f.y(x + at[0], z + at[1]); NEAR.y0 = f.y0; NEAR.yaw = (h: number) => f.yaw(h); return NEAR as unknown as Frame; };
const NEAR = {} as { world: Frame['world']; y: Frame['y']; y0: number; yaw: Frame['yaw'] };
const world = (f: Frame, x: number, z: number): [number, number] => f.world(x, z);
/** (x, z, y) as they were put in, to (x, y, z). */
const swap = (v: THREE.Vector3) => { const y = v.z; v.z = v.y; v.y = y; };
const pixels = (o: THREE.Vector3, cam: THREE.PerspectiveCamera) => innerHeight / (2 * tan((cam.fov * PI) / 360) * max(1, o.distanceTo(cam.position)));
function shuffle(n: number) { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** Three tongues of fire. */
function flames(): THREE.Mesh { const g = new THREE.BufferGeometry(), P: number[] = [], C: number[] = []; for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2, r = i ? 0.12 : 0, h = i ? 0.42 + 0.1 * (i % 3) : 0.72, x = cos(a) * r, z = sin(a) * r, w = 0.11; for (let k = 0; k < 5; k++) { const b = (k / 5) * PI * 2, c = ((k + 1) / 5) * PI * 2; P.push(x + cos(c) * w, 0, z + sin(c) * w, x + cos(b) * w, 0, z + sin(b) * w, x * 1.3, h, z * 1.3); C.push(1, 0.78, 0.3, 1, 0.78, 0.3, 1, 0.3, 0.05); } } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }); m.userData.own = true; const o = new THREE.Mesh(g, m); o.name = 'flames'; return o; }
const B: P3 = { x: 0, y: 0, z: 0 }, B2: P3 = { x: 0, y: 0, z: 0 }, E: P3 = { x: 0, y: 0, z: 0 }, Q = { x: 0, z: 0 }, G3: [number, number, number] = [0, 0, 0], AX = new THREE.Vector3();
const to = new THREE.Vector3(), aimAt = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), aim = new THREE.Matrix4(), turn = new THREE.Quaternion();
