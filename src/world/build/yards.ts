import type { Pack } from '../format';
import { C, isWater } from '../classes';
import { STOOP, inRing } from '../collision';
import { STYLE } from '../palette';
import type { Clearing } from '../worker';
import type { Clear } from './drift';
import type { Laid } from './ground';
import type { Paths } from './leads';
import { FENCE, draw, type Fence } from './fences';
import type { Instances } from './plants';
import { insideAny } from './plan';
import { COURT, GATE, across, courtGarden, courtsOf, depthOf, pillars, placeIn, type Court } from './court';
import { paintOf } from './look';
import { HERB as P, K, Plot, dice, type PlotGeo } from './plot';
import type { Posts } from './props';
import { Stops } from './stops';
import { S as Q } from './sprigs';

/** What people make of the bit of ground around their house. All by rule, from the depth of the yard, the kind of house and the neighborhood.
 *  Nothing stands on a walk, in front of a door, against a trunk or in a place somebody made by hand. */
export interface YardGeo {
  geo: PlotGeo | null;
  /** Fences one cannot walk through: two ends, bottom, top. */
  segs: number[];
  /** Front walks, which are shoveled. */
  walks: Clear[];
  /** Beds of dark soil: middle, turn, half length, half width. */
  beds: number[];
  /** Small plants for sprigs.ts. */
  sown: number[];
}

/** A set of classes that can be asked a million times. -1, beyond the border, is in none. */
class Kinds { private t = new Uint8Array(257); constructor(list: number[]) { for (const c of list) this.t[c + 1] = 1; } has(c: number) { return this.t[c + 1] === 1; } }
const SOFT = new Kinds([C.LAWN, C.GRASS, C.MEADOW, C.FLOWERS, C.DIRT]), WALK = new Kinds([C.SIDEWALK, C.PLAZA, C.PAVED, C.PATH, C.CURB]);
const PATHS = new Kinds([C.PATH, C.TRAIL, C.STEPS]);
/** Nobody's yard: no fence stands on it. */
const PUBLIC = new Kinds([C.STREET, C.ALLEY, C.SERVICE, C.SIDEWALK, C.PATH, C.TRAIL, C.STEPS, C.CURB, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN]);
const KERB = new Kinds([C.STREET, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN, C.CURB, C.ALLEY]);
const HOMES = new Set<number>([STYLE.FRAME, STYLE.BRICK, STYLE.GREYSTONE, STYLE.COURTYARD, STYLE.MODERN]), LARGE = new Set<number>([STYLE.CIVIC, STYLE.CHURCH, STYLE.TOWER_OLD, STYLE.TOWER_CONCRETE, STYLE.TOWER_GLASS]);
/** Paper to work on for the fences, the same for every block, see cover.ts. */
const SCRATCH = { fence: new Int16Array(512 * 512), todo: new Int32Array(512 * 512), state: new Uint8Array(512 * 512), wall: new Uint8Array(512 * 512) };
type P2 = [number, number];
/** Sixteen directions. */
const IRON = 0x26282a, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const hash = (a: number, b: number) => { let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
/** How much money and care goes into the gardens of a neighborhood, 0 to 1. World metres. */
const CARE: [number, number, number, number][] = [[1850, 1500, 800, 0.95], [900, 150, 1500, 0.80], [600, -2300, 1100, 0.55], [-1100, -2700, 900, 0.50], [-1850, 200, 900, 0.55], [-2100, 1500, 700, 0.45], [-2300, -2300, 900, 0.40]];
/** The share of front gardens with a fence, by neighborhood, an estimate: middle, radius, share. World metres. */
const FENCED: [number, number, number, number][] = [[1000, 560, 600, 0.76], [1900, 1600, 700, 0.78], [250, 0, 800, 0.70], [-2400, 1100, 600, 0.76], [-2700, 2100, 600, 0.72], [-1100, 1900, 700, 0.62], [-2300, 400, 600, 0.68], [-300, -1500, 900, 0.62], [700, -2700, 800, 0.62], [-1150, -2600, 600, 0.54], [-400, -3100, 500, 0.56], [-2400, -2300, 700, 0.46], [-2300, -3400, 700, 0.40]];
const fencedAt = (x: number, z: number) => { let s = 0.55 * 0.05, n = 0.05; for (const [cx, cz, r, v] of FENCED) { const w = Math.exp(-(((x - cx) ** 2 + (z - cz) ** 2) / (r * r))); s += v * w; n += w; } return s / n; };
export const careAt = (x: number, z: number) => CARE.reduce((m, [cx, cz, r, v]) => Math.max(m, v * clamp(1.5 - Math.hypot(x - cx, z - cz) / r)), 0.22);

/** Gardens, hedges and single things of the map that touch a chunk, in chunk metres. See pipeline/build_green.py. */
export interface Greens { gardens: { kind: number; turn: number; id: number; ring: Float32Array; box: [number, number, number, number] }[]; hedges: [number, number][][]; things: [number, number, number][] }
export function greensOf(a: Record<string, ArrayLike<number>>, size: number, x0: number, z0: number): Greens {
  const G: Greens = { gardens: [], hedges: [], things: [] }, q = (v: number, o: number) => v / 8 - o;
  for (let i = 0; i < a.gk.length; i++) {
    const ring = new Float32Array((a.go[i + 1] - a.go[i]) * 2), box: [number, number, number, number] = [1e9, -1e9, 1e9, -1e9];
    for (let k = 0, c = a.go[i]; k < ring.length; k += 2, c++) { const x = (ring[k] = q(a.gxy[c * 2], x0)), z = (ring[k + 1] = q(a.gxy[c * 2 + 1], z0)); box[0] = Math.min(box[0], x); box[1] = Math.max(box[1], x); box[2] = Math.min(box[2], z); box[3] = Math.max(box[3], z); }
    if (box[0] < size && box[1] > 0 && box[2] < size && box[3] > 0) G.gardens.push({ kind: a.gk[i], turn: (a.ga[i] / 256) * Math.PI, id: i, ring, box });
  }
  for (let i = 0; i + 1 < a.ho.length; i++) { const L: [number, number][] = []; for (let c = a.ho[i]; c < a.ho[i + 1]; c++) L.push([q(a.hxy[c * 2], x0), q(a.hxy[c * 2 + 1], z0)]); if (L.some(([x, z]) => x > 0 && z > 0 && x < size && z < size)) G.hedges.push(L); }
  for (let i = 0; i < a.sk.length; i++) { const x = q(a.sxy[i * 2], x0), z = q(a.sxy[i * 2 + 1], z0); if (x > 0 && z > 0 && x < size && z < size) G.things.push([a.sk[i], x, z]); }
  return G;
}

/** One front or back yard: a frame with x out from the house and z to the right, and what is known about it. */
interface Lot { x: number; z: number; a: number; nx: number; nz: number; /** Sides, and how far the yard reaches in the middle. */ t0: number; t1: number; depth: number; rnd: () => number; care: number; style: number; seed: number }

/** Where a garden is planted, and where it is lawn or a way through. World metres. */
export function bloomy(x: number, z: number, kind: number) {
  const n = (m: number, s: number) => { const u = x / m + s, v = z / m - s, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, F = f * f * (3 - 2 * f), H = g * g * (3 - 2 * g); return (hash(i, j) * (1 - F) + hash(i + 1, j) * F) * (1 - H) + (hash(i, j + 1) * (1 - F) + hash(i + 1, j + 1) * F) * H; };
  return kind === 1 ? n(9, 3) * 0.7 + n(4, 8) * 0.3 > 0.50 : n(6, 5) > 0.30;
}

/** `plan`: the ground with the houses and their porches drawn in, see plan.ts. `exits`: x, z, angle and way out of every front door, see houseTrim.ts, `pads` and `feet`: porches, front and back. */
export function buildYards(p: Pack, plan: Uint8Array | null, size: number, L: Laid, trees: Instances, posts: Posts, steps: number[], exits: number[], pads: number[], feet: number[], paths: Paths, clear: Clearing[], greens: Greens | null, mapped: Fence[], made: (x: number, z: number) => boolean, x0: number, z0: number): YardGeo {
  const a = p.a, S = new Plot((x, z) => L.y(x, z), x0, z0), segs: number[] = [], walks: Clear[] = Array.from({ length: paths.length / 8 }, (_, i) => [0, 2, 4, 6].map((k): [number, number] => [paths[i * 8 + k], paths[i * 8 + k + 1]])), beds: number[] = [], none = { geo: null, segs, walks, beds, sown: [] };
  if (!plan) return none;
  const had = posts.slice(), cls = plan, mid = size / 2, { bp0, pr0, rv0, vxy, vf, bstyle, bseed, bflag } = a;
  const at = (x: number, z: number) => (x < 0 || z < 0 || x >= size || z >= size ? -1 : cls[((z * 2) | 0) * 512 + ((x * 2) | 0)]);
  const shut = insideAny(clear.map((c) => c.ring), size), planted = (x: number, z: number) => !!greens && greens.gardens.some((g) => x > g.box[0] && x < g.box[1] && z > g.box[2] && z < g.box[3] && inRing(g.ring, x, z));
  const trunks = new Map<number, number[]>();
  for (let i = 0; i < trees.n; i++) { const x = trees.m[i * 16 + 12], z = trees.m[i * 16 + 14], k = Math.floor(z / 4) * 64 + Math.floor(x / 4), c = trunks.get(k); if (c) c.push(x, z); else trunks.set(k, [x, z]); }
  const trunk = (x: number, z: number, r: number) => { for (let j = Math.floor((z - r) / 4); j <= Math.floor((z + r) / 4); j++) for (let i = Math.floor((x - r) / 4); i <= Math.floor((x + r) / 4); i++) { const c = trunks.get(j * 64 + i); if (c) for (let k = 0; k < c.length; k += 2) if ((c[k] - x) ** 2 + (c[k + 1] - z) ** 2 < r * r) return true; } return false; };

  const lanes = walks.map((w) => Float32Array.from(w.flat()));
  /** Every flight of steps: where the door is, which way it looks, how far the steps reach, how high its landing is. Then the doors that lie level with the ground. */
  const ways: number[][] = [];
  for (let k = 0; k < steps.length; k += STOOP.n) { const [x, z, w, y, h, n, D, T, W, turn] = steps.slice(k, k + STOOP.n), c = Math.cos(w), e = Math.sin(w), foot = D + (n - 1) * T; if (!turn) ways.push([x, z, c, e, foot, y + h]); else ways.push([x + c * (foot + 0.55) - e * turn * W * 0.5, z - e * (foot + 0.55) - c * turn * W * 0.5, turn * e, -turn * c, 0.3, 0], [x + c * foot, z - e * foot, c, e, 0.3, 0, 2.7]); } // along the wall one steps off at its foot, and turns to the street
  for (let k = 0; k < exits.length; k += 4) if (exits[k + 3] > 0 && exits[k + 3] < 1) ways.push([exits[k], exits[k + 1], Math.cos(exits[k + 2]), Math.sin(exits[k + 2]), 0.3, 0]);
  const nearWays = new Map<number, number[][]>();
  for (const w of ways) for (let j = Math.floor((w[1] - 8) / 8); j <= Math.floor((w[1] + 8) / 8); j++) for (let i = Math.floor((w[0] - 8) / 8); i <= Math.floor((w[0] + 8) / 8); i++) { const k = j * 64 + i, c = nearWays.get(k); if (c) c.push(w); else nearWays.set(k, [w]); }

  /** The first four numbers of each, for those who ask about all of them. */
  const W = Float64Array.from(ways.filter((w) => w.length < 7).flatMap((w) => w.slice(0, 4))); // without what only keeps the end of a flight along the wall clear

  /** All fences, put up last, see raise(). `set`: one of the map, which has its gates already. */
  interface Line { A: [number, number]; B: [number, number]; h: number; kind: number; tone: number; set?: boolean; /** At the water, beside a path on purpose. */ rim?: boolean; brick?: number; /** It ends beside a gate, at A or at B: that end stays where it is, and what stands there is built if the fence still reaches it. */ gate?: [boolean, boolean]; at?: [(() => void) | undefined, (() => void) | undefined]; /** Its gate, standing open at one end. */ leaf?: [[number, number], [number, number]] }
  const up: Line[] = [];
  const stops = barriers();
  /** Fences to the house that are only wanted where the neighbor has none. */
  const maybe: Line[] = [];
  /** Gates by themselves, when all else stands. */
  const last: (() => void)[] = [];
  /** Where one of the map runs, in metres, or somebody has built one by hand, so that no house puts another beside it. */
  const there = new Set<number>(), beside = (x: number, z: number) => there.has(Math.floor(z) * 512 + Math.floor(x)) || made(x, z);

  if (greens) gardens(greens);
  survey();
  for (let b = 0; b < (bstyle?.length ?? 0); b++) {
    const big = LARGE.has(bstyle[b]);
    if (bflag[b] & 4 || !(big || HOMES.has(bstyle[b]))) continue;
    const r = pr0[bp0[b]], s = rv0[r], e = rv0[r + 1], V = (i: number): [number, number] => [mid + vxy[(s + ((i - s) % (e - s))) * 2] * 0.01, mid + vxy[(s + ((i - s) % (e - s))) * 2 + 1] * 0.01], st = bstyle[b], seed = bseed[b];
    // The front: the wall with the door, or else the longest one that looks at the street. The back: the longest rear wall.
    let front = -1, back = -1, fl = 2.8, bl = 3.4;
    for (let i = s; i < e; i++) { const [ax, az] = V(i), [bx, bz] = V(i + 1), l = Math.hypot(bx - ax, bz - az), k = vf[i] & 3; if (k === 2 && !(vf[i] & COURT) && l > 2.6 && (vf[i] & 4 ? 100 : 0) + l > fl) { fl = (vf[i] & 4 ? 100 : 0) + l; front = i; } if (k === 3 && l > bl) { bl = l; back = i; } }
    const [cx, cz] = V(s), care = clamp(careAt(x0 + cx, z0 + cz) + (st === STYLE.GREYSTONE ? 0.12 : st === STYLE.FRAME ? -0.10 : 0)), own = hash(Math.round(x0 + cx), Math.round(z0 + cz)), rnd = dice(Math.floor(own * 1e9));
    /** The yard in front of wall i, or null when there is none. */
    const lot = (i: number, far: number): Lot | null => {
      const [ax, az] = V(i), [bx, bz] = V(i + 1), l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l, nz = (bx - ax) / l, ox = (ax + bx) / 2, oz = (az + bz) / 2;
      if (ox < 0 || oz < 0 || ox >= size || oz >= size || shut(ox + nx * 1.5, oz + nz * 1.5) || planted(ox + nx * 1.5, oz + nz * 1.5)) return null;
      const q = (d: number, t: number) => at(ox + nx * d - nz * t, oz + nz * d + nx * t);
      let t0 = 1e9, t1 = -1e9;
      for (let k = s; k < e; k++) { const [x, z] = V(k), d = (x - ox) * nx + (z - oz) * nz, t = -(x - ox) * nz + (z - oz) * nx; if (d > -4) { t0 = Math.min(t0, t); t1 = Math.max(t1, t); } }
      // Up to half of the gap to the neighbor's house, or to a walk or an alley beside it.
      for (const w of [-1, 1]) { let g = 0.3; const edge = w < 0 ? t0 : t1; while (g < 5 && SOFT.has(q(0.9, edge + w * g)) && at(ox - nx * 1.2 - nz * (edge + w * g), oz - nz * 1.2 + nx * (edge + w * g)) !== C.BUILDING) g += 0.25; const next = q(0.9, edge + w * g), room = g >= 5 ? 1.6 : next === C.BUILDING || at(ox - nx * 1.2 - nz * (edge + w * g), oz - nz * 1.2 + nx * (edge + w * g)) === C.BUILDING ? (g - 0.25) / 2 : g - 0.5; if (w < 0) t0 -= Math.max(0, room); else t1 += Math.max(0, room); }
      let depth = 0; if (far > 30) while (depth < 2.5 && q(depth + 0.5, 0) === C.BUILDING) depth += 0.25; // a closed back porch, see houseTrim.ts
      while (depth < far && SOFT.has(q(depth + 0.5, 0))) depth += 0.25;
      return { x: ox, z: oz, a: Math.atan2(-nz, nx), nx, nz, t0, t1, depth: depth + 0.25, rnd, care, style: st, seed };
    };
    if (big) { for (let i = s; i < e; i++) if ((vf[i] & 3) > 1) { const [ax, az] = V(i), [bx, bz] = V(i + 1); if (Math.hypot(bx - ax, bz - az) > 4) { const l = lot(i, 12); if (l && l.depth > 1.4) largeFront(l, Math.hypot(bx - ax, bz - az)); } } continue; }
    const cts = st === STYLE.COURTYARD ? courtsOf(a).filter((c) => c.b === b) : [], gated = new Set<Court>();
    if (front >= 0) { const l = lot(front, 26); if (l && l.depth > 0.9) frontYard(l, cts, gated); }
    for (const c of cts) court_(c, gated.has(c), own);
    if (back >= 0) { const l = lot(back, 32); if (l && l.depth > 3.5) backYard(l); }
  }
  raise(); for (const f of last) f(); pits();
  return { geo: S.done(), segs, walks, beds, sown: S.sown };

  /** Class at a place of a lot: d metres out from the wall, t to the right. */
  function on(l: Lot, d: number, t: number) { return at(l.x + l.nx * d - l.nz * t, l.z + l.nz * d + l.nx * t); }
  function spot(l: Lot, d: number, t: number): [number, number] { return [l.x + l.nx * d - l.nz * t, l.z + l.nz * d + l.nx * t]; }
  /** Depth of the yard at t, from in front of the house to where the lawn ends, and where the house wall is there. */
  function reach(l: Lot, t: number, from: number, far: number): [number, number] { let d = from; while (d < far && on(l, d, t) === C.BUILDING) d += 0.25; const w = d; while (d < far && SOFT.has(on(l, d + 0.25, t))) d += 0.25; return [w, d + 0.25]; }
  /** Is there a sidewalk with a street behind it to the right of a yard? The walk beside a drive does not make a corner. */
  function corner(l: Lot, d: number, t: number) { if (!WALK.has(on(l, d, t + 0.7))) return false; for (let o = 1.2; o < 10; o += 0.5) { const k = on(l, d, t + o); if (k === C.STREET) return true; if (k === C.SERVICE || k === C.ALLEY || k === C.BUILDING) return false; } return false; }
  /** Does somebody's front door look at this spot from close by? */
  function beforeDoor(x: number, z: number, r = 7) { for (let k = 0; k < W.length; k += 4) { const dx = x - W[k], dz = z - W[k + 1]; if (Math.abs(dx) + Math.abs(dz) > r * 1.5) continue; const c = W[k + 2], s = W[k + 3], d = dx * c - dz * s, w = dx * s + dz * c; if (d > -0.5 && d < r && Math.abs(w) < 4) return true; } return false; }
  /** Right before the front of a house with a street door, not beside or behind it? No fence of boards higher than a table stands there. */
  function ahead(x: number, z: number) { for (let k = 0; k < W.length; k += 4) { const dx = x - W[k], dz = z - W[k + 1]; if (Math.abs(dx) + Math.abs(dz) > 15) continue; const c = W[k + 2], s = W[k + 3], d = dx * c - dz * s, w = dx * s + dz * c; if (d > 0.5 && d < 7 && Math.abs(w) < 7.5 && [0, 0.8, -0.8].some((o) => at(x - c * (d + 0.8) + s * o, z + s * (d + 0.8) + c * o) === C.BUILDING) && [0, 0.8, -0.8].every((o) => at(x + c * 0.6 + s * o, z - s * 0.6 + c * o) !== C.BUILDING)) return true; } return false; }
  /** On a paved walk close along a wall: with nothing between the two but slabs chain link closes the doors and keeps nobody out. (nx, nz) leads across it. */
  function idle(x: number, z: number, nx: number, nz: number) { if (!WALK.has(at(x, z))) return false; for (const s of [1, -1]) { let d = 0.25; while (d < 3.6 && WALK.has(at(x + nx * s * d, z + nz * s * d))) d += 0.25; if (d < 3.6 && at(x + nx * s * d, z + nz * s * d) === C.BUILDING && [0.5, 1].every((o) => WALK.has(at(x - nx * s * o, z - nz * s * o)))) return true; } return false; }
  /** Does a walk from a front door run here? */
  function paved(x: number, z: number) { return lanes.some((r) => Math.abs(r[0] - x) + Math.abs(r[1] - z) < 45 && inRing(r, x, z)); }
  /** Is a thing of radius r in the way of somebody who comes out of any front door? */
  function doorway(x: number, z: number, r: number) {
    const near = nearWays.get(Math.floor(z / 8) * 64 + Math.floor(x / 8)); if (!near) return false;
    for (let k = 0; k < near.length; k++) { const n = near[k], X = n[0], Z = n[1], c = n[2], s = n[3], foot = n[4], dx = x - X, dz = z - Z; if (dx > 8 || dx < -8 || dz > 8 || dz < -8) continue; const d = dx * c - dz * s, w = Math.abs(dx * s + dz * c); if (d > -0.4 - r && (d < (n[6] ?? 7) && w < 0.72 + r || d < foot + 0.25 + r * 0.6 && w < STOOP.width / 2 + 0.05 + r * 0.8)) return true; }
    return false;
  }
  /** The parts of a line across the front, u to v, that lead past no door and over no path of the map. `d`: how far out the line runs. */
  function between(l: Lot, u: number, v: number, d: (t: number) => number, r: number) {
    const out: [number, number][] = []; let from = NaN;
    for (let t = u; ; t = Math.min(v, t + 0.2)) { const shut_ = doorway(...spot(l, d(t), t), r) || [-0.3, 0, 0.3].some((o) => PATHS.has(on(l, d(t) + o, t))); if (!shut_ && from !== from) from = t; if ((shut_ || t >= v) && from === from) { if (t - from > 0.5) out.push([from, shut_ ? t - 0.2 : t]); from = NaN; } if (t >= v) return out; }
  }
  /** Along the water a railing goes on: the map breaks off wherever its line runs a hand too far out. Pieces of one kind that end less than eighteen metres apart are joined along the edge of the land, if there is water beside the gap and no path, pier or steps in it. */
  function quays() {
    const wet = (x: number, z: number) => [0, 1, 2, 3, 4, 5, 6, 7].some((k) => isWater(at(x + Math.cos(k * 0.785) * 2.5, z + Math.sin(k * 0.785) * 2.5))), out: Fence[] = [], had = new Set<object>();
    const E = mapped.flatMap((f) => [f.line[0], f.line[f.line.length - 1]].map((P, e) => ({ f, P, d: f.line[e ? f.line.length - 2 : 1] }))).filter(({ f, P }) => f.kind !== FENCE.BRICK && f.kind !== FENCE.STONE && wet(...P));
    /** Lawn, or the outermost foot of a path that reaches the water. */ const holds_ = (x: number, z: number) => { const k = at(x, z); return SOFT.has(k) || PATHS.has(k) && [0, 1, 2, 3, 4, 5, 6, 7].some((q) => isWater(at(x + Math.cos(q * 0.785) * 0.5, z + Math.sin(q * 0.785) * 0.5))); };
    /** From one end to the other, on land all the way; null if something else than lawn lies between. */
    const way = (P: P2, x: number, z: number, l: number): P2[] | null => {
      const line: P2[] = [P], n = Math.ceil(l / 1.5), u = x / l, v = z / l;
      for (let i = 1; i < n; i++) { const X = P[0] + (x * i) / n, Z = P[1] + (z * i) / n, o = [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6, 2, -2].find((o) => holds_(X - v * o, Z + u * o)); if (o === undefined || !wet(X - v * o, Z + u * o)) return null; line.push([X - v * o, Z + u * o]); }
      line.push([P[0] + x, P[1] + z]); return line;
    };
    for (const a of E) {
      if (had.has(a)) continue; let best: (typeof E)[number] | null = null, d = 18, line: P2[] | null = null;
      for (const b of E) { if (b.f === a.f || had.has(b) || b.f.kind !== a.f.kind || Math.abs(b.f.h - a.f.h) > 0.01) continue; const x = b.P[0] - a.P[0], z = b.P[1] - a.P[1], l = Math.hypot(x, z); if (l < 0.3 || l >= d || (a.d[0] - a.P[0]) * x + (a.d[1] - a.P[1]) * z > 0 || (b.d[0] - b.P[0]) * x + (b.d[1] - b.P[1]) * z < 0) continue; const w = way(a.P, x, z, l); if (w) { d = l; best = b; line = w; } }
      if (best && line) { had.add(a); had.add(best); out.push({ ...a.f, line }); }
    }
    return out;
  }
  /** The fences of the map, without what stands in a place made by hand, in front of a door or in a trunk. */
  function survey() {
    /** A gate that stands open and hangs on nothing: no fence and no wall within reach of either end. */
    const touch = (l: [number, number][], x: number, z: number) => l.some(([ax, az], e) => { const q = l[e + 1]; if (!q) return false; const dx = q[0] - ax, dz = q[1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)); return Math.hypot(ax + dx * t - x, az + dz * t - z) < 0.9; });
    const lost = (l: [number, number][]) => l.length === 2 && Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]) < 1.3 && l.every(([x, z]) => x > 1 && z > 1 && x < size - 1 && z < size - 1 && [0, 1, 2, 3, 4, 5, 6, 7].every((k) => at(x + Math.cos(k * 0.785) * 0.7, z + Math.sin(k * 0.785) * 0.7) !== C.BUILDING && at(x + Math.cos(k * 0.785) * 1.2, z + Math.sin(k * 0.785) * 1.2) !== C.BUILDING)) && !mapped.some((o) => o.line !== l && l.some(([x, z]) => touch(o.line, x, z)));
    const more = quays(); for (const F of [...mapped, ...more]) { const { kind, h, tone, line } = F, rim = more.includes(F); if (!lost(line)) for (let e = 0; e + 1 < line.length; e++) {
      const [ax, az] = line[e], [bx, bz] = line[e + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 1.5)), at_ = (i: number): [number, number] => [ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n]; let from = -1;
      for (let i = 0; i <= n; i++) {
        const [x, z] = at_(Math.min(i + 0.5, n)), ok = i < n && !shut(x, z) && !((kind === FENCE.BOARDS || kind === FENCE.PLANKS) && ahead(x, z)) && !((kind === FENCE.LINK || kind === FENCE.SLATS) && l > 0.01 && idle(x, z, (az - bz) / l, (bx - ax) / l));
        if (ok) { if (from < 0) from = i; for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) there.add((Math.floor(z) + v) * 512 + Math.floor(x) + u); }
        else if (from >= 0) { up.push({ A: at_(from), B: at_(i), h, kind, tone, set: true, rim }); from = -1; }
      }
    } }
  }
  function solid(A: [number, number], B: [number, number], h: number, blind = false) { const y = Math.min(L.y(...A), L.y(...B)); segs.push(A[0], A[1], B[0], B[1], y - 0.2, (h < 0.56 ? y : Math.max(L.y(...A), L.y(...B))) + h, blind ? 1 : 0); } // one steps over a low edge, on a slope too

  /** The garden in a court, see court.ts, and a fence with a gate between the wings where the ground before them has none. */
  function court_(c: Court, gated: boolean, own: number) {
    const out = courtGarden(c, S, { size, at, soft: (k) => SOFT.has(k), walk: (k) => WALK.has(k), blocked: (x, z, r) => shut(x, z) || planted(x, z) || r >= 0 && (trunk(x, z, r + 0.35) || doorway(x, z, r)), walks, bed: (x, z, a, hd, ht) => beds.push(x, z, a, hd, ht) });
    const s = 0.4, M = placeIn(c, size, s, c.axis); if (out === null || gated || own > 0.78 || c.wide < 3.4 || beside(...M) || trunk(...M, 1.3)) return;
    const [t0, t1] = across(c, s), low = own > 0.46, kind = low ? FENCE.BRICK : own < 0.3 ? FENCE.IRON : FENCE.PLAIN, brick = brickOf(c); // the simplest ones have a low wall with short pillars
    for (const [u, v] of [[t0, c.axis - GATE], [c.axis + GATE, t1]]) if (v - u > 0.4) { const A = placeIn(c, size, s, u), B = placeIn(c, size, s, v); if (SOFT.has(at((A[0] + B[0]) / 2, (A[1] + B[1]) / 2))) up.push({ A, B, h: low ? 0.62 : 1.5, kind, tone: own, brick }); }
    gate(c, s, !low);
  }
  function brickOf(c: Court) { const [r, g, e] = paintOf(a, c.b).front; return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(e); }
  function gate(c: Court, s: number, tall: boolean) { if ([-1, 1].some((o) => [-0.25, 0.25].some((d) => [-0.25, 0.25].some((e) => PUBLIC.has(at(...placeIn(c, size, s + d, c.axis + o * GATE + e))))) || !stops.clear(placeIn(c, size, s, c.axis + o * (GATE - 0.2)), placeIn(c, size, s, c.axis + o * (GATE + 0.25))))) return; pillars(c, S, size, s, brickOf(c), tall, (x, z, r, h) => { const y = L.y(x, z); posts.push(x, z, r, y - 0.2, y + h); }); }

  /** `cts`: courts of the house. The walks into those that open to this yard count as doors. `gated` gets the ones with a gate at the sidewalk. */
  function frontYard(l: Lot, cts: Court[] = [], gated = new Set<Court>()) {
    const { rnd, care } = l, wide = l.t1 - l.t0, block = hash(Math.floor((x0 + l.x + (z0 + l.z) * 0.13) / 118) + 77, Math.floor((z0 + l.z - (x0 + l.x) * 0.13) / 104)), court = l.style === STYLE.COURTYARD;
    // Where the doors are, and where their steps end. Two that are side by side share a walk.
    interface Door { a: number; b: number; at: number; foot: number; top: number }
    const doors: Door[] = [];
    for (const n of ways) { const X = n[0], Z = n[1], c = n[2], e = n[3], reach_ = n[4], top = n[5], dx = X - l.x, dz = Z - l.z, d = dx * l.nx + dz * l.nz, t = -dx * l.nz + dz * l.nx; if (n.length < 7 && c * l.nx - e * l.nz > 0.85 && d > -5 && d < 2.5 && t > l.t0 + 0.2 && t < l.t1 - 0.2) doors.push({ a: t, b: t, at: d, foot: d + reach_, top }); }
    const open: [Court, number][] = []; for (const c of cts) { const [X, Z] = placeIn(c, size, 0, c.axis), t = -(X - l.x) * l.nz + (Z - l.z) * l.nx; if (!c.shut && c.nx * l.nx + c.nz * l.nz > 0.9 && t > l.t0 + 1 && t < l.t1 - 1) { open.push([c, t]); doors.push({ a: t, b: t, at: 0, foot: 0.1, top: 0 }); } }
    if (!doors.length && court) doors.push({ a: 0, b: 0, at: 0, foot: 0.1, top: 0 });
    doors.sort((p, q) => p.a - q.a);
    const single = doors.slice();
    for (let i = 1; i < doors.length; i++) if (doors[i].a - doors[i - 1].b < 2.2) { doors[i - 1] = { a: doors[i - 1].a, b: doors[i].b, at: doors[i].at, foot: Math.max(doors[i - 1].foot, doors[i].foot), top: doors[i].top }; doors.splice(i--, 1); }
    const has = doors.length > 0, door = has ? (doors[0].a + doors[0].b) / 2 : 0, foot = has ? doors[0].foot : 0.1;
    // The line of the fence, just inside the lawn.
    const D = (t: number) => reach(l, t, 0.4, l.depth + 3), T0 = l.t0 + 0.12, T1 = l.t1 - 0.12, e0 = D(T0 + 0.4)[1], e1 = D(T1 - 0.4)[1], em = has ? D(door)[1] : D((T0 + T1) / 2)[1];
    const straight = Math.abs(e0 - e1) < 1.6 && Math.min(e0, e1) > 0.9, edge = (t: number) => (straight ? e0 + ((e1 - e0) * (t - T0)) / Math.max(0.1, T1 - T0) : em), end = on(l, em + 0.4, has ? door : 0), street = WALK.has(end);
    const clearOf = (d: number, t: number, r: number) => { const [x, z] = spot(l, d, t); return SOFT.has(at(x, z)) && !shut(x, z) && !trunk(x, z, r + 0.35) && !doorway(x, z, r) && doors.every((q) => t < q.a - 0.75 - r || t > q.b + 0.75 + r || d < q.foot - 0.4); };
    // The walk to each door.
    const w0 = court ? 0.9 : 0.58; if (!court && rnd() < 0.25 + 0.4 * care) rnd();
    for (const q of doors) {
      const m = (q.a + q.b) / 2, w = w0 + (q.b - q.a) / 2, e = D(m)[1]; if (e - q.foot < 0.6 || paved(...spot(l, (q.foot + e) / 2, m))) continue;
      walks.push([spot(l, q.foot - 0.1, m - w), spot(l, e + 0.4, m - w), spot(l, e + 0.4, m + w), spot(l, q.foot - 0.1, m + w)]);
    }
    const deep = em, small = deep < 1.7;
    // Along the sidewalk: an iron fence, a hedge, a low wall, pickets, or nothing.
    const r = rnd() < 0.72 ? block : rnd(), row = rnd() < 0.72 ? hash(Math.floor(block * 1e6), 5) : rnd(), fenced = street && straight && wide > 3 && deep > 1.0, pf = fencedAt(x0 + l.x, z0 + l.z), gap = open.length ? GATE : 0.75;
    let line = 'open';
    if (fenced && !court) line = r < pf ? 'fence' : r < pf + 0.13 ? 'hedge' : 'open'; else if (fenced && court) line = rnd() < 0.45 ? 'hedge' : 'fence';
    const frame = l.style === STYLE.FRAME, kind = open.length && row > 0.66 ? FENCE.BRICK : court ? (row < 0.4 ? FENCE.IRON : FENCE.PLAIN) : frame && rnd() < 0.20 ? FENCE.PICKET : row < 0.10 * (1.4 - care) + (frame ? 0.05 : 0) ? FENCE.LINK : row < 0.20 ? FENCE.BRICKIRON : row < 0.24 ? FENCE.BRICK : row < 0.28 ? FENCE.PIPE : row < 0.68 ? FENCE.IRON : FENCE.PLAIN, black = kind === FENCE.IRON || kind === FENCE.PLAIN;
    /** What is left of the front beside the ways to the doors. */
    const ends: number[] = [], lines: Line[] = [], parts = (g: number) => { const out: [number, number][] = []; let from = T0; for (const q of doors) { out.push([from, q.a - g]); from = q.b + g; } out.push([from, T1]); return out; };
    const runs = parts(gap).flatMap(([u, v]) => between(l, u, v, (t) => edge(t) - 0.35, 0)), h = line === 'hedge' ? 0.55 + 0.45 * rnd() : black ? 1.02 + 0.06 * Math.floor(row * 40 % 5) : kind === FENCE.BRICKIRON ? 1.15 : kind === FENCE.BRICK ? 0.6 : kind === FENCE.PIPE ? 0.9 : kind === FENCE.LINK ? 1.1 : 0.95, F = 0.32, tone = own(l);
    S.fine = false;
    for (const [u, v] of runs) {
      if (v - u < 0.5 || line === 'open') continue;
      const A = spot(l, edge(u) - F, u), B = spot(l, edge(v) - F, v), M = spot(l, edge((u + v) / 2) - F, (u + v) / 2);
      if (shut(...M) || !SOFT.has(at(...M))) continue;
      if (line === 'hedge') { const A2 = spot(l, edge(u) - 0.42, u + 0.1), B2 = spot(l, edge(v) - 0.42, v - 0.1), herb = rnd() < 0.62 ? P.BOX : P.SHRUB; if (paced(A2, B2)) continue; S.hedge([A2, B2], 0.62, h, herb, tone); if (h > 0.62) solid(A2, B2, h - 0.05); bed(l, edge((u + v) / 2) - 0.42, (u + v) / 2, 0.30, (v - u) / 2); continue; }
      if (beside(...M) || beside(...A) || beside(...B)) continue;
      up.push({ A, B, h, kind, tone, brick: open.length ? brickOf(open[0][0]) : undefined, gate: [u > T0 + 0.01, v < T1 - 0.01], at: [undefined, undefined] }); ends.push(u, v); lines.push(up[up.length - 1], up[up.length - 1]);
    }
    /** What stands beside a gate goes up with the fence that ends there. */
    const post_ = (t: number, f: () => void) => { const e = ends.findIndex((v) => Math.abs(v - t) < 0.15), q = lines[e], was = q.at![e & 1]; q.at![e & 1] = was ? () => { was(); f(); } : f; };
    if (line !== 'open') for (const [c, t] of open) { const M = spot(l, edge(t) - F - (line === 'hedge' ? 0.1 : 0), t); if (shut(...M) || at(...M) < 0) continue; gated.add(c); gate(c, depthOf(c, size, ...M), line === 'fence' && kind !== FENCE.BRICK); }
    if (line === 'fence' && (black || kind === FENCE.BRICKIRON)) for (const q of doors) { // posts, and the gate standing open
      if (D((q.a + q.b) / 2)[1] - q.foot < 0.8) continue;
      for (const w of open.length ? [] : [-1, 1]) { const t = (w < 0 ? q.a : q.b) + w * gap; if (t < T0 || t > T1 || !SOFT.has(at(...spot(l, edge(t) - F, t))) || !ends.some((e) => Math.abs(e - t) < 0.15)) continue; const n = care > 0.6 && l.seed % 5 === 0 ? rnd() : 0; post_(t, () => { S.fine = false; S.at(...spot(l, edge(t) - F, t), l.a); if (care > 0.6 && l.seed % 5 === 0) { S.box(0, -0.05, w * 0.16, 0.4, h + 0.28, 0.4, 0x9c5a48, K.WALL); S.box(0, h + 0.23, w * 0.16, 0.5, 0.08, 0.5, 0xc4beb0); pot(l, edge(t) - F, t + w * 0.16, h + 0.31, 0.24, n); } else { S.box(0, 0, 0, 0.07, h + 0.10, 0.07, IRON); S.fine = true; S.box(0, h + 0.10, 0, 0.10, 0.09, 0.10, IRON, K.PAINT, 'b'); S.fine = false; } }); }
      const g = q.b + gap; if (g < T1 - 0.4 && edge(g) - q.foot > 1.5 && ends.some((e) => Math.abs(e - g) < 0.15)) post_(g, () => hang(kind, spot(l, edge(g) - F - 0.05, g), spot(l, edge(g) - F - 1.05, g + 0.35), h, tone));
    }
    // Between neighbors, from the street to the front of the house: on the left it is ours, on the right the neighbor's, unless there is a street or the neighbor has none, see turns().
    if (line === 'fence' && T1 - l.t0 > 4) for (const [t, ours] of [[T0, true], [T1, corner(l, em / 2, T1)]] as [number, boolean][]) {
      rnd(); // the gardens keep their throw of the dice
      const o = t === T0 ? 0.3 : -0.3, [w] = D(t + o), A = spot(l, edge(t) - F, t), B = spot(l, Math.max(w, 0.2) + 0.15, t), m = spot(l, (edge(t) + w) / 2, t);
      if (!ends.some((e) => Math.abs(e - t) < 0.15) || edge(t) - w < 1.4 || !SOFT.has(at(...m)) || beside(...m) || ![0.1, 0.3, 0.5, 0.7, 0.9].every((f) => !doorway(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, 0.1))) continue;
      (ours ? up : maybe).push({ A, B, h, kind: kind === FENCE.BRICKIRON ? FENCE.PLAIN : kind, tone });
    }
    // The way along the house to the back: a tall iron gate a little behind the front, half open, from wall to wall.
    if (!court && rnd() < 0.25 + 0.6 * pf) {
      const M = [0, -0.4, 0.4, -0.8].map((o) => spot(l, -1.4, l.t0 + o)).find((q) => stops.around(q, -l.nz, l.nx, 4)), g = M && stops.around(M, -l.nz, l.nx, 4), open = g ? g[0] + g[1] : 0;
      if (M && g && g[0] < 3.4 && g[1] < 3.9 && open > 0.95 && open < 3.2 && SOFT.has(at(...M)) && !doorway(...M, 0.3) && !shut(...M)) {
        const m = (M[0] - l.x) * -l.nz + (M[1] - l.z) * l.nx, right = m + g[1], left = m - g[0], code = kind === FENCE.IRON || line !== 'fence' ? FENCE.IRON : FENCE.PLAIN, wing = Math.min(1.05, open - 0.1), wide_ = open > 2.3;
        if (wide_) up.push({ A: spot(l, -1.4, left), B: spot(l, -1.4, right - 1.4), h: 1.8, kind: code, tone, gate: [true, true], at: [undefined, () => { S.fine = false; S.at(...spot(l, -1.4, right - 1.4), l.a); S.box(0, 0, 0, 0.07, 1.9, 0.07, IRON); }] });
        last.push(() => { if (!stops.around(M, -l.nz, l.nx, 0.2)) return; if (!hang(code, spot(l, -1.42, right - 0.08), spot(l, -1.42 - wing * 0.92, right - 0.08 - wing * 0.36), 1.8, tone)) return; S.fine = false; for (const t of wide_ ? [right - 0.06] : [right - 0.06, left + 0.06]) { S.at(...spot(l, -1.4, t), l.a); S.box(0, 0, 0, 0.07, 1.9, 0.07, IRON); } });
      } }

    // Two beds, left and right of the walk.
    const inner = line === 'hedge' ? 0.85 : line === 'open' ? 0.35 : kind === FENCE.BRICK || kind === FENCE.BRICKIRON ? 0.5 : 0.32, half = parts(Math.max(0.75, single.some((q) => q.top > 0) ? STOOP.width / 2 + 0.1 : 0)).map(([u, v], i, L): [number, number] => [i ? u : u + 0.1, i < L.length - 1 ? v : v - 0.1]);
    const way = pickWay(l, small, court);
    for (const [u, v] of half) if (v - u > 0.7) plantBed(l, u, v, inner, way, D, edge, clearOf);
    if (court) for (const w of [-1, 1]) { const A = spot(l, foot + 1, door + w * 1.35), B = spot(l, em - 1, door + w * 1.35); if (em - foot > 5 && !paced(A, B)) { S.hedge([A, B], 0.42, 0.45, P.BOX, tone); bed(l, (foot + em) / 2, door + w * 1.35, (em - foot) / 2 - 1, 0.25); } }
    // Pots on the landing, and what the season puts on the steps.
    for (const q of single) if (q.top > 0) { const n = rnd(), back = on(l, q.at + 0.32, q.a) === C.BUILDING ? 0.5 : 0; if (n < 0.30 + 0.5 * care) { const d = q.at + 0.32 + back; pot(l, d, q.a - 0.76, q.top - L.y(...spot(l, d, q.a - 0.76)), 0.17, rnd()); if (n < 0.5 * care + 0.12) pot(l, d, q.a + 0.76, q.top - L.y(...spot(l, d, q.a + 0.76)), 0.17, n); } S.fine = true; if (rnd() < 0.34) for (let i = 0, m = 1 + Math.floor(rnd() * 3); i < m; i++) { S.at(...spot(l, q.at + 0.75 + back * 0.1 - 0.22 * i, q.a + (rnd() < 0.5 ? -0.74 : 0.74)), l.a + rnd() * 6, q.top); S.bush(0, 0, 0.13 + 0.06 * rnd(), 0.24 + 0.08 * rnd(), 0, rnd()); recolor(K.PUMPKIN, 0xd8742c); } }
    if (!small && !court) ornament(l, half, inner, clearOf, edge, D, line === 'fence' && black ? 'iron' : line, door, foot);
  }

  /** The bush added last becomes something else. */
  function recolor(kind: number, h: number) { const a = S.h.col, n = S.n; for (let i = n - 12; i < n; i++) { a[i * 4] = (h >> 16) & 255; a[i * 4 + 1] = (h >> 8) & 255; a[i * 4 + 2] = h & 255; a[i * 4 + 3] = kind; } }
  function own(l: Lot) { return ((l.seed * 0.618) % 1 + 1) % 1; }
  function bed(l: Lot, d: number, t: number, hd: number, ht: number) { const [x, z] = spot(l, d, t); beds.push(x, z, l.a, hd, ht); }
  function pot(l: Lot, d: number, t: number, up: number, r: number, tone: number) {
    const [x, z] = spot(l, d, t); S.fine = true; S.at(x, z, l.a + tone * 6, L.y(x, z) + up);
    S.cyl(0, 0, 0, r * 1.7, r * 0.72, r, 6, [0xa8573a, 0x4c5356, 0xc9c2b2, 0x7a4a38][Math.floor(tone * 4) % 4], K.PAINT, false);
    S.bush(0, 0, r * 1.25, r * 2.3, P.POT, tone, r * 1.3); S.sow(0, 0, Q.POTTED, r * 2.2, 40, tone, r * 1.3);
  }

  function pickWay(l: Lot, small: boolean, court: boolean) {
    const q = l.rnd(), c = l.care;
    if (small) return q < 0.25 ? 'ivy' : q < 0.6 ? 'hosta' : q < 0.6 + 0.3 * c ? 'box' : 'lawn';
    if (court) return q < 0.6 ? 'lawn' : 'mixed';
    if (l.style === STYLE.MODERN) return q < 0.35 ? 'grass' : q < 0.6 ? 'box' : q < 0.75 ? 'mixed' : 'lawn';
    const list: [string, number][] = [['lawn', 1.25 - 0.8 * c], ['mixed', 0.5 + 0.7 * c], ['box', 0.1 + 0.9 * c], ['hosta', 0.45], ['roses', 0.2 + 0.3 * c], ['ivy', 0.15 + 0.35 * c], ['balls', 0.1 + 0.35 * c], ['patio', 0.12 + 0.22 * c], ['wild', 0.35 * (1 - c)]];
    let h = q * list.reduce((s, v) => s + v[1], 0); for (const [k, w] of list) if ((h -= w) < 0) return k; return 'lawn';
  }

  function plantBed(l: Lot, u: number, v: number, inner: number, way: string, D: (t: number) => [number, number], edge: (t: number) => number, free: (d: number, t: number, r: number) => boolean) {
    const { rnd } = l, w = v - u, m = (u + v) / 2, [wall, end] = D(m), out = Math.min(end, edge(m)) - inner, dep = out - wall;
    if (dep < 0.5) return;
    /** A row across the bed, `d` metres from the house, `gap` apart. */
    const row = (from: 'wall' | 'edge', d: number, gap: number, r: number, f: (x: number, z: number, tone: number, i: number) => void) => { const n = Math.max(1, Math.floor(w / gap)); for (let i = 0; i < n; i++) { const t = u + ((i + 0.5 + (rnd() - 0.5) * 0.3) * w) / n, dd = from === 'wall' ? D(t)[0] + d : Math.min(D(t)[1], edge(t)) - inner - d; if (!free(dd, t, r)) continue; S.at(...spot(l, dd, t), l.a); f(0, 0, rnd(), i); } };
    const shrub = (herb: number, r: number, h: number) => (x: number, z: number, k: number) => { S.fine = false; S.bush(x, z, r * (0.85 + 0.3 * k), h * (0.8 + 0.4 * k), herb, k); };
    const hydrangea = (x: number, z: number, k: number) => { S.fine = false; hydra(x, z, 0.52, 0.78 + 0.2 * k, k); };
    const hosta = (x: number, z: number, k: number) => S.sow(x, z, Q.HOSTA, 0.32 + 0.10 * k, 44, k);
    const daisies = (x: number, z: number, k: number) => S.sow(x, z, Q.DAISY, 0.70 + 0.25 * k, 46, k);
    const rose = (x: number, z: number, k: number) => { S.fine = false; roses(x, z, 0.36, 0.72, k); };
    const plume = (x: number, z: number, k: number) => S.sow(x, z, Q.PLUME, 1.05 + 0.3 * k, 90, k);
    const all = () => { if (dep > 3.4) { strip('wall', 2.7); strip('edge', 0.62); } else bed(l, (wall + out) / 2, m, dep / 2, w / 2 - 0.05); }, strip = (at: 'wall' | 'edge', d: number) => bed(l, at === 'wall' ? wall + d / 2 : out - d / 2, m, d / 2, w / 2 - 0.05);
    switch (way) {
      case 'lawn': strip('wall', 0.7); row('wall', 0.5, 1.5, 0.4, rnd() < 0.5 ? shrub(P.BOX, 0.46, 0.62) : rnd() < 0.5 ? hydrangea : shrub(P.SHRUB, 0.55, 0.95)); break;
      case 'mixed': all(); row('wall', 0.55, 1.25, 0.45, rnd() < 0.6 ? hydrangea : shrub(P.SHRUB, 0.55, 1.0)); if (dep > 1.6) row('wall', 1.35, 0.75, 0.25, daisies); if (dep > 2.6) row('wall', 2.2, 0.9, 0.25, rnd() < 0.5 ? rose : daisies); row('edge', 0.25, 0.62, 0.2, hosta); break;
      case 'box': { all(); const t0 = u + 0.05, t1 = v - 0.05, A = spot(l, Math.min(D(t0)[1], edge(t0)) - inner - 0.22, t0), B = spot(l, Math.min(D(t1)[1], edge(t1)) - inner - 0.22, t1); if (w > 1.1 && SOFT.has(at(...A)) && SOFT.has(at(...B)) && !trunk((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, 0.8) && [0, 0.25, 0.5, 0.75, 1].every((f) => !doorway(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, 0.2))) { S.fine = false; S.hedge([A, B], 0.40, 0.38 + 0.12 * rnd(), P.BOX, rnd()); } if (dep > 1.3) row('wall', 0.55, 1.15, 0.45, rnd() < 0.75 ? hydrangea : rose); if (dep > 2.8) row('wall', 1.6, 0.8, 0.25, rnd() < 0.5 ? hosta : rose); break; }
      case 'hosta': all(); for (let d = 0.35, i = 0; d < dep - 0.1 && i < 3; d += 0.72, i++) row('wall', d, 0.72, 0.25, i || rnd() < 0.5 ? hosta : hydrangea); break;
      case 'roses': all(); row('wall', 0.5, 1.2, 0.4, shrub(P.BOX, 0.42, 0.6)); if (dep > 1.2) row('edge', 0.35, 0.85, 0.3, rose); break;
      case 'ivy': all(); mat(l, u, v, wall, out, D, edge, inner); if (dep > 1.4) row('wall', 0.6, 1.6, 0.45, shrub(P.BOX, 0.5, 0.75)); break;
      case 'balls': all(); row('edge', 0.35, 0.95, 0.35, shrub(P.BOX, 0.38, 0.62)); if (dep > 1.7) row('wall', 0.55, 1.5, 0.45, (x, z, k) => { S.fine = false; S.cone(x, z, 0.42, 1.5 + 0.5 * k, P.BOX, k); }); break;
      case 'grass': all(); row('wall', 0.55, 1.05, 0.4, plume); if (dep > 1.8) row('edge', 0.4, 0.75, 0.25, daisies); break;
      case 'patio': if (dep > 1.7 && w > 1.7) { const hd = Math.min(1.3, dep / 2 - 0.1), ht = Math.min(1.35, w / 2 - 0.1), d = wall + hd + 0.1; if (!trunk(...spot(l, d, m), 1.2)) { S.fine = false; S.at(...spot(l, 0, m), l.a); S.slab(d - hd, d + hd, -ht, ht, 0.03, 0x9a6250, K.BRICK, own(l)); walks.push([spot(l, d - hd, m - ht), spot(l, d + hd, m - ht), spot(l, d + hd, m + ht), spot(l, d - hd, m + ht)]); S.at(...spot(l, d, m), l.a + rnd() * 3); table(rnd()); if (dep - hd * 2 > 0.6) row('edge', 0.25, 0.7, 0.2, hosta); } break; } strip('wall', 0.6); row('wall', 0.5, 1.1, 0.4, hydrangea); break;
      default: for (let i = 0, n = Math.min(9, Math.floor(w * dep * 0.9)); i < n; i++) { const t = u + rnd() * w, d = wall + 0.2 + rnd() * (dep - 0.2); if (!free(d, t, 0.2)) continue; S.at(...spot(l, d, t), l.a); S.sow(0, 0, Q.WEED, 0.40 + 0.4 * rnd(), 40, rnd()); }
    }
  }
  /** Ground cover that fills a bed, in squares that follow the ground. */
  function mat(l: Lot, u: number, v: number, wall: number, out: number, D: (t: number) => [number, number], edge: (t: number) => number, inner: number) {
    S.fine = false;
    const n = Math.max(1, Math.round((v - u) / 1.0)), m = Math.max(1, Math.round((out - wall) / 1.0)), code = K.PLANT + P.IVY * 4 + 3, tone = own(l);
    // Where the bed would reach over a curb that the outline of the lot does not know, there is none.
    for (let i = 0; i <= n; i++) { const w = u + ((v - u) * i) / n, hi = Math.min(D(w)[1], edge(w)) - inner; if (KERB.has(at(...spot(l, hi, w)))) return; }
    const o = S.open(...spot(l, 1, (u + v) / 2));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const t = u + ((v - u) * i) / n, lo = D(t)[0], hi = Math.min(D(t)[1], edge(t)) - inner, d = lo + ((hi - lo) * j) / m, [x, z] = spot(l, d, t), rim = i === 0 || i === n || j === m; S.put(x, L.y(x, z) + (rim ? -0.02 : 0.13 + 0.05 * hash(i + 31, j + l.seed)), z, [0, 1, 0], 0x688c48, code, tone, rim ? 0.6 : 1, 0, rim ? 0 : 0.13); }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = o + i * (m + 1) + j, r = q + m + 1; S.tri(q, r + 1, q + 1, q, r, r + 1); }
  }

  /** A round table with two chairs, put away under a cover in winter. */
  function table(k: number) {
    S.fine = true; const c = [0x2f3a36, 0xb8b2a4, 0x3c4f63, 0x7a4a34][Math.floor(k * 4) % 4];
    S.cyl(0, 0, 0.70, 0.73, 0.36, 0.36, 8, c, K.SUMMER); S.box(0, 0, 0, 0.05, 0.70, 0.05, c, K.SUMMER, 'tb');
    for (const s of [-1, 1]) { const x = s * 0.68; S.box(x, 0.42, 0, 0.38, 0.04, 0.38, c, K.SUMMER, ''); S.box(x + s * 0.18, 0.46, 0, 0.03, 0.40, 0.38, c, K.SUMMER, 'b'); for (const [i, j] of [[-0.16, -0.16], [-0.16, 0.16], [0.16, -0.16], [0.16, 0.16]]) S.box(x + i, 0, j, 0.03, 0.42, 0.03, c, K.SUMMER, 'tb'); }
  }

  /** One thing or two that make a yard somebody's. */
  function ornament(l: Lot, half: [number, number][], inner: number, free: (d: number, t: number, r: number) => boolean, edge: (t: number) => number, D: (t: number) => [number, number], line: string, door: number, foot: number) {
    const { rnd } = l, place = (r: number, near = 0.5): [number, number] | null => { for (let k = 0; k < 5; k++) { const [u, v] = half[Math.floor(rnd() * half.length)]; if (v - u < 2 * r + 0.3) continue; const t = u + r + rnd() * (v - u - 2 * r), [w, e] = D(t), hi = Math.min(e, edge(t)) - inner - r, d = w + r + 0.8 + (hi - w - r - 0.8) * clamp(near + (rnd() - 0.5) * 0.6); if (hi - w > r + 1 && free(d, t, r)) return [d, t]; } return null; };
    const q = rnd();
    S.fine = true;
    if (q < 0.10) { const s = place(0.45); if (s) { S.at(...spot(l, ...s), l.a + Math.PI + (rnd() - 0.5)); chair([0xf0ede4, 0xb0483c, 0x3f6f8c, 0x5f8a58][l.seed % 4]); } }
    else if (q < 0.14) { const s = place(0.2, 0.8); if (s) { S.at(...spot(l, ...s), l.a + (rnd() - 0.5) * 0.8); gnome(l.seed); } }
    else if (q < 0.20) { const s = place(0.35); if (s) { S.at(...spot(l, ...s), 0); S.cyl(0, 0, 0, 0.62, 0.14, 0.09, 7, 0xb9b4a8, K.PAINT, false); S.cyl(0, 0, 0.62, 0.72, 0.16, 0.30, 8, 0xc4bfb3, K.PAINT, false); S.cyl(0, 0, 0.69, 0.70, 0.27, 0.27, 8, 0x6f98a4, K.GLOSS); } }
    else if (q < 0.26) { const s = place(0.3, 0.9); if (s) { S.at(...spot(l, ...s), l.a); S.box(0, 0, -0.24, 0.02, 1.0, 0.02, IRON, K.PAINT, 'tb'); S.box(0, 0.98, 0, 0.02, 0.02, 0.5, IRON); flagOn(0.03, 0.96, l.seed); } }
    else if (q < 0.31) { const s = place(0.85, 0.3); if (s) { S.at(...spot(l, ...s), l.a + rnd() * 6); bike([0x9c3a34, 0x2f5f86, 0x3a4d42, 0xc9b23f][l.seed % 4]); } }
    else if (q < 0.35 && line !== 'iron') { const s = place(0.2, 1); if (s) { S.at(...spot(l, ...s), l.a + 1.57); S.box(0, 0, 0, 0.02, 0.35, 0.02, 0x8a8f90); S.box(0, 0.3, 0, 0.02, 0.36, 0.54, [0x2f6f9c, 0xf0ede4, 0x3f7a4c, 0xb0483c][l.seed % 4], K.PAINT, ''); S.box(0.012, 0.40, 0, 0.01, 0.05, 0.40, 0xf4f1ea); S.box(0.012, 0.50, 0, 0.01, 0.07, 0.44, 0xf4f1ea); } }
    // Winter has its own.
    if (rnd() < 0.10) { const s = place(0.5, 0.6); if (s) { S.at(...spot(l, ...s), l.a + (rnd() - 0.5) * 0.9); snowman(rnd()); } }
    if (rnd() < 0.18 && foot > 1 && SOFT.has(on(l, 0.6, door + 1.15))) { S.at(...spot(l, 0.12, door + 1.12), l.a); S.bar([0.05, 0, 0.1], [0.12, 1.25, 0.05], 0.035, 0x9a7754, K.WINTER); S.box(0.05, 0, 0.1, 0.05, 0.38, 0.34, [0x2f5f86, 0x9c3a34, 0x4c5356][l.seed % 3], K.WINTER, ''); }
  }
  function flagOn(x: number, top: number, k: number) { const f = [[0x2b4c86, 0xf4f1ea, 0xb23a3a], [0xf4f1ea, 0x6fb4dc, 0xf4f1ea], [0x3f7a4c, 0xf0c840, 0xb0483c], [0xd8742c, 0x4a3a30, 0xe8d8b0]][k % 4]; f.forEach((h, i) => { const y1 = top - i * 0.13; S.quad([x, y1 - 0.13, -0.20], [x, y1 - 0.13, 0.20], [x, y1, 0.20], [x, y1, -0.20], h, K.CLOTH, 0.3, 1, [0.6 + i * 0.13, 0.6 + i * 0.13, 0.4 + i * 0.13, 0.4 + i * 0.13].map((v) => v * 0.25) as [number, number, number, number]); }); }
  function chair(h: number) { S.quad([0.42, 0.36, 0.28], [0.42, 0.36, -0.28], [-0.12, 0.28, -0.28], [-0.12, 0.28, 0.28], h); S.quad([-0.08, 0.28, 0.28], [-0.08, 0.28, -0.28], [-0.36, 0.98, -0.24], [-0.36, 0.98, 0.24], h); for (const s of [-0.33, 0.33]) { S.box(0.1, 0.52, s, 0.72, 0.03, 0.13, h, K.PAINT, ''); S.box(0.40, 0, s, 0.05, 0.52, 0.05, h, K.PAINT, 'tb'); S.bar([-0.42, 0, s * 0.85], [0.1, 0.52, s], 0.05, h); } }
  function gnome(k: number) { S.cyl(0, 0, 0, 0.20, 0.085, 0.07, 7, [0x2f5f86, 0x3f7a4c, 0x7a4a86][k % 3], K.PAINT, false); S.cyl(0, 0, 0.20, 0.29, 0.06, 0.055, 7, 0xe0b090, K.PAINT, false); S.cyl(0, 0, 0.27, 0.48, 0.078, 0.004, 7, 0xb8342c, K.PAINT, false); S.quad([0.075, 0.13, -0.05], [0.075, 0.13, 0.05], [0.066, 0.24, 0.035], [0.066, 0.24, -0.035], 0xf4f1ea); }
  function bike(h: number) { for (const x of [-0.5, 0.5]) S.hoop(x, 0.33, 0, 0.335); const f = (a: V3, b: V3, w = 0.035) => S.bar(a, b, w, h); f([-0.5, 0.33, 0], [-0.12, 0.72, 0]); f([-0.12, 0.72, 0], [0.38, 0.76, 0]); f([-0.12, 0.72, 0], [0.02, 0.32, 0]); f([0.02, 0.32, 0], [0.40, 0.72, 0]); f([-0.5, 0.33, 0], [0.02, 0.32, 0]); f([0.5, 0.33, 0], [0.36, 0.92, 0]); S.box(-0.15, 0.86, 0, 0.25, 0.05, 0.13, 0x26282a); S.box(0.35, 0.94, 0, 0.04, 0.04, 0.52, 0x26282a); }
  type V3 = [number, number, number];
  function snowman(k: number) { for (const [y, r] of [[0, 0.42], [0.60, 0.31], [1.04, 0.21]]) { S.bush(0, 0, r, r * 1.9, 0, k, y); recolor(K.SNOWMAN, 0xffffff); } for (const z of [-0.07, 0.07]) S.box(0.19, 1.30, z, 0.05, 0.05, 0.05, 0x26282a, K.SNOWMAN, ''); S.bar([0.18, 1.22, 0], [0.44, 1.20, 0], 0.06, 0xe07a28, K.SNOWMAN); for (const s of [-1, 1]) S.bar([0, 0.85, s * 0.24], [0.12, 1.15, s * 0.72], 0.03, 0x5a4634, K.SNOWMAN); if (k < 0.5) { S.cyl(0, 0, 1.42, 1.44, 0.27, 0.27, 8, 0x26282a, K.SNOWMAN); S.cyl(0, 0, 1.44, 1.68, 0.17, 0.16, 8, 0x26282a, K.SNOWMAN); } else { S.box(0, 0.98, 0, 0.44, 0.10, 0.44, [0xb0483c, 0x2f5f86, 0x3f7a4c][Math.floor(k * 30) % 3], K.SNOWMAN, 'b'); S.box(0.22, 0.70, 0.12, 0.05, 0.32, 0.12, [0xb0483c, 0x2f5f86, 0x3f7a4c][Math.floor(k * 30) % 3], K.SNOWMAN, 'b'); } }

  /** Churches, schools, towers: a row of shrubs in a bed along the wall, with room at the doors. */
  function largeFront(l: Lot, wide: number) {
    const { rnd } = l, gap = 1.35, n = Math.floor((wide - 1) / gap), kind = Math.floor(rnd() * 4), free = (d: number, t: number) => { const [x, z] = spot(l, d, t); return SOFT.has(at(x, z)) && !shut(x, z) && !trunk(x, z, 0.8) && !doorway(x, z, 1.1); };
    if (rnd() < 0.25) return;
    for (let i = 0; i < n; i++) {
      const t = -wide / 2 + 0.5 + (i + 0.5) * gap; if (Math.floor(i / 7 + l.seed) % 4 === 3 || !free(0.75, t)) continue;
      bed(l, 0.6, t, 0.6, gap / 2); S.at(...spot(l, 0.75, t), l.a); S.fine = false; const k = rnd();
      if (kind === 0) S.bush(0, 0, 0.52, 0.75 + 0.2 * k, P.BOX, k); else if (kind === 1) { if (i % 3) S.bush(0, 0, 0.5, 0.7, P.BOX, k); else S.cone(0, 0, 0.45, 1.8 + 0.5 * k, P.BOX, k); } else if (kind === 2) S.sow(0, 0, Q.PLUME, 1.0 + 0.3 * k, 85, k); else S.bush(0, 0, 0.6, 1.0 + 0.4 * k, P.SHRUB, k);
      if (l.depth > 3 && free(1.75, t)) { bed(l, 1.6, t, 0.6, gap / 2); S.at(...spot(l, 1.75, t), l.a); S.sow(0, 0, kind % 2 ? Q.HOSTA : Q.DAISY, kind % 2 ? 0.36 : 0.78, 42, k); }
    }
  }

  /** Behind the house: fences to the neighbors, and what people keep there. */
  function backYard(l: Lot) {
    const { rnd, care } = l, D = (t: number) => reach(l, t, 0.4, 30), T0 = l.t0 + 0.1, T1 = l.t1 - 0.1, wide = T1 - T0, tone = own(l), end = D((T0 + T1) / 2)[1], used: [number, number, number][] = [];
    if (wide < 3.5) return;
    const q0 = rnd(), row = hash(Math.floor((x0 + l.x) / 60), Math.floor((z0 + l.z) / 60) + 9), like = rnd() < 0.4 ? row : q0, kind = like < 0.56 ? FENCE.BOARDS : like < 0.68 ? FENCE.PLANKS : like < 0.86 ? FENCE.LINK : like < 0.95 ? FENCE.IRON : -1, wood = kind === FENCE.BOARDS || kind === FENCE.PLANKS, h = wood ? 1.8 : kind === FENCE.IRON ? 1.5 : 1.2;
    const run = (A: [number, number], B: [number, number], least = 2.4) => {
      const long = Math.hypot(A[0] - B[0], A[1] - B[1]); if (long < least) return false;
      for (let i = 0, n = Math.ceil(long / 1.5); i <= n; i++) { const f = 0.08 + (0.84 * i) / n, x = A[0] + (B[0] - A[0]) * f, z = A[1] + (B[1] - A[1]) * f; if (!SOFT.has(at(x, z)) || shut(x, z) || beside(x, z) || beforeDoor(x, z)) return false; }
      up.push({ A, B, h, kind, tone }); return true;
    };
    if (kind >= 0) {
      // Beside the house one can always get through. The other side is the neighbor's fence, or a street: then it is ours as well.
      for (const t of [T0, T1]) { const o = t === T0 ? 0.25 : -0.25, [w0, e0] = D(t + o); if (e0 - w0 < 4 || t === T1 && !corner(l, (w0 + e0) / 2, T1)) continue; let from = Math.max(w0, 0) + 1.5; const to = e0 - 0.15; while (from < to && !SOFT.has(on(l, from, t))) from += 0.5; run(spot(l, from, t), spot(l, to, t)); }
      // Toward the alley, beside the garage or all along: with a gate that stands open. Its depth may jump where a garage begins.
      let a0 = NaN, ea = 0, lone = false;
      for (let t = T0; t <= T1 + 0.51; t += 0.5) {
        const u = Math.min(t, T1 - 0.1), [w, e] = D(u), k = on(l, e + 0.4, u), open = t < T1 + 0.01 && k !== C.BUILDING && k > 0 && !SOFT.has(k) && ![0.4, 1.2, 2.2].some((o) => on(l, e + o, u) === C.SERVICE) /* nobody closes a yard against the drive of the same houses */ && e - w > 3 && (a0 !== a0 || Math.abs(e - ea) < 1.2);
        if (open) { if (a0 !== a0) { a0 = t; ea = e; } ea = Math.min(ea, e); continue; } if (a0 !== a0) continue;
        const a = a0, b = Math.min(t - 0.35, T1), e1 = ea - 0.3, g = a + 1.5; a0 = NaN; if (b - a > 0.75 && b - a <= 1.4 && !lone && [a - 0.4, b + 0.6].some((m) => on(l, e1, m) === C.BUILDING) && !beforeDoor(...spot(l, e1, a + 0.5)) && !beside(...spot(l, e1, a + 0.5)) && !shut(...spot(l, e1, a + 0.5)) && !trunk(...spot(l, e1, a + 0.5), 0.7)) { const w = b - a - 0.1; lone = true; const G: [P2, P2] = [spot(l, e1, a + 0.05), spot(l, e1 - w * 0.86, a + 0.05 + w * 0.5)]; last.push(() => hang(kind, ...G, Math.max(h, 1.5), tone)); continue; } // only the gate, beside the garage: where the end of the yard runs aslant, there is none, or a row of them would stand on the lawn
        if (b - a <= 1.4 || beforeDoor(...spot(l, e1, g)) || shut(...spot(l, e1, g)) || beside(...spot(l, e1, (a + b) / 2))) continue;
        if (b - g > 0.7 && !run(spot(l, e1, g), spot(l, e1, b), 0.7)) continue; // no gate without its fence
        const A = spot(l, e1 - 0.05, g), B = spot(l, e1 - 1.0, g + 0.4); if (SOFT.has(at(...B)) && !doorway(...B, 0.1) && !trunk(...B, 0.4)) { if (b - g > 0.7) { up[up.length - 1].leaf = [A, B]; up[up.length - 1].gate = [true, false]; } }
      }
    }
    const lie = (r: number, d0 = 3.1): [number, number] | null => { for (let k = 0; k < 7; k++) { const t = T0 + r + 0.3 + rnd() * (wide - 2 * r - 0.6), d = d0 + r + rnd() * Math.max(0, end - d0 - 2 * r - 0.4), [x, z] = spot(l, d, t); if (wide < 2 * r + 0.8 || d + r > end - 0.2 || trunk(x, z, r + 0.4) || shut(x, z) || beforeDoor(x, z, 5) || used.some((u) => Math.hypot(u[0] - d, u[1] - t) < u[2] + r + 0.35)) continue; if ([[0, 0], [r, r], [r, -r], [-r, r], [-r, -r]].every(([i, j]) => SOFT.has(on(l, d + i, t + j)))) { used.push([d, t, r]); return [d, t]; } } return null; };
    const post = (d: number, t: number, r: number, top: number) => { const [x, z] = spot(l, d, t), y = L.y(x, z); posts.push(x, z, r, y - 0.1, y + top); };
    const room = (end - 3) * wide; if (room < 12) return;
    // A bed along the fence.
    if (rnd() < 0.35 + 0.4 * care) { const n = Math.min(12, Math.floor((end - 3.4) / 1.0)); for (let i = 0; i < n; i++) { const d = 3.4 + i + rnd() * 0.3, t = T0 + 0.55, [x, z] = spot(l, d, t); if (!SOFT.has(at(x, z)) || trunk(x, z, 0.7) || shut(x, z) || doorway(x, z, 0.5)) continue; const k = rnd(); bed(l, d, t, 0.5, 0.45); S.at(x, z, l.a); S.fine = false; if (k < 0.3) S.bush(0, 0, 0.5, 0.95, P.SHRUB, k * 3); else if (k < 0.5) hydra(0, 0, 0.48, 0.8, k); else if (k < 0.75) S.sow(0, 0, Q.DAISY, 0.8, 42, k); else S.sow(0, 0, Q.HOSTA, 0.36, 40, k); used.push([d, t, 0.5]); } }
    // Two or three things out of what one sees over a fence.
    const want: [string, number][] = [['patio', 0.42], ['beds', 0.10 + 0.12 * care], ['trampoline', 0.09], ['swings', 0.08], ['shed', 0.11], ['kennel', 0.06], ['laundry', 0.08], ['pool', 0.06], ['fire', 0.10], ['chairs', 0.10], ['snowman', 0.07]];
    for (const [what, share] of want) {
      if (rnd() > share) continue;
      S.fine = true;
      if (what === 'patio') { const p = lie(1.4, 2.5); if (!p) continue; S.fine = false; S.at(...spot(l, 0, p[1]), l.a); S.slab(p[0] - 1.4, p[0] + 1.4, -1.4, 1.4, 0.03, rnd() < 0.5 ? 0x9a6650 : 0xc2bcaf, rnd() < 0.5 ? K.BRICK : K.SLAB, tone); S.at(...spot(l, ...p), l.a + rnd() * 3); const k = rnd(); table(k); if (rnd() < 0.55) umbrella(k); S.at(...spot(l, p[0] - 1.0, p[1] + 1.05), l.a); grill(); post(p[0] - 1.0, p[1] + 1.05, 0.28, 0.9); }
      else if (what === 'beds') { const p = lie(1.5); if (!p) continue; for (const o of [-0.8, 0.8]) { S.fine = false; S.at(...spot(l, p[0], p[1] + o), l.a); S.box(0, -0.06, 0, 2.4, 0.34, 1.0, 0x8f6f4c, K.PAINT, 'bt'); S.quad([-1.16, 0.24, 0.46], [1.16, 0.24, 0.46], [1.16, 0.24, -0.46], [-1.16, 0.24, -0.46], 0x4a3524, K.GRAVEL); crops(1.1, 0.42, 0.24, rnd); } }
      else if (what === 'trampoline') { const p = lie(1.55); if (!p) continue; S.fine = false; S.at(...spot(l, ...p), l.a); S.cyl(0, 0, 0.62, 0.72, 1.5, 1.5, 14, 0x2f6f9c, K.PAINT, true); S.cyl(0, 0, 0.72, 0.735, 1.22, 1.22, 14, 0x1f2224, K.PAINT, true); for (let i = 0; i < 5; i++) { const a = i * 1.2566; S.box(Math.cos(a) * 1.4, 0, Math.sin(a) * 1.4, 0.05, 0.64, 0.05, 0x8b9090, K.PAINT, 'tb'); } post(p[0], p[1], 1.45, 0.72); }
      else if (what === 'swings') { const p = lie(1.6); if (!p) continue; S.fine = false; S.at(...spot(l, ...p), l.a); const c = [0xb0483c, 0x3f7a4c, 0xd0a83a][l.seed % 3]; for (const x of [-1.4, 1.4]) for (const z of [-0.8, 0.8]) S.bar([x, -0.05, z], [x, 2.1, 0], 0.07, c); S.bar([-1.45, 2.1, 0], [1.45, 2.1, 0], 0.08, c); for (const x of [-0.6, 0.55]) { for (const e of [-0.2, 0.2]) S.bar([x + e, 0.5, 0], [x + e, 2.08, 0], 0.02, 0x3a3d40); S.box(x, 0.46, 0, 0.46, 0.04, 0.2, 0x2f5f86, K.PAINT, ''); } }
      else if (what === 'shed') { const p = lie(1.3, 4); if (!p) continue; S.fine = false; S.at(...spot(l, ...p), l.a); const c = [0xb0a894, 0x8f5444, 0x7f9484, 0x9a8468][l.seed % 4]; S.box(0, -0.1, 0, 2.0, 2.0, 1.7, c, K.BOARDS, 'bt'); for (const s of [-1, 1]) S.quad([-1.1, 1.82, s * 1.0], [1.1, 1.82, s * 1.0], [1.1, 2.45, 0], [-1.1, 2.45, 0], 0x5b5a5e); for (const x of [-1, 1]) S.quad([x, 1.9, -0.85], [x, 1.9, 0.85], [x, 2.4, 0.02], [x, 2.4, -0.02], c, K.BOARDS); S.box(1.01, 0, 0, 0.03, 1.75, 0.8, 0xe6e1d6, K.PAINT, 'bk'); for (const i of [-0.35, 0.35]) post(p[0] + i, p[1], 0.86, 2.1); }
      else if (what === 'kennel') { const p = lie(0.7); if (!p) continue; S.at(...spot(l, ...p), l.a + rnd() * 6); S.box(0, 0, 0, 0.95, 0.55, 0.75, 0xa3543c, K.PAINT, 'bt'); for (const s of [-1, 1]) S.quad([-0.56, 0.48, s * 0.48], [0.56, 0.48, s * 0.48], [0.56, 0.92, 0], [-0.56, 0.92, 0], 0x5b5a5e); for (const x of [-0.475, 0.475]) S.quad([x, 0.55, -0.375], [x, 0.55, 0.375], [x, 0.88, 0.01], [x, 0.88, -0.01], 0xa3543c); S.box(0.478, 0, 0, 0.01, 0.45, 0.32, 0x1f1d1b, K.PAINT, 'bk'); post(p[0], p[1], 0.5, 0.8); }
      else if (what === 'laundry') { const p = lie(1.7); if (!p) continue; S.at(...spot(l, ...p), l.a); for (const x of [-1.7, 1.7]) { S.box(x, 0, 0, 0.07, 1.95, 0.07, 0x9aa09f, K.PAINT, 'b'); S.box(x, 1.88, 0, 0.05, 0.05, 0.8, 0x9aa09f, K.PAINT, ''); } for (const z of [-0.33, 0.33]) S.bar([-1.7, 1.91, z], [1.7, 1.91, z], 0.012, 0xd8d6cc); let x = -1.45; for (let i = 0; x < 1.1; i++) { const w = 0.35 + 0.5 * rnd(), q = 0.5 + 0.6 * rnd(), z = i % 2 ? 0.33 : -0.33, c = [0xf0ede4, 0x6f98b8, 0xd8a0a0, 0xf0ede4, 0xb0483c, 0x8fae8a][Math.floor(rnd() * 6)]; S.quad([x, 1.9 - q, z], [x + w, 1.9 - q, z], [x + w, 1.9, z], [x, 1.9, z], c, K.LINEN, rnd(), 1, [0.35, 0.35, 0, 0]); x += w + 0.14; } }
      else if (what === 'pool') { const p = lie(0.9); if (!p) continue; S.at(...spot(l, ...p), 0); S.cyl(0, 0, 0, 0.26, 0.82, 0.88, 12, [0x4f9ad0, 0xe07a90, 0x58b8a8][l.seed % 3], K.SUMMER, false); S.cyl(0, 0, 0.18, 0.2, 0.83, 0.83, 12, 0x8fd0e4, K.SUMMER); }
      else if (what === 'fire') { const p = lie(1.7); if (!p) continue; S.at(...spot(l, ...p), 0); S.cyl(0, 0, 0, 0.30, 0.52, 0.48, 9, 0x8f897c, K.PAINT, false); S.cyl(0, 0, 0.12, 0.14, 0.44, 0.44, 9, 0x2a2725, K.GRAVEL); const c = [0x7a5a40, 0xf0ede4, 0x3f6f8c][l.seed % 3]; for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.5, [x, z] = spot(l, ...p); S.at(x + Math.cos(a) * 1.35, z - Math.sin(a) * 1.35, a + Math.PI); chair(c); } post(p[0], p[1], 0.5, 0.35); }
      else if (what === 'chairs') { for (let i = 0; i < 2; i++) { const p = lie(0.5); if (!p) continue; S.at(...spot(l, ...p), l.a + (rnd() - 0.5) * 1.5); chair([0x3f7a4c, 0xf0ede4, 0xb0483c, 0x4f86a8][l.seed % 4]); } }
      else if (what === 'snowman') { const p = lie(0.6); if (!p) continue; S.at(...spot(l, ...p), l.a + Math.PI + rnd()); snowman(rnd()); }
    }
  }
  /** Everything a fence ends at: houses that stand on the ground, steps, porches, trunks, poles and lamps. What is put into the yards comes with raise(). */
  function barriers() {
    const T = new Stops(), pz0 = a.pz0, bgmed = a.bgmed;
    for (let b = 0; b < (bstyle?.length ?? 0); b++) if (bstyle[b] !== STYLE.CANOPY) for (let q = bp0[b]; q < bp0[b + 1]; q++) if (pz0[q] <= bgmed[b] + 200) T.ring(Array.from({ length: pr0[q + 1] - pr0[q] }, (_, r) => Float32Array.from(vxy.subarray(rv0[pr0[q] + r] * 2, rv0[pr0[q] + r + 1] * 2), (v) => mid + v * 0.01)));
    for (let k = 0; k < steps.length; k += STOOP.n) T.box(steps[k], steps[k + 1], steps[k + 2], 0, steps[k + 6] + (steps[k + 5] - 1) * steps[k + 7], -steps[k + 8] / 2, steps[k + 8] / 2);
    for (let k = 0; k < pads.length; k += 9) T.box(pads[k], pads[k + 1], pads[k + 2], pads[k + 3], pads[k + 4], pads[k + 5], pads[k + 6]);
    for (let k = 0; k < feet.length; k += 7) T.box(feet[k], feet[k + 1], feet[k + 2], feet[k + 3], feet[k + 4], feet[k + 5], feet[k + 6]);
    // A car gets out of its garage: before every door that has paving within six metres, see `gates` in look.ts.
    const G = (a as unknown as { gates?: Float32Array }).gates ?? []; for (let k = 0; k < G.length; k += 5) { let to = 0.25; while (to < 6 && !PUBLIC.has(at(G[k] + G[k + 2] * to, G[k + 1] + G[k + 3] * to))) to += 0.25; if (to < 6) T.box(G[k], G[k + 1], Math.atan2(-G[k + 3], G[k + 2]), 0, to + 0.3, -G[k + 4], G[k + 4], 0); }
    // Whoever comes out of a door gets to the next walk.
    for (const n of ways) { let to = n[4]; const paved = (d: number) => { const k = at(n[0] + n[2] * d, n[1] - n[3] * d); return WALK.has(k) || PUBLIC.has(k) || k === C.PARKING; }; while (to < 14 && !paved(to)) to += 0.25; T.box(n[0], n[1], Math.atan2(n[3], n[2]), n[4], to < 14 ? to + 0.3 : 8, -0.62, 0.62, 0); } // without a walk it is the first steps over the lawn that stay free
    return T;
  }
  /** Something thin that no gate may swing through. */
  function line_(A: P2, B: P2) { const l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (l > 0.05) stops.box(A[0], A[1], -Math.atan2(B[1] - A[1], B[0] - A[0]), 0, l, -0.02, 0.02, 0); }
  /** A gate leaf from its hinge to its free end. Where something is in the way it stands open further or less, and where it cannot stand at all there is none. */
  function hang(kind: number, A: P2, B: P2, h: number, tone: number) {
    const x = B[0] - A[0], z = B[1] - A[1];
    for (const w of [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1]) { const c = Math.cos(w), s = Math.sin(w), E: P2 = [A[0] + x * c - z * s, A[1] + x * s + z * c]; if (!stops.clear([A[0] + (E[0] - A[0]) * 0.15, A[1] + (E[1] - A[1]) * 0.15], E) || !stops.clear([E[0] - (E[1] - A[1]) * 0.42, E[1] + (E[0] - A[0]) * 0.42], [E[0] + (E[1] - A[1]) * 0.42, E[1] - (E[0] - A[0]) * 0.42]) /* nor close beside another fence */ || PUBLIC.has(at(...E))) continue; draw(S, kind === FENCE.BRICK || kind === FENCE.STONE || kind === FENCE.BRICKIRON ? FENCE.PLAIN : kind, [A, E], h, tone); line_(A, E); return true; }
    return false;
  }
  /** No fence along the street ends on the open lawn: where the neighbor has none that begins there, it turns to the house. */
  function turns() {
    for (const f of maybe) { const c = f.B[0] - f.A[0], s = f.B[1] - f.A[1], l = Math.hypot(c, s); if (!up.some(({ A, B }) => { for (const [p, q] of [[A, B], [B, A]]) if (Math.hypot(p[0] - f.A[0], p[1] - f.A[1]) < 1.2 && Math.abs((q[0] - p[0]) * c + (q[1] - p[1]) * s) > 0.8 * l * Math.hypot(q[0] - p[0], q[1] - p[1])) return true; return false; })) up.push(f); }
  }
  /** Cuts every fence where something stands or a walk runs, and lets it reach what is close before its end: a wall, steps, or the fence next door. */
  function fit() {
    for (let k = 0; k < posts.length; k += 5) stops.post(posts[k], posts[k + 1], posts[k + 2]);
    const REACH = 0.7, kept: Line[] = [];
    // The ends of neighbors meet.
    const ends: { f: Line; e: 0 | 1 }[] = up.flatMap((f): { f: Line; e: 0 | 1 }[] => (f.set ? [] : [{ f, e: 0 }, { f, e: 1 }])), cell = new Map<number, typeof ends>(), P = (q: { f: Line; e: 0 | 1 }) => (q.e ? q.f.B : q.f.A), key = (x: number, z: number) => Math.floor(z) * 512 + Math.floor(x);
    for (const q of ends) { const k = key(...P(q)), c = cell.get(k); if (c) c.push(q); else cell.set(k, [q]); }
    const met = new Set<object>();
    for (const q of ends) {
      const [x, z] = P(q); if (met.has(q)) continue; let best: typeof q | null = null, d = REACH;
      for (const j of [-1, 0, 1]) for (const i of [-1, 0, 1]) for (const o of cell.get(key(x + i, z + j)) ?? []) { const [u, v] = P(o), l = Math.hypot(u - x, v - z); if (o.f !== q.f && l < d && !(q.f.gate?.[q.e] && o.f.gate?.[o.e])) { d = l; best = o; } }
      if (!best) continue; const [u, v] = P(best), M: P2 = q.f.gate?.[q.e] || met.has(q) ? [x, z] : best.f.gate?.[best.e] || met.has(best) ? [u, v] : [(x + u) / 2, (z + v) / 2];
      for (const o of [q, best]) { if (o.f.gate?.[o.e]) continue; if (Math.hypot(o.f.B[0] - o.f.A[0], o.f.B[1] - o.f.A[1]) < 1.4) continue; if (o.e) o.f.B = M; else o.f.A = M; met.add(o); }
    }
    for (const f of up) {
      const L = Math.hypot(f.B[0] - f.A[0], f.B[1] - f.A[1]); if (L < 0.05) continue;
      const ux = (f.B[0] - f.A[0]) / L, uz = (f.B[1] - f.A[1]) / L, on = (t: number): P2 => [f.A[0] + ux * t, f.A[1] + uz * t];
      if (f.set && L < 1.35 && !stops.clear(f.A, f.B)) continue; // a gate of the map, which stands open somewhere else or not at all
      const thick = f.kind === FENCE.BRICK || f.kind === FENCE.STONE || f.kind === FENCE.BRICKIRON ? 0.18 : 0; let parts = stops.free(f.A, f.B, thick);
      // Off the public walk: a quarter of a metre may be the grain of the map.
      if (!f.rim) parts = parts.flatMap(([a, b]) => { const out: P2[] = []; let from = a; const n = Math.max(1, Math.ceil((b - a) / 0.25)); for (let i = 0; i < n; i++) { const t = a + ((i + 0.5) * (b - a)) / n, [x, z] = on(t); if ((thick ? [-0.17, 0.17] : [0]).some((m) => [m, m + 0.3, m - 0.3].every((o) => PUBLIC.has(at(x - uz * o, z + ux * o)))) || !f.set && tight(x, z, -uz, ux)) { const s = a + (i * (b - a)) / n; if (s > from) out.push([from, s]); from = a + ((i + 1) * (b - a)) / n; } } if (b > from) out.push([from, b]); return out; });
      const reach = (P: P2, s: 1 | -1) => { const far: P2 = [P[0] + ux * s * REACH, P[1] + uz * s * REACH], g = stops.free(P, far); return g.length && g[0][0] < 1e-6 && g[0][1] < REACH - 1e-6 ? g[0][1] : 0; }; // to what stands close before the end
      for (const [a, b] of parts) {
        const first = a < 1e-6, end = b > L - 1e-6; if (b - a < (first && end ? 0.25 : 0.6)) continue;
        const A = first ? f.A : on(a), B = end ? f.B : on(b), g = f.gate, more0 = first && !f.set && !g?.[0] ? reach(A, -1) : 0, more1 = end && !f.set && !g?.[1] ? reach(B, 1) : 0;
        kept.push(first && end && !more0 && !more1 ? f : { ...f, A: more0 ? on(-more0) : A, B: more1 ? on(L + more1) : B, leaf: first ? f.leaf : undefined, gate: [!!g?.[0] || !first, !!g?.[1] || !end], at: [first ? f.at?.[0] : undefined, end ? f.at?.[1] : undefined] });
      }
    }
    up.length = 0; up.push(...kept);
  }
  /** Is this between two houses so close to each other that a fence would stop whoever walks there? (nx, nz) leads across. */
  function tight(x: number, z: number, nx: number, nz: number) { const g = stops.around([x, z], nx, nz, 1.7); return !!g && g[0] + g[1] < 1.9; }

  /** Lots of houses that stand at an angle to each other overlap. Where two fences would run in one line, the first one stays and the other ends there. */
  function single() {
    const TAIL = 1.6, cell = 8, near = new Map<number, number[]>(), key = (x: number, z: number) => Math.floor(z / cell) * 4096 + Math.floor(x / cell), kept: typeof up = [];
    for (const f of up) {
      let parts: [number, number][] = [[0, Math.hypot(f.B[0] - f.A[0], f.B[1] - f.A[1])]]; const L = parts[0][1], ux = (f.B[0] - f.A[0]) / L, uz = (f.B[1] - f.A[1]) / L, seen = new Set<number>(), cells = new Set<number>(), /** Ends that go over to the fence beside. */ to = new Map<number, P2>();
      for (let s = 0; s <= L + 3.9; s += 4) { const q = Math.min(s, L); cells.add(key(f.A[0] + ux * q, f.A[1] + uz * q)); }
      if (L > (f.set ? 1.4 : 0)) for (const c of cells) for (const d of [0, 1, -1, 4096, -4096]) for (const g of near.get(c + d) ?? []) {
        if (seen.has(g)) continue; seen.add(g); const { A, B } = kept[g], on = (p: P2) => [(p[0] - f.A[0]) * ux + (p[1] - f.A[1]) * uz, (p[1] - f.A[1]) * ux - (p[0] - f.A[0]) * uz], [a, da] = on(A), [b, db] = on(B), l = Math.abs(b - a), G = Math.hypot(B[0] - A[0], B[1] - A[1]), lim = f.set ? 0.4 : 0.9;
        if (l < 0.9 * G) { // across it: neither of them goes on for a mere step behind the other
          if (da * db >= 0) continue; const m = da / (da - db), t = a + (b - a) * m; if (t < 0.02 || t > L - 0.02) continue;
          if (t < TAIL && !f.gate?.[0] && !f.set) parts = parts.map(([u, v]): P2 => [Math.max(u, t), v]).filter(([u, v]) => v - u > 0.4); else if (L - t < TAIL && !f.gate?.[1] && !f.set) parts = parts.map(([u, v]): P2 => [u, Math.min(v, t)]).filter(([u, v]) => v - u > 0.4);
          const q = kept[g], M: P2 = [f.A[0] + ux * t, f.A[1] + uz * t]; if (q.set || G < 2 * TAIL) continue;
          if (m * G < TAIL && m * G > 0.02 && !q.gate?.[0]) kept[g] = { ...q, A: M, leaf: undefined, at: [undefined, q.at?.[1]] }; else if ((1 - m) * G < TAIL && (1 - m) * G > 0.02 && !q.gate?.[1]) kept[g] = { ...q, B: M, at: [q.at?.[0], undefined] };
          continue;
        }
        let lo = Math.max(0, Math.min(a, b)), hi = Math.min(L, Math.max(a, b)); if (hi - lo < 0.3) continue;
        const k = (db - da) / (b - a || 1), off = (t: number) => da + k * (t - a); // beside it: only as far as they are close
        if (Math.abs(k) > 1e-6) { const p = a + (-lim - da) / k, q = a + (lim - da) / k; lo = Math.max(lo, Math.min(p, q)); hi = Math.min(hi, Math.max(p, q)); } else if (Math.abs(da) > lim) continue;
        if (hi - lo < 0.3) continue;
        const on_ = (t: number): P2 => [f.A[0] + ux * t - uz * off(t), f.A[1] + uz * t + ux * off(t)];
        parts = parts.flatMap(([u, v]): P2[] => { if (hi <= u || lo >= v) return [[u, v]]; if (lo - u > 1.5) to.set(lo, on_(lo)); if (v - hi > 1.5) to.set(hi, on_(hi)); return [[u, lo], [hi, v]]; }).filter(([u, v]) => v - u > 0.4);
      }
      for (const [u, v] of parts) { const at_ = (t: number): [number, number] => [f.A[0] + ux * t, f.A[1] + uz * t], g = kept.push(u === 0 && v === L ? f : { ...f, A: to.get(u) ?? at_(u), B: to.get(v) ?? at_(v), leaf: u === 0 ? f.leaf : undefined, at: [u === 0 ? f.at?.[0] : undefined, v === L ? f.at?.[1] : undefined] }) - 1; for (let s = u; s <= v + 3.9; s += 4) { const [x, z] = at_(Math.min(s, v)), k = key(x, z), l = near.get(k); l ? l[l.length - 1] !== g && l.push(g) : near.set(k, [g]); } }
    }
    // A single panel that holds on to nothing is no fence, and a short one between steps and the open lawn is none either.
    const near_ = (x: number, z: number, o: Line) => { const dx = o.B[0] - o.A[0], dz = o.B[1] - o.A[1], t = clamp(((x - o.A[0]) * dx + (z - o.A[1]) * dz) / (dx * dx + dz * dz || 1)); return Math.hypot(o.A[0] + dx * t - x, o.A[1] + dz * t - z) < 0.35; };
    const fence_ = (f: Line, [x, z]: P2) => x < 1.5 || z < 1.5 || x > size - 1.5 || z > size - 1.5 || [0, 1, -1, 4096, -4096].some((d) => (near.get(key(x, z) + d) ?? []).some((g) => kept[g] !== f && near_(x, z, kept[g]))), wall_ = ([x, z]: P2) => !stops.clear([x - 0.4, z], [x + 0.4, z]) || !stops.clear([x, z - 0.4], [x, z + 0.4]);
    const holds = (f: Line) => { const l = Math.hypot(f.B[0] - f.A[0], f.B[1] - f.A[1]); if (l > 1.7 || fence_(f, f.A) || fence_(f, f.B)) return true; /* a leaf that stands open hangs on a fence too */ const a = wall_(f.A), b = wall_(f.B); return l > 1.5 ? a || b : a && (b || !!f.gate?.[1]) || b && !!f.gate?.[0]; };
    // Neither is a scrap of five metres that touches nothing at all: no wall, no fence by hand, no other fence.
    const good = kept.map(holds), up_ = kept.map((_, i) => i), root = (i: number) => { while (up_[i] !== i) i = up_[i] = up_[up_[i]]; return i; }, long = new Map<number, number>(), tied = new Set<number>();
    kept.forEach((f, i) => { if (good[i]) for (const [x, z] of [f.A, f.B]) for (const d of [0, 1, -1, 4096, -4096]) for (const g of near.get(key(x, z) + d) ?? []) if (g !== i && good[g] && near_(x, z, kept[g])) up_[root(i)] = root(g); });
    const edge_ = ([x, z]: P2) => x < 1.5 || z < 1.5 || x > size - 1.5 || z > size - 1.5, wide = ([x, z]: P2) => stops.held(x, z, 0.8), front = (k: number) => k === FENCE.IRON || k === FENCE.PLAIN || k === FENCE.PICKET || k === FENCE.BRICKIRON;
    kept.forEach((f, i) => { if (!good[i]) return; const r = root(i); long.set(r, (long.get(r) ?? 0) + Math.hypot(f.B[0] - f.A[0], f.B[1] - f.A[1])); if (edge_(f.A) || edge_(f.B) || made(...f.A) || made(...f.B) || wide(f.A) || wide(f.B) || front(f.kind) && (f.leaf || f.gate?.[0] || f.gate?.[1])) tied.add(r); });
    up.length = 0; up.push(...kept.filter((_, i) => good[i] && (tied.has(root(i)) || long.get(root(i))! > 5)));
  }

  /** Puts up the fences, but nobody gets locked in: people a metre wide spread from every street, walk and alley over the block, and where they come to a
   *  fence with a yard behind it that nobody has reached, a gate stands open in it. If there is no room for a gate, that fence is left out, unless one can jump it. */
  function raise() {
    if (!up.length) return;
    turns(); fit(); single();
    const N = 512, { fence, todo, state, wall } = SCRATCH; fence.fill(-1); state.fill(0); wall.set(cls);
    const lines = up.map(({ A, B, h }, f) => { const n = h < 0.56 ? -1 : Math.ceil(Math.hypot(A[0] - B[0], A[1] - B[1]) * 5), out: number[] = []; for (let k = 0; k <= n; k++) { const i = Math.floor((A[0] + ((B[0] - A[0]) * k) / n) * 2), j = Math.floor((A[1] + ((B[1] - A[1]) * k) / n) * 2), o = j * N + i; if (i > 2 && j > 2 && i < N - 3 && j < N - 3 && out[out.length - 1] !== o) { out.push(o); fence[o] = f; } } return out; });
    /** Room for a person on the four cells from o on, half a metre each: 0 none, 1 room, 2 room that somebody has reached. */
    const look = (o: number) => { state[o] = wall[o] === C.BUILDING || wall[o + 1] === C.BUILDING || wall[o + N] === C.BUILDING || wall[o + N + 1] === C.BUILDING ? 0 : state[o] || 1; };
    const room = (o: number) => state[o] === 1;
    for (const l of lines) for (const o of l) wall[o] = C.BUILDING;
    // Everybody starts from hard ground. What lies beyond the border of the chunk nobody knows here, so a yard has to have its way out on this side.
    // Once down and once up the raster reaches nearly everything, the rest goes from cell to cell.
    let n = 0; const go = (o: number) => { if (state[o] === 1) { state[o] = 2; todo[n++] = o; } };
    for (let j = 0; j < N - 1; j++) for (let o = j * N, e = o + N - 1, was = wall[o] === C.BUILDING || wall[o + N] === C.BUILDING, left = 0; o < e; o++) {
      const now = wall[o + 1] === C.BUILDING || wall[o + N + 1] === C.BUILDING;
      left = was || now ? 0 : left === 2 || !SOFT.has(cls[o]) || (j && state[o - N] === 2) ? 2 : 1; if (left) state[o] = left;
      was = now;
    }
    for (let o = N * N - N - 1; o >= 0; o--) { const v = state[o]; if (!v) continue; const r = state[o + 1], d = state[o + N]; if (v === 1) { if (r !== 2 && d !== 2) continue; state[o] = 2; } if (r === 1) go(o + 1); if (d === 1) go(o + N); }
    const spread = () => { for (let k = 0; k < n; k++) { const o = todo[k]; if (o % N) go(o - 1); go(o + 1); go(o - N); go(o + N); } n = 0; };
    spread();
    /** At least six square metres nobody has reached, from here on. */
    const yard = (o: number) => { const seen = new Set([o]), Q = [o]; for (let k = 0; k < Q.length && Q.length < 24; k++) for (const d of [-1, 1, -N, N]) { const q = Q[k] + d; if (room(q) && !seen.has(q)) { seen.add(q); Q.push(q); } } return Q.length >= 24; };
    const side = [-2, 1, -N - 2, 1 - N, -2 * N, N, -2 * N - 1, N - 1], down = new Set<number>(), gates = new Map<number, number[]>();
    const away = (f: number, l: number[]) => { for (const o of l) if (fence[o] === f) { fence[o] = -1; wall[o] = cls[o]; } for (const o of l) for (const d of [0, -1, -N, -N - 1]) look(o + d); for (const o of l) for (const d of side) if (state[o + d] === 2) todo[n++] = o + d; spread(); };
    for (let again = true, round = 0; again && round < 6; round++) {
      again = false;
      lines.forEach((l, f) => {
        if (down.has(f) || !l.some((o) => side.some((d) => state[o + d] === 2)) || !l.some((o) => side.some((d) => room(o + d) && yard(o + d)))) return;
        // Four cells side by side where somebody has come to one side and the yard is on the other.
        let k = -1, bd = 1e9; for (let i = 2; i + 5 < l.length; i++) { const far = Math.abs(i + 1.5 - l.length / 2), m = [l[i + 1], l[i + 2]]; if (far < bd && m.every((o) => side.some((d) => state[o + d] === 2) && side.some((d) => room(o + d)))) { k = i; bd = far; } }
        if (k >= 0 && gates.has(f) && l.length < 14 && !up[f].set) k = -1; // a short one with two gates is no fence
        if (k >= 0) { away(f, l.slice(k, k + 4)); gates.set(f, [...(gates.get(f) ?? []), l[k + 1], l[k + 2]]); again = true; if (!l.some((o) => side.some((d) => room(o + d) && yard(o + d)))) return; }
        if (up[f].h > 1.25 && !up[f].set) { down.add(f); again = true; away(f, l); }
      });
    }
    // Yards that nobody has reached even so may have their way out beyond the border. Nothing that one cannot jump stands at them either.
    lines.forEach((l, f) => { if (!down.has(f) && up[f].h > 1.25 && !up[f].set && l.some((o) => side.some((d) => room(o + d) && yard(o + d)))) down.add(f); });
    up.forEach(({ A, B }, f) => { if (!down.has(f)) line_(A, B); });
    up.forEach(({ A, B, h, kind, tone, brick, leaf, at: by }, f) => {
      if (down.has(f)) return;
      if (leaf) hang(kind, ...leaf, h, tone); by?.[0]?.(); by?.[1]?.();
      const long = Math.hypot(B[0] - A[0], B[1] - A[1]), p = (t: number): [number, number] => [A[0] + ((B[0] - A[0]) * t) / long, A[1] + ((B[1] - A[1]) * t) / long], G = gates.get(f) ?? [], cuts: number[] = [];
      for (let i = 0; i < G.length; i += 2) cuts.push(((((G[i] % N) + (G[i + 1] % N) + 1) / 4 - A[0]) * (B[0] - A[0]) + ((((G[i] / N) | 0) + ((G[i + 1] / N) | 0) + 1) / 4 - A[1]) * (B[1] - A[1])) / long);
      if (cuts.length && cuts.sort((a, b) => a - b).every((t, i) => t - (i ? cuts[i - 1] + 1.6 : 0.8) <= 0.25) && long - cuts[cuts.length - 1] <= 1.05) return; // the gate takes all of it: no leaf without a fence
      let from = 0; for (const t of [...cuts, long + 0.8]) {
        const to = Math.min(long, t - 0.8); if (to - from > 0.25) { const a = p(from), b = p(to); draw(S, kind, [a, b], h, tone, brick); for (let i = 0, m = Math.max(1, Math.ceil((to - from) / 6)); i < m; i++) solid(p(from + ((to - from) * i) / m), p(from + ((to - from) * (i + 1)) / m), h, h > 1.5 && (kind === FENCE.BOARDS || kind === FENCE.PLANKS || kind === FENCE.BRICK || kind === FENCE.STONE)); }
        if (t < long) { const a = p(Math.max(0, t - 0.8)), u = (B[0] - A[0]) / long, v = (B[1] - A[1]) / long, s = SOFT.has(at(a[0] - v * 1.2, a[1] + u * 1.2)) ? 1 : -1, b: [number, number] = [a[0] - v * 1.1 * s, a[1] + u * 1.1 * s]; if (h < 2.2 && at(...b) !== C.BUILDING && !doorway(...b, 0.1)) hang(kind, a, b, h, tone); }
        from = t + 0.8;
      }
    });
  }
  /** Two rows of vegetables on a bed whose soil is `y` high, some on stakes. */
  function crops(hx: number, hz: number, y: number, rnd: () => number) { S.fine = true; const sort = rnd(); for (const z of [-hz * 0.5, hz * 0.5]) for (let x = -hx + 0.25; x < hx; x += 0.45) { S.sow(x, z, Q.CROP, sort < 0.4 ? 0.9 : 0.42, 38, rnd(), y); if (sort < 0.4) S.box(x, y, z, 0.025, 1.05, 0.025, 0xa98c6a, K.PAINT, 'b'); } }
  /** Shrubs with their flowers: twelve heads each. */
  function hydra(x: number, z: number, r: number, h: number, k: number) { S.bush(x, z, r, h, P.HYDRANGEA, k); S.sow(x, z, Q.MOPS, h * 1.04, 46, k, 0.001); S.sow(x, z, Q.MOPS, h * 0.97, 40, (k + 0.43) % 1, 0.001); }
  function roses(x: number, z: number, r: number, h: number, k: number) { S.bush(x, z, r, h, P.ROSE, k); S.sow(x, z, Q.ROSES, h * 1.06, 38, k, 0.001); S.sow(x, z, Q.ROSES, h * 0.98, 30, (k + 0.37) % 1, 0.001); }
  function grill() { S.cyl(0, 0, 0.62, 0.78, 0.16, 0.29, 8, 0x1f2224, K.PAINT, false); S.cyl(0, 0, 0.78, 0.97, 0.29, 0.10, 8, 0x26292b, K.GLOSS); for (const a of [0.5, 2.6, 4.7]) S.bar([Math.cos(a) * 0.12, 0.66, Math.sin(a) * 0.12], [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], 0.03, 0x8b9090); S.box(0, 0.97, 0, 0.12, 0.04, 0.04, 0x9a7754, K.PAINT, ''); }
  function umbrella(k: number) { const c = [0xc9b89a, 0x3f7a6a, 0xb0483c, 0x3a5f86][Math.floor(k * 4) % 4]; S.box(0, 0.7, 0, 0.045, 1.65, 0.045, 0xb8b2a4, K.SUMMER, 'tb'); S.cyl(0, 0, 1.98, 2.42, 1.35, 0.02, 8, c, K.SUMMER, false); }

  /** Gardens the map knows. Whatever lies in this chunk is planted here, the rest by its neighbors. */
  function gardens(G: Greens) {
    const mine = (x: number, z: number) => x > 0 && z > 0 && x < size && z < size && SOFT.has(at(x, z)) && !shut(x, z) && !doorway(x, z, 0.6);
    for (const { kind, turn, id, ring, box: [u0, u1, v0, v1] } of G.gardens) {
      const c = Math.cos(turn), s = Math.sin(turn), mx = (u0 + u1) / 2, mz = (v0 + v1) / 2, R = Math.hypot(u1 - u0, v1 - v0) / 2, inside = (x: number, z: number, d = 0) => inRing(ring, x, z) && (!d || [[d, 0], [-d, 0], [0, d], [0, -d]].every(([a, b]) => inRing(ring, x + a, z + b)));
      /** Spots on a grid turned with the garden: f(x, z, a number of the spot, its row and column). */
      const grid = (du: number, dv: number, f: (x: number, z: number, k: number, i: number, j: number) => void) => { for (let i = -Math.ceil(R / du); i <= R / du; i++) for (let j = -Math.ceil(R / dv); j <= R / dv; j++) { const a = i * du, b = j * dv, x = mx + a * c + b * s, z = mz - a * s + b * c; if (x > 0 && z > 0 && x < size && z < size && inside(x, z) && mine(x, z)) f(x, z, hash(id * 977 + i, j * 31 + id), i, j); } };
      if (kind === 2) { // plots: raised beds in rows with chips between them, a shed, a bench, a barrel
        let shed = false;
        const rnd = dice(id * 7919 + 1);
        grid(3.5, 2.1, (x, z, k) => {
          if (!inside(x, z, 0.9) || trunk(x, z, 1.5)) return;
          S.at(x, z, turn);
          if (!shed && k > 0.90) { shed = true; S.fine = false; S.box(0, -0.1, 0, 1.7, 2.0, 1.4, 0x7f9484, K.BOARDS, 'bt'); S.quad([-0.95, 1.8, 0.85], [0.95, 1.8, 0.85], [0.95, 2.25, -0.85], [-0.95, 2.25, -0.85], 0x5b5a5e); for (const q of [-0.85, 0.85]) S.quad([q, 1.85, -0.7], [q, 1.85, 0.7], [q, 1.95, 0.7], [q, 2.2, -0.7], 0x7f9484); S.box(0.86, 0, 0, 0.03, 1.7, 0.75, 0xe6e1d6, K.PAINT, 'bk'); for (const e of [-0.3, 0.3]) { const [X, Z] = S.world(e, 0), y = L.y(x, z); posts.push(X, Z, 0.75, y - 0.1, y + 2); } S.at(x, z, turn); S.fine = true; S.cyl(-0.4, 1.0, 0, 0.85, 0.28, 0.28, 8, 0x2f4f6a); return; }
          if (k < 0.07) { S.fine = true; S.box(0, 0.42, 0, 1.4, 0.05, 0.36, 0x9a7754, K.PAINT, ''); for (const q of [-0.6, 0.6]) S.box(q, 0, 0, 0.06, 0.42, 0.30, 0x3f4645, K.PAINT, 'tb'); return; }
          S.fine = false; const wood = [0x8f6f4c, 0xa3855c, 0x7d6850][Math.floor(k * 90) % 3], h = 0.26 + 0.14 * ((k * 17) % 1);
          S.box(0, -0.06, 0, 2.4, h + 0.06, 1.05, wood, K.PAINT, 'bt'); S.quad([-1.15, h - 0.05, 0.47], [1.15, h - 0.05, 0.47], [1.15, h - 0.05, -0.47], [-1.15, h - 0.05, -0.47], 0x4a3524, K.GRAVEL);
          if (k < 0.72) crops(1.1, 0.44, h - 0.05, rnd); else for (const q of [-0.7, 0, 0.7]) S.sow(q, 0, Q.DAISY, 0.75, 44, (k + q) % 1, h - 0.05);
          if (k > 0.55 && k < 0.72) { S.fine = true; for (const q of [-0.8, 0.8]) { S.bar([q, h, -0.3], [q, 1.75, 0], 0.03, 0xa98c6a); S.bar([q, h, 0.3], [q, 1.75, 0], 0.03, 0xa98c6a); } S.bar([-0.85, 1.75, 0], [0.85, 1.75, 0], 0.03, 0xa98c6a); }
          beds.push(x, z, turn, 1.7, 1.0);
        });
      } else if (kind === 4) { // a small farm: rows of one crop each
        grid(0.55, 1.1, (x, z, k, _i, j) => { if (trunk(x, z, 1)) return; const row = hash(j, id); S.at(x, z, turn); S.sow(0, 0, Q.CROP, row < 0.4 ? 0.95 : 0.42, 52, k); beds.push(x, z, turn, 0.4, 0.30); });
      } else { // drifts of shrubs between flowers; those are among the small plants, see sprigs.ts
        const show = kind === 1, step = show ? 2.3 : 1.7;
        grid(step, step, (x, z, k) => {
          const X = x + (hash(Math.round(x0 + x) * 3, Math.round(z0 + z)) - 0.5) * step * 0.7, Z = z + (hash(Math.round(z0 + z) * 5, Math.round(x0 + x)) - 0.5) * step * 0.7;
          if (!bloomy(x0 + X, z0 + Z, kind) || !mine(X, Z) || !inside(X, Z, 0.45) || trunk(X, Z, 0.9) || curbed(X, Z, 0.8)) return;
          beds.push(X, Z, 0, step * 0.55, step * 0.55); if (k > (show ? 0.62 : 0.55)) return;
          const kin = hash(Math.floor((x0 + X) / 7), Math.floor((z0 + Z) / 7) + id); S.at(X, Z, k * 6); S.fine = false;
          if (kin < 0.26) hydra(0, 0, 0.55, 0.85 + 0.3 * k, k); else if (kin < 0.46) roses(0, 0, 0.48, 0.8, k);
          else if (kin < 0.62) S.bush(0, 0, 0.55, 0.65 + 0.3 * k, P.BOX, k); else if (kin < 0.80) S.sow(0, 0, Q.PLUME, 1.1 + 0.5 * k, 90, k); else S.bush(0, 0, 0.8, 1.3 + 0.6 * k, P.SHRUB, k);
        });
      }
    }
    for (const L of G.hedges) for (let i = 0; i + 1 < L.length; i++) { // cut at the border of the chunk
      const [ax, az] = L[i], [bx, bz] = L[i + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 3)); S.fine = false;
      for (let k = 0; k < n; k++) { const e = (t: number): [number, number] => [ax + ((bx - ax) * t) / n, az + ((bz - az) * t) / n], A = e(k), B = e(k + 1), x = (A[0] + B[0]) / 2, z = (A[1] + B[1]) / 2; if (mine(x, z) && !trunk(x, z, 1.2) && !KERB.has(at(x, z)) && !WALK.has(at(x, z))) { S.hedge([A, B], 0.8, 0.95, P.BOX, hash(i, k)); solid(A, B, 0.9); } }
    }
    for (const [k, x, z] of G.things) {
      if (shut(x, z) || trunk(x, z, 0.9) || curbed(x, z, 0.8)) continue; // the map has it where the pavement is wider in truth
      const own = hash(Math.round(x0 + x), Math.round(z0 + z)); S.at(x, z, own * 3.14); S.fine = false;
      if (k === 0) { S.box(0, 0.72, 0, 0.76, 0.05, 1.8, 0x9a7754, K.PAINT, ''); for (const q of [-0.68, 0.68]) S.box(q, 0.42, 0, 0.26, 0.05, 1.8, 0x9a7754, K.PAINT, ''); for (const q of [-0.6, 0.6]) { S.bar([-0.66, 0, q], [0.24, 0.72, q], 0.07, 0x8a6a48); S.bar([0.66, 0, q], [-0.24, 0.72, q], 0.07, 0x8a6a48); S.bar([-0.74, 0.38, q], [0.74, 0.38, q], 0.06, 0x8a6a48); } posts.push(x, z, 0.75, L.y(x, z) - 0.1, L.y(x, z) + 0.76); }
      else if (k === 1) { S.box(0, 0, 0, 0.9, 0.55, 0.9, 0xb0a998, K.WALL, 'b'); S.bush(0, 0, 0.42, 0.7, P.POT, own, 0.5); S.sow(0, 0, Q.POTTED, 0.62, 45, own, 0.5); posts.push(x, z, 0.55, L.y(x, z) - 0.1, L.y(x, z) + 0.6); }
      else S.bush(0, 0, 0.8, 1.2, P.SHRUB, own);
    }
  }

  /** Does a walk run where a hedge from A to B would stand? */
  function paced(A: readonly [number, number], B: readonly [number, number]) { for (let q = 0; q <= 8; q++) if (WALK.has(at(A[0] + ((B[0] - A[0]) * q) / 8, A[1] + ((B[1] - A[1]) * q) / 8))) return true; return false; }
  /** Is a street or an alley within this distance? The map draws some gardens over the curb. */
  function curbed(x: number, z: number, r: number) { for (let q = 0; q < 8; q++) if (KERB.has(at(x + r * Math.cos(q * 0.785), z + r * Math.sin(q * 0.785)))) return true; return KERB.has(at(x, z)); }
  /** Around street trees: soil and a low fence where the walk is paved, sometimes flowers or stones on the strip along the curb. A pit lies along the curb, and its fence leaves room to pass. */
  function pits() {
    for (let i = 0; i < trees.n; i++) {
      const x = trees.m[i * 16 + 12], z = trees.m[i * 16 + 14], h = trees.m[i * 16 + 5], k = at(x, z), r = Math.min(0.42, 0.1 + h * 0.018), own = hash(Math.round(x0 + x) + 5, Math.round(z0 + z) + 9), care = careAt(x0 + x, z0 + z), empty = (trees.state?.[i] ?? 0) > 1; // a stump, or nothing but the pit
      if (k < 0 || shut(x, z) || h < 3 && !empty) continue;
      // Which way the street is, and how far.
      const road = Math.min(3, trees.curb?.[i * 3] ?? 3), turn = road < 3 ? Math.atan2(-trees.curb![i * 3 + 2], trees.curb![i * 3 + 1]) : 0, paved = k === C.SIDEWALK || k === C.PLAZA || k === C.PAVED;
      let long = paved ? 0.75 + r * 0.6 : 0.70 + r; const front = Math.min(road < 3 ? 0.62 + r * 0.6 : long, road - 0.18), fits = front > r + 0.08;
      S.at(x, z, turn);
      const full = long; for (let q = 0; q < had.length; q += 5) { const dx = had[q] - x, dz = had[q + 1] - z; if (Math.abs(dx) + Math.abs(dz) > 2.6 || Math.hypot(dx, dz) < 0.05) continue; const c = Math.cos(turn), e = Math.sin(turn), u = dx * c - dz * e, v = Math.abs(dx * e + dz * c); if (u > -1 && u < 1) long = Math.min(long, v - had[q + 2] - 0.12); } // short of a hydrant or a lamp
      if (long < r + 0.1) continue;
      const on_ = (u: number, v: number) => at(...S.world(u, v)), clear_ = (d: number) => [-0.8, 0, 0.8].every((v) => { const c = on_(-d, v * long); return c === k || c > 0 && !paved && SOFT.has(c); });
      let back = road < 3 ? r + 0.42 : long; while (!paved && back > r + 0.12 && !clear_(back + 0.05)) back -= 0.08; // on a strip no farther than to the walk
      const pass = !paved || road >= 3 || [0.35, 0.8, 1.2, 1.5].every((d) => { const c = on_(-back - d, 0); return WALK.has(c) || SOFT.has(c); }), ends: [number, number][] = [[front, long], [front, -long], [-back, -long], [-back, long]];
      const low = (h: number) => { if (!pass || back < r + 0.12 || long < full) return; S.fine = false; S.at(x, z, turn); const q = [...ends, ends[0]].map(([u, v]) => S.world(u, v)); if (![-1, 0, 1].some((v) => { const c = on_(front - 0.4, v * long); if (KERB.has(c) || on_(front, v * long) === C.ALLEY) return true; const [X, Z] = S.world(front, v * long); return KERB.has(at(X, Z)) && [[0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]].every(([a, b]) => KERB.has(at(X + a, Z + b))); }) && q.every(([u, v], j) => { const c = j === 2 || j === 3 ? at(u, v) : on_(0, j === 1 ? -long : long); return c > 0 && !KERB.has(c) && (paved || SOFT.has(c)) && c !== C.BUILDING && !doorway(u, v, 0) && !trunk(u, v, 0.3); })) S.fence(q, h, K.IRON, IRON, own); };
      const grows = (u: number, v: number) => { const [X, Z] = S.world(u, v), c = at(X, Z); return paved ? Math.abs(v) < long && u < front && u > -back && c === k : SOFT.has(c); };
      if (paved) {
        // Away from a street all four corners count: beside an alley or a drive the pit gets smaller, or it would lie on the asphalt.
        const lies = (f: number) => (road < 3 ? [[0, long], [0, -long], [-back, long], [-back, -long]] : [[front, long], [front, -long], [-back, long], [-back, -long], [front, 0], [-back, 0], [0, long], [0, -long]]).every(([u, v]) => { const c = on_(u * f, v * f); return !(c > 0 && !WALK.has(c) && !SOFT.has(c)); }), f = lies(road < 3 ? 0.9 : 1) ? 1 : road < 3 ? 0 : [0.8, 0.62, 0.46].find((v) => lies(v) && v * long > r + 0.06) ?? 0;
        if (!fits || !f) continue;
        S.fine = false; S.slab(-back * f, front * f, -long * f, long * f, 0.025, 0x4a3626, K.GRAVEL);
        if (empty) continue;
        if (f === 1 && own < 0.35 + 0.3 * care) low(0.40);
        S.at(x, z, turn); S.fine = true;
        if (own < 0.45 * care + 0.1) for (let q = 0; q < 6; q++) { const a = q * 1.047 + own * 9, d = r + 0.32, u = Math.cos(a) * d, v = Math.sin(a) * d; if (grows(u, v)) S.sow(u, v, q % 2 ? Q.HOSTA : Q.BED, q % 2 ? 0.22 : 0.30, 36, (own + q * 0.17) % 1); }
      } else if (k === C.LAWN && road < 3 && !empty) {
        S.at(x, z, 0);
        if (own < 0.05 + 0.12 * care) { S.fine = true; for (let q = 0; q < 14; q++) { const a = q * 0.449 + own * 9, d = r + 0.48, u = Math.cos(a) * d, v = Math.sin(a) * d; if (grows(u, v)) S.sow(u, v, q % 2 ? Q.BED : Q.HOSTA, q % 2 ? 0.28 : 0.24, 36, (own + q * 0.07) % 1); } }
        else if (own < 0.10 + 0.22 * care) { if (fits) low(0.38); }
        else if (own < 0.16 + 0.24 * care) { S.fine = true; for (let q = 0; q < 10; q++) { const a = q * 0.628; if (!grows(Math.cos(a) * (r + 0.72), Math.sin(a) * (r + 0.72))) continue; S.bush(Math.cos(a) * (r + 0.62), Math.sin(a) * (r + 0.62), 0.13, 0.15, 0, own + q * 0.1); recolor(K.PAINT, [0xb0a999, 0x9f988a, 0xc0b9aa][q % 3]); } }
      }
    }
  }
}
