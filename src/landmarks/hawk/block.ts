import { CABINS } from '../../render/bodies';
import { U } from '../../render/materials';
import { raise } from '../../render/species';
import { C } from '../../world/classes';
import type { Post, Prism, Seg } from '../../world/collision';
import { topAt, inPrism } from '../../world/collision';
import { CARS } from '../../world/palette';
import type { World } from '../../world/world';
import { GRASS, SNOW, STREET, deflect, radius, type Ball, type Ground, type Surroundings } from '../baseball/flight';
import { Park } from '../wrigley/game/park';
import { within, type Place } from './places';

/** The closed block as a ball meets it, and whoever runs after it: house fronts, steps, tree trunks and crowns, and cars, which a ball rolls under.
 *  Everything comes from the map once, when a round begins. Traffic and people on foot are not in here, so a ball always does what was worked out for it. */
export type Event =
  /** Off the bat's side of things: over the wall, and out over the street. */ 'over' | 'street'
  /** The ground, a car's roof, its side, a crown, a house, a trunk or a lamp post. */ | 'hop' | 'roof' | 'side' | 'leaves' | 'wall' | 'pole'
  /** Rolled out of sight. */ | 'under';

export interface Car {
  x: number; z: number; /** Toward its nose. */ hx: number; hz: number; /** Half of its length and width. */ l: number; w: number;
  /** The street under it, the roof, and the hood, over which one jumps. */ y: number; top: number; hood: number;
  /** Where it is low enough for that, metres ahead of its middle: the hood, a trunk, a load bed. */ low: number[]; solid: Prism; /** What stands on the body, if that is a solid of its own. */ cabin: Prism | null;
}
interface Crown { x: number; z: number; y: number; r: number; h: number }
interface Cell { houses: Prism[]; posts: Post[]; crowns: Crown[]; hedges: Seg[] }
const SQUARE = 8, NOTHING: Cell = { houses: [], posts: [], crowns: [], hedges: [] };
/** Bounce on sheet metal. */
const TIN: Ground = { up: 0.5, along: 0.7, drag: 2 };
/** So far off the ground a car begins, for a ball. */
export const CLEAR = 0.24;
const { hypot, min, max, exp } = Math;

/** A parked car, told by the measures of the bodies there are: a solid up to the windows, on which the cabin is a solid of its own, or one box as high as the roof. */
function asCar(p: Prism): Car | null {
  const r = p.rings[0];
  if (p.style !== -1 || r.length !== 8) return null;
  const l = hypot(r[0] - r[6], r[1] - r[7]) / 2, w = hypot(r[0] - r[2], r[1] - r[3]) / 2, y = p.z0 + 0.3, h = p.z1 - y, same = (a: number, b: number) => Math.abs(a - b) < 0.03;
  const b = CABINS.findIndex((c, i) => same(l, CARS[i][0] / 2) && same(w, c.half) && (same(h, c.belt) || same(h, c.roof)));
  if (b < 0) return null;
  const { x: [back, , , front], belt, roof } = CABINS[b], low: number[] = [];
  if (b !== 5) { if (l - front > 0.6) low.push((front + l) / 2); if (back + l > 0.6) low.push((back - l) / 2); } // nobody goes over a delivery van
  return { x: (r[0] + r[4]) / 2, z: (r[1] + r[5]) / 2, hx: (r[0] - r[6]) / 2 / l, hz: (r[1] - r[7]) / 2 / l, l, w, y, top: y + roof, hood: y + belt, low, solid: p, cabin: null };
}

/** How high a car is at a place: its roof, or the hood or the trunk. */
const high = (c: Car, x: number, z: number) => (c.cabin && !inPrism(c.cabin, x, z) ? c.hood : c.top);

/** What a block needs to know: how far it reaches, and where one runs about. `yard` is the height of a schoolyard; without it Wrigley Field lies in front. */
export interface Ground_ { shut: Place['shut']; field: Place['field']; yard?: number; /** The middle of the street. */ start?: Place['start'] }
/** On which side of a hedge a way began that leads through it: 1 or -1, or 0 if it does not. */
function crosses(f: Seg, x0: number, z0: number, x1: number, z1: number) {
  const ex = f.bx - f.ax, ez = f.bz - f.az, a = (x0 - f.ax) * -ez + (z0 - f.az) * ex, b = (x1 - f.ax) * -ez + (z1 - f.az) * ex;
  if (a > 0 === b > 0) return 0;
  const k = a / (a - b), u = ((x0 + (x1 - x0) * k - f.ax) * ex + (z0 + (z1 - z0) * k - f.az) * ez) / (ex * ex + ez * ez);
  return u < 0 || u > 1 ? 0 : a > 0 ? 1 : -1;
}
export class Block implements Surroundings {
  readonly cars: Car[] = [];
  private posts: Post[] = [];
  /** Houses, posts and crowns by squares of 8 m, because a ball asks for them two hundred times a second. */
  private cells: Cell[] = []; private x0: number; private z0: number; private wide: number;
  private park: Park;
  /** Over the street by now: from here on this block counts, not the ballpark. */
  private out = false; private leafy = false; private hid = false;
  say: (e: Event, b: Ball) => void = () => {};

  readonly level?: number; readonly open?: boolean;
  constructor(private world: World, readonly place: Ground_, readonly wind: [number, number]) {
    if (place.yard !== undefined) { this.level = place.yard; this.open = true; }
    const { shut: [x0, x1, z0, z1] } = place, x = (x0 + x1) / 2, z = (z0 + z1) / 2, r = hypot(x1 - x0, z1 - z0) / 2 + 6, K = world.collision, moving = new Set(K.moving);
    this.x0 = x - r; this.z0 = z - r; this.wide = Math.ceil((2 * r) / SQUARE) + 1;
    for (let i = 0; i < this.wide * this.wide; i++) this.cells.push({ houses: [], posts: [], crowns: [], hedges: [] });
    const solids = [...new Set(K.near(x, z, r, []))].filter((p) => !moving.has(p));
    for (const p of solids) { const c = asCar(p); if (c) this.cars.push(c); }
    for (const p of solids) {
      if (this.cars.some((c) => c.solid === p)) continue;
      const q = p.rings[0], own = p.style === -1 && q.length === 8 ? this.cars.find((c) => Math.abs(p.z0 - c.hood) < 0.02 && on(c, (q[0] + q[4]) / 2, (q[1] + q[5]) / 2)) : null;
      if (own) { own.cabin = p; own.top = p.z1; continue; }
      this.tall = max(this.tall, p.z1 + 1); this.fill(p.minX, p.maxX, p.minZ, p.maxZ, (q) => q.houses.push(p));
    }
    for (const p of (this.posts = K.columns(x, z, r))) this.fill(p.x - p.r - 0.1, p.x + p.r + 0.1, p.z - p.r - 0.1, p.z + p.r + 0.1, (q) => q.posts.push(p));
    // Hedges and fences of the front yards; in a schoolyard nothing is lost behind them. Whoever runs into the end of one goes round it as if it were a post.
    if (place.yard === undefined) for (const f of new Set(K.fences(x, z, r))) {
      if (f.y0 > world.surface(f.ax, f.az).y + 1) continue; // up in the ballpark
      this.hedges.push(f); this.fill(f.minX - 0.1, f.maxX + 0.1, f.minZ - 0.1, f.maxZ + 0.1, (q) => q.hedges.push(f));
      for (const [ex, ez] of [[f.ax, f.az], [f.bx, f.bz]]) this.ends.push({ x: ex, z: ez, r: 0.02, y0: f.y0, y1: f.y1 });
    }
    for (const c of world.chunks.values()) for (let i = 0, lifts = world.grove?.lifts(world.key(c.i, c.j)); i < c.trees.length; i += 16) {
      const m = c.trees, low = raise(0.30, lifts?.[i / 16] ?? 0),  X = m[i + 12] + c.x0, Z = m[i + 14] + c.z0, R = hypot(m[i], m[i + 2]), h = m[i + 5];
      if (hypot(X - x, Z - z) < r) { const t: Crown = { x: X, z: Z, y: m[i + 13] + ((0.98 + low) / 2) * h, r: R * 0.92, h: ((0.98 - low) / 2) * h }; this.tall = max(this.tall, t.y + t.h); this.fill(X - t.r, X + t.r, Z - t.r, Z + t.r, (q) => q.crowns.push(t)); }
    }
    this.park = new Park(world); this.park.wind = wind;
    // Whether it has left the building is asked here, by the edge of the block: the outline of the ballpark has too many corners for that.
    this.park.say = (e, b) => { if (e === 'over') { this.park.street = true; this.say('over', b); } };
  }

  private fill(x0: number, x1: number, z0: number, z1: number, put: (c: Cell) => void) {
    const f = (v: number, o: number) => max(0, min(this.wide - 1, Math.floor((v - o) / SQUARE)));
    for (let i = f(x0, this.x0); i <= f(x1, this.x0); i++) for (let j = f(z0, this.z0); j <= f(z1, this.z0); j++) put(this.cells[j * this.wide + i]);
  }
  private cell(x: number, z: number) { const i = Math.floor((x - this.x0) / SQUARE), j = Math.floor((z - this.z0) / SQUARE); return i < 0 || j < 0 || i >= this.wide || j >= this.wide ? NOTHING : this.cells[j * this.wide + i]; }

  /** Ready for the next ball. */
  reset() { this.out = this.place.yard !== undefined; this.hops = 0; this.leafy = this.hid = false; this.uy = 1e3; this.park.reset(); this.ux = 1e9; return this; }
  /** Did it leave the ballpark? */
  get gone() { return this.park.gone || this.out; }
  /** Is it over the street by now? */
  get outside() { return this.out; }

  /** Nothing of the ballpark, and no house on the block, is higher than this above the lake: up there a ball needs no questions. */
  private high = 37; private tall = 0;
  floor = (x: number, z: number, y: number) => {
    if (this.out) return y > this.tall ? -1e9 : this.low(x, z, y);
    if (this.park.gone) { if (y > this.high) return -1e9; this.asked += 4; }
    return this.park.floor(x, z, y);
  };
  /** How often houses, stands and streets have been asked about, which is what takes the time. A ball over the field asks nothing. */
  asked = 0;
  /** The highest thing under a point: the ground, a stoop, a roof, a car. */
  private low(x: number, z: number, y: number) {
    let h = this.world.surface(x, z).y; this.asked++;
    for (const p of this.cell(x, z).houses) if (x > p.minX && x < p.maxX && z > p.minZ && z < p.maxZ) { const t = topAt(p, x, z); if (t <= y && t > h && inPrism(p, x, z)) h = t; }
    for (const c of this.cars) if (on(c, x, z)) { const t = high(c, x, z); if (t <= y && t > h) h = t; }
    return h;
  }
  private under: Ground = STREET; private ux = 1e9; private uz = 0; private uy = 0;
  ground = (x: number, z: number) => {
    if (!this.out) return this.park.ground(x, z);
    if (Math.abs(x - this.ux) + Math.abs(z - this.uz) < 0.4) return this.under;
    this.ux = x; this.uz = z;
    const k = this.world.surface(x, z).cls, car = this.carAt(x, z);
    if (car && this.uy > high(car, x, z) - 0.3) return (this.under = TIN);
    if (U.uSnow.value > 0.3) return (this.under = SNOW);
    return (this.under = k === C.LAWN || k === C.GRASS || k === C.PITCH ? GRASS : car ? { ...STREET, drag: 5.5 } : STREET);
  };
  /** Trunks, posts and the ends of fences within a step or two of a point. */
  near(x: number, z: number) { this.some.length = 0; for (const L of [this.posts, this.ends]) for (const p of L) if (Math.abs(p.x - x) < 1.2 && Math.abs(p.z - z) < 1.2) this.some.push(p); return this.some; }
  /** Would a pole or a trunk stand there, or right beside it? */
  pole(x: number, z: number, y: number) { return this.posts.some((p) => Math.abs(p.x - x) < 1 && Math.abs(p.z - z) < 1 && y > p.y0 && y < p.y1 && hypot(p.x - x, p.z - z) < p.r + 0.22); }
  private ends: Post[] = [];
  readonly hedges: Seg[] = [];
  /** Is there a hedge or a fence between two places? */
  fenced(x0: number, z0: number, x1: number, z1: number) { return this.hedges.some((f) => crosses(f, x0, z0, x1, z1) !== 0); }
  /** How far one gets on the straight way there: to the place itself, or to half a metre before the first hedge. Nobody runs into somebody's yard. */
  upTo(x: number, z: number, X: number, Z: number): [number, number] {
    let k = 1; const d = hypot(X - x, Z - z);
    for (const f of this.hedges) if (crosses(f, x, z, x + (X - x) * k, z + (Z - z) * k)) { const ex = f.bx - f.ax, ez = f.bz - f.az, a = (x - f.ax) * -ez + (z - f.az) * ex, b = (X - f.ax) * -ez + (Z - f.az) * ex; k = max(0, a / (a - b) - 0.5 / d); }
    return [x + (X - x) * k, z + (Z - z) * k];
  }
  private some: Post[] = [];
  /** The car over or under a point. */
  carAt(x: number, z: number) { return this.cars.find((c) => on(c, x, z)) ?? null; }

  /** Height of the ground, for whoever follows a ball: far down while the ball is so high, or so far away, that nobody can want to know. */
  under_ = (x: number, z: number) => (!this.out || this.uy > this.tall ? -1e3 : this.world.surface(x, z).y);

  solid = (b: Ball, x0: number, y0: number, z0: number) => {
    this.uy = b.y;
    if (!this.out) {
      if (!this.park.gone || b.y < this.high) { if (this.park.gone) this.asked += 4; this.park.solid(b, x0, y0, z0); }
      if (this.park.gone && within(this.place.shut, b.x, b.z)) { this.out = true; this.ux = 1e9; this.hops = b.hits; this.say('street', b); }
      return;
    }
    if (b.hits > this.hops) { const c = this.carAt(b.x, b.z); this.say(c && b.y > high(c, b.x, b.z) - 0.2 ? 'roof' : 'hop', b); }
    if (b.y < this.tall) { this.asked++; this.beyond(b, x0, y0, z0); }
    this.hops = b.hits;
  };
  private hops = 0;

  private beyond(b: Ball, x0: number, y0: number, z0: number) {
    const R = radius(b), lo = b.y - R, hi = b.y + R, here = this.cell(b.x, b.z);
    // A crown takes the way out of a ball and lets it drop; bare branches do so much less.
    let leaves = false;
    for (const t of here.crowns) {
      const dx = (b.x - t.x) / t.r, dy = (b.y - t.y) / t.h, dz = (b.z - t.z) / t.r;
      if (dx * dx + dy * dy + dz * dz > 1) continue;
      const k = 0.12 + 0.88 * U.uLeaf.value, s = exp((-9 * k) / 240);
      b.vx *= s; b.vz *= s; b.spin *= s;
      if (b.vy < -11) b.vy += (-11 - b.vy) * (1 - s);
      leaves = true;
      if (!this.leafy && k > 0.4) this.say('leaves', b);
      break;
    }
    this.leafy = leaves;
    for (const p of here.houses) if (b.x > p.minX && b.x < p.maxX && b.z > p.minZ && b.z < p.maxZ && p.z0 < hi && topAt(p, b.x, b.z) > lo && inPrism(p, b.x, b.z)) { this.back(b, p, x0, y0, z0, 0.42, 'wall'); return; }
    for (const c of this.cars) {
      if (lo > c.top || !on(c, b.x, b.z) || lo > high(c, b.x, b.z)) continue;
      if (hi < c.y + CLEAR) { if (!this.hid) { this.hid = true; this.say('under', b); } continue; }
      this.back(b, c.cabin && lo > c.hood ? c.cabin : c.solid, x0, y0, z0, 0.3, 'side'); return;
    }
    for (const p of here.posts) {
      const dx = b.x - p.x, dz = b.z - p.z, d = hypot(dx, dz);
      if (d > p.r + R || lo > p.y1 || hi < p.y0) continue;
      b.x = x0; b.y = y0; b.z = z0;
      if (deflect(b, dx / (d || 1), dz / (d || 1), 0.45, 0.8)) this.say('pole', b);
      return;
    }
    for (const f of here.hedges) {
      if (lo > f.y1 || hi < f.y0) continue;
      const s = crosses(f, x0, z0, b.x, b.z), ex = f.bx - f.ax, ez = f.bz - f.az, l = hypot(ex, ez) || 1;
      if (!s) continue;
      b.x = x0; b.y = y0; b.z = z0;
      if (deflect(b, (-ez / l) * s, (ex / l) * s, 0.15, 0.5)) this.say('leaves', b);
      return;
    }
  }
  /** Off the side of something: back to where it was, and away from the nearest edge. */
  private back(b: Ball, p: Prism, x0: number, y0: number, z0: number, keep: number, what: Event) {
    const r = p.rings[0]; let best = 1e9, nx = 0, nz = 0;
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const ex = r[i] - r[j], ez = r[i + 1] - r[j + 1], t = max(0, min(1, ((x0 - r[j]) * ex + (z0 - r[j + 1]) * ez) / (ex * ex + ez * ez || 1))), dx = x0 - r[j] - ex * t, dz = z0 - r[j + 1] - ez * t, d = hypot(dx, dz);
      if (d < best) { best = d; nx = dx / (d || 1); nz = dz / (d || 1); }
    }
    b.x = x0; b.y = y0; b.z = z0;
    if (deflect(b, nx, nz, keep, 0.72)) this.say(what, b); else { b.vx *= -0.3; b.vz *= -0.3; b.hits++; }
  }

  /** Would a camera stand in something there? Houses of the map do not count: their walls are drawn from outside only, so from inside one looks straight through them. */
  shuts(x: number, y: number, z: number, cars = true) {
    if (y < this.world.surface(x, z).y + 0.25) return true;
    for (const p of this.cell(x, z).houses) if (p.style === -1 && x > p.minX && x < p.maxX && z > p.minZ && z < p.maxZ && p.z0 < y + 0.15 && topAt(p, x, z) > y - 0.15 && inPrism(p, x, z)) return true;
    return cars && this.cars.some((c) => y < c.top + 0.15 && on(c, x, z, 0.1));
  }

  /** Is this the narrow space between two houses? A camera in there sees nothing but walls, while one inside a house sees the street. */
  narrow(x: number, y: number, z: number) {
    if (this.place.field.some((b) => within(b, x, z, 0.5))) return false;
    const k = this.world.surface(x, z).cls;
    return k !== C.STREET && k !== C.SIDEWALK && k !== C.PAINT_WHITE && k !== C.PAINT_YELLOW && !this.cell(x, z).houses.some((p) => p.style >= 0 && p.z1 > y && x > p.minX && x < p.maxX && z > p.minZ && z < p.maxZ && inPrism(p, x, z));
  }

  /** Can one see a point from another: is there nothing of the ballpark or a house in between? */
  sees(x: number, y: number, z: number, X: number, Y: number, Z: number) {
    const W = this.world, d = hypot(X - x, Y - y, Z - z), n = Math.ceil(d / 1.1);
    for (let i = 1; i < n; i++) { const k = i / n, u = x + (X - x) * k, v = y + (Y - y) * k, w = z + (Z - z) * k; if (v > 34) break; if (W.collision.blocked(u, w, v - 0.05, v + 0.05) || W.slab(u, w, v - 0.05, v + 0.05)) return false; }
    return true;
  }
}
/** Is a point inside the outline of a car? */
export const on = (c: Car, x: number, z: number, more = 0) => { const dx = x - c.x, dz = z - c.z; return Math.abs(dx * c.hx + dz * c.hz) < c.l + more && Math.abs(dz * c.hx - dx * c.hz) < c.w + more; };
