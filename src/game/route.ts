import { bends } from '../landmarks/exteriors/passages.ways';
import { MAIN, RAMP, type Net } from '../landmarks/street/net';
import { C } from '../world/classes';
import { loadPack } from '../world/format';
import type { World } from '../world/world';
import type { Atlas } from './atlas';
import { DX, DZ, Scout } from './scout';

/** How one travels, which decides where a route may run. */
export type Way = 'foot' | 'bike' | 'car' | 'water' | 'hover' | 'air';
export type Line = readonly (readonly [number, number])[];

/** Metres of a square, and how many squares of the 2 m overview fit along its side. */
const RES = 6, SUB = 3;
/** Cost of ten metres on each class of ground. What is not named here is in the way: buildings, tracks, water. */
const COST: Record<'foot' | 'bike' | 'car', [number, ...number[]][]> = {
  foot: [[10, C.SIDEWALK, C.PLAZA, C.PATH, C.TRAIL, C.BOARDWALK], [11, C.STREET, C.STEPS], [12, C.ALLEY, C.SERVICE, C.DECK], [14, C.PARKING, C.PIER, C.TRACK], [16, C.LAWN, C.PITCH, C.INFIELD, C.SAND], [19, C.GRASS, C.DIRT, C.COURT, C.PLAYGROUND, C.PAVED], [24, C.MEADOW, C.ROCK, C.WOODS, C.FLOWERS], [70, C.NONE]],
  bike: [[10, C.TRAIL], [11, C.PATH, C.BOARDWALK], [12, C.STREET], [14, C.ALLEY, C.SERVICE, C.DECK], [17, C.SIDEWALK, C.PLAZA], [16, C.PARKING, C.PIER, C.TRACK], [24, C.LAWN, C.GRASS, C.PITCH, C.INFIELD, C.DIRT, C.COURT, C.PLAYGROUND, C.PAVED], [40, C.MEADOW, C.SAND, C.WOODS, C.ROCK, C.FLOWERS, C.STEPS], [90, C.NONE]],
  car: [[10, C.STREET, C.HIGHWAY], [15, C.ALLEY, C.SERVICE, C.PARKING], [30, C.PATH, C.TRAIL, C.PLAZA, C.SIDEWALK, C.BOARDWALK, C.DECK], [45, C.LAWN, C.GRASS, C.PITCH, C.INFIELD, C.DIRT, C.PAVED, C.SAND, C.TRACK, C.COURT, C.PLAYGROUND], [90, C.MEADOW, C.NONE, C.WOODS]],
};
const PAINT = [C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN];
/** What a right-angled turn costs, in the same measure: ten is a metre of sidewalk times ten. On a grid of streets every staircase is as
 *  long as the way with one corner, but nobody would ride it. */
const TURN: Record<Way, number> = { foot: 72, bike: 144, car: 176, water: 20, hover: 90, air: 0 };
/** Full circle in the units headings are kept in, and how far one may deviate from the way one was going before it counts as a turn: a
 *  slanted street is made of steps in two directions. */
const RING = 256, STRAY = 36;
/** Squares that hang together must be this many, or they are an island. */
const ISLE = 700;
/** Fewer squares than this that one gets to are a fenced yard. What it costs to go over a fence there, and how many squares from the end that is allowed. */
const PEN = 500, FENCE = 90, HOP = 24;

interface Job { slot: string; way: Way; run: Generator<void, Line | null>; done: (l: Line | null) => void }

/** Finds ways over the ground: along streets, sidewalks and park paths on foot and on wheels, over open water in a boat.
 *  It works on the 2 m map of the ground that is always in memory, with streets and mapped walks laid over it so that bridges and
 *  underpasses connect. All of it runs in small slices, so nothing ever waits for it. */
export class Router {
  private w: number; private h: number;
  private maps = new Map<string, Uint8Array>();
  /** Where in its square a way runs, from the middle, in steps of 5 cm: x and z, on the line of the sidewalk for walkers, in the middle of the street on wheels. */
  private seats: { walk: Int8Array; street: Int8Array } | null = null;
  /** Notes of a search. Each square has two places: reached along a north-south way, and along an east-west one. */
  private g: Float32Array | null = null; private back!: Uint8Array; private head!: Uint8Array; private mark!: Uint16Array; private turn = 0;
  private jobs: Job[] = [];
  /** Longest slice so far, and how many took more than a frame has, for the tests. */
  worst = 0; late = 0;
  /** Knows of the fences around the player. */
  readonly scout: Scout;

  constructor(private world: World, private atlas: Atlas, /** Sidewalks and crossings, once they are loaded. */ private net: () => Net | null) {
    const o = world.man.overview;
    this.w = Math.ceil(o.w / SUB); this.h = Math.ceil(o.h / SUB);
    this.scout = new Scout(world, this.w, this.h, RES);
  }

  /** Fetch the survey of the whole map, 105 KB. Until it is there, or without it, everything counts as open that the map of the ground says so. */
  load() { if (this.asked) return; this.asked = true; loadPack(`${this.world.base}/ways.bin`).then((p) => { if (p.m.w !== this.w || p.m.h !== this.h) return; const L = p.a.links ?? [], links = new Map<number, [number, number][]>(), lay = (a: number, b: number, c: number) => { const l = links.get(a); if (l) l.push([b, c]); else links.set(a, [[b, c]]); }; for (let i = 0; i + 2 < L.length; i += 3) { lay(L[i], L[i + 1], L[i + 2]); lay(L[i + 1], L[i], L[i + 2]); } this.scout.links = links; this.scout.base = p.a.ways as Uint8Array; }).catch(() => {}); }
  private asked = false;
  /** Is the survey there? Then the ways found before can be looked for once more. */
  get surveyed() { return !!this.scout.base; }
  get busy() { return this.jobs.length > 0; }
  /** Is it still looking for this one? */
  seeks(slot: string) { return this.jobs.some((j) => j.slot === slot); }
  /** Look for a way. Wishes are worked off one after the other, since they share their notes. A new one takes the place of the last one of its name. */
  ask(way: Way, from: [number, number], to: [number, number], done: (l: Line | null) => void, slot = 'way') { this.load(); this.jobs = this.jobs.filter((j) => j.slot !== 'map' || j.way === way); const j = { slot, done, way, run: this.find(way, from, to) }, i = this.jobs.findIndex((q) => q.slot === slot); if (i < 0) this.jobs.push(j); else this.jobs[i] = j; }
  /** Make the map for a way of travelling ahead of time, while there is nothing else to do: the first line is there at once then, and not after seconds. */
  ready(way: Way) {
    if (way === 'air' || this.jobs.length || !this.net() || !this.surveyed || [...this.maps.keys()].some((k) => k.replace(/[+*]/g, '') === way && (k.endsWith('*') || way === 'car' || way === 'water' || way === 'hover'))) return;
    const map = this.map(way);
    this.jobs.push({ slot: 'map', way, run: (function* () { yield* map; return null; })(), done() {} });
  }
  /** Is there nothing to do but that? */
  get idle() { return this.jobs.every((j) => j.slot === 'map'); }
  stop(slot = 'way') { this.jobs = this.jobs.filter((j) => j.slot !== slot); }
  /** Work on it for some milliseconds. */
  work(ms: number) {
    const j = this.jobs[0];
    if (!j) return;
    const t0 = performance.now();
    let r: IteratorResult<void, Line | null>;
    do r = j.run.next(); while (!r.done && performance.now() - t0 < ms);
    const t = performance.now() - t0; this.worst = Math.max(this.worst, t); if (t > 16) this.late++;
    if (r.done) { this.jobs.shift(); j.done(r.value); }
  }
  /** All at once, for tests. */
  now(way: Way, from: [number, number], to: [number, number]): Line | null { const r = this.find(way, from, to); let s = r.next(); while (!s.done) s = r.next(); return s.value; }

  private i(x: number) { return Math.max(0, Math.min(this.w - 1, Math.floor((x - this.world.man.x0) / RES))); }
  private j(z: number) { return Math.max(0, Math.min(this.h - 1, Math.floor((z - this.world.man.z0) / RES))); }
  private x(i: number) { return this.world.man.x0 + (i + 0.5) * RES; }
  private z(j: number) { return this.world.man.z0 + (j + 0.5) * RES; }
  /** The point of a square that a line goes through. */
  private seat(k: number, way: Way): [number, number] { const s = way === 'foot' ? this.seats?.walk : way === 'bike' || way === 'car' ? this.seats?.street : null, x = this.x(k % this.w), z = this.z((k / this.w) | 0); return s ? [x + s[k * 2] * 0.05, z + s[k * 2 + 1] * 0.05] : [x, z]; }
  /** Remember where a line runs through its squares: the point nearest to the middle of each. */
  private sit(p: ArrayLike<number>, s: Int8Array, near: Uint8Array) {
    for (let a = 0; a + 3 < p.length; a += 2) {
      const dx = p[a + 2] - p[a], dz = p[a + 3] - p[a + 1], n = Math.max(1, Math.ceil(Math.hypot(dx, dz)));
      for (let e = 0; e <= n; e++) { const x = p[a] + (dx * e) / n, z = p[a + 1] + (dz * e) / n, i = this.i(x), j = this.j(z), k = j * this.w + i, u = Math.round((x - this.x(i)) * 20), v = Math.round((z - this.z(j)) * 20), d = Math.min(254, Math.hypot(u, v)) + 1; if (!near[k] || d < near[k]) { near[k] = d; s[k * 2] = u; s[k * 2 + 1] = v; } }
    }
  }

  // --------------------------------------------------------------- the map --
  /** Cost of every square, 0 where there is no way. */
  private *map(way: Way): Generator<void, Uint8Array> {
    const net = this.net(), B = way === 'foot' || way === 'bike' ? this.scout.base : null, id = way === 'water' || way === 'hover' ? way : `${way}${net ? '+' : ''}${B ? '*' : ''}`, have = this.maps.get(id);
    if (have) return have;
    const { w, h } = this, M = new Uint8Array(w * h), o = this.world.overview, { w: ow, h: oh } = this.world.man.overview, O = this.world.outer, wet = way === 'water' || way === 'hover', cost = new Uint8Array(256);
    if (way !== 'water') for (const [c, ...k] of COST[way === 'foot' ? 'foot' : way === 'bike' ? 'bike' : 'car']) for (const q of k) cost[q] = c;
    for (const q of PAINT) cost[q] = cost[C.STREET];
    if (way === 'hover') for (const q of [C.SAND, C.LAWN, C.GRASS, C.PATH, C.TRAIL]) cost[q] = 12;
    if (wet) for (const q of [C.LAKE, C.RIVER, C.POND]) cost[q] = 10;
    const lake = (i: number, j: number) => { const a = Math.floor((this.x(i) + O.half) / O.res), b = Math.floor((this.z(j) + O.half) / O.res); return O.cls[b * O.n + a] === C.LAKE; };
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let best = 0, dry = 0, far = -1;
        for (let v = j * SUB; v < Math.min(oh, j * SUB + SUB); v++) for (let u = i * SUB; u < Math.min(ow, i * SUB + SUB); u++) {
          let k = o[v * ow + u];
          if (!k && (far < 0 ? (far = lake(i, j) ? 1 : 0) : far)) k = C.LAKE; // beyond the map: asked once a square
          const c = cost[k];
          if (!c) dry++; else if (!best || c < best) best = c;
        }
        M[j * w + i] = way === 'water' ? (dry > 5 ? 0 : dry ? 24 + dry * 4 : 10) : dry > 5 ? 0 : best && best + dry * 3; // well away from walls and moorings
      }
      if (j % 4 === 3) yield;
    }
    if (way === 'water') yield* this.arches(M);
    else {
      // The 606 lies on a bank with few ways up. Only the survey knows them: without it the trail is something to cross under a street, not to turn onto.
      if (!B) for (const l of this.atlas.lines) if (/606|Bloomingdale Trail/.test(this.atlas.names[l[0]])) this.draw(l, (k) => { if (M[k] && M[k] < 45) M[k] = 45; }, 1);
      yield;
      // Nobody walks up a ramp of the expressway or the Drive.
      if (net && (way === 'foot' || way === 'bike')) { for (let q = 0; q < net.links; q++) if (net.kind[q] <= RAMP) { net.street(q, flat); this.draw(flat, (k) => { M[k] = 0; }); if (q % 150 === 149) yield; } yield; }
      let n = 0;
      const lay = (p: ArrayLike<number>, c: number) => this.draw(p, (k) => { if (!M[k] || M[k] > c + 6) M[k] = c + 6; }); // a little dearer, since much of such a square is wall
      for (const l of this.atlas.lines) { const name = this.atlas.names[l[0]]; if ((!B && /606|Bloomingdale Trail/.test(name)) || (way !== 'car' && way !== 'hover' && /Expressway|Lake Shore D/.test(name))) continue; lay(l, /Trail/.test(name) ? cost[C.TRAIL] : cost[C.STREET]); if (++n % 60 === 0) yield; }
      if (net && !this.seats) {
        const S = { walk: new Int8Array(2 * w * h), street: new Int8Array(2 * w * h) }, near = new Uint8Array(w * h);
        yield;
        for (let q = 0; q < net.links; q++) { if (net.kind[q] > RAMP) { net.street(q, flat); this.sit(flat, S.street, near); } if (q % 60 === 59) yield; }
        near.fill(0); yield;
        for (let q = 0; q < net.walks; q++) { if (net.low(q)) continue; /* the survey has its own links there */ net.trace(q, flat); this.sit(flat, S.walk, near); if (q % 70 === 69) yield; }
        // On a trail everybody keeps to the asphalt: beside it are the bank of The 606 or the stones of the lake.
        for (const w of ['walk', 'street'] as const) { near.fill(0); for (const l of this.atlas.lines) if (/Trail|606/.test(this.atlas.names[l[0]])) this.sit(l.slice(1), S[w], near); yield; }
        this.seats = S;
      }
      // Main streets are a little better: easier to follow, and one stays on them. On wheels one keeps to the middle, away from doors and parked cars.
      if (net && way !== 'hover') {
        const kin = new Uint8Array(w * h), wheels = way !== 'foot';
        for (let q = 0; q < net.links; q++) {
          const main = net.kind[q] === MAIN;
          if (net.kind[q] <= RAMP || (!main && !wheels)) continue;
          net.street(q, flat);
          if (main) this.draw(flat, (k) => { if (M[k] && !(kin[k] & 1)) { kin[k] |= 1; M[k] = Math.max(8, M[k] - (wheels ? 2 : 1)); } }, 1);
          if (wheels) this.draw(flat, (k) => { if (!(kin[k] & 2)) { kin[k] |= 2; M[k] = Math.max(8, Math.min(M[k] || 13, 13) - 3); } });
          if (q % 150 === 149) yield;
        }
        yield;
      }
      if (net && (way === 'foot' || way === 'bike')) for (let q = 0; q < net.walks; q++) { if (net.low(q)) continue; net.trace(q, flat); lay(flat, way === 'foot' ? 10 : 13); if (q % 400 === 399) yield; }
    }
    // Nobody can leave the playable area.
    const P = this.world.play;
    for (let j = 0; j < h; j++) {
      const z = this.z(j), X: number[] = [];
      for (let a = 0, b = P.length - 2; a < P.length; b = a, a += 2) if (P[a + 1] > z !== P[b + 1] > z) X.push(P[a] + ((z - P[a + 1]) * (P[b] - P[a])) / (P[b + 1] - P[a + 1]));
      X.sort((a, b) => a - b);
      let k = 0;
      for (let i = 0; i < w; i++) { const x = this.x(i); while (k < X.length && X[k] < x) k++; if (k % 2 === 0) M[j * w + i] = 0; }
      if (j % 3 === 2) yield;
    }
    // Only where somebody has stood. The map of the ground knows neither footbridges nor what lies below a bridge. Nothing keeps one from walking
    // across the Drive itself, but that is only for where there is no other way within half a mile. The tracks of the L are not for walking.
    if (B) for (let k = 0; k < w * h; k++) { if (!(B[k] & 1)) M[k] = 0; else if (!M[k]) { const top = o[(((k / w) | 0) * SUB + 1) * ow + (k % w) * SUB + 1]; if (B[k] & 4) M[k] = 14; else if (top === C.HIGHWAY) M[k] = 250; else if (B[k] & 2 && top !== C.BALLAST && top !== C.TIES) M[k] = 14; } if (k % 16000 === 15999) yield; }
    // Docks, courtyards and other small islands that nothing leads to: no route shall begin or end there.
    const seen = new Uint8Array(w * h), stack: number[] = [], isle: number[] = [];
    let busy = 0;
    for (let k = 0; k < w * h; k++) {
      if (k % 60000 === 59999) yield;
      if (!M[k] || seen[k]) continue;
      stack.push(k); seen[k] = 1; isle.length = 0;
      let n = 0;
      while (stack.length) { const q = stack.pop()!, i = q % w; if (n++ < ISLE) isle.push(q); for (const e of [q - 1, q + 1, q - w, q + w]) if (M[e] && !seen[e] && !(e === q - 1 && !i) && !(e === q + 1 && i === w - 1)) { seen[e] = 1; stack.push(e); } if (++busy % 9000 === 0) yield; }
      if (n < (way === 'water' ? 12 : ISLE)) for (const q of isle) M[q] = 0;
    }
    for (const q of ['', '+', '*']) if (`${way}${q}` !== id) this.maps.delete(`${way}${q}`); // made without the walks, or without the survey
    if (this.maps.size > 1) this.maps.delete(this.maps.keys().next().value!);
    this.maps.set(id, M);
    return M;
  }

  /** Squares along a line of x, z pairs. Atlas lines have the street's number first. */
  private draw(p: ArrayLike<number>, f: (k: number) => void, wide = 0) {
    for (let a = p.length % 2; a + 3 < p.length; a += 2) {
      const dx = p[a + 2] - p[a], dz = p[a + 3] - p[a + 1], n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / (RES / 2)));
      for (let s = 0; s <= n; s++) { const x = p[a] + (dx * s) / n, z = p[a + 1] + (dz * s) / n; for (let u = -wide; u <= wide; u++) for (let v = -wide; v <= wide; v++) f(this.j(z + v * RES) * this.w + this.i(x + u * RES)); }
    }
  }

  /** Boats pass under bridges: what is narrow, carries a road or tracks and has water on both sides is open. */
  private *arches(M: Uint8Array): Generator<void> {
    const { w, h } = this, o = this.world.overview, ow = this.world.man.overview.w, road = new Set<number>([C.STREET, C.HIGHWAY, C.SIDEWALK, C.BALLAST, C.TIES, C.DECK, C.TRAIL, C.PATH, ...PAINT]), found: number[] = [];
    for (let j = 1; j < h - 1; j++) {
      for (let i = 1; i < w - 1; i++) {
        const k = j * w + i;
        if (M[k] || !road.has(o[(j * SUB + 1) * ow + i * SUB + 1])) continue;
        for (const d of [1, w, w + 1, w - 1]) { let a = 1, b = 1; while (a < 9 && !M[k + a * d]) a++; while (b < 9 && !M[k - b * d]) b++; if (a + b < 10 && k - b * d >= 0 && M[k + a * d] && M[k - b * d]) { found.push(k); break; } }
      }
      if (j % 40 === 39) yield;
    }
    for (const k of found) M[k] = 14;
  }

  // ------------------------------------------------------------- the search --
  /** Nearest open square, at most 240 m off. */
  private open(M: Uint8Array, x: number, z: number): number {
    const i0 = this.i(x), j0 = this.j(z);
    let best = -1, bd = Infinity;
    for (let r = 0; r <= 40; r++) {
      for (let a = -r; a <= r; a++) for (const [i, j] of [[i0 + a, j0 - r], [i0 + a, j0 + r], [i0 - r, j0 + a], [i0 + r, j0 + a]]) {
        if (i < 0 || j < 0 || i >= this.w || j >= this.h) continue;
        const c = M[j * this.w + i], d = Math.hypot(i - i0, j - j0) + (c > 60 ? 6 : 0);
        if (c && d < bd) { bd = d; best = j * this.w + i; }
      }
      if (best >= 0 && bd <= r) break;
    }
    return best;
  }

  /** Can one get from a square to the one beside it, as far as the scout knows? */
  private passes(a: number, b: number) { const i = (b % this.w) - (a % this.w), j = ((b / this.w) | 0) - ((a / this.w) | 0); for (let d = 0; d < 8; d++) if (DX[d] === i && DZ[d] === j) return this.scout.open(a, d); return true; }
  /** The squares the search went over to find a line. The line itself is moved to the middle of the sidewalk afterwards, so it may cut a corner that one cannot. */
  private crossed = new WeakMap<Line, number[]>();
  /** The squares of a way, one beside the other, to be felt out by the scout and to be asked again later whether they are still open. */
  under(l: Line): number[] { return this.crossed.get(l) ?? []; }
  /** Has something on these squares turned out to be closed? The last two do not count: a door may be a little beside them. */
  closed(squares: number[]) { for (let i = 1; i < squares.length - 2; i++) if (!this.passes(squares[i - 1], squares[i])) return true; return false; }

  private *find(way: Way, from: [number, number], to: [number, number]): Generator<void, Line | null> {
    if (way === 'air') return [from, to];
    const M = yield* this.map(way), a = this.open(M, ...from), b = this.open(M, ...to), land = way === 'foot' || way === 'bike' || way === 'car';
    if (a < 0 || b < 0) return null;
    // Whoever stands in a fenced yard, or wants to go into one, gets a way as well: over as few fences as possible, close to that end only.
    const loose = land && (this.penned(M, a) || this.penned(M, b));
    return (yield* this.look(way, from, to, loose)) ?? (land && !loose ? yield* this.look(way, from, to, true) : null);
  }
  /** Does no way lead out from here? */
  private penned(M: Uint8Array, k0: number) {
    const { w } = this, seen = new Set([k0]), l = [k0];
    while (l.length && seen.size < PEN) { const k = l.pop()!; for (let d = 0; d < 8; d++) { const q = k + DX[d] + DZ[d] * w; if (!M[q] || seen.has(q) || !this.scout.open(k, d) || (d & 1 && (!M[k + DX[d]] || !M[k + DZ[d] * w]))) continue; seen.add(q); l.push(q); } }
    return seen.size < PEN;
  }
  private *look(way: Way, from: [number, number], to: [number, number], loose: boolean): Generator<void, Line | null> {
    const M = yield* this.map(way), { w } = this, n = w * this.h;
    if (!this.g) { const g = new Float32Array(2 * n); yield; this.back = new Uint8Array(2 * n); yield; this.head = new Uint8Array(2 * n); yield; this.mark = new Uint16Array(2 * n); this.g = g; yield; }
    if (this.turn > 65000) { this.mark.fill(0); this.turn = 0; }
    // A place is a square times two, plus one if it was reached going east or west. `back` is the last step, 8 more if the place before it was of that second kind, and 16 more once
    // it has been worked off: it is not opened again for a slightly better way, or tiny gains at the corners would go round for seconds.
    const { back, head, mark } = this, g = this.g, a = this.open(M, ...from), b = this.open(M, ...to), seen = ++this.turn * 1, corner = TURN[way], S = way === 'water' || way === 'hover' ? null : this.scout;
    if (a < 0 || b < 0) return null;
    const bi = b % w, bj = (b / w) | 0, ai = a % w, aj = (a / w) | 0, tight = (i: number, j: number) => loose && (Math.max(Math.abs(i - ai), Math.abs(j - aj)) < HOP || Math.max(Math.abs(i - bi), Math.abs(j - bj)) < HOP), guess = (k: number) => { const u = Math.abs((k % w) - bi), v = Math.abs(((k / w) | 0) - bj); return (Math.max(u, v) + 0.4142 * Math.min(u, v)) * 9.6; };
    // A heap of squares, the most promising one first.
    const K: number[] = [], F: number[] = [];
    const push = (k: number, f: number) => { let i = K.length; K.push(k); F.push(f); while (i) { const p = (i - 1) >> 1; if (F[p] <= f) break; K[i] = K[p]; F[i] = F[p]; i = p; } K[i] = k; F[i] = f; };
    const pop = () => { const k = K[0], lk = K.pop()!, lf = F.pop()!, m = K.length; if (m) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= m) break; if (c + 1 < m && F[c + 1] < F[c]) c++; if (F[c] >= lf) break; K[i] = K[c]; F[i] = F[c]; i = c; } K[i] = lk; F[i] = lf; } return k; };
    const START = 255, SHUT = 16, LINK = 32, links = way === 'foot' || way === 'bike' ? this.scout.links : null, via = new Map<number, number>(); // places reached by a link, and from where
    g[a * 2] = 0; mark[a * 2] = seen; back[a * 2] = START; push(a * 2, guess(a));
    let count = 0, hit = -1;
    while (K.length) {
      const f = F[0], p = pop(), k = p >> 1;
      if (k === b) { hit = p; break; }
      if (f > g[p] + guess(k) + 0.01) continue; // a better way here was found since
      const last = back[p]; back[p] = last | SHUT;
      const i = k % w, j = (k / w) | 0, was = head[p], first = last === START;
      for (let d = 0; d < 8; d++) {
        const u = i + DX[d], v = j + DZ[d], q = v * w + u;
        if (u < 0 || v < 0 || u >= w || v >= this.h || !M[q]) continue;
        if (d & 1 && (!M[j * w + u] || !M[v * w + i])) continue; // not between two corners
        const hop = S && !S.open(k, d) ? FENCE : 0;
        if (hop && !tight(i, j)) continue;
        // The way one was going follows the steps with a little delay, so that a slanted street is straight and a corner is not.
        const go = d * 32, off = first ? 0 : ((go - was + 3 * 128) & (RING - 1)) - 128, stray = Math.abs(off);
        const c = g[p] + ((M[k] + M[q]) / 2) * (d & 1 ? 1.4142 : 1) + (stray > STRAY ? (corner * (stray - STRAY)) / (64 - STRAY) : 0) + hop;
        const h = first ? go : (was + Math.round(off * 0.22) + RING) & (RING - 1), side = (h + 32) & 64 ? 0 : 1, o = q * 2 + side;
        if (mark[o] === seen && (back[o] & SHUT || c >= g[o])) continue;
        mark[o] = seen; g[o] = c; back[o] = d + ((p & 1) << 3); head[o] = h; push(o, c + guess(q));
      }
      // Below a bridge, or over one, where the squares in between belong to the other level.
      if (links?.has(k)) for (const [q, dear] of links.get(k)!) {
        const du = (q % w) - i, dv = ((q / w) | 0) - j, go = (Math.round(Math.atan2(dv, du) / (Math.PI / 4)) & 7) * 32, off = first ? 0 : Math.abs(((go - was + 3 * 128) & (RING - 1)) - 128), o = q * 2 + ((go + 32) & 64 ? 0 : 1);
        const c = g[p] + dear * Math.hypot(du, dv) + (off > STRAY ? (corner * (off - STRAY)) / (64 - STRAY) : 0);
        if (!M[q] || (mark[o] === seen && (back[o] & SHUT || c >= g[o]))) continue;
        mark[o] = seen; g[o] = c; back[o] = LINK; via.set(o, p); head[o] = go; push(o, c + guess(q));
      }
      if (++count % 200 === 0) yield;
    }
    if (hit < 0) return null;
    const way0: number[] = [], cost: number[] = [0];
    for (let p = hit; ; ) { way0.push(p >> 1); const s = back[p]; if (s === START) break; const d = s & 7; p = s & LINK ? via.get(p)! : ((p >> 1) - DX[d] - DZ[d] * w) * 2 + ((s >> 3) & 1); }
    way0.reverse();
    for (let i = 1; i < way0.length; i++) { const p = way0[i - 1], q = way0[i]; cost.push(cost[i - 1] + ((M[p] + M[q]) / 2) * Math.hypot((q % w) - (p % w), ((q / w) | 0) - ((p / w) | 0)) + (S && !this.passes(p, q) ? FENCE : 0)); }
    yield;
    // Pull it straight: from each point on to the farthest one that can be reached directly at the same cost. `over` hears of the squares in between.
    const direct = (p: number, q: number, over?: (k: number) => void) => {
      const u = p % w, v = (p / w) | 0, du = (q % w) - u, dv = ((q / w) | 0) - v, m = Math.max(Math.abs(du), Math.abs(dv)) * 2, step = Math.hypot(du, dv) / m;
      let c = 0, last = p;
      for (let s = 0; s <= m; s++) {
        const at = s === m ? q : Math.round(v + (dv * (s + 0.5)) / m) * w + Math.round(u + (du * (s + 0.5)) / m), e = M[at];
        if (!e) return Infinity;
        if (S && at !== last && !this.passes(last, at)) { if (!tight(last % w, (last / w) | 0)) return Infinity; c += FENCE; }
        if (s < m) c += e * step;
        if (at !== last) over?.(at);
        last = at;
      }
      return c;
    };
    const out: [number, number][] = [], squares = [way0[0]];
    for (let i = 0; i < way0.length - 1;) {
      out.push(this.seat(way0[i], way));
      let j = i + 1;
      for (let s = 2; s > 0 && i + s < way0.length; s = Math.min(s + 2, s * 1.5 | 0)) { if (direct(way0[i], way0[i + s]) <= (cost[i + s] - cost[i]) * 1.015 + 2) j = i + s; else if (s > (j - i) * 1.6 + 6) break; }
      if (j === i + 1 && links?.get(way0[i])?.some(([q]) => q === way0[j])) { const [a, b] = [this.seat(way0[i], way), this.seat(way0[j], way)], l = bends(a[0], a[1], b[0], b[1]); if (l) out.push(...l); } // a tunnel for walkers is not straight from end to end
      if (j === i + 1) squares.push(way0[j]); else direct(way0[i], way0[j], (k) => squares.push(k));
      i = j;
      yield;
    }
    out.push(this.seat(way0[way0.length - 1], way));
    // It begins and ends where one really is and wants to go: inside a building the way starts at the nearest street.
    const near = (p: [number, number], q: [number, number]) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 7;
    if (near(from, out[0])) out[0] = from; else out.unshift(from);
    if (near(to, out[out.length - 1]) && out.length > 1) out[out.length - 1] = to; else out.push(to);
    this.crossed.set(out, squares);
    return out;
  }
}
const flat: number[] = [];

/** Length of a line in metres. */
export const span = (l: Line) => { let s = 0; for (let i = 1; i < l.length; i++) s += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); return s; };

/** A line one travels along: where one is on it, how far off, and what is left. */
export class Course {
  /** Metres from the start to each point. */
  private s: number[] = [0];
  private at = 0;
  /** The router's squares below it. */
  under: number[] = [];
  /** Metres along it and beside it. */
  gone = 0; off = 0;
  constructor(readonly line: Line) { for (let i = 1; i < line.length; i++) this.s.push(this.s[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1])); }
  get total() { return this.s[this.s.length - 1]; }
  get left() { return Math.max(0, this.total - this.gone) + this.off; }

  follow(x: number, z: number) {
    const L = this.line;
    let bd = Infinity;
    for (let i = Math.max(0, this.at - 2); i < L.length - 1 && (i < this.at + 12 || this.s[i] < this.gone + 250); i++) {
      const [ax, az] = L[i], ex = L[i + 1][0] - ax, ez = L[i + 1][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))), d = Math.hypot(x - ax - ex * t, z - az - ez * t);
      if (d < bd - 0.01) { bd = d; this.at = i; this.gone = this.s[i] + (this.s[i + 1] - this.s[i]) * t; }
    }
    this.off = bd === Infinity ? 0 : bd;
  }
  /** Point after so many metres. */
  point(m: number): [number, number] {
    const L = this.line, S = this.s;
    let i = Math.min(this.at, L.length - 2);
    if (S[i] > m) i = 0;
    while (i < L.length - 2 && S[i + 1] < m) i++;
    const t = Math.max(0, Math.min(1, (m - S[i]) / (S[i + 1] - S[i] || 1)));
    return [L[i][0] + (L[i + 1][0] - L[i][0]) * t, L[i][1] + (L[i + 1][1] - L[i][1]) * t];
  }
  /** Metres over which it leaves the squares one can stand on, to a goal in the water for example. */
  tail = 0;
  /** Is one where the ground ends? */
  get ended() { return this.tail > 0 && this.off < 9 && this.total - this.tail - this.gone < 9; }
  /** What still lies ahead, for the maps. */
  rest(): [number, number][] { return [this.point(this.gone), ...this.line.slice(this.at + 1).map((p) => [p[0], p[1]] as [number, number])]; }
}
