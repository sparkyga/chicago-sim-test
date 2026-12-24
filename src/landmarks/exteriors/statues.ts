import { M } from '../../game/art';
import { person, type Dress } from './figures';
import { box, plinth, railing, warm, write, type Kit, type Place } from './kit';

export const BRONZE = 0x745a38, PATINA = 0x5c7a6a, GRANITE = 0xa19b92, ROSE = 0x9b7266, LIME = 0xd2c8b2;
const G = M.GLOSS;
const metal = (c: number): Dress => ({ skin: c, cloth: c, code: G });

/** Name cut into stone, dark on the stone's own colour. */
export const cut = (p: Place, t: string, w: number, h: number, x: number, y: number, z: number, stone: string, ink = '#4a443b', a = 0) => p.board(w, h, (c, W, H) => { box(c, 0, 0, W, H, stone); write(c, t, W / 2, H / 2, W * 0.92, H * 0.8, ink, { font: "Georgia, serif", weight: 700 }); }, x, y, z, { a });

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
