import { M } from '../../game/art';
import { canopy, cornice, each, globe, mine, shellTop, volume, win } from './facade';
import { awning, blade, box, glow, label, lamplight, SERIF, write, type Draw, type Kit } from './kit';
import { fascia } from './lakeview';
import { stand } from './rooftops';
import type { XZ } from './roofs';

/** Clark Street and the corner behind the bleachers: the concert hall, the bars, the pub with the relief over its door. */
const B = M.BRICK, ST = M.STONE, CUT = M.CONCRETE;

/** Metro. The building opened as the North Side Auditorium: pale walls left and right, golden terra cotta with three arches between them. */
export function metro(k: Kit) {
  const p = k.wall(-724.2, -3308, -735.8, -3326.6), D = p.draw, W = 21.9, pale = 0xd8c6ab, gold = 0xc79a5e, deep = 0xa97c45, light = 0xe6d5b4, iron = 0x24211f, H = 16.4;
  // The front stands a hand's breadth before the mapped wall, as three fields.
  for (const s of [1, -1]) { D.box(0.12, (4.7 + H) / 2, s * 8.65, 0.24, H - 4.7, 4.6, pale, ST, 'kb'); for (const e of [6.45, 10.85]) for (let i = 0; i < 24; i++) D.box(0.27, 5.4 + i * 0.45, s * e, 0.1, 0.26, 0.16, i % 2 ? pale : light, 0, 'k'); }
  D.box(0.1, (4.7 + H) / 2, 0, 0.2, H - 4.7, 12.7, gold, CUT, 'kb');
  // Ground floor: piers of golden blocks with openings between them.
  D.box(0.1, 2.3, 0, 0.2, 4.9, W, 0x1f1c1a, 0, 'k'); p.block([[0, -W / 2], [0.55, -W / 2], [0.55, W / 2], [0, W / 2]], -0.4, 5);
  const piers: [number, number][] = [[10.5, 0.9], [7.2, 1.1], [3.05, 1.1], [-2.6, 1.1], [-6.6, 1.1], [-10.5, 0.9]];
  for (const [z, w] of piers) { D.box(0.3, 2.35, z, 0.6, 4.7, w, gold, ST, 'kb'); D.box(0.34, 0.35, z, 0.68, 0.9, w + 0.08, 0x5e5751, CUT, 'kb'); }
  D.box(0.28, 4.3, 0, 0.56, 0.9, W, gold, CUT, 'k');
  for (let i = 0; i + 1 < piers.length; i++) for (const [z, s] of [[piers[i][0] - piers[i][1] / 2, -1], [piers[i + 1][0] + piers[i + 1][1] / 2, 1]]) D.quad([0.56, 3.45, z], [0.56, 3.86, s < 0 ? z - 0.45 : z + 0.45], [0.56, 3.86, z], [0.56, 3.86, z], gold, CUT, true);
  cornice(D, 0.2, 4.72, 0, W, 0.62, 0.52, light, { step: 0.7, ends: 0.1 });
  const shop: Draw = (c, w, h) => { box(c, 0, 0, w, h, '#1d1a18'); lamplight(c, w * 0.05, h * 0.05, w * 0.9, h * 0.83); for (let i = 0; i < 6; i++) box(c, w * (0.1 + (i % 3) * 0.28), h * (0.14 + (i > 2 ? 0.36 : 0)), w * 0.2, h * 0.3, ['#7d3a33', '#cfc3a6', '#3a5266', '#a98545', '#d8d1c2', '#475d4e'][i]); };
  const doors = (n: number): Draw => (c, w, h) => { box(c, 0, 0, w, h, '#151312'); for (let i = 0; i < n; i++) { const x = (w * (i + 0.07)) / n; lamplight(c, x, h * 0.23, (w * 0.86) / n, h * 0.66, '#2a2623'); box(c, x + ((w * 0.86) / n) * (i % 2 ? 0.08 : 0.82), h * 0.55, w * 0.02, h * 0.13, '#c9b27a'); } lamplight(c, w * 0.03, h * 0.04, w * 0.94, h * 0.14); };
  p.board(2.1, 3.3, doors(1), 0.215, 1.65, 8.9).board(3, 3.1, shop, 0.215, 1.85, 5.12, { key: 'metroshop' }).board(4.5, 3.4, doors(4), 0.215, 1.7, 0.22).board(2.9, 3.1, shop, 0.215, 1.85, -4.6, { key: 'metroshop' }).board(2.8, 3.4, doors(2), 0.215, 1.7, -8.6);
  p.board(2.3, 0.62, label('SMART BAR', '#fdf8ea', '#141210', { font: SERIF, weight: 700, italic: true, lit: true }), 0.7, 3.95, 9, { px: 120 }); D.box(0.62, 3.95, 9, 0.14, 0.72, 2.4, 0x141210);
  // Middle field: second floor windows, three great arches, the old name, a ledge, the attic.
  for (const z of [4.05, 0, -4.05]) {
    win(D, 0.2, 5.75, z, 2.5, 2.1, { cols: 3, rows: 3, trim: deep, surround: 0.16, lit: z === 0, frame: iron });
    win(D, 0.2, 8.65, z, 2.9, 2.75, { arch: true, cols: 4, rows: 2, trim: light, surround: 0.34, sill: false, lit: z !== 0, frame: iron }); D.box(0.26, 8.35, z, 0.16, 0.44, 3.3, deep, CUT, 'k');
    for (const e of [-1.05, 0, 1.05]) win(D, 0.2, 13.35, z + e, 0.86, 2, { cols: 2, rows: 4, trim: light, sill: false, frame: iron, lit: e === 0 && z > 0 }); D.box(0.28, 13.2, z, 0.2, 0.26, 3.4, light, 0, 'k');
  }
  for (const z of [6.05, 2.02, -2.02, -6.05]) { D.box(0.32, 8.3, z, 0.26, 6.6, 0.56, deep, CUT, 'k'); D.box(0.38, 11.7, z, 0.36, 0.34, 0.74, light, 0, 'k'); D.disc(0.5, 10.55, z, 0.36, 12, light); D.ball(0.46, 10.55, z, 0.12, 0.24, 0.2, 8, deep); D.box(0.34, 14.3, z, 0.3, 2.2, 0.42, deep, CUT, 'k'); D.cyl(0.42, z, H + 0.1, H + 1.3, 0.22, 0.1, 6, light); D.ball(0.42, H + 1.42, z, 0.17, 0.22, 0.17, 7, deep); }
  ['NORTH SIDE', 'AUDITORIUM', 'BUILDING'].forEach((t, i) => p.board(3.1, 0.46, (c, w, h) => { box(c, 0, 0, w, h, '#c79a5e'); write(c, t, w / 2, h / 2, w * 0.94, h * 0.72, '#f3e6c6', { font: SERIF, weight: 700 }); }, 0.215, 11.99, 4.04 - i * 4.04, { px: 100 })); // one word between two pilasters each
  cornice(D, 0.2, 12.25, 0, 12.6, 0.8, 0.6, light, { step: 0.55, ends: 0.05 });
  // Outer fields: three storeys of windows, small gables on the second, iron balconies on the top one, a shell above.
  for (const s of [1, -1]) {
    const z = s * 8.65;
    win(D, 0.24, 5.95, z, 1.5, 2.1, { cols: 3, rows: 4, trim: light, surround: 0.12, frame: iron, lit: s > 0 }); D.quad([0.42, 8.3, z + 1.15], [0.42, 8.3, z - 1.15], [0.42, 8.95, z], [0.42, 8.95, z], light, CUT); D.box(0.36, 8.26, z, 0.24, 0.16, 2.4, light, 0, 'k');
    win(D, 0.24, 9.4, z, 1.5, 2, { cols: 3, rows: 4, trim: light, surround: 0.12, frame: iron, lit: s < 0 });
    win(D, 0.24, 13, z, 1.5, 2, { cols: 3, rows: 4, trim: light, surround: 0.12, frame: iron }); D.box(0.55, 12.84, z, 0.62, 0.1, 2.3, iron); for (let i = 0; i <= 8; i++) D.box(0.84, 13.25, z - 1.12 + i * 0.28, 0.03, 0.8, 0.03, iron, 0, 'tb'); D.box(0.84, 13.66, z, 0.05, 0.05, 2.3, iron);
    D.box(0.2, H + 0.45, z, 0.5, 0.9, 4.7, pale, ST, 'b'); D.box(0.24, H + 0.95, z, 0.66, 0.16, 4.9, light); shellTop(D, 0, H + 1.03, z, 1.85, 0.42, gold, light, pale, 10, 0.92); for (const e of [2.15, -2.15]) { D.cyl(0.22, z + e, H + 1, H + 1.9, 0.2, 0.08, 6, light); D.ball(0.22, H + 2, z + e, 0.16, 0.2, 0.16, 7, light); } D.ball(0.25, H + 2.95, z, 0.2, 0.3, 0.2, 8, light);
  }
  cornice(D, 0.2, H - 0.75, 0, W, 0.7, 0.75, pale, { step: 0.6, ends: 0.08 });
  D.box(0.15, H + 0.25, 0, 0.3, 0.55, 12.6, pale, CUT, 'b'); D.box(0.15, H + 0.55, 0, 0.42, 0.1, 12.7, light); D.cyl(-1.5, 0, H, H + 7.5, 0.05, 0.03, 6, 0x4b4f52);
  // Iron canopy on chains, and the sign that hangs over it.
  p.box(1.35, 4.95, 0.22, 2.3, 0.5, 6.6, iron); D.box(1.38, 5.26, 0.22, 2.42, 0.12, 6.76, 0x3a3532); for (let i = 0; i < 17; i++) D.quad([2.58, 5.32, 3.42 - i * 0.4], [2.58, 5.32, 3.02 - i * 0.4], [2.58, 5.62, 3.22 - i * 0.4], [2.58, 5.62, 3.22 - i * 0.4], 0x3a3532, 0, true);
  for (let i = 0; i < 8; i++) for (const x of [0.8, 1.9]) D.quad([x - 0.1, 4.69, -2.6 + i * 0.8], [x + 0.1, 4.69, -2.6 + i * 0.8], [x + 0.1, 4.69, -2.4 + i * 0.8], [x - 0.1, 4.69, -2.4 + i * 0.8], 0xfff1cf, M.LAMP);
  for (const z of [3.3, 1.2, -0.8, -2.9]) D.beam([0.25, 8.2, z], [2.35, 5.3, z], 0.05, iron);
  const face: Draw = (c, w, h) => { box(c, 0, 0, w, h, '#171412'); glow(c, w * 0.06, h * 0.03, w * 0.88, h * 0.94, '#f7efd8'); write(c, 'METRO', w / 2, h * 0.17, w * 0.78, h * 0.15, '#171412'); box(c, w * 0.12, h * 0.29, w * 0.76, h * 0.012, '#171412'); ['TONIGHT', 'DOORS AT 8', 'EIGHTEEN', 'AND OVER'].forEach((t, i) => write(c, t, w / 2, h * (0.38 + i * 0.155), w * 0.76, h * 0.095, '#171412', { weight: 700 })); };
  D.box(1.75, 7.5, 0.3, 2, 3.3, 0.3, iron); D.beam([0.2, 9.35, 0.3], [2.8, 9.35, 0.3], 0.09, iron); for (const s of [1, -1]) p.board(1.9, 3.2, face, 1.75, 7.5, 0.3 + s * 0.17, { a: -s * Math.PI / 2, key: 'metroface', px: 120 }); p.block([[0.7, 0.1], [2.8, 0.1], [2.8, 0.5], [0.7, 0.5]], 5.8, 9.2);
}

/** The sports bar with the batting cages: a plain brick box from 1985, with a long sign and glass doors that fold away in summer. */
export function sluggers(k: Kit) {
  const p = k.wall(-507.3, -2946.7, -519.2, -2965.9), D = p.draw, W = 22.5, brick = 0x965e4e, H = 8.6;
  D.box(0.09, H / 2, 0, 0.18, H, W, brick, B, 'kb'); p.block([[0, -W / 2], [0.3, -W / 2], [0.3, W / 2], [0, W / 2]], -0.4, H);
  D.box(0.14, 0.3, 0, 0.28, 0.9, W + 0.04, 0xb9b0a0, CUT, 'kb'); D.box(0.16, H + 0.1, 0, 0.5, 0.3, W + 0.1, 0xd2c8b4, CUT);
  for (const z of [-W / 2 + 0.45, -3.7, 3.7, W / 2 - 0.45]) { D.box(0.24, 4.2, z, 0.2, 8.4, 0.9, 0x875243, B, 'kb'); D.box(0.26, H - 0.5, z, 0.3, 0.3, 1.1, 0xd2c8b4, 0, 'k'); }
  // Folding doors, with what one sees behind them.
  const bay: Draw = (c, w, h) => { box(c, 0, 0, w, h, '#1b2024'); lamplight(c, w * 0.02, h * 0.05, w * 0.96, h * 0.9, '#2c2a28'); for (let i = 0; i < 4; i++) { box(c, w * (0.08 + i * 0.24), h * 0.14, w * 0.15, h * 0.16, '#111517'); box(c, w * (0.09 + i * 0.24), h * 0.155, w * 0.13, h * 0.13, ['#4fae62', '#3f86c4', '#4fae62', '#c4603f'][i]); } box(c, w * 0.04, h * 0.6, w * 0.92, h * 0.05, '#7a5233'); for (let i = 0; i < 9; i++) box(c, w * (0.07 + i * 0.1), h * 0.65, w * 0.03, h * 0.25, '#3a2a1e'); for (let i = 1; i < 6; i++) box(c, (w * i) / 6 - w * 0.006, 0, w * 0.012, h, '#0f1214'); box(c, 0, h * 0.35, w, h * 0.015, '#0f1214'); };
  for (const z of [-7.3, 7.3]) p.board(6.1, 2.9, bay, 0.2, 1.85, z, { key: 'slugbay', px: 80 });
  p.board(5.6, 3, (c, w, h) => { box(c, 0, 0, w, h, '#151a1e'); for (let i = 0; i < 4; i++) { lamplight(c, w * (0.02 + i * 0.245), h * 0.18, w * 0.225, h * 0.75); box(c, w * (i % 2 ? 0.035 + i * 0.245 : 0.21 + i * 0.245), h * 0.5, w * 0.012, h * 0.16, '#c9b27a'); } write(c, 'DUGOUT ENTRANCE', w / 2, h * 0.09, w * 0.8, h * 0.09, '#f4f1e6', { lit: true, weight: 700 }); }, 0.2, 1.5, 0, { px: 80 });
  // The sign box over the whole ground floor, a scoreboard beside it with nothing on it that has not happened.
  fascia(p, 'SLUGGERS', 0, 4.75, 11, 1.7, '#ffffff', '#173a7a', { lit: true, out: 0.5, border: '#c8202f' });
  fascia(p, 'WORLD CLASS SPORTS BAR', 0, 3.6, 11, 0.5, '#ffffff', '#c8202f', { out: 0.46 });
  for (const s of [1, -1]) canopy(p, 0.18, s * 8.3, 5.1, 3.45, 0.75, 1.3, s > 0 ? 0x173a7a : 0xb3262f);
  for (const z of [-8, -5.6, 5.6, 8]) win(D, 0.18, 5.9, z, 1.6, 1.55, { cols: 2, rows: 2, trim: 0xd2c8b4, head: 0.26, lit: z > 6 });
  p.board(5, 1.5, (c, w, h) => { box(c, 0, 0, w, h, '#1f4d38'); write(c, 'BATTING CAGES UPSTAIRS', w / 2, h * 0.27, w * 0.92, h * 0.26, '#f4f1e6', { weight: 700 }); ['FAST 80', 'MEDIUM 60', 'SLOW 40'].forEach((t, i) => write(c, t, w * (0.19 + i * 0.31), h * 0.72, w * 0.27, h * 0.24, i ? '#f4f1e6' : '#ffd24a', { weight: 700 })); }, 0.26, 6.9, 0, { px: 96 }); D.box(0.2, 6.9, 0, 0.1, 1.64, 5.14, 0xd2c8b4, 0, 'k');
  // A ball on two bats stands on the edge of the roof.
  for (const s of [1, -1]) D.tube([[0, H + 0.1, s * 1.7], [0.02, H + 1.4, s * 0.5], [0.04, H + 3, -s * 1.1]], [0.07, 0.12, 0.19], 8, 0xc89a5c, M.BOARDS);
  D.ball(0.1, H + 1.55, 0, 0.8, 0.8, 0.8, 14, 0xf4f1e8); for (const s of [1, -1]) D.tube(Array.from({ length: 9 }, (_, i) => { const a = -1.1 + i * 0.275; return [0.1 + Math.cos(a) * 0.7, H + 1.55 + Math.sin(a) * 0.8, s * (0.28 + 0.24 * Math.sin(a) * Math.sin(a)) + 0]; }), Array(9).fill(0.022), 4, 0xc8202f);
}

/** Murphy's: brick on the corner of Waveland and Sheffield, a bronze relief with a baseball over the door, one long pale green awning, a board with movable letters. */
export function murphys(k: Kit) {
  const y = k.ground(-353.5, -3210.6), p = k.at(-351.9, -3210.6, Math.PI, y), D = p.draw, brick = 0xa95e48, stone = 0xc6c1b4, bronze = 0x748a80, relief = 0x8f6c42, awn = 0x86b39c;
  // The pub, one storey and a half; behind it the greystone it grew out of.
  const pub = mine(p, [[-351.91, -3214.93], [-351.78, -3206.37], [-347.56, -3206.44], [-347.4, -3200.82], [-336, -3201], [-336, -3215.2]]), back = mine(p, [[-336, -3215.2], [-336, -3201], [-315.33, -3201.3], [-315.55, -3215.49]]);
  // Only the front and the pillar on the corner are red; the long wall on Waveland is common tan brick.
  volume(p, pub, -0.5, 6.2, 0xbfa684, B, { roof: 0x8f8a80 }); volume(p, back, -0.5, 11.2, 0xb7b1a3, ST, { roof: 0x8f8a80 });
  each(p, pub, (S, l, i) => { const red = (a: number, b: number) => S.quad([0.02, -0.5, b], [0.02, -0.5, a], [0.02, 6.1, a], [0.02, 6.1, b], brick, B); if (i === 0) red(-l / 2, l / 2); if (i === 5) red(-l / 2, -l / 2 + 1.1); S.box(0.05, 6.1, 0, 0.3, 0.26, l + 0.2, stone, CUT); S.box(0.04, 0.2, 0, 0.12, 0.9, l + 0.06, stone, CUT, 'kb'); });
  each(p, back, (S, l) => { cornice(S, 0, 10.5, 0, l, 0.45, 0.75, 0x8d9387, { step: 0.8 }); const n = Math.max(2, Math.round(l / 3.3)); for (const yy of [1.3, 4.7, 7.9]) { S.box(0.03, yy - 0.35, 0, 0.1, 0.16, l + 0.06, stone, 0, 'k'); for (let i = 0; i < n; i++) win(S, 0, yy, -l / 2 + (l * (i + 0.5)) / n, 1.15, 1.9, { rows: 2, cols: 1, trim: stone, head: 0.3, lit: (i * 3 + Math.round(yy)) % 4 === 0 }); } });
  // Front on Sheffield: door in the middle, windows on both sides, all under the awning.
  p.board(7.8, 2.7, (c, w, h) => { box(c, 0, 0, w, h, '#a95e48'); for (const [a, b] of [[0.03, 0.33], [0.67, 0.97]]) { box(c, w * a, h * 0.08, w * (b - a), h * 0.66, '#1f3328'); lamplight(c, w * (a + 0.01), h * 0.11, w * (b - a - 0.02), h * 0.6); box(c, w * (a + b) / 2 - w * 0.004, h * 0.1, w * 0.008, h * 0.62, '#1f3328'); } box(c, w * 0.37, h * 0.04, w * 0.26, h * 0.96, '#1f3328'); for (const i of [0, 1]) { lamplight(c, w * (0.385 + i * 0.12), h * 0.1, w * 0.105, h * 0.78); box(c, w * (i ? 0.51 : 0.482), h * 0.5, w * 0.008, h * 0.14, '#c9a24a'); } write(c, 'EST 1980', w * 0.18, h * 0.86, w * 0.16, h * 0.1, '#e6dcc2', { font: SERIF, weight: 700 }); write(c, '3655', w * 0.82, h * 0.86, w * 0.1, h * 0.1, '#e6dcc2', { font: SERIF, weight: 700 }); }, 0.03, 1.35, 0, { px: 96 });
  canopy(p, 0, 0, 8.7, 2.75, 0.95, 1.7, awn, 0.3, 0x76a38c);
  // The relief: a batter on the left, runners on the right, the name and the ball between them.
  D.box(0.14, 4.85, 0, 0.28, 1.85, 8.5, bronze, 0, 'k'); D.box(0.18, 5.8, 0, 0.42, 0.14, 8.7, 0x38443c); D.box(0.18, 3.9, 0, 0.42, 0.14, 8.7, 0x38443c);
  D.tube([[0.24, 5.05, 0], [0.42, 5.05, 0]], [1.1, 1.06], 22, 0xf1ede0); for (const s of [1, -1]) D.tube(Array.from({ length: 8 }, (_, i) => { const a = -1 + i * 0.286; return [0.44, 5.05 + Math.sin(a) * 1.02, s * (0.5 + 0.32 * (1 - Math.cos(a)))]; }), Array(8).fill(0.025), 4, 0xb3372c);
  p.board(5, 0.8, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'MURPHY’S', w / 2, h / 2, w * 0.98, h * 0.94, '#c99a4e', { font: SERIF, weight: 700, outline: '#2a2118' }); }, 0.48, 4.95, 0, { cut: true, px: 130 }).board(2.6, 0.34, label('BLEACHERS', '#e6d3a4', '#38443c', { font: SERIF, weight: 700 }), 0.45, 4.2, 0, { px: 130 });
  /** Small figure in relief: joints from hip to hands and feet. */
  const man = (z: number, s: number, bat: boolean) => { const q = (a: number, b: number, w: number) => (c: number, d: number) => D.beam([0.34, 4.1 + b, z + s * a], [0.36, 4.1 + d, z + s * c], w, relief); q(0, 0.62, 0.17)(bat ? 0.06 : 0.2, 1.05); q(0, 0.62, 0.12)(bat ? 0.3 : 0.32, 0.4); q(bat ? 0.3 : 0.32, 0.4, 0.1)(bat ? 0.36 : 0.2, 0.06); q(0, 0.62, 0.12)(-0.24, 0.36); q(-0.24, 0.36, 0.1)(bat ? -0.32 : -0.5, bat ? 0.04 : 0.3); D.ball(0.36, 4.1 + 1.24, z + s * (bat ? 0.08 : 0.28), 0.1, 0.13, 0.12, 8, relief); if (bat) { q(0.06, 1, 0.09)(0.36, 1.08); q(0.36, 1.08, 0.08)(1.05, 1.3); } else { q(0.2, 1, 0.09)(0.5, 0.86); q(0.2, 1, 0.09)(-0.1, 0.8); } };
  man(3.1, -1, true); man(2.1 + 1.6, 1, false); man(-2.6, -1, false); man(-3.5, -1, false);
  for (const z of [3.9, -3.9]) { D.beam([0.2, 5.7, z], [0.2, 9, z], 0.06, 0xd8d8d4); p.board(1.5, 0.95, (c, w, h) => { box(c, 0, 0, w, h, z > 0 ? '#24478f' : '#f3efe4'); write(c, z > 0 ? 'PLAY' : 'W', w / 2, h / 2, w * 0.7, h * 0.66, z > 0 ? '#f3efe4' : '#24478f'); }, 0.98, 8.45, z, { a: -Math.PI / 2, both: true }); }
  // Letter board on the corner, for whoever has a ladder and an opinion.
  const n = k.at(-347.4, -3215.05, Math.PI / 2, y), E = n.draw; E.box(0.16, 4.35, 2.3, 0.3, 2.3, 1.9, 0x2d6a55); E.ball(0.32, 5.6, 2.3, 0.1, 0.3, 0.3, 12, 0xf1ede0);
  n.board(1.7, 1.85, (c, w, h) => { glow(c, 0, 0, w, h, '#f6f1e0'); ['THE GAME', 'IS ACROSS', 'THE STREET', 'BEER IS HERE'].forEach((t, i) => write(c, t, w / 2, h * (0.15 + i * 0.235), w * 0.86, h * 0.15, '#22201c', { weight: 700 })); }, 0.325, 4.2, 2.3, { px: 130 });
  // Waveland side: long windows with their own awnings, and the beer garden behind a rail.
  for (const [i, z] of [-2, 5.4, 8.8].entries()) { win(E, 0, 1.2, z, 2.2, 1.6, { cols: 3, rows: 1, trim: stone, frame: 0x1f3328, lit: i !== 1 }); canopy(n, 0, z, 2.7, 2.85, 0.75, 1.05, awn, 0.22, 0x76a38c); }
  for (let i = 0; i < 13; i++) { const z = 11 - i * 1.15; E.tube([[0.12, 6.35, z], [0.14, 6.15, z - 0.57], [0.12, 6.35, z - 1.15]], [0.015, 0.015, 0.015], 4, 0x2b2b2b); E.ball(0.14, 6.1, z - 0.57, 0.06, 0.08, 0.06, 6, 0xffe2a6, M.LAMP); }
  for (const z of [-4, 1, 6, 11]) globe(E, 0.3, 6.1, z, 0.35, 0.14, 0x2b2f31);
  // On the roof of the back house: benches toward the field, and behind them a brick gable with a ball that wears glasses.
  { const T = 10.8; stand(p, { q: [[-335.4, -3214.5], [-335.3, -3201.9], [-329.2, -3202], [-329.3, -3214.6]], y: T, seat: 0xb9bfc0, stairs: [0.1, 0.9], lift: 0.25, front: true });
    const r = k.at(-326.8, -3208.2, Math.PI, y), F = r.draw, w = 5.2, e = 2.7, top = 6.4, brown = 0x6b3530, W = (x: number, h: number, z: number) => [x, T + h, z]; 
    r.block([[-9.6, -w], [0, -w], [0, w], [-9.6, w]], T, T + e); r.slopes([0, 0], [-9.6, 0], w, T + e, T + top); F.quad(W(0, 0, w), W(0, 0, -w), W(0, e, -w), W(0, e, w), brown, B); F.quad(W(0, e, w), W(0, e, -w), W(0, top, 0), W(0, top, 0), brown, B); for (const s of [1, -1]) { F.quad(W(0, 0, s * w), W(-9.6, 0, s * w), W(-9.6, e, s * w), W(0, e, s * w), brown, B); F.quad(W(0.6, e - 0.5, s * (w + 0.7)), W(-9.8, e - 0.5, s * (w + 0.7)), W(-9.8, top + 0.12, 0), W(0.6, top + 0.12, 0), 0x3f4f47, M.SHINGLE); F.beam(W(0.6, e - 0.5, s * (w + 0.7)), W(0.6, top + 0.12, 0), 0.24, 0x8a8a80); } F.quad(W(-9.6, 0, w), W(-9.6, 0, -w), W(-9.6, e, -w), W(-9.6, e, w), brown, B); F.quad(W(-9.6, e, w), W(-9.6, e, -w), W(-9.6, top, 0), W(-9.6, top, 0), brown, B);
    for (const z of [3, 0, -3]) win(F, 0, T + 0.2, z, 1.9, 2, { cols: 2, rows: 1, frame: 0x1f3328, sill: false, lit: z === 0 }); r.board(2.7, 2.7, (c, q, h) => { c.clearRect(0, 0, q, h); c.fillStyle = '#f3efe2'; c.beginPath(); c.arc(q / 2, h / 2, q / 2 - 2, 0, 7); c.fill(); c.strokeStyle = '#b3372c'; c.lineWidth = q * 0.014; for (const s of [1, -1]) { c.beginPath(); c.arc(q / 2 + s * q * 0.72, h / 2, q * 0.42, 0, 7); c.stroke(); } c.strokeStyle = '#191a1c'; c.lineWidth = q * 0.045; for (const s of [1, -1]) { c.beginPath(); c.roundRect(q / 2 + s * q * 0.17 - q * 0.135, h * 0.36, q * 0.27, h * 0.22, q * 0.06); c.stroke(); } c.beginPath(); c.moveTo(q * 0.465, h * 0.44); c.lineTo(q * 0.535, h * 0.44); c.moveTo(q * 0.2, h * 0.44); c.lineTo(q * 0.05, h * 0.4); c.moveTo(q * 0.8, h * 0.44); c.lineTo(q * 0.95, h * 0.4); c.stroke(); }, 0.06, T + 3.9, 0, { cut: true, px: 70 }); }
}

/** A bar's ground floor over the mapped one: dark woodwork, windows with light behind, a name board, a blade, sometimes an awning. */
export interface Bar { a: XZ; b: XZ; name: string; sub: string; wall: number; css: string; fg: string; bg: string; neon?: string; cloth?: [number, number?]; blade?: string; h?: number }
const pub = (o: Bar): Draw => (c, W, H) => {
  box(c, 0, 0, W, H, o.css); box(c, 0, H * 0.9, W, H * 0.1, '#4b453e');
  const n = Math.max(3, Math.round(W / 190)), u = W / n, d = Math.floor(n / 2);
  for (let i = 0; i < n; i++) {
    const x = u * i;
    if (i === d) { box(c, x + u * 0.16, H * 0.16, u * 0.68, H * 0.84, '#14110f'); lamplight(c, x + u * 0.25, H * 0.25, u * 0.5, H * 0.5); box(c, x + u * 0.68, H * 0.6, u * 0.04, H * 0.1, '#c9a24a'); continue; }
    box(c, x + u * 0.05, H * 0.16, u * 0.9, H * 0.6, '#14110f'); lamplight(c, x + u * 0.09, H * 0.19, u * 0.82, H * 0.54, '#33302c');
    // Bottles, a lamp, a neon squiggle in the glass.
    for (let j = 0; j < 9; j++) box(c, x + u * (0.14 + j * 0.085), H * (0.62 - ((j * 7) % 4) * 0.012), u * 0.035, H * 0.1, ['#6b3f22', '#355e3b', '#8a6a2c'][j % 3]);
    if ((i + d) % 2) { c.strokeStyle = o.neon ?? '#ff6a4d'; c.lineWidth = Math.max(2, H * 0.012); c.beginPath(); c.arc(x + u * 0.5, H * 0.37, H * 0.09, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x + u * 0.36, H * 0.52); c.lineTo(x + u * 0.64, H * 0.52); c.stroke(); } else { box(c, x + u * 0.49, H * 0.19, u * 0.02, H * 0.1, '#14110f'); c.fillStyle = '#e7b24f'; c.beginPath(); c.moveTo(x + u * 0.38, H * 0.36); c.lineTo(x + u * 0.62, H * 0.36); c.lineTo(x + u * 0.54, H * 0.28); c.lineTo(x + u * 0.46, H * 0.28); c.fill(); }
  }
};
export const bars = (...list: Bar[]) => (k: Kit) => {
  for (const o of list) {
    const p = k.wall(o.a[0], o.a[1], o.b[0], o.b[1]), W = Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1]) - 0.3, h = o.h ?? 3.5, D = p.draw;
    D.box(0.08, h / 2 + 0.2, 0, 0.16, h + 0.8, W, o.wall, B, 'kb'); for (const s of [1, -1]) { D.box(0.17, h / 2, s * (W / 2 - 0.22), 0.16, h + 0.5, 0.44, o.wall, 0, 'kb'); }
    p.board(W - 0.9, h - 0.35, pub(o), 0.175, (h - 0.35) / 2, 0, { px: Math.min(64, 900 / W) });
    fascia(p, o.name, 0, h + 0.15, Math.min(W - 0.5, 11), 0.9, o.fg, o.bg, { lit: true, out: 0.3 });
    D.box(0.24, h + 0.72, 0, 0.5, 0.14, W + 0.1, o.wall, 0, 'k');
    if (o.cloth) awning(p, 0, W - 1.2, h - 0.75, 1.1, o.cloth[0], o.cloth[1]);
    if (o.blade) blade(p, o.blade, { z: W / 2 - 0.8, y: h + 1.2, h: 3, d: 0.8, body: parseInt(o.bg.slice(1), 16), css: o.bg, color: o.fg, edge: 0xc9a24a });
    p.board(Math.min(W * 0.5, 4), 0.26, label(o.sub, '#f1e7cf', o.css, { weight: 600 }), 0.185, 0.35, 0, { px: 90 });
  }
};
