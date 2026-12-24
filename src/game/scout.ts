import { HEIGHT, RADIUS } from '../player/player';
import type { World } from '../world/world';

/** Eight ways to go from a square, clockwise on the map, beginning in the east. */
export const DX = [1, 1, 0, -1, -1, -1, 0, 1], DZ = [0, 1, 1, 1, 0, -1, -1, -1];
/** How high one steps up on foot and on wheels, how far one lets oneself drop, and how far around the player it looks, in metres: less where the survey has been already. */
const STEP = 0.55, CURB = 0.4, DROP = 1.4, REACH = 96, SURE = 48;
/** A bike stops where the ground this far ahead lies this much higher: see `stepGround` in vehicles.ts. So it does not get up a bank of 45 degrees, and somebody on foot does. */
const WHEEL = 0.675, RISE = 0.43;
/** So much room to both sides makes a way a clear one, on foot and on wheels. Nobody walks along a wall to the centimetre, or turns into the gap between two parked cars on a bike. */
const ROOM = 0.12, TURN = 0.27;
/** Nobody has set foot on the way yet. */
const BESIDE = -2;
/** Metres to the side at which it looks for a gate. */
const ASIDE = [1.3, -1.3, 2.5, -2.5];
export type Stand = [number, number, number];

/** Finds out between which squares of the router one can really get. Fences, garden walls, banks and railings are not on the map of the
 *  ground, so this feels its way outward from where the player stands, with the same walls, steps and floors the player walks with, a little
 *  in every frame. tests/tools/ways.mjs has done the same for the whole map and left the result in ways.bin; what is found here goes over it,
 *  so that a fence that was moved since makes no difference. What nobody knows counts as open. */
export class Scout {
  /** For each square its ways east, southeast, south and southwest: the low four bits say tried, the high ones closed. */
  readonly bits: Uint8Array;
  /** The same high bits from the survey, and bit 0 where one can stand at all, 1 on a bridge, 2 below one. Null until it is loaded. */
  base: Uint8Array | null = null;
  /** The survey keeps one level for each square. On the other one, below a bridge or on top of it, one can walk straight from a square to each of these: the square, and what ten metres of it cost. */
  links: Map<number, [number, number][]> | null = null;
  /** Goes up whenever something turns out to be closed that was thought open. */
  news = 0;
  /** Where one stands in a square: x, y, z. This also says on which level, on a bridge or below it. */
  readonly spots = new Map<number, Stand>();
  /** Ways that only work some metres to the side: square * 8 + direction. */
  private bends = new Map<number, number>();
  private queue: number[] = []; private next = 0;
  private step = STEP;
  /** Squares at the rim, to go on from once the player has come closer. */
  private rim: number[] = [];
  private lookT = 0;

  constructor(private W: World, private w: number, private h: number, private res: number) { this.bits = new Uint8Array(w * h); }

  at(x: number, z: number) { const i = Math.floor((x - this.W.man.x0) / this.res), j = Math.floor((z - this.W.man.z0) / this.res); return i < 1 || j < 1 || i > this.w - 2 || j > this.h - 2 ? -1 : j * this.w + i; }
  x(k: number) { return this.W.man.x0 + ((k % this.w) + 0.5) * this.res; }
  z(k: number) { return this.W.man.z0 + (((k / this.w) | 0) + 0.5) * this.res; }

  private tried(k: number, d: number) { return !!(this.bits[d < 4 ? k : k + DX[d] + DZ[d] * this.w] & (1 << (d & 3))); }
  /** May one go this way? Yes, as long as nothing else is known. */
  open(k: number, d: number) { const o = d < 4 ? k : k + DX[d] + DZ[d] * this.w, e = d & 3; return !((this.bits[o] & (1 << e) || !this.base ? this.bits[o] : this.base[o]) & (16 << e)); }
  private note(k: number, d: number, ok: boolean) { const was = this.open(k, d), o = d < 4 ? k : k + DX[d] + DZ[d] * this.w, e = d & 3; this.bits[o] = (this.bits[o] & ~(16 << e)) | (1 << e) | (ok ? 0 : 16 << e); if (was && !ok) this.news++; }

  /** On wheels or on foot: what one can climb is not the same, so what was found out before does not count any more. */
  ride(wheels: boolean) { const h = wheels ? CURB : STEP; if (h === this.step) return; this.step = h; this.bits.fill(0); this.spots.clear(); this.bends.clear(); this.queue.length = this.next = 0; this.rim = []; this.busy = null; }

  /** Begin somewhere: one stands there. */
  begin(s: Stand) { const k = this.at(s[0], s[2]); if (k >= 0 && !this.spots.has(k)) { this.spots.set(k, s); this.queue.push(k); } }
  /** The player stands there. A wall can cut a square in two, and only one spot is known in each. If that lies on the other side, everything found
   *  out from there says nothing about this one: then it begins anew from here. */
  private stand(s: Stand) {
    const k = this.at(s[0], s[2]), was = this.spots.get(k);
    if (k < 0 || (was && this.here === k)) return;
    this.here = k;
    if (was) { if (this.walk(s, was[0], was[2], 0.6) || this.walk(was, s[0], s[2], 0.6)) return; this.forget(k); }
    this.spots.set(k, s); this.queue.push(k);
  }
  /** The square whose spot has been looked over last. */
  private here = -1;
  /** Nothing is known any more about the ways out of a square. */
  private forget(k: number) { for (let d = 0; d < 8; d++) { const q = k + DX[d] + DZ[d] * this.w; this.bits[d < 4 ? k : q] &= ~(17 << (d & 3)); this.bends.delete(k * 8 + d); this.bends.delete(q * 8 + ((d + 4) & 7)); } }
  /** Go on for some milliseconds, around the player or wherever `near` says. `stands`: the player is on firm ground. Gives true while there is something left to try. */
  work(ms: number, P: { x: number; y: number; z: number }, stands: boolean, dt: number, near = (k: number) => Math.hypot(this.x(k) - P.x, this.z(k) - P.z) < (this.base ? SURE : REACH)) {
    const t0 = performance.now();
    if (stands) this.stand([P.x, P.y, P.z]);
    if ((this.lookT -= dt) < 0) { this.lookT = 0.4; this.here = -1; const r = this.rim; this.rim = []; for (const k of r) (near(k) ? this.queue : this.rim).push(k); }
    if (!this.busy && this.next >= this.queue.length) { this.queue.length = this.next = 0; if (!this.base) return false; }
    const M = this.W.collision.moving, cars = M.splice(0); // traffic does not close a street
    while (performance.now() - t0 < ms) {
      if (this.busy) { if (this.busy.next().done) this.busy = null; continue; }
      // The survey knows the rest. Only somebody who stands beside the way has to look around for it.
      const e = this.base ? this.due() : BESIDE;
      if (e >= 0) { this.busy = this.feel(e >> 3, e & 7); continue; }
      if (e !== BESIDE || this.next >= this.queue.length) break;
      const k = this.queue[this.next++]; if (near(k)) this.busy = this.look(k); else this.rim.push(k);
    }
    M.push(...cars);
    if (this.next > 4000) { this.queue.splice(0, this.next); this.next = 0; }
    return !!this.busy || this.next < this.queue.length;
  }

  /** Squares the player is about to cross, one beside the other, set by the finder. */
  path: readonly number[] = [];
  /** The next step along them that nobody has tried: square * 8 + direction. -1 if there is none, BESIDE if no place on them has been reached yet. */
  private due(): number {
    const p = this.path, { w } = this;
    let e = BESIDE;
    for (let n = 0; n + 1 < p.length; n++) {
      const k = p[n], s = this.spots.get(k);
      if (!s) continue;
      e = -1;
      const i = (p[n + 1] % w) - (k % w), j = ((p[n + 1] / w) | 0) - ((k / w) | 0), d = DX.findIndex((v, a) => v === i && DZ[a] === j);
      if (d < 0 || this.tried(k, d)) continue;
      return this.W.surface(s[0], s[2]).loaded && this.there(k, d) ? k * 8 + d : -1;
    }
    return p.length > 1 ? e : -1;
  }

  /** Is the ground on that side loaded? Before that there are no walls on it, and no bridge. */
  private there(k: number, d: number) { const q = k + DX[d] + DZ[d] * this.w; return this.W.surface(this.x(q), this.z(q)).loaded; }

  /** What it is busy with. It can pause after every walk, since a dozen of them through a building take their time. */
  private busy: Generator<void, void> | null = null;
  /** Try all ways out of a square. */
  private *look(k: number): Generator<void, void> {
    const s = this.spots.get(k)!;
    if (!this.W.surface(s[0], s[2]).loaded) { this.rim.push(k); return; }
    let later = false;
    for (let d = 0; d < 8; d++) if (!this.tried(k, d)) { if (this.there(k, d)) yield* this.feel(k, d); else later = true; }
    if (later) this.rim.push(k);
  }
  /** Try one way out of a square. */
  private *feel(k: number, d: number): Generator<void, void> {
    const s = this.spots.get(k)!;
    const q = k + DX[d] + DZ[d] * this.w, i = q % this.w, j = (q / this.w) | 0;
    if (i < 1 || j < 1 || i > this.w - 2 || j > this.h - 2) { this.note(k, d, false); return; }
    // Where somebody has stood already one has to come to that very spot, or a fence between the two would go unnoticed. Else any place in the square will do.
    const x = this.x(q), z = this.z(q), there = this.spots.get(q), near = there ? 0.35 : 2.4;
    let end = there ? this.walk(s, there[0], there[2], near) : this.walk(s, x, z, near);
    yield;
    if (end && there && Math.abs(end[1] - there[1]) > 1.5) { this.note(k, d, false); return; } // that one is on another level, above or below a bridge
    // Not straight? Perhaps a little to the side, through a gate, or the other way round, down a step.
    const l = Math.hypot(DX[d], DZ[d]), nx = -DZ[d] / l, nz = DX[d] / l;
    for (const o of ASIDE) { if (end) break; const a = this.walk(s, s[0] + nx * o, s[2] + nz * o, 0.5); yield; if (!a) continue; const b = this.walk(a, x + nx * o, z + nz * o, 0.5); if (b && !(this.brushed && this.step < STEP) && (end = there ? this.walk(b, there[0], there[2], near) : b)) this.bends.set(k * 8 + d, o); }
    // What one can only roll down is no way for wheels, since nobody knows yet from which side one will come.
    if (!end && this.step === STEP) { const y = this.W.floor(x, z, s[1] + 1.2).y, from: Stand = there ?? [x, y, z], p = there ? null : this.W.collision.resolve(x, z, y, y + HEIGHT, RADIUS, this.step); if (Math.abs(from[1] - s[1]) < 1.6 && !(p && (p.hx || p.hz)) && this.walk(from, s[0], s[2], 0.35)) end = from; }
    this.note(k, d, !!end);
    if (end && !there) { this.spots.set(q, end); this.queue.push(q); }
  }

  /** The places one passes on the way over these squares, as far as they have been tried: gates to the side of the straight line included. */
  trail(squares: number[], from: number, most: number): Stand[] {
    const out: Stand[] = [];
    for (let n = from; n + 1 < squares.length && out.length < most; n++) {
      const k = squares[n], q = squares[n + 1], a = this.spots.get(k), b = this.spots.get(q), i = (q % this.w) - (k % this.w), j = ((q / this.w) | 0) - ((k / this.w) | 0), d = DX.findIndex((v, e) => v === i && DZ[e] === j);
      if (!a || !b || d < 0) break;
      const o = this.bends.get(k * 8 + d) ?? -(this.bends.get(q * 8 + ((d + 4) & 7)) ?? 0);
      if (o) { const l = Math.hypot(i, j), nx = (-j / l) * o, nz = (i / l) * o; out.push([a[0] + nx, a[1], a[2] + nz], [b[0] + nx, b[1], b[2] + nz]); }
      out.push(b);
    }
    return out;
  }

  /** Can one simply walk there? 0 is no, 1 yes, but close by something on the way, 2 yes. */
  straight(s: Readonly<Stand>, x: number, z: number, y = NaN): 0 | 1 | 2 { const e = this.walk(s, x, z, 0.45, 230); return !e || Math.abs(e[1] - y) >= 1.5 ? 0 : this.brushed ? 1 : 2; }
  /** A step back or to the side from which there is a way on to one of these places, a clear one if possible: out of a niche between a stoop and a
   *  tree. Forward only if nothing else helps, since this one squeezes through gaps in which a player gets stuck. Null also when it has not found
   *  one yet: then it goes on with the next call, so that no frame takes long. */
  aside(s: Readonly<Stand>, goals: Stand[]): Stand | null {
    if (!goals.length) return null;
    const back = Math.atan2(s[2] - goals[0][2], s[0] - goals[0][0]);
    for (const t0 = performance.now(); this.ring < 72; this.ring++) {
      if (performance.now() - t0 > 3) return null;
      const b = this.ring < 42, m = b ? 7 : 5, q = (b ? this.ring : this.ring - 42) % (m * 3), n = (q % m) + (b ? 0 : 7), r = [1.6, 3, 5][(q / m) | 0], a = back + ((n + 1) >> 1) * (n & 1 ? 1 : -1) * (Math.PI / 6), p = this.walk(s, s[0] + Math.cos(a) * r, s[2] + Math.sin(a) * r, 0.4);
      if (p && goals.some((g) => this.straight(p, g[0], g[2], g[1]) >= (this.ring < 21 || (this.ring > 41 && this.ring < 57) ? 2 : 1))) { this.ring = 0; return p; }
    }
    this.ring = 0;
    return null;
  }
  private ring = 0;

  /** Walk straight to a point, sliding along whatever stands there. `brushed` says whether something was that close. Gives the place one gets to, or null if it is not at least this close. */
  private walk(s: Readonly<Stand>, tx: number, tz: number, close: number, most = 80): Stand | null {
    const W = this.W; this.brushed = false;
    let [x, y, z] = s, best = Infinity, idle = 0;
    for (let i = 0; i < most; i++) {
      const dx = tx - x, dz = tz - z, d = Math.hypot(dx, dz);
      if (d < 0.3) return [x, y, z];
      if (d > best - 0.02) { if (++idle > 5) return d < close ? [x, y, z] : null; } else { idle = 0; best = d; }
      if (this.step < STEP) { const e = Math.min(WHEEL, d) / d, g = W.surface(x + dx * e, z + dz * e); if (!g.water && g.y > y + RISE) return d < close ? [x, y, z] : null; }
      const k = Math.min(0.21, d) / d, x0 = x, z0 = z, free = (u: number, v: number) => { const g = W.surface(u, v), top = g.water ? y : Math.max(y, g.y); return !((!g.water && g.y > y + this.step) || W.slab(u, v, top + this.step, top + HEIGHT - 0.1)); };
      if (free(x + dx * k, z)) x += dx * k;
      if (free(x, z + dz * k)) z += dz * k;
      let p = W.collision.resolve(x, z, y, y + HEIGHT, RADIUS + (this.step < STEP ? TURN : ROOM), this.step);
      if (p.hx || p.hz) { this.brushed = true; p = W.collision.resolve(x, z, y, y + HEIGHT, RADIUS, this.step); }
      if (Math.hypot(p.x - x, p.z - z) > 0.6) return null;
      // Pushed out on the far side of a thin thing, or still wedged in after that, as between a stoop and a tree: one does not get through there.
      // And whoever rides does not slide along a wall or past the end of a fence, but stops there.
      let tight = (p.x - x) * dx + (p.z - z) * dz > 0.1 * d || (this.step < STEP && Math.hypot(p.x - x, p.z - z) > 0.03);
      if (!tight && (p.hx || p.hz)) { const q = W.collision.resolve(p.x, p.z, y, y + HEIGHT, RADIUS - 0.03, this.step); tight = !!(q.hx || q.hz); }
      if (tight) { x = x0; z = z0; idle += 2; } else { x = p.x; z = p.z; }
      const f = W.floor(x, z, y + this.step + 0.02);
      if (f.kind === 'water' || f.y < y - DROP) return null;
      y = f.y;
    }
    return Math.hypot(tx - x, tz - z) < close ? [x, y, z] : null;
  }
  private brushed = false;
}
