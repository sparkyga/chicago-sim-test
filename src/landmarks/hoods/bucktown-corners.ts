import { M } from '../../game/art';
import { box, SANS, SERIF, write, type Kit } from '../exteriors/kit';
import { glaze } from '../exteriors/facade';
import { blooms } from '../exteriors/outdoors';
import { rnd } from '../exteriors/townhouses';
import * as P from './parts';

/** Corners of Bucktown where people have met for thirty years and more, after pictures in the neighborhood's news from 2014 to 2023. */
const B = M.BRICK, CUT = M.CONCRETE, G = M.GLOSS, IRON = 0x25282a;

/** Irazú on Milwaukee and Oakley: one low storey under a dark green awning that runs round the corner, planters of wood with lights strung over them, and a white sign on a pole. */
export function irazu(k: Kit) {
  const GRN = 0x1f3d33;
  for (const [a, b, c, d, from, to] of [[-2920.1, 498, -2906.6, 510.6, -9, 9], [-2905.4, 509.1, -2904.9, 485.5, -1, 11.5]] as const) {
    const p = k.wall(a, b, c, d), D = p.draw, z0 = Math.max(from, -Math.hypot(c - a, d - b) / 2 + 0.2), z1 = Math.min(to, Math.hypot(c - a, d - b) / 2 - 0.2), m = (z0 + z1) / 2, w = z1 - z0;
    p.thin.quad([0.05, 3.7, z1], [1.9, 2.75, z1], [1.9, 2.75, z0], [0.05, 3.7, z0], GRN, M.FABRIC); p.thin.quad([1.9, 2.45, z1], [1.9, 2.45, z0], [1.9, 2.75, z0], [1.9, 2.75, z1], GRN, M.FABRIC);
    glaze(D, 0.06, 0.9, 2.6, z0 + 0.5, z1 - 0.5, Math.round(w / 1.4), 1, { glass: 0x5d4a3a, bar: 0x7a3a24, lit: 0.95, seed: 3, wide: 0.12 }); D.box(0.05, 0.45, m, 0.1, 0.9, w - 0.6, 0x7a4a30, M.BOARDS, 'kb');
    const n = Math.round(w / 1.2); for (let i = 0; i <= n; i++) { const z = z0 + (w * i) / n; D.box(1.86, 2.36 - Math.sin((i % 4) / 4 * Math.PI) * 0.12, z, 0.07, 0.1, 0.07, 0xffe0a0, M.LAMP); }
    for (let i = 0, q = Math.floor(w / 3.4); i < q; i++) { const z = z0 + 1.2 + i * 3.4; p.box(1.75, 0.4, z, 0.5, 0.85, 2, 0x8a6238, M.BOARDS, 'b'); blooms(p, 1.75, 0.8, z, 0.5, 0.4, [0xe8b23a, 0xd9553a, 0xf0e6cf], i + 2, 8); D.beam([1.86, 0, z], [1.86, 2.5, z], 0.07, 0x3a4a40); }
  }
  const p = k.at(-2903.6, 511.8, -0.3), D = p.draw; D.box(0, 2.6, 0, 0.22, 5.4, 0.22, 0x26302b, 0, 'b'); p.post(0, 0, 0.16, 0, 5); p.box(0, 4.6, 1.35, 0.3, 1.5, 2.5, 0xf2f1ea); for (const s of [0, Math.PI]) p.board(2.4, 1.4, (c, W, H) => { box(c, 0, 0, W, H, '#f4f3ec'); write(c, 'IRAZÚ', W / 2, H * 0.36, W * 0.8, H * 0.44, '#2f8f3f', { font: SANS, weight: 900, italic: true, lit: true }); write(c, 'Costa Rican Dining', W / 2, H * 0.72, W * 0.8, H * 0.17, '#22282c', { font: SERIF, weight: 700 }); }, s ? -0.17 : 0.17, 4.6, 1.35, { a: s, key: 'irazu', px: 64 });
}

/** The old tavern in Dickens Avenue, a house of 1896: ivy up to the roof, the ground floor closed with dark red boards and two small windows. */
export function dickens(k: Kit) {
  const p = k.wall(-2256.9, 56.3, -2263.5, 56.4), D = p.draw, W = 3.25, RED = 0x5a2c3a; D.box(0.08, 1.7, 0, 0.16, 3.5, W * 2, RED, M.PLANKS, 'kb'); D.box(0.2, 3.5, 0, 0.4, 0.22, W * 2 + 0.1, 0x3f2029, 0, 'k');
  for (const z of [1.9, -1.9]) { D.box(0.18, 1.85, z, 0.06, 1.35, 1.5, 0x25282a, 0, 'k'); D.box(0.22, 1.85, z, 0.03, 1.15, 1.3, 0x2a3236, M.WINDOW, 'k'); } D.box(0.18, 1.25, 0, 0.06, 2.4, 1.05, 0x25201f, 0, 'kb'); D.box(0.22, 1.7, 0, 0.03, 0.6, 0.5, 0x2a3236, M.WINDOW, 'k'); D.box(0.4, 0.02, 0, 0.7, 0.2, 1.6, 0xb9b2a2, CUT, 'b');
  // Ivy in many small patches, thick at the foot and thin toward the roof, never over a window.
  for (let i = 0; i < 46; i++) { const r = (n: number) => rnd(i * 5.1 + n), y = 3.7 + r(1) ** 1.5 * 4.6, side = r(2) > 0.5 ? 1 : -1, z = y > 4.5 && y < 7.2 ? side * (1.75 + r(3) * 1.3) : (r(3) - 0.5) * 6, w = 0.5 + r(4) * 0.7, h = 0.4 + r(5) * 0.6, x = 0.05 + r(6) * 0.1; D.quad([x, y - h, z + w * 0.35], [x, y - h, z - w * 0.35], [x, y, z - w * 0.6], [x, y, z + w * 0.6], 0x4d7a3f, M.IVY); D.quad([x, y, z + w * 0.6], [x, y, z - w * 0.6], [x, y + h * 0.7, z - w * 0.2], [x, y + h * 0.7, z + w * 0.3], 0x55834a, M.IVY); }
}

/** The Corner Bar at Leavitt and Palmer: a door in the cut corner under a round brick turret, a yellow sign for cold beer on an iron arm, two blackboards. */
export function cornerBar(k: Kit) {
  const p = k.wall(-2721.1, -222.8, -2719.5, -224), D = p.draw, BR = 0x8a5a47; P.cornerTurret(p, { x: -0.55, z: 0, r: 1.75, y0: 3.7, y1: 7.7, floors: 1, top: 'flat', wall: BR, code: B, trim: 0xcdbf9f });
  D.box(0.05, 1.8, 0, 0.1, 3.6, 1.95, 0xb98a63, B, 'kb'); D.box(0.12, 1.3, 0, 0.06, 2.4, 1.05, 0x3d2c22, M.BOARDS, 'kb'); D.box(0.16, 1.65, 0, 0.03, 0.5, 0.4, 0x2a3236, M.WINDOW, 'k'); D.box(0.12, 2.85, 0, 0.06, 0.5, 1.05, 0x9fb0b0, G, 'k');
  D.beam([0.2, 4.5, 0], [3, 5.4, 0], 0.09, IRON); D.beam([0.2, 6.4, 0], [2.9, 5.4, 0], 0.04, IRON); p.box(2.25, 4.35, 0, 1.6, 1.5, 0.28, 0xe9c23a); for (const s of [1, -1]) p.board(1.5, 1.4, (c, W, H) => { box(c, 0, 0, W, H, '#edc63c'); c.fillStyle = '#2b57a0'; c.beginPath(); c.arc(W / 2, H * 0.36, H * 0.27, 0, 7); c.fill(); write(c, 'THE CORNER', W / 2, H * 0.36, W * 0.5, H * 0.12, '#ffffff', { font: SANS, weight: 900 }); write(c, 'COLD BEER', W / 2, H * 0.82, W * 0.86, H * 0.18, '#1f2224', { font: SANS, weight: 900 }); }, 2.25, 4.35, s * 0.155, { a: (-s * Math.PI) / 2, key: 'cb', px: 80 });
  for (const s of [1, -1]) p.board(0.55, 1.05, (c, W, H) => { box(c, 0, 0, W, H, '#1c1e1f'); ['BLOODY', 'MARYS', 'COFFEE', 'TO GO'].forEach((t, i) => write(c, t, W / 2, H * (0.17 + i * 0.22), W * 0.8, H * 0.14, ['#f3efe2', '#f0b93a', '#8fc7d6', '#e58a8a'][i], { weight: 700 })); }, 0.14, 0.85, s * 0.8, { key: 'chalk', px: 64 });
}

/** Le Bouchon on Damen: a shop front of green and red wood, a gilt name on the beam, a long box of flowers under the window, a green awning over the door. */
export function bouchon(k: Kit) {
  const p = k.wall(-2300.7, 272.7, -2300.8, 266.3), D = p.draw, W = 3.15, GRN = 0x24493d, RED = 0x6d2a2a; D.box(0.08, 1.75, 0, 0.16, 3.6, W * 2, GRN, 0, 'kb');
  D.box(0.24, 3.85, 0, 0.48, 0.75, W * 2 + 0.1, GRN, 0, 'k'); D.box(0.36, 3.42, 0, 0.72, 0.14, W * 2 + 0.2, 0x4f7f6d, 0, 'k'); D.box(0.36, 4.27, 0, 0.72, 0.12, W * 2 + 0.2, RED, 0, 'k'); p.board(5.4, 0.6, (c, w, h) => { box(c, 0, 0, w, h, '#24493d'); c.strokeStyle = '#cdb06a'; c.lineWidth = h * 0.05; c.strokeRect(h * 0.08, h * 0.08, w - h * 0.16, h * 0.84); write(c, 'LE BOUCHON', w / 2, h / 2, w * 0.8, h * 0.6, '#dcc07c', { font: SERIF, weight: 700 }); }, 0.495, 3.85, 0, { px: 64 });
  glaze(D, 0.18, 1.1, 3.25, -1.5, 1.55, 4, 2, { glass: 0x4a4038, bar: RED, lit: 1, seed: 4, wide: 0.09 }); D.box(0.19, 0.55, 0.02, 0.1, 0.9, 3.2, 0x2f5a4b, 0, 'k'); for (const z of [1.75, -1.7, 3, -3]) D.box(0.2, 1.7, z, 0.12, 3.3, 0.18, RED, 0, 'kb');
  D.box(0.18, 1.3, 2.38, 0.06, 2.5, 1, 0x1f2a26, 0, 'kb'); D.box(0.22, 1.6, 2.38, 0.03, 1.5, 0.7, 0x2a3236, M.WINDOW, 'k'); D.box(0.18, 1.3, -2.35, 0.06, 2.5, 1, RED, 0, 'kb'); D.box(0.22, 1.5, -2.35, 0.03, 1.9, 0.76, 0xb9c4c2, M.WINDOW, 'k');
  p.thin.quad([0.18, 3.2, 3], [0.95, 2.35, 3], [0.95, 2.35, 1.8], [0.18, 3.2, 1.8], 0x1f5c48, M.FABRIC); p.thin.quad([0.95, 2.1, 3], [0.95, 2.1, 1.8], [0.95, 2.35, 1.8], [0.95, 2.35, 3], 0x1f5c48, M.FABRIC);
  p.box(0.5, 0.72, 0.02, 0.4, 0.36, 3.1, 0x2f5a4b, 0); for (let i = 0; i < 5; i++) blooms(p, 0.5, 0.88, -1.25 + i * 0.63, 0.24, 0.32, [0xf0c04a, 0xe9e4da, 0xc9546a], i + 4);
}

/** A rooster in bold strokes on the black front at 2041 N Western: our own bird in the spirit of the one there. */
export function rooster(k: Kit) {
  const p = k.wall(-3090.96, 131.57, -3090.85, 137.49); p.draw.box(0.05, 5.1, 0, 0.1, 3.1, 5.7, 0x2f3033, 0, 'k');
  p.board(5.4, 2.9, (c, W, H) => { box(c, 0, 0, W, H, '#2f3033'); const C = ['#e8622c', '#f2b632', '#2f8f9a', '#f4ead2', '#c4382f']; for (let i = 0; i < 11; i++) { c.strokeStyle = C[i % 5]; c.lineWidth = W * 0.028; c.beginPath(); c.arc(W * 0.6, H * 0.98, W * (0.14 + i * 0.03), Math.PI * 1.02, Math.PI * (1.5 + i * 0.045)); c.stroke(); } for (let i = 0; i < 6; i++) { c.fillStyle = C[(i * 2) % 5]; c.beginPath(); c.ellipse(W * (0.36 - i * 0.012), H * (0.78 - i * 0.075), W * (0.1 - i * 0.008), H * 0.05, -0.5, 0, 7); c.fill(); } c.fillStyle = '#c4382f'; for (const [x, y] of [[0.25, 0.17], [0.29, 0.13], [0.33, 0.15]]) { c.beginPath(); c.arc(W * x, H * y, W * 0.024, 0, 7); c.fill(); } c.fillStyle = '#f4ead2'; c.beginPath(); c.arc(W * 0.29, H * 0.27, W * 0.045, 0, 7); c.fill(); c.fillStyle = '#f2b632'; c.beginPath(); c.moveTo(W * 0.25, H * 0.24); c.lineTo(W * 0.18, H * 0.3); c.lineTo(W * 0.25, H * 0.33); c.fill(); c.fillStyle = '#1c1d1f'; c.beginPath(); c.arc(W * 0.28, H * 0.25, W * 0.009, 0, 7); c.fill(); }, 0.12, 5.1, 0, { px: 60 });
}
