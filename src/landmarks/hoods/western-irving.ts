import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { box, quarter, SANS, write, type Kit, type Place } from '../exteriors/kit';
import { pitched, square, stage, type XZ } from '../exteriors/roofs';
import { BR, CUT, door, sheet, win } from './northcenter-homes';
import { arched, ledge, mass, sashes } from './northcenter-parts';
import { cornerTurret, flagpole, parapet, portal } from './parts';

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

/** 1745: the printing house of a maker of postcards, after a photograph from under the railroad bridge (Wikimedia Commons): two wings of tan brick with arched windows in threes and a green edge, and at the corner a red pavilion
 *  under a tall pyramid of slate, with raised bays, small pinnacles and dormers. Drawn whole on the outline of the map. */
const PRINT: XZ[] = [[-1962.8, -3786.6], [-1962.0, -3748.4], [-1927.8, -3749.1], [-1928.9, -3787.4]];
function printing(k: Kit) {
  const tan = 0xa98a66, red = 0x9a4b38, green = 0x86a898, dark = 0x3a464c, lime = 0xcfc5b0, y0 = 6.7, top = 10.8, W = 10.8;
  mass(k, PRINT, y0, top, tan, (S, l, i, p) => {
    // The pavilion takes the first eleven metres of the west side and the last eleven of the north side.
    const wing = i === 0 ? [-l / 2, l / 2 - W] : i === 3 ? [-l / 2 + W, l / 2] : [-l / 2, l / 2], [a, b] = wing, n = Math.round((b - a) / 5.4), u = (b - a) / n; S.box(0.1, top - 0.1, (a + b) / 2, 0.24, 0.3, b - a, green, 0); S.box(0.04, 7.35, (a + b) / 2, 0.1, 0.16, b - a, lime, CUT, 'k'); S.box(0.06, 6.95, (a + b) / 2, 0.14, 0.3, b - a, 0x9a7b59, BR, 'k');
    for (let j = 0; j < n; j++) { const z = a + (j + 0.5) * u; S.box(0.07, 5, a + j * u + 0.05, 0.14, 11, 0.5, tan, BR, 'k'); for (const e of [-1.5, 0, 1.5]) { sashes(S, 0.7, z + e, 0.95, 1.35, 1, dark, j + e); sashes(S, 3.6, z + e, 1.1, 2.7, 1, dark, j * 2 + e); ledge(S, 3.5, z + e, 1.3, 0.16, 0.12, lime); arched(S, 0, 7.75, z + e, 1.05, 2.1, 0.14, 0x957654, 0x3a4a52, true); } }
    if (i === 3) { const z = a + 1.6; S.box(0.12, 1.6, z, 0.24, 4.0, 2.4, red, BR, 'k'); S.box(0.16, 3.55, z, 0.4, 0.22, 2.8, lime, CUT); door(S, 0.1, z, 1.3, 0x2c3236, { c: 0, g: 'half', over: 0.7 }, 0.24); }
    void p;
  }, { low: 0.5, roof: 0xb7b3a9 });
  const p = k.at(-1962.95 + W / 2, -3786.75 + W / 2, 0.02, y0), S = p.draw, h = W / 2; square(S, 0, 0, -0.9, 11.6, h, h, red, BR); p.block([[-h, -h], [h, -h], [h, h], [-h, h]], -0.9, 11.6);
  square(S, 0, 0, 11.7, 22.4, h - 0.1, 0.12, 0x47505a, M.SHINGLE); p.slopes([0, h], [0, -h], h, 11.7, 22.4, h); square(S, 0, 0, 21.3, 22.75, 0.75, 0.04, 0x7a8288, M.METAL);
  // Two faces look at the crossing: west and north. `s` runs from the corner.
  for (const [ang, dir] of [[Math.PI, -1], [Math.PI / 2, 1]] as const) {
    p.frame(0, 0, 0, ang); const X = h, at = (s: number) => dir * (h - s); S.box(X + 0.12, 6.3, at(3.2), 0.24, 14.2, 6.0, red, BR, 'b'); for (const y of [2.55]) S.box(X + 0.16, y, 0, 0.36, 0.3, W + 0.2, lime, CUT, 'k'); S.box(X + 0.05, 13.45, at(3.2), 0.5, 0.2, 6.2, lime, CUT);
    for (const [s, w, x] of [[3.2, 2.7, X + 0.24], [8.4, 2.3, X]] as const) { arched(S, x, 3.65, at(s), w, 3.55, 0.34, 0x7d3a2c, 0x3a4a52); for (const e of [-0.62, 0.62]) S.box(x + 0.09, 4.6, at(s) + e, 0.05, 1.9, 0.1, 0xb9b3a2, 0, 'k'); S.box(x + 0.09, 5.75, at(s), 0.05, 0.12, w, 0xb9b3a2, 0, 'k'); ledge(S, 3.45, at(s), w + 0.6, 0.24, 0.2, lime, x); for (const e of [-0.75, 0.75]) sashes(S, 0.6, at(s) + e, 0.95, 1.55, 1, dark, s + e, x + 0.03); for (const e of [-1.05, 0, 1.05]) arched(S, x, 8.35, at(s) + e, 0.8, 1.9, 0.14, 0x7d3a2c, 0x3a4a52, false); ledge(S, 8.25, at(s), 3.5, 0.18, 0.16, lime, x); }
    for (let j = 0; j < 9; j++) S.box(X + 0.3, 11.75, at(0.7 + j * 0.625), 0.14, 1.2, 0.22, 0x7d3a2c, BR, 'k'); for (let j = 0; j < 8; j++) S.box(X + 0.1, 10.85, at(6.5 + j * 0.55), 0.22, 0.5, 0.24, 0x7d3a2c, BR, 'k'); S.box(X + 0.12, 11.5, at(8.45), 0.4, 0.36, 4.6, green, 0);
    for (const s of [0.35, 6.1]) { S.box(X - 0.05, 13.9, at(s), 0.75, 0.8, 0.75, red, BR); S.box(X - 0.05, 14.4, at(s), 0.9, 0.22, 0.9, green, 0); S.cyl(X - 0.05, at(s), 14.5, 16.1, 0.62, 0.02, 4, 0x8a8790, 0); } S.cyl(X, at(W - 0.1), 11.4, 13.4, 0.34, 0.02, 6, 0x8a8790, 0);
    for (const e of [-1.35, 1.35]) { const r = 2.55; S.quad([r + 0.55, 17.0, e + 0.75], [r + 0.55, 17.0, e - 0.75], [r + 0.25, 18.7, e], [r + 0.25, 18.7, e], 0x6d7078, M.LOUVER); for (const f of [1, -1]) S.quad([r + 0.6, 16.95, e + f * 0.85], [r + 0.3, 18.85, e], [r - 0.75, 18.85, e], [r + 0.2, 16.95, e + f * 0.85], 0x47505a, M.SHINGLE, true); }
  } p.frame();
}
/** 1733: the later lofts beside it. The wall that looks over the roof of the printing house is painted burgundy. */
function lofts(k: Kit) { const p = k.wall(-1928.9, -3787.4, -1927.8, -3749.1, 6.7), S = p.draw, l = 38.3; S.box(0.05, 15.75, 0, 0.1, 10.1, l, 0x8c3b3a, BR, 'kt'); for (const [i, s] of [9, 11.6, 15.4, 17.8, 22.4].entries()) sashes(S, 14.6, l / 2 - s, 1.25, 2.4, 1, 0xd9dcdc, i, 0.12); }

/** 1650: a factory that made lava lamps for forty years, now a storage house, after a photograph (Wikimedia Commons): at the corner of Paulina a bay with a round parapet between stone balls on either street, a stone door at the head of
 *  some steps, narrow windows in threes; a white band painted along the street. */
function storage(k: Kit) {
  const red = 0x99503d, dark = 0x3f4a4e, w = 7.4;
  for (const [a, b, c, d, door1] of [[-1730.6, -3823.58, -1723.22, -3823.73, true], [-1723.22, -3823.73, -1723.36, -3831.1, false]] as const) {
    const t = k.wall(a, b, c, d, 6.75), S = t.draw; S.box(0.15, 7.2, 0, 0.3, 15.4, w, red, BR, 'b'); parapet(t, { x: 0.3, y: 14.8, w: 5.0, h: 1.5, shape: 'curved', d: 0.5, wall: red, trim: STONE, medallion: false }); S.box(0.1, 14.85, 0, 0.5, 0.25, w + 0.1, STONE, CUT);
    for (const s of [1, -1]) { S.box(0, 15.5, s * 3.1, 0.8, 1.2, 0.8, red, BR, 'b'); S.box(0, 16.15, s * 3.1, 1, 0.16, 1, STONE, CUT); S.ball(0, 16.55, s * 3.1, 0.4, 0.4, 0.4, 8, STONE, CUT); arched(S, 0.3, 12.6, s * 2.9, 0.6, 1.6, 0.16, STONE, 0x8d6a58); }
    for (const y of [5.6, 9.9]) { S.box(0.34, y + 1.4, 0, 0.1, 3.3, 3.2, STONE, CUT, 'k'); for (const e of [-1, 0, 1]) sashes(S, y, e * 0.98, 0.74, 2.7, 1, dark, y + e, 0.41); } if (door1) { portal(t, { x: 0.3, doors: 1, w: 1.5, h: 2.6, arch: 'round', trim: STONE, lamps: true, steps: 0.6 }); }
  }
  const f = k.wall(-1772.6, -3822.8, -1730.6, -3823.58), F = f.draw; F.box(0.08, 8.9, 0, 0.16, 1.3, 41.9, 0xdde0e4, CUT, 'k'); f.board(9.5, 0.95, (c, W, h) => { box(c, 0, 0, W, h, '#dde0e4'); write(c, 'SELF STORAGE', W / 2, h / 2, W * 0.95, h * 0.86, '#2a4a8a', { font: SANS, weight: 900 }); }, 0.17, 8.9, -9, { px: 40 });
  const b = k.at(-1732.4, -3822.6, -Math.PI / 2); b.draw.box(1.3, 7.3, 0, 2.7, 2.6, 0.24, 0x2a4a8a); for (const s of [1, -1]) b.board(2.6, 2.5, (c, W, h) => { box(c, 0, 0, W, h, '#2a4a8a'); write(c, 'SELF', W / 2, h * 0.24, W * 0.7, h * 0.22, '#f4f2ea', { font: SANS, weight: 900 }); write(c, 'STORAGE', W / 2, h * 0.52, W * 0.9, h * 0.24, '#f4f2ea', { font: SANS, weight: 900 }); box(c, 0, h * 0.74, W, h * 0.26, '#b83a34'); write(c, '1650 W', W / 2, h * 0.87, W * 0.6, h * 0.16, '#f4f2ea', { font: SANS, weight: 800 }); }, 1.3, 7.3, s * 0.13, { a: s > 0 ? -Math.PI / 2 : Math.PI / 2, px: 40, key: 'wt-storage' });
}
/** Rizal Center, 1332, after a photograph (Wikimedia Commons): a blank hall of yellow brick on a base of dark marble, the name in black letters, five small blue panes in a row upright; beside it the entrance under a green roof. */
function rizal(k: Kit) {
  const p = k.wall(-1133.04, -3827.73, -1117.5, -3828.01), S = p.draw, l = 15.5, brick = 0xc9a765; S.box(0.06, 4.7, 0, 0.12, 9.7, l, brick, BR, 'k'); S.box(0.1, 0.55, 0, 0.2, 1.5, l + 0.1, 0x3d3b3b, M.GLOSS, 'k'); S.box(0.05, 9.55, 0, 0.3, 0.14, l + 0.1, 0x6d6250, 0);
  for (let i = 0; i < 5; i++) { S.box(0.13, 2.2 + i * 1.45, l / 2 - 0.9, 0.06, 0.66, 0.6, 0x2a3040, 0, 'k'); sheet(S, 0.17, 1.95 + i * 1.45, 2.45 + i * 1.45, l / 2 - 1.12, l / 2 - 0.68, 0x3f5c9a, M.GLASS); }
  p.board(5.6, 0.8, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'RIZAL CENTER', w / 2, h / 2, w * 0.98, h * 0.9, '#23211f', { font: SANS, weight: 700 }); }, 0.14, 4.4, 1.2, { px: 56, cut: true });
  const q = k.wall(-1117.66, -3837.03, -1110.48, -3837.15), Q2 = q.draw; Q2.box(0.05, 3.9, 0, 0.1, 7.9, 7.1, brick, BR, 'k'); Q2.box(0.9, 3.05, 0, 1.8, 0.3, 6.9, 0x2f7a6a, 0); Q2.box(0.13, 1.5, 0.6, 0.06, 2.6, 3.6, 0x22262a, 0, 'k'); for (const e of [-0.8, 0.8]) sheet(Q2, 0.17, 0.2, 2.6, 0.6 + e - 0.7, 0.6 + e + 0.7, 0x46555c, M.WINDOW);
  q.board(5.6, 1.15, (c, w, h) => { box(c, 0, 0, w, h, '#f4f3ee'); write(c, 'RIZAL COMMUNITY CENTER', w / 2, h * 0.36, w * 0.94, h * 0.36, '#23211f', { font: SANS, weight: 700 }); write(c, 'FILIPINO AMERICAN COUNCIL', w / 2, h * 0.74, w * 0.72, h * 0.24, '#3a7f9a', { font: SANS, weight: 700 }); }, 0.12, 5.0, 0, { px: 64 }); flagpole(k.at(-1113, -3831.5), { h: 9.5, flag: 'us' });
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
  g.world.cut(-1945.4, -3767.9); g.world.clearing([[-1964, -3788], [-1927.9, -3788.6], [-1926.8, -3748], [-1963, -3747]], { cars: false, doors: true, roofs: true }); g.world.clearing([[-1972, -3796], [-1952, -3796], [-1952, -3787], [-1972, -3787]], { cars: false, furniture: false }); // one sees the tower from under the bridge
  quarter(g, 'wt-irving1', -2380, -3800, [['wt-lincoln', -2374, -3811, 'chunk', lincoln]]);
  quarter(g, 'wt-irving2', -1262, -3826, [['wt-bays', -1262, -3826, 'chunk', bays]]);
  quarter(g, 'wt-irving4', -3132, -3766, [['wt-gables', -3132, -3766, 'chunk', gables]]);
  quarter(g, 'wt-irving5', -1935, -3805, [['wt-printing', -1945, -3768, 'chunk', printing, lofts], ['wt-tower', -1935, -3830, 700, tower]]);
  quarter(g, 'wt-irving6', -1748, -3823, [['wt-storage', -1748, -3823, 'chunk', storage]]);
  quarter(g, 'wt-irving9', -1123, -3830, [['wt-rizal', -1123, -3830, 'chunk', rizal]]);
  quarter(g, 'wt-irving7', -3024, -3763, [['wt-skylights', -3024, -3763, 260, skylights]]);
}
