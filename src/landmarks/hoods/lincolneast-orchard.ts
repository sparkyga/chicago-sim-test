import { M } from '../../game/art';
import { rect } from '../exteriors/churches';
import type { Kit } from '../exteriors/kit';
import { roofed, type XZ } from '../exteriors/roofs';
import { front, mute } from './goldcoast-kit';
import { B, CUT, H, W, gardenWall, hedge, iron, posts, shrubs } from './lincolneast-kit';

/** The 2200 block of North Orchard Street, house by house after pictures of a street camera from October 2022. Fronts run from the reader's left to the right. */
const SLATE = 0x4b525c, GREEN = 0x3f7566, DARK = 0x24272a;

/** 2206: rose-orange stone on a pale foot, a slanted bay, dormers in a dark mansard, stairs to the door at the right. */
export function n2206(k: Kit) {
  const c = 0xd59c74, hi = 0xe2bd96, f = front(k, [[296.43, -230.12], [297.66, -231.18], [297.67, -233.17], [296.15, -234.09], [296.02, -236.38]], 9.6, [[2.3, hi, CUT], [9.6, c, CUT]]), P = f.panels;
  for (const i of [0, 1, 2]) for (const [y, h] of [[0.55, 1.2], [3.0, 2.5], [6.5, 1.9]]) P[i].win(P[i].l / 2, y, P[i].l * (i === 1 ? 0.84 : 0.5), h, { cols: i === 1 ? 2 : 1, rows: y < 1 ? [] : [0.68], frame: DARK, trim: hi, ring: 0.1, on: i === 1 && y > 5 });
  const q = P[3]; q.door(q.l * 0.55, 2.35, 1.15, 2.6, 0x3a2b24, { ring: 0.16, trim: hi, rows: [] }).win(q.l * 0.55, 6.8, 0.62, 1.4, { ring: 0.14, trim: hi, rows: [], on: true }); { const S = q.go(q.l * 0.55); S.box(0.45, 5.35, 0, 0.9, 0.1, 1.7, 0x4a3a30); S.quad([0.9, 5.4, 0.85], [0.9, 5.4, -0.85], [0, 5.8, -0.7], [0, 5.8, 0.7], 0x5a4638, 0, true); }
  q.stoop(q.l * 0.55, 1.6, 2.35, { color: hi, walls: true, iron: true, x: 0.9 }); f.course(2.3, 2.5, 0.08, hi); f.course(5.9, 6.05, 0.06, hi); f.cornice(9.0, 0.6, 0.4, c); f.done();
  const m = front(k, [[296.43, -230.12], [296.02, -236.38]], 9.6, []).panels[0]; m.mansard(0.1, m.l - 0.1, 9.6, 12.6, 1.3, SLATE, { back: 8, edge: 0x8a5a3a }); m.dormer(2.3, 10.0, 1.9, 1.5, { x: -0.1, wall: 0xb77a52, top: 'flat', n: 2, frame: 0xc79a72, on: true }); m.dormer(4.9, 10.1, 0.9, 1.4, { x: -0.1, wall: 0xb77a52, top: 'flat', frame: 0xc79a72 }); m.box(m.l - 0.35, 9.6, 0.9, 4.2, 0.9, c, B, -3);
  posts(k, [[300.0, -233.4], [300.0, -236.4]], 1.5, hi); posts(k, [[300.0, -230.2]], 1.5, hi);
}
/** 2210: a broad house of pale sandstone. Left a tall hall with one great half-round window, right a low wing with a deep arched porch on short columns. */
export function n2210(k: Kit) {
  const st = 0xd2bf97, hi = 0xdccba6, a: XZ = [300.04, -237.01], b: XZ = [299.56, -249.52], t = 0.57, m: XZ = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], f = front(k, [a, m], 12.4, [[1.2, st, H], [12.4, st, CUT]]), q = f.panels[0], L = q.l, u = L * 0.55;
  q.win(u, 0.3, 2.4, 0.65, { cols: 3, rows: [], sill: false }).win(u, 1.7, 3.6, 2.7, { cols: 3, rows: [0.7], ring: 0.25, trim: hi, on: true }).win(u, 5.5, 3.7, 2.6, { arch: 'round', cols: 3, rows: [], ring: 0.5, trim: hi, fan: true, key: true }).wins(u - 1.7, u + 1.7, 3, 9.4, 0.85, 1.6, { rows: [], trim: hi, on: true }); f.course(1.2, 1.4, 0.1, hi); f.course(4.9, 5.15, 0.14, hi); f.course(8.85, 9.05, 0.1, hi); f.cornice(11.6, 0.8, 0.5, hi, 0.5); f.done();
  { const p = f.p, S = p.draw, z = L / 2; p.frame(); const X = -14; for (const [y0, y1] of [[8.2, 12.3]]) { S.quad([X, y0, -z], [X, y0, z], [X, y1, z], [X, y1, -z], mute(st), CUT); S.quad([X, y0, z], [0.1, y0, z], [0.1, y1, z], [X, y1, z], mute(st), CUT); S.quad([0.1, y0, -z], [X, y0, -z], [X, y1, -z], [0.1, y1, -z], mute(st), CUT); S.quad([X, y1, z], [0.1, y1, z], [0.1, y1, -z], [X, y1, -z], 0x77746c, CUT); p.block(rect(X, 0.1, -z, z), y0 - 0.5, y1); } S.box(-3, 13.4, z - 0.5, 1.6, 2.4, 0.8, mute(st), CUT, 'b'); }
  const g = front(k, [m, b], 8.4, [[1.2, st, H], [8.4, st, CUT]]), w = g.panels[0], v = w.l * 0.45; w.win(v, 1.0, 2.2, 2.9, { arch: 'round', rows: [], glass: 0x1a1716, ring: 0.3, trim: hi, sill: false }); w.door(v, 1.0, 1.2, 2.3, 0x4a2f22, { on_: true, rows: [] }); w.win(v, 5.3, 1.5, 1.9, { cols: 2, rows: [], ring: 0.15, trim: hi, on: true }).win(w.l - 0.8, 2.0, 0.6, 1.5, { rows: [], trim: hi });
  { const S = w.go(v, 0.24), c = mute(hi), N = 8; for (const s of [1, -1]) { for (const e of [1.3, 1.8]) { S.cyl(1.0, s * e, 1.2, 2.55, 0.16, 0.13, 8, c, CUT); S.box(1.0, 2.62, s * e, 0.44, 0.16, 0.44, c, CUT); } S.box(0.6, 0.45, s * 1.55, 1.3, 1.5, 1.05, mute(st), H, 'b'); S.box(0.6, 3.5, s * 1.72, 1.2, 1.62, 1.0, mute(st), CUT, 'b'); } S.box(0.6, 4.4, 0, 1.4, 0.24, 4.7, c, CUT);
    for (let i = 0; i < N; i++) { const q = (j: number, r: number): number[] => [1.21, 2.7 + Math.sin((Math.PI * j) / N) * r, Math.cos((Math.PI * j) / N) * r]; S.quad(q(i, 1.2), q(i, 1.6), q(i + 1, 1.6), q(i + 1, 1.2), c, CUT); const p = q(i, 1.6), t = q(i + 1, 1.6); S.quad([1.2, p[1], p[2]], [1.2, 4.3, p[2]], [1.2, 4.3, t[2]], [1.2, t[1], t[2]], mute(st), CUT); } g.p.frame(); }
  w.stoop(v, 2.0, 1.0, { color: hi, x: 1.2, iron: false }); g.course(4.9, 5.1, 0.1, hi); g.cornice(7.8, 0.6, 0.35, hi); g.done();
  // A hedge behind low iron, and two rough stone posts at the gate.
  hedge(k, [303.0 - 1.1, -237.6], [303.0 - 1.4, -243.6], 1.0, 0.7); hedge(k, [301.5, -247.4], [301.4, -249.4], 1.0, 0.7); posts(k, [[302.1, -244.2], [302.0, -246.9]], 1.7, 0xb09a72, 0.7);
}
/** 2218: a painted cottage of about 1880 with its gable to the street: grey boards, white and black trim, a bay at the left, an arched pair of windows in the gable. */
export function n2218(k: Kit) {
  const c = 0xa7a3a6, hi = 0xf0eee8, f = front(k, [[295.84, -271.59], [295.45, -279.51]], 5.5, [[1.3, 0x7d4a42, B], [5.5, c, W]]), q = f.panels[0], L = q.l, p = f.p;
  q.door(L * 0.72, 1.35, 1.2, 2.6, 0x8a4a2e, { ring: 0.2, trim: hi, arch: 'seg', leaves: 2 }); q.oriel(0.6, 3.9, 1.2, 4.7, 0.8, c, W, (w, i) => { w.win(w.l / 2, 2.1, w.l * (i === 1 ? 0.62 : 0.6), 2.1, { arch: 'round', trim: hi, ring: 0.1, frame: DARK, on: i === 1 }); }, { foot: 0, cap: 1, capColor: hi }); q.box(2.25, -0.3, 3.0, 1.5, 0.75, 0x7d4a42, B); q.stoop(L * 0.72, 1.8, 1.35, { color: 0x8a8378 });
  { const S = q.go(L * 0.72, 0.24); for (const s of [1, -1]) { S.cyl(1.0, s * 0.95, 1.35, 3.9, 0.07, 0.07, 8, hi); S.beam([1.0, 3.5, s * 0.9], [1.0, 3.95, s * 0.35], 0.07, hi); } S.box(0.6, 4.05, 0, 1.3, 0.24, 2.3, hi); S.quad([1.3, 4.17, 1.2], [1.3, 4.17, -1.2], [0, 4.75, -1.2], [0, 4.75, 1.2], SLATE, M.SHINGLE, true); p.frame(); }
  f.course(1.3, 1.45, 0.06, hi); f.done(); p.frame(); const S = p.draw, z = L / 2, Y = 9.4; roofed(p, [0.75, 0], [-17.6, 0], z, 5.35, Y, 0x8d8a84, M.SHINGLE, { over: 0.45, wall: c, wallCode: W });
  for (const s of [1, -1]) { S.beam([0.8, 5.25, s * (z + 0.3)], [0.8, Y + 0.05, 0], 0.24, hi); S.box(0.35, 1.45 + 1.95, s * (z - 0.08), 0.1, 3.9, 0.18, hi, 0, 'k'); S.beam([0.72, 5.6, s * 2.6], [0.72, 7.4, s * 0.9], 0.08, DARK); } S.box(0.72, 7.75, 0, 0.08, 0.1, 2.0, hi); S.cyl(0.72, 0, 8.0, 9.9, 0.06, 0.05, 6, hi);
  for (const s of [0.42, -0.42]) { S.box(0.34, 6.55, s, 0.08, 1.75, 0.74, hi, 0, 'k'); S.quad([0.4, 5.85, s + 0.27], [0.4, 5.85, s - 0.27], [0.4, 7.25, s - 0.27], [0.4, 7.25, s + 0.27], 0x33424a, M.WINDOW); } 
}
/** 2233, 2235 and 2237, one row of about 1890: pale stone and black brick below, orange brick above, green slate with dormers. 2233 and 2237 have pointed Tudor openings in a frame of stone. */
export function trio(k: Kit) {
  const or = 0xc08048, bl = 0x5d5452, st = 0xe0d3b8, y1 = 7.6, one = (pts: XZ[], kind: number) => {
    const f = front(k, pts, y1, [[2.6, st, CUT], [4.35, bl, B], [y1, or, B]]), q = f.panels[0], L = q.l, tudor = (u: number, w: number, y: number, h: number, door: boolean) => {
      const S = q.go(u, 0.02), r = w / 2, T = y + h, rise = 0.42; if (door) { S.quad([0.02, y, r], [0.02, y, -r], [0.02, T - rise, -r], [0.02, T - rise, r], 0x2a201b); S.tri([0.02, T - rise, r], [0.02, T - rise, -r], [0.02, T, 0], 0x2a201b); S.box(0.04, y + 1.05, 0, 0.05, 2.1, w * 0.62, 0x6a3a26, 0, 'k'); S.quad([0.08, y + 1.0, w * 0.2], [0.08, y + 1.0, -w * 0.2], [0.08, y + 1.95, -w * 0.2], [0.08, y + 1.95, w * 0.2], 0x33424a, M.WINDOW); }
      else { S.quad([0.03, y, r], [0.03, y, -r], [0.03, T - rise, -r], [0.03, T - rise, r], 0x33424a, M.WINDOW); S.tri([0.03, T - rise, r], [0.03, T - rise, -r], [0.03, T, 0], 0x33424a, M.WINDOW); for (const s of [r - 0.04, 0, 0.04 - r]) S.box(0.05, y + (h - rise) / 2, s, 0.05, h - rise, 0.06, DARK, 0, 'k'); S.box(0.3, y - 0.05, 0, 0.35, 0.22, w * 0.9, 0x3a3d38); for (let i = 0; i < 4; i++) S.ball(0.3, y + 0.16, r * 0.8 - (i * r * 1.6) / 3, 0.15, 0.17, 0.2, 6, i % 2 ? 0xc0504a : 0x55803f, M.FOLIAGE); }
      // Stone round it, with teeth in the brick.
      for (const s of [1, -1]) { S.beam([0.06, T - rise, s * (r + 0.14)], [0.06, T + 0.14, 0], 0.3, st, CUT); for (let i = 0; i < 4; i++) S.box(0.05, 2.75 + i * 0.4, s * (r + (i % 2 ? 0.34 : 0.22)), 0.08, 0.36, i % 2 ? 0.66 : 0.44, st, CUT, 'k'); } f.p.frame();
    };
    if (kind === 1) { q.win(1.9, 1.3, 2.0, 2.3, { cols: 2, rows: [0.72], ring: 0.3, trim: st, frame: DARK, on: true }); q.door(L - 1.05, 0.5, 1.15, 3.0, 0x5a2a28, { ring: 0.1, trim: st }); q.stoop(L - 1.05, 1.4, 0.5, { color: st, iron: false }); }
    else { tudor(1.15, 1.45, 0.65, 3.1, true); tudor(L - 1.65, 1.7, 1.35, 2.35, false); q.stoop(1.15, 1.6, 0.65, { color: st, iron: false }); }
    for (const u of kind === 1 ? [1.3, 2.5] : [L - 2.3, L - 1.1]) q.win(u, 0.1, 0.8, 0.5, { cols: 2, rows: [], sill: false }); f.course(4.35, 4.6, 0.14, st); const n = 6; for (let i = 0; i < n; i++) q.box((L * (i + 0.5)) / n, 4.1, 0.22, 0.26, 0.1, st);
    q.grid([L * 0.28, L * 0.72], [[5.0, 1.85]], 1.05, { head: 0.32, trim: kind === 2 ? or : 0xd9b483, frame: kind === 0 ? GREEN : DARK, rows: [0.5] }); f.course(y1 - 0.25, y1, 0.22, kind === 1 ? GREEN : st); f.done(); const m = front(k, pts, y1, []).panels[0];
    if (kind === 2) { m.gable(0.05, L - 0.05, y1 + 0.02, y1 + 3.9, 0x5a4334, B, { trim: DARK, roof: 0x55605a, back: 9, over: 0.7 }); m.wins(1.4, L - 1.4, 2, y1 + 0.5, 0.8, 1.35, { on_: true, frame: DARK, ring: 0.1, trim: 0x3a2b22, rows: [0.5] }); } else { m.mansard(0, L, y1, y1 + 3.3, 1.7, 0x55605a, { back: 7, edge: GREEN }); if (kind === 0) m.dormer(L / 2, y1 + 0.55, 2.4, 1.45, { x: -0.35, wall: GREEN, top: 'flat', n: 2, frame: GREEN }); else for (const u of [1.6, L - 1.6]) m.dormer(u, y1 + 0.5, 0.95, 1.4, { x: -0.3, wall: 0x3c5a50, top: 'gable', frame: DARK, on: u < 2 }); }
  };
  one([[320.82, -330.95], [320.95, -324.85]], 0); one([[320.69, -337.1], [320.82, -330.95]], 1); one([[320.55, -342.5], [320.69, -337.1]], 2);
}
/** 2224: plum brick, wide windows framed in yellow stone, an arched door in the middle, four round-headed dormers and a flat gable on a grey mansard. */
export function n2224(k: Kit) {
  const c = 0x8a625c, hi = 0xdfc68e, y1 = 11.2, f = front(k, N2224, y1, [[0.6, hi, CUT], [y1, c, B]]), q = f.panels[0], L = q.l; q.box(L - 0.12, -0.6, 0.25, y1 + 0.6, 1.5, c, B, -1.6); f.p.block([[-1.6, L / 2], [0.2, L / 2], [0.2, -L / 2], [-1.6, -L / 2]], -0.6, y1); const us = [L * 0.17, L * 0.83], rows: [number, number][] = [[1.1, 2.2], [4.7, 2.2], [8.1, 2.1]];
  for (const u of us) for (const [j, [y, h]] of rows.entries()) { q.win(u, y, 2.3, h, { cols: 3, rows: [0.68], ring: 0.28, trim: hi, frame: 0xe8dcc0, on: j === 1 }); q.box(u, y - 0.95, 2.86, 0.75, 0.06, hi); if (j) q.box(u, y, 2.3, 0.7, 0.16, 0x2b2d2f, 0); }
  for (const u of [L / 2 - 1.05, L / 2 + 1.05]) for (const y of [4.9, 8.2]) q.win(u, y, 0.75, 1.9, { rows: [0.5], ring: 0.2, trim: hi, frame: 0xe8dcc0, key: true }); q.win(L / 2, 0.35, 1.9, 3.1, { arch: 'round', door: 0x25282b, leaves: 2, ring: 0.45, trim: hi, key: true, sill: false }); q.box(L / 2, 3.95, 3.6, 0.2, 0.25, hi); q.stoop(L / 2, 2.0, 0.35, { color: hi, iron: false });
  f.course(3.95, 4.1, 0.08, hi); f.cornice(10.6, 0.7, 0.45, hi, 0.45); f.done(); const m = front(k, N2224, y1, []).panels[0]; m.mansard(0, L, y1, y1 + 3.2, 1.4, 0x7d8088, { back: 8, edge: hi }); for (const u of [L * 0.11, L * 0.25, L * 0.75, L * 0.89]) m.dormer(u, y1 + 0.55, 1.0, 1.3, { x: -0.1, wall: hi, trim: hi, top: 'round', roof: 0x7d8088, frame: 0xe8dcc0, on: u < 3 });
  { const S = m.go(L / 2, 0.1), c2 = mute(hi); S.tri([0.1, y1, 2.5], [0.1, y1, -2.5], [0.1, y1 + 1.35, 0], c2, CUT); for (const s of [1, -1]) S.beam([0.18, y1 + 0.02, s * 2.6], [0.18, y1 + 1.45, 0], 0.2, c2, CUT); S.quad([0.1, y1, 2.6], [0.1, y1 + 1.4, 0], [-1.5, y1 + 1.4, 0], [-1.5, y1, 2.6], 0x7d8088, M.SHINGLE, true); S.quad([0.1, y1 + 1.4, 0], [0.1, y1, -2.6], [-1.5, y1, -2.6], [-1.5, y1 + 1.4, 0], 0x7d8088, M.SHINGLE, true); m.f.p.frame(); }
}
const N2224: XZ[] = [[297.81, -288.5], [297.85, -301.1]];
/** 2230, 1974: five floors of rose brown brick; windows and white panels in tall strips, air conditioners under them, a wooden door in the third gap. */
export function n2230(k: Kit) {
  const c = 0x9c7264, wh = 0xe4ded2, y1 = 13.6, f = front(k, [[297.19, -306.48], [296.35, -335.43]], y1, [[y1, c, B]]), q = f.panels[0], S0 = [1.6, 5.4, 9.6, 13.2, 16.4, 19.6, 23.2, 26.6];
  for (const [i, u] of S0.entries()) { const w = i % 3 === 1 || i === 2 ? 2.0 : 1.3, low = i === 2 ? 2.9 : 0.2; q.box(u, low, w + 0.1, 13.0 - low, 0.05, wh, 0); for (let j = 0; j < 5; j++) { const y = 0.75 + j * 2.62; if (y < low) continue; const S = q.go(u, 0.055); S.quad([0, y, w / 2 - 0.06], [0, y, 0.06 - w / 2], [0, y + 1.55, 0.06 - w / 2], [0, y + 1.55, w / 2 - 0.06], 0x55707e, (i * 3 + j) % 5 === 0 ? M.WINDOW : M.GLASS); if (w > 1.5) S.box(0.01, y + 0.78, 0, 0.04, 1.55, 0.05, wh, 0, 'k'); if ((i + j) % 2) S.box(0.12, y - 0.3, 0, 0.26, 0.36, 0.62, 0xb9b6ac, 0, 'k'); } } f.p.frame();
  for (const u of [7.3, 21.4]) q.box(u, 0, 0.7, y1 + 0.35, 0.3, c, B); q.box(9.6, -0.1, 2.6, 2.8, 0.03, 0x4a3024, M.PLANKS); q.box(9.6, 2.7, 3.0, 0.16, 0.9, 0x4a3024, 0); f.course(y1 - 0.02, y1 + 0.12, 0.06, 0xb9ab94); f.done();
}
/** 2219 and 2221, 1970s: orange brown brick behind the garden wall, a round window, one wide window over a little balcony. */
export function n2221(k: Kit) {
  const c = 0xa06c50, d = 0x26282b, a = front(k, [[326.4, -287.64], [326.4, -278.8]], 8.2, [[8.2, c, B]]), q = a.panels[0], b = front(k, [[326.3, -273.25], [326.75, -267.15]], 8.3, [[8.3, c, B]]), w = b.panels[0]; q.win(5.9, 4.9, 2.2, 1.9, { cols: 2, rows: [], frame: d, trim: c }).win(5.9, 0.9, 2.2, 2.0, { cols: 2, rows: [], frame: d, trim: c }).win(1.6, 0.2, 1.1, 2.3, { door: d, rows: [], sill: false }); q.balcony(4.7, 7.1, 4.8, 0.55, 0x3a3c3e, {}); a.course(8.05, 8.25, 0.04, 0x7d5442); a.done();
  { const S = q.go(2.4, 0.02), N = 16, p = (j: number, r: number, x: number) => [x, 5.3 + Math.sin((Math.PI * 2 * j) / N) * r, Math.cos((Math.PI * 2 * j) / N) * r]; for (let j = 0; j < N; j++) { S.tri([0.03, 5.3, 0], p(j, 0.62, 0.03), p(j + 1, 0.62, 0.03), 0x3a4850, M.GLASS); S.quad(p(j, 0.6, 0.06), p(j, 0.76, 0.06), p(j + 1, 0.76, 0.06), p(j + 1, 0.6, 0.06), d); } a.p.frame(); }
  w.win(3.0, 4.9, 2.6, 1.8, { cols: 3, rows: [], frame: d, trim: c, on: true }).win(3.0, 0.9, 2.6, 2.0, { cols: 3, rows: [], frame: d, trim: c }).door(5.2, 0.2, 1.0, 2.3, d, { rows: [] }); b.course(8.15, 8.35, 0.04, 0x7d5442); b.done();
}
/** Garden walls before the townhouses at 2219 to 2231, brown brick with iron gates; shrubs and black iron along the strip at 2221. */
export function walls(k: Kit) {
  gardenWall(k, [322.6, -319.9], [322.9, -289.6], { h: 1.85, c: 0x8a5a45, cap: 0x7d5442, gates: [[4.2, 1.2], [13.4, 1.2], [22.8, 1.2]] });
  gardenWall(k, [323.0, -287.2], [323.6, -267.4], { h: 1.75, c: 0xa8694b, cap: 0x8a5a45, gates: [[8.0, 1.3], [17.0, 1.2]] });
}
/** Black iron along the gardens of the block. */
export function rails(k: Kit) {
  k.cast = 0; iron(k, [[300.6, -250.4], [299.6, -269.6]], [], 1.2); iron(k, [[299.4, -271.2], [298.9, -287.6]], [[299.2, -277.6]], 1.1); shrubs(k, [298.4, -251.5], [297.8, -268.5], 9, 0.9); shrubs(k, [297.4, -281.0], [297.1, -286.8], 4, 0.8, [0x6f9a4a, 0x5b8745, 0x8aa85a]); shrubs(k, [298.0, -271.5], [297.8, -275.5], 3, 0.7);
}
