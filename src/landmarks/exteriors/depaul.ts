import { M } from '../../game/art';
import { lantern, opening, planks, quoins } from './arches';
import { person } from './figures';
import { box, label, railing, SERIF, write, type Kit } from './kit';
import { bar, inset, roofed, square, walls, type XZ } from './roofs';
import { skin } from './stages';
import { light } from './windows';

const B = M.BRICK, ST = M.STONE, CUT = M.CONCRETE, brick = 0x8a4a3c, st = 0xd8cdb6, hi = 0xe6ddc9;

/** Brick wall with the name of the campus, between two piers with lamps. */
export function depaul(k: Kit) {
  const p = k.at(-83.5, -500, Math.PI), D = p.draw;
  p.box(0, 0.55, 0, 0.5, 1.6, 6, brick, B, 'b'); D.box(0, 0.12, 0, 0.66, 0.6, 6.1, st, CUT, 'b'); D.box(0, 1.42, 0, 0.72, 0.18, 6.2, hi, CUT);
  for (const a of [0, Math.PI]) p.board(5, 0.72, label('DEPAUL UNIVERSITY', '#f4f1e8', '#1f4f9c', { border: '#d8cdb6', font: SERIF, weight: 700 }), a ? -0.265 : 0.265, 0.88, 0, { a, key: 'dep', px: 96 });
  for (const s of [1, -1]) { p.box(0, 1, s * 3.35, 0.85, 2.6, 0.85, brick, B, 'b'); D.box(0, 0.15, s * 3.35, 1, 0.7, 1, st, CUT, 'b'); D.box(0, 2.36, s * 3.35, 1.05, 0.2, 1.05, hi, CUT); D.box(0, 2.8, s * 3.35, 0.3, 0.55, 0.3, 0xffd999, M.LAMP); D.box(0, 3.1, s * 3.35, 0.44, 0.08, 0.44, 0x24282a); square(D, 0, s * 3.35, 3.14, 3.4, 0.22, 0.03, 0x24282a); for (let i = 0; i < 5; i++) D.ball(0.75 * (i % 2 ? 1 : -1), 0.22, s * (0.6 + i * 0.5), 0.34, 0.3, 0.34, 7, i % 2 ? 0x5a7f3f : 0xc9b23a, M.FOLIAGE); }
}

const HALL: XZ[] = [[-117.7, -521.4], [-117.6, -512.9], [-114.2, -513], [-113.9, -488.5], [-117.2, -488.4], [-117.1, -479.9], [-113.9, -479.9], [-113.8, -472.1], [-102.9, -472.3], [-103, -480], [-99.9, -480.1], [-100.1, -489.4], [-102, -489.4], [-102.3, -513.3], [-100.7, -513.3], [-100.9, -525.3], [-103, -525.3], [-103, -529], [-115, -528.8], [-114.9, -521.4]];
/** Cortelyou Commons, the dining hall of the old seminary: a long Gothic hall of brick with stone tracery, buttresses and a steep roof. */
export function commons(k: Kit) {
  const y = k.ground(-97, -500), p = k.at(-108.3, -500, 0, y), D = p.draw, E = 7.2, T = 13.4, slate = 0x59636b, R = HALL.map(([x, z]): XZ => [x + 108.3, z + 500]);
  walls(D, R, -0.8, E, brick, B); p.block(R, -0.6, E); p.block(inset(R, -0.15), -0.6, 1.4);
  R.forEach((a, i) => {
    const b = R[(i + 1) % R.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])));
    D.box(0.08, 0.4, 0, 0.16, 1.7, l + 0.12, st, ST, 'kb'); D.box(0.12, 1.32, 0, 0.24, 0.14, l + 0.2, hi, 0, 'k'); D.box(0.14, E - 0.1, 0, 0.3, 0.3, l + 0.3, st, CUT, 'k');
    if (l > 15) { // the hall: five great windows with a buttress between them
      const n = 5, u = l / n; for (let j = 0; j < n; j++) { const z = -l / 2 + u * (j + 0.5); light(D, 0, 1.9, z, 2.5, 4.7, { pointed: true, trim: hi, plain: 0x33404a }); for (const e of [-0.42, 0.42]) D.box(0.07, 3.6, z + e, 0.08, 3.4, 0.1, hi, 0, 'k'); D.box(0.07, 4.6, z, 0.08, 0.12, 2.3, hi, 0, 'k'); D.disc(0.1, 5.5, z, 0.42, 12, hi, CUT); D.disc(0.12, 5.5, z, 0.3, 12, 0x33404a, M.WINDOW); }
      for (let j = 0; j <= n; j++) { const z = -l / 2 + u * j; if (j === 0 || j === n) continue; D.box(0.45, 2.1, z, 0.9, 5, 0.7, brick, B, 'kb'); D.quad([0.92, 4.6, z + 0.38], [0.92, 4.6, z - 0.38], [0.4, 5.5, z - 0.38], [0.4, 5.5, z + 0.38], st); D.box(0.2, 5.2, z, 0.4, 3.4, 0.7, brick, B, 'k'); D.quad([0.42, 6.6, z + 0.38], [0.42, 6.6, z - 0.38], [0, 7.2, z - 0.38], [0, 7.2, z + 0.38], st); }
    } else if (l > 7) { const n = l > 10 ? 3 : 2; for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n; D.box(0.05, 3.9, z, 0.1, 2.4, 2, hi, CUT, 'k'); opening(D, 0.1, 2.85, z, 1.6, 2.1, { nx: 3, ny: 2, frame: 0x4a453c, on: (i + j) % 2 === 0 }); } for (const s of [1, -1]) quoins(D, 0, 1.4, (s * l) / 2, E - 1.6, -s as 1 | -1, st, { a: 0.6, b: 0.35 }); }
    p.frame();
  });
  // Roof along the hall, cross gables over the four wings, a lantern on the ridge.
  roofed(p, [0, -29.0], [0, 27.9], 6, E, T, slate, M.SHINGLE, { wall: brick, wallCode: B, over: 0.35 });
  for (const [z, x, w] of [[-17.2, -9.4, 8.5], [15.9, -8.9, 8.6], [-19.3, 7.5, 12], [15.3, 8.3, 9.3]]) { roofed(p, [x, z], [0, z], w / 2, E, E + w * 0.52, slate, M.SHINGLE, { wall: brick, wallCode: B, over: 0.25 }); const s = Math.sign(x); for (const e of [1, -1]) bar(D, [x + s * 0.05, E, z + e * (w / 2 + 0.2)], [x + s * 0.05, E + w * 0.52 + 0.15, z], 0.32, hi, CUT); D.disc(x + s * 0.04, E + w * 0.17, z, 0.7, 14, hi, CUT, s as 1 | -1); D.disc(x + s * 0.07, E + w * 0.17, z, 0.5, 14, 0x33404a, M.GLASS, s as 1 | -1); }
  for (const z of [-29.05, 27.95]) for (const e of [1, -1]) bar(D, [e * 6.2, E, z], [0, T + 0.2, z], 0.36, hi, CUT);
  square(D, 0, -1, T - 0.6, T + 1.6, 0.7, 0.7, 0x7a8a80, M.LOUVER); square(D, 0, -1, T + 1.6, T + 4.4, 0.95, 0.04, 0x6f9482, M.GLOSS); for (const z of [-12, 11]) { D.box(-3.4, T - 0.6, z, 1.1, 4, 1.1, brick, B, 'b'); D.box(-3.4, T + 1.45, z, 1.35, 0.25, 1.35, st, CUT); }
  // The door on Fremont Street, under a pointed arch.
  p.frame(8.25, 0, 15.3, 0); p.bump(0, 0.6, -1.7, 1.7, -0.4, 4.6); D.box(0.3, 2, 0, 0.6, 5, 3.3, st, CUT, 'kb'); D.box(0.35, 4.55, 0, 0.8, 0.22, 3.6, hi); light(D, 0.6, 2.4, 0, 1.7, 1.9, { pointed: true, trim: hi, tone: 1 }); planks(D, 0.58, 0, 0, 0.85, 2.35, 0x6a4226); for (const s of [1, -1]) lantern(D, 0.6, 2.7, s * 1.3, 0.9); D.box(1.1, 0.06, 0, 1.1, 0.2, 2.6, st, CUT, 'b'); p.frame(); p.board(2, 0.42, label('CORTELYOU COMMONS', '#4a443b', '#d8cdb6', { font: SERIF, weight: 700 }), 8.87, 4.28, 15.3, { px: 130 });
}

/** Student center: brick, a glass corner, and Monsignor Egan in bronze, asking what one is doing for justice. */
export function studentCenter(k: Kit) {
  const y = k.ground(-300, -318), grey = 0xc9cbc8, brk = 0x99523f, H = 14;
  for (const [ax, az, bx, bz, from] of [[-382.1, -321.5, -308.1, -323.6, 0], [-303.8, -326.4, -305.2, -366.9, 1]] as number[][]) {
    const q = k.wall(ax, az, bx, bz, y), D = q.draw, l = Math.hypot(bx - ax, bz - az), g = 12; skin(q, -l / 2, l / 2, -0.4, H, brk); for (const [yy, h] of [[0.4, 1.7], [4.5, 0.4], [9, 0.4], [H - 0.2, 0.5]]) D.box(0.14, yy, 0, 0.28, h, l + 0.1, st, CUT, 'k');
    // Bays of brick, and the grey glass corner at the end where the two sides meet.
    const zc = from ? l / 2 : -l / 2, dir = from ? -1 : 1, n = Math.floor((l - g) / 5); D.box(0.22, H / 2, zc + (dir * g) / 2, 0.44, H, g, grey, 0, 'kb'); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) opening(D, 0.44, 0.4 + j * 3.4, zc + dir * (1 + i * 2), 1.85, 3.15, { frame: 0x8f9594, ny: 2, on: (i * 3 + j) % 4 === 0, glass: 0x4d6470 }); D.box(1.4, 3.75, zc + (dir * g) / 2, 2.4, 0.3, g + 1, 0x9da3a2);
    for (let i = 0; i < n; i++) { const z = zc + dir * (g + 2.6 + i * 5); for (const [yy, h] of [[1.4, 2.6], [5.5, 2.7], [10, 2.6]]) opening(D, 0.14, yy, z, 3.2, h, { frame: 0x3a3d3c, nx: 3, sill: st, on: (i * 5 + yy) % 3 < 1 }); D.box(0.2, 6.5, z + 2.5, 0.12, 13, 0.7, 0x8a4838, B, 'k'); }
    if (from) q.board(7, 1.5, (c, w, h) => { box(c, 0, 0, w, h, '#99523f'); write(c, 'DEPAUL UNIVERSITY', w / 2, h * 0.3, w * 0.94, h * 0.36, '#f1efe8', { font: SERIF, weight: 700, lit: true }); write(c, 'STUDENT CENTER', w / 2, h * 0.74, w * 0.72, h * 0.32, '#f1efe8', { font: SERIF, weight: 700, lit: true }); }, 0.16, 6.9 + 1.7, zc + dir * (g + 5.1), { px: 70 });
  }
  // The notch in the corner is glass too, with the doors in it.
  for (const w of [[-308.1, -323.6, -308.1, -326.4], [-308.1, -326.4, -303.8, -326.4]] as [number, number, number, number][]) { const q = k.wall(...w, y), D = q.draw, l = Math.abs(w[0] - w[2]) + Math.abs(w[1] - w[3]); D.box(0.1, H / 2, 0, 0.2, H, l + 0.2, grey, 0, 'kb'); for (let j = 0; j < 4; j++) for (const e of [-0.25, 0.25]) opening(D, 0.2, 0.1 + j * 3.45, e * l, l / 2 - 0.12, 3.2, { frame: 0x8f9594, ny: j ? 2 : 1, on: !j || (j === 2 && e > 0), glass: j ? 0x4d6470 : 0x5a6a70 }); }
  const s = k.at(-299.2, -319.5, -0.6), D = s.draw, f = 0x5f8a78; D.cyl(0, 0, -0.1, 0.32, 0.55, 0.55, 14, 0xb8a78e, CUT); D.cyl(0, 0, 0.32, 0.86, 1.05, 1.12, 20, 0xcfbea4, CUT); s.post(0, 0, 1.1, 0, 3.1); s.frame(0, 0.86, 0); person(D, { k: 1.28, rh: [0.34, 1.12, 0.06], lh: [0.34, 1.1, -0.06], look: [0.05, -0.1], rf: [0.06, 0, 0.13], lf: [-0.04, 0, -0.13] }, { skin: f, cloth: f, code: M.GLOSS, hem: 0.82, flare: 1.02 }); s.frame();
  s.board(1.5, 0.3, (c, w, h) => { box(c, 0, 0, w, h, '#cfbea4'); write(c, 'What are you doing', w / 2, h * 0.3, w * 0.86, h * 0.36, '#6b5b45', { font: SERIF, weight: 700 }); write(c, 'for justice?', w / 2, h * 0.72, w * 0.6, h * 0.36, '#6b5b45', { font: SERIF, weight: 700 }); }, 1.13, 0.6, 0, { px: 130 });
}

/** The garage is gone. What is left is a lawn behind a fence, with a locked gate. */
export function massacre(k: Kit) {
  const p = k.at(1009.6, -107.2, Math.atan2(0.41, 0.91)), D = p.draw, iron = 0x1d2022; railing(p, [[0, 19.5], [0, 2.9]], 1.7, iron); railing(p, [[0, 0.1], [0, -17.5]], 1.7, iron);
  for (const z of [20, 2.5, 0.5, -18]) { const g = p.under(0, z); p.box(0, g + 0.9, z, 0.7, 2.4, 0.7, 0x8a4a3c, B, 'b'); D.box(0, g + 0.15, z, 0.86, 0.6, 0.86, st, CUT, 'b'); D.box(0, g + 2.16, z, 0.92, 0.16, 0.92, 0xcfc4ab, CUT); }
  const g = p.under(0, 1.5); for (let i = 0; i < 9; i++) D.box(0, g + 0.95 + Math.sin((i / 8) * Math.PI) * 0.12, 0.95 + i * 0.1375, 0.035, 1.75 + Math.sin((i / 8) * Math.PI) * 0.24, 0.035, iron); for (const y of [0.25, 1.65]) D.box(0, g + y, 1.5, 0.05, 0.06, 1.4, iron); p.fence(0, 0.8, 0, 2.2, g - 0.3, g + 1.9);
  p.board(0.62, 0.44, (c, w, h) => { box(c, 0, 0, w, h, '#22302a'); box(c, 4, 4, w - 8, h - 8, '#2d3f37'); ['PRIVATE LAWN', 'The wall that stood here', 'went to Canada, brick by brick.'].forEach((t, i) => write(c, t, w / 2, h * (0.25 + i * 0.25), w * (i ? 0.88 : 0.7), h * (i ? 0.14 : 0.18), '#e8e2cf', { font: SERIF, weight: 700 })); }, 0.05, g + 1.2, 1.5, { px: 260 });
  // Low hedge along the inside.
  for (let i = 0; i < 24; i++) { const z = 18.9 - i * 1.5; if (z > -0.8 && z < 3.8) continue; const y = p.under(-1.3, z); D.box(-1.3, y + 0.3, z, 0.8, 0.95, 1.52, i % 2 ? 0x4a6e3c : 0x527843, M.FOLIAGE, 'b'); }
}
