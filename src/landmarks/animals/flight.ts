import type { Land, Spot } from './land';
import { clamp, gain, heading, lerp, smooth, turnBy, type Bird } from './moves';

export type V3 = [number, number, number];

/** How hard a bird speeds up as it leaves the ground, in m/s². */
const PUSH = 13;
/** A way through the air: points about a metre apart, and the second at which each of them is passed. */
export class Route {
  readonly n: number; readonly time: number;
  readonly p: Float32Array; readonly t: Float32Array;

  /** A smooth curve through the points. Slow at both ends unless it leads out of sight: a jump of `start` metres a second, and faster with every beat. */
  constructor(pts: V3[], speed: number, readonly lands: boolean, start = 2) {
    const p: number[] = [], K = pts.length;
    for (let i = 0; i + 1 < K; i++) {
      const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(K - 1, i + 2)]], n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]) / 1.1));
      for (let k = i ? 1 : 0; k <= n; k++) { const u = k / n; for (let e = 0; e < 3; e++) p.push(0.5 * (2 * b[e] + (c[e] - a[e]) * u + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * u * u + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * u * u * u)); }
    }
    this.p = new Float32Array(p);
    this.n = p.length / 3;
    this.t = new Float32Array(this.n);
    const s = new Float32Array(this.n), P = this.p;
    for (let i = 1; i < this.n; i++) s[i] = s[i - 1] + Math.hypot(P[i * 3] - P[i * 3 - 3], P[i * 3 + 1] - P[i * 3 - 2], P[i * 3 + 2] - P[i * 3 - 1]);
    const L = s[this.n - 1];
    for (let i = 1; i < this.n; i++) { const m = (s[i] + s[i - 1]) / 2, v = Math.min(speed, Math.hypot(start, Math.sqrt(2 * PUSH * m)), lands ? 1.1 + (L - m) * 0.85 : 1e9); this.t[i] = this.t[i - 1] + (s[i] - s[i - 1]) / v; }
    this.time = this.t[this.n - 1];
  }

  /** Is there room to fly? `wide` is how far the others fly to the side once they have all joined, `leaf` as in Land.sky.
   *  Near the ground everyone finds its own way round a corner, so half of that is enough. */
  open(land: Land, r: number, wide: number, leaf = 0.3) {
    const { p, n, t, time } = this;
    // Every eighth point first, then those between: whatever is in the way is found soon.
    for (const k of wide || r < 0.7 ? [2, 6, 4, 8, 3, 7, 5, 9] : [2, 6, 4, 8]) for (let i = k; i < n - 2; i += 8) if (!land.sky(p[i * 3], p[i * 3 + 1], p[i * 3 + 2], r + wide * (0.5 * smooth(0, 1.5, t[i]) + 0.5 * smooth(1.5, 3, t[i])) * (this.lands ? 0.5 * smooth(0, 1.7, time - t[i]) + 0.5 * smooth(1.7, 3.2, time - t[i]) : 1), leaf)) return false;
    return true;
  }

  at(time: number, from: number, out: V3) {
    const { t, p, n } = this;
    let i = from;
    while (i < n - 2 && t[i + 1] < time) i++;
    while (i > 0 && t[i] > time) i--;
    const f = clamp((time - t[i]) / (t[i + 1] - t[i] || 1), 0, 1), o = i * 3;
    for (let e = 0; e < 3; e++) out[e] = p[o + e] + (p[o + 3 + e] - p[o + e]) * f;
    return i;
  }
}

const BENDS: [number, number][] = [[0, 2.4], [0.5, 2.3], [-0.5, 2.3], [0, 0.5], [1, 1.8], [-1, 1.8], [0.7, 0.4], [-0.7, 0.4]];
/** A few steps from a street up over the roofs, bending round trees and houses. The way down is the same one backwards. */
export function steps(land: Land, a: Spot, away: number, wide: number, rnd: () => number): V3[] | null {
  const top = Math.max(a.y + 9.5, land.roofs(a.x, a.z, 22, a.y + 21) + 1.5);
  for (const leaf of [0.1, -0.9]) for (let k = 0; k < 8; k++) {
    const out: V3[] = [];
    let left = 26;
    const go = (x: number, y: number, z: number, h: number, i: number): boolean => {
      if (y > top) return true;
      if (i > 12) return false;
      for (const [b, u] of i ? BENDS : BENDS.slice(0, 1)) {
        if (--left < 0) return false;
        const q = h + b, d = i ? 3.7 : 2.8, up = i ? u : 0.9, nx = x - Math.sin(q) * d, ny = y + up, nz = z - Math.cos(q) * d, r = 0.3 + wide * Math.min(1, i / 3);
        if (!land.sky(nx, ny, nz, r, leaf) || !land.sky((x + nx) / 2, y + up / 2, (z + nz) / 2, r, leaf)) continue;
        out.push([nx, ny, nz]);
        if (go(nx, ny, nz, q, i + 1)) return true;
        out.pop();
      }
      return false;
    };
    if (go(a.x, a.y, a.z, away + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.75 + (rnd() - 0.5) * 0.4, 0)) return out;
  }
  return null;
}

/** Up, a few rounds in the air, and down again at `to`. `away` is the way they would like to start, `wide` how far the flock
 *  spreads, `down` the steps out of the landing place if they are known. */
export function circuit(land: Land, a: Spot, to: Spot, o: { speed: number; away: number; loops: number; round: number; wide: number; rnd: () => number; down?: V3[] }): Route | null {
  const { rnd } = o, down = o.down ?? steps(land, to, heading(a.x - to.x, a.z - to.z), o.wide, rnd);
  if (!down) return null;
  const L = down[down.length - 1], back: V3[] = [...down].reverse(), end: V3 = [to.x, to.y, to.z];
  for (let k = 0; k < 2; k++) {
    const up = steps(land, a, o.away + k * 2.4, o.wide, rnd);
    if (!up) return null;
    const P = up[up.length - 1], Q = up[up.length - 2], h = heading(P[0] - Q[0], P[2] - Q[2]), first = rnd() < 0.5 ? 1 : -1;
    for (const more of [0, 8]) for (const side of [first, -first]) {
      // The round touches the way up, so nobody has to turn on the spot.
      const r = o.round * (0.85 + 0.4 * rnd()), cx = P[0] - Math.cos(h) * r * side, cz = P[2] + Math.sin(h) * r * side, q0 = Math.atan2(P[2] - cz, P[0] - cx), y = Math.max(P[1], L[1]) + 0.5 + more + rnd() * 2;
      const at = (i: number): V3 => { const q = q0 - side * i * 0.4; return [cx + Math.cos(q) * r, lerp(P[1], y, smooth(0, 7, i)) + 0.7 * Math.sin(i * 0.45 + k) * smooth(0, 5, i), cz + Math.sin(q) * r]; };
      let ok = true;
      for (let i = 2; i < 17 && ok; i += 2) { const q = at(i); ok = land.sky(q[0], q[1], q[2], 0.4 + o.wide, -0.5); }
      if (!ok) continue;
      // Leave it where it points towards the landing place.
      const n = Math.round(o.loops * 15.7);
      let last = n, bd = 9;
      for (let i = n; i < n + 16; i++) { const p = at(i), q = at(i + 0.1), d = Math.abs(turnBy(heading(q[0] - p[0], q[2] - p[2]), heading(L[0] - p[0], L[2] - p[2]))) + (i - n) * 0.015; if (d < bd) { bd = d; last = i; } }
      const pts: V3[] = [[a.x, a.y, a.z], ...up];
      for (let i = 1; i <= last; i++) pts.push(at(i));
      const E = pts[pts.length - 1], d = Math.hypot(L[0] - E[0], L[2] - E[2]), m = Math.floor(d / 5.5);
      for (let i = 1; i < m; i++) { const f = i / m; pts.push([lerp(E[0], L[0], f), lerp(E[1], L[1], f), lerp(E[2], L[2], f)]); }
      const R = new Route([...pts, ...back, end], o.speed, true);
      if (R.open(land, 0.35, o.wide, -0.9)) return R;
    }
  }
  return null;
}

/** A short hop in a low arc. */
export function flutter(land: Land, a: Spot, b: Spot, speed: number, wide: number): Route | null {
  const d = Math.hypot(b.x - a.x, b.z - a.z), h = clamp(0.7 + d * 0.11, 0.8, 3.4), at = (f: number, up: number): V3 => [lerp(a.x, b.x, f), lerp(a.y, b.y, f) + up, lerp(a.z, b.z, f)];
  const R = new Route([at(0, 0), at(0.12, h * 0.55), at(0.4, h), at(0.75, h * 0.7), at(0.93, Math.max(0.27, h * 0.2)), at(1, 0)], speed, true); // the last bit straight down, or a short way would count as blocked by the ground
  return R.open(land, 0.3, wide, 0) || R.open(land, 0.3, wide * 0.4, -0.8) ? R : null;
}

/** Up and away, never to come back. */
export function depart(land: Land, a: Spot, away: number, speed: number, wide: number, rnd: () => number): Route | null {
  for (let k = 0; k < 3; k++) {
    const up = steps(land, a, away + k * 2.1, wide, rnd);
    if (!up) return null;
    const P = up[up.length - 1], Q = up[up.length - 2], h = heading(P[0] - Q[0], P[2] - Q[2]);
    for (let i = 0; i < 9; i++) {
      const q = h + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.3, H = i < 5 ? 9 : 20, on = (d: number): V3 => [P[0] - Math.sin(q) * d, P[1] + H * smooth(0, 60, d), P[2] - Math.cos(q) * d], R = new Route([[a.x, a.y, a.z], ...up, on(6), on(14), on(25), on(40), on(60), on(90), on(130), on(170)], speed, false);
      if (R.open(land, 0.35, wide, -0.9)) return R;
    }
  }
  return null;
}

/** One bird on a route. The flock shares the route; everyone keeps a place of its own beside it. */
export class Trip {
  /** Seconds since the first one left. Negative while this one has not noticed yet. */
  t: number;
  private i = 0;
  private last: V3; private bank = 0; private climb = 0; private yaw: number;
  private puls = Math.random() * 9;
  /** Seconds it takes to join the others, and to leave them for its own landing place. */
  private join = 1.5; private part = 1.7;
  done = false;

  constructor(readonly route: Route, delay: number, private off: V3, private from: Spot, private to: Spot | null, bird: Bird) { this.t = -delay; this.last = [from.x, from.y, from.z]; this.yaw = bird.yaw; }

  /** Birds that start or land beside a wall keep to the middle of the road for longer, and closer to the others if that is not enough.
   *  Looked at are the seconds in which Route.open has not left room for everybody. */
  thread(land: Land) {
    const T = this.route.time, { p: R, n } = this.route, f = this.from, e = n * 3 - 3, whole = this.off;
    let least = 1e9, best: [V3, number, number] = [whole, 1.5, 1.7];
    const hits = (a: number, b: number) => { let k = 0; for (let t = Math.max(0.12, a); t < b && k < least; t += 0.08) { const p = this.where(t); if (land.solid(p[0], p[1], p[2])) k++; } return k; };
    for (const k of [1, 0.55, 0.2, 0]) {
      const o: V3 = [whole[0] * k, whole[1] * k, whole[2] * k]; this.off = o;
      // No faster than a bird can go sideways, however little time there is.
      const far = Math.hypot(o[0] - f.x + R[0], o[1] - f.y + R[1], o[2] - f.z + R[2]) / 7, last = this.to ? Math.hypot(this.to.x - R[e] - o[0], this.to.y - R[e + 1] - o[1], this.to.z - R[e + 2] - o[2]) / 7 : 0;
      let a = 1e9, b = 0, join = 1.5, part = 1.7;
      for (const j of [1.5, 0.8, 0.4, 2.6]) { this.join = Math.max(j, far); const h = hits(0, Math.min(3.2, T / 2)); if (h < a) { a = h; join = this.join; } if (!h) break; }
      this.join = join;
      if (this.route.lands) { b = 1e9; for (const j of [1.7, 0.9, 0.45, 2.7]) { this.part = Math.max(j, last); const h = hits(Math.max(T / 2, T - 3.4), T - 0.05); if (h < b) { b = h; part = this.part; } if (!h) break; } }
      if (a + b < least) { least = a + b; best = [o, join, part]; }
      if (!least) break;
    }
    [this.off, this.join, this.part] = best;
    this.i = 0;
    return this;
  }

  /** Start somewhere on the way, for birds that are up already when the player arrives. */
  skip(t: number) { this.t = t; this.i = 0; const p = this.where(t); this.last = p; const q = this.where(t + 0.1); this.yaw = heading(q[0] - p[0], q[2] - p[2]); return this; }
  get left() { return this.route.time - this.t; }

  private where(t: number): V3 {
    const { route: R, off: o, from: f, to } = this, a = smooth(0, this.join, t), b = R.lands ? smooth(0, this.part, R.time - t) : 1, p: V3 = [0, 0, 0], n = R.n * 3 - 3;
    this.i = R.at(t, this.i, p);
    const w = 0.35 * Math.sin(t * 1.3 + this.puls);
    p[0] += (o[0] + w) * a * b + (f.x - R.p[0]) * (1 - a); p[1] += (o[1] + w * 0.5) * a * b + (f.y - R.p[1]) * (1 - a); p[2] += (o[2] - w) * a * b + (f.z - R.p[2]) * (1 - a);
    if (to) { p[0] += (to.x - R.p[n]) * (1 - b); p[1] += (to.y - R.p[n + 1]) * (1 - b); p[2] += (to.z - R.p[n + 2]) * (1 - b); }
    return p;
  }

  /** Move the bird along. `soar` is how much it likes to glide. */
  step(bird: Bird, dt: number, soar: number) {
    this.t += dt;
    if (this.t < 0 && this.t > -0.14) bird.ready = true;
    if (this.t < 0 || dt <= 0) return;
    const p = this.where(Math.min(this.t, this.route.time)), [lx, ly, lz] = this.last, vx = (p[0] - lx) / dt, vy = (p[1] - ly) / dt, vz = (p[2] - lz) / dt, v = Math.hypot(vx, vz), k = gain(10, dt);
    this.last = p;
    const to = v > 0.4 ? heading(vx, vz) : this.yaw, d = clamp(turnBy(this.yaw, to) * k, -8 * dt, 8 * dt); // whoever faces the wrong way at the start comes round, and does not spin
    this.yaw += d;
    // Lean into the turn as the speed asks for: right wing down when it goes right.
    this.bank += (clamp(-Math.atan((v * d) / dt / 9.8), -1, 1) - this.bank) * gain(3.5, dt);
    this.climb += (vy - this.climb) * gain(6, dt);
    const brake = this.route.lands ? smooth(0.75, 0.2, this.left) : 0, start = smooth(1.2, 0.3, this.t), glide = Math.sin(this.t * 0.55 + this.puls) + 0.5 * Math.sin(this.t * 1.7 + this.puls * 3) < soar * 2.6 - 1.4;
    const effort = Math.max(start, brake, this.climb > 0.9 ? 0.95 : this.climb < -1.4 ? 0.02 : glide ? 0 : 0.6);
    bird.fly(dt, this.climb, this.bank, effort, brake, v);
    bird.body.high = this.t < 1 ? p[1] - this.from.y : this.to && this.left < 1.2 ? p[1] - this.to.y : 1e9;
    bird.air = Math.min(1, this.t / 0.2);
    bird.put(p[0], p[1], p[2], this.yaw);
    if (this.t >= this.route.time) { this.done = true; bird.air = 0; }
  }
}
/** Places beside a route for n birds, loosely spread and never two in one spot. */
export function spread(n: number, r: number, rnd: () => number): V3[] {
  const out: V3[] = [];
  for (let i = 0; i < n; i++) { const a = i * 2.39996 + rnd() * 0.5, d = r * Math.sqrt((i + 0.5) / n); out.push([Math.cos(a) * d, (rnd() - 0.5) * r * 0.8, Math.sin(a) * d]); }
  return out;
}
