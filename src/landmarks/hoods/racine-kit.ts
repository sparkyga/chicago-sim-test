import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { label, quarter, type Kit } from '../exteriors/kit';
import { BLACK, BR, CUT, H, House, IRON, Q, SH, WHITE, door, rail, sheet, win, type Win } from './northcenter-homes';
import { goodsOf, inside, type Inside } from './northcenter-shops';

/** Flats and houses between two neighbors, drawn whole on their lots after photographs of the street. Places across a front are shares of its width, from the reader's left (0) to the right (1);
 *  floors count from 0 at the ground, and a third number after them is one more that differs. */
export type Span = [a: number, b: number]; type Floors = number | [from: number, to: number];
export type Part =
  | { k: 'win'; at: Span; f: Floors; n?: number; /** Height, sill over the floor. */ h?: number; y?: number; /** One pane, no crossbar. */ one?: boolean; /** Stone over and under it, a frame all round, nothing. */ cut?: 'lintel' | 'ring' | ''; arch?: boolean; /** An iron rail before a tall window, a box of flowers. */ bars?: boolean; box?: number; color?: number; sash?: number; lites?: Span }
  | { /** Set back behind the wall, with a rail: how flats have been built here since the nineties. */ k: 'log'; at: Span; f: Floors; n?: number; edge?: number; bars?: number; deep?: number; solid?: number; box?: number }
  | { k: 'bay'; at: Span; f: Floors; shape?: 'slant' | 'square' | 'round'; wall?: number; code?: number; deep?: number; n?: number; dots?: number; band?: number; h?: number; roof?: number; sash?: number; y?: number }
  | { k: 'skin'; at: Span; y: Span; color: number; code?: number; d?: number }
  | { /** Iron balcony that hangs on the wall, with its door. */ k: 'hang'; at: Span; f: Floors; n?: number; deep?: number; color?: number; ring?: number }
  | { k: 'shop'; at: Span; h?: number; frame?: number; n?: number; low?: number; goods?: Inside; bar?: number }
  | { k: 'cloth'; at: Span; y?: number; color: number; text?: string; deep?: number }
  | { k: 'round'; at: number; y: number; r: number; color?: number }
  | { /** A gable of its own on the front, its roof running back into the main one. */ k: 'gable'; at: Span; y: number; h: number; back?: number; win?: number }
  | { /** A part of the front that goes on above the roof, with a room behind it. */ k: 'raise'; at: Span; h: number; wall: number; code?: number; n?: number; deep?: number }
  | { k: 'sign'; at: Span; y: number; h?: number; text: string; ink?: string; back?: string }
  | { k: 'entry'; at: number; w?: number; leaf?: number; h?: number; arch?: 'pointed' | 'round'; glass?: 'half' | 'top' | 'oval' | 'full' | 'fan' | ''; color?: number; side?: number; over?: number };
export interface Lot {
  n: number; street: string; /** From the survey: west, north, east and south edge, which way it looks, from the front wall to the sidewalk, where the walls end. */ box: [number, number, number, number]; face: 'n' | 'e' | 's' | 'w'; edge: number; top: number; /** Of a pitched roof: where it begins. */ eave?: number;
  /** On a street at an angle: middle of the front wall, width, depth, and how far it is turned from east to north. The box is then only what lies around it. */ spot?: [x: number, z: number, w: number, d: number, turn: number];
  /** Nothing hangs over the lot line. Sides that look into a crack: no windows there. */ tight?: boolean; blind?: 'l' | 'r' | 'lr'; heel?: boolean; /** Something stands a few steps behind it: no stairs there. */ shut?: boolean; back?: number;
  wall: number; code?: number; side?: number; sideCode?: number; floors: number; /** Height of the ground floor over the garden, and of the first floor over that. */ base: number; first?: number; trim?: number; sash?: number; /** The lowest courses. */ foot?: [h: number, color: number, code?: number];
  parts: Part[]; bands?: [y: number, h: number, color?: number][];
  /** Gables that stand on the wall of the front, by share, and how high. */ peaks?: [a: number, b: number, h: number][];
  crown?: 'coping' | 'cornice' | 'step'; crownColor?: number; roof?: number; peak?: number; attic?: number; /** A steep roof of slate behind the edge from `eave` to `top`, and its windows. */ slate?: { n: number; arch?: boolean; run?: number; wall?: number };
  /** A floor on the roof, set back. */ pent?: { in: number; h: number; color?: number; code?: number };
  /** The front door: its middle as a share, two side by side, what is before it. */ door?: { at: number; twin?: boolean; leaf?: number; glass?: 'half' | 'top' | 'oval' | 'full' | 'fan' | ''; ring?: number; porch?: 'posts' | 'hood' | 'stack' | 'wide' | 'slab' | ''; post?: number; step?: number; bars?: number; wood?: boolean; w?: number; roof?: number };
  /** The long wall of a corner house: which side, how many windows in a row, what is on its ground floor. */ flank?: { s: 'l' | 'r'; n: number; low?: 'windows' | 'high' | 'shop' | ''; doors?: number[] };
  garden?: Span | false; fence?: 'iron' | 'pickets' | 'white' | ''; piers?: number; hedge?: number; side_?: number; ivy?: boolean;
}
const TURN = { e: 0, n: Q, w: Math.PI, s: -Q }, TIP = 0.0185, LIME = 0xcfc6b2, DARK = 0x2a2c2e, turn = (o: Lot) => (o.spot ? o.spot[4] - TIP : TURN[o.face]);
/** Sun and sky make brick redder than it is in a photograph. */
const calm = (c: number, k = 0.24) => { const r = c >> 16, g = (c >> 8) & 255, b = c & 255, m = r * 0.3 + g * 0.55 + b * 0.15, f = (v: number) => Math.round(v + (m - v) * k); return (f(r) << 16) | (f(g) << 8) | f(b); };
const span = (f: Floors): number[] => (typeof f === 'number' ? [f] : Array.from({ length: f[1] - f[0] + 1 }, (_, i) => f[0] + i));

/** Where the front wall stands, and how wide and deep the house is, turned as the streets are. */
export function plot(o: Lot) {
  if (o.spot) { const [x, z, w, d] = o.spot; return { x, z, w, r: w / 2, d, edge: o.edge, deep: 0, sw: 1.35, zd: 0 }; }
  const [x0, z0, x1, z1] = o.box, along = o.face === 'e' || o.face === 'w', W = along ? z1 - z0 : x1 - x0, L = along ? x1 - x0 : z1 - z0, d = o.door, deep = !d ? 0 : d.porch === 'wide' || d.porch === 'stack' || d.porch === 'posts' ? 1.5 : 1.05;
  const need = d && o.base > 0.3 ? deep + o.base * 1.05 + 0.25 : 0, back = o.back ?? Math.min(2.8, Math.max(0, need - o.edge)), x = o.face === 'e' ? x1 - back : o.face === 'w' ? x0 + back : (x0 + x1) / 2, z = o.face === 's' ? z1 - back : o.face === 'n' ? z0 + back : (z0 + z1) / 2;
  const w = W - L * TIP - 0.04, r = w / 2, sw = d?.w ?? (d?.twin ? 1.8 : 1.35), zd = d ? Math.max(-r + sw / 2 + 0.1, Math.min(r - sw / 2 - 0.1, r - d.at * w)) : 0;
  return { x, z, w, r, d: L - W * TIP - back, edge: o.edge + back, deep, sw, zd };
}
/** A wall with openings in it: strips from break to break. */
function pierced(S: Shape, y0: number, y1: number, a: number, b: number, holes: [z0: number, z1: number, y0: number, y1: number][], c: number, m: number) {
  const Y = [...new Set([y0, y1, ...holes.flatMap((h) => [h[2], h[3]])])].filter((y) => y >= y0 && y <= y1).sort((p, q) => p - q);
  for (let i = 0; i + 1 < Y.length; i++) { const [p, q] = [Y[i], Y[i + 1]]; if (q - p < 0.005) continue; let u = a; for (const h of holes.filter((h) => h[2] < q - 0.002 && h[3] > p + 0.002).sort((s, t) => s[0] - t[0])) { if (h[0] - u > 0.01) sheet(S, 0, p, q, u, h[0], c, m); u = Math.max(u, h[1]); } if (b - u > 0.01) sheet(S, 0, p, q, u, b, c, m); }
}
/** Half round or pointed top over an opening, with a ring of stone. */
function arc(S: Shape, y: number, z: number, R: number, ring: number, c: number, fill: number, code: number, x: number, point = false) {
  const n = 8, P = (t: number, q: number): number[] => { const e = t < Math.PI / 2 ? -1 : 1, a = ((e < 0 ? t : Math.PI - t) * 2) / 3; return point ? [x, y + Math.sin(a) * (R + q) * 0.9, z + e * Math.max(0, Math.cos(a) * (R + q) - R)] : [x, y + Math.sin(t) * q, z - Math.cos(t) * q]; };
  for (let i = 0; i < n; i++) { const t = (Math.PI * i) / n, u = (Math.PI * (i + 1)) / n, up = (v: number[], e: number) => [v[0] + e, v[1], v[2]]; if (ring) S.quad(up(P(t, R + ring), 0.05), up(P(t, R), 0.05), up(P(u, R), 0.05), up(P(u, R + ring), 0.05), c, CUT, true); S.quad([x + 0.045, y, z], up(P(t, R), 0.045), up(P(u, R), 0.045), up(P(u, R), 0.045), fill, code, true); }
}
export function lot(k: Kit, given: Lot) {
  const o: Lot = (given.code ?? BR) === BR ? { ...given, wall: calm(given.wall), side: given.side === undefined ? undefined : calm(given.side) } : given;
  const { x, z, w, r, d, edge, deep, sw, zd } = plot(o), h = new House(k, x, z, w, d, edge, turn(o)), S = h.S, p = h.p, code = o.code ?? BR, trim = o.trim ?? LIME, sash = o.sash ?? DARK, Z = (s: number) => r - s * w, base = o.base, pitch = o.eave !== undefined && !o.slate, E = o.eave ?? o.top - 0.55;
  const rest = o.floors > 1 ? (E - base - (o.first ?? (E - base) / o.floors)) / (o.floors - 1) : E - base, ys = Array.from({ length: o.floors }, (_, i) => (i ? base + (o.first ?? rest) + (i - 1) * rest : base)), high = (i: number) => (ys[i + 1] ?? E) - ys[i], side = o.side ?? o.wall, sm = o.sideCode ?? code, up = pitch || o.slate ? E : o.top - 0.05;
  // The walls. What lies behind a balcony is open.
  const holes: [number, number, number, number][] = []; for (const q of o.parts) if (q.k === 'log') for (const i of span(q.f)) holes.push([Z(q.at[1]), Z(q.at[0]), ys[i], ys[i] + high(i) - 0.42]);
  pierced(S, -0.8, up, -r, r, holes, o.wall, code); S.quad([-d, -0.8, -r], [-d, -0.8, r], [-d, up, r], [-d, up, -r], side, sm); S.quad([0, -0.8, -r], [-d, -0.8, -r], [-d, up, -r], [0, up, -r], side, sm); S.quad([-d, -0.8, r], [0, -0.8, r], [0, up, r], [-d, up, r], side, sm); p.block([[-d, r], [-d, -r], [0, -r], [0, r]], -0.8, up);
  if (o.heel) p.block([[-d - 0.5, r], [-d - 0.5, -r], [-d, -r], [-d, r]], -0.8, 3);
  if (o.foot) S.box(0.04, o.foot[0] / 2 - 0.3, 0, 0.12, o.foot[0] + 0.6, w + 0.02, o.foot[1], o.foot[2] ?? M.STONE, 'bk');
  for (const [y, t, c] of o.bands ?? []) { let u = -r; for (const q of [...holes.filter((v) => v[2] < y + t - 0.02 && v[3] > y + 0.02).sort((s, t) => s[0] - t[0]), [r, r, 0, 0]]) { if (q[0] - u > 0.1) S.box(0.035, y + t / 2, (q[0] + u) / 2, 0.07, t, q[0] - u, c ?? trim, CUT, 'k'); u = Math.max(u, q[1]); } }
  // The edge of the roof.
  if (pitch) { h.gable({ y: E, top: o.top, color: o.roof ?? 0x5d5f63, gable: o.peak ?? o.wall, code: o.peak === undefined ? code : SH, trim, over: o.tight ? 0.06 : 0.28 }); const g = Math.min(1.3, (o.top - E) * 0.42); if (o.attic !== 0) win(S, E + 0.35, 0, 0.75 * (o.attic ?? 1), g, { c: code === H ? trim : 0, f: sash, n: o.attic ?? 1 }); }
  else if (o.slate) {
    const { n, arch = false, run = 1.3, wall = trim } = o.slate, T = o.top, c = o.roof ?? 0x5b6066, f = 0.16, e = Math.min(run * 0.5, 0.7); S.quad([f, E, r], [f, E, -r], [-run, T, -r + e], [-run, T, r - e], c, SH); S.quad([f, E, -r], [-d, E, -r], [-d, T, -r + e], [-run, T, -r + e], c, SH); S.quad([-d, E, r], [f, E, r], [-run, T, r - e], [-d, T, r - e], c, SH); S.quad([-d, E, -r], [-d, E, r], [-d, T, r - e], [-d, T, -r + e], c, SH);
    S.quad([-run, T, r - e], [-run, T, -r + e], [-d, T, -r + e], [-d, T, r - e], 0x77756f, CUT); p.block([[-d, r - e], [-d, -r + e], [-run, -r + e], [-run, r - e]], E, T); S.box(0.12, E - 0.1, 0, 0.44, 0.32, w + (o.tight ? 0.02 : 0.16), o.crownColor ?? trim, CUT); S.box(-run + 0.04, T + 0.05, 0, 0.16, 0.12, w - e * 2, o.crownColor ?? 0x4a4e52, 0);
    for (let i = 0; i < n; i++) { const m = n === 1 ? 0 : -r + (w * (i + 0.5)) / n, ww = n === 1 ? 1.5 : Math.min(1.05, (w / n) * 0.5), H = Math.min(1.65, (T - E) * 0.72), y = E + 0.28; S.box(-run / 2 - 0.05, y + H / 2, m, run + 0.1, H + 0.2, ww + 0.36, wall, CUT, 'b'); win(S, y + 0.1, m, ww, H - 0.15, { c: 0, f: sash, sill: false, n: n === 1 ? 2 : 1 }, 0); if (arch) { arc(S, y + H, m, ww / 2 + 0.05, 0.12, wall, 0x3a4850, M.GLASS, 0); S.box(-run / 2, y + H + 0.18, m, run, ww * 0.5, ww * 0.8, c, SH, 'b'); } else S.box(-run / 2, y + H + 0.14, m, run + 0.35, 0.12, ww + 0.55, c, 0); }
  } else {
    const c = o.crownColor ?? trim; h.flat(o.top - 0.05, { cope: c, low: 0.5, roof: o.roof });
    if (o.crown === 'cornice') { S.box(0.13, o.top - 0.4, 0, 0.28, 0.5, w, c, 0, 'k'); S.box(0.26, o.top - 0.08, 0, 0.56, 0.16, w + (o.tight ? 0.04 : 0.24), c, 0); const n = Math.round(w / 0.55); for (let i = 0; i < n; i++) S.box(0.32, o.top - 0.26, -r + (w * (i + 0.5)) / n, 0.3, 0.2, 0.12, c, 0, 'kt'); }
    else if (o.crown === 'step') { S.box(-0.12, o.top + 0.28, 0, 0.26, 0.62, w * 0.42, o.wall, code, 'b'); S.box(-0.12, o.top + 0.63, 0, 0.36, 0.1, w * 0.42 + 0.12, c, CUT); }
    for (const [a, b, t] of o.peaks ?? []) { const m = Z((a + b) / 2), q = ((b - a) * w) / 2; for (const e of [1, -1]) { const A = [0.01, o.top, m + e * q], B = [0.01, o.top + t, m], C = [0.01, o.top, m], X = (v: number[]) => [-0.24, v[1], v[2]]; if (e > 0) { S.tri(A, C, B, o.wall, code); S.tri(X(C), X(A), X(B), o.wall, code); } else { S.tri(C, A, B, o.wall, code); S.tri(X(A), X(C), X(B), o.wall, code); } S.beam([-0.1, o.top + 0.04, m + e * q], [-0.1, o.top + t + 0.04, m], 0.3, c, CUT); } }
  }
  if (o.pent) { const q = o.pent, X = -q.in, D = Math.max(3, d - q.in - 2.5), y0 = o.top - 0.6, y1 = o.top + q.h, c = q.color ?? 0x8f8d86, m = q.code ?? 0, R = r - 0.35; S.box(X - D / 2, (y0 + y1) / 2, 0, D, y1 - y0, R * 2, c, m, 'b'); S.box(X - D / 2, y1 + 0.05, 0, D + 0.3, 0.12, R * 2 + 0.3, DARK, 0); win(S, o.top + 0.05, 0, R * 1.3, q.h - 0.5, { c: 0, f: DARK, n: 3, one: true, sill: false }, X); if (o.parts.some((v) => v.k === 'log')) { rail(p, [-0.14, o.top + 0.02, r - 0.2], [-0.14, o.top + 0.02, -r + 0.2], 0.95, BLACK, { solid: false }); const n = Math.round(w / 1.4); for (let i = 0; i <= n; i++) { const u = -r + 0.2 + ((w - 0.4) * i) / n; S.beam([-0.14, o.top, u], [-0.14, o.top + 0.97, u], 0.06, BLACK); } } }
  // What stands in the walls.
  const stone = (D: Shape, y: number, u: number, ww: number, hh: number, c = trim, xx = 0) => { D.box(xx + 0.05, y + hh + 0.12, u, 0.1, 0.24, ww + 0.26, c, CUT, 'k'); D.box(xx + 0.07, y - 0.07, u, 0.14, 0.13, ww + 0.2, c, CUT, 'k'); };
  /** What stands on a panel of stone comes out as far as the stone does. */ const on = (z: number, y: number) => { let t = o.ivy ? 0.05 : 0; for (const q of o.parts) if (q.k === 'skin' && z < Z(q.at[0]) && z > Z(q.at[1]) && y > q.y[0] && y < q.y[1]) t = Math.max(t, q.d ?? 0.05); return t; };
  const boards = code === H, G = (n: number): Win => ({ c: boards ? trim : 0, f: sash, n, sill: boards });
  const bars = (a: number, b: number, y: number, c = BLACK, X = 0.12, t = 0.95) => { p.thin.quad([X, y, a], [X, y, b], [X, y + t, b], [X, y + t, a], c, 40); S.beam([X, y + t, a], [X, y + t, b], 0.05, c); S.beam([X, y + 0.05, a], [X, y + 0.05, b], 0.05, c); };
  for (const q of o.parts) {
    if (q.k === 'win') for (const i of span(q.f)) {
      const zc = Z((q.at[0] + q.at[1]) / 2), ww = (q.at[1] - q.at[0]) * w, y = ys[i] + (q.y ?? 0.75), hh = Math.min(q.h ?? 1.75, high(i) - (q.y ?? 0.75) - 0.35), n = q.n ?? Math.max(1, Math.round(ww / 0.95)), v: Win = { ...G(n), f: q.sash ?? sash, one: q.one, bars: q.lites }, X = on(zc, y + 0.3);
      if (q.arch) { const u = ww / n; for (let j = 0; j < n; j++) { const c = zc - ww / 2 + u * (j + 0.5), R = u / 2 - 0.09; win(S, y, c, R * 2, hh - R * 0.8, { ...v, n: 1, c: 0 }, X); arc(S, y + hh - R * 0.8, c, R, 0.14, q.color ?? trim, 0x3a4850, M.GLASS, X); } S.box(0.07, y - 0.07, zc, 0.14, 0.13, ww + 0.1, trim, CUT, 'k'); continue; }
      if (q.cut === 'ring' || (boards && q.cut !== '')) { if (boards) win(S, y, zc, ww, hh, { ...v, c: q.color ?? trim }, X); else { S.box(X + 0.03, y + hh / 2, zc, 0.06, hh + 0.36, ww + 0.36, q.color ?? trim, CUT, 'k'); win(S, y, zc, ww, hh, v, X + 0.05); } } else { win(S, y, zc, ww, hh, { ...v, c: 0 }, X); if (q.cut !== '') stone(S, y, zc, ww, hh, q.color ?? trim, X); }
      if (q.bars) bars(zc + ww / 2 + 0.08, zc - ww / 2 - 0.08, y - 0.05, BLACK, X + 0.12); if (q.box !== undefined) { S.box(0.2, y - 0.02, zc, 0.26, 0.22, ww + 0.1, DARK, 0, 'k'); if (q.box) for (let j = 0; j < Math.round(ww / 0.35); j++) S.ball(0.22, y + 0.16, zc - ww / 2 + 0.17 + j * 0.35, 0.17, 0.15, 0.19, 5, j % 3 ? 0x5f7d42 : q.box, M.FOLIAGE); }
    }
    else if (q.k === 'log') for (const i of span(q.f)) {
      const a = Z(q.at[0]), b = Z(q.at[1]), y0 = ys[i], y1 = y0 + high(i) - 0.42, D = q.deep ?? 1.5, m = (a + b) / 2, ww = a - b, shade = 0x6d655c; S.quad([0, y0, a], [0, y0, b], [-D, y0, b], [-D, y0, a], 0x8d877c, CUT); S.quad([-D, y1, a], [-D, y1, b], [0, y1, b], [0, y1, a], shade, 0);
      S.quad([-D, y0, a], [-D, y1, a], [0, y1, a], [0, y0, a], side, code, true); S.quad([0, y0, b], [0, y1, b], [-D, y1, b], [-D, y0, b], side, code, true); sheet(S, -D, y0, y1, b, a, o.wall, code); win(S, y0 + 0.12, m, ww * 0.82, y1 - y0 - 0.45, { c: 0, f: sash, n: q.n ?? Math.max(2, Math.round(ww / 1.05)), one: true, sill: false }, -D);
      S.box(0.05, y0 - 0.14, m, 0.14, 0.28, ww + 0.1, q.edge ?? trim, CUT, 'k'); S.box(0.04, y1 + 0.13, m, 0.1, 0.26, ww + 0.1, q.edge ?? trim, CUT, 'k'); if (q.solid !== undefined) S.box(-0.12, y0 + 0.45, m, 0.24, 0.9, ww, q.solid, code, 'b'); else bars(a, b, y0, q.bars ?? BLACK, -0.05, 1.0);
      if (q.box) for (let j = 0; j < Math.round(ww / 0.5); j++) S.ball(0.02, y0 + 1.0, b + 0.25 + j * 0.5, 0.18, 0.18, 0.24, 5, j % 2 ? 0x5f7d42 : q.box, M.FOLIAGE);
    }
    else if (q.k === 'bay') {
      const F = span(q.f), zc = Z((q.at[0] + q.at[1]) / 2), ww = (q.at[1] - q.at[0]) * w, i0 = F[0], i1 = F[F.length - 1], ground = i0 === 0, y0 = ground ? -0.3 : ys[i0] - 0.15, y1 = i1 === o.floors - 1 && !pitch && !o.slate ? o.top - 0.1 : ys[i1] + high(i1) - (i1 === o.floors - 1 ? 0.25 : 0.05), s = q.shape ?? 'slant', dep = q.deep ?? (s === 'square' ? 0.6 : 0.85), c = q.wall ?? o.wall, m = q.code ?? code, slope = s === 'square' ? 0.02 : s === 'round' ? ww * 0.3 : Math.min(0.8, ww * 0.26), full = !pitch && !o.slate && i1 === o.floors - 1, hh0 = q.h ?? 1.7;
      const face = (D: Shape, l: number, j: number) => {
        for (const i of F) { const y = ys[i] + (q.y ?? 0.75), hh = Math.min(hh0, high(i) - (q.y ?? 0.75) - 0.35), mid = j === 1, n = mid ? q.n ?? (l > 1.5 ? 2 : 1) : 1, vw = mid ? l - 0.4 : Math.min(l - 0.25, 0.8); if (s === 'square' && !mid) continue; if (vw > 0.35) { win(D, y, 0, vw, hh, { c: m === H || q.code === 0 ? trim : 0, f: q.sash ?? sash, n, sill: false }); if (m !== H && q.code !== 0) stone(D, y, 0, vw, hh); }
          if (i > i0 && q.band !== undefined) D.box(0.03, ys[i] - 0.05, 0, 0.08, 0.3, l, q.band, CUT, 'k');
          if (q.dots !== undefined) for (const yy of [ys[i] + 0.05, ys[i] + 0.38]) for (let e = 0; e < Math.floor(l / 0.42); e++) D.box(0.02, yy + (e % 2) * 0.05, -l / 2 + 0.25 + e * 0.42, 0.05, 0.15, 0.15, q.dots, CUT, 'k'); }
        if (o.foot && ground) sheet(D, 0.02, -0.3, o.foot[0], -l / 2, l / 2, o.foot[1], o.foot[2] ?? M.STONE); if (full) { D.box(0.08, o.top - 0.12, 0, 0.2, 0.2, l + 0.12, o.crownColor ?? trim, CUT); if (o.crown === 'cornice') D.box(0.14, o.top - 0.42, 0, 0.3, 0.45, l + 0.2, o.crownColor ?? trim, 0, 'k'); } if (!ground) D.box(0.04, y0 + 0.08, 0, 0.12, 0.2, l + 0.08, q.band ?? trim, CUT);
      };
      h.bay(zc, ww, dep, slope, y0, y1, c, m, face, full ? { edge: o.crownColor ?? trim, under: trim } : { roof: q.roof ?? o.roof ?? 0x5d5f63, rise: 0.35, edge: trim, under: trim });
    }
    else if (q.k === 'skin') { const a = Z(q.at[0]), b = Z(q.at[1]), t = q.d ?? 0.05; S.box(t / 2, (q.y[0] + q.y[1]) / 2, (a + b) / 2, t, q.y[1] - q.y[0], a - b, q.color, q.code ?? M.STONE, 'k'); }
    else if (q.k === 'hang') for (const i of span(q.f)) {
      const zc = Z((q.at[0] + q.at[1]) / 2), ww = (q.at[1] - q.at[0]) * w, D = q.deep ?? 0.95, y = ys[i], c = q.color ?? BLACK, hh = Math.min(2.15, high(i) - 0.5), dw = ww * 0.72; if (q.ring !== undefined) S.box(0.03, y + hh / 2 + 0.1, zc, 0.06, hh + 0.4, dw + 0.4, q.ring, CUT, 'k'); win(S, y + 0.08, zc, dw, hh, { c: 0, f: sash, n: q.n ?? 3, one: true, sill: false, bars: [2, 4] }, q.ring === undefined ? 0 : 0.05);
      S.box(D / 2, y - 0.02, zc, D, 0.12, ww, c, 0, 'k'); for (const e of [1, -1]) { S.beam([0.03, y - 0.75, zc + e * (ww / 2 - 0.2)], [D * 0.8, y - 0.05, zc + e * (ww / 2 - 0.2)], 0.07, c); p.thin.quad([0, y, zc + (e * ww) / 2], [D, y, zc + (e * ww) / 2], [D, y + 1, zc + (e * ww) / 2], [0, y + 1, zc + (e * ww) / 2], c, 40); } bars(zc + ww / 2, zc - ww / 2, y, c, D, 1.0);
    }
    else if (q.k === 'shop') { const a = Z(q.at[0]), b = Z(q.at[1]), T = q.h ?? 3.1, low = q.low ?? 0.45, c = q.frame ?? DARK, n = q.n ?? Math.max(1, Math.round((a - b) / 1.7)), u = (a - b) / n, bar = q.bar ?? T - 0.65; S.box(0.04, (T + 0.1) / 2, (a + b) / 2, 0.08, T + 0.1, a - b + 0.12, c, 0, 'bk'); for (let i = 0; i < n; i++) { const A = b + u * i + 0.06, B = A + u - 0.12; sheet(S, 0.09, low, bar - 0.06, A, B, 0x4a555b, M.WINDOW); inside(p, q.goods ?? goodsOf('', o.n), 0.1, low, bar - 0.06, A, B, (o.n + i) % 5); if (bar < T - 0.2) sheet(S, 0.09, bar + 0.04, T - 0.04, A, B, 0x4a555b, M.GLASS); } }
    else if (q.k === 'cloth') { const a = Z(q.at[0]), b = Z(q.at[1]), y = q.y ?? 3.5, D = q.deep ?? 1.1; for (const [A, B, c, e] of [[[0.08, y], [D, y - 0.85], q.color, 0], [[D, y - 0.85], [D, y - 1.12], q.color, 0]] as const) p.thin.quad([A[0], A[1], a], [A[0], A[1], b], [B[0], B[1], b], [B[0], B[1], a], c, M.FABRIC + e); for (const e of [a, b]) p.thin.quad([0.08, y, e], [D, y - 0.85, e], [D, y - 1.12, e], [0.08, y - 1.12, e], q.color, M.FABRIC); if (q.text) p.board(Math.min((a - b) * 0.8, q.text.length * 0.3), 0.36, label(q.text, '#f3eee0', `#${q.color.toString(16).padStart(6, '0')}`), D * 0.55 + 0.05, y - 0.42, (a + b) / 2, { px: 56, lean: Math.atan2(D - 0.08, 0.85) }); }
    else if (q.k === 'round') { S.disc(0.03, q.y, Z(q.at), q.r + 0.12, 16, q.color ?? trim, CUT); S.disc(0.05, q.y, Z(q.at), q.r, 16, 0x46555c, M.GLASS); }
    else if (q.k === 'gable') { const a = Z(q.at[0]), b = Z(q.at[1]), m = (a + b) / 2, y = q.y, t = y + q.h, B = -(q.back ?? 4), c = o.roof ?? 0x5b6066, O = 0.22; if (y > E) sheet(S, 0.03, E, y, b, a, o.wall, code); S.tri([0.03, y, a], [0.03, y, b], [0.03, t, m], o.wall, code); S.quad([O, y - 0.1, b - 0.12], [B, y - 0.1, b - 0.12], [B, t + 0.06, m], [O, t + 0.06, m], c, SH, true); S.quad([B, y - 0.1, a + 0.12], [O, y - 0.1, a + 0.12], [O, t + 0.06, m], [B, t + 0.06, m], c, SH, true); for (const e of [a + 0.12, b - 0.12]) S.beam([O, y - 0.1, e], [O, t + 0.02, m], 0.16, trim); if (q.win) win(S, y + 0.25, m, q.win, Math.min(1.3, q.h * 0.4), { c: 0, f: sash, n: q.win > 1 ? 2 : 1 }, 0.03); }
    else if (q.k === 'raise') { const a = Z(q.at[0]), b = Z(q.at[1]), D = Math.min(d - 1, q.deep ?? 7), y0 = o.top - 0.5, y1 = o.top + q.h, m = (a + b) / 2; S.box(0.1 - D / 2, (y0 + y1) / 2, m, D, y1 - y0, a - b, q.wall, q.code ?? code, 'b'); S.box(0.1 - D / 2, y1 + 0.06, m, D + 0.2, 0.14, a - b + 0.2, o.crownColor ?? trim, CUT); p.block([[0.1, a], [0.1, b], [0.1 - D, b], [0.1 - D, a]], y0, y1); const n = q.n ?? 0, u = (a - b) / Math.max(1, n); for (let i = 0; i < n; i++) win(S, o.top + 0.45, b + u * (i + 0.5), Math.min(1.1, u * 0.55), Math.min(1.8, q.h - 0.9), { c: 0, f: sash, sill: false }, 0.1); }
    else if (q.k === 'sign') { const a = Z(q.at[0]), b = Z(q.at[1]); p.board(a - b, q.h ?? 0.5, label(q.text, q.ink ?? '#f1ece0', q.back ?? '#2a2c2e'), 0.13, q.y, (a + b) / 2, { px: 56 }); }
    else if (q.k === 'entry') { const c = q.color ?? trim, zc = Z(q.at), ww = q.w ?? 1, hh = q.h ?? 2.2, X = on(zc, 1); if (q.arch) { const R = ww / 2; S.box(X + 0.03, hh / 2, zc, 0.06, hh, ww + 0.5, c, CUT, 'k'); arc(S, hh, zc, R, 0.28, c, 0x3a4850, M.GLASS, X + 0.02, q.arch === 'pointed'); door(S, 0.06, zc, Math.min(1.7, ww - 0.1), q.leaf ?? DARK, { c: 0, g: q.glass ?? 'full', h: hh - 0.1 }, X + 0.05); } else door(S, 0.06, zc, ww, q.leaf ?? 0x4a3b30, { c, g: q.glass ?? 'half', h: hh, side: q.side ?? 0, over: q.over ?? 0.35 }, X + 0.03); }
  }
  if (o.ivy) { const n = 9; for (let i = 0; i < n; i++) { const a = -r + (w * i) / n, b = a + w / n, t = ys[1] + (E - ys[1]) * (0.55 + 0.4 * Math.abs(Math.sin(i * 2.3 + o.n))); sheet(S, 0.035, i % 3 ? ys[1] - 0.6 : ys[1] + 0.3, t, a, b, 0x4f6b3a, M.IVY); } }
  // The way in: door, landing, stairs, walk.
  const D = o.door; let end = 0, gate = 0;
  if (D) {
    const ring = D.ring ?? (boards ? trim : 0), leaf = D.leaf ?? 0x3a3330, step = D.step ?? (boards ? 0x8d9297 : 0xbab3a4), wood = D.wood ?? boards, rc = D.bars ?? (boards ? WHITE : BLACK), post = D.post ?? WHITE; gate = zd;
    for (const u of D.twin ? [zd + 0.5, zd - 0.5] : [zd]) door(S, base, u, 0.92, leaf, { c: ring, g: D.glass ?? 'half', over: 0.35 }, on(zd, base + 1)); const a = Math.min(r - 0.02, zd + sw / 2 + 0.35), b = Math.max(-r + 0.02, zd - sw / 2 - 0.35);
    if (D.porch === 'wide') { h.porch(-r + 0.05, r - 0.05, deep, base, { posts: [r - 0.16, -r + 0.16, zd + (D.at > 0.5 ? 1 : -1) * (sw / 2 + 0.16)], post, pw: 0.2, gap: [zd + sw / 2 + 0.02, zd - sw / 2 - 0.02], rail: rc, h: 2.4, floor: wood ? step : 0x9a958a, skirt: 0xc9c5ba }); h.shed(-r + 0.05, r - 0.05, deep + 0.05, base + 2.64, 0.45, { roof: D.roof ?? 0x6c6f73, trim: post }); }
    else if (D.porch === 'posts' || D.porch === 'stack') { const last = D.porch === 'stack' ? Math.min(1, o.floors - 1) : 0; for (let i = 0; i <= last; i++) h.porch(b, a, deep, ys[i], { posts: [a - 0.12, b + 0.12], post, gap: i ? undefined : [zd + sw / 2 + 0.02, zd - sw / 2 - 0.02], rail: rc, h: Math.min(2.4, high(i) - 0.5), floor: step, skirt: i ? -1 : wood ? 0xc9c5ba : step }); h.hood((a + b) / 2, a - b, deep + 0.05, ys[last] + Math.min(2.4, high(last) - 0.5) + 0.23, 0.6, { roof: D.roof ?? 0x6c6f73, trim: post }); }
    else if (base > 0.3) { p.floor(0, b + 0.2, deep, a - 0.2, base, step, wood ? M.PLANKS : CUT, wood ? 0.16 : base + 0.5); for (const u of [a - 0.24, b + 0.24]) rail(p, [0.02, base, u], [deep, base, u], 0.92, rc); if (wood && base > 0.6) for (const u of [a - 0.28, b + 0.28]) S.box(deep - 0.08, base / 2 - 0.2, u, 0.12, base + 0.3, 0.12, rc, 0, 'tb'); }
    if (D.porch === 'hood') h.hood(zd, sw + 0.3, 1.0, base + 2.62, 0.55, { roof: D.roof ?? 0x5d5f63, trim: post, brackets: true }); else if (D.porch === 'slab') { S.box(0.55, base + 2.62, zd, 1.1, 0.16, sw + 0.2, post, CUT); if (D.ring) for (const u of [1, -1]) S.box(0.12, base + 1.3, zd + u * 0.68, 0.2, 2.55, 0.22, D.ring, CUT, 'k'); }
    const run = Math.max(base * 1.05, Math.min(base * 1.6, edge - deep - 0.3)); end = base > 0.3 ? h.steps(deep, zd, sw, base, step, { rail: rc, side: wood ? undefined : step, code: wood ? 0 : CUT, run }) : 0; h.number(o.n, 0.06 + on(zd, base + 1), base + 1.75, zd - (D.at > 0.5 ? -1 : 1) * ((D.twin ? 1.1 : 0.62) + (ring ? 0.12 : 0)), 0.28);
  }
  if (o.garden !== false && base > 1) { const [a, b] = o.garden ?? (D ? (D.at > 0.5 ? [0.08, 0.5] : [0.5, 0.92]) : [0.1, 0.9]), bay = o.parts.find((q) => q.k === 'bay' && span(q.f)[0] === 0); if (!bay || o.garden) { const ww = (b - a) * w, hh = Math.min(0.9, base - 0.55), X = o.foot ? 0.1 : 0.02, m = Z((a + b) / 2), n = Math.max(1, Math.round(ww / 1.5)), u = ww / n; for (let i = 0; i < n; i++) { const c = m - ww / 2 + u * (i + 0.5), q = Math.min(1.25, u - 0.3); win(S, 0.3, c, q, hh, { c: 0, f: sash, n: q > 0.9 ? 2 : 1, one: true, sill: false }, X); if (!boards) S.box(X + 0.03, 0.3 + hh + 0.08, c, 0.08, 0.16, q + 0.2, trim, CUT, 'k'); } } }
  // Sides and back.
  if (o.flank) h.on(o.flank.s, (D, at) => {
    const { n, low = 'windows', doors = [] } = o.flank!, u = (d - 2.4) / n, wide = Math.min(1.0, u * 0.45), put = (y: number, s: number, ww: number, hh: number, k = 1) => { const q = at(s); win(D, y, q, ww, hh, { c: boards ? trim : 0, f: sash, n: k, sill: boards }); if (!boards) stone(D, y, q, ww, hh); };
    for (let i = 0; i < n; i++) { const s = 1.2 + u * (i + 0.5); for (const [j, y] of ys.entries()) { if (j || low === 'windows') { const pair = (i * 2 + n) % 5 === 2 && u > 2.6; put(y + 0.8, s, pair ? 1.7 : wide, Math.min(1.65, high(j) - 1.15), pair ? 2 : 1); } else if (low === 'high') put(y + 1.8, s, 0.9, 0.8); } if (low === 'shop' && i < n * 0.4) { sheet(D, 0.04, 0.4, 3.2, at(s) - u * 0.42, at(s) + u * 0.42, DARK); sheet(D, 0.055, 0.8, 2.5, at(s) - u * 0.36, at(s) + u * 0.36, 0x4a555b, M.WINDOW); sheet(D, 0.055, 2.6, 3.1, at(s) - u * 0.36, at(s) + u * 0.36, 0x4a555b, M.GLASS); } }
    for (const s of doors) { D.box(0.03, 1.2, at(s), 0.06, 2.6, 1.3, trim, CUT, 'k'); door(D, 0.08, at(s), 0.95, 0x4a3b30, { c: 0, g: 'half', over: 0.2 }, 0.05); }
    for (const [y, t, c] of o.bands ?? []) D.box(0.035, y + t / 2, at(d / 2), 0.07, t, d, c ?? trim, CUT, 'k'); if (o.foot) D.box(0.04, o.foot[0] / 2 - 0.3, at(d / 2), 0.08, o.foot[0] + 0.6, d, o.foot[1], o.foot[2] ?? M.STONE, 'k');
    if (o.crown === 'cornice') { D.box(0.13, o.top - 0.4, at(d / 2), 0.28, 0.5, d, o.crownColor ?? trim, 0, 'k'); D.box(0.26, o.top - 0.08, at(d / 2), 0.56, 0.16, d, o.crownColor ?? trim, 0); }
  });
  const free = o.flank ? (o.blind || undefined ? undefined : o.flank.s === 'l' ? 'r' : 'l') : o.blind === 'lr' ? undefined : o.blind === 'l' ? 'r' : o.blind === 'r' ? 'l' : 'both'; if (free) h.sides(ys.flatMap((y, i) => (i || base > 0.3 ? [[3.4, y + 0.85], [8.4, y + 0.85]] : [[8.4, y + 1.2]]) as [number, number][]), { ...G(1), c: 0, only: free === 'both' ? undefined : (free as 'l' | 'r') });
  if (!o.heel) h.rear(ys.map((y, i) => (i || !o.shut ? Math.max(0.1, y) : 0.1)), { c: 0, f: sash, deck: d > 9 && base > 0.3 ? 1.4 : 0 });
  // The garden before it.
  if (D && base > 0.3 && edge - end > 0.4) h.walk(zd, 1.2, end, edge + 0.1);
  if (o.hedge !== undefined && edge > 1.6) { const s = D && D.at < 0.5 ? -1 : 1, from = s > 0 ? r - 0.3 : -r + 0.3, to = D ? zd + s * (sw / 2 + 0.5) : -from, n = Math.max(2, Math.round(Math.abs(from - to) / 0.6)), bay = o.parts.some((q) => q.k === 'bay' && span(q.f)[0] === 0) ? 0.95 : 0.2; h.row(Math.min(edge - 0.7, bay + 0.55), from, to, n, 0.4, o.hedge, 0.8); if (edge > 3.4) h.row(edge - 0.65, from, to, n + 1, 0.3, 0x6a7f3c, 0.5); }
  const gap = Math.max(1.25, sw - 0.1), one = o.tight ? 0.04 : 0.3; if (edge > 1.1 && o.fence !== '' && o.fence) {
    if (o.fence === 'pickets') h.pickets(gate, { l: r + one, r: r + one, gap }); else h.iron(gate, { h: 1.3, l: r + one, r: r + one, gap, color: o.fence === 'white' ? 0xe9e8e2 : IRON, sides: (o.side_ ?? 0) < o.edge - 0.8 ? 'r' : '', back: Math.max(0.6, (o.side_ ?? 0) + edge - o.edge) });
    if (o.piers !== undefined) for (const u of [gate + gap / 2 + 0.25, gate - gap / 2 - 0.25, r - 0.2, -r + 0.2]) if (Math.abs(u) < r + 0.1) { const y = p.under(edge - 0.12, u); S.box(edge - 0.12, y + 0.75, u, 0.42, 1.5, 0.42, o.piers, BR, 'b'); S.box(edge - 0.12, y + 1.54, u, 0.52, 0.1, 0.52, LIME, CUT); p.post(edge - 0.12, u, 0.24, y - 0.2, y + 1.6); }
  }
}

/** Rows of lots: a site for every five, so that only what is near is made. */
export function rows(g: Game, all: Record<string, Lot[]>) {
  for (const [id, L] of Object.entries(all)) {
    for (const o of L) {
      const [a, n, b, s] = o.box, e = 0.12, v = plot(o), A = turn(o) + TIP, at = (u: number, t: number): [number, number] => [v.x + u * Math.cos(A) + t * Math.sin(A), v.z - u * Math.sin(A) + t * Math.cos(A)], ring = (u0: number, u1: number, w0: number, w1: number, q: object) => g.world.clearing([at(u0, w0), at(u1, w0), at(u1, w1), at(u0, w1)], { cars: false, furniture: false, ...q });
      g.world.clearing(o.spot ? [at(0.3, -v.r), at(0.3, v.r), at(-v.d, v.r), at(-v.d, -v.r)] : [[a - e, n - e], [b + e, n - e], [b + e, s + e], [a - e, s + e]], { buildings: true, doors: true, cars: false, furniture: false });
      // The garden before it is made here too, so the rules put no fence and no plants of their own there. No tree of the map grows through porch or stairs.
      ring(-0.9, v.edge + 0.15, -v.r - 0.4, v.r + 0.4, { trees: false, doors: true }); ring(-0.5, Math.min(v.edge, v.deep + 0.6), -v.r, v.r, {}); if (o.door) ring(0, v.edge, v.zd - v.sw / 2 - 0.4, v.zd + v.sw / 2 + 0.4, {});
    }
    const parts: Lot[][] = []; for (let i = 0; i < L.length; i += 5) parts.push(L.slice(i, i + 5)); const mid = (R: Lot[], i: 0 | 1) => R.reduce((t, o) => t + (o.box[i] + o.box[i + 2]) / 2, 0) / R.length;
    quarter(g, `ra-${id}`, mid(L, 0), mid(L, 1), parts.map((R, i) => [`ra-${id}-${i}`, mid(R, 0), mid(R, 1), 'chunk' as const, (k: Kit) => { k.cast = 90; }, ...R.map((o) => (k: Kit) => lot(k, o))]));
  }
}

