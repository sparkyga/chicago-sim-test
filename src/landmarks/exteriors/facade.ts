import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import type { Place } from './kit';
import { flat, walls, type XZ } from './roofs';

/** Parts for street fronts that are drawn whole: windows, arches, cornices, volumes. Everything faces local +x, z runs to the reader's left. */
const G = M.GLASS, Q = Math.PI / 2;

/** World outline to the frame of a place. */
export const mine = (p: Place, ring: XZ[]) => ring.map(([x, z]): XZ => { const [u, , v] = p.local(x, 0, z); return [u, v]; });
/** Go along the walls of an outline: the drawing frame has +x out of the wall and its middle at the origin. */
export function each(p: Place, ring: XZ[], f: (D: Shape, l: number, i: number) => void) {
  ring.forEach((q, i) => { const r = ring[(i + 1) % ring.length], l = Math.hypot(r[0] - q[0], r[1] - q[1]); p.frame((q[0] + r[0]) / 2, 0, (q[1] + r[1]) / 2, Math.atan2(-(r[0] - q[0]), -(r[1] - q[1]))); f(p.draw, l, i); });
  p.frame();
}
/** Walls, a flat roof with a low parapet, and the same as a solid. */
export function volume(p: Place, ring: XZ[], y0: number, y1: number, color: number, code = 0, o: { roof?: number; parapet?: number } = {}) {
  const { roof = 0xb3aea4, parapet = 0.4 } = o;
  walls(p.draw, ring, y0, y1, color, code);
  if (parapet) walls(p.draw, [...ring].reverse(), y1 - parapet, y1, color, code);
  flat(p.draw, ring, y1 - parapet, roof, M.CONCRETE);
  p.block(ring, y0, y1);
  const k = p.kit; k.closed.push({ ring: ring.flatMap(([x, z]) => { const [X, , Z] = p.world(x, 0, z); return [X - k.x, Z - k.z]; }), y0: p.y + y0 - k.y, y1: p.y + y1 - parapet - k.y });
}

export interface Win { trim?: number; frame?: number; cols?: number; rows?: number; lit?: boolean; sill?: boolean; head?: number; surround?: number; arch?: boolean; glass?: number; bar?: number }
/** A window with its sill at y: panes behind bars in a dark frame, a sill, a head, or a surround all round. */
/** What stands in the window of a shop: without it a pane of three metres is a blank dark panel by day. */
const WARES = [0x8a4a3c, 0x4f6470, 0xa58a56, 0x5f6b4c, 0xb7ab95, 0x6e4a5c, 0x3f4a55, 0xa8683c];
export function goods(z: number, y: number, w: number, h: number, sheet: (a: number, b: number, c: number, d: number, e: number, color: number, code: number) => void) {
  const r = w / 2 - 0.08, n = Math.round(w / 0.62), s = (2 * r) / n, dice = (i: number) => { const v = Math.sin(i * 12.9898 + w * 41.7 + z * 7.3) * 43758.5453; return v - Math.floor(v); };
  sheet(z - r, z + r, y + 0.04, y + 0.34, 0.026, 0x5d5346, 0); sheet(z - r, z + r, y + h * 0.56, y + h * 0.56 + 0.05, 0.026, 0x4c443a, 0);
  for (let i = 0; i < n; i++) { const u = z - r + s * (i + 0.5), a = dice(i), b = dice(i + 20), c = WARES[Math.floor(dice(i + 40) * 8)]; if (a > 0.18) sheet(u - s * (0.2 + b * 0.2), u + s * (0.2 + a * 0.2), y + 0.34, y + 0.34 + h * (0.09 + b * 0.24), 0.028, c, 0); if (b > 0.35) sheet(u - s * 0.24, u + s * (0.1 + a * 0.24), y + h * 0.56 + 0.05, y + h * (0.64 + a * 0.12), 0.028, WARES[Math.floor(b * 8)], 0); }
}
export function win(D: Shape, x: number, y: number, z: number, w: number, h: number, o: Win = {}) {
  const { trim = 0xd9cdb0, frame = 0x2c2a27, cols = 2, rows = 2, lit = false, sill = true, head = 0, surround = 0, arch = false, glass = 0x2c353b, bar = 0.055 } = o, m = lit ? M.WINDOW : G, r = w / 2, foot = arch ? h - r : h;
  const sheet = (a: number, b: number, c: number, d: number, e: number, color: number, code: number) => D.quad([x + e, c, b], [x + e, c, a], [x + e, d, a], [x + e, d, b], color, code);
  sheet(z - r, z + r, y, y + foot, 0.02, glass, m);
  if (lit && !arch && y < 1.3 && w >= 2.5 && h >= 1.9 && cols > 1) goods(z, y, w, h, sheet);
  // Upstairs nobody sees how deep a frame is: flat strips. The pane stays when they are too thin to be drawn.
  const high = y > 3.5 && !arch, t2 = bar * 0.8;
  if (high) { for (let i = 0; i <= cols; i++) { const u = z - r + (w * i) / cols, e = i % cols ? bar / 2 : t2; sheet(u - e, u + e, y, y + h, 0.045, frame, 0); } for (let i = 0; i <= rows; i++) { const v = y + (h * i) / rows, e = i % rows ? bar / 2 : t2; sheet(z - r - t2, z + r + t2, v - e, v + e, 0.05, frame, 0); } }
  const N = 8, P = (a: number, e: number, d: number) => [x + d, y + foot + Math.sin(a) * e, z + Math.cos(a) * e];
  if (arch) for (let i = 0; i < N; i++) { const a = (Math.PI * i) / N, b = (Math.PI * (i + 1)) / N, c = [x + 0.02, y + foot, z]; D.quad(c, c, P(b, r, 0.02), P(a, r, 0.02), glass, m); }
  // The frame stands out, the bars between the panes are flat strips close to the glass.
  if (!high) for (let i = 0; i <= cols; i++) { const u = z - r + (w * i) / cols, t = arch ? Math.sqrt(Math.max(0, r * r - (u - z) ** 2)) : 0; if (i % cols) D.quad([x + 0.045, y, u + bar / 2], [x + 0.045, y, u - bar / 2], [x + 0.045, y + foot + t, u - bar / 2], [x + 0.045, y + foot + t, u + bar / 2], frame); else D.box(x + 0.05, y + (foot + t) / 2, u, 0.06, foot + t, bar * 1.6, frame, 0, i ? 'ktbr' : 'ktbl'); }
  if (!high) for (let i = 0; i <= rows; i++) { const v = y + (foot * i) / rows; if (i % rows) D.quad([x + 0.05, v - bar / 2, z + r], [x + 0.05, v - bar / 2, z - r], [x + 0.05, v + bar / 2, z - r], [x + 0.05, v + bar / 2, z + r], frame); else D.box(x + 0.055, v, z, 0.05, bar * 1.6, w, frame, 0, i ? 'klrt' : 'klrb'); }
  if (surround) {
    const s = surround;
    for (const e of [1, -1]) D.box(x + 0.06, y + foot / 2, z + e * (r + s / 2), 0.12, foot, s, trim, M.CONCRETE, 'ktb');
    if (arch) for (let i = 0; i < N; i++) { const a = (Math.PI * i) / N, b = (Math.PI * (i + 1)) / N; D.quad(P(a, r, 0.12), P(a, r + s, 0.12), P(b, r + s, 0.12), P(b, r, 0.12), trim, M.CONCRETE, true); D.quad(P(a, r + s, 0.12), P(a, r + s, 0), P(b, r + s, 0), P(b, r + s, 0.12), trim, M.CONCRETE); D.quad(P(a, r, 0.02), P(a, r, 0.12), P(b, r, 0.12), P(b, r, 0.02), trim, M.CONCRETE); }
    else D.box(x + 0.06, y + h + s / 2, z, 0.12, s, w + s * 2, trim, M.CONCRETE, 'k');
  }
  if (head) D.box(x + 0.05, y + h + head / 2, z, 0.1, head, w + 0.3, trim, M.CONCRETE, 'k');
  if (sill) D.box(x + 0.09, y - 0.09, z, 0.18, 0.18, w + 0.3 + surround, trim, M.CONCRETE, 'k');
}

/** Cornice along z: a bed, brackets every `step` metres, and a slab that reaches `d` out. `y` is its foot. Returns its top. */
export function cornice(D: Shape, x: number, y: number, z: number, w: number, d: number, h: number, color: number, o: { step?: number; code?: number; ends?: number } = {}) {
  const { step = 0, code = 0, ends = d } = o, top = y + h;
  D.box(x + d * 0.18, y + h * 0.2, z, d * 0.36, h * 0.4, w + ends * 0.36, color, code, 'k');
  if (step) { const n = Math.max(2, Math.round(w / step)); for (let i = 0; i < n; i++) D.box(x + d * 0.42, y + h * 0.52, z - w / 2 + (w * (i + 0.5)) / n, d * 0.84, h * 0.24, Math.min(0.24, step * 0.4), color, 0, 'kt'); }
  D.box(x + d * 0.3, y + h * 0.5, z, d * 0.6, h * 0.24, w + ends * 0.6, color, 0, 'k');
  D.box(x + d * 0.47, top - h * 0.26, z, d * 0.94, h * 0.24, w + ends * 1.8, color, code, 'k'); D.box(x + d / 2, top - h * 0.07, z, d, h * 0.14, w + ends * 2, color, 0, 'k');
  return top;
}

/** A wall with a row of round openings, from y0 to y1, `d` thick. Each arch is [middle, half width]; they spring at `spring`. */
export function arcade(D: Shape, x: number, z0: number, z1: number, y0: number, y1: number, d: number, arches: [number, number][], spring: number, color: number, code: number, trim: number) {
  const N = 10, V = (dx: number, y: number, z: number) => [x + dx, y, z], face = (a: number, b: number, lo: number, hi: number) => { if (b - a < 0.01) return; D.quad(V(0, lo, b), V(0, lo, a), V(0, hi, a), V(0, hi, b), color, code); D.quad(V(-d, lo, a), V(-d, lo, b), V(-d, hi, b), V(-d, hi, a), color, code); };
  let at = z0;
  for (const [m, r] of [...arches].sort((a, b) => a[0] - b[0])) {
    face(at, m - r, y0, y1); at = m + r;
    for (let i = 0; i < N; i++) {
      const a = (Math.PI * i) / N, b = (Math.PI * (i + 1)) / N, p = (t: number, e = r): [number, number] => [spring + Math.sin(t) * e, m + Math.cos(t) * e], [ya, za] = p(a), [yb, zb] = p(b);
      D.quad(V(0, ya, za), V(0, yb, zb), V(0, y1, zb), V(0, y1, za), color, code); D.quad(V(-d, yb, zb), V(-d, ya, za), V(-d, y1, za), V(-d, y1, zb), color, code);
      D.quad(V(0.03, ya, za), V(-d, ya, za), V(-d, yb, zb), V(0.03, yb, zb), trim, M.CONCRETE, true);
      const [yc, zc] = p(a, r + 0.28), [yd, zd] = p(b, r + 0.28); D.quad(V(0.05, ya, za), V(0.05, yc, zc), V(0.05, yd, zd), V(0.05, yb, zb), trim, M.CONCRETE, true);
    }
    for (const s of [1, -1]) { D.box(x - d / 2 + 0.02, (y0 + spring) / 2, m + s * (r + 0.12), d + 0.08, spring - y0, 0.28, trim, M.CONCRETE, 'tb'); }
  }
  face(at, z1, y0, y1);
}

/** Half a disc standing on y, with rays like a shell, a rim and a flat back. */
export function shellTop(D: Shape, x: number, y: number, z: number, r: number, d: number, a: number, b: number, rim: number, n = 10, squash = 1) {
  const q = (i: number, e: number, dx: number) => { const t = (Math.PI * i) / n; return [x + dx, y + Math.sin(t) * e * squash, z + Math.cos(t) * e]; }, c = [x + d * 0.55, y, z], k = [x, y, z];
  for (let i = 0; i < n; i++) { D.quad(c, c, q(i + 1, r * 0.82, d * 0.8), q(i, r * 0.82, d * 0.8), i % 2 ? a : b); D.quad(q(i, r * 0.82, d), q(i, r, d), q(i + 1, r, d), q(i + 1, r * 0.82, d), rim, M.CONCRETE, true); D.quad(q(i, r, d), q(i, r, 0), q(i + 1, r, 0), q(i + 1, r, d), rim, M.CONCRETE); D.quad(k, k, q(i, r, 0), q(i + 1, r, 0), rim, M.CONCRETE); }
}

/** A plain sloped awning of one cloth, closed at both ends, with its valance. `y` is the height of its lower edge. */
export function canopy(p: Place, x: number, z: number, w: number, y: number, h: number, d: number, color: number, valance = 0.25, dark = color) {
  const T = p.thin, a = z - w / 2, b = z + w / 2;
  T.quad([x + 0.03, y + h, b], [x + d, y, b], [x + d, y, a], [x + 0.03, y + h, a], color, M.FABRIC);
  T.quad([x + d, y - valance, b], [x + d, y - valance, a], [x + d, y, a], [x + d, y, b], dark, M.FABRIC);
  for (const e of [a, b]) { T.quad([x + 0.03, y + h, e], [x + 0.03, y, e], [x + d, y, e], [x + d, y, e], dark, M.FABRIC); T.quad([x + 0.03, y, e], [x + 0.03, y - valance, e], [x + d, y - valance, e], [x + d, y, e], dark, M.FABRIC); }
}

/** Glass wall with a grid: `cols` by `rows` panes in slim bars. Some panes are lit at night, a few always frosted. */
export function curtain(D: Shape, x: number, y0: number, y1: number, z0: number, z1: number, cols: number, rows: number, o: { glass?: number; bar?: number; lit?: number; seed?: number; frost?: number } = {}) {
  const { glass = 0x6c8893, bar = 0xc9cfd0, lit = 0.4, seed = 1, frost = 0x9fb2b7 } = o, w = (z1 - z0) / cols, h = (y1 - y0) / rows, r = (n: number) => { const v = Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const a = z0 + w * i, b = a + w, y = y0 + h * j, q = r(i * 31 + j); D.quad([x, y, b], [x, y, a], [x, y + h, a], [x, y + h, b], q > 0.93 ? frost : q > 0.55 ? glass : glass - 0x0a0a08, q < lit ? M.WINDOW : G); }
  for (let i = 0; i <= cols; i++) D.box(x + 0.05, (y0 + y1) / 2, z0 + w * i, 0.12, y1 - y0, 0.07, bar, 0, 'ktb');
  for (let j = 0; j <= rows; j++) D.box(x + 0.055, y0 + h * j, (z0 + z1) / 2, 0.13, j % rows ? 0.07 : 0.16, z1 - z0, bar, 0, j ? 'klrt' : 'klr'); // nobody looks at them from above, except at the sill
}

/** The same for places nobody gets close to: panes with flat bars, a third of the triangles. */
export function glaze(D: Shape, x: number, y0: number, y1: number, z0: number, z1: number, cols: number, rows: number, o: { glass?: number; bar?: number; lit?: number; seed?: number; wide?: number; /** No bars along the edge. */ bare?: boolean } = {}) {
  const { glass = 0x6c8893, bar = 0xc9cfd0, lit = 0.4, seed = 1, wide = 0.09, bare = false } = o, w = (z1 - z0) / cols, h = (y1 - y0) / rows, r = (n: number) => { const v = Math.sin(n * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); }, flat = (a: number, b: number, c: number, d: number, e: number, color: number, m = 0) => D.quad([e, c, b], [e, c, a], [e, d, a], [e, d, b], color, m);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols;) { const q = r(i * 31 + j), on = q < lit; let k = i + 1; while (k < cols && k - i < 3 && r(k * 31 + j) < lit === on) k++; flat(z0 + w * i, z0 + w * k, y0 + h * j, y0 + h * (j + 1), x, q > 0.6 ? glass : glass - 0x0a0a08, on ? M.WINDOW : G); i = k; }
  const k0 = bare ? 1 : 0; for (let i = k0; i <= cols - k0; i++) flat(z0 + w * i - wide / 2, z0 + w * i + wide / 2, y0, y1, x + 0.05, bar); for (let j = k0; j <= rows - k0; j++) flat(z0, z1, y0 + h * j - wide / 2, y0 + h * j + wide / 2, x + 0.055, bar);
}

/** Lamp with a round globe on a wall or a parapet. */
export function globe(D: Shape, x: number, y: number, z: number, h: number, r = 0.2, post = 0xd9d2c0) { D.cyl(x, z, y, y + h, 0.1, 0.055, 8, post); D.ball(x, y + h + r * 0.85, z, r, r, r, 8, 0xfff3d6, M.LAMP); }
export { Q };
