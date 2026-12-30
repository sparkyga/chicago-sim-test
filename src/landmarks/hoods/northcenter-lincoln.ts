import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { SANS, clearWall, quarter, write, type Kit } from '../exteriors/kit';
import { door, win, type Win } from './northcenter-homes';
import { CUT, sheet } from './northcenter-parts';
import { inside } from './northcenter-shops';

/** The two stores behind the parking lot at 3745 to 3757 N Lincoln, a grocer's and one for pets: a long low house with its fronts to the cars. Names after the licences of the city, outline from the survey. After street photos of 2024: the grocer's in cream plaster with red letters between square posts and a taller blank piece at the south end, the pet store in brown brick with green letters. */
const PANE: Win = { c: 0, f: 0x2a2d30, sill: false, one: true };
function stores(k: Kit) {
  const p = k.wall(-2102.9, -3366.6, -2102.7, -3309.9), D = p.draw, L = 56.7;
  D.box(0.06, 0.45, 0, 0.12, 0.9, L, 0x8d8375, CUT, 'k'); D.box(0.2, 5.55, 0, 0.4, 0.26, L + 0.2, 0xd8d0be, CUT); for (let z = -L / 2 + 0.4; z <= L / 2; z += (L - 0.8) / 8) D.box(0.12, 2.75, z, 0.24, 5.5, 0.8, 0x9c7a62, M.BRICK, 'kb');
  const shop = (a: number, b: number, at: number, name: string, band: number, seed: number) => {
    const n = Math.round((a - b) / 3.1), w = (a - b) / n; for (let i = 0; i < n; i++) { const z = a - w * (i + 0.5); if (Math.abs(z - at) < 2.4) continue; win(D, 0.9, z, w - 0.5, 2.1, PANE, 0.03); inside(p, 'shelves', 0.07, 1.0, 2.9, z - w / 2 + 0.4, z + w / 2 - 0.4, seed + (i % 2)); }
    D.box(0.45, 2.45, at, 0.9, 4.9, 5.2, 0xcfc4ae, CUT, 'b'); D.box(0.55, 4.98, at, 1.1, 0.2, 5.5, 0xe4dcc8, CUT); sheet(D, 0.92, 0.05, 2.95, at - 1.9, at + 1.9, 0x2a2d30); for (const s of [1, -1]) door(D, 0.05, at + s * 0.9, 1.4, 0x2f3438, { c: 0, g: 'full' }, 0.94);
    D.quad([0.2, 3.95, a - 0.5], [0.2, 3.95, b + 0.5], [0.2, 3.2, b + 0.5], [0.2, 3.2, a - 0.5], band); D.quad([0.2, 3.95, b + 0.5], [0.2, 3.95, a - 0.5], [1.25, 3.2, a - 0.5], [1.25, 3.2, b + 0.5], band, 0, true);
    p.block([[0, at + 2.6], [0.9, at + 2.6], [0.9, at - 2.6], [0, at - 2.6]], 0, 4.9);
    p.board(4.9, 0.95, (c, W, H) => { c.clearRect(0, 0, W, H); write(c, name, W / 2, H / 2, W * 0.96, H * 0.8, '#7c2a26', { font: SANS, weight: 800, lit: true }); }, 0.96, 4.2, at, { px: 56 });
  };
  shop(27.6, 9.6, 18.4, 'PET SUPPLIES PLUS', 0x3f6b4a, 3); shop(9.0, -14.6, -8.6, 'TRADER JOE’S', 0x8a322c, 7);
  // The grocer's: cream plaster over the brick, square posts of concrete before the glass, and the taller piece without a window at the south end, two of its openings shut with boards.
  const CREAM = 0xd9ceb4, TAN = 0xb9ab90; sheet(D, 0.26, 3.05, 5.42, -14.6, 9.2, CREAM, CUT); D.box(0.3, 5.5, -2.7, 0.62, 0.2, 23.9, 0xe9e2cf, CUT); for (const z of [9.0, 3.6, -1.8, -14.4]) D.box(0.45, 1.6, z, 0.9, 3.2, 0.75, 0xa7a297, CUT, 'b');
  D.box(0.35, 3.3, -21.2, 0.7, 6.6, 13.0, TAN, CUT, 'b'); D.box(0.35, 6.68, -21.2, 0.9, 0.18, 13.2, 0xd8d0be, CUT); for (const z of [-18.2, -23.6]) { sheet(D, 0.72, 0.05, 2.9, z - 1.7, z + 1.7, 0xc9a56a, M.BOARDS); D.box(0.74, 2.98, z, 0.1, 0.16, 3.7, 0x8d8375, CUT, 'k'); } p.block([[0, -14.7], [0.7, -14.7], [0.7, -27.7], [0, -27.7]], 0, 6.6);
  // Carts in their row before the grocer's.
  for (let i = 0; i < 7; i++) { const z = 2.6 - i * 0.42; D.box(0.75, 0.72, z, 0.55, 0.42, 0.36, 0x9ba1a4, M.METAL); D.box(0.75, 0.98, z - 0.2, 0.56, 0.05, 0.05, 0xa33a32); D.box(0.75, 0.25, z, 0.45, 0.06, 0.34, 0x6d7276, M.METAL); } p.block([[0.4, 2.9], [1.1, 2.9], [1.1, -0.3], [0.4, -0.3]], 0, 1);
}
export function lincoln(g: Game) { clearWall(g, -2102.9, -3366.6, -2102.7, -3309.9, 2.2); quarter(g, 'nc-lincoln', -2104, -3338, [['nc-grocer', -2104, -3338, 'chunk', stores]]); }
