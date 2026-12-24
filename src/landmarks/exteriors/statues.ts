import { M } from '../../game/art';
import { bird, person, type Dress } from './figures';
import { box, plinth, railing, warm, write, type Kit, type Place } from './kit';

export const BRONZE = 0x745a38, PATINA = 0x5c7a6a, GRANITE = 0xa19b92, ROSE = 0x9b7266, LIME = 0xd2c8b2;
const G = M.GLOSS;
const metal = (c: number): Dress => ({ skin: c, cloth: c, code: G });

/** Name cut into stone, dark on the stone's own colour. */
export const cut = (p: Place, t: string, w: number, h: number, x: number, y: number, z: number, stone: string, ink = '#4a443b', a = 0) => p.board(w, h, (c, W, H) => { box(c, 0, 0, W, H, stone); write(c, t, W / 2, H / 2, W * 0.92, H * 0.8, ink, { font: "Georgia, serif", weight: 700 }); }, x, y, z, { a });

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

/** Kwanusila the thunderbird: twelve metres of red cedar in black, white, red and green, behind an iron fence. */
export function totem(k: Kit) {
  const p = k.at(627.2, -3218.9, 0.55), D = p.draw, red = 0xa63a2e, black = 0x26282a, white = 0xeeeae0, green = 0x3f8570, brown = 0x6a4c38, gold = 0xd9a032, WD = M.BOARDS;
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
  // The wings: eyes along the arm, slanted feathers below them, and a fan of long ones with white tips that curves up to the point.
  const wing = (c: P2, W: number, H: number) => {
    const B = '#26282a', K = '#eeeae0', RD = '#a63a2e', GN = '#3f8570', m = W / 2.5, cx = W * 0.55, cy = H * 0.34, rx = W * 0.445, ry = H * 0.61, on = (a: number, q: number): [number, number] => [cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q], poly = (col: string, p: [number, number][]) => { c.fillStyle = col; c.beginPath(); p.forEach(([x, y], n) => (n ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
    c.clearRect(0, 0, W, H); poly(B, [[0, H * 0.02], [W * 0.32, H * 0.03], [W * 0.62, H * 0.1], [W * 0.995, H * 0.3], ...Array.from({ length: 13 }, (_, n) => on(0.02 + (n / 12) * 1.56, 1.0)), [0, H * 0.96]]);
    poly(K, [[W * 0.012, H * 0.07], [W * 0.32, H * 0.08], [W * 0.6, H * 0.15], [W * 0.9, H * 0.29], [W * 0.56, H * 0.36], [W * 0.012, H * 0.42]]); poly(RD, [[W * 0.02, H * 0.1], [W * 0.11, H * 0.1], [W * 0.1, H * 0.36], [W * 0.02, H * 0.38]]); poly(RD, [[W * 0.6, H * 0.19], [W * 0.86, H * 0.29], [W * 0.62, H * 0.31]]);
    for (const [u, y] of [[0.225, 0.23], [0.43, 0.245]]) for (const [q, col] of [[1, B], [0.84, GN], [0.42, B], [0.24, GN]] as [number, string][]) { c.fillStyle = col; c.beginPath(); c.roundRect((u - 0.093 * q) * W, (y - 0.12 * q) * H, 0.186 * q * W, 0.24 * q * H, 0.09 * q * H); c.fill(); }
    poly(K, [[W * 0.012, H * 0.47], [W * 0.14, H * 0.46], [W * 0.13, H * 0.91], [W * 0.012, H * 0.91]]); poly(GN, [[W * 0.025, H * 0.5], [W * 0.125, H * 0.49], [W * 0.11, H * 0.74], [W * 0.025, H * 0.78]]);
    for (let n = 0; n < 6; n++) { const x = W * (0.155 + n * 0.073), w = W * 0.06, d = 0.12 * m * 0.4; poly(K, [[x, H * 0.45], [x + w, H * 0.44], [x + w + d, H * 0.88], [x + w * 0.5 + d, H * 0.925], [x + d, H * 0.88]]); poly(n % 2 ? GN : RD, [[x + w * 0.12, H * 0.47], [x + w * 0.88, H * 0.46], [x + w * 0.86 + d * 0.5, H * 0.66], [x + w * 0.5 + d * 0.5, H * 0.69], [x + w * 0.14 + d * 0.5, H * 0.66]]); }
    for (let n = 0; n < 10; n++) { const a = 0.05 + n * 0.149, b = a + 0.118, e = a + 0.059; poly(K, [on(a, 0.62), on(b, 0.62), on(b, 0.92), on(e, 0.965), on(a, 0.92)]); poly(RD, [on(a, 0.36), on(b, 0.36), on(b, 0.58), on(a, 0.58)]); if (n < 8) poly(n % 2 ? K : GN, [on(a, 0.16), on(b, 0.16), on(b, 0.33), on(a, 0.33)]); poly(B, [on(e - 0.008, 0.66), on(e + 0.008, 0.66), on(e + 0.008, 0.9), on(e - 0.008, 0.9)]); }
  };
  // Seen from the front the reader's right is where z gets smaller; the picture is drawn for that wing and mirrored for the other.
  for (const s of [1, -1]) for (const back of [0, 1]) p.board(2.5, 1.0, (c, W, H) => { if ((s > 0) !== !!back) { c.translate(W, 0); c.scale(-1, 1); } wing(c, W, H); }, back ? -0.02 : 0.1, up + 1.2, s * 1.66, { a: back * Math.PI, key: `kw${s}${back}`, cut: true, px: 150 });
  for (const s of [1, -1]) p.board(0.44, 0.72, (c, W, H) => { box(c, 0, 0, W, H, '#eeeae0'); c.strokeStyle = '#26282a'; c.lineWidth = W * 0.045; for (let r = 0; r < 5; r++) for (let n = -1; n < 4; n++) { const x = W * ((n + (r % 2) * 0.5) / 3 + 0.17), y = H * (0.06 + r * 0.19); c.beginPath(); c.arc(x, y, W * 0.165, 0.15, Math.PI - 0.15); c.stroke(); } }, 0.45, up + 0.42, s * 0.28, { key: 'kwleg', px: 170 });
  // The fence keeps people off the paint.
  const F = 2.75; for (const [ax, az, bx, bz] of [[F, -F, F, F], [F, F, -F, F], [-F, F, -F, -F], [-F, -F, F, -F]]) railing(p, [[ax, az], [bx, bz]], 1.25, 0x4a3b33);
}
