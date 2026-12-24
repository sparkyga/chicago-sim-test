import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { path } from '../exteriors/arches';
import { clearWall, group, write, type Draw, type Kit, type Place } from '../exteriors/kit';
import { CUT, pole, sashes } from './northcenter-parts';

const RED = 0xb8281f, GLASS = M.GLASS;
const letters: Draw = (c, w, h) => { c.clearRect(0, 0, w, h); write(c, 'FIRE DEPARTMENT', w / 2, h / 2, w * 0.96, h * 0.7, '#c4281e', { outline: '#c4281e' }); };
/** Rolling door in red panels with a row of small windows. */
function gate(S: Shape, z: number, w: number, h: number, x = 0.05) { S.box(x, h / 2, z, 0.1, h, w, RED, 0, 'kb'); for (let i = 1; i < 5; i++) S.box(x + 0.055, (h * i) / 5, z, 0.02, 0.05, w, 0x8d1d17, 0, 'k'); const n = 4; for (let i = 0; i < n; i++) S.box(x + 0.07, h * 0.5, z - w / 2 + (w * (i + 0.5)) / n, 0.04, h * 0.13, (w / n) * 0.6, 0x2f3a40, GLASS, 'k'); }
function bench(p: Place, x: number, z: number, w: number) { const y = p.under(x, z), D = p.draw; D.box(x, y + 0.45, z, 0.42, 0.07, w, RED); D.box(x - 0.2, y + 0.78, z, 0.06, 0.4, w, RED); for (const e of [-1, 1]) D.box(x, y + 0.22, z + e * (w / 2 - 0.2), 0.38, 0.45, 0.07, 0x2a2a2a, 0, 'b'); p.block([[x - 0.22, z - w / 2], [x + 0.22, z - w / 2], [x + 0.22, z + w / 2], [x - 0.22, z + w / 2]], y, y + 0.95); }

/** Engine Company 112, 3801 N Damen, after a photo: low, dark brown brick under a broad ribbed band, three red doors, a dark recess with the entrance. */
function engine112(k: Kit) {
  const p = k.wall(-2362.12, -3431.22, -2361.94, -3403.78), S = p.draw, dark = 0x5b4137; S.box(0.35, 5.15, 0, 0.9, 1.0, 27.6, 0xb7a488, M.BOARDS, 'k'); S.box(0.4, 5.7, 0, 1.05, 0.14, 27.9, 0x8f8069, CUT, 'k');
  path(p, 0.1, 7, -13.6, 0.9, 0xbdb6a8); for (let i = 0; i < 3; i++) { gate(S, -1.75 - i * 4.75, 4.0, 4.1); } S.box(0.03, 4.35, -6.6, 0.06, 0.9, 14.4, dark, M.BRICK, 'k'); for (let i = 0; i < 4; i++) S.box(0.3, 2.3, 0.62 - i * 4.75, 0.6, 4.8, 0.75, dark, M.BRICK, 'kb');
  S.box(0.03, 2.4, 9.8, 0.06, 4.9, 8.2, dark, M.BRICK, 'k'); S.box(0.03, 2.3, 3.4, 0.06, 4.6, 4.6, 0x24201e, 0, 'k'); S.box(0.08, 1.3, 2.4, 0.06, 2.5, 1.9, 0x3a4348, GLASS, 'k'); S.box(0.08, 1.3, 4.6, 0.06, 2.5, 1.9, 0x3a4348, GLASS, 'k'); p.board(5.4, 0.62, letters, 0.08, 3.75, 9.6, { px: 110, key: 'fd', cut: true }); bench(p, 0.7, 2.6, 2.2); pole(p, 3.2, 4.4, 8.5, 'us'); pole(p, 3.2, 7.4, 8.5, 'city');
}
/** Engine Company 56, 2214 W Barry, 1936, after a photo: a narrow house of brown brick with one door framed in red, a broad white window over the red letters, and a stone ball on the roof. */
function engine56(k: Kit) {
  const p = k.wall(-2810.36, -1977.69, -2802.9, -1977.87), S = p.draw, st = 0xcabfa8; path(p, 0.1, 6.7, -2.6, 2.6, 0xbdb6a8); gate(S, 0, 3.7, 3.7, 0.04); for (const s of [1, -1]) { S.box(0.1, 1.95, s * 2.0, 0.2, 4.0, 0.32, RED, 0, 'kb'); S.box(0.04, 2.1, s * 2.95, 0.08, 1.0, 0.7, 0x2f3a40, GLASS, 'k'); S.box(0.06, 1.5, s * 2.95, 0.14, 0.14, 0.95, st, CUT, 'k'); S.box(0.16, 3.0, s * 2.95, 0.22, 0.34, 0.22, s > 0 ? 0x2f7a4c : RED, M.LAMP); bench(p, 0.6, s * 3.0, 1.5); }
  S.box(0.01, 5.85, 0, 0.04, 2.5, 7.3, 0x86604c, M.BRICK, 'k'); S.box(0.1, 4.0, 0, 0.2, 0.34, 4.3, RED, 0, 'k'); S.box(0.04, 4.4, 0, 0.1, 0.3, 4.6, 0x8a5a48, M.TILE, 'k'); p.board(3.8, 0.42, letters, 0.05, 4.95, 0, { px: 130, key: 'fd', cut: true });
  sashes(S, 5.35, 0, 3.2, 1.55, 4, 0xe9e6dc, 3); S.box(0.08, 5.27, 0, 0.18, 0.16, 3.5, st, CUT, 'k'); S.box(0.14, 7.25, 0, 0.32, 0.3, 7.5, st, CUT, 'k'); S.box(0.02, 8.15, 0, 0.44, 0.18, 7.5, st, CUT); S.box(0, 8.42, 0, 0.5, 0.4, 0.8, st, CUT, 'b'); S.ball(0, 8.8, 0, 0.26, 0.26, 0.26, 8, st, CUT); pole(p, 1.2, 4.4, 10, 'us');
}
export function firehouses(g: Game) {
  clearWall(g, -2362.12, -3431.22, -2361.94, -3403.78, 7); clearWall(g, -2811.5, -1977.69, -2802, -1977.87, 7);
  group(g, 'nc-engine112', -2364, -3417, 170, engine112); group(g, 'nc-engine56', -2806, -1976, 170, engine56);
}
