import type { KindId } from './kinds';
import { flutter, Trip, type Route } from './flight';
import type { Land, Spot } from './land';
import { clamp, gain, heading, type Act, type Bird, type Critter } from './moves';
import type { Voices } from './voices';

/** What animals know about the player and about everything else that moves. */
export interface Scene {
  land: Land; voices: Voices;
  dt: number; /** Seconds since the start. */ now: number;
  /** The player: place, velocity, speed, and seconds spent standing about. */
  x: number; y: number; z: number; vx: number; vz: number; v: number; still: number;
  /** In or on something faster than feet, and how far it reaches. */ rides: boolean; r: number;
  cars: { x: number; y: number; z: number; hx: number; hz: number; v: number; hw: number; len: number }[];
  folk: { p: { x: number; z: number }; vx: number; vz: number }[];
  /** Elevation of the sun in degrees, rain and falling snow 0 to 1, where the wind blows to. */
  sun: number; rain: number; snow: number; wind: [number, number];
  /** They sleep now. */ night: boolean; /** Coat weather. */ cold: boolean;
  /** Rings and drops where something lands on the water. */
  splash(x: number, y: number, z: number, size: number): void;
}

export interface Draw {
  /** Draw a bird or a beast. `ground` is the height of what its shadow falls on, `sun` the share of sunlight there. */
  bird(b: Bird, kind: KindId, ground: number, sun: number): void;
  beast(b: Critter, kind: KindId, ground: number, sun: number): void;
}

/** Animals that belong together: a flock, a family, or one that lives alone. */
export abstract class Band {
  /** Middle of the group. */
  x = 0; y = 0; z = 0;
  /** Nothing left of it. */
  gone = false;
  /** On its way out: the hour or the weather no longer suits it. */
  leaving = false;
  /** Seconds since it came. Newcomers in the distance grow into view. */
  age = 0;
  /** Share of sunlight where it is. */
  sun = 1;
  /** Somebody is in the air. */
  get flying() { return false; }
  private look = 0;
  constructor(readonly kind: KindId) {}

  abstract update(s: Scene): void;
  /** Where the closest or most visible members are, for "spotted". */
  abstract seen(): { x: number; y: number; z: number }[];
  abstract draw(d: Draw, land: Land): void;
  /** Somebody clapped, or a horn went off. */
  startle(_s: Scene, _x: number, _z: number): void {}
  /** Time to go. Groups that cannot leave in plain sight wait until nobody looks. */
  leave(_s: Scene): void { this.leaving = true; }

  /** Is the place in the sun? Looked up now and then. */
  protected shine(s: Scene) { if ((this.look -= s.dt) < 0) { this.look = 3 + Math.random() * 2; this.sun = s.land.sunny(this.x, this.y, this.z) ? 1 : 0; } }
}

/** One bird of a flock. */
export interface Member { bird: Bird; at: Spot; goal: Spot | null; left: number; trip: Trip | null; haste: number; /** Up by itself for a moment, while the others go on. */ alone?: boolean }
export const member = (bird: Bird, at: Spot): Member => { bird.put(at.x, at.y, at.z, at.yaw ?? Math.random() * 6.28); return { bird, at, goal: null, left: Math.random() * 5, trip: null, haste: 0 }; };

/** How close somebody may come before birds of a certain nerve take off, in metres. */
export function nerve(s: Scene, brave: number) {
  return (s.rides ? 3.2 + s.r + s.v * 0.9 : s.v > 5.5 ? 5.4 : s.v > 1.2 ? 2.7 : s.still > 8 ? 0.6 : s.still > 3 ? 1.1 : 1.8) * brave;
}
/** Where the trouble comes from, as seen from (x, z). With somebody fast that is the line they are on, so that one leaves it sideways. */
export function trouble(s: Scene, x: number, z: number): [number, number] {
  const ux = s.vx / (s.v || 1), uz = s.vz / (s.v || 1), f = (x - s.x) * ux + (z - s.z) * uz;
  if (s.v < (s.rides ? 1.5 : 4) || f < 0) return [s.x, s.z];
  const px = s.x + ux * f, pz = s.z + uz * f, k = Math.hypot(x - px, z - pz) < 0.3 ? 0.4 : 0;
  return [px + uz * k, pz - ux * k];
}
/** Is a car about to be here? */
export function run_over(s: Scene, x: number, y: number, z: number) {
  for (const c of s.cars) {
    const dx = x - c.x, dz = z - c.z;
    if (dx * dx + dz * dz > 400 || Math.abs(y - c.y) > 3 || c.v < 1.2) continue;
    const f = dx * c.hx + dz * c.hz - c.len / 2, l = Math.abs(dz * c.hx - dx * c.hz);
    if (f > -c.len && f < 1.5 + c.v * 0.9 && l < c.hw + 0.8) return c;
  }
  return null;
}

/** On the ground: pick, wander, look about, preen. `spots` are the places of the patch. */
export interface Habits { spots: Spot[]; all: Member[]; acts: [Act, number, number, number][]; /** Share of the time they walk instead. */ roam: number; gap: number; /** Can one go straight from here to there? */ path: (ax: number, az: number, bx: number, bz: number) => boolean; /** Heading they like when they stand. */ face?: number | null; /** Longest walk in metres. */ far?: number; /** Never a foot off this ground, whatever the turn. */ on?: Set<number> }
export function potter(m: Member, s: Scene, o: Habits) {
  const { bird: b } = m, { dt } = s, k = b.k;
  m.haste = Math.max(0, m.haste - dt);
  if (m.goal) {
    const dx = m.goal.x - b.x, dz = m.goal.z - b.z, d = Math.hypot(dx, dz);
    if (d < 0.05 * (1 + k.long * 3) + 0.02) { m.at = m.goal; m.goal = null; m.left = 0.4 + Math.random(); b.act = 'stand'; } else {
      const left = b.turn(heading(dx, dz), b.afloat ? 1.8 + 2 * m.haste : (m.haste ? 11 : 6) * Math.min(1, Math.sqrt(0.25 / k.tall)), dt), v = (b.body.q.sit > 0.3 && !b.afloat ? 0 : 1) * /* up on its feet first */ Math.min(k.walk * (m.haste ? (b.afloat ? 4.5 : 2.6) : 1) * b.size, d * 4 + 0.05) * (left > 0.9 ? 0.15 : 1);
      // Wait for whoever is right in front.
      let stop = false;
      if (!m.haste) for (const o2 of o.all) { if (o2 === m) continue; const ex = o2.bird.x - b.x, ez = o2.bird.z - b.z, q = Math.hypot(ex, ez); if (q < o.gap && ex * dx + ez * dz > 0.6 * q * d) { stop = true; break; } }
      if (stop && (m.left -= dt) < 0) { m.goal = null; m.left = 0.5 + Math.random(); }
      b.pace += ((stop ? 0 : v) - b.pace) * gain(8, dt);
      const ux = -Math.sin(b.yaw), uz = -Math.cos(b.yaw), ahead = b.pace * dt + 0.08, px = b.x + ux * ahead, pz = b.z + uz * ahead;
      // The straight way was clear, but whoever starts in the wrong direction swings wide. Rather turn on the spot than go through a wall.
      const wall = !b.afloat && b.pace > 0.02 && s.land.solid(px, b.y + 0.13, pz);
      if (wall || (o.on && !o.on.has(s.land.cls(px, pz)) && o.on.has(s.land.cls(b.x, b.z)))) { b.pace = 0; if (wall && left < 0.1) { m.goal = null; m.left = 0.3 + Math.random(); } } else b.put(b.x + ux * b.pace * dt, b.y, b.z + uz * b.pace * dt);
      if (b.act !== 'alert') b.act = 'stand';
    }
  } else {
    // The last step is taken to its end, and who swims glides on for a bit.
    if (b.pace) { b.pace -= b.pace * gain(b.afloat ? 1.8 : 12, dt); if (b.pace < 0.03 || (!b.afloat && s.land.solid(b.x - Math.sin(b.yaw) * (b.pace * dt + 0.05), b.y + 0.13, b.z - Math.cos(b.yaw) * (b.pace * dt + 0.05)))) b.pace = 0; else b.put(b.x - Math.sin(b.yaw) * b.pace * dt, b.y, b.z - Math.cos(b.yaw) * b.pace * dt); }
    if (o.face !== undefined && o.face !== null) b.turn(o.face, 1.6, dt);
    if ((m.left -= dt) <= 0) {
      if (Math.random() < o.roam && o.spots.length > 1) {
        for (let i = 0; i < 5; i++) {
          const t = o.spots[Math.floor(Math.random() * o.spots.length)], d = Math.hypot(t.x - b.x, t.z - b.z);
          if (d < 0.25 || d > (o.far ?? 7 * k.walk + 1) || o.all.some((q) => q !== m && Math.min(Math.hypot(q.bird.x - t.x, q.bird.z - t.z), q.goal ? Math.hypot(q.goal.x - t.x, q.goal.z - t.z) : 9) < o.gap)) continue;
          if (!o.path(b.x, b.z, t.x, t.z)) continue;
          m.goal = t; m.left = 1.5; break;
        }
      }
      if (!m.goal) { let sum = 0; for (const a of o.acts) sum += a[1]; let n = Math.random() * sum; for (const [a, w, lo, hi] of o.acts) if ((n -= w) <= 0) { b.act = a; m.left = lo + Math.random() * (hi - lo); break; } }
    }
  }
}
/** Run to a place away from (x, z), without taking off. */
export function dodge(m: Member, x: number, z: number, { spots, all, gap, path }: Habits) {
  const { bird: b } = m, run = (t: Spot) => { if (!path(b.x, b.z, t.x, t.z)) return false; m.goal = t; m.left = 1; m.haste = 1.6; return true; };
  let best: Spot | null = null, bs = 0;
  for (const t of spots) {
    const far = Math.hypot(t.x - x, t.z - z), d = Math.hypot(t.x - b.x, t.z - b.z);
    if (d < 0.3 || d > 4 || ((t.x - b.x) * (b.x - x) + (t.z - b.z) * (b.z - z)) < 0) continue;
    const score = far - d * 0.4;
    if (score > bs && !all.some((q) => q !== m && Math.hypot((q.goal ?? q.bird).x - t.x, (q.goal ?? q.bird).z - t.z) < gap)) { bs = score; best = t; }
  }
  if (best && run(best)) return true;
  // None of the usual places will do: anywhere a few steps off.
  const a = Math.atan2(b.z - z, b.x - x);
  for (let i = 0; i < 7; i++) { const q = a + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.4, d = 2.6 - i * 0.15; if (run({ x: b.x + Math.cos(q) * d, y: m.at.y, z: b.z + Math.sin(q) * d })) return true; }
  return false;
}
/** The bow wave of a boat shoves aside what still floats in its way. */
export function wave(b: Bird, s: Scene) {
  if (!s.r || s.v < 0.3 || Math.abs(s.y - b.y) > 2) return;
  const ux = s.vx / s.v, uz = s.vz / s.v, dx = b.x - s.x, dz = b.z - s.z, f = dx * ux + dz * uz, l = dz * ux - dx * uz, w = s.r + 0.4 - Math.abs(l);
  if (w <= 0 || f < -2.6 || f > 2.6 + s.v * 0.3) return;
  const k = Math.min(w, (1 + s.v * 0.5) * s.dt) * (l < 0 ? -1 : 1), x = b.x - uz * k, z = b.z + ux * k;
  if (s.land.wet(x, z, 0.3)) b.put(x, b.y, z);
}
/** Keep feet on the ground. */
export function settle(b: Bird, land: Land, y: number, dt: number) { const g = land.foot(b, y), p = b.y + b.low, n = p + clamp(g - p, -4 * dt, 4 * dt); b.put(b.x, n - b.low, b.z); return g; }

/** Take off together. Those closest to the trouble go first. */
export function launch(land: Land, list: Member[], route: Route, to: (Spot | null)[], offs: [number, number, number][], fromX: number, fromZ: number, quick: number) {
  list.forEach((m, i) => { const b = m.bird, d = Math.hypot(b.x - fromX, b.z - fromZ), at = { x: b.x, y: b.y, z: b.z }; m.goal = null; m.alone = false; b.pace = 0; m.trip = new Trip(route, Math.min(1.1, d * quick) + 0.12 + Math.random() * 0.12, offs[i], at, to[i], b).thread(land); if (to[i]) m.at = to[i]!; });
}
/** Each for itself: a short flight to somewhere else, for when there is no way out for all of them together. Gives how many got away. */
export function scatter(land: Land, list: Member[], x: number, z: number, near: number, far: number, speed: number, ok: (x: number, z: number) => boolean, quick = 0.04) {
  const taken: Spot[] = [];
  let n = 0;
  for (const m of list) {
    const b = m.bird, from: Spot = { x: b.x, y: b.y + b.low, z: b.z }, a0 = Math.atan2(b.z - z, b.x - x);
    for (let i = 0; i < 9; i++) {
      const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.45 + (Math.random() - 0.5) * 0.3, d = near + Math.random() * (far - near), px = b.x + Math.cos(a) * d, pz = b.z + Math.sin(a) * d;
      if (taken.some((t) => Math.hypot(t.x - px, t.z - pz) < 0.4) || !ok(px, pz)) continue;
      const to = { x: px, y: land.ground(px, pz, b.y), z: pz }, R = flutter(land, from, to, speed, 0);
      if (!R) continue;
      launch(land, [m], R, [b.afloat ? { ...to, y: to.y - b.k.water * b.size } : to], [[0, 0, 0]], x, z, quick);
      m.at = to;
      taken.push(to); n++;
      break;
    }
  }
  return n;
}
