import type { Pack } from '../format';
import type { Shape } from './shape';

/** Buildings since 1945: how one is put together, where windows and trim do not say it. A page names it with `type`, for the others `typeOf` draws it by lot. The numbers go to the shader (walls.ts, `make`) in three bits:
 *  open balconies within the wall, one over the other; piers from the ground to the roof with wide windows between them; boxes of another colour before a plain wall; floors of concrete that
 *  show, with brick under the windows; windows in bands from end to end; a frame of concrete or steel, glass from floor to ceiling; balconies that stand out before glass doors. */
export const TYPE = { loggias: 1, piers: 2, boxes: 3, slabs: 4, ribbon: 5, grid: 6, balconies: 7 } as const;
const T = TYPE;
/** For each of them: how far apart the windows are, how wide, how high they begin over the floor and how much is left over them. The shader has the same table. */
export const MAKES = [[1, 1, 0, 0], [3.9, 2.3, 0.5, 0.45], [4.3, 3.2, 0.14, 0.55], [3.3, 2.1, 0.4, 0.45], [4.8, 3.5, 0.95, 0.36], [1.7, 1.6, 0.95, 0.8], [4.9, 4.4, 0.06, 0.38], [3.7, 2.3, 0.5, 0.45]];
/** How many windows a wall of that kind has in a row, and which of them are balconies: every second one, or the only one. */
export const cells = (type: number, L: number) => Math.max(1, Math.floor((L - 0.35) / MAKES[type][0]));
export const open = (n: number, seed: number, i: number) => n < 2 || (i + Math.floor((seed & 255) * 0.1)) % 2 === 0;

/** Weights in the order of TYPE, with none before them. Homes on a narrow lot, blocks of brick and panels, blocks of the years after the war, towers. */
type Row = [before: number, weights: number[]];
const SMALL: Row[] = [[1996, [1]], [2009, [74, 10, 0, 0, 0, 0, 0, 16]], [9999, [62, 24, 0, 0, 0, 0, 0, 14]]],
  WIDE: Row[] = [[1998, [14, 8, 42, 0, 0, 0, 0, 36]], [2009, [8, 16, 32, 0, 0, 0, 8, 36]], [2016, [4, 24, 16, 28, 0, 0, 14, 14]], [9999, [2, 28, 10, 36, 0, 0, 14, 10]]],
  FLATS: Row[] = [[1955, [80, 0, 0, 0, 8, 0, 0, 12]], [1985, [34, 0, 0, 0, 34, 0, 0, 32]], [9999, [1]]],
  TOWER: Row[] = [[1955, [60, 0, 30, 0, 10]], [1972, [8, 12, 20, 0, 34, 0, 8, 18]], [1990, [8, 20, 18, 0, 22, 0, 6, 26]], [9999, [0, 26, 18, 0, 0, 0, 18, 38]]];
export interface Lot { modern: boolean; tower: boolean; flats: boolean; era: number; /** Longest wall on the street. */ front: number; floors: number; shop: boolean }
/** What a building without a page gets, `v` from 0 to 1 being its lot. */
export function typeOf(k: Lot, v: number): number {
  const rows = k.tower ? TOWER : k.flats && k.front > 13 && k.floors > 2 ? FLATS : !k.modern || k.floors < 3 ? null : k.front >= 13.5 ? WIDE : k.front > 5.4 ? SMALL : null; if (!rows) return 0;
  const w = rows.find(([y]) => k.era < y)![1]; let t = v * w.reduce((m, n) => m + n, 0); for (let i = 0; i < w.length; i++) { t -= w[i]; if (t < 0) return i; } return 0;
}
/** Balconies that stand out need a wall of their own: where the lowest block of a building carries another one and has room for less than three floors of them, single ones hung over the shops, below the open ones
 *  in the wall that the shader draws further up. There all of them are in the wall. */
export function based(a: Pack['a'], b: number, type: number): number {
  const { bp0, pz1, bgmed } = a, q = bp0[b]; if (type !== TYPE.balconies || pz1[q] - bgmed[b] > 1250) return type;
  for (let p = q + 1; p < bp0[b + 1]; p++) if (pz1[p] > pz1[q] + 250) return TYPE.loggias; return type;
}

/** Townhouses of one build stand mirrored, their doors side by side in pairs: 1 or -1 for the end of the front at which the door of house b is, 0 if it is in no such row. */
export function paired(a: Pack['a'], b: number): number {
  const { bp0, pr0, rv0, vxy, vf, brow, byear } = a; let R = ROWS.get(a);
  if (!R) { // every row of its own lot and year, along its street
    ROWS.set(a, (R = new Int8Array(brow.length))); const all = new Map<number, [b: number, x: number, z: number, ux: number, uz: number, L: number][]>();
    for (let k = 0; k < brow.length; k++) {
      if (!(byear?.[k] >= 178)) continue; const s = rv0[pr0[bp0[k]]], e = rv0[pr0[bp0[k]] + 1]; let n = 0, f = -1; for (let i = s; i < e; i++) if ((vf[i] & 7) === 6) { n++; f = i; } if (n !== 1) continue;
      const j = f + 1 < e ? f + 1 : s, x = vxy[f * 2] * 0.01, z = vxy[f * 2 + 1] * 0.01, dx = vxy[j * 2] * 0.01 - x, dz = vxy[j * 2 + 1] * 0.01 - z, L = Math.hypot(dx, dz); if (L > 4.4 && L < 9) { const q = brow[k] * 256 + byear[k], l = all.get(q); (l ?? all.set(q, []).get(q)!).push([k, x + dx / 2, z + dz / 2, dx / L, dz / L, L]); }
    }
    for (const l of all.values()) if (l.length > 2) {
      const [, x0, z0, ux, uz] = l[0], q = l.map((h) => ({ h, t: (h[1] - x0) * ux + (h[2] - z0) * uz, o: (h[2] - z0) * ux - (h[1] - x0) * uz })).filter(({ h, o }) => Math.abs(o) < 2.5 && h[3] * ux + h[4] * uz > 0.95).sort((m, n) => m.t - n.t);
      for (let i = 0; i + 1 < q.length; i++) if (!R[q[i].h[0]] && q[i + 1].t - q[i].t < (q[i].h[5] + q[i + 1].h[5]) / 2 + 0.5) { R[q[i].h[0]] = 1; R[q[i + 1].h[0]] = -1; }
    }
  }
  return R[b];
}
const ROWS = new WeakMap<Pack['a'], Int8Array>();

/** The sign of a car park, a white P on blue to both sides, beside the way in, and u, where that is: the shader opens the middle one of its fields. */
export const wayIn = (L: number) => { const w = Math.max(6, L / Math.max(1, Math.floor(L / 8))); return { u: (Math.floor((0.5 * L) / w) + 0.5) * w, w }; };
export function parking(S: Shape) {
  S.box(0.75, 4.5, 0, 1.1, 1.7, 0.16, 0x1f4f94, 8, 'k'); S.box(0.15, 4.9, 0, 0.3, 0.08, 0.08, 0x2b2d2e);
  for (const o of [1, -1]) for (const [x0, y0, x1, y1] of [[-0.24, -0.5, -0.08, 0.5], [-0.08, 0.34, 0.24, 0.5], [-0.08, -0.06, 0.24, 0.1], [0.14, 0.1, 0.26, 0.34]]) { const a = 0.75 - o * x0, b = 0.75 - o * x1, z = -o * 0.085; S.quad([a, 4.5 + y0, z], [b, 4.5 + y0, z], [b, 4.5 + y1, z], [a, 4.5 + y1, z], 0xf0f0ec, 8, true); }
}

/** What stands out of a front of that kind: boxes, from the second floor on. And its doors: one, or one for every 45 m. */
export function lateFront(type: number, L: number, lv: number, shop: boolean, door: boolean, at: number, lot: number): { bays: { u: number; w: number; d: number; kind: number }[]; doors: number[]; n: number } {
  const bays: { u: number; w: number; d: number; kind: number }[] = [], doors: number[] = [], m = Math.max(1, Math.round(L / 45));
  if (type === T.boxes && lv >= 3 && L > 9) { const n = Math.max(1, Math.round(L / 10.5)), S = L / n, w = Math.min(4.4, S * 0.44), o = (lot - 0.5) * (S - w - 1.6) * 0.6; for (let i = 0; i < n; i++) bays.push({ u: (i + 0.5) * S + (i % 2 ? -o : o), w, d: 0.7, kind: 5 }); }
  if (door && !shop) for (let i = 0; i < m; i++) doors.push(L < LOBBY_FROM ? Math.min(Math.max(L * at, 1.15), L - 1.15) : ((i + 0.5) * L) / m);
  return { bays, doors, n: 1 };
}
/** From how many metres of front on such a building has a wide entrance with two leaves. The shader has the same number. */
export const LOBBY_FROM = 9.5;

/** The second colour of a building with boxes: metal, wood, light or dark panels, whichever stands out from the wall. */
export function boxColor(front: number[], lot: number): number[] {
  const light = front[0] * 0.3 + front[1] * 0.6 + front[2] * 0.1 > 120, l = light ? [[58, 60, 64], [46, 48, 52], [122, 84, 56], [70, 74, 80], [136, 74, 52]] : [[206, 202, 192], [186, 128, 78], [150, 104, 68], [222, 219, 211], [176, 96, 62]];
  return l[Math.floor(lot * l.length)];
}
