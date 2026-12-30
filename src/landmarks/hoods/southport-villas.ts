import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { cornice, win, type Win } from '../exteriors/facade';
import { group, type Kit, type Place } from '../exteriors/kit';
import { flat, roofed, stage, type XZ } from '../exteriors/roofs';
import { rectangle } from './southport-play';
import { sides } from './southport-tied';

/** Old houses with towers and gables west of Southport that people know their street by, each drawn whole after a street photo of April 2024: sizes are measured in the photo, turned square to the front.
 *  In the frame of a front +x points out of it and z runs to the reader's left; `u` counts metres from its left end. */
const B = M.BRICK, CUT = M.STONE, Q = Math.PI / 8, IRON = 0x23262a;
const sheet = (S: Shape, x: number, z0: number, z1: number, y0: number, y1: number, c: number, m = 0) => S.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], c, m);
/** A volume over an outline in the place's frame: walls, a roof behind a parapet, solid. */
export function bulk(p: Place, ring: XZ[], y1: number, color: (i: number) => number, code: number = B, y0 = -1, parapet = 0.5) {
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; p.draw.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color(i), code); if (parapet) p.draw.quad([b[0], y1 - parapet, b[1]], [a[0], y1 - parapet, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], color(i), code); });
  flat(p.draw, ring, y1 - parapet, 0x6f6b64, M.CONCRETE); p.block(ring, y0, y1 - parapet);
}
export interface Tower { body: number; line: number; sash: number; from: number; to: number; /** Windows, foot and head. */ rows: [number, number][]; /** The roof: height, colour, half as wide at its middle as a straight one or wider. */ roof?: [h: number, color: number, belly?: number]; code?: number; corbel?: number; n?: number; panel?: number; wide?: number; tip?: number }
/** A round tower with a window on every side, bands under and over them, a pointed roof with a ball. */
export function tower(p: Place, x: number, z: number, r: number, o: Tower) {
  const n = o.n ?? 8, t = { turn: Q }, S = () => p.frame().draw, code = o.code ?? 0;
  if (o.corbel) stage(S(), x, z, o.from - o.corbel, o.from, r * 0.35, r, 8, o.body, code, t);
  stage(S(), x, z, o.from, o.to, r, r, 8, o.body, code, t);
  sides(p, x, z, r, (D, w, i) => { for (const [a, b] of o.rows) { const g = w * (o.wide ?? 0.62); win(D, 0.02, a, 0, g, b - a, { cols: 1, rows: 2, frame: o.sash, sill: false, lit: (i + a) % 3 > 1, bar: 0.08 }); if (o.panel) { for (const s of [1, -1]) for (let y = a; y < b - 0.3; y += 0.55) sheet(D, 0.02, s * (g / 2 + (w - g) / 4) - (w - g) / 7, s * (g / 2 + (w - g) / 4) + (w - g) / 7, y + 0.05, y + 0.45, o.panel); sheet(D, 0.02, -w / 2 + 0.1, w / 2 - 0.1, b + 0.15, b + 0.4, o.panel); } D.box(0.05, a - 0.1, 0, 0.16, 0.14, w + 0.12, o.line, 0, 'k'); D.box(0.05, b + 0.1, 0, 0.16, 0.1, w + 0.12, o.line, 0, 'k'); } });
  const D = S(), y = o.to; stage(D, x, z, y, y + 0.2, r + 0.12, r + 0.2, 8, o.line, 0, t); void n;
  if (o.roof) { const [h, c, belly = 0.5] = o.roof; stage(D, x, z, y + 0.2, y + 0.2 + h * 0.5, r + 0.22, (r + 0.22) * belly, 8, c, M.SHINGLE, t); stage(D, x, z, y + 0.2 + h * 0.5, y + 0.2 + h, (r + 0.22) * belly, 0.09, 8, c, M.SHINGLE, { turn: Q, cap: true }); if (o.tip) { D.ball(x, y + h + 0.2 + o.tip * 0.4, z, 0.2, o.tip * 0.4, 0.2, 8, 0xe6e4da); D.cyl(x, z, y + h, y + h + 0.3, 0.26, 0.12, 8, 0xe6e4da); } }
  p.block(Array.from({ length: 8 }, (_, i): XZ => [x + Math.cos(Q + i * 2 * Q) * r, z + Math.sin(Q + i * 2 * Q) * r]), o.from < 1 ? -0.5 : o.from, o.to);
}
const sash = (S: Shape, z: number, y: number, w: number, h: number, frame = 0x26282a, o: Win = {}) => win(S, 0.02, y, z, w, h, { cols: 1, rows: 2, frame, trim: 0x8c8272, ...o });
/** An open arch: the dark behind it, stones round it. */
export function arch(S: Shape, x: number, z: number, w: number, y0: number, sp: number, trim: number, dark = 0x2a2422) {
  const r = w / 2, n = 8, P = (i: number, e: number, d: number) => { const a = (Math.PI * i) / n; return [x + d, sp + Math.sin(a) * e, z + Math.cos(a) * e]; }; sheet(S, x + 0.02, z - r, z + r, y0, sp, dark);
  for (let i = 0; i < n; i++) { S.quad([x + 0.02, sp, z], [x + 0.02, sp, z], P(i + 1, r, 0.02), P(i, r, 0.02), dark); S.quad(P(i, r, 0.1), P(i, r + 0.32, 0.1), P(i + 1, r + 0.32, 0.1), P(i + 1, r, 0.1), trim, CUT, true); }
}
/** 1418 W Addison, 1889: a house of rough grey stone with a round tower in mint green tin under a pointed slate roof, a porch behind two round arches. Three floors of brick stand behind it since 2017. */
function mint(k: Kit) {
  const down = 1.25, p = k.wall(-1234.9, -3022.2, -1222.4, -3022.2, k.ground(-1228.6, -3020.5) - down), l = 12.5, z = (u: number) => l / 2 - u, STONE = 0x9d978d, TIN = 0x7fb9b0, PALE = 0xa9d2ca, SLATE = 0x646a70, RED = 0x8a4c3c, DARK = 0x2a2c2e;
  // Behind: the brick house with its gable, low toward the front, and a bay of tin on the east side.
  bulk(p, [[-5.2, z(0.4)], [-27.4, z(0.4)], [-27.4, z(8.5)], [-17.7, z(8.7)], [-17.7, z(10)], [-5.2, z(11.2)]], 9.1, () => RED, B, -1, 0); roofed(p, [-5, z(5.4)], [-27.6, z(5.4)], 5.7, 9, 12, SLATE, M.SHINGLE, { wall: RED, wallCode: B, over: 0.35 });
  bulk(p, [[-5.5, z(10.6)], [-11, z(10.6)], [-11, z(12.4)], [-5.5, z(12.4)]], 8.9, () => TIN, M.BOARDS); for (const y of [2.8, 5.9]) { p.frame(-5.5, 0, z(11.7), 0); sash(p.draw, 0, y, 0.75, 1.9, DARK); p.frame(-8.2, 0, z(12.4), -Math.PI / 2); for (const v of [-1, 1]) sash(p.draw, v, y, 0.9, 1.9, DARK); } p.frame();
  { const S = p.draw; for (const [y, h] of [[2.9, 2.1], [5.9, 1.6], [8, 1]] as const) win(S, -5.18, y, z(10.45), 0.75, h, { cols: 1, rows: 2, frame: DARK, trim: STONE, head: 0.22 }); }
  // The stone front: its left edge climbs like a gable, a copper line on it.
  const S = p.draw, W0 = 2.9, W1 = 10, T = 10.75, L = 8.1; bulk(p, [[0, z(W0)], [-5.4, z(W0)], [-5.4, z(W1)], [0, z(W1)]], L, () => STONE, M.ROCK, -1, 0);
  S.quad([0, L, z(W0)], [0, L, z(W1)], [0, T, z(W1)], [0, T, z(5.9)], STONE, M.ROCK); S.quad([-5.4, L, z(W1)], [0, L, z(W1)], [0, T, z(W1)], [-5.4, T, z(W1)].map((v, i) => (i === 0 ? -5.4 : v)), STONE, M.ROCK, true);
  S.quad([0.3, L - 0.2, z(W0 - 0.3)], [0.3, T + 0.05, z(5.85)], [-5.4, T + 0.05, z(5.85)], [-5.4, L - 0.2, z(W0 - 0.3)], SLATE, M.SHINGLE, true); S.beam([0.2, L - 0.1, z(W0 - 0.2)], [0.2, T + 0.12, z(5.85)], 0.34, TIN); S.box(0.16, T + 0.05, z(7.4), 0.5, 0.34, 3.2, TIN, 0, 'k'); S.box(0.1, T - 0.3, z(7.4), 0.24, 0.2, 3.1, PALE, 0, 'k');
  stage(S, -1.7, z(7.4), T + 0.2, T + 1.3, 2.6, 0.5, 4, SLATE, M.SHINGLE, { turn: Math.PI / 4, cap: true }); p.block([[0, z(5.4)], [-5.4, z(5.4)], [-5.4, z(W1)], [0, z(W1)]], L, T);
  for (const [y, h] of [[3.05, 2.65], [6.9, 2.55]]) win(S, 0.02, y, z(6.0), 1.75, h, { cols: 2, rows: 3, frame: DARK, trim: 0x8f887c, head: 0.34 }); S.box(0.06, 6.32, z(6.6), 0.16, 0.2, 6.7, 0xb4ada0, CUT, 'k'); S.box(0.06, 2.5, z(6.6), 0.2, 0.22, 6.8, 0xb4ada0, CUT, 'k'); for (const u of [4.2, 6]) win(S, 0.02, 1.45, z(u), 1.1, 0.85, { cols: 1, rows: 1, frame: DARK, trim: STONE });
  // The porch: two arches, a strip of dark shingles, a slate roof that leans back to the house.
  { const w = 3.2, y0 = 2.35; bulk(p, [[0.5, z(0.1)], [-5, z(0.1)], [-5, z(w + 0.1)], [0.5, z(w + 0.1)]], 6.35, () => STONE, M.ROCK, -1, 0); arch(S, 0.5, z(1.05), 1.35, y0, 4.75, 0xb4ada0); arch(S, 0.5, z(2.55), 1.0, y0 + 0.9, 4.9, 0xb4ada0); S.box(0.56, 3.8, z(1.05), 0.06, 2.6, 0.95, 0x4a2f24, 0, 'k'); S.box(0.54, 6.4, z(1.65), 0.24, 0.24, 3.4, 0xb4ada0, CUT, 'k');
    S.box(-2.4, 7.1, z(1.65), 5.4, 1.4, 3.1, 0x5b5a5e, M.SHINGLE, 'b'); S.quad([0.6, 7.75, z(-0.15)], [0.6, 7.75, z(3.5)], [-4.8, 10.3, z(3.5)], [-4.8, 10.3, z(-0.15)], SLATE, M.SHINGLE, true); S.tri([0.6, 7.75, z(0)], [-4.8, 10.3, z(0)], [-4.8, 7.75, z(0)], RED, B); S.box(0.6, 7.72, z(1.65), 0.2, 0.2, 3.7, TIN, 0, 'k');
    p.stairs(2.4, down, z(1.05), 0.5, y0, z(1.05), 1.9, 0xb9b2a4, M.CONCRETE); for (const u of [0.05, 2.05]) { S.beam([2.35, down + 0.95, z(u)], [0.55, y0 + 0.95, z(u)], 0.06, IRON); for (const f of [0, 0.25, 0.5, 0.75, 1]) { const y = down + f * (y0 - down); S.beam([2.35 - f * 1.8, y, z(u)], [2.35 - f * 1.8, y + 0.95, z(u)], 0.03, IRON); } } }
  tower(p, 0, z(8.35), 1.28, { body: TIN, line: PALE, sash: DARK, from: 2.5, to: 10.6, rows: [[3.1, 5.75], [6.95, 9.6]], panel: 0x5f9d96, wide: 0.6 }); stage(p.draw, 0, z(8.35), -0.5, 2.55, 1.24, 1.28, 8, STONE, M.ROCK, { turn: Q });
  { const D = p.draw, X = 0, Z = z(8.35), t = { turn: Q }; stage(D, X, Z, 10.8, 11.05, 1.4, 1.48, 8, PALE, 0, t); stage(D, X, Z, 11.05, 11.95, 1.38, 1.5, 8, TIN, M.BOARDS, t); stage(D, X, Z, 11.95, 12.2, 1.55, 1.62, 8, PALE, 0, t); stage(D, X, Z, 12.2, 13.5, 1.6, 1.08, 8, SLATE, M.SHINGLE, t); stage(D, X, Z, 13.5, 14.6, 1.08, 0.42, 8, SLATE, M.SHINGLE, { turn: Q, cap: true }); stage(D, X, Z, 14.5, 14.75, 0.46, 0.42, 8, 0xdedbd0, 0, { turn: Q, cap: true }); D.ball(X, 15.05, Z, 0.22, 0.34, 0.22, 8, 0xe6e4da); }
}

/** 1434 W Addison: brownstone and brown brick, a wide round bay under a steep slate roof that is cut off at the top, a gable of terra cotta before it, a thin corner turret with a copper spire. */
function brown(k: Kit) {
  const down = 1.05, p = k.wall(-1284.4, -3022.3, -1276.6, -3022.3, k.ground(-1280.5, -3019.5) - down), l = 7.8, z = (u: number) => l / 2 - u, S = p.draw, BR = 0x694a40, ST = 0x64514a, SLATE = 0x666b70, CU = 0x6fb59b, DARK = 0x2a2a2a, H = 9.2, BAR: Win = { trim: 0x5a3b30, head: 0.26, cols: 1, rows: 2 };
  bulk(p, [[0, z(0)], [-22.6, z(0)], [-22.6, z(7)], [-17.8, z(7.8)], [0, z(7.8)]], H, () => BR, B, -1, 0); S.box(-0.1, H + 0.45, z(1.4), 0.3, 1, 2.9, BR, B, 'b'); S.box(-0.02, H + 1, z(1.4), 0.4, 0.14, 3, 0x4a3a30, CUT); cornice(S, 0, H - 0.5, z(1.4), 2.8, 0.4, 0.55, 0x33403a, { step: 0.35 }); flat(S, [[0, z(0)], [-22.6, z(0)], [-22.6, z(7.8)], [0, z(7.8)]], H + 0.01, 0x5f5c57, M.CONCRETE);
  sash(S, z(1.45), 5.95, 0.9, 1.9, DARK, BAR); S.box(0.05, 8.1, z(1.4), 0.14, 0.2, 2.8, 0x77594d, CUT, 'k'); S.box(0.06, 5.35, z(1.4), 0.16, 0.24, 2.8, 0x77594d, CUT, 'k'); S.box(0.05, 2.2, z(1.4), 0.16, 0.26, 2.8, ST, CUT, 'k'); sheet(S, 0.02, z(2.8), z(0), -0.6, 2.1, ST, M.ROCK);
  // The bay: five sides of rough brownstone, two rows of windows, a band of little arches between them.
  const X = -0.75, Z = z(4.65), r = 2.2, t = { turn: Q }; stage(S, X, Z, -0.8, 2.2, r + 0.06, r + 0.06, 8, ST, M.ROCK, t); stage(S, X, Z, 2.2, H, r, r, 8, ST, M.ROCK, t); p.block(Array.from({ length: 8 }, (_, i): XZ => [X + Math.cos(Q + i * 2 * Q) * r, Z + Math.sin(Q + i * 2 * Q) * r]), -0.8, H);
  sides(p, X, Z, r, (D, w, i) => { sash(D, 0, 2.7, 0.98, 2.1, DARK, { ...BAR, lit: i % 2 === 0 }); sash(D, 0, 6.15, 0.94, 2, DARK, { ...BAR, lit: i % 3 === 0 }); D.box(0.08, 2.25, 0, 0.24, 0.2, w + 0.1, 0x77594d, CUT, 'k'); D.box(0.08, 5.95, 0, 0.24, 0.16, w + 0.1, 0x77594d, CUT, 'k'); D.box(0.05, 5.2, 0, 0.16, 0.24, w + 0.06, 0x77594d, CUT, 'k'); for (let j = 0; j < 5; j++) D.box(0.09, 5.5, -w / 2 + (w * (j + 0.5)) / 5, 0.2, 0.3, 0.16, 0x5a3b30, 0, 'k'); D.box(0.1, H - 0.12, 0, 0.3, 0.26, w + 0.14, 0x33403a, 0, 'k'); });
  { const D = p.draw; stage(D, X, Z, H, H + 0.16, r + 0.32, r + 0.36, 8, CU, 0, t); stage(D, X, Z, H + 0.16, 13.4, r + 0.3, 0.8, 8, SLATE, M.SHINGLE, { turn: Q, cap: true }); stage(D, X, Z, 13.35, 13.55, 0.86, 0.86, 8, 0x7f9a90, 0, { turn: Q, cap: true }); p.block([[X - 1.5, Z - 1.5], [X + 1.5, Z - 1.5], [X + 1.5, Z + 1.5], [X - 1.5, Z + 1.5]], H, 11.2);
    // Its gable, with a half round of terra cotta under a point.
    const G = X + r * Math.cos(Q) + 0.12, w = 0.85; D.quad([G, 8.5, Z + w], [G, 8.5, Z - w], [G, 9.6, Z - w], [G, 9.6, Z + w], ST, M.ROCK); D.tri([G, 9.6, Z + w], [G, 9.6, Z - w], [G, 11.4, Z], ST, M.ROCK); D.quad([G, 9.6, Z + w], [G, 11.4, Z], [G - 1.6, 11.4, Z], [G - 1.0, 9.6, Z + w], SLATE, M.SHINGLE, true); D.quad([G, 11.4, Z], [G, 9.6, Z - w], [G - 1.0, 9.6, Z - w], [G - 1.6, 11.4, Z], SLATE, M.SHINGLE, true); for (const s of [1, -1]) D.beam([G + 0.06, 9.5, Z + s * (w + 0.08)], [G + 0.06, 11.5, Z], 0.17, 0x4a332a); D.box(G + 0.04, 9.62, Z, 0.16, 0.14, w * 2, CU, 0, 'k'); arch(D, G, Z, 1.0, 8.55, 8.9, 0x77594d, 0x845c4e); for (const s of [-1, 1]) D.box(G - 0.1, 9.5, Z + s * (w + 0.05), 0.3, 2.2, 0.24, ST, CUT); }
  tower(p, 0.3, z(6.75), 0.52, { body: 0x6a5148, line: 0x33403a, sash: DARK, from: 5.4, to: 9.6, corbel: 1.1, rows: [[6.2, 7.9]], wide: 0.5, code: M.ROCK }); { const D = p.draw, x = 0.3, v = z(6.75); stage(D, x, v, 9.75, 9.95, 0.7, 0.7, 8, CU, 0, t); stage(D, x, v, 9.95, 12.9, 0.68, 0.08, 8, CU, 0, { turn: Q, cap: true }); D.beam([x, 12.8, v], [x, 14, v], 0.05, 0x33403a); D.cyl(x, v, 12.95, 13.05, 0.24, 0.24, 8, 0x33403a); }
  // The porch of dark red wood.
  { const D = p.draw, W = 0x55302b, y = 2, d = 2.5, c = z(1.6); p.floor(0, c - 1.7, d, c + 1.7, y, 0x6a4238, M.PLANKS, 0.2); D.box(d - 0.08, 1, c, 0.1, 1.8, 3.4, 0x3a2622, 0, 'b'); for (const v of [1.6, 0.6, -1.6]) { D.box(d - 0.12, y + 1.3, c + v, 0.14, 2.6, 0.14, W); D.beam([d - 0.12, y + 2.2, c + v], [d - 0.12, y + 2.6, c + v - Math.sign(v) * 0.4], 0.08, W); } D.box(d - 0.12, y + 2.65, c, 0.18, 0.2, 3.5, W);
    roofed(p, [d + 0.25, c], [-0.1, c], 1.9, y + 2.7, y + 3.85, 0x3a3230, M.SHINGLE, { wall: 0x33241f, over: 0.15 }); for (const s of [1, -1]) D.beam([d + 0.3, y + 2.7, c + s * 1.95], [d + 0.3, y + 3.9, c], 0.14, W); D.beam([d + 0.28, y + 2.75, c - 0.5], [d + 0.28, y + 3.6, c], 0.08, W); D.beam([d + 0.28, y + 2.75, c + 0.5], [d + 0.28, y + 3.6, c], 0.08, W);
    win(D, 0.02, y + 0.02, c + 0.35, 1.1, 2.35, { cols: 1, rows: 1, frame: 0x3a2622, sill: false, lit: true, bar: 0.14 }); p.stairs(d + 1.5, down, c + 0.5, d, y, c + 0.5, 1.9, 0x6b423b, M.PLANKS); for (const v of [1.5, -0.5]) { D.beam([d + 1.45, down + 0.95, c + v], [d, y + 0.95, c + v], 0.07, W); D.box(d + 1.45, down + 0.5, c + v, 0.12, 1.1, 0.12, W); } p.rail(d - 0.1, y, c - 0.55, d - 0.1, y, c - 1.65, 0.95, W); }
}

/** 1450 W Addison: no house any more, a garden behind a wall of brown brick with stone on its pillars (street photo of 2024). */
function garden(k: Kit) { const p = k.wall(-1336.2, -3020.4, -1328.8, -3020.4), l = 7.4, S = p.draw, c = 0x7d5244; for (const [a, b] of [[-l / 2, -0.75], [0.75, l / 2]]) { p.box(0, 0.85, (a + b) / 2, 0.3, 2.1, b - a, c, B); S.box(0, 1.95, (a + b) / 2, 0.42, 0.1, b - a, 0xbdb29b, M.CONCRETE); } for (const z of [-l / 2, -0.75, 0.75, l / 2]) { p.box(0, 0.95, z, 0.5, 2.5, 0.5, c, B); S.box(0, 2.25, z, 0.62, 0.14, 0.62, 0xbdb29b, M.CONCRETE); } p.box(0, 0.95, 0, 0.06, 1.9, 1.1, 0x3a2f28, M.PLANKS); }
export function villas(g: Game) {
  g.world.clearing(rectangle(-1336.6, -3042, -1328.4, -3019.6), { trees: false, cars: false, buildings: true, doors: true }); group(g, 'sp:1450addison', -1332.5, -3020.4, 160, garden);
  const clear = (x0: number, z0: number, x1: number, z1: number) => { g.world.clearing(rectangle(x0, z0, x1, z1), { cars: false, buildings: true, doors: true }); g.world.clearing(rectangle(x0, z1 - 0.5, x1, z1 + 4.2), { cars: false, furniture: false, bare: true, doors: true }); };
  clear(-1235, -3050, -1222.3, -3021.5); clear(-1284.7, -3045.2, -1276.4, -3020.6);
  group(g, 'sp:1418addison', -1228.6, -3032, 'chunk', mint); group(g, 'sp:1434addison', -1280.5, -3032, 'chunk', brown);
}
