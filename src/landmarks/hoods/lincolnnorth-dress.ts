import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { cornice } from '../exteriors/facade';
import { clearWall, group, SANS, SERIF, write, box, type Kit } from '../exteriors/kit';
import { balcony, entry, win } from './lincolnnorth-flats';

/** What street photos show on the fronts of the main streets and a page of the book cannot say: where the bays are and how they end, turrets on corners, edges of the roof, awnings, boards. One entry a front, one line a part.
 *  Along the front everything is given from 0 at its left end, seen from the street, to 1 at its right; widths and heights are metres. Storeys count from 1 for the ground floor. The walls and their windows are in world/book. */
const CUT = M.CONCRETE, B = M.BRICK, IRON = 0x26292b, PANE = 0x35434f;
type Span = [from: number, to: number];
export type Part = { /** Metres that the wall stands out there, or back, from the straight line between the ends of the front. */ x?: number } & (
  /** A bay over these storeys: slanted, square or round. `top` is what stands on it: a cone, a pyramid, a small gable, or nothing but its cornice. */
  | { bay: number; w: number; d?: number; f: Span; as?: 'slant' | 'square' | 'round'; c: number; m?: 'metal' | 'brick' | 'stone' | 'boards' | 'shingle'; trim?: number; frame?: number; n?: number; top?: 'cone' | 'hip' | 'gable' | 'flat'; up?: number; roof?: number }
  /** A round tower on the left (0) or right (1) corner of the front, three quarters of it outside of the walls. */
  | { tower: 0 | 1; r: number; f: Span; c: number; m?: 'metal' | 'brick' | 'stone' | 'boards' | 'shingle'; trim?: number; frame?: number; top?: 'cone' | 'flat' | 'dome'; up?: number; roof?: number }
  /** What rises over the edge of the roof: a gable, steps, a round piece, a plain raised piece, battlements over the whole width. */
  | { crest: number; w: number; h: number; as: 'gable' | 'steps' | 'round' | 'flat' | 'teeth'; c: number; m?: 'brick' | 'stone' | 'boards' | 'shingle'; trim?: number }
  /** A cornice, `d` deep and `h` high, its brackets `step` metres apart, `up` over the edge of the roof. */
  | { cornice: number; h?: number; step?: number; up?: number; at?: Span; roof?: undefined }
  /** A steep roof before the edge, with so many dormers. */
  | { mansard: number; h: number; dormers?: number; trim?: number; at?: Span }
  /** Iron stairs before these storeys. */
  | { escape: number; w?: number; f: Span; c?: number }
  /** Cloth over the shops, sloping or as half a barrel. */
  | { awning: number; w: number; c: number; y?: number; as?: 'slope' | 'round'; d?: number }
  /** Balconies on these storeys. */
  | { balcony: number; w: number; d?: number; f: Span; rail?: 'bars' | 'glass' | 'sheet'; slab?: number }
  /** A flat field of another material, between two heights: a painted ground floor, a band of boards, a panel of tile. */
  | { field: number; w: number; y: Span; c: number; m?: 'metal' | 'brick' | 'stone' | 'boards' | 'shingle' | 'plain'; d?: number }
  /** Windows beside each other where the page has others: the middle, the width of all, sill, height. */
  | { window: number; w: number; y: number; h: number; n?: number; rows?: number; trim?: number; frame?: number; round?: boolean }
  /** Piers from one height to the other. */
  | { piers: number[]; w: number; y: Span; c: number; m?: 'brick' | 'stone'; d?: number }
  /** The way in to the flats: a frame of stone, cloth or a roof of steel over it. */
  | { door: number; over?: 'steel' | 'cloth' | 'stone'; tint?: number }
  /** A board with a name that a licence or the photo gives, in plain letters. `hang` puts it crosswise. */
  | { sign: string; at: number; w: number; y: number; h: number; bg: string; fg: string; serif?: boolean; hang?: boolean; /** Metres out from the wall, where something stands before it. */ out?: number });
export interface Dress { /** The wall: its left end and its right end, seen from the street. */ q: [ax: number, az: number, bx: number, bz: number]; /** Edge of the roof, height of the floor of the second storey, height of a storey. */ H: number; y: number; u: number; it: Part[] }

const CODE = { metal: M.METAL, brick: B, stone: CUT, boards: M.BOARDS, shingle: M.SHINGLE, plain: 0 } as const, code = (m?: keyof typeof CODE) => CODE[m ?? 'metal'] ?? 0;
const dark = (c: number, t: number) => (Math.min(255, ((c >> 16) & 255) * t) << 16) | (Math.min(255, ((c >> 8) & 255) * t) << 8) | Math.min(255, (c & 255) * t);

export function dress(k: Kit, o: Dress) {
  const p = k.wall(...o.q), l = Math.hypot(o.q[2] - o.q[0], o.q[3] - o.q[1]), at = (t: number) => l / 2 - t * l, D = p.draw; let X = 0; const back = () => p.frame(X, 0, 0, 0), foot = (f: number) => (f <= 1 ? (o.y >= 4 ? 0.1 : Math.max(0.1, o.y - o.u)) : o.y + o.u * (f - 2)), H = o.H;
  /** Faces of a bay, each with its own frame: a wall of `w` with windows on every storey. */
  const face = (x: number, z: number, a: number, w: number, y0: number, y1: number, f: Span, c: number, m: number, n: number, trim: number, frame: number) => {
    p.frame(X + x, 0, z, a); D.quad([0, y0, w / 2], [0, y0, -w / 2], [0, y1, -w / 2], [0, y1, w / 2], c, m);
    for (let i = f[0]; i <= f[1]; i++) { const y = foot(i), h = Math.min(o.u, y1 - y) - 1.25, g = Math.max(1, n), s = (w - 0.3) / g; if (h < 0.7 || w < 0.65) continue; for (let j = 0; j < g; j++) win(D, 0.01, y + 0.75, -w / 2 + 0.15 + s * (j + 0.5), Math.max(0.42, s - 0.28), h, { cols: 1, rows: 2, trim, f: frame, g: PANE }); D.box(0.05, y + 0.12, 0, 0.12, 0.2, w + 0.06, trim, 0, 'k'); }
    back();
  };
  for (const t of o.it) {
    X = t.x ?? 0; back();
    if ('bay' in t) {
      const { w, d = 0.85, f, c, as = 'slant', trim = dark(c, 1.25), frame = IRON, top = 'flat', roof = 0x4a4d50 } = t, z = at(t.bay), m = code(t.m), y0 = (f[0] > 1 ? foot(f[0]) - 0.25 : -0.4), y1 = Math.min(foot(f[1] + 1), f[1] >= 2 && foot(f[1] + 1) > H - 0.6 ? H + 0.1 : 1e3), s = as === 'slant' ? Math.min(d, w * 0.3) : 0, R: number[][] = [];
      if (as === 'round') { const N = w > 3.4 ? 7 : 5, e = (i: number) => { const a = -Math.PI / 2 + (Math.PI * i) / N; return [Math.cos(a) * d, z + (Math.sin(a) * w) / 2]; }; for (let i = 0; i <= N; i++) R.push(e(i)); for (let i = 0; i < N; i++) { const [a, b] = [R[i], R[i + 1]], q = Math.hypot(b[0] - a[0], b[1] - a[1]); face((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-(a[0] - b[0]), b[1] - a[1]) , q, y0, y1, f, c, m, 1, trim, frame); } }
      else {
        R.push([0, z - w / 2], [d, z - w / 2 + s], [d, z + w / 2 - s], [0, z + w / 2]); face(d, z, 0, w - s * 2, y0, y1, f, c, m, t.n ?? (w - s * 2 > 1.7 ? 2 : 1), trim, frame);
        const q = Math.hypot(d, s), a = Math.atan2(d, s); for (const e of [1, -1]) face(d / 2, z + e * (w / 2 - s / 2), as === 'slant' ? -e * (Math.PI / 2 - (Math.PI / 2 - a)) : -e * (Math.PI / 2), q, y0, y1, as === 'slant' ? f : [1, 0], c, m, 1, trim, frame);
      }
      const lid = (y: number, g: number, col: number, up: boolean) => { for (let i = 1; i + 1 < R.length; i++) { const v = (e: number[]) => [e[0] + (e[0] > 0.01 ? g : 0), y, z + (e[1] - z) * (1 + (g * 2) / w)]; if (up) D.tri(v(R[0]), v(R[i + 1]), v(R[i]), col, 0); else D.tri(v(R[0]), v(R[i]), v(R[i + 1]), col, 0); } };
      const ring = (y: number, h: number, g: number, col: number) => { for (let i = 0; i + 1 < R.length; i++) { const v = (e: number[], yy: number) => [e[0] + (e[0] > 0.01 ? g : 0), yy, z + (e[1] - z) * (1 + (g * 2) / w)]; D.quad(v(R[i + 1], y), v(R[i], y), v(R[i], y + h), v(R[i + 1], y + h), col, 0, true); } lid(y + h, g, col, true); lid(y, g, col, false); };
      lid(y0, 0, c, false); ring(y0 - 0.12, 0.24, 0.07, trim); ring(y1 - 0.1, 0.34, 0.2, trim);
      if (top !== 'flat') { const h = t.up ?? w * 0.9, y = y1 + 0.24, tip = top === 'gable' ? null : [d * 0.35, y + h, z], v = (e: number[]) => [e[0] + (e[0] > 0.01 ? 0.18 : -0.5), y, z + (e[1] - z) * 1.1];
        if (tip) { for (let i = 0; i + 1 < R.length; i++) D.tri(v(R[i + 1]), v(R[i]), tip, roof, M.SHINGLE); D.tri(v(R[0]), v(R[R.length - 1]), tip, roof, M.SHINGLE); D.cyl(tip[0], z, y + h - 0.1, y + h + 0.5, 0.06, 0.02, 5, roof); }
        else { const e = d + 0.06; D.tri([e, y, z + w * 0.5], [e, y, z - w * 0.5], [e, y + h, z], c, m); for (const g of [1, -1]) { D.quad([e + 0.2, y - 0.05, z + g * w * 0.58], [-1.4, y - 0.05, z + g * w * 0.58], [-1.4, y + h + 0.06, z], [e + 0.2, y + h + 0.06, z], roof, M.SHINGLE, true); D.beam([e + 0.12, y, z + g * w * 0.55], [e + 0.12, y + h, z], 0.16, trim); } } }
      if (y0 < 2.4) p.bump(X, X + d, z - w / 2, z + w / 2, y0, y1);
    } else if ('tower' in t) {
      const { r, f, c, trim = dark(c, 1.25), frame = IRON, top = 'cone', roof = 0x4a4d50 } = t, z = at(t.tower), m = code(t.m), y0 = (f[0] > 1 ? foot(f[0]) - 0.25 : -0.4), y1 = foot(f[1] + 1) > H - 0.8 ? H + 0.15 : foot(f[1] + 1), N = 12, x = -r * 0.25, zc = z + (t.tower ? 1 : -1) * r * 0.25;
      D.cyl(x, zc, y0, y1, r, r, N, c, m, true); for (let i = 0; i < N; i++) { const a = ((i + 0.5) / N) * Math.PI * 2, nx = Math.cos(a), nz = Math.sin(a); if (nx < -0.3 && nz * (t.tower ? -1 : 1) < 0.35) continue; if (i % 2) continue; p.frame(X + x + nx * r * 0.97, 0, zc + nz * r * 0.97, Math.atan2(-nz, nx)); for (let j = f[0]; j <= f[1]; j++) { const y = foot(j), h = Math.min(o.u, y1 - y) - 1.25; if (h > 0.7) win(D, 0.02, y + 0.75, 0, Math.min(1.05, r * 0.5), h, { cols: 1, rows: 2, trim, f: frame, g: PANE }); } back(); }
      for (let j = f[0]; j <= f[1] + 1; j++) { const y = j > f[1] ? y1 - 0.15 : Math.max(y0, foot(j) - 0.05), g = j > f[1] ? 0.28 : 0.08; D.cyl(x, zc, y, y + (j > f[1] ? 0.36 : 0.2), r + g, r + g, N, trim, 0); }
      const h = t.up ?? r * 2.2, y = y1 + 0.2; if (top === 'cone') { D.cyl(x, zc, y, y + h, r + 0.3, 0.05, N, roof, M.SHINGLE, false); D.cyl(x, zc, y + h - 0.1, y + h + 0.8, 0.07, 0.02, 5, roof); } else if (top === 'dome') { D.ball(x, y, zc, r + 0.15, h, r + 0.15, N, roof, M.METAL, 0, 1); D.cyl(x, zc, y + h - 0.05, y + h + 0.9, 0.07, 0.02, 5, roof); }
    } else if ('crest' in t) {
      const { w, h, c, as, trim = 0xcdc4b1 } = t, z = at(t.crest), m = code(t.m ?? 'brick'), y = H - 0.05, up = 0.35, x = 0.07, b = -0.32;
      const slab = (z0: number, z1: number, y1: number) => { D.box((x + b) / 2, (y + y1 + up) / 2, (z0 + z1) / 2, x - b, y1 + up - y, z1 - z0, c, m, 'b'); D.box((x + b) / 2, y1 + up + 0.06, (z0 + z1) / 2, x - b + 0.16, 0.14, z1 - z0 + 0.1, trim, CUT); };
      if (as === 'flat') slab(z - w / 2, z + w / 2, y + h); else if (as === 'steps') { slab(z - w / 2, z + w / 2, y + h * 0.5); slab(z - w * 0.28, z + w * 0.28, y + h); }
      else if (as === 'teeth') { const n = Math.max(3, Math.round(w / 1.5)); for (let i = 0; i < n; i++) { const e = z - w / 2 + (w * (i + 0.5)) / n; slab(e - (w / n) * 0.3, e + (w / n) * 0.3, y + h); } }
      else { const N = as === 'gable' ? 2 : 10, P = (i: number, e: number) => { if (as === 'gable') return [e, i === 1 ? y + h + up : y + up, z + (1 - i) * (w / 2)]; const a = (Math.PI * i) / N; return [e, y + up + Math.sin(a) * h, z + (Math.cos(a) * w) / 2]; }; slab(z - w / 2, z + w / 2, y); for (let i = 0; i < N; i++) { D.tri([x, y, z], P(i + 1, x), P(i, x), c, m); D.tri([b, y, z], P(i, b), P(i + 1, b), c, m); const a = P(i, x + 0.08), e = P(i + 1, x + 0.08), a2 = P(i, b - 0.05), e2 = P(i + 1, b - 0.05); D.quad(a, e, e2, a2, trim, CUT, true); D.beam(a, e, 0.14, trim); } }
    } else if ('cornice' in t) { const [a, b] = t.at ?? [0, 1], h = t.h ?? 0.7; cornice(D, 0.02, H - h + (t.up ?? 0.1), (at(a) + at(b)) / 2, (b - a) * l, h * 0.85, h, t.cornice, { step: t.step ?? 0.9, ends: 0.1 });
    } else if ('mansard' in t) {
      const [a, b] = t.at ?? [0, 1], z0 = at(b), z1 = at(a), y0 = H - 0.05, h = t.h, tr = t.trim ?? 0xd6cebf; D.quad([0.28, y0, z1], [0.28, y0, z0], [-0.7, y0 + h, z0], [-0.7, y0 + h, z1], t.mansard, M.SHINGLE); for (const e of [z0, z1]) D.tri([0.28, y0, e], [-0.7, y0 + h, e], [-1.4, y0, e], t.mansard, M.SHINGLE), D.tri([-0.7, y0 + h, e], [0.28, y0, e], [-1.4, y0, e], t.mansard, M.SHINGLE); D.quad([-1.4, y0, z0], [-1.4, y0, z1], [-0.7, y0 + h, z1], [-0.7, y0 + h, z0], t.mansard, M.SHINGLE);
      D.box(0.16, y0, (z0 + z1) / 2, 0.44, 0.22, z1 - z0, tr, 0, 'k'); const n = t.dormers ?? 0; for (let i = 0; i < n; i++) { const z = z0 + ((z1 - z0) * (i + 0.5)) / n; D.box(-0.25, y0 + h * 0.45, z, 0.9, h * 0.72, 1.4, tr, 0, 'kb'); win(D, 0.21, y0 + h * 0.2, z, 0.9, h * 0.5, { cols: 1, rows: 2, trim: tr, g: PANE }); D.tri([0.26, y0 + h * 0.8, z + 0.85], [0.26, y0 + h * 0.8, z - 0.85], [0.26, y0 + h * 1.08, z], tr); for (const g of [1, -1]) D.quad([0.34, y0 + h * 0.79, z + g * 0.88], [-0.8, y0 + h * 0.79, z + g * 0.88], [-0.8, y0 + h * 1.1, z], [0.34, y0 + h * 1.1, z], t.mansard, M.SHINGLE, true); }
    } else if ('escape' in t) {
      const w = t.w ?? 3.4, c = t.c ?? IRON, z = at(t.escape), d = 1.05; for (let i = Math.max(2, t.f[0]); i <= t.f[1]; i++) { const y = foot(i) + 0.05; D.box(d / 2, y, z, d, 0.06, w, c, M.MESH, 'k'); for (const h of [0.5, 1]) D.box(d, y + h, z, 0.05, 0.05, w, c, 0); D.quad([d, y, z + w / 2], [d, y, z - w / 2], [d, y + 1, z - w / 2], [d, y + 1, z + w / 2], c, 40, true); for (const e of [1, -1]) { D.box(d / 2, y + 1, z + (e * w) / 2, d, 0.05, 0.05, c, 0, 'k'); D.quad([0, y, z + (e * w) / 2], [d, y, z + (e * w) / 2], [d, y + 1, z + (e * w) / 2], [0, y + 1, z + (e * w) / 2], c, 40, true); }
        if (i < t.f[1]) { const g = i % 2 ? 1 : -1, y2 = foot(i + 1) + 0.05; for (const x of [0.35, 0.85]) D.beam([x, y, z + g * w * 0.4], [x, y2, z - g * w * 0.25], 0.07, c); for (let s = 1; s < 9; s++) D.box(0.6, y + ((y2 - y) * s) / 9, z + g * w * (0.4 - (0.65 * s) / 9), 0.5, 0.04, 0.2, c, 0, 'tb'); } }
    } else if ('awning' in t) {
      const { w, c, d = 1.15 } = t, z = at(t.awning), y = t.y ?? Math.min(3.1, o.y - 1.25), T = p.thin, a = z - w / 2, b = z + w / 2, h = 0.75;
      if (t.as === 'round') { const N = 5, P = (i: number, e: number) => { const q = (Math.PI / 2) * (i / N); return [0.04 + Math.sin(q) * d, y + Math.cos(q) * h, e]; }; for (let i = 0; i < N; i++) { T.quad(P(i, b), P(i + 1, b), P(i + 1, a), P(i, a), c, M.FABRIC, true); for (const e of [a, b]) T.tri([0.04, y, e], P(i, e), P(i + 1, e), c, M.FABRIC), T.tri([0.04, y, e], P(i + 1, e), P(i, e), c, M.FABRIC); } }
      else { T.quad([0.04, y + h, b], [d, y, b], [d, y, a], [0.04, y + h, a], c, M.FABRIC, true); for (const e of [a, b]) T.quad([0.04, y + h, e], [0.04, y, e], [d, y, e], [d, y, e], c, M.FABRIC, true); }
      T.quad([d + 0.03, y - 0.22, b], [d + 0.03, y - 0.22, a], [d + 0.03, y, a], [d + 0.03, y, b], dark(c, 0.85), M.FABRIC, true);
    } else if ('balcony' in t) for (let i = t.f[0]; i <= t.f[1]; i++) balcony(D, foot(i) + 0.05, at(t.balcony), t.w, t.d ?? 1.4, t.rail ?? 'bars', t.slab ?? 0xb9b2a5);
    else if ('field' in t) { const d = t.d ?? 0.07; D.box(d / 2, (t.y[0] + t.y[1]) / 2, at(t.field), d, t.y[1] - t.y[0], t.w, t.c, code(t.m ?? 'plain'), 'k'); }
    else if ('window' in t) { const n = t.n ?? 1, s = t.w / n, tr = t.trim ?? 0xcdc4b1, z = at(t.window); D.box(0.045, t.y + t.h / 2, z, 0.09, t.h + 0.12, t.w + 0.1, t.frame ?? IRON, 0, 'k'); for (let i = 0; i < n; i++) win(D, 0.095, t.y, z - t.w / 2 + s * (i + 0.5), s - 0.16, t.h, { cols: 1, rows: t.rows ?? 2, trim: tr, f: t.frame, g: PANE });
      if (t.round) { const many = t.w > 4.4 && n > 1, m = many ? n : 1, r = many ? (s - 0.16) / 2 : t.w / 2, y = t.y + t.h, N = many ? 6 : 8; for (let q = 0; q < m; q++) { const c = many ? z - t.w / 2 + s * (q + 0.5) : z, P = (i: number, e: number, x: number) => { const a = (Math.PI * i) / N; return [x, y + Math.sin(a) * e, c + Math.cos(a) * e]; }, g = many ? 0.14 : 0.28; for (let i = 0; i < N; i++) { D.tri([0.1, y, c], P(i + 1, r, 0.1), P(i, r, 0.1), PANE); D.quad(P(i, r, 0.13), P(i, r + g, 0.13), P(i + 1, r + g, 0.13), P(i + 1, r, 0.13), tr, CUT, true); } } } }
    else if ('piers' in t) for (const e of t.piers) { const z = Math.max(-l / 2 + t.w / 2, Math.min(l / 2 - t.w / 2, at(e))), d = t.d ?? 0.2; D.box(d / 2, (t.y[0] + t.y[1]) / 2, z, d, t.y[1] - t.y[0], t.w, t.c, code(t.m ?? 'brick'), 'k'); }
    else if ('door' in t) entry(p, at(t.door), t.over ?? 'steel', t.tint ?? (t.over === 'stone' ? 0xc9bfa8 : t.over === 'cloth' ? 0x2f4a3e : 0x2e3234));
    else { const paint = (c: CanvasRenderingContext2D, w: number, h: number) => { box(c, 0, 0, w, h, t.bg); write(c, t.sign, w / 2, h / 2, w * 0.88, h * 0.62, t.fg, { font: t.serif ? SERIF : SANS, weight: 700 }); }; if (t.hang) { D.box(t.w / 2 + 0.25, t.y, at(t.at), t.w + 0.06, t.h + 0.06, 0.16, IRON, 0); for (const e of [1, -1]) p.board(t.w, t.h, paint, X + t.w / 2 + 0.25, t.y, at(t.at) + e * 0.1, { a: e > 0 ? -Math.PI / 2 : Math.PI / 2, px: 40, key: `${t.sign}${t.bg}` }); } else { const e = t.out ?? 0; D.box(e + 0.08, t.y, at(t.at), 0.16, t.h + 0.08, t.w + 0.08, parseInt(t.bg.slice(1), 16), 0, 'k'); p.board(t.w, t.h, paint, X + e + 0.175, t.y, at(t.at), { px: 48, key: `${t.sign}${t.bg}` }); } }
  }
  p.frame();
}
/** One group for the fronts that stand together, at most about 100 m of a street. Before a door that is drawn here nothing of the rules stays. */
export function dressed(g: Game, id: string, x: number, z: number, F: Dress[]) {
  for (const { q: [ax, az, bx, bz], it } of F) for (const t of it) if ('door' in t) { const l = Math.hypot(bx - ax, bz - az), e = (d: number): [number, number] => { const u = t.door + d / l; return [ax + (bx - ax) * u, az + (bz - az) * u]; }; clearWall(g, ...e(-1.7), ...e(1.7), 5, { furniture: false, cars: false, plants: true, doors: true }); }
  group(g, id, x, z, 260, (k) => { for (const f of F) dress(k, f); });
}
