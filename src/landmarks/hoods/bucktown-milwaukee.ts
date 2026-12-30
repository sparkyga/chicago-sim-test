import type { Game } from '../../game/game';
import { M } from '../../game/art';
import { stage } from '../exteriors/roofs';
import type { Kit } from '../exteriors/kit';
import { bare, DARK, glass, loggia, onto, sheet, win, type Wall } from './bucktown-kit';
import * as P from './parts';

/** Milwaukee Avenue between the trail and Western: a corner tower, a white front with its bay, a frame of steel. After the county's photographs of 2008 and one of the finished shell of 2020. */
const W1827: Wall = [-2807.4, 596.2, -2800.2, 602.5];
function n1827(k: Kit) {
  const p = k.wall(...W1827), S = p.draw, l = 9.57, G = 0x55575a; for (const y of [4.3, 7.7, 11.1]) { loggia(S, p.thin, -1.5, 5.6, y, 2.9, { clear: true, edge: G, rail: DARK, n: 4 }); glass(S, 3, 2.7, y + 0.1, 2.7, 2, { foot: 0.8 }); S.box(0.45, y - 0.28, -1.5, 0.9, 0.42, 6.1, G); }
  for (const z of [l / 2 - 0.15, 1.5, -l / 2 + 0.15]) S.box(0.5, 7.4, z, 1, 14.8, 0.3, z === 1.5 ? G : 0x3c3e41, 0, 'b'); S.box(0.5, 14.75, 0, 1.1, 0.35, l, 0x3c3e41); glass(S, -1.5, 5.4, 0.35, 3.2, 4); S.box(0.05, 1.3, 3.1, 0.1, 2.6, 1.05, 0x2a2d30, 0, 'k');
}
/** 1829: a slanted bay of white metal on the right, a small brown cap over it. */
function n1829(k: Kit) {
  const h = onto(k, [-2813.1, 592, -2808.1, 596.2], 25, 1), S = h.S, W = 0xe6e3da; h.bay(-1.35, 2.9, 0.85, 0.8, 4.1, 11.9, W, 0, (D, l, i) => { for (const y of [4.95, 8.6]) { win(D, y, 0, i === 1 ? 0.95 : l * 0.55, 1.9, { c: 0, f: 0x7d8488, sill: false }); D.box(0.04, y - 0.55, 0, 0.08, 0.5, l * 0.8, 0xd3d0c6, 0, 'k'); } D.box(0.08, 7.75, 0, 0.16, 0.25, l, 0xf0eee6, 0, 'k'); D.box(0.12, 11.6, 0, 0.24, 0.5, l + 0.1, 0xf0eee6, 0, 'k'); }, {});
  stage(S, -0.4, -1.35, 12.3, 14.4, 1.5, 0.08, 4, 0x6b4d38, M.SHINGLE, { turn: Math.PI / 4, cap: true }); S.box(-0.4, 12.15, -1.35, 2.3, 0.3, 2.3, 0xe6e3da); S.box(0.08, 1.8, 0, 0.12, 3.6, 6.3, 0x24262a, 0, 'kb'); glass(S, 1, 3.4, 0.6, 2.4, 3, { x: 0.12 }); S.box(0.17, 1.3, -2.1, 0.08, 2.5, 1, 0x17181a, 0, 'k');
}
/** 1850: the tower on the point of the corner and a bay beside it, both of dark blue metal. */
function n1850(k: Kit) {
  const BL = 0x31435a, y = k.ground(-2895, 540), t = k.at(-2898.2, 544.8, 1.45, y); P.cornerTurret(t, { r: 1.5, y0: 4.2, y1: 9.3, floors: 1, top: 'cone', rise: 0.9, roof: 0x2a3646, wall: BL, code: 0, trim: 0x3e5470 });
  const h = onto(k, [-2889.4, 552.2, -2897.1, 545.5], 20, 3), S = h.S; h.bay(2.9, 2.5, 0.8, 0.7, 4, 8.2, BL, 0, (D, l, i) => win(D, 5, 0, i === 1 ? 0.9 : l * 0.5, 2, { c: 0, f: 0x1f2a38, sill: false }), { edge: 0x3e5470 }); sheet(S, 0.05, 0, 3.7, -5, 5, 0x1f2124); S.box(0.14, 3.75, 0, 0.28, 0.3, 10.2, 0x2a2d30, 0, 'k'); for (const z of [3.2, 0.2, -2.8]) glass(S, z, 2.2, 0.6, 2.5, 2, { x: 0.06 });
}
export function milwaukee(g: Game) { bare(g, W1827); }
export const MILWAUKEE: [string, number, number, number | 'chunk', ...((k: Kit) => void)[]][] = [['bk-milwaukee', -2840, 575, 260, n1827, n1829, n1850]];
