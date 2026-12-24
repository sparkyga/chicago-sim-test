import { M, solid } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { dog, person } from './figures';
import { box, warm, write, type Kit, type Place } from './kit';
import { band } from './roofs';
import { BRONZE, GRANITE, LIME } from './statues';

const G = M.GLOSS;

/** Yellow bricks, a round patch of them under each friend of Dorothy's. */
function bricks(p: Place, r: number) { const y = Math.max(...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => p.under(Math.cos(i * 0.785) * r, Math.sin(i * 0.785) * r))) + 0.04; p.draw.cyl(0, 0, y - 0.6, y, r, r, 22, 0xe0b23c, M.BRICK); }

export function tinMan(k: Kit) {
  const p = k.at(489.6, -193.1, 0.95), D = p.draw, tin = 0xc3cacd, dark = 0x8d979b;
  bricks(p, 1.7); p.post(0, 0, 0.5, 0, 2.8); D.cyl(0, 0, 0, 0.28, 0.85, 0.8, 16, GRANITE, M.STONE);
  p.frame(0, 0.28, 0);
  // Welded from bumpers: drums and pipes. 2.6 m to the tip of the funnel.
  for (const s of [1, -1]) { D.tube([[0, 0.14, s * 0.19], [0, 0.62, s * 0.19], [0, 1.08, s * 0.17]], [0.1, 0.11, 0.12], 10, tin, G); D.ball(0, 0.62, s * 0.19, 0.13, 0.1, 0.13, 9, dark, G); D.box(0.08, 0.07, s * 0.19, 0.42, 0.14, 0.2, tin, G); }
  D.cyl(0, 0, 1.0, 1.72, 0.34, 0.4, 14, tin, G); for (const y of [1.02, 1.36, 1.7]) D.cyl(0, 0, y, y + 0.05, 0.42, 0.42, 14, dark, G);
  D.ball(0.37, 1.45, 0.12, 0.05, 0.09, 0.08, 9, 0xc4323a, G); // the heart
  D.cyl(0, 0, 1.76, 1.86, 0.14, 0.14, 10, dark, G); D.cyl(0, 0, 1.86, 2.24, 0.2, 0.21, 14, tin, G); D.cyl(0, 0, 2.24, 2.34, 0.26, 0.24, 14, dark, G); D.cyl(0, 0, 2.34, 2.62, 0.24, 0.05, 14, tin, G); D.cyl(0, 0, 2.62, 2.78, 0.05, 0.05, 8, dark, G);
  for (const s of [1, -1]) D.ball(0.18, 2.1, s * 0.075, 0.03, 0.035, 0.03, 7, 0x24282a); D.tube([[0.18, 2.03, 0], [0.3, 2.0, 0]], [0.04, 0.02], 7, dark, G); D.box(0.2, 1.94, 0, 0.03, 0.02, 0.14, 0x4d5558);
  D.tube([[0, 1.66, 0.42], [0.1, 1.36, 0.56], [0.42, 1.18, 0.42]], [0.1, 0.09, 0.07], 9, tin, G); D.tube([[0, 1.66, -0.42], [0.05, 1.3, -0.58], [0.3, 1.02, -0.46]], [0.1, 0.09, 0.07], 9, tin, G);
  D.ball(0.45, 1.16, 0.41, 0.08, 0.08, 0.07, 8, dark, G); D.ball(0.33, 1.0, -0.45, 0.08, 0.08, 0.07, 8, dark, G);
  D.beam([0.42, 0.25, 0.41], [0.47, 1.7, 0.41], 0.05, 0x7a5a3c); D.quad([0.46, 1.68, 0.44], [0.78, 1.8, 0.44], [0.8, 1.42, 0.44], [0.46, 1.52, 0.44], dark, G, true); // axe
  p.frame();
}

export function scarecrow(k: Kit) {
  const p = k.at(466.4, -160.3, -0.8), D = p.draw, straw = 0xc9a24f;
  bricks(p, 1.6); p.post(0, 0, 0.45, 0, 2.4); D.cyl(0, 0, 0, 0.25, 0.75, 0.7, 16, GRANITE, M.STONE);
  p.frame(0, 0.25, 0);
  person(D, { k: 1.12, look: [0.2, -0.05], rh: [0.32, 1.42, 0.3], re: [-0.3, -1, 0.6], lh: [0.05, 0.98, -0.42], le: [-1, 0, -0.4], rf: [0.1, 0, 0.16], lf: [0, 0, -0.12] }, { skin: BRONZE, cloth: BRONZE, code: G, hem: 0.78, flare: 1.18, bulk: 1.08, hat: (S, a) => { band(S, a[0], a[2], a[1], a[1] + 0.05, 0.27, 0.24, 14, BRONZE, G); S.tube([[a[0], a[1] + 0.03, a[2]], [a[0] - 0.02, a[1] + 0.24, a[2]], [a[0] - 0.1, a[1] + 0.42, a[2] + 0.03]], [0.15, 0.09, 0.02], 9, BRONZE, G); } });
  // Straw at the cuffs, the neck and the boots.
  const tuft = (x: number, y: number, z: number, u: number) => { for (let i = 0; i < 7; i++) { const a = i * 0.9; D.beam([x, y, z], [x + Math.cos(a) * 0.1, y + u * 0.12, z + Math.sin(a) * 0.1], 0.022, straw); } };
  tuft(0.34, 1.57, 0.33, 1); tuft(0.05, 1.08, -0.46, -1); tuft(0.03, 1.72, 0, 0.4); tuft(0.1, 0.2, 0.18, 1); tuft(0, 0.2, -0.14, 1);
  p.frame();
}

export function cowardlyLion(k: Kit) {
  const p = k.at(505.7, -21.9, -0.6), D = p.draw, B = 0x7d6036;
  bricks(p, 1.7); p.post(0, 0, 0.5, 0, 2.4); D.cyl(0, 0, 0, 0.25, 0.8, 0.75, 16, GRANITE, M.STONE);
  p.frame(0, 0.25, 0);
  // On his hind legs, wringing his own tail.
  person(D, { k: 1.14, look: [0.15, 0.12], rh: [0.3, 1.12, 0.07], lh: [0.32, 1.02, -0.05], rf: [0.05, 0, 0.13], lf: [0.02, 0, -0.13] }, { skin: B, cloth: B, code: G, bulk: 1.28 });
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; D.ball(-0.02 + 0.03 * Math.cos(a * 3), 1.93 + Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0.13, 0.11, 0.11, 7, 0x5f4522, G); }
  D.ball(0.17, 1.86, 0.02, 0.09, 0.075, 0.1, 9, B, G); D.ball(0.25, 1.88, 0.03, 0.03, 0.025, 0.04, 7, 0x35281a, G); for (const s of [1, -1]) D.ball(-0.02, 2.1, s * 0.13, 0.05, 0.07, 0.06, 7, B, G);
  D.tube([[-0.18, 0.95, 0], [-0.4, 0.62, 0.12], [-0.28, 0.4, 0.4], [0.1, 0.62, 0.45], [0.35, 1.15, 0.12], [0.42, 1.42, 0.04]], [0.05, 0.045, 0.04, 0.036, 0.034, 0.03], 7, B, G); D.ball(0.44, 1.5, 0.03, 0.06, 0.1, 0.06, 8, 0x5f4522, G);
  p.frame();
}

/** Where Toto stands, for whoever wants to touch his nose. */
export const TOTO: [number, number] = [306.95, -189.1];
export function dorothy(k: Kit) {
  const p = k.at(306.2, -189.3, 1.05), D = p.draw, skin = 0xb98d6a, blue = 0x5b86b8, white = 0xe9e6dc;
  bricks(p, 1.9); p.post(0, 0, 0.42, 0, 2); D.cyl(0, 0, 0, 0.16, 1.15, 1.1, 18, GRANITE, M.STONE);
  p.frame(-0.1, 0.16, 0);
  person(D, { k: 0.98, look: [-0.1, 0.12], rh: [0.12, 0.98, 0.28], lh: [0.14, 0.9, -0.3], rf: [0.08, 0, 0.09], lf: [-0.03, 0, -0.09] }, { skin, cloth: white, legs: 0x9fb4c8, shoe: 0xc0202e, hair: 0x4a2f1f, code: G, hem: 0.5, flare: 1.75, skirt: blue, sleeve: 0 });
  D.tube([[0, 1.02, 0], [0.005, 1.2, 0], [0.01, 1.38, 0]].map((v) => v.map((e) => e * 0.98)), [[0.152, 0.116], [0.16, 0.122], [0.172, 0.118]], 11, blue, G);
  for (const s of [1, -1]) { D.tube([[-0.03, 1.62, s * 0.09], [0.02, 1.45, s * 0.14], [0.07, 1.26, s * 0.13]], [0.035, 0.032, 0.016], 6, 0x4a2f1f, G); D.box(0.05, 1.36, s * 0.13, 0.05, 0.05, 0.09, blue, G); }
  // The basket, and Toto at her feet.
  D.cyl(0.14, 0.32, 0.6, 0.78, 0.1, 0.16, 12, 0x9a6f3c, M.BOARDS); D.tube([[0.14, 0.76, 0.18], [0.14, 0.96, 0.3], [0.14, 0.76, 0.46]], [0.014, 0.014, 0.014], 5, 0x9a6f3c);
  const [x, , z] = p.local(TOTO[0], 0, TOTO[1]);
  p.frame(x, 0.16, z, -0.5); dog(D, 0.62, 0x2e2a27, G, { shaggy: true, sit: true }); p.post(x, z, 0.22, 0, 0.75); D.ball(0.318, 0.418, 0, 0.022, 0.02, 0.022, 8, 0xe2b84f, G); p.frame(); // the nose is worn bright
}

/** Charles Wicker, sweeping the walk, as his granddaughter remembered him. */
export function wicker(k: Kit) {
  const p = k.at(-2251.4, 1330.8, 0.45), D = p.draw;
  D.cyl(0, 0, -0.2, 0.14, 1.25, 1.2, 18, GRANITE, M.STONE); p.post(0, 0, 0.45, 0, 2);
  p.frame(0, 0.14, 0);
  person(D, { k: 1.08, chest: [0.09, 1.44, 0], look: [0, 0.22], rh: [0.36, 1.12, 0.2], lh: [0.46, 0.84, 0.02], rf: [-0.12, 0, 0.12], lf: [0.26, 0, -0.1] }, { skin: BRONZE, cloth: BRONZE, code: G, hem: 0.5, flare: 1.12, beard: true, hat: (S, a) => { band(S, a[0], a[2], a[1], a[1] + 0.03, 0.18, 0.17, 14, BRONZE, G); S.cyl(a[0], a[2], a[1] + 0.02, a[1] + 0.24, 0.125, 0.13, 12, BRONZE, G); } });
  D.beam([0.32, 1.45, 0.27], [0.72, 0.18, -0.22], 0.04, BRONZE, G); D.tube([[0.7, 0.24, -0.2], [0.82, 0.02, -0.34]], [0.05, [0.17, 0.06]], 9, 0x8a6a3a, M.BOARDS);
  p.frame();
}

/** Round basin with a rim to sit on. Water while it is warm, a dry bowl in winter. */
function basin(p: Place, r: number, h: number, stone: number, water = 0x79b4bf) {
  const D = p.draw, N = 24, on = warm();
  for (let i = 0; i < N; i++) {
    const a = ((i + 0.5) / N) * Math.PI * 2, l = (Math.PI * 2 * r) / N + 0.07, c = Math.cos(a), s = Math.sin(a), q = (u: number, v: number): [number, number] => [c * (r + u) - s * v, s * (r + u) + c * v];
    p.frame(c * r, 0, s * r, -a); D.box(0, h / 2 - 0.1, 0, 0.36, h + 0.2, l, stone, M.STONE, 'b'); D.box(0, h + 0.04, 0, 0.5, 0.1, l + 0.04, 0xcfc6b5, M.CONCRETE);
    p.block([q(-0.22, -l / 2), q(-0.22, l / 2), q(0.22, l / 2), q(0.22, -l / 2)], -0.2, h + 0.09);
  }
  p.frame();
  D.cyl(0, 0, -0.1, on ? h - 0.16 : 0.08, r - 0.12, r - 0.12, N, on ? water : 0x9a948a, on ? M.POOL : M.CONCRETE);
}
/** Water falling in an arc, seen from both sides. */
const jet = (p: Place, x0: number, y0: number, x1: number, y1: number, rise: number, a: number, w = 0.03) => { const c = Math.cos(a), s = Math.sin(a), n = 7; p.thin.tube(Array.from({ length: n + 1 }, (_, i) => { const t = i / n, r = x0 + (x1 - x0) * t; return [c * r, y0 + (y1 - y0) * t + rise * 4 * t * (1 - t), s * r]; }), Array.from({ length: n + 1 }, (_, i) => w * (0.8 + i * 0.12)), 5, 0xe8f4f6, G, false); };

/** The fountain of Wicker Park: a wide granite basin with a half round bay on four sides, an urn in each, and black cast iron
 *  in the middle, two scalloped bowls one over the other. */
export function gurgoyle(k: Kit) {
  const p = k.at(-2217.6, 1366.2), D = p.draw, iron = 0x25292a, on = warm(), R = 5.4;
  basin(p, R, 0.5, 0xc3bbad);
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * (Math.PI / 2), c = Math.cos(a) * (R + 0.25), s = Math.sin(a) * (R + 0.25); D.cyl(c, s, -0.2, 0.58, 1.02, 1, 16, 0xc3bbad, M.STONE); D.cyl(c, s, 0.56, 0.66, 1.1, 1.08, 16, 0xcfc6b5, M.CONCRETE); D.cyl(c, s, 0.66, 0.95, 0.42, 0.34, 10, 0xb4ab9b, M.STONE); D.tube([[c, 0.95, s], [c, 1.05, s], [c, 1.2, s], [c, 1.45, s], [c, 1.62, s], [c, 1.72, s]], [0.22, 0.12, 0.2, 0.36, 0.3, 0.42], 12, iron, G); D.ball(c, 1.78, s, 0.36, 0.2, 0.36, 8, on ? 0x5c7a45 : 0x4a3f33, M.FOLIAGE); p.post(c, s, 1.02, -0.2, 0.66); p.post(c, s, 0.4, 0.6, 1.9); }
  p.post(0, 0, 1.5, 0, 4);
  D.cyl(0, 0, 0, 0.45, 1, 0.85, 8, iron, G); D.tube([[0, 0.45, 0], [0, 0.7, 0], [0, 1, 0], [0, 1.3, 0], [0, 1.5, 0]], [0.6, 0.36, 0.44, 0.24, 0.3], 12, iron, G); for (let i = 0; i < 4; i++) { const a = i * (Math.PI / 2); D.ball(Math.cos(a) * 0.62, 0.75, Math.sin(a) * 0.62, 0.17, 0.32, 0.17, 7, iron, G); }
  const bowl = (y: number, r: number) => { D.cyl(0, 0, y, y + 0.26, r * 0.3, r, 24, iron, G, false); D.cyl(0, 0, y + 0.26, y + 0.36, r, r * 1.05, 24, iron, G, false); D.cyl(0, 0, y + 0.1, y + 0.3, r * 0.96, r * 0.96, 24, on ? 0x79b4bf : 0x1b1e1f, on ? M.POOL : 0); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; D.ball(Math.cos(a) * r * 1.03, y + 0.33, Math.sin(a) * r * 1.03, 0.09, 0.07, 0.09, 6, iron, G); } };
  bowl(1.45, 1.5); D.tube([[0, 1.75, 0], [0, 2, 0], [0, 2.3, 0], [0, 2.6, 0]], [0.3, 0.2, 0.26, 0.16], 10, iron, G); bowl(2.55, 0.8); D.tube([[0, 2.85, 0], [0, 3.05, 0], [0, 3.3, 0], [0, 3.45, 0]], [0.12, 0.2, 0.1, 0.05], 9, iron, G);
  if (on) { for (let i = 0; i < 12; i++) jet(p, 1.56, 1.78, 1.95, 0.4, 0.02, (i / 12) * Math.PI * 2, 0.014); for (let i = 0; i < 8; i++) jet(p, 0.83, 2.88, 1.15, 1.78, 0.02, (i / 8) * Math.PI * 2 + 0.3, 0.02); for (let i = 0; i < 5; i++) jet(p, 0.02, 3.4, 0.5, 2.9, 0.45, (i / 5) * Math.PI * 2, 0.016); }
  // Benches in a ring, looking at the water.
  for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * (Math.PI / 4), x = Math.cos(a) * 9.2, z = Math.sin(a) * 9.2; if (Math.abs(Math.cos(a)) < 0.45) continue; bench(p, x, z, Math.PI - a); }
}
/** Park bench of black iron and wooden slats, facing along its +x. */
export function bench(p: Place, x: number, z: number, a: number, w = 1.8) {
  const y = p.under(x, z); p.frame(x, y, z, a); const D = p.draw;
  for (const s of [1, -1]) { D.box(0.02, 0.2, s * (w / 2 - 0.1), 0.46, 0.44, 0.06, 0x24282a, G, 'b'); D.beam([-0.2, 0.4, s * (w / 2 - 0.1)], [-0.32, 0.9, s * (w / 2 - 0.1)], 0.055, 0x24282a, G); D.beam([-0.2, 0.62, s * (w / 2 - 0.1)], [0.24, 0.62, s * (w / 2 - 0.1)], 0.045, 0x24282a, G); }
  for (let i = 0; i < 4; i++) D.box(-0.15 + i * 0.12, 0.45, 0, 0.1, 0.04, w, 0x7a5a3a, M.BOARDS); for (let i = 0; i < 3; i++) D.box(-0.24 - i * 0.03, 0.58 + i * 0.14, 0, 0.035, 0.11, w, 0x7a5a3a, M.BOARDS);
  p.bump(-0.34, 0.26, -w / 2, w / 2, 0, 0.5); p.frame();
}

/** The Nelson Algren fountain at the Polish Triangle: one broad dark bowl that spills over all round into a basin lined with blue tiles. */
export function algren(k: Kit) {
  const p = k.at(-1425.2, 1824.5), D = p.draw, on = warm(), iron = 0x33322f;
  D.cyl(0, 0, -0.3, 0.12, 3.6, 3.55, 28, 0xb3aa9a, M.CONCRETE); basin(p, 2.6, 0.5, 0xa39a8c, 0x6fa9c4);
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, b = ((i + 1) / 24) * Math.PI * 2, r = 2.41, P = (t: number, y: number) => [Math.cos(t) * r, y, Math.sin(t) * r]; D.quad(P(b, 0.05), P(a, 0.05), P(a, 0.52), P(b, 0.52), i % 2 ? 0x3a6f9a : 0x4f86ab, M.TILE, true); }
  D.cyl(0, 0, 0, 0.3, 0.75, 0.62, 14, 0x8a8172, M.STONE); D.tube([[0, 0.3, 0], [0, 0.5, 0], [0, 0.72, 0], [0, 0.9, 0], [0, 1.3, 0], [0, 1.5, 0]], [0.3, 0.42, 0.42, 0.24, 0.24, 0.42], 12, iron, G); p.post(0, 0, 0.6, 0, 2);
  D.cyl(0, 0, 1.45, 1.72, 0.45, 1.5, 26, iron, G, false); D.cyl(0, 0, 1.72, 1.86, 1.5, 1.56, 26, iron, G, false); D.cyl(0, 0, 1.6, 1.82, 1.5, 1.5, 26, on ? 0x79b4bf : 0x232220, on ? M.POOL : 0); for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; D.ball(Math.cos(a) * 1.54, 1.79, Math.sin(a) * 1.54, 0.1, 0.08, 0.1, 6, iron, G); }
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; p.board(1.5, 0.2, (c, W, H) => { box(c, 0, 0, W, H, '#a39a8c'); write(c, 'NELSON ALGREN', W / 2, H / 2, W * 0.94, H * 0.74, '#35322e', { font: 'Georgia, serif', weight: 700 }); }, Math.cos(a) * 2.79, 0.27, Math.sin(a) * 2.79, { a: -a, key: 'algren' }); }
  if (on) { for (let i = 0; i < 18; i++) jet(p, 1.58, 1.74, 1.78, 0.36, 0.01, ((i + 0.5) / 18) * Math.PI * 2, 0.011); p.thin.tube([[0, 1.8, 0], [0, 2.1, 0], [0.01, 2.3, 0]], [0.08, 0.09, 0.02], 7, 0xe8f4f6, G); }
}

/** The bronze on Augusta Boulevard, by a sculptor who had stepped in one too many. */
export function coil(k: Kit) {
  const p = k.at(-2043.6, 2252.7), D = p.draw, B = 0x6b4a2c;
  D.cyl(0, 0, -0.2, 0.12, 0.62, 0.6, 18, 0xb0a99b, M.CONCRETE); D.cyl(0, 0, 0.1, 0.82, 0.34, 0.3, 14, LIME, M.STONE); D.cyl(0, 0, 0.8, 0.92, 0.3, 0.46, 16, LIME, M.CONCRETE, false); D.cyl(0, 0, 0.92, 0.95, 0.46, 0.46, 16, warm() ? 0x79b4bf : 0x9a948a, warm() ? M.POOL : 0);
  p.post(0, 0, 0.48, -0.2, 1.7);
  const pts: number[][] = [], r: number[] = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * Math.PI * 5.4, q = 0.24 * (1 - t) ** 0.8; pts.push([Math.cos(a) * q, 1.02 + t * 0.52, Math.sin(a) * q]); r.push(0.085 * (1 - t) + 0.02); }
  D.tube(pts, r, 9, B, G);
}

/** The print in the sidewalk on Roscoe Street, lying in front of number 1918, and what people leave beside it. */
export const RAT: [number, number] = [-2229, -2590.4];
export function rat(k: Kit) {
  const p = k.at(RAT[0], RAT[1], 0.3), y = p.under(0, 0), D = p.draw;
  p.board(0.95, 0.7, (c, W, H) => { // a rat with its legs spread, seen from above, pressed into the cement
    c.clearRect(0, 0, W, H);
    const draw = (col: string, s: number) => {
      c.save(); c.translate(W * 0.44, H / 2); c.scale(s, s); c.fillStyle = c.strokeStyle = col; c.lineCap = 'round';
      c.beginPath(); c.ellipse(0, 0, W * 0.2, H * 0.16, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(W * 0.22, 0, W * 0.1, H * 0.11, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(W * 0.27, -H * 0.08); c.lineTo(W * 0.37, 0); c.lineTo(W * 0.27, H * 0.08); c.fill();
      for (const e of [1, -1]) { c.beginPath(); c.arc(W * 0.2, e * H * 0.12, W * 0.035, 0, 7); c.fill(); c.lineWidth = W * 0.035; c.beginPath(); c.moveTo(W * 0.1, e * H * 0.1); c.lineTo(W * 0.16, e * H * 0.31); c.moveTo(-W * 0.12, e * H * 0.1); c.lineTo(-W * 0.2, e * H * 0.32); c.stroke(); c.lineWidth = W * 0.014; for (const f of [-1, 0, 1]) { c.beginPath(); c.moveTo(W * 0.16, e * H * 0.31); c.lineTo(W * (0.17 + f * 0.025), e * H * 0.38); c.moveTo(-W * 0.2, e * H * 0.32); c.lineTo(-W * (0.2 + f * 0.025), e * H * 0.39); c.stroke(); } }
      c.lineWidth = W * 0.022; c.beginPath(); c.moveTo(-W * 0.18, 0); c.bezierCurveTo(-W * 0.3, -H * 0.12, -W * 0.34, H * 0.16, -W * 0.42, 0); c.stroke(); c.restore();
    };
    draw('#efe8db', 1.05); draw('#8d857a', 1);
  }, 0, y + 0.025, 0, { lean: Math.PI / 2, px: 260, cut: true });
  // The coin the player leaves, and what others left: more coins, two candles, a plastic flower.
  const own = new Shape(); own.cyl(0, 0, 0, 0.009, 0.024, 0.024, 12, 0xe2b84f, G); const coin = solid(own), [cx, cy, cz] = p.world(-0.05, y + 0.03, 0.02); coin.position.set(cx - k.x, cy - k.y, cz - k.z); k.extra.push(coin); k.each.push(() => { coin.visible = !!k.g.store.data.counts['ext:coin']; });
  for (let i = 0; i < 11; i++) { const a = i * 2.1, r = 0.36 + 0.1 * ((i * 3) % 4) / 4; D.cyl(Math.cos(a) * r * 1.25, Math.sin(a) * r, y + 0.005, y + 0.014, 0.021, 0.021, 9, i % 3 ? 0xb9bcbd : 0xb87333, G); }
  for (const [x, z, h] of [[-0.62, -0.36, 0.16], [-0.72, -0.2, 0.11]]) { D.cyl(x, z, y, y + h, 0.035, 0.035, 9, 0xb53a3a, G); D.ball(x, y + h + 0.03, z, 0.012, 0.024, 0.012, 6, 0xffc45a, M.LAMP); }
  D.tube([[-0.6, y, 0.34], [-0.58, y + 0.16, 0.36]], [0.006, 0.005], 4, 0x3f7a44); D.ball(-0.58, y + 0.18, 0.36, 0.03, 0.02, 0.03, 7, 0xe2607f);
}

