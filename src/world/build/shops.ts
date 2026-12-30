import { STYLE } from '../palette';
import { BOARDS } from './boards';
import { dice, nameId, placeOf, shopDoors, type Look } from './look';
import { COUNTS, FROM } from './spread';

/** What a shop front is built like, a number for the shader (GLASS and PANES in render/walls.ts): as the modules that hang things on it know it; painted wood or iron with a panelled foot and a row of small panes; tile
 *  and bronze of the twenties under prism glass; enamel panels and aluminum of the fifties and sixties; an old opening bricked up around a smaller window; a whole ground floor in one dark paint with tall panes; the
 *  dark metal grid of new buildings, down to the ground; a door of glass that rolls up. */
export const FRONT = { MADE: 0, WOOD: 1, TILE: 2, METAL: 3, FILLED: 4, DARK: 5, NEW: 6, ROLLS: 7 } as const;
/** What hangs over it: nothing, an awning under the sign, one that carries the name itself, a thin slab. */
export const OVER = { NONE: 0, AWNING: 1, NAMED: 2, SLAB: 3 } as const;
/** The place of FOR LEASE among the names, for a shop that stands empty, and of nothing at all. */
export const LEASE = 58;

/** One shop: the stretch of the wall from u0 to u1, its front, the end at which the door to the flats is (-1 where the stretch begins, 1 where it ends, 0 there is none), the number of its name, what it sells (0 if it
 *  is empty), what hangs over it, and whether a name of today hangs there. */
export interface Stretch { u0: number; u1: number; front: number; way: -1 | 0 | 1; name: number; trade: number; over: number; board: boolean; /** No shop: people live here, on the side street behind the shop at the corner. */ home?: boolean }
/** A wall with shops: which one, its middle, its direction and its length. `flank`: no front on the map, only the house has one face all round: the first shop goes on there, with its name once on each side. */
export interface Edge { i: number; x: number; z: number; ux: number; uz: number; L: number; main: boolean; flank?: boolean }

/** How many shops of every trade there are among a hundred, in the order of TRADES: after the city's licenses for the names on boards. */
const MANY = [0, 11, 15, 3, 3, 9, 4, 14, 8, 5, 4, 2, 3, 2, 1, 2, 3, 5, 2, 1, 2, 3, 1, 3, 1, 1, 5, 6, 1, 3];
/** Of a hundred fronts so many are of each kind, by the year the house was built: after 40 fronts of all decades on pictures of the street of 2022. An old house has seldom kept its first one. */
const KINDS: [number, number[]][] = [[1916, [0, 32, 9, 7, 20, 28, 0, 4]], [1946, [0, 9, 33, 10, 20, 23, 2, 3]], [1980, [0, 0, 4, 42, 36, 11, 5, 2]], [1996, [0, 0, 4, 10, 36, 6, 44, 0]], [9999, [0, 0, 3, 0, 7, 13, 75, 2]]];
/** Streets of boutiques and restaurants, where fronts are done up, and those of repair shops and laundries: x and z of a corner, then of the other, then 1 or -1. */
const STREETS = [[-700, 160, 360, 270, 1], [60, -150, 170, 980, 1], [-1200, -3750, -1080, -1900, 1], [-2330, 300, -2230, 1500, 1], [-2450, 1000, -1900, 1500, 1], [-2650, 1800, -1520, 1910, 1], [1220, 350, 1330, 2000, 1], [1650, 1400, 2300, 2300, 1], [-330, -240, 470, -150, 1],
  [-3230, -4300, -3050, 2900, -1], [-3230, 2560, 900, 2760, -1], [-1620, -4300, -1420, 900, -1], [-3100, -3860, 60, -3740, -1], [-3100, -1470, -1300, -1370, -1], [-2600, -4300, -1900, -3000, -1]];
const draw = (w: number[], v: number) => { let t = v * w.reduce((m, n) => m + n, 0); for (let i = 0; i < w.length; i++) { t -= w[i]; if (t < 0) return i; } return 0; };
/** Where the names of a block of the map begin, for every trade: blocks within 600 m of each other never take the same ones (spread.ts). */
let from: Map<string, string> | null = null;

/** Hands out the names of one block of the map: the next of a trade that nobody has yet. */
export function names(at?: [number, number]) {
  from ??= new Map(FROM.split('!').map((l) => { const [k, t = ''] = l.split('"'); return [k, t]; }));
  const mine = from.get(at ? `${Math.floor(at[0] / 256)},${Math.floor(at[1] / 256)}` : '') ?? '', took: number[] = [];
  return (t: number) => { const n = COUNTS[t], c = (mine.charCodeAt(t - 1) || 32) - 35; took[t] = (took[t] ?? -1) + 1; return nameId(t, ((c < 0 ? 0 : c) * Math.ceil(n / 90) + took[t]) % n); };
}

let boards: Float32Array | null = null;
/** The shops of one block of the map. `at`: where its middle is in the world. */
export function shops(at?: [number, number], next = names(at)) {
  if (!boards) { const l = BOARDS.split(' '); boards = new Float32Array(l.length * 3); l.forEach((t, i) => { const [x, z, k] = t.split(','); boards!.set([+x / 10, +z / 10, k ? +k : 0], i * 3); }); }
  const near: [number, number, number][] = []; if (at) for (let i = 0; i < boards.length; i += 3) { const x = boards[i] - at[0], z = boards[i + 1] - at[1]; if (Math.abs(x) < 150 && Math.abs(z) < 150) near.push([x, z, boards[i + 2]]); }
  /** The shops so far: where, and what they sell. */
  const named: [number, number, number][] = [];
  /** The fronts of a building. `high`: metres to the top of its walls, `made`: something hangs on it that knows its front as it was. */
  return (K: Look, sd: number, high: number, made: boolean, E: Edge[], page: boolean): Map<number, Stretch[]> => {
    const out = new Map<number, Stretch[]>(), st = K.style, M = E.reduce((m, e) => (e.L + (e.main ? 100 : 0) > m.L + (m.main ? 100 : 0) ? e : m)), wx = (at?.[0] ?? 0) + M.x, wz = (at?.[1] ?? 0) + M.z;
    const smart = STREETS.find(([x0, z0, x1, z1]) => wx > x0 && wx < x1 && wz > z0 && wz < z1)?.[4] ?? 0, d = (k: number) => dice(sd, k);
    const large = st === STYLE.BIGBOX || st === STYLE.INDUSTRIAL || st > STYLE.CIVIC, share = [...KINDS.find(([y]) => K.era < y)![1]];
    if (smart > 0) { share[1] *= 1.6; share[3] *= 0.4; share[4] *= 0.25; share[5] *= 1.4; } else if (smart < 0) { share[1] *= 0.7; share[3] *= 1.6; share[4] *= 1.6; share[5] *= 0.6; }
    if (large) { share.fill(0); share[K.era < 1980 && st !== STYLE.TOWER_GLASS ? 3 : 6] = 1; if (st === STYLE.TOWER_OLD) { share.fill(0); share[2] = 1; } }
    const own = draw(share, d(100));
    for (const e of [...E].sort((p, q) => Math.hypot(p.x - M.x, p.z - M.z) - Math.hypot(q.x - M.x, q.z - M.z))) {
      const m = Math.max(1, Math.floor(e.L / 6.5)), w = e.L / m, doors = shopDoors(e.L, sd), list: Stretch[] = [];
      const turned = out.size > 0 && !E.some((o) => out.has(o.i) && o.ux * e.ux + o.uz * e.uz > 0.7); // round the corner it is the same shop
      // The way up to the flats, beside the shop: at the end where the door of the shop leaves room for it.
      const up = !made && high > 6.6 && e.L > 4.9 && (e.main || !E.some((o) => o.main)) && st >= STYLE.FRAME && st <= STYLE.MODERN && d(101) < 0.8, at0 = doors[0] / w, at1 = (doors[m - 1] - (m - 1) * w) / w, end = !up ? 0 : d(102) < 0.5 ? (at0 > 0.4 ? -1 : at1 < 0.6 ? 1 : 0) : at1 < 0.6 ? 1 : at0 > 0.4 ? -1 : 0;
      if (e.flank && e !== M && out.size) {
        const t = out.get(M.i)![0], told = e.L < 3 || E.some((o) => out.has(o.i) && o.ux * e.ux + o.uz * e.uz > 0.7);
        out.set(e.i, Array.from({ length: m }, (_, k) => {
          const u = (k + 0.5) * w - e.L / 2, b = near.find((b) => Math.hypot(b[0] - e.x - e.ux * u, b[1] - e.z - e.uz * u) < 1.6), trade = b?.[2] === 31 ? 0 : b?.[2] || t.trade || (b ? 2 : 0); // a name of today may hang here too
          return { ...t, u0: k * w, u1: (k + 1) * w, way: 0, board: !!b, over: OVER.NONE, trade, front: b?.[2] === 31 ? FRONT.MADE : t.front, name: b ? nameId(trade, -1) : t.name === LEASE || placeOf(t.name) < 0 ? t.name : k || told ? nameId(t.trade, -1) : t.name };
        })); continue;
      }
      for (let k = 0; k < m; k++) {
        const u = (k + 0.5) * w, x = e.x + e.ux * (u - e.L / 2), z = e.z + e.uz * (u - e.L / 2), q = (n: number) => d(n + 17 * k + (e === M ? 0 : 400 + (Math.round(Math.abs(e.x * 3 + e.z)) % 97))), first = e === M && !k;
        const board = near.find((b) => Math.hypot(b[0] - x, b[1] - z) < 1.6), home = board?.[2] === 31, said = home ? 0 : board?.[2] ?? 0;
        let trade = said || (first || turned && !k ? K.trade : 0) || draw(MANY, q(103)); if (trade > 29) trade = 2;
        if (!first && !said && !(turned && !k)) for (let t = 0; t < 6 && named.some((o) => o[2] === trade && Math.hypot(o[0] - x, o[1] - z) < 30); t++) trade = draw(MANY, q(110 + t)); // not two of one kind side by side
        const none = !board && !made && !(turned && !k) && q(104) < (first && K.trade ? (page ? 0 : 0.03) : smart > 0 ? 0.09 : 0.14), name = none ? LEASE : turned && !k && !board ? out.get(M.i)![0].name : board ? nameId(trade, -1) : next(trade);
        if (!none) named.push([x, z, trade]);
        const eats = trade >= 1 && trade <= 5 || trade === 27; let front: number = made || home ? FRONT.MADE : m > 1 && own < 6 && own !== 2 && q(105) < 0.35 ? draw(share, q(106)) : own; if (front === FRONT.ROLLS && (!eats || w < 5.6)) front = FRONT.DARK;
        const way = end < 0 && !k ? -1 : end > 0 && k === m - 1 ? 1 : 0, p = q(107), sign = [0, 0.4, 0.38, 0.28, 0.48, 0.2, 0.1, 0.1][front];
        const over = none || home ? OVER.NONE : board ? (p < 0.24 ? OVER.AWNING : front === FRONT.NEW && p < 0.32 ? OVER.SLAB : OVER.NONE) : p < sign ? OVER.NAMED : p < sign + 0.1 ? OVER.AWNING : front === FRONT.NEW && p < 0.42 ? OVER.SLAB : OVER.NONE;
        list.push({ u0: k * w, u1: (k + 1) * w, front, way: way as -1 | 0 | 1, name, trade: none || home ? 0 : trade, over, board: !!board });
      }
      // The shops stand on the main street. Round the corner the first one has a window more, and behind it people live, but for the places where a name of today hangs.
      const side = !made && !e.flank && e !== M && st >= STYLE.FRAME && st <= STYLE.MODERN && high > 6.6 && m > 1 && Math.abs(e.ux * M.ux + e.uz * M.uz) < 0.6;
      if (side) {
        const near_ = (t: number) => Math.hypot(e.x + e.ux * t - M.x, e.z + e.uz * t - M.z), first = near_(-e.L / 2) < near_(e.L / 2) ? 0 : m - 1, seen = !turned;
        for (let k = m - 1; k >= 0; k--) if (!list[k].board && (k !== first || seen)) { const n = list[k + 1]; if (n?.home) { n.u0 = list[k].u0; list.splice(k, 1); } else Object.assign(list[k], { home: true, way: 0, over: OVER.NONE, trade: 0, front: FRONT.MADE, name: out.get(M.i)![0].name }); }
      }
      out.set(e.i, list);
    }
    return out;
  };
}
