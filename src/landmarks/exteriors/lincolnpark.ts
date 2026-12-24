import * as THREE from 'three';
import { M, PROP } from '../../game/art';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { clocks, dial } from './clock';
import { person } from './figures';
import { awning, blade, box, front, label, lamplight, marquee, plinth, railing, SERIF, warm, windows, write, type Draw, type Kit, type Place } from './kit';
import { fascia, ground } from './lakeview';
import { bar, flat, inset, pitched, roofed, skirt, square, walls, type XZ } from './roofs';
import { cut, LIME } from './statues';
import { light, sash } from './windows';

const G = M.GLOSS;

export function biograph(k: Kit) {
  const p = k.wall(-12.6, -729.1, 20.9, -697), D = p.draw, brick = 0x9b5b48, cream = 0xe6dcc6, css = '#9b5b48', white = '#e6dcc6';
  // The theatre is one of several fronts in the block: red brick, cream trim, a gable over the middle.
  p.box(0.17, 6.3, 0, 0.36, 13, 16.4, brick, M.BRICK, 'bk');
  p.board(15.2, 4.6, windows(5, { wall: css, trim: white, arch: true, lit: 0.6, bars: 2, w: 0.6 }), 0.365, 8.9, 0, { px: 64 });
  for (const s of [1, -1]) for (let i = 0; i < 16; i++) D.box(0.38, 0.6 + i * 0.8, s * (7.9 - (i % 2 ? 0.1 : 0)), 0.1, 0.52, i % 2 ? 0.84 : 0.64, cream, M.CONCRETE, 'k');
  D.box(0.3, 12.4, 0, 0.9, 0.42, 17, cream, M.CONCRETE); D.box(0.3, 12.75, 0, 1.15, 0.26, 17.3, 0xf0e8d6);
  D.box(0.2, 13.5, 0, 0.4, 1.3, 6.4, cream, M.CONCRETE, 'b'); D.box(0.2, 14.2, 0, 0.62, 0.16, 6.8, 0xf0e8d6);
  D.quad([0.42, 14.28, 3.3], [0.42, 14.28, -3.3], [0.42, 15.6, 0], [0.42, 15.6, 0], cream, M.CONCRETE); D.quad([-0.02, 14.28, -3.3], [-0.02, 14.28, 3.3], [-0.02, 15.6, 0], [-0.02, 15.6, 0], cream, M.CONCRETE);
  for (const s of [1, -1]) bar(D, [0.2, 14.3, s * 3.45], [0.2, 15.72, 0], 0.3, 0xf0e8d6);
  p.board(5.2, 0.8, (c, W, H) => { box(c, 0, 0, W, H, white); write(c, 'BIOGRAPH', W / 2, H / 2, W * 0.9, H * 0.84, '#7c2f25', { font: SERIF, weight: 700 }); }, 0.415, 13.5, 0, { px: 100 });
  p.board(15.4, 3.6, front('pbddtddbp', { wall: white, frame: '#6b1f1c', base: '#7d7364', posters: ['#1f4f78', '#a63c2e', '#c79a35'] }), 0.365, 1.8, 0, { px: 64 });
  marquee(p, { w: 11.4, d: 3.5, y: 3.7, h: 2.5, name: 'BIOGRAPH', lines: ['NOW SHOWING', 'MANHATTAN MELODRAMA'], body: 0xa8231d, css: '#a8231d', face: '#ffd977' });
}

export function lincolnHall(k: Kit) {
  const p = k.wall(29.3, -661.1, 18.9, -671.1);
  ground(p, 0, 13.6, 4.5, 'wpddddpw', { wall: '#3b3a3c', frame: '#141414', base: '#242326', solid: 0x3b3a3c, posters: ['#d6a63a', '#8c2f3c', '#3f7d7a'] });
  marquee(p, { w: 8, d: 2.2, y: 3.6, h: 2, name: 'LINCOLN HALL', lines: ['TONIGHT  8 PM', 'ALL AGES'], body: 0x121212, css: '#121212', face: '#fdfaf0', gold: 0x8b8f91 });
  blade(p, 'LINCOLN', { z: 5.4, y: 4.9, h: 5.2, d: 1.1, body: 0x121212, css: '#121212', color: '#fdfaf0', edge: 0x8b8f91 });
}

export function kingston(k: Kit) {
  const p = k.wall(83.1, -956.7, 82.8, -971.2), D = p.draw, wood = 0x5a3f2c;
  // Old planks across both fronts, and a shed roof over the doors.
  D.box(0.05, 2.1, 0, 0.1, 4.6, 14.2, wood, M.BOARDS, 'kb');
  p.board(13, 2.9, front('wddwpddw', { wall: '#5a3f2c', frame: '#2a1c13', base: '#3b2a1d', posters: ['#1d3f6e', '#a63c2e'] }), 0.115, 1.6, 0);
  D.quad([0.05, 4.3, 7.1], [1.5, 3.45, 7.1], [1.5, 3.45, -7.1], [0.05, 4.3, -7.1], 0x6d5844, M.SHINGLE, true); D.box(1.5, 3.4, 0, 0.1, 0.16, 14.2, wood);
  for (const z of [-7, -2.4, 2.4, 7]) D.beam([0.08, 2.75, z], [1.42, 3.45, z], 0.1, wood, M.BOARDS);
  fascia(p, 'KINGSTON MINES', 0, 5.35, 12.4, 1.5, '#ffd23f', '#1b2347', { lit: true, out: 0.4, border: '#c0392b' });
  fascia(p, 'CHICAGO BLUES', 0, 6.65, 6.4, 0.7, '#fff2cf', '#1b2347', { lit: true, out: 0.3 });
  blade(p, 'BLUES', { z: -6.4, y: 4.7, h: 4, d: 1.05, body: 0x1b2347, css: '#1b2347', color: '#6fc3ff', edge: 0xc0392b });
}

export function steppenwolf(k: Kit) {
  const p = k.wall(128.1, 837, 127.4, 803.6), D = p.draw, steel = 0x3a3f42;
  ground(p, 0, 26, 4.6, 'wwwddddwww', { wall: '#54585a', frame: '#1f2224', base: '#3a3d3f', solid: 0x54585a });
  // A wall of glass over the doors.
  p.box(0.3, 10.4, 0, 0.6, 10.8, 12, steel, 0, 'k');
  p.board(11.6, 10.4, (c, W, H) => { box(c, 0, 0, W, H, '#3a3f42'); for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) lamplight(c, (W * (i + 0.05)) / 6, (H * (j + 0.05)) / 5, (W * 0.9) / 6, (H * 0.9) / 5, (i + j) % 3 ? '#3f525c' : '#4a606b'); }, 0.615, 10.4, 0, { px: 48 });
  p.box(1.5, 4.35, 0, 3, 0.3, 14, 0x24282a); D.box(3.02, 4.35, 0, 0.08, 0.42, 14.1, 0xb9bcbd, G); for (const z of [-6, -2, 2, 6]) D.beam([0.1, 6.4, z], [2.7, 4.5, z], 0.07, steel);
  for (let i = 0; i < 6; i++) D.box(1.6, 4.18, -5.5 + i * 2.2, 0.3, 0.05, 0.3, 0xfff1cf, M.LAMP);
  p.board(12, 1.05, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, 'STEPPENWOLF', W / 2, H / 2, W * 0.98, H * 0.92, '#f4f1e8', { lit: true }); }, 2.9, 5.05, 0);
  D.box(2.86, 4.6, 0, 0.05, 0.1, 12, steel); D.box(2.84, 5.05, 0, 0.04, 1.2, 12.4, 0x24282a);
  blade(p, 'STEPPENWOLF', { z: 10.2, y: 5.4, h: 13, d: 1.7, gap: 0.4, body: 0xb3271f, css: '#b3271f', color: '#fff6e2', edge: 0x24282a });
}

/** An acoustic guitar standing on end, 3.6 m tall, seen from both sides. In the frame of the caller: face along z. */
function guitar(p: Place, x: number, y: number, z: number) {
  const D = p.draw, top = 0xd69a4e, side = 0x7a4a26, neck = 0x3b271a, oval = (cy: number, rx: number, ry: number, t: number, c: number) => D.tube([[x, y + cy, z - t], [x, y + cy, z + t]], [[rx, ry], [rx, ry]], 22, c, G);
  oval(0.62, 0.7, 0.6, 0.15, side); oval(1.5, 0.52, 0.46, 0.15, side); oval(1.06, 0.4, 0.5, 0.15, side);
  oval(0.62, 0.64, 0.54, 0.17, top); oval(1.5, 0.46, 0.4, 0.17, top); oval(1.06, 0.34, 0.46, 0.172, top);
  oval(1.22, 0.19, 0.19, 0.18, neck); D.box(x, y + 0.56, z, 0.44, 0.09, 0.4, neck);
  D.box(x, y + 2.35, z, 0.17, 1.55, 0.24, neck); D.box(x, y + 3.35, z, 0.28, 0.5, 0.16, top); for (let i = 0; i < 3; i++) D.box(x, y + 3.2 + i * 0.15, z, 0.42, 0.05, 0.06, 0xd8d2c2, G);
  for (let i = 0; i < 4; i++) for (const s of [1, -1]) D.box(x - 0.045 + i * 0.03, y + 1.9, z + s * 0.19, 0.008, 2.7, 0.008, 0xf4efe2, G);
}
export function oldTownSchool(k: Kit) {
  const p = k.wall(-111.1, 216.7, -126, 217.1), D = p.draw;
  // A round bay stands out from the middle of the front, so the name goes left of it, across it and right of it.
  ground(p, 4.9, 4.9, 4, 'www', { wall: '#7a3a2c', frame: '#2b1a14', base: '#4a2a20', solid: 0x7a3a2c }); ground(p, -4.5, 5.7, 4, 'wdw', { wall: '#7a3a2c', frame: '#2b1a14', base: '#4a2a20', solid: 0x7a3a2c });
  for (const [t, z, w, x] of [['OLD TOWN SCHOOL', 4.92, 5, 0], ['OF', 0.52, 2.5, 0.86], ['FOLK MUSIC', -4.52, 5.8, 0]] as [string, number, number, number][]) {
    D.box(x + 0.14, 4.65, z, 0.3, 1.2, w, 0x1f4a3a); D.box(x + 0.16, 5.3, z, 0.44, 0.12, w + 0.1, 0xd8b65a);
    p.board(w - 0.15, 1.05, label(t, '#fbf0cf', '#1f4a3a', { lit: true }), x + 0.305, 4.65, z, { px: 90 });
  }
  guitar(p, 1.15, 5.9, -5.6); D.beam([0, 6.5, -5.6], [0.6, 6.5, -5.6], 0.08, 0x24282a); D.beam([0, 8.3, -5.6], [1.1, 8.3, -5.6], 0.08, 0x24282a);
}

export function pequods(k: Kit) {
  const p = k.wall(-1206.2, -204.9, -1200.9, -200);
  ground(p, 0, 7, 3.6, 'wdw', { wall: '#1d1c1c', frame: '#0c0c0c', base: '#2c2a29', solid: 0x1d1c1c });
  fascia(p, 'PEQUOD’S PIZZA', 0, 4.35, 6.6, 1.25, '#ffffff', '#161616', { lit: true, out: 0.35, border: '#b3271f' });
  awning(p, 0, 6.4, 2.7, 1.2, 0x181818);
  blade(p, 'PIZZA', { z: 2.9, y: 5.3, h: 3.2, d: 0.95, body: 0xb3271f, css: '#b3271f', color: '#fff6e2', edge: 0x161616 });
  // The bar's other door, on the street behind.
  const q = k.wall(-1175.7, -226.5, -1180.7, -231.4);
  fascia(q, 'PEQUOD’S', 0, 3.7, 4.6, 0.8, '#ffffff', '#161616', { lit: true, out: 0.2 });
}

/** Dewes mansion: a stone man and woman carry the balcony over the door, under a steep slate roof. */
export function dewes(k: Kit) {
  const p = k.wall(701, -1164.2, 691.2, -1160), D = p.draw, st = 0xddd3bd, css = '#ddd3bd', fig = 0xf1ebdc;
  p.box(0.12, 2.3, 0, 0.24, 4.7, 5.34, 0xc3b79d, M.STONE, 'k');
  p.board(2.3, 3.1, (c, W, H) => { box(c, 0, 0, W, H, css); c.fillStyle = '#3a2418'; c.beginPath(); c.moveTo(W * 0.06, H); c.lineTo(W * 0.06, H * 0.36); c.arc(W / 2, H * 0.36, W * 0.44, Math.PI, 0); c.lineTo(W * 0.94, H); c.fill(); for (const x of [0.13, 0.54]) { lamplight(c, W * x, H * 0.42, W * 0.33, H * 0.34); box(c, W * x, H * 0.8, W * 0.33, H * 0.13, '#5a3a26'); } c.save(); c.beginPath(); c.arc(W / 2, H * 0.34, W * 0.36, Math.PI, 0); c.clip(); lamplight(c, 0, 0, W, H * 0.4); c.restore(); }, 0.25, 1.95, 0, { px: 90 });
  for (const s of [1, -1]) {
    plinth(p, 0.95, s * 1.85, 0.8, 0.8, 1.35, st);
    p.frame(0.98, 1.35, s * 1.85);
    person(D, { k: 1.12, chest: [0.05, 1.45, 0], rh: [0.12, 1.92, 0.24], lh: [0.12, 1.92, -0.24], re: [0.3, 0, 1], le: [0.3, 0, -1], rf: [0.08, 0, 0.09], lf: [-0.06, 0, -0.09], look: [0.05, 0.3] }, s > 0 ? { skin: fig, cloth: fig, code: M.CONCRETE, bare: true, sleeve: 0, hem: 0.5, flare: 1.05 } : { skin: fig, cloth: fig, code: M.CONCRETE, hem: 0.06, flare: 1.3, long: true, bare: true, sleeve: 0 });
    p.frame();
  }
  p.box(0.85, 3.72, 0, 1.7, 0.36, 5.4, st, M.CONCRETE); D.box(0.9, 3.98, 0, 1.95, 0.16, 5.7, 0xe9e1cf);
  for (let i = 0; i < 13; i++) { const z = -2.6 + (i * 5.2) / 12; D.cyl(1.7, z, 4.06, 4.72, 0.07, 0.05, 7, st); } for (const s of [1, -1]) for (let i = 0; i < 3; i++) D.cyl(0.35 + i * 0.45, s * 2.6, 4.06, 4.72, 0.07, 0.05, 7, st);
  D.box(1.7, 4.8, 0, 0.26, 0.16, 5.5, 0xe9e1cf); for (const s of [1, -1]) D.box(0.9, 4.8, s * 2.6, 1.8, 0.16, 0.26, 0xe9e1cf);
  // Corner stones, a heavy cornice and the mansard.
  for (const s of [1, -1]) for (let i = 0; i < 15; i++) D.box(0.03, 0.5 + i * 0.95, s * 5.02, 0.12, 0.62, i % 2 ? 0.55 : 0.85, st, M.CONCRETE, 'k');
  const w = k.at(701.8, -1153, 0, p.y), R = ([[691.2, -1160], [699.5, -1140.6], [713.2, -1146.4], [711.7, -1149.9], [710.2, -1149.3], [708.3, -1153.9], [708.7, -1155.4], [708, -1157.3], [706.5, -1157.6], [704.7, -1162], [705.6, -1164.6], [701.7, -1166.3], [701, -1164.2]] as XZ[]).map(([x, z]): XZ => [x - 701.8, z + 1153]);
  skirt(w.draw, inset(R, 0.35), 14.7, 17.9, 1.1, 0x55606a, M.SHINGLE, 0x6b7074);
  const d = k.wall(701, -1164.2, 691.2, -1160, p.y);
  for (const z of [-3, 0, 3]) { const E = d.draw; E.box(-1.0, 16.1, z, 1.5, 1.9, 1.3, st, M.CONCRETE); d.board(0.8, 1.2, (c, W, H) => { box(c, 0, 0, W, H, css); c.save(); c.beginPath(); c.ellipse(W / 2, H / 2, W * 0.42, H * 0.44, 0, 0, 7); c.clip(); lamplight(c, 0, 0, W, H); c.restore(); }, -0.235, 16.1, z, { key: 'oval' }); E.box(-1.0, 17.12, z, 1.7, 0.16, 1.6, 0xe9e1cf); }
}

/** The Brewster: rough red stone at street level, and an entrance between polished columns. */
export function brewster(k: Kit) {
  const p = k.wall(689.9, -1438.5, 704.4, -1439), D = p.draw, rough = 0x9a6f62, pol = 0x8c4a40;
  p.box(0.35, 2.7, 0, 0.7, 5.8, 7, rough, M.ROCK, 'kb'); D.box(0.45, 5.75, 0, 1, 0.36, 7.5, 0xb18a7b, M.CONCRETE, 'k');
  p.board(2.6, 3.5, (c, W, H) => { box(c, 0, 0, W, H, '#2b1d18'); c.fillStyle = '#4a3126'; c.fillRect(W * 0.08, H * 0.3, W * 0.4, H * 0.7); c.fillRect(W * 0.52, H * 0.3, W * 0.4, H * 0.7); for (const x of [0.13, 0.57]) lamplight(c, W * x, H * 0.36, W * 0.3, H * 0.38); lamplight(c, W * 0.08, H * 0.05, W * 0.84, H * 0.2); }, 0.715, 1.7, 0, { px: 90 });
  for (const s of [1, -1]) { p.column(1.05, s * 1.85, 0.5, 3.5, 0.24, pol, G, 16); D.box(1.05, 0.2, s * 1.85, 0.7, 0.8, 0.7, rough, M.ROCK, 'b'); D.box(1.05, 3.62, s * 1.85, 0.66, 0.28, 0.66, 0xb18a7b, M.CONCRETE); p.block([[0.7, s * 1.85 - 0.35], [1.4, s * 1.85 - 0.35], [1.4, s * 1.85 + 0.35], [0.7, s * 1.85 + 0.35]], -0.2, 0.6); }
  D.box(0.98, 4.05, 0, 0.9, 0.62, 5, 0xb18a7b, M.CONCRETE); cut(p, 'THE BREWSTER', 4.6, 0.46, 1.445, 4.05, 0, '#b18a7b', '#3d2822');
  const e = k.wall(707.4, -1442.5, 706.8, -1482.7);
  e.draw.box(0.07, 0.55, 0, 0.14, 1.5, 39.6, rough, M.ROCK, 'kb'); e.draw.box(0.09, 1.36, 0, 0.18, 0.14, 39.7, 0xb18a7b, M.CONCRETE, 'k');
}

/** Low brick wall with the name of the campus. */
export function depaul(k: Kit) {
  const p = k.at(-83.5, -500, Math.PI), D = p.draw;
  p.box(0, 0.6, 0, 0.5, 1.5, 6, 0x9b5b48, M.BRICK, 'b'); D.box(0, 1.4, 0, 0.66, 0.14, 6.2, 0xd8d0bd, M.CONCRETE);
  for (const a of [0, Math.PI]) p.board(5.2, 0.86, label('DEPAUL UNIVERSITY', '#ffffff', '#1f4f9c', { border: '#d8d0bd' }), a ? -0.265 : 0.265, 0.78, 0, { a, key: 'dep', px: 96 });
}

/** The garage is gone. What is left is a lawn behind a fence. */
export function massacre(k: Kit) {
  const p = k.at(1009.6, -107.2, Math.atan2(0.41, 0.91)), D = p.draw;
  railing(p, [[0, 19.5], [0, -17.5]], 1.4);
  for (const z of [20, -18]) { p.box(0, 0.75, z, 0.7, 2, 0.7, 0x9b5b48, M.BRICK, 'b'); D.box(0, 1.8, z, 0.86, 0.14, 0.86, 0xcfc4ab, M.CONCRETE); }
}

/** Panels of red terra cotta set into the brick: leaves, rosettes and faces in squares. */
const tiles = (nx: number, ny: number, ink = '#7f3322', clay = '#b9583a'): Draw => (c, W, H) => {
  box(c, 0, 0, W, H, '#8e3f2a');
  const w = W / nx, h = H / ny;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const x = w * i, y = h * j, m = w * 0.05, cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) * 0.4;
    box(c, x + m, y + m, w - m * 2, h - m * 2, clay);
    c.fillStyle = ink; const kind = (i + j * 2) % 3, n = kind === 0 ? 8 : 6;
    for (let e = 0; e < n; e++) { c.save(); c.translate(cx, cy); c.rotate((e / n) * Math.PI * 2); c.beginPath(); if (kind === 2) c.ellipse(0, -r * 0.6, r * 0.13, r * 0.42, 0.5, 0, 7); else c.ellipse(0, -r * 0.58, r * (kind ? 0.24 : 0.17), r * 0.36, 0, 0, 7); c.fill(); c.restore(); }
    c.fillStyle = '#d98a5f'; c.beginPath(); c.arc(cx, cy, r * 0.22, 0, 7); c.fill();
  }
};
/** Triangle of the same, for a gable. */
const gable = (nx: number): Draw => (c, W, H) => { c.clearRect(0, 0, W, H); c.save(); c.beginPath(); c.moveTo(0, H); c.lineTo(W, H); c.lineTo(W / 2, 0); c.closePath(); c.clip(); tiles(nx, Math.max(2, Math.round((nx * H) / W)))(c, W, H); c.restore(); };
/** Two of the houses the terra cotta works built for its own people, to show what it could do. They replace the mapped ones, which are clad in white boards. */
export function terracotta(k: Kit) {
  const brick = 0x9e5744, clay = 0xb9583a, tile = 0x8a4636, B = M.BRICK;
  const house = (x: number, z: number, y: number, boxes: [number, number, number, number][], roofs: [XZ, XZ, number, number, number][], fronts: [number, number, number, number, number, number][]) => {
    // Frame with +x to the south, towards Oakdale, so +z is west.
    const p = k.at(x, z, -Math.PI / 2, y), D = p.draw;
    for (const [x0, x1, z0, z1] of boxes) { p.box((x0 + x1) / 2, 3.2, (z0 + z1) / 2, x1 - x0, 7.6, z1 - z0, brick, B, 'tb'); D.box((x0 + x1) / 2, 0.3, (z0 + z1) / 2, x1 - x0 + 0.14, 1.2, z1 - z0 + 0.14, 0xb0a48e, M.STONE, 'b'); for (const h of [3.55, 6.75]) D.box((x0 + x1) / 2, h, (z0 + z1) / 2, x1 - x0 + 0.16, 0.12, z1 - z0 + 0.16, clay, 0, 'tb'); }
    for (const [a, b, half, y0, y1] of roofs) roofed(p, a, b, half, y0, y1, tile, M.TILE, { wall: brick, wallCode: B, over: 0.45 });
    // Fronts: middle of the wall, its turn, width, ridge height above the eaves, door or not.
    for (const [fx, fz, a, w, rise, door] of fronts) {
      const c = Math.cos(a), s = Math.sin(a), q = (u: number, v: number): XZ => [fx + c * u + s * v, fz - s * u + c * v], put = (W: number, H: number, d: Draw, yy: number, v: number, key: string, tri = false) => { const [X, Z] = q(0.1, v); p.board(W, H, d, X, yy, Z, { a, key, cut: tri, px: 80 }); };
      put(w - 0.2, 0.86, tiles(Math.round(w / 0.86), 1), 4.05, 0, `tc${w}`); put(w * 0.74, rise * 0.74, gable(6), 7.2 + rise * 0.4, 0, `tg${w}`, true);
      p.frame(fx, 0, fz, a);
      for (const v of door ? [-w * 0.27] : [-w * 0.24, w * 0.24]) window(D, 1, v, 1.5, 2); for (const v of w > 8 ? [-w * 0.3, 0, w * 0.3] : [-w * 0.24, w * 0.24]) window(D, 4.7, v, 1.1, 1.75);
      if (door) { D.box(0.05, 1.7, w * 0.2, 0.12, 2.5, 1.5, clay, 0, 'k'); D.box(0.12, 1.55, w * 0.2, 0.08, 2.1, 1.05, 0x3b2418, M.BOARDS, 'k'); D.box(0.15, 2.1, w * 0.2, 0.06, 0.7, 0.6, 0x2b343b, M.GLASS, 'k'); pitched(D, [0.5, w * 0.2], [-0.05, w * 0.2], 1, 2.95, 3.5, clay, 0, { over: 0.1 }); for (const [e, h] of [[0.45, 0.51], [0.8, 0.34], [1.15, 0.17]]) { D.box(e / 2, h / 2 - 0.2, w * 0.2, e, h + 0.4, 1.6, 0xb0a48e, M.CONCRETE, 'kb'); } }
      p.frame();
      if (door) { const [ax, az] = q(1.15, w * 0.2), [bx, bz] = q(0.02, w * 0.2), A = p.world(ax, 0, az), C = p.world(bx, 0.52, bz); p.floors.ramp(A[0], A[1], A[2], C[0], C[1], C[2], 1.6, 0.4, undefined, 3); }
    }
    return p;
  };
  const window = (D: Shape, y: number, z: number, w: number, h: number) => { D.box(0.06, y - 0.08, z, 0.18, 0.16, w + 0.4, clay, 0, 'k'); D.box(0.06, y + h + 0.13, z, 0.18, 0.26, w + 0.4, clay, 0, 'k'); D.box(0.03, y + h / 2, z, 0.06, h, w, 0x2b343b, M.GLASS, 'ktb'); D.box(0.06, y + h / 2, z, 0.04, 0.08, w, 0xe0d3b8, 0, 'k'); if (w > 1.2) D.box(0.06, y + h / 2, z, 0.04, h, 0.08, 0xe0d3b8, 0, 'ktb'); };
  // 1048 and 1054 West Oakdale. In each frame: x to the south, z to the west.
  house(-486.2, -1719.35, 7.4, [[-16.1, -4.4, -5.6, 5.4], [-4.5, 0, -3.2, 3.5]], [[[-10.2, -5.6], [-10.2, 5.4], 5.95, 6.95, 10.7], [[0, 0.15], [-10.2, 0.15], 3.4, 6.95, 10.4]], [[0, 0.15, 0, 6.7, 3.4, 0], [-10.2, 5.4, -Math.PI / 2, 11.7, 3.7, 0], [-4.4, -4.4, 0, 2.3, 0.01, 0]].slice(0, 2) as [number, number, number, number, number, number][]).draw.box(-13.2, 9.6, 2.4, 0.9, 5, 0.7, brick, B, 'b');
  house(-509.6, -1718.75, 7.4, [[-14, 0, -4.7, 4.9], [-14, -5.6, -7.5, -4.6]], [[[0, 0.1], [-14, 0.1], 4.85, 6.95, 10.9], [[-7, 4.95], [-7, -1], 3.3, 6.95, 9.9], [[-9.8, -7.5], [-9.8, -1], 4.1, 6.95, 10]], [[0, 0.1, 0, 9.6, 3.9, 1], [-7, 4.9, -Math.PI / 2, 6.6, 2.9, 0]]).draw.box(-11.6, 10.4, -1.6, 0.9, 4, 0.7, brick, B, 'b');
}

/** Butterfly with its wings spread, on an empty ground. */
const butterfly = (a: string, b: string): Draw => (c, W, H) => {
  c.clearRect(0, 0, W, H); c.translate(W / 2, H / 2);
  for (const s of [1, -1]) {
    c.save(); c.scale(s, 1);
    for (const [col, k] of [['#1d1a18', 1], [a, 0.84]] as [string, number][]) { c.fillStyle = col; c.save(); c.translate(W * 0.23, -H * 0.1); c.scale(k, k); c.beginPath(); c.moveTo(-W * 0.2, H * 0.14); c.quadraticCurveTo(-W * 0.1, -H * 0.36, W * 0.24, -H * 0.36); c.quadraticCurveTo(W * 0.27, -H * 0.02, W * 0.02, H * 0.12); c.closePath(); c.fill(); c.restore(); c.save(); c.translate(W * 0.16, H * 0.2); c.scale(k, k); c.beginPath(); c.moveTo(-W * 0.13, -H * 0.16); c.quadraticCurveTo(W * 0.18, -H * 0.18, W * 0.17, H * 0.03); c.quadraticCurveTo(W * 0.1, H * 0.24, -W * 0.02, H * 0.2); c.closePath(); c.fill(); c.restore(); }
    c.strokeStyle = '#1d1a18'; c.lineWidth = W * 0.012; for (const [x, y] of [[0.42, -0.36], [0.44, -0.16], [0.28, 0.12], [0.26, 0.32]]) { c.beginPath(); c.moveTo(W * 0.02, 0); c.lineTo(W * x, H * y); c.stroke(); }
    c.fillStyle = b; for (const [x, y] of [[0.4, -0.3], [0.41, -0.18], [0.27, 0.28]]) { c.beginPath(); c.arc(W * x, H * y, W * 0.016, 0, 7); c.fill(); }
    c.restore();
  }
  c.fillStyle = '#1d1a18'; c.beginPath(); c.ellipse(0, 0, W * 0.022, H * 0.24, 0, 0, 7); c.fill();
};
export function notebaert(k: Kit) {
  const p = k.wall(1211.3, -694.2, 1258.8, -700.6), D = p.draw;
  D.box(0.15, 4.9, 4, 0.3, 4.4, 24.4, 0x2c4a3e, 0, 'k');
  p.board(24, 4, (c, W, H) => { box(c, 0, 0, W, H, '#2c4a3e'); write(c, 'PEGGY NOTEBAERT', W / 2, H * 0.31, W * 0.8, H * 0.3, '#f6f2e2', { lit: true }); write(c, 'NATURE MUSEUM', W / 2, H * 0.7, W * 0.9, H * 0.42, '#f6f2e2', { lit: true }); }, 0.315, 4.9, 4, { px: 40 });
  for (const [z, y, s, a, b, t] of [[-13.5, 5.6, 3, '#e8862c', '#fff3d8', 0], [-18.6, 3.4, 2.2, '#3f7fc4', '#d8ecff', 1], [17.9, 5.4, 2.1, '#e6c13a', '#fff8d8', 2]] as [number, number, number, string, string, number][]) p.board(s, s * 0.85, butterfly(a, b), 0.1, y, z, { cut: true, px: 90, key: `fly${t}` });
}

/** Theater on the Lake: broad hipped roofs over the old sanitarium for city babies. */
export function onTheLake(k: Kit) {
  const y = k.ground(1598, -820), p = k.at(1605, -788.3, Math.atan2(-61.3, 44.5), y), D = p.draw, L = 37.9, H = 15.3, roof = 0x6f5a47, e = 9.95 - y;
  // The long hall, with its axis along the shore, and the wing towards the drive.
  roofed(p, [-L - 0.2, 0], [L + 0.2, 0], H, e, e + 5.2, roof, M.SHINGLE, { hipA: 11, hipB: 11, over: 1.3 });
  const [cx, , cz] = p.local(1582.35, y, -771.35);
  roofed(p, [cx, cz], [cx, cz > 0 ? 3 : -3], 9.35, e, e + 3.6, roof, M.SHINGLE, { hipA: 6.5, over: 1.2 });
  D.box(0, e + 5.3, 0, L * 1.2, 0.9, 2.2, 0x8a7560, M.LOUVER); pitched(D, [-L * 0.62, 0], [L * 0.62, 0], 1.5, e + 5.72, e + 6.5, roof, M.SHINGLE, { hipA: 1.2, hipB: 1.2, over: 0.2 });
  const s = k.wall(1639.6, -766.6, 1595.1, -827.9);
  // Tall glass doors all along the terrace, under a long sign.
  s.draw.box(0.05, 1.8, 0, 0.1, 4.2, 56, 0x7d4c3b, M.BRICK, 'kb'); for (const z of [-21, -7, 7, 21]) s.board(13, 3.3, windows(7, { wall: '#7d4c3b', trim: '#e9e1cd', lit: 0.8, bars: 2, w: 0.72, top: 0.06, foot: 0.97 }), 0.115, 1.75, z, { key: 'terrace', px: 44 });
  fascia(s, 'THEATER ON THE LAKE', 0, 4.15, 24, 1.1, '#f6f0dc', '#3a5a6a', { lit: true, out: 1.42, back: 1.32 }); // in front of the eave, which would hide it
  const v = k.wall(1576.9, -778.9, 1587.8, -763.8);
  v.draw.box(0.05, 1.8, 0, 0.1, 4.2, 18.4, 0x7d4c3b, M.BRICK, 'kb'); v.board(13, 3.3, windows(7, { wall: '#7d4c3b', trim: '#e9e1cd', lit: 0.8, bars: 2, w: 0.72, top: 0.06, foot: 0.97 }), 0.115, 1.75, 0, { key: 'terrace', px: 44 });
  fascia(v, 'THEATER ON THE LAKE', 0, 4.1, 14, 0.9, '#f6f0dc', '#3a5a6a', { lit: true, out: 1.32, back: 1.22 });
}

/** White pedal boat in the shape of a swan. Bow towards +x. */
function swan() {
  const S = new Shape(), w = 0xf6f4ee;
  S.tube([[-1.25, 0.1, 0], [-0.9, 0.12, 0], [0, 0.1, 0], [0.8, 0.14, 0], [1.25, 0.22, 0]], [[0.35, 0.2], [0.66, 0.32], [0.78, 0.36], [0.6, 0.32], [0.2, 0.16]], 14, w, G);
  for (const s of [1, -1]) S.tube([[-1.35, 0.72, s * 0.52], [-0.8, 0.62, s * 0.78], [0, 0.45, s * 0.8], [0.65, 0.3, s * 0.6]], [[0.03, 0.08], [0.09, 0.26], [0.1, 0.24], [0.03, 0.08]], 8, w, G);
  S.tube([[0.95, 0.25, 0], [1.25, 0.65, 0], [1.2, 1.15, 0], [1.02, 1.5, 0], [1.12, 1.78, 0], [1.34, 1.8, 0]], [0.2, 0.14, 0.11, 0.1, 0.13, 0.1], 10, w, G);
  S.tube([[1.4, 1.79, 0], [1.68, 1.7, 0]], [0.08, 0.02], 8, 0xe08a2c); S.ball(1.36, 1.83, 0, 0.07, 0.06, 0.12, 8, 0x1c1c1c);
  S.box(-0.35, 0.52, 0, 0.5, 0.1, 1.0, 0x9a7a52, M.BOARDS); S.box(-0.62, 0.78, 0, 0.08, 0.5, 1.0, 0x9a7a52, M.BOARDS);
  return S;
}
/** The refectory by the pond: a great hall under a green tile roof, with a lower wing and a pavilion on either side. */
export function brauer(k: Kit) {
  const y = k.ground(1318, 95), p = k.at(1331.6, 97.4, Math.atan2(-0.244, 0.97), y), D = p.draw, tile = 0x55745f, brick = 0x9b6a55, st = 0xcfc4ab, B = M.BRICK, low = 7.8, high = 10.8, e = high + 0.05;
  const own = (R: XZ[]) => R.map(([x, z]): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; });
  const all = own([[1314.7, 104.2], [1323.7, 106.5], [1322.9, 110.7], [1328.8, 112.3], [1329.1, 118.5], [1330.8, 123.4], [1328.2, 125.1], [1333.9, 134.5], [1346, 127.3], [1340.5, 118.4], [1337.5, 119.5], [1336.7, 114.6], [1343.8, 110.4], [1348.1, 92.4], [1344.2, 84.6], [1347, 80.4], [1349.1, 83.5], [1358.1, 78.7], [1351.4, 65.9], [1341.9, 71], [1343.2, 74.4], [1339.2, 77.2], [1336.1, 82.7], [1330.4, 81.5], [1329.1, 85.7], [1319.9, 83.5]]);
  const hall = own([[1314.7, 104.2], [1323.7, 106.5], [1322.9, 110.7], [1328.8, 112.3], [1336.7, 114.6], [1343.8, 110.4], [1348.1, 92.4], [1344.2, 84.6], [1336.1, 82.7], [1330.4, 81.5], [1329.1, 85.7], [1319.9, 83.5]]);
  walls(D, all, -1.2, low, brick, B); flat(D, all, low, 0x77766f); walls(D, hall, low - 0.1, high, brick, B); p.block(all, -1, low); p.block(hall, low - 0.2, high); p.block(inset(all, -0.15), -1, 1.6);
  const along = (R: XZ[], f: (l: number) => void) => { R.forEach((a, i) => { const b = R[(i + 1) % R.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); f(l); }); p.frame(); };
  along(all, (l) => {
    D.box(0.07, 0.1, 0, 0.14, 2, l + 0.1, st, M.STONE, 'kb'); D.box(0.12, low - 0.15, 0, 0.34, 0.4, l + 0.2, st, M.CONCRETE); D.box(0.06, 5.6, 0, 0.12, 0.3, l, tile, M.TILE, 'k');
    if (l > 3.4) for (let i = 0, n = Math.round(l / 3.3); i < n; i++) light(D, 0, 1.3, -l / 2 + (l * (i + 0.5)) / n, Math.min(2.2, l / n - 0.8), 4, { trim: st, plain: 0x2b343b });
  });
  along(hall, (l) => { D.box(0.1, high - 0.2, 0, 0.3, 0.4, l + 0.2, st, M.CONCRETE); if (l > 3.4) for (let i = 0, n = Math.round(l / 2.2); i < n; i++) sash(D, 0, 8.4, -l / 2 + (l * (i + 0.5)) / n, 1.2, 1.5, st, i % 3 === 0); });
  // Where the walls step back under the eaves they go on up to the roof.
  const roof = ([x, z]: XZ) => Math.max(high, e - 0.04 + 5 * Math.min(1, 1 - Math.abs(x) / 14.9, (15.1 - Math.abs(z)) / 10.5));
  hall.forEach((a, i) => { const b = hall[(i + 1) % hall.length], at = (t: number): XZ => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; for (let j = 0; j < 6; j++) { const q = at(j / 6), r = at((j + 1) / 6), h = roof(q), g = roof(r); if (h + g > high * 2) D.quad([q[0], high, q[1]], [r[0], high, r[1]], [r[0], g, r[1]], [q[0], h, q[1]], brick, B); } });
  // Hipped roofs, a lantern along the ridge of the hall, and two chimneys.
  roofed(p, [0, -15.1], [0, 15.1], 14.9, e, e + 5, tile, M.TILE, { hipA: 10.5, hipB: 10.5, over: 1 });
  D.box(0, e + 5, 0, 3, 0.9, 7.6, 0x98654c, B, 'b'); pitched(D, [0, -4], [0, 4], 1.7, e + 5.45, e + 6.4, tile, M.TILE, { hipA: 1.3, hipB: 1.3, over: 0.35 });
  for (const [a, b, h] of [[[1331.05, 129.8], [1343.25, 122.85], 5.6], [[1353.6, 81.1], [1346.65, 68.45], 5.3]] as [XZ, XZ, number][]) { const [A, C] = own([a, b]); roofed(p, A, C, h, low, low + 3, tile, M.TILE, { hipA: 4.4, hipB: 4.4, over: 0.8 }); }
  for (const s of [1, -1]) { D.box(-6.8, e + 3.1, s * 8.4, 1.1, 5.6, 1.6, 0x98654c, B, 'b'); D.box(-6.8, e + 5.95, s * 8.4, 1.4, 0.18, 1.9, st, M.CONCRETE); }
  fascia(k.wall(1319.9, 83.5, 1314.7, 104.2), 'CAFE BRAUER', 0, 6.6, 8, 0.8, '#f1e6c4', '#3d5a48', { font: SERIF, weight: 700, lit: true, out: 0.15 });
  if (!warm()) return;
  // Swan boats tied up at the terrace, May to October.
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), W = k.g.world, put: THREE.Matrix4[] = [];
  for (let i = 0; i < 40 && put.length < 7; i++) { const t = 72 + i * 1.9; for (let x = 1352; x < 1378; x += 0.5) if (W.classAt(x, t) === W.classAt(1400, 160) && W.classAt(x + 1.2, t) === W.classAt(1400, 160)) { const X = x + 2.1, a = 0.25 + ((i * 37) % 7) * 0.05; put.push(m.compose(new THREE.Vector3(X - k.x, W.surface(X, t).y - k.y, t - k.z), q.setFromAxisAngle(up, a), new THREE.Vector3(1, 1, 1)).clone()); k.solids.posts.push({ x: X, z: t, r: 0.85, y0: 0, y1: W.surface(X, t).y + 1 }); break; } }
  if (!put.length) return;
  const o = new THREE.InstancedMesh(geometry(swan().done()), PROP, put.length);
  put.forEach((e2, i) => o.setMatrixAt(i, e2)); o.castShadow = o.receiveShadow = true; o.computeBoundingSphere(); k.extra.push(o);
}

/** Way into the lily pool: layered stone, and a low wooden roof with wide eaves. */
export function lilyGate(k: Kit) {
  const p = k.at(1385.7, -471.5, 0.1), D = p.draw, st = 0xb7ab93, wood = 0x6b5138, dark = 0x4d3a28;
  for (const s of [1, -1]) {
    for (let i = 0; i < 9; i++) { const o = ((i * 5) % 4) * 0.05; D.box(0.02 * (i % 3) - 0.02, 0.12 + i * 0.27, s * (2.05 + o / 2), 1.5 - o, 0.25, 1.25 - o, i % 3 === 1 ? 0xa89b83 : i % 3 ? 0xc3b8a1 : st, M.ROCK, i === 8 ? '' : 'b'); }
    p.block([[-0.75, s * 2.05 - 0.62], [0.75, s * 2.05 - 0.62], [0.75, s * 2.05 + 0.62], [-0.75, s * 2.05 + 0.62]], -0.3, 2.5);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const z = s * (2.95 + j * 1.35), h = p.under(0, z); D.box((j % 2) * 0.05 + (i % 2) * 0.02, h + 0.05 + i * 0.27, z + s * (i % 2) * 0.2, 0.62, 0.26, 1.42, (i * 3 + j) % 3 ? st : 0xa89b83, M.ROCK, i === 3 ? '' : 'b'); }
    for (let j = 0; j < 5; j++) { const z = s * (2.95 + j * 1.35), h = p.under(0, z); p.block([[-0.32, z - s * 0.8], [0.36, z - s * 0.8], [0.36, z + s * 0.93], [-0.32, z + s * 0.93]], h - 0.5, h + 1.02); }
    for (const x of [-0.55, 0.55]) D.box(x, 2.62, s * 1.95, 0.16, 0.5, 0.16, wood, M.BOARDS);
    // One leaf of the gate, standing open.
    p.frame(-0.1, 0, s * 1.38, s * 1.35); for (let i = 0; i < 7; i++) D.box(0, 0.25 + i * 0.27, s * -0.62, 0.05, 0.12, 1.2, wood, M.BOARDS); for (const z of [0.06, 1.18]) D.box(0, 1.05, s * -z, 0.08, 1.9, 0.09, dark, M.BOARDS); p.bump(-0.05, 0.05, s > 0 ? -1.22 : 0, s > 0 ? 0 : 1.22, 0, 2.1); p.frame();
  }
  for (const x of [-0.55, 0.55]) D.box(x, 2.92, 0, 0.18, 0.2, 6.4, dark, M.BOARDS);
  p.box(0, 3.12, 0, 3.2, 0.12, 7.4, wood, M.BOARDS); D.box(0, 3.24, 0, 3.5, 0.14, 7.8, dark, M.BOARDS); D.box(0, 3.4, 0, 2.2, 0.18, 6.2, wood, M.SHINGLE);
  D.box(0, 2.62, 0, 0.26, 0.4, 0.26, 0xffe2a6, M.LAMP); D.box(0, 2.85, 0, 0.36, 0.06, 0.36, dark);
  p.board(1.0, 0.5, (c, W, H) => { box(c, 0, 0, W, H, '#5a4a2c'); write(c, 'LILY POOL', W / 2, H * 0.42, W * 0.84, H * 0.36, '#e9d9a8', { font: SERIF, weight: 700 }); write(c, 'DESIGNED 1936', W / 2, H * 0.76, W * 0.6, H * 0.18, '#e9d9a8', { font: SERIF }); }, 0.79, 1.6, -2.05, { px: 150 });
}

/** The Wolford tower at the golf course: clock faces, belfry arches, battlements. */
export function clockTower(k: Kit) {
  const y = k.ground(724, -3552), p = k.at(730, -3547.4, 0.261, y), D = p.draw, st = LIME, css = '#d2c8b2', top = 27 - y, X = 2.94, x0 = -3.07, Z = 2.6, z0 = -2.47, cx = (X + x0) / 2, cz = (Z + z0) / 2, w = X - x0, d = Z - z0;
  // String courses, corner stones, and a parapet with teeth and four pinnacles.
  for (const [e, h, o] of [[top - 7.6, 0.3, 0.12], [top - 3.9, 0.22, 0.1], [top - 0.5, 0.5, 0.22]]) D.box(cx, e, cz, w + o * 2, h, d + o * 2, st, M.CONCRETE);
  for (const sx of [1, -1]) for (const sz of [1, -1]) {
    const x = cx + (sx * w) / 2, z = cz + (sz * d) / 2;
    D.box(x - sx * 0.25, top - 7.2, z - sz * 0.25, 0.86, 13.4, 0.86, 0x985c4a, M.BRICK, 'tb'); D.box(x - sx * 0.25, top + 0.5, z - sz * 0.25, 1, 1.9, 1, st, M.CONCRETE, 'b');
    square(D, x - sx * 0.25, z - sz * 0.25, top + 1.45, top + 3.1, 0.5, 0.02, st, M.CONCRETE); D.ball(x - sx * 0.25, top + 3.15, z - sz * 0.25, 0.13, 0.16, 0.13, 7, st);
  }
  for (const s of [1, -1]) { for (let i = 0; i < 3; i++) { D.box(cx + (s * w) / 2 - s * 0.1, top + 0.45, cz - 1.25 + i * 1.25, 0.3, 1, 0.62, st, M.CONCRETE, 'b'); D.box(cx - 1.5 + i * 1.5, top + 0.45, cz + (s * d) / 2 - s * 0.1, 0.72, 1, 0.3, st, M.CONCRETE, 'b'); } D.box(cx + (s * w) / 2 - s * 0.1, top + 0.15, cz, 0.24, 0.5, d, st, M.CONCRETE, 'b'); D.box(cx, top + 0.15, cz + (s * d) / 2 - s * 0.1, w, 0.5, 0.24, st, M.CONCRETE, 'b'); }
  square(D, cx, cz, top, top + 2.1, 2.1, 0.05, 0x5f6d63, M.SHINGLE); D.beam([cx, top + 1.8, cz], [cx, top + 4.4, cz], 0.07, 0x2b2f31); D.box(cx, top + 3.9, cz, 0.9, 0.05, 0.05, 0x2b2f31); D.box(cx + 0.35, top + 3.98, cz, 0.36, 0.2, 0.03, 0x2b2f31);
  // A pair of pointed openings and a clock on each side.
  const arch: Draw = (c, W, H) => { box(c, 0, 0, W, H, css); for (const e of [0.27, 0.73]) { const u = W * e, r = W * 0.17; c.fillStyle = '#2b2a28'; c.beginPath(); c.moveTo(u - r, H * 0.94); c.lineTo(u - r, H * 0.42); c.quadraticCurveTo(u - r, H * 0.2, u, H * 0.08); c.quadraticCurveTo(u + r, H * 0.2, u + r, H * 0.42); c.lineTo(u + r, H * 0.94); c.fill(); for (let i = 0; i < 9; i++) box(c, u - r, H * (0.34 + i * 0.066), r * 2, H * 0.02, '#8f8573'); } };
  const face = [[X, cz, 0], [x0, cz, Math.PI], [cx, Z, -Math.PI / 2], [cx, z0, Math.PI / 2]].map(([x, z, a]) => { const ox = Math.cos(a), oz = -Math.sin(a); p.board(2.3, 2.7, arch, x + ox * 0.03, top - 2.25, z + oz * 0.03, { a, key: 'belfry', px: 80 }); p.board(2.3, 2.3, dial(), x + ox * 0.04, top - 5.75, z + oz * 0.04, { a, key: 'dial', cut: false, px: 130 }); const [wx, wy, wz] = p.world(x + ox * 0.04, top - 5.75, z + oz * 0.04); return { x: wx, y: wy, z: wz, a: p.a + a, r: 1.15 }; });
  clocks(k, face);
}
