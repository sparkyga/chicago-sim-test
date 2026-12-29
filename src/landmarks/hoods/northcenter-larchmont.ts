import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { clear, group, type Draw, type Kit } from '../exteriors/kit';
import { stage, type XZ } from '../exteriors/roofs';
import { win, type Win } from './northcenter-homes';
import { CUT, mass, sheet } from './northcenter-parts';

/** The clock tower of the Bell & Howell works, 1801 W Larchmont, by Pond & Pond: red brick, 118 feet to its tip, tanks for the sprinklers behind the plain walls of the top, a roof of green copper. Place, width and
 *  height are measured (38.9 m to the tip), the roof is from the county's aerial of 2025, the use from what is written about it; the pattern of the brick, the door and the size of the clock are guessed. */
const TOWER: XZ[] = [[-2032.8, -3687.9], [-2039.9, -3687.9], [-2039.9, -3679.8], [-2032.8, -3679.8]], BRICK = 0x85584e, STONE = 0xc9bfaa, GREEN = 0x6f8f7c, SASH: Win = { c: 0, f: 0x3d5147, sill: true, n: 2, bars: [2, 3] };
const face: Draw = (c, w, h) => {
  const r = w / 2, at = (a: number, d: number): [number, number] => [r + Math.sin(a) * r * d, h / 2 - Math.cos(a) * r * d], hand = (a: number, d: number, t: number) => { c.lineWidth = t * w; c.beginPath(); c.moveTo(...at(a + Math.PI, 0.12)); c.lineTo(...at(a, d)); c.stroke(); };
  c.clearRect(0, 0, w, h); c.fillStyle = '#2f3a34'; c.beginPath(); c.arc(r, h / 2, r, 0, 7); c.fill(); c.fillStyle = '#efe7d2'; c.beginPath(); c.arc(r, h / 2, r * 0.9, 0, 7); c.fill();
  c.strokeStyle = '#2a2c2c'; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; c.lineWidth = w * (i % 3 ? 0.025 : 0.05); c.beginPath(); c.moveTo(...at(a, 0.68)); c.lineTo(...at(a, 0.82)); c.stroke(); }
  hand(5.24, 0.48, 0.06); hand(1.05, 0.72, 0.04);
};
function tower(k: Kit) {
  const g = k.ground(-2036.3, -3690), TOP = 35.1;
  const { p } = mass(k, TOWER, g, TOP, BRICK, (S, l, i, q) => {
    for (const s of [1, -1]) S.box(0.08, TOP / 2 + 0.5, s * (l / 2 - 0.45), 0.16, TOP - 1, 0.9, 0x7b5047, M.BRICK, 'k'); // piers at the corners up to the band under the roof
    for (const y of [16.9, 24.5, 28.6, 33.8]) S.box(0.13, y, 0, 0.26, 0.34, l + 0.26, STONE, CUT); q.board(3.5, 3.5, face, 0.12, 31.2, 0, { on: true, px: 40, key: 'nc-clock' });
    for (const z of [1.15, -1.15]) { win(S, 25.4, z, 1.1, 2.4, SASH, 0.02); if (!i) for (const y of [5.4, 9.5, 13.4, 17.7, 21.2]) win(S, y, z, 1.25, 2.6, SASH, 0.02); }
    if (i) return;
    S.box(0.2, 1.95, 0, 0.4, 3.9, 3.7, STONE, CUT, 'b'); S.box(0.3, 4.05, 0, 0.6, 0.3, 4.1, STONE, CUT); sheet(S, 0.42, 0.1, 3.2, -1.15, 1.15, 0x2d3a34); for (const z of [0.57, -0.57]) sheet(S, 0.44, 0.35, 2.3, z - 0.42, z + 0.42, 0x39474d, M.WINDOW); sheet(S, 0.44, 2.5, 3.1, -1.0, 1.0, 0x39474d, M.WINDOW);
  }, { low: 0.4, roof: 0x8f8a80 });
  const D = p.draw, t = Math.PI / 4, [x, , z] = p.local(-2036.35, 0, -3683.85); stage(D, x, z, TOP - 0.1, TOP + 0.35, 5.45, 5.7, 4, GREEN, 0, { turn: t, cap: true }); stage(D, x, z, TOP + 0.35, 38.6, 5.5, 0.35, 4, GREEN, M.CORRUGATED, { turn: t, cap: true }); D.cyl(x, z, 38.5, 39.2, 0.07, 0.03, 6, 0x4f5f58);
}
export function larchmont(g: Game) { clear(g, -2036.3, -3690, 3.2, { doors: true }); group(g, 'nc-larchmont', -2036.3, -3683.8, 700, tower); }
