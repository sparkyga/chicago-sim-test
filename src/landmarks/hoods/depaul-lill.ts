import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { brick, bush } from './depaul-parts';
import { front, type Panel } from './goldcoast-kit';
import { ironFence } from './parts';

/** West Lill Avenue between Halsted and Sheffield, after the county's photos of 2008 and others of April 2024. */
const B = M.BRICK, H = M.HEWN, CUT = M.CONCRETE, SH = M.SHINGLE, BD = M.BOARDS, W = 0xd8d3c6, INK = 0x24272a, WH = 0xdedbd1;

/** Wooden porch at a door above the ground: posts, a flat or pointed roof, a stair with rails of wood. */
function porch(q: Panel, u: number, w: number, d: number, y: number, h: number, c: number, o: { roof?: number; flat?: boolean; step?: number; run?: number } = {}) {
  q.portico(u, w, d, y, y + h, c, { top: o.flat ? 'flat' : 'point', r: 0.08, roof: o.roof ?? 0x5c5f63 }).stoop(u, w * 0.72, y, { x: d, color: o.step ?? 0x8b8478, run: o.run }); return q;
}

export function l812(k: Kit) {
  // Flats of about 1950: plain red brown brick, white windows in threes, a doorway framed in white.
  const f = front(k, [[39.34, -921.19], [44.98, -921.45]], 8.9, [[8.9, brick(0x8c4c40), B]]), q = f.panels[0]; for (const y of [0.7, 3.5, 6.2]) q.win(2.5, y, 2.9, 1.4, { frame: WH, trim: 0xb9a48e, cols: 3, rows: [], on: y === 3.5 }); q.door(4.9, 0.15, 0.85, 2.1, INK, { head: 0.3, trim: W, ring: 0.18 }); f.course(8.7, 8.9, 0.05, W); f.done();
}
export function l816(k: Kit) {
  // 2006: brown red brick with limestone, a door and two windows under raised arches, three sashes above.
  const br = brick(0x92503f), st = 0xcdc0a8, f = front(k, [[31.63, -921.06], [38.18, -920.9]], 11.6, [[1.8, st, CUT], [11.6, br, B]]), q = f.panels[0], t = { trim: st, frame: INK };
  q.door(1.3, 1.9, 1.1, 2.7, 0x6e4a30, { arch: 'round', ring: 0.24, trim: st }).stoop(1.3, 1.5, 1.9, { color: st }); for (const u of [3.4, 5.3]) q.win(u, 2.0, 1.15, 2.6, { ...t, arch: 'round', ring: 0.24, cols: 2, on: u > 4 }); q.wins(0.5, 6.1, 3, 5.6, 1.15, 2.1, { ...t, cols: 2, head: 0.24 }).wins(0.5, 6.1, 3, 8.8, 1.1, 1.7, { ...t, cols: 2 }); f.course(5.0, 5.2, 0.08, st).course(8.2, 8.4, 0.06, st).course(11.2, 11.6, 0.18, st); f.done();
}
/** 818 to 826: two double houses of 1890, orange brick, a slanted bay at each end, black wood in the middle, a heavy black cornice. */
export function l818(k: Kit) {
  const br = brick(0xb8663f), st = 0xcdbf9f, fr = 0x2b2c2d;
  for (const pts of [[[1.57, -923.77], [2.93, -922.85], [4.76, -922.83], [5.84, -924.04], [8.21, -924.03], [10.56, -924.01], [11.77, -923.08], [13.3, -922.92], [14.37, -923.83]], [[16.81, -924.42], [18.02, -923.18], [20.01, -923.17], [20.62, -924.08], [23.55, -924.24], [25.35, -924.35], [27.01, -923.26], [28.38, -923.41], [29.61, -924.16]]] as XZ[][]) {
    const f = front(k, pts, 9.5, [[9.5, br, B]]), t = { arch: 'seg' as const, frame: fr, trim: st, key: true };
    f.panels.forEach((q, i) => { const m = q.l / 2, mid = i === 3 || i === 4, w = Math.min(1.0, q.l * 0.62); if (mid) { q.door(i === 3 ? q.l - 0.75 : 0.75, 0.15, 1.05, 2.1, i === 3 ? INK : 0x7a5230, { arch: 'seg', on: true }).win(m, 3.0, 1.7, 2.6, { ...t, cols: 2, rows: [0.75], iron: true, on: i === 4 }).win(m, 6.4, 0.95, 1.95, t); } else q.win(m, 0.6, w, 1.4, t).win(m, 3.0, w, 2.3, { ...t, on: i === 1 }).win(m, 6.4, w, 1.95, t); });
    f.course(2.45, 2.65, 0.07, st).cornice(8.5, 1, 0.5, fr, 0.45); bush(f.panels[1], -0.8, 2.6, 2.4, 0.9, 0x3d5c33); bush(f.panels[6], -0.6, 2.4, 2.4, 0.9, 0x3d5c33); f.done();
  }
}
export function l828(k: Kit) {
  // Cream boards over a ground floor of yellow brown brick with arched windows, a gable.
  const cr = 0xd3c7a4, f = front(k, [[-7.29, -921.56], [-0.12, -921.65]], 6.3, [[2.9, 0xa68c62, B], [6.3, cr, BD]]), q = f.panels[0], t = { frame: WH, trim: WH }; q.wins(0.6, 4.4, 2, 0.6, 1.0, 1.7, { ...t, arch: 'seg' }).door(5.6, 0.2, 1.4, 2.3, 0xc9c5b8, { arch: 'seg', frame: WH, on: true }).wins(0.6, 6.6, 3, 3.9, 0.95, 1.7, { ...t, ring: 0.12 }); q.gable(-0.12, 7.29, 6.3, 9.0, cr, BD, { trim: 0x6f6248, roof: 0x5f5c55, back: 12, over: 0.4 }); f.done();
}
export function l830(k: Kit) {
  // 2006, three floors: red brick and limestone, black French windows with iron rails, a black door under an arch.
  const br = brick(0x98503f), st = 0xcbbea6, f = front(k, [[-14.25, -920.27], [-7.7, -920.46]], 11.6, [[1.7, st, CUT], [11.6, br, B]]), q = f.panels[0], t = { trim: st, frame: INK, cols: 3, rows: [0.72] }; for (const y of [2.0, 5.3, 8.5]) q.win(2.4, y, 2.5, 2.3, { ...t, head: 0.26, iron: true, on: y < 3 }); q.door(5.4, 1.8, 1.05, 2.5, INK, { arch: 'round', ring: 0.22, trim: st }).stoop(5.4, 1.5, 1.8, { color: st, walls: true }); for (const y of [5.6, 8.7]) q.win(5.4, y, 0.8, 1.8, { trim: st, frame: INK }); f.course(1.6, 1.8, 0.08, st).course(4.7, 4.9, 0.07, st).course(7.95, 8.1, 0.05, st).course(11.2, 11.6, 0.2, st); f.done();
}
export function l832(k: Kit) {
  // About 2000, two tall floors: brown red brick, French windows under round arches, three arched sashes above, the door set back.
  const br = brick(0x92503f), st = 0xc9b595, f = front(k, [[-21.47, -921.67], [-16.74, -921.78], [-15.97, -922.54], [-14.6, -922.53]], 9.2, [[1.4, st, CUT], [9.2, br, B]]), [q, , m] = f.panels, t = { frame: INK, trim: st, arch: 'round' as const, ring: 0.2 }; q.wins(0.35, 4.4, 2, 1.7, 1.25, 2.8, { ...t, cols: 2, rows: [0.35, 0.7], iron: true, on: true }).wins(0.3, 4.6, 3, 5.7, 0.95, 1.9, { ...t, cols: 2 }); m.door(0.6, 1.5, 1.05, 2.7, 0x4a3226, { arch: 'round', ring: 0.18, trim: st }).stoop(0.6, 1.3, 1.5, { color: st }); f.course(1.3, 1.5, 0.08, st).course(4.95, 5.2, 0.08, st).course(8.1, 8.3, 0.06, st).course(8.95, 9.2, 0.12, st); f.done();
}
/** 836 and 838, of the same years: French windows and a wooden door below, three sashes above. */
export function l836(k: Kit) {
  const st = 0xc9b595; for (const [pts, c, seg] of [[[[-29.24, -921.43], [-22.69, -921.69]], 0xa8694c, true], [[[-36.86, -921.34], [-30.31, -921.44]], 0x92503f, false]] as [XZ[], number, boolean][]) {
    const f = front(k, pts, 9.3, [[1.4, st, CUT], [9.3, brick(c), B]]), q = f.panels[0], t = { frame: INK, trim: st, cols: 2, rows: [0.35, 0.7] }; q.wins(0.5, 4.4, 2, 1.7, 1.3, 2.4, { ...t, head: 0.26, iron: true, on: seg }).door(5.4, 1.5, 1.05, 2.6, 0x7a4e2e, { head: 0.3, trim: st }).stoop(5.4, 1.5, 1.5, { color: st }).wins(0.5, 6.1, 3, 5.7, 1.1, 1.8, { ...t, arch: seg ? 'seg' : undefined }).wins(0.6, 4.2, 2, 0.3, 1.0, 0.7, { rows: [], frame: INK }); f.course(1.3, 1.5, 0.08, st).course(4.95, 5.2, 0.08, st).course(8.1, 8.3, 0.06, st).cornice(8.6, 0.7, 0.25, seg ? 0x9a5f46 : st, seg ? 0.4 : 0); f.done(); }
}
export function l842(k: Kit) {
  // Pale yellow boards, 1896: a bay under a small dark roof, a porch with a rising sun in its gable, three small panes high up.
  const ye = 0xddd4a4, f = front(k, [[-52.11, -919.79], [-47.39, -919.29], [-46.77, -920.2], [-45.4, -920.19]], 7.0, [[0.9, 0x8d8b84, CUT], [7, ye, BD]]), q = f.panels[0], m = f.panels[2], t = { frame: WH, trim: WH, ring: 0.1 };
  porch(q, 1.35, 2.3, 1.5, 1.1, 2.3, WH, { roof: 0x44484c, step: 0x7a7468 }); { const S = q.go(1.35, 1.62); for (let i = 0; i < 7; i++) { const a = 0.35 + i * 0.4; S.beam([0, 3.9, 0], [0, 3.9 + Math.sin(a) * 0.42, Math.cos(a) * 0.62], 0.05, 0xd9b45a); } } q.door(1.35, 1.1, 1.0, 2.2, 0x6b4230).win(1.35, 4.5, 0.85, 1.7, t);
  q.oriel(2.55, 4.7, 0.6, 6.4, 0.8, ye, BD, (w, i) => { for (const y of [1.6, 4.4]) w.win(w.l / 2, y, w.l * 0.62, 1.75, { ...t, on: i === 1 && y < 2 }); }, { foot: 0, slant: 0.55, cone: 0.9, roof: 0x44484c }); m.win(0.7, 1.7, 0.7, 1.7, t); q.gable(-0.15, 6.75, 7, 10, ye, BD, { trim: WH, roof: 0x55585b, back: 12, over: 0.35 }).wins(2.4, 4.3, 3, 7.4, 0.42, 1.0, { ...t, ring: 0.06, on_: true }); f.done();
}
export function l846(k: Kit) {
  // Four floors, 1990s: red brown brick, white windows in threes, on the ground floor under arches, a white door in a frame of stone.
  const br = brick(0x964f40), st = 0xcdc2ae, f = front(k, [[-59.59, -918.93], [-55.32, -919.04], [-55.31, -920.11], [-53.02, -920.25]], 14.8, [[1.6, st, CUT], [14.8, br, B]]), q = f.panels[0], m = f.panels[2], t = { frame: WH, trim: st, cols: 2, rows: [0.33, 0.66] };
  q.wins(0.3, 4.0, 3, 1.9, 0.95, 2.4, { ...t, arch: 'round', ring: 0.18, on: true }).wins(0.3, 4.0, 3, 5.5, 0.95, 1.9, { ...t, head: 0.24 }).wins(0.3, 4.0, 3, 8.7, 0.95, 2.0, { ...t, head: 0.24 }).wins(0.3, 4.0, 3, 11.9, 0.95, 1.7, t).wins(0.3, 4.0, 3, 0.3, 0.9, 0.9, { ...t, rows: [] }).balcony(0.2, 4.1, 8.65, 0.4, st); m.door(1.1, 1.6, 1.1, 2.3, WH, { ring: 0.24, trim: st }).stoop(1.1, 1.6, 1.6, { color: st }); for (const y of [5.6, 8.8, 11.9]) m.win(1.1, y, 0.8, 1.6, t); f.course(1.5, 1.7, 0.08, st).course(4.9, 5.1, 0.08, st).course(11.3, 11.5, 0.06, st).course(14.4, 14.8, 0.2, st); f.done();
}
export function l848(k: Kit) {
  // About 1970: a plain box of mixed brown brick, wide windows with black frames, tall boards before the court.
  const f = front(k, [[-67.2, -919.14], [-61.26, -919.24]], 7.7, [[7.7, 0x7d6253, B]]), q = f.panels[0]; for (const y of [2.0, 5.0]) q.win(2.6, y, 2.6, 1.5, { frame: INK, trim: 0x6a5346, cols: 3, rows: [], on: y > 3 }); f.course(7.5, 7.7, 0.05, 0x5a473c); f.done();
  const p = k.wall(-67.0, -916.6, -62.4, -916.7), S = p.draw; S.box(0, 0.95, 0, 0.08, 1.9, 4.6, 0x7c7263, BD, 'b'); for (const z of [-2.2, 0, 2.2]) S.box(-0.08, 0.95, z, 0.1, 1.95, 0.1, 0x6c6255); p.block([[-0.1, -2.3], [0.1, -2.3], [0.1, 2.3], [-0.1, 2.3]], -0.2, 1.9);
}
export function l852(k: Kit) {
  // Golden brick, 1901: a slanted bay with sunk panels, brick porches one over the other, a wide stair.
  const br = 0xae8747, dk = 0x97733a, f = front(k, [[-82.3, -918.81], [-81.54, -917.43], [-79.41, -917.56], [-78.03, -918.78], [-75.89, -918.91]], 11.2, [[11.2, br, B]]), m = f.panels[3], t = { frame: 0x4a3c30, trim: 0xc2a468 };
  f.panels.slice(0, 3).forEach((q, i) => { const w = [0.95, 1.5, 1.0][i]; q.win(q.l / 2, 0.5, w, 0.9, { rows: [] }); for (const y of [2.1, 5.3, 8.4]) { q.win(q.l / 2, y, w, 1.95, { ...t, on: i === 1 && y > 8 }); q.box(q.l / 2, y - 0.85, w, 0.45, 0.05, dk, B); } }); m.door(1.07, 1.7, 1.1, 2.3, 0x4a3226); for (const y of [5.0, 8.1]) m.door(1.07, y, 0.95, 2.1, 0x4a3226);
  { const S = m.go(1.07), d = 2; for (const [y, h] of [[1.7, 3.0], [4.8, 3.0]]) for (const s of [-1, 1]) { S.box(d - 0.25, y + h / 2, s * 0.95, 0.45, h, 0.45, br, B, 'b'); } for (const y of [4.75, 7.85]) { S.box(d / 2, y, 0, d, 0.25, 2.4, 0xc2a468, CUT, 'b'); S.box(d - 0.1, y + 0.55, 0, 0.2, 0.85, 1.6, br, B); S.box(d - 0.1, y + 1.0, 0, 0.3, 0.1, 2.3, 0xc2a468, CUT); } } m.stoop(1.07, 1.9, 1.7, { x: 2, color: 0xb9a878, walls: true }); f.course(1.6, 1.8, 0.08, 0xc2a468).course(10.4, 10.55, 0.06, 0xc2a468).course(10.95, 11.2, 0.12, 0xc2a468); f.done();
}
/** 856 and 860, of 1972: long and low, speckled brown brick, windows under flat arches, a garden wall of the same brick on the sidewalk. */
export function l856(k: Kit) {
  const br = 0x97735c; for (const [a, b] of [[[-97.69, -918.62], [-84.88, -918.52]], [[-112.63, -918.43], [-100.28, -918.49]]] as [XZ, XZ][]) {
    const f = front(k, [a, b], 5.6, [[5.6, br, B]]), q = f.panels[0], t = { frame: INK, trim: 0x7d5f4c }; for (const u of [2.3, 6.4, 10.4]) q.win(u, 3.4, 1.5, 1.5, { ...t, arch: 'seg', cols: 2, rows: [], on: u === 6.4 }).win(u, 1.2, 1.5, 0.8, { ...t, cols: 2, rows: [] }); q.door(8.35, 0.1, 1.05, 2.15, 0x4a3226); f.course(5.4, 5.6, 0.06, 0x6a5143); f.done();
    const p = k.wall(a[0], -915.7, b[0], -915.7), S = p.draw, l = (b[0] - a[0]) / 2; for (const [z0, z1] of [[-l, -l + 3.4], [-l + 4.6, l - 1.6], [l - 0.4, l]]) { S.box(0, 0.95, (z0 + z1) / 2, 0.26, 2.1, z1 - z0, br, B, 'b'); S.box(0, 2.03, (z0 + z1) / 2, 0.34, 0.09, z1 - z0 + 0.06, 0x7d5f4c, B); p.block([[-0.13, z0], [0.13, z0], [0.13, z1], [-0.13, z1]], -0.3, 2.05); } for (let i = 0; i < 8; i++) S.ball(0.45, 0.4, -l + 5 + i * 0.75, 0.32, 0.5, 0.42, 6, i % 3 ? 0x3d5c33 : 0x4a6f3a, M.FOLIAGE); }
}
export function l868(k: Kit) {
  // Orange red brick under a slate mansard: a door and two windows under stone hoods, three wide sashes of many panes, white cheeks at the stair.
  const br = brick(0xa9573c), st = 0xd0c5b0, f = front(k, [[-129.24, -916.5], [-121.94, -916.12]], 9.2, [[1.6, br, B], [9.2, br, B]]), q = f.panels[0], t = { frame: INK, trim: st };
  q.door(1.3, 1.8, 1.25, 2.9, 0x7a2f28, { arch: 'round', ring: 0.28, trim: st, fan: true }).stoop(1.3, 1.7, 1.8, { color: 0xdedacf, walls: true, iron: false }); for (const u of [3.6, 5.9]) q.win(u, 1.8, 1.5, 2.9, { ...t, arch: 'round', ring: 0.28, cols: 2, rows: [0.4], on: u < 5 }); q.wins(0.4, 6.9, 3, 5.7, 1.5, 1.8, { ...t, cols: 3, rows: [0.35, 0.7], head: 0.26 }); f.course(1.55, 1.75, 0.07, st).course(5.05, 5.3, 0.08, st).course(8.1, 8.3, 0.06, st).cornice(8.5, 0.7, 0.45, st, 0.5); q.mansard(0.2, 7.1, 9.2, 11.8, 0.9, 0x535b63, { back: 9 }).dormer(3.65, 9.6, 2.0, 1.3, { wall: 0xcfd0c9, trim: WH, frame: INK, top: 'flat', n: 3, x: -0.25 }); f.done();
}
export function l870(k: Kit) {
  // 2006: brown red brick, balconies set in at the left, white windows, a white door under a stone pediment.
  const br = brick(0x95513f), st = 0xcdc2ae, f = front(k, [[-135.74, -917.61], [-130.06, -917.51]], 11.6, [[11.6, br, B]]), q = f.panels[0]; for (const y of [2.6, 5.7, 8.8]) { q.box(1.5, y, 2.2, 2.4, 0.02, 0x221d1a, 0).box(1.5, y + 0.05, 1.7, 2.0, 0.04, 0x3b4d58, M.GLASS).box(1.5, y - 0.05, 2.4, 0.95, 0.14, br, B).box(1.5, y + 0.9, 2.5, 0.1, 0.2, st, CUT); if (y > 3) q.win(4.2, y, 1.2, 1.9, { frame: WH, trim: st, cols: 2, on: y > 8 }); }
  q.door(4.2, 0.3, 1.2, 2.3, WH, { ring: 0.2, trim: st, on: true }).gable(3.2, 5.2, 2.85, 3.6, st, CUT, { trim: st, back: 0.02, over: 0.22, roof: st }).stoop(4.2, 1.8, 0.3, { color: st, iron: false }); f.course(5.1, 5.25, 0.05, st).course(11.3, 11.6, 0.16, st); f.done();
}
export function l872(k: Kit) {
  // Grey boards with red woodwork over a brick foot: a long grey stair at the left to a porch one floor up, a wide boxed window.
  const gr = 0x9b9d9c, rd = 0x9a3e3a, dk = 0x55585b, f = front(k, [[-144.03, -917.01], [-137.02, -917.25]], 6.4, [[2.3, 0xa08a68, B], [6.4, gr, BD]]), q = f.panels[0], t = { frame: WH, trim: rd, ring: 0.12 };
  q.win(4.9, 0.6, 2.3, 1.3, { ...t, cols: 3, rows: [0.5] }).door(1.5, 2.5, 1.0, 2.2, rd, { frame: WH }).oriel(3.4, 6.7, 2.9, 5.3, 0.45, gr, BD, (w, i) => { if (i === 1) w.wins(0.1, w.l - 0.1, 3, 3.35, 0.85, 1.65, { ...t, on: true }); }, { foot: 0.1, slant: 0.02, capColor: dk, cone: 0.001 }); porch(q, 1.5, 2.0, 1.5, 2.5, 2.3, rd, { roof: dk, step: dk, run: 2.5 });
  q.gable(-0.15, 7.16, 6.4, 9.6, gr, BD, { trim: 0xc9c7bd, roof: 0x55585b, back: 13, over: 0.35 }).wins(2.7, 4.4, 2, 7.0, 0.75, 1.25, { ...t, on_: true }); q.go().box(0.5, 5.75, 0, 1.0, 0.08, 7.1, dk, SH); f.done();
}
export function l882(k: Kit) {
  // About 2000: red brown brick, French windows with iron rails between slim panes, the door set back at the left.
  const br = brick(0x964f3f), st = 0xcdc2ae, f = front(k, [[-174.69, -913.75], [-172.1, -913.72], [-172.08, -916.47], [-168.12, -916.59]], 11.6, [[1.5, st, CUT], [11.6, br, B]]), [a, , q] = f.panels; for (const y of [1.8, 5.1, 8.4]) { q.win(2.0, y, 1.3, 2.5, { frame: INK, trim: st, cols: 2, rows: [0.75], iron: true, on: y > 8 }).win(0.65, y + 0.2, 0.5, 2.1, { frame: INK, trim: st }).win(3.35, y + 0.2, 0.5, 2.1, { frame: INK, trim: st }); if (y > 2) a.win(1.3, y + 0.2, 0.7, 1.8, { frame: INK, trim: st }); } a.door(1.3, 1.5, 1.05, 2.4, 0x3a2c26, { head: 0.24, trim: st }).stoop(1.3, 1.5, 1.5, { x: 0.7, color: st }); f.course(1.45, 1.6, 0.07, st).course(4.7, 4.88, 0.06, st).course(8.0, 8.15, 0.05, st).course(11.3, 11.6, 0.16, st); q.gable(0.4, 3.6, 11.6, 12.4, br, B, { trim: st, back: 0.6, over: 0.1 }); f.done();
}
export function l886(k: Kit) {
  // Brown pink sandstone, 1899: arched sashes with red frames, a red awning over the door.
  const st = 0x9c8270, hi = 0xac9280, rd = 0x7a3430, f = front(k, [[-182.3, -915.18], [-179.56, -915.31], [-179.56, -914.7], [-175.75, -914.82], [-175.74, -915.43], [-175.14, -915.43]], 10.4, [[10.4, st, H]]), [a, , b] = f.panels, t = { frame: rd, trim: hi };
  a.door(1.35, 1.1, 1.5, 2.5, rd, { leaves: 2 }).win(1.35, 5.0, 0.95, 2.1, { ...t, arch: 'round', ring: 0.24 }).win(1.35, 8.2, 0.9, 1.4, t).stoop(1.35, 1.8, 1.1, { color: hi }); { const S = a.go(1.35); S.quad([1.1, 3.55, 1.05], [1.1, 3.55, -1.05], [0, 4.4, -1.05], [0, 4.4, 1.05], 0xa8362c, M.FABRIC, true); S.quad([1.1, 3.3, 1.05], [1.1, 3.3, -1.05], [1.1, 3.55, -1.05], [1.1, 3.55, 1.05], 0xa8362c, M.FABRIC, true); } b.win(1.9, 1.5, 2.4, 2.4, { ...t, cols: 3, rows: [0.7], head: 0.28, on: true }).wins(0.4, 3.4, 2, 5.0, 1.0, 2.1, { ...t, arch: 'round', ring: 0.22 }).wins(0.4, 3.4, 2, 8.2, 0.95, 1.4, t); f.course(4.3, 4.55, 0.09, hi).course(7.6, 7.75, 0.05, hi).cornice(9.6, 0.8, 0.35, hi, 0.4); f.done();
}
export function l888(k: Kit) {
  // Pale blue grey siding, three floors high and nearly without ornament: slits of windows, a blue door in a lit niche.
  const bl = 0xb4bcbc, f = front(k, [[-189.19, -912.04], [-182.78, -912.29]], 10.8, [[10.8, bl, BD]]), q = f.panels[0], t = { frame: 0x4a4e50, trim: WH }; q.win(1.7, 1.3, 2.4, 1.3, { ...t, cols: 3, rows: [] }).box(4.2, 0.1, 1.15, 2.9, 0.03, 0xc9a850, 0).door(4.35, 0.15, 0.8, 2.1, 0x2f4a78); for (const u of [1.3, 3.1, 5.0]) q.win(u, 4.6, 0.6, 1.8, t).win(u, 7.8, 0.6, 1.5, t); f.course(10.6, 10.8, 0.08, WH); f.done();
}

export function l815(k: Kit) {
  // Dark red brick under a black mansard that rises to a tower at the left; wooden double doors up a stair, a band of carved brick.
  const br = brick(0x8a3f36), dk = 0x2f3336, f = front(k, [[43.84, -893.26], [36.68, -893.02]], 8.0, [[1.4, 0xa39a8a, H], [8, br, B]]), q = f.panels[0], t = { frame: dk, trim: 0x7a3a32 }; q.oriel(0.2, 3.9, 0, 7.6, 0.6, br, B, (w, i) => { if (i === 1) w.win(w.l / 2, 1.8, 1.9, 2.1, { ...t, cols: 2, rows: [0.6] }).win(w.l / 2, 4.9, 2.0, 2.1, { ...t, arch: 'seg', cols: 2, rows: [0.62], on: true }).wins(0.4, w.l - 0.4, 2, 0.35, 0.75, 0.7, { rows: [] }).box(w.l / 2, 4.25, 2.3, 0.35, 0.05, 0x7a3a32); }, { foot: 0, slant: 0.25, capColor: dk });
  q.door(5.4, 1.5, 1.4, 2.4, 0x8a5a34, { arch: 'seg', on: true }).win(5.4, 4.9, 1.45, 2.1, { ...t, arch: 'seg', cols: 2, rows: [0.62] }).stoop(5.4, 1.7, 1.5, { color: 0x8a6248 }); f.cornice(7.3, 0.7, 0.55, dk, 0.4); q.mansard(3.7, 7.16, 8, 10.9, 0.7, 0x34383c, { back: 9, edge: dk }).dormer(5.4, 8.6, 0.8, 1.3, { wall: dk, x: -0.1 }).mansard(0.1, 3.8, 8, 12, 0.9, 0x34383c, { back: 3.4, edge: dk, x: 0.45 }).dormer(1.95, 8.6, 1.5, 1.3, { wall: dk, n: 2, x: 0.5 }); bush(q, 0.3, 3.6, 1.7, 0.6); f.done();
}
export function l817(k: Kit) {
  // About 2005: a plain front of brown red brick, three wide windows in a strip of limestone.
  const br = brick(0x8d5244), st = 0xcabda5, f = front(k, [[33.01, -891.97], [26, -892.03]], 11.6, [[1.4, st, CUT], [11.6, br, B]]), q = f.panels[0]; q.box(3.2, 1.4, 3.2, 9.4, 0.06, st, CUT); { const S = q.go(3.2, 0.08); for (const [y, w, h] of [[1.9, 2.8, 2.3], [5.4, 2.8, 1.8], [8.4, 1.8, 1.8]]) { S.box(0, y + h / 2, 0, 0.05, h, w, INK); for (const i of [0, 1, 2]) S.box(0.03, y + h / 2, (i - 1) * (w / 3), 0.05, h - 0.14, w / 3 - 0.09, 0x33424b, i === 1 && y > 5 ? M.WINDOW : M.GLASS); } } q.door(6.2, 1.0, 0.95, 2.3, 0x4a3026, { head: 0.2, trim: st }).stoop(6.2, 1.3, 1.0, { color: st }); f.course(11.3, 11.6, 0.1, st); f.done();
}
export function l821(k: Kit) {
  // Red brick and limestone, 2000s: four tall windows between brick piers under a dark flat roof, a wooden door at the left.
  const br = brick(0x9a5240), st = 0xcabda5, f = front(k, [[24.01, -890.98], [16.55, -890.74]], 9.4, [[9.4, br, B]]), q = f.panels[0]; q.door(1.4, 0.9, 1.15, 2.6, 0x9a6234, { head: 0.6, trim: st }).stoop(1.4, 1.6, 0.9, { color: st }).win(1.4, 6.0, 0.75, 1.8, { frame: INK, trim: st }); q.box(5.1, 0.9, 4.3, 8.1, 0.05, st, CUT); { const S = q.go(5.1, 0.07); for (const z of [-1.4, 0, 1.4]) for (const [y, h] of [[1.2, 2.7], [5.7, 2.3]]) { S.box(0, y + h / 2, z, 0.05, h, 0.95, INK); S.box(0.03, y + h / 2, z, 0.05, h - 0.14, 0.8, 0x33424b, z ? M.GLASS : M.WINDOW); } for (const z of [-2.1, -0.7, 0.7, 2.1]) S.box(0.1, 4.9, z, 0.24, 8, 0.36, 0x8f5648, B); S.box(0.35, 9.15, 0, 1.0, 0.2, 5.0, 0x33363a); } f.course(9.2, 9.4, 0.06, st); f.done();
}
export function l831(k: Kit) {
  // Cream boards, 1906: a steep gable with a round window, a white porch at the right up a long dark stair.
  const cr = 0xdbd2a6, f = front(k, [[-7.84, -890.77], [-14.55, -890.37]], 5.6, [[1.9, 0xb0a78e, CUT], [5.6, cr, BD]]), q = f.panels[0], t = { frame: WH, trim: WH, ring: 0.12 }; q.win(2.4, 2.7, 2.4, 1.8, { ...t, cols: 3, on: true }).door(5.3, 2.1, 1.0, 2.2, 0x7a5a3a); porch(q, 5.3, 1.9, 1.4, 2.1, 2.2, WH, { roof: 0x8d8a82, step: 0x3f4a42, run: 2.6 }); q.gable(-0.15, 6.87, 5.6, 9.1, cr, BD, { trim: WH, roof: 0x8d8a82, back: 14, over: 0.35 }).win(3.36, 5.9, 1.7, 1.3, { ...t, cols: 2, on_: true }).win(3.36, 7.6, 0.7, 0.7, { arch: 'round', rows: [], frame: WH, trim: WH, on_: true }); bush(q, 0.3, 3.4, 1.4, 2.6, 0x8a9a4a); f.done();
}
export function l835(k: Kit) {
  // A grey cottage of 1906, wide low windows, a half round pane in the gable.
  const gr = 0xa3a096, f = front(k, [[-16.22, -890.24], [-23.7, -890.3]], 5.4, [[1.8, 0x8f8b80, CUT], [5.4, gr, BD]]), q = f.panels[0], t = { frame: WH, trim: WH, ring: 0.12 }; q.win(2.0, 2.4, 2.1, 1.7, { ...t, cols: 2 }).win(5.4, 2.4, 2.1, 1.7, { ...t, cols: 2, on: true }).wins(0.8, 6.6, 2, 0.6, 1.4, 0.8, { ...t, rows: [] }); q.gable(-0.15, 7.63, 5.4, 9, gr, BD, { trim: 0xc9c5b8, roof: 0x77736a, back: 14, over: 0.35 }).win(3.74, 6.3, 1.5, 1.0, { ...t, arch: 'round', rows: [], cols: 3, on_: true }); bush(q, 1.0, 5.2, 2.2, 3.0, 0xa56a8a); f.done();
}
export function l839(k: Kit) {
  // Blue grey boards, 1901: a picture window in dark red, a white arched porch, a long wooden stair.
  const bl = 0x8c989e, f = front(k, [[-27.65, -890.47], [-35.28, -890.23]], 5.9, [[2.0, 0xa3a59f, CUT], [5.9, bl, BD]]), q = f.panels[0], t = { frame: 0x6a2f2c, trim: WH, ring: 0.14 }; q.oriel(0.6, 4.2, 2.0, 5.1, 0.4, 0xb9c1c2, 0, (w, i) => { if (i === 1) w.win(w.l / 2, 2.7, w.l * 0.86, 2.0, { frame: 0x6a2f2c, cols: 3, rows: [0.7], trim: WH, on: true }); }, { foot: 0.1, slant: 0.03, capColor: WH }); q.win(2.4, 0.5, 2.2, 0.9, { ...t, cols: 3, rows: [] }).door(5.6, 2.3, 1.05, 2.3, 0x8c2f34);
  q.portico(5.6, 2.1, 1.3, 2.3, 4.5, WH, { top: 'flat', r: 0.13 }).stoop(5.6, 1.7, 2.3, { x: 1.3, color: 0x9a6a42, run: 3.1 }); q.gable(-0.15, 7.78, 5.9, 9.5, bl, SH, { trim: WH, roof: 0x55585b, back: 13, over: 0.45 }).win(3.8, 6.7, 1.5, 1.3, { ...t, cols: 2, on_: true }); bush(q, 6.6, 7.5, 2.4, 1.9, 0xe0ddd2); f.done();
}
export function l847(k: Kit) {
  // Pale blue boards with darker blue and red trim, 1891: a slanted bay, a porch under one roof with it, an arched window in the gable.
  const bl = 0xa4bccb, db = 0x51718f, rd = 0xa23a38, f = front(k, [[-52.34, -891.28], [-58.43, -891.48]], 5.7, [[1.7, 0x7f9cb2, BD], [5.7, bl, BD]]), q = f.panels[0], t = { frame: 0xc9d2d4, trim: db, ring: 0.14 };
  q.oriel(0.25, 3.75, 0, 4.9, 0.7, bl, BD, (w, i) => w.win(w.l / 2, 2.0, i === 1 ? 1.5 : 0.6, 2.3, { ...t, rows: [0.68], on: i === 1 }).win(w.l / 2, 0.4, i === 1 ? 1.2 : 0.01, 0.8, { ...t, rows: [] }), { foot: 0, slant: 0.75, cone: 0.5, roof: 0x4d565c }); q.door(4.95, 1.8, 1.35, 2.4, 0xaebfca, { frame: db, leaves: 2 });
  q.portico(4.95, 2.1, 1.3, 1.8, 4.35, db, { top: 'flat', r: 0.08, roof: 0x4d565c }).stoop(4.95, 1.7, 1.8, { x: 1.3, color: db }); f.course(4.95, 5.2, 0.3, db).course(5.2, 5.32, 0.36, rd); q.gable(-0.15, 6.24, 5.7, 9.2, bl, BD, { trim: rd, roof: 0x4d565c, back: 13, over: 0.45 }).win(3.05, 6.1, 1.6, 1.7, { ...t, arch: 'round', cols: 3, rows: [0.5], on_: true });
  bush(q, 0.3, 3.7, 1.8, 0.4, 0x4f7a3c); f.done();
}
export function l849(k: Kit) {
  // Flats of 1898: golden brown brick, four floors, two slanted bays, an entrance of stone with iron ladders above it.
  const br = 0xa98253, st = 0xc9bda6, f = front(k, [[-60.09, -893.63], [-63.9, -893.51], [-64.51, -894.27], [-66.94, -894.29], [-67.72, -893.38], [-71.68, -893.27], [-72.44, -894.18], [-74.57, -894.21], [-75.34, -893.3], [-79.15, -893.17]], 14.6, [[1.7, st, CUT], [14.6, br, B]]), t = { trim: st, frame: 0x4a3c30 };
  f.panels.forEach((q, i) => { const m = q.l / 2, c = i === 2 || i === 6, w = c ? 1.3 : i % 2 && i !== 3 && i !== 5 ? 0.6 : 1.05; for (const y of [2.2, 5.4, 8.5, 11.6]) { if (i === 4) { if (y > 3) q.win(1.0, y, 0.75, 1.7, t).win(q.l - 1.0, y, 0.75, 1.7, t); } else q.win(m, y, w, 1.95, { ...t, on: (i * 3 + y * 2) % 7 < 1.2 }); } if (i !== 4) q.win(m, 0.4, w, 0.85, { rows: [] }); });
  { const q = f.panels[4], m = q.l / 2; q.box(m, 0, 2.3, 4.3, 0.14, st, CUT); const S = q.go(m, 0.16); S.box(0, 1.6, 0, 0.05, 2.7, 1.3, 0x2f2a26); S.box(0.03, 1.8, 0, 0.05, 1.9, 0.9, 0x33424b, M.WINDOW); S.box(0.1, 4.35, 0, 0.5, 0.25, 2.6, st, CUT); for (const y of [5.1, 8.2, 11.3]) { S.box(0.5, y, 0, 1.0, 0.07, 2.6, INK); for (let j = 0; j <= 12; j++) S.box(1.0, y + 0.45, -1.3 + j * 0.217, 0.025, 0.85, 0.025, INK); S.box(1.0, y + 0.88, 0, 0.04, 0.04, 2.6, INK); if (y < 11) for (const e of [-0.28, 0.28]) S.beam([0.7, y, -0.9 + e], [0.7, y + 3.1, 0.6 + e], 0.05, INK); } }
  f.course(1.65, 1.85, 0.09, st).course(4.75, 4.92, 0.06, st).course(11.0, 11.12, 0.05, st).cornice(13.7, 0.9, 0.4, 0x8a6a44, 0.45); f.done();
}
export function l859(k: Kit) {
  // Grey stone, 1889: a red door under an arch up a high stair, beside it a bay of metal in blue green, red and cream.
  const st = 0xa59c8c, hi = 0xb4ab9a, tq = 0x8fb3b0, rd = 0x8e3a36, f = front(k, [[-90.46, -888.54], [-93.66, -888.41], [-94.42, -889.33], [-96.7, -889.2], [-97.48, -888.14]], 10.6, [[10.6, st, H]]), [m, ...bay] = f.panels;
  bay.forEach((q, i) => { q.paint([2.3, st, H], [9.5, tq, 0], [10.6, tq, 0]); const w = q.l * 0.66; for (const y of [3.2, 6.6]) q.win(q.l / 2, y, w, 2.3, { frame: 0x3f7f86, rows: [], sill: false, on: i === 1 && y > 5 }); q.win(q.l / 2, 0.8, w, 1.2, { frame: 0x3f7f86, rows: [] }); for (const y of [2.55, 5.8, 9.55]) { q.box(q.l / 2, y, q.l * 0.92, 0.5, 0.04, 0xd9d4c2, 0); const n = Math.max(1, Math.round(q.l / 0.55)); for (let j = 0; j < n; j++) q.box((q.l * (j + 0.5)) / n, y + 0.1, 0.28, 0.3, 0.07, j % 2 ? 0x3f7f86 : rd, 0); } });
  m.door(1.7, 2.4, 1.35, 2.6, rd, { arch: 'round', ring: 0.36, trim: hi, leaves: 2 }).win(1.7, 6.9, 0.85, 1.5, { trim: hi, frame: 0x3f7f86, head: 0.24 }).stoop(1.7, 1.6, 2.4, { color: rd, run: 2.8 }); m.box(1.6, 9.55, 3.0, 0.5, 0.06, 0xd9d4c2, 0); f.course(5.6, 5.75, 0.06, hi, 0, 1).cornice(10.1, 0.5, 0.35, tq, 0.35); f.done();
}
/** 863 and 865: tall narrow wooden flats with white boards on the upper floors, a red door in stone below on the one, brown brick on the other. */
export function l863(k: Kit) {
  const wh = 0xd9d8d0; for (const [pts, foot, code, dr] of [[[[-106.57, -893.08], [-112.83, -893.14]], 0xb3aa98, CUT, 0xb8302a], [[[-113.9, -893], [-121.21, -892.75]], 0x96704e, B, 0x7d5a3c]] as [XZ[], number, number, number][]) {
    const f = front(k, pts, 12.4, [[3.9, foot, code], [12.4, wh, BD]]), q = f.panels[0], t = { frame: INK, trim: wh }, l = q.l; q.oriel(0.4, 3.9, 0, 11.8, 0.7, wh, BD, (w, i) => { w.paint([3.9, foot, code], [12.4, wh, BD]); for (const y of [1.2, 4.9, 8.4]) w.win(w.l / 2, y, i === 1 ? 1.35 : 0.6, 2.1, { ...t, on: i === 1 && y < 2 && dr > 0x900000 }); }, { foot: 0, slant: 0.7 }); q.door(l - 1.3, 0.8, 1.1, 2.4, dr, { head: 0.24, trim: 0xcfc6b4 }).stoop(l - 1.3, 1.5, 0.8, { color: 0x6d665c }); for (const y of [4.9, 8.4]) q.win(l - 1.3, y, 0.95, 2.0, t); f.course(3.85, 4.05, 0.08, wh).course(11.9, 12.4, 0.22, wh); bush(q, 0.3, 3.8, 1.5, 1.2, 0x3a5a32); f.done(); }
}
export function l869(k: Kit) {
  // Orange brown brick, 1891: a black metal bay upstairs, a wide window below it, a black door, a cornice striped in black and white.
  const br = brick(0x9e6542), f = front(k, [[-121.97, -893.52], [-128.67, -893.42]], 8.4, [[1.2, 0x9c5a40, B], [8.4, br, B]]), q = f.panels[0], t = { frame: INK, trim: 0xc2a582 }; q.win(2.3, 1.4, 2.4, 2.2, { ...t, cols: 3, rows: [0.7], head: 0.24, on: true }).door(5.4, 0.9, 1.15, 2.6, INK, { head: 0.24, trim: 0xc2a582 }).win(5.4, 4.9, 0.95, 2.0, { ...t, head: 0.24 }).stoop(5.4, 1.5, 0.9, { run: 0.9, color: INK });
  q.oriel(0.7, 4.0, 4.5, 7.3, 0.75, 0x2f3032, 0, (w, i) => w.win(w.l / 2, 4.9, w.l * 0.72, 1.95, { frame: 0xcfcabd, cols: i === 1 ? 2 : 1, sill: false }), { foot: 0.6, slant: 0.6, capColor: 0x2a2b2d }); f.course(1.15, 1.3, 0.06, 0xc2a582).cornice(7.5, 0.9, 0.4, INK, 0.36); for (let i = 0; i < 12; i++) q.box(0.35 + i * 0.55, 7.75, 0.16, 0.42, 0.36, 0xd9d6cc, 0); f.done();
}

/** Iron fences along both sidewalks, open before every door. */
export function lillFence(k: Kit) {
  // Without leaves: the stairs begin right behind the fence.
  const at = (z: number, ...xs: number[]) => xs.map((x): XZ => [x, z]);
  ironFence(k, [[45, -918.6], [1.6, -918.4]], { h: 1.2, gap: 1.6, gates: at(-918.5, 44.2, 32.9, 23.6, 8.2), leaves: false }); ironFence(k, [[-0.2, -918.4], [-37, -917.4]], { h: 1.2, gap: 1.6, gates: at(-918, -1.7, -8.8, -15.3, -23.8, -31.4), leaves: false }); ironFence(k, [[-45.4, -916.9], [-60, -916.4]], { h: 1.2, gap: 1.7, gates: at(-916.6, -50.8, -54.1), leaves: false });
  ironFence(k, [[-122, -914.6], [-167.8, -914.1]], { h: 1.1, gap: 1.7, gates: at(-914.4, -127.9, -131.5, -142.5, -148.5, -165.6), leaves: false });
  ironFence(k, [[43.8, -897.7], [16.6, -897.3]], { h: 1.2, gap: 1.6, gates: at(-897.5, 38.4, 26.8, 22.6), leaves: false }); ironFence(k, [[-7.8, -896.7], [-51.8, -896]], { h: 1.2, gap: 1.6, gates: at(-896.3, -13.1, -17, -33.2, -40, -42.7, -45.4, -48), leaves: false }); ironFence(k, [[-52.4, -895.9], [-58.6, -895.8]], { h: 0.95, gap: 1.8, gates: at(-895.9, -57.3), leaves: false }); ironFence(k, [[-90.4, -895.4], [-97.6, -895.4]], { h: 1.2, gap: 1.6, gates: at(-895.4, -92.2), leaves: false });
}
