import type { Pack } from '../format';
import { STYLE } from '../palette';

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
  /** 0 none, 1 with slanted sides, 2 square, 3 slanted with a pointed roof. */
  bay: number;
  /** Where the front door stands along the front, 0 to 1. */
  door: number;
  /** What the shop sells, a number in TRADES, 0 if unknown. */
  trade: number;
}
export const WIN = { TALL: 0, PAIR: 1, TRIPLE: 2, SMALL: 3, STEEL: 4, WIDE: 5, SLIDER: 6, FRENCH: 7 } as const;
export const HEAD = { STONE: 0, ARCH: 1, ROUND: 2, BRICK: 3, HOOD: 4, NONE: 5, WOOD: 6, FULL: 7 } as const;
export const TOP = { COPING: 0, METAL: 1, STONE: 2, STEP: 3, CURVE: 4, GABLE: 5, MANSARD: 6 } as const;
/** Bits 0 and 1: 0 nothing, 1 stone band, 2 painted frieze with brackets, 3 corbelled brick under the edge of the roof. Then: bands between the floors,
 *  corners of cut stone, windows of a basement flat, a base of rough stone, a painted advertisement on the side, small air conditioners. */
export const MARK = { BAND: 1, FRIEZE: 2, CORBEL: 3, BELT: 4, QUOINS: 8, GARDEN: 16, ROUGH: 32, AD: 64, OLD: 128 } as const;

/** Limestone, grey stone, cream terra cotta, brownstone, white paint, dark paint, green paint, red sandstone. */
export const TRIMS = [0xbdb29b, 0xa39f94, 0xcdc2a3, 0x74503f, 0xd9d5ca, 0x35373a, 0x3c5247, 0x8a5242];
/** Window frames: black, white, green, brown, cream, grey, oxblood, bronze. */
export const FRAMES = [0x1b1c1e, 0xd2cfc6, 0x24372e, 0x43302a, 0xb5a98d, 0x6b6f70, 0x552823, 0x37312b];
/** Pressed metal cornices: black, green, brown, cream. */
export const METALS = [0x26292b, 0x2f4a3f, 0x4d3428, 0xb3a78c];

export const TRADES = 'none tavern restaurant taqueria pizza cafe cleaner hair clothes grocer bakery bank dentist books hardware florist liquor nails optician phone furniture realty tailor pet bike laundry gym noodles jeweler gallery'.split(' ');

/** Raised ground floor by style where the look does not say otherwise. */
const BASE: Record<number, number> = { [STYLE.FRAME]: 0.75, [STYLE.BRICK]: 1.05, [STYLE.GREYSTONE]: 1.35, [STYLE.COURTYARD]: 1.05, [STYLE.MODERN]: 0.15, [STYLE.CIVIC]: 1.05, [STYLE.CHURCH]: 1.65 };
/** A shop takes this much of the front. The floors above it share the rest. */
export const SHOP_H = 4.2;

const mix = (n: number) => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return (n ^ (n >>> 15)) >>> 0; };
/** A number from 0 to 1 that is always the same for the same two. */
export const dice = (seed: number, k: number) => mix(seed * 977 + k * 131 + 7) / 4294967296;

/** Lay the clothes of houses.bin over the buildings of a chunk. `far` tiles hold the same buildings without the garages, in the same order. */
export function dress(a: Pack['a'], h: Pack['a'] | null, chunk: number) {
  const n = a.bstyle?.length ?? 0, row = new Uint16Array(n), tone = new Uint8Array(n), trade = new Uint8Array(n), next = new Map<number, number>();
  for (let b = 0; b < n; b++) {
    const c = chunk >= 0 ? chunk : a.bch[b], end = h?.at[c + 1] ?? 0;
    let k = next.get(c) ?? h?.at[c] ?? 0;
    const from = k;
    while (k < end && h!.seed[k] !== a.bseed[b]) k++;
    if (k < end) { next.set(c, k + 1); a.bstyle[b] = h!.style[k]; row[b] = h!.row[k]; tone[b] = h!.tone[k]; trade[b] = h!.trade[k]; }
    else { next.set(c, from); row[b] = mix(a.bseed[b]) & 0xffff; tone[b] = a.bseed[b] % 251; }
  }
  a.brow = row; a.btone = tone; a.btrade = trade;
}

export function lookOf(a: Pack['a'], b: number): Look {
  const st = a.bstyle[b], seed = a.bseed[b], row = a.brow?.[b] ?? mix(seed) & 0xffff, tone = a.btone?.[b] ?? 0, y = a.byear?.[b] ? a.byear[b] + 1800 : 0, r = (k: number) => dice(row, k), shop = !!(a.bflag[b] & 1), pitched = a.proof[a.bp0[b]] >= 0;
  const L: Look = { style: st, seed, row, year: y, b0: BASE[st] ?? 0, win: WIN.TALL, head: HEAD.STONE, trim: 0, frame: 0, metal: 0, top: TOP.COPING, mark: 0, bay: 0, door: [0.16, 0.84, 0.5, 0.84, 0.16][row % 5], trade: a.btrade?.[b] ?? 0 };
  const of = (k: number, ...v: number[]) => v[Math.floor(r(k) * v.length)];
  // Without a year: what the style mostly is.
  const era = y || (st === STYLE.STORE || st === STYLE.COURTYARD ? 1915 : 1888 + Math.floor(r(1) * 34));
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
      L.top = of(7, TOP.STEP, TOP.STEP, TOP.CURVE, TOP.GABLE, TOP.STONE, TOP.STONE, TOP.COPING); L.mark = L.top === TOP.STONE ? MARK.BAND : of(9, 0, MARK.CORBEL, MARK.BAND); if (r(10) < 0.3) L.mark |= MARK.BELT;
      L.bay = r(11) < 0.3 ? 2 : r(11) < 0.52 ? 1 : 0;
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
    if (era > 1945) L.b0 = 0.3; else { L.top = of(8, TOP.STONE, TOP.STONE, TOP.STEP, TOP.CURVE); L.mark = MARK.BAND | (r(9) < 0.6 ? MARK.BELT : 0) | (r(10) < 0.4 ? MARK.QUOINS : 0) | MARK.GARDEN | MARK.ROUGH; L.bay = r(11) < 0.4 ? 1 : 0; }
  } else if (st === STYLE.MODERN) {
    const t = tone % 11, brick = t === 0 || t === 1 || t === 2 || t === 5 || t === 7 || t === 9 || t === 10;
    L.b0 = brick ? [0.15, 0.6, 0.9, 1.05][Math.floor(r(3) * 4)] : 0.15; if (shop) L.b0 = 0;
    L.win = brick ? of(4, WIN.PAIR, WIN.TRIPLE, WIN.FRENCH, WIN.TALL) : of(4, WIN.WIDE, WIN.WIDE, WIN.FRENCH); L.head = brick ? of(5, HEAD.FULL, HEAD.STONE, HEAD.STONE, HEAD.HOOD) : HEAD.NONE; L.trim = brick ? of(6, 0, 0, 2) : of(6, 5, 1, 5); L.frame = brick ? of(7, 0, 0, 1, 7) : of(7, 0, 0, 7);
    if (brick) { L.top = of(8, TOP.STONE, TOP.CURVE, TOP.GABLE, TOP.STEP, TOP.STONE); L.mark = MARK.BAND | (r(9) < 0.6 ? MARK.BELT : 0) | (r(10) < 0.35 ? MARK.QUOINS : 0) | (r(11) < 0.4 ? MARK.ROUGH : 0); L.bay = r(12) < 0.4 ? (r(13) < 0.5 ? 1 : 2) : 0; }
    else L.bay = r(12) < 0.3 ? 2 : 0;
  } else if (st === STYLE.INDUSTRIAL) { L.win = WIN.STEEL; L.head = r(4) < 0.4 ? HEAD.ARCH : HEAD.BRICK; L.trim = 1; L.frame = of(5, 2, 5, 0, 3); L.mark = MARK.CORBEL; L.top = r(6) < 0.3 ? TOP.STEP : TOP.COPING; }
  else if (st === STYLE.CIVIC) { L.win = WIN.TRIPLE; L.head = HEAD.FULL; L.frame = of(5, 1, 4, 0); L.top = TOP.STONE; L.mark = MARK.BAND | MARK.BELT | MARK.QUOINS | MARK.ROUGH; }
  else if (st === STYLE.TOWER_OLD) { L.win = of(4, WIN.TALL, WIN.PAIR); L.trim = of(5, 0, 2); L.frame = of(6, 0, 1, 2); L.top = TOP.STONE; L.mark = MARK.BAND | MARK.BELT | MARK.ROUGH; }
  else if (st === STYLE.CHURCH) { L.head = HEAD.ROUND; L.mark = MARK.CORBEL | MARK.ROUGH; }
  else if (st === STYLE.GARAGE) { L.win = Math.floor(r(4) * 3); L.frame = Math.floor(dice(seed, 5) * 8); }
  if (era < 1960 && st <= STYLE.STORE) L.mark |= MARK.OLD;
  if ((st === STYLE.STORE || st === STYLE.BRICK && shop || st === STYLE.INDUSTRIAL) && dice(seed, 14) < 0.4) L.mark |= MARK.AD;
  if (shop) L.b0 = 0;
  return L;
}

/** Storeys to draw: the recorded count unless it makes floors implausibly tall or low. H goes from the ground to the top of the wall. */
export function storeys(L: Look, shop: boolean, rec: number, H: number): number {
  const st = L.style, top = st === STYLE.FRAME ? 0.4 : 0.8, tall = st === STYLE.INDUSTRIAL || st === STYLE.CIVIC || st === STYLE.BIGBOX ? 5.4 : 4.3;
  if (st === STYLE.CHURCH) return 1;
  if (shop) { const h = H - SHOP_H - top, n = Math.max(1, rec) - 1; return h < 2.3 ? 1 : 1 + (n < 1 || h / n > tall ? Math.max(1, Math.round(h / (tall - 0.9))) : h / n < 2.45 ? Math.max(1, Math.floor(h / 2.7)) : n); }
  const h = Math.max(2, H - L.b0 - top), n = Math.max(1, rec);
  return h / n > tall ? Math.max(1, Math.round(h / (tall - 0.9))) : h / n < 2.45 ? Math.max(1, Math.floor(h / 2.7)) : n;
}
/** Height of one floor, as the shader has it. */
export const floorH = (L: Look, shop: boolean, lv: number, H: number) => { const top = L.style === STYLE.FRAME ? 0.4 : 0.8; return shop ? Math.max(2.2, (H - SHOP_H - top) / Math.max(1, lv - 1)) : Math.max(2.2, (H - L.b0 - top) / lv); };

/** How a front is laid out: the bay takes a stretch of it, the door and the windows share what is left. */
export interface Front { bay: { u: number; w: number; d: number; kind: number } | null; door: number }
export function frontOf(k: Look, L: number, lv: number, shop: boolean, door: boolean): Front {
  const st = k.style, home = st === STYLE.BRICK || st === STYLE.GREYSTONE || st === STYLE.FRAME || st === STYLE.MODERN || st === STYLE.STORE;
  let bay: Front['bay'] = null;
  if (home && k.bay && L > 5.2 && L < 13.5 && lv >= 2 && lv <= 5 && !(shop && lv < 2)) {
    const w = Math.min(k.bay === 2 ? 3.4 : 3.2, L * 0.5), left = k.door > 0.5 || (k.door === 0.5 && (k.row & 1024) > 0), room = L - w - 0.35;
    if (room > 2.2 || shop) bay = { u: shop ? L / 2 : left ? 0.35 + w / 2 : L - 0.35 - w / 2, w, d: k.bay === 2 ? 0.62 : 0.85, kind: k.bay };
  }
  if (!door) return { bay, door: 0 };
  let u: number;
  if (bay && !shop) { const a = bay.u < L / 2 ? bay.u + bay.w / 2 : 0, b = bay.u < L / 2 ? L : bay.u - bay.w / 2, m = b - a; u = a + (m > 5.2 ? (k.door > 0.5 ? m - 1.3 : 1.3) : m / 2); }
  else u = Math.min(Math.max(L * k.door, 1.15), L - 1.15);
  return { bay, door: u };
}

/** Which of the painted signs a shop gets: two for every trade. */
export const signOf = (trade: number, seed: number) => (Math.max(1, trade || 1 + (seed % (TRADES.length - 1))) - 1) * 2 + ((seed >> 5) & 1);
