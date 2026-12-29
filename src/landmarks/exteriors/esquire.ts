import { M } from '../../game/art';
import { shop, type Shop } from '../hoods/goldcoast-shops';
import { Q } from './arches';
import { each, glaze, volume } from './facade';
import { box, column, DISP, SERIF, write, type Kit } from './kit';
import { flat, type XZ } from './roofs';

const B = M.BRICK, G = M.GLOSS, TAN = 0xc2ad88, RUST = 0xa8402a, WHITE = 0xf4f1e8, ALU = 0xc6cacb, COAL = 0x26282a, SEAM = 0x8d969b, STONE = 0xd8d2c4;

/** Half the front, the floor of the terrace, the eaves of the upper floors and the top of the roof behind them. */
const L = 18.25, DECK = 5.3, EAVES = 15.4, TOP = 17.2;
/** The upper floors stand back behind a terrace, and their wall swings out and in like a wave: metres from the reader's left, metres behind the front, from the county's photo of 2025. */
const WAVE: XZ[] = [[3.4, -4.7], [8, -4.6], [11.5, -4.5], [14, -4], [16.5, -3.1], [19.5, -2.2], [23, -1.6], [26.5, -1.5], [30, -1.9], [33.5, -2.5], [36.4, -3.1]];
/** Who is behind which door, by the city's licences and sign permits of 2013 to 2026. The dress shop at 68 let its licence run out in January 2026, so its windows are covered. */
const SHOPS: [from: number, to: number, Shop][] = [[10.6, 16.8, { n: 'BUCCELLATI', c: 0x57493b, fg: '#d9b978', f: SERIF, k: 'art' }], [16.8, 27, { n: 'TOM FORD', c: 0x3a302b, fg: '#efe9dc', k: 'clothes' }], [27, 36.4, { c: 0x2b2c2e, k: 'blinds', d: 'r' }]];

/** The Esquire, 58 to 68 East Oak Street. The cinema of 1938 closed in 2006. In 2011 its marquee came down and the house was gutted for shops, with a restaurant over them; what is left of the old front is the
 *  corner of tan brick with the upright sign. After aerial photos of 2021 and 2025, permits and descriptions: no photo of the street front was open to us, so how the wave divides into glass and brick is a guess. */
export function esquire(k: Kit) {
  const p = k.wall(1974.7, 2121.53, 2011.22, 2121.06), D = p.draw, z = (s: number) => L - s, mid = (a: number, b: number) => z((a + b) / 2), back = -30.3;
  // Shops up to the terrace, over the whole lot. The house behind reaches higher.
  volume(p, [[0, L], [0, -L], [back, -L], [back, L]], -1, DECK, STONE, M.CONCRETE, { roof: 0xb7b2a6, parapet: 0 });
  D.box(0.06, 4.75, mid(3.2, L * 2), 0.2, 1.1, L * 2 - 3.2, 0xb9ae98, M.CONCRETE, 'k'); D.box(0.1, DECK, mid(3.2, L * 2), 0.5, 0.16, L * 2 - 3.2, COAL, G, 'k');
  // The upper floors: ribbons of glass on the left, courses of the old tan brick between them on the right.
  const ring: XZ[] = [...WAVE.map(([s, x]): XZ => [x, z(s)]), [back + 0.2, z(36.4)], [back + 0.2, z(3.4)]]; volume(p, ring, DECK - 0.1, EAVES, TAN, B, { roof: 0xd9d6cd, parapet: 0 });
  each(p, ring, (S, l, i) => {
    if (i >= WAVE.length - 1) return; const s = (WAVE[i][0] + WAVE[i + 1][0]) / 2, glass = s < 20, n = Math.max(2, Math.round(l / 1.3)), a = -l / 2, b = l / 2;
    if (glass) { glaze(S, 0.06, DECK + 0.05, 10, a, b, n, 2, { glass: 0x5b6d75, bar: COAL, lit: 0.7, seed: i }); glaze(S, 0.06, 10.6, EAVES - 0.35, a, b, n, 2, { glass: 0x4d6069, bar: COAL, lit: 0.5, seed: i + 20 }); S.box(0.1, 10.3, 0, 0.26, 0.6, l + 0.06, COAL, G, 'k'); }
    else for (const [y0, y1] of [[6.5, 9.4], [11.4, 14.2]]) { glaze(S, 0.06, y0, y1, a, b, n, 1, { glass: 0x4d6069, bar: COAL, lit: 0.45, seed: i + y0 }); for (const y of [y0 - 0.08, y1 + 0.08]) S.box(0.08, y, 0, 0.2, 0.16, l + 0.04, STONE, 0, 'k'); }
    S.box(0.2, EAVES - 0.1, 0, 0.7, 0.3, l + 0.2, ALU, G, 'k');
  });
  // Its roof: a strip of grey metal that leans back from the wave, coolers and a skylight on the flat part.
  for (let i = 0; i + 1 < WAVE.length; i++) { const [s, x] = WAVE[i], [t, u] = WAVE[i + 1]; D.quad([x + 0.45, EAVES, z(s)], [u + 0.45, EAVES, z(t)], [u - 3, TOP, z(t)], [x - 3, TOP, z(s)], SEAM, M.CORRUGATED); }
  for (const [s, x] of [WAVE[0], WAVE[WAVE.length - 1]]) { const e = z(s), q = [[x + 0.45, EAVES, e], [x - 3, TOP, e], [x - 3, EAVES, e]]; D.quad(q[0], q[1], q[2], q[2], SEAM, 0, true); }
  const hat: XZ[] = [...WAVE.map(([s, x]): XZ => [x - 3, z(s)]), [back + 0.2, z(36.4)], [back + 0.2, z(3.4)]]; flat(D, hat, TOP, 0xdedbd2); p.block(hat, EAVES, TOP); for (const [a, b, c] of [[z(36.4), back + 0.2, WAVE[WAVE.length - 1][1] - 3], [z(3.4), back + 0.2, WAVE[0][1] - 3]]) D.quad([c, EAVES, a], [b, EAVES, a], [b, TOP, a], [c, TOP, a], TAN, B, true); D.quad([back + 0.2, EAVES, z(3.4)], [back + 0.2, EAVES, z(36.4)], [back + 0.2, TOP, z(36.4)], [back + 0.2, TOP, z(3.4)], TAN, B, true);
  for (const s of [5.6, 14.4, 31.4]) p.box(-18.5, TOP + 0.95, z(s), 8.6, 1.9, 2.3, 0xb4aaa8, M.LOUVER, 'b'); p.box(-15.5, TOP + 0.3, z(21.6), 4.4, 0.6, 5.4, 0x6c8a94, M.GLASS, 'b');
  // The terrace: a rail of glass, a hedge in a long box on the right, umbrellas folded in the corner for the cold months.
  D.box(-0.12, DECK + 0.62, mid(3.4, L * 2), 0.05, 1.05, L * 2 - 3.4, 0x9fb3b8, M.GLASS); D.box(-0.12, DECK + 1.18, mid(3.4, L * 2), 0.1, 0.06, L * 2 - 3.4, ALU, G); p.fence(-0.12, z(3.4), -0.12, z(36.4), DECK, DECK + 1.2);
  p.box(-0.75, DECK + 0.3, mid(18, 36), 0.7, 0.6, 18, COAL, 0, 'b'); D.box(-0.75, DECK + 0.95, mid(18, 36), 0.62, 0.75, 17.8, 0x4c6f38);
  for (let i = 0; i < 4; i++) { const s = 5.6 + i * 2.6; D.cyl(-2.1, z(s), DECK, DECK + 0.74, 0.05, 0.05, 6, COAL); D.cyl(-2.1, z(s), DECK + 0.72, DECK + 0.78, 0.46, 0.46, 12, 0x3b3532); for (const e of [-0.78, 0.78]) D.box(-2.1, DECK + 0.42, z(s) + e, 0.46, 0.84, 0.1, 0x5b534b, 0, 'b'); p.post(-2.1, z(s), 0.45, DECK, DECK + 0.8); }

  // What is left of 1938: a corner of tan brick as high as the old front, in round flutes, granite at its foot.
  p.box(-2.3, 8.2, mid(0, 3.3), 5.2, 18, 3.3, TAN, B, 'b'); D.box(-2.3, 17.26, mid(0, 3.3), 5.5, 0.14, 3.6, 0x8a8f91, G); for (let i = 0; i < 3; i++) { const c = z(0.55 + i * 1.1), at = (j: number, y: number) => { const a = (Math.PI * j) / 6; return [0.3 + Math.sin(a) * 0.34, y, c + Math.cos(a) * 0.55]; }; for (let j = 0; j < 6; j++) D.quad(at(j, 3.2), at(j + 1, 3.2), at(j + 1, 16.4), at(j, 16.4), TAN, B); }
  D.box(0.36, 1.4, mid(0, 3.3), 0.7, 3.8, 3.36, 0x4d4442, G, 'b');
  // The way up to the restaurant: a dark front, the number over the door, a flat canopy with the name on both ends.
  D.box(0.05, 1.7, mid(3.3, 10.6), 0.2, 5, 7.3, COAL, G, 'kb'); glaze(D, 0.17, 0.1, 3.05, z(10.2), z(3.7), 5, 1, { glass: 0x5a5146, bar: 0xb08d52, lit: 1, seed: 4 }); for (const s of [6.6, 7.4]) D.box(0.27, 1.3, z(s), 0.06, 0.9, 0.06, 0xd9b45a, G); p.box(1.25, 3.4, mid(5.2, 8.8), 2.5, 0.42, 3.6, COAL, G); D.box(1.25, 3.18, mid(5.2, 8.8), 2.2, 0.03, 3.3, 0xffe9c4, M.LAMP, 't');
  for (const s of [1, -1]) p.board(2.1, 0.34, (c, W, H) => { box(c, 0, 0, W, H, '#26282a'); write(c, 'ESQUIRE', W / 2, H / 2, W * 0.86, H * 0.74, '#f4e3bf', { lit: true, font: SERIF, weight: 700 }); }, 1.25, 3.4, mid(5.2, 8.8) + s * 1.815, { a: -s * Q, px: 110, key: 'esq-canopy' });
  p.board(1.2, 0.72, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, '58', W / 2, H / 2, W * 0.9, H * 0.94, '#f6e6c2', { lit: true, font: SERIF, weight: 700 }); }, 0.18, 4.12, mid(5.2, 8.8), { px: 120, cut: true });
  SHOPS.forEach(([a, b, s], i) => { p.frame(0.06, 0, 0); shop(p, z(a), z(b), 4.3, s, 32 + i * 5); p.frame(); });

  // The upright sign, lit as ever. The laser survey took it for a tree, 23 m high and 3 m out from the wall.
  const v = z(1.7), x0 = 2.0, x1 = 3.65, s0 = 12, s1 = 23.1, mx = (x0 + x1) / 2, sy = (s0 + s1) / 2; D.box(mx, sy, v, x1 - x0, s1 - s0, 0.86, RUST);
  for (const s of [1, -1]) { for (const x of [x0 + 0.04, x1 - 0.04]) D.box(x, sy, v + s * 0.44, 0.1, s1 - s0, 0.06, WHITE); for (const y of [s0 + 0.05, s1 - 0.05]) D.box(mx, y, v + s * 0.44, x1 - x0, 0.1, 0.06, WHITE); p.board(x1 - x0 - 0.2, s1 - s0 - 0.3, (c, W, H) => { box(c, 0, 0, W, H, '#a8402a'); column(c, 'ESQUIRE', W / 2, H * 0.015, W * 0.72, H * 0.97, '#fff6e2', { lit: true, font: DISP, weight: 800, outline: '#e2703a' }); }, mx, sy, v + s * 0.47, { a: -s * Q, key: 'esq-up', px: 60 }); }
  for (const e of [0.3, 0.1, -0.1, -0.3]) D.cyl(x1 + 0.02, v + e, s0 + 0.1, s1 - 1.5, 0.1, 0.1, 6, ALU, G); D.box(x1 - 0.32, s1 - 0.25, v, 0.9, 2.5, 0.98, ALU, M.LOUVER); p.block([[x0, v - 0.45], [x1 + 0.1, v - 0.45], [x1 + 0.1, v + 0.45], [x0, v + 0.45]], s0, s1 + 1);
  const bar = (xa: number, ya: number, xb: number, yb: number, c: number, t = 0.2) => D.box((xa + xb) / 2, (ya + yb) / 2, v, Math.abs(xb - xa) + t, Math.abs(yb - ya) + t, 0.24, c);
  bar(-4.4, 20.4, x0, 20.4, RUST, 0.3); bar(-4.4, 17.2, -4.4, 20.4, RUST, 0.3); bar(0.6, 14.2, x0, 14.2, RUST, 0.3); bar(-4.4, 18.8, x0, 18.8, WHITE, 0.16); for (const x of [-2.3, -0.2]) bar(x, 17.2, x, 20.4, WHITE, 0.16); bar(0.6, 15.7, x0, 15.7, WHITE, 0.16);
}
