import { folk, People, WEAR, type Mode, type Person } from '../../render/people';
import type { Prism } from '../../world/collision';
import type { World } from '../../world/world';
import { P as PROP } from '../../world/build/props';
import { at, CROSS, CROSS_LIT, redLeft, WALK, type BusStop, type Net, type Path } from './net';
import type { Car, Traffic } from './traffic';
import { KEPT, shutIn, type Shut } from './closed';

/** People on foot live within FAR metres and shrink out of sight over the last few. */
export const FAR = 158;
const SHRINK = 14, BODY = 0.26;

/** What someone does who has left the sidewalk network: walks to a door and goes in, comes out of one, sits, waits for a bus, gets on. */
type Errand = 'in' | 'join' | 'sit' | 'wait' | 'board';

export interface Walker {
  p: Person; scale: number;
  /** The walk they are on, whether from its first corner to its second, its line and how far along they are. */
  walk: number; forth: boolean; line: Path; s: number;
  pace: number;
  /** What comes after the next corner, once that is decided. */
  next: number; nextForth: boolean;
  /** How far they keep to the right, and how much more to get around someone. */
  keep: number; dodge: number;
  /** Seconds spent waiting at a kerb, seconds left of a wave, and seconds without getting anywhere. */
  wait: number; wave: number; stuck: number; /** Seconds before a car that stands on the crossing. */ barred: number;
  vx: number; vz: number;
  /** Someone who walks beside them, on their left. */
  mate: Person | null; mateScale: number; apart: number;
  /** Off the network: places still to pass, what they do there, seconds left of that, whether they pass through a door right now, and
   *  the bench or the bus stop. */
  way: number[] | null; doing: Errand; rest: number; ghost: boolean; spot: Seat | null; stop: BusStop | null; idle: Mode;
  /** Seconds since the last visit to anything. */
  since: number;
  /** What the player bumps into. */
  box?: Prism;
}
/** One place on a bench: x, z, height of the ground, the way one looks, and who sits there. */
interface Seat { x: number; z: number; y: number; yaw: number; who: Walker | null }
interface Door { x: number; z: number; ox: number; oz: number; out: number }

/** Someone in the way: the player. */
export interface You { x: number; y: number; z: number; r: number }

const p: [number, number] = [0, 0], q: [number, number] = [0, 0];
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
  mild = true; open = true; riders = 1;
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

  constructor(private net: Net, private world: World, private rnd: () => number) {}

  /** Does someone at the end of a walk have a crossing in front of them that they may not use yet? */
  private mayCross(w: Walker, T: Traffic) {
    const N = this.net, k = N.wk[w.next], L = N.line(w.next), time = T.time, need = L.len / w.pace;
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

  private make(x: number, y: number, z: number, walk: number, forth: boolean, line: Path, s: number): Walker {
    const scale = 0.94 + 0.12 * this.rnd(), pace = 1.15 + 0.4 * this.rnd();
    const w: Walker = { p: this.people.add({ x, y, z, mode: 'walk', speed: pace, scale, folk: folk(this.rnd, { cold: this.cold }) }), scale, walk, forth, line, s, pace, next: -1, nextForth: true, keep: 0.12 + 0.3 * this.rnd(), dodge: 0, wait: 0, wave: 0, barred: 0, stuck: 0, vx: 0, vz: 0,
      mate: null, mateScale: 1, apart: 0, way: null, doing: 'join', rest: 0, ghost: false, spot: null, stop: null, idle: 'stand', since: 20 * this.rnd() };
    this.all.push(w);
    return w;
  }
  /** Somebody who goes the same way: a friend, or a child with a grown-up. */
  private pair(w: Walker) {
    const child = this.rnd() < 0.3, P = w.p;
    w.mateScale = child ? 0.62 + 0.16 * this.rnd() : 0.94 + 0.12 * this.rnd();
    if (child) w.pace = Math.min(w.pace, 1.15);
    w.apart = child ? 0.52 : 0.64;
    w.mate = this.people.add({ x: P.x, y: P.y, z: P.z, mode: 'walk', speed: w.pace, scale: w.mateScale, folk: folk(this.rnd, { cold: this.cold }) });
    if (child) w.mate.folk.wear &= ~(WEAR.bag | WEAR.skirt);
    this.beside(w, 0, 1);
  }

  add(walk: number, s: number, forth: boolean): Walker | null {
    const N = this.net, line = N.line(walk), W = this.world;
    at(line, s, p);
    for (const o of this.all) if (Math.hypot(o.p.x - p[0], o.p.z - p[1]) < 4) return null;
    const y = W.surface(p[0], p[1]).y;
    if (W.floor(p[0], p[1], y + 8).y > y + 0.6) return null; // below a bridge, or in a hole that is covered
    const w = this.make(p[0], y, p[1], walk, forth, line, s);
    this.ahead(w, 0.8, q);
    w.p.yaw = Math.atan2(p[0] - q[0], p[1] - q[1]);
    if (this.rnd() < 0.2) this.pair(w);
    return w;
  }
  remove(w: Walker) { this.people.remove(w.p); if (w.mate) this.people.remove(w.mate); if (w.spot) w.spot.who = null; const i = this.all.indexOf(w); if (i >= 0) this.all.splice(i, 1); }
  clear() { for (const w of this.all) { this.people.remove(w.p); if (w.mate) this.people.remove(w.mate); } this.all.length = 0; this.served.clear(); for (const s of this.seats) s.who = null; }
  /** Those who are out for a walk, without the ones who sit and wait. */
  get strolling() { let n = 0; for (const w of this.all) if (!w.stop && !(w.way && w.doing === 'sit')) n++; return n; }

  // -------------------------------------------------------- doors, benches --
  /** Look up what there is around the player: front doors and benches. Those who sit stay where they are. */
  survey(x: number, z: number) {
    const old = this.seats;
    this.seats = []; this.doors = [];
    for (const c of this.world.chunks.values()) {
      if (x < c.x0 - FAR || x > c.x0 + 256 + FAR || z < c.z0 - FAR || z > c.z0 + 256 + FAR) continue;
      const D = c.doors, a = c.raw, k = 256 / 65535;
      for (let i = 0; i < D.length; i += 4) { const X = c.x0 + D[i], Z = c.z0 + D[i + 1]; if (Math.hypot(X - x, Z - z) < FAR) this.doors.push({ x: X, z: Z, ox: Math.cos(D[i + 2]), oz: -Math.sin(D[i + 2]), out: D[i + 3] }); }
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
      if (N.wk[w] !== WALK) continue;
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
    const L = this.net.line(n.walk), y0 = this.world.floor(fx, fz, this.world.surface(fx, fz).y + 1).y;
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
    if (Math.hypot(P.x - you.x, P.z - you.z) < 9 || w.mate || P.led) return; // no errands with a companion, or with a dog on a leash
    if (this.mild && this.rnd() < 0.5) for (const s of this.seats) {
      if (s.who || Math.hypot(s.x - P.x, s.z - P.z) > 5 || Math.hypot(s.x - you.x, s.z - you.z) < 0.7) continue;
      const fx = s.x - Math.sin(s.yaw) * 0.62, fz = s.z - Math.cos(s.yaw) * 0.62;
      if (!this.clear2(P.x, P.z, fx, fz, P.y)) continue;
      s.who = w; w.spot = s; w.way = [fx, fz]; w.doing = 'sit'; w.rest = 25 + 60 * this.rnd(); w.since = 0;
      return;
    }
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
        if (this.all.some((o) => Math.hypot(o.p.x - px, o.p.z - pz) < 0.7) || (!far(px, pz) && Math.hypot(px - x, pz - z) < 60)) continue;
        const y = this.world.floor(px, pz, this.world.surface(px, pz).y + 1).y, r = this.world.collision.resolve(px, pz, y, y + 1.7, BODY, 0.35);
        if (Math.hypot(r.x - px, r.z - pz) > 0.4) continue;
        const near = this.nearest(px, pz, this.around);
        if (!near) continue;
        const w = this.make(r.x, y, r.z, near.walk, this.rnd() < 0.5, this.net.line(near.walk), near.s), m = this.rnd();
        w.stop = b; w.way = []; w.doing = 'wait'; w.idle = m < 0.35 ? 'phone' : m < 0.5 ? 'lean' : 'stand';
        w.p.mode = w.idle; w.p.yaw = Math.atan2(rx, rz) + (this.rnd() - 0.5) * 1.6;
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

  /** Someone near returns a wave. */
  greet(x: number, z: number) {
    let best: Walker | null = null, bd = 9;
    for (const w of this.all) { const d = Math.hypot(w.p.x - x, w.p.z - z); if (d < bd && !this.crossing(w) && !w.way) { bd = d; best = w; } }
    if (best && this.rnd() < 0.8) best.wave = 2.9;
  }
  crossing(w: Walker) { return !w.way && this.net.wk[w.walk] !== WALK; }

  update(dt: number, you: You, T: Traffic) {
    const N = this.net;
    for (const c of T.cars) if (c.kind === 4 && c.parked && c.errand!.stop && c.doors > 0.5) this.ride(c, T.time);
    for (const w of [...this.all]) {
      const P = w.p;
      w.since += dt;
      if (w.way) { this.off(w, dt, you, T); if (w.mate) this.beside(w, dt); continue; }
      let go = w.pace;
      if (w.wave > 0) { // stop, turn, wave, walk on
        w.wave -= dt;
        P.yaw += turnBy(P.yaw, Math.atan2(P.x - you.x, P.z - you.z)) * (1 - Math.exp(-6 * dt));
        P.mode = w.wave < 2.45 && w.wave > 0.25 ? 'wave' : 'stand';
        w.vx = w.vz = 0;
        if (w.mate) this.beside(w, dt);
        continue;
      }
      if (w.since > 14 && N.wk[w.walk] === WALK && w.next < 0 && this.rnd() < 0.16 * dt) { this.stray(w, you); if (w.way) continue; }
      const left = w.forth ? w.line.len - w.s : w.s;
      if (w.next < 0 && left < 3) this.choose(w);
      // At a kerb: wait for the light and for gaps.
      if (w.next >= 0 && N.wk[w.next] !== WALK && N.wk[w.next] !== N.wk[w.walk] && left < (this.crossing(w) ? 0.12 : 0.7)) {
        if (!this.mayCross(w, T)) {
          go = 0;
          w.wait += dt;
          const M = N.line(w.next), e = w.nextForth ? M.n - 1 : 0;
          P.yaw += turnBy(P.yaw, Math.atan2(P.x - M.x[e], P.z - M.z[e])) * (1 - Math.exp(-5 * dt));
          if (w.wait > 58) { w.next = -1; w.wait = 0; w.forth = !w.forth; } // a whole round of the lights and no chance to cross: another way, then
        } else w.wait = 0;
      }
      // Around the player and the others, by stepping sideways early enough.
      this.ahead(w, 1, q);
      let hx = q[0] - P.x, hz = q[1] - P.z;
      const hl = Math.hypot(hx, hz) || 1;
      hx /= hl; hz /= hl;
      let side = 0;
      const wide = w.mate ? w.apart : 0; // two abreast need more room on their left
      const mind = (x: number, z: number, r: number, reach: number) => {
        const dx = x - P.x, dz = z - P.z, f = dx * hx + dz * hz, l = dz * hx - dx * hz, clear = r + BODY + 0.16 + (l < 0 ? wide : 0);
        if (f < -0.35 || f > reach || Math.abs(l) > clear) return;
        side += (l > 0.02 ? -1 : 1) * (clear - Math.abs(l));
        if (f < r + BODY + 0.1 && Math.abs(l) < r + BODY) go = Math.min(go, f > 0.05 ? 0 : go);
      };
      if (Math.abs(you.y - P.y) < 2) mind(you.x, you.z, you.r, 2.8 + you.r);
      for (const o of this.all) if (o !== w && Math.abs(o.p.x - P.x) < 2.8 && Math.abs(o.p.z - P.z) < 2.8) { mind(o.p.x, o.p.z, BODY, 2); if (o.mate) mind(o.mate.x, o.mate.z, BODY, 2); }
      for (const o of this.posts) if (Math.abs(o.x - P.x) < 2.8 && Math.abs(o.z - P.z) < 2.8) mind(o.x, o.z, BODY + 0.1, 2.4);
      for (const l of this.guests) for (const o of l) if (Math.abs(o.x - P.x) < 4 && Math.abs(o.z - P.z) < 4 && Math.abs(o.y - P.y) < 2) mind(o.x, o.z, BODY + 0.15, 3);
      if (go && this.crossing(w)) for (const c of T.cars) { // a car that stands on the crossing
        const dx = c.x - P.x, dz = c.z - P.z;
        if (dx * dx + dz * dz > 80 || Math.abs(c.y - P.y) > 3) continue;
        const fx = P.x + hx * 0.7 - c.x, fz = P.z + hz * 0.7 - c.z;
        if (Math.abs(fx * c.hx + fz * c.hz) < c.len / 2 + 0.25 && Math.abs(fz * c.hx - fx * c.hz) < c.hw + 0.25) { go = 0; w.barred += dt; }
      }
      // The car may be waiting for them just as well. Somebody has to give in, and it is easier on foot.
      if (go) w.barred = Math.max(0, w.barred - dt); else if (w.barred > 5) { w.barred = 0; w.forth = !w.forth; w.next = -1; }
      if (w.stuck > 0.15 && !w.ghost) side += this.past(P, hx, hz); // against the end of a wall: a step to the side
      w.dodge += (Math.max(-0.95, Math.min(0.95, side * 1.25)) - w.dodge) * (1 - Math.exp(-(side ? 5 : 1.6) * dt));
      // Follow the line with the eyes a step ahead, so corners come out round.
      const off = w.keep + w.dodge + wide * 0.4, tx = q[0] - hz * off - P.x, tz = q[1] + hx * off - P.z, tl = Math.hypot(tx, tz) || 1;
      let nx = P.x, nz = P.z;
      if (go) { nx += (tx / tl) * go * dt; nz += (tz / tl) * go * dt; } else if (Math.abs(w.dodge) > 0.08 && side) { nx += -hz * Math.sign(w.dodge) * 0.9 * dt; nz += hx * Math.sign(w.dodge) * 0.9 * dt; }
      const real = this.step(w, nx, nz, dt, you), moving = go > 0 || real > 0.3 * dt;
      P.mode = moving ? 'walk' : 'stand'; P.speed = w.pace;
      if (moving) P.yaw += turnBy(P.yaw, Math.atan2(-tx, -tz)) * (1 - Math.exp(-7 * dt));
      if (w.mate) this.beside(w, dt);
      // Progress along the line is what they covered in its direction.
      if (go) {
        this.ahead(w, 0, p);
        const lag = Math.hypot(p[0] - P.x, p[1] - P.z);
        const step = go * dt * (lag > 1.6 ? 0.2 : 1);
        w.s += w.forth ? step : -step;
        w.stuck = real < go * dt * 0.3 ? w.stuck + dt : Math.max(0, w.stuck - dt * 2);
        if (w.stuck > 1.6) { w.stuck = 0; w.forth = !w.forth; w.next = -1; w.dodge = 0; }
      }
      if (w.forth ? w.s >= w.line.len : w.s <= 0) this.turn(w);
    }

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
    // Never shove the player aside: along him, not into him.
    const ax = P.x - you.x, az = P.z - you.z, away = Math.hypot(ax, az) || 1, room = you.r + BODY + 0.14, inward = -((nx - P.x) * ax + (nz - P.z) * az) / away;
    if (inward > 0 && away - inward < room && Math.abs(you.y - P.y) < 2) { const back = Math.min(inward, room - (away - inward)); nx += (ax / away) * back; nz += (az / away) * back; }
    const s = W.floor(nx, nz, P.y + 0.55), r = w.ghost ? { x: nx, z: nz } : W.collision.resolve(nx, nz, s.y, s.y + 1.7, BODY, 0.35), mx = r.x - P.x, mz = r.z - P.z;
    P.x = r.x; P.z = r.z;
    if (!w.ghost || Math.abs(s.y - P.y) < 0.5) P.y += (s.y - P.y) * (1 - Math.exp(-(w.ghost && w.doing !== 'in' ? 9 : 16) * dt));
    if (dt > 0) { w.vx = mx / dt; w.vz = mz / dt; }
    return Math.hypot(mx, mz);
  }

  /** Off the sidewalk network: to a door and through it, out of one, to a bench, onto the bus. */
  private off(w: Walker, dt: number, you: You, T: Traffic) {
    const P = w.p, way = w.way!;
    if (w.doing === 'sit' && w.spot && P.mode !== 'sit' && Math.hypot(w.spot.x - you.x, w.spot.z - you.z) < 0.7) { // the player has sat down there meanwhile: back to the sidewalk
      const n = this.nearest(P.x, P.z, this.around);
      w.spot.who = null; w.spot = null;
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
        if (w.rest > 0) { P.yaw += turnBy(P.yaw, S.yaw) * k; if (Math.abs(turnBy(P.yaw, S.yaw)) < 0.25) { P.x += (S.x - P.x) * k; P.z += (S.z - P.z) * k; P.mode = 'sit'; P.seat = 0.44 / w.scale; } else P.mode = 'stand'; return; }
        const n = this.nearest(P.x, P.z, this.around);
        S.who = null; w.spot = null;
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
    if (d < (way.length === 2 && w.doing !== 'join' ? 0.12 : 0.3)) { way.splice(0, 2); w.ghost = (w.doing === 'in' || w.doing === 'board') && way.length <= 2; return; }
    let go = w.pace * (w.ghost ? 0.8 : 1);
    const hx = dx / d, hz = dz / d, block = (x: number, z: number, r: number) => { const ex = x - P.x, ez = z - P.z, f = ex * hx + ez * hz; return f > 0 && f < r + 0.75 && Math.abs(ez * hx - ex * hz) < r + BODY; };
    if (Math.abs(you.y - P.y) < 2 && block(you.x, you.z, you.r)) go = 0;
    for (const o of this.all) if (o !== w && go && Math.abs(o.p.x - P.x) < 1.6 && Math.abs(o.p.z - P.z) < 1.6 && !(o.way && o.doing === 'sit') && block(o.p.x, o.p.z, BODY) && (o.way ? this.all.indexOf(o) < this.all.indexOf(w) : true)) go = 0;
    const real = go ? this.step(w, P.x + hx * Math.min(go * dt, d), P.z + hz * Math.min(go * dt, d), dt, you) : 0;
    if (!go) w.vx = w.vz = 0;
    P.mode = go ? 'walk' : 'stand'; P.speed = w.pace;
    P.yaw += turnBy(P.yaw, Math.atan2(-dx, -dz)) * (1 - Math.exp(-7 * dt));
    w.stuck = real < 0.3 * w.pace * dt ? w.stuck + dt : 0;
    if (w.stuck > (go ? 1.5 : 9)) { // something is in the way after all
      const n = this.nearest(P.x, P.z, this.around);
      if (w.spot) { w.spot.who = null; w.spot = null; }
      w.stuck = 0; w.stop = null; w.way = null; w.ghost = false; w.next = -1;
      if (n) { w.walk = n.walk; w.line = this.net.line(n.walk); w.s = n.s; }
    }
    if (w.doing === 'board' && !T.cars.some((c) => c.parked && c.errand!.stop === w.stop && c.doors > 0.3)) { w.doing = 'wait'; w.way = []; } // missed it
  }

  /** The other one of a pair keeps to their left, or behind where it is narrow. */
  private beside(w: Walker, dt: number, now = 0) {
    const P = w.p, M = w.mate!, fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), k = now || 1 - Math.exp(-5 * dt);
    let x = P.x + fz * w.apart, z = P.z - fx * w.apart;
    const W = this.world, r = W.collision.resolve(x, z, P.y, P.y + 1.7, BODY, 0.35), f = W.floor(x, z, P.y + 0.55);
    if (Math.hypot(r.x - x, r.z - z) > 0.12 || (f.cls >= 1 && f.cls <= 2 && !this.crossing(w))) { x = P.x - fx * 0.85; z = P.z - fz * 0.85; } // no room: one behind the other
    const ox = M.x, oz = M.z;
    M.x += (x - M.x) * k; M.z += (z - M.z) * k;
    if (now) M.y = P.y; else M.y += (W.floor(M.x, M.z, M.y + 0.55).y - M.y) * (1 - Math.exp(-16 * dt));
    const v = dt > 0 ? Math.hypot(M.x - ox, M.z - oz) / dt : 0;
    M.mode = P.mode === 'walk' || v > 0.35 ? 'walk' : 'stand'; M.speed = Math.max(0.7, w.pace) / Math.sqrt(w.mateScale);
    M.yaw += turnBy(M.yaw, v > 0.5 ? Math.atan2(ox - M.x, oz - M.z) : P.yaw) * (now || 1 - Math.exp(-6 * dt));
    M.look = P.mode === 'stand' ? { x: P.x, y: P.y + 1.6 * P.scale, z: P.z } : null;
  }

  private turn(w: Walker) {
    if (w.next < 0) this.choose(w);
    const over = w.forth ? w.s - w.line.len : -w.s;
    w.walk = w.next; w.forth = w.nextForth; w.line = this.net.line(w.walk);
    w.s = w.forth ? over : w.line.len - over;
    w.next = -1; w.wait = 0;
  }

  /** Size by distance from the player, then off to the graphics card. */
  draw(cam: { x: number; y: number; z: number }, you: You) {
    for (const w of this.all) { const k = Math.max(0.01, Math.min(1, (FAR - Math.hypot(w.p.x - you.x, w.p.z - you.z)) / SHRINK)); w.p.scale = w.scale * k; if (w.mate) w.mate.scale = w.mateScale * k; }
    this.people.update(cam);
  }
}

