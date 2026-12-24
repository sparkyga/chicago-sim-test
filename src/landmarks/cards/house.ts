import { M } from '../../game/art';
import type { Builder } from '../../game/builder';
import { Shape } from '../../world/build/shape';
import { dice, Face, type Hole, type P3, type Prints, rod, tone, words } from '../shows/kit';
import { face } from './deck';
import { card } from './orders';
import { CUT, DOOR, HOUSE, OLD, ROOM } from './plan';

/** The house from outside: two fronts of brick on Willow and Halsted Street, a wooden shop front around the corner, a turret over it, a side door with a small lamp. */
const BRICK = 0x9c5340, STONE = 0xd2c6aa, GREEN = 0x274638, CREAM = 0xe6d9b8, IRON = 0x24282b, COPPER = 0x5f8f7f, FOOT = -0.5, SHOP = 3.86, L = HOUSE.long, D = HOUSE.deep, TOP = HOUSE.top, WIN = 0.24;
type C = CanvasRenderingContext2D;
const fill = (c: C, w: number, h: number, s: string) => { c.fillStyle = s; c.fillRect(-4, -4, w + 8, h + 8); };

/** Openings of the shop front along each street, seen from the front: [from, to]. */
export const SOUTH: Face4 = { x: 0, z: D, rx: 1, rz: 0 }, EAST: Face4 = { x: L, z: D, rx: 0, rz: -1 };
export interface Face4 { x: number; z: number; rx: number; rz: number }
export const SILL = 0.62, HEAD = 2.62, PANE_S: [number, number] = [23.1, L - CUT - 0.18], PANE_E: readonly [number, number][] = [[CUT + 0.18, 4.95], [5.2, D - 0.55]], SMALL: [number, number, number, number] = [17.15, 19.25, 1.12, 2.5];

/** `glass` takes dark panes with a light behind them, `clear` those one looks through into the room, `art` what is painted. */
export function house(B: Builder, glass: Shape, clear: Shape, art: Prints) {
  const S = B.draw, W = new Face(S, SOUTH.x, 0, SOUTH.z, 1, 0), H = new Face(S, EAST.x, 0, EAST.z, 0, -1), GW = new Face(glass, SOUTH.x, 0, SOUTH.z, 1, 0), GH = new Face(glass, EAST.x, 0, EAST.z, 0, -1), CW = new Face(clear, SOUTH.x, 0, SOUTH.z, 1, 0), CH = new Face(clear, EAST.x, 0, EAST.z, 0, -1), r = dice(91), k = Math.SQRT1_2;
  // ------------------------------------------------------- upper floors
  const cols = (l: number[], ...rows: [number, number, boolean][]) => rows.flatMap(([a, b, arch]) => l.map((u): Hole => ({ u0: u - 0.52, u1: u + 0.52, v0: a, v1: b, arch }))), TWO: [number, number, boolean] = [4.95, 6.55, true], THREE_: [number, number, boolean] = [8.75, 10.75, false];
  const south = [1.7, 4.1, 7.6, 10.0, 13.5, 15.9, 19.4, 21.8], east = [2.95, 5.05, 7.3], low: Hole[] = [{ u0: DOOR.x - DOOR.w / 2 - 0.09, u1: DOOR.x + DOOR.w / 2 + 0.09, v0: FOOT, v1: DOOR.h + 0.62 }, { u0: SMALL[0], u1: SMALL[1], v0: SMALL[2], v1: SMALL[3] }, ...[2.2, 5.2, 8.2, 11.2].map((u): Hole => ({ u0: u - 0.6, u1: u + 0.6, v0: 1.12, v1: 2.5 }))], x1 = 22.75, z1 = CUT + 7.35;
  const holeS = [...low, ...cols(south, TWO, THREE_)], holeE = cols(east, TWO, THREE_);
  W.wall(0, FOOT, x1, SHOP, 0, holeS.filter((h) => h.v0 < SHOP), BRICK, M.BRICK, WIN); W.wall(0, SHOP, L, TOP, 0, holeS.filter((h) => h.v0 > SHOP), BRICK, M.BRICK, WIN); H.wall(0, SHOP, D, TOP, 0, holeE, BRICK, M.BRICK, WIN); H.wall(z1, FOOT, D, SHOP, 0, [], BRICK, M.BRICK, WIN);
  const back: [number, number, number, number, number][] = [[L, 0, -1, 0, L], [0, 0, 0, 1, D]]; for (const [x, z, a, b, l] of back) { const F = new Face(S, x, 0, z, a, b); F.rect(0, FOOT, l, TOP, 0, tone(BRICK, 0.93), M.BRICK); }
  // Windows: frames, two sashes, blinds and curtains at different heights, and who is home.
  const window = (F: Face, G: Face, h: Hole, seed: number) => {
    const top = h.arch ? h.v1 + 0.5 : h.v1, m = (h.u0 + h.u1) / 2, mid = (h.v0 + top) / 2, q = dice(seed + 7), lit = q() < 0.42, warm = [0xffd89a, 0xffcf88, 0xf7dfb0, 0xffc873][Math.floor(q() * 4)], down = q() * 0.6;
    G.rect(h.u0, h.v0, h.u1, top, -WIN + 0.02, lit ? warm : 0x000000); F.bar(h.u0, h.v0, h.u0 + 0.07, top, -WIN + 0.02, -WIN + 0.09, CREAM); F.bar(h.u1 - 0.07, h.v0, h.u1, top, -WIN + 0.02, -WIN + 0.09, CREAM); F.bar(h.u0, h.v0, h.u1, h.v0 + 0.08, -WIN + 0.02, -WIN + 0.1, CREAM); F.bar(h.u0, mid - 0.035, h.u1, mid + 0.035, -WIN + 0.02, -WIN + 0.1, CREAM); if (!h.arch) F.bar(h.u0, top - 0.07, h.u1, top, -WIN + 0.02, -WIN + 0.09, CREAM);
    if (q() < 0.75) F.rect(h.u0 + 0.07, top - 0.05 - (top - h.v0) * down, h.u1 - 0.07, top, -WIN + 0.035, [0xe9dfc6, 0xd9c7a0, 0xf0ead8][Math.floor(q() * 3)]);
    F.bar(h.u0 - 0.1, h.v0 - 0.16, h.u1 + 0.1, h.v0, 0, 0.09, STONE);
    if (h.arch) { F.ring(m, h.v1, 0.53, 0.74, 0, 0.055, STONE, 0, 0, 0.5, 12); F.slab([[m - 0.09, h.v1 + 0.5], [m + 0.09, h.v1 + 0.5], [m + 0.13, h.v1 + 0.84], [m - 0.13, h.v1 + 0.84]], 0, 0.09, STONE); } else if (h.v0 > SHOP) { F.bar(h.u0 - 0.14, top, h.u1 + 0.14, top + 0.24, 0, 0.07, STONE); F.bar(h.u0 - 0.2, top + 0.24, h.u1 + 0.2, top + 0.31, 0, 0.13, STONE); } else F.bar(h.u0 - 0.1, top, h.u1 + 0.1, top + 0.22, 0, 0.05, STONE);
  };
  holeS.forEach((h, i) => { if (i === 0) return; if (i === 1) { F_small(W, CW, h); return; } window(W, GW, h, 11 + i * 3); }); holeE.forEach((h, i) => window(H, GH, h, 71 + i * 5));
  function F_small(F: Face, G: Face, h: Hole) { G.rect(h.u0, h.v0, h.u1, h.v1, -WIN + 0.05, 0xffffff); const m = (h.u0 + h.u1) / 2; for (const [a, b] of [[h.u0, h.u0 + 0.07], [m - 0.035, m + 0.035], [h.u1 - 0.07, h.u1]]) F.bar(a, h.v0, b, h.v1, -WIN + 0.02, -WIN + 0.09, GREEN); F.bar(h.u0, h.v0, h.u1, h.v0 + 0.07, -WIN + 0.02, -WIN + 0.09, GREEN); F.bar(h.u0, h.v1 - 0.07, h.u1, h.v1, -WIN + 0.02, -WIN + 0.09, GREEN); F.bar(h.u0 - 0.1, h.v0 - 0.15, h.u1 + 0.1, h.v0, 0, 0.09, STONE); F.bar(h.u0 - 0.1, h.v1, h.u1 + 0.1, h.v1 + 0.22, 0, 0.05, STONE); }
  // Bands of stone, a course of teeth, and the cornice of pressed metal on its brackets.
  for (const [F, l] of [[W, L], [H, D]] as const) {
    F.bar(F === W ? 0 : z1, FOOT, F === W ? x1 : l, 0.32, 0, 0.06, STONE, M.HEWN); F.bar(0, 7.78, l, 7.98, 0, 0.07, STONE); F.bar(0, 11.62, l, 11.74, 0, 0.06, STONE); const n = Math.round(l / 0.42); for (let i = 0; i < n; i++) F.bar(((i + 0.25) * l) / n, 11.9, ((i + 0.75) * l) / n, 12.06, 0, 0.07, tone(BRICK, 0.86), M.BRICK);
    F.bar(0, 12.2, l, 12.86, 0, 0.1, GREEN); const m = Math.round(l / 1.18); for (let i = 0; i <= m; i++) { const u = 0.14 + ((l - 0.28) * i) / m; F.slab([[u - 0.1, 12.26], [u + 0.1, 12.26], [u + 0.13, 12.98], [u - 0.13, 12.98]], 0.1, 0.3, tone(GREEN, 1.2)); if (i < m) { const v = u + (l - 0.28) / m / 2; F.ring(v, 12.52, 0.11, 0.16, 0.1, 0.14, CREAM, 0, 0, 1, 10); } }
    F.bar(-0.0, 12.98, l + (F === W ? 0.4 : 0.0), 13.12, 0, 0.42, CREAM); F.bar(0, 13.12, l + (F === W ? 0.52 : 0), 13.3, 0, 0.54, GREEN); F.bar(0, 13.3, l, TOP, 0, 0.02, BRICK, M.BRICK); F.bar(-0.03, TOP, l + 0.03, TOP + 0.1, -0.36, 0.06, STONE); F.back(0, 12.6, l, TOP, -0.34, BRICK, M.BRICK);
  }
  // ---------------------------------------------------------- shop front
  const G2 = tone(GREEN, 1.28), post = (F: Face, a: number, b: number) => { F.bar(a, FOOT, b, 3.02, -0.12, 0.05, GREEN); F.bar(a - 0.02, FOOT, b + 0.02, 0.36, 0.05, 0.09, G2); F.bar(a + 0.05, 0.5, b - 0.05, 2.75, 0.05, 0.065, G2); F.bar(a - 0.03, 2.86, b + 0.03, 3.02, 0.05, 0.11, G2); };
  const bay = (F: Face, G: Face, a: number, b: number) => {
    F.bar(a, FOOT, b, SILL, -0.14, 0, GREEN, 0, 'lrb'); const n = Math.max(1, Math.round((b - a) / 0.95)); for (let i = 0; i < n; i++) { const p = a + ((b - a) * i) / n + 0.09, q = a + ((b - a) * (i + 1)) / n - 0.09; F.bar(p, -0.02, q, SILL - 0.12, 0, 0.03, G2); F.bar(p + 0.07, 0.06, q - 0.07, SILL - 0.2, 0.03, 0.035, GREEN); } F.back(a, 0, b, SILL, -0.14, 0x5a3a26);
    F.bar(a, SILL, b, SILL + 0.07, -0.16, 0.07, G2); F.bar(a, HEAD, b, HEAD + 0.08, -0.1, 0.04, G2); F.back(a, HEAD, b, HEAD + 0.08, -0.1, GREEN); G.rect(a, SILL + 0.07, b, HEAD, -0.05, 0xffffff);
    // Small panes in old colours over the big one.
    const m = Math.round((b - a) / 0.3), T = [0xc9a24a, 0x8c3b2e, 0x4f7a5a, 0xd8c48a]; for (let i = 0; i < m; i++) { const p = a + ((b - a) * i) / m, q = a + ((b - a) * (i + 1)) / m; F.rect(p + 0.012, HEAD + 0.09, q - 0.012, 3.0, -0.05, T[(i * 3 + Math.floor(i / 3)) % 4], M.SIGN); F.back(p + 0.012, HEAD + 0.09, q - 0.012, 3.0, -0.055, T[(i * 3 + Math.floor(i / 3)) % 4], M.LIT); } F.rect(a, HEAD + 0.08, b, 3.02, -0.06, IRON); F.back(a, HEAD + 0.08, b, 3.02, -0.045, IRON);
  };
  post(W, x1, PANE_S[0]); bay(W, CW, ...PANE_S); post(W, PANE_S[1], L - CUT); post(H, CUT, PANE_E[0][0]); bay(H, CH, ...PANE_E[0]); post(H, PANE_E[0][1], PANE_E[1][0]); bay(H, CH, ...PANE_E[1]); post(H, PANE_E[1][1], z1);
  // The board over it, and what the house sells.
  for (const [F, a, b] of [[W, x1, L], [H, 0, z1]] as const) { F.bar(a, 3.02, b + (F === W ? 0.1 : 0), 3.1, -0.1, 0.14, G2); F.bar(a, 3.1, b, 3.66, -0.1, 0.06, GREEN); F.bar(a, 3.66, b + (F === W ? 0.22 : 0), SHOP, -0.1, 0.24, G2); const m = Math.round((b - a) / 0.3); for (let i = 0; i < m; i++) F.bar(a + ((i + 0.3) * (b - a)) / m, 3.58, a + ((i + 0.7) * (b - a)) / m, 3.66, 0.06, 0.13, CREAM); }
  const gold = (s: string) => (c: C, w: number, h: number) => { fill(c, w, h, '#274638'); words(c, s, w / 2 + 2, h / 2 + 3, w * 0.94, h * 0.94, '#10201a', 800); words(c, s, w / 2, h / 2, w * 0.94, h * 0.94, '#ffd97a', 800); }, food = art.paint(420, 132, gold('FOOD'));
  art.on(W, food, 24.1, 3.11, 25.62, 3.575, 0.068); art.on(H, food, 4.34, 3.11, 5.86, 3.575, 0.068);
  // The door on the corner. Nobody has come in by it for years.
  { const F = new Face(S, L - CUT, 0, D, k, -k), l = CUT / k, m = l / 2; F.bar(0, FOOT, l, 0, -0.5, 0, STONE, M.CONCRETE, 'lrb'); for (const [a, b] of [[0, 0.3], [l - 0.3, l]]) F.bar(a, 0, b, 3.02, -0.16, -0.02, GREEN); F.bar(0, 2.3, l, 3.02, -0.16, -0.04, GREEN); F.rect(0.36, 2.42, l - 0.36, 2.92, -0.035, 0xc9a24a, M.SIGN);
    for (const s of [0, 1]) { const a = s ? m : 0.3, b = s ? l - 0.3 : m; F.bar(a + 0.01, 0, b - 0.01, 2.3, -0.13, -0.07, 0x5b3423); F.bar(a + 0.1, 0.12, b - 0.1, 0.78, -0.07, -0.05, 0x6b4029); F.rect(a + 0.1, 0.95, b - 0.1, 2.12, -0.062, 0x1c1c1a, M.GLASS); F.bar(s ? a + 0.03 : b - 0.06, 0.86, s ? a + 0.06 : b - 0.03, 1.16, -0.07, -0.02, 0xc9a24a, M.METAL); }
    F.back(0, 0, l, 3.02, -0.17, 0x5a3a26, M.PLANKS); art.on(F, art.paint(150, 96, (c, w, h) => { fill(c, w, h, '#efe4c6'); c.strokeStyle = 'rgba(80,50,20,0.4)'; c.strokeRect(3, 3, w - 6, h - 6); words(c, 'SIDE DOOR', w / 2, h * 0.34, w * 0.84, h * 0.4, '#3a2a22', 800); words(c, 'SINCE 1921', w / 2, h * 0.74, w * 0.6, h * 0.25, '#8a2f26', 700); }), m - 0.62, 1.5, m - 0.1, 1.83, -0.055);
    B.block([[L - CUT, D - 0.05], [L - 0.05, D - CUT], [L - 0.35, D - CUT - 0.1], [L - CUT - 0.1, D - 0.35]], FOOT, 3.02); S.box(L - 0.7, 3.06, D - 0.7, 1.4, 0.05, 1.4, tone(CREAM, 0.9)); // the ceiling of the porch
    const n = 14, cx = L - 0.2, cz = D - 0.2; S.cyl(cx, cz, FOOT, 0.16, 0.16, 0.16, n, IRON); S.cyl(cx, cz, 0.16, 0.24, 0.15, 0.1, n, IRON); S.cyl(cx, cz, 0.24, 2.7, 0.085, 0.075, n, GREEN); S.cyl(cx, cz, 2.7, 2.78, 0.075, 0.12, n, 0xc9a24a, M.METAL); S.cyl(cx, cz, 2.78, 3.04, 0.11, 0.18, n, GREEN); B.post(cx, cz, 0.14, FOOT, 3.0); }
  // ------------------------------------------------------------- turret
  { const cx = L - 0.42, cz = D - 0.42, n = 16, R = 1.42, ring = (y0: number, y1: number, a: number, b: number, h: number, m = 0) => S.cyl(cx, cz, y0, y1, a, b, n, h, m, false);
    for (const [y0, y1, a, b] of [[3.86, 4.0, 0.3, 0.42], [4.0, 4.3, 0.42, 0.95], [4.3, 4.5, 0.95, 1.3], [4.5, 4.62, 1.3, R + 0.07]] as const) ring(y0, y1, a, b, tone(GREEN, 1.15));
    for (const [y0, y1, v0, v1] of [[4.62, 7.95, 5.35, 7.35], [7.95, 11.75, 8.75, 10.95]] as const) {
      ring(y0, v0, R, R, GREEN); ring(v1, y1, R, R, GREEN); ring(v0 - 0.1, v0, R + 0.06, R + 0.06, CREAM); ring(v1, v1 + 0.1, R + 0.05, R + 0.05, CREAM); ring(y1 - 0.16, y1, R + 0.02, R + 0.1, CREAM);
      for (let i = 0; i < n; i++) { const a0 = ((i + 0.0) / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, p = (a: number, y: number, q: number): P3 => [cx + Math.cos(a) * q, y, cz - Math.sin(a) * q], open = i % 2 === 0, lit = (i * 7 + Math.round(y0)) % 6 < 2; if (open) { glass.quad(p(a0, v0, R - 0.05), p(a1, v0, R - 0.05), p(a1, v1, R - 0.05), p(a0, v1, R - 0.05), lit ? 0xffd08a : 0x000000); const mid = (v0 + v1) / 2; for (const [q0, q1] of [[mid - 0.03, mid + 0.03], [v0, v0 + 0.07], [v1 - 0.07, v1]]) S.quad(p(a0, q0, R - 0.01), p(a1, q0, R - 0.01), p(a1, q1, R - 0.01), p(a0, q1, R - 0.01), CREAM); } else { S.quad(p(a0, v0, R), p(a1, v0, R), p(a1, v1, R), p(a0, v1, R), G2); const e = 0.05; S.quad(p(a0 + e, v0 + 0.14, R + 0.02), p(a1 - e, v0 + 0.14, R + 0.02), p(a1 - e, v1 - 0.14, R + 0.02), p(a0 + e, v1 - 0.14, R + 0.02), GREEN); } }
    }
    ring(11.75, 12.2, R + 0.05, R + 0.05, GREEN); ring(12.2, 12.34, R + 0.05, R + 0.28, CREAM); ring(12.34, 12.48, R + 0.28, R + 0.3, tone(GREEN, 1.2)); let q = R + 0.3; for (const [y0, y1, b] of [[12.48, 12.95, 1.42], [12.95, 13.7, 0.98], [13.7, 14.6, 0.42], [14.6, 15.1, 0.05]] as const) { ring(y0, y1, q, b, COPPER, M.SHINGLE); q = b; } S.cyl(cx, cz, 15.05, 15.5, 0.035, 0.02, 6, IRON); S.ball(cx, 15.55, cz, 0.09, 0.09, 0.09, 8, 0xc9a24a, M.METAL); }
  // ---------------------------------------------------------- side door
  { const a = DOOR.x - DOOR.w / 2, b = DOOR.x + DOOR.w / 2, h = DOOR.h; W.bar(a - 0.09, 0, a, h + 0.62, -WIN, 0.03, GREEN); W.bar(b, 0, b + 0.09, h + 0.62, -WIN, 0.03, GREEN); W.bar(a, h, b, h + 0.09, -WIN, 0.02, GREEN); W.rect(a, h + 0.09, b, h + 0.55, -WIN + 0.06, 0xd8a94a, M.SIGN); W.bar(a, h + 0.53, b, h + 0.62, -WIN, 0.02, GREEN); W.bar(a - 0.22, h + 0.62, b + 0.22, h + 0.84, 0, 0.1, STONE);
    B.floor(a - 0.25, D - 0.3, b + 0.25, D + 0.34, -0.005, 0xb9b2a4, M.CONCRETE, 0.16); B.floor(a, D - WIN - 0.2, b, D, 0, 0x6d4a30, 0, 0.05);
    // A small lamp on an arm of iron.
    rod(S, [W.p(DOOR.x, 3.3, 0), W.p(DOOR.x, 3.42, 0.16), W.p(DOOR.x, 3.36, 0.34), W.p(DOOR.x, 3.25, 0.36)], 0.014, IRON); const [lx, , lz] = W.p(DOOR.x, 0, 0.36); S.cyl(lx, lz, 3.1, 3.25, 0.15, 0.03, 12, GREEN, 0, false); S.cyl(lx, lz, 3.1, 3.249, 0.145, 0.028, 12, CREAM, 0, false); S.ball(lx, 3.13, lz, 0.045, 0.05, 0.045, 8, 0xffe2a8, M.LAMP); }
  // The old card. Rain has been at it for years.
  { const [w, h] = [0.095, 0.133], p = art.paint(113, 158, (c, cw, ch) => { face(c, card('7H')); c.globalAlpha = 0.45; c.fillStyle = '#d9cdb0'; c.fillRect(-4, -4, cw + 8, ch + 8); c.globalAlpha = 1; for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(${90 + r() * 60},${70 + r() * 40},40,${0.05 + r() * 0.1})`; const x = r() * cw, y = r() * ch; c.fillRect(x, y, 2 + r() * 3, 14 + r() * 40); } c.strokeStyle = 'rgba(80,60,40,0.35)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(r() * cw, 0); c.lineTo(r() * cw, ch); c.stroke(); } }), a = 0.09, P = (x: number, y: number, d: number) => W.p(OLD.x + x * Math.cos(a) - y * Math.sin(a), OLD.y + x * Math.sin(a) + y * Math.cos(a), d); art.quad(p, P(-w / 2, -h / 2, 0.012), P(w / 2, -h / 2, 0.026), P(w / 2, h / 2, 0.018), P(-w / 2, h / 2, 0.008)); }
  // ---------------------------------------------------------------- roof and what one bumps into
  const flat = 12.75; B.floor(0.2, 0.2, L - 0.2, D - 0.2, flat, 0x6f6a62, M.CONCRETE, 0.2); for (const [x, z] of [[4, 2.4], [16.5, 3.1]]) { B.box(x, flat + 0.75, z, 0.9, 1.5, 0.6, BRICK, M.BRICK); S.box(x, flat + 1.56, z, 1.04, 0.12, 0.74, STONE); for (const s of [-0.2, 0.2]) S.cyl(x + s, z, flat + 1.6, flat + 2.0, 0.12, 0.1, 8, 0xa5654a); } B.box(10.2, flat + 0.45, 5.2, 1.3, 0.9, 1.1, 0x9aa0a2, M.LOUVER);
  const { x0, z0, z1: zr } = ROOM, q0 = DOOR.x - DOOR.w / 2, q1 = DOOR.x + DOOR.w / 2, Y = 3.2;
  B.block([[0, 0], [x0 - 0.02, 0], [x0 - 0.02, D], [0, D]], FOOT, TOP); B.block([[x0 - 0.02, 0], [L, 0], [L, D], [x0 - 0.02, D]], Y, flat); B.block([[x0 - 0.02, 0], [L, 0], [L, z0], [x0 - 0.02, z0]], FOOT, Y); B.block([[x0 - 0.02, zr], [q0, zr], [q0, D], [x0 - 0.02, D]], FOOT, Y); B.block([[q1, zr], [L - CUT, zr], [L - CUT, D], [q1, D]], FOOT, Y); B.block([[q0, zr], [q1, zr], [q1, D], [q0, D]], DOOR.h, Y); B.block([[ROOM.x1, 0], [L, 0], [L, D - CUT], [ROOM.x1, D - CUT]], FOOT, Y);
  for (const [a, b, c, d] of [[0, D - 0.36, L, D], [L - 0.36, 0, L, D], [0, 0, L, 0.3], [0, 0, 0.3, D]]) B.block([[a, b], [c, b], [c, d], [a, d]], flat, TOP);
  { const l: [number, number][] = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; l.push([L - 0.42 + Math.cos(a) * 1.45, D - 0.42 + Math.sin(a) * 1.45]); } B.block(l, 4.4, 13.2); }
}
/** The light one sees in the windows from so far away that the room is not there: a flat warm picture just behind the glass. */
export function glow(S: Shape) { const W = new Face(S, SOUTH.x, 0, SOUTH.z, 1, 0), H = new Face(S, EAST.x, 0, EAST.z, 0, -1), h = 0xffbf70; W.rect(PANE_S[0], SILL, PANE_S[1], HEAD, -0.2, h); W.rect(SMALL[0], SMALL[2], SMALL[1], SMALL[3], -0.2, h); for (const [a, b] of PANE_E) H.rect(a, SILL, b, HEAD, -0.2, h); W.rect(DOOR.x - DOOR.w / 2, 0, DOOR.x + DOOR.w / 2, DOOR.h, -0.23, 0x5a3018); }
