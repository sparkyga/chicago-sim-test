/** Solid prisms (building volumes) in a uniform grid, plus the queries the
 *  player needs: push out of walls and find the highest floor underfoot. */
export interface RoofParams { cx: number; cz: number; ca: number; sa: number; off: number; slope: number; top: number; t0: number; hipk: number; min: number }

export interface Prism {
  minX: number; minZ: number; maxX: number; maxZ: number;
  z0: number; z1: number;
  /** Rings as flat [x, z, ...]; the first is the outline, the rest are holes. */
  rings: Float32Array[];
  roof?: RoofParams;
  style: number;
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

const CELL = 16;
const key = (i: number, j: number) => (i + 4096) * 8192 + (j + 4096);

export class CollisionWorld {
  private grid = new Map<number, Prism[]>();
  count = 0;

  add(list: Prism[]) { for (const p of list) this.each(p, (k) => { const c = this.grid.get(k); if (c) c.push(p); else this.grid.set(k, [p]); }); this.count += list.length; }

  remove(list: Prism[]) {
    const dead = new Set(list);
    for (const p of list) this.each(p, (k) => {
      const c = this.grid.get(k);
      if (!c) return;
      const r = c.filter((q) => !dead.has(q));
      if (r.length) this.grid.set(k, r); else this.grid.delete(k);
    });
    this.count -= list.length;
  }

  private each(p: Prism, f: (k: number) => void) {
    for (let i = Math.floor(p.minX / CELL); i <= Math.floor(p.maxX / CELL); i++)
      for (let j = Math.floor(p.minZ / CELL); j <= Math.floor(p.maxZ / CELL); j++) f(key(i, j));
  }

  near(x: number, z: number, r: number, out: Prism[] = []): Prism[] {
    out.length = 0;
    for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++)
      for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
        const c = this.grid.get(key(i, j));
        if (c) for (const p of c) if (x + r > p.minX && x - r < p.maxX && z + r > p.minZ && z - r < p.maxZ && !out.includes(p)) out.push(p);
      }
    return out;
  }

  private tmp: Prism[] = [];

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

  /** Is the point inside any solid between y0 and y1? */
  blocked(x: number, z: number, y0: number, y1: number): boolean {
    for (const p of this.near(x, z, 0.01, this.tmp)) if (p.z0 < y1 && topAt(p, x, z) > y0 && inPrism(p, x, z)) return true;
    return false;
  }

  private hit: Prism[] = [];

  /** Push a vertical cylinder out of walls. Returns the new position and the
   *  sum of the contact normals (zero length when nothing was touched). */
  resolve(x: number, z: number, y0: number, y1: number, r: number, step: number) {
    let hx = 0, hz = 0;
    for (let it = 0; it < 4; it++) {
      let bx = 0, bz = 0, depth = 0;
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
        const d = Math.sqrt(bd);
        const pen = inside ? d + r : r - d;
        if (pen > depth + 1e-5) {
          depth = pen;
          let nx = x - px, nz = z - pz;
          if (d < 1e-6) { nx = 1; nz = 0; } else { nx /= d; nz /= d; }
          if (inside) { nx = -nx; nz = -nz; }
          bx = nx; bz = nz;
        }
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
