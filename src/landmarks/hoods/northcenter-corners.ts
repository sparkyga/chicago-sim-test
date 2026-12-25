import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { awning, box, clear, glow, group, SANS, write, type Draw, type Kit } from '../exteriors/kit';
import { square, stage } from '../exteriors/roofs';
import { CUT, sashes } from './northcenter-parts';
import { cornerTurret, flagpole, nameStone } from './parts';

const T8 = Math.PI / 8;
/** Globe of the brewery that once owned the house: land, sea and a belt, no name. */
const globe: Draw = (c, w, h) => { c.clearRect(0, 0, w, h); const r = w / 2; c.fillStyle = '#5b8f76'; c.beginPath(); c.arc(r, r, r * 0.98, 0, 7); c.fill(); c.fillStyle = '#efe9da'; c.beginPath(); c.arc(r, r, r * 0.82, 0, 7); c.fill(); c.save(); c.clip(); c.fillStyle = '#3f7f5a'; for (const [x, y, a, b, t] of [[0.62, 0.55, 0.3, 0.2, 0.4], [0.8, 1.2, 0.16, 0.32, 0.2], [1.35, 0.7, 0.34, 0.24, -0.3], [1.3, 1.3, 0.2, 0.3, 0.1]]) { c.beginPath(); c.ellipse(x * r, y * r, a * r, b * r, t, 0, 7); c.fill(); } c.translate(r, r); c.rotate(-0.55); c.fillStyle = '#a8382c'; c.fillRect(-r, -r * 0.17, r * 2, r * 0.34); c.fillStyle = '#e6c46a'; c.fillRect(-r, -r * 0.17, r * 2, r * 0.04); c.fillRect(-r, r * 0.13, r * 2, r * 0.04); c.restore(); };

/** Schlitz tied house at Belmont and Leavitt, 1904, after photos: tan brick, and on the corner a bay of green pressed metal with the globe in a round gable. */
function tied(k: Kit) {
  const p = k.at(-2743.0, -2158.0, Math.PI * 0.75), D = p.draw, green = 0x6fa389, dark = 0x4f8069; stage(D, 0, 0, 3.55, 8.6, 2.1, 2.1, 8, green, 0, { turn: T8 }); stage(D, 0, 0, 3.4, 3.85, 2.05, 2.3, 8, dark, 0, { turn: T8, cap: true }); stage(D, 0, 0, 4.75, 4.95, 2.22, 2.22, 8, 0x86b59d, 0, { turn: T8, cap: true });
  // Five of its eight sides look at the crossing, each with a sash over a panel.
  for (const i of [-2, -1, 0, 1, 2]) { const S = p.frame(0, 0, 0, (i * Math.PI) / 4).draw, x = 2.1 * Math.cos(T8); sashes(S, 5.1, 0, 1.12, 2.0, 1, 0x26302c, i + 3, x + 0.02); S.box(x + 0.03, 4.32, 0, 0.06, 0.5, 1.1, dark, 0, 'k'); } p.frame();
  stage(D, 0, 0, 7.4, 7.75, 2.3, 2.45, 8, dark, 0, { turn: T8, cap: true }); stage(D, 0, 0, 8.5, 8.95, 2.35, 2.7, 8, green, 0, { turn: T8, cap: true }); D.box(1.35, 10.0, 0, 0.5, 2.0, 2.3, green); const n = 14; for (let i = 0; i < n; i++) { const a = (Math.PI * i) / n, b = (Math.PI * (i + 1)) / n, R = 1.15, q = (t: number, x: number) => [x, 11 + Math.sin(t) * R, Math.cos(t) * R]; D.quad(q(a, 1.6), q(a, 1.1), q(b, 1.1), q(b, 1.6), dark, 0, true); D.quad([1.6, 11, 0], [1.6, 11, 0], q(b, 1.6), q(a, 1.6), green, 0, true); D.quad([1.1, 11, 0], [1.1, 11, 0], q(b, 1.1), q(a, 1.1), green, 0, true); }
  for (const s of [1, -1]) { D.box(1.35, 9.5, s * 1.45, 0.42, 1.0, 0.6, dark); square(D, 1.35, s * 1.45, 10, 10.5, 0.3, 0.04, green); } p.board(1.9, 1.9, globe, 1.63, 10.95, 0, { px: 64, key: 'globe', cut: true }); p.board(1.9, 1.9, globe, 1.07, 10.95, 0, { a: Math.PI, px: 64, key: 'globe', cut: true }); D.ball(1.35, 12.35, 0, 0.2, 0.26, 0.2, 7, dark); D.cyl(1.35, 0, 11.95, 12.2, 0.16, 0.1, 7, green);
  const b = k.wall(-2735.97, -2158.11, -2742.67, -2158.78); awning(b, 0.4, 4.6, 2.75, 1.1, 0x23272b);
}
/** The white bank with five floors where three streets meet: piers with little caps along the edge of the roof, higher at the pointed corner. */
function bank(k: Kit) {
  const st = 0xd2cdc0, edge: [number, number, number, number][] = [[-2322.37, -3754.58, -2323.0, -3780.02], [-2323.0, -3780.02, -2361.73, -3779.52], [-2363.25, -3777.47, -2345.85, -3742.54], [-2345.85, -3742.54, -2322.37, -3754.58]];
  for (const [ax, az, bx, bz] of edge) { const p = k.wall(ax, az, bx, bz, 6.56), l = Math.hypot(bx - ax, bz - az), n = Math.round(l / 4), D = p.draw; for (let i = 0; i <= n; i++) { const z = -l / 2 + (l * i) / n, e = i === 0 || i === n, h = e ? 2.0 : 0.95; D.box(-0.1, 21.2 + h / 2, z, 0.8, h, e ? 1.3 : 0.7, st, CUT, 'b'); D.box(-0.1, 21.2 + h + 0.1, z, 1, 0.2, e ? 1.5 : 0.9, st, CUT); } D.box(0.1, 4.9, 0, 0.3, 0.4, l, st, CUT, 'k'); D.box(0.1, 9.3, 0, 0.26, 0.3, l, st, CUT, 'k'); }
  const c = k.at(-2361.6, -3778.4, 0, 6.56); c.draw.cyl(0, 0, 23, 29, 0.05, 0.03, 5, 0xc9ced0);
}
function post(k: Kit) { const p = k.wall(-2038.13, -3150.21, -2008.63, -3150.7); nameStone(p, 'UNITED STATES POST OFFICE', { y: 5.35, h: 0.66, ink: '#f2e9d2', edge: '', plate: 0x7a3d31 }); flagpole(k.at(-2036, -3142), { h: 9, flag: 'us' }); }
/** Tan brick with a round corner bay under a curved parapet, small stone balls on top. */
function grace(k: Kit) { const p = k.at(-2364.2, -3378.9, Math.PI * 0.75); cornerTurret(p, { r: 1.9, y0: 3.6, y1: 8.3, floors: 1, top: 'flat', wall: 0xb08a5c, trim: 0xd6c7a6, roof: 0x8a7b66, finial: 'ball' }); const f = k.wall(-2365.8, -3380.2, -2365.6, -3370.9); for (const z of [-4.2, 0, 4.2]) { f.draw.box(-0.1, 8.2, z, 0.5, 0.9, 0.5, 0xb08a5c, M.BRICK); f.draw.ball(-0.1, 8.9, z, 0.2, 0.22, 0.2, 6, 0xd6c7a6, CUT); } }
/** Timber Lanes, the bowling alley on Irving Park Road, after a photo: a grey wall without windows, one door, a lit poster, and over them a cream wall with the name in blue. */
function lanes(k: Kit) {
  const p = k.wall(-2157.79, -3783.76, -2173.02, -3783.36), D = p.draw, grey = 0x83878a; D.box(0.06, 1.45, 0, 0.12, 3.7, 15.2, grey, CUT, 'kb'); D.box(0.1, 3.36, 0, 0.24, 0.16, 15.3, 0x5f6467, 0, 'k'); D.box(0.04, 4.12, 0, 0.08, 1.45, 15.2, 0xd8d0b8, CUT, 'k');
  D.box(0.13, 1.25, 2.6, 0.04, 2.5, 1.3, 0x1f2224, 0, 'k'); D.box(0.17, 1.35, 2.6, 0.04, 2.1, 0.95, 0x4a5a62, M.WINDOW, 'k'); D.box(0.16, 1.75, -0.6, 0.1, 1.35, 2.7, 0x24272a, 0, 'k');
  p.board(2.5, 1.15, (c, w, h) => { glow(c, 0, 0, w, h, '#b5342c'); c.fillStyle = '#f4ecd8'; for (let i = 0; i < 4; i++) { const x = w * (0.62 + i * 0.09), y = h * (0.3 + (i % 2) * 0.08); c.beginPath(); c.ellipse(x, y + h * 0.28, w * 0.032, h * 0.2, 0, 0, 7); c.fill(); c.beginPath(); c.arc(x, y, w * 0.02, 0, 7); c.fill(); } c.fillStyle = '#26365c'; c.beginPath(); c.arc(w * 0.44, h * 0.62, h * 0.2, 0, 7); c.fill(); write(c, 'OPEN', w * 0.2, h * 0.34, w * 0.3, h * 0.24, '#f4ecd8'); write(c, 'BOWL', w * 0.2, h * 0.66, w * 0.3, h * 0.24, '#f4c84a'); }, 0.22, 1.75, -0.6, { px: 64 });
  p.board(6.4, 0.86, (c, w, h) => { box(c, 0, 0, w, h, '#d8d0b8'); write(c, 'Timber Lanes', w / 2, h / 2, w * 0.96, h * 0.84, '#2f4a86', { font: SANS, weight: 900, italic: true }); }, 0.1, 4.1, -1.2, { px: 64 });
}
/** Orange Garden on Irving Park Road, after a photo: red enamel and fluted steel of the thirties with white letters under a front of orange-brown brick with a curved top. Its upright neon sign was sold in 2022 and hangs in Highland Park. */
function orange(k: Kit) {
  const p = k.wall(-2329.29, -3810.73, -2321.82, -3810.83), D = p.draw, L = 7.45, red = 0xc22b28, steel = 0xb9bfc2, st = 0xc4b79f, brick = 0xa3604a;
  D.box(0.05, 1.7, 0, 0.1, 4.4, L, red, M.GLOSS, 'kb'); D.box(0.1, 3.95, 0, 0.2, 0.16, L + 0.04, 0x3a3d40, 0, 'k'); D.box(0.02, 6.1, 0, 0.06, 4.3, L, brick, M.BRICK, 'k'); D.box(0.1, 4.15, 0, 0.2, 0.2, L, st, CUT, 'k');
  for (const [z, w] of [[1.75, 1.9], [-2.2, 1.6]]) { D.box(0.12, 1.75, z, 0.08, 1.7, w + 0.5, steel, M.GLOSS, 'k'); D.box(0.17, 1.75, z, 0.04, 1.5, w, 0x26313a, M.WINDOW, 'k'); } D.box(0.12, 1.35, -0.2, 0.08, 2.7, 1.75, steel, M.GLOSS, 'k'); for (const e of [-0.4, 0.4]) D.box(0.17, 1.3, -0.2 + e, 0.05, 2.2, 0.68, 0x33424c, M.WINDOW, 'k');
  p.board(6.2, 0.62, (c, w, h) => { box(c, 0, 0, w, h, '#c22b28'); write(c, 'ORANGE GARDEN', w / 2, h / 2, w * 0.97, h * 0.86, '#f6f1e4', { font: SANS, weight: 900, lit: true }); }, 0.12, 3.32, 0, { px: 64 });
  sashes(D, 4.95, 1.95, 1.15, 1.75, 1, 0x34302c, 3, 0.07); sashes(D, 4.95, -1.45, 2.6, 1.75, 3, 0x34302c, 7, 0.07); D.box(0.12, 4.85, 0, 0.16, 0.16, L, st, CUT, 'k'); D.box(0.12, 7.45, 0, 0.24, 0.2, L, 0x8f523f, M.BRICK, 'k'); D.box(0.12, 8.0, 0, 0.3, 0.18, L, st, CUT, 'k');
  const N = 8, q = (i: number, y: number, x: number) => [x, y + 0.75 * Math.sin((Math.PI * i) / N), 2.2 * Math.cos((Math.PI * i) / N)]; for (let i = 0; i < N; i++) { D.quad([0.06, 8.05, q(i + 1, 0, 0)[2]], [0.06, 8.05, q(i + 1, 0, 0)[2]], q(i + 1, 8.1, 0.06), q(i, 8.1, 0.06), brick, M.BRICK, true); D.quad([0.06, 8.05, q(i, 0, 0)[2]], [0.06, 8.05, q(i + 1, 0, 0)[2]], q(i + 1, 8.1, 0.06), q(i, 8.1, 0.06), brick, M.BRICK, true); D.beam(q(i, 8.14, 0), q(i + 1, 8.14, 0), 0.2, st, CUT); }
}
/** Damen and Addison, south-east corner: a bay of green pressed metal over two floors, and the dark red awning of the shop below. */
function addisonBay(k: Kit) {
  const p = k.at(-2358.1, -2973.5, Math.PI * 0.75), D = p.draw, green = 0x3f6a58, dark = 0x2f5244, x = 1.9 * Math.cos(T8); stage(D, 0, 0, 3.7, 10.6, 1.9, 1.9, 8, green, 0, { turn: T8 }); for (const [y, h, r] of [[3.5, 0.4, 2.05], [6.9, 0.3, 2.0], [10.3, 0.5, 2.2]]) stage(D, 0, 0, y, y + h, r, r + 0.1, 8, dark, 0, { turn: T8, cap: true });
  for (const i of [-2, -1, 0, 1, 2]) { const S = p.frame(0, 0, 0, (i * Math.PI) / 4).draw; for (const y of [4.7, 8.0]) { sashes(S, y, 0, 1.0, 1.8, 1, 0x202624, i + y, x + 0.02); S.box(x + 0.03, y - 0.42, 0, 0.06, 0.4, 1.0, dark, 0, 'k'); } } p.frame();
  const w = k.wall(-2346.2, -2973.6, -2358.2, -2973.8); awning(w, 0, 9.4, 2.7, 1.0, 0x7a2a30);
}
/** Lincoln, Damen and Irving Park, north-west corner: the round end of a white plastered house, and the billboard on its roof with a message of our own. */
function plaster(k: Kit) {
  const p = k.at(-2406.9, -3811.5, -0.6, 6.41), D = p.draw, wall = 0xcbcac4, r = 2.15; stage(D, 0, 0, 3.7, 8.35, r, r, 16, wall, CUT); stage(D, 0, 0, 8.3, 8.5, r + 0.08, r + 0.08, 16, 0xb4b3ad, CUT, { cap: true }); stage(D, 0, 0, 3.5, 3.8, r + 0.1, r + 0.1, 16, 0xa9a9a4, CUT, { cap: true }); { const S = p.frame(0, 0, 0, 0).draw; S.box(r - 0.02, 5.9, 0, 0.1, 1.9, 1.1, 0x33393c, 0, 'k'); sashes(S, 5.05, 0, 1.0, 1.7, 1, 0x24282a, 4, r + 0.04); p.frame(); }
  const q = k.at(-2412.5, -3814.2, -0.75, 6.41), S = q.draw, W = 11; for (const e of [-4.6, -1.5, 1.5, 4.6]) { S.box(0, 9.3, e, 0.16, 2.6, 0.16, 0x4a4d50, 0, 'tb'); S.beam([0, 10.4, e], [-1.8, 8.1, e], 0.1, 0x4a4d50); } S.box(0, 12.1, 0, 0.3, 3.4, W, 0x5a5e61); q.block([[-0.15, -W / 2], [0.15, -W / 2], [0.15, W / 2], [-0.15, W / 2]], 10.4, 13.8); S.box(0.45, 10.3, 0, 0.7, 0.08, W, 0x4a4d50);
  q.board(W - 0.3, 3.1, (c, w, h) => { const t = c.createLinearGradient(0, 0, 0, h); t.addColorStop(0, '#2f79b4'); t.addColorStop(1, '#7fb6d8'); c.fillStyle = t; c.fillRect(0, 0, w, h); write(c, 'THE RIVER IS A MILE WEST', w / 2, h * 0.36, w * 0.88, h * 0.26, '#ffffff'); write(c, 'BRING A CANOE', w / 2, h * 0.7, w * 0.5, h * 0.2, '#fbe7a4'); }, 0.17, 12.1, 0, { px: 32 });
}
export function corners(g: Game) {
  // Bus shelters that the map takes for houses; the street has its own.
  for (const [x, z] of [[-2353.4, -2994], [-2361.4, -2963.3], [-2377.3, -3004], [-2387.8, -2974.7]]) clear(g, x, z, 2.2, { trees: false, furniture: false, buildings: true });
  g.world.clearing([[-2364, -2980], [-2352, -2980], [-2352, -2974], [-2364, -2974]], { cars: false, furniture: false });
  g.world.clearing([[-2749, -2164], [-2734, -2164], [-2734, -2150], [-2749, -2150]], { cars: false }); g.world.clearing([[-2371, -3384], [-2362, -3384], [-2362, -3370], [-2371, -3370]], { cars: false, furniture: false });
  g.world.clearing([[-2374, -3790], [-2357, -3790], [-2357, -3772], [-2374, -3772]], { cars: false, furniture: false });
  g.world.clearing([[-2331, -3809.5], [-2320, -3809.5], [-2320, -3802], [-2331, -3802]], { cars: false, furniture: false });
  g.world.clearing([[-2172, -3792], [-2160.5, -3792], [-2160.5, -3784], [-2172, -3784]], { cars: false, furniture: false }); // the name is to be read
  group(g, 'nc-tied', -2742, -2156, 'chunk', tied); group(g, 'nc-bank', -2345, -3765, 'chunk', bank); group(g, 'nc-addisonbay', -2357, -2972, 'chunk', addisonBay); group(g, 'nc-plaster', -2408, -3812, 'chunk', plaster); group(g, 'nc-orange', -2325, -3809, 150, orange); group(g, 'nc-lanes', -2165, -3785, 150, lanes); group(g, 'nc-post', -2024, -3150, 150, post); group(g, 'nc-grace', -2364, -3377, 'chunk', grace);
}
