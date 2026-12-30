import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { awning, box, group, SANS, write, type Kit, type Place } from '../exteriors/kit';
import { door, rail, win, type Win } from './northcenter-homes';
import { pitched, stage } from '../exteriors/roofs';
import { arc, arched, CUT, mass, sheet } from './northcenter-parts';
import { inside, type Inside } from './northcenter-shops';

/** A front of a main street as its photo shows it: a skin of brick, tile or boards 6 cm before the mapped wall, and on it the windows where they really are, the shop below, what is on the edge of the roof.
 *  The page of the house says `made` and has the same height and colour. Places along a front are in hundredths of its width from the left end as one sees it from the street, all else in metres. */
export interface Front {
  id: string;
  /** The wall from its left end to its right (`.v2/bin/walls.py`), and the height of its ground where the middle of the wall is no good. */
  w: [number, number, number, number]; y?: number;
  /** Up to the edge of the roof. */
  high: number; wall: number; code?: number;
  /** The ground floor from the left: `w` pane, `d` glass door, `D` plain door, `x` wall, `|` pier, `r` door that rolls up, `b` glass blocks; panes and `x` share what is left. `h` top of the glass, `foot` its sill, `line` where the floors above begin. */
  shop?: { s: string; wall?: number; code?: number; frame?: number; foot?: number; h?: number; line?: number; goods?: Inside | 'dark'; leaf?: number; roll?: number; top?: boolean };
  /** Rows of windows: sill, height, `middle:width` or `middle:width*sashes` with blanks between them, then what is round them. `head` and `sill` are the colours of a lintel and a sill of stone, `round` is an arch. */
  up?: [y: number, h: number, at: string, o?: Win & { head?: number; low?: number; round?: boolean; blocks?: boolean }][];
  bands?: [y: number, h: number, c: number, out?: number, from?: number, to?: number][];
  piers?: [at: number, w: number, c: number, out?: number, y0?: number, y1?: number][];
  /** The parapet above `high`: how much higher at which place, joined by straight lines; the same place twice is a step. And the colour of its coping. */
  crown?: [at: number, h: number][]; cope?: number;
  /** Cornice: foot, height, how far out, colour, a bracket every so many metres. */
  corn?: [y: number, h: number, out: number, c: number, every?: number];
  /** Stones on edge. */
  gems?: [at: number, y: number, r: number, c: number][];
  signs?: [from: number, to: number, y: number, h: number, t: string, board: string, ink: string, font?: string, out?: number][];
  awn?: [from: number, to: number, y: number, out: number, a: number, b?: number][];
  /** Bays with slanted sides: middle, width, how far out, foot, top, colour, rows of windows [sill, height], frame. */
  bays?: [at: number, w: number, out: number, y0: number, y1: number, c: number, rows: [number, number][], frame?: number, code?: number][];
  /** Open balconies set into the wall: middle, width, floor, height, colour of the rail. */
  holes?: [at: number, w: number, y: number, h: number, rail?: number][];
  /** The outline from the left end of the front on, for a house whose mapped walls bulge or end too low: then the mapped one goes and a plain body stands there. And the colour of its other walls. */
  body?: [number, number][]; side?: number;
  /** A pitched roof on a `body` of four corners, its gable to the street: height of the ridge, colour. */
  ridge?: [number, number];
  /** The gable of the mapped house stays over it: `high` is the eave. */
  gable?: boolean;
  more?: (p: Place, D: Shape, at: (u: number) => number, L: number) => void;
}
const X = 0.06, DARK = 0x23272a;
/** The light of the game makes brick louder than a photo shows it. The pages of these houses have the same colours (`calm` again). */
export const calm = (c: number) => { const v = [c >> 16, (c >> 8) & 255, c & 255], m = (v[0] + v[1] + v[2]) / 3; return v.reduce((s, a) => s * 256 + Math.max(0, Math.min(255, Math.round((m + (a - m) * 0.74) * 1.07))), 0); };
const blocks = (S: Shape, x: number, y: number, z: number, w: number, h: number) => { sheet(S, x, y, y + h, z - w / 2, z + w / 2, 0xa9b8b4, M.GLOSS); const n = Math.round(w / 0.3), m = Math.round(h / 0.3); for (let i = 1; i < n; i++) sheet(S, x + 0.01, y, y + h, z - w / 2 + (w * i) / n - 0.015, z - w / 2 + (w * i) / n + 0.015, 0x84918e); for (let i = 1; i < m; i++) sheet(S, x + 0.01, y + (h * i) / m - 0.015, y + (h * i) / m + 0.015, z - w / 2, z + w / 2, 0x84918e); };

function ground(p: Place, D: Shape, L: number, f: Front, seed: number) {
  const o = f.shop!, { wall = f.wall, code = M.BRICK, frame = DARK, foot = 0.55, h = 2.95, line = 3.95, goods, leaf = 0x3a322c, roll = 0xc9ccc9, top = true } = o, fix: Record<string, number> = { '|': 0.42, d: 1.15, D: 1.1, r: 3.1, b: 1.8 }, s = [...o.s.replace(/ /g, '')];
  const free = s.filter((c) => !(c in fix)).length, rest = L - s.reduce((a, c) => a + (fix[c] ?? 0), 0), u = free ? rest / free : 0, x = X + 0.02; let z = L / 2;
  sheet(D, x - 0.005, -0.6, line, -L / 2, L / 2, wall, code);
  for (let i = 0; i < s.length; ) {
    const c = s[i]; let n = 1; while (s[i + n] === c && c !== '|' && c !== 'd' && c !== 'D') n++; const w = (fix[c] ?? u) * n, b = z - w, m = (z + b) / 2;
    if (c === 'w') {
      sheet(D, x, foot - 0.08, h, b, z, frame); const k = Math.max(1, Math.round(w / 1.7)), y1 = top ? h - 0.55 : h - 0.06; if (goods === 'dark') sheet(D, x + 0.015, foot, y1, b + 0.05, z - 0.05, 0x39464c, M.WINDOW); else inside(p, goods ?? (['shelves', 'cafe', 'clothes', 'art'] as Inside[])[(seed + i) % 4], x + 0.02, foot, y1, b + 0.05, z - 0.05, seed + i);
      for (let j = 1; j < k; j++) sheet(D, x + 0.03, foot, y1, b + (w * j) / k - 0.03, b + (w * j) / k + 0.03, frame); if (top) for (let j = 0; j < k; j++) sheet(D, x + 0.02, h - 0.47, h - 0.06, b + (w * j) / k + 0.05, b + (w * (j + 1)) / k - 0.05, 0x46555c, M.WINDOW); D.box(x + 0.05, foot - 0.04, m, 0.1, 0.08, w, frame, 0, 'k');
    } else if (c === 'd') { sheet(D, x, 0, h, b, z, frame); door(D, 0.02, m, 0.94, frame, { c: 0, g: 'full', h: 2.15, over: h - 2.25 }, x); }
    else if (c === 'D') door(D, 0.02, m, 0.92, leaf, { c: frame, t: 0.07, g: 'half', h: 2.1, over: 0.4 }, x);
    else if (c === 'r') for (let j = 0; j < n; j++) { const q = z - 3.1 * (j + 0.5); sheet(D, x, 0, 2.95, q - 1.4, q + 1.4, frame); for (let e = 0; e < 5; e++) sheet(D, x + 0.02, 0.05 + e * 0.57, 0.58 + e * 0.57, q - 1.32, q + 1.32, roll); }
    else if (c === 'b') blocks(D, x + 0.01, foot, m, w - 0.2, h - foot);
    z = b; i += n;
  }
}
function bay(p: Place, z: number, [, w, out, y0, y1, c, rows, frame = 0xe9e6dc, code = M.BOARDS]: NonNullable<Front['bays']>[number]) {
  const a = w / 2, i = a - out * 0.85, q: [number, number][] = [[X, z + a], [X + out, z + i], [X + out, z - i], [X, z - a]], D = p.draw; for (let k = 0; k < 3; k++) D.quad([q[k][0], y0, q[k][1]], [q[k + 1][0], y0, q[k + 1][1]], [q[k + 1][0], y1, q[k + 1][1]], [q[k][0], y1, q[k][1]], c, code);
  D.quad([q[0][0], y1, q[0][1]], [q[1][0], y1, q[1][1]], [q[2][0], y1, q[2][1]], [q[3][0], y1, q[3][1]], c, 0, true); D.quad([q[0][0], y0, q[0][1]], [q[1][0], y0, q[1][1]], [q[2][0], y0, q[2][1]], [q[3][0], y0, q[3][1]], c, 0, true); p.block(q, y0, y1);
  const o: Win = { c: 0, f: frame }, side = Math.hypot(out, a - i), t = Math.atan2(a - i, out); for (const [y, h] of rows) { win(D, y, z, i * 2 - 0.25, h, o, X + out); for (const s of [1, -1]) { const S = p.frame(X + out / 2, 0, z + s * (a + i) / 2, -s * (Math.PI / 2 - t)).draw; win(S, y, 0, side - 0.28, h, o); p.frame(); } }
}
export function draw(f: Front) {
  if ((f.code ?? M.BRICK) === M.BRICK) { const w = f.wall, o = f.shop; f = { ...f, wall: calm(w), bays: f.bays?.map((b) => (b[8] === M.BRICK ? [...b.slice(0, 5), calm(b[5]), ...b.slice(6)] as typeof b : b)), piers: f.piers?.map((q) => (q[2] === w ? [q[0], q[1], calm(w), q[3], q[4], q[5]] : q)), shop: o && { ...o, wall: o.wall === undefined ? undefined : (o.code ?? M.BRICK) === M.BRICK ? calm(o.wall) : o.wall } }; }
  return (k: Kit) => {
    const p = k.wall(...f.w, f.y), D = p.draw, L = Math.hypot(f.w[2] - f.w[0], f.w[3] - f.w[1]), code = f.code ?? M.BRICK, at = (u: number) => L / 2 - (L * u) / 100, seed = [...f.id].reduce((s, c) => s + c.charCodeAt(0), 0), line = f.shop ? (f.shop.line ?? 3.95) : -0.6;
    if (f.body) mass(k, f.body, p.y, f.high, f.side ?? f.wall, () => {}, { low: f.ridge ? 0 : 0.4, ...(f.ridge ? { roof: f.ridge[1] } : {}) }); p.frame();
    if (f.body && f.ridge) { const d = Math.hypot(f.body[2][0] - f.body[1][0], f.body[2][1] - f.body[1][1]), [top, c] = f.ridge, over = 0.3, drop = (over * (top - f.high)) / (L / 2); pitched(D, [X, 0], [-d, 0], L / 2, f.high, top, c, M.SHINGLE, { wall: f.wall, wallCode: code, over }); p.slopes([0, 0], [-d, 0], L / 2, f.high, top); for (const s of [1, -1]) D.beam([X + over, f.high - drop, s * (L / 2 + over)], [X + over, top, 0], 0.18, f.cope ?? 0xe8e5dc); }
    D.box(X / 2, (line + f.high) / 2, 0, X, f.high - line, L, f.wall, code, 'b'); if (f.shop) ground(p, D, L, f, seed);
    for (const [y, h, s, o = {}] of f.up ?? []) for (const e of s.split(' ')) { const [u, r] = e.split(':'), [w, n] = r.split('*').map(Number), z = at(+u); if (o.round) { arched(D, X, y, z, w, h, 0.14, o.head ?? f.wall, 0x3a4850, !!o.low); continue; } if (o.blocks) blocks(D, X + 0.02, y, z, w, h); else win(D, y, z, w, h, { c: 0, ...o, n: n || o.n || 1 }, X); if (o.head) D.box(X + 0.03, y + h + 0.11, z, 0.06, 0.22, w + 0.3, o.head, CUT, 'k'); if (o.low) D.box(X + 0.06, y - 0.07, z, 0.12, 0.13, w + 0.24, o.low, CUT, 'k'); }
    for (const [y, h, c, out = 0.08, a = 0, b = 100] of f.bands ?? []) D.box(X + out / 2, y + h / 2, (at(a) + at(b)) / 2, out, h, at(a) - at(b), c, CUT, 'k');
    for (const [u, w, c, out = 0.12, y0 = line, y1 = f.high] of f.piers ?? []) D.box(X + out / 2, (y0 + y1) / 2, at(u), out, y1 - y0, w, c, c === f.wall ? code : CUT, 'k');
    if (f.crown) for (let i = 1; i < f.crown.length; i++) { const [[u, a], [v, b]] = [f.crown[i - 1], f.crown[i]], z = at(u), t = at(v); if (Math.abs(z - t) > 0.02 && a + b > 0.01) { D.quad([X, f.high, z], [X, f.high, t], [X, f.high + b, t], [X, f.high + a, z], f.wall, code); D.quad([-0.22, f.high - 0.3, t], [-0.22, f.high - 0.3, z], [-0.22, f.high + a, z], [-0.22, f.high + b, t], f.wall, code); } for (const [q, g, s] of [[z, a, 1], [t, b, -1]] as const) if (g > 0.05 && (f.crown[i + (s > 0 ? -2 : 1)]?.[1] ?? 0) < g - 0.05) D.quad([-0.22, f.high, q], [X, f.high, q], [X, f.high + g, q], [-0.22, f.high + g, q], f.wall, code, true); }
    if (f.cope !== undefined && !f.ridge) { const C: [number, number][] = f.crown ?? [[0, 0], [100, 0]]; for (let i = 1; i < C.length; i++) { const [[u, a], [v, b]] = [C[i - 1], C[i]], z = at(u) + (i === 1 ? 0.04 : 0), t = at(v) - (i === C.length - 1 ? 0.04 : 0), y = f.high; if (Math.abs(z - t) < 0.1) { D.box(-0.1, y + (a + b) / 2 + 0.05, z, 0.44, Math.abs(a - b) + 0.14, 0.14, f.cope, CUT); continue; } D.quad([X + 0.06, y + a - 0.02, z], [X + 0.06, y + b - 0.02, t], [X + 0.06, y + b + 0.12, t], [X + 0.06, y + a + 0.12, z], f.cope, CUT); D.quad([X + 0.06, y + a + 0.12, z], [X + 0.06, y + b + 0.12, t], [-0.3, y + b + 0.12, t], [-0.3, y + a + 0.12, z], f.cope, CUT); D.quad([-0.3, y + b - 0.02, t], [-0.3, y + a - 0.02, z], [-0.3, y + a + 0.12, z], [-0.3, y + b + 0.12, t], f.cope, CUT); } }
    if (f.corn) { const [y, h, out, c, e] = f.corn; D.box(X + out / 2, y + h * 0.75, 0, out, h * 0.5, L + 0.1, c, 0, 'k'); D.box(X + out * 0.3, y + h * 0.25, 0, out * 0.6, h * 0.5, L, c, 0, 'k'); if (e) { const n = Math.round(L / e); for (let i = 0; i <= n; i++) D.box(X + out * 0.42, y + h * 0.2, (L / 2 - 0.12) * (1 - (2 * i) / n), out * 0.84, h * 0.7, 0.18, c, 0, 'k'); } }
    for (const [u, y, r, c] of f.gems ?? []) D.quad([X + 0.02, y - r, at(u)], [X + 0.02, y, at(u) - r], [X + 0.02, y + r, at(u)], [X + 0.02, y, at(u) + r], c, CUT);
    for (const b of f.bays ?? []) bay(p, at(b[0]), b);
    for (const [u, w, y, h, c = 0x2a2d30] of f.holes ?? []) { const z = at(u); sheet(D, X + 0.015, y, y + h, z - w / 2, z + w / 2, 0x2b2c2e); sheet(D, X + 0.025, y + 0.05, y + h * 0.82, z - w * 0.36, z + w * 0.3, 0x3a4850, M.WINDOW); sheet(D, X + 0.03, y + h * 0.88, y + h, z - w / 2, z + w / 2, 0x17181a); D.box(X + 0.05, y - 0.06, z, 0.1, 0.12, w, 0x8d8a83, CUT, 'k'); rail(p, [X + 0.07, y, z + w / 2], [X + 0.07, y, z - w / 2], 1.05, c, { t: 0.05, posts: false, solid: false }); }
    for (const [a, b, y, h, t, bg, ink, font = SANS, out = 0] of f.signs ?? []) { const w = at(a) - at(b), bare = bg === ''; if (!bare) D.box(X + 0.06, y + h / 2, (at(a) + at(b)) / 2, 0.12, h, w, parseInt(bg.slice(1), 16), 0, 'k'); p.board(w - 0.06, h - 0.04, (c, W, H) => { if (bare) c.clearRect(0, 0, W, H); else box(c, 0, 0, W, H, bg); write(c, t, W / 2, H * 0.52, W * 0.9, H * 0.68, ink, { font, weight: 700, lit: true }); }, X + out + (bare ? 0.05 : 0.14), y + h / 2, (at(a) + at(b)) / 2, { px: h < 0.7 ? 96 : 56, cut: bare }); }
    for (const [a, b, y, out, c, d] of f.awn ?? []) awning(p, (at(a) + at(b)) / 2, at(a) - at(b), y, out, c, d);
    f.more?.(p, D, at, L);
  };
}
/** An oriel of eight sides hung over a corner at (x, z): it looks along `a` (0 east, a quarter turn north), foot, top, colour, rows of windows, and a pointed roof if there is one. */
export function oriel(p: Place, x: number, z: number, a: number, r: number, y0: number, y1: number, c: number, rows: [number, number][], o: { trim?: number; frame?: number; roof?: [number, number]; code?: number; panel?: number } = {}) {
  const { trim = c, frame = 0x26282a, roof, code = 0, panel } = o, q = p.kit.at(x, z, a, p.y), D = q.draw, t = Math.PI / 8, f = r * Math.cos(t), w = 2 * r * Math.sin(t); stage(D, 0, 0, y0, y1, r, r, 8, c, code, { turn: t }); stage(D, 0, 0, y0 - 0.5, y0, r * 0.55, r, 8, trim, 0, { turn: t }); stage(D, 0, 0, y0, y0 + 0.2, r + 0.08, r + 0.08, 8, trim, 0, { turn: t, cap: true }); stage(D, 0, 0, y1 - 0.35, y1, r + 0.06, r + 0.22, 8, trim, 0, { turn: t, cap: true });
  if (roof) stage(D, 0, 0, y1, y1 + roof[0], r + 0.22, 0.02, 8, roof[1], M.SHINGLE, { turn: t }); q.block(Array.from({ length: 8 }, (_, i) => [r * Math.cos(t + (i * Math.PI) / 4), r * Math.sin(t + (i * Math.PI) / 4)] as [number, number]), y0, y1);
  for (const i of [-2, -1, 0, 1, 2]) { const S = q.frame(0, 0, 0, (i * Math.PI) / 4).draw; for (const [y, h] of rows) { win(S, y, 0, w - 0.34, h, { c: 0, f: frame }, f); if (panel) { S.box(f + 0.03, y - 0.45, 0, 0.06, 0.5, w - 0.4, panel, 0, 'k'); S.ball(f + 0.05, y - 0.45, 0, 0.05, 0.16, 0.16, 6, trim, 0); } } } q.frame(); p.frame();
}
/** Fronts of a street in groups of a few houses, so that a block away none of them is worked out. */
export function fronts(g: Game, id: string, F: Front[]) { const C = new Map<string, Front[]>(); for (const f of F) { const c = `${Math.floor(f.w[0] / 90)}.${Math.floor(f.w[1] / 90)}`; C.get(c)?.push(f) ?? C.set(c, [f]); } for (const f of F) if (f.body) g.world.clearing(f.body, { buildings: true, doors: true, cars: false }); for (const [c, l] of C) group(g, `${id}-${c}`, l[0].w[0], l[0].w[1], 'chunk', ...l.map(draw)); }
export { arc, arched, sheet, X };
