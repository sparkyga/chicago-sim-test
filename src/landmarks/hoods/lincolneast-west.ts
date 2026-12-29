import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import { front, mute, type W as Win } from './goldcoast-kit';
import { B, CUT, G, awning, iron, pave, says, shop, shrubs } from './lincolneast-kit';

/** The west side of North Halsted Street from Webster to the theatre and the corner of Lincoln, Belden and Orchard, after pictures of a street camera from October 2022. */
const DARK = 0x24272a, LIME = 0xddd2bc, BLACK = 0x232527, o0: Win = { head: 0.3, trim: LIME, frame: DARK, rows: [0.5] };

/** 1800 at Willow: tan brick with bands of stone over a black shop front with tall panes, a cornice with a small pointed top. */
export function n1800(k: Kit) {
  const c = 0xb08a62, f = front(k, [[97.52, 675.93], [125.53, 675.66], [125.45, 666.48]], 13.4, [[4.2, c, B], [13.4, c, B]]), [s, e] = f.panels, L = e.l;
  for (const y of [5.4, 9.2]) { e.wins(0.7, L - 0.7, 3, y, 1.05, 2.1, o0); s.wins(1.2, s.l - 5, 7, y, 0.95, 1.9, o0); s.win(s.l - 2.4, y, 1.05, 2.1, o0); f.course(y - 0.22, y, 0.05, LIME); f.course(y + 2.1, y + 2.4, 0.04, LIME); }
  for (const u of [1.9, 4.6, 7.3]) e.box(u, 8.3, 0.9, 0.35, 0.05, 0x94613f, B);
  shop(f, 0.15, L - 0.15, 4.1, { i: 1, n: 4, doors: [2], frame: BLACK, sign: 0.7, foot: 0.45, in: 'cafe' }); shop(f, s.l - 5.6, s.l - 0.15, 4.1, { i: 0, n: 2, frame: BLACK, sign: 0.7, in: 'cafe' }); says(e, L / 2, 3.72, 3.4, 0.42, 'WILLOW ROOM', BLACK, '#e4d6b0', 0.2);
  s.wins(2, s.l - 7, 4, 1.2, 1.0, 1.6, o0); s.door(s.l - 7.2, 0.1, 1.1, 2.4, 0x2f3134, { head: 0.3, trim: LIME }); f.cornice(12.3, 1.1, 0.55, 0x8d7355, 0.6); e.gable(L / 2 - 1.9, L / 2 + 1.9, 13.4, 14.3, 0x8d7355, CUT, { back: 0.5, trim: 0x8d7355 }); f.done();
}
/** 1900 at Wisconsin: two floors, pale stone below, brick above, a half round with an ornament in the middle of the parapet. */
export function n1900(k: Kit) {
  const c = 0x9c7b62, st = 0xc4bba9, f = front(k, [[103.07, 434.33], [119.68, 434.01], [119.59, 425.94]], 9.6, [[4.6, st, CUT], [9.6, c, B]]), [s, e] = f.panels, L = e.l, wide: Win = { cols: 3, rows: [0.6], frame: 0x3a3430, sill: true, trim: st };
  e.win(3.0, 1.5, 3.2, 2.1, wide).win(3.0, 5.8, 3.2, 1.9, wide).win(6.3, 5.8, 0.95, 1.9, { ...wide, cols: 1 }); e.door(6.6, 0.15, 1.15, 3.6, 0x33302c, { rows: [0.75], ring: 0.12, trim: 0x55483c }); e.box(3.0, 0.35, 2.6, 0.4, 0.04, 0x2b3034, G);
  s.wins(1, s.l - 1, 5, 5.8, 0.95, 1.8, { ...wide, cols: 1 }); s.wins(1, s.l - 1, 4, 1.5, 1.2, 1.7, { ...wide, cols: 2 }); f.course(4.45, 4.75, 0.08, 0x8c6f5a); f.course(8.6, 8.8, 0.06, st); f.cornice(9.3, 0.35, 0.18, 0x5d4a3c); f.done();
  const S = e.go(L / 2, 0), r = 1.75, n = 12, P = (i: number, q = r): [number, number] => [Math.cos((Math.PI * i) / n) * q, 9.6 + Math.sin((Math.PI * i) / n) * q];
  for (let i = 0; i < n; i++) { const [a, b] = P(i), [u, v] = P(i + 1), [a1, b1] = P(i, r + 0.18), [u1, v1] = P(i + 1, r + 0.18); S.tri([0.02, 9.6, 0], [0.02, b, a], [0.02, v, u], mute(c), B); S.quad([0.1, b, a], [0.1, b1, a1], [0.1, v1, u1], [0.1, v, u], 0x5d4a3c, CUT, true); S.quad([0.1, b1, a1], [-0.35, b1, a1], [-0.35, v1, u1], [0.1, v1, u1], 0x5d4a3c, CUT, true); S.tri([-0.35, 9.6, 0], [-0.35, v, u], [-0.35, b, a], mute(c), B); }
  S.box(0.06, 9.75, 0, 0.1, 0.9, 0.8, LIME, CUT); S.ball(0.08, 10.3, 0, 0.1, 0.35, 0.45, 8, LIME, CUT);
}
/** 1960: three floors of red brick over a blue shop, a terrace cut out of the top floor. */
export function n1960(k: Kit) {
  const f = front(k, [[113.93, 250.07], [113.79, 243.08]], 11.4, [[11.4, 0x97543f, B]]), q = f.panels[0], L = q.l, o: Win = { cols: 2, rows: [0.68], frame: DARK, sill: true, trim: 0xa9674f };
  q.win(1.35, 4.9, 1.6, 2.3, { ...o, cols: 1 }).win(4.6, 5.1, 2.9, 1.7, { ...o, cols: 3 }).win(3.6, 8.3, 1.3, 1.5, { ...o, head: 0.25 }).win(5.6, 8.3, 1.3, 1.5, { ...o, head: 0.25 }).win(1.35, 7.95, 2.0, 2.4, { rows: [], frame: 0x97543f, glass: 0x5b6a70, sill: false }); q.balcony(0.35, 2.35, 7.95, 0.12, 0x8a8a86, { h: 1.0 });
  shop(f, 0.2, L - 0.2, 4.4, { n: 3, doors: [2], frame: 0x24407a, board: 0x3a5fa8, sign: 0.9, in: 'cafe' }); says(q, L / 2, 3.95, 5.4, 0.55, 'CRAB & OYSTER', 0x3a5fa8, '#f0f0ea', 0.2); f.course(7.4, 7.6, 0.05, 0xb07a62); f.cornice(10.9, 0.5, 0.2, 0x7a4334); f.done();
}
/** 2030 and 2032: one long shop front of pale stone with black awnings, brown brick floors with a deep terrace over it. */
export function n2030(k: Kit) {
  const st = 0xcfc3ad, br = 0x6f5448, f = front(k, [[107.33, 101.07], [107.06, 86.45]], 11.9, [[5.3, st, CUT], [11.9, br, B]]), q = f.panels[0], L = q.l, o: Win = { cols: 3, rows: [], frame: DARK, sill: false };
  for (const [u0, u1, kind] of [[0.5, 5.2, 'office'], [5.7, 9.1, 'salon'], [9.6, L - 0.5, 'clothes']] as const) { shop(f, u0, u1, 3.5, { n: 3, doors: [u0 > 5 && u0 < 9 ? 1 : 0], frame: DARK, sign: 0.3, in: kind }); awning(f, u0, u1, 3.35, 0x1e2022, { d: 0.9, h: 0.75 }); }
  for (const u of [0.25, 5.45, 9.35, L - 0.25]) q.box(u, 0, 0.42, 4.4, 0.14, st); f.course(5.05, 5.4, 0.22, st); q.win(L / 2, 5.7, L - 3.4, 2.4, { ...o, cols: 7, on: false }); q.balcony(0.6, L - 0.6, 5.55, 0.16, st, { h: 0.95 });
  q.wins(1.0, L - 1.0, 4, 9.0, 1.7, 1.6, { ...o, cols: 2 }); f.course(8.4, 8.65, 0.08, st); f.course(10.9, 11.1, 0.05, st); f.cornice(11.45, 0.45, 0.35, 0xe2dccd); f.done();
}
/** 2132, 2021: brown brick with a stripe of pale stone at every sill and lintel, four windows side by side, a white wooden shop front. */
export function n2132(k: Kit) {
  const f = front(k, [[105.11, -108.82], [104.82, -116.44]], 14.2, [[14.2, 0x94705d, B]]), q = f.panels[0], L = q.l, wh = 0xe9e6de;
  for (const y of [5.2, 8.5, 11.4]) { q.wins(0.75, L - 0.75, 4, y, 1.15, 1.85, { frame: DARK, rows: [0.5], sill: false }); f.course(y - 0.24, y, 0.06, LIME); f.course(y + 1.85, y + 2.1, 0.05, LIME); q.box(L / 2, y + 0.9, L - 0.05, 0.12, 0.02, LIME, CUT, -0.01); }
  shop(f, 0.12, L - 0.12, 4.1, { n: 3, doors: [1], frame: wh, sign: 0.75, foot: 0.7, in: 'clothes' }); for (const u of [0.25, L / 3, (L * 2) / 3, L - 0.25]) q.box(u, 0, 0.26, 3.9, 0.12, wh, 0); f.course(4.0, 4.3, 0.28, wh); says(q, L / 2, 3.72, 2.4, 0.4, 'GIFTS', wh, '#3a3a3a', 0.16); f.cornice(13.6, 0.6, 0.25, LIME); f.done();
}
/** 1700, the bar in front of the theatre: a wall of glass, clear below, milky at the top, thin steel between the panes. */
export function n1700(k: Kit) {
  const f = front(k, [[126.59, 803.66], [126.72, 798.32], [127.46, 798.12], [127.74, 784.34], [126.88, 784.39], [126.78, 780.51]], 9.0, [[9.0, 0x8ea2a8, 0]]);
  for (const [i, q] of f.panels.entries()) {
    const n = Math.max(1, Math.round(q.l / 1.35)), S = q.go(), w = q.l / n;
    for (let j = 0; j < n; j++) { const a = q.l / 2 - w * j - 0.03, b = a - w + 0.06; for (const [y0, y1, c, m] of [[0.1, 3.1, 0x3b4c55, M.WINDOW], [3.45, 6.6, 0x47606b, (i * 3 + j) % 3 ? G : M.WINDOW], [6.75, 8.95, 0xa8c6cf, G]] as const) S.quad([0.04, y0, a], [0.04, y0, b], [0.04, y1, b], [0.04, y1, a], c, m); }
    for (let j = 0; j <= n; j++) S.box(0.06, 4.5, q.l / 2 - w * j, 0.06, 9, 0.07, 0xb7bec0, 0, 'k'); for (const y of [3.28, 6.68, 8.98]) S.box(0.07, y, 0, 0.1, y < 4 ? 0.34 : 0.14, q.l, 0xb7bec0, 0, 'k');
  }
  const q = f.panels[2]; q.box(4.2, 0.05, 2.4, 2.7, 0.06, 0x22282b, G, 0.06); q.box(4.2, 0.05, 0.08, 2.7, 0.05, 0xb7bec0, 0, 0.12); q.box(4.2, 2.85, 3.4, 0.16, 1.5, 0x9aa3a6, 0); says(q, 9.6, 3.3, 3.6, 0.36, 'STEPPENWOLF', 0xb7bec0, '#2b2f31', 0.14); f.done();
}
/** 1624, the car park of the theatre: concrete frame, dark shop panels between the piers, tall fins with a black lamp box on top, wire mesh round the upper deck. */
export function garage1624(k: Kit) {
  const c = 0xb3aa9a, f = front(k, [[130.98, 928.59], [129.43, 884.91]], 6.2, [[6.2, 0x55524d, CUT]]), q = f.panels[0], L = q.l, n = 6, w = L / n;
  for (let i = 0; i < n; i++) {
    const u = w * (i + 0.5); if (i === 1) { q.win(u, 0.02, w - 1.4, 3.2, { rows: [], sill: false, glass: 0x15171a, frame: 0x3a3a38 }); q.box(u, 3.15, w - 1.4, 0.35, 0.2, 0xd2b23a, 0); }
    else { shop(f, u - w / 2 + 0.55, u + w / 2 - 0.55, 3.5, { n: 3, frame: 0x1e1f21, sign: 0.8, foot: 0.5, in: 'art', doors: i === 4 ? [1] : [] }); if (i % 2) awning(f, u - w / 2 + 0.7, u + w / 2 - 0.7, 3.1, 0x1b1c1e, { d: 0.8, h: 0.6 }); else says(q, u, 3.08, 4.6, 0.5, i === 2 ? 'ENSEMBLE' : 'STEPPENWOLF', 0x1e1f21, '#c23b2e', 0.16); }
    q.win(u, 4.55, w - 0.9, 1.5, { rows: [], sill: false, glass: 0x232323, frame: c }); const S = q.go(u, 0.12); S.quad([0, 6.1, (w - 0.8) / 2], [0, 6.1, -(w - 0.8) / 2], [0, 7.5, -(w - 0.8) / 2], [0, 7.5, (w - 0.8) / 2], 0x6b6f70, M.MESH, true);
  }
  for (const [y, h] of [[3.6, 0.85], [5.6, 0.6]]) q.box(L / 2, y, L, h, 0.18, c); for (let i = 0; i <= n; i++) { const u = Math.min(L - 0.4, Math.max(0.4, w * i)), t = i % 2 ? 8.9 : 7.6; q.box(u, -0.2, 0.75, t, 0.6, c); if (i % 2) q.box(u, t - 0.2, 0.85, 1.2, 0.7, 0x222426, 0); } f.done();
}
/** 656 to 658 West Belden: three floors of orange red brick on the corner, stone sills and lintels, a black awning round the dark green front of the tavern. */
export function belden656(k: Kit) {
  const c = 0xa9583c, st = 0xcdb79a, f = front(k, [[318.04, -455.97], [318.82, -419.54], [320.63, -417.85], [336.18, -418.18]], 12.5, [[12.5, c, B]]), [w, e, s] = f.panels, o: Win = { head: 0.32, trim: st, frame: 0x6a6258, rows: [0.5] };
  for (const y of [4.9, 8.6]) { w.wins(0.8, w.l - 0.6, 11, y, 1.0, 2.0, o); e.win(e.l / 2, y, 1.1, 2.0, o); s.wins(0.6, s.l - 0.6, 5, y, 1.05, 2.0, o); } f.course(7.9, 8.15, 0.06, st); f.course(11.1, 11.25, 0.05, 0x8f4a33);
  for (let i = 0; i < 6; i++) { const u = 2.4 + i * 4.2; w.box(u, 2.3, 1.3, 0.22, 0.08, st); w.box(u, 1.1, 1.15, 1.2, 0.02, 0x8a4430, B); } w.door(27.4, 0.05, 1.1, 2.4, 0x274236, { head: 0.25, trim: st });
  const gr = 0x24352c; shop(f, w.l - 7.5, w.l - 0.1, 3.7, { i: 0, n: 3, frame: gr, sign: 0.6, in: 'cafe' }); shop(f, 0.1, e.l - 0.1, 3.7, { i: 1, n: 1, doors: [0], frame: gr, sign: 0.6, in: 'cafe' }); shop(f, 0.1, s.l - 0.3, 3.7, { i: 2, n: 6, doors: [3], frame: gr, sign: 0.6, in: 'cafe' });
  awning(f, w.l - 7.5, w.l, 2.95, 0x191b1c, { d: 1.2, h: 1.15, i: 0 }); awning(f, 0, e.l, 2.95, 0x191b1c, { d: 1.2, h: 1.15, i: 1 }); awning(f, 0, s.l - 0.2, 2.95, 0x191b1c, { d: 1.2, h: 1.15, i: 2 }); says(s, 5.2, 2.82, 3.6, 0.26, 'THE BAD APPLE', 0x191b1c, '#d8d2c2', 1.23);
  f.cornice(11.7, 0.8, 0.3, c, 0.45); for (const u of [3, 9, 15, 21, 27, 33]) w.box(u, 12.5, 0.55, 0.75, 0.5, c, B, -0.5); f.done();
}
/** 2270 to 2274 North Lincoln at Orchard: red brick with a pointed gable over a round arch, the black front of a bar at the corner. */
export function lincoln2270(k: Kit) {
  const c = 0xa25642, st = 0xcab49a, f = front(k, [[341.25, -362.57], [322.46, -380.34], [320.17, -379.44], [320.65, -351.46]], 12.9, [[12.9, c, B]]), [n, e, w] = f.panels, L = n.l, m = L * 0.42, o: Win = { head: 0.34, trim: st, frame: 0x4a3d36, rows: [0.5] };
  for (const y of [4.9, 8.5]) { n.wins(0.6, m - 3.4, 3, y, 1.05, 2.1, o); n.wins(m - 3.0, m + 3.0, 3, y, y > 8 ? 1.1 : 1.35, 2.1, y > 8 ? { ...o, arch: 'round', ring: 0.28, head: 0 } : o); n.wins(m + 3.4, L - 0.6, 4, y, 1.05, 2.1, o); e.win(e.l / 2, y, 1.1, 2.1, o); w.wins(0.8, w.l - 0.8, 7, y, 1.0, 2.0, o); }
  f.course(4.4, 4.62, 0.08, st); f.course(8.05, 8.25, 0.06, st); shop(f, 0.2, m - 3.2, 4.2, { i: 0, n: 3, doors: [2], frame: 0x3a302a, sign: 0.7, in: 'office' }); shop(f, m - 2.9, m + 3.1, 4.2, { i: 0, n: 3, doors: [1], frame: 0x4d2f26, sign: 0.7, in: 'clothes' });
  shop(f, m + 3.4, L - 0.1, 4.2, { i: 0, n: 5, doors: [2], frame: BLACK, sign: 0.8, in: 'cafe' }); shop(f, 0.1, e.l - 0.1, 4.2, { i: 1, n: 1, doors: [0], frame: BLACK, sign: 0.8, in: 'cafe' }); shop(f, 0.1, 6.5, 4.2, { i: 2, n: 3, frame: BLACK, sign: 0.8, in: 'cafe' });
  says(n, (m + 3.4 + L) / 2, 3.78, 5.2, 0.6, 'HALLIGAN BAR', BLACK, '#d8b45a', 0.18); says(w, 3.3, 3.78, 4.2, 0.55, 'HALLIGAN BAR', BLACK, '#d8b45a', 0.18); f.cornice(12.1, 0.8, 0.35, 0x7d3f31, 0.45); f.done();
  n.gable(m - 3.1, m + 3.1, 12.9, 15.8, c, B, { trim: st, back: 4 }); { const S = n.go(m, 0.03); for (const z of [-0.55, 0.55]) S.quad([0, 13.2, z + 0.45], [0, 13.2, z - 0.45], [0, 14.3, z - 0.45], [0, 14.3, z + 0.45], 0x34424b, G); S.box(0.05, 13.12, 0, 0.1, 0.16, 2.3, st, CUT); }
}
/** 754 West Belden: iron before two low floors of brown brick; the walls themselves are a page. */
export function rails(k: Kit) {
  k.cast = 0; iron(k, [[118.2, -435.4], [118.4, -418.2], [138.4, -418.3]], [[118.3, -427.3], [130, -418.2]], 1.4); shrubs(k, [119.0, -434.4], [119.1, -428.8], 5, 0.5); shrubs(k, [121, -418.9], [128, -418.9], 6, 0.45);
  pave(k, [[126.7, 803.6], [126.8, 798.4], [128.6, 798.3], [128.5, 803.5]], 0xcfc9bd);
}
