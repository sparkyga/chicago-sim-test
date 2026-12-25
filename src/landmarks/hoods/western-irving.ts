import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { box, quarter, SANS, write, type Kit, type Place } from '../exteriors/kit';
import { pitched, square, stage } from '../exteriors/roofs';
import { BR, CUT, sheet, win } from './northcenter-homes';
import { cornerTurret, parapet, portal } from './parts';

/** Irving Park Road between Sheridan and Western, the pieces that make a front that front. After pictures taken from a car in September 2017; walls, windows and shops are in world/book/western.ts. */
const T8 = Math.PI / 8, SLATE = 0x3f4549, STONE = 0xcbbfa6, TIMBER = 0x4a3226;
/** Cap with eight sides on a bay of the map, on a drum with small windows. */
const cap = (k: Kit, x: number, z: number, r: number, y0: number, y1: number, rise: number, wall: number, roof: number, code: number = M.SHINGLE, sides = 8) => { const p = k.at(x, z), S = p.draw, t = Math.PI / sides; if (y1 > y0) stage(S, 0, 0, y0, y1, r, r, sides, wall, 0, { turn: t }); stage(S, 0, 0, y1, y1 + 0.2, r + 0.05, r + 0.22, sides, wall, 0, { turn: t, cap: true }); stage(S, 0, 0, y1 + 0.2, y1 + 0.2 + rise, r + 0.1, 0.05, sides, roof, code, { turn: t }); S.cyl(0, 0, y1 + rise, y1 + rise + 0.8, 0.05, 0.03, 5, 0x6b6f70); return p; };

/** 1956 W Irving Park, the corner of Lincoln Avenue: a round bay of pale stone over the shop with a cone of slate that one sees from two streets. */
function lincoln(k: Kit) { cornerTurret(k.at(-2374.2, -3811.1, -Math.PI * 0.72), { r: 1.75, y0: 4.1, y1: 12.7, floors: 2, top: 'cone', rise: 4.6, wall: 0xc6bba4, code: CUT, trim: 0xd3c9b4, roof: SLATE }); }

/** 1410, 1420 and 1432: bays of the 1890s and what is on them. */
function bays(k: Kit) {
  cap(k, -1225.3, -3826.8, 1.75, 11.4, 12.2, 3.1, 0xc9bd9c, SLATE); const a = k.wall(-1230.08, -3826.33, -1227.18, -3826.31), A = a.draw; arch(A, -0.1, 0, 2.1, 1.9, 0xb4a98f);
  for (const x of [-1266.1, -1255.3]) cap(k, x, -3825.7, 1.7, 11.2, 11.6, 1.7, 0x74463a, 0x54332a, 0);
  const b = k.wall(-1263.61, -3825.83, -1257.36, -3825.78), B = b.draw; parapet(b, { y: 11.2, w: 4.6, h: 2.6, shape: 'gable', wall: 0x74463a, trim: 0xa08a72, medallion: false }); arch(B, 0, 0, 2.3, 2.2, 0xa69378);
  B.box(0.45, 4.55, 0, 0.9, 0.16, 3.4, 0xa69378, CUT); for (let z = -1.6; z <= 1.61; z += 0.4) B.box(0.82, 4.95, z, 0.14, 0.66, 0.14, 0xa69378, CUT, 'tb'); B.box(0.82, 5.33, 0, 0.2, 0.12, 3.5, 0xa69378, CUT);
  cap(k, -1293.6, -3825.4, 1.6, 10.9, 11.7, 1.5, 0xa9aaa4, 0x7d807c, 0); const c = k.at(-1293.6, -3825.4), S = c.draw; stage(S, 0, 0, 13.2, 13.9, 0.55, 0.62, 8, 0xa9aaa4, 0, { turn: T8, cap: true });
}
/** Round arch of cut stone around a doorway: `w` clear, straight to `h`. */
function arch(S: Place['draw'], z: number, x: number, w: number, h: number, c: number) {
  const r = w / 2, t = 0.42, d = x + 0.16, n = 8; for (const s of [1, -1]) S.box(d / 2, h / 2, z + s * (r + t / 2), d, h, t, c, CUT, 'k');
  for (let i = 0; i < n; i++) { const a = (Math.PI * i) / n, b = (Math.PI * (i + 1)) / n, q = (g: number, R: number): [number, number, number] => [d, h + Math.sin(g) * R, z + Math.cos(g) * R], u = (g: number, R: number): [number, number, number] => [0, h + Math.sin(g) * R, z + Math.cos(g) * R]; S.quad(q(a, r + t), q(a, r), q(b, r), q(b, r + t), c, CUT, true); S.quad(u(a, r + t), q(a, r + t), q(b, r + t), u(b, r + t), c, CUT, true); }
  sheet(S, 0.03, 0, h + r * 0.2, z - r, z + r, 0x24211f); sheet(S, 0.05, 0.1, h - 0.1, z - r * 0.55, z + r * 0.55, 0x46555c, M.WINDOW);
}

/** 2343: three floors with two timbered gables on the street and a slate roof between them; an old painted wall toward the corner. */
function gables(k: Kit) {
  const p = k.wall(-3125.1, -3766.8, -3139.2, -3766.4), S = p.draw, y = 9.7;
  S.quad([0.1, y - 0.1, 7.05], [0.1, y - 0.1, -7.05], [-2.6, y + 2.3, -7.05], [-2.6, y + 2.3, 7.05], SLATE, M.SHINGLE); S.quad([-5.2, y - 0.1, -7.05], [-5.2, y - 0.1, 7.05], [-2.6, y + 2.3, 7.05], [-2.6, y + 2.3, -7.05], SLATE, M.SHINGLE); for (const s of [1, -1]) S.quad([0.1, y - 0.1, s * 7.05], [-5.2, y - 0.1, s * 7.05], [-2.6, y + 2.3, s * 7.05], [-2.6, y + 2.3, s * 7.05], 0x6d4a3e, BR, true);
  for (const z of [4.6, -4.6]) {
    pitched(S, [0.28, z], [-2.6, z], 2.35, y - 0.2, y + 2.9, SLATE, M.SHINGLE, { wall: 0xe4dcc8, wallCode: CUT, over: 0.25 });
    for (const d of [-1.4, -0.7, 0, 0.7, 1.4]) S.box(0.31, y - 0.1 + (2.9 - Math.abs(d) * 1.32) / 2, z + d, 0.06, 2.9 - Math.abs(d) * 1.32, 0.14, TIMBER, 0, 'k'); S.box(0.31, y + 0.9, z, 0.06, 0.14, 3.0, TIMBER, 0, 'k'); S.box(0.16, y - 0.3, z, 0.36, 0.24, 4.7, TIMBER, 0);
    for (const s of [1, -1]) S.beam([0.42, y - 0.35, z + s * 2.55], [0.42, y + 2.95, z], 0.18, TIMBER);
  }
  const q = k.wall(-3125.2, -3736.4, -3125.1, -3766.8); q.board(9, 5.2, (c, w, h) => { box(c, 0, 0, w, h, '#ddd9cf'); c.globalAlpha = 0.35; for (let i = 0; i < 260; i++) box(c, Math.abs(Math.sin(i * 12.99) * 43758) % 1 * w, Math.abs(Math.sin(i * 78.2) * 9631) % 1 * h, w * 0.03, h * 0.012, i % 3 ? '#8d6a58' : '#b9b2a5'); c.globalAlpha = 1; }, 0.04, 7.4, -8.5, { px: 24, key: 'wt-oldpaint' });
}

/** 1745: the corner tower of an old hall, a steep pyramid of slate over its last bay. */
function pyramid(k: Kit) { const p = k.at(-1957.4, -3782.2, 0, 6.6), S = p.draw, w = 0xb29a7a; square(S, 0, 0, 9.2, 11.6, 4.7, 4.7, w, BR); square(S, 0, 0, 11.4, 11.75, 4.75, 4.95, STONE, CUT, 0, true); square(S, 0, 0, 11.75, 19.2, 4.8, 0.06, 0x4b4f52, M.SHINGLE); p.slopes([0, 4.8], [0, -4.8], 4.8, 11.7, 19.2, 4.8); S.cyl(0, 0, 19, 20.3, 0.06, 0.03, 5, 0x55595b); }

/** 1650: red brick factory, now a storage house: the tower at the corner of Paulina with a round parapet between stone balls, a stone door, and the white band painted along the street. */
function storage(k: Kit) {
  const red = 0x9d4f3b, t = k.wall(-1733.6, -3823.52, -1723.22, -3823.73), S = t.draw, w = 10.4; S.box(0.15, 7.4, 0, 0.3, 15.6, w, red, BR, 'b'); S.box(0.1, 15.3, 0, 0.5, 0.35, w + 0.2, STONE, CUT); parapet(t, { x: 0.3, y: 15.4, w: 6.4, h: 1.7, shape: 'curved', d: 0.5, wall: red, trim: STONE, medallion: false });
  for (const s of [1, -1]) { S.box(0, 15.95, s * 4.6, 0.8, 1.1, 0.8, red, BR, 'b'); S.box(0, 16.55, s * 4.6, 1, 0.16, 1, STONE, CUT); S.ball(0, 17.0, s * 4.6, 0.42, 0.42, 0.42, 8, STONE, CUT); }
  for (const y of [5.6, 10.1]) for (const z of [-2.6, 0, 2.6]) win(S, y, z, 1.5, 2.6, { c: STONE, t: 0.14, code: CUT, f: 0xe8e6df, n: 2 }, 0.3); portal(t, { x: 0.3, doors: 1, w: 1.7, h: 2.7, arch: 'round', trim: STONE, lamps: true, steps: 0 });
  const f = k.wall(-1772.6, -3822.8, -1734, -3823.5), F = f.draw; F.box(0.08, 8.9, 0, 0.16, 1.5, 38.2, 0xe9e8e3, CUT, 'k'); f.board(9.5, 1.0, (c, W, h) => { box(c, 0, 0, W, h, '#e9e8e3'); write(c, 'SELF STORAGE', W / 2, h / 2, W * 0.95, h * 0.86, '#2a4a8a', { font: SANS, weight: 900 }); }, 0.17, 8.9, -9, { px: 40 });
  const b = k.at(-1735.4, -3822.6, -Math.PI / 2); b.draw.box(1.3, 7.3, 0, 2.7, 2.6, 0.24, 0x2a4a8a); for (const s of [1, -1]) b.board(2.6, 2.5, (c, W, h) => { box(c, 0, 0, W, h, '#2a4a8a'); write(c, 'SELF', W / 2, h * 0.24, W * 0.7, h * 0.22, '#f4f2ea', { font: SANS, weight: 900 }); write(c, 'STORAGE', W / 2, h * 0.52, W * 0.9, h * 0.24, '#f4f2ea', { font: SANS, weight: 900 }); box(c, 0, h * 0.74, W, h * 0.26, '#b83a34'); write(c, '1650 W', W / 2, h * 0.87, W * 0.6, h * 0.16, '#f4f2ea', { font: SANS, weight: 800 }); }, 1.3, 7.3, s * 0.13, { a: s > 0 ? -Math.PI / 2 : Math.PI / 2, px: 40, key: 'wt-storage' });
}

/** The checkered crown of the factory tower at the railroad, and a pale stone line over its base. */
function tower(k: Kit) {
  const p = k.at(-1934.9, -3829.2, 0, 6.57), S = p.draw, brick = 0x7d4638; square(S, 0, 0, 23.5, 41.6, 4.1, 4.1, brick, BR); p.block([[-4.1, -4.1], [4.1, -4.1], [4.1, 4.1], [-4.1, 4.1]], 23.5, 42.4);
  for (const [y, h] of [[32.6, 0.4], [35.7, 0.4], [41.4, 0.7]]) square(S, 0, 0, y, y + h, 4.25, 4.25, STONE, CUT, 0, true); square(S, 0, 0, 42.1, 43.4, 3.7, 3.7, brick, BR, 0, true); for (const x of [-3.6, 3.6]) for (const z of [-3.6, 3.6]) S.box(x, 42.8, z, 1.1, 1.6, 1.1, brick, BR);
  for (let i = 0; i < 4; i++) { p.frame(0, 0, 0, (i * Math.PI) / 2); for (let a = 0; a < 10; a++) for (let b = 0; b < 3; b++) if ((a + b) % 2) sheet(S, 4.14, 33.1 + b * 0.82, 33.92 + b * 0.82, -4.05 + a * 0.81, -3.24 + a * 0.81, 0xe6e0d0, CUT); for (const z of [-2.4, 0, 2.4]) { win(S, 36.8, z, 1.3, 2.9, { c: STONE, t: 0.14, code: CUT, f: 0x2a2c2e, n: 2 }, 4.1); win(S, 27.6, z, 1.3, 3.2, { c: STONE, t: 0.14, code: CUT, f: 0x2a2c2e, n: 2 }, 4.1); } } p.frame();
}
/** Pointed skylights of green glass on the drugstore at Oakley. */
function skylights(k: Kit) { for (const [x, z, s] of [[-3027.5, -3762.5, 3.4], [-3021.6, -3763.6, 2.5]] as const) { const p = k.at(x, z, 0, 4.9), S = p.draw; square(S, 0, 0, 4.4, 5.9, s, s, 0xb29878, BR); square(S, 0, 0, 5.9, 6.15, s + 0.12, s + 0.12, 0x2f5a4c, 0, 0, true); square(S, 0, 0, 6.15, 6.15 + s * 0.75, s, 0.05, 0x4f8a78, M.GLASS); for (const a of [1, -1]) for (const b of [1, -1]) S.beam([a * s, 6.15, b * s], [0, 6.2 + s * 0.75, 0], 0.1, 0x2f5a4c); } }
export function irving(g: Game) {
  for (const r of [[[-2380, -3808], [-2368, -3808], [-2368, -3800], [-2380, -3800]], [[-3141, -3777], [-3124, -3777], [-3124, -3766], [-3141, -3766]], [[-1734, -3823.6], [-1722, -3823.8], [-1722, -3815], [-1734, -3815]]] as [number, number][][]) g.world.clearing(r, { cars: false, furniture: false });
  g.world.clearing([[-1963, -3787.5], [-1951, -3787.5], [-1951, -3776], [-1963, -3776]], { cars: false, trees: false, furniture: false, roofs: true });
  quarter(g, 'wt-irving1', -2380, -3800, [['wt-lincoln', -2374, -3811, 'chunk', lincoln]]);
  quarter(g, 'wt-irving2', -1262, -3826, [['wt-bays', -1262, -3826, 'chunk', bays]]);
  quarter(g, 'wt-irving4', -3132, -3766, [['wt-gables', -3132, -3766, 'chunk', gables]]);
  quarter(g, 'wt-irving5', -1935, -3805, [['wt-pyramid', -1957, -3782, 500, pyramid], ['wt-tower', -1935, -3830, 700, tower]]);
  quarter(g, 'wt-irving6', -1748, -3823, [['wt-storage', -1748, -3823, 'chunk', storage]]);
  quarter(g, 'wt-irving7', -3024, -3763, [['wt-skylights', -3024, -3763, 260, skylights]]);
}
