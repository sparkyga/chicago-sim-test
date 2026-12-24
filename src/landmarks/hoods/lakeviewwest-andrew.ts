import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import { clearWall, clear, group, type Kit, type Place } from '../exteriors/kit';
import { bar, cross, flat, roofed, square } from '../exteriors/roofs';
import { light } from '../exteriors/windows';
import { scroll, spanish } from './lakeviewwest-gable';
import * as P from './parts';

/** St. Andrew, 3546 North Paulina Street, after photos of 1913 and today: two square bell towers of light red brick with balconies and wide roofs on brackets, a front between them that ends in a bow,
 *  a wheel of stone over two arched doors, three saints on pillars; toward Addison Street a second small gable, tall arched windows between piers. */
const B = M.BRICK, CUT = M.CONCRETE, Q = Math.PI / 2, BR = 0x966858, DEEP = 0x7f5648, STONE = 0xb9ab90, COPPER = 0x3f5d50, ROOF = 0x6a5244, H = 22.6, L = 60.4, W = 10.6, EAVES = 10.4;
const face = (S: Shape, x: number, z0: number, z1: number, y0: number, y1: number, c: number, m = 0) => S.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], c, m);
/** Rings of brick round an arch, each a little deeper. */
function rings(S: Shape, x: number, z: number, r: number, sp: number, n: number, foot = 0, t = 0.26) { for (let k = 0; k < n; k++) { const a0 = r + k * t, d = x + 0.05 + k * 0.06, N = 12, c = k % 2 ? DEEP : BR, q = (a: number, e: number) => [d, sp + Math.sin(a) * e, z + Math.cos(a) * e]; for (let i = 0; i < N; i++) S.quad(q((Math.PI * i) / N, a0), q((Math.PI * i) / N, a0 + t), q((Math.PI * (i + 1)) / N, a0 + t), q((Math.PI * (i + 1)) / N, a0), c, B); for (const s of [1, -1]) face(S, d, Math.min(z + s * a0, z + s * (a0 + t)), Math.max(z + s * a0, z + s * (a0 + t)), foot, sp, c, B); } }
const slit = (S: Shape, y: number, z: number, w = 0.75, h = 1.9) => { win(S, 0.02, y, z, w, h, { arch: true, cols: 1, rows: 2, frame: 0x33302c, trim: STONE, lit: z > 0 }); S.box(0.09, y + h + 0.16, z, 0.16, 0.3, 0.3, STONE, CUT, 'k'); };

function tower(p: Place, z: number) {
  const S = p.draw, w = 6.1, x = -w / 2; p.box(x, H / 2 - 0.5, z, w, H + 1, w, BR, B, 'tb'); S.box(x, 0.3, z, w + 0.3, 1.8, w + 0.3, STONE, CUT, 'b'); p.block([[x - w / 2, z - w / 2], [x + w / 2, z - w / 2], [x + w / 2, z + w / 2], [x - w / 2, z + w / 2]], -1, H);
  for (let i = 0; i < 4; i++) { const a = i * Q; p.frame(x + (Math.cos(a) * w) / 2, 0, z - (Math.sin(a) * w) / 2, a);
    if (i !== 2) { slit(S, 5, 0); slit(S, 10.8, 0); }
    // Three arches, the balcony on five brackets, more brackets under the roof.
    for (const u of [-1, 0, 1]) { win(S, 0.02, 17.6, u, 0.66, 2.7, { arch: true, cols: 1, rows: 1, frame: 0x2a2724, sill: false, glass: 0x1f2224 }); }
    S.box(0.4, 16.5, 0, 0.8, 0.24, 3.9, STONE, CUT); S.box(0.72, 17.5, 0, 0.2, 0.18, 3.9, STONE, CUT); for (const u of [-1.85, 1.85]) S.box(0.6, 17, u, 0.4, 1, 0.24, STONE, CUT, 'b'); for (let j = 0; j < 8; j++) face(S, 0.72, -1.55 + j * 0.443 - 0.09, -1.55 + j * 0.443 + 0.09, 16.6, 17.42, STONE, CUT); for (const u of [-1.6, -0.8, 0, 0.8, 1.6]) S.box(0.26, 16.05, u, 0.52, 0.66, 0.26, STONE, CUT, 'k');
    S.box(0.1, 21.2, 0, 0.24, 0.24, w + 0.2, STONE, CUT, 'k'); S.box(0.14, 22.35, 0, 0.3, 0.3, w + 0.3, COPPER, 0, 'k'); for (let j = 0; j < 11; j++) S.box(0.52, 22.35, -w / 2 + 0.05 + (w * j) / 10, 1.05, 0.34, 0.18, COPPER, 0, 'k'); }
  p.frame(); S.box(x, H + 0.05, z, w + 2.7, 0.22, w + 2.7, 0x37503f); square(S, x, z, H + 0.16, H + 2.1, w / 2 + 1.35, 0.1, 0x4a5a50, M.SHINGLE); cross(S, x, z, H + 2, 1.7, STONE, CUT, Q); p.bump(x - 3.6, x + 3.6, z - 3.6, z + 3.6, H, H + 0.8);
}
/** A saint under a small roof, on a pillar taller than a man. */
function saint(p: Place, x: number, z: number, c: number) { const S = p.draw; S.box(x, 1.3, z, 0.9, 3.6, 0.9, STONE, CUT, 'b'); S.box(x, 3.15, z, 1.05, 0.24, 1.05, STONE, CUT); S.cyl(x, z, 3.27, 4.5, 0.3, 0.19, 8, c, CUT); S.ball(x, 4.72, z, 0.15, 0.2, 0.15, 7, c, CUT); for (const s of [1, -1]) bar(S, [x + 0.05, 4.35, z + s * 0.2], [x + 0.24, 3.95, z + s * 0.1], 0.12, c, CUT); S.box(x - 0.32, 4.1, z, 0.12, 1.8, 0.7, STONE, CUT); S.cyl(x, z, 5.05, 5.25, 0.5, 0.5, 8, STONE, CUT); S.cyl(x, z, 5.25, 5.85, 0.42, 0.06, 8, STONE, CUT); p.post(x, z, 0.5, -0.5, 5.4); }

function church(k: Kit) {
  const p = k.wall(-1779.2, -2961.44, -1779.51, -2982.91, 6.5), S = p.draw, m = 7.75, r = 4.75, X = -1.5; tower(p, m); tower(p, -m);
  // Between the towers.
  p.block([[-7, -r], [X, -r], [X, r], [-7, r]], -1, 15); p.frame(X, 0, 0); { const doors = [2.35, -2.35]; face(S, 0, -r, r, 0, 14.4, BR, B); scroll(S, 0, 14.4, 0, r, spanish(r, 3.9), BR, B, STONE, 0.7); S.box(-0.3, 18.5, 0, 0.7, 0.5, 0.9, STONE, CUT, 'b'); cross(S, -0.3, 0, 18.7, 1.7, STONE, CUT, Q);
    for (const z of doors) { const R = 1.5, sp = 3.4; face(S, 0.03, z - R, z + R, 0, sp, 0x3a2a22); for (const s of [1, -1]) win(S, 0.05, 0.45, z + s * 0.68, 1.2, 2.5, { cols: 1, rows: 2, frame: 0x5a3a28, sill: false, lit: true }); S.box(0.1, sp, z, 0.2, 0.24, R * 2, STONE, CUT, 'k'); const N = 12; for (let i = 0; i < N; i++) { const a = (Math.PI * i) / N, b = (Math.PI * (i + 1)) / N, c = [0.05, sp, z]; S.quad(c, c, [0.05, sp + Math.sin(b) * R, z + Math.cos(b) * R], [0.05, sp + Math.sin(a) * R, z + Math.cos(a) * R], 0x5a3b2a, M.TAIL); } for (const a of [0.8, 1.57, 2.34]) S.beam([0.09, sp, z], [0.09, sp + Math.sin(a) * R, z + Math.cos(a) * R], 0.09, STONE); S.box(0.09, sp + 0.75, z, 0.06, 0.09, 2.4, STONE, 0, 'k'); rings(S, 0, z, R, sp, 3, 0.3); for (const a of [0.75, 1.57, 2.39]) S.box(0.2, sp + Math.sin(a) * (R + 0.62), z + Math.cos(a) * (R + 0.62), 0.3, 0.55, 0.42, STONE, CUT, 'k'); }
    for (const z of [2.35, -2.35]) slit(S, 7, z, 0.7, 1.6); slit(S, 14.5, 0, 0.55, 1.7);
    // The wheel: a ring of stone, twelve spokes with round ends, four keystones.
    const y = 11.1, R = 2; S.disc(0.05, y, 0, R + 0.6, 28, DEEP, B); S.disc(0.09, y, 0, R + 0.22, 28, STONE, CUT); S.disc(0.11, y, 0, R, 28, 0x24384c, M.TAIL); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); S.beam([0.16, y + s * 0.5, c * 0.5], [0.16, y + s * R, c * R], 0.12, STONE, CUT); const b = a + Math.PI / 12; S.disc(0.13, y + Math.sin(b) * (R - 0.34), Math.cos(b) * (R - 0.34), 0.34, 9, 0x31506b, M.TAIL); } S.disc(0.17, y, 0, 0.58, 14, STONE, CUT); S.disc(0.19, y, 0, 0.42, 14, 0x583c20, M.TAIL); for (let i = 0; i < 4; i++) { const a = i * Q; S.box(0.14, y + Math.sin(a) * (R + 0.55), Math.cos(a) * (R + 0.55), 0.26, i % 2 ? 0.75 : 0.45, i % 2 ? 0.45 : 0.75, STONE, CUT, 'k'); }
  } p.frame(); flat(S, [[-7, -r], [-7, r], [X, r], [X, -r]], 14.4, 0x77706a, CUT); face(S, -7, -r, r, 9, 14.4, BR, B); S.quad([-7, 9, -r], [-7, 9, r], [-7, 14.4, r], [-7, 14.4, -r], BR, B);
  // Steps down to Paulina Street, the saints at their corners.
  for (let i = 0; i < 4; i++) S.box(X + 1.1 + i * 0.36, 0.38 - i * 0.12, 0, 2.3, 0.14, 9.3, 0xb3a995, CUT, 'b'); p.bump(X, 1.2, -4.6, 4.6, -0.7, 0.42); saint(p, 0.6, 0, 0xcfc6b2); saint(p, 0.7, 5.2, 0xc7bda8); saint(p, 0.7, -5.2, 0xc7bda8);
  for (let i = 0; i < 5; i++) for (const z of [-3.2, 0, 3.2]) { const q = (x: number, v: number) => [x, p.under(x, v) + 0.035, v], a = 1.1 + i * 1.6; S.quad(q(a, z + 1.6), q(a + 1.6, z + 1.6), q(a + 1.6, z - 1.6), q(a, z - 1.6), 0xb7b0a2, CUT, true); }
  // The long house: seen from Addison Street, -z.
  const x0 = -L, x1 = -5.5, half = W - 0.75; p.block([[x0, -half], [x1, -half], [x1, half], [x0, half]], -1, EAVES); roofed(p, [x0, 0], [x1, 0], half, EAVES, EAVES + 4.2, ROOF, M.SHINGLE, { wall: BR, wallCode: B, over: 0.45 }); S.quad([x0, -1, -half], [x0, -1, half], [x0, EAVES, half], [x0, EAVES, -half], BR, B);
  for (const s of [1, -1] as const) { const l = x1 - x0, c = (x0 + x1) / 2; p.frame(c, 0, s * half, -s * Q); const e = l / 2; // `t`: metres from the tower
    const Z = (t: number) => (s > 0 ? -(e - t) : e - t); face(S, 0, -e, e, -1, EAVES, BR, B); S.box(0.08, 0.3, 0, 0.2, 1.6, l, STONE, CUT, 'k'); S.box(0.14, EAVES - 0.2, 0, 0.34, 0.4, l, COPPER, 0, 'k'); S.box(0.05, 8.1, 0, 0.12, 0.2, l, STONE, CUT, 'k');
    for (const t of [3.4, 7, 10.6, 14.2, 28.6, 32.2, 35.8, 39.4]) { const z = Z(t); light(S, 0.02, 2.7, z, 1.5, 4.3, { trim: STONE, tone: Math.round(t) }); for (const u of [-0.75, 0, 0.75]) win(S, 0.02, 8.5, z + u, 0.42, 0.85, { cols: 1, rows: 1, frame: 0x33302c, sill: false }); for (const u of [-1.8, 1.8]) { S.box(0.26, 3.4, z + u, 0.52, 8.6, 0.5, BR, B, 'kb'); S.quad([0.52, 7.7, z + u + 0.25], [0.52, 7.7, z + u - 0.25], [0, 8.6, z + u - 0.25], [0, 8.6, z + u + 0.25], STONE, CUT); } }
    // The small gable halfway: a tall window with a wheel over it.
    const g = Z(21.4), w = 4.3; p.bump(0, 0.9, g - w, g + w, -1, EAVES + 1); S.box(0.45, (EAVES + 1.2) / 2 - 0.5, g, 0.9, EAVES + 2.2, w * 2, BR, B, 'ktb'); scroll(S, 0.9, EAVES + 1.2, g, w, spanish(w, 3.7), BR, B, STONE, 0.9); light(S, 0.92, 2.2, g, 3.1, 6.6, { trim: STONE, tone: 2 }); S.disc(0.95, 10.9, g, 1.05, 18, STONE, CUT); S.disc(0.97, 10.9, g, 0.8, 18, 0x31506b, M.TAIL); cross(S, 0.4, g, EAVES + 5, 1.4, STONE, CUT, Q); }
  p.frame();
  // The apse end is lower and has a gable of its own toward Addison Street.
  p.frame(-49.5, 0, -half, Q); S.box(0.5, 4.5, 0, 1, 11, 8, BR, B, 'ktb'); scroll(S, 1, 10, 0, 4, (u) => 2.6 * (1 - Math.abs(u) / 4), BR, B, STONE, 1); win(S, 1.02, 2, 0, 2.6, 6, { arch: true, cols: 3, rows: 4, frame: STONE, trim: STONE, glass: 0x24384c, lit: true }); p.bump(0, 1, -4, 4, -1, 10); p.frame();
}
function yard(k: Kit) {
  const s = k.wall(-1829.7, -3008.92, -1798, -3009.43); P.portal(s, { doors: 2, name: 'SAINT ANDREW SCHOOL', trim: P.SAND, arch: 'round', steps: 0.5 }); P.flagpole(k.at(-1793.5, -3003.4), { flag: 'us', h: 9 }); P.parishSign(k.at(-1775.2, -2985.5, 0.6), { name: 'SAINT ANDREW', lines: ['CATHOLIC PARISH', 'FOUNDED 1894'] });
}
export function andrew(g: Game) {
  g.world.clearing([[-1814, -2974], [-1805, -2974], [-1805, -2965], [-1814, -2965]], { trees: false, furniture: false, cars: false, buildings: true }); g.world.clearing([[-1782, -2959], [-1771.5, -2959], [-1771.5, -2985], [-1782, -2985]], { cars: false, furniture: false });
  group(g, 'standrewchurch', -1806, -2972, 'chunk', church); clear(g, -1793.5, -3003.4, 2.5); clear(g, -1775.2, -2985.5, 2.5); clearWall(g, -1818, -3009.1, -1810, -3009.2, 5); group(g, 'standrew', -1805, -3000, 260, yard);
}
