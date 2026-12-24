import type { Route } from '../../game/atlas';

/** Distance from one car's middle to the next, and from the middle to each bogie. */
export const PITCH = 14.95, BOGIE = 5.1;
/** Platform top above the rail, and distance from the middle of the track to the platform edge. */
export const FLOOR = 1.1, EDGE = 1.48;
/** Seconds between two trains of one line and direction, and how long the doors stay open. */
export const HEADWAY = 150;
const DWELL = 20, DT = 0.25, DS = 2, STEP = 6;

export interface Vec { x: number; y: number; z: number }
/** Where one car is: middle on the rail, turn as in Shape.at (0 east, a quarter turn north), and pitch. */
export interface Pose extends Vec { a: number; p: number }
/** One stop: station id, where the middle of the train stands, and the seconds since departure when it stands still. */
export interface Halt { id: string; name: string; s: number; from: number; to: number }

/** The Red Line's way down from the steel structure over an embankment into the subway: height of the rail by world z. The mapped heights
 *  dip to the street and mix in the Brown Line, which runs right above. */
export const INCLINE: [number, number][] = [[268, 11.05], [284, 10.92], [300, 10.55], [340, 9.42], [376, 8.42], [400, 7.8], [424, 7.05], [448, 6.28], [472, 5.42], [496, 4.7], [512, 4.24], [536, 3.56], [560, 2.86], [584, 2.13], [608, 1.4], [632, 0.68], [656, 0.02], [684, -0.72], [790, -4.6]];
/** World z where the embankment begins. */
export const BANK = 389;
/** Where a wall or the next track is closer than a car is wide: route, metres past its first station, metres to move over (positive is to the right), and how far that reaches to both sides. */
const NUDGE: [number, number, number, number][] = [
  [0, 5899, -0.22, 48], [1, 3789, -0.12, 48],
  [0, 637, 0.17, 60], [1, 6674, 0.17, 60], [0, 757, 0.12, 50], [1, 6571, 0.12, 50], [0, 942, 0.32, 90], [1, 6377, 0.32, 90],
  [2, 3209, 0.18, 70], [3, -1, 0.18, 70], [2, 3349, 0.18, 90], [3, -147, 0.18, 90], [1, 5541, 0.27, 100], [3, 3976, -0.16, 100],
  [3, 4256, -0.26, 170], [0, 3157, -0.14, 60],
];

const lerp = (t: [number, number][], u: number) => { let i = 1; while (i < t.length - 1 && t[i][0] < u) i++; const [a, b] = [t[i - 1], t[i]], f = Math.min(1, Math.max(0, (u - a[0]) / (b[0] - a[0]))); return a[1] + (b[1] - a[1]) * f; };

/** One direction of one line: where the track runs, how fast trains go, and where a train is after so many seconds. */
export class Line {
  readonly length: number;
  readonly halts: Halt[] = [];
  /** Seconds from one end of the track to the other. */
  total = 0;
  /** Seconds that shift this line's trains against the others. */
  phase = 0;
  /** Part of the track, in metres along it, where cars can be seen: the rest is under ground or off the map. */
  from = 8; till: number;
  /** Which car of a run is a flatcar, `t` seconds after it has left, or -1: see flatcar.ts. The two beside it are dark and shut. */
  flat: (run: number, t: number) => number = () => -1;
  private n: number;
  private X: Float64Array; private Y: Float64Array; private Z: Float64Array;
  private S = new Float32Array(0);

  constructor(readonly route: Route, readonly index: number) {
    const p = route.p, n = (this.n = p.length / 3);
    this.X = new Float64Array(n); this.Y = new Float64Array(n); this.Z = new Float64Array(n);
    for (let i = 0; i < n; i++) { this.X[i] = p[i * 3] / 20; this.Y[i] = p[i * 3 + 1] / 20; this.Z[i] = p[i * 3 + 2] / 20; }
    this.length = (n - 1) * STEP;
    this.till = this.length - 8;
    this.mend();
  }

  private mend() {
    const { X, Y, Z, n } = this, red = /Red/.test(this.route.line), brown = /Brown/.test(this.route.line);
    for (let i = 0; i < n; i++) if (Math.abs(X[i] + 208) < 40 && Z[i] > 266) {
      if (red) Y[i] = lerp(INCLINE, Z[i]); else if (brown && Z[i] > 500 && Z[i] < 690) Y[i] = 10.98;
    }
    for (const [r, past, d, reach] of NUDGE) if (r === this.index) {
      const s = this.route.stops[0][1] + past, n = Math.ceil(reach / STEP), i0 = Math.round(s / STEP), idx = [...Array(2 * n + 1).keys()].map((k) => i0 - n + k), side = idx.map((i) => { const l = Math.hypot(X[i + 1] - X[i - 1], Z[i + 1] - Z[i - 1]); return [-(Z[i + 1] - Z[i - 1]) / l, (X[i + 1] - X[i - 1]) / l]; }), at: number[] = [], o = { x: 0, y: 0, z: 0 };
      for (let q = s - reach; q <= s + reach; q += 1.5) { this.at(q, o); at.push(q, o.x, o.z); }
      idx.forEach((i, k) => { const w = d * (0.5 + 0.5 * Math.cos(Math.max(0, Math.abs(k - n) / n - 0.35) / 0.65 * Math.PI)); X[i] += side[k][0] * w; Z[i] += side[k][1] * w; });
      for (let k = 0; k < at.length; k += 3) { this.at(at[k], o); this.moved.push([at[k + 1], at[k + 2], NaN, 0, o.x - at[k + 1], o.z - at[k + 2]]); }
    }
  }
  /** Where the track was moved: mapped x and z, no height, and the way it went. For `World.regrade`. */
  readonly moved: number[][] = [];

  /** Point on the rails, `s` metres along. Smooth through curves. */
  at(s: number, o: Vec) {
    const n = this.n - 1, u = Math.min(n - 1e-6, Math.max(0, s / STEP)), i = u | 0, f = u - i, g = f * f, h = g * f, a = i ? i - 1 : 0, c = Math.min(n, i + 2);
    const w0 = -0.5 * h + g - 0.5 * f, w1 = 1.5 * h - 2.5 * g + 1, w2 = -1.5 * h + 2 * g + 0.5 * f, w3 = 0.5 * h - 0.5 * g;
    o.x = this.X[a] * w0 + this.X[i] * w1 + this.X[i + 1] * w2 + this.X[c] * w3;
    o.y = this.Y[a] * w0 + this.Y[i] * w1 + this.Y[i + 1] * w2 + this.Y[c] * w3;
    o.z = this.Z[a] * w0 + this.Z[i] * w1 + this.Z[i + 1] * w2 + this.Z[c] * w3;
    return o;
  }

  /** A car with its middle `s` metres along, standing on both its bogies. */
  car(s: number, o: Pose) {
    const a = this.at(s + BOGIE, A), b = this.at(s - BOGIE, B), dx = a.x - b.x, dz = a.z - b.z;
    o.x = (a.x + b.x) / 2; o.y = (a.y + b.y) / 2; o.z = (a.z + b.z) / 2;
    o.a = Math.atan2(-dz, dx); o.p = Math.atan2(a.y - b.y, Math.hypot(dx, dz));
    return o;
  }

  /** Metres along the track closest to a point, searched near `hint` or everywhere. */
  nearest(x: number, z: number, hint = -1, reach = 60) {
    let i0 = 0, i1 = this.n - 1, best = 0, bd = Infinity;
    if (hint >= 0) { i0 = Math.max(0, Math.floor((hint - reach) / STEP)); i1 = Math.min(i1, Math.ceil((hint + reach) / STEP)); }
    for (let i = i0; i < i1; i++) {
      const ex = this.X[i + 1] - this.X[i], ez = this.Z[i + 1] - this.Z[i], t = Math.max(0, Math.min(1, ((x - this.X[i]) * ex + (z - this.Z[i]) * ez) / (ex * ex + ez * ez))), d = (x - this.X[i] - ex * t) ** 2 + (z - this.Z[i] - ez * t) ** 2;
      if (d < bd) { bd = d; best = (i + t) * STEP; }
    }
    return { s: best, d: Math.sqrt(bd) };
  }

  /** Work out the run from the stops and the curves. `top` is the line's speed in m/s. */
  schedule(stops: { id: string; name: string; s: number }[], top: number) {
    const N = Math.floor(this.length / DS) + 1, v = new Float32Array(N), p = { x: 0, y: 0, z: 0 }, q = { x: 0, y: 0, z: 0 }, r = { x: 0, y: 0, z: 0 }, lim = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const s = i * DS;
      this.at(s - 10, p); this.at(s, q); this.at(s + 10, r);
      const a = Math.hypot(q.x - p.x, q.z - p.z), b = Math.hypot(r.x - q.x, r.z - q.z), c = Math.hypot(r.x - p.x, r.z - p.z), area = Math.abs((q.x - p.x) * (r.z - p.z) - (r.x - p.x) * (q.z - p.z)) / 2;
      lim[i] = Math.min(top, Math.max(8, Math.sqrt((1.8 * a * b * c) / (4 * area + 1e-6))));
    }
    // The whole train has to be through a curve before it speeds up again.
    const half = Math.round(52 / DS);
    for (let i = 0; i < N; i++) { let m = top; for (let k = Math.max(0, i - half); k <= Math.min(N - 1, i + half); k++) if (lim[k] < m) m = lim[k]; v[i] = m; }
    const halt = new Map(stops.map((h) => [Math.round(h.s / DS), h]));
    for (const i of halt.keys()) v[i] = 0;
    for (let i = 1; i < N; i++) v[i] = Math.min(v[i], Math.sqrt(v[i - 1] ** 2 + 2 * 1.35 * (1 - (0.5 * v[i - 1]) / top) * DS));
    for (let i = N - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] ** 2 + 2 * 1.2 * DS));
    // Times at every 2 m, then places at every quarter second.
    const T: number[] = [0], P: number[] = [0], stand: { h: { id: string; name: string; s: number }; a: number }[] = [];
    let t = 0;
    for (let i = 1; i < N; i++) {
      t += (2 * DS) / Math.max(0.2, v[i - 1] + v[i]);
      T.push(t); P.push(i * DS);
      const h = halt.get(i);
      if (h) { stand.push({ h, a: t }); t += DWELL; T.push(t); P.push(i * DS); }
    }
    this.total = t;
    const M = Math.ceil(t / DT) + 1, raw = new Float32Array(M);
    for (let k = 0, j = 1; k < M; k++) { const u = Math.min(t, k * DT); while (j < T.length - 1 && T[j] < u) j++; const f = (u - T[j - 1]) / (T[j] - T[j - 1] || 1); raw[k] = P[j - 1] + (P[j] - P[j - 1]) * f; }
    // A running average takes the jolt out of starting and stopping.
    const w = 5;
    this.S = raw.map((_, k) => { let sum = 0; for (let e = -w; e <= w; e++) sum += raw[Math.min(M - 1, Math.max(0, k + e))]; return sum / (2 * w + 1); });
    this.halts.length = 0;
    for (const { h, a } of stand) this.halts.push({ id: h.id, name: h.name, s: this.S[Math.round((a + DWELL / 2) / DT)], from: a + w * DT, to: a + DWELL - w * DT });
  }

  /** Middle of the train after `t` seconds. */
  pos(t: number) {
    const S = this.S, n = S.length - 1, u = Math.min(n - 1e-6, Math.max(0, t / DT)), i = u | 0, f = u - i, a = S[i ? i - 1 : 0], b = S[i], c = S[i + 1], d = S[Math.min(n, i + 2)];
    return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
  }
  /** Metres per second after `t` seconds. */
  speed(t: number) { return (this.pos(t + 0.1) - this.pos(t - 0.1)) / 0.2; }

  /** The stop where a train is standing after `t` seconds, or -1. */
  stopAt(t: number) { for (let i = 0; i < this.halts.length; i++) if (t >= this.halts[i].from && t <= this.halts[i].to) return i; return -1; }
  /** The first stop still ahead after `t` seconds, or -1. */
  next(t: number) { return this.halts.findIndex((h) => t < h.from); }
}

const A: Vec = { x: 0, y: 0, z: 0 }, B: Vec = { x: 0, y: 0, z: 0 };

/** How far the doors are open, 0 to 1, for a train standing from `a` to `b`. */
export function doorsAt(h: Halt, t: number) {
  const open = (t - h.from - 0.7) / 1.1, shut = (h.to - 1.0 - t) / 1.1;
  return Math.max(0, Math.min(1, open, shut));
}
/** Seconds until the doors of a standing train start to close. */
export const closing = (h: Halt, t: number) => h.to - 2.1 - t;
