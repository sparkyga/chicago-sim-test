import type { Land, Spot } from './land';
import { clamp, gain, heading, lerp, smooth, TAU, turnBy, type Bird } from './moves';

type V3 = [number, number, number];

/** A way through the air: points about a metre apart, and the second at which each of them is passed. */
export class Route {
  readonly n: number; readonly time: number;
  readonly p: Float32Array; readonly t: Float32Array;

  /** A smooth curve through the points. Slow at both ends unless it leads out of sight. */
  constructor(pts: V3[], speed: number, readonly lands: boolean, start = 0.35) {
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
    for (let i = 1; i < this.n; i++) { const m = (s[i] + s[i - 1]) / 2, v = Math.min(speed * Math.min(1, start + m / 10), lands ? 1.1 + (L - m) * 0.85 : 1e9); this.t[i] = this.t[i - 1] + (s[i] - s[i - 1]) / v; }
    this.time = this.t[this.n - 1];
  }

  /** Is there room to fly? `wide` is how far the others fly to the side while they climb and come down. */
  open(land: Land, r: number, wide: number) {
    const { p, n } = this, y0 = p[1], y1 = p[n * 3 - 2];
    for (let i = 2; i < n - 2; i += 2) {
      const o = i * 3, x = p[o], y = p[o + 1], z = p[o + 2];
      if (!land.sky(x, y, z, r)) return false;
      if (wide > 0.3 && (y < y0 + 5 && i < n / 2 || y < y1 + 4 && i > n / 2)) { const dx = p[o + 3] - x, dz = p[o + 5] - z, l = Math.hypot(dx, dz) || 1; for (const s of [wide, -wide]) if (!land.sky(x - (dz / l) * s, y, z + (dx / l) * s, 0.3)) return false; }
    }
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

/** Up, a few rounds in the air, and down again at `to`. `away` is the way they would like to start. */
export function circuit(land: Land, a: Spot, to: Spot, o: { speed: number; away: number; loops: number; high: number; round: number; wide: number; rnd: () => number }): Route | null {
  const { rnd } = o;
  for (let k = 0; k < 16; k++) {
    // First the wish, then more and more to the side; higher and higher where houses are in the way.
    const h = o.away + (k % 2 ? 1 : -1) * Math.ceil((k % 8) / 2) * 0.75 + (rnd() - 0.5) * 0.4, H = o.high * (k < 6 ? 1 : k < 11 ? 1.7 : 2.6) + rnd() * 2, s = rnd() < 0.5 ? 1 : -1, r = o.round * (0.8 + 0.5 * rnd()), ux = -Math.sin(h), uz = -Math.cos(h), out = 11 + H * 0.7;
    const cx = a.x + ux * out + uz * s * r, cz = a.z + uz * out - ux * s * r, a0 = Math.atan2(a.z + uz * out - cz, a.x + ux * out - cx), turn = Math.sign(ux * -Math.sin(a0) + uz * Math.cos(a0)) || 1;
    const at = (i: number): V3 => { const q = a0 + turn * i * 0.7854; return [cx + Math.cos(q) * r, a.y + H + Math.sin(i * 0.9 + k) * 0.8, cz + Math.sin(q) * r]; };
    let bad = false;
    for (let i = 0; i < 8 && !bad; i++) { const q = at(i); bad = !land.sky(q[0], q[1], q[2], 1.2); }
    if (bad) continue;
    const pts: V3[] = [[a.x, a.y, a.z], [a.x + ux * 3, a.y + 1.5, a.z + uz * 3], [a.x + ux * out * 0.5, a.y + H * 0.48, a.z + uz * out * 0.5]];
    // Leave the round where it points towards the landing place.
    const n0 = Math.round(o.loops * 8), dx = cx - to.x, dz = cz - to.z, dl = Math.hypot(dx, dz) || 1, L: V3 = [to.x + (dx / dl) * 20, to.y + 6.5, to.z + (dz / dl) * 20];
    let end = n0, bd = 9;
    for (let i = n0; i < n0 + 8; i++) { const p = at(i), q = at(i + 0.1), d = Math.abs(turnBy(heading(q[0] - p[0], q[2] - p[2]), heading(L[0] - p[0], L[2] - p[2]))) + (i - n0) * 0.03; if (d < bd) { bd = d; end = i; } }
    for (let i = 0; i <= end; i++) pts.push(at(i));
    if (dl > r + 12) pts.push(L);
    pts.push([to.x + (dx / dl) * 9, to.y + 2.6, to.z + (dz / dl) * 9], [to.x + (dx / dl) * 3, to.y + 0.75, to.z + (dz / dl) * 3], [to.x, to.y, to.z]);
    const R = new Route(pts, o.speed, true);
    if (R.open(land, 0.6, o.wide)) return R;
  }
  return null;
}

/** A short hop in a low arc. */
export function flutter(land: Land, a: Spot, b: Spot, speed: number, wide: number): Route | null {
  const d = Math.hypot(b.x - a.x, b.z - a.z), h = clamp(0.7 + d * 0.11, 0.8, 3.4), at = (f: number, up: number): V3 => [lerp(a.x, b.x, f), lerp(a.y, b.y, f) + up, lerp(a.z, b.z, f)];
  const R = new Route([at(0, 0), at(0.12, h * 0.55), at(0.4, h), at(0.75, h * 0.7), at(0.93, h * 0.2), at(1, 0)], speed, true, 0.45);
  return R.open(land, 0.35, wide) ? R : null;
}

/** Up and away, never to come back. */
export function depart(land: Land, a: Spot, away: number, speed: number, high: number, rnd: () => number): Route | null {
  for (let k = 0; k < 14; k++) {
    const h = away + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.5, H = high * (k < 7 ? 1 : 2) + rnd() * 3, ux = -Math.sin(h), uz = -Math.cos(h), at = (d: number, up: number): V3 => [a.x + ux * d, a.y + up, a.z + uz * d];
    const R = new Route([at(0, 0), at(3, 1.5), at(12, H * 0.5), at(26, H), at(70, H + 5), at(130, H + 9), at(190, H + 12)], speed, false);
    if (R.open(land, 0.6, 0)) return R;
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
  done = false;

  constructor(readonly route: Route, delay: number, private off: V3, private from: Spot, private to: Spot | null, bird: Bird) { this.t = -delay; this.last = [from.x, from.y, from.z]; this.yaw = bird.yaw; }

  /** Start somewhere on the way, for birds that are up already when the player arrives. */
  skip(t: number) { this.t = t; this.i = 0; const p = this.where(t); this.last = p; const q = this.where(t + 0.1); this.yaw = heading(q[0] - p[0], q[2] - p[2]); return this; }
  get left() { return this.route.time - this.t; }

  private where(t: number): V3 {
    const { route: R, off: o, from: f, to } = this, a = smooth(0, 1.5, t), b = R.lands ? smooth(0, 1.7, R.time - t) : 1, p: V3 = [0, 0, 0], n = R.n * 3 - 3;
    this.i = R.at(t, this.i, p);
    const w = 0.35 * Math.sin(t * 1.3 + this.puls);
    p[0] += (o[0] + w) * a * b + (f.x - R.p[0]) * (1 - a); p[1] += (o[1] + w * 0.5) * a * b + (f.y - R.p[1]) * (1 - a); p[2] += (o[2] - w) * a * b + (f.z - R.p[2]) * (1 - a);
    if (to) { p[0] += (to.x - R.p[n]) * (1 - b); p[1] += (to.y - R.p[n + 1]) * (1 - b); p[2] += (to.z - R.p[n + 2]) * (1 - b); }
    return p;
  }

  /** Move the bird along. `soar` is how much it likes to glide. */
  step(bird: Bird, dt: number, soar: number) {
    this.t += dt;
    if (this.t < 0 || dt <= 0) return;
    const p = this.where(Math.min(this.t, this.route.time)), [lx, ly, lz] = this.last, vx = (p[0] - lx) / dt, vy = (p[1] - ly) / dt, vz = (p[2] - lz) / dt, v = Math.hypot(vx, vz), k = gain(10, dt);
    this.last = p;
    const to = v > 0.4 ? heading(vx, vz) : this.yaw, d = turnBy(this.yaw, to);
    this.yaw += d * k;
    // Lean into the turn as the speed asks for: right wing down when it goes right.
    this.bank += (clamp(-Math.atan((v * d * k) / dt / 9.8), -1, 1) - this.bank) * gain(3.5, dt);
    this.climb += (vy - this.climb) * gain(6, dt);
    const brake = this.route.lands ? smooth(0.75, 0.2, this.left) : 0, start = smooth(1.2, 0.3, this.t), glide = Math.sin(this.t * 0.55 + this.puls) + 0.5 * Math.sin(this.t * 1.7 + this.puls * 3) < soar * 2.6 - 1.4;
    const effort = Math.max(start, brake, this.climb > 0.9 ? 0.95 : this.climb < -1.4 ? 0.02 : glide ? 0 : 0.6);
    const bob = bird.fly(dt, this.climb, this.bank, effort, brake);
    bird.air = Math.min(1, this.t / 0.2);
    bird.put(p[0], p[1] + bob * bird.size, p[2], this.yaw);
    if (this.t >= this.route.time) { this.done = true; bird.air = 0; }
  }
}
/** Places beside a route for n birds, loosely spread and never two in one spot. */
export function spread(n: number, r: number, rnd: () => number): V3[] {
  const out: V3[] = [];
  for (let i = 0; i < n; i++) { const a = i * 2.39996 + rnd() * 0.5, d = r * Math.sqrt((i + 0.5) / n); out.push([Math.cos(a) * d, (rnd() - 0.5) * r * 0.8, Math.sin(a) * d]); }
  return out;
}
void TAU;
