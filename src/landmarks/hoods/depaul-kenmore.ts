import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { brick, bush } from './depaul-parts';
import { front } from './goldcoast-kit';
import { ironFence } from './parts';

/** North Kenmore Avenue from Webster to Belden, the west side, across from Byrne Hall, after the county's photos of 2008 and others of 2021. */
const B = M.BRICK, H = M.HEWN, CUT = M.CONCRETE, SH = M.SHINGLE, W = 0xd8d3c6, INK = 0x2a2d30;

export function k2206(k: Kit) {
  // Red brick: a square bay with a wide arched window, black doors under a flat black canopy, a low garden wall of brick.
  const br = brick(0x9a4a3a), f = front(k, [[-403.63, -221.38], [-403.31, -223.35], [-401.79, -223.19], [-402.06, -227.76]], 9.3, [[9.3, br, B]]), [m, , b] = f.panels, t = { trim: W, frame: INK };
  m.door(1.0, 1.0, 1.35, 2.6, INK, { leaves: 2, frame: INK }).win(1.0, 5.2, 0.85, 2.0, { ...t, head: 0.24 }).stoop(1.0, 1.7, 1.0, { color: W }); b.win(2.3, 1.35, 2.7, 2.5, { ...t, arch: 'seg', cols: 3, rows: [0.7], ring: 0.24, on: true }).win(2.3, 5.1, 2.5, 2.2, { ...t, arch: 'seg', cols: 3, rows: [0.7], ring: 0.26 });
  m.box(1.0, 3.85, 1.95, 0.35, 1.35, INK, 0); f.course(0.9, 1.05, 0.06, W).course(4.6, 4.78, 0.05, W).cornice(8.2, 1.1, 0.42, INK, 0.45); f.done();
}
export function k2214(k: Kit) {
  // Buff brick, a slanted bay through three floors, round heads on the top windows, a deep arched doorway at the right.
  const br = brick(0xb9965c), st = 0xc7bb9f, f = front(k, [[-405.46, -240.75], [-404.22, -242.26], [-404.21, -243.94], [-404.97, -244.86], [-405.09, -247.91]], 12.5, [[1.5, 0x9c9384, H], [12.5, br, B]]), m = f.panels[3], t = { trim: st, frame: INK };
  f.panels.slice(0, 3).forEach((q, i) => { const w = [0.9, 1.05, 0.62][i]; q.win(q.l / 2, 0.3, w, 0.8, { rows: [] }).win(q.l / 2, 1.95, w, 2.2, { ...t, head: 0.22, on: i === 1 }).win(q.l / 2, 5.45, w, 2.15, { ...t, head: 0.22 }).win(q.l / 2, 8.85, w, 2.2, { ...t, arch: 'round', ring: 0.16 }); });
  m.door(1.5, 1.5, 1.7, 2.9, 0x4c3426, { arch: 'round', ring: 0.3, trim: br, leaves: 2 }).win(1.5, 5.45, 0.95, 2.1, { ...t, head: 0.22 }).win(1.5, 8.85, 0.9, 2.1, { ...t, arch: 'round', ring: 0.16 }).stoop(1.5, 1.9, 1.5, { color: 0xb9ae98 });
  f.course(1.45, 1.62, 0.08, st).course(4.85, 5.05, 0.06, st).course(8.25, 8.45, 0.06, st).cornice(11.45, 1.05, 0.45, 0x5d554a, 0.4); f.done();
}
export function k2218(k: Kit) {
  // Smooth limestone: a steep gable with curved shoulders, a slanted bay, a porch with a rounded balcony; at the left a lower wing with a bronze bay over a garage.
  const st = 0xc6b493, hi = 0xd0c0a2, bz = 0x2f2a28, sl = 0x5d646d, f = front(k, [[-405.8, -255.53], [-405.91, -260.41], [-407.9, -260.28], [-408.03, -262.72]], 7.8, [[7.8, st, CUT]]), [m, , r] = f.panels, t = { trim: hi, frame: bz };
  m.oriel(0.45, 3.75, 0, 7.3, 0.75, st, CUT, (q, i) => { const c = i === 1, w = c ? 1.45 : 0.62; q.win(q.l / 2, 0.25, w, 0.75, { rows: [] }).win(q.l / 2, 1.8, w, 2.35, { ...t, rows: [], on: c }).win(q.l / 2, 5.0, w, 1.95, { ...t, rows: [] }); }, { foot: 0, slant: 0.62, capColor: hi });
  m.gable(-0.05, 4.93, 7.8, 12.6, st, CUT, { trim: hi, roof: sl, back: 9, over: 0.12, tip: true }).win(2.44, 8.5, 0.85, 1.7, { arch: 'round', ring: 0.18, trim: hi, frame: bz, on_: true }).win(1.45, 8.4, 0.5, 0.95, { ...t, rows: [], on_: true }).win(3.43, 8.4, 0.5, 0.95, { ...t, rows: [], on_: true });
  for (const s of [-1, 1]) m.box(2.44 + s * 2.35, 7.8, 0.35, 0.9, 0.12, hi); r.win(1.2, 5.2, 0.8, 1.6, { ...t, rows: [] }).door(1.2, 1.5, 1.3, 2.6, 0x2d4038, { leaves: 2 }).portico(1.1, 2.5, 2.1, 1.5, 4.1, hi, { top: 'flat', r: 0.18 }).stoop(1.1, 1.9, 1.5, { x: 2.1, color: hi, walls: true, iron: false }); r.balcony(-0.1, 2.35, 4.85, 2.1, hi, { stone: true, h: 0.5 });
  f.course(1.3, 1.48, 0.07, hi, 0, 1).course(4.45, 4.62, 0.05, hi, 0, 1); bush(m, 0.3, 4.4, 1.7, 0.7); f.done();
  // The wing, which the map lacks: garage with a terrace at the walk, the house behind it.
  const p = k.at(-411.5, -251.7, 0), S = p.draw, w = 6.3; S.box(-6, 4.1, 0, 12, 8.2, w, st, CUT, 'b'); S.box(4.2, 1.6, 0, 8.6, 3.2, w, st, CUT, 'b'); p.block([[-12, -w / 2], [0, -w / 2], [0, w / 2], [-12, w / 2]], -0.5, 8.2); p.block([[-0.1, -w / 2], [8.5, -w / 2], [8.5, w / 2], [-0.1, w / 2]], -0.5, 3.2);
  S.box(8.53, 1.3, 0, 0.08, 2.5, 4.9, bz); for (let i = 0; i < 4; i++) S.box(8.58, 2.25, -1.8 + i * 1.2, 0.04, 0.4, 0.95, 0x46525a, M.GLASS); for (const y of [0.7, 1.25, 1.8]) S.box(8.58, y, 0, 0.03, 0.05, 4.8, 0x1b1817); S.box(4.2, 3.3, 0, 8.8, 0.22, w + 0.2, hi, CUT, 'b');
  for (let i = 0; i <= 20; i++) S.box(8.35, 3.85, -w / 2 + (w * i) / 20, 0.03, 0.9, 0.03, 0x1f2325); S.box(8.35, 4.32, 0, 0.06, 0.05, w, 0x1f2325); for (let i = 0; i < 6; i++) S.ball(7.7, 3.7, -2.5 + i, 0.45, 0.5, 0.6, 6, 0x4a6f3a, M.FOLIAGE);
  S.box(0.35, 6.0, 0.35, 0.8, 2.9, 3.4, bz); S.box(0.77, 6.0, 0.35, 0.04, 1.9, 2.8, 0x2c3842, M.GLASS); for (const z of [-0.6, 0.35, 1.3]) S.box(0.8, 6.0, z, 0.05, 1.9, 0.09, bz); S.tri([0.02, 8.2, 2.6], [0.02, 8.2, -1.9], [0.02, 11.3, 0.35], st, CUT); S.quad([0.1, 8.15, 2.7], [0.1, 11.4, 0.35], [-9, 11.4, 0.35], [-9, 8.15, 2.7], sl, SH, true); S.quad([0.1, 11.4, 0.35], [0.1, 8.15, -2], [-9, 8.15, -2], [-9, 11.4, 0.35], sl, SH, true); S.box(0.06, 9.4, 0.35, 0.04, 1.1, 0.8, 0x2c3842, M.GLASS);
}
export function k2220(k: Kit) {
  // A house of about 1970: dark brown brick without windows, a white strip, two tall panes at the right, a brick wall before the court.
  const br = brick(0x674a3e), f = front(k, [[-407.26, -263.32], [-406.64, -263.92], [-406.48, -265.44], [-406.93, -265.75], [-407.07, -268.04], [-406.15, -268.03], [-406.15, -269.41]], 8, [[8, br, B]]);
  const w = f.panels[4]; w.paint([8, 0xdedbd2, CUT]).win(1.6, 1.3, 1.25, 2.9, { frame: INK, rows: [], sill: false, on: true }).win(1.6, 5.1, 1.25, 2.2, { frame: INK, rows: [0.6], sill: false }); f.panels[2].door(0.75, 0.2, 1.0, 2.3, 0x4a3a30); f.course(7.8, 8, 0.05, 0x8c867a); f.done();
}
export function k2222(k: Kit) {
  // Orange brown brick on a limestone floor, a square bay, a grey cornice, a porch with grey green columns and a wide stair.
  const br = brick(0xa06c4c), st = 0xc9bfaa, gr = 0x7f8d84, f = front(k, [[-403.69, -270.9], [-403.81, -274.57], [-405.19, -274.58], [-405.32, -277.17]], 12, [[4.6, st, CUT], [12, br, B]]), [b, s, m] = f.panels, t = { trim: st, frame: 0x8f8f86 };
  b.win(1.84, 0.35, 1.5, 0.8, { rows: [] }).win(1.84, 1.9, 1.9, 2.2, { ...t, cols: 2, on: true }).win(1.84, 5.5, 1.9, 2.1, { ...t, cols: 2, head: 0.24 }).win(1.84, 8.7, 1.9, 1.95, { ...t, cols: 2, head: 0.24 }); for (const y of [1.9, 5.5, 8.7]) s.win(0.7, y, 0.55, 2, t); m.win(1.3, 5.5, 1.05, 2.1, { ...t, head: 0.24 }).win(1.3, 8.7, 1.05, 1.95, { ...t, head: 0.24 }).door(1.3, 1.6, 1.3, 2.6, 0x8f6236);
  m.portico(1.2, 2.7, 1.3, 1.6, 4.35, gr, { top: 'flat', r: 0.14 }).stoop(1.2, 1.9, 1.6, { x: 1.3, run: 1.7, color: st, walls: true }); f.course(1.45, 1.62, 0.08, st).course(4.55, 4.75, 0.09, st).course(8.1, 8.25, 0.05, st).cornice(11, 1, 0.55, 0x6f675a, 0.45); f.done();
}
export function k2228(k: Kit) {
  // Flats of dark brown brick round a narrow court: white sashes in threes, small white stones in the wall.
  const br = brick(0x6e4c3e), wh = 0xd9d6cc, f = front(k, [[-404.21, -282.8], [-404.48, -287.07], [-407.07, -286.94], [-407.2, -290.44]], 11.6, [[1.1, 0x7d6a5c, B], [11.6, br, B]]), [a, s, m] = f.panels, t = { frame: wh, trim: 0x9a8c7c };
  for (const y of [2.05, 5.2, 8.35]) { a.win(2.14, y, 2.9, 1.7, { ...t, cols: 4, on: y === 5.2 }); s.win(1.3, y, 0.9, 1.6, t); m.win(1.75, y, 2.0, 1.7, { ...t, cols: 3 }); for (const u of [0.35, 3.93]) a.box(u, y + 2.1, 0.2, 0.2, 0.04, wh); } a.win(2.14, 0.15, 2.9, 0.85, { ...t, cols: 4, rows: [] }); m.win(1.75, 0.15, 1.6, 0.8, { ...t, cols: 2, rows: [] });
  f.course(11.35, 11.6, 0.06, 0xb7ab98).course(1.05, 1.2, 0.05, 0xb7ab98); a.box(2.14, 11.6, 1.8, 0.5, 0.2, br, B, -0.2); f.done();
}
export function k2230(k: Kit) {
  // Brown brick with a slanted bay, stone lintels, a grey cornice; a flat green porch before a wooden door.
  const br = brick(0x80604c), st = 0xbfb39c, gr = 0x55705c, f = front(k, [[-405.36, -292.11], [-404.13, -293.01], [-404.11, -295], [-405.62, -296.53], [-405.7, -299.27]], 12.1, [[1.4, 0xa89c88, H], [12.1, br, B]]), m = f.panels[3], t = { trim: st, head: 0.26 };
  f.panels.slice(0, 3).forEach((q, i) => { const w = [0.75, 1.25, 1.0][i]; q.win(q.l / 2, 0.3, w, 0.75, { rows: [] }); for (const y of [1.8, 5.3, 8.6]) q.win(q.l / 2, y, w, 2.15, { ...t, on: i === 1 && y < 5 }); });
  m.win(1.4, 5.3, 1.0, 2.1, t).win(1.4, 8.6, 1.0, 2.1, t).door(1.4, 1.5, 1.35, 2.5, 0x99683a, { leaves: 2 }).portico(1.4, 2.5, 1.5, 1.5, 4.1, gr, { top: 'flat', r: 0.13 }).stoop(1.4, 1.7, 1.5, { x: 1.5, color: gr, walls: true });
  f.course(1.35, 1.52, 0.08, st).course(4.75, 4.92, 0.05, st).course(8.05, 8.2, 0.05, st).cornice(11.2, 0.9, 0.4, 0x8e8778, 0.45); f.done();
}
export function k2232(k: Kit) {
  // Orange red brick, green sashes: a doorway and a window under rough stone arches, at the right a round pediment with a fan of terra cotta.
  const br = brick(0xa85238), st = 0xcfc4ad, gr = 0x35493f, f = front(k, [[-405.7, -299.27], [-405.85, -306.44]], 11.3, [[1.3, st, H], [11.3, br, B]]), q = f.panels[0], t = { trim: st, frame: gr };
  q.door(1.55, 1.45, 1.5, 2.9, gr, { arch: 'round', ring: 0.36, trim: st, frame: gr }).win(5.05, 1.75, 2.5, 2.6, { ...t, arch: 'round', ring: 0.42, cols: 3, rows: [0.6], on: true }).win(5.05, 0.3, 1.8, 0.7, { rows: [] });
  for (const y of [5.5, 8.5]) q.win(1.55, y, 1.55, 1.95, { ...t, cols: 2, rows: [0.68], head: 0.24 }).win(5.05, y, 2.4, 1.95, { ...t, cols: 3, rows: [0.68], head: 0.3 }).box(1.55, y - 0.55, 1.2, 0.22, 0.05, 0x8e4634).box(5.05, y - 0.55, 1.9, 0.22, 0.05, 0x8e4634);
  { const S = q.go(5.05, -0.18), n = 8, r = 1.6, y = 11.3, P = (i: number, e: number, x: number) => [x, y + Math.sin((Math.PI * i) / n) * e, Math.cos((Math.PI * i) / n) * e]; for (let i = 0; i < n; i++) { S.tri([0.2, y, 0], P(i, r, 0.2), P(i + 1, r, 0.2), 0x9c5a44, CUT); S.quad(P(i, r, 0.3), P(i, r + 0.24, 0.3), P(i + 1, r + 0.24, 0.3), P(i + 1, r, 0.3), st, CUT); S.quad(P(i, r + 0.24, 0.3), P(i, r + 0.24, -0.3), P(i + 1, r + 0.24, -0.3), P(i + 1, r + 0.24, 0.3), st, CUT, true); S.tri(P(i + 1, r, -0.3), P(i, r, -0.3), [-0.3, y, 0], 0x96594a, B); if (i) S.beam([0.22, y + 0.1, 0], P(i, r * 0.92, 0.22), 0.05, 0xb87a5e); } }
  for (const u of [0.2, 3.35, 6.95]) q.box(u, 4.9, 0.28, 6.6, 0.1, br, B); f.course(1.25, 1.42, 0.08, st).course(4.75, 4.95, 0.08, st).course(7.95, 8.1, 0.05, st).cornice(10.8, 0.5, 0.2, 0x8e4634, 0.35); q.stoop(1.55, 2.0, 1.45, { color: st }); bush(q, 3.3, 6.9, 1.2, 0.8); f.done();
}
export function k2240(k: Kit) {
  // Orange red brick, 1888: a bay of three floors with a black cornice and a small gable, an arched window below, stone bands.
  const br = brick(0xa85438), st = 0xcbbfa8, f = front(k, [[-404.97, -321.21], [-404.97, -321.82], [-403.43, -322.72], [-403.41, -326.53], [-405.69, -327.32], [-406.44, -328.08]], 11.8, [[1.3, 0xa99d89, H], [11.8, br, B]]), [, a, b, m] = f.panels, t = { trim: st, frame: INK, head: 0.26 };
  b.win(1.9, 0.3, 1.8, 0.7, { rows: [] }).win(1.9, 1.7, 2.1, 2.5, { arch: 'round', cols: 2, rows: [0.62], ring: 0.22, trim: st, on: true }); for (const y of [5.4, 8.65]) { b.win(1.9, y, 2.1, 2.05, { ...t, cols: 3, rows: [0.7] }); a.win(0.9, y, 0.7, 2.05, t); m.win(1.2, y, 0.95, 2.05, t); } a.win(0.9, 1.8, 0.7, 2.2, t);
  m.door(1.2, 1.4, 1.2, 2.55, 0x7d4a2a, t).stoop(1.2, 1.6, 1.4, { x: 1.3, color: st }); for (const y of [4.7, 5.15, 7.9]) f.course(y, y + 0.15, 0.06, st); f.cornice(10.85, 0.95, 0.42, INK, 0.4); b.gable(0.6, 3.2, 11.8, 13.2, INK, SH, { trim: INK, back: 1.6, over: 0.35 }); f.done();
}
export function k2244(k: Kit) {
  // Flats of 1926, tan orange brick on limestone: a round bay at each end, a stone doorway with a wreath in the middle.
  const br = brick(0xbb7c52), st = 0xcdc3b0, f = front(k, [[-406.59, -328.54], [-405.36, -329.45], [-405.35, -331.12], [-406.56, -332.19], [-406.81, -338.9], [-405.58, -340.27], [-405.72, -341.79], [-406.78, -342.87]], 11.9, [[1.5, st, CUT], [11.9, br, B]]), m = f.panels[3], t = { trim: st, frame: INK };
  f.panels.forEach((q, i) => { if (i === 3) return; const c = i === 1 || i === 5, w = c ? 1.15 : 0.7; q.win(q.l / 2, 0.35, w, 0.75, { rows: [] }).win(q.l / 2, 1.9, w, 2.1, { ...t, head: 0.3, on: i === 1 }).win(q.l / 2, 5.4, w, 2.0, { ...t }).win(q.l / 2, 8.6, w, 1.9, { ...t }); });
  m.door(3.35, 0.9, 1.4, 2.6, 0x7a4a2c, { leaves: 2 }).portico(3.35, 2.2, 0.45, 0.9, 3.7, st, { top: 'flat', r: 0.14 }).stoop(3.35, 2.0, 0.9, { x: 0.9, color: st, walls: true }); { const S = m.go(3.35, 0.2); S.tube([[0, 4.75, 0], [0.12, 4.75, 0]], [0.42, 0.42], 10, st, CUT); }
  for (const u of [1.1, 5.6]) m.win(u, 1.9, 0.95, 2.0, { ...t, head: 0.3 }); for (const u of [1.7, 5.0]) m.win(u, 5.6, 0.95, 1.9, t).win(u, 8.7, 0.95, 1.8, t); f.course(1.45, 1.65, 0.08, st).course(4.75, 4.9, 0.05, st).course(11.05, 11.2, 0.05, st).course(11.65, 11.9, 0.1, st); f.done();
}
export function k2248(k: Kit) {
  // Two floors of thin split stone, a wide arched window, black double doors at the right.
  const st = 0xa39679, hi = 0xb4a88c, f = front(k, [[-406.74, -347.9], [-406.73, -348.35], [-405.81, -349.11], [-405.79, -351.7], [-406.85, -352.62], [-406.83, -355.36]], 8.5, [[8.5, st, M.ROCK]]), [, a, b, c, m] = f.panels, t = { trim: hi, frame: INK };
  b.win(1.3, 1.5, 2.0, 2.3, { ...t, arch: 'round', cols: 2, rows: [0.6], ring: 0.2, on: true }).wins(0.15, 2.45, 2, 5.2, 0.9, 2.0, t); for (const q of [a, c]) q.win(q.l / 2, 5.2, 0.6, 2.0, t).win(q.l / 2, 1.8, 0.55, 2.0, t); m.win(1.4, 5.3, 1.25, 1.8, { ...t, rows: [0.68] }).door(1.4, 1.3, 1.6, 2.4, INK, { ...t, leaves: 2 }).stoop(1.4, 1.9, 1.3, { x: 1.2, color: hi, walls: true });
  f.course(4.6, 4.75, 0.06, hi).course(8.3, 8.5, 0.08, hi); f.done();
}

/** Fences along the sidewalk: brick with iron at 2206, a high brick wall at 2220, plain iron for the others. */
export function kenmoreFence(k: Kit) {
  const at = (x: number, ...zs: number[]) => zs.map((z): XZ => [x, z]);
  { const p = k.wall(-401.9, -224.4, -402.0, -231.6), S = p.draw; S.box(0, 0.45, 0, 0.3, 1.1, 7.2, 0x8a4538, B, 'b'); S.box(0, 1.03, 0, 0.38, 0.08, 7.3, 0xc9bfaa, CUT, 'b'); for (let i = 0; i <= 28; i++) S.box(0, 1.35, -3.6 + (7.2 * i) / 28, 0.03, 0.6, 0.03, 0x1f2325); S.box(0, 1.65, 0, 0.05, 0.05, 7.2, 0x1f2325); p.block([[-0.15, -3.6], [0.15, -3.6], [0.15, 3.6], [-0.15, 3.6]], -0.3, 1.65); }
  { const p = k.wall(-402.75, -263.3, -402.85, -267.6), S = p.draw; S.box(0, 0.85, 0, 0.3, 1.9, 4.3, 0x5f463c, B, 'b'); p.block([[-0.15, -2.15], [0.15, -2.15], [0.15, 2.15], [-0.15, 2.15]], -0.3, 1.8); for (let i = 0; i < 5; i++) S.ball(0.55, 0.35, -1.7 + i * 0.85, 0.35, 0.5, 0.42, 6, 0x4a6f3a, M.FOLIAGE); }
  ironFence(k, [[-402.2, -240.4], [-402.4, -248.2]], { h: 1.1, gap: 1.6, gates: at(-402.35, -246.5) }); ironFence(k, [[-402.5, -255.4], [-402.7, -262.9]], { h: 0.8, gap: 1.8, gates: at(-402.65, -261.4) }); ironFence(k, [[-402.85, -269.4], [-403.4, -307]], { h: 1.1, gap: 1.6, gates: at(-403, -275.8, -289, -298, -300.8) });
  ironFence(k, [[-403.35, -347.8], [-403.6, -355.6]], { h: 1.1, gap: 1.6, gates: at(-403.6, -354) });
}
