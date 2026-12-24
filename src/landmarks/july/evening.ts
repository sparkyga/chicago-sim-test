import { audio } from '../../core/audio';
import { type Voice, reading, talk } from '../../core/murmur';
import type { Game } from '../../game/game';
import { type Cue, show } from '../shows/cues';
import { VIEW } from '../shows/kit';
import { BARS, CLOSED, type Shut } from '../street/closed';
import { Cast, type Member } from './cast';
import { Fireflies, Sparks, Spray } from './lights';
import { Mine } from './mine';
import { CHALK, COOLER, DX, going, GRILL, ID, MIDDLE, R, SEAT, SHUT, space, SPRINKLER, T, TABLE } from './plan';
import type { Ring, Side } from './ring';
import { choose, Dog, Kid, type Small, smalls } from './small';
import { chime, Crickets, drop, screen, swish, whoosh } from './sounds';
import { ITEMS, Things, type Item } from './things';

export const EDDIE: Voice = { hz: 118, rough: 0.35, quick: 0.86 };
const SAVED = new Set<Item>(['kitchen', 'piano', 'bar', 'plank', 'recliner', 'ironing', 'stroller']), SHOW = ITEMS.filter((k) => !SAVED.has(k));
/** What Eddie says when somebody comes again. */
export const AGAIN = ['You again. Good. Hold this.', 'The ironing board is from her mother.', 'Somebody parked in it once. In 2011. We do not say the name.', 'It is always this evening. I checked.', 'My wife knows. She sits over there.', 'Same time tomorrow? It is a figure of speech.'];
const MONTH = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', month: 'numeric' }), USUAL = [26, 29, 39, 50, 61, 71, 76, 75, 67, 55, 42, 31];
export const month = (g: Game) => Number(MONTH.format(g.truth.time));
/** Does the other season mean winter? In the warm months, when no snow lies. */
export const warm = (g: Game) => { const m = month(g); return m >= 5 && m <= 9 && g.truth.snowCover <= 0.22; };
/** Degrees outside: measured, unless the settings have made another weather. */
export function degrees(g: Game) { const w = g.live.data.weather, s = g.settings, real = s.weather === 'live' && s.season === 'live' && w ? w.temp : NaN; return Math.round(Number.isFinite(real) ? real : g.truth.snowCover > 0.22 ? Math.min(19, USUAL[month(g) - 1]) : USUAL[month(g) - 1]); }

/** Two and a half minutes on Newport Avenue. It begins when somebody sits down in the lawn chair and is over when the ring has closed again, whatever ended it. */
export class Evening {
  readonly cast: Cast; readonly things: Things; readonly dog: Dog; readonly kid: Kid; readonly mine: Mine;
  readonly to: Side; private winter: boolean;
  /** Seconds of the show, and how it is going to end: still sitting there, or the ring is on its way back with nobody in the chair. */
  t = 0; private leaving: { from: number; t: number; seconds: number } | null = null; over = false;
  private flies: Fireflies; private spray: Spray; private sparks = new Sparks(); private spark: { at: import('three').Vector3 | null } = { at: null }; private bugs = new Crickets();
  private small: { it: Small; t: number } | null = null; private list: string[]; private rest = 0; private make: Record<string, () => Small>;
  private asking = 0; private deaf = 0; private y: number; private first: boolean; private smoke = 0; private puff = 0; private drip = 1.4; private wasFirst = false; private across = false;
  private box: Shut = SHUT; private light = 0; private said = 0; private given = false; private ended = false; act: ReturnType<typeof show>;
  readonly seen: string[] = [];

  constructor(private g: Game, private ring: Ring, readonly visits: number, private finish: (full: boolean) => void) {
    this.to = warm(g) ? 'winter' : 'summer'; const w = (this.winter = this.to === 'winter'), W = g.world; this.first = !visits; this.wasFirst = g.first;
    const y = (this.y = W.surface(SEAT.x, SEAT.z).y); this.things = new Things({ x: MIDDLE.x, y, z: MIDDLE.z }, SHOW); this.cast = new Cast(g, this.things, w); this.dog = new Dog(g); this.kid = new Kid(g, this.cast, this.things, w); this.mine = new Mine(g);
    const f = (u: number, z: number) => { const x = u + DX; return [x, z, W.surface(x, z).y] as const; }; this.flies = new Fireflies([f(-1041.6, -2704.9), f(-1046, -2697.2), f(-1035, -2696.8), f(-1039, -2694.6), f(-1050, -2695.4), f(-1029, -2695.2), f(-1044, -2705.6)]);
    this.spray = new Spray(SPRINKLER.x, W.surface(SPRINKLER.x, SPRINKLER.z).y, SPRINKLER.z, 0.55);
    g.stage.scene.add(this.things.mesh, this.ring.veil.mesh, this.flies.mesh, this.spray.mesh, this.sparks.mesh);
    this.bars = [[SHUT[0] - 3, 0, -2703.1, 1.2], [SHUT[0] - 3, 0, -2706.6, 1.2], [SHUT[1] + 3, 0, -2703.1, 1.2], [SHUT[1] + 3, 0, -2706.6, 1.2]].map(([x, , z, r]) => [x, W.surface(x, z).y, z, r]);
    this.make = smalls({ g, cast: this.cast, things: this.things, winter: w, dog: this.dog, kid: this.kid, spark: this.spark }); this.list = choose(visits, Math.random);
    this.act = show(g, {
      x: SEAT.x, y, z: SEAT.z, yaw: SEAT.yaw, h: SEAT.h, title: this.first ? 'A lawn chair' : 'Newport Avenue', keys: [], leave: 'Get up', length: T.over,
      cues: this.cues(), pose: (t) => this.mine.pose(t), update: (dt) => { if (this.asking > 0) this.act.cues.t -= dt; this.t = this.act.cues.t; }, view: (_dt, cam) => this.look(cam), done: (full) => this.done(full),
    });
    this.act.keys = this.act.keys!.filter((k) => k.code !== 'KeyV').concat(VIEW);
  }

  // ------------------------------------------------------------- the course --
  private eddie(line: string, still = false) { if (this.act?.cues.skipping) return 0; const { g, cast } = this, e = cast.eddie; if (!e.here) return 0; if (!still) e.h.say(line); cast.stare(true, [e]); this.said = reading(line) + 0.3; return talk(g, 'Eddie', line, EDDIE, [e.p.x, e.p.z]); }
  private cues(): Cue[] {
    const w = this.winter, s = (at: number, line: string): Cue => [at, () => this.eddie(line)], all: Cue[] = [
      [T.out, () => { this.ring.evening(9); whoosh(0.8); }],
      [T.flake, () => { this.next(null); this.flake(); }], [T.flake + 0.5, () => { for (const q of this.cast.all) q.h.up(true); }], s(T.does, 'It does that.'), [T.back - 0.3, () => { this.eddie(w ? 'July wants the spot back.' : 'January wants the spot back.'); this.ring.morning(13); for (const q of this.cast.all) q.h.up(false); }],
      ...this.cast.all.filter((q) => q.w !== 'eddie' && q.w !== 'asleep').map((q, i): Cue => [T.back + 0.2 + ((i * 0.618) % 1) * 3.4, () => this.cast.leave(q)]),
      [T.back + 7.2, () => { const e = this.cast.eddie; this.cast.stare(true, [e]); e.h.give([0.62, 0.92, -0.42]); }], [T.back + 8.7, () => { this.mine.give(w ? 'slush' : 'popsicle', false); chime(); }], [T.back + 9.3, () => this.cast.eddie.h.give(null)],
      [T.end, () => this.notice()],
    ];
    if (!this.first) return [...all, [T.hello + 1, () => { const i = (this.visits - 1) % AGAIN.length; this.eddie(AGAIN[i]); if (i === 4) { const wife = this.cast.of('cardsL'); wife.h.wave(); this.cast.stare(true, [wife]); } if (i === 0) this.serve(Math.random() < 0.5 ? 'burger' : 'hotdog'); }], [T.hello + 5.2, () => { this.cast.stare(false); if (!this.given) this.serve(Math.random() < 0.5 ? 'burger' : 'hotdog'); }]];
    return [...all,
      s(T.hello, 'You are the one who put the chair back.'),
      ...(w ? [s(T.shovel, 'I shoveled this spot on the second of January.'), s(T.shovel + 3.8, 'In July I miss it. Do not tell my wife.'), s(T.ice, 'Under the grass was the street. Under the street was ice, and under the ice was January.')] : [s(T.shovel, 'I shoveled this spot on the second of January.'), s(T.shovel + 3.8, 'My wife said, Eddie, that is enough. I did not think so.'), s(T.ice, 'Under the snow was ice. Under the ice was the street.'), s(T.ice + 4.3, 'Under the street was grass, and under the grass was July.')]),
      s(T.city, 'We do not tell the city. They would put a meter on it.'),
      [T.food, () => { void this.menu(); }],
    ];
  }
  /** The show waits for an answer, but not for ever. */
  private async menu() {
    const { g, act } = this, here = () => g.act === act && !this.ended; this.cast.stare(true, [this.cast.eddie]); this.said = 30;
    const wait = (p: Promise<number | null>, or: number) => { this.asking = 14; return Promise.race([p, new Promise<number>((r) => { this.tired = () => { r(or); g.unask(); }; })]).then((v) => { this.asking = 0; return v ?? or; }); };
    const dish = await wait(g.ask('Eddie', 'Burger or hot dog?', ['Burger', 'Hot dog'], 'You choose'), 0); if (!here()) return;
    const red = await wait(g.ask('Eddie', 'Ketchup?', ['Yes', 'No'], 'You choose'), 1); if (!here()) return;
    this.said = 0; const what = dish === 1 ? 'hotdog' : 'burger', e = this.cast.eddie;
    if (red === 0 && dish !== 1) { // all of them
      this.deaf = 3.1; this.cast.stare(true); for (const q of this.cast.all) q.h.stop(true); this.asking = 3; this.tired = () => { this.asking = 0; for (const q of this.cast.all) q.h.stop(false); this.eddie('On the burger.', true); this.cast.stare(false, this.cast.all.filter((q) => q !== e)); this.serve(what); }; return;
    }
    if (red === 0) { this.shake = 1.5; this.asking = 1.6; this.tired = () => { this.asking = 0; this.serve(what); }; return; }
    this.serve(what);
  }
  private tired: (() => void) | null = null; private shake = 0;
  private serve(w: 'burger' | 'hotdog') { if (this.ended) return; this.given = true; const e = this.cast.eddie; e.h.give([0.62, 0.92, -0.42]); this.later(0.9, () => { this.mine.give(w); audio.play('step-soft', 0.4); e.h.give(null); }); this.later(1.8, () => { this.said = 0; this.cast.stare(false); }); }
  private jobs: [number, () => void][] = [];
  private later(s: number, f: () => void) { this.jobs.push([s, f]); }
  /** One snowflake, and everybody sees it. */
  private flake() { const { g } = this, a = SEAT.yaw, x = SEAT.x - Math.sin(a) * 1.5, z = SEAT.z - Math.cos(a) * 1.5; for (let i = 0; i < 22; i++) this.later(i * 0.12, () => g.fx.add(x + 0.13 * Math.sin(i * 0.33), this.y + 2.3 - i * 0.055, z + 0.05 * Math.cos(i * 0.4), 0.13 * 0.33 / 0.12 * Math.cos(i * 0.33), -0.46, 0, 0.14, 0.035, this.winter ? 0xdfe8a8 : 0xffffff, 1)); audio.tone(3136, 0.012, 1.6, 'sine', 0.2, 0.02); }
  private notice() { const { g } = this, t = degrees(g); g.hud.say(`It is ${t} degrees. ${t > 32 ? (this.winter ? 'Drink faster.' : 'Eat faster.') : 'It will keep.'}`, 6); }
  private next(id: string | null) { if (this.small) { this.small.it.stop(); this.small = null; } if (id) { this.small = { it: this.make[id](), t: 0 }; this.seen.push(id); } }

  /** V goes round: one's own eyes, from behind the chair, and from across the street. */
  private look(cam: import('three').PerspectiveCamera) {
    const { g } = this, first = g.first; if (this.wasFirst && !first) this.across = !this.across; this.wasFirst = first; if (first || !this.across) return false;
    const a = SEAT.yaw + 0.42 + 0.02 * Math.sin(this.t * 0.11), d = 6.1; cam.position.set(SEAT.x - Math.sin(a) * d, this.y + 1.75, SEAT.z - Math.cos(a) * d); cam.lookAt(SEAT.x + 0.45, this.y + 0.85, SEAT.z + 0.1); return true;
  }

  /** How far the ring is out. */
  private radius() {
    if (this.leaving) { const { from, t, seconds } = this.leaving, k = Math.min(1, t / seconds); return R.still + (from - R.still) * Math.pow(1 - k, 1.7); }
    const t = this.t; if (t < T.out) return R.still; if (t < T.back) return going((t - T.out) / T.wide); return R.feet + (R.wide - R.feet) * Math.pow(1 - Math.min(1, (t - T.back) / (T.closed - T.back)), 2.1);
  }

  tick(dt: number) {
    if (!this.leaving && !this.g.input.active) dt = 0; // a menu is open
    const { g, cast, things, ring } = this, t = this.t, y = this.y;
    if (this.asking > 0 && dt > 0 && (this.asking -= dt) <= 0) { const f = this.tired; this.tired = null; this.asking = 0; f?.(); }
    if (this.leaving) this.leaving.t += dt;
    const was = ring.r, r = this.radius(), moves = Math.abs(r - was) > 0.0005; ring.set(r, this.to);
    // Whoever the edge goes over is there, with a gust of powder.
    cast.ring(r, (q) => { if (!this.leaving) this.powder(q); if (q.w === 'cooks') screen(audio.near(q.p.x, q.p.z, 40)); });
    if (dt > 0) ring.veil.show(y, r, moves && r > 1 ? Math.min(1, (r - 1) / 2.5) * (r > 45 ? Math.max(0, 1 - (r - 45) / 14) : 1) : 0);
    // Things that stand about by themselves.
    const at = (k: Item, x: number, z: number, a: number, more = 0) => { if (Math.hypot(x - MIDDLE.x, z - MIDDLE.z) < r - (k === 'table' || k === 'chalk' ? 1.4 : 0.6)) things.put(k, x, g.world.surface(x, z).y + more, z, a); else things.hide(k); }, I = space('ironing'), B = space('bar');
    at('cooler', COOLER.x, COOLER.z, COOLER.a); at('grill', GRILL.x, GRILL.z, GRILL.a); at('table', TABLE.x, TABLE.z, TABLE.a); if (this.winter) things.hide('chalk'); else at('chalk', CHALK.x, CHALK.z, CHALK.a); at('deck', I.x, I.z, I.a, 0.742); at('radio', B.x + 0.45, B.z + 0.25, B.a + 0.4); at(this.winter ? 'fountain' : 'sprinkler', SPRINKLER.x, SPRINKLER.z, 0.55);
    const wet = !this.winter && things.shows('sprinkler') ? 1 : 0, tall = g.stage.renderer.domElement.height || 800; if (this.spray.update(dt, wet, tall)) swish(audio.near(SPRINKLER.x, SPRINKLER.z, 26));
    this.dog.here = Math.hypot(this.dog.c.x - MIDDLE.x, this.dog.c.z - MIDDLE.z) < r - 0.3; this.dog.update(dt);
    // Small things, one after the other.
    if (this.small) { this.small.t += dt; this.small.it.tick(this.small.t, dt); if (this.small.t >= this.small.it.long) { this.next(null); this.rest = 0.4; } } else if (!this.leaving && t > (this.first ? T.small : T.hello + 9) && t < T.flake - 8 && !this.asking && (this.rest -= dt) <= 0 && this.list.length) this.next(this.list.shift()!);
    for (let i = this.jobs.length - 1; i >= 0; i--) { const j = this.jobs[i]; if ((j[0] -= dt) <= 0) { this.jobs.splice(i, 1); if (!this.leaving) j[1](); } }
    this.sparks.update(dt, this.spark.at, tall);
    if (this.said > 0 && (this.said -= dt) <= 0) cast.stare(false, [cast.eddie]);
    if (this.shake > 0) { this.shake -= dt; cast.eddie.p.nod = this.shake > 0 ? [0.34 * Math.sin(this.shake * 8.5) * Math.min(1, this.shake * 2), 0.1, 0] : null; }
    if (this.light === 0 && t > T.small - 6 && !this.leaving) { this.light = 1; ring.evening(74, true); }
    // N or a change in the settings has ended the spell: it stays evening here until the show is over.
    if (dt > 0 && !this.leaving && t > T.out + 0.5 && t < T.back - 1 && !g.spell.on) ring.evening(3, t > 95);
    // Dripping gutters, crickets, fireflies, smoke.
    if (t < T.out + 7 && !this.leaving && !this.winter && (this.drip -= dt) < 0) { this.drip = Math.max(0.11, 1.5 - t * 0.17) * (0.6 + 0.8 * Math.random()); drop(0.5 + Math.random() * 0.5); }
    if (this.deaf > 0) { this.deaf -= dt; g.ambience.hush = this.deaf > 0 ? 1 : 0; }
    if (!this.winter) this.bugs.update(dt, this.deaf > 0 ? 0 : Math.min(1, r / 22) * (1 - g.ambience.hush));
    this.flies.update(dt, this.winter ? 0 : Math.max(0, Math.min(30, this.leaving || t > T.back ? 30 * ((r - 5) / 50) : t < T.firefly ? 0 : t < T.food ? 1 : 1 + (t - T.food) * 0.75)), tall);
    if (things.shows('grill') && (this.smoke -= dt) < 0) { this.smoke = 0.16; const w = g.stage.conditions.wind; g.fx.add(GRILL.x + (Math.random() - 0.5) * 0.3, y + 0.95, GRILL.z + (Math.random() - 0.5) * 0.3, 0.05 + w[0] * 0.03, 0.42 + Math.random() * 0.2, 0.05 + w[1] * 0.03, 2.8, 0.13, 0xc9ced6, 0.13, 0.34, -0.02); }
    if (this.winter && r > 8 && (this.puff -= dt) < 0) { this.puff = 0.23; const q = cast.all[Math.floor(Math.random() * cast.all.length)]; if (q.here) g.fx.add(q.p.x - Math.sin(q.p.yaw) * 0.2, q.y + (q.w === 'cooks' ? 1.5 : 1.12), q.p.z - Math.cos(q.p.yaw) * 0.2, -Math.sin(q.p.yaw) * 0.25, 0.12, -Math.cos(q.p.yaw) * 0.25, 1.1, 0.05, 0xf2f6fb, 0.2, 0.2, 0); }
    if (t < T.out + 1.2 && !this.winter && !this.leaving) this.breath(dt);
    // The street is closed as soon as nobody drives in it, or as the edge comes to the lane.
    if (CLOSED.box === null && r > 3) CLOSED.box = this.box; else if (r <= 3 && !this.leaving) for (const b of this.bars) if (!BARS.includes(b)) BARS.push(b); // until then nobody comes in any more
    cast.update(dt); things.flush();
    if (this.leaving && this.leaving.t >= this.leaving.seconds) this.dispose();
  }
  private bars: typeof BARS;
  private open() { if (CLOSED.box === this.box) CLOSED.box = null; for (const b of this.bars) { const i = BARS.indexOf(b); if (i >= 0) BARS.splice(i, 1); } }
  private cold = 1;
  private breath(dt: number) { if ((this.cold -= dt) > 0) return; this.cold = 2.9; const { g } = this, s = Math.sin(SEAT.yaw), c = Math.cos(SEAT.yaw); for (let i = 0; i < 6; i++) this.later(i * 0.05, () => g.fx.add(SEAT.x - s * 0.24, this.y + SEAT.h + 0.68, SEAT.z - c * 0.24, -s * (0.35 + 0.1 * i), 0.05, -c * (0.35 + 0.1 * i), 1.3, 0.05, 0xf2f6fb, 0.2, 0.24, 0)); }
  private powder(q: Member) { this.g.fx.burst(q.p.x, q.y + 0.8, q.p.z, 12, 1.5, { color: [0xf2f6fc, 0xe2eaf4], size: 0.22, life: 0.9, up: 0.3, fall: 1.4, alpha: 0.5, grow: 0.3 }); }

  private done(full: boolean) {
    if (this.ended) return; this.ended = true; if (this.asking > 0) this.g.unask(); this.next(null); this.g.ambience.hush = 0; this.asking = 0; this.tired = null; this.jobs.length = 0; for (const q of this.cast.all) q.h.stop(false);
    if (full) this.mine.carry(118); else this.mine.clear();
    const r = this.ring.r; this.leaving = { from: r, t: 0, seconds: full || r < 1 ? 0.05 : 4 }; if (!full) this.ring.morning(4);
    this.finish(full);
  }
  /** At once. */
  dispose() {
    if (this.over) return; this.over = true; this.next(null); this.open(); this.kid.hide(); this.dog.dispose(); this.cast.dispose(); this.flies.dispose(); this.spray.dispose(); this.sparks.dispose(); this.ring.veil.mesh.visible = false; this.ring.veil.mesh.removeFromParent();
    this.things.mesh.removeFromParent(); this.things.mesh.geometry.dispose();
  }
}
export { ID };
