import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { front, mute, type Front, type Panel } from './goldcoast-kit';
import { inside, type Inside } from './northcenter-shops';

/** What the brick cottages and flats of East Village have in common, for fronts laid with the kit of the Gold Coast: stone caps with ears, carved boards under a gable, teeth of brick, a stoop with an iron rail. */
export const B = M.BRICK, CUT = M.CONCRETE, HEWN = M.HEWN, SH = M.SHINGLE;
export const K = { lime: 0xdcd5c4, stone: 0xc4bba6, red: 0xa84f3e, orange: 0xb0593f, deep: 0x8a4236, brown: 0x7c5a48, tan: 0xb59c78, black: 0x25282a, iron: 0x1f2325, white: 0xe9e6dc, green: 0x2f4f45, slate: 0x4f5257 };

/** A front of one flat wall: from the reader's left to the right, the top of the wall, its brick, the foot of stone up to `base`. */
export function flat(k: Kit, a: XZ, b: XZ, y1: number, wall: number, o: { base?: number; foot?: number; code?: number; more?: XZ[]; y?: number } = {}): [Front, Panel, number] {
  const { base = 0, foot = K.stone, code = HEWN } = o, f = front(k, [a, ...(o.more ?? []), b], y1, base ? [[base, foot, code], [y1, wall, B]] : [[y1, wall, B]], o.y); return [f, f.panels[0], f.panels[0].l];
}
/** Stone over an opening `w` wide whose head is at `y`: level below, rising to the middle, with an ear at each side. */
export function cap(q: Panel, u: number, y: number, w: number, o: { h?: number; ear?: number; over?: number; color?: number; d?: number; flat?: boolean } = {}) {
  const { h = 0.42, ear = 0.28, over = 0.17, d = 0.08 } = o, c = mute(o.color ?? K.lime), S = q.go(u), r = w / 2 + over, T: [number, number][] = o.flat ? [[r, h], [-r, h]] : [[r, h * 0.66], [r * 0.5, h * 0.94], [0, h * 1.04], [-r * 0.5, h * 0.94], [-r, h * 0.66]];
  for (let i = 0; i + 1 < T.length; i++) { const [a, p] = T[i], [b, s] = T[i + 1]; S.quad([d, y, a], [d, y, b], [d, y + s, b], [d, y + p, a], c, CUT); S.quad([d, y + p, a], [d, y + s, b], [0, y + s, b], [0, y + p, a], c, CUT); }
  for (const s of [1, -1]) S.box(d / 2, y + (h * T[0][1] / h - ear) / 2, s * (r - over / 2), d, ear + T[0][1], over, c, CUT, 'kt'); return q;
}
/** The same window or door with its cap, several times over: middles, foot, width, height. */
export function capped(q: Panel, us: number[], y: number, w: number, h: number, o: Parameters<Panel['win']>[4] = {}, c: Parameters<typeof cap>[4] = {}) { for (const [i, u] of us.entries()) { q.win(u, y, w, h, { frame: K.black, trim: K.lime, on: (i + Math.round(y)) % 4 === 1, ...o }); cap(q, u, y + h, w, c); } return q; }

/** Gable over the whole panel with a roof `back` metres deep: boards along its edge, brackets under them or a row of teeth. */
export function eaves(q: Panel, y0: number, y1: number, wall: number, o: { back: number; roof?: number; board?: number; over?: number; brackets?: number; teeth?: number; code?: number; wide?: number }) {
  const { roof = K.slate, board = K.black, over = 0.34, brackets = 0, teeth = 0, wide = 0.34 } = o, l = q.l; q.gable(0, l, y0, y1, wall, o.code ?? B, { roof, back: o.back, trim: board, over }); const S = q.go(), c = mute(board), m = l / 2, k = (y1 - y0) / m;
  // The board lies on the brick under the edge, what holds the edge stands on it.
  for (const s of [1, -1]) { const A = [0.05, y0 - wide * 0.4, s * m], D = [0.05, y1 - wide * 0.4, 0], E = [0.05, y1 - wide * 1.5, 0], F = [0.05, y0 - wide * 1.5, s * m]; if (s > 0) S.quad(F, E, D, A, c); else S.quad(E, F, A, D, c); }
  const at = (z: number) => y1 - Math.abs(z) * k; for (let i = 0; i < brackets; i++) for (const s of [1, -1]) { const z = s * m * (0.06 + (0.88 * (i + 0.5)) / brackets); S.box(over * 0.42, at(z) - 0.38, z, over * 0.84, 0.5, 0.13, c, 0, 'k'); }
  for (let i = 0; i < teeth; i++) { const z = m - (l * (i + 0.5)) / teeth; S.box(0.1, at(z) - 0.42, z, 0.12, 0.16, (l / teeth) * 0.5, c, 0, 'kt'); } return q;
}
/** Bricks that stand out in a row under an edge. */
export function teeth(q: Panel, y: number, n: number, color: number, o: { h?: number; d?: number; a?: number; b?: number; w?: number } = {}) { const { h = 0.3, d = 0.1, a = 0, b = q.l } = o, S = q.go(), s = (b - a) / n, c = mute(color); for (let i = 0; i < n; i++) S.box(d / 2, y + h / 2, q.l / 2 - a - s * (i + 0.5), d, h, o.w ?? s * 0.5, c, B, 'kt'); return q; }
/** Porch of turned wood: two posts, a little gable with a rising sun in it. */
export function sunPorch(q: Panel, u: number, w: number, d: number, y0: number, y1: number, color: number, o: { roof?: number; rise?: number; sun?: boolean } = {}) {
  const c = mute(color), S = q.go(u), r = w / 2, h = o.rise ?? w * 0.36, dark = mute(o.roof ?? K.slate), X = d - 0.1;
  for (const s of [1, -1]) { S.cyl(X, s * (r - 0.08), y0, y1, 0.07, 0.055, 6, c); S.box(X, y0 + 0.35, s * (r - 0.08), 0.18, 0.7, 0.18, c); S.box(d / 2, y1 + 0.02, s * (r - 0.06), d, 0.2, 0.12, c); for (let i = 0; i < 5; i++) S.box(X + 0.02, y1 - 0.24, s * (r - 0.24 - i * 0.12), 0.04, 0.3 - i * 0.05, 0.05, c, 0, 'k'); S.quad(...(s > 0 ? [[d + 0.12, y1 + 0.08, r + 0.14], [d + 0.12, y1 + h + 0.12, 0], [0, y1 + h + 0.12, 0], [0, y1 + 0.08, r + 0.14]] : [[d + 0.12, y1 + h + 0.12, 0], [d + 0.12, y1 + 0.08, -r - 0.14], [0, y1 + 0.08, -r - 0.14], [0, y1 + h + 0.12, 0]]) as [number[], number[], number[], number[]], dark, SH, true); S.beam([d + 0.06, y1 + 0.06, s * (r + 0.12)], [d + 0.06, y1 + h + 0.08, 0], 0.1, c); }
  S.box(X, y1 + 0.02, 0, 0.12, 0.2, w, c); S.tri([X + 0.02, y1 + 0.1, r], [X + 0.02, y1 + 0.1, -r], [X + 0.02, y1 + h + 0.04, 0], c); if (o.sun !== false) for (let i = 1; i < 6; i++) { const a = (i * Math.PI) / 6; S.beam([X + 0.05, y1 + 0.12, 0], [X + 0.05, y1 + 0.12 + Math.sin(a) * h * 0.62, Math.cos(a) * r * 0.62], 0.035, mute(0x7d8f92)); }
  q.f.p.bump(X - 0.1, X + 0.1, r - 0.2, r, y0, y1); q.f.p.bump(X - 0.1, X + 0.1, -r, -r + 0.2, y0, y1); return q;
}
/** Gabled hood on two brackets over a door. */
export function hoodRoof(q: Panel, u: number, w: number, y: number, color: number, o: { d?: number; rise?: number; face?: number } = {}) {
  const S = q.go(u), { d = 1, rise = w * 0.38 } = o, r = w / 2, c = mute(color), f = mute(o.face ?? color); for (const s of [1, -1]) { S.quad(...(s > 0 ? [[d, y, r], [d, y + rise, 0], [0, y + rise, 0], [0, y, r]] : [[d, y + rise, 0], [d, y, -r], [0, y, -r], [0, y + rise, 0]]) as [number[], number[], number[], number[]], c, SH, true); S.beam([0.02, y - 0.9, s * (r - 0.14)], [d * 0.9, y - 0.02, s * (r - 0.14)], 0.1, f); S.beam([d - 0.03, y, s * r], [d - 0.03, y + rise, 0], 0.12, f); }
  S.tri([d - 0.08, y, r], [d - 0.08, y, -r], [d - 0.08, y + rise, 0], f); return q;
}
/** Cloth over a door, in stripes. */
export function cloth(q: Panel, u: number, w: number, y: number, a: number, b: number, d = 1) { const S = q.go(u), n = Math.max(3, Math.round(w / 0.22)); for (let i = 0; i < n; i++) { const z = w / 2 - (w * i) / n, e = z - w / n, c = i % 2 ? b : a; S.quad([d, y, z], [d, y, e], [0, y + 0.75, e], [0, y + 0.75, z], c, 0, true); S.quad([d, y - 0.2, z], [d, y - 0.2, e], [d, y, e], [d, y, z], c, 0, true); } return q; }
/** Round bushes, [x, z, size, colour], and slim evergreens, [x, z, height]. */
export function bush(k: Kit, round: [number, number, number, number?][], slim: [number, number, number][] = []) {
  for (const [x, z, r, c] of round) { const p = k.at(x, z, x + z); p.draw.ball(0, r * 0.8, 0, r, r * 0.95, r * 0.9, 6, c ?? 0x56793c, M.FOLIAGE); } for (const [x, z, h] of slim) { const p = k.at(x, z, x * 3); p.draw.cyl(0, 0, 0, h, h * 0.2, 0.03, 6, 0x3f6238, M.FOLIAGE); }
}
/** What one sees through a shop window of a front: the same middle, foot, width and height as the window. */
export function stock(q: Panel, kind: Inside, u: number, y: number, w: number, h: number, seed = 0) { q.go(u); inside(q.f.p, kind, -0.128, y + 0.06, y + h - 0.06, w / 2 - 0.07, -w / 2 + 0.07, seed); return q; }
