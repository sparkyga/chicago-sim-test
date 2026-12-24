/** A neck as it is: links of fixed length from the breast to the skull. It bends no more than it has to, leaves the breast the way it grew there, enters the skull
 *  from behind, and lies on the body instead of cutting through it. It starts from where it was a moment ago, so it never jumps from one bend into another.
 *  All of this is worked out on the resting body, where the breast stands still; the bones are laid in the world at the end. */
import type { Puppet } from './puppet';
import { hyp } from './steps';

type V3 = readonly [number, number, number];
/** What a neck must not go through: a rounded body between two points, with its half height at each, and how much wider than high it is. */
export interface Trunk { a: V3; b: V3; ra: number; rb: number; flat: number }
export interface RopeOpts {
  /** How firmly it keeps the direction in which it leaves the body and enters the skull, 0 to 1. */ root?: number; skull?: number;
  /** How much it resists bending. */ stiff?: number; /** How much longer it can get: a neck that is folded under the feathers has something left. */ stretch?: number;
  /** How much the body holds back the first rings of the neck when they turn, and when they move away from where they grew. */ held?: number[]; still?: number[]; /** How far the root shifts toward where the neck is wanted, in shares of its thickness. */ give?: number;
  trunk?: Trunk; /** Half the thickness of the neck at every joint. */ thick?: number[];
}

export class Rope {
  readonly n: number; readonly long: number;
  /** Joints from the root to the skull, on the resting body. */
  readonly p: Float64Array;
  /** The ground, on the resting body: every point has to lie on the side the normal (first three) shows to, at this distance or more, and half its own thickness. */ floor: [number, number, number, number] | null = null;
  private readonly links: number[]; private readonly rest: Float64Array; private readonly bend: Float64Array; private readonly gap: Float64Array; private readonly from: [number, number, number];
  private readonly d: Float64Array; private readonly s: Float64Array; private fresh = true;
  private readonly held: number[]; private readonly still: number[]; private readonly root: number; private readonly skull: number; private readonly stiff: number; /** Share of its length that shows. */ private k = 1;
  constructor(line: V3[], private readonly o: RopeOpts = {}) {
    const n = (this.n = line.length - 1); this.links = line.slice(1).map((q, i) => hyp(q[0] - line[i][0], q[1] - line[i][1], q[2] - line[i][2])); this.long = this.links.reduce((a, b) => a + b, 0);
    this.rest = new Float64Array(line.flat()); this.p = this.rest.slice(); this.bend = new Float64Array(n * 3 + 3); this.gap = new Float64Array(n + 1); this.d = new Float64Array(n * 3 + 3); this.s = new Float64Array(n * 3 + 3);
    this.root = o.root ?? 0.45; this.skull = o.skull ?? 0.4; this.stiff = o.stiff ?? 0.55; this.held = o.held ?? [0.72, 0.42, 0.18]; this.still = o.still ?? [];
    const R = this.rest, l = this.links[0]; this.from = [(R[3] - R[0]) / l, (R[4] - R[1]) / l, (R[5] - R[2]) / l];
    for (let i = 1; i < n; i++) for (let c = 0; c < 3; c++) this.bend[i * 3 + c] = R[i * 3 + c] - (R[i * 3 - 3 + c] + R[i * 3 + 3 + c]) / 2;
    // The lowest joints lie inside the breast as it is drawn and may stay as deep as they are.
    const T = o.trunk; if (T) for (let i = 1; i < n; i++) { const [q, r] = this.near(R[i * 3], R[i * 3 + 1], R[i * 3 + 2]); this.gap[i] = Math.min(r + (o.thick?.[i] ?? 0) * 0.8, q * 0.97); }
  }
  private readonly found: [number, number, number, number] = [0, 0, 0, 0];
  /** Distance to the axis of the trunk, half its height there, and the point of the axis. */
  private near(x: number, y: number, z: number) {
    const { a, b, ra, rb, flat } = this.o.trunk!, ex = b[0] - a[0], ey = b[1] - a[1]; let t = ((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey); t = t < 0 ? 0 : t > 1 ? 1 : t;
    const o = this.found, ax = a[0] + ex * t, ay = a[1] + ey * t; o[0] = hyp(x - ax, y - ay, z / flat); o[1] = ra + (rb - ra) * t; o[2] = ax; o[3] = ay; return o;
  }

  /** The root gives a little toward where the neck is wanted: seen from outside, a neck that hangs down leaves the breast lower than one that stands up. */
  private give(x: number, y: number, z: number) {
    const { p, rest: R, from: F } = this, l = hyp(x - R[0], y - R[1], z - R[2]) || 1, g = (this.o.give ?? 0.2) * (this.o.thick?.[0] ?? 0), dx = (x - R[0]) / l - F[0], dy = (y - R[1]) / l - F[1], dz = (z - R[2]) / l - F[2]; p[0] = R[0] + dx * g; p[1] = R[1] + dy * g; p[2] = R[2] + dz * g;
  }
  /** Lead it to the point (hx, hy, hz) of the resting body, which it is to reach in the direction (ux, uy, uz). It is no longer than `slack` times the straight way: what is left over
   *  is drawn in under the feathers. */
  solve(hx: number, hy: number, hz: number, ux: number, uy: number, uz: number, slack = 1.15, rounds = 6) {
    const { p, n, links: L, bend: B, rest: R, from: F, gap } = this, m = n * 3; this.give(hx, hy, hz); let x = hx - p[0], y = hy - p[1], z = hz - p[2]; const far = hyp(x, y, z), most = 0.985 * this.long * (this.o.stretch ?? 1);
    if (far > most) { const k = most / far; x *= k; y *= k; z *= k; }
    p[m] = p[0] + x; p[m + 1] = p[1] + y; p[m + 2] = p[2] + z; this.k = Math.min(this.o.stretch ?? 1, Math.max(0.35, (Math.min(far, most) * slack) / this.long));
    if (this.fresh) { rounds = 90; this.fresh = false; } else if (this.asked(hx, hy, hz, ux, uy, uz, slack)) return;
    // The bend it was drawn with belongs to the place where the head was drawn.
    const off = hyp(p[m] - R[m], p[m + 1] - R[m + 1], p[m + 2] - R[m + 2]) / this.long, own = off > 0.7 ? 0 : (1 - off / 0.7) ** 1.5, k = this.stiff;
    for (let r = 0; r < rounds; r++) {
      for (let i = 1; i < n; i++) for (let c = i * 3; c < i * 3 + 3; c++) { const e = ((p[c - 3] + p[c + 3]) / 2 + B[c] * own - p[c]) * k; p[c] += e; if (i > 1) p[c - 3] -= e * 0.45; if (i < n - 1) p[c + 3] -= e * 0.45; }
      const a = this.root * (0.4 + 0.6 * own), b = this.skull * (0.15 + 0.85 * own), K = this.k;
      p[3] += (p[0] + F[0] * L[0] * K - p[3]) * a; p[4] += (p[1] + F[1] * L[0] * K - p[4]) * a; p[5] += (p[2] + F[2] * L[0] * K - p[5]) * a;
      if (n > 1) { const l = L[n - 1] * K; p[m - 3] += (p[m] - ux * l - p[m - 3]) * b; p[m - 2] += (p[m + 1] - uy * l - p[m - 2]) * b; p[m - 1] += (p[m + 2] - uz * l - p[m - 1]) * b; }
      for (let i = 1; i < n && i <= this.still.length; i++) { const w = this.still[i - 1]; for (let c = i * 3; c < i * 3 + 3; c++) p[c] += (R[c] - p[c]) * w; }
      if (this.o.trunk) for (let i = 1; i < n; i++) { const o = i * 3, N = this.near(p[o], p[o + 1], p[o + 2]), q = N[0], ax = N[2], ay = N[3], g = gap[i]; if (q < g) { const e = q > 1e-6 ? g / q : 1; p[o] = ax + (p[o] - ax) * e; p[o + 1] = q > 1e-6 ? ay + (p[o + 1] - ay) * e : ay + g; p[o + 2] *= e; } }
      const f = this.floor; if (f) for (let i = 1; i < n; i++) { const o = i * 3, e = f[3] + (this.o.thick?.[i] ?? 0) * 0.92 - (f[0] * p[o] + f[1] * p[o + 1] + f[2] * p[o + 2]); if (e > 0) { p[o] += f[0] * e; p[o + 1] += f[1] * e; p[o + 2] += f[2] * e; } }
      this.pull(1); this.pull(-1);
    }
    for (let i = 0; i < 3; i++) { this.pull(1); this.pull(-1); }
  }
  /** What it was asked for, and how often in a row. A neck that is still wanted where it is has found its bend after a few times and stays there. */
  private readonly last = new Float64Array(11); private times = 0;
  private asked(hx: number, hy: number, hz: number, ux: number, uy: number, uz: number, slack: number) {
    const a = this.last, f = this.floor, e = this.long * 3e-4, same = Math.abs(a[0] - hx) + Math.abs(a[1] - hy) + Math.abs(a[2] - hz) < e && Math.abs(a[3] - ux) + Math.abs(a[4] - uy) + Math.abs(a[5] - uz) < 1e-3 && a[6] === slack && Math.abs(a[7] - (f ? f[0] : 9)) + Math.abs(a[8] - (f ? f[1] : 9)) + Math.abs(a[9] - (f ? f[2] : 9)) < 1e-3 && Math.abs(a[10] - (f ? f[3] : 9)) < e;
    if (same) return ++this.times > 5;
    a[0] = hx; a[1] = hy; a[2] = hz; a[3] = ux; a[4] = uy; a[5] = uz; a[6] = slack; a[7] = f ? f[0] : 9; a[8] = f ? f[1] : 9; a[9] = f ? f[2] : 9; a[10] = f ? f[3] : 9; this.times = 0; return false;
  }
  /** Give every link its length again. Both ends are held. */
  private pull(way: 1 | -1) {
    const { p, n, links: L, k: K } = this;
    for (let k = 0; k < n; k++) { const i = way > 0 ? k : n - 1 - k, a = i * 3, b = a + 3, x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], d = hyp(x, y, z) || 1e-9, wa = i ? 1 : 0, wb = i < n - 1 ? 1 : 0; if (!(wa + wb)) continue; const e = (d - L[i] * K) / d / (wa + wb); p[a] += x * e * wa; p[a + 1] += y * e * wa; p[a + 2] += z * e * wa; p[b] -= x * e * wb; p[b + 1] -= y * e * wb; p[b + 2] -= z * e * wb; }
  }

  /** Lay the bones `j`, one at every joint but the last, along it. They ride on the bone `on`; the skull `head` already has its place, and the neck twists toward it. */
  lay(P: Puppet, on: number, j: readonly number[], head: number) {
    const { p, n, d: D, s: Q } = this, M = P.m, o = on * 12;
    // Each joint looks from the one before it to the one after, so every ring of the skin halves the bend. The first ones are wide and held by the body: they turn only part of the way,
    // each as far as it stood at rest and a share of what has changed since.
    for (let i = 0; i <= n; i++) {
      const a = (i ? i - 1 : 0) * 3, b = (i < n ? i + 1 : n) * 3, h = this.held[i] ?? 0, A = this.rest; let x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2];
      if (h) { const l = 1 / (hyp(x, y, z) || 1), X = A[b] - A[a], Y = A[b + 1] - A[a + 1], Z = A[b + 2] - A[a + 2], L = 1 / (hyp(X, Y, Z) || 1); x = x * l * (1 - h) + X * L * h; y = y * l * (1 - h) + Y * L * h; z = z * l * (1 - h) + Z * L * h; }
      const X = M[o] * x + M[o + 1] * y + M[o + 2] * z, Y = M[o + 4] * x + M[o + 5] * y + M[o + 6] * z, Z = M[o + 8] * x + M[o + 9] * y + M[o + 10] * z, l = hyp(X, Y, Z) || 1; D[i * 3] = X / l; D[i * 3 + 1] = Y / l; D[i * 3 + 2] = Z / l;
    }
    // The right side is carried along without a twist; what is missing at the skull is spread over the whole neck.
    P.way(on, 0, 0, 1); let sx = P.x, sy = P.y, sz = P.z, k = sx * D[0] + sy * D[1] + sz * D[2]; sx -= k * D[0]; sy -= k * D[1]; sz -= k * D[2];
    for (let i = 0; i <= n; i++) {
      if (i) { const a = i * 3 - 3, b = i * 3, c = 1 + D[a] * D[b] + D[a + 1] * D[b + 1] + D[a + 2] * D[b + 2], e = (sx * D[b] + sy * D[b + 1] + sz * D[b + 2]) / Math.max(c, 1e-3); sx -= e * (D[a] + D[b]); sy -= e * (D[a + 1] + D[b + 1]); sz -= e * (D[a + 2] + D[b + 2]); }
      const l = hyp(sx, sy, sz) || 1; sx /= l; sy /= l; sz /= l; Q[i * 3] = sx; Q[i * 3 + 1] = sy; Q[i * 3 + 2] = sz;
    }
    const e = n * 3, dx = D[e], dy = D[e + 1], dz = D[e + 2]; P.way(head, 0, 0, 1); let hx = P.x, hy = P.y, hz = P.z; k = hx * dx + hy * dy + hz * dz; hx -= k * dx; hy -= k * dy; hz -= k * dz;
    const twist = hyp(hx, hy, hz) < 0.15 ? 0 : Math.atan2((sy * hz - sz * hy) * dx + (sz * hx - sx * hz) * dy + (sx * hy - sy * hx) * dz, sx * hx + sy * hy + sz * hz);
    for (let i = 0; i < n; i++) {
      const a = i * 3, x = D[a], y = D[a + 1], z = D[a + 2], w = twist * ((i + 0.5) / n), c = Math.cos(w), s = Math.sin(w), ux = Q[a], uy = Q[a + 1], uz = Q[a + 2];
      P.at(on, p[a], p[a + 1], p[a + 2]); P.aim(j[i], P.x, P.y, P.z, x, y, z, ux * c + (y * uz - z * uy) * s, uy * c + (z * ux - x * uz) * s, uz * c + (x * uy - y * ux) * s);
    }
  }
  /** The line each of its bones follows at rest, for Puppet.axis. */
  axes(): V3[] { const R = this.rest; return Array.from({ length: this.n }, (_, i): V3 => { const a = (i ? i - 1 : 0) * 3, b = (i + 1) * 3; return [R[b] - R[a], R[b + 1] - R[a + 1], R[b + 2] - R[a + 2]]; }); }
  /** Forget where it was. */
  reset() { this.p.set(this.rest); this.fresh = true; }
}
