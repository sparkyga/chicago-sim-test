import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { glaze } from '../exteriors/facade';
import { warm, write, type Kit, type Place } from '../exteriors/kit';
import { flat, type XZ } from '../exteriors/roofs';
import { rnd } from '../exteriors/townhouses';
import { B, block, CUT, parts, sheet, strip, whole, walkIn } from './nearnorth-kit';
import { inside, type Inside } from './northcenter-shops';

/** Panels of pale concrete in long strips of four tones, course over course. */
function panels(S: Shape, a: number, b: number, y0: number, y1: number, seed: number, tones = [0xd9d6cd, 0xcac7be, 0xbfbcb3, 0xe2dfd7], step = 1.25) {
  const n = Math.max(1, Math.round((y1 - y0) / step)), h = (y1 - y0) / n;
  for (let j = 0; j < n; j++) { let z = a; for (let i = 0; z < b - 0.01; i++) { const e = Math.min(b, z + 4 + rnd(seed + j * 17 + i * 5) * 8), f = b - e < 2 ? b : e; sheet(S, z, f, y0 + h * j, y0 + h * (j + 1), tones[Math.floor(rnd(seed * 3 + j * 7 + i * 11) * 4)], CUT); z = f; } }
}
const shopfront = (S: Shape, a: number, b: number, y0: number, y1: number, seed: number) => walkIn(S, null, a, b, y1, 'cafe', Math.round(seed), { y0, bar: 0x959a9b, door: Math.round(Math.abs(seed)) % 4 === 1 && b - a > 4 });
/** The same with a shop behind it. */
const open = (p: Place, a: number, b: number, y0: number, y1: number, kind: Inside, seed: number) => { shopfront(p.draw, a, b, y0, y1, seed); inside(p, kind, 0.065, y0 + 0.05, y1 - 0.05, a, b, seed); };

// ------------------------------------------------------------------ Target ----
/** 1200 North Larrabee, 2013, after the elevations in its zoning file: brick to the second floor with tall slots of glass, pale panels in bands above, a corner of glass under a
 *  steel canopy at Division and Larrabee and a red fin over it. The parking on the ground floor sits behind metal screens. */
export function target(k: Kit) {
  const ring: XZ[] = [[407.7, 1698.5], [410.3, 1797.4], [548.9, 1796.3], [545.3, 1695.5]], H = 15, T = 10.7, F = 5.6, RED = 0x8a5a48, DARK = 0x5f463e, PALE = 0xd8d2c2;
  const { p } = whole(k, { ring, y: 5.05, h: H, wall: PALE, coping: 0xbdb7a8, roof: 0xd0cdc4, parapet: 0.9 }, (S, l, i) => {
    const L = l / 2, at = (u: number) => L - u, brick = (u: number, v: number) => { sheet(S, at(v), at(u), 2.4, T, RED, B, 0.04); sheet(S, at(v), at(u), -1, 2.4, DARK, B, 0.04); S.box(0.05, T, at((u + v) / 2), 0.16, 0.24, v - u, 0xcfc8b6, CUT, 'k'); }, slot = (u: number) => { sheet(S, at(u + 1.9), at(u), 2.4, T - 1, 0xb9bcba, 0, 0.07); strip(S, at(u + 0.95), 2.8, 1.5, T - 4.2, 1, { frame: 0x3a4044, lit: 0.6, x: 0.08 }); }, screen = (u: number, v: number) => { sheet(S, at(v), at(u), 0, F - 0.6, 0x3a3e40, 0, 0.07); sheet(S, at(v), at(u), 0.9, F - 1, 0x8f9696, M.LOUVER, 0.1); const n = Math.max(1, Math.round((v - u) / 2.8)); for (let i = 0; i <= n; i++) S.box(0.14, (F - 0.6) / 2, at(u + ((v - u) * i) / n), 0.2, F - 0.6, 0.34, 0x4a4f51, 0, 'kt'); S.box(0.14, F * 0.45, at((u + v) / 2), 0.1, 0.14, v - u, 0x3d4244, 0, 'k'); S.box(0.2, 0.42, at((u + v) / 2), 0.3, 0.9, v - u, 0x8d857a, CUT, 'k'); };
    sheet(S, -L, L, -1, T, PALE, CUT); for (let y = T, j = 0; y < H - 0.05; y += (H - T) / 6, j++) sheet(S, -L, L, y, y + (H - T) / 6, j % 2 ? 0xcbc4b2 : 0xe0dacb, CUT, 0.01); for (let j = 1; j < 5; j++) sheet(S, -L, L, F + j - 0.03, F + j + 0.03, 0xb8b19f, 0, 0.012); S.box(0.04, H - 0.1, 0, 0.16, 0.26, l + 0.1, 0xb3ad9d, 0, 'k');
    if (i === 1) { screen(3, 20); brick(20, 101); for (const u of [23, 27.5, 40.5, 76, 80.5, 85]) slot(u); sheet(S, at(63), at(48), F, T - 0.6, 0x8d9494, M.GLOSS, 0.07); glaze(S, 0.1, F + 1.1, T - 1.6, at(62.4), at(48.6), 9, 1, { glass: 0x3b4a52, bar: 0xc8cccb, lit: 0.5, wide: 0.1 }); for (const u of [33, 46, 66, 91]) screen(u, u + 8.5); lobby(S, at(l), at(101)); }
    else if (i === 2) { lobby(S, at(30), at(0)); brick(30, 57); for (const u of [33, 38.5, 50]) slot(u); screen(57, 83); sheet(S, at(83), at(57), F, T, 0x8d9494, M.GLOSS, 0.02); for (let u = 57; u <= 83; u += 2.6) S.box(0.08, (F + T) / 2, at(u), 0.12, T - F, 0.1, 0x6a7072, 0, 'k'); glaze(S, 0.05, F + 2.6, T - 0.8, at(80.4), at(59.6), 8, 1, { glass: 0x4a5c66, bar: 0xb9bebd, lit: 0.5, seed: 6, wide: 0.1 }); for (const u of [85, 92]) { sheet(S, at(u + 5), at(u), 0, 4.6, 0x55595b, M.CORRUGATED, 0.03); S.box(0.5, 4.9, at(u + 2.5), 1, 0.2, 5.6, 0x55595b); } }
    else { screen(6, l * 0.45); screen(l * 0.5, l - 8); for (const u of parts(0, l, 5)) sheet(S, at(u) - 0.06, at(u) + 0.06, F, T, 0xa9a290, 0, 0.02); }
  });
  function lobby(S: Shape, a: number, b: number) { sheet(S, a, b, -1, T + 1.2, 0x9aa1a1, M.GLOSS, 0.06); glaze(S, 0.1, 0.1, T, a + 0.4, b - 0.4, Math.round((b - a) / 2.2), 5, { glass: 0x4a606b, bar: 0xd2d6d5, lit: 0.7, seed: a, wide: 0.13 }); }
  // Canopy round the corner on slim posts, the red fin above it.
  { const [u, , v] = p.local(548.9, 0, 1796.3), S = p.draw; for (const [x, z, w, d] of [[u - 16, v + 1.5, 38, 3.4], [u + 1.4, v - 13, 3.4, 30]] as const) { S.box(x, 4.7, z, w, 0.35, d, 0xc3c8c8, M.GLOSS); } p.block([[u - 35, v], [u - 35, v + 3.2], [u + 3.1, v + 3.2], [u + 3.1, v - 28], [u, v - 28], [u, v]], 4.5, 4.9); for (const [x, z] of [[u - 30, v + 2.6], [u - 20, v + 2.6], [u - 10, v + 2.6], [u + 2.5, v + 2.6], [u + 2.5, v - 9], [u + 2.5, v - 19]]) { const y = p.under(x, z); S.cyl(x, z, y - 0.1, 4.6, 0.13, 0.13, 8, 0xc3c8c8, M.GLOSS); p.post(x, z, 0.16, y, 4.5); }
    S.box(u - 5.2, 15.5, v - 4.5, 7.4, 11.4, 0.9, 0xc8342e, M.GLOSS); S.box(u - 5.2, 14.4, v - 4.5, 7.8, 0.4, 1.3, 0xd8d2c2, CUT); for (const s of [1, -1]) p.board(6.4, 1.7, (c, W, h) => { c.fillStyle = '#c8342e'; c.fillRect(0, 0, W, h); write(c, 'TARGET', W / 2, h / 2, W * 0.92, h * 0.74, '#ffffff', { lit: true, weight: 800 }); }, u - 5.2, 19.4, v - 4.5 + s * 0.48, { a: -s * Math.PI / 2, key: 'tg', px: 48 }); p.bump(u - 9, u - 1.4, v - 5, v - 4, 14, 21.2); }
}

// ----------------------------------------------------------------- NewCity ----
/** The shops and the cinema at Halsted and Clybourn, 2015, after the architects' photographs: two floors of shops in a curve round a plaza, behind them a tall box of striped panels with a
 *  curved front, a corner of glass, a stair tower and the garage; boulders with jets of water in the middle of the plaza. */
export function newcity(k: Kit) {
  const ring: XZ[] = [[201.2, 1323.8], [202.1, 1378.4], [302.8, 1376.7], [346.3, 1332.4], [351.7, 1332.4], [354.1, 1327.9], [258.8, 1236.1], [238.4, 1255.5], [240.5, 1259], [240.5, 1267], [237.1, 1284.8], [232.5, 1291.6], [226.1, 1297.1], [226.5, 1323.4]], H = 11.6, BR = 0x9c6a52, GR = 0xc6c8c6;
  const { p } = whole(k, { ring, y: 5.05, h: H, wall: GR, coping: 0xd9dad6, roof: 0xc9c7be, parapet: 0.8 }, (S, l, i) => {
    const L = l / 2;
    if (i === 5) { // Clybourn Avenue: brick bays between panels, shops below, long windows above
      const n = 13, w = l / n; for (let j = 0; j < n; j++) { const a = -L + w * j, b = a + w, brick = j % 4 !== 3; sheet(S, a, b, -1, H, brick ? BR : GR, brick ? B : CUT); shopfront(S, a + 0.7, b - 0.7, 0.4, 4.3, j); S.box(0.7, 4.55, (a + b) / 2, 1.4, 0.18, w - 1, 0x34383a, M.GLOSS); glaze(S, 0.04, 6.4, 9.6, a + 1.2, b - 1.2, 5, 2, { glass: 0x4a5c66, bar: 0x34383a, lit: 0.5, seed: j + 20, wide: 0.09 }); S.box(0.08, H - 0.2, (a + b) / 2, 0.24, brick ? 0.5 : 0.9, w, 0xd9dad6, CUT, 'k'); }
    } else if (i >= 6 && i <= 10) { // the curve on the plaza
      sheet(S, -L, L, -1, H, GR, M.GLOSS); const n = Math.max(1, Math.round(l / 5)), w = l / n; for (let j = 0; j < n; j++) { const a = -L + w * j, b = a + w; if (l < 3) continue; shopfront(S, a + 0.6, b - 0.6, 0.2, 4.4, j + i); glaze(S, 0.04, 6.2, 9.8, a + 0.35, b - 0.35, 4, 3, { glass: 0x4f6572, bar: 0x9aa0a1, lit: 0.6, seed: i * 5 + j, wide: 0.08 }); S.box(0.2, 2.7, a, 0.5, 5.6, 0.9, BR, B, 'k'); } S.box(0.6, 5.3, 0, 1.2, 0.5, l + 0.6, 0xd3d5d2, M.GLOSS); S.box(0.1, H - 0.4, 0, 0.3, 1, l + 0.15, 0xd3d5d2, M.GLOSS, 'k');
    } else if (i >= 11) { sheet(S, -L, L, -1, H, GR, CUT); if (i === 12) glaze(S, 0.05, 0.2, H, -L + 0.3, L - 0.3, 14, 6, { glass: 0x5b7480, bar: 0xb9c0c0, lit: 0.65, seed: 4, wide: 0.12 }); else for (const z of parts(-L, L, Math.max(1, Math.round(l / 7)))) shopfront(S, z - 2.8, z + 2.8, 0.3, 4, z); }
    else { panels(S, -L, L, 5, H, i + 1); sheet(S, -L, L, -1, 5, 0xb5b2a9, CUT); if (l > 20) { const n = Math.round(l / 8); parts(-L, L, n).forEach((z, j) => (i === 2 || j % 3 ? shopfront(S, z - 3.3, z + 3.3, 0.3, 4.2, z) : sheet(S, z - 3, z + 3, 0, 4.2, 0x5a5e60, M.CORRUGATED, 0.03))); } }
  });
  // The cinema: striped panels, its curved front with a band of glass.
  block(p, [[247, 1256], [243.5, 1268], [240, 1286], [234, 1296], [231, 1312], [231, 1335.5], [318, 1335.5], [341, 1324], [259, 1245]], H - 0.8, 24.6, 0xc9c7be, (S, l, i) => { const L = l / 2; panels(S, -L, L, H - 0.8, 24.6, i * 7 + 2); S.box(0.04, 24.5, 0, 0.2, 0.3, l + 0.1, 0xe2e3df, 0, 'k'); if (i < 4) { sheet(S, -L, L, H, 24.6, GR, M.GLOSS, 0.03); glaze(S, 0.06, 13, 18.8, -L, L, Math.round(l / 1.7), 3, { glass: 0x4f6572, bar: 0xb9c0c0, lit: 0.7, seed: i, wide: 0.12 }); }
    if (i === 1) p.board(11, 1.9, (c, W, h) => { c.clearRect(0, 0, W, h); write(c, 'CINEMAS', W / 2, h / 2, W * 0.95, h * 0.9, '#2b3a63', { weight: 800 }); }, 0.14, 21.6, 0, { on: true, cut: true, px: 48 }); });
  // The garage behind it: open decks between bands.
  block(p, [[201.9, 1325], [202.8, 1377.6], [302.4, 1375.6], [318, 1359.6], [318, 1335.6], [231, 1335.6], [226, 1325]], H - 0.8, 21.8, 0xb9b6ac, (S, l, i) => { const L = l / 2; sheet(S, -L, L, H - 0.8, 21.8, 0xcfccc2, CUT); if (l > 9 && i !== 4) for (const y of [12, 15.2, 18.4]) { sheet(S, -L + 1, L - 1, y, y + 1.6, 0x2f3233, 0, 0.02); for (const z of parts(-L + 1, L - 1, Math.round(l / 8))) S.box(0.05, y + 0.8, z + 4, 0.14, 1.6, 0.5, 0xcfccc2, CUT, 'k'); } });
  // Stair tower, and the corner of glass over the doors to the cinema.
  block(p, [[222.5, 1313.5], [222.5, 1324], [231, 1324], [231, 1313.5]], -0.5, 28.2, 0xc9c7be, (S, l, i) => { const L = l / 2; panels(S, -L, L, -0.5, 28.2, 40 + i); if (i === 0 || i === 3) glaze(S, 0.05, 6, 26.6, -1.3, 1.3, 2, 8, { glass: 0x6a8692, bar: 0xb9c0c0, lit: 0.8, wide: 0.14 }); });
  block(p, [[227.4, 1286.1], [221.8, 1291.6], [226.1, 1297.1], [232.5, 1291.6]], -0.5, 18.4, 0xd3d5d2, (S, l) => { const L = l / 2; sheet(S, -L, L, -0.5, 18.4, 0xaab2b3, M.GLOSS); glaze(S, 0.04, 0.2, 17.2, -L + 0.15, L - 0.15, Math.max(3, Math.round(l / 1.4)), 9, { glass: 0x5f7b88, bar: 0xc6cccc, lit: 0.75, seed: l, wide: 0.13 }); S.box(0.35, 18, 0, 0.9, 0.7, l + 1, 0xd3d5d2, M.GLOSS); });
}
/** Boulders in a long basin with jets between them, as they stand in the middle of the plaza. */
export function boulders(k: Kit) {
  const p = k.at(217, 1270, Math.PI / 2 - 0.15), S = p.draw, run = warm(), L = 9.5, W = 2.4; for (const [x, z, a, b] of [[0, W, 2 * L + 0.8, 0.4], [0, -W, 2 * L + 0.8, 0.4], [L, 0, 0.4, 2 * W], [-L, 0, 0.4, 2 * W]]) S.box(x, p.under(x, z) + 0.18, z, a, 0.56, b, 0xb09a88, CUT, 'b'); const y = p.under(0, 0); S.box(0, y + 0.1, 0, 2 * L, 0.3, 2 * W, run ? 0x6d8f96 : 0x8f8a80, run ? M.POOL : CUT, 'b'); p.block([[-L, -W], [L, -W], [L, W], [-L, W]], y - 0.3, y + 0.45);
  // Split stones with flat sides, leaning against each other.
  for (let i = 0; i < 13; i++) { const x = -8 + i * 1.33 + (rnd(i) - 0.5) * 0.7, z = (rnd(i + 20) - 0.5) * 2.4, r = 0.75 + rnd(i + 7) * 0.7, h = 0.7 + rnd(i + 31) * 1.6 * (1 - Math.abs(i - 6) / 11), t = rnd(i + 50) * 6, c = [0x7d857b, 0x8f9288, 0x6c746d, 0x9b9a8e][i % 4], q = (j: number, y0: number, e: number, dx = 0) => [x + Math.cos(t + j * 1.257) * r * e * (0.8 + rnd(i * 5 + (j % 5)) * 0.4) + dx, y + y0, z + Math.sin(t + j * 1.257) * r * e * 0.85], lean = (rnd(i + 70) - 0.5) * 0.6; for (let j = 0; j < 5; j++) { S.quad(q(j + 1, 0, 1), q(j, 0, 1), q(j, h * (0.7 + rnd(i + (j % 5) * 3) * 0.3), 0.72, lean), q(j + 1, h * (0.7 + rnd(i + ((j + 1) % 5) * 3) * 0.3), 0.72, lean), j % 2 ? c : c - 0x0c0c0a, M.ROCK, true); S.tri([x + lean, y + h * 1.02, z], q(j + 1, h * (0.7 + rnd(i + ((j + 1) % 5) * 3) * 0.3), 0.72, lean), q(j, h * (0.7 + rnd(i + (j % 5) * 3) * 0.3), 0.72, lean), c + 0x0a0a08, M.ROCK); } p.post(x, z, r * 0.7, y, y + h); }
  if (run) for (let i = 0; i < 14; i++) { const x = -8.6 + i * 1.32, z = (i % 2 ? 1 : -1) * (1.5 + rnd(i) * 0.4), h = 0.8 + rnd(i + 3) * 0.9; p.thin.tube([[x, y + 0.2, z], [x, y + h, z], [x + 0.05, y + h * 0.55, z + 0.14]], [0.07, 0.11, 0.04], 5, 0xe6f1f4, M.GLOSS); }
}

// -------------------------------------------------------- Mark Twain Hotel ----
/** 111 West Division, Harry Glube, 1930, after photos and its file at the National Register: buff brick, bays of white terra cotta at the ends, carved panels between the windows, a band under
 *  the top floor, a round corner over the largest shop. */
export function twain(k: Kit) {
  const cx = 1522.4, cz = 1803.9, R = 5.1, arc: XZ[] = Array.from({ length: 7 }, (_, i) => { const a = (i / 6) * (Math.PI / 2); return [cx + Math.cos(a) * R, cz - Math.sin(a) * R]; }), ring: XZ[] = [[1481.7, 1799.2], [1482.1, 1830.6], [1490.9, 1830.5], [1490.9, 1828.3], [1497.2, 1828.2], [1497.1, 1823.1], [1527.6, 1822.8], ...arc];
  const BUFF = 0xdac9a0, TC = 0xe9e3d3, CARVE = 0xb5aa92, COMMON = 0xa3745c, H = 18.9, F0 = 4.7, fh = 3.4;
  const win = (S: Shape, z: number, f: number, s: number) => { const y = F0 + 0.75 + fh * f; strip(S, z, y, 1.15, 1.85, 1, { frame: 0xf0ece0, glass: 0x33414a, seed: s + f * 7 + z, rail: 0.5 }); if (rnd(s + f * 3 + z) > 0.72) S.box(0.2, y + 0.3, z, 0.4, 0.42, 0.66, 0xcfcfc6); };
  const top = (S: Shape, l: number) => { for (const [y, h] of [[F0 - 0.25, 1], [F0 + fh * 3 + 0.05, 0.62], [H - 1.15, 0.8]]) { sheet(S, -l / 2, l / 2, y, y + h, TC, CUT, 0.04); const n = Math.max(1, Math.round(l / 0.7)); for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n; S.quad([0.06, y + h * 0.5, z + 0.24], [0.06, y + h * 0.15, z], [0.06, y + h * 0.5, z - 0.24], [0.06, y + h * 0.85, z], CARVE); } } S.box(0.12, H - 0.2, 0, 0.34, 0.3, l + 0.2, TC, CUT, 'k'); };
  whole(k, { ring, y: 5.4, h: H, wall: BUFF, coping: 0x9a5a44, parapet: 0.6 }, (S, l, i, p) => {
    const L = l / 2, front = i >= 6;
    if (!front) { sheet(S, -L, L, -1, H, COMMON, B); if (l > 5) for (let f = -1; f < 4; f++) for (const z of parts(-L + 0.6, L - 0.6, Math.round(l / 3.1))) strip(S, z, F0 + 0.75 + fh * f, 1, 1.7, 1, { frame: 0xe9e6dc, seed: z + f, rail: 0.5 }); return; }
    sheet(S, -L, L, F0, H, BUFF, B); sheet(S, -L, L, -1, F0, TC, CUT); top(S, l);
    if (l < 4 && i < 13) { open(p, -L + 0.05, L - 0.05, 0.4, 3.5, i % 2 ? 'blinds' : 'shelves', i); if (i % 2 === 0) for (let f = 0; f < 4; f++) win(S, 0, f, i); if (i % 2) sheet(S, -L, L, F0 + 0.8, H - 1.2, TC, CUT, 0.02); return; }
    // The long walls: bays of white at both ends, pairs of windows joined by carved panels between them.
    const bay = 3.4, ends = [L - bay / 2, -L + bay / 2 + (i === 13 ? 0 : 0)]; for (const z of ends) { sheet(S, z - bay / 2, z + bay / 2, F0 + 0.75, H, TC, CUT, 0.03); for (let f = 0; f < 4; f++) { strip(S, z, F0 + 0.75 + fh * f, 1.2, 1.85, 1, { frame: 0x8d877a, seed: z + f, rail: 0.5, x: 0.04 }); if (f < 2) sheet(S, z - 0.6, z + 0.6, F0 + 2.75 + fh * f, F0 + 3.95 + fh * f, CARVE, CUT, 0.06); } S.box(0.3, F0 + fh * 2 + 0.45, z, 0.6, 0.55, 1.9, TC, CUT, 'k'); }
    const a = -L + bay + 0.4, b = L - bay - 0.4, n = Math.round((b - a) / 2.7); parts(a, b, n).forEach((z, j) => { for (let f = 0; f < 4; f++) win(S, z, f, j); if (j % 2 === 0) for (const f of [0, 1]) { sheet(S, z - 0.62, z + 0.62, F0 + 2.75 + fh * f, F0 + 3.98 + fh * f, CARVE, CUT, 0.04); S.quad([0.06, F0 + 3.9 + fh * f, z + 0.35], [0.06, F0 + 3 + fh * f, z], [0.06, F0 + 3 + fh * f, z], [0.06, F0 + 3.9 + fh * f, z - 0.35], TC); } });
    const m = Math.round((l - 5) / 4.6), w = (l - (i === 13 ? 5 : 0.6)) / m; for (let j = 0; j < m; j++) { const z = L - 0.3 - w * (j + 0.5), c = [0xb3343a, 0x2f5f4a, 0x2f4a6a, 0x8a5a2a][j % 4]; if (i === 13 && j === m - 1) break; open(p, z - w / 2 + 0.25, z + w / 2 - 0.25, 0.4, 3.4, (['cafe', 'shelves', 'blinds', 'shelves'] as const)[(j + i) % 4], j + i); if (j % 2 === 0) { const T = p.thin; T.quad([0.1, 3.75, z + w / 2 - 0.3], [1.2, 3, z + w / 2 - 0.3], [1.2, 3, z - w / 2 + 0.3], [0.1, 3.75, z - w / 2 + 0.3], c, M.FABRIC); T.quad([1.2, 2.75, z + w / 2 - 0.3], [1.2, 2.75, z - w / 2 + 0.3], [1.2, 3, z - w / 2 + 0.3], [1.2, 3, z + w / 2 - 0.3], c, M.FABRIC); } else sheet(S, z - w / 2 + 0.2, z + w / 2 - 0.2, 3.5, 4.2, c, M.GLOSS, 0.08); }
    if (i === 13) { const z = -L + 2.6; for (const s of [-1.5, -1.1, 1.1, 1.5]) S.box(0.14, 3.5, z + s, 0.3, 7.6, 0.28, TC, CUT, 'k'); strip(S, z, 0.05, 1.7, 2.6, 2, { frame: 0x9aa0a0, lit: 1, x: 0.05 }); S.box(0.9, 3, z, 1.8, 0.22, 3.4, 0x2f3335, M.GLOSS); p.board(3, 0.5, (c, W, h) => { c.fillStyle = '#25282a'; c.fillRect(0, 0, W, h); write(c, 'THE MARK TWAIN', W / 2, h / 2, W * 0.92, h * 0.66, '#f0e6c8', { lit: true, weight: 700 }); }, 1.84, 3.05, z, { on: true }); }
  });
}

// --------------------------------------------------------- Engine Company 4 ----
/** 548 West Division, 1959, after a photo: four wide doors between columns of pale concrete, a deep red band over them, a strip of white windows under the edge of the roof. */
export function engine4(k: Kit) {
  const ring: XZ[] = [[572.8, 1765.4], [573.7, 1795], [598.4, 1794.3], [597.5, 1764.7]], RED = 0xc02f2a, BR = 0x9a5a45, CON = 0xd5cfc0, H = 8.3;
  whole(k, { ring, y: 5.15, h: H, wall: BR, coping: 0xe6e3da, parapet: 0.4 }, (S, l, i, p) => {
    const L = l / 2; sheet(S, -L, L, -1, H, BR, B); S.box(0.1, H - 0.15, 0, 0.3, 0.34, l + 0.2, 0xe6e3da, CUT, 'k');
    if (i !== 1) { for (const y of [1.4, 5]) for (const z of parts(-L + 1, L - 1, Math.round(l / 4))) strip(S, z, y, 1.9, 1.3, 2, { frame: 0xe6e3da, seed: y + z }); return; }
    const n = 4, a = L - 0.5, w = 5.1; sheet(S, a - w * n, a, -0.3, 4.3, CON, CUT, 0.02);
    for (let j = 0; j < n; j++) { const z = a - w * (j + 0.5); sheet(S, z - 2.1, z + 2.1, 0, 4, RED, M.GLOSS, 0.06); for (let r = 1; r < 5; r++) sheet(S, z - 2.1, z + 2.1, r * 0.8 - 0.02, r * 0.8 + 0.02, 0x8d201d, 0, 0.08); for (const u of [-1.4, -0.47, 0.47, 1.4]) sheet(S, z + u - 0.36, z + u + 0.36, 1.78, 2.3, 0x2f3b42, M.WINDOW, 0.085); }
    for (let j = 0; j <= n; j++) S.box(0.22, 2, a - w * j, 0.5, 4.6, 0.75, CON, CUT, 'kb');
    S.box(0.3, 5.15, a - (w * n) / 2, 0.7, 2, w * n + 0.9, RED, M.GLOSS, 'k'); for (const z of parts(a - w * n, a, 8)) strip(S, z, 6.5, 2.2, 1.1, 2, { frame: 0xeceae3, seed: z });
    p.board(9, 0.8, (c, W, h) => { c.clearRect(0, 0, W, h); write(c, 'ENGINE CO. 4   TRUCK 10', W / 2, h / 2, W * 0.96, h * 0.72, '#f6f2e8', { weight: 800 }); }, 0.68, 5.2, a - (w * n) / 2, { on: true, cut: true, px: 56 });
    strip(S, -L + 1.6, 0.05, 1.1, 2.3, 1, { frame: 0xc02f2a, lit: 1 });
    for (const j of [0, 1, 3, 4]) { const x = 0.95, z = a - w * j; S.cyl(x, z, -0.1, 0.75, 0.22, 0.34, 8, 0x2a2c2e, M.GLOSS); S.ball(x, 0.95, z, 0.4, 0.32, 0.4, 6, 0x5b8a3f, M.FOLIAGE); S.ball(x, 1.12, z, 0.28, 0.2, 0.28, 5, 0xd2455a, M.FOLIAGE); p.bump(x - 0.3, x + 0.3, z - 0.3, z + 0.3, -0.3, 1); }
  });
}

// ------------------------------------------------------------ Whole Foods ----
/** 1550 North Kingsbury, Mark Cavagnero, 2009, after photos from the air: bands of taupe panels and ribbons of glass that run round a wide curved corner over a white canopy, a white fin
 *  that bends onto the roof, louvres and long panels down Kingsbury Street, a meadow and parked cars on top. */
export function wholefoods(k: Kit) {
  const c = [-250, 1199.8], a = [9.28, -5.9], b = [-5.7, -9.4], n = 8, arc: XZ[] = Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * (Math.PI / 2); return [c[0] + a[0] * Math.cos(t) + b[0] * Math.sin(t), c[1] + a[1] * Math.cos(t) + b[1] * Math.sin(t)]; });
  const ring: XZ[] = [[-294.9, 1215.3], [-249.5, 1288], [-252.8, 1290.2], [-245.7, 1301.9], [-241.8, 1300.1], [-230, 1318.4], [-202.8, 1301.8], [-195.65, 1293.2], [-193.65, 1296.5], [-182.45, 1289.6], ...arc], H = 14, TP = 0xa08c79, TAN = 0xc2ab92, WH = 0xf0f0ec, GL = 0x40575c;
  const ribbon = (S: Shape, u: number, v: number, seed: number) => { sheet(S, u, v, -1, H, TP, CUT); glaze(S, 0.03, 0.2, 3.9, u, v, Math.max(1, Math.round((v - u) / 1.5)), 1, { glass: GL, bar: 0xc6cccb, lit: 0.8, seed, wide: 0.1 }); glaze(S, 0.03, 5, 9, u, v, Math.max(1, Math.round((v - u) / 1.5)), 2, { glass: GL, bar: 0xc6cccb, lit: 0.75, seed: seed + 3, wide: 0.1 }); glaze(S, 0.03, 10.1, 12.5, u, v, Math.max(1, Math.round((v - u) / 1.5)), 1, { glass: GL, bar: 0xc6cccb, lit: 0.6, seed: seed + 5, wide: 0.1 }); for (const [y, h] of [[9.55, 1.1], [13.25, 1.5]]) S.box(0.12, y, (u + v) / 2, 0.3, h, v - u, TP, CUT, 'k'); };
  const { p } = whole(k, { ring, y: 4.6, h: H, wall: TP, coping: 0xd9d6cd, roof: 0xbfbeb8, parapet: 0.8 }, (S, l, i) => {
    const L = l / 2;
    if (i >= 10 && i < 10 + n) { ribbon(S, -L - 0.02, L + 0.02, i); return; }
    if (i === 10 + n) { ribbon(S, L - 12, L, 31); sheet(S, -L, L - 12, -1, H, TAN, CUT); for (let y = 5; y < H - 1; y += 0.5) sheet(S, -L, L - 12, y, y + 0.06, 0xa99378, 0, 0.02); glaze(S, 0.04, 0.2, 3.9, -L + 8, L - 12, 12, 1, { glass: GL, bar: 0xc6cccb, lit: 0.8, seed: 8, wide: 0.1 }); S.box(0.1, 9.55, L - 19, 0.3, 1.1, 14, TP, CUT, 'k'); return; }
    if (i === 9) { // Kingsbury Street, from the corner on the right to the south
      const r = -L; ribbon(S, r, r + 21, 17); sheet(S, r + 21, L, -1, H, TAN, CUT); for (let y = 8.2; y < H - 0.3; y += 0.45) sheet(S, r + 25, L, y, y + 0.05, 0xa99378, 0, 0.02);
      for (let j = 0; j < 9; j++) S.box(0.2, 5.4 + j * 0.44, r + 16, 0.22, 0.16, 9, 0xd2bfa8, 0, 'k'); for (let j = 0; j < 9; j++) S.box(0.2, 9 + j * 0.44, r + 32, 0.22, 0.16, 13, 0xd2bfa8, 0, 'k');
      S.box(0.35, 9.2, r + 23.2, 0.9, 13.4, 4.4, WH, M.GLOSS); S.quad([0.8, 15.9, r + 25.4], [0.8, 15.9, r + 21], [0.2, 17, r + 21], [0.2, 17, r + 25.4], WH, M.GLOSS, true); sheet(S, r + 22, r + 24.4, 10.6, 13.4, 0x2f7a4c, 0, 0.82);
      const m = Math.floor((l - 28) / 7.4); for (let j = 0; j < m; j++) { const z = r + 30 + j * 7.4; glaze(S, 0.04, 5.2, 7.6, z - 3, z + 3, 5, 1, { glass: GL, bar: 0x8f9290, lit: 0.4, seed: j, wide: 0.08 }); if (j % 4 === 3) sheet(S, z - 3, z + 3, 0, 4, 0x33383a, 0, 0.03); else shopfront(S, z - 2.9, z + 2.9, 0.3, 3.9, j); S.box(0.15, 2.1, z + 3.7, 0.4, 6.2, 0.7, TAN, CUT, 'k'); } S.box(0.12, 4.6, r + 21 + (l - 21) / 2, 0.3, 0.7, l - 21, TP, CUT, 'k'); return;
    }
    sheet(S, -L, L, -1, H, i % 2 ? TAN : TP, CUT); if (l > 12) for (const z of parts(-L, L, Math.round(l / 12))) { sheet(S, z - 0.04, z + 0.04, 0, H, 0x8c7a66, 0, 0.02); glaze(S, 0.04, 9.6, 11, z - 4, z + 4, 6, 1, { glass: GL, bar: 0x8f9290, seed: z, wide: 0.08 }); }
  });
  // The canopy over the doors, round the corner and along the parking lot, with a rim of taupe.
  const S = p.draw, W = (q: number[], y: number) => { const [u, , v] = p.local(q[0], 0, q[1]); return [u, y, v]; }, out = (q: XZ, d: number, e: XZ): XZ => [q[0] + e[0] * d, q[1] + e[1] * d], line: [XZ, XZ][] = [[[-234.5, 1204.1], [0.854, -0.52]], ...arc.map((q): [XZ, XZ] => [q, [(q[0] - c[0]) / 11, (q[1] - c[1]) / 11]]), [[-292, 1213.5], [-0.537, -0.844]]];
  for (let i = 0; i + 1 < line.length; i++) { const [q, e] = line[i], [r, f] = line[i + 1], d0 = i ? 3.4 : 1.6, d1 = 3.4; S.quad(W(out(q, d0, e), 4.75), W(q, 4.75), W(r, 4.75), W(out(r, d1, f), 4.75), WH, CUT, true); S.quad(W(out(q, d0, e), 4.15), W(out(r, d1, f), 4.15), W(out(r, d1, f), 4.8), W(out(q, d0, e), 4.8), TP, CUT, true); S.quad(W(q, 4.2), W(out(q, d0, e), 4.2), W(out(r, d1, f), 4.2), W(r, 4.2), 0xd9d6cd, CUT, true); const [u0, , v0] = p.local(...at3(q)), [u1, , v1] = p.local(...at3(r)), [u2, , v2] = p.local(...at3(out(r, d1, f))), [u3, , v3] = p.local(...at3(out(q, d0, e))); p.block([[u0, v0], [u1, v1], [u2, v2], [u3, v3]], 4.15, 4.8); }
  // Green letters on the ribbon of glass, one by one round the curve.
  const name = 'WHOLE FOODS'; [...name].forEach((ch, i) => { if (ch === ' ') return; const t = 0.08 + (i / (name.length - 1)) * 0.84, s = t * n, j = Math.min(n - 1, Math.floor(s)), q = arc[j], r = arc[j + 1], x = q[0] + (r[0] - q[0]) * (s - j), z = q[1] + (r[1] - q[1]) * (s - j), e = [(x - c[0]) / Math.hypot(x - c[0], z - c[1]), (z - c[1]) / Math.hypot(x - c[0], z - c[1])], [u, , v] = p.local(x + e[0] * 0.35, 0, z + e[1] * 0.35); p.board(1.45, 1.7, (g, w, h) => { g.clearRect(0, 0, w, h); write(g, ch, w / 2, h / 2, w * 0.94, h * 0.94, '#1f7a48', { weight: 800 }); }, u, 7.1, v, { a: Math.atan2(-e[1], e[0]) - p.a, cut: true, px: 56, key: `wf${ch}` }); });
  // On the roof: the meadow over the corner, a stair, rows of parked cars.
  { const g: XZ[] = [out(arc[0], -1.2, line[1][1]), ...arc.map((q, i) => out(q, -1.2, line[i + 1][1])).slice(1), [-283, 1209.8], [-270.5, 1229.8], [-228, 1215]]; const r = g.map((q) => { const [u, , v] = p.local(q[0], 0, q[1]); return [u, v] as XZ; }); flat(S, r, H - 0.6, 0x8f9150, M.MOWN); }
  for (let i = 0; i < 12; i++) { const x = -262 + (i % 6) * 5.2 + (i > 5 ? 13 : 0), z = 1246 + (i % 6) * 8.6 - (i > 5 ? 8 : 0), [u, , v] = p.local(x, 0, z); if (rnd(i) > 0.85) continue; p.frame(u, H - 0.7, v, 0.55); const col = [0xb9bcbf, 0x2f3a4a, 0x8c2f2c, 0xe6e6e2, 0x55595c][i % 5]; S.box(0, 0.62, 0, 4.4, 0.7, 1.8, col, M.GLOSS); S.box(-0.2, 1.2, 0, 2.3, 0.55, 1.55, 0x23292d, M.GLOSS); p.bump(-2.2, 2.2, -0.9, 0.9, 0, 1.4); } p.frame();
}
const at3 = (q: XZ): [number, number, number] => [q[0], 0, q[1]];

/** The sign of the iO Theater on Kingsbury Street: a round board on an arm over the door, a canvas roof below. */
export function io(k: Kit) {
  const p = k.wall(-171.75, 1260.15, -148.04, 1297.79), S = p.draw; S.beam([0, 5.6, -6], [1.6, 5.6, -6], 0.12, 0x23262a); S.box(1, 4.7, -6, 1.7, 1.7, 0.22, 0x23262a, M.GLOSS); for (const s of [1, -1]) p.board(1.6, 1.6, (c, W, h) => { c.fillStyle = '#f2efe6'; c.fillRect(0, 0, W, h); c.fillStyle = '#23262a'; c.beginPath(); c.arc(W / 2, h / 2, W * 0.46, 0, 7); c.fill(); write(c, 'iO', W / 2, h * 0.44, W * 0.6, h * 0.4, '#f2efe6', { weight: 800 }); write(c, 'THEATER', W / 2, h * 0.74, W * 0.6, h * 0.12, '#f2efe6', { weight: 700 }); }, 1, 4.7, -6 + s * 0.125, { a: (-s * Math.PI) / 2, key: 'io' });
  const T = p.thin; T.quad([0.05, 3.9, -4.2], [1.5, 3.1, -4.2], [1.5, 3.1, -7.8], [0.05, 3.9, -7.8], 0x2f5f9e, M.FABRIC); T.quad([1.5, 2.8, -4.2], [1.5, 2.8, -7.8], [1.5, 3.1, -7.8], [1.5, 3.1, -4.2], 0xe8e6de, M.FABRIC); strip(S, -6, 0.05, 1.9, 2.5, 2, { frame: 0x23262a, lit: 1, x: 0.03 });
}

/** Weeds Tavern, 1555 North Dayton, 1891, after a photo: a low corner house of red-painted brick, the door across the corner under a blind arch, boards of grey wood beside it, old common
 *  brick with the painted name down Dayton Street. The picture on the door is one of our own. */
export function weeds(k: Kit) {
  const ring: XZ[] = [[53.34, 1090.2], [53.46, 1113.6], [56, 1116.4], [61.2, 1116.2], [60.6, 1095], [55.8, 1090.2]], RED = 0x9c4a3e, H = 5.5, ST = 0xd3c8b4, OX = 0x7a2f2c;
  const boards = (S: Shape, a: number, b: number) => { sheet(S, a, b, -0.4, 1.35, RED, B); S.box(0.06, 1.38, (a + b) / 2, 0.18, 0.14, b - a, ST, CUT, 'k'); for (let j = 0; j < 9; j++) S.quad([0.13, 1.46 + j * 0.27, b], [0.13, 1.46 + j * 0.27, a], [0.04, 1.73 + j * 0.27, a], [0.04, 1.73 + j * 0.27, b], j % 2 ? 0x7d675a : 0x6d584d, M.BOARDS); S.box(0.08, 4.0, (a + b) / 2, 0.24, 0.2, b - a, ST, CUT, 'k'); };
  whole(k, { ring, y: 4.95, h: H, wall: RED, coping: ST, roof: 0x6d6a66, parapet: 0.5 }, (S, l, i, p) => {
    const L = l / 2;
    if (i === 0) { sheet(S, -L, L, -1, H, 0xa89478, B); sheet(S, -L, -L + 2.3, -1, H, RED, B, 0.03); boards(S, -L + 0.15, -L + 2.3); strip(S, -L + 1.3, 1.9, 0.9, 0.8, 1, { frame: 0x35302b, x: 0.15 }); for (const z of [-L + 6.6, -L + 9.4, -L + 14]) { strip(S, z, 1.6, 0.9, 1.9, 1, { frame: 0x2b2a28, lit: 0.6 }); S.box(0.05, 3.65, z, 0.12, 0.24, 1.2, 0x8f7c62, B, 'k'); }
      p.board(2.4, 1.5, (c, W, h) => { c.fillStyle = '#b9cfc6'; c.fillRect(0, 0, W, h); for (let j = 0; j < 40; j++) { c.fillStyle = j % 2 ? '#a3bdb4' : '#cfdcd2'; c.fillRect(rnd(j) * W, rnd(j + 50) * h, W * 0.08, h * 0.05); } write(c, 'WEEDS', W / 2, h * 0.52, W * 0.86, h * 0.56, '#1d2322', { weight: 900 }); }, 0.06, 2.6, -L + 4, { on: true }); return; }
    if (i === 1) {
      sheet(S, -L, L, -1, H + 0.35, RED, B, 0.02); S.box(0.06, H + 0.38, 0, 0.3, 0.14, l + 0.2, ST, CUT); S.box(0.1, 3.95, 0, 0.3, 0.24, l + 0.1, ST, CUT, 'k');
      const N = 10; for (let j = 0; j < N; j++) { const a = (Math.PI * j) / N, b = (Math.PI * (j + 1)) / N, P = (t: number, r: number) => [0.1, 4.12 + Math.sin(t) * r * 0.92, Math.cos(t) * r]; S.quad(P(a, 0.95), P(a, 1.35), P(b, 1.35), P(b, 0.95), OX, B); S.tri([0.05, 4.12, 0], [0.05, 4.12 + Math.sin(a) * 0.87, Math.cos(a) * 0.95], [0.05, 4.12 + Math.sin(b) * 0.87, Math.cos(b) * 0.95], 0x8a3d35, B); }
      sheet(S, -L + 0.3, L - 0.3, 0.2, 3.85, 0x3b1e1c, M.BOARDS, 0.05); for (const s of [1, -1]) { S.box(0.2, 2, s * (L - 0.25), 0.5, 3.8, 0.5, OX, B, 'kb'); S.box(0.24, 0.5, s * (L - 0.25), 0.62, 1.1, 0.62, ST, M.STONE, 'kb'); S.box(0.24, 2.75, s * (L - 0.25), 0.62, 0.28, 0.62, ST, CUT); }
      S.box(0.3, 3.5, 0, 0.12, 0.62, l - 1, OX); for (const z of parts(-L + 0.55, L - 0.55, 9)) S.tri([0.37, 3.2, z + 0.15], [0.37, 3.02, z], [0.37, 3.2, z - 0.15], OX); p.board(2.4, 0.46, (c, W, h) => { c.fillStyle = '#7a2f2c'; c.fillRect(0, 0, W, h); write(c, 'WEEDS TAVERN', W / 2, h / 2, W * 0.96, h * 0.8, '#17110f', { weight: 900 }); }, 0.375, 3.54, 0, { on: true });
      p.board(1.7, 2.35, (c, W, h) => { c.fillStyle = '#23315f'; c.fillRect(0, 0, W, h); const C = ['#2d7f9a', '#5b3f8c', '#d9823a', '#e8c65a', '#3f8f6b', '#b9447a']; for (let j = 0; j < 46; j++) { c.globalAlpha = 0.8; c.strokeStyle = C[j % 6]; c.lineWidth = W * (0.02 + rnd(j) * 0.05); c.beginPath(); c.arc(rnd(j + 9) * W, h * (0.2 + rnd(j + 31) * 0.75), W * (0.05 + rnd(j + 77) * 0.16), rnd(j) * 6, rnd(j) * 6 + 3.6); c.stroke(); } c.globalAlpha = 1; c.fillStyle = '#e8d9a8'; c.beginPath(); c.arc(W / 2, h * 0.17, W * 0.16, 0, 7); c.fill(); c.fillStyle = '#2b2622'; c.fillRect(W / 2 - 1.5, 0, 3, h); c.fillRect(0, 0, W, 3); }, 0.09, 1.62, 0, { on: true, key: 'wdoor' });
      S.box(0.55, 0.2, 0, 1.1, 0.42, l - 0.3, 0xb9b3a5, CUT, 'kb'); S.box(0.95, 0.06, 0, 1.4, 0.24, l, 0xc6c0b2, CUT, 'kb'); p.bump(0, 1.1, -L + 0.15, L - 0.15, -0.4, 0.41); return;
    }
    if (i === 2) { sheet(S, -L, L, -1, H, RED, B); boards(S, -L + 0.2, L); for (const z of [-0.8, 1]) { strip(S, z, 1.95, 1, 0.8, 1, { frame: 0x35302b, lit: 1, x: 0.15 }); for (let j = 0; j < 5; j++) S.box(0.24, 1.85, z - 0.4 + j * 0.2, 0.03, 0.3, 0.03, 0x7a4a36); } return; }
    sheet(S, -L, L, -1, H, 0xa89478, B); if (l > 10) for (const z of parts(-L + 2, L - 2, 4)) strip(S, z, 1.5, 0.9, 1.7, 1, { frame: 0x2b2a28 });
  });
}

/** The water tank over the paint works on Kingsbury Street, after a photo: a black drum with the name on it, a pointed lid, four legs of steel. */
export function tank(k: Kit) {
  const p = k.at(-131.6, 1399.6), S = p.draw, BL = 0x25272a, y0 = 12.6, y1 = 26.5; for (const [a, b] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) { S.beam([a * 2.9, y0, b * 2.9], [a * 2.1, y1, b * 2.1], 0.26, BL); S.beam([a * 2.9, y0 + 0.4, b * 2.9], [-b * 2.5, 19.4, a * 2.5], 0.09, BL); S.beam([-b * 2.9, y0 + 0.4, a * 2.9], [a * 2.5, 19.4, b * 2.5], 0.09, BL); S.beam([a * 2.5, 19.5, b * 2.5], [-b * 2.5, 19.5, a * 2.5], 0.14, BL); }
  S.cyl(0, 0, y0, y1, 0.35, 0.35, 8, BL, 0, false); S.cyl(0, 0, y1, y1 + 0.35, 3.7, 3.7, 16, 0x33363a); S.cyl(0, 0, y1 + 0.35, 33.4, 3.1, 3.1, 16, BL, M.GLOSS, false); S.cyl(0, 0, 33.3, 35.4, 3.45, 0.05, 16, 0x33363a, 0, false); p.post(0, 0, 3.1, y1, 35);
  for (let i = 0; i < 4; i++) p.board(4.4, 3.6, (c, W, h) => { c.clearRect(0, 0, W, h); write(c, 'CARBIT', W / 2, h * 0.3, W * 0.96, h * 0.36, '#e6c257', { weight: 800 }); write(c, 'PAINT', W / 2, h * 0.72, W * 0.8, h * 0.36, '#e6c257', { weight: 800 }); }, Math.cos(i * 1.571 + 0.6) * 3.2, 30.2, -Math.sin(i * 1.571 + 0.6) * 3.2, { a: i * 1.571 + 0.6, cut: true, px: 48, key: 'carb' });
}
/** The green point of the stair tower on Margaret Manor, which one sees from the trains. */
export function manor(k: Kit) { const p = k.at(1061, 1927.5), S = p.draw; S.box(0, 20.6, 0, 6.4, 5.4, 6.4, 0x6e4a3c, B, 'b'); S.box(0, 23.4, 0, 7, 0.3, 7, 0xcfc3a8, CUT); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; p.frame(0, 0, 0, a); S.tri([3.6, 23.5, 3.6], [3.6, 23.5, -3.6], [0, 28.2, 0], 0x4c5257, M.SHINGLE); for (const z of [-1.4, 1.4]) sheet(S, z - 0.5, z + 0.5, 20.4, 22.6, 0x2b343b, M.GLASS, 3.23); } p.frame(); S.cyl(0, 0, 27.2, 29.2, 0.8, 0.05, 8, 0x6fa58f, M.GLOSS); p.block([[-3.2, -3.2], [3.2, -3.2], [3.2, 3.2], [-3.2, 3.2]], 18, 23.5); }
