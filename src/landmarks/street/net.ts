import { loadPack, type Arr } from '../../world/format';
import { PASSAGES } from '../exteriors/passages.data';
import { through } from '../exteriors/passages.ways';

/** Link classes, what a track ends at, and kinds of movement, as written by pipeline/build_streets.py. */
export const FAST = 0, RAMP = 1, MAIN = 2, MINOR = 3, DRIVE = 4, SIDE = 5;
export const FREE = 0, STOP = 1, SIGNAL = 2, MERGE = 3;
export const AHEAD = 0, LEFT = 1, RIGHT = 2;
/** Kinds of track: through lane, left and right turn lane, bicycle. */
export const THROUGH = 0, TURN_L = 1, TURN_R = 2, BIKE = 3;
/** Kinds of walk: sidewalk, crossing without lights, crossing with lights. */
export const WALK = 0, CROSS = 1, CROSS_LIT = 2;

/** A line to drive along. For tracks `r` is the distance along the middle of the street and `d` how far right of it. */
export interface Path { n: number; x: Float32Array; z: Float32Array; s: Float32Array; r: Float32Array; d: Float32Array; /** Fastest speed that is comfortable at each point, and anywhere. */ cap: Float32Array; top: number; len: number }

export interface BusStop { id: number; way: number; r: number; x: number; z: number; shelter: number }

const enum Lat { Accel = 2.3 }

/** Collects points, then makes a Path with rounded corners. */
class Pen {
  private p: number[] = [];
  add(x: number, z: number, r: number, d: number) {
    const p = this.p, n = p.length;
    if (n && Math.hypot(p[n - 4] - x, p[n - 3] - z) < 0.02) return;
    p.push(x, z, r, d);
  }
  /** Several bends close together become one corner, where the lines before and after them meet, with room on both sides to round it. */
  private corners() {
    const p = this.p, turn = (i: number) => { const a = i * 4, ax = p[a] - p[a - 4], az = p[a + 1] - p[a - 3], bx = p[a + 4] - p[a], bz = p[a + 5] - p[a + 1]; return Math.atan2(ax * bz - az * bx, ax * bx + az * bz); };
    const far = (i: number, x: number, z: number) => Math.hypot(p[i * 4] - x, p[i * 4 + 1] - z);
    for (let i = 1; i < p.length / 4 - 1; i++) {
      let sum = turn(i), j = i;
      if (Math.abs(sum) < 0.12) continue;
      while (j + 2 < p.length / 4 && far(j + 1, p[i * 4], p[i * 4 + 1]) < 11) { const t = turn(j + 1); if (t * Math.sign(sum) < -0.12) break; sum += t; j++; }
      if (Math.abs(sum) < 0.6 || Math.abs(sum) > 2.5) continue;
      const a = i * 4, b = j * 4, ux = p[a] - p[a - 4], uz = p[a + 1] - p[a - 3], vx = p[b + 4] - p[b], vz = p[b + 5] - p[b + 1], den = ux * vz - uz * vx, t = ((p[b] - p[a]) * vz - (p[b + 1] - p[a + 1]) * vx) / (den || 1e-9), x = p[a] + ux * t, z = p[a + 1] + uz * t;
      if (Math.hypot(x - p[a], z - p[a + 1]) > 16) continue;
      let f = i, l = j; // points close by that hardly bend would leave no room for the curve
      while (f > 1 && far(f - 1, x, z) < 12 && Math.abs(turn(f - 1)) < 0.12) f--;
      while (l < p.length / 4 - 2 && far(l + 1, x, z) < 12 && Math.abs(turn(l + 1)) < 0.12) l++;
      p.splice(f * 4, (l - f + 1) * 4, x, z, (p[a + 2] + p[b + 2]) / 2, (p[a + 3] + p[b + 3]) / 2);
      i = f;
    }
  }
  /** The few kinks that are left: a wide curve from some metres before each of them to some metres after it. */
  private ease(q: number[]) {
    const bent = (p: number[], i: number) => { const ax = p[i] - p[i - 4], az = p[i + 1] - p[i - 3], bx = p[i + 4] - p[i], bz = p[i + 5] - p[i + 1], l = (Math.hypot(ax, az) + Math.hypot(bx, bz)) / 2; return Math.abs(Math.atan2(ax * bz - az * bx, ax * bx + az * bz)) / Math.max(0.5, l) > 0.3; };
    let p = q;
    for (let turn = 0, from = 4; turn < 12; turn++) {
      let i = from;
      while (i < p.length - 4 && !bent(p, i)) i += 4;
      if (i >= p.length - 4) return p;
      if (p === q) { // points every metre
        p = q.slice(0, 4);
        for (let k = 4; k < q.length; k += 4) {
          const n = Math.max(1, Math.round(Math.hypot(q[k] - q[k - 4], q[k + 1] - q[k - 3])));
          for (let e = 1; e <= n; e++) for (let c = 0; c < 4; c++) p.push(q[k - 4 + c] + ((q[k + c] - q[k - 4 + c]) * e) / n);
        }
        continue;
      }
      let j = i;
      for (let k = i; k < Math.min(p.length - 4, i + 32); k += 4) if (bent(p, k)) j = k;
      const a = Math.max(4, i - 32), b = Math.min(p.length - 8, j + 32), ux = p[a] - p[a - 4], uz = p[a + 1] - p[a - 3], vx = p[b + 4] - p[b], vz = p[b + 5] - p[b + 1], wx = p[b] - p[a], wz = p[b + 1] - p[a + 1], den = ux * vz - uz * vx, t = (wx * vz - wz * vx) / (den || 1e-9), r = (wx * uz - wz * ux) / (den || 1e-9), n = (b - a) / 4;
      from = b;
      if (t < 1 || r > -1 || n < 2) continue; // the two ends do not meet in a corner
      const mx = p[a] + ux * t, mz = p[a + 1] + uz * t, curve: number[] = [];
      for (let k = 0; k <= n; k++) {
        const e = k / n, f = (1 - e) * (1 - e), g = 2 * e * (1 - e), h = e * e;
        curve.push(f * p[a] + g * mx + h * p[b], f * p[a + 1] + g * mz + h * p[b + 1], p[a + 2] + (p[b + 2] - p[a + 2]) * e, p[a + 3] + (p[b + 3] - p[a + 3]) * e);
      }
      p.splice(a, b - a + 4, ...curve);
    }
    return p;
  }
  done(limit: number, round = true): Path {
    if (round) this.corners();
    const p = this.p, m = p.length / 4;
    let q: number[] = [];
    for (let i = 0; i < m; i++) {
      const a = i * 4;
      if (round && i && i < m - 1) {
        const ax = p[a] - p[a - 4], az = p[a + 1] - p[a - 3], bx = p[a + 4] - p[a], bz = p[a + 5] - p[a + 1], la = Math.hypot(ax, az), lb = Math.hypot(bx, bz), turn = Math.abs(Math.atan2(ax * bz - az * bx, ax * bx + az * bz));
        if (turn > 0.03) { // a corner becomes a short curve
          const e = Math.min(turn > 0.6 ? 11 : 9, la * 0.47, lb * 0.47), u = e / la, v = e / lb, k = turn > 0.6 ? 9 : turn > 0.25 ? 6 : 4;
          for (let j = 0; j <= k; j++) {
            const t = j / k, f = (1 - t) * (1 - t), g = 2 * t * (1 - t), h = t * t;
            for (let c = 0; c < 4; c++) q.push(f * (p[a + c] + (p[a - 4 + c] - p[a + c]) * u) + g * p[a + c] + h * (p[a + c] + (p[a + 4 + c] - p[a + c]) * v));
          }
          continue;
        }
      }
      q.push(p[a], p[a + 1], p[a + 2], p[a + 3]);
    }
    if (round) q = this.ease(q);
    const n = q.length / 4, P: Path = { n, x: new Float32Array(n), z: new Float32Array(n), s: new Float32Array(n), r: new Float32Array(n), d: new Float32Array(n), cap: new Float32Array(n), top: limit, len: 0 };
    for (let i = 0; i < n; i++) {
      P.x[i] = q[i * 4]; P.z[i] = q[i * 4 + 1]; P.r[i] = q[i * 4 + 2]; P.d[i] = q[i * 4 + 3];
      if (i) P.s[i] = P.s[i - 1] + Math.hypot(P.x[i] - P.x[i - 1], P.z[i] - P.z[i - 1]);
    }
    P.len = P.s[n - 1] ?? 0;
    // Comfortable speed in bends, judged over some metres so that a crooked vertex is no bend, then slow down in time for each of them.
    const A: [number, number] = [0, 0], B: [number, number] = [0, 0];
    for (let i = 0; i < n; i++) {
      const w = Math.min(limit > 16 ? 9 : 4, P.s[i], P.len - P.s[i]);
      P.cap[i] = limit;
      if (w < 1.2) continue;
      at(P, P.s[i] - w, A); at(P, P.s[i] + w, B);
      const ax = P.x[i] - A[0], az = P.z[i] - A[1], bx = B[0] - P.x[i], bz = B[1] - P.z[i], turn = Math.abs(Math.atan2(ax * bz - az * bx, ax * bx + az * bz));
      if (turn > 0.01) P.cap[i] = Math.min(limit, Math.max(2.4, Math.sqrt((Lat.Accel * (limit > 16 ? 1.4 : 1) * w) / turn)));
    }
    for (let i = n - 2; i >= 0; i--) P.cap[i] = Math.min(P.cap[i], Math.sqrt(P.cap[i + 1] ** 2 + 2 * 1.7 * (P.s[i + 1] - P.s[i])));
    return P;
  }
}

/** Curve across a junction. The same rule as `curve` in pipeline/build_streets.py, where it was checked against the pavement. */
function bend(pen: Pen, px: number, pz: number, ux: number, uz: number, qx: number, qz: number, vx: number, vz: number) {
  // The rule is written for y up; z points down, so signs of the turn are flipped.
  const wx = qx - px, wz = qz - pz, x = ux * vz - uz * vx, th = Math.atan2(x, ux * vx + uz * vz), dist = Math.hypot(wx, wz);
  if (Math.abs(th) > 0.2) {
    const a = (wx * vz - wz * vx) / x, b = (ux * wz - uz * wx) / x;
    if (a > 1.5 && b > 1.5) {
      const t = Math.tan(Math.abs(th) / 2), l = Math.min(a, b, 60 * t), r = l / t, sg = th > 0 ? 1 : -1, cx = px + ux * (a - l), cz = pz + uz * (a - l), nx = -uz * sg, nz = ux * sg, m = Math.max(4, Math.ceil(Math.abs(th) * r), Math.ceil(Math.abs(th) / 0.08));
      if (a - l > 0.05) pen.add(px, pz, 0, 0);
      for (let k = 0; k <= m; k++) { const f = (Math.abs(th) * k) / m, S = r * Math.sin(f), C = r * (1 - Math.cos(f)); pen.add(cx + ux * S + nx * C, cz + uz * S + nz * C, 0, 0); }
      if (b - l > 0.05) pen.add(qx, qz, 0, 0);
      return;
    }
  }
  const h = dist * 0.38, m = Math.max(4, Math.ceil(dist / 2));
  for (let k = 0; k <= m; k++) {
    const t = k / m, i = 1 - t, a = i * i * i, b = 3 * t * i * i, c = 3 * t * t * i, d = t * t * t;
    pen.add(a * px + b * (px + ux * h) + c * (qx - vx * h) + d * qx, a * pz + b * (pz + uz * h) + c * (qz - vz * h) + d * qz, 0, 0);
  }
}

const offsets = (n: Arr) => { const o = new Uint32Array(n.length + 1); for (let i = 0; i < n.length; i++) o[i + 1] = o[i] + n[i]; return o; };
const CELL = 64, key = (i: number, j: number) => (i + 256) * 512 + j + 256;

/** Bus stops where the stairs of the tunnel at Division Street go down (exteriors/passages.data.ts): nobody waits there, and no bus stops. */
const GONE = [[2062.6, 1762.8], [2078.6, 1747.7]];
/** Lanes, turns, sidewalks and crossings of the whole map. Lines are made when first needed. */
export class Net {
  readonly links: number;
  readonly tracks: number;
  readonly moves: number;
  /** Link class, speed limit in m/s, and whether it is a one-way street. */
  readonly kind: Uint8Array; readonly limit: Float32Array; readonly oneWay: Uint8Array;
  /** Link middle line: vertices from lv[i] to lv[i + 1]. */
  private lv: Uint32Array; private vx: Float32Array; private vz: Float32Array; private vs: Float32Array;
  readonly length: Float32Array;
  /** Junction at each end of a link, or 65535 at the edge of the map. */
  readonly from: Uint16Array; readonly to: Uint16Array;
  private lh: Uint32Array; private hz: Int16Array; private dstep: number;
  /** Track: link * 2 + direction, kind, lane counted from the middle of the road, control at its end, the light there, bus route. */
  readonly way: Uint16Array; readonly sort: Uint8Array; readonly base: Uint8Array; readonly ctrl: Uint8Array; readonly sign: Uint8Array; readonly route: Uint8Array;
  /** Bus stops by way: distance along it where the front of the bus stops, the pole, and the side of the shelter seen from the street (0 none, 1 right, 2 left). */
  readonly stops = new Map<number, BusStop[]>();
  /** 1 where a bicycle track is a painted lane. */
  readonly painted: Uint8Array;
  private t0: Uint16Array; private t1: Uint16Array; private tp: Uint32Array; private bs: Uint16Array; private bd: Int16Array;
  /** Movements that start at track i are m0[i] to m0[i + 1]. */
  readonly m0: Uint32Array; readonly out: Uint16Array; readonly turn: Uint8Array; readonly same: Uint8Array; readonly start: Uint16Array;
  /** Tracks of each way (link * 2 + direction): first index and count. */
  private wayAt: Int32Array; private wayN: Uint8Array;
  /** 1 for each way (link * 2 + direction) that road works have closed: nobody drives into it. */
  readonly shut: Uint8Array;
  /** 1 for each track from which every move leads into a closed way, together with the turn lanes that branch off it: nobody takes it. */
  readonly dead: Uint8Array;
  private pathOf: (Path | null)[]; private moveOf: (Path | null)[];
  private grid = new Map<number, number[]>();
  /** Holes in the ground to pave: rings of left and right kerbs. */
  readonly plates: { x: Float32Array; z: Float32Array; y: Float32Array; fast: boolean; /** Next to the lanes: 0 nothing, 1 a sidewalk, 2 more pavement. */ left: number; right: number }[] = [];

  /** 1 for each walk that nobody takes any more. */
  readonly off: Uint8Array;
  /** Corners of the walking network, and the walks between them. */
  readonly fx: Float32Array; readonly fz: Float32Array;
  readonly wa: Uint16Array; readonly wb: Uint16Array; readonly wk: Uint8Array; readonly busy: Uint8Array; /** For a crossing with lights: the light of the street that is crossed. */ readonly over: Uint8Array;
  private wv: Uint32Array; private wx: Float32Array; private wz: Float32Array;
  readonly walks: number;
  /** Walks that meet at corner i are at[c0[i]] to at[c0[i + 1]]. */
  readonly c0: Uint32Array; readonly at: Uint32Array;
  private walkGrid = new Map<number, number[]>();
  private lineOf = new Map<number, Path>();

  constructor(a: Record<string, Arr>, m: Record<string, number>) {
    const L = (this.links = m.links), T = (this.tracks = m.tracks);
    this.kind = Uint8Array.from(a.lk, (v) => v & 7); this.oneWay = Uint8Array.from(a.lk, (v) => v >> 3);
    this.limit = Float32Array.from(a.lm, (v, i) => v * 0.44704 * (this.kind[i] === FAST ? 1.08 : 1));
    this.from = a.la as Uint16Array; this.to = a.lb as Uint16Array;
    this.lv = offsets(a.lv);
    const n = this.lv[L];
    this.vx = new Float32Array(n); this.vz = new Float32Array(n); this.vs = new Float32Array(n); this.length = new Float32Array(L);
    for (let i = 0, k = 0; i < L; i++) {
      let x = a.lx[i], z = a.lz[i];
      for (let v = this.lv[i]; v < this.lv[i + 1]; v++) {
        if (v > this.lv[i]) { x += a.vd[k++]; z += a.vd[k++]; }
        this.vx[v] = x * 0.01; this.vz[v] = z * 0.01;
        if (v > this.lv[i]) this.vs[v] = this.vs[v - 1] + Math.hypot(this.vx[v] - this.vx[v - 1], this.vz[v] - this.vz[v - 1]);
      }
      this.length[i] = this.vs[this.lv[i + 1] - 1];
    }
    this.lh = offsets(a.lh); this.hz = a.hz as Int16Array; this.dstep = m.dstep;
    this.way = a.tl as Uint16Array; this.ctrl = a.tc as Uint8Array; this.sign = a.tg as Uint8Array; this.route = a.tr as Uint8Array;
    this.sort = Uint8Array.from(a.tk, (v) => v & 3); this.base = Uint8Array.from(a.tk, (v) => (v >> 2) & 7); this.painted = Uint8Array.from(a.tk, (v) => (v >> 6) & 1);
    this.t0 = a.t0 as Uint16Array; this.t1 = a.t1 as Uint16Array; this.tp = offsets(a.tp); this.bs = a.bs as Uint16Array; this.bd = a.bd as Int16Array;
    this.m0 = offsets(a.tm); this.out = a.mo as Uint16Array; this.moves = this.out.length;
    this.turn = Uint8Array.from(a.mt, (v) => v & 3); this.same = Uint8Array.from(a.mt, (v) => (v >> 2) & 1);
    this.start = new Uint16Array(this.moves);
    this.wayAt = new Int32Array(L * 2).fill(-1); this.wayN = new Uint8Array(L * 2);
    for (let t = 0; t < T; t++) { const w = this.way[t]; if (this.wayAt[w] < 0) this.wayAt[w] = t; this.wayN[w]++; for (let k = this.m0[t]; k < this.m0[t + 1]; k++) this.start[k] = t; }
    this.shut = new Uint8Array(L * 2); this.dead = new Uint8Array(T);
    this.pathOf = new Array(T).fill(null); this.moveOf = new Array(this.moves).fill(null);
    for (let i = 0; i < L; i++) {
      if (this.wayAt[i * 2] < 0 && this.wayAt[i * 2 + 1] < 0) continue;
      this.mark(this.grid, i, this.lv[i], this.lv[i + 1], this.vx, this.vz);
    }
    for (let p = 0, o = 0; p * 2 < (a.pn?.length ?? 0); p++) {
      const k = a.pn[p * 2], x = new Float32Array(k * 2), z = new Float32Array(k * 2), y = new Float32Array(k);
      for (let i = 0; i < k * 2; i++) { x[i] = a.px[o * 2 + i] * 0.01; z[i] = a.pz[o * 2 + i] * 0.01; }
      for (let i = 0; i < k; i++) y[i] = a.py[o + i] * 0.01;
      const kind = a.pn[p * 2 + 1];
      this.plates.push({ x, z, y, fast: (kind & 7) <= RAMP, left: kind & 8 ? (kind & 32 ? 2 : 0) : 1, right: kind & 16 ? (kind & 64 ? 2 : 0) : 1 });
      o += k;
    }

    for (let i = 0; i < (a.bw?.length ?? 0); i++) { const l = this.stops.get(a.bw[i]), b = { id: i, way: a.bw[i], r: a.bo[i] * 0.1, x: a.bx[i] * 0.01, z: a.bz[i] * 0.01, shelter: a.bv[i] }; if (GONE.some(([x, z]) => Math.hypot(b.x - x, b.z - z) < 1.5)) continue; if (l) l.push(b); else this.stops.set(b.way, [b]); }

    this.fx = Float32Array.from(a.fx, (v) => v * 0.1 + m.ox); this.fz = Float32Array.from(a.fz, (v) => v * 0.1 - m.oz);
    this.wa = a.wa as Uint16Array; this.wb = a.wb as Uint16Array; this.wk = a.wk as Uint8Array; this.over = a.ww as Uint8Array; this.busy = this.over.map((v, i) => (this.wk[i] === WALK ? v : 0));
    const W = (this.walks = m.walks); this.deep = m.deep ?? W;
    this.off = new Uint8Array(W);
    this.wv = offsets(a.wv);
    this.wx = new Float32Array(this.wv[W]); this.wz = new Float32Array(this.wv[W]);
    const count = new Uint32Array(this.fx.length + 1);
    for (let w = 0; w < W; w++) {
      let x = this.fx[this.wa[w]], z = this.fz[this.wa[w]];
      for (let v = this.wv[w]; v < this.wv[w + 1]; v++) { x += a.wx[v] * 0.1; z += a.wz[v] * 0.1; this.wx[v] = x; this.wz[v] = z; }
      count[this.wa[w] + 1]++; count[this.wb[w] + 1]++;
      const i = Math.floor((this.fx[this.wa[w]] + this.fx[this.wb[w]]) / 2 / CELL), j = Math.floor((this.fz[this.wa[w]] + this.fz[this.wb[w]]) / 2 / CELL), c = this.walkGrid.get(key(i, j));
      if (c) c.push(w); else this.walkGrid.set(key(i, j), [w]);
    }
    for (let i = 0; i < this.fx.length; i++) count[i + 1] += count[i];
    this.c0 = count; this.at = new Uint32Array(W * 2);
    const fill = count.slice();
    for (let w = 0; w < W; w++) { this.at[fill[this.wa[w]]++] = w; this.at[fill[this.wb[w]]++] = w; }
  }

  static async load(base: string) { const p = await loadPack(`${base}/streets.bin`); under(p.a, p.m); return new Net(p.a, p.m); }
  /** Walks from this one on lie below the ground, in the tunnels for walkers. */
  private deep: number;
  low(walk: number) { return walk >= this.deep; }

  private mark(grid: Map<number, number[]>, id: number, a: number, b: number, X: Float32Array, Z: Float32Array) {
    for (let v = a; v + 1 < b; v++) {
      const l = Math.hypot(X[v + 1] - X[v], Z[v + 1] - Z[v]), n = Math.max(1, Math.ceil(l / 40));
      for (let k = 0; k <= n; k++) {
        const q = key(Math.floor((X[v] + ((X[v + 1] - X[v]) * k) / n) / CELL), Math.floor((Z[v] + ((Z[v + 1] - Z[v]) * k) / n) / CELL)), c = grid.get(q);
        if (!c) grid.set(q, [id]); else if (c[c.length - 1] !== id && !c.includes(id)) c.push(id);
      }
    }
  }

  private seen = new Uint8Array(0);
  /** Links that pass within about r metres of a point. */
  near(x: number, z: number, r: number, out: number[]) {
    if (!this.seen.length) this.seen = new Uint8Array(this.links);
    out.length = 0;
    for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
      const c = this.grid.get(key(i, j));
      if (c) for (const l of c) if (!this.seen[l]) { this.seen[l] = 1; out.push(l); }
    }
    for (const l of out) this.seen[l] = 0;
    return out;
  }

  walksNear(x: number, z: number, r: number, out: number[]) {
    out.length = 0;
    for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
      const c = this.walkGrid.get(key(i, j));
      if (c) for (const w of c) out.push(w);
    }
    return out;
  }

  /** First track of a way, and how many it has. */
  first(way: number) { return this.wayAt[way]; }
  count(way: number) { return this.wayN[way]; }
  /** Where a track ends along its way. */
  t1Of(t: number) { const w = this.way[t]; return w & 1 ? this.length[w >> 1] - this.t0[t] * 0.1 : this.t1[t] * 0.1; }
  /** Junction a way leads to. */
  joint(way: number) { return way & 1 ? this.from[way >> 1] : this.to[way >> 1]; }

  /** Lateral offset of a track, right of the middle in its direction of travel, at a distance along its way. */
  offset(t: number, r: number) {
    const w = this.way[t], back = w & 1, at = (back ? this.length[w >> 1] - r : r) * 10, a = this.tp[t], b = this.tp[t + 1];
    let i = a;
    while (i < b - 1 && this.bs[i + 1] < at) i++;
    let o = this.bd[i];
    if (i < b - 1) { const e = this.bs[i + 1] - this.bs[i]; o += (this.bd[i + 1] - o) * (e > 0 ? Math.max(0, Math.min(1, (at - this.bs[i]) / e)) : 1); }
    return (back ? o : -o) * 0.01;
  }

  /** The line of a track, from where cars enter it to the stop line, in the direction of travel. */
  path(t: number): Path {
    const have = this.pathOf[t];
    if (have) return have;
    const w = this.way[t], l = w >> 1, back = w & 1, a = this.lv[l], b = this.lv[l + 1], len = this.length[l], s0 = this.t0[t] * 0.1, s1 = this.t1[t] * 0.1, at: number[] = [s0, s1];
    for (let v = a + 1; v < b - 1; v++) if (this.vs[v] > s0 + 0.3 && this.vs[v] < s1 - 0.3) at.push(this.vs[v]);
    for (let i = this.tp[t]; i < this.tp[t + 1]; i++) { const s = this.bs[i] * 0.1; if (s > s0 + 0.3 && s < s1 - 0.3) at.push(s); }
    at.sort((p, q) => p - q);
    const pen = new Pen(), put = (s: number) => { this.spot(t, s, tmpA); const o = this.offset(t, back ? len - s : s); pen.add(tmpA[0], tmpA[1], back ? len - s : s, o); };
    if (back) for (let i = at.length - 1; i >= 0; i--) put(at[i]); else for (const s of at) put(s);
    return (this.pathOf[t] = pen.done(Math.max(this.limit[l], this.joins(t)) * 1.12));
  }

  /** Speed limit of the fast road that a ramp leads to, or 0. */
  joins(t: number) {
    if (this.kind[this.way[t] >> 1] !== RAMP) return 0;
    for (let m = this.m0[t]; m < this.m0[t + 1]; m++) { const o = this.way[this.out[m]] >> 1; if (this.kind[o] === FAST) return this.limit[o]; }
    return 0;
  }

  /** Point of a track at distance s from the first end of its link, before corners are rounded. */
  private spot(t: number, s: number, out: [number, number]) {
    const w = this.way[t], l = w >> 1, a = this.lv[l], b = this.lv[l + 1], len = this.length[l];
    let v = a;
    while (v < b - 2 && this.vs[v + 1] < s) v++;
    const f = (s - this.vs[v]) / (this.vs[v + 1] - this.vs[v] || 1), [nx, nz] = this.normal(v, a, b), [mx, mz] = this.normal(v + 1, a, b), d = w & 1 ? this.offset(t, len - s) : -this.offset(t, s); // left of the link
    out[0] = this.vx[v] + (this.vx[v + 1] - this.vx[v]) * f + (nx + (mx - nx) * f) * d; out[1] = this.vz[v] + (this.vz[v + 1] - this.vz[v]) * f + (nz + (mz - nz) * f) * d;
    return out;
  }

  /** Where cars leave a track (`last`) or enter it, and their heading there. The same as `aim` in the pipeline. */
  private tip(t: number, last: boolean): [number, number, number, number] {
    const w = this.way[t], back = !!(w & 1), len = this.length[w >> 1], s = (last !== back ? this.t1[t] : this.t0[t]) * 0.1, k = back ? -1 : 1;
    this.spot(t, Math.max(0, Math.min(len, s + 1.5 * k)), tmpA); this.spot(t, Math.max(0, Math.min(len, s - 1.5 * k)), tmpB);
    const ux = tmpA[0] - tmpB[0], uz = tmpA[1] - tmpB[1], l = Math.hypot(ux, uz) || 1;
    this.spot(t, s, tmpA);
    return [tmpA[0], tmpA[1], ux / l, uz / l];
  }

  /** Left normal at a vertex, stretched at bends so that lanes stay parallel. */
  private normal(v: number, a: number, b: number): [number, number] {
    let nx = 0, nz = 0;
    for (const k of [v - 1, v]) if (k >= a && k < b - 1) { const dx = this.vx[k + 1] - this.vx[k], dz = this.vz[k + 1] - this.vz[k], l = Math.hypot(dx, dz) || 1; nx += dz / l; nz -= dx / l; }
    const m = nx * nx + nz * nz;
    if (v === a || v === b - 1) { const l = Math.sqrt(m) || 1; return [nx / l, nz / l]; }
    const k = 2 / Math.max(m, 0.6);
    return [nx * k, nz * k];
  }

  /** The curve of a movement across its junction. */
  curve(m: number): Path {
    const have = this.moveOf[m];
    if (have) return have;
    const a = this.tip(this.start[m], true), b = this.tip(this.out[m], false), pen = new Pen();
    bend(pen, a[0], a[1], a[2], a[3], b[0], b[1], b[2], b[3]);
    return (this.moveOf[m] = pen.done(Math.max(this.limit[this.way[this.start[m]] >> 1], this.limit[this.way[this.out[m]] >> 1]) * 1.12, false));
  }

  /** Height of the bridge a way runs on at a distance along it, or null on the ground. */
  deck(way: number, r: number): number | null {
    const l = way >> 1, a = this.lh[l], n = this.lh[l + 1] - a;
    if (!n) return null;
    const s = way & 1 ? this.length[l] - r : r, u = Math.max(0, Math.min(n - 1.001, (s / this.length[l]) * (n - 1))), i = u | 0;
    return (this.hz[a + i] + (this.hz[a + i + 1] - this.hz[a + i]) * (u - i)) * 0.01;
  }
  bridged(way: number) { const l = way >> 1; return this.lh[l + 1] > this.lh[l]; }
  get heightStep() { return this.dstep; }

  /** The middle of a street from one junction to the next, as x, z pairs. */
  street(i: number, out: number[]) { out.length = 0; for (let v = this.lv[i]; v < this.lv[i + 1]; v++) out.push(this.vx[v], this.vz[v]); }
  /** The points of a walk as x, z pairs, without the work of making a path of it. */
  trace(w: number, out: number[]) {
    out.length = 0;
    out.push(this.fx[this.wa[w]], this.fz[this.wa[w]]);
    for (let v = this.wv[w]; v < this.wv[w + 1]; v++) out.push(this.wx[v], this.wz[v]);
    out.push(this.fx[this.wb[w]], this.fz[this.wb[w]]);
  }

  /** The line of a walk from its first corner to its second. */
  line(w: number): Path {
    const have = this.lineOf.get(w);
    if (have) return have;
    if (this.lineOf.size > 900) this.lineOf.clear();
    const pen = new Pen(), a = this.wa[w], b = this.wb[w];
    pen.add(this.fx[a], this.fz[a], 0, 0);
    for (let v = this.wv[w]; v < this.wv[w + 1]; v++) pen.add(this.wx[v], this.wz[v], 0, 0);
    pen.add(this.fx[b], this.fz[b], 0, 0);
    const P = pen.done(9, false);
    this.lineOf.set(w, P);
    return P;
  }
}

/** The network of the walks ends at the mouths of the tunnels for walkers. Here the ways through are laid between its corners: the first corner that lies on the way on either side of the roof. */
function under(a: Record<string, Arr>, m: Record<string, number>) {
  const fx = a.fx, fz = a.fz, X = (i: number) => fx[i] * 0.1 + m.ox, Z = (i: number) => fz[i] * 0.1 - m.oz, more: { from: number; to: number; at: [number, number][] }[] = [];
  for (const w of PASSAGES) {
    const near: number[] = []; for (let i = 0; i < fx.length; i++) if (Math.abs(X(i) - w.at[0]) < 90 && Math.abs(Z(i) - w.at[1]) < 90) near.push(i);
    const corner = (p: ArrayLike<number | boolean>) => { let best = -1, d = 2.7; for (const i of near) { const l = Math.hypot(X(i) - (p[0] as number), Z(i) - (p[1] as number)); if (l < d) { d = l; best = i; } } return best; };
    const roof = w.runs.filter((r) => r.roof).flatMap((r) => [r.at[0], r.at[r.at.length - 1]]);
    for (const l of through(w)) {
      const mouths = l.flatMap((p, i) => (roof.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.1) ? [i] : [])); if (mouths.length < 2) continue;
      let i = mouths[0], j = mouths[mouths.length - 1], from = corner(l[i]), to = corner(l[j]); while (from < 0 && i > 0) from = corner(l[--i]); while (to < 0 && j < l.length - 1) to = corner(l[++j]);
      if (from < 0 || to < 0 || from >= to || more.some((q) => q.from === from && q.to === to)) continue; // each way once
      more.push({ from, to, at: l.slice(i, j + 1).filter((p) => [from, to].every((c) => Math.hypot(p[0] - X(c), p[1] - Z(c)) > 0.5)).map((p) => [p[0], p[1]]) });
    }
  }
  const add = (k: string, v: number[]) => { const o = a[k], n = new (o.constructor as Uint16ArrayConstructor)(o.length + v.length); n.set(o as Uint16Array); n.set(v, o.length); a[k] = n as Arr; }, wx: number[] = [], wz: number[] = [];
  for (const q of more) { let x = fx[q.from] + m.ox * 10, z = fz[q.from] - m.oz * 10; for (const p of q.at) { const u = Math.round(p[0] * 10), v = Math.round(p[1] * 10); wx.push(u - x); wz.push(v - z); x = u; z = v; } }
  m.deep = m.walks; m.walks += more.length;
  add('wa', more.map((q) => q.from)); add('wb', more.map((q) => q.to)); add('wk', more.map(() => WALK)); add('ww', more.map(() => 70)); add('wv', more.map((q) => q.at.length)); add('wx', wx); add('wz', wz);
}

const tmpA: [number, number] = [0, 0], tmpB: [number, number] = [0, 0];
/** Index of the piece of a path that holds distance s, starting the search at a hint. */
export function piece(P: Path, s: number, i = 0) {
  const S = P.s, n = P.n - 2;
  if (i > n) i = n;
  if (i < 0) i = 0;
  while (i < n && S[i + 1] < s) i++;
  while (i > 0 && S[i] > s) i--;
  return i;
}
/** Fastest speed at distance s that still lets a car slow down for what comes; i is the piece of the path there. */
export const pace = (P: Path, s: number, i: number) => Math.min(P.top, Math.sqrt(P.cap[i + 1] ** 2 + 3.4 * Math.max(0, P.s[i + 1] - s)));
/** Point at a distance along a path. */
export function at(P: Path, s: number, out: [number, number]): [number, number] {
  const i = piece(P, s), f = Math.max(0, Math.min(1, (s - P.s[i]) / (P.s[i + 1] - P.s[i] || 1)));
  out[0] = P.x[i] + (P.x[i + 1] - P.x[i]) * f; out[1] = P.z[i] + (P.z[i + 1] - P.z[i]) * f;
  return out;
}

/** Traffic lights run on programs of 60 seconds. A light is one byte: the program in the low three bits, and above them when it starts, in
 *  steps of 60/32 s, so that not all lights in the city change at once. pipeline/network.py hands them out; the lamps in the shader
 *  (render/materials.ts, code 14) go by the same table. */
const GREEN = [25, 25, 15, 15, 15, 33, 17, 25], START = [0, 30, 0, 20, 40, 0, 38, 0], YELLOW = 3;
const clock = (time: number, sign: number) => { const t = (time - (sign >> 3) * 1.875 - START[sign & 7]) % 60; return t < 0 ? t + 60 : t; };
/** What a light shows: 0 green, 1 yellow, 2 red. */
export function light(time: number, sign: number) { const t = clock(time, sign), g = GREEN[sign & 7]; return t < g ? 0 : t < g + YELLOW ? 1 : 2; }
/** Seconds of green left, or 0. */
export function greenLeft(time: number, sign: number) { return Math.max(0, GREEN[sign & 7] - clock(time, sign)); }
/** Seconds until a street gets green again while its light is red, or 0. That is when one can walk across it. */
export function redLeft(time: number, sign: number) { const t = clock(time, sign); return t < GREEN[sign & 7] + YELLOW + 1 ? 0 : 60 - t; }
