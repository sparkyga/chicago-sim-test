import { C } from './classes';

/** Steps on a slope, as they are drawn: the start of the flight, the way along it, how long it is and how many steps, the height of the first one and how much each rises. */
export interface Flight { x: number; z: number; ux: number; uz: number; run: number; half: number; n: number; y: number; rise: number }
/** Height of the step over a point, or null beside the flight. */
export function treadAt(f: Flight, x: number, z: number) {
  const dx = x - f.x, dz = z - f.z, a = dx * f.ux + dz * f.uz, b = dz * f.ux - dx * f.uz;
  return a < 0 || a > f.run || Math.abs(b) > f.half ? null : f.y + f.rise * Math.min(f.n - 1, Math.floor((a / f.run) * f.n));
}

/** Walkable surfaces of hand-built places, in world metres: floors, ramps, stairs, platforms, seating.
 *  Corners are [x, y, z]. A surface also acts as a ceiling for whoever is underneath. */
export class Floors {
  /** x, y, z of three corners, then thickness and class: 11 numbers each. */
  readonly tri: number[] = [];
  /** Where the feet stand on steps, although one walks on a slope. */
  readonly flights: Flight[] = [];

  tri3(a: number[], b: number[], c: number[], th = 0.2, cls: number = C.PAVED) { this.tri.push(...a, ...b, ...c, th, cls); return this; }

  /** Four corners in order around the edge. */
  quad(a: number[], b: number[], c: number[], d: number[], th = 0.2, cls: number = C.PAVED) { return this.tri3(a, b, c, th, cls).tri3(a, c, d, th, cls); }

  /** Level rectangle. */
  flat(x0: number, z0: number, x1: number, z1: number, y: number, th = 0.2, cls: number = C.PAVED) { return this.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], th, cls); }

  /** Level polygon, given as [x, z] corners. It must be convex. */
  poly(ring: [number, number][], y: number, th = 0.2, cls: number = C.PAVED) { for (let i = 1; i + 1 < ring.length; i++) this.tri3([ring[0][0], y, ring[0][1]], [ring[i][0], y, ring[i][1]], [ring[i + 1][0], y, ring[i + 1][1]], th, cls); return this; }

  /** Sloped strip from (ax, ay, az) to (bx, by, bz), `width` wide. Use it for stairs too: walk on the slope, draw the steps. With the number of `steps` the feet
   *  are put on them: each is as high as its upper end, so the first one going up is already a step above the floor. */
  ramp(ax: number, ay: number, az: number, bx: number, by: number, bz: number, width: number, th = 0.25, cls: number = C.PAVED, steps = 0) {
    const l = Math.hypot(bx - ax, bz - az) || 1, r = (by - ay) / (steps || 1);
    if (steps) this.flights.push({ x: ax, z: az, ux: (bx - ax) / l, uz: (bz - az) / l, run: l, half: width / 2, n: steps, y: ay + Math.max(0, r), rise: r });
    const nx = (-(bz - az) / l) * width / 2, nz = ((bx - ax) / l) * width / 2;
    return this.quad([ax + nx, ay, az + nz], [bx + nx, by, bz + nz], [bx - nx, by, bz - nz], [ax - nx, ay, az - nz], th, cls);
  }
}

const CELL = 4, K = 11, key = (i: number, j: number) => (i + 8192) * 16384 + j + 8192;

/** All hand-built floors that are present now. */
export class Walks {
  private cells = new Map<number, { o: number; f: Floors }[]>();
  /** Goes up whenever a floor comes or goes. */
  version = 0;
  private steps = new Set<Flight>();

  private each2(f: Floors, o: number, go: (k: number) => void) {
    const T = f.tri, x0 = Math.min(T[o], T[o + 3], T[o + 6]), x1 = Math.max(T[o], T[o + 3], T[o + 6]), z0 = Math.min(T[o + 2], T[o + 5], T[o + 8]), z1 = Math.max(T[o + 2], T[o + 5], T[o + 8]);
    for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) go(key(i, j));
  }

  /** Height of a step that is drawn over a point where the slope is `y` high, or `y` itself. */
  step(x: number, z: number, y: number) { for (const s of this.steps) { const t = treadAt(s, x, z); if (t !== null && Math.abs(t - y) < Math.abs(s.rise) + 0.03) return t; } return y; }

  add(f: Floors) { this.version++; for (const s of f.flights) this.steps.add(s); for (let o = 0; o < f.tri.length; o += K) this.each2(f, o, (k) => { const c = this.cells.get(k); if (c) c.push({ o, f }); else this.cells.set(k, [{ o, f }]); }); }

  remove(f: Floors) {
    this.version++;
    for (const s of f.flights) this.steps.delete(s);
    const seen = new Set<number>();
    for (let o = 0; o < f.tri.length; o += K) this.each2(f, o, (k) => seen.add(k));
    for (const k of seen) { const r = (this.cells.get(k) ?? []).filter((e) => e.f !== f); if (r.length) this.cells.set(k, r); else this.cells.delete(k); }
  }

  /** Calls f(y, thickness, class) for every floor over or under the point. */
  each(x: number, z: number, f: (y: number, th: number, cls: number) => void) {
    const c = this.cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL)));
    if (!c) return;
    for (const { o, f: F } of c) {
      const T = F.tri, ax = T[o], az = T[o + 2], bx = T[o + 3], bz = T[o + 5], cx = T[o + 6], cz = T[o + 8], d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      if (Math.abs(d) < 1e-9) continue;
      const p = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, q = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, r = 1 - p - q;
      if (p < -1e-3 || q < -1e-3 || r < -1e-3) continue;
      f(p * T[o + 1] + q * T[o + 4] + r * T[o + 7], T[o + 9], T[o + 10]);
    }
  }
}
