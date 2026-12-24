import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { corbels, fill, lancet, planks, ring } from '../exteriors/arches';
import { clocks, dial } from '../exteriors/clock';
import { group, type Kit, type Place } from '../exteriors/kit';
import { cross, flat, pitched, square, stage, walls, type XZ } from '../exteriors/roofs';
import { arched, ledge } from './northcenter-parts';

/** St. Benedict Church at Irving Park Road and Leavitt Street, 1918, after photos: red-brown brick with bands of white stone, round arches, a gable with little arches climbing under a
 *  green copper edge, a stone porch over the middle door, a round side chapel on the right, and on the left the clock tower with a gilded cross. In the frame of the front +x is north
 *  and +z east. The mapped house is left out, all of it is drawn here. */
const B = M.BRICK, CUT = M.CONCRETE, ROOF = M.SHINGLE, Q = Math.PI / 2, brick = 0x92604f, deep = 0x784d40, st = 0xd9d1c1, dim = 0xb8ae9e, slate = 0x686d73, copper = 0x4d8d74, pane = 0x4d6672, gold = 0xd9a93a;
const place = (k: Kit) => k.wall(-2797.26, -3768.08, -2824.6, -3768.33);
/** Middle of the front, half its width, eaves and ridge; middle and half width of the tower. */
const C = -3.6, W = 7.6, E = 16, R = 23.4, TX = -4.05, TZ = 9.7, T = 4;

/** Two round-headed windows side by side with white stones at their springing. */
function pair(D: Shape, x: number, y: number, z: number, w: number, h: number, gap = 0.75) { for (const s of [1, -1]) { arched(D, x, y, z + s * gap, w, h, 0.14, deep, pane, false); ledge(D, y + h - w / 2, z + s * (gap + w / 2 + 0.28), 0.3, 0.3, 0.14, st, x); } ledge(D, y + h - w / 2, z, gap * 2 - w - 0.26, 0.3, 0.14, st, x); ledge(D, y - 0.12, z, gap * 2 + w + 0.5, 0.24, 0.24, st, x); }
/** Gallery of small arches on short white columns, from z0 to z1. */
function gallery(D: Shape, x: number, y: number, z0: number, z1: number, h: number, step = 0.95) { const n = Math.max(1, Math.round((z1 - z0) / step)), c = (z1 - z0) / n; for (let i = 0; i < n; i++) fill(D, x + 0.02, y, z0 + c * (i + 0.5), c * 0.34, h - c * 0.4, i % 2 ? pane : 0x5a3930, i % 2 ? M.GLASS : 0, 5); for (let i = 0; i <= n; i++) { D.box(x + 0.1, y + (h - c * 0.45) / 2, z0 + c * i, 0.2, h - c * 0.45, 0.17, st, CUT, 'ktb'); D.box(x + 0.12, y + h - c * 0.36, z0 + c * i, 0.24, 0.2, 0.3, st, CUT, 'kt'); } }
const belt = (D: Shape, x: number, y: number, z: number, l: number, h = 0.3, d = 0.22) => D.box(x + d / 2, y, z, d, h, l + d * 2, st, CUT, 'k');

function tower(k: Kit) {
  const p = place(k), D = p.draw, f: { x: number; y: number; z: number; a: number; r: number }[] = [], ringOf = (h: number): XZ[] => [[TX + h, TZ + h], [TX + h, TZ - h], [TX - h, TZ - h], [TX - h, TZ + h]];
  walls(D, ringOf(T), -0.6, 26.6, brick, B); p.block(ringOf(T), -0.6, 26.6); p.block(ringOf(3.1), 26.6, 33); flat(D, ringOf(T), 26.6, st, CUT); walls(D, ringOf(3.05), 26.6, 33.2, brick, B); flat(D, ringOf(3.05), 33.2, slate);
  for (let i = 0; i < 4; i++) {
    const S = p.frame(TX, 0, TZ, i * Q).draw, x = T, lit = i !== 2;
    S.box(x + 0.1, 0.75, 0, 0.2, 2.6, T * 2 + 0.4, brick, B, 'kb'); belt(S, x, 2, 0, T * 2, 0.36, 0.3);
    for (const s of [1, -1]) { S.box(x + 0.09, 14.2, s * 2.95, 0.18, 24.6, 2.1, brick, B, 'kb'); for (const [y, h] of [[8.9, 6.6], [20, 4]]) fill(S, x + 0.2, y, s * 2.95, 0.42, h - 0.42, deep, B, 8); S.box(x + 0.24, 8.8, s * 2.95, 0.14, 0.18, 1.2, st, CUT, 'k'); S.box(x + 0.24, 19.9, s * 2.95, 0.14, 0.18, 1.2, st, CUT, 'k'); }
    pair(S, x, 3.7, 0, 1.0, 3.1);
    belt(S, x, 8.15, 0, T * 2, 0.34, 0.34); if (lit) gallery(S, x, 8.4, -1.7, 1.7, 1.7); belt(S, x, 10.35, 0, 3.6, 0.22);
    pair(S, x, 11.7, 0, 0.95, 2.9);
    belt(S, x, 16.2, 0, T * 2, 0.3, 0.32); S.box(x + 0.08, 17.55, 0, 0.16, 2.3, 2.3, st, CUT, 'k'); S.disc(x + 0.2, 17.55, 0, 0.82, 16, dim, CUT); S.disc(x + 0.22, 17.55, 0, 0.68, 16, pane, M.GLASS); belt(S, x, 18.95, 0, T * 2, 0.3, 0.36);
    pair(S, x, 20.2, 0, 0.8, 2.5, 0.62); ring(S, x, 20.2, 0, 1.25, 0.22, 2.2, 0.14, deep, B, { n: 10, jambs: false });
    belt(S, x, 24.4, 0, T * 2, 0.26, 0.32); gallery(S, x, 24.6, -2.9, 2.9, 1.5, 0.9); belt(S, x, 26.4, 0, T * 2, 0.42, 0.42);
    // Belfry: louvres under a clock, a stone arch over both, a small gable.
    const b = 3.05; fill(S, b + 0.05, 27.3, 0, 1.25, 4.4, st, CUT, 12); for (const s of [1, -1]) { S.box(b + 0.1, 29, s * 0.52, 0.08, 3.3, 0.78, 0x6d7f78, M.LOUVER, 'k'); S.cyl(b + 0.2, s * 1.35, 27.1, 31.4, 0.13, 0.13, 7, st, CUT); }
    ring(S, b, 27.3, 0, 1.25, 0.3, 4.4, 0.24, st, CUT, { n: 12, jambs: false }); p.board(1.7, 1.7, dial(true), b + 0.14, 31.75, 0, { on: true, key: 'dial', px: 64, cut: true });
    const [X, Y, Z] = p.world(TX + Math.cos(i * Q) * (b + 0.14), 31.75, TZ - Math.sin(i * Q) * (b + 0.14)); f.push({ x: X, y: Y, z: Z, a: p.a + i * Q, r: 0.8 });
    pitched(S, [b + 0.1, 0], [0.5, 0], 1.9, 33.1, 34.9, slate, ROOF, { wall: brick, wallCode: B }); for (const s of [1, -1]) S.beam([b + 0.16, 33.05, s * 2], [b + 0.16, 34.98, 0], 0.26, st, CUT);
  }
  p.frame();
  // Corner turrets in two steps beside the belfry, each with a pointed stone cap.
  for (const i of [1, -1]) for (const j of [1, -1]) { const x = TX + i * 3.15, z = TZ + j * 3.15; for (const [h, y0, y1, r] of [[0.72, 26.6, 29.2, 0], [0.55, 29.2, 32.2, 0.18]]) { D.box(x - i * r, (y0 + y1) / 2, z - j * r, h * 2, y1 - y0, h * 2, brick, B, 'tb'); square(D, x - i * r, z - j * r, y1 - 0.1, y1 + 0.2, h + 0.12, h + 0.12, st, CUT, 0, true); square(D, x - i * r, z - j * r, y1 + 0.2, y1 + 1.3, h + 0.05, 0.05, st, CUT); } }
  // The lantern with eight sides, its roof, the gilded cross.
  stage(D, TX, TZ, 33.2, 35.9, 2.5, 2.4, 8, brick, B, { turn: Math.PI / 8 }); stage(D, TX, TZ, 35.8, 36.1, 2.65, 2.75, 8, st, CUT, { turn: Math.PI / 8, cap: true }); stage(D, TX, TZ, 36.1, 39.3, 2.7, 0.3, 8, slate, ROOF, { turn: Math.PI / 8 });
  for (let i = 0; i < 8; i++) { const S = p.frame(TX, 0, TZ, (i * Math.PI) / 4).draw; lancet(S, 2.24, 34.4, 0, 0.55, 1.2, { trim: st, band: 0.16, glass: pane, bars: 0, sill: false, n: 6 }); if (i % 2 === 0) continue; pitched(S, [2.35, 0], [0.9, 0], 0.85, 36, 36.9, slate, ROOF, { wall: st, wallCode: CUT }); }
  p.frame(); stage(D, TX, TZ, 39.2, 39.6, 0.42, 0.42, 8, gold, M.METAL, { cap: true }); D.ball(TX, 39.95, TZ, 0.42, 0.42, 0.42, 8, gold, M.METAL); cross(D, TX, TZ, 40.3, 2.5, gold, M.METAL, Q);
  clocks(k, f);
}

/** The gable front: portal, great window, galleries. */
function front(p: Place) {
  const D = p.draw, S = p.frame(0, 0, C).draw;
  S.box(0.1, 0.7, 0, 0.2, 2.6, W * 2, brick, B, 'kb'); belt(S, 0, 2, 0, W * 2 - 0.4, 0.3); belt(S, 0, 9.3, 0, W * 2 - 0.4, 0.3); belt(S, 0, 11.35, 0, W * 2 - 0.4, 0.42); belt(S, 0, E - 0.5, 0, W * 2 - 0.4, 0.3);
  for (const s of [1, -1]) {
    S.box(0.12, 8, s * (W - 0.75), 0.24, 16, 1.5, brick, B, 'kb'); gallery(S, 0, 9.5, Math.min(s * 3.1, s * 6.7), Math.max(s * 3.1, s * 6.7), 1.65, 0.9);
    // Tall window between two columns, teeth of brick under the string course.
    lancet(S, 0, 11.7, s * 4.7, 1.15, 3, { trim: st, band: 0.16, glass: pane, bars: 3 }); for (const e of [0.95, -0.95]) { S.cyl(0.16, s * 4.7 + e, 11.6, 13.7, 0.11, 0.11, 7, st, CUT); S.box(0.16, 13.8, s * 4.7 + e, 0.32, 0.26, 0.34, st, CUT, 'k'); }
    corbels(S, 0, 15, Math.min(s * 3.2, s * 6.7), Math.max(s * 3.2, s * 6.7), brick, B, { step: 0.6, h: 0.5 });
    // Side door: planks under a glazed arch, in three rings of stone with columns.
    const z = s * 5.05, y = 1.55; fill(S, 0.03, y, z, 1.45, 3.75, dim, CUT); planks(S, 0.05, y, z, 1.02, 3.2, 0x43332c); fill(S, 0.1, y + 3.4, z, 1.0, 0.35, pane, M.GLASS, 8); S.box(0.14, y + 3.3, z, 0.16, 0.22, 2.2, st, CUT, 'k'); S.box(0.16, y + 4, z, 0.1, 1.1, 0.12, st, CUT, 'k');
    ring(S, 0, y, z, 1.05, 0.28, 3.75, 0.2, st, CUT); ring(S, 0, y, z, 1.4, 0.36, 3.75, 0.36, st, CUT, { jambs: false }); for (const e of [1.25, 1.62]) for (const q of [1, -1]) { S.cyl(0.26, z + q * e, y, y + 3.4, 0.13, 0.13, 8, st, CUT); S.box(0.26, y + 3.58, z + q * e, 0.38, 0.36, 0.36, st, CUT, 'k'); }
    // Little arches climbing under the coping.
    const pitch = (R - E) / W; for (let i = 0; i < 7; i++) { const v = 0.55 + i * 0.98, y1 = R - pitch * v - 1.5; fill(S, 0.03, y1 - 0.5, s * v, 0.3, 0.75, deep, B, 6); S.cyl(0.14, s * (v + 0.49), y1 - 0.75, y1 + 0.1, 0.09, 0.09, 6, st, CUT); S.box(0.14, y1 + 0.2, s * (v + 0.49), 0.28, 0.2, 0.3, st, CUT, 'k'); }
    S.beam([0.12, E - 0.35, s * (W + 0.35)], [0.12, R + 0.12, 0], 0.42, st, CUT); S.beam([0.2, E - 0.1, s * (W + 0.5)], [0.2, R + 0.42, 0], 0.2, copper); S.box(0.1, E - 0.35, s * (W - 0.1), 0.5, 0.7, 0.9, st, CUT, 'k');
  }
  S.disc(0.06, 20.3, 0, 0.62, 14, deep, B); S.disc(0.09, 20.3, 0, 0.42, 14, pane, M.GLASS);
  // The great window: four lights and three roses in white stone, columns at its sides.
  const y = 13.6; fill(S, 0.03, y, 0, 2.15, 2.4, st, CUT, 16); ring(S, 0, y, 0, 2.15, 0.5, 2.4, 0.26, st, CUT, { n: 16 }); ring(S, 0, y, 0, 2.6, 0.24, 2.4, 0.16, dim, CUT, { n: 16, jambs: false });
  for (const e of [-1.5, -0.5, 0.5, 1.5]) lancet(S, 0.02, y + 0.2, e, 0.72, 1.95, { trim: st, band: 0.08, glass: pane, bars: 1, sill: false, n: 6 }); for (const [e, h, r] of [[0, 3.3, 0.6], [-1.15, 2.9, 0.45], [1.15, 2.9, 0.45]]) { S.disc(0.07, y + h, e, r, 14, dim, CUT); S.disc(0.09, y + h, e, r * 0.82, 14, pane, M.GLASS); }
  // The porch: a stone gable on four columns, a carved field over the door.
  const g = 1.7; p.block([[0, C + 3], [g, C + 3], [g, C + 1.7], [0, C + 1.7]], 0, 11); p.block([[0, C - 1.7], [g, C - 1.7], [g, C - 3], [0, C - 3]], 0, 11);
  for (const s of [1, -1]) { S.box(g / 2, 4.9, s * 2.4, g, 7, 1.2, brick, B, 'kb'); S.box(g / 2, 1.0, s * 2.4, g + 0.2, 1.3, 1.4, st, CUT, 'kb'); S.box(g / 2, 8.5, s * 2.4, g + 0.24, 0.34, 1.5, st, CUT, 'k'); for (const e of [2.0, 2.8]) { S.cyl(g + 0.16, s * e, 1.6, 7.7, 0.16, 0.15, 8, st, CUT); S.box(g + 0.16, 7.95, s * e, 0.44, 0.5, 0.42, st, CUT); } S.box(g / 2, 10.2, s * 2.4, g, 3.1, 1.2, st, CUT, 'kb'); square(S, g - 0.5, s * 2.5, 11.7, 12.9, 0.42, 0.42, st, CUT); square(S, g - 0.5, s * 2.5, 12.9, 13.9, 0.5, 0.04, st, CUT); }
  fill(S, 0.05, 1.55, 0, 1.8, 7, st, CUT, 14); planks(S, 0.08, 1.55, 0, 1.15, 3.7, 0x43332c); S.box(0.16, 5.4, 0, 0.24, 0.26, 3.4, st, CUT, 'k'); fill(S, 0.09, 5.5, 0, 0.95, 0, pane, M.GLASS, 8); ring(S, 0, 5.5, 0, 1.0, 0.4, 0, 0.3, dim, CUT, { jambs: false });
  p.board(2.9, 1.7, (c, w, h) => { c.fillStyle = '#d3cabb'; c.fillRect(0, 0, w, h); c.strokeStyle = c.fillStyle = '#978d7e'; c.lineWidth = h * 0.02; for (const e of [-1, 1]) { c.fillRect(w / 2 + e * w * 0.3 - w * 0.012, h * 0.45, w * 0.024, h * 0.4); for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(w / 2 + e * w * 0.3 + Math.cos(i * 2.4) * w * 0.07, h * 0.38 + Math.sin(i * 2.4) * h * 0.14, h * 0.07, 0, 7); c.stroke(); } } c.fillRect(w * 0.08, h * 0.86, w * 0.84, h * 0.03); c.fillStyle = '#ece5d8'; c.beginPath(); c.arc(w / 2, h * 0.24, h * 0.08, 0, 7); c.fill(); c.beginPath(); c.moveTo(w * 0.46, h * 0.34); c.lineTo(w * 0.54, h * 0.34); c.lineTo(w * 0.565, h * 0.86); c.lineTo(w * 0.435, h * 0.86); c.closePath(); c.fill(); c.stroke(); }, 0.3, 7.75, 0, { on: true, px: 60 });
  ring(S, g - 0.3, 8.4, 0, 1.8, 0.62, 0, 0.42, st, CUT, { n: 16, jambs: false }); ring(S, 0.1, 8.4, 0, 1.8, 0.1, 0, g - 0.3, dim, CUT, { n: 14, jambs: false });
  { const N = 14, r = 1.85, x = g; for (let i = 0; i < N; i++) { const a = (Math.PI * i) / N, b = (Math.PI * (i + 1)) / N, q = (t: number): [number, number] => [8.4 + Math.sin(t) * r, Math.cos(t) * r], [ya, za] = q(a), [yb, zb] = q(b), top = (z: number) => 13.9 - Math.abs(z) * 0.86; S.quad([x, ya, za], [x, yb, zb], [x, top(zb), zb], [x, top(za), za], st, CUT); } for (const s of [1, -1]) S.quad([x, 11.6, s > 0 ? 3 : -1.85], [x, 11.6, s > 0 ? 1.85 : -3], [x, s > 0 ? 12.3 : 11.6, s > 0 ? 1.85 : -3], [x, s > 0 ? 11.6 : 12.3, s > 0 ? 3 : -1.85], st, CUT); }
  for (const s of [1, -1]) { S.quad([0, 11.5, s * 3.15], [g + 0.25, 11.5, s * 3.15], [g + 0.25, 14.2, 0], [0, 14.2, 0], st, CUT, true); S.beam([g + 0.1, 11.45, s * 3.15], [g + 0.1, 14.12, 0], 0.32, st, CUT); }
  cross(S, g, 0, 14.2, 1.5, st, CUT, Q); S.disc(g + 0.05, 12.3, 0, 0.42, 10, dim, CUT);
  // The stairs, with cheeks of brick under stone.
  p.stairs(4.3, 0, C, 1.7, 1.5, C, W * 2 - 1.6, 0xc8c0b2, CUT); p.floor(-0.1, C - W + 0.8, 1.72, C + W - 0.8, 1.52, 0xc8c0b2, CUT, 1.6);
  for (const s of [1, -1]) { p.box(2.2, 0.75, C + s * (W - 0.4), 4.2, 1.9, 0.8, brick, B, 'b'); D.box(2.2, 1.78, C + s * (W - 0.4), 4.4, 0.18, 1, st, CUT); p.rail(4.2, 0, C + s * 3.4, 1.8, 1.5, C + s * 3.4, 0.95, 0x24282a); }
}

function body(k: Kit) {
  const p = place(k), D = p.draw, box = (u0: number, u1: number, v0: number, v1: number, h: number, top = 0): XZ[] => { const r: XZ[] = [[u0, v1], [u0, v0], [u1, v0], [u1, v1]]; walls(D, r, -0.6, h, brick, B); p.block(r, -0.6, h); if (top) flat(D, r, h, top); return r; };
  const roof = (a: XZ, b: XZ, half: number, y0: number, y1: number, o = {}) => { pitched(p.frame().draw, a, b, half, y0, y1, slate, ROOF, { wall: brick, wallCode: B, over: 0.5, ...o }); p.slopes(a, b, half, y0, y1); };
  box(0, -58.6, C - W, C + W, E); roof([-0.05, C], [-58.6, C], W, E, R, { hipB: 7 });
  for (const s of [1, -1]) for (const y of [E - 0.25]) D.box(-29.5, y, C + s * (W + 0.5), 58, 0.22, 0.24, copper);
  // Aisles, the arms, and the rooms beside the choir.
  for (const [v0, v1] of [[C + W, 8.25], [-16.4, C - W]]) { const east = v0 > 0, o = east ? v1 : v0, i = east ? v0 : v1; box(-8.1, -29.4, v0, v1, 9); D.quad([-29.4, 9, o], [-8.1, 9, o], [-8.1, 11.4, i], [-29.4, 11.4, i], slate, ROOF, true); D.quad([-8.1, 9, v0], [-8.1, 9, v1], [-8.1, 11.4, i], [-8.1, 11.4, i], brick, B, true); }
  box(-29.4, -42, -19.6, 11.5, 13.4); roof([-35.7, 11.5], [-35.7, -19.6], 6.3, 13.4, 19.4);
  box(-42, -58.8, -18.8, 10.4, 9.5, 0x8d8880);
  for (const [v, a] of [[8.25, -Q], [-16.4, Q]]) { const S = p.frame(-18.7, 0, v, a).draw; for (const e of [-8, -4.4, 4.4, 8]) { arched(S, 0, 3.4, e, 1.2, 3.6, 0.18, st, pane); } belt(S, 0, 2, 0, 20.8, 0.3); belt(S, 0, 8.7, 0, 20.8, 0.3); for (const e of [-6.2, 6.2]) S.box(0.2, 4.4, e, 0.4, 8.6, 0.7, brick, B, 'kb'); }
  for (const s of [1, -1]) { const S = p.frame(-18.7, 0, C + s * W, -s * Q).draw; for (let e = -8; e <= 8; e += 4) pair(S, 0, 12, e, 0.8, 2.3, 0.6); corbels(S, 0, E - 0.75, -10, 10, brick, B, { step: 0.7, h: 0.45 }); }
  for (const [v, a] of [[11.5, -Q], [-19.6, Q]]) { const S = p.frame(-35.7, 0, v, a).draw; for (const y of [2, 13.2]) belt(S, 0, y, 0, 12.2, 0.32); fill(S, 0.03, 9, 0, 2, 3.2, st, CUT, 14); ring(S, 0, 9, 0, 2, 0.4, 3.2, 0.24, st, CUT, { n: 14 }); for (const e of [-1.25, 0, 1.25]) lancet(S, 0.02, 9.2, e, 0.95, e ? 2.9 : 4.2, { trim: st, band: 0.08, glass: pane, sill: false }); for (const e of [-3.8, -1.3, 1.3, 3.8]) arched(S, 0, 3.4, e, 1, 3.2, 0.18, st, pane); for (const s of [1, -1]) { S.box(0.14, 6.7, s * 5.6, 0.28, 13.4, 1.4, brick, B, 'kb'); S.beam([0.12, 13.1, s * 6.6], [0.12, 19.55, 0], 0.4, st, CUT); S.beam([0.2, 13.35, s * 6.7], [0.2, 19.85, 0], 0.2, copper); } cross(S, 0, 0, 19.7, 1.3, copper, 0, Q); }
  for (const [v, a] of [[10.4, -Q], [-18.8, Q]]) { const S = p.frame(-50.4, 0, v, a).draw; for (const e of [-6, -3, 0, 3, 6]) for (const y of [2.4, 6]) arched(S, 0, y, e, 1, 2.2, 0.18, st, pane); belt(S, 0, 9.4, 0, 16.4, 0.3); belt(S, 0, 1.5, 0, 16.4, 0.26); }
  { const S = p.frame(-58.8, 0, -4.2, Math.PI).draw; for (const e of [-12, -8.5, 8.5, 12]) for (const y of [2.4, 6]) arched(S, 0, y, e, 1, 2.2, 0.18, st, pane); belt(S, 0, 9.4, 0, 29, 0.3); }
  // Small round bays halfway along both sides, and the chapel beside the front.
  const apse = (u: number, v: number, r: number, h: number, top: number, s: number) => { const q = p.frame().draw, n = 6; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI, b = ((i + 1) / n) * Math.PI, P = (t: number, y: number, e = r): number[] => [u + Math.cos(t) * e, y, v + s * Math.sin(t) * e], w = (A: number[], F: number[], G: number[], H: number[], c: number, m: number) => (s < 0 ? q.quad(A, F, G, H, c, m) : q.quad(F, A, H, G, c, m)); w(P(b, -0.6), P(a, -0.6), P(a, h), P(b, h), brick, B); w(P(b, h - 0.05, r + 0.35), P(a, h - 0.05, r + 0.35), [u, top, v], [u, top, v], slate, ROOF); w(P(b, h - 0.3, r + 0.36), P(a, h - 0.3, r + 0.36), P(a, h - 0.05, r + 0.36), P(b, h - 0.05, r + 0.36), copper, 0); }
    p.block(Array.from({ length: n + 1 }, (_, i): XZ => [u + Math.cos((i / n) * Math.PI) * r, v + s * Math.sin((i / n) * Math.PI) * r]), -0.6, h);
    for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * Math.PI, S = p.frame(u, 0, v, -s * t).draw, x = r * Math.cos(Math.PI / n / 2), l = 2 * r * Math.sin(Math.PI / n / 2); for (const y of h > 9 ? [2, 6.9, 9.6] : [2, h - 0.5]) S.box(x + 0.08, y, 0, 0.18, 0.28, l + 0.06, st, CUT, 'k'); if (i % 2) arched(S, x, 3, 0, 0.75, 2.7, 0.12, deep, pane); if (h > 9) gallery(S, x, 7.1, -l / 2, l / 2, 2.2, l / 2); } };
  apse(-17.4, 8.25, 2.7, 7.4, 9.4, 1); apse(-17.4, -16.4, 2.7, 7.4, 9.4, -1); apse(-4.4, -16, 2.8, 9.8, 12.9, -1);
  box(-1.4, -7.4, -16, C - W, 9.8); p.frame(); pitched(D, [-4.4, C - W], [-4.4, -16], 3, 9.8, 12.9, slate, ROOF, { over: 0.35, wall: brick, wallCode: B }); cross(D, -4.4, -15.8, 12.9, 1.2, copper, 0, Q);
  { const S = p.frame(-1.4, 0, -13.6).draw; for (const y of [2, 6.9, 9.6]) belt(S, 0, y, 0, 4.4, 0.28); pair(S, 0, 3, 0, 0.95, 2.9, 0.85); gallery(S, 0, 7.1, -2.2, 2.2, 2.2, 0.85); S.box(0.1, 9.75, 0, 0.7, 0.24, 5, copper); for (const e of [-1.2, 1.2]) S.box(0.04, 0.95, e, 0.08, 0.8, 1.2, 0x30373b, M.GLASS, 'k'); }
  box(-0.9, -8.1, C + W, TZ - T, 9.8, slate); { const S = p.frame(-0.9, 0, 4.85).draw; arched(S, 0, 3.4, 0, 0.75, 2.8, 0.12, deep, pane); gallery(S, 0, 7.4, -0.8, 0.8, 2, 0.8); S.box(0.1, 9.75, 0, 0.4, 0.24, 1.7, copper); }
  p.frame(); cross(D, -0.1, C, R + 0.25, 2, copper, 0, Q); front(p); p.frame();
}

export function benedict(g: Game) {
  g.world.clearing([[-2830, -3769], [-2796.5, -3769], [-2796.5, -3708], [-2830, -3708]], { trees: true, furniture: false, cars: false, buildings: true, doors: true });
  g.world.clearing([[-2834, -3779], [-2788, -3779], [-2788, -3752], [-2796, -3752], [-2796, -3768], [-2834, -3768]], { furniture: true, cars: false, doors: true });
  g.world.clearing([[-2838, -3769.5], [-2829, -3769.5], [-2829, -3745], [-2838, -3745]], { furniture: false, cars: false }); // its crown went through the wall of the chapel
  group(g, 'nc-benedicttower', -2801, -3764, 900, tower); group(g, 'nc-benedict', -2813, -3742, 'chunk', body);
}
