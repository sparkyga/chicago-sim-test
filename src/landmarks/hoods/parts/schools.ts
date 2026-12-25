import * as THREE from 'three';
import { drawFlag, M } from '../../../game/art';
import { glaze, win } from '../../exteriors/facade';
import type { Shape } from '../../../world/build/shape';
import { box, write, type Place } from '../../exteriors/kit';
import { arc, quoins } from '../../exteriors/masonry';
import { pitched } from '../../exteriors/roofs';
import { Bunting, Prints } from '../../shows/kit';
import { B, bow, BUFF, carved, CUT, filled, fine, G, IRON, leaves, letters, moulding, pierced, RED, RISE, rnd, SAND, ST, TAU, wide, type Arch } from './stone';

/** Schools: entrance, name, bays, top pieces, sign, flag, glass wing, mural. Wall pieces take a place from `k.wall(...)`; `x` moves them out from it, `z` along it. */
export interface Portal {
  x?: number; z?: number; /** Each doorway: width, and height from the threshold to the crown of its arch. */ w?: number; h?: number; doors?: 1 | 2 | 3; arch?: Arch;
  columns?: boolean; /** Height of a gable on top. */ gable?: number; /** Carved over the doors. */ name?: string; ink?: string;
  /** How far the threshold is over the ground. */ steps?: number; lamps?: boolean; /** How far it stands out. */ d?: number;
  trim?: number; code?: number; door?: number;
}
/** Entrance of stone or terra cotta. Gives the height of its top. */
export function portal(p: Place, o: Portal = {}) {
  const { x = 0, z = 0, w = 2.1, h = 3.3, doors = 1, arch = 'round', columns = false, gable = 0, name = '', ink, steps = 0.45, lamps = true, d = 0.5, trim = SAND, code = ST, door = 0x5b3b2a } = o, D = p.draw;
  const pier = columns ? 0.75 : 0.55, side = columns ? 0.85 : 0.6, W = doors * w + (doors - 1) * pier + side * 2, F = x + d, y = steps, spring = y + Math.max(1.6, h - RISE[arch] * w), crown = spring + RISE[arch] * w, head = crown + (arch === 'flat' ? 0.42 : 0.36), fr = name ? 0.7 : 0.4, top = head + fr, n = doors > 1 ? 6 : 8, light = Math.min(spring, y + 2.35);
  for (let i = 0; i < doors; i++) {
    const c = z + (i - (doors - 1) / 2) * (w + pier), a = i ? c - (w + pier) / 2 : z - W / 2, b = i < doors - 1 ? c + (w + pier) / 2 : z + W / 2, line = bow(arch, c, w, spring, n);
    pierced(D, F, a, b, -0.4, head, line, y, d - 0.06, trim, code); moulding(D, F, arch, c, w, y, spring, 0.2, 0.07, trim, n, doors > 1);
    leaves(D, x + 0.07, c, w, y, light - y, door); if (crown > light + 0.15) { filled(D, x + 0.06, line, light, 0x39434a, M.WINDOW); D.box(x + 0.1, light, c, 0.1, 0.12, w, door, 0, 'klr'); if (arch !== 'flat') D.box(x + 0.09, (light + crown) / 2, c, 0.06, crown - light, 0.07, door, 0, 'ktb'); }
    if (arch !== 'flat') D.box(F + 0.08, crown + 0.12, c, 0.16, 0.46, 0.3, trim, 0, 'k');
    p.bump(x, F, a, c - w / 2, -0.4, top); if (i === doors - 1) p.bump(x, F, c + w / 2, b, -0.4, top);
  }
  for (const s of [1, -1]) { const e = z + (s * W) / 2; D.quad([x, -0.4, e], [F, -0.4, e], [F, head, e], [x, head, e], trim, code); }
  const out = columns ? 0.72 : 0; p.bump(x, F + out, z - W / 2, z + W / 2, crown, top + 0.2);
  D.box(x + (d + out) / 2 + 0.04, head + fr / 2, z, d + out + 0.08, fr, W + 0.1, trim, CUT, 'k'); D.box(x + (d + out) / 2 + 0.16, top + 0.1, z, d + out + 0.32, 0.2, W + 0.5, trim, 0, 'k');
  if (columns) for (let i = 0; i <= doors; i++) {
    const c = i === 0 ? z - W / 2 + 0.36 : i === doors ? z + W / 2 - 0.36 : z + (i - doors / 2) * (w + pier), u = F + 0.36;
    D.box(u, y + 0.13, c, 0.62, 0.26, 0.62, trim, 0, 'b'); D.cyl(u, c, y + 0.26, head - 0.24, 0.23, 0.19, 9, trim, 0, false); D.box(u, head - 0.13, c, 0.56, 0.26, 0.56, trim, 0, 't'); p.bump(u - 0.24, u + 0.24, c - 0.24, c + 0.24, y, head);
  }
  if (name) letters(p, name, F + out + 0.11, head + fr / 2, z, wide(name, 0.44, W - 0.2), 0.44, ink);
  if (gable) { pitched(D, [F + out + 0.1, z], [x, z], W / 2 + 0.2, top + 0.2, top + 0.2 + gable, trim, CUT); if (gable > 0.8) { D.disc(F + out + 0.13, top + 0.2 + gable * 0.36, z, gable * 0.17, 10, 0x6b5f4a); } p.bump(x, F + out, z - W / 4, z + W / 4, top + 0.2, top + 0.2 + gable * 0.6); }
  if (lamps) for (const s of [1, -1]) lamp(D, x, z + s * (W / 2 + 0.45), y + 2.35);
  if (steps > 0.08) flight(p, x, z, W + 0.5, F + (columns ? 1.5 : 1.1), y, trim);
  return top + 0.2 + gable;
}
/** Lantern on a short arm: glass that lights up at night under an iron cap. */
export function lamp(D: Shape, x: number, z: number, y: number) { D.beam([x, y + 0.36, z], [x + 0.24, y + 0.36, z], 0.05, IRON); D.box(x + 0.24, y, z, 0.2, 0.42, 0.2, 0xffe2a6, M.LAMP); D.box(x + 0.24, y + 0.25, z, 0.3, 0.09, 0.3, IRON); }
/** Landing before a door, from the wall `x` out to `x1` at height `y`, and the steps down to the street, whatever its height there. */
export function flight(p: Place, x: number, z: number, w: number, x1: number, y: number, color: number) {
  let e = x1 + 0.6, g = 0; for (let i = 0; i < 3; i++) { g = Math.min(p.under(e, z - w / 2), p.under(e, z), p.under(e, z + w / 2), y); e = x1 + Math.max(1, Math.round((y - g) / 0.17)) * 0.32; }
  p.floor(x, z - w / 2, x1, z + w / 2, y, color, CUT, y - g + 0.35); p.block([[x, z - w / 2], [x1, z - w / 2], [x1, z + w / 2], [x, z + w / 2]], g - 0.3, y - 0.03);
  if (y - g > 0.1) p.stairs(e, g, z, x1, y, z, w, color, CUT);
  if (y - g > 0.62) for (const s of [1, -1]) { const u = z + s * (w / 2 - 0.12), T = 0.95; for (const [a, b] of [[x + 0.12, y], [x1, y], [e - 0.05, g]]) p.draw.beam([a, b, u], [a, b + T, u], 0.055, IRON); p.draw.beam([x + 0.12, y + T, u], [x1, y + T, u], 0.055, IRON); p.draw.beam([x1, y + T, u], [e - 0.05, g + T, u], 0.055, IRON); p.fence(x, u, x1, u, y - 0.3, y + T); p.fence(x1, u, e, u, g - 0.3, y + T); }
}

/** A line of cut letters on a wall, on a slab of its own if `plate` has a colour. `h` is how high the letters are. More lines with \n. */
export function nameStone(p: Place, text: string, o: { x?: number; y?: number; z?: number; w?: number; h?: number; plate?: number; ink?: string; edge?: string; font?: string } = {}) {
  const { x = 0, y = 4.2, z = 0, h = 0.45, plate, ink, edge, font } = o, w = o.w ?? wide(text, h), H = h * text.split('\n').length * 1.15;
  if (plate !== undefined) p.draw.box(x + 0.05, y, z, 0.1, H + 0.3, w + 0.5, plate, CUT, 'k');
  letters(p, text, x + (plate === undefined ? 0.035 : 0.13), y, z, w, H, ink, edge, font);
}

export type Crest = 'stepped' | 'curved' | 'gable' | 'flat';
export interface Parapet { x?: number; y?: number; z?: number; w?: number; h?: number; shape?: Crest; d?: number; wall?: number; code?: number; trim?: number; medallion?: boolean; name?: string }
/** Top piece over the edge of a roof, `h` high, with a stone coping. `y` is the edge it stands on. */
export function parapet(p: Place, o: Parapet = {}) {
  const { x = 0, y = 10, z = 0, w = 7, h = 2.2, shape = 'stepped', d = 0.35, wall = RED, code = B, trim = SAND, name } = o, D = p.draw, medallion = o.medallion ?? (!name && h > 1.2);
  const half: [number, number][] = shape === 'stepped' ? [[0.5, 0.4], [0.34, 0.4], [0.34, 0.72], [0.18, 0.72], [0.18, 1]] : shape === 'gable' ? [[0.5, 0.22], [0, 1]] : shape === 'flat' ? [[0.5, 1]] : [[0.5, 0.3], [0.37, 0.3], [0.33, 0.46], [0.25, 0.58], [0.2, 0.8], [0.11, 0.95], [0, 1]];
  const line = [...half, ...[...half].reverse().filter(([u]) => u).map(([u, v]) => [-u, v])].map(([u, v]) => [z + u * w, y + v * h]);
  line.forEach(([a, u], i) => {
    if (i + 1 === line.length) return; const [b, v] = line[i + 1];
    if (a === b) { const [s, t] = [Math.min(u, v), Math.max(u, v)]; D.quad([x - d, s, a], [x, s, a], [x, t, a], [x - d, t, a], wall, code); return; }
    D.quad([x, y - 0.1, a], [x, y - 0.1, b], [x, v, b], [x, u, a], wall, code); D.quad([x - d, y - 0.1, b], [x - d, y - 0.1, a], [x - d, u, a], [x - d, v, b], wall, code);
    // The coping: over the wall, a hand's breadth out on both sides.
    const g = 0.16, e = (s: number, q: number, t: number, c: number, k: number) => [s ? x + 0.1 : x - d - 0.08, t ? q + g : q, c + (u === v ? k * 0.08 : 0)];
    D.quad(e(1, u, 0, a, 1), e(1, v, 0, b, -1), e(1, v, 1, b, -1), e(1, u, 1, a, 1), trim, CUT); D.quad(e(1, u, 1, a, 1), e(1, v, 1, b, -1), e(0, v, 1, b, -1), e(0, u, 1, a, 1), trim, CUT); D.quad(e(0, u, 1, a, 1), e(0, v, 1, b, -1), e(0, v, 0, b, -1), e(0, u, 0, a, 1), trim, CUT); D.quad(e(1, u, 0, a, 1), e(0, u, 0, a, 1), e(0, v, 0, b, -1), e(1, v, 0, b, -1), trim);
    if (u === v) for (const [c, k] of [[a, 1], [b, -1]]) D.quad(e(1, u, 0, c, k), e(1, u, 1, c, k), e(0, u, 1, c, k), e(0, u, 0, c, k), trim);
    p.bump(x - d, x, b, a, y - 0.1, Math.min(u, v) + 0.1);
  });
  for (const s of [1, -1]) D.quad([x - d, y - 0.1, z + (s * w) / 2], [x, y - 0.1, z + (s * w) / 2], [x, line[0][1], z + (s * w) / 2], [x - d, line[0][1], z + (s * w) / 2], wall, code);
  if (medallion) { const r = Math.min(h * 0.24, 0.75), c = y + h * 0.52; D.disc(x + 0.05, c, z, r, 12, trim, CUT); arc(D, x, c, z, r * 0.94, r * 1.22, 0.12, trim, 0, 0, TAU, 12); D.box(x + 0.09, c, z, 0.08, r * 1.0, r * 0.24, trim, 0, 'k'); D.box(x + 0.085, c + r * 0.12, z, 0.08, r * 0.24, r * 0.8, trim, 0, 'k'); }
  if (name) nameStone(p, name, { x, y: y + h * 0.5, z, h: Math.min(0.5, h * 0.24), w: wide(name, Math.min(0.5, h * 0.24), w * 0.62), plate: trim });
}

/** Projecting bay up to the roof: brick, bands of stone, a row of windows on every floor, a top piece. Its front is `d` from the wall: give that as `x` to what goes on it. */
export function pavilion(p: Place, o: { x?: number; z?: number; w?: number; d?: number; h?: number; floors?: number; /** Height of the ground floor. */ base?: number; bays?: number; wall?: number; code?: number; trim?: number; frame?: number; corners?: boolean; /** No windows below, a portal goes there. */ door?: boolean; top?: Parapet | false; /** One tall arched window over the door instead of rows. */ great?: boolean } = {}) {
  const { x = 0, z = 0, w = 7.5, d = 0.9, h = 13, floors = 3, base = 4.4, wall = RED, code = B, trim = SAND, frame = 0x3a3430, corners = false, door = false, top = {}, great = false } = o, D = p.draw, F = x + d, bays = o.bays ?? Math.max(1, Math.round(w / 2.6)), st = (h - base - 0.8) / Math.max(1, floors - 1);
  D.box(x + d / 2, h / 2 - 0.25, z, d, h + 0.5, w, wall, code, 'kb'); p.bump(x, F, z - w / 2, z + w / 2, -0.5, h);
  for (const [y, t, e] of [[0.15, 1.3, 0.08], [base - 0.2, 0.26, 0.1], [h - 0.55, 0.3, 0.14], [h - 0.12, 0.24, 0.3]]) D.box(x + (d + e) / 2, y, z, d + e, t, w + e * 2, trim, CUT, 'k');
  if (corners) for (const s of [1, -1]) quoins(D, F, z + (s * w) / 2, s, base, h - 0.8, trim);
  const u = (w - 0.9) / bays, sash = Math.min(1.7, u * 0.66);
  for (let f = door ? 1 : 0; f < floors; f++) {
    if (great && f) { if (f === 1) { const H = h - base - 1.7, W = Math.min(w * 0.5, 4), s = base + 0.7 + H - W / 2, l = bow('round', z, W, s, 10); filled(D, F + 0.03, l, base + 0.7, 0x39434a, M.WINDOW); moulding(D, F, 'round', z, W, base + 0.7, s, 0.32, 0.14, trim, 10); for (const e of [-1, 1]) D.box(F + 0.07, base + 0.7 + (H - W * 0.09) / 2, z + (e * W) / 6, 0.07, H - W * 0.09, 0.09, frame, 0, 'ktb'); for (let j = 1; j < 5; j++) D.box(F + 0.065, base + 0.7 + ((s - base - 0.7) * j) / 4, z, 0.05, 0.1, W, frame, 0, 'klr'); D.box(F + 0.12, base + 0.6, z, 0.24, 0.22, W + 1, trim, CUT, 'k'); } continue; }
    const y = f ? base + st * (f - 1) + 0.75 : 1.25, H = f ? Math.min(2.4, st - 1.2) : base - 2.3; for (let i = 0; i < bays; i++) win(D, F, y, z - (w - 0.9) / 2 + u * (i + 0.5), sash, H, { cols: 1, rows: 2, trim, frame, head: 0.2, lit: rnd(f * 7 + i * 3 + w) > 0.45 });
  }
  if (top !== false) parapet(p, { x: F, y: h, z, w, h: 1.9, wall, code, trim, ...top });
}

export interface Sign { name?: string; lines?: string[]; w?: number; h?: number; wall?: number; trim?: number; css?: string; ink?: string }
/** The brick sign in the front yard, read from both sides: the name in stone over a board with movable letters. Looks along +x. */
export function schoolSign(p: Place, o: Sign = {}) {
  const { name = 'SCHOOL', lines = ['WELCOME', 'FIRST BELL 8:45'], w = 2.9, h = 1.7, wall = RED, trim = SAND, css = '#1c2422', ink = '#f4f1e6' } = o, D = p.draw, g = Math.min(p.under(0, w / 2), p.under(0, -w / 2), 0) - 0.15, in_ = w - 0.9;
  for (const s of [1, -1]) { D.box(0, (h + g) / 2, s * (w / 2 - 0.23), 0.5, h - g, 0.46, wall, B, 'bt'); D.box(0, h + 0.06, s * (w / 2 - 0.23), 0.62, 0.12, 0.58, trim, CUT, 'b'); }
  D.box(0, (h - 0.12 + g) / 2, 0, 0.34, h - 0.12 - g, in_, wall, B, 'blrt'); D.box(0, h - 0.08, 0, 0.44, 0.1, in_, trim, CUT, 'blr'); D.box(0, h - 0.37, 0, 0.4, 0.42, in_ - 0.06, trim, CUT, 'tb'); p.bump(-0.25, 0.25, -w / 2, w / 2, g, h + 0.1);
  const H = h - 0.62 - 0.36, y = 0.32 + H / 2;
  for (const a of [0, Math.PI]) { const e = a ? -1 : 1; p.board(in_ - 0.3, 0.36, carved(name), e * 0.23, h - 0.37, 0, { on: true, a, cut: true, px: fine(in_), key: `sn:${name}` }); p.board(in_ - 0.1, H, (c, W, K) => { box(c, 0, 0, W, K, '#8f9391'); box(c, W * 0.02, K * 0.05, W * 0.96, K * 0.9, css); lines.forEach((t, i) => write(c, t, W / 2, K * 0.05 + (K * 0.9 * (i + 0.5)) / lines.length, W * 0.86, ((K * 0.9) / lines.length) * 0.56, ink, { font: 'Overpass, Arial, sans-serif', weight: 700 })); }, e * 0.2, y, 0, { on: true, a, px: fine(in_), key: `sl:${name}:${lines.join()}` }); }
}

/** A panel of small lamps with letters in one color, as schools put up in these years. */
export const lamps = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, lines: string[], ink: string) => { box(c, x, y, w, h, '#14110f'); lines.forEach((t, i) => write(c, t, x + w / 2, y + (h * (i + 0.5)) / lines.length, w * 0.9, (h / lines.length) * 0.66, ink, { weight: 700, lit: true })); };
/** Sign on two posts, 2.4 by 1.2 m, lit from inside: the name on top, a panel of lamps below it, read from both sides. */
export function lampSign(p: Place, o: { name: string; lines: string[]; css: string; ink?: string; lamp?: string }) {
  const D = p.draw, y = Math.max(p.under(0, 1), p.under(0, -1)) + 1; for (const s of [1, -1]) { const g = p.under(0, s * 0.95) - 0.2; D.box(0, (y + 1.3 + g) / 2, s * 0.95, 0.12, y + 1.3 - g, 0.12, 0x2b3033, M.GLOSS, 'b'); p.post(0, s * 0.95, 0.09, g, y); } D.box(0, y + 0.61, 0, 0.26, 1.26, 2.5, 0x2b3033); p.bump(-0.13, 0.13, -1.25, 1.25, y, y + 1.25);
  for (const a of [0, Math.PI]) p.board(2.42, 1.18, (c, W, H) => { box(c, 0, 0, W, H, o.css); write(c, o.name, W / 2, H * 0.24, W * 0.92, H * 0.24, o.ink ?? '#f6f3ea', { font: 'Georgia, serif', weight: 700, lit: true }); lamps(c, W * 0.04, H * 0.46, W * 0.92, H * 0.48, o.lines, o.lamp ?? '#ffb23e'); }, a ? -0.14 : 0.14, y + 0.61, 0, { a, on: true, px: 110, key: `ls:${o.name}` });
}

const STRIPES = (c: CanvasRenderingContext2D, w: number, h: number) => { for (let i = 0; i < 13; i++) box(c, -4, (h * i) / 13, w + 8, h / 13 + 1, i % 2 ? '#f7f5ee' : '#b22234'); box(c, -4, -4, w + 8, 5, '#b22234'); box(c, -4, -4, w * 0.4 + 4, (h * 7) / 13 + 4, '#2b3a6b'); c.fillStyle = '#f7f5ee'; for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 5 : 6); k++) { c.beginPath(); c.arc(w * 0.4 * ((k + (r % 2 ? 1 : 0.5)) / 6), ((h * 7) / 13) * ((r + 0.5) / 9), 2, 0, 7); c.fill(); } };
/** One sheet with both flags for every pole of the city. */
let cloth: { map: THREE.CanvasTexture; us: ReturnType<Prints['paint']>; city: ReturnType<Prints['paint']> } | null = null;
const flags = () => { if (!cloth) { const s = new Prints(512, 160); cloth = { us: s.paint(240, 128, STRIPES), city: s.paint(240, 150, drawFlag), map: s.map }; s.map.userData.shared = true; } return cloth; };
/** Flagpole with a flag that blows in the wind of the day: the country's, the city's or both. On a roof give the height as `y`. */
export function flagpole(p: Place, o: { x?: number; z?: number; y?: number; h?: number; flag?: 'us' | 'city' | 'both' | 'none'; pole?: number } = {}) {
  const { x = 0, z = 0, h = 9, flag = 'us', pole = 0xdedcd4 } = o, y = o.y ?? p.under(x, z), D = p.draw, k = p.kit;
  D.cyl(x, z, y - 0.2, y + 0.16, 0.42, 0.38, 8, 0xb4afa3, CUT); D.cyl(x, z, y, y + h, 0.075, 0.04, 7, pole, G, false); D.ball(x, y + h + 0.07, z, 0.11, 0.11, 0.11, 6, 0xd1a944, G); D.beam([x + 0.11, y + 0.9, z], [x + 0.06, y + h - 0.1, z], 0.012, 0xe8e4d8, 0, 3); p.post(x, z, 0.1, y - 0.2, y + h);
  if (flag === 'none') return;
  const s = flags(), F = new Bunting(), [X, Y, Z] = p.world(x, y + h, z), w = Math.max(1.5, h * 0.2), at = [X - k.x, Y - k.y - 0.12, Z - k.z] as const;
  F.flag(flag === 'city' ? s.city : s.us, at[0], at[1], at[2], w, w * 0.56, rnd(X)); if (flag === 'both') F.flag(s.city, at[0], at[1] - w * 0.56 - 0.2, at[2], w * 0.9, w * 0.54, rnd(Z));
  const m = F.mesh(s.map, 0); m.name = 'flag'; m.userData.mid = new THREE.Vector3(...at); m.userData.reach = 260; k.extra.push(m);
}

/** The newer part of a school: a glass link of one or two floors, or a gym with a high band of windows. It stands on the ground in front of the wall, `d` deep; walls and flat roof are solid. */
export function annex(p: Place, o: { x?: number; z?: number; w?: number; d?: number; h?: number; kind?: 'link' | 'gym'; wall?: number; trim?: number; glass?: number; door?: boolean } = {}) {
  const { x = 0, z = 0, w = 10, d = 6, kind = 'link', wall = kind === 'gym' ? BUFF : 0x8b9196, trim = 0xc9cdca, glass = 0x6c8893, door = kind === 'link' } = o, h = o.h ?? (kind === 'gym' ? 8.5 : 4.2), D = p.draw, F = x + d; p.bump(x, F, z - w / 2, z + w / 2, -0.6, h);
  D.box(x + d / 2, h / 2 - 0.3, z, d - 0.02, h + 0.6, w - 0.02, wall, kind === 'gym' ? B : 0, 'kbt'); D.box(x + d / 2, h - 0.02, z, d + 0.3, 0.42, w + 0.3, trim, 0, 'kb'); D.box(x + d / 2, 0.1, z, d + 0.06, 0.6, w + 0.06, PLINTH, CUT, 'kbt');
  const face = (l: number, front: boolean) => {
    if (kind === 'gym') { glaze(D, 0.03, h - 2.5, h - 0.75, -l / 2 + 0.8, l / 2 - 0.8, Math.max(2, Math.round(l / 1.5)), 1, { glass, bar: 0x39403f, seed: l }); D.box(0.04, 2.9, 0, 0.1, 0.24, l, trim, 0, 'ktlr'); return; }
    glaze(D, 0.03, 0.45, h - 0.35, -l / 2 + 0.15, l / 2 - 0.15, Math.max(2, Math.round(l / 1.3)), Math.max(2, Math.round(h / 1.8)), { glass, bar: trim, seed: l + 2, lit: 0.6 });
    if (front && door) { D.box(0.1, 1.3, 0, 0.14, 2.6, 2.3, 0x3b4246, 0, 'kb'); for (const s of [1, -1]) D.quad([0.18, 0.25, s * 0.56 + 0.47], [0.18, 0.25, s * 0.56 - 0.47], [0.18, 2.4, s * 0.56 - 0.47], [0.18, 2.4, s * 0.56 + 0.47], 0x8fa7ae, M.WINDOW); D.box(0.9, 2.85, 0, 1.8, 0.16, 3.2, trim, 0, 'k'); }
  };
  p.frame(F, 0, z); face(w, true); for (const s of [1, -1]) { p.frame(x + d / 2, 0, z + (s * w) / 2, -s * (Math.PI / 2)); face(d, false); } p.frame();
}
const PLINTH = 0xa7a294;

const PAL = [['#2f6f8f', '#f2c14e', '#e2603f', '#f6ead0', '#3d8f6e'], ['#46356b', '#f08a4b', '#f7d08a', '#4fa3a5', '#e8e4d2'], ['#1f4e5f', '#f4b942', '#d9485f', '#a9d6c5', '#fbf3df'], ['#6b3b2a', '#efb366', '#5b9a8b', '#f4e6c8', '#c8553d']];
/** A large picture painted on a wall, from a number: 0 flowers, 1 birds, 2 the city, 3 waves, 4 circles and bands, 5 hills and a sun, 6 leaves, 7 triangles; and so on in other colours. */
export function mural(p: Place, o: { x?: number; y?: number; z?: number; w?: number; h?: number; seed?: number } = {}) {
  const { x = 0.04, y = 2.6, z = 0, w = 10, h = 4.4, seed = 0 } = o; p.board(w, h, painting(seed), x, y, z, { on: true, px: Math.min(48, 640 / w), key: `mural:${seed}:${w}` });
}
export const painting = (seed: number) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  const C = PAL[(((seed + Math.floor(seed / 8)) % 4) + 4) % 4], r = (i: number) => rnd(i * 1.7 + seed * 31.3), kind = ((seed % 8) + 8) % 8, disc = (a: number, b: number, q: number, f: string) => { c.fillStyle = f; c.beginPath(); c.arc(a, b, q, 0, 7); c.fill(); }, shape = (f: string, ...P: number[][]) => { c.fillStyle = f; c.beginPath(); P.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); c.fill(); };
  const leaf = (a: number, b: number, l: number, t: number, f: string) => { c.save(); c.translate(a, b); c.rotate(t); c.fillStyle = f; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.5, -l * 0.32, l, 0); c.quadraticCurveTo(l * 0.5, l * 0.32, 0, 0); c.fill(); c.restore(); };
  const wave = (y0: number, a: number, f: string, k: number, q = 0) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 40; i++) c.lineTo((W * i) / 40, y0 + Math.sin(i * k + q) * a); c.lineTo(W, H); c.fill(); };
  box(c, 0, 0, W, H, C[0]); const n = Math.max(3, Math.round((W / H) * 2.4));
  if (kind === 0) for (let i = 0; i < n; i++) { const a = (W * (i + 0.5)) / n, b = H * (0.28 + r(i) * 0.3), q = H * (0.15 + r(i + 9) * 0.08); c.strokeStyle = C[4]; c.lineWidth = H * 0.03; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + H * 0.1, H * 0.7, a, H); c.stroke(); leaf(a + H * 0.03, H * 0.82, H * 0.22, -0.7, C[4]); leaf(a, H * 0.9, H * 0.22, -2.5, C[4]); for (let j = 0; j < 8; j++) disc(a + Math.cos(j * 0.785) * q * 0.7, b + Math.sin(j * 0.785) * q * 0.7, q * 0.42, C[i % 2 ? 2 : 1]); disc(a, b, q * 0.42, C[3]); }
  else if (kind === 1) { disc(W * 0.78, H * 0.35, H * 0.24, C[1]); for (let i = 0; i < n + 2; i++) { const a = W * (0.06 + 0.88 * r(i)), b = H * (0.15 + 0.65 * r(i + 20)), s = H * (0.12 + 0.13 * r(i + 40)), f = C[i % 3 ? 3 : 2]; shape(f, [a - s, b + s * 0.1], [a + s * 0.7, b - s * 0.12], [a + s * 1.1, b], [a + s * 0.6, b + s * 0.2]); shape(f, [a - s * 0.2, b], [a - s * 0.6, b - s * 0.95], [a + s * 0.45, b]); shape(C[4], [a, b + s * 0.05], [a - s * 0.15, b + s * 0.7], [a + s * 0.4, b + s * 0.05]); } }
  else if (kind === 2) { box(c, 0, 0, W, H * 0.6, C[1]); disc(W * 0.3, H * 0.42, H * 0.2, C[3]); let a = 0, i = 0; while (a < W) { const b = H * (0.14 + 0.1 * r(i)), t = H * (0.2 + 0.5 * r(i + 30)); box(c, a, H * 0.82 - t, b, t, C[i % 3 === 0 ? 0 : i % 3 === 1 ? 2 : 4]); c.globalAlpha = 0.75; for (let j = 0; j < 4; j++) for (let v = 0; v * H * 0.08 < t - H * 0.08; v++) if (r(i * 9 + j * 3 + v) > 0.35) box(c, a + b * (0.14 + j * 0.2), H * 0.82 - t + H * (0.03 + v * 0.08), b * 0.11, H * 0.04, C[3]); c.globalAlpha = 1; a += b + H * 0.015; i++; } wave(H * 0.84, H * 0.015, C[0], 0.9); wave(H * 0.92, H * 0.02, C[4], 0.8, 1); }
  else if (kind === 3) { disc(W * 0.72, H * 0.3, H * 0.19, C[1]); [C[4], C[3], C[2], C[1], C[4]].forEach((f, i) => wave(H * (0.38 + i * 0.13), H * 0.07, f, 0.42 + i * 0.05, i * 1.9 + seed)); }
  else if (kind === 4) { for (let i = 0; i < n; i++) box(c, (W * i) / n, 0, W / n + 1, H, C[(i * 2) % 5]); for (let i = 0; i < n; i++) { const a = (W * (i + 0.5)) / n, b = H * (i % 2 ? 0.34 : 0.66); for (let j = 4; j > 0; j--) disc(a, b, (H * 0.36 * j) / 4, C[(i + j) % 5]); } }
  else if (kind === 5) { for (let i = 0; i < 16; i++) shape(i % 2 ? C[1] : C[3], [W * 0.5, H * 0.62], [W * 0.5 + Math.cos(Math.PI + (i * Math.PI) / 16) * W, H * 0.62 + Math.sin(Math.PI + (i * Math.PI) / 16) * W], [W * 0.5 + Math.cos(Math.PI + ((i + 1) * Math.PI) / 16) * W, H * 0.62 + Math.sin(Math.PI + ((i + 1) * Math.PI) / 16) * W]); disc(W * 0.5, H * 0.62, H * 0.26, C[2]); wave(H * 0.64, H * 0.09, C[4], 0.23, seed); wave(H * 0.78, H * 0.07, C[0], 0.31, seed + 2); }
  else if (kind === 6) for (let i = 0; i < n * 6; i++) leaf(W * r(i), H * r(i + 200), H * (0.25 + 0.2 * r(i + 300)), r(i + 400) * 6.28, C[1 + (i % 4)]);
  else { const s = H / 3; for (let j = 0; j < 3; j++) for (let i = -1; i * s < W; i++) { const a = i * s, b = j * s, t = r(i * 7 + j) > 0.5; shape(C[Math.floor(r(i * 5 + j * 11) * 5)], [a, b], [a + s, b], t ? [a, b + s] : [a + s, b + s]); shape(C[Math.floor(r(i * 13 + j * 3 + 50) * 5)], [a, b + s], [a + s, b + s], t ? [a + s, b] : [a, b]); } }
};

