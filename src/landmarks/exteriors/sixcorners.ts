import { M } from '../../game/art';
import { box, lamplight, write, type Draw, type Kit } from './kit';
import { sash } from './windows';

const G = M.GLOSS;

// ----------------------------------------------------- Chopin Theatre ----
/** White glazed brick from 1918: three shop bays, a band of windows over them, blue panels, the name in brown letters. */
export function chopin(k: Kit) {
  const p = k.wall(-1388.46, 1863.27, -1402.79, 1863.61), D = p.draw, L = 14.33, w = 0xe9e6dc, css = '#e9e6dc', blue = 0x9fb8cf, H = 7.8, M0 = 0.9, W0 = 12.1; // the shops are W0 wide, a narrow bay with a door follows on the reader's right
  D.box(0.06, H / 2, 0, 0.12, H + 0.6, L, w, M.TILE, 'k'); p.box(0.1, H + 0.45, 0, 0.2, 0.95, L, w, M.TILE, 'k'); D.box(0.2, H - 0.05, 0, 0.5, 0.22, L + 0.2, 0xf4f1e8); D.box(0.2, H + 0.95, 0, 0.5, 0.16, L + 0.1, 0xf4f1e8); D.box(0.16, 4.02, 0, 0.4, 0.16, L, 0xf4f1e8, 0, 'k'); D.box(0.16, 5.02, 0, 0.36, 0.12, L, 0xf4f1e8, 0, 'k');
  for (let i = 0; i < 4; i++) {
    const g = W0 / 4 - 0.45, z = M0 + W0 / 2 - (W0 / 4) * (i + 0.5);
    D.box(0.13, 5.95, z, 0.04, 1.6, g, 0x7f9f9c, M.WINDOW, 'k'); for (const u of [-0.5, -0.27, 0.27, 0.5]) D.box(0.17, 5.95, z + u * g, 0.1, 1.6, 0.08, 0xf4f1e8, 0, 'k'); D.box(0.17, 5.13, z, 0.12, 0.1, g, 0xf4f1e8, 0, 'k');
    D.box(0.14, 7.2, z, 0.06, 0.5, g, blue, 0, 'k'); D.tube([[0.12, 7.2, z], [0.22, 7.2, z]], [0.19, 0.19], 10, 0xf4f1e8); D.box(0.16, 6.86, z, 0.1, 0.12, g + 0.1, 0xf4f1e8, 0, 'k');
  }
  for (let i = 0; i <= 4; i++) { const z = M0 + W0 / 2 - (W0 / 4) * i; D.box(0.2, 6.35, z, 0.22, 2.6, 0.3, 0xf4f1e8, 0, 'k'); D.box(0.26, 7.2, z, 0.2, 0.6, 0.2, 0xd9b45a, 0, 'k'); D.box(0.26, 6.6, z, 0.16, 0.2, 0.36, blue, 0, 'k'); }
  p.board(7.4, 0.72, (c, W, h) => { box(c, 0, 0, W, h, css); write(c, 'CHOPIN', W * 0.23, h * 0.52, W * 0.42, h * 0.78, '#7a4e2c', { font: "Georgia, serif", weight: 700 }); write(c, 'THEATRE', W * 0.745, h * 0.52, W * 0.46, h * 0.78, '#7a4e2c', { font: "Georgia, serif", weight: 700 }); c.strokeStyle = '#7a4e2c'; c.lineWidth = h * 0.05; c.beginPath(); c.arc(W * 0.48, h * 0.45, h * 0.26, 0.4, 5.4); c.stroke(); }, 0.135, 4.52, M0, { px: 110 });
  // Shops: the middle one is the way in, under a cloth with what is on.
  const shop = (i: number): Draw => (c, W, h) => {
    box(c, 0, 0, W, h, '#6e8a94'); box(c, 0, h * 0.96, W, h * 0.04, '#8b8a82'); const mid = i === 1;
    if (mid) { box(c, 0, 0, W, h, '#23262a'); for (const [x, u] of [[0.03, 0.2], [0.26, 0.23], [0.51, 0.23], [0.77, 0.2]]) lamplight(c, W * x, h * 0.3, W * u, h * 0.66, '#4a5254'); for (const x of [0.465, 0.52]) box(c, W * x, h * 0.6, W * 0.012, h * 0.14, '#c9b27a'); }
    else { box(c, W * 0.02, h * 0.02, W * 0.96, h * 0.2, '#7f9ba4'); const d = i ? 0.99 : 0.04; if (!i) { box(c, W * d, h * 0.3, W * 0.2, h * 0.66, '#3d4c52'); lamplight(c, W * (d + 0.03), h * 0.34, W * 0.14, h * 0.4, '#46524f'); } const x0 = i ? 0.06 : 0.32, u = i ? 0.88 : 0.62; box(c, W * x0, h * 0.28, W * u, h * 0.5, '#23262a'); lamplight(c, W * (x0 + 0.02), h * 0.3, W * (u - 0.04), h * 0.46, '#4a5254');
      c.save(); c.globalCompositeOperation = 'source-atop'; ['#8c2f3c', '#e6dcc4', '#2f4f7a', '#c79a35'].forEach((q, j) => { c.fillStyle = q; c.fillRect(W * (x0 + 0.06 + j * (u - 0.1) * 0.25), h * 0.38, W * 0.11, h * 0.28); }); c.restore(); }
  };
  for (let i = 0; i < 3; i++) { const g = W0 / 3 - 0.4, z = M0 + W0 / 2 - (W0 / 3) * (i + 0.5); p.board(g, 3.75, shop(i), 0.135, 1.98, z, { px: 80, key: `cho${i}` }); }
  for (let i = 0; i <= 3; i++) D.box(0.17, 1.95, M0 + W0 / 2 - (W0 / 3) * i, 0.24, 3.95, 0.42, 0xf4f1e8, M.TILE, 'k');
  p.board(3.4, 0.62, (c, W, h) => { box(c, 0, 0, W, h, '#8c2430'); write(c, 'TWO STAGES TONIGHT', W / 2, h / 2, W * 0.92, h * 0.66, '#fdf4e0', { lit: true, weight: 800 }); }, 0.3, 3.45, M0, { px: 110 }); D.box(0.2, 3.45, M0, 0.16, 0.68, 3.5, 0x23262a, 0, 'k');
  const z = -6.2; D.box(0.14, 1.35, z, 0.06, 2.7, 1.1, 0x3b2c24, M.BOARDS, 'k'); D.box(0.18, 1.7, z, 0.04, 1.5, 0.7, 0x2b343b, M.WINDOW, 'k'); D.tube([[0.1, 3.35, z], [0.22, 3.35, z]], [0.46, 0.46], 16, 0xf4f1e8); D.disc(0.235, 3.35, z, 0.32, 14, 0x2b343b, M.GLASS); sash(D, 0.12, 5.4, z, 0.7, 1.2, 0xd9b45a, true);
  // Lamps on both sides of the door, and a board on the sidewalk.
  for (const s of [1, -1]) { D.beam([0.2, 3, M0 + s * 2.0], [0.55, 3.1, M0 + s * 2.0], 0.05, 0x23262a, G); D.ball(0.58, 2.95, M0 + s * 2.0, 0.13, 0.16, 0.13, 8, 0xffe2a6, M.LAMP); }
  p.frame(1.7, p.under(1.7, 2.6), 2.6); for (const s of [1, -1]) D.beam([s * 0.28, 0, 0], [0, 0.95, 0], 0.05, 0x3b2c24); p.frame(); const u = p.under(1.7, 2.6); p.board(0.55, 0.8, (c, W, h) => { box(c, 0, 0, W, h, '#26302c'); write(c, 'ONE UPSTAIRS', W / 2, h * 0.24, W * 0.84, h * 0.14, '#f1ead6'); write(c, 'ONE DOWN', W / 2, h * 0.46, W * 0.84, h * 0.14, '#f1ead6'); write(c, 'SINCE 1918', W / 2, h * 0.76, W * 0.8, h * 0.13, '#e0b23c'); }, 1.86, u + 0.5, 2.6, { lean: 0.28, px: 130 }); p.post(1.7, 2.6, 0.3, u, u + 0.95);
}

