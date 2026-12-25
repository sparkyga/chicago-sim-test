import { get } from '../../core/get';
import { RIM, type Hoop } from './ball';
import { on, PARKS } from './parks';

/** Kinds of court, as written by pipeline/build_courts.py. */
export const FULL = 0, HALF = 1, TENNIS = 2, PICKLE = 3;
export const CHAIN = 1, LIT = 2, ROOF = 4, PRIVATE = 8, CROSS = 16, ASPHALT = 32;

interface Raw { k: number; x: number; z: number; a: number; l: number; w: number; m: [number, number, number, number]; n: [number, number]; h: number[]; g: number; f: number; s: 1 | -1 }
interface RawGroup { x: number; z: number; r: number; masts: [number, number][] }

/** One court. Its own frame has u along it and v to the right of that, both from the middle. */
export class Court {
  readonly kind: number; readonly x: number; readonly z: number; readonly a: number; readonly l: number; readonly w: number; readonly m: Raw['m']; flags: number; readonly side: 1 | -1; readonly group: number;
  readonly hoops: Hoop[] = [];
  readonly nu: number; readonly nv: number;
  private readonly h: number[];
  private readonly c: number; private readonly s: number;

  constructor(r: Raw, readonly id: number) {
    this.kind = r.k; this.x = r.x; this.z = r.z; this.a = r.a; this.l = r.l; this.w = r.w; this.m = r.m; this.flags = r.f; this.side = r.s; this.group = r.g;
    [this.nu, this.nv] = r.n;
    this.h = r.h.map((v) => v * 0.01);
    this.c = Math.cos(r.a); this.s = Math.sin(r.a);
    if (r.k > HALF) return;
    // Baskets hang 1.6 m in from the end line. The post stands behind it, as far as there is paving.
    const put = (u: number, v: number, du: number, dv: number, back: number) => { const [x, z] = this.world(u, v); this.hoops.push({ x, z, y: this.y(u, v) + RIM, dx: du * this.c + dv * this.s, dz: -du * this.s + dv * this.c, back }); };
    const reach = (m: number) => 1.6 + Math.max(-0.1, Math.min(0.75, m - 0.14));
    put(this.l - 1.6, 0, -1, 0, reach(r.m[0]));
    if (r.k === FULL) put(1.6 - this.l, 0, 1, 0, reach(r.m[1]));
    if (r.f & CROSS) { put(0, this.w - 1.2, 0, -1, 1.2 + Math.max(-0.1, Math.min(0.75, r.m[2] - 0.14))); put(0, 1.2 - this.w, 0, 1, 1.2 + Math.max(-0.1, Math.min(0.75, r.m[3] - 0.14))); }
  }

  /** Ends of the paving: u from, to, v from, to. */
  get ends(): [number, number, number, number] { return [-this.l - this.m[1], this.l + this.m[0], -this.w - this.m[3], this.w + this.m[2]]; }
  world(u: number, v: number): [number, number] { return [this.x + u * this.c + v * this.s, this.z - u * this.s + v * this.c]; }
  local(x: number, z: number): [number, number] { const dx = x - this.x, dz = z - this.z; return [dx * this.c - dz * this.s, dx * this.s + dz * this.c]; }
  /** Turn a direction of the court into the world. */
  dir(u: number, v: number): [number, number] { return [u * this.c + v * this.s, -u * this.s + v * this.c]; }
  /** Metres outside the paving, 0 on it. */
  off(x: number, z: number) { const [u, v] = this.local(x, z), [a, b, c, d] = this.ends; return Math.hypot(Math.max(a - u, 0, u - b), Math.max(c - v, 0, v - d)); }
  /** Yaw, as the player uses it, of someone looking along u (or against it). */
  yaw(face = 1) { return this.a - Math.PI / 2 + (face < 0 ? Math.PI : 0); }

  node(i: number, j: number) { return this.h[i * (this.nv + 1) + j]; }
  /** Height of the paving in the world. Two triangles per cell, cut from its low corner to its high one. */
  y(u: number, v: number) {
    const [a, b, c, d] = this.ends, p = Math.max(0, Math.min(this.nu - 1e-6, ((u - a) / (b - a)) * this.nu)), q = Math.max(0, Math.min(this.nv - 1e-6, ((v - c) / (d - c)) * this.nv)), i = p | 0, j = q | 0, f = p - i, g = q - j;
    return f > g ? this.node(i, j) * (1 - f) + this.node(i + 1, j) * (f - g) + this.node(i + 1, j + 1) * g : this.node(i, j) * (1 - g) + this.node(i, j + 1) * (g - f) + this.node(i + 1, j + 1) * f;
  }
  at(x: number, z: number) { return this.y(...this.local(x, z)); }
  /** Half the width of the key, and is a place inside it? There no snow lies, as in the shader of the paving. */
  get key() { return this.w > 7 ? 2.44 : 1.83; }
  swept(x: number, z: number) { const [u, v] = this.local(x, z), a = this.kind === HALF ? u : Math.abs(u); return a > this.l - 5.79 && a < this.l && Math.abs(v) < this.key; }
}

/** How far from the ring the long arc is painted, as in the shader of the paving. Narrow courts have none. */
export const arcAt = (c: Court) => { const r = Math.min(c.l > 13 ? 6.75 : 6.02, c.w - 0.5); return r > (c.w > 7 ? 2.84 : 2.23) ? r : Infinity; };

export interface Group { id: number; x: number; z: number; r: number; masts: [number, number][]; courts: Court[] }

/** Courts the map still has and the city has not any more, by number of the group: the schoolyard of Alcott is turf and paving since 2021. */
const GONE = new Set([28]);
let groups: Group[] | null = null;
const asked = get(`${import.meta.env.BASE_URL}data/courts.json`).then((r) => (r.ok ? (r.json() as Promise<{ courts: Raw[]; groups: RawGroup[] }>) : null)).then((j) => {
  if (!j) return;
  const all = j.courts.map((c, i) => new Court(c, i));
  groups = j.groups.map((g, id) => ({ id, ...g, courts: GONE.has(id) ? [] : all.filter((c) => c.group === id) }));
  // What the map does not know: rings that hang lower, and light where people play at night.
  for (const p of PARKS) {
    const g = groups[p.id], c = g?.courts[p.court];
    if (!c) continue;
    if (p.low) for (const h of c.hoops) h.y += p.low - RIM;
    if (p.masts) { g.masts.push(...p.masts.map(([u, v]) => c.world(...on(p, u, v)))); for (const q of g.courts) q.flags |= LIT; }
  }
}).catch(() => { /* no courts then */ });

/** Hand over the courts: at once if the file is here already, which it is by the time the map has loaded. */
export function withCourts(f: (g: Group[]) => void) { if (groups) f(groups); else void asked.then(() => { if (groups) f(groups); }); }
