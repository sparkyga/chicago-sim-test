import { M } from '../../game/art';
import { awning, box, column, lamplight, SERIF, write, type Draw, type Kit } from './kit';
import { fascia, ground } from './lakeview';
import { parkSign } from './northside';
import { band, pitched, roofed, type XZ } from './roofs';

const G = M.GLOSS, B = M.BRICK, CUT = M.CONCRETE, Q = Math.PI / 2;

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

/** An umbrella in the rain, for a roof that sells salt. */
function umbrella(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.save(); c.translate(x, y); c.rotate(-0.3); c.fillStyle = '#f2c230'; c.beginPath(); c.arc(0, 0, r, Math.PI, 0); for (let i = 2; i >= 0; i--) c.arc((i - 1) * r * 0.667, 0, r * 0.333, 0, Math.PI, true); c.fill();
  c.strokeStyle = '#f7f4ea'; c.lineWidth = r * 0.09; c.beginPath(); c.moveTo(0, -r * 1.12); c.lineTo(0, r * 0.75); c.arc(r * 0.16, r * 0.75, r * 0.16, Math.PI, 0, true); c.stroke(); c.restore();
}

/** The old salt works: one long roof with the painted sign of the company it was built for, a ventilation monitor along the
 *  ridge, a stub of the conveyor that came up from the river, and the brick stack. */
export function saltShed(k: Kit) {
  const y = k.ground(-768, 1437), p = k.at(-766.8, 1452, 0.016, y), e = 12.9 - y, H = 10.2, R = e + 5.8, blue = 0x35506e, css = '#35506e', L = 33.2;
  roofed(p, [-L, 0], [L, 0], H, e, R, blue, M.CORRUGATED, { wall: 0xb9ae98, wallCode: M.CORRUGATED, over: 0.35 });
  const lean = Math.atan2(H, R - e);
  for (const s of [1, -1]) p.board(56, 7.6, (c, W, h) => { box(c, 0, 0, W, h, css); write(c, 'MORTON SALT', W * 0.57, h / 2, W * 0.82, h * 0.86, '#f7f4ea', { lit: true, weight: 900 }); umbrella(c, W * 0.075, h * 0.5, h * 0.42); }, 0, (e + R) / 2 + 0.07, s * (H / 2 + 0.04), { a: -s * Q, lean, px: 17 });
  const D = p.draw;
  // The monitor, and the conveyor bridge towards the river with its legs.
  D.box(0, R + 0.35, 0, 26, 1.5, 2.6, 0xb9ae98, M.CORRUGATED, 'b'); for (const s of [1, -1]) for (let i = 0; i < 9; i++) D.box(-11.6 + i * 2.9, R + 0.5, s * 1.32, 1.9, 0.7, 0.06, 0x3a4348, M.LOUVER); pitched(D, [-13.3, 0], [13.3, 0], 1.7, R + 1.05, R + 1.95, blue, M.CORRUGATED, { wall: 0xb9ae98, wallCode: M.CORRUGATED, over: 0.2 }); p.block([[-13, -1.3], [13, -1.3], [13, 1.3], [-13, 1.3]], R - 0.5, R + 1.6);
  D.beam([26, R + 1.2, 0], [L + 1, R + 1.2, 0], 2.2, 0x7d8a8c, M.CORRUGATED); D.box(L + 2, R + 1.2, 0, 2.6, 2.8, 2.8, 0x7d8a8c, M.CORRUGATED); D.box(L + 2, R + 2.7, 0, 3, 0.2, 3.2, 0x5b6668); for (const s of [1, -1]) { D.beam([29, R - 0.6, s * 0.9], [29, R + 0.2, s * 0.9], 0.18, 0x5b6668); D.beam([L - 0.8, e + 1, s * 2.6], [L - 0.8, R + 0.2, s * 0.9], 0.2, 0x5b6668); }
  // Brick and steel doors at street level, where the map has shops.
  for (const [w, doors] of [[[-733.3, 1440.5, -800.3, 1442.1], [-26, -13, 0, 13, 26]], [[-800.3, 1442.1, -800.2, 1458.1], [0]]] as [number[], number[]][]) {
    const q = k.wall(w[0], w[1], w[2], w[3]), l = Math.hypot(w[2] - w[0], w[3] - w[1]), S = q.draw;
    q.block([[0, -l / 2], [0.2, -l / 2], [0.2, l / 2], [0, l / 2]], -0.4, 4);
    S.box(0.06, 2.1, 0, 0.12, 5.1, l, 0x9b6f5c, B, 'kb'); S.box(0.09, 0.2, 0, 0.18, 1, l + 0.04, 0xb0a48e, CUT, 'kb');
    for (const z of doors) { S.box(0.12, 1.9, z, 0.12, 4, 5, 0xb0a48e, CUT, 'kb'); S.box(0.2, 1.75, z, 0.06, 3.6, 4.4, 0x3f5a74, M.CORRUGATED, 'kb'); }
  }
  // Sign over the gate on Elston Avenue.
  fascia(k.wall(-800.3, 1442.1, -800.2, 1458.1), 'THE SALT SHED', 0, 6.1, 14, 1.9, '#f7f4ea', '#35506e', { lit: true, out: 0.35 }); awning(k.wall(-800.3, 1442.1, -800.2, 1458.1), 0, 8, 3.3, 1.8, 0x35506e);
  // The stack, 32 m of brick.
  const c = k.at(-797.4, 1476.5), S = c.draw, b = 0x9b5d4a; S.cyl(0, 0, -0.4, 2.2, 1.9, 1.85, 20, 0xb0a48e, CUT); S.cyl(0, 0, 2.2, 30.4, 1.65, 1.12, 20, b, B, false); band(S, 0, 0, 30.4, 31, 1.35, 1.4, 20, b, B); band(S, 0, 0, 31, 31.7, 1.55, 1.5, 20, 0xb0a48e, CUT); S.cyl(0, 0, 31.72, 31.74, 0.9, 0.9, 16, 0x1c1a19); for (const h of [8, 14, 20, 26]) S.cyl(0, 0, h, h + 0.12, 1.68 - (h - 2.2) * 0.0188, 1.68 - (h - 2.2) * 0.0188, 20, 0x3a3f41, G, false); c.post(0, 0, 1.85, -0.5, 6); c.post(0, 0, 1.4, 6, 31.7);
}

/** An old frame house among truck yards, with a sign from a beer company's better days. */
export function hideout(k: Kit) {
  const p = k.at(-1038.75, 692.15, Math.atan2(-0.88, 0.48), k.ground(-1037.5, 694.5)), D = p.draw, w = 0xdcd8cc, trim = 0x7a2a26, L = 30;
  p.box(-L / 2, 2.9, 0, L, 6.6, 7.7, w, M.BOARDS, 'tb'); roofed(p, [0, 0], [-L, 0], 3.85, 6.2, 8.9, 0x6b625a, M.SHINGLE, { wall: w, wallCode: M.BOARDS, over: 0.35 });
  D.box(-L / 2, 0.1, 0, L + 0.1, 0.8, 7.8, 0x9c9488, CUT, 'tb'); for (const s of [1, -1]) D.box(0.03, 3.1, s * 3.78, 0.12, 6.4, 0.22, trim);
  const pane = (y: number, z: number, W: number, h: number, on = true) => { D.box(0.06, y + h / 2, z, 0.12, h + 0.3, W + 0.3, trim, 0, 'k'); p.board(W, h, (c, a, b) => { box(c, 0, 0, a, b, '#efe9da'); if (on) lamplight(c, a * 0.06, b * 0.04, a * 0.88, b * 0.92); else box(c, a * 0.06, b * 0.04, a * 0.88, b * 0.92, '#2b343b'); box(c, a * 0.47, 0, a * 0.06, b, '#efe9da'); box(c, 0, b * 0.48, a, b * 0.05, '#efe9da'); }, 0.135, y + h / 2, z, { key: `hd${W}${on}` }); };
  for (const z of [-2.1, 0, 2.1]) pane(4.1, z, 0.95, 1.5, z !== 0); pane(6.9, 0, 0.8, 0.9, false); pane(1.1, 2.3, 1.5, 1.5); pane(1.1, -2.3, 1.5, 1.5); D.box(0.06, 1.15, 0, 0.12, 2.4, 1.3, trim); D.box(0.13, 1.1, 0, 0.06, 2.15, 1, 0x3a2a20, M.BOARDS); D.box(0.17, 1.55, 0, 0.04, 0.7, 0.6, 0x2b343b, M.GLASS);
  for (const s of [1, -1]) for (const x of [-4, -9.5, -15, -21, -26]) { p.frame(x, 0, s * 3.85, -s * Q); D.box(0.05, 2.1, 0, 0.1, 1.9, 1.3, trim, 0, 'k'); D.box(0.11, 2.1, 0, 0.04, 1.6, 1, 0x2b343b, M.GLASS, 'k'); D.box(0.14, 2.1, 0, 0.03, 0.08, 1, trim, 0, 'k'); if (x > -16) { D.box(0.05, 4.9, 0, 0.1, 1.6, 1.1, trim, 0, 'k'); D.box(0.11, 4.9, 0, 0.04, 1.3, 0.8, 0x2b343b, M.GLASS, 'k'); } } p.frame();
  D.quad([0.05, 3.5, 3.7], [1.7, 2.9, 3.7], [1.7, 2.9, -3.7], [0.05, 3.5, -3.7], 0x6b625a, M.SHINGLE, true); for (const z of [-3.6, 3.6]) { D.beam([1.6, 0, z], [1.6, 2.92, z], 0.12, trim); p.post(1.6, z, 0.1, 0, 2.9); }
  // The sign hangs over the sidewalk; a string of lamps runs along the porch.
  D.box(1.25, 4.9, 3.1, 2.1, 1.35, 0.3, 0xf4f1e8); D.box(0.1, 5.4, 3.1, 0.3, 0.1, 0.1, 0x24282a); for (const s of [1, -1]) p.board(2, 1.25, (c, W, H) => { box(c, 0, 0, W, H, '#8c1f22'); c.save(); c.globalAlpha = 1; c.clearRect(W * 0.03, H * 0.05, W * 0.94, H * 0.9); c.globalAlpha = 0.62; c.fillStyle = '#f7f2e4'; c.fillRect(W * 0.03, H * 0.05, W * 0.94, H * 0.9); c.restore(); write(c, 'THE', W / 2, H * 0.24, W * 0.4, H * 0.18, '#1f3f7a', { weight: 800 }); write(c, 'HIDEOUT', W / 2, H * 0.6, W * 0.86, H * 0.42, '#1f3f7a', { weight: 900 }); }, 1.25, 4.9, 3.1 + s * 0.165, { a: -s * Q, key: 'hide', px: 120 });
  for (let i = 0; i < 15; i++) { const z = -3.6 + (i * 7.2) / 14, s = Math.abs(((i % 5) - 2.5) / 2.5), y = 2.72 + s * 0.12; D.ball(1.72, y, z, 0.07, 0.09, 0.07, 6, 0xffe2a6, M.LAMP); if (i < 14) D.beam([1.72, y + 0.08, z], [1.72, 2.8 + Math.abs((((i + 1) % 5) - 2.5) / 2.5) * 0.12, z + 7.2 / 14], 0.02, 0x24282a); }
}

// ------------------------------------------------------------ Cortland ----
/** Middle of the deck: +x to the east bank, +z downstream. */
export const BRIDGE = { x: -1184.85, z: 337.2, a: 0.2973 };
/** Where the bell hangs: on the north sidewalk, beside the tender's house. */
export const BELL: XZ = [-1172.1, 320.2];
export function cortland(k: Kit) {
  const c = 0x6e322c, lite = 0x84433a, yellow = 0xd9a32a, top = k.g.world.floor(BRIDGE.x, BRIDGE.z, 1e4).y, p = k.at(BRIDGE.x, BRIDGE.z, BRIDGE.a, top), D = p.draw, Z = 13.15, TOP = 6.6;
  // Two leaves, three trusses each. At the bank each truss ends in a great curved rack, on which the wheels ran that pulled
  // the leaf up; from its crest the upper chord swoops down to the middle of the river.
  for (const h of [1, -1]) {
    const end = h > 0 ? 18.5 : 24.5, crest = end - 7.6; // the tender's house stands close at the east end
    const up = (x: number) => (x > crest ? 0.35 + (TOP - 0.35) * Math.sqrt(Math.max(0, 1 - ((x - crest) / (end - crest)) ** 2)) : 1.35 + (TOP - 1.35) * (x / crest) ** 2.3), dn = (x: number) => -1.7 - 2.4 * (Math.min(x, crest) / crest) ** 1.8;
    for (const z of [-Z, 0, Z]) {
      const v = (x: number, y: number, o = 0) => [h * x, y, z + o], N = 5, X = (i: number) => 0.25 + ((crest - 0.25) * i) / N;
      for (let i = 0; i < N; i++) { D.beam(v(X(i), up(X(i))), v(X(i + 1), up(X(i + 1))), 0.42, c, G); D.beam(i % 2 ? v(X(i), 0.2) : v(X(i), up(X(i))), i % 2 ? v(X(i + 1), up(X(i + 1))) : v(X(i + 1), 0.2), 0.24, c, G); }
      for (let i = 0; i <= N; i++) D.beam(v(X(i), i ? 0 : -1.7), v(X(i), up(X(i))), i === N ? 0.5 : 0.28, c, G);
      if (z) for (let i = 0; i < N; i++) { D.beam(v(X(i), dn(X(i))), v(X(i + 1), dn(X(i + 1))), 0.42, c, G); D.beam(v(X(i), dn(X(i))), v(X(i), 0), 0.26, c, G); D.beam(i % 2 ? v(X(i), dn(X(i))) : v(X(i), -0.6), i % 2 ? v(X(i + 1), -0.6) : v(X(i + 1), dn(X(i + 1))), 0.22, c, G); }
      // The rack: two plates with rungs between them, and legs that lean together under the crest.
      const n = 14, A = (i: number) => { const a = (i / n) * Q; return [crest + (end - crest) * Math.sin(a), 0.35 + (TOP - 0.35) * Math.cos(a)]; };
      for (let i = 0; i < n; i++) { const [a, b] = [A(i), A(i + 1)]; for (const o of [-0.3, 0.3]) D.beam(v(a[0], a[1], o), v(b[0], b[1], o), 0.3, c, G); D.beam(v(a[0], a[1] - 0.32), v(b[0], b[1] - 0.32), 0.34, c, G); for (const f of [0.25, 0.75]) D.box(h * (a[0] + (b[0] - a[0]) * f), a[1] + (b[1] - a[1]) * f + 0.03, z, 0.14, 0.14, 0.46, lite, G); }
      D.beam(v(crest, TOP - 0.4), v(crest + 2.6, 0.2), 0.34, c, G); D.beam(v(crest + 2.6, 0.2), v(crest + 4.7, up(crest + 4.7) - 0.5), 0.26, c, G); D.beam(v(crest, 2.6), v(crest + 1.7, 2.6), 0.2, c, G);
      D.box(h * (end / 2 + 0.1), 0.24, z, end - 0.1, 0.5, z ? 0.36 : 0.62, c, G); D.box(h * crest, TOP + 0.16, z, 1.1, 0.3, 0.95, c, G);
      p.fence(h * 0.25, z, h * end, z, -1, 3); p.post(h * end, z, 0.35, -1, 1.5);
      if (z) { D.box(h * crest, TOP + 0.55, z, 0.34, 0.5, 0.34, 0xffe2a6, M.LAMP); D.box(h * crest, TOP + 0.85, z, 0.5, 0.1, 0.5, c); }
    }
    // Portal over the two roadways, braced crosswise, with a diamond-shaped plate in each half.
    for (const y of [TOP - 0.1, TOP - 1.65]) D.box(h * crest, y, 0, 0.36, 0.3, Z * 2, c, G);
    for (const s of [1, -1]) {
      for (let i = 0; i < 4; i++) { const a = s * (0.3 + i * 3.2), b = a + s * 3.2; if (i === 1 || i === 2) continue; D.beam([h * crest, TOP - 0.2, a], [h * crest, TOP - 1.6, b], 0.14, c, G); D.beam([h * crest, TOP - 1.6, a], [h * crest, TOP - 0.2, b], 0.14, c, G); }
      for (const a of [3.6, 9.6]) { D.beam([h * crest, TOP - 0.2, s * a], [h * crest, TOP - 1.6, s * (a + 0.9)], 0.12, c, G); }
      D.beam([h * crest, TOP - 1.7, s * 2.2], [h * crest, 3.4, s * 0.3], 0.3, c, G); D.beam([h * crest, TOP - 1.7, s * (Z - 2.2)], [h * crest, 3.4, s * (Z - 0.3)], 0.3, c, G);
      D.box(h * crest, TOP - 0.88, s * 6.6, 0.1, 1.24, 2.6, 0x8a7a4a, G); for (const f of [0, Math.PI]) p.board(2.5, 1.16, (q, W, H) => { box(q, 0, 0, W, H, '#e9dfbe'); q.strokeStyle = '#7a6a3a'; q.lineWidth = H * 0.05; q.strokeRect(H * 0.05, H * 0.05, W - H * 0.1, H * 0.9); write(q, 'CORTLAND STREET', W / 2, H * 0.36, W * 0.84, H * 0.24, '#5a3a24', { font: SERIF, weight: 700 }); write(q, '1902', W / 2, H * 0.7, W * 0.4, H * 0.24, '#5a3a24', { font: SERIF, weight: 700 }); }, h * crest + (f ? -0.075 : 0.075), TOP - 0.88, s * 6.6, { a: f, px: 90, key: 'diamond' });
    }
    // Yellow curbs in the middle of the road, with the signal that stops the traffic for boats.
    const yg = (x: number, z: number) => { const [u, , w] = p.world(x, 0, z); return k.g.world.floor(u, w, top + 2).y - top; }, e = h * (end + 1.6);
    D.box(e, yg(e, 0) + 0.2, 0, 2.6, 0.75, 0.9, yellow, CUT); p.block([[e - 1.3, -0.45], [e + 1.3, -0.45], [e + 1.3, 0.45], [e - 1.3, 0.45]], yg(e, 0) - 0.4, yg(e, 0) + 0.55);
    D.box(e, yg(e, 0) + 0.95, 0, 0.1, 0.8, 0.1, 0x24282a); D.box(e, yg(e, 0) + 1.65, 0, 0.3, 0.75, 0.34, yellow); for (const y of [1.48, 1.82]) D.tube([[e + h * 0.13, yg(e, 0) + y, 0], [e + h * 0.19, yg(e, 0) + y, 0]], [0.11, 0.11], 10, 0xf2b531, M.LAMP);
  }
  // The tender's bell, on the sidewalk by the bridge house.
  const b = k.at(BELL[0], BELL[1], BRIDGE.a, k.g.world.floor(BELL[0], BELL[1], 1e4).y), E = b.draw, brass = 0xc79a3c;
  E.cyl(0, 0, -0.1, 0.2, 0.26, 0.22, 12, 0x24282a, G); E.cyl(0, 0, 0.2, 2.15, 0.07, 0.06, 10, 0x24282a, G); E.beam([0, 2.1, -0.42], [0, 2.1, 0.42], 0.09, 0x24282a, G); for (const s of [1, -1]) E.beam([0, 1.45, s * 0.38], [0, 2.1, s * 0.38], 0.07, 0x24282a, G);
  E.tube([[0.34, 2.0, 0], [0.34, 1.93, 0], [0.34, 1.78, 0], [0.34, 1.6, 0], [0.34, 1.5, 0]], [0.05, 0.13, 0.17, 0.2, 0.27], 14, brass, G); E.beam([0, 2.1, 0], [0.34, 2.02, 0], 0.07, 0x24282a, G); E.ball(0.34, 1.48, 0, 0.055, 0.07, 0.055, 8, 0x3a3f41, G); E.beam([0.34, 1.46, 0], [0.34, 1.1, 0], 0.018, 0xd9d0b8); E.ball(0.34, 1.08, 0, 0.04, 0.05, 0.04, 6, 0xb3271f);
  b.post(0, 0, 0.16, 0, 2.2);
}

/** Name of the trail on both sides of its bridge over Damen, readable from the street. */
export function trail606(k: Kit) {
  const y = k.g.world.floor(-2286.5, 646, 1e4).y;
  for (const w of [[-2276.5, 642, -2296.7, 638.3], [-2295.8, 666.6, -2275.7, 659.2]]) { const p = k.wall(w[0], w[1], w[2], w[3], y); p.draw.box(0.16, -0.35, 0, 0.12, 1.5, 7.4, 0x24405a, 0, ''); p.board(7.2, 1.3, (c, W, H) => { box(c, 0, 0, W, H, '#24405a'); write(c, 'THE 606', W * 0.38, H * 0.52, W * 0.62, H * 0.8, '#ffffff', { lit: true, weight: 900 }); write(c, 'BLOOMINGDALE TRAIL', W * 0.84, H * 0.52, W * 0.28, H * 0.4, '#9fd0e6', { weight: 700 }); }, 0.235, -0.35, 0, { px: 96, key: 'six' }); }
}
export const walshSign = (k: Kit) => parkSign(k.at(-1564.5, 719, -Q - 0.5), 'WALSH PARK');
export const holsteinSign = (k: Kit) => parkSign(k.at(-2937.2, -84.8, -Q - 0.6), 'HOLSTEIN PARK');
