import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { Shape } from '../../world/build/shape';
import type { Kit } from '../exteriors/kit';
import { Standins } from '../exteriors/standins';
import { letters } from './parts';
import { High, type Edge, type P2 } from './towersnorth-kit';

const LIME = 0xd9d0bd, CREAM = 0xeae0c8, COPPER = 0x5f9a88, SLATE = 0x596165, DARK = 0x2a3036;

/** Upright strips along a wall, one at every window line or at every `step` metres. */
function piers(H: High, e: Edge, step: number, w: number, y0: number, y1: number, d: number, h: number, m: number = M.STONE, d0 = 0) {
  const n = Math.max(1, Math.round(e.l / step));
  for (let i = 0; i <= n; i++) { const s = Math.min(e.l - w / 2, Math.max(w / 2, (i * e.l) / n)); H.bar(e, s - w / 2, s + w / 2, y0, y1, d, h, m, d0, 'b'); }
}
/** Half a ring of stone: an arch with its middle at `s`, `y`. */
function arch(H: High, e: Edge, s: number, y: number, r0: number, r1: number, d: number, h: number, m: number = M.STONE, n = 10) {
  for (let i = 0; i < n; i++) { const a = Math.PI * (1 - i / n), b = Math.PI * (1 - (i + 1) / n), P = (t: number, r: number) => H.on(e, s + Math.cos(t) * r, d, y + Math.sin(t) * r); if (r0) H.S.quad(P(b, r0), P(b, r1), P(a, r1), P(a, r0), h, m); else H.S.tri(H.on(e, s, d, y), P(b, r1), P(a, r1), h, m); }
}
/** A blank wall over the windows that the rules draw, with a joint at every floor. */
function blank(H: High, e: Edge, s0: number, s1: number, y0: number, y1: number, n: number, h: number, joint: number, m: number = M.CONCRETE) {
  H.bar(e, s0, s1, y0, y1, 0.12, h, m, 0, 'b');
  for (let i = 1; i < n; i++) { const y = y0 + ((y1 - y0) * i) / n; H.bar(e, s0, s1, y - 0.06, y + 0.06, 0.15, joint, 0, 0.12, 'lrtb'); }
}

/** Belden-Stratford: a cornice, over it a slate mansard with a round-headed dormer over every window, stone over the lower floors, and the arched entrance between the two wings. */
function belden(H: High) {
  const R: P2[] = [[1053.87, -478.6], [1054.98, -432.2], [1100.75, -433.12], [1100.28, -450.34], [1070.55, -449.67], [1070.34, -461.41], [1100.37, -462.08], [1099.59, -479.92]], y = 53.6, { S } = H;
  H.band(R, y - 0.9, y + 0.5, 0.75, CREAM); H.band(R, y - 4.4, y - 4, 0.3, CREAM); H.band(R, 17.2, 18, 0.4, CREAM); H.band(R, 9.6, 10, 0.2, CREAM);
  H.hat(R, y + 0.5, 60.8, 2, SLATE, M.SHINGLE, 0x8f8a7e); H.solid(R, y, 60.8);
  H.edges(R).forEach((e, i) => {
    if (e.l < 9) return; const n = Math.round(e.l / 4.4);
    for (let j = 0; j < n; j++) H.dormer(e, ((j + 0.5) * e.l) / n, 2.9, y + 0.5, 59.4, 0.12, 2.1, { stone: CREAM, roof: SLATE, round: true });
    // Tall windows on the second floor, and corners of cut stone.
    if (i !== 4 && i !== 7) for (let j = 0; j < n; j++) { const s = ((j + 0.5) * e.l) / n; H.panel(e, s - 1.05, s + 1.05, 11, 14.4, 0.1, DARK, M.GLASS); if (!H.far) { arch(H, e, s, 14.4, 0, 1.05, 0.1, DARK, M.GLASS, 6); arch(H, e, s, 14.4, 1.05, 1.4, 0.14, CREAM, M.STONE, 6); } }
    for (const s of [0.55, e.l - 0.55]) H.bar(e, s - 0.55, s + 0.55, 18, y - 0.9, 0.14, CREAM, M.STONE, 0, 'tb');
  });
  // The entrance hall fills the foot of the court.
  const f = H.edge([1100.75, -450.3], [1100.75, -462.1]), m = f.l / 2, g = 5.1;
  H.house(f, 0, f.l, 0, 30, g, 13.6, CREAM, M.STONE); H.solid([[1070.5, -461.5], [1070.5, -449.7], [1100.75, -450.3], [1100.75, -462.1]], g, 13.6);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 - 1, b = ((i + 1) / 8) * 2 - 1, t = (u: number) => 13.6 + 2.1 * (1 - u * u); S.quad(H.on(f, m + a * m, 0.02, 13.5), H.on(f, m + b * m, 0.02, 13.5), H.on(f, m + b * m, 0.02, t(b)), H.on(f, m + a * m, 0.02, t(a)), CREAM, M.STONE, true); }
  if (H.far) return;
  H.panel(f, m - 2.6, m + 2.6, g, 9.7, 0.06, DARK, M.GLASS); arch(H, f, m, 9.7, 0, 2.6, 0.06, DARK, M.GLASS); arch(H, f, m, 9.7, 2.6, 3.3, 0.3, 0xf2ead6); for (const s of [-2.95, 2.95]) H.bar(f, m + s - 0.35, m + s + 0.35, g, 9.7, 0.3, 0xf2ead6, M.STONE, 0, 'tb');
  for (const s of [-1.3, 0, 1.3]) H.bar(f, m + s - 0.06, m + s + 0.06, g, 12, 0.12, 0x1c1c1c, 0, 0.05, 'tb');
  H.bar(f, m - 3.4, m + 3.4, 8.6, 8.9, 2.6, 0x1f2422, M.STEEL); for (const s of [-4.4, 4.4]) { H.bar(f, m + s - 0.2, m + s + 0.2, 8, 8.8, 0.5, 0xf3dfae, M.LAMP, 0.1); H.bar(f, m + s - 0.26, m + s + 0.26, 8.8, 8.95, 0.56, 0x1c1c1c); }
}

/** 399 W Fullerton: stone ornament around the upper floors of two bays, a green copper mansard with dormers on each. */
function f399(H: High) {
  const e = H.edge([919.4, -607.6], [893.3, -607.6]);
  H.band([[893.34, -606.99], [893.54, -593.11], [919.61, -593.97], [919.41, -607.54]], 60.2, 61, 0.35, LIME);
  for (const y of [23.4, 48]) H.bar(e, 0, e.l, y, y + 0.7, 1.35, LIME, M.STONE);
  for (const a of [4.9, 15.4]) {
    const b = a + 5.8, c = (s: number, d: number): P2 => [e.a[0] - s, e.a[1] - d];
    for (let i = 0; i <= 4; i++) { const s = a + 0.3 + (i * 5.2) / 4; H.bar(e, s - 0.28, s + 0.28, 48.7, 60.4, 1.35, LIME, M.STONE, 0, 'b'); }
    for (const y of [52.2, 55.8, 59.6]) H.bar(e, a, b, y, y + 0.9, 1.25, LIME, M.STONE);
    H.hat([c(a, 1.35), c(b, 1.35), c(b, -5), c(a, -5)], 60.8, 66.6, 1.2, COPPER, M.STEEL, 0x7f9f94);
    for (const s of [a + 1.6, b - 1.6]) H.dormer(e, s, 1.7, 61, 63.6, 1.25, 1.4, { stone: LIME, roof: COPPER });
  }
}

/** 2314 N Lincoln Park West: blank sides of pale panels, two stacks of balconies to the park. */
function n2314(H: High) {
  const C = 0xe7dccd, J = 0xc9bdac;
  blank(H, H.edge([1086.18, -479.2], [1104.9, -479.9]), 0, 18.6, 12, 84.9, 27, C, J); blank(H, H.edge([1104.01, -498.32], [1086, -497.85]), 0, 18, 12, 84.9, 27, C, J);
  const e = H.edge([1105.1, -480.94], [1105.1, -497.5]); for (let f = 0; f < 27; f++) for (const s of [0.2, 11.6]) H.balcony(e, s, s + 4.8, 11.4 + f * 2.72, 1.5, C, 0x5b5a57);
}

/** 2150 N Lincoln Park West: white terra cotta over the four lowest and the three highest floors, tall arches at the street. */
function n2150(H: High) {
  const R: P2[] = [[1071.55, -211.61], [1071.63, -203.06], [1073.01, -203.05], [1073.45, -174.13], [1112.68, -174.79], [1111.66, -212.67]], W = 0xece7da, T = 61.4;
  H.band(R, T, T + 0.9, 0.95, W); H.band(R, T - 10.6, T - 10, 0.4, W); H.band(R, 20.8, 21.4, 0.35, W); H.band(R, 16.6, 17, 0.25, W);
  for (const i of [3, 4, 5]) {
    const e = H.edges(R)[i], { n, w } = High.cells(e.l, 3.1); for (let j = 0; j <= n; j++) { const s = Math.min(e.l - 0.4, Math.max(0.4, j * w)); H.bar(e, s - 0.4, s + 0.4, T - 10, T, 0.14, W, M.STONE, 0, 'tb'); H.bar(e, s - 0.4, s + 0.4, 17, 20.8, 0.14, W, M.STONE, 0, 'tb'); }
    if (i === 3) continue; H.bar(e, 0, e.l, 7.4, 16.6, 0.1, W, M.STONE, 0, 'b'); const c = Math.round(e.l / 6.4);
    for (let j = 0; j < c; j++) { const s = ((j + 0.5) * e.l) / c; H.panel(e, s - 1.45, s + 1.45, 7.6, 12.6, 0.14, DARK, M.GLASS); if (!H.far) { arch(H, e, s, 12.6, 0, 1.45, 0.14, DARK, M.GLASS, 8); arch(H, e, s, 12.6, 1.45, 1.9, 0.2, 0xf6f2e8, M.STONE, 8); H.bar(e, s - 0.07, s + 0.07, 7.6, 14, 0.2, 0xd8d2c4, 0, 0.1, 'tb'); } }
  }
}

/** 2130 N Lincoln Park West: a gable between two stone posts, on the front to the park. */
function n2130(H: High) {
  const e = H.edge([1112.4, -120.44], [1112.1, -136.76]), B = 0xb0906a, { S } = H;
  for (const [a, b] of [[0, 5.3], [11, 16.3]]) { const m = (a + b) / 2, q = (s: number, y: number, d = 0.1) => H.on(e, s, d, y); S.quad(q(a, 63.3), q(b, 63.3), q(b, 65.2), q(a, 65.2), B, M.BRICK, true); S.tri(q(a, 65.2), q(b, 65.2), q(m, 67.8), B, M.BRICK); S.tri(q(b, 65.2), q(a, 65.2), q(m, 67.8), B, M.BRICK); for (const s of [a + 0.3, b - 0.3]) H.bar(e, s - 0.35, s + 0.35, 58, 66, 0.35, LIME, M.STONE, -0.4); H.bar(e, m - 0.8, m + 0.8, 60.2, 60.7, 0.4, LIME, M.STONE); }
}

/** 2020 N Lincoln Park West: half round balconies, one over the other from the third floor to the roof. */
function n2020(H: High) {
  const C = 0xdcd4c3, y0 = 14.4, y1 = 112.8, n = 37, h = (y1 - y0) / n, { S } = H, r = 1.75, K = 4;
  const put = (e: Edge, at: number[]) => { for (const s of at) {
    if (H.far) { H.bar(e, s - 1.3, s + 1.3, y0, y1, 1.1, 0x9f988a); continue; }
    for (let f = 0; f < n; f++) { const y = y0 + f * h, P = (i: number, t: number) => { const a = Math.PI * (1 - i / K); return H.on(e, s + Math.cos(a) * r, Math.sin(a) * 1.5, t); };
      for (let i = 0; i < K; i++) { S.quad(P(i, y - 0.15), P(i + 1, y - 0.15), P(i + 1, y + 0.95), P(i, y + 0.95), C, M.CONCRETE); S.tri(H.on(e, s, 0, y - 0.15), P(i + 1, y - 0.15), P(i, y - 0.15), 0xb5ad9e); } }
  } };
  const N = H.edge([1105.56, 110.54], [1060.59, 112.17]), E = H.edge([1106.3, 132.65], [1105.56, 110.54]), So = H.edge([1062.9, 135.04], [1096.1, 134.6]);
  put(N, [2.1, 13, 17, 28, 32, 42.9]); put(E, [2.1, 9, 13, 20]); put(So, [8, 12, 24, 28]);
  H.bar(E, 0, E.l, y1 - 1.2, y1 + 0.9, 0.3, C, M.CONCRETE, -0.4); H.bar(N, 0, N.l, y1 - 1.2, y1 + 0.9, 0.3, C, M.CONCRETE, -0.4); H.bar(So, 0, So.l, y1 - 1.2, y1 + 0.9, 0.3, C, M.CONCRETE, -0.4);
}

/** 1920 N Clark: the two sides without windows. The shaft between it and 1918, too narrow for a ladder, is filled up to the roof next door. */
function n1920(H: High) { const V: P2[] = [[1187.9, 323.4], [1189.7, 324.8], [1191.5, 323.9], [1190.6, 322.3]]; H.hat(V, 5.8, 18.8, 0, 0x8e5345, M.BRICK, 0x8b8178); H.solid(V, 5.8, 18.8); const C = 0xdfb7a3, J = 0xc59c89; blank(H, H.edge([1192.2, 292.13], [1175.16, 300.05]), 0, 18.7, 12.2, 55.2, 16, C, J); blank(H, H.edge([1184.15, 325.17], [1203.29, 316.3]), 0, 21, 12.2, 55.2, 16, C, J); }

/** Hemingway House, all of the tower over the low wing: the survey has a second one beside it that never stood there. Brown brick on both sides of a dark strip of windows on every step of its plan,
 *  cream concrete on the corners, cream bands between the windows to the park, a brick shaft on the roof, and a pool on the low wing. */
function hemingway(H: High) {
  const R: P2[] = [[1227.23, 437.01], [1243.17, 430.18], [1240.53, 424.2], [1243.59, 422.7], [1241.95, 418.27], [1248.06, 415.57], [1244.77, 408.08], [1243.24, 408.82], [1239.95, 401.33], [1241.02, 400.73], [1237.88, 393.24], [1231.61, 396.23], [1229.66, 391.64], [1221.7, 395.39], [1219.61, 390.96], [1211.8, 395.16], [1216.6, 405.41], [1215.68, 406.02], [1223.92, 423.91], [1224.84, 423.46], [1230.08, 434.33]], B = 0x8f7160, C = 0xeee6d4, G = 0x2c3136, y0 = 6, y1 = 86.3, h = (y1 - 15.2) / 25, { S } = H;
  H.hat(R, y0, y1, 0, B, M.BRICK, 0x8f887c); H.solid(R, y0, y1); H.band(R, y1 - 1, y1 + 0.5, 0.2, C, M.CONCRETE);
  const T: P2[] = [[1223.4, 406.2], [1228.6, 417.6], [1236.6, 414], [1231.4, 402.6]]; H.hat(T, y1, 94, 0, B, M.BRICK, 0x8f887c); H.solid(T, y1, 94);
  for (const e of H.edges(R)) {
    if (e.l < 2) continue; const park = e.n[0] > 0.75 && e.l > 5;
    for (const s of [0.35, e.l - 0.35]) H.bar(e, s - 0.42, s + 0.42, y0, y1, 0.3, C, M.CONCRETE, 0, 'b');
    if (park) { H.panel(e, 1, e.l - 1, 16, y1 - 1.2, 0.06, G, M.GLASS); for (let f = 0; f < 25; f++) { H.panel(e, 1, e.l - 1, 15.2 + f * h, 15.2 + f * h + 1.2, 0.14, C, M.CONCRETE); if (!H.far) H.panel(e, e.l / 2 - 0.25, e.l / 2 + 0.25, 15.2 + f * h + 1.2, 15.2 + (f + 1) * h, 0.12, B, M.BRICK); } continue; }
    const bays = e.l > 12 ? 3 : 1, w = e.l / bays; if (e.l < 4.2) continue;
    for (let i = 0; i < bays; i++) { const s = (i + 0.5) * w; H.panel(e, s - 1.1, s + 1.1, 16, y1 - 1.2, 0.08, G, M.GLASS); if (H.far) continue; H.bar(e, s - 0.1, s + 0.1, 16, y1 - 1.2, 0.16, 0x4b3b31, 0, 0.08, 'tb'); for (let f = 1; f < 25; f++) H.panel(e, s - 1.1, s + 1.1, 15.2 + f * h, 15.2 + f * h + 0.7, 0.12, 0x5f4a3e, M.BRICK); if (i) H.bar(e, i * w - 0.35, i * w + 0.35, y0, y1, 0.3, C, M.CONCRETE, 0, 'b'); }
  }
  const f = H.edge([1250.15, 478.99], [1257.64, 475.69]); H.bar(f, 0, f.l, 6.4, 15.2, 0.1, B, M.BRICK, 0, 'b'); H.bar(f, 0, 0.6, 6.4, 15.2, 0.2, C, M.CONCRETE, 0, 'b'); // the end of the low wing, a plain wall
  if (H.far) return;
  const q = (s: number, t: number): P2 => [1234.8 + 0.42 * s + 0.908 * t, 444.6 + 0.908 * s - 0.42 * t], box = (s: number, t: number, a: number, b: number): P2[] => [q(s, t), q(s + a, t), q(s + a, t + b), q(s, t + b)];
  H.cap(box(-1.5, -1, 20, 11), 15.32, 0xd9d1bf, M.TILE); H.cap(box(1, 2, 13, 5.5), 15.38, 0x4fb3d1, M.POOL);
  for (let i = 0; i < 6; i++) { const c = H.p(q(1 + i * 2.4, 8.6)[0], 15.62, q(1 + i * 2.4, 8.6)[1]); S.box(c[0], c[1], c[2], 0.7, 0.12, 1.7, 0xf4f2ea, 0); }
}
/** Its name on the brick at the corner of Clark and Lincoln. */
function name(k: Kit) { const a: P2 = [1250.15, 478.99], b: P2 = [1257.64, 475.69], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P2 = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], p = k.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-n[1], n[0]), 0); letters(p, 'HEMINGWAY', 0.16, 12.2, 0, 4.6, 0.6, '#1d1b19'); letters(p, 'HOUSE', 0.16, 11.3, 0, 2.7, 0.6, '#1d1b19'); }

/** Kennelly Square: panels of tan brick in a white frame on both ends, white edges of the floors all around. */
function kennelly(H: High) {
  const T = 0xc0a67a, W = 0xeeeade, y0 = 9.4, y1 = 75.3, n = 23, h = (y1 - y0) / n;
  for (const [a, b] of [[[1293.3, 606.01], [1273.2, 606.57]], [[1274.67, 657.26], [1289, 656.85]]] as [P2, P2][]) {
    const e = H.edge(a, b), c = 5; H.bar(e, 0, e.l, y0, y1, 0.1, T, M.BRICK, 0, 'b'); for (let i = 0; i <= c; i++) { const s = Math.min(e.l - 0.2, Math.max(0.2, (i * e.l) / c)); H.bar(e, s - 0.2, s + 0.2, y0, y1, 0.22, W, M.CONCRETE, 0.1, 'tb'); }
    for (let f = 0; f <= n; f++) H.bar(e, 0, e.l, y0 + f * h - 0.17, y0 + f * h + 0.17, 0.2, W, M.CONCRETE, 0.1, 'lrtb');
  }
  const w = H.edge([1273.2, 606.57], [1274.67, 657.26]); for (let f = 0; f <= n; f++) H.bar(w, 0, w.l, y0 + f * h - 0.2, y0 + f * h + 0.2, 0.25, W, M.CONCRETE, 0, 'lr'); piers(H, w, 6.4, 0.5, y0, y1, 0.35, W, M.CONCRETE);
}

/** Eugenie Terrace: white piers from the ground over the roof, a white rim that swings in and out with the bays, openings under it around the terrace. */
function eugenie(H: High) {
  const R: P2[] = [[1321.95, 671.67], [1322.5, 675.77], [1321.83, 681.42], [1323.06, 683.09], [1321.95, 684.75], [1323.39, 699.05], [1322.06, 700.94], [1322.96, 705.82], [1322.06, 708.58], [1323.06, 710.25], [1330.63, 710.25], [1333.86, 708.13], [1347.43, 707.8], [1351.32, 709.69], [1356, 708.8], [1358.67, 709.91], [1360.67, 708.57], [1359.78, 704.59], [1360.78, 700.6], [1359.44, 697.93], [1360.34, 695.61], [1358.72, 687.32], [1360.11, 679.75], [1359.44, 671.22], [1350.82, 670.8], [1348.65, 672.89], [1336.75, 673.11], [1333.3, 673], [1331.63, 670.78], [1323.51, 670.89]], W = 0xefece4, y0 = 5.8, y1 = 133.6, { S } = H, O = H.inset(R, -0.75);
  for (const [a, b, at] of [[[1321.6, 670.4], [1321.6, 710.8], [1, 5.6, 9.4, 14.6, 20.2, 25.8, 31, 34.8, 39.4]], [[1321.6, 710.8], [1361, 710.8], [1, 6.4, 12.6, 19.7, 26.8, 33, 38.4]], [[1361, 710.8], [1361, 670.4], [1, 5.6, 9.4, 14.6, 20.2, 25.8, 31, 34.8, 39.4]], [[1361, 670.4], [1321.6, 670.4], [1, 6.4, 12.6, 19.7, 26.8, 33, 38.4]]] as [P2, P2, number[]][]) { const e = H.edge(a, b); for (const s of at) H.bar(e, s - 0.5, s + 0.5, y0, y1 - 0.2, 0, W, M.CONCRETE, -2.4, 'b'); }
  for (let i = 0; i < O.length; i++) { const a = O[i], b = O[(i + 1) % O.length]; S.quad(H.p(a[0], y1 - 2.6, a[1]), H.p(b[0], y1 - 2.6, b[1]), H.p(b[0], y1, b[1]), H.p(a[0], y1, a[1]), W, M.CONCRETE, true); }
}

/** Eugenie Square: thin buff mullions from bottom to top, a rim, and two stacks of brown balconies to the park. */
function eugsquare(H: High) {
  const C = 0xc9bf9f, R: P2[] = [[1351.37, 797.79], [1352.47, 844.23], [1375, 843.7], [1373.9, 797.26]];
  for (const e of H.edges(R)) { const { n, w } = High.cells(e.l, 3.4); for (let j = 0; j <= n; j++) { const s = Math.min(e.l - 0.14, Math.max(0.14, j * w)); H.bar(e, s - 0.14, s + 0.14, 10, 119.6, 0.3, C, M.CONCRETE, 0, 'tb'); } }
  H.band(R, 118.8, 120.8, 0.35, C, M.CONCRETE);
}

/** Americana Towers: white walls without a window to the north and to the south. */
function americana(H: High) {
  const C = 0xebe8e0, J = 0xcfcbc1; blank(H, H.edge([1246.88, 828.05], [1226.1, 828.49]), 0, 20.8, 14, 96.6, 30, C, J); blank(H, H.edge([1221.5, 878.05], [1247.8, 877.55]), 0, 26.3, 16, 96.6, 30, C, J);
}

/** Webster Square: white cornices on all three tops of the brick tower. */
function webster(H: High) { const W = 0xeeeae0; H.band([[620.9, -250.3], [572.8, -250.6], [569.9, -221.9], [621.2, -222.8]], 52.1, 53.6, 0.55, W); H.band([[562, -252.2], [562.6, -221.9], [632.8, -223.1], [632.3, -253.5]], 22.6, 24, 0.5, W); H.band([[624.1, -253.3], [572.4, -252.4], [569.9, -221.9], [624.2, -222.9]], 44.6, 46, 0.5, W); }

/** Old Town Park, on Hill Street: light blue panes in bands between the white edges of the floors, white strips where the balconies are. */
function hill(H: High) {
  const A: P2[] = [[1138.9, 1942.6], [1139.4, 1966.8], [1148, 1966.6], [1148.3, 1977.8], [1208.3, 1976.5], [1207.2, 1920.3], [1204.5, 1920.4], [1204.4, 1912.1], [1155.8, 1913.1], [1155.9, 1920.7], [1146.6, 1920.9], [1147, 1942.4]], B: P2[] = [[1242.2, 1944.1], [1242.7, 1977], [1281.2, 1977.2], [1279.9, 1943.3]], W = 0xeef2f1, G = 0x9dbac4, y0 = 17, n = 37, h = (131.1 - y0) / n;
  for (const R of [A, B]) for (const e of H.edges(R)) {
    if (e.l < 4) continue; const c = Math.max(1, Math.round(e.l / 11));
    for (let f = 0; f < n; f++) { const y = y0 + f * h; if (H.far && f % 2) continue; H.bar(e, 0, e.l, y, y + 0.9, 0.12, G, M.GLOSS, 0, 'lrtb'); if (!H.far) H.bar(e, 0, e.l, y - 0.22, y, 0.16, W, 0, 0, 'lr'); }
    for (let i = 0; i <= c; i++) { const s = Math.min(e.l - 0.5, Math.max(0.5, (i * e.l) / c)); H.bar(e, s - 0.5, s + 0.5, y0, 131.6, 0.25, W, M.CONCRETE, 0, 'b'); }
  }
}

/** The towers along the lake and around the park from Fullerton Avenue to Oak Street: what is added by hand, see world/book/towerssouth.ts for the walls themselves.
 *  From beyond the detailed blocks the same drawings, without anything small, stand in for them. */
export function towerssouth(g: Game) {
  const S = new Shape(), far = new Standins(g, S), put = (id: string, x: number, z: number, f: (H: High) => void, more?: (k: Kit) => void) => far.add(id, x, z, [x, z, 1, 1e4, 1e4], (s) => f(new High(s)), (k) => { k.cast = 260; f(new High(k)); more?.(k); });
  put('ts2300', 1077, -456, belden);
  put('ts399', 906, -595, f399);
  put('ts2314', 1095, -489, n2314);
  put('ts2150', 1092, -193, n2150);
  put('ts2130', 1105, -128, n2130);
  put('ts2020', 1083, 122, n2020);
  put('ts1920', 1189, 310, n1920);
  put('ts1850', 1230, 414, hemingway, name);
  put('ts1750', 1284, 632, kennelly);
  put('ts1730', 1341, 690, eugenie);
  put('ts1660', 1363, 821, eugsquare);
  put('ts1636', 1235, 853, americana);
  put('ts540', 597, -238, webster);
  put('tshill', 1210, 1955, hill);
  const m = far.mesh(); m.name = 'towers south, from afar'; g.stage.scene.add(m);
  g.world.clearing([[1070.6, -461.4], [1070.6, -449.8], [1102.5, -450.3], [1102.5, -462]], { trees: true, furniture: true });
}
