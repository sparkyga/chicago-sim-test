import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { awning, group, type Draw, type Kit } from '../exteriors/kit';
import { square, stage } from '../exteriors/roofs';
import { CUT, sashes } from './northcenter-parts';
import { cornerTurret, flagpole, nameStone } from './parts';

const T8 = Math.PI / 8;
/** Globe of the brewery that once owned the house: land, sea and a belt, no name. */
const globe: Draw = (c, w, h) => { c.clearRect(0, 0, w, h); const r = w / 2; c.fillStyle = '#5b8f76'; c.beginPath(); c.arc(r, r, r * 0.98, 0, 7); c.fill(); c.fillStyle = '#efe9da'; c.beginPath(); c.arc(r, r, r * 0.82, 0, 7); c.fill(); c.save(); c.clip(); c.fillStyle = '#3f7f5a'; for (const [x, y, a, b, t] of [[0.62, 0.55, 0.3, 0.2, 0.4], [0.8, 1.2, 0.16, 0.32, 0.2], [1.35, 0.7, 0.34, 0.24, -0.3], [1.3, 1.3, 0.2, 0.3, 0.1]]) { c.beginPath(); c.ellipse(x * r, y * r, a * r, b * r, t, 0, 7); c.fill(); } c.translate(r, r); c.rotate(-0.55); c.fillStyle = '#a8382c'; c.fillRect(-r, -r * 0.17, r * 2, r * 0.34); c.fillStyle = '#e6c46a'; c.fillRect(-r, -r * 0.17, r * 2, r * 0.04); c.fillRect(-r, r * 0.13, r * 2, r * 0.04); c.restore(); };

/** Schlitz tied house at Belmont and Leavitt, 1904, after photos: tan brick, and on the corner a bay of green pressed metal with the globe in a round gable. */
function tied(k: Kit) {
  const p = k.at(-2743.0, -2158.0, Math.PI * 0.75), D = p.draw, green = 0x6fa389, dark = 0x4f8069; stage(D, 0, 0, 3.55, 8.6, 2.1, 2.1, 8, green, 0, { turn: T8 }); stage(D, 0, 0, 3.4, 3.85, 2.05, 2.3, 8, dark, 0, { turn: T8, cap: true }); stage(D, 0, 0, 4.75, 4.95, 2.22, 2.22, 8, 0x86b59d, 0, { turn: T8, cap: true });
  // Five of its eight sides look at the crossing, each with a sash over a panel.
  for (const i of [-2, -1, 0, 1, 2]) { const S = p.frame(0, 0, 0, (i * Math.PI) / 4).draw, x = 2.1 * Math.cos(T8); sashes(S, 5.1, 0, 1.12, 2.0, 1, 0x26302c, i + 3, x + 0.02); S.box(x + 0.03, 4.32, 0, 0.06, 0.5, 1.1, dark, 0, 'k'); } p.frame();
  stage(D, 0, 0, 7.4, 7.75, 2.3, 2.45, 8, dark, 0, { turn: T8, cap: true }); stage(D, 0, 0, 8.5, 8.95, 2.35, 2.7, 8, green, 0, { turn: T8, cap: true }); D.box(1.35, 10.0, 0, 0.5, 2.0, 2.3, green); const n = 14; for (let i = 0; i < n; i++) { const a = (Math.PI * i) / n, b = (Math.PI * (i + 1)) / n, R = 1.15, q = (t: number, x: number) => [x, 11 + Math.sin(t) * R, Math.cos(t) * R]; D.quad(q(a, 1.6), q(a, 1.1), q(b, 1.1), q(b, 1.6), dark, 0, true); D.quad([1.6, 11, 0], [1.6, 11, 0], q(b, 1.6), q(a, 1.6), green, 0, true); D.quad([1.1, 11, 0], [1.1, 11, 0], q(b, 1.1), q(a, 1.1), green, 0, true); }
  for (const s of [1, -1]) { D.box(1.35, 9.5, s * 1.45, 0.42, 1.0, 0.6, dark); square(D, 1.35, s * 1.45, 10, 10.5, 0.3, 0.04, green); } p.board(1.9, 1.9, globe, 1.63, 10.95, 0, { px: 64, key: 'globe', cut: true }); p.board(1.9, 1.9, globe, 1.07, 10.95, 0, { a: Math.PI, px: 64, key: 'globe', cut: true }); D.ball(1.35, 12.35, 0, 0.2, 0.26, 0.2, 7, dark); D.cyl(1.35, 0, 11.95, 12.2, 0.16, 0.1, 7, green);
  const b = k.wall(-2735.97, -2158.11, -2742.67, -2158.78); awning(b, 0.4, 4.6, 2.75, 1.1, 0x23272b);
}
/** The white bank with five floors where three streets meet: piers with little caps along the edge of the roof, higher at the pointed corner. */
function bank(k: Kit) {
  const st = 0xd2cdc0, edge: [number, number, number, number][] = [[-2322.37, -3754.58, -2323.0, -3780.02], [-2323.0, -3780.02, -2361.73, -3779.52], [-2363.25, -3777.47, -2345.85, -3742.54], [-2345.85, -3742.54, -2322.37, -3754.58]];
  for (const [ax, az, bx, bz] of edge) { const p = k.wall(ax, az, bx, bz, 6.56), l = Math.hypot(bx - ax, bz - az), n = Math.round(l / 4), D = p.draw; for (let i = 0; i <= n; i++) { const z = -l / 2 + (l * i) / n, e = i === 0 || i === n, h = e ? 2.0 : 0.95; D.box(-0.1, 21.2 + h / 2, z, 0.8, h, e ? 1.3 : 0.7, st, CUT, 'b'); D.box(-0.1, 21.2 + h + 0.1, z, 1, 0.2, e ? 1.5 : 0.9, st, CUT); } D.box(0.1, 4.9, 0, 0.3, 0.4, l, st, CUT, 'k'); D.box(0.1, 9.3, 0, 0.26, 0.3, l, st, CUT, 'k'); }
  const c = k.at(-2361.6, -3778.4, 0, 6.56); c.draw.cyl(0, 0, 23, 29, 0.05, 0.03, 5, 0xc9ced0);
}
function post(k: Kit) { const p = k.wall(-2038.85, -3213.44, -2038.13, -3150.21); nameStone(p, 'UNITED STATES POST OFFICE', { y: 4.3, z: -14, h: 0.55, ink: '#2a2522', plate: 0x9c5140 }); flagpole(k.at(-2042.5, -3188), { h: 9, flag: 'us' }); }
/** Tan brick with a round corner bay under a curved parapet, small stone balls on top. */
function grace(k: Kit) { const p = k.at(-2364.2, -3378.9, Math.PI * 0.75); cornerTurret(p, { r: 1.9, y0: 3.6, y1: 8.3, floors: 1, top: 'flat', wall: 0xb08a5c, trim: 0xd6c7a6, roof: 0x8a7b66, finial: 'ball' }); const f = k.wall(-2365.8, -3380.2, -2365.6, -3370.9); for (const z of [-4.2, 0, 4.2]) { f.draw.box(-0.1, 8.2, z, 0.5, 0.9, 0.5, 0xb08a5c, M.BRICK); f.draw.ball(-0.1, 8.9, z, 0.2, 0.22, 0.2, 6, 0xd6c7a6, CUT); } }
export function corners(g: Game) {
  g.world.clearing([[-2749, -2164], [-2734, -2164], [-2734, -2150], [-2749, -2150]], { cars: false }); g.world.clearing([[-2371, -3384], [-2362, -3384], [-2362, -3370], [-2371, -3370]], { cars: false, furniture: false });
  g.world.clearing([[-2374, -3790], [-2357, -3790], [-2357, -3772], [-2374, -3772]], { cars: false, furniture: false });
  group(g, 'nc-tied', -2742, -2156, 'chunk', tied); group(g, 'nc-bank', -2345, -3765, 'chunk', bank); group(g, 'nc-post', -2038, -3185, 150, post); group(g, 'nc-grace', -2364, -3377, 'chunk', grace);
}
