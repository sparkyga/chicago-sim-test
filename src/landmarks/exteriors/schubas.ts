import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { edges, mass, spread } from './houses';
import { box, glow, lamplight, SERIF, write, type Draw, type Kit, type Place } from './kit';
import { bar, type XZ } from './roofs';
import { sash } from './windows';

// Schubas Tavern after photos from both streets: a tied house of 1903 in gold and red brick, with a green copper gable towards Southport
// Avenue and a little tower with a bell-shaped roof on the corner. Frame of a wall: +x out of it, the reader's right is -z.
const G = M.GLOSS, B = M.BRICK, CUT = M.CONCRETE, GLASS = 0x2b343b, GOLD = 0xd1a87c, RED = 0xb0654e, STONE = 0xd8cdb2, COPPER = 0x77a58c, LEAF = 0x33473f;
const css = { red: '#a04f3a' };

/** Heights of a flat arch over a width w, from its springing: n + 1 points from the reader's left to right as [z, y]. */
export const curve = (w: number, rise: number, n: number): XZ[] => { const R = (w * w / 4 + rise * rise) / (2 * rise); return Array.from({ length: n + 1 }, (_, i): XZ => { const z = w / 2 - (w * i) / n; return [z, Math.sqrt(Math.max(0, R * R - z * z)) - (R - rise)]; }); };
/** Opening with a curved head, filled flat: from y0 up to the springing at y1, and the curve on top of it. */
export function opening(D: Shape, x: number, y0: number, y1: number, z: number, w: number, rise: number, color: number, code = 0, n = 8) {
  const q = curve(w, rise, n);
  for (let i = 0; i < n; i++) D.quad([x, y0, z + q[i][0]], [x, y0, z + q[i + 1][0]], [x, y1 + q[i + 1][1], z + q[i + 1][0]], [x, y1 + q[i][1], z + q[i][0]], color, code);
}
/** Red bricks round a window of the size w by h (to the springing) with a curved head: teeth up the sides, a fan over it. Only the bricks are painted. */
const surround = (w: number, h: number, rise: number, t: number): Draw => (c, W, H) => {
  const s = W / (w + 2 * t), base = H, top = H - h * s, x0 = t * s, x1 = x0 + w * s, R = ((w * w) / 4 + rise * rise) / (2 * rise), cy = top + (R - rise) * s, a = Math.asin(w / 2 / R);
  c.clearRect(0, 0, W, H); c.fillStyle = css.red;
  for (let i = 0, y = base; y > top; i++, y -= 0.17 * s) { const l = (i % 2 ? 0.98 : 0.6) * t * s, e = 0.15 * s; c.fillRect(x0 - l, y - e, l, e); c.fillRect(x1, y - e, l, e); }
  const n = Math.max(7, Math.round((2 * a * R) / 0.15)) | 1;
  for (let i = 0; i < n; i++) { const u = -a - 0.04 + ((2 * a + 0.08) * i) / n, v = u + ((2 * a + 0.08) / n) * 0.8, l = R + t * (i % 2 ? 0.98 : 0.74); c.beginPath(); for (const [g, r] of [[u, R], [u, l], [v, l], [v, R]]) c.lineTo(W / 2 + Math.sin(g) * r * s, cy - Math.cos(g) * r * s); c.fill(); }
};
/** One length of the frieze under the parapet, to be laid end to end: red, with a lozenge of gold bricks and a red heart left out of it. */
const diamonds: Draw = (c, W, H) => {
  c.clearRect(0, 0, W, H); c.fillStyle = css.red; const n = 13, u = H / n, m = 11, v = W / m;
  for (let r = 0; r < n; r++) for (let i = 0; i < m; i++) { const q = (Math.abs(i - 5) / 5.5) * 6.5, d = q + Math.abs(r - 6); if (r === 0 || r === 12 || d < 1.6 || (d > 3.4 && d < 4.8) || d > 6.6) c.fillRect(i * v, r * u + 0.7, v + 0.6, u - 1.4); }
};
/** The lower band: a thick zigzag with small lozenges hanging in it. */
const zigzag: Draw = (c, W, H) => {
  c.clearRect(0, 0, W, H); c.fillStyle = css.red; const n = 9, u = H / n, m = 11, v = W / m;
  for (let r = 0; r < n; r++) for (let i = 0; i < m; i++) { const q = Math.abs(i - 5) / 5, t = q * 4.4, e = Math.abs(i - 5) * 0.8 + Math.abs(r - 7); if (Math.abs(r - 0.8 - t) < 1.3 || e < 1.3) c.fillRect(i * v, r * u + 0.7, v + 0.6, u - 1.4); }
};
/** Lay one length of a pattern end to end from z0 to z1. */
const strip = (p: Place, z0: number, z1: number, y: number, h: number, d: Draw, key: string, x: number, u = 1.5) => { const n = Math.max(1, Math.round((z1 - z0) / u)), w = (z1 - z0) / n; for (let i = 0; i < n; i++) p.board(w, h, d, x, y, z0 + w * (i + 0.5), { key, px: 90, cut: true }); };

/** Window with a curved head in its red bricks: frame, sash bar and stone sill. */
function window(p: Place, x: number, y: number, z: number, w: number, h: number, rise: number, on: boolean, o: { t?: number; frame?: number; sill?: boolean } = {}) {
  const { t = 0.34, frame = 0x4b4d48, sill = true } = o, D = p.draw, H = h + rise + t;
  p.board(w + 2 * t, H, surround(w, h, rise, t), x + 0.02, y + H / 2, z, { key: `sr${w}:${h}:${rise}`, px: 90, cut: true });
  opening(D, x + 0.035, y, y + h, z, w, rise, frame); opening(D, x + 0.055, y + 0.08, y + h, z, w - 0.18, rise * 0.8, GLASS, on ? M.WINDOW : M.GLASS); D.box(x + 0.075, y + h * 0.52, z, 0.05, 0.09, w - 0.1, frame, 0, 'k');
  if (sill) D.box(x + 0.09, y - 0.08, z, 0.2, 0.15, w + 0.5, STONE, 0, 'k');
}

export function schubas(k: Kit) {
  const p = k.wall(-1095.57, -2186.65, -1132.15, -2185.86), y = p.y, D = p.draw, X = 0.1, H = 8.7, LOW = 5.05, E = -3.44; // E: where the two floors end and the hall begins
  // Two floors at the corner, the hall behind: the other walls are of plain brick, as on every Chicago back side.
  const up: XZ[] = [[-1133.54, -2184.51], [-1132.99, -2178.42], [-1117.3, -2178.67], [-1117.3, -2186.18], [-1132.15, -2185.86]], low: XZ[] = [[-1117.3, -2178.67], [-1115.16, -2178.7], [-1115.04, -2172.62], [-1098.58, -2172.95], [-1098.69, -2179.2], [-1095.33, -2179.33], [-1095.57, -2186.65], [-1117.3, -2186.18]];
  for (const [R, h, own] of [[up, H, [0, 3, 4]], [low, LOW, [6, 7]]] as [XZ[], number, number[]][]) { edges(k, R, y, (q, l, i) => { if (own.includes(i)) return; q.draw.box(0, h / 2 - 0.3, 0, 0.1, h + 0.6, l + 0.04, 0xc0a184, B, 'kbt'); q.draw.box(0, h + 0.04, 0, 0.3, 0.1, l + 0.1, 0x8d877c); if (l > 8) for (const z of spread(l, 4)) sash(q.draw, 0.04, h - 3.4, z, 0.95, 1.7, 0xc9bda2, Math.round(z) % 2 === 0); }); mass(k, R, y, -1, h, 0x6b6660); }
  p.frame();
  // Belmont Avenue.
  p.box(X / 2, H / 2 - 0.2, (E - 18.29) / 2, X, H + 0.4, E + 18.29, GOLD, B, 'kb'); p.box(X / 2, LOW / 2 - 0.2, (E + 18.29) / 2, X, LOW + 0.4, 18.29 - E, GOLD, B, 'kb'); p.box(-3.5, (LOW + H) / 2, E, 7, H - LOW, 0.12, GOLD, B, 'b');
  for (const [a, b, h] of [[-18.3, E, H], [E, 18.3, LOW]]) {
    const m = (a + b) / 2, l = b - a; strip(p, a + 0.1, b - 0.1, h - 0.72, 0.98, diamonds, 'dia', X + 0.02);
    D.box(X + 0.05, h - 0.1, m, 0.22, 0.16, l + 0.1, 0x4c5a50, G, 'k'); D.box(X, h + 0.02, m, 0.42, 0.12, l + 0.16, 0x4c5a50, G); D.box(X + 0.05, 0.3, m, 0.12, 1.0, l, 0x9c7a58, M.STONE, 'kb');
  }
  strip(p, -18.2, E, 4.18, 0.72, zigzag, 'zig', X + 0.02, 1.0); D.box(X + 0.06, 4.62, (E - 18.29) / 2, 0.16, 0.13, E + 18.2, 0xb9a88a, CUT, 'k');
  for (const [z, on] of [[-14.1, 1], [-12.2, 0], [-10.3, 1]]) window(p, X, 4.85, z, 0.98, 1.95, 0.22, !!on);
  window(p, X, 4.85, -5.6, 0.86, 1.85, 0.2, false); for (const s of [1, -1]) { D.box(X + 0.05, 6.2, -5.6 + s * 0.98, 0.12, 3.0, 0.2, RED, B, 'k'); D.box(X + 0.08, 7.75, -5.6 + s * 0.98, 0.2, 0.16, 0.34, STONE, 0, 'k'); D.box(X + 0.08, 4.72, -5.6 + s * 0.98, 0.2, 0.16, 0.34, STONE, 0, 'k'); }
  for (const [z, w, on] of [[-14.1, 0.96, 1], [-12.3, 0.96, 1], [-10.55, 0.96, 0], [-9.0, 0.56, 1]]) window(p, X, w < 0.7 ? 1.85 : 1.35, z, w, w < 0.7 ? 0.75 : 1.25, w / 2, !!on, { t: 0.32 });
  window(p, X, 1.35, -6.3, 1.7, 1.0, 0.85, true, { t: 0.36 }); D.box(X + 0.08, 1.95, -6.3, 0.05, 1.2, 0.09, 0x4b4d48, 0, 'k');
  // The hall: the way in to the shows, then arched windows, and a pier with a point at the far end.
  const door = -1.75; D.box(X + 0.06, 1.55, door, 0.1, 3.3, 2.0, LEAF, 0, 'kb'); D.box(X + 0.13, 3.3, door, 0.34, 0.3, 2.3, 0x8a4334, 0, 'k');
  p.board(1.8, 2.95, (c, W, h) => { box(c, 0, 0, W, h, '#33473f'); for (const s of [0, 1]) { box(c, W * (0.05 + s * 0.46), h * 0.24, W * 0.43, h * 0.76, '#22302b'); lamplight(c, W * (0.1 + s * 0.46), h * 0.29, W * 0.33, h * 0.42); box(c, W * (0.44 + s * 0.08), h * 0.62, W * 0.03, h * 0.1, '#c9a24a'); } lamplight(c, W * 0.05, h * 0.04, W * 0.89, h * 0.16); }, X + 0.125, 1.48, door, { px: 80 });
  for (const [i, z] of [1.9, 4.9, 7.9, 10.9, 13.9].entries()) window(p, X, 1.1, z, 1.12, 1.55, 0.56, i % 2 === 0, { t: 0.36 });
  p.box(0.1, 2.9, 17.9, 0.5, 6.2, 0.8, GOLD, B, 'b'); for (const s of [1, -1]) D.quad([0.4, 6, 17.9 + 0.45 * s], [0.4, 6, 17.9 - 0.45 * s], [0.1, 6.9, 17.9], [0.1, 6.9, 17.9], STONE, CUT, true); D.quad([-0.2, 6, 17.45], [0.4, 6, 17.45], [0.1, 6.9, 17.9], [0.1, 6.9, 17.9], STONE, CUT, true); D.quad([0.4, 6, 18.35], [-0.2, 6, 18.35], [0.1, 6.9, 17.9], [0.1, 6.9, 17.9], STONE, CUT, true);
  // Red neon over the way in, lamps on bent arms along the parapets.
  D.box(X + 0.35, 3.85, 0.55, 0.16, 0.72, 2.3, 0x1c1f22); D.beam([X, 3.95, 0.55], [X + 0.3, 3.95, 0.55], 0.06, 0x2a2d30);
  p.board(2.2, 0.62, (c, W, h) => { box(c, 0, 0, W, h, '#191a1c'); write(c, 'SCHUBAS', W / 2, h / 2, W * 0.86, h * 0.6, '#ff4336', { lit: true, italic: true, weight: 700, font: SERIF }); }, X + 0.44, 3.85, 0.55, { px: 110 });
  for (const [z, h] of [[-15.6, H], [-11.6, H], [-7.6, H], [3.4, LOW], [9.4, LOW]]) { D.tube([[X, h - 0.4, z], [X + 0.35, h + 0.12, z], [X + 0.85, h + 0.05, z], [X + 0.95, h - 0.22, z]], [0.022, 0.022, 0.022, 0.022], 5, 0x33473f, G); D.cyl(X + 0.95, z, h - 0.42, h - 0.2, 0.24, 0.05, 9, 0x4e7566, G, false); D.ball(X + 0.95, h - 0.42, z, 0.09, 0.09, 0.09, 6, 0xfff1cf, M.LAMP); }
  p.box(-2.2, 9.3, -11, 0.6, 1.6, 0.6, GOLD, B, 'b'); D.cyl(-2.2, -11, 10.05, 10.7, 0.16, 0.16, 8, 0x5a4a40, G); D.cyl(-2.2, -11, 10.75, 10.95, 0.34, 0.02, 8, 0x5a4a40, G); // chimney

  // Southport Avenue: two tall windows under the gable, a slit beside them.
  const w = k.wall(-1133.54, -2184.51, -1132.99, -2178.42, y), F = w.draw, L = 6.14, C = 0.3;
  w.box(X / 2, H / 2 - 0.2, 0, X, H + 0.4, L, GOLD, B, 'kb'); strip(w, -L / 2 + 0.06, C - 1.3, H - 0.72, 0.98, diamonds, 'dia', X + 0.02, 1.3); strip(w, C + 1.3, L / 2, H - 0.72, 0.98, diamonds, 'dia', X + 0.02, 1.5); strip(w, -L / 2, L / 2, 4.18, 0.72, zigzag, 'zig', X + 0.02, 1.0);
  F.box(X + 0.05, H - 0.1, 0, 0.22, 0.16, L + 0.06, 0x4c5a50, G, 'k'); F.box(X, H + 0.02, 0, 0.42, 0.12, L + 0.1, COPPER, G); F.box(X + 0.06, 4.62, 0, 0.16, 0.13, L, 0xb9a88a, CUT, 'k');
  for (const s of [1, -1]) window(w, X, 4.72, C + s * 0.98, 1.2, 1.98, 0.24, s > 0, { t: 0.36 });
  window(w, X, 5.0, C - 2.72, 0.5, 0.95, 0.25, true, { t: 0.3 }); for (const s of [1, -1]) { F.box(X + 0.05, 6.35, C - 2.72 + s * 0.46, 0.12, 1.9, 0.13, STONE, 0, 'k'); F.box(X + 0.07, 5.2, C - 2.72 + s * 0.46, 0.18, 0.2, 0.2, STONE, 0, 'k'); }
  // The gable: a point of brick over the parapet, and copper along its slopes far down the wall.
  const top = 10.5, foot = 6.85, half = 2.3, at = (h: number) => (half * (top - h)) / (top - foot), a = at(H);
  F.quad([X + 0.12, H, C + a], [X + 0.12, H, C - a], [X + 0.12, top, C], [X + 0.12, top, C], GOLD, B); F.quad([-0.2, H, C - a], [-0.2, H, C + a], [-0.2, top, C], [-0.2, top, C], GOLD, B);
  for (const s of [1, -1]) { F.quad([X + 0.12, H, C + s * a], [-0.2, H, C + s * a], [-0.2, top, C], [X + 0.12, top, C], GOLD, B, true); bar(F, [X - 0.02, H - 0.05, C + s * (a + 0.03)], [X - 0.02, top + 0.06, C], 0.22, COPPER, G); bar(F, [X + 0.1, foot, C + s * half], [X + 0.1, H + 0.1, C + s * at(H + 0.1)], 0.16, COPPER, G); F.box(X + 0.12, foot - 0.02, C + s * half, 0.26, 0.2, 0.22, COPPER, G, 'k'); }
  w.block([[-0.2, C - a * 0.6], [X + 0.15, C - a * 0.6], [X + 0.15, C + a * 0.6], [-0.2, C + a * 0.6]], H, 9.7);
  w.board(2.5, 2.5, (c, W) => { c.clearRect(0, 0, W, W); c.fillStyle = css.red; for (let i = 0; i < 44; i++) { const u = (i / 44) * Math.PI * 2, r = W * (i % 2 ? 0.485 : 0.44), v = u + 0.105; c.beginPath(); for (const [g, q] of [[u, W * 0.31], [u, r], [v, r], [v, W * 0.31]]) c.lineTo(W / 2 + Math.cos(g) * q, W / 2 + Math.sin(g) * q); c.fill(); } }, X + 0.03, 7.86, C, { px: 90, cut: true });
  F.ball(X + 0.04, 7.86, C, 0.42, 0.78, 0.78, 20, 0xb5614a, 0); for (const e of [-0.5, 0.45]) F.tube(Array.from({ length: 9 }, (_, i) => { const u = -Math.PI / 2 + (Math.PI * i) / 8, f = Math.sqrt(1 - e * e); return [X + 0.04 + Math.cos(u) * 0.43 * f, 7.86 + e * 0.78, C + Math.sin(u) * 0.79 * f]; }), Array(9).fill(0.022), 4, 0x7f3f2e);
  F.box(X + 0.42, 7.84, C, 0.16, 0.36, 1.74, 0x8a3f2e, 0, 'k'); for (const s of [1, -1]) F.quad([X + 0.5, 7.66, C + s * 0.87], [X + 0.18, 7.5, C + s * 1.12], [X + 0.18, 7.86, C + s * 1.12], [X + 0.5, 8.02, C + s * 0.87], 0x8a3f2e, 0, true);
  w.board(1.7, 0.34, (c, W, h) => { box(c, 0, 0, W, h, '#8a3f2e'); write(c, 'SCHLITZ', W / 2, h / 2, W * 0.84, h * 0.78, '#e7cfa6', { font: SERIF, weight: 700 }); }, X + 0.515, 7.84, C, { px: 130 });
  // Shop window with two bays in dark green, and a door of its own on the right.
  const shop: Draw = (c, W, h) => {
    box(c, 0, 0, W, h, '#3c4a42'); box(c, 0, h * 0.8, W, h * 0.2, '#2f3b35'); for (const y2 of [0.83, 0.88, 0.93]) box(c, W * 0.02, h * y2, W * 0.96, h * 0.008, '#9c4a35');
    const n = Math.max(1, Math.round(W / h / 0.62)); for (let i = 0; i < n; i++) { const u = W / n, x = u * (i + 0.05), q = u * 0.9; c.save(); c.beginPath(); c.moveTo(x, h * 0.27); c.lineTo(x, h * 0.13); c.quadraticCurveTo(x + q / 2, h * -0.02, x + q, h * 0.13); c.lineTo(x + q, h * 0.27); c.clip(); lamplight(c, x, 0, q, h * 0.28); c.restore(); lamplight(c, x, h * 0.3, q, h * 0.48); glow(c, x + q * 0.2, h * 0.12, q * 0.6, h * 0.11, i % 2 ? '#b33328' : '#2f7d6a'); write(c, i % 2 ? 'BEER' : 'OPEN', x + q / 2, h * 0.175, q * 0.5, h * 0.07, '#fff1dc', { lit: true }); for (let j = 0; j < 4; j++) box(c, x + q * (0.06 + j * 0.23), h * 0.32, q * 0.18, h * 0.12, ['#d8cdb2', '#7fa9bd', '#c98d4a', '#b9c7ad'][j]); }
  };
  F.box(X + 0.1, 3.62, 0.62, 0.34, 0.44, 4.96, 0x8a4334, 0, 'k'); F.box(X + 0.18, 3.87, 0.62, 0.5, 0.1, 5.0, 0x4c5a50, G, 'k'); w.box(X + 0.08, 1.7, 0.72, 0.12, 3.4, 4.3, LEAF, 0, 'kb'); w.board(4.2, 3.3, shop, X + 0.155, 1.72, 0.72, { px: 90 }); for (const z of [2.86, 0.72, -1.42]) F.box(X + 0.17, 1.7, z, 0.1, 3.4, 0.14, LEAF, 0, 'kb');
  const dz = -2.36; w.board(1.64, 3.75, surround(0.94, 3.0, 0.42, 0.35), X + 0.02, 1.875, dz, { key: 'srdoor', px: 90, cut: true }); opening(F, X + 0.035, 0, 3.0, dz, 0.94, 0.42, LEAF); opening(F, X + 0.055, 2.45, 2.95, dz, 0.78, 0.34, GLASS, M.WINDOW); F.box(X + 0.08, 1.15, dz, 0.05, 2.2, 0.78, 0x5b7466, 0, 'kb'); F.box(X + 0.11, 2.36, dz, 0.12, 0.14, 1.0, LEAF, 0, 'k'); F.box(X + 0.13, 1.1, dz + 0.3, 0.05, 0.16, 0.05, 0xc9a24a, G);
  // Boxes of flowers in the windows, out from spring to autumn like the tables.
  for (const z of [1.8, -0.35]) { F.box(X + 0.32, 0.98, z, 0.24, 0.2, 1.5, 0x7a5232, M.BOARDS, 'k'); for (let i = 0; i < 9; i++) F.ball(X + 0.34, 1.14 + ((i * 5) % 3) * 0.04, z - 0.66 + i * 0.165, 0.11, 0.11, 0.1, 6, [0xc2527a, 0x587a45, 0xd88a9c][i % 3], i % 3 === 1 ? M.FOLIAGE : 0); }

  // The corner: the door stands back under a red beam that a thin green column carries, and the little tower rises over it.
  const c = k.wall(-1132.15, -2185.86, -1133.54, -2184.51, y), T = c.draw, tip = 1.02; // from the slanting wall to the corner of the two streets
  T.box(X / 2, 1.8, 0, X, 4, 1.95, 0x7d5a40, 0, 'kb'); c.board(1.62, 3.3, (g, W, h) => { box(g, 0, 0, W, h, '#33473f'); box(g, W * 0.12, h * 0.26, W * 0.76, h * 0.74, '#a4622f'); lamplight(g, W * 0.24, h * 0.32, W * 0.52, h * 0.36); box(g, W * 0.24, h * 0.76, W * 0.52, h * 0.16, '#8a4f24'); lamplight(g, W * 0.12, h * 0.05, W * 0.76, h * 0.16); box(g, W * 0.78, h * 0.58, W * 0.05, h * 0.1, '#e0bd6a'); }, X + 0.02, 1.66, 0, { px: 90 });
  for (const [y0, y1, e, col] of [[3.4, 3.86, 0, 0x8a4334], [3.86, 4.62, 0, GOLD], [4.62, 4.75, 0.1, 0xb9a88a]] as [number, number, number, number][]) { const P: XZ[] = [[0, 0.98 + e], [0, -0.98 - e], [tip + e, 0]]; T.quad([P[1][0], y0, P[1][1]], [P[2][0], y0, P[2][1]], [P[2][0], y1, P[2][1]], [P[1][0], y1, P[1][1]], col, col === GOLD ? B : 0, true); T.quad([P[2][0], y0, P[2][1]], [P[0][0], y0, P[0][1]], [P[0][0], y1, P[0][1]], [P[2][0], y1, P[2][1]], col, col === GOLD ? B : 0, true); T.quad([0, y0, 0.98], [0, y0, -0.98], [P[2][0], y0, 0], [P[2][0], y0, 0], 0x5a4a3c, 0, true); T.quad([0, y1, 0.98 + e], [P[2][0], y1, 0], [0, y1, -0.98 - e], [0, y1, -0.98 - e], col, 0, true); }
  c.block([[0, 1], [0, -1], [tip, 0]], 3.4, 4.75); T.cyl(tip - 0.14, 0, 0, 3.4, 0.085, 0.085, 10, 0x4e7566, G); T.cyl(tip - 0.14, 0, 0, 0.3, 0.16, 0.11, 10, 0x4e7566, G); T.cyl(tip - 0.14, 0, 3.2, 3.4, 0.09, 0.17, 10, 0x4e7566, G); c.post(tip - 0.14, 0, 0.12, 0, 3.4); T.box(0.5, 3.36, 0, 0.3, 0.06, 0.3, 0xfff1cf, M.LAMP);
  const ox = 0.02, r = 1.18, oct = (i: number, q: number, h: number) => { const u = (Math.PI / 4) * (i + 0.5); return [ox + Math.cos(u) * q, h, Math.sin(u) * q]; };
  T.cyl(ox, 0, 4.7, 7.0, 0.8, 0.8, 8, GOLD, B, false); c.post(ox, 0, r * 0.95, 4.7, 7.4);
  for (let i = -2; i < 2; i++) { // four of eight sides show
    T.quad(oct(i + 1, r, 4.75), oct(i, r, 4.75), oct(i, r, 7.0), oct(i + 1, r, 7.0), RED, B);
    const u = (Math.PI / 4) * (i + 1); c.frame(ox + Math.cos(u) * r * 0.924, 0, Math.sin(u) * r * 0.924, -u); T.box(0.03, 5.82, 0, 0.08, 2.2, 0.62, 0x6d7a68, 0, 'k'); T.box(0.08, 5.42, 0, 0.04, 1.2, 0.48, GLASS, i % 2 ? M.WINDOW : M.GLASS, 'k'); T.box(0.08, 6.48, 0, 0.04, 0.6, 0.48, GLASS, M.WINDOW, 'k'); T.box(0.09, 6.1, 0, 0.12, 0.12, 0.76, STONE, 0, 'k'); T.box(0.08, 4.8, 0, 0.16, 0.14, 0.9, STONE, 0, 'k'); c.frame();
  }
  const bell: XZ[] = [[1.42, 6.95], [1.4, 7.12], [1.3, 7.42], [1.12, 7.74], [0.82, 8.06], [0.48, 8.36], [0.22, 8.68], [0.1, 9.05]]; for (let i = 0; i + 1 < bell.length; i++) for (let e = 0; e < 8; e++) T.quad(oct(e + 1, bell[i][0], bell[i][1]), oct(e, bell[i][0], bell[i][1]), oct(e, bell[i + 1][0], bell[i + 1][1]), oct(e + 1, bell[i + 1][0], bell[i + 1][1]), e % 2 ? COPPER : 0x82b197, G);
  for (let e = 0; e < 8; e++) T.quad([ox, 6.95, 0], [ox, 6.95, 0], oct(e, 1.4, 6.95), oct(e + 1, 1.4, 6.95), 0x55675c); T.ball(ox, 9.12, 0, 0.13, 0.15, 0.13, 8, COPPER, G); T.beam([ox, 9.2, 0], [ox, 9.75, 0], 0.04, COPPER, G);
  // The upright neon sign hangs over Belmont Avenue, so it reads from both ways along it.
  p.frame(); const nz = -17.75; D.box(1.35, 6.0, nz, 0.98, 4.5, 0.26, 0x3f5f52, G); for (const h of [4.3, 7.6]) D.beam([0.05, h, nz], [0.9, h, nz], 0.08, 0x2a2d30); p.block([[0.85, nz - 0.14], [1.85, nz - 0.14], [1.85, nz + 0.14], [0.85, nz + 0.14]], 3.75, 8.25);
  for (const s of [1, -1]) p.board(0.9, 4.4, (g, W, h) => { box(g, 0, 0, W, h, '#2a3b34'); g.strokeStyle = '#ff5a6e'; g.lineWidth = W * 0.05; g.strokeRect(W * 0.08, W * 0.08, W * 0.84, h - W * 0.16); [...'SCHUBAS'].forEach((t, i) => write(g, t, W / 2, h * (0.1 + i * 0.133), W * 0.62, h * 0.105, '#ff6f86', { lit: true, weight: 700, font: SERIF })); }, 1.35, 6.0, nz + s * 0.145, { a: (-s * Math.PI) / 2, key: 'schneon', px: 90 });
}

/** Tied House next door: a plain box of brown brick from 2018 with crosses left out of the wall for a lamp to shine through, glass below it, and a yard with
 *  timber beams between it and the tavern. */
export function tiedHouse(k: Kit) {
  const R: XZ[] = [[-1132.9, -2172.65], [-1132.78, -2164.55], [-1098.29, -2164.89], [-1098.58, -2172.95], [-1115.04, -2172.65]], y = k.ground(-1136, -2171), H = 8.45, brick = 0xa07e60, F = 3.25;
  edges(k, R, y, (p, l, i) => {
    const D = p.draw; if (i !== 0) { D.box(0, H / 2 - 0.3, 0, 0.1, H + 0.6, l + 0.04, i === 4 ? 0xb98a66 : brick, B, 'kbt'); return; }
    D.box(0, (H + F) / 2, 0, 0.12, H - F, l + 0.06, brick, B, 'k'); D.box(0.02, H + 0.03, 0, 0.3, 0.1, l + 0.16, 0x4a4642, 0);
    p.board(5.4, 2.6, (c, W, h) => { c.clearRect(0, 0, W, h); const n = 13, m = 9; for (let r = 0; r < m; r++) for (let e = 0; e < n; e++) { const x = (W * (e + (r % 2 ? 1 : 0.5))) / (n + 0.5), v = (h * (r + 0.5)) / m, q = h / m; glow(c, x - q * 0.42, v - q * 0.17, q * 0.84, q * 0.34, '#efe2bf'); glow(c, x - q * 0.2, v - q * 0.4, q * 0.4, q * 0.8, '#efe2bf'); } }, 0.08, 6.0, 0.4, { px: 80 });
    // Street floor: two panes and a black door panel, then a door of yellow oak.
    D.box(-0.1, F / 2, 0, 0.14, F, l, 0x1f2224, 0, 'kb'); p.board(l - 0.1, F - 0.1, (c, W, h) => { box(c, 0, 0, W, h, '#1f2224'); lamplight(c, W * 0.02, h * 0.04, W * 0.3, h * 0.9, '#4a4438'); lamplight(c, W * 0.34, h * 0.04, W * 0.22, h * 0.9, '#4a4438'); box(c, W * 0.02, h * 0.62, W * 0.54, h * 0.03, '#d9d4c6'); for (let i = 0; i < 6; i++) box(c, W * (0.04 + i * 0.085), h * 0.7, W * 0.035, h * 0.16, '#2f5a4a'); box(c, W * 0.74, h * 0.03, W * 0.25, h * 0.97, '#b98a4a'); box(c, W * 0.865, h * 0.03, W * 0.004, h * 0.97, '#7a5a30'); }, -0.02, F / 2, 0, { px: 80 });
    for (let e = 0; e < 14; e++) for (const t of [-0.5, 0, 0.5]) D.quad([0.35, 0, 3.6 - e * 0.32], [0.35, 0, 3.64 - e * 0.32], [0.35 + t * 0.4, 0.75, 3.62 - e * 0.32 + t * 0.2], [0.35 + t * 0.4, 0.75, 3.6 - e * 0.32 + t * 0.2], 0x7f9a52, 0, true);
  });
  mass(k, R, y, -1, H, 0x6b6660);
  // The yard: a low white wall, four beams of glued timber, a fireplace of old copper at the back and tables from spring to autumn.
  const p = k.wall(-1132.99, -2178.42, -1132.9, -2172.65, y), D = p.draw, W0 = 5.7;
  p.box(-0.3, 0.45, 0.85, 0.6, 1.1, W0 - 1.7, 0xd9d5ca, CUT, 'b'); for (let i = 0; i < 9; i++) D.ball(-0.3, 1.08, 2.55 - i * 0.42, 0.24, 0.2, 0.24, 6, i % 2 ? 0x6b8a4c : 0x55793f, M.FOLIAGE);
  for (const x of [-0.5, -3.6, -6.7, -9.8]) { D.box(x, 3.3, 0, 0.26, 0.5, W0 + 0.1, 0xc79a62, M.BOARDS); p.block([[x - 0.13, -W0 / 2], [x + 0.13, -W0 / 2], [x + 0.13, W0 / 2], [x - 0.13, W0 / 2]], 3.05, 3.55); } D.box(-5.2, 3.62, -W0 / 2 + 0.5, 10, 0.12, 1, 0xc79a62, M.BOARDS);
  p.box(-5.2, 1.3, W0 / 2 - 0.45, 2.6, 2.6, 0.9, 0x5f9080, G, 'b'); D.box(-5.2, 4.2, W0 / 2 - 0.4, 1.3, 3.4, 0.7, 0x6fa08c, G, 'b'); D.box(-5.2, 0.75, W0 / 2 - 0.92, 1.4, 0.9, 0.06, 0x1c1a18); D.box(-5.2, 0.55, W0 / 2 - 0.96, 0.9, 0.3, 0.05, 0xff9a3c, M.LAMP);
  for (const [i, x] of spread(8, 2.6).entries()) { const X = x - 5.4, z = i % 2 ? -0.9 : 0.8; D.cyl(X, z, 0, 0.72, 0.05, 0.05, 6, 0x24282a, 0, false); D.box(X, 0.74, z, 0.8, 0.05, 0.8, 0xa9814f, M.BOARDS); p.post(X, z, 0.45, 0, 0.8); for (const s of [1, -1]) { D.box(X + s * 0.72, 0.45, z, 0.4, 0.05, 0.42, 0x24282a); D.box(X + s * 0.9, 0.72, z, 0.05, 0.5, 0.42, 0x24282a); for (const e of [0.17, -0.17]) D.box(X + s * 0.72, 0.22, z + e, 0.34, 0.44, 0.03, 0x24282a); } }
}
