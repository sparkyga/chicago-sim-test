import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { brick, bush } from './depaul-parts';
import { front } from './goldcoast-kit';
import { ironFence } from './parts';

/** West Fullerton Avenue between Halsted and the L, the north side, after the county's photos of 2008. */
const B = M.BRICK, H = M.HEWN, CUT = M.CONCRETE, SH = M.SHINGLE, W = 0xd8d3c6, INK = 0x2a2d30, WH = 0xdedbd1;

export function f828(k: Kit) {
  // Flats of 1929 in tan brick over a floor of terra cotta: white sashes in pairs between narrow ones, an arched passage, urns on the ledge.
  const br = 0x9d7c58, st = 0xc6ab8a, f = front(k, [[-3.55, -613.92], [11.29, -614.32]], 11.9, [[3.3, st, CUT], [11.9, br, B]]), q = f.panels[0], t = { trim: st, frame: WH };
  for (const y of [4.1, 6.75, 9.3]) { for (const u of [2.1, 6.5, 12.6]) q.win(u, y, u < 3 ? 2.0 : 1.7, 1.65, { ...t, cols: 2, on: y === 6.75 && u < 3 }); for (const u of [4.3, 9.3]) q.win(u, y + 0.2, 0.7, 1.3, t); }
  q.wins(1.0, 6.4, 2, 1.0, 1.8, 1.35, { trim: st, frame: 0x55595a, iron: true }).win(12.7, 1.0, 1.6, 1.35, { trim: st, frame: 0x55595a, iron: true }).door(9.3, 0.15, 1.9, 2.7, 0x3a2c24, { arch: 'seg', ring: 0.26, trim: 0xd4bc9c, leaves: 2 });
  for (const u of [7.6, 11.0]) { const S = q.go(u, 0.15); S.cyl(0, 0, 3.55, 3.9, 0.12, 0.26, 8, st, CUT); S.ball(0, 4.0, 0, 0.24, 0.2, 0.24, 8, st, CUT); } f.course(3.2, 3.5, 0.16, 0xd4bc9c).course(11.6, 11.9, 0.08, st); q.box(6.5, 11.9, 2.2, 0.5, 0.2, br, B, -0.2).box(6.5, 11.3, 0.5, 0.5, 0.05, st); f.done();
}
export function f836(k: Kit) {
  // 2006: five floors of red brick over limestone, wide arches over the outer windows, a round window in the middle, black sashes.
  const br = brick(0x9a5444), st = 0xd0c8b6, f = front(k, [[-33.95, -617.27], [-20.41, -618.2]], 17, [[4.2, st, CUT], [17, br, B]]), q = f.panels[0], t = { trim: st, frame: INK, rows: [0.5] };
  for (const s of [-1, 1]) { const u = 6.8 + s * 4.4; q.wins(u - 1.7, u + 1.7, 2, 0.5, 1.4, 2.7, { ...t, cols: 2, sill: false }).win(u, 5.1, 2.7, 1.9, { ...t, cols: 3 }).win(u, 8.0, 2.7, 1.9, { ...t, cols: 3, on: s > 0 }).win(u, 10.7, 2.7, 2.4, { ...t, arch: 'round', cols: 3, ring: 0.26, rows: [0.55] }); }
  q.wins(5.0, 8.6, 3, 5.1, 0.9, 1.9, t).wins(5.0, 8.6, 3, 8.0, 0.9, 1.9, t).wins(5.0, 8.6, 3, 10.9, 0.9, 1.7, t).wins(0.6, 13.0, 8, 14.3, 0.95, 1.6, t).win(6.8, 2.7, 1.1, 1.1, { arch: 'round', ring: 0.24, trim: 0xe0d9c8, rows: [], sill: false }).door(6.0, 0.2, 1.0, 2.2, INK).door(7.6, 0.2, 1.0, 2.2, INK);
  f.course(1.6, 1.64, 0.015, 0xb5ad9c).course(2.9, 2.94, 0.015, 0xb5ad9c).course(4.1, 4.4, 0.14, st).course(7.3, 7.42, 0.05, st).course(13.45, 13.75, 0.16, st).course(16.7, 17, 0.14, st); q.balcony(0.3, 13.2, 17, 0.08, st, { h: 0.9 }); bush(q, 0.4, 5.0, 1.2, 0.8, 0x3d5c33); bush(q, 8.6, 13, 1.2, 0.8, 0x3d5c33); f.done();
}
export function f842(k: Kit) {
  // Brown red brick with a slanted bay, light bands, an iron rail over the black porch.
  const br = brick(0x8a4a3c), st = 0xc0b09a, f = front(k, [[-40.79, -619], [-34.39, -619.1]], 12.6, [[1.4, 0x9a8f80, H], [12.6, br, B]]), q = f.panels[0], t = { trim: st, frame: INK };
  q.oriel(2.9, 6.3, 0, 12.2, 0.85, br, B, (w, i) => { for (const [y, h] of [[1.8, 2.2], [5.4, 2.1], [8.8, 2.0]]) w.win(w.l / 2, y, i === 1 ? 1.2 : 0.62, h, { ...t, head: 0.22, on: i === 1 && y === 5.4 }); }, { foot: 0, slant: 0.7, capColor: st });
  q.door(1.4, 1.4, 1.15, 2.5, INK, { head: 0.2, trim: st, on: true }).win(1.4, 5.4, 0.95, 2.1, { ...t, head: 0.22 }).win(1.4, 8.8, 0.95, 2.0, { ...t, head: 0.22 }).portico(1.4, 2.2, 1.0, 1.4, 4.1, INK, { top: 'rail', r: 0.08 }).stoop(1.4, 1.5, 1.4, { x: 1.0, color: 0x8e6a5c }); f.course(4.7, 4.86, 0.05, st).course(8.1, 8.26, 0.05, st).cornice(11.7, 0.9, 0.4, 0x4a3a32, 0.45); f.done();
}
export function f844(k: Kit) {
  // The same height in dark brick with light bands; a white bay on the two upper floors with arched sashes, a white porch and stair.
  const br = brick(0x72443a), st = 0xc9bda8, f = front(k, [[-47.97, -617.54], [-41.11, -617.78]], 12, [[12, br, B]]), q = f.panels[0], t = { trim: st, frame: INK };
  q.oriel(3.2, 6.3, 4.6, 11.2, 0.8, WH, 0, (w, i) => { const u = i === 1 ? 1.2 : 0.6; w.win(w.l / 2, 5.4, u, 2.1, { frame: 0x3a3c3e, sill: false, on: i === 1 }).win(w.l / 2, 8.6, u, 2.1, { frame: 0x3a3c3e, sill: false, arch: 'round' }).box(w.l / 2, 7.8, w.l * 0.8, 0.45, 0.04, 0xc3c2ba, 0); }, { foot: 0.35, slant: 0.6, capColor: WH });
  q.win(4.7, 1.7, 2.6, 2.2, { ...t, cols: 3, rows: [0.72], head: 0.26 }).win(4.7, 0.25, 2.0, 0.9, { ...t, cols: 2, rows: [] }).door(1.4, 1.5, 1.5, 2.4, 0x7f8f86, { leaves: 2 }).win(1.4, 5.3, 0.95, 2.0, { ...t, frame: WH, head: 0.24 }).win(1.4, 8.6, 0.95, 2.1, { ...t, frame: WH, arch: 'round', ring: 0.2 });
  q.portico(1.45, 2.6, 1.4, 1.5, 4.05, WH, { top: 'flat', r: 0.08 }).stoop(1.45, 1.7, 1.5, { x: 1.4, color: 0xc9c7bd }); for (const y of [1.3, 2.5, 4.3, 7.4]) f.course(y, y + 0.16, 0.04, st); f.cornice(11.1, 0.9, 0.45, INK, 0.5); f.done();
}
export function f846(k: Kit) {
  // Red brick, tall sashes with stone lintels, a pointed black hood over the door at the left, ivy up the corner.
  const br = brick(0x97503f), st = 0xb59a86, f = front(k, [[-56.45, -623.25], [-48.68, -623.48]], 13.2, [[1.6, 0x9a8f80, H], [13.2, br, B]]), q = f.panels[0], t = { trim: st, frame: INK, head: 0.26 };
  for (const [y, h] of [[2.1, 2.4], [5.7, 2.3], [9.2, 2.1]]) { q.wins(3.4, 7.4, 2, y, 1.05, h, { ...t, on: y > 8 }); if (y > 3) q.win(1.7, y, 1.05, h, t); } q.door(1.7, 1.6, 1.3, 2.6, INK, { on: true }).wins(3.4, 7.4, 2, 0.35, 1.0, 0.8, { rows: [], trim: st }).stoop(1.7, 1.8, 1.6, { color: 0x9c6a5a, walls: true });
  { const S = q.go(1.7), y = 4.35; for (const s of [1, -1]) S.quad([1.5, y, s * 1.15], [1.5, y + 1.15, 0], [0, y + 1.15, 0], [0, y, s * 1.15], 0x25292b, M.FABRIC, true); S.tri([1.48, y, 1.1], [1.48, y, -1.1], [1.48, y + 1.1, 0], 0x25292b, M.FABRIC); }
  { const S = q.go(0.25, 0.06); S.quad([0.02, 0, 0.3], [0.02, 0, -0.55], [0.02, 9.6, 0.05], [0.02, 9.6, 0.3], 0x42643a, M.IVY); } f.course(1.5, 1.7, 0.07, st).cornice(12.2, 1, 0.42, 0x5a3f36, 0.5); f.done();
}
export function f850(k: Kit) {
  // A wooden house of 1891, cream boards, gable to the street, a long green stair to a porch with white arches.
  const cr = 0xd9cfae, f = front(k, [[-67.2, -622.26], [-60.03, -622.5]], 6.6, [[2.0, 0x9d9686, CUT], [6.6, cr, M.BOARDS]]), q = f.panels[0], t = { trim: WH, frame: 0x4e5a50, ring: 0.12 };
  q.win(4.7, 2.7, 1.0, 2.2, t).win(6.1, 2.7, 1.0, 2.2, t).door(1.5, 2.2, 1.2, 2.5, WH, { on: true }); q.gable(-0.15, 7.32, 6.6, 10.2, cr, M.BOARDS, { trim: WH, roof: 0x6b655d, back: 9, over: 0.4 }).win(2.95, 7.4, 0.8, 1.6, { ...t, on_: true }).win(4.2, 7.4, 0.8, 1.6, { ...t, on_: true });
  { const S = q.go(3.6), D = 1.9, w = 7.0; S.box(D / 2, 1.1, 0, D, 2.2, w, 0x8e8a7c, 0, 'b'); S.box(D / 2, 2.14, 0, D + 0.1, 0.12, w + 0.1, 0x5c6e60, 0, 'b'); for (const z of [3.4, 1.3, -1.0, -3.4]) S.cyl(D - 0.15, z, 2.2, 4.85, 0.1, 0.1, 8, WH); S.box(D - 0.1, 5.0, 0, 0.2, 0.5, w, WH, 0, 'b'); S.quad([D + 0.25, 5.2, w / 2 + 0.2], [D + 0.25, 5.2, -w / 2 - 0.2], [0, 5.9, -w / 2 - 0.2], [0, 5.9, w / 2 + 0.2], 0x6b655d, SH, true);
    for (const [a, b] of [[1.3, -1.0], [-1.0, -3.4]]) { S.box(D - 0.15, 3.1, (a + b) / 2, 0.08, 0.08, a - b, WH); for (let i = 1; i < 9; i++) S.box(D - 0.15, 2.66, a - ((a - b) * i) / 9, 0.05, 0.85, 0.06, WH); }
    const W3 = (u: number, x: number): [number, number, number] => { const [X, Z] = q.spot(u, x), v = f.p.world(X, 2.2, Z); return [v[0], v[1], v[2]]; }; f.p.floors.quad(W3(0.1, 0), W3(0.1, D), W3(7.1, D), W3(7.1, 0), 0.2, 6); const [c0, c1] = q.spot(3.6, D / 2); f.p.block([[c0 - D / 2 + 0.05, c1 - 3.45], [c0 + D / 2 - 0.05, c1 - 3.45], [c0 + D / 2 - 0.05, c1 + 3.45], [c0 - D / 2 + 0.05, c1 + 3.45]], -0.3, 2.1); }
  { const S = q.go(1.35), n = 12, r = 0.27; for (let i = 0; i < n; i++) S.box(1.9 + (i + 0.5) * r, (2.2 - (i * 2.2) / n) / 2, 0, r, 2.2 - (i * 2.2) / n, 1.6, 0x4d6353, 0, 'b'); for (const s of [1, -1]) S.beam([1.8, 3.15, s * 0.85], [1.9 + n * r, 0.95, s * 0.85], 0.08, WH); const [X, Z] = q.spot(1.35, 1.9), [X2, Z2] = q.spot(1.35, 1.9 + n * r), a = f.p.world(X, 2.2, Z), b = f.p.world(X2, 0, Z2); f.p.floors.ramp(a[0], a[1], a[2], b[0], b[1], b[2], 1.6, 0.3, 6, n); }
  bush(q, 3.2, 7.0, 4.6, 1.5, 0x3f6238); f.done();
}
export function f854(k: Kit) {
  // Orange brick, white woodwork, a round-headed doorway under a small white porch, behind a tall hedge.
  const br = brick(0xb06a44), f = front(k, [[-79.81, -622.69], [-70.14, -622.98]], 11.2, [[1.3, 0xc4bba8, CUT], [11.2, br, B]]), q = f.panels[0], t = { trim: W, frame: WH, head: 0.26 };
  for (const [y, h] of [[1.8, 2.3], [5.3, 2.1], [8.5, 1.8]]) { q.wins(3.6, 9.2, 3, y, 1.05, h, { ...t, on: y < 2 }); if (y > 3) q.win(1.8, y, 1.05, h, t); } q.door(1.8, 1.3, 1.25, 2.6, 0x4a3a30, { arch: 'round' }).portico(1.8, 2.4, 1.2, 1.3, 4.1, WH, { r: 0.1, roof: 0x8d8a82 }).stoop(1.8, 1.7, 1.3, { x: 1.2, color: 0xc4bba8 });
  f.course(1.2, 1.4, 0.07, W).course(4.75, 4.9, 0.05, W).cornice(10.2, 1, 0.45, WH, 0.5); bush(q, 3.4, 9.5, 8.2, 1.9, 0x3a5a32); f.done();
}
export function f856(k: Kit) {
  // Tan stone in rough blocks, a slanted bay through three floors, an arched door up a high stair, a green cornice.
  const st = 0xb0a28a, hi = 0xbfb198, f = front(k, [[-88.15, -620.48], [-80.45, -620.7]], 13.2, [[13.2, st, H]]), q = f.panels[0], t = { trim: hi, frame: WH, head: 0.24 };
  q.oriel(3.9, 7.5, 0, 12.4, 0.9, st, H, (w, i) => { const u = i === 1 ? 1.4 : 0.66; for (const [y, h] of [[2.2, 2.2], [5.7, 2.2], [9.2, 2.1]]) w.win(w.l / 2, y, u, h, { ...t, on: i === 1 && y === 9.2 }); w.win(w.l / 2, 0.4, u, 0.9, { rows: [] }); }, { foot: 0, slant: 0.75, capColor: hi });
  q.door(1.8, 1.8, 1.4, 2.8, 0x55504a, { arch: 'round', ring: 0.34, trim: hi, leaves: 2 }).win(1.8, 5.7, 1.05, 2.1, t).win(1.8, 9.2, 1.05, 2.0, t).stoop(1.8, 1.8, 1.8, { color: hi, walls: true }); f.course(1.6, 1.8, 0.08, hi).course(5.0, 5.2, 0.07, hi).course(8.5, 8.65, 0.05, hi).cornice(12.2, 1, 0.45, 0x5f7a70, 0.45); f.done();
}
export function f900(k: Kit) {
  // Flats of 1971: pinkish brown brick, wide white windows with blue shutters, a steep top floor in green and white stripes.
  const br = 0x94705f, f = front(k, [[-133.45, -616.18], [-88.42, -617.16]], 10.5, [[10.5, br, B]]), q = f.panels[0], bl = 0x6f8f9a, n = 11, w = 44.6 / n;
  for (let i = 0; i < n; i++) { const u = 0.25 + w * (i + 0.5); if (i === 5) { q.door(u, 0.2, 2.2, 2.5, 0x3a3d3f, { leaves: 2, on: true }); q.box(u, 2.9, 3.4, 0.25, 1.4, WH, 0); } else q.win(u, 1.0, 2.2, 1.35, { frame: WH, cols: 2, rows: [], trim: 0xb7ab9a }); for (const y of [4.1, 7.3]) { q.win(u, y, 2.0, 1.45, { frame: WH, cols: 2, rows: [], trim: 0xb7ab9a, on: (i * 5 + y * 2) % 7 < 1.5 }); for (const s of [-1, 1]) q.box(u + s * 1.3, y, 0.45, 1.45, 0.05, bl, M.LOUVER); q.box(u, y - 0.75, 0.95, 0.4, 0.08, 0x8b8f8e, M.LOUVER); } }
  const S = q.go(22.52); for (let i = 0; i < 60; i++) { const a = 22.5 - i * 0.75, b = a - 0.75; S.quad([0.35, 10.3, a], [0.35, 10.3, b], [-0.7, 13.3, b], [-0.7, 13.3, a], i % 2 ? 0xe4e3da : 0x4f8272, 0, true); } S.box(0.15, 10.35, 0, 0.5, 0.16, 45, WH); S.box(-0.7, 13.35, 0, 0.3, 0.14, 45, WH);
  for (let i = 0; i < n; i++) q.dormer(0.25 + w * (i + 0.5), 11.1, 1.6, 1.3, { wall: WH, trim: WH, frame: 0x6e7476, top: 'flat', x: 0.15, back: 1.2 }); bush(q, 1, 19, 1.0, 0.8); bush(q, 25, 44, 1.0, 0.8); f.done();
}
export function f912(k: Kit) {
  // 2006, narrow: brown red brick with bands of limestone, black windows from floor to ceiling, a stair to the right.
  const br = brick(0x955647), st = 0xcdc3b0, f = front(k, [[-155.83, -614.46], [-150.32, -614.42]], 14.8, [[4.9, st, CUT], [14.8, br, B]]), q = f.panels[0], t = { trim: st, frame: INK };
  q.win(1.9, 0.3, 2.0, 1.2, { ...t, cols: 2, rows: [] }).win(1.9, 2.0, 1.7, 2.6, { ...t, cols: 2, rows: [0.75], sill: false }).door(4.4, 1.9, 1.1, 2.5, 0x2f4a50, { head: 0.2, trim: st }).stoop(4.4, 1.3, 1.9, { color: st, x: 0.7 }); for (const y of [5.6, 8.9, 12]) q.win(1.9, y, 1.5, 2.2, { ...t, cols: 2, rows: [0.75], on: y === 5.6 }).win(0.65, y, 0.55, 2.0, t).win(3.15, y, 0.55, 2.0, t).win(4.5, y, 0.8, 1.6, { ...t, cols: 2 });
  q.balcony(0.9, 2.9, 1.95, 0.4, st).balcony(0.9, 2.9, 5.55, 0.35, st); for (const y of [4.7, 8.1, 11.3]) f.course(y, y + 0.25, 0.08, st); f.course(14.5, 14.8, 0.14, st); f.done();
}
export function f916(k: Kit) {
  // A double house, brick painted cream, black sashes with rounded corners, a black bracketed cornice under a slate mansard; brick piers in the garden wall.
  const cr = 0xdad6c4, f = front(k, [[-170.91, -618.79], [-158.41, -619.15]], 9.4, [[9.4, cr, B]]), q = f.panels[0], t = { trim: cr, frame: INK, arch: 'seg' as const };
  for (const s of [-1, 1]) { const m = 6.25, u = (d: number) => m + s * d; for (const d of [1.5, 3.0]) q.win(u(d), 1.6, 0.95, 2.5, { ...t, on: s > 0 && d < 2 }); for (const d of [1.5, 3.0, 5.0]) q.win(u(d), 5.7, 0.95, 2.2, t); q.door(u(5.0), 1.3, 1.25, 2.8, 0x5a4a3c, { arch: 'round', ring: 0.24, trim: 0xb9a88e }); q.stoop(u(5.0), 1.5, 1.3, { color: 0x3a3d3f }); q.win(u(2.2), 0.25, 1.5, 0.7, { rows: [] }); }
  f.course(1.15, 1.3, 0.05, 0xc7c2b0).cornice(8.45, 0.95, 0.55, INK, 0.7); q.mansard(0, 12.5, 9.4, 12.4, 1.1, 0x4f555c, { back: 9, edge: INK }); for (const u of [1.6, 4.7, 7.8, 10.9]) q.dormer(u, 9.9, 1.0, 1.4, { wall: 0x3a3d40, top: 'round', x: -0.25 }); bush(q, 2.4, 10.2, 1.2, 0.9); f.done();
}
/** 922 and 924: a pair in pale stone, one the mirror of the other, with porches that carry a balcony. */
export function f922(k: Kit) {
  for (const [pts, st, hi, bay, dr, po, y1] of [[[[-179.37, -618.37], [-172.65, -618.62]], 0xb6a88e, 0xc4b69c, 1.75, 5.1, 0x5a4636, 11.8], [[[-188.05, -618.07], [-182.41, -618.33]], 0xd3cdbd, 0xded9ca, 1.6, 4.3, INK, 11.3]] as [XZ[], number, number, number, number, number, number][]) {
    const f = front(k, pts, y1, [[1.4, st, H], [y1, st, CUT]]), q = f.panels[0], t = { trim: hi, frame: INK };
    q.oriel(bay - 1.55, bay + 1.55, 0, y1 - 0.8, 0.9, st, CUT, (w, i) => { const u = i === 1 ? 1.15 : 0.6; for (const [y, h] of [[1.9, 2.2], [5.4, 2.1], [8.5, 1.9]]) w.win(w.l / 2, y, u, h, { ...t, on: i === 1 && y < 2 }); w.win(w.l / 2, 0.4, u, 0.75, { rows: [] }); }, { foot: 0, slant: 0.7, capColor: hi });
    q.door(dr, 1.4, 1.2, 2.5, 0x5c2f26).portico(dr, 2.2, 1.4, 1.4, 4.0, po, { top: 'flat', r: 0.12 }).balcony(dr - 1.1, dr + 1.1, 4.5, 1.4, po).door(dr, 4.9, 1.0, 2.3, INK).win(dr, 8.5, 0.95, 1.9, t).stoop(dr, 1.6, 1.4, { x: 1.4, color: hi, walls: true }); f.course(4.75, 4.9, 0.05, hi).course(8.0, 8.12, 0.05, hi).cornice(y1 - 0.85, 0.85, 0.4, 0x3d3a34, 0.4); bush(q, 0.2, 3, 2, 1.3); f.done();
  }
}

/** The fences and garden walls along the sidewalk, open before every door. */
export function fullertonFence(k: Kit) {
  const X = (z: number, ...xs: number[]) => xs.map((x): XZ => [x, z]);
  ironFence(k, [[-34, -613.9], [-47.9, -613.4]], { h: 1.3, gap: 1.7, gates: X(-613.7, -39.4, -46.5), leaves: false }); ironFence(k, [[-48.6, -613.4], [-59.8, -613]], { h: 1.3, gap: 1.7, gates: X(-613.2, -54.7), leaves: false }); ironFence(k, [[-60, -613], [-88.2, -612.4]], { h: 1.3, gap: 1.7, gates: X(-612.7, -65.9, -78, -86.3), leaves: false });
  ironFence(k, [[-172.7, -611.2], [-189, -611]], { h: 1.2, gap: 1.7, gates: X(-611.1, -174.3, -183.8), leaves: false });
  for (const a of [-170.9, -164.9, -158.1]) { const p = k.at(a, -611.3, 0), S = p.draw; S.box(0, 0.8, 0, 0.6, 2, 0.6, 0xa07a5c, B, 'b'); S.box(0, 1.85, 0, 0.74, 0.12, 0.74, 0xcfc6b2, CUT); p.block([[-0.3, -0.3], [0.3, -0.3], [0.3, 0.3], [-0.3, 0.3]], -0.2, 1.9); }
  ironFence(k, [[-158.4, -611.5], [-164.6, -611.4]], { h: 1.2, gap: 1.6, gates: X(-611.45, -159.7), leaves: false }); ironFence(k, [[-165.2, -611.4], [-170.6, -611.3]], { h: 1.2, gap: 1.6, gates: X(-611.35, -169.6), leaves: false });
}
