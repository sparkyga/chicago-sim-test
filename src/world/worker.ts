import { inRing } from './collision';
import { loadPack, type Pack } from './format';
import { floorIn, fronts, type Room } from './build/carve';
import { HeightGrid, Laid, buildGround, docked, type Level } from './build/ground';
import { pave } from './build/apron';
import { buildBlocks, buildLights, buildPlan, buildRows, buildWide, type BlockJob, type LightJob, type PlanJob, type RowJob, type WideJob } from './build/beyond';
import { C, isWater, RAISE } from './classes';
import { buildFar } from './build/buildings';
import { ballOf } from './build/mesh';
import { carve, dips, knit, mouths } from './build/mouths';
import { buildModel } from './build/model';
import { PLAIN, buildFacades } from './build/facades';
import { cutCorners, dress, reach, settle } from './build/look';
import { closeSlivers } from './build/slivers';
import { trouble } from '../core/part';
import { pages } from './book/shelf';
import { buildProps, P } from './build/props';
import { buildCars, buildTrees } from './build/plants';
import { buildDecks, DeckGrid } from './decks';
import { BANKS, FENCES, ROOFS, TURF, WANT, fencesFrom, grow } from './build/grow';
import { fencesOf } from './build/fences';
import { withHouses, type Laying } from './build/plan';
import { Stands } from './build/trunks';
import { plantPoles } from './build/alleys';
import { plantStreet } from './build/street';
import { duck, flush, land } from './landings';
import { besideLanes } from './build/legs';
import { lift, pierce, pierceSnow, type Bore } from './bores';

/** A ring in chunk metres and what to leave out inside it: 1 trees, 2 street furniture, 4 parked cars, 8 buildings, 16 decks, 32 front doors, 64 everything on a wall, 128 the look of railings on bridges, 256 painted lines and slivers of raised ground in a roadway, 512 what is drawn of slivers beside it. The last two only above `y` metres. 1024 makes lawn of bare earth, 2048 posts under canopies, 4096 yards and small plants (`PEN`), 8192 the blanket of snow, in a convex ring. */
export interface Clearing { ring: Float32Array; what: number; y?: number }
export interface NearJob { /** Upright cuts in the ground, see build/carve.ts. */ rooms?: Room[]; id: number; type: 'near'; url: string; size: number; /** The middle of the chunk in the world. */ at: [number, number]; /** Bits of WANT in build/grow.ts, everything if nothing is said. */ want?: number; /** What lies on the ground, when it is known already, see build/cover.ts. */ cover?: Uint8Array; /** Number of the chunk, and the file that says how its houses are dressed. */ chunk: number; looks: string; clear?: Clearing[]; /** Spots in chunk metres and the height the building there may have, 0 for none. */ cut?: number[][]; /** Spots in chunk metres in buildings that carry hand-made things (see hung.ts). */ hung?: number[][]; /** Corrected rails: points in chunk metres with height, 1 where raised, and the way to move them. */ grade?: { path: number[][]; under: number }[]; /** Bridges to straighten: a ring, a line and the heights along it. */ level?: Straight[]; /** Greatest height of the ground at each point of its grid, in centimetres. */ cap?: Int16Array; /** And its least height. */ lift?: Int16Array; /** Benches to turn: x, z, yaw. */ face?: number[][]; /** Ends of bridges to put right, in chunk metres. */ land?: number[][]; /** Docks that lie on the water: a line in chunk metres, how far around it, and their height. */ float?: number[][]; /** Trees of modules: place in chunk metres, height, radius of the crown. */ plant?: number[][]; /** The 2 m map of the block and EDGE cells around it, by which everybody tells what kind of tree stands where. */ wide?: Uint8Array; /** Ground that modules make something else of: a ring in chunk metres, and which class becomes which. */ laid?: Laying[]; /** Convex rings in chunk metres where the ground is cut open, see bores.ts. */ pierce?: Float32Array[]; /** What runs below ground that stays whole. */ lids?: Bore[] }
export interface Straight { ring: Float32Array; line: number[]; y: number[][]; /** Two cross-sections of the mapped slab, [along, outer left, left curb, right curb, outer right], and where these four lines belong. */ was?: number[][]; to?: number[] }
export interface FarJob { id: number; type: 'far'; url: string; /** Not for what lies beyond the map: nothing is written down about the houses there. */ looks?: string }
/** The same tile cut from small blocks, for the model in the lantern. `coarse` for phones. */
export interface ModelJob { id: number; type: 'model'; url: string; looks: string; coarse: boolean }
export type Job = NearJob | FarJob | PlanJob | BlockJob | RowJob | LightJob | WideJob | ModelJob;

const buffers = (o: unknown, out: Set<ArrayBuffer>) => {
  if (ArrayBuffer.isView(o)) out.add(o.buffer as ArrayBuffer);
  else if (o && typeof o === 'object') for (const v of Object.values(o)) buffers(v, out);
  return out;
};

/** How the houses are dressed. Without the file they still get clothes, by lottery. */
let looks: Promise<Pack['a'] | null> | null = null;
const looksOf = (url: string) => (looks ??= Promise.all([loadPack(url), loadPack(url.replace(/houses(\.bin.*)$/, 'roofs$1')).catch((e) => { console.warn(e); return null; })]).then(([p, r]) => (r && r.a.roof.length === p.a.seed.length ? { ...p.a, roof: r.a.roof, tint: Uint32Array.from((r.m as unknown as { colours: string[] }).colours, (h) => parseInt(h, 16)) } : p.a), (e) => { console.warn(e); looks = null; return null; }));

/** The poles of the alleys of the whole map, read once. */
let poles: Promise<Pack | null> | null = null;
const polesFrom = (url: string) => (poles ??= loadPack(url).catch((e) => { console.warn(e); poles = null; return null; }));

/** The same for what stands along the streets by rule. */
let street: Promise<Pack | null> | null = null;
const streetFrom = (url: string) => (street ??= loadPack(url).catch((e) => { console.warn(e); street = null; return null; }));

/** Drop trees, furniture and cars where a hand-built place stands. */
function clear(a: Record<string, any>, rings: Clearing[], size: number) {
  const q = size / 65535;
  for (const [bit, X, Z, names] of [[1, 'tx', 'ty', ['tx', 'ty', 'th', 'tr']], [2, 'px', 'py', ['px', 'py', 'pt', 'pa', 'pv', 'ph']], [4, 'cx', 'cy', ['cx', 'cy', 'ca', 'cv']]] as const) {
    const R = rings.filter((c) => c.what & bit), x = a[X], z = a[Z];
    if (!R.length || !x) continue;
    const keep: number[] = [];
    for (let i = 0; i < x.length; i++) if (!R.some((c) => inRing(c.ring, x[i] * q, z[i] * q))) keep.push(i);
    if (keep.length < x.length) for (const n of names) if (a[n]) a[n] = a[n].constructor.from(keep, (i: number) => a[n][i]);
  }
  a.bare = rings.filter((c) => c.what & 2048).map((c) => c.ring);
  a.tops = rings.filter((c) => c.what & ROOFS).map((c) => c.ring);
  // A building whose middle is in the ring gets the flag of the custom ones, which nothing here draws or makes solid.
  // Corners are in centimetres from the middle of the chunk.
  const B = rings.filter((c) => c.what & 104), at = (bit: number, x: number, z: number) => B.some((c) => c.what & bit && inRing(c.ring, x / 100 + size / 2, z / 100 + size / 2)), bare = B.some((c) => c.what & 64);
  const hung = rings.filter((c) => c.what & 32);
  if (B.length && a.bstyle) for (let b = 0; b < a.bstyle.length; b++) {
    // A wall that a module covers becomes a party wall, on every part of the building: no windows, cornice, bay or door comes through.
    if (bare) for (let r = a.pr0[a.bp0[b]]; r < a.pr0[a.bp0[b + 1]]; r++) for (let s = a.rv0[r], e = a.rv0[r + 1], i = s; i < e; i++) { const j = i + 1 < e ? i + 1 : s; if (a.vf[i] & 7 && at(64, (a.vxy[i * 2] + a.vxy[j * 2]) / 2, (a.vxy[i * 2 + 1] + a.vxy[j * 2 + 1]) / 2)) a.vf[i] &= ~7; }
    const r = a.pr0[a.bp0[b]], s = a.rv0[r], n = a.rv0[r + 1] - s;
    let x = 0, z = 0;
    for (let i = s; i < s + n; i++) {
      const j = i + 1 < s + n ? i + 1 : s;
      x += a.vxy[i * 2]; z += a.vxy[i * 2 + 1];
      if (a.vf[i] & 4 && at(32, (a.vxy[i * 2] + a.vxy[j * 2]) / 2, (a.vxy[i * 2 + 1] + a.vxy[j * 2 + 1]) / 2)) a.vf[i] &= ~4; // a wall with a front door
      if (hung.length && [0.08, 0.3, 0.5, 0.7, 0.92].some((t) => { const x = (a.vxy[i * 2] * (1 - t) + a.vxy[j * 2] * t) / 100 + size / 2, z = (a.vxy[i * 2 + 1] * (1 - t) + a.vxy[j * 2 + 1] * t) / 100 + size / 2; return hung.some((c) => inRing(c.ring, x, z)); })) a.vf[i] |= PLAIN;
    }
    if (at(8, x / n, z / n)) a.bflag[b] |= 4;
  }
  const P = rings.filter((c) => c.what & 768);
  if (P.length) {
    const H = new HeightGrid(a.hgt), hit = (x: number, z: number, bit = 768) => P.some((c) => c.what & bit && inRing(c.ring, x, z) && H.at(x, z) > c.y!), tri: number[] = [], curb: number[] = [];
    const inside = Array.from({ length: a.gk.length }, (_, i) => { const x = a.gxy[i * 2] * q, z = a.gxy[i * 2 + 1] * q, k = a.gk[i]; return !isWater(k) && (RAISE[k] > 0 ? hit(x, z) : (k === C.PAINT_WHITE || k === C.PAINT_YELLOW) && hit(x, z, 256)); });
    for (let i = 0; i < a.gi.length; i += 3) if (!inside[a.gi[i]] || !inside[a.gi[i + 1]] || !inside[a.gi[i + 2]]) tri.push(a.gi[i], a.gi[i + 1], a.gi[i + 2]);
    for (let i = 0; i < a.sk.length; i += 6) if (isWater(a.sk[i + 5]) || !hit(((a.sk[i] + a.sk[i + 2]) / 2) * q, ((a.sk[i + 1] + a.sk[i + 3]) / 2) * q)) for (let j = 0; j < 6; j++) curb.push(a.sk[i + j]);
    a.gi = a.gi.constructor.from(tri); a.sk = a.sk.constructor.from(curb); a.cls = a.cls.slice();
    for (const { ring, what } of P) if (what & 256) { const X = [...ring].filter((_, i) => !(i % 2)), Z = [...ring].filter((_, i) => i % 2), lo = (v: number[]) => Math.max(0, Math.floor(Math.min(...v) * 2)), hi = (v: number[]) => Math.min(size * 2 - 1, Math.ceil(Math.max(...v) * 2)); for (let j = lo(Z); j <= hi(Z); j++) for (let i = lo(X); i <= hi(X); i++) { const o = j * size * 2 + i; if (RAISE[a.cls[o]] > 0 && !isWater(a.cls[o]) && hit(i / 2 + 0.25, j / 2 + 0.25, 256)) a.cls[o] = C.STREET; } }
  }
}

/** Add the trees that modules want to those of the map. */
function plant(a: Record<string, any>, trees: number[][], size: number) {
  const q = 65535 / size, n = a.tx?.length ?? 0;
  for (const [name, make, of] of [['tx', Uint16Array, (t) => t[0] * q], ['ty', Uint16Array, (t) => t[1] * q], ['th', Uint8Array, (t) => t[2] * 5], ['tr', Uint8Array, (t) => t[3] * 20]] as [string, typeof Uint16Array | typeof Uint8Array, (t: number[]) => number][]) { const o = new make(n + trees.length); if (n) o.set(a[name]); trees.forEach((t, i) => { o[n + i] = Math.round(of(t)); }); a[name] = o; }
}

/** Give the bridge deck inside a ring its height from a profile along a line. The laser took trusses and arches for road. */
function level(a: Record<string, any>, L: Straight[], size: number) {
  const q = size / 65535;
  for (const { ring, line: [x0, z0, x1, z1], y, was, to } of L) {
    const l = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l;
    // Across: every point between two of the four lines keeps its share of the way between them. Towards the ends of the slab it fades out.
    if (was && to) for (const X of ['dxy', 'dex', 'dkbx']) if (a[X]) {
      const P = (a[X] = Int32Array.from(a[X] as ArrayLike<number>)) /* may reach over the border */, [A, B] = was;
      for (let i = 0; i < P.length; i += 2) {
        const x = P[i] * q, z = P[i + 1] * q, s = (x - x0) * ux + (z - z0) * uz, o = (z - z0) * ux - (x - x0) * uz, k = Math.min(1, (Math.min(s - A[0], B[0] - s) + 14) / 5); if (k <= 0 || !inRing(ring, x, z)) continue;
        const f = (s - A[0]) / (B[0] - A[0]), E = [1, 2, 3, 4].map((j) => A[j] + (B[j] - A[j]) * f); let j = 0; while (j < 2 && E[j + 1] < o) j++;
        let h = Math.max(0, Math.min(1, (o - E[j]) / (E[j + 1] - E[j]))); if (j === 0) h = Math.max(0, 1 - (1 - h) / 0.72); else if (j === 2) h = Math.min(1, h / 0.72); // steps in the edge become straight
        const d = to[j] + (to[j + 1] - to[j]) * h - Math.max(E[0], Math.min(E[3], o));
        P[i] = Math.round((x - uz * d * k) / q); P[i + 1] = Math.round((z + ux * d * k) / q);
      }
    }
    const at = (x: number, z: number) => { const s = (x - x0) * ux + (z - z0) * uz; let i = 0; while (i < y.length - 2 && y[i + 1][0] < s) i++; const [a, b] = [y[i], y[i + 1]], f = Math.min(1, Math.max(0, (s - a[0]) / (b[0] - a[0]))); return Math.round((a[1] + (b[1] - a[1]) * f) * 100); };
    for (const [X, Y] of [['dxy', 'dz'], ['dex', 'dez'], ['dkbx', 'dkbz']]) if (a[X]) for (let i = 0; i < a[Y].length; i++) { const x = a[X][i * 2] * q, z = a[X][i * 2 + 1] * q; if (inRing(ring, x, z)) a[Y][i] = at(x, z); }
    if (to && a.dk) for (let i = 0; i < a.dk.length; i++) if ((a.dk[i] === C.PAINT_WHITE || a.dk[i] === C.PAINT_YELLOW) && inRing(ring, a.dxy[i * 2] * q, a.dxy[i * 2 + 1] * q)) a.dk[i] = C.STREET; // whoever moves the lines of the slab paints its own
  }
}

/** Lawn instead of bare earth: the triangles, and the raster that footsteps and other modules read. */
function sow(a: Record<string, any>, rings: Clearing[], size: number) {
  const R = rings.filter((c) => c.what & 1024), hit = (x: number, z: number) => R.some((c) => inRing(c.ring, x, z)), q = size / 65535, n = Math.round(Math.sqrt(a.cls?.length ?? 0)), u = size / n;
  if (!R.length) return;
  for (let i = 0; i < a.gk.length; i++) if (a.gk[i] === C.DIRT && hit(a.gxy[i * 2] * q, a.gxy[i * 2 + 1] * q)) a.gk[i] = C.LAWN;
  for (let i = 0; i < n * n; i++) if (a.cls[i] === C.DIRT && hit(((i % n) + 0.5) * u, (Math.floor(i / n) + 0.5) * u)) a.cls[i] = C.LAWN;
}

/** Nothing may stick out of walls that another module has hung something on. */
function keepFlat(a: Record<string, any>, spots: number[][], size: number) {
  for (let b = 0; b < (a.bstyle?.length ?? 0); b++) {
    const s = a.rv0[a.pr0[a.bp0[b]]], e = a.rv0[a.pr0[a.bp0[b]] + 1], ring = Float32Array.from(a.vxy.subarray(s * 2, e * 2), (v: number) => size / 2 + v * 0.01);
    if (spots.some((h) => !h[2] && inRing(ring, h[0], h[1]))) { a.bflag[b] |= 16; for (let i = a.rv0[a.pr0[a.bp0[b]]], n = a.rv0[a.pr0[a.bp0[b + 1]]]; i < n; i++) a.vf[i] |= PLAIN; continue; }
    for (let i = s; i < e; i++) { const j = i + 1 < e ? i - s + 1 : 0, k = i - s, x = (ring[k * 2] + ring[j * 2]) / 2, z = (ring[k * 2 + 1] + ring[j * 2 + 1]) / 2; if (spots.some((h) => h[2] && Math.hypot(h[0] - x, h[1] - z) < 0.3)) a.vf[i] |= PLAIN; }
  }
}

/** What lies on a bank: slabs of these are the top of a wall beside a street, not a bridge. */
const SOIL = new Set<number>([C.PAVED, C.LAWN, C.GRASS, C.MEADOW, C.WOODS, C.FLOWERS, C.ROCK, C.BALLAST, C.DIRT, C.PARKING, C.ALLEY, C.SERVICE]);
const GREEN = new Set<number>([C.LAWN, C.GRASS, C.MEADOW, C.WOODS]);
/** The map takes the steep pieces of a bank for wall. Those that lie mostly between lawns become lawn; a sliver at a joint of the road, or in a cut with walls of its own, does not. */
function turf(a: Record<string, any>, rings: Clearing[], size: number, rooms: readonly Room[] = []) {
  const R = rings.filter((c) => c.what & TURF), { gi, gk, gxy, cls } = a, q = size / 65535, up = new Map<number, number>(), sum = new Map<number, number>(); if (!R.length) return;
  const root = (i: number): number => { let r = i; while (up.get(r) !== undefined && up.get(r) !== r) r = up.get(r)!; up.set(i, r); return r; }, kind = (x: number, z: number) => cls[Math.max(0, Math.min(511, Math.floor(z * 2))) * 512 + Math.max(0, Math.min(511, Math.floor(x * 2)))];
  for (let t = 0; t < gi.length; t += 3) if (gk[gi[t]] === C.WALL) { const r = root(gi[t]); for (const k of [1, 2]) up.set(root(gi[t + k]), r); }
  const free = new Set<number>(); // inside a ring, and in no cut
  for (const i of up.keys()) { const x = gxy[i * 2] * q, z = gxy[i * 2 + 1] * q; if (!R.some((c) => inRing(c.ring, x, z)) || floorIn(rooms, x, z) < Infinity) continue; free.add(i); let n = 0; for (let k = 0; k < 8; k++) { const c = kind(x + Math.cos(k * 0.785) * 2, z + Math.sin(k * 0.785) * 2); n += GREEN.has(c) ? 1 : c === C.WALL ? 0 : -0.35; } const r = root(i); sum.set(r, (sum.get(r) ?? 0) + n); }
  const shut = new Set<number>(); for (let t = 0; t < gi.length; t += 3) if (gk[gi[t]] === C.WALL && [0, 1, 2].some((k) => !free.has(gi[t + k]))) for (const k of [0, 1, 2]) shut.add(gi[t + k]);
  for (const i of free) if (!shut.has(i) && sum.get(root(i))! > 0) gk[i] = C.LAWN;
}

/** Drop platforms, footbridges and raised stairs, with their edges and railings. */
function clearDecks(a: Record<string, any>, rings: Clearing[], size: number) {
  const q = size / 65535, R = rings.filter((c) => c.what & 16), hit = (x: number, z: number) => R.some((c) => inRing(c.ring, x * q, z * q)), own = rings.filter((c) => c.what & 128);
  if (own.length && a.dek) { a.dek = a.dek.slice(); for (let i = 0; i < a.dek.length; i++) if (a.dek[i] === 1 && own.some((c) => inRing(c.ring, ((a.dex[i * 4] + a.dex[i * 4 + 2]) / 2) * q, ((a.dex[i * 4 + 1] + a.dex[i * 4 + 3]) / 2) * q))) a.dek[i] = 7; }
  // Where a module paves right down to the bed, raised scraps of a bridge that lie wholly inside go too, with their curbs and end faces.
  const W = rings.filter((c) => c.what & 512 && c.y! < 0), loose = (...p: number[]) => { for (let i = 0; i < p.length; i += 2) if (!W.some((c) => inRing(c.ring, p[i] * q, p[i + 1] * q))) return false; return W.length > 0; };
  const Q = rings.filter((c) => c.what & BANKS), bank = (x: number, z: number) => Q.some((c) => inRing(c.ring, x * q, z * q));
  if ((!R.length && !W.length && !Q.length) || !a.di) return;
  const tri: number[] = [], xy = a.dxy;
  for (let i = 0; i < a.di.length; i += 3) { const [m, n, o] = [a.di[i], a.di[i + 1], a.di[i + 2]]; if (Q.length && SOIL.has(a.dk[m]) && bank((xy[m * 2] + xy[n * 2] + xy[o * 2]) / 3, (xy[m * 2 + 1] + xy[n * 2 + 1] + xy[o * 2 + 1]) / 3)) continue; if (!hit((xy[m * 2] + xy[n * 2] + xy[o * 2]) / 3, (xy[m * 2 + 1] + xy[n * 2 + 1] + xy[o * 2 + 1]) / 3) && !(RAISE[a.dk[m]] > 0 && loose(xy[m * 2], xy[m * 2 + 1], xy[n * 2], xy[n * 2 + 1], xy[o * 2], xy[o * 2 + 1]))) tri.push(m, n, o); }
  a.di = a.di.constructor.from(tri);
  for (const [X, per] of [['dkbx', { dkbx: 4, dkbz: 2 }], ['dex', { dex: 4, dez: 2, dek: 1, det: 1 }]] as const) {
    if (!a[X]) continue;
    const keep: number[] = [];
    for (let i = 0; i * 4 < a[X].length; i++) if (!(Q.length && X === 'dex' && (a.dek[i] === 5 || a.dek[i] === 6) && bank((a.dex[i * 4] + a.dex[i * 4 + 2]) / 2, (a.dex[i * 4 + 1] + a.dex[i * 4 + 3]) / 2)) && !hit((a[X][i * 4] + a[X][i * 4 + 2]) / 2, (a[X][i * 4 + 1] + a[X][i * 4 + 3]) / 2) && !((X === 'dkbx' || !a.dek[i]) && loose(a[X][i * 4], a[X][i * 4 + 1], a[X][i * 4 + 2], a[X][i * 4 + 3]))) keep.push(i);
    for (const [n, k] of Object.entries(per)) a[n] = a[n].constructor.from(keep.flatMap((i) => Array.from({ length: k }, (_, e) => a[n][i * k + e])));
  }
}

/** Lower the buildings that stand on the given spots, or leave them out. */
function cutDown(a: Record<string, any>, cuts: number[][], size: number) {
  for (let b = 0; b < (a.bstyle?.length ?? 0); b++) {
    const s = a.rv0[a.pr0[a.bp0[b]]], ring = Float32Array.from(a.vxy.subarray(s * 2, a.rv0[a.pr0[a.bp0[b]] + 1] * 2), (v: number) => size / 2 + v * 0.01), on = cuts.filter((k) => inRing(ring, k[0], k[1])), c = on.find((k) => k[2] >= 0);
    if (on.some((k) => k[2] < 0)) a.bflag[b] |= 8; // no back porch
    if (!c) continue;
    if (!c[2]) { a.bflag[b] |= 4; continue; }
    if (c[3] >= 0) { for (let p = a.bp0[b]; p < a.bp0[b + 1]; p++) { a.pz0[p] = Math.round(c[3] * 100); a.pz1[p] = Math.round(c[2] * 100); a.proof[p] = -1; } a.bflag[b] &= ~1; continue; }
    for (let p = a.bp0[b], top = Math.round(c[2] * 100); p < a.bp0[b + 1]; p++, top -= 5) if (a.pz1[p] > top) { a.pz1[p] = top; a.pz0[p] = Math.min(a.pz0[p], top); a.proof[p] = -1; }
  }
}

/** Give rails that run along a path its heights, or move them sideways, and clear the ground beside rails that lie on it. */
function regrade(a: Record<string, any>, grades: NonNullable<NearJob['grade']>, size: number) {
  const near = (path: number[][], x: number, z: number, r: number) => { let b: number[] | null = null, d = r; for (const q of path) { const e = Math.hypot(q[0] - x, q[1] - z); if (e < d) { d = e; b = q; } } return { q: b, d }; };
  const was = new HeightGrid(a.hgt.slice()), now = new HeightGrid(a.hgt), k0 = size / 65535;
  for (const { path, under } of grades) {
    for (let i = 0; i < (a.tz?.length ?? 0); i++) {
      const { q } = a.tz[i] > under * 100 ? { q: null } : near(path, size / 2 + a.txy[i * 2] * 0.01, size / 2 + a.txy[i * 2 + 1] * 0.01, 1.6);
      if (q && q[2] === q[2]) { a.tz[i] = Math.round(q[2] * 100); a.tf[i] = (a.tf[i] & ~1) | q[3]; }
      if (q?.[4] !== undefined) { a.txy[i * 2] += Math.round(q[4] * 100); a.txy[i * 2 + 1] += Math.round(q[5] * 100); }
    }
    if (path[0][2] === path[0][2]) for (let k = 0; k < a.hgt.length; k++) { const { q, d } = near(path, (k % 129) * 2, Math.floor(k / 129) * 2, 3.1); if (q && !q[3]) { const y = Math.round((q[2] - 0.3) * 100); a.hgt[k] = d < 1.7 ? y : Math.min(a.hgt[k], y); } }
  }
  for (let i = 0; i < (a.pt?.length ?? 0); i++) if (a.pt[i] === P.COLUMN) { const x = a.px[i] * k0, z = a.py[i] * k0; a.pv[i] = Math.min(255, a.pv[i] + Math.round((was.at(x, z) - now.at(x, z)) * 10)); } // legs still reach the girders
}

/** Where a sidewalk goes level under the railroad, the bridge reaches as far as the wall behind the walk: rails with nothing below them get its floor and girders. */
function span(a: Record<string, any>, size: number) {
  const { t0, txy, tz, tf } = a; if (!t0?.length || !a.hgt) return;
  const H = new HeightGrid(a.hgt), T0 = [0], XY: number[] = [], Z: number[] = [], F: number[] = []; let more = false;
  for (let l = 0; l + 1 < t0.length; l++) {
    for (let i = t0[l]; i < t0[l + 1]; i++) {
      const put = (f: number, up: number) => { XY.push(Math.round(txy[i * 2] + (f ? (txy[i * 2 + 2] - txy[i * 2]) * f : 0)), Math.round(txy[i * 2 + 1] + (f ? (txy[i * 2 + 3] - txy[i * 2 + 1]) * f : 0))); Z.push(Math.round(tz[i] + (f ? (tz[i + 1] - tz[i]) * f : 0))); F.push((tf[i] & ~1) | up); };
      put(0, tf[i] & 1); if (tf[i] & 1 || !(tf[i] & 2) || i + 1 >= t0[l + 1]) continue;
      const L = Math.hypot(txy[i * 2 + 2] - txy[i * 2], txy[i * 2 + 3] - txy[i * 2 + 1]) * 0.01, n = Math.ceil(L / 0.5); if (!n) continue;
      const deep = Array.from({ length: n }, (_, k) => { const f = (k + 0.5) / n, x = size / 2 + (txy[i * 2] + (txy[i * 2 + 2] - txy[i * 2]) * f) * 0.01, z = size / 2 + (txy[i * 2 + 1] + (txy[i * 2 + 3] - txy[i * 2 + 1]) * f) * 0.01; return x > 0 && z > 0 && x < size && z < size && (tz[i] + (tz[i + 1] - tz[i]) * f) * 0.01 - H.at(x, z) > 0.9 ? 1 : 0; });
      F[F.length - 1] = (tf[i] & ~1) | deep[0]; more ||= !!deep[0];
      for (let k = 1; k < n; k++) if (deep[k] !== deep[k - 1]) { put(k / n, deep[k]); more = true; }
    }
    T0.push(Z.length);
  }
  if (more) { a.t0 = t0.constructor.from(T0); a.txy = txy.constructor.from(XY); a.tz = tz.constructor.from(Z); a.tf = tf.constructor.from(F); }
}

/** Bring docks down to the water. The heights between them and under the water do not show, so all go down; those beside land stay. */
function lower(a: Record<string, any>, docks: number[][]) {
  if (!a.cls || !a.hgt) return;
  const at = (x: number, z: number) => a.cls[Math.max(0, Math.min(511, Math.floor(z * 2))) * 512 + Math.max(0, Math.min(511, Math.floor(x * 2)))];
  for (const [ax, az, bx, bz, r, y, path] of docks) {
    if (path) continue;
    const ex = bx - ax, ez = bz - az, l = ex * ex + ez * ez || 1;
    for (let k = 0; k < a.hgt.length; k++) {
      const x = (k % 129) * 2, z = Math.floor(k / 129) * 2, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / l));
      if (Math.hypot(x - ax - ex * t, z - az - ez * t) > r) continue;
      let dry = false;
      for (let v = -1.75; v < 2 && !dry; v += 0.5) for (let u = -1.75; u < 2 && !dry; u += 0.5) { const c = at(x + u, z + v); dry = c !== C.PIER && !!c && !isWater(c); }
      if (!dry) a.hgt[k] = Math.round((y - RAISE[C.PIER]) * 100);
    }
  }
}

/** Heights for what stands on the ground: on a dock that was let down its own. */
class Stand extends HeightGrid {
  constructor(h: Int16Array, private cls: Uint8Array, private level: Level, rooms?: Room[]) { super(h, 129, 2, rooms); }
  override at(x: number, z: number) { const i = Math.floor(x * 2), j = Math.floor(z * 2), h = super.at(x, z), k = i >= 0 && j >= 0 && i < 512 && j < 512 ? this.cls[j * 512 + i] : 0; return k ? this.level(x, z, k, h + RAISE[k]) - RAISE[k] : h; }
}

self.onmessage = async (e: MessageEvent<Job>) => {
  const j = e.data;
  try {
    if (j.type === 'blocks' || j.type === 'plan' || j.type === 'rows' || j.type === 'lights' || j.type === 'wide') {
      const res = j.type === 'blocks' ? await buildBlocks(j) : j.type === 'plan' ? buildPlan(await loadPack(j.url), j.lite) : j.type === 'wide' ? buildWide(await loadPack(j.url), j.lite) : j.type === 'rows' ? buildRows(await loadPack(j.url), j) : buildLights(await loadPack(j.url), j);
      (self as unknown as Worker).postMessage({ id: j.id, res, gone: trouble.is === 'gone' }, [...buffers(res, new Set())]);
      return;
    }
    const p = await loadPack(j.url, j.type === 'near' ? 1 : 4), a = p.a;
    let res: Record<string, unknown>;
    if (a.bstyle && j.looks) {
      const at: [number, number] | undefined = j.type === 'near' ? j.at : j.type === 'far' ? [p.m.cx, p.m.cz] : undefined;
      // Without its pages a house looks like another one, so a block waits for them and is asked for again. A far tile is asked for only once.
      const [houses, book] = await Promise.all([looksOf(j.looks), at ? pages(...at, Math.max(reach(a), j.type === 'near' ? 128 + 90 : 0)).catch((e) => { if (j.type === 'near') throw e; console.warn(e); return []; }) : []]);
      dress(a, houses, j.type === 'near' ? j.chunk : -1, at, book);
      if (j.type === 'near') for (const p of book) if (p.made) (j.hung ??= []).push([p.at[0] - j.at[0] + j.size / 2, p.at[1] - j.at[1] + j.size / 2, 0]); // something made by hand is on them, as on those in hung.ts
    }
    if (j.type === 'near') {
      const from = (f: string) => j.url.replace(/c\/[^/]*$/, f), x0 = j.at[0] - j.size / 2, z0 = j.at[1] - j.size / 2, [W, T] = await Promise.all([polesFrom(from('alleys.bin')), streetFrom(from('street.bin'))]);
      besideLanes(a, j.size);
      if (W) plantPoles(a, W, x0, z0, j.size);
      if (T) plantStreet(a, T, x0, z0, j.size);
      Object.assign(a, { at: j.at }); // where its middle is in the world, for the shops
      if (j.clear?.length) { clear(a, j.clear, j.size); clearDecks(a, j.clear, j.size); sow(a, j.clear, j.size); if (a.cls && a.gi) turf(a, j.clear, j.size, j.rooms); }
      if (a.hgt) j.rooms = [...(j.rooms ?? []), ...fronts(a, j.size / 65535)];
      const roads = (j.rooms ?? []).filter((r) => r.road); if (roads.length && a.gi) for (let i = 0, q = j.size / 65535; i < a.gk.length; i++) if (a.gk[i] === C.WALL && floorIn(roads, a.gxy[i * 2] * q, a.gxy[i * 2 + 1] * q) < Infinity) a.gk[i] = C.STREET;
      if (j.plant?.length) plant(a, j.plant, j.size);
      if (j.cut?.length) cutDown(a, j.cut, j.size);
      if (j.hung?.length) keepFlat(a, j.hung, j.size);
      if (j.grade?.length) regrade(a, j.grade, j.size);
      if (j.cap && a.hgt) a.hgt = Int16Array.from(a.hgt as Int16Array, (h, i) => Math.min(h, j.cap![i]));
      if (j.lift && a.hgt) a.hgt = Int16Array.from(a.hgt as Int16Array, (h, i) => Math.max(h, j.lift![i]));
      if (j.level?.length) level(a, j.level, j.size);
      span(a, j.size);
      // Benches that somebody has turned: x, z, and where one looks who sits there.
      for (const [x, z, yaw] of j.face ?? []) for (let i = 0; i < (a.pt?.length ?? 0); i++) if (a.pt[i] === P.BENCH && Math.hypot((a.px[i] * j.size) / 65535 - x, (a.py[i] * j.size) / 65535 - z) < 1.2) a.pa[i] = Math.round(((yaw + Math.PI / 2) / Math.PI) * 128) & 255;
      if (j.land?.length) land(a, j.land, j.size);
      closeSlivers(a, j.size);
      let whole = a.gk?.length ?? 0; // corners of the ground before anything is cut
      flush(a, j.size); duck(a, j.size);
      if (a.bstyle) { cutCorners(a); settle(a, j.size); whole = a.gk?.length ?? 0; pave(a, j.size); Object.assign(a, { made: (j.clear ?? []).filter((c) => c.what & ~(20 | ROOFS | TURF | FENCES)).map((c) => c.ring) }); } // the places made by hand, for back porches
      if (j.float?.length) lower(a, j.float);
      const docks = j.float?.length && a.cls ? docked(j.float) : undefined;
      const base = ((j.want ?? WANT.ALL) & WANT.BASE) > 0, t0 = performance.now(), H = docks ? new Stand(a.hgt as Int16Array, a.cls as Uint8Array, docks, j.rooms) : new HeightGrid(a.hgt as Int16Array, 129, 2, j.rooms), posts: number[] = [], steps: number[] = [], doors: number[] = [], pads: number[] = [], feet: number[] = [];
      const made = (a as { made?: Float32Array[] }).made ?? [], low = a.sk && a.gi && !docks ? mouths(a, j.size, (x, z) => made.some((r) => inRing(r, x, z))) : new Float32Array(0); carve(a, low, j.size); knit(a, whole); // the curb is let down before alleys, drives and crossings
      const decks = buildDecks(p, j.size), ground = buildGround(p, j.size, decks && new DeckGrid(decks, 0, 0), docks, dips(low), j.rooms); if (j.pierce?.length) pierce(ground, j.pierce, new HeightGrid(a.hgt as Int16Array)); if (j.lids?.length) lift(ground, j.lids);
      const facades = base && a.bstyle ? buildFacades(p, H) : null, laid = new Laid(ground, ground.flat, H), paths: number[] = [], props = buildProps(p, j.size, H, posts, steps, doors, pads, feet, laid, paths);
      const bare = (j.clear ?? []).filter((c) => c.what & 1), plan = withHouses(p, j.size, pads, j.laid), cars = buildCars(p, j.size, H), lines = fencesOf(await fencesFrom(from('fences.bin')), j.size, x0, z0, (j.clear ?? []).filter((c) => c.what & FENCES).map((c) => c.ring));
      const stands = new Stands(a, j.size, plan, H, posts, steps, doors, pads, feet, cars.box, lines.flatMap(({ line }) => line.slice(1).map((b, i) => [...line[i], ...b])), (x, z) => bare.some((c) => inRing(c.ring, x, z)), j.laid, decks && new DeckGrid(decks, 0, 0), paths), trees = buildTrees(p, j.size, H, posts, stands, j.plant?.length, j.wide); let had = posts.length;
      const green = await grow(p, j, H, ground, trees, posts, steps, doors, pads, feet, laid, paths, decks?.tri, facades, plan, lines); if (j.pierce?.length && green.drift) pierceSnow(green.drift, j.pierce, H); if (j.lids?.length && green.drift) lift(green.drift, j.lids, 0.02);
      // before the posts are packed: sheds and grills are solid
      if (!base) { // the rest is there already
        (self as unknown as Worker).postMessage({ id: j.id, res: res = { ...green, balls: [null, null, null, null, green.drift && ballOf(green.drift.pos)], posts: new Float32Array(posts.slice(had)), ms: performance.now() - t0 } }, [...buffers(res, new Set())]);
        return;
      }
      const keep: Record<string, unknown> = {};
      for (const k of ['cls', 'hgt', 'pl', 'vxy', 'rv0', 'pr0', 'pz0', 'pz1', 'proof', 'roof', 'bp0', 'bstyle', 'bflag', 'byear', 'bbase', 'bgmed', 'px', 'py', 'pt', 'pa', 'pv', 't0', 'txy', 'tz', 'tf', 'gates']) if (a[k]) keep[k] = a[k];
      // Edges of land over water, for ladders: ends in chunk metres, the water to the left of the way from one to the other.
      const banks: number[] = [], sk = a.sk, k = j.size / 65535;
      if (sk) for (let o = 0; o < sk.length; o += 6) if (isWater(sk[o + 5])) banks.push(sk[o] * k, sk[o + 1] * k, sk[o + 2] * k, sk[o + 3] * k);
      if (low.length) keep.low = low;
      if (banks.length) keep.banks = new Float32Array(banks);
      res = { rooms: j.rooms, ground, facades, props, trees, cars, decks, keep, posts: new Float32Array(posts), steps: new Float32Array(steps), doors: new Float32Array(doors), pads: new Float32Array(pads), ms: performance.now() - t0 };
      Object.assign(res, green, { balls: [ground.pos, ground.wpos, facades?.pos, props.pos, green.drift?.pos].map((q) => (q?.length ? ballOf(q) : null)) });
    } else if (j.type === 'model') res = { ...buildModel(p, j.coarse), m: p.m };
    else {
      const t: Record<string, unknown> = {};
      if (a.tx) {
        const n = a.tx.length, pos = new Float32Array(n * 4), dat = new Float32Array(n * 3);
        // In mixed order, so that drawing only the first part of the list thins the trees evenly.
        const mix = Uint32Array.from({ length: n }, (_, i) => i);
        let q = 7;
        for (let i = n - 1; i > 0; i--) { q = (q * 16807) % 2147483647; const j = q % (i + 1), v = mix[i]; mix[i] = mix[j]; mix[j] = v; }
        for (let k = 0; k < n; k++) { const i = mix[k]; pos.set([a.tx[i] * 0.02, a.tg[i] * 0.01, a.ty[i] * 0.02, a.tc[i]], k * 4); dat.set([a.th[i] * 0.2, a.tr[i] * 0.05, 0], k * 3); }
        t.pos = pos; t.dat = dat;
      }
      res = { boxes: buildFar(p), trees: t, m: p.m };
    }
    (self as unknown as Worker).postMessage({ id: j.id, res, gone: trouble.is === 'gone' }, [...buffers(res, new Set())]);
  } catch (err) {
    (self as unknown as Worker).postMessage({ id: j.id, error: String(err instanceof Error ? err.stack : err) });
  }
};
