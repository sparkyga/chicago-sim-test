import { M } from '../../game/art';
import { U } from '../../render/materials';
import { bird, cloak, dog, horse, person, type Dress, type Pose } from './figures';
import { box, plinth, write, type Kit, type Place } from './kit';

export const BRONZE = 0x745a38, PATINA = 0x5c7a6a, GRANITE = 0xa19b92, ROSE = 0x9b7266, LIME = 0xd2c8b2;
const G = M.GLOSS;
/** Fountains run and boats are out while there are leaves on the trees. */
export const warm = () => U.uLeaf.value > 0.35;
const metal = (c: number): Dress => ({ skin: c, cloth: c, code: G });

/** Name cut into stone, dark on the stone's own colour. */
export const cut = (p: Place, t: string, w: number, h: number, x: number, y: number, z: number, stone: string, ink = '#4a443b', a = 0) => p.board(w, h, (c, W, H) => { box(c, 0, 0, W, H, stone); write(c, t, W / 2, H / 2, W * 0.92, H * 0.8, ink, { font: "Georgia, serif", weight: 700 }); }, x, y, z, { a });

/** Someone in the saddle of a horse of size `hk`. */
function rider(p: Place, hk: number, k: number, o: Partial<Pose>, d: Dress) { const h = (1.6 * hk) / k; person(p.draw, { k, hips: [-0.02, h, 0], chest: [0.02, h + 0.49, 0], rf: [0.22, h - 0.8, 0.36], lf: [0.22, h - 0.8, -0.36], rk: [1, 0.2, 0.7], lk: [1, 0.2, -0.7], ...o }, d); }

export function lincoln(k: Kit) {
  const p = k.at(1638, 818.5, -Math.PI / 2), D = p.draw;
  // Wide steps and a curved bench by the same architect.
  p.box(0.4, 0.12, 0, 9, 0.5, 11, 0xc4bdad, M.CONCRETE, 'b');
  plinth(p, 0, 0, 2.9, 3.6, 1.35, 0xb9b1a2);
  cut(p, 'LINCOLN', 2.2, 0.36, 1.82, 0.72, 0, '#b9b1a2');
  const R = 7.6, N = 16;
  for (let i = 0; i < N; i++) {
    const a = Math.PI * (0.62 + (0.76 * (i + 0.5)) / N), x = 2.2 + Math.cos(a) * R, z = Math.sin(a) * R, l = (Math.PI * 0.76 * R) / N + 0.06, t = a, c = Math.cos(t), s = Math.sin(t);
    p.frame(x, 0.35, z, -t);
    D.box(0, 0.22, 0, 0.62, 0.46, l, LIME, M.STONE, 'b'); D.box(0.34, 0.5, 0, 0.2, 1.1, l, LIME, M.STONE, 'b'); D.box(0.34, 1.08, 0, 0.3, 0.1, l + 0.02, 0xdad1bd, M.CONCRETE);
    p.frame();
    const q = (u: number, v: number): [number, number] => [x + c * u - s * v, z + s * u + c * v];
    p.block([q(-0.3, -l / 2), q(-0.3, l / 2), q(0.45, l / 2), q(0.45, -l / 2)], 0, 0.8); p.block([q(0.22, -l / 2), q(0.22, l / 2), q(0.45, l / 2), q(0.45, -l / 2)], 0.8, 1.5);
  }
  for (const s of [1, -1]) { const a = Math.PI * (1 + s * 0.38), x = 2.2 + Math.cos(a) * R, z = Math.sin(a) * R; D.ball(x, 1.62, z, 0.42, 0.42, 0.42, 12, BRONZE, G); p.column(x, z, 0.2, 1.3, 0.5, LIME, M.STONE); p.post(x, z, 0.42, 1, 2.1); }
  p.frame(0.35, 1.35, 0);
  person(D, { k: 2.05, chest: [0.03, 1.46, 0], look: [0.05, 0.42], rh: [-0.2, 0.98, 0.09], re: [-0.6, 0, 1], lh: [0.16, 1.32, -0.05], le: [0, -0.5, -1], lf: [0.2, 0, -0.1], rf: [-0.04, 0, 0.11] }, { ...metal(BRONZE), hem: 0.6, flare: 1.02, beard: true });
  // The chair he has just left.
  p.frame(-0.95, 1.35, 0);
  D.box(0, 0.5, 0, 1.0, 0.2, 1.3, BRONZE, G); D.box(-0.42, 1.3, 0, 0.2, 1.5, 1.3, BRONZE, G); for (const s of [1, -1]) { D.box(0, 0.45, s * 0.6, 1.0, 0.9, 0.12, BRONZE, G); D.box(0.02, 0.95, s * 0.62, 1.0, 0.12, 0.2, BRONZE, G); }
  D.ball(-0.42, 2.12, 0, 0.14, 0.24, 0.34, 8, BRONZE, G);
}

export function fountainGirl(k: Kit) {
  const p = k.at(1707.1, 870.3, -0.96), D = p.draw;
  D.cyl(0, 0, -0.2, 0.12, 1.5, 1.45, 20, 0xb7afa0, M.CONCRETE);
  plinth(p, 0, 0, 0.95, 0.95, 1.45, ROSE);
  // A bowl on the front, and a spout that runs in the warm months.
  D.tube([[0.5, 0.78, 0], [0.78, 0.86, 0]], [0.12, 0.16], 10, ROSE); D.cyl(0.78, 0, 0.82, 0.96, 0.2, 0.3, 14, ROSE, 0, false); D.cyl(0.78, 0, 0.86, 0.91, 0.26, 0.26, 14, warm() ? 0x9cc7d2 : 0x8a8a86, warm() ? M.POOL : 0);
  p.post(0.78, 0, 0.28, 0, 1);
  p.frame(0, 1.45, 0);
  person(D, { k: 0.7, rh: [0.32, 1.12, 0.12], lh: [0.32, 1.12, -0.12], look: [0, 0.25], rf: [0.06, 0, 0.08], lf: [-0.04, 0, -0.08] }, { ...metal(BRONZE), hem: 0.42, flare: 1.25, long: true, bare: true, sleeve: 0 });
  D.cyl(0.25, 0, 0.74, 0.82, 0.05, 0.13, 12, BRONZE, G); D.ball(0.25, 0.8, 0, 0.11, 0.03, 0.11, 10, warm() ? 0x9cc7d2 : BRONZE, G);
}

/** The Bates fountain in front of the conservatory: herons among reeds, and boys with fish as big as they are. */
export function storks(k: Kit) {
  const p = k.at(1226.5, -306.9), D = p.draw, on = warm(), R = 5.8, N = 28;
  for (let i = 0; i < N; i++) {
    const a = ((i + 0.5) / N) * Math.PI * 2, l = (Math.PI * 2 * R) / N + 0.08;
    p.frame(Math.cos(a) * R, 0, Math.sin(a) * R, -a);
    D.box(0, 0.22, 0, 0.42, 0.74, l, 0xb9a99a, M.STONE, 'b'); D.box(0, 0.62, 0, 0.56, 0.1, l + 0.05, 0xc6b8a8, M.CONCRETE);
    const q = (u: number, v: number): [number, number] => [Math.cos(a) * (R + u) - Math.sin(a) * v, Math.sin(a) * (R + u) + Math.cos(a) * v];
    p.block([q(-0.25, -l / 2), q(-0.25, l / 2), q(0.25, l / 2), q(0.25, -l / 2)], -0.2, 0.67);
  }
  p.frame();
  D.cyl(0, 0, -0.1, on ? 0.42 : 0.1, R - 0.15, R - 0.15, 28, on ? 0x79b4bf : 0x9a948a, on ? M.POOL : M.CONCRETE);
  p.post(0, 0, 1.9, -0.2, 3);
  for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 1.3 + 0.5 * Math.sin(i * 2.3); D.ball(Math.cos(a) * r, 0.35, Math.sin(a) * r, 0.75, 0.42, 0.6, 7, 0x8a8175, M.ROCK); }
  // Reeds and cattails.
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.2 + 0.035 * i, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 1.7 + 0.9 * ((i * 7) % 10) / 10, e = 0.16; D.tube([[x, 0.4, z], [x + Math.cos(a) * e * 0.4, h * 0.6, z + Math.sin(a) * e * 0.4], [x + Math.cos(a) * e, h, z + Math.sin(a) * e]], [0.028, 0.024, 0.01], 4, PATINA, G); if (i % 3 === 0) D.tube([[x + Math.cos(a) * e, h - 0.02, z + Math.sin(a) * e], [x + Math.cos(a) * e, h + 0.26, z + Math.sin(a) * e]], [0.045, 0.04], 6, BRONZE, G); }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2, b = a + 1.05;
    p.frame(Math.cos(a) * 1.35, 0.7, Math.sin(a) * 1.35, -a);
    bird(D, p.thin, 1.75, PATINA, G, { leg: 0.42, wing: i === 0 ? 0.9 : 0.45, neck: [[0.18, 0.2, 0], [0.24, 0.44, 0], [0.16, 0.68, 0], [0.2, 0.76, 0]], bill: 0.24 });
    if (on) p.thin.tube([0, 1, 2, 3, 4, 5, 6, 7].map((j) => { const t = j / 7; return [0.75 + 2.3 * t, 2.0 + 1.4 * t - 3.65 * t * t, 0]; }), [0.02, 0.024, 0.028, 0.032, 0.036, 0.04, 0.046, 0.055], 5, 0xe8f4f6, G, false);
    // Boy and fish.
    p.post(Math.cos(b) * 1.85, Math.sin(b) * 1.85, 0.6, 0, 2); p.post(Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0.6, 0, 3);
    p.frame(Math.cos(b) * 1.75, 0.55, Math.sin(b) * 1.75, -b);
    person(D, { k: 0.62, hips: [0, 0.62, 0], chest: [0.1, 1.08, 0], rh: [0.42, 1.0, 0.2], lh: [0.42, 0.85, -0.2], look: [0.3, -0.1], rf: [0.25, 0, 0.2], lf: [-0.2, 0, -0.18] }, metal(PATINA));
    D.tube([[0.3, 0.12, 0.05], [0.42, 0.45, 0.02], [0.36, 0.85, 0], [0.5, 1.08, 0]], [[0.05, 0.1], [0.13, 0.19], [0.12, 0.16], [0.05, 0.05]], 8, PATINA, G); p.thin.quad([0.2, -0.08, 0.2], [0.42, 0.02, 0.05], [0.32, 0.16, 0.05], [0.2, 0.05, -0.18], PATINA, G);
  }
  p.frame();
}

export function goethe(k: Kit) {
  const p = k.at(944.1, -1399.9, -2.25), D = p.draw, K = 2.95;
  p.box(0.3, 0.1, 0, 9.5, 0.5, 9.5, 0xb5ada0, M.CONCRETE, 'b'); p.box(0.1, 0.45, 0, 6.6, 0.5, 6.6, 0xaea698, M.STONE, 'b');
  plinth(p, 0, 0, 3.9, 3.9, 2.9, GRANITE);
  cut(p, 'GOETHE', 2.8, 0.55, 1.99, 1.55, 0, '#a19b92');
  p.frame(-0.2, 2.9, 0);
  // One foot up on a rock, an eagle on the knee, a cloak over the shoulder.
  for (const [x, y, z, r] of [[1.2, 0.2, 0.45, 0.85], [0.75, 0.35, 0.85, 0.6], [1.5, 0.15, -0.05, 0.6], [1.1, 0.75, 0.5, 0.5]]) D.ball(x, y, z, r, r * 0.8, r, 6, 0x4f6b5d, M.ROCK);
  person(D, { k: K, hips: [0, 0.97, -0.03], chest: [0.02, 1.47, -0.02], look: [-0.25, 0.02], rf: [0.42, 0.38, 0.15], lf: [-0.05, 0, -0.12], rh: [0.34, 1.0, 0.3], re: [-0.8, 0, 1], lh: [0.02, 0.98, -0.3], le: [-0.4, 0, -1] }, { ...metal(PATINA), bulk: 1.1 });
  cloak(p.thin, K, [-0.02, 1.47, 0], 0.12, PATINA, G, 0.36);
  p.frame(0.95, 2.9 + 0.86 * K, 0.42 * K * 0.95, 0.5);
  bird(D, p.thin, 1.7, PATINA, G, { leg: 0.12, neck: [[0.14, 0.22, 0], [0.18, 0.38, 0]], bill: 0.09, wing: 0.35, fat: 1.75 });
}

export function hamilton(k: Kit) {
  const p = k.at(959.1, -1301, -1.4), D = p.draw, gold = 0xe0ae3a;
  p.box(0, 0.12, 0, 7, 0.55, 7, 0x5a5552, M.CONCRETE, 'b');
  plinth(p, 0, 0, 2.5, 2.5, 3.1, 0x6e4b45, M.CONCRETE);
  cut(p, 'HAMILTON', 1.9, 0.3, 1.29, 1.9, 0, '#6e4b45', '#e0c27a');
  p.frame(0, 3.1, 0);
  person(D, { k: 2.2, look: [0.15, -0.02], lf: [0.22, 0, -0.1], rf: [-0.05, 0, 0.12], rh: [0.3, 1.0, 0.22], lh: [-0.05, 0.96, -0.24], le: [-0.5, 0, -1] }, { ...metal(gold), hem: 0.52, flare: 1.12 });
  D.tube([[0.62, 2.12, 0.42], [0.82, 2.3, 0.5]], [0.06, 0.06], 7, gold, G); // rolled paper
  D.ball(-0.16, 3.6, 0, 0.1, 0.16, 0.12, 7, gold, G); // hair tied back
}

/** The Alarm: an Ottawa family, the man standing, his wife seated with their child, the dog awake. */
export function alarm(k: Kit) {
  const p = k.at(1448.9, -1806.4, -2.58), D = p.draw, m = metal(BRONZE);
  p.box(0, 0.05, 0, 4.4, 0.4, 4.4, 0xaaa395, M.CONCRETE, 'b');
  plinth(p, 0, 0, 2.7, 2.7, 1.75, GRANITE);
  for (const [a, x, z] of [[0, 1.38, 0], [1.57, 0, -1.38], [3.14, -1.38, 0], [-1.57, 0, 1.38]]) { p.frame(x, 0, z, a); D.box(0, 0.95, 0, 0.05, 0.75, 1.7, 0x5b4a33, G); for (const u of [-0.5, 0, 0.45]) D.ball(0.04, 0.95, u, 0.04, 0.2, 0.12, 6, BRONZE, G); }
  p.frame(-0.25, 1.75, 0.45);
  person(D, { k: 1.28, look: [0.5, -0.05], rh: [0.3, 1.25, 0.34], lh: [0.05, 0.95, -0.26], rf: [0.2, 0, 0.12], lf: [-0.08, 0, -0.1] }, { ...m, long: true, hem: 0.74, flare: 1.0 });
  D.beam([0.38, 0.05, 0.44], [0.38, 2.6, 0.44], 0.05, BRONZE, G);
  p.frame(0.35, 1.75, -0.62, 0.3);
  person(D, { k: 1.15, hips: [0, 0.32, 0], chest: [0.06, 0.8, 0], look: [-0.4, 0.2], rf: [0.52, 0, 0.12], lf: [0.4, 0, -0.16], rh: [0.3, 0.55, 0.12], lh: [0.32, 0.5, -0.08] }, { ...m, long: true, hem: 0.08, flare: 1.35 });
  D.tube([[0.18, 0.46, -0.05], [0.34, 0.62, 0]], [0.13, 0.11], 8, BRONZE, G); D.ball(0.4, 0.75, 0.01, 0.085, 0.095, 0.08, 8, BRONZE, G);
  p.frame(0.72, 1.75, 0.55, 0.25); dog(D, 1.15, BRONZE, G, {});
  p.frame();
}

/** A Signal of Peace: a Sioux rider in a feathered bonnet, his staff held upright. */
export function signal(k: Kit) {
  const p = k.at(1542.4, -1465.3, -2.8), D = p.draw, T = p.thin, hk = 1.2, m = metal(PATINA);
  p.box(0, 0.05, 0, 6, 0.4, 4.2, 0xaaa395, M.CONCRETE, 'b');
  plinth(p, 0, 0, 3.5, 1.6, 2.3, ROSE);
  cut(p, 'A SIGNAL OF PEACE', 2.8, 0.26, 0, 1.4, 0.83, '#9b7266', '#3f2f2a', -Math.PI / 2); cut(p, 'A SIGNAL OF PEACE', 2.8, 0.26, 0, 1.4, -0.83, '#9b7266', '#3f2f2a', Math.PI / 2);
  p.frame(0, 2.3, 0);
  horse(D, hk, PATINA, G, { head: 0.15 });
  rider(p, hk, 1.18, { look: [0.1, -0.05], rh: [0.28, 2.55, 0.34], lh: [0.42, 1.95, -0.08] }, { ...m, sleeve: 1 });
  const h = 1.6 * hk + 0.71 * 1.18, x = 0.35, z = 0.4;
  D.beam([x, 1.2, z], [x, 4.6, z], 0.045, PATINA, G); for (let i = 0; i < 4; i++) T.quad([x, 4.55 - i * 0.2, z], [x - 0.34, 4.45 - i * 0.2, z + 0.03], [x - 0.36, 4.35 - i * 0.2, z + 0.03], [x, 4.38 - i * 0.2, z], PATINA, G);
  // Bonnet: a fan of feathers, and a trail down the back.
  for (let i = 0; i < 13; i++) { const a = -1.35 + (2.7 * i) / 12, c = Math.cos(a), s = Math.sin(a), y = h + 0.06; T.quad([-0.04, y + 0.1 * c, 0.1 * s - 0.03], [-0.04, y + 0.1 * c, 0.1 * s + 0.03], [-0.17, y + 0.42 * c, 0.42 * s + 0.045], [-0.17, y + 0.42 * c, 0.42 * s - 0.045], PATINA, G); }
  for (let i = 0; i < 7; i++) { const y = h - 0.05 - i * 0.16; T.quad([-0.17 - i * 0.02, y, -0.05], [-0.17 - i * 0.02, y, 0.05], [-0.3 - i * 0.02, y - 0.22, 0.13], [-0.3 - i * 0.02, y - 0.22, -0.13], PATINA, G); }
  p.frame();
}

/** Kwanusila the thunderbird: twelve metres of red cedar, carved and painted. */
export function totem(k: Kit) {
  const p = k.at(627.2, -3218.9, 0.55), D = p.draw, T = p.thin, wood = 0xa9643a, red = 0xb23a2b, black = 0x222426, white = 0xf0eadc, green = 0x3b7d6c;
  D.cyl(0, 0, -0.2, 0.35, 1.7, 1.6, 18, 0xb0a99b, M.CONCRETE); p.post(0, 0, 0.75, -0.2, 12); p.block([[0, -0.5], [1.05, -0.5], [1.05, 0.5], [0, 0.5]], 0, 2.4);
  D.cyl(0, 0, 0.3, 10.6, 0.68, 0.5, 14, wood, M.BOARDS);
  const eye = (y: number, r: number, z: number, x = 0.56) => { for (const s of [1, -1]) { D.ball(x, y, s * z, 0.09, r, r * 1.35, 10, white); D.ball(x + 0.06, y, s * z, 0.06, r * 0.55, r * 0.6, 8, black); D.box(x - 0.02, y + r * 1.35, s * z, 0.16, r * 0.4, r * 2.7, black); } };
  // Bottom: a sea monster with teeth.
  D.ball(0.25, 1.35, 0, 0.72, 0.95, 0.78, 14, red); eye(1.85, 0.17, 0.34, 0.78); D.box(0.78, 1.12, 0, 0.5, 0.2, 0.95, black); for (let i = 0; i < 6; i++) D.box(1.02, 1.12, -0.37 + i * 0.15, 0.05, 0.16, 0.09, white);
  for (const s of [1, -1]) { D.box(0.42, 0.62, s * 0.55, 0.62, 0.34, 0.24, green); T.quad([0.1, 1.9, s * 0.62], [0.35, 2.75, s * 0.95], [-0.25, 2.8, s * 0.85], [-0.3, 1.9, s * 0.62], green); }
  // Middle: a whale going down, and the man who rides it.
  D.ball(0.2, 3.7, 0, 0.66, 1.0, 0.68, 14, black); eye(3.35, 0.16, 0.32, 0.74); D.box(0.66, 2.95, 0, 0.42, 0.16, 0.8, white); D.box(0.72, 4.15, 0, 0.14, 0.6, 0.5, white);
  T.quad([-0.1, 5.0, 0.1], [0.05, 5.9, 1.25], [-0.15, 6.1, 1.2], [-0.2, 5.3, 0], black); T.quad([-0.1, 5.0, -0.1], [-0.2, 5.3, 0], [-0.15, 6.1, -1.2], [0.05, 5.9, -1.25], black);
  D.ball(0.25, 6.0, 0, 0.5, 0.62, 0.5, 12, wood); eye(6.12, 0.1, 0.2, 0.64); D.box(0.72, 5.82, 0, 0.1, 0.1, 0.34, red); D.box(0.78, 6.0, 0, 0.14, 0.18, 0.12, wood); for (const s of [1, -1]) D.tube([[0.1, 5.4, s * 0.5], [0.6, 5.2, s * 0.42], [0.75, 4.85, s * 0.2]], [0.13, 0.11, 0.09], 7, red);
  // Top: the thunderbird, wings open.
  D.ball(0.1, 8.0, 0, 0.62, 1.15, 0.64, 14, white); D.box(0.62, 7.9, 0, 0.16, 1.1, 0.6, red); D.box(0.7, 7.9, 0, 0.1, 0.7, 0.34, black);
  D.ball(0.12, 9.75, 0, 0.58, 0.68, 0.56, 14, green); eye(9.92, 0.15, 0.27, 0.6); D.tube([[0.55, 9.65, 0], [1.05, 9.6, 0], [1.3, 9.25, 0]], [0.22, 0.17, 0.04], 8, red);
  for (const s of [1, -1]) { D.tube([[0, 10.3, s * 0.3], [-0.02, 10.95, s * 0.52]], [0.12, 0.02], 6, black); D.tube([[0.25, 6.95, s * 0.28], [0.62, 6.75, s * 0.3]], [0.14, 0.1], 7, 0xd9a93a); }
  for (const s of [1, -1]) {
    p.board(3.3, 1.9, (c, W, H) => { // a wing: long feathers in three colours
      c.clearRect(0, 0, W, H); if (s < 0) { c.translate(W, 0); c.scale(-1, 1); }
      const f = ['#222426', '#f0eadc', '#b23a2b']; for (let i = 0; i < 9; i++) { c.fillStyle = f[i % 3]; c.beginPath(); const x = W * (0.12 + i * 0.1); c.moveTo(x, H * 0.12); c.lineTo(x + W * 0.09, H * 0.12); c.lineTo(x + W * 0.09, H * (0.98 - 0.055 * i)); c.lineTo(x + W * 0.045, H * (1 - 0.055 * i)); c.lineTo(x, H * (0.98 - 0.055 * i)); c.fill(); }
      box(c, 0, 0, W, H * 0.3, '#3b7d6c'); for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#f0eadc' : '#222426'; c.beginPath(); c.ellipse(W * (0.16 + i * 0.22), H * 0.15, W * 0.075, H * 0.09, 0, 0, 7); c.fill(); }
    }, 0.02, 8.55, s * 2.1, { key: `wing${s}`, cut: true }).board(3.3, 1.9, (c, W, H) => { box(c, 0, 0, W, H * 0.3, '#3b7d6c'); for (let i = 0; i < 9; i++) box(c, W * (0.02 + i * 0.1), H * 0.3, W * 0.09, H * (0.3 + 0.045 * i), i % 2 ? '#222426' : '#a9643a'); }, -0.02, 8.55, s * 2.1, { a: Math.PI });
  }
}

/** The self-portrait by Keith Haring at the AIDS Garden: a green figure cut from plate, nine metres tall, all thick strokes with round ends. */
export function haring(k: Kit) {
  const p = k.at(1314.4, -2115.5, 0), D = p.draw, S = 9.2, w = 0.2, col = 0x2fae4e, y0 = 0.3;
  const strokes: [number, number, number, number, number][] = [ // from, to, half width: shares of the height, seen from the lake
    [0.02, 0.87, 0.02, 0.875, 0.115], [0.02, 0.77, 0.0, 0.47, 0.092], [0.02, 0.69, 0.19, 0.66, 0.052], [0.19, 0.66, 0.25, 0.85, 0.05], [0.25, 0.85, 0.32, 0.87, 0.042], [0.0, 0.69, -0.17, 0.62, 0.052], [-0.17, 0.62, -0.3, 0.5, 0.048], [-0.3, 0.5, -0.34, 0.515, 0.04],
    [-0.03, 0.46, -0.1, 0.24, 0.068], [-0.1, 0.24, -0.12, 0.05, 0.056], [-0.12, 0.045, -0.2, 0.045, 0.045], [0.03, 0.45, 0.17, 0.34, 0.066], [0.17, 0.34, 0.14, 0.17, 0.054], [0.14, 0.17, 0.23, 0.155, 0.043],
  ];
  for (const [ax, ay, bx, by, r] of strokes) {
    const t = Math.atan2(by - ay, bx - ax), P: number[][] = [], N = 9;
    for (let i = 0; i <= N; i++) { const a = t - Math.PI / 2 + (Math.PI * i) / N; P.push([bx + Math.cos(a) * r, by + Math.sin(a) * r]); }
    for (let i = 0; i <= N; i++) { const a = t + Math.PI / 2 + (Math.PI * i) / N; P.push([ax + Math.cos(a) * r, ay + Math.sin(a) * r]); }
    const at = (q: number[], x: number) => [x, y0 + q[1] * S, -q[0] * S], n = P.length, m = [(ax + bx) / 2, (ay + by) / 2];
    for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; D.quad(at(m, w), at(m, w), at(a, w), at(b, w), col, G); D.quad(at(m, -w), at(m, -w), at(b, -w), at(a, -w), col, G); D.quad(at(a, -w), at(b, -w), at(b, w), at(a, w), 0x269641, G); }
  }
  D.cyl(0, 0, -0.2, 0.3, 4.2, 4.1, 28, 0xc9c2b4, M.CONCRETE);
  p.block([[-0.3, -2.6], [0.3, -2.6], [0.3, 2.3], [-0.3, 2.3]], 0, 9);
}
