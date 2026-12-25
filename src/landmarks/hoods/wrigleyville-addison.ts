import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { canopy, curtain, each, glaze, mine, volume } from '../exteriors/facade';
import { box, clear, clearWall, group, write, type Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { iron, words } from '../exteriors/townhouses';
import { mural } from './parts';
import { inside } from './northcenter-shops';

/** The climbing hall at 1111 W Addison, 2021: three boxes of dark brick and glass, the top one hanging over a terrace toward Clark Street, between them red brick in
 *  upright folds; shops at the street. After four photographs of the architects' brick supplier and a building journal. */
const B = M.BRICK, DARK = 0x5a5b5d, ROSE = 0xb27a6b, BAR = 0x26292b;
function climbing(k: Kit) {
  const y = 8.05, p = k.at(-616, -2989, 0, y), ring = (r: XZ[]) => mine(p, r), a: XZ = [-589.7, -3006.9], b: XZ = [-639, -3005.8], H = [5.5, 13.2, 20.9];
  /** Folds of brick: ribs that stand out by turns, darker in the grooves. */
  const folds = (S: Shape, z0: number, z1: number, y0: number, y1: number, x = 0.04) => { S.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], 0x7a5048, B); const n = Math.round((z1 - z0) / 1.05), w = (z1 - z0) / n; for (let i = 0; i < n; i++) S.box(x + 0.14 + (i % 3) * 0.05, (y0 + y1) / 2, z0 + w * (i + 0.5), 0.26, y1 - y0, w * 0.62, ROSE, B, 'kb'); };
  const panes = (S: Shape, z0: number, z1: number, y0: number, y1: number, rows: number, seed: number) => glaze(S, 0.05, y0, y1, z0, z1, Math.max(1, Math.round((z1 - z0) / 1.5)), rows, { glass: 0x6f8f98, bar: BAR, lit: 0.7, seed });
  // Street level: glass between piers of rose brick under a band of dark brick.
  volume(p, ring([[-597.6, -2970.3], a, b, [-638.2, -2969.4]]), -1, H[0], DARK, B, { roof: 0x8d8a84 });
  each(p, ring([[-597.6, -2970.3], a, b, [-638.2, -2969.4]]), (S, l, i) => {
    if (i !== 1) return; const n = 6, w = (l - 2) / n; for (let j = 0; j < n; j++) { const z = l / 2 - 1.6 - w * (j + 0.5); curtain(S, 0.05, 0.1, 3.9, z - w / 2 + 0.5, z + w / 2 - 0.5, 5, 2, { glass: 0x2f3a3e, bar: BAR, lit: 0.95, seed: j + 50 }); inside(p, j < 2 ? 'cafe' : j < 4 ? 'art' : 'blinds', 0.062, 0.1 + 0.03, 3.9 - 0.03, z - w / 2 + 0.5, z + w / 2 - 0.5, 0); if (j) S.box(0.1, 1.95, z + w / 2, 0.3, 4, 0.95, ROSE, B, 'kb'); }
    words(p, 'BANK', 0.14, 3.45, l / 2 - 6.6, 2.6, 0.6, '#dfe9f4', '#26292b'); words(p, 'TACOS', 0.14, 3.45, l / 2 - 13.5, 3, 0.6, '#e9d5f0', '#26292b');
  });
  // The middle box stands back from the corner and leaves a terrace; it ends in dark brick at the west.
  volume(p, ring([[-601.6, -2970.4], [-593.6, -3006.8], b, [-638.2, -2969.4]]), H[0], H[1], DARK, B, { roof: 0x8d8a84 });
  each(p, ring([[-601.6, -2970.4], [-593.6, -3006.8], b, [-638.2, -2969.4]]), (S, l, i) => {
    if (i === 0) { folds(S, -l / 2 + 7, l / 2, H[0], H[1] - 0.9); panes(S, -l / 2 + 0.3, -l / 2 + 6.6, H[0] + 0.1, H[1] - 0.8, 4, 3); return; } if (i !== 1) return; const t = l / 2, top = H[1] - 1, lo = H[0] + 0.1;
    panes(S, t - 7.4, t - 0.2, lo, top, 4, 5); panes(S, t - 19.4, t - 7.4, top - 2.6, top, 1, 6); folds(S, t - 19.4, t - 7.4, lo, top - 2.7); folds(S, t - 30.4, t - 19.4, lo, top); panes(S, -t + 1, t - 30.8, lo, top, 4, 8);
  });
  // The top box, forty metres long.
  const up = ring([[-597.6, -2970.3], a, [-630.2, -3006], [-629.6, -2969.6]]); volume(p, up, H[1] - 0.9, H[2], DARK, B, { roof: 0x9d988c, parapet: 0.4 });
  { const S = p.frame().draw; S.quad([up[0][0], H[1] - 0.9, up[0][1]], [up[1][0], H[1] - 0.9, up[1][1]], [up[2][0], H[1] - 0.9, up[2][1]], [up[3][0], H[1] - 0.9, up[3][1]], 0x3f4041, 0, true); }
  each(p, up, (S, l, i) => {
    const t = l / 2, lo = H[1] + 0.5, top = H[2] - 1.5;
    if (i === 0) { p.board(5.6, 3.9, (c, W, Y) => { box(c, 0, 0, W, Y, '#1f4f8f'); c.strokeStyle = '#7fd0d8'; c.lineWidth = Y * 0.045; for (const r of [0.13, 0.2, 0.27]) { c.beginPath(); c.moveTo(W / 2 - W * r, Y * 0.56); c.quadraticCurveTo(W / 2 - W * r * 0.3, Y * (0.5 - r * 1.5), W / 2, Y * (0.48 - r * 1.3)); c.quadraticCurveTo(W / 2 + W * r * 0.3, Y * (0.5 - r * 1.5), W / 2 + W * r, Y * 0.56); c.stroke(); } write(c, 'CLIMBING', W / 2, Y * 0.72, W * 0.84, Y * 0.2, '#ffffff', { lit: true }); write(c, 'YOGA AND FITNESS', W / 2, Y * 0.89, W * 0.6, Y * 0.08, '#ffffff', { lit: true }); }, 0.12, 18.2, -t + 4.6, { on: true, px: 48 }); panes(S, -t + 2, -t + 5.4, lo, 15.6, 1, 2); return; }
    if (i === 2) { panes(S, -t + 1, t - 1, lo, top, 3, 4); return; } if (i !== 1) return;
    panes(S, t - 8.4, t - 1.4, lo, top, 4, 12); panes(S, t - 25, t - 8.4, top - 1.3, top, 1, 13); folds(S, t - 25, t - 8.4, lo, top - 1.4); panes(S, -t + 1.2, t - 25, lo, top, 4, 14); words(p, 'BANK', 0.12, H[2] - 0.75, t - 5, 3.4, 0.9, '#eaf2f8', '#5a5b5d');
  });
  // Rails of glass and iron around the two terraces.
  p.frame(); const S = p.draw, q = ring([a, [-597.2, -2972], [-630.6, -3006], b]); { const [u, v] = [q[0], q[1]], at = (t: number) => [u[0] + (v[0] - u[0]) * t - 0.3, u[1] + (v[1] - u[1]) * t]; const [x0, z0] = at(0.01), [x1, z1] = at(0.98); S.quad([x0, H[0], z0], [x1, H[0], z1], [x1, H[0] + 1.1, z1], [x0, H[0] + 1.1, z0], 0xa9c0c4, M.GLASS, true); S.beam([x0, H[0] + 1.12, z0], [x1, H[0] + 1.12, z1], 0.06, 0xb9bfc0); p.fence(x0, z0, x1, z1, H[0], H[0] + 1.1); }
  { const [u, v] = [q[2], q[3]], l = Math.hypot(v[0] - u[0], v[1] - u[1]); p.frame((u[0] + v[0]) / 2, 0, (u[1] + v[1]) / 2 + 0.3, Math.PI / 2); iron(p.draw, 0, -l / 2, l / 2, H[1], 1.1); p.frame(); p.fence(u[0], u[1] + 0.3, v[0], v[1] + 0.3, H[1], H[1] + 1.1); }
}

/** 959 W Addison, across from the L stop: shirts and caps behind glass, green awnings with white letters around the corner, a painted wall on Sheffield. */
function shirts(k: Kit) {
  const goods = (z: number, w: number) => (c: CanvasRenderingContext2D, W: number, H: number) => { box(c, 0, 0, W, H, '#1f2528'); const n = Math.max(2, Math.round(w / 1.1)); for (let i = 0; i < n; i++) { const x = W * ((i + 0.5) / n), y = H * (i % 2 ? 0.42 : 0.14), s = (W / n) * 0.42; c.fillStyle = ['#24478f', '#f1ede2', '#b3262e', '#8f9aa0'][(i + Math.round(z)) & 3]; c.fillRect(x - s * 0.62, y, s * 1.24, H * 0.4); c.fillRect(x - s, y, s * 2, H * 0.14); } for (let i = 1; i < n; i += 2) box(c, (W * i) / n - 2, 0, 4, H, '#15181a'); };
  for (const [a, b, n] of [[[-310.94, -3016.93], [-348.58, -3016.31], 5], [[-348.58, -3016.31], [-348.41, -3000.62], 2]] as [XZ, XZ, number][]) {
    const p = k.wall(a[0], a[1], b[0], b[1]), D = p.draw, l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = (l - 1) / n;
    for (let j = 0; j < n; j++) { const z = l / 2 - 0.5 - w * (j + 0.5); if (n === 2 && j) { D.box(0.05, 2.15, z, 0.1, 4.3, w, 0x8c5f4a, M.BRICK, 'kb'); mural(p, { seed: 2, w: w - 0.8, h: 2.9, x: 0.14, y: 2, z }); continue; } D.box(0.06, 1.6, z, 0.12, 2.9, w - 0.5, BAR, 0, 'k'); p.board(w - 0.8, 2.3, goods(z, w), 0.13, 1.7, z, { px: 48 }); canopy(p, 0.06, z, w - 0.3, 2.85, 1, 1.2, 0x1f4f3a, 0.34, 0x18402f); const t = n === 2 || j === n - 1 ? 'WRIGLEYVILLE SPORTS' : ['CAPS', 'JERSEYS', 'FLAGS', 'GIFTS'][j]; p.board(Math.min(w - 0.8, t.length * 0.45), 0.62, (c, W, H) => { box(c, 0, 0, W, H, '#1f4f3a'); write(c, t, W / 2, H / 2, W * 0.96, H * 0.84, '#ffffff', { lit: true }); }, 0.72, 3.39, z, { lean: 0.87, px: 90 }); }
  }
}

export function addison(g: Game) {
  clearWall(g, -310.94, -3016.93, -348.58, -3016.31, 6, { furniture: false }); clearWall(g, -348.58, -3016.31, -348.41, -3000.62, 6, { furniture: false }); group(g, 'w:shirts', -332, -3010, 150, shirts);
  clear(g, -596.4, -2988.2, 4, { trees: false, furniture: false, buildings: true }); g.world.clearing([[-586, -3018], [-641, -3018], [-641, -3006], [-589, -3007]], { trees: true, furniture: false, cars: false });
  for (const x of [-602, -611.5, -628]) g.world.plant(x, -3010.6, 4.6, 1.1);
  group(g, 'w:climbing', -614, -2990, 'chunk', climbing);
}
