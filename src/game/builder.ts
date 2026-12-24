import * as THREE from 'three';
import { C } from '../world/classes';
import { Shape } from '../world/build/shape';
import type { Post, Prism, Seg, Solids } from '../world/collision';
import { Floors } from '../world/walk';
import { solid } from './art';
import type { Built } from './sites';

/** A gap in a wall: from, to (metres along it), and optionally its bottom and top above the wall's foot. */
export type Gap = [number, number, number?, number?];

/** Builds a place in its own turned frame (+x along it, +y up, +z to the right) and keeps drawing,
 *  collision and walkable floors in step. `draw` makes things nobody bumps into. */
export class Builder {
  readonly draw = new Shape();
  /** Drawn from both sides: thin sheets, chain-link, leaves. */
  readonly thin = new Shape();
  readonly solids: Solids = { prisms: [], segs: [], posts: [] };
  readonly floors = new Floors();
  private c: number; private s: number;

  /** World position of the origin and the turn, as in Shape.at: 0 points east, a quarter turn north. */
  constructor(readonly x: number, readonly y: number, readonly z: number, readonly a = 0) { this.c = Math.cos(a); this.s = Math.sin(a); }

  /** Local to world, for prompts, people and sounds. */
  world(x: number, y: number, z: number): [number, number, number] { return [this.x + x * this.c + z * this.s, this.y + y, this.z - x * this.s + z * this.c]; }
  /** World to local. */
  local(x: number, y: number, z: number): [number, number, number] { const dx = x - this.x, dz = z - this.z; return [dx * this.c - dz * this.s, y - this.y, dx * this.s + dz * this.c]; }
  /** World yaw (0 is north, as the player uses) of a local direction. */
  yaw(dx: number, dz: number) { return Math.atan2(-(dx * this.c + dz * this.s), -(-dx * this.s + dz * this.c)); }

  /** Solid volume from a local outline of [x, z] corners, not drawn. */
  block(ring: [number, number][], y0: number, y1: number) {
    const r = new Float32Array(ring.length * 2), p: Prism = { minX: 1e9, minZ: 1e9, maxX: -1e9, maxZ: -1e9, z0: this.y + y0, z1: this.y + y1, rings: [r], style: -1 };
    ring.forEach(([x, z], i) => { const [X, , Z] = this.world(x, 0, z); r[i * 2] = X; r[i * 2 + 1] = Z; p.minX = Math.min(p.minX, X); p.maxX = Math.max(p.maxX, X); p.minZ = Math.min(p.minZ, Z); p.maxZ = Math.max(p.maxZ, Z); });
    this.solids.prisms.push(p);
    return this;
  }

  /** Box by centre and full size, drawn and solid. */
  box(cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, color: number, code = 0, skip = '') {
    this.draw.box(cx, cy, cz, sx, sy, sz, color, code, skip);
    return this.block([[cx - sx / 2, cz - sz / 2], [cx + sx / 2, cz - sz / 2], [cx + sx / 2, cz + sz / 2], [cx - sx / 2, cz + sz / 2]], cy - sy / 2, cy + sy / 2);
  }

  /** Straight wall with doors and windows left out. */
  wall(ax: number, az: number, bx: number, bz: number, y0: number, y1: number, thick: number, color: number, code = 0, gaps: Gap[] = []) {
    const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, nx = -uz * thick / 2, nz = ux * thick / 2;
    const piece = (f: number, t: number, lo: number, hi: number) => {
      if (t - f < 0.01 || hi - lo < 0.01) return;
      const p = (d: number, k: number): [number, number] => [ax + ux * d + nx * k, az + uz * d + nz * k], [q, r, s, w] = [p(f, 1), p(t, 1), p(t, -1), p(f, -1)], D = this.draw, v = (e: [number, number], y: number) => [e[0], y, e[1]];
      D.quad(v(q, lo), v(r, lo), v(r, hi), v(q, hi), color, code); D.quad(v(s, lo), v(w, lo), v(w, hi), v(s, hi), color, code);
      D.quad(v(r, lo), v(s, lo), v(s, hi), v(r, hi), color, code); D.quad(v(w, lo), v(q, lo), v(q, hi), v(w, hi), color, code);
      D.quad(v(q, hi), v(r, hi), v(s, hi), v(w, hi), color, code); D.quad(v(w, lo), v(s, lo), v(r, lo), v(q, lo), color, code);
      this.block([q, r, s, w], lo, hi);
    };
    let at = 0;
    for (const [f, t, sill = 0, head = y1 - y0] of [...gaps].sort((p, q) => p[0] - q[0])) { piece(at, f, y0, y1); piece(f, t, y0, y0 + sill); piece(f, t, y0 + head, y1); at = t; }
    piece(at, l, y0, y1);
    return this;
  }

  /** Level floor to walk on, drawn as a slab. `cls` picks the footstep sound. */
  floor(x0: number, z0: number, x1: number, z1: number, y: number, color: number, code = 0, th = 0.2, cls: number = C.PAVED) {
    this.draw.box((x0 + x1) / 2, y - th / 2, (z0 + z1) / 2, Math.abs(x1 - x0), th, Math.abs(z1 - z0), color, code);
    this.floors.quad(this.world(x0, y, z0), this.world(x1, y, z0), this.world(x1, y, z1), this.world(x0, y, z1), th, cls);
    return this;
  }

  /** Stairs between two points of their centre line. Drawn as steps, walked as a slope. */
  stairs(ax: number, ay: number, az: number, bx: number, by: number, bz: number, width: number, color: number, code = 0, cls: number = C.PAVED) {
    const run = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(Math.abs(by - ay) / 0.17)), ux = (bx - ax) / run, uz = (bz - az) / run, d = run / n, up = by > ay, hw = width / 2, D = this.draw;
    for (let i = 0; i < n; i++) {
      const y = ay + ((by - ay) * (i + (up ? 1 : 0))) / n, lo = y - Math.abs(by - ay) / n - 0.12, p = (f: number, k: number, h: number) => [ax + ux * f - uz * hw * k, h, az + uz * f + ux * hw * k], f0 = d * i, f1 = d * (i + 1);
      D.quad(p(f0, 1, y), p(f1, 1, y), p(f1, -1, y), p(f0, -1, y), color, code);
      const e = up ? f0 : f1, k = up ? 1 : -1;
      D.quad(p(e, -k, lo), p(e, k, lo), p(e, k, y), p(e, -k, y), color, code);
      D.quad(p(f0, 1, lo), p(f1, 1, lo), p(f1, 1, y), p(f0, 1, y), color, code); D.quad(p(f1, -1, lo), p(f0, -1, lo), p(f0, -1, y), p(f1, -1, y), color, code);
    }
    const [X0, Y0, Z0] = this.world(ax, ay, az), [X1, Y1, Z1] = this.world(bx, by, bz);
    this.floors.ramp(X0, Y0, Z0, X1, Y1, Z1, width, 0.3, cls, n);
    return this;
  }

  /** Railing or low fence: stops people, posts and two rails drawn. */
  rail(ax: number, ay: number, az: number, bx: number, by: number, bz: number, h = 1.05, color = 0x3c4247) {
    const l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 1.6)), D = this.draw;
    for (let i = 0; i <= n; i++) { const f = i / n, x = ax + (bx - ax) * f, y = ay + (by - ay) * f, z = az + (bz - az) * f; D.beam([x, y, z], [x, y + h, z], 0.05, color); }
    for (const k of [1, 0.52]) D.beam([ax, ay + h * k, az], [bx, by + h * k, bz], 0.05, color);
    return this.fence(ax, az, bx, bz, Math.min(ay, by) - 0.3, Math.max(ay, by) + h);
  }

  /** Invisible thin barrier. `shut`: nobody climbs over it, for one that reaches higher than what is drawn, and for glass. */
  fence(ax: number, az: number, bx: number, bz: number, y0: number, y1: number, shut = false) {
    const [X0, , Z0] = this.world(ax, 0, az), [X1, , Z1] = this.world(bx, 0, bz);
    this.solids.segs.push({ ax: X0, az: Z0, bx: X1, bz: Z1, y0: this.y + y0, y1: this.y + y1, minX: Math.min(X0, X1), maxX: Math.max(X0, X1), minZ: Math.min(Z0, Z1), maxZ: Math.max(Z0, Z1), ...(shut ? { shut } : {}) } as Seg);
    return this;
  }

  /** Invisible round obstacle: a column, trunk or statue. With `person` nobody squeezes past it, not even where it closes a gap. */
  post(x: number, z: number, r: number, y0: number, y1: number, person = false) { const [X, , Z] = this.world(x, 0, z); this.solids.posts.push({ x: X, z: Z, r, y0: this.y + y0, y1: this.y + y1, ...(person ? { soft: false } : {}) } as Post); return this; }

  /** Round column, drawn and solid. */
  column(x: number, z: number, y0: number, y1: number, r: number, color: number, code = 0, n = 12) { this.draw.cyl(x, z, y0, y1, r, r, n, color, code); return this.post(x, z, r, y0, y1); }

  /** Group placed in the world, holding everything drawn so far plus `extra`, which is in the local frame too. */
  group(...extra: THREE.Object3D[]) {
    const g = new THREE.Group();
    if (this.draw.v) g.add(solid(this.draw));
    if (this.thin.v) g.add(solid(this.thin, true));
    if (extra.length) g.add(...extra);
    g.position.set(this.x, this.y, this.z);
    g.rotation.y = this.a;
    return g;
  }

  /** Everything a Site needs. */
  built(o: Omit<Built, 'root'> & { extra?: THREE.Object3D[] } = {}): Built { const { extra = [], ...rest } = o; return { root: this.group(...extra), solids: this.solids, floors: this.floors, ...rest }; }
}
