import type { Game } from '../../game/game';
import { M } from '../../game/art';
import { C } from '../../world/classes';
import { box, clear, SERIF, warm, write, type Kit, type Place } from '../exteriors/kit';
import { roofed, square, type XZ } from '../exteriors/roofs';
import { shrub } from '../exteriors/townhouses';
import { repave } from '../ground';
import { B, body, course, CUT, face, light } from './depaul-parts';
import * as P from './parts';

/** Grounds around DePaul: the signs of the campus, the middle of its quad, Jonquil Park with the Eagle Columns, Trebes Park, the dog park called Wiggly Field, and St. George. */
const LIMB = 0xd2c9b4, BRONZE = 0x5e4330, G = M.GLOSS;

/** Board with the name of the university between two brick posts, as at the corners of the campus. Reads along +x. */
function campusSign(p: Place) {
  const D = p.draw, y = p.under(0, 0); for (const s of [1, -1]) { D.box(0, y + 1.0, s * 2.35, 0.72, 2.2, 0.72, 0x7f5143, B, 'b'); D.box(0, y + 2.16, s * 2.35, 0.9, 0.16, 0.9, LIMB, CUT); D.box(0, y + 0.1, s * 2.35, 0.84, 0.5, 0.84, LIMB, CUT, 'b'); p.block([[-0.4, s * 2.35 - 0.4], [0.4, s * 2.35 - 0.4], [0.4, s * 2.35 + 0.4], [-0.4, s * 2.35 + 0.4]], y - 0.2, y + 2.2); }
  D.box(0, y + 1.72, 0, 0.12, 0.7, 4.0, 0x1b1e22); for (const s of [1, -1]) p.board(3.9, 0.62, (c, w, h) => { box(c, 0, 0, w, h, '#1b1e22'); write(c, 'DEPAUL UNIVERSITY', w / 2, h / 2, w * 0.88, h * 0.56, '#e9e6dc', { font: SERIF, weight: 700 }); }, s * 0.08, y + 1.72, 0, { a: s > 0 ? 0 : Math.PI, key: 'dpu', px: 80 });
  D.box(0, y + 0.3, 0, 0.36, 0.7, 4.0, 0x7f5143, B, 'b'); D.box(0, y + 0.68, 0, 0.5, 0.12, 4.1, LIMB, CUT); p.block([[-0.2, -2], [0.2, -2], [0.2, 2], [-0.2, 2]], y - 0.2, y + 2.05);
}
export function signs(k: Kit) { k.cast = 0; for (const [x, z, a] of [[-382.4, -406, -2.36], [-378.4, -207.9, -2.36], [-584, -401.8, -2.36], [-497, -582.4, Math.PI / 2]] as const) campusSign(k.at(x, z, a)); }

/** The way in from Fullerton. The map has an open gatehouse here and no photo shows it: brick posts under a hipped roof, like the shelter beside the academic center. */
export function gate(k: Kit) {
  const p = k.at(-532.75, -572.5, 0.02), S = p.draw, br = 0x7f5143; p.floor(-4.5, -4.3, 4.5, 4.3, 0.04, 0xcfc6b2, CUT, 0.3); for (const a of [-3.6, 3.6]) for (const b of [-3.4, 0, 3.4]) { p.box(a, 1.6, b, 0.8, 3.4, 0.8, br, B, 'b'); S.box(a, 0.2, b, 0.94, 0.6, 0.94, LIMB, CUT, 'b'); }
  for (const s of [1, -1]) { S.box(0, 3.5, s * 3.5, 8.4, 0.6, 0.9, LIMB, CUT); S.box(s * 3.65, 3.5, 0, 0.9, 0.6, 7.8, LIMB, CUT); p.board(5, 0.4, (c, w, h) => { box(c, 0, 0, w, h, '#d2c9b4'); write(c, 'DEPAUL UNIVERSITY', w / 2, h / 2, w * 0.9, h * 0.72, '#4a453c', { font: SERIF, weight: 700 }); }, 0, 3.5, s * 3.97, { a: (-s * Math.PI) / 2, key: 'gate', px: 80 }); }
  roofed(p, [-2.2, 0], [2.2, 0], 4.8, 3.8, 6.3, 0x6d7478, M.CORRUGATED, { hipA: 2.1, hipB: 2.1, over: 0.2 }); S.quad([-4, 3.78, -3.9], [4, 3.78, -3.9], [4, 3.78, 3.9], [-4, 3.78, 3.9], 0x8a8478); S.box(0, 3.7, 0, 0.5, 0.16, 0.5, 0xffe2a6, M.LAMP);
}

/** The middle of the quad: a round place of concrete where the walks meet, four curved hedges and benches along it. */
export function quad(k: Kit) {
  const p = k.at(-531.2, -508), S = p.draw, R = 7.2, N = 28, g = (x: number, z: number, h = 0.04) => [x, p.under(x, z) + h, z]; k.cast = 60;
  for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, b = ((i + 1) / N) * Math.PI * 2; for (const [r0, r1] of [[2.4, 4.8]]) S.quad(g(Math.cos(b) * r0, Math.sin(b) * r0), g(Math.cos(a) * r0, Math.sin(a) * r0), g(Math.cos(a) * r1, Math.sin(a) * r1), g(Math.cos(b) * r1, Math.sin(b) * r1), 0xc0b6a2, CUT, true); }
  // The walks leave at these bearings; the hedges stand in the wide gaps between them.
  const ways = [[-499.3, -533.7], [-498.3, -495.4], [-555.4, -487.1], [-556.1, -523.4], [-530.7, -487.5], [-531.9, -535]].map(([x, z]) => (Math.atan2(z + 508, x + 531.2) + Math.PI * 2) % (Math.PI * 2)).sort((a, b) => a - b), gaps = ways.map((a, i) => [a, i + 1 < ways.length ? ways[i + 1] : ways[0] + Math.PI * 2]).sort((a, b) => b[1] - b[0] - (a[1] - a[0])).slice(0, 4);
  for (const [a, b] of gaps) { const u = a + 0.32, v = b - 0.32, n = Math.max(3, Math.round((v - u) * 5)), red = warm() ? 0x6f4038 : 0x5f4a3a; for (let i = 0; i < n; i++) { const t = u + ((v - u) * (i + 0.5)) / n, x = Math.cos(t) * (R + 1.1), z = Math.sin(t) * (R + 1.1); S.ball(x, p.under(x, z) + 0.38, z, 0.95, 0.62, 0.95, 7, i % 2 ? red : 0x5b5a38, M.FOLIAGE); } for (let i = 0; i < 4; i++) { const t0 = u + ((v - u) * i) / 4, t1 = u + ((v - u) * (i + 1)) / 4, Pt = (t: number, r: number): XZ => [Math.cos(t) * r, Math.sin(t) * r]; p.block([Pt(t0, R + 0.4), Pt(t1, R + 0.4), Pt(t1, R + 1.8), Pt(t0, R + 1.8)], -0.4, 0.85); } if (v - u > 0.75) { const t = (u + v) / 2, q = k.at(-531.2 + Math.cos(t) * (R - 0.6), -508 + Math.sin(t) * (R - 0.6), Math.PI - t); P.bench(q); p.frame(); } }
}

/** Eagle Columns at the corner of Lincoln, Sheffield and Wrightwood: three columns of brown bronze on steps of granite, from the smallest to one as high as a house, with wings and
 *  branches breaking out of their tops. A free shape of our own after photos of the real ones. */
export function eagles(k: Kit) {
  const p = k.at(-326, -984, -0.6), D = p.draw, y = p.under(0, 0), dark = 0x4a3426, lite = 0x7a5a40;
  for (const [r, a, b] of [[4.2, -0.3, 0.32], [3.3, 0.3, 0.64], [2.3, 0.6, 0.96]]) { square(D, 0, 0, y + a, y + b, r, r, 0x8b8782, CUT, 0, true); p.block([[-r, -r], [r, -r], [r, r], [-r, r]], y + a, y + b); }
  const col = (x: number, z: number, h: number, w: number, t: number, foot: number) => {
    square(D, x, z, foot, foot + h * 0.52, w, w * 0.72, BRONZE, G, t, true); square(D, x, z, foot, foot + 0.18, w * 1.12, w * 1.1, dark, G, t, true); p.block([[x - w * 0.8, z - w * 0.8], [x + w * 0.8, z - w * 0.8], [x + w * 0.8, z + w * 0.8], [x - w * 0.8, z + w * 0.8]], foot, foot + h * 0.52); p.frame(x, foot, z, t);
    D.box(w * 0.86, h * 0.24, 0, 0.12, h * 0.2, w * 0.9, dark, G); D.box(w * 0.9, h * 0.24, 0, 0.1, h * 0.13, w * 0.5, 0x33251c, 0); // the sunk field in front
    // A bent shaft, a blade beside it, and what flies up at its end.
    const q = h * 0.52, s = w * 0.6; D.tube([[0, q - 0.1, 0], [-s * 0.5, q + h * 0.14, 0.1 * s], [-s * 0.35, q + h * 0.26, 0], [s * 0.35, q + h * 0.36, 0]], [s * 0.95, s * 0.72, s * 0.62, s * 0.5], 5, BRONZE, G); D.quad([s * 0.7, q, s * 0.6], [s * 1.1, q, -s * 0.3], [s * 0.5, q + h * 0.33, 0], [s * 0.45, q + h * 0.33, 0.1], lite, G, true);
    const o = [s * 0.35, q + h * 0.36, 0], wing = (a: number, up: number, l: number) => { const c = Math.cos(a), e = Math.sin(a), A = [o[0], o[1] - s * 0.4, o[2]], T = [o[0] + c * l, o[1] + up, o[2] + e * l], m = [o[0] + c * l * 0.55, o[1] + up * 0.25 - s * 0.2, o[2] + e * l * 0.55], n = [o[0] + c * l * 0.4 - e * s * 0.35, o[1] + up * 0.6, o[2] + e * l * 0.4 + c * s * 0.35]; D.quad(A, m, T, n, a > 2 ? dark : BRONZE, G, true); D.beam(A, T, s * 0.16, dark, G); };
    wing(0.2, h * 0.1, s * 2.2); wing(1.3, h * 0.14, s * 2.0); wing(2.5, h * 0.16, s * 1.7); wing(3.7, h * 0.12, s * 2.1); wing(5.1, h * 0.15, s * 1.9); D.ball(o[0], o[1], o[2], s * 0.55, s * 0.6, s * 0.55, 6, dark, G); D.tube([[o[0], o[1] + s * 0.3, 0], [o[0] + s * 0.5, o[1] + s * 1.0, 0], [o[0] + s * 1.15, o[1] + s * 0.95, 0]], [s * 0.32, s * 0.24, 0.02], 5, BRONZE, G); p.frame();
  };
  col(0, 0, 8.4, 1.15, 0.5, y + 0.9); col(-3.4, 6.2, 5.2, 0.72, 0.9, p.under(-3.4, 6.2) - 0.05); col(3.6, 6.8, 3.4, 0.6, 0.2, p.under(3.6, 6.8) - 0.05);
}

/** Jonquil Park: a playground with water beside it, tables under the trees, the ball field in the corner of Lill and Sheffield. */
export function jonquil(k: Kit) {
  P.playground(k.at(-420.5, -929.8, 0.12), { size: 3, seed: 2, ground: false }); P.sprayPool(k.at(-407, -935.5), { r: 3, seed: 1 }); P.backstop(k.at(-329.6, -916, 2.36), { w: 9 }); for (const [x, z, a] of [[-337.5, -914.5, Math.PI / 2], [-328.4, -925, Math.PI]] as const) P.bench(k.at(x, z, a), { w: 3.4 });
  P.parkSign(k.at(-338, -987.6, Math.PI / 2), { name: 'JONQUIL PARK' }); P.parkSign(k.at(-404.5, -908.6, -Math.PI / 2), { name: 'JONQUIL PARK' }); P.drinkingFountain(k.at(-400.5, -950));
  // The round bed on the plaza and jonquils in it when it is spring; tables with a board of squares.
  const p = k.at(-400.5, -970.3), S = p.draw, y = p.under(0, 0), on = warm(); S.cyl(0, 0, y - 0.1, y + 0.42, 3.3, 3.3, 20, 0xa49c8a, CUT); S.cyl(0, 0, y + 0.42, y + 0.44, 3.0, 3.0, 20, 0x4c3f30, M.ROCK); p.block(Array.from({ length: 8 }, (_, i): XZ => [Math.cos((-i * Math.PI) / 4) * 3.3, Math.sin((-i * Math.PI) / 4) * 3.3]).reverse(), y - 0.2, y + 0.46);
  for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 2.6 * Math.sqrt((i + 0.5) / 22); shrub(S, Math.cos(a) * r, y + 0.4, Math.sin(a) * r, 0.42, 0.42 + (i % 3) * 0.12, 0x5a7a3c, on ? 4 : 0, i % 3 ? 0xf0cf3a : 0xf6eeda, i); }
  for (const [x, z] of [[-405, -957.5], [-412.6, -960.5], [-413.5, -969]]) { const t = k.at(x, z), T = t.draw, h = t.under(0, 0); T.cyl(0, 0, h, h + 0.72, 0.2, 0.14, 8, 0xb9b2a2, CUT); T.box(0, h + 0.76, 0, 0.95, 0.09, 0.95, 0xc9c2b2, CUT); t.board(0.6, 0.6, (c, w) => { for (let i = 0; i < 64; i++) box(c, ((i % 8) * w) / 8, (Math.floor(i / 8) * w) / 8, w / 8 + 1, w / 8 + 1, (i + Math.floor(i / 8)) % 2 ? '#3a3833' : '#e6e0d0'); }, 0, h + 0.815, 0, { lean: Math.PI / 2, key: 'chess', px: 64 }); t.post(0, 0, 0.45, h, h + 0.8); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; T.cyl(Math.cos(a) * 0.95, Math.sin(a) * 0.95, h, h + 0.44, 0.19, 0.21, 8, 0xb9b2a2, CUT); } }
}

/** Trebes Park: grass and flower beds that the neighbors look after, a shelter of open beams over the round bed at the corner, iron fences along the streets. */
export function trebes(k: Kit) {
  const p = k.at(-607.6, -203.5), S = p.draw, y = p.under(0, 0), wood = 0x4c5458, on = warm();
  S.cyl(0, 0, y - 0.1, y + 0.46, 3.9, 3.8, 18, 0x8f8778, M.HEWN); S.cyl(0, 0, y + 0.46, y + 0.48, 3.5, 3.5, 18, 0x4c3f30, M.ROCK); p.block(Array.from({ length: 10 }, (_, i): XZ => [Math.cos((i * Math.PI) / 5) * 3.8, Math.sin((i * Math.PI) / 5) * 3.8]).reverse(), y - 0.2, y + 0.5);
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + 0.39, b = a + Math.PI / 4, c = Math.cos(a) * 1.9, s = Math.sin(a) * 1.9; S.box(c, y + 1.9, s, 0.2, 2.9, 0.2, wood, M.BOARDS, 'b'); S.beam([c * 1.1, y + 3.35, s * 1.1], [Math.cos(b) * 2.1, y + 3.35, Math.sin(b) * 2.1], 0.24, wood); S.beam([c * 1.25, y + 3.4, s * 1.25], [0, y + 4.3, 0], 0.16, wood); for (const e of [0.35, 0.62, 0.85]) S.beam([c * 1.2 * e, y + 4.3 - 0.86 * e, s * 1.2 * e], [Math.cos(b) * 2.28 * e, y + 4.3 - 0.86 * e, Math.sin(b) * 2.28 * e], 0.1, wood); }
  S.box(0, y + 4.35, 0, 0.5, 0.34, 0.5, wood); for (let i = 0; i < 30; i++) { const a = i * 2.4, r = 2.2 + ((i * 7) % 10) * 0.12; shrub(S, Math.cos(a) * r, y + 0.42, Math.sin(a) * r, 0.45, 0.4 + (i % 4) * 0.16, [0x5a7a3c, 0x7d7a3a, 0x4d6a44][i % 3], on ? 4 : 0, [0xc97fb0, 0xe9c24a, 0xa05fb8, 0xf0ece0][i % 4], i); }
  P.parkSign(k.at(-619.5, -198.6, -Math.PI / 2), { name: 'TREBES PARK' });
}
/** The fence of Trebes Park on Webster and Racine, with ways in at both ends and in the middle. */
export function trebesFence(k: Kit) { k.cast = 0; P.ironFence(k, [[-622, -198.4], [-684.6, -197.6], [-685.6, -262]], { h: 1.2, gap: 3, gates: [[-641, -198.1], [-684.6, -197.7], [-685.2, -240]] }); }
export function trebesPlay(k: Kit) { P.playground(k.at(-662.5, -276, 0), { size: 2, seed: 3, ground: false }); }

/** Wiggly Field: asphalt and concrete for dogs, old elms in low boxes of timber, tables, water at the height of a dog. */
const DOG: XZ[] = [[-303.4, -1191.6], [-303, -1147], [-266.4, -1147.6], [-267, -1192]];
export function wiggly(k: Kit) {
  const p = k.at(-285, -1169.5), S = p.draw, tie = 0x6b5746; k.cast = 60; P.ironFence(k, DOG, { h: 1.35, closed: true, gap: 2.2, gates: [[-303.2, -1160], [-303.3, -1184], [-284, -1191.8]] }); p.frame();
  for (const [x, z, a, b] of [[-9, -12, 5.2, 4], [6.5, -9, 6, 3.6], [-7, 6, 6.4, 4.2], [8, 9.5, 4.6, 4.6]]) { const y = p.under(x, z); for (const [u, v, l, w] of [[0, -b / 2, a, 0.26], [0, b / 2, a, 0.26], [-a / 2, 0, 0.26, b], [a / 2, 0, 0.26, b]]) S.box(x + u, y + 0.16, z + v, l, 0.62, w, tie, M.BOARDS, 'b'); S.box(x, y + 0.14, z, a - 0.2, 0.5, b - 0.2, 0x7a6448, M.ROCK, 'b'); p.block([[x - a / 2, z - b / 2], [x + a / 2, z - b / 2], [x + a / 2, z + b / 2], [x - a / 2, z + b / 2]], y - 0.2, y + 0.45); }
  for (const [x, z] of [[-13.2, -2], [0.5, 1.5], [12.5, 0.5]]) { const h = p.under(x, z); S.cyl(x, z, h, h + 0.7, 0.24, 0.2, 8, 0x7a4a3a, CUT); S.cyl(x, z, h + 0.7, h + 0.79, 0.62, 0.62, 12, 0x8a5a48, CUT); p.post(x, z, 0.5, h, h + 0.8); for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.4; S.cyl(x + Math.cos(a) * 1.05, z + Math.sin(a) * 1.05, h, h + 0.44, 0.16, 0.24, 8, 0x7a4a3a, CUT); } }
  { const x = -14.5, z = -8, h = p.under(x, z); S.cyl(x, z, h, h + 0.85, 0.12, 0.1, 8, 0x2f5a48, G); S.cyl(x, z, h + 0.85, h + 0.95, 0.12, 0.26, 10, 0xaeb2b2, G); S.cyl(x + 0.45, z, h, h + 0.16, 0.24, 0.26, 10, 0xaeb2b2, G); } P.parkSign(k.at(-305.6, -1171.5, Math.PI), { name: 'WIGGLY FIELD', lines: ['NOETHLING PARK'] });
}

/** St. George on Sheffield at Schubert, after a photo taken from the dog park: dark brick, a steep hipped roof of slate, a gable toward Schubert with pairs of round windows; the low
 *  hall beside it toward the tracks. What the photo does not show, the front on Sheffield, follows the south side. */
export function george(k: Kit) {
  const br = 0x6f4a3e, tr = 0xc9b99a, y = k.ground(-305, -1225), E = 10.4, Rg = 17.6, main: XZ[] = [[-302.42, -1256.11], [-301.9, -1236.9], [-302.68, -1232.87], [-302.27, -1215.77], [-300.27, -1215.81], [-281.7, -1217.5], [-282.5, -1256.6]], low: XZ[] = [[-282.4, -1256.6], [-281.67, -1214.88], [-275.03, -1215.03], [-275.01, -1213.85], [-268.69, -1214.01], [-269.19, -1234.09], [-269.84, -1256.88]];
  body(k, { ring: low, y, h: 6.4, wall: 0x7a4e40, parapet: 0.4, coping: tr }, (S, l, i) => { face(S, 0, -l / 2, l / 2, -1, 6.4, 0x7a4e40, B); if (l < 5) return; for (const z of l > 12 ? [-l / 4, l / 4] : [0]) light(S, 1.2, z, 1.6, 3.8, { cols: 2, rows: 4, frame: 0x3a3230, trim: tr, seed: i }); });
  const { p } = body(k, { ring: main, y, h: E, wall: br, parapet: 0.2, coping: tr }, (S, l, i) => { face(S, 0, -l / 2, l / 2, -1, E, br, B); face(S, 0.05, -l / 2, l / 2, -1, 0.9, 0x8d8474, M.STONE); course(S, 0.95, l, 0.2, tr, 0.1); course(S, E - 0.2, l, 0.3, tr, 0.24); if (l < 5) return; const n = Math.max(2, Math.round(l / 3.4)); for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n; light(S, 1.7, z, 1.2, 2.2, { arch: true, cols: 2, frame: 0x3a3230, glass: 0x5a5568, trim: tr, ring: 0.24, seed: i }); light(S, 5.4, z, 1.15, 3.6, { arch: true, cols: 2, rows: 4, frame: 0x3a3230, glass: 0x5a5568, trim: tr, ring: 0.24, seed: i }); } });
  const D = p.frame().draw, o = (x: number, z: number): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; }; roofed(p, o(-292.3, -1255), o(-291.9, -1218), 10.2, E, Rg, 0x5a5d60, M.SHINGLE, { hipA: 8, hipB: 8, over: 0.3 });
  // The gable toward Schubert, and one like it over the doors on Sheffield.
  for (const [x, z, a, w] of [[-291.6, -1216.6, -Math.PI / 2, 8.6], [-302.5, -1224.5, Math.PI, 8.4]] as const) { const [u, v] = o(x, z); p.frame(u, 0, v, a); D.box(0.15, E / 2, 0, 0.5, E + 2, w, br, B, 'kb'); D.quad([0.4, E, w / 2], [0.4, E, -w / 2], [0.4, E + 4.8, 0], [0.4, E + 4.8, 0], br, B); for (const s of [1, -1]) { D.beam([0.3, E - 0.1, s * (w / 2 + 0.15)], [0.3, E + 5, 0], 0.42, tr, CUT); D.quad([0.4, E, s * w / 2], [-5, E, s * w / 2], [-5, E + 4.8, 0], [0.4, E + 4.8, 0], 0x5a5d60, M.SHINGLE, true); } for (const s of [1, -1]) { light(D, 5.4, s * 2.0, 1.4, 4.4, { arch: true, cols: 2, rows: 5, frame: 0x3a3230, glass: 0x5a5568, trim: tr, ring: 0.28, x: 0.4 }); if (a < 0) light(D, 1.6, s * 2.0, 1.4, 2.4, { arch: true, cols: 2, frame: 0x3a3230, glass: 0x5a5568, trim: tr, ring: 0.28, x: 0.4 }); } light(D, E + 1, 0, 1.3, 1.9, { arch: true, frame: 0x3a3230, glass: 0x5a5568, trim: tr, ring: 0.24, x: 0.4 }); p.frame(); }
  { const q = k.at(-302.95, -1224.5, Math.PI, y); P.portal(q, { doors: 2, arch: 'round', name: 'ST GEORGE', trim: tr }); }
}

/** What changes on the map itself: called while the city registers. */
export function groundwork(g: Game) {
  // A broad walk from the steps of St. Vincent to the sidewalk on Webster.
  repave(g, [[-328.6, -213], [-328.6, -203], [-318.8, -203], [-318.8, -213]], { [C.LAWN]: C.PAVED, [C.GRASS]: C.PAVED });
  repave(g, Array.from({ length: 24 }, (_, i): XZ => [-531.2 + Math.cos(i * 0.2618) * 7.2, -508 + Math.sin(i * 0.2618) * 7.2]), { [C.LAWN]: C.PLAZA, [C.GRASS]: C.PLAZA, [C.PATH]: C.PLAZA }); clear(g, -531.2, -508, 9.5); clear(g, -532.75, -572.5, 5, { buildings: true, doors: true });
  repave(g, DOG, { [C.LAWN]: C.PAVED, [C.GRASS]: C.PAVED }); clear(g, -285.7, -1229, 4, { trees: false, furniture: false, buildings: true, doors: true });
  clear(g, -326, -984, 8, { cars: false }); clear(g, -407, -935.5, 4); clear(g, -607.6, -203.5, 5);
}
