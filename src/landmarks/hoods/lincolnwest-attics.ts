import { M } from '../../game/art';
import { cornice, win } from '../exteriors/facade';
import type { Kit, Place } from '../exteriors/kit';
import { flat, type XZ } from '../exteriors/roofs';
import { DARK, long, oriel, Q, turret } from './lincolnwest-parts';
import { front as face } from './goldcoast-kit';
import { chainFence } from './parts';

const LIME = 0xd6cebb, NAVY = 0x27303c, PANES = 0x1b2228, BLACK = 0x25272a, GREEN = 0x22392f, SLATE = 0x5f6a74, BRICK = 0x8d6a58;
/** The street front under it: three large openings on every floor, one of them the door, which stands where the page has it (`door`, 0 to 1 from the left). */
interface Front {
  wall: number; door: number; code?: number; trim?: number; leaf?: number; frame?: number; /** Threshold over the ground, as in the page. */ base?: number; floors?: number;
  /** One narrow window and a wide one instead of three alike, or that only on the ground floor. */ wide?: boolean | 'low'; /** So many alike upstairs. */ up?: number; /** Dark metal between the windows of two floors. */ strips?: boolean; /** Stone frames round the windows, flat piers between them, round heads. */ frames?: boolean; piers?: boolean; arch?: 'low' | 'high' | 'all';
  /** No door: a window in its place. */ blind?: boolean; /** Iron or stone before the lower windows, boxes with flowers. */ sill?: 'rail' | 'stone' | 'flowers';
  /** The outline on the map has a bay that the photograph has not: the front stands before it, this deep, with steps of its own. */ deep?: number; /** Steps by hand, where the rules leave them out. */ steps?: boolean;
}
function front(p: Place, l: number, H: number, o: Front) {
  const { wall, door, code = M.CONCRETE, trim = LIME, leaf = BLACK, frame = 0x1d1f21, base = 1.2, floors = 2, wide: broad, up, strips, frames, piers, arch, sill, blind, deep = 0, steps = deep > 0 } = o, D = p.draw, X = 0.1, end = H - 0.38, st = (end - base) / floors, left = door < 0.5, mid = door === 0.5;
  const ud = Math.min(Math.max(l * door, 1.15), l - 1.15), u0 = left ? ud + 0.95 : 0.5, u1 = left ? l - 0.5 : ud - 0.95, room = u1 - u0, wide = !!broad, n = wide || room < 1.9 ? 1 : 2, W = mid ? Math.min(2.6, Math.max(1.2, l * 0.24)) : Math.min(wide ? 3.3 : 1.45, (room - (n - 1) * 0.5) / n), z = (u: number) => l / 2 - u;
  const at = mid ? [z(l * 0.2), z(l * 0.8)] : Array.from({ length: n }, (_, i) => z(u0 + (room * (i + 0.5)) / n)), s = frames ? 0.17 : 0;
  D.box((X - deep) / 2, end / 2 - 0.2, 0, X + deep, end + 0.4, l - 0.06, wall, code, 'kb'); D.box(X + 0.03, base - 0.12, 0, 0.1, 0.2, l + 0.06, trim, M.CONCRETE, 'k');
  for (const u of at) win(D, X, 0.28, u, W * 0.9, Math.min(0.62, base - 0.6), { cols: 2, rows: 1, frame, trim, sill: false });
  for (let f = 0; f < floors; f++) {
    const y = base + f * st, v = y + (f ? 0.72 : 0.5), h = st - (f ? 1.25 : 0.95), a = arch === 'all' || arch === (f ? 'high' : 'low');
    const row = f && (up || broad === 'low') ? Array.from({ length: up ?? 3 }, (_, i) => z((l * (i + 0.5)) / (up ?? 3) * 0.94 + l * 0.03)) : null;
    if (f && row) D.box(X + 0.05, y, 0, 0.16, 0.26, l + 0.08, trim, M.CONCRETE, 'k'); else if (f) { D.box(X + 0.05, y, 0, 0.16, 0.26, l + 0.08, trim, M.CONCRETE, 'k'); win(D, X, v, z(ud), wide ? 0.95 : Math.min(W, 1.2), h, { cols: 2, rows: 3, frame, trim, surround: s, arch: a, lit: f === 1, glass: PANES, bar: 0.075 }); }
    if (f && strips) for (const u of [z(ud), ...at]) D.box(X + 0.03, y + 0.1, u, 0.08, 1.75, (u === z(ud) ? 1 : W) + 0.06, 0x3a3f47, 0, 'k');
    (row ?? at).forEach((u, i) => {
      const w = row ? Math.min(1.35, (l * 0.94) / row.length - 0.5) : W;
      win(D, X, v, u, w, h, { cols: wide && !row ? 4 : 2, rows: 3, frame, trim, surround: s, arch: a, lit: !f && !i, glass: PANES, bar: 0.075 });
      if (!f && sill === 'rail') { D.box(X + 0.24, v + 0.75, u, 0.05, 0.06, w + 0.3, BLACK); for (let j = 0; j <= 6; j++) D.beam([X + 0.24, v - 0.05, u + (j / 6 - 0.5) * (w + 0.3)], [X + 0.24, v + 0.75, u + (j / 6 - 0.5) * (w + 0.3)], 0.03, BLACK); }
      if (!f && sill === 'stone') D.box(X + 0.16, v + 0.12, u, 0.3, 0.72, w + 0.4, trim, M.CONCRETE, 'k');
      if (!f && sill === 'flowers') { D.box(X + 0.2, v - 0.02, u, 0.34, 0.3, w + 0.2, 0x2b2d2e, 0, 'k'); D.box(X + 0.2, v + 0.24, u, 0.4, 0.26, w + 0.16, [0x7c5a9a, 0xb35f8c][i % 2], M.FOLIAGE, 'k'); }
    });
  }
  if (piers && up) for (let i = 0; i <= up; i++) D.box(X + 0.04, (base + st + end) / 2, z(l * 0.03 + (l * 0.94 * i) / up), 0.1, end - base - st, 0.24, wall, code, 'ktb');
  if (piers && !up) for (const u of [0.16, l - 0.16, ...(n > 1 ? [(u0 + u1) / 2] : []), left ? ud + 0.72 : ud - 0.72]) D.box(X + 0.04, (base + end) / 2, z(u), 0.1, end - base, 0.3, wall, code, 'ktb');
  if (steps) { // steps down to the walk, and what one stands on
    const n = Math.round(base / 0.17), q = z(ud); if (deep) p.block([[-deep, l / 2], [-deep, -l / 2], [X, -l / 2], [X, l / 2]], -0.3, end);
    for (let i = 0; i < n; i++) { const top = base - i * (base / n), x1 = X + 0.9 + i * 0.28, x0 = i ? x1 - 0.28 : X; D.box((x0 + x1) / 2, top / 2 - 0.15, q, x1 - x0, top + 0.3, 1.7, trim, M.CONCRETE, 'kb'); p.block([[x0, q + 0.85], [x0, q - 0.85], [x1, q - 0.85], [x1, q + 0.85]], -0.3, top); }
    for (const e of [1, -1]) { const x1 = X + 0.9 + (n - 1) * 0.28; D.beam([X + 0.1, base + 0.9, q + e * 0.8], [X + 0.85, base + 0.9, q + e * 0.8], 0.05, BLACK); D.beam([X + 0.85, base + 0.9, q + e * 0.8], [x1, 0.95, q + e * 0.8], 0.05, BLACK); for (const [x, y] of [[X + 0.85, base], [(X + 0.85 + x1) / 2, base / 2], [x1, 0.05]]) D.beam([x, y - 0.1, q + e * 0.8], [x, y + 0.92, q + e * 0.8], 0.045, BLACK); }
  }
  if (blind) { win(D, X, base + 0.5, z(ud), Math.min(W, 1.2), st - 0.95, { cols: 2, rows: 3, frame, trim, surround: s, arch: arch === 'all' || arch === 'low', glass: PANES, bar: 0.075 }); return; }
  // The door in a stone frame, with a light over it and a lamp on either side.
  const q = z(ud), t = Math.min(3.1, st - 0.5); for (const e of [1, -1]) { D.box(X + 0.07, base + t / 2, q + e * 0.67, 0.16, t, 0.22, trim, M.CONCRETE, 'kb'); D.box(X + 0.1, base + 1.95, q + e * 0.95, 0.14, 0.42, 0.14, 0x3a3126, 0, 'k'); }
  D.box(X + 0.1, base + t + 0.1, q, 0.24, 0.24, 1.66, trim, M.CONCRETE, 'k'); D.box(X + 0.02, base + 1.12, q, 0.06, 2.24, 1.12, leaf, M.BOARDS, 'kb'); win(D, X, base + 2.3, q, 1.12, t - 2.4, { cols: 2, rows: 1, frame, trim, sill: false, lit: true });
}
interface Attic {
  /** The street wall from its left to its right end, seen from the street, and the ground there. */ a: XZ; b: XZ; y: number;
  /** Where the walls of the page end (its `high`), and the top of the roof. */ H: number; T: number;
  /** Dormers: how many, how wide and high, and what is over them. A single wide one has several sashes. */ n?: number; w?: number; h?: number; cols?: number; head?: 'flat' | 'arch' | 'gable';
  slate?: number; code?: number; trim?: number; side?: number; frame?: number;
  /** How far it reaches back, and how much the slope leans. */ deep?: number; lean?: number; front?: Front;
}
/** The third storey of the houses built here since about 2000: a slope of slate or dark metal over a stone cornice, dormers in it, brick walls to the neighbors with stone ends. */
function attic(k: Kit, { a, b, y, H, T, n = 3, w = 1, h = 1.65, cols = 2, head = 'flat', slate = SLATE, code = M.SHINGLE, trim = LIME, side = BRICK, frame = DARK, deep = 13, lean = 0.75, front: f }: Attic) {
  const p = k.wall(...a, ...b, y), D = p.draw, l = long(a, b), u = l / 2, e = u - 0.3, t = T - 0.15, foot = H + 0.55;
  if (f) front(p, l, H, { frame, ...f });
  cornice(D, 0, H - 0.4, 0, l - 0.12, 0.38, 0.5, f?.trim ?? trim, { ends: 0.02 });
  D.quad([0, H, e], [0, H, -e], [-lean, t, -e], [-lean, t, e], slate, code); D.box(-lean, t, 0, 0.24, 0.2, e * 2, trim, 0, 'b');
  flat(D, [[-lean, u], [-lean, -u], [-deep, -u], [-deep, u]], t, 0x8b877d); D.quad([-deep, H, -u], [-deep, H, u], [-deep, T, u], [-deep, T, -u], side, M.BRICK);
  for (const s of [1, -1]) { D.box(-deep / 2 - 0.2, (H + T) / 2 + 0.06, s * (u - 0.22), deep - 0.4, T - H + 0.12, 0.3, side, M.BRICK, 'b'); D.box(-0.2, (H + T) / 2 + 0.1, s * (u - 0.2), 0.42, T - H + 0.2, 0.32, trim, M.STONE, 'b'); }
  for (let i = 0; i < n; i++) {
    const z = (0.5 - (i + 0.5) / n) * (l - 0.7), x = 0.02, W = w + 0.34, top = foot + h + 0.18;
    D.box((x - lean) / 2, (foot - 0.15 + top) / 2, z, lean + x, top - foot + 0.15, W, trim, 0, 'kb'); win(D, x, foot, z, w, h, { cols, rows: 3, frame, trim, lit: (i + Math.round(H * 10)) % 3 === 0, arch: head === 'arch', glass: PANES, bar: 0.075 });
    if (head === 'gable') { D.quad([x + 0.08, top, z + W / 2 + 0.12], [x + 0.08, top, z - W / 2 - 0.12], [x + 0.08, top + 0.5, z], [x + 0.08, top + 0.5, z], trim); for (const s of [1, -1]) D.beam([x + 0.06, top + 0.02, z + s * (W / 2 + 0.15)], [x + 0.06, top + 0.54, z], 0.12, trim); }
    else D.box((x - lean) / 2 + 0.05, top + 0.05, z, lean + x + 0.1, 0.12, W + 0.14, trim, 0, 'b');
  }
  p.block([[0, u], [0, -u], [-deep, -u], [-deep, u]], H, T);
}
const each = (...l: Attic[]) => (k: Kit) => { k.cast = 60; for (const o of l) attic(k, o); };
const METAL = { slate: 0x33363a, code: 0, trim: 0x3a3d41, frame: 0x24272a };

/** Fremont Street between Willow and Wisconsin. */
export const fremont18 = each(
  { a: [-59, 497.7], b: [-58.9, 504.7], y: 5.15, H: 9.3, T: 12.4, n: 1, w: 2.2, h: 1.6, cols: 4, slate: 0x7a7f86, side: 0x9a5a48, front: { wall: 0xd5caaf, door: 0.18, leaf: 0x4a3226 } },
  { a: [-78.6, 612.6], b: [-78.7, 607], y: 4.5, H: 8.9, T: 12.1, n: 1, w: 2.5, h: 1.9, cols: 4, slate: 0x4d5f78, front: { wall: 0xd3d0c8, trim: 0xd9d6ce, door: 0.85, leaf: BLACK } },
  { a: [-79, 598.3], b: [-79.2, 591.5], y: 4.28, H: 9.2, T: 12.5, n: 1, w: 3.1, h: 1.9, cols: 6, slate: 0x8d8f8c, front: { wall: 0xcdc8ba, door: 0.15, wide: true } },
  { a: [-56.7, 528.1], b: [-56.4, 535.5], y: 5.06, H: 9, T: 12.3, n: 1, w: 2.9, h: 1.8, cols: 5, head: 'arch', slate: 0x5d6266, front: { wall: 0xd2c8b0, door: 0.85, wide: true, piers: true } });
export const fremont19 = each(
  { a: [-88.9, 348.2], b: [-89.2, 341.8], y: 5.48, H: 9.3, T: 11.8, w: 0.85, h: 1.1, head: 'arch', slate: 0x9a6a58, code: M.BRICK, side: 0x8a6250, lean: 0.9, front: { wall: 0x9a6a58, code: M.BRICK, trim: LIME, door: 0.82, leaf: 0x3f2a20, frames: true } },
  { a: [-83.9, 429.5], b: [-84.1, 423], y: 5.24, H: 9.1, T: 12.2, w: 0.95, h: 1.7, slate: 0xe4e3df, code: M.BRICK, trim: 0xb9babb, side: 0xd9d8d4, lean: 0.4, front: { wall: 0xe2e1dc, code: M.BRICK, trim: 0x9a9da0, door: 0.8, leaf: 0x55585c, wide: true } },
  { a: [-88.1, 341.2], b: [-88.1, 334.8], y: 5.42, H: 9.1, T: 12.2, w: 0.95, slate: 0x5b6262, trim: 0x84878a, front: { wall: 0xd8d0b9, door: 0.15 } });
export const fremont20 = each(
  { a: [-94.3, 67], b: [-94.4, 60.6], y: 5.8, H: 9.3, T: 12.3, n: 2, w: 1.3, slate: 0x4d5257, front: { wall: 0xd2c9b6, door: 0.82, leaf: 0x2f2926 } },
  { a: [-94.8, 59.7], b: [-94.9, 53], y: 5.8, H: 9, T: 12.1, n: 1, w: 2.4, h: 1.7, cols: 4, slate: 0x5c6167, front: { wall: 0xd6d1c4, door: 0.15, piers: true } },
  { a: [-94.3, 112.1], b: [-94.4, 106], y: 5.54, H: 9, T: 12, n: 1, w: 1.35, h: 1.6, cols: 3, head: 'gable', slate: 0x5e7186, front: { wall: 0xd2c6aa, door: 0.85 } });
export const clifton = each(
  { a: [-596.1, 154.4], b: [-596.2, 147.5], y: 5.22, H: 9.1, T: 12.2, ...METAL, n: 2, w: 1.45, h: 1.8, cols: 3, front: { wall: 0x8d8279, code: M.BRICK, trim: 0xb3ada4, door: 0.15, wide: true } },
  { a: [-596.9, 123.2], b: [-597, 116.6], y: 5.18, H: 8.9, T: 12, w: 0.95, head: 'arch', slate: 0x5b6b7d, trim: 0xdcdbd6, front: { wall: 0xdcdad3, trim: 0xe0ded8, door: 0.85, leaf: GREEN, piers: true } });
export const clifton21 = each({ a: [-575.1, -109.7], b: [-574.9, -102.8], y: 5.42, H: 9.1, T: 12.1, n: 2, w: 1.35, h: 1.7, slate: 0x6b7886, front: { wall: 0x7f5348, code: M.BRICK, door: 0.18, leaf: NAVY, frames: true } });
export const bissell18 = each({ a: [-158.2, 608.3], b: [-157.9, 613.8], y: 4.42, H: 9.2, T: 12.3, ...METAL, w: 1.05, h: 1.5, front: { wall: 0xc9b99c, trim: 0xcdbfa3, door: 0.7 } });
export const bissell20 = each({ a: [-168.6, 54.5], b: [-168.5, 61.2], y: 5.73, H: 8.7, T: 11.6, n: 1, w: 1.7, h: 1.4, cols: 4, slate: 0x4c4f55, trim: 0x3b3d42, front: { wall: 0x8c5846, code: M.BRICK, trim: LIME, door: 0.18, frames: true, deep: 2.4 } });
export const dayton19 = each(
  { a: [37.1, 244.4], b: [37.1, 250.8], y: 5.78, H: 9, T: 12.1, w: 1, slate: 0x5f6b7a, front: { wall: 0xd3c8af, door: 0.15, leaf: 0x3a4048, sill: 'flowers', deep: 1.3 } },
  { a: [15.9, 390.2], b: [15.8, 383.9], y: 5.49, H: 9, T: 12.2, n: 1, w: 2.4, h: 1.5, cols: 4, slate: 0x73757a, trim: 0xd4d0c6, front: { wall: 0xd4d0c6, door: 0.18, leaf: 0xd9cfae, frames: true } },
  { a: [36.4, 289.2], b: [36.4, 295.7], y: 5.57, H: 9, T: 12, n: 1, w: 2.8, h: 1.6, cols: 5, slate: 0x6d6f70, front: { wall: 0xcbc7bc, door: 0.18 } });
export const kenmore21 = each({ a: [-400.3, -30.7], b: [-400.4, -36.8], y: 5.62, H: 9, T: 12.1, n: 1, w: 2.6, h: 1.6, cols: 3, head: 'arch', slate: 0x515c74, front: { wall: 0xd2c7ae, door: 0.88, arch: 'all', sill: 'flowers' } });
export const seminary21 = each({ a: [-502, -120.2], b: [-502.1, -126.6], y: 5.41, H: 9.6, T: 13, w: 1.05, h: 1.8, head: 'arch', slate: 0x9b9fa2, code: 0, trim: 0xb7b9ba, front: { wall: 0x80503f, code: M.BRICK, trim: LIME, door: 0.5, leaf: NAVY, arch: 'low', sill: 'rail', deep: 1.6 } });
export const dayton17 = each({ a: [25, 785.3], b: [24.9, 778.8], y: 4.12, H: 9.1, T: 12.3, n: 1, w: 2.5, h: 1.8, cols: 5, slate: 0x9aa0a5, code: 0, trim: 0xd6ccb7, front: { wall: 0xd6ccb7, door: 0.2, leaf: 0x34332c } });
/** Three full storeys of stone or brick under a cornice, without a slope. */
const tall = (a: XZ, b: XZ, y: number, H: number, f: Front, rim = 0.5, rail = 0) => (k: Kit) => { k.cast = 60; const p = k.wall(...a, ...b, y), l = long(a, b); front(p, l, H, { floors: 3, ...f }); cornice(p.draw, 0, H - 0.4, 0, l - 0.12, 0.36, rim, f.trim ?? LIME, { ends: 0.02 });
  if (rail) { const D = p.draw, n = Math.floor(l / 0.42); for (const [v, t] of [[H + 0.18, 0.16], [H + 0.95, 0.14]]) D.box(0, v, 0, 0.26, t, l - 0.1, rail, M.CONCRETE); for (let i = 0; i <= n; i++) { const e = i % 5 === 0; D.box(0, H + 0.55, (i / n - 0.5) * (l - 0.35), e ? 0.28 : 0.12, 0.75, e ? 0.3 : 0.12, rail, 0, 'tb'); } } };
/** A whole house where the map has an empty lot: the front, brick walls, a flat roof, a few windows to the yard. */
const whole = (a: XZ, b: XZ, y: number, H: number, deep: number, f: Front, side: number) => (k: Kit) => {
  tall(a, b, y, H, { steps: true, ...f }, 0.6)(k); const p = k.wall(...a, ...b, y), D = p.draw, l = long(a, b), u = l / 2; p.block([[0, u], [0, -u], [-deep, -u], [-deep, u]], -0.4, H + 0.1);
  D.box(-deep / 2, H / 2 - 0.2, 0, deep, H + 0.5, l, side, M.BRICK, 'kb'); flat(D, [[0, u - 0.25], [0, 0.25 - u], [0.3 - deep, 0.25 - u], [0.3 - deep, u - 0.25]], H + 0.09, 0x8b877d);
  p.frame(-deep, 0, 0, Math.PI); for (let i = 0; i < 6; i++) win(D, 0, 1.6 + Math.floor(i / 2) * 3.4, i % 2 ? 1.5 : -1.5, 1.5, 1.9, { cols: 2, rows: 2, glass: PANES, lit: i === 2 }); p.frame();
};
export const flats: [string, number, number, (k: Kit) => void][] = [
  ['s2138', -502, -115, tall([-501.9, -111.7], [-502, -117.7], 5.42, 12.2, { wall: 0xcfc9bb, door: 0.82, piers: true, deep: 1.4 })],
  ['s2130', -502.7, -93, tall([-502.7, -90.2], [-502.8, -96.1], 5.37, 12.4, { wall: 0xd3c9b2, door: 0.2, leaf: GREEN, frames: true, sill: 'stone' })],
  ['k2107', -373, -19, tall([-373.1, -22.4], [-372.9, -15.3], 5.46, 11.9, { wall: 0xdad4c6, door: 0.15, leaf: 0x4a5055, frames: true, base: 1.4, floors: 2 }, 0.9)],
  ['b2031', -165.5, 103, tall([-165.5, 99.7], [-165.4, 106.7], 5.66, 12.1, { wall: 0x6f4440, code: M.BRICK, door: 0.15, frames: true, arch: 'low' }, 0.8)],
  ['f2221', -78, -274, tall([-77.8, -277], [-77.7, -270.3], 6.15, 9.9, { floors: 2, wall: 0xb4ada0, trim: 0xbab3a6, door: 0.15, up: 4, deep: 1.7 }, 0.9)],
  ['c2140', -603, -122, tall([-603, -118.6], [-603.3, -125.1], 5.43, 10, { floors: 2, wall: 0x9c533c, code: M.BRICK, trim: LIME, door: 0.18, leaf: 0x4a3327, frames: true, arch: 'all' }, 0.8)],
  ['c2127', -575, -76, tall([-575, -79.9], [-574.7, -72.6], 5.38, 9, { floors: 2, wall: 0xdad7cd, trim: 0xdedbd2, door: 0.82, strips: true, piers: true }, 0.6)],
  ['d2137', 29, -118, tall([28.9, -121.5], [29.1, -114.6], 6.17, 10.2, { floors: 2, wall: 0xd2c8b4, door: 0.85, arch: 'low', piers: true }, 0.6, 0xd2c8b4)],
  ['d2015', 36.5, 145.6, tall([36.5, 141.9], [36.6, 149.3], 5.74, 10.4, { floors: 2, wall: 0x7c4a40, code: M.BRICK, trim: LIME, door: 0.72, leaf: 0x3d2b22, frames: true, wide: 'low' }, 0.8)],
  ['f2121', -74, -70, tall([-74.1, -73.1], [-74, -66.6], 5.86, 9, { floors: 2, wall: 0xe2e1dc, code: M.BRICK, trim: 0x9a9da0, door: 0.8, leaf: 0x55585c, wide: true, deep: 1.9 }, 0.3)],
  ['d1907', 41.5, 416, whole([41.4, 412.7], [41.6, 419.7], 5.4, 12, 19, { floors: 3, wall: 0xb0906c, code: M.BRICK, trim: 0xcbb591, door: 0.2, frames: true }, 0xa0846a)],
  ['d1910', 15.6, 401.4, whole([15.7, 404.9], [15.6, 398], 5.45, 12.2, 19, { floors: 3, wall: 0xdcdad4, trim: 0xe0ded8, door: 0.8, wide: true, frames: true }, 0xa5988a)],
  ['c2145', -576.3, -131, tall([-576.2, -134.4], [-576.5, -127.2], 5.39, 12.2, { steps: true, wall: 0xd6c8b0, trim: 0xdacdb7, door: 0.18, leaf: 0x4b3a2c, up: 4, piers: true }, 0.6)],
  ['d2030', 6.5, 100, tall([6.5, 103.3], [6.5, 97.2], 5.76, 9.7, { floors: 2, steps: true, wall: 0xc9c5ba, trim: 0xd0ccc2, door: 0.82 }, 0.5, 0xcfcbc1)],
  ['d2120', 1.6, -73, tall([1.6, -69.6], [1.4, -76.2], 5.92, 11.6, { floors: 2, wall: 0x6a3a33, code: M.BRICK, trim: 0xdedad0, door: 0.8, leaf: 0x4a3324, frames: true, deep: 2.2, sill: 'rail' }, 1)],
  ['f2117', -72, -55, whole([-72.65, -58], [-72.45, -52], 5.94, 12, 15, { floors: 3, wall: 0x9a6a55, code: M.BRICK, trim: LIME, door: 0.2, frames: true }, 0x96735d)],
];
flats.push(
  ['k2052', -398, 39.6, tall([-398.1, 43.1], [-398.4, 36.1], 5.47, 10.45, { floors: 2, wall: 0xd2c6b8, trim: 0xd8cdc0, door: 0.82, arch: 'low', sill: 'rail' }, 0.6, 0xd8cdc0)],
  ['k2126', -401, -80, tall([-401.1, -76.3], [-401.4, -83.2], 5.56, 10.45, { floors: 2, wall: 0xb27a58, trim: 0xbd8763, door: 0.2, leaf: 0x3a2a22, frames: true, sill: 'rail' }, 0.6)],
  ['k2142', -402, -135, tall([-402.1, -131.1], [-402.3, -138.5], 5.56, 10.45, { floors: 2, wall: 0xd6c8a8, trim: 0xdccfb2, door: 0.5, leaf: 0x7a4528, up: 3 }, 0.8)],
  ['k2053', -372, 39, tall([-372, 35.7], [-372.1, 42.2], 5.52, 10.95, { floors: 2, wall: 0xa98570, code: M.BRICK, trim: LIME, door: 0.2, frames: true, arch: 'all' }, 0.8)],
  ['k2133', -373.5, -100, tall([-373.8, -104.3], [-373.6, -95.6], 5.6, 12.2, { wall: 0xd2cabb, door: 0.18, piers: true }, 0.5)],
  // Two houses of 2023 and 2024 where the map has the low ones before them. Size after an aerial photo of 2025 and the permits, fronts by guess.
  ['k2025', -370, 122.6, whole([-370.6, 119.6], [-370.5, 125.9], 5.31, 12, 20, { floors: 3, wall: 0xc9c0ae, door: 0.2, piers: true }, 0x96735d)],
  ['k2051', -372, 46.6, whole([-372.2, 43.2], [-372, 50], 5.5, 12, 20, { floors: 3, wall: 0x8a5a4a, code: M.BRICK, trim: LIME, door: 0.2, frames: true }, 0x96735d)],
  ['s2121', -473.5, -63, tall([-473.6, -66.3], [-473.5, -59.6], 5.47, 10.25, { floors: 2, wall: 0x86403a, code: M.BRICK, trim: 0xd2c6ac, door: 0.22, leaf: 0x7a2b26, frame: 0x5b2a24, arch: 'all', wide: 'low' }, 0.6, 0x9a5a4e)],
  ['c2103', -572.7, -7, tall([-572.7, -10.6], [-572.7, -3.9], 5.2, 9.9, { floors: 2, wall: 0xa86548, code: M.BRICK, trim: 0xd9d4c6, door: 0.82, arch: 'all', deep: 0.5, steps: true }, 0.7, 0xd9d4c6)],
  ['c2141', -575.8, -122, tall([-575.7, -125.5], [-575.9, -118.8], 5.39, 10.05, { floors: 2, wall: 0xd8c7a0, trim: 0xdccca8, door: 0.82, leaf: 0x3a3026, frames: true }, 0.7)],
  ['f2045', -67, 56, tall([-68.3, 52.6], [-68.2, 58.2], 5.85, 10.35, { floors: 2, wall: 0xd8d2c4, door: 0.2, leaf: 0x6b4327, arch: 'all' }, 0.6, LIME)],
  ['f1944', -89, 302, tall([-89.2, 305.4], [-89.2, 299], 5.12, 12.1, { wall: 0xc9bfae, code: M.BRICK, trim: 0xd0c8b8, door: 0.18 }, 0.4)],
  ['f1924', -87, 359.5, tall([-87, 363], [-87.1, 356], 5.36, 10.95, { floors: 2, wall: 0x87524a, code: M.BRICK, trim: LIME, door: 0.85, frames: true, arch: 'low', sill: 'rail' }, 0.7, LIME)],
  ['f1928', -86.7, 352.7, tall([-86.6, 355.7], [-86.7, 349.7], 5.44, 10.45, { floors: 2, wall: 0xd0c8b3, door: 0.82, leaf: 0x6b4327, frames: true }, 0.7, LIME)],
  ['f1912', -87.4, 395.7, tall([-87.3, 399], [-87.4, 392.4], 5.36, 10.45, { floors: 2, wall: 0xa25a4a, code: M.BRICK, trim: LIME, door: 0.82, leaf: 0x7a3f22, frames: true, arch: 'low' }, 0.7, LIME)],
  // The great house of 2026 on the lots of 1954 to 1960, in two parts with a low link: its outline is from an aerial photo of 2025, its front is a guess.
  ['f1958a', -92, 266, whole([-92.2, 271], [-92.2, 261], 5.5, 12, 14, { floors: 3, wall: 0xc9c1ae, door: 0.84, up: 4, piers: true }, 0xa58f78)],
  ['f1958b', -92, 253, whole([-92.2, 257.6], [-92.2, 248.1], 5.55, 12, 21, { floors: 3, wall: 0xc9c1ae, door: 0.2, blind: true, steps: false, piers: true, up: 4 }, 0xa58f78)],
  ['f1958c', -93.4, 259.3, whole([-93.4, 261.1], [-93.4, 257.5], 5.5, 8, 13, { floors: 2, wall: 0xc9c1ae, door: 0.5, blind: true, steps: false }, 0xa58f78)]);
export const clifton2 = each(
  { a: [-601.1, -48.9], b: [-601.3, -55.7], y: 5.16, H: 9.2, T: 12.4, ...METAL, side: 0x8d4a3d, front: { wall: 0x964a3c, code: M.BRICK, trim: 0xcac5b9, door: 0.18, leaf: 0x4a3a2e, frames: true } },
  { a: [-571.6, 62.9], b: [-571.5, 69.8], y: 5.34, H: 9, T: 12.2, n: 1, w: 3, h: 1.7, cols: 5, head: 'arch', slate: 0x3f434c, trim: 0xd3c8bf, front: { wall: 0xd4c9c0, trim: 0xd9cfc6, door: 0.16, piers: true } });
/** The corner of Fremont and Dickens. */
export const dayton19c = each(
  { a: [38, 376.7], b: [38.2, 383], y: 5.58, H: 9.7, T: 13.3, n: 3, w: 0.95, h: 1.6, head: 'arch', slate: 0x646c74, trim: 0xd9d0ba, side: 0x99503f, front: { wall: 0x99503f, code: M.BRICK, trim: 0xd9d0ba, door: 0.5, blind: true, frames: true, arch: 'low', frame: 0xe6e3da } },
  { a: [41, 383.1], b: [41.2, 390.2], y: 5.56, H: 9.7, T: 13.3, n: 2, w: 0.95, h: 1.6, head: 'arch', slate: 0x646c74, trim: 0xd9d0ba, side: 0x99503f, front: { wall: 0x99503f, code: M.BRICK, trim: 0xd9d0ba, door: 0.3, frames: true, up: 3, steps: true, frame: 0xe6e3da } });
/** The row of the eighties at 1925 to 1929 N Dayton: over every house a half-round gable with a stone edge and a round window. */
export function rounds(k: Kit) {
  k.cast = 60; const br = 0xa95f4c, H = 10.95;
  for (const [z0, z1] of [[340.7, 346.7], [346.7, 353.1], [353.1, 360.2]]) {
    const p = k.wall(38.45, z0, 38.5, z1, 5.23), D = p.draw, r = Math.min(2.75, (z1 - z0) / 2 - 0.15), N = 12, P = (i: number, e: number, x: number) => [x, H + Math.sin((Math.PI * i) / N) * e, Math.cos((Math.PI * i) / N) * e];
    for (let i = 0; i < N; i++) { D.quad([0.06, H, 0], [0.06, H, 0], P(i + 1, r, 0.06), P(i, r, 0.06), br, M.BRICK); D.quad(P(i, r, 0.12), P(i, r + 0.28, 0.12), P(i + 1, r + 0.28, 0.12), P(i + 1, r, 0.12), LIME, 0, true); D.quad(P(i, r + 0.28, 0.12), P(i, r + 0.28, -0.4), P(i + 1, r + 0.28, -0.4), P(i + 1, r + 0.28, 0.12), LIME); D.quad([-0.4, H, 0], [-0.4, H, 0], P(i, r + 0.28, -0.4), P(i + 1, r + 0.28, -0.4), br, M.BRICK); }
    D.box(-0.17, H - 1, 0, 0.46, 2, z1 - z0, br, M.BRICK, 'b'); D.box(0.1, H - 0.05, 0, 0.14, 0.16, z1 - z0, LIME, 0, 'k');
    const eye = (y: number, z: number, e: number) => { const C = (i: number, q: number, x: number) => [x, y + Math.sin((Math.PI * i) / 5) * q, z + Math.cos((Math.PI * i) / 5) * q]; for (let i = 0; i < 10; i++) { D.quad([0.1, y, z], [0.1, y, z], C(i + 1, e, 0.1), C(i, e, 0.1), PANES, M.WINDOW); D.quad(C(i, e, 0.14), C(i, e + 0.13, 0.14), C(i + 1, e + 0.13, 0.14), C(i + 1, e, 0.14), LIME, 0, true); } };
    eye(H + 1.15, 0, 0.42); for (const s of [1, -1]) eye(5.3, s * (r - 0.35), 0.24);
    p.block([[0.1, r], [0.1, -r], [-0.4, -r], [-0.4, r]], H, H + r * 0.7);
  }
}
export const seminary21b = each({ a: [-501.2, -66.5], b: [-501.3, -73.1], y: 5.37, H: 9.75, T: 12.6, w: 0.9, h: 1.2, head: 'arch', slate: 0x565b62, code: 0, trim: 0x6d727a, front: { wall: 0xdad5c7, door: 0.82, frames: true } });
/** 2032 N Seminary: a blue-grey wooden oriel under a steep gable. */
export function seminary2032(k: Kit) { k.cast = 60; const p = k.wall(-497.4, 110.1, -497.5, 103.3, 5.25); oriel(p, 6.8, { at: 2.1, w: 3.1, d: 0.8, y0: 5, y1: 8.9, sills: [5.9], h: 2, body: 0x5b6b7a, trim: 0x74869a, panel: 0x4d5b69, hat: 'gable', roof: 0x4d5b69, square: true, pair: true }); }
/** The cleared block between Clybourn, Willow and Marcey: the shopping center of 1989 and the corner house with its tower came down in the summer of 2026, low shops are to follow. A fence with gates, heaps of brick and earth. */
export function clybourn1800(k: Kit) {
  k.cast = 60; chainFence(k, [[-366.5, 638.5], [-300.6, 699.6], [-328.6, 727.2], [-363.6, 755.6], [-418.5, 688.6]], { h: 2.1, gates: [[-331, 671.5], [-314.6, 713.4], [-346, 741.3], [-392, 721]] });
  for (const [x, z, r, h, c] of [[-352, 690, 5, 2.1, 0x8c7657], [-372, 706, 4, 1.7, 0x8f5a49], [-330, 702, 3.2, 1.2, 0x9a8a72]]) { const p = k.at(x, z); p.draw.ball(0, 0, 0, r, h, r * 0.8, 10, c); p.block([[r * 0.6, r * 0.45], [r * 0.6, -r * 0.45], [-r * 0.6, -r * 0.45], [-r * 0.6, r * 0.45]], -0.2, h * 0.7); }
}
/** 2045 to 2053 N Seminary: five houses that are one outline on the map, so that the rules gave them no door. A door for each between stone posts, with its steps; where on the front they are is a guess. */
export function seminary2045(k: Kit) {
  const y = k.ground(-473, 56); for (const [a, b, us] of [[[-471.23, 38.08], [-470.56, 67.96], [1.5, 8.97, 16.44, 23.91]], [[-469.85, 75.12], [-470.17, 77.57], [1.2]]] as [XZ, XZ, number[]][]) {
    const f = face(k, [a, b], 9, [], y), q = f.panels[0]; for (const [i, u] of us.entries()) {
      q.box(u, 0, 1.86, 4.62, 0.3, 0xa87a62, M.BRICK, -0.26); q.box(u, 1.36, 1.7, 2.95, 0.34, LIME, M.CONCRETE, -0.26); q.box(u, 4.24, 1.96, 0.22, 0.46, LIME, M.CONCRETE, -0.26); q.go(u, 0.075); q.f.p.frame();
      const S = q.go(u, 0.08), w = 0.52, leaf = [0x5a2c26, 0x2f3a33, 0x3a2a22, 0x27303c, 0x26282b][i + (us.length < 2 ? 4 : 0)]; S.quad([0.005, 1.4, w], [0.005, 1.4, -w], [0.005, 3.6, -w], [0.005, 3.6, w], leaf); S.quad([0.015, 2.35, w * 0.6], [0.015, 2.35, -w * 0.6], [0.015, 3.4, -w * 0.6], [0.015, 3.4, w * 0.6], 0x2c3842, M.WINDOW); S.quad([0.005, 3.68, w], [0.005, 3.68, -w], [0.005, 4.1, -w], [0.005, 4.1, w], 0x33424c, i % 2 ? M.WINDOW : M.GLASS); S.box(0.04, 2.4, -w * 0.8, 0.06, 0.16, 0.04, 0xc9a552, M.GLOSS); f.p.frame();
      q.stoop(u, 1.5, 1.4, { color: 0xb9b2a2, x: 0.9 }); }
    f.done(false); }
}
/** Building sites behind green boards, 2119 and 2142 N Seminary: torn down in 2026 and 2025, permits for new houses. The boards leave a way in and out. */
export function sites(k: Kit) {
  k.cast = 60; const G = 0x2f5b3f, E = 0x9a876c;
  for (const [x0, x1, z0, z1, s] of [[-473.5, -452, -51.5, -59.2, 1], [-503, -522, -129.2, -136.2, -1]] as const) {
    const y = k.ground((x0 + x1) / 2, (z0 + z1) / 2), p = k.at(x0 - 1.2 * s, (z0 + z1) / 2, 0, y), D = p.draw, u = Math.abs(z0 - z1) / 2, d = (Math.abs(x1 - x0) - 3) * s;
    for (const [a, b] of [[u, 0.4], [-0.9, -u]]) { D.box(0, 0.95, (a + b) / 2, 0.08, 2.1, a - b, G, M.BOARDS, 'b'); p.block([[-0.06, a], [-0.06, b], [0.06, b], [0.06, a]], -0.2, 2); }
    for (let i = 0; i <= 4; i++) { const z = -u + (i / 4) * u * 2; if (z > -0.9 && z < 0.4) continue; D.box(0.1 * s, 0.95, z, 0.1, 2.1, 0.1, 0x8a7a5c); }
    // Down both sides chain link with green cloth, open at the back; posts, a leaf of the gate that stands open, the board with the permit, a cabin.
    for (const e of [1, -1]) { const L = Math.abs(d) * 0.86, m = (L / 2) * s, w = u - 1; D.box(m, 0.95, e * w, L, 2.0, 0.05, 0x3f6b4c, M.BOARDS, 'b'); D.box(m, 2.0, e * w, L, 0.06, 0.08, 0x9aa0a0); p.block([[0, e * w - 0.05], [L * s, e * w - 0.05], [L * s, e * w + 0.05], [0, e * w + 0.05]].map(([x, z]): XZ => [x, z]), -0.2, 2); for (let i = 1; i < 6; i++) D.box((L * i * s) / 6, 0.95, e * (w - 0.06), 0.07, 2.15, 0.07, 0x9aa0a0); }
    D.box(0.62 * s, 0.98, 0.46, 1.2, 1.9, 0.05, G, M.BOARDS, 'b'); D.box(-0.07 * s, 1.35, u * 0.55, 0.04, 0.75, 1.1, 0xe9e6dc); for (const v of [1.55, 1.38, 1.2]) D.box(-0.1 * s, v, u * 0.55, 0.02, 0.06, 0.8, 0x4a4d50); D.box(d * 0.2, 1.1, -u + 0.85, 1.1, 2.2, 1.1, 0x3f7f9c, 0, 'b'); D.box(d * 0.2, 2.25, -u + 0.85, 1.2, 0.12, 1.2, 0xe4e8e8);
    D.box(d * 0.44, 0.04, 0, Math.abs(d) * 0.9, 0.12, u * 2 - 2, 0x8f7f66, 0, 'b');
    // The pit, planks across it and a heap of earth.
    D.box(d * 0.55, 0.06, 0, Math.abs(d) * 0.7, 0.14, u * 1.6, E, 0, 'b'); D.ball(d * 0.75, 0.1, u * 0.3, 2.1, 1.1, 1.6, 8, 0x8c7657); D.box(d * 0.4, 0.3, -u * 0.35, 3.6, 0.45, 0.9, 0xb99a68, M.BOARDS); D.box(d * 0.42, 0.62, -u * 0.35, 3.2, 0.2, 0.7, 0xa98b5c, M.BOARDS);
  }
}
export const kenmore21c = each(
  { a: [-401.3, -69], b: [-401.3, -75.4], y: 5.55, H: 9.2, T: 12.1, n: 2, w: 1.2, slate: 0x4d5359, front: { wall: 0xcdc4b1, door: 0.18 } },
  { a: [-401.8, -122.5], b: [-402.1, -129], y: 5.65, H: 9.6, T: 12.9, n: 3, w: 0.9, h: 1.6, head: 'arch', slate: 0x7a828a, trim: 0xd8cdb2, front: { wall: 0xd8cdb2, door: 0.2, leaf: NAVY, arch: 'all', sill: 'rail' } });
export const kenmore21d = each(
  { a: [-373.8, -93.8], b: [-373.6, -85.1], y: 5.64, H: 9.3, T: 12.4, n: 1, w: 3.4, h: 2, cols: 5, head: 'arch', slate: 0x747a82, front: { wall: 0xd6d0c0, door: 0.15, leaf: 0x33302c } },
  { a: [-374.4, -117.9], b: [-374.2, -109.2], y: 5.56, H: 9.3, T: 12.4, n: 3, w: 1.1, h: 1.6, slate: 0x5f6670, front: { wall: 0xd3c7ae, door: 0.18, frames: true, sill: 'stone' } });
export const fremont20b = each(
  { a: [-70.85, 14.9], b: [-69.95, 25.6], y: 5.67, H: 9, T: 12.1, n: 5, w: 0.85, h: 1.35, slate: 0x5a6068, trim: 0x8d5a48, side: 0x92493b, deep: 9, front: { wall: 0x92493b, code: M.BRICK, trim: LIME, door: 0.5, leaf: 0x33413a, frames: true, up: 5, steps: true } },
  { a: [-66.7, 29.5], b: [-66.6, 36], y: 5.75, H: 9.2, T: 12, n: 2, w: 1.1, h: 1.5, slate: 0x5d636a, front: { wall: 0xcac2b1, door: 0.2 } });
export const fremont19b = each(
  { a: [-60.7, 400.8], b: [-60.7, 406.2], y: 5.27, H: 9.8, T: 13.3, n: 1, w: 1.1, h: 1.7, head: 'arch', slate: 0x5b6470, trim: 0xd9c595, side: 0xb59c74, front: { wall: 0xd6c08e, trim: 0xdcc899, door: 0.24, leaf: 0x7a4a2a, frame: 0x5b3a28, arch: 'all', sill: 'rail' } },
  { a: [-58.3, 406.4], b: [-58.2, 413.4], y: 5.22, H: 9.6, T: 13.4, n: 1, w: 3.2, h: 2.1, cols: 5, head: 'arch', slate: 0x6d727a, front: { wall: 0xc8c0b0, door: 0.18, leaf: 0x5a3b28 } });
export const fremont21b = each({ a: [-70.2, -66.9], b: [-70.4, -60.7], y: 5.86, H: 9.3, T: 12.7, n: 2, w: 1.1, h: 1.7, head: 'arch', slate: 0x757a80, front: { wall: 0xcfc9bb, door: 0.8, wide: true, sill: 'rail' } });
export const dayton19b = each(
  { a: [38.9, 367.9], b: [38.9, 374.1], y: 5.49, H: 9.3, T: 12.5, w: 0.95, slate: 0xa9adb0, code: 0, trim: 0xb7babb, front: { wall: 0xc6b798, trim: 0xcbbd9f, door: 0.16, piers: true } },
  { a: [41.5, 405.6], b: [41.8, 412.2], y: 5.46, H: 9, T: 12, w: 1, h: 1.35, slate: 0xb9bcbc, code: 0, trim: 0xd3cbbc, front: { wall: 0xd3cbba, door: 0.16, piers: true } },
  { a: [15.5, 412.9], b: [15.1, 405.3], y: 5.38, H: 9, T: 11.9, n: 2, w: 1.1, slate: 0x4c5158, trim: 0x6a6e73, front: { wall: 0xc6bfb0, door: 0.84, up: 4, piers: true } });
export const dayton21 = each({ a: [30.2, -75.6], b: [30.3, -69.4], y: 5.98, H: 9, T: 12.1, n: 1, w: 1.7, h: 1.4, cols: 4, slate: 0x4f6284, front: { wall: 0xd6cdb8, door: 0.2, leaf: 0x5a3f2a, frames: true, deep: 2.6 } });
export const fremont21 = each(
  { a: [-74, -73], b: [-73.9, -66.7], y: 5.86, H: 9, T: 12, w: 0.95, h: 1.7, slate: 0xe4e3df, code: M.BRICK, trim: 0xb9babb, side: 0xd9d8d4, lean: 0.4 },
  { a: [-69.9, -97.7], b: [-69.7, -90.7], y: 5.96, H: 9.4, T: 12.9, n: 1, w: 2.2, h: 1.7, cols: 4, slate: 0x4a4d50, code: 0, trim: 0xb9b6b0, front: { wall: 0xc4c1ba, trim: 0xc9c6bf, door: 0.18, piers: true } });
export const kenmore21b = each(
  { a: [-399.5, -60.8], b: [-400.1, -67.3], y: 5.62, H: 9.2, T: 12.4, n: 1, w: 2.6, h: 1.8, cols: 5, head: 'arch', slate: 0x5e6873, front: { wall: 0xd8cbb0, door: 0.78, leaf: 0x5a3a28, wide: true } },
  { a: [-401, -106.7], b: [-401.2, -112.9], y: 5.56, H: 9.2, T: 12.6, n: 1, w: 2.5, h: 1.7, cols: 4, head: 'arch', slate: 0x74797d, code: 0, trim: 0xdad6cb, front: { wall: 0xd9d5ca, trim: 0xdedad0, door: 0.8, leaf: 0x3b2c24, wide: 'low' } });
/** 2112 N Clifton: a white wooden oriel under a steep gable. 2150: the round corner turret at Webster Avenue. */
export function clifton2112(k: Kit) { k.cast = 60; const p = k.wall(-600.2, -34, -600.2, -37, 5.32); oriel(p, 3, { at: 1.5, w: 2.5, d: 0.75, y0: 3.7, y1: 7.3, sills: [4.5], h: 1.9, body: 0xded8c4, trim: 0xe9e5d6, panel: 0xcfc7ae, hat: 'gable', roof: 0x6b4a3e, square: true, pair: true }); }
export function clifton2150(k: Kit) { turret(k, -601.9, -175.8, 5.46, { r: 2.3, n: 12, y0: 4.6, y1: 14.6, sills: [5.7, 8.9, 12], h: 1.9, body: 0xa85540, code: M.BRICK, plain: true, trim: 0xd3c5a6, frame: 0x2b2c2d, to: -Q / 2, span: 1.9, bowl: 0.7, crown: 'cone', top: 3.6, roof: 0x8a4a3c }); }
/** Walls of tan brick with iron gates before the gardens of the row of 1873 on Bissell Street and of 1906; the gates stand open. `[z0, z1, gate]` for every house, from south to north. */
export function gardens(k: Kit) {
  k.cast = 60; const X = -185, T = 0xa88b66, cap = 0xcfc7b4;
  for (const [z0, z1, gate, h] of [[387, 380.7, 385.6, 1.75], [380.6, 374.5, 375.6, 1.8], [374.4, 368.7, 373.2, 1.8], [368.6, 362.8, 364, 1.8], [362.7, 356.9, 361.4, 1.8], [356.8, 350.6, 351.8, 1.8], [421.9, 415.4, 417.2, 1.75]] as const) {
    const y = k.ground(X, (z0 + z1) / 2), p = k.at(X, 0, 0, y), D = p.draw;
    for (const [a, b] of [[z0, gate + 0.55], [gate - 0.55, z1]]) { const l = a - b, m = (a + b) / 2; if (l < 0.15) continue; D.box(0, h / 2 - 0.15, m, 0.3, h + 0.3, l, T, M.BRICK, 'b'); D.box(0, h + 0.05, m, 0.4, 0.1, l + 0.06, cap, M.CONCRETE, 'b'); p.block([[-0.15, a], [-0.15, b], [0.15, b], [0.15, a]], -0.3, h + 0.1); }
    // An open gate, turned into the garden.
    const g = gate - 0.5; for (let i = 0; i <= 6; i++) D.beam([-0.15 - i * 0.15, 0.08, g], [-0.15 - i * 0.15, h - 0.1 - (i % 2) * 0.08, g], 0.03, BLACK); for (const v of [0.2, h - 0.3]) D.beam([-0.15, v, g], [-1.05, v, g], 0.04, BLACK);
  }
}
