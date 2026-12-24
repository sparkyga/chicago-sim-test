import * as THREE from 'three';
import { audio } from '../core/audio';
import { key, type Key } from '../core/input';
import type { Act, Game } from './game';
import { helm } from './helm';
import type { Pastime } from './games';
import { Replay, Shade, Shelf, spot, Tape, TINT, type Run, type Spot } from './race/ghost';
import { Marks } from './race/marks';
import { pages } from './race/page';
import { build, swell, type Bumps } from './race/bumps';
import { DONE, Panel } from './race/panel';
import { Ribbon } from './race/ribbon';
import { controls } from './pilot';
import { byId, type Vehicle } from './vehicles';
import type { Mark as MapPin } from '../ui/map';
import './race.css';

/** Racing against oneself. A course is data; everything else is here: grid, lights, gates, clock, penalties, ghosts, medals, records.
 *  Add one with `g.races.add({ ... })` when the module registers, and put something into the world where it can be entered (`race/stand.ts`). */

export type Way = 'water' | 'ground' | 'air' | 'foot';
/** `pair`: green can on the left, red cone on the right. `left`, `right`: one buoy to leave on that side. `pylons`: tall ones, for the air.
 *  `arch`: inflatable, for finishes. `line`: posts and a painted line on the ground. `none`: only the light beam of the next gate. */
export type Mark = 'pair' | 'left' | 'right' | 'arch' | 'pylons' | 'ring' | 'line' | 'none';

export interface Gate {
  /** Middle of the opening, in metres. For `left` and `right`: the buoy itself. */
  x: number; z: number;
  /** The way through as a yaw: 0 north, positive to the left. Left out, it halves the turn between the gates before and after. */
  yaw?: number;
  /** Width of the opening. For a single buoy: how far out one still counts as having gone round it. */
  w?: number;
  /** In the air: lowest and highest, in metres above the ground or water under the gate. */
  y?: [number, number];
  mark?: Mark;
  /** A turning point: no penalty takes its place, one has to go back for it. The finish always is one. */
  must?: boolean;
  /** One colour for both pylons, for gates with a rule of their own. */
  tint?: number;
  /** In the air: where a good run goes through, in metres right of the middle and metres of height. The dotted line follows it. */
  line?: [number, number];
  /** What stands here, in a word or two. Shown with the split time. */
  name?: string;
  /** Looked at on the way through. A text is a mistake and costs as much as a miss: 'Wings level'. */
  rule?: (v: Vehicle | null) => string | null;
}

/** Whatever else is on a course while it is raced: ramps, swans, a lamp boat. */
export interface Scene {
  root?: THREE.Object3D; update?: (dt: number, r: Race) => void; dispose?: () => void;
  /** Places the camera, for a look at the course from somewhere else. False leaves it to the race. */
  view?: (cam: THREE.PerspectiveCamera, r: Race) => boolean;
}

export interface Course {
  id: string; name: string;
  /** One sentence for the card and the journal. */
  line: string;
  kind: Way;
  /** Ids of the vehicles that may enter. The first is lent to whoever is not on one of them, whether it is unlocked or not. Empty on foot. */
  rides: string[];
  /** Where one waits for the green light, a few metres before the first line. `y` metres above the surface, `v` the speed one is let go with, both for the air. */
  start: { x: number; z: number; yaw: number; y?: number; v?: number };
  /** The flight over the start: where it begins and what one looks at from there, and how many seconds it takes. Left out, it comes down from above the first gates in three. */
  fly?: { x: number; y: number; z: number; look: [number, number]; s?: number };
  /** In order. The last one is the finish, and with several laps the start line as well. */
  gates: Gate[];
  laps?: number;
  /** Seconds for bronze, silver, gold, and the hidden fourth: the time of whoever laid the course out. */
  medals: [number, number, number, number];
  /** Width and mark of gates that do not say. */
  w?: number; mark?: Mark;
  /** Least number of seconds for a missed gate. */
  miss?: number;
  /** Wind in m/s its waves follow, whatever the weather. The same for everybody, or records would depend on the day. */
  sea?: number;
  /** Chicago hour it is always raced at, for courses that need the dark. */
  hour?: number;
  /** Opens with the gold medal of another course. */
  after?: string;
  /** Where it is told about: a pin on the map, and where "Go there" ends. */
  at: { x: number; z: number; look?: [number, number] };
  /** Floating ramps and steep waves, for boats. */
  over?: Bumps;
  scene?: (g: Game, r: Race) => Scene;
  /** Where its best time is kept, if not under `race:<id>`. For runs that are older than this system. */
  key?: string;
  /** Called at the finish, before the card. */
  done?: (r: Result) => void;
}

export interface Result {
  course: Course; time: number; splits: number[]; laps: number[]; misses: number; /** Were at least half of the gates taken? Otherwise the time does not count. */ enough: boolean;
  /** 0 none, 1 bronze, 2 silver, 3 gold, 4 the fourth. `had` is the best medal before. */
  medal: number; had: number;
  /** The best time before, or null. */
  was: number | null; record: boolean; xp: number; clean: boolean;
}

export const MEDALS = ['', 'Bronze', 'Silver', 'Gold', 'Skyline'];
/** 83.456 seconds as 1:23.46 */
export const stamp = (s: number) => { const c = Math.round(s * 100), m = Math.floor(c / 6000); return `${m}:${((c - m * 6000) / 100).toFixed(2).padStart(5, '0')}`; };
/** A difference: +0.42 or −1.30 */
export const gap = (s: number) => `${s < 0 ? '−' : '+'}${Math.abs(s).toFixed(2)}`;
export const wrap = (a: number) => { a %= Math.PI * 2; return a > Math.PI ? a - Math.PI * 2 : a < -Math.PI ? a + Math.PI * 2 : a; };

/** A gate as the race needs it: a point, the way through, the way to the right, and the opening from `a` to `b` along that. */
export interface Line { i: number; g: Gate; mark: Mark; last: boolean; must: boolean; x: number; z: number; nx: number; nz: number; rx: number; rz: number; a: number; b: number; lo: number; hi: number }

/** Work out where every gate of one lap points. */
export function layout(c: Course): Line[] {
  const n = c.gates.length, loop = (c.laps ?? 1) > 1, unit = (a: { x: number; z: number }, b: { x: number; z: number }): [number, number] => { const x = b.x - a.x, z = b.z - a.z, l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
  return c.gates.map((g, i) => {
    const from = i ? c.gates[i - 1] : loop ? c.gates[n - 1] : c.start, to = c.gates[i + 1] ?? (loop ? c.gates[0] : null), p = unit(from, g), q = to ? unit(g, to) : p;
    let nx = g.yaw === undefined ? p[0] + q[0] : -Math.sin(g.yaw), nz = g.yaw === undefined ? p[1] + q[1] : -Math.cos(g.yaw);
    const l = Math.hypot(nx, nz);
    if (l < 0.05) [nx, nz] = [-q[1], q[0]]; else { nx /= l; nz /= l; }
    const last = i === n - 1, mark = g.mark ?? (last ? 'arch' : c.mark ?? 'pair'), one = mark === 'left' || mark === 'right', w = g.w ?? (one ? 45 : c.w ?? 18), [lo, hi] = g.y ?? [-1e9, 1e9];
    return { i, g, mark, last, must: last || !!g.must, x: g.x, z: g.z, nx, nz, rx: -nz, rz: nx, a: mark === 'left' ? 0 : one ? -w : -w / 2, b: mark === 'right' ? 0 : one ? w : w / 2, lo, hi };
  });
}
/** Does the way from p to q cross the plane of a gate? `s` is how far along it does, `off` by how much it misses the opening. */
export function crossing(l: Line, p: Spot, q: Spot, base = 0): { s: number; off: number; high: number } | null {
  const u = (p.x - l.x) * l.nx + (p.z - l.z) * l.nz, v = (q.x - l.x) * l.nx + (q.z - l.z) * l.nz;
  if (u >= 0 || v < 0) return null;
  const s = u / (u - v), k = (p.x + (q.x - p.x) * s - l.x) * l.rx + (p.z + (q.z - p.z) * s - l.z) * l.rz, y = p.y + (q.y - p.y) * s - base;
  if (l.mark === 'ring') return { s, off: Math.max(0, Math.hypot(k, y - (l.lo + l.hi) / 2) - (l.b - l.a) / 2), high: 0 };
  const side = Math.max(0, l.a - k, k - l.b), high = y > l.hi ? y - l.hi : y < l.lo ? y - l.lo : 0;
  return { s, off: Math.hypot(side, high), high };
}

const FIRST = 40, MEDAL_XP = [0, 30, 50, 80, 100], RECORD = 10, PER_DAY = 3;
/** Seconds: the flight over the start, between two lights, to hold a key, and how close to green the throttle has to come for a clean start. */
const FLY = 3, LIGHT = 0.6, HOLD = 0.45, CLEAN = [0.3, 0.16];

/** All courses, their records, and the one that is being raced. */
export class Races {
  readonly list: Course[] = [];
  /** The race that is on, or null. */
  on: Race | null = null;
  readonly shelf = new Shelf();
  readonly panel: Panel;
  /** The course whose card is open, and where the player stood when it opened. */
  card: { c: Course; x: number; z: number } | null = null;
  /** Fast runs that come with the game, by course. Filled by whoever ships them. */
  readonly gold: Record<string, Run> = {};
  /** Called after every finished run. */
  readonly onFinish: ((r: Result) => void)[] = [];

  constructor(readonly g: Game) {
    this.panel = new Panel(g, this);
    pages(g, this);
    g.each.push((dt) => this.update(dt));
  }

  add(...c: Course[]) { for (const e of c) { const i = this.list.findIndex((q) => q.id === e.id); if (i < 0) this.list.push(e); else this.list[i] = e; } }
  find(id: string): Course { const c = this.list.find((q) => q.id === id); if (!c) throw new Error(`no course ${id}`); return c; }

  private slot(c: Course) { return c.key ?? `race:${c.id}`; }
  best(id: string): number | null { const b = this.g.store.data.best[this.slot(this.find(id))]; return typeof b === 'number' && Number.isFinite(b) && b > 0 ? b : null; }
  /** Medal for a time, or for the best one: 0 none, 1 bronze, 2 silver, 3 gold, 4 the hidden one. */
  medal(id: string, t = this.best(id)): number { return t === null ? 0 : this.find(id).medals.filter((m) => t <= m + 1e-6).length; }
  /** Finished runs. */
  runs(id: string) { return this.g.store.data.counts[`race:${id}:n`] ?? 0; }
  /** Somebody is in the way of a course right now, such as a bridge that is open. Gives the reason. */
  closed: ((id: string) => string | null) | null = null;
  /** What has to be done before a course opens, or null. */
  locked(id: string): string | null { const c = this.find(id); return c.after && this.medal(c.after) < 3 ? `Opens with gold on ${this.find(c.after).name}` : null; }
  /** Seconds the pace boat takes: the medal one does not have yet, and after gold the shipped run as it was driven. */
  pace(id: string) { const m = this.medal(id), c = this.find(id); return m < 3 ? c.medals[m] : this.gold[id]?.t ?? c.medals[3]; }
  /** The run to race against under the present setting: one's own, or the shipped one at the pace of the next medal. */
  rival(id: string): Replay | null {
    const who = this.g.settings.raceAgainst, own = this.shelf.get(id), b = this.best(id), gold = this.gold[id];
    if (who === 'off') return null;
    try {
      // A ghost without its record belongs to progress that was erased since.
      if (who === 'best') return own && b !== null && Math.abs(own.t - b) < 0.006 ? new Replay(own) : null;
      return gold ? new Replay(gold, this.pace(id)) : null;
    } catch { return null; }
  }

  /** Go to where a course begins and open its card. */
  visit(id: string) { const { at } = this.find(id); this.g.goTo(at.x, at.z, { ...(at.look ? { face: at.look } : {}), then: () => this.open(id) }); }

  /** The card of a course. */
  open(id: string) {
    const c = this.find(id), no = this.locked(id) ?? this.closed?.(id), P = this.g.player;
    if (no) { this.g.hud.say(no); audio.play('nope'); return; }
    this.card = { c, x: P.x, z: P.z };
    this.panel.open(c);
    audio.play('click');
  }
  close() { if (!this.card) return; this.card = null; this.panel.close(); }

  /** Straight to the grid. `fly` shows the course from above first. */
  begin(id: string, fly = true) {
    const { g } = this, c = this.find(id), s = c.start, P = g.player, no = this.closed?.(id);
    this.close();
    if (no) { g.hud.say(no); audio.play('nope'); return; }
    if (g.tutorial.running) g.tutorial.stop(false);
    if (this.on) this.on.stop();
    if (!g.settled || Math.hypot(P.x - s.x, P.z - s.z) > 300 || !g.world.isReady(s.x, s.z, 60)) { g.goTo(s.x, s.z, { yaw: s.yaw, then: () => this.launch(c, fly) }); return; }
    this.launch(c, fly);
  }
  private launch(c: Course, fly: boolean) { this.on = new Race(this.g, this, c); this.on.start(fly); }

  /** Stop, and go back to dry land if the vehicle was only lent. */
  leave() {
    const r = this.on, { g } = this;
    if (!r) return;
    const { at } = r.course, lent = !!r.v && !g.unlocked(r.v.def);
    r.stop();
    if (lent || r.course.kind === 'air') { g.garage.forget(); g.goTo(at.x, at.z, at.look ? { face: at.look } : {}); }
  }

  /** The course after this one that is open and has no gold yet, or simply the next one of its kind. */
  after(c: Course): Course | null {
    const l = this.list.filter((q) => q.kind === c.kind && !this.locked(q.id)), i = l.indexOf(c), rest = [...l.slice(i + 1), ...l.slice(0, i)];
    return rest.find((q) => this.medal(q.id) < 3) ?? rest[0] ?? null;
  }

  /** Write a finished run down and pay for it. */
  finish(c: Course, time: number, splits: number[], laps: number[], misses: number, tape: Tape, ride: string): Result {
    const { g } = this, d = g.store.data, n = this.runs(c.id), was = this.best(c.id), had = this.medal(c.id), enough = misses * 2 <= c.gates.length * (c.laps ?? 1), record = enough && (was === null || time < was), medal = enough ? this.medal(c.id, time) : 0, paid = d.counts[`race:${c.id}:m`] ?? 0, day = Math.floor(Date.now() / 86400000), k = `paid:race:${c.id}`;
    let xp = n ? 0 : FIRST;
    for (let m = paid + 1; m <= medal; m++) xp += MEDAL_XP[m];
    if (medal > paid) d.counts[`race:${c.id}:m`] = medal;
    if (!xp && record && was !== null) { const q = d.counts[k] ?? 0, today = Math.floor(q / 10) === day ? q % 10 : 0; if (today < PER_DAY) { d.counts[k] = day * 10 + today + 1; xp = RECORD; } }
    d.counts[`race:${c.id}:n`] = n + 1;
    if (record) { d.best[this.slot(c)] = time; this.shelf.set(c.id, { t: time, s: splits.map((s) => Math.round(s * 100) / 100), ride, ...tape.pack() }); }
    g.store.touch();
    if (xp) g.progress.gain(xp); else if (record) g.progress.check();
    const r: Result = { course: c, time, splits, laps, misses, enough, medal, had, was, record, xp, clean: !misses };
    c.done?.(r);
    for (const f of this.onFinish) f(r);
    return r;
  }

  /** Keys of a card or a race, before anything else gets them. */
  keys(dt: number) {
    const I = this.g.input;
    if (this.card) this.panel.cardKeys(this.card.c); else this.on?.keys(dt);
    // On a controller the cross would open menus.
    if ((this.card || this.on) && I.padded) for (const k of ['KeyG', 'KeyJ', 'KeyL', 'KeyT']) I.eat(k);
  }

  private update(dt: number) {
    const { g, card } = this;
    if (card && (g.act || !g.settled || Math.hypot(g.player.x - card.x, g.player.z - card.z) > 5)) this.close();
    if (this.on && !this.on.alive()) this.on.stop();
    g.prompts.quiet = !!(this.card || this.on);
    this.panel.tick(dt);
  }

  private kept: MapPin[] | null = null; private keptFor = '';
  /** Start places for the maps. The other way round is a choice on the card, so it has no pin of its own. */
  pins(): readonly MapPin[] {
    const now = this.list.map((c) => `${c.id}${this.best(c.id) ?? ''}`).join();
    if (this.kept && now === this.keptFor) return this.kept;
    this.keptFor = now;
    return (this.kept = this.list.filter((c) => !c.after).map((c) => { const b = this.best(c.id), m = this.medal(c.id) as 0 | 1 | 2 | 3 | 4; return { x: c.at.x, z: c.at.z, name: c.name, sub: b === null ? `Race, not ${DONE[c.kind]} yet` : `Race, best ${stamp(b)}${m ? `, ${MEDALS[m].toLowerCase()}` : ''}`, what: c.line, icon: 'flag' as const, medal: m, ...(c.at.look ? { look: c.at.look } : {}), act: ['Race', () => this.begin(c.id)] as [string, () => void] }; }));
  }
  /** The same marks the other way round, or the way one began with: another course at the same place, if there is one. */
  other(c: Course): Course | null { return c.after ? this.list.find((q) => q.id === c.after && !q.after) ?? null : this.list.find((q) => q.after === c.id) ?? null; }
  /** Records of all courses for lists that know small games. */
  pastimes(): Pastime[] { return this.list.map((c) => ({ id: this.slot(c), name: c.name, low: true, say: stamp, x: c.at.x, z: c.at.z, look: c.at.look, medals: [c.medals[0], c.medals[1], c.medals[2]] })); }
}

/** One run over a course, from the grid to the card at the end. */
export class Race {
  state: 'fly' | 'lights' | 'run' | 'over' = 'fly';
  /** Seconds in this state. */
  clock = 0;
  /** Seconds since the green light, and what missed gates have added. */
  t = 0; extra = 0;
  /** Gates behind us, over all laps, and in all. */
  next = 0; readonly total: number;
  misses = 0;
  readonly splits: number[] = []; readonly laps: number[] = [];
  readonly plan: Line[];
  v: Vehicle | null = null;
  result: Result | null = null;
  rival: Replay | null;
  /** The best run as it was before this one. */
  private record: Run | null = null;
  private marks: Marks; private scenes: Scene[] = []; private shade: Shade | null = null; private ribbon: Ribbon | null = null;
  private tape = new Tape(); private now = spot(); private was = spot();
  private act: Act; private bar: Pick<Act, 'title' | 'keys'>;
  private held = 0; private holding = ''; private gas = 0; private clean = false; private bad = 0; private hint = { t: 0, text: '', hot: false }; private touched = 0; private rise = 0;
  private from = new THREE.Vector3(); private look = new THREE.Vector3(); private a = new THREE.Vector3(); private b = new THREE.Vector3();

  constructor(readonly g: Game, private races: Races, readonly course: Course) {
    this.plan = layout(course);
    this.total = this.plan.length * (course.laps ?? 1);
    this.rival = races.rival(course.id);
    this.marks = new Marks(g.world, this.plan, course.name, course.kind === 'water', course.laps, course.kind === 'air' ? course.start : undefined);
    const hop = course.rides.map(byId).find((d) => d.jump), keys: Key[] = [];
    if (course.rides[0] === 'plane') keys.push(...controls(g.hud.touch, g.input.padded, 'On edge')); else if (course.kind === 'air') keys.push(key('Space', 'Space', 'Up'), key('KeyC', 'C', 'Down')); else if (course.kind !== 'foot') keys.push(key('Space', 'Space', hop ? 'Hop' : course.kind === 'water' ? 'Slide' : 'Brake'));
    keys.push(key('KeyR', 'R', 'Restart'), key('KeyE', 'E', 'Leave'), key('KeyV', 'V', 'View'));
    this.act = { title: course.name, keys, drives: true, music: 'race', run: course.kind === 'air' ? 'Faster' : course.kind === 'foot' ? 'Run' : '', update: (dt) => this.step(dt), view: (dt, cam) => this.view(dt, cam), cancel: () => this.stop() };
    this.bar = { title: course.name, keys };
  }

  /** Still the race this game is about: same vehicle, not taken over by anything else. */
  alive() { const { g } = this; return g.act === this.act && (!this.v || g.garage.current === this.v); }

  start(fly: boolean) {
    const { g, course: c } = this, s = c.start, G = g.garage;
    if (c.rides.length) {
      const id = G.riding && c.rides.includes(G.def!.id) ? G.def!.id : c.rides[0];
      this.v = G.riding && G.current?.def.id === id ? G.current : G.board(id, s.x, s.z, s.yaw);
    } else if (G.riding) G.retire();
    if (this.v) this.v.flat = c.kind === 'water' || c.kind === 'ground';
    g.act = this.act;
    g.stage.scene.add(this.marks.root);
    this.ghost();
    if (c.scene) this.scenes.push(c.scene(g, this));
    if (c.over) {
      const O = c.over, clock = () => this.v?.hull?.t ?? this.clock, at = O.ramps?.[0] ?? O.swell ?? s;
      this.scenes.push(build(O, g.world.surface(at.x, at.z).y, clock));
      this.marks.lift = (x, z) => swell(O, x, z, clock());
      if (this.v?.hull) this.v.hull.over = O;
    }
    for (const q of this.scenes) if (q.root) g.stage.scene.add(q.root);
    document.body.classList.add('racing');
    if (c.hour !== undefined) g.relight();
    this.grid();
    this.races.panel.begin(this);
    if (fly) { this.state = 'fly'; this.clock = 0; } else this.lights();
  }

  /** Onto the starting place, with nothing driven yet. */
  private grid() {
    const { g, course: c, v } = this, s = c.start, P = g.player, W = g.world, up = W.surface(s.x, s.z), y = (c.kind === 'water' || (c.kind === 'air' && up.water) ? up.y : W.floor(s.x, s.z, up.y + 2).y) + (s.y ?? 0);
    if (v) { v.place(s.x, y, s.z, s.yaw); v.hold = true; v.auto = null; v.grounded = !s.y; }
    [P.x, P.y, P.z] = [s.x, y, s.z]; P.vx = P.vy = P.vz = 0; P.yaw = s.yaw; P.pitch = -0.12; P.eyeY = y + 1.66; P.autoRun = false;
    this.t = this.extra = this.next = this.misses = 0; this.splits.length = this.laps.length = 0;
    { const b = this.races.best(c.id), r = this.races.shelf.get(c.id); this.record = r && b !== null && Math.abs(r.t - b) < 0.006 ? r : null; }
    Object.assign(this.act, this.bar);
    this.tape = new Tape(); this.result = null; this.clean = false; this.gas = 0; this.bad = 0; this.hint.t = 0; this.held = 0; this.holding = '';
    g.rig.cut();
    this.here(this.now); Object.assign(this.was, this.now);
  }
  /** Once more, without the flight. */
  again() { this.grid(); this.rival = this.races.rival(this.course.id); this.ghost(); document.body.classList.remove('raced'); this.races.panel.begin(this); this.lights(true); }
  private ghost() {
    const { g, rival } = this;
    this.shade?.dispose(); this.ribbon?.dispose(); this.shade = this.ribbon = null;
    if (!rival) return;
    const color = TINT[g.settings.raceAgainst === 'gold' ? 'gold' : 'best'];
    this.shade = new Shade(this.course.rides.length ? rival.run.ride : null, g.store.data.look, color); this.ribbon = new Ribbon(color, this.course.kind === 'water');
    g.stage.scene.add(this.shade.root, this.ribbon.mesh);
  }

  private short = false;
  private lights(short = false) { this.state = 'lights'; this.clock = 0; this.short = short; this.g.rig.cut(); }

  private here(p: Spot) { const { v } = this, P = this.g.player; if (v) { p.x = v.x; p.y = v.y; p.z = v.z; p.yaw = v.yaw; p.pitch = v.pitch; p.roll = v.roll; } else { p.x = P.x; p.y = P.y; p.z = P.z; p.yaw = P.yaw; p.pitch = p.roll = 0; } }
  /** The time that counts so far. */
  get time() { return this.t + this.extra; }
  /** A line below the clock. */
  say(text: string, s = 2.4, hot = false) { this.hint = { t: s, text, hot }; }

  /** After the vehicle has moved. */
  private step(dt: number) {
    if (!dt) return;
    const { g, course: c } = this, wind = c.sea ?? 3;
    this.clock += dt;
    this.rise = Math.min(1, this.rise + dt / 1.1);
    this.here(this.now);
    if (this.state === 'fly' && this.clock > (c.fly?.s ?? FLY)) this.lights();
    else if (this.state === 'lights') this.wait();
    else if (this.state === 'run') this.run(dt);
    for (const q of this.scenes) q.update?.(dt, this);
    const n = this.plan.length, go = this.state !== 'over', i = go && this.next < this.total ? this.next % n : -1, j = go && this.next + 1 < this.total ? (this.next + 1) % n : -1;
    this.marks.update(dt, i, j, this.rise, wind, g.stage.renderer.domElement.height, g.stage.camera.position, this.now, g.settings.hints && this.state !== 'fly');
    this.follow();
    this.hint.t -= dt;
    this.races.panel.run(this, this.hint.t > 0 ? this.hint : null, this.held / HOLD, this.holding);
    this.was = { ...this.now };
  }

  /** Lights. The clock begins with the frame in which they turn green. */
  private wait() {
    // Where the map has not arrived yet there is a wall: no light before the first stretch is there. Not longer than ten seconds, in case it never comes.
    if (this.clock < 0.3 && this.patience < 10) { const s = this.course.start; if (!this.g.world.isReady(s.x, s.z, 150)) { this.patience += this.clock; this.clock = 0; return; } }
    const { v } = this, lead = this.short ? 0.25 : 0.7, k = Math.floor((this.clock - lead) / LIGHT) + 1, n = Math.max(0, Math.min(4, this.clock < lead ? 0 : k)), gas = this.throttle();
    if (gas && !this.gas) this.gas = this.clock; else if (!gas) this.gas = 0;
    if (n > this.lit) { this.lit = n; if (n < 4) audio.tone(440, 0.14, 0.22, 'triangle'); }
    this.left = lead + 3 * LIGHT - this.clock;
    if (v?.hull) v.hull.t = -this.left; // the water is the same for everybody at green
    if (n < 4) return;
    this.lit = 0;
    this.state = 'run';
    if (v) { v.hold = false; v.sync(); v.hull?.ready(); if (this.course.start.v) v.push(this.course.start.v); }
    audio.tone(880, 0.17, 0.55, 'triangle'); audio.tone(1320, 0.07, 0.5, 'sine');
    if (this.gas && this.clock - this.gas <= CLEAN[0]) this.launch();
    this.clock = 0;
  }
  /** Seconds until green. */
  left = 0;
  private lit = 0; private patience = 0;
  /** Lights that are on: 0 to 3, and 4 for green. */
  get lamps() { return this.state === 'lights' ? this.lit : this.state === 'run' && this.clock < 0.9 ? 4 : -1; }
  private throttle() { const { input: I, player: P } = this.g; return (this.v?.hull ? helm(I)[0] : I.move()[0]) > 0.4 || (this.course.kind === 'air' && I.held('Space')) || P.autoRun; }
  /** The throttle came with the green light. */
  private launch() { if (this.clean) return; this.clean = true; if (this.v) this.v.kick(1); this.say('Clean start', 1.4); audio.hiss(900, 0.7, 0.16, 0.5, 0, 0.02, 'bandpass', 2600); }

  private run(dt: number) {
    const { g, now, was, course: c, v } = this, n = this.plan.length;
    this.t += dt;
    for (let k = 0; k < 4 && this.next < this.total; k++) {
      const l = this.plan[this.next % n], r = crossing(l, was, now, c.kind === 'air' ? g.world.surface(l.x, l.z).y : 0);
      if (!r) break;
      const wrong = r.off > 0 ? null : l.g.rule?.(v) ?? null;
      if (r.off > (l.b - l.a) * 2 + 60) break; // that was somewhere else altogether
      // On the wrong side of a turning point nothing is lost yet: one can still go round it.
      if (r.off > 0 && l.must) { this.say(l.last ? 'Through the arch, please. Go back.' : l.mark === 'left' || l.mark === 'right' ? `Go around it: ${l.mark === 'left' ? 'green on your left' : 'red on your right'}.` : 'That one cannot be left out. Go back.', 3, l.last); break; }
      if (r.off > 0 || wrong) {
        // Never cheaper than going round: twice the distance it was missed by, at full speed.
        const s = Math.round(((c.miss ?? 3) + (r.off * 2) / Math.max(4, v?.def.fast ?? 9)) * 10) / 10;
        this.extra += s; this.misses++;
        this.say(`${wrong ?? (r.high > 0 ? 'Too high' : r.high < 0 ? 'Too low' : l.mark === 'left' || l.mark === 'right' ? 'Wrong side' : 'Missed it')}. ${s.toFixed(1)} s added.`, 2.8, true);
        audio.play('nope');
      } else this.ping();
      this.marks.pass(l, !(r.off > 0 || wrong));
      const at = this.t - dt * (1 - r.s) + this.extra;
      this.splits.push(at);
      this.next++;
      this.bad = 0;
      if (l.last) { this.laps.push(at - this.laps.reduce((a, b) => a + b, 0)); if (this.next < this.total) audio.tone(1047, 0.1, 0.4, 'triangle', 0.08); }
      this.races.panel.split(this);
      if (this.next >= this.total) { this.finish(at); return; }
    }
    this.tape.add(this.time, now);
    this.bump(dt);
    this.lost(dt);
    if (this.t > 900) { g.hud.say(`${c.name} stopped`, 2.4); this.races.leave(); }
  }
  private ping() { const i = this.next % this.plan.length; audio.tone(523 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + Math.floor(i / 5) % 2), 0.1, 0.3, 'triangle'); }

  /** Buoys are full of air: they give way, and cost a little speed. */
  private bump(dt: number) {
    const { v, marks: M, now } = this;
    if ((this.touched -= dt) > 0 || !v || v.y > now.y + 1) return;
    const s = Math.sin(v.yaw), c = Math.cos(v.yaw);
    for (const o of v.def.off) {
      const p = M.hit(v.x - s * o, v.z - c * o, v.def.r);
      if (!p || (this.course.kind === 'air' && v.y - p.y > p.h + 1)) continue;
      const w = Math.hypot(v.vx, v.vz);
      M.knock(p, v.vx, v.vz); v.slow(0.84); this.touched = 0.5;
      audio.play('bump', Math.min(0.8, 0.2 + w / 26));
      return;
    }
  }

  /** Going away from the next gate for a while. */
  private lost(dt: number) {
    const { now, was } = this, l = this.plan[this.next % this.plan.length], dx = l.x - now.x, dz = l.z - now.z, d = Math.hypot(dx, dz) || 1, vx = (now.x - was.x) / dt, vz = (now.z - was.z) / dt, v = Math.hypot(vx, vz);
    this.bad = v > 2.5 && (vx * dx + vz * dz) / d / v < -0.3 && d > 25 ? this.bad + dt : Math.max(0, this.bad - dt * 2);
    if (this.bad > 1.8 && this.hint.t <= 0) this.say('Wrong way. The next gate is behind you.', 1, true);
  }

  private finish(at: number) {
    const { g, v } = this, time = Math.round(at * 100) / 100;
    this.tape.add(this.time, this.now);
    this.state = 'over'; this.clock = 0; this.hint.t = 0;
    this.act.title = this.act.keys = undefined; // the keys are on the card now
    this.result = this.races.finish(this.course, time, [...this.splits], [...this.laps], this.misses, this.tape, v?.def.id ?? '');
    if (v) v.auto = { fwd: 0, side: 0.35, up: 0, boost: false, jump: false, brake: false, yaw: v.yaw };
    const r = this.result;
    document.body.classList.add('raced');
    audio.play(r.medal > r.had ? 'fanfare' : r.record ? 'level' : 'found');
    for (let i = 0; i < (r.medal > r.had ? 60 : r.record ? 30 : 0); i++) { const l = this.plan[this.plan.length - 1], k = (Math.random() - 0.5) * (l.b - l.a); g.fx.add(l.x + l.rx * k, 6 + this.now.y + Math.random() * 2, l.z + l.rz * k, (Math.random() - 0.5) * 3, 1 + Math.random() * 3, (Math.random() - 0.5) * 3, 2.6 + Math.random(), 0.16, [0xe4002b, 0x8fcbe8, 0xffffff, 0xffc83a][i % 4], 0.95, 0, 2.2); }
    this.races.panel.result(this, r);
  }

  /** Where the ghost is. */
  readonly pale = spot();
  /** The ghost, wherever it was at this time. */
  private follow() {
    const { rival, shade, ribbon, g } = this;
    if (!rival || !shade || !ribbon) return;
    // Once it has arrived it goes, and does not stand in the arch.
    const on = this.state === 'run' || this.state === 'over', t = !on ? 0 : this.state === 'over' ? this.time + this.clock : this.time, a = on ? 0.95 * Math.max(0, Math.min(1, 1 - (t - rival.to) / 0.6)) : 0, p = Object.assign(this.pale, rival.at(t)), c = g.stage.camera.position;
    shade.show(p, Math.min(Math.hypot(p.x - c.x, p.z - c.z), Math.hypot(p.x - this.now.x, p.z - this.now.z) + 4), a);
    ribbon.show(rival, t, a, (x, z) => g.world.surface(x, z).y);
  }

  /** Seconds at a gate to compare with: the ghost's, or those of the best run. */
  base(i: number): number | undefined { return this.rival ? this.rival.split(i) : this.record?.s[i]; }

  /** How far round somebody is, 0 to 1, for the bar. */
  along(x: number, z: number, next: number) {
    if (next >= this.total) return 1;
    const n = this.plan.length, l = this.plan[next % n], b = next ? this.plan[(next - 1) % n] : this.course.start, all = Math.hypot(l.x - b.x, l.z - b.z) || 1;
    return (next + Math.max(0, Math.min(0.98, 1 - Math.hypot(l.x - x, l.z - z) / all))) / this.total;
  }
  get spot(): Spot { return this.now; }

  /** R and E have to be held for a moment, so that a slip of the finger does not cost a good run. */
  keys(dt: number) {
    const I = this.g.input;
    if (this.state === 'over') { this.races.panel.overKeys(this); return; }
    // Before anything moves in this frame, so that the push falls on the same step at any frame rate.
    if (this.state === 'run' && !this.clean && this.t < CLEAN[1] && !this.gas && this.throttle()) this.launch();
    if (this.state === 'fly') { if (this.clock > 0.25 && (Math.hypot(...I.stick) > 0.3 || ['Space', 'Enter', 'KeyW', 'KeyE', 'KeyR', 'Mouse0'].some((k) => I.hit(k) && (I.eat(k), true)))) this.lights(); return; }
    const k = I.held('KeyR') ? 'KeyR' : I.held('KeyE') ? 'KeyE' : I.held('Backspace') ? 'Backspace' : '';
    for (const q of ['KeyR', 'KeyE', 'Backspace']) { if (I.hit(q)) this.fresh = q; I.eat(q); }
    // Let go too soon: say that it wants to be held, or the key seems to be broken.
    if (!k && this.held > 0 && (this.fresh === 'KeyR' || this.fresh === 'KeyE')) this.say(this.fresh === 'KeyR' ? this.g.hud.how('Hold R to restart', 'Hold Restart') : this.g.hud.how('Hold E to leave', 'Hold Leave'));
    if (!k || k !== this.fresh) { this.held = Math.max(0, this.held - dt * 3); if (!k) this.fresh = ''; return; }
    this.holding = k;
    if ((this.held += dt) < HOLD) return;
    this.held = 0; this.fresh = '';
    audio.play('click');
    if (k === 'KeyR') this.again(); else { this.g.hud.say(`${this.course.name} stopped`, 2.4); this.races.leave(); }
  }
  /** The key that has been pressed since it last came up. One that was still down from before does nothing. */
  private fresh = '';

  /** Down from above the first gates to behind the grid, and round the winner at the end. */
  private view(_dt: number, cam: THREE.PerspectiveCamera): boolean {
    const { g, course: c, v } = this, s = c.start, P = this.now;
    for (const q of this.scenes) if (q.view?.(cam, this)) return true;
    if (this.state === 'over' && v) {
      const a = v.yaw + 2.5 + this.clock * 0.14, r = v.def.cam[0] * 1.15 + 1.5, y = Math.max(P.y + v.def.cam[1] * 1.6, g.world.surface(P.x + Math.sin(a) * r, P.z + Math.cos(a) * r).y + 1);
      cam.position.set(P.x + Math.sin(a) * r, y, P.z + Math.cos(a) * r);
      cam.lookAt(P.x, P.y + 0.9, P.z);
      // Beside the card, or above it on a phone held upright.
      if (cam.aspect > 1) cam.rotateY(-0.42); else cam.rotateX(-0.3);
      return true;
    }
    if (this.state !== 'fly') return false;
    const k = Math.min(1, this.clock / (c.fly?.s ?? FLY)), e = k * k * (3 - 2 * k), sx = -Math.sin(s.yaw), sz = -Math.cos(s.yaw), d = v?.def.cam ?? [3.4, 1.55], p = this.plan, m = Math.min(2, p.length - 1), far = Math.min(80, Math.hypot(p[m].x - s.x, p[m].z - s.z));
    this.a.set(s.x - sx * (d[0] + 16) - sz * 14, P.y + 13 + far * 0.24, s.z - sz * (d[0] + 16) + sx * 14); this.b.set(s.x - sx * d[0], P.y + d[1] + Math.sin(0.12) * d[0], s.z - sz * d[0]);
    if (c.fly) this.a.set(c.fly.x, c.fly.y, c.fly.z);
    this.from.lerpVectors(this.a, this.b, e);
    if (c.fly) this.a.set(c.fly.look[0], P.y, c.fly.look[1]); else this.a.set((p[0].x + p[m].x) / 2, P.y, (p[0].z + p[m].z) / 2);
    this.b.set(s.x + sx * 40, P.y + d[1] - 5, s.z + sz * 40);
    this.look.lerpVectors(this.a, this.b, e);
    cam.position.copy(this.from); cam.lookAt(this.look);
    return true;
  }

  /** Take everything down, whatever ended it. */
  stop() {
    const { g, races: R, v } = this;
    if (R.on !== this) return;
    R.on = null;
    if (g.act === this.act) g.act = null;
    if (v) { v.hold = v.flat = false; v.auto = null; if (v.hull) v.hull.over = null; }
    this.marks.dispose(); this.shade?.dispose(); this.ribbon?.dispose();
    for (const q of this.scenes) { q.dispose?.(); q.root?.removeFromParent(); }
    document.body.classList.remove('racing', 'raced');
    if (this.course.hour !== undefined) g.relight();
    R.panel.end();
    g.rig.cut();
  }
}
