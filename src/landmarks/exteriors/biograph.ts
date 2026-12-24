import { M, paint, panel } from '../../game/art';
import { U } from '../../render/materials';
import { fill, Q, ring } from './arches';
import { box, front, glow, lamplight, SERIF, write, type Draw, type Kit, type Place } from './kit';
import type { XZ } from './roofs';
import { skin } from './stages';

const B = M.BRICK, CUT = M.CONCRETE, G = M.GLOSS, RED = 0xb0563f, DARK = 0x9c4a36, CREAM = 0xefe9da, BLACK = 0x17161a, IRON = 0x24282a, GLASS = 0x2b343b, BULB = 0xffcf8c;
/** Half the length of the front, and how far it is from the corner by the alley to a spot, as measured from photos: the theatre's axis is 7 m from it. */
const L = 23.2, at = (s: number) => s - L, AXIS = at(7.05);

// ------------------------------------------------------------- the canopy ----
/** Its top edge: height over its foot at a share of half its width, the same on both sides. Two humps with a notch between them, a dip, and a horn at each end. */
const LONG: XZ[] = [[0, 2.3], [0.04, 2.37], [0.1, 2.46], [0.18, 2.52], [0.26, 2.5], [0.34, 2.41], [0.42, 2.26], [0.5, 2.07], [0.58, 1.91], [0.66, 1.81], [0.74, 1.79], [0.8, 1.86], [0.86, 2.02], [0.9, 2.17], [0.94, 2.27], [0.97, 2.25], [1, 2.1]];
const SHORT: XZ[] = [[0, 2.13], [0.08, 2.24], [0.2, 2.32], [0.34, 2.31], [0.5, 2.21], [0.7, 2.05], [0.88, 1.92], [1, 1.88]];
const edge = (P: XZ[], u: number) => { const a = Math.min(0.9999, Math.abs(u)); let i = 0; while (P[i + 1][0] <= a) i++; const [x0, y0] = P[i], [x1, y1] = P[i + 1]; return y0 + ((y1 - y0) * (a - x0)) / (x1 - x0); };

type C = CanvasRenderingContext2D;
/** Whatever `go` fills or strokes shines at night in this colour. */
const shine = (c: C, color: string, go: () => void) => { c.save(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 0.4; go(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-atop'; c.fillStyle = c.strokeStyle = color; go(); c.restore(); };
const dot = (c: C, x: number, y: number, r: number) => { c.fillStyle = '#a8a294'; c.beginPath(); c.arc(x, y, r * 1.45, 0, 7); c.fill(); shine(c, '#ffcf80', () => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }); };
/** Points every `step` along a line. */
function along(p: XZ[], step: number, off = step / 2): XZ[] { const out: XZ[] = []; let d = off; for (let i = 0; i + 1 < p.length; i++) { const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); for (; d < l; d += step) out.push([p[i][0] + ((p[i + 1][0] - p[i][0]) * d) / l, p[i][1] + ((p[i + 1][1] - p[i][1]) * d) / l]); d -= l; } return out; }

/** A face of the canopy `w` metres wide: black, a white border set with bulbs, and `inside` for the rest, in metres from the middle of its foot. */
const face = (w: number, P: XZ[], inside: (c: C, X: (x: number) => number, Y: (y: number) => number, s: number) => void): Draw => (c, W, H) => {
  const s = W / w, X = (x: number) => W / 2 + x * s, Y = (y: number) => H - y * s, n = 90, top = Array.from({ length: n + 1 }, (_, i): XZ => { const u = (i / n) * 2 - 1; return [(u * w) / 2, edge(P, u)]; });
  const line = (p: XZ[]) => p.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)))), round: XZ[] = [[-w / 2, 0], ...top, [w / 2, 0]];
  c.clearRect(0, 0, W, H); c.save(); c.beginPath(); line(round); c.closePath(); c.fillStyle = '#17161a'; c.fill(); c.clip();
  c.lineJoin = 'round'; c.strokeStyle = '#f1eee6'; c.lineWidth = 0.5 * s; c.beginPath(); line(round); c.stroke(); c.fillStyle = '#f1eee6'; c.fillRect(0, Y(0.42), W, 0.42 * s);
  inside(c, X, Y, s);
  const r = 0.04 * s; for (const [i, [x, y]] of along(top, 0.2).entries()) { const u = (x * 2) / w, m = (edge(P, u + 0.01) - edge(P, u - 0.01)) / (0.01 * w), l = Math.hypot(1, m), d = i % 2 ? 0.08 : 0.17; dot(c, X(x + (m * d) / l), Y(y - d / l), r); }
  for (const e of [1, -1]) for (const d of [0.08, 0.17]) for (let y = 0.5 + d; y < edge(P, 1) - 0.25; y += 0.2) dot(c, X(e * (w / 2 - d)), Y(y), r);
  for (const [j, y] of [0.13, 0.29].entries()) for (let x = -w / 2 + 0.1 + j * 0.09; x < w / 2; x += 0.18) dot(c, X(x), Y(y), r);
  c.restore();
};
/** White scroll with bulbs on it. */
const scroll = (c: C, X: (x: number) => number, Y: (y: number) => number, s: number, w: number, p: XZ[]) => { c.strokeStyle = '#f1eee6'; c.lineWidth = w * s; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)))); c.stroke(); for (const [x, y] of along(p, 0.17, 0.03)) dot(c, X(x), Y(y), 0.036 * s); };

/** Wide letters of the thirties: heavy stems, light bowls, a tube of red neon down the middle of every stroke. Width of each letter against its height, and its strokes: weight, then the way. */
const DECO: Record<string, [number, (c: C, w: number) => [number, () => void][]]> = {
  B: [0.98, (c, w) => [[0.2, () => { c.moveTo(0.13, 0); c.lineTo(0.13, 1); }], [0.13, () => { c.moveTo(0.1, 0.065); c.lineTo(w - 0.36, 0.065); c.ellipse(w - 0.36, 0.25, 0.24, 0.185, 0, -Q, Q); c.lineTo(0.1, 0.435); }], [0.15, () => { c.moveTo(0.1, 0.435); c.lineTo(w - 0.34, 0.435); c.ellipse(w - 0.34, 0.68, 0.27, 0.25, 0, -Q, Q); c.lineTo(0.1, 0.93); }]]],
  I: [0.3, (c) => [[0.2, () => { c.moveTo(0.15, 0); c.lineTo(0.15, 1); }]]],
  O: [1.3, (c, w) => [[0.18, () => c.ellipse(w / 2, 0.5, w / 2 - 0.09, 0.41, 0, 0, 7)]]],
  G: [1.2, (c, w) => [[0.18, () => c.ellipse(w / 2, 0.5, w / 2 - 0.09, 0.41, 0, -0.85, 0.75, true)], [0.13, () => { c.moveTo(w * 0.55, 0.56); c.lineTo(w - 0.12, 0.56); c.lineTo(w - 0.12, 0.88); }]]],
  R: [1.04, (c, w) => [[0.2, () => { c.moveTo(0.13, 0); c.lineTo(0.13, 1); }], [0.13, () => { c.moveTo(0.1, 0.065); c.lineTo(w - 0.4, 0.065); c.ellipse(w - 0.4, 0.29, 0.28, 0.225, 0, -Q, Q); c.lineTo(0.1, 0.515); }], [0.18, () => { c.moveTo(w * 0.42, 0.5); c.lineTo(w - 0.12, 1); }]]],
  A: [1.36, (c, w) => [[0.13, () => { c.moveTo(0.08, 1); c.lineTo(w * 0.47, 0.02); }], [0.21, () => { c.moveTo(w * 0.47, 0); c.lineTo(w - 0.12, 1); }], [0.1, () => { c.moveTo(0.3, 0.68); c.lineTo(w * 0.72, 0.68); }]]],
  P: [0.92, (c, w) => [[0.2, () => { c.moveTo(0.13, 0); c.lineTo(0.13, 1); }], [0.14, () => { c.moveTo(0.1, 0.07); c.lineTo(w - 0.38, 0.07); c.ellipse(w - 0.38, 0.32, 0.29, 0.25, 0, -Q, Q); c.lineTo(0.1, 0.57); }]]],
  H: [1.0, (c, w) => [[0.2, () => { c.moveTo(0.13, 0); c.lineTo(0.13, 1); }], [0.2, () => { c.moveTo(w - 0.13, 0); c.lineTo(w - 0.13, 1); }], [0.12, () => { c.moveTo(0.1, 0.52); c.lineTo(w - 0.1, 0.52); }]]],
};
function deco(c: C, t: string, x: number, y: number, w: number, h: number, night = false) {
  const gap = 0.3, all = [...t].reduce((n, q) => n + DECO[q][0], 0) + gap * (t.length - 1); let u = 0;
  c.save(); c.translate(x - w / 2, y); c.scale(w / all, h); c.lineCap = 'butt'; c.lineJoin = 'round';
  for (const q of t) { const [a, f] = DECO[q]; c.save(); c.translate(u, 0); const P = f(c, a), go = (k: number, e = 0) => { for (const [v, way] of P) { c.lineWidth = v * k + e; c.beginPath(); way(); c.stroke(); } }; c.strokeStyle = night ? '#a3170c' : '#f6f3ea'; go(1); c.strokeStyle = night ? '#ff7a55' : '#e0897a'; go(0, night ? 0.07 : 0.035); c.restore(); u += a + gap; }
  c.restore();
}

function canopy(k: Kit, p: Place) {
  const D = p.draw, w = 8.7, d = 3.1, y = 3.35, top = 2.62;
  p.box(d / 2, y + 0.86, AXIS, d, 1.72, w, BLACK); D.box(d / 2, y + 0.2, AXIS, d + 0.08, 0.42, w + 0.08, 0xf1eee6, 0, 'tb'); D.quad([0.1, y - 0.012, AXIS - w / 2], [d, y - 0.012, AXIS - w / 2], [d, y - 0.012, AXIS + w / 2], [0.1, y - 0.012, AXIS + w / 2], 0x6d6a64, M.LOUVER);
  // The crests stand up behind the artwork as thin black shapes, white along the edge.
  const crest = (l: number, P: XZ[]) => { const n = 28, T = 0.2, z = (i: number) => l / 2 - (l * i) / n, h = (i: number) => y + edge(P, (i / n) * 2 - 1) - 0.02; for (let i = 0; i < n; i++) { const a = z(i), b = z(i + 1), ha = h(i), hb = h(i + 1); D.quad([0, y + 1.7, a], [0, y + 1.7, b], [0, hb, b], [0, ha, a], BLACK); D.quad([-T, y + 1.7, b], [-T, y + 1.7, a], [-T, ha, a], [-T, hb, b], BLACK); D.quad([0.02, ha, a], [0.02, hb, b], [-T, hb, b], [-T, ha, a], 0xd9d5ca); } };
  p.frame(d, 0, AXIS); crest(w, LONG); for (const s of [1, -1]) { p.frame(d / 2, 0, AXIS + (s * w) / 2, -s * Q); crest(d, SHORT); } p.frame();
  const S: XZ[] = [[-3.62, 1.02], [-3.72, 0.86], [-3.58, 0.72], [-3.32, 0.74], [-3.08, 0.92], [-2.86, 1.18], [-2.62, 1.36], [-2.38, 1.36], [-2.28, 1.22]], C: XZ[] = [[-1.55, 1.52], [-1.15, 1.76], [-0.75, 1.88], [-0.42, 1.84], [-0.16, 1.68], [-0.09, 1.5], [-0.2, 1.38], [-0.34, 1.44]], flip = (q: XZ[]) => q.map(([a, b]): XZ => [-a, b]);
  p.board(w + 0.12, top, face(w + 0.12, LONG, (c, X, Y, s) => {
    for (const q of [S, C]) { scroll(c, X, Y, s, q === S ? 0.2 : 0.13, q); scroll(c, X, Y, s, q === S ? 0.2 : 0.13, flip(q)); }
    write(c, 'Victory Gardens', X(0), Y(1.2), 1.9 * s, 0.3 * s, '#f1eee6', { font: SERIF, weight: 400, italic: true }); deco(c, 'BIOGRAPH', X(0), Y(1.0), 5.0 * s, 0.52 * s);
  }), d + 0.08, y + top / 2, AXIS, { px: 112 });
  // After dark the name burns red. That is a second set of letters, which only shows then.
  const neon = panel(paint(760, 90, (c, W, V) => deco(c, 'BIOGRAPH', W / 2, V * 0.06, W * 0.98, V * 0.88, true)), 5.1, 0.6, 1), [nx, ny, nz] = p.world(d + 0.1, y + 0.735, AXIS); neon.position.set(nx - k.x, ny - k.y, nz - k.z); neon.rotation.y = p.a; neon.visible = false; k.extra.push(neon); k.each.push(() => { neon.visible = U.uNight.value > 0.3; });
  // To both sides the bill of July 1934, in loose black letters.
  for (const s of [1, -1]) p.board(d + 0.02, top, face(d + 0.02, SHORT, (c, X, Y, q) => {
    for (const e of [1, -1]) scroll(c, X, Y, q, 0.09, ([[0.42, 1.86], [0.38, 2.0], [0.22, 2.04], [0.1, 1.94], [0.06, 1.8]] as XZ[]).map(([a, b]): XZ => [a * e, b]));
    box(c, X(-d / 2 + 0.26), Y(1.74), (d - 0.52) * q, 1.26 * q, '#17161a'); glow(c, X(-d / 2 + 0.31), Y(1.69), (d - 0.62) * q, 1.16 * q, '#f3efe2'); for (let i = 1; i < 4; i++) box(c, X(-d / 2 + 0.31), Y(1.69 - i * 0.29), (d - 0.62) * q, 0.025 * q, '#b9b4a4');
    ['NOW SHOWING', 'MANHATTAN', 'MELODRAMA', 'COOLED BY ICED AIR'].forEach((t, i) => write(c, t, X(0), Y(1.545 - i * 0.29), (d - 0.9) * q, (i % 3 ? 0.21 : 0.15) * q, '#17161a', { weight: i % 3 ? 800 : 600 }));
  }), d / 2, y + top / 2, AXIS + s * (w / 2 + 0.08), { a: -s * Q, key: 'bio-side', px: 112 });
  // Bulbs all over the underside, rods and two floodlights above.
  const n = Math.round(w / 0.4), m = Math.round(d / 0.4); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = 0.15 + ((d - 0.2) * (j + 0.5)) / m, b = AXIS - w / 2 + (w * (i + 0.5)) / n, r = 0.05; D.quad([a - r, y - 0.05, b - r], [a + r, y - 0.05, b - r], [a + r, y - 0.05, b + r], [a - r, y - 0.05, b + r], BULB, M.SIGN); }
  for (const s of [1, -1]) { D.beam([0.2, 8.1, AXIS + s * 3.6], [d * 0.75, y + 1.75, AXIS + s * 3.3], 0.045, IRON); D.beam([0.3, 8.75, AXIS + s * 2.4], [1.35, 8.95, AXIS + s * 2.4], 0.07, IRON); D.beam([1.0, 8.88, AXIS + s * 2.4], [0.75, 8.0, AXIS + s * 2.4], 0.06, IRON); D.tube([[0.62, 7.9, AXIS + s * 2.4], [0.9, 7.68, AXIS + s * 2.4]], [0.12, 0.2], 10, IRON); }
}

// -------------------------------------------------------------- the front ----
/** Tall white niche with a gabled head. */
function niche(p: Place, z: number, w: number) {
  const D = p.draw; D.box(0.25, 5.95, z, 0.18, 2.6, w, CREAM, B, 'k'); D.quad([0.34, 7.25, z + w / 2], [0.34, 7.25, z - w / 2], [0.34, 7.68, z], [0.34, 7.68, z], CREAM, B); for (const s of [1, -1]) { D.beam([0.3, 7.25, z + s * (w / 2 + 0.05)], [0.3, 7.72, z], 0.13, 0xf7f3e8); D.box(0.29, 4.72, z + s * w * 0.36, 0.26, 0.34, 0.2, CREAM); } D.box(0.32, 4.95, z, 0.32, 0.16, w + 0.16, 0xf7f3e8);
  ring(D, 0.34, 5.15, z, w * 0.26, w * 0.09, 1.55, 0.06, 0xf7f3e8, 0, { n: 10 }); fill(D, 0.345, 6.52, z, w * 0.26, 0.18, 0xdcd4c2, 0, 8); D.box(0.36, 5.84, z, 0.03, 1.36, w * 0.52, GLASS, G, 'k'); D.box(0.38, 5.84, z, 0.02, 0.06, w * 0.5, BLACK, 0, 'k');
}
/** Black window frame with small panes. */
const panes = (p: Place, x: number, y: number, z: number, w: number, h: number, nx: number, ny: number, on = false) => { const D = p.draw; D.box(x, y + h / 2, z, 0.04, h, w, GLASS, on ? M.WINDOW : M.GLASS, 'k'); for (let i = 0; i <= nx; i++) D.box(x + 0.04, y + h / 2, z - w / 2 + (w * i) / nx, 0.05, h, i % nx ? 0.045 : 0.11, BLACK, 0, 'ktb'); for (let i = 0; i <= ny; i++) D.box(x + 0.04, y + (h * i) / ny, z, 0.05, i % ny ? 0.045 : 0.1, w, BLACK, 0, 'klr'); };

/** The Biograph: the south end of a long two-storey block of red brick, ten arched windows, white terra cotta, and the black canopy everybody knows from the newspapers of 1934. */
export function biograph(k: Kit) {
  const p = k.wall(-12.6, -729.1, 20.9, -697), D = p.draw, H = 8.5, len = L * 2;
  skin(p, -L, L, -0.4, H, RED, B, 0.16);
  // Cornice with a dark edge of tiles. Over the theatre a low gable of white brick stands on it.
  D.box(0.3, 8.72, 0, 0.6, 0.5, len + 0.3, CREAM, CUT, 'k'); D.box(0.42, 9.02, 0, 0.84, 0.18, len + 0.5, 0xf7f3e8, 0, 'k'); D.box(0.38, 9.15, 0, 0.9, 0.09, len + 0.5, 0x3d4144, 0, 'k');
  const N = 10, W = 8.5, rise = (t: number) => 0.48 + 0.42 * (1 - Math.abs(2 * t - 1)) ** 1.25;
  for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, y0 = 9.1, ya = y0 + rise(a), yb = y0 + rise(b), za = AXIS + W / 2 - W * a, zb = AXIS + W / 2 - W * b; D.quad([0.42, y0, za], [0.42, y0, zb], [0.42, yb, zb], [0.42, ya, za], CREAM, B); D.quad([0, y0, zb], [0, y0, za], [0, ya, za], [0, yb, zb], CREAM, B); D.quad([0.5, ya + 0.08, za], [0.5, yb + 0.08, zb], [-0.08, yb + 0.08, zb], [-0.08, ya + 0.08, za], 0x3d4144); D.quad([0.5, ya, za], [0.5, yb, zb], [0.5, yb + 0.08, zb], [0.5, ya + 0.08, za], 0x3d4144); }
  for (const s of [1, -1]) D.box(0.21, 9.34, AXIS + s * (W / 2), 0.5, 0.52, 0.12, CREAM, B);
  // The long part: arches in the brick, white piers between the windows, small round vents.
  const step = 2.874, z0 = at(15.34), z = (i: number) => z0 + step * i, r = 1.12, end = z(9) + step / 2;
  for (let i = 0; i < 10; i++) {
    const m = z(i), foot = 1.6, y = 4.77; ring(D, 0.14, y, m, r, 0.24, foot, 0.05, DARK, B, { n: 14, jambs: false }); fill(D, 0.18, y, m, r, foot, GLASS, i % 4 === 1 ? M.WINDOW : M.GLASS, 14); ring(D, 0.17, y, m, r - 0.13, 0.13, foot, 0.07, BLACK, 0, { n: 14 });
    for (const e of [0, 0.52, -0.52]) D.box(0.21, y + (e ? 1.15 : 1.25), m + e, 0.06, e ? 2.4 : 2.55, e ? 0.05 : 0.13, BLACK, 0, 'k'); for (const [e, t] of [[0.55, 0.05], [1.08, 0.05], [1.6, 0.13], [2.1, 0.05]]) D.box(0.21, y + e, m, 0.06, t, e > 2 ? 1.9 : 2.1, BLACK, 0, 'k');
  }
  for (let i = 0; i <= 10; i++) { const m = z(i) - step / 2; D.box(0.27, 5.65, m, 0.22, 1.76, 0.58, CREAM, B, 'k'); D.box(0.3, 6.5, m, 0.32, 0.24, 0.74, 0xf7f3e8, 0, 'k'); D.disc(0.175, 8.05, m, 0.15, 10, 0x3a3230); }
  const mid = (at(13.75) + end) / 2, l = end - at(13.75); D.box(0.25, 4.5, mid, 0.18, 0.56, l, CREAM, CUT, 'k'); D.box(0.31, 4.79, mid, 0.34, 0.12, l + 0.1, 0xf7f3e8, 0, 'k'); D.box(0.33, 4.04, 0, 0.42, 0.4, len + 0.2, CREAM, CUT, 'k'); D.box(0.4, 4.27, 0, 0.56, 0.1, len + 0.3, 0xf7f3e8, 0, 'k'); D.box(0.23, 3.57, (at(14.2) + L) / 2, 0.16, 0.5, L - at(14.2), CREAM, CUT, 'k'); D.box(0.2, 3.56, at(1.45), 0.1, 0.18, 2.9, CREAM, 0, 'k');
  niche(p, at(1.95), 1.45); niche(p, at(12.55), 1.45); niche(p, at(44.95), 0.95);
  // The theatre's own window: an arch over three lights in a white frame with garlands.
  const A = AXIS; D.box(0.25, 6.62, A, 0.2, 0.86, 6.7, CREAM, CUT, 'k'); D.box(0.36, 7.1, A, 0.44, 0.16, 6.95, 0xf7f3e8, 0, 'k'); D.box(0.38, 6.24, A, 0.12, 0.1, 6.7, 0xf7f3e8, 0, 'k'); for (const e of [3.13, 1.72, -1.72, -3.13]) { D.box(0.3, 5.1, A + e, 0.3, 2.2, 0.46, CREAM, B, 'k'); D.box(0.42, 6.66, A + e, 0.12, 0.8, 0.46, 0xf7f3e8, 0, 'k'); }
  for (const e of [-1.05, -0.35, 0.35, 1.05, 2.42, -2.42]) for (let i = 0; i < 5; i++) { const u = (i - 2) / 2; D.box(0.37, 6.72 - (1 - u * u) * 0.17, A + e + u * 0.27, 0.05, 0.09, 0.12, 0xfbf8ef, 0, 'k'); }
  panes(p, 0.2, 4.2, A, 2.95, 1.95, 6, 3, true); for (const s of [1, -1]) panes(p, 0.2, 4.2, A + s * 2.42, 0.95, 1.95, 3, 3);
  ring(D, 0.14, 7.12, A, 1.3, 0.42, 0, 0.22, CREAM, CUT, { n: 16, jambs: false }); ring(D, 0.3, 7.12, A, 1.62, 0.12, 0, 0.12, 0xf7f3e8, 0, { n: 16, jambs: false }); fill(D, 0.2, 7.12, A, 1.3, 0.06, GLASS, M.GLASS, 16); for (const q of [1.18, 0.62]) ring(D, 0.2, 7.12, A, q, q > 1 ? 0.12 : 0.06, 0, 0.06, BLACK, 0, { n: 14, jambs: false }); for (let i = 1; i < 8; i++) { const a = (Math.PI * i) / 8, f = i % 2 ? 0.66 : 0.1; D.beam([0.24, 7.14 + Math.sin(a) * f, A + Math.cos(a) * f], [0.24, 7.14 + Math.sin(a) * 1.22, A + Math.cos(a) * 1.22], i % 2 ? 0.045 : 0.08, BLACK); }
  // Five shops with red awnings, brick piers with a white stripe between them.
  D.box(0.19, 1.45, (at(14.2) + L) / 2, 0.06, 3.8, L - at(14.2), 0x1c1b1b, 0, 'kb'); for (let i = 0; i < 5; i++) p.board(5.84, 3.3, front(i % 2 ? 'wwdw' : 'wdww', { wall: '#1c1b1b', frame: '#121212', base: '#1a1918' }), 0.235, 1.65, at(17.55 + i * 6.3), { px: 66, key: `bio-shop${i % 2}` });
  for (let i = 0; i < 6; i++) { const m = at(14.4 + i * 6.3); D.box(0.27, 1.5, m, 0.16, 3.8, 0.46, RED, B, 'k'); D.box(0.36, 1.75, m, 0.03, 2.4, 0.12, CREAM, 0, 'k'); }
  for (let i = 0; i < 5; i++) { const T = p.thin, a = at(14.75 + i * 6.3), b = Math.min(L - 0.1, a + 5.6), c = 0xc8382a; T.quad([0.3, 3.4, b], [1.45, 2.5, b], [1.45, 2.5, a], [0.3, 3.4, a], c, M.FABRIC); T.quad([1.45, 2.26, b], [1.45, 2.26, a], [1.45, 2.5, a], [1.45, 2.5, b], c, M.FABRIC); for (const e of [a, b]) T.quad([0.3, 3.4, e], [0.3, 2.5, e], [1.45, 2.5, e], [1.45, 2.5, e], c, M.FABRIC); }
  panes(p, 0.2, 0.55, at(12.9), 1.9, 2.3, 2, 1); D.box(0.2, 0.15, at(12.8), 0.12, 0.8, 2.8, 0x1c1b1b, G, 'kb');
  // The way in: black glass edged with aluminum, TODAY over both poster cases, and a ticket booth in the middle.
  D.box(0.13, 1.6, A, 0.26, 4.0, 8.45, BLACK, G, 'kb'); const alu = 0xb9bcbd;
  p.board(6.2, 3.3, (c, w, h) => { box(c, 0, 0, w, h, '#17161a'); const n = 5, u = w / n; for (let i = 0; i < n; i++) { lamplight(c, u * i + 4, h * 0.05, u - 8, h * 0.24, '#5b625c'); lamplight(c, u * i + u * 0.14, h * 0.37, u * 0.72, h * 0.52, '#33393b'); box(c, u * i + u * 0.76, h * 0.58, u * 0.05, h * 0.18, '#c9b27a'); } for (const [t, e] of [['BIOGRAPH', 0.2], ['THEATER', 0.8]] as [string, number][]) write(c, t, w * e, h * 0.17, w * 0.34, h * 0.12, '#17161a', { font: SERIF, weight: 700 }); box(c, 0, h * 0.32, w, h * 0.018, '#b9bcbd'); }, 0.275, 1.65, A, { px: 72 });
  for (const s of [1, -1]) { const m = A + s * 3.68; D.box(0.32, 1.65, m, 0.24, 3.9, 1.06, BLACK, G, 'kb'); for (const e of [0.53, -0.53]) D.box(0.45, 1.65, m + e, 0.04, 3.9, 0.04, alu, G, 'k'); for (const e of [2.62, 2.7, 2.78]) D.box(0.46, e, m, 0.05, 0.03, 1.1, alu, G, 'k'); p.board(0.8, 0.26, (c, w, h) => { box(c, 0, 0, w, h, '#17161a'); write(c, 'TODAY', w / 2, h / 2, w * 0.9, h * 0.8, '#f1eee6', { lit: true, stretch: 1.2 }); }, 0.45, 2.95, m, { px: 110, key: 'bio-today' }); p.board(0.82, 1.42, (c, w, h) => { box(c, 0, 0, w, h, '#b9bcbd'); glow(c, w * 0.06, h * 0.035, w * 0.88, h * 0.93, '#efe8d8'); box(c, w * 0.12, h * 0.07, w * 0.76, h * 0.6, s > 0 ? '#1f4f78' : '#8c2f3c'); c.fillStyle = '#e8c9a0'; for (const e of [0.36, 0.64]) { c.beginPath(); c.arc(w * e, h * 0.32, w * 0.11, 0, 7); c.fill(); c.beginPath(); c.ellipse(w * e, h * 0.63, w * 0.19, h * 0.16, 0, Math.PI, 0); c.fill(); } box(c, w * 0.12, h * 0.63, w * 0.76, h * 0.08, '#efe8d8'); for (const [e, t] of [[0.76, s > 0 ? 'TWO FRIENDS' : 'ONE EVENING'], [0.85, s > 0 ? 'one of them a crook' : 'ends at 10.30']] as [number, string][]) write(c, t, w / 2, h * e, w * 0.74, h * 0.06, '#2b2826', { weight: 700 }); }, 0.45, 1.62, m, { px: 120, key: `bio-p${s}` }); }
  p.box(1.35, 0.55, A, 1.1, 1.4, 1.5, BLACK, G, 'b'); p.box(1.35, 1.85, A, 1.0, 1.2, 1.4, 0x2a2c2e, G); for (const s of [1, -1]) for (const x of [0.82, 1.88]) D.box(x, 1.2, A + s * 0.74, 0.05, 2.5, 0.05, alu, G); D.box(1.35, 2.52, A, 1.25, 0.2, 1.65, 0xd9d5ca); for (let i = 0; i < 8; i++) D.box(1.99, 2.52, A - 0.72 + i * 0.205, 0.05, 0.08, 0.08, BULB, M.SIGN);
  p.board(1.3, 1.1, (c, w, h) => { lamplight(c, 0, 0, w, h, '#6b7472'); box(c, w * 0.48, 0, w * 0.04, h, '#b9bcbd'); write(c, 'TICKETS', w * 0.24, h * 0.2, w * 0.4, h * 0.14, '#1f3b2c', { font: SERIF, weight: 700 }); write(c, 'One each', w * 0.24, h * 0.42, w * 0.34, h * 0.11, '#1f3b2c', { font: SERIF, weight: 700 }); write(c, 'Next show', w * 0.76, h * 0.2, w * 0.38, h * 0.12, '#1f3b2c', { font: SERIF, weight: 700 }); write(c, '8.30', w * 0.76, h * 0.42, w * 0.3, h * 0.17, '#1f3b2c', { font: SERIF, weight: 700 }); c.fillStyle = '#17161a'; for (const e of [0.24, 0.76]) { c.beginPath(); c.arc(w * e, h * 0.98, w * 0.1, Math.PI, 0); c.fill(); } }, 1.87, 1.85, A, { px: 130 });
  canopy(k, p);
  // Black door by the corner, and a small plate.
  D.box(0.19, 1.05, at(1.76), 0.1, 2.75, 2.1, 0x101012, 0, 'kb'); for (const e of [0, 1.02, -1.02]) D.box(0.25, 1.05, at(1.76) + e, 0.04, 2.7, 0.06, 0x3a3b3d, 0, 'k'); D.box(0.27, 1.1, at(1.56), 0.05, 0.4, 0.04, 0xc9b27a, G);
  p.board(0.6, 0.44, (c, a, b) => { box(c, 0, 0, a, b, '#4a3a22'); box(c, 4, 4, a - 8, b - 8, '#5e4a2c'); ['JULY 22, 1934', 'John Dillinger saw', 'the film to the end.', 'The alley is to the right.'].forEach((t, i) => write(c, t, a / 2, b * (0.2 + i * 0.21), a * 0.86, b * (i ? 0.13 : 0.16), '#ecd9a4', { font: SERIF, weight: 700 })); }, 0.18, 1.55, at(0.36), { px: 300 });
  // Round the corner, along the alley, it is common brick.
  const q = k.wall(20.9, -697, 31.3, -707.7, p.y); skin(q, -7.4, 7.6, -0.4, 9.0, 0x97785f, B, 0.1); q.draw.box(0.1, 9.05, 0.1, 0.4, 0.2, 15, 0xb9ad98);
}
