import { folk, People, WEAR, type Mode, type Person } from '../../render/people';
import type { Prism } from '../../world/collision';
import type { World } from '../../world/world';
import { P as PROP } from '../../world/build/props';
import { at, CROSS, CROSS_LIT, redLeft, WALK, type BusStop, type Net, type Path } from './net';
import type { Car, Traffic } from './traffic';
import { KEPT, shutIn, type Shut } from './closed';
import { Doings, type Own, type Spot } from './doings';

/** People on foot live within FAR metres and shrink out of sight over the last few. */
export const FAR = 158;
const SHRINK = 14, BODY = 0.26;
/** Nobody crosses a street more slowly than that, metres a second. */
/** Where people stand who wait at a corner: metres back from the curb and to the side, the first ones first. */
const PLACES: readonly (readonly [number, number])[] = [[0.15, 0], [0.3, 0.85], [0.2, -0.85], [1.05, 0.45], [1.15, -0.5], [0.5, 1.7], [0.45, -1.7], [1.35, 1.3], [1.3, -1.35], [1.95, 0], [2.1, 0.9], [2.05, -0.95]];
const CROSSING = 1.1, GRAY = new Set([0xa9a7a3, 0xd6d3cc]);

/** What someone does who has left the sidewalk network: walks to a door and goes in, comes out of one, sits, waits for a bus, gets on. */
type Errand = 'in' | 'join' | 'sit' | 'wait' | 'board';

export interface Walker {
  p: Person; scale: number;
  /** The walk they are on, whether from its first corner to its second, its line and how far along they are. */
  walk: number; forth: boolean; line: Path; s: number;
  pace: number; /** How fast they are right now: nobody stops dead or sets off like a shot. */ run: number; /** Seconds since they last got anywhere. */ still: number;
  /** What comes after the next corner, once that is decided. */
  next: number; nextForth: boolean;
  /** How far they keep to the right, and how much more to get around someone. */
  keep: number; dodge: number;
  /** Seconds spent waiting at a kerb, seconds left of a wave, and seconds without getting anywhere. */
  wait: number; wave: number; stuck: number; /** Seconds before a car that stands on the crossing. */ barred: number;
  vx: number; vz: number;
  /** Seconds that they still look farther ahead to get past somebody. */ slip: number;
  /** Seconds that these two still go one behind the other, for somebody who comes toward them. */
  file: number;
  /** Someone who walks beside them, on their left. */
  mate: Person | null; mateScale: number; apart: number;
  /** A third one, who walks behind the two and between them, and how tall they are. */
  third: Person | null; thirdScale: number;
  /** Off the network: places still to pass, what they do there, seconds left of that, whether they pass through a door right now, and
   *  the bench or the bus stop. */
  way: number[] | null; doing: Errand; rest: number; ghost: boolean; spot: Seat | null; /** The place of the other one. */ spot2: Seat | null; stop: BusStop | null; idle: Mode;
  /** Seconds since the last visit to anything. */
  since: number;
  /** Their own place while they wait at a red light, and how far they are in stepping off too early: 0 not at all, then seconds. */
  slot: Spot | null; early: number; /** Seconds since the light has changed for them. */ react: number;
  /** Seconds that others have been in the way. */
  hemmed: number;
  /** Metres a second to the side, left of the way ahead, while they stand and make room. */
  aside: number;
  /** The dog is caught behind something: by how much the leash is too short, and for how long they have waited for it. */
  tug: number; tugged: number; /** The dog has found something to read: seconds they still wait for it, see animals/dogs.ts. */ heed: number; /** How much of their pace they walk at because of it. */ brisk: number;
  /** What they do besides, see doings.ts. */
  own: Own;
  /** What the player bumps into. */
  box?: Prism;
}
/** One place on a bench: x, z, height of the ground, the way one looks, and who sits there. */
interface Seat { x: number; z: number; y: number; yaw: number; who: Walker | null }
interface Door { x: number; z: number; ox: number; oz: number; out: number }

/** Someone in the way: the player. */
export interface You { x: number; y: number; z: number; r: number; /** Metres a second. */ vx?: number; vz?: number }

const p: [number, number] = [0, 0], q: [number, number] = [0, 0];
/** Metres a second gained and lost in a second, and how fast somebody turns round, radians a second. */
const GAIN = 2.6, BRAKE = 5, TURN = 3.3;
const ramp = (v: number, to: number, dt: number) => (to > v ? Math.min(to, v + GAIN * dt) : Math.max(to, v - BRAKE * dt));
/** Turn somebody toward a heading: gently at the end, and never like a top. */
const face = (P: Person, yaw: number, k: number, dt: number) => { P.yaw += Math.max(-TURN * dt, Math.min(TURN * dt, turnBy(P.yaw, yaw) * (1 - Math.exp(-k * dt)))); };
const turnBy = (from: number, to: number) => { let d = (to - from) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2; return d; };

/** Others whom walkers go round: animals and things that stand on a walk for a while. Whoever puts something in takes it out again.
 *  Cars stop for those that move: `v` metres a second along `a`, as in Shape.at. */
export const IN_THE_WAY: { x: number; z: number; y?: number; v?: number; a?: number }[] = [];

/** People who walk the sidewalks, wait for the light, cross at corners and step around whoever is in the way; who go home and into shops,
 *  come out again, sit down on benches, wait for the bus and get on. */
export class Walkers {
  readonly people = new People(64, FAR + 6, 26);
  readonly all: Walker[] = [];
  /** They wear coats. */
  cold = false;
  /** Do people like to sit outside right now, are the shops open, and how many wait for a bus (1 by day)? */
  mild = true; open = true; riders = 1; /** One in how many is out for a run: some are in winter, too. */ runs = 0.045;
  /** People who stand about: locals to walk around. */
  posts: { x: number; z: number }[] = [];
  /** Others who walk about: see `StreetLife.guests`. */
  guests: readonly { x: number; y: number; z: number }[][] = [];
  private seats: Seat[] = []; private doors: Door[] = [];
  /** Bus stops around the player that have their people already, and when the next ones come there. */
  private served = new Map<number, number>();
  /** Nobody strolls through here for now. */
  shut: Shut | null = null;
  /** Does a walk lead through the closed piece, or right along its edge? */
  barred(walk: number) { if (!this.shut) return false; const [x0, x1, z0, z1] = this.shut, b: Shut = [x0 - 1, x1 + 1, z0 - 1, z1 + 1]; const L = this.net.line(walk); for (let s = 0; s < L.len + 2; s += 2) if (shutIn(b, ...at(L, Math.min(s, L.len), q))) return true; return false; }

  /** What their hands and eyes do. */
  readonly doings: Doings;
  constructor(private net: Net, private world: World, private rnd: () => number) { this.people.shows = 37; this.doings = new Doings(this.all, rnd, () => this.doors, (w, side, on) => this.edge(w, side, on)); }

  /** Does someone at the end of a walk have a crossing in front of them that they may not use yet? */
  private mayCross(w: Walker, T: Traffic) {
    const N = this.net, k = N.wk[w.next], L = N.line(w.next), time = T.time, need = L.len / Math.max(CROSSING, w.pace);
    if (k === CROSS_LIT) { const left = redLeft(time, N.over[w.next]); if (left < need + 1) return false; }
    const ax = L.x[0], az = L.z[0], bx = L.x[L.n - 1], bz = L.z[L.n - 1], ex = bx - ax, ez = bz - az, l2 = ex * ex + ez * ez || 1, patient = w.wait > 9;
    for (const c of T.cars) {
      const dx = (ax + bx) / 2 - c.x, dz = (az + bz) / 2 - c.z;
      if (dx * dx + dz * dz > 2500 || Math.abs(c.y - w.p.y) > 4 || c.v < 0.8) continue;
      const t = Math.max(0, Math.min(1, ((c.x - ax) * ex + (c.z - az) * ez) / l2)), px = ax + ex * t - c.x, pz = az + ez * t - c.z, d = Math.hypot(px, pz) - c.len / 2, closing = (px * c.hx + pz * c.hz) / (Math.hypot(px, pz) || 1);
      if (closing < 0.4) continue;
      if (d < (c.v * c.v) / 5 + 2.5 || (!patient && d / (c.v * closing) < (k === CROSS ? 2 + need * 0.45 : 2.2))) return false;
    }
    return true;
  }

  /** Decide where to go at the coming corner: mostly straight on, rather along busy streets, seldom back. */
  private choose(w: Walker) {
    const N = this.net, c = w.forth ? N.wb[w.walk] : N.wa[w.walk], L = w.line, i = w.forth ? L.n - 1 : 0, j = w.forth ? L.n - 2 : 1, hx = L.x[i] - L.x[j], hz = L.z[i] - L.z[j], hl = Math.hypot(hx, hz) || 1;
    let sum = 0;
    w.next = -1;
    for (let k = N.c0[c]; k < N.c0[c + 1]; k++) {
      const o = N.at[k];
      if (o === w.walk || N.off[o] || (this.shut && this.barred(o))) continue;
      const forth = N.wa[o] === c, M = N.line(o), a = forth ? 0 : M.n - 1, b = forth ? 1 : M.n - 2, ox = M.x[b] - M.x[a], oz = M.z[b] - M.z[a], cos = (hx * ox + hz * oz) / (hl * (Math.hypot(ox, oz) || 1)), after = forth ? N.wb[o] : N.wa[o];
      let g = Math.exp(2.4 * cos) * (0.35 + N.busy[o] / 255) * (N.wk[o] === WALK ? 1 : N.wk[w.walk] === WALK ? 0.8 : 0.35);
      if (N.wk[o] !== WALK) g *= 0.4 + this.best(after, o) / 200; // a crossing is worth what lies beyond it
      if (N.c0[after + 1] - N.c0[after] < 2) g *= 0.02; // dead end
      sum += g;
      if (this.rnd() * sum < g) { w.next = o; w.nextForth = forth; }
    }
    if (w.next < 0) { w.next = w.walk; w.nextForth = !w.forth; }
  }
  private best(corner: number, not: number) { const N = this.net; let b = 0; for (let k = N.c0[corner]; k < N.c0[corner + 1]; k++) if (N.at[k] !== not && N.wk[N.at[k]] === WALK) b = Math.max(b, N.busy[N.at[k]]); return b; }

  /** Somebody new who looks like nobody close by: another top, and not the same hair and skin with it. */
  private somebody(x: number, z: number) {
    let f = folk(this.rnd, { cold: this.cold, warm: this.doings.warm });
    const hat = WEAR.beanie | WEAR.cap;
    for (let k = 0; k < 8; k++) {
      let twin = false; for (const w of this.all) if (Math.abs(w.p.x - x) < 60 && Math.abs(w.p.z - z) < 60) for (const q of [w.p, w.mate, w.third]) if (q && (q.folk.top === f.top || (q.folk.hair === f.hair && q.folk.skin === f.skin && q.folk.low === f.low) || (q.folk.accent === f.accent && q.folk.wear & f.wear & hat))) twin = true;
      if (!twin) break; f = folk(this.rnd, { cold: this.cold, warm: this.doings.warm });
    }
    return f;
  }
  private make(x: number, y: number, z: number, walk: number, forth: boolean, line: Path, s: number): Walker {
    const scale = 0.885 + 0.11 * (this.rnd() + this.rnd()), who = this.somebody(x, z);
    const P = this.people.add({ x, y, z, mode: 'walk', speed: 1.3, scale, folk: who }), pace = (P.speed = this.doings.gait(P, GRAY.has(who.hair) && this.rnd() < 0.7));
    const w: Walker = { p: P, own: this.doings.own(P), scale, walk, forth, line, s, pace, run: 0, still: 0, file: 0, slip: 0, next: -1, nextForth: true, keep: 0.12 + 0.3 * this.rnd(), dodge: 0, wait: 0, wave: 0, barred: 0, stuck: 0, hemmed: 0, aside: 0, tug: 0, tugged: 0, heed: 0, brisk: 1, slot: null, early: 0, react: 0, vx: 0, vz: 0,
      mate: null, mateScale: 1, apart: 0, third: null, thirdScale: 1, way: null, doing: 'join', rest: 0, ghost: false, spot: null, spot2: null, stop: null, idle: 'stand', since: 20 * this.rnd() };
    this.all.push(w);
    return w;
  }
  /** Somebody who goes the same way: a friend, or a child with a grown-up. */
  private pair(w: Walker) {
    const child = this.rnd() < 0.3, P = w.p;
    w.mateScale = child ? 0.62 + 0.16 * this.rnd() : 0.9 + 0.09 * (this.rnd() + this.rnd());
    if (child) w.pace = Math.min(w.pace, 1.15);
    w.apart = child ? 0.52 : 0.64;
    w.mate = this.people.add({ x: P.x, y: P.y, z: P.z, mode: 'walk', speed: w.pace, scale: w.mateScale, folk: this.somebody(P.x, P.z) });
    if (child && this.rnd() < 0.4) w.mate.style = 'jaunty';
    if (child) { // no beard, no gray hair, no long coat; something bright, and well wrapped up
      const f = w.mate.folk, r = (P.phase * 7.13) % 1; f.wear &= ~(WEAR.bag | WEAR.skirt | WEAR.beard | WEAR.long); if (GRAY.has(f.hair)) f.hair = r < 0.5 ? 0x4e3020 : 0x2c1f18; f.build = Math.min(f.build ?? 0.15, 0.35);
      if (f.wear & WEAR.coat) { f.wear |= WEAR.puffy | WEAR.gloves; if (r < 0.8) f.wear = (f.wear | WEAR.beanie) & ~WEAR.snug; if (r < 0.7) f.top = [0xb8433f, 0x3f7fa8, 0x9a5aa0, 0xd0a23c, 0x4f9a6a, 0xcf7a9a, 0x3a5f9e][Math.floor(r * 10)]; }
    }
    if (this.rnd() < (child ? 0.3 : 0.24)) { // a family, or three friends
      w.thirdScale = 0.9 + 0.09 * (this.rnd() + this.rnd()); w.third = this.people.add({ x: P.x, y: P.y, z: P.z, mode: 'walk', speed: w.pace, scale: w.thirdScale, folk: this.somebody(P.x, P.z) });
    }
    this.beside(w, 0, 1); this.doings.couple(w, child);
    if (w.own.stop) { const a = this.edge(w, 'curb', 0); if (a) { P.x = a.x; P.z = a.z; P.y = this.world.floor(a.x, a.z, P.y + 0.55).y; this.beside(w, 0, 1); } else w.own.stop = null; } // they stand there already, out of the way
  }

  add(walk: number, s: number, forth: boolean): Walker | null {
    const N = this.net, line = N.line(walk), W = this.world;
    at(line, s, p);
    for (const o of this.all) if (Math.hypot(o.p.x - p[0], o.p.z - p[1]) < 4) return null;
    const y = N.low(walk) ? W.floor(p[0], p[1], W.surface(p[0], p[1]).y + 0.6).y : W.top(p[0], p[1]).y;
    if (!N.low(walk) && W.floor(p[0], p[1], y + 8).y > y + 0.6) return null; // below a bridge, or in a hole that is covered
    const w = this.make(p[0], y, p[1], walk, forth, line, s);
    w.run = w.pace; this.ahead(w, 0.8, q);
    w.p.yaw = Math.atan2(p[0] - q[0], p[1] - q[1]);
    if (this.rnd() < 0.22) this.pair(w); else if (this.runs && w.pace > 1.1 && !(this.rnd() > this.runs)) this.doings.jog(w);
    return w;
  }
  remove(w: Walker) { this.doings.gone(w); this.people.remove(w.p); if (w.mate) this.people.remove(w.mate); if (w.third) this.people.remove(w.third); this.free(w); const i = this.all.indexOf(w); if (i >= 0) this.all.splice(i, 1); }
  clear() { for (const w of this.all) { this.people.remove(w.p); if (w.mate) this.people.remove(w.mate); if (w.third) this.people.remove(w.third); } this.all.length = 0; this.served.clear(); for (const s of this.seats) s.who = null; }
  /** Those who are out for a walk, without the ones who sit and wait. */
  get strolling() { let n = 0; for (const w of this.all) if (!w.stop && !(w.way && w.doing === 'sit')) n++; return n; }

  /** Is there a shop at this place, at most `far` metres away? Shops have their doors at the sidewalk, 0.9 m out; those of apartment houses are written down with 0.95 (houseTrim.ts). */
  shop(x: number, z: number, far = 5) { return this.doors.some((d) => d.out < 0.93 && Math.hypot(d.x - x, d.z - z) < far); }

  // -------------------------------------------------------- doors, benches --
  /** Look up what there is around the player: front doors and benches. Those who sit stay where they are. */
  survey(x: number, z: number) {
    // Whoever stands there while the ground under them is made comes down on it.
    for (const { p: P, own, way, doing } of this.all) if (own.stop || (way && doing === 'wait')) { const y = this.world.floor(P.x, P.z, P.y + 1).y; if (Math.abs(y - P.y) > 0.05 && Math.abs(y - P.y) < 1.5) P.y = y; }
    // And a wall that has just been made around somebody lets them out, unless one would see it.
    for (const { p: P, ghost, spot } of this.all) if (!ghost && !spot && Math.hypot(P.x - x, P.z - z) > 45) { const r = this.world.collision.resolve(P.x, P.z, P.y, P.y + 1.7, BODY, 0.35), d = Math.hypot(r.x - P.x, r.z - P.z); if (d > 0.05 && d < 4) { P.x = r.x; P.z = r.z; } }
    const old = this.seats;
    this.seats = []; this.doors = [];
    for (const c of this.world.chunks.values()) {
      if (x < c.x0 - FAR || x > c.x0 + 256 + FAR || z < c.z0 - FAR || z > c.z0 + 256 + FAR) continue;
      const D = c.doors, a = c.raw, k = 256 / 65535;
      for (let i = 0; i < D.length; i += 4) { const X = c.x0 + D[i], Z = c.z0 + D[i + 1]; if (D[i + 3] && Math.hypot(X - x, Z - z) < FAR) this.doors.push({ x: X, z: Z, ox: Math.cos(D[i + 2]), oz: -Math.sin(D[i + 2]), out: D[i + 3] }); }
      if (a.px) for (let i = 0; i < a.px.length; i++) {
        if (a.pt[i] !== PROP.BENCH) continue;
        const X = c.x0 + a.px[i] * k, Z = c.z0 + a.py[i] * k, g = (a.pa[i] / 256) * Math.PI * 2, cs = Math.cos(g), sn = Math.sin(g);
        if (Math.hypot(X - x, Z - z) > FAR - 8 || KEPT.some((k) => Math.hypot(k[0] - X, k[1] - Z) < 1)) continue;
        for (const o of [-0.45, 0.45]) { const sx = X + 0.06 * cs + o * sn, sz = Z - 0.06 * sn + o * cs; this.seats.push(old.find((s) => Math.hypot(s.x - sx, s.z - sz) < 0.05) ?? { x: sx, z: sz, y: 0, yaw: g - Math.PI / 2, who: null }); }
      }
    }
  }
  /** A straight way over the ground without anything solid on it, that does not lead into the street. */
  private clear2(ax: number, az: number, bx: number, bz: number, y: number) {
    const W = this.world, l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / 0.45);
    for (let i = 0; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n, z = az + ((bz - az) * i) / n, f = W.floor(x, z, y + 0.55);
      if (f.kind === 'water' || Math.abs(f.y - y) > 0.55 || (f.cls >= 1 && f.cls <= 2)) return false;
      y = f.y;
      const r = W.collision.resolve(x, z, y, y + 1.7, BODY, 0.35);
      if (Math.hypot(r.x - x, r.z - z) > 0.06) return false;
    }
    return true;
  }
  /** The place on a walk that is nearest to a point, and its distance. */
  private nearest(x: number, z: number, walks: number[]) {
    const N = this.net;
    let best = 12, walk = -1, s = 0;
    for (const w of walks) {
      if (N.wk[w] !== WALK || N.low(w)) continue;
      const L = N.line(w);
      for (let i = 0; i + 1 < L.n; i++) {
        const dx = L.x[i + 1] - L.x[i], dz = L.z[i + 1] - L.z[i], l = L.s[i + 1] - L.s[i] || 1, t = Math.max(0, Math.min(1, ((x - L.x[i]) * dx + (z - L.z[i]) * dz) / (l * l))), d = Math.hypot(L.x[i] + dx * t - x, L.z[i] + dz * t - z);
        if (d < best) { best = d; walk = w; s = L.s[i] + l * t; }
      }
    }
    return walk < 0 ? null : { walk, s, d: best };
  }
  /** Somebody steps out of a house or a shop and walks off. */
  leaveHouse(x: number, z: number, walks: number[], shops: boolean): boolean {
    const D = this.doors;
    if (!D.length) return false;
    const d = D[Math.floor(this.rnd() * D.length)], far = Math.hypot(d.x - x, d.z - z), fx = d.x + d.ox * d.out, fz = d.z + d.oz * d.out;
    if (far < 13 || far > FAR - 12 || (d.out > 1) === shops) return false;
    const n = this.nearest(fx, fz, walks);
    if (!n) return false;
    const L = this.net.line(n.walk), y0 = this.world.floor(fx, fz, this.world.top(fx, fz).y + 1).y;
    at(L, n.s, p);
    const jx = p[0], jz = p[1];
    if (this.all.some((o) => Math.hypot(o.p.x - fx, o.p.z - fz) < 3) || !this.clear2(fx, fz, jx, jz, y0)) return false;
    const y = this.world.floor(d.x + d.ox * 0.4, d.z + d.oz * 0.4, y0 + 2.4).y, w = this.make(d.x - d.ox * 0.45, y, d.z - d.oz * 0.45, n.walk, this.rnd() < 0.5, L, n.s);
    w.p.yaw = Math.atan2(-d.ox, -d.oz);
    w.way = [d.x + d.ox * 0.85, d.z + d.oz * 0.85, fx, fz, jx, jz]; w.doing = 'join'; w.ghost = true; w.since = 0;
    return true;
  }
  /** Now and then somebody turns off the sidewalk: home, into a shop, or to a bench. */
  private stray(w: Walker, you: You) {
    const P = w.p;
    if (Math.hypot(P.x - you.x, P.z - you.z) < 9 || w.third || P.led || w.own.jogs) return; // no errands with a dog on a leash, or by three
    if (this.mild && this.rnd() < 0.5) for (const s of this.seats) {
      if (s.who || Math.hypot(s.x - P.x, s.z - P.z) > 5 || Math.hypot(s.x - you.x, s.z - you.z) < 0.7) continue;
      const fx = s.x - Math.sin(s.yaw) * 0.62, fz = s.z - Math.cos(s.yaw) * 0.62;
      if (!this.clear2(P.x, P.z, fx, fz, P.y)) continue;
      if (w.mate) { // two want both places
        const o = this.seats.find((q) => q !== s && !q.who && Math.hypot(q.x - s.x, q.z - s.z) < 1.1); if (!o || w.mateScale < 0.85 || w.own.stop) continue;
        o.who = w; w.spot2 = o;
      }
      s.who = w; w.spot = s; w.way = [fx, fz]; w.doing = 'sit'; w.rest = 25 + 60 * this.rnd(); w.since = 0;
      return;
    }
    if (w.mate) return;
    for (const d of this.doors) {
      const fx = d.x + d.ox * d.out, fz = d.z + d.oz * d.out, l = Math.hypot(fx - P.x, fz - P.z);
      if (l > (d.out > 1 ? 9 : 6) || l < 1 || (d.out <= 1 && !this.open) || this.rnd() < 0.5) continue;
      if (!this.clear2(P.x, P.z, fx, fz, P.y)) continue;
      w.way = [fx, fz, d.x + d.ox * 0.4, d.z + d.oz * 0.4, d.x - d.ox * 0.5, d.z - d.oz * 0.5]; w.doing = 'in'; w.since = 0;
      return;
    }
  }

  // -------------------------------------------------------------- the bus --
  /** People stand at the stops around the player. */
  wait(x: number, z: number, time: number, list: { b: BusStop; hx: number; hz: number }[], far: (x: number, z: number) => boolean) {
    for (const id of this.served.keys()) if (!list.some((s) => s.b.id === id)) this.served.delete(id);
    for (const { b, hx, hz } of list) {
      if ((this.served.get(b.id) ?? -1) > time) continue;
      this.served.set(b.id, 1e9);
      const n = Math.floor(this.rnd() * 2.6 * this.riders * (b.shelter ? 1.3 : 1)), rx = -hz, rz = hx;
      for (let i = 0; i < n && this.all.length < 60; i++) {
        const side = b.shelter === 2 ? 1 : -1, u = b.shelter ? side * (1.6 + 2 * this.rnd()) : -0.7 - 1.1 * i - 0.5 * this.rnd(), v = b.shelter ? 0.1 + 0.3 * this.rnd() : 0.1 + 0.7 * this.rnd(), px = b.x + hx * u + rx * v, pz = b.z + hz * u + rz * v;
        if (this.all.some((o) => Math.hypot(o.p.x - px, o.p.z - pz) < 0.9 || (o.mate && Math.hypot(o.mate.x - px, o.mate.z - pz) < 0.8)) || (!far(px, pz) && Math.hypot(px - x, pz - z) < 60)) continue;
        const y = this.world.floor(px, pz, this.world.top(px, pz).y + 1).y, r = this.world.collision.resolve(px, pz, y, y + 1.7, BODY, 0.35);
        if (Math.hypot(r.x - px, r.z - pz) > 0.4 || this.all.some((o) => Math.hypot(o.p.x - r.x, o.p.z - r.z) < 0.7)) continue; // a wall may have moved them onto somebody
        const near = this.nearest(px, pz, this.around);
        if (!near) continue;
        const w = this.make(r.x, this.world.floor(r.x, r.z, y + 0.55).y, r.z, near.walk, this.rnd() < 0.5, this.net.line(near.walk), near.s), m = this.rnd();
        w.stop = b; w.way = []; w.doing = 'wait'; w.idle = m < 0.35 ? 'phone' : m < 0.5 ? 'lean' : 'stand';
        if (w.own.habit?.prop) w.idle = 'stand'; w.p.mode = w.idle; w.p.yaw = Math.atan2(rx, rz) + (this.rnd() - 0.5) * 1.6;
      }
    }
  }
  /** Walks near the player, to join. */
  around: number[] = [];
  /** A bus stands with open doors: get on in front, get off behind. */
  private ride(c: Car, time: number) {
    const E = c.errand!, b = E.stop!, rx = -c.hz, rz = c.hx, front = 4.68, back = -0.12;
    let busy = false;
    for (const w of this.all) {
      if (w.stop !== b) continue;
      if (w.doing === 'wait') { w.doing = 'board'; w.rest = this.rnd() * 1.5; w.way = [c.x + c.hx * front + rx * 1.75, c.z + c.hz * front + rz * 1.75, c.x + c.hx * front + rx * 0.6, c.z + c.hz * front + rz * 0.6]; }
      busy = true;
    }
    const f = E as { off?: number };
    f.off ??= Math.floor(this.rnd() * 3.2 * this.riders);
    if (f.off > 0 && c.doors > 0.95 && this.all.length < 60) {
      const x = c.x + c.hx * back + rx * 0.7, z = c.z + c.hz * back + rz * 0.7, ox = c.x + c.hx * back + rx * 2.3, oz = c.z + c.hz * back + rz * 2.3;
      if (!this.all.some((o) => Math.hypot(o.p.x - ox, o.p.z - oz) < 1.2 || Math.hypot(o.p.x - x, o.p.z - z) < 1.1)) {
        f.off--;
        const n = this.nearest(ox, oz, this.around), y = this.world.surface(ox, oz).y;
        if (n) { at(this.net.line(n.walk), n.s, p); const w = this.make(x, y + 0.3, z, n.walk, this.rnd() < 0.5, this.net.line(n.walk), n.s); w.p.yaw = Math.atan2(-rx, -rz); w.way = [ox, oz, p[0], p[1]]; w.ghost = true; w.since = 0; }
      }
      busy = true;
    }
    if (busy && c.halt < 3 && E.stay < 30) { E.stay += 3 - c.halt; c.halt = 3; } // the driver waits for them
    this.served.set(b.id, time + 30 + 70 * this.rnd());
  }

  /** Point some way ahead on the line, past the corner if the next walk is known. */
  private ahead(w: Walker, d: number, out: [number, number]) {
    const left = w.forth ? w.line.len - w.s : w.s;
    if (d <= left || w.next < 0) return at(w.line, w.forth ? Math.min(w.line.len, w.s + d) : Math.max(0, w.s - d), out);
    const L = this.net.line(w.next), e = Math.min(L.len, d - left);
    return at(L, w.nextForth ? e : L.len - e, out);
  }

  /** A free place at the edge of the sidewalk, at the houses or at the street, `on` metres ahead of somebody: with a clear way there, and not on the lawn or the road. */
  private edge(w: Walker, side: 'wall' | 'curb', on: number): Spot | null {
    if ((w.forth ? w.line.len - w.s : w.s) < on + 1.5) return null; // not on the corner
    const P = w.p, W = this.world, fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), y = P.y, bx = P.x + fx * on, bz = P.z + fz * on;
    // Where the street is, to the right or to the left.
    let curb = 0, far = 0; for (let d = 0.4; d < 5 && !curb; d += 0.4) for (const s of [1, -1]) { const c = W.surface(bx - fz * s * d, bz + fx * s * d).cls; if (c >= 1 && c <= 2) { curb = s; far = d; break; } }
    if (!curb) return null;
    const s = side === 'curb' ? curb : -curb, walk = W.floor(P.x, P.z, y + 0.55).cls; let best = 0;
    for (let d = 0.3; d <= (side === 'curb' ? far - 0.55 : 2.6); d += 0.15) {
      const x = bx - fz * s * d, z = bz + fx * s * d, f = W.floor(x, z, y + 0.55), r = W.collision.resolve(x, z, f.y, f.y + 1.7, BODY + 0.06, 0.35);
      if (f.kind !== 'ground' || f.cls !== walk || Math.abs(f.y - y) > 0.15 || Math.hypot(r.x - x, r.z - z) > 0.01) { if (best || side === 'wall') break; continue; }
      const n = this.nearest(x, z, [w.walk]); if (!n || n.d > 1.55) break; // still on the sidewalk
      best = d;
    }
    if (best < 0.45) return null;
    const x = bx - fz * s * best, z = bz + fx * s * best;
    if (this.all.some((o) => o !== w && (Math.hypot(o.p.x - x, o.p.z - z) < 0.85 || (o.mate && Math.hypot(o.mate.x - x, o.mate.z - z) < 0.8)) && o.own.stop?.o !== w) || !this.clear2(P.x, P.z, x, z, y)) return null;
    return { x, z, yaw: Math.atan2(fz * s, -fx * s) };
  }
  /** Count on from where they stand now, after some steps of their own. */
  private along(w: Walker) { const n = this.nearest(w.p.x, w.p.z, [w.walk]); if (n) w.s = Math.max(0.9, Math.min(w.line.len - 0.9, n.s)); } // short of the corner: whether they may cross is asked there

  private lamp = { x: 0, z: 0 };
  /** Where the walk light is that somebody waits for: across the street. */
  private light(w: Walker) { if (w.next >= 0) { const M = this.net.line(w.next), e = w.nextForth ? M.n - 1 : 0; this.lamp.x = M.x[e]; this.lamp.z = M.z[e]; } return this.lamp; }
  /** Someone near returns a wave. */
  greet(x: number, z: number) {
    let best: Walker | null = null, bd = 9;
    for (const w of this.all) { const d = Math.hypot(w.p.x - x, w.p.z - z); if (d < bd && !this.crossing(w) && !w.way && !w.own.stop?.whole && w.own.stop?.what !== 'chat') { bd = d; best = w; } }
    if (best && this.rnd() < 0.8) best.wave = 2.9;
  }
  crossing(w: Walker) { return !w.way && this.net.wk[w.walk] !== WALK; }

  update(dt: number, you: You, T: Traffic) {
    const N = this.net; this.you = you;
    for (const c of T.cars) if (c.kind === 4 && c.parked && c.errand!.stop && c.doors > 0.5) this.ride(c, T.time);
    for (const w of [...this.all]) {
      const P = w.p;
      w.since += dt; if (!w.ghost && !w.spot && !w.vx && !w.vz) this.unpost(P, dt);
      if (w.way) { this.off(w, dt, you, T); if (w.mate && !(w.doing === 'sit' && w.spot2 && !w.way?.length)) this.beside(w, dt); continue; }
      let go = w.pace * this.doings.pace(w);
      { // the leash is at its end, or the dog has found something: they slow down within a step, and set off again as gently
        const held = P.led && w.tug > 0.03; if (held && w.tug > 0.1 && w.tugged < 3) w.run = 0; w.tugged = held ? w.tugged + dt : Math.max(0, w.tugged - dt);
        w.brisk = (held && w.tugged < 3) || w.heed > 0 ? Math.max(0, w.brisk - 4 * dt) : Math.min(1, w.brisk + 2.8 * dt); go *= w.brisk;
      }
      if (w.wave > 0) { // stop, turn, wave, walk on
        w.wave -= dt;
        if (this.coast(w, dt, you)) continue;
        face(P, Math.atan2(P.x - you.x, P.z - you.z), 6, dt);
        P.mode = w.wave < 2.45 && w.wave > 0.25 ? 'wave' : 'stand';
        w.vx = w.vz = 0;
        if (w.mate) this.beside(w, dt);
        continue;
      }
      if (w.heed > 0) { // the dog wants to know who has been here
        w.heed -= dt; if (w.brisk < 0.08) { w.brisk = w.vx = w.vz = w.run = 0; P.mode = 'stand'; if (w.mate) this.beside(w, dt); continue; }
      }
      // Something on the way: a window, a lace, somebody they know.
      const room = N.wk[w.walk] === WALK && w.next < 0 && w.s > 3 && w.line.len - w.s > 3 && w.stuck < 0.1;
      this.doings.meets(w, room);
      if (this.doings.pause(w, dt, you, room)) {
        const to = w.own.stop!.to; // a few steps aside first
        if (to) {
          const dx = to.x - P.x, dz = to.z - P.z, d = Math.hypot(dx, dz) || 1, v = (w.run = ramp(w.run, Math.min(w.pace, 1.3) * Math.min(1, 0.2 + d), dt)), yaw = Math.atan2(-dx, -dz), off = Math.abs(turnBy(P.yaw, yaw));
          let on = off > 1.2 ? 0 : 1; for (const o of this.all) if (o !== w && on && Math.abs(o.p.x - P.x) < 1.2 && Math.abs(o.p.z - P.z) < 1.2) { const f = ((o.p.x - P.x) * dx + (o.p.z - P.z) * dz) / d; if (f > 0.05 && Math.hypot(o.p.x - P.x, o.p.z - P.z) < 0.7) on = 0; }
          const got = on ? this.step(w, P.x + (dx / d) * Math.min(d, v * dt), P.z + (dz / d) * Math.min(d, v * dt), dt, you) : 0; if (!on) w.vx = w.vz = w.run = 0;
          P.mode = on ? 'walk' : 'stand'; P.speed = v; face(P, yaw, 7, dt); if (w.mate) this.beside(w, dt);
          const there = this.doings.there(w, dt, off > 1.2 ? 9 : got); if (!there || !w.own.stop) continue;
          this.along(w);
        }
        w.run = 0; const how = this.doings.stand(w, dt, you);
        if (how === 'stays') { if (w.mate && w.own.stop!.what === 'chat') this.facing(w, dt); else if (w.mate) this.beside(w, dt); continue; }
        if (how === 'back') { w.forth = !w.forth; w.next = -1; }
      }
      if (w.since > 14 && N.wk[w.walk] === WALK && !N.low(w.walk) && w.next < 0 && this.rnd() < 0.16 * dt) { this.stray(w, you); if (w.way) { this.off(w, dt, you, T); if (w.mate) this.beside(w, dt); continue; } } // off at once, without standing still for a moment
      const left = w.forth ? w.line.len - w.s : w.s;
      if (w.next < 0 && left < 3) this.choose(w);
      // At a kerb: wait for the light and for gaps.
      if (w.next >= 0 && N.wk[w.next] !== WALK && (N.wk[w.next] !== N.wk[w.walk] || N.wk[w.next] === CROSS_LIT) && left < (this.crossing(w) ? 0.12 : w.slot || this.queue(w) ? 2.4 : 0.7)) {
        const may = this.mayCross(w, T); if (may && w.slot && !this.crossing(w) && (w.react += dt) < 0.15 + 0.9 * ((P.phase * 23.7) % 1)) { this.linger(w, dt, you, T); continue; } // one is quicker than the other
        if (!may) {
          go = 0; w.react = 0;
          w.wait += dt;
          if (!this.crossing(w)) { this.linger(w, dt, you, T); if (w.wait > 58) { w.next = -1; w.wait = 0; w.slot = null; w.forth = !w.forth; } continue; }
          const M = N.line(w.next), e = w.nextForth ? M.n - 1 : 0;
          face(P, Math.atan2(P.x - M.x[e], P.z - M.z[e]), 5, dt);
          if (w.wait > 58) { w.next = -1; w.wait = 0; w.forth = !w.forth; } // a whole round of the lights and no chance to cross: another way, then
        } else {
          if (w.slot) { const L = w.line, i = w.forth ? L.n - 1 : 0, M = N.line(w.next), e = w.nextForth ? M.n - 1 : 0, l = Math.hypot(M.x[e] - L.x[i], M.z[e] - L.z[i]) || 1; w.dodge = Math.max(-0.95, Math.min(0.95, ((P.x - L.x[i]) * -(M.z[e] - L.z[i]) + (P.z - L.z[i]) * (M.x[e] - L.x[i])) / l - w.keep)); } // beside each other over the street, not all on one line
          w.wait = 0; w.slot = null; w.early = 0; w.react = 0;
        }
      } else w.slot = null;
      if (this.crossing(w)) { // the last seconds of the light make people run
        const o = N.wk[w.walk] === CROSS_LIT ? redLeft(T.time, N.over[w.walk]) : 99; go = Math.max(go, CROSSING);
        if (left > 1.5 && o < left / go + 1) go = Math.min(2.7, go * 1.7);
      }
      // Around the player and the others, by stepping sideways early enough.
      this.ahead(w, (w.slip -= dt) > 0 ? 4 : 1, q); // hemmed in beside the line, they aim along it and not straight at it, past whoever stands there
      let hx = q[0] - P.x, hz = q[1] - P.z;
      const hl = Math.hypot(hx, hz) || 1;
      hx /= hl; hz /= hl;
      let side = 0;
      const wide = w.mate ? w.apart : 0; // two abreast need more room on their left
      const mind = (x: number, z: number, r: number, reach: number, vx = 0, vz = 0) => {
        const dx = x - P.x, dz = z - P.z, f = dx * hx + dz * hz, l = dz * hx - dx * hz, clear = r + BODY + 0.16 + (l < 0 ? wide : 0), on = vx * hx + vz * hz; reach += Math.max(0, Math.min(2.6, -0.8 * on)); // whoever comes toward them is given room in good time
        if (f < -0.35 || f > reach || Math.abs(l) > clear) return;
        side += (l > 0.02 ? -1 : 1) * (clear - Math.abs(l));
        if (f < r + BODY + 0.1 && Math.abs(l) < r + BODY) go = Math.min(go, f > 0.05 ? 0 : go);
        else if (on <= 0.2 && f > 0.05 && Math.abs(l) < r + BODY) go = Math.min(go, Math.sqrt(2 * BRAKE * (f - r - BODY - 0.1))); // in time
        else if (on > 0.2 && f > 0.05 && f < 1.5 && Math.abs(l) < r + BODY) go = Math.min(go, Math.max(0.35, on + 1.4 * (f - 0.95))); // behind somebody slower one goes at their pace until there is room to pass
      };
      if (Math.abs(you.y - P.y) < 2) mind(you.x, you.z, you.r, 2.8 + you.r, you.vx, you.vz);
      for (const o of this.all) if (o !== w && Math.abs(o.p.x - P.x) < 4.2 && Math.abs(o.p.z - P.z) < 4.2 && (o.vx * hx + o.vz * hz < -0.2 || (Math.abs(o.p.x - P.x) < 2.8 && Math.abs(o.p.z - P.z) < 2.8))) { mind(o.p.x, o.p.z, BODY, 2, o.vx, o.vz); if (o.mate) mind(o.mate.x, o.mate.z, BODY, 2, o.vx, o.vz); if (o.third) mind(o.third.x, o.third.z, BODY, 2, o.vx, o.vz); }
      for (const o of this.posts) if (Math.abs(o.x - P.x) < 2.8 && Math.abs(o.z - P.z) < 2.8) mind(o.x, o.z, BODY + 0.1, 2.4);
      for (const l of this.guests) for (const o of l) if (Math.abs(o.x - P.x) < 4 && Math.abs(o.z - P.z) < 4 && Math.abs(o.y - P.y) < 2) mind(o.x, o.z, BODY + 0.15, 3);
      if (go && this.crossing(w)) for (const c of T.cars) { // a car that stands on the crossing
        const dx = c.x - P.x, dz = c.z - P.z;
        if (dx * dx + dz * dz > 80 || Math.abs(c.y - P.y) > 3) continue;
        const fx = P.x + hx * 0.7 - c.x, fz = P.z + hz * 0.7 - c.z;
        if (Math.abs(fx * c.hx + fz * c.hz) < c.len / 2 + 0.25 && Math.abs(fz * c.hx - fx * c.hz) < c.hw + 0.25) { go = 0; w.barred += dt; }
      }
      // Hemmed in, between somebody at a bus stop and a wall: another way, then.
      w.hemmed = go || w.wait > 0 ? 0 : w.hemmed + dt; if (w.hemmed > 0.8) w.slip = 3; if (w.hemmed > 3.5) { w.hemmed = 0; w.forth = !w.forth; w.next = -1; w.dodge = 0; go = w.pace; }
      // The car may be waiting for them just as well. Somebody has to give in, and it is easier on foot.
      if (go) w.barred = Math.max(0, w.barred - dt); else if (w.barred > 5) { w.barred = 0; w.forth = !w.forth; w.next = -1; }
      if (w.stuck > 0.15 && !w.ghost) side += this.past(P, hx, hz); // against the end of a wall: a step to the side
      w.dodge += (Math.max(-0.95, Math.min(0.95, side * 1.25)) - w.dodge) * (1 - Math.exp(-(side ? 5 : this.crossing(w) ? 0.25 : 1.6) * dt));
      // Follow the line with the eyes a step ahead, so corners come out round.
      const off = Math.min(1.35, w.keep + w.dodge + wide * 0.4), tx = q[0] - hz * off - P.x, tz = q[1] + hx * off - P.z, tl = Math.hypot(tx, tz) || 1;
      let nx = P.x, nz = P.z;
      const want = go, wry = Math.abs(turnBy(P.yaw, Math.atan2(-tx, -tz))); if (go && wry > 0.5) go *= Math.max(0.2, 1.45 - 0.9 * wry); // round first, then on
      go = w.run = ramp(w.run, go, P.led ? 3 * dt : dt); /* a leash does not wait */ if (go < 0.05) go = w.run = 0;
      { const k = !go && Math.abs(w.dodge) > 0.08 && side ? Math.sign(w.dodge) * Math.min(1, 2.4 * (Math.abs(w.dodge) - 0.08)) * 0.7 : 0; w.aside += Math.max(-2.4 * dt, Math.min(2.4 * dt, k - w.aside)); }
      if (go) { nx += (tx / tl) * go * dt; nz += (tz / tl) * go * dt; } if (Math.abs(w.aside) > 0.02) { this.ahead(w, 0, p); const ax = nx - hz * w.aside * dt, az = nz + hx * w.aside * dt, far = Math.hypot(ax - p[0], az - p[1]); if (far < 1.25 || far < Math.hypot(P.x - p[0], P.z - p[1])) { nx = ax; nz = az; } else w.aside = 0; } // aside, but not off the walk
      const real = this.step(w, nx, nz, dt, you), moving = go > 0 || real > 0.3 * dt || want > 0; w.still = moving ? 0 : w.still + dt;
      P.mode = w.still < 0.25 && (moving || P.mode === 'walk') ? 'walk' : 'stand'; P.speed = go || w.pace;
      if (moving && (go || !(w.wait > 0))) face(P, Math.atan2(-tx, -tz), 7, dt); // whoever waits has been turned already, to the other side of the street
      if (w.mate) this.beside(w, dt);
      // Progress along the line is what they covered in its direction.
      if (go) {
        this.ahead(w, 0, p);
        const lag = Math.hypot(p[0] - P.x, p[1] - P.z);
        const step = go * dt * (lag > 1.6 ? 0.2 : 1);
        w.s += w.forth ? step : -step;
        if (real < go * dt * 0.3) w.run = Math.max(0.35, w.run - 9 * dt); // against something: not at full speed
        w.stuck = real < go * dt * 0.3 && go > 0.3 ? w.stuck + dt : Math.max(0, w.stuck - dt * 2);
        if (w.stuck > 1.6) { w.stuck = 0; w.forth = !w.forth; w.next = -1; w.dodge = 0; }
      }
      if (go && (w.forth ? w.s >= w.line.len : w.s <= 0)) this.turn(w, T); // nobody goes round a corner while the light holds them
    }
    this.doings.tick(dt); for (const w of this.all) this.doings.wear(w, dt, you, !w.way && w.wait > 0 ? this.light(w) : null, this.crossing(w));

  }

  /** Whoever stands gets out of a post that has been put up right there since, as when a block or a place built by hand has just come. Those who walk go round it anyway. */
  private unpost(P: Person, dt: number) {
    for (const q of this.world.collision.columns(P.x, P.z, 0.2)) {
      const dx = P.x - q.x, dz = P.z - q.z, d = Math.hypot(dx, dz) || 0.01, deep = q.r + 0.16 - d; if (deep <= 0.02 || q.soft || q.y1 < P.y + 0.35 || q.y0 > P.y + 1.7) continue;
      const k = Math.min(deep, 0.7 * dt) / d; P.x += dx * k; P.z += dz * k;
    }
  }
  /** Nobody sits there any more. */
  private free(w: Walker) { if (w.spot) w.spot.who = null; if (w.spot2) w.spot2.who = null; w.spot = w.spot2 = null; }

  /** Does somebody wait already at the corner that this one comes to? */
  private queue(w: Walker) { const L = w.line, i = w.forth ? L.n - 1 : 0; for (const o of this.all) if (o !== w && o.slot && Math.abs(o.p.x - L.x[i]) < 2.6 && Math.abs(o.p.z - L.z[i]) < 2.6) return true; return false; }
  /** At a red light: everybody has a place of their own, in a loose group and not in a row. Some cannot wait, step off the curb, look, and come back. */
  private linger(w: Walker, dt: number, you: You, T: Traffic) {
    const P = w.p, L = w.line, i = w.forth ? L.n - 1 : 0, ex = L.x[i], ez = L.z[i], M = this.net.line(w.next), e = w.nextForth ? M.n - 1 : 0, l = Math.hypot(M.x[e] - ex, M.z[e] - ez) || 1, fx = (M.x[e] - ex) / l, fz = (M.z[e] - ez) / l;
    if (!w.slot) {
      const pair = !!w.mate, own = (P.phase * 61.7) % 1, own2 = (P.phase * 37.3) % 1; let best: Spot | null = null, bd = 1e9;
      for (const [back, side] of PLACES) {
        const b = back + 0.3 * (own - 0.5), s = side + 0.3 * (own2 - 0.5), x = ex - fx * b - fz * s, z = ez - fz * b + fx * s, d = Math.hypot(x - P.x, z - P.z) + 0.35 * back;
        if (d > bd || !this.vacant(w, x, z, P.y) || (pair && !this.vacant(w, x + fz * w.apart, z - fx * w.apart, P.y))) continue;
        best = { x, z, yaw: Math.atan2(-fx, -fz) + 0.9 * (own - 0.5) }; bd = d;
      }
      w.slot = best ?? { x: P.x, z: P.z, yaw: Math.atan2(-fx, -fz) }; w.early = 0;
    }
    const S = w.slot; let tx = S.x, tz = S.z;
    // Is it not time yet? Only where no car is near.
    if (!w.mate && !P.led && w.wait > 3) {
      if (!w.early && (P.phase * 83.1) % 1 < 0.22 && this.rnd() < 0.12 * dt) w.early = 0.01;
      if (w.early > 0) { w.early += dt; if (T.cars.some((c) => c.v > 0.3 && Math.abs(c.x - ex) < 13 && Math.abs(c.z - ez) < 13)) w.early = Math.max(w.early, 2.1); if (w.early < 2) { tx = ex + fx * 0.75; tz = ez + fz * 0.75; } else if (w.early > 4) w.early = -1; } // once is enough
    }
    const dx = tx - P.x, dz = tz - P.z, d = Math.hypot(dx, dz), on = d > 0.14, v = (w.run = on ? ramp(w.run, Math.min(1, 0.25 + d), dt) : 0);
    if (on) this.step(w, P.x + (dx / d) * Math.min(d, v * dt), P.z + (dz / d) * Math.min(d, v * dt), dt, you); else w.vx = w.vz = 0;
    P.mode = on ? 'walk' : 'stand'; P.speed = v; face(P, on && d > 0.45 && !w.early ? Math.atan2(-dx, -dz) : S.yaw, 4, dt);
    if (w.mate) this.beside(w, dt);
  }
  /** Is there room for one more at a place on the sidewalk? */
  private vacant(w: Walker, x: number, z: number, y: number) {
    const W = this.world, f = W.floor(x, z, y + 0.55); if (f.kind !== 'ground' || (f.cls >= 1 && f.cls <= 2) || Math.abs(f.y - y) > 0.2) return false;
    const r = W.collision.resolve(x, z, f.y, f.y + 1.7, BODY + 0.05, 0.35); if (Math.hypot(r.x - x, r.z - z) > 0.02) return false;
    for (const o of this.all) if (o !== w) { if (Math.hypot(o.p.x - x, o.p.z - z) < 0.75 || (o.slot && Math.hypot(o.slot.x - x, o.slot.z - z) < 0.75)) return false; if (o.mate && Math.hypot(o.mate.x - x, o.mate.z - z) < 0.7) return false; if (o.third && Math.hypot(o.third.x - x, o.third.z - z) < 0.7) return false; }
    return true;
  }

  /** The side on which one gets past what stands in front, 1 or -1 as for `dodge`, or 0 if there is none. */
  private past(P: Person, hx: number, hz: number) {
    const y = this.world.floor(P.x, P.z, P.y + 0.55).y;
    for (const o of [0.35, -0.35, 0.7, -0.7]) { const x = P.x + hx * 0.35 - hz * o, z = P.z + hz * 0.35 + hx * o, r = this.world.collision.resolve(x, z, y, y + 1.7, BODY, 0.35); if (Math.hypot(r.x - x, r.z - z) < 0.02) return Math.sign(o); }
    return 0;
  }

  /** Move somebody, along walls and past the player but not into them. Returns how far they got. */
  private step(w: Walker, nx: number, nz: number, dt: number, you: You) {
    const P = w.p, W = this.world;
    // Not into each other: whoever comes too close slides past, the way ahead stays free.
    if (!w.ghost) for (const o of this.all) {
      if (o === w || o.ghost || o.spot || Math.abs(o.p.x - P.x) > 2.6 || Math.abs(o.p.z - P.z) > 2.6 || Math.abs(o.p.y - P.y) > 1.5) continue;
      for (let q: Person | null = o.p, k = 0; k < 3; k++, q = k === 1 ? o.mate : o.third) { if (!q || Math.abs(q.x - P.x) > 0.8 || Math.abs(q.z - P.z) > 0.8) continue;
      const bx = P.x - q.x, bz = P.z - q.z, gap = Math.hypot(bx, bz) || 1, into = -((nx - P.x) * bx + (nz - P.z) * bz) / gap, close = 0.5 - (gap - into);
      if (close > 0) { const back = Math.min(Math.max(0, into) + (w.p.led ? 0 : 0.5) * dt, close); nx += (bx / gap) * back; nz += (bz / gap) * back; } }
    }
    // And never shove the player aside, whatever the others do: along them, not into them.
    const ax = P.x - you.x, az = P.z - you.z, away = Math.hypot(ax, az) || 1, room = you.r + BODY + 0.14, inward = -((nx - P.x) * ax + (nz - P.z) * az) / away;
    if (inward > 0 && away - inward < room && Math.abs(you.y - P.y) < 2) { const back = Math.min(inward, room - (away - inward)); nx += (ax / away) * back; nz += (az / away) * back; }
    const g = w.ghost ? P.y : W.surface(nx, nz).y; if (g > P.y + 0.45 && g < P.y + 1.5) P.y = g; // the ground has just been made, and higher than the sketch of it: nobody walks on underneath
    const s = W.floor(nx, nz, P.y + 0.55), r = w.ghost ? { x: nx, z: nz } : W.collision.resolve(nx, nz, s.y, s.y + 1.7, BODY, 0.35);
    // A wall may have pushed them back again: rather a moment on the spot than into somebody.
    if (!w.ghost) for (const o of this.all) if (o !== w && !o.ghost && !o.spot && Math.abs(o.p.x - r.x) < 0.48 && Math.abs(o.p.z - r.z) < 0.48 && Math.abs(o.p.y - P.y) < 1.5) { const a = Math.hypot(o.p.x - r.x, o.p.z - r.z); if (a < 0.48 && a < Math.hypot(o.p.x - P.x, o.p.z - P.z)) { r.x = P.x; r.z = P.z; break; } }
    if (!w.ghost && Math.abs(you.y - P.y) < 2) { const a = Math.hypot(you.x - r.x, you.z - r.z); if (a < room - 0.06 && a < Math.hypot(you.x - P.x, you.z - P.z)) { r.x = P.x; r.z = P.z; } }
    const mx = r.x - P.x, mz = r.z - P.z;
    P.x = r.x; P.z = r.z;
    // Beyond the tiles that are there the ground is only a sketch, up to a metre higher or lower: over that seam at once, far away as it is.
    if (!w.ghost && Math.abs(s.y - P.y) > 0.25 && !W.isReady(P.x, P.z, 5)) P.y = s.y;
    else if (!w.ghost || Math.abs(s.y - P.y) < 0.5) P.y += (s.y - P.y) * (1 - Math.exp(-(w.ghost && w.doing !== 'in' ? 9 : 16) * dt));
    if (dt > 0) { w.vx = mx / dt; w.vz = mz / dt; }
    return Math.hypot(mx, mz);
  }

  /** Off the sidewalk network: to a door and through it, out of one, to a bench, onto the bus. */
  private off(w: Walker, dt: number, you: You, T: Traffic) {
    const P = w.p, way = w.way!;
    if (w.doing === 'sit' && w.spot && P.mode !== 'sit' && Math.hypot(w.spot.x - you.x, w.spot.z - you.z) < 0.7) { // the player has sat down there meanwhile: back to the sidewalk
      const n = this.nearest(P.x, P.z, this.around);
      this.free(w);
      if (!n) { this.remove(w); return; }
      w.walk = n.walk; w.line = this.net.line(n.walk); w.s = n.s; w.doing = 'join'; w.since = 0; at(w.line, n.s, p); w.way = [p[0], p[1]];
      return;
    }
    if (w.doing === 'wait' || (w.doing === 'board' && w.rest > 0)) { // at the bus stop
      if (w.doing === 'board') w.rest -= dt; else P.mode = w.idle;
      w.vx = w.vz = 0;
      return;
    }
    if (!way.length) {
      if (w.doing === 'in' || w.doing === 'board') { this.remove(w); return; }
      if (w.doing === 'sit' && w.spot) {
        const S = w.spot, k = 1 - Math.exp(-6 * dt);
        w.rest -= dt; w.vx = w.vz = 0;
        if (w.mate && w.spot2) this.second(w, dt);
        if (w.rest > 0) { face(P, S.yaw, 6, dt); if (P.mode === 'sit' || Math.abs(turnBy(P.yaw, S.yaw)) < 0.12) { if (P.mode !== 'sit') w.own.sat = 0; const d = this.doings.bench(w, dt, w.rest), X = S.x - Math.sin(S.yaw) * d, Z = S.z - Math.cos(S.yaw) * d, q = P.mode === 'sit' && w.own.sat > 1 ? 1 : k; P.x += (X - P.x) * q; P.z += (Z - P.z) * q; } else P.mode = 'stand'; return; }
        P.motion = null; P.prop = null;
        const n = this.nearest(P.x, P.z, this.around);
        this.free(w); if (w.mate) { w.mate.motion = null; w.mate.prop = null; w.mate.mode = 'stand'; }
        if (!n) { this.remove(w); return; }
        w.walk = n.walk; w.line = this.net.line(n.walk); w.s = n.s; w.doing = 'join'; w.since = 0; w.ghost = true; // up and off the bench
        at(w.line, n.s, p);
        w.way = [S.x - Math.sin(S.yaw) * 0.62, S.z - Math.cos(S.yaw) * 0.62, p[0], p[1]];
        return;
      }
      w.way = null; w.ghost = false; w.next = -1; w.dodge = 0; w.stuck = 0; w.stop = null;
      return;
    }
    const dx = way[0] - P.x, dz = way[1] - P.z, d = Math.hypot(dx, dz);
    if (d < (way.length === 2 && w.doing !== 'join' ? 0.12 : 0.3)) { way.splice(0, 2); w.ghost = (w.doing === 'in' || w.doing === 'board') && way.length <= 2; if (way.length) { this.off(w, dt, you, T); return; } if (w.doing === 'join') this.step(w, P.x + (dx / d) * Math.min(w.run * dt, d), P.z + (dz / d) * Math.min(w.run * dt, d), dt, you); if (w.doing !== 'sit') this.off(w, 0, you, T); return; } // the last stride too, and on without standing still for a moment
    let go = w.pace * (w.ghost ? 0.8 : 1);
    const hx = dx / d, hz = dz / d, block = (x: number, z: number, r: number) => { const ex = x - P.x, ez = z - P.z, f = ex * hx + ez * hz; return f > 0 && f < r + 0.75 && Math.abs(ez * hx - ex * hz) < r + BODY; };
    if (Math.abs(you.y - P.y) < 2 && block(you.x, you.z, you.r)) go = 0;
    for (const o of this.all) if (o !== w && go && Math.abs(o.p.x - P.x) < 1.6 && Math.abs(o.p.z - P.z) < 1.6 && !(o.way && o.doing === 'sit') && block(o.p.x, o.p.z, BODY) && (o.way ? this.all.indexOf(o) < this.all.indexOf(w) : true)) go = 0;
    { const wry = Math.abs(turnBy(P.yaw, Math.atan2(-dx, -dz))); if (go && wry > 0.9) go *= Math.max(0.2, 1.75 - wry); } const held = !go; w.still = held ? 0.5 : Math.min(0.5, w.still); if (!held && w.still > 0) { w.still = Math.max(0, w.still - dt); go = 0; } // whoever has had to wait waits half a second
    go = w.run = ramp(w.run, go, dt); if (go < 0.05 && (held || w.still > 0)) go = w.run = 0;
    const real = go ? this.step(w, P.x + hx * Math.min(go * dt, d), P.z + hz * Math.min(go * dt, d), dt, you) : 0;
    if (!go) w.vx = w.vz = 0;
    P.mode = go ? 'walk' : 'stand'; P.speed = go || w.pace;
    face(P, Math.atan2(-dx, -dz), 7, dt);
    w.stuck = real < 0.3 * go * dt || !go ? w.stuck + dt : 0;
    if (w.stuck > (go ? 1.5 : 9)) { // something is in the way after all
      const n = this.nearest(P.x, P.z, this.around);
      this.free(w);
      w.stuck = 0; w.stop = null; w.way = null; w.ghost = false; w.next = -1;
      if (n) { w.walk = n.walk; w.line = this.net.line(n.walk); w.s = n.s;
        // Still in a front yard or on a lawn: back to the sidewalk first. If that does not work either, straight there.
        if (n.d > 1.4) { at(w.line, n.s, p); w.way = [p[0], p[1]]; w.ghost = w.doing === 'join' && w.since < 0; w.doing = 'join'; w.since = -20; } else if (w.since < 0) w.since = 0;
      }
    }
    if (w.doing === 'board' && !T.cars.some((c) => c.parked && c.errand!.stop === w.stop && c.doors > 0.3)) { w.doing = 'wait'; w.way = []; } // missed it
  }

  /** The last step or two of somebody who has decided to stop: true while they are still rolling. */
  private coast(w: Walker, dt: number, you: You) {
    if (w.run < 0.12) { w.run = 0; return false; } const P = w.p; w.run = ramp(w.run, 0, dt);
    this.step(w, P.x - Math.sin(P.yaw) * w.run * dt, P.z - Math.cos(P.yaw) * w.run * dt, dt, you); P.mode = 'walk'; P.speed = Math.max(0.5, w.run); if (w.next < 0 && this.net.wk[w.walk] === WALK) w.s += (w.forth ? 1 : -1) * w.run * dt; if (w.mate) this.beside(w, dt); return true;
  }

  /** The other one of a pair keeps to their left, or behind where it is narrow. */
  private beside(w: Walker, dt: number, now = 0) {
    const P = w.p, M = w.mate!, fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw); let k = now || 1 - Math.exp(-3.6 * dt);
    // Not as if they were screwed together: one is a little ahead, then the other. A child that nobody holds by the hand runs on a bit, waits, and is caught up with.
    let fore = 0, wide = w.apart; if (!now && !w.own.hands && P.mode === 'walk') {
      const t = w.own.clock, a = P.phase * 40, u = (t + a) % 27; fore = 0.15 * Math.sin(t * 0.37 + a); wide += 0.05 * (1 + Math.sin(t * 0.23 + 1.7 * a));
      if (w.mateScale < 0.85 && w.next < 0 && !w.way && !w.third && !this.crossing(w) && (w.forth ? w.line.len - w.s : w.s) > 7) fore += 2.1 * Math.max(0, Math.min(1, (u - 9) / 1.2, (17 - u) / 3));
    }
    let x = P.x + fz * wide + fx * fore, z = P.z - fx * wide + fz * fore;
    if (!now && (w.file -= dt) < 0.4 && P.mode === 'walk') for (const o of this.all) if (o !== w && !o.ghost && !o.spot && Math.abs(o.p.x - P.x) < 3.4 && Math.abs(o.p.z - P.z) < 3.4) for (const q of [o.p, o.mate, o.third]) if (q) {
      const dx = q.x - P.x, dz = q.z - P.z, f = dx * fx + dz * fz, left = dx * fz - dz * fx; if (f > -0.4 && f < 3 && Math.abs(left - wide) < 0.58 && (o.vx - w.vx) * fx + (o.vz - w.vz) * fz < -0.25) w.file = 1;
    }
    if (w.file > 0 && !now) { x = P.x - fx * 0.8 + fz * 0.12; z = P.z - fz * 0.8 - fx * 0.12; }
    const W = this.world, r = W.collision.resolve(x, z, P.y, P.y + 1.7, BODY, 0.35), f = W.floor(x, z, P.y + 0.55);
    if (Math.hypot(r.x - x, r.z - z) > 0.12 || (f.cls >= 1 && f.cls <= 2 && !this.crossing(w))) { x = P.x - fx * 0.85; z = P.z - fz * 0.85; } // no room: one behind the other
    if (!now && P.mode === 'walk') { const lead = Math.max(0, w.run / 3.6 - 0.2); x += fx * lead; z += fz * lead; } // abreast, though they come after
    if (!now) { // to the other side when these two turn: round them, not through them
      const a = Math.atan2(M.z - P.z, M.x - P.x), b = turnBy(a, Math.atan2(z - P.z, x - P.x));
      if (Math.abs(b) > 1.9) {
        const c = a + Math.sign(b) * 0.9, r = Math.max(0.62, Math.hypot(x - P.x, z - P.z)); x = P.x + Math.cos(c) * r; z = P.z + Math.sin(c) * r;
        // Nobody is swept aside for that: they wait until the way round is free.
        const nx = M.x + (x - M.x) * k, nz = M.z + (z - M.z) * k; for (const o of this.all) if (o !== w && !o.ghost && k && Math.abs(o.p.x - nx) < 1.2 && Math.abs(o.p.z - nz) < 1.2) for (const q of [o.p, o.mate, o.third]) if (q) { const e = Math.hypot(q.x - nx, q.z - nz); if (e < 0.47 && e < Math.hypot(q.x - M.x, q.z - M.z)) k = 0; }
      }
    }
    const ox = M.x, oz = M.z, far = Math.hypot(x - M.x, z - M.z), to = Math.atan2(M.x - x, M.z - z), wry = Math.abs(turnBy(M.yaw, to)); if (!now && far > 0.3 && wry > 0.6) k *= Math.max(0.12, 1.35 - 0.75 * wry); // round first, then on
    const most = now ? 1 : Math.min(1, ((far > 1 ? 3 : 2) * dt) / (far * k || 1)); k *= most;
    M.x += (x - M.x) * k; M.z += (z - M.z) * k; if (!now) this.off2(w, M, dt);
    if (now) M.y = P.y; else M.y += (W.floor(M.x, M.z, M.y + 0.55).y - M.y) * (1 - Math.exp(-16 * dt));
    const v = dt > 0 ? Math.hypot(M.x - ox, M.z - oz) / dt : 0;
    M.mode = P.mode === 'walk' || v > 0.35 ? 'walk' : 'stand'; M.speed = Math.max(0.7, w.pace, v > 1.8 ? v : 0) / Math.sqrt(w.mateScale);
    // They look where both are going, and only when they have to catch up or go round, where that leads them.
    { const way = v > 0.5 || (far > 0.6 && wry > 0.6) ? turnBy(P.yaw, far > 0.6 ? to : Math.atan2(ox - M.x, oz - M.z)) : 0, yaw = P.yaw + (far > 0.6 || P.mode !== 'walk' ? way : Math.max(-0.35, Math.min(0.35, way))); if (now) M.yaw = yaw; else face(M, yaw, 6, dt); }
    if (w.third) this.last(w, dt, now);
  }

  /** The third one, in the gap behind the two; where these go one behind the other, as the last. When they stop, the three stand in a round. */
  private last(w: Walker, dt: number, now = 0) {
    const P = w.p, M = w.mate!, L = w.third!, fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), W = this.world, k = now || 1 - Math.exp(-3.4 * dt), mx = (P.x + M.x) / 2, mz = (P.z + M.z) / 2, round = w.own.stop?.what === 'chat' && !w.own.stop.to;
    let x = mx - fx * 0.95, z = mz - fz * 0.95;
    if (round) { let ex = L.x - mx, ez = L.z - mz; const ax = M.x - P.x, az = M.z - P.z, al = Math.hypot(ax, az) || 1, s = (ex * -az + ez * ax) / al < 0 ? -1 : 1; ex = (-az / al) * s; ez = (ax / al) * s; x = mx + ex * 0.8; z = mz + ez * 0.8; }
    else if ((M.x - P.x) * fx + (M.z - P.z) * fz < -0.5) { x = M.x - fx * 0.9; z = M.z - fz * 0.9; }
    let dx = (x - L.x) * k, dz = (z - L.z) * k; const d = Math.hypot(dx, dz), most = now ? 1e9 : (round ? 0.8 : 2.4) * dt; if (d > most) { dx *= most / d; dz *= most / d; } else if (round && Math.hypot(x - L.x, z - L.z) < 0.15) dx = dz = 0;
    const f = W.floor(L.x + dx, L.z + dz, L.y + 0.55), r = W.collision.resolve(L.x + dx, L.z + dz, f.y, f.y + 1.7, BODY, 0.35), ox = L.x, oz = L.z; L.x = r.x; L.z = r.z; if (!now) this.off2(w, L, dt);
    if (now) L.y = P.y; else if (Math.abs(f.y - L.y) > 0.25 && !W.isReady(L.x, L.z, 5)) L.y = f.y; else L.y += (f.y - L.y) * (1 - Math.exp(-16 * dt));
    const v = dt > 0 ? Math.hypot(L.x - ox, L.z - oz) / dt : 0; L.mode = v > 0.25 || (!round && P.mode === 'walk') ? 'walk' : 'stand'; L.speed = Math.max(0.7, P.speed);
    { const yaw = v > 0.5 && !round ? Math.atan2(ox - L.x, oz - L.z) : round ? Math.atan2(L.x - mx, L.z - mz) : P.yaw; if (now) L.yaw = yaw; else face(L, yaw, 6, dt); }
  }

  /** The other one of two on a bench: to the place beside, round, and down a moment later. */
  private second(w: Walker, dt: number) {
    const M = w.mate!, S = w.spot2!, k = 1 - Math.exp(-6 * dt), fx = -Math.sin(S.yaw), fz = -Math.cos(S.yaw), dx = S.x + fx * 0.62 - M.x, dz = S.z + fz * 0.62 - M.z, d = Math.hypot(dx, dz);
    if (M.mode !== 'sit' && d > 0.12) { const v = Math.min(d, 1.1 * dt); M.x += (dx / d) * v; M.z += (dz / d) * v; M.mode = 'walk'; M.speed = 1.1; if (d > 0.35) M.yaw += turnBy(M.yaw, Math.atan2(-dx, -dz)) * k; else M.yaw += turnBy(M.yaw, S.yaw) * k; w.own.sat2 = -1; return; }
    M.yaw += turnBy(M.yaw, S.yaw) * k; if (M.mode !== 'sit' && Math.abs(turnBy(M.yaw, S.yaw)) > 0.12) { M.mode = 'stand'; return; }
    if (M.mode !== 'sit') w.own.sat2 = 0; const f = this.doings.bench2(w, dt, w.rest + 0.25), q = w.own.sat2 > 1 ? 1 : k; M.x += (S.x + fx * f - M.x) * q; M.z += (S.z + fz * f - M.z) * q;
  }

  private you: You = { x: 0, y: -99, z: 0, r: 0 };
  /** Whoever goes along with somebody keeps out of the others as well, and of the player. */
  private off2(w: Walker, M: Person, dt: number) {
    { const Y = this.you, dx = M.x - Y.x, dz = M.z - Y.z, d = Math.hypot(dx, dz) || 0.01, deep = Y.r + BODY + 0.12 - d; if (deep > 0 && Math.abs(Y.y - M.y) < 2) { const x = M.x + (dx / d) * deep, z = M.z + (dz / d) * deep, r = this.world.collision.resolve(x, z, M.y, M.y + 1.7, BODY, 0.35); if (Math.hypot(r.x - x, r.z - z) < 0.02) { M.x = x; M.z = z; } } }
    // Nor into their own people: where it gets narrow one falls in behind the other, and then goes round the third and not through them.
    for (const q of [w.p, w.mate, w.third]) if (q && q !== M) {
      const dx = M.x - q.x, dz = M.z - q.z, d = Math.hypot(dx, dz) || 0.01, deep = Math.min(0.5, w.apart - 0.04) - d; if (deep <= 0) continue;
      const go = Math.min(deep, 2.6 * dt), side = d < 0.05 ? 1 : 0, x = M.x + (dx / d) * go + side * Math.cos(w.p.yaw) * go, z = M.z + (dz / d) * go - side * Math.sin(w.p.yaw) * go, r = this.world.collision.resolve(x, z, M.y, M.y + 1.7, BODY, 0.35); if (Math.hypot(r.x - x, r.z - z) < 0.02) { M.x = x; M.z = z; }
    }
    for (const o of this.all) {
      if (o === w || o.ghost || o.spot || Math.abs(o.p.x - M.x) > 2.6 || Math.abs(o.p.z - M.z) > 2.6 || Math.abs(o.p.y - M.y) > 1.5) continue;
      for (let q: Person | null = o.p, k = 0; k < 3; k++, q = k === 1 ? o.mate : o.third) {
        if (!q) continue; const dx = M.x - q.x, dz = M.z - q.z, d = Math.hypot(dx, dz) || 0.01, deep = 0.52 - d; if (deep <= 0) continue;
        const go = Math.min(deep, 3.2 * dt), x = M.x + (dx / d) * go, z = M.z + (dz / d) * go, r = this.world.collision.resolve(x, z, M.y, M.y + 1.7, BODY, 0.35); if (Math.hypot(r.x - x, r.z - z) < 0.02) { M.x = x; M.z = z; }
      }
    }
  }

  /** Two who have stopped to talk: a step apart, and turned to each other. */
  private facing(w: Walker, dt: number) {
    const P = w.p, M = w.mate!, dx = M.x - P.x, dz = M.z - P.z, d = Math.hypot(dx, dz) || 1, W = this.world;
    if (d < 0.92) { const v = 0.5 * dt, x = M.x + (dx / d) * v, z = M.z + (dz / d) * v, f = W.floor(x, z, M.y + 0.55), r = W.collision.resolve(x, z, f.y, f.y + 1.7, BODY, 0.35); if (Math.hypot(r.x - x, r.z - z) < 0.01 && Math.abs(f.y - M.y) < 0.1) { M.x = x; M.z = z; M.y = f.y; } }
    M.mode = 'stand'; M.yaw += Math.max(-2.6 * dt, Math.min(2.6 * dt, turnBy(M.yaw, Math.atan2(dx, dz)) * (1 - Math.exp(-5 * dt))));
    if (w.third) this.last(w, dt);
  }

  private turn(w: Walker, T: Traffic) {
    if (w.next < 0) this.choose(w);
    if (this.net.wk[w.next] !== WALK && w.next !== w.walk && !this.mayCross(w, T)) { w.s = w.forth ? w.line.len - 0.05 : 0.05; return; } // chosen only now, and the light has not been asked yet
    const over = w.forth ? w.s - w.line.len : -w.s;
    w.walk = w.next; w.forth = w.nextForth; w.line = this.net.line(w.walk);
    w.s = w.forth ? over : w.line.len - over;
    w.next = -1; w.wait = 0;
  }

  /** Size by distance from the player, then off to the graphics card. */
  draw(cam: { x: number; y: number; z: number }, you: You) {
    for (const w of this.all) { const k = Math.max(0.01, Math.min(1, (FAR - Math.hypot(w.p.x - you.x, w.p.z - you.z)) / SHRINK)); w.p.scale = w.scale * k; if (w.mate) w.mate.scale = w.mateScale * k; if (w.third) w.third.scale = w.thirdScale * k; }
    this.people.update(cam);
  }
}

