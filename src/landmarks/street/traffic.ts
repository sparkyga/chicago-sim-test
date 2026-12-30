import type { World } from '../../world/world';
import { AXLES } from '../../render/bodies';
import { CARS } from '../../world/palette';
import { JOBS, MAIL } from './rigs';
import { AHEAD, BIKE, DRIVE, FAST, LEFT, MAIN, MERGE, MINOR, RAMP, RIGHT, SIDE, SIGNAL, STOP, THROUGH, TURN_L, at, light, pace, piece, type BusStop, type Net, type Path } from './net';

export const SEDAN = 0, SUV = 1, VAN = 2, TAXI = 3, BUS = 4, CYCLE = 5;
/** Length, half width and axles of a vehicle. */
const size = (kind: number, body: number, job: number): [number, number, number, number] => (job ? [JOBS[job]!.size[0], JOBS[job]!.size[1], ...JOBS[job]!.axles] : kind === BUS ? [12.1, 1.28, -3.1, 3.35] : kind === CYCLE ? [1.75, 0.34, -0.53, 0.53] : [CARS[body][0], CARS[body][1], AXLES[body][0], AXLES[body][1]]);

/** Something round in the way: the player, a vehicle, a person on a crossing. */
export interface Obstacle { x: number; z: number; y: number; r: number; vx: number; vz: number; /** The player, or the player's vehicle. */ you: boolean; /** A vehicle that nobody sits on, or one that stays where it is for a while. */ left: boolean; /** Metres cars keep when they stop for it, or 0 for the usual. */ gap: number; /** The car it is a part of. */ of?: Car }

/** A stop on the way: a bus at its sign, a delivery in the second row, a taxi that lets someone out. */
export interface Errand {
  /** Where the middle of the vehicle comes to rest along its lane, how far to the right of its line, and where along the lane its front axle
   *  leaves the line, is over there, starts back and is back. */
  s: number; out: number; swing: [number, number, number, number];
  /** Seconds it stays, the bus stop, and whether it is on its way there (0), stands (1) or drives off (2). */
  stay: number; stop: BusStop | null; state: 0 | 1 | 2;
}

export class Car {
  kind = SEDAN; /** Shape: an index into CARS. */ body = 0; len = 4.6; hw = 0.91; /** Axles, metres ahead of the middle. */ rear = -1.4; front = 1.4; tint = 0xffffff; bodyTint = 0x24406e; skin = 0xc78a5f; route = 0;
  /** What it does for a living (rigs.ts), or 0. */ job = 0; /** As long as a bus: it swings wide, and keeps to its street. */ big = false; /** On its way to a fire: goes around others, and through a red light once nobody comes. */ siren = false; /** Its lamps flash. */ flash = false; /** Its own fastest speed. */ most = 99; /** How far the blade of the garbage truck is in, 0 to 1. */ packs = 0;
  /** Multiplier on the speed limit. */
  zeal = 1;
  live = false;
  /** Lane it is in or will be in after the junction, how it leaves that lane (-1 at the edge of the map), and both lines. */
  track = 0; move = -1; path!: Path; curve: Path | null = null;
  /** On the curve across a junction rather than in a lane; distance along that line, and a hint for the lookup. */
  crossing = false; s = 0; i = 0;
  /** While crossing: the movement being made. After it, until the tail has left the junction as well. */
  past = -1; pastS = 0; pastLine: Path | null = null; pastRank = 0;
  /** May pass the junction ahead, though the light is red (a right turn after a stop); order in which cars got leave; seconds waited at a stop line, and since when. */
  leave = false; slip = false; rank = 0; waited = 0; since = 0;
  v = 0; a = 0;
  /** Height above the profile of a bridge, or null on the ground. */
  lift: number | null = null;
  x = 0; y = 0; z = 0; yaw = 0; pitch = 0; roll = 0; hx = 1; hz = 0; spin = 0;
  /** Distance along its way and to the right of the middle. */
  r = 0; d = 0;
  /** 1 while braking, and -1 or 1 while signalling left or right. */
  brake = 0; blink = 0;
  /** Seconds the player has been in the way, whether it has honked about it, and seconds without moving. */
  held = 0; honked = false; /** Somebody with a siren comes: slow down. */ wary = false; /** One waits right behind: out of the way, over a red light too once nobody comes. */ pushed = false; still = 0;
  /** Free distance to the player or to something left in the lane, and seconds it has waited behind the latter. */
  bar = 1e9; stuck = 0;
  /** While it goes around such a thing: how far to the left, where along the lane it swings out, is out, comes back and is back, and the
   *  last of these as a point on the map. */
  aside = 0; readonly swing = [0, 0, 0, 0]; bx = 0; bz = 0; /** The same along its way, and how far left it gets there. */ br = 0; bd = 0;
  /** How far left of the line the rear axle is. The front axle goes where the driver wants it, and the rear one is pulled along. */
  tail = 0;
  errand: Errand | null = null; /** Seconds it still stands there. */ halt = 0; /** Doors of a bus, 0 shut to 1 open. */ doors = 0;
  /** While it changes lanes: how far to the left of its new line it still is, and where along that lane this begins to shrink and ends. */
  slide = 0; readonly over = [0, 0]; settled = 0;
  /** Angle of the front wheels, to the left. */
  steer = 0;
  /** Seconds since it came, and whether it came by a fast road, where cars are seen from farther away. */
  age = 0; far = false;
  /** How the driver is seen to turn the wheel (-1 to 1, left) and to lean, and what that is worked out from. See render/cabin.ts. */
  readonly eyes = { turn: 0, fore: 0, yaw: 0, v: 0, t: -1 };
  id = 0;
  /** Is it standing where it wants to be, so that others have to go around it? */
  get parked() { return this.errand?.state === 1; }
  /** Blinkers: -1 left, 1 right, 2 both. */
  lamps(N: Net) {
    const E = this.errand;
    if (E && E.state === 1) return this.kind === BUS ? (this.halt < 2.5 ? -1 : 1) : 2;
    if (E && (E.state === 2 || E.s - this.s < 32)) return E.state === 2 ? -1 : 1;
    if (this.slide) return this.slide < 0 ? -1 : 1;
    if (this.aside && this.s < this.swing[1]) return -1;
    const turn = this.crossing ? N.turn[this.past] : 0;
    return turn ? (turn === LEFT ? -1 : 1) : !this.crossing && this.blink && this.path.len - this.s < 38 ? Math.sign(this.blink) : 0;
  }
}

const A = 1.9, B = 2.4, GAP = 2, HEAD = 1.25, AHEAD_OF = [-4, -2, 0, 2.5, 5, 10, 16, 24, 32, 42];
/** Metres into a closed street, outside the map, after which a car is no more. */
const GONE = 30;
/** Intelligent driver model: acceleration toward speed v0 behind something `gap` metres ahead that moves at u. */
function follow(v: number, v0: number, gap: number, u: number, s0 = GAP) {
  const free = 1 - (v / v0) ** 4, w = s0 + Math.max(0, v * HEAD + (v * (v - u)) / (2 * Math.sqrt(A * B))), g = Math.max(0.08, gap);
  return A * (free - (w / g) ** 2);
}

/** How busy each class of street is, relative to a main street. */
const LOAD = [0.36, 0.3, 1, 0.42, 0.2, 0.045];
/** How much cars like to turn into each class of street. */
const LURE = [3, 0.35, 1, 0.6, 0.25, 0.09];

/** 0 outside, 1 between the second and the third place, eased in between. */
const bump = (S: ArrayLike<number>, s: number) => { const t = Math.max(0, Math.min(1, s < S[1] ? (s - S[0]) / (S[1] - S[0] || 1) : (S[3] - s) / (S[3] - S[2] || 1))); return t * t * (3 - 2 * t); };

/** Metres of the lanes before and after a junction that count as part of it. */
const LEAD = 5;
/** Points of a body on its way, a row for each place between tail and nose, and how far along the line each of them is. */
interface Spine { rows: number; n: number; x: Float32Array; z: Float32Array; s: Float32Array; half: number; len: number }
interface Conflict { a0: number; a1: number; b0: number; b1: number; /** Two lanes side by side that come closer together on the way. */ tight: boolean }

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
  /** Vehicles that stand on an errand, as round things to go around. */
  private stands: Obstacle[] = [];
  /** Speed on the fast roads, as a part of the limit: less in the rush hour. */
  flow = 1;
  /** How likely it is that a delivery stops in the second row. */
  errands = 0.5;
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

  /** Point on the line of a movement: before 0 it is the lane it comes from, after its end the one it leads into. */
  private chain(m: number, s: number): [number, number] {
    const N = this.net, C = N.curve(m); if (s >= 0 && s <= C.len) return at(C, s, this.p);
    const P = s < 0 ? N.path(N.start[m]) : N.path(N.out[m]); return at(P, s < 0 ? Math.max(0, P.len + s) : Math.min(P.len, s - C.len), this.p);
  }
  private spines = new Map<number, Spine>();
  /** Where a body is while it makes a movement. Its rear axle runs along the line, so in a turn the nose of a car swings up to a metre outside of it, and that of a bus three. */
  private spine(m: number, big: boolean): Spine {
    const id = m * 2 + (big ? 1 : 0); let q = this.spines.get(id);
    if (!q) {
      if (this.spines.size > 6000) this.spines.clear();
      const N = this.net, bike = N.sort[N.start[m]] === BIKE, R = bike ? [-0.3, 1.4] : big ? [-2.9, 0, 3.1, 6.2, 9.1] : [-1.2, 0, 2.2, 4.3], len = N.curve(m).len, from = -LEAD - R[R.length - 1], n = Math.ceil((len + LEAD + 1 - from) / 1.1) + 1;
      q = { rows: R.length, n, x: new Float32Array(R.length * n), z: new Float32Array(R.length * n), s: new Float32Array(R.length * n), half: bike ? 0.4 : big ? 1.28 : 1, len };
      for (let i = 0; i < n; i++) {
        const u = from + ((len + LEAD + 1 - from) * i) / (n - 1), w = big ? 1.6 : 0.8, a = this.chain(m, u - w), ax = a[0], az = a[1], b = this.chain(m, u + w), hx = b[0] - ax, hz = b[1] - az, l = Math.hypot(hx, hz) || 1, o = this.chain(m, u);
        for (let k = 0; k < R.length; k++) { const e = k * n + i; q.x[e] = o[0] + (hx / l) * R[k]; q.z[e] = o[1] + (hz / l) * R[k]; q.s[e] = u + R[k]; }
      }
      this.spines.set(id, q);
    }
    return q;
  }

  /** Where the bodies of two movements come close: distances along the first and the second, or null. `bigM`, `bigK`: it is a bus that makes it. */
  private clash(m: number, k: number, bigM = false, bigK = false): Conflict | null {
    if (m > k) { const c = this.clash(k, m, bigK, bigM); return c && { a0: c.b0, a1: c.b1, b0: c.a0, b1: c.a1, tight: c.tight }; }
    const N = this.net, id = (m * N.moves + k) * 4 + (bigM ? 1 : 0) + (bigK ? 2 : 0);
    let c = this.clashes.get(id);
    if (c === undefined) {
      if (this.clashes.size > 30000) this.clashes.clear();
      const P = this.spine(m, bigM), Q = this.spine(k, bigK), touch = P.half + Q.half + 0.15, near = touch + 0.3;
      // Side by side in the street they come from or go to is nobody's conflict.
      const in_ = N.way[N.start[m]] === N.way[N.start[k]] ? 0 : -LEAD, on = N.out[m] === N.out[k] ? 0 : LEAD;
      let min = 1e9, a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (let i = 0; i < P.x.length; i++) {
        const s = P.s[i], x = P.x[i], z = P.z[i]; if (s < in_ || s > P.len + on) continue;
        for (let row = 0; row < Q.rows; row++) for (let j = row * Q.n, e = j + Q.n - 1; j < e; j++) {
          const qx = Q.x[j], qz = Q.z[j]; if (Math.abs(qx - x) > 5 || Math.abs(qz - z) > 5) continue;
          const ex = Q.x[j + 1] - qx, ez = Q.z[j + 1] - qz, t = Math.max(0, Math.min(1, ((x - qx) * ex + (z - qz) * ez) / (ex * ex + ez * ez || 1))), u = Q.s[j] + (Q.s[j + 1] - Q.s[j]) * t; if (u < in_ || u > Q.len + on) continue;
          const d = Math.hypot(x - qx - ex * t, z - qz - ez * t); if (d < min) min = d;
          if (d < near) { if (s < a0) a0 = s; if (s > a1) a1 = s; if (u < b0) b0 = u; if (u > b1) b1 = u; }
        }
      }
      const A = this.chain(m, 0), ax = A[0], az = A[1], B = this.chain(k, 0), d0 = Math.hypot(ax - B[0], az - B[1]);
      c = min < touch ? { a0, a1, b0, b1, tight: d0 < 6 && min < d0 - 0.45 } : null;
      this.clashes.set(id, c);
    }
    return c;
  }

  /** Where along its movement a bus would touch somebody who stands there, or a large number. */
  private brushes(m: number, o: Car) {
    const Q = this.spine(m, true), touch = Q.half + o.hw + 0.12; let best = 1e9;
    for (let e = 0; e < Q.x.length; e++) {
      if (Q.s[e] < 0 || Q.s[e] >= best) continue; const dx = Q.x[e] - o.x, dz = Q.z[e] - o.z, f = dx * o.hx + dz * o.hz, side = Math.abs(dz * o.hx - dx * o.hz), l = o.len / 2;
      if (side < touch && Math.abs(f) < l) best = Q.s[e];
    }
    return best;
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
  private right(m: number) { const t = this.net.start[m]; return this.net.ctrl[t] === SIGNAL && light(this.time, this.net.sign[t]) ? -1 : this.rank(m); }

  /** Distance from the middle of a car to the start of the junction ahead. */
  private ahead(c: Car) { return c.crossing ? c.curve!.len - c.s + c.path.len : c.path.len - c.s; }

  private backs = new Map<number, number>();
  /** Would a bus make this movement? It goes straight on wherever that is possible, see `plan`. */
  private busy(m: number) {
    const N = this.net, w = N.way[N.start[m]], a = N.first(w); if (N.turn[m] === AHEAD) return true;
    for (let t = a; t < a + N.count(w); t++) if (N.sort[t] !== BIKE && N.base[t] === N.base[N.start[m]]) for (let q = N.m0[t]; q < N.m0[t + 1]; q++) if (N.turn[q] === AHEAD) return false;
    return N.kind[w >> 1] <= MAIN || N.kind[w >> 1] === MINOR;
  }
  /** Metres that cars wait farther from the junction than the line says, because whoever turns into the other half of their street swings wide. */
  private setback(track: number) {
    let b = this.backs.get(track);
    if (b !== undefined) return b;
    const N = this.net, P = N.path(track), J = N.joint(N.way[track]), back = N.way[track] ^ 1; b = 0;
    if (J !== 65535 && N.first(back) >= 0 && P.len > 14) {
      // How far apart the two are where the street is itself again: closer than that they are only at the corner.
      const E = at(P, P.len - 13, this.p), ex = E[0], ez = E[1]; let wide = 1e9; for (let t = N.first(back), e = t + N.count(back); t < e; t++) if (N.sort[t] !== BIKE) { const Q = N.path(t); for (let s = 0; s < Math.min(Q.len, 26); s += 1) { const [x, z] = at(Q, s, this.p); wide = Math.min(wide, Math.hypot(x - ex, z - ez)); } }
      for (let m = 0; m < N.moves; m++) if (N.way[N.out[m]] === back && N.sort[N.start[m]] !== BIKE && N.way[N.start[m]] !== N.way[track]) for (const big of [false, true]) {
        if (big && !this.busy(m)) continue;
        const Q = this.spine(m, big), need = Math.min(Q.half + 1.1, wide - 0.08);
        for (let s = 0; s <= 9; s += 0.5) { if (s < b) continue; const [x, z] = at(P, P.len - s, this.p); for (let i = 0; i < Q.x.length; i++) if (Math.abs(Q.x[i] - x) < need && Math.hypot(Q.x[i] - x, Q.z[i] - z) < need) { b = s + 0.55; break; } }
      }
    }
    this.backs.set(track, b);
    return b;
  }

  /** Is there room for the car on the far side? */
  private room(c: Car, J: number) {
    const N = this.net, out = N.out[c.move], w = N.way[out], P = N.path(out), first = P.r[0];
    let free = 1e9, v = 99;
    for (let q = this.onWay[w]; q >= 0; q = this.nextWay[q]) {
      const o = this.cars[q];
      if (o === c || o.r < first - 3 || Math.abs(o.d - N.offset(out, o.r)) > c.hw + o.hw + (c.big ? 0.5 : 0.2)) continue;
      const g = o.r - o.len / 2 - first - (o.parked ? 5 : 0); // whoever waits behind that wants to swing out later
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

  /** Does somebody with a siren come to this junction from another street, or drive over it? */
  private alarm(c: Car, J: number) {
    for (let e = this.atJoint[J]; e >= 0; e = this.nextJoint[e]) { const o = this.cars[e >> 1]; if (o.siren && o !== c && (o.v > 2 || o.still < 12) && this.net.way[e & 1 ? this.net.start[o.past] : o.track] !== this.net.way[c.track] && (e & 1 || this.ahead(o) < 60)) return true; }
    return false;
  }

  /** Decide whether a car may cross the junction ahead. */
  private ask(c: Car, J: number, stop: number) {
    const N = this.net, m = c.move, t = N.start[m], ctl = N.ctrl[t], turn = N.turn[m];
    c.slip = false;
    if (!c.siren && this.alarm(c, J)) return false;
    if (ctl === SIGNAL) {
      const col = light(this.time, N.sign[t]);
      if (col === 2 && (c.siren || (c.pushed && c.v < 3))) { if (stop > 14) return false; c.slip = true; }
      else if (col === 2 && turn === RIGHT && c.waited > 1.1 && stop < 1.6 && c.kind < BUS && !c.big) c.slip = true; // right on red, once everybody else has gone
      else if (col === 2 || (col === 1 && !(stop < (c.v * c.v) / 6.8 + 0.4 || (turn === LEFT && c.waited > 1.5 && stop < 2.4)))) return false;
    } else if (ctl === STOP && c.waited < 0.7 && !(c.siren && stop < 14 && c.v < 7)) return false;
    if (ctl === MERGE) return true;
    if (!this.room(c, J)) return false;
    for (const o of this.around) if (N.way[N.out[m]] === (N.way[o.track] ^ 1) && Math.abs(o.x - c.x) + Math.abs(o.z - c.z) < 70) return false; // someone is on that side of the street right now
    const mine = c.slip ? 0 : this.right(m), D = this.ahead(c), careful = mine < 2;
    for (let e = this.atJoint[J]; e >= 0; e = this.nextJoint[e]) {
      const o = this.cars[e >> 1];
      if (o === c) continue;
      const inside = e & 1, k = inside ? o.past : o.move;
      if (k < 0) continue;
      const z = this.clash(m, k, c.big, o.big);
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
        if (c.waited > 28) continue; // after half a round of the lights somebody lets them go: whoever has no leave yet can still stop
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
    let n = 0;
    for (let k = 0; k < cars.length; k++) {
      const c = cars[k], w = N.way[c.track];
      if (c.aside) this.around.push(c);
      if (c.parked) for (let f = c.len / 2 - c.hw; f > -c.len / 2; f -= c.hw * 1.3) { const o = (this.stands[n++] ??= { x: 0, y: 0, z: 0, r: 0, vx: 0, vz: 0, you: false, left: true, gap: 0 }); o.x = c.x + c.hx * f; o.z = c.z + c.hz * f; o.y = c.y; o.r = c.hw; o.of = c; }
      if (!c.crossing) { if (onWay[w] < 0) this.usedWays.push(w); this.nextWay[k] = onWay[w]; onWay[w] = k; }
      if (c.move >= 0 && (this.ahead(c) < 90 || c.leave)) join(k * 2, N.joint(w));
      if (c.past >= 0) join(k * 2 + 1, N.joint(N.way[N.start[c.past]]));
    }
    this.stands.length = n;
  }

  // What the car being looked at may do: least acceleration so far, free distance ahead of its bumper and the speed of what is there, speed, wanted speed.
  private least = 0; private free = 0; private lead = 0; private sharp = false; private v = 0; private v0 = 0;
  private behind(gap: number, u: number, s0 = GAP) {
    const q = follow(this.v, this.v0, gap, u, s0); if (gap >= -0.8 && q < this.least) this.least = q; if (gap < -0.8) this.least = Math.min(Math.max(q, -5), this.least); else if (gap < this.free) { this.free = gap; this.lead = u; } } // someone beside us who drifts into this lane: fall back

  /** Somebody pulls out from the curb right beside us: nobody can stop on the spot, so as hard as brakes are. */
  private cut(o: Car, gap: number) { if (!o.errand || gap >= 0.3 || this.v - o.v < 2.5) return false; this.least = Math.min(this.least, -8); return true; }
  /** Fall in behind somebody in good time: with the brakes as one uses them, not as a wall that is suddenly there. */
  private easy(gap: number, u: number) { this.least = Math.min(this.least, Math.max(-3.4, follow(this.v, this.v0, Math.max(0.4, gap), u, 1))); }

  /** Acceleration a car wants. Also sets `free`. */
  private drive(c: Car, dt: number) {
    const N = this.net, P = c.crossing ? c.curve! : c.path, v = (this.v = c.v), way = N.way[c.track], quick = N.kind[way >> 1] <= RAMP;
    const i = piece(P, c.s, c.i), rest = P.len - c.s, J = c.move < 0 ? 65535 : N.joint(way);
    let limit = N.limit[way >> 1] * (quick ? this.flow : 1);
    if (N.kind[way >> 1] === RAMP && !c.crossing) limit = Math.max(limit, N.joins(c.track) * this.flow * Math.min(1, 1.15 - rest / 260)); // up to the speed of the fast road before joining it
    let v0 = Math.min(pace(P, c.s, i), limit * 1.12);
    const Q = c.crossing ? c.path : c.move >= 0 ? N.curve(c.move) : null;
    if (Q) v0 = Math.min(v0, Math.sqrt(Q.cap[0] ** 2 + 3.4 * rest));
    v0 *= c.zeal;
    if (c.aside) v0 = Math.min(v0, Math.sqrt(25 + 3.4 * Math.max(0, c.swing[0] - c.s)));
    if (c.kind === CYCLE) v0 = Math.min(v0, 5.6 * c.zeal); else if (c.kind === BUS) v0 = Math.min(v0 * 0.88, 11.5); else if (c.siren) { v0 = Math.min(v0 * 1.3, c.slip && (c.crossing || c.leave) ? 7 : 15); } else if (c.job) v0 = Math.min(v0, c.most);
    if (c.wary) v0 = Math.min(v0, 5.5); // somebody with a siren is near
    this.v0 = Math.max(0.6, v0);
    this.free = 1e9; this.lead = 0; this.sharp = false;
    this.least = A * (1 - (v / this.v0) ** 4);
    const look = (v * v) / 6 + 18;

    if (c.errand && this.errand(c, dt)) return -8;

    // Whoever is ahead in the lane.
    let first = true, close = 1e9, their = 0;
    if (!c.crossing) for (let q = this.onWay[way]; q >= 0; q = this.nextWay[q]) {
      const o = this.cars[q], dr = o.r - c.r;
      if (o === c || dr < 0 || (dr === 0 && o.id < c.id) || dr > look + 9 || o.parked) continue;
      const l = (c.len + o.len) / 2, w = c.hw + o.hw + (!quick && (c.big || o.big) ? 0.5 : 0.22); // a bus is never quite in line
      if ((o.slide && o.track === c.track) || (c.slide && Math.abs(c.d - o.d) < w - 0.1) || Math.abs(N.offset(c.track, o.r) - o.d) < w || Math.abs(N.offset(c.track, o.r - l) - o.d) < w) { if (!this.cut(o, dr - l)) this.behind(dr - l, o.v); if (!o.leave) first = false; if (dr - l < close) { close = dr - l; their = o.v; } }
      else if (!quick && o.track !== c.track && !o.errand && dr < 25 && this.meet(c.track, o.track, o.r, w)) { this.easy(dr - l, o.v); if (!o.leave && dr > l) first = false; } // beside us for now, but the two lanes become one
      else if (o.kind === CYCLE && c.kind !== CYCLE && dr > l && Math.abs(N.offset(c.track, o.r) - o.d) < w + 0.45) this.least = Math.min(this.least, Math.max(-2, follow(v, this.v0, dr - l, o.v))); // too close to pass a bicycle
    }
    if (quick && !c.crossing && (c.settled += dt) > 5 && their < this.v0 - 1.2 && close < 14 + v * 1.7 && this.change(c, close, their)) c.settled = -4 * this.rnd();
    // Someone from another lane who is going around something.
    for (const o of this.around) {
      if (o === c || (!c.crossing && N.way[o.track] === way) || Math.abs(o.y - c.y) > 3) continue;
      if (!c.crossing && N.way[o.track] === (way ^ 1)) { // it comes towards us: wait short of the place where it is back on its side
        const l = N.length[way >> 1], g = l - o.br - c.r - c.len / 2;
        if (l - o.r > c.r - (c.len + o.len) / 2 && (N.offset(c.track, c.r) - c.hw - 0.4 < o.hw - o.bd || this.between(o, o.aside, o.swing, c) < 0.4)) this.behind(g - 1, 0, 1);
        continue;
      }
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
        else if (k !== m && merge && same && N.way[N.out[k]] !== N.way[out]) this.abreast(c, m, -near, o, k, there);
        else if (k !== m && (merge || (same && (inside || o.leave) && N.way[N.out[k]] === N.way[out]))) this.zip(c, m, -near, o, k, !!inside, there, line.len);
        else if (k !== m && inside && !same && N.out[k] === out) { // from another street into the lane we want, and already where the two paths are one: it is ahead of us now
          const z = this.clash(m, k, c.big, o.big), d = near + line.len - (N.curve(k).len - there);
          if (z && d > 0 && there + o.len / 2 > z.b0 + (o.v > 2.5 ? -5 : 0.5)) { const gap = d - (c.len + o.len) / 2; if (gap < 1.5 && Math.hypot(o.x - c.x, o.z - c.z) > (c.len + o.len) / 2 + 1) this.easy(gap, o.v); else this.behind(gap, o.v); } // as long as it is still off to the side there is time
        }
      }
      if (near + line.len < look + 9) {
        const w = N.way[out], base = near + line.len - N.path(out).r[0];
        for (let q = this.onWay[w]; q >= 0; q = this.nextWay[q]) {
          const o = this.cars[q], g = base + o.r; if (o.r < N.path(out).r[0] - o.len / 2) continue; // it has not come to where our lane begins
          if (o !== c && g > 0 && g < look + 9 && !o.parked && Math.abs(N.offset(out, o.r) - o.d) < c.hw + o.hw + (c.big || o.big ? 0.5 : 0.22)) { if (!this.cut(o, g - (c.len + o.len) / 2)) this.behind(g - (c.len + o.len) / 2, o.v); }
          else if (c.big && o !== c && o.track !== out && o.v < 1.5 && g > 0 && o.r - o.len / 2 - N.path(out).r[0] < 12) { const s = this.brushes(m, o); const gap = s + near - c.len / 2 - 0.4; if (s < 1e8) { if (gap > (v * v) / 8) this.behind(gap, 0, 0.4); else this.least = Math.min(this.least, -6); } } // it comes in at an angle, past somebody who stands in the lane beside
          else if (o !== c && g > 0 && g < look + 9 && !o.parked && o.track !== out && this.meet(out, o.track, o.r, c.hw + o.hw + 0.22)) this.easy(g - (c.len + o.len) / 2, o.v);
        }
      }
    }

    // The junction ahead: ask for leave in time, give it back when the light changes, else stop at the line.
    if (J !== 65535) {
      const D = this.ahead(c), line = D - c.len / 2, back = line - (c.kind === CYCLE ? 0 : this.setback(c.track)), stop = back > -0.5 ? back : line, ctl = N.ctrl[c.track]; // who has passed the place farther back goes by the line itself, and by its light
      if (v < 0.35 && stop < 2.6) { if (!c.waited) c.since = this.time; c.waited += dt; } else if (v > 1.2) c.waited = 0;
      if (c.leave && ctl === SIGNAL && stop > 0 && !c.slip) {
        const col = light(this.time, N.sign[c.track]);
        if ((col === 1 && stop > (v * v) / 6.4 + 0.5 && !(N.turn[c.move] === LEFT && stop < 2.4)) || (col === 2 && stop > (line - stop > 3 ? (v * v) / 8 + 0.2 * v : (v * v) / 16))) c.leave = false; // short of the place farther back there is no need to stop dead: the line is still to come
      }
      if (c.leave && ((c.bar < stop - 1 && v < 1) || (c.still > 6 && stop > -0.4))) c.leave = false; // not going anywhere: others need not wait for it
      if (!c.leave && first && !(c.errand && c.errand.state < 2) && c.bar > stop - 1 && stop < (ctl === MERGE ? 5 * Math.max(4, v) : (v * v) / 3.6 + 9) && this.ask(c, J, stop)) { c.leave = true; c.rank = this.order++; }
      if (!c.leave) this.behind(stop - 0.05, 0, 0.3); else if (stop < look && ctl !== MERGE) this.wait(c, c.move, -D, c.rank, J);
    }
    if (c.crossing && N.ctrl[N.start[c.past]] !== MERGE) this.wait(c, c.past, c.s, c.pastRank, N.joint(N.way[N.start[c.past]]));

    // The player and people on foot.
    let you = false, bar = 1e9, wait = false;
    const reach = Math.min(110, (v * v) / 5 + 14 + c.len * 0.3);
    for (const list of [this.obstacles, this.stands]) for (const o of list) {
      const dx = o.x - c.x, dz = o.z - c.z;
      if (dx * dx + dz * dz > (reach + 8) ** 2 || Math.abs(o.y - c.y) > 2.6 || o.of === c) continue;
      let g = this.blocked(c, o, reach);
      if (o.left && g < 1e8 && !c.aside && !c.crossing && this.pass(c)) g = this.blocked(c, o, reach);
      if (g > 1e8) continue;
      const u = Math.max(0, o.vx * c.hx + o.vz * c.hz), room = 4.6 + 0.3 * c.len;
      this.behind(g - 0.6, u, o.gap ? o.gap + 0.3 * c.len : 1);
      if (g - 0.6 <= this.free) this.sharp = true; // for somebody on foot no brake is too hard
      if (o.you && g < bar) bar = g;
      if (o.left && !c.aside) {
        wait = true;
        if (o.of && c.stuck > 16 && o.of.kind !== BUS && o.of.halt > 3) o.of.halt = 3; // nobody can get by: the driver comes back in a hurry
 this.least = Math.min(this.least, Math.max(-4, follow(v, this.v0, Math.max(0.3, g - room), 0, 0.3))); } // far enough to swing out later
      else if (o.you && v < 1.2 && u < 1.5 && g < 7) you = true;
    }
    c.bar = bar;
    c.stuck = wait && v < 0.3 ? c.stuck + dt : 0;
    if (c.aside && c.s + c.rear > c.swing[3]) c.aside = 0;
    if (you) c.held += dt; else if (v > 1.5) { c.held = 0; c.honked = false; }
    if (c.held > 3.2 && !c.honked) { c.honked = true; this.onHonk(c); }
    return Math.max(quick ? -6 : -8, this.least);
  }

  /** On an errand: come to rest at the place, stay, look back, drive off. True while it stands. */
  private errand(c: Car, dt: number) {
    const E = c.errand!;
    if (c.crossing) return false;
    if (E.state === 0) {
      const gap = E.s - c.s, turn = E.swing[0] - c.s - c.front;
      this.behind(gap + 0.25, 0, 0.3);
      if (E.out > 0.5 && turn > -1 && turn < 26) { // let bicycles by before going over to the curb
        const N = this.net, way = N.way[c.track];
        for (const o of this.cars) if (o.kind === CYCLE && !o.crossing && N.way[o.track] === way && o.d > c.d && o.r > c.r - c.len / 2 - 4 - o.v * 2.5 && o.r < c.r + c.len / 2 + 3) { this.behind(Math.max(0.2, turn), 0, 0.3); break; }
      }
      if (c.v < 0.12 && gap < 0.9) { E.state = 1; c.halt = E.stay; } else if (gap < -2) c.errand = null;
    } else if (E.state === 1) {
      c.halt -= dt;
      const bus = c.kind === BUS;
      if (bus) c.doors = Math.max(0, Math.min(1, c.doors + (c.halt > 1.7 && c.halt < E.stay - 0.5 ? 1.3 : -1.3) * dt));
      if (c.halt > 0 || (c.halt > -14 && !this.behindClear(c))) return true;
      c.doors = 0; E.state = 2; c.leave = false;
    } else if (c.s + c.front > E.swing[3]) { c.errand = null; if (c.kind === BUS) this.halts(c, E.stop!); }
    return false;
  }
  /** Is nobody about to pass from behind? */
  private behindClear(c: Car) {
    const N = this.net, way = N.way[c.track];
    for (const o of this.cars) {
      if (o === c || o.parked || N.way[o.track] !== way || o.v < 0.5) continue;
      if (o.crossing) { // on its way over the junction, and then into this lane
        const to = o.curve!.len - o.s + c.r - o.path.r[0] - (c.len + o.len) / 2; if (to < 4 + o.v * 2.4 && Math.abs(N.offset(o.track, c.r) - N.offset(c.track, c.r)) < c.hw + o.hw + 0.9) return false; continue;
      }
      const back = c.r - o.r - (c.len + o.len) / 2, side = Math.abs(o.d - N.offset(c.track, c.r));
      if (back > -c.len - o.len - 2 && back < 4 + o.v * 2.4 && side < c.hw + o.hw + 0.9) return false;
    }
    return true;
  }
  /** Distance along a lane at which it is r metres along its way. */
  private station(P: Path, r: number) { let i = 0; while (i < P.n - 2 && P.r[i + 1] < r) i++; return P.s[i] + (P.s[i + 1] - P.s[i]) * Math.max(0, Math.min(1, (r - P.r[i]) / (P.r[i + 1] - P.r[i] || 1))); }
  /** Metres along its way at a distance along a lane. */
  private ofWay(P: Path, s: number) { const i = piece(P, s); return P.r[i] + (P.r[i + 1] - P.r[i]) * Math.max(0, Math.min(1, (s - P.s[i]) / (P.s[i + 1] - P.s[i] || 1))); }
  /** Do two lanes run into each other within the next metres: a bicycle lane into one for cars, or two where the street gets narrower? The faster, the farther one looks. */
  private meet(t: number, k: number, r: number, w: number) { const far = 10 + 3.2 * this.v; for (const e of AHEAD_OF) if (e < far && Math.abs(this.net.offset(t, r + e) - this.net.offset(k, r + e)) < w) return true; return false; }
  /** How far to the right of the middle of the street a lane is, s metres along it. */
  private side(P: Path, s: number) { const i = piece(P, s); return P.d[i] + (P.d[i + 1] - P.d[i]) * Math.max(0, Math.min(1, (s - P.s[i]) / (P.s[i + 1] - P.s[i] || 1))); }
  /** Leftmost place on the pavement beside a lane, to the right of the middle: further lanes of this direction, or those of the other one. */
  private leftmost(way: number, r: number, from: number) {
    const N = this.net;
    let edge = from;
    for (let t = N.first(way), n = t + N.count(way); t < n; t++) if (N.sort[t] !== BIKE) edge = Math.min(edge, N.offset(t, r));
    for (let t = N.first(way ^ 1), n = t + N.count(way ^ 1); t >= 0 && t < n; t++) if (N.sort[t] !== BIKE) edge = Math.min(edge, -N.offset(t, N.length[way >> 1] - r));
    return edge;
  }
  /** Where this vehicle will stop on the lane it has just entered: a bus at the next sign, now and then a delivery van or a taxi. */
  private halts(c: Car, after: BusStop | null = null) {
    const N = this.net, P = c.path, way = N.way[c.track], k = c.len / 2;
    c.errand = null;
    const go = (s: number, side: number, stay: number, stop: BusStop | null) => {
      const bus = c.kind === BUS, q = bus ? 5.5 : 6, a = s + c.front - (bus ? 7 : 1.5), l = Math.max(3, Math.min(Math.max(9, q * side), a - Math.max(0, c.s + c.front))), out = side * q > l + 0.1 ? Math.min(side, l / q) : side, b = s + c.front + 0.2;
      c.errand = { s, out, stay, stop, state: 0, swing: [a - l, a, b, b + Math.max(9, q * out)] };
    };
    if (c.kind === BUS) {
      if (N.sort[c.track] === TURN_L) return;
      for (const b of N.stops.get(way) ?? []) {
        if (after && b.r <= after.r) continue;
        const s = Math.min(this.station(P, b.r), P.len - 0.3) - k;
        if (s < c.s + 6) continue;
        at(P, s + k, this.p);
        const lat = Math.hypot(this.p[0] - b.x, this.p[1] - b.z), out = Math.max(0, Math.min(2.6, lat - 0.9 - c.hw - 0.3));
        if (lat - 0.9 - c.hw - 0.3 > 3.4) continue; // another lane lies between
        go(s, P.len - s - k < 12 ? Math.min(out, 1) : out, 9 + 7 * this.rnd(), b);
        return;
      }
      return;
    }
    const kind = N.kind[way >> 1], van = c.job ? c.job === MAIL : c.body === 5, taxi = c.kind === TAXI;
    if (!(van || taxi) || (kind !== MAIN && kind !== MINOR) || P.len < 125 || N.sort[c.track] !== THROUGH || this.rnd() > this.errands * (van ? 1 : 0.35)) return;
    const s = 50 + this.rnd() * (P.len - 115), r = P.r[piece(P, s)], d = N.offset(c.track, r);
    if (s < c.s + 30) return;
    for (const o of this.cars) if (o !== c && o.errand && N.way[o.track] >> 1 === way >> 1) return; // one at a time in a block
    let right = true;
    for (let t = N.first(way), n = t + N.count(way); t < n; t++) if (N.offset(t, r) > d + 1.2) right = false; // from the lane at the curb, and not across a bicycle lane
    if (right && d - (c.hw + 1.9) > this.leftmost(way, r, d) - 0.5) go(s, 0.3, van ? 38 + 45 * this.rnd() : 8 + 6 * this.rnd(), null);
  }

  /** Pull over for somebody with a siren behind, if the curb is near and the corner far: true if it does. */
  yields(c: Car) {
    const N = this.net, P = c.path, way = N.way[c.track], s = c.s + (c.v * c.v) / 4.4 + 5;
    if (c.crossing || c.leave || c.errand || c.aside || c.slide || c.big || c.kind >= BUS || N.sort[c.track] !== THROUGH || P.len < 60 || c.s < 8 || s > P.len - 26) return false;
    const r = P.r[piece(P, s)], d = N.offset(c.track, r); for (let t = N.first(way), n = t + N.count(way); t < n; t++) if (N.offset(t, r) > d + 1.2) return false;
    const a = s + c.front - 1.5, b = s + c.front + 0.2; c.errand = { s, out: 0.3, stay: 14, stop: null, state: 0, swing: [Math.max(c.s + c.front, a - 6), a, b, b + 9] };
    return true;
  }

  /** Overtake on a fast road: move over to a lane where there is room and people drive faster. */
  private change(c: Car, close: number, their: number) {
    const N = this.net, way = N.way[c.track], rest = c.path.len - c.s;
    if (c.slide || c.kind === CYCLE || c.s < 40 || rest < 150 || (c.move >= 0 && rest < 420 && N.kind[N.way[N.out[c.move]] >> 1] === RAMP)) return false;
    let best = -1, far = close + 12;
    for (let t = N.first(way), n = t + N.count(way); t < n; t++) {
      const d = N.offset(t, c.r), w = Math.abs(d - c.d);
      if (t === c.track || N.sort[t] !== THROUGH || w > 4.6 || w < 2 || N.t1Of(t) - c.r < 150) continue;
      let ahead = 1e3, free = true;
      for (let q = this.onWay[way]; q >= 0 && free; q = this.nextWay[q]) {
        const o = this.cars[q];
        if (o === c || Math.min(Math.abs(o.d - d), Math.abs(N.offset(o.track, o.r) - d)) > c.hw + o.hw + 0.6) continue;
        const g = Math.abs(o.r - c.r) - (c.len + o.len) / 2;
        if (o.r > c.r) { if (g < 5 + 0.7 * c.v + 2 * Math.max(0, c.v - o.v)) free = false; if (o.v < their + 1) ahead = Math.min(ahead, g); } else if (g < 4 + 0.6 * o.v + 2.4 * Math.max(0, o.v - c.v)) free = false;
      }
      if (free && ahead > far) { far = ahead; best = t; }
    }
    if (best < 0) return false;
    const P = N.path(best), s = this.station(P, c.r), L = Math.max(26, c.v * 3), d = this.side(c.path, c.s + c.rear);
    if (close < 2 + (0.56 * L * (c.v - their)) / Math.max(1, c.v) || c.v < 1) return false; // no room to swing out
    this.plan(c, best);
    if (c.path !== P) return false;
    c.s = s; c.i = piece(P, s); c.slide = this.side(P, s + c.rear) - d; c.over[0] = s + c.front; c.over[1] = s + c.front + L; c.tail += c.slide;
    return true;
  }

  /** Two streams into one lane, or side by side where there is no room for both. Whoever is in it goes on; before that,
   *  whoever got leave first. The other falls in behind. */
  private zip(c: Car, m: number, at: number, o: Car, k: number, inside: boolean, there: number, len: number) {
    const N = this.net, z = this.clash(m, k, c.big, o.big), v = this.v, l = (c.len + o.len) / 2;
    if (!z || (z.a0 < 1.5 && z.b0 < 1.5 && N.start[k] === N.start[m]) || there - o.len / 2 > z.b1 || at - c.len / 2 > z.a1) return;
    const mine = z.a0 - at, theirs = z.b0 - there, d = N.out[k] === N.out[m] ? len - at - (N.curve(k).len - there) : mine - theirs, me = mine < c.len / 2, they = theirs < o.len / 2;
    if (me && (!they || d < 0 || (d === 0 && o.id > c.id))) return;
    if (!they && (inside ? o.pastRank : o.leave ? o.rank : 1e12) >= (c.crossing ? c.pastRank : c.leave ? c.rank : 1e12)) return;
    if (!they && theirs / Math.max(3, o.v) > mine / Math.max(3, v) + 2.2) return; // long gone by then
    const long = c.big || o.big; // that does not fit in beside anybody
    const gap = they || d > 0 ? (long ? Math.max(0.1, d - l + 0.25 * v) : Math.max(1.2, d - l + 0.65 * v)) : Math.max(0.1, mine - c.len / 2 - 0.5); // closer than usual, for now
    this.least = Math.min(this.least, Math.max(mine < 30 ? -6 : -3, follow(v, this.v0, gap, they || d > 0 ? o.v : 0)));
  }

  /** Someone from the lane next door goes elsewhere, and the two paths squeeze together before they part: whoever is ahead goes first, the
   *  other one follows. */
  private abreast(c: Car, m: number, at: number, o: Car, k: number, s: number) {
    const z = this.clash(m, k, c.big, o.big);
    if (!z || s - o.len / 2 > z.b1 || (z.a0 < 1.5 && !z.tight && (c.kind === CYCLE) === (o.kind === CYCLE) && !c.big && !o.big)) return;
    const d = s - z.b0 - (at - z.a0);
    if (d > 0 || (d === 0 && o.id < c.id)) this.behind(d - (c.len + o.len) / 2, o.v, 1);
  }

  /** Stop short of the paths of everyone who got leave earlier and has not passed yet. */
  private wait(c: Car, m: number, at: number, rank: number, J: number) {
    const N = this.net, way = N.way[N.start[m]];
    for (let e = this.atJoint[J]; e >= 0; e = this.nextJoint[e]) {
      const o = this.cars[e >> 1], inside = e & 1;
      if (o === c || !(inside || o.leave)) continue;
      const k = inside ? o.past : o.move, their = inside ? o.pastRank : o.rank;
      if (k < 0 || k === m) continue;
      const z = this.clash(m, k, c.big, o.big);
      if (!z) continue;
      const s = inside ? o.pastS : -this.ahead(o);
      if (s - o.len / 2 > z.b1) continue;
      if (N.way[N.start[k]] === way) { if (N.way[N.out[k]] !== N.way[N.out[m]]) this.abreast(c, m, at, o, k, s); continue; }
      if (their > rank) continue;
      const gap = z.a0 - at - c.len / 2 - 0.3;
      if (gap < -0.6) { // already in it: behind them, if they go the same way
        const g = s - z.b0 - (at - z.a0) - (c.len + o.len) / 2;
        if (g > -2 && c.hx * o.hx + c.hz * o.hz > 0.7) this.behind(g, o.v);
        continue;
      }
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
    for (const list of [this.obstacles, this.stands]) for (const o of list) {
      if (!o.left || Math.abs(o.y - c.y) > 2.6 || o.of === c) continue;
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
    if (N.offset(c.track, r) - out < this.leftmost(way, r, c.d) - 0.5) return false;
    const L = N.length[way >> 1], back = this.ofWay(P, end), first = from + c.front - 0.2, S: Car['swing'] = [Math.max(c.s + c.front, first - out * 3 - 3), first, to, end];
    for (const o of this.cars) {
      if (o === c || Math.abs(o.y - c.y) > 3 || o.parked) continue;
      if (!o.crossing && N.way[o.track] === (way ^ 1)) { // oncoming on the same street: could it still stop in time?
        const at = L - o.r;
        if ((o.d - o.hw < out - N.offset(c.track, r) + c.hw + 0.4 || this.between(c, out, S, o) < 0.4) && at > c.r - k - o.len / 2 && at - o.len / 2 < back + 4 + o.v * 0.9 + (o.v * o.v) / 4) return false;
        continue;
      }
      const dx = o.x - c.x, dz = o.z - c.z, f = dx * c.hx + dz * c.hz, side = dz * c.hx - dx * c.hz, same = o.hx * c.hx + o.hz * c.hz, l = k + o.len / 2;
      if (o.crossing && N.way[o.track] === (way ^ 1) && Math.hypot(dx, dz) < end - c.s + 25) return false; // about to turn in here
      if (Math.abs(side + out / 2) > out / 2 + c.hw + o.hw + 0.5) continue;
      if (same < -0.3) { if (f > -l && f < end - c.s + l + 3 + o.v * 0.7 + (o.v * o.v) / 4.5) return false; } // coming towards us, and could not stop in time
      else if (same < 0.3) { if (Math.abs(f) < to - c.s + 10) return false; } else if (f < 0) { if (side < -0.9 && f > -l - 3 - Math.max(0, o.v - 2) * 3) return false; } // passing us
      else if (f - l < end - c.s + 2 && o.v < 5) return false;
    }
    S.forEach((v, i) => { c.swing[i] = v; });
    at(P, end, this.p);
    c.bx = this.p[0]; c.bz = this.p[1]; c.br = back; c.bd = N.offset(c.track, r) - out;
    c.aside = out;
    return true;
  }

  /** Room between two who meet on one street where one of them swings out, at the narrowest place of it: not where they are now, for at some corners the lanes come closer together. */
  private between(a: Car, out: number, swing: ArrayLike<number>, o: Car) {
    const N = this.net, P = a.path, L = N.length[N.way[a.track] >> 1]; let least = 1e9, i = 0;
    for (let s = Math.max(a.s - a.len / 2, 0); ; s += 2.5) {
      const q = Math.min(s, swing[3]); i = piece(P, q, i); const f = Math.max(0, Math.min(1, (q - P.s[i]) / (P.s[i + 1] - P.s[i] || 1))), r = P.r[i] + (P.r[i + 1] - P.r[i]) * f;
      least = Math.min(least, P.d[i] + (P.d[i + 1] - P.d[i]) * f - out * bump(swing, q) + N.offset(o.track, L - r)); if (q >= swing[3]) return least - a.hw - o.hw;
    }
  }

  /** How far left of its line a car is at a point of its lane: around something, at the curb, or between two lanes. */
  private shift(c: Car, P: Path, s: number) {
    if (P !== c.path) return 0;
    let q = c.aside ? c.aside * bump(c.swing, s) : 0;
    if (c.errand) q -= c.errand.out * bump(c.errand.swing, s);
    if (c.slide) { const t = Math.max(0, Math.min(1, (s - c.over[0]) / (c.over[1] - c.over[0]))); q += c.slide * (1 - t * t * (3 - 2 * t)); }
    return q;
  }

  /** Free distance to an obstacle on the path ahead, or a large number. */
  private blocked(c: Car, o: Obstacle, reach: number) {
    const need = c.hw + o.r + 0.42, half = c.len / 2, dx = o.x - c.x, dz = o.z - c.z, f0 = dx * c.hx + dz * c.hz, l0 = Math.abs(dz * c.hx - dx * c.hz);
    if (o.left && f0 < half + 0.3 && l0 > c.hw + o.r - 0.1) return 1e9; // it stands beside the car, and stays there
    if (f0 > -half - o.r && f0 < half + o.r && l0 < c.hw + o.r + 0.12) return c.still > 4 && !o.you && !o.left && f0 < half ? 1e9 : 0; // beside the car, or on it. Somebody on foot who waits at its side for it to go must not hold it for good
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

  /** Does a vehicle stand or drive right before the bumper? Only then may a car stop on the spot; before a line, or for somebody who is still on the way there, it brakes as cars do. */
  private close(c: Car) {
    for (const o of this.cars) {
      const dx = o.x - c.x, dz = o.z - c.z; if (o === c || Math.abs(dx) > 16 || Math.abs(dz) > 16 || Math.abs(o.y - c.y) > 2.6) continue;
      const f = dx * c.hx + dz * c.hz; if (f > 0 && f < (c.len + o.len) / 2 + Math.max(0, this.free) + 0.8 && Math.abs(dz * c.hx - dx * c.hz) < c.hw + o.hw + 0.35) return true;
    }
    return false;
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
      const most = Math.max(0, this.free - 0.12) / Math.max(dt, 1e-3) + this.lead;
      // A little too fast is taken off within a hand's breadth, not from one picture to the next.
      if (c.v > most) { const over = Math.max(0, was - this.lead), hard = this.sharp ? 1e9 : this.free < -0.25 || !this.close(c) ? 0 : (over * over) / (2 * (Math.max(0, this.free) + 0.2)); c.v = Math.max(most, Math.min(c.v, was - Math.max(11, hard) * dt)); }
      if (c.v < 0.05 && c.a <= 0.02) c.v = 0;
      c.still = c.v < 0.1 ? c.still + dt : 0;
      const go = c.v * dt;
      c.s += go; c.spin += go; c.age += dt;
      if (c.past >= 0) { c.pastS += go; if (!c.crossing && c.pastS - c.len / 2 > c.pastLine!.len + 0.4) c.past = -1; }
      c.brake = c.v < 0.2 || (c.a < -0.55 && was > c.v) ? 1 : 0;
      if (stop > 0 && stop - go <= 0) { if (this.net.ctrl[c.track] === SIGNAL && !c.slip && c.path.len > c.len + 4 /* between two halves of one junction nobody could stop */ && light(this.time - 0.6, this.net.sign[c.track]) === 2) this.faults.red++; }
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
    if (c.crossing && c.s > c.curve!.len) { c.s -= c.curve!.len; c.crossing = false; c.i = 0; if (!c.errand) this.halts(c); }
    if (c.slide && c.s + c.front > c.over[1]) c.slide = 0;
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
        if (c.big) q = N.turn[m] === AHEAD ? (N.same[m] ? 1000 : 5) : 0.0001 * N.curve(m).len; // a bus keeps to its street
        if (here === FAST && k === RAMP) q = 0.5;
        if (here === SIDE && k === SIDE && !bike) q *= 5;
        sum += q;
        if (this.rnd() * sum < q) { move = m; track = t; }
      }
    }
    c.track = track; c.move = move; c.path = N.path(track);
    c.leave = false; c.waited = 0; c.aside = 0; c.slide = 0; c.errand = null;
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
    const i = piece(P, s, P === c.path || P === c.curve ? c.i : 0), l = P.s[i + 1] - P.s[i] || 1, f = (s - P.s[i]) / l;
    this.p[0] = P.x[i] + (P.x[i + 1] - P.x[i]) * f; this.p[1] = P.z[i] + (P.z[i + 1] - P.z[i]) * f;
    return this.p;
  }

  /** Put the body on the road. The rear axle runs along the line and the car points where the line goes there, as wheels roll. */
  pose(c: Car, dt: number) {
    const P = c.crossing ? c.curve! : c.path;
    c.i = piece(P, c.s, c.i);
    const f = Math.max(0, Math.min(1, (c.s - P.s[c.i]) / (P.s[c.i + 1] - P.s[c.i] || 1)));
    c.r = P.r[c.i] + (P.r[c.i + 1] - P.r[c.i]) * f; c.d = P.d[c.i] + (P.d[c.i + 1] - P.d[c.i]) * f;
    const w = c.len > 8 ? 1.6 : 0.8, base = c.front - c.rear, ox = c.hx, oz = c.hz;
    let q = this.along(c, c.rear - w);
    const ax = q[0], az = q[1];
    q = this.along(c, c.rear + w);
    const ex = q[0], ez = q[1], l = Math.hypot(ex - ax, ez - az) || 1;
    q = this.along(c, c.rear);
    let bx = q[0] / 2 + (ax + ex) / 4, bz = q[1] / 2 + (az + ez) / 4, tx = l > 0.3 ? (ex - ax) / l : c.hx, tz = l > 0.3 ? (ez - az) / l : c.hz, bent = 0;
    const k = dt > 0 ? 1 - Math.exp(-7 * dt) : 1, side = c.crossing ? 0 : this.shift(c, P, c.s + c.front);
    if (side || Math.abs(c.tail) > 1e-4) { // beside the line
      c.tail = dt > 0 ? c.tail + (side - c.tail) * (1 - Math.exp((-c.v * dt) / base)) : side;
      const t = (side - c.tail) / base, m = 1 / Math.hypot(1, t), hx = (tx + tz * t) * m, hz = (tz - tx * t) * m;
      bx += tz * c.tail; bz -= tx * c.tail; tx = hx; tz = hz; bent = t;
      c.d -= c.tail + t * -c.rear;
    } else c.tail = 0;
    if (dt > 0) { // at a kink of its line a long body would slide: it turns in a little sooner
      const mx = bx - c.x - ox * c.rear, mz = bz - c.z - oz * c.rear, m = Math.hypot(mx, mz), off = m > 0.03 && m < 2 ? (mx * (tz + oz) - mz * (tx + ox)) / (2 * m) : 0, turn = Math.max(-0.1, Math.min(0.1, 2 * (off - Math.max(-0.08, Math.min(0.08, off)))));
      if (turn) { const hx = tx - tz * -turn, hz = tz + tx * -turn, q = Math.hypot(hx, hz); tx = hx / q; tz = hz / q; }
    }
    c.hx = tx; c.hz = tz;
    const fx = bx + c.hx * base, fz = bz + c.hz * base;
    c.x = bx - c.hx * c.rear; c.z = bz - c.hz * c.rear;
    c.yaw = Math.atan2(-c.hx, -c.hz);
    q = this.along(c, c.rear + 2 * w + 0.8);
    const gx = q[0] - ex, gz = q[1] - ez, lx = (ex - ax) / l, lz = (ez - az) / l, bend = Math.atan2(lx * gz - lz * gx, lx * gx + lz * gz) / (w + 0.8); // of the line, to the right
    const want = side || bent ? (this.shift(c, P, c.s + c.front + 1) - side - bent) : 0; // and from it to the left
    c.steer += (Math.max(-0.62, Math.min(0.62, -Math.atan(bend * base) + want)) - c.steer) * (dt > 0 ? 1 - Math.exp(-9 * dt * Math.min(1, c.v)) : 1);
    // Along bridges the height comes from the profile of the road: the ground next to their ends is rough.
    const up = this.deck(c, 0), near = up ?? this.edge, a = this.height(fx, fz, near, up === null), b = this.height(bx, bz, near, up === null), y = a + ((b - a) * c.front) / base;
    let rise = a - b;
    if (up === null) { c.y = y; c.lift = null; } else {
      c.lift = c.lift === null ? (dt > 0 ? c.y - up : y - up) : c.lift + (y - up - c.lift) * (1 - Math.exp(-(2.6 + 26 * Math.max(0, Math.abs(y - up - c.lift) - 0.2)) * dt)); // softly over the small bumps, and not through the air over a dip
      c.y = up + c.lift;
      const u = this.deck(c, c.front), w = this.deck(c, c.rear);
      if (u !== null && w !== null) rise = u - w;
    }
    const lean = c.kind === CYCLE ? 0 : Math.max(-0.018, Math.min(0.03, -c.a * 0.006)), turn = dt > 0 ? (ox * c.hz - oz * c.hx) / dt : 0;
    c.pitch += (Math.atan2(rise, base) - lean - c.pitch) * k;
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
    const W = this.world, s = W.top(x, z);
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
  put(track: number, s: number, kind: number, body = 0, job = 0): Car | null {
    if (this.cars.some((o) => o.aside && o.live && this.net.way[o.track] >> 1 === this.net.way[track] >> 1)) return null; // somebody is on the other side of that street, maybe since this very step: `around` does not know them yet
    const N = this.net, [len, hw, rear, front] = size(kind, body, job), c = this.pool.pop() ?? new Car(), no = () => { this.pool.push(c); return null; };
    c.kind = kind; c.body = body; c.job = job; c.big = len > 6.5; c.siren = c.flash = c.wary = c.pushed = false; c.most = 99; c.packs = 0; c.len = len; c.hw = hw; c.rear = rear; c.front = front;
    const at = N.path(track), i0 = piece(at, s), r = at.r[i0] + ((at.r[i0 + 1] - at.r[i0]) * (s - at.s[i0])) / (at.s[i0 + 1] - at.s[i0] || 1), w = N.way[track];
    this.plan(c, track); // which may be a turn lane that branches off this one
    const P = c.path;
    let i = 0;
    while (i < P.n - 2 && P.r[i + 1] < r) i++;
    const f = Math.max(0, Math.min(1, (r - P.r[i]) / (P.r[i + 1] - P.r[i] || 1))), d = P.d[i] + (P.d[i + 1] - P.d[i]) * f;
    c.s = P.s[i] + (P.s[i + 1] - P.s[i]) * f; c.i = i;
    if (c.s < len * 0.6 || c.s > P.len - len * 0.5 - 0.4) return no();
    if (N.kind[w >> 1] <= RAMP && ((c.s < 45 && !this.gate(w)) || (c.move >= 0 && P.len - c.s < 95))) return no(); // not where streams merge
    let v = Math.min(N.limit[w >> 1] * (N.kind[w >> 1] <= RAMP ? this.flow : 1), pace(P, c.s, i)) * (kind === CYCLE ? 0.45 : kind === BUS ? 0.8 : 0.92);
    const x = P.x[i] + (P.x[i + 1] - P.x[i]) * f, z = P.z[i] + (P.z[i + 1] - P.z[i]) * f;
    for (const o of this.cars) {
      if (!o.crossing && N.way[o.track] === w) {
        if (Math.min(Math.abs(o.d - d), Math.abs(o.d - N.offset(c.track, o.r)), Math.abs(N.offset(o.track, o.r) - d)) > hw + o.hw + 0.3) continue;
        const g = Math.abs(o.r - r) - (len + o.len) / 2, back = o.r > r ? v : o.v;
        if (g < 5 + back * 0.9) return no();
        if (o.r > r) v = Math.min(v, Math.sqrt(o.v * o.v + 3 * (g - 3)));
      } else if (Math.abs(o.x - x) < 16 && Math.abs(o.z - z) < 16 && Math.abs(o.y - c.y) < 40) { if (o.crossing ? c.s < 22 || P.len - c.s < 22 : Math.hypot(o.x - x, o.z - z) < (len + o.len) / 2 && Math.abs(o.hx) < 2 && !this.beside(o, x, z)) return no(); }
    }
    const stop = P.len - c.s - len / 2; // it may have to wait there, even at a green light
    if (c.move >= 0 && N.ctrl[c.track] !== MERGE) v = Math.min(v, Math.sqrt(Math.max(0, 3.4 * (stop - 1))));
    c.id = this.ids++; c.live = true;
    c.crossing = false; c.past = -1; c.pastS = 0; c.pastLine = c.curve = null; c.held = 0; c.honked = false; c.still = 0; c.bar = 1e9; c.stuck = 0; c.age = 0; c.spin = this.rnd() * 6; c.a = 0; c.pitch = 0; c.roll = 0; c.route = 0; c.brake = 0; c.halt = 0; c.doors = 0; c.steer = 0; c.tail = 0; c.settled = this.rnd() * 5; c.slip = false; c.far = false;
    c.zeal = 0.9 + 0.17 * this.rnd();
    c.v = v; c.lift = null;
    this.halts(c);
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
