import type { Game } from '../../game/game';
import { U } from '../../render/materials';
import { raise } from '../../render/species';
import { P } from '../../world/build/props';
import { C, isWater } from '../../world/classes';
import { inRing, topAt, type Prism } from '../../world/collision';
import { STYLE } from '../../world/palette';
import type { Chunk } from '../../world/world';
import type { StreetLife } from '../street/life';
import { Carts } from './carts';
import { dice, type Lie } from './moves';
import { Turf } from './turf';
import { at, FRAMES, S_WALL } from '../wrigley/plan';
import { PENS } from '../zoo/pens';

export interface Spot { x: number; y: number; z: number; /** Way to face, where it matters. */ yaw?: number; /** Nothing under its tail: a lamp, a wire, a twig. */ slim?: boolean }
export interface Tree extends Spot { /** Radius of the crown and height. */ r: number; h: number; /** Where the crown begins, as a share of the height. */ low: number; /** Its species, and how far the crown is lifted: render/species.ts. */ kind: number; lift: number }
/** Something small that stands on the ground and that the player walks through, but no bird should. */
interface Thing { x: number; z: number; r: number }

/** What the poles of the alleys tell (world/build/alleys.ts): the wires that begin in the square round a point, with their ends, how far they hang through, and how thick they are. */
interface Wire { a: [number, number, number]; b: [number, number, number]; sag: number; r: number }
interface Lines { near(x: number, z: number): Iterable<Wire> }

const CELL = 16, N = 16;
/** Everything in a chunk that has to be found by place: trees and street furniture by squares of 16 m, points along the raised
 *  tracks of the L, and the height of the rails by squares of 4 m. */
interface Sorted { trees: Tree[][]; things: Thing[][]; rail: Spot[]; over: Float32Array | null }

interface Fence { ring: Float32Array; box: [number, number, number, number] }
const fence = (r: readonly (readonly [number, number])[]): Fence => { const X = r.map((q) => q[0]), Z = r.map((q) => q[1]); return { ring: new Float32Array(r.flat()), box: [Math.min(...X) - 1, Math.max(...X) + 1, Math.min(...Z) - 1, Math.max(...Z) + 1] }; };
/** Where no animal of the city goes: the enclosures of the zoo, which have their own, the ballpark, which has a game on, and the driving
 *  range and the mini golf course at Diversey, where a goose would stand in the way of the ball. */
const SHUT: Fence[] = [
  ...Object.values(PENS).map((p) => fence(p.ring)), fence([...Array.from({ length: FRAMES + 1 }, (_, k) => at(k, S_WALL + 1)), [-365, -3064], [-365, -3223], [-545.5, -3223]]),
  fence([[1209, -1562], [1174, -1627], [1164, -1700], [1166, -1783], [1263, -1802], [1316, -1680], [1302, -1640], [1318, -1600], [1305, -1586], [1268, -1569]]),
  fence([[1243, -1536], [1250, -1524], [1275, -1520], [1310, -1542], [1312, -1562], [1285, -1566], [1258, -1556], [1243, -1546]]),
];

/** A place where something goes on that no pigeon should walk through, for as long as it does: x, z and how far around. Whoever sets it takes it away again. */
export const HUSHED: { at: [x: number, z: number, r: number] | null } = { at: null };

/** How far the walls of flat roofs rise above the roof as they are drawn: the same numbers as in world/build/facades.ts. */
const PARAPET: Record<number, number> = {
  [STYLE.BRICK]: 0.5, [STYLE.GREYSTONE]: 0.55, [STYLE.COURTYARD]: 0.55, [STYLE.STORE]: 0.7, [STYLE.MODERN]: 0.45, [STYLE.INDUSTRIAL]: 0.5,
  [STYLE.BIGBOX]: 0.6, [STYLE.CIVIC]: 0.6, [STYLE.TOWER_OLD]: 1, [STYLE.TOWER_CONCRETE]: 1, [STYLE.TOWER_GLASS]: 1, [STYLE.DECK]: 1, [STYLE.CHURCH]: 0.3,
};

export const SOFT = new Set<number>([C.LAWN, C.GRASS, C.MEADOW, C.PITCH, C.FLOWERS]), HARD = new Set<number>([C.SIDEWALK, C.PLAZA, C.PATH, C.PAVED, C.ALLEY, C.BRICKS]);

/** What animals want to know about the city: where there is room, water, a tree to climb, open sky. */
export class Land {
  private sorted = new WeakMap<Chunk, Sorted>();
  /** The street module hangs itself on the game. Without it there is no traffic and nobody on the sidewalks. */
  constructor(readonly g: Game & { street?: StreetLife }) {}
  /** Rows of wheeled carts in the alleys. */
  readonly carts = new Carts(this, dice);

  private sort(c: Chunk): Sorted {
    let s = this.sorted.get(c);
    if (s) return s;
    this.sorted.set(c, (s = { trees: Array.from({ length: N * N }, () => []), things: Array.from({ length: N * N }, () => []), rail: [], over: null }));
    const T = c.trees, W = this.g.world, key = W.key(c.i, c.j), lifts = W.grove?.lifts(key), kinds = W.grove?.kinds(key), size = N * CELL, q = size / 65535, at = (x: number, z: number) => Math.min(N - 1, Math.max(0, Math.floor((z - c.z0) / CELL))) * N + Math.min(N - 1, Math.max(0, Math.floor((x - c.x0) / CELL)));
    for (let o = 0; o < T.length; o += 16) { const x = T[o + 12] + c.x0, z = T[o + 14] + c.z0; s.trees[at(x, z)].push({ x, y: T[o + 13], z, r: Math.hypot(T[o], T[o + 2]), h: T[o + 5], low: raise(0.25, lifts?.[o / 16] ?? 0), kind: kinds?.[o / 16] ?? 1, lift: lifts?.[o / 16] ?? 0 }); }
    const { px, py, pt, pv } = c.raw;
    if (px) for (let i = 0; i < px.length; i++) {
      const r = pt[i] === P.BENCH ? 0.95 : pt[i] === P.DIVVY ? 0.45 * Math.max(6, Math.min(16, pv[i])) + 0.6 : pt[i] === P.BUS ? (pv[i] ? 4.2 : 0.15) : pt[i] === P.BIKERACK ? 0.5 : pt[i] === P.COLUMN || pt[i] === P.PIER ? 0.6 : 0.4, x = c.x0 + px[i] * q, z = c.z0 + py[i] * q;
      s.things[at(x, z)].push({ x, z, r });
    }
    const { t0, txy, tz, tf } = c.raw;
    if (t0) for (let l = 0; l + 1 < t0.length; l++) for (let i = t0[l]; i + 1 < t0[l + 1]; i++) {
      if (!(tf[i] & 1)) continue;
      const ax = size / 2 + txy[i * 2] * 0.01, az = size / 2 + txy[i * 2 + 1] * 0.01, bx = size / 2 + txy[i * 2 + 2] * 0.01, bz = size / 2 + txy[i * 2 + 3] * 0.01, n = Math.ceil(Math.hypot(bx - ax, bz - az) / 3);
      for (let k = 0; k < n; k++) {
        const u = ax + ((bx - ax) * k) / n, v = az + ((bz - az) * k) / n, y = (tz[i] + ((tz[i + 1] - tz[i]) * k) / n) * 0.01;
        if (u >= 0 && v >= 0 && u < size && v < size) s.rail.push({ x: c.x0 + u, y, z: c.z0 + v });
        s.over ??= new Float32Array(4096).fill(-1e9);
        for (const du of [-2.4, 0, 2.4]) for (const dv of [-2.4, 0, 2.4]) { const a = Math.floor((u + du) / 4), b = Math.floor((v + dv) / 4); if (a >= 0 && b >= 0 && a < 64 && b < 64) s.over[b * 64 + a] = Math.max(s.over[b * 64 + a], y); }
      }
    }
    return s;
  }
  private around<K extends 'trees' | 'things'>(what: K, x: number, z: number, r: number, f: (t: Sorted[K][number][number]) => void) {
    for (let i = Math.floor((x - r) / CELL); i <= Math.floor((x + r) / CELL); i++) for (let j = Math.floor((z - r) / CELL); j <= Math.floor((z + r) / CELL); j++) {
      const cx = (i + 0.5) * CELL, cz = (j + 0.5) * CELL, c = this.g.world.chunkAt(cx, cz);
      if (!c) continue;
      for (const t of this.sort(c)[what][Math.floor((cz - c.z0) / CELL) * N + Math.floor((cx - c.x0) / CELL)]) f(t as Sorted[K][number][number]);
    }
  }
  /** Trees within r metres. */
  /** What a dog reads on its way: a tree at the street, a hydrant, the foot of a lamp. */
  posts(x: number, z: number, r: number): { x: number; z: number }[] { const out: { x: number; z: number }[] = [], near = (t: { x: number; z: number }) => { if ((t.x - x) ** 2 + (t.z - z) ** 2 < r * r) out.push(t); }; this.around('trees', x, z, r, near); this.around('things', x, z, r, (t) => { if ((t as Thing).r < 0.6) near(t); }); return out; }
  trees(x: number, z: number, r: number): Tree[] { const out: Tree[] = []; this.around('trees', x, z, r, (t) => { if ((t.x - x) ** 2 + (t.z - z) ** 2 < r * r) out.push(t as Tree); }); return out; }

  cls(x: number, z: number) { return this.g.world.classAt(x, z); }
  private turf = new WeakMap<Chunk, Turf>();
  /** Goes up whenever more of the ground is known the way it is drawn. */
  age = 0;
  /** Get to know the ground around a point the way it is drawn, up to n triangles at a time, and never too many beyond the chunk right here. */
  survey(x: number, z: number, n: number) {
    for (const [a, b] of [[0, 0], [45, 0], [-45, 0], [0, 45], [0, -45]]) {
      const c = this.g.world.chunkAt(x + a, z + b);
      if (!c) continue;
      let t = this.turf.get(c);
      if (!t) this.turf.set(c, (t = new Turf(c)));
      if (t.done) continue;
      if (t.read(a || b ? Math.min(n, 3000) : n)) this.age++;
      return;
    }
  }
  /** Height of the bare ground, or of the water. Snow counts: what is small stands on it. */
  private bare(x: number, z: number) { const W = this.g.world, s = W.surface(x, z), c = s.water ? undefined : W.chunkAt(x, z), t = c && this.turf.get(c); return (t?.done ? t.y(x - c!.x0, z - c!.z0, s.y) : s.y) + (s.water ? 0 : W.snow(x, z)); }
  /** Height to stand at near `y`: a deck or a floor counts if it is no more than a hop away. */
  ground(x: number, z: number, y?: number) {
    const h = this.bare(x, z), f = y === undefined ? null : this.g.world.floor(x, z, y + 0.3);
    return f && f.kind !== 'ground' && f.kind !== 'water' ? Math.max(h, f.y) : h;
  }
  /** Height and slope of the ground under an animal that stands at about y. Looked up only when it has moved. Kerbs, steps and decks count as level. */
  foot(q: { x: number; z: number; lie: Lie }, y: number) {
    const o = q.lie, { x, z } = q, d = 0.3, news = o.age !== this.age;
    if (!news && Math.abs(x - o.x) + Math.abs(z - o.z) < 0.02) return o.y;
    o.x = x; o.z = z; o.age = this.age; o.y = this.ground(x, z, y);
    if (!news && Math.abs(x - o.u) + Math.abs(z - o.v) < 0.15) return o.y;
    o.u = x; o.v = z; o.e = o.s = 0;
    const h = this.bare(x, z);
    if (Math.abs(h - o.y) > 0.03) return o.y;
    const a = this.bare(x + d, z) - h, b = h - this.bare(x - d, z), c = this.bare(x, z + d) - h, e = h - this.bare(x, z - d);
    if (Math.abs(a - b) < 0.05) o.e = (a + b) / (2 * d);
    if (Math.abs(c - e) < 0.05) o.s = (c + e) / (2 * d);
    return o.y;
  }
  /** Not inside an enclosure, the ballpark, or a building somebody made by hand. */
  wild(x: number, z: number) { const h = HUSHED.at; if (h && Math.hypot(x - h[0], z - h[1]) < h[2]) return false; for (const { ring, box: b } of SHUT) if (x > b[0] && x < b[1] && z > b[2] && z < b[3] && inRing(ring, x, z)) return false; return true; }
  /** Room for something of radius r on the ground, on one of the wanted surfaces. */
  free(x: number, z: number, r: number, on: Set<number> | null = null): boolean {
    const { g } = this, W = g.world, k = W.classAt(x, z);
    if (on ? !on.has(k) : k === C.BUILDING || k === C.NONE || isWater(k)) return false;
    if (!W.inPlay(x, z) || !this.wild(x, z)) return false;
    const y = W.surface(x, z).y, p = W.collision.resolve(x, z, y, y + 0.7, r, 0.05);
    if (p.hx || p.hz || W.slab(x, z, y + 0.05, y + 0.9) || g.rooms.at(x, y + 0.5, z)) return false;
    let ok = true;
    this.around('things', x, z, 7 + r, (t) => { if ((t.x - x) ** 2 + (t.z - z) ** 2 < (t.r + r) ** 2) ok = false; });
    if (ok) this.around('trees', x, z, 0.8 + r, (t) => { const q = t as Tree, w = q.r * 0.055 + Math.min(0.3, r * 0.6); if ((q.x - x) ** 2 + (q.z - z) ** 2 < w * w) ok = false; }); // nor in a trunk
    if (ok) for (const l of g.locals.list) if (Math.abs(l.x - x) < 0.6 + r && Math.abs(l.z - z) < 0.6 + r) return false;
    return ok;
  }
  /** No house within r metres? */
  open(x: number, z: number, r: number) { for (const p of this.g.world.collision.near(x, z, r, near)) if (p.style >= 0 && touches(p, x, z, r)) return false; return true; }
  /** Can one walk straight from a to b? Not up or down a ledge either. The steps are short enough not to miss a fence. */
  clear(ax: number, az: number, bx: number, bz: number, r: number, on: Set<number> | null = null) {
    const W = this.g.world, n = Math.ceil(Math.hypot(bx - ax, bz - az) / Math.min(0.25, r * 2));
    for (let i = 1, y = W.surface(ax, az).y; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n, z = az + ((bz - az) * i) / n, h = W.surface(x, z).y;
      if (Math.abs(h - y) > 0.2 || !this.free(x, z, r, on)) return false;
      y = h;
    }
    return true;
  }

  /** Up to n places close together where small animals can stand, no two nearer than `gap`. */
  patch(x: number, z: number, reach: number, n: number, gap: number, on: Set<number>, rnd: () => number): Spot[] {
    const out: Spot[] = [], y0 = this.ground(x, z);
    for (let i = 0; i < n * 5 && out.length < n; i++) {
      const a = rnd() * Math.PI * 2, d = reach * Math.sqrt(rnd()), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
      if (out.some((s) => (s.x - px) ** 2 + (s.z - pz) ** 2 < gap * gap) || !this.free(px, pz, 0.16, on)) continue;
      const y = this.ground(px, pz);
      if (Math.abs(y - y0) < 0.12 * reach + 0.25) out.push({ x: px, y, z: pz });
    }
    return out;
  }

  /** The same on the water. */
  pool(x: number, z: number, reach: number, n: number, gap: number, rnd: () => number): Spot[] {
    const out: Spot[] = [];
    for (let i = 0; i < n * 5 && out.length < n; i++) { const a = rnd() * Math.PI * 2, d = reach * Math.sqrt(rnd()), px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (!out.some((s) => (s.x - px) ** 2 + (s.z - pz) ** 2 < gap * gap) && this.wet(px, pz, 0.9)) out.push({ x: px, y: this.g.world.surface(px, pz).y, z: pz }); }
    return out;
  }

  /** Open water of some depth all around? */
  wet(x: number, z: number, r: number) {
    const W = this.g.world;
    for (let i = 0; i < 7; i++) { const a = i * 1.0472, d = i < 6 ? r : 0, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (!isWater(W.classAt(px, pz)) || W.slab(px, pz, W.surface(px, pz).y - 0.3, W.surface(px, pz).y + 1)) return false; }
    if (!W.inPlay(x, z) || !this.wild(x, z)) return false;
    const y = W.surface(x, z).y, p = W.collision.resolve(x, z, y - 0.2, y + 0.5, Math.min(r, 0.5), 0);
    return !p.hx && !p.hz;
  }
  swim(ax: number, az: number, bx: number, bz: number, r: number) { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.9); for (let i = 1; i <= n; i++) if (!this.wet(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n, r)) return false; return true; }

  /** Is there air to fly through, r metres clear of walls and decks, and `leaf` metres clear of treetops? Less than nothing lets a wing brush the leaves. */
  sky(x: number, y: number, z: number, r = 0.7, leaf = 0.3) {
    const W = this.g.world, s = W.surface(x, z);
    if (y < s.y + 0.25) return false;
    for (const p of W.collision.near(x, z, r, near)) if (p.z0 < y + r && p.minX - r < x && p.maxX + r > x && p.minZ - r < z && p.maxZ + r > z && topAt(p, x, z) > y - r && touches(p, x, z, r)) return false;
    if (W.slab(x, z, y - r, y + r)) return false;
    // Where the L runs there may be a train at any moment.
    const c = W.chunkAt(x, z), over = c && this.sort(c).over;
    if (over) { const h = over[Math.floor((z - c.z0) / 4) * 64 + Math.floor((x - c.x0) / 4)]; if (y > h - 1.4 - r && y < h + 4.4 + r) return false; }
    let ok = true;
    // A crown is an egg from a quarter of the height, or where the city has cut it, to the top.
    if (y < s.y + 32) this.around('trees', x, z, 8, (t) => { const q = t as Tree, a = q.r * 0.95 + leaf, b = q.h * (1.01 - q.low) / 2 + leaf; if (a > 0 && b > 0 && ((q.x - x) ** 2 + (q.z - z) ** 2) / (a * a) + ((y - q.y - q.h * (1.01 + q.low) / 2) / b) ** 2 < 1) ok = false; });
    return ok;
  }
  /** Is a small bird at this point in the middle of something solid? */
  solid(x: number, y: number, z: number) { const W = this.g.world; return W.collision.blocked(x, z, y - 0.05, y + 0.3) || W.slab(x, z, y - 0.1, y + 0.3); }

  /** Does the sun get here, past buildings and tracks? */
  sunny(x: number, y: number, z: number) {
    const L = U.uSunDir.value, W = this.g.world;
    if (L.y < 0.08) return false;
    for (let d = 1.5; d < 70; d += d < 12 ? 2 : 5) { const px = x + L.x * d, py = y + 0.3 + L.y * d, pz = z + L.z * d; if (W.collision.blocked(px, pz, py, py + 0.2) || W.slab(px, pz, py - 0.2, py + 0.2)) return false; }
    return true;
  }

  /** Nobody would see something appear or vanish here: behind the player's back, behind a wall, or too far off for its size. */
  unseen(x: number, y: number, z: number, size: number) {
    const cam = this.g.stage.camera, p = cam.position, dx = x - p.x, dy = y - p.y, dz = z - p.z, d = Math.hypot(dx, dy, dz);
    if (d > size * 260) return true;
    const fx = -Math.sin(cam.rotation.y), fz = -Math.cos(cam.rotation.y), flat = Math.hypot(dx, dz) || 1, wide = Math.atan(Math.tan((cam.fov * Math.PI) / 360) * cam.aspect) + 0.25;
    if (flat > 4 && Math.abs(cam.rotation.x) < 0.9 && (dx * fx + dz * fz) / flat < Math.cos(Math.min(2.4, wide))) return true;
    return !this.sees(p.x, p.y, p.z, x, y, z);
  }
  /** Is there a line of sight between two points, past buildings? */
  sees(ax: number, ay: number, az: number, bx: number, by: number, bz: number) { const K = this.g.world.collision, d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 1.6); for (let i = 1; i < n; i++) { const f = i / n, y = ay + (by - ay) * f; if (K.blocked(ax + (bx - ax) * f, az + (bz - az) * f, y - 0.05, y + 0.05)) return false; } return true; }

  /** Heads of street lamps within r metres, where a bird can sit. */
  lamps(x: number, z: number, r: number): Spot[] {
    const out: Spot[] = [], W = this.g.world, S = W.man.chunk;
    for (let i = Math.floor((x - r - W.man.x0) / S); i <= Math.floor((x + r - W.man.x0) / S); i++) for (let j = Math.floor((z - r - W.man.z0) / S); j <= Math.floor((z + r - W.man.z0) / S); j++) {
      const c = W.chunkAt(W.man.x0 + (i + 0.5) * S, W.man.z0 + (j + 0.5) * S), R = c?.raw;
      if (!c || !R!.px) continue;
      for (let k = 0; k < R!.px.length; k++) {
        if (R!.pt[k] !== P.LAMP) continue;
        const u = (R!.px[k] * S) / 65535, v = (R!.py[k] * S) / 65535, a = (R!.pa[k] / 256) * Math.PI * 2, tall = R!.pv[k], arm = (tall ? 2.4 : 1.6) + 0.12, px = c.x0 + u + Math.cos(a) * arm, pz = c.z0 + v - Math.sin(a) * arm;
        if ((px - x) ** 2 + (pz - z) ** 2 < r * r) out.push({ x: px, y: c.H.at(u, v) + 0.12 + (tall ? 9.2 : 7.4) + 0.065, z: pz, yaw: a - Math.PI / 2, slim: true });
      }
    }
    return out;
  }

  /** A few of the thick wires between the poles of the alleys that pass near a point: each a list of places from one end to the other, half a metre apart. None until the poles are known. */
  wires(x: number, z: number, r: number, rnd: () => number = Math.random): Spot[][] {
    const L = (this.g.world as { lines?: Lines | null }).lines, found = new Set<Wire>(); if (!L) return [];
    for (const [u, v] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) for (const w of L.near(x + u, z + v)) {
      if (w.r < 0.015 || found.has(w)) continue; const ex = w.b[0] - w.a[0], ez = w.b[2] - w.a[2], t = Math.max(0, Math.min(1, ((x - w.a[0]) * ex + (z - w.a[2]) * ez) / (ex * ex + ez * ez || 1))); if (Math.hypot(w.a[0] + ex * t - x, w.a[2] + ez * t - z) < r) found.add(w);
    }
    const l = [...found], out: Spot[][] = [], { x0, z0, chunk: S } = this.g.world.man;
    while (l.length && out.length < 3) { const [w] = l.splice(Math.floor(rnd() * l.length), 1), { a, b } = w, n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.5), yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]); if (n < 8) continue;
      // It is drawn in a few straight pieces, each chunk for itself, and feet belong on those.
      const cut = [0, 1], long = n * 0.5, knots: number[] = []; for (const [p, q, o] of [[a[0], b[0], x0], [a[2], b[2], z0]]) for (let e = Math.ceil((Math.min(p, q) - o) / S) * S + o; e < Math.max(p, q); e += S) cut.push((e - p) / (q - p)); cut.sort((p, q) => p - q);
      for (let i = 1; i < cut.length; i++) { const m = (cut[i] - cut[i - 1]) * long > 24 ? 4 : 2; for (let k = 0; k < m; k++) knots.push(cut[i - 1] + ((cut[i] - cut[i - 1]) * k) / m); } knots.push(1);
      const low = (t: number) => 4 * w.sag * t * (1 - t), hang = (t: number) => { let i = 1; while (i < knots.length - 1 && knots[i] < t) i++; const p = knots[i - 1], q = knots[i], k = (t - p) / (q - p || 1); return low(p) + (low(q) - low(p)) * k; };
      out.push(Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t - hang(t) + w.r, z: a[2] + (b[2] - a[2]) * t, yaw }; }));
    }
    return out;
  }
  /** Up to n places in a row on one wire, not all of them side by side, facing one way or the other. */
  row(x: number, z: number, r: number, n: number, gap: number, rnd: () => number): Spot[] {
    const W = this.wires(x, z, r, rnd).filter((w) => w.length > 6); if (!W.length) return [];
    const w = W[Math.floor(rnd() * W.length)], step = Math.hypot(w[1].x - w[0].x, w[1].z - w[0].z) || 0.1, out: Spot[] = [], long = w.length * step, need = n * gap * 1.7, from = 0.6 + rnd() * Math.max(0, long - 1.2 - need), most = rnd();
    for (let d = from; d < long - 0.6 && out.length < n; d += gap * (rnd() < 0.75 ? 1 + 0.4 * rnd() : 2.5 + 3 * rnd())) { const i = Math.min(w.length - 2, Math.floor(d / step)), k = Math.min(1, d / step - i), p = w[i], e = w[i + 1], q = { x: p.x + (e.x - p.x) * k, y: p.y + (e.y - p.y) * k, z: p.z + (e.z - p.z) * k }; if (this.wild(q.x, q.z) && this.sky(q.x, q.y + 0.35, q.z, 0.2, 0.2)) out.push({ ...q, yaw: p.yaw! + (rnd() < most ? 0 : Math.PI), slim: true }); }
    return out;
  }
  /** Tops of the walls of flat roofs that look down on a point: places in a row, `gap` apart, facing out. */
  ledge(x: number, z: number, r: number, n: number, gap: number, rnd: () => number): Spot[] {
    const W = this.g.world, y0 = W.surface(x, z).y, best: { d: number; s: Spot[] }[] = [];
    for (const p of W.collision.near(x, z, r, [])) {
      const h = p.z1 - y0;
      if (p.style < 0 || p.roof || h < 4.5 || h > 19) continue;
      const R = p.rings[0];
      for (let i = 0, j = R.length - 2; i < R.length; j = i, i += 2) {
        const ax = R[j], az = R[j + 1], ex = R[i] - ax, ez = R[i + 1] - az, l = Math.hypot(ex, ez);
        if (l < 3.2) continue;
        const ux = ex / l, uz = ez / l, t0 = Math.min(l - 0.4, Math.max(0.4, (x - ax) * ux + (z - az) * uz)), qx = ax + ux * t0, qz = az + uz * t0, d = Math.hypot(qx - x, qz - z);
        if (d > r) continue;
        // Outward is the side with no roof on it.
        let nx = -uz, nz = ux;
        const mx = ax + ex / 2, mz = az + ez / 2;
        if (topped(p, mx + nx * 0.3, mz + nz * 0.3)) { nx = -nx; nz = -nz; }
        if (!topped(p, mx - nx * 0.3, mz - nz * 0.3) || W.collision.blocked(mx + nx * 0.6, mz + nz * 0.6, p.z1 - 0.5, p.z1 + 0.5) || (x - mx) * nx + (z - mz) * nz < 0) continue;
        const s: Spot[] = [], yaw = Math.atan2(-nx, -nz);
        for (let k = 0, t = Math.min(Math.max(0.4, t0 - (n * gap) / 2), Math.max(0.4, l - 0.4 - n * gap)); k < n && t < l - 0.3; k++, t += gap * (0.75 + 0.7 * rnd())) {
          // On the top of the wall, not on the roof behind it, with room for a tail, and not in the leaves of a street tree.
          const px = ax + ux * t + nx * 0.05, pz = az + uz * t + nz * 0.05, top = p.z1 + (PARAPET[p.style] ?? 0) + 0.03;
          if (Math.abs(W.floor(px - nx * 0.3, pz - nz * 0.3, p.z1 + 0.4).y - p.z1) < 0.06 && !W.collision.blocked(px, pz, top + 0.02, top + 0.3) && !W.collision.blocked(px - nx * 0.25, pz - nz * 0.25, top + 0.02, top + 0.3) && !W.collision.blocked(px + nx * 0.6, pz + nz * 0.6, top - 1, top + 0.5) && this.wild(px, pz) && this.sky(px + nx * 0.6, top + 0.3, pz + nz * 0.6, 0.2, 0.4)) s.push({ x: px, y: top, z: pz, yaw });
        }
        if (s.length > 2) best.push({ d, s });
      }
    }
    return best.length ? best.sort((a, b) => a.d - b.d)[Math.floor(rnd() * Math.min(3, best.length))].s : [];
  }

  /** Points along the raised tracks of the L within a square. */
  tracks(x0: number, z0: number, size: number): Spot[] { const c = this.g.world.chunkAt(x0 + size / 2, z0 + size / 2); return c ? this.sort(c).rail.filter((p) => p.x >= x0 && p.z >= z0 && p.x < x0 + size && p.z < z0 + size) : []; }
  /** Height of the roofs within r metres, not counting those above `max`. */
  roofs(x: number, z: number, r: number, max: number) { let y = -1e9; for (const p of this.g.world.collision.near(x, z, r, near)) if (p.z1 < max && p.z1 > y) y = p.z1; return y; }
}
const near: Prism[] = [];
const topped = (p: Prism, x: number, z: number) => inRing(p.rings[0], x, z);
/** Is a point inside a prism's outline, or closer to it than r? */
function touches(p: Prism, x: number, z: number, r: number) {
  if (inRing(p.rings[0], x, z)) return !p.rings.slice(1).some((h) => inRing(h, x, z));
  for (const R of p.rings) for (let i = 0, j = R.length - 2; i < R.length; j = i, i += 2) {
    const ex = R[i] - R[j], ez = R[i + 1] - R[j + 1], t = Math.max(0, Math.min(1, ((x - R[j]) * ex + (z - R[j + 1]) * ez) / (ex * ex + ez * ez || 1)));
    if ((x - R[j] - ex * t) ** 2 + (z - R[j + 1] - ez * t) ** 2 < r * r) return true;
  }
  return false;
}
