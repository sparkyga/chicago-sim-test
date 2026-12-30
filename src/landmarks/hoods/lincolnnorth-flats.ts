import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { box, clearWall, group, SANS, write, type Kit, type Place } from '../exteriors/kit';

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
  /** A row of houses: how many, and the colours that take turns. */ houses?: number; /** Without the boxes of metal on every second house. */ flush?: boolean; cols?: number[]; trim?: number; /** Sashes of this colour in bays and houses, each window in two halves; without it plain panes in dark frames. */ frame?: number;
}

const chance = (a: number, b: number) => { const v = Math.sin(a * 12.99 + b * 78.23) * 43758.55; return v - Math.floor(v); };
/** Panes as the painted walls beside them have them: most are dark, some have a blind or a curtain, some a light at night. Glass that mirrors the sky would stand out as a pale plate. */
export function win(D: Shape, x: number, y: number, z: number, w: number, h: number, o: { cols: number; rows: number; trim: number; head?: number; sill?: boolean; f?: number; /** Colour of the dark panes. */ g?: number }) {
  const q = (e: number, a: number, b: number, c: number, d: number, color: number, m = 0) => D.quad([x + e, c, b], [x + e, c, a], [x + e, d, a], [x + e, d, b], color, m), a = z - w / 2, b = z + w / 2, r = chance(y, z), s = chance(z, y + w), F = o.f ?? IRON;
  q(0.02, a - 0.1, b + 0.1, y - 0.1, y + h + 0.1, F); q(0.035, a, b, y, y + h, o.g ?? 0x262e34, r > 0.62 ? M.WINDOW : 0); if (s < 0.3) q(0.045, a, b, y + h * (0.35 + s), y + h, 0xa39d8e); else if (s < 0.5) { q(0.045, a, a + w * 0.2, y, y + h, 0x8d887c); q(0.045, b - w * 0.2, b, y, y + h, 0x8d887c); }
  for (let i = 1; i < o.cols; i++) q(0.055, a + (w * i) / o.cols - 0.04, a + (w * i) / o.cols + 0.04, y, y + h, F); for (let i = 1; i < o.rows; i++) q(0.055, a, b, y + (h * i) / o.rows - 0.04, y + (h * i) / o.rows + 0.04, F);
  D.box(x + 0.08, y - 0.18, z, 0.18, 0.16, w + 0.3, o.trim, CUT, 'klr'); if (o.head) D.box(x + 0.05, y + h + 0.2, z, 0.12, o.head, w + 0.3, o.trim, CUT, 'klr');
}
/** A wide opening: one window of so many panes, or, where the sashes have a colour, so many windows side by side with wall between them. */
function lights(D: Shape, x: number, y: number, z: number, w: number, h: number, n: number, o: { trim: number; head?: number; sill?: boolean; f?: number }) {
  if (o.f === undefined) return win(D, x, y, z, w, h, { ...o, cols: n, rows: 1 }); const u = (w + 0.3) / n; for (let i = 0; i < n; i++) win(D, x, y, z - (w + 0.3) / 2 + u * (i + 0.5), u - 0.3, h, { ...o, cols: 1, rows: 2 });
}
/** A balcony with its door behind it. The sheet of glass or metal costs a sixth of the bars. */
export function balcony(D: Shape, y: number, z: number, w: number, d: number, rail: Front['rail'], slab: number) {
  D.box(d / 2, y - 0.1, z, d, 0.2, w, slab, CUT, 'k'); win(D, 0.02, y + 0.12, z, w * 0.72, 2.05, { cols: 2, rows: 1, trim: slab });
  const a = z - w / 2 + 0.04, b = z + w / 2 - 0.04, x = d - 0.05, T = y + 1.02;
  if (rail === 'bars') { const n = Math.round(w / 0.3); for (let i = 0; i <= n; i++) D.box(x, y + 0.5, a + ((b - a) * i) / n, 0.03, 1, 0.03, IRON, 0, 'tbk'); for (const e of [a, b]) for (let i = 1; i < 4; i++) D.box((x * i) / 4, y + 0.5, e, 0.03, 1, 0.03, IRON, 0, 'tb'); }
  else { const c = rail === 'glass' ? 0x7d8f93 : 0x4a4f51, m = rail === 'glass' ? 0 : M.MESH; D.quad([x, y + 0.08, b], [x, y + 0.08, a], [x, y + 0.95, a], [x, y + 0.95, b], c, m, true); for (const e of [a, b]) D.quad([0, y + 0.08, e], [x, y + 0.08, e], [x, y + 0.95, e], [0, y + 0.95, e], c, m, true); }
  D.box(x, T, z, 0.06, 0.05, w, IRON, 0); for (const e of [a, b]) D.box(x / 2, T, e, x, 0.05, 0.05, IRON, 0, 'k');
}
/** The way in: a pair of glass doors in a dark frame under a roof of steel, of cloth or in a frame of stone. */
export function entry(p: Place, z: number, over: Front['over'], tint: number) {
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
    for (let i = 0; i < f.n; i++) lights(D, d, f.y + f.u * i + 0.45, z, w - 0.7, f.u - 1.15, 3, { trim: f.trim ?? 0xcfc6b2, sill: true, f: f.frame }); }
  if (f.door !== undefined) entry(p, f.door, f.over, f.tint ?? 0x2e3234);
  if (f.houses) { // each house: a pier at the party wall, a step, a door with a hood, a bay on every second one, a parapet of its own height
    const n = f.houses, u = l / n, cs = f.cols ?? [0x8b4b3c], st = f.trim ?? 0xc9c0ad; for (let i = 0; i < n; i++) { const c = cs[i % cs.length], z = -l / 2 + u * (i + 0.5), m = i % 2 ? 1 : -1, dz = z + m * u * 0.28, wz = z - m * u * 0.16;
      D.box(0.03, H / 2, z, 0.1, H + 0.9, u - 0.08, c, B, 'kbt'); D.box(0.06, 0.35, z, 0.16, 1.5, u - 0.08, st, CUT, 'kb'); D.box(-0.02, H + 0.45 + (i % 3) * 0.22, z, 0.5, 0.9 + (i % 3) * 0.44, u - 0.1, c, B, 'b'); D.box(0, H + 0.95 + (i % 3) * 0.44, z, 0.62, 0.16, u, st, CUT);
      p.box(0.5, 0, dz, 0.9, 0.7, 1.5, 0xb4aea1, CUT, 'kb'); D.box(0.1, 1.55, dz, 0.08, 2.4, 1.05, [0x2f3c36, 0x5a2a26, 0x27313f, 0x3b2c22][(i * 3) % 4], 0, 'k'); D.box(0.45, 2.95, dz, 0.8, 0.16, 1.6, IRON, 0, 'k'); D.box(0.13, 2.2, dz - m * 0.8, 0.14, 0.3, 0.14, 0xffe2a6, M.LAMP, 'k');
      for (let j = 0; j < f.n; j++) { const y = f.y + f.u * j, W = Math.min(u * 0.5, 2.7); if (j && j < 3 && i % 2 === 0 && !f.flush) { D.box(0.4, y + f.u / 2 - 0.1, wz, 0.72, f.u, W + 0.5, j ? 0x4d5355 : c, M.CORRUGATED, 'k'); lights(D, 0.76, y + 0.45, wz, W, f.u - 1.2, 3, { trim: 0x4d5355, f: f.frame }); } else lights(D, 0.09, y + 0.6, wz, W, f.u - 1.3, 2, { trim: st, head: 0.2, f: f.frame }); if (j) win(D, 0.09, y + 0.6, dz, 1, f.u - 1.3, { cols: 1, rows: 2, trim: st, head: 0.2, f: f.frame }); } } }
}
/** A garage: fins before the open floors, a glazed stair at one end, a way in with its bar and its word. */
function deck(k: Kit, [bx, bz, ax, az]: Wall, H: number, n: number, o: { at?: number; stair?: 1 | -1; fin?: number } = {}) {
  const p = k.wall(ax, az, bx, bz), D = p.draw, l = Math.hypot(bx - ax, bz - az), u = l / n, s = o.stair ?? 1, fin = o.fin ?? 0xa9a398;
  for (let i = 0; i <= n; i++) D.box(0.2, H / 2 + 0.1, -l / 2 + u * i, 0.42, H + 0.5, 0.45, fin, CUT, 'kb'); D.box(0.16, H + 0.3, 0, 0.5, 0.35, l + 0.3, fin, CUT, 'k');
  { const z = s * (l / 2 - 2.4); D.box(0.14, H / 2 + 0.6, z, 0.3, H + 1.4, 4.4, 0x6f7a7e, 0, 'kb'); for (let y = 0.4; y < H - 0.6; y += 3) for (const e of [-1, 1]) D.quad([0.31, y, z + e + 0.92], [0.31, y, z + e - 0.92], [0.31, y + 2.5, z + e - 0.92], [0.31, y + 2.5, z + e + 0.92], 0x35424a, M.WINDOW); }
  if (o.at !== undefined) { D.box(0.24, 1.7, o.at, 0.3, 3.5, 7, 0x17191b, 0, 'kb'); D.box(0.42, 3.1, o.at, 0.1, 0.3, 6.6, 0xd6b23a, 0, 'k'); for (const e of [1, -1]) { D.box(0.4, 1.75, o.at + e * 3.65, 0.6, 3.7, 0.4, fin, CUT, 'kb'); D.box(0.9, 0.5, o.at + e * 3.65, 0.22, 1.1, 0.22, 0xd6b23a, 0, 'b'); } D.box(0.4, 3.7, o.at, 0.6, 0.4, 7.7, fin, CUT, 'k'); for (const e of [-1.6, 1.6]) D.box(0.4, 2.7, o.at + e, 0.02, 0.12, 1.6, 0xf2ead2, M.LAMP, 'k'); D.quad([0.41, 0.02, o.at + 0.08], [0.41, 0.02, o.at - 0.08], [0.41, 0.9, o.at - 0.03], [0.41, 0.9, o.at + 0.03], 0xc9b14a); p.board(4.4, 0.8, (c, w, h) => { box(c, 0, 0, w, h, '#2f4f6e'); write(c, 'PARKING', w / 2, h / 2, w * 0.86, h * 0.68, '#ffffff', { font: SANS, weight: 700 }); }, 0.5, 4.1, o.at, { px: 48 }); }
}
/** 2401 to 2447 Clark Street, one long outline on the map: eight fronts over the shops, each with its own brick, windows and edge of the roof. */
function clark2401(k: Kit) {
  const p = k.wall(742.24, -750.53, 794.17, -631.7), D = p.draw, l = 129.7, T = 4.65; let z = l / 2;
  const F: [w: number, c: number, code: number, H: number, top: 'step' | 'flat' | 'curve' | 'gable' | 'gothic', n: number][] = [[15, 0x8a6353, B, 8.9, 'step', 4], [20, 0xb7a88f, CUT, 8.6, 'flat', 3], [12, 0x7a5a4e, B, 9.2, 'gable', 3], [29, 0x72493c, B, 8.9, 'gothic', 9], [10, 0xcfc8b9, CUT, 9.4, 'step', 2], [11, 0x6d5c52, B, 8.7, 'flat', 2], [18, 0x93705c, B, 9, 'step', 5], [14.7, 0xb09b7c, B, 8.8, 'curve', 3]];
  for (const [w, c, code, H, top, n] of F) { const m = z - w / 2, st = c > 0xb00000 ? 0x8f887b : 0xcbc1ad; z -= w; D.box(0.07, (T + H) / 2, m, 0.16, H - T, w - 0.06, c, code, 'kb'); D.box(-0.12, H + 0.25, m, 0.5, 0.5, w - 0.06, c, code, 'b'); D.box(-0.1, H + 0.55, m, 0.62, 0.14, w, st, CUT);
    for (const s of [1, -1]) D.box(0.12, H / 2, m + s * (w / 2 - 0.3), 0.26, H, 0.54, c, code, 'kbt'); D.box(0.14, T + 0.1, m, 0.24, 0.24, w - 0.1, st, CUT, 'k'); if (top !== 'flat') D.box(0.12, H - 0.45, m, 0.16, 0.22, w - 1.1, st, CUT, 'k');
    if (top === 'step') for (const [e, h] of [[0.5, 1], [0.26, 1.7]]) { D.box(-0.12, H + h / 2 + 0.2, m, 0.46, h + 0.3, w * e, c, code, 'b'); D.box(-0.1, H + h + 0.4, m, 0.58, 0.14, w * e + 0.1, st, CUT); }
    if (top === 'gable') { D.tri([0.14, H + 0.5, m + w * 0.3], [0.14, H + 0.5, m - w * 0.3], [0.14, H + 2.4, m], c, code); D.tri([-0.3, H + 0.5, m - w * 0.3], [-0.3, H + 0.5, m + w * 0.3], [-0.3, H + 2.4, m], c, code); for (const s of [1, -1]) D.beam([-0.08, H + 0.5, m + s * w * 0.31], [-0.08, H + 2.45, m], 0.3, st, CUT); }
    if (top === 'curve') { const N = 8, r = w * 0.24, P = (i: number, x: number) => { const a = (Math.PI * i) / N; return [x, H + 0.5 + Math.sin(a) * 1.5, m + Math.cos(a) * r]; }; for (let i = 0; i < N; i++) { D.tri([0.14, H + 0.5, m], P(i + 1, 0.14), P(i, 0.14), c, code); D.tri([-0.3, H + 0.5, m], P(i, -0.3), P(i + 1, -0.3), c, code); D.quad(P(i, 0.2), P(i + 1, 0.2), P(i + 1, -0.36), P(i, -0.36), st, CUT, true); } }
    if (top === 'gothic') { // red brown brick with blocks of cream stone, in the middle a narrow pavilion with a niche and small points (street photo of 2024)
      for (const z0 of [-1, 1]) for (let i = 0; i < 9; i++) for (const y of [T + 0.75, H - 0.95]) D.box(0.16, y, m + z0 * (2.6 + i * 1.33), 0.06, 0.34, 0.34, st, CUT, 'k'); D.box(0.1, (T + H + 1) / 2, m, 0.36, H + 1 - T, 3.6, st, CUT, 'k'); D.box(-0.1, H + 0.85, m, 0.7, 0.7, 3.6, st, CUT, 'b'); for (const [e, h] of [[-1.7, 1.7], [-0.75, 2.1], [0.75, 2.1], [1.7, 1.7]]) D.box(0.05, H + h / 2 + 0.4, m + e, 0.36, h, 0.32, 0xdcd4c2, CUT, 'b'); D.box(0.02, H + 1.6, m, 0.3, 1.1, 1.2, st, CUT, 'b'); D.box(0.26, H + 0.75, m, 0.06, 1.5, 0.7, 0x5a5348, 0, 'k'); }
    const u = (w - 1.6) / n; for (let i = 0; i < n; i++) win(D, top === 'gothic' && i === 4 ? 0.29 : 0.16, T + 0.95, m - (w - 1.6) / 2 + u * (i + 0.5), Math.min(u - 0.7, 3.4), 1.9, { cols: u > 3.4 ? 3 : 2, rows: 1, trim: st, head: 0.2 }); }
}
/** Sunrise on Clark Street and Schubert Avenue: a cornice and a low tiled cone on the round corner that the map shows, a canopy on posts at the door. */
function sunrise(k: Kit) {
  const c = k.at(439.4, -1298.6), D = c.draw, y = 15.9; D.cyl(0, 0, y, y + 1.6, 5.4, 5.4, 16, 0x8d6352, B, false); D.cyl(0, 0, y - 0.35, y, 5.45, 5.75, 16, 0xd6cdb8, CUT); D.cyl(0, 0, y + 1.6, y + 1.95, 5.6, 6, 16, 0xd6cdb8, CUT); D.cyl(0, 0, y + 1.95, y + 4.6, 5.9, 0.15, 16, 0x5c4a42, M.SHINGLE, false); D.cyl(0, 0, y + 4.5, y + 5.6, 0.12, 0.03, 6, 0x8d9692, M.METAL);
  front(k, { q: [447.1, -1291.7, 454.2, -1276.9], y: 3.6, u: 3, n: 4, door: -5.6, over: 'cloth', tint: 0x2f4a3c })
}
const draw = (F: Front[]) => (k: Kit) => { for (const f of F) front(k, f); };
/** One group for a few fronts. What the map and the rules put before their doors goes: other steps, hedges, a trunk at the wall. */
export function put(g: Game, id: string, x: number, z: number, F: Front[]) {
  for (const { q: [bx, bz, ax, az], houses, door } of F) {
    if (houses) { clearWall(g, ax, az, bx, bz, 1.9, { furniture: false, cars: false, plants: true, doors: true }); clearWall(g, ax, az, bx, bz, 3.6, { trees: false, furniture: false, cars: false, plants: true }); continue; }
    if (door === undefined) continue; const l = Math.hypot(bx - ax, bz - az), e = (d: number): [number, number] => { const t = 0.5 - d / l; return [ax + (bx - ax) * t, az + (bz - az) * t]; }; // -z runs from a to b
    clearWall(g, ax, az, bx, bz, 1.5, { trees: false, furniture: false, cars: false, doors: true }); clearWall(g, ...e(door + 1.7), ...e(door - 1.7), 5, { furniture: false, cars: false, plants: true });
  }
  group(g, id, x, z, 260, draw(F));
}

/** Lincoln Park, by quarters. */
export function flats(g: Game) {
  put(g, 'ln:flats-clark', 650, -1290, [
    { q: [651.1, -1338.2, 634.9, -1374.3], y: 3.5, u: 3.4, n: 6, balc: [-13, -4.4, 4.4, 13], w: 4.2, d: 1.5, rail: 'glass', slab: 0xd0c8b8, door: 8.7, tint: 0x33383a }, // 2753 N Hampden
    { q: [741.3, -1071.2, 758.5, -1031.6], y: 3.3, u: 2.75, n: 6, balc: [-12, -4, 4, 12], w: 2.6, d: 1.3, rail: 'bars', slab: 0xb0a88f }, { q: [758.5, -1031.6, 743.5, -1025], y: 3.3, u: 2.75, n: 6, door: 0, tint: 0x6b5c3a }, // 2600 N Hampden
    { q: [838.1, -1064.7, 808.8, -1051.7], y: 0.9, u: 3.2, n: 5, balc: [-12.2, 12.2], w: 3.4, d: 1.5, rail: 'bars', slab: 0xc9c0ac, from: 1, bays: [-5.6, 5.6], bw: 4, bay: 0xc3bcad, code: CUT, trim: 0xd8d1c0, door: 0, over: 'stone', tint: 0xd0c8b6 }, // 416 to 422 W Deming
  ]);
  put(g, 'ln:flats-deming', 770, -1000, [{ q: [815, -1007.3, 733.1, -970], y: 0.9, u: 3.3, n: 4, houses: 9, cols: [0xc7c0b2, 0x835a4d, 0xb3ab9c, 0xa29382, 0xd2ccc0], trim: 0xd6cfbf }]); // the garden side; the street side is the next one
  put(g, 'ln:flats-demingstreet', 765, -1010, [{ q: [725.9, -990.2, 799.5, -1022.5], y: 0.9, u: 3.3, n: 4, houses: 8, cols: [0xc7c0b2, 0xa29382, 0x835a4d, 0xd2ccc0, 0xb3ab9c], trim: 0xd6cfbf }]);
  put(g, 'ln:flats-wrightwood', 545, -1040, [{ q: [532.7, -1042.7, 550.9, -1050.3], y: 3.1, u: 2.75, n: 7, balc: [-5.6, 5.6], w: 3, d: 1.4, rail: 'bars', slab: 0xa8998a, door: 0, tint: 0x3a2f28 }]); // 607 W Wrightwood
  put(g, 'ln:flats-schubert', 380, -1306, [{ q: [390.8, -1308.7, 377.4, -1306.2], y: 0.9, u: 3.4, n: 4, balc: [3], w: 4.4, d: 1.5, rail: 'glass', from: 1, bays: [-3.6], bw: 4, bay: 0x5c5f5f, code: M.CORRUGATED, trim: 0x44494b, door: 3 }, { q: [373.3, -1305.1, 359.4, -1304.5], y: 0.9, u: 3.4, n: 4, balc: [-3], w: 4.4, d: 1.5, rail: 'glass', from: 1, bays: [3.6], bw: 4, bay: 0x5c5f5f, code: M.CORRUGATED, trim: 0x44494b, door: -3 }]); // 616 W Schubert
  put(g, 'ln:flats-diversey', -2170, -1350, [
    { q: [-2225.7, -1356, -2196.6, -1356.7], y: 4.2, u: 3.6, n: 4, balc: [-10.4, 0, 10.4], w: 3.6, d: 1.3, rail: 'bars', slab: 0x5a5552, piers: 4, pier: 0x643f38, top: 0xc3b8a3, door: 0 }, // 1937 W Diversey
  ]);
  put(g, 'ln:flats-ashland', -1510, -1090, [
    { q: [-1538.9, -1291.2, -1538.5, -1267.8], y: 3.8, u: 3.8, n: 3, balc: [-7.6, 7.6], w: 3.4, d: 1.3, rail: 'bars', slab: 0x6b625b, bays: [-3, 3], bw: 3.2, bay: 0x7f5147, door: 0, over: 'stone', tint: 0xcbc1ac }, // 2730 N Ashland
    { q: [-1497.1, -878.4, -1497.4, -890], y: 4.4, u: 3.5, n: 3, door: 0, over: 'stone', tint: 0xcbc1ac }, // 2531 N Ashland
  ]);
  put(g, 'ln:flats-bosworth', -1422, -840, [
    { q: [-1422.6, -855.1, -1421.9, -825.5], y: 0.9, u: 3.05, n: 5, balc: [-11, -3.7, 3.7, 11], w: 3, d: 1.4, rail: 'bars', slab: 0xb7aa95, from: 1, door: 0, over: 'stone', tint: 0xcbc1ac }, // 2512 N Bosworth
  ]);
  put(g, 'ln:flats-hermitage', -1833, -1150, [
    { q: [-1844, -1229.5, -1843, -1174.8], y: 0.9, u: 3, n: 4, houses: 9, cols: [0x634c45, 0x6d564f, 0x5b4c46] }, { q: [-1842.4, -1123.5, -1842.2, -1108.3], y: 0.9, u: 3, n: 4, houses: 3, cols: [0x8f6953, 0x9c7a5d] }, { q: [-1841.5, -1107.3, -1840.9, -1088.3], y: 0.9, u: 3, n: 4, houses: 3, cols: [0x9c7a5d, 0x8f6953] },
    { q: [-1821.3, -1226, -1777, -1226.4], y: 0.9, u: 3, n: 4, houses: 7, cols: [0x7e5045, 0x8d5f51, 0x714840] },
  ]);
  put(g, 'ln:flats-wayne', -997, -825, [{ q: [-994.9, -806.4, -996.3, -855.7], y: 0.9, u: 3.5, n: 3, houses: 8, cols: [0x784e44, 0x83584b, 0x6f4941] }]);
  put(g, 'ln:flats-greenview', -1254, -994, [{ q: [-1204.4, -995.9, -1303.5, -993.6], y: 0.4, u: 2.8, n: 3, houses: 14, cols: [0x7d6051, 0x8a6b5a, 0x725748] }]);
  put(g, 'ln:flats-ashland2', -1500, -1150, [
    { q: [-1503.4, -1171, -1503.6, -1189.1], y: 0.9, u: 3.8, n: 4, piers: 4, pier: 0x7a4d42, door: 0, over: 'steel' }, // 2663
    { q: [-1501.7, -1117.3, -1503.1, -1168.5], y: 0.6, u: 3, n: 3, houses: 8, cols: [0x7b5147, 0x75493f, 0x80544a], flush: true }, // 2659
    { q: [-1535.7, -1148.9, -1534.4, -1119.2], y: 0.6, u: 3.2, n: 3, piers: 6, pier: 0x9c8b6e, top: 0xcbc1ad, door: 0, over: 'cloth', tint: 0x2f6b8a }, // 2644
  ]);
  put(g, 'ln:flats-wayne2', -1000, -1355, [{ q: [-1013.9, -1366.1, -971.6, -1367.1], y: 0.4, u: 3, n: 3, houses: 7, cols: [0x9b7257, 0xa67f63, 0x8c664d] }]);
  put(g, 'ln:flats-elks', 785, -1416, [{ q: [771, -1416.5, 799.4, -1417.1], y: 0.4, u: 2.9, n: 3, piers: 6, pier: 0x8d7a5c, top: 0x6b5f4d, door: 4.6, tint: 0x4a3f33 }]);
  put(g, 'ln:flats-lehmann', 632, -1178, [{ q: [639.3, -1168.5, 629.5, -1191], y: 0.5, u: 2.8, n: 4, balc: [-7, 0, 7], w: 3, d: 1.3, rail: 'bars', slab: 0x8f8378, from: 1 }, { q: [647, -1171.8, 639.3, -1168.5], y: 0.5, u: 2.8, n: 4, door: 0, tint: 0x5a4334 }]);
  put(g, 'ln:flats-roslyn', 788, -864, [{ q: [799.4, -868.8, 776.5, -858.5], y: 1.4, u: 3.4, n: 3, balc: [-6.6, 6.6], w: 4.6, d: 1.8, rail: 'sheet', slab: 0xc3b9a5, top: 0xc3b9a5, door: 0, over: 'stone', tint: 0xcbc1ad }]);
  // Doors only: the long loft building on Southport Avenue. And piers for the row of shops on Clybourn Avenue across from the storage house.
  put(g, 'ln:flats-southport', -1098, -665, [48, 0, -48].map((door): Front => ({ q: [-1096.07, -590.49, -1099.45, -740.17], y: 0, u: 0, n: 0, door, over: 'cloth', tint: 0x3a3f42 })));
  put(g, 'ln:shops-clybourn', -2246, -1247, [{ q: [-2275.41, -1280.47, -2217.87, -1213.17], y: 0, u: 6, n: 1, piers: 11, pier: 0x8d6353, top: 0xcbc1ad }]);
  group(g, 'ln:clark2401', 768, -691, 260, clark2401); group(g, 'ln:sunrise', 440, -1290, 260, sunrise);
}

/** Lakeview East: the same for the streets round Broadway and Sheridan Road. */
export function flatsEast(g: Game) {
  put(g, 'bw:flats-hampden', 645, -1410, [{ q: [632.1, -1417.5, 672.9, -1418.4], y: 5.3, u: 3.6, n: 5, balc: [-13.5, 0, 13.5], w: 4.4, d: 1.5, rail: 'glass', slab: 0x4a4d4f, bays: [-6.8, 6.8], bw: 4.6, bay: 0x4f5457, code: M.CORRUGATED, trim: 0x4f5457 }, { q: [633.3, -1380.1, 632.1, -1417.5], y: 5.3, u: 3.6, n: 5, balc: [-11, 0, 11], w: 4, d: 1.5, rail: 'glass', slab: 0x4a4d4f, door: 5.5, tint: 0x33383a }]); // 2773 N Hampden
  put(g, 'bw:flats-barry', 402, -1974, [{ q: [392, -1973.6, 412.5, -1974], y: 1, u: 3, n: 6, balc: [-6, 6], w: 3.6, d: 1.4, rail: 'bars', slab: 0x6b625b, from: 1, bays: [0], bw: 3.4, bay: 0xa99c88, trim: 0xcbc1ad, door: 0, over: 'steel' }]); // 621 W Barry
  put(g, 'bw:flats-briar', 357, -2110, [{ q: [348.4, -2109.8, 365, -2110], y: 1.1, u: 3.3, n: 5, balc: [5.2], w: 3.4, d: 1.4, rail: 'bars', slab: 0x6b625b, from: 1, bays: [-4.8], bw: 4.4, bay: 0xb9ae99, code: CUT, trim: 0xcbc1ad, door: 0.4, over: 'stone', tint: 0xcbc1ad }]); // 635 W Briar
  put(g, 'bw:flats-surf', 982, -1612, [{ q: [985.1, -1636.6, 985.6, -1606], y: 0.4, u: 2.65, n: 4, houses: 5, cols: [0x97705f, 0x8b6556] }]); // 332 W Surf
  put(g, 'bw:flats-drive', 426, -3400, [{ q: [421.9, -3411.1, 433, -3385.8], y: 0.4, u: 3.6, n: 2, houses: 4, cols: [0x8b7566, 0xa89c8c] }]); // 3700 N Lake Shore Drive
  put(g, 'bw:flats-brompton', 440, -2980, [{ q: [430.3, -2992.3, 446.5, -2999.8], y: 0.5, u: 2.6, n: 4, balc: [-5, 5], w: 3, d: 1.3, rail: 'bars', slab: 0x8f8378, from: 1, door: 0, tint: 0x5a4334 }, { q: [449.1, -2956.3, 438.9, -2979.1], y: 0.5, u: 2.6, n: 4, balc: [-7.5, 0, 7.5], w: 3, d: 1.3, rail: 'bars', slab: 0x8f8378, from: 1 }]); // 3511 N Pine Grove
  put(g, 'bw:doors-sheridan', 880, -2155, [...[20, -16].map((door): Front => ({ q: [881.02, -2139.49, 879.8, -2215.55], y: 0, u: 0, n: 0, door, tint: 0x3a3f42 })), { q: [881.12, -2094.99, 880.63, -2128.67], y: 0, u: 0, n: 0, door: 0, tint: 0x3a3f42 }]);
  group(g, 'bw:garage-clark', 330, -1535, 260, (k: Kit) => { deck(k, [332.3, -1553.6, 350.8, -1525], 29, 5, { at: 0, stair: -1 }); deck(k, [279.7, -1502.2, 278.7, -1552.3], 29, 8, { at: -9.4 }); });
  group(g, 'bw:garage-hospital', 1062, -1670, 260, (k: Kit) => { deck(k, [1032.5, -1718.6, 1068.3, -1719.5], 15, 6, { at: 3, fin: 0xb7a89d }); deck(k, [1069, -1690.5, 1070.4, -1637], 15, 9, { fin: 0xb7a89d }); });
}

/** Tables on the sidewalk of Barry Avenue at Broadway, behind a low rail with a gap to come in. */
export function barryTables(k: Kit) {
  const p = k.at(451.3, -1995.2), D = p.draw; for (const [x0, z0, x1, z1] of [[-4.2, 1.2, 4, 1.2], [-4.2, 1.2, -4.2, -1], [4, 1.2, 4, 0.2]]) { p.fence(x0, z0, x1, z1, 0, 1); for (const y of [0.5, 0.95]) D.beam([x0, y, z0], [x1, y, z1], 0.05, IRON); const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.3) || 1; for (let i = 0; i <= n; i++) D.box(x0 + ((x1 - x0) * i) / n, 0.5, z0 + ((z1 - z0) * i) / n, 0.05, 1, 0.05, IRON, 0, 'b'); }
  for (const x of [-2.9, -0.6, 1.8]) { D.cyl(x, 0.1, 0.72, 0.76, 0.42, 0.42, 10, 0x8b6a4c); D.box(x, 0.36, 0.1, 0.07, 0.72, 0.07, IRON, 0, 'tb'); p.post(x, 0.1, 0.35, 0, 0.76); for (const s of [1, -1]) { D.box(x + s * 0.72, 0.45, 0.1, 0.4, 0.05, 0.4, IRON); D.box(x + s * 0.92, 0.7, 0.1, 0.04, 0.5, 0.4, IRON, 0); D.box(x + s * 0.72, 0.22, 0.1, 0.05, 0.44, 0.05, IRON, 0, 'tb'); } }
}
