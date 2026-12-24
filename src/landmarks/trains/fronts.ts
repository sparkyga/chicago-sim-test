import { M } from '../../game/art';
import type { Kit } from './kit';
import type { Station } from './station';

/** Street fronts of single stations, set before the plain wall of the station house, after photos. */
interface Front { /** Floor, face of the wall, the way it looks, its middle, width and height, half the width of the doors. */ G: number; fx: number; f: number; zc: number; W: number; h: number; half: number; trim: number }
/** An eye laid in small tiles round a tapered column: lid, white, and rings of the iris, each a little before the last. */
function eye(B: Kit, x: number, G: number, z: number, y: number, s: number, f: number) {
  const r = (h: number) => 0.42 + h * 0.045, at = (u: number, h: number, e: number) => { const R = r(h) + e, a = u / r(y); return [x + f * Math.cos(a) * R, G + h, z + Math.sin(a) * R]; };
  const lens = (w: number, tall: (t: number) => number, c: number, e: number, n: number) => { for (let i = 0; i < n; i++) { const a = -1 + (2 * i) / n, b = -1 + (2 * (i + 1)) / n, p = [at(b * w, y - tall(b), e), at(a * w, y - tall(a), e), at(a * w, y + tall(a), e), at(b * w, y + tall(b), e)]; if (f < 0) p.reverse(); B.draw.quad(p[0], p[1], p[2], p[3], c, M.SIGN); } };
  const lid = (h: number) => (t: number) => h * Math.cos((t * Math.PI) / 2), round = (R: number) => (t: number) => R * Math.sqrt(Math.max(0, 1 - t * t));
  lens(0.42 * s, lid(0.25 * s), 0x4d3b2c, 0.006, 8); lens(0.36 * s, lid(0.2 * s), 0xb9cbd6, 0.012, 8);
  for (const [R, c, e, n] of [[0.2, 0x3f5f45, 0.018, 6], [0.155, 0x8a4a2e, 0.024, 5], [0.11, 0x2f6f8a, 0.03, 4], [0.066, 0xc98a3a, 0.036, 4]]) lens(R * s, round(R * s), c, e, n);
}
/** Draws what belongs before the wall. Says how far out the name hangs and, if it is not the usual one, its width, its height as a share of that, and how high. */
export function dress(st: Station, B: Kit, { G, fx, f, zc, W, h, half, trim }: Front): { out: number; wide?: number; tall?: number; y?: number } {
  const D = B.draw, X = (d: number) => fx + f * d, brick = 0x8a5348;
  /** Flat roof over the doors on two rods. */
  const porch = (w: number, c: number) => { D.box(X(0.95), G + 2.86, zc, 1.9, 0.14, w, c); D.box(X(0.95), G + 2.77, zc, 1.5, 0.04, w - 0.6, 0xf6efdd, M.LAMP, 't'); for (const e of [1, -1]) D.beam([X(0.1), G + 3.8, zc + e * (w / 2 - 0.15)], [X(1.7), G + 2.93, zc + e * (w / 2 - 0.15)], 0.05, st.style.beam); };
  switch (st.plan.id) {
    case 'southport': {
      // A portal of dark red brick round the white doors, white panels left and right, tubs of brick; and two of the ochre columns that carry the L, with their curved braces.
      for (const e of [1, -1]) { B.box(X(0.22), G + 1.4, zc + e * (half + 0.37), 0.44, 2.8, 0.7, brick, M.BRICK, 'b'); D.box(X(0.1), G + 3.08, zc + e * (W / 2 + half + 0.72) / 2, 0.22, 0.56, W / 2 - half - 0.72, trim); D.box(X(0.03), G + 0.17, zc + e * (W / 2 + half + 0.72) / 2, 0.34, 0.5, W / 2 - half - 0.72, brick, M.BRICK, 'b'); }
      D.box(X(0.22), G + 3.4, zc, 0.44, 1.3, half * 2 + 1.44, brick, M.BRICK); D.box(X(0.24), G + 4.08, zc, 0.52, 0.1, half * 2 + 1.52, trim);
      for (const e of [1, -1]) { const z = zc + e * (W / 2 - 0.55), x = X(0.66); B.box(x, G + 0.32, z, 0.76, 0.76, 0.9, brick, M.BRICK, 'b'); D.box(x, G + 0.72, z, 0.84, 0.08, 0.98, trim); for (let i = 0; i < 5; i++) D.ball(x + ((i * 7) % 3 - 1) * 0.17, G + 0.92 + (i % 2) * 0.12, z - 0.3 + i * 0.15, 0.2, 0.24, 0.2, 5, i % 2 ? 0x5f8a43 : 0x4f7a3c, M.FOLIAGE); }
      const p = st.plan.plats[0], x = X(3.1), top = st.height(p, x, st.span(p, x)[0]) - 2.2, och = 0xc58a3f, dk = 0xa8722f, s = 3.7;
      for (const e of [1, -1]) { const z = zc + e * s; D.box(x, (G + top) / 2, z, 0.12, top - G, 0.4, och, 0, 'tb'); for (const d of [0.19, -0.19]) D.box(x + d, (G + top) / 2, z, 0.05, top - G, 0.44, dk, 0, 'tb'); D.box(x, G + 0.12, z, 0.62, 0.24, 0.62, dk, 0, 'b'); B.post(x, z, 0.28, G, top); for (let i = 0; i < 6; i++) { const a = (Math.PI / 2) * (i / 6), b = (Math.PI / 2) * ((i + 1) / 6), q = (t: number) => [x, top - 1.7 + Math.sin(t) * 1.7, z - e * (0.2 + (1 - Math.cos(t)) * 1.7)]; D.beam(q(a), q(b), 0.2, och); } }
      D.box(x, top + 0.2, zc, 0.36, 0.46, s * 2 + 0.9, och); for (const y of [0, 0.42]) D.box(x, top + y, zc, 0.52, 0.05, s * 2 + 0.9, dk);
      // A pale ceiling between the portal and the columns, with lamps in it.
      { const y = G + 4.24, y2 = Math.min(top - 0.1, G + 4.5), a = X(0.4), b = X(2.86), w = W / 2 + 0.1; D.quad([a, y, zc - w], [b, y2, zc - w], [b, y2, zc + w], [a, y, zc + w], 0xe9e5d9, M.BOARDS, true); for (const z of [-2.2, 0, 2.2]) D.box((a + b) / 2, (y + y2) / 2 - 0.05, zc + z, 0.9, 0.06, 0.2, 0xf6efdd, M.LAMP, 't'); }
      return { out: 0.44, wide: 4.4, y: 3.42 };
    }
    case 'paulina': for (const e of [1, -1]) B.box(X(0.16), G + 1.9, zc + e * (W / 2 - 0.2), 0.5, 4, 0.7, brick, M.BRICK, 'b'); D.box(X(0.1), G + 3.62, zc, 0.36, 0.5, W - 0.9, trim); porch(6.7, 0xe9eae6); return { out: 0.2, wide: 5.6, y: 3.6 };
    case 'addison-brown': case 'irving-park': D.box(X(0.1), G + 3.62, zc, 0.36, 0.5, W + 0.3, trim); porch(6.5, 0xe9eae6); return { out: 0.2, wide: 5.4, y: 3.62 };
    case 'addison-red': porch(6.1, 0xf0f0ec); D.box(X(0.1), G + 3.66, zc, 0.4, 0.62, W + 0.3, 0xc3c8c6); D.box(X(0.32), G + 3.3, zc, 0.06, 0.12, W + 0.3, 0xc60c30); return { out: 0.22, wide: 5, y: 3.68 };
    case 'belmont': {
      // A band of brushed steel over the whole front, light beams behind it, white tapered columns that watch the street with eyes of small tiles.
      D.box(X(0.3), G + 3.62, zc, 0.6, 1.02, W + 0.7, 0x98a1a4, M.GLOSS); D.box(X(0.32), G + 3.08, zc, 0.7, 0.07, W + 0.8, 0x8d9699); for (let i = 0; i < 9; i++) D.box(X(-1.6), G + 4.35, zc - W / 2 + 1.2 + (i * (W - 2.4)) / 8, 5.6, 0.36, 0.2, 0xb9c0c2);
      for (const e of [1, -1]) { const z = zc + e * (half + 3.4), x = X(1.15); D.cyl(x, z, G, G + 3.1, 0.42, 0.56, 14, 0xf1f0ea, 0, false); D.cyl(x, z, G, G + 0.12, 0.48, 0.46, 10, 0x8d9699, 0, false); B.post(x, z, 0.52, G, G + 3.1); for (const [y, s] of [[0.72, 1.05], [1.5, 1.2], [2.38, 1.38]]) eye(B, x, G, z, y, s, f); }
      return { out: 0.52, wide: 11.6, tall: 0.074, y: 3.64 };
    }
    case 'sheridan': {
      // Cream terra cotta from 1930: flat pillars, round hoods over the windows, a cornice with teeth, the name in lights.
      const n = 8, w = W / n; for (let i = 0; i <= n; i++) { const z = zc - W / 2 + w * i; if (Math.abs(z - zc) < half) continue; D.box(X(0.13), G + 1.75, z, 0.3, 3.5, 0.42, 0xe9dcc0, M.STONE, 'b'); D.box(X(0.16), G + 3.1, z, 0.38, 0.2, 0.56, trim); D.ball(X(0.3), G + 2.82, z, 0.09, 0.13, 0.13, 7, trim); }
      for (let i = 0; i < n; i++) { const z = zc - W / 2 + w * (i + 0.5); if (Math.abs(z - zc) < half + 0.6) continue; for (let j = 0; j < 7; j++) { const a = (Math.PI * j) / 7, b = (Math.PI * (j + 1)) / 7, q = (t: number, r: number) => [X(0.16), G + 2.3 + Math.sin(t) * r * 0.62, z + Math.cos(t) * r]; D.quad(q(a, 0.82), q(a, 1.02), q(b, 1.02), q(b, 0.82), trim, 0, true); } D.box(X(0.17), G + 2.92, z, 0.14, 0.24, 0.2, trim); }
      D.box(X(0.2), G + h + 0.2, zc, 0.6, 0.5, W + 0.6, 0xe9dcc0, M.STONE); D.box(X(0.28), G + h + 0.5, zc, 0.86, 0.14, W + 0.9, trim); for (let i = 0; i < Math.round(W / 0.42); i++) D.box(X(0.42), G + h - 0.1, zc - W / 2 + 0.42 * (i + 0.5), 0.2, 0.18, 0.2, trim); porch(8.3, 0x2a2623);
      return { out: 0.5, wide: 7.4, y: h + 0.62 };
    }
  }
  return { out: 0 };
}
