import * as THREE from 'three';
import { audio } from '../../core/audio';
import { key } from '../../core/input';
import type { Act, Game } from '../../game/game';
import type { Pastime } from '../../game/games';
import type { Local } from '../../game/locals';
import { EYE } from '../../player/player';
import { U } from '../../render/materials';
import { People, type Folk, type Person } from '../../render/people';
import { card, judge, type Result } from '../../ui/card';
import type { Shape } from '../../world/build/shape';
import { Cast, FELT } from './cast';
import { PICKLE as PADDLES, TENNIS as COURT, type Court, type Group } from './data';
import { Athlete, type Ground } from './figure';
import { HOSTS, pick, type Host } from './hosts';
import { blade, marks, NETS, paddle, plain, postAt, racket } from './look';
import { L, PICKLE, Rally, skill, TENNIS, type Around, type Event, type Kind, type Path, type Stroke } from './rally';
import { CROSS, FLASH, LAND, MARK, RING, SHADE, Signs, SOLES, WORDS } from './signs';
import { strings } from './strings';
import { ARRIVE } from './places';
import { LONG, PADDLE } from './strokes';

const { sin, tan, PI, min, max, hypot, atan, atan2, abs, sign } = Math;
const smooth = (a: number, b: number, x: number) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const turnTo = (from: number, to: number) => { const d = (to - from) % (PI * 2); return d > PI ? d - PI * 2 : d < -PI ? d + PI * 2 : d; };
type V = [number, number, number];

const STOP = key('KeyE', 'E', 'Stop'), SOFT = key('KeyC', 'C', 'Soft'), /** The same three all the time: on a phone each button stays where it is, and nobody stops a game who only wanted to play a soft ball. */ SERVE = [key('Space', 'Space', 'Serve'), SOFT, STOP], HIT = [key('Space', 'Space', 'Swing'), SOFT, STOP], AGAIN = [key('Space', 'Space', 'Again'), key('KeyE', 'E', 'Leave')];
/** Signs on the court, in the order in which they lie on top of each other. */
const S = { shade: 0, land: 1, stand: 2, aim: 3, count: 4, word: 5, spot: 6, goal: 7, ring: 8, flash: 9 }, KINDS: (number | [number, number])[] = [SHADE, LAND, SOLES, CROSS, [WORDS, 0], [WORDS, 1], MARK, RING, RING, FLASH];
/** Old balls that stay lying about, and rackets that lean on net posts around the player. */
const OLD = 3, KITS = 3;
/** Parts of a cast: the player's racket and the balls, what leans on the posts, the partner's racket and the ball he plays with while he waits, then two rackets and a ball for every pair. */
const BALLS = 1, KIT = BALLS + OLD + 1, MATE = KIT + KITS * 2, PAIRS = MATE + 2;
const RED = 0xc8432f;
/** Where pickleball is played, by a point near the court that the pin leads to. */
const PICKLES: [name: string, x: number, z: number][] = [['Throop Street', -802.6, 1287.6], ['Throop Street, south', -945.45, 764.46], ['Elston, beside the tennis hall', -2353.6, -741.2], ['Roof by the ballpark', -694.8, -3136.7], ['Oz Park', 467.2, -42.5]];

/** A court seen by the near player of a game: x toward the net, z to the right. `end` -1 mirrors it for someone on the other side. */
class Frame implements Ground {
  constructor(readonly court: Court, readonly end: 1 | -1, private g: Game) {}
  world(x: number, z: number) { return this.court.world(x * this.end, z * this.end); }
  dir(x: number, z: number) { return this.court.dir(x * this.end, z * this.end); }
  local(x: number, z: number): [number, number] { const [u, v] = this.court.local(x, z); return [u * this.end, v * this.end]; }
  yaw(face: number) { return this.court.yaw(face * this.end); }
  /** Height of the ground: the paving, or whatever comes after it. */
  y(x: number, z: number) { const [a, b] = this.world(x, z), c = this.court; return c.off(a, b) === 0 ? c.at(a, b) : this.g.world.floor(a, b, c.y(0, 0) + 0.8).y; }
}

/** What is special about a place: its floor, what stands around the court, the wind, a room. */
export interface Place {
  /** Another bounce, or feet that slide. */
  floor?: 'clay' | 'fast';
  /** Metres beyond the lines at which a fence stops the ball: behind the ends, at the sides, and its height. Counted in the court's own frame: +x, -x, +z, -z. */
  fence?: [number, number, number, number, number];
  /** The edge of a roof, in the same way. */
  edge?: [number, number, number, number];
  /** Both hold for the court where the regular waits. This gives them for any court of the place. */
  at?: (c: Court) => Pick<Place, 'fence' | 'edge'>;
  /** The wind moves the ball. */
  windy?: boolean;
  /** Indoors: no weather, and an echo. */
  hall?: boolean;
}

/** Whoever plays with the player: a regular, or somebody nobody knows. */
interface Mate {
  body: Athlete;
  /** A figure of the tennis courts, and the regular when they are around. */
  own: Person; host: Host | null; local: Local | null;
  /** The figure that is moved now, and whether it is borrowed from the locals. */
  who: Person; lent: boolean;
  x: number; z: number; yaw: number; vx: number; vz: number; home: V; spot: Court;
  waved: boolean;
  /** Waiting: has he picked his ball up, what comes next, and seconds until then. */
  has: boolean; next: number; idle: number;
}
interface Pair { court: Court; rally: Rally; frame: Frame; bodies: [Athlete, Athlete]; who: [Person, Person]; on: boolean; fresh: boolean; from: number }
/** The tennis or the pickleball courts of one group while the map around them is loaded. */
interface Yard {
  group: Group; courts: Court[]; kind: 'tennis' | 'pickle'; place: Place; cast: Cast; signs: Signs; mate: Mate; pairs: Pair[];
  count: { mine: number; mate: number; pairs: number };
  /** Where the player was when the rackets were last dealt out, and the court whose racket is in use. */
  dealt: { x: number; z: number; taken: Court | null; pairs: number };
}

/** Tennis and pickleball on all courts of the city: just hitting, or points against somebody. */
export class Tennis {
  private yards: Yard[] = [];
  private yard: Yard | null = null;
  private frame: Frame | null = null;
  private rally = new Rally();
  private me = new Athlete(11);
  private act: Act;
  private crew: People;
  private note = '';
  /** The rule about the bounce has been chalked in this point. */
  private told = false;
  /** Balls hit one after the other, for whoever is shown where to stand; and the ball that was thrown up came down again. */
  private inrow = 0; private caught = false;
  private t = 0;
  /** The first time with a coach: which of three balls. 0: no lesson. */
  private lesson = 0;
  /** The key that is down for a stroke. */
  private down = '';
  /** Camera: how far the move to the court's own view has come, and where it started. */
  private cam = { k: 0, p: new THREE.Vector3(), q: new THREE.Quaternion(), z: 0, x: 0, side: 0, up: 0 };
  private view = 'first' as 'first' | 'third';
  private old: { path: Path; frame: Frame }[] = [];
  private said = false;
  /** Still running to the baseline from the net. */
  private coming = false;
  /** Seconds the player has been pushing against the edge, to walk away. */
  private away = 0;
  /** Seconds since the count changed, whether it is more than ever before, the word on the ground, the mark of a ball, the flash of a perfect hit. */
  private fresh = 9; private record = false; private word = { t: 9, x: 0, z: 0 }; private spot = { t: 9, x: 0, z: 0 }; private flash = 9;
  private rounds = 0;
  private shown = '';

  constructor(private g: Game) {
    g.games.add(
      { id: 'tennis', name: 'Tennis rally', say: (n) => `a rally of ${n}`, medals: [12, 25, 50], x: 602.2, z: -3380.6, look: [599.7, -3382.5] },
      { id: 'tennis-points', name: 'Tennis for points', say: (n) => (n === 1 ? '1 win' : `${n} wins in a row`), medals: [2, 5, 9], x: 602.2, z: -3380.6, look: [599.7, -3382.5] },
      { id: 'pickle', name: 'Pickleball', say: (n) => (n === 1 ? '1 win' : `${n} wins in a row`), medals: [2, 5, 9], x: -802.6, z: 1284, look: [-802.6, 1287.6] },
    );
    this.act = { title: 'Tennis', keys: SERVE, easy: true, asks: () => this.asks(), moves: true, /* or running for a ball would answer the question with leaving */ update: (dt) => this.update(dt), view: (dt, cam) => this.look(dt, cam), pose: (dt) => this.pose(dt), cancel: () => this.end() };
    this.crew = new People(24, 170, 42);
    g.stage.scene.add(this.crew.root);
    g.each.push((dt) => this.each(dt));
  }

  /** Where on the map all this can be played: the pins end at the net, beside whoever waits there. */
  pins(groups: Group[]) {
    const { g } = this, at = (name: string, c: Court) => { const [x, z] = c.world(-1.1, -c.side * (c.w + 0.3)), look = c.world(1.6, -c.side * (c.w - 0.6)); return { name, x, z, look }; }, set = (id: string, spots: NonNullable<Pastime['spots']>) => { const p = g.games.list.find((q) => q.id === id)!; p.spots = [...(p.spots ?? []), ...spots]; };
    const all = groups.flatMap((q) => q.courts), jump = (id: string, name: string) => { const a = (ARRIVE as unknown as Record<string, [number, number, [number, number]]>)[id]; return a ? { name, x: a[0], z: a[1], look: a[2] } : null; };
    const hosts = HOSTS.flatMap((h) => { const c = all.find((q) => q.kind === COURT && hypot(q.x - h.x, q.z - h.z) < 12), j = jump(h.id, h.place); return j ? [j] : c ? [at(h.place, c)] : []; });
    set('tennis', hosts); set('tennis-points', hosts);
    set('pickle', PICKLES.flatMap(([name, x, z]) => { const c = all.filter((q) => q.kind === PADDLES).reduce<Court | null>((a, q) => (hypot(q.x - x, q.z - z) < (a ? hypot(a.x - x, a.z - z) : 60) ? q : a), null), j = /ballpark/.test(name) ? jump('ballpark', name) : null; return j ? [j] : c ? [at(name, c)] : []; }));
  }

  /** Winter: everybody wears long sleeves, and the ball is orange. */
  get cold() { return U.uSnow.value > 0.05 || U.uLeaf.value < 0.25; }

  /** The courts of a group have appeared. Gives what to add to the scene. */
  open(group: Group, place: Place = {}): { meshes: THREE.Mesh[]; close: () => void } | null {
    const all = [this.lay(group, group.courts.filter((c) => c.kind === COURT && c.l > 11), 'tennis', place), this.lay(group, group.courts.filter((c) => c.kind === PADDLES), 'pickle', place)].filter((y): y is Yard => !!y);
    if (!all.length) return null;
    return { meshes: all.flatMap((y) => [y.cast.mesh, y.signs.mesh]), close: () => { for (const y of all) this.close(y); } };
  }
  private lay(group: Group, all: Court[], kind: 'tennis' | 'pickle', place: Place): Yard | null {
    // The edge of the map runs across some of them. Nobody plays where a wide ball would lead out of it.
    const W = this.g.world, courts = all.filter((c) => [1, -1].every((a) => [1, -1].every((b) => W.inPlay(...c.world(a * (c.l + 3), b * (c.w + 1.5))))));
    if (!courts.length) return null;
    const { g } = this, P = g.player, cold = this.cold && !place.hall, tennis = kind === 'tennis';
    const host = tennis ? HOSTS.find((h) => courts.some((c) => hypot(c.x - h.x, c.z - h.z) < 12)) ?? null : null, local = host ? g.locals.list.find((l) => l.id === host.id) ?? null : null;
    // The partner waits at the court that the player is walking up to, a regular always at the same one.
    const spot = (host && courts.find((c) => hypot(c.x - host.x, c.z - host.z) < 12)) ?? courts.reduce((p, q) => (p.off(P.x, P.z) <= q.off(P.x, P.z) ? p : q)), home = this.home(spot, 1);
    // Others play farther along, where there is room for them.
    const rest = courts.filter((c) => c !== spot && hypot(c.x - spot.x, c.z - spot.z) > (tennis ? 20 : 9)), pairs: Pair[] = [], day = Math.floor(Date.now() / 86400000), many = !rest.length || (tennis && courts.length < 4) ? 0 : tennis ? 1 : courts.length > 9 ? 3 : 1;
    for (let i = 0; i < many && rest.length; i++) {
      const c = rest.splice((group.id * 3 + day + i * 5) % rest.length, 1)[0], f = new Frame(c, 1, g), r = new Rally(Math.random, 'both', this.kind(c, kind, place));
      pairs.push({ court: c, rally: r, frame: f, bodies: [this.player(group.id + i * 2 + 31, kind), this.player(group.id + i * 2 + 32, kind)], who: [this.somebody(group.id * 5 + i * 14 + 7, cold), this.somebody(group.id * 5 + i * 14 + 14, cold)], on: false, fresh: true, from: 0 });
    }
    const ball = (S: Shape, n: number) => S.ball(0, 0, 0, tennis ? 0.034 : 0.038, tennis ? 0.034 : 0.038, tennis ? 0.034 : 0.038, n, tennis ? (cold ? 0xf07a2a : 0xd6e64a) : cold ? 0xf07a2a : 0xe9e13c, FELT), bat = tennis ? (S: Shape) => racket(S, RED) : (S: Shape) => paddle(S, 0x2f6f9c), other = (c: number, far = false) => tennis ? (S: Shape) => plain(S, c, far ? 7 : 12) : (S: Shape) => paddle(S, c, true);
    const parts = [bat, ...Array.from({ length: OLD + 1 }, () => (S: Shape) => ball(S, 8)), ...Array.from({ length: KITS * 2 }, (_, i) => (S: Shape) => { if (i % 2) for (const [u, v] of [[0.32, 0.13], [0.4, 0.25]]) { S.ball(u, 0.034, v, 0.034, 0.034, 0.034, 5, cold ? 0xf07a2a : 0xd4e157, FELT); } else other(tennis ? RED : 0x2f6f9c)(S); }), other([0x3f6f8f, 0x6a5a9a, 0x2f7a5a][group.id % 3]), (S: Shape) => ball(S, 6), ...pairs.flatMap((_, i) => [other(0x5a6470, true), other(i % 2 ? 0x7a5a4a : 0x4a6a5a, true), (S: Shape) => ball(S, 6)])];
    const shadow = tennis ? blade : (S: Shape) => { S.box(0, 0.25, 0, 0.012, 0.28, 0.2, 0, 0, ''); }, cast = new Cast(parts, group.x, group.z, [[0, shadow], [MATE, shadow], ...pairs.flatMap((_, i): [number, (S: Shape) => void][] => [[PAIRS + i * 3, shadow], [PAIRS + i * 3 + 1, shadow]])]), n = cast.ends;
    const own = this.somebody(group.id * 5 + (tennis ? 0 : 3), cold), signs = new Signs(KINDS), [hx, hy, hz] = home;
    Object.assign(own, { x: hx, y: hy, z: hz, yaw: spot.yaw(1) + 0.9 });
    const y: Yard = {
      group, courts, kind, place, cast, signs, pairs,
      mate: { body: this.player(group.id + 3, kind), own, host: local ? host : null, local, who: own, lent: false, x: hx, z: hz, yaw: spot.yaw(1) + 0.9, vx: 0, vz: 0, home, spot, waved: false, has: !tennis, next: 0, idle: 0.5 },
      count: { mine: n[KIT - 1], mate: n[MATE + 1], pairs: n[n.length - 1] }, dealt: { x: 1e9, z: 0, taken: null, pairs: -1 },
    };
    own.bones = y.mate.body.bones;
    if (local) local.then ??= () => { this.later = { l: local, t: 2.6 }; };
    for (const p of pairs) p.who.forEach((w, i) => { w.bones = p.bodies[i].bones; w.hidden = true; });
    cast.mesh.userData.court = y; cast.mesh.userData.tennis = this; // for the hall, which lays a soft shadow under the partner, and for the tests
    this.yards.push(y);
    return y;
  }
  private close(y: Yard) {
    if (this.yard === y) { if (this.g.act === this.act) this.g.act = null; this.end(); }
    this.release(y);
    this.yards.splice(this.yards.indexOf(y), 1);
    for (const p of [y.mate.own, ...y.pairs.flatMap((q) => q.who)]) this.crew.remove(p);
    y.cast.dispose(); y.signs.dispose();
  }

  private player(seed: number, kind: 'tennis' | 'pickle') { const a = new Athlete(seed); a.long = kind === 'tennis' ? LONG : PADDLE; return a; }
  /** Somebody in plain clothes, always the same one for the same number. */
  private somebody(n: number, cold: boolean) {
    const f: Folk = { skin: [0xc78a5f, 0xe3ad88, 0x704327, 0x9a6038, 0xf3cfb3][n % 5], hair: [0x2c1f18, 0x1f1a19, 0x7a5232, 0xa9a7a3][(n >> 1) % 4], top: [0xb9bdb4, 0xbfb49c, 0x9fb0bd, 0xb8aaa2, 0x8fa08c][(n * 3) % 5], low: [0x5b6168, 0x6d675c, 0x4f5a66][n % 3], accent: [0x7f8478, 0x6f7a86, 0x8a6f5f][n % 3], wear: (cold ? 8 | 16 : n % 2 ? 1 : 0) | (n % 5 === 2 ? 2 : 0) };
    return this.crew.add({ x: 0, y: -50, z: 0, yaw: 0, folk: f, scale: 0.97 + (n % 5) * 0.015 });
  }
  /** Beside the net, on the side away from the racket. */
  private home(c: Court, end: number): V { const [x, z] = c.world(1.6 * end, -c.side * (c.w - 0.6)); return [x, c.at(x, z), z]; }

  /** The rules and the bounce on a court. */
  private kind(c: Court, k: 'tennis' | 'pickle', p: Place): Kind {
    const K = k === 'tennis' ? TENNIS : PICKLE, q = p.floor;
    void c;
    return q === 'clay' ? { ...K, up: 0.74, on: 0.62 } : q === 'fast' ? { ...K, on: 0.8 } : K;
  }
  /** Fence, edge and wind as the near player sees them. */
  private around(f: Frame, own: Place): Around {
    const p = own.at ? { ...own, ...own.at(f.court) } : own, c = f.court, o: Around = {}, turn = (q: number[]): [number, number, number, number] => (f.end > 0 ? [-c.l - q[1], c.l + q[0], -c.w - q[3], c.w + q[2]] : [-c.l - q[0], c.l + q[1], -c.w - q[2], c.w + q[3]]);
    if (p.fence) o.fence = [...turn(p.fence), p.fence[4]];
    if (p.edge) o.edge = turn(p.edge);
    if (p.windy) { // the ball is moved by up to 80 cm on its way
      const [wx, wz] = this.g.stage.conditions.wind, [ax, az] = f.dir(1, 0), [bx, bz] = f.dir(0, 1), v = hypot(wx, wz) || 1, k = min(0.82, v * 0.11) / v;
      o.wx = (wx * ax + wz * az) * k; o.wz = (wx * bx + wz * bz) * k;
    }
    return o;
  }

  // --------------------------------------------------------------------- beginning --
  /** Is the regular of this place here right now? */
  private regular(y: Yard): Host | null { const m = y.mate; return m.host && m.local && this.g.locals.figure(m.local) ? m.host : null; }
  /** How strong whoever plays here is: a regular, or on a pickleball court somebody else every day. And every win in a row makes the next one a bit better. */
  private strength(y: Yard) { const h = this.regular(y), day = Math.floor(Date.now() / 86400000); return (h ? h.s : 0.12 + 0.09 * ((y.group.id * 7 + day * 3) % 6)) + 0.12 * this.row(y); }
  private row(y: Yard) { return this.g.store.data.counts[`row:${y.kind}`] ?? 0; }
  private setRow(y: Yard, n: number) { this.g.store.data.counts[`row:${y.kind}`] = n; this.g.store.touch(); }

  /** At the net: what is it going to be? The last answer comes first. */
  async ask(y: Yard, court: Court) {
    const { g } = this, h = this.regular(y), C = g.store.data.counts;
    if (!h && y.kind === 'tennis') { this.start(y, court, 'hit'); return; }
    const first = !!h && !C['tennis:lesson'] && (h.id === 'dana' || (!g.games.best('tennis') && !this.row(y))), points = (C['tennis:mode'] ?? 0) === 1, list = [...(first ? ['Three balls to learn it'] : []), ...(points ? ['Points', 'Just hitting'] : ['Just hitting', 'Points'])], n = this.row(y);
    const i = await g.ask(h?.name ?? 'At the net', first ? (h.id === 'dana' ? 'New here? I throw three, and you hit them.' : `${h.ask} Or shall I throw you three first?`) : h ? (n > 1 ? `${n} in a row, I hear. ${h.ask}` : h.ask) : 'Somebody is up for a game.', list, 'Not now');
    if (i === null || g.act || !this.yards.includes(y)) return;
    if (first && !i) { this.start(y, court, 'hit', 1); return; }
    const mode = list[i] === 'Points' ? 'points' : 'hit';
    C['tennis:mode'] = mode === 'points' ? 1 : 0; g.store.touch();
    this.start(y, court, mode);
  }

  /** After a word with a regular comes the question, once the word has been read. */
  private later: { l: Local; t: number } | null = null;
  private invite(dt: number) {
    const { g, later } = this, P = g.player;
    if (!later || (later.t -= dt) > 0) return;
    this.later = null;
    const y = this.yards.find((q) => q.mate.local === later.l);
    if (y && !g.act && g.question.root.hidden && g.input.active && this.regular(y) && hypot(P.x - later.l.x, P.z - later.l.z) < 4) void this.ask(y, y.mate.spot);
  }

  private start(y: Yard, court: Court, mode: 'hit' | 'points', lesson = 0) {
    const { g } = this, P = g.player, [u] = court.local(P.x, P.z), end = u > 0 ? -1 : 1, f = new Frame(court, end, g), K = this.kind(court, y.kind, y.place), r = (this.rally = new Rally(Math.random, mode, K)), m = y.mate, C = g.stage.camera;
    g.garage.makeRoom((x, z) => court.off(x, z)); // what stands on the paving
    this.leaving = false; this.yard = y; this.frame = f; this.learn(lesson); this.down = ''; this.inrow = 0; this.caught = false; r.hints = !g.store.data.counts['tennis:stands'];
    this.borrow(y); y.mate.who.keen = true; y.cast.hide(MATE + 1);
    [r.near.x, r.near.z] = f.local(P.x, P.z);
    [r.far.x, r.far.z] = f.local(m.x, m.z);
    // Whoever plays with him jogs over from the side when he was farther off, and around the post when he is on this side of the net.
    if (hypot(r.far.x - 6, r.far.z) > 16) { r.far.x = 5; r.far.z = sign(r.far.z || 1) * 9.5; }
    r.rush = 1.25; r.around = this.around(f, y.place); r.grip = y.place.floor === 'clay' ? 7 : 13;
    r.wide = court.w + min(2.2, max(0.4, min(court.m[2], court.m[3]) - 0.35)); r.back = min(K.id === 'pickle' ? 2.1 : 4.2, max(1, court.m[end > 0 ? 1 : 0] - 0.5));
    // Benches and baskets stay where they are, and so does the net of the next court.
    for (let u = -K.L - r.back; u < -1.8; u += 0.45) for (const q of [1, -1]) for (let v = court.w - 0.4; v < r.wide; v += 0.2) if (!this.clear(f, u, v * q)) r.wide = max(court.w - 0.4, v - 0.3);
    const post = postAt(court), way = sign(r.far.z || 1); r.round = post + ([0.55, 0.42, 0.7, 0.32, 0.85, 1.1].find((d) => [-0.8, -0.3, 0.3, 0.8].every((u) => this.clear(f, u, way * (post + d)))) ?? 0.4);
    if (mode === 'points') r.begin(this.rounds++ % 2 ? -1 : 1);
    this.level(y, r);
    const me = this.me; me.reset(); me.feel(''); m.body.feel(''); me.long = m.body.long; me.clay = m.body.clay = y.place.floor === 'clay';
    me.onstep = (x, z, n, slide) => this.stepped(y, x, z, n, slide, 1); m.body.onstep = (x, z, n, slide) => this.stepped(y, x, z, n, slide, 0.7);
    for (const a of [me, m.body]) a.manners.onball = (what) => this.touched(y, a, what);
    this.old = []; this.coming = mode === 'hit'; this.t = this.away = this.second = 0; this.said = false; this.shown = ''; this.word.t = this.spot.t = this.flash = this.fresh = 9;
    this.view = g.store.data.camera.foot;
    this.cam.k = this.cam.side = this.cam.x = this.cam.up = 0; this.cam.p.copy(C.position); this.cam.q.copy(C.quaternion);
    this.act.title = y.kind === 'tennis' ? 'Tennis' : 'Pickleball'; this.act.game = y.kind === 'pickle' ? 'pickle' : mode === 'points' ? 'tennis-points' : 'tennis';
    const best = g.games.best('tennis');
    this.note = mode === 'points' ? this.stake(y) : best && best > 4 && y.kind === 'tennis' ? `Best rally ${best}` : this.how;
    this.swung = null; this.twice = false; if (lesson) this.teach(1);
    strings.room(y.place.hall ? 1 : 0);
    card(g).close();
    P.autoRun = false;
    marks.over(court, y.place.floor === 'clay');
    g.act = this.act;
    this.figures(0);
  }
  /** Is there room for somebody at this point of the court? */
  private clear(f: Frame, u: number, v: number) { const [x, z] = f.world(u, v), y = f.y(u, v), q = this.g.world.collision.resolve(x, z, y, y + 1.7, 0.25, 0.5); return !q.hx && !q.hz; }
  /** Whoever comes next is as good as the row behind the player asks for. */
  private level(y: Yard, r: Rally) { if (r.mode !== 'points') return; const h = this.regular(y); r.skill = { ...skill(min(1.5, this.strength(y)), r.K, h?.lob ?? 0.06, h?.drop ?? 0.04), hard: h?.hard }; }

  /** The figure of the regular, for as long as the game lasts. */
  private borrow(y: Yard) {
    const m = y.mate;
    if (m.lent || !m.local || !this.regular(y)) return;
    const q = this.g.locals.lend(m.local);
    if (!q) return;
    m.who = q; m.lent = true; m.x = q.x; m.z = q.z; m.yaw = q.yaw; q.bones = m.body.bones; q.keen = true;
  }
  private release(y: Yard) { const m = y.mate; if (!m.lent) return; m.lent = false; m.who.bones = null; m.who.keen = false; if (m.local) this.g.locals.back(m.local); m.who = m.own; }

  // ------------------------------------------------------------------------- end --
  /** Everything back as it was: the racket on its post, the picture, the feet on the ground. */
  private end() {
    const y = this.yard, f = this.frame, { g } = this, P = g.player;
    if (!y || !f) return;
    const r = this.rally, m = y.mate, c = f.court;
    this.count();
    // Whoever leaves while behind has lost.
    if (r.mode === 'points' && !r.done && r.pts[0] < r.pts[1] && this.row(y)) this.setRow(y, 0);
    [m.x, m.z] = f.world(r.far.x, r.far.z);
    if (!m.lent) { m.spot = c; m.home = this.home(c, f.end); } // by the net again, on his side
    this.yard = this.frame = null; this.old = []; this.down = ''; this.learn(0); m.body.feel(''); m.has = true; m.next = 0; m.idle = 3; m.own.keen = false;
    for (let i = 0; i < KIT; i++) y.cast.hide(i);
    y.signs.hideAll();
    marks.over(null); strings.room(0); card(g).close();
    g.stage.camera.near = 0.12; g.stage.zoom = 0; g.stage.lens();
    g.store.data.camera.foot = this.view;
    g.rig.cut();
    P.vx = P.vy = P.vz = 0; P.pitch = 0; P.autoRun = false;
    P.eyeY = P.y + EYE;
    if (g.act === this.act) g.act = null;
    g.progress.check(); // what was held back
  }
  /** Put a rally into the books. */
  private count() { const r = this.rally, n = r.n; if (r.mode === 'hit' && n > 0 && !this.lesson && this.yard?.kind === 'tennis') this.g.games.result('tennis', n); if (r.mode === 'hit') r.n = 0; }

  // ------------------------------------------------------------------- every frame --
  private update(dt: number) {
    const { g } = this, input = g.input, r = this.rally, f = this.frame!, y = this.yard!, P = g.player;
    this.t += dt;
    // Pressed right after a rally it counts a moment later (see quit): a tap that does nothing looks broken.
    if (input.hit('KeyE')) { input.eat('KeyE'); this.leaving = true; }
    if (this.leaving && this.quit()) return;
    this.act.title = (this.second -= dt) > 0 ? g.hud.how('E again ends the match', 'Stop again ends the match') : y.kind === 'tennis' ? 'Tennis' : 'Pickleball';
    this.act.why = r.mode === 'points' ? g.hud.how('Finish the match first, or stop with E', 'Finish the match first, or tap Stop') : undefined;
    let [mx, mz] = input.move();
    mz = max(-1, min(1, mz + (input.held('ArrowRight') ? 1 : 0) - (input.held('ArrowLeft') ? 1 : 0)));
    const K = r.K;
    if (this.coming) {
      // Jog to the baseline, until a key says otherwise.
      const dx = -K.L - 0.6 - r.near.x, dz = -r.near.z, d = hypot(dx, dz), slow = min(1, d);
      if (d < 0.35 || (hypot(mx, mz) > 0.3 && r.near.x < -K.L * 0.6) || this.t > 4) this.coming = false; else { mx = (dx / d) * slow; mz = (dz / d) * slow; }
    }
    this.buttons(r, y);
    if (!this.coming) r.rush = r.mode === 'points' && this.t < 5 ? 1.25 : 1;
    // Whoever keeps walking out of the court while no ball is in play has had enough of hitting. A game is not left by accident.
    const out = r.mode === 'hit' && !this.coming && this.t > 1 && r.phase !== 'live' && r.phase !== 'toss' && ((mx < -0.5 && r.near.x < 0.05 - K.L - r.back) || (abs(mz) > 0.5 && mz * r.near.z > 0 && abs(r.near.z) > r.wide - 0.05));
    this.away = out ? this.away + dt : 0;
    if (this.away > 1) { g.act = null; this.end(); return; }
    r.step(dt, mx, mz);
    if (this.lesson) this.coach(dt);
    for (const e of r.events) this.heard(e, r, f, y);
    r.events.length = 0;
    this.tell(dt, r, y);
    this.figures(dt);
    // The player is where the figure is, for the map and for what comes after.
    [P.x, P.z] = f.world(r.near.x, r.near.z);
    P.y = f.y(r.near.x, r.near.z); P.vx = P.vy = P.vz = 0; P.grounded = true;
    P.eyeY = P.y + EYE;
    P.yaw = f.yaw(1);
  }

  /** Hold and let go. A key that was taken away, as by a menu, was not let go. */
  private buttons(r: Rally, y: Yard) {
    // What the hand did was a moment ago: since then the frame has begun, and before that a screen or a keyboard has taken its time.
    const { g } = this, input = g.input, slow = (k: string) => input.late(k) + (input.touch ? 0.035 : 0.01);
    if (this.down && !input.held(this.down)) { const k = this.down; this.down = ''; if (input.slipped(k)) r.drop(); else { const was = r.near.stroke; r.release(slow(k)); if (r.near.stroke !== was && r.near.stroke) strings.whoosh(r.near.stroke.load); } }
    for (const k of ['Space', 'KeyC']) {
      if (!input.hit(k) || this.down || this.t < 0.45) continue;
      if (r.done) { if (k === 'Space' && r.t - r.since > 0.8) this.again(y); return; }
      if (r.phase === 'over' && r.path && r.t - r.since > 0.45) this.keep();
      if (r.mode === 'hit' && r.phase !== 'live' && this.lesson) { this.down = k; r.hold(k === 'KeyC'); continue; }
      if (r.mode === 'hit' && r.phase !== 'live') card(g).close(); // the last rally has been read
      this.down = k; r.press(k === 'KeyC', slow(k));
    }
  }
  /** The ball of a rally that is over stays where it is. */
  private keep(p = this.rally.path) { if (!p || p.gone || this.old.some((o) => o.path === p)) return; this.old.push({ path: p, frame: this.frame! }); if (this.old.length > OLD) this.old.shift(); }
  /** The way of the ball that decided the last point. */
  private last: Path | null = null;
  private again(y: Yard) {
    const r = this.rally;
    card(this.g).close();
    this.level(y, r); r.begin(this.rounds++ % 2 ? -1 : 1); this.said = false; this.fresh = 0;
    this.note = this.stake(y);
  }
  private stake(y: Yard) { const n = this.row(y); return n ? `${n} win${n > 1 ? 's' : ''} in a row so far` : 'First to 7, two ahead'; }
  /** The one thing to know, for keys and for fingers. */
  private get how() { return this.g.hud.how('Hold Space, let go when the rings meet', 'Hold the big button, let go when the rings meet'); }
  /** What to do now, for whoever has hardly done it: until three balls have been hit and three serves, and when a ball that was thrown up came down again. */
  private green(r: Rally) {
    const C = this.g.store.data.counts;
    if (this.lesson || r.done || r.phase === 'over') return '';
    if (r.mode === 'points' && r.server === 1 && (r.phase === 'toss' || (r.phase === 'ready' && this.caught)) && (this.caught || (C['tennis:serves'] ?? 0) < 3)) return this.g.hud.how(r.phase === 'toss' ? 'Space again when the rings meet' : 'Space throws it up, Space again when the rings meet', r.phase === 'toss' ? 'Serve again when the rings meet' : 'Serve throws it up, Serve again when the rings meet');
    return (C['tennis:hits'] ?? 0) < 3 && r.phase === 'live' ? this.how : '';
  }
  /** Stop. Not in the moment after a point, when the finger was meant for something else; and before a run of wins is lost there is a question. Gives whether it is over. */
  private leaving = false;
  private quit() {
    const { g } = this, r = this.rally;
    // Between two points of a match a hasty press is forgotten: nobody throws it away by accident. Otherwise it counts as soon as the moment has passed.
    if (r.phase === 'over' && r.t - r.since < (r.done ? 0.8 : 0.6)) { if (r.mode === 'points' && !r.done) this.leaving = false; return false; }
    this.leaving = false;
    if (this.second <= 0 && this.asks()) return false;
    g.act = null; this.end(); return true;
  }
  /** Seconds in which a second E ends the match. */
  private second = 0;
  /** Once a match for points has begun it takes two presses, and a question if a run of wins would be lost. */
  private asks() {
    const { g } = this, r = this.rally, y = this.yard;
    if (!r || !y || r.mode !== 'points' || r.done || (!(r.pts[0] + r.pts[1]) && !r.n)) return false;
    const n = this.row(y);
    if (n && r.pts[0] < r.pts[1]) { if (!g.asks) void this.sure(y, n); } else { this.second = 2.6; audio.play('click'); }
    return true;
  }
  private async sure(y: Yard, n: number) {
    const { g } = this, i = await g.ask(this.regular(y)?.name ?? 'At the net', `Whoever leaves while behind has lost. That would be the end of ${n > 1 ? `${n} wins in a row` : 'your run'}.`, ['Play on'], 'Leave');
    if (i === null && g.act === this.act && this.yard === y) { g.act = null; this.end(); }
  }

  /** Three easy balls from a coach: when to let go, where to aim, how hard. She lets each one land and says what she thinks. */
  private teach(n: number) {
    const { hud } = this.g, S = hud.how('Space', 'the big button');
    this.coachs(['', `Hold ${S} when it comes. Let go when the white ring meets the gold one.`, `Good. Hold it again, and ${hud.how('A or D as well', 'push the stick to one side')}. That is where it goes.`, 'Now with the whole arm. Half a second of holding is a full swing. So run first, then hold.', 'That is all of it. The rest is running. Your serve.'][n]);
  }
  private coachs(line: string) { this.g.hud.line((this.yard && this.regular(this.yard)?.name) || 'Dana', line, 6); }
  /** Which ball of the lesson it is; 0 is none. What the coach says stands at the upper edge meanwhile, clear of the player. */
  private learn(n: number) { this.lesson = n; document.body.classList.toggle('coached', n > 0); }
  private wait = 0;
  /** The stroke that sent the last ball over, and whether this one is done for the second time: nobody has to do it a third time. */
  private swung: Stroke | null = null; private twice = false;
  private coach(dt: number) {
    const r = this.rally, { g } = this;
    if (this.coming) { this.wait = 1.2; return; }
    if (r.phase === 'live' || r.phase === 'toss') { if (r.phase === 'live' && r.turn === -1) r.leave(); this.wait = 1.5; return; }
    if (r.phase === 'over' && this.wait === 1.5) {
      const s = this.swung, hit = r.lost === 'wide' && s, K = r.K;
      this.keep(); this.swung = null; this.wait = 2.6;
      if (!hit) this.coachs(r.lost === 'early' ? 'A bit early. Wait for the rings.' : r.lost === 'late' ? 'A bit late. It lights up just before.' : r.lost === 'net' ? 'That happens. Again.' : 'Again. Watch the white ring, not me.');
      else if (this.lesson === 2 && !this.twice && abs(s.aim?.[1] ?? 0) < K.side * 0.3) { this.twice = true; this.coachs(g.hud.how('Clean, but straight at me. Keep A or D down until you let go.', 'Clean, but straight at me. Keep the stick to one side until you let go.')); }
      else if (this.lesson === 3 && !this.twice && s.load < 0.55) { this.twice = true; this.coachs('A little longer. Half a second, then let go.'); }
      else {
        this.twice = false; this.teach(++this.lesson);
        if (this.lesson > 3) { setTimeout(() => { if (!this.lesson) this.learn(0); }, 5000); this.lesson = 0; g.store.data.counts['tennis:lesson'] = 1; g.store.touch(); r.reset(); return; }
      }
    }
    if ((this.wait -= dt) < 0) { r.reset(); r.give(); this.wait = 1.5; }
  }

  /** Sounds, marks and words for what has happened. */
  private heard(e: Event, r: Rally, f: Frame, y: Yard, loud = 1) {
    const [x, z] = f.world(e.x, e.z), n = audio.near(x, z, 48) * loud, mine = loud === 1, clay = y.place.floor === 'clay', snow = U.uSnow.value > 0.3 && !y.place.hall, on = r.K.id === 'pickle' ? 'hollow' : snow ? 'snow' : clay ? 'clay' : 'hard';
    if (e.k === 'hit') {
      const s = e.stroke, v = s?.load ?? 0.4;
      (r.K.id === 'pickle' ? strings.paddle : strings.hit)(e.v, !!s?.perfect, v, n);
      if (mine && s?.perfect && e.who === 1 && s.kind !== 'feed') this.flash = 0;
      if (mine) { this.fresh = r.mode === 'hit' ? 0 : this.fresh; if (e.who === 1 && s) { this.swung = s; this.done(s, r); } }
    } else if (e.k === 'floor') {
      strings.bounce(e.v, n, on);
      if (mine) { marks.add(x, z, 0.09); if (clay && n > 0.05) this.dust(x, f.y(e.x, e.z), z, 4); if (snow) this.g.fx.burst(x, f.y(e.x, e.z) + 0.03, z, 3, 0.6, { size: 0.05, life: 0.4, color: 0xf4f7fa, alpha: 0.5, up: 0.7 }); }
    } else if (e.k === 'net') { strings.tape(n); const q = r.path!.at(r.path!.net!), [a, b] = f.world(0, q.z); if (mine) NETS.uCaught.value.set(a, b, 0, f.end * -e.who); } else if (e.k === 'fence') strings.fence(n); else if (e.k === 'toss') strings.toss(n); else if (e.k === 'catch') this.caught = true;
    if (!mine) return;
    const far = y.mate.body;
    if (e.k === 'call') { // out: whoever sees it lifts a finger, and a close one shows its mark
      if (e.who === -1) far.feel('out');
      this.say(e.v < 10 ? 'just out' : 'out', e.x - 0.2 * sign(e.x), e.z, sign(e.x));
      if (e.v < 10) this.spot = { t: 0, x: e.x, z: e.z };
    } else if (e.k === 'fault') { this.note = 'Fault, second serve'; if (r.server === -1) this.note = 'Fault. A softer one comes'; } else if (e.k === 'point') {
      const won = e.who === 1, long = e.v >= 12;
      this.fresh = 0; strings.point(won);
      // A big one is a fist; for a point that was given away a nod will do, or the racket goes round once in the hand.
      const n = r.pts[0] * 2 + r.pts[1]; (won ? this.me : far).feel(long || max(...r.pts) >= 6 || r.lost === 'wide' ? 'fist' : (['nod', 'twirl'] as const)[n % 2]);
      (won ? far : this.me).feel(won && (long || r.lost === 'wide') ? 'clap' : (['low', 'shrug', 'strings'] as const)[n % 3]);
      if (long && y.pairs.some((p) => p.on)) strings.clap(0.4); // from the next court
      this.cam.side = 1;
    }
    if (e.k === 'game') this.finish(y);
  }
  /** Somebody plays with the ball between the points: it touches the ground or the strings. */
  private touched(y: Yard, a: Athlete, what: 'floor' | 'strings' | 'hand') {
    const n = audio.near(a.x, a.z, 26);
    if (n < 0.02) return;
    if (what === 'floor') strings.bounce(3.4, n * 0.7, y.kind === 'pickle' ? 'hollow' : y.place.floor === 'clay' ? 'clay' : 'hard'); else if (what === 'strings') strings.tap(n);
  }
  private dust(x: number, y: number, z: number, n: number) { this.g.fx.burst(x, y + 0.02, z, n, 0.7, { size: 0.09, life: 0.5, color: 0x8fa08a, alpha: 0.35, grow: 0.25, fall: 2, up: 0.5 }); }
  /** A word in chalk where it happened. `side` is which half of the court. */
  private say(text: string, x: number, z: number, side: number) { this.yard!.signs.write(1, text); this.word = { t: 0, x: x + (side < 0 ? 0.9 : -0.9), z }; }

  private stepped(y: Yard, x: number, z: number, force: number, slide: number, loud: number) {
    const n = audio.near(x, z, 30) * loud * min(1.2, 0.35 + force), snow = U.uSnow.value > 0.3 && !y.place.hall, clay = y.place.floor === 'clay';
    if (n > 0.02) { strings.step(n * 0.6, snow ? 'snow' : clay ? 'clay' : 'hard'); if (slide > 0.2) { strings.slide(n, slide * 0.8); this.dust(x, this.g.player.y, z, 5); } else if (force > 0.55 && !clay && !snow && Math.random() < 0.3) strings.squeak(n * 0.5); }
    marks.add(x, z, 0.1, 0.75);
  }

  /** A ball or a serve has gone over: whoever is new needs a word less each time, and after five in a row nobody has to be shown where to stand. */
  private done(s: Stroke, r: Rally) {
    const { data } = this.g.store, C = data.counts;
    if (s.kind === 'feed') return;
    if (s.kind === 'serve') { this.caught = false; if ((C['tennis:serves'] ?? 0) < 3) { C['tennis:serves'] = (C['tennis:serves'] ?? 0) + 1; this.g.store.touch(); } return; }
    if ((C['tennis:hits'] ?? 0) < 3) { C['tennis:hits'] = (C['tennis:hits'] ?? 0) + 1; this.g.store.touch(); }
    if (r.hints && !this.lesson && ++this.inrow >= 5) { r.hints = false; C['tennis:stands'] = 1; this.g.store.touch(); }
  }

  /** What the panel says. */
  private tell(dt: number, r: Rally, y: Yard) {
    const { g } = this, a = this.act, points = r.mode === 'points';
    this.fresh += dt; this.word.t += dt; this.spot.t += dt; this.flash += dt;
    if (!points && r.n && r.phase === 'live') { this.record = y.kind === 'tennis' && r.n > (g.games.best('tennis') ?? 1e9); this.note = this.lesson ? '' : `Rally ${r.n}`; }
    if (r.phase === 'toss' || r.phase === 'live') this.said = false;
    if (r.phase !== 'live') this.told = false; else if (!this.told && r.turn === 1 && this.soon(r)) { this.told = true; this.say('let it bounce', r.near.x - 1.2, max(0.7, min(1.4, r.near.z)), -1); }
    if (r.phase === 'over') this.last = r.path; else if (this.last && r.phase === 'ready') { if (points && !r.second) this.keep(this.last); this.last = null; }
    if (r.phase === 'over' && !this.said) {
      this.said = true; if (r.won !== 1 || r.mode === 'hit') this.inrow = 0;
      const n = r.n, long = n === 1 ? 'one stroke' : `${n} strokes`, near = r.turn === 1, why = this.why(r);
      if (!points) { const best = g.games.best('tennis') ?? 0; this.note = this.lesson ? '' : `${why}, ${long}${n > best && best > 1 && y.kind === 'tennis' ? ', a new best' : ''}`; if (['early', 'late'].includes(r.lost)) this.say(r.lost, r.near.x + 1.6, r.near.z, -1); if (!this.lesson) { this.tally(y, n); this.count(); } } else {
        if (!r.done) this.note = `${r.won === 1 ? 'Your' : 'Their'} point. ${why}`; // after the last one the score stands there
        if (near && ['early', 'late'].includes(r.lost)) this.say(r.lost, r.near.x + 1.6, r.near.z, -1); else if (r.lost === 'net' || r.lost === 'double') this.say(r.lost === 'net' ? 'net' : 'double fault', (r.turn === -1 ? -1 : 1) * 1.6, max(-r.K.W + 1, min(r.K.W - 1, r.path ? r.path.at(r.path.net ?? r.t).z : 0)), r.turn === -1 ? -1 : 1);
      }
    }
    a.keys = r.done ? AGAIN : this.lesson ? HIT : r.phase === 'live' || (points && r.server === -1) ? HIT : SERVE;
    if (points && r.phase === 'ready' && !r.second && r.t - r.since < 0.1 && r.pts[0] + r.pts[1] > 0) this.note = r.server === 1 ? 'Your serve' : 'Their serve';
    if (points && r.phase === 'live') this.note = ''; // the ball says the rest
    a.note = this.green(r) || this.note;
  }
  /** Pickleball: the first ball on each side has to bounce. Whoever has run forward behind the serve stands in the wrong place for it. */
  private soon(r: Rally) { return r.K.id === 'pickle' && r.mode === 'points' && r.server === 1 && r.n === 2 && r.near.x > -0.8 * r.K.L; }
  /** In a few words, from the player's side. */
  private why(r: Rally) {
    const mine = r.turn === 1, ace = r.n === 1;
    switch (r.lost) {
      case 'net': return mine && r.mode === 'points' ? 'They found the net' : 'Into the net';
      case 'mate': return 'They found the net';
      case 'out': return mine ? 'Theirs went out' : 'Out';
      case 'double': return 'Double fault';
      case 'missed': case 'reach': if (this.soon(r)) return 'It has to bounce on your side first'; return ace ? 'An ace' : r.lost === 'reach' ? 'Out of reach' : 'Let it go by';
      case 'early': return 'Too early'; case 'late': return 'Too late';
      case 'wide': return r.mode === 'points' ? (ace ? 'An ace' : 'A winner') : 'Out of their reach';
      default: return 'Lost it';
    }
  }

  /** After a rally that was worth it: the card, with whose fault it was. */
  private tally(y: Yard, n: number) {
    const { g } = this, best = g.games.best('tennis') ?? 0, h = this.regular(y), r = this.rally;
    if (y.kind !== 'tennis' || n < 12 || (n <= best && n < 25)) return;
    const own = r.lost === 'mate', o: Result = { title: 'Just hitting', big: String(n), unit: 'strokes', ...judge(g, 'tennis', n), facts: [['How it ended', this.why(r)], ['Whose fault', own ? `${h?.name ?? 'Theirs'}, sent running` : 'Yours']], ...(h ? { who: h.name, says: own ? pick(h.mine, n) : pick(n >= max(20, best * 0.8) ? h.long : h.short, n) } : {}) };
    r.n = 0; // it is in the books already
    card(g).show(o, 6);
  }

  /** A game is over: the row goes on, or it has ended. */
  private finish(y: Yard) {
    const { g } = this, r = this.rally, id = y.kind === 'tennis' ? 'tennis-points' : 'pickle', h = this.regular(y), won = r.won === 1, was = this.row(y), n = won ? was + 1 : 0, C = g.store.data.counts, [a, b] = r.pts;
    this.setRow(y, n);
    const j = judge(g, id, n), beat = h && won && !C[`beat:${h.id}`];
    if (beat) { C[`beat:${h.id}`] = 1; g.store.touch(); g.progress.gain(40, `Beat ${h.name}`); }
    if (r.longest >= 10 && y.pairs.some((p) => p.on)) strings.clap(0.5, 3);
    // Too easy? There is always somebody who is better, on another court of the city.
    const up = h && won && b <= 2 ? HOSTS.filter((q) => q.s > h.s && !C[`beat:${q.id}`]).sort((p, q) => p.s - q.s)[0] : undefined;
    card(g).show({
      title: h ? `Against ${h.name}` : y.kind === 'tennis' ? 'Tennis' : 'Pickleball', big: `${a} : ${b}`, medal: won ? j.medal : 0,
      note: won ? (n === 1 ? 'You win' : `${n} wins in a row${j.record && n > 1 ? ', a new best' : ''}`) : was > 1 ? `That ends a run of ${was}` : 'Not this time', good: won, next: j.next,
      facts: [['Longest point', r.longest === 1 ? '1 stroke' : `${r.longest} strokes`], ['Best run', String(g.games.best(id) ?? 0)]], ...(h ? { who: h.name, says: up ? `You are too good for me. Try ${up.name}, ${up.place}.` : pick(won ? h.won : h.lost, a * 3 + b) } : {}),
    }, 12);
    this.note = won ? `${a} : ${b}, you win` : `${a} : ${b}`;
    (won ? this.me : y.mate.body).feel('fist');
  }

  // ----------------------------------------------------------------------- picture --
  /** Behind the baseline and above it, following the player halfway, and along when he goes to the net. */
  private look(dt: number, cam: THREE.PerspectiveCamera) {
    const { g, cam: c } = this, f = this.frame;
    if (!f) return false;
    const r = this.rally, K = r.K, s = K.L / L, st = g.stage, tall = cam.aspect < 0.9, ground = f.y(0, 0), back = (tall ? 10.5 : 8.8) * (0.35 + 0.65 * s), up = K.id === 'pickle' ? (tall ? 5.3 : 4.5) : tall ? 6.2 : 4.9, first = this.t < 0.1;
    // A little to the player's side after a point, and back.
    c.side += (0 - c.side) * (1 - Math.exp(-1.6 * dt));
    const wish = r.near.z + sign(r.near.z || 1) * 1.6 * (r.phase === 'over' ? min(1, (r.t - r.since) / 0.8) * c.side : 0);
    c.z = first ? r.near.z * 0.4 : c.z + (wish - c.z) * (1 - Math.exp(-4 * dt));
    const out = r.near.x + K.L + 0.6; c.x = first ? 0 : c.x + (out - c.x) * (1 - Math.exp(-(out > c.x ? 2.2 : 4) * dt)); // in front of his usual place, or behind it: then the picture backs off with him
    // A lob goes higher than the picture is: for as long as it is up there one sees more, and looks up a little.
    const l = r.phase === 'live' && r.path && r.t < r.path.bounce(1) ? r.path.legs[0] : null, high = l && !tall ? smooth(2.9, 5.2, l.y + (max(0, l.vy) * l.vy) / 19.62) : 0;
    c.up += (high - c.up) * (1 - Math.exp(-(high > c.up ? 4.5 : 2) * dt));
    c.k = min(1, c.k + dt / 0.9);
    const o = c.x, [x, z] = f.world(-K.L - back + o * (o > 0 ? 0.5 : 0.95), c.z * (tall ? 0.85 : 0.62) + (K.id === 'pickle' ? 0.55 : 0)), [tx, tz] = f.world(1 + (o > 0 ? o * 0.3 : o * 0.8), c.z * (tall ? 0.35 : 0.22)), k = smooth(0, 1, c.k);
    to.set(x, ground + up, z);
    aim.lookAt(to, target.set(tx, ground + (tall ? 0 : -1.5) + 1.5 * c.up, tz), UP);
    turn.setFromRotationMatrix(aim);
    cam.position.lerpVectors(c.p, to, k); cam.quaternion.slerpQuaternions(c.q, turn, k);
    // A longer lens. The near plane comes out so that trees and lamps behind the baseline do not stand in the picture.
    // The stage widens or narrows the setting to the shape of the screen, so that is taken out again.
    const fov = g.settings.fov, base = (cam.fov * fov) / (fov + st.zoom), wide = tall ? (atan(0.325 / cam.aspect) * 360) / PI : 33 * min(1.25, max(1, 1.6 / cam.aspect)) * (1 + 0.17 * c.up), want = (wide * fov) / base - fov;
    st.zoom += (want - st.zoom) * (1 - Math.exp(-5 * dt));
    cam.near = c.k < 0.6 ? 0.12 : max(1, 6.4 * (0.35 + 0.65 * s) - max(0, o) * 0.3);
    st.lens();
    return true;
  }

  /** Both figures where the game says, and what they hold. */
  private figures(dt: number) {
    const f = this.frame, y = this.yard, r = this.rally;
    if (!f || !y) return;
    const m = y.mate;
    this.me.update(dt, r, r.near, f); m.body.update(dt, r, r.far, f);
    put(m.who, m.body); [m.x, m.z] = f.world(r.far.x, r.far.z); m.yaw = m.body.yaw;
    bat(y.cast, 0, this.me); bat(y.cast, MATE, m.body, m.who.scale);
  }
  private pose(dt: number) {
    const f = this.frame, y = this.yard, A = this.g.avatar, a = this.me;
    if (!f || !y) return;
    A.root.position.set(a.x, a.y, a.z); A.root.rotation.set(0, a.yaw + PI / 2, 0);
    A.update(dt, 'ride', 0, { motion: { motion: a.motion, t: 0 } });
    this.balls(y, f, this.rally);
  }

  private balls(y: Yard, f: Frame, r: Rally) {
    const c = y.signs, cam = this.g.stage.camera, q = Q, K = r.K, put1 = (i: number) => { const [x, z] = f.world(q.x, q.z), g = f.y(q.x, q.z), k = seen(x, g + q.y, z, cam); y.cast.put(BALLS + i, x, g + q.y, z, spin, k); return [x, g, z, k] as const; };
    // In the left hand until it is thrown up or dropped.
    const who = r.phase === 'toss' && r.near.stroke?.kind !== 'serve' && r.near.stroke?.kind !== 'feed' ? y.mate.body : r.mode === 'points' && r.server === -1 ? y.mate.body : this.lesson ? y.mate.body : this.me, s = r.near.stroke?.kind === 'feed' ? r.near.stroke : r.far.stroke?.kind === 'feed' ? r.far.stroke : null;
    let held = false;
    if (s && r.phase === 'toss') { const d = r.t - (s.at - 0.42); if (d > 0) { q.x = s.x; q.z = s.z; q.y = 1.1 + 1.87 * d - 4.905 * d * d; } else held = true; } else held = !r.ball(q);
    const done = r.phase === 'over' || (r.phase === 'ready' && r.path && r.second);
    if (held && !done) { this.palm(who, q, f); }
    spin.setFromAxisAngle(UP, r.t * 9);
    const [x, g, z, size] = put1(0);
    this.old.forEach((o, i) => { o.path.at(1e4, q); const [a, b] = o.frame.world(q.x, q.z), h = o.frame.y(q.x, q.z) + q.y; y.cast.put(BALLS + 1 + i, a, h, b, spin, seen(a, h, b, cam)); });
    for (let i = this.old.length; i < OLD; i++) y.cast.hide(BALLS + 1 + i);
    // Its shadow, where it is going to land, and the moment to let go.
    const P = r.path, live = r.phase === 'live', h = y.cast.height(BALLS), up = P || r.phase === 'toss' ? max(0, h - g) : 0, line = (px: number, half: number, x: number, y: number, z: number) => min(0.17, max(0.045, px / (pixels(x, y, z, cam) * half)));
    if (up > 0.05) c.show(S.shade, x, g + 0.03, z, 0.1 + 0.03 * size + up * 0.05, 0.85 / (1 + up * 0.35)); else c.hide(S.shade);
    const mine = live && r.turn === 1 && P && P.net === null;
    if (mine && r.t < P.bounce(1)) { P.at(P.bounce(1), q); const [a, b] = f.world(q.x, q.z), y0 = f.y(q.x, q.z) + 0.03, w = 0.36 + (P.bounce(1) - r.t) * 0.28; c.show(S.land, a, y0, b, w, (r.tip ? 0.22 : 0.5) * smooth(0, 0.35, r.t - P.legs[0].t), 0, line(1.4, w, a, y0, b)); } else c.hide(S.land);
    // Where to stand for it, for beginners: two soles in chalk, gold as soon as one is there.
    const tip = mine && !r.near.stroke?.hit ? r.tip : null;
    if (tip) { const [a, b] = f.world(tip.x, tip.z), d = hypot(tip.x - r.near.x, tip.z - r.near.z); c.show(S.stand, a, f.y(tip.x, tip.z) + 0.028, b, 0.44, 0.85 * smooth(0, 0.25, r.t - P!.legs[0].t), U.uSnow.value > 0.4 && !y.place.hall ? -1 : smooth(0.55, 0.3, d), 0, f.yaw(1)); } else c.hide(S.stand);
    // A thin gold ring stands around the ball from the start. The white one closes onto it, and lights up a moment before they meet.
    const cue = r.cue, left = cue ? cue.left : 9, w0 = (0.085 + 0.02 * (K.id === 'pickle' ? 1 : 0)) * size + 0.06;
    if (cue && left < 1.5 && left > -0.16) {
      const a = smooth(1.5, 1.15, left) * smooth(-0.16, -0.08, left), w = w0 + max(0, left) * 1.3, lit = smooth(0.24, 0.19, left);
      c.show(S.goal, x, h, z, w0, a * 0.95, 1, line(1.5, w0, x, h, z));
      if (left < 0.75) c.show(S.ring, x, h, z, w, smooth(0.75, 0.5, left) * a, lit, line(1.7 + 1.5 * lit, w, x, h, z)); else c.hide(S.ring);
    } else { c.hide(S.goal); c.hide(S.ring); }
    if (this.flash < 0.22 && r.near.stroke) { const [a, b] = f.world(r.near.stroke.x, r.near.stroke.z); c.show(S.flash, a, f.y(r.near.stroke.x, r.near.stroke.z) + r.near.stroke.y, b, 0.16 + this.flash * 1.6, 0.95 * (1 - this.flash / 0.22), 0.3); } else c.hide(S.flash);
    // Where it would go now: a faint cross in chalk.
    const load = r.near.load, serving = r.mode === 'points' && r.server === 1 && r.phase === 'toss' && !r.near.stroke?.done, target = load && (live || serving) ? r.aim() ?? [K.deep, r.mode === 'hit' ? r.far.z * 0.55 : 0] : serving ? r.aim() : null;
    if (target && !(live && r.turn === -1 && !load)) { const [a, b] = f.world(target[0], target[1]); c.show(S.aim, a, f.y(target[0], target[1]) + 0.03, b, 0.42, load ? 0.45 + 0.4 * min(1, (r.t - load.from) / 0.45) : 0.7, 0, min(0.2, line(1.6, 0.42, a, g, b)), f.yaw(1)); } else c.hide(S.aim);
    // The count or the score, chalked into the left service box, where no line runs through it, or trodden into the snow.
    const points = r.mode === 'points', text = points ? `${r.pts[0]} : ${r.pts[1]}` : r.n > 1 ? String(r.n) : r.phase === 'over' ? this.shown : '', snow = U.uSnow.value > 0.4 && !y.place.hall, u = -K.L * (K.id === 'pickle' ? 0.62 : 0.27), v = -K.W * (K.id === 'pickle' ? 0.5 : 0.49), [a, b] = f.world(u, v), pop = 1 - smooth(0, 0.3, this.fresh);
    if (text && !this.lesson) { this.shown = text; c.write(0, text); c.show(S.count, a, f.y(u, v) + 0.02, b, (points ? 0.4 : 0.44) * (K.id === 'pickle' ? 0.7 : 1) * (1 + 0.1 * pop), (this.record ? 0.55 : 0.44) + 0.34 * pop + (snow ? 0.25 : 0), snow ? -1 : this.record && !points ? 0.9 : 0, 0, f.yaw(1)); } else c.hide(S.count);
    if (this.word.t < 1.9) { const o = this.word, [a, b] = f.world(o.x, o.z); c.show(S.word, a, f.y(o.x, o.z) + 0.025, b, 0.22 * (o.x > 0 ? 1.5 : 1), 0.75 * smooth(0, 0.1, o.t) * smooth(1.9, 1.3, o.t), snow ? -1 : 0, 0, f.yaw(1)); } else c.hide(S.word);
    if (this.spot.t < 3.2) { const o = this.spot, [a, b] = f.world(o.x, o.z); c.show(S.spot, a, f.y(o.x, o.z) + 0.024, b, 0.1, 0.8 * smooth(3.2, 2.4, o.t), -1); } else c.hide(S.spot);
  }
  /** The ball that somebody holds in the left hand, bounces or keeps up: into H, in the world. */
  private hand(a: Athlete) { const [x, y, z] = a.ball ?? a.palm(HELD); H.set(x, y, z).applyAxisAngle(UP, a.yaw + PI / 2); H.x += a.x; H.y += a.y; H.z += a.z; }
  /** The ball in somebody's left hand, in the frame of the court. */
  private palm(a: Athlete, q: { x: number; y: number; z: number }, f: Frame) {
    this.hand(a);
    [q.x, q.z] = f.local(H.x, H.z); q.y = H.y - f.y(q.x, q.z);
  }

  // ------------------------------------------------------------------------ always --
  private each(dt: number) {
    const { g } = this;
    if (!this.yards.length) return;
    const on = g.act === this.act, r = this.rally;
    // A menu ends the rally, but not the game: afterwards the ball is in the hand again, and the point is played once more.
    if (on && !g.input.active && this.yard && this.frame && !r.done && r.phase !== 'ready' && !(r.phase === 'over' && r.mode === 'points')) { this.count(); r.reset(); this.down = ''; this.note = ''; this.act.keys = SERVE; this.act.note = ''; this.balls(this.yard, this.frame, r); }
    // The Look tab shows the player from close up.
    if (on && g.studio !== null && g.stage.camera.near > 1) { g.stage.camera.near = 0.12; g.stage.camera.updateProjectionMatrix(); }
    this.invite(dt);
    for (const y of this.yards) this.tend(y, dt, on && y === this.yard);
    this.crew.update(g.stage.camera.position);
  }
  private tend(y: Yard, dt: number, playing: boolean) {
    const { g } = this, P = g.player, m = y.mate, d = hypot(y.group.x - P.x, y.group.z - P.z) - y.group.r, near = d < 110;
    let shown = 0;
    y.pairs.forEach((p, i) => {
      // They come and go only while the player is far enough away not to see it.
      if (d > 45 || p.fresh) { p.on = d < 150 && this.fair(y) && p.court.off(P.x, P.z) > 4; p.fresh = false; }
      for (const w of p.who) w.hidden = !p.on;
      const at = PAIRS + i * 3;
      if (!p.on) { for (let k = 0; k < 3; k++) y.cast.hide(at + k); return; }
      shown++;
      const r = p.rally; r.wait = p.court.off(P.x, P.z) < 1; // not while somebody stands in the way
      if (dt <= 0) return;
      r.step(min(dt, 0.05));
      p.bodies.forEach((b, k) => { b.update(min(dt, 0.05), r, k ? r.far : r.near, p.frame); put(p.who[k], b); bat(y.cast, at + k, b, p.who[k].scale); });
      for (const e of r.events) this.heard(e, r, p.frame, y, 0.6);
      r.events.length = 0;
      const q = Q, s = r.near.stroke?.kind === 'feed' && r.phase === 'toss' ? r.near.stroke : null;
      if (s && r.t > s.at - 0.42) { const e = r.t - s.at + 0.42; q.x = s.x; q.z = s.z; q.y = 1.1 + 1.87 * e - 4.905 * e * e; } else if (!r.ball(q)) this.palm(p.bodies[0], q, p.frame);
      const [x, z] = p.frame.world(q.x, q.z), h = p.frame.y(q.x, q.z) + q.y;
      y.cast.put(at + 2, x, h, z, spin.setFromAxisAngle(UP, r.t * 9), seen(x, h, z, g.stage.camera));
    });
    y.cast.mesh.visible = near || shown > 0;
    y.cast.mesh.castShadow = playing || !this.yard; // rackets that lean on posts elsewhere can do without while a game is on
    // The regular stands there himself, and nobody else waits then.
    const regular = this.regular(y), own = !regular && !m.lent;
    m.own.hidden = !near || !own;
    if (!y.cast.mesh.visible) return;
    y.cast.range(playing ? 0 : y.count.mine, shown ? y.count.pairs : y.count.mate);
    if (!playing) this.idle(y, dt);
    this.deal(y, playing ? this.frame!.court : null, shown);
    if (g.act || !g.settled || !g.garage.walking || P.swimming || d > 3) return;
    for (const c of y.courts) {
      if (c.off(P.x, P.z) > 1.5 || abs(P.y - c.at(P.x, P.z)) > 1.2 || y.pairs.some((p) => p.on && p.court === c)) continue;
      // By the racket on its post, or anywhere along the net.
      const [u, v] = c.local(P.x, P.z), e = postAt(c), a = hypot(u, v - c.side * e), b = hypot(u, max(0, abs(v) - e));
      if ((a < 2.4 || b < 1.4) && g.question.root.hidden) g.prompts.offer({ label: regular ? `Play with ${regular.name}` : y.kind === 'tennis' ? 'Take the racket' : 'Take a paddle', dist: min(a, b + 0.4), act: () => { void this.ask(y, c); } });
    }
  }

  /** A racket and two balls at the net posts of the nearest courts. */
  private deal(y: Yard, taken: Court | null, pairs: number) {
    const P = this.g.player, k = y.dealt, far = (c: Court) => hypot(c.x - P.x, c.z - P.z);
    if (hypot(P.x - k.x, P.z - k.z) < 3 && k.taken === taken && k.pairs === pairs) return;
    k.x = P.x; k.z = P.z; k.taken = taken; k.pairs = pairs;
    const near = y.courts.filter((c) => !y.pairs.some((p) => p.on && p.court === c)).sort((a, b) => far(a) - far(b)); // those farther along brought their own
    for (let i = 0; i < KITS; i++) {
      const c = near[i], r = KIT + i * 2;
      if (!c) { y.cast.hide(r); y.cast.hide(r + 1); continue; }
      const v = c.side * (postAt(c) + 0.05), [x, z] = c.world(0.1 * c.side, v), h = c.y(0, v);
      spin.setFromAxisAngle(UP, c.a + (c.side < 0 ? PI : 0));
      y.cast.put(r + 1, x, h, z, spin);
      if (c === taken) y.cast.hide(r); else y.cast.put(r, x, h + 0.005, z, spin.multiply(LEAN));
    }
  }

  /** Weather and time for other people to play in. */
  private fair(y: Yard) { const q = this.g.stage.conditions; return this.g.settings.life > 0 && (!!y.place.hall || (!this.cold && U.uLeaf.value > 0.6 && U.uNight.value < 0.35 && q.rain < 0.05 && q.snow < 0.05)); }

  /** Whoever waits for a game: he stands by the net, looks up when somebody comes, waves the racket, and strolls back after a game. */
  private idle(y: Yard, dt: number) {
    const { g } = this, m = y.mate, P = g.player, host = this.regular(y);
    if (dt <= 0) return;
    // The regular is moved by the locals while he only stands there: he talks and turns to people. After a game he walks back first.
    if (host && !m.lent) { const q = g.locals.figure(m.local!)!; if (m.who !== q) { m.who = q; q.bones = m.body.bones; } m.x = q.x; m.z = q.z; m.yaw = q.yaw; m.vx = m.vz = 0; m.home = [m.local!.x, q.y, m.local!.z]; if (q.mode === 'wave') m.body.feel('wave'); } else if (!m.lent && m.who !== m.own) { m.who = m.own; }
    const w = m.who, dx = m.home[0] - m.x, dz = m.home[2] - m.z, d = hypot(dx, dz), away = hypot(P.x - m.x, P.z - m.z), close = away < 7 && abs(P.y - w.y) < 3;
    if (close && !m.waved && !g.act && away > 2.5 && !m.body.manners.busy) { m.waved = true; m.body.feel('wave'); } else if (away > 25) m.waved = false;
    if (host && !m.lent) this.stroll(m, w.y, dt); else {
      const v = d > 0.25 ? min(1.35, d * 2) : 0, to = v ? atan2(-dx, -dz) : close && m.has ? atan2(m.x - P.x, m.z - P.z) : m.spot.yaw(1) + 0.9;
      m.yaw += turnTo(m.yaw, to) * (1 - Math.exp(-5 * dt));
      m.vx = d > 0.05 ? (dx / d) * v : 0; m.vz = d > 0.05 ? (dz / d) * v : 0;
      m.x += m.vx * dt; m.z += m.vz * dt;
      // He makes room for somebody who walks right through him.
      const px = m.x - P.x, pz = m.z - P.z, pd = hypot(px, pz);
      if (pd < 0.6 && pd > 0.01 && abs(P.y - w.y) < 1.5) { m.x += (px / pd) * (0.6 - pd); m.z += (pz / pd) * (0.6 - pd); }
      const c = m.spot.off(m.x, m.z) === 0 ? m.spot : y.courts.find((q) => q.off(m.x, m.z) === 0);
      this.stroll(m, c ? c.at(m.x, m.z) : m.home[1], dt);
      if (m.lent && (d < 0.3 || away > 60)) this.release(y);
    }
    bat(y.cast, MATE, m.body, m.who.scale);
    this.pastime(y, m, dt, away, d < 0.35);
  }
  /** What one does with a racket and a ball while nobody comes: lifts it with racket and foot, keeps it up, bounces it. Not in the snow. */
  private pastime(y: Yard, m: Mate, dt: number, away: number, home: boolean) {
    const b = m.body, M = b.manners, C = this.g.stage.conditions, dry = (y.place.hall || (U.uSnow.value < 0.15 && C.rain < 0.05 && C.snow < 0.05)) && away < 40;
    if (!home || !dry) { if (M.busy || M.mood === 'bounce') b.feel(''); if (dry && m.has) { this.hand(b); y.cast.put(MATE + 1, H.x, H.y, H.z, spin.identity(), 1); } else y.cast.hide(MATE + 1); return; }
    M.onball ??= (what) => this.touched(y, b, what);
    if (M.mood === 'bounce' && M.t > 4) b.feel('');
    // Whoever comes up to him gets his attention.
    if (!M.mood && away > 2.6 && (m.idle -= dt) < 0) {
      if (!m.has) { if (away < 16) { b.feel('pick'); m.has = true; m.idle = 0.9; } else m.idle = 0.5; } else { b.feel((['juggle', 'bounce', 'strings'] as const)[m.next++ % 3]); m.idle = 1.5 + 3 * Math.random(); }
    }
    // It lies at his foot until he picks it up.
    if (M.ball || m.has) this.hand(b); else { H.set(0.13, 0.034, 0.235).applyAxisAngle(UP, b.yaw + PI / 2); H.x += b.x; H.y += b.y; H.z += b.z; }
    y.cast.put(MATE + 1, H.x, H.y, H.z, spin.setFromAxisAngle(UP, this.t), 1);
  }
  private stroll(m: Mate, y: number, dt: number) { WALK.x = m.x; WALK.y = y; WALK.z = m.z; WALK.yaw = m.yaw; WALK.vx = m.vx; WALK.vz = m.vz; m.body.stroll(dt, WALK); const w = m.who; if (m.lent || w === m.own) { w.x = m.x; w.y = y; w.z = m.z; w.yaw = m.yaw; } }
}
/** The person where the figure is. */
const put = (w: Person, a: Athlete) => { w.x = a.x; w.y = a.y; w.z = a.z; w.yaw = a.yaw; };
/** Someone's racket, as it lies in the hand. */
function bat(c: Cast, part: number, a: Athlete, scale = 1) {
  const h = a.hold, s = sin(a.yaw + PI / 2), k = Math.cos(a.yaw + PI / 2);
  Y.set(h.r[0], h.r[1], h.r[2]).normalize(); X.set(h.n[0], h.n[1], h.n[2]).addScaledVector(Y, -(h.n[0] * Y.x + h.n[1] * Y.y + h.n[2] * Y.z)).normalize(); Z.crossVectors(X, Y);
  H.set(h.g[0], h.g[1], h.g[2]).addScaledVector(Y, -0.06).multiplyScalar(scale);
  spin.setFromRotationMatrix(aim.makeBasis(X, Y, Z)).premultiply(turn.setFromAxisAngle(UP, a.yaw + PI / 2));
  c.put(part, a.x + H.x * k + H.z * s, a.y + H.y, a.z - H.x * s + H.z * k, spin);
}
/** How many pixels of the page a metre takes up over there. */
const pixels = (x: number, y: number, z: number, cam: THREE.PerspectiveCamera) => innerHeight / (2 * tan((cam.fov * PI) / 360) * max(1, hypot(x - cam.position.x, y - cam.position.y, z - cam.position.z)));
/** A real ball is a dot from across the court. It is drawn larger the farther away it is, and on small screens. */
const seen = (x: number, y: number, z: number, cam: THREE.PerspectiveCamera) => min(3.4, max(1.25, 7 / (0.068 * pixels(x, y, z, cam))));
/** A racket against a post: tilted toward it, and turned a little. */
const LEAN = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.2, 0, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.5, 0)));
const HELD: V = [0, 0, 0], Q = { x: 0, y: 0, z: 0 }, WALK = { x: 0, y: 0, z: 0, yaw: 0, vx: 0, vz: 0 };
const to = new THREE.Vector3(), target = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), aim = new THREE.Matrix4(), turn = new THREE.Quaternion(), spin = new THREE.Quaternion(), H = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
