import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import type { Shape } from '../../world/build/shape';
import { cornice, win, type Win } from '../exteriors/facade';
import { box, glow, group, type Kit, type Place } from '../exteriors/kit';
import { roofed, type XZ } from '../exteriors/roofs';
import { repave } from '../ground';
import { words } from '../exteriors/townhouses';
import { ironFence } from './parts';

/** Parts for the ordinary fronts of Old Town: a wall with rows of windows under caps of stone, metal bays, a cornice. Local +x points out of the wall, z runs to the reader's left. */
export type Wall = [ax: number, az: number, bx: number, bz: number];
export const CREAM = 0xd6cbb0, BLACK = 0x1f2123, IRON = 0x24272a;
const B = M.BRICK, CUT = M.CONCRETE;

/** Windows of one storey: sill at `y`, `h` high, `w` wide, their middles at `z`. `cap` is what is over them: `ears` a slab that comes down at both sides, `slab`, `arch` (the window is round then), `none`. */
export interface Row extends Win { y: number; h: number; w: number; z: number[]; cap?: 'ears' | 'slab' | 'arch' | 'none' }
export interface Front { h: number; wall: number; code?: number; rows?: Row[]; trim?: number; frame?: number; /** How far the drawn wall reaches back, to close recesses of the outline. */ deep?: number; /** It begins at this height, over a shop. */ from?: number; z?: [number, number]; bands?: [y: number, h: number, color?: number][] }

/** A front over the mapped wall `w`: +x at its face, the frame of the place is left there. Returns the place and half its width. */
export function front(k: Kit, w: Wall, o: Front, y?: number) {
  const p = k.wall(...w, y), L = Math.hypot(w[2] - w[0], w[3] - w[1]) / 2; p.frame(0.06); face(p, L, o); return { p, S: p.draw, L };
}
export function face(p: Place, L: number, o: Front) {
  const S = p.draw, { h, wall, code = B, rows = [], trim = CREAM, frame = BLACK, deep = 0.3, from = -0.5, bands = [] } = o, [a, b] = o.z ?? [-L, L];
  S.box(-deep / 2, (h + from) / 2, (a + b) / 2, deep, h - from, b - a, wall, code, 'kb');
  for (const [y, t, c = trim] of bands) S.box(0.04, y + t / 2, (a + b) / 2, 0.08, t, b - a, c, CUT, 'k');
  rows.forEach((r, j) => r.z.forEach((z, i) => { const { y, h: t, w: v, cap = 'slab', z: _, ...q } = r; win(S, 0, y, z, v, t, { cols: 1, rows: 2, trim, frame, lit: (i * 3 + j * 5 + 1) % 4 < 2, arch: cap === 'arch', ...q }); hood(S, y + t, z, v, cap, r.trim ?? trim); }));
}
/** What is over a window whose glass ends at y. */
export function hood(S: Shape, y: number, z: number, w: number, cap: Row['cap'], color = CREAM) {
  if (cap === 'none') return;
  if (cap !== 'arch') { S.box(0.07, y + 0.13, z, 0.14, 0.26, w + 0.34, color, CUT, 'k'); if (cap === 'ears') for (const s of [1, -1]) S.box(0.06, y - 0.12, z + s * (w / 2 + 0.09), 0.12, 0.26, 0.17, color, CUT, 'kt'); return; }
  const r = w / 2, N = 7, c = y - r, P = (i: number, e: number, x: number) => { const a = (Math.PI * i) / N; return [x, c + Math.sin(a) * e, z + Math.cos(a) * e]; };
  for (let i = 0; i < N; i++) { S.quad(P(i, r, 0.14), P(i, r + 0.24, 0.14), P(i + 1, r + 0.24, 0.14), P(i + 1, r, 0.14), color, CUT, true); S.quad(P(i, r + 0.24, 0.14), P(i, r + 0.24, 0), P(i + 1, r + 0.24, 0), P(i + 1, r + 0.24, 0.14), color, CUT); }
  for (const s of [1, -1]) S.box(0.08, c - 0.1, z + s * (r + 0.13), 0.16, 0.24, 0.28, color, CUT, 'k'); S.box(0.1, y + 0.2, z, 0.2, 0.34, 0.2, color, CUT, 'k');
}
/** Cornice with brackets, its foot at y; a small gable over its middle if `gable` gives its width. */
export function crown(S: Shape, y: number, L: number, color: number, o: { h?: number; d?: number; step?: number; gable?: number; z?: number } = {}) {
  const { h = 0.95, d = 0.5, step = 0.7, gable = 0, z = 0 } = o, top = cornice(S, 0, y, z, L * 2, d, h, color, { step, ends: 0.06 });
  if (gable) { const g = gable / 2, t = gable * 0.3; S.tri([d * 0.8, top, z + g], [d * 0.8, top, z - g], [d * 0.8, top + t, z], color); for (const s of [1, -1]) S.beam([d * 0.86, top, z + s * (g + 0.1)], [d * 0.86, top + t + 0.05, z], 0.14, color); S.quad([d * 0.8, top + t, z], [d * 0.8, top, z - g], [-0.3, top, z - g], [-0.3, top + t, z], color); S.quad([d * 0.8, top, z + g], [d * 0.8, top + t, z], [-0.3, top + t, z], [-0.3, top, z + g], color); }
  return top;
}
/** A bay of pressed metal from y0 to y1, `d` out and `w` wide, with a window on each of its three sides for every storey. */
export function bay(p: Place, z: number, w: number, d: number, y0: number, y1: number, n: number, color: number, o: { square?: boolean; code?: number; frame?: number; light?: number; wh?: number; cap?: number; trim?: number } = {}) {
  const { square = false, code = 0, frame = BLACK, light = color, wh = 1.7, cap = 0.5, trim = color } = o, e = square ? 0.02 : Math.min(d * 0.85, w * 0.3), R: [number, number][] = [[0, z + w / 2], [d, z + w / 2 - e], [d, z - w / 2 + e], [0, z - w / 2]], S = p.draw, s = (y1 - y0) / n;
  p.frame(); p.block(R, y0, y1);
  for (let i = 0; i < 3; i++) {
    const a = R[i], b = R[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])));
    S.quad([0, y0, l / 2], [0, y0, -l / 2], [0, y1, -l / 2], [0, y1, l / 2], color, code); S.quad([0.12, y1, l / 2 + 0.05], [0.12, y1, -l / 2 - 0.05], [-0.3, y1 + cap, -l / 4], [-0.3, y1 + cap, l / 4], trim); S.box(0.06, y1 - 0.1, 0, 0.12, 0.2, l + 0.08, trim, 0, 'k');
    S.quad([-0.4, y0 - 0.55, l / 5], [-0.4, y0 - 0.55, -l / 5], [0, y0, -l / 2], [0, y0, l / 2], code ? color : trim, code);
    const m = i === 1 ? Math.max(1, Math.round(l / 1.3)) : 1; for (let f = 0; f < n; f++) { const y = y0 + s * f + (s - wh) * 0.6; if (l > 0.45) for (let j = 0; j < m; j++) win(S, 0.01, y, -l / 2 + (l * (j + 0.5)) / m, Math.min(1.05, (l / m) * 0.68), wh, { cols: 1, rows: 2, frame, trim, sill: false, lit: (f * 2 + i + j) % 3 === 0 }); S.box(0.03, y - 0.12, 0, 0.08, 0.12, l + 0.03, light, 0, 'k'); if (f) S.box(0.04, y0 + s * f + 0.05, 0, 0.1, 0.12, l + 0.04, light, 0, 'k'); }
  }
  p.frame(0.06);
}
/** Ivy on a front: leaves in flat cushions, from the ground or a corner, over what the picture gives as [z, y, width, height]. */
export function ivy(S: Shape, L: [z: number, y: number, w: number, h: number][], green = 0x55703c) { for (const [z, y, w, h] of L) { const n = Math.max(1, Math.round(w / 0.8)), m = Math.max(1, Math.round(h / 0.8)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const r = 0.47 + ((i * 7 + j * 5) % 4) * 0.06; S.disc(0.05 + ((i * 3 + j) % 5) * 0.012, y - h / 2 + (h * (j + 0.5)) / m, z - w / 2 + (w * (i + 0.5)) / n + ((j % 2) - 0.5) * 0.3, r * 1.25, 7, (i + j) % 3 ? green : 0x647f45, M.IVY); } } }
/** A cloth over a shop from z0 to z1, foot at `y`, `d` deep. */
export function cloth(p: Place, z0: number, z1: number, y: number, d: number, color: number, o: { rise?: number; skirt?: number; code?: number } = {}) { const { rise = d * 0.75, skirt = 0.25, code = M.FABRIC } = o, T = p.thin; T.quad([0.02, y + rise, z1], [d, y, z1], [d, y, z0], [0.02, y + rise, z0], color, code); if (skirt) T.quad([d, y - skirt, z1], [d, y - skirt, z0], [d, y, z0], [d, y, z1], color, code); for (const e of [z0, z1]) T.quad([0.02, y + rise, e], [0.02, y - skirt, e], [d, y - skirt, e], [d, y, e], color, code); }
/** Steps to a door at `y` over the sidewalk: a landing `land` deep, then down along +x; iron rails at both sides. Stands in the frame of the place, not in the drawing frame. */
export function stoop(p: Place, z: number, y: number, w: number, color: number, o: { land?: number; run?: number; rail?: number | null } = {}) {
  const { land = 0.9, run = y * 1.55, rail = IRON } = o, S = p.draw, f = p.under(land + run, z); p.frame();
  p.floor(0, z - w / 2, land, z + w / 2, y, color, CUT, y - f + 0.4); p.stairs(land + run, f, z, land, y, z, w, color, CUT);
  for (const s of [1, -1]) { const v = z + s * (w / 2 - 0.05); S.quad([land, f - 0.3, v + s * 0.05], [land + run, f - 0.3, v + s * 0.05], [land + run, f, v + s * 0.05], [land, y, v + s * 0.05], color, CUT, true); if (rail !== null) { S.beam([land + run, f + 0.95, v], [land, y + 0.95, v], 0.06, rail); S.beam([land, y + 0.95, v], [0, y + 0.95, v], 0.06, rail); const n = 5; for (let i = 0; i <= n; i++) { const e = i / n; S.box(land + run * (1 - e), f + (y - f) * e + 0.46, v, 0.04, 0.95, 0.04, rail, 0, 'tb'); } p.fence(land + run, v, 0, v, f - 0.3, y + 0.95); } }
  p.frame(0.06);
}
/** A panelled door with a light over it, its sill at y. */
export function door(S: Shape, y: number, z: number, color: number, o: { w?: number; h?: number; trim?: number; glass?: boolean } = {}) { const { w = 0.95, h = 2.1, trim = CREAM, glass = true } = o; S.box(0.05, y + h / 2 + 0.25, z, 0.1, h + 0.5, w + 0.36, trim, CUT, 'kb'); S.box(0.08, y + h / 2, z, 0.08, h, w, color, M.BOARDS, 'kb'); if (glass) S.box(0.11, y + h * 0.66, z, 0.05, h * 0.42, w * 0.55, 0x4a5358, M.WINDOW, 'k'); S.box(0.11, y + h + 0.17, z, 0.03, 0.26, w, 0x4a5358, M.WINDOW, 'k'); S.box(0.14, y + 1, z - w * 0.38, 0.05, 0.12, 0.05, 0xb9964e, M.GLOSS, 'k'); }

type Inside = 'goods' | 'table' | 'bar' | 'bare';
const hue = (n: number) => ['#8f523c', '#a8987a', '#40646c', '#6c7a4a', '#9a7834', '#653e4a', '#b5b0a4'][((n % 7) + 7) % 7];
/** What one sees through a shop window by day: a warm dim room, lamps, and shelves, tables or a bar. Glows at night. */
function inside(c: CanvasRenderingContext2D, W: number, H: number, kind: Inside, seed: number) {
  glow(c, 0, 0, W, H, kind === 'bare' ? '#3a4043' : '#3d342a'); { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,214,150,.26)'); g.addColorStop(0.6, 'rgba(255,214,150,.05)'); c.fillStyle = g; c.fillRect(0, 0, W, H); } box(c, 0, H * 0.86, W, H * 0.14, '#2a231c'); const n = Math.max(2, Math.round((W / H) * 1.6));
  if (kind !== 'bare') for (let i = 0; i < n; i++) { const x = (W * (i + 0.5)) / n; box(c, x - H * 0.004, 0, H * 0.008, H * 0.16, '#1c1916'); c.fillStyle = '#ffe2a6'; c.beginPath(); c.arc(x, H * 0.19, H * 0.035, 0, 7); c.fill(); }
  if (kind === 'goods') for (let r = 0; r < 3; r++) { const y = H * (0.48 + r * 0.17); box(c, W * 0.02, y, W * 0.96, H * 0.018, '#2a211a'); const m = Math.round((W / H) * 9); for (let i = 0; i < m; i++) { const k = (i * 5 + r * 3 + seed) % 9; if (k === 4) continue; const h = H * (0.05 + (k % 5) * 0.016); box(c, W * 0.03 + (W * 0.94 * i) / m, y - h, ((W * 0.94) / m) * 0.72, h, hue(i * 3 + r + seed)); } }
  if (kind === 'table') for (let i = 0; i < n; i++) { const x = (W * (i + 0.5)) / n, d = H * 0.09; box(c, x - d * 1.3, H * 0.66, d * 2.6, H * 0.025, '#c9a878'); box(c, x - H * 0.01, H * 0.68, H * 0.02, H * 0.2, '#241d17'); for (const s of [1, -1]) { box(c, x + s * d * 1.7 - H * 0.012, H * 0.5, H * 0.024, H * 0.38, '#2b211a'); box(c, x + s * d * 1.7 - (s > 0 ? d * 0.6 : 0), H * 0.72, d * 0.6, H * 0.02, '#2b211a'); } box(c, x - H * 0.012, H * 0.6, H * 0.024, H * 0.06, i % 2 ? '#e8e2d2' : '#7fa06a'); }
  if (kind === 'bar') { for (let r = 0; r < 2; r++) { const y = H * (0.36 + r * 0.14); box(c, W * 0.05, y, W * 0.9, H * 0.014, '#c9a24a'); const m = Math.round((W / H) * 14); for (let i = 0; i < m; i++) if ((i * 3 + r + seed) % 5) box(c, W * 0.06 + (W * 0.88 * i) / m, y - H * 0.085, H * 0.024, H * 0.085, ['#5d8a5a', '#a8662f', '#d9d4c6', '#7a2f2a'][(i + seed) % 4]); } box(c, 0, H * 0.64, W, H * 0.04, '#8a5a34'); box(c, 0, H * 0.68, W, H * 0.2, '#4a3122'); for (let i = 0; i < n * 1.5; i++) { const x = (W * (i + 0.6)) / (n * 1.5); box(c, x - H * 0.04, H * 0.72, H * 0.08, H * 0.02, '#1f1a16'); box(c, x - H * 0.006, H * 0.74, H * 0.012, H * 0.16, '#1f1a16'); } }
  c.globalAlpha = 0.09; c.fillStyle = '#dfe9f0'; for (let i = -1; i < n; i++) { const x = (W * (i + 0.4 + (seed % 3) * 0.2)) / n; c.beginPath(); c.moveTo(x, H); c.lineTo(x + H * 0.7, 0); c.lineTo(x + H * 0.95, 0); c.lineTo(x + H * 0.25, H); c.fill(); } c.globalAlpha = 1;
}
/** A pane one can look through, `w` by `h` with its middle at (y, z), bars every `step` metres. */
export function pane(p: Place, y: number, z: number, w: number, h: number, frame: number, o: { x?: number; kind?: Inside; seed?: number; step?: number; rows?: number } = {}) {
  const { x = 0.03, kind = 'goods', seed = 1, step = 1.35, rows = 1 } = o, S = p.draw, n = Math.max(1, Math.round(w / step)); p.board(w, h, (c, W, H) => inside(c, W, H, kind, seed), x, y, z, { on: true, px: Math.min(56, 420 / w), key: `in${kind}${seed}` });
  for (let i = 0; i <= n; i++) S.box(x + 0.04, y, z - w / 2 + (w * i) / n, 0.08, h, i % n ? 0.05 : 0.1, frame, 0, 'ktb'); for (let i = 0; i <= rows; i++) S.box(x + 0.045, y - h / 2 + (h * i) / rows, z, 0.08, i % rows ? 0.05 : 0.1, w + 0.08, frame, 0, 'k');
}
/** A shop front between z0 and z1 up to `top`: panels, two windows, a door with its own light, a board with or without a name. */
export interface Store { z: [number, number]; top?: number; frame?: number; panel?: number; door?: number; doorColor?: number; name?: string; fg?: string; bg?: string; font?: string; kind?: Inside; seed?: number; low?: number; board?: number }
export function store(p: Place, o: Store) {
  const { z: [a, b], top = 4.0, frame = BLACK, panel = frame, name, fg = '#f1ead8', bg = '#1f2123', kind = 'goods', seed = 1, low = 0.55, board = 0.75 } = o, S = p.draw, w = b - a, m = (a + b) / 2, d = o.door ?? a + 0.9, H = top - board - 0.1;
  S.box(0.0, (top - 0.5) / 2, m, 0.04, top + 0.5, w, panel, 0, 'kb'); for (const e of [a + 0.11, b - 0.11]) S.box(0.09, (top - board) / 2, e, 0.18, top - board, 0.22, panel, 0, 'kb');
  for (const [u, v] of [[a + 0.22, d - 0.6], [d + 0.6, b - 0.22]]) if (v - u > 0.5) { pane(p, (low + H) / 2, (u + v) / 2, v - u, H - low, frame, { kind, seed: seed + (u > d ? 1 : 0) }); S.box(0.06, low / 2, (u + v) / 2, 0.12, low, v - u, panel, 0, 'kb'); }
  S.box(0.05, 1.12, d, 0.08, 2.24, 1.0, o.doorColor ?? frame, 0, 'kb'); S.box(0.1, 1.3, d, 0.03, 1.5, 0.66, 0x55503f, M.WINDOW, 'k'); S.box(0.1, (2.3 + H) / 2, d, 0.03, H - 2.4, 0.9, 0x55503f, M.WINDOW, 'k'); S.box(0.13, 1.1, d - 0.4, 0.05, 0.4, 0.04, 0xb9964e, M.GLOSS, 'k');
  S.box(0.12, top - board / 2, m, 0.24, board, w, parseInt(bg.slice(1), 16), 0, 'k'); S.box(0.16, top + 0.03, m, 0.34, 0.1, w + 0.04, frame, 0, 'k'); if (name) words(p, name, 0.25, top - board / 2, m, Math.min(w - 0.4, name.length * 0.44 + 0.6), board * 0.74, fg, bg, { font: o.font });
}
/** A house with its gable to the street: boards, corner boards, a roof of its own from the eaves to the ridge, `deep` metres back. The page of the house says `flat` and `high` = eaves. */
export interface Cottage extends Omit<Front, 'h'> { eaves: number; peak: number; deep: number; roof?: number; over?: number; /** Colour of eaves, rakes and corner boards. */ edge?: number; /** Brackets or a pattern under the rakes. */ fancy?: number; attic?: Row; corners?: boolean; base?: [number, number, number?] }
export function cottage(k: Kit, w: Wall, o: Cottage, y?: number) {
  const { eaves, peak, deep, roof = 0x54524f, over = 0.35, edge = 0xe9e6dc, fancy = 0, attic, corners = true, code = M.BOARDS, base } = o, q = front(k, w, { ...o, h: eaves, code }, y), { p, S, L } = q, t = peak - eaves;
  p.frame(); roofed(p, [0.06, 0], [-deep, 0], L, eaves, peak, roof, M.SHINGLE, { over, wall: o.wall, wallCode: code }); p.frame(0.06);
  const x = over * 0.8, e = eaves - (over * t) / L; for (const s of [1, -1]) { S.beam([x, e - 0.02, s * (L + over)], [x, peak + 0.02, 0], 0.2, edge); for (let i = 0; i < fancy; i++) { const u = (i + 0.6) / (fancy + 0.4); S.box(x * 0.55, eaves + t * u - 0.32, s * L * (1 - u), x, 0.34, 0.12, edge, 0, 'k'); } if (corners) S.box(0.03, eaves / 2 - 0.1, s * (L - 0.07), 0.08, eaves + 0.2, 0.16, edge, 0, 'kb'); }
  if (base) S.box(0.04, base[0] / 2 - 0.25, 0, 0.1, base[0] + 0.5, L * 2 + 0.06, base[1], base[2] ?? CUT, 'kb'); if (attic) face(p, 0.01, { h: 0.01, from: 0, wall: o.wall, trim: o.trim, frame: o.frame, rows: [attic] }); return q;
}
/** Steps along the wall: from the sidewalk at z = a up to a landing between b and c at height y, `x` metres out, `w` wide. */
export function flight(p: Place, a: number, b: number, c: number, y: number, w: number, color: number, o: { x?: number; rail?: number; code?: number } = {}) {
  const { x = 0.1, rail = IRON, code = CUT } = o, S = p.draw, m = x + w / 2, f = p.under(m, a), n = 6; p.frame(); p.floor(0, Math.min(b, c), x + w, Math.max(b, c), y, color, code, 0.18); p.stairs(m, f, a, m, y, b, w, color, code);
  for (const e of [0.1, 0.9]) S.box(x + w - 0.06, y / 2 - 0.1, b + (c - b) * e, 0.12, y + 0.1, 0.12, color, 0, 'tb'); S.beam([x + w, f + 0.95, a], [x + w, y + 0.95, b], 0.07, rail); S.beam([x + w, y + 0.95, b], [x + w, y + 0.95, c], 0.07, rail); S.beam([x + w, y + 0.95, c], [0, y + 0.95, c], 0.07, rail);
  for (let i = 0; i <= n; i++) { const e = i / n; S.box(x + w, f + (y - f) * e + 0.46, a + (b - a) * e, 0.045, 0.95, 0.045, rail, 0, 'tb'); S.box(x + w, y + 0.46, b + (c - b) * e, 0.045, 0.95, 0.045, rail, 0, 'tb'); } S.quad([x + w, f - 0.2, a], [x + w, f - 0.2, a], [x + w, y - 0.1, b], [x + w, f - 0.2, b], color, code, true);
  p.fence(x + w, a, x + w, b, f - 0.3, y + 0.95); p.fence(x + w, b, x + w, c, y - 0.3, y + 0.95); p.fence(x + w, c, 0, c, y - 0.3, y + 0.95); p.frame(0.06);
}
/** Shutters beside windows. */
export function shutters(S: Shape, y: number, h: number, w: number, z: number[], color: number) { for (const c of z) for (const s of [1, -1]) S.box(0.05, y + h / 2, c + s * (w / 2 + 0.3), 0.07, h + 0.06, 0.4, color, M.BOARDS, 'k'); }
/** White pickets along points in the frame of the place, waist high; a gap between two lines is the gate. */
export function pickets(p: Place, line: [number, number][], color = 0xefece4, h = 0.95, step = 0.17) { const S = p.draw; p.frame(); for (let i = 0; i + 1 < line.length; i++) { const [ax, az] = line[i], [bx, bz] = line[i + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / step)), y0 = p.under(ax, az), y1 = p.under(bx, bz); for (const r of [0.28, 0.72]) S.beam([ax, y0 + h * r, az], [bx, y1 + h * r, bz], 0.05, color); for (let j = 0; j <= n; j++) { const e = j / n, x = ax + (bx - ax) * e, z = az + (bz - az) * e, y = y0 + (y1 - y0) * e, u = ((bx - ax) / l) * 0.045, v = ((bz - az) / l) * 0.045; S.quad([x - u, y + 0.05, z - v], [x + u, y + 0.05, z + v], [x + u * 0.4, y + h, z + v * 0.4], [x - u * 0.4, y + h, z - v * 0.4], color, 0, true); } p.fence(ax, az, bx, bz, Math.min(y0, y1), Math.max(y0, y1) + h); } p.frame(0.06); }
/** Shrubs in a front garden, in the frame of the place: [x, z, radius, height, colour]. */
export function garden(p: Place, L: [x: number, z: number, r: number, h: number, c?: number][]) { p.frame(); for (const [x, z, r, h, c = 0x4f6e38] of L) p.draw.ball(x, p.under(x, z) - 0.05, z, r, h, r, 7, c, M.FOLIAGE, -0.1); p.frame(0.06); }
/** A porch along the front between z0 and z1: floor at y, posts, a sloping roof whose edge is at `top`. */
export function veranda(p: Place, z0: number, z1: number, d: number, y: number, top: number, color: number, o: { roof?: number; posts?: number; step?: number; floor?: number } = {}) { const { roof = 0x5a5652, posts = 4, step = (z0 + z1) / 2, floor = 0xb9b2a4 } = o, S = p.draw, f = p.under(d + 0.6, step); p.frame(); p.floor(0, z0, d, z1, y, floor, M.PLANKS, 0.2); S.box(d - 0.05, y / 2 - 0.15, (z0 + z1) / 2, 0.08, y + 0.1, z1 - z0, color, M.BOARDS, 'b'); S.quad([d + 0.25, top, z1 + 0.15], [d + 0.25, top, z0 - 0.15], [0.05, top + d * 0.32, z0 - 0.15], [0.05, top + d * 0.32, z1 + 0.15], roof, M.SHINGLE, true); S.box(d + 0.02, top - 0.12, (z0 + z1) / 2, 0.2, 0.26, z1 - z0 + 0.2, color); for (let i = 0; i < posts; i++) { const z = z0 + 0.15 + ((z1 - z0 - 0.3) * i) / (posts - 1); S.box(d - 0.12, (y + top) / 2, z, 0.18, top - y, 0.18, color, 0, 'tb'); S.box(d - 0.12, y + 0.5, z, 0.26, 1, 0.26, color, 0, 'tb'); p.post(d - 0.12, z, 0.14, y, top); } if (y > 0.25) p.stairs(d + y * 1.5, f, step, d, y, step, 1.5, floor, CUT); p.frame(0.06); }
/** Iron fence before a front, `d` metres out from it and back to its corners, with an open gate at z. */
export function yard(k: Kit, p: Place, L: number, d: number, gate: number | number[], gap = 1.2, color = IRON) { const at = [gate].flat(); p.frame(); const W = (x: number, z: number): [number, number] => { const [X, , Z] = p.world(x, 0, z); return [X, Z]; }; ironFence(k, [W(d, L), W(d, -L)], { h: 1.15, gates: gap ? at.map((z) => W(d, z)) : false, gap, leaves: false, color }); p.frame(); if (d > 1.2 && gap) for (const gate of at) for (let i = 0, n = Math.ceil((d - 0.3) / 1.2); i < n; i++) { const x = 0.3 + ((d + 0.2 - 0.3) * (i + 0.5)) / n; p.draw.box(x, p.under(x, gate) - 0.03, gate, (d - 0.1) / n + 0.02, 0.14, Math.min(gap, 1.5) - 0.1, 0x9a5a46, M.BRICK, 'b'); } p.frame(0.06); }
/** The sidewalks of the Triangle are red brick: along the middle line of a walk, for the eye only. */
export function bricked(g: Game, line: XZ[], half = 1.9) { for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = (-(b[1] - a[1]) / l) * half, v = ((b[0] - a[0]) / l) * half; repave(g, [[a[0] + u, a[1] + v], [b[0] + u, b[1] + v], [b[0] - u, b[1] - v], [a[0] - u, a[1] - v]], { [C.SIDEWALK]: C.REDBRICK }, true); } }
/** A mansard over a front: from y0 at x0 back to y1 at x1, closed at the sides and behind, with a flat top `deep` metres long. */
export function mansard(S: Shape, L: number, x0: number, y0: number, x1: number, y1: number, deep: number, color: number, side = 0x9a7d64, code: number = M.SHINGLE) {
  S.quad([x0, y0, L], [x0, y0, -L], [x1, y1, -L], [x1, y1, L], color, code); const e = x1 - deep; for (const s of [1, -1]) S.quad([x0, y0, s * L], [e, y0, s * L], [e, y1, s * L], [x1, y1, s * L], side, B, true); S.quad([e, y0, L], [e, y1, L], [e, y1, -L], [e, y0, -L], side, B, true); S.quad([x1, y1, L], [x1, y1, -L], [e, y1, -L], [e, y1, L], 0x8f897d, CUT, true);
}
const HOUSES: { x: number; z: number; f: ((k: Kit) => void)[] }[] = [];
/** Houses that stand together around a point. They are kept until `settled` has put all of them into blocks. */
export function houses(x: number, z: number, ...f: ((k: Kit) => void)[]) { HOUSES.push({ x, z, f }); }
/** Every house of the streets, in one group for each square of 110 metres: each group is drawn at once, and none takes more than a few milliseconds to build. */
export function settled(g: Game) {
  const cells = new Map<string, typeof HOUSES>(); for (const h of HOUSES.splice(0)) { const key = `${Math.floor(h.x / 110)}.${Math.floor(h.z / 110)}`; cells.set(key, [...(cells.get(key) ?? []), h]); }
  for (const [key, L] of cells) group(g, `ot-${key}`, L.reduce((s, h) => s + h.x, 0) / L.length, L.reduce((s, h) => s + h.z, 0) / L.length, 235, (k) => { k.cast = 80; for (const h of L) for (const f of h.f) f(k); });
}
