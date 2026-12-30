import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import { front, type W as Win } from './goldcoast-kit';
import { awning, B, CUT, says, shop } from './lincolneast-kit';

/** Old works and stores west of Halsted Street that have a new use. No photo: use and signs come from the licences and sign permits of the city, year and size from the county. */
const DARK = 0x24272a, STONE = 0xd2c7b0;

/** 1030 to 1056 West North Avenue, 1959, after a street photo of 2023: storage by the month in a brick warehouse. Brick piers to the roof, three wide panes in every bay, one bay all of glass between thin piers, green
 *  awnings along the sidewalk over a dark foot, two doors for trucks. */
export function storage1030(k: Kit) {
  const br = 0x8f5040, FOOT = 0x3a4542, AWN = 0x3f9a63, f = front(k, [[-457.19, 1011.29], [-356.44, 1009.04], [-366.21, 992.82]], 14.9, [[1.1, FOOT, CUT], [14.9, br, B]]), [s, e] = f.panels, n = 18, w = s.l / n, o: Win = { cols: 3, rows: [], frame: 0x4a5250, trim: STONE };
  for (let j = 0; j < n; j++) {
    const u = w * (j + 0.5);
    if (j === 1) { s.win(u, 1.3, w - 1.2, 12.3, { cols: 4, rows: [0.24, 0.27, 0.5, 0.53, 0.76, 0.79], frame: 0x3c3a36, sill: false }); continue; }
    for (const y of [4.9, 8.2, 11.5]) s.win(u, y, w - 1.4, 2.2, o);
    if (j === 4 || j === 12) { s.win(u, 0.05, 3.9, 3.4, { rows: [0.2, 0.4, 0.6, 0.8], sill: false, frame: 0x7c8284, glass: 0xa9b0b0, head: 0.35, trim: STONE }); s.box(u, 3.6, 4.4, 0.18, 1.0, 0x6b7072, 0); } else if (j < 14) { s.win(u, 1.3, w - 1.5, 2.1, { ...o, glass: 0x6f9a7c }); awning(f, u - w / 2 + 0.6, u + w / 2 - 0.6, 3.15, AWN, { d: 0.8, h: 0.8 }); }
  }
  for (let j = 0; j <= n; j++) s.box(Math.min(s.l - 0.4, Math.max(0.4, w * j)), 1.1, 0.72, 13.2, 0.16, br, B); f.course(4.1, 4.35, 0.12, STONE); f.course(14.2, 14.45, 0.1, STONE); f.cornice(14.55, 0.35, 0.14, STONE);
  shop(f, s.l - w * 4 + 0.5, s.l - 0.5, 4.0, { n: 8, doors: [4], frame: 0x2f5a8a, sign: 0.8, in: 'office' }); says(s, s.l - w * 2, 3.62, 9, 0.62, 'SELF STORAGE', 0x2f5a8a, '#f2f0e8', 0.2);
  for (const y of [1.5, 4.9, 8.2, 11.5]) e.wins(0.8, e.l - 0.8, 4, y, 3.0, 2.0, o); for (const [q, u, W] of [[s, s.l - 10, 15], [e, e.l / 2, 13]] as const) { q.box(u, 12.0, W, 1.5, 0.22, 0xe9e6dc, 0, 0.18); says(q, u, 12.75, W - 0.8, 1.1, 'MINI MALL STORAGE', 0xe9e6dc, '#2f5a8a', 0.42); } f.done();
}
/** 1515 to 1535 North Dayton: a children's club behind the long brick front of a works, piers and steel windows, a blue awning at its door. */
export function club1535(k: Kit) {
  const br = 0xb49a74, f = front(k, [[54.39, 1146.7], [55.94, 1222.8]], 7.6, [[0.9, 0xa79f90, CUT], [7.6, br, B]]), q = f.panels[0], n = 13, w = q.l / n;
  for (let j = 0; j < n; j++) {
    const u = w * (j + 0.5), o: Win = { cols: 5, rows: [0.33, 0.66], frame: 0xbab7a8, trim: STONE };
    if (j === 9) { shop(f, u - w / 2 + 0.55, u + w / 2 - 0.55, 3.6, { n: 3, doors: [1], frame: DARK, sign: 0.5, in: 'gym' }); awning(f, u - w / 2 + 0.3, u + w / 2 - 0.3, 2.95, 0x2c5f94, { d: 1.6, h: 0.9 }); says(q, u, 2.82, 4.2, 0.27, 'THE MENOMONEE CLUB', 0x2c5f94, '#f3f1ea', 1.63); q.win(u, 4.6, w - 1.3, 1.9, o); }
    else if (j === 2) { q.win(u, 0.05, 3.6, 3.3, { rows: [0.25, 0.5, 0.75], sill: false, frame: 0x6a7072, glass: 0x9aa2a2, head: 0.3, trim: STONE }); q.win(u, 4.6, w - 1.3, 1.9, o); }
    else { q.win(u, 1.15, w - 1.3, 2.3, { ...o, on: j % 4 === 1 }); q.win(u, 4.6, w - 1.3, 1.9, { ...o, on: j % 5 === 3 }); }
  }
  for (let j = 0; j <= n; j++) q.box(Math.min(q.l - 0.35, Math.max(0.35, w * j)), 0.9, 0.62, 6.5, 0.14, br, B); f.course(3.85, 4.1, 0.1, STONE); f.cornice(7.2, 0.4, 0.16, STONE); f.done();
}
/** 940 West Weed: a bar with a stage in a low works of tan brick, dark wood round the door, small panes. */
export function bar940(k: Kit) {
  const f = front(k, [[-190.76, 1121.68], [-157.61, 1120.26]], 4.9, [[0.7, 0x8f877a, CUT], [4.9, 0xb0946c, B]]), q = f.panels[0], L = q.l, m = L * 0.42;
  for (const u of [3.4, 9.0, L - 14.6, L - 9.2, L - 3.8]) q.win(u, 1.25, 3.4, 1.7, { cols: 5, rows: [0.5], frame: DARK, trim: STONE, on: u > 5 });
  q.box(m, -0.1, 6.4, 3.9, 0.2, 0x3b2c24, M.BOARDS); q.box(m, 0.05, 1.9, 2.5, 0.05, 0x5b3a28, 0, 0.2); q.box(m, 0.05, 0.06, 2.5, 0.03, 0x1f1a17, 0, 0.26); for (const u of [m - 2.1, m + 2.1]) q.box(u, 1.0, 1.2, 1.4, 0.03, 0x3a332b, M.WINDOW, 0.2);
  q.box(m, 2.85, 6.6, 0.16, 1.3, 0x24201d, 0); says(q, m, 3.42, 4.4, 0.62, "JOE'S BAR", 0x3b2c24, '#e9c46a', 0.24); f.cornice(4.55, 0.35, 0.12, STONE); f.done();
}
/** 1160 North Halsted: a store of 2014 that stands empty, a raised blue corner with bare fixings, papered panes. */
export function empty1160(k: Kit) {
  const wh = 0xdedbd2, f = front(k, [[148.69, 1863.55], [148.19, 1828.31]], 5.4, [[0.9, 0x9b978d, CUT], [5.4, wh, CUT]]), q = f.panels[0], L = q.l;
  for (let u = 2.4; u < L - 9; u += 4.8) { q.win(u + 1.6, 0.9, 3.8, 2.5, { cols: 3, rows: [], sill: false, frame: 0x3f4649, glass: 0xa9977a }); q.box(u + 1.6, 3.55, 4.2, 0.14, 0.9, 0x55606a, 0); } for (let u = 0; u < L; u += 4.8) q.box(u + 0.3, 0, 0.5, 5.2, 0.14, 0xc9c5ba);
  q.box(L - 4.6, -0.1, 8.2, 7.0, 0.55, 0x3f6a8c, 0); q.box(L - 4.6, 0.05, 5.2, 2.9, 0.05, 0x39474f, M.GLASS, 0.55); for (const u of [L - 7.2, L - 5.9, L - 4.6, L - 3.3, L - 2]) q.box(u, 0.05, 0.09, 2.9, 0.08, 0xb7bdbf, 0, 0.56); q.box(L - 4.6, 3.05, 6.4, 0.2, 1.8, 0xc9cdce, 0); for (const u of [-2.4, -1.2, 0, 1.2, 2.4]) q.box(L - 4.6 + u, 5.2, 0.08, 0.08, 0.05, 0x23343f, 0, 0.55); f.done();
}
/** 360 West Wendell, 1933: the station of the power company, walled up fields between piers, a steel door; red brick on a dark foot after a street photo of 2019. */
export function power360(k: Kit) {
  const br = 0x99503c, f = front(k, [[976.11, 2069.41], [1003.7, 2068.41], [1003.08, 2050.42]], 5.4, [[0.8, 0x5a463e, B], [5.4, br, B]]);
  for (const [i, q] of f.panels.entries()) { const n = i ? 4 : 6, w = q.l / n; for (let j = 0; j < n; j++) { const u = w * (j + 0.5); if (!i && j === 2) { q.door(u, 0.1, 1.9, 2.6, 0x4f5f58, { leaves: 2, head: 0.3, trim: STONE }); continue; } q.box(u, 1.2, w - 1.7, 2.6, 0.02, 0x8c4735, B); q.box(u, 1.05, w - 1.5, 0.16, 0.12, STONE); q.box(u, 3.8, w - 1.5, 0.22, 0.08, STONE); if (j % 2) q.win(u, 3.0, w - 2.3, 0.6, { cols: 1, rows: [0.3, 0.6], sill: false, frame: 0x5b6362, glass: 0x4a5250 }); } for (let j = 0; j <= n; j++) q.box(Math.min(q.l - 0.35, Math.max(0.35, w * j)), 0.8, 0.6, 4.2, 0.14, br, B); }
  f.course(4.5, 4.7, 0.1, STONE); f.cornice(5.0, 0.4, 0.2, STONE); f.done();
}
