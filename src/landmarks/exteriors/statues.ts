import { M } from '../../game/art';
import { C } from '../../world/classes';
import { bird, dog, horse, person, type Dress, type Pose } from './figures';
import { box, plinth, railing, warm, write, type Kit, type Place } from './kit';

export const BRONZE = 0x745a38, PATINA = 0x5c7a6a, GRANITE = 0xa19b92, ROSE = 0x9b7266, LIME = 0xd2c8b2;
const G = M.GLOSS;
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
  D.tube([[0.42, 0.6, 0], [0.76, 0.75, 0]], [0.14, 0.09], 10, ROSE); D.cyl(0.78, 0, 0.74, 0.82, 0.07, 0.2, 14, ROSE, 0, false); D.cyl(0.78, 0, 0.82, 0.96, 0.2, 0.3, 14, ROSE, 0, false); D.cyl(0.78, 0, 0.885, 0.91, 0.24, 0.258, 14, warm() ? 0x9cc7d2 : 0x8a8a86, warm() ? M.POOL : 0);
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

/** Goethe is not in this monument at all: an ideal young man in dark bronze, one foot on a rock and an eagle on his knee. */
export function goethe(k: Kit) {
  const p = k.at(944.1, -1399.9, -2.25), D = p.draw, K = 2.9, br = 0x6e4c3a, st = 0x6f7073, css = '#6f7073', d = { ...metal(br), bulk: 1.16, bare: true, sleeve: 0 };
  p.box(0.2, 0.05, 0, 7.6, 0.4, 7.6, st, M.CONCRETE, 'b'); p.box(0.1, 0.35, 0, 6.2, 0.4, 6.2, st, M.CONCRETE, 'b');
  p.box(0, 1.75, 0, 3.3, 3.2, 4.4, st, M.CONCRETE, 'b'); D.box(0, 0.75, 0, 3.6, 0.4, 4.7, st, M.CONCRETE, 'b'); D.box(0, 3.2, 0, 3.66, 0.34, 4.76, 0x7b7c7f, M.CONCRETE); D.box(0, 3.45, 0, 3.5, 0.2, 4.6, 0x7b7c7f);
  for (const s of [1, -1]) D.tube([[-1.8, 2.98, s * 2.3], [1.84, 2.98, s * 2.3]], [0.3, 0.3], 14, 0x7b7c7f); // scrolls
  D.box(1.67, 1.85, 0, 0.05, 1.6, 3.3, 0x808184, 0, 'k'); p.board(3.2, 1.5, (c, W, H) => { box(c, 0, 0, W, H, '#66676a'); ['TO', 'GOETHE', 'THE MASTER MIND OF THE', 'GERMAN PEOPLE', '1913'].forEach((t, i) => write(c, t, W / 2, H * (0.14 + i * 0.18), W * 0.84, H * (i === 1 ? 0.15 : 0.105), '#c98d6a', { font: 'Georgia, serif', weight: 700 })); }, 1.705, 1.85, 0, { px: 110 });
  cut(p, 'GOETHE', 2.4, 0.5, -1.67, 1.85, 0, css, '#33302e', Math.PI);
  p.post(0, 0, 1.3, 3.4, 9);
  p.frame(-0.45, 3.55, -0.1);
  D.ball(0.5, 0.02, 0.1, 1.7, 0.24, 1.7, 14, br, G, 0, 1); for (const [x, y, z, r, h] of [[1.15, 0.45, 0.85, 0.85, 0.75], [1.2, 0.95, 0.9, 0.66, 0.6], [0.85, 0.35, 0.45, 0.6, 0.6], [1.45, 0.4, 0.55, 0.55, 0.55]]) D.ball(x, y, z, r, h, r * 0.85, 7, br, G);
  // Right foot on the rock, right hand behind the eagle, left hand on the hip.
  person(D, { k: K, hips: [0, 0.98, -0.02], chest: [0.05, 1.47, 0], look: [-0.28, 0.12], rf: [0.42, 0.53, 0.28], lf: [0.02, 0, -0.14], rk: [1, 0.35, 0.25], rh: [0.36, 1.18, 0.24], re: [-0.7, -0.3, 1], lh: [0.03, 1.02, -0.2], le: [-0.35, 0, -1] }, d);
  for (let i = 0; i < 9; i++) { const a = i * 0.7; D.ball((0.075 + Math.cos(a) * 0.075) * K, 1.79 * K + ((i * 5) % 3) * 0.05, Math.sin(a) * 0.08 * K, 0.13, 0.11, 0.13, 6, br, G); } // curls
  D.tube([[0.12 * K, 1.0 * K, 0.1 * K], [0.02 * K, 0.95 * K, 0], [-0.12 * K, 0.95 * K, -0.08 * K]], [[0.17 * K, 0.1 * K], [0.18 * K, 0.13 * K], [0.12 * K, 0.1 * K]], 9, br, G); // cloth over the lap
  D.tube([[0.1 * K, 1.0 * K, 0.1 * K], [0.36 * K, 1.02 * K, 0.22 * K], [0.42 * K, 0.88 * K, 0.27 * K]], [0.1 * K, 0.1 * K, 0.05 * K], 8, br, G);
  D.tube([[0.1 * K, 1.55 * K, 0.1 * K], [0.06 * K, 1.57 * K, -0.08 * K], [-0.1 * K, 1.44 * K, -0.17 * K], [-0.17 * K, 1.1 * K, -0.2 * K], [-0.15 * K, 0.66 * K, -0.24 * K]], [[0.03 * K, 0.05 * K], [0.06 * K, 0.08 * K], [0.1 * K, 0.06 * K], [0.12 * K, 0.05 * K], [0.13 * K, 0.04 * K]], 9, br, G); // cloak
  // The eagle, wings shut, tail hanging out to the side.
  p.frame(0.72, 3.55 + 1.07 * K, 0.85, 1.95); const E = (pts: number[][], r: (number | [number, number])[], c = br) => D.tube(pts, r, 9, c, G);
  E([[-1.7, 0.02, 0], [-1.05, 0.26, 0], [-0.45, 0.52, 0], [0.05, 0.86, 0], [0.2, 1.16, 0]], [[0.1, 0.05], [0.24, 0.16], [0.4, 0.42], [0.34, 0.36], [0.17, 0.18]], 0x6a5142); for (const s of [1, -1]) { E([[0.02, 0.92, s * 0.26], [-0.55, 0.58, s * 0.4], [-1.3, 0.2, s * 0.2]], [[0.1, 0.24], [0.09, 0.3], [0.04, 0.1]], 0x634b3d); E([[-0.15, 0.4, s * 0.14], [-0.02, 0.0, s * 0.16]], [0.13, 0.07]); }
  D.ball(0.3, 1.36, 0, 0.2, 0.17, 0.16, 9, br, G); E([[0.42, 1.38, 0], [0.62, 1.34, 0], [0.68, 1.22, 0]], [0.08, 0.055, 0.015]);
  p.frame();
}

/** Hamilton: gilt all over, in a long open coat, on a plain block of dark red granite with a hedge round it. */
export function hamilton(k: Kit) {
  const p = k.at(959.1, -1301, -1.4), D = p.draw, gold = 0xe2b13c, st = 0x7a4f4a;
  p.box(0, 1.65, 0, 2.7, 3.7, 2.7, st, G, 'b');
  p.board(2.3, 0.86, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, 'ALEXANDER', W / 2, H * 0.27, W * 0.74, H * 0.32, '#e6c877', { font: 'Georgia, serif', weight: 700 }); write(c, 'HAMILTON', W / 2, H * 0.72, W * 0.66, H * 0.32, '#e6c877', { font: 'Georgia, serif', weight: 700 }); }, 1.365, 2.2, 0, { px: 120, cut: true });
  D.box(0, 3.56, 0, 1.6, 0.14, 1.5, gold, G);
  p.frame(0, 3.62, 0); const K = 2.15, q = (x: number, y: number, z: number) => [x * K, y * K, z * K];
  person(D, { k: K, look: [0.55, -0.04], lf: [0.16, 0, -0.13], rf: [-0.04, 0, 0.12], rh: [0.02, 0.9, 0.3], lh: [-0.1, 0.98, -0.24], le: [-0.6, 0, -1], re: [-1, 0, 0.6] }, metal(gold));
  // The coat hangs open: a skirt from the waist to the knee at the back and the sides.
  const N = 14, ring = (i: number, r: number, y: number) => { const a = 0.75 + (Math.PI * 2 - 1.5) * (i / N), f = r * (1 + 0.07 * Math.sin(i * 2.6)); return q(Math.cos(a) * f * 0.86, y, Math.sin(a) * f); };
  for (let i = 0; i < N; i++) for (const [a, b, u, v] of [[0.165, 0.235, 1.1, 0.8], [0.235, 0.29, 0.8, 0.5]]) p.thin.quad(ring(i + 1, a, u), ring(i, a, u), ring(i, b, v), ring(i + 1, b, v), gold, G);
  for (const s of [1, -1]) { D.tube([q(0.11, 1.5, s * 0.07), q(0.15, 1.25, s * 0.1), q(0.17, 0.85, s * 0.17)], [0.07, 0.08, 0.05], 6, gold, G); D.box(0.02 * K, 1.0 * K, s * 0.285 * K, 0.17, 0.2, 0.17, gold, G); }
  D.tube([q(0.1, 1.55, 0), q(0.14, 1.45, 0), q(0.145, 1.36, 0)], [0.1, 0.13, 0.05], 7, gold, G); D.ball(-0.14 * K, 1.63 * K, 0.05 * K, 0.11, 0.19, 0.13, 7, gold, G); for (const s of [1, -1]) D.ball(0.01 * K, 1.69 * K, s * 0.1 * K, 0.17, 0.12, 0.08, 7, gold, G);
  for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3; p.thin.quad(q(0.04, 0.88, 0.32), q(0.04, 0.88, 0.32), q(0.04 + Math.cos(a) * 0.19, 0.72 + Math.sin(a) * 0.15, 0.345), q(0.04 + Math.cos(a + 2.1) * 0.19, 0.72 + Math.sin(a + 2.1) * 0.15, 0.345), gold, G); } D.ball(0.04 * K, 0.72 * K, 0.35 * K, 0.17, 0.17, 0.12, 8, gold, G); // hat
  p.frame();
  // Clipped yew all round, low enough to look over.
  for (const [x, z, w, d] of [[2.9, 0, 0.9, 6.7], [-2.9, 0, 0.9, 6.7], [0, 2.9, 4.9, 0.9], [0, -2.9, 4.9, 0.9]]) { const g = p.under(x, z); p.box(x, g + 0.38, z, w, 0.9, d, 0x557a45, M.FOLIAGE, 'b'); }
}

/** The Alarm: an Ottawa man on his feet, listening, his wife on the ground with the child on a cradleboard, the dog up against him. Green
 *  bronze on a tall red-grey pedestal with four stone pictures. */
export function alarm(k: Kit) {
  const p = k.at(1448.9, -1806.4, -2.58), D = p.draw, gr = 0x4d7f6c, m = metal(gr), st = 0xaa9486, pale = 0xb8a497;
  p.box(0, 0.05, 0, 5, 0.4, 5, 0xaaa395, M.CONCRETE, 'b'); p.box(0, 0.4, 0, 3.9, 0.45, 3.9, st, M.CONCRETE, 'b');
  p.box(0, 1.5, 0, 3.0, 1.9, 3.0, st, M.CONCRETE, 'tb'); D.box(0, 0.8, 0, 3.24, 0.3, 3.24, pale, M.CONCRETE, 'b'); p.box(0, 2.62, 0, 3.16, 0.42, 3.16, pale, M.CONCRETE, 'b'); D.box(0, 2.92, 0, 3.5, 0.18, 3.5, pale); p.box(0, 3.08, 0, 3.9, 0.18, 3.9, st, M.CONCRETE); p.box(0, 3.32, 0, 2.5, 0.34, 2.5, st, M.CONCRETE, 'b');
  for (const e of [0, 1, 2, 3]) {
    const a = (e * Math.PI) / 2, x = Math.cos(a), z = -Math.sin(a);
    p.frame(x * 1.5, 0, z * 1.5, a); D.box(0.02, 1.62, 0, 0.08, 1.24, 2.2, 0x9a5c4c, 0, 'k'); for (const w of [-1.12, 1.12]) D.box(0.04, 1.62, w, 0.12, 1.4, 0.1, pale, 0, 'k'); for (let i = 0; i < 7; i++) D.tube([[0.06, 2.62, -1.23 + i * 0.41], [0.12, 2.62, -1.23 + i * 0.41]], [0.13, 0.13], 10, i % 2 ? st : 0xc3b1a4); p.frame();
    p.board(2.05, 1.08, (c, W, H) => { // cut into the stone: a pipe, a dance, trees, a hunt
      box(c, 0, 0, W, H, '#9a5c4c'); c.strokeStyle = c.fillStyle = '#e0c3b4'; c.lineWidth = W * 0.012; c.lineCap = 'round'; c.strokeRect(W * 0.03, H * 0.05, W * 0.94, H * 0.9);
      const man = (u: number, v: number, s: number, up: number) => { c.beginPath(); c.arc(u, v - s * 0.82, s * 0.11, 0, 7); c.fill(); c.beginPath(); c.moveTo(u, v - s * 0.7); c.lineTo(u, v - s * 0.32); c.lineTo(u - s * 0.16, v); c.moveTo(u, v - s * 0.32); c.lineTo(u + s * 0.18, v); c.moveTo(u, v - s * 0.6); c.lineTo(u + s * 0.26, v - s * (0.45 + up)); c.moveTo(u, v - s * 0.6); c.lineTo(u - s * 0.24, v - s * (0.4 + up)); c.stroke(); };
      c.beginPath(); c.moveTo(W * 0.08, H * 0.86); c.lineTo(W * 0.92, H * 0.86); c.stroke();
      if (e === 0) { man(W * 0.28, H * 0.86, H * 0.66, 0.1); man(W * 0.72, H * 0.86, H * 0.66, 0.1); c.beginPath(); c.moveTo(W * 0.4, H * 0.46); c.lineTo(W * 0.6, H * 0.42); c.stroke(); } else if (e === 1) for (let i = 0; i < 5; i++) man(W * (0.18 + i * 0.16), H * 0.86, H * 0.52, i % 2 ? 0.35 : 0.1);
      else if (e === 2) { for (let i = 0; i < 4; i++) { const u = W * (0.18 + i * 0.18); c.beginPath(); c.moveTo(u, H * 0.86); c.lineTo(u, H * 0.2); for (let j = 0; j < 4; j++) { const v = H * (0.28 + j * 0.13); c.moveTo(u, v); c.lineTo(u - W * 0.05, v + H * 0.08); c.moveTo(u, v); c.lineTo(u + W * 0.05, v + H * 0.08); } c.stroke(); } man(W * 0.85, H * 0.86, H * 0.4, 0.3); }
      else { man(W * 0.22, H * 0.86, H * 0.62, 0.15); c.beginPath(); c.arc(W * 0.33, H * 0.52, H * 0.2, -1.3, 1.3); c.moveTo(W * 0.3, H * 0.52); c.lineTo(W * 0.5, H * 0.5); c.stroke(); c.beginPath(); c.ellipse(W * 0.72, H * 0.56, W * 0.1, H * 0.1, 0, 0, 7); c.fill(); c.beginPath(); for (const u of [0.65, 0.68, 0.76, 0.79]) { c.moveTo(W * u, H * 0.6); c.lineTo(W * u, H * 0.86); } c.moveTo(W * 0.64, H * 0.5); c.lineTo(W * 0.6, H * 0.34); c.lineTo(W * 0.56, H * 0.2); c.moveTo(W * 0.6, H * 0.34); c.lineTo(W * 0.64, H * 0.2); c.stroke(); }
    }, x * 1.57, 1.62, z * 1.57, { a, px: 110 });
  }
  D.ball(0, 3.46, 0, 1.18, 0.2, 1.12, 12, gr, M.ROCK, 0, 1); p.post(0, 0, 0.9, 3.3, 6);
  p.frame(-0.12, 3.6, 0.1);
  person(D, { k: 1.38, look: [0.3, -0.05], rh: [0.2, 1.22, 0.1], lh: [0.12, 1.12, -0.16], re: [-0.2, -0.4, 1], rf: [0.14, 0, 0.11], lf: [-0.06, 0, -0.1] }, { ...m, long: true, hem: 0.42, flare: 0.98, bulk: 1.12 });
  D.beam([0.3, 0.9, 0.42], [0.14, 2.5, -0.02], 0.06, gr, G); D.tube([[-0.02, 2.05, 0], [-0.12, 1.5, 0], [-0.16, 0.7, 0], [-0.18, 0.12, 0]], [[0.2, 0.12], [0.24, 0.12], [0.27, 0.1], [0.3, 0.09]], 9, gr, G); // robe
  p.frame(0.3, 3.52, -0.72, 0.25);
  person(D, { k: 1.2, hips: [0, 0.3, 0], chest: [0.05, 0.79, 0], look: [-0.3, -0.05], rf: [0.46, 0, 0.14], lf: [0.36, 0, -0.2], rh: [0.3, 0.55, 0.12], lh: [0.32, 0.62, -0.08] }, { ...m, long: true, hem: 0.06, flare: 1.4 });
  D.box(0.4, 0.72, 0.02, 0.12, 0.72, 0.34, gr, G); D.ball(0.48, 0.98, 0.02, 0.1, 0.12, 0.1, 8, gr, G); D.tube([[0.47, 0.42, 0.02], [0.5, 0.84, 0.02]], [0.11, 0.13], 8, gr, G);
  p.frame(0.42, 3.52, 0.62, 0.9); dog(D, 1.5, gr, G, { shaggy: true });
  p.frame();
}

/** A Signal of Peace: a Sioux rider on a pony that stands quite still, his feathered spear held straight up. */
export function signal(k: Kit) {
  const p = k.at(1542.4, -1465.3, -2.8), D = p.draw, T = p.thin, hk = 1.12, gr = 0x4f8a78, m = metal(gr), st = 0x4a4647, lt = 0x5c5859;
  p.box(0, 0.0, 0, 5.4, 0.3, 4.0, 0x8f897e, M.CONCRETE, 'b');
  // Dark polished granite: a wide foot, a tall block, and a slope up to the bronze.
  const slope = (y0: number, y1: number, a: number, b: number, c: number, d: number) => { const v = (x: number, y: number, z: number) => [x, y, z]; for (const s of [1, -1]) { D.quad(v(-a * s, y0, b * s), v(a * s, y0, b * s), v(c * s, y1, d * s), v(-c * s, y1, d * s), lt, G); D.quad(v(a * s, y0, b * s), v(a * s, y0, -b * s), v(c * s, y1, -d * s), v(c * s, y1, d * s), lt, G); } };
  p.box(0, 0.5, 0, 3.5, 1.1, 2.1, st, M.ROCK, 'b'); slope(1.05, 1.25, 1.75, 1.05, 1.6, 0.9); p.box(0, 2.35, 0, 3.1, 2.3, 1.7, st, G, 'b'); slope(3.5, 3.85, 1.55, 0.85, 1.4, 0.62); D.box(0, 3.93, 0, 2.7, 0.2, 1.1, gr, G); p.block([[-1.4, -0.6], [1.4, -0.6], [1.4, 0.6], [-1.4, 0.6]], 3.4, 4.03);
  const plate = (c: CanvasRenderingContext2D, W: number, H: number) => { box(c, 0, 0, W, H, '#3f6a5e'); c.strokeStyle = '#8fb8a8'; c.lineWidth = W * 0.012; c.strokeRect(W * 0.03, H * 0.06, W * 0.94, H * 0.88); write(c, 'A SIGNAL OF PEACE', W / 2, H * 0.3, W * 0.82, H * 0.24, '#b9d8ca', { font: 'Georgia, serif', weight: 700 }); write(c, 'THE GIFT OF', W / 2, H * 0.56, W * 0.4, H * 0.12, '#b9d8ca', { font: 'Georgia, serif' }); write(c, 'LAMBERT TREE', W / 2, H * 0.78, W * 0.6, H * 0.18, '#b9d8ca', { font: 'Georgia, serif', weight: 700 }); };
  D.box(1.57, 2.6, 0, 0.05, 0.66, 1.16, 0x3f6a5e, 0, 'k'); p.board(1.12, 0.62, plate, 1.6, 2.6, 0, { px: 170 }); 
  p.frame(0, 4.03, 0);
  horse(D, hk, gr, G, { head: -0.25 }); D.tube([[1.5 * hk, 1.95 * hk, 0.09], [1.05 * hk, 1.62 * hk, 0.2], [0.5 * hk, 1.62 * hk, 0.16]], [0.018, 0.018, 0.018], 4, gr, G);
  rider(p, hk, 1.16, { look: [0.12, -0.12], rh: [0.24, 2.46, 0.28], re: [0.6, -0.2, 1], lh: [0.22, 1.5, -0.1] }, { ...m, sleeve: 0, bare: true, long: true });
  const x = 0.28, z = 0.325, h = 1.6 * hk + 0.71 * 1.16;
  D.beam([x, 2.1, z], [x, 4.7, z], 0.045, gr, G); D.tube([[x, 3.7, z], [x, 3.95, z], [x, 4.2, z]], [[0.03, 0.03], [0.09, 0.04], [0.03, 0.03]], 6, gr, G); D.tube([[x, 4.35, z], [x, 4.62, z], [x, 4.8, z]], [[0.03, 0.03], [0.075, 0.03], [0.02, 0.02]], 6, gr, G);
  // The bonnet lies back over the shoulders.
  for (let i = 0; i < 11; i++) { const a = -1.35 + (2.7 * i) / 10, c = Math.cos(a), s = Math.sin(a), y = h + 0.05; T.quad([-0.02, y + 0.1 * c, 0.1 * s - 0.03], [-0.02, y + 0.1 * c, 0.1 * s + 0.03], [-0.34, y + 0.2 * c - 0.02, 0.22 * s + 0.045], [-0.34, y + 0.2 * c - 0.02, 0.22 * s - 0.045], gr, G); }
  for (let i = 0; i < 6; i++) { const y = h - 0.1 - i * 0.16; T.quad([-0.17 - i * 0.02, y, -0.05], [-0.17 - i * 0.02, y, 0.05], [-0.28 - i * 0.02, y - 0.24, 0.12], [-0.28 - i * 0.02, y - 0.24, -0.12], gr, G); }
  for (const s of [1, -1]) for (let i = 0; i < 5; i++) T.quad([-0.02 - i * 0.07, 1.55, s * 0.4], [0.05 - i * 0.07, 1.55, s * 0.4], [0.03 - i * 0.07, 1.1 - (i % 2) * 0.12, s * 0.47], [-0.04 - i * 0.07, 1.1 - (i % 2) * 0.12, s * 0.47], gr, G); // fringe of the saddle cloth
  p.frame();
}

/** Kwanusila the thunderbird: twelve metres of red cedar in black, white, red and green, behind an iron fence. */
export function totem(k: Kit) {
  const p = k.at(627.2, -3218.9, 0.55), D = p.draw, T = p.thin, red = 0xa63a2e, black = 0x26282a, white = 0xeeeae0, green = 0x3f8570, brown = 0x6a4c38, gold = 0xd9a032, WD = M.BOARDS;
  D.cyl(0, 0, -0.2, 0.18, 3.1, 3.0, 24, 0xc3bbab, M.CONCRETE); p.post(0, 0, 0.75, -0.2, 12);
  // A painted sheet bent round the front of the pole, `w` radians wide.
  const wrap = (y0: number, y1: number, r0: number, r1: number, w: number, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void, key: string) => { const n = 6, h = y1 - y0, m = (r0 + r1) / 2; for (let i = 0; i < n; i++) { const a = w / 2 - (w * (i + 0.5)) / n, f = 2 * m * Math.tan(w / n / 2) + 0.012; p.board(f, h, (c, W, H) => { c.translate(-W * i, 0); draw(c, W * n, H); }, Math.cos(a) * m + 0.012, (y0 + y1) / 2, -Math.sin(a) * m * 1, { a, lean: Math.atan2(r0 - r1, h), px: 90, key: `${key}${i}` }); } };
  type P2 = CanvasRenderingContext2D; const shape = (c: P2, col: string, pts: number[], W: number, H: number, flip = true) => { for (const s of flip ? [0, 1] : [0]) { c.save(); if (s) { c.translate(W, 0); c.scale(-1, 1); } c.fillStyle = col; c.beginPath(); c.moveTo(pts[0] * W, pts[1] * H); for (let i = 2; i < pts.length; i += 4) c.quadraticCurveTo(pts[i] * W, pts[i + 1] * H, pts[i + 2] * W, pts[i + 3] * H); c.closePath(); c.fill(); c.restore(); } };
  const eye = (c: P2, u: number, v: number, r: number, W: number, H: number, ring = '#eeeae0') => { for (const s of [u, 1 - u]) { const e = (q: number, col: string, k2 = 0.75) => { c.fillStyle = col; c.beginPath(); c.ellipse(s * W, v * H, r * q * W, r * q * k2 * W, s < 0.5 ? 0.25 : -0.25, 0, 7); c.fill(); }; e(1.45, '#26282a'); e(1.2, ring); e(0.75, '#26282a', 1); e(0.25, '#eeeae0', 1); } };
  // The sea monster at the foot: green brows, red lips, a row of teeth.
  D.cyl(0, 0, 0.18, 2.3, 0.72, 0.72, 18, black, WD); D.cyl(0, 0, 2.22, 2.34, 0.75, 0.75, 18, white);
  wrap(0.62, 2.22, 0.73, 0.73, 3.1, (c, W, H) => { box(c, 0, 0, W, H, '#26282a'); shape(c, '#eeeae0', [0.06, 0.08, 0.3, -0.02, 0.5, 0.2, 0.3, 0.5, 0.08, 0.42], W, H); shape(c, '#3f8570', [0.1, 0.14, 0.3, 0.08, 0.44, 0.26, 0.3, 0.44, 0.12, 0.36], W, H); eye(c, 0.28, 0.33, 0.07, W, H); shape(c, '#a63a2e', [0.4, 0.44, 0.5, 0.36, 0.5, 0.52, 0.46, 0.56, 0.4, 0.54], W, H); box(c, W * 0.08, H * 0.6, W * 0.84, H * 0.3, '#a63a2e'); box(c, W * 0.12, H * 0.66, W * 0.76, H * 0.18, '#26282a'); for (let i = 0; i < 9; i++) { box(c, W * (0.135 + i * 0.083), H * 0.665, W * 0.06, H * 0.08, '#eeeae0'); box(c, W * (0.135 + i * 0.083), H * 0.755, W * 0.06, H * 0.08, '#eeeae0'); } }, 'tm');
  D.tube([[0.66, 1.5, 0], [0.92, 1.38, 0]], [0.18, 0.12], 8, red);
  // The whale, head down: long face with green eyes, white spots up the body, two fins and a man on its back.
  D.cyl(0, 0, 2.34, 5.2, 0.66, 0.78, 18, black, WD, false); D.cyl(0, 0, 5.2, 10.4, 0.7, 0.55, 18, black, WD);
  wrap(2.4, 5.1, 0.67, 0.775, 3.0, (c, W, H) => { box(c, 0, 0, W, H, '#26282a'); shape(c, '#eeeae0', [0.03, 0.12, 0.3, 0.1, 0.42, 0.42, 0.44, 0.8, 0.3, 0.97, 0.1, 0.9, 0.03, 0.12], W, H); shape(c, '#26282a', [0.06, 0.16, 0.28, 0.15, 0.38, 0.42, 0.2, 0.5, 0.07, 0.42], W, H); shape(c, '#3f8570', [0.09, 0.19, 0.26, 0.18, 0.35, 0.4, 0.2, 0.46, 0.09, 0.39], W, H); eye(c, 0.22, 0.31, 0.06, W, H); shape(c, '#3f8570', [0.09, 0.52, 0.2, 0.56, 0.3, 0.72, 0.3, 0.86, 0.2, 0.86, 0.1, 0.8, 0.09, 0.52], W, H); shape(c, '#a63a2e', [0.16, 0.8, 0.26, 0.72, 0.38, 0.82, 0.38, 0.92, 0.24, 0.93], W, H); eye(c, 0.34, 0.87, 0.028, W, H); }, 'wh');
  for (const [i, y] of [5.75, 6.75, 7.85, 8.95].entries()) for (const s of [0.62, -0.62]) { const r = 0.7 - ((y - 5.2) / 5.2) * 0.15; p.board(0.36, 0.46, (c, W, H) => { c.clearRect(0, 0, W, H); c.fillStyle = '#eeeae0'; c.beginPath(); c.ellipse(W / 2, H / 2, W * 0.48, H * 0.48, 0, 0, 7); c.fill(); }, Math.cos(s) * r + 0.03, y + (i ? 0 : 0.05), -Math.sin(s) * r * 1.02, { a: s, cut: true, key: 'spot', px: 110 }); }
  for (const s of [1, -1]) { D.tube([[0.1, 5.25, s * 0.6], [0.12, 5.75, s * 0.85]], [[0.16, 0.1], [0.12, 0.08]], 7, red); D.beam([0.12, 5.7, s * 0.82], [0.12, 8.35, s * 1.95], 0.17, black); D.beam([0.21, 5.75, s * 0.84], [0.21, 8.3, s * 1.93], 0.12, white); }
  D.ball(0.68, 5.5, 0, 0.2, 0.27, 0.26, 10, brown); D.ball(0.8, 5.52, 0, 0.13, 0.17, 0.17, 8, white); D.box(0.91, 5.44, 0, 0.05, 0.07, 0.16, red); for (const s of [1, -1]) D.box(0.91, 5.58, s * 0.08, 0.05, 0.05, 0.06, black);
  p.frame(0.66, 5.95, 0); person(D, { k: 1.02, hips: [0.06, 0.98, 0], chest: [0.12, 1.42, 0], rh: [0.3, 1.2, 0.02], lh: [0.24, 1.42, -0.3], le: [0.2, -0.6, -1], rf: [0.1, 0.02, 0.24], lf: [0.12, 0.42, -0.5], lk: [0.4, -0.2, -1], look: [0, 0] }, { skin: brown, cloth: brown, hair: black, code: WD, bare: true, sleeve: 0 }); D.box(0.27, 1.72, 0, 0.05, 0.22, 0.2, white); for (const s of [1, -1]) D.box(0.3, 1.77, s * 0.05, 0.03, 0.05, 0.07, green); D.box(0.31, 1.65, 0, 0.03, 0.05, 0.12, red); p.frame();
  // The flukes of the whale spread under the bird's feet.
  D.cyl(0, 0, 10.4, 10.7, 0.56, 0.6, 16, white, 0, false);
  for (const s of [1, -1]) { D.tube([[0.1, 10.35, s * 0.18], [0.14, 11.1, s * 0.62], [0.1, 12.0, s * 1.02]], [[0.38, 0.2], [0.42, 0.22], [0.24, 0.14]], 9, white); D.tube([[0.28, 10.55, s * 0.24], [0.4, 11.1, s * 0.63], [0.24, 11.75, s * 0.96]], [[0.22, 0.16], [0.27, 0.18], [0.15, 0.1]], 8, s > 0 ? red : red); D.ball(0.56, 11.12, s * 0.64, 0.1, 0.3, 0.2, 10, green); D.ball(0.64, 11.12, s * 0.64, 0.05, 0.13, 0.09, 8, black); D.tube([[0.1, 11.95, s * 1.0], [0.1, 12.22, s * 1.08]], [0.16, 0.1], 7, gold); }
  D.ball(0.42, 10.95, 0, 0.12, 0.34, 0.13, 8, red);
  // The thunderbird itself.
  const up = 11.55; D.cyl(0, 0, 10.6, up + 0.2, 0.42, 0.36, 14, white, 0, false);
  for (const s of [1, -1]) { D.tube([[0.14, up, s * 0.26], [0.16, up + 0.75, s * 0.28]], [0.19, 0.27], 9, white); for (let i = 0; i < 3; i++) D.box(0.39, up + 0.2 + i * 0.2, s * 0.28, 0.05, 0.05, 0.3, black); D.box(0.42, up - 0.02, s * 0.28, 0.34, 0.13, 0.32, gold); }
  D.tube([[0, up + 0.6, 0], [0.02, up + 1.0, 0], [0.02, up + 1.6, 0], [0, up + 1.95, 0]], [[0.44, 0.52], [0.52, 0.42], [0.5, 0.42], [0.34, 0.32]], 14, white);
  p.board(0.86, 0.92, (c, W, H) => { box(c, 0, 0, W, H, '#eeeae0'); box(c, W * 0.06, H * 0.06, W * 0.88, H * 0.3, '#a63a2e'); box(c, W * 0.42, 0, W * 0.16, H * 0.22, '#d9a032'); for (const x of [0.1, 0.54]) { box(c, W * x, H * 0.44, W * 0.36, H * 0.24, '#26282a'); box(c, W * (x + 0.04), H * 0.48, W * 0.28, H * 0.16, '#3f8570'); } box(c, W * 0.06, H * 0.76, W * 0.88, H * 0.2, '#a63a2e'); }, 0.46, up + 1.25, 0, { px: 110 });
  D.ball(0.04, up + 2.3, 0, 0.36, 0.42, 0.34, 14, white); D.ball(0.0, up + 2.46, 0, 0.35, 0.34, 0.35, 12, black, 0, 0.1, 1);
  D.tube([[0.28, up + 2.36, 0], [0.56, up + 2.32, 0], [0.7, up + 2.1, 0], [0.66, up + 1.96, 0]], [0.18, 0.16, 0.09, 0.02], 9, gold); for (const s of [1, -1]) { D.ball(0.29, up + 2.42, s * 0.2, 0.08, 0.09, 0.13, 8, green); D.ball(0.34, up + 2.42, s * 0.2, 0.06, 0.045, 0.055, 7, black); D.tube([[0, up + 2.6, s * 0.17], [-0.02, up + 2.9, s * 0.3], [0.02, up + 3.05, s * 0.4]], [0.1, 0.07, 0.015], 6, black); }
  for (const s of [1, -1]) { // a wing: ovals of green and red along the arm, white-tipped feathers below
    const wing = (c: P2, W: number, H: number) => { c.clearRect(0, 0, W, H); if (s < 0) { c.translate(W, 0); c.scale(-1, 1); } const top = (x: number) => H * (0.1 + 0.24 * x * x), low = (x: number) => H * (0.95 - 0.12 * x - 0.5 * Math.max(0, x - 0.72)); c.fillStyle = '#26282a'; c.beginPath(); c.moveTo(0, top(0)); for (let i = 0; i <= 20; i++) c.lineTo((W * i) / 20, top(i / 20)); for (let i = 20; i >= 0; i--) c.lineTo((W * i) / 20, low(i / 20)); c.fill(); for (let i = 0; i < 13; i++) { const a = (i + 0.12) / 13, b = (i + 0.88) / 13; c.fillStyle = '#eeeae0'; c.beginPath(); c.moveTo(a * W, H * (0.56 + 0.12 * a)); c.lineTo(b * W, H * (0.56 + 0.12 * b)); c.lineTo(b * W, low(b) - H * 0.03); c.lineTo(a * W, low(a) - H * 0.03); c.fill(); c.fillStyle = i % 2 ? '#a63a2e' : '#26282a'; c.fillRect((a + 0.014) * W, H * (0.6 + 0.12 * a), (b - a - 0.028) * W, low(a) - H * (0.75 + 0.12 * a)); } for (let i = 0; i < 4; i++) { const u = 0.13 + i * 0.23, y = top(u) + H * 0.17; for (const [q, col] of [[1, '#eeeae0'], [0.82, i % 2 ? '#a63a2e' : '#3f8570'], [0.36, '#26282a']] as [number, string][]) { c.fillStyle = col; c.beginPath(); c.ellipse(u * W, y, W * 0.095 * q, H * 0.12 * q, 0.1, 0, 7); c.fill(); } } };
    p.board(3.1, 1.1, wing, 0.1, up + 1.45, s * -1.95, { key: `kw${s}`, cut: true, px: 110 }).board(3.1, 1.1, (c, W, H) => { if (s > 0) { c.translate(W, 0); c.scale(-1, 1); } wing(c, W, H); if (s < 0) return; }, -0.02, up + 1.45, s * -1.95, { a: Math.PI, key: `kwb${s}`, cut: true, px: 110 });
    void T;
  }
  // The fence keeps people off the paint.
  const F = 2.75; for (const [ax, az, bx, bz] of [[F, -F, F, F], [F, F, -F, F], [-F, F, -F, -F], [-F, -F, F, -F]]) railing(p, [[ax, az], [bx, bz]], 1.25, 0x4a3b33);
}

/** The self-portrait by Keith Haring at the AIDS Garden: a green figure cut from plate, nine metres tall, all thick strokes with round ends. */
export function haring(k: Kit) {
  const p = k.at(1314.4, -2115.5, 0), D = p.draw, S = 9.2, w = 0.2, col = 0x46b85c, y0 = 0.3;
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
D.cyl(0, 0, -0.2, 0.3, 3.4, 3.3, 28, 0xc9c2b4, M.CONCRETE);
  p.block([[-0.3, -2.6], [0.3, -2.6], [0.3, 2.3], [-0.3, 2.3]], 0, 9);
  // Bands of coloured concrete run out from it like rays, across the lawn and the oval walk. Boulders and ledges stand for the rocks that were here.
  const g = (x: number, z: number, e = 0.05) => [x, p.under(x, z) + e, z], W = k.g.world, hard = (x: number, z: number) => { const [X, , Z] = p.world(x, 0, z), c = W.classAt(X, Z); return c === C.PLAZA || c === C.PATH || c === C.SIDEWALK || c === C.PAVED; };
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2 + 0.05, c = Math.cos(a), n = Math.sin(a), h = [0xc9806a, 0xd8b06c, 0x8fb7a6, 0xb7a3bd][i % 4], w = 0.032;
    for (let q = 3.6; q < 19; q += 1.1) { const e = q + 1.1, m = q + 0.55; if (q > 5.4 && !hard(c * m, n * m)) continue; D.quad(g((c - n * w) * q, (n + c * w) * q), g((c - n * w) * e, (n + c * w) * e), g((c + n * w) * e, (n - c * w) * e), g((c + n * w) * q, (n - c * w) * q), h, M.CONCRETE); }
  }
  for (const [a, q, r] of [[0.5, 9.2, 0.7], [1.35, 8.1, 0.5], [2.2, 9.4, 0.85], [3.05, 8.3, 0.6], [3.9, 9.3, 0.75], [4.85, 8.2, 0.55], [5.7, 9.4, 0.7]]) { const x = Math.cos(a) * q, z = Math.sin(a) * q, y = p.under(x, z); p.frame(x, y, z, a * 2.7); D.box(0, r * 0.3, 0, r * 2.4, r * 0.8, r * 1.3, 0xb9b3a5, M.ROCK, 'b'); D.box(r * 0.25, r * 0.85, 0.05, r * 1.6, r * 0.45, r * 1.05, 0xaaa496, M.ROCK, 'b'); p.bump(-r * 1.2, r * 1.2, -r * 0.65, r * 0.65, -0.3, r); p.frame(); }
}
