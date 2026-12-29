import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { path } from '../exteriors/arches';
import { label, type Kit, type Place } from '../exteriors/kit';
import { pitched, stage, walls, type XZ } from '../exteriors/roofs';
import { ironFence } from './parts';
import { C } from '../../world/classes';

/** Houses on a lot of 25 feet, drawn whole after photographs: a body, its roof, and what stands before it. In the frame of a house +x points to the street, z runs to the
 *  reader's left, and y is 0 on the ground before the front wall. Everything flat that can be flat: a window is 16 triangles, a house with porch, stoop and fence 500 to 900. */
export const Q = Math.PI / 2, H = M.BOARDS, BR = M.BRICK, SH = M.SHINGLE, CUT = M.CONCRETE, WHITE = 0xf0eee6, BLACK = 0x23262a, IRON = 0x25282b, BARS = 40;
/** The streets here run a degree off north. */
export const TILT = 0.0185;
const some = (n: number) => { const v = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
export const sheet = (S: Shape, x: number, y0: number, y1: number, z0: number, z1: number, c: number, m = 0) => S.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], c, m);

export interface Win { /** Boards or stone round it, 0 for none, and how wide. */ c?: number; t?: number; f?: number; /** Sashes side by side. */ n?: number; /** One pane instead of two sashes. */ one?: boolean; /** Bars in every pane: across, up. */ bars?: [number, number]; sill?: boolean; code?: number }
/** A window with its sill at y, `w` by `h` without what is round it, in the frame of a wall. */
export function win(S: Shape, y: number, z: number, w: number, h: number, o: Win = {}, x = 0) {
  const { c = WHITE, t = 0.11, f = 0xe3e1d8, n = 1, one = false, bars, sill = true, code = 0 } = o, d = c ? 0.05 : 0, u = w / n, e = 0.055;
  if (c) { S.box(x + d / 2, y + h / 2, z, d, h + t * 2, w + t * 2, c, code, 'k'); if (sill) S.box(x + 0.07, y - t, z, 0.14, 0.07, w + t * 2 + 0.12, c, code, 'k'); }
  sheet(S, x + d + 0.012, y, y + h, z - w / 2, z + w / 2, f);
  for (let i = 0; i < n; i++) {
    const a = z - w / 2 + u * i + e, b = a + u - e * 2, g = some(x * 3 + y * 1.7 + z * 5.3 + i + w) < 0.4 ? M.WINDOW : M.GLASS, m = y + h * 0.5, v: [number, number][] = one ? [[y + e, y + h - e]] : [[y + e, m - 0.03], [m + 0.03, y + h - e]];
    for (const [p, q] of v) sheet(S, x + d + 0.024, p, q, a, b, 0x3a4850, g);
    if (bars) for (const [p, q] of v) { for (let j = 1; j < bars[0]; j++) { const s = a + ((b - a) * j) / bars[0]; sheet(S, x + d + 0.034, p, q, s - 0.016, s + 0.016, f); } for (let j = 1; j < bars[1]; j++) { const s = p + ((q - p) * j) / bars[1]; sheet(S, x + d + 0.034, s - 0.016, s + 0.016, a, b, f); } }
  }
}
export interface Door { c?: number; t?: number; /** What is glass in it. */ g?: 'half' | 'top' | 'oval' | 'full' | 'fan' | ''; /** Panes beside and over it. */ side?: number; over?: number; h?: number }
export function door(S: Shape, y: number, z: number, w: number, color: number, o: Door = {}, x = 0) {
  const { c = WHITE, t = 0.12, g = '', side = 0, over = 0, h = 2.1 } = o, W = w + side * 2, T = h + over;
  if (c) S.box(x + 0.03, y + T / 2, z, 0.06, T + t, W + t * 2, c, 0, 'k'); const k = x + (c ? 0.07 : 0.02);
  if (side || over) { sheet(S, k, y, y + T, z - W / 2, z + W / 2, BLACK); for (const s of side ? [1, -1] : []) sheet(S, k + 0.01, y + 0.5, y + h - 0.06, z + s * (w / 2 + side / 2) - side / 2 + 0.05, z + s * (w / 2 + side / 2) + side / 2 - 0.05, 0x46555c, M.GLASS); if (over) sheet(S, k + 0.01, y + h + 0.05, y + T - 0.05, z - W / 2 + 0.06, z + W / 2 - 0.06, 0x46555c, M.WINDOW); }
  S.box(k + 0.02, y + h / 2, z, 0.05, h - 0.03, w - 0.04, color, 0, 'k'); const f = k + 0.055, r = (a: number, b: number, q: number) => sheet(S, f, y + a, y + b, z - q, z + q, 0x46555c, M.WINDOW);
  if (g === 'half') r(1.05, h - 0.2, w * 0.32); else if (g === 'top' || g === 'fan') r(1.55, h - 0.2, w * 0.32); else if (g === 'full') r(0.25, h - 0.2, w * 0.33); else if (g === 'oval') { r(0.75, h - 0.45, w * 0.17); r(0.95, h - 0.65, w * 0.24); }
  S.box(f + 0.02, y + 1.0, z - w * 0.38, 0.05, 0.14, 0.05, 0xb79a5a, M.METAL, 'k');
}
/** A sheet of upright bars or slats with a rail above and below, from foot to foot, level or down a stair. Stops people. */
export function rail(p: Place, a: number[], b: number[], h = 0.95, c = WHITE, o: { t?: number; posts?: boolean | 'first' | 'last'; solid?: boolean } = {}) {
  const S = p.draw, { t = 0.07, posts = true, solid = true } = o, up = (q: number[], e: number) => [q[0], q[1] + e, q[2]];
  p.thin.quad(up(a, 0.08), up(b, 0.08), up(b, h), up(a, h), c, BARS); S.beam(up(a, h), up(b, h), t, c); S.beam(up(a, 0.1), up(b, 0.1), t * 0.7, c, 0, 0);
  for (const q of posts === true ? [a, b] : posts === 'first' ? [a] : posts === 'last' ? [b] : []) S.box(q[0], q[1] + h / 2 + 0.04, q[2], t * 1.5, h + 0.12, t * 1.5, c, 0, 'b');
  if (solid) p.fence(a[0], a[2], b[0], b[2], Math.min(a[1], b[1]) - 0.2, Math.max(a[1], b[1]) + h);
}

export interface Roof { /** Edge of the roof and its ridge. */ y: number; top: number; color?: number; over?: number; trim?: number; /** Gable of its own colour or shingles. */ gable?: number; code?: number }
/** Where no back stair may end. */
const LANE = new Set<number>([C.ALLEY, C.SERVICE, C.STREET, C.PARKING]);
export class House {
  readonly p: Place; readonly S: Shape;
  /** `x`, `z`: middle of the front wall in the world; `w` wide, `d` deep; `edge` metres from the wall to the line of the sidewalk. `turn` 0 looks east, a quarter turn north. */
  constructor(readonly k: Kit, readonly x: number, readonly z: number, readonly w: number, readonly d: number, readonly edge: number, turn = 0) { this.p = k.at(x, z, turn + TILT); this.S = this.p.draw; }
  /** Local to world. */
  out(x: number, z: number): XZ { const [X, , Z] = this.p.world(x, 0, z); return [X, Z]; }
  /** Four walls and what one bumps into. `foot`: the basement, a shade wider. */
  body(y: number, wall: number, code: number, o: { side?: number; sideCode?: number; foot?: [number, number, number]; x?: number; d?: number; w?: number; z?: number; from?: number } = {}) {
    const { side = wall, sideCode = code, foot, x = 0, d = this.d, w = this.w, z = 0, from = -0.8 } = o, a = z + w / 2, b = z - w / 2, S = this.S;
    sheet(S, x, from, y, b, a, wall, code); S.quad([x - d, from, b], [x - d, from, a], [x - d, y, a], [x - d, y, b], side, sideCode);
    S.quad([x, from, b], [x - d, from, b], [x - d, y, b], [x, y, b], side, sideCode); S.quad([x - d, from, a], [x, from, a], [x, y, a], [x - d, y, a], side, sideCode);
    if (foot) { const [h, c, m] = foot, e = 0.05; S.box(x - d / 2, h / 2 - 0.4, z, d + e * 2, h + 0.8, w + e * 2, c, m, 'b'); }
    this.p.block([[x - d, a], [x - d, b], [x, b], [x, a]], from, y); return this;
  }
  /** Ridge from the street to the alley, a gable to each. White boards along its edges. */
  gable(o: Roof & { x?: number; d?: number; w?: number; z?: number; wall?: number; wallCode?: number }) {
    const { y, top, color = 0x5b5d60, over = 0.3, trim = WHITE, gable, code = H, x = 0, d = this.d, w = this.w, z = 0, wall = gable ?? 0xffffff, wallCode = code } = o, S = this.S, A: XZ = [x, z], Z: XZ = [x - d, z], half = w / 2, drop = (over * (top - y)) / half;
    pitched(S, A, Z, half, y, top, color, SH, { wall, wallCode, over }); this.p.slopes(A, Z, half, y, top); if (gable !== undefined) S.quad([x + 0.03, y, z + half], [x + 0.03, y, z - half], [x + 0.03, top, z], [x + 0.03, top, z], gable, code);
    for (const s of [1, -1]) { S.beam([x + over * 0.8, y - drop - 0.05, z + s * (half + over)], [x + over * 0.8, top - 0.03, z], 0.17, trim); S.beam([x + over * 0.8, y - drop - 0.05, z + s * (half + over)], [x - d - over * 0.8, y - drop - 0.05, z + s * (half + over)], 0.13, trim); }
    return this;
  }
  hip(o: Roof & { run?: number; back?: number; x?: number; d?: number; w?: number; z?: number }) {
    const { y, top, color = 0x5b5d60, over = 0.4, trim = WHITE, x = 0, d = this.d, w = this.w, z = 0, run = w / 2, back = run } = o, S = this.S, half = w / 2, e = y - (over * (top - y)) / half;
    pitched(S, [x, z], [x - d, z], half, y, top, color, SH, { hipA: run, hipB: back, over }); this.p.slopes([x, z], [x - d, z], half, y, top, Math.min(run, back)); S.box(x - d / 2, e - 0.06, z, d + over * 2, 0.16, w + over * 2, trim, 0); return this;
  }
  /** Flat roof behind a parapet with a coping. */
  flat(y: number, o: { roof?: number; cope?: number; low?: number; t?: number; x?: number; d?: number; w?: number; z?: number; out?: number } = {}) {
    const { roof = 0xb9b7b0, cope = 0xcfc8b8, low = 0.35, t = 0.14, x = 0, d = this.d, w = this.w, z = 0, out = 0.06 } = o, S = this.S, a = z + w / 2, b = z - w / 2;
    S.quad([x - d, y - low, a], [x, y - low, a], [x, y - low, b], [x - d, y - low, b], roof, CUT); for (const [cx, cz, sx, sz] of [[x - 0.1, z, 0.2 + out * 2, w + out * 2], [x - d + 0.1, z, 0.2 + out * 2, w + out * 2], [x - d / 2, a - 0.1, d, 0.2 + out * 2], [x - d / 2, b + 0.1, d, 0.2 + out * 2]]) { S.box(cx, y + t / 2, cz, sx, t, sz, cope, CUT); if (low > 0.1) S.box(cx, y - low / 2, cz, sx - out * 2 - 0.04, low, sz - out * 2 - 0.04, cope, CUT, 'tb'); } // its inside; outside it is the wall, two centimetres before it
    return this;
  }
  /** Draw on the side toward the reader's right or left, or on the back. `at` metres from the front corner, or from the reader's left end of the back, become the z of that wall. */
  on(side: 'r' | 'l' | 'b', f: (S: Shape, at: (s: number) => number) => void, o: { x?: number; d?: number; w?: number } = {}) {
    const { x = 0, d = this.d, w = this.w } = o; if (side === 'b') { this.p.frame(x - d, 0, 0, Math.PI); f(this.S, (s) => w / 2 - s); } else { const r = side === 'r'; this.p.frame(x, 0, r ? -w / 2 : w / 2, r ? Q : -Q); f(this.S, (s) => (r ? -s : s)); }
    this.p.frame(); return this;
  }
  /** Plain windows on both long sides: pairs of distance from the front and height of the sill. */
  sides(at: [number, number][], o: Win & { w?: number; h?: number; only?: 'l' | 'r' } = {}) { for (const s of ['r', 'l'] as const) if (!o.only || o.only === s) this.on(s, (S, z) => { for (const [a, y] of at) win(S, y, z(a), o.w ?? 0.8, o.h ?? 1.35, { t: 0.09, sill: false, ...o }); }); return this; }
  /** The back: a door on the stoop, two windows on every floor, a small wooden stair. */
  rear(ys: number[], o: Win & { deck?: number; wood?: number } = {}) {
    const { deck = 1.6, wood = 0x8d7a63 } = o, y = ys[0], p = this.p, X = -this.d, w = this.w; this.on('b', (S, z) => { door(S, y, z(1.4), 0.9, 0x5b5148, { g: 'half' }); for (const [i, v] of ys.entries()) { win(S, v + 0.8, z(w - 1.7), 1.3, 1.3, { n: 2, ...o }); if (i) win(S, v + 0.8, z(1.5), 0.85, 1.35, o); } });
    if (y > 0.3) { const z0 = -w / 2 + 0.2, z1 = z0 + 2.4, run = y * 1.5, lane = (x: number, z: number) => { const [a, , b] = p.world(x, 0, z); this.k.look(a, b); return LANE.has(this.k.g.world.classAt(a, b)); };
      // Where the steps would end in the alley they go down along the wall, behind the house.
      if (deck > 1 && z1 + run < w / 2 + 0.6 && [0.4, 0.7, 1].some((t) => lane(X - deck - run * t, z0 + 0.55)) && !lane(X - deck + 0.5, z1 + run)) {
        p.stairs(X - deck + 0.52, y, z1, X - deck + 0.52, p.under(X - deck + 0.52, z1 + run), z1 + run, 0.95, wood);
        p.floor(X - deck, z0, X, z1, y, wood, M.PLANKS); for (const z of [z0 + 0.1, z1 - 0.1]) this.S.box(X - deck + 0.1, y / 2 - 0.3, z, 0.14, y + 0.5, 0.14, wood, 0, 'tb'); rail(p, [X - deck, y, z1 - 0.05], [X - deck, y, z0 + 0.05], 0.95, wood); rail(p, [X, y, z0 + 0.05], [X - deck, y, z0 + 0.05], 0.95, wood);
        return this;
      }
      p.stairs(X - deck, y, z0 + 0.55, X - deck - y * 1.5, p.under(X - deck - y * 1.5, z0 + 0.55), z0 + 0.55, 0.95, wood); if (deck < 0.3) return this; // only steps, no landing with its railing in the wall
      p.floor(X - deck, z0, X, z1, y, wood, M.PLANKS); for (const z of [z0 + 0.1, z1 - 0.1]) this.S.box(X - deck + 0.1, y / 2 - 0.3, z, 0.14, y + 0.5, 0.14, wood, 0, 'tb'); rail(p, [X, y, z1 - 0.05], [X - deck, y, z1 - 0.05], 0.95, wood); rail(p, [X - deck, y, z1 - 0.05], [X - deck, y, z0 + 1.1], 0.95, wood); rail(p, [X, y, z0 + 0.05], [X - deck, y, z0 + 0.05], 0.95, wood); }
    return this;
  }
  /** Bay from `z` (its middle), `w` wide at the wall, `d` deep, with slanted sides `s` wide; `f` draws on each of its faces, from the reader's left: 0, 1, 2. */
  bay(z: number, w: number, d: number, s: number, y0: number, y1: number, wall: number, code: number, f: (S: Shape, l: number, i: number) => void, o: { x?: number; roof?: number; rise?: number; edge?: number; under?: number } = {}) {
    const { x = 0, roof, rise = 0.5, edge = WHITE, under = wall } = o, a = z + w / 2, b = z - w / 2, P: XZ[] = [[x, a], [x + d, a - s], [x + d, b + s], [x, b]], S = this.S, p = this.p;
    for (let i = 0; i < 3; i++) { const [A, B] = [P[i], P[i + 1]], l = Math.hypot(B[0] - A[0], B[1] - A[1]); p.frame((A[0] + B[0]) / 2, 0, (A[1] + B[1]) / 2, Math.atan2(-(B[0] - A[0]), -(B[1] - A[1]))); sheet(S, 0, y0, y1, -l / 2, l / 2, wall, code); f(S, l, i); }
    p.frame(); const lid = (y: number, e: number, up: boolean) => { const q = [[x, y, a + e], [x + d + e, y, a - s + e * 0.5], [x + d + e, y, b + s - e * 0.5], [x, y, b - e]]; return up ? q : q.reverse(); };
    if (y0 > 0.3) { const q = lid(y0, 0, false); S.quad(q[0], q[1], q[2], q[3], under); }
    if (roof === undefined) { const q = lid(y1, 0, true); S.quad(q[0], q[1], q[2], q[3], edge); } else { const q = lid(y1, 0.18, true), t = [x, y1 + rise, a - s * 0.6], u = [x, y1 + rise, b + s * 0.6]; S.quad(q[0], q[1], t, t, roof, SH); S.quad(q[1], q[2], u, t, roof, SH); S.quad(q[2], q[3], u, u, roof, SH); for (let i = 0; i < 3; i++) S.beam(q[i].map((v, j) => (j === 1 ? v - 0.08 : v)), q[i + 1].map((v, j) => (j === 1 ? v - 0.08 : v)), 0.18, edge); }
    p.block(P, y0, y1); return this;
  }
  /** Porch before the wall from z1 (right) to z0 (left), its floor at y: skirt, floor, posts and a beam. `gap` is where the stair goes up, `rails` closes the rest. */
  porch(z0: number, z1: number, d: number, y: number, o: { x?: number; floor?: number; skirt?: number; skirtCode?: number; posts?: number[]; post?: number; pw?: number; h?: number; beam?: number; rail?: number; gap?: [number, number]; rh?: number; side?: 'l' | 'r' | '' } = {}) {
    const { x = 0, floor = 0x8b8378, skirt = 0x7c7468, skirtCode = 0, posts = [], post = WHITE, pw = 0.17, h = 2.45, beam = post, rail: rc = post, gap, rh = 0.9, side = '' } = o, p = this.p, S = this.S, [a, b] = [Math.max(z0, z1), Math.min(z0, z1)];
    p.floor(x, b, x + d, a, y, floor, M.PLANKS, 0.16); if (skirt >= 0) S.box(x + d / 2, (y - 0.16) / 2 - 0.3, (a + b) / 2, d - 0.1, y - 0.16 + 0.6, a - b - 0.1, skirt, skirtCode, 'tbk'); if (skirt >= 0) p.block([[x, a], [x, b], [x + d, b], [x + d, a]], -0.6, y - 0.2);
    for (const z of posts) { S.box(x + d - 0.13, y + h / 2, z, pw, h, pw, post, 0, 'tb'); p.post(x + d - 0.13, z, pw * 0.6, y, y + h); }
    if (posts.length) { S.box(x + d - 0.13, y + h + 0.11, (a + b) / 2, 0.2, 0.24, a - b, beam); for (const z of [a - 0.1, b + 0.1]) S.box(x + d / 2, y + h + 0.11, z, d, 0.24, 0.16, beam, 0, 'k'); }
    if (rc >= 0) { const X = x + d - 0.13, run = (u: number, v: number) => { if (u - v > 0.25) rail(p, [X, y, u], [X, y, v], rh, rc, { posts: !posts.length }); }; if (gap) { run(a - 0.08, gap[0]); run(gap[1], b + 0.08); } else run(a - 0.08, b + 0.08); if (side !== 'l') rail(p, [x, y, a - 0.08], [X, y, a - 0.08], rh, rc, { posts: false }); if (side !== 'r') rail(p, [x, y, b + 0.08], [X, y, b + 0.08], rh, rc, { posts: false }); }
    return this;
  }
  /** Stair from (x, y) down to the ground toward the street, `run` metres long. Returns where it ends. */
  steps(x: number, z: number, w: number, y: number, color: number, o: { run?: number; rail?: number; rh?: number; side?: number; code?: number; rails?: 'both' | 'l' | 'r' | ''; t?: number } = {}) {
    const { run = y * 1.62, rail: rc = WHITE, rh = 0.9, side, code = 0, rails = 'both', t } = o, p = this.p, S = this.S, e = x + run, g = p.under(e, z); p.stairs(x, y, z, e, g, z, w, color, code);
    if (side !== undefined) for (const s of [1, -1]) { const q = z + s * (w / 2 + 0.015); /* a little before the ends of the steps */ S.quad([x, -0.4, q], [x, y - 0.02, q], [e, g, q], [e, g - 0.2, q], side, code, true); }
    for (const s of [1, -1]) if (rails === 'both' || (rails === 'l') === (s > 0 && rails !== '')) if (rails) rail(p, [x, y, z + s * (w / 2 - 0.04)], [e - 0.1, g + 0.05, z + s * (w / 2 - 0.04)], rh, rc, { t }); return e;
  }
  /** Pitched roof over a porch, its gable to the street. */
  hood(z: number, w: number, d: number, y: number, rise: number, o: { x?: number; roof?: number; trim?: number; face?: number; code?: number; brackets?: boolean; over?: number } = {}) {
    const { x = 0, roof = 0x5b5d60, trim = WHITE, face = trim, code = 0, brackets = false, over = 0.18 } = o, S = this.S; pitched(S, [x + d, z], [x, z], w / 2, y, y + rise, roof, SH, { wall: face, wallCode: code, over }); for (const s of [1, -1]) S.beam([x + d + over * 0.8, y - 0.12, z + s * (w / 2 + over)], [x + d + over * 0.8, y + rise, z], 0.13, trim); S.quad([x, y, z - w / 2], [x + d, y, z - w / 2], [x + d, y, z + w / 2], [x, y, z + w / 2], trim);
    if (brackets) for (const s of [1, -1]) { S.beam([x + 0.05, y - 0.75, z + s * (w / 2 - 0.1)], [x + d - 0.1, y - 0.05, z + s * (w / 2 - 0.1)], 0.09, trim); S.beam([x + 0.05, y - 0.75, z + s * (w / 2 - 0.1)], [x + 0.05, y, z + s * (w / 2 - 0.1)], 0.09, trim); } return this;
  }
  /** Lean-to or low hipped roof over a porch or an addition. */
  shed(z0: number, z1: number, d: number, y: number, rise: number, o: { x?: number; roof?: number; trim?: number; over?: number; hip?: boolean } = {}) {
    const { x = 0, roof = 0x5b5d60, trim = WHITE, over = 0.2, hip = true } = o, S = this.S, [a, b] = [Math.max(z0, z1) + over, Math.min(z0, z1) - over], X = x + d + over, k = hip ? Math.min(d, (a - b) / 3) : 0, t = [x, y + rise, a - k], u = [x, y + rise, b + k];
    S.quad([X, y, a], [X, y, b], u, t, roof, SH, true); S.quad([x, y, a], [X, y, a], t, t, hip ? roof : trim, hip ? SH : 0, true); S.quad([X, y, b], [x, y, b], u, u, hip ? roof : trim, hip ? SH : 0, true); S.box((x + X) / 2, y - 0.08, (a + b) / 2, X - x, 0.16, a - b, trim, 0, 'k'); return this;
  }
  /** Boards on the two front corners, and a gutter pipe. */
  corners(y0: number, y1: number, c = WHITE, o: { w?: number; pipe?: 'l' | 'r' | ''; x?: number; wide?: number } = {}) { const { w = this.w, pipe = '', x = 0, wide = 0.12 } = o; for (const s of [1, -1]) this.S.box(x + 0.01, (y0 + y1) / 2, s * (w / 2 - wide / 2 + 0.02), 0.07, y1 - y0, wide, c, 0, 'tb'); if (pipe) { const s = pipe === 'l' ? 1 : -1; this.S.box(x + 0.06, y1 / 2, s * (w / 2 - 0.2), 0.08, y1, 0.08, c, 0, 'tb'); } return this; }
  /** Level board or course of stone across the front. */
  band(y: number, h: number, c = WHITE, o: { z?: number; w?: number; d?: number; x?: number; code?: number } = {}) { const { z = 0, w = this.w, d = 0.06, x = 0, code = 0 } = o; this.S.box(x + d / 2, y + h / 2, z, d, h, w + d, c, code, 'k'); return this; }
  /** Iron fence on the line of the sidewalk and back along both sides, the gate standing open at `gate`. */
  iron(gate: number, o: { h?: number; gap?: number; back?: number; l?: number; r?: number; color?: number; sides?: 'both' | 'l' | 'r' | ''; at?: number } = {}) {
    const { h = 1.4, gap = 1.15, l = 3.81, r = 3.81, color = IRON, sides = 'both', at = this.edge - 0.12, back = 0.1 } = o, L: XZ[] = []; if (sides === 'both' || sides === 'l') L.push(this.out(back, l)); L.push(this.out(at, l), this.out(at, -r)); if (sides === 'both' || sides === 'r') L.push(this.out(back, -r)); ironFence(this.k, L, { h, gap, color, gates: [this.out(at, gate)] }); this.p.frame(); return this;
  }
  /** Pickets with pointed tops, a gap for the way in. */
  pickets(gate: number, o: { h?: number; gap?: number; l?: number; r?: number; color?: number; at?: number } = {}) {
    const { h = 1.0, gap = 1.1, l = 3.81, r = 3.81, color = WHITE, at = this.edge - 0.12 } = o, S = this.S, T = this.p.thin, p = this.p; for (const [a, b] of [[l, gate + gap / 2], [gate - gap / 2, -r]]) { if (a - b < 0.3) continue; const n = Math.round((a - b) / 0.155), y = p.under(at, (a + b) / 2); for (let i = 0; i < n; i++) { const z = a - ((i + 0.5) * (a - b)) / n; T.quad([at, y + 0.06, z + 0.047], [at, y + 0.06, z - 0.047], [at, y + h - 0.09, z - 0.047], [at, y + h - 0.09, z + 0.047], color); T.quad([at, y + h - 0.09, z + 0.047], [at, y + h - 0.09, z - 0.047], [at, y + h, z], [at, y + h, z], color); } for (const e of [0.25, 0.75]) S.box(at - 0.04, y + h * e, (a + b) / 2, 0.05, 0.08, a - b, color); for (const z of [a - 0.05, b + 0.05]) S.box(at - 0.06, y + h / 2, z, 0.11, h + 0.16, 0.11, color, 0, 'b'); p.fence(at, a, at, b, y - 0.3, y + h); } return this;
  }
  /** Ground: beds, stone, gravel. */
  bed(x0: number, x1: number, z0: number, z1: number, c = 0x5d4535, code = 0) { path(this.p, x0, x1, Math.min(z0, z1), Math.max(z0, z1), c, code, 0.035); return this; }
  walk(z: number, w: number, x0: number, x1 = this.edge + 0.2, c = 0xcbc4b6) { return this.bed(x0, x1, z - w / 2, z + w / 2, c, CUT); }
  bush(x: number, z: number, r: number, h = r * 1.3, c = 0x55753f) { const y = this.p.under(x, z); this.S.ball(x, y + h * 0.42, z, r, h * 0.62, r, 6, c, M.FOLIAGE, -0.6); return this; }
  row(x: number, z0: number, z1: number, n: number, r: number, c = 0x55753f, h = r * 1.3) { for (let i = 0; i < n; i++) this.bush(x + (some(i + z0) - 0.5) * 0.2, z0 + ((z1 - z0) * i) / Math.max(1, n - 1), r * (0.85 + some(i * 3 + x) * 0.3), h, c); return this; }
  /** Number of the house on a plate. */
  number(n: number, x: number, y: number, z: number, w = 0.42, ink = '#1f2224', plate = '#e9e6dc') { this.p.board(w, w * 0.38, label(String(n), ink, plate, { font: 'Overpass, sans-serif', weight: 700, pad: 0.12 }), x, y, z, { px: 110 }); return this; }
  lamp(x: number, y: number, z: number, c = BLACK) { this.S.box(x + 0.08, y, z, 0.13, 0.26, 0.13, 0xffdf9f, M.LAMP, 'k'); this.S.box(x + 0.08, y + 0.16, z, 0.18, 0.06, 0.18, c); return this; }
  /** Garage on the alley: x from `a` (alley) to `b` in the world's metres from the front wall, both negative. A deck with rails on it, or a roof. */
  garage(a: number, b: number, z0: number, z1: number, o: { h?: number; wall?: number; code?: number; roof?: 'gable' | 'hip' | 'flat' | 'deck'; color?: number; top?: number; door?: number; pergola?: number; trim?: number } = {}) {
    const { h = 2.7, wall = 0xd9d5ca, code = H, roof = 'gable', color = 0x7b7d7f, top = h + 1.5, door: dc = 0xe9e6de, pergola, trim = WHITE } = o, g = this.p.under((a + b) / 2, (z0 + z1) / 2), S = this.S, d = b - a, w = Math.abs(z1 - z0), z = (z0 + z1) / 2, p = this.p;
    this.body(g + h, wall, code, { x: b, d, w, z, from: g - 0.4 }); if (roof === 'gable') this.gable({ y: g + h, top: g + top, color, over: 0.2, trim, x: b, d, w, z, wall }); else if (roof === 'hip') this.hip({ y: g + h, top: g + top, color, over: 0.25, trim, x: b, d, w, z, run: Math.min(w / 2, d / 2 - 0.2) }); else this.flat(g + h, { roof: roof === 'deck' ? 0x8f7356 : color, low: 0.1, cope: trim, x: b, d, w, z });
    p.frame(a, g, z, Math.PI); const D = this.S; S.box(0.02, 1.1, 0, 0.05, 2.2, w * 0.76, dc, 0, 'k'); for (let i = 1; i < 4; i++) sheet(D, 0.055, i * 0.55 - 0.012, i * 0.55 + 0.012, -w * 0.38, w * 0.38, 0x9a968c); p.frame(); p.frame(b, g, z, 0); door(S, 0.02, w / 2 - 1.0, 0.8, 0x8b857a); p.frame();
    if (roof === 'deck') { const y = g + h + 0.1, q = [[a + 0.1, z + w / 2 - 0.1], [b - 0.1, z + w / 2 - 0.1], [b - 0.1, z - w / 2 + 0.1], [a + 0.1, z - w / 2 + 0.1]]; q.forEach((v, i) => { const u = q[(i + 1) % 4]; rail(p, [v[0], y, v[1]], [u[0], y, u[1]], 1.0, IRON, { posts: 'first' }); }); if (pergola !== undefined) { const X = [a + 0.4, a + d * 0.62], Z = [z - w / 2 + 0.4, z + w / 2 - 0.4]; for (const u of X) for (const v of Z) S.box(u, y + 1.25, v, 0.13, 2.5, 0.13, pergola, 0, 'tb'); for (const u of X) S.box(u, y + 2.5, z, 0.08, 0.18, w - 0.5, pergola); for (let i = 0; i <= 7; i++) S.box((X[0] + X[1]) / 2, y + 2.64, Z[0] + ((Z[1] - Z[0]) * i) / 7, X[1] - X[0] + 0.5, 0.12, 0.05, pergola); } }
    return this;
  }
  /** Flag on a short pole that leans from a post of the porch. */
  flag(x: number, y: number, z: number) { const S = this.S, T = this.p.thin; S.beam([x, y, z], [x + 0.75, y + 0.75, z], 0.035, 0xd9d6cc); const P = (u: number, v: number) => [x + 0.72 - v * 0.42 + u * 0.05, y + 0.7 - v * 0.42 - u * 0.95, z + (v - 0.5) * 0.02]; for (let i = 0; i < 7; i++) T.quad(P(1, i / 7), P(1, (i + 1) / 7), P(0, (i + 1) / 7), P(0, i / 7), i % 2 ? 0xf0ede4 : 0xb2343c); T.quad(P(0.42, 0), P(0.42, 0.5), P(0, 0.5), P(0, 0), 0x33457a); return this; }
}
/** Board fence between two yards from x0 to x1 at z, in the world: upright boards both ways, posts, a cap. */
export function boards(k: Kit, x0: number, x1: number, z: number, c = 0x9a8468, h = 1.75, slope = TILT) {
  const p = k.at(x0, z), S = p.draw, l = x1 - x0, n = Math.max(1, Math.round(l / 2.4)), at = (i: number): number[] => { const x = (l * i) / n, u = -x * slope; return [x, p.under(x, u), u]; };
  for (let i = 0; i <= n; i++) { const [x, y, u] = at(i); S.box(x, y + h / 2, u, 0.1, h + 0.1, 0.1, c, 0, 'b'); if (i === n) break; const q = at(i + 1); p.thin.quad([x, y + 0.05, u], [q[0], q[1] + 0.05, q[2]], [q[0], q[1] + h, q[2]], [x, y + h, u], c, M.PLANKS); S.beam([x, y + h, u], [q[0], q[1] + h, q[2]], 0.07, c, 0, 0); p.fence(x, u, q[0], q[2], Math.min(y, q[1]) - 0.2, Math.max(y, q[1]) + h); }
}
export { pitched, stage, walls };
