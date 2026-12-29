import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { group, type Kit, type Place } from '../exteriors/kit';

/** Large blocks of flats that nobody has photographed for us: what stands out from their walls. Where the balconies, bays and doors are is a guess after the year and the size; the walls, the
 *  storeys and the courts come from the survey and the records (world/book/lincolnnorth.ts, broadway.ts). One line a front. */
const B = M.BRICK, CUT = M.CONCRETE, IRON = 0x26292b;
type Wall = [bx: number, bz: number, ax: number, az: number];
export interface Front {
  /** The wall from its left end to its right end for somebody inside, as pipeline/look.py gives the corners the other way round. */ q: Wall;
  /** Height of the first floor with flats over the ground, of a storey, and how many there are. */ y: number; u: number; n: number;
  /** Stacks of balconies: metres from the middle, width, depth, and what keeps people from falling. */ balc?: number[]; w?: number; d?: number; rail?: 'bars' | 'glass' | 'sheet'; slab?: number; from?: number;
  /** Bays: metres from the middle, width. */ bays?: number[]; bw?: number; bay?: number; code?: number;
  /** Flat piers over the whole height, how many spaces between them, colour. */ piers?: number; pier?: number; top?: number;
  /** The way in: metres from the middle, and what is over it. */ door?: number; over?: 'steel' | 'cloth' | 'stone'; tint?: number;
  /** A row of houses: how many, and the colours that take turns. */ houses?: number; cols?: number[]; trim?: number;
}

const chance = (a: number, b: number) => { const v = Math.sin(a * 12.99 + b * 78.23) * 43758.55; return v - Math.floor(v); };
/** Panes as the painted walls beside them have them: most are dark, some have a blind or a curtain, some a light at night. Glass that mirrors the sky would stand out as a pale plate. */
function win(D: Shape, x: number, y: number, z: number, w: number, h: number, o: { cols: number; rows: number; trim: number; head?: number; sill?: boolean }) {
  const q = (e: number, a: number, b: number, c: number, d: number, color: number, m = 0) => D.quad([x + e, c, b], [x + e, c, a], [x + e, d, a], [x + e, d, b], color, m), a = z - w / 2, b = z + w / 2, r = chance(y, z), s = chance(z, y + w);
  q(0.02, a - 0.1, b + 0.1, y - 0.1, y + h + 0.1, IRON); q(0.035, a, b, y, y + h, 0x262e34, r > 0.62 ? M.WINDOW : 0); if (s < 0.3) q(0.045, a, b, y + h * (0.35 + s), y + h, 0xa39d8e); else if (s < 0.5) { q(0.045, a, a + w * 0.2, y, y + h, 0x8d887c); q(0.045, b - w * 0.2, b, y, y + h, 0x8d887c); }
  for (let i = 1; i < o.cols; i++) q(0.055, a + (w * i) / o.cols - 0.04, a + (w * i) / o.cols + 0.04, y, y + h, IRON); for (let i = 1; i < o.rows; i++) q(0.055, a, b, y + (h * i) / o.rows - 0.04, y + (h * i) / o.rows + 0.04, IRON);
  D.box(x + 0.08, y - 0.18, z, 0.18, 0.16, w + 0.3, o.trim, CUT, 'klr'); if (o.head) D.box(x + 0.05, y + h + 0.2, z, 0.12, o.head, w + 0.3, o.trim, CUT, 'klr');
}
/** A balcony with its door behind it. The sheet of glass or metal costs a sixth of the bars. */
function balcony(D: Shape, y: number, z: number, w: number, d: number, rail: Front['rail'], slab: number) {
  D.box(d / 2, y - 0.1, z, d, 0.2, w, slab, CUT, 'k'); win(D, 0.02, y + 0.12, z, w * 0.72, 2.05, { cols: 2, rows: 1, trim: slab });
  const a = z - w / 2 + 0.04, b = z + w / 2 - 0.04, x = d - 0.05, T = y + 1.02;
  if (rail === 'bars') { const n = Math.round(w / 0.3); for (let i = 0; i <= n; i++) D.box(x, y + 0.5, a + ((b - a) * i) / n, 0.03, 1, 0.03, IRON, 0, 'tbk'); for (const e of [a, b]) for (let i = 1; i < 4; i++) D.box((x * i) / 4, y + 0.5, e, 0.03, 1, 0.03, IRON, 0, 'tb'); }
  else { const c = rail === 'glass' ? 0x7d8f93 : 0x4a4f51, m = rail === 'glass' ? 0 : M.MESH; D.quad([x, y + 0.08, b], [x, y + 0.08, a], [x, y + 0.95, a], [x, y + 0.95, b], c, m, true); for (const e of [a, b]) D.quad([0, y + 0.08, e], [x, y + 0.08, e], [x, y + 0.95, e], [0, y + 0.95, e], c, m, true); }
  D.box(x, T, z, 0.06, 0.05, w, IRON, 0); for (const e of [a, b]) D.box(x / 2, T, e, x, 0.05, 0.05, IRON, 0, 'k');
}
/** The way in: a pair of glass doors in a dark frame under a roof of steel, of cloth or in a frame of stone. */
function entry(p: Place, z: number, over: Front['over'], tint: number) {
  const D = p.draw; D.box(0.06, 1.35, z, 0.12, 2.75, 2.5, IRON, 0, 'kb'); for (const s of [1, -1]) D.box(0.13, 1.22, z + s * 0.55, 0.03, 2.2, 0.92, 0x49565e, M.WINDOW, 'k');
  if (over === 'stone') { for (const s of [1, -1]) D.box(0.2, 1.7, z + s * 1.55, 0.44, 3.6, 0.55, tint, CUT, 'kb'); D.box(0.26, 3.55, z, 0.6, 0.6, 4, tint, CUT, 'k'); D.box(0.3, 3.92, z, 0.76, 0.16, 4.3, tint, CUT, 'k'); }
  else if (over === 'cloth') { D.quad([1.9, 2.7, z + 1.5], [1.9, 2.7, z - 1.5], [0.05, 3.7, z - 1.5], [0.05, 3.7, z + 1.5], tint, M.FABRIC, true); D.quad([1.9, 2.4, z + 1.5], [1.9, 2.4, z - 1.5], [1.9, 2.7, z - 1.5], [1.9, 2.7, z + 1.5], tint, M.FABRIC, true); }
  else { D.box(0.85, 2.95, z, 1.7, 0.18, 3.4, tint, 0, 'k'); for (const s of [1, -1]) D.beam([0.05, 4, z + s * 1.4], [1.5, 3.05, z + s * 1.4], 0.05, IRON); }
  for (const s of [1, -1]) D.box(0.14, 2.1, z + s * 1.42 * (over === 'stone' ? 1.42 : 1), 0.16, 0.4, 0.16, 0xffe2a6, M.LAMP, 'k');
}
export function front(k: Kit, f: Front) {
  const [bx, bz, ax, az] = f.q, p = k.wall(ax, az, bx, bz), D = p.draw, l = Math.hypot(bx - ax, bz - az), H = f.y + f.u * f.n;
  if (f.piers) { for (let i = 0; i <= f.piers; i++) D.box(0.13, (H + 0.1) / 2, -l / 2 + 0.3 + ((l - 0.6) * i) / f.piers, 0.28, H + 0.7, 0.6, f.pier ?? 0x7a5a48, B, 'kbt'); }
  if (f.top !== undefined) { D.box(0.16, H + 0.2, 0, 0.44, 0.34, l + 0.2, f.top, CUT, 'k'); D.box(0.1, H - 0.35, 0, 0.26, 0.3, l, f.top, CUT, 'k'); }
  for (const z of f.balc ?? []) for (let i = f.from ?? 0; i < f.n; i++) balcony(D, f.y + f.u * i + 0.1, z, f.w ?? 3, f.d ?? 1.4, f.rail ?? 'sheet', f.slab ?? 0xb9b2a5);
  for (const z of f.bays ?? []) { const w = f.bw ?? 3, c = f.bay ?? 0x8a5a46, d = 0.75; D.box(d / 2, (f.y - 0.5 + H) / 2, z, d, H - f.y + 0.5, w, c, f.code ?? B, 'k'); D.box(d / 2, H + 0.06, z, d + 0.16, 0.16, w + 0.2, f.trim ?? 0xcfc6b2, CUT, 'k'); D.box(d / 2, f.y - 0.56, z, d + 0.1, 0.16, w + 0.14, f.trim ?? 0xcfc6b2, CUT, 'k'); if (f.y < 3) p.bump(0, d, z - w / 2, z + w / 2, f.y - 0.5, H);
    for (let i = 0; i < f.n; i++) win(D, d, f.y + f.u * i + 0.45, z, w - 0.7, f.u - 1.15, { cols: 3, rows: 1, trim: f.trim ?? 0xcfc6b2, sill: true }); }
  if (f.door !== undefined) entry(p, f.door, f.over, f.tint ?? 0x2e3234);
  if (f.houses) { // each house: a pier at the party wall, a step, a door with a hood, a bay on every second one, a parapet of its own height
    const n = f.houses, u = l / n, cs = f.cols ?? [0x8b4b3c], st = f.trim ?? 0xc9c0ad; for (let i = 0; i < n; i++) { const c = cs[i % cs.length], z = -l / 2 + u * (i + 0.5), m = i % 2 ? 1 : -1, dz = z + m * u * 0.28, wz = z - m * u * 0.16;
      D.box(0.03, H / 2, z, 0.1, H + 0.9, u - 0.08, c, B, 'kbt'); D.box(0.06, 0.35, z, 0.16, 1.5, u - 0.08, st, CUT, 'kb'); D.box(-0.02, H + 0.45 + (i % 3) * 0.22, z, 0.5, 0.9 + (i % 3) * 0.44, u - 0.1, c, B, 'b'); D.box(0, H + 0.95 + (i % 3) * 0.44, z, 0.62, 0.16, u, st, CUT);
      p.box(0.5, 0, dz, 0.9, 0.7, 1.5, 0xb4aea1, CUT, 'kb'); D.box(0.1, 1.55, dz, 0.08, 2.4, 1.05, [0x2f3c36, 0x5a2a26, 0x27313f, 0x3b2c22][(i * 3) % 4], 0, 'k'); D.box(0.45, 2.95, dz, 0.8, 0.16, 1.6, IRON, 0, 'k'); D.box(0.13, 2.2, dz - m * 0.8, 0.14, 0.3, 0.14, 0xffe2a6, M.LAMP, 'k');
      for (let j = 0; j < f.n; j++) { const y = f.y + f.u * j, W = u * 0.5; if (j && j < 3 && i % 2 === 0) { D.box(0.4, y + f.u / 2 - 0.1, wz, 0.72, f.u, W + 0.5, j ? 0x4d5355 : c, M.CORRUGATED, 'k'); win(D, 0.76, y + 0.45, wz, W, f.u - 1.2, { cols: 3, rows: 1, trim: 0x4d5355 }); } else win(D, 0.09, y + 0.6, wz, W, f.u - 1.3, { cols: 2, rows: 1, trim: st, head: 0.2 }); if (j) win(D, 0.09, y + 0.6, dz, 1, f.u - 1.3, { cols: 1, rows: 2, trim: st, head: 0.2 }); } } }
}
const draw = (F: Front[]) => (k: Kit) => { for (const f of F) front(k, f); };

/** Lincoln Park, by quarters. */
export function flats(g: Game) {
  const put = (id: string, x: number, z: number, F: Front[]) => group(g, id, x, z, 260, draw(F));
  put('ln:flats-clark', 650, -1290, [
    { q: [651.1, -1338.2, 634.9, -1374.3], y: 3.5, u: 3.4, n: 6, balc: [-13, -4.4, 4.4, 13], w: 4.2, d: 1.5, rail: 'glass', slab: 0xd0c8b8, door: 8.7, tint: 0x33383a }, // 2753 N Hampden
    { q: [741.3, -1071.2, 758.5, -1031.6], y: 3.3, u: 2.75, n: 6, balc: [-12, -4, 4, 12], w: 2.6, d: 1.3, rail: 'bars', slab: 0xb0a88f }, { q: [758.5, -1031.6, 743.5, -1025], y: 3.3, u: 2.75, n: 6, door: 0, tint: 0x6b5c3a }, // 2600 N Hampden
    { q: [838.1, -1064.7, 808.8, -1051.7], y: 0.9, u: 3.2, n: 5, balc: [-12.2, 12.2], w: 3.4, d: 1.5, rail: 'bars', slab: 0xc9c0ac, from: 1, bays: [-5.6, 5.6], bw: 4, bay: 0xc3bcad, code: CUT, trim: 0xd8d1c0, door: 0, over: 'stone', tint: 0xd0c8b6 }, // 416 to 422 W Deming
  ]);
  put('ln:flats-deming', 770, -1000, [{ q: [815, -1007.3, 733.1, -970], y: 0.9, u: 3.3, n: 4, houses: 9, cols: [0xc7c0b2, 0x835a4d, 0xb3ab9c, 0xa29382, 0xd2ccc0], trim: 0xd6cfbf }]); // the garden side; the street side is the next one
  put('ln:flats-demingstreet', 765, -1010, [{ q: [725.9, -990.2, 799.5, -1022.5], y: 0.9, u: 3.3, n: 4, houses: 8, cols: [0xc7c0b2, 0xa29382, 0x835a4d, 0xd2ccc0, 0xb3ab9c], trim: 0xd6cfbf }]);
  put('ln:flats-wrightwood', 545, -1040, [{ q: [532.7, -1042.7, 550.9, -1050.3], y: 3.1, u: 2.75, n: 7, balc: [-5.6, 5.6], w: 3, d: 1.4, rail: 'bars', slab: 0xa8998a, door: 0, tint: 0x3a2f28 }]); // 607 W Wrightwood
  put('ln:flats-schubert', 380, -1306, [{ q: [390.8, -1308.7, 377.4, -1306.2], y: 0.9, u: 3.4, n: 4, balc: [3], w: 4.4, d: 1.5, rail: 'glass', from: 1, bays: [-3.6], bw: 4, bay: 0x5c5f5f, code: M.CORRUGATED, trim: 0x44494b, door: 3 }, { q: [373.3, -1305.1, 359.4, -1304.5], y: 0.9, u: 3.4, n: 4, balc: [-3], w: 4.4, d: 1.5, rail: 'glass', from: 1, bays: [3.6], bw: 4, bay: 0x5c5f5f, code: M.CORRUGATED, trim: 0x44494b, door: -3 }]); // 616 W Schubert
  put('ln:flats-diversey', -2170, -1350, [
    { q: [-2225.7, -1356, -2196.6, -1356.7], y: 4.2, u: 3.6, n: 4, balc: [-10.4, 0, 10.4], w: 3.6, d: 1.3, rail: 'bars', slab: 0x5a5552, piers: 4, pier: 0x643f38, top: 0xc3b8a3, door: 0 }, // 1937 W Diversey
  ]);
  put('ln:flats-ashland', -1510, -1090, [
    { q: [-1538.9, -1291.2, -1538.5, -1267.8], y: 3.8, u: 3.8, n: 3, balc: [-7.6, 7.6], w: 3.4, d: 1.3, rail: 'bars', slab: 0x6b625b, bays: [-3, 3], bw: 3.2, bay: 0x7f5147, door: 0, over: 'stone', tint: 0xcbc1ac }, // 2730 N Ashland
    { q: [-1497.1, -878.4, -1497.4, -890], y: 4.4, u: 3.5, n: 3, bays: [0], bw: 4.6, bay: 0xb1a087, trim: 0xd2c8b2, door: 0, over: 'stone', tint: 0xcbc1ac }, { q: [-1498.1, -899.7, -1498.4, -910.3], y: 4.4, u: 3.5, n: 3, bays: [0], bw: 4.6, bay: 0xb1a087, trim: 0xd2c8b2 }, // 2531 N Ashland
  ]);
  put('ln:flats-bosworth', -1422, -840, [
    { q: [-1422.6, -855.1, -1421.9, -825.5], y: 0.9, u: 3.05, n: 5, balc: [-11, -3.7, 3.7, 11], w: 3, d: 1.4, rail: 'bars', slab: 0xb7aa95, from: 1, door: 0, over: 'stone', tint: 0xcbc1ac }, // 2512 N Bosworth
  ]);
  put('ln:flats-hermitage', -1833, -1150, [
    { q: [-1844, -1229.5, -1843, -1174.8], y: 0.9, u: 3, n: 4, houses: 9, cols: [0x634c45, 0x6d564f, 0x5b4c46] }, { q: [-1842.4, -1123.5, -1842.2, -1108.3], y: 0.9, u: 3, n: 4, houses: 3, cols: [0x8f6953, 0x9c7a5d] }, { q: [-1841.5, -1107.3, -1840.9, -1088.3], y: 0.9, u: 3, n: 4, houses: 3, cols: [0x9c7a5d, 0x8f6953] },
    { q: [-1821.3, -1226, -1777, -1226.4], y: 0.9, u: 3, n: 4, houses: 7, cols: [0x7e5045, 0x8d5f51, 0x714840] },
  ]);
  put('ln:flats-wayne', -997, -825, [{ q: [-994.9, -806.4, -996.3, -855.7], y: 0.9, u: 3.5, n: 3, houses: 8, cols: [0x784e44, 0x83584b, 0x6f4941] }]);
}
