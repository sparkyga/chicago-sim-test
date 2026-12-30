import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { curtain, each, mine, win, type Win } from './facade';
import { box, write, type Draw, type Kit, type Place } from './kit';
import { flat, type XZ } from './roofs';
import { goodsOf, inside, type Inside } from '../hoods/northcenter-shops';

/** Parts for whole houses: a body from the mapped outline, fronts with openings in them, rails, steps, lettering, bunting. In the frame of a wall +x points out of
 *  it and z runs to the reader's left. The shell of a group is seen from both sides, so no face needs to be drawn twice. */
const B = M.BRICK, CUT = M.CONCRETE, G = M.GLASS;
export const LIME = 0xd2c7ae, IRON = 0x23262a, DARK = 0x2a2624, COMMON = 0x9b8676;
export const rnd = (n: number) => { const v = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };

export interface House { ring: XZ[]; y: number; h: number; wall: number; side?: number; code?: number; parapet?: number; roof?: number; /** Which way the streets are. */ to: XZ | XZ[]; coping?: number; /** Outlines that stop people, where that is not the whole house: recesses one can step into. */ solid?: XZ[][] }
/** A house from its outline: plain brick with a few windows at the sides and the back, `front` for every wall that looks at the street. The roof is a floor, the parapet a fence. */
export function house(k: Kit, o: House, front: (S: Shape, l: number, i: number, p: Place) => void) {
  const { ring, h, wall, side = COMMON, code = B, parapet = 0.9, roof = 0x9d978b, coping = LIME } = o, to = (typeof o.to[0] === 'number' ? [o.to] : o.to) as XZ[], n = ring.length;
  const p = k.at(ring.reduce((s, q) => s + q[0], 0) / n, ring.reduce((s, q) => s + q[1], 0) / n, 0, o.y), r = mine(p, ring), T = h - parapet;
  each(p, r, (S, l, i) => {
    const a = ring[i], b = ring[(i + 1) % n], street = to.some((t) => (-(b[1] - a[1]) * t[0] + (b[0] - a[0]) * t[1]) / l > 0.6), q = (x: number, lo: number, hi: number, c: number, m: number, s = 1) => S.quad([x, lo, (l / 2) * s], [x, lo, (-l / 2) * s], [x, hi, (-l / 2) * s], [x, hi, (l / 2) * s], c, m);
    if (street) front(S, l, i, p); else { q(0, -1, h, side, B); const m = Math.floor(l / 5.5); for (let j = 0; j < 3; j++) for (let e = 0; e < m; e++) if (3.6 + j * 3.4 < h && rnd(i * 31 + j * 7 + e) > 0.25) plain(S, 1.3 + j * 3.4, -l / 2 + (l * (e + 0.5)) / m, 0.95, 1.6, rnd(i + j + e * 3) > 0.55); }
    q(-0.24, T, h, street ? wall : side, code, -1); S.box(-0.12, h + 0.04, 0, 0.36, 0.1, l, coping, CUT);
    p.fence(...edge(r, i), T - 0.2, h + 0.05);
  });
  flat(p.draw, r, T, roof, CUT); for (const q of o.solid ?? [ring]) p.block(mine(p, q), -1, T);
  return { p, r, T };
}
/** A window for walls nobody comes close to: flat, ten triangles. */
export function plain(S: Shape, y: number, z: number, w: number, h: number, lit: boolean) { const q = (x: number, a: number, b: number, lo: number, hi: number, c: number, m = 0) => S.quad([x, lo, z + b], [x, lo, z + a], [x, hi, z + a], [x, hi, z + b], c, m), r = w / 2; q(0.02, -r - 0.07, r + 0.07, y - 0.05, y + h + 0.05, DARK); q(0.035, -r, r, y, y + h, 0x2c353b, lit ? M.WINDOW : G); q(0.05, -r, r, y + h * 0.5, y + h * 0.5 + 0.06, DARK); q(0.03, -r - 0.15, r + 0.15, y - 0.25, y - 0.05, LIME, CUT); q(0.03, -r - 0.15, r + 0.15, y + h + 0.05, y + h + 0.28, LIME, CUT); }
export const edge = (r: XZ[], i: number): [number, number, number, number] => { const a = r[i], b = r[(i + 1) % r.length]; return [a[0], a[1], b[0], b[1]]; };

/** Coping on a wall round an outline, mitred at the corners: `out` metres over the wall outside, `inn` inside. */
export function rim(S: Shape, r: XZ[], y0: number, y1: number, out: number, inn: number, color: number, code: number = CUT) {
  const n = r.length, side = (i: number): XZ => { const [ax, az, bx, bz] = edge(r, (i + n) % n), l = Math.hypot(bx - ax, bz - az); return [-(bz - az) / l, (bx - ax) / l]; };
  const at = (i: number, d: number, y: number) => { const [a, b] = side(i - 1), [c, e] = side(i), k = d / Math.max(0.35, 1 + a * c + b * e), v = r[i % n]; return [v[0] + (a + c) * k, y, v[1] + (b + e) * k]; };
  for (let i = 0; i < n; i++) { const j = i + 1; S.quad(at(i, out, y1), at(j, out, y1), at(j, -inn, y1), at(i, -inn, y1), color, code); S.quad(at(i, out, y0), at(j, out, y0), at(j, out, y1), at(i, out, y1), color, code); S.quad(at(j, -inn, y0), at(i, -inn, y0), at(i, -inn, y1), at(j, -inn, y1), color, code); }
}
/** The smallest thing that still looks like a flower from above: two leaves of a roof. */
export function bud(S: Shape, x: number, y: number, z: number, r: number, color: number) { const a = y - r * 0.4, b = y + r * 0.8; S.quad([x - r, a, z + r], [x + r, a, z + r], [x + r * 0.7, b, z], [x - r * 0.7, b, z], color); S.quad([x + r, a, z - r], [x - r, a, z - r], [x - r * 0.7, b, z], [x + r * 0.7, b, z], color); }
/** A shrub `h` high on the ground at `y`, with `n` small blossoms on its upper half. */
export function shrub(S: Shape, x: number, y: number, z: number, r: number, h: number, green: number, n = 0, color = 0xe9e4da, turn = 0) {
  S.ball(x, y, z, r, h, r, 5, green, M.FOLIAGE, -0.1);
  for (let i = 0; i < n; i++) { const a = turn + i * 2.4, e = 0.25 + (0.62 * i) / n, k = Math.cos(e * Math.PI / 2); bud(S, x + Math.cos(a) * r * k, y + Math.sin(e * Math.PI / 2) * h, z + Math.sin(a) * r * k, 0.05, color); }
}

/** An opening in a front: from z0 to z1 and from y0 to y1, `d` deep. `back` draws what is at its end, in the plane x = -d. */
export interface Hole { z: [number, number]; y: [number, number]; d: number; floor?: number; inner?: number; ceil?: number; back?: (x: number) => void }
/** Front wall with openings one can look into. */
export function pierced(S: Shape, l: number, y0: number, y1: number, color: number, code: number, holes: Hole[], x = 0) {
  const ys = [...new Set([y0, y1, ...holes.flatMap((h) => h.y)])].filter((v) => v >= y0 && v <= y1).sort((a, b) => a - b), face = (a: number, b: number, lo: number, hi: number) => { if (b - a > 0.005) S.quad([x, lo, b], [x, lo, a], [x, hi, a], [x, hi, b], color, code); };
  for (let i = 0; i + 1 < ys.length; i++) { const m = (ys[i] + ys[i + 1]) / 2; let at = -l / 2; for (const h of holes.filter((e) => e.y[0] < m && e.y[1] > m).sort((a, b) => a.z[0] - b.z[0])) { face(at, h.z[0], ys[i], ys[i + 1]); at = h.z[1]; } face(at, l / 2, ys[i], ys[i + 1]); }
  for (const { z: [a, b], y: [lo, hi], d, floor = 0x8d867a, inner = color, ceil = 0xbdb5a4, back } of holes) {
    const e = x - d; S.quad([e, lo, b], [x, lo, b], [x, lo, a], [e, lo, a], floor, CUT); S.quad([e, hi, a], [x, hi, a], [x, hi, b], [e, hi, b], ceil);
    S.quad([x, lo, a], [e, lo, a], [e, hi, a], [x, hi, a], inner, code); S.quad([e, lo, b], [x, lo, b], [x, hi, b], [e, hi, b], inner, code); S.quad([e, lo, b], [e, lo, a], [e, hi, a], [e, hi, b], inner, code);
    back?.(e);
  }
}
/** Iron rail along z, standing on y: two rails and flat bars. */
export function iron(S: Shape, x: number, a: number, b: number, y: number, h = 1, color = IRON, step = 0.19) {
  const l = b - a, m = (a + b) / 2, n = Math.max(1, Math.round(l / step)); for (const e of [h, 0.12]) S.box(x, y + e, m, 0.05, e === h ? 0.06 : 0.04, l, color);
  for (let i = 0; i <= n; i++) { const z = a + (l * i) / n; S.quad([x, y + 0.1, z + 0.014], [x, y + 0.1, z - 0.014], [x, y + h, z - 0.014], [x, y + h, z + 0.014], color, 0); }
  for (let i = 0, m2 = Math.max(1, Math.round(l / 1.9)); i <= m2; i++) S.box(x, y + h / 2 + 0.05, a + (l * i) / m2, 0.05, h - 0.1, 0.05, color, 0, 'tb'); // posts, which still show when the bars between them are too thin
}
/** Glass doors in a row, for the back of a loggia. */
export const doors = (S: Shape, z: number, w: number, y: number, h: number, n: number, frame = DARK, lit = true) => (x: number) => win(S, x, y + 0.04, z, w, h, { cols: n, rows: 3, frame, sill: false, lit });
export const sash = (S: Shape, y: number, z: number, w: number, h: number, seed: number, o: Win = {}) => win(S, 0, y, z, w, h, { cols: 1, rows: 2, trim: LIME, frame: DARK, head: 0.24, lit: rnd(seed) > 0.45, ...o });
/** Raised letters or a board in the frame of a front. */
export const words = (p: Place, t: string, x: number, y: number, z: number, w: number, h: number, fg: string, bg: string, o: { font?: string; weight?: number; lit?: boolean; size?: number } = {}) => p.board(w, h, (c, W, H) => { box(c, 0, 0, W, H, bg); write(c, t, W / 2, H / 2, W * 0.94, H * (o.size ?? 0.7), fg, { lit: true, ...o }); }, x, y, z, { on: true, px: Math.min(120, 760 / w) });
/** Half a rosette in red, white and blue, as they hang on opening day. */
const FAN: Draw = (c, W, H) => { c.clearRect(0, 0, W, H); const R = Math.min(W / 2, H) - 1; for (const [r, col] of [[1, '#b3262e'], [0.7, '#f3efe4'], [0.42, '#274a86']] as const) { c.fillStyle = col; c.beginPath(); c.arc(W / 2, 0, R * r, 0, Math.PI); c.fill(); } c.strokeStyle = 'rgba(30,20,20,.22)'; c.lineWidth = 1; for (let i = 1; i < 9; i++) { const a = (Math.PI * i) / 9; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2 + Math.cos(a) * R, Math.sin(a) * R); c.stroke(); } };
export function fans(p: Place, x: number, y: number, a: number, b: number, n: number) { const w = (b - a) / n; for (let i = 0; i < n; i++) p.board(w * 0.94, w * 0.47, FAN, x, y - w * 0.235, a + w * (i + 0.5), { on: true, key: 'fan', cut: true, px: 64 }); }

/** Go to the front edge of a stand or any edge of an outline: +x points away from it. */
export function edgeOf(p: Place, q: XZ[], i = 0) { const r = mine(p, q), a = r[i], b = r[(i + 1) % r.length]; p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); return Math.hypot(b[0] - a[0], b[1] - a[1]); }

/** Stone steps up to a door, from the street wall outwards. */
export function stoop(p: Place, S: Shape, z: number, w: number, y: number, color = LIME, x = 0) { const n = Math.round(y / 0.18); for (let i = 0; i < n; i++) { const h = y - (i * y) / n; S.box(x + 0.3 + i * 0.28 + (i ? 0.16 : 0), h / 2 - 0.2, z, i ? 0.28 : 0.6, h + 0.4, w, color, CUT, 'kb'); } p.bump(x, x + 0.6, z - w / 2, z + w / 2, -0.5, y); }
/** A shop between z0 and z1 of a front, up to `top`: panel, glass in slim bars, a door, a name board, an awning if it has a cloth. */
export interface Shop { z: [number, number]; name?: string; fg?: string; bg?: string; frame?: number; cloth?: number | [number, number]; door?: number; top?: number; font?: string; seed?: number; /** Paint the shop behind the glass: what is there, or `true` for what the sign says. */ goods?: Inside | true }
export function shop(p: Place, S: Shape, o: Shop) {
  const { z: [a, b], name, fg = '#f4ecd8', bg = '#24282a', frame = DARK, cloth, top = 3.9, seed = 1 } = o, w = b - a, m = (a + b) / 2, door = o.door ?? a + 0.85, L = 0.55, H = top - 0.95;
  S.quad([0.02, -0.6, b], [0.02, -0.6, a], [0.02, top, a], [0.02, top, b], frame);
  const pane = (u: number, v: number) => { if (v - u < 0.5) return; const n = Math.max(1, Math.round((v - u) / 1.35)); curtain(S, 0.05, L, H, u, v, n, 1, { glass: 0x20272a, bar: frame, lit: 0.95, seed }); if (o.goods) { inside(p, o.goods === true ? goodsOf(name, seed) : o.goods, 0.06, L, H, u, v, Math.abs(Math.round(seed)) % 3); return; } for (let i = 0; i < n * 2; i++) { const e = u + ((v - u) * (i + 0.5)) / (n * 2), h = 0.22 + rnd(seed * 7 + i) * 0.5; S.quad([0.075, L + 0.06, e + 0.2], [0.075, L + 0.06, e - 0.2], [0.075, L + h, e - 0.2], [0.075, L + h, e + 0.2], [0xb9674a, 0xd8c39a, 0x4f7d86, 0x8a9a5b, 0xc79a3e][Math.floor(rnd(seed * 3 + i * 5) * 5)]); } };
  pane(a + 0.18, door - 0.62); pane(door + 0.62, b - 0.18); win(S, 0.03, 0.04, door, 0.98, H - 0.1, { cols: 1, rows: 1, frame, sill: false, lit: true });
  if (name) { S.box(0.12, top - 0.42, m, 0.26, 0.74, w, parseInt(bg.slice(1), 16), 0, 'k'); words(p, name, 0.265, top - 0.42, m, Math.min(w - 0.4, name.length * 0.42 + 0.9), 0.56, fg, bg, { font: o.font }); }
  if (cloth !== undefined) { const [c, e] = Array.isArray(cloth) ? cloth : [cloth, cloth], n = c === e ? 1 : Math.max(4, Math.round(w / 0.5)), T = p.thin, y = top - 0.85; for (let i = 0; i < n; i++) { const u = a + (w * i) / n, v = a + (w * (i + 1)) / n, k = i % 2 ? e : c; T.quad([0.1, y + 0.05, v], [1.25, y - 0.62, v], [1.25, y - 0.62, u], [0.1, y + 0.05, u], k, M.FABRIC); T.quad([1.25, y - 0.86, v], [1.25, y - 0.86, u], [1.25, y - 0.62, u], [1.25, y - 0.62, v], k, M.FABRIC); } for (const e2 of [a, b]) { T.quad([0.1, y + 0.05, e2], [0.1, y - 0.62, e2], [1.25, y - 0.62, e2], [1.25, y - 0.62, e2], c, M.FABRIC); T.quad([0.1, y - 0.62, e2], [0.1, y - 0.86, e2], [1.25, y - 0.86, e2], [1.25, y - 0.62, e2], c, M.FABRIC); } }
}
/** A bay window on the wall from a to b (map corners): from t0 to t1 along it, `d` deep, y0 to y1. `each` side gets its own windows. */
export function bay(p: Place, a: XZ, b: XZ, t0: number, t1: number, d: number, y0: number, y1: number, wall: number, front: (S: Shape, l: number, i: number) => void, o: { code?: number; cap?: number } = {}) {
  const { code = B, cap = LIME } = o, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: XZ = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], s = d / l, at = (t: number, e: number): XZ => [a[0] + (b[0] - a[0]) * t + n[0] * e, a[1] + (b[1] - a[1]) * t + n[1] * e], r = mine(p, [at(t0, 0), at(t0 + s * 0.8, d), at(t1 - s * 0.8, d), at(t1, 0)]);
  each(p, r, (S, w, i) => { if (i > 2) return; S.quad([0, y0, w / 2], [0, y0, -w / 2], [0, y1, -w / 2], [0, y1, w / 2], wall, code); front(S, w, i); S.box(0.08, y1, 0, 0.3, 0.2, w + 0.1, cap, CUT, 'k'); }); flat(p.frame().draw, r, y1 + 0.08, cap); flat(p.draw, r, y0, cap); p.block(r, y0, y1);
}
/** Paving in front of a wall from a to b (map corners), where the map has a strip of grass: from `from` to `to` metres out, following the ground. */
export function pave(k: Kit, p: Place, a: XZ, b: XZ, from = -0.05, to = 1.7, color = 0xcfc8ba, code: number = CUT, lift = 0.035) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n: XZ = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], m = Math.max(1, Math.round(l / 3)), S = p.frame().draw, q = (t: number, e: number) => { const x = a[0] + (b[0] - a[0]) * t + n[0] * e, z = a[1] + (b[1] - a[1]) * t + n[1] * e, [u, , v] = p.local(x, 0, z); return [u, k.ground(x, z) - p.y + lift, v]; };
  for (let i = 0; i < m; i++) S.quad(q(i / m, to), q((i + 1) / m, to), q((i + 1) / m, from), q(i / m, from), color, code);
}
