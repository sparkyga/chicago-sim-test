import { M } from '../../game/art';
import { volume, win } from '../exteriors/facade';
import { box, SANS, SERIF, write, type Kit, type Place } from '../exteriors/kit';
import { pitched, square, type XZ } from '../exteriors/roofs';
import { light } from '../exteriors/windows';
import { notice, railing, steps } from './wrigleyville-churches';

const B = M.BRICK, ST = M.STONE, CUT = M.CONCRETE, Q = Math.PI / 2;
const rect = (x0: number, x1: number, z0: number, z1: number): XZ[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

/** Flagpole with the flags of the country and the city. */
export function pole(p: Place, x: number, z: number, h: number, a = 0, both = true) {
  const y = p.under(x, z), D = p.draw; D.cyl(x, z, y - 0.1, y + h, 0.075, 0.045, 8, 0x8f9496, M.METAL); D.ball(x, y + h + 0.08, z, 0.11, 0.11, 0.11, 6, 0xc9a24a, M.METAL); D.cyl(x, z, y, y + 0.3, 0.2, 0.16, 8, 0x8f9496); p.post(x, z, 0.1, y, y + h);
  p.board(1.9, 1.05, (c, w, H) => { for (let i = 0; i < 13; i++) box(c, 0, (H * i) / 13, w, H / 13 + 1, i % 2 ? '#f2efe8' : '#b1303a'); box(c, 0, 0, w * 0.42, H * 0.54, '#2d3f73'); c.fillStyle = '#f2efe8'; for (let i = 0; i < 20; i++) c.fillRect(w * (0.03 + (i % 5) * 0.08), H * (0.05 + Math.floor(i / 5) * 0.13), 2, 2); }, x + Math.sin(a) * 1.02, y + h - 0.7, z + Math.cos(a) * 1.02, { a, both: true, key: 'usa', px: 48 });
  if (both) p.board(1.6, 0.95, (c, w, H) => { box(c, 0, 0, w, H, '#f4f2ea'); for (const e of [0.2, 0.68]) box(c, 0, H * e, w, H * 0.14, '#8fc3e0'); c.fillStyle = '#c8323a'; for (let i = 0; i < 4; i++) { c.beginPath(); for (let j = 0; j < 12; j++) { const r = (j % 2 ? 0.05 : 0.11) * H, t = (j / 12) * 6.283; c.lineTo(w * (0.2 + i * 0.2) + Math.cos(t) * r, H * 0.51 + Math.sin(t) * r); } c.fill(); } }, x + Math.sin(a) * 0.87, y + h - 1.85, z + Math.cos(a) * 0.87, { a, both: true, key: 'city', px: 48 });
}

/** Merlo Library, 644 W Belmont, 1942 and 2020: a plain box of golden brick, a long window in a frame of limestone, a glass porch with two carved figures on its roof. */
export function merlo(k: Kit) {
  const p = k.at(313.95, -2239.1, -Q, 4.65), D = p.draw, br = 0xbd8a5c, st = 0xd9ccae, H = 9.3, L = (m: number) => 8.65 - m, steel = 0x33393c;
  volume(p, rect(-34, 0, -8.65, 8.65), -0.6, H, br, B, { parapet: 0.7 }); D.box(0, H + 0.05, 0, 0.36, 0.1, 17.4, st, CUT); for (const s of [1, -1]) D.box(-17, H + 0.05, s * 8.65, 34, 0.1, 0.36, st, CUT);
  // Long window upstairs, in two parts inside one stone frame.
  { const y = 5.95, h = 1.75, a = 3.2, b = 16.5; D.box(0.06, y - 0.1, L((a + b) / 2), 0.2, 0.2, b - a, st, CUT, 'k'); D.box(0.06, y + h + 0.1, L((a + b) / 2), 0.2, 0.2, b - a, st, CUT, 'k'); for (const m of [a, 6.35, b]) D.box(0.06, y + h / 2, L(m), 0.2, h + 0.36, m === 6.35 ? 0.5 : 0.2, m === 6.35 ? br : st, m === 6.35 ? B : CUT, 'k');
    win(D, 0, y, L(4.7), 2.7, h, { cols: 2, rows: 1, frame: steel, sill: false, lit: true }); win(D, 0, y, L(11.5), 9.6, h, { cols: 7, rows: 1, frame: steel, sill: false, lit: true }); }
  const Y = 0.95; D.box(1.5, Y / 2 - 0.3, L(6.6), 3, Y + 0.6, 8, 0xd3cec2, CUT, 'kb'); p.block(rect(0, 3, L(10.6), L(2.6)), -0.5, Y);
  for (let i = 1; i < 6; i++) { const h = Y - (Y * i) / 6; D.box(2.9 + i * 0.32, h / 2 - 0.3, L(6), 0.33, h + 0.6, 6.2, 0xd3cec2, CUT, 'kb'); p.block(rect(2.74 + i * 0.32, 3.07 + i * 0.32, L(9.1), L(2.9)), -0.5, h); }
  for (const m of [2.95, 6, 9.05]) { D.beam([3, Y + 0.9, L(m)], [4.9, 0.9, L(m)], 0.05, 0xc3c8ca, M.METAL); D.beam([3, Y, L(m)], [3, Y + 0.9, L(m)], 0.05, 0xc3c8ca, M.METAL); D.beam([4.9, 0, L(m)], [4.9, 0.9, L(m)], 0.05, 0xc3c8ca, M.METAL); }
  // Ramp toward the east behind a brick wall.
  D.quad([0.2, 0.02, L(17)], [2.4, 0.02, L(17)], [2.4, Y, L(10.5)], [0.2, Y, L(10.5)], 0xd3cec2, CUT, true); for (let i = 0; i < 6; i++) p.block(rect(0.1, 2.4, L(17 - i * 1.08), L(17 - (i + 1) * 1.08)), -0.5, Y * ((i + 0.6) / 6)); D.box(2.55, 0.35, L(13.8), 0.3, 1.7, 6.4, br, B, 'b'); D.box(2.55, 1.24, L(13.8), 0.4, 0.1, 6.5, st, CUT); p.bump(2.4, 2.7, L(17), L(10.6), -0.5, 1.25);
  // The glass porch.
  D.box(0.75, Y + 1.35, L(4.7), 1.5, 2.7, 3.5, 0x2f3a3e, M.GLASS, 'kb'); p.bump(0, 1.5, L(6.45), L(2.95), Y, Y + 2.8); D.box(0.8, Y + 2.78, L(4.7), 1.8, 0.22, 3.8, st, CUT); for (const m of [2.95, 3.8, 4.7, 5.6, 6.45]) D.box(1.5, Y + 1.35, L(m), 0.08, 2.7, 0.09, steel); D.box(1.51, Y + 2.15, L(4.7), 0.06, 0.09, 3.5, steel); for (const m of [4.5, 4.9]) D.box(1.56, Y + 1.1, L(m), 0.05, 0.7, 0.05, 0xc3c8ca, M.METAL);
  // Two crouching figures with a book between them, in stone.
  for (const s of [1, -1]) { const z = L(4.7) + s * 0.55, y = Y + 2.9; D.ball(0.35, y + 0.42, z, 0.34, 0.44, 0.36, 8, st, CUT); D.ball(0.42, y + 0.95, z - s * 0.12, 0.26, 0.36, 0.26, 8, st, CUT); D.ball(0.5, y + 1.42, z - s * 0.2, 0.19, 0.22, 0.19, 8, st, CUT); D.beam([0.6, y + 0.15, z + s * 0.25], [0.72, y + 0.62, z + s * 0.05], 0.2, st, CUT); D.beam([0.45, y + 1.1, z], [0.7, y + 0.8, z - s * 0.38], 0.13, st, CUT); } D.box(0.72, Y + 3.72, L(4.7), 0.1, 0.4, 0.5, 0xe6dcc3, CUT);
  p.board(10.4, 0.62, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'THE CHICAGO PUBLIC LIBRARY', w / 2 + 2, h / 2 + 2, w * 0.99, h * 0.86, '#7d5a3a', { font: SANS, weight: 800 }); write(c, 'THE CHICAGO PUBLIC LIBRARY', w / 2, h / 2, w * 0.99, h * 0.86, '#ece1c6', { font: SANS, weight: 800 }); }, 0.1, 4.45, L(11.6), { cut: true, px: 60 });
  win(D, 0, 1.75, L(11.8), 9.2, 1.75, { cols: 6, rows: 1, frame: steel, trim: st, surround: 0.16, lit: true }); D.box(0.5, Y + 0.75, L(1.9), 0.75, 1.5, 0.7, 0x5e6669); p.bump(0.1, 0.9, L(2.25), L(1.55), -0.5, Y + 1.5);
  // Sides and back.
  for (const s of [1, -1]) { p.frame(-17, 0, s * 8.65, -s * Q); for (const [x, w] of [[-10, 8], [0, 8], [10, 8]]) { win(D, 0, 5.95, x, w, 1.6, { cols: 6, rows: 1, frame: steel, trim: st, lit: x < 1 }); if (s < 0) win(D, 0, 1.7, x, w * 0.6, 1.6, { cols: 4, rows: 1, frame: steel, trim: st }); } } p.frame();
  pole(p, 4.6, L(11.6), 9, 0);
}

/** Mount Carmel Academy, 720 W Belmont, 1926: grey limestone, large steel windows, a tall Gothic bay with niches in the middle; the fence with its flags in yellow and maroon. The walls are a page of the book. */
export function academy(k: Kit) {
  const st = 0xc4c0b6, pale = 0xd2cec4, dark = 0x98948b, p = k.wall(178.28, -2236.37, 210.56, -2237.24, 5.05), D = p.draw, H = 10.3;
  // The middle bay, taller than the rest, with a door, a tall window and saints in niches.
  D.box(0.35, H / 2 + 0.2, 0, 0.7, H + 1.6, 7, st, ST, 'kb'); p.bump(0, 0.7, -3.5, 3.5, -0.5, H + 0.5); D.box(0.35, H + 1.05, 0, 0.9, 0.24, 7.2, pale, CUT); for (const y of [4.7, H - 0.5]) D.box(0.45, y, 0, 0.8, 0.26, 7.2, pale, CUT, 'k');
  for (const z of [-3.35, -1.65, 1.65, 3.35]) { D.box(0.75, 5, z, 0.9, 11, 0.7, st, ST, 'b'); D.box(0.75, H + 1.1, z, 0.75, 1.6, 0.6, pale, CUT, 'b'); pitched(D, [1.16, z], [0.3, z], 0.36, H + 1.9, H + 2.5, pale, CUT); square(D, 0.75, z, H + 1.9, H + (Math.abs(z) < 2 ? 4.4 : 3.6), 0.3, 0.03, pale, CUT); p.bump(0, 1.2, z - 0.35, z + 0.35, -0.5, H); for (const y of [4.8, 8]) D.box(0.8, y, z, 0.98, 0.22, 0.8, pale, CUT, 'k'); }
  for (const z of [-1.65, 1.65]) for (const y of [5.4, 8.5]) { D.box(1.22, y, z, 0.06, 1.7, 0.5, dark, CUT, 'k'); D.cyl(1.32, z, y - 0.75, y + 0.35, 0.17, 0.13, 7, pale, CUT); D.ball(1.32, y + 0.5, z, 0.12, 0.14, 0.12, 6, pale, CUT); D.box(1.34, y - 0.85, z, 0.34, 0.16, 0.5, pale, CUT); square(D, 1.32, z, y + 0.8, y + 1.3, 0.26, 0.03, pale, CUT); }
  p.frame(0.7); light(D, 0, 5.4, 0, 2.3, 4.2, { pointed: true, trim: pale, tone: 1 }); for (const s of [1, -1]) light(D, 0, 5.6, s * 2.5, 0.7, 2.6, { pointed: true, trim: pale, plain: 0x2b343b }); light(D, 0, 0.9, 0, 2.2, 3.6, { pointed: true, trim: pale, plain: 0x2b343b }); D.box(0.1, 1.95, 0, 0.1, 2.2, 2, 0x5a2f24, M.BOARDS, 'k'); D.box(0.16, 1.95, 0, 0.04, 2.2, 0.06, 0x2b1a14, 0, 'k'); p.frame(); steps(p, 0.7, 0, 2.6, 0.85, 0.9);
  p.board(4.4, 0.5, (c, w, h) => { box(c, 0, 0, w, h, '#d9d2c2'); write(c, 'MOUNT CARMEL ACADEMY', w / 2, h / 2, w * 0.92, h * 0.66, '#4d473c', { font: SERIF, weight: 700 }); }, 0.74, 4.98, 0, { px: 60 });
  // Banners between the windows.
  for (const z of [-9.6, 9.6]) p.board(0.85, 4.4, (c, w, h) => { box(c, 0, 0, w, h, '#2b4a9c'); box(c, w * 0.08, h * 0.02, w * 0.84, h * 0.14, '#f2efe6'); write(c, '1888', w / 2, h * 0.09, w * 0.7, h * 0.08, '#2b4a9c'); c.save(); c.translate(w / 2, h * 0.57); c.rotate(Math.PI / 2); write(c, 'BLUE RIBBON SCHOOL', 0, 0, h * 0.74, w * 0.42, '#f2efe6'); c.restore(); }, 0.24, 6.3, z, { px: 50, key: 'banner' });
  // Fence along the sidewalk, open at the walk to the door, with flags on it.
  const X = 1.7; for (const [a, b] of [[-15.5, -1.9], [1.9, 15.5]]) { railing(p, X, a, X, b, 1.35); for (let i = 0; i < 3; i++) { const z = a + ((b - a) * (i + 0.5)) / 3, y = p.under(X, z); D.cyl(X, z, y, y + 3.4, 0.035, 0.03, 6, 0xb9bdbf, M.METAL); const n = Math.abs(Math.round(z)) + i; p.board(1.1, 0.8, (c, w, h) => { box(c, 0, 0, w, h, n % 2 ? '#e8b52c' : '#6e1f36'); write(c, 'MCA'[i % 3], w / 2, h / 2, w * 0.6, h * 0.72, n % 2 ? '#6e1f36' : '#e8b52c'); }, X + 0.02, y + 2.9, z + 0.6, { both: true, key: `f${n % 2}${i}`, px: 44 }); D.ball(X, y + 1.42, z, 0.16, 0.14, 0.16, 6, 0xd98a2c); } }
}

/** The rectory beside the church, 1923: the same limestone, a gable toward the garden, a low arched porch. */
export function garden(k: Kit) {
  const p = k.at(281, -2234.2, 0, 4.8); // the lawn along Belmont, between church and library
  railing(p, -23.5, 0.6, -13.2, 0.6, 1.15); railing(p, -9.6, 0.6, 22.5, 0.6, 1.15); notice(p, -15.5, -1.1, -Q, ['PARISH', 'GARDEN'], '#234a32', '#efe9d0');
}

/** Hawthorne Terrace, 3434 N Broadway: the paved court before the hotel, with striped awnings, tables under plum-coloured parasols, tubs of flowers and ivy up the brick. */
export function terrace(k: Kit) {
  const p = k.wall(364.67, -2673.67, 364.47, -2687.54), D = p.draw, dark = 0x26282a;
  for (const [z, w, solid] of [[4.4, 3.2, false], [0, 2.6, true], [-4.4, 3.2, false]] as const) {
    win(D, 0.03, solid ? 0.1 : 0.35, z, w - 0.5, solid ? 2.5 : 2.2, { cols: solid ? 2 : 4, rows: 3, frame: 0xefeae0, trim: 0xd9cdb0, surround: 0.12, sill: false, lit: true });
    const n = solid ? 1 : 8, q = w / n; for (let i = 0; i < n; i++) { const a = z - w / 2 + i * q, b = a + q, c = solid ? dark : i % 2 ? 0xf0ece2 : dark; D.quad([1.2, 2.75, b], [1.2, 2.75, a], [0.05, 3.5, a], [0.05, 3.5, b], c, M.FABRIC, true); D.quad([1.2, 2.5, b], [1.2, 2.5, a], [1.2, 2.75, a], [1.2, 2.75, b], c, M.FABRIC, true); }
  }
  p.board(2.3, 0.3, (c, w, h) => { box(c, 0, 0, w, h, '#26282a'); write(c, 'HAWTHORNE TERRACE', w / 2, h / 2, w * 0.94, h * 0.7, '#efe6cf', { font: SERIF, weight: 700 }); }, 1.23, 2.68, 0, { px: 70 });
  // Ivy between and over the windows upstairs.
  for (const [z, y0, y1, w] of [[6.4, 0.2, 9.6, 0.9], [2.2, 3.6, 10.4, 1.2], [-2.3, 3.6, 8.6, 1.1], [-6.5, 0.2, 10.6, 0.8]]) for (let y = y0; y < y1; y += 1.1) { const e = Math.sin(y * 7 + z) * 0.18; D.box(0.12, y + 0.55, z + e, 0.2, 1.16, w * (0.8 + Math.sin(y * 3 + z) * 0.25), 0x4f7a3a, M.IVY, 'k'); }
  // Court: a low planted wall toward the sidewalk with a gap in the middle, tubs, tables.
  const X = 9, HUE = [0xc8342f, 0xe8b530, 0xd9762a, 0x8a3f8f];
  for (const s of [1, -1]) { const z = s * 4.5, y = p.under(X, z); p.box(X, y + 0.22, z, 0.7, 0.75, 4.6, 0xb0a084, M.STONE, 'b'); D.box(X, y + 0.62, z, 0.5, 0.06, 4.4, 0x4a3a2c); for (let i = 0; i < 17; i++) D.ball(X + (i % 2 ? 0.12 : -0.12), y + 0.72, z - 2 + i * 0.25, 0.15, 0.14, 0.15, 5, HUE[(i + (s > 0 ? 0 : 1)) % 3], M.FOLIAGE); }
  for (const [x, z, c] of [[1.9, 2.3, 0], [1.9, -2.2, 1], [6.2, 0.9, 0], [6.8, -1.9, 1]] as const) { const y = p.under(x, z); D.cyl(x, z, y - 0.05, y + 0.12, 0.22, 0.16, 8, 0xc9c0ac); D.cyl(x, z, y + 0.12, y + 0.55, 0.16, 0.38, 10, 0xc9c0ac); D.ball(x, y + 0.72, z, 0.42, 0.3, 0.42, 8, HUE[c], M.FOLIAGE); p.post(x, z, 0.34, y, y + 0.6); }
  for (const [x, z] of [[4, 4.4], [4.2, -4.6]]) { const y = p.under(x, z); D.cyl(x, z, y, y + 2.5, 0.035, 0.035, 6, 0x5a4a3a); D.cyl(x, z, y + 2.15, y + 2.65, 1.35, 0.04, 8, 0x5a3a63, M.FABRIC); D.cyl(x, z, y + 0.7, y + 0.74, 0.5, 0.5, 10, dark); p.post(x, z, 0.45, y, y + 0.74);
    for (let i = 0; i < 4; i++) { const a = i * Q + 0.5, u = x + Math.cos(a) * 0.95, v = z + Math.sin(a) * 0.95; D.box(u, y + 0.45, v, 0.4, 0.05, 0.4, dark); D.box(u + Math.cos(a) * 0.2, y + 0.7, v + Math.sin(a) * 0.2, 0.36 * Math.abs(Math.sin(a)) + 0.05, 0.5, 0.36 * Math.abs(Math.cos(a)) + 0.05, dark); for (const e of [0.17, -0.17]) D.box(u + e, y + 0.2, v + e, 0.03, 0.45, 0.03, dark, 0, 'b'); } }
}
