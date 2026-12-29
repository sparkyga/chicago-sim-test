import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { clearWall, quarter, type Kit } from '../exteriors/kit';
import { door } from './northcenter-homes';
import { CUT } from './northcenter-parts';
import { path } from '../exteriors/arches';

/** Doors for rows of town houses and for long blocks of flats that the rules leave without one on this side: from the left end of a wall to its right, seen from the street, how many doors, and of which kind. The walls are measured;
 *  where the doors are is guessed: one to a house, in the middle of its part. */
type Row = [ax: number, az: number, bx: number, bz: number, n: number, kind: number, /** How far it is to the sidewalk. */ out: number];
const ROWS: Row[] = [
  [-2851.4, -1438.0, -2850.8, -1404.6, 5, 1, 0],
  [-2871.3, -1405.4, -2871.2, -1444.8, 6, 1, 0],
  [-2185.5, -3381.2, -2216.4, -3380.5, 5, 2, 2.6],
  [-2123.8, -1618.6, -2122.9, -1576.1, 8, 2, 3.6],
  [-2047.9, -3610.8, -2026.4, -3611.0, 4, 2, 2.7],
  [-2021.7, -2131.7, -2022.5, -2169.5, 6, 3, 0.2],
  [-2907.0, -1486.1, -2906.2, -1436.4, 8, 1, 0],
  [-2582.0, -2931.2, -2582.9, -2967.3, 4, 1, 4.2],
  [-2676.2, -1715.7, -2648.1, -1688.7, 1, 4, 2.5],
  [-2642.6, -1683.6, -2631.1, -1672.5, 1, 4, 2.6],
  [-2963.7, -2121.8, -2964.2, -2153.7, 1, 4, 0],
  [-2313.0, -2063.2, -2334.6, -2063.0, 1, 4, 1.8],
  [-2307.6, -1860.5, -2328.8, -1860.4, 1, 4, 1.9],
  [-2767.0, -3316.2, -2766.7, -3296.1, 1, 4, 0.5],
  [-2669.5, -1753.8, -2713.3, -1753.3, 1, 4, 1.8],
  [-2450.1, -1499.0, -2445.7, -1494.8, 1, 4, 4.8],
  [-2130.1, -1762.8, -2129.3, -1725.0, 1, 4, 0.9],
  [-2769.0, -3429.1, -2768.3, -3397.7, 2, 5, 0.7],
  [-2338.4, -3278.5, -2363.4, -3277.9, 1, 5, 0.4],
  [-2566.7, -3370.2, -2566.1, -3337.7, 2, 5, 0.4],
  [-2340.2, -2121.4, -2339.4, -2084.6, 1, 5, 0.2],
  [-2864.7, -3390.7, -2838.5, -3391.3, 1, 5, 0],
];
const STONE = 0xc9bfab, DARK = 0x2b2e31, PAINT = [0x2b2e31, 0x5a2e2a, 0x2f4238, 0x33415a, 0x6b4a34];
const row = ([ax, az, bx, bz, n, kind, out]: Row) => (k: Kit) => {
  const p = k.wall(ax, az, bx, bz), D = p.draw, L = Math.hypot(bx - ax, bz - az), w = L / n;
  for (let i = 0; i < n; i++) {
    const z = L / 2 - w * (i + 0.5), y = Math.max(0.12, Math.min(0.5, 0.18 - p.under(0.8, z))), c = PAINT[(i * 3 + kind + Math.round(-ax)) % (kind === 1 || kind === 4 ? 1 : 5)];
    // Between two houses a flat pier and the downspout that both share.
    if (kind < 3 && i) { const e = L / 2 - w * i; D.box(0.07, 4.6, e, 0.14, 9.2, 0.42, kind === 1 ? 0x5f4a42 : STONE, kind === 1 ? M.BRICK : CUT, 'kb'); D.beam([0.2, 0.2, e - 0.36], [0.2, 9, e - 0.36], 0.09, 0x4b4d4e); }
    if (kind > 3) { // one entrance for all
      const W = kind === 5 ? 3.0 : 2.8, h = kind === 5 ? 3.5 : 3.2; D.box(0.14, h / 2, z, 0.28, h, W, kind === 5 ? STONE : DARK, kind === 5 ? CUT : 0, 'kb'); door(D, y, z, 1.7, DARK, { c: 0, g: 'full', over: 0.4 }, 0.3);
      if (kind === 5) { D.box(0.22, h + 0.1, z, 0.44, 0.26, W + 0.4, 0xd6cdb9, CUT); for (const s of [1, -1]) D.box(0.36, 2.2, z + s * (W / 2 - 0.3), 0.16, 0.34, 0.16, 0xfff1cf, M.LAMP); } else { D.box(0.75, h + 0.06, z, 1.5, 0.14, W + 0.5, 0x3a3d40, M.METAL); D.box(0.9, h - 0.03, z, 0.3, 0.05, 1.2, 0xfff1cf, M.LAMP); }
    } else {
      D.box(0.12, 1.42, z, 0.24, 2.84, 1.9, STONE, CUT, 'kb'); D.box(0.16, 2.92, z, 0.32, 0.2, 2.1, 0xd8cfbc, CUT); door(D, y, z, 1.0, c, { c: 0, side: 0.22, over: 0.3 }, 0.26); D.box(0.3, 2.1, z - 0.8, 0.12, 0.26, 0.12, 0xfff1cf, M.LAMP);
      if (kind === 1) D.box(0.6, 3.1, z, 1.2, 0.1, 2.2, 0x3a3d40, M.METAL); else if (kind === 2) { D.quad([0.3, 3.75, z + 1.15], [0.3, 3.75, z - 1.15], [0.3, 3.0, z - 1.15], [0.3, 3.0, z + 1.15], STONE, CUT, true); D.box(0.2, 3.35, z, 0.4, 0.14, 2.3, STONE, CUT); }
    }
    if (out > 1.4) path(p, 0.9, out, z - 0.6, z + 0.6, 0xb5afa2);
    if (y > 0.2) p.floor(0, z - 0.95, 1.1, z + 0.95, y, 0xb9b2a4, CUT, y + 0.3);
  }
};
export function doors(g: Game) {
  for (const [ax, az, bx, bz] of ROWS) clearWall(g, ax, az, bx, bz, 1.6);
  ROWS.forEach((r, i) => { const x = (r[0] + r[2]) / 2, z = (r[1] + r[3]) / 2; quarter(g, `nc-door${i}s`, x, z, [[`nc-door${i}`, x, z, 'chunk', row(r)]]); });
}
