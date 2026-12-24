import type { Flight } from './walk';

/** Solid prisms (building volumes) in a uniform grid, plus the queries the
 *  player needs: push out of walls and find the highest floor underfoot. */
export interface RoofParams { cx: number; cz: number; ca: number; sa: number; off: number; slope: number; top: number; t0: number; hipk: number; min: number }

export interface Prism {
  minX: number; minZ: number; maxX: number; maxZ: number;
  z0: number; z1: number;
  /** Rings as flat [x, z, ...]; the first is the outline, the rest are holes. */
  rings: Float32Array[];
  roof?: RoofParams;
  /** Steps drawn on its slope. */
  steps?: Flight;
  style: number;
  /** Number of the mapped building in its chunk. */
  b?: number;
}

export function roofY(r: RoofParams, x: number, z: number): number {
  const e = x - r.cx, n = -(z - r.cz);
  const d = Math.abs(-e * r.sa + n * r.ca - r.off);
  const m = r.hipk >= 0 ? Math.max(d, Math.abs(e * r.ca + n * r.sa - r.t0) - r.hipk) : d;
  return Math.max(r.min, r.top - r.slope * m);
}

export function inRing(r: Float32Array, x: number, z: number): boolean {
  let c = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    const zi = r[i + 1], zj = r[j + 1];
    if (zi > z !== zj > z && x < ((r[j] - r[i]) * (z - zi)) / (zj - zi) + r[i]) c = !c;
  }
  return c;
}

export function inPrism(p: Prism, x: number, z: number): boolean {
  if (x < p.minX || x > p.maxX || z < p.minZ || z > p.maxZ) return false;
  if (!inRing(p.rings[0], x, z)) return false;
  for (let i = 1; i < p.rings.length; i++) if (inRing(p.rings[i], x, z)) return false;
  return true;
}

export const topAt = (p: Prism, x: number, z: number) => (p.roof ? roofY(p.roof, x, z) : p.z1);

/** How far the landing before a front door reaches out, how wide it is, and how deep a step is. */
export const STOOP = { landing: 1, width: 1.9, tread: 0.28 };
/** A turned box: from u0 to u1 out along its heading `a`, from w0 to w1 to the right of it. */
export function slab(x: number, z: number, a: number, u0: number, u1: number, w0: number, w1: number, z0: number, z1: number): Prism {
  const c = Math.cos(a), s = Math.sin(a), r = new Float32Array(8), X: number[] = [], Z: number[] = [];
  [[u0, w1], [u0, w0], [u1, w0], [u1, w1]].forEach(([p, q], i) => { X.push((r[i * 2] = x + p * c + q * s)); Z.push((r[i * 2 + 1] = z - p * s + q * c)); });
  return { minX: Math.min(...X), maxX: Math.max(...X), minZ: Math.min(...Z), maxZ: Math.max(...Z), z0, z1, rings: [r], style: 16 /* like a building, so animals go round it */ };
}
/** The stoop of a house as a block and a slope over the steps. x, z: on the wall; a: the way out of the door; g: ground; h: height of the landing over it; n: risers. */
export function stoop(x: number, z: number, a: number, g: number, h: number, n: number): Prism[] {
  const c = Math.cos(a), s = Math.sin(a), { landing: L, width, tread } = STOOP;
  const block = (u0: number, u1: number, w: number, z1: number, roof?: RoofParams): Prism => {
    const r = new Float32Array(8), X: number[] = [], Z: number[] = [];
    [[u0, w], [u0, -w], [u1, -w], [u1, w]].forEach(([p, q], i) => { X.push((r[i * 2] = x + p * c + q * s)); Z.push((r[i * 2 + 1] = z - p * s + q * c)); });
    return { minX: Math.min(...X), maxX: Math.max(...X), minZ: Math.min(...Z), maxZ: Math.max(...Z), z0: g - 0.4, z1, rings: [r], roof, style: 16 /* like a building, so animals go round it */ };
  };
  const top = g + h - h / (2 * n); // through the middle of every step
  const steps = block(L, L + (n - 1) * tread, width / 2 - 0.1, top, { cx: x + L * c, cz: z - L * s, ca: s, sa: -c, off: 0, slope: h / (n * tread), top, t0: 0, hipk: -1, min: g - 0.2 });
  steps.steps = { x: x + L * c, z: z - L * s, ux: c, uz: -s, run: (n - 1) * tread, half: width / 2, n: n - 1, y: g + h - h / n, rise: -h / n };
  return [block(0, L, width / 2, g + h - 0.02), steps];
}

/** Thin wall such as a railing. `shut` keeps people from climbing over it: for barriers one cannot see, and for what is closed on purpose. */
export interface Seg { ax: number; az: number; bx: number; bz: number; y0: number; y1: number; minX: number; maxX: number; minZ: number; maxZ: number; shut?: boolean }
/** Pole, trunk or column. */
export interface Post { x: number; z: number; r: number; y0: number; y1: number }

const CELL = 16;
const key = (i: number, j: number) => (i + 4096) * 8192 + (j + 4096);

class Cells<T> {
  private grid = new Map<number, T[]>();
  constructor(private box: (t: T) => [number, number, number, number]) {}
  private each(t: T, f: (k: number) => void) {
    const [x0, z0, x1, z1] = this.box(t);
    for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) f(key(i, j));
  }
  add(list: T[]) { for (const t of list) this.each(t, (k) => { const c = this.grid.get(k); if (c) c.push(t); else this.grid.set(k, [t]); }); }
  remove(list: T[]) {
    const dead = new Set(list), keys = new Set<number>();
    for (const t of list) this.each(t, (k) => keys.add(k));
    for (const k of keys) {
      const r = (this.grid.get(k) ?? []).filter((q) => !dead.has(q));
      if (r.length) this.grid.set(k, r); else this.grid.delete(k);
    }
  }
  near(x: number, z: number, r: number, out: T[]): T[] {
    out.length = 0;
    const i0 = Math.floor((x - r) / CELL), i1 = Math.floor((x + r) / CELL), j0 = Math.floor((z - r) / CELL), j1 = Math.floor((z + r) / CELL), one = i0 === i1 && j0 === j1;
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const c = this.grid.get(key(i, j));
      if (c) for (const t of c) {
        const [a, b, d, e] = this.box(t);
        if (x + r > a && x - r < d && z + r > b && z - r < e && (one || !out.includes(t))) out.push(t);
      }
    }
    return out;
  }
  /** Asks everything in the cells along a line, some of it more than once, until one says yes. */
  along(ax: number, az: number, bx: number, bz: number, f: (t: T) => boolean): boolean {
    const dx = bx - ax, dz = bz - az, si = Math.sign(dx), sj = Math.sign(dz), ei = Math.floor(bx / CELL), ej = Math.floor(bz / CELL), wi = si ? CELL / Math.abs(dx) : Infinity, wj = sj ? CELL / Math.abs(dz) : Infinity;
    let i = Math.floor(ax / CELL), j = Math.floor(az / CELL), ti = si ? ((i + (si > 0 ? 1 : 0)) * CELL - ax) / dx : Infinity, tj = sj ? ((j + (sj > 0 ? 1 : 0)) * CELL - az) / dz : Infinity;
    for (let n = Math.abs(ei - i) + Math.abs(ej - j); n >= 0; n--) {
      const c = this.grid.get(key(i, j));
      if (c) for (const t of c) if (f(t)) return true;
      if (ti < tj) { i += si; ti += wi; } else { j += sj; tj += wj; }
    }
    return false;
  }
}

export interface Solids { prisms: Prism[]; segs: Seg[]; posts: Post[] }

export class CollisionWorld {
  private prisms = new Cells<Prism>((p) => [p.minX, p.minZ, p.maxX, p.maxZ]);
  private segs = new Cells<Seg>((p) => [p.minX, p.minZ, p.maxX, p.maxZ]);
  private posts = new Cells<Post>((p) => [p.x - p.r, p.z - p.r, p.x + p.r, p.z + p.r]);
  count = 0;

  add(s: Solids) { this.prisms.add(s.prisms); this.segs.add(s.segs); this.posts.add(s.posts); this.count += s.prisms.length + s.segs.length + s.posts.length; }
  remove(s: Solids) { this.prisms.remove(s.prisms); this.segs.remove(s.segs); this.posts.remove(s.posts); this.count -= s.prisms.length + s.segs.length + s.posts.length; }

  private tmp: Prism[] = [];
  /** Solid things that move, such as cars in traffic: a short list that every query looks through. */
  readonly moving: Prism[] = [];
  near(x: number, z: number, r: number, out: Prism[] = []) {
    this.prisms.near(x, z, r, out);
    for (const p of this.moving) if (x + r > p.minX && x - r < p.maxX && z + r > p.minZ && z - r < p.maxZ) out.push(p);
    return out;
  }

  /** Poles and trunks within r metres of a point. */
  columns(x: number, z: number, r: number): Post[] { return this.posts.near(x, z, r, []); }
  /** Fences and thin walls within r metres of a point. */
  fences(x: number, z: number, r: number): Seg[] { return this.segs.near(x, z, r, []); }

  /** Highest building surface at (x, z) that is not above `maxY`. */
  floor(x: number, z: number, maxY: number): { y: number; prism: Prism | null } {
    let y = -Infinity, best: Prism | null = null;
    for (const p of this.near(x, z, 0.01, this.tmp)) {
      if (!inPrism(p, x, z)) continue;
      const t = topAt(p, x, z);
      if (t <= maxY && t > y) { y = t; best = p; }
    }
    return { y, prism: best };
  }

  /** Lowest building underside at or above `minY`, for things that hang over the street. */
  ceiling(x: number, z: number, minY: number): number {
    let y = Infinity;
    for (const p of this.near(x, z, 0.01, this.tmp)) if (p.z0 >= minY && p.z0 < y && inPrism(p, x, z)) y = p.z0;
    return y;
  }

  /** Is the point inside any building between y0 and y1? */
  blocked(x: number, z: number, y0: number, y1: number): boolean {
    for (const p of this.near(x, z, 0.01, this.tmp)) if (p.z0 < y1 && topAt(p, x, z) > y0 && inPrism(p, x, z)) return true;
    return false;
  }

  /** Tops of everything solid within r of a point that end between y0 and y1, in no order. Nothing at all when a barrier there is shut. */
  tops(x: number, z: number, r: number, y0: number, y1: number, out: number[] = []): number[] {
    out.length = 0;
    const take = (t: number) => { if (t > y0 && t <= y1) out.push(t); };
    for (const p of this.near(x, z, r, this.hit)) {
      if (p.z0 >= y1) continue;
      let bd = Infinity, px = x, pz = z;
      if (!inPrism(p, x, z)) {
        for (const ring of p.rings) for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
          const ax = ring[j], az = ring[j + 1], ex = ring[i] - ax, ez = ring[i + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))), qx = ax + ex * t, qz = az + ez * t, d = (x - qx) ** 2 + (z - qz) ** 2;
          if (d < bd) { bd = d; px = qx; pz = qz; }
        }
        if (bd > r * r) continue;
      }
      take(p.roof ? roofY(p.roof, px, pz) : p.z1);
    }
    for (const s of this.segs.near(x, z, r, this.hitS)) {
      const ex = s.bx - s.ax, ez = s.bz - s.az, t = Math.max(0, Math.min(1, ((x - s.ax) * ex + (z - s.az) * ez) / (ex * ex + ez * ez || 1)));
      if (s.y0 >= y1 || Math.hypot(x - s.ax - ex * t, z - s.az - ez * t) > r) continue;
      if (s.shut && s.y1 > y0) { out.length = 0; return out; }
      take(s.y1);
    }
    for (const p of this.posts.near(x, z, r, this.hitP)) if (p.y0 < y1 && Math.hypot(x - p.x, z - p.z) < r + p.r) take(p.y1);
    return out;
  }

  /** Is a building closer than r to the point, between y0 and y1? For a camera, which needs a little room to all sides. */
  tight(x: number, z: number, y0: number, y1: number, r: number): boolean {
    for (const p of this.near(x, z, r, this.tmp)) {
      if (p.z0 >= y1 || topAt(p, x, z) <= y0) continue;
      if (inPrism(p, x, z)) return true;
      for (const g of p.rings) for (let i = 0, j = g.length - 2; i < g.length; j = i, i += 2) {
        const ax = g[j], az = g[j + 1], ex = g[i] - ax, ez = g[i + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1)));
        if ((x - ax - ex * t) ** 2 + (z - az - ez * t) ** 2 < r * r) return true;
      }
    }
    return false;
  }

  /** Is a building, a wall or a roof between two points? What contains the second point does not count: that is the thing one looks at. */
  between(ax: number, ay: number, az: number, bx: number, by: number, bz: number): boolean {
    this.line[0] = ax; this.line[1] = ay; this.line[2] = az; this.line[3] = bx; this.line[4] = by; this.line[5] = bz;
    return this.prisms.along(ax, az, bx, bz, this.cuts);
  }
  private line = [0, 0, 0, 0, 0, 0]; private at: number[] = [];
  /** Does the line go through this one? */
  private cuts = (p: Prism): boolean => {
    const [ax, ay, az, bx, by, bz] = this.line, dx = bx - ax, dy = by - ay, dz = bz - az, high = p.roof ? Math.max(p.z1, p.roof.top) : p.z1;
    if (Math.min(ay, by) >= high || Math.max(ay, by) <= p.z0 || Math.max(ax, bx) <= p.minX || Math.min(ax, bx) >= p.maxX || Math.max(az, bz) <= p.minZ || Math.min(az, bz) >= p.maxZ) return false;
    // Where the line crosses the outline: it is inside between every other pair of crossings.
    const T = this.at;
    T.length = 0;
    for (const r of p.rings) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const ex = r[i] - r[j], ez = r[i + 1] - r[j + 1], d = dx * ez - dz * ex;
      if (!d) continue;
      const u = r[j] - ax, v = r[j + 1] - az, t = (u * ez - v * ex) / d, e = (u * dz - v * dx) / d;
      if (t > 0 && t < 1 && e >= 0 && e < 1) T.push(t);
    }
    if (inPrism(p, ax, az)) T.push(0);
    if (T.length & 1) T.push(1);
    T.sort((a, b) => a - b);
    for (let i = 0; i + 1 < T.length; i += 2) {
      const s = T[i], e = T[i + 1];
      if (e === 1 && by > p.z0 && by < topAt(p, bx, bz)) continue;
      if (!p.roof) { const y0 = ay + dy * s, y1 = ay + dy * e; if (Math.min(y0, y1) < p.z1 - 0.01 && Math.max(y0, y1) > p.z0 + 0.01) return true; continue; }
      for (let k = 0; k <= 4; k++) { const t = s + ((e - s) * k) / 4, y = ay + dy * t; if (y > p.z0 + 0.01 && y < roofY(p.roof, ax + dx * t, az + dz * t) - 0.01) return true; }
    }
    return false;
  };

  private hit: Prism[] = [];
  private hitS: Seg[] = [];
  private hitP: Post[] = [];

  /** Push a vertical cylinder out of walls. Returns the new position and the
   *  sum of the contact normals (zero length when nothing was touched). */
  resolve(x: number, z: number, y0: number, y1: number, r: number, step: number) {
    let hx = 0, hz = 0;
    for (let it = 0; it < 4; it++) {
      let bx = 0, bz = 0, depth = 0;
      const take = (nx: number, nz: number, pen: number) => { if (pen > depth + 1e-5) { depth = pen; bx = nx; bz = nz; } };
      for (const p of this.near(x, z, r, this.hit)) {
        if (p.z0 >= y1) continue;
        if (!p.roof && p.z1 <= y0 + step) continue;
        let bd = Infinity, px = 0, pz = 0;
        for (const ring of p.rings)
          for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
            const ax = ring[j], az = ring[j + 1], ex = ring[i] - ax, ez = ring[i + 1] - az;
            const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1)));
            const qx = ax + ex * t, qz = az + ez * t, d = (x - qx) ** 2 + (z - qz) ** 2;
            if (d < bd) { bd = d; px = qx; pz = qz; }
          }
        if (p.roof && roofY(p.roof, px, pz) <= y0 + step) continue;
        const inside = inPrism(p, x, z);
        if (inside && topAt(p, x, z) <= y0 + step) continue;
        const d = Math.sqrt(bd), pen = inside ? d + r : r - d;
        let nx = x - px, nz = z - pz;
        if (d < 1e-6) { nx = 1; nz = 0; } else { nx /= d; nz /= d; }
        take(inside ? -nx : nx, inside ? -nz : nz, pen);
      }
      for (const s of this.segs.near(x, z, r, this.hitS)) {
        if (s.y0 >= y1 || s.y1 <= y0 + step) continue;
        const ex = s.bx - s.ax, ez = s.bz - s.az, t = Math.max(0, Math.min(1, ((x - s.ax) * ex + (z - s.az) * ez) / (ex * ex + ez * ez || 1)));
        const dx = x - s.ax - ex * t, dz = z - s.az - ez * t, d = Math.hypot(dx, dz);
        if (d < r) take(d < 1e-6 ? 1 : dx / d, d < 1e-6 ? 0 : dz / d, r - d);
      }
      for (const p of this.posts.near(x, z, r, this.hitP)) {
        if (p.y0 >= y1 || p.y1 <= y0 + step) continue;
        const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
        if (d < r + p.r) take(d < 1e-6 ? 1 : dx / d, d < 1e-6 ? 0 : dz / d, r + p.r - d);
      }
      if (depth <= 1e-5) break;
      x += bx * (depth + 1e-4);
      z += bz * (depth + 1e-4);
      hx += bx;
      hz += bz;
    }
    return { x, z, hx, hz };
  }
}
