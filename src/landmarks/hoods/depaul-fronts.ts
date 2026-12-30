import type { Game } from '../../game/game';
import { SANS, SERIF, box, clearWall, quarter, write, type Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { bars, front, mute, shade, type Front, type Panel, type W as Win } from './goldcoast-kit';
import { B, CUT, G, H, W, awning, ivy, shop } from './lincolneast-kit';
import type { Room } from './lincolneast-indoors';
import { FRONTS as READ } from './depaul-fronts.data';
import { MORE } from './depaul-fronts.more';
import { mass } from './northcenter-parts';
import { turret } from './lincolnwest-parts';

/** Fronts of the main streets as street photos show them, written down as facts: how many storeys, where the windows, bays and doors are, what is on the sign. One row is one house, the drawing is the same for all.
 *  Places along a front are shares of its length from the reader's left, heights are shares of the height of its wall, so a row can be read off a picture. */
export type Shop = {
  /** Its left and right end, top of the front, colour of its wall or wood, runs of glass, foot of the glass, middles of the doors. */ u: [number, number]; t: number; c: number; m?: Mat; g: [number, number][]; f?: number; d?: number[];
  /** Board and letters over it, and what they say; what is behind the glass. */ b?: number; i?: string; say?: string; in?: Room;
  /** Cloth: left, right, bottom, top, colour, and whether it is round like a barrel. */ a?: [number, number, number, number, number, boolean?];
};
export type Mat = 'brick' | 'stone' | 'boards' | 'plain' | 'rough';
export interface Row {
  /** The wall at the street, corner by corner from the reader's left to the right, and its height. */ p: XZ[]; y: number;
  /** Colour and material of the wall, stone or paint round the windows, frames. */ w: number; m?: Mat; s: number; f?: number;
  /** Storeys over the ground floor: sill and top of the windows. */ n: [number, number][];
  /** Windows of one storey: middle, width, sashes side by side. */ v: [number, number, number?][];
  /** What is over a window, and the colour of a cloth there. */ o?: 'stone' | 'arch' | 'round' | 'hood' | 'brick' | 'none' | 'awning'; oc?: number;
  /** Bays: left, right, foot, top, shape, colour, whether a cone sits on it. */ bay?: [number, number, number, number, 'slant' | 'square' | 'round', number, boolean?][];
  /** Stretches of the wall in a colour of their own, such as a bay that is in the outline. */ tint?: [number, number, number][];
  /** A steep roof over the wall: colour, metres, dormers and their top. */ man?: [number, number, number, ('gable' | 'round' | 'flat')?]; /** A round turret at a corner: 0 at the left end or 1 at the right, radius in metres, foot, top, colour, and whether a cone or a dome sits on it. */ tur?: [0 | 1, number, number, number, number, ('cone' | 'dome')?];
  /** Balconies: left, right, floors, kind. */ bal?: [number, number, number[], 'iron' | 'glass' | 'recess'][];
  /** Depth of the roof behind a gable; outline of a house the survey has too low, which is then drawn whole. */ back?: number; ring?: XZ[]; side?: number;
  /** More cloth: left, right, bottom, top, colour. */ cloth?: [number, number, number, number, number][]; /** A stretch of the wall that stands higher: left, right, metres. */ step?: [number, number, number]; /** Wide flat arches at the ground: middle and width. */ porch?: [number, number][];
  /** Shutters in this colour; garage doors at the ground, middle and metres; ivy: left, right, bottom, top. */ sh?: number; gar?: [number, number][]; ivy?: [number, number, number, number][]; /** Small gables on the parapet with a round stone in them. */ peaks?: number[];
  belt?: number[]; /** Edge of the roof: kind, colour, height. */ top?: ['cornice' | 'brackets' | 'corbel' | 'coping' | 'pediment' | 'step' | 'battlement' | 'gable' | 'tile', number, number];
  shop?: Shop[]; /** A door of a home: middle, width in metres, threshold in metres, colour, what is over it. */ door?: [number, number, number, number, ('hood' | 'posts' | 'awning' | 'arch')?][];
  /** The ground floor of a home in another material: its top, colour, material. */ foot?: [number, number, Mat?];
  /** Signs that stick out: place, bottom, top, words, colour, letters. */ hang?: [number, number, number, string, number, string][];
}
const CODE: Record<Mat, number> = { brick: B, stone: CUT, boards: W, plain: 0, rough: H }, DARK = 0x26282b;

/** Letters that can be read on their board. */
const clear = (ink: string, bg: number) => { const g = (n: number) => ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11; return Math.abs(g(parseInt(ink.slice(1), 16)) - g(bg)) < 70 ? (g(bg) > 125 ? '#2a2c2e' : '#f1ece0') : ink; };
/** The panel a place lies in and how far along it, for fronts with corners. */
function spot(f: Front, u: number): [Panel, number] { let s = u * f.panels.reduce((a, q) => a + q.l, 0); for (const q of f.panels) { if (s <= q.l || q === f.panels[f.panels.length - 1]) return [q, s]; s -= q.l; } return [f.panels[0], s]; }

/** Cloth like half a barrel over a door or a window. */
function barrel(q: Panel, u: number, w: number, y: number, h: number, d: number, c: number) {
  c = mute(c); const S = q.go(u), r = w / 2, n = 6, P = (i: number, k: number): [number, number, number] => { const a = (Math.PI / 2) * (i / n); return [d * Math.cos(a), y + h * Math.sin(a), k * r]; };
  for (let i = 0; i < n; i++) { S.quad(P(i, 1), P(i, -1), P(i + 1, -1), P(i + 1, 1), c, 0, true); for (const k of [1, -1]) S.tri([0, y, k * r], P(i, k), P(i + 1, k), c, 0); } S.quad([d, y - 0.18, r], [d, y - 0.18, -r], [d, y, -r], [d, y, r], c, 0, true); q.f.p.frame();
}
/** A board with a name in plain letters, `x` metres before the wall. */
function board(q: Panel, u: number, y: number, w: number, h: number, t: string, bg: number, ink: string, x = 0.2) {
  const hex = '#' + mute(bg).toString(16).padStart(6, '0'), font = t.length % 3 === 0 ? SERIF : t.length % 3 === 1 ? SANS : undefined; q.go(u);
  q.f.p.board(w, h, (c, a, b) => { box(c, 0, 0, a, b, hex); write(c, t, a / 2, b * 0.52, Math.min(a * 0.88, b * 9), b * 0.66, clear(ink, mute(bg)), { font, weight: 700, lit: true }); }, x, y, 0, { on: true, px: 56, key: `fr:${t}:${w.toFixed(1)}:${h.toFixed(2)}:${hex}` }); q.f.p.frame();
}

export const draw = (r: Row) => (k: Kit) => {
  const Y = r.y, wall = CODE[r.m ?? 'brick'], solid: [number, number, number][] = r.foot ? [[r.foot[0] * Y, r.foot[1], CODE[r.foot[2] ?? 'stone']]] : [], one = r.shop?.length === 1 && r.shop[0].u[1] - r.shop[0].u[0] > 0.85 ? r.shop[0] : null;
  if (r.ring) mass(k, r.ring, k.ground(r.p[0][0], r.p[0][1]), Y, mute(r.side ?? 0x9a8468), () => {}, { low: 0.4 });
  if (one) solid.push([one.t * Y, one.c, CODE[one.m ?? 'plain']]);
  const f = front(k, r.p, Y, [...solid, [Y, r.w, wall]]), L = f.panels.reduce((s, q) => s + q.l, 0), single = f.panels.length === 1, frame = r.f ?? DARK, h0 = r.o ?? 'stone';
  const top: Win = { frame, trim: r.s, sill: r.m !== 'boards', ...(h0 === 'stone' ? { head: 0.24 } : h0 === 'arch' ? { arch: 'seg', ring: 0.13 } : h0 === 'round' ? { arch: 'round', ring: 0.15 } : h0 === 'hood' ? { head: 0.2, hood: true } : h0 === 'brick' ? { arch: 'seg' } : {}), ...(r.m === 'boards' ? { ring: 0.11, head: undefined } : {}) };
  for (const [a, b, c] of r.tint ?? []) { let s = 0; for (const q of f.panels) { const m = (s + q.l / 2) / L; s += q.l; if (m > a && m < b) q.paint(...solid, [Y, c, 0]); } }
  // Windows of the flat wall. Where a bay or a recess is, there are none.
  const taken = (u: number, y: number, top = y + 0.1) => (r.shop ?? []).some((h) => u > h.u[0] && u < h.u[1] && (y + top) / 2 < h.t + 0.02) || (r.door ?? []).some((d) => y * Y < d[2] + 2.5 && Math.abs(u - d[0]) * L < d[1] / 2 + 0.75) || (r.bay ?? []).some((b) => single && u > b[0] - 0.01 && u < b[1] + 0.01 && y > b[2] - 0.05 && y < b[3]) || (r.bal ?? []).some((b) => b[3] === 'recess' && u > b[0] && u < b[1] && b[2].some((v) => y > v - 0.03 && y < v + 0.14));
  for (const [j, [a, b]] of r.n.entries()) for (const [i, [u, w, n = 1]] of r.v.entries()) if (!taken(u, a, b)) {
    const [q, s0] = spot(f, u), l = Math.min(w * L, q.l - 0.3), s = Math.min(q.l - l / 2 - 0.12, Math.max(l / 2 + 0.12, s0)); if (l < 0.45) continue; const wide = l / n > 1.5;
    q.win(s, a * Y, l, (b - a) * Y, { ...top, cols: wide ? Math.max(2, Math.round(l / 1.1)) : n, rows: wide ? [] : [0.52], on: (i * 5 + j * 3 + r.v.length + Math.round(Y * 7)) % 6 === 1 });
    if (r.sh !== undefined) for (const e of [-1, 1]) q.box(s + e * (l / 2 + 0.24), a * Y - 0.05, 0.36, (b - a) * Y + 0.1, 0.07, r.sh, 0);
    if (h0 === 'awning') barrel(q, s, l + 0.24, a * Y + (b - a) * Y * 0.72, (b - a) * Y * 0.38, 0.8, r.oc ?? DARK);
  }
  for (const [u, w, y, c, over] of r.door ?? []) {
    const [q, s] = spot(f, u), hi = 2.35; q.door(s, y, w, over === 'arch' ? hi + 0.35 : hi, c, { ...top, sill: false, head: over ? undefined : top.head, hood: false, ...(over === 'arch' ? { arch: 'round', ring: 0.3 } : {}) }); if (y > 0.3) q.stoop(s, w + 0.5, y, { color: r.s });
    if (over === 'hood') { const S = q.go(s); S.box(0.5, y + hi + 0.35, 0, 1, 0.16, w + 0.7, r.s, CUT); for (const e of [1, -1]) S.box(0.3, y + hi + 0.05, e * (w / 2 + 0.2), 0.6, 0.45, 0.12, r.s, CUT); f.p.frame(); } else if (over === 'posts') q.portico(s, w + 0.9, 1, y, y + hi + 0.2, r.s, { top: 'flat' }); else if (over === 'awning') barrel(q, s, w + 0.5, y + hi - 0.1, 0.75, 0.95, r.oc ?? DARK);
  }
  for (const s0 of r.shop ?? []) {
    // Cloth that would hang over the board carries the name itself.
    const s = s0.a && s0.b !== undefined && s0.a[3] > s0.t * 0.86 ? { ...s0, b: undefined } : s0;
    const t = s.t * Y, [q0] = spot(f, (s.u[0] + s.u[1]) / 2), foot = (s.f ?? 0.05) * Y, sign = s.b === undefined ? (s.say && !s.a ? 0.6 : 0) : Math.min(0.75, t * 0.2), glass = Math.min(t - sign - 0.12, s.t > 0.7 && t > 4 ? 5.4 : 3.3);
    if (!one) { const [q, m] = spot(f, (s.u[0] + s.u[1]) / 2), w = Math.min(q.l, (s.u[1] - s.u[0]) * L); q.box(m, -0.3, w, t + 0.3, 0.03, s.c, CODE[s.m ?? 'plain']); }
    for (const [a, b] of s.g) {
      const [q, m] = spot(f, (a + b) / 2), w = Math.min((b - a) * L, q.l - 0.1); if (w < 0.5) continue; const doors = (s.d ?? []).filter((d) => d > a && d < b), N = Math.max(1, Math.round(w / 1.45)), at = doors.map((d) => Math.min(N - 1, Math.floor(((d - a) / (b - a)) * N)));
      shop(f, m - w / 2, m + w / 2, glass, { frame: DARK, board: s.c, n: N, doors: at, foot, sign: 0.08, in: s.in ?? 'cafe', i: f.panels.indexOf(q) }); }
    for (const d of s.d ?? []) if (!s.g.some(([a, b]) => d > a && d < b)) { const [q, m] = spot(f, d); q.door(m, 0.05, 1.05, Math.min(2.6, t - 0.4), DARK, { frame: DARK, on_: true }); }
    if (s.b !== undefined) { const [q, m] = spot(f, (s.u[0] + s.u[1]) / 2), w = Math.min(q.l, (s.u[1] - s.u[0]) * L) - 0.3, y = t - sign / 2 - 0.02; q.box(m, y - sign / 2, w, sign, 0.12, s.b, 0); if (s.say) board(q, m, y, w - 0.1, sign - 0.08, s.say, s.b, s.i ?? '#efe9dc', 0.135); }
    if (s.a) { const [a, b, y0, y1, c, round] = s.a, [q, m] = spot(f, (a + b) / 2), w = Math.min((b - a) * L, q.l), hi = Math.max(0.5, (y1 - y0) * Y), lo = Math.max(2.25, y0 * Y); if (round) barrel(q, m, w, lo, Math.min(1.6, hi), 0.95, c); else { awning(f, m - w / 2, m + w / 2, lo, c, { d: 1, h: Math.min(1.5, hi), i: f.panels.indexOf(q) }); if (s.say && s.b === undefined) { const l = Math.min(w - 0.3, s.say.length * 0.3 + 0.6); board(q, m, lo - 0.02, l, 0.32, s.say, c, s.i ?? '#f3efe6', 1.02); } } }
    else if (s.say && s.b === undefined) { const l = Math.min(L * (s.u[1] - s.u[0]) - 0.4, s.say.length * 0.36 + 0.5); board(q0, spot(f, (s.u[0] + s.u[1]) / 2)[1], t - 0.32, l, 0.5, s.say, s.c, s.i ?? '#efe9dc', 0.1); }
  }
  for (const [a, b, y0, y1, shape, c, cone] of r.bay ?? []) if (single) {
    const q = f.panels[0], w = (b - a) * L, d = shape === 'square' ? 0.6 : Math.min(0.95, w * 0.32), g = y0 * Y < 1.6;
    q.oriel(a * L, b * L, g ? 0.02 : y0 * Y, y1 * Y, d, c, c === r.w ? wall : 0, (p, i) => { for (const [j, [e, t]] of r.n.entries()) if (e > y0 - 0.02 && t < y1 + 0.04 && p.l > 0.5) { const n = p.l > 2.3 ? 3 : p.l > 1.5 ? 2 : 1; p.win(p.l / 2, e * Y, p.l * (p.l > 1.2 ? 0.8 : 0.66), (t - e) * Y, { frame, trim: r.s, cols: n, sill: c === r.w, head: c === r.w && h0 === 'stone' ? 0.2 : undefined, on: (i + j * 2) % 5 === 1 }); if (c !== r.w && p.l > 1) p.box(p.l / 2, e * Y - 0.62, p.l * 0.8, 0.4, 0.04, c, 0); } }, { round: shape === 'round', foot: g ? 0 : Math.max(0.08, Math.min(0.55, r.shop ? y0 * Y - r.shop[0].t * Y : 0.55)), capColor: c, slant: shape === 'square' ? 0.02 : undefined, cone: cone ? 1.8 : 0 });
  }
  const open = (r.bal ?? []).flatMap(([a, b, ys, kind]): [number, number, number[], 'iron' | 'glass' | 'recess'][] => { const w = (b - a) * L; if (kind !== 'recess' || w < 4.6) return [[a, b, ys, kind]]; const v = r.v.filter((e) => e[0] > a && e[0] < b && e[1] * L > 1.6), n = v.length || Math.round(w / 3.6); return v.length ? v.map((e) => [e[0] - e[1] / 2, e[0] + e[1] / 2, ys, kind]) : Array.from({ length: n }, (_, i) => [a + ((b - a) * (i + 0.08)) / n, a + ((b - a) * (i + 0.92)) / n, ys, kind]); });
  for (const [a, b, ys, kind] of open) for (const y of ys) {
    const [q, m] = spot(f, (a + b) / 2), w = Math.min((b - a) * L, q.l - 0.1), h = kind === 'glass' ? 0.95 : 0.9, c = kind === 'glass' ? 0x9fb4b8 : 0x26292b, rail = (S: ReturnType<Panel['go']>, x: number, v: number) => { if (kind === 'glass') { S.quad([x, v + 0.05, w / 2], [x, v + 0.05, -w / 2], [x, v + h, -w / 2], [x, v + h, w / 2], 0x8fb0b4, G, true); S.box(x, v + h, 0, 0.05, 0.05, w, c); } else bars(S, x, w / 2, -w / 2, v, h, c); };
    if (kind === 'recess') { const t = r.n.find((e) => e[1] > y + 0.08 && e[0] < y + 0.16)?.[1] ?? y + 0.2; q.win(m, y * Y, w, Math.max(1.9, (t - y) * Y), { rows: [], frame: 0x1b1e20, sill: false, glass: 0x14171a, arch: h0 === 'arch' ? 'seg' : undefined }); const S = q.go(m), H1 = Math.max(1.9, (t - y) * Y); S.quad([-0.12, y * Y, w / 2 - 0.04], [-0.12, y * Y, -w / 2 + 0.04], [-0.12, y * Y + H1, -w / 2 + 0.04], [-0.12, y * Y + H1, w / 2 - 0.04], 0x2b2624); S.quad([-0.1, y * Y, w * 0.32], [-0.1, y * Y, -w * 0.2], [-0.1, y * Y + H1 * 0.72, -w * 0.2], [-0.1, y * Y + H1 * 0.72, w * 0.32], 0x35434b, G); for (const z of [0.32, 0.06, -0.2]) S.box(-0.09, y * Y + H1 * 0.36, z * w, 0.03, H1 * 0.72, 0.06, 0x17191b, 0, 'ktb'); rail(S, 0.03, y * Y); f.p.frame(); continue; }
    if (!r.n.some((e) => e[0] < y + 0.13 && e[1] > y + 0.09 && r.v.some((v) => v[0] + v[1] / 2 > a && v[0] - v[1] / 2 < b)) && y * Y + 2.1 < Y - 0.2) q.win(m, y * Y + 0.05, Math.min(1.8, w * 0.6), 2.05, { frame, cols: 2, rows: [], sill: false, trim: r.s });
    const S = q.go(m), d = w > 3.2 ? 1.3 : w > 2 ? 0.9 : 0.4; if (kind === 'iron') { for (let i = 0; i < 5; i++) S.box((d * (i + 0.5)) / 5, y * Y - 0.03, 0, d * 0.07, 0.05, w, c); for (const e of [1, -1]) S.box(d / 2, y * Y - 0.04, (e * w) / 2, d, 0.07, 0.05, c); } else S.box(d / 2, y * Y - 0.06, 0, d, 0.12, w, 0x4a4d4f, CUT); rail(S, d - 0.04, y * Y); for (const e of [1, -1]) if (d > 0.5) { S.beam([0, y * Y + h, (e * w) / 2], [d, y * Y + h, (e * w) / 2], 0.045, c); S.quad([0, y * Y, (e * w) / 2], [d, y * Y, (e * w) / 2], [d, y * Y + 0.06, (e * w) / 2], [0, y * Y + 0.06, (e * w) / 2], c, 0, true); S.beam([0, y * Y + h / 2, (e * w) / 2], [d, y * Y + h / 2, (e * w) / 2], 0.03, c); } f.p.frame();
  }
  for (const [a, b, y0, y1, c] of r.cloth ?? []) { const [q, m] = spot(f, (a + b) / 2), w = (b - a) * L; awning(f, m - w / 2, m + w / 2, y0 * Y, c, { d: 0.9, h: (y1 - y0) * Y, i: f.panels.indexOf(q) }); }
  for (const [u, w] of r.porch ?? []) { const [q, m] = spot(f, u); q.win(m, 0.05, w * L, Y * 0.44, { arch: 'seg', cols: 3, rows: [], frame: DARK, glass: 0x1c2124, sill: false }); }
  for (const [u, w] of r.gar ?? []) { const [q, m] = spot(f, u); q.win(m, 0.04, w, 2.35, { cols: 1, rows: [0.25, 0.5, 0.75], frame: 0x6d6a64, glass: 0x8a8780, sill: false, on_: true }); q.box(m, 2.4, w + 0.3, 0.22, 0.06, r.s); }
  for (const u of r.peaks ?? []) { const [q, m] = spot(f, u), S = q.go(m); S.tri([0.02, Y, 1.7], [0.02, Y, -1.7], [0.02, Y + 1.2, 0], mute(r.w), wall); S.quad([0.06, Y, 1.8], [0.06, Y + 1.28, 0], [-0.3, Y + 1.28, 0], [-0.3, Y, 1.8], mute(r.s), CUT, true); S.quad([0.06, Y + 1.28, 0], [0.06, Y, -1.8], [-0.3, Y, -1.8], [-0.3, Y + 1.28, 0], mute(r.s), CUT, true); S.tri([-0.3, Y, -1.7], [-0.3, Y, 1.7], [-0.3, Y + 1.2, 0], mute(r.w), wall); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, b = a + Math.PI / 4; S.tri([0.05, Y + 0.2, 0], [0.05, Y + 0.2 + Math.sin(b) * 0.4, Math.cos(b) * 0.4], [0.05, Y + 0.2 + Math.sin(a) * 0.4, Math.cos(a) * 0.4], mute(r.s), CUT); } f.p.frame(); }
  if (r.step) { const [a, b, h] = r.step, q = f.panels[0]; q.box(((a + b) / 2) * L, Y - 0.02, (b - a) * L, h, 0.3, r.w, wall, -0.3); q.box(((a + b) / 2) * L, Y + h, (b - a) * L + 0.2, 0.14, 0.5, r.top?.[1] ?? r.s, CUT, -0.4); }
  for (const y of r.belt ?? []) f.course(y * Y, y * Y + 0.16, 0.06, r.s);
  if (r.top) {
    const [kind, c, h] = r.top, e = Math.max(0.25, Math.min(1.15, h * Y, r.n.length ? (1 - Math.max(...r.n.map((v) => v[1]))) * Y - 0.12 : 9)); // under a gable the wall itself goes on
    if (kind === 'cornice') f.cornice(Y - e, e, Math.min(0.5, 0.2 + e * 0.3), c); else if (kind === 'brackets') f.cornice(Y - e, e, Math.min(0.55, 0.25 + e * 0.35), c, 0.55); else if (kind === 'corbel') { f.cornice(Y - e, e * 0.8, 0.16, c, 0.4); f.course(Y - 0.16, Y, 0.1, r.s); } else if (kind === 'coping') f.course(Y - Math.min(0.35, e), Y, 0.07, c); else if (kind === 'tile') { f.course(Y - e, Y, 0.45, c, 0, f.panels.length, 0.02); }
    else if (kind === 'pediment') { f.cornice(Y - e * 0.7, e * 0.7, 0.45, c, 0.55); if (single) { const S = f.panels[0].go(), a = Math.min(1.6, L * 0.2); S.tri([0.42, Y, a], [0.42, Y, -a], [0.42, Y + a * 0.5, 0], mute(c), CUT); S.quad([0.45, Y, a], [0.45, Y + a * 0.5, 0], [-0.3, Y + a * 0.5, 0], [-0.3, Y, a], mute(c), CUT, true); S.quad([0.45, Y + a * 0.5, 0], [0.45, Y, -a], [-0.3, Y, -a], [-0.3, Y + a * 0.5, 0], mute(c), CUT, true); f.p.frame(); } }
    else if (kind === 'step' && single) { const q = f.panels[0]; q.box(L / 2, Y, L * 0.44, 0.7, 0.3, r.w, wall, -0.3); q.box(L / 2, Y + 0.7, L * 0.46, 0.12, 0.4, c, CUT, -0.34); f.course(Y - 0.12, Y, 0.06, c); }
    else if (kind === 'battlement' && single) { const n = Math.max(3, Math.round(L / 1.6)), q = f.panels[0]; for (let i = 0; i < n; i++) if (i % 2 === 0 || n < 4) { q.box((L * (i + 0.5)) / n, Y, L / n, 0.45, 0.3, r.w, wall, -0.3); q.box((L * (i + 0.5)) / n, Y + 0.45, L / n + 0.08, 0.1, 0.36, c, CUT, -0.33); } f.course(Y - 0.12, Y, 0.06, c); }
    else if (kind === 'gable' && single) f.panels[0].gable(0, L, Y, Y + Math.min(L * 0.48, Math.max(1.4, h * Y)), r.w, wall, { trim: c, roof: 0x4a4d50, back: r.back ?? 9, over: 0.35 }); else f.course(Y - 0.2, Y, 0.07, c);
  }
  if (r.man) {
    const [c, H0, n, t] = r.man, h = Math.min(3.3, H0), back = r.back ?? 9; for (const q of f.panels) if (q.l > 1) q.mansard(0, q.l, Y, Y + h, h * 0.35, c, { back, edge: DARK }); const [q] = spot(f, 0.5); for (let i = 0; i < n; i++) q.dormer((q.l * (i + 0.5)) / n, Y + 0.35, Math.min(1.1, (q.l / n) * 0.5), h * 0.52, { x: -0.12, back: h * 0.5, wall: r.s, trim: r.s, roof: c, top: t ?? 'gable', frame, on: i % 3 === 1 });
  }
  f.done();
  for (const [a, b, y0, y1] of r.ivy ?? []) { const [q, m] = spot(f, (a + b) / 2), w = (b - a) * L; ivy(q.go(m), -w / 2, w / 2, y0 * Y, y1 * Y, Math.min(60, Math.round(w * (y1 - y0) * Y * 0.8)), 0.07, [0x4a5a34, 0x3f4d2e, 0x5a6a3c]); f.p.frame(); }
  if (r.top?.[0] === 'gable' && single && r.n.length && L > 4) { const h = Math.min(L * 0.48, Math.max(1.4, r.top[2] * Y)); if (h > 1.9) f.panels[0].win(L / 2, Y + 0.35, Math.min(1.1, h * 0.36), Math.min(1.5, h * 0.42), { ...top, arch: undefined, hood: false, ring: 0.1, head: undefined }); }
  if (r.tur) {
    const [e, R, y0, y1, c, cap] = r.tur, i = e ? r.p.length - 1 : 0, o = r.p[e ? i - 1 : 1], q = r.p[i], l = Math.hypot(q[0] - o[0], q[1] - o[1]), ax = (q[0] - o[0]) / l, az = (q[1] - o[1]) / l, s = e ? 1 : -1, nx = -az * s, nz = ax * s; // along the wall to its end, and out of the wall
    turret(k, q[0] - ax * 0.5 - nx * 0.4, q[1] - az * 0.5 - nz * 0.4, k.ground(q[0] + nx, q[1] + nz), { r: R, y0: Math.max(0, y0 * Y), y1: y1 * Y, sills: r.n.filter((v) => v[0] > y0 - 0.02 && v[1] < y1).map((v) => v[0] * Y), h: r.n.length ? (r.n[0][1] - r.n[0][0]) * Y : 1.9, body: c, trim: r.s, panel: shade(c, 0.82), frame, to: Math.atan2(nz + az, nx + ax), bowl: y0 * Y > 1.5 ? 0.7 : 0, crown: cap ?? 'flat', top: 2.6, roof: cap ? 0x565c60 : shade(c, 0.8) });
  }
  for (const [u, y0, y1, t, c, ink] of r.hang ?? []) {
    const [q, s] = spot(f, u), a = Math.max(2.4, y0 * Y), h = Math.min(6, Math.max(0.6, y1 * Y - a)), tall = h > 1.6, w = tall ? 0.8 : Math.min(1.5, h * 1.5), S = q.go(s); S.box(0.35 + w / 2, a + h / 2, 0, w, h, 0.16, mute(c), 0); S.box(0.2, a + h - 0.2, 0, 0.4, 0.06, 0.06, DARK); S.box(0.2, a + 0.2, 0, 0.4, 0.06, 0.06, DARK);
    const hex = '#' + mute(c).toString(16).padStart(6, '0'), paint = (g: CanvasRenderingContext2D, A: number, C: number) => { box(g, 0, 0, A, C, hex); if (tall) { const n = [...t.replace(/ /g, '')].slice(0, 12), v = (C * 0.94) / n.length; n.forEach((e, i) => write(g, e, A / 2, C * 0.03 + v * (i + 0.5), A * 0.8, Math.min(v * 0.92, A * 0.95), ink, { font: SANS, weight: 700, lit: true })); } else write(g, t, A / 2, C * 0.52, A * 0.9, C * 0.6, ink, { font: SANS, weight: 700, lit: true }); };
    for (const e of [1, -1]) f.p.board(w - 0.06, h - 0.06, paint, 0.35 + w / 2, a + h / 2, e * 0.09, { on: true, a: (-e * Math.PI) / 2, px: 60, key: `fb:${t}:${h.toFixed(1)}:${hex}` }); f.p.frame();
  }
};

const FRONTS = [...READ, ...MORE];
/** All of them. Neighbours share a group, and what stands within some 130 m of each other shares its signs. */
export function fronts(g: Game) {
  const quarters = new Map<string, Map<string, typeof FRONTS>>();
  for (const f of FRONTS) { const [x, z, r] = f, a = r.p[0], b = r.p[r.p.length - 1], q = `${Math.floor(x / 140)}.${Math.floor(z / 140)}`, c = `${Math.floor(x / 60)}.${Math.floor(z / 36)}`; if (r.ring) g.world.cut(x, z); clearWall(g, ...a, ...b, r.door?.some((d) => d[2] > 0.3) ? 3 : 1.8, { trees: false, fences: !!r.gar }); const Q = quarters.get(q) ?? quarters.set(q, new Map()).get(q)!, l = Q.get(c); if (l) l.push(f); else Q.set(c, [f]); }
  const mid = (l: typeof FRONTS, i: 0 | 1) => l.reduce((s, f) => s + f[i], 0) / l.length;
  for (const [q, cells] of quarters) { const all = [...cells.values()]; quarter(g, `df-${q}-`, mid(all.flat(), 0), mid(all.flat(), 1), all.map((l) => [`df-${Math.round(l[0][0])}.${Math.round(l[0][1])}`, mid(l, 0), mid(l, 1), 220, ...l.map((f) => draw(f[2]))])); }
}
