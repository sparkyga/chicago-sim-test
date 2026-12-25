import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { brick, bush } from './depaul-parts';
import { front } from './goldcoast-kit';
import { ironFence } from './parts';

/** North Seminary Avenue from Webster to Belden, one house after the other after photos of 2008, 2022 and 2026. */
const B = M.BRICK, H = M.HEWN, CUT = M.CONCRETE, SH = M.SHINGLE, W = 0xd8d3c6, INK = 0x2a2d30;

export function s2216(k: Kit) {
  // Orange brick, white lintels, brown double doors, a grey wooden cornice.
  const f = front(k, [[-506.44, -249.47], [-506.53, -256.49]], 7.7, [[7.7, brick(0xb8643e), B]]), q = f.panels[0], t = { trim: W, head: 0.28 };
  q.win(1.95, 1.25, 1.85, 2.35, { ...t, cols: 2 }).win(1.95, 4.7, 1.85, 1.95, { ...t, cols: 2, on: true }).win(5.3, 4.7, 0.95, 1.95, t).door(5.3, 0.85, 1.55, 2.7, 0x5a3320, { ...t, leaves: 2 });
  f.course(0.7, 0.85, 0.05, W).cornice(6.85, 0.95, 0.45, 0x4d565a, 0.9); q.stoop(5.3, 1.8, 0.85, { color: 0xb5ae9f }); bush(q, 0.2, 4.1, 3.2, 1.25); f.done();
}
export function s2218(k: Kit) {
  // Pale stone, rebuilt: one big square window, small ones above, a strip of glass blocks, a round-columned porch.
  const st = 0xbab7ad, f = front(k, [[-507.12, -259.39], [-507.18, -270.51]], 10.4, [[10.4, st, H]]), q = f.panels[0];
  q.win(0.95, 1.1, 1.0, 7.4, { cols: 2, rows: [0.14, 0.28, 0.42, 0.56, 0.7, 0.84], glass: 0x8c9c98, sill: false }).win(3.7, 1.5, 2.5, 2.4, { cols: 2, rows: [0.74], frame: 0x4a3326 }).grid([3.2, 6.1, 8.9], [[5.4, 1.75]], 0.92, { frame: 0x4a3326 }).win(6.1, 8.3, 0.8, 1.2, { frame: 0x4a3326 });
  q.door(9.2, 1.1, 1.5, 2.6, 0x8d9ba0).portico(9.2, 2.7, 1.3, 1.1, 3.9, st, { top: 'rail' }).stoop(9.2, 2.2, 1.1, { color: st }); bush(q, 4.6, 7.4, 1, 1.9, 0x3f6238); f.course(4.55, 4.7, 0.06, 0xc9c6bc).course(10.1, 10.4, 0.1, 0xc9c6bc); f.done();
}
export function s2224(k: Kit) {
  // Brown sandstone: two round arches, a loggia with columns on the third floor under a pyramid of slate.
  const st = 0xa38a67, hi = 0xb7a07a, f = front(k, [[-505.49, -272.63], [-505.46, -275.22], [-506.53, -275.23], [-506.65, -279.35]], 11, [[11, st, H]]), [b, , m] = f.panels;
  b.win(1.3, 0.2, 1.5, 0.7, { rows: [] }).win(1.3, 1.7, 1.8, 2.5, { arch: 'round', ring: 0.34, trim: hi, frame: 0xe6e2d6, cols: 2 }).win(1.3, 5.2, 1.75, 2.0, { frame: 0xe6e2d6, cols: 2, rows: [0.66], trim: hi, on: true }).win(1.3, 8.35, 2.0, 1.75, { cols: 2, rows: [], trim: hi });
  for (const u of [0.22, 2.36]) b.column(u, 0.06, 8.35, 10.1, 0.13, hi);
  m.door(1.5, 1.6, 1.55, 2.7, INK, { arch: 'round', ring: 0.4, trim: hi }).win(1.5, 5.2, 1.0, 2.0, { trim: hi, head: 0.2 }).win(1.5, 8.35, 1.0, 1.8, { trim: hi, head: 0.2 }).stoop(1.5, 1.5, 1.6, { color: hi, walls: true });
  f.course(4.6, 4.85, 0.1, hi).course(7.75, 7.95, 0.08, hi).cornice(10.45, 0.55, 0.22, hi); f.cone(0, 2, 11, 13.6, 0x4a4a4c, { over: 0.25 }); bush(b, 0.3, 2.3, 0.9, 0.5); f.done();
}
export function s2226(k: Kit) {
  // Grey limestone, two floors: a slanted bay with a small gable, a porch with a balcony on round columns.
  const st = 0xb2a996, hi = 0xc0b8a5, f = front(k, [[-506.65, -279.5], [-506.04, -280.26], [-506.02, -282.24], [-506.77, -283.01], [-506.86, -287.01]], 8.3, [[1.3, st, H], [8.3, st, CUT]]), [a, b, c, m] = f.panels;
  for (const q of [a, b, c]) { const w = q === b ? 1.35 : 0.66; q.win(q.l / 2, 0.25, w, 0.65, { rows: [] }).win(q.l / 2, 1.75, w, 2.3, { trim: hi, on: q === b }).win(q.l / 2, 5.0, w, 2.05, { trim: hi }).box(q.l / 2, 7.3, q.l * 0.6, 0.28, 0.05, hi); }
  m.door(1.85, 1.4, 1.35, 2.55, 0x5c2b22).win(1.85, 5.05, 1.05, 2.0, { trim: hi, ring: 0.14 }).portico(1.85, 3.2, 1.5, 1.4, 4.0, st, { top: 'rail', r: 0.17 }).stoop(1.85, 1.9, 1.4, { x: 1.5, color: st, walls: true, iron: false });
  f.course(1.25, 1.4, 0.08, hi).course(4.35, 4.55, 0.1, hi).cornice(7.65, 0.65, 0.3, hi, 0.4); b.gable(0.05, b.l - 0.05, 8.3, 9.5, st, CUT, { trim: hi, back: 0.9, tip: true }); bush(b, -0.6, 2.4, 0.9, 0.8, 0x3f6238); bush(m, 3.1, 3.9, 1.2, 2.2, 0x55683f); f.done();
}
export function s2234(k: Kit) {
  // Tan brick on a stone basement: a wide round arch, oxblood woodwork, a cornice with square rosettes and a pointed roof on the bay.
  const br = brick(0xa07448), st = 0xc4b9a2, ox = 0x6c2c2e, f = front(k, [[-508.29, -302.83], [-508.29, -303.6], [-506.61, -303.58], [-506.74, -306.79], [-508.26, -306.8], [-508.24, -309.54]], 8.6, [[1.35, st, H], [8.6, br, B]]), b = f.panels[2], m = f.panels[4];
  b.win(1.6, 0.25, 1.9, 0.8, { frame: ox, cols: 2, rows: [] }).win(1.6, 1.7, 2.15, 2.45, { arch: 'round', ring: 0.34, trim: st, frame: ox, cols: 3, on: true }).win(1.6, 5.0, 1.95, 2.0, { frame: ox, cols: 2, rows: [0.62], trim: st });
  m.door(1.4, 1.35, 1.2, 2.5, 0x8c5532, { frame: ox }).win(1.35, 5.0, 0.95, 2.15, { arch: 'round', ring: 0.3, trim: st, frame: ox }).portico(1.4, 2.2, 1.35, 1.35, 3.8, ox, { r: 0.07, roof: 0x7b7976 }).stoop(1.4, 1.5, 1.35, { x: 1.35, color: 0xb9ae98 });
  f.course(4.45, 4.62, 0.06, st).course(6.15, 6.35, 0.03, st).course(7.05, 7.2, 0.05, st).cornice(7.45, 1.15, 0.4, ox, 0.42); f.cone(1, 4, 8.6, 10.9, 0x504f52, { over: 0.35 }); b.gable(0.4, 2.8, 8.6, 9.7, 0xa8918a, SH, { trim: ox, back: 1.1 }); bush(b, 0.1, 3.1, 1.3, 0.45); f.done();
}

export function s2215(k: Kit) {
  // Worn red brick, three windows wide, black doors and iron steps at the right, a grey bracketed cornice.
  const f = front(k, [[-478.42, -245.44], [-478.17, -239.2]], 8.6, [[8.6, brick(0xa35542), B]]), q = f.panels[0], t = { trim: W, head: 0.22 };
  q.grid([1.15, 2.75], [[1.5, 2.25], [4.95, 2.1]], 0.95, t).win(5.0, 4.95, 0.95, 2.1, t).door(5.0, 1.2, 1.55, 2.55, INK, { ...t, leaves: 2 }).win(1.95, 0.2, 2.2, 0.6, { frame: W, cols: 3, rows: [], trim: W });
  f.cornice(7.6, 1.0, 0.45, 0x43494b, 0.75); q.stoop(5.0, 2.0, 1.2, { color: 0x35383a }); f.done();
}
export function s2217(k: Kit) {
  // Orange red brick with stone bands, flat arches over wide windows, bottle green woodwork and a cornice with a small gable.
  const gr = 0x2c4038, f = front(k, [[-478.2, -253.83], [-477.95, -247.57]], 9, [[1, 0xc3bba9, H], [9, brick(0xaa4c34), B]]), q = f.panels[0], o = { arch: 'seg' as const, cols: 3, rows: [0.7], frame: gr, trim: W };
  q.door(1.3, 1.1, 1.35, 2.85, gr, { head: 0.3, trim: W, frame: gr }).win(1.3, 5.0, 0.95, 2.0, { head: 0.26, trim: W, frame: gr }).win(4.3, 1.55, 2.4, 2.4, { ...o, on: true }).win(4.3, 4.95, 2.2, 2.15, o).win(4.3, 0.2, 1.6, 0.55, { rows: [] });
  f.course(1, 1.14, 0.06, W).course(3.6, 3.8, 0.03, W).course(6.75, 6.95, 0.03, W).cornice(7.85, 1.1, 0.42, gr, 0.38); q.gable(0.4, 2.2, 8.95, 10.3, 0x3c5349, SH, { trim: gr, back: 1 }).stoop(1.3, 1.5, 1.1, { color: 0xc3bba9 }); f.done();
}
export function s2219(k: Kit) {
  // Pale rough stone, 1888: a square bay with two arched windows, one over the other, a black cornice in two heights.
  const st = 0xc2b9a4, hi = 0xccc4b0, f = front(k, [[-478.15, -260.99], [-478.17, -258.25], [-479.69, -258.26], [-479.58, -253.99]], 12, [[12, st, H]]), [m, s, b] = f.panels, t = { trim: hi, frame: INK };
  b.win(2.1, 0.3, 1.8, 0.8, { rows: [] }).win(2.1, 1.75, 2.3, 2.4, { ...t, arch: 'round', cols: 3, rows: [0.55], ring: 0.2, on: true }).win(2.1, 5.2, 2.2, 2.2, { ...t, arch: 'round', cols: 3, rows: [0.55], ring: 0.2 }).win(2.1, 8.5, 2.1, 1.9, { ...t, cols: 3, rows: [0.68] }); for (const y of [1.8, 5.3, 8.5]) s.win(0.75, y, 0.6, 2, t);
  m.door(1.35, 1.4, 1.2, 2.6, INK, { on: true }).win(1.35, 5.2, 0.85, 2.0, { ...t, arch: 'round', ring: 0.18 }).win(1.35, 8.4, 0.8, 1.9, t).stoop(1.35, 1.6, 1.4, { x: 1.1, color: hi }); f.course(1.3, 1.48, 0.08, hi).course(4.75, 4.9, 0.05, hi).course(8, 8.12, 0.05, hi).cornice(10.6, 0.8, 0.4, INK, 0.4, 0, 1).cornice(11.1, 0.95, 0.42, INK, 0.4, 1, 3); f.done();
}
export function s2223(k: Kit) {
  // Orange red brick, white lintels, a dark doorway with a low wooden pediment.
  const f = front(k, [[-478.64, -275.47], [-478.69, -269.07]], 8.5, [[0.95, 0xc3bba9, H], [8.5, brick(0xb25a40), B]]), q = f.panels[0], t = { trim: W, head: 0.26 }, dk = 0x3a3d3f;
  q.grid([3.45, 5.3], [[1.45, 2.3]], 0.9, t).grid([1.4, 3.45, 5.3], [[4.9, 2.05]], 0.9, t).door(1.4, 1.05, 1.5, 2.6, dk, { frame: dk, on: true }).win(4.4, 0.2, 1.5, 0.5, { rows: [] });
  q.box(1.4, 3.68, 2.3, 0.2, 0.22, dk, 0).gable(0.28, 2.52, 3.9, 4.4, dk, 0, { trim: dk, back: 0.02, over: 0.2, roof: dk }); for (const u of [0.45, 2.35]) q.box(u, 1.05, 0.2, 2.65, 0.12, dk, 0);
  f.course(0.92, 1.05, 0.06, W).cornice(7.45, 1.0, 0.42, 0x3b4042, 0.55); q.stoop(1.4, 1.6, 1.05, { color: 0xc3bba9 }); f.done();
}
export function s2225(k: Kit) {
  // Smooth grey limestone, three floors, a slanted bay with garlands, a small stone doorway.
  const st = 0xbbb3a2, hi = 0xc8c1b1, f = front(k, [[-478.74, -282.03], [-478.9, -281.26], [-479.36, -281.12], [-479.37, -279.44], [-478.46, -278.82], [-478.64, -275.77]], 11.7, [[1.35, st, H], [11.7, st, CUT]]), b = f.panels[2], c = f.panels[3], m = f.panels[4];
  for (const y of [1.65, 5.2, 8.6]) { b.win(b.l / 2, y, 1.25, 2.25, { rows: [0.5], trim: hi, on: y === 5.2 }); c.win(c.l / 2, y, 0.58, 2.25, { trim: hi }); if (y > 2) { b.box(b.l / 2, y - 0.72, 1.2, 0.36, 0.05, hi); m.win(1.6, y + 0.1, 1.4, 1.95, { cols: 2, rows: [0.62], trim: hi }); } }
  b.win(b.l / 2, 0.25, 1.2, 0.75, { rows: [] }); m.door(1.6, 1.4, 1.35, 2.5, INK, { leaves: 2 }).portico(1.6, 2.2, 0.55, 1.4, 3.95, hi, { top: 'flat', r: 0.12 }).stoop(1.6, 1.7, 1.4, { color: st, walls: true });
  f.course(1.3, 1.45, 0.08, hi).course(4.75, 4.9, 0.06, hi).course(8.15, 8.3, 0.06, hi).cornice(10.95, 0.75, 0.3, hi, 0.4); f.done();
}
export function s2233(k: Kit) {
  // Brown red brick, red double doors in a white arch, white windows and a white cornice with a pediment.
  const wh = 0xe0dccf, f = front(k, [[-479.47, -304.89], [-479.52, -298.33]], 8.9, [[1.15, 0xb9b0a0, H], [8.9, brick(0x944a3c), B]]), q = f.panels[0], o = { arch: 'seg' as const, cols: 3, rows: [0.72], frame: wh, trim: W };
  q.door(1.6, 1.2, 1.65, 2.95, 0x9a2b30, { arch: 'round', leaves: 2, frame: wh, ring: 0.14, trim: wh, fan: true }).win(1.6, 4.95, 0.95, 2.25, { arch: 'round', frame: wh, trim: W }).win(4.7, 1.55, 2.1, 2.45, { ...o, on: true }).win(4.7, 4.95, 2.05, 2.25, o).win(4.7, 0.25, 1.7, 0.6, { rows: [] });
  f.course(1.1, 1.25, 0.06, W).course(4.65, 4.85, 0.05, W).cornice(8.05, 0.85, 0.36, wh, 0.42); for (const u of [0.35, 2.9]) q.box(u, 7.45, 0.3, 0.35, 0.1, 0x7c4036, B); q.gable(3.3, 6.3, 8.9, 10, wh, 0, { trim: wh, back: 1.2, over: 0.4 }).stoop(1.6, 1.9, 1.2, { color: 0xb9b0a0 }); f.done();
}
export function s2237(k: Kit) {
  // Red brick with a big gable over a shingled bay, an arched window in toothed stone, a porch and stairs of black wood.
  const br = brick(0x9c4636), f = front(k, [[-480.12, -319.37], [-480.02, -313.13]], 8.3, [[8.3, br, B]]), q = f.panels[0];
  q.door(1.5, 1.75, 1.2, 2.35, INK, { on: true }).win(1.4, 5.2, 0.9, 1.9, { head: 0.2, trim: INK }).win(4.5, 1.95, 1.95, 2.35, { arch: 'seg', cols: 2, rows: [0.72], ring: 0.2, trim: W, on: true }).wins(3.45, 5.55, 2, 0.3, 0.85, 0.95, { trim: W });
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) q.box(4.5 + s * (1.24 + (i % 2) * 0.09), 1.95 + i * 0.36, 0.22 + (i % 2) * 0.18, 0.34, 0.06, W); q.box(4.5, 1.5, 3.3, 0.24, 0.07, W);
  q.oriel(3.0, 6.05, 4.85, 7.7, 0.4, brick(0x944234), SH, (w, i) => { if (i === 1) w.win(w.l / 2, 5.25, 1.7, 1.85, { cols: 2, rows: [0.5], frame: INK, trim: INK, ring: 0.1 }); }, { foot: 0.25, slant: 0.05, capColor: INK });
  q.gable(2.55, 6.24, 7.7, 10.6, brick(0x944234), SH, { trim: INK, back: 6, over: 0.62, roof: 0x4a4b4e }); f.cornice(7.5, 0.8, 0.26, INK, 0.3);
  q.portico(1.5, 2.6, 1.5, 1.75, 4.0, INK, { r: 0.08, roof: 0x4a4b4e }).stoop(1.5, 1.6, 1.75, { x: 1.5, color: 0x33363a }); f.done();
}
export function s2243(k: Kit) {
  // Rough pale stone, 1891: a deep porch on short columns, a bay with a green metal edge, a parapet with a round shell.
  const st = 0xbcb09b, hi = 0xc9bfab, cu = 0x6d7d72, f = front(k, [[-481.22, -334.16], [-481.25, -331.12], [-482.01, -330.82], [-482.18, -327.77], [-481.43, -327.46]], 11.3, [[11.3, st, H]]), [m, c, b, d] = f.panels;
  m.win(1.5, 5.3, 1.15, 1.75, { head: 0.24, trim: hi }).win(1.5, 8.45, 1.1, 1.95, { arch: 'round', ring: 0.24, trim: hi }).door(1.5, 1.5, 1.9, 2.4, INK, { arch: 'round', ring: 0.36, trim: hi, leaves: 1 }).portico(1.55, 2.9, 1.15, 1.5, 3.8, st, { top: 'rail', r: 0.16 }).stoop(1.55, 1.6, 1.5, { x: 1.15, color: st, walls: true });
  for (const y of [1.75, 5.2, 8.45]) { b.wins(0.05, b.l - 0.05, 2, y, 0.95, 2.1, { trim: hi, head: 0.2 }); for (const q of [c, d]) q.win(q.l / 2, y, 0.42, 2.1, { trim: hi }); } b.wins(0.2, b.l - 0.2, 2, 0.3, 0.8, 0.65, { rows: [] });
  f.course(4.75, 4.95, 0.1, hi).course(7.85, 8.05, 0.12, hi); f.cornice(10.75, 0.5, 0.3, cu, 0, 1, 4).cornice(10.8, 0.5, 0.2, hi, 0, 0, 1); m.box(m.l / 2, 11.2, m.l, 0.9, 0.05, hi, CUT, -0.3);
  { const S = b.go(b.l / 2, -0.1); S.cyl(0, 0, 11.2, 11.34, 0.75, 0.75, 10, hi, CUT); S.ball(0, 11.34, 0, 0.16, 0.72, 0.72, 10, hi, CUT); } f.done();
}

export function s2214(k: Kit) {
  // Red brick with a plain gable to the street, twin windows with green sashes, a white doorway.
  const gr = 0x33463c, f = front(k, [[-505.28, -240.93], [-505.37, -248.4]], 6.7, [[6.7, brick(0xa65a42), B]]), q = f.panels[0], t = { trim: W, head: 0.26, frame: gr, cols: 2 };
  q.grid([2.2, 5.3], [[3.95, 1.85]], 1.35, t).win(2.0, 0.85, 1.5, 2.0, { ...t, cols: 3 }).door(5.4, 0.35, 1.15, 2.35, 0xd9d6cc, { ...t, cols: 1, head: 0.34 }); q.gable(0, 7.47, 6.7, 9.5, brick(0xa65a42), B, { trim: 0xb6b2a6, roof: 0x77746c, back: 9, over: 0.3 }).win(3.74, 7.05, 0.75, 1.25, { ...t, cols: 1, on_: true });
  bush(q, 0.4, 4.3, 1.1, 0.8); q.stoop(5.4, 1.5, 0.35, { color: W, iron: false }); f.done();
}
export function s2230(k: Kit) {
  // Smooth pale limestone, rebuilt: a wide arch of black iron and glass, four windows in a row, a balustrade before the top floor.
  const st = 0xcfc5b2, hi = 0xdad1bf, f = front(k, [[-506.86, -287.01], [-506.99, -294.29]], 8.2, [[8.2, st, CUT]]), q = f.panels[0];
  q.win(3.64, 0.5, 2.3, 2.9, { arch: 'round', cols: 4, rows: [0.4], frame: INK, ring: 0.24, trim: hi, sill: false }).win(1.25, 1.9, 0.85, 0.85, { cols: 2, rows: [], ring: 0.1, trim: hi }).win(6.05, 1.9, 0.85, 0.85, { cols: 2, rows: [], ring: 0.1, trim: hi });
  q.wins(0.55, 6.75, 4, 5.0, 1.05, 1.6, { cols: 2, rows: [0.5], trim: hi, on: false }); for (const y of [0.9, 1.6, 2.3, 3.0]) f.course(y, y + 0.03, 0.012, 0xb5ab98); f.course(4.55, 4.75, 0.08, hi).cornice(7.2, 0.45, 0.35, hi); q.balcony(0.1, 7.18, 8.25, 0.1, hi, { stone: true, h: 0.6 });
  bush(q, 0.2, 2.2, 1.6, 1.9, 0x4d6b38); bush(q, 5.0, 7.0, 1.4, 2.4, 0x3f6238); f.done();
}
export function s2232(k: Kit) {
  // Dark red brick, three floors: a square bay with a wide arched window below and bands of stone.
  const br = brick(0x99463a), f = front(k, [[-508.2, -295.06], [-508.35, -295.67], [-506.52, -295.81], [-506.65, -299.17], [-508.17, -299.18], [-508.3, -302.07]], 11.9, [[1.2, 0xb0a593, H], [11.9, br, B]]), b = f.panels[2], m = f.panels[4], t = { trim: W, head: 0.24 };
  b.win(1.68, 0.25, 1.8, 0.7, { rows: [] }).win(1.68, 1.65, 2.35, 2.5, { arch: 'round', ring: 0.24, trim: 0xb0a593, cols: 2, on: true }); for (const y of [5.2, 8.6]) { b.wins(0.35, 3.0, 2, y, 1.05, 2.05, t); m.win(1.45, y, 0.95, 2.05, t); }
  m.door(1.45, 1.25, 1.3, 2.7, 0x5a3626, { arch: 'seg', ring: 0.16, trim: W }).stoop(1.45, 1.6, 1.25, { x: 1.4, color: 0xb0a593 }); for (const y of [4.6, 5.0, 8.0]) f.course(y, y + 0.16, 0.06, W); f.cornice(10.95, 0.95, 0.36, 0x7c3a32, 0.45); f.done();
}
export function s2236(k: Kit) {
  // Orange red brick: a tall bay of white panels over a brick foot, a high stair to a red wooden porch at the right.
  const wh = 0xdfdfd9, br = brick(0xac5640), f = front(k, [[-508.54, -310.61], [-507.77, -311.82], [-506.7, -311.81], [-506.84, -313.64], [-508.66, -314.26], [-508.64, -317.16]], 9.6, [[9.6, br, B]]), m = f.panels[4];
  f.panels.slice(1, 4).forEach((q, i) => { q.paint([2.0, br, B], [8.9, wh, 0], [9.6, br, B]); const w = q.l * (i === 1 ? 0.74 : 0.6); q.win(q.l / 2, 0.45, w, 1.2, { trim: W }).win(q.l / 2, 2.75, w, 2.0, { frame: wh, sill: false, on: i === 1 }).win(q.l / 2, 5.9, w, 2.0, { frame: wh, sill: false }); q.box(q.l / 2, 5.0, q.l * 0.8, 0.55, 0.04, 0xc6c7c2, 0); });
  m.door(1.45, 2.0, 1.15, 2.6, 0x7a4a2c, { on: true }).win(1.45, 5.9, 1.05, 2.0, { frame: wh, head: 0.24, trim: W }).portico(1.45, 2.1, 1.2, 2.0, 4.75, 0x9a5141, { top: 'flat', r: 0.09 }).stoop(1.45, 1.5, 2.0, { x: 1.2, color: 0xb9ae98 });
  f.course(1.85, 2.05, 0.1, wh, 1, 4).course(5.55, 5.7, 0.05, W, 4, 5).course(8.75, 8.95, 0.12, wh, 1, 4).course(9.3, 9.6, 0.08, W); f.done();
}
export function s2242(k: Kit) {
  // Grey stone in even blocks, red door under a black iron roof.
  const st = 0xa8a191, hi = 0xbab3a3, f = front(k, [[-508.41, -325.55], [-508.67, -332.4]], 11.4, [[11.4, st, H]]), q = f.panels[0], t = { trim: hi, head: 0.24 };
  q.grid([1.25, 3.0, 5.3], [[5.2, 2.0], [8.5, 1.9]], 1.0, t).win(2.1, 1.6, 2.2, 2.2, { ...t, cols: 2, on: true }).door(5.3, 1.1, 1.2, 2.5, 0x9a2f30, t).win(2.1, 0.25, 1.6, 0.6, { rows: [] });
  q.portico(5.3, 1.9, 1.1, 1.1, 3.75, INK, { top: 'flat', r: 0.05 }).stoop(5.3, 1.6, 1.1, { x: 1.1, color: hi }); f.course(4.5, 4.7, 0.08, hi).course(7.85, 8.05, 0.06, hi).cornice(10.7, 0.7, 0.3, hi, 0.5); f.done();
}
export function s2244(k: Kit) {
  // Rough pale stone, 1893: a slanted bay under a slate cone, a deep black cornice, a brown door with a small window beside it.
  const st = 0xb9af9c, hi = 0xc8bfac, f = front(k, [[-508.2, -333.47], [-507.28, -334.68], [-507.57, -336.51], [-508.17, -337.12], [-508.79, -337.13], [-509.22, -340.33]], 8.9, [[8.9, st, H]]), m = f.panels[4];
  f.panels.slice(0, 3).forEach((q, i) => { const w = [0.8, 1.4, 0.5][i]; q.win(q.l / 2, 0.3, w, 0.65, { rows: [] }).win(q.l / 2, 1.6, w, 2.4, { rows: [0.7], trim: hi, head: 0.2, on: i === 1 }).win(q.l / 2, 5.1, w, 2.2, { rows: [0.68], trim: hi, head: 0.2 }); });
  m.door(1.0, 1.25, 1.1, 2.5, 0x6b3f28, { trim: hi, head: 0.24 }).win(2.45, 2.2, 0.65, 1.2, { trim: hi }).win(1.5, 5.1, 0.95, 2.1, { trim: hi, head: 0.24 }).stoop(1.0, 1.7, 1.25, { color: hi });
  f.course(4.55, 4.75, 0.1, hi).cornice(7.85, 1.05, 0.4, 0x33363a, 0.35); f.cone(0, 4, 8.9, 12, 0x6a6c70, { over: 0.35 }); bush(m, -1.4, 0.0, 1.6, 1.1); f.done();
}
export function s2246(k: Kit) {
  // Orange red brick, 1891: a wide low arch below, three sashes above it, a rounded gable with a round window.
  const br = brick(0xad5338), f = front(k, [[-509.36, -341.71], [-509.61, -347.65]], 8.4, [[0.95, 0xb0a593, H], [8.4, br, B]]), q = f.panels[0], l = q.l;
  q.win(2.15, 1.4, 2.2, 2.5, { arch: 'seg', cols: 3, rows: [0.68], frame: 0xd9d6cc, ring: 0.2, trim: W, on: true }).win(2.15, 4.95, 2.2, 2.2, { cols: 3, rows: [0.62], head: 0.24, trim: W }).win(4.95, 4.95, 0.8, 2.1, { head: 0.24, trim: W }).door(4.95, 1.0, 1.1, 2.7, 0x4a5a52, { head: 0.26, trim: W }).win(2.15, 0.2, 1.5, 0.5, { rows: [] });
  q.gable(0.15, 4.2, 8.4, 11.2, br, B, { trim: W, roof: 0x5c5f64, back: 7, over: 0.2, tip: true }).win(2.17, 8.6, 1.5, 1.5, { arch: 'round', cols: 2, ring: 0.2, trim: W, frame: 0xd9d6cc, on_: true }).mansard(4.2, l, 8.4, 10.7, 0.7, 0x5c5f64, { back: 6, edge: W }).dormer(5.05, 8.8, 0.7, 1.1, { wall: 0xc8c4ba, top: 'flat', x: -0.2, back: 1.2 });
  f.course(4.3, 4.45, 0.05, W).course(7.6, 7.8, 0.08, W).cornice(7.95, 0.45, 0.2, 0x8e4634, 0.35); q.stoop(4.95, 1.5, 1.0, { color: 0xb0a593 }); bush(q, 0.2, 3.9, 1.3, 0.75); f.done();
}
export function s2241(k: Kit) {
  // Buff brick over a ground floor of limestone, white sashes, a red door at the left. Windows two and two.
  const br = 0xb4946f, st = 0xcfc7b6, f = front(k, [[-480.82, -326.84], [-481.02, -320.75]], 11.8, [[4.4, st, CUT], [11.8, br, B]]), q = f.panels[0], t = { frame: 0xdedbd2, trim: st };
  for (const y of [5.4, 8.6]) q.win(1.4, y, 0.9, 1.9, t).wins(3.0, 5.6, 2, y, 1.05, 1.9, t); q.win(4.2, 1.6, 2.1, 1.35, { ...t, rows: [] }).win(4.2, 3.15, 2.1, 0.6, { ...t, rows: [], sill: false }).win(4.2, 0.25, 1.9, 0.6, { ...t, cols: 2, rows: [] }).door(1.4, 1.0, 1.1, 2.4, 0x9c3034, { frame: 0xdedbd2 });
  f.course(4.3, 4.55, 0.1, st).course(7.75, 7.9, 0.04, st).course(11.1, 11.25, 0.05, st).course(11.55, 11.8, 0.1, st); q.stoop(1.4, 1.5, 1.0, { color: 0xb9b0a0 }); f.done();
}

export function s2238(k: Kit) {
  // Orange yellow brick, 1886: wide arched windows with white frames, a white porch with a small pediment.
  const wh = 0xdedbd0, f = front(k, [[-507.87, -318.37], [-508.42, -324.94]], 8, [[0.75, 0x8a4a3a, B], [8, brick(0xb27048), B]]), q = f.panels[0], t = { arch: 'seg' as const, frame: wh, trim: W };
  q.win(2.2, 1.3, 2.2, 2.5, { ...t, cols: 3, on: true }).win(2.2, 4.75, 2.1, 2.15, { ...t, cols: 3 }).win(5.1, 4.75, 0.95, 2.1, t).door(5.1, 0.8, 1.5, 2.45, wh, { leaves: 2, frame: wh }).win(2.2, 0.12, 1.6, 0.5, { rows: [] }).portico(5.1, 2.1, 1.2, 0.8, 3.35, wh, { r: 0.07, roof: 0x9a9c9b }).stoop(5.1, 1.9, 0.8, { x: 1.2, color: 0xb9b6ac, iron: false });
  f.course(0.7, 0.88, 0.08, W).cornice(7.1, 0.9, 0.4, 0xc4c1b4, 0.5); bush(q, 0.2, 3.9, 1.6, 0.4, 0x3d5c33); f.done();
}
export function s2221(k: Kit) {
  // Orange red brick, 1891: flat arches over wide windows, slate blue woodwork, a doorway with side lights.
  const gr = 0x4b545e, f = front(k, [[-478.7, -268], [-478.6, -262.06]], 8.4, [[1, 0xc3bba9, H], [8.4, brick(0xb2553a), B]]), q = f.panels[0], t = { arch: 'seg' as const, cols: 3, rows: [0.72], frame: gr, trim: W };
  q.door(1.4, 1.05, 1.5, 2.95, gr, { arch: 'seg', frame: gr, on: true }).win(1.4, 4.85, 0.85, 2.1, { arch: 'seg', frame: gr, trim: W }).win(4.15, 1.5, 2.2, 2.4, { ...t, on: true }).win(4.15, 4.85, 2.2, 2.15, t).win(4.15, 0.2, 1.5, 0.55, { rows: [] }).box(1.4, 4.45, 0.8, 0.22, 0.04, 0x8e4330).box(3.6, 4.45, 0.9, 0.22, 0.04, 0x8e4330).box(4.75, 4.45, 0.9, 0.22, 0.04, 0x8e4330);
  f.course(0.98, 1.12, 0.06, W).cornice(7.4, 1, 0.42, gr, 0.3); q.stoop(1.4, 1.5, 1.05, { color: 0xc3bba9 }); f.done();
}
/** 2229 and 2231: smooth tan stone, 1893, one the mirror of the other, their arched doors side by side, a peak on the right bay. */
export function s2229(k: Kit) {
  const st = 0xb9ae99, hi = 0xc6bca8, n = front(k, [[-479.23, -296.66], [-480, -295.6], [-479.86, -293.92], [-478.95, -293.46], [-478.89, -290.04]], 11.6, [[1.3, st, H], [11.6, st, CUT]]), s = front(k, [[-478.89, -290.04], [-478.85, -287.36], [-479.61, -287.36], [-479.63, -284.47], [-478.57, -284.3]], 11.6, [[1.3, st, H], [11.6, st, CUT]]), t = { trim: hi, frame: INK };
  for (const [f, m, bay, u] of [[n, n.panels[3], n.panels[1], 2.35], [s, s.panels[0], s.panels[2], 1.25]] as const) {
    m.door(u, 1.45, 1.35, 2.7, INK, { arch: 'round', ring: 0.36, trim: hi, leaves: 2 }); for (const y of [5.4, 8.75]) m.win(u, y, 1.5, 1.8, { ...t, cols: 2, rows: [0.62] }); const w = bay.l * 0.62;
    for (const y of [1.65, 5.2, 8.6]) bay.win(bay.l / 2, y, w, 2.15, { ...t, on: y < 2 && f === n }); bay.win(bay.l / 2, 0.3, w, 0.75, { rows: [] }); for (const y of [4.6, 8.0]) bay.box(bay.l / 2, y, bay.l * 0.7, 0.32, 0.05, hi);
    f.course(1.25, 1.42, 0.08, hi).course(4.35, 4.5, 0.06, hi).course(7.75, 7.9, 0.06, hi).cornice(10.9, 0.7, 0.3, hi, 0.4); m.stoop(u, 1.8, 1.45, { color: st, walls: true });
  }
  for (const y of [1.65, 5.2, 8.6]) n.panels[0].win(n.panels[0].l / 2, y, 0.6, 2.15, t); s.panels[2].gable(0.35, 2.54, 11.6, 13.4, st, CUT, { trim: hi, back: 1, tip: true }); n.done(); s.done();
}
export function s2235(k: Kit) {
  // Orange red brick, 1891: bands of rough stone, a deep green black cornice on brackets, black door at the left.
  const cu = 0x2f3f3a, f = front(k, [[-480.03, -311.91], [-479.77, -305.35]], 8.5, [[0.95, 0xc3bba9, H], [8.5, brick(0xb0573c), B]]), q = f.panels[0], t = { trim: W, frame: INK };
  q.door(1.4, 1.05, 1.5, 2.7, INK, { frame: INK }).grid([3.6, 5.4], [[1.4, 2.35], [4.75, 2.1]], 0.95, t).win(1.4, 4.75, 0.95, 2.1, t).win(4.5, 0.2, 1.5, 0.5, { rows: [] }); q.box(2.45, 0.95, 0.35, 6.3, 0.08, brick(0xa85338), B);
  f.course(0.92, 1.06, 0.07, W).course(3.78, 4.06, 0.05, W).course(4.5, 4.62, 0.04, W).course(6.88, 7.12, 0.05, W).cornice(7.35, 1.15, 0.6, cu, 0.62); q.stoop(1.4, 1.6, 1.05, { color: 0xc3bba9 }); f.done();
}
export function s2245(k: Kit) {
  // At the alley, 1891: tan brown brick and rough stone, one great round window, a pyramid of slate on the bay, a black wooden porch.
  const st = 0xbfb29b, br = brick(0x9e7a5e), f = front(k, [[-480.09, -341.63], [-480.1, -341.02], [-481.78, -341.03], [-481.81, -336.91], [-480.28, -336.9], [-480.31, -334.15]], 8.7, [[1.6, st, H], [8.7, br, B]]), b = f.panels[2], m = f.panels[4], t = { trim: st, frame: INK };
  b.win(2.06, 0.35, 1.7, 0.75, { rows: [] }).win(2.06, 1.95, 2.5, 2.35, { arch: 'round', ring: 0.55, trim: st, frame: INK, cols: 3, rows: [0.5], on: true }).wins(0.75, 3.37, 2, 5.15, 1.0, 1.95, t); b.box(2.06, 7.3, 2.9, 0.5, 0.05, st, H); m.win(1.35, 5.2, 0.95, 1.8, t).door(1.35, 1.6, 1.15, 2.4, INK, { arch: 'seg' }).win(2.4, 2.2, 0.4, 1.4, t);
  m.portico(1.3, 2.4, 1.4, 1.6, 3.9, INK, { r: 0.07, roof: 0x4d4f53 }).stoop(1.3, 1.5, 1.6, { x: 1.4, color: st }); f.course(1.55, 1.75, 0.09, st).course(4.9, 5.1, 0.06, st).course(7.15, 7.3, 0.06, st).cornice(7.95, 0.75, 0.38, INK, 0.3); f.cone(1, 4, 8.7, 11.9, 0x54575d, { over: 0.35 }); f.done();
}

/** Iron fences on the line of the sidewalk, with an opening before every door. */
export function seminaryFence(k: Kit) {
  const gate = (z: number, x: number): XZ => [x, z];
  ironFence(k, [[-502.05, -240.8], [-502.95, -275], [-503.55, -300], [-504.05, -335], [-504.2, -347.6]], { h: 1.15, gap: 1.5, gates: [gate(-246.3, -502.2), gate(-254.8, -502.4), gate(-268.6, -502.8), gate(-276.75, -503), gate(-284.85, -503.2), gate(-290.7, -503.4), gate(-300.6, -503.6), gate(-308.2, -503.7), gate(-315.7, -503.8), gate(-323.5, -503.9), gate(-330.9, -504), gate(-338.1, -504.1), gate(-346.7, -504.2)] });
  ironFence(k, [[-482.35, -239.4], [-483.75, -280], [-484.65, -300], [-484.8, -340.8]], { h: 1.15, gap: 1.5, gates: [gate(-240.45, -482.4), gate(-252.5, -482.8), gate(-259.6, -483), gate(-266.8, -483.3), gate(-274.05, -483.5), gate(-277.2, -483.6), gate(-287, -484), gate(-293.5, -484.3), gate(-303.3, -484.7), gate(-310.6, -484.7), gate(-317.9, -484.7), gate(-325.5, -484.7), gate(-332.6, -484.8), gate(-336.2, -484.8)] });
}
