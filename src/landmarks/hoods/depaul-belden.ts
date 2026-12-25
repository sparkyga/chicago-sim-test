import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { brick, bush } from './depaul-parts';
import { front, type Panel } from './goldcoast-kit';
import { ironFence } from './parts';

/** West Belden Avenue between Halsted and Fremont, the south side, after the county's photos of 2008 and others of 2017 to 2024. */
const B = M.BRICK, H = M.HEWN, CUT = M.CONCRETE, SH = M.SHINGLE, W = 0xd8d3c6, INK = 0x2a2d30;

/** Four houses of one row, about 2000: French doors with small iron rails, arched sashes under low gables with a stone lozenge. */
export function b803(k: Kit) {
  const br = brick(0x96584a), st = 0xcbc2b0, cu = 0x5a4238;
  for (const [i, [a, b]] of ([[96.68, 88.05], [88.05, 80.12], [80.12, 72.04], [72.04, 63.81]] as const).entries()) {
    const z = (x: number) => -389.57 + ((96.68 - x) / 32.87) * 0.55, f = front(k, [[a, z(a)], [b, z(b)]], 11.2, [[3.5, br, B], [11.2, br, B]]), q = f.panels[0], l = q.l, us = [l * 0.2, l * 0.5, l * 0.8], t = { trim: st, cols: 2, rows: [0.33, 0.66] };
    for (const [j, u] of us.entries()) { if (j === 1) q.door(u, 0.35, 1.25, 2.6, INK, { cols: 2, trim: st, head: 0.2 }); else q.win(u, 0.75, 1.25, 2.2, { ...t, on: j + i === 2 }); q.win(u, 4.5, 1.2, 2.45, { ...t, iron: true, head: 0.24, on: (i + j) % 3 === 1 }).win(u, 8.35, 1.3, 1.5, { ...t, arch: 'round', ring: 0.16, rows: [0.5] }); if (j) q.box(u - l * 0.15, 8.0, 0.1, 0.45, 0.04, st); }
    f.course(0.35, 0.6, 0.06, st).course(3.35, 3.6, 0.08, st).course(7.75, 7.88, 0.05, st); q.box(0.06, 0.4, 0.12, 10.6, 0.1, cu, 0); q.gable(0.05, l - 0.05, 11.2, 13.2, br, B, { trim: st, roof: 0x6b655d, back: 13, over: 0.16 }).box(l / 2, 11.7, 0.42, 0.42, 0.05, st); q.stoop(l / 2, 1.6, 0.35, { color: st, iron: false }); bush(q, 0.3, l * 0.36, 0.8, 1); bush(q, l * 0.64, l - 0.3, 0.8, 1); f.done();
  }
}
export function b815(k: Kit) {
  // Two houses in brown sandstone: bays with round slate caps at the ends, two doors under arches in the middle, a balcony of pierced stone, a mansard.
  const st = 0x7d4c3e, hi = 0x8c5a4a, f = front(k, [[56.12, -387.8], [51.7, -387.98], [51.69, -386.61], [45.14, -386.66]], 8.7, [[8.7, st, H]]), b = f.panels[0], m = f.panels[2], t = { trim: hi, frame: 0x2f2522 };
  const bay = (q: typeof b, u: number) => { q.win(u, 1.7, 1.7, 2.5, { ...t, arch: 'round', ring: 0.26, on: q === b }).win(u, 5.3, 1.75, 2.1, { ...t, cols: 2, head: 0.24 }).win(u, 0.3, 1.5, 0.75, { rows: [] }); };
  bay(b, 2.2); m.oriel(3.55, 6.5, 0, 8.7, 1.2, st, H, (q, i) => { const w = i === 1 ? 1.35 : 0.6; q.win(q.l / 2, 1.7, w, 2.3, { ...t }).win(q.l / 2, 5.3, w, 2.1, { ...t, head: 0.24 }); }, { foot: 0, slant: 0.5, capColor: hi });
  for (const u of [0.95, 2.6]) m.door(u, 1.5, 1.2, 2.5, 0x4a2c22, { arch: 'round', ring: 0.22, trim: hi, on: u < 1 }).win(u, 5.7, 0.8, 1.5, t); m.balcony(0.1, 3.5, 4.75, 0.55, hi, { stone: true, h: 0.7 }); for (const u of [0.15, 1.78, 3.4]) m.column(u, 0.35, 1.5, 4.3, 0.13, hi);
  m.stoop(1.78, 3.2, 1.5, { x: 1, color: 0x9a8a7c, walls: true }); f.course(1.3, 1.5, 0.08, hi).course(4.7, 4.9, 0.08, hi).cornice(8.1, 0.65, 0.3, 0x3c332f, 0.4); m.mansard(-0.02, 6.5, 8.7, 11.7, 1, 0x4c5058, { back: 8, edge: 0x3c332f }).dormer(1.8, 9.2, 0.9, 1.2, { wall: 0x3f4046, top: 'round' }); b.mansard(0, 4.4, 8.7, 11.7, 1.6, 0x4c5058, { back: 8, edge: 0x3c332f });
  for (const [q, u] of [[b, 2.2], [m, 5.02]] as const) { const S = q.go(u, q === b ? -0.6 : 0.2); S.cyl(0, 0, 8.7, 10.5, 1.3, 1.3, 12, 0x5b3a32, H); S.cyl(0, 0, 10.5, 10.75, 1.45, 1.45, 12, 0x3c332f); S.ball(0, 10.7, 0, 1.35, 1.25, 1.35, 12, 0x4c5058, SH); q.win(u, 9.05, 0.01, 0.01, { on_: true, rows: [] }); for (const s of [-0.5, 0.5]) q.go(u + s, (q === b ? -0.6 : 0.2) + 1.2).box(0.02, 9.65, 0, 0.08, 1.2, 0.62, 0x2c3842, M.GLASS); }
  f.done();
}
export function b819(k: Kit) {
  // Red brick, green blue woodwork: a wide window with a round head above, a door under a small dark canopy.
  const gr = 0x5f8a82, f = front(k, [[45.15, -387.88], [37.38, -387.94]], 9.6, [[1.2, 0xb0a593, H], [9.6, brick(0x97483c), B]]), q = f.panels[0], t = { frame: gr, trim: W };
  q.door(1.7, 1.3, 1.35, 2.6, gr, { ...t, head: 0.2, leaves: 2 }).win(1.7, 5.3, 1.0, 2.1, { ...t, head: 0.26 }).win(5.4, 1.75, 2.7, 2.3, { ...t, cols: 3, rows: [0.7], head: 0.3, on: true }).win(5.4, 5.1, 2.5, 2.7, { ...t, arch: 'round', cols: 3, rows: [0.6], ring: 0.24 }).win(5.4, 0.25, 1.8, 0.6, { rows: [] });
  q.box(1.7, 4.15, 2.0, 0.22, 1.0, 0x33403e, 0); f.course(1.1, 1.3, 0.06, W).course(4.75, 4.9, 0.05, W).cornice(8.45, 1.1, 0.42, gr, 0.42); q.stoop(1.7, 1.7, 1.3, { color: 0x7f9a94 }); bush(q, 3.9, 7.3, 1.2, 1); f.done();
}
export function b823(k: Kit) {
  // Orange brick, two floors over a high basement, black iron stairs, a black bracketed cornice.
  const f = front(k, [[34.02, -387.21], [26.55, -386.81]], 10.6, [[10.6, brick(0xab6546), B]]), q = f.panels[0], t = { trim: W, head: 0.24, frame: INK };
  q.grid([3.7, 5.9], [[2.3, 2.3], [6.0, 2.1]], 1.15, { ...t, cols: 2 }).win(1.4, 6.0, 0.95, 2.1, t).door(1.4, 2.0, 1.25, 2.7, INK, t).wins(2.8, 6.8, 2, 0.35, 1.1, 1.0, { trim: W }); f.course(1.8, 1.95, 0.05, W).cornice(9.5, 1.1, 0.46, INK, 0.7); q.stoop(1.4, 1.5, 2.0, { color: 0x33363a }); bush(q, 2.7, 7.1, 1.1, 0.9); f.done();
}
export function b825(k: Kit) {
  // At the corner of Dayton, a new house: red brick with stone bands, a small bronze bay and a round window over the stone doorway.
  const st = 0xcdc3b0, bz = 0x4a3b30, f = front(k, [[25.33, -387.27], [22.13, -387.15], [22.14, -387.76], [17.56, -387.64]], 12, [[1.0, st, CUT], [12, brick(0x98483a), B]]), a = f.panels[0], b = f.panels[2], t = { frame: bz, trim: st };
  a.door(1.55, 1.1, 1.7, 2.6, bz, { ...t, head: 0.4, leaves: 2 }).win(1.55, 9.0, 0.9, 0.9, { ...t, arch: 'round', rows: [], ring: 0.2, sill: false }).oriel(0.6, 2.5, 5.3, 7.4, 0.55, bz, 0, (q, i) => { q.win(q.l / 2, 5.55, q.l * 0.75, 1.55, { frame: bz, sill: false, rows: [] }); void i; }, { foot: 0.5, slant: 0.2 }); a.stoop(1.55, 2.0, 1.1, { color: st });
  b.win(2.3, 1.4, 2.9, 2.3, { ...t, cols: 3, rows: [0.72], head: 0.3, on: true }).wins(1.2, 3.4, 2, 5.05, 1.0, 2.8, { ...t, arch: 'round', rows: [0.55] }).balcony(0.9, 3.7, 5.0, 0.4, st).wins(1.0, 3.6, 2, 9.0, 0.85, 1.35, t);
  f.course(0.95, 1.12, 0.08, st).course(4.3, 4.5, 0.08, st).course(8.3, 8.45, 0.06, st).cornice(10.9, 1.1, 0.4, brick(0x98483a), 0.55); for (const q of [a, b]) for (let i = 0; i < 3; i++) q.box(q.l * (0.2 + 0.3 * i), 10.35, 0.28, 0.28, 0.05, st); bush(b, 0.2, 4.4, 0.9, 1); f.done();
}
export function b835(k: Kit) {
  // Flats of the 1940s, orange brick: three-part sashes, a white stone arch round a yellow door at the left.
  const f = front(k, [[-2.07, -391.92], [-17.15, -391.58]], 10.9, [[10.9, brick(0xa86a4a), B]]), q = f.panels[0], fr = 0xa9aaa2, t = { frame: fr, trim: W };
  q.grid([1.8], [[1.3, 1.6], [4.6, 1.6], [7.9, 1.6]], 2.3, { ...t, cols: 3, rows: [] }).grid([4.6], [[5.5, 1.35], [8.4, 1.3]], 0.95, t).grid([7.1, 9.6, 13.1], [[1.3, 1.5], [4.6, 1.5], [7.9, 1.5]], 1.55, { ...t, cols: 2, rows: [] }).door(4.6, 0.3, 1.5, 2.9, 0xb98a3a, { arch: 'round', ring: 0.34, trim: 0xe0dcd0, leaves: 2 });
  f.course(10.65, 10.9, 0.06, W); q.stoop(4.6, 1.7, 0.3, { color: W, iron: false }); f.done();
}
/** 839 and 841: golden sandstone, mirrored neither way: each a door under an arch at the left, a bay at the right, a stone dormer in the slate. */
export function b839(k: Kit) {
  const st = 0xb59a62, hi = 0xc0a66e, sl = 0x4c525c;
  for (const [i, [a, b]] of ([[[-17.03, -386.71], [-22.46, -386.59]], [[-22.46, -386.59], [-27.41, -386.49]]] as [XZ, XZ][]).entries()) {
    const f = front(k, [a, b], 8.3, [[8.3, st, H]]), q = f.panels[0], l = q.l, t = { trim: hi, frame: INK };
    q.door(1.05, 1.5, 1.35, 2.75, 0x7c3a24, { arch: 'round', ring: 0.3, trim: hi }).win(1.05, 5.6, 0.75, 1.7, { ...t, head: 0.2 }).balcony(0.1, 2.0, 4.7, 0.55, hi, { stone: true, h: 0.55 });
    q.oriel(2.1, l - 0.1, 0, 8.1, 0.8, st, H, (w, j) => { const c = j === 1; w.win(w.l / 2, 1.75, c ? w.l * 0.84 : 0.42, 2.4, { ...t, rows: c ? [0.78] : [0.5], head: 0.26, on: c && i === 0 }).win(w.l / 2, 5.35, c ? w.l * 0.8 : 0.42, 2.2, { ...t, rows: c ? [] : [0.5], head: 0.24 }); if (c) w.win(w.l / 2, 0.35, 1.0, 0.75, { rows: [] }); }, { foot: 0, slant: 0.42, capColor: hi });
    q.stoop(1.05, 1.5, 1.5, { x: 0.8, color: hi }); f.cornice(7.7, 0.6, 0.35, INK, 0.3); q.mansard(0, l, 8.3, 11.7, 1.2, sl, { back: 8, edge: 0x2c3036 }); q.box((2.1 + l) / 2, 8.15, l - 2.3, 0.45, 0.75, INK, 0);
    { const m = (2.1 + l) / 2 - 0.05, S = q.go(m, 0.1); S.box(-0.7, 9.0, 0, 1.7, 1.9, 2.2, st, H, 'k'); q.gable(m - 1.1, m + 1.1, 9.95, 11.4, st, H, { trim: hi, roof: sl, back: 2, over: 0.28, tip: true }); const p = q.go(m, 0.27); p.box(0, 9.15, 0, 0.06, 1.2, 0.95, 0x2c3842, M.GLASS); p.disc(0.031, 9.75, 0, 0.47, 12, 0x2c3842, M.GLASS); for (const s of [-1, 1]) p.box(0.02, 9.1, s * 0.75, 0.1, 1.3, 0.2, hi, CUT); }
    bush(q, 2.4, l - 0.3, 1.5, 0.6); f.done();
  }
}
export function b857(k: Kit) {
  // Pale pink stone with bays and a round corner of white panels in a pattern of lozenges, a wide arched doorway.
  const st = 0xb5a493, wh = 0xddd9cd, f = front(k, [[-71.9, -387.47], [-72.81, -387.45], [-72.81, -388.06], [-75.09, -387.93], [-75.09, -387.47], [-79.82, -387.35], [-79.97, -387.66], [-82.25, -387.99], [-83.18, -387.07], [-83.5, -385.55]], 13.4, [[13.4, st, H]]), m = f.panels[4], t = { trim: 0xc8bba9, frame: INK };
  f.panels.forEach((q, i) => {
    const bay = i >= 1 && i <= 3, turret = i >= 5; if (!bay && !turret) return; q.paint([1.7, st, H], [12.9, wh, CUT], [13.4, 0x8f9391, 0]); const w = i === 2 ? 1.5 : i === 6 ? 1.6 : i > 6 ? q.l * 0.72 : 0; if (!w) return;
    for (const y of [2.0, 5.6, 9.2]) q.win(q.l / 2, y, w, 2.05, { frame: INK, sill: false, on: y === 5.6 && i === 6 }); q.win(q.l / 2, 0.35, w * 0.8, 0.8, { rows: [] });
    for (const y of [4.45, 8.05, 11.65]) for (let j = 0; j < 3; j++) { const S = q.go(q.l * (0.2 + 0.3 * j)); S.beam([0.02, y, -0.28], [0.02, y + 0.75, 0.28], 0.035, 0xc3bfb2); S.beam([0.02, y, 0.28], [0.02, y + 0.75, -0.28], 0.035, 0xc3bfb2); }
  });
  for (const [a, b] of [[1, 4], [5, 9]]) { for (const y of [4.2, 5.35, 7.8, 8.95, 11.4]) f.course(y, y + 0.14, 0.08, wh, a, b); f.course(12.75, 13.05, 0.22, wh, a, b); }
  m.door(2.1, 0.9, 2.3, 3.0, INK, { arch: 'round', ring: 0.5, trim: 0xc8bba9, leaves: 2 }); m.grid([2.1], [[5.7, 2.0], [9.3, 2.0]], 1.2, { ...t, head: 0.26 }).win(4.0, 2.2, 0.6, 1.5, t).stoop(2.1, 2.4, 0.9, { color: 0xc8bba9 }); f.course(1.5, 1.7, 0.08, 0xc8bba9).course(13.1, 13.4, 0.14, 0xc8bba9, 4, 5); f.done();
}

export function b843(k: Kit) {
  // Cream grey stone, 1888: one wide round arch before an orange door, a high stair, a dark cornice under a parapet.
  const st = 0xc3b8a2, hi = 0xcfc5b0, f = front(k, [[-29.85, -385.13], [-33.2, -385.31], [-33.2, -386.22], [-37.25, -386.34]], 8.8, [[8.8, st, H]]), [m, , b] = f.panels, t = { trim: hi, frame: INK };
  m.win(1.7, 1.65, 2.3, 2.75, { arch: 'round', ring: 0.45, trim: hi, frame: 0x5a5247, glass: 0x1c1a18, rows: [], sill: false }).wins(0.75, 2.65, 2, 5.6, 0.7, 1.4, t).stoop(1.7, 1.9, 1.6, { color: 0xb9b4a6 }); { const S = m.go(1.7, 0.05); S.box(0, 2.75, 0, 0.06, 2.2, 0.95, 0xa8622c, M.BOARDS); S.box(0.04, 3.2, 0, 0.04, 0.8, 0.6, 0x2c3842, M.GLASS); }
  b.win(2.0, 1.7, 2.3, 2.5, { ...t, rows: [0.76], head: 0.26, on: true }).win(2.0, 5.3, 2.0, 2.1, { ...t, rows: [], head: 0.24 }).win(2.0, 0.35, 1.6, 0.8, { rows: [] }); m.box(1.7, 5.05, 2.7, 0.22, 0.5, hi); f.course(1.35, 1.52, 0.08, hi).course(4.75, 4.95, 0.1, hi).cornice(7.7, 0.45, 0.4, 0x33382f, 0).course(8.6, 8.8, 0.1, hi); f.done();
}
export function b845(k: Kit) {
  // Brownstone, 1890s: a porch of clustered columns with a balustrade, twin arches above it, a gable, at the right a round tower under a slate cone.
  const st = 0x7e4d40, hi = 0x8c5a4b, sl = 0x4c5058, f = front(k, [[-37.25, -386.34], [-40.97, -386.44], [-40.98, -385.22], [-42.65, -385.23]], 8.9, [[8.9, st, H]]), [b, , m] = f.panels, t = { trim: hi, frame: 0x2f2522 };
  b.door(1.86, 1.4, 1.6, 2.7, 0x3a2620, { leaves: 2 }).wins(0.65, 3.05, 2, 5.4, 0.85, 1.95, { ...t, arch: 'round', ring: 0.18 }); for (const u of [0.25, 0.62, 3.1, 3.47]) b.column(u, 0.95, 1.4, 4.35, 0.12, hi); b.balcony(0.05, 3.67, 4.75, 1.15, hi, { stone: true, h: 0.65 }); b.stoop(1.86, 1.9, 1.4, { x: 1.15, color: hi, walls: true });
  b.gable(0.02, 3.7, 8.9, 12, st, H, { trim: hi, roof: sl, back: 7, tip: true }); for (const u of [0.85, 1.86, 2.87]) b.win(u, 8.55, 0.7, 1.35, { ...t, on_: true, rows: [0.6] }); for (const y of [1.7, 5.35]) m.win(0.85, y, 0.95, 2.2, { ...t, head: 0.2 }); m.mansard(0, 1.67, 8.9, 11.6, 1, sl, { back: 7 });
  { const p = k.at(-43.9, -384.5, Math.PI / 2, 0), S = p.draw, r = 1.75, y0 = p.under(0, 0); S.cyl(0, 0, y0 - 0.3, y0 + 11, r, r, 16, st, H); for (const y of [1.3, 4.75, 8.3, 10.8]) S.cyl(0, 0, y0 + y, y0 + y + 0.2, r + 0.07, r + 0.07, 16, hi, CUT); S.cyl(0, 0, y0 + 11, y0 + 11.3, r + 0.3, r + 0.3, 16, 0x3b4a44); S.cyl(0, 0, y0 + 11.3, y0 + 13.9, r + 0.3, 0.04, 16, sl, SH); S.ball(0, y0 + 14, 0, 0.1, 0.35, 0.1, 6, 0x3b4a44);
    for (const a of [-0.75, 0, 0.75]) for (const [y, h] of [[1.7, 2.3], [5.3, 2.2], [8.65, 1.9]]) { const S2 = p.frame(Math.cos(a) * (r + 0.02), y0, -Math.sin(a) * (r + 0.02), a).draw; S2.box(0, y + h / 2, 0, 0.06, h + 0.1, 0.95, 0x2f2522); S2.box(0.02, y + h / 2, 0, 0.06, h, 0.82, 0x2c3842, M.GLASS); S2.box(0.05, y + h * 0.52, 0, 0.04, 0.07, 0.85, 0x2f2522); S2.box(0.05, y - 0.1, 0, 0.14, 0.16, 1.1, hi, CUT); } p.frame(); p.block(Array.from({ length: 8 }, (_, i): XZ => [Math.cos(i * 0.785) * r, Math.sin(i * 0.785) * r]), y0 - 0.3, y0 + 11.3); }
  f.course(1.25, 1.42, 0.08, hi).course(4.95, 5.1, 0.06, hi).course(8.1, 8.3, 0.1, hi); f.done();
}
export function b851(k: Kit) {
  // A villa of red brick, grey green woodwork: a veranda with a gable, a frieze of round shields, a hipped roof with one wide dormer.
  const gr = 0x7e8f88, wh = 0xe0ded4, br = brick(0xab4636), sl = 0x6a5f58, f = front(k, [[-48.6, -385.27], [-58.66, -385.05]], 8.3, [[1.1, 0x8e8476, H], [8.3, br, B]]), q = f.panels[0], t = { frame: wh, trim: 0x8a5a4a };
  q.win(2.5, 1.55, 2.5, 2.6, { ...t, arch: 'seg', cols: 3, rows: [0.62], ring: 0.18, on: true }).win(2.5, 5.0, 2.4, 1.95, { ...t, cols: 3, rows: [0.55] }).win(7.3, 5.0, 1.35, 1.95, { ...t, cols: 1 }).door(6.0, 1.2, 1.7, 2.5, 0x7a3428, { leaves: 2 }).win(8.6, 1.7, 1.1, 1.9, t);
  // The veranda: floor, posts, spindles, a roof of standing seams and a gable over the stair.
  { const S = q.go(7.0), d = 1.9, w = 5.6; S.box(d / 2, 0.6, 0, d, 1.2, w, 0x8c958f, 0, 'b'); for (const z of [-2.65, -0.35, 2.1, 2.65]) { S.cyl(d - 0.15, z, 1.2, 3.75, 0.09, 0.09, 8, gr); S.ball(d - 0.15, 2.2, z, 0.13, 0.25, 0.13, 8, gr); } S.box(d - 0.12, 3.62, 0, 0.12, 0.42, w, gr); for (const [a, b] of [[-2.65, -0.35]]) { S.box(d - 0.15, 2.0, (a + b) / 2, 0.08, 0.09, b - a, gr); for (let i = 1; i < 9; i++) S.box(d - 0.15, 1.62, a + ((b - a) * i) / 9, 0.05, 0.75, 0.08, gr); }
    S.quad([d + 0.2, 3.85, w / 2 + 0.2], [d + 0.2, 3.85, -w / 2 - 0.2], [0, 4.55, -w / 2 - 0.2], [0, 4.55, w / 2 + 0.2], 0x9fb3a8, 0, true); S.tri([d + 0.15, 3.8, 2.6], [d + 0.15, 3.8, -0.6], [d + 0.15, 5.1, 1.0], gr, SH); for (const s of [1, -1]) { const e = [d + 0.3, 3.75, 1.0 + s * 1.75], c = [d + 0.3, 5.2, 1.0]; S.quad(e, c, [0, 5.2, 1.0], [0, 3.75, 1.0 + s * 1.75], 0x8fa398, 0, true); S.beam(e, c, 0.12, gr); }
    q.f.p.frame(); const W3 = (u: number, x: number): [number, number, number] => { const [a, b] = q.spot(u, x), v = q.f.p.world(a, 1.2, b); return [v[0], v[1], v[2]]; }; q.f.p.floors.quad(W3(4.2, 0), W3(4.2, d), W3(9.8, d), W3(9.8, 0), 0.2, 6); }
  { const p = k.wall(...at(q, 6.0 - 1, 1.9), ...at(q, 6.0 + 1, 1.9)), S = p.draw; const n = 7; for (let i = 0; i < n; i++) S.box(0.14 + i * 0.28, (1.2 - (i * 1.2) / n) / 2 - 0.1, 0, 0.28, 1.2 - (i * 1.2) / n + 0.1, 1.9, 0xa9aea8, 0, 'b'); const [A, B1, D] = p.world(0, 1.2, 0), [E, F, G1] = p.world(n * 0.28, 0, 0); p.floors.ramp(A, B1, D, E, F, G1, 1.9, 0.3, 6, n); for (const s of [1, -1]) S.beam([0, 2.1, s * 0.95], [n * 0.28, 0.95, s * 0.95], 0.07, gr); }
  f.course(1.05, 1.2, 0.06, 0xa39a8a).course(4.7, 4.85, 0.04, 0x8a5a4a).cornice(7.15, 1.15, 0.55, gr, 0.62); for (let i = 0; i < 9; i++) { const S = q.go(0.6 + i * 1.1); S.tube([[0.14, 7.68, 0], [0.24, 7.68, 0]], [0.2, 0.2], 8, 0xa5b5ac); }
  { const p = k.at(-53.6, -379.2, 0, 0), S = p.draw, y0 = p.under(0, 5), y = y0 + 8.3, a = 5.5, b = 6.4, h = 3.2, P = (x: number, Y: number, z: number) => [x, Y, z]; for (const [u, v, c, d] of [[P(-a, y, b), P(a, y, b), P(1.2, y + h, 1.8), P(-1.2, y + h, 1.8)], [P(a, y, -b), P(-a, y, -b), P(-1.2, y + h, -1.8), P(1.2, y + h, -1.8)], [P(a, y, b), P(a, y, -b), P(1.2, y + h, -1.8), P(1.2, y + h, 1.8)], [P(-a, y, -b), P(-a, y, b), P(-1.2, y + h, 1.8), P(-1.2, y + h, -1.8)], [P(-1.2, y + h, 1.8), P(1.2, y + h, 1.8), P(1.2, y + h, -1.8), P(-1.2, y + h, -1.8)]] as number[][][]) S.quad(u, v, c, d, sl, SH, true); p.slopes([-a, 0], [a, 0], b, y, y + h * 0.8); S.box(4.6, y + 2.4, 2, 0.8, 4.8, 0.8, 0x8e4434, B, 'b'); }
  q.oriel(3.5, 6.4, 8.35, 10.3, 0.6, gr, 0, (w, i) => { if (i === 1) w.wins(0.1, w.l - 0.1, 2, 8.6, 0.8, 1.35, { frame: wh, sill: false }); else w.win(w.l / 2, 8.6, 0.35, 1.35, { frame: wh, sill: false }); }, { foot: 0.5, slant: 0.4, capColor: 0x93a39b }); q.go(4.95).box(-1.6, 9.4, 0, 3.4, 1.9, 2.5, sl, SH, 'b'); q.gable(3.4, 6.5, 10.35, 11.3, gr, SH, { trim: gr, roof: sl, back: 3.4, over: 0.5 }); bush(q, 0.2, 3.8, 1.6, 1.2); f.done();
}
const at = (q: Panel, u: number, x: number): XZ => { const [a, b] = q.spot(u, x), [X, , Z] = q.f.p.world(a, 0, b); return [X, Z]; };
export function b855(k: Kit) {
  // The east part of the same stone building as 857: a white slanted bay, a side door and small windows.
  const st = 0xb5a493, wh = 0xddd9cd, f = front(k, [[-65.65, -387.4], [-66.41, -387.4], [-66.56, -388.16], [-68.69, -388.03], [-68.85, -387.57], [-71.9, -387.47]], 13.4, [[13.4, st, H]]), b = f.panels[2], m = f.panels[4], t = { trim: 0xc8bba9, frame: INK };
  for (const q of f.panels.slice(1, 4)) { q.paint([1.7, st, H], [12.9, wh, CUT], [13.4, 0x8f9391, 0]); const w = q === b ? 1.45 : q.l * 0.55; for (const y of [2, 5.6, 9.2]) q.win(q.l / 2, y, w, 2.05, { frame: INK, sill: false, on: q === b && y === 2 }); } b.win(b.l / 2, 0.35, 1.2, 0.8, { rows: [] });
  for (const y of [5.7, 9.3]) m.win(1.0, y, 0.6, 1.7, t).win(2.3, y, 0.6, 1.7, t); m.win(2.3, 2.1, 0.6, 1.7, t).door(1.0, 0.9, 1.1, 2.5, INK, { head: 0.3, trim: 0xc8bba9 }).stoop(1.0, 1.4, 0.9, { color: 0xc8bba9 }); for (const y of [4.2, 5.35, 7.8, 8.95, 11.4]) f.course(y, y + 0.14, 0.08, wh, 1, 4); f.course(12.75, 13.05, 0.22, wh, 1, 4).course(1.5, 1.7, 0.08, 0xc8bba9).course(13.1, 13.4, 0.14, 0xc8bba9, 4, 5); f.done();
}

/** Iron fences along the sidewalk, open before every door. */
export function beldenFence(k: Kit) {
  const at = (z: number, ...xs: number[]) => xs.map((x): XZ => [x, z]);
  ironFence(k, [[97.2, -393.4], [64, -393]], { h: 1.2, gap: 1.5, gates: at(-393.2, 92.36, 84.1, 76.1, 67.9) }); ironFence(k, [[56.2, -392.6], [17.6, -392.1]], { h: 1.2, gap: 1.6, gates: at(-392.4, 49.9, 43.4, 32.6, 23.8) });
  ironFence(k, [[-17.1, -391.5], [-42.6, -391.3]], { h: 0.8, gap: 1.6, gates: at(-391.4, -18.1, -23.5, -31.2, -39.5) }); ironFence(k, [[-48.8, -391.3], [-83.4, -391.2]], { h: 1.1, gap: 1.8, gates: at(-391.3, -53.6, -70.4, -77.2) });
}
