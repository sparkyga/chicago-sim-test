import type { Game } from '../../game/game';
import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import { vacate } from '../exteriors/house';
import { flat, walls, type XZ } from '../exteriors/roofs';
import { mass } from './northcenter-parts';
import * as P from './parts';
import { bare, CUT, frame, glass, IRON, loggia, onto, perch, sheet, win, type Wall } from './bucktown-kit';

/** Armitage Avenue west of Damen, and Dickens beside it: stairs, porches, and what is new. */
const W1950: Wall = [-2264.6, 34.1, -2250.6, 34.1];
/** 1950 W Dickens, after photographs of 2024: on every floor a balcony on the left and a ribbon of windows on the right, both in frames of pale stone. */
function n1950(k: Kit) { const p = k.wall(...W1950), S = p.draw, ST = 0xd6d1c5; for (let i = 0; i < 4; i++) { const y = 1.35 + i * 3.55; if (i) { loggia(S, p.thin, 3.7, 4.8, y, 2.2, { n: 3, edge: 0x3a3c3f }); frame(S, 3.7, 4.8, y, 2.2, ST); } else { loggia(S, p.thin, 2.5, 2.4, y, 1.9, { n: 2 }); frame(S, 2.5, 2.4, y, 1.9, ST); } glass(S, -3, 6, y, 2.2, 6); frame(S, -3, 6, y, 2.2, ST); } S.box(0.1, 1.3, 5.35, 0.08, 2.5, 1.5, 0x24272a, 0, 'k'); for (const s of [5, 5.7]) sheet(S, 0.15, 0.3, 2.4, s - 0.28, s + 0.28, 0x4a565c, M.WINDOW); S.box(0.35, 2.75, 5.35, 0.7, 0.12, 1.9, 0x2a2d30, 0, 'k'); S.box(0.15, 15.05, 0, 0.3, 0.45, 14.1, ST, CUT, 'k'); }
/** 1951 W Dickens, 2026, where a tavern stood: three floors of tan brown brick, a wide window beside a narrow one on each, and a last floor behind a steep front of dark metal. After its sales picture of December 2026. */
const N1951: XZ[] = [[-2256.9, 56.3], [-2263.5, 56.4], [-2263, 78], [-2256.3, 78]];
function n1951(k: Kit) {
  const T = 11.2, W = 0x9b8672, MET = 0x3b3e42, { p, r } = mass(k, N1951, k.ground(-2260, 54), T, W, (S, l, i, q) => {
    if (i === 0) {
      for (const [j, y] of [1.55, 4.85, 8.15].entries()) { glass(S, 1.05, 2.9, y, 2.05, 3, { foot: 0.55 }); if (j < 2) S.box(0.04, y + 2.65, 1.05, 0.08, 1.1, 3, 0x34373b, 0, 'k'); S.box(0.06, y - 0.12, 1.05, 0.12, 0.14, 3.2, 0xb9ae9c, CUT, 'k'); if (j) glass(S, -1.95, 1, y, 2.05, 1); }
      S.box(0.04, 2.1, -1.95, 0.08, 3.1, 1.5, 0x1b1d1f, 0, 'k'); S.box(0.1, 1.9, -1.95, 0.05, 2.2, 0.95, 0x3b2c22, M.BOARDS, 'k'); S.box(0.1, 3.72, -1.95, 0.2, 0.2, 1.8, 0xb9ae9c, CUT, 'k'); S.box(0.05, 0.4, 1.05, 0.1, 0.7, 2.9, 0x34373b, 0, 'k'); S.box(0.1, T, 0, 0.2, 0.3, l, 0xb9ae9c, CUT, 'k');
      q.stairs(0.05, 0.75, -1.95, 1.3, q.under(1, -1.95), -1.95, 1.4, 0xb9b2a2, CUT);
      const u = 0.95, B0 = T + 0.15, B1 = T + 3.1; S.quad([-0.05, B0, l / 2], [-0.05, B0, -l / 2], [-u, B1, -l / 2 + 0.2], [-u, B1, l / 2 - 0.2], MET, M.BOARDS); S.quad([-u, B1, l / 2 - 0.2], [-u, B1, -l / 2 + 0.2], [-3, B1, -l / 2 + 0.2], [-3, B1, l / 2 - 0.2], 0x55585b); S.box(-0.35, B0 + 1.35, 0, 0.7, 1.9, 4.1, MET, 0, 'b'); glass(S, 0, 3.7, B0 + 0.6, 1.5, 4);
    } else if (i === 2) for (const y of [1.2, 4.5, 7.8]) { win(S, y, 0, 2.6, 2, { c: 0, f: 0x24272a, n: 3, one: true, sill: false }); S.box(0.8, y - 0.4, 0, 1.6, 0.16, 5, 0x7b6a55, M.PLANKS); } else for (const y of [1.6, 4.9, 8.2]) for (const z of [-6, 0, 6]) if (i === 1 || z) win(S, y, z, 0.9, 1.4, { c: 0, f: 0x24272a, one: true, sill: false });
  }, { low: 0.2, roof: 0x8d8a84 }); const s = r.map(([x, z], i): XZ => [x + (i === 0 || i === 3 ? -0.2 : 0.2), z + (i < 2 ? 1 : -5)]); walls(p.draw, s, T - 0.2, T + 3, MET, M.BOARDS); flat(p.draw, s, T + 3, 0x8d8a84, CUT); p.block(s, T - 0.3, T + 3);
}
/** 2022 W Moffat: a house of dark brick with two great windows in one pale frame, a deep door on the left, hedges behind black iron. After its sales picture of December 2026. */
const W2022: Wall = [-2371.9, 492.6, -2365.4, 492.4];
function n2022(k: Kit) {
  const h = onto(k, W2022, 15, 3.6), S = h.S, F = 0x9a9b9b; for (const y of [1.35, 4.95]) glass(S, -0.75, 4, y, 2.7, 3, { foot: 0 }); for (const z of [1.45, -2.95]) S.box(0.12, 4.6, z, 0.24, 7.4, 0.42, F, CUT, 'kb'); for (const [y, t] of [[4.5, 0.6], [8.05, 0.5]]) S.box(0.12, y, -0.75, 0.24, t, 4.8, F, CUT, 'k');
  S.box(0.6, 4.1, 2.5, 1.2, 0.24, 1.7, 0x4a4c4f); S.box(0.05, 2.3, 2.55, 0.08, 2.4, 1.1, 0x232527, 0, 'k'); glass(S, 2.55, 1, 5.2, 1.9, 1); h.steps(0.05, 2.5, 1.35, 1.1, 0xc9c2b2, { run: 2, rail: IRON, code: CUT, side: 0xc9c2b2 }); h.iron(2.5, { h: 1.35, gap: 1.2, l: 3.3, r: 3.3 }); h.row(2.9, -2.8, 1.2, 8, 0.36, 0x3f5f3c); h.row(0.9, -2.6, 1, 6, 0.42, 0x4f7a45); for (const z of [-2.4, 0.6]) h.bush(1.7, z, 0.45, 0.9, 0xd9dccb);
}
/** Cottages with wooden stairs: 2030 and 2128. */
function stairs(k: Kit) {
  perch(onto(k, [-2399.7, 238.8, -2393.6, 238.7], 15, 2.6), 1.8, 1.8, { color: 0xa99c84, post: 0xefece3 }).iron(1.8, { h: 1.15, gap: 1.3, l: 2.5, r: 2.9, sides: '' }).gable({ y: 5.4, top: 8.9, color: 0x55524d, gable: 0x7a3a30, code: M.BRICK, over: 0.12 });
  perch(onto(k, [-2600, 243.2, -2592.8, 243.1], 14, 3), 2.3, 1.8, { color: 0x3f6a50, post: 0xefece3 }).iron(2.3, { h: 1.15, gap: 1.3, l: 3.5, r: 3.5, sides: '' });
  const p = k.wall(-2607.4, 246.3, -2600.6, 246.2), S = p.draw; for (const [r, x, c, m] of [[0.78, 0.05, 0x5b3a30, 0], [0.62, 0.07, 0x4a565c, M.GLASS]] as const) for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6, b = ((i + 1) * Math.PI) / 6, y = 9; S.quad([x, y, 0], [x, y + Math.sin(a) * r, Math.cos(a) * r], [x, y + Math.sin(b) * r, Math.cos(b) * r], [x, y, 0], c, m); }
}
/** The windows of 2030, whose roof is drawn here too. */
function n2030(k: Kit) { const p = k.wall(-2399.7, 238.8, -2393.6, 238.7), S = p.draw; win(S, 2.5, -1.15, 2.1, 1.6, { n: 3, c: 0xe9e4d8 }); win(S, 5.9, 0, 0.9, 1.3, { c: 0xe9e4d8 }); win(S, 0.5, -1.3, 1.1, 0.75, { c: 0, one: true, n: 2, sill: false }); }
/** 2134 W Webster: the round bay of the old tavern over its corner door, green and cream, under a pointed cap. */
function n2134(k: Kit) { const p = k.at(-2618.5, -160.3, -Math.PI / 4); P.cornerTurret(p, { r: 1.7, y0: 3.8, y1: 8.6, floors: 1, top: 'cone', rise: 3.2, wall: 0xd8c9a0, code: 0, trim: 0x3f6b55, roof: 0x8d7452 }); }
export function armitage(g: Game) { bare(g, W1950); bare(g, W2022); vacate(g, N1951, [-2260, 66.8], 5); g.world.lowerFar(N1951, 14, 0); }
export const ARMITAGE: [string, number, number, number | 'chunk', ...((k: Kit) => void)[]][] = [['bk-dickens-1950', -2258, 34, 'chunk', n1950, n1951], ['bk-moffat-2022', -2369, 496, 180, n2022], ['bk-webster-2134', -2619, -157, 200, n2134], ['bk-armitage-stairs', -2500, 240, 200, stairs, n2030]];
