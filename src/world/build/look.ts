import type { Pack } from '../format';
import { C } from '../classes';
import { STOOP, inRing, roofY } from '../collision';
import { BAY, CREST, EDGE, ENTRY, FRAME, IS, KIND, MARKS, METAL, OVER, NO_CROSS, PAGES, TRIM, WINDOW, type Page, TRADES } from '../book';
import { STYLE, buildingColor, roofColor, sideColor } from '../palette';

/** How a building is dressed. Decided here once, from its style, year, storeys and row; walls, steps, roof and shader all follow it. */
export interface Look {
  style: number; seed: number; row: number; year: number;
  /** Height of the ground floor over the ground, a multiple of 0.15 m. */
  b0: number;
  /** Kind of window: see WIN. Shape over it: see HEAD. */
  win: number; head: number;
  /** Colours: numbers in TRIMS, FRAMES and METALS. */
  trim: number; frame: number; metal: number;
  /** Edge of the roof on the street side: see TOP. */
  top: number;
  /** Bits for the shader: see MARK. */
  mark: number;
  /** Set in the brick: 0 nothing, 1 stone lozenges under the parapet, 2 sunk panels under the windows, 3 both. */
  orn: number;
  /** 0 none, 1 with slanted sides, 2 square, 3 slanted with a pointed roof. */
  bay: number;
  /** Where the front door stands along the front, 0 to 1. */
  door: number;
  /** What there is before the front door: see PORCH. */
  porch: number;
  /** What the shop sells, a number in TRADES, 0 if unknown. For public buildings a number in PUBLIC, for a canopy 1 over the pumps of a gas station. */
  trade: number;
  /** Shops along the sidewalk? A store that fills a big box alone has one entrance instead, and so has a factory. */
  open: boolean;
  /** Year built, or a likely one. */
  era: number;
  /** Metres of free ground between the front door and the sidewalk or the roadway. */
  yard: number;
  /** No room for steps before the house: they lie inside, behind an opening that goes down to the ground. */
  inside: boolean;
  /** A little room: the flight runs along the wall from a landing before the door, toward the end of the front (1) or its beginning (-1). */
  beside: number;
  /** What a page has seen: a bay, which is built under a pitched roof as well (see frontLook), or that there is none and no turret at the corner. */
  seen?: boolean;
  /** A page says what the wall is like. */
  told?: boolean;
  /** From the book (world/book): how high one storey is, 0 if the rules settle it, and whether every wall is a front. */
  unit: number; round: boolean;
}
export const WIN = { TALL: 0, PAIR: 1, TRIPLE: 2, SMALL: 3, STEEL: 4, WIDE: 5, SLIDER: 6, FRENCH: 7 } as const;
export const HEAD = { STONE: 0, ARCH: 1, ROUND: 2, BRICK: 3, HOOD: 4, NONE: 5, WOOD: 6, FULL: 7 } as const;
export const TOP = { COPING: 0, METAL: 1, STONE: 2, STEP: 3, CURVE: 4, GABLE: 5, MANSARD: 6, PIERS: 7 } as const;
/** Before the door: nothing but steps, a small roof on brackets, one on two posts, a porch on brick piers, a wooden one along the whole front, one
 *  over the other in front of every flat, a cloth awning, a long canopy to the curb, a thin slab. */
export const PORCH = { NONE: 0, HOOD: 1, POSTS: 2, PIERS: 3, WIDE: 4, STACK: 5, AWNING: 6, CANOPY: 7, SLAB: 8 } as const;
/** Bits 0 and 1: 0 nothing, 1 stone band, 2 painted frieze with brackets, 3 corbelled brick under the edge of the roof. Then: bands between the floors,
 *  corners of cut stone, windows of a basement flat, a base of rough stone, a painted advertisement on the side, small air conditioners. */
/** OPEN is for high-rises, which have no garden floor: open balconies, one over the other. */
export const MARK = { BAND: 1, FRIEZE: 2, CORBEL: 3, BELT: 4, QUOINS: 8, GARDEN: 16, OPEN: 16, ROUGH: 32, AD: 64, OLD: 128 } as const;

/** Limestone, grey stone, cream terra cotta, brownstone, white paint, dark paint, green paint, red sandstone. */
export const TRIMS = [0xbdb29b, 0xa39f94, 0xcdc2a3, 0x74503f, 0xd9d5ca, 0x35373a, 0x3c5247, 0x8a5242];
/** Window frames: black, white, green, brown, cream, grey, oxblood, bronze. */
export const FRAMES = [0x1b1c1e, 0xd2cfc6, 0x24372e, 0x43302a, 0xb5a98d, 0x6b6f70, 0x552823, 0x37312b];
/** Pressed metal cornices: black, green, brown, cream. */
export const METALS = [0x26292b, 0x2f4a3f, 0x4d3428, 0xb3a78c];

export { TRADES };

/** What a public building is. */
export const PUBLIC = { SCHOOL: 1, CLINIC: 2, COLLEGE: 3, LIBRARY: 4, FIRE: 5, OTHER: 6 } as const;

/** Raised ground floor by style where the look does not say otherwise. */
const BASE: Record<number, number> = { [STYLE.FRAME]: 0.75, [STYLE.BRICK]: 1.05, [STYLE.GREYSTONE]: 1.35, [STYLE.COURTYARD]: 1.05, [STYLE.MODERN]: 0.15, [STYLE.CIVIC]: 1.05, [STYLE.CHURCH]: 1.65 };
/** A shop takes this much of the front. The floors above it share the rest. */
export const SHOP_H = 4.2;

const mix = (n: number) => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return (n ^ (n >>> 15)) >>> 0; };
/** A number from 0 to 1 that is always the same for the same two. */
export const dice = (seed: number, k: number) => mix(seed * 977 + k * 131 + 7) / 4294967296;

/** Lay the clothes of houses.bin over the buildings of a chunk. `far` tiles hold the same buildings without the garages, in the same order.
 *  `at`: where the middle of the chunk or tile is in the world, for the book of single buildings. */
export function dress(a: Pack['a'], h: Pack['a'] | null, chunk: number, at?: [number, number]) {
  const n = a.bstyle?.length ?? 0, row = new Uint16Array(n), tone = new Uint8Array(n), trade = new Uint8Array(n), num = new Uint16Array(n), next = new Map<number, number>();
  for (let b = 0; b < n; b++) {
    const c = chunk >= 0 ? chunk : a.bch[b], end = h?.at[c + 1] ?? 0;
    let k = next.get(c) ?? h?.at[c] ?? 0;
    const from = k;
    while (k < end && h!.seed[k] !== a.bseed[b]) k++;
    if (k < end) { next.set(c, k + 1); a.bstyle[b] = h!.style[k] & 15; a.bflag[b] |= (h!.style[k] & 48) * 2; row[b] = h!.row[k]; tone[b] = h!.tone[k]; trade[b] = h!.trade[k]; if (trade[b] & 128) a.bflag[b] |= 16; num[b] = h!.num?.[k] ?? 0; }
    else { next.set(c, from); row[b] = mix(a.bseed[b]) & 0xffff; tone[b] = a.bseed[b] % 251; }
  }
  a.brow = row; a.btone = tone; a.btrade = trade; a.bnum = num;
  if (at) { read(a, at[0], at[1]); bare(a, at[0], at[1]); }
  flatten(a);
}

/** Find the houses of worship of a chunk that carry no cross. */
function bare(a: Pack['a'], cx: number, cz: number) {
  const { bp0, pr0, rv0, vxy, bstyle } = a, k = a.bch ? 0.02 : 0.01, half = (a.bch ? 32767 * 0.02 : 128) + 60, near = NO_CROSS.filter(([x, z]) => Math.abs(x - cx) < half && Math.abs(z - cz) < half), out = new Set<number>();
  for (const [x, z] of near) for (let b = 0; b < bstyle.length; b++) { const s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1]; if (inRing(Float32Array.from(vxy.subarray(s * 2, e * 2)), (x - cx) / k, (z - cz) / k)) out.add(b); }
  if (out.size) (a as Record<string, unknown>).nocross = out;
}
export const crossOn = (a: Pack['a'], b: number) => !((a as Record<string, unknown>).nocross as Set<number> | undefined)?.has(b);

/** Find the buildings of the book in a chunk, and change what the walls are built from: style, height, roof, shops. The rest is done in lookOf. */
function read(a: Pack['a'], cx: number, cz: number) {
  const { bp0, pr0, rv0, vxy, bstyle, bflag, bgmed, btrade, bseed, pz0, pz1, proof } = a, k = a.bch ? 0.02 : 0.01, half = (a.bch ? 32767 * 0.02 : 128) + 60; // far tiles count in steps of 2 cm
  const near = PAGES.filter((p) => Math.abs(p.at[0] - cx) < half && Math.abs(p.at[1] - cz) < half); if (!near.length) return;
  const pages: (Page | undefined)[] = (a as Record<string, unknown>).page = new Array(bstyle.length) as (Page | undefined)[];
  for (const p of near) {
    const x = (p.at[0] - cx) / k, z = (p.at[1] - cz) / k;
    for (let b = 0; b < bstyle.length; b++) {
      const s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1];
      if (pages[b] || Math.abs(vxy[s * 2] - x) * k > 260 || Math.abs(vxy[s * 2 + 1] - z) * k > 260 || !inRing(Float32Array.from(vxy.subarray(s * 2, e * 2)), x, z)) continue;
      pages[b] = p;
      if (p.kind) bstyle[b] = KIND[p.kind];
      if (p.is) btrade[b] = (btrade[b] & 128) | IS[p.is];
      if (p.sells) { btrade[b] = (btrade[b] & ~31) | TRADES.indexOf(p.sells); bflag[b] |= 1; } // how many shops there are stays as it is
      if (p.shop !== undefined) bflag[b] = p.shop ? bflag[b] | 1 : bflag[b] & ~1;
      if (p.made) bflag[b] |= 16;
      if (p.arch) bseed[b] = (bseed[b] & 0xff00) | (p.arch === 'pointed' ? 7 : 2); // the shader draws lots with it, see `gothic`
      if (p.high) for (let q = bp0[b], top = Math.round((bgmed?.[b] ?? pz0[q]) + p.high * 100); q < bp0[b + 1]; q++, top -= 5) if (pz1[q] > top || proof[q] >= 0 && p.flat) { pz1[q] = Math.min(pz1[q], top); pz0[q] = Math.min(pz0[q], pz1[q]); proof[q] = -1; }
      break;
    }
  }
}
const pageOf = (a: Pack['a'], b: number) => ((a as Record<string, unknown>).page as (Page | undefined)[] | undefined)?.[b];
const rgb = (h: number) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
/** The colours of a building: front, other walls, roof. */
export function paintOf(a: Pack['a'], b: number, pitched = false): { front: number[]; side: number[]; roof: number[] } {
  const st = a.bstyle[b], sd = a.bseed[b], p = pageOf(a, b), front = p?.wall !== undefined ? rgb(p.wall) : buildingColor(st, a.btone?.[b] ?? sd, a.brow?.[b] ?? 0, sd);
  return { front, side: p?.side !== undefined ? rgb(p.side) : p?.round ? front : sideColor(st, sd, front), roof: p?.roof !== undefined ? rgb(p.roof) : roofColor(st, sd, pitched) };
}
/** Put into a look what the book says. */
function bookish(L: Look, p: Page, a: Pack['a'], b: number) {
  L.told = p.wall !== undefined;
  if (p.base !== undefined && !L.open) L.b0 = Math.round(p.base / 0.15) * 0.15;
  if (p.win) L.win = WINDOW[p.win]; if (p.head) L.head = p.head === 'none' && L.style >= STYLE.BRICK && L.style <= STYLE.STORE && !(L.year >= 1946 && L.year < 1980) ? HEAD.BRICK : OVER[p.head]; if (p.trim) L.trim = TRIM[p.trim]; if (p.frame) L.frame = FRAME[p.frame]; if (p.metal) L.metal = METAL[p.metal];
  if (p.top) L.top = CREST[p.top]; if (p.edge) L.mark = (L.mark & ~3) | EDGE[p.edge]; if (p.marks) L.mark = p.marks.reduce((m, k) => m | MARKS[k], L.mark & 131);
  if (p.set !== undefined) L.orn = p.set; if (p.bay) { L.bay = BAY[p.bay]; L.seen = L.bay > 0; } if (p.door !== undefined) L.door = p.door; if (p.porch) L.porch = ENTRY[p.porch];
  if (p.round !== undefined) L.round = p.round;
  if (p.floors) storey(L, p.floors, a, b);
}
/** Settle how high a storey is, from the number of them. */
function storey(L: Look, n: number, a: Pack['a'], b: number) {
  const H = heightOf(a, b), edge = L.style === STYLE.FRAME ? 0.4 : 0.8;
  L.unit = L.open ? (H - SHOP_H - edge) / Math.max(1, n - 1) : (H - L.b0 - edge) / n;
}
/** Metres from the ground to the top of the walls of the main part. */
function heightOf(a: Pack['a'], b: number) {
  // The survey has a building as a pile of blocks: the lowest with the whole outline, the others on top of it. What counts is the highest one that is not just a stair
  // or a chimney. Its storeys are counted from the ground, and the blocks under and over it are divided at the same height.
  const { bp0, pr0, rv0, vxy, pz1, bgmed, proof, roof } = a, size: number[] = [], up: number[] = [];
  for (let q = bp0[b]; q < bp0[b + 1]; q++) {
    let area = 0, top = pz1[q] * 0.01; const o = proof[q] * 8, s = rv0[pr0[q]], e = rv0[pr0[q] + 1], r = o >= 0 ? { cx: roof[o], cz: -roof[o + 1], ca: Math.cos(roof[o + 2]), sa: Math.sin(roof[o + 2]), off: roof[o + 3], slope: roof[o + 4], top: roof[o + 5], t0: roof[o + 6], hipk: roof[o + 7], min: -1e9 } : null;
    for (let i = s; i < e; i++) { const j = i + 1 < e ? i + 1 : s; area += vxy[i * 2] * vxy[j * 2 + 1] - vxy[j * 2] * vxy[i * 2 + 1]; if (r) top = Math.min(top, roofY(r, vxy[i * 2] * 0.01, vxy[i * 2 + 1] * 0.01)); }
    size.push(Math.abs(area)); up.push(top - bgmed[b] * 0.01 + (r ? 0 : 0.55));
  }
  const most = Math.max(...size); return Math.max(...up.filter((_, i) => size[i] > most * 0.35));
}
/** Metres of the outline that touch a neighbor. */
function joined(a: Pack['a'], b: number) {
  const { bp0, pr0, rv0, vxy, vf } = a, s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1]; let l = 0;
  for (let i = s; i < e; i++) { const j = i + 1 < e ? i + 1 : s; if (!(vf[i] & 3)) l += Math.hypot(vxy[j * 2] - vxy[i * 2], vxy[j * 2 + 1] - vxy[i * 2 + 1]) * 0.01; }
  return l;
}

/** Wide blocks of brick and stone whose measured roof hardly slopes get the flat roof behind a parapet that such houses have here. */
function flatten(a: Pack['a']) {
  const { bp0, pr0, rv0, vxy, bstyle, proof, pz1, roof } = a, k = a.bch ? 2 : 1; // far tiles count in steps of 2 cm
  for (let b = 0; b < bstyle.length; b++) {
    const st = bstyle[b], asked = !!pageOf(a, b)?.flat && !(a.bflag[b] & 16); // a page that says so
    if (!asked && (st === STYLE.GARAGE || st === STYLE.FRAME || st === STYLE.CHURCH || st === STYLE.CANOPY || a.bflag[b] & 16)) continue; // 16: carries hand-made things
    for (let q = bp0[b]; q < bp0[b + 1]; q++) {
      const o = proof[q] * 8, slope = roof?.[o + 4];
      if (o < 0 || !asked && slope > 0.55) continue;
      let area = 0; const s = rv0[pr0[q]], e = rv0[pr0[q] + 1];
      for (let i = s; i < e; i++) { const j = i + 1 < e ? i + 1 : s; area += vxy[i * 2] * vxy[j * 2 + 1] - vxy[j * 2] * vxy[i * 2 + 1]; }
      if (!asked && slope > 0.28 && Math.abs(area) * k * k * 0.00005 < 170) continue;
      const r = { cx: roof[o], cz: -roof[o + 1], ca: Math.cos(roof[o + 2]), sa: Math.sin(roof[o + 2]), off: roof[o + 3], slope, top: roof[o + 5], t0: roof[o + 6], hipk: roof[o + 7], min: -1e9 };
      let low = Infinity; for (let i = s; i < e; i++) low = Math.min(low, roofY(r, vxy[i * 2] * 0.01 * k, vxy[i * 2 + 1] * 0.01 * k));
      pz1[q] = Math.round(Math.min((low + r.top) / 2 - 0.25, asked && !pageOf(a, b)?.floors ? low + 1.2 : Infinity) * 100); proof[q] = -1; // halfway up, but a steep roof would leave room for another floor
    }
  }
}

/** How much of both walls the cut corner of a tavern takes, and how much of the walls the turret over it covers, in metres. */
export const CUT = 1.65, TURRET = 0.28;
/** Corner shops of the old days have their door in a corner that is cut off. The outline itself changes, so that one can walk up to the door. */
export function cutCorners(a: Pack['a']) {
  const { bp0, pr0, rv0, vxy, vf, bstyle, bflag, byear, proof } = a, cuts = new Map<number, number[]>(); // vertex: the two that take its place
  for (let b = 0; b < bstyle.length; b++) {
    const st = bstyle[b];
    if (!(bflag[b] & 1) || bflag[b] & 20 || proof[bp0[b]] >= 0 || st !== STYLE.STORE && st !== STYLE.BRICK && st !== STYLE.COURTYARD && st !== STYLE.GREYSTONE || (byear?.[b] ?? 0) > 135 || dice(a.brow?.[b] ?? a.bseed[b], 81) > 0.62) continue;
    const s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1], n = e - s, at = (i: number) => s + ((i - s + n) % n);
    let best = -1, most = 0;
    for (let j = s; j < e; j++) {
      const i = at(j - 1), k = at(j + 1), ax = vxy[j * 2] - vxy[i * 2], az = vxy[j * 2 + 1] - vxy[i * 2 + 1], bx = vxy[k * 2] - vxy[j * 2], bz = vxy[k * 2 + 1] - vxy[j * 2 + 1], l = Math.hypot(ax, az), m = Math.hypot(bx, bz);
      if ((vf[i] & 11) !== 2 || (vf[j] & 11) !== 2 || l < 520 || m < 520 || Math.abs(ax * bx + az * bz) > 0.26 * l * m || ax * bz - az * bx > 0) continue; // two fronts that meet square, not in an inner corner, nothing hung on them
      if (Math.min(l, m) > most) { most = Math.min(l, m); best = j; }
    }
    if (best < 0) continue;
    const X = vxy[best * 2], Z = vxy[best * 2 + 1];
    for (let r = pr0[bp0[b]]; r < pr0[bp0[b + 1]]; r++) for (let s = rv0[r], e = rv0[r + 1], n = e - s, j = s; j < e; j++) { // the parts on top too
      if (Math.abs(vxy[j * 2] - X) > 6 || Math.abs(vxy[j * 2 + 1] - Z) > 6) continue;
      const i = s + ((j - s - 1 + n) % n), k = s + ((j - s + 1) % n), l = Math.hypot(vxy[i * 2] - X, vxy[i * 2 + 1] - Z), m = Math.hypot(vxy[k * 2] - X, vxy[k * 2 + 1] - Z), c = CUT * 100;
      if (l > 400 && m > 400) cuts.set(j, [X + ((vxy[i * 2] - X) * c) / l, Z + ((vxy[i * 2 + 1] - Z) * c) / l, X + ((vxy[k * 2] - X) * c) / m, Z + ((vxy[k * 2 + 1] - Z) * c) / m]);
    }
  }
  if (!cuts.size) return;
  const V = new Int16Array(vxy.length + cuts.size * 2), F = new Uint8Array(vf.length + cuts.size), R = new Uint32Array(rv0.length);
  for (let r = 0, o = 0; r + 1 < rv0.length; r++) {
    R[r] = o;
    for (let j = rv0[r]; j < rv0[r + 1]; j++) {
      const c = cuts.get(j);
      if (c) { V.set([Math.round(c[0]), Math.round(c[1])], o * 2); F[o++] = 2; V.set([Math.round(c[2]), Math.round(c[3])], o * 2); F[o++] = vf[j]; } else { V[o * 2] = vxy[j * 2]; V[o * 2 + 1] = vxy[j * 2 + 1]; F[o++] = vf[j]; }
    }
    R[r + 1] = o;
  }
  a.vxy = V; a.vf = F; a.rv0 = R;
}

/** Is there a sidewalk or a roadway at a point of a chunk, counted from its middle? Beyond its edge nothing is known, and that counts as one. From `settle`. */
const GROUND = new WeakMap<Pack['a'], (x: number, z: number) => boolean>();
/** Ways to build a flight of steps, from the easy one to the steepest: how deep the landing is, how deep a step and how high. Old houses with a small yard have steps of 21 by 23 cm. */
const FLIGHTS = [[STOOP.landing, STOOP.tread, 0.19], [STOOP.landing, 0.26, 0.2], [0.85, 0.25, 0.2], [0.7, 0.24, 0.205], [0.55, 0.23, 0.215]];
/** The easiest flight up to h that fits into so much room, or the steepest one: landing, tread, number of steps, and whether it fits. */
export function flight(h: number, room: number): { D: number; T: number; n: number; fits: boolean } {
  for (const [D, T, rise] of FLIGHTS) { const n = Math.max(2, Math.ceil(h / rise - 0.15)); if (D + (n - 1) * T <= room) return { D, T, n, fits: true }; }
  const [D, T] = FLIGHTS[FLIGHTS.length - 1]; return { D, T, n: Math.floor((room - D) / T) + 1, fits: false };
}
/** Up to which height steps fit into so much room. */
const climb = (room: number) => { const [D, T, rise] = FLIGHTS[FLIGHTS.length - 1], n = Math.floor((room - D) / T) + 1; return n < 2 ? 0 : n * rise; };
/** Metres from the front doors of a house straight out to the sidewalk, over the width of the steps. */
function room(a: Pack['a'], b: number, K: Look): number {
  const paved = GROUND.get(a); if (!paved) return 7;
  const { bp0, pr0, rv0, vxy, vf, proof, bfl } = a, s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1], w = STOOP.width / 2; let least = 7;
  for (let i = s; i < e; i++) {
    if ((vf[i] & 7) !== 6) continue;
    const j = i + 1 < e ? i + 1 : s, x = vxy[i * 2] * 0.01, z = vxy[i * 2 + 1] * 0.01, dx = vxy[j * 2] * 0.01 - x, dz = vxy[j * 2 + 1] * 0.01 - z, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l; if (l < 2.2) continue;
    const flat = (vf[i] & 8) > 0 || proof[bp0[b]] >= 0; // as in frontLook of facades.ts
    for (const u of frontOf(flat && !(K.seen && !(vf[i] & 8)) ? { ...K, bay: 0 } : K, l, bfl?.[b] ?? 2, false, true).doors) for (const o of [-w, -w / 2, 0, w / 2, w]) {
      let d = 0; while (d < least && !paved(x + ux * (u + o) - uz * (d + 0.1), z + uz * (u + o) + ux * (d + 0.1))) d += 0.1;
      least = Math.min(least, d);
    }
  }
  return least;
}
/** A flight along the wall: how wide it is, how long its landing, how deep a step, and how many steps lead up to h. */
export const BESIDE = { width: 1.05, landing: 1.3, tread: 0.25, n: (h: number) => Math.max(2, Math.ceil(h / 0.2 - 0.15)) };
/** Is there room for a flight of that height along the wall: 1 toward the end of the front, -1 toward its beginning, 0 no? Only before a front with one door, and not under a bay. */
function along(a: Pack['a'], b: number, K: Look): number {
  const paved = GROUND.get(a), { bp0, pr0, rv0, vxy, vf, proof, bfl } = a, s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1]; let i = -1;
  for (let k = s; k < e; k++) if ((vf[k] & 7) === 6) { if (i >= 0) return 0; i = k; }
  if (!paved || i < 0 || vf[i] & 8) return 0;
  const j = i + 1 < e ? i + 1 : s, x = vxy[i * 2] * 0.01, z = vxy[i * 2 + 1] * 0.01, dx = vxy[j * 2] * 0.01 - x, dz = vxy[j * 2 + 1] * 0.01 - z, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, F = frontOf(proof[bp0[b]] >= 0 && !K.seen ? { ...K, bay: 0 } : K, l, bfl?.[b] ?? 2, false, true);
  if (F.doors.length !== 1) return 0;
  const u = F.doors[0], half = BESIDE.landing / 2, run = half + (BESIDE.n(K.b0) - 1) * BESIDE.tread + 0.6;
  for (const o of u < l / 2 ? [1, -1] : [-1, 1]) {
    const end = u + o * run, from = Math.min(u - o * half, end), to = Math.max(u - o * half, end); if (from < 0.05 || to > l - 0.05 || F.bays.some((q) => q.u + q.w / 2 > from - 0.1 && q.u - q.w / 2 < to + 0.1)) continue;
    let ok = true; for (let t = from; ok && t < to + 0.2; t += 0.2) for (const d of [0.4, 0.8, BESIDE.width + 0.05]) { const m = Math.min(t, to); if (paved(x + ux * m - uz * d, z + uz * m + ux * d)) ok = false; }
    if (ok) return o;
  }
  return 0;
}
/** How high the ground floor stands, in steps of 0.15 m: sixteen equal shares of all houses, from the lowest to the highest, counted from 1,500 pages whose photos show it. First
 *  those with a front yard, then those at the sidewalk. */
const RISES = { old: ['34556667778999bc', '112333445667789b'], twenties: ['124677778889999b', '112234567778889b'], grey: ['356677888999aaab', '111335557777789a'], wood: ['2355677778999abb', '111112344567899b'], court: ['124555666777788a', '146666667777789a'], late: ['3445567778889999', '12334566677788ac'] };
/** Which of them a house follows. New ones of glass and panels stay low, and so do those of the fifties. */
const risesOf = (st: number, era: number) => (st === STYLE.GREYSTONE ? RISES.grey : st === STYLE.FRAME ? (era < 1935 ? RISES.wood : null) : st === STYLE.COURTYARD ? (era <= 1945 ? RISES.court : null) : st === STYLE.BRICK ? (era < 1903 ? RISES.old : era < 1935 ? RISES.twenties : era >= 1980 ? RISES.late : null) : null);

/** Measure the ground before every front door, in decimetres. Houses at the edge of the sidewalk have their door at its level, and steps end before it. */
export function settle(a: Pack['a'], size: number) {
  const n = a.bstyle?.length ?? 0, yard = new Uint8Array(n).fill(255), { bp0, pr0, rv0, vxy, vf } = a, cls = a.cls as Uint8Array | undefined, c = size / 2;
  a.byard = yard;
  if (cls) GROUND.set(a, (x, z) => { x += c; z += c; if (x < 0 || z < 0 || x >= size || z >= size) return true; const k = cls[Math.floor(z * 2) * 512 + Math.floor(x * 2)]; return k >= C.STREET && k <= C.SIDEWALK; });
  if (cls) for (let b = 0; b < n; b++) for (let s = rv0[pr0[bp0[b]]], e = rv0[pr0[bp0[b]] + 1], i = s; i < e; i++) {
    if ((vf[i] & 7) !== 6) continue;
    const j = i + 1 < e ? i + 1 : s, ax = c + vxy[i * 2] * 0.01, az = c + vxy[i * 2 + 1] * 0.01, dx = c + vxy[j * 2] * 0.01 - ax, dz = c + vxy[j * 2 + 1] * 0.01 - az, l = Math.hypot(dx, dz) || 1;
    // Across the edge of the block nothing is known of the ground, and nobody builds steps there (houseTrim.ts). 0 stands for that, and the door goes down to the ground.
    if ([0.15, 0.5, 0.85].some((t) => { const x = ax + dx * t, z = az + dz * t; return x < 0 || z < 0 || x > size || z > size; })) { yard[b] = 0; continue; }
    for (const t of [0.15, 0.5, 0.85]) for (let d = 0.5; d < 7; d += 0.25) {
      const x = ax + dx * t - (dz / l) * d, z = az + dz * t + (dx / l) * d;
      if (x < 0 || z < 0 || x >= size || z >= size) break;
      const k = cls[Math.floor(z * 2) * 512 + Math.floor(x * 2)];
      if (k >= C.STREET && k <= C.SIDEWALK || k === C.TRAIL) { yard[b] = Math.min(yard[b], d * 10); break; }
    }
  }
}

export function lookOf(a: Pack['a'], b: number): Look {
  const st = a.bstyle[b], seed = a.bseed[b], row = a.brow?.[b] ?? mix(seed) & 0xffff, tone = a.btone?.[b] ?? 0, y = a.byear?.[b] ? a.byear[b] + 1800 : 0, r = (k: number) => dice(row, k), shop = !!(a.bflag[b] & 1), pitched = a.proof[a.bp0[b]] >= 0;
  // Without a year: what the style mostly is.
  const era = y || (st === STYLE.STORE || st === STYLE.COURTYARD ? 1915 : st === STYLE.MODERN ? 2002 : 1888 + Math.floor(r(1) * 34)), yard = (a.byard?.[b] ?? 255) / 10;
  const L: Look = { style: st, seed, row, year: y, b0: BASE[st] ?? 0, win: WIN.TALL, head: HEAD.STONE, trim: 0, frame: 0, metal: 0, top: TOP.COPING, mark: 0, orn: 0, bay: 0, porch: 0, door: [0.16, 0.84, 0.5, 0.84, 0.16][row % 5], trade: (a.btrade?.[b] ?? 0) & 31, open: shop, era, yard, inside: false, beside: 0, unit: 0, round: false }, tenants = ((a.btrade?.[b] ?? 0) >> 5) & 3, made = !!(a.bflag[b] & 16);
  const of = (k: number, ...v: number[]) => v[Math.floor(r(k) * v.length)];
  L.metal = of(2, 0, 0, 1, 2, 2, 3, 0);
  if (st === STYLE.BRICK || st === STYLE.STORE) {
    const red = tone % 9 < 4 || tone % 9 === 5;
    if (era < 1903) {
      L.b0 = [1.05, 1.2, 1.5, 1.35, 0.9][Math.floor(r(3) * 5)];
      L.head = of(4, HEAD.HOOD, HEAD.HOOD, HEAD.ARCH, HEAD.ARCH, HEAD.ROUND, HEAD.STONE); L.trim = of(5, 0, 0, 0, 1, 7, 2); L.frame = of(6, 0, 0, 1, 2, 3, 6);
      L.top = r(7) < 0.1 && !shop ? TOP.MANSARD : r(7) < 0.8 ? TOP.METAL : TOP.GABLE; L.mark = L.top === TOP.METAL ? MARK.FRIEZE : MARK.CORBEL; if (r(8) < 0.55) L.mark |= MARK.BELT;
      L.bay = r(9) < 0.62 ? (r(10) < 0.2 ? 3 : 1) : 0;
    } else if (era < 1935) {
      L.b0 = [1.05, 0.9, 1.2, 0.75][Math.floor(r(3) * 4)];
      L.win = of(4, WIN.TRIPLE, WIN.TRIPLE, WIN.PAIR, WIN.PAIR, WIN.TALL); L.head = red ? of(5, HEAD.STONE, HEAD.BRICK, HEAD.FULL) : of(5, HEAD.STONE, HEAD.BRICK, HEAD.BRICK); L.trim = of(6, 0, 0, 2, 1); L.frame = of(8, 1, 1, 0, 4, 2);
      L.top = of(7, TOP.STEP, TOP.PIERS, TOP.PIERS, TOP.CURVE, TOP.GABLE, TOP.STONE, TOP.PIERS, TOP.COPING); L.mark = L.top === TOP.STONE ? MARK.BAND : of(9, 0, MARK.CORBEL, MARK.BAND); if (r(10) < 0.3) L.mark |= MARK.BELT;
      L.bay = r(11) < 0.3 ? 2 : r(11) < 0.62 ? 1 : 0; L.orn = L.top === TOP.STONE ? of(14, 0, 2) : of(14, 0, 1, 1, 2, 3);
    } else { L.b0 = r(3) < 0.5 ? 0.3 : 0.6; L.win = of(4, WIN.SLIDER, WIN.PAIR, WIN.SLIDER); L.head = HEAD.NONE; L.trim = of(5, 1, 0); L.frame = of(6, 5, 1, 7); }
    if (era < 1935 && L.b0 >= 1.05) L.mark |= MARK.GARDEN;
    if (r(12) < 0.4) L.mark |= MARK.ROUGH;
    if (st === STYLE.STORE) { L.b0 = 0; if (r(13) < 0.35) L.win = WIN.TRIPLE; if (L.mark & MARK.GARDEN) L.mark ^= MARK.GARDEN; }
  } else if (st === STYLE.GREYSTONE) {
    L.b0 = [1.35, 1.5, 1.65, 1.2][Math.floor(r(3) * 4)];
    L.win = of(4, WIN.TALL, WIN.TALL, WIN.TRIPLE); L.head = of(5, HEAD.FULL, HEAD.STONE, HEAD.ROUND, HEAD.STONE); L.trim = 2; L.frame = of(6, 0, 0, 1, 3, 2);
    L.top = of(7, TOP.STONE, TOP.METAL, TOP.STONE, TOP.CURVE, TOP.GABLE, TOP.MANSARD); L.mark = MARK.GARDEN | MARK.ROUGH | (L.top === TOP.METAL ? MARK.FRIEZE : MARK.BAND) | (r(8) < 0.7 ? MARK.BELT : 0);
    L.bay = r(9) < 0.8 ? (r(10) < 0.25 ? 3 : 1) : 0;
  } else if (st === STYLE.FRAME) {
    L.b0 = [0.75, 0.9, 1.2, 0.6][Math.floor(r(3) * 4)]; L.head = HEAD.WOOD; L.trim = of(4, 4, 4, 4, 2, 5); L.frame = of(5, 1, 1, 0, 3); L.win = r(6) < 0.25 ? WIN.PAIR : r(6) < 0.4 ? WIN.SMALL : WIN.TALL;
    L.top = pitched ? TOP.COPING : TOP.METAL; if (!pitched) L.mark = MARK.FRIEZE; L.bay = r(7) < 0.16 ? 2 : 0; if (L.b0 >= 1.05) L.mark |= MARK.GARDEN;
  } else if (st === STYLE.COURTYARD) {
    L.win = era > 1945 ? WIN.SLIDER : of(4, WIN.PAIR, WIN.TRIPLE, WIN.TALL, WIN.SMALL); L.head = era > 1945 ? HEAD.NONE : of(5, HEAD.STONE, HEAD.BRICK, HEAD.FULL); L.trim = of(6, 0, 0, 2, 1); L.frame = of(7, 1, 0, 1, 4);
    if (era > 1945) L.b0 = 0.3; else { L.top = of(8, TOP.STONE, TOP.PIERS, TOP.PIERS, TOP.STEP, TOP.CURVE); L.mark = MARK.BAND | (r(9) < 0.4 ? MARK.BELT : 0) | (r(10) < 0.25 ? MARK.QUOINS : 0) | MARK.GARDEN | MARK.ROUGH; L.bay = r(11) < 0.72 ? 1 : 0; L.orn = of(12, 0, 2, 2, 1); }
  } else if (st === STYLE.MODERN) {
    const t = tone % 11, brick = t === 0 || t === 1 || t === 2 || t === 5 || t === 7 || t === 9 || t === 10;
    L.b0 = brick ? [0.15, 0.6, 0.9, 1.05][Math.floor(r(3) * 4)] : 0.15; if (shop) L.b0 = 0;
    L.win = brick ? of(4, WIN.PAIR, WIN.TRIPLE, WIN.FRENCH, WIN.TALL) : of(4, WIN.WIDE, WIN.WIDE, WIN.FRENCH); L.head = brick ? of(5, HEAD.FULL, HEAD.STONE, HEAD.STONE, HEAD.HOOD) : HEAD.NONE; L.trim = brick ? of(6, 0, 0, 2) : of(6, 5, 1, 5); L.frame = brick ? of(7, 0, 0, 1, 7) : of(7, 0, 0, 7);
    if (brick) { L.top = of(8, TOP.STONE, TOP.CURVE, TOP.GABLE, TOP.STEP, TOP.STONE); L.mark = MARK.BAND | (r(9) < 0.6 ? MARK.BELT : 0) | (r(10) < 0.35 ? MARK.QUOINS : 0) | (r(11) < 0.4 ? MARK.ROUGH : 0); L.bay = r(12) < 0.4 ? (r(13) < 0.5 ? 1 : 2) : 0; }
    if (brick && era >= 2016) { // plainer now: wide black windows, a stone band, a straight edge
      L.win = of(4, WIN.WIDE, WIN.TRIPLE, WIN.PAIR, WIN.FRENCH); L.head = of(5, HEAD.FULL, HEAD.STONE, HEAD.NONE); L.frame = of(7, 0, 0, 7); L.top = of(8, TOP.STONE, TOP.COPING, TOP.COPING); L.mark = MARK.BAND | (r(9) < 0.5 ? MARK.BELT : 0); if (L.bay === 1) L.bay = 2;
    }
    else L.bay = r(12) < 0.3 ? 2 : 0;
  } else if (st === STYLE.INDUSTRIAL) { L.win = WIN.STEEL; L.head = r(4) < 0.4 ? HEAD.ARCH : HEAD.BRICK; L.trim = 1; L.frame = of(5, 2, 5, 0, 3); L.mark = MARK.CORBEL; L.top = r(6) < 0.3 ? TOP.STEP : TOP.COPING; }
  else if (st === STYLE.CIVIC) { L.win = L.trade === PUBLIC.FIRE ? WIN.SMALL : WIN.TRIPLE; L.head = HEAD.FULL; L.frame = of(5, 1, 4, 0); L.top = TOP.STONE; L.mark = MARK.BAND | MARK.BELT | MARK.QUOINS | MARK.ROUGH; }
  else if (st === STYLE.TOWER_OLD) { L.win = of(4, WIN.TALL, WIN.PAIR); L.trim = of(5, 0, 2, 0); L.frame = of(6, 0, 1, 2); L.top = TOP.STONE; L.mark = MARK.BAND | MARK.ROUGH | (r(9) < 0.5 ? MARK.QUOINS : 0); }
  else if (st === STYLE.TOWER_CONCRETE || st === STYLE.TOWER_GLASS) { if (st === STYLE.TOWER_GLASS || ((seed & 255) * 0.37) % 1 < 0.6) L.mark = MARK.OPEN; }
  else if (st === STYLE.CHURCH) { L.door = 0.5; L.trim = of(5, 0, 0, 1); L.head = HEAD.ROUND; L.mark = MARK.CORBEL | MARK.ROUGH; if (!pitched) L.top = TOP.GABLE; }
  else if (st === STYLE.GARAGE) { L.win = Math.floor(r(4) * 3); L.frame = Math.floor(dice(seed, 5) * 8); }
  if (era < 1960 && st <= STYLE.STORE) L.mark |= MARK.OLD;
  if ((st === STYLE.STORE || st === STYLE.BRICK && shop || st === STYLE.INDUSTRIAL) && dice(seed, 14) < 0.4) L.mark |= MARK.AD;
  if (made) { // the module that hung things on it knows it like this
    L.b0 = BASE[st] ?? 0; L.bay = 0; L.orn = 0; L.door = 0.2 + 0.15 * ((seed & 255) % 5); L.win = st >= STYLE.BRICK && st <= STYLE.STORE ? WIN.TALL : L.win; L.mark &= ~(MARK.GARDEN | MARK.AD);
    if (L.top !== TOP.COPING && L.top !== TOP.METAL) { L.top = TOP.STONE; L.mark = (L.mark & ~3) | MARK.BAND; }
  }
  if (shop && !made && (st === STYLE.BIGBOX || st === STYLE.INDUSTRIAL) && (tenants ? tenants < 3 : r(20) < 0.6)) { L.open = false; L.b0 = 0; }
  if (shop) L.b0 = 0;
  // Before the door, as deep as the yard allows.
  const p = r(40), W = PORCH;
  if (!shop && !made) {
    if (st === STYLE.FRAME) L.porch = era > 1945 ? (p < 0.4 ? W.HOOD : 0) : yard > 4.6 && !L.bay && p < 0.36 ? W.WIDE : yard > 4.6 && p < 0.42 ? W.STACK : p < 0.8 ? W.POSTS : p < 0.9 ? W.HOOD : 0;
    else if (st === STYLE.BRICK && era > 1945) L.porch = p < 0.35 ? W.SLAB : p < 0.5 ? W.AWNING : 0;
    else if (st === STYLE.BRICK && era >= 1903) L.porch = yard > 4.6 && p < 0.46 ? W.PIERS : yard > 4.6 && !L.bay && p < 0.56 ? W.STACK : p < 0.66 ? W.HOOD : p < 0.74 ? W.AWNING : 0;
    else if (st === STYLE.BRICK) L.porch = yard > 4.6 && !L.bay && p < 0.07 ? W.STACK : p < 0.24 ? W.HOOD : p < 0.31 ? W.AWNING : 0;
    else if (st === STYLE.GREYSTONE) L.porch = yard > 4.6 && p < 0.2 ? W.PIERS : p < 0.28 ? W.HOOD : p < 0.34 ? W.AWNING : 0;
    else if (st === STYLE.COURTYARD) L.porch = era > 1945 ? (p < 0.6 ? W.SLAB : W.AWNING) : p < 0.4 ? W.AWNING : p < 0.5 ? W.SLAB : 0;
    else if (st === STYLE.MODERN) L.porch = p < 0.3 ? W.SLAB : p < 0.38 ? W.AWNING : 0;
    else if (st === STYLE.TOWER_OLD) L.porch = p < 0.65 ? W.CANOPY : W.SLAB;
    else if (st === STYLE.TOWER_CONCRETE) L.porch = p < 0.3 ? W.CANOPY : W.SLAB;
    else if (st === STYLE.TOWER_GLASS) L.porch = W.SLAB;
  }
  // Schools and other public buildings mostly stand free: then every wall is a front. Classrooms are high and have a row of tall windows.
  if (st === STYLE.CIVIC && !made && L.trade !== PUBLIC.FIRE && joined(a, b) < 6) {
    L.round = true;
    if (L.trade === PUBLIC.SCHOOL) {
      if (L.open) { L.open = false; L.b0 = BASE[STYLE.CIVIC]; } // the map has a kitchen or an office in it, but no shop
      const H = heightOf(a, b) - 0.8, n = a.bfl?.[b] ?? 0, high = H - L.b0;
      if (r(21) < 0.6 && era < 1965) L.win = WIN.WIDE; // which are classrooms on a public building
      L.head = of(22, HEAD.FULL, HEAD.STONE, HEAD.ARCH, HEAD.FULL); L.trim = of(23, 0, 0, 2, 1); L.mark = (L.mark & ~MARK.QUOINS) | (r(24) < 0.3 ? MARK.QUOINS : 0);
      if (high > 3) storey(L, n > 0 && high / n > 3.2 && high / n < 5.8 ? n : Math.max(1, Math.round(high / 4.3)), a, b);
    }
  }
  // How high the ground floor stands. Without a photo: as high as those of its kind that have one, but every storey keeps its height.
  const rises = !made && !shop ? risesOf(st, era) : null, page = pageOf(a, b);
  if (rises) { const n = a.bfl?.[b] ?? 0, H = heightOf(a, b) - 0.8; L.b0 = parseInt(rises[yard < 1.4 ? 1 : 0][Math.floor(r(3) * 16)], 16) * 0.15; while (n > 0 && L.b0 > 0.6 && (H - L.b0) / n < 2.75) L.b0 -= 0.15; }
  if (page) bookish(L, page, a, b);
  if (page?.floors && !L.open && L.unit < 2.62) while (L.b0 > 0.3 && L.unit < 2.62) { L.b0 -= 0.15; storey(L, page.floors, a, b); } // the survey leaves no room for such a high ground floor
  L.b0 = Math.min(L.b0, 2.25); // more does not fit into the numbers a wall carries
  // Steps end before the sidewalk. Where there is no room for so many, an old house and one whose height a photo shows have theirs inside, others stand lower. See houseTrim.ts.
  if (!made && !L.open && st >= STYLE.FRAME && st <= STYLE.MODERN && L.b0 > 0.4) {
    const most = climb(room(a, b, L)) + 0.03;
    const seen = page?.base !== undefined;
    if (most < L.b0 && !(seen && yard === 0 && st === STYLE.MODERN)) { if (most > L.b0 - (seen && st !== STYLE.MODERN ? 0.1 : 0.32) && most > 0.4) L.b0 = Math.round((most - (seen ? 0 : 0.07)) / 0.15) * 0.15; else if (st !== STYLE.MODERN && (rises || seen)) { L.b0 = Math.min(L.b0, seen ? 2.1 : 1.5); L.beside = most > 0.2 && L.b0 > 0.8 ? along(a, b, L) : 0; L.inside = !L.beside; } else L.b0 = most > 0.4 ? Math.floor(most / 0.15) * 0.15 : 0.15; }
  } else if (!made && st > STYLE.MODERN && L.b0 > 0.15 && yard < 3.4 && !(yard === 0 && page?.base !== undefined)) { // big buildings, some of which have a block around the entrance
    const most = yard < STOOP.landing + 0.45 ? 0.15 : yard < STOOP.landing + 3.6 * STOOP.tread ? 0.6 : 0.9;
    L.b0 = Math.min(L.b0, Math.max(most, page?.base !== undefined ? Math.floor(climb(yard - 0.2) / 0.15) * 0.15 : 0));
  }
  if (!page?.marks && st <= STYLE.COURTYARD && (rises || L.b0 < 1.05)) L.mark = L.b0 >= 1.05 && era <= 1945 ? L.mark | MARK.GARDEN : L.mark & ~MARK.GARDEN; // windows of a flat half under the ground
  return L;
}

/** The floors as they are drawn: how many, how high each, and how many steps of 0.4 m of wall are left over them for the cornice. H goes from
 *  the ground to the top of the wall. The recorded number counts unless it makes floors implausibly tall or low. Walls, steps, porches and the
 *  shader all follow this, or a flight of stairs would lead to a window. */
export function floors(L: Look, shop: boolean, rec: number, H: number, flat = true): { n: number; h: number; x: number } {
  const st = L.style, top = st === STYLE.FRAME ? 0.4 : 0.8, tall = st === STYLE.INDUSTRIAL || st === STYLE.CIVIC || st === STYLE.BIGBOX ? 5.4 : 4.3;
  if (st === STYLE.CHURCH) return { n: 1, h: Math.max(4, H - L.b0 - 1.4), x: 0 };
  if (L.unit > 0) { const w = Math.max(2, shop ? H - SHOP_H - top : H - L.b0 - top), m = Math.min(60, Math.max(shop && w < 2.3 ? 0 : 1, Math.round(w / L.unit))); return { n: m + (shop ? 1 : 0), h: Math.max(2.2, w / Math.max(1, m)), x: 0 }; }
  const h = shop ? H - SHOP_H - top : Math.max(2, H - L.b0 - top), n = Math.max(1, rec) - (shop ? 1 : 0);
  let u = h / Math.max(1, n) > tall ? Math.max(1, Math.round(h / (tall - 0.9))) : h / Math.max(1, n) < 2.45 ? Math.max(1, Math.floor(h / 2.7)) : Math.max(1, n);
  if (shop && h < 2.3) u = 0;
  u = Math.min(u, 60);
  if (!u) return { n: 1, h: Math.max(2.2, h), x: 0 };
  const spare = (h / u - 3.45) * u, x = flat && spare > 0 && (st === STYLE.BRICK || st === STYLE.GREYSTONE || st === STYLE.STORE || st === STYLE.COURTYARD || st === STYLE.MODERN) ? Math.min(3, Math.floor((spare * 0.55) / 0.4 + 0.25)) : 0;
  return { n: u + (shop ? 1 : 0), h: Math.max(2.2, (h - x * 0.4) / u), x };
}

/** Is the front door of such a building a big one, with two leaves and stone around it? The shader asks the same. */
export const grand = (st: number, L: number) => st === STYLE.COURTYARD && L > 3 || st >= STYLE.CIVIC && st <= STYLE.TOWER_GLASS;
/** A bay: its middle along the front, width and depth, 1 with slanted sides, 2 square, 3 slanted with a pointed roof, 4 the block around the entrance of a big building. */
export interface Bay { u: number; w: number; d: number; kind: number }
/** How a front is laid out: bays take stretches of it, doors and windows share what is left. */
export interface Front { bays: Bay[]; doors: number[]; /** How many equal stretches a long front repeats. */ n: number }
export function frontOf(k: Look, L: number, lv: number, shop: boolean, door: boolean): Front {
  const st = k.style, home = st === STYLE.BRICK || st === STYLE.GREYSTONE || st === STYLE.FRAME || st === STYLE.MODERN || st === STYLE.STORE || st === STYLE.COURTYARD, some = home && !!k.bay && lv >= 2 && lv <= 7;
  if ((door || st === STYLE.BIGBOX && L > 24) && !shop && L > 7 && (st === STYLE.BIGBOX || st === STYLE.CIVIC && k.trade !== PUBLIC.FIRE || st === STYLE.INDUSTRIAL && k.trade)) {
    const w = st === STYLE.CIVIC ? Math.min(7.4, L * 0.6) : Math.min(10, L * 0.55), u = L / 2 + (st === STYLE.CIVIC ? 0 : (dice(k.row, 34) - 0.5) * Math.max(0, L - w - 2) * 0.7);
    return { bays: [{ u, w, d: 0.5, kind: 4 }], doors: [], n: 1 };
  }
  if (L < 13.5) {
    let bay: Bay | null = null;
    if (some && L > 5.2 && lv <= 5) {
      const w = Math.min(k.bay === 2 ? 3.4 : 3.2, L * 0.5), left = k.door > 0.5 || (k.door === 0.5 && (k.row & 1024) > 0), room = L - w - 0.35;
      if (room > 2.2 || shop) bay = { u: shop ? L / 2 : left ? 0.35 + w / 2 : L - 0.35 - w / 2, w, d: k.bay === 2 ? 0.62 : 0.85, kind: k.bay };
    }
    const bays = bay ? [bay] : [];
    if (!door) return { bays, doors: [], n: 1 };
    if (bay && !shop) { const a = bay.u < L / 2 ? bay.u + bay.w / 2 : 0, b = bay.u < L / 2 ? L : bay.u - bay.w / 2, m = b - a; return { bays, doors: [a + (m > 5.2 ? (k.door > 0.5 ? m - 1.3 : 1.3) : m / 2)], n: 1 }; }
    return { bays, doors: [Math.min(Math.max(L * k.door, 1.15), L - 1.15)], n: 1 };
  }
  // Long fronts repeat: an entrance between two bays every dozen metres, as the six-flats and corridor buildings do.
  const late = k.era > 1945, n = st === STYLE.CHURCH ? 1 : Math.max(1, Math.round(L / ((late ? 21 : 12) + 3.5 * dice(k.row, 31)))), S = L / n, bays: Bay[] = [], doors: number[] = [];
  if (some && !(st === STYLE.MODERN && k.win === WIN.WIDE && dice(k.row, 33) < 0.4)) {
    const one = st === STYLE.MODERN && late, w = one ? Math.min(4.2, S * 0.24) : Math.min(k.bay === 2 ? 3.4 : 3.2, S * 0.27), d = k.bay === 2 ? 0.62 : 0.85, side = S * (one ? 0.27 : 0.23);
    for (let s = 0; s < n; s++) bays.push({ u: s * S + side, w, d, kind: k.bay === 3 ? 1 : k.bay }, { u: (s + 1) * S - side, w, d, kind: k.bay === 3 ? 1 : k.bay });
  }
  if (door && !shop) for (let s = 0; s < n; s++) doors.push((s + 0.5) * S);
  return { bays, doors, n };
}

/** Where the doors of the shops along a front stand, in metres from its left end. The shader for walls draws them there, by the same lot (h21). */
export function shopDoors(L: number, seed: number): number[] {
  const fr = (v: number) => v - Math.floor(v), h21 = (x: number, y: number) => { let a = fr(x * 0.1031), b = fr(y * 0.1031), c = a; const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d; return fr((a + b) * c); };
  const m = Math.max(1, Math.floor(L / 6.5)), w = L / m;
  return Array.from({ length: m }, (_, i) => { const r = h21(i + (seed & 255) + 6, Math.floor(L) + 6); return i * w + 0.3 + (w - 0.6) * (r < 0.5 || L < 2.8 ? 0.5 : r < 0.75 ? 0.2 : 0.8); });
}

/** Which line of the painted signs a public building, a church or a factory gets. */
export const nameOf = (k: Look) => (k.style === STYLE.CIVIC ? 87 + (k.trade || 6) : k.style === STYLE.CHURCH ? 94 + (k.row & 1) : 80 + (k.row % 8));
/** Which of the painted signs a shop gets: two for every trade. */
export const signOf = (trade: number, seed: number) => (Math.max(1, trade || 1 + (seed % (TRADES.length - 1))) - 1) * 2 + ((seed >> 5) & 1);
