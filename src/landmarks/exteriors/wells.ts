import { M } from '../../game/art';
import { arcade, fill, lancet, opening, Q, ring } from './arches';
import { blade, box, front, glow, label, lamplight, SERIF, write, type Kit, type Place } from './kit';
import { bar, stage } from './roofs';
import { skin } from './stages';

const G = M.GLOSS, B = M.BRICK, CUT = M.CONCRETE, stone = 0xd8d0c0, IRON = 0x24282a;

/** Lamp on a bent arm over a sign or a door. */
const gooseneck = (p: Place, x: number, y: number, z: number) => { const D = p.draw; D.tube([[x, y, z], [x + 0.35, y + 0.42, z], [x + 0.75, y + 0.36, z], [x + 0.85, y + 0.1, z]], [0.035, 0.035, 0.035, 0.035], 6, IRON); D.cyl(x + 0.85, z, y - 0.12, y + 0.12, 0.24, 0.07, 10, IRON); D.cyl(x + 0.85, z, y - 0.15, y - 0.11, 0.13, 0.13, 8, 0xffe3ad, M.LAMP); };

/** A row of four fronts by North Avenue: the corner with its great arches, a house with a turret, the comedy club behind
 *  three arches saved from a theatre by Adler and Sullivan, and a plain brick one. */
export function secondCity(k: Kit) {
  const p = k.wall(1253.6, 946.4, 1253.1, 910), D = p.draw, H = 18.45;
  // --- the club: grey brick and stone, from 10.5 to -1
  const c = 4.75, a = -1, b = 10.5, grey = 0xa49a92;
  skin(p, a, b, 5.4, H, grey); D.box(0.16, 5.85, c, 0.32, 0.7, b - a, stone, CUT, 'k'); D.box(0.35, H + 0.05, c, 0.95, 0.5, b - a + 0.1, 0x40383a, 0); D.box(0.2, H - 0.75, c, 0.24, 0.7, b - a, stone, CUT, 'k');
  for (const z of [c + 3.6, c, c - 3.6]) {
    D.box(0.17, 9.9, z, 0.1, 8, 2.7, stone, CUT, 'k'); fill(D, 0.215, 13.9, z, 1.35, 0.5, stone, CUT, 12); ring(D, 0.14, 13.9, z, 1.35, 0.42, 0.5, 0.2, 0xe4dccd, CUT, { n: 14, jambs: false }); D.box(0.3, 16.0, z, 0.2, 0.5, 0.36, 0xe4dccd); D.box(0.24, 14.3, z + 1.8, 0.2, 0.24, 0.9, 0xe4dccd, 0, 'k');
    for (const s of [0.66, -0.66]) { opening(D, 0.22, 7.0, z + s, 0.98, 3.1, { frame: 0x5d5348, on: s > 0 && z === c }); lancet(D, 0.215, 11.9, z + s, 0.98, 3.0, { trim: 0x8b7f72, band: 0.08, glass: 0x4a6a88, bars: 1, sill: false, n: 8 }); D.box(0.235, 11.0, z + s, 0.05, 1.15, 0.95, 0xc6bdad, 0, 'k'); }
    D.box(0.25, 10.6, z, 0.08, 7.4, 0.12, 0xe4dccd, 0, 'k');
  }
  // The arcade, with a head over every pillar and leaves between them.
  D.box(0.2, 2.6, c, 0.06, 5.2, b - a - 0.4, 0x1e1a1c, 0, 'k'); arcade(D, 1.15, 0.95, a + 0.05, b - 0.05, -0.4, 5.5, [c + 3.35, c, c - 3.35], 1.5, 2.75, 0xd9cba8, CUT, 14); D.box(0.65, 5.58, c, 1.3, 0.22, b - a + 0.1, 0xe6dabb, CUT);
  p.board(10.6, 4.9, (q, w, h) => { box(q, 0, 0, w, h, '#1e1a1c'); for (const [i, t] of ['#7d1a1d', '', '#7d1a1d'].entries()) { const x = w * (0.184 + i * 0.316); if (t) { box(q, x - w * 0.12, h * 0.28, w * 0.24, h * 0.6, t); glow(q, x - w * 0.075, h * 0.36, w * 0.15, h * 0.34, '#efe6cf'); q.fillStyle = '#c9b98f'; q.beginPath(); q.moveTo(x - w * 0.012, h * 0.36); q.lineTo(x + w * 0.012, h * 0.36); q.lineTo(x + w * 0.055, h * 0.7); q.lineTo(x - w * 0.055, h * 0.7); q.fill(); q.fillStyle = '#1e1a1c'; q.fillRect(x - w * 0.022, h * 0.53, w * 0.044, h * 0.018); for (const e of [-0.02, 0.014]) q.fillRect(x + w * e, h * 0.53, w * 0.006, h * 0.15); q.fillRect(x - w * 0.018, h * 0.62, w * 0.036, h * 0.012); write(q, i ? 'TWO SHOWS' : 'TONIGHT', x, h * 0.79, w * 0.18, h * 0.08, '#efe6cf', { lit: true }); } else for (const s of [-1, 1]) lamplight(q, x + (s > 0 ? w * 0.006 : -w * 0.115), h * 0.36, w * 0.109, h * 0.6, '#4a4038'); } }, 0.24, 2.45, c, { px: 60 });
  for (const m of [c + 3.35, c, c - 3.35]) { ring(D, 1.13, -0.3, m, 1.5, 0.22, 3.05, 0.13, 0xe9dfc4, CUT, { n: 16, jambs: false }); for (let i = 0; i < 9; i++) { const t = (Math.PI * (i + 0.5)) / 9; D.ball(1.2, 2.75 + Math.sin(t) * 1.95, m + Math.cos(t) * 1.95, 0.07, 0.1, 0.14, 6, i % 2 ? 0xc7b78f : 0xe9dfc4, CUT); } }
  [c + 5.03, c + 1.675, c - 1.675, c - 5.03].forEach((z, i) => {
    if (i === 1 || i === 2) { D.cyl(1.0, z, 0.9, 2.5, 0.2, 0.17, 12, 0xe9dfc4, CUT); D.box(1.0, 0.45, z, 0.5, 1.3, 0.5, 0xcdbd95, CUT, 'b'); D.box(1.0, 2.62, z, 0.5, 0.3, 0.5, 0xe9dfc4, CUT); }
    const y = 4.55, f = 0xe9dfc4; D.disc(1.17, y, z, 0.5, 14, 0xc7b78f, CUT); D.ball(1.26, y, z, 0.2, 0.3, 0.21, 10, f, CUT); D.box(1.47, y - 0.02, z, 0.07, 0.12, 0.06, f); D.ball(1.24, y + 0.14, z, 0.2, 0.22, 0.25, 8, i === 1 ? 0xb9a77c : 0xcdbd95, CUT); if (i !== 0 && i !== 2) D.ball(1.33, y - 0.24, z, 0.14, 0.22, 0.16, 8, i === 1 ? 0xb9a77c : 0xcdbd95, CUT);
    gooseneck(p, 0.32, 6.1, z);
  });
  for (let i = 0; i < 26; i++) D.box(1.18, 5.25, a + 0.4 + i * 0.43, 0.08, 0.2, 0.24, i % 2 ? 0xc7b78f : 0xe9dfc4, 0, 'k');
  p.block([[0, a], [1.15, a], [1.15, b], [0, b]], -0.4, 5.6);
  // The long red banner on its poles.
  const bz = a + 0.55; for (const y of [6.7, 16.2]) D.beam([0.1, y, bz], [1.95, y, bz], 0.06, IRON); D.box(1.1, 11.45, bz, 1.5, 9.3, 0.06, 0x8e1420);
  for (const s of [1, -1]) p.board(1.5, 9.3, (q, w, h) => { box(q, 0, 0, w, h, '#8e1420'); q.save(); q.translate(w / 2, h * 0.45); q.rotate(-Q); write(q, 'The Second City', 0, 0, h * 0.82, w * 0.72, '#ffe9d2', { font: SERIF, weight: 700, italic: true, lit: true }); q.restore(); write(q, 'SINCE', w / 2, h * 0.935, w * 0.5, h * 0.018, '#ffe9d2'); write(q, '1959', w / 2, h * 0.962, w * 0.6, h * 0.026, '#ffe9d2'); }, 1.1, 11.45, bz + s * 0.045, { a: -s * Q, key: 'sc-banner', px: 90 });

  // --- the house with the turret, from 10.5 to 20
  const rough = 0xccb8a6, green = 0x3f564e, m = 15.25; skin(p, 10.5, 20, 4.6, H, rough, M.ROCK, 0.18); D.box(0.4, H - 0.1, m, 0.95, 1.1, 9.5, 0x3a3432, 0); for (let i = 0; i < 12; i++) D.box(0.95, H - 0.55, 10.95 + i * 0.78, 0.3, 0.5, 0.2, 0x3a3432);
  D.box(0.12, 2.2, m, 0.24, 5, 9.5, 0x22282a, 0, 'k'); p.board(9.1, 3.9, front('wdww', { wall: '#22282a', frame: '#3f564e', base: '#1a1e20', band: '#3f564e' }), 0.25, 1.95, m, { px: 64 }); D.box(0.35, 4.55, m, 0.7, 0.35, 9.5, green);
  { const T = p.thin; T.quad([0.26, 3.9, 14.6], [1.3, 3.05, 14.6], [1.3, 3.05, 11.4], [0.26, 3.9, 11.4], 0xd5663a, M.FABRIC); for (const s of [11.4, 14.6]) T.quad([0.26, 3.9, s], [0.26, 3.05, s], [1.3, 3.05, s], [1.3, 3.05, s], 0xd5663a, M.FABRIC); }
  // Two storeys of green iron bay.
  D.box(0.6, 11, 13.2, 0.9, 10.4, 2.5, green, 0, 'k'); D.box(0.65, 5.65, 13.2, 1.15, 0.5, 2.8, 0x33463f); D.box(0.65, 10.9, 13.2, 1.1, 0.5, 2.75, 0x33463f); D.box(0.65, 16.3, 13.2, 1.15, 0.4, 2.85, 0x33463f); D.quad([1.2, 16.5, 14.6], [1.2, 16.5, 11.8], [0.18, 17.3, 12.4], [0.18, 17.3, 14], 0x5d7f70);
  for (const y of [6.4, 11.7]) { for (const z of [12.6, 13.8]) opening(D, 1.06, y, z, 0.95, 3.7, { frame: 0x2d5a6a, on: y < 7 && z > 13 }); for (const s of [1, -1]) D.box(0.62, y + 1.85, 13.2 + s * 1.26, 0.6, 3.6, 0.04, 0x33404a, G); }
  { const tz = 18.1, tx = 0.35, r = 1.65; D.cyl(tx, tz, 5.2, H + 1.6, r, r, 16, green, 0, false); D.cyl(tx, tz, 4.4, 5.25, r - 0.7, r + 0.2, 16, 0x33463f); for (const y of [10.4, 15.9, H + 1.4]) D.cyl(tx, tz, y, y + 0.55, r + 0.12, r + 0.2, 16, 0x33463f); stage(D, tx, tz, H + 1.9, H + 7.2, r + 0.35, 0.05, 16, 0x5d6a68, G); D.cyl(tx, tz, H + 7, H + 8.2, 0.06, 0.02, 6, 0x5d6a68); D.ball(tx, H + 7.3, tz, 0.14, 0.18, 0.14, 8, 0x5d6a68);
    for (const t of [-0.75, 0, 0.75]) { p.frame(tx + Math.cos(t) * r, 0, tz - Math.sin(t) * r, t); for (const y of [6.3, 11.8]) opening(D, -0.02, y, 0, 0.95, 3.4, { frame: 0x2d5a6a, on: t > 0 && y > 7 }); opening(D, -0.02, 17, 0, 0.7, 1.7, { frame: 0x2d5a6a, ny: 1 }); p.frame(); } p.block([[0, tz - 1.6], [1.9, tz - 1.2], [1.9, tz + 1.2], [0, tz + 1.6]], 4.5, H + 2); }

  // --- red brick up to the alley, from -1 to -18.2
  const red = 0xad5f47, clay = 0xc27d5b, w = -9.6; skin(p, -18.2, -1, 4.9, H, red); D.box(0.13, 2.3, w, 0.26, 5.3, 17.2, stone, CUT, 'k'); D.box(0.2, 5.05, w, 0.4, 0.3, 17.25, 0xe6dfd0); D.box(0.25, H + 0.05, w, 0.7, 0.45, 17.3, clay);
  p.board(16, 3.9, front('wwbdbwwbww', { wall: '#d8d0c0', frame: '#3a2a26', base: '#a89f8e' }), 0.275, 2.0, w, { px: 58 });
  for (let i = 0; i < 4; i++) { const z = w + 6.3 - i * 4.2; D.box(0.2, 11.5, z, 0.16, 12.6, 2.7, clay, CUT, 'k'); for (let f = 0; f < 3; f++) { const y = 6.6 + f * 4.0; for (const s of [0.62, -0.62]) opening(D, 0.27, y, z + s, 1.05, 2.4, { frame: 0x3a322e, on: (i * 3 + f * 5) % 4 === 0 && s > 0 }); D.box(0.3, y - 0.8, z, 0.06, 0.85, 2.3, 0xd18e6c, 0, 'k'); D.disc(0.34, y - 0.8, z, 0.3, 12, clay); } }

  // --- the corner: two storeys of arches in yellow brick, stone bands, dark awnings
  const yb = 0x937863, corner = (q: Place, L: number, n: number) => {
    const E = q.draw, u = L / n; skin(q, -L / 2, L / 2, -0.4, H, yb); for (const y of [5.0, 14.2, 17.3]) E.box(0.2, y, 0, 0.3, 0.34, L + 0.1, stone, CUT, 'k'); E.box(0.3, H + 0.05, 0, 0.8, 0.45, L + 0.5, stone, CUT);
    for (let i = 0; i < n; i++) { const z = L / 2 - u * (i + 0.5), r = Math.min(2.6, u * 0.34); fill(E, 0.17, 5.6, z, r, 5, 0x2e3a42, i % 2 ? M.WINDOW : M.GLASS, 14); ring(E, 0.14, 5.6, z, r, 0.4, 5, 0.2, stone, CUT, { n: 16, jambs: false }); for (const e of [-0.33, 0, 0.33]) E.box(0.2, 5.6 + (5 + r * 0.9) / 2, z + e * r * 1.5, 0.05, 5 + r * 0.75, 0.08, 0x23292a, 0, 'k'); for (const y of [7.6, 9.6, 10.8]) E.box(0.2, y, z, 0.05, 0.08, r * 2, 0x23292a, 0, 'k'); opening(E, 0.14, 15, z, r * 1.9, 1.7, { nx: 3, ny: 1, sill: stone });
      E.box(0.19, 2.1, z, 0.1, 3.9, u * 0.74, 0x23201e, 0, 'k'); q.board(u * 0.7, 3.4, front(i === n >> 1 ? 'wdw' : 'ww', { wall: '#23201e', frame: '#141414', base: '#2d2926' }), 0.255, 1.85, z, { px: 60, key: `cn${n}${i === n >> 1}` }); const T = q.thin; T.quad([0.2, 4.5, z + u * 0.36], [1.3, 3.5, z + u * 0.36], [1.3, 3.5, z - u * 0.36], [0.2, 4.5, z - u * 0.36], 0x24332c, M.FABRIC); T.quad([1.3, 3.22, z + u * 0.36], [1.3, 3.22, z - u * 0.36], [1.3, 3.5, z - u * 0.36], [1.3, 3.5, z + u * 0.36], 0x24332c, M.FABRIC); E.box(0.2, 3.2, z - u / 2 + 0.1, 0.2, 0.7, 0.16, 0xffe3ad, M.LAMP); }
  };
  corner(k.wall(1225, 968.5, 1255.4, 967.9, p.y), 30.4, 5); const q = k.wall(1255.4, 967.9, 1255, 948.2, p.y); corner(q, 19.7, 3);
  blade(q, 'PIPERS ALLEY', { z: -9, y: 6.6, h: 7.6, d: 1.1, body: 0x1b1a19, css: '#1b1a19', color: '#d8e6ff', edge: 0x8b8f91 });
}

/** Zanies, small and black under a white box with red letters, and the tobacco shop next door with its wall of glass bricks. */
export function zanies(k: Kit) {
  const p = k.wall(1257.6, 1054.7, 1257.5, 1047.7), D = p.draw, H = 5.4;
  skin(p, -3.5, 3.5, -0.4, H, 0x2a2523, M.BOARDS); D.box(0.25, H + 0.06, 0, 0.6, 0.24, 7.1, 0x191615); D.box(0.02, H + 0.9, 0, 0.12, 1.5, 7, 0x4a3a31, M.BOARDS);
  D.box(0.62, 3.95, 0.1, 0.5, 1.5, 5.6, 0xc6281f, 0); const sign = (c: CanvasRenderingContext2D, W: number, h: number) => { box(c, 0, 0, W, h, '#c6281f'); glow(c, W * 0.018, h * 0.07, W * 0.964, h * 0.86, '#f8f4e6'); [...'ZANIES'].forEach((t, i) => { c.save(); c.translate(W * (0.135 + i * 0.147), h * (0.51 + (i % 2 ? 0.035 : -0.03))); c.rotate([-0.12, 0.06, -0.05, 0.1, -0.07, 0.12][i]); write(c, t, 0, 0, W * 0.135, h * 0.66, '#c6281f', { font: SERIF, weight: 900 }); c.restore(); }); };
  p.board(5.6, 1.5, sign, 0.885, 3.95, 0.1, { px: 110 }); for (const s of [1, -1]) p.board(0.46, 1.4, (c, W, h) => { glow(c, 0, 0, W, h, '#f8f4e6'); }, 0.62, 3.95, 0.1 + s * 2.815, { a: -s * Q, key: 'zs' });
  // Faces of the last weeks in lit frames, and the door.
  D.box(0.24, 1.55, 1.2, 0.2, 1.7, 3.9, 0x171413); p.board(3.7, 1.5, (c, W, h) => { glow(c, 0, 0, W, h, '#e9dcc0'); for (let i = 0; i < 10; i++) { const x = W * (0.02 + (i % 5) * 0.196), y = h * (0.05 + (i > 4 ? 0.48 : 0)), w = W * 0.17, v = h * 0.42; box(c, x, y, w, v, ['#6a2a24', '#23394a', '#5a5344', '#3d2b3f', '#2f4a37'][(i * 3) % 5]); c.fillStyle = '#e8cfae'; c.beginPath(); c.arc(x + w / 2, y + v * 0.42, v * 0.19, 0, 7); c.fill(); c.beginPath(); c.ellipse(x + w / 2, y + v, w * 0.33, v * 0.3, 0, Math.PI, 0); c.fill(); c.strokeStyle = '#3a2018'; c.lineWidth = Math.max(1.5, v * 0.03); c.beginPath(); c.arc(x + w / 2, y + v * 0.44, v * 0.09, 0.3, 2.84); c.stroke(); } }, 0.355, 1.55, 1.2, { px: 110 });
  D.box(0.2, 1.35, -2.1, 0.12, 2.7, 1.5, 0x5a1a17, 0, 'k'); D.box(0.27, 1.6, -2.1, 0.04, 1.3, 0.8, 0x4a4038, M.WINDOW, 'k'); D.box(0.3, 1.25, -1.6, 0.06, 0.3, 0.05, 0xc9a24a, G); p.board(1.4, 0.36, label('TWO DRINK MINIMUM', '#f6edd6', '#5a1a17', { lit: true }), 0.27, 2.52, -2.1, { px: 170 });
  const tub = (x: number, z: number, l: number, f: number) => { p.box(x, 0.26, z, 0.62, 0.62, l, 0xb9ad98, CUT, 'b'); D.box(x, 0.6, z, 0.68, 0.08, l + 0.06, 0xcfc4ae); for (let i = 0; i < Math.round(l / 0.32); i++) D.ball(x + (i % 2 ? 0.1 : -0.1), 0.74, z - l / 2 + 0.2 + i * 0.32, 0.2, 0.17, 0.2, 7, i % 3 ? 0x4c7a3a : f, M.FOLIAGE); };
  for (const z of [2.7, 0.4]) { tub(1.05, z, 1.2, 0x6a8f46); D.cyl(1.05, z, 0.7, 2.1, 0.32, 0.03, 9, 0x3f6b36, M.FOLIAGE); }

  // Next door.
  const q = k.wall(1257.5, 1046.7, 1257.4, 1038.9, p.y), E = q.draw; skin(q, -3.9, 3.9, -0.4, 7.7, 0x8d6e55); E.box(0.25, 7.75, 0, 0.6, 0.3, 7.9, 0x5a4636);
  E.box(0.2, 5.6, 0, 0.14, 3.1, 7, 0x6b5746, 0, 'k'); q.board(6.8, 2.9, (c, W, h) => { lamplight(c, 0, 0, W, h, '#8ea3a0'); for (let i = 0; i <= 26; i++) box(c, (W * i) / 26 - 1, 0, 2, h, '#5d6f6c'); for (let i = 0; i <= 11; i++) box(c, 0, (h * i) / 11 - 1, W, 2, '#5d6f6c'); }, 0.28, 5.6, 0, { px: 60 });
  E.box(0.7, 3.75, 0, 1.4, 0.4, 7.5, 0x6b4a30, M.BOARDS); for (const z of [3.2, 0.9]) E.cyl(1.1, z, 0, 3.6, 0.09, 0.09, 8, 0x6b4a30); for (const z of [2.6, 0, -2.6]) E.box(0.8, 3.52, z, 0.24, 0.05, 0.24, 0xfff1cf, M.LAMP);
  q.board(7.2, 3.3, front('wwdw', { wall: '#4a3426', frame: '#2a1d14', base: '#3a291d' }), 0.155, 1.75, 0, { px: 80 }); q.board(1.6, 0.8, (c, W, h) => { box(c, 0, 0, W, h, '#23180f'); write(c, 'UP DOWN', W / 2, h * 0.33, W * 0.86, h * 0.34, '#ff6a4a', { lit: true }); write(c, 'TOBACCO', W / 2, h * 0.72, W * 0.86, h * 0.28, '#ff6a4a', { lit: true }); }, 0.2, 2.75, -1.1, { px: 130 });
  tubOn(q, 1.9, 2.6); function tubOn(o: Place, x: number, z: number) { o.box(x, 0.28, z, 0.8, 0.66, 2, 0x9a6a4c, B, 'b'); for (let i = 0; i < 9; i++) o.draw.ball(x + ((i * 7) % 3) * 0.17 - 0.17, 0.72, z - 0.8 + i * 0.2, 0.22, 0.2, 0.22, 7, [0xa03a5a, 0x5a7f3c, 0xc05a78][i % 3], M.FOLIAGE); }
}

/** The iron gate over the sidewalk south of North Avenue: two lattice legs, a wheel between them, and the name of the neighbourhood. */
export function oldTownGate(k: Kit) {
  const p = k.at(1260.6, 1006.5, Q), D = p.draw, W = 2.35, H = 3.9, c = 0x3a4446;
  const scrolls = (n: number, m: number) => (q: CanvasRenderingContext2D, w: number, h: number) => { q.clearRect(0, 0, w, h); q.strokeStyle = '#3a4446'; q.lineWidth = Math.max(3, Math.min(w / n, h / m) * 0.13); const u = w / n, v = h / m, r = Math.min(u, v) * 0.36; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = u * (i + 0.5), y = v * (j + 0.5), s = (i + j) % 2 ? 1 : -1; q.beginPath(); for (let a = 0; a < 9; a += 0.3) { const e = r * (1 - a / 11); q.lineTo(x + Math.cos(a * s) * e, y + Math.sin(a * s) * e); } q.stroke(); q.beginPath(); q.moveTo(x - u * 0.5, y + s * v * 0.5); q.lineTo(x - r * 0.7 * s, y + r * 0.7); q.moveTo(x + u * 0.5, y - s * v * 0.5); q.lineTo(x + r * 0.7 * s, y - r * 0.7); q.stroke(); } };
  for (const s of [1, -1]) {
    // Each leg is wide at the foot and narrow at the top.
    const f = s * W; bar(D, [0, 0, f + s * 0.32], [0, H, f + s * 0.05], 0.1, c); bar(D, [0, 0, f - s * 0.38], [0, H, f - s * 0.45], 0.1, c); D.box(0, 0.12, f - s * 0.03, 0.34, 0.24, 1, 0x8f8a80, CUT, 'b'); p.board(0.66, H - 0.35, scrolls(2, 11), 0, H / 2 + 0.1, f - s * 0.12, { both: true, cut: true, key: 'gleg', px: 110 }); p.bump(-0.17, 0.17, f - 0.5, f + 0.5, 0, H);
  }
  for (const y of [H, H + 0.42]) D.box(0, y, 0, 0.14, 0.09, W * 2 + 0.5, c); p.board(W * 2 + 0.3, 0.36, scrolls(13, 1), 0, H + 0.21, 0, { both: true, cut: true, key: 'gbar', px: 110 });
  // The wheel: a half circle over the bar and a smaller sweep under it, with the name.
  const R = 1.72, n = 20; for (const [r, w] of [[R, 0.1], [R - 0.24, 0.05]]) for (let i = 0; i < n; i++) { const a = (Math.PI * 2 * i) / n, b = (Math.PI * 2 * (i + 1)) / n, y = H + 0.1; bar(D, [0, y + Math.sin(a) * r, Math.cos(a) * r], [0, y + Math.sin(b) * r, Math.cos(b) * r], w, c); }
  p.board((R - 0.05) * 2, (R - 0.05) * 2, (q, w, h) => { q.save(); q.beginPath(); q.arc(w / 2, h / 2, w * 0.49, 0, 7); q.clip(); scrolls(7, 7)(q, w, h); q.clearRect(w * 0.04, h * 0.55, w * 0.92, h * 0.2); q.restore(); }, 0, H + 0.1, 0, { both: true, cut: true, key: 'gwheel', px: 110 });
  D.box(0, H - 0.42, 0, 0.09, 0.62, 3.0, 0x2a3032); for (const a of [0, Math.PI]) p.board(2.95, 0.58, label('OLD TOWN', '#f0dfae', '#2a3032', { lit: true, font: SERIF, weight: 700 }), a ? -0.06 : 0.06, H - 0.42, 0, { a, key: 'gname', px: 130 });
}
