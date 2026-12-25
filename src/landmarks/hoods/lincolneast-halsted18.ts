import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { front, mute, parts, type W as Win } from './goldcoast-kit';
import { B, CUT, G, curb, gardenWall, hedge, iron, ivy, pave, plain, posts, shrubs } from './lincolneast-kit';
import { mass } from './northcenter-parts';

/** The east side of North Halsted Street between Wisconsin and Willow, house by house after pictures of a street camera from October 2022. */
const DARK = 0x24272a, LIME = 0xddd2bc, WHITE = 0xe9e3d6;

/** 1851-1855: a loft of dark red brick in a grid of cream concrete, wide windows of four panes, ivy over the entrance at the right. */
export function n1855(k: Kit) {
  const br = 0x86503f, cr = 0xdccfb4, a: XZ = [141.29, 490.3], b: XZ = [141.91, 513.28], Y = 15.4, f = front(k, [a, b], Y, [[Y, br, B]]), q = f.panels[0], L = q.l, n = 4, w = L / n;
  for (let i = 0; i < n; i++) for (const [j, y] of [0.7, 4.7, 8.2, 11.7].entries()) { if (i === n - 1 && !j) continue; q.win(w * (i + 0.5), y, w - 1.3, j ? 2.2 : 2.9, { cols: 4, rows: j ? [] : [0.72], frame: 0x3a3632, trim: cr, sill: j > 0, on: (i * 3 + j) % 5 === 1 }); }
  q.door(w * 3 + 1.0, 0.1, 1.1, 2.9, 0x4a3024, { rows: [] }).win(w * 3 + 3.6, 0.1, 3.0, 3.3, { cols: 3, rows: [0.7], frame: 0x3a3632, sill: false, on: true });
  for (let i = 0; i <= n; i++) q.box(Math.min(L - 0.4, Math.max(0.4, w * i)), -0.4, 0.8, Y + 0.4, 0.1, cr); for (const y of [3.75, 7.2, 10.7, 14.3]) f.course(y, y + 0.4, 0.08, cr);
  ivy(q.go(L - 1.2, 0.14), 3.4, -1.1, 3.4, 4.7, 26); ivy(q.go(L - 0.3, 0.14), 0.4, -0.3, 0.1, 5.5, 26); f.p.frame(); f.done();
}
/** 1847: rose brown brick over a ground floor of white stone, windows in white frames, open balconies at the right end. */
export function n1847(k: Kit) {
  const br = 0x9a736b, Y = 14.8, f = front(k, parts([142.3, 515.56], [142.59, 534.06], 0.72), Y, [[1.5, br, B], [4.6, WHITE, CUT], [Y, br, B]]), [q, e] = f.panels, L = q.l, o: Win = { ring: 0.2, trim: WHITE, frame: DARK, rows: [0.5] };
  e.paint([1.5, br, B], [Y, WHITE, CUT]); for (const y of [5.4, 8.6, 11.7]) q.wins(0.5, L - 0.4, 5, y, 1.05, 1.9, o); q.win(1.5, 0.3, 1.4, 3.2, { door: DARK, sill: false, ring: 0.2, trim: WHITE }).win(5.6, 1.9, 3.1, 2.2, { cols: 3, rows: [], frame: DARK, trim: WHITE, on: true }).win(10.6, 1.9, 3.1, 2.2, { cols: 3, rows: [], frame: DARK, trim: WHITE }); for (const u of [5.6, 10.6]) q.win(u, 0.1, 2.7, 0.8, { cols: 3, rows: [], sill: false });
  e.win(e.l / 2, 1.9, 3.3, 2.2, { cols: 3, rows: [], frame: DARK, trim: WHITE }); for (const y of [5.0, 8.2, 11.4]) { e.win(e.l / 2, y, e.l - 1.0, 2.4, { cols: 3, rows: [], glass: 0x272b2e, frame: DARK, sill: false, on: y > 6 && y < 9 }); e.balcony(0.35, e.l - 0.35, y, 0.45, WHITE, { h: 0.95 }); } f.course(4.55, 4.85, 0.12, WHITE); f.cornice(14.1, 0.7, 0.3, WHITE); f.done();
}
/** 1845: two floors and an attic of orange red brick with white bands; a pale side wall under ivy along the alley. */
export function n1845(k: Kit) {
  const br = 0xb4643f, f = plain(k, [[141.88, 535.69], [141.98, 543.01]], 11.2, br, 0xe9e4d8, { us: [1.4, 3.7, 5.9], rows: [[4.9, 2.0], [8.0, 1.9]], w: 1.05, win: { frame: 0x9a8f7c }, belts: [4.4, 7.1, 7.5], cornice: 0x5b3a30, door: [1.4, 0.3, 1.1, 2.7, 0x3a2622] }), q = f.panels[0]; q.win(4.6, 0.8, 2.6, 2.3, { cols: 3, rows: [0.7], ring: 0.14, trim: 0xe9e4d8, frame: DARK }); f.done();
  const s = k.wall(141.98, 543.01, 160.1, 542.8); ivy(s.draw, 8.6, 1.5, 0.2, 5.2, 60, 0.04, [0x6b9a4a, 0x8fb53a, 0x5b8745]); pave(k, [[140.2, 543.6], [140.3, 548.0], [178, 547.4], [178, 543.0]], 0xb3aea4);
}
/** 1841, 1985: a house of brown brick with its gable to the street, a chimney of pale brick in the middle, a garden wall. */
export function n1841(k: Kit) {
  const br = 0x8f5c4a, f = front(k, [[144.37, 548.66], [144.46, 556.73]], 8.1, [[8.1, br, B]]), q = f.panels[0], L = q.l, o: Win = { rows: [0.5], frame: 0xf0eee8, trim: 0xb9a68c }; q.win(1.5, 4.2, 1.2, 1.6, o).win(5.3, 3.9, 0.8, 1.6, o).win(5.6, 6.3, 1.5, 1.4, { ...o, cols: 2, rows: [] }).win(1.2, 6.8, 0.75, 1.0, { ...o, on: true }).win(1.4, 0.9, 1.3, 1.6, o).win(5.5, 0.9, 1.3, 1.6, o); f.done();
  q.gable(0, L, 8.1, 10.3, br, B, { trim: 0xf0eee8, roof: 0x6d6a64, back: 12, over: 0.25 }); q.box(3.5, 3.6, 0.8, 7.6, 0.35, 0xcdb898, B); q.box(3.5, 11.1, 1.0, 0.25, 0.5, 0x4a4c4e, 0); gardenWall(k, [141.6, 548.9], [141.8, 556.4], { h: 1.7, c: 0x9c5a44, gates: [[1.2, 1.1]] });
}
/** 1839: orange red brick, wide round windows at the left and a white double door at the right on every plan, stone stairs. */
export function n1839(k: Kit) {
  const br = 0xb0583f, f = front(k, [[144.6, 557.47], [145.09, 564.85]], 12, [[1.2, 0xb7a990, M.HEWN], [12, br, B]]), q = f.panels[0], o: Win = { ring: 0.24, trim: 0x9a4a36, frame: 0x7d8a86 }; for (const [j, y] of [1.6, 5.0, 8.4].entries()) { q.win(2.4, y, 2.4, 2.2, { ...o, arch: 'round', cols: 3, rows: [], on: j === 1 }); if (j) q.win(5.9, y, 1.0, 2.0, { head: 0.3, trim: LIME, frame: 0x7d8a86 }); } q.door(5.7, 1.2, 1.6, 2.7, 0xeeeae0, { ...o, arch: 'seg', leaves: 2 }); for (const y of [4.5, 7.9]) f.course(y, y + 0.2, 0.07, LIME); q.stoop(5.7, 2.1, 1.2, { color: LIME }); f.cornice(11.2, 0.8, 0.4, 0x7a4032, 0.4); f.done();
}
/** 1827-1835: flats of yellow brick back from the street behind a garden wall of blocks between brick posts, a half-round window high up. */
export function n1835(k: Kit) {
  const br = 0xd0b27c, f = front(k, [[145.43, 564.89], [145.55, 572.1], [144.92, 572.11], [145.16, 587.96], [146.03, 587.95], [146.14, 595.31]], 12.8, [[12.8, br, B]]), [d, , q, , e] = f.panels, o: Win = { cols: 2, rows: [], frame: 0xe9e6dc, trim: 0xc9b48c }; for (const y of [1.3, 4.5, 7.7]) { q.wins(0.6, q.l - 0.6, 4, y, 1.5, 1.4, o); d.wins(0.5, d.l - 0.5, 2, y, 1.5, 1.4, o); } q.wins(0.6, q.l - 0.6, 4, 10.6, 1.5, 1.3, o); e.win(e.l / 2, 10.2, 2.6, 1.7, { arch: 'round', cols: 3, rows: [], frame: 0xe9e6dc, ring: 0.2, trim: 0xc9b48c, on: true }); e.win(e.l / 2, 7.0, 2.6, 1.6, { ...o, cols: 4 }).win(0.9, 5.2, 0.7, 0.8, { ...o, cols: 1 }).win(e.l - 0.9, 5.2, 0.7, 0.8, { ...o, cols: 1 });
  // The way in under the south wing: a wide arch with a black gate, posts with flowers at its sides.
  e.win(e.l / 2, 0.02, 4.2, 4.2, { arch: 'round', rows: [], glass: 0x1c1b1a, frame: 0x9c7f58, ring: 0.42, trim: 0xb58f5e, sill: false }); f.done(); { const S = e.go(e.l / 2, -0.05); for (let i = 0; i <= 26; i++) S.box(0, 1.0, -1.95 + i * 0.15, 0.03, 2.0, 0.03, DARK, 0, 'k'); for (const y of [0.15, 1.95]) S.box(0, y, 0, 0.05, 0.06, 4.0, DARK, 0, 'k'); f.p.frame(); }

  gardenWall(k, [142.9, 565.4], [143.9, 595.0], { h: 2.1, c: 0xc9ad84, cap: 0xb08a68, gates: [[2.2, 1.2], [26.2, 4.4]] }); for (let i = 1; i < 5; i++) posts(k, [[142.9 + i * 0.17, 565.4 + i * 4.95]], 2.15, mute(0xa8604a), 0.5);
}
/** 1823, 2012: white stone over a double garage, two bands of dark glass, a deep covered terrace on top. */
const R1823: XZ[] = [[147.31, 609.1], [173.6, 608.4], [173.4, 602.5], [147.1, 603.1]];
export function n1823(k: Kit) {
  const y = k.ground(145.4, 606), Y = 13.4; mass(k, R1823, y, 10.4, WHITE, () => {}, { low: 0.2, code: CUT }); const f = front(k, [R1823[3], R1823[0]], 10.4, [[10.4, WHITE, CUT]], y), q = f.panels[0], L = q.l, o: Win = { cols: 4, rows: [], frame: DARK, trim: WHITE }; q.win(L / 2, 0.05, L - 1.0, 2.5, { cols: 1, rows: [0.25, 0.5, 0.75], glass: 0xcfc6b4, frame: 0xb5ab98, sill: false }).win(L / 2, 4.0, L - 1.1, 1.8, { ...o, on: true }).win(L / 2, 7.4, L - 1.1, 2.0, { ...o, rows: [0.7] }); f.course(3.0, 3.15, 0.08, WHITE); f.course(6.6, 6.75, 0.06, WHITE); f.done();
  q.balcony(0.05, L - 0.05, 10.4, 0.1, WHITE, { h: 0.95 }); const S = f.p.frame().draw; S.box(-2.6, 11.7, 0, 1.6, 2.6, L - 0.2, WHITE, CUT, 'b'); S.quad([-1.78, 10.6, 1.3], [-1.78, 10.6, -1.3], [-1.78, 12.7, -1.3], [-1.78, 12.7, 1.3], 0x35424a, M.WINDOW); for (const s of [1, -1]) S.box(-0.9, 11.8, s * (L / 2 - 0.2), 2.2, 2.8, 0.35, WHITE, CUT, 'b'); S.box(-1.4, Y, 0, 3.6, 0.9, L, WHITE, CUT); S.quad([0.35, Y - 0.46, L / 2 - 0.1], [-3, Y - 0.46, L / 2 - 0.1], [-3, Y - 0.46, 0.1 - L / 2], [0.35, Y - 0.46, 0.1 - L / 2], 0x3a3c3e); f.p.block([[-3.2, L / 2], [-1.8, L / 2], [-1.8, -L / 2], [-3.2, -L / 2]], 10, Y);
  pave(k, [[142.7, 603.0], [142.9, 609.2], [147.2, 609.1], [147, 603.1]]);
}
/** 1821: grey brick with bands of pale stone, wide windows, an open terrace with a glass rail on the third floor. */
export function n1821(k: Kit) {
  const gr = 0xa9abaa, f = front(k, [[148.45, 609.79], [148.73, 617.32]], 14.6, [[1.0, 0xcfcac0, CUT], [14.6, gr, B]]), q = f.panels[0], L = q.l, o: Win = { rows: [], frame: DARK, ring: 0.16, trim: 0xd9d5cb }; q.win(L / 2 + 0.6, 1.6, 4.6, 2.2, { ...o, cols: 3, on: true }).win(L / 2 + 0.4, 5.1, 4.8, 1.7, { ...o, cols: 4 }).win(L / 2 + 0.2, 8.1, 5.6, 2.3, { cols: 3, rows: [], glass: 0x23272a, frame: DARK, sill: false }).win(L / 2 + 0.4, 11.6, 4.6, 1.6, { ...o, cols: 4 }); q.door(0.95, 1.2, 1.0, 2.5, 0x2f3134, { rows: [] }); q.stoop(0.95, 1.2, 1.2, { color: 0x8a8c8c });
  { const S = q.go(L / 2 + 0.2, 0.08); S.quad([0, 8.1, 2.8], [0, 8.1, -2.8], [0, 9.0, -2.8], [0, 9.0, 2.8], 0x9fc0c8, G); S.box(0.02, 9.02, 0, 0.06, 0.06, 5.6, 0xaab0b2, 0, 'k'); f.p.frame(); } for (const y of [4.3, 7.4, 10.8]) f.course(y, y + 0.3, 0.1, 0xd9d5cb); f.course(14.2, 14.6, 0.12, 0xd9d5cb); f.done(); pave(k, [[142.9, 609.8], [143.1, 617.3], [148.6, 617.3], [148.4, 609.8]]);
}
/** 1817: great smooth blocks of white stone, one window two floors high, a narrow slit beside it, a dark garage. */
export function n1817(k: Kit) {
  const f = front(k, [[147.64, 620.97], [147.63, 627.55]], 13.9, [[13.9, WHITE, CUT]]), q = f.panels[0], L = q.l, o: Win = { rows: [], frame: DARK, trim: WHITE, sill: false }; q.win(L / 2, 0.05, L - 1.0, 2.9, { cols: 4, rows: [0.33, 0.66], glass: 0x2a2c2f, frame: 0x3a3d40, sill: false }).win(L / 2 + 0.7, 4.4, 3.0, 6.6, { ...o, cols: 3, on: false, rows: [0.18, 0.42, 0.58, 0.82] }).win(1.0, 4.4, 0.75, 6.6, { ...o, rows: [0.42, 0.58] }); q.box(L / 2 + 0.7, 7.2, 3.0, 0.9, 0.02, 0x34383b, 0, -0.12); for (const y of [3.4, 11.6]) f.course(y, y + 0.05, 0.03, 0xc9c2b4); f.course(13.6, 13.95, 0.1, WHITE); f.done(); pave(k, [[143.1, 621], [143.3, 627.6], [147.7, 627.6], [147.6, 621]]);
}
/** 1815, 2006: orange brick between three tall piers of pale stone, dark metal windows, a stone foot with the garage, stairs at the right behind iron. */
export function n1815(k: Kit) {
  const br = 0xb0674a, f = front(k, [[149.85, 629.21], [150.08, 635.85]], 11.4, [[3.0, LIME, CUT], [11.4, br, B]]), q = f.panels[0], o: Win = { rows: [0.3, 0.5, 0.72], cols: 1, frame: DARK, sill: false }; q.win(2.6, 0.05, 4.2, 2.3, { cols: 1, rows: [0.25, 0.5, 0.75], glass: 0x34373a, frame: 0x44484b, sill: false }); for (const u of [1.75, 3.45]) q.win(u, 3.3, 1.15, 6.6, { ...o, on: u < 2 }); q.win(5.75, 5.4, 0.95, 4.5, { ...o, rows: [0.4, 0.6] }); q.door(5.75, 2.2, 1.0, 2.5, 0x2f3134, { rows: [] }); q.stoop(5.75, 1.2, 2.2, { color: LIME, x: 0.8 }); for (const u of [0.7, 2.6, 4.5]) { q.box(u, 3.0, 0.55, 7.6, 0.18, LIME); q.box(u, 10.2, 0.75, 0.35, 0.26, LIME); }
  f.course(3.0, 3.2, 0.1, LIME); f.course(10.5, 11.0, 0.12, LIME); f.cornice(11.0, 0.4, 0.4, LIME); f.done(); const t = front(k, [[151.4, 629.3], [151.6, 635.8]], 12.9, [[12.9, br, B]]); t.panels[0].wins(0.5, 6, 3, 11.6, 0.9, 0.8, { rows: [], sill: false }); t.course(12.6, 12.95, 0.12, LIME); t.done(); pave(k, [[143.3, 629.2], [143.4, 634], [150, 634], [149.8, 629.2]]);
}
/** 756 W Willow: an old workshop of yellow brick, small arched windows filled with glass blocks, a stone door frame, ivy from the corner. */
export function willow756(k: Kit) {
  const br = 0xcfb183, f = front(k, [[145.13, 644.68], [145.5, 674.4]], 8.0, [[8.0, br, B]]), q = f.panels[0], gb: Win = { arch: 'seg', frame: 0xc9d0cf, cols: 3, rows: [0.2, 0.4, 0.6, 0.8], glass: 0xaebfc0, trim: br, head: 0 }; q.win(3.0, 0.02, 3.6, 3.2, { rows: [], glass: 0x23262a, sill: false, frame: 0x23262a }); q.win(7.6, 0.1, 2.0, 2.8, { cols: 2, rows: [], ring: 0.45, trim: 0xd9d2c2, frame: DARK, sill: false }); q.box(8.1, 0.15, 0.85, 2.6, 0.03, 0xaebfc0, 0, -0.12);
  for (const u of [8.4, 12.2, 14.6, 18.0, 22.6, 26.6]) q.win(u, 5.0, 0.8, 1.7, gb); for (const u of [12.4, 15.0]) q.win(u, 1.9, 0.9, 1.2, gb); q.win(23.2, 0.35, 2.3, 3.1, { frame: 0xdfe6e4, cols: 8, rows: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], glass: 0x7f9292, sill: false, trim: br }); for (const u of [18.2, 20.2]) q.win(u, 0.1, 1.5, 3.0, { arch: 'seg', on_: true, frame: 0xb39a6c, rows: [], glass: 0xc2a677, ring: 0.16, trim: 0xb08c5c, sill: false }); f.course(-0.3, 0.3, 0.05, 0xa79a84); f.course(7.85, 8.05, 0.06, 0x8f5a44); f.done(); ivy(q.go(0, 0.04), 0, -13, 3.2, 6.4, 90, 0.04, [0x6b8f4a, 0x7f8a45, 0x5b7a3f]); f.p.frame();
}
/** Gardens, gates and the low white walls of the loft at 1855. */
export function yards(k: Kit) {
  pave(k, [[139.0, 495.2], [139.6, 515.4], [141.9, 515.3], [141.3, 495.2]]); pave(k, [[140.0, 535.6], [140.2, 543.2], [142.0, 543.1], [141.9, 535.6]]);
  gardenWall(k, [138.8, 481.2], [138.8, 482.9], { h: 2.2, c: 0xeae7de, code: CUT, cap: 0xd9d5cb }); gardenWall(k, [138.9, 487.3], [139.3, 490.2], { h: 1.9, c: 0xeae7de, code: CUT, cap: 0xd9d5cb }); hedge(k, [138.4, 487.8], [138.8, 491.0], 0.7, 0.6);
  iron(k, [[139.7, 516.2], [140.0, 533.6]], [[139.75, 517.3], [139.98, 532]], 1.2); shrubs(k, [140.9, 519], [141.2, 531], 9, 0.5); iron(k, [[142.5, 557.6], [142.8, 564.6]], [[142.7, 563.2]], 1.1); curb(k, [143.6, 595.8], [144.0, 602.4], 0.5, 0xc9bda6); iron(k, [[145.4, 635.0], [145.6, 643.8]], [[145.45, 635.9]], 1.7);
}
