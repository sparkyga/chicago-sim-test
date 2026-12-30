import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { clearWall, group, quarter, type Kit } from '../exteriors/kit';
import { Shape } from '../../world/build/shape';
import { Standins } from '../exteriors/standins';
import { awning, court3550 } from './towersnorth-doors';
import { front443, front629 } from './towersnorth-fronts';
import { High, type P2 } from './towersnorth-kit';

const LIME = 0xd9d0bd, CREAM = 0xe9e2d2, COPPER = 0x6fa896, SLATE = 0x5c656b, DARK = 0x2c3338;

/** 3920 N Lake Shore Drive: white stone piers in pairs up the front, and a gabled brick house on the roof. */
function n3920(H: High) {
  const f = H.edge([387.4, -3722.9], [386.2, -3750.8]), brick = 0x9a5a49;
  for (const s of [6.6, 9.4, 18.3, 21.1]) H.bar(f, s - 0.55, s + 0.55, 12, 58.6, 1.35, CREAM, M.STONE);
  H.bar(f, 0, f.l, 10.6, 11.6, 1.45, LIME, M.STONE);
  for (const e of [f, H.edge([372.7, -3722.3], [387.4, -3722.9]), H.edge([386.2, -3750.8], [372, -3750.3])]) H.bar(e, -0.3, e.l + 0.3, 57.4, 58.1, 0.45, LIME, M.STONE);
  // The house on the roof with its gable to the lake.
  const g = H.edge([387.2, -3731.2], [386.8, -3743.4]), { S } = H, m = g.l / 2, y0 = 57.5, y1 = 65.4, y2 = 68.6, q = (s: number, d: number, y: number) => H.on(g, s, -d, y);
  H.house(g, 0, g.l, 1.2, 12, y0, y1, brick, M.BRICK);
  S.tri(q(0, 1.2, y1), q(g.l, 1.2, y1), q(m, 1.2, y2), brick, M.BRICK); S.tri(q(g.l, 12, y1), q(0, 12, y1), q(m, 12, y2), brick, M.BRICK);
  S.quad(q(g.l, 1.2, y1), q(g.l, 12, y1), q(m, 12, y2), q(m, 1.2, y2), 0x6d5a50, M.SHINGLE); S.quad(q(0, 12, y1), q(0, 1.2, y1), q(m, 1.2, y2), q(m, 12, y2), 0x6d5a50, M.SHINGLE);
  for (const [a, b] of [[0, m], [g.l, m]]) { const w = a ? -0.55 : 0.55; const P = [q(a, 1.05, y1 + 0.2), q(b, 1.05, y2 + 0.2), q(b, 1.05, y2 - 0.45), q(a + w, 1.05, y1 - 0.25)]; if (a) S.quad(P[0], P[1], P[2], P[3], CREAM, M.STONE); else S.quad(P[3], P[2], P[1], P[0], CREAM, M.STONE); }
  for (const s of [m - 3.2, m, m + 3.2]) { H.panel(g, s - 1.05, s + 1.05, y0 + 1.6, y0 + 6.4, -1.12, CREAM, M.STONE); H.panel(g, s - 0.75, s + 0.75, y0 + 1.9, y0 + 6.0, -1.05, DARK, M.GLASS); }
}

/** 3900 N Lake Shore Drive: grey brick strips up the white bands, and the house on the roof. */
function n3900(H: High) {
  const W = 0xf3f3f1, G = 0xa9adb0;
  for (const [a, b, at] of [[[342.9, -3680.6], [396.4, -3684.6], [6, 21, 39]], [[394.8, -3701.3], [341.4, -3697], [8, 30, 47]]] as [P2, P2, number[]][]) { const e = H.edge(a, b); for (const s of at) for (const d of [-2.6, 2.6]) H.bar(e, s + d - 0.8, s + d + 0.8, 8, 74.4, 0.1, G, M.BRICK, 0, 'tb'); }
  H.house(H.edge([342.9, -3680.6], [396.4, -3684.6]), 14, 40, 4.5, 12, 74, 80.5, W);
}

/** 3800 N Lake Shore Drive: a slate mansard around the bent slab. */
function n3800(H: High) {
  const R: P2[] = [[335.8, -3645.3], [336.3, -3631.1], [355.6, -3633], [363.9, -3628.9], [380.3, -3606.4], [381.7, -3602.3], [373.3, -3599.4], [375.7, -3592], [394.4, -3598.4], [391.8, -3612.6], [372.4, -3641.5], [358.3, -3647.7]];
  H.band(R, 57.6, 58.5, 0.55, LIME); H.hat(H.inset(R, 1.2), 59, 65.2, 2, SLATE, M.SHINGLE, 0x77787a); H.band(R, 17.6, 18.2, 0.35, LIME); H.band(R, 47, 47.5, 0.3, LIME);
  H.edges(R).forEach((e) => { if (e.l < 8.5) return; const n = Math.max(1, Math.round(e.l / 5.4)); for (let i = 0; i < n; i++) H.dormer(e, ((i + 0.5) * e.l) / n, 1.9, 59, 61.8, -1.3, 2.2, { stone: LIME, roof: SLATE }); });
}

/** 3750 N Lake Shore Drive: limestone piers and bands on the two sides that face the Drive. */
function n3750(H: High) {
  
  for (const e of [H.edge([372.1, -3509.6], [400.9, -3522.1]), H.edge([401.7, -3522.1], [399.6, -3577.2])]) {
    const n = Math.round(e.l / 5.5);
    for (let i = 0; i <= n; i++) { const s = Math.min(e.l - 0.4, Math.max(0.4, (i * e.l) / n)); H.bar(e, s - 0.4, s + 0.4, 13, 61.2, 0.3, LIME, M.STONE, -1.6, 'b'); }
    for (const y of [13, 20, 53.4, 60.2]) H.bar(e, 0, e.l, y, y + 0.8, 0.45, LIME, M.STONE, -1.6);
  }
}

/** 3530 N Lake Shore Drive: urns and a balustrade on the edge of the roof, stone arches under it. */
function n3530(H: High) {
  const R: P2[] = [[542.6, -3046.1], [549.3, -3030.3], [566.5, -3038.1], [565, -3042.6], [572, -3045.4], [577.1, -3034.1], [552, -3023.2], [556.7, -3013.1], [563.2, -3014.7], [567, -3005.7], [560.4, -3002.7], [564.6, -2992.3], [603.5, -3008.3], [600.1, -3015.5], [596.5, -3016.9], [580.6, -3010.6], [575.9, -3020.7], [591.2, -3028], [592.6, -3030], [580.8, -3060], [576.7, -3061.5]], E = H.edges(R);
  H.band(R, 47.6, 48.5, 0.6, LIME); H.band(R, 41.4, 41.9, 0.3, LIME);
  // Five to a wall on the three sides that people see.
  for (const i of [11, 18, 20]) { const e = E[i], n = Math.max(2, Math.round(e.l / 7.4)); for (let j = 0; j <= n; j++) { const q = H.on(e, Math.min(e.l - 0.7, Math.max(0.7, (j * e.l) / n)), -0.5, 48.5); H.S.box(q[0], 49.1, q[2], 0.9, 1.2, 0.9, LIME, M.STONE, 'b'); H.S.cyl(q[0], q[2], 49.7, 50.5, 0.22, 0.55, 7, 0x9a5f4a, 0, false); H.S.cyl(q[0], q[2], 50.5, 51.3, 0.55, 0.12, 7, 0x9a5f4a); } }
  // Stone arches over groups of windows on the top floors, small balconies further down.
  for (const i of [11, 18]) { const e = E[i]; for (const t of [0.2, 0.5, 0.8]) { const s = e.l * t, r = 2.1, y = 44.3; for (let j = 0; j < 8; j++) { const a = Math.PI * (1 - j / 8), b = Math.PI * (1 - (j + 1) / 8), P = (g: number, q: number) => H.on(e, s + Math.cos(g) * q, 0.12, y + Math.sin(g) * q); H.S.quad(P(b, r - 0.4), P(b, r), P(a, r), P(a, r - 0.4), LIME, M.STONE); } H.balcony(e, s - 1.6, s + 1.6, 31.2, 0.8, LIME, 0x2f3234, 0.9); } }
}

/** The Cornelia: a tall mansard with dormers over the corner on the Drive, a chimney at both ends of it, three floors in stone. */
function n3500(H: High) {
  const R: P2[] = [[587.5, -3001.3], [595.5, -2983.3], [598.7, -2970.1], [616.3, -2978], [603.5, -3008.3]], B: P2[] = [[568.7, -2981.3], [572.8, -2972.2], [569.3, -2970.6], [574.4, -2959.1], [616.3, -2978], [603.5, -3008.3], [587.5, -3001.3], [595.5, -2983.3], [583.9, -2978.1], [580.2, -2986.4]];
  H.band(B, 53.4, 54.3, 0.55, LIME); H.band(B, 37.8, 38.4, 0.3, LIME); H.band(B, 48, 48.5, 0.25, LIME);
  H.hat(R, 58, 67.4, 3, 0x7a6a60, M.SHINGLE, 0x8a7d74);
  const E = H.edges(R);
  for (const [i, n] of [[4, 2], [0, 2], [2, 2], [3, 4]] as const) { const e = E[i]; for (let j = 0; j < n; j++) H.dormer(e, ((j + 0.5) * e.l) / n, 2, 58.2, 61.4, -0.2, 2, { stone: LIME, roof: 0x7a6a60 }); }
  for (const t of [1.2, E[3].l - 3.6]) H.house(E[3], t, t + 2.4, 3, 6.4, 58, 71.6, 0xa67c60, M.BRICK);
  // Stone between the windows from the 12th to the 14th floor.
  for (const [i, e] of H.edges(B).entries()) { if (i !== 3 && i !== 4) continue; const { n, w } = High.cells(e.l, 2.5); for (let j = 0; j <= n; j++) { const s = Math.min(e.l - 0.35, Math.max(0.35, j * w)); H.bar(e, s - 0.32, s + 0.32, 38.4, 48, 0.16, LIME, M.STONE, 0, 'tb'); } }
}

/** 3470 N Lake Shore Drive: balconies that swing around the end on the Drive, one on every floor. */
function n3470(H: High) {
  const A: P2[] = [[674.5, -2840.1], [671.8, -2849.1], [666.8, -2858.3]], c: P2 = [668.6, -2848], n = 20, h = (73.8 - 12.6) / n, { S } = H;
  const P: P2[] = Array.from({ length: 9 }, (_, i) => { const t = i / 8, x = A[0][0] + (A[2][0] - A[0][0]) * t, z = A[0][1] + (A[2][1] - A[0][1]) * t, d = 1.2 + 2.6 * Math.sin(t * Math.PI), l = Math.hypot(18.2, 7.7); return [x + (18.2 / l) * d, z - (7.7 / l) * d]; });
  // The roof slab stands out over them, and straight balconies run along the north side.
  H.hat([[640.6, -2847.6], [648.2, -2826.8], [677, -2839.4], [668.2, -2861]], 75.4, 76.4, 0, CREAM, M.CONCRETE);
  const side = H.edge([666.8, -2858.3], [642.6, -2847.4]); for (let f = 0; f < n; f++) H.balcony(side, 0.4, 8.5, 12.8 + f * h, 1.4, CREAM, 0x5a5f60);
  if (H.far) return;
  for (let f = 0; f < n; f++) {
    const y = 12.8 + f * h, o = (i: number, e: number) => H.p(P[i][0], y + e, P[i][1]), m = (e: number) => H.p(c[0], y + e, c[1]);
    for (let i = 0; i < 8; i++) { S.quad(o(i + 1, -0.15), o(i, -0.15), o(i, 0.12), o(i + 1, 0.12), CREAM, M.CONCRETE); S.quad(o(i + 1, 0.12), o(i, 0.12), o(i, 1.1), o(i + 1, 1.1), 0x5a5f60, 0, true); S.tri(m(0.12), o(i + 1, 0.12), o(i, 0.12), CREAM, M.CONCRETE); S.tri(m(-0.15), o(i, -0.15), o(i + 1, -0.15), CREAM, M.CONCRETE); }
  }
}

/** 3300 N Lake Shore Drive: a round bay up the corner, bands and a balustrade. */
function n3300(H: High) {
  const R: P2[] = [[767.1, -2484.8], [807.7, -2484.6], [812.1, -2489.3], [802.2, -2514.5], [784.8, -2514.2], [784.9, -2503.8], [791.8, -2505.1], [794.7, -2496.8], [778.2, -2496.8], [778.3, -2506.4], [767.2, -2504]], T = 0xf0e2c2;
  H.band(R, 55, 55.9, 0.8, T); H.band(R, 61.9, 62.6, 0.5, T); H.band(R, 47.6, 48, 0.3, T);
  bay(H, [808.6, -2488.2], 3, 11.5, 55, 12, 0.6, 0xe6c98d, T); bay(H, [800.6, -2511.8], 3, 11.5, 55, 12, -0.5, 0xe6c98d, T);
  for (const e of [H.edge(R[0], R[1]), H.edge(R[2], R[3])]) { const n = Math.round(e.l / 5); for (let i = 0; i <= n; i++) H.bar(e, Math.max(0, (i * e.l) / n - 0.5), Math.min(e.l, (i * e.l) / n + 0.5), 62.6, 64.6, 0.2, T, M.STONE, -0.8); }
}

/** 3240 N Lake Shore Drive: copper around the penthouse, stone bands lower down. */
function n3240(H: High) {
  const P: P2[] = [[825, -2370.6], [838.8, -2375], [848.3, -2376.4], [840.6, -2405.8], [822.6, -2402], [817.5, -2390.5], [830.5, -2393.9], [833.3, -2382.3], [827.6, -2380.7]], R: P2[] = [[812.6, -2405.8], [817.5, -2390.5], [830.5, -2393.9], [833.3, -2382.3], [815.4, -2376.1], [815.8, -2365.1], [851.1, -2365.6], [838.1, -2415.5], [824.9, -2414.6], [826.2, -2409.8]];
  H.band(R, 56.2, 57, 0.4, LIME); H.band(R, 44.6, 45.1, 0.3, LIME);
  H.band(P, 67.6, 71.8, 0.35, COPPER, M.STEEL); H.band(P, 66.9, 67.6, 0.6, LIME);
}

/** Harbor House: the blank white house that runs along the whole roof, its ends cut at a slant. */
function n3200(H: High) {
  const e = H.edge([845.4, -2263], [845, -2334]), { S } = H, W = 0xf1ede1, y0 = 85, y1 = 92.4, q = (s: number, d: number, y: number) => H.on(e, s, -d, y);
  // White fins between the balconies, on the side of the harbor and on both ends.
  for (const [a, b] of [[[847.8, -2256.7], [846.4, -2340.3]], [[846, -2340.3], [822, -2339.2]], [[824.1, -2256.1], [847.1, -2256.7]]] as [P2, P2][]) { const f = H.edge(a, b), n = Math.round(f.l / 3.6); for (let i = 0; i <= n; i++) { const t = Math.min(f.l - 0.16, Math.max(0.16, (i * f.l) / n)); H.bar(f, t - 0.16, t + 0.16, 10.7, 85.4, 0.9, W, M.CONCRETE, -1.6, 'b'); } }
  H.house(e, 0, e.l, 0, 13.4, y0, y1, W, M.CONCRETE);
  for (const [a, b] of [[0, -6], [e.l, e.l + 6]]) { const s = b < a; const F = [q(b, 0, y0), q(a, 0, y0), q(a, 0, y1)], K = [q(a, 13.4, y0), q(b, 13.4, y0), q(a, 13.4, y1)], r = [q(b, 0, y0), q(b, 13.4, y0), q(a, 13.4, y1), q(a, 0, y1)]; if (s) { S.tri(F[0], F[1], F[2], W, M.CONCRETE); S.tri(K[0], K[1], K[2], W, M.CONCRETE); S.quad(r[1], r[0], r[3], r[2], W, M.CONCRETE); } else { S.tri(F[1], F[0], F[2], W, M.CONCRETE); S.tri(K[1], K[0], K[2], W, M.CONCRETE); S.quad(r[0], r[1], r[2], r[3], W, M.CONCRETE); } }
}

/** 3180 N Lake Shore Drive has strips of turquoise panels and glass between the brick, 3150 behind it is blue-black glass between white piers, under a white roof that floats. */
function n3150(H: High) {
  const T = 0x9ad8d0, n = 20, h = (75 - 14) / n;
  for (const [a, b, at] of [[[920.6, -2141], [918.7, -2215.9], [5, 20, 38, 56, 70]], [[901.6, -2215.7], [901.9, -2140.7], [5, 20, 38, 56, 70]], [[901, -2215.7], [918.2, -2215.9], [4.2, 13]], [[920.4, -2140.9], [901.9, -2140.7], [4.2, 14]]] as [P2, P2, number[]][]) {
    const e = H.edge(a, b); for (const s of at) { H.panel(e, s - 3, s + 3, 14, 75, 0.14, T, M.GLOSS); for (let i = 0; i < n; i++) H.panel(e, s - 2.85, s + 2.85, 14 + i * h + 1.05, 14 + i * h + 2.6, 0.2, 0x5a7076, M.WINDOW); }
  }
  const R: P2[] = [[901.3, -2114.4], [901.3, -2094.9], [960.4, -2095.8], [960.2, -2112.6], [951.6, -2115.5]], E = H.edges(R), W = 0xdfe1e1, y0 = 12.8, y1 = 107.8;
  H.hat(R, y0, y1, 0, 0x1d262f, M.GLOSS, 0x9c9d99); H.solid(R, y0, y1);
  for (const e of E) H.home(e, 3.6, y0, 32, 2.88, 0.05);
  for (const [i, e] of E.entries()) { const long = i === 1 || i === 4; for (let f = 1; f < 33; f++) H.panel(e, 0, e.l, y0 + f * 2.88 - (long ? 0.12 : 0.55), y0 + f * 2.88 + (long ? 0.12 : 0.4), 0.06, long ? 0x3a4652 : 0x77828a); }
  for (const i of [1, 4]) { const e = E[i], m = Math.round(e.l / 3.6); for (let j = 0; j <= m; j++) { const s = Math.min(e.l - 0.4, Math.max(0.4, (j * e.l) / m)); H.bar(e, s - 0.4, s + 0.4, y0, y1, 0.35, W, M.CONCRETE, 0, 'tb'); } }
  // The roof hangs over a white house in four waves.
  H.hat(H.inset(R, 2.4), y1, 115.4, 0, 0xd3d6d6, M.CORRUGATED); const { S } = H, N = 24, wave = (i: number) => 114.6 + 1.1 * Math.cos((i / N) * Math.PI * 8), p = (i: number, z: number, d: number) => H.p(899.6 + (62.4 * i) / N, wave(i) + d, z), C = 0xf1efe8, z0 = -2116.6, z1 = -2093.6;
  for (let i = 0; i < N; i++) { S.quad(p(i, z1, 0.35), p(i + 1, z1, 0.35), p(i + 1, z0, 0.35), p(i, z0, 0.35), C, M.CONCRETE); S.quad(p(i, z0, -0.35), p(i + 1, z0, -0.35), p(i + 1, z1, -0.35), p(i, z1, -0.35), 0xd9d6cc, M.CONCRETE); S.quad(p(i, z1, -0.35), p(i + 1, z1, -0.35), p(i + 1, z1, 0.35), p(i, z1, 0.35), C); S.quad(p(i + 1, z0, -0.35), p(i, z0, -0.35), p(i, z0, 0.35), p(i + 1, z0, 0.35), C); }
  S.quad(p(0, z0, -0.35), p(0, z1, -0.35), p(0, z1, 0.35), p(0, z0, 0.35), C); S.quad(p(N, z1, -0.35), p(N, z0, -0.35), p(N, z0, 0.35), p(N, z1, 0.35), C);
}

/** Saint Joseph Hospital: the edge of the roof is folded like paper. */
function joseph(H: High) {
  const { S } = H, G = 0xcfd3c6;
  for (const [a, b] of [[[1077.6, -1581.2], [1055.8, -1585.9]], [[1096.7, -1508.7], [1107.1, -1518.2]], [[1102.7, -1520.6], [1079.9, -1533.9]], [[1058, -1564], [1057.9, -1543.5]], [[1050.9, -1541], [1029.4, -1520.5]], [[1072, -1549.9], [1072, -1562.9]], [[1058.3, -1507], [1073.4, -1513.9]], [[1084.4, -1513.4], [1095.4, -1506.2]], [[1022.8, -1499.1], [1058.3, -1510]]] as [P2, P2][]) {
    const e = H.edge(a, b), n = Math.max(2, Math.round(e.l / 1.5)), w = e.l / n;
    for (let i = 0; i < n; i++) { const p = H.on(e, i * w, 0.1, 55.7), m = H.on(e, (i + 0.5) * w, 0.95, 55.7), q = H.on(e, (i + 1) * w, 0.1, 55.7), up = (v: number[]) => [v[0], 58.1, v[2]]; S.quad(p, m, up(m), up(p), G, M.CONCRETE, true); S.quad(m, q, up(q), up(m), G, M.CONCRETE, true); S.tri(up(p), up(m), up(q), G, M.CONCRETE); S.tri(p, q, m, 0xb4b7ab, M.CONCRETE); }
    H.bar(e, 0, e.l, 55.6, 58.1, 0.1, G, M.CONCRETE, -0.5);
  }
}

/** 2650 N Lakeview: thin tan piers from the podium to a tan crown. */
function n2650(H: High) {
  const T = 0xd5c5ab, R: P2[] = [[829.5, -1223.8], [821.6, -1216.4], [827.5, -1200.2], [871.1, -1219.5], [862.6, -1238.6]];
  for (const e of H.edges(R)) { const n = Math.max(1, Math.round(e.l / 3)); for (let i = 0; i <= n; i++) { const s = Math.min(e.l - 0.5, Math.max(0.5, (i * e.l) / n)); H.bar(e, s - 0.5, s + 0.5, 10.4, 121, 0.35, T, M.CONCRETE, 0, 'tb'); } }
  H.band(R, 120.6, 127.6, 0.4, T, M.CONCRETE); H.band(R, 64, 65.2, 0.3, T, M.CONCRETE);
}

/** Lincoln Park 2550: the tower over the wings, and its slate mansard with two rows of round dormers. */
function n2550(H: High) {
  const G = 0xe0c698, L = 0x6b7378, R: P2[] = [[857.9, -1008.8], [859.1, -988], [868.3, -985.5], [879.9, -988.2], [878.6, -1031.4], [864.8, -1033]], N: P2[] = [[856, -1008.6], [880, -1009], [878.4, -1041.3], [872.1, -1055.2], [840.7, -1041.3], [845.6, -1029.9], [855.8, -1030.3]], o = { wall: G, m: M.STONE, step: 3.3, w: 2.1, sill: 0.7, head: 0.45, open: 3, lid: 0xb9a888 };
  H.tower(N, 60.4, 81.4, 6, o); H.tower(R, 60.4, 132.8, 21, o);
  H.solid(N, 58, 81.4).solid(R, 58, 146);
  H.band(N, 80.6, 82.4, 0.5, G); H.band(R, 132.6, 134.2, 0.7, G); H.band(R, 121.6, 122.6, 0.45, G);
  H.hat(R, 134.2, 147, 4, L, M.SHINGLE, 0x7c8286);
  for (const e of H.edges(R)) { if (e.l < 8) continue; const n = Math.max(2, Math.round(e.l / 4.3)); for (let i = 0; i < n; i++) { const s = ((i + 0.5) * e.l) / n; H.dormer(e, s, 2.5, 134.2, 138.4, -0.25, 2.2, { stone: L, roof: L, round: true }); if (s > 4.4 && s < e.l - 4.4) H.dormer(e, s, 2.1, 139.8, 143.2, -2, 2, { stone: L, roof: L, round: true }); } }
}

/** Commonwealth Plaza: glass boxes behind a silver grid, a mullion at every pane and a line at every floor. The western one of the two is wholly made here, the survey has only a corner of it. */
function plaza(H: High, R: P2[], y0: number, y1: number, n: number, whole: boolean, A = 0xd2d6d6, G = 0x59636a) {
  const  h = (y1 - y0) / n, O = H.inset(R, -0.12);
  H.hat(O, y0, y1, 0, G, M.GLASS, 0x8d8f8e);
  for (const e of H.edges(O)) {
    H.home(e, 5.4, y0, n, h, 0.05);
    for (let f = 0; f <= n; f++) H.bar(e, 0, e.l, y0 + f * h - 0.3, y0 + f * h + 0.3, 0.1, A, M.CONCRETE, 0, 'lrtb');
    const c = Math.round(e.l / 5.4); for (let i = 0; i <= c * 3; i++) { const s = Math.min(e.l - 0.14, Math.max(0.14, (i * e.l) / (c * 3))), w = i % 3 ? 0.14 : 0.3; H.bar(e, s - w, s + w, y0, y1, 0.2, A, M.CONCRETE, 0, 'tb'); }
    if (whole) for (let i = 0; i <= c; i++) { const q = H.on(e, Math.min(e.l - 0.4, Math.max(0.4, (i * e.l) / c)), -0.4, 0); H.S.box(q[0], 7.3, q[2], 0.7, 4.6, 0.7, A, M.CONCRETE, 'tb'); }
  }
  H.house(H.edge(R[0], R[1]), 4, 15.5, R[2][0] - R[0][0] > 40 ? 14 : 8, R[2][0] - R[0][0] > 40 ? 38 : 25, y1, y1 + 5.5, 0xa9aeb0);
  if (!whole) return;
  const I = H.inset(R, 3);
  H.cap([...R].reverse(), y0, 0x8a8c8b); H.hat(I, 5.2, y0, 0, 0x343c42, M.GLASS); H.solid(R, y0, y1).solid(I, 4, y0);
}

/** Round bays of a front, one storey over the other: from y0 to y1, `n` rows of windows, `mid` where they look. */
function bay(H: High, c: P2, r: number, y0: number, y1: number, n: number, mid: number, wall: number, trim: number) {
  const { S } = H, [x, , z] = H.p(c[0], 0, c[1]), h = (y1 - y0) / n;
  S.cyl(x, z, y0, y1, r, r, 16, wall, M.STONE, false); S.cyl(x, z, y1, y1 + 0.9, r + 0.5, r + 0.5, 16, trim, M.STONE); S.cyl(x, z, y0 - 0.9, y0, r * 0.6, r, 16, trim, M.STONE, false);
  for (let f = 0; f < n; f++) for (const d of [-1.05, -0.35, 0.35, 1.05]) { const a = mid + d, R = r + 0.06, q = (t: number, e: number) => [x + Math.cos(t) * R, y0 + f * h + e, z + Math.sin(t) * R], w = 0.26; for (const [p, o] of [[0, w], [-w, 0]]) S.quad(q(a + o, 0.75), q(a + p, 0.75), q(a + p, h - 0.55), q(a + o, h - 0.55), DARK, M.GLASS); }
}

/** 3314 N Lake Shore Drive: pale stone, a round bay at both ends of the front, a cornice with a row of brackets. */
function n3314(H: High) {
  const W = 0xe3ddd0, R: P2[] = [[760.2, -2527.9], [760.3, -2522.8], [769.7, -2519], [789.6, -2519.1], [790.1, -2514.3], [803.6, -2514.8], [797, -2535.5], [787.7, -2535.4], [787.5, -2531.3], [763.9, -2533.9]];
  bay(H, [802.6, -2517.2], 2.7, 8, 41.5, 10, 0.1, W, W); bay(H, [796.6, -2533], 2.7, 8, 41.5, 10, 0.1, W, W);
  const e = H.edge([803.6, -2514.8], [797, -2535.5]); H.bar(e, 2.6, e.l - 2.6, 36, 36.9, 1.1, W, M.STONE); H.bar(e, 0, e.l, 43.6, 44.4, 0.5, W, M.STONE, -1);
  for (let i = 0; i < 9; i++) H.bar(e, 3.6 + i * 1.75, 4.1 + i * 1.75, 35.1, 36, 0.8, W, M.STONE); H.band(R, 43.4, 44, 0.3, W);
  for (const t of [0.34, 0.5, 0.66]) { const s = e.l * t, y = 40; for (let j = 0; j < 8; j++) { const a = Math.PI * (1 - j / 8), b = Math.PI * (1 - (j + 1) / 8), P = (g: number, q: number) => H.on(e, s + Math.cos(g) * q, 0.12, y + Math.sin(g) * q); H.S.quad(P(b, 1.1), P(b, 1.5), P(a, 1.5), P(a, 1.1), W, M.STONE); } }
}

/** Hawthorne House: piers from bottom to top, an open row under the roof, a pale house on it. */
function n3450(H: High) {
  const C = 0xece3d3, R: P2[] = [[624.6, -2790.9], [628.5, -2772.6], [656.4, -2777.6], [657.6, -2773.3], [688.8, -2779.6], [684.8, -2797.5], [663.1, -2792.6], [661.6, -2799]];
  for (const e of H.edges(R)) { if (e.l < 9) continue; const { n, w } = High.cells(e.l, 3.4); for (let j = 0; j <= n; j++) { const s = Math.min(e.l - 0.4, Math.max(0.4, j * w)); H.bar(e, s - 0.4, s + 0.4, 9.4, 109.4, 0.5, C, M.CONCRETE, -0.6, 'b'); } H.panel(e, 0.4, e.l - 0.4, 105.4, 107.7, 0.2, 0x34322f); H.bar(e, 0, e.l, 107.8, 109.6, 0.55, C, M.CONCRETE, -0.6); }
}

/** The Belmont: stone frames around the two top floors, a cornice, a band over the base. */
function n3170(H: High) {
  const R: P2[] = [[801.5, -2222.3], [802, -2205.7], [805.7, -2205.8], [806.5, -2175.1], [802.7, -2175], [803.1, -2158.3], [856.3, -2159.7], [855.9, -2176.9], [827.2, -2175.5], [824.1, -2197], [826.3, -2205.4], [855, -2206.2], [854.6, -2223.7]];
  H.band(R, 45.4, 46.4, 0.6, LIME); H.band(R, 38, 38.6, 0.35, LIME); H.band(R, 41.6, 41.9, 0.2, LIME); H.band(R, 11.4, 12.1, 0.35, LIME);
  for (const e of H.edges(R)) { if (e.l < 9) continue; const n = Math.round(e.l / 5); for (let i = 0; i <= n; i++) { const s = Math.min(e.l - 0.4, Math.max(0.4, (i * e.l) / n)); H.bar(e, s - 0.4, s + 0.4, 38.6, 45.4, 0.18, LIME, M.STONE, 0, 'tb'); } }
}

/** The New York: a brown stripe under the windows of every floor. */
function newyork(H: High) {
  const R: P2[] = [[354.8, -3308.2], [356.8, -3312.3], [355.8, -3314.3], [352.1, -3315.8], [353.5, -3319], [352.6, -3321.6], [344.9, -3324.4], [294.7, -3301.4], [292.4, -3294.7], [297.5, -3284.5], [305, -3281.4], [310, -3283.7], [310.5, -3287.2], [313.3, -3288.5], [317.2, -3287], [319.5, -3288.1], [320.3, -3291.2], [322.5, -3292.2], [324.7, -3291], [328.4, -3292.7], [329.3, -3295.4], [331.6, -3296.4], [333.8, -3295.2], [337.4, -3296.9], [337.7, -3298.7], [340.4, -3300], [342.4, -3299.2], [346.1, -3300.9], [346.6, -3303.3], [348.9, -3304.4], [352.6, -3303.4], [354.9, -3304.4]];
  for (const e of H.edges(R)) if (e.l > 2) for (let f = 0; f < 42; f++) H.panel(e, 0, e.l, 20.2 + f * 2.735 - 0.28, 20.2 + f * 2.735 + 0.34, 0.08, 0x8b5f4c, M.BRICK);
  H.band(R, 134.6, 136.4, 0.3, 0x8b5f4c, M.BRICK);
}

/** 3950 N Lake Shore Drive: the thin dark slab of the roof stands out over the wall. */
function n3950(H: High) {
  for (const R of [[[367.8, -3818.8], [367.8, -3837.2], [290.8, -3835.4], [291.2, -3819.2]], [[303.5, -3811.9], [291.5, -3811.7], [292.5, -3777.9], [300.9, -3778.2], [301.1, -3768.1], [302.5, -3768.2], [302.6, -3756.4], [381.4, -3758.3], [381, -3775.7], [311, -3774.5]]] as P2[][]) { const O = H.inset(R, -1.3); H.hat(O, 70.7, 71.4, 0, 0x5a5049, M.STEEL, 0xb9b3a4); H.cap([...O].reverse(), 70.7, 0xcfc6b4); }
}

/** 3150 N Sheridan: slabs of balconies around the four corners, a strip of pale glass up the middle of the front and the back. */
function s3150(H: High) {
  const R: P2[] = [[826, -2139.9], [826.1, -2130.6], [832, -2130.6], [832.1, -2123.1], [852.2, -2124.2], [852.3, -2130.6], [853.4, -2130.6], [853.1, -2141.1], [851.9, -2141.1], [851.8, -2147.2], [831.9, -2147.7], [831.8, -2139.9]], E = H.edges(R), h = (83.7 - 4.3 - 0.8) / 28;
  for (const i of [3, 9]) { const e = E[i]; H.panel(e, e.l / 2 - 1.6, e.l / 2 + 1.6, 9, 83, 0.1, 0xb9c6c8, M.GLOSS); for (let f = 2; f < 28; f++) for (const [a, b] of [[-1.4, e.l / 2 - 1.8], [e.l / 2 + 1.8, e.l + 1.4]]) H.balcony(e, a, b, 4.3 + f * h, 1.5, 0xd5cab4, 0x55504a, 0.95); }
}

/** 4100 N Marine: white brick on the narrow ends of the blue slab, balconies one over the other on the end to the lake. */
function marine(H: High) {
  const W = 0xe9e7e0, h = (59.9 - 4.3 - 0.8) / 19;
  for (const [a, b] of [[[338.8, -3993.4], [319.1, -3993]], [[302.2, -3994.3], [302, -4007.4]], [[284.6, -4007.1], [285.6, -3975.4]]] as [P2, P2][]) { const e = H.edge(a, b); H.bar(e, 0, 1.1, 11.3, 60, 0.2, W, M.BRICK, 0, 'b'); H.bar(e, e.l - 1.1, e.l, 11.3, 60, 0.2, W, M.BRICK, 0, 'b'); }
  const e = H.edge([340.8, -3976.4], [340.5, -3990]); H.bar(e, 0, 3.4, 11.3, 60, 0.2, W, M.BRICK, 0, 'b'); H.bar(e, e.l - 3.4, e.l, 11.3, 60, 0.2, W, M.BRICK, 0, 'b'); for (let f = 3; f < 19; f++) H.balcony(e, 3.5, e.l - 3.5, 4.3 + f * h, 1.7, 0xd8d8d2, 0x59605f);
}

/** 441 W Oakdale: open balconies at both corners of the front, olive panels under the windows between them. */
function oakdale441(H: High) {
  const e = H.edge([727.6, -1689.4], [742.7, -1689.4]), h = (45.8 - 5.2 - 0.8) / 14;
  for (let f = 1; f < 14; f++) {
    const y = 5.2 + f * h; H.panel(e, 4.1, e.l - 4.1, y - 0.25, y + 0.6, 0.08, 0x8c8a58, M.GLOSS); if (f < 2) continue;
    for (const [a, b] of [[0.5, 3.9], [e.l - 3.9, e.l - 0.5]]) { H.panel(e, a, b, y + 0.1, y + h - 0.3, 0.05, 0x2e2f30); H.balcony(e, a, b, y, 0.9, 0xcfc6b4, 0x3a3d3e); }
  }
}

/** 3130 N Lake Shore Drive: brown panels under the windows of its long sides. */
function n3130(H: High) {
  const R: P2[] = [[924.3, -2073.6], [924.4, -2056.3], [975.2, -2056.8], [974.6, -2073.7]];
  for (const e of H.edges(R)) if (e.l > 30) { const h = (64 - 4.4 - 0.8) / 21; for (let f = 1; f < 21; f++) H.panel(e, 2.4, e.l - 2.4, 4.4 + f * h - 0.34, 4.4 + f * h + 0.55, 0.09, 0x9a6650, M.BRICK); }
}

/** 451 W Wrightwood: slender piers and the pyramid over the front. */
function wrightwood(H: High) {
  const C = 0xd9bd96, R: P2[] = [[720.5, -1179.4], [725.3, -1168.6], [737, -1142.6], [760.1, -1152.6], [757.4, -1159.1], [752.5, -1156.9], [739, -1187.5]], P: P2[] = [[724.2, -1180.8], [729.6, -1169.4], [741, -1174.4], [736.6, -1185.9]];
  H.band(R, 43.2, 44.3, 0.4, C); H.band(R, 36.6, 37, 0.25, C); H.hat(P, 44, 50.6, 0, 0xc9a883, M.BRICK); H.band(P, 50, 50.8, 0.4, C); H.hat(P, 50.8, 57.6, 6, 0xb08563, M.SHINGLE);
  for (const i of [0, 1, 6]) { const e = H.edges(R)[i], { n, w } = High.cells(e.l, 2.5); for (let j = 0; j <= n; j++) { const s = Math.min(e.l - 0.2, Math.max(0.2, j * w)); H.bar(e, s - 0.2, s + 0.2, 13, 43.2, 0.3, C, M.BRICK, 0, 'tb'); } }
}

/** The Hallmark: bands of white and dark blue in the rose brick, grey top floors. The tower stands on the south half of the lot only; north of it is a wing of three storeys with a round window over the way in and an
 *  open frame of beams on its roof (street photo of 2024, picture from the air of 2025). pipeline/raised.json took the survey's slab off the wing. */
function n2960(H: High) {
  const R: P2[] = [[1016, -1750.1], [1025, -1748.6], [1031.5, -1747.4], [1039.3, -1747.5], [1047.1, -1747.7], [1054.7, -1747.8], [1062, -1747.9], [1067.7, -1749.1], [1069.4, -1750.9], [1069, -1768.9], [1015.9, -1768.7]];
  const N: P2[] = [[1038.9, -1768.9], [1069, -1768.9], [1068.6, -1802.6], [1067, -1804.2], [1030.1, -1803.5], [1030.2, -1791.7], [1038.7, -1791.7]];
  H.tower(N, -0.6, 9.6, 3, { wall: 0x8c6a5e, m: M.BRICK, step: 3.4, w: 2.6, sill: 0.7, head: 0.5, lid: 0xc9c4b8 }); H.solid(N, -0.6, 9.6);
  for (const y of [3.1, 6.3, 9.2]) H.band(N, y, y + 0.35, 0.12, 0xd8cfbe, M.CONCRETE);
  for (const y of [20.4, 40.1, 62.6, 85.2]) { H.band(R, y, y + 0.9, 0.3, 0xe6e0d4); H.band(R, y + 5.6, y + 6.3, 0.2, 0x3d4c80, M.TILE); }
  H.band(R, 100.4, 109, 0.12, 0x8d918c, M.CONCRETE); H.band(R, 108, 109.4, 0.5, 0x7d827e, M.CONCRETE);
}
/** What of it one sees from the sidewalk of the Drive: the round window, the door under it, the beams on the roof. */
function wing2960(k: Kit) {
  const p = k.wall(1069, -1768.9, 1068.6, -1802.6), D = p.draw, st = 0xd8cfbe, z = -4, N = 18; D.box(0.2, 5, z, 0.4, 10.6, 8, 0x94705f, M.BRICK, 'kb'); D.box(0.25, 10.4, z, 0.6, 0.3, 8.4, st, M.CONCRETE);
  D.disc(0.43, 6.8, z, 1.9, N, 0x3b4852, M.WINDOW); for (let i = 0; i < N; i++) { const a = (Math.PI * 2 * i) / N, b = (Math.PI * 2 * (i + 1)) / N, P = (t: number, r: number) => [0.46, 6.8 + Math.sin(t) * r, z + Math.cos(t) * r]; D.quad(P(a, 1.85), P(a, 2.3), P(b, 2.3), P(b, 1.85), st, M.CONCRETE, true); } D.box(0.47, 6.8, z, 0.05, 3.7, 0.1, 0x2b2f32, 0, 'k'); D.box(0.47, 6.8, z, 0.05, 0.1, 3.7, 0x2b2f32, 0, 'k');
  D.box(1.3, 3.5, z, 2.4, 0.3, 6.4, st, M.CONCRETE); D.box(0.44, 1.6, z, 0.1, 3.3, 4.6, 0x26292b, 0, 'kb'); for (const e of [-1.6, -0.55, 0.55, 1.6]) D.box(0.5, 1.5, z + e, 0.03, 2.8, 0.9, 0x49565e, M.WINDOW, 'k'); for (const e of [-3, 3]) { D.cyl(2.2, z + e, -0.4, 3.4, 0.2, 0.2, 10, st, M.CONCRETE, false); p.post(2.2, z + e, 0.2, -0.4, 3.4); }
  for (let i = 0; i < 6; i++) { const e = -12 + i * 4.4; for (const x of [-1.2, -5]) D.box(x, 11.2, e, 0.24, 3.2, 0.24, 0xb9c4c0, 0, 'b'); } for (const x of [-1.2, -5]) D.box(x, 12.9, -1, 0.26, 0.26, 23.4, 0xb9c4c0); for (let i = 0; i < 16; i++) D.box(-3.1, 13.12, -12.2 + i * 1.5, 5.2, 0.18, 0.16, 0xb9c4c0);
}

/** 320 W Oakdale: twenty white slabs that reach out all around, with thin rails, over black columns. */
function oakdale(H: High) {
  const R: P2[] = [[980.4, -1773.4], [980.6, -1746.2], [1007.2, -1746.4], [1007, -1773.6]], O = H.inset(R, -2), W = 0xf0efe9, y0 = 9.4, n = 20, h = (64 - y0) / n;
  for (let f = 0; f <= n; f++) {
    const y = y0 + f * h, last = f === n; if (H.far && f % 2) continue;
    if (H.far) { H.hat(O, y - 0.5, y + 0.5, 0, W, M.CONCRETE); continue; }
    H.hat(O, y - 0.16, y + 0.16, 0, W, M.CONCRETE); H.cap([...O].reverse(), y - 0.16, 0xd8d6ce);
    if (!last) for (const e of H.edges(O)) { H.bar(e, 0, e.l, y + 0.98, y + 1.05, 0, 0x33363a, 0, -0.06, 'lr'); const m = Math.round(e.l / 2.4); for (let i = 0; i <= m; i++) H.panel(e, Math.max(0, (i * e.l) / m - 0.04), Math.min(e.l, (i * e.l) / m + 0.04), y + 0.16, y + 1, -0.03, 0x33363a); }
  }
  for (const e of H.edges(R)) for (const t of [0.12, 0.5, 0.88]) { const q = H.on(e, e.l * t, 0.9, 0); H.S.box(q[0], 6.9, q[2], 0.9, 4.8, 0.9, 0x2a2b2d, M.GLOSS, 'tb'); }
}

/** 2800 N Lake Shore Drive: white fins, a heavy one at every step of the long sides and thin ones between the windows. */
function n2800(H: High) {
  const W = 0xf6f7f4, y0 = 9.6, y1 = 119;
  const row = (a: P2, b: P2, big: number, small: number) => { const e = H.edge(a, b), n = Math.max(1, Math.round(e.l / big)), w = e.l / n; for (let i = 0; i <= n; i++) { const s = Math.min(e.l - 0.45, Math.max(0.45, i * w)); H.bar(e, s - 0.45, s + 0.45, y0, y1, 1.1, W, M.CONCRETE, -1.8, 'b'); if (i < n) for (let j = 1; j < small; j++) H.bar(e, i * w + (j * w) / small - 0.13, i * w + (j * w) / small + 0.13, y0, y1 - 1, 0.45, W, M.CONCRETE, -1.8, 'b'); } };
  row([1034.4, -1449.4], [1034.4, -1469], 6.6, 2); row([1034.6, -1469.6], [1121.2, -1471.4], 10.8, 3); row([1121.4, -1469.9], [1121.6, -1451.4], 6.2, 2); row([1121.6, -1449.8], [1034.8, -1448], 10.8, 3);
}

/** 2700 N Hampden: tan piers on a black slab, pale panels on the garage below. */
function hampden(H: High) {
  const R: P2[] = [[647.7, -1209.9], [661.5, -1179.3], [684, -1189.5], [670.2, -1220.1]], T: P2[] = [[654.5, -1194.8], [661.5, -1179.3], [684, -1189.5], [670.2, -1220.1], [666.9, -1218.6], [671.7, -1211.4], [656, -1203.7]], C = 0xc9b283;
  for (const i of [1, 2]) { const e = H.edges(R)[i], n = Math.round(e.l / 8); for (let j = 0; j <= n; j++) { const s = Math.min(e.l - 0.5, Math.max(0.5, (j * e.l) / n)); H.bar(e, s - 0.5, s + 0.5, 5.5, 70, 0.6, C, M.CONCRETE, -0.6, 'b'); } for (let j = 0; j < n * 2; j++) H.panel(e, (j * e.l) / n / 2 + (j % 2 ? 1.2 : 0.7), ((j + 1) * e.l) / n / 2 - (j % 2 ? 0.7 : 1.2), 8, 15, 0.1, 0xb9bbb8, M.CONCRETE); }
  H.bar(H.edges(T)[0], 0, H.edges(T)[0].l, 68, 70, 0.4, C, M.CONCRETE);
}

/** 2500 N Lakeview: cream concrete between strips of black glass from bottom to top. The survey lost the south end, so the tower gets a skin of its own. */
function n2500(H: High) {
  const C = 0xeee6d0, y0 = 8, y1 = 103.6, R: P2[] = [[867.2, -898.3], [885.6, -906.4], [882.8, -912.6], [883.2, -915.6], [880.4, -921.3], [882.3, -922.2], [878.4, -930.3], [879.9, -931.1], [873.7, -944], [857, -936.2], [863.9, -911.9]], E = H.edges(R);
  H.hat(R, y0, y1 - 1.6, 0, 0x262a2f, M.GLASS, 0xc2bba8); H.band(R, y1 - 2.6, y1, 0.42, C, M.CONCRETE); H.solid(R, y0, y1); for (const e of E) H.home(e, 3.2, y0, 34, 2.76, 0.09);
  // The ends are broad, narrow, broad. The sides step out four times, each step with piers and red-brown balconies between them.
  for (const [i, F] of [[0, [[0, 5.2], [8.2, 11.6], [14.6, 20.1]]], [8, [[0, 4.8], [7.6, 10.8], [13.6, 18.4]]]] as [number, P2[]][]) for (const [s, t] of F) H.bar(E[i], s, Math.min(t, E[i].l), y0, y1 - 2, 0.4, C, M.CONCRETE, 0, 'tb');
  for (const i of [1, 3, 5, 7, 9, 10]) {
    const e = E[i], n = Math.max(1, Math.round(e.l / 6.4)), w = e.l / n;
    for (let j = 0; j <= n; j++) H.bar(e, Math.max(0, j * w - 0.9), Math.min(e.l, j * w + 0.9), y0, y1 - 2, 0.4, C, M.CONCRETE, 0, 'tb');
    // Toward Lakeview Avenue the glass is only divided by a dark strip at every floor, with one stack of cream balconies near the south corner (street photo of 2023).
    if (i < 9) { for (let j = 0; j < n; j++) for (let f = -3; f < 31; f++) { const y = 17.4 + f * 2.72; if (i === 7 && j === n - 1) H.balcony(e, j * w + 1, (j + 1) * w - 1, y, 0.9, C, 0x3a3f42); else H.bar(e, j * w + 0.9, (j + 1) * w - 0.9, y - 0.35, y + 0.35, 0.16, 0x3d464c, 0, 0, 'k'); } continue; }
    for (let j = 0; j < n; j++) for (let f = 0; f < 31; f++) H.balcony(e, j * w + 1, (j + 1) * w - 1, 17.4 + f * 2.72, 1.3, 0x8a5b4a, 0x4a3f3a);
  }
}

/** 2440 N Lakeview: white piers up the red brick, the top floors all in white, and a parapet with battlements. */
function n2440(H: High) {
  const R: P2[] = [[821.4, -754.3], [821.6, -745.3], [827.5, -745.4], [827.8, -737.5], [839.2, -737.7], [839.3, -732.1], [874.5, -732.6], [874.6, -728.6], [886.5, -728.8], [885.8, -755.5], [868.2, -755.2], [868.4, -745.7], [841.7, -744.9], [841.3, -764.5], [827.1, -764.2], [827.3, -754.4]], W = 0xe6dfcf;
  H.band(R, 58.6, 59.5, 0.45, W); H.band(R, 47.8, 48.3, 0.25, W); H.band(R, 12, 12.7, 0.3, W);
  for (const e of H.edges(R)) {
    if (e.l < 5) continue; const { n, w } = High.cells(e.l, 3.1);
    for (let j = 0; j <= n; j++) { const s = Math.min(e.l - 0.25, Math.max(0.25, j * w)); H.bar(e, s - 0.22, s + 0.22, 12.7, 69.6, 0.2, W, M.STONE, 0, 'b'); if (j < n) H.panel(e, j * w + 0.22, (j + 1) * w - 0.22, 68.4, 69.4, 0.06, W, M.STONE); }
    for (let j = 0; j < n; j++) if (j % 2 === 0) H.bar(e, j * w + 0.1, (j + 1) * w - 0.1, 69.2, 70.7, 0.12, j % 4 ? 0x9a4a38 : W, j % 4 ? M.BRICK : M.STONE, -0.4);
  }
}

/** The towers along the lake from Irving Park Road to Fullerton Avenue: what is added by hand, see world/book/towersnorth.ts for the walls themselves.
 *  They make the skyline over the park and the harbors: from beyond the detailed blocks the same drawings, without anything small, stand in for them. */
export function towersnorth(g: Game) {
  const S = new Shape(), far = new Standins(g, S), put = (id: string, x: number, z: number, ...f: ((H: High) => void)[]) => far.add(id, x, z, [x, z, 1, 1e4, 1e4], (s) => { const H = new High(s); for (const q of f) q(H); }, (k) => { k.cast = 260; const H = new High(k); for (const q of f) q(H); });
  put('tn3900', 380, -3690, n3920, n3900, n3800);
  put('tn3750', 390, -3545, n3750);
  put('tn3500', 600, -3000, n3530, n3500);
  put('tn3470', 660, -2845, n3470);
  put('tn3300', 825, -2430, n3300, n3240);
  put('tn3200', 838, -2300, n3200);
  put('tn3150', 915, -2150, n3150);
  put('tn2900', 1070, -1540, joseph);
  put('tn2600', 846, -1215, n2650);
  put('tn2500', 868, -960, n2550, n2500);
  put('tn340', 940, -1475, (H) => plaza(H, [[904.2, -1498.8], [904.7, -1478.4], [938, -1479.1], [937.5, -1499.5]], 9.4, 88.6, 27, true), (H) => plaza(H, [[930.5, -1467.2], [931.1, -1447.2], [983.6, -1448.7], [983.2, -1468.7]], 9.4, 100.2, 28, false));
  put('tn3314', 798, -2525, n3314);
  put('tn3450', 656, -2786, n3450);
  put('tn3170', 830, -2190, n3170);
  put('tn3660', 325, -3303, newyork);
  put('tn3950', 340, -3796, n3950);
  put('tn3150s', 840, -2135, s3150);
  put('tn4100', 310, -3990, marine);
  put('tn441', 735, -1701, oakdale441);
  put('tn3130', 950, -2065, n3130);
  put('tn451', 739, -1164, wrightwood);
  put('tn443', 753, -1192, front443);
  put('tn629', 391, -853, front629);
  put('tn2960', 1046, -1768, n2960); group(g, 'tn2960wing', 1069, -1786, 300, wing2960);
  put('tn320', 994, -1760, oakdale);
  put('tn2800', 1078, -1460, n2800);
  put('tn2700', 666, -1200, hampden);
  put('tn2400', 877, -651, (H) => plaza(H, [[862.2, -667], [862.9, -634.4], [892, -635.1], [891.3, -667.7]], 11.4, 86.9, 27, false, 0xc3c8ca, 0x2a3036));
  put('tn2440', 850, -745, n2440);
  // What stands at the front doors is only there close by.
  clearWall(g, 552.2, -3100.2, 534, -3140.2, 9.5, { furniture: false });
  quarter(g, 'tndoors', 560, -3080, [['tn3550', 550, -3120, 190, court3550], ['tn3500door', 610, -2993, 150, awning(610, -2993, '3500', 0x5b2430)], ['tn3530door', 560, -3054, 150, awning(560, -3054, '3530', 0x24513c)]]);
  quarter(g, 'tndoors2', 820, -2440, [['tn3300door', 807, -2502, 150, awning(807, -2502, '3300', 0x1d1f22)], ['tn3270door', 829, -2452, 150, awning(829, -2452, '3270', 0x24406a)]]);
  quarter(g, 'tndoors3', 392, -3580, [['tn3750door', 400.4, -3548, 150, awning(400.4, -3548, '3750', 0x23409a, 5)], ['tn3800door', 384, -3595, 150, awning(384, -3595, '3800', 0x24513c)]]);
  quarter(g, 'tndoors4', 887, -730, [['tn2440door', 886, -742, 150, awning(886, -742, '2440', 0x24513c)], ['tn2430door', 887, -714, 150, awning(887, -714, '2430', 0x3a2430)]]);
  const m = far.mesh(); m.name = 'towers north, from afar'; g.stage.scene.add(m);
}
