import { M } from '../../game/art';
import { box, column, lamplight, SERIF, write, type Draw, type Kit } from './kit';
import { fascia, ground } from './lakeview';
import { parkSign } from './northside';
import type { XZ } from './roofs';

const G = M.GLOSS, CUT = M.CONCRETE, Q = Math.PI / 2;

/** Shop window full of books, spines out. */
const shelves: Draw = (c, W, H) => {
  box(c, 0, 0, W, H, '#1f2c26'); lamplight(c, W * 0.03, H * 0.04, W * 0.94, H * 0.92, '#5a4a34');
  let q = 3; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, C = ['#8c2f2a', '#2f4f7a', '#3f6b4a', '#c79a35', '#e6dcc4', '#5a3a5f', '#1f1f22', '#b8653a'];
  c.save(); c.globalCompositeOperation = 'source-atop';
  for (let s = 0; s < 4; s++) { const y0 = H * (0.08 + s * 0.215), h = H * 0.185; for (let x = W * 0.05; x < W * 0.93;) { const w = W * (0.012 + r() * 0.016), t = h * (0.72 + r() * 0.26); if (r() < 0.93) { c.fillStyle = C[Math.floor(r() * 8)]; c.fillRect(x, y0 + h - t, w, t); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x + w * 0.25, y0 + h - t * 0.8, w * 0.5, t * 0.12); } x += w + 1; } c.fillStyle = '#3b2a1c'; c.fillRect(W * 0.03, y0 + h, W * 0.94, H * 0.018); }
  c.restore();
};
export function myopic(k: Kit) {
  const p = k.wall(-2220.6, 1131.2, -2232.4, 1121.5), D = p.draw, z = 2.6;
  ground(p, z, 9.6, 3.9, 'bdb', { wall: '#24483a', frame: '#13261f', base: '#1b352b', solid: 0x24483a });
  for (const s of [1, -1]) p.board(3, 2.5, shelves, 0.13, 1.75, z + s * 3.05, { key: 'books', px: 110 });
  D.box(0.14, 3.72, z, 0.16, 0.4, 9.3, 0x1b352b, 0, 'k'); p.board(8.4, 0.32, (c, W, H) => { box(c, 0, 0, W, H, '#1b352b'); write(c, 'WE BUY & SELL USED BOOKS', W / 2, H / 2, W * 0.62, H * 0.7, '#f4e9c8', { font: SERIF, weight: 700 }); }, 0.235, 3.72, z, { px: 100 });
  fascia(p, 'MYOPIC BOOKS', z, 4.45, 9.4, 0.95, '#f4e9c8', '#24483a', { lit: true, out: 0.25, font: SERIF, weight: 700 });
  // The bay window over the shop, with a strip of plain coloured glass along the top.
  const by = 5.2, bh = 2.5, bw = 2.6, bz = z - 3.4, face: Draw = (c, W, H) => { box(c, 0, 0, W, H, '#24483a'); lamplight(c, W * 0.09, H * 0.3, W * 0.82, H * 0.62, '#4a5254'); ['#a8452f', '#d9a93c', '#3f6f7a', '#6f8a4a', '#a8452f'].forEach((q, i) => { lamplight(c, W * (0.09 + i * 0.164), H * 0.07, W * 0.15, H * 0.19, q); }); box(c, W * 0.48, H * 0.3, W * 0.04, H * 0.62, '#24483a'); c.strokeStyle = '#eef3f2'; c.lineCap = 'round'; for (const [x, y, r] of [[0.28, 0.5, 0.15], [0.72, 0.66, 0.17]]) for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3, ux = Math.cos(a), uy = Math.sin(a), R = W * r; c.lineWidth = W * 0.016; c.beginPath(); c.moveTo(W * x, H * y); c.lineTo(W * x + ux * R, H * y + uy * R); for (const e of [1, -1]) { const b = a + e * 0.7; c.moveTo(W * x + ux * R * 0.55, H * y + uy * R * 0.55); c.lineTo(W * x + ux * R * 0.55 + Math.cos(b) * R * 0.32, H * y + uy * R * 0.55 + Math.sin(b) * R * 0.32); } c.stroke(); } }; // paper snowflakes that nobody takes down
  D.quad([0.8, by, bz + bw / 2 - 0.5], [0.8, by, bz - bw / 2 + 0.5], [0.8, by + bh, bz - bw / 2 + 0.5], [0.8, by + bh, bz + bw / 2 - 0.5], 0x24483a); for (const s of [1, -1]) D.quad([0, by, bz + s * (bw / 2)], [0.8, by, bz + s * (bw / 2 - 0.5)], [0.8, by + bh, bz + s * (bw / 2 - 0.5)], [0, by + bh, bz + s * (bw / 2)], 0x24483a, 0, true);
  p.board(1.56, bh - 0.1, face, 0.82, by + bh / 2, bz, { px: 90 }); for (const s of [1, -1]) { const a = Math.atan2(-s * 0.8, 0.5); p.board(0.86, bh - 0.1, face, 0.42 + Math.cos(a) * 0.02, by + bh / 2, bz + s * (bw / 2 - 0.25) - Math.sin(a) * 0.02, { a, px: 90, key: 'mybay' }); }
  for (const y of [by - 0.12, by + bh + 0.12]) { D.box(0.42, y, bz, 0.84, 0.24, bw - 0.9, 0x1b352b); D.box(0.14, y, bz, 0.28, 0.24, bw + 0.1, 0x1b352b); } p.bump(0, 0.85, bz - bw / 2, bz + bw / 2, by - 0.2, by + bh + 0.2);
  // A pair of spectacles for a sign.
  const y = 6.6, X = 1.15, ring = (cy: number) => { for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, b = ((i + 1) / 18) * Math.PI * 2; D.beam([X + Math.cos(a) * 0.62, cy + Math.sin(a) * 0.62, z], [X + Math.cos(b) * 0.62, cy + Math.sin(b) * 0.62, z], 0.12, 0x1a1a1a, G); } D.tube([[X, cy, z - 0.02], [X, cy, z + 0.02]], [0.58, 0.58], 18, 0xcfe3ea, G); };
  ring(y - 0.78); ring(y + 0.78); D.beam([X + 0.2, y - 0.18, z], [X + 0.2, y + 0.18, z], 0.12, 0x1a1a1a, G); D.beam([0, y + 1.62, z], [X, y + 1.62, z], 0.08, 0x24282a); D.beam([X, y + 1.3, z], [X, y + 1.64, z], 0.05, 0x24282a);
}

/** A front that hides what is good inside: dark boards, hardly a window, a grate, a worn wooden door and a beer sign somebody painted by hand.
 *  Over it hangs the tall red neon sign: the first word runs down it, the second along the foot, and between them stands a green cocktail glass. */
export function rainbo(k: Kit) {
  const p = k.wall(-2270.6, 1918.7, -2271.2, 1882), z = 7.2, D = p.draw, W0 = 9.4, wood = 0x2f2729;
  D.box(0.06, 1.75, z, 0.12, 3.9, W0, wood, M.BOARDS, 'kb'); D.box(0.1, 0.28, z, 0.2, 0.9, W0 + 0.04, 0x4a4446, CUT, 'kb'); for (const s of [1, 0.36, -0.36, -1]) D.box(0.12, 1.85, z + s * (W0 / 2 - 0.12), 0.2, 3.7, 0.24, 0x231d1f, 0, 'kb');
  // The door: planks with a small window, a step, and the folding gate pushed to one side.
  D.box(0.13, 1.15, z, 0.08, 2.5, 1.5, 0x17181a, 0, 'kb'); D.box(0.19, 1.14, z + 0.1, 0.07, 2.16, 1.02, 0x74502f, M.BOARDS, 'kb'); D.box(0.235, 1.56, z + 0.1, 0.03, 0.42, 0.4, 0x2b343b, M.WINDOW, 'k'); D.box(0.25, 1.02, z - 0.3, 0.05, 0.24, 0.05, 0xb48c3c, G); D.box(0.24, 0.28, z + 0.1, 0.03, 0.3, 0.96, 0x9a9184, G, 'k'); D.box(0.5, 0.0, z, 0.8, 0.22, 1.7, 0x9a948a, CUT, 'b');
  for (let i = 0; i < 6; i++) { const u = z - 0.68 + i * 0.05; D.beam([0.24 + (i % 2) * 0.04, 0.12, u], [0.24 + (i % 2) * 0.04, 2.36, u], 0.02, 0x3d4244, G); }
  // Two small windows of glass block, high up and behind a grate.
  const blocks: Draw = (c, W, H) => { box(c, 0, 0, W, H, '#2c3436'); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) lamplight(c, (W * (i + 0.07)) / 9, (H * (j + 0.07)) / 4, (W * 0.86) / 9, (H * 0.86) / 4, (i + j) % 3 ? '#8fa9ad' : '#7a979c'); };
  p.board(1.9, 0.84, blocks, 0.13, 2.36, z - 3.1, { key: 'gb', px: 90 }); for (const y of [1.9, 2.82]) D.box(0.16, y, z - 3.1, 0.1, 0.08, 2.08, 0x201b1d); for (let i = 0; i <= 12; i++) D.beam([0.2, 1.92, z - 4.06 + i * 0.16], [0.2, 2.8, z - 4.06 + i * 0.16], 0.018, 0x5c6265, G); for (const y of [2.14, 2.36, 2.58]) D.beam([0.2, y, z - 4.08], [0.2, y, z - 2.12], 0.018, 0x5c6265, G);
  // Painted on the boards, long ago.
  p.board(2.5, 1.7, (c, W, H) => { c.globalAlpha = 0.93; box(c, 0, 0, W, H, '#cfc09c'); box(c, 0, 0, W, H * 0.16, '#8c2f2a'); box(c, 0, H * 0.84, W, H * 0.16, '#2f3f63'); c.globalAlpha = 1; write(c, 'COLD BEER', W / 2, H * 0.4, W * 0.88, H * 0.3, '#8c2f2a', { weight: 900 }); write(c, 'since 1936', W / 2, H * 0.66, W * 0.5, H * 0.16, '#2f3f63', { italic: true, font: SERIF, weight: 700 }); c.globalCompositeOperation = 'source-atop'; let q = 7; for (let i = 0; i < 90; i++) { q = (q * 16807) % 2147483647; const x = (q % 1000) / 1000, y = ((q >> 10) % 1000) / 1000; c.fillStyle = 'rgba(47,39,41,.5)'; c.fillRect(x * W, y * H, W * 0.004 + (q % 7), H * 0.01 + (q % 11)); } c.globalCompositeOperation = 'source-over'; }, 0.135, 1.85, z + 3.05, { px: 90, key: 'coldbeer' });
  D.box(0.16, 3.78, z, 0.32, 0.5, W0 + 0.2, 0x231d1f, 0, 'k'); D.box(0.22, 4.08, z, 0.46, 0.1, W0 + 0.4, 0x4a4246, 0, 'k'); D.box(0.36, 3.3, z + 0.1, 0.3, 0.16, 0.24, 0x23282a, G); D.box(0.42, 3.2, z + 0.1, 0.18, 0.05, 0.18, 0xffe2a6, M.LAMP);
  // The sign stands out over the sidewalk and reads from both directions.
  const neon = (c: CanvasRenderingContext2D, col: string, w: number, path: () => void) => { c.save(); c.lineCap = c.lineJoin = 'round'; c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 0.45; c.lineWidth = w; path(); c.stroke(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-atop'; c.strokeStyle = col; path(); c.stroke(); c.restore(); };
  const art: Draw = (c, W, H) => {
    box(c, 0, 0, W, H, '#1b1719'); c.strokeStyle = '#4a2226'; c.lineWidth = W * 0.03; c.strokeRect(W * 0.04, W * 0.04, W * 0.92, H - W * 0.08);
    column(c, 'RAINBO', W / 2, H * 0.03, W * 0.8, H * 0.63, '#ff4b3a', { lit: true });
    neon(c, '#58e08a', W * 0.045, () => { c.beginPath(); c.moveTo(W * 0.3, H * 0.68); c.lineTo(W * 0.7, H * 0.68); c.lineTo(W * 0.5, H * 0.755); c.closePath(); c.moveTo(W * 0.5, H * 0.755); c.lineTo(W * 0.5, H * 0.81); c.moveTo(W * 0.38, H * 0.812); c.lineTo(W * 0.62, H * 0.812); });
    write(c, 'Club', W / 2, H * 0.895, W * 0.76, H * 0.1, '#ff4b3a', { lit: true, italic: true, font: "'Brush Script MT', 'Segoe Script', cursive", weight: 700 });
  };
  D.box(1.15, 7.6, z, 1.6, 6.2, 0.34, 0x1b1719); D.box(1.15, 10.76, z, 1.7, 0.12, 0.44, 0x8c2a26, G); D.box(1.15, 4.44, z, 1.7, 0.12, 0.44, 0x8c2a26, G);
  for (const s of [1, -1]) p.board(1.6, 6.2, art, 1.15, 7.6, z + s * 0.19, { a: -s * Q, key: 'rainbo', px: 110 });
  for (const y of [5, 10]) D.box(0.2, y, z, 0.42, 0.1, 0.1, 0x3a3a3a); D.beam([0.05, 11.9, z], [1.6, 10.8, z], 0.05, 0x3a3a3a); p.block([[0.4, z - 0.17], [1.95, z - 0.17], [1.95, z + 0.17], [0.4, z + 0.17]], 4.4, 10.8);
}

// ------------------------------------------- Cortland, built in river.ts ----
/** Middle of the deck: +x to the east bank, +z downstream. */
export const BRIDGE = { x: -1184.85, z: 337.2, a: 0.2973 };
/** Where the bell hangs: on the north sidewalk, beside the tender's house. */
export const BELL: XZ = [-1171.58, 321.89];

export const walshSign = (k: Kit) => parkSign(k.at(-1564.5, 719, -Q - 0.5), 'WALSH PARK');
export const holsteinSign = (k: Kit) => parkSign(k.at(-2937.2, -84.8, -Q - 0.6), 'HOLSTEIN PARK');
