import { M } from '../../../game/art';
import { pier } from '../../exteriors/churches';
import { clocks, dial } from '../../exteriors/clock';
import { box, write, type Place } from '../../exteriors/kit';
import { knob, merlons, pin, shaped, tier, wheelwork } from '../../exteriors/masonry';
import { bar, cross, square } from '../../exteriors/roofs';
import { portal, type Portal } from './schools';
import { B, bow, CUT, filled, fine, G, GREEN, moulding, Q, RED, RISE, SAND, SLATE, type Arch } from './stone';

/** Houses of worship: tower, front, buttresses, what stands on top, the board in front. */
export type Finial = 'latin' | 'celtic' | 'orthodox' | 'ball' | 'vane' | 'star' | 'crescent' | 'none';
/** What stands on top of a steeple, `h` high from `y` up. Arms along z, so it is seen from the front; `turn` turns it. */
export function copperCross(p: Place, o: { x?: number; z?: number; y?: number; h?: number; kind?: Finial; color?: number; turn?: number } = {}) {
  const { x = 0, z = 0, y = 0, h = 1.8, kind = 'latin', color = GREEN, turn = 0 } = o, D = p.draw, t = h * 0.08; if (kind === 'none') return;
  const at = (u: number, v: number) => [x + Math.sin(turn) * u, y + v * h, z + Math.cos(turn) * u];
  D.ball(x, y + t * 1.1, z, t * 1.7, t * 1.7, t * 1.7, 6, color, G);
  if (kind === 'latin' || kind === 'celtic') cross(D, x, z, y + t, h - t, color, G, Q - turn); else D.beam([x, y, z], [x, y + h * (kind === 'star' || kind === 'crescent' ? 0.72 : 1), z], t, color, G);
  if (kind === 'celtic') for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, b = ((i + 1) / 10) * Math.PI * 2, r = h * 0.19; D.beam(at(Math.cos(a) * r, 0.7 + Math.sin(a) * 0.19), at(Math.cos(b) * r, 0.7 + Math.sin(b) * 0.19), t * 0.7, color, G); }
  if (kind === 'orthodox') { for (const [v, l] of [[0.86, 0.13], [0.66, 0.27]]) bar(D, at(-l * h, v), at(l * h, v), t, color, G); bar(D, at(-0.16 * h, 0.4), at(0.16 * h, 0.28), t, color, G); }
  if (kind === 'ball') D.ball(x, y + h, z, t * 1.6, t * 1.6, t * 1.6, 7, color, G);
  if (kind === 'vane') { bar(D, at(-0.34 * h, 0.8), at(0.3 * h, 0.8), t * 0.6, color, G); D.quad(at(-0.34 * h, 0.7), at(-0.16 * h, 0.8), at(-0.16 * h, 0.8), at(-0.34 * h, 0.9), color, G, true); D.quad(at(0.44 * h, 0.8), at(0.26 * h, 0.72), at(0.26 * h, 0.88), at(0.44 * h, 0.8), color, G, true); }
  if (kind === 'star') for (const f of [1, -1]) D.quad(at(-0.2 * h, 0.85 - f * 0.11), at(0.2 * h, 0.85 - f * 0.11), at(0, 0.85 + f * 0.23), at(0, 0.85 + f * 0.23), color, G, true);
  if (kind === 'crescent') for (let i = 0; i < 9; i++) { const a = Q + 0.75 + (i / 9) * 4.8, b = a + 4.8 / 9, r = 0.16; D.beam(at(Math.cos(a) * r * h, 0.87 + Math.sin(a) * r), at(Math.cos(b) * r * h, 0.87 + Math.sin(b) * r), t * (0.35 + 0.8 * Math.sin(((i + 0.5) / 9) * Math.PI)), color, G); }
}

export type Top = 'spire' | 'pyramid' | 'dome' | 'onion' | 'battlements' | 'gables' | 'flat';
export interface Steeple {
  x?: number; z?: number; /** Side of the tower, where it starts (the ground, or a roof it comes out of), how high its walls end. */ w?: number; foot?: number; h?: number;
  top?: Top; /** Height of the spire, dome or roof. */ rise?: number; roof?: number; /** Green copper instead of slate. */ copper?: boolean;
  wall?: number; code?: number; trim?: number; arch?: Arch;
  /** Openings of the belfry: how many side by side, and how high. */ bells?: 0 | 1 | 2 | 3; open?: number; clock?: boolean; /** Radius of the clock. */ dial?: number;
  /** Strips up the corners, small pointed caps on them. */ piers?: boolean; pins?: boolean; finial?: Finial; tip?: number; /** More bands of stone, in metres over the ground. */ bands?: number[]; /** Small windows down the shaft of the front. */ slits?: number;
}
/** Square tower with belfry, clock if wanted, and what stands on it. The place is the middle of its front unless `x` says how far its middle lies behind that. Gives the height of its tip. */
export function steeple(p: Place, o: Steeple = {}) {
  const { w = 5, z = 0, x = -w / 2, h = 20, foot = -0.5, top = 'spire', copper = false, wall = RED, code = B, trim = SAND, arch = 'round', bells = 1, clock = false, piers = true, pins = top === 'spire', finial = 'latin', bands = [], slits = 0 } = o;
  const D = p.draw, r = w / 2, rise = o.rise ?? { spire: w * 2.4, pyramid: w * 0.9, dome: w * 0.8, onion: w * 1.3, battlements: 1.1, gables: w * 2, flat: 0.5 }[top], skin = copper ? G : M.SHINGLE, tile = o.roof ?? (copper ? GREEN : SLATE), high = foot > 1;
  D.box(x, (foot + h) / 2, z, w, h - foot, w, wall, code, 'tb'); p.bump(x - r, x + r, z - r, z + r, foot, h);
  if (!high) D.box(x, 0.3, z, w + 0.24, 1.6, w + 0.24, trim, CUT, 'b');
  const open = o.open ?? Math.min(w * 1.05, (h - Math.max(foot, 0)) * 0.3), R = o.dial ?? w * 0.2, room = clock ? R * 2.5 : 0, sill = h - 0.95 - room - open, one = bells ? Math.min((w * 0.68) / bells - (bells > 1 ? 0.2 : 0), open * 0.5) : 0, faces: Parameters<typeof clocks>[1] = [];
  for (const y of [h - 0.45, ...(bells ? [sill - 0.35] : []), ...bands]) D.box(x, y, z, w + 0.36, 0.28, w + 0.36, trim, CUT);
  D.box(x, h - 0.02, z, w + 0.7, 0.3, w + 0.7, trim, CUT);
  for (let i = 0; i < 4; i++) {
    const a = i * Q; p.frame(x + Math.cos(a) * r, 0, z - Math.sin(a) * r, a);
    if (bells) for (let j = 0; j < bells; j++) { const c = (j - (bells - 1) / 2) * (one + 0.34), s = sill + open - RISE[arch] * one; filled(D, 0.03, bow(arch, c, one, s, 6), sill, 0x5a564c, M.LOUVER); moulding(D, 0, arch, c, one, sill, s, 0.17, 0.14, trim, 6, true); }
    if (clock) { const y = h - 0.95 - R * 1.15; p.board(R * 2, R * 2, dial(), 0.09, y, 0, { on: true, cut: false, px: Math.min(64, 150 / R), key: `dial${R.toFixed(1)}` }); D.disc(0.05, y, 0, R * 1.12, 14, trim, CUT); const [X, Y, Z] = p.world(x + Math.cos(a) * (r + 0.09), y, z - Math.sin(a) * (r + 0.09)); faces.push({ x: X, y: Y, z: Z, a: p.a + a, r: R * 0.92 }); }
    if (piers) for (const s of [1, -1]) D.box(0.1, (Math.max(foot, 1) + h - 0.6) / 2, s * (r - w * 0.07), 0.2, h - 0.6 - Math.max(foot, 1), w * 0.14 + 0.2, wall, code, 'ktb');
    if (!i) for (let j = 0; j < slits; j++) { const lo = high ? foot + 1 : 5.2, y = lo + ((sill - 1 - lo) * (j + 0.4)) / slits, l = bow(arch, 0, 0.7, y + 1.5, 4); filled(D, 0.03, l, y, 0x39434a, M.WINDOW); D.box(0.06, y - 0.1, 0, 0.2, 0.2, 1.1, trim, 0, 'k'); }
    if (top === 'gables') { const g = w * 0.95; D.quad([0.1, h, r], [0.1, h, -r], [0.1, h + g, 0], [0.1, h + g, 0], wall, code); for (const s of [1, -1]) { bar(D, [0.12, h + 0.1, s * (r + 0.05)], [0.12, h + g + 0.15, 0], 0.32, trim, CUT); D.quad([0.1, h, s * r], [0.1, h + g, 0], [-r, h + g, 0], [-r, h, s * r], tile, skin, true); } D.disc(0.14, h + g * 0.36, 0, w * 0.13, 8, 0x39434a, M.WINDOW); }
  }
  p.frame(); if (clock) clocks(p.kit, faces);
  let tip = h + rise; const E = h + 0.13, f = Math.PI / 8;
  if (top === 'spire') { // eight sides on a square foot, whose corners lean against it
    const q = (r - 0.05) / Math.cos(f); square(D, x, z, E, E + w * 0.24, r + 0.12, r * 0.84, tile, skin); tier(D, x, z, E + w * 0.02, tip, q, 0.05, 8, tile, skin, { turn: f }); }
  else if (top === 'pyramid') square(D, x, z, E, tip, r + 0.4, 0.05, tile, skin);
  else if (top === 'gables') tier(D, x, z, h + w * 0.15, tip, r * 0.98, 0.05, 8, tile, skin, { turn: f });
  else if (top === 'dome') { const L: [number, number][] = [[1.0, 0], [0.98, 0.22], [0.86, 0.5], [0.62, 0.74], [0.3, 0.9], [0.12, 0.94]].map(([a, b]) => [a * r * 1.02, E + 0.5 + b * (rise - 0.5)]); tier(D, x, z, E, E + 0.5, r * 1.06, r * 1.06, 8, trim, CUT, { turn: f }); shaped(D, x, z, 8, L, tile, copper ? 0x6b9480 : tile, { turn: f, code: skin, w: 0.1 }); }
  else if (top === 'onion') { const L: [number, number][] = [[0.62, 0], [0.86, 0.12], [0.94, 0.26], [0.8, 0.44], [0.46, 0.6], [0.2, 0.74], [0.07, 1]].map(([a, b]) => [a * r, E + 0.9 + b * (rise - 0.9)]); tier(D, x, z, E, E + 0.9, r * 0.66, r * 0.62, 8, trim, CUT, { turn: f }); D.box(x, E + 0.02, z, w * 0.96, 0.1, w * 0.96, tile, skin, 'b'); shaped(D, x, z, 8, L, tile, copper ? 0x6b9480 : tile, { turn: f, code: skin, w: 0.08 }); }
  else { D.box(x, h - 0.02, z, w - 0.4, 0.34, w - 0.4, 0x77766f, CUT, 'b'); if (top === 'battlements') { for (let i = 0; i < 4; i++) { const c = Math.cos(i * Q), s = Math.sin(i * Q); D.box(x + c * (r - 0.05), h + 0.35, z + s * (r - 0.05), s ? w + 0.2 : 0.3, 0.5, s ? 0.3 : w + 0.2, wall, code, 'b'); } merlons(D, x, z, r - 0.05, h + 0.58, 0.8, Math.max(2, Math.round(w / 1.7)), 0.62, trim); } tip = h + 1.3; }
  if (pins) for (const i of [1, -1]) for (const j of [1, -1]) pin(D, x + i * (r - 0.1), z + j * (r - 0.1), h + 0.1, w * 0.42, w * 0.12, trim);
  if (rise > 1.5) { p.bump(x - r * 0.7, x + r * 0.7, z - r * 0.7, z + r * 0.7, h, h + rise * 0.35); p.post(x, z, r * 0.3, h + rise * 0.3, h + rise * 0.75); }
  if (finial !== 'none' && top !== 'flat' && top !== 'battlements') { const t = o.tip ?? Math.max(1.2, w * 0.36); copperCross(p, { x, z, y: tip - 0.12, h: t, kind: finial, color: copper ? 0x6b9480 : 0xb9a066 }); tip += t; }
  return tip;
}

export interface Front { x?: number; z?: number; w?: number; /** Height of the eaves, and of the peak. */ eaves?: number; peak?: number; d?: number; wall?: number; code?: number; trim?: number; window?: 'rose' | 'arch' | 'three' | 'none'; /** Middle or foot, and size, of the great window. */ at?: number; size?: number; arch?: Arch; door?: Portal | false; piers?: boolean; finial?: Finial }
/** The front of a church with its gable: a wall `d` thick before the mapped one, coping, great window, portal, piers at the corners. */
export function gableFront(p: Place, o: Front = {}) {
  const { x = 0, z = 0, w = 13, eaves = 9.5, d = 0.4, wall = RED, code = B, trim = SAND, window = 'rose', arch = 'round', door = {}, piers = true, finial = 'latin' } = o, peak = o.peak ?? eaves + w * 0.5, D = p.draw, F = x + d, r = w / 2, P = (e: number, y: number, s: number) => [e, y, z + s * r];
  D.quad(P(F, -0.5, 1), P(F, -0.5, -1), P(F, eaves, -1), P(F, eaves, 1), wall, code); D.quad(P(F, eaves, 1), P(F, eaves, -1), P(F, peak, 0), P(F, peak, 0), wall, code); D.quad(P(x - 0.3, eaves, -1), P(x - 0.3, eaves, 1), P(x - 0.3, peak, 0), P(x - 0.3, peak, 0), wall, code);
  for (const s of [1, -1]) { D.quad(P(x - 0.3, -0.5, s), P(F, -0.5, s), P(F, eaves, s), P(x - 0.3, eaves, s), wall, code); bar(D, [x + d / 2 - 0.15, eaves - 0.1, z + s * (r + 0.1)], [x + d / 2 - 0.15, peak + 0.2, z], d + 0.55, trim, CUT); }
  p.bump(x, F, z - r, z + r, -0.5, eaves); p.bump(x - 0.3, F, z - r * 0.5, z + r * 0.5, eaves, (eaves + peak) / 2);
  D.box(F + 0.05, 0.25, z, 0.1, 1.5, w + 0.1, trim, CUT, 'kb');
  const s = o.size ?? (window === 'rose' ? w * 0.17 : w * 0.3), at = o.at ?? (window === 'rose' ? eaves + (peak - eaves) * 0.12 : 5.6);
  if (window === 'rose') { wheelwork(D, F, at, z, s, trim, { n: 18 }); for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, b = ((i + 1) / 18) * Math.PI * 2, q = (t: number, k: number, e: number) => [F + e, at + Math.sin(t) * k, z + Math.cos(t) * k]; D.quad(q(a, s, 0.2), q(a, s * 1.2, 0.2), q(b, s * 1.2, 0.2), q(b, s, 0.2), trim); D.quad(q(a, s * 1.2, 0.2), q(a, s * 1.2, 0), q(b, s * 1.2, 0), q(b, s * 1.2, 0.2), trim); } }
  else if (window !== 'none') for (const [c, k, e] of window === 'three' ? [[0, 0.62, 1], [w * 0.21, 0.5, 0.82], [-w * 0.21, 0.5, 0.82]] : [[0, 1, 1]]) {
    const W = s * k, H = Math.min(peak - 2.2 - at, Math.max(3.4, W * 1.9)) * e, y = at + H - RISE[arch] * W; filled(D, F + 0.03, bow(arch, z + c, W, y, 8), at, 0x39434a, M.WINDOW); moulding(D, F, arch, z + c, W, at, y, 0.24, 0.14, trim, 8);
    const n = Math.max(1, Math.round(W / 1.2)); for (let i = 1; i < n; i++) { const u = z + c - W / 2 + (W * i) / n, up = y + (H - (y - at)) * Math.sqrt(Math.max(0, 1 - ((u - z - c) / (W / 2)) ** 2)) * 0.96; D.box(F + 0.06, (at + up) / 2, u, 0.06, up - at, 0.11, trim, 0, 'ktb'); }
    D.box(F + 0.06, y, z + c, 0.06, 0.12, W, trim, 0, 'klr'); D.box(F + 0.12, at - 0.12, z + c, 0.26, 0.22, W + 0.7, trim, CUT, 'k');
  }
  if (piers) for (const e of [1, -1]) pier(p, F, z + e * (r - 0.5), 1, 0.9, eaves * 0.92, wall, code, trim);
  if (door) portal(p, { x: F, z, arch, trim, gable: 1.6, ...door });
  if (finial !== 'none') copperCross(p, { x: x + d / 2 - 0.15, z, y: peak + 0.35, h: 1.5, kind: finial, color: trim });
}

/** Stepped piers along a wall, `n` of them over `w` metres, or at the places in `at`. */
export function buttresses(p: Place, o: { x?: number; z?: number; w?: number; n?: number; at?: number[]; h?: number; d?: number; t?: number; wall?: number; code?: number; trim?: number } = {}) {
  const { x = 0, z = 0, w = 24, n = 5, h = 8, d = 1.1, t = 0.8, wall = RED, code = B, trim = SAND } = o, at = o.at ?? Array.from({ length: n }, (_, i) => z - w / 2 + (n > 1 ? (w * i) / (n - 1) : w / 2));
  for (const c of at) pier(p, x, c, t, d, h, wall, code, trim);
}

/** The board of a parish on two posts, read from both sides: its name, and the hours or whatever it has to say. */
export function parishSign(p: Place, o: { name?: string; lines?: string[]; w?: number; css?: string; ink?: string; post?: number } = {}) {
  const { name = 'PARISH CHURCH', lines = ['SUNDAY 8:30 AND 11', 'ALL ARE WELCOME'], w = 1.9, css = '#efe9da', ink = '#3a2f2a', post = 0x4a3227 } = o, D = p.draw, y = p.under(0, 0), H = 1.15;
  for (const s of [1, -1]) { D.box(0, y + 0.95, s * (w / 2 + 0.06), 0.12, 2.1, 0.12, post, 0, 'b'); knob(D, 0, y + 2.06, s * (w / 2 + 0.06), 0.1, 0.1, post, 4); } D.box(0, y + 1.3, 0, 0.1, H + 0.08, w, post, 0, 'lr'); p.bump(-0.1, 0.1, -w / 2 - 0.1, w / 2 + 0.1, y - 0.2, y + 2);
  p.board(w - 0.06, H, (c, W, K) => { box(c, 0, 0, W, K, css); box(c, 0, 0, W, K * 0.34, ink); write(c, name, W / 2, K * 0.17, W * 0.9, K * 0.2, css, { font: "Georgia, 'Times New Roman', serif", weight: 700 }); lines.forEach((t, i) => write(c, t, W / 2, K * 0.38 + (K * 0.58 * (i + 0.5)) / lines.length, W * 0.84, Math.min(K * 0.15, (K * 0.36) / lines.length), ink, { font: "Georgia, 'Times New Roman', serif", weight: 700 })); }, 0.07, y + 1.3, 0, { on: true, both: false, px: fine(w), key: `ps:${name}:${lines.join()}` });
  p.board(w - 0.06, H, (c, W, K) => { box(c, 0, 0, W, K, ink); write(c, name, W / 2, K / 2, W * 0.88, K * 0.24, css, { font: "Georgia, 'Times New Roman', serif", weight: 700 }); }, -0.07, y + 1.3, 0, { on: true, a: Math.PI, px: fine(w), key: `pb:${name}` });
}
