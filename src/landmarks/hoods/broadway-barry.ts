import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { roofed } from '../exteriors/roofs';
import { bars, gablet, garden, leaf, reach, stair } from './broadway-fronts';
import { chimney, porch } from './broadway-houses';
import { plainArch } from './broadway-worship';
import { win } from './broadway-win';

/** Barry Avenue between Broadway and Sheridan Road, after the county's photos of 2008. */
const CUT = M.CONCRETE, B = M.BRICK, SH = M.SHINGLE, WOOD = M.BOARDS, INK = 0x24282a;

/** A garden wall from a to b (map corners), `h` high, open at its gates (metres from a), with a cap, and iron on top if wanted. Solid. */
export function gardenwall(k: Kit, a: XZ, b: XZ, o: { h?: number; color: number; code?: number; cap?: number; iron?: number; gates?: number[]; gap?: number; piers?: number }) {
  const { h = 1.1, color, code = B, cap = 0xb9ab90, iron = 0, gates = [], gap = 1.5, piers = h + 0.5 } = o, l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (t: number): XZ => [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l], cut = [0, ...gates.flatMap((g) => [g - gap / 2, g + gap / 2]), l];
  for (let i = 0; i < cut.length; i += 2) { const [u, v] = [cut[i], cut[i + 1]], n = Math.max(1, Math.round((v - u) / 6)); for (let j = 0; j < n; j++) { const c = at(u + ((v - u) * j) / n), d = at(u + ((v - u) * (j + 1)) / n), p = k.wall(c[0], c[1], d[0], d[1]), L = (v - u) / n; p.box(0, h / 2 - 0.2, 0, 0.32, h + 0.4, L, color, code); p.draw.box(0, h + 0.05, 0, 0.44, 0.1, L, cap, CUT); if (iron) { bars(p.draw, [0, h + 0.1, L / 2], [0, h + 0.1, -L / 2], iron); p.fence(0, -L / 2, 0, L / 2, h, h + iron); } } }
  for (const g of gates) for (const s of [-1, 1]) { const c = at(g + s * (gap / 2 + 0.2)), p = k.at(c[0], c[1], Math.atan2(-(b[1] - a[1]), b[0] - a[0])); p.box(0, piers / 2 - 0.2, 0, 0.55, piers + 0.4, 0.55, color, code); p.draw.box(0, piers + 0.06, 0, 0.7, 0.14, 0.7, cap, CUT); }
}

/** 507 and 509 Barry Avenue, 1898 to 1902: smooth stone below, a long black eave, and over it a slate roof with two broad gables. */
export function twingables(k: Kit) {
  const a: XZ = [645.8, -1944.5], b: XZ = [635, -1944.1], p = k.wall(a[0], a[1], b[0], b[1]), D = p.draw, w = 10.8, st = 0xb8ad98, lt = 0xcbc2ae, sl = 0x474a4e, E = 7.6;
  D.box(0.08, 2.6, 0, 0.2, 5.6, w, lt, CUT, 'kb'); for (const z of [3.9, -1.5]) D.box(0.45, 2.3, z, 0.9, 5, 2.5, lt, CUT, 'kb'); D.box(0.55, 4.72, 0, 1.1, 0.18, w, lt, CUT); bars(D, [1.05, 4.8, w / 2], [1.05, 4.8, -w / 2], 0.85); for (const s of [1, -1]) bars(D, [0.05, 4.8, (s * w) / 2], [1.05, 4.8, (s * w) / 2], 0.85);
  for (const z of [3.9, -1.5]) { win(D, 0.9, 1.7, z, 1.55, 2.4, { cols: 1, rows: 1, frame: INK, trim: st }); win(D, 0.06, 5.1, z - 0.1, 2.4, 1.9, { cols: 3, rows: 1, frame: INK, trim: st, sill: false }); win(D, 0.06, 5.6, z + 1.75, 0.7, 1.1, { cols: 1, rows: 1, frame: INK, trim: st }); win(D, 0.06, 5.6, z - 2, 0.7, 1.1, { cols: 1, rows: 1, frame: INK, trim: st }); }
  for (const [z, c] of [[1.2, 0x2a2420], [-4.2, 0x2a2420]]) { leaf(D, 0.18, 1.3, z, 1.05, 2.4, c, st, 0.45); stair(p, { z, w: 1.4, y: 1.3, d: 1.1, stone: 0xa9a294 }); }
  D.box(0.35, E, 0, 1.3, 0.24, w + 0.5, INK); D.box(0.2, E - 0.3, 0, 0.6, 0.4, w + 0.1, INK); for (let i = 0; i < 9; i++) D.box(0.5, E - 0.3, -w / 2 + 0.2 + (i * (w - 0.4)) / 8, 0.8, 0.3, 0.14, INK);
  roofed(p, [-5.5, w / 2], [-5.5, -w / 2], 6, E, 11.9, sl, SH, { wall: 0x93695a, wallCode: B, over: 0.2 });
  for (const [z, one] of [[2.7, 1], [-2.7, 0]] as const) { gablet(D, 0.35, z, 4.7, E + 0.1, 11.7, 5, st, B, sl, INK, 0.3); if (one) { win(D, 0.36, E + 0.9, z, 1.1, 2, { arch: true, cols: 1, rows: 2, frame: INK, trim: lt, surround: 0.18 }); } else for (const s of [0.55, -0.55]) win(D, 0.36, E + 0.9, z + s, 0.85, 1.4, { cols: 1, rows: 2, frame: INK, trim: lt, head: 0.18 }); D.box(0.55, E + 0.35, z, 0.7, 0.6, 3, INK, 0, 'k'); }
  p.bump(0, 1, -w / 2, w / 2, E - 0.2, E + 0.3); garden(k, a, b, { walks: [[4.2, 3.2], [9.6, 3.2]], seed: 31 });
}
/** 503 Barry Avenue, 1885: a brick house with a steep gable and a porch along the front, behind a wall of the same brick. */
export function brick503(k: Kit) {
  const p = k.wall(655.9, -1946.4, 650.3, -1946.3), D = p.draw, br = 0x9b5540, sl = 0x4c4d50, wh = 0xe2dccb; roofed(p, [0, 0], [-17, 0], 3.1, 7.2, 11, sl, SH, { wall: br, wallCode: B, over: 0.45 }); roofed(p, [-8, 1], [-8, -6.8], 3.4, 7.2, 10.6, sl, SH, { wall: br, wallCode: B, over: 0.3 });
  D.beam([0.5, 6.7, 3.6], [0.5, 11, 0], 0.2, wh); D.beam([0.5, 6.7, -3.6], [0.5, 11, 0], 0.2, wh); win(D, 0.03, 7.9, 0, 0.9, 1.5, { cols: 1, rows: 2, frame: wh, trim: 0xc7b99c, head: 0.2 }); for (const z of [1.3, -1.3]) win(D, 0.03, 4.9, z, 1, 1.9, { cols: 1, rows: 2, frame: wh, trim: 0xc7b99c, head: 0.2 });
  chimney(p, -3, 2.6, 10, 12.4, br); porch(p, { w: 8.6, d: 2, z: -1.4, h: 3.5, at: -3.4, post: wh, roof: sl, trim: wh, n: 5, step: 1.8, base: 1 }); gablet(D, 2.3, -3.4, 2.6, 4, 5, 1.6, wh, WOOD, sl, wh, 0.15); leaf(D, 0.05, 1, -2.3, 1, 2.2, 0x7a2a22, wh, 0.4);
  const f = reach(k, [655.9, -1946.4], [650.3, -1946.3]), e = Math.min(6, reach(k, [656.9, -1934.3], [656.6, -1945])); gardenwall(k, [656.7 + e, -1946.4 - f], [646.8, -1946.2 - f], { h: 1.3, color: br, gates: [8 + e], piers: 1.9 }); // along Barry Avenue, from the corner of Pine Grove
}
/** 536 Barry Avenue, 1903: a tan villa with a deep arched porch, a pointed gable between two chimneys, long stairs and an iron fence on a brick wall. */
export function villa536(k: Kit) {
  const p = k.wall(542, -1980, 553, -1980.4), D = p.draw, tn = 0xa88a5e, lt = 0xc6ad82, sl = 0x3f4246, w = 11, E = 8.3; D.box(0.15, E, 0, 0.8, 0.3, w + 0.5, 0x5a4636); D.quad([0.5, E + 0.1, w / 2 + 0.3], [0.5, E + 0.1, -w / 2 - 0.3], [-3.4, 12, -w / 2 + 1.4], [-3.4, 12, w / 2 - 1.4], sl, SH); D.quad([-3.4, 12, w / 2 - 1.4], [-3.4, 12, -w / 2 + 1.4], [-17, 12, -w / 2 + 1.4], [-17, 12, w / 2 - 1.4], sl, SH);
  for (const s of [1, -1]) { const q = [[0.5, E + 0.1, s * (w / 2 + 0.3)], [-3.4, 12, s * (w / 2 - 1.4)], [-17, 12, s * (w / 2 - 1.4)], [-19, E + 0.1, s * (w / 2 + 0.3)]]; if (s > 0) q.reverse(); D.quad(q[0], q[1], q[2], q[3], sl, SH); D.box(-1, 10.6, s * (w / 2 - 0.5), 1.5, 5.4, 1.1, tn, B, 'b'); D.box(-1, 13.4, s * (w / 2 - 0.5), 1.8, 0.4, 1.4, 0x6a8f7d, 0); for (const e of [0.4, -0.4]) D.cyl(-1 + e, s * (w / 2 - 0.5), 13.6, 14.3, 0.2, 0.16, 7, 0x6a8f7d); }
  D.quad([-17, 12, w / 2 - 1.4], [-17, 12, -w / 2 + 1.4], [-19, E + 0.1, -w / 2 - 0.3], [-19, E + 0.1, w / 2 + 0.3], sl, SH); gablet(D, 0.2, 0, 4.6, E + 0.2, 12.4, 4, tn, B, sl, 0x5a4636, 0.35); for (const z of [1, 0, -1]) win(D, 0.22, E + 0.7, z, 0.8, 1.5, { cols: 1, rows: 2, frame: INK, trim: lt, head: 0.16 });
  p.box(0.9, 2.3, 0, 1.8, 5.4, 4.6, tn, B, 'b'); plainArch(D, 1.8, 1.5, 0, 2.1, 3, lt, { t: 0.32, glass: 0x15171a }); D.box(1.84, 2.6, 0, 0.05, 2.2, 1.1, 0x3a2a20, WOOD, 'kb'); D.box(0.95, 5.06, 0, 2, 0.24, 4.9, lt, CUT); p.box(0.75, 6.5, 0, 1.5, 2.8, 3.6, tn, B, 'b'); for (const z of [1.1, 0, -1.1]) win(D, 1.5, 5.6, z, 0.9, 1.8, { cols: 1, rows: 2, frame: INK, trim: lt, head: 0.18 }); for (const s of [1, -1]) D.box(1.9, 2.2, s * 1.9, 0.5, 4, 0.6, lt, CUT, 'b');
  p.frame(1.8, 0, 0); stair(p, { w: 2.2, y: 1.5, d: 0.9, stone: 0xb0a48a }); p.frame(); const far = reach(k, [542, -1980], [553, -1980.4]); const q = (z: number): XZ => { const [X, , Z] = p.world(far, 0, z); return [X, Z]; }; gardenwall(k, q(5.4), q(-5.4), { h: 0.9, color: tn, iron: 0.9, gates: [5.4], piers: 2.3 });
  garden(k, [542, -1980], [553, -1980.4], { walks: [[5.5, 5]], fence: 'none', seed: 33 });
}
/** 514 to 528 Barry Avenue, 1951: ten stone houses round a garden. Slanted eaves over a strip of dark glass, small square windows to the street, a stone wall with flower beds. */
export function courthouses(k: Kit) {
  const st = 0xbfb192, lt = 0xd6cfbe; for (const [ax, az, bx, bz, m] of [[577.5, -1977.5, 589.7, -1980, 1], [600.2, -1980.3, 612.7, -1978.1, -1]]) { const p = k.wall(ax, az, bx, bz), D = p.draw, l = Math.hypot(bx - ax, bz - az); D.box(0.06, 2.9, 0, 0.16, 6.4, l, st, M.HEWN, 'kb'); D.quad([0.5, 5.9 - m * 0.3, l / 2 + 0.4], [0.5, 5.9 + m * 0.3 + 0.2, -l / 2 - 0.4], [0.5, 6.15 + m * 0.3 + 0.2, -l / 2 - 0.4], [0.5, 6.15 - m * 0.3, l / 2 + 0.4], lt, CUT, true); D.quad([0.5, 6.15 - m * 0.3, l / 2 + 0.4], [0.5, 6.35 + m * 0.3, -l / 2 - 0.4], [-7, 6.35 + m * 0.3, -l / 2 - 0.4], [-7, 6.15 - m * 0.3, l / 2 + 0.4], 0x8d877a, CUT, true); win(D, 0.14, 3.7, m * 1, 2.8, 1.7, { cols: 1, rows: 1, frame: INK, trim: st, sill: false }); for (const z of [-0.9, 0, 0.9]) win(D, 0.14, 1.5, z - m * 1.5, 0.55, 0.6, { cols: 1, rows: 1, frame: INK, trim: st, sill: false }); }
  for (const x of [589.7, 600.2]) { const s = x < 595 ? 1 : -1, p = x < 595 ? k.wall(589.6, -1980.2, 589, -2010) : k.wall(600, -2010, 600.2, -1980.5), D = p.draw; for (let i = 0; i < 4; i++) { const z = -11.2 + i * 7.45; glazed(D, 0.1, 3.5, z, 5.6, 1.7); glazed(D, 0.1, 0.3, z + 0.6, 3.6, 2.4); D.box(0.5, 5.6, z, 1.1, 0.16, 7.2, lt, CUT); D.box(0.3, 2.95, z, 0.6, 0.14, 7.2, lt, CUT); } void s; }
  gardenwall(k, [576.8, -1973.6], [613.4, -1974.4], { h: 1.05, color: st, code: M.HEWN, cap: 0xcabd9f, gates: [18.3], gap: 2.4, piers: 1.35 });
}
const glazed = (D: import('../../world/build/shape').Shape, x: number, y: number, z: number, w: number, h: number) => { D.quad([x, y, z + w / 2], [x, y, z - w / 2], [x, y + h, z - w / 2], [x, y + h, z + w / 2], 0x2c363c, M.WINDOW); const n = Math.round(w / 1.2); for (let i = 0; i <= n; i++) D.box(x + 0.03, y + h / 2, z - w / 2 + (w * i) / n, 0.06, h, 0.09, 0x3b332b, 0, 'ktb'); };
/** 445 Barry Avenue: a door frame of black granite two floors high, brown balconies on both sides. */
export function granite445(k: Kit) {
  const p = k.wall(726.9, -1952.4, 682.5, -1951.3), D = p.draw; D.box(0.2, 3.4, -1.5, 0.5, 7, 4.6, 0x1f2223, M.GLOSS, 'b'); D.box(0.47, 3.1, -1.5, 0.04, 5.6, 2.9, 0x2b363c, M.WINDOW, 'kb'); for (const z of [0, -1.5, -3]) D.box(0.5, 3.1, z, 0.08, 5.7, 0.08, 0xa58a4e, 0, 'k'); leaf(D, 0.42, 0.1, -1.5, 1.8, 2.3, 0x3a4144, 0xa58a4e, 0); for (const z of [9, -12]) for (let f = 1; f < 6; f++) { const y = 0.3 + f * 2.75; D.box(0.6, y, z, 1.2, 0.18, 6, 0x6b574a, CUT); D.box(1.18, y + 0.5, z, 0.06, 0.95, 6, 0x4d3b32, M.LOUVER); for (const s of [3, -3]) D.box(0.6, y + 0.5, z + s, 1.2, 0.95, 0.06, 0x4d3b32, M.LOUVER); p.bump(0, 1.2, z - 3, z + 3, y - 0.1, y + 0.95); }
}
