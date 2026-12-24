import { folk, People, type Person } from '../../render/people';
import type { Prism } from '../../world/collision';
import type { World } from '../../world/world';
import { at, CROSS, CROSS_EW, CROSS_NS, EW, greenLeft, NS, WALK, type Net, type Path } from './net';
import { shutIn, type Shut } from './closed';
import type { Traffic } from './traffic';

/** People on foot live within FAR metres and shrink out of sight over the last few. */
export const FAR = 158;
const SHRINK = 14, BODY = 0.26;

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
  wait: number; wave: number; stuck: number;
  vx: number; vz: number;
  /** What the player bumps into. */
  box?: Prism;
}

/** Someone in the way: the player. */
export interface You { x: number; y: number; z: number; r: number }

const p: [number, number] = [0, 0], q: [number, number] = [0, 0];
const turnBy = (from: number, to: number) => { let d = (to - from) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2; return d; };

/** A few people who walk the sidewalks, wait for the light, cross at corners and step around whoever is in the way. */
/** Others whom walkers go round: animals and things that stand on a walk for a while. Whoever puts something in takes it out again. */
export const IN_THE_WAY: { x: number; z: number }[] = [];

export class Walkers {
  readonly people = new People(28, FAR + 6, FAR + 6); // so few that all of them can have hands and faces: one mesh
  readonly all: Walker[] = [];
  /** They wear coats. */
  cold = false;
  /** People who stand about: locals to walk around. */
  posts: { x: number; z: number }[] = [];
  /** Nobody strolls through here for now. */
  shut: Shut | null = null;
  /** Does a walk lead through the closed piece? */
  barred(walk: number) { const b = this.shut; if (!b) return false; const L = this.net.line(walk); for (let s = 0; s < L.len + 2; s += 2) if (shutIn(b, ...at(L, Math.min(s, L.len), q))) return true; return false; }

  constructor(private net: Net, private world: World, private rnd: () => number) {}

  /** Does someone at the end of a walk have a crossing in front of them that they may not use yet? */
  private mayCross(w: Walker, T: Traffic) {
    const N = this.net, k = N.wk[w.next], L = N.line(w.next), time = T.time, need = L.len / w.pace;
    if (k === CROSS_NS || k === CROSS_EW) { const green = greenLeft(time, k === CROSS_NS ? NS : EW); if (green <= 0 || green + 2.5 < need) return false; } // yellow is still fine for the last steps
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

  add(walk: number, s: number, forth: boolean): Walker | null {
    const N = this.net, line = N.line(walk), W = this.world;
    at(line, s, p);
    for (const o of this.all) if (Math.hypot(o.p.x - p[0], o.p.z - p[1]) < 4) return null;
    const y = W.surface(p[0], p[1]).y;
    if (W.floor(p[0], p[1], y + 8).y > y + 0.6) return null; // below a bridge, or in a hole that is covered
    const scale = 0.94 + 0.12 * this.rnd(), f = folk(this.rnd, { cold: this.cold }), pace = 1.15 + 0.4 * this.rnd();
    const w: Walker = { p: this.people.add({ x: p[0], y, z: p[1], mode: 'walk', speed: pace, scale, folk: f }), scale, walk, forth, line, s, pace, next: -1, nextForth: true, keep: 0.12 + 0.3 * this.rnd(), dodge: 0, wait: 0, wave: 0, stuck: 0, vx: 0, vz: 0 };
    this.ahead(w, 0.8, q);
    w.p.yaw = Math.atan2(p[0] - q[0], p[1] - q[1]);
    this.all.push(w);
    return w;
  }
  remove(w: Walker) { this.people.remove(w.p); const i = this.all.indexOf(w); if (i >= 0) this.all.splice(i, 1); }
  clear() { for (const w of this.all) this.people.remove(w.p); this.all.length = 0; }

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
    for (const w of this.all) { const d = Math.hypot(w.p.x - x, w.p.z - z); if (d < bd && !this.crossing(w)) { bd = d; best = w; } }
    if (best && this.rnd() < 0.8) best.wave = 2.9;
  }
  crossing(w: Walker) { return this.net.wk[w.walk] !== WALK; }

  update(dt: number, you: You, T: Traffic) {
    const N = this.net, W = this.world;
    for (const w of this.all) {
      const P = w.p;
      let go = w.pace;
      if (w.wave > 0) { // stop, turn, wave, walk on
        w.wave -= dt;
        P.yaw += turnBy(P.yaw, Math.atan2(P.x - you.x, P.z - you.z)) * (1 - Math.exp(-6 * dt));
        P.mode = w.wave < 2.45 && w.wave > 0.25 ? 'wave' : 'stand';
        w.vx = w.vz = 0;
        continue;
      }
      const left = w.forth ? w.line.len - w.s : w.s;
      if (w.next < 0 && left < 3) this.choose(w);
      // At a kerb: wait for the light and for gaps.
      if (w.next >= 0 && N.wk[w.next] !== WALK && N.wk[w.next] !== N.wk[w.walk] && left < (this.crossing(w) ? 0.12 : 0.7)) {
        if (!this.mayCross(w, T)) {
          go = 0;
          w.wait += dt;
          const M = N.line(w.next), e = w.nextForth ? M.n - 1 : 0;
          P.yaw += turnBy(P.yaw, Math.atan2(P.x - M.x[e], P.z - M.z[e])) * (1 - Math.exp(-5 * dt));
          if (w.wait > 60) { w.next = -1; this.choose(w); w.wait = 0; }
        } else w.wait = 0;
      }
      // Around the player and the others, by stepping sideways early enough.
      this.ahead(w, 1, q);
      let hx = q[0] - P.x, hz = q[1] - P.z;
      const hl = Math.hypot(hx, hz) || 1;
      hx /= hl; hz /= hl;
      let side = 0;
      const mind = (x: number, z: number, r: number, reach: number) => {
        const dx = x - P.x, dz = z - P.z, f = dx * hx + dz * hz, l = dz * hx - dx * hz, clear = r + BODY + 0.16;
        if (f < -0.35 || f > reach || Math.abs(l) > clear) return;
        side += (l > 0.02 ? -1 : 1) * (clear - Math.abs(l));
        if (f < r + BODY + 0.1 && Math.abs(l) < r + BODY) go = Math.min(go, f > 0.05 ? 0 : go);
      };
      if (Math.abs(you.y - P.y) < 2) mind(you.x, you.z, you.r, 2.8 + you.r);
      for (const o of this.all) if (o !== w && Math.abs(o.p.x - P.x) < 2.4 && Math.abs(o.p.z - P.z) < 2.4) mind(o.p.x, o.p.z, BODY, 2);
      for (const o of this.posts) if (Math.abs(o.x - P.x) < 2.8 && Math.abs(o.z - P.z) < 2.8) mind(o.x, o.z, BODY + 0.1, 2.4);
      if (go && this.crossing(w)) for (const c of T.cars) { // a car that stands on the crossing
        const dx = c.x - P.x, dz = c.z - P.z;
        if (dx * dx + dz * dz > 80 || Math.abs(c.y - P.y) > 3) continue;
        const fx = P.x + hx * 0.7 - c.x, fz = P.z + hz * 0.7 - c.z;
        if (Math.abs(fx * c.hx + fz * c.hz) < c.len / 2 + 0.25 && Math.abs(fz * c.hx - fx * c.hz) < c.hw + 0.25) go = 0;
      }
      w.dodge += (Math.max(-0.95, Math.min(0.95, side * 1.25)) - w.dodge) * (1 - Math.exp(-(side ? 5 : 1.6) * dt));
      // Follow the line with the eyes a step ahead, so corners come out round.
      const off = w.keep + w.dodge, tx = q[0] - hz * off - P.x, tz = q[1] + hx * off - P.z, tl = Math.hypot(tx, tz) || 1;
      let nx = P.x, nz = P.z;
      if (go) { nx += (tx / tl) * go * dt; nz += (tz / tl) * go * dt; } else if (Math.abs(w.dodge) > 0.08 && side) { nx += -hz * Math.sign(w.dodge) * 0.9 * dt; nz += hx * Math.sign(w.dodge) * 0.9 * dt; }
      // Never shove the player aside: along him, not into him.
      const ax = P.x - you.x, az = P.z - you.z, away = Math.hypot(ax, az) || 1, room = you.r + BODY + 0.14, inward = -((nx - P.x) * ax + (nz - P.z) * az) / away;
      if (inward > 0 && away - inward < room && Math.abs(you.y - P.y) < 2) { const back = Math.min(inward, room - (away - inward)); nx += (ax / away) * back; nz += (az / away) * back; }
      const s = W.floor(nx, nz, P.y + 0.55), r = W.collision.resolve(nx, nz, s.y, s.y + 1.7, BODY, 0.35);
      const mx = r.x - P.x, mz = r.z - P.z, real = Math.hypot(mx, mz);
      P.x = r.x; P.z = r.z;
      P.y += (s.y - P.y) * (1 - Math.exp(-16 * dt));
      if (dt > 0) { w.vx = mx / dt; w.vz = mz / dt; }
      const moving = go > 0 || real > 0.3 * dt;
      P.mode = moving ? 'walk' : 'stand';
      if (moving) P.yaw += turnBy(P.yaw, Math.atan2(-tx, -tz)) * (1 - Math.exp(-7 * dt));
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

  private turn(w: Walker) {
    if (w.next < 0) this.choose(w);
    const over = w.forth ? w.s - w.line.len : -w.s;
    w.walk = w.next; w.forth = w.nextForth; w.line = this.net.line(w.walk);
    w.s = w.forth ? over : w.line.len - over;
    w.next = -1; w.wait = 0;
  }

  /** Size by distance from the player, then off to the graphics card. */
  draw(cam: { x: number; y: number; z: number }, you: You) {
    for (const w of this.all) w.p.scale = w.scale * Math.max(0.01, Math.min(1, (FAR - Math.hypot(w.p.x - you.x, w.p.z - you.z)) / SHRINK));
    this.people.update(cam);
  }
}
