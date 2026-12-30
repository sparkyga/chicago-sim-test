import type { Pack } from '../format';
import { STOOP } from '../collision';
import { CARS } from '../palette';
import { C } from '../classes';
import type { HeightGrid } from './ground';
import { P } from './props';
import { shopping } from '../shopping';
import { LANES, rims } from './rims';
import type { Laying } from './plan';
import type { DeckGrid } from '../decks';
import LISTED from '../trunks.json';

/** Where a trunk may stand. The survey has the middle of a crown from the air, a guess of a metre or two; walks, doors and walls are right. So the tree steps aside, to the nearest place that a crew of the city would
 *  have chosen: the strip between walk and curb, or on a paved walk close to the curb with room to pass. Whoever asks for a trunk (collisions, ground, gardens, pits, squirrels, the picture) gets it from
 *  buildTrees, which asks here, so all of them agree; what the tree is still follows from its place on the map (`home`). */
const set = (...k: number[]) => { const o = new Uint8Array(256); for (const c of k) o[c] = 1; return o; };
const PAVED = set(C.SIDEWALK, C.PLAZA, C.PAVED, C.CURB, C.TACTILE, C.REDBRICK, C.YELLOWBRICK, C.BRICKS), PATHS = set(C.PATH, C.TRAIL, C.STEPS, C.PIER, C.BOARDWALK, C.DECK);
const ROAD = set(C.STREET, C.HIGHWAY, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN, C.WALL), NEVER = set(C.STREET, C.HIGHWAY, C.PAINT_WHITE, C.PAINT_YELLOW, C.PAINT_GREEN, C.ALLEY, C.SERVICE, C.PARKING, C.LOT_PAINT, C.LAKE, C.RIVER, C.POND, C.POOL, C.COURT, C.COURT_PAINT, C.TRACK, C.TIES, C.PLATFORM, C.INFIELD, C.BUILDING);
/** Where the tree of a yard may stand. */
const EARTH = set(C.LAWN, C.GRASS, C.MEADOW, C.WOODS, C.FLOWERS, C.DIRT);
/** Where the skirt of a fir would be in the way: whatever one walks or drives on. */
const WAYS = set(C.SIDEWALK, C.PLAZA, C.PAVED, C.REDBRICK, C.YELLOWBRICK, C.BRICKS, C.PATH, C.TRAIL, C.STEPS, C.PIER, C.BOARDWALK, C.DECK, C.STREET, C.ALLEY, C.SERVICE, C.PARKING, C.LOT_PAINT);
/** What of the street furniture has a stem of so many metres: some of it is thin, and not solid. */
export const STEM: Record<number, number> = { [P.LAMP]: 0.14, [P.SIGNAL]: 0.15, [P.STOP]: 0.05, [P.BENCH]: 0.6, [P.BUS]: 0.05, [P.HYDRANT]: 0.16, [P.BIKERACK]: 0.35, [P.BIN]: 0.3, [P.MAILBOX]: 0.35, [P.POLE]: 0.17, [P.PAY]: 0.2, [P.SIGN]: 0.05, [P.PLANTER]: 0.5, [P.NEWS]: 0.24, [P.BOARD]: 0.3, [P.FLAG]: 0.1 };
/** Room to pass on a walk, and how far from the curb a trunk stands there: its near side, in metres. */
const PASS = 1.6, NEAR = 0.3, FAR = 0.62;
/** So much lawn lies between the trunk of a tree and the edge of a path in a park. */
const LEFT = 0.6;

/** Before the doors of garages, as look.ts has settled them (`gates`), or before every wall at an alley if nobody has: middle of the wall, the way out, half of the width, and how far it is to the alley. */
export function drives(a: Pack['a'], size: number): number[] {
  const { bstyle, bflag, bp0, pr0, rv0, vxy } = a, cls = a.cls as Uint8Array | undefined, out: number[] = [], c = size / 2, G = (a as unknown as { gates?: Float32Array }).gates; if (G) { for (let k = 0; k < G.length; k += 5) out.push(G[k], G[k + 1], G[k + 2], G[k + 3], G[k + 4], 3.7); return out; } if (!bstyle || !cls) return out;
  const kind = (x: number, z: number) => (x < 0 || z < 0 || x >= size || z >= size ? 0 : cls[Math.floor(z * 2) * 512 + Math.floor(x * 2)]);
  for (let b = 0; b < bstyle.length; b++) if (!bstyle[b] && !(bflag[b] & 4)) {
    const s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1]; let q = 0; for (let i = s, j = e - 1; i < e; j = i++) q += vxy[j * 2] * vxy[i * 2 + 1] - vxy[i * 2] * vxy[j * 2 + 1];
    for (let i = s; i < e; i++) {
      const j = i + 1 < e ? i + 1 : s, ax = vxy[i * 2] * 0.01, az = vxy[i * 2 + 1] * 0.01, dx = vxy[j * 2] * 0.01 - ax, dz = vxy[j * 2 + 1] * 0.01 - az, l = Math.hypot(dx, dz); if (l < 3.2) continue;
      const g = Math.sign(q), nx = (dz / l) * g, nz = (-dx / l) * g, x = c + ax + dx / 2, z = c + az + dz / 2, far = [1.2, 2.2, 3.2].find((o) => kind(x + nx * o, z + nz * o) === C.ALLEY); if (far) out.push(x, z, nx, nz, l / 2 - 0.3, far);
    }
  }
  return out;
}

export interface Curb { /** Metres to the nearest curb of a street, 99 if there is none within reach. */ d: number; /** The way to it. */ nx: number; nz: number }

export class Stands {
  private over: number[]; private curbs = new Map<number, number[]>(); private things = new Map<number, number[]>(); private walls = new Map<number, number[]>(); private mouths: number[];
  /** Where trunks stand already. */ private taken = new Map<number, number[]>();
  /** `plan`: the ground with the houses drawn in (plan.ts). `cars` five numbers each, `lines` fences of the map: ends in chunk metres. `shut`: a place made by hand that wants no trees. */
  private boards: Float32Array[]; private sills = new Map<number, number[]>();
  constructor(a: Pack['a'], private size: number, private plan: Uint8Array | null, private H: HeightGrid, posts: number[], private steps: number[], private doors: number[], private pads: number[], private feet: number[], private cars: Float32Array, lines: number[][], private shut: (x: number, z: number) => boolean, laid?: Laying[], private decks: DeckGrid | null = null, /** Walks from the doors to the sidewalk, as Leads lays them: eight numbers each. */ private leads: number[] = []) {
    this.over = (a as unknown as { over?: number[] }).over ?? [];
    const q = size / 65535, sk = a.sk as Uint16Array | undefined;
    if (sk) for (let o = 0; o < sk.length; o += 6) if (ROAD[sk[o + 5]] && sk[o + 4] !== C.WALL) this.line(this.curbs, sk[o] * q, sk[o + 1] * q, sk[o + 2] * q, sk[o + 3] * q, 0);
    if (a.px) for (let i = 0; i < a.px.length; i++) { const r = STEM[a.pt[i]]; if (r) this.point(this.things, a.px[i] * q, a.py[i] * q, r); }
    for (let i = 0; i < posts.length; i += 5) this.point(this.things, posts[i], posts[i + 1], posts[i + 2]);
    for (const [ax, az, bx, bz] of lines) this.line(this.walls, ax, az, bx, bz, 0);
    this.mouths = drives(a, size); this.border(a, q);
    for (const { ring: R, to } of laid ?? []) if (LANES.has(to[C.LAWN] ?? to[C.GRASS])) for (let i = 0, j = R.length - 2; i < R.length; j = i, i += 2) this.line(this.edges, R[j], R[j + 1], R[i], R[i + 1], 0);
    this.boards = (a as unknown as { porches?: Float32Array[] }).porches ?? []; for (const b of this.boards) for (let i = 0, j = 6; i < 8; j = i, i += 2) this.line(this.sills, b[j], b[j + 1], b[i], b[i + 1], 0);
    const [u, v] = (this.from = ((a as unknown as { at?: [number, number] }).at ?? [size / 2, size / 2]).map((w) => w - size / 2)); for (const [x, z, r = 0.25] of LISTED as number[][]) if (x > u - 2 && z > v - 2 && x < u + size + 2 && z < v + size + 2) { this.point(this.made, x - u, z - v, r); this.point(this.listed, x - u, z - v, 0.25); }
    const { bstyle, bp0, pr0, rv0, vxy, pz0, pz1 } = a, m = size / 2;
    if (bstyle) for (let b = 0; b < bstyle.length; b++) for (let k = bp0[b]; k < bp0[b + 1]; k++) for (let r = pr0[k]; r < pr0[k + 1]; r++) for (let i = rv0[r], e = rv0[r + 1], j = e - 1; i < e; j = i++) this.line(this.sides, m + vxy[j * 2] * 0.01, m + vxy[j * 2 + 1] * 0.01, m + vxy[i * 2] * 0.01, m + vxy[i * 2 + 1] * 0.01, pz1[k] * 0.01, pz0[k] * 0.01);
  }
  /** What stands in something made by hand or in a house of the next block, which only the finished game knows: src/world/trunks.json, written by tests/tools/trunks.mjs, a third number is how far around nobody may step to. */ private made = new Map<number, number[]>(); private listed = new Map<number, number[]>();
  /** Where the block begins in the world. */ private from: number[];
  private sides = new Map<number, number[]>();
  private point(m: Map<number, number[]>, x: number, z: number, r: number) { const k = Math.floor(z / 4) * 128 + Math.floor(x / 4), c = m.get(k); if (c) c.push(x, z, r); else m.set(k, [x, z, r]); }
  private line(m: Map<number, number[]>, ax: number, az: number, bx: number, bz: number, top: number, foot = 0) {
    const l = Math.hypot(bx - ax, bz - az); if (l < 0.02) return; let was = NaN;
    for (let i = 0, n = Math.ceil(l / 2); i <= n; i++) { const k = Math.floor((az + ((bz - az) * i) / n) / 4) * 128 + Math.floor((ax + ((bx - ax) * i) / n) / 4); if (k === was) continue; was = k; const c = m.get(k); if (c) c.push(ax, az, bx, bz, top, foot); else m.set(k, [ax, az, bx, bz, top, foot]); }
  }
  /** The edges of paths, from the ground itself: the sides that only one triangle of the same kind has. */ private edges = new Map<number, number[]>();
  private border(a: Pack['a'], q: number) { const L = rims(a, q); for (let k = 0; k < L.length; k += 4) this.line(this.edges, L[k], L[k + 1], L[k + 2], L[k + 3], 0); }
  at(x: number, z: number) { return !this.plan || x < 0 || z < 0 || x >= this.size || z >= this.size ? -1 : this.plan[((z * 2) | 0) * 512 + ((x * 2) | 0)]; }

  /** The nearest line of a list that is no farther than r: how far, and where on it. */
  private nearest(m: Map<number, number[]>, x: number, z: number, r: number, over = -Infinity): [number, number, number] | null {
    let best = r * r, out: [number, number, number] | null = null;
    for (let j = Math.floor((z - r) / 4); j <= Math.floor((z + r) / 4); j++) for (let i = Math.floor((x - r) / 4); i <= Math.floor((x + r) / 4); i++) {
      const c = m.get(j * 128 + i); if (!c) continue;
      for (let k = 0; k < c.length; k += 6) {
        if (c[k + 4] < over || c[k + 5] > over && over > -Infinity) continue;
        const ex = c[k + 2] - c[k], ez = c[k + 3] - c[k + 1], t = Math.max(0, Math.min(1, ((x - c[k]) * ex + (z - c[k + 1]) * ez) / (ex * ex + ez * ez))), X = c[k] + ex * t, Z = c[k + 1] + ez * t, d = (x - X) ** 2 + (z - Z) ** 2;
        if (d < best) { best = d; out = [Math.sqrt(d), X, Z]; }
      }
    }
    return out;
  }
  curb(x: number, z: number, r = 7): Curb { const c = this.nearest(this.curbs, x, z, r); if (!c) return { d: 99, nx: 1, nz: 0 }; const l = c[0] || 1; return { d: c[0], nx: (c[1] - x) / l, nz: (c[2] - z) / l }; }
  /** How far it is to a wall that stands at the height y, up to r. */
  wall(x: number, z: number, r: number, y: number) { return this.nearest(this.sides, x, z, r, y)?.[0] ?? r; }

  /** Is there a bridge or a track of the L over this spot, or a hand beside it? */
  private lid(x: number, z: number, r: number) { if (!this.decks) return false; const y = this.H.at(x, z) + 1.8; let is = false; for (const [u, v] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) this.decks.each(x + u, z + v, (Y) => { is ||= Y > y; }); return is; }
  /** How far a crown between the heights y0 and y1 may reach until it touches one, up to R. */
  span(x: number, z: number, R: number, y0: number, y1: number) { if (this.decks) for (let d = 0.5; d < R; d += 0.5) for (let q = 0; q < 12; q++) { let hit = false; this.decks.each(x + d * Math.cos(q * 0.5236), z + d * Math.sin(q * 0.5236), (Y) => { hit ||= Y > y0 - 3 && Y < y1; }); if (hit) return d; } return R; } // over the tracks there are trains

  /** The back porch that stands over this spot, with a hand of air around it. */
  porch(x: number, z: number) { for (const b of this.boards) if (Math.abs(x - b[0]) < 14 && Math.abs(z - b[1]) < 14) { let q = 0; for (let i = 0, j = 6; i < 8; j = i, i += 2) q += Math.sign((b[i] - b[j]) * (z - b[j + 1]) - (b[i + 1] - b[j + 1]) * (x - b[j])); if (Math.abs(q) === 4) return b; } return null; }
  /** How far it is to the next back porch, up to r. */
  rail(x: number, z: number, r: number) { return this.nearest(this.sills, x, z, r)?.[0] ?? r; }
  /** The survey saw a tree where the back porch is: it grows in the yard before it, at most five metres away, on open earth, and with room to walk between the two if there is any. Null if the yard has no such place. */
  yard(x: number, z: number, r: number): [number, number] | null {
    const b = this.porch(x, z); if (!b) return null; const l = Math.hypot(b[2] - b[0], b[3] - b[1]), nx = (b[2] - b[0]) / l, nz = (b[3] - b[1]) / l, all: [number, number, number][] = []; // out of the house
    for (let d = 0.6; d <= 5; d += 0.4) for (let q = 0; q < 24; q++) {
      const X = x + d * Math.cos(q * 0.2618), Z = z + d * Math.sin(q * 0.2618), out = (X - b[2]) * nx + (Z - b[3]) * nz; if (X < 0.6 || Z < 0.6 || X > this.size - 0.6 || Z > this.size - 0.6 || !EARTH[this.at(X, Z)] || out < -l) continue;
      const gap = this.rail(X, Z, 1.2), wall = this.wall(X, Z, 1.5, this.H.at(X, Z) + 1.5); all.push([d + (1.2 - gap) * 3 + (1.5 - wall) * 2 + (out < 0 ? 2 : 0), X, Z]);
    }
    all.sort((p, q) => p[0] - q[0]);
    for (const [, X, Z] of all) { if (!this.good(X, Z, r, false) || this.shut(X, Z) || this.hits(this.taken, X, Z, 2)) continue; let clear = true; for (let q = 0; q < 8 && clear; q++) clear = EARTH[this.at(X + (r + 0.3) * Math.cos(q * 0.7854), Z + (r + 0.3) * Math.sin(q * 0.7854))] > 0; if (clear && !this.between(x, z, X, Z)) return [X, Z]; }
    return null;
  }
  /** Does a fence of the map stand between two places? Then the other one is in somebody else's yard. */
  private between(ax: number, az: number, bx: number, bz: number) {
    const side = (px: number, pz: number, qx: number, qz: number, x: number, z: number) => (qx - px) * (z - pz) - (qz - pz) * (x - px) > 0;
    for (let i = 0, n = Math.ceil(Math.hypot(bx - ax, bz - az) / 2); i <= n; i++) { const X = ax + ((bx - ax) * i) / n, Z = az + ((bz - az) * i) / n; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const c = this.walls.get((Math.floor(Z / 4) + v) * 128 + Math.floor(X / 4) + u); if (c) for (let k = 0; k < c.length; k += 6) if (side(c[k], c[k + 1], c[k + 2], c[k + 3], ax, az) !== side(c[k], c[k + 1], c[k + 2], c[k + 3], bx, bz) && side(ax, az, bx, bz, c[k], c[k + 1]) !== side(ax, az, bx, bz, c[k + 2], c[k + 3])) return true; } }
    return false;
  }

  /** The first flight of steps that a trunk of radius r stands on or before. */
  private before(x: number, z: number, r: number, stay: boolean): boolean {
    const S = this.steps, D = this.doors, M = this.mouths;
    for (let k = 0; k < S.length; k += STOOP.n) {
      const dx = x - S[k], dz = z - S[k + 1]; if (Math.abs(dx) + Math.abs(dz) > 8) continue;
      const c = Math.cos(S[k + 2]), s = Math.sin(S[k + 2]), d = dx * c - dz * s, w = dx * s + dz * c, foot = S[k + 6] + (S[k + 5] - 1) * S[k + 7] + 0.7 + r;
      if (S[k + 9] ? d > -r && d < foot + 0.6 && Math.abs(w) < S[k + 8] / 2 + r + 0.7 : d > 0 && (d < foot && Math.abs(w) < STOOP.width / 2 + r + 0.1 || d < 5.5 && Math.abs(w) < 0.65 + r)) return true; // the steps, and the walk that leads to them
    }
    for (let k = 0; k < D.length; k += 4) {
      const dx = x - D[k], dz = z - D[k + 1]; if (!D[k + 3] || Math.abs(dx) + Math.abs(dz) > 8) continue;
      const c = Math.cos(D[k + 2]), s = Math.sin(D[k + 2]), d = dx * c - dz * s; if (d > -0.3 && d < Math.min(5, Math.max(2.5, D[k + 3])) && Math.abs(dx * s + dz * c) < r + 0.55) return true;
    }
    for (let k = 0, W = this.leads; k < W.length; k += 8) { // the walk itself, however long and wherever it bends
      const ax = (W[k] + W[k + 6]) / 2, az = (W[k + 1] + W[k + 7]) / 2, ex = (W[k + 2] + W[k + 4]) / 2 - ax, ez = (W[k + 3] + W[k + 5]) / 2 - az, dx = x - ax, dz = z - az; if (Math.abs(dx) + Math.abs(dz) > 30) continue;
      const t = Math.max(0, Math.min(1, (dx * ex + dz * ez) / (ex * ex + ez * ez || 1))); if (Math.hypot(dx - ex * t, dz - ez * t) < Math.hypot(W[k] - W[k + 6], W[k + 1] - W[k + 7]) / 2 + r + 0.08) return true;
    }
    for (const [P, n] of [[this.pads, 9], [this.feet, 7], [this.over, 7]] as const) for (let k = 0; k < P.length; k += n) { const dx = x - P[k], dz = z - P[k + 1]; if (Math.abs(dx) + Math.abs(dz) > Math.max(14, 1.5 * P[k + 4] + 2)) continue; const c = Math.cos(P[k + 2]), s = Math.sin(P[k + 2]), u = dx * c - dz * s, w = dx * s + dz * c; if (u > P[k + 3] - r && u < P[k + 4] + r + (!stay && n === 9 && P[k + 6] - P[k + 5] > 1.2 ? 0.7 : 0) && w > P[k + 5] - r && w < P[k + 6] + r) return true; } // porches, front and back, and `over` in houseTrim.ts: bays, roofs over doors, canopies, balconies, the walk to the door
    for (let k = 0; k < M.length; k += 6) { const dx = x - M[k], dz = z - M[k + 1], d = dx * M[k + 2] + dz * M[k + 3]; if (d > 0 && d < M[k + 5] + 0.3 && Math.abs(dx * M[k + 3] - dz * M[k + 2]) < M[k + 4] + r) return true; }
    return false;
  }
  private hits(m: Map<number, number[]>, x: number, z: number, r: number) { const R = r + (m === this.made ? 2 : 0.6); for (let j = Math.floor((z - R) / 4); j <= Math.floor((z + R) / 4); j++) for (let i = Math.floor((x - R) / 4); i <= Math.floor((x + R) / 4); i++) { const c = m.get(j * 128 + i); if (c) for (let k = 0; k < c.length; k += 3) if ((c[k] - x) ** 2 + (c[k + 1] - z) ** 2 < (r + c[k + 2]) ** 2) return true; } return false; }
  private car(x: number, z: number, r: number) { const B = this.cars; for (let i = 0; i < B.length; i += 5) { const dx = x - B[i], dz = z - B[i + 1]; if (Math.abs(dx) + Math.abs(dz) > 6) continue; const c = Math.cos(B[i + 2]), s = Math.sin(B[i + 2]); if (Math.abs(dx * c - dz * s) < CARS[B[i + 4]][0] / 2 + r && Math.abs(dx * s + dz * c) < CARS[B[i + 4]][1] + r) return true; } return false; }
  /** Can somebody walk by, `from` to `to` metres off in one direction? */
  private room(x: number, z: number, ux: number, uz: number, from: number, to: number) {
    for (let d = from + 0.1; d <= to; d += 0.25) for (const o of [-0.25, 0.25]) { const k = this.at(x + ux * d - uz * o, z + uz * d + ux * o); if (k < 0 || !PAVED[k]) return false; }
    return !this.hits(this.things, x + (ux * (from + to)) / 2, z + (uz * (from + to)) / 2, (to - from) / 2 - 0.2);
  }

  /** May a trunk of radius r stand here? `stay`: one that is there already gets a little more patience than a new place. `curb`: on paved ground nowhere but at the curb. */
  good(x: number, z: number, r: number, stay: boolean, curb = false): boolean {
    const k = this.at(x, z), m = stay ? r * 0.5 : r + 0.08; if (k < 0) return stay;
    if (NEVER[k] || PATHS[k] || (stay ? this.porch(x, z) : this.rail(x, z, r + 0.1) < r + 0.1 || this.porch(x, z))) return false;
    let hard = PAVED[k] > 0;
    for (let q = 0; q < 8; q++) { const c = this.at(x + m * Math.cos(q * 0.7854), z + m * Math.sin(q * 0.7854)); if (c < 0) continue; if (c === C.BUILDING || !stay && (NEVER[c] || PATHS[c])) return false; if (!stay && PAVED[c]) hard = true; }
    if (!stay) for (let q = 0; q < 8; q++) if (this.at(x + (r + 0.35) * Math.cos(q * 0.7854), z + (r + 0.35) * Math.sin(q * 0.7854)) === C.BUILDING) return false;
    const c = this.curb(x, z, hard ? 7 : r + 0.3); if (c.d < r + (stay ? 0.05 : 0.15)) return false;
    if (hard) { // before a front there is only the strip at the curb
      if (stay && c.d > 7 && this.rim(x, z) < 6) { /* the curb may lie in the next block: whoever stands wrong here is on the list */ } else if (curb || c.d < 4.6 || k === C.SIDEWALK || c.d < 7 && this.wall(x, z, c.d, this.H.at(x, z) + 1.5) < c.d) { if (c.d < r + NEAR - (stay ? 0.15 : 0) || c.d > r + FAR + (stay ? 0.1 : 0) || !this.room(x, z, -c.nx, -c.nz, r, r + PASS)) return false; }
      else { let n = 0; for (let q = 0; q < 8 && !n; q++) if (this.room(x, z, Math.cos(q * 0.7854), Math.sin(q * 0.7854), r, r + PASS)) n++; if (!n) return false; }
    }
    if (this.lid(x, z, stay ? 0 : r + 0.4)) return false;
    if (this.slot(x, z, stay ? 1 : 1.6)) return false; // where nobody gets past, no tree either
    if ([1, 2.2].some((up) => this.wall(x, z, r + 1, this.H.at(x, z) + up) < r + (stay ? 0.02 : 0.3)) || (stay ? this.hits(this.listed, x, z, 0.05) : this.hits(this.made, x, z, r))) return false;
    return !this.before(x, z, r, stay) && !this.hits(this.things, x, z, r + (stay ? 0.05 : 0.25)) && !this.car(x, z, r + (stay ? 0.02 : 0.12)) && !this.nearest(this.walls, x, z, r + (stay ? 0.02 : 0.12));
  }
  /** From a paved walk between lawns, far from any street, onto the lawn within two and a half metres; null if it is not there or has no room. */
  lawn(x: number, z: number, r: number): [number, number] | null {
    if (!PAVED[this.at(x, z)] || this.rim(x, z) < 7 || this.curb(x, z).d < 7) return null;
    for (let d = 0.4; d <= 2.8; d += 0.3) for (let q = 0; q < 16; q++) { const X = x + d * Math.cos(q * 0.3927), Z = z + d * Math.sin(q * 0.3927); if (EARTH[this.at(X, Z)] && !this.touch(X, Z, r - 0.1)[2] && this.good(X, Z, r, false) && !this.shut(X, Z) && !this.near(X, Z, x, z)) return [X, Z]; }
    return null;
  }
  /** Somebody stands here now, and the next one keeps two steps away. */
  keep(x: number, z: number) { this.point(this.taken, x, z, 0); }
  /** A step or two away from the wall that a crown of radius R would reach, at the height y, or null. The survey is no better than that either. */
  off(x: number, z: number, r: number, R: number, y: number): [number, number] | null {
    const w = this.nearest(this.sides, x, z, R, y); if (!w || w[0] < 0.05) return null;
    for (const d of [Math.min(R - w[0], 1.6), Math.min(R - w[0], 0.8)]) { const X = x + ((x - w[1]) / w[0]) * d, Z = z + ((z - w[2]) / w[0]) * d; if (d > 0.3 && this.rim(X, Z) > Math.min(5, this.rim(x, z)) - 0.01 && this.good(X, Z, r, false) && !this.shut(X, Z) && !this.near(X, Z, x, z) && this.wall(X, Z, R, y) > w[0] + d * 0.6) return [X, Z]; }
    return null;
  }
  /** Which way a walk lies that the trunk of a tree on a lawn touches, and how much of it: the raster knows walks to half a metre only, so a hand of grass belongs between the two. */
  private touch(x: number, z: number, r: number): [number, number, number] { let u = 0, v = 0, n = 0; for (let q = 0; q < 16; q++) { const a = Math.cos(q * 0.3927), b = Math.sin(q * 0.3927), k = this.at(x + (r + 0.3) * a, z + (r + 0.3) * b); if (k >= 0 && (PAVED[k] && k !== C.CURB || PATHS[k])) { u += a; v += b; n++; } } return [u, v, n]; }
  /** Is there nothing but earth so far around? */
  private clear(x: number, z: number, r: number) { for (let q = 0; q < 8; q++) { const k = this.at(x + r * Math.cos(q * 0.7854), z + r * Math.sin(q * 0.7854)); if (k >= 0 && WAYS[k]) return false; } return true; }
  /** Half a step away from the walk beside it, or null if it stands well or has no room for that. */
  shy(x: number, z: number, r: number): [number, number] | null {
    if (!EARTH[this.at(x, z)]) return null; const e = this.nearest(this.edges, x, z, r + LEFT);
    if (e) { // beside a path of a park there is room enough; `x`, `z` may even be on the wrong side of its edge, because the raster is half a metre wide
      const far = Math.min(this.rim(x, z), 1) - 0.01, house = Math.min(this.wall(x, z, 4, this.H.at(x, z) + 5) - 0.05, 2.2);
      for (const w of [LEFT, 0.35]) for (let d = 0.15; d < 1.5; d += 0.15) for (let q = 0; q < 16; q++) {
        const X = x + d * Math.cos(q * 0.3927), Z = z + d * Math.sin(q * 0.3927); if (!EARTH[this.at(X, Z)] || this.rim(X, Z) < far || this.nearest(this.edges, X, Z, r + w) || !this.clear(X, Z, r + w - 0.2)) continue;
        if (this.wall(X, Z, 4, this.H.at(X, Z) + 5) > house && this.good(X, Z, r, false) && !this.shut(X, Z) && !this.near(X, Z, x, z)) return [X, Z];
      }
    }
    const [u, v, n] = this.touch(x, z, r), l = Math.hypot(u, v); if (!n || l < 0.5) return null; let best = n, out: [number, number] | null = null;
    for (const d of [0.25, 0.45, 0.7, 1]) { const X = x - (u / l) * d, Z = z - (v / l) * d; if (X < 0.1 || Z < 0.1 || X > this.size - 0.1 || Z > this.size - 0.1) break; if (!EARTH[this.at(X, Z)]) break; const m = this.touch(X, Z, r)[2]; if (m < best && this.good(X, Z, r, false) && !this.shut(X, Z) && !this.near(X, Z, x, z)) { best = m; out = [X, Z]; if (!m) break; } }
    return out;
  }
  /** Does somebody walk or drive just here? */
  trod(x: number, z: number) { return WAYS[Math.max(0, this.at(x, z))] > 0; }
  /** How far it is to the next ground that somebody walks or drives on, up to R: so wide may the skirt of a fir be. */
  free(x: number, z: number, R: number) { for (let d = 0.2; d < R; d += 0.2) for (let q = 0; q < 24; q++) if (WAYS[Math.max(0, this.at(x + d * Math.cos(q * 0.2618), z + d * Math.sin(q * 0.2618)))]) return d; return R; }
  /** A fir whose skirt would hang over a path goes up to two and a half metres back into the lawn, as far as it needs to; the best place there is, or null if it stands well or nothing is better. */
  back(x: number, z: number, r: number, R: number): [number, number] | null {
    const was = this.free(x, z, R); if (was >= R) return null; let best = was + 0.3, out: [number, number] | null = null;
    for (let d = 0.4; d <= 2.6 && best < R; d += 0.4) for (let q = 0; q < 16; q++) { const X = x + d * Math.cos(q * 0.3927), Z = z + d * Math.sin(q * 0.3927); if (this.rim(X, Z) < 0.6 || !EARTH[this.at(X, Z)]) continue; const f = this.free(X, Z, R); if (f > best && this.good(X, Z, r, false) && !this.shut(X, Z) && !this.near(X, Z, x, z)) { best = f; out = [X, Z]; } }
    return out;
  }
  /** Between two walls less than `wide` metres apart? */
  private slot(x: number, z: number, wide: number) {
    const far = (u: number, v: number) => { for (let d = 0.1; d < wide; d += 0.2) if (this.at(x + u * d, z + v * d) === C.BUILDING) return d; return 9; };
    for (let q = 0; q < 4; q++) { const u = Math.cos(q * 0.7854), v = Math.sin(q * 0.7854); if (far(u, v) + far(-u, -v) < wide) return true; } return false;
  }
  /** How far it is to the edge of the block: what stands behind it nobody knows here. */
  private rim(x: number, z: number) { return Math.min(x, z, this.size - x, this.size - z); }
  /** Does another tree than the one at x0, z0 stand within two metres? */
  private near(x: number, z: number, x0: number, z0: number) { for (let j = Math.floor((z - 2) / 4); j <= Math.floor((z + 2) / 4); j++) for (let i = Math.floor((x - 2) / 4); i <= Math.floor((x + 2) / 4); i++) { const c = this.taken.get(j * 128 + i); if (c) for (let k = 0; k < c.length; k += 3) if ((c[k] - x) ** 2 + (c[k + 1] - z) ** 2 < 4 && (c[k] - x0) ** 2 + (c[k + 1] - z0) ** 2 > 0.01) return true; } return false; }
  /** The nearest good place for a trunk that stands badly, or null if there is none: then it was never there. */
  aside(x: number, z: number, r: number): [number, number] | null {
    const k = this.at(x, z), walk = PAVED[k] > 0, c = this.curb(x, z), all: [number, number, number][] = [], far = walk ? 5 : 3.2;
    const add = (X: number, Z: number, more = 0) => { const d = Math.hypot(X - x, Z - z); if (d < far && X > 0.05 && Z > 0.05 && X < this.size - 0.05 && Z < this.size - 0.05) all.push([d + more + (this.rim(X, Z) < Math.min(2, this.rim(x, z)) ? 1.5 : 0), X, Z]); };
    if (c.d < 7) for (const s of [0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3, 1.9, -1.9, 2.5, -2.5, 3, -3]) for (const d of [r + 0.45, 0.95, 1.3, 1.7]) add(x + c.nx * (c.d - d) - c.nz * s, z + c.nz * (c.d - d) + c.nx * s);
    // Away from the street only if there is nothing at the curb: behind the walk begins somebody's garden. Before shops there is none, and a tree without a place at the curb goes.
    const street = walk && (c.d < 7 || this.rim(x, z) < 6), shops = street && shopping(this.from[0] + x, this.from[1] + z);
    for (let d = 0.3; d < far; d += 0.3) for (let q = 0; q < 16; q++) { const u = Math.cos(q * 0.3927), v = Math.sin(q * 0.3927), back = street && (c.d > 7 || u * c.nx + v * c.nz < 0); if (!(back && shops) && !(back && this.wall(x + u * d, z + v * d, 1.6, this.H.at(x, z) + 1.5) < 1.6)) add(x + u * d, z + v * d, back ? 2.5 : 0); }
    all.sort((p, q) => p[0] - q[0]);
    let tight: [number, number] | null = null; // rather a step farther than close beside a hydrant or a wall
    for (const [, X, Z] of all) {
      if (tight && this.close(X, Z, r) || !this.good(X, Z, r, false, street) || this.shut(X, Z) || this.hits(this.taken, X, Z, 2)) continue;
      if (!tight && this.close(X, Z, r)) tight = [X, Z]; else return [X, Z];
    }
    return tight;
  }
  private close(x: number, z: number, r: number) { if (this.hits(this.things, x, z, r + 0.8)) return true; for (let q = 0; q < 8; q++) if (this.at(x + (r + 0.8) * Math.cos(q * 0.7854), z + (r + 0.8) * Math.sin(q * 0.7854)) === C.BUILDING) return true; return false; }
}
