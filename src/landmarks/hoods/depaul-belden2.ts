import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { brick, bush } from './depaul-parts';
import { front } from './goldcoast-kit';
import { ironFence } from './parts';

/** West Belden Avenue west of Fremont, the south side, and North Clifton Avenue below it, after the county's photos of 2008 and others of 2010 to 2026. */
const B = M.BRICK, H = M.HEWN, CUT = M.CONCRETE, SH = M.SHINGLE, W = 0xd8d3c6, INK = 0x2a2d30;

export function b911(k: Kit) {
  // Grey stone under a slate mansard: arches below, a bay of green copper above the window.
  const st = 0xa9a08e, hi = 0xb8af9c, cu = 0x7d9389, f = front(k, [[-133.18, -386.25], [-134.09, -386.26], [-134.23, -387.18], [-136.83, -387.04], [-136.83, -386.13], [-139.42, -386.15]], 8.6, [[8.6, st, H]]), b = f.panels[2], m = f.panels[4], t = { trim: hi, frame: INK };
  b.win(1.3, 1.7, 1.75, 2.5, { arch: 'round', ring: 0.28, trim: hi, frame: 0x6d5a48, on: true }).win(1.3, 0.35, 1.3, 0.75, { rows: [] }).oriel(0.02, 2.58, 4.9, 8, 0.6, cu, 0, (q, i) => q.win(q.l / 2, 5.35, q.l * (i === 1 ? 0.8 : 0.6), 2, { frame: 0x5d7269, sill: false, rows: [0.72] }), { foot: 0.7, slant: 0.4, capColor: 0x6c8278 });
  m.door(1.3, 1.45, 1.4, 2.75, 0x4d4a44, { arch: 'round', ring: 0.3, trim: hi, leaves: 2 }).win(1.3, 5.5, 0.85, 1.7, { ...t, head: 0.22 }).stoop(1.3, 1.7, 1.45, { color: hi }); f.course(1.3, 1.48, 0.08, hi).course(4.55, 4.7, 0.06, hi).cornice(8, 0.6, 0.35, 0x7d8a82, 0);
  b.mansard(0, 2.6, 8.6, 11.3, 1.1, 0x565d66, { back: 8, edge: 0x7d8a82 }).dormer(1.3, 9.0, 0.85, 1.3, { wall: 0x6d7a72, x: -0.25 }); m.mansard(0, 2.59, 8.6, 11.3, 0.9, 0x565d66, { back: 8, edge: 0x7d8a82 }).dormer(1.3, 9.0, 0.85, 1.3, { wall: 0x6d7a72, x: -0.2 }); bush(m, -2.2, 0.2, 1.5, 1.1); f.done();
}
export function b913(k: Kit) {
  // Smooth grey limestone, 1907: a round bay through three floors, a doorway with two tall columns and a balustrade.
  const st = 0xb3ada0, hi = 0xc0baac, f = front(k, [[-139.41, -386.92], [-140.17, -387.69], [-142.91, -387.71], [-143.69, -386.95], [-146.64, -386.98]], 12.2, [[1.6, st, H], [12.2, st, CUT]]), [a, b, c, m] = f.panels, t = { trim: hi, frame: INK };
  for (const y of [1.95, 5.5, 8.9]) { b.win(1.37, y, 1.9, 2.15, { ...t, rows: [0.7], on: y > 8 }); for (const q of [a, c]) q.win(q.l / 2, y, 0.66, 2.15, t); if (y > 3) m.win(1.47, y, y > 8 ? 0.9 : 1.6, 2.0, { ...t, cols: y > 8 ? 1 : 2, arch: y > 8 ? 'round' : undefined, ring: 0.14 }); } b.win(1.37, 0.4, 1.4, 0.8, { rows: [] });
  m.door(1.47, 1.6, 1.4, 2.5, 0x6e4a2e, { leaves: 2 }).portico(1.47, 2.5, 1.1, 1.6, 4.5, hi, { top: 'rail', r: 0.16 }).stoop(1.47, 1.8, 1.6, { x: 1.1, color: hi, walls: true }); f.course(1.55, 1.75, 0.09, hi).course(4.85, 5.05, 0.1, hi).course(8.25, 8.4, 0.07, hi).cornice(11.3, 0.85, 0.4, hi, 0.4); f.done();
}
export function b917(k: Kit) {
  // About 2000: red brick over limestone, a gate under a round arch, French windows with iron balconies.
  const st = 0xd2cab8, f = front(k, [[-146.64, -386.98], [-147.04, -386.98], [-147.03, -388.04], [-148.25, -387.9], [-148.25, -387.6], [-152.98, -387.48], [-152.98, -387.94], [-154.04, -387.94]], 11.3, [[5, st, CUT], [11.3, brick(0x964c40), B]]), a = f.panels[2], m = f.panels[4], t = { trim: st, frame: 0xd9d6cc };
  m.win(1.5, 0.2, 1.9, 2.9, { arch: 'round', ring: 0.22, trim: st, frame: INK, cols: 5, rows: [], glass: 0x1c1f20, sill: false }).wins(0.75, 2.25, 3, 3.75, 0.36, 0.75, { rows: [], frame: INK }).wins(2.9, 4.6, 2, 1.2, 0.7, 2.6, { ...t, cols: 2, rows: [0.33, 0.66] });
  m.win(1.5, 5.7, 1.5, 2.7, { ...t, arch: 'seg', cols: 2, ring: 0.2, on: true }).balcony(0.6, 2.4, 5.65, 0.45, st).win(3.7, 5.7, 1.4, 2.6, { ...t, cols: 2, head: 0.24 }).win(1.5, 9.1, 1.3, 1.3, { ...t, cols: 2 }).win(3.7, 9.1, 1.3, 1.3, { ...t, cols: 2 }); a.win(0.6, 5.7, 0.5, 2.4, t); f.course(4.8, 5.05, 0.12, st).course(8.75, 8.9, 0.05, st).course(11.0, 11.3, 0.14, st); f.done();
}
export function b951(k: Kit) {
  // Flats of 1929: brown red brick, white sashes in threes, stone round the door on the ground floor.
  const br = brick(0x8a4b3e), st = 0xb9ab95, wh = 0xdedbd1, f = front(k, [[-254.99, -384.02], [-257.55, -384.05], [-257.54, -384.81], [-262.02, -384.85]], 11.8, [[2.7, st, CUT], [11.8, br, B]]), [m, , b] = f.panels, t = { trim: st, frame: wh };
  b.win(1.5, 0.75, 2.1, 1.35, { ...t, cols: 2 }).door(3.4, 0.15, 1.2, 2.2, 0x6e4a2e, { head: 0.2, trim: wh }); m.win(1.3, 0.75, 1.3, 1.35, t); for (const y of [3.6, 6.4, 9.2]) { b.win(2.24, y, 3.1, 1.6, { ...t, cols: 4, on: y === 6.4 }); m.win(1.3, y, 0.85, 1.5, t); for (const u of [0.35, 4.13]) b.box(u, y + 1.7, 0.2, 0.2, 0.04, st); }
  f.course(2.6, 2.8, 0.06, st).course(11.6, 11.8, 0.08, st); b.box(2.24, 11.8, 2.2, 0.45, 0.2, br, B, -0.2); f.done();
}
export function b953(k: Kit) {
  // Red brick, three floors: a low slanted bay with a brown roof beside a stone doorway, white sashes, a stepped parapet.
  const br = brick(0x984a3c), st = 0xc4b8a2, wh = 0xdedbd1, f = front(k, [[-262.02, -384.85], [-267.75, -384.89]], 11.6, [[11.6, br, B]]), q = f.panels[0], t = { trim: st, frame: wh };
  q.oriel(0.5, 3.6, 0, 4.15, 0.75, br, B, (w, i) => w.win(w.l / 2, 1.7, i === 1 ? 1.5 : 0.62, 1.75, { ...t, cols: i === 1 ? 2 : 1, on: i === 1 }), { foot: 0, slant: 0.6, cone: 0.9, roof: 0x7a4e3c, capColor: st }); q.door(4.7, 1.3, 1.15, 2.4, 0x4a2e26).portico(4.7, 1.8, 0.7, 1.3, 3.9, st, { top: 'flat', r: 0.14 }).stoop(4.7, 1.5, 1.3, { x: 0.8, color: st });
  for (const y of [5.3, 8.4]) q.win(1.3, y, 0.95, 1.7, t).win(3.9, y, 2.0, 1.7, { ...t, cols: 2 }); f.course(4.75, 4.9, 0.05, st).course(10.6, 10.75, 0.06, st).course(11.4, 11.6, 0.08, st); f.done();
}
/** 955, 957 and 959: three houses of 1887 in dark red brick. Gables with twin arches, round windows below; the last two share one wide arch over their doors. */
export function b955(k: Kit) {
  const br = brick(0x914a3d), dk = 0x4a3230, sl = 0x575c64, w0 = 0x9a5a48;
  const a = front(k, [[-268.38, -383.82], [-273, -383.79]], 8.4, [[8.4, br, B]]), b = front(k, [[-273, -383.79], [-278.43, -383.76]], 8.4, [[8.4, br, B]]), c = front(k, [[-279.2, -383.3], [-283.92, -383.35]], 8.4, [[8.4, br, B]]), t = { trim: w0, frame: dk };
  const top = (q: typeof a.panels[0], u0: number, u1: number) => { const m = (u0 + u1) / 2; q.gable(u0, u1, 8.4, 11.9, br, B, { trim: dk, roof: sl, back: 8, over: 0.2, tip: true }); for (const s of [-0.62, 0.62]) q.win(m + s, 8.6, 0.85, 1.6, { arch: 'round', ring: 0.12, trim: w0, frame: 0xcfcabf, on_: true }); };
  { const q = a.panels[0]; q.door(0.75, 1.3, 1.1, 2.5, INK, { head: 0.2, trim: w0 }).win(3.1, 1.4, 1.9, 2.3, { arch: 'round', ring: 0.26, trim: w0, frame: dk, cols: 2 }).win(0.9, 5.2, 0.95, 2.1, t).win(3.1, 5.2, 1.0, 2.1, t).stoop(0.75, 1.3, 1.3, { color: 0x8c857b }); top(q, 0.9, 4.6); }
  { const q = b.panels[0]; q.win(1.8, 1.4, 2.0, 2.3, { arch: 'round', ring: 0.28, trim: w0, frame: 0xdedbd1, cols: 2, on: true }).win(1.6, 5.2, 1.0, 2.1, t).win(4.3, 5.2, 1.0, 2.1, t).door(4.4, 1.3, 1.0, 2.4, 0x3f7a70, { head: 0.2, trim: w0 }); top(q, 0.1, 3.7); q.stoop(4.55, 1.5, 1.3, { color: 0x6e6862 }); }
  { const q = c.panels[0]; q.door(0.7, 1.3, 1.0, 2.4, 0x8c3230, { head: 0.2, trim: w0 }).win(3.2, 1.4, 1.8, 2.2, { arch: 'round', ring: 0.26, trim: w0, frame: dk, cols: 2 }).win(0.9, 5.2, 0.95, 2.1, t).wins(2.1, 4.3, 2, 5.2, 0.9, 2.1, t); q.mansard(0, 1.9, 8.4, 11.3, 1.1, sl, { back: 8 }).oriel(1.9, 4.6, 8.4, 10.9, 0.45, 0x8b9196, 0, (w, i) => w.win(w.l / 2, 8.8, w.l * (i === 1 ? 0.7 : 0.6), 1.5, { frame: dk, sill: false }), { foot: 0, slant: 0.4, cone: 1.5, roof: sl }); q.go(3.25).box(-2.5, 9.7, 0, 5, 2.4, 2.7, 0x86504a, B, 'b'); q.stoop(0.75, 1.3, 1.3, { color: 0x6e6862 }); }
  // The arch that spans both doors.
  { const q = b.panels[0], S = q.go(5.1, 0.02), n = 8, r = 2.3, h = 1.25, y = 3.7, P = (i: number, e: number, x: number) => [x, y + Math.sin((Math.PI * i) / n) * (h + e), Math.cos((Math.PI * i) / n) * (r + e)]; for (let i = 0; i < n; i++) { S.quad(P(i, 0, 0.12), P(i, 0.3, 0.12), P(i + 1, 0.3, 0.12), P(i + 1, 0, 0.12), w0, B); S.quad(P(i, 0.3, 0.12), P(i, 0.3, 0), P(i + 1, 0.3, 0), P(i + 1, 0.3, 0.12), w0, B); } }
  for (const f of [a, b, c]) { f.course(1.15, 1.3, 0.06, w0).course(4.95, 5.1, 0.05, w0).cornice(7.75, 0.65, 0.3, dk, 0.35); f.done(); }
}
export function b1037(k: Kit) {
  // Orange red brick, three floors, wide windows in four parts beside a door in the middle.
  const br = brick(0xa5563e), st = 0xc4b8a2, f = front(k, [[-412.32, -381.02], [-419.77, -380.87]], 11.8, [[1.2, st, H], [11.8, br, B]]), q = f.panels[0], t = { trim: st, frame: 0x4c4a44 };
  q.door(3.75, 1.2, 1.3, 2.6, INK, { head: 0.3, trim: st, leaves: 2 }); for (const u of [1.6, 5.9]) { q.win(u, 1.6, 2.3, 2.4, { ...t, cols: 3, rows: [0.72], head: 0.3, on: u < 2 }).win(u, 0.2, 1.7, 0.7, { rows: [] }); for (const y of [5.3, 8.5]) q.win(u, y, 2.1, 2.0, { ...t, cols: 2, head: 0.26 }); } for (const y of [5.4, 8.6]) q.win(3.75, y, 0.85, 1.8, t);
  f.course(1.15, 1.32, 0.08, st).course(4.7, 4.88, 0.06, st).course(8.0, 8.15, 0.05, st).cornice(10.8, 1, 0.42, 0x5a4a40, 0.5); q.stoop(3.75, 1.9, 1.2, { color: st }); f.done();
}
export function b1055(k: Kit) {
  // Front painted pale pink, a corner tower under ivy, green double doors behind a white porch with a gable.
  const pk = 0xd3b9a8, wh = 0xdedbd1, f = front(k, [[-462.28, -377.6], [-470.45, -377.52]], 8.9, [[1.1, 0xb8a596, CUT], [8.9, pk, B]]), q = f.panels[0], t = { trim: wh, frame: 0x6f675c };
  q.oriel(0.5, 3.9, 0, 8.9, 0.9, 0x46663a, M.IVY, (w, i) => { if (i === 1) w.win(w.l / 2, 5.3, 1.0, 1.7, t).win(w.l / 2, 1.7, 1.2, 2.0, t); }, { foot: 0, slant: 0.8, cone: 3, roof: 0x5c4540 }); q.win(4.75, 1.6, 0.8, 2.3, { arch: 'round', ring: 0.14, trim: wh, frame: 0x6f675c }).door(6.6, 1.3, 1.5, 2.6, 0x3c5e54, { leaves: 2 });
  q.wins(5.9, 7.3, 2, 5.5, 0.55, 1.5, t).win(4.75, 5.4, 0.8, 1.7, t).portico(6.6, 2.2, 1.3, 1.3, 3.9, wh, { r: 0.08, roof: 0x7a5648 }).stoop(6.6, 1.7, 1.3, { x: 1.3, color: 0x4b4f50 }); f.course(4.6, 4.72, 0.04, wh).cornice(8.1, 0.8, 0.35, wh, 0.4); f.done();
}
export function b1057(k: Kit) {
  // The corner of Seminary: red brick, white sashes under arches, a slanted bay, a grey cornice.
  const br = brick(0x9c493a), wh = 0xdedbd1, f = front(k, [[-470.45, -377.52], [-477.68, -377.42], [-477.81, -379.25], [-482.39, -379.14], [-482.4, -377.15], [-483.47, -377.16]], 9.6, [[0.9, 0xb9b0a0, H], [9.6, br, B]]), m = f.panels[0], b = f.panels[2], t = { trim: W, frame: wh, arch: 'seg' as const };
  m.door(1.4, 1.0, 1.2, 2.6, 0x5a3626, { head: 0.24, trim: W }).win(4.6, 1.5, 1.9, 2.3, { ...t, cols: 2 }).win(1.4, 5.4, 0.95, 2.0, t).win(4.6, 5.3, 1.8, 2.1, { ...t, cols: 2 }).stoop(1.4, 1.6, 1.0, { color: 0xb9b0a0 }); b.win(2.3, 1.5, 2.3, 2.6, { ...t, arch: 'round', cols: 3, rows: [0.55], ring: 0.2, on: true }).win(2.3, 5.2, 2.2, 2.3, { ...t, cols: 3, rows: [0.6] }).wins(0.9, 3.7, 2, 0.15, 0.8, 0.6, { frame: wh });
  f.course(0.88, 1.02, 0.06, W).course(4.7, 4.85, 0.05, W).cornice(8.6, 1, 0.42, 0x8d9290, 0.45); f.done();
}
export function b1121(k: Kit) {
  // Orange red brick, grey lintels and cornice; the black double doors are one floor up, over an iron stair.
  const gr = 0x474b4f, f = front(k, [[-569.27, -376.93], [-573.54, -376.81], [-573.55, -376.2], [-576.14, -376.22]], 10.2, [[10.2, brick(0xb35a40), B]]), [b, , m] = f.panels, t = { trim: gr, frame: INK, head: 0.22 };
  b.win(2.1, 0.35, 2.1, 1.7, { ...t, cols: 2 }).win(2.1, 3.2, 2.0, 2.1, { ...t, cols: 2, on: true }).win(2.1, 6.4, 2.0, 2.0, { ...t, cols: 2 }); m.win(1.3, 6.4, 0.95, 2.0, t).door(1.3, 2.1, 1.35, 2.7, INK, { leaves: 2, head: 0.22, trim: gr }).stoop(1.3, 1.4, 2.1, { x: 1.1, color: 0x34373a });
  f.course(2.35, 2.5, 0.05, W).cornice(9.2, 1, 0.45, gr, 0.42); bush(b, 0.4, 3.9, 1.2, 0.5, 0x6a7a3c); f.done();
}

export function c2225(k: Kit) {
  // Two houses under one roof line, 1891: brown red brick, white lintels, small pediments at both ends, one wooden porch before both doors.
  const wh = 0xe0dcd0, ol = 0x5f6052, f = front(k, [[-579.61, -284.36], [-579.35, -279.01], [-580.26, -279.02], [-580.22, -277.56], [-580.14, -275.97], [-579.37, -275.97], [-579.11, -270.94]], 8.6, [[0.9, 0xb9b0a0, H], [8.6, brick(0x8f4c3a), B]]), [a, , c, d, , e] = f.panels, t = { trim: W, frame: wh, head: 0.28 };
  for (const [q, u, v] of [[a, 1.8, 4.5], [e, 3.3, 0.6]] as const) { q.win(u, 1.4, 1.9, 2.3, { ...t, cols: 2, on: q === a }).win(u, 5.0, 1.9, 2.05, { ...t, cols: 2 }).win(v, 5.0, 0.85, 2.05, t).win(u, 0.2, 1.4, 0.5, { rows: [] }); q.gable(u - 1.3, u + 1.3, 8.6, 9.5, ol, SH, { trim: ol, back: 0.9, over: 0.35, tip: true }); }
  c.door(0.73, 1.0, 1.05, 2.5, 0x3f5148, { on: true }).win(0.73, 5.0, 0.8, 2.05, t); d.door(0.8, 1.0, 1.05, 2.5, wh).win(0.8, 5.0, 0.8, 2.05, t);
  { const S = c.go(1.46), D = 2, w = 5.4; S.box(D / 2, 0.5, 0, D, 1, w, 0xb9b6ac, 0, 'b'); for (const z of [-2.6, -1.62, 1.62, 2.6]) { S.cyl(D - 0.12, z, 1, 3.6, 0.08, 0.08, 7, wh); } S.box(D - 0.1, 3.6, 0, 0.14, 0.26, w, wh); S.quad([D + 0.2, 3.72, w / 2 + 0.2], [D + 0.2, 3.72, -w / 2 - 0.2], [0, 4.5, -w / 2 - 0.2], [0, 4.5, w / 2 + 0.2], 0x6f7468, 0, true); for (const s of [-1, 1]) { S.box(D - 0.12, 1.85, s * 2.11, 0.07, 0.08, 0.98, wh); for (let i = 1; i < 5; i++) S.box(D - 0.12, 1.45, s * (1.62 + i * 0.196), 0.05, 0.8, 0.06, wh); }
    const W3 = (z: number, x: number): [number, number, number] => { const [X, Z] = c.spot(1.46 - z, x), v = f.p.world(X, 1, Z); return [v[0], v[1], v[2]]; }; f.p.floors.quad(W3(w / 2, 0), W3(w / 2, D), W3(-w / 2, D), W3(-w / 2, 0), 0.2, 6); const n = 6; for (let i = 0; i < n; i++) S.box(D + 0.14 + i * 0.27, 0.5 - i * 0.083 - 0.1, 0, 0.27, 1 - i * 0.166 + 0.2, 1.8, 0xb9b6ac, 0, 'b'); const [A, B1, C1] = W3(0, D), [E, F, G1] = W3(0, D + n * 0.27); f.p.floors.ramp(A, B1, C1, E, F - 1, G1, 1.8, 0.3, 6, n); }
  f.course(0.88, 1.02, 0.06, W).course(4.62, 4.74, 0.04, W).cornice(7.7, 0.9, 0.4, ol, 0.4); f.done();
}
export function c2237(k: Kit) {
  // Flats of 1930 in yellow brick: white sashes in threes, small doors on the ground floor, a shallow gable in the parapet.
  const br = 0xb39d70, st = 0xcfc4a8, wh = 0xdedbd1, f = front(k, [[-584.24, -315.48], [-584.15, -308.31]], 11.2, [[11.2, br, B]]), q = f.panels[0], t = { trim: st, frame: wh };
  for (const y of [2.9, 5.7, 8.5]) q.win(1.7, y, 1.5, 1.6, { ...t, cols: 2 }).win(5.4, y, 2.2, 1.6, { ...t, cols: 3, on: y === 5.7 }); q.door(1.3, 0.15, 1.05, 2.15, 0x7a5230, { head: 0.15, trim: st }).door(2.9, 0.15, 1.05, 2.15, 0x7a5230, { head: 0.15, trim: st }).win(5.4, 0.7, 2.0, 1.2, { ...t, cols: 3, rows: [] });
  f.course(2.55, 2.68, 0.05, st).course(10.6, 10.72, 0.05, st).course(11, 11.2, 0.06, st); q.gable(2.4, 4.8, 11.2, 11.9, br, B, { trim: st, back: 0.3, over: 0.06, roof: 0x8d8678 }); f.done();
}
export function c2239(k: Kit) {
  // Brick painted cream pink: brown sashes, panels of open brick, a black iron stair to an orange brown door.
  const pk = 0xd2bfae, bn = 0x3f332d, f = front(k, [[-579.61, -323.21], [-579.63, -320.93], [-581.3, -320.94], [-581.03, -316.98]], 9.6, [[9.6, pk, B]]), [m, , b] = f.panels, t = { frame: bn, trim: 0xdccbbb };
  m.door(1.15, 2.0, 1.15, 2.4, 0x8a5a34, { arch: 'seg', frame: bn, on: true }).win(1.15, 5.9, 0.8, 1.75, { ...t, arch: 'seg' }).stoop(1.15, 1.35, 2.0, { x: 1.9, color: 0x34373a }); for (const y of [2.7, 5.95]) { b.win(2.0, y, 2.5, 1.8, { ...t, cols: 3, rows: [], on: y < 3 }); for (let i = 0; i < 9; i++) b.box(0.85 + i * 0.29, y - 0.55, 0.12, 0.26, 0.03, 0xa88f7e); } b.win(2.0, 0.4, 2.2, 1.0, { ...t, cols: 2, rows: [] });
  f.course(1.75, 1.9, 0.05, 0xdccbbb).course(5.0, 5.12, 0.04, 0xdccbbb).cornice(8.55, 1.05, 0.42, 0xb7a896, 0.4); f.done();
}
export function c2241(k: Kit) {
  // Dark brown brick under a shingled mansard, a round bay at the left, a flat porch on white posts at the right.
  const br = brick(0x6e5548), dk = 0x4a3a34, wh = 0xcfc9bb, f = front(k, [[-580.46, -330.54], [-580.62, -329.47], [-581.54, -329.02], [-581.56, -327.2], [-580.5, -326.12], [-580.36, -324.13], [-579.6, -323.82]], 6.4, [[1.2, 0x8a7d70, H], [6.4, br, B]]), t = { trim: 0x9a8878, frame: wh };
  for (const i of [1, 2, 3]) { const q = f.panels[i], w = q.l * 0.62; q.win(q.l / 2, 1.6, w, 2.1, { ...t, on: i === 2 }).win(q.l / 2, 4.55, w, 1.5, t); } const m = f.panels[4]; m.door(1.0, 1.25, 1.1, 2.35, wh, { frame: wh }).win(1.0, 4.5, 0.9, 1.5, t).portico(0.95, 2.4, 1.6, 1.25, 3.7, wh, { top: 'flat', r: 0.1, roof: dk }).stoop(0.95, 1.7, 1.25, { x: 1.6, color: 0x6b4a40 });
  f.course(1.15, 1.3, 0.06, 0x9a8878).cornice(5.85, 0.55, 0.45, dk, 0.4); f.panels[2].mansard(-0.9, 2.7, 6.4, 8.6, 0.8, 0x5c4a42, { back: 7 }); m.mansard(-0.6, 2.1, 6.4, 8.6, 0.7, 0x5c4a42, { back: 7 }).dormer(1.0, 6.75, 0.8, 1.1, { wall: dk, trim: wh, x: -0.1 }); f.done();
}
export function c2245(k: Kit) {
  // Rebuilt: pink brown brick with bands of stone, blue green columns and doors at the left, white sashes of many panes, a railing on the roof.
  const gr = 0x5e7f80, st = 0xd6ccb8, wh = 0xe0ded5, br = brick(0xaf7a62), f = front(k, [[-580.25, -338.46], [-580.27, -335.72], [-581.8, -335.57], [-581.67, -332.07]], 8.8, [[1.1, st, CUT], [8.8, br, B]]), [m, , b] = f.panels, t = { trim: st, frame: wh };
  m.door(1.37, 1.2, 1.7, 2.5, gr, { leaves: 2, frame: gr, on: true }).portico(1.37, 2.7, 1.5, 1.2, 4.1, gr, { top: 'flat', r: 0.13 }).win(1.37, 5.4, 0.95, 2.0, t).stoop(1.37, 1.9, 1.2, { x: 1.5, color: st }); b.win(1.75, 1.7, 2.0, 2.2, { ...t, cols: 4, rows: [0.25, 0.5, 0.75], head: 0.24 }).win(1.75, 5.35, 1.8, 2.1, { ...t, cols: 4, rows: [0.25, 0.5, 0.75], head: 0.24, on: true });
  for (const y of [1.1, 2.4, 4.7, 6.2]) f.course(y, y + 0.13, 0.04, st); f.cornice(7.85, 0.95, 0.42, 0x6e8a88, 0.45); b.balcony(0, 3.5, 8.8, 0.08, wh, { iron: wh, h: 0.8 }); m.balcony(0, 2.74, 8.8, 0.08, wh, { iron: wh, h: 0.8 }); bush(b, 0.1, 3.4, 1.3, 1.0); f.done();
}

/** Iron fences along the sidewalks, open before every door. */
export function beldenFence2(k: Kit) {
  const X = (z: number, ...xs: number[]) => xs.map((x): XZ => [x, z]), Z = (x: number, ...zs: number[]) => zs.map((z): XZ => [x, z]);
  ironFence(k, [[-462.3, -381.4], [-478.5, -381.3]], { h: 1.1, gap: 1.6, gates: X(-381.35, -468.9, -471.9) }); ironFence(k, [[-569, -380.4], [-576.3, -380.4]], { h: 1.1, gap: 1.6, gates: X(-380.4, -574.9) });
  ironFence(k, [[-585.2, -339.2], [-585.1, -323.4]], { h: 1.2, gap: 1.6, gates: Z(-585.15, -337.1, -325.2) }); ironFence(k, [[-585.1, -322.9], [-585, -317.2]], { h: 1.2, gap: 1.5, gates: Z(-585.05, -322) }); ironFence(k, [[-584.6, -306.6], [-584.2, -271]], { h: 1.2, gap: 2, gates: Z(-584.4, -300, -289.5, -277.6) });
}
