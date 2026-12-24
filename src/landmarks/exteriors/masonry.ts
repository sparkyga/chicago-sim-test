import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import type { Place } from './kit';
import { square } from './roofs';

/** Stonework for buildings drawn after photographs. Unless it says otherwise a piece sits on a wall that faces +x: y up, z along it. */
const CUT = M.CONCRETE, G = M.GLOSS, Q = Math.PI / 2, TAU = Math.PI * 2;
/** Height and place along the wall: [z, y]. */
type ZY = [number, number];
/** Panes behind stone tracery: grey by day, warm at night, and a few coloured roundels that only glow. */
export const PANE = 0x39434a, TONES = [0x525c6c, 0x64575b, 0x54635b, 0x686051];
/** Shadow line under a row of white tiles. */
const COURSE = 0xc4beb0;

/** Part of a flat ring, `d` proud of the wall: from angle a0 to a1, 0 at the right (+z), a quarter turn at the top. */
export function arc(D: Shape, x: number, y: number, z: number, r0: number, r1: number, d: number, color: number, code = 0, a0 = 0, a1 = Math.PI, n = 14) {
  const P = (u: number, r: number, a: number) => [x + u, y + Math.sin(a) * r, z + Math.cos(a) * r];
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / n, b = a0 + ((a1 - a0) * (i + 1)) / n;
    if (r0 > 0) D.quad(P(d, r1, a), P(d, r0, a), P(d, r0, b), P(d, r1, b), color, code); else D.quad(P(d, r1, a), P(d, 0, a), P(d, 0, a), P(d, r1, b), color, code);
    D.quad(P(0, r1, a), P(d, r1, a), P(d, r1, b), P(0, r1, b), color, code); if (r0 > 0) D.quad(P(d, r0, a), P(0, r0, a), P(0, r0, b), P(d, r0, b), color, code);
  }
}
/** Pane with a round head, `w` wide and `h` high to the crown. */
export function pane(D: Shape, x: number, y: number, z: number, w: number, h: number, color: number, code: number = M.WINDOW, n = 8) {
  const r = w / 2, s = y + h - r, A = (i: number) => { const a = (i / n) * Math.PI; return [x, s + Math.sin(a) * r, z + Math.cos(a) * r]; };
  D.quad([x, y, z + r], [x, y, z - r], [x, s, z - r], [x, s, z + r], color, code);
  for (let i = 0; i < n; i++) D.quad([x, s, z], [x, s, z], A(i), A(i + 1), color, code);
}
/** Window with a round head in plain brick or stone: pane, a frame, a sill, and lead bars. */
export function lancet(D: Shape, x: number, y: number, z: number, w: number, h: number, o: { trim?: number; ring?: number; d?: number; sill?: number; lead?: number; glass?: number; ears?: number; n?: number; dark?: boolean } = {}) {
  const { trim = 0xe9e2d2, ring = 0.14, d = 0.1, sill = trim, lead = 0x5d6468, glass = PANE, ears, n = 8, dark = false } = o, r = w / 2, s = y + h - r;
  pane(D, x + 0.02, y, z, w, h, glass, dark ? 0 : M.WINDOW, n);
  if (ring) { arc(D, x, s, z, r, r + ring, d, trim, 0, 0, Math.PI, n); for (const e of [1, -1]) D.box(x + d / 2, (y + s) / 2, z + e * (r + ring / 2), d, s - y, ring, trim, 0, 'kb'); }
  if (lead) { D.box(x + 0.04, (y + s) / 2, z, 0.03, s - y, 0.05, lead, 0, 'ktb'); for (let j = 1, m = Math.max(1, Math.round((s - y) / 0.75)); j <= m; j++) D.box(x + 0.04, y + ((s - y) * j) / m, z, 0.03, 0.05, w, lead, 0, 'klr'); }
  if (sill) D.box(x + 0.13, y - 0.11, z, 0.26, 0.22, w + 0.45, sill, 0, 'k');
  if (ears) for (const e of [1, -1]) D.box(x + 0.06, s + 0.02, z + e * (r + 0.26), 0.12, 0.2, 0.3, ears, 0, 'k');
}
/** Great window: two lights under two rings and a third, larger, over them. */
export function tracery(D: Shape, x: number, y: number, z: number, w: number, h: number, trim: number, o: { n?: number; bars?: number; one?: boolean } = {}) {
  const { n = 10, bars = 4 } = o, r = w / 2, s = y + h - r, q = w * 0.215, t = Math.max(0.05, w * 0.032), low = s - q * 0.55, top = s + r - q * 1.12;
  pane(D, x + 0.02, y, z, w, h, PANE, M.WINDOW, n); arc(D, x, s, z, r - t, r + t * 1.4, 0.14, trim, 0, 0, Math.PI, n); for (const e of [1, -1]) D.box(x + 0.07, (y + s) / 2, z + e * r, 0.14, s - y, t * 2.4, trim, 0, 'kb');
  if (o.one) { arc(D, x, s + r * 0.1, z, r * 0.7, r * 0.7 + t, 0.1, trim, 0, 0, TAU, 12); D.disc(x + 0.035, s + r * 0.1, z, r * 0.42, 10, TONES[1], M.TAIL); D.box(x + 0.05, s - r * 0.68, z, 0.1, t * 1.6, w, trim, 0, 'klr'); }
  else { for (const [a, b, e] of [[low, q * 1.12, 0], [low, -q * 1.12, 1], [top, 0, 2]]) { arc(D, x, a, z + b, q - t, q + t * 0.6, 0.1, trim, 0, 0, TAU, 10); D.disc(x + 0.035, a, z + b, q * 0.5, 8, TONES[e], M.TAIL); } D.box(x + 0.05, (y + low - q) / 2, z, 0.1, low - q - y, t * 1.6, trim, 0, 'kb'); D.box(x + 0.05, low - q - t, z, 0.1, t * 1.4, w, trim, 0, 'klr'); const l = low - q - y; for (const e of [1, -1]) for (const [f, u, c] of [[0.2, 0.18, 2], [0.56, 0.3, e > 0 ? 0 : 1], [0.88, 0.12, 3]]) D.box(x + 0.028, y + l * f, z + e * w * 0.25, 0.01, l * u, w * 0.27, TONES[c], M.TAIL, 'ktblr'); }
  for (let j = 1; j < bars; j++) D.box(x + 0.04, y + ((low - q - y) * j) / bars, z, 0.03, 0.05, w, 0x5d6468, 0, 'klr');
}
/** Round window with stone tracery: two bars each way, a ring in the middle and one in each corner. */
export function wheelwork(D: Shape, x: number, y: number, z: number, r: number, trim: number, o: { n?: number; bar?: number } = {}) {
  const { n = 24, bar: t = r * 0.055 } = o; D.disc(x + 0.03, y, z, r, n, PANE, M.WINDOW);
  for (const u of [-0.31, 0.31]) { const l = r * Math.sqrt(1 - u * u) * 2; D.box(x + 0.09, y + u * r, z, 0.12, t, l, trim, 0, 'k'); D.box(x + 0.09, y, z + u * r, 0.12, l, t, trim, 0, 'k'); }
  arc(D, x, y, z, r * 0.25, r * 0.31, 0.17, trim, 0, 0, TAU, 12); D.disc(x + 0.05, y, z, r * 0.24, 12, TONES[3], M.TAIL);
  for (let i = 0; i < 4; i++) { const a = Q * (i + 0.5), c = [y + Math.sin(a) * r * 0.66, z + Math.cos(a) * r * 0.66]; arc(D, x, c[0], c[1], r * 0.17, r * 0.22, 0.15, trim, 0, 0, TAU, 10); D.disc(x + 0.05, c[0], c[1], r * 0.16, 8, TONES[i % 3], M.TAIL); }
  for (let i = 0; i < 4; i++) { const a = Q * i; D.box(x + 0.09, y + Math.sin(a) * r * 0.65, z + Math.cos(a) * r * 0.65, 0.1, i % 2 ? r * 0.66 : t * 0.8, i % 2 ? t * 0.8 : r * 0.66, trim, 0, 'k'); D.box(x + 0.045, y + Math.sin(a) * r * 0.64, z + Math.cos(a) * r * 0.64, 0.01, r * 0.42, r * 0.42, TONES[i % 2 ? 0 : 1], M.TAIL, 'ktblr'); }
}
/** Small round window: a ring, thicker below where it carries, and a pane. */
export function oculus(D: Shape, x: number, y: number, z: number, r: number, trim: number, o: { ring?: number; glass?: number; code?: number; d?: number } = {}) { const { ring = r * 0.28, glass = PANE, code = M.WINDOW, d = 0.14 } = o; D.disc(x + 0.03, y, z, r, 14, glass, code); arc(D, x, y, z, r, r + ring, d, trim, 0, 0, TAU, 14); }

/** Wall with a round-headed hole: from z0 to z1 and y0 to y1, the opening `w` wide from its sill to where the arch springs, `deep` jambs. */
export function holed(D: Shape, x: number, z0: number, z1: number, y0: number, y1: number, zc: number, w: number, sill: number, spring: number, deep: number, color: number, code: number, jamb: number, n = 10) {
  const r = w / 2, f = (a: ZY, b: ZY, c: ZY, d: ZY) => D.quad([x, a[1], a[0]], [x, b[1], b[0]], [x, c[1], c[0]], [x, d[1], d[0]], color, code), A = (i: number): ZY => { const a = (i / n) * Math.PI; return [zc + Math.cos(a) * r, spring + Math.sin(a) * r]; };
  f([zc - r, y0], [z0, y0], [z0, y1], [zc - r, y1]); f([z1, y0], [zc + r, y0], [zc + r, y1], [z1, y1]); if (sill > y0) f([zc + r, y0], [zc - r, y0], [zc - r, sill], [zc + r, sill]);
  for (let i = 0; i < n; i++) { const a = A(i), b = A(i + 1); f(a, b, [b[0], y1], [a[0], y1]); D.quad([x, a[1], a[0]], [x - deep, a[1], a[0]], [x - deep, b[1], b[0]], [x, b[1], b[0]], jamb); }
  for (const e of [1, -1]) D.quad([x, sill, zc + e * r], [x - deep, sill, zc + e * r], [x - deep, spring, zc + e * r], [x, spring, zc + e * r], jamb); D.quad([x, sill, zc + r], [x, sill, zc - r], [x - deep, sill, zc - r], [x - deep, sill, zc + r], jamb);
}
/** What stands in a belfry opening: two small arches on a column, with a crossed ring over them. The opening is `w` wide. */
export function twin(D: Shape, x: number, z: number, w: number, sill: number, spring: number, trim: number, o: { n?: number; ring?: boolean } = {}) {
  const { n = 8, ring = true } = o, r = w / 4, s = spring - r * 0.35, R = w / 2;
  D.cyl(x, z, sill, s - 0.35, 0.17, 0.15, 8, trim, 0, false); D.box(x, s - 0.22, z, 0.42, 0.3, 0.46, trim); D.box(x, sill + 0.09, z, 0.44, 0.18, 0.44, trim, 0, 'b');
  for (const e of [1, -1]) { arc(D, x - 0.12, s, z + e * r, r - 0.13, r + 0.06, 0.26, trim, 0, 0, Math.PI, n); D.cyl(x - 0.05, z + e * (R - 0.12), sill, s - 0.1, 0.13, 0.12, 6, trim, 0, false); D.box(x - 0.05, s - 0.04, z + e * (R - 0.12), 0.34, 0.22, 0.34, trim); }
  if (ring) { const c = s + r + 0.42, q = Math.min(0.62, spring + R - c - 0.04); arc(D, x - 0.1, c, z, q - 0.13, q, 0.22, trim, 0, 0, TAU, 12); D.box(x, c, z, 0.12, q * 1.8, 0.1, trim, 0, 'tb'); D.box(x, c, z, 0.12, 0.1, q * 1.8, trim, 0, 'lr'); for (const e of [1, -1]) D.beam([x, c - q * 0.4, z + e * q * 0.8], [x, s + r * 0.35, z + e * r * 1.75], 0.12, trim); }
}
/** A bell on its yoke, under a point. */
export function bell(D: Shape, x: number, y: number, z: number, r: number, color = 0x3d3a30) { D.tube([[x, y, z], [x, y - r * 0.2, z], [x, y - r * 0.95, z], [x, y - r * 1.4, z], [x, y - r * 1.65, z]], [r * 0.3, r * 0.6, r * 0.72, r * 0.9, r * 1.08], 10, color); D.box(x, y + 0.14, z, 0.24, 0.3, r * 2.6, 0x3a2f28); }

/** Moulding that follows a line of [z, y] points along the wall: `h` high under the line and `d` proud. */
export function run(D: Shape, x: number, pts: ZY[], h: number, d: number, color: number, code = 0, foot = 0) {
  const P = (u: number, p: ZY, q: number) => [x + u, p[1] - q, p[0]];
  for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1]; D.quad(P(d, a, h), P(d, b, h), P(d, b, 0), P(d, a, 0), color, code); D.quad(P(0, a, 0), P(d, a, 0), P(d, b, 0), P(0, b, 0), color); D.quad(P(foot, a, h), P(d, a, h), P(d, b, h), P(foot, b, h), color); }
  for (const p of [pts[0], pts[pts.length - 1]]) D.quad(P(foot, p, h), P(d, p, h), P(d, p, 0), P(0, p, 0), color);
}
/** Little blocks hanging under such a line, every `step` metres. */
export function teeth(D: Shape, x: number, pts: ZY[], drop: number, h: number, d: number, w: number, step: number, color: number) {
  for (let i = 0; i + 1 < pts.length; i++) { const [az, ay] = pts[i], [bz, by] = pts[i + 1], l = Math.hypot(bz - az, by - ay), n = Math.max(1, Math.round(l / step)); for (let j = 0; j < n; j++) { const f = (j + 0.5) / n; D.box(x + d / 2, ay + (by - ay) * f - drop - h / 2, az + (bz - az) * f, d, h, w, color, 0, 'kt'); } }
}
/** Line that runs level at `y` and rises by `lift` in an arch `w` wide over each of the places in `at`. */
export function waves(z0: number, z1: number, at: number[], y: number, lift: number, w: number, n = 8): ZY[] {
  const out: ZY[] = [[z0, y]];
  for (const c of [...at].sort((a, b) => a - b)) for (let i = 0; i <= n; i++) { const f = i / n, u = c - w / 2 + w * f; if (u > z0 + 0.01 && u < z1 - 0.01) out.push([u, y + lift * Math.sin(f * Math.PI) ** 0.62]); }
  out.push([z1, y]);
  return out;
}
/** Coping of a parapet between two piers: a segment of white stone with an oval boss. */
export function crest(D: Shape, x: number, z: number, w: number, y0: number, y1: number, y2: number, d: number, color: number) {
  const n = 6, T = (i: number): ZY => { const f = (i / n) * 2 - 1; return [z + (f * w) / 2, y1 + (y2 - y1) * Math.sqrt(1 - f * f * 0.98)]; };
  for (let i = 0; i < n; i++) { const a = T(i), b = T(i + 1); for (const [u, e] of [[d, 1], [-0.3, -1]]) D.quad([x + u, y0, e > 0 ? b[0] : a[0]], [x + u, y0, e > 0 ? a[0] : b[0]], [x + u, e > 0 ? a[1] : b[1], e > 0 ? a[0] : b[0]], [x + u, e > 0 ? b[1] : a[1], e > 0 ? b[0] : a[0]], color); }
  run(D, x - 0.36, Array.from({ length: n + 1 }, (_, i) => { const a = T(i); return [a[0], a[1] + 0.12] as ZY; }), 0.16, d + 0.48, color); for (const e of [1, -1]) D.box(x + (d - 0.3) / 2, (y0 + y1) / 2, z + (e * w) / 2, d + 0.36, y1 - y0 + 0.1, 0.3, color, 0, 'b');
  arc(D, x + d, (y0 + y1) / 2 + 0.12, z, 0.16, 0.26, 0.05, 0xd2cab8, 0, 0, TAU, 8);
}

/** Dome on a square plan, tiled, with a rib down each corner: half the side is h0 at y0 and h1 at y1. */
export function vault(S: Shape, x: number, z: number, h0: number, h1: number, y0: number, y1: number, tile: number, rib: number, rows = 7, code: number = M.TILE) {
  const e1 = Math.acos(h1 / h0), H = (y1 - y0) / Math.sin(e1), at = (i: number) => { const e = (e1 * i) / rows; return [h0 * Math.cos(e), y0 + H * Math.sin(e)]; };
  for (let i = 0; i < rows; i++) { const [a, ya] = at(i), [b, yb] = at(i + 1); for (let k = 0; k < 4; k++) { const c = Math.cos(k * Q), s = Math.sin(k * Q), P = (h: number, y: number, v: number) => [x + c * h - s * v, y, z + s * h + c * v]; S.quad(P(a, ya, a), P(a, ya, -a), P(b, yb, -b), P(b, yb, b), tile, code); if (i) S.quad(P(a + 0.02, ya - 0.05, a), P(a + 0.02, ya - 0.05, -a), P(a + 0.015, ya + 0.02, -a), P(a + 0.015, ya + 0.02, a), COURSE); } }
  for (const i of [1, -1]) for (const j of [1, -1]) S.tube(Array.from({ length: rows + 1 }, (_, k) => { const [h, y] = at(k); return [x + i * h, y, z + j * h]; }), Array.from({ length: rows + 1 }, () => 0.09), 4, rib, 0, false);
}
/** Dome of `n` flat panels between ribs: corner radius r0 at y0, r1 at y1. `turn` 0 puts a rib on +x. */
export function panelled(S: Shape, x: number, z: number, n: number, r0: number, r1: number, y0: number, y1: number, tile: number, rib: number, o: { turn?: number; rows?: number; code?: number; w?: number } = {}) {
  const { turn = 0, rows = 8, code = M.TILE, w = 0.3 } = o, e1 = Math.acos(r1 / r0), H = (y1 - y0) / Math.sin(e1), P = (i: number, k: number, u = 0, v = 0) => { const a = turn + (i / n) * TAU, e = (e1 * k) / rows, r = r0 * Math.cos(e) + u; return [x + Math.cos(a) * r, y0 + H * Math.sin(e) + v, z + Math.sin(a) * r]; };
  for (let i = 0; i < n; i++) { for (let k = 0; k < rows; k++) { S.quad(P(i + 1, k), P(i, k), P(i, k + 1), P(i + 1, k + 1), tile, code); if (k) S.quad(P(i + 1, k, 0.025, -0.05), P(i, k, 0.025, -0.05), P(i, k, 0.02, 0.03), P(i + 1, k, 0.02, 0.03), COURSE); } S.tube(Array.from({ length: rows + 1 }, (_, k) => P(i, k, 0.03)), Array.from({ length: rows + 1 }, (_, k) => w * (1 - (0.45 * k) / rows)), 5, rib, 0, false); }
  return (e: number) => ({ r: r0 * Math.cos(e) * Math.cos(Math.PI / n), y: y0 + H * Math.sin(e) });
}
/** Little round temple on top of a dome: columns, a cornice and a ribbed cap. `r` is the radius of the ring of columns. */
export function cupola(S: Shape, x: number, z: number, y: number, r: number, h: number, white: number, cap: number, rib: number, n = 8) {
  S.cyl(x, z, y, y + h * 0.13, r * 1.35, r * 1.3, 14, white); S.cyl(x, z, y + h * 0.13, y + h * 0.52, r * 0.72, r * 0.72, 10, 0x343c42, M.GLASS, false); for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU; S.cyl(x + Math.cos(a) * r, z + Math.sin(a) * r, y + h * 0.13, y + h * 0.52, r * 0.15, r * 0.13, 6, white, 0, false); }
  S.cyl(x, z, y + h * 0.5, y + h * 0.58, r * 1.2, r * 1.32, 14, white); S.cyl(x, z, y + h * 0.58, y + h * 0.62, r * 1.36, r * 1.36, 14, white); S.ball(x, y + h * 0.61, z, r * 1.12, h * 0.31, r * 1.12, 12, cap, G, 0, 1);
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; S.tube(Array.from({ length: 5 }, (_, k) => { const e = (k / 4) * 1.4; return [x + Math.cos(a) * Math.cos(e) * r * 1.13, y + h * 0.61 + Math.sin(e) * h * 0.315, z + Math.sin(a) * Math.cos(e) * r * 1.13]; }), [0.07, 0.065, 0.06, 0.05, 0.04].map((q) => q * r * 1.1), 4, rib, G, false); }
}

/** Robed angel with folded wings that reach over its head, `h` metres high without them. Faces along +x turned by `a`. */
export function angel(D: Shape, x: number, y: number, z: number, h: number, a: number, c: number) {
  const s = Math.sin(a), e = Math.cos(a), P = (f: number, u: number, r: number) => [x + (e * f + s * r) * h, y + u * h, z + (-s * f + e * r) * h];
  D.box(x, y + 0.05 * h, z, 0.36 * h, 0.1 * h, 0.36 * h, c, CUT, 'b');
  D.tube([P(0, 0.08, 0), P(0.01, 0.3, 0), P(0.02, 0.52, 0), P(0, 0.68, 0), P(0, 0.79, 0), P(0, 0.83, 0)], [0.17 * h, 0.135 * h, 0.11 * h, 0.125 * h, 0.11 * h, 0.045 * h], 8, c, 0, false); D.ball(...(P(0.015, 0.905, 0) as [number, number, number]), 0.062 * h, 0.078 * h, 0.062 * h, 8, c);
  for (const r of [1, -1]) {
    // Forearms folded on the breast, sleeves hanging from them.
    D.tube([P(0.01, 0.76, r * 0.115), P(0.05, 0.6, r * 0.135), P(0.13, 0.66, r * 0.02)], [0.045 * h, 0.042 * h, 0.03 * h], 6, c, 0, false); D.quad(P(0.05, 0.6, r * 0.13), P(0.13, 0.65, r * 0.03), P(0.12, 0.5, r * 0.05), P(0.05, 0.42, r * 0.12), c, 0, true);
    // Wing: high at the shoulder, the tips crossing low behind.
    const W = [P(-0.09, 0.78, r * 0.05), P(-0.13, 1.06, r * 0.13), P(-0.17, 1.1, r * 0.22), P(-0.18, 0.86, r * 0.3), P(-0.17, 0.5, r * 0.27), P(-0.14, 0.2, r * 0.15), P(-0.12, 0.42, r * 0.05)];
    D.quad(W[0], W[1], W[2], W[3], c, 0, true); D.quad(W[0], W[3], W[4], W[6], c, 0, true); D.quad(W[6], W[4], W[5], W[5], c, 0, true); D.beam(W[0], W[1], 0.04 * h, c); D.beam(W[1], W[2], 0.035 * h, c);
  }
}

/** Blocks along the top of a square tower: a corner piece and `n` between two corners. */
export function merlons(S: Shape, x: number, z: number, half: number, y: number, h: number, n: number, w: number, color: number, code: number = CUT) {
  for (let i = 0; i < 4; i++) { const c = Math.cos(i * Q), s = Math.sin(i * Q); for (let j = 0; j <= n; j++) { const u = -half + (2 * half * j) / (n + 1); S.box(x + c * half - s * u, y + h / 2, z + s * half + c * u, w, j ? h * 0.7 : h, w, color, code, 'b'); } }
}
/** Pinnacle: a square shaft with a pointed cap. */
export const pin = (S: Shape, x: number, z: number, y: number, h: number, w: number, color: number) => { S.box(x, y + h * 0.3, z, w, h * 0.6, w, color, CUT, 'b'); S.box(x, y + h * 0.6, z, w * 1.35, w * 0.3, w * 1.35, color, CUT); square(S, x, z, y + h * 0.62, y + h, w * 0.5, 0.04, color, CUT); };
/** Stone urn on a parapet. */
export const urn = (S: Shape, x: number, z: number, y: number, s: number, color: number) => { S.box(x, y + s * 0.2, z, s * 0.7, s * 0.4, s * 0.7, color, CUT, 'b'); S.tube([[x, y + s * 0.4, z], [x, y + s * 0.7, z], [x, y + s * 1.2, z], [x, y + s * 1.45, z], [x, y + s * 1.8, z]], [s * 0.14, s * 0.36, s * 0.4, s * 0.16, s * 0.05], 8, color, CUT); };
/** Balustrade facing +x between z0 and z1. */
export function balusters(D: Shape, x: number, z0: number, z1: number, y: number, h: number, color: number, step = 0.55) {
  const n = Math.max(2, Math.round((z1 - z0) / step)); D.box(x, y + 0.08, (z0 + z1) / 2, 0.36, 0.16, z1 - z0, color, CUT); D.box(x, y + h - 0.09, (z0 + z1) / 2, 0.42, 0.18, z1 - z0, color, CUT);
  for (let i = 0; i < n; i++) D.box(x, y + h / 2, z0 + ((z1 - z0) * (i + 0.5)) / n, 0.16, h - 0.3, 0.2, color, 0, 'tb');
}
/** Column with a bell of leaves for a capital, solid. */
export function corinthian(p: Place, x: number, z: number, y0: number, y1: number, r: number, color: number, o: { n?: number; code?: number } = {}) {
  const D = p.draw, { n = 14, code = CUT } = o, k = r * 2.1, c = y1 - k; D.box(x, y0 + r * 0.22, z, r * 2.7, r * 0.44, r * 2.7, color, 0, 'b'); D.cyl(x, z, y0 + r * 0.44, y0 + r * 0.8, r * 1.25, r * 1.08, n, color, 0, false); D.cyl(x, z, y0 + r * 0.8, c, r, r * 0.86, n, color, code, false);
  D.cyl(x, z, c, c + r * 0.16, r * 0.98, r * 0.98, n, color, 0, false); D.cyl(x, z, c + r * 0.16, y1 - r * 0.3, r * 0.84, r * 1.12, n, color, 0, false); for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU; for (const [h, q] of [[0.75, 1.02], [1.35, 1.2]]) D.box(x + Math.cos(a + (h > 1 ? 0.39 : 0)) * r * q, c + r * h, z + Math.sin(a + (h > 1 ? 0.39 : 0)) * r * q, r * 0.3, r * 0.42, r * 0.3, color); }
  D.box(x, y1 - r * 0.15, z, r * 2.6, r * 0.3, r * 2.6, color); p.post(x, z, r, y0, y1);
}
/** Steps up to a porch, from x0 (top, height y) out to x1 (street, height y1) and `w` wide, walked as one slope, with rails and cheeks:
 *  true for blocks as high as the porch, 'low' for a sloping curb. */
export function steps(p: Place, x0: number, x1: number, y: number, y1: number, w: number, color: number, rails: number[] = [], cheeks: boolean | 'low' = true) {
  const D = p.draw, n = Math.round((y - y1) / 0.17), t = (x1 - x0) / n, h = (y - y1) / n;
  for (let i = 0; i < n; i++) { const top = y - h * (i + 0.5) + h / 2; D.box(x0 + t * (i + 0.5), (top + y1 - 0.5) / 2, 0, t + 0.01, top - y1 + 0.5, w, color, CUT, 'kb'); }
  p.floors.quad(p.world(x0, y, -w / 2), p.world(x1, y1 + 0.02, -w / 2), p.world(x1, y1 + 0.02, w / 2), p.world(x0, y, w / 2), 0.6);
  if (cheeks === 'low') for (const s of [1, -1]) { const a = s * (w / 2), b = s * (w / 2 + 0.42), P = (x: number, z: number, u = 0) => [x, y + ((y1 - y) * (x - x0)) / (x1 - x0) + 0.22 + u, z]; D.quad(P(x0, b), P(x1, b), P(x1, a), P(x0, a), color, CUT); D.quad([x1, y1 - 0.5, a], [x1, y1 - 0.5, b], P(x1, b), P(x1, a), color, CUT); for (const z of [a, b]) D.quad([x0, y1 - 0.5, z], [x1, y1 - 0.5, z], P(x1, z), P(x0, z), color, CUT); for (let i = 0; i < 4; i++) { const u = x0 + ((x1 - x0) * i) / 4, v = x0 + ((x1 - x0) * (i + 1)) / 4; p.block([[u, Math.min(a, b)], [v, Math.min(a, b)], [v, Math.max(a, b)], [u, Math.max(a, b)]], y1 - 0.5, P(v, a)[1]); } }
  else if (cheeks) for (const s of [1, -1]) p.box((x0 + x1) / 2 - 0.1, (y + y1 - 0.4) / 2, s * (w / 2 + 0.35), x1 - x0 - 0.2, y - y1 + 0.8, 0.7, color, CUT, 'b');
  for (const z of rails) { for (const f of [0.03, 0.5, 0.97]) { const X = x0 + (x1 - x0) * f, Y = y + (y1 - y) * f; D.beam([X, Y - 0.1, z], [X, Y + 0.95, z], 0.06, 0x2a2624, G); } for (const u of [0.5, 0.95]) D.beam([x0 + 0.1, y + u, z], [x1 - 0.1, y1 + u, z], 0.05, 0x2a2624, G); for (let i = 0; i < 4; i++) { const u = i / 4, v = (i + 1) / 4; p.fence(x0 + (x1 - x0) * u, z, x0 + (x1 - x0) * v, z, y + (y1 - y) * v - 0.1, y + (y1 - y) * u + 0.95); } }
}
/** A wall lantern on an iron arm. Lights up at night. */
export const lantern = (p: Place, x: number, z: number, y: number) => { const D = p.draw; D.beam([x - 0.4, y + 0.3, z], [x + 0.25, y + 0.42, z], 0.06, 0x24282a, G); D.box(x + 0.25, y, z, 0.24, 0.42, 0.24, 0xffe2a6, M.LAMP); D.box(x + 0.25, y + 0.26, z, 0.34, 0.08, 0.34, 0x24282a, G); D.box(x + 0.25, y - 0.24, z, 0.28, 0.06, 0.28, 0x24282a, G); };

/** Pavement laid over the mapped ground between x0 and x1, z0 and z1 of a place, following every dip of it. */
export function pave(p: Place, x0: number, x1: number, z0: number, z1: number, color: number, code: number = CUT, step = 1, up = 0.05) {
  const D = p.draw, n = Math.max(1, Math.round((x1 - x0) / step)), m = Math.max(1, Math.round((z1 - z0) / step)), at = (i: number, j: number) => { const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * j) / m, e = 1.7; return [x, Math.max(p.under(x, z), (p.under(x - e, z) + p.under(x + e, z)) / 2, (p.under(x, z - e) + p.under(x, z + e)) / 2) + up, z]; }; // the drawn ground bridges its dips
  const G2 = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => at(i, j)));
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) D.quad(G2[i][j + 1], G2[i + 1][j + 1], G2[i + 1][j], G2[i][j], color, code);
}
