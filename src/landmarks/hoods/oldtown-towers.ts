import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { clearWall, group, quarter, write, box, type Kit } from '../exteriors/kit';
import { decks, plain } from './goldcoast-drive';
import { High } from './towersnorth-kit';

/** 1250 N LaSalle, after the view from the Hancock tower: pale ribs from the garage to the roof, balconies in the bays between them, bare ends with joints. */
function lasalle1250(k: Kit) {
  k.cast = 200; const H = new High(k), C = 0xddd8c8, DARK = 0x3b4043, y0 = 11.5, y1 = 50.6, N = 13, h = (y1 - y0) / N;
  { // the street side; towards the alley the survey has a ragged edge, so the wall of the map stays as it is
    const e = H.edge([1392.05, 1669.31], [1390.53, 1615.27]), n = 10, u = e.l / n; for (let i = 0; i <= n; i++) { const s = Math.min(e.l - 0.45, Math.max(0.45, i * u)); H.bar(e, s - 0.45, s + 0.45, y0 - 0.4, y1 + 0.3, 1.25, C, M.CONCRETE, 0, 'b'); }
    for (let i = 0; i < n; i++) if (i % 3 !== 1) decks(H, e, i * u + 0.45, (i + 1) * u - 0.45, y0, h, N, 1.2, C, DARK, 0.95);
    H.bar(e, 0, e.l, y1 - 0.2, y1 + 0.5, 1.35, C, M.CONCRETE);
  }
  plain(H, H.edge([1375.1, 1669.45], [1392.05, 1669.31]), 10.8, y1 + 0.5, 13, C, 0xc2bcab); plain(H, H.edge([1390.53, 1615.27], [1377, 1615.65]), 10.8, y1 + 0.5, 13, C, 0xc2bcab);
}

/** 1444 N Orleans: three gables with a stone edge over the front on Orleans Street, and balconies below two of them. */
function royalton(k: Kit) {
  k.cast = 160; const H = new High(k), e = H.edge([1025.31, 1251.27], [1023.64, 1221.28]), B = 0x94604c, L = 0xcfc7b4, y = 38.6, u = e.l / 3, o = (s: number, d: number, q: number) => H.on(e, s, d, q);
  for (let i = 0; i < 3; i++) {
    const m = (i + 0.5) * u, w = 3.9, t = y + 3.4; H.S.tri(o(m - w, 0.12, y), o(m + w, 0.12, y), o(m, 0.12, t), B, M.BRICK); H.S.tri(o(m + w, -0.4, y), o(m - w, -0.4, y), o(m, -0.4, t), B, M.BRICK);
    for (const q of [-1, 1]) { const a = m + q * (w + 0.15), P = (f: number, d: number, up: number) => o(a + (m - a) * f, d, y - 0.05 + 3.5 * f + up); const f = [P(0, 0.28, 0), P(1, 0.28, 0), P(1, 0.28, 0.38), P(0, 0.28, 0.38)], c = [P(0, 0.28, 0.38), P(1, 0.28, 0.38), P(1, -0.5, 0.38), P(0, -0.5, 0.38)]; for (const r of [f, c]) H.S.quad(r[0], r[1], r[2], r[3], L, M.STONE, true); }
    H.panel(e, m - 0.55, m + 0.55, y + 0.5, y + 1.7, 0.16, 0x39434a, M.GLASS); H.bar(e, m - 0.75, m + 0.75, y + 0.3, y + 0.5, 0.26, L, M.STONE);
  }
  H.bar(e, 0, e.l, y - 0.45, y, 0.3, L, M.STONE); for (const i of [0, 2]) decks(H, e, (i + 0.5) * u - 1.9, (i + 0.5) * u + 1.9, 12.6, 3.3, 7, 1.35, L, 0x2b2e30, 1);
}

/** 1325 N Wells, after the view from the Hancock tower and the photo from the air: a frame of dark metal, broad glass, the bare pale wall of the stairs at the south corner, a glass shop at the street. */
function wells1325(k: Kit) {
  k.cast = 140; const H = new High(k), w = H.edge([1292.68, 1487.04], [1293.18, 1508.73]), s = H.edge([1293.18, 1508.73], [1331.18, 1507.86]), D = 0x2d3135, P = 0xcfc8b6, g = 5.6, y1 = 27.9, h = 3.05;
  H.bar(w, 0, w.l, g, 9.6, 0.1, D, M.STEEL, 0, 'b'); for (let i = 0; i < 4; i++) H.panel(w, 0.7 + i * 4.1, 4.4 + i * 4.1, g + 0.4, 9, 0.16, 0x37434a, M.WINDOW);
  for (let i = 0; i <= 5; i++) { const q = Math.min(17.2, 0.25 + i * 3.4); H.bar(w, q - 0.22, q + 0.22, 9.6, y1, 0.45, D, M.STEEL, 0, 'b'); } for (let f = 0; f <= 6; f++) H.bar(w, 0, 17.4, 9.6 + f * h - 0.18, 9.6 + f * h + 0.18, 0.5, D, M.STEEL);
  for (const q of [0, 3]) decks(H, w, q * 3.4 + 0.5, q * 3.4 + 3.3, 9.6 + h, h, 5, 1.4, 0x3a3e42, 0x7e8b92, 1);
  H.bar(w, 17.4, w.l, g - 0.2, y1 + 0.9, 0.5, P, M.CONCRETE, 0, 'b'); H.bar(s, -0.5, 5.2, g - 0.2, y1 + 0.9, 0.3, P, M.CONCRETE, 0, 'b');
  k.wall(1292.68, 1487.04, 1293.18, 1508.73).board(4.2, 0.55, (c, W, V) => { c.clearRect(0, 0, W, V); write(c, 'OSAKA EBISU', W / 2, V / 2, W * 0.96, V * 0.9, '#f2efe6'); }, 0.62, 3.75, 3.2, { cut: true, key: 'ot-wells1325' });
}

/** 1219 N Wells, after a picture of the street camera of 2022: a cage of bare concrete, two openings side by side on every floor and deep shadow behind, a door of steel plates, a restaurant. */
function wells1219(k: Kit) {
  k.cast = 120; const H = new High(k), e = H.edge([1298.14, 1721.8], [1298.35, 1731.32]), C = 0xbdbdb5, g = 5.5, y1 = 23.6, n = 5, h = (y1 - 9.1) / 4, w = e.l;
  for (let f = 0; f < 4; f++) for (const s of [0, 1]) { const a = 0.3 + s * (w / 2 - 0.05), b = a + w / 2 - 0.5; H.panel(e, a, b, 9.1 + f * h, 9.1 + (f + 1) * h, 0.07, 0x4a4c4b, M.CONCRETE); H.panel(e, a + 0.4, b - 0.4, 9.5 + f * h, 9.1 + (f + 1) * h - 0.7, 0.12, 0x323b40, M.WINDOW); H.bar(e, a, b, 9.1 + f * h + 0.95, 9.1 + f * h + 1.02, 0.82, 0x6c7072, M.STEEL, 0.77); }
  for (const s of [0.18, w / 2, w - 0.18]) H.bar(e, s - 0.2, s + 0.2, g, y1 + 0.3, 0.85, C, M.CONCRETE, 0, 'b'); for (let f = 0; f <= n - 1; f++) H.bar(e, 0, w, 9.1 + f * h - 0.24, 9.1 + f * h + 0.14, 0.88, C, M.CONCRETE);
  H.panel(e, 0.5, 3.1, g, 8.6, 0.1, 0x55585a, M.CONCRETE); H.panel(e, 0.9, 2.3, g + 0.05, 8, 0.14, 0x8c8f8f, M.STEEL); for (const y of [6.3, 6.9, 7.5]) H.panel(e, 1.35, 1.85, y - 0.14, y + 0.14, 0.17, 0x2c2f31); H.panel(e, 4.95, w - 0.55, g + 0.35, 8.5, 0.14, 0x37434a, M.WINDOW);
}

/** The south side of the garage at 230 W North: piers and walls of face brick before the decks, glass fronts below. */
function pipers(k: Kit) {
  k.cast = 90; const H = new High(k), e = H.edge([1116.1, 968.17], [1179.36, 967.04]), B = 0x82594b, L = 0xc9c0ad, g = 6, n = 10, u = e.l / n;
  for (let i = 0; i <= n; i++) { const s = Math.min(e.l - 0.6, Math.max(0.6, i * u)); H.bar(e, s - 0.6, s + 0.6, g - 0.2, 19.2, 0.4, B, M.BRICK, 0, 'b'); H.bar(e, s - 0.7, s + 0.7, 19.2, 19.5, 0.5, L, M.STONE); }
  for (const [a, b] of [[9.2, 10.4], [12, 13.3], [15, 16.3], [17.9, 19.1]]) H.bar(e, 0, e.l, a, b, 0.24, B, M.BRICK); H.bar(e, 0, e.l, 10.4, 10.65, 0.34, L, M.STONE);
  for (let i = 0; i < n; i++) { H.panel(e, i * u + 0.6, (i + 1) * u - 0.6, g, 9.2, 0.1, 0x25292b); H.panel(e, i * u + 0.8, (i + 1) * u - 0.8, g + 0.45, 8.8, 0.14, 0x3a464c, M.WINDOW); H.panel(e, (i + 0.5) * u - 0.05, (i + 0.5) * u + 0.05, g + 0.45, 8.8, 0.17, 0x25292b); }
}

/** The entrance of the supermarket at 424 W Division, towards the parking lot, where its outline steps forward: a higher piece of wall with the name, glass doors under a long flat roof, windows on both sides. How it really looks is a guess, the name is from the licence. */
function market(k: Kit) {
  k.cast = 90; const H = new High(k), e = H.edge([850.7, 1687.5], [877, 1686.9]), T = 0xcbb999, D = 0x3a3d40, g = k.ground(864, 1690), m = e.l / 2;
  H.bar(e, m - 8, m + 8, g - 0.2, g + 9.4, 0.4, T, M.STONE, 0, 'b'); H.bar(e, m - 8.2, m + 8.2, g + 9.4, g + 9.8, 0.6, 0x7d6a55, M.STONE, -0.3); H.bar(e, m - 9.5, m + 9.5, g + 3.5, g + 3.95, 3.2, D, M.STEEL, 0.4); for (const s of [m - 9.1, m, m + 9.1]) { H.bar(e, s - 0.14, s + 0.14, g - 0.1, g + 3.5, 3.05, D, M.STEEL, 2.77, 'tb'); }
  for (const c of [m - 4.2, m + 4.2]) { H.panel(e, c - 2.6, c + 2.6, g + 0.05, g + 3.3, 0.44, D); for (const [a, b] of [[-2.45, -1.3], [-1.2, -0.04], [0.04, 1.2], [1.3, 2.45]]) H.panel(e, c + a, c + b, g + 0.1, g + 3.1, 0.48, 0x3d4a50, M.WINDOW); } H.panel(e, m - 1.2, m + 1.2, g + 0.8, g + 2.9, 0.44, 0x8a7a66);
  for (const [a, b] of [[0.5, m - 8.4], [m + 8.4, e.l - 0.5]]) { H.panel(e, a, b, g + 0.7, g + 3.2, 0.06, D); H.panel(e, a + 0.12, b - 0.12, g + 0.82, g + 3.08, 0.1, 0x3d4a50, M.WINDOW); }
  for (const s of [m - 9.1, m, m + 9.1]) k.at(e.a[0] + e.u[0] * s + e.n[0] * 2.9, e.a[1] + e.u[1] * s + e.n[1] * 2.9, 0).block([[-0.15, -0.15], [0.15, -0.15], [0.15, 0.15], [-0.15, 0.15]], 0, 3.4); // places last: they share one frame with what is drawn
  k.wall(850.7, 1687.5, 877, 1686.9).board(9, 1.5, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'JEWEL-OSCO', w / 2, h / 2, w * 0.96, h * 0.92, '#a32c2c'); }, 0.44, 6.6, 0, { cut: true, key: 'ot-market' });
}

/** The store of boxes at 1516 N Orleans: its name on the wall, plain letters. */
const boxes = (ax: number, az: number, bx: number, bz: number, y: number, key: string) => (k: Kit) => {
  k.cast = 0; k.wall(ax, az, bx, bz).board(7.5, 1.2, (c, w, h) => { box(c, 0, 0, w, h, '#e9e6dc'); box(c, 0, h * 0.9, w, h * 0.1, '#a9392e'); write(c, 'US STORAGE CENTERS', w / 2, h * 0.47, w * 0.92, h * 0.62, '#23303f'); }, 0.12, y, 0, { key });
};

/** Towers and blocks of Old Town that carry more than their page can say. */
export function towers(g: Game) {
  group(g, 'ot-lasalle1250', 1380, 1642, 420, lasalle1250); group(g, 'ot-royalton', 1024, 1236, 300, royalton); group(g, 'ot-pipers', 1148, 967, 240, pipers);
  clearWall(g, 850.7, 1687.5, 877, 1686.9, 4); group(g, 'ot-market', 864, 1690, 260, market);
  quarter(g, 'ot-wellsnew', 1296, 1610, [['ot-wells1325', 1293, 1498, 300, wells1325], ['ot-wells1219', 1298, 1727, 240, wells1219]]);
  quarter(g, 'ot-boxes', 1010, 1115, [['ot-boxes1', 1021, 1128, 200, boxes(1022, 1150.3, 1020.7, 1105, 9, 'ot-boxes')], ['ot-boxes2', 958, 1086, 200, boxes(958.1, 1075.8, 958.8, 1097.6, 7.4, 'ot-boxes')]]);
}
