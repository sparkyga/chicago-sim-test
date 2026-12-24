import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { win } from '../exteriors/facade';
import { walk } from '../exteriors/houses';
import { clear, group, SANS, write, type Kit, type Place } from '../exteriors/kit';
import { flat, roofed, type XZ } from '../exteriors/roofs';
import { repave } from '../ground';
import { bench, drinkingFountain, flagpole, ironFence, parkSign, playground } from './parts';
import { long, Q } from './lincolnwest-parts';

const CUT = M.CONCRETE, B = M.BRICK;

/** Adams Playground Park, after photographs: the brick fieldhouse under low slate-blue roofs, a playground with red posts and green pyramids on blue rubber, the sand
 *  pit with its green sail, and Dorothy's water garden with the bent turquoise pipes. */
function house(k: Kit) {
  const y = 4.92, p = k.at(-421.2, 384, 0, y), D = p.draw, E = 3.25, sl = 0x59616a, brick = 0xb07d52, st = 0xd8cdb4, edge = 0xd9d2bf;
  const L = ([x, z]: XZ): XZ => [x + 421.2, z - 384]; const o = { wall: brick, wallCode: B, over: 0.75 };
  roofed(p, L([-436.7, 393.2]), L([-405.3, 392.6]), 3.5, E, 5.7, sl, M.SHINGLE, { ...o, hipA: 3.4, hipB: 3.4 }); roofed(p, L([-421.5, 375.4]), L([-421.2, 393]), 5, E, 6.2, sl, M.SHINGLE, { ...o, hipA: 4.4 });
  D.box(L([-421, 0])[0], 6.2, 7.5, 0.8, 1.5, 0.8, 0x9a5e42, B, 'b');
  const wall = (a: XZ, b: XZ, f: (q: Place, l: number) => void) => { const q = k.wall(...a, ...b, y); const l = long(a, b), S = q.draw; S.box(0.78, E - 0.12, 0, 0.12, 0.2, l + 0.4, edge); S.box(0.05, E / 2 - 0.2, 0, 0.1, E + 0.4, l + 0.2, brick, B, 'kb'); S.box(0.1, 0.12, 0, 0.12, 0.6, l + 0.24, 0x8f8a7e, CUT, 'kb'); q.frame(0.1); f(q, l); q.frame(); };
  /** A blind arch of darker brick with a small window in it. */
  const blind = (q: Place, z: number, r = 1.05) => { const S = q.draw, N = 9, P = (i: number, e: number): number[] => { const a = (Math.PI * i) / N; return [0.05, 1.25 + Math.sin(a) * e, z + Math.cos(a) * e]; }; for (let i = 0; i < N; i++) { S.quad(P(i, r), P(i, r + 0.26), P(i + 1, r + 0.26), P(i + 1, r), i % 2 ? 0x8c5a3a : 0x9a6542, B); } for (const s of [1, -1]) S.box(0.03, 0.6, z + s * (r + 0.13), 0.06, 1.3, 0.26, 0x8c5a3a, B, 'k'); S.box(0.03, 0.62, z, 0.05, 0.9, r * 2, 0x9f6b47, B, 'k'); win(S, 0.04, 0.98, z, 0.95, 0.95, { cols: 2, rows: 2, frame: 0xe4dfcf, trim: st, surround: 0.08, lit: true }); };
  wall([-426.4, 375.6], [-426, 389.9], (q, l) => { // the entrance side
    blind(q, l / 2 - 2.2); q.board(5, 0.95, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'ADAMS PLAYGROUND PARK', w / 2, h * 0.32, w * 0.96, h * 0.42, '#d9dcdb', { font: SANS, weight: 800 }); write(c, 'CHICAGO PARK DISTRICT', w / 2, h * 0.8, w * 0.72, h * 0.2, '#d2c3a6', { font: SANS, weight: 700 }); }, 0.05, 2.35, -0.6, { on: true, cut: true, px: 64 });
    const S = q.draw, z = -l / 2 + 1.6; S.box(0.06, 1.5, z, 0.12, 3, 2.6, edge, 0, 'kb'); win(S, 0.12, 0.05, z + 0.2, 1.05, 2.2, { cols: 1, rows: 1, frame: 0xe4dfcf, sill: false, lit: true }); win(S, 0.12, 0.5, z - 0.85, 0.5, 1.75, { cols: 1, rows: 1, frame: 0xe4dfcf, sill: false, lit: true }); win(S, 0.12, 2.4, z, 2.2, 0.45, { cols: 3, rows: 1, frame: 0xe4dfcf, sill: false, lit: true });
    for (const u of [3, -2.4, -5.8]) { S.cyl(0.7, u, 0, 0.62, 0.3, 0.44, 12, 0xdcd8cb, CUT); S.cyl(0.7, u, 0.56, 0.66, 0.48, 0.48, 12, 0xdcd8cb, CUT); S.ball(0.7, 0.78, u, 0.34, 0.24, 0.34, 7, 0x55763f, M.FOLIAGE); }
    S.beam([0.1, 2.2, z + 1.5], [0.85, 3, z + 1.5], 0.04, 0xc9c4b4); q.board(1, 0.62, (c, w, h) => { for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#f2eee4' : '#b3323a'; c.fillRect(0, (h * i) / 7, w, h / 7 + 1); } c.fillStyle = '#2f4576'; c.fillRect(0, 0, w * 0.42, h * 0.55); }, 0.6, 2.2, z + 1.5, { on: true, a: Q, both: true, px: 48 });
  });
  wall([-426, 389.9], [-436.7, 390.1], (q) => { blind(q, 2.6); blind(q, -2.2); }); wall([-405.6, 389.4], [-416.3, 389.7], (q) => { blind(q, 2.4); blind(q, -2.4); }); wall([-436.6, 396.5], [-405.3, 395.8], (q) => { for (const z of [-12, -7, -2, 3, 8, 12.8]) blind(q, z, 0.95); }); wall([-416.6, 375.3], [-426.4, 375.6], (q) => { blind(q, 2.4); blind(q, -2.4); }); wall([-416.3, 389.7], [-416.6, 375.3], (q) => { for (const z of [4, 0, -4]) blind(q, z); });
}
/** The pump house of the water garden: cream brick, a roof of dark metal that spreads upwards. */
function filter(k: Kit) {
  const p = k.at(-414.1, 318.7, 0, 5.06), D = p.draw, d = 0x47403a; const a = [[-2.7, 3.35, -3.6], [2.7, 3.35, -3.6], [2.7, 3.35, 3.6], [-2.7, 3.35, 3.6]], b = [[-4, 4.35, -5], [4, 4.35, -5], [4, 4.35, 5], [-4, 4.35, 5]];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; D.quad(a[j], a[i], b[i], b[j], d, M.CORRUGATED, true); } D.box(0, 4.48, 0, 8.1, 0.28, 10.1, 0xb9b8b2); D.box(0.05, 1.55, 0, 4.75, 3.7, 6.75, 0xcbb68a, B, 'tb'); for (const s of [1, -1]) { D.box(0.6, 1.75, s * 3.42, 1.7, 2.4, 0.08, 0xd6cfbc, M.LOUVER); D.box(-1.3, 1.05, s * 3.42, 0.95, 2.2, 0.06, 0x37302c); } for (const s of [1, -1]) D.box(0.05 + s * 2.4, 0.95, 0, 0.06, 0.1, 6.8, 0x8f6b4a); p.block([[-3.6, -4.6], [3.6, -4.6], [3.6, 4.6], [-3.6, 4.6]], 4.2, 4.6);
}
/** Bent pipes, a tipping bucket, a white cap, a sail of orange: fixed things on wet concrete. */
function water(k: Kit) {
  const x0 = -427, z0 = 319, p = k.at(x0, z0), D = p.draw, T = 0x7ccbc6, G = M.GLOSS, r = 5.6, disc = (R: number, c: number, h: number) => { const N = 20; for (let i = 0; i < N; i++) { const q = (j: number) => { const a = (j / N) * Math.PI * 2, x = Math.cos(a) * R, z = Math.sin(a) * R * 0.95; return [x, p.under(x, z) + h, z]; }; D.quad([0, p.under(0, 0) + h, 0], [0, p.under(0, 0) + h, 0], q(i + 1), q(i), c, CUT); } }; disc(r, 0xcfc9bc, 0.05); disc(0.6, 0x6f7477, 0.07);
  const pipe = (pts: number[][], w: number, c: number) => { D.tube(pts.map(([x, y, z]) => [x, y + p.under(pts[0][0], pts[0][2]), z]), pts.map(() => w), 8, c, G); p.post(pts[0][0], pts[0][2], w + 0.05, -0.3, 2.4); };
  // The tall hoop with the orange bucket.
  pipe([[-0.3, 0, 1], [-0.3, 2.6, 1], [-0.3, 4.4, 1], [-0.15, 4.95, 1], [0.25, 5.1, 1], [0.6, 4.9, 1], [0.75, 4.4, 1], [0.75, 2.6, 1], [0.75, 0, 1]], 0.11, T); p.post(0.75, 1, 0.16, -0.3, 2.4); D.ball(0.22, 3.6, 1, 0.78, 0.8, 0.78, 14, 0xe2731f, G, -0.75, 1); D.cyl(0.22, 1, 2.98, 3.02, 0.6, 0.6, 14, 0x3a2a1e);
  // A swan's neck with a yellow tray, a loop with a white cap, a purple mast with a sail, a magenta pole.
  pipe([[2.6, 0, -0.6], [2.2, 0.7, -0.6], [2.05, 1.6, -0.6], [2.3, 2.4, -0.6], [2.2, 2.9, -0.6], [1.6, 3, -0.6]], 0.1, T); D.box(1.5, 3.12, -0.6, 1.5, 0.16, 0.8, 0xe0a32c, G);
  pipe([[-3.4, 0, 1.4], [-3.1, 0.8, 1.4], [-3.3, 1.6, 1.4], [-3.7, 2.1, 1.4], [-3.4, 2.7, 1.4], [-2.6, 2.75, 1.4], [-2.2, 2.45, 1.4]], 0.09, T); pipe([[-2.9, 0, -0.4], [-2.9, 2.5, -0.4]], 0.07, 0xe3bd2e); D.ball(-2.9, 2.45, -0.4, 1.25, 0.42, 1.25, 14, 0xe9e6de, G, 0, 1);
  pipe([[-0.9, 0, -2.6], [-0.9, 3.5, -2.6]], 0.07, 0x9a4a8f); D.quad([-0.9, 2, -2.6], [-2.2, 2, -2.6], [-1.6, 3.1, -2.6], [-0.9, 3.4, -2.6], 0xe08522, G, true); pipe([[3.9, 0, 1.8], [3.8, 1.2, 1.8], [3.5, 2.3, 1.8], [2.8, 3.4, 1.8]], 0.08, 0xa8468f); pipe([[0.2, 0, 2.9], [0.2, 1.6, 2.9]], 0.16, 0xe3bd2e);
}
/** The pit: a wall of pale stone to sit on, steps of wood, sand, and the green sail on one post. */
function sand(k: Kit) {
  const x = -430.2, z = 366.6, p = k.at(x, z), D = p.draw, R: XZ[] = [[-3.6, -2.6], [2.6, -3], [3.8, -0.6], [3.2, 2.8], [-2.8, 3], [-4, 0.8]], w = 0xd5c8a6, n = R.length;
  flat(D, R, 0.22, 0xe5d3a4, CUT);
  for (let i = 0; i < n; i++) { const a = R[i], b = R[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); if (i === 3) { D.box(0, 0.16, 0, 0.5, 0.42, l + 0.3, 0x7d5a3c, M.BOARDS); continue; } D.box(0, 0.18, 0, 0.42, 0.56, l + 0.35, w, CUT, 'b'); p.bump(-0.21, 0.21, -l / 2, l / 2, -0.2, 0.46); } p.frame();
  D.cyl(0.2, 0, 0, 3.6, 0.11, 0.09, 8, 0x8c6a48); p.post(0.2, 0, 0.14, -0.2, 3.6); const q = (i: number): number[] => { const a = (i / 4) * Math.PI * 2 + 0.6; return [0.2 + Math.cos(a) * 3.4, 2.75, Math.sin(a) * 3.4]; }, m = (i: number): number[] => { const a = ((i + 0.5) / 4) * Math.PI * 2 + 0.6; return [0.2 + Math.cos(a) * 1.75, 3, Math.sin(a) * 1.75]; }, t = [0.2, 3.95, 0];
  for (let i = 0; i < 4; i++) { p.thin.quad(q(i), m(i), t, t, 0x1f6b57, M.FABRIC); p.thin.quad(m(i), q(i + 1), t, t, 0x237460, M.FABRIC); }
  for (const [u, v, c] of [[1.2, 0.8, 0xf0c02e], [-1.4, -0.6, 0xc8453a], [-1, 1.4, 0x3a6ea5]]) { D.box(u, 0.33, v, 0.4, 0.2, 0.24, c, M.GLOSS); D.box(u + 0.16, 0.48, v, 0.14, 0.16, 0.2, c, M.GLOSS); }
}
/** The old name board: a slanted sheet of turquoise with white letters. */
const board = (k: Kit) => { const p = k.at(-436, 371.5, Math.PI), D = p.draw; for (const s of [1, -1]) D.beam([-0.06, 0, s * 1.1], [-0.06, 2.1, s * 1.1], 0.09, 0x8f9496); p.block([[-0.12, -1.7], [0.08, -1.7], [0.08, 1.7], [-0.12, 1.7]], -0.2, 2.4);
  p.board(3.7, 1.05, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#cfd6d6'; c.beginPath(); c.moveTo(0, h * 0.03); c.lineTo(w, h * 0.22); c.lineTo(w * 0.96, h); c.lineTo(w * 0.04, h * 0.95); c.fill(); c.fillStyle = '#4f9db0'; c.beginPath(); c.moveTo(w * 0.01, h * 0.08); c.lineTo(w * 0.985, h * 0.26); c.lineTo(w * 0.95, h * 0.94); c.lineTo(w * 0.05, h * 0.9); c.fill(); write(c, 'ADAMS PARK', w / 2, h * 0.5, w * 0.8, h * 0.34, '#f4f4ee', { font: SANS, weight: 800, stretch: 1.25 }); write(c, 'CHICAGO PARK DISTRICT', w / 2, h * 0.82, w * 0.44, h * 0.09, '#f4f4ee', { font: SANS, weight: 700 }); }, 0, 1.75, 0, { both: true, cut: true, px: 64 }); };
function adams(k: Kit) {
  playground(k.at(-422.6, 343, Q), { size: 3, w: 28, d: 21, ground: 0x6489a4, tint: [0x7f2c33, 0xcdbf9a, 0x1d7d66, 0x2c6d4b], seed: 2 });
  sand(k); water(k); filter(k); board(k); house(k);
  const g = 0xd2ccbf; walk(k, [[-437, 363], [-433.5, 361.4], [-421, 361.2], [-408, 361.5]], 2.2, g); walk(k, [[-437, 372], [-427.6, 385], [-427.6, 388.4]], 2, g); walk(k, [[-424.6, 361.5], [-425.6, 368], [-427.8, 385]], 2, g); walk(k, [[-409.3, 361], [-407.8, 344], [-408, 328.6], [-419.8, 325.6], [-436.8, 325.8]], 1.8, g);
  ironFence(k, [[-406.3, 373.5], [-406.9, 311.3], [-437.3, 311.7], [-436.9, 386.5]], { gates: [[-437.2, 326], [-437.1, 363], [-437, 373], [-406.5, 361]], h: 1.3 });
  ironFence(k, [[-420.6, 312.6], [-420.4, 324.2], [-433.6, 324.4], [-433.8, 312.7]], { gates: [[-428, 324.4]], h: 1.1 });
  // Boulders to climb on, benches along the walks.
  for (const [x, z, a, b] of [[-411, 351, 1, 0.5], [-412.6, 353, 0.8, 0.4], [-432, 358.6, 1.1, 0.45]]) { const q = k.at(x, z); q.draw.ball(0, 0.15, 0, a, b, a * 0.7, 7, 0xc2b594, M.ROCK); q.block([[-a * 0.7, -a * 0.5], [a * 0.7, -a * 0.5], [a * 0.7, a * 0.5], [-a * 0.7, a * 0.5]], -0.2, b); }
  for (const [x, z, a] of [[-424, 363.6, Q], [-418, 363.6, Q], [-408.9, 350, Math.PI], [-408.9, 338, Math.PI], [-430.8, 326.9, -Q], [-424.5, 326.9, -Q], [-434.6, 372.6, -Q / 2]]) bench(k.at(x, z, a), { color: 0x2b2e30 });
  drinkingFountain(k.at(-414.5, 362.8)); flagpole(k.at(-431.6, 384), { h: 8 });
}
/** Clybourn Park over the subway: green climbing towers with a brown roof, a net, swings, on wood chips. */
function clybourn(k: Kit) {
  playground(k.at(-196.6, 741.6, -Q / 2), { size: 3, w: 26, d: 16, ground: 0xa27d58, tint: [0x2a7360, 0x6fae3e, 0x9c7a58, 0x31639b], seed: 0 });
  parkSign(k.at(-206.4, 760.6, -Q * 1.5), { name: 'CLYBOURN PARK' }); walk(k, [[-218.6, 748.6], [-209.6, 750], [-196, 763.8], [-186, 763.4]], 2.1);
  ironFence(k, [[-223.6, 743.6], [-181.7, 784.2]], { gates: [[-217.3, 749.6], [-197, 769.3]], h: 1.3 }); for (const [x, z] of [[-202.5, 756], [-198.8, 759.7], [-189.2, 763.6]]) bench(k.at(x, z, Q / 2), {});
}
/** Privet Park, the corner of Maud and Sheffield: a small playground of blue posts and yellow panels, hedges of privet. */
function privet(k: Kit) {
  playground(k.at(-291.2, 544.2, 0), { size: 1, w: 13, d: 9.5, ground: 0x9c7a56, tint: [0x2f5aa8, 0xb7a385, 0xe0a52a, 0xe0a52a], seed: 1 });
  parkSign(k.at(-285, 555.2, -Q), { name: 'PRIVET PARK' }); ironFence(k, [[-303.6, 545.2], [-290.6, 556.6], [-282, 556.7], [-282, 535]], { gates: [[-297, 551], [-282, 545]], h: 1.2 });
  walk(k, [[-281.4, 549.8], [-289, 550.6], [-297.2, 550.8]], 1.7); for (const [x, z, a] of [[-287, 551.9, Q], [-291.5, 552.2, Q]]) bench(k.at(x, z, a), {}); drinkingFountain(k.at(-286.7, 547.8));
  const S = k.at(-295.5, 536, 0), D = S.draw; for (let i = 0; i < 9; i++) D.box(-4 + i * 1.55 + (i < 3 ? 0 : 0), 0.45, i < 3 ? 1.6 - i * 0.7 : -0.2, 1.6, 1.1, 0.8, i % 2 ? 0x4c6d3a : 0x527540, M.FOLIAGE, 'b');
}
/** The small green between Bissell and Sheffield. */
const icky = (k: Kit) => { for (const [x, z, a] of [[-247, 444.6, -Q], [-247, 450.6, Q], [-236, 445, -Q]]) bench(k.at(x, z, a), {}); };

export function parks(g: Game) {
  repave(g, [[-437, 326], [-408, 326], [-408, 360], [-437, 360]], { [C.PLAYGROUND]: C.LAWN }, true);
  g.world.clearing([[-434.5, 312], [-420, 312], [-420, 325], [-434.5, 325]], { cars: false }); clear(g, -422.6, 343, 9.5); clear(g, -430.2, 366.6, 4.6); clear(g, -428.2, 383, 4.5, { furniture: false, doors: true });
  clear(g, -196.6, 741.6, 12); clear(g, -291.2, 544.2, 6.5);
  group(g, 'lw:adams', -421, 354, 220, adams); group(g, 'lw:clybourn', -197, 748, 200, clybourn); group(g, 'lw:privet', -291, 546, 180, privet); group(g, 'lw:icky', -247, 447, 150, icky);
}
