import * as THREE from 'three';
import type { Hit, Station } from './atlas';
import { code, gridAt, numbers } from './grid';
import type { Game } from './game';
import { doorstep } from '../landmarks/exteriors/fronts';
import type { Line as Track } from '../landmarks/trains/line';
import type { Net } from '../landmarks/street/net';
import { PLACES } from './places';
import { QUESTS } from './quests';
import { Course, Router, type Line, type Way } from './route';
import type { Stand } from './scout';

/** Colours a saved pin can have. */
export const TINTS = ['#e4002b', '#0a6fb3', '#00693e', '#b85c00', '#6b3fa0'];
export interface Spot { x: number; z: number; label: string; place?: string }
/** Where a train is right now: its line's colour and three points along it, tail to head. */
export interface Rolling { color: string; p: [number, number][] }
export interface Saved extends Spot { id: string; color: string }
/** A train that comes: where it goes, the line's colour, and seconds until its doors open. */
export interface Due { to: string; line: string; color: string; wait: number }

const FT = 3.28084, MILE = 1609.34, MAX_SAVED = 40, MAX_LAST = 8;
/** Metres a second one makes at first, by way of travel, corners included. After a while it is what this player really makes. */
const PACE: Record<Way, number> = { foot: 4.2, bike: 8, car: 13, water: 12, hover: 18, air: 26 };
const ON: Record<Way, string> = { foot: 'on foot', bike: 'by bike', car: 'by car', water: 'by boat', hover: 'by hovercraft', air: 'by air' };

export const far = (m: number) => (m < 160 ? `${Math.round((m * FT) / 10) * 10} ft` : `${(m / MILE).toFixed(1)} mi`);
/** Seconds until a train comes, in words. */
export const wait = (s: number) => (s < 6 ? 'now' : s < 55 ? `in ${Math.round(s / 5) * 5} s` : `in ${Math.round(s / 60)} min`);
export const minutes = (s: number) => (s < 45 ? 'under a minute' : `${Math.max(1, Math.round(s / 60))} min`);
/** "6 blocks north, 3 west", counted in the address grid. */
export function blocks(ax: number, az: number, bx: number, bz: number): string {
  const a = numbers(ax, az), b = numbers(bx, bz), n = Math.round((b.n - a.n) / 100), w = Math.round((b.w - a.w) / 100), out: string[] = [], say = (v: number, d: string) => out.push(`${v}${out.length ? '' : v === 1 ? ' block' : ' blocks'} ${d}`);
  if (n) say(Math.abs(n), n > 0 ? 'north' : 'south');
  if (w) say(Math.abs(w), w > 0 ? 'west' : 'east');
  return out.join(', ');
}

/** Everything that helps to find the way: the route to the waypoint, saved pins, the last places, trains, and search. */
export class Finder {
  readonly router: Router;
  /** The way to the waypoint, once it is found. */
  course: Course | null = null;
  way: Way = 'foot';
  readonly trail = new Trail();
  private pace = { ...PACE };
  /** Runs when the route to the waypoint is new or gone, for a map that is open. */
  onRoute: () => void = () => {};
  /** What the scout had found when the route was last looked over. */
  private heard = 0;
  /** Was the survey of the map there when the route was made? */
  private knew = false;
  private key = ''; private wish: Way = 'foot'; private since = 0; private lostT = 0; private rest = 0; private none = '';

  constructor(private g: Game) {
    this.router = new Router(g.world, g.atlas, () => (g as unknown as { street?: { net: Net | null } }).street?.net ?? null);
    g.stage.scene.add(this.trail.mesh);
    g.each.push((dt) => this.update(dt));
  }

  // ---------------------------------------------------------------- route --
  /** How the player gets about right now. */
  private mode(): Way {
    const G = this.g.garage, d = G.def;
    if (!d || G.walking) return 'foot';
    return d.kind === 'water' ? 'water' : d.kind === 'hover' ? 'hover' : ['air', 'pack', 'plane'].includes(d.kind) ? 'air' : ['bike', 'scooter', 'goat'].includes(d.id) ? 'bike' : 'car';
  }

  private update(dt: number) {
    const { g, router: R } = this, P = g.player, w = doorstep(g.waypoint), m = this.mode(), v = Math.hypot(P.vx, P.vz);
    this.held = m === 'foot' && v < 1.5 && !g.act && g.input.move().some(Boolean) ? this.held + dt : 0;
    if (v > 1.5 && !g.act) this.pace[m] += (Math.max(PACE[m] * 0.6, v * 0.93) - this.pace[m]) * (1 - Math.exp(-dt / 25));
    if (g.settled && g.input.active) { R.load(); R.ready(this.mode()); }
    // Where frames are long there are fewer of them, so each does more: about an eighth of the time at most.
    const share = Math.max(1, Math.min(2.5, dt * 60));
    R.work((R.idle ? 1 : g.input.active ? 2 : 6) * share);
    if (!w || g.settings.route === 'off') { if (this.key) { this.key = ''; this.course = null; R.stop(); this.onRoute(); } this.trail.mesh.visible = false; return; }
    // Only once one has settled on a way of travelling: a hop off the bike is not a change of plans.
    if (m !== this.wish) { this.wish = m; this.since = 0; }
    this.since += dt;
    const way = this.since > 0.5 || !this.key ? m : this.way, key = `${w.x} ${w.z} ${way}`, train = !!g.act;
    if (R.surveyed !== this.knew && !R.seeks('way')) this.key += '?'; // it came while that route was being looked for
    if (g.settled && !train && key !== this.key) { if (!this.key.startsWith(`${w.x} ${w.z} `)) this.course = null; this.key = key; this.way = way; this.none = ''; this.seek(w.x, w.z); }
    const c = this.course, land = this.way === 'foot' || this.way === 'bike' || this.way === 'car';
    if (land) R.scout.ride(this.way !== 'foot');
    if (land && !train && g.settled && g.input.active) R.scout.work((R.surveyed ? 0.8 : 1.4) * share, P, g.garage.walking ? P.grounded && !P.swimming && P.on.kind !== 'roof' : !!g.garage.current?.grounded, dt);
    if ((this.rest -= dt) <= 0) {
      this.rest = 0.2;
      if (c) {
        c.follow(P.x, P.z);
        this.lead(c, land && !train);
        // A fence came to light on the way.
        if (land && R.scout.news !== this.heard && !R.seeks('way') && !train) { this.heard = R.scout.news; if (R.closed(c.under)) this.seek(w.x, w.z); }
        this.lostT = c.off > (this.way === 'water' || this.way === 'car' ? 70 : 40) && this.way !== 'air' ? this.lostT + 0.2 : 0;
        // Far off the line, or pushing against something round which there is no way in sight: a new route from here.
        const stuck = land && this.held > 2.4 && !this.dodge; if (stuck) this.held = 0.6;
        if (g.settled && !train && !R.seeks('way') && (this.lostT > 1 || stuck || this.way === 'air')) { this.lostT = 0; this.seek(w.x, w.z); }
      } else if (this.none && g.settled && !train && !R.seeks('way')) { const [x, z] = this.none.split(' ').map(Number); if (Math.hypot(P.x - x, P.z - z) > 250) { this.none = ''; this.seek(w.x, w.z); } }
    }
    this.trail.show(g.settings.route === 'ground' && c && !train && this.way !== 'air' ? this.steps : null, c, P, g.world, this.way);
  }
  /** Where to turn to now, and the way from here as points one can walk between in straight lines. */
  private to: [number, number] = [0, 0];
  private steps: Stand[] = [];
  /** The line on the map is some metres off, and cuts corners. So look for the farthest point of it that one can really walk straight to, and
   *  from there for the next one, through gates to the side as well. */
  private lead(c: Course, land: boolean) {
    const P = this.g.player, S = this.router.scout, far = Math.max(14, Math.min(45, Math.hypot(P.vx, P.vz) * 2.4)), dots = this.g.settings.route === 'ground', foot = this.way === 'foot';
    this.steps = []; S.path = [];
    if (this.dodge && (!land || Math.hypot(P.x - this.dodge[0], P.z - this.dodge[2]) < 0.45 || --this.dodges < 0)) this.dodge = null;
    if (land && c.under.length) {
      const near = (i: number) => Math.hypot(S.x(c.under[i]) - P.x, S.z(c.under[i]) - P.z);
      let i = 0, bd = Infinity;
      // The nearest square of the way, but rather one just ahead than one behind the next fence, where the way comes back.
      for (let k = Math.max(0, this.was - 6); k < c.under.length && k < this.was + 40; k++) { const d = near(k) + Math.max(0, k - this.was) * 1.2; if (d < bd) { bd = d; i = k; } }
      this.was = i;
      S.path = c.under.slice(i, i + (dots ? 36 : 14)); // to be felt out next
      let at: Stand = [P.x, P.y, P.z], from = 0, gone = c.gone, y = P.y;
      // First along the line itself: it runs in the middle of the sidewalk, or of the street.
      for (let leg = 0; leg < (dots ? 6 : 1); leg++) {
        // On foot the arrow does not point close past a wall or a post if there is a nearer spot with a clear way. Whoever rides steers round them.
        const M = [1, 0.7, 0.48, 0.3].map((f) => gone + f * (leg ? 40 : far)); let m: number | undefined, clear = !foot || !!leg;
        for (const q of M) { const [x, z] = c.point(Math.min(q, c.total)), k = S.straight(at, x, z); if (k === 2) clear = true; if (k && (m === undefined || k === 2)) m = q; if (m !== undefined && clear) break; }
        // Whoever has run into a notch between a wall and a post has to step aside first, and all the way, or the arrow would point into it for ever.
        if (!clear && !this.dodge && this.held > 0.5) { this.dodge = S.aside(at, M.slice(1).map((m) => { const [x, z] = c.point(Math.min(m, c.total)); return [x, NaN, z] as Stand; })); this.dodges = 15; }
        if (!leg && this.dodge) { this.steps.push((at = this.dodge)); y = at[1]; continue; }
        if (m === undefined) break;
        const [x, z] = c.point(Math.min(m, c.total));
        y = this.g.world.floor(x, z, y + 1.5).y; at = [x, y, z]; this.steps.push(at); gone = m;
        if (m >= c.total) break;
      }
      // Where that does not work, from square to square as the scout went.
      const t = this.steps.length ? [] : S.trail(c.under, i, dots ? 34 : 12);
      // A spot one stands on already is no help: pointing at it, the arrow would turn round and round.
      while (from < t.length - 1 && Math.hypot(t[from][0] - P.x, t[from][2] - P.z) < 1.3) from++;
      for (let leg = 0; leg < (dots ? 7 : 1) && from < t.length; leg++) {
        const last = t.length - 1, reach = (k: number) => Math.hypot(t[k][0] - at[0], t[k][2] - at[2]) <= Math.max(far, 20);
        let k = from; while (k < last && reach(k + 1)) k++;
        // Here too rather a nearer one with a clear way than a farther one past a post.
        const well = leg || !foot ? 1 : 2; let ok = S.straight(at, t[k][0], t[k][2], t[k][1]), some = ok ? k : -1;
        while (ok < well && k > from) { k = Math.max(from, Math.min(k - 1, Math.floor((from + k * 2) / 3))); ok = S.straight(at, t[k][0], t[k][2], t[k][1]); if (ok && some < 0) some = k; }
        if (ok < well) k = some;
        if (k < 0) { const p = foot ? S.aside(at, t.slice(from, from + 3)) : null; if (!p) break; this.steps.push((at = p)); continue; }
        this.steps.push((at = t[k])); from = k + 1;
      }
    }
    // Underfoot already: on to the next one, or the arrow would spin.
    while (this.steps.length > 1 && this.steps[0] !== this.dodge && Math.hypot(this.steps[0][0] - P.x, this.steps[0][2] - P.z) < 1.3) this.steps.shift();
    // Where it has not looked yet the line itself has to do.
    if (!this.steps.length || !land) this.steps = [6, 14, 24, 40, 60, 90, 130].map((m) => { const [x, z] = c.point(c.gone + m); return [x, NaN, z] as Stand; });
    this.to = this.steps.length && !Number.isNaN(this.steps[0][1]) ? [this.steps[0][0], this.steps[0][2]] : c.point(Math.min(c.total, c.gone + far));
  }
  private was = 0;
  /** Where one has to step aside to first, and for how many more looks at the way that holds. */
  private dodge: Stand | null = null; private dodges = 0;
  /** For how long somebody on foot has been pushing against something without getting on. */
  private held = 0;
  private seek(x: number, z: number) {
    const P = this.g.player, from: [number, number] = [P.x, P.z];
    this.knew = this.router.surveyed;
    this.router.ask(this.way, from, [x, z], (l) => { this.course = l && l.length > 1 ? new Course(l) : null; if (this.course) { this.course.under = this.router.under(l!); this.course.tail = this.tail(this.course, x, z); this.was = 0; this.dodge = null; this.course.follow(this.g.player.x, this.g.player.z); this.lead(this.course, this.way === 'foot' || this.way === 'bike' || this.way === 'car'); } if (!l) this.none = `${from[0]} ${from[1]}`; this.onRoute(); });
  }
  /** How much of a line leads on from the last square one can stand on. */
  private tail(c: Course, x: number, z: number) { const S = this.router.scout, k = c.under[c.under.length - 1], L = c.line; if (k === undefined || L.length < 2) return 0; const [a, b] = L[L.length - 2]; return Math.hypot(S.x(k) - x, S.z(k) - z) < 9 ? 0 : Math.hypot(a - x, b - z); }
  /** Look for the way to a spot that is only being looked at. Gives null where there is none, as on the lake for somebody on foot. */
  probe(s: Spot, done: (l: Line | null) => void) { const P = this.g.player, t = doorstep(s)!; this.router.ask(this.mode(), [P.x, P.z], [t.x, t.z], done, 'probe'); }

  /** What is left of the route, for the maps, or null while there is none. Kept until it changes. */
  line(): Line | null {
    const c = this.course;
    if (!c) return null;
    if (this.kept?.c !== c || Math.abs(this.kept.at - c.gone) > 4) this.kept = { c, at: c.gone, l: c.rest() };
    return this.kept.l;
  }
  private kept: { c: Course; at: number; l: Line } | null = null;
  /** Metres to go, and the point to turn to next. Straight ahead when there is no route. */
  ahead(x: number, z: number): { left: number; to: [number, number] } {
    const P = this.g.player, c = this.course, d = Math.hypot(x - P.x, z - P.z);
    if (!c || this.way === 'air' || c.off > 60) return { left: d, to: [x, z] };
    // At the door one looks at the place itself, not before: a church is wide, and the way to its front may lead round it.
    return { left: c.left, to: d < 9 || c.left < 7 ? [x, z] : this.to };
  }
  /** Seconds for so many metres, the way one travels now. */
  eta(m: number) { return m / this.pace[this.way]; }
  /** "6 blocks north, 3 west" and "4 min by bike, 9 min on foot". `m` is the length of the way there, if it is known. */
  tell(x: number, z: number, m = 0): [string, string] {
    const P = this.g.player, d = Math.hypot(x - P.x, z - P.z);
    if (d < 25) return ['You are here', ''];
    return [blocks(P.x, P.z, x, z) || far(d), this.times(m || d * (this.mode() === 'air' ? 1 : 1.25))];
  }
  /** "4 min by bike, 9 min on foot", the way one travels now first. */
  times(m: number) { const now = this.mode(), p = this.pace, least: Partial<Record<Way, number>> = { bike: p.foot * 1.3, car: p.foot * 1.7 } /* whoever always runs still rides faster */, t = (k: Way) => `${minutes(m / Math.max(p[k], least[k] ?? 0))} ${ON[k]}`; if (now !== 'air' && m / p.foot < 45) return 'Less than a minute'; return now === 'foot' ? `${t('foot')}, ${t('bike')}` : now === 'bike' || now === 'car' ? `${t(now)}, ${t('foot')}` : t(now); }

  // ----------------------------------------------------- saved, last, parked --
  private get data() { return this.g.store.data; }
  private kin: { of: unknown; l: Saved[] } | null = null;
  /** All saved pins. The list is kept until one changes, since both maps ask for it all the time. */
  saved(): readonly Saved[] { const D = this.data.pins; if (this.kin?.of !== D) this.kin = { of: D, l: Object.entries(D).map(([id, p]) => ({ id, ...p })) }; return this.kin.l; }
  savedAt(x: number, z: number) { return this.saved().find((p) => Math.hypot(p.x - x, p.z - z) < 3); }
  /** Keep a spot. Returns null when the list is full. */
  save(s: Spot, color = TINTS[Object.keys(this.data.pins).length % TINTS.length]): Saved | null {
    const D = this.data.pins, have = this.savedAt(s.x, s.z);
    if (have) return have;
    if (Object.keys(D).length >= MAX_SAVED) return null;
    let n = 1; while (D[`p${n}`]) n++;
    D[`p${n}`] = { x: s.x, z: s.z, label: s.label.slice(0, 40), color, ...(s.place ? { place: s.place } : {}) };
    this.kin = null; this.g.store.touch();
    return { id: `p${n}`, ...D[`p${n}`] };
  }
  change(id: string, to: { label?: string; color?: string }) { const p = this.data.pins[id]; if (!p) return; if (to.label?.trim()) p.label = to.label.trim().slice(0, 40); if (to.color) p.color = to.color; this.kin = null; this.g.store.touch(); }
  forget(id: string) { delete this.data.pins[id]; this.kin = null; this.g.store.touch(); }

  /** Remember where one was taken by the map. */
  went(s: Spot) {
    const D = this.data.last, near = Object.keys(D).find((k) => Math.hypot(D[k].x - s.x, D[k].z - s.z) < 20);
    if (near) delete D[near];
    const at = Math.max(Date.now(), ...Object.keys(D).map((k) => +k + 1));
    D[at] = { x: s.x, z: s.z, label: s.label, ...(s.place ? { place: s.place } : {}) };
    for (const k of Object.keys(D).sort((a, b) => +b - +a).slice(MAX_LAST)) delete D[k];
    this.g.store.touch();
  }
  forgetLast() { this.data.last = {}; this.g.store.touch(); }
  last(): Spot[] { const D = this.data.last; return Object.keys(D).sort((a, b) => +b - +a).map((k) => D[k]); }

  /** The vehicle one got off, as long as it stands there. */
  parked(): Spot | null { const G = this.g.garage, v = G.current; return v && !G.riding ? { x: v.x, z: v.z, label: `Your ${v.def.name.replace(/^(?!L )./, (c) => c.toLowerCase())}` } : null; }

  // ---------------------------------------------------------------- trains --
  station(x: number, z: number): Station | null { let best: Station | null = null, bd = Infinity; for (const s of this.g.atlas.stations) { const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; best = s; } } return best; }
  private get rails() { return (this.g as unknown as { trains?: { lines: Track[]; fleet: { clock: number }; HEADWAY: number } }).trains; }
  private rolls: Rolling[] = [];
  /** Every train that runs above ground right now. The list and its points are kept and change with the next call. */
  trains(): readonly Rolling[] {
    const T = this.rails, o = { x: 0, y: 0, z: 0 };
    let n = 0;
    if (T) for (const l of T.lines) for (let t = (((T.fleet.clock - l.phase) % T.HEADWAY) + T.HEADWAY) % T.HEADWAY; t < l.total; t += T.HEADWAY) {
      const s = l.pos(t);
      if (s < l.from || s > l.till) continue;
      const r = (this.rolls[n++] ??= { color: '', p: [[0, 0], [0, 0], [0, 0]] });
      r.color = l.route.color;
      r.p.forEach((p, i) => { l.at(s + (i - 1) * 42, o); p[0] = o.x; p[1] = o.z; });
    }
    this.rolls.length = n;
    return this.rolls;
  }
  private stops = new Map<Station, { l: Track; from: number }[]>();
  /** The next train of each line and direction at a station, the first one first. Empty where trains run under ground. */
  due(s: Station): Due[] {
    const T = this.rails;
    if (!T) return [];
    let k = this.stops.get(s);
    if (!k) { const o = { x: 0, y: 0, z: 0 }; k = T.lines.flatMap((l) => l.halts.filter((h) => { if (h.name !== s.n) return false; l.at(h.s, o); return Math.hypot(o.x - s.x, o.z - s.z) < 320; }).map((h) => ({ l, from: h.from }))); this.stops.set(s, k); }
    return k.map(({ l, from }) => { const gone = (((T.fleet.clock - l.phase - from) % T.HEADWAY) + T.HEADWAY) % T.HEADWAY; return { to: l.route.to, line: l.route.line, color: l.route.color, wait: gone < 12 ? 0 : T.HEADWAY - gone }; }).sort((a, b) => a.wait - b.wait);
  }

  private beside: { s: Station | null; t: number; x: number; z: number } = { s: null, t: -1e9, x: 0, z: 0 };
  /** Beside a station: its name and the next train, for the line below the neighborhood. */
  here(): string {
    const P = this.g.player, b = this.beside, now = performance.now();
    if (now - b.t > 700 || Math.hypot(P.x - b.x, P.z - b.z) > 9) { const s = this.station(P.x, P.z); this.beside = { s: s && Math.hypot(s.x - P.x, s.z - P.z) < 70 ? s : null, t: now, x: P.x, z: P.z }; }
    const s = this.beside.s, d = s && this.due(s)[0];
    return !s ? '' : d ? `${s.n} station, ${d.line.replace(' Line', '')} to ${d.to} ${wait(d.wait)}` : `${s.n} station`;
  }

  // ---------------------------------------------------------------- search --
  /** What one may want to go back to: the list on the map while nothing has been typed. */
  quick(): { title: string; hits: Hit[] }[] {
    const g = this.g, P = g.player, m = (s: { x: number; z: number }) => Math.hypot(s.x - P.x, s.z - P.z), hit = (s: Spot, color?: string): Hit => ({ label: s.label, sub: far(m(s)), x: s.x, z: s.z, id: s.place, color });
    const w = g.waypoint, park = this.parked(), st = this.station(P.x, P.z), soon = st && this.due(st)[0], now: Hit[] = [];
    if (w) now.push({ ...hit(w), kind: 'way' });
    if (park) now.push({ ...hit(park), kind: 'ride' });
    if (st) now.push({ label: `${st.n} station`, sub: `${soon ? `${soon.line} ${wait(soon.wait)}, ` : ''}${far(m(st))}`, x: st.x, z: st.z, kind: 'train', color: st.color });
    return [{ title: '', hits: now }, { title: 'Saved', hits: [...this.saved()].sort((a, b) => m(a) - m(b)).map((s) => ({ ...hit(s, s.color), kind: 'pin' as const })) }, { title: 'Last places', hits: this.last().map((s) => ({ ...hit(s), kind: 'last' as const })) }].filter((q) => q.hits.length);
  }
  search(t: string): Hit[] {
    const g = this.g, seen = (x: number, z: number) => g.world.inPlay(x, z), more: Hit[] = [], park = this.parked();
    if (park) more.push({ label: park.label, sub: 'Parked', x: park.x, z: park.z });
    for (const p of this.saved()) more.push({ label: p.label, sub: 'Saved', x: p.x, z: p.z, id: p.place });
    for (const q of g.games.list) for (const s of q.spots?.length ? q.spots : q.x !== undefined ? [{ name: '', x: q.x, z: q.z! }] : []) more.push({ label: s.name ? `${q.name}, ${s.name}` : q.name, sub: 'Game', x: s.x, z: s.z });
    for (const q of QUESTS) if (q.x !== undefined && !q.secret) more.push({ label: q.name, sub: 'Quest', x: q.x, z: q.z! });
    for (const l of g.marks) for (const m of l.pins?.() ?? []) more.push({ label: m.name, sub: l.title, x: m.x, z: m.z });
    for (const l of g.locals.list) if (g.locals.heard(l)) more.push({ label: l.name, sub: l.job, x: l.x, z: l.z });
    return g.atlas.search(t, PLACES, seen, more);
  }

  /** Address of this page that opens at a spot. */
  link(x: number, z: number) { return `${location.origin}${location.pathname}#${code(x, z)}`; }
  grid(x: number, z: number) { return gridAt(x, z).text; }
}


const DASHES = 44;
/** Metres from one to the next, and how big they are. Whoever is faster, or sits higher up, needs larger ones. */
const LAID: Record<Way, [number, number]> = { foot: [3.6, 1], bike: [4.8, 1.3], car: [10, 2.3], hover: [10, 2.3], water: [10, 2.3], air: [10, 2.3] };
/** A quiet line of dashes on the ground, along the next stretch of the route. Seen from behind the figure they look short, as the lines on a street do. */
export class Trail {
  readonly mesh: THREE.InstancedMesh;
  private of: Stand[] | null = null; private o = new THREE.Object3D();
  constructor() {
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      vertexShader: 'varying vec2 q; varying float far; void main() { q = uv * 2.0 - 1.0; vec4 p = modelViewMatrix * instanceMatrix * vec4(position, 1.0); far = -p.z; gl_Position = projectionMatrix * p; }',
      // White with a dark rim, so that it shows on snow and sand as well as on asphalt. Round at both ends.
      fragmentShader: `varying vec2 q; varying float far; void main() { float r = length(vec2(q.x, max(abs(q.y) * 3.6 - 2.6, 0.0))), a = 1.0 - smoothstep(0.86, 1.0, r); vec3 c = mix(vec3(0.66, 0.89, 0.99), vec3(0.03, 0.08, 0.12), smoothstep(0.62, 0.72, r)); gl_FragColor = vec4(c, a * 0.9 * (1.0 - smoothstep(90.0, 190.0, far)));
        #include <colorspace_fragment>
      }`,
    }), DASHES);
    this.o.rotation.order = 'YXZ';
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; this.mesh.visible = false; this.mesh.castShadow = this.mesh.receiveShadow = false;
  }
  show(l: Stand[] | null, c: Course | null, P: { x: number; y: number; z: number }, W: Game['world'], way: Way = 'foot') {
    this.mesh.visible = !!l && !!c;
    if (!l || !c) { this.of = null; return; }
    if (l === this.of) return;
    this.of = l;
    const [gap, k] = LAID[way], half = 0.62 * k, level = (x: number, z: number, y: number) => { const s = W.surface(x, z); return s.water ? s.y + 0.28 : W.floor(x, z, y).y + 0.05; }; // above the waves, not at the bottom of the lake
    // Counted from the goal, so that they stay where they are while one walks toward them.
    const p: [number, number][] = [[P.x, P.z], ...l.map((q) => [q[0], q[2]] as [number, number])], path = new Course(p), end = Math.min(path.total, DASHES * gap), { o } = this;
    let y = P.y, n = 0;
    for (let s = c.left % gap; s < end && n < DASHES; s += gap) {
      if (s < 2.5 * k) continue;
      const [x0, z0] = path.point(Math.max(0, s - half)), [x1, z1] = path.point(Math.min(path.total, s + half)), y0 = level(x0, z0, y + 1.2), y1 = level(x1, z1, y0 + 1.2), d = Math.hypot(x1 - x0, z1 - z0);
      y = y1;
      if (d < 0.2 || Math.abs(y1 - y0) > d * 0.7) continue; // across a step or a curb it would stand on end
      o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      o.rotation.set(Math.atan2(y1 - y0, d), Math.atan2(x0 - x1, z0 - z1), 0);
      o.scale.set(0.34 * k, 1, 2 * half);
      o.updateMatrix();
      this.mesh.setMatrixAt(n++, o.matrix);
    }
    this.mesh.count = n;
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
