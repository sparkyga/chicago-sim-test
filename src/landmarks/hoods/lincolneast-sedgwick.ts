import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { front, type W as Win } from './goldcoast-kit';
import { B, CUT, behind, hedge, iron, says, shop, shrubs } from './lincolneast-kit';

/** The row at 2121 to 2129 North Sedgwick, the white flatiron at Lincoln and Dickens and the shops with the winged head on Clark Street, after photographs of 2025. */
const DARK = 0x24272a, BLACK = 0x26282b, CREAM = 0xe2d3ae, WHITE = 0xeeece4;

/** 2121 to 2129 N Sedgwick, about 1880: one design in four colours of brick, broad bands and hoods of cream stone with a rose in each, a black cornice in deep brackets, a long flight of steps to double doors. */
export function sedgwickRow(k: Kit) {
  for (const [i, [a, b, br, door]] of ([[[936.21, -96.06], [936.47, -90.61], 0x9c5a4c, 0x22304a], [[935.95, -102.1], [936.21, -96.06], 0xb97a4e, 0x3a2822], [[935.6, -108.4], [935.95, -102.1], 0xa9634a, 0x26282b], [[935.3, -117.5], [935.65, -109.5], 0xb06a4c, 0x4a2f24]] as [XZ, XZ, number, number][]).entries()) {
    const Y = 9.4, f = front(k, [a, b], Y, [[1.9, CREAM, CUT], [Y, br, B]]), q = f.panels[0], L = q.l, o: Win = { arch: 'seg', ring: 0.22, trim: CREAM, frame: DARK, key: true, rows: [0.5] }, D = L - 1.15; for (const u of [0.85, L - 3.2]) q.win(u, 2.5, 0.95, 2.4, { ...o, on: i === 1 }).win(u, 6.1, 0.95, 2.1, { ...o, on: i === 2 && u < 1 }).win(u, 0.5, 0.9, 0.9, { rows: [], cols: 2, sill: false }); q.door(D, 1.9, 1.35, 2.9, door, { leaves: 2, head: 0.45, trim: CREAM }); q.win(D, 6.1, 0.95, 2.1, o);
    for (const y of [2.05, 4.55, 5.75, 7.9]) f.course(y, y + 0.2, 0.05, CREAM); for (const u of [0.85, L - 3.2, D]) for (const y of [5.25, 8.4]) q.box(u, y, 0.3, 0.3, 0.14, 0xd3c296); q.box(L - 2.25, 2.1, 0.22, 6.4, 0.08, br, B); f.cornice(8.5, 1.0, 0.65, BLACK, 0.55); for (const u of [0.12, L - 0.12]) q.box(u, 8.0, 0.24, 1.2, 0.5, BLACK, 0); q.stoop(D, 1.7, 1.9, { color: 0xbfb8a6, x: 0.7 }); f.done();
    const [x, z] = b; shrubs(k, [x - 1.3, z - 3.0], [x - 1.4, z - L + 0.6], 3, 0.5, [0x7f9a45, 0x5b8745, 0x9fb53a]);
  }
  iron(k, [[932.0, -117.6], [932.9, -90.4]], [[932.85, -91.8], [932.7, -97.3], [932.5, -103.3], [932.3, -110.7]], 1.15); hedge(k, [933.0, -115.6], [933.1, -112.0], 0.7, 0.5); k.cast = 1;
}
/** The flatiron at Lincoln and Dickens, 2075 N Lincoln: white glazed tiles between black lines, small bay windows of black metal, striped awnings, a stepped black crest on the nose. */
export function flatiron(k: Kit) {
  const Y = 7.6, f = front(k, [[779.6, -3.4], [751.2, -2.7], [750.3, 0.1], [761.2, 10.9]], Y, [[0.5, 0x3a3c3e, CUT], [Y, WHITE, 0]]), [q, n, e] = f.panels; for (const y of [1.2, 1.9, 2.6, 3.3, 4.0, 4.7, 5.4, 6.1, 6.8]) f.course(y, y + 0.03, 0.012, 0x4a4c4e);
  const bay = (P: typeof q, u: number, w: number) => P.oriel(u - w / 2, u + w / 2, 4.5, 6.5, 0.45, BLACK, 0, (t, i) => t.win(t.l / 2, 4.75, t.l * (i === 1 ? 0.82 : 0.5), 1.45, { cols: i === 1 && w > 1.8 ? 2 : 1, rows: [], frame: BLACK, sill: false, on: i === 1 && Math.round(u) % 3 === 0 }), { foot: 0.2, slant: 0.35, capColor: BLACK }); for (const u of [4, 8, 12, 16, 20.5, 25]) bay(q, u, u > 20 ? 2.3 : 1.5); for (const u of [3.6, 8, 12.4]) bay(e, u, 1.8); n.win(n.l / 2, 4.7, 1.7, 1.7, { cols: 3, rows: [], frame: BLACK, sill: false, on: true }); n.win(n.l / 2, 0.1, 1.9, 2.5, { door: BLACK, leaves: 2, sill: false });
  for (let u = 2; u < q.l - 3; u += 4) q.win(u + 1.5, 0.7, 3.1, 2.1, { cols: 3, rows: [], frame: BLACK, sill: false, on: Math.round(u) % 8 === 2 }), behind(q, u + 1.5, 0.7, 3.1, 2.1, 'cafe', u % 3); for (const u of [3.4, 8.2, 12.6]) e.win(u, 0.7, 3.2, 2.1, { cols: 3, rows: [], frame: BLACK, sill: false }), behind(e, u, 0.7, 3.2, 2.1, 'cafe', Math.round(u) % 3); says(q, 4.6, 3.86, 3.4, 0.5, 'BISTRO', BLACK, '#efeadf', 0.05); says(e, 8, 3.86, 3.4, 0.5, 'BISTRO', BLACK, '#efeadf', 0.05);
  // Awnings striped black and white.
  for (const [P, a, b, d] of [[q, 1.6, q.l - 0.9, 2.2], [n, 0.2, n.l - 0.2, 1.1], [e, 1.2, e.l - 1.0, 1.4]] as const) { const m = Math.max(4, Math.round((b - a) / 0.55)), S = P.go(); for (let i = 0; i < m; i++) { const z0 = P.l / 2 - a - ((b - a) * i) / m, z1 = P.l / 2 - a - ((b - a) * (i + 1)) / m, c = i % 2 ? WHITE : BLACK; S.quad([d, 2.75, z0], [d, 2.75, z1], [0.03, 3.5, z1], [0.03, 3.5, z0], c, 0, true); S.quad([d, 2.5, z0], [d, 2.5, z1], [d, 2.75, z1], [d, 2.75, z0], c, 0, true); } }
  n.box(n.l / 2, Y, n.l + 0.4, 0.55, 0.5, WHITE, 0, -0.3); n.box(n.l / 2, Y + 0.55, n.l + 0.6, 0.18, 0.6, BLACK, 0, -0.35); n.box(n.l / 2, Y + 0.73, 1.6, 0.3, 0.4, BLACK, 0, -0.2); n.box(n.l / 2, 6.75, 0.55, 0.5, 0.06, 0xb9b7ae, CUT); f.course(Y - 0.18, Y + 0.06, 0.1, BLACK); f.done();
}
/** 2335-2337 N Clark, 1920s: one floor of white tiles under a flat gable, a woman's head between spread wings in the middle of it, a grey board with lamps over the shops. */
export function wings(k: Kit) {
  const a: XZ = [836.9, -542.2], b: XZ = [845.9, -523.63], Y = 4.6, f = front(k, [a, b], Y, [[Y, WHITE, CUT]]), q = f.panels[0], L = q.l, m = L / 2; shop(f, 0.5, m - 0.3, 3.9, { n: 4, doors: [2], frame: 0x3f4346, sign: 1.0, board: 0x6b7074, in: 'salon', say: 'LASHES' }); shop(f, m + 0.3, L - 0.5, 3.9, { n: 4, doors: [1], frame: 0x3f4346, sign: 1.0, board: 0x6b7074, in: 'salon', say: 'BEAUTY SPA' }); for (let i = 0; i < 9; i++) { const S = q.go(1.6 + i * 2.18); S.beam([0.05, 4.2, 0], [0.7, 4.15, 0], 0.05, DARK); S.cyl(0.72, 0, 3.85, 4.12, 0.18, 0.06, 7, DARK); } f.p.frame(); f.course(4.4, 4.65, 0.12, WHITE); f.done();
  q.gable(0, L, Y, Y + 1.5, WHITE, CUT, { trim: 0xd9d6cb, roof: 0xb9b5aa, back: 5, over: 0.18 }); const S = q.go(m, 0.05), st = 0xd3cdbb; for (const s of [1, -1]) for (let j = 0; j < 7; j++) { const t = 0.12 + j * 0.13, l = 2.6 - j * 0.22; S.quad([0.02 + j * 0.012, 4.85 + t * 0.2, s * 0.3], [0.02 + j * 0.012, 4.78 + j * 0.13, s * l], [0.02 + j * 0.012, 4.88 + j * 0.13, s * (l + 0.12)], [0.02 + j * 0.012, 5.0 + t * 0.6, s * 0.3], j % 2 ? st : 0xe2dccb, CUT, true); }
  S.ball(0.12, 5.45, 0, 0.2, 0.3, 0.22, 8, st, CUT); S.box(0.1, 5.05, 0, 0.18, 0.3, 0.34, st, CUT); S.ball(0.08, 5.55, 0, 0.17, 0.27, 0.3, 7, 0xc2bba6, CUT); S.cyl(0.05, 0, 5.8, 6.4, 0.1, 0.08, 6, st, CUT); S.ball(0.05, 6.5, 0, 0.15, 0.15, 0.15, 6, st, CUT); f.p.frame();
}
