import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { each, mine, win } from '../exteriors/facade';
import { clear, group, railing, type Kit, type Place } from '../exteriors/kit';
import { flat, roofed, type XZ } from '../exteriors/roofs';
import { house, rnd } from '../exteriors/townhouses';
import type { Game } from '../../game/game';
import { ball, flemish, scroll } from './lakeviewwest-gable';
import * as P from './parts';

/** Hamilton School, 1650 West Cornelia Avenue, 1903, after a photo of 1912 and the school's facility report: dark red brick on a floor of stone, scrolled gables with stone balls at both ends of the front and over the doors,
 *  battlements between them, two low bays beside the entrance, corners of alternating stone on the top floor. The map measures 23 metres, so the gables still stand. */
const B = M.BRICK, CUT = M.CONCRETE, RED = 0x7f4a3e, STONE = 0xcabd9f, FRAME = 0xe0d9c8, TILE = 0x5b5650, FOOT = 3.3, F = 4.3, H = 16.4, Y = 6.6;
const RING: XZ[] = [[-1738.78, -2848.48], [-1738.01, -2810.52], [-1727.49, -2810.74], [-1727.42, -2814.0], [-1696.83, -2814.47], [-1696.86, -2811.11], [-1686.04, -2811.33], [-1686.95, -2849.9], [-1700.52, -2849.54], [-1700.5, -2851.38], [-1724.12, -2850.79], [-1723.99, -2848.82]];
const belt = (S: Shape, y: number, h: number, l: number, d = 0.14, z = 0) => S.box(d / 2, y + h / 2, z, d, h, l, STONE, CUT, 'k');
const sash = (S: Shape, y: number, z: number, w: number, h: number) => win(S, 0.02, y, z, w, h, { cols: 1, rows: 2, frame: FRAME, trim: STONE, sill: true, bar: 0.1, lit: rnd(y * 3 + z) > 0.5 });
/** A row of windows on all three floors, and small ones in the stone below. */
function rows(S: Shape, zs: number[], w = 1.25) { for (let f = 0; f < 3; f++) for (const z of zs) sash(S, FOOT + 0.95 + f * F, z, w, 2.65); for (const z of zs) win(S, 0.14, 0.9, z, w, 1.55, { cols: 1, rows: 2, frame: 0x3a352f, sill: false, lit: z > 0 }); }
function wall(S: Shape, l: number) {
  const q = (x: number, lo: number, hi: number, c: number, m: number, e = 0) => S.quad([x, lo, l / 2 + e], [x, lo, -l / 2 - e], [x, hi, -l / 2 - e], [x, hi, l / 2 + e], c, m);
  q(0, FOOT, H, RED, B); q(0.12, -1.2, FOOT, 0xc4b89c, M.STONE, 0.12); if (l < 2) return; belt(S, FOOT - 0.16, 0.42, l + 0.4, 0.3); belt(S, FOOT + F * 2 - 0.25, 0.34, l + 0.24, 0.24); for (const y of [FOOT + F + 3.62, FOOT + F * 2 + 3.62]) belt(S, y, 0.24, l + 0.06, 0.08); belt(S, FOOT + 3.62, 0.24, l + 0.06, 0.08); belt(S, H - 0.35, 0.35, l + 0.3, 0.28);
}
/** Stones of two lengths up a corner of the top floor. */
const quoins = (S: Shape, z: number) => { for (let j = 0; j < 7; j++) S.box(0.05, FOOT + F * 2 + 0.35 + j * 0.52, z - Math.sign(z) * (j % 2 ? 0.24 : 0.42), 0.12, 0.44, j % 2 ? 0.5 : 0.86, STONE, CUT, 'k'); };
function gable(S: Shape, z: number, half: number, h: number, window = true) {
  scroll(S, 0.02, H, z, half, flemish(half, h), RED, B, STONE); for (const s of [1, -1]) { S.box(0, H + 0.45, z + s * (half - 0.1), 0.9, 1.1, 0.7, STONE, CUT, 'b'); ball(S, 0, H + 1, z + s * (half - 0.1), 0.26, STONE); S.box(0.2, H - 1.1, z + s * (half - 0.1), 0.4, 1.9, 0.5, STONE, CUT, 'k'); } S.box(-0.2, H + h + 0.3, z, 0.7, 0.8, 0.8, STONE, CUT, 'b'); ball(S, -0.2, H + h + 0.7, z, 0.34, STONE);
  if (window) { S.box(0.05, H + h * 0.3, z, 0.12, h * 0.34, 1.5, STONE, CUT, 'k'); win(S, 0.12, H + h * 0.18, z, 0.8, h * 0.24, { cols: 1, rows: 2, frame: FRAME, sill: false }); }
}
function front(S: Shape, l: number, p: Place) {
  // From the middle outwards: the gable over the doors, four windows, battlements.
  const w = 7.4; for (const s of [1, -1]) rows(S, [0, 1, 2, 3].map((j) => s * (w / 2 + 1.5 + j * 2.55)), 1.3); for (const s of [1, -1]) { const m = s * (w / 2 + (l / 2 - w / 2) / 2), n = 9, u = (l / 2 - w / 2) / n; S.box(-0.12, H + 0.35, m, 0.4, 0.7, l / 2 - w / 2, RED, B, 'b'); for (let j = 0; j < n; j++) if (j % 2 === 0) { const z = s * (w / 2 + u * (j + 0.5)); S.box(-0.12, H + 1.1, z, 0.4, 0.85, u, RED, B, 'b'); S.box(-0.12, H + 1.56, z, 0.56, 0.14, u + 0.12, STONE, CUT); } else S.box(-0.12, H + 0.74, s * (w / 2 + u * (j + 0.5)), 0.52, 0.12, u, STONE, CUT); }
  S.box(0.3, (H + FOOT) / 2, 0, 0.6, H - FOOT, w, RED, B, 'ktb'); S.box(0.36, FOOT / 2 - 0.4, 0, 0.72, FOOT + 0.8, w + 0.1, 0xc4b89c, M.STONE, 'kb'); p.bump(0, 0.7, -w / 2, w / 2, -1, H);
  for (const e of [1, -1]) for (let j = 0; j < 15; j++) S.box(0.6, FOOT + 0.6 + j * 0.86, e * (w / 2 - 0.35), 0.14, 0.5, j % 2 ? 0.6 : 0.95, STONE, CUT, 'k');
  for (const [f, h] of [[1, 2.8], [2, 2.6]]) { S.box(0.62, FOOT + 0.85 + f * F + h / 2, 0, 0.1, h + 0.5, 4.4, STONE, CUT, 'k'); for (const z of [-1.4, 0, 1.4]) win(S, 0.68, FOOT + 0.85 + f * F, z, 1.15, h, { cols: 1, rows: 2, frame: FRAME, sill: false, bar: 0.1, lit: z === 0 }); }
  S.box(0.68, FOOT + F * 2 - 0.15, 0, 0.3, 0.95, 6, STONE, CUT, 'k'); gableAt(S, 0.62, w / 2, 5);
}
const gableAt = (S: Shape, x: number, half: number, h: number) => { scroll(S, x, H, 0, half, flemish(half, h), RED, B, STONE); for (const s of [1, -1]) { S.box(x, H + 0.4, s * (half - 0.1), 0.8, 1, 0.6, STONE, CUT, 'b'); ball(S, x, H + 0.9, s * (half - 0.1), 0.22, STONE); } S.box(x - 0.2, H + h + 0.25, 0, 0.6, 0.7, 0.7, STONE, CUT, 'b'); ball(S, x - 0.2, H + h + 0.6, 0, 0.3, STONE); S.box(x + 0.05, H + h * 0.32, 0, 0.12, 1.7, 1.2, STONE, CUT, 'k'); win(S, x + 0.12, H + h * 0.2, 0, 0.66, 1.2, { cols: 1, rows: 2, frame: FRAME, sill: false }); };

function school(k: Kit) {
  const { p } = house(k, { ring: RING, y: Y, h: H, wall: RED, side: RED, to: [[0, 1], [1, 0], [-1, 0], [0, -1]], parapet: 0.5, coping: STONE }, (S, l, i, q) => {
    wall(S, l);
    if (i === 1 || i === 5) { rows(S, [-2.55, 0, 2.55], 1.7); for (const s of [1, -1]) quoins(S, s * (l / 2)); gable(S, 0, l / 2, 6.2); }
    else if (i === 3) front(S, l, q);
    else if (i === 0 || i === 6) { // the sides: a gabled house over a second pair of doors, windows in groups of four beside it
      const s = i ? 1 : -1, c = s * 5.2; rows(S, [s * (l / 2 - 2), s * (l / 2 - 4.3), s * (l / 2 - 6.6), s * (l / 2 - 8.9), ...[0, 1, 2, 3, 4, 5, 6, 7].map((j) => -s * (l / 2 - 1.8 - j * 2.5))], 1.2); quoins(S, s * (l / 2));
      S.box(0.12, (H + FOOT) / 2 + 2, c, 0.24, H - FOOT - 4, 5, RED, B, 'ktb'); for (const f of [1, 2]) for (const z of [-1.05, 0, 1.05]) win(S, 0.26, FOOT + 1 + f * F, c + z, 0.95, 2.6, { cols: 1, rows: 2, frame: FRAME, trim: STONE, bar: 0.1 }); gable(S, c, 2.7, 4.6);
    } else if (l > 9) { const n = Math.round(l / 2.7); rows(S, Array.from({ length: n }, (_, j) => -l / 2 + (l * (j + 0.5)) / n), 1.25); }
  });
  // Shingled roofs behind the gables.
  const at = (x: number, z: number): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; }; for (const [a, b] of [[[-1732.8, -2811.4], [-1733.4, -2848]], [[-1691.5, -2811.9], [-1692.3, -2849]]]) roofed(p, at(a[0], a[1]), at(b[0], b[1]), 5.1, H - 0.4, H + 4.4, TILE, M.SHINGLE, { hipB: 5, wall: RED, wallCode: B }); roofed(p, at(-1728.5, -2821.4), at(-1696.5, -2821.9), 6.8, H - 0.4, H + 4, TILE, M.SHINGLE);
  // Two bays one storey high beside the entrance, each with a small gable on its edge.
  for (const [a, b] of [[-1723.6, -1717.2], [-1706, -1699.6]]) { const q = mine(p, [[a, -2814.1], [a + 1.2, -2812.3], [b - 1.2, -2812.3], [b, -2814.2]]), T = FOOT + F; p.block(q, -1, T); each(p, q, (S, l, i) => { if (i === 3) return; S.quad([0, FOOT, l / 2], [0, FOOT, -l / 2], [0, T, -l / 2], [0, T, l / 2], RED, B); S.quad([0.05, -1, l / 2 + 0.05], [0.05, -1, -l / 2 - 0.05], [0.05, FOOT, -l / 2 - 0.05], [0.05, FOOT, l / 2 + 0.05], 0xc4b89c, M.STONE); belt(S, FOOT - 0.16, 0.42, l + 0.2, 0.2); S.box(0.05, T, 0, 0.4, 0.3, l + 0.3, STONE, CUT); for (const z of i === 1 ? [-1.1, 1.1] : [0]) sash(S, FOOT + 0.95, z, 1.25, 2.4); if (i === 1) for (const s of [1, -1]) S.quad([0.12, T, s * 1.1], [0.12, T, 0], [0.12, T + 0.75, 0], [0.12, T, s * 1.1], STONE, CUT, true); }); p.frame(); flat(p.draw, q, T, 0x8f8a80, CUT); }
}

function yard(k: Kit) {
  const Q = Math.PI / 2, p = k.wall(-1715.9, -2813.4, -1708.5, -2813.5); P.portal(p, { doors: 1, w: 2, h: 2.7, name: 'HAMILTON SCHOOL', trim: P.SAND, arch: 'round', columns: true, steps: 0.6 });
  for (const [a, b, c, d] of [[-1686.2, -2822.7, -1686.3, -2828.1], [-1738.5, -2827, -1738.4, -2821.6]]) P.portal(k.wall(a, b, c, d), { doors: 1, w: 1.7, arch: 'round', trim: P.SAND, steps: 0.5 });
  P.flagpole(k.at(-1690.5, -2806.2), { flag: 'us' }); P.schoolSign(k.at(-1683.5, -2805.6, -Q), { name: 'HAMILTON', lines: ['ELEMENTARY SCHOOL', '1650 W CORNELIA'] });
  P.playground(k.at(-1677.2, -2834.2, Q), { size: 1, w: 10.6, d: 10.6, seed: 2 }); P.playground(k.at(-1677.4, -2815.8, Q), { size: 1, w: 13.4, d: 12.4, seed: 4 }); P.bench(k.at(-1685.2, -2816, 0)); P.bikeRack(k.at(-1722.5, -2806.8, -Q));
  for (const l of [[[-1672.2, -2805.2], [-1672.5, -2824]], [[-1672.6, -2828], [-1673, -2846.5]], [[-1673.1, -2850], [-1673.3, -2868.4]], [[-1751.6, -2806], [-1752, -2824]], [[-1752.1, -2828], [-1752.4, -2868]]] as XZ[][]) { const q = k.at(l[0][0], l[0][1]); railing(q, l.map(([x, z]) => [x - l[0][0], z - l[0][1]]), 1.4); }
}
export function hamilton(g: Game) {
  g.world.clearing([[-1722, -2830], [-1704, -2830], [-1704, -2822], [-1722, -2822]], { trees: false, furniture: false, cars: false, buildings: true });
  for (const [x, z, r] of [[-1677.2, -2834.2, 6.5], [-1677.4, -2815.8, 6.5], [-1683.5, -2805.6, 3], [-1690.5, -2806.2, 3]]) clear(g, x, z, r); g.world.clearing([[-1741, -2803.8], [-1684, -2803.8], [-1684, -2816], [-1741, -2816]], { cars: false });
  group(g, 'hamiltonschool', -1712, -2831, 'chunk', school); group(g, 'hamiltonyard', -1700, -2818, 260, yard);
}
