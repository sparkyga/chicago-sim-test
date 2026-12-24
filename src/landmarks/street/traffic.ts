import type { World } from '../../world/world';
import { AHEAD, BIKE, DRIVE, EW, FAST, FREE, LEFT, MAIN, MERGE, MINOR, NS, RAMP, SIDE, STOP, at, light, pace, piece, type Net, type Path } from './net';

export const SEDAN = 0, SUV = 1, VAN = 2, TAXI = 3, BUS = 4, CYCLE = 5;
/** Length and half width by kind. */
export const SIZE: [number, number][] = [[4.6, 0.91], [4.65, 0.91], [5, 0.97], [4.6, 0.91], [12.1, 1.28], [1.75, 0.34]];

/** Something round in the way: the player, a vehicle, a person on a crossing. */
export interface Obstacle { x: number; z: number; y: number; r: number; vx: number; vz: number; /** The player, or the player's vehicle. */ you: boolean; /** A vehicle that nobody sits on. */ left: boolean; /** Metres cars keep when they stop for it, or 0 for the usual. */ gap: number }

export class Car {
  kind = SEDAN; len = 4.6; hw = 0.91; tint = 0xffffff; bodyTint = 0x24406e; skin = 0xc78a5f; route = 0;
  /** Multiplier on the speed limit. */
  zeal = 1;
  live = false;
  /** Lane it is in or will be in after the junction, how it leaves that lane (-1 at the edge of the map), and both lines. */
  track = 0; move = -1; path!: Path; curve: Path | null = null;
  /** On the curve across a junction rather than in a lane; distance along that line, and a hint for the lookup. */
  crossing = false; s = 0; i = 0;
  /** While crossing: the movement being made. After it, until the tail has left the junction as well. */
  past = -1; pastS = 0; pastLine: Path | null = null; pastRank = 0;
  /** May pass the junction ahead; order in which cars got leave; seconds waited at a stop line, and since when. */
  leave = false; rank = 0; waited = 0; since = 0;
  v = 0; a = 0;
  /** Height above the profile of a bridge, or null on the ground. */
  lift: number | null = null;
  x = 0; y = 0; z = 0; yaw = 0; pitch = 0; roll = 0; hx = 1; hz = 0; spin = 0;
  /** Distance along its way and to the right of the middle. */
  r = 0; d = 0;
  /** 1 while braking, and -1 or 1 while signalling left or right. */
  brake = 0; blink = 0;
  /** Seconds the player has been in the way, whether it has honked about it, and seconds without moving. */
  held = 0; honked = false; still = 0;
  /** Free distance to the player or to something left in the lane, and seconds it has waited behind the latter. */
  bar = 1e9; stuck = 0;
  /** While it goes around such a thing: how far to the left, where along the lane it swings out, is out, comes back and is back, and the
   *  last of these as a point on the map. */
  aside = 0; readonly swing = [0, 0, 0, 0]; bx = 0; bz = 0;
  /** Seconds since it came. */
  age = 0;
  /** How the driver is seen to turn the wheel (-1 to 1, left) and to lean, and what that is worked out from. See render/cabin.ts. */
  readonly eyes = { turn: 0, fore: 0, yaw: 0, v: 0, t: -1 };
  id = 0;
}

const A = 1.9, B = 2.4, GAP = 2, HEAD = 1.25;
/** Metres into a closed street, outside the map, after which a car is no more. */
const GONE = 30;
/** Intelligent driver model: acceleration toward speed v0 behind something `gap` metres ahead that moves at u. */
function follow(v: number, v0: number, gap: number, u: number, s0 = GAP) {
  const free = 1 - (v / v0) ** 4, w = s0 + Math.max(0, v * HEAD + (v * (v - u)) / (2 * Math.sqrt(A * B))), g = Math.max(0.08, gap);
  return A * (free - (w / g) ** 2);
}

/** How busy each class of street is, relative to a main street. */
const LOAD = [0.36, 0.2, 1, 0.42, 0.2, 0.045];
/** How much cars like to turn into each class of street. */
const LURE = [3, 0.35, 1, 0.6, 0.25, 0.09];

interface Conflict { a0: number; a1: number; b0: number; b1: number }

/** Cars, buses and bicycles around one point. They follow lanes, keep their distance, obey lights and stop signs and
 *  give way at junctions. Every junction gives leave to cross; whoever got it later waits short of the paths of
 *  those who got it earlier, so two of them can never meet. */
export class Traffic {
  readonly cars: Car[] = [];
  private pool: Car[] = [];
  /** Lists by way and by junction, made anew each step. */
  private onWay: Int32Array; private nextWay = new Int32Array(0); private usedWays: number[] = [];
  private atJoint: Int32Array; private nextJoint = new Int32Array(0); private usedJoints: number[] = [];
  private order = 1;
  private around: Car[] = [];
  private clashes = new Map<number, Conflict | null>();
  private shared = new Map<number, number>();
  private ids = 1;
  time = 0;
  /** Called when a car runs out of patience with the player. */
  onHonk: (c: Car) => void = () => {};
  obstacles: Obstacle[] = [];
  /** Ways nobody turns into for now: a closed street. */
  readonly shut = new Set<number>();
  /** For tests: cars that crossed a stop line on red, and pairs that touched. */
  readonly faults = { red: 0, touch: 0 };

  constructor(readonly net: Net, private world: World, private rnd: () => number) {
    this.onWay = new Int32Array(net.links * 2).fill(-1);
    this.atJoint = new Int32Array(65536).fill(-1);
  }

  // ------------------------------------------------------------- junctions --
  private width(m: number) { return this.net.sort[this.net.start[m]] === BIKE ? 0.45 : 1; }

  /** Where the paths of two movements come close: distances along the first and the second, or null. */
  private clash(m: number, k: number): Conflict | null {
    const lo = Math.min(m, k), hi = Math.max(m, k), id = lo * this.net.moves + hi;
    let c = this.clashes.get(id);
    if (c === undefined) {
      if (this.clashes.size > 30000) this.clashes.clear();
      const P = this.net.curve(lo), Q = this.net.curve(hi), w = this.width(lo) + this.width(hi), touch = w * 1.02, near = w * 1.24;
      let min = 1e9, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (let s = 0, i = 0; ; s = Math.min(P.len, s + 0.8)) {
        i = piece(P, s, i);
        const f = (s - P.s[i]) / (P.s[i + 1] - P.s[i] || 1), x = P.x[i] + (P.x[i + 1] - P.x[i]) * f, z = P.z[i] + (P.z[i + 1] - P.z[i]) * f;
        for (let j = 0; j + 1 < Q.n; j++) {
          const ex = Q.x[j + 1] - Q.x[j], ez = Q.z[j + 1] - Q.z[j], t = Math.max(0, Math.min(1, ((x - Q.x[j]) * ex + (z - Q.z[j]) * ez) / (ex * ex + ez * ez || 1))), d = Math.hypot(x - Q.x[j] - ex * t, z - Q.z[j] - ez * t);
          if (d < min) min = d;
          if (d < near) { const u = Q.s[j] + (Q.s[j + 1] - Q.s[j]) * t; if (s < a0) a0 = s; if (s > a1) a1 = s; if (u < b0) b0 = u; if (u > b1) b1 = u; }
        }
        if (s >= P.len) break;
      }
      c = min < touch ? { a0, a1, b0, b1 } : null;
      this.clashes.set(id, c);
    }
    return c && m > k ? { a0: c.b0, a1: c.b1, b0: c.a0, b1: c.a1 } : c;
  }

  /** How far two movements from the same way run together before they part; far below 0 if they start in different lanes. */
  private together(m: number, k: number) {
    if (m === k) return 1e9;
    const id = Math.min(m, k) * this.net.moves + Math.max(m, k);
    let l = this.shared.get(id);
    if (l === undefined) {
      if (this.shared.size > 30000) this.shared.clear();
      const P = this.net.curve(m), Q = this.net.curve(k), w = this.width(m) + this.width(k);
      l = -1e9;
      for (let s = 0; s <= Math.min(P.len, Q.len); s += 0.8) {
        const i = piece(P, s), j = piece(Q, s), f = (s - P.s[i]) / (P.s[i + 1] - P.s[i] || 1), g = (s - Q.s[j]) / (Q.s[j + 1] - Q.s[j] || 1);
        if (Math.hypot(P.x[i] + (P.x[i + 1] - P.x[i]) * f - Q.x[j] - (Q.x[j + 1] - Q.x[j]) * g, P.z[i] + (P.z[i + 1] - P.z[i]) * f - Q.z[j] - (Q.z[j + 1] - Q.z[j]) * g) > w) break;
        l = s + 0.8;
      }
      this.shared.set(id, l);
    }
    return l;
  }

  /** 2 may simply go, 1 gives way to those, 0 has stopped at a sign. */
  private rank(m: number) { const c = this.net.ctrl[this.net.start[m]]; return c === STOP ? 0 : this.net.turn[m] === LEFT ? 1 : 2; }
  /** The same, or -1 for those who have to wait for their light. */
  private right(m: number) { const c = this.net.ctrl[this.net.start[m]]; return (c === NS || c === EW) && light(this.time, c) ? -1 : this.rank(m); }

  /** Distance from the middle of a car to the start of the junction ahead. */
  private ahead(c: Car) { return c.crossing ? c.curve!.len - c.s + c.path.len : c.path.len - c.s; }

  /** Is there room for the car on the far side? */
  private room(c: Car, J: number) {
    const N = this.net, out = N.out[c.move], w = N.way[out], P = N.path(out), first = P.r[0];
    let free = 1e9, v = 99;
    for (let q = this.onWay[w]; q >= 0; q = this.nextWay[q]) {
      const o = this.cars[q];
      if (o === c || o.r < first - 3 || Math.abs(o.d - N.offset(out, o.r)) > c.hw + o.hw + 0.2) continue;
      const g = o.r - o.len / 2 - first;
      if (g < free) { free = g; v = o.v; }
    }
    if (free > 60) return true;
    for (let e = this.atJoint[J]; e >= 0; e = this.nextJoint[e]) {
      const o = this.cars[e >> 1];
      if (o === c || (e & 1 ? o.past : o.leave ? o.move : -1) < 0) continue;
      const m = e & 1 ? o.past : o.move;
      if (N.way[N.out[m]] === w && (o.crossing || !(e & 1))) free -= o.len + GAP;
    }
    return free > c.len + 1.5 || (v > 4 && free > c.len * 0.5);
  }

  /** Decide whether a car may cross the junction ahead. */
  private ask(c: Car, J: number, stop: number) {
    const N = this.net, m = c.move, t = N.start[m], ctl = N.ctrl[t], turn = N.turn[m];
    if (ctl === NS || ctl === EW) {
      const col = light(this.time, ctl);
      if (col === 2 || (col === 1 && !(stop < (c.v * c.v) / 6.8 + 0.4 || (turn === LEFT && c.waited > 1.5 && stop < 2.4)))) return false;
    } else if (ctl === STOP && c.waited < 0.7) return false;
    if (ctl === MERGE) return true;
    if (!this.room(c, J)) return false;
    for (const o of this.around) if (N.way[N.out[m]] === (N.way[o.track] ^ 1) && Math.abs(o.x - c.x) + Math.abs(o.z - c.z) < 70) return false; // someone is on that side of the street right now
    const mine = this.right(m), D = this.ahead(c), careful = mine < 2;
    for (let e = this.atJoint[J]; e >= 0; e = this.nextJoint[e]) {
      const o = this.cars[e >> 1];
      if (o === c) continue;
      const inside = e & 1, k = inside ? o.past : o.move;
      if (k < 0) continue;
      const z = this.clash(m, k);
      if (!z || N.way[N.start[k]] === N.way[t]) continue;
      const at = inside ? o.pastS : -this.ahead(o);
      if (inside || o.leave) {
        if ((!careful && this.rank(k) < 2) || at - o.len / 2 > z.b1) continue;
        // Someone is crossing: go only if they will be gone. Where three streets meet, two of them have green at once.
        const gone = (z.b1 + o.len / 2 - at) / Math.max(1.5, o.v), here = (z.a0 - c.len / 2 + D) / Math.max(4, c.v);
        if (gone + 0.4 > here) return false;
        continue;
      }
      const theirs = this.right(k);
      if (theirs < 0) continue;
      if (theirs > mine) {
        const far = z.a1 + c.len / 2 + D, need = c.v > 6 ? far / c.v : (-c.v + Math.sqrt(c.v * c.v + 2 * 1.7 * far)) / 1.7, come = (z.b0 - o.len / 2 - at) / Math.max(3.5, o.v);
        if (come < need + (c.waited > 20 ? 0.5 : 1.3) && !(o.v < 0.3 && o.still > 2)) return false;
      } else if (theirs === mine && !mine && o.waited > 0.3 && o.since < c.since) return false;
    }
    return true;
  }

  // ---------------------------------------------------------------- driving --
  private lists() {
    const { cars, net: N, onWay, atJoint } = this;
    if (this.nextWay.length < cars.length) { this.nextWay = new Int32Array(cars.length + 64); this.nextJoint = new Int32Array((cars.length + 64) * 2); }
    for (const w of this.usedWays) onWay[w] = -1;
    for (const j of this.usedJoints) atJoint[j] = -1;
    this.usedWays.length = this.usedJoints.length = 0;
    const join = (e: number, J: number) => { if (J === 65535) return; if (atJoint[J] < 0) this.usedJoints.push(J); this.nextJoint[e] = atJoint[J]; atJoint[J] = e; };
    this.around.length = 0;
    for (let k = 0; k < cars.length; k++) {
      const c = cars[k], w = N.way[c.track];
      if (c.aside) this.around.push(c);
      if (!c.crossing) { if (onWay[w] < 0) this.usedWays.push(w); this.nextWay[k] = onWay[w]; onWay[w] = k; }
      if (c.move >= 0 && (this.ahead(c) < 90 || c.leave)) join(k * 2, N.joint(w));
      if (c.past >= 0) join(k * 2 + 1, N.joint(N.way[N.start[c.past]]));
    }
  }

  // What the car being looked at may do: least acceleration so far, free distance ahead of its bumper, speed, wanted speed.
  private least = 0; private free = 0; private v = 0; private v0 = 0;
  private behind(gap: number, u: number, s0 = GAP) { const q = follow(this.v, this.v0, gap, u, s0); if (q < this.least) this.least = q; if (gap < this.free) this.free = gap; }

  /** Acceleration a car wants. Also sets `free`. */
  private drive(c: Car, dt: number) {
    const N = this.net, P = c.crossing ? c.curve! : c.path, v = (this.v = c.v), way = N.way[c.track], quick = N.kind[way >> 1] <= RAMP;
    const i = piece(P, c.s, c.i), rest = P.len - c.s, J = c.move < 0 ? 65535 : N.joint(way);
    let limit = N.limit[way >> 1];
    if (N.kind[way >> 1] === RAMP && !c.crossing) limit = Math.max(limit, N.joins(c.track) * Math.min(1, 1.15 - rest / 260)); // up to the speed of the fast road before joining it
    let v0 = Math.min(pace(P, c.s, i), limit * 1.12);
    const Q = c.crossing ? c.path : c.move >= 0 ? N.curve(c.move) : null;
    if (Q) v0 = Math.min(v0, Math.sqrt(Q.cap[0] ** 2 + 3.4 * rest));
    v0 *= c.zeal;
    if (c.aside) v0 = Math.min(v0, Math.sqrt(25 + 3.4 * Math.max(0, c.swing[0] - c.s)));
    if (c.kind === CYCLE) v0 = Math.min(v0, 5.6 * c.zeal); else if (c.kind === BUS) v0 = Math.min(v0 * 0.88, 11.5);
    this.v0 = Math.max(0.6, v0);
    this.free = 1e9;
    this.least = A * (1 - (v / this.v0) ** 4);
    const look = (v * v) / 6 + 18;

    // Whoever is ahead in the lane.
    let first = true;
    if (!c.crossing) for (let q = this.onWay[way]; q >= 0; q = this.nextWay[q]) {
      const o = this.cars[q], dr = o.r - c.r;
      if (o === c || dr < 0 || (dr === 0 && o.id < c.id) || dr > look + 9) continue;
      const l = (c.len + o.len) / 2, w = c.hw + o.hw + 0.22;
      if (Math.abs(N.offset(c.track, o.r) - o.d) < w || Math.abs(N.offset(c.track, o.r - l) - o.d) < w) { this.behind(dr - l, o.v); if (!o.leave) first = false; }
    }
    // Someone from another lane who is going around something.
    for (const o of this.around) {
      if (o === c || (!c.crossing && N.way[o.track] === way) || Math.abs(o.y - c.y) > 3) continue;
      const dx = o.x - c.x, dz = o.z - c.z, f = dx * c.hx + dz * c.hz, w = c.hw + o.hw + 0.35;
      if (f < 0 || f > look + 60) continue;
      const back = (o.bx - c.x) * c.hx + (o.bz - c.z) * c.hz - c.len / 2, side = (o.bz - c.z) * c.hx - (o.bx - c.x) * c.hz; // where it is back in its lane
      if (back > 0 && c.hx * o.hx + c.hz * o.hz < -0.3) { if (Math.abs(side + o.aside / 2) < o.aside / 2 + w) this.behind(back - 0.5, 0, 1); } else if (Math.abs(dz * c.hx - dx * c.hz) < w) this.behind(f - (c.len + o.len) / 2 - 1.5, 0, 1);
    }
    // Whoever is on the junction from the same street, then the lane beyond it.
    const m = c.crossing ? c.past : c.move, near = c.crossing ? -c.s : rest;
    if (m >= 0 && near < look) {
      const t = N.start[m], from = N.way[t], out = N.out[m], line = N.curve(m), merge = N.ctrl[t] === MERGE;
      for (let e = this.atJoint[N.joint(from)]; e >= 0; e = this.nextJoint[e]) {
        const o = this.cars[e >> 1], inside = e & 1, k = inside ? o.past : o.move;
        if (o === c || k < 0) continue;
        const same = N.way[N.start[k]] === from, there = inside ? o.pastS : -this.ahead(o);
        if (same && inside && near + there > 0 && (k === m || there - o.len / 2 < this.together(m, k))) this.behind(near + there - (c.len + o.len) / 2, o.v);
        else if (k !== m && (merge || (same && (inside || o.leave) && N.way[N.out[k]] === N.way[out]))) this.zip(c, m, -near, o, k, !!inside, there, line.len);
      }
      if (near + line.len < look + 9) {
        const w = N.way[out], base = near + line.len - N.path(out).r[0];
        for (let q = this.onWay[w]; q >= 0; q = this.nextWay[q]) {
          const o = this.cars[q], g = base + o.r;
          if (o !== c && g > 0 && g < look + 9 && Math.abs(N.offset(out, o.r) - o.d) < c.hw + o.hw + 0.22) this.behind(g - (c.len + o.len) / 2, o.v);
        }
      }
    }

    // The junction ahead: ask for leave in time, give it back when the light changes, else stop at the line.
    if (J !== 65535) {
      const D = this.ahead(c), stop = D - c.len / 2, ctl = N.ctrl[c.track];
      if (v < 0.35 && stop < 2.6) { if (!c.waited) c.since = this.time; c.waited += dt; } else if (v > 1.2) c.waited = 0;
      if (c.leave && (ctl === NS || ctl === EW) && stop > 0) {
        const col = light(this.time, ctl);
        if ((col === 1 && stop > (v * v) / 6.4 + 0.5 && !(N.turn[c.move] === LEFT && stop < 2.4)) || (col === 2 && stop > (v * v) / 16)) c.leave = false;
      }
      if (c.leave && c.bar < stop - 1 && v < 1) c.leave = false; // not going anywhere
      if (!c.leave && first && c.bar > stop - 1 && stop < (ctl === MERGE ? 5 * Math.max(4, v) : (v * v) / 3.6 + 9) && this.ask(c, J, stop)) { c.leave = true; c.rank = this.order++; }
      if (!c.leave) this.behind(stop - 0.05, 0, 0.3); else if (stop < look && ctl !== MERGE) this.wait(c, c.move, -D, c.rank, J);
    }
    if (c.crossing && N.ctrl[N.start[c.past]] !== MERGE) this.wait(c, c.past, c.s, c.pastRank, N.joint(N.way[N.start[c.past]]));

    // The player and people on foot.
    let you = false, bar = 1e9, wait = false;
    const reach = Math.min(110, (v * v) / 5 + 14 + c.len * 0.3);
    for (const o of this.obstacles) {
      const dx = o.x - c.x, dz = o.z - c.z;
      if (dx * dx + dz * dz > (reach + 8) ** 2 || Math.abs(o.y - c.y) > 2.6) continue;
      let g = this.blocked(c, o, reach);
      if (o.left && g < 1e8 && !c.aside && !c.crossing && this.pass(c)) g = this.blocked(c, o, reach);
      if (g > 1e8) continue;
      const u = Math.max(0, o.vx * c.hx + o.vz * c.hz), room = 4.6 + 0.3 * c.len;
      this.behind(g - 0.6, u, o.gap ? o.gap + 0.3 * c.len : 1);
      if (o.you && g < bar) bar = g;
      if (o.left && !c.aside) { wait = true; this.least = Math.min(this.least, Math.max(-4, follow(v, this.v0, Math.max(0.3, g - room), 0, 0.3))); } // far enough to swing out later
      else if (o.you && v < 1.2 && u < 1.5 && g < 7) you = true;
    }
    c.bar = bar;
    c.stuck = wait && v < 0.3 ? c.stuck + dt : 0;
    if (c.aside && c.s - 0.3 * c.len > c.swing[3]) c.aside = 0;
    if (you) c.held += dt; else if (v > 1.5) { c.held = 0; c.honked = false; }
    if (c.held > 3.2 && !c.honked) { c.honked = true; this.onHonk(c); }
    return Math.max(quick ? -6 : -8, this.least);
  }

  /** Two streams into one lane, or side by side where there is no room for both. Whoever is in it goes on; before that,
   *  whoever got leave first. The other falls in behind. */
  private zip(c: Car, m: number, at: number, o: Car, k: number, inside: boolean, there: number, len: number) {
    const N = this.net, z = this.clash(m, k), v = this.v, l = (c.len + o.len) / 2;
    if (!z || (z.a0 < 1.5 && z.b0 < 1.5 && N.start[k] === N.start[m]) || there - o.len / 2 > z.b1 || at - c.len / 2 > z.a1) return;
    const mine = z.a0 - at, theirs = z.b0 - there, d = N.out[k] === N.out[m] ? len - at - (N.curve(k).len - there) : mine - theirs, me = mine < c.len / 2, they = theirs < o.len / 2;
    if (me && (!they || d < 0 || (d === 0 && o.id > c.id))) return;
    if (!they && (inside ? o.pastRank : o.leave ? o.rank : 1e12) >= (c.crossing ? c.pastRank : c.leave ? c.rank : 1e12)) return;
    if (!they && theirs / Math.max(3, o.v) > mine / Math.max(3, v) + 2.2) return; // long gone by then
    const gap = they || d > 0 ? Math.max(1.2, d - l + 0.65 * v) : Math.max(0.1, mine - c.len / 2 - 0.5); // closer than usual, for now
    this.least = Math.min(this.least, Math.max(mine < 30 ? -6 : -3, follow(v, this.v0, gap, they || d > 0 ? o.v : 0)));
  }

  /** Stop short of the paths of everyone who got leave earlier and has not passed yet. */
  private wait(c: Car, m: number, at: number, rank: number, J: number) {
    const N = this.net, way = N.way[N.start[m]];
    for (let e = this.atJoint[J]; e >= 0; e = this.nextJoint[e]) {
      const o = this.cars[e >> 1], inside = e & 1;
      if (o === c || !(inside || o.leave)) continue;
      const k = inside ? o.past : o.move, their = inside ? o.pastRank : o.rank;
      if (k < 0 || k === m || their > rank) continue;
      const z = this.clash(m, k);
      if (!z || (N.way[N.start[k]] === way && ((z.a0 < 1.5 && (c.kind === CYCLE) === (o.kind === CYCLE)) || N.way[N.out[k]] === N.way[N.out[m]]))) continue;
      const s = inside ? o.pastS : -this.ahead(o);
      if (s - o.len / 2 > z.b1) continue;
      const gap = z.a0 - at - c.len / 2 - 0.3;
      if (gap < -0.6) continue; // already in it
      // No need to slow down if they will be gone by then.
      if ((z.b1 + o.len / 2 - s) / Math.max(2.5, o.v) + 0.35 < gap / Math.max(3, c.v)) continue;
      this.behind(gap, 0, 0.4);
    }
  }

  /** The line a car is on, the one after it, and the one after that. */
  private lineAt(c: Car, k: number): Path | null {
    const N = this.net;
    if (c.crossing) return k === 0 ? c.curve : k === 1 ? c.path : c.move >= 0 && k === 2 ? N.curve(c.move) : null;
    return k === 0 ? c.path : c.move < 0 ? null : k === 1 ? N.curve(c.move) : k === 2 ? N.path(N.out[c.move]) : null;
  }

  /** Something was left in the lane. Swing out around it if there is pavement to the left, nobody comes, and there is room before the
   *  next corner. */
  private pass(c: Car): boolean {
    const N = this.net, P = c.path, way = N.way[c.track], k = c.len / 2;
    let a = 1e9, b = -1e9, out = 0;
    for (const o of this.obstacles) {
      if (!o.left || Math.abs(o.y - c.y) > 2.6) continue;
      let best = 5, s = 0, side = 0;
      for (let i = c.i; i + 1 < P.n && P.s[i] < c.s + 70; i++) {
        const dx = P.x[i + 1] - P.x[i], dz = P.z[i + 1] - P.z[i], l = P.s[i + 1] - P.s[i] || 1, f = Math.max(0, Math.min(1, ((o.x - P.x[i]) * dx + (o.z - P.z[i]) * dz) / (l * l))), ex = o.x - P.x[i] - dx * f, ez = o.z - P.z[i] - dz * f, q = Math.hypot(ex, ez);
        if (q < best) { best = q; s = P.s[i] + l * f; side = (ez * dx - ex * dz) / l; }
      }
      if (best < 5) { a = Math.min(a, s - o.r); b = Math.max(b, s + o.r); out = Math.max(out, c.hw + 0.58 + o.r - side); }
    }
    const front = c.s + 0.3 * c.len, from = a - k, to = b + k, end = Math.min(to + out * 3 + 3, P.len - 1);
    if (!out || from - front < out * 1.35 || end - to < out * 1.7) return false;
    // Pavement: further lanes of this direction, or those of the other one.
    const r = c.r + (a + b) / 2 - c.s;
    let edge = c.d;
    for (let t = N.first(way), n = t + N.count(way); t < n; t++) if (N.sort[t] !== BIKE) edge = Math.min(edge, N.offset(t, r));
    for (let t = N.first(way ^ 1), n = t + N.count(way ^ 1); t >= 0 && t < n; t++) if (N.sort[t] !== BIKE) edge = Math.min(edge, -N.offset(t, N.length[way >> 1] - r));
    if (N.offset(c.track, r) - out < edge - 0.5) return false;
    for (const o of this.cars) {
      if (o === c || Math.abs(o.y - c.y) > 3) continue;
      const dx = o.x - c.x, dz = o.z - c.z, f = dx * c.hx + dz * c.hz, side = dz * c.hx - dx * c.hz, same = o.hx * c.hx + o.hz * c.hz, l = k + o.len / 2;
      if (o.crossing && N.way[o.track] === (way ^ 1) && Math.hypot(dx, dz) < end - c.s + 25) return false; // about to turn in here
      if (Math.abs(side + out / 2) > out / 2 + c.hw + o.hw + 0.5) continue;
      if (same < -0.3) { if (f > -l && f < end - c.s + l + 3 + o.v * 0.7 + (o.v * o.v) / 4.5) return false; } // coming towards us, and could not stop in time
      else if (same < 0.3) { if (Math.abs(f) < to - c.s + 10) return false; } else if (f < 0) { if (side < -0.9 && f > -l - 3 - Math.max(0, o.v - 2) * 3) return false; } // passing us
      else if (f - l < end - c.s + 2 && o.v < 5) return false;
    }
    const S = c.swing;
    S[0] = Math.max(front, from - out * 3 - 3); S[1] = from; S[2] = to; S[3] = end;
    at(P, end, this.p);
    c.bx = this.p[0]; c.bz = this.p[1];
    c.aside = out;
    return true;
  }

  /** How far left of its line a car is at a point of its lane while it goes around something. */
  private shift(c: Car, P: Path, s: number) {
    if (!c.aside || P !== c.path) return 0;
    const S = c.swing, t = Math.max(0, Math.min(1, s < S[1] ? (s - S[0]) / (S[1] - S[0] || 1) : (S[3] - s) / (S[3] - S[2] || 1)));
    return c.aside * t * t * (3 - 2 * t);
  }

  /** Free distance to an obstacle on the path ahead, or a large number. */
  private blocked(c: Car, o: Obstacle, reach: number) {
    const need = c.hw + o.r + 0.42, half = c.len / 2, dx = o.x - c.x, dz = o.z - c.z, f0 = dx * c.hx + dz * c.hz, l0 = Math.abs(dz * c.hx - dx * c.hz);
    if (o.left && f0 < half + 0.3 && l0 > c.hw + o.r - 0.1) return 1e9; // it stands beside the car, and stays there
    if (f0 > -half - o.r && f0 < half + o.r && l0 < c.hw + o.r + 0.12) return 0; // beside the car, or on it
    if (f0 < 0) return 1e9;
    const v = Math.max(c.v, 2.5);
    let k = 0, P = this.lineAt(c, 0)!, s = c.s, i = c.i, gone = 0;
    while (gone < reach) {
      const step = gone < 12 ? 1 : 2;
      gone += step; s += step;
      if (s > P.len) {
        const n = this.lineAt(c, ++k);
        if (!n) return 1e9;
        s -= P.len; P = n; i = 0;
      }
      i = piece(P, s, i);
      const l = P.s[i + 1] - P.s[i] || 1, f = (s - P.s[i]) / l, q = this.shift(c, P, s) / l, ex = P.x[i + 1] - P.x[i], ez = P.z[i + 1] - P.z[i], x = P.x[i] + ex * f + ez * q, z = P.z[i] + ez * f - ex * q, t = Math.min(1.6, gone / v);
      const now = (o.x - x) ** 2 + (o.z - z) ** 2 < need * need;
      if (now || (o.x + o.vx * t - x) ** 2 + (o.z + o.vz * t - z) ** 2 < need * need) return Math.max(0, gone - half - (now ? 0.7 : 1.2));
    }
    return 1e9;
  }

  /** One step of everything. */
  step(dt: number) {
    this.lists();
    for (const c of this.cars) {
      const a = this.drive(c, dt), was = c.v, stop = c.move >= 0 && !c.crossing ? c.path.len - c.s - c.len / 2 : 1;
      c.a += (a - c.a) * Math.min(1, dt * (a < c.a ? 14 : 5));
      if (a < -5 || this.free < 1) c.a = a;
      c.v = Math.max(0, Math.min(c.v + c.a * dt, 34));
      // Whatever happens, never into the one ahead.
      const most = Math.max(0, this.free - 0.12) / Math.max(dt, 1e-3);
      if (c.v > most) c.v = most;
      if (c.v < 0.05 && c.a <= 0.02) c.v = 0;
      c.still = c.v < 0.1 ? c.still + dt : 0;
      const go = c.v * dt;
      c.s += go; c.spin += go; c.age += dt;
      if (c.past >= 0) { c.pastS += go; if (!c.crossing && c.pastS - c.len / 2 > c.pastLine!.len + 0.4) c.past = -1; }
      c.brake = c.v < 0.2 || (c.a < -0.55 && was > c.v) ? 1 : 0;
      if (stop > 0 && stop - go <= 0) { const k = this.net.ctrl[c.track]; if ((k === NS || k === EW) && light(this.time, k) === 2) this.faults.red++; }
      this.next(c);
      if (!c.crossing && c.s > GONE && this.net.shut[this.net.way[c.track]]) c.live = false;
      this.pose(c, dt);
    }
    for (let k = this.cars.length - 1; k >= 0; k--) if (!this.cars[k].live) this.drop(k);
  }

  /** Move on to the curve or the next lane when a line ends. */
  private next(c: Car) {
    const N = this.net;
    if (!c.crossing && c.s > c.path.len) {
      if (c.move < 0) { c.live = false; return; }
      c.s -= c.path.len;
      c.past = c.move; c.pastS = c.s; c.pastRank = c.rank; c.curve = c.pastLine = N.curve(c.move);
      c.crossing = true; c.i = 0;
      this.plan(c, N.out[c.move]);
    }
    if (c.crossing && c.s > c.curve!.len) { c.s -= c.curve!.len; c.crossing = false; c.i = 0; }
  }

  /** Pick the lane for the next stretch and what to do at its end. */
  plan(c: Car, through: number) {
    const N = this.net, w = N.way[through], base = N.base[through], bike = c.kind === CYCLE, a = N.first(w), b = a + N.count(w), here = N.kind[w >> 1];
    let sum = 0, track = through, move = -1;
    // Past the edge of the map a big street may lead only into closed ones. Cars turn the corner there all the same, and are gone behind it: see `whole`.
    for (let any = 0; any < (here <= MAIN ? 2 : 1) && move < 0; any++) for (let t = a; t < b; t++) {
      if ((N.sort[t] === BIKE) !== bike || N.base[t] !== base) continue;
      for (let m = N.m0[t]; m < N.m0[t + 1]; m++) {
        const o = N.out[m], k = N.kind[N.way[o] >> 1];
        if (this.shut.size && this.shut.has(N.way[o])) continue;
        if (!any && (N.shut[N.way[o]] || N.dead[o])) continue; // road works
        let q = bike ? (N.painted[o] ? 6 : k === SIDE ? 0.6 : 1) * (N.turn[m] === AHEAD ? 3 : 0.7) : LURE[k] * (N.turn[m] === AHEAD ? (N.same[m] ? 7 : 3) : N.turn[m] === LEFT ? 0.8 : 1);
        if (c.kind === BUS) q = N.turn[m] === AHEAD ? (N.same[m] ? 1000 : 5) : 0.0001 * N.curve(m).len; // a bus keeps to its street
        if (here === FAST && k === RAMP) q = 0.35;
        if (here === SIDE && k === SIDE && !bike) q *= 5;
        sum += q;
        if (this.rnd() * sum < q) { move = m; track = t; }
      }
    }
    c.track = track; c.move = move; c.path = N.path(track);
    c.leave = false; c.waited = 0; c.aside = 0;
    const turn = move < 0 ? AHEAD : N.turn[move];
    c.blink = 0;
    if (turn !== AHEAD && here !== FAST && here !== RAMP) c.blink = turn === LEFT ? -2 : 2; // 2 means later, near the corner
  }

  private p: [number, number] = [0, 0];
  /** Point on the car's line some way ahead of or behind its middle. */
  private along(c: Car, o: number): [number, number] {
    let P = c.crossing ? c.curve! : c.path, s = c.s + o;
    if (s > P.len) { const n = this.lineAt(c, 1); if (n) { s -= P.len; P = n; } } else if (s < 0) {
      const n = c.past < 0 ? null : c.crossing ? this.net.path(this.net.start[c.past]) : c.pastLine;
      if (n) { s += n.len; P = n; }
    }
    const i = piece(P, s, P === c.path || P === c.curve ? c.i : 0), l = P.s[i + 1] - P.s[i] || 1, f = (s - P.s[i]) / l, q = this.shift(c, P, s) / l, dx = P.x[i + 1] - P.x[i], dz = P.z[i + 1] - P.z[i];
    this.p[0] = P.x[i] + dx * f + dz * q; this.p[1] = P.z[i] + dz * f - dx * q;
    return this.p;
  }

  /** Put the body on the road: both axles on the line, wheels on the ground. */
  pose(c: Car, dt: number) {
    const P = c.crossing ? c.curve! : c.path, e = c.len * (c.kind === BUS ? 0.27 : 0.3);
    c.i = piece(P, c.s, c.i);
    const f = Math.max(0, Math.min(1, (c.s - P.s[c.i]) / (P.s[c.i + 1] - P.s[c.i] || 1)));
    c.r = P.r[c.i] + (P.r[c.i + 1] - P.r[c.i]) * f; c.d = P.d[c.i] + (P.d[c.i + 1] - P.d[c.i]) * f - this.shift(c, P, c.s);
    let q = this.along(c, e);
    const fx = q[0], fz = q[1];
    q = this.along(c, -e);
    const bx = q[0], bz = q[1], l = Math.hypot(fx - bx, fz - bz) || 1, ox = c.hx, oz = c.hz;
    c.hx = (fx - bx) / l; c.hz = (fz - bz) / l;
    c.x = (fx + bx) / 2; c.z = (fz + bz) / 2;
    c.yaw = Math.atan2(-c.hx, -c.hz);
    // Along bridges the height comes from the profile of the road: the ground next to their ends is rough.
    const up = this.deck(c, 0), near = up ?? this.edge, a = this.height(fx, fz, near, up === null), b = this.height(bx, bz, near, up === null), y = (a + b) / 2;
    let rise = a - b;
    if (up === null) { c.y = y; c.lift = null; } else {
      c.lift = c.lift === null ? (dt > 0 ? c.y - up : y - up) : c.lift + (y - up - c.lift) * (1 - Math.exp(-2.6 * dt));
      c.y = up + c.lift;
      const u = this.deck(c, e), w = this.deck(c, -e);
      if (u !== null && w !== null) rise = u - w;
    }
    const lean = c.kind === CYCLE ? 0 : Math.max(-0.018, Math.min(0.03, -c.a * 0.006)), k = dt > 0 ? 1 - Math.exp(-7 * dt) : 1, turn = dt > 0 ? (ox * c.hz - oz * c.hx) / dt : 0;
    c.pitch += (Math.atan2(rise, l) - lean - c.pitch) * k;
    c.roll += ((c.kind === CYCLE ? 1 : -0.16) * Math.max(-0.35, Math.min(0.35, (turn * c.v) / 9.8)) - c.roll) * k;
  }

  /** Height of the bridge under a car, o metres ahead of its middle, or null on the ground. */
  private deck(c: Car, o: number): number | null {
    const N = this.net, way = N.way[c.track];
    this.edge = null;
    if (!c.crossing) return N.deck(way, c.r + o);
    const start = N.start[c.past], last = N.path(start), from = N.deck(N.way[start], last.r[last.n - 1]), to = N.deck(way, c.path.r[0]), f = Math.max(0, Math.min(1, (c.s + o) / c.curve!.len));
    if (from !== null && to !== null) return from + (to - from) * f;
    this.edge = from ?? to;
    return null;
  }

  /** Where a bridge ends in a junction: its height there, as a hint. */
  private edge: number | null = null;
  /** Ground, bridge or plate under a wheel: the highest near `up`. */
  private height(x: number, z: number, up: number | null, rough = false) {
    const W = this.world, s = W.surface(x, z);
    if (up === null) return s.water ? 0 : s.y;
    this.up = up; this.tol = rough ? 2.2 : 1.1;
    this.top = !s.water && Math.abs(s.y - up) < this.tol ? s.y : -1e9;
    W.chunkAt(x, z)?.decks?.each(x, z, this.take);
    W.walks.each(x, z, this.take);
    return this.top > -1e8 ? this.top : rough && !s.water ? s.y : up;
  }
  private up = 0; private top = 0; private tol = 1.1;
  private take = (h: number) => { if (Math.abs(h - this.up) < this.tol && h > this.top) this.top = h; };

  // ------------------------------------------------------------- population --
  /** Make room for a new car on a track at distance s. Null if something is in the way. */
  put(track: number, s: number, kind: number): Car | null {
    const N = this.net, [len, hw] = SIZE[kind], c = this.pool.pop() ?? new Car(), no = () => { this.pool.push(c); return null; };
    c.kind = kind; c.len = len; c.hw = hw;
    const at = N.path(track), i0 = piece(at, s), r = at.r[i0] + ((at.r[i0 + 1] - at.r[i0]) * (s - at.s[i0])) / (at.s[i0 + 1] - at.s[i0] || 1), w = N.way[track];
    this.plan(c, track); // which may be a turn lane that branches off this one
    const P = c.path;
    let i = 0;
    while (i < P.n - 2 && P.r[i + 1] < r) i++;
    const f = Math.max(0, Math.min(1, (r - P.r[i]) / (P.r[i + 1] - P.r[i] || 1))), d = P.d[i] + (P.d[i + 1] - P.d[i]) * f;
    c.s = P.s[i] + (P.s[i + 1] - P.s[i]) * f; c.i = i;
    if (c.s < len * 0.6 || c.s > P.len - len * 0.5 - 0.4) return no();
    if (N.kind[w >> 1] <= RAMP && ((c.s < 45 && !this.gate(w)) || (c.move >= 0 && P.len - c.s < 95))) return no(); // not where streams merge
    let v = Math.min(N.limit[w >> 1], pace(P, c.s, i)) * (kind === CYCLE ? 0.45 : kind === BUS ? 0.8 : 0.92);
    const x = P.x[i] + (P.x[i + 1] - P.x[i]) * f, z = P.z[i] + (P.z[i + 1] - P.z[i]) * f;
    for (const o of this.cars) {
      if (!o.crossing && N.way[o.track] === w) {
        if (Math.min(Math.abs(o.d - d), Math.abs(o.d - N.offset(c.track, o.r))) > hw + o.hw + 0.3) continue;
        const g = Math.abs(o.r - r) - (len + o.len) / 2, back = o.r > r ? v : o.v;
        if (g < 5 + back * 0.9) return no();
        if (o.r > r) v = Math.min(v, Math.sqrt(o.v * o.v + 3 * (g - 3)));
      } else if (Math.abs(o.x - x) < 16 && Math.abs(o.z - z) < 16 && Math.abs(o.y - c.y) < 40) { if (o.crossing ? c.s < 22 || P.len - c.s < 22 : Math.hypot(o.x - x, o.z - z) < (len + o.len) / 2 && Math.abs(o.hx) < 2 && !this.beside(o, x, z)) return no(); }
    }
    const stop = P.len - c.s - len / 2, ctl = N.ctrl[c.track];
    if (c.move >= 0 && ctl !== FREE && ctl !== MERGE && !((ctl === NS || ctl === EW) && light(this.time, ctl) === 0)) v = Math.min(v, Math.sqrt(Math.max(0, 3.4 * (stop - 1))));
    c.id = this.ids++; c.live = true;
    c.crossing = false; c.past = -1; c.pastS = 0; c.pastLine = c.curve = null; c.held = 0; c.honked = false; c.still = 0; c.bar = 1e9; c.stuck = 0; c.age = 0; c.spin = this.rnd() * 6; c.a = 0; c.pitch = 0; c.roll = 0; c.route = 0; c.brake = 0;
    c.zeal = 0.9 + 0.17 * this.rnd();
    c.v = v; c.lift = null;
    this.pose(c, 0);
    this.cars.push(c);
    return c;
  }
  /** Does a way come in from beyond the edge of the map? */
  gate(way: number) { return this.net.joint(way ^ 1) === 65535; }
  /** How much of a car there is to see near the edge of the map, where it comes from nowhere or goes there. */
  whole(c: Car) { const w = this.net.way[c.track]; return c.crossing ? 1 : Math.max(0, Math.min(1, c.move < 0 ? (c.path.len - c.s) / 30 : 1, this.gate(w) ? c.s / 30 : 1, this.net.shut[w] ? (GONE - c.s) / 18 : 1)); }
  /** A car on another street that merely runs next to this point. */
  private beside(o: Car, x: number, z: number) { return Math.abs((x - o.x) * -o.hz + (z - o.z) * o.hx) > o.hw + 1.2; }

  private drop(k: number) { const c = this.cars[k]; c.live = false; this.pool.push(c); this.cars[k] = this.cars[this.cars.length - 1]; this.cars.pop(); }
  remove(c: Car) { const k = this.cars.indexOf(c); if (k >= 0) this.drop(k); }
  clear() { for (const c of this.cars) { c.live = false; this.pool.push(c); } this.cars.length = 0; for (const w of this.usedWays) this.onWay[w] = -1; for (const j of this.usedJoints) this.atJoint[j] = -1; this.usedWays.length = this.usedJoints.length = 0; }

  /** Relative traffic on a way per metre of lane. */
  static load(kind: number) { return LOAD[kind]; }
}
export { DRIVE, FAST, MAIN, MINOR, RAMP, SIDE };
