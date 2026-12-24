import * as THREE from 'three';
import { PARTS } from '../anim/skin';
import { audio } from '../core/audio';
import { sunDay } from '../core/clock';
import { key, type Key } from '../core/input';
import type { Act, Game } from '../game/game';
import { SLOTS } from '../game/looks';
import { card, judge } from '../ui/card';
import { IDLE } from '../game/vehicles';
import { U } from '../render/materials';
import { Actor, LEAVES } from './fishing/acting';
import { Angler, TOSS, type Cue } from './fishing/angler';
import { body, scrap, WAG } from './fishing/body';
import { Box } from './fishing/box';
import { oldAngler } from './fishing/casimir';
import { dare, finished, type Deed } from './fishing/dares';
import { BOARDS, boards, clock, Derby, lineup, ruler, Tally, verdict } from './fishing/derby';
import { Gauge } from './fishing/gauge';
import { IceField, REACH, type Lair } from './fishing/icefield';
import { GOLDEN, RODS, rod, type Water } from './fishing/kinds';
import { cast, enter, known, tidy } from './fishing/log';
import { LURE } from './fishing/lure';
import { TOSSED } from './fishing/moves';
import { passer, type Catch, type Env } from './fishing/odds';
import { places, SHOAL, spotAt } from './fishing/places';
import { Sounder } from './fishing/sounder';
import { bobber, crate, flex, Line, makeRod, SIGN, Signs, spoon, thermos, type RodModel } from './fishing/tackle';
import { brink, reach, rough, shade, Shoal, stands, street, waterAt, wet, type Spot } from './fishing/water';
import './fishing/fishing.css';

/** Fishing from any shore, pier or drifting boat. The rules live in fishing/angler.ts and fishing/odds.ts; this
 *  file connects them to the keys, the figure, the water and the sound. */

/** Where one stands in a boat, in its own frame: ahead, up, to the right. */
const DECK: Record<string, [number, number, number]> = { boat: [-0.95, 0.14, 0], swan: [0.32, 0.44, 0.08] };
const NAMES: Record<Water, string> = { lake: 'lake', harbor: 'harbor', lagoon: 'lagoon', pond: 'pond', river: 'river' };
/** How much grows in the water, in summer. */
const WEEDS: Record<Water, number> = { lake: 0, harbor: 0.45, lagoon: 0.9, pond: 1, river: 0.25 };
const WAY: Key = key('KeyE', 'E', 'Pack up'), VIEW: Key = key('KeyV', 'V', 'View'), TACKLE: Key = key('KeyC', 'C', 'Tackle'), HAND: Key = key('KeyC', 'C', 'By hand'), ROUND: Key = key('KeyA', 'A D', 'Around');
const { sin, cos, exp, min, max, hypot, PI, abs } = Math;
const clamp = (v: number, a: number, b: number) => min(b, max(a, v)), ease = (t: number) => { const k = clamp(t, 0, 1); return k * k * (3 - 2 * k); };
const UP = new THREE.Vector3(0, 1, 0);
const GHOST = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
/** What one sees of oneself: everything but the head. */
const OWN = PARTS.filter((p) => p !== 'head' && p !== 'eyes' && p !== 'lids');
/** Shortest way from one angle to another. */
const turnTo = (a: number, b: number) => { let d = (b - a) % (PI * 2); if (d > PI) d -= PI * 2; else if (d < -PI) d += PI * 2; return d; };
/** How close to the edge one goes with the rod, how fast, after how many seconds without a bite one sits down, and how far a fish can lead one along the shore. */
/** Moves that take the head down with them. */
const LOW = new Set(['kneel', 'lift', 'letgo', 'pickup', 'sit', 'jig', 'seated', 'reachin', 'bring', 'lap', 'dropin', 'slip']);
const EDGE = 0.7, PACE = 0.72, DULL = 15, FAR = 9;

/** What decides who bites, read from the sky over the player. */
export function outside(g: Game, water: Water): Env {
  const c = g.stage.conditions, t = c.time.getTime(), { rise, set } = sunDay(c.time), H = 3600000, y = c.time.getUTCFullYear();
  return {
    water, month: ((t - Date.UTC(y, 0, 1)) / 86400000 / 30.44) % 12,
    hour: t > rise - 0.75 * H && t < rise + H ? 'dawn' : t > set - H && t < set + 0.75 * H ? 'dusk' : t > rise && t < set ? 'day' : 'night',
    gilded: (t > rise && t < rise + H) || (t > set - H && t < set),
    rain: c.rain, snow: c.snow, cloud: c.cloud, wind: hypot(...c.wind), white: c.snow > 0.05 || c.snowCover > 0.3,
  };
}

class Fishing {
  angler: Angler | null = null;
  private act: Act;
  private gauge: Gauge;
  private rod!: RodModel; private holding = 'cane';
  readonly actor = new Actor();
  /** Everything that lies in the world while fishing. */
  private gear = new THREE.Group();
  private line = new Line(); private float = bobber(); private metal = spoon(); private signs = new Signs();
  /** The tackle box: where it stands, and where somebody could sit on it. Seconds since one sat down or -1, and seconds without a bite. */
  private crate = crate(); private shelf: [number, number, number] | null = null; private stool: [number, number, number] | null = null; private crateTurn = 0; private seat = -1; private dull = 0;
  /** The open lid: rods, bobber or lure. */
  readonly box: Box;
  private shoal: Shoal;
  /** The fish on the hook, and one that jumps for show. */
  private fish: THREE.Mesh | null = null; private what: Catch | null = null; private long = 0.3;
  private jumper: THREE.Mesh | null = null; private jumps: Spot | null = null; private leap: { t: number; x: number; z: number; a: number; h: number } | null = null;
  /** Whoever comes to look at the bait: place, heading, how clearly it shows, and its way round the bobber. */
  private guest: { x: number; z: number; a: number; k: number; w: number } | null = null;
  private hop: { t: number; h: number } | null = null;
  /** The bobber hops when the line is twitched: 1 to 0 while it does, and how hard. */
  private bounce = { t: 0, k: 0 };
  /** Top edge of the card, measured when it appears. */
  private cardTop = 1e4;
  /** A catch on its way back into the water, and seconds since one went down on a knee with it, or -1. */
  private fall: { o: THREE.Mesh; v: THREE.Vector3; t: number; lb: number; /** On wings. */ fly?: boolean } | null = null; private release = -1; private freed = false;
  /** Metres still to walk to the edge, how fast one goes along the shore after a fish, and where that began. */
  private approach = 0; private along = 0; private home: [number, number] = [0, 0];
  private stick = 0;
  /** The hole one sits at, and the way there: points still to reach, seconds since one began to sit down (or -1 on the way), and from where to where. */
  private hole: Lair | null = null; private way: [number, number][] = []; private down = 0; private stood: [number, number] = [0, 0];
  /** A derby, its clock at the top of the screen, and the ruler for short ones and for long ones. `entered` waits for somebody to sit down at a hole. */
  derby: Derby | null = null; private news: string[] = []; private tally: Tally; private rulers = [ruler(24), ruler(54)]; private entered = '';
  private sounder: Sounder; private bit = false; private puff = 0; private glance = false;
  readonly ice: IceField;
  /** For Casimir's list: the worst moment of the line in this fight, and what the last casts brought. */
  private joy = false; private worst = 0; private row: string[] = [];
  private flask = thermos(); private steam = 0;
  /** The key that shut the tackle box is still down: it does not cast as well. */
  private closing = false;
  // Waiting for the player to stand still.
  private still = 0; private look = 0; private found: Water | null = null;
  /** How far the view still has to turn, when the open water is a little to one side. */
  private lead = 0;
  /** How far to cast past a rock or a post right ahead. */
  private dodge = 0;
  // The cast: direction, height of the water, stretch of water ahead, and what kind it is.
  private aim = 0; private sea = 0; private span: [number, number] | null = null; private water: Water = 'lake'; private spanT = 0; private spanYaw = 9;
  private face = 0; private env!: Env; private envT = 0;
  private yaw0 = 0; private pitch0 = 0; private calm = 0; private age = 0;
  private mouse = false; private loose = true; private off = 0; private lean = 0;
  /** The eyes, seen from the feet, and how much of the catch is up. */
  private eye = new THREE.Vector3(); private seen = false; private held = 0;
  private tick = 0; private creak = 0; private slosh = 0; private lap = 0; private bob = 0;
  private from = new THREE.Vector3(); private tip = new THREE.Vector3(0, 2, 0); private end = new THREE.Vector3();
  private a = new THREE.Vector3(); private b = new THREE.Vector3(); private c = new THREE.Vector3(); private d = new THREE.Vector3(); private k = new THREE.Vector3(); private m = new THREE.Matrix4();
  private q = new THREE.Quaternion(); private q2 = new THREE.Quaternion();
  private drawn = false; // the catch has been thrown back
  /** What this visit to the water has brought. */
  private trip: { n: number; xp: number; best: Catch | null } = { n: 0, xp: 0, best: null };
  /** Rewards of the catch in hand. */
  private owed: { xp: number; marks: string[]; fish: boolean } | null = null;

  constructor(private g: Game) {
    tidy(g.store.data.fish);
    this.gauge = new Gauge(g.hud.root);
    this.box = new Box(g.hud.root, (c) => this.choose(c.rod, c.lure));
    this.sounder = new Sounder(g.hud.root); this.tally = new Tally(g.hud.root);
    this.ice = new IceField(g, (h) => this.begin(h, this.entered));
    boards(g, (b, ice) => this.enter(b, ice));
    this.shoal = new Shoal(g.world);
    this.shoal.who = () => passer(this.env, rod(this.holding), Math.random);
    this.shoal.can = (x, z) => { const [bx, , bz] = this.base(), d = hypot(x - bx, z - bz), s = this.stretch(Math.atan2(bx - x, bz - z), rod(this.holding).cast); return !!s && d > s[0] + 0.4 && d < s[1]; };
    this.shoal.onShow = (s) => { if (s.leaps < 1e9) this.ready(s); };
    this.shoal.onLeap = (x, z, s) => this.leaps(x, z, s);
    this.gear.add(this.line.mesh, this.float, this.metal, this.signs.mesh, this.crate, this.flask, ...this.rulers); this.flask.visible = false; for (const r of this.rulers) r.visible = false;
    this.act = { title: 'Fishing', game: 'fishing', why: 'Pack up the rod first', keys: [], update: (dt) => this.update(dt), view: (dt) => this.view(dt), pose: (dt) => this.pose(dt), cancel: () => this.clean() };
    this.actor.soles.onstep = (foot, x, z) => { if (!this.boat) { g.garage.tread.on = true; g.garage.tread.step(foot, 0.3, x, z, g.player.y + 0.6, this.face); } };
    g.each.push((dt) => this.each(dt));
    addEventListener('mousedown', (e) => { if (this.angler && e.button === 0 && g.input.locked && !g.wheel.on) this.mouse = true; });
    addEventListener('mouseup', () => { this.mouse = false; });
    // Closing the page with a fish in the hands does not cost its reward.
    const keep = () => { if (this.owed) { this.pay(); g.store.flush(); } };
    addEventListener('pagehide', keep);
    document.addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
  }

  private get log() { return this.g.store.data.fish; }
  private get first() { return this.log.view === 'first'; }
  /** The boat we stand in, if any. */
  private get boat() { const G = this.g.garage, v = G.riding ? G.current : null; return v && DECK[v.def.id] ? v : null; }

  // ------------------------------------------------------------- on and off --
  private each(dt: number) {
    if (this.angler) { if (this.g.act !== this.act) this.clean(); return; }
    this.offer(dt);
  }

  /** "Fish here", once the player has stood still for a second facing water, and only when nothing else is on offer. */
  private offer(dt: number) {
    const { g } = this, P = g.player, G = g.garage, v = this.boat;
    const idle = !g.act && !g.tutorial.early && g.settled && g.input.active && !g.emote && !g.wheel.on && (v ? hypot(v.vx, v.vz) < 0.4 : G.walking && P.grounded && !P.swimming && hypot(P.vx, P.vz) < 0.15);
    if (!idle || (!v && street(g.world, P.x, P.z, P.y))) { this.still = 0; this.look = 0; this.found = null; return; }
    if ((this.still += dt) < 1) return;
    if ((this.look -= dt) <= 0) {
      this.look = 0.25; this.found = null;
      // Straight ahead first, then past whatever is in the way: a moored boat, a post, the end of a dock. In a swan boat
      // it is the neck of the swan, which stands better on the right, where the angler is in the picture.
      const off = v?.def.id === 'swan' ? turnTo(v.yaw, P.yaw) : 9, side = off < -0.3 ? -0.5 : 0.5;
      for (this.lead of [...(abs(off) < 0.45 ? [side - off, -side - off] : []), 0, 0.22, -0.22, 0.45, -0.45]) { const w = P.yaw + this.lead, s = this.stretch(w, 12); if (s && (this.found = waterAt(g.world, P.x - sin(w) * (s[0] + 1), P.z - cos(w) * (s[0] + 1)))) break; }
    }
    // Far away on paper, so that anything else within reach wins.
    if (this.found) g.prompts.offer({ label: 'Fish here', dist: 99, act: () => this.begin(), ...(v ? { key: 'KeyC', keyName: 'C' } : {}) });
  }

  /** Open water in a direction, or null. */
  private stretch(yaw: number, far: number): [number, number] | null {
    const [x, y, z] = this.base(), v = this.boat, s = reach(this.g.world, x, y, z, yaw, far, v ? 1 : undefined);
    return s && v ? [max(s[0], 2.2), s[1]] : s;
  }

  /** Where the angler's feet are. */
  private base(): [number, number, number] {
    const v = this.boat, P = this.g.player;
    if (!v) return [P.x, P.y, P.z];
    v.model.root.updateMatrixWorld();
    this.d.set(...DECK[v.def.id]); v.model.root.localToWorld(this.d);
    return [this.d.x, this.d.y, this.d.z];
  }

  /** From a board: to the edge beside it, or down onto the ice to a hole of one's choice. */
  private enter(b: (typeof BOARDS)[number], ice: boolean) {
    const { g } = this, P = g.player, [x, z, w] = b.stand;
    if (g.act) return;
    if (ice) { this.entered = b.name; g.hud.say('Pick a hole on the ice. The clock starts with the first tap.', 7); return; }
    P.yaw = w; this.lead = this.dodge = 0;
    this.begin(null, b.name, [x, z]);
  }

  private begin(h: Lair | null = null, name = '', from: [number, number] | null = null) {
    const { g } = this, P = g.player, L = this.log;
    if (g.act) return;
    this.hole = h; this.way = []; this.entered = '';
    this.derby = name ? new Derby(name) : null; this.act.game = name ? 'derby' : 'fishing'; this.act.title = name ? 'Derby' : 'Fishing';
    if (this.derby) { this.tally.open(); this.tally.draw(this.derby); }
    if (h) this.toHole(h); else if (from) this.way = [from];
    P.vx = P.vy = P.vz = 0; P.autoRun = false; this.trip = { n: 0, xp: 0, best: null };
    this.aim = this.face = this.yaw0 = P.yaw; this.pitch0 = P.pitch;
    this.calm = this.age = this.off = this.lean = this.envT = this.spanT = this.dodge = 0; this.spanYaw = 9;
    this.loose = true; this.mouse = this.seen = this.freed = false; this.hop = this.leap = this.guest = this.fall = null; this.bounce.t = this.dull = this.along = this.held = this.stick = 0; this.seat = this.release = -1; this.home = [P.x, P.z];
    this.angler = new Angler({
      env: () => this.env, rod: () => rod(this.holding), past: L, rnd: Math.random, reach: () => this.span,
      sign: (d, s) => { const [x, z] = this.place(d, s); return max(this.env.at === 'reef' ? 1 : 0, this.shoal.near(x, z), d > this.near + 5 ? 0.6 * rough(g.world, x, z) : 0); },
      seen: (d, s) => this.shoal.at(...this.place(d, s)),
      free: (d, s) => wet(g.world, ...this.place(d, s)),
      lure: () => this.metals, deep: h?.deep,
    });
    if (h) { this.aim = h.yaw; this.sea = h.y - 0.1; this.water = h.water; this.span = [0, 1]; this.env = this.about(); cast(L, Date.now()); this.sounder.open(); } else this.survey(true);
    this.shoal.clear();
    this.actor.reset(); g.avatar.ghost('none'); // whoever walked in first person has no head at the moment
    this.take();
    if (h) { this.shelf = this.stool = null; this.crate.visible = false; this.putFlask(null); } else if (this.way.length) this.crate.visible = false; else { this.toEdge(); this.putBox(); }
    g.stage.scene.add(this.gear);
    this.gauge.open();
    this.tip.set(P.x, P.y + 2, P.z);
    g.act = this.act;
    this.keys();
    audio.play('mount', 0.8);
  }

  /** Round the hole to the bucket behind it, not through the water. */
  private toHole(h: Lair) {
    const P = this.g.player, f = [-sin(h.yaw), -cos(h.yaw)], r = [cos(h.yaw), -sin(h.yaw)], at = (u: number, v: number): [number, number] => [h.x + f[0] * u + r[0] * v, h.z + f[1] * u + r[1] * v], u = (P.x - h.x) * f[0] + (P.z - h.z) * f[1], v = (P.x - h.x) * r[0] + (P.z - h.z) * r[1], side = v < 0 ? -1 : 1;
    this.way = [...(u < -0.5 && abs(v) < 0.44 ? [at(-0.72, 0.48 * side)] : []), ...(u > -0.2 && abs(v) < 0.55 ? [at(max(u, 0), 0.62 * side)] : []), ...(u > -0.35 ? [at(-0.44, 0.55 * side)] : []), at(-0.44, 0)];
    this.down = -1;
  }
  /** On the way there, and down onto it. True once one sits. */
  private seated(dt: number) {
    const h = this.hole!, P = this.g.player, s: [number, number] = [h.x + sin(h.yaw) * REACH, h.z + cos(h.yaw) * REACH];
    if (this.down < 0) {
      const [x, z] = this.way[0], d = hypot(x - P.x, z - P.z), go = min(d, 1.05 * dt);
      if (d > 0.02 && this.age < 4) { P.x += ((x - P.x) / d) * go; P.z += ((z - P.z) / d) * go; } else { this.way.shift(); if (!this.way.length || this.age >= 4) { this.down = 0; this.stood = [P.x, P.z]; audio.hiss(420, 0.8, 0.07, 0.14, 0.45, 0.02); } }
      P.y = h.y; P.eyeY = P.y + 1.66;
      return false;
    }
    this.down += dt;
    const k = ease(this.down / 0.75); P.x = this.stood[0] + (s[0] - this.stood[0]) * k; P.z = this.stood[1] + (s[1] - this.stood[1]) * k;
    return this.down > 0.55;
  }

  /** Something that may stand on Casimir's list. */
  private deed(d: Deed) {
    const { g } = this, l = dare(this.log, d, Date.now());
    if (!l.length) return;
    g.store.touch();
    const t = `One for Casimir's list: "${l.map((q) => q.say).join(' ')}"`;
    if (this.brisk && !this.derby!.over) this.news.push(t); else g.hud.say(t, 6);
  }
  /** Hour of the day in Chicago, and whether the sun is still to rise. */
  private late(): Pick<Deed, 'hour' | 'dark'> { const t = this.g.stage.conditions.time, { rise } = sunDay(t), h = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', hourCycle: 'h23' }).format(t)); return { hour: h, dark: t.getTime() < rise || h < 4 }; }

  private get near() { return this.span?.[0] ?? 2; }
  /** A lure is on the line. */
  private get metals() { return !this.hole && this.log.tackle === 'lure' && this.holding !== 'cane'; }

  /** Up to the edge, or to the rail, or back from it when the toes hang over. */
  private toEdge() {
    const P = this.g.player, W = this.g.world, w = P.yaw + this.lead;
    this.approach = 0;
    if (this.boat) return;
    const b = brink(W, P.x, P.y, P.z, w, 2.6);
    if (b.d > 2.5) return;
    const go = b.d - (b.rail ? 0.36 : EDGE);
    if (go > 0) this.approach = go; else if (go < -0.12) { const back = brink(W, P.x, P.y, P.z, w + PI, 0.9); this.approach = -min(-go, max(0, back.d - 0.35)); }
  }
  /** One frame of that. The figure takes small steps by itself, because its feet stay on the ground. */
  private walk(dt: number) {
    if (this.way.length) { // from the board to the water
      const P = this.g.player, W = this.g.world, [x, z] = this.way[0], d = hypot(x - P.x, z - P.z), go = min(d, 1.3 * dt);
      if (d > 0.03 && this.age < 4) { P.x += ((x - P.x) / d) * go; P.z += ((z - P.z) / d) * go; } else { P.x = x; P.z = z; this.way = []; }
      const y = W.floor(P.x, P.z, P.y + 0.5).y; P.eyeY += y - P.y; P.y = y; this.spanT = 0; this.home = [P.x, P.z];
      if (!this.way.length) { this.survey(true); this.toEdge(); this.putBox(); }
      return;
    }
    if (!this.approach) return;
    const P = this.g.player, W = this.g.world, d = Math.sign(this.approach) * min(abs(this.approach), PACE * dt), w = this.aim, x = P.x - sin(w) * d, z = P.z - cos(w) * d, f = W.floor(x, z, P.y + 0.4);
    if (f.kind === 'water' || abs(f.y - P.y) > 0.3) { this.approach = 0; return; }
    P.x = x; P.z = z; P.eyeY += f.y - P.y; P.y = f.y; this.approach = abs(this.approach) - abs(d) < 0.005 ? 0 : this.approach - d; this.spanT = 0; this.home = [P.x, P.z];
    if (!this.approach) this.putBox();
  }

  /** Put the tackle box down to the left behind one's feet. Whoever sits down pulls it up behind them, if there is room. */
  private putBox() {
    const P = this.g.player, W = this.g.world, w = this.aim, flat = (u: number, v: number): [number, number, number] | null => { // u behind, v to the right
      for (const [a, b] of [[0, 0], [0.14, 0.22], [0.14, -0.22], [-0.14, 0.22], [-0.14, -0.22]]) { const x = P.x + sin(w) * (u + a) + cos(w) * (v + b), z = P.z + cos(w) * (u + a) - sin(w) * (v + b), f = W.floor(x, z, P.y + 0.4); if (f.kind === 'water' || abs(f.y - P.y) > 0.09 || W.collision.blocked(x, z, f.y + 0.1, f.y + 0.9)) return null; }
      const x = P.x + sin(w) * u + cos(w) * v, z = P.z + cos(w) * u - sin(w) * v; return [x, W.floor(x, z, P.y + 0.4).y, z];
    }, here = this.boat ? null : flat(0.42, 0), side = this.boat ? null : flat(0.3, -0.72) ?? flat(0.3, 0.8) ?? here;
    this.putFlask(side);
    this.stool = here; this.shelf = side; this.crate.visible = !!side; this.crateTurn = w + PI / 2 - (side === here ? 0 : 0.35);
    if (side) { this.crate.position.set(...side); this.crate.rotation.set(0, this.crateTurn, 0); }
  }
  /** Casimir's second thermos, for whoever has done all of his list: beside the box, or beside the bucket. */
  private putFlask(at: [number, number, number] | null) {
    const f = this.flask, h = this.hole, w = this.aim;
    f.visible = finished(this.log) && (!!at || !!h);
    if (!f.visible) return;
    if (h) f.position.set(h.x + sin(w) * 0.8 - cos(w) * 0.42, h.y, h.z + cos(w) * 0.8 + sin(w) * 0.42); else { const [x, y, z] = at!; f.position.set(x - sin(w) * 0.42 + cos(w) * 0.12, y, z - cos(w) * 0.42 - sin(w) * 0.12); }
    f.rotation.y = w + 1.1;
  }

  /** Under whoever sits, and back when they get up. */
  private pushBox(dt: number) {
    const to = this.seat >= 0 ? this.stool : this.shelf, c = this.crate, k = 1 - exp(-(this.seat >= 0 ? 10 : 5) * dt), turn = this.seat >= 0 ? this.aim + PI / 2 : this.crateTurn;
    if (!to || !c.visible) return;
    c.position.x += (to[0] - c.position.x) * k; c.position.y += (to[1] - c.position.y) * k; c.position.z += (to[2] - c.position.z) * k; c.rotation.y += turnTo(c.rotation.y, turn) * k;
  }

  /** Put the rod away. */
  private stop() {
    this.box.close();
    if (this.angler?.fish) { this.log.lost++; this.g.store.touch(); }
    const D = !!this.derby;
    this.g.act = null;
    audio.play('mount', 0.6);
    this.clean();
    const { n, xp, best: b } = this.trip;
    if (n > 1 && b && !D) this.g.hud.say(`${n} fish, ${xp.toLocaleString('en-US')} XP. The best was ${b.kind === GOLDEN ? 'golden' : `${/^a/i.test(b.kind!.name) ? 'an' : 'a'} ${b.kind!.name.toLowerCase()}, ${b.len.toFixed(1)} in`}.`, 6);
  }

  /** Leave nothing behind, however it ended. */
  private clean() {
    if (!this.angler) return;
    const { g } = this;
    this.angler = null;
    this.pay();
    this.drop();
    this.box.close();
    if (this.fall) { scrap(this.fall.o); this.fall = null; }
    this.sounder.close(); this.tally.close(); card(g).close(); this.derby = null; this.tell(); for (const r of this.rulers) r.visible = false;
    if (this.hole) { // up from the bucket, a step to the side
      const h = this.hole, P = g.player; this.hole = null; this.way = [];
      if (hypot(P.x - h.x, P.z - h.z) < 2.5) { P.x = h.x + sin(h.yaw) * 0.55 + cos(h.yaw) * 0.55; P.z = h.z + cos(h.yaw) * 0.55 - sin(h.yaw) * 0.55; P.y = h.y; P.vx = P.vy = P.vz = 0; }
    }
    this.behead(false);
    this.rod.mesh.removeFromParent(); this.rod.mesh.geometry.dispose(); (this.rod.mesh.material as THREE.Material).dispose();
    if (this.jumper) scrap(this.jumper);
    this.jumper = this.jumps = null; this.leap = this.hop = this.guest = null;
    this.gear.removeFromParent();
    this.line.mesh.visible = this.float.visible = this.metal.visible = this.signs.mesh.visible = false;
    this.shoal.clear();
    this.gauge.close();
    for (const l of ['water', 'drag', 'line', 'wind'] as const) audio.loop(l, 0);
    this.mouse = false;
    this.still = -1.5; // do not offer it again at once
    g.player.pitch = clamp(g.player.pitch, -0.3, 0.3); // the view was led to the water or into the hole
    g.player.autoRun = false;
    // Someone standing in third person goes on facing the way they fished.
    if (!this.boat) (g as unknown as { faceYaw: number }).faceYaw = this.face;
  }

  /** Take the chosen rod in hand. */
  private take() {
    const r = makeRod(this.holding = this.hole ? 'ice' : this.log.rod); // on the ice one lies ready
    if (this.rod) { this.rod.mesh.removeFromParent(); this.rod.mesh.geometry.dispose(); (this.rod.mesh.material as THREE.Material).dispose(); }
    this.rod = r;
    this.g.avatar.root.add(r.mesh);
  }
  /** C opens the tackle box, and closes it. */
  private lid() {
    if (this.box.on) { this.box.close(); this.keys(); return; }
    const L = this.log;
    this.box.open(RODS.filter((r) => !r.need || L.got[r.need]), { rod: L.rod, lure: L.tackle === 'lure' });
    this.stick = 9; this.keys(); audio.hiss(700, 1.4, 0.09, 0.09, 0, 0.004); audio.tone(420, 0.03, 0.08, 'triangle', 0.05);
  }
  private choose(id: string, lure: boolean) {
    const L = this.log, r = L.rod !== id, t = id !== 'cane' && (L.tackle === 'lure') !== lure;
    if (!r && !t) return;
    L.rod = id; if (id !== 'cane') L.tackle = lure ? 'lure' : 'bobber';
    this.g.store.touch();
    if (r) this.swap(); else { this.keys(); audio.hiss(3200, 2, 0.06, 0.05, 0, 0.002); }
  }
  /** Keys and stick while it is open. */
  private rummage() {
    const I = this.g.input, [f, r] = I.move(), to = abs(f) > 0.6 ? 2 * Math.sign(f) : abs(r) > 0.6 ? Math.sign(r) : 0;
    if (I.hit('Space') || I.hit('KeyC') || I.hit('KeyE')) { for (const k of ['Space', 'KeyC', 'KeyE']) I.eat(k); this.box.close(); this.keys(); this.loose = false; this.closing = true; return; }
    if (to !== this.stick) { this.stick = to; if (abs(to) === 2) this.box.step(-Math.sign(to)); else if (to) this.box.flip(); }
  }
  private swap() {
    this.take(); this.keys();
    this.actor.tug(0.8); this.spanYaw = 9;
    if (!this.box.on) this.gauge.say(rod(this.holding).name, 2);
    audio.play('mount', 0.7);
  }

  // ------------------------------------------------------------------ rules --
  /** World position of a distance and angle from the angler. */
  private place(d: number, s: number): [number, number] { if (this.hole) return [this.hole.x, this.hole.z]; const [x, , z] = this.base(), a = this.aim - s; return [x - sin(a) * d, z - cos(a) * d]; }

  /** The sky over the player, and whether this place is known for something. */
  private about(): Env { const P = this.g.player; return { ...outside(this.g, this.water), at: spotAt(P.x, P.z) }; }

  /** Look at the water ahead and the sky, now and then or when the player has turned. */
  private survey(now = false) {
    const { g } = this, P = g.player, p = this.angler!.phase;
    if (this.hole) { if (this.envT <= 0) { this.envT = 1; this.env = this.about(); } return; }
    if (p === 'ready' || p === 'load') {
      if (p === 'load' && this.dodge) { this.lead += this.dodge; this.dodge = 0; } // the view comes along
      const to = P.yaw + this.lead, far = rod(this.holding).cast;
      this.aim = to + this.dodge;
      if (now || abs(turnTo(this.spanYaw, to)) > 0.02 || this.spanT <= 0) {
        this.spanYaw = to; this.spanT = 0.3; this.dodge = 0;
        let s = this.stretch(to, far);
        // With a rock right ahead the rod points past it, on the nearer side.
        if (!s) for (const e of [0.12, -0.12, 0.24, -0.24, 0.36, -0.36, 0.48, -0.48]) if ((s = this.stretch(to + e, far))) { this.dodge = e; break; }
        this.aim = to + this.dodge;
        const w = s && waterAt(g.world, ...this.place(s[0] + 1, 0));
        this.span = w ? s : null;
        if (w && s) { this.sea = g.world.surface(...this.place(s[0] + 1, 0)).y; if (w !== this.water) { this.water = w; this.envT = 0; this.keys(); } }
      }
    }
    if (now || this.envT <= 0) { this.envT = 1; this.env = this.about(); }
  }

  private update(dt: number) {
    if (!(dt > 0)) return;
    const { g } = this, I = g.input, a = this.angler!, P = g.player, L = this.log;
    this.age += dt; this.spanT -= dt; this.envT -= dt;
    if (I.hit('KeyE') && !this.box.on) { I.eat('KeyE'); this.stop(); return; }
    if (I.hit('KeyV')) { // the view while fishing is its own: undo what the game just did to the walking view
      const k = g.garage.walking ? 'foot' : 'ride', c = g.store.data.camera;
      c[k] = c[k] === 'first' ? 'third' : 'first';
      L.view = this.first ? 'third' : 'first'; g.store.touch(); g.rig.cut(); this.seen = false;
      if (this.hole) { P.yaw = this.first ? this.aim : this.aim + PI - 0.6; P.pitch = this.first ? -0.9 : -0.19; }
    }
    if (a.phase === 'ready') { if (this.box.on) this.rummage(); else if (I.hit('KeyC')) { I.eat('KeyC'); this.lid(); } else if (L.rod !== this.holding && !this.hole) this.swap(); } // picked in the journal
    else if (I.hit('KeyC') && this.kneels(a)) { I.eat('KeyC'); this.release = 0; a.linger(2.45 - a.remains); this.keys(); }
    if (this.release >= 0) this.release += dt;
    const box = this.box.on, [f, r] = box ? [0, 0] : I.move();
    this.lean = clamp(r + (I.held('ArrowRight') ? 1 : 0) - (I.held('ArrowLeft') ? 1 : 0), -1, 1);
    if (!box && this.walksOff(dt, f, r, a)) { this.stop(); return; }
    const v = this.boat;
    if (v) { v.update(dt, IDLE); this.drift(dt, v); P.x = v.x; P.y = v.y; P.z = v.z; P.vx = P.vy = P.vz = 0; P.eyeY = v.y + v.def.eye[1]; audio.loop('engine', 0); }

    if (this.hole) { if (!this.seated(dt)) { this.steer(dt, a); this.show(dt, a); return; } } else this.walk(dt);
    if (this.derby?.over) { this.after(dt, a); return; }
    this.survey();
    this.steer(dt, a);
    if (this.derby) { this.time(dt, a); if (!this.angler || this.derby.over) return; }
    const phase = a.phase;
    if (!g.input.locked) this.mouse = false;
    if (a.fish) { this.follow(dt, a); this.worst = max(this.worst, a.tension / a.limit); }
    if (this.closing && !I.held('Space')) this.closing = false;
    a.step(dt, { hold: !box && !this.closing && (I.held('Space') || this.mouse), lost: I.slipped('Space'), lean: this.lean });
    for (const c of a.cues) this.cue(c, a);
    a.cues.length = 0;
    if (!this.angler) return;
    if (a.phase !== phase) { this.loose = false; if (a.phase === 'load') { this.approach = 0; if (!this.hole) this.way = []; } if (a.phase !== 'land') this.release = -1; this.keys(); }
    const next = a.plan?.what ?? a.swim?.who?.what ?? a.fish?.what ?? a.hole?.bite?.k.what;
    if (next && next !== this.what && !this.fall) this.prepare(next);
    this.rest(dt, a);
    if (this.hole && this.bit !== a.biting) { this.bit = a.biting; this.keys(); } // the button says so as well

    const [x, , z] = this.base();
    if (!this.hole) this.shoal.update(dt, x, z, a.phase === 'ready' || a.phase === 'load' ? P.yaw : this.aim, this.near, rod(this.holding).cast, WEEDS[this.water] * (0.12 + 0.88 * U.uLeaf.value));
    this.noise(dt, a);
    this.show(dt, a);
  }

  /** Nothing bites: one sits down on the tackle box, until something does. */
  private rest(dt: number, a: Angler) {
    if (a.phase === 'fight' || a.biting) this.dull = 0; else if (a.phase === 'wait') this.dull += dt;
    const may = a.phase === 'wait' && !a.biting && !a.reeling;
    if (this.seat >= 0) this.seat = may ? this.seat + dt : -1; else if (may && this.stool && a.t > 2.5 && this.dull > DULL && !this.brisk) { this.seat = 0; audio.hiss(700, 1.2, 0.06, 0.22, 0.05, 0.05); audio.hiss(300, 0.8, 0.08, 0.1, 0.75, 0.01); }
    this.pushBox(dt);
  }
  /** Can this catch be put back by hand? */
  private kneels(a: Angler) { return a.phase === 'land' && !!this.what?.kind && this.what.kind.id !== 'snapper' && !this.boat && !a.hole && !this.brisk && this.release < 0 && a.t > 0.5 && a.remains > TOSS; }
  /** Everything goes faster in a derby. */
  private get brisk() { return !!this.derby; }

  /** The clock of a derby. It runs from the first cast on, and a fish that is on the line when it stops still counts. */
  private time(dt: number, a: Angler) {
    const D = this.derby!, was = D.left;
    if (!D.on && (a.phase === 'load' || (this.hole && a.phase === 'jig' && a.hole!.t > 0 && this.g.input.held('Space')))) D.on = true;
    if (D.on) D.left = max(0, D.left - dt);
    if (Math.ceil(was) !== Math.ceil(D.left) && D.left < 10 && D.left > 0) audio.tone(880, 0.05, 0.06, 'square', 0, 0.002);
    this.tally.draw(D); this.act.note = !D.on ? (this.hole ? 'The clock starts with the first tap' : 'The clock starts with your first cast') : D.left > 0 ? `${clock(D.left)} left, ${D.inches} in` : 'The last one counts';
    if (was > 0 && D.left <= 0) { audio.tone(330, 0.16, 0.5, 'triangle', 0, 0.01); audio.tone(247, 0.16, 0.8, 'triangle', 0.22, 0.01); if (a.phase === 'fight') this.gauge.say('Last one', 1.6); }
    if (D.left <= 0 && a.phase !== 'fight' && a.phase !== 'land') this.finish(a);
  }
  /** What one has earned in the meantime. */
  private tell() { for (const t of this.news.splice(0)) this.g.hud.say(t, 7); }
  private finish(a: Angler) {
    const { g } = this, D = this.derby!, n = D.inches, long = D.five[0];
    D.over = true; this.tell(); a.halt(); this.shy(); this.drop(); this.seat = -1; this.gauge.hush(); this.gauge.done();
    const { record: _, ...j } = judge(g, 'derby', n);
    card(g).show({ title: `Derby, ${D.name}`, big: String(n), unit: n === 1 ? 'inch' : 'inches', ...j, art: D.five.length ? lineup(D) : undefined, facts: long ? [['Landed', String(D.all)], ['Longest', `${long.kind!.name}, ${long.len.toFixed(1)} in`]] : [['Landed', '0']], who: D.name === 'Diversey Harbor' ? 'Casimir' : undefined, says: verdict(n, D.all) }, 1e9);
    if (j.good && n) this.actor.say('yes');
    this.deed({ inches: n });
    this.keys(); this.act.note = `${n} inches`;
  }
  /** The card is up: again, or home. */
  private after(dt: number, a: Angler) {
    const I = this.g.input, D = this.derby!;
    if (!this.closing && I.hit('Space')) {
      I.eat('Space'); this.closing = true; this.derby = new Derby(D.name); card(this.g).close(); this.tally.open(); this.tally.draw(this.derby); if (a.hole) a.hole.t = 0;
      this.trip = { n: 0, xp: 0, best: null }; this.keys(); audio.play('click');
    }
    if (this.closing && !I.held('Space')) this.closing = false;
    this.survey(); this.steer(dt, a); this.noise(dt, a); this.gauge.idle(); this.gauge.help(''); this.gauge.tick(dt);
  }

  /** Something big runs along the shore: the feet go with it, as far as there is ground in front of the water. */
  private follow(dt: number, a: Angler) {
    const f = a.fish!, P = this.g.player, W = this.g.world;
    if (this.boat || a.hole) return;
    const want = f.what.lb > 1.8 && f.age > 0.8 ? Math.sign(f.side) * clamp((abs(f.side) - 0.24) / 0.2, 0, 1) : 0;
    this.along += (want - this.along) * (1 - exp(-3 * dt));
    if (abs(this.along) < 0.08) return;
    const [fx, fz] = this.place(a.dist, a.side), v = abs(this.along) * 0.8 * dt, w = this.aim - (Math.sign(this.along) * PI) / 2;
    for (const e of [0, 0.35, -0.35, 0.7, -0.7]) {
      const x = P.x - sin(w + e) * v, z = P.z - cos(w + e) * v, ahead = 0.25; // looks a little ahead, so that nobody ends in a corner
      if (hypot(x - this.home[0], z - this.home[1]) > FAR || !stands(W, x - sin(w + e) * ahead, z - cos(w + e) * ahead, P.y, this.aim) || !stands(W, x, z, P.y, this.aim)) continue;
      const y = W.floor(x, z, P.y + 0.35).y;
      P.x = x; P.z = z; P.eyeY += y - P.y; P.y = y;
      a.moved(hypot(x - fx, z - fz), turnTo(Math.atan2(x - fx, z - fz), this.aim));
      return;
    }
    this.along = 0;
  }

  /** Out on the open lake the wind takes a boat along while one fishes, slowly. Whoever came for the reef has to come back to it. */
  private drift(dt: number, v: { x: number; z: number }) {
    if (this.water !== 'lake' || this.g.world.surface(v.x, v.z).loaded) return; // near the shore it lies still
    const [wx, wz] = this.g.stage.conditions.wind, k = 0.045 * min(1, this.age / 4) * dt, was = this.env.at === 'reef';
    v.x += wx * k; v.z += wz * k;
    if (was && hypot(v.x - 3000, v.z + 600) > SHOAL + 11.8 && hypot(v.x - 3000, v.z + 600) < SHOAL + 12) this.gauge.say('Drifting off the reef', 2.5);
  }

  /** Pushing the stick or a walking key with no fish on means the player wants to go. */
  private walksOff(dt: number, f: number, r: number, a: Angler) {
    const m = hypot(f, r), idle = a.phase === 'ready' || a.phase === 'back';
    if (a.phase === 'jig') { if (m < 0.3) this.loose = true; this.off = m > 0.7 && this.loose ? this.off + dt : 0; return this.off > 0.8; }
    if (m < 0.3) this.loose = true;
    this.off = m > 0.6 && this.loose && (idle || ((a.phase === 'wait' || a.phase === 'swim') && abs(f) > 0.7)) ? this.off + dt : 0;
    return this.off > (idle ? 0.35 : 1);
  }

  /** The player looks around freely. Only when they have not for a moment does the view follow what happens. */
  private steer(dt: number, a: Angler) {
    const P = this.g.player, moved = abs(turnTo(this.yaw0, P.yaw)) > 1e-5 || abs(P.pitch - this.pitch0) > 1e-5, cam = this.g.stage.camera.position;
    this.calm = moved ? 0 : this.calm + dt;
    if (this.lead) { const k = Math.sign(this.lead) * min(abs(this.lead), 1.5 * dt); P.yaw += k; this.lead -= k; }
    if (this.hole) { // from the front quarter, or straight down at the hole
      const land = a.phase === 'land';
      if (this.age < 2.6 && this.calm > 0.05) { const k = 1 - exp(-3.2 * dt), w = this.first ? this.aim : this.aim + PI - 0.6; P.yaw += turnTo(P.yaw, w) * k; P.pitch += ((this.first ? -0.9 : -0.19) - P.pitch) * k; } else if (this.first && this.calm > 0.35 && (land || this.glance)) { this.glance = land || abs(P.pitch + 0.9) > 0.03; P.pitch += ((land ? -0.2 : -0.9) - P.pitch) * (1 - exp(-4 * dt)); }
      this.yaw0 = P.yaw; this.pitch0 = P.pitch; return;
    }
    const [, y] = this.base(), down = (d: number) => clamp(-Math.atan2(y + (this.first ? 1.9 : 2.4) - this.sea, d + 3) + 0.07, -0.55, 0.05);
    if (a.phase === 'fight' && this.calm > 0.45) { const k = 1 - exp(-2.4 * dt); P.yaw += turnTo(P.yaw, this.aim - a.side * 0.75) * k; P.pitch += (down(a.dist) - P.pitch) * k * 0.7; }
    else if ((a.phase === 'wait' || a.phase === 'swim' || a.phase === 'round' || (a.phase === 'land' && !!this.what?.junk && this.met)) && this.calm > 0.5) { // between the tip of the rod and what floats out there
      const [x, z] = this.place(a.dist, a.side), t = this.tip, u = this.first ? 0.2 : 0.42, k = (1 - exp(-1.5 * dt)) * min(1, (this.calm - 0.5) * 2), w1 = Math.atan2(cam.x - x, cam.z - z), p1 = Math.atan2(this.sea - cam.y, hypot(cam.x - x, cam.z - z)), w2 = Math.atan2(cam.x - t.x, cam.z - t.z), p2 = Math.atan2(t.y - cam.y, hypot(cam.x - t.x, cam.z - t.z));
      P.yaw += turnTo(P.yaw, w1 + turnTo(w1, w2) * u) * k; P.pitch += (clamp(p1 + (p2 - p1) * u, -0.9, 0.2) - P.pitch) * k;
    } else if (a.phase === 'land' && this.calm > 0.3) P.pitch += ((this.first ? (this.release >= 0 || (!this.lone && a.t < 1) ? -0.85 : this.lone ? -0.34 : -0.5) : innerHeight > innerWidth ? -0.36 : -0.2) - P.pitch) * (1 - exp(-4 * dt)); else if (this.age < 1.4 && this.calm > 0.1) P.pitch += (down(11) - P.pitch) * (1 - exp(-3.5 * dt));
    this.yaw0 = P.yaw; this.pitch0 = P.pitch;
  }

  /** Controls for the panel and for the buttons on a phone. */
  private keys() {
    const a = this.angler!, p = a.phase, verb = { ready: 'Cast', load: 'Cast', fly: 'Cast', wait: 'Strike', swim: 'Reel', round: '', jig: a.biting ? 'Strike' : 'Jig', fight: 'Reel', land: 'Let go', back: 'Cast' }[p], main = key('Space', 'Space', verb);
    if (this.derby?.over) { this.act.keys = [key('Space', 'Space', 'Again'), key('KeyE', 'E', 'Leave'), VIEW]; return; }
    this.act.keys = this.box.on ? [key('Space', 'Space', 'Done'), key('KeyW', 'W S', 'Rod'), key('KeyA', 'A D', 'Bobber or lure')] : p === 'round' ? [ROUND, VIEW, WAY] : [main, VIEW, WAY, ...(p === 'ready' ? [TACKLE] : this.kneels(a) ? [HAND] : [])]; // the last one comes and goes, so that on a phone the others keep their places
    if (!this.derby) this.act.note = `${rod(this.holding).name}, ${this.metals ? 'lure, ' : ''}${this.hole ? 'under the ice' : NAMES[this.water]}`;
  }

  private splash(x: number, z: number, k: number) {
    const { fx } = this.g, y = this.sea;
    if (this.hole) { fx.burst(x, this.hole.y + 0.03, z, Math.round(3 + 7 * k), 0.4 + 0.6 * k, { color: 0xeef8fb, life: 0.4, size: 0.035 + 0.03 * k, up: 0.9 + 1.4 * k, alpha: 0.85 }); return; }
    fx.burst(x, y + 0.04, z, Math.round(5 + 12 * k), 0.7 + 1.5 * k, { color: 0xeef8fb, life: 0.45 + 0.25 * k, size: 0.045 + 0.05 * k, up: 1.2 + 2.4 * k, alpha: 0.85 });
    { const c = this.g.stage.camera.position; fx.foam.add(x, y + 0.03, z, 0.12 + 0.35 * k, 0.8 + 0.5 * k, 0.5 + 0.4 * k, 0.7 * clamp((hypot(c.x - x, c.y - y, c.z - z) - 1.2) / 4, 0.06, 1)); } // from close up it would be a white plate
    this.shoal.ring(x, z, 0.5 + 0.8 * k);
  }

  private cue(c: Cue, a: Angler) {
    const { g, gauge } = this, L = this.log, [x, z] = this.place(a.dist, a.side), k = clamp((this.what?.lb ?? 0.3) / 12, 0, 1) ** 0.5;
    switch (c) {
      case 'dry': gauge.say('Face the water'); break;
      case 'load': gauge.hush(); audio.hiss(420, 1.2, 0.1, 0.3, 0, 0.08, 'bandpass', 620); audio.tone(150, 0.015, 0.12, 'triangle', 0.1, 0.02, 190); break;
      case 'cast': cast(L, Date.now()); g.store.touch(); this.from.copy(this.end); audio.hiss(900, 1.2, 0.13, 0.3, 0, 0.06, 'bandpass', 2600); audio.hiss(4200, 2.2, 0.05, a.flight, 0.12, 0.05, 'bandpass', 5200); break;
      case 'plop': this.shoal.lure(x, z); this.splash(x, z, 0.12); audio.tone(this.metals ? 700 : 520, 0.07, 0.1, 'sine', 0, 0.004, this.metals ? 330 : 210); audio.hiss(1500, 0.7, 0.05, 0.13); break;
      case 'nibble': this.shoal.ring(x, z, 0.45, 0.9); audio.tone(760, 0.05, 0.05, 'sine', 0, 0.003, 480); audio.hiss(1900, 1.5, 0.05, 0.03, 0, 0.002); break;
      case 'bite': this.splash(x, z, 0.1); this.shoal.ring(x, z, 1.1); audio.tone(400, 0.17, 0.17, 'sine', 0, 0.004, 120); audio.hiss(900, 0.8, 0.09, 0.2); navigator.vibrate?.(30); if (L.landed < 5 || (this.hole && (g.store.data.counts['fish:iced'] ?? 0) < 6)) gauge.say(L.landed < 2 ? (g.hud.touch ? (this.hole ? 'Tap Jig' : 'Tap Strike') : 'Press Space') : 'Now', 0.9); break;
      case 'hook': gauge.hush(); this.guest = null; this.worst = 0; if (a.last) this.deed({ feet: true }); if (a.fish && a.fish.hook === 1) audio.tone(1180, 0.05, 0.1, 'triangle', 0.02, 0.002, 1500); this.splash(x, z, 0.25); audio.hiss(2600, 2, 0.09, 0.14, 0, 0.004, 'bandpass', 4200); audio.play('splash', 0.16); break;
      case 'early': gauge.say('Too early'); this.actor.tug(1.1); this.bounce = { t: 1, k: 2 }; audio.hiss(1400, 1, 0.07, 0.14, 0, 0.004, 'bandpass', 2600); audio.tone(560, 0.05, 0.06, 'sine', 0, 0.003, 300); this.splash(x, z, 0.08); break;
      case 'late': this.row = []; gauge.say('Too late'); this.shy(); this.shoal.ring(x, z, 0.8); audio.tone(300, 0.05, 0.16, 'sine', 0, 0.01, 200); break;
      case 'twitch': this.actor.tug(); this.bounce = { t: 1, k: 0.8 }; this.shoal.lure(x, z); this.shoal.ring(x, z, 0.8); audio.hiss(2200, 2, 0.05, 0.06, 0, 0.003, 'bandpass', 3000); audio.tone(680, 0.035, 0.05, 'sine', 0.03, 0.003, 420); break;
      case 'home': this.row = []; this.shy(); break;
      case 'wary': gauge.say('Gently'); this.actor.tug(); this.bounce = { t: 1, k: 0.8 }; this.shoal.scare(x, z); this.shoal.ring(x, z, 0.8); audio.hiss(1200, 0.8, 0.07, 0.16); break;
      case 'run': audio.hiss(3000, 3, 0.09 + 0.08 * k, 0.55, 0, 0.03); this.splash(x, z, 0.15 + 0.25 * k); break;
      case 'burst': this.splash(x, z, 0.5 + 0.4 * k); audio.play('splash', 0.35); audio.hiss(3200, 3, 0.18, 0.7, 0, 0.02); navigator.vibrate?.(20); break;
      case 'jump': this.hop = { t: 0, h: 0.4 + 0.55 * this.long }; this.splash(x, z, 0.4 + 0.5 * k); audio.play('splash', 0.3 + 0.25 * k); break;
      case 'turn': if (a.fish && a.fish.what.lb > 0.8) this.shoal.ring(x, z, 0.8 + k); break;
      case 'snap': this.row = []; if (this.what && this.what.lb > 2) this.actor.say('no'); L.lost++; g.store.touch(); gauge.say('Line snapped', 2); this.away(x, z); this.splash(x, z, 0.3); audio.hiss(4200, 1.2, 0.2, 0.05, 0, 0.001); audio.tone(900, 0.06, 0.12, 'triangle', 0, 0.002, 260); this.drop(); break;
      case 'free': this.row = []; if (this.what && this.what.lb > 2) this.actor.say('no'); L.lost++; g.store.touch(); gauge.say('Got away', 2); this.away(x, z); this.splash(x, z, 0.25); audio.tone(420, 0.04, 0.2, 'sine', 0, 0.01, 300); this.drop(); break;
      case 'mark': audio.tone(1320, 0.018, 0.05, 'sine', 0, 0.002, 1180); break;
      case 'tap': this.actor.tug(0); audio.hiss(2400, 2, 0.05, 0.03, 0, 0.001); break;
      case 'good': audio.tone(620, 0.03, 0.07, 'sine', 0.02, 0.004, 700); break;
      case 'hasty': gauge.say('Gently', 1); audio.tone(240, 0.05, 0.12, 'sine', 0.02, 0.005, 170); break;
      case 'follow': { const n = this.g.store.data.counts; n['fish:followed'] = (n['fish:followed'] ?? 0) + 1; g.store.touch(); audio.tone(240, 0.05, 0.3, 'sine', 0, 0.06, 180); break; }
      case 'knock': this.splash(x, z, 0.22 + 0.2 * k); audio.tone(300, 0.2, 0.12, 'triangle', 0, 0.002, 120); audio.hiss(900, 0.8, 0.12, 0.16); navigator.vibrate?.(40); if (L.landed < 40 && a.phase === 'swim') gauge.say('Hold', 0.7); break;
      case 'gone': this.row = []; gauge.say('Thought better of it', 1.4); this.shy(); audio.tone(260, 0.04, 0.24, 'sine', 0, 0.02, 170); break;
      case 'around': { const n = g.store.data.counts, k = (n['fish:around'] = (n['fish:around'] ?? 0) + 1); gauge.say(k > 4 ? 'Once around' : g.hud.touch ? 'Once around: left, right, left, right' : 'Once around: A, D, A, D', LURE.around); } audio.tone(330, 0.05, 0.16, 'triangle', 0, 0.01, 440); this.keys(); break;
      case 'half': this.shoal.ring(x, z, 0.7, 0.8); audio.hiss(1300, 0.8, 0.08, 0.2, 0, 0.05, 'bandpass', 700); break;
      case 'land': this.landed(a); break;
      case 'toss': if (this.release < 0) gauge.done(); if (this.release < 0) audio.hiss(800, 1, 0.1, 0.3, 0, 0.08, 'bandpass', 1600); this.pay(); if (this.fish && this.what?.kind?.id === 'snapper') this.splash(this.fish.position.x, this.fish.position.z, 0.2); break;
    }
  }

  /** The one that got away, on its way out. */
  private away(x: number, z: number) { this.shoal.spend(x, z); if (this.what?.kind) this.shoal.flee(x, z, this.aim - this.angler!.side + PI / 2 + (Math.random() - 0.5), this.what); }

  /** Write it down, say what it is, and see what it unlocks. */
  private landed(a: Angler) {
    const { g } = this, L = this.log, c = a.got!, e = enter(L, c, this.env, Date.now()), q = c.kind, [x, z] = this.place(a.dist, a.side);
    if (this.hole) { const n = g.store.data.counts; n['fish:iced'] = (n['fish:iced'] ?? 0) + 1; cast(L, Date.now()); }
    this.drawn = this.freed = false; this.release = -1;
    this.shoal.spend(x, z);
    if (q && !this.lone && !this.brisk && !this.hole) a.linger(0.55); // it takes a knee and both hands
    this.splash(x, z, clamp(0.15 + c.lb / 14, 0, 0.9)); audio.play('splash', clamp(0.12 + c.lb / 25, 0, 0.5));
    if (q === GOLDEN) { a.linger(2.5); g.fx.burst(x, this.sea + 0.5, z, 40, 2.4, { color: [0xffd35a, 0xfff2c0, 0xffb52e], life: 1.5, size: 0.07, up: 3.4, fall: 3, alpha: 1 }); audio.play('fanfare', 0.8); } else if (e.first && q) { a.linger(0.8); audio.play('found', 0.7); } else if (q) audio.play('ching', 0.35);
    const size = q ? `${c.len.toFixed(1)} in${q.turtle ? ' of shell' : ''}, ${c.lb < 0.095 ? `${max(1, Math.round(c.lb * 16))} oz` : `${c.lb.toFixed(c.lb < 1 ? 2 : 1)} lb`}` : c.junk!.line;
    const rank = this.derby ? this.derby.add(c) : -1;
    this.gauge.catch(q?.name ?? c.junk!.name, size, rank > 0 ? ['Your longest so far', 'Counts, second', 'Counts, third', 'Counts, fourth', 'Counts, fifth'][rank - 1] : !rank ? (q && !q.turtle ? 'Too short to count' : 'Not a fish') : q?.id === 'snapper' ? 'Met, not caught' : e.first ? (q === GOLDEN ? 'One of a kind' : 'First one') : e.record ? 'Your longest' : '', `+${e.xp.toLocaleString('en-US')} XP`, q === GOLDEN);
    this.cardTop = this.gauge.cardTop;
    g.store.touch();
    this.owed = { xp: e.xp, marks: e.marks, fish: !!q };
    if (q) this.row.push(q.id); else this.row = [];
    this.deed({ fish: c, rod: this.holding, calm: this.worst <= 1, ice: !!this.hole, row: this.row, mile: this.env.at === 'mile' && this.water === 'river', reef: this.env.at === 'reef', ...this.late() });
    this.joy = !!q && (e.first || e.record || (this.derby ? rank === 1 : c.lb > 8));
    if (q) { const T = this.trip, worth = (k: Catch | null) => (k ? k.kind!.xp * k.len / k.kind!.len[1] : 0); T.n++; T.xp += e.xp; if (worth(c) > worth(T.best)) T.best = c; }
  }

  /** Pay for the catch once it is on its way back, so that no message covers it while it is held up. */
  private pay() {
    const { g, owed: o } = this;
    if (!o) return;
    this.owed = null;
    g.progress.gain(o.xp);
    const news = (t: string) => { if (this.derby && !this.derby.over) this.news.push(t); else g.hud.say(t, 7); };
    for (const m of o.marks) {
      const r = RODS.find((k) => k.need === m);
      if (r) news(`New rod: ${r.name}. ${g.hud.touch ? 'It is in the tackle box.' : 'C opens the tackle box.'}`);
      for (const [, , items] of SLOTS) for (const i of items) if (i.need?.fish === m) news(`New in Look: ${i.name}.${g.hud.touch ? '' : ' Press L.'}`);
    }
    if (o.marks.length && !this.brisk) audio.play('level', 0.7);
    if (this.joy) { this.joy = false; this.actor.say('yes'); }
    if (o.fish) g.quests.complete('fish1');
    if (known(this.log) >= 5) g.quests.complete('fish5');
  }

  // ---------------------------------------------------------------- picture --
  /** Build the fish while the bobber is still, so nothing stutters when it bites. */
  private prepare(c: Catch) {
    this.shy();
    this.drop();
    this.what = c;
    const s = this.shoal.take(c); // the shadow one has been watching
    if (s) { this.guest = { x: s.x, z: s.z, a: s.a, k: 1, w: Math.random() * 6.28 }; if (this.jumps === s) this.jumps = null; }
    this.fish = body(c.kind, c.junk);
    const l = c.len * 0.0254;
    this.long = c.kind ? l + 0.045 * exp(-l / 0.25) : 0.3; // the smallest are drawn a little larger, or nobody would see them
    if (c.kind) this.fish.scale.setScalar(this.long);
    this.fish.visible = false;
    this.gear.add(this.fish);
  }
  private drop() { if (this.fish) scrap(this.fish); this.fish = null; this.what = null; this.hop = null; WAG.value.set(0, 0, 0, 0); }

  /** Whoever was at the bait turns away and is gone. */
  private shy() { const g = this.guest; this.guest = null; if (g && g.k > 0.2 && this.what?.kind) { const [x, z] = this.place(this.angler!.dist, this.angler!.side); this.shoal.flee(g.x, g.z, Math.atan2(z - g.z, g.x - x) + (Math.random() - 0.5), this.what); } }

  /** Build the fish that is going to jump while nobody looks closely. */
  private ready(s: Spot) {
    if (this.jumper) scrap(this.jumper);
    const J = this.jumper = body(s.who!.kind, null), l = s.who!.len * 0.0254;
    J.scale.setScalar(l * 1.35 + 0.05); J.visible = false; // like its shadow a little larger than life
    this.jumps = s; this.gear.add(J);
  }
  /** Somebody breaks the surface. If it is one whose shadow shows, one sees who it is. */
  private leaps(x: number, z: number, s: Spot | null) {
    const k = audio.near(x, z, 60);
    if (!s || s !== this.jumps || this.leap) { this.splash(x, z, 0.1); audio.tone(620, 0.05 * k, 0.07, 'sine', 0, 0.004, 260); audio.hiss(1500, 0.7, 0.05 * k, 0.1); return; }
    const l = s.who!.len * 0.0254;
    this.leap = { t: 0, x, z, a: s.a, h: 0.35 + 0.7 * l };
    this.splash(x, z, clamp(0.15 + l * 0.6, 0, 0.9)); audio.play('splash', (0.25 + 0.4 * l) * k);
  }

  /** Help in the corner of the eye, and the arc. */
  private show(dt: number, a: Angler) {
    const { gauge } = this, L = this.log, green = L.landed < 4, btn = this.g.hud.touch ? 'Cast' : 'Space';
    switch (a.phase) {
      case 'ready': gauge.idle(); gauge.help(L.casts < 4 ? (this.span ? `Hold ${btn}, then let go` : 'Face the water') : L.landed < 10 && this.shoal.spots.some((s) => s.who && !s.gone && !s.off && s.t > 1) ? 'Cast beside the shadow' : ''); break;
      case 'load': gauge.cast(a.power); gauge.help(a.aim ? `${Math.round((a.aim * 3.28084) / 5) * 5} ft` : ''); break;
      case 'swim': { const s = a.swim!, n = this.g.store.data.counts['fish:followed'] ?? 0; gauge.idle(); gauge.help(s.hit >= 0 || n > 11 ? '' : s.followed ? (a.t < s.at + 2.2 ? 'Somebody follows' : 'The closer it swims, the better it likes it') : n < 3 ? (this.g.hud.touch ? 'Hold Reel. Let go, and it sinks' : 'Hold Space. Let go, and it sinks') : ''); break; }
      case 'jig': {
        const h = a.hole!, k = [...h.marks].sort((p, q) => q.m - p.m)[0], gap = k ? h.y - k.d : 0, n = this.g.store.data.counts['fish:iced'] ?? 0, key1 = this.g.hud.touch ? 'Jig' : 'Space';
        gauge.idle(); this.sounder.draw(dt, h, h.y, 0);
        gauge.help(n > 7 || this.down < 0 ? '' : a.biting ? '' : !k ? (n < 2 ? 'Wait for an orange band' : '') : gap < -0.4 ? 'Let it sink to the orange band' : gap > 0.7 ? `Hold ${key1} to wind up` : k.m > 0.5 ? 'It likes that' : `Tap ${key1} once a second`);
        break;
      }
      case 'round': gauge.idle(); gauge.help(this.g.hud.touch ? 'Stick left, right, left, right' : 'A, D, A, D'); break;
      case 'wait': gauge.idle(); gauge.help(green && !a.biting ? 'Wait until it goes under' : ''); break;
      case 'fight': {
        const f = a.fish!, heavy = f.what.lb > 0.8, still = f.move.name === 'sulk';
        gauge.fight(a.tension, a.limit, a.strain, clamp(f.side / 0.62, -1, 1), f.dir, still);
        gauge.help(L.landed > 9 ? '' : a.tension > a.limit * 0.92 || f.move.name === 'jump' ? (green ? `Let go of ${this.g.hud.touch ? 'Reel' : 'Space'}` : 'Give line') : !a.reeling && a.tension < 0.25 ? 'Reel' : heavy && still ? 'Lean to move it' : heavy && f.age > 1.5 ? `Lean ${f.dir > 0 ? 'left' : 'right'}${this.g.hud.touch ? '' : f.dir > 0 ? ' (A)' : ' (D)'}` : green ? `Hold ${this.g.hud.touch ? 'Reel' : 'Space'}` : '');
        break;
      }
      default: gauge.idle(); gauge.help('');
    }
    if (this.hole && a.phase !== 'jig') this.sounder.draw(dt, a.hole!, a.phase === 'fight' ? a.dist : 0.05, a.phase === 'fight' ? a.fish!.what.len : 0);
    gauge.tick(dt);
  }

  private noise(dt: number, a: Angler) {
    // Water against the edge, one soft lap after another.
    if (this.hole) audio.loop('wind', 0.05 + 0.03 * sin(this.age * 0.3)); else audio.loop('water', 0.03, 0.55 + 0.1 * sin(this.age * 0.8));
    if (!this.hole && (this.lap -= dt) <= 0) { this.lap = 1.4 + 2.6 * Math.random(); const r = Math.random(); audio.hiss(400 + 180 * r, 1.2, (this.water === 'lake' ? 0.11 : 0.07) * (0.6 + 0.6 * Math.random()), 0.35 + 0.25 * r, 0, 0.12, 'bandpass', r < 0.5 ? 780 : 360); }
    const T = a.tension, f = a.fish, wind = this.actor.winding, k = f ? T / a.limit : 0, out = f && f.move.out > 0.5 ? clamp(f.e * f.power * min(1.2, f.move.out) * (a.reeling ? 0.6 : 1) - 0.12, 0, 1) : 0;
    if (wind > 0.1 && (this.tick -= dt * wind) <= 0) { this.tick = 0.066; audio.hiss(2300 + 500 * wind + 300 * Math.random(), 1.6, 0.13 + 0.08 * wind, 0.016, 0, 0.001); }
    audio.loop('drag', 0.2 * out, 0.8 + 0.55 * out); audio.loop('line', 0.22 * clamp((k - 0.72) / 0.28, 0, 1), 0.8 + 0.45 * k);
    if (!f) { this.creak = 0; return; }
    // The rod creaks higher and faster as the line tightens.
    if (k > 0.72 && (this.creak -= dt) <= 0) { this.creak = 0.34 - 0.24 * clamp((k - 0.72) / 0.4, 0, 1); audio.tone(120 + 210 * k, 0.035 + 0.12 * clamp(k - 0.72, 0, 0.5), 0.1, 'sawtooth', 0, 0.012, 150 + 260 * k); }
    if (a.fish && (this.slosh -= dt) <= 0) { this.slosh = 0.35 + Math.random() * 0.5; if (this.risen(a) > 0.4 && !this.hop && !this.hole) { const [x, z] = this.place(a.dist, a.side); this.splash(x, z, 0.08 + 0.2 * clamp(a.fish.what.lb / 10, 0, 1)); audio.hiss(1100, 0.6, 0.12, 0.25, 0, 0.02, 'bandpass', 600); } }
  }

  /** 0 deep down, 1 at the surface: tired fish and fish near the angler come up. */
  private risen(a: Angler) { const f = a.fish; return f ? max(ease((0.4 - f.energy) / 0.3), ease((this.near + 4.5 - a.dist) / 3)) : 0; }

  /** Seen from inside, the head is in the way. */
  private behead(on: boolean) {
    const A = this.g.avatar;
    A.figure.only(on ? OWN : null);
    A.part('head').traverse((o) => { if (o instanceof THREE.Mesh) { o.userData.mat ??= o.material; o.material = on ? GHOST : o.userData.mat; } });
  }

  /** Camera over the right shoulder, or through the eyes. */
  private view(dt: number) {
    const { g, actor } = this, P = g.player, S = g.stage, a = this.angler!, [x, y, z] = this.base(), look = g.input.held('KeyZ'), fov = g.settings.fov, first = this.first;
    // Closer to a bobber or a fish far out, so that one sees it go under: a long lens while nothing happens, a wider one for the fight.
    const far = a.dist - this.near, want = look ? 24 : a.phase === 'fight' && !this.hole ? fov - clamp((far - 3) * 1.8, 0, first ? 10 : 20) : a.phase === 'wait' || a.phase === 'swim' ? fov + ((first ? 42 : 34) - fov) * clamp((far - 1) / 5, 0, 1) : a.phase === 'round' ? fov * 0.75 : a.phase === 'land' && this.met && this.what!.junk ? 34 : this.hole ? (first ? fov * 0.9 : fov * 0.72) : fov, zoom = want - fov;
    if (abs(S.zoom - zoom) > 0.05) { S.zoom += (zoom - S.zoom) * (1 - exp(-(look || S.zoom < 24 - fov + 4 ? 9 : zoom < S.zoom && a.phase !== 'fight' ? 1.6 : 3) * dt)); S.lens(); }
    this.behead(first);
    // Nobody lifts a snapping turtle. This one is met at eye level, from the water.
    if (a.phase === 'land' && this.what?.kind?.id === 'snapper' && this.fish) {
      const o = this.fish.position, s = sin(this.aim), c = cos(this.aim), cx = o.x - s * 1.02 + c * 0.48, cz = o.z - c * 1.02 - s * 0.48;
      if (wet(g.world, cx, cz)) { S.camera.position.set(cx, this.sea + 0.44, cz); S.camera.lookAt(o.x, this.sea - 0.13, o.z); g.rig.cut(); return true; }
    }
    if (first) { // the eyes of the figure: all the way with it when it kneels or sits, half when it leans
      const e = actor.eye, k = LOW.has(actor.id) ? 1 : 0.5, n = this.eye, c = cos(this.face + PI / 2), s = sin(this.face + PI / 2);
      this.a.set(0.13 + (e.x - 0.13) * k, 1.62 + (e.y - 1.62) * k, e.z * k);
      if (this.seen) n.lerp(this.a, 1 - exp(-11 * dt)); else { n.copy(this.a); this.seen = true; }
      g.rig.first(x + n.x * c + n.z * s, y + n.y, z - n.x * s + n.z * c, P.yaw, P.pitch);
      return true;
    }
    this.seen = false;
    if (this.hole) { // round the bucket, so that the hole lies in the lower third
      const h = this.hole, k = this.down < 0 ? 0 : ease(this.down / 0.8), show = a.phase === 'land' ? 1 : 0, far = (innerHeight > innerWidth ? 3.1 : 2.6) + 0.5 * (1 - k); this.held += (show - this.held) * (1 - exp(-5 * dt));
      g.rig.third(dt, x + (h.x - x) * 0.3, y + 1.35 - 0.62 * k + 0.1 * this.held, z + (h.z - z) * 0.3, P.yaw, P.pitch, far - 0.35 * this.held, 0);
      return true;
    }
    const tall = innerHeight > innerWidth, show = a.phase === 'land' && !this.met, close = show ? (this.lone ? 2.05 : this.release >= 0 || a.t < 0.9 ? 3 : 2.5) : tall ? 3.7 : 3.3, side = this.boat ? -0.95 : tall ? 0.42 : 0.72; // the flag of the motorboat stands on the right
    // Aim lower, just as far as it takes to keep what is held up above the card, whatever the screen.
    const held = this.held, L = this.long;
    let low = 0;
    if (show && held > 0.01) {
      const under = this.lone ? 0.2 + 0.97 * L : this.what?.junk ? 0.95 : 0.36 + 0.17 * L, half = innerHeight / 2, q = ((this.cardTop - 12 - half) / half) * Math.tan((S.camera.fov * PI) / 360), s = sin(-P.pitch), c = cos(P.pitch), arm = 0.38;
      low = clamp(under - (q * (close - arm * c) - arm * s) / (c - q * s), 0, 0.62) * held; // how far below the middle of the picture the card begins, at the distance of the hands
    }
    if (LOW.has(actor.id)) low += actor.id === 'sit' ? 0.34 * ease(this.seat / 0.9) : 0.3;
    const high = show ? 0 : 0.5; // from a little above one sees the water better
    g.rig.third(dt, x, y + 1.52 + high - low, z, P.yaw, P.pitch, close, show ? side * 0.45 : side);
    return true;
  }

  /** The figure, the rod in its hands, and everything that hangs on the line. */
  private pose(dt: number) {
    const { g, actor } = this, A = g.avatar, R = A.root, a = this.angler!, P = g.player, first = this.first, [x, y, z] = this.base(), W = g.world, v = this.boat;
    R.visible = true;
    const dressing = g.studio !== null;
    this.gear.visible = this.rod.mesh.visible = !dressing;
    if (dressing) { A.update(dt, 'stand', 0); return; }
    // Which way the body faces: out over the water, and toward the camera to show a catch.
    const land = a.phase === 'land', met = this.met, up = land && !met && this.release < 0 && a.t > (this.brisk ? 0.05 : this.lone ? 0.3 : 0.95) && a.remains > TOSS + 0.1, cam = g.stage.camera.position;
    if (!this.hole) this.held += ((up ? 1 : 0) - this.held) * (1 - exp(-7 * dt));
    const to = this.hole ? this.aim : up && !first && (this.lone || this.brisk || a.t > 1.4) ? Math.atan2(x - cam.x, z - cam.z) - 0.3 : a.phase === 'ready' || a.phase === 'load' || (land && first && this.lone) ? P.yaw + this.dodge : this.aim - (a.phase === 'fight' ? a.side * 0.6 : 0), turn = turnTo(this.face, to) * (1 - exp(-(land ? 7 : 11) * dt)), most = (a.phase === 'load' ? 6 : this.brisk ? 5.2 : 3.6) * dt;
    this.face += first ? turnTo(this.face, to) * (1 - exp(-14 * dt)) : clamp(turn, -most, most);
    R.position.set(x, y, z); R.rotation.set(0, this.face + PI / 2, 0);
    // What the eyes follow.
    const c = cos(this.face), s = sin(this.face), far = a.phase === 'ready' || a.phase === 'load' ? max(5, a.aim) : a.dist, [tx, tz] = this.place(far, a.phase === 'ready' || a.phase === 'load' ? 0 : a.side), sight = a.phase === 'land' || this.hole ? null : ([-(tx - x) * s - (tz - z) * c, this.sea - y, (tx - x) * c - (tz - z) * s] as const);
    actor.step(dt, {
      a, lean: this.lean, first, standing: !!this.hole && this.down < 0, boat: v ? v.yaw : null, one: this.lone, met, lb: this.what?.lb ?? 0, seat: this.seat, release: this.release, brisk: this.brisk, look: first ? null : sight,
      rise: (u, w) => { const f = W.floor(u, w, y + 0.4); return f.kind === 'water' ? 0 : clamp(f.y - y, -0.14, 0.14); },
    }, A, this.rod, x, y, z, this.face);
    R.updateMatrixWorld(true);
    this.falling(dt); this.breath(dt);
    this.carry(dt, a, met);
    this.string(dt, a, met);
    this.surface(dt, a);
  }

  /** What comes out of one's mouth when it is cold. */
  private breath(dt: number) {
    const c = this.g.stage.conditions, m = c.time.getUTCMonth(), f = this.flask;
    if (f.visible && (this.steam -= dt) <= 0 && (m < 4 || m > 8)) { this.steam = 0.32; const a = f.rotation.y; this.g.fx.add(f.position.x + 0.13 * cos(a) + 0.02 * sin(a), f.position.y + 0.07, f.position.z - 0.13 * sin(a) + 0.02 * cos(a), 0.03 * (Math.random() - 0.5), 0.16, 0.03 * (Math.random() - 0.5), 1.7, 0.025, 0xf1f5f7, 0.2, 0.09, -0.04); }
    if ((this.puff -= dt) > 0) return;
    this.puff = 3.4 + 0.8 * Math.random();
    if (!(m < 2 || m === 11 || c.snowCover > 0.2)) return;
    const e = this.actor.eye, p = this.b.set(e.x + 0.06, e.y - 0.1, e.z).applyMatrix4(this.g.avatar.root.matrixWorld), q = this.c.set(0.35, 0.12, 0).applyQuaternion(this.g.avatar.root.quaternion);
    for (let i = 0; i < 3; i++) this.g.fx.add(p.x, p.y, p.z, q.x * (0.7 + 0.3 * i), q.y + 0.05 * i, q.z * (0.7 + 0.3 * i), 1.1 + 0.25 * i, 0.05, 0xe9f1f5, 0.16, 0.22, -0.05);
  }

  /** A catch on its way back into the water. */
  private falling(dt: number) {
    const f = this.fall;
    if (!f) return;
    const o = f.o, v = f.v;
    if (f.fly) { // low over the water, then up and away
      f.t += dt; v.multiplyScalar(1 + 0.35 * dt); o.position.addScaledVector(v, dt); this.turnBody(o, this.a.copy(v).normalize(), this.b.set(0, 1, 0)); o.scale.set(1, 1 + 0.35 * sin(f.t * 34), 1);
      if (f.t < 1.4 && Math.floor(f.t * 9) !== Math.floor((f.t - dt) * 9)) audio.hiss(700, 0.8, 0.06 * (1 - f.t / 1.4), 0.05, 0, 0.01, 'bandpass', 350);
      if (f.t > 3) { scrap(o); this.fall = null; }
      return;
    }
    f.t += dt; v.y -= 9.8 * dt; o.position.addScaledVector(v, dt);
    this.turnBody(o, this.a.copy(v).add(this.b.set(0, 1.2, 0)).normalize(), this.b.set(-v.x * 0.2, 1, -v.z * 0.2));
    WAG.value.x += dt * 16; WAG.value.y = 0.16;
    if (o.position.y > this.sea - (this.hole ? this.long * 0.5 : 0.06) && f.t < 3) return;
    this.splash(o.position.x, o.position.z, clamp(0.25 + f.lb / 12, 0, 1)); audio.play('splash', clamp(0.22 + f.lb / 22, 0, 0.6));
    scrap(o); this.fall = null;
  }
  /** Let the catch go, so that it lands some way out, or right here. */
  private toss(out: number) {
    const o = this.fish!, c = this.what!, p = o.position, [x, z] = this.place(this.near + out, 0), T = this.hole ? 0.28 : 0.34 + 0.26 * Math.sqrt(max(0.05, p.y - this.sea));
    this.fall = { o, t: 0, lb: c.lb, v: new THREE.Vector3((x - p.x) / T, (this.sea - 0.05 - p.y) / T + 4.9 * T, (z - p.z) / T) };
    this.fish = null; this.drawn = true;
  }

  /** Nobody lifts this one out of the water. */
  private get met() { const c = this.what; return c?.kind?.id === 'snapper' || c?.junk?.id === 'duck'; }

  /** Held up in one hand, or across both arms. */
  private get lone() { const c = this.what; return !!c && (c.kind ? !c.kind.turtle && c.len < 17 && c.lb < 2.6 : c.junk!.id !== 'chair'); }

  private turnBody(o: THREE.Object3D, nose: THREE.Vector3, back: THREE.Vector3) {
    const z = this.c.crossVectors(nose, back).normalize(), y = back.crossVectors(z, nose).normalize();
    o.quaternion.setFromRotationMatrix(this.m.makeBasis(nose, y, z));
  }

  /** Where the catch goes: in the water, in the air, in the hands and back. */
  private carry(dt: number, a: Angler, met: boolean) {
    const o = this.fish, c = this.what, R = this.g.avatar.root, W = WAG.value, L = this.long, sea = this.sea;
    for (const r of this.rulers) r.visible = false;
    if (!o || !c) return;
    const f = a.fish;
    o.visible = false;
    if (this.hole && a.phase === 'fight') return; // nobody sees through that much ice
    if (c.kind === GOLDEN) W.w = 0.22 + 0.3 * U.uNight.value + 0.08 * sin(this.age * 5);
    if (a.phase === 'fight' && f) {
      const [x, z] = this.place(a.dist, a.side), yaw = this.aim - a.side, sx = cos(yaw) * f.dir, sz = -sin(yaw) * f.dir, ox = -sin(yaw), oz = -cos(yaw);
      W.x += dt * (7 + 12 * f.e); W.y = 0.1 + 0.1 * f.e; W.z = 0;
      if (this.hop) {
        const h = this.hop, s = (h.t += dt) / 0.92;
        if (s >= 1) { this.hop = null; this.splash(x, z, clamp(0.3 + c.lb / 14, 0, 1)); audio.play('splash', clamp(0.25 + c.lb / 25, 0, 0.6)); } else {
          o.visible = true;
          o.position.set(x + sx * (s - 0.5) * 1.1, sea - 0.25 * L + h.h * 4 * s * (1 - s), z + sz * (s - 0.5) * 1.1);
          this.turnBody(o, this.a.set(sx * 0.75, 1.5 * (1 - 2 * s) + 0.1, sz * 0.75).normalize(), this.b.set(-sx * 0.3 + ox * sin(s * 9) * 0.6, 1, -sz * 0.3 + oz * sin(s * 9) * 0.6));
          W.x += dt * 16; W.y = 0.2;
          return;
        }
      }
      // Near the top its back breaks the water.
      const up = this.risen(a);
      if (up < 0.1) return;
      o.visible = true;
      const deep = c.kind ? 0.12 : 0.05, inward = a.reeling ? 0.75 : -0.2;
      o.position.set(x, sea - L * deep - (1 - up) * 0.5 + 0.02 * sin(this.age * 7), z);
      this.turnBody(o, this.a.set(sx - ox * inward, 0.06, sz - oz * inward).normalize(), this.b.set(ox * 0.25 * sin(this.age * 5), 1, oz * 0.25 * sin(this.age * 5)));
      return;
    }
    if (a.phase !== 'land' || this.drawn) return;
    o.visible = true;
    if (met && c.junk) { // a duck: surprised, then indignant, then gone
      const [x, z] = this.place(a.dist + 0.35, a.side), k = ease(a.t / 0.25), w = this.aim - a.side + PI / 2 + 0.5 * sin(a.t * 3) * exp(-a.t);
      o.position.set(x, sea - 0.3 + 0.28 * k + 0.012 * sin(this.age * 3), z);
      this.turnBody(o, this.a.set(sin(this.aim) * 0.8 + cos(w) * 0.3, 0.05, cos(this.aim) * 0.8 - sin(w) * 0.3).normalize(), this.b.set(0, 1, 0));
      if (Math.floor(a.t / 0.42) !== Math.floor((a.t - dt) / 0.42) && a.t < 1.8) { for (const at of [0, 0.02]) audio.tone(330 + 40 * Math.random(), 0.09, 0.13, 'sawtooth', at, 0.01, 210, [1100, 3]); this.shoal.ring(x, z, 0.6, 0.8); }
      if (a.remains < 0.75) { this.fall = { o, t: 0, lb: 2, fly: true, v: new THREE.Vector3(-sin(this.aim + 0.5) * 4.6, 1.5, -cos(this.aim + 0.5) * 4.6) }; this.fish = null; this.drawn = true; this.splash(x, z, 0.4); audio.play('splash', 0.25); }
      return;
    }
    if (met) { // nobody lifts this one: it comes up, has a look, and leaves
      const [x, z] = this.place(this.near + 0.9 + 1.2 * ease(1 - a.remains / 0.9), 0), k = ease(a.t / 0.7) * ease(a.remains / 0.8);
      o.position.set(x, sea - 0.5 * L + 0.37 * L * k + 0.015 * sin(this.age * 2), z);
      if (Math.floor(a.t / 0.9) !== Math.floor((a.t - dt) / 0.9)) this.shoal.ring(x, z, 0.9, 0.8);
      this.turnBody(o, this.a.set(sin(this.aim + 1.9), 0.16 * k, cos(this.aim + 1.9)).normalize(), this.b.set(0, 1, 0));
      return;
    }
    if (c.kind === GOLDEN && Math.floor(a.t * 9) !== Math.floor((a.t - dt) * 9)) { const p = o.position, r = () => (Math.random() - 0.5) * L; this.g.fx.add(p.x + r(), p.y + r() * 0.5, p.z + r(), 0, 0.25, 0, 0.9, 0.035, 0xffe08a, 1, 0, -0.1); } // it never quite stops glittering
    // The place in the hands, in the world.
    const lone = this.lone && !this.brisk, put = this.release, hand = this.a.copy(lone && put < 0 ? this.actor.left : this.actor.both), nose = this.b, back = this.k;
    if (c.junk) {
      const j = c.junk.id;
      hand.add(this.c.set(j === 'chair' ? 0.1 : 0.02, j === 'boot' ? -0.2 : j === 'ticket' ? -0.05 : j === 'chair' ? -0.62 : j === 'token' ? 0.03 : 0, 0));
      if (j === 'boot') { nose.set(0.45, 0, -0.9); } else nose.set(1, 0, 0);
      back.set(0, 1, 0);
    } else if (lone && put < 0) { hand.y -= L * 0.47; nose.set(0, 1, 0.05 * sin(this.age * 3)); back.set(0, 0, 1); } else { hand.y += c.kind!.turtle ? 0.08 * L : 0; hand.x += 0.05 * L; nose.set(0, 0.1, -1).normalize(); back.set(-0.12, 1, 0); }
    const board = this.brisk && c.kind ? this.rulers[c.len > 22 ? 1 : 0] : null;
    if (board) { const l = c.len > 22 ? 54 : 24; hand.z = -l * 0.0127 + L / 2 + 0.01; hand.y += 0.05 * L; hand.x -= 0.05 * L; nose.set(0, 0, -1); back.set(-0.8, 0.6, 0); } // on its side
    R.localToWorld(hand); nose.transformDirection(R.matrixWorld); back.transformDirection(R.matrixWorld);
    this.turnBody(o, nose, back);
    this.q.copy(o.quaternion);
    // It fights the air for a moment, then hangs there.
    const calm = exp(-a.t * 0.7);
    W.x += dt * (5 + 15 * calm); W.y = 0.03 + 0.14 * calm * (0.4 + 0.6 * max(0, sin(a.t * 3.1))); W.z = lone && put < 0 ? 0 : -0.25;
    if (put >= 0) { this.letGo(dt, a, o, hand, put); return; }
    if (board) { // it comes out from under the fish as that goes back
      const k = ease(a.t / 0.3) * ease((a.remains - TOSS + 0.3) / 0.3); board.visible = k > 0.05;
      board.position.copy(this.actor.both); board.position.y -= 0.035; R.localToWorld(board.position); board.quaternion.copy(R.quaternion); board.scale.set(1, 1, k);
    }
    if (a.remains < TOSS - TOSSED) { this.toss(this.boat ? 1.9 : 1.3); return; }
    // Out of the water: a small one straight up by the line, a big one along the wall to the hand that waits for it.
    const [x, z] = this.place(a.t < 0.3 && !lone ? a.dist : this.near + 0.4, a.side * 0.5), quick = !!this.hole || lone || this.brisk, up = this.hole ? ease((a.t - 0.12) / 0.3) : quick ? ease(a.t / 0.5) : ease((a.t - 0.35) / 0.6);
    if (up < 1) {
      o.position.lerpVectors(this.c.set(x, sea - (this.hole ? L * 0.75 : L * 0.08), z), hand, up); if (quick && !this.hole) o.position.y += 0.35 * 4 * up * (1 - up);
      if (quick) this.q2.setFromUnitVectors(this.b.set(1, 0, 0), UP); else { this.q2.copy(this.q); } // comes up by the line, nose first
      o.quaternion.copy(this.q2).slerp(this.q, up);
      if (!quick && up <= 0) W.y = 0.12;
    } else o.position.copy(hand);
  }

  /** Put back by hand: it lies in the water for a moment, then it is gone. */
  private letGo(dt: number, a: Angler, o: THREE.Mesh, hand: THREE.Vector3, t: number) {
    const L = this.log, c = this.what!, sea = this.sea;
    if (t < 1.05) { o.position.copy(hand); return; }
    if (!this.freed) {
      this.freed = true; this.gauge.done();
      this.g.store.data.counts['fish:hand'] = (this.g.store.data.counts['fish:hand'] ?? 0) + 1; this.g.store.touch(); this.deed({ hands: this.g.store.data.counts['fish:hand'] });
      if (hand.y - sea > 0.4) { this.toss(0.6); return; } // from a high wall it drops the rest of the way
      this.splash(hand.x, hand.z, 0.1); audio.hiss(900, 0.7, 0.1, 0.3, 0, 0.08, 'bandpass', 500);
      o.position.copy(hand);
    }
    const [x, z] = this.place(this.near + 0.45, 0), k = 1 - exp(-3 * dt), out = this.aim - PI / 2 + PI; // nose out to the open water
    o.position.x += (x - o.position.x) * k; o.position.z += (z - o.position.z) * k; o.position.y += (sea - 0.1 * this.long + 0.01 * sin(this.age * 4) - o.position.y) * (1 - exp(-6 * dt));
    this.turnBody(o, this.b.set(cos(out), 0.04, -sin(out)), this.k.set(0.05 * sin(this.age * 3), 1, 0)); o.quaternion.copy(this.q.slerp(o.quaternion, ease((t - 1.05) / 0.7)));
    WAG.value.y = 0.08 + 0.06 * sin(this.age * 2); WAG.value.z = 0;
    if (t < 2) return;
    this.splash(o.position.x, o.position.z, 0.3); audio.hiss(1100, 0.6, 0.12, 0.25, 0, 0.02, 'bandpass', 600); this.shoal.flee(o.position.x, o.position.z, out + (Math.random() - 0.5) * 0.8, c);
    scrap(o); this.fish = null; this.drawn = true; void a; void L;
  }

  /** Bend the rod, hang the line, place the bobber. */
  private arc = new THREE.Vector3(0, -1, 0);
  private string(dt: number, a: Angler, met: boolean) {
    const { g, line, tip, end } = this, metal = this.metals, float = metal ? this.metal : this.float, R = g.avatar.root, M = this.rod.mesh, sea = this.sea, cam = g.stage.camera.position, wind = min(1, this.env.wind / 9);
    (metal ? this.float : this.metal).visible = false;
    this.bob += dt;
    let pull = 0.1, sag = 0.1, shown = true, bobbing = false;
    const old = this.c.copy(tip), [x, z] = this.bait(a);
    switch (a.phase) {
      case 'ready': case 'load': end.set(old.x, old.y - 0.55, old.z); bobbing = true; sag = 0; break;
      case 'fly': { // it stays on the rod until the rod has come round
        const s = clamp((a.t - LEAVES) / max(0.1, a.flight - LEAVES), 0, 1), [tx, tz] = this.place(a.dist, 0);
        bobbing = true;
        if (s <= 0) { end.set(old.x, old.y - 0.4, old.z); this.from.copy(end); sag = 0; pull = 0.35; break; }
        end.lerpVectors(this.from, this.a.set(tx, sea, tz), s); end.y += (0.9 + 0.1 * a.dist) * 4 * s * (1 - s); sag = 0.25; pull = 0.3 * max(0, 1 - s * 4); break;
      }
      case 'jig': { const n = a.hole!.bite; end.set(x, sea + 0.02, z); sag = 0; pull = n ? 0.16 + 0.42 * abs(sin(n.t * 11)) : 0.05; break; }
      case 'swim': case 'round': { const k = a.swim!.hit >= 0; end.set(x, sea, z); sag = a.reeling || a.phase === 'round' ? 0.03 : 0.16; pull = k ? 0.5 + 0.2 * sin(this.bob * 30) : a.reeling ? 0.17 : 0.07; break; }
      case 'wait': { const u = this.bounce.k * sin(PI * (this.bounce.t = max(0, this.bounce.t - dt / 0.36))), w = (0.012 + (this.water === 'lake' ? 0.035 * wind : 0)), h = w * (sin(this.bob * 1.9 + x) + 0.5 * sin(this.bob * 3.1 + z)); end.set(x, sea + h - 0.07 * a.dip * (a.biting ? 5 : 1.2), z); if (a.biting) { end.x += 0.12 * sin(this.bob * 9); end.z += 0.12 * cos(this.bob * 7); } else if (u > 0) { end.x += sin(this.aim - a.side) * 0.35 * u; end.z += cos(this.aim - a.side) * 0.35 * u; end.y += 0.17 * u; } bobbing = true; pull = a.reeling ? 0.22 : 0.05 + 0.5 * a.dip + 0.3 * max(0, u); sag = a.biting ? 0.03 : a.reeling ? 0.08 : 0.28 + 0.016 * a.dist; break; }
      case 'fight': if (this.hole) { end.set(x, sea + 0.02, z); pull = 0.15 + a.tension; sag = max(0, 0.05 - a.tension * 0.2); break; } { const o = this.fish; pull = 0.12 + a.tension; sag = max(0.01, 0.7 - a.tension * 1.8); if (o?.visible && this.what?.kind) end.set(0.48, 0, 0).applyQuaternion(o.quaternion).multiplyScalar(this.long).add(o.position); else end.set(x, sea - 0.05, z); break; }
      case 'land': { const o = this.fish; if (met || !o?.visible || (!this.lone && a.t > 0.7) || a.remains < TOSS || this.release >= 0) { end.set(old.x, old.y - 0.5, old.z); sag = 0; bobbing = this.actor.laid < 0.5 && (met || a.remains < TOSS); shown = bobbing || !!this.what?.junk; } else { if (this.what!.kind) end.set(0.48, 0, 0).applyQuaternion(o.quaternion).multiplyScalar(this.long).add(o.position); else end.copy(o.position); const slack = this.lone ? ease((a.t - 0.6) / 0.7) : 0; pull = 0.3 - 0.22 * slack; sag = 0.05 + 0.22 * slack * old.distanceTo(end); } break; } // slack once the hand has it, and clear of the face
      case 'back': if (this.hole) { end.set(x, sea + 0.02, z); sag = 0; break; } end.set(x, max(sea, old.y - 0.6 - a.dist * 0.12), z); bobbing = true; sag = 0.1; pull = 0.15; break;
    }
    // Bend toward the pull, seen from the rod.
    M.getWorldQuaternion(this.q);
    // Eased: the tip follows the bend and the bend follows the tip, which would flutter with a fish right below.
    this.arc.lerp(this.a.subVectors(end, old).normalize().applyQuaternion(this.q2.copy(this.q).invert()), 1 - Math.exp(-dt / 0.09));
    flex(this.rod, this.a.copy(this.arc).normalize(), pull, this.b);
    tip.copy(this.b).applyQuaternion(this.q).add(this.a.copy(M.position).applyMatrix4(R.matrixWorld));
    if (this.hole && this.down < 0) shown = false;
    if (a.phase === 'ready' || a.phase === 'load') { const s = 0.05 * sin(this.bob * 2.4); end.set(tip.x + s, tip.y - (this.rod.length < 1 ? 0.3 : 0.5), tip.z + s * 0.6); }
    const alarm = a.phase === 'fight' ? (a.tension / a.limit - 0.62) / 0.38 : 0, cv = g.stage.renderer.domElement;
    if (shown) line.set(tip, end, sag, sea, alarm, max(1.1, cv.height / 760), cv.width, cv.height);
    line.mesh.visible = shown;
    // The bobber rides at the end of the line, or a little way up it while there is a fish below.
    if (bobbing) float.position.copy(end); else { const u = a.phase === 'fight' ? min(0.45, 0.8 / max(0.4, tip.distanceTo(end))) : 0.82; float.position.lerpVectors(end, tip, u); float.position.y -= sag * 4 * u * (1 - u); if (a.phase === 'fight') float.position.y = max(float.position.y, sea - 0.01); }
    if (this.actor.laid > 0.5) shown = line.mesh.visible = false; // the rod lies in the grass
    float.visible = shown && !this.hole && (metal ? bobbing : !bobbing || a.phase !== 'land' || met || a.remains < TOSS);
    { const d = cam.distanceTo(float.position); float.scale.setScalar(a.phase === 'ready' || a.phase === 'load' ? clamp(d * 0.17, 0.7, 2) : clamp(d * 0.25, 1, 5)); }
    const tilt = a.phase === 'wait' ? 0.1 + 0.1 * sin(this.bob * 2.3) + 0.5 * a.dip : 0;
    float.rotation.set(tilt * cos(this.aim), 0, tilt * sin(this.aim) + 0.06 * sin(this.bob * 1.7));
  }

  /** Where the end of the line is: a lure led round at one's feet follows the stick. */
  private bait(a: Angler): [number, number] {
    if (a.phase !== 'round') return this.place(a.dist, a.side);
    const l = this.led, d = a.dist + 0.35 - 0.3 * l * l;
    return this.place(d, a.side + (0.62 * l) / d);
  }
  private led = 0;

  /** Somebody swims behind the lure. How close it comes is what it thinks of it. */
  private chase(dt: number, a: Angler) {
    const s = a.swim!, yaw = this.aim - a.side, [x, z] = this.bait(a), hit = s.hit >= 0, back = a.phase === 'round' ? 0.55 : hit ? 0 : s.gap, off = 0.2 * back * sin(this.age * 1.3), tx = x - sin(yaw) * back + cos(yaw) * off, tz = z - cos(yaw) * back - sin(yaw) * off;
    if (!this.guest) { this.guest = { x: tx - sin(yaw) * 1.3, z: tz - cos(yaw) * 1.3, a: yaw - PI / 2, k: 0, w: 0 }; this.shoal.ring(tx, tz, 0.7, 0.7); }
    const g = this.guest, k = 1 - exp(-(hit ? 13 : a.phase === 'round' ? 5 : 3) * dt);
    g.x += (tx - g.x) * k; g.z += (tz - g.z) * k; g.k = min(1, g.k + dt / 0.8);
    if (hypot(x - g.x, z - g.z) > 0.12) g.a += turnTo(g.a, Math.atan2(g.z - z, x - g.x)) * (1 - exp(-7 * dt));
  }

  /** A fish that has noticed the bait swims round it, closer and closer, and noses it when it nibbles. */
  private visit(dt: number, a: Angler) {
    const [x, z] = this.place(a.dist, a.side);
    if (!this.guest) {
      if (a.coming < 0.05) return;
      let w = 0, r = 3.6; // from farther out, if there is water
      for (let i = 0; i < 6; i++) { w = this.aim + (Math.random() - 0.5) * (2.4 + i); if (wet(this.g.world, x - sin(w) * r, z - cos(w) * r)) break; r *= 0.9; }
      this.guest = { x: x - sin(w) * r, z: z - cos(w) * r, a: w - PI / 2, k: 0, w: Math.random() * 6.28 };
    }
    const g = this.guest, r = a.biting ? 0 : a.dip > 0.05 ? 0.12 : 0.45 + 2.4 * (1 - a.coming);
    g.k = min(1, g.k + dt / 1.1); g.w += 0.5 * dt;
    const dx = x + cos(g.w) * r - g.x, dz = z + sin(g.w) * r - g.z, d = hypot(dx, dz);
    // It swims where it looks, so it has to turn first.
    const off = d > 0.08 ? turnTo(g.a, Math.atan2(-dz, dx)) : 0, go = min(d * 2.4, a.biting ? 4 : 0.45 + 1.3 * a.coming) * max(0.12, cos(off)) * dt;
    g.a += clamp(off, -1, 1) * (a.biting ? 9 : 3.2) * dt;
    g.x += cos(g.a) * go; g.z -= sin(g.a) * go;
  }

  /** Signs on the water: where fish are, who is coming, where the cast will land. */
  private surface(dt: number, a: Angler) {
    const S = this.signs, sea = this.sea, c = this.what, gold = c?.kind === GOLDEN;
    S.begin();
    if (this.hole) { S.end(); return; }
    this.shoal.paint(S, () => sea);
    // Someone comes to have a look before the bite. The size of the shadow tells who.
    if (a.phase === 'wait' && c?.kind) this.visit(dt, a);
    this.led += ((a.phase === 'round' ? this.lean : 0) - this.led) * (1 - exp(-9 * dt));
    if ((a.phase === 'swim' || a.phase === 'round') && a.swim?.followed && c?.kind) this.chase(dt, a);
    const v = this.guest;
    const swims = a.phase === 'swim' || a.phase === 'round';
    if (v && (a.phase === 'wait' || swims) && c) S.add(gold ? SIGN.glow : SIGN.shadow, v.x, sea, v.z, gold ? 1.25 : shade(c.len), v.k * (gold ? 1 : 0.95), this.age * (swims ? 9 : 7), v.a);
    if (a.phase === 'fight' && a.fish && c?.kind && !this.hop) { const [x, z] = this.place(a.dist, a.side), f = a.fish, up = this.risen(a); S.add(gold ? SIGN.glow : SIGN.shadow, x, sea, z, gold ? 1.3 : shade(c.len), gold ? 0.9 : 0.8 * (1 - 0.7 * up), this.age * 9, this.aim - a.side + (f.dir > 0 ? 0 : PI) + (a.reeling ? -0.5 * f.dir : 0)); }
    if (a.phase === 'load' && a.aim) { const [x, z] = this.place(a.aim, 0); S.add(SIGN.mark, x, sea, z, max(0.6, a.aim * 0.05), min(1, a.t * 5)); }
    const eye = this.g.stage.camera.position;
    if (a.phase === 'wait') { const p = this.float.position; S.add(SIGN.halo, p.x, sea, p.z, 0.14 * this.float.scale.x * (1 + 0.05 * sin(this.age * 2.1)), a.biting ? 0.4 : 0.9, max(a.dip > 0.05 ? 0.7 : 0, a.biting ? 1 : 0)); }
    if (swims) { const [x, z] = this.bait(a); S.add(SIGN.glint, x, sea, z, clamp(hypot(eye.x - x, eye.z - z) * 0.035, 0.3, 0.75), 1 - 0.55 * clamp(a.swim!.z / LURE.deep, 0, 1), this.age * (a.reeling ? 10 : 4)); }
    S.end();
    // The one that jumps for show.
    const l = this.leap, J = this.jumper;
    if (!l || !J) return;
    const s = (l.t += dt) / 0.85, sx = cos(l.a), sz = -sin(l.a);
    if (s >= 1) { this.leap = null; J.visible = false; this.splash(l.x + sx * 0.4, l.z + sz * 0.4, 0.4); audio.play('splash', 0.35 * audio.near(l.x, l.z, 60)); return; }
    J.visible = true;
    J.position.set(l.x + sx * (s - 0.5) * 0.9, sea - 0.1 + l.h * 4 * s * (1 - s), l.z + sz * (s - 0.5) * 0.9);
    this.turnBody(J, this.a.set(sx, 1.6 * (1 - 2 * s), sz).normalize(), this.b.set(-sx * 0.2, 1, -sz * 0.2));
    if (!this.fish?.visible) { WAG.value.x += dt * 18; WAG.value.y = 0.16; WAG.value.w = 0; }
  }
}

export function fishing(g: Game) {
  Object.assign(g, { fishing: new Fishing(g) }); // within reach of the tests
  oldAngler(g); places(g);
}
