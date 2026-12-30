import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { quarter, write, type Kit, type Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { repave } from '../ground';
import { BARS, glass } from './bucktown-kit';
import { BLACK, BR, CUT, door, sheet } from './northcenter-homes';
import { mass } from './northcenter-parts';
import { inside } from './northcenter-shops';
import { mural } from './parts';

/** Western Avenue between the Bloomingdale Trail and the Blue Line, after two photographs along the whole block, from the trail in April 2023 and from the station in December 2026 (Wikimedia Commons), and the permits of the city.
 *  The map still had the two low houses of 1892 and 1934 between Moffat and Cortland; they were torn down in 2017 and 2020. */
const at = (l: number, s: number) => l / 2 - s;

/** 1836, corner of Moffat: four floors of cream brick. On the south side three balconies in the wall over a pane as large; on Western narrow windows in threes between plain piers. */
const CREAM: XZ[] = [[-3138.6, 544.44], [-3138.5, 559.3], [-3113.6, 559.25], [-3113.7, 544.34]];
function cream(k: Kit) {
  const wall = 0xdacfb0, brown = 0x9a8a72, top = 14.4, y0 = k.ground(-3110, 552);
  mass(k, CREAM, y0, top, wall, (S, l, i, p) => {
    S.box(0.03, top - 0.05, 0, 0.12, 0.18, l + 0.1, 0x4a4640, 0);
    if (i === 1) {
      // From the street: a blank pier, the balconies, and farther back plain strips of darker brick with windows.
      const z = -l / 2 + 6.1; for (const y of [4.7, 7.85, 11.0]) deep(S, p, z, 5.0, y, 2.55, wall, brown); glass(S, z, 5.0, 0.35, 3.6, 4); door(S, 0.1, z - 1.9, 0.95, 0x24272b, { c: 0, g: 'full', over: 0.7 }, 0.06);
      for (const s of [5, 11.6]) { sheet(S, 0.03, 4.3, 13.6, at(l, s) - 2.1, at(l, s) + 2.1, brown, BR); for (const y of [4.9, 8.05, 11.2]) glass(S, at(l, s), 1.7, y, 1.9, 2, { x: 0.03 }); } sheet(S, 0.03, 0.1, 3.2, at(l, 6.6), at(l, 2.6), 0x55524c);
    } else if (i === 2) {
      for (const s of [3.4, 7.6, 11.8]) { for (const y of [4.75, 7.9, 11.05]) { S.box(0.02, y + 1.1, at(l, s), 0.05, 2.5, 3.1, brown, BR, 'k'); for (const e of [1.05, 0, -1.05]) glass(S, at(l, s) + e, 0.62, y, 2.15, 1, { x: 0.03, seed: s }); } glass(S, at(l, s), 3.3, 0.4, 3.3, 3); inside(p, s < 5 ? 'blinds' : 'shelves', 0.1, 0.5, 3.0, at(l, s) - 1.5, at(l, s) + 1.5, Math.round(s)); } S.box(0.06, 4.15, 0, 0.12, 0.3, l, 0xe6deca, CUT, 'k');
    } else for (const y of [4.9, 8.05, 11.2]) for (let z = -l / 2 + 3; z < l / 2 - 2; z += 4.4) glass(S, z, 1.5, y, 1.7, 2);
  }, { low: 0.8, roof: 0xd5d3cc }); const q = k.at(-3128, 551, 0, y0); q.box(0, top + 0.6, 0, 5, 2.8, 4, 0x8a7e6c, BR, 'b');
}
/** A balcony cut into the wall: dark back with a glass door, a side wall in the light, a floor edge and a black rail. */
function deep(S: Shape, p: Place, z: number, w: number, y: number, h: number, wall: number, back: number) { sheet(S, 0.03, y, y + h, z - w / 2, z + w / 2, back, BR); sheet(S, 0.04, y + h - 0.7, y + h, z - w / 2, z + w / 2, 0x4c4336); S.box(0.05, y + h / 2, z + w / 2 - 0.2, 0.06, h, 0.4, wall, BR, 'k'); sheet(S, 0.05, y + 0.1, y + 2.1, z - 1.6, z + 0.6, 0x39444b, M.GLASS); S.box(0.08, y - 0.08, z, 0.16, 0.2, w, 0x6a6458, 0, 'k'); p.thin.quad([0.12, y, z + w / 2], [0.12, y, z - w / 2], [0.12, y + 1.05, z - w / 2], [0.12, y + 1.05, z + w / 2], BLACK, BARS); S.box(0.12, y + 1.08, z, 0.06, 0.06, w, BLACK, 0, 'k'); }

/** 1842: four floors of dark brick behind a grid of thick frames, three tall storeys of narrow panes over a black shop front; on the north side one large window in a frame of lighter brick. */
const DARKER: XZ[] = [[-3138.75, 522.2], [-3138.6, 544.4], [-3113.7, 544.3], [-3113.9, 522.0]];
function lofts(k: Kit) {
  const wall = 0x45484d, frame = 0x64686d, pale = 0x9b9d9c, top = 15.3, y0 = k.ground(-3110, 533);
  mass(k, DARKER, y0, top, wall, (S, l, i, p) => {
    if (i === 2) {
      sheet(S, 0.02, 0.05, top - 0.6, -l / 2 + 0.2, l / 2 - 0.2, 0x24272b); S.box(0.22, top - 0.35, 0, 0.44, 0.75, l, frame, BR); for (const y of [4.2, 7.85, 11.5]) { S.box(0.22, y, 0, 0.44, 0.42, l, y < 5 ? frame : pale, y < 5 ? BR : CUT); }
      const n = 11, u = (l - 0.5) / n; for (let j = 0; j <= n; j++) S.box(0.2, 9.4, -l / 2 + 0.25 + j * u, 0.4, 10.9, j % n ? 0.3 : 0.5, frame, BR, 'tb'); for (const y of [4.45, 8.1, 11.75]) for (let j = 0; j < n; j++) glass(S, -l / 2 + 0.25 + (j + 0.5) * u, u - 0.42, y, 3.0, 1, { x: 0.02, foot: 0.85, seed: j });
      for (let j = 0; j < 4; j++) { const z = at(l, 3.1 + j * 5.35); glass(S, z, 4.5, 0.35, 3.4, 4, { x: 0.03 }); inside(p, (['clothes', 'cafe', 'shelves', 'blinds'] as const)[j], 0.14, 0.5, 3.2, z - 2.1, z + 2.1, j); } for (const s of [0.4, 5.75, 11.1, 16.5, l - 0.4]) S.box(0.2, 2.0, at(l, s), 0.4, 4.4, 0.6, frame, BR, 'tb');
    } else if (i === 3) {
      S.box(0.06, top / 2 + 1.5, l / 2 - 3.1, 0.12, top - 3.4, 6.2, 0x6a7078, BR, 'k'); sheet(S, 0.13, 4.6, top - 0.9, l / 2 - 5.4, l / 2 - 0.9, 0x33363b); for (const y of [4.9, 8.4, 11.6]) glass(S, l / 2 - 3.15, 3.5, y, 2.5, 2, { x: 0.13 });
      for (const y of [8.4, 11.6]) for (const s of [10, 14.6, 19.2]) glass(S, at(l, s), 1.5, y, 1.7, 2);
    } else for (const y of [4.9, 8.4, 11.6]) for (let z = -l / 2 + 3; z < l / 2 - 2; z += 4.4) if (i === 0) glass(S, z, 1.5, y, 1.7, 2);
  }, { low: 0.9, roof: 0xcfcdc6 }); const q = k.at(-3129, 533, 0, y0); q.box(0, top + 0.7, 2, 8, 3, 7, 0x3a3c40, 0, 'b'); q.box(-1, top + 1.5, 4, 3, 4.6, 3, 0x33363a, 0, 'b');
}
/** 1848: a narrow house of 2005 with a pointed gable of red brick and pale bands; over the roof of its low neighbor a painted wall, the pattern is ours. */
function gable(k: Kit) {
  const p = k.wall(-3116.0, 518, -3116.7, 511, 6.34), S = p.draw, red = 0x8a4a3e, w = 3.3, z = -1.2; S.box(0.35, 5.2, z, 0.7, 12.0, w, red, BR, 'b'); S.quad([0.7, 11.2, z + w / 2], [0.7, 11.2, z - w / 2], [0.7, 14.1, z], [0.7, 14.1, z], red, BR); for (const s of [1, -1]) { S.quad([-0.3, 11.2, z + (s * w) / 2], [0.7, 11.2, z + (s * w) / 2], [0.7, 14.1, z], [-0.3, 14.1, z], 0xcfc6b4, CUT, true); S.beam([0.74, 11.15, z + s * (w / 2 + 0.08)], [0.74, 14.2, z], 0.2, 0xd6cdba, CUT); }
  for (const y of [3.9, 7.0, 7.5, 10.1, 10.6]) S.box(0.73, y, z, 0.1, 0.2, w + 0.04, 0xd6cdba, CUT, 'k'); for (const y of [4.6, 8.0]) glass(S, z, 1.6, y, 1.8, 2, { x: 0.7, f: 0xe8e4da }); const q = k.wall(-3116.7, 511.0, -3136.1, 511.5, 6.34); mural(q, { x: 0.05, y: 6.6, z: 2.5, w: 11, h: 4.2, seed: 11 });
}

/** The long house beside the trail: fins of cream brick from the ground to the roof, and between them panels of pale and dark metal, windows and open balconies that step up and down from bay to bay. */
const TRAIL: XZ[] = [[-3136.3, 623.4], [-3135.6, 660.5], [-3112.6, 660.2], [-3113.2, 623.0]];
function steps(k: Kit) {
  const brick = 0xd2c8ae, pale = 0x99a4ae, dark = 0x3a4048, y0 = k.ground(-3108, 642), high = 15.6, low = 12.2, X = 1.65;
  mass(k, TRAIL, y0, high, brick, (S, l, i, p) => {
    if (i === 3) { sheet(S, 0.03, -0.3, high - 0.1, -l / 2 + 0.1, l / 2 - 3.2, 0x44474d, BR); return; } // the wall toward Moffat is dark and blank behind the first bay
    if (i !== 2) { for (const y of [4.9, 8.1, 11.3]) for (let z = -l / 2 + 3; z < l / 2 - 2; z += 4.4) glass(S, z, i === 1 ? 2.4 : 1.5, y, 1.8, i === 1 ? 3 : 2); return; }
    const n = 8, u = l / n, T = p.thin; for (let j = 0; j <= n; j++) { const up = j === 0 || j === n ? low : high; S.box(X / 2 + 0.15, up / 2 - 0.3, l / 2 - j * u, X + 0.3, up + 0.6, 0.46, brick, BR, 'b'); S.box(X / 2 + 0.15, up + 0.05, l / 2 - j * u, X + 0.36, 0.1, 0.52, 0x3f4144, 0); } p.block([[0, l / 2], [0, -l / 2], [X, -l / 2], [X, l / 2]], -0.4, low);
    for (let j = 0; j < n; j++) {
      const z = l / 2 - (j + 0.5) * u, w = u - 0.46, tall = j % 2 === 1, H = tall ? high : low, slab = (a: number, b: number, c: number, x = X) => S.box(x - 0.06, (a + b) / 2, z, 0.12, b - a, w, c, 0, 'k'); S.quad([X, H, z + w / 2], [X, H, z - w / 2], [0, H, z - w / 2], [0, H, z + w / 2], 0x8d8f90, CUT);
      const open = (y: number) => { sheet(S, 0.05, y, y + 2.9, z - w / 2, z + w / 2, 0x4a4238); sheet(S, 0.08, y + 0.1, y + 2.3, z - 1.5, z + 0.9, 0x39444b, M.GLASS); S.quad([0.05, y, z + w / 2], [X, y, z + w / 2], [X, y, z - w / 2], [0.05, y, z - w / 2], 0x9a978e, CUT); T.quad([X, y, z + w / 2], [X, y, z - w / 2], [X, y + 1, z - w / 2], [X, y + 1, z + w / 2], BLACK, BARS); S.box(X, y + 1.02, z, 0.06, 0.06, w, BLACK, 0, 'k'); };
      const pane = (y: number, h: number) => glass(S, z, w - 0.1, y, h, 3, { x: X - 0.1 });
      if (tall) { slab(13.0, high, pale); pane(10.9, 2.1); slab(9.0, 10.9, dark); open(6.6); slab(5.0, 6.6, pale); pane(3.0, 2.0); } else { slab(10.2, low, pale); pane(8.0, 2.2); slab(6.2, 8.0, dark); open(3.7); T.quad([X - 0.1, low, z + w / 2], [X - 0.1, low, z - w / 2], [X - 0.1, low + 1, z - w / 2], [X - 0.1, low + 1, z + w / 2], BLACK, BARS); glass(S, z, w - 1.2, low + 0.3, 2.2, 3); }
      const y = tall ? 3.0 : 3.7; glass(S, z, w - 0.1, 0.2, y - 0.5, 4, { x: X - 0.1 }); if (j % 3 !== 1) inside(p, 'blinds', X + 0.02, 0.4, y - 0.6, z - w / 2 + 0.2, z + w / 2 - 0.2, j); else door(S, 0.1, z, 1.5, 0x1f2225, { c: 0, g: 'full', side: 0.3 }, X);
    }
    p.board(6.4, 0.95, (c, W, h) => { c.fillStyle = '#e9e4da'; c.fillRect(0, 0, W, h); write(c, 'CHILD CARE', W / 2, h / 2, W * 0.86, h * 0.62, '#4a4640', { weight: 700 }); }, X + 0.2, 3.3, l / 2 - u * 1.0, { px: 48 });
  }, { low: 0.7, roof: 0xd9d7d0 }); const q = k.at(-3125, 642, 0, y0); for (const z of [-11, 0, 11]) q.box(-3, high + 0.6, z, 4, 2.4, 4, 0x8a8d90, 0, 'b');
}

/** 1744, south of the trail: six floors and sixty-five metres of pale metal bays, windows in threes, orange panels beside the lower ones, and between the bays dark recesses with white balconies; the north end in tan and blue. */
function trailhead(k: Kit) {
  const q = k.wall(-3110.82, 746.44, -3111.9, 681.2, 6.57), S = q.draw, T = q.thin, l = 65.2, n = 7, u = l / n, F = [4.9, 7.95, 11.0, 14.05, 17.1], pale = 0xc3cad0;
  for (let j = 0; j < n; j++) {
    const z = l / 2 - (j + 0.5) * u, b = z + 1.9, r = z - 2.75, top = j % 2 ? 20.9 : 20.2; S.box(0.4, (4.3 + top) / 2, b, 0.8, top - 4.3, 5.4, pale, 0, 'b'); S.box(0.4, top + 0.05, b, 0.86, 0.1, 5.46, 0x7d858b, 0); sheet(S, 0.05, 4.3, 19.9, r - 1.95, r + 1.95, 0x363b41);
    for (const [e, y] of F.entries()) { glass(S, b - 0.4, 2.9, y + 0.55, 1.75, 3, { x: 0.8, seed: j + e }); if (e < 2) S.box(0.83, y + 1.42, b + 1.75, 0.06, 1.85, 1.1, 0xb9743f, 0, 'k'); sheet(S, 0.08, y, y + 2.2, r - 1.5, r + 1.5, 0x46555c, M.GLASS); S.box(0.62, y - 0.14, r, 1.24, 0.26, 3.9, 0xe6e8e8, 0); T.quad([1.2, y, r + 1.9], [1.2, y, r - 1.9], [1.2, y + 1.02, r - 1.9], [1.2, y + 1.02, r + 1.9], BLACK, BARS); S.box(1.2, y + 1.04, r, 0.06, 0.06, 3.9, BLACK, 0, 'k'); }
    glass(S, z, u - 0.9, 0.3, 3.3, 5, { x: 0.02, seed: j }); inside(q, (['cafe', 'shelves', 'blinds', 'clothes'] as const)[j % 4], 0.12, 0.45, 3.2, z - u / 2 + 0.7, z + u / 2 - 0.7, j); S.box(0.3, 4.0, z, 0.6, 0.45, u, 0x3c4147, 0, 'k');
  }
  const W = k.wall(-3115.57, 679.2, -3161.2, 679.98, 6.57), D = W.draw; for (const [a, b, c] of [[22.8, 13.5, 0xa38e7b], [13.5, 7.5, 0x3a5284], [7.5, -3.5, 0xa38e7b], [-3.5, -9.5, 0x3a5284], [-9.5, -22.8, 0xa38e7b]] as const) D.box(0.05, 12.2, (a + b) / 2, 0.1, 16, a - b, c, 0, 'k');
  for (const y of [5.4, 8.45, 11.5, 14.55, 17.6]) for (let z = -20; z < 21; z += 5.1) glass(D, z, 2.0, y, 1.6, 2, { x: 0.1, seed: z });
}

/** 1845, the corner of Winnebago: balconies in the cut corner between two stone piers, a stone with the name and the year over them, more piers along both streets. */
function station(k: Kit) {
  const stone = 0xb5a58c, p = k.at(-3083.2, 498.4, Math.PI * 0.86, 6.63), S = p.draw, T = p.thin;
  for (const z of [2.35, -2.35]) { S.box(0.55, 7.6, z, 1.1, 16.4, 0.95, stone, CUT, 'b'); S.box(0.55, 15.9, z, 1.2, 0.2, 1.05, 0xc6b89f, CUT); p.post(0.55, z, 0.5, -0.5, 15); } S.box(0.35, 15.1, 0, 0.6, 3.2, 3.9, 0x9d8d76, CUT); S.box(0.35, 16.75, 0, 0.75, 0.2, 4.1, 0xc6b89f, CUT);
  p.board(3.3, 1.25, (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'BUCKTOWN STATION', w / 2, h * 0.32, w * 0.96, h * 0.4, '#3a342c', { weight: 700 }); write(c, '2008', w / 2, h * 0.78, w * 0.4, h * 0.34, '#3a342c', { weight: 700 }); }, 0.67, 14.9, 0, { px: 64, cut: true });
  for (const y of [4.6, 7.85, 11.1]) { sheet(S, 0.12, y, y + 2.4, -1.85, 1.85, 0x5a5046); glass(S, 0, 3.2, y + 0.05, 2.25, 3, { x: 0.12, f: 0xdedad0 }); S.box(0.75, y - 0.14, 0, 1.5, 0.28, 3.8, 0xc9c2b4, CUT); T.quad([1.45, y, 1.9], [1.45, y, -1.9], [1.45, y + 1.05, -1.9], [1.45, y + 1.05, 1.9], 0xdadfe2, BARS); S.box(1.45, y + 1.08, 0, 0.07, 0.07, 3.8, 0xdadfe2, 0); }
  S.quad([0.1, 3.9, 1.9], [1.7, 3.55, 1.9], [1.7, 3.55, -1.9], [0.1, 3.9, -1.9], 0xb8bcbe, M.METAL, true); glass(S, 0, 3.4, 0.15, 3.0, 3, { x: 0.1, f: 0xe4e4e0 });
  const west = k.wall(-3083.75, 509, -3083.1, 529, 6.63), D = west.draw; for (const z of [9.4, 5.2, -4.6, -9.4]) { D.box(0.14, 9.3, z, 0.28, 12.4, 0.9, stone, CUT, 'b'); D.box(0.1, 15.3, z, 0.5, 0.5, 1.2, stone, CUT); }
}
export function avenue(g: Game) {
  const ring = (r: XZ[], o: Parameters<Game['world']['clearing']>[1]) => g.world.clearing(r, o);
  for (const [x, z] of [[-3126.1, 550.6], [-3126.2, 533.3], [-3123.6, 641.8]]) g.world.cut(x, z);
  ring([[-3139, 521.8], [-3113, 521.8], [-3113, 560], [-3139, 560]], { doors: true, cars: false }); ring([[-3137, 622.6], [-3110, 622.6], [-3110, 661], [-3137, 661]], { doors: true, cars: false }); ring([[-3089, 493], [-3081.5, 493], [-3081.5, 502], [-3089, 502]], { cars: false, doors: true });
  const walk = { [C.LAWN]: C.SIDEWALK, [C.GRASS]: C.SIDEWALK, [C.MEADOW]: C.SIDEWALK }; repave(g, [[-3114, 521.5], [-3110.5, 521.5], [-3110.5, 561], [-3114, 561]], walk); repave(g, [[-3111.6, 622.5], [-3108.5, 622.5], [-3108.5, 661], [-3111.6, 661]], walk);
  quarter(g, 'wt-1800', -3110, 565, [['wt-1836', -3126, 552, 'chunk', cream], ['wt-1842', -3126, 533, 'chunk', lofts], ['wt-1848', -3117, 514, 'chunk', gable], ['wt-steps', -3115, 642, 'chunk', steps], ['wt-1845', -3083, 505, 'chunk', station]]); quarter(g, 'wt-1700', -3115, 713, [['wt-1744', -3115, 713, 'chunk', trailhead]]);
}
