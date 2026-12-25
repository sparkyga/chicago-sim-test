import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { front, mute, parts, type W as Win } from './goldcoast-kit';
import { B, CUT, G, W, awning, behind, curb, gardenWall, iron, pave, plain, says, shop, shrubs } from './lincolneast-kit';
import type { Room } from './lincolneast-indoors';
import { mass } from './northcenter-parts';

/** The east side of North Halsted Street between Armitage and the alley below Wisconsin, house by house after pictures of a street camera from October 2022. */
const DARK = 0x24272a, LIME = 0xddd2bc, BLACK = 0x2a2b2e;

/** 1973 at the corner of Armitage: red brown brick over a dark green shop, black cornice. */
export function n1973(k: Kit) { const f = plain(k, [[133.34, 211.61], [133.44, 217.68]], 8.7, 0x9b5a45, LIME, { us: [1.6, 4.5], rows: [[5.0, 2.0]], w: 1.05, cornice: BLACK, crest: 0.9 }); shop(f, 0.3, 5.8, 3.9, { frame: 0x2c3f36, n: 3, doors: [0], in: 'cafe', say: 'LOUNGE' }); f.course(3.95, 4.3, 0.16, 0x33453c); f.course(4.6, 4.78, 0.07, LIME); f.done(); }
/** 1971: brick painted white with grey hoods, a black shop front up two steps. */
export function n1971(k: Kit) {
  const f = plain(k, [[133.44, 217.68], [133.54, 225.02]], 8.6, 0xe9e8e4, 0x8f959b, { us: [1.4, 3.67, 5.95], rows: [[4.9, 2.1]], w: 1.05, win: { arch: 'seg', ring: 0.22, trim: 0x8f959b, key: true, iron: true, frame: DARK }, cornice: 0xd9d8d3 }), q = f.panels[0]; shop(f, 0.35, 7.0, 4.2, { n: 3, doors: [1], foot: 0.9, in: 'shelves', say: 'SWEETS' }); for (const u of [0.35, 2.55, 4.8, 7.0]) q.box(u, -0.2, 0.26, 4.2, 0.2, BLACK, 0); f.course(4.1, 4.35, 0.24, BLACK); q.stoop(3.67, 1.6, 0.3, { color: 0x55585b, iron: false }); f.done();
}
/** 1969: a low shop of tan brick with battlements before a house of orange red brick. */
export function n1969(k: Kit) {
  const y = k.ground(131, 229.4), f = front(k, [[133.07, 226.4], [133.33, 232.34]], 4.3, [[4.3, 0xc2a67c, B]], y), q = f.panels[0]; shop(f, 0.4, 5.5, 3.1, { n: 4, doors: [2], sign: 0.5, board: 0x2c3b30, in: 'cafe', say: 'KITCHEN' }); for (const u of [0.35, 1.7, 2.97, 4.25, 5.6]) q.box(u, 4.3, 0.62, 0.45, 0.3, 0xc2a67c, B, -0.3); f.course(3.35, 3.5, 0.08, 0xb0a084); f.done();
  mass(k, [[136.2, 232.3], [153.8, 232.0], [153.8, 226.0], [136.1, 226.35]], y, 10.6, mute(0xb0633f), () => {}, { low: 0.3 }); const h = plain(k, [[136.1, 226.35], [136.2, 232.3]], 10.6, 0xb0633f, LIME, { us: [1.1, 2.97, 4.85], rows: [[4.6, 1.3], [7.0, 1.9]], w: 0.85, cornice: 0x4a2f28, crest: 0.9, ground: y }); h.course(6.4, 6.6, 0.07, LIME); h.done();
}
/** 1967: four floors of cream stone, two flat bays of white metal with tall windows, a shop between white pilasters. */
export function n1967(k: Kit) {
  const st = 0xddd6c6, wh = 0xeceae2, Y = 14.2, f = front(k, [[133.33, 232.34], [133.56, 241.48]], Y, [[Y, st, CUT]]), q = f.panels[0], L = q.l; shop(f, 1.0, L - 1.0, 4.0, { n: 4, doors: [0, 3], frame: 0x55585a, board: wh, sign: 0.7, in: 'salon', say: 'SALON', ink: '#4a4d50' }); for (const u of [0.5, L / 2, L - 0.5]) q.pilaster(u, 0, 4.3, 0.5, wh, 0.2); f.course(4.3, 4.7, 0.28, wh);
  for (const u of [L * 0.27, L * 0.73]) q.oriel(u - 1.6, u + 1.6, 5.0, 13.2, 0.55, wh, 0, (w, i) => { for (const y of [5.6, 8.4, 11.1]) { w.win(w.l / 2, y, w.l * (i === 1 ? 0.84 : 0.4), 1.8, { cols: i === 1 ? 2 : 1, rows: [0.5], frame: DARK, sill: false, on: i === 1 && y > 8 && u < 4 }); if (i === 1) w.box(w.l / 2, y - 0.55, w.l * 0.8, 0.35, 0.05, 0xd9d6cc, 0); } }, { foot: 0.5, slant: 0.35, capColor: wh }); f.cornice(13.4, 0.85, 0.5, wh, 0.5); f.done();
}
/** 1963: a cottage of tan brick with dark eaves, behind a black planter full of yellow leaves; ivy on the wall beside it. */
export function n1963(k: Kit) {
  const c = 0xc9ad80, f = front(k, [[137.83, 241.37], [138.08, 247.61]], 6.1, [[6.1, c, B]]), q = f.panels[0], L = q.l, o: Win = { head: 0.22, trim: 0xb0956c, frame: DARK, rows: [0.5] }; q.door(1.15, 0.35, 1.15, 2.6, 0x2b2c2f, { ...o, arch: 'seg' }).win(3.3, 0.9, 0.95, 1.9, o).win(5.2, 0.9, 0.95, 1.9, { ...o, on: true }).win(1.5, 4.1, 0.9, 1.75, o).win(4.7, 4.1, 0.9, 1.75, o); q.stoop(1.15, 1.6, 0.35, { color: 0x6a6c6e, iron: false }); f.done();
  q.gable(0, L, 6.1, 8.9, c, B, { trim: BLACK, roof: 0x3d3f42, back: 16, over: 0.5 }); q.win(L / 2, 6.6, 0.7, 0.9, { ...o, on_: true });
  gardenWall(k, [134.4, 241.8], [134.6, 247.5], { h: 0.95, c: 0x2c2d30, code: W, cap: 0x222326, gates: [[1.0, 1.2]], piers: false }); shrubs(k, [134.45, 244.0], [134.6, 247.3], 7, 0.42, [0xb9c23a, 0x9fb53a, 0xc9c94a]);
}
/** 1961: red brown brick, white posts between tall panes, three floors with pale lintels. */
export function n1961(k: Kit) { const f = plain(k, [[134.21, 248.91], [134.32, 255.8]], 11.9, 0xa0604c, LIME, { us: [1.35, 3.45, 5.55], rows: [[5.0, 1.95], [8.3, 1.9]], win: { key: true, frame: DARK }, belts: [4.75, 7.95], cornice: 0x8c5443 }); shop(f, 0.6, 5.6, 3.9, { n: 3, frame: 0xe6e2d8, board: 0x6b6258, in: 'cafe', say: 'WINE BAR' }); f.panels[0].door(6.2, 0.1, 0.8, 2.5, 0x77726a, {}); f.panels[0].wins(1, 6, 3, 11.0, 0.8, 0.12, { sill: false, rows: [], glass: 0x6e3f33 }); f.done(); }
/** 1959: one floor of dark red brick, folding doors under a flat brow. */
export function n1959(k: Kit) { const f = plain(k, [[135.05, 256.76], [135.24, 265.97]], 4.7, 0x8f5444, LIME, { us: [], rows: [] }), q = f.panels[0]; shop(f, 0.6, 5.4, 3.3, { n: 4, doors: [1, 2], sign: 0.45, in: 'cafe', say: 'BURGERS' }); q.win(7.3, 0.9, 2.4, 1.9, { cols: 2, rows: [], ring: 0.12, trim: 0x4a4c4e }); q.box(7.3, 3.0, 2.9, 0.4, 0.5, 0x2f5f86, 0); f.course(4.45, 4.75, 0.1, LIME); f.done(); }
/** 1957: pale grey stone, white posts round the door at the left, wide openings with white rails. */
export function n1957(k: Kit) {
  const f = front(k, [[136.61, 266.33], [136.66, 273.52]], 8.7, [[8.7, 0xd6d2c8, CUT]]), q = f.panels[0], L = q.l, o: Win = { ring: 0.18, trim: 0xf0eee8, frame: DARK, rows: [] }; q.door(1.3, 1.1, 1.15, 2.6, 0x26282b, { ...o, ring: 0.3 }).win(4.7, 1.5, 3.0, 2.2, { ...o, cols: 3, on: true }).win(1.3, 5.2, 1.3, 2.2, o).win(4.7, 5.2, 3.0, 2.2, { ...o, cols: 3 }); q.balcony(3.0, 6.6, 5.1, 0.7, 0xf0eee8, {}); q.stoop(1.3, 1.8, 1.1, { color: LIME, walls: true }); f.course(4.3, 4.5, 0.12, 0xf0eee8); f.cornice(8.1, 0.6, 0.3, 0xe6e3da); q.box(L / 2, 8.7, L, 0.12, 0.3, 0xe6e3da); f.done();
}
/** 1951: red brick and pale stone, an iron balcony before arched windows on every floor, brick posts at the gate. */
export function n1951(k: Kit) {
  const br = 0x9c5644, f = front(k, [[134.99, 274.88], [135.05, 282.58]], 14, [[1.2, LIME, CUT], [14, br, B]]), q = f.panels[0], L = q.l, o: Win = { ring: 0.24, trim: LIME, frame: 0xe8e4da }; q.door(1.4, 1.2, 1.15, 2.6, 0x3a2822, { ...o, arch: 'round', fan: true }); for (const [j, y] of [1.6, 4.9, 8.2, 11.2].entries()) { q.win(5.0, y, 2.6, j === 3 ? 1.9 : 2.3, { ...o, arch: j === 3 ? undefined : 'seg', cols: 3, rows: [0.66], on: j === 1 }); if (j) { q.balcony(3.4, 6.6, y - 0.1, 0.75, LIME, {}); q.win(1.4, y + 0.1, 1.0, 1.8, { ...o, rows: [0.5] }); } } for (const y of [4.3, 7.6, 10.8]) f.course(y, y + 0.22, 0.08, LIME); for (const u of [0.2, L - 0.2]) for (let y = 1.4; y < 13; y += 0.9) q.box(u, y, 0.4, 0.42, 0.07, LIME); q.stoop(1.4, 1.7, 1.2, { color: LIME }); f.cornice(13.2, 0.8, 0.4, LIME, 0.5); f.done();
}
/** 1949, 2005: four narrow floors of yellow and red brick, half-round iron balconies over one another, ivy up the wall. */
export function n1949(k: Kit) {
  const y1 = 14.1, ye = 0xd2b67c, re = 0x9c5644, f = front(k, parts([138.61, 285.56], [138.43, 292.08], 0.34), y1, [[1.0, LIME, CUT], [y1, re, B]]), [e, q] = f.panels, L = q.l; e.paint([1.0, LIME, CUT], [y1, ye, B]); for (const y of [1.5, 5.0, 8.3, 11.4]) q.box(L - 0.75, y + 2.55, 1.5, 0.3, 0.06, ye, B);
  e.door(1.1, 1.3, 1.1, 2.4, 0x6a3c26, { ring: 0.14, trim: LIME }); for (const [j, y] of [1.3, 4.7, 7.9, 11.0].entries()) { q.win(1.5, y, 1.05, 2.4, { rows: [0.75], frame: 0xdfe4e6, sill: false }).win(2.65, y, 1.05, 2.4, { rows: [0.75], frame: 0xdfe4e6, sill: false, on: j === 2 }); if (j) { e.win(1.1, y + 0.4, 0.8, 1.7, { rows: [0.5], frame: 0xdfe4e6 }); const S = q.go(2.07, 0.24), N = 8, R = 1.55, P = (i: number, v: number, r = R): number[] => [Math.sin((Math.PI * i) / N) * r * 0.62, v, Math.cos((Math.PI * i) / N) * r];
        for (let i = 0; i < N; i++) { S.quad([0, y - 0.05, 0], P(i, y - 0.05), P(i + 1, y - 0.05), [0, y - 0.05, 0], 0x33363a); S.quad([0, y - 0.18, 0], P(i + 1, y - 0.18), P(i, y - 0.18), [0, y - 0.18, 0], 0x33363a); S.quad(P(i, y - 0.18), P(i + 1, y - 0.18), P(i + 1, y - 0.05), P(i, y - 0.05), 0x33363a); S.beam(P(i, y + 0.9), P(i + 1, y + 0.9), 0.05, DARK); for (const e of [0, 0.5]) S.beam(P(i + e, y), P(i + e, y + 0.9), 0.025, DARK); } f.p.frame(); } }
  q.win(L - 0.6, 6.2, 0.5, 0.6, { rows: [], frame: 0xdfe4e6 }).win(L - 0.6, 9.3, 0.5, 0.6, { rows: [], frame: 0xdfe4e6 }).win(L - 0.6, 12.3, 0.5, 0.6, { rows: [], frame: 0xdfe4e6 }); { const S = q.go(0.1, 0.26); for (let i = 0; i < 26; i++) S.ball(0.02, 1.4 + i * 0.42, Math.sin(i * 2.4) * (0.5 + (i % 5) * 0.09), 0.1, 0.4, 0.45, 5, i % 3 ? 0x5b8745 : 0x486f38, M.FOLIAGE); f.p.frame(); }
  e.stoop(1.1, 1.5, 1.3, { color: 0x6a6c6e }); f.cornice(13.4, 0.7, 0.3, LIME); f.done();
}
/** 1925-1945: shops and flats of 2010, orange red brick over a ground floor of dark grey metal; three floors with corner windows at the north end, the way into the garage at the south end. */
export function n1945(k: Kit) {
  const a: XZ = [135.86, 294.62], b: XZ = [137.9, 354.3], L = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (s: number): XZ => [a[0] + ((b[0] - a[0]) * s) / L, a[1] + ((b[1] - a[1]) * s) / L], GREY = 0x565d61, PALE = 0x9aa3a6, y = k.ground(133.5, 320), sec = (s: number, e: number, top: number, br: number, n: number, awn: boolean, goods: Room, say?: string) => {
    const f = front(k, [at(s), at(e)], top, [[4.4, GREY, 0], [top, br, B]], y), q = f.panels[0], l = q.l; shop(f, 0.25, l - 0.25, 4.0, { frame: GREY, board: 0x6b7478, n: n * 2, doors: [1, n], sign: 0.7, foot: 0.35, in: goods, say }); f.course(4.2, 4.5, 0.2, PALE); for (let i = 0; i < n; i++) { const u = (l * (i + 0.5)) / n; q.win(u, 5.3, l / n - 1.7, 1.75, { cols: 2, rows: [], frame: PALE, ring: 0.12, trim: PALE, sill: false, on: i % 3 === 1 }); if (top > 10) q.win(u, 8.3, l / n - 1.7, 1.75, { cols: 2, rows: [], frame: PALE, ring: 0.12, trim: PALE, sill: false }); }
    if (awn) awning(f, 1.6, l - 1.6, 3.2, 0xb32f33); f.course(top - 0.45, top, 0.25, GREY); f.done(); return f; };
  // The corner block with its third floor, a recess with rails beside it.
  mass(k, [[136.05, 300.6], [150, 300.3], [150, 294.3], [135.86, 294.62]], y, 11.4, mute(0xb8754f), () => {}, { low: 0.4 }); sec(0, 6, 11.4, 0xb8754f, 1, false, 'salon', 'SKIN CARE'); const r = front(k, [at(6), at(11)], 8.6, [[4.4, GREY, 0], [8.6, 0x3c4144, 0]], y), q = r.panels[0]; shop(r, 0.2, q.l - 0.2, 4.0, { frame: GREY, n: 3, sign: 0.6, in: 'office' }); for (const v of [4.6, 7.9]) q.balcony(0.1, q.l - 0.1, v, 1.1, PALE, { h: 1.0 }); q.win(q.l / 2, 4.9, 3.0, 2.3, { cols: 3, rows: [], on: true, sill: false }); r.done();
  sec(11, 24, 8.7, 0xa35a45, 3, false, 'clothes'); sec(24, 36, 8.7, 0xa35a45, 3, false, 'gym', 'FITNESS'); sec(36, 49.6, 8.9, 0xb8754f, 3, true, 'art', 'DAY CARE');
  const g = front(k, [at(49.6), at(L)], 6.2, [[6.2, 0xb8804f, B]], y), p = g.panels[0], l = p.l; p.win(l / 2, 0.02, l - 1.8, 3.4, { rows: [], sill: false, glass: 0x15171a }); p.box(l / 2, 3.5, l - 1.0, 0.7, 0.25, 0x2f6a9a, 0); g.course(5.6, 6.25, 0.3, GREY); g.done(); { const S = p.go(l / 2 - 0.6, 0.2); S.box(0.8, 0.5, 0, 0.5, 1.2, 0.5, 0x3a78a8, 0, 'b'); S.beam([0.8, 0.95, 0.3], [0.8, 0.95, 3.0], 0.09, 0xd9d4c8); g.p.frame(); }
}
/** 1923: a front of grey metal shingles, pairs of leaning slits, one wide dark window. */
export function n1923(k: Kit) {
  const c = 0xa9b0b3, f = front(k, [[138.44, 355.83], [138.49, 368.62]], 8.2, [[0.5, 0x8b9194, CUT], [8.2, c, M.SHINGLE]]), q = f.panels[0], L = q.l; q.win(L / 2 + 1.0, 0.75, L - 3.4, 2.7, { cols: 4, rows: [], sill: false, on: true }); behind(q, L / 2 + 1.0, 0.75, L - 3.4, 2.7, 'art', 2); says(q, L / 2 + 1.0, 4.1, 5, 0.62, 'GALLERY', 0x3f474b, '#e9ecee', 0.06); q.door(1.5, 0.1, 1.2, 2.6, 0x3a3f42, { rows: [] }); q.box(1.5, 2.95, 1.8, 0.12, 0.8, 0x5d6467, 0);
  for (const u of [1.4, 2.9, L - 3.4, L - 1.9]) { const S = q.go(u, 0.02); S.quad([0.02, 5.0, 0.42], [0.02, 5.0, -0.18], [0.02, 7.3, -0.42], [0.02, 7.3, 0.18], 0x35424a, u < 2 ? M.WINDOW : G); S.beam([0.03, 5.0, 0.42], [0.03, 7.3, 0.18], 0.06, 0x7d8588); S.beam([0.03, 5.0, -0.18], [0.03, 7.3, -0.42], 0.06, 0x7d8588); } f.p.frame(); f.course(8.05, 8.25, 0.06, 0x7d8588); f.done();
}
/** 1921: two floors of old tan brick behind trees and black iron. */
export function n1921(k: Kit) { const f = plain(k, [[139.07, 371.83], [139.32, 378.54]], 8.5, 0xb99a6c, LIME, { us: [1.3, 3.5, 5.6], rows: [[1.6, 2.0], [5.0, 1.9]], win: { frame: 0xe8e4da }, foot: [0.9, 0xa9a08c], cornice: 0x8a6f4e, door: [1.3, 0.9, 1.1, 2.5, 0x3d3a2e], belts: [4.5] }); { const S = f.panels[0].go(6.0, 0.26); for (let i = 0; i < 18; i++) S.ball(0, 0.8 + i * 0.42, Math.sin(i * 2.2) * 0.4, 0.1, 0.4, 0.5, 5, i % 3 ? 0x5b8745 : 0x8fa53a, M.FOLIAGE); f.p.frame(); } f.done(); }
/** 1913, 2020: pale limestone one lot wide, a drive down to the garage, balconies, a round-topped dormer in a slate mansard. */
export function n1913(k: Kit) {
  const st = 0xe8e1d2, f = front(k, [[145.32, 395.44], [145.58, 401.21]], 11.6, [[11.6, st, CUT]]), q = f.panels[0], L = q.l, o: Win = { rows: [], frame: DARK, ring: 0.1, trim: st }; q.win(L / 2, -0.1, L - 1.3, 2.4, { rows: [0.25, 0.5, 0.75], glass: 0x26282b, frame: 0x34373a, sill: false }); q.win(L / 2, 3.3, 2.3, 2.3, { ...o, cols: 2, rows: [0.66], on: true, sill: false }).win(L / 2, 6.6, 2.0, 1.9, { ...o, cols: 2 }).win(0.75, 6.5, 0.45, 1.9, o).win(L - 0.75, 6.5, 0.45, 1.9, o).win(L / 2, 9.4, 3.4, 1.8, { ...o, cols: 3, glass: 0x1f2528, sill: false });
  q.balcony(0.5, L - 0.5, 3.15, 1.2, st, { stone: true }); for (const u of [0.35, L - 0.35]) { q.box(u, 2.8, 0.5, 8.8, 0.35, st); } q.balcony(0.8, L - 0.8, 9.3, 0.4, st, {}); f.course(5.9, 6.15, 0.2, st); f.course(8.9, 9.1, 0.2, st); f.cornice(11.1, 0.55, 0.4, st); f.done(); const m = front(k, [[145.32, 395.44], [145.58, 401.21]], 11.6, []).panels[0]; m.mansard(0.3, L - 0.3, 11.6, 14.8, 1.0, 0x55595f, { back: 9 }); m.dormer(L / 2, 12.0, 2.2, 1.2, { wall: st, trim: st, top: 'round', roof: 0x55595f, n: 2 }); for (const u of [0.15, L - 0.15]) m.box(u, 11.6, 0.3, 3.4, 1.6, st, CUT, -1.5);
}
/** 1911: an old house of tan brick with two doors side by side, behind iron. */
export function n1911(k: Kit) { const f = plain(k, [[141.43, 401.72], [141.22, 408.42]], 7.2, 0xc0a272, LIME, { us: [3.4, 5.4], rows: [[1.2, 2.0], [4.6, 1.7]], win: { arch: 'seg', frame: 0x6a4a38 }, door: [1.4, 0.6, 1.7, 2.6, 0x6b3a28], doorWin: { leaves: 2, arch: 'seg' }, cornice: 0xa88c60, crest: 0.6 }), q = f.panels[0]; q.win(1.4, 4.6, 1, 1.7, { head: 0.3, trim: LIME, frame: 0x6a4a38 }); f.done(); }
/** 1907 and 1905: red brick, three floors, one with a slanted bay, behind grey iron between brick posts. */
export function n1905(k: Kit) {
  const br = 0xa85a45, f = front(k, [[139.23, 409.63], [137.7, 410.38], [137.67, 413.57], [138.89, 413.59], [138.87, 416.94]], 11.7, [[1.2, 0x9d968a, M.HEWN], [11.7, br, B]]), P = f.panels, o: Win = { head: 0.3, trim: LIME, frame: DARK, rows: [0.5] };
  for (const y of [1.6, 5.0, 8.4]) { P[1].wins(0.3, P[1].l - 0.3, 2, y, 1.0, 2.0, o); P[0].win(P[0].l / 2, y, 0.8, 2.0, { ...o, head: 0 }); if (y > 2) P[3].win(1.6, y, 1.0, 1.9, { ...o, on: y > 8 }); } P[3].door(1.6, 1.2, 1.15, 2.7, 0x3a2622, o); P[3].stoop(1.6, 1.7, 1.2, { color: 0x9d968a }); for (const y of [4.6, 7.9]) f.course(y, y + 0.18, 0.07, LIME); f.cornice(11.0, 0.7, 0.4, 0x5b3a30, 0.4); f.done();
  const h = plain(k, [[141.91, 416.96], [141.86, 423.37]], 11.4, 0xa35642, LIME, { us: [1.2, 3.2, 5.2], rows: [[1.6, 2.0], [5.0, 2.0], [8.3, 1.9]], foot: [1.2, 0x9d968a, M.HEWN], belts: [4.6, 7.9], cornice: 0x5b3a30, door: [1.2, 1.2, 1.1, 2.6, 0x3a2622] }); h.done();
}
/** 1901, 2021: twelve flats in long dark brick with a paler middle, windows and loggias framed in cream, glass rails, the garage at the left. */
const R1901: XZ[] = [[140.25, 433.99], [141.18, 458.07], [177.82, 457.16], [177.4, 433.08]];
export function n1901(k: Kit) {
  const da = 0x5b5654, pa = 0x9b9389, cr = 0xd9ceb4, y = k.ground(138.4, 446), Y = 14.9; mass(k, R1901, y, Y, mute(da), (S, l, i) => { if (i === 0) return; for (let z = -l / 2 + 2.2, j = 0; z < l / 2 - 1.5; z += 4.1, j++) for (const v of [1.2, 4.7, 8.1, 11.4]) { S.quad([0.03, v, z + 0.75], [0.03, v, z - 0.75], [0.03, v + 2.0, z - 0.75], [0.03, v + 2.0, z + 0.75], 0x3f5866, (j * 5 + Math.round(v)) % 4 ? G : M.WINDOW); S.box(0.05, v + 1, z, 0.06, 0.05, 1.5, DARK, 0, 'k'); } }, { low: 0.5, roof: 0xb9b5aa });
  const f = front(k, parts(R1901[0], R1901[1], 0.38, 0.67), Y, [[Y, da, B]], y), [q, m, e] = f.panels, V = [4.6, 8.0, 11.3], o: Win = { cols: 3, rows: [0.3], ring: 0.18, trim: cr, frame: DARK, sill: false }; m.paint([Y, pa, B]);
  const log = (P: typeof q, u: number, w: number) => { for (const v of V) { P.win(u, v - 0.1, w, 2.5, { cols: 1, rows: [], ring: 0.2, trim: cr, frame: cr, glass: 0x8d877a, sill: false }); P.box(u, v - 0.05, w * 0.72, 2.1, 0.03, 0x35424a, G, -0.12); const S = P.go(u, 0.03); S.quad([0, v, w / 2], [0, v, -w / 2], [0, v + 0.95, -w / 2], [0, v + 0.95, w / 2], 0x9fb8bd, G); S.box(0.02, v + 0.97, 0, 0.05, 0.05, w, 0x9aa1a3, 0, 'k'); f.p.frame(); } };
  for (const [j, v] of V.entries()) { q.win(1.9, v, 2.3, 2.2, { ...o, on: j === 1 }); e.win(e.l - 1.9, v, 2.3, 2.2, { ...o, on: j === 0 }); for (const u of [1.0, 2.6, 4.4, 6.0]) m.win(u, v, 0.75, 2.2, { ...o, cols: 1, ring: 0.12, on: (j + Math.round(u)) % 5 === 0 }); } log(q, 5.6, 3.1); log(e, 2.3, 3.1);
  q.win(4.1, 0.02, 6.6, 3.1, { rows: [], sill: false, glass: 0x1a1b1d }); q.box(3.2, 0.05, 3.4, 2.6, 0.02, 0x3a3d40, M.CORRUGATED, -0.1); for (const u of [1.8, 5.2]) m.win(u, 0.9, 2.7, 2.5, { ...o, rows: [], on: u > 3 }); for (const u of [2.1, 5.8]) e.win(u, 0.9, 2.8, 2.5, { ...o, rows: [] }); f.course(Y - 0.25, Y, 0.06, cr); f.done();
  pave(k, [[134.9, 434.3], [135.2, 441.0], [140.4, 441.0], [140.2, 434.2]]);
  k.cast = 1; gardenWall(k, [138.0, 441.4], [138.7, 457.9], { h: 1.0, c: 0xaeb4b6, code: M.CORRUGATED, cap: 0x8d9496, t: 0.08, gates: [[6.0, 1.3]], piers: false });
}
/** 1865-1867: a pair in orange red brick, bands and flowered hoods of pale stone, a green cornice, two dark double doors side by side over marble steps. */
export function n1865(k: Kit) {
  const br = 0xb5603f, st = 0xe2d5b6, gr = 0x55685c, f = front(k, [[141.19, 465.74], [141.56, 480.18]], 11.6, [[1.0, 0xc4b594, CUT], [11.6, br, B]]), q = f.panels[0], L = q.l, m = L / 2, o: Win = { arch: 'seg', ring: 0.26, trim: st, frame: 0x55483c, key: true };
  for (const [j, y] of [1.5, 5.1, 8.5].entries()) { for (const s of [1, -1]) { for (const e of [3.6, 5.3]) q.win(m + s * (e + 0.15), y, 0.95, 2.1, { ...o, arch: j === 2 ? undefined : 'seg', head: j === 2 ? 0.3 : 0, ring: j === 2 ? 0 : 0.26, on: s > 0 && j === 1 }); if (j) q.win(m + s * 1.15, y, 1.35, 2.1, { ...o, cols: 2, arch: j === 2 ? undefined : 'seg', head: j === 2 ? 0.3 : 0, ring: j === 2 ? 0 : 0.26 }); else q.win(m + s * 1.05, 1.0, 1.5, 3.0, { ...o, door: 0x2c2723, leaves: 2, sill: false }); } }
  for (const y of [4.7, 8.1]) f.course(y, y + 0.22, 0.09, st); for (const y of [2.4, 6.0, 9.3]) f.course(y, y + 0.1, 0.03, st); f.cornice(10.5, 1.1, 0.6, gr, 0.45); for (const u of [0.15, m, L - 0.15]) { q.box(u, 10.2, 0.26, 1.5, 0.55, gr, 0); q.box(u, 11.6, 0.4, 0.4, 0.5, gr, 0); } q.stoop(m, 4.0, 1.0, { color: 0xe6e2d8 }); f.done();
}
/** Fences and gardens. */
export function yards(k: Kit) {
  k.cast = 0; iron(k, [[134.3, 266.4], [134.5, 273.8]], [[134.4, 268.6]], 1.15); shrubs(k, [135.6, 270.2], [135.6, 273.2], 3, 0.5); iron(k, [[135.6, 285.5], [135.7, 293.0]], [[135.6, 286.7]], 1.2); shrubs(k, [137.2, 288.2], [137.2, 292.4], 5, 0.6); iron(k, [[136.2, 370.4], [137.6, 393.8]], [[136.35, 373.2], [137.2, 387]], 1.3); shrubs(k, [138.2, 379.8], [139.4, 393.2], 8, 0.9, [0x5b8745, 0x7a3140, 0x4f7a3f, 0x86384a]);
  iron(k, [[137.7, 401.9], [137.4, 408.4]], [[137.6, 403.2]], 1.15); iron(k, [[136.5, 409.8], [137.6, 424.6]], [[136.7, 411.2], [137.2, 418.2]], 1.6); iron(k, [[137.7, 425.4], [138.1, 432.6]], [[137.9, 429]], 1.6); shrubs(k, [139.2, 426], [139.6, 432], 5, 1.0);
  curb(k, [138.6, 465.9], [138.7, 470.2], 0.3, 0x9a5a48); curb(k, [138.9, 476.0], [139.0, 480.1], 0.3, 0x9a5a48); for (const [x, z] of [[139.6, 466.5], [139.6, 467.8], [139.7, 469.1], [139.9, 477.0], [140, 478.3], [140, 479.5]]) { const p = k.at(x, z); p.draw.ball(0, 0.75, 0, 0.52, 0.62, 0.52, 8, 0x3f6a36, M.FOLIAGE); }
  pave(k, [[136.7, 395.3], [136.9, 401.2], [145.4, 401.1], [145.2, 395.5]]); pave(k, [[136.0, 356.0], [136.4, 368.4], [138.4, 368.4], [138.4, 356.0]]); pave(k, [[134.4, 295], [135.6, 355.6], [138.0, 355.6], [135.9, 295]]);
  curb(k, [137.4, 401.6], [144.6, 401.5], 0.6, LIME); curb(k, [137.3, 394.9], [144.6, 395.1], 0.6, LIME);
}
