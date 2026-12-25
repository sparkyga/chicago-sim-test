import { M } from '../../game/art';
import { ironFence } from './parts';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { DEEP, front, mute, type Front, type Panel, type W as Win } from './goldcoast-kit';
import { goods, sign as letters, type Room } from './lincolneast-indoors';

/** What stands before the houses between Halsted Street and the park: fences, garden walls, hedges, awnings, decks. Lines are world metres and follow the ground. */
export const B = M.BRICK, CUT = M.CONCRETE, H = M.HEWN, SH = M.SHINGLE, W = M.BOARDS, G = M.GLASS, IRON = 0x25282b, LEAF = [0x4f7a3f, 0x5b8745, 0x446c3a];

/** Black iron before a front garden, 1.1 m high; gates are places on the line. */
export const iron = (k: Kit, line: XZ[], gates: XZ[] = [], h = 1.1) => ironFence(k, line, { h, gates, gap: 1.3, leaves: false });

/** Short runs of one piece along a line, so that it goes with the ground: `each` gets the middle, the length and the heights at both ends. */
function runs(k: Kit, a: XZ, b: XZ, step: number, each: (S: ReturnType<Kit['at']>, l: number, i: number) => void) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / step)), t = Math.atan2(b[0] - a[0], b[1] - a[1]); // z runs from a to b
  for (let i = 0; i < n; i++) { const f = (i + 0.5) / n; each(k.at(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, t), l / n, i); }
}
/** A clipped hedge. */
export function hedge(k: Kit, a: XZ, b: XZ, h = 0.9, w = 0.6, c = LEAF[0]) {
  runs(k, a, b, 1.5, (p, l, i) => { const q = h * (1 + ((i * 7) % 3) * 0.04); p.draw.box(0, q / 2 - 0.05, 0, w, q + 0.1, l + 0.05, i % 2 ? c : LEAF[1], M.FOLIAGE, 'b'); });
}
/** Loose shrubs in a bed. */
export function shrubs(k: Kit, a: XZ, b: XZ, n: number, r = 0.55, tint: number[] = LEAF) {
  for (let i = 0; i < n; i++) { const f = (i + 0.5) / n, s = r * (0.8 + ((i * 5) % 4) * 0.14), e = ((i * 3) % 5) * 0.12 - 0.24, p = k.at(a[0] + (b[0] - a[0]) * f + e, a[1] + (b[1] - a[1]) * f + e); p.draw.ball(0, s * 0.62, 0, s, s * 0.8, s, 7, tint[i % tint.length], M.FOLIAGE); }
}
/** A garden wall of brick or stone with a coping, solid. `gates`: [metres from a, width] of openings; an iron leaf stands open in each. */
export function gardenWall(k: Kit, a: XZ, b: XZ, o: { h?: number; c?: number; code?: number; cap?: number; t?: number; gates?: [number, number][]; piers?: boolean } = {}) {
  const { h = 1.9, code = B, cap = 0xb9ab94, t = 0.3, gates = [], piers = true } = o, c = mute(o.c ?? 0x8f5a48), l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (s: number): XZ => [a[0] + ((b[0] - a[0]) * s) / l, a[1] + ((b[1] - a[1]) * s) / l];
  let s = 0; const cuts: [number, number][] = [...gates].sort((x, y) => x[0] - y[0]).map(([m, w]) => [m - w / 2, m + w / 2]); cuts.push([l, l]);
  for (const [u, v] of cuts) {
    if (u - s > 0.2) runs(k, at(s), at(u), 4, (p, m) => { p.draw.box(0, h / 2 - 0.3, 0, t, h + 0.6, m + 0.02, c, code, 'b'); p.draw.box(0, h + 0.05, 0, t + 0.1, 0.1, m + 0.02, cap, CUT); p.block([[-t / 2, -m / 2], [t / 2, -m / 2], [t / 2, m / 2], [-t / 2, m / 2]], -0.6, h + 0.1); });
    if (v > u) for (const e of [u - 0.22, v + 0.22]) { const p = k.at(...at(e), Math.atan2(b[0] - a[0], b[1] - a[1])); if (piers) { p.draw.box(0, h / 2, 0, t + 0.16, h + 0.5, 0.46, c, code, 'b'); p.draw.box(0, h + 0.3, 0, t + 0.28, 0.12, 0.58, cap, CUT); } if (e < u) { const S = p.draw; for (let i = 0; i < 6; i++) S.box(-0.3 - i * 0.16, h * 0.46, 0.24, 0.03, h * 0.86, 0.03, IRON); for (const y of [0.15, h * 0.88]) S.box(-0.7, y, 0.24, 0.9, 0.05, 0.04, IRON); } }
    s = v;
  }
}
/** Two gate posts of cut stone with caps. */
export function posts(k: Kit, at: XZ[], h = 1.3, c = 0xd9ccae, w = 0.55) { for (const [x, z] of at) { const p = k.at(x, z), S = p.draw; S.box(0, h / 2 - 0.2, 0, w, h + 0.4, w, c, CUT, 'b'); S.box(0, h + 0.07, 0, w + 0.16, 0.14, w + 0.16, c, CUT); p.post(0, 0, w / 2, -0.4, h + 0.1); } }
/** Low retaining edge of stone. */
export function curb(k: Kit, a: XZ, b: XZ, h = 0.35, c = 0xc9c1af, w = 0.3) { runs(k, a, b, 3, (p, l) => p.draw.box(0, h / 2 - 0.2, 0, w, h + 0.4, l + 0.02, c, CUT, 'b')); }

/** Concrete on the ground where the map has a strip of grass before a shop or a garage: a four-cornered patch, corners clockwise as seen on the map or the other way. */
export function pave(k: Kit, r: XZ[], c = 0xcfc9bd) {
  const n = Math.max(1, Math.round(Math.max(Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]), Math.hypot(r[3][0] - r[0][0], r[3][1] - r[0][1])) / 1.6)), o = r[0], p = k.at(o[0], o[1]), S = p.draw, mix = (a: XZ, b: XZ, f: number): XZ => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], v = (i: number, j: number) => { const [x, z] = mix(mix(r[0], r[1], i / n), mix(r[3], r[2], i / n), j / n); return [x - o[0], p.under(x - o[0], z - o[1]) + 0.08, z - o[1]]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) S.quad(v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1), c, CUT, true);
}

/** Ivy on a wall: leaves in patches, thick in the middle, thin at the edges. In the frame of a wall, from z0 to z1 and y0 to y1. */
export function ivy(S: ReturnType<Kit['at']>['draw'], z0: number, z1: number, y0: number, y1: number, n: number, x = 0.04, tint = [0x5b8745, 0x486f38, 0x6b9a4a]) {
  let q = Math.round((z0 + y1) * 97) | 1; const r = () => ((q = (q * 16807) % 2147483647) < 0 ? (q += 2147483646) : q) / 2147483647;
  for (let i = 0; i < n; i++) { const a = r(), b = r(), z = z0 + (z1 - z0) * a, y = y0 + (y1 - y0) * b * (1 - 0.5 * Math.abs(a - 0.5)), w = 0.5 + r() * 0.75, h = 0.35 + r() * 0.5, c = tint[i % tint.length]; S.quad([x + (i % 5) * 0.015, y - h, z], [x + (i % 5) * 0.015, y, z - w], [x + (i % 5) * 0.015, y + h, z], [x + (i % 5) * 0.015, y, z + w], c, M.FOLIAGE, true); }
}
/** Cloth over a shop front: a slope with a skirt. */
export function awning(f: Front, u0: number, u1: number, y: number, c: number, o: { d?: number; h?: number; i?: number } = {}) {
  const { d = 1.1, h = 0.8, i = 0 } = o, q = f.panels[i], S = q.go((u0 + u1) / 2), r = (u1 - u0) / 2; S.quad([d, y, r], [d, y, -r], [0.02, y + h, -r], [0.02, y + h, r], c, 0, true); S.quad([d, y - 0.25, r], [d, y - 0.25, -r], [d, y, -r], [d, y, r], c, 0, true); for (const s of [1, -1]) S.tri([0.02, y, s * r], [d, y, s * r], [0.02, y + h, s * r], c, 0); f.p.frame();
}
/** What one sees behind a window of a front: the same middle, foot, width and height as the window. */
export function behind(q: Panel, u: number, y: number, w: number, h: number, kind: Room, seed = 0, x = 0.015 - DEEP) { q.go(u); goods(q.f.p, kind, x, y + 0.06, y + h - 0.06, -w / 2 + 0.06, w / 2 - 0.06, seed); q.f.p.frame(); }
/** Plain letters over a shop: what it sells, on a board of the colour `ground`. `y` is their middle. */
export function says(q: Panel, u: number, y: number, w: number, h: number, t: string, ground: number, ink = '#ece7db', x = 0.17) { q.go(u); letters(q.f.p, t, x, y, 0, w, h, ink, mute(ground)); q.f.p.frame(); }
/** Shop front: a dark base, panes between posts, a door, a board over it with what it sells, and its goods behind the glass. At night three of four are lit, each as a whole. */
export function shop(f: Front, u0: number, u1: number, y1: number, o: { frame?: number; board?: number; doors?: number[]; n?: number; foot?: number; i?: number; sign?: number; /** Behind the glass, and on the board. */ in?: Room; say?: string; ink?: string } = {}) {
  const { frame = 0x26282b, board = frame, n = 3, doors = [], foot = 0.5, i = 0, sign = 0.6, in: kind = (['cafe', 'shelves', 'clothes'] as const)[Math.round((u0 + u1) * 3 + y1) % 3] } = o, q = f.panels[i], w = (u1 - u0) / n, lit = Math.round((u0 + u1) * 5) % 4 > 0; q.box((u0 + u1) / 2, -0.2, u1 - u0, y1 + 0.2 - sign, 0.02, frame, 0); q.box((u0 + u1) / 2, y1 - sign, u1 - u0, sign, 0.14, board, 0);
  for (let j = 0; j < n; j++) { const u = u0 + w * (j + 0.5), S = q.go(u), d = doors.includes(j), r = w / 2 - 0.08, a = d ? 0.12 : foot; S.quad([0.05, a, r], [0.05, a, -r], [0.05, y1 - sign - 0.1, -r], [0.05, y1 - sign - 0.1, r], 0x33424a, lit ? M.WINDOW : G); if (d) { S.box(0.07, y1 * 0.34, r * 0.98, 0.05, y1 * 0.68, 0.08, frame, 0, 'k'); S.box(0.07, y1 * 0.34, -r * 0.98, 0.05, y1 * 0.68, 0.08, frame, 0, 'k'); S.box(0.07, 2.15, 0, 0.05, 0.08, r * 2, frame, 0, 'k'); } goods(f.p, kind, 0.065, a, y1 - sign - 0.1, -r, r, (j + Math.round(u0)) % 4); } f.p.frame(); if (o.say) says(q, (u0 + u1) / 2, y1 - sign / 2, u1 - u0 - 0.4, sign * 0.78, o.say, board, o.ink);
}

export interface Plain {
  /** Middles of the windows, foot and height of every storey, width. */ us: number[]; rows: [number, number][]; w?: number; win?: Win;
  /** Middle, threshold, width, height, colour; `stoop` is the width of the stairs, 0 for none. */ door?: [number, number, number, number, number]; doorWin?: Win; stoop?: number;
  /** Heights of stone bands, the foot of the house, the cornice. */ belts?: number[]; foot?: [number, number, number?]; cornice?: number; crest?: number; ground?: number;
}
/** A flat front of brick or stone with the same windows on every floor. What makes it that house is added to what comes back; call `done` on it at the end. */
export function plain(k: Kit, pts: XZ[], y1: number, wall: number, stone: number, o: Plain, code: number = B): Front {
  const f = front(k, pts, y1, [...(o.foot ? [[o.foot[0], o.foot[1], o.foot[2] ?? CUT] as [number, number, number]] : []), [y1, wall, code]], o.ground), q = f.panels[0], win: Win = { trim: stone, head: 0.3, ...o.win };
  for (const [j, [y, h]] of o.rows.entries()) for (const [i, u] of o.us.entries()) if (!(o.door && Math.abs(u - o.door[0]) < (o.door[2] + (o.w ?? 1)) / 2 && y < o.door[1] + o.door[3])) q.win(u, y, o.w ?? 1, h, { ...win, on: (i * 5 + j * 3 + o.us.length) % 6 === 1 });
  if (o.door) { const [u, y, w, h, c] = o.door; q.door(u, y, w, h, c, { ...win, ...o.doorWin }); if (o.stoop !== 0) q.stoop(u, o.stoop ?? w + 0.5, y, { color: stone }); }
  for (const y of o.belts ?? []) f.course(y, y + 0.18, 0.07, stone); if (o.cornice !== undefined) f.cornice(y1 - (o.crest ?? 0.75), o.crest ?? 0.75, 0.42, o.cornice, 0.4); return f;
}
