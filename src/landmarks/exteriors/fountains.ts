import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { bush, dice, flowers, lump, twigs } from './bloomingdale/garden';
import { acorn, bin } from './bloomingdale/props';
import { box, SERIF, warm, write, type Kit, type Place } from './kit';
import type { XZ } from './roofs';

/** The fountains of the west side: the iron one in Wicker Park, the bowl at the Polish Triangle, and the bronze on Augusta Boulevard.
 *  All three measured in photographs or, where there are none, built after descriptions. */
const G = M.GLOSS, CUT = M.CONCRETE, T = Math.PI * 2, IRON = 0x25292b, WATER = 0xa6c6ba;

/** A turned shape round (x, z), given from the bottom up as [radius, height]. `lobe` changes the radius on the way round, for flutes and scallops. */
function turned(D: Shape, x: number, z: number, prof: number[][], n: number, color: number | ((i: number, k: number) => number), code = 0, lobe?: (a: number, i: number) => number, a0 = 0) {
  const P = (i: number, k: number) => { const a = a0 + (k / n) * T, r = prof[i][0] * (lobe ? lobe(a, i) : 1); return [x + Math.cos(a) * r, prof[i][1], z + Math.sin(a) * r]; };
  for (let i = 0; i + 1 < prof.length; i++) for (let k = 0; k < n; k++) D.quad(P(i, k + 1), P(i, k), P(i + 1, k), P(i + 1, k + 1), typeof color === 'number' ? color : color(i, k), code);
}
/** The rim of a basin along a closed outline that runs like the hands of a clock seen from above. The profile goes from the ground over the top
 *  and down to the water, as [metres outward, height]. It holds, and one can sit and stand on it. */
function rim(p: Place, line: XZ[], prof: number[][], color: (i: number, k: number) => number, code: number) {
  const D = p.draw, n = line.length, out = line.map((_, i): XZ => { const a = line[(i + n - 1) % n], b = line[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
  const P = (i: number, k: number) => { const q = k % n; return [line[q][0] + out[q][0] * prof[i][0], prof[i][1], line[q][1] + out[q][1] * prof[i][0]]; };
  for (let i = 0; i + 1 < prof.length; i++) for (let k = 0; k < n; k++) D.quad(P(i, k + 1), P(i, k), P(i + 1, k), P(i + 1, k + 1), color(i, k), code);
  const lo = Math.min(...prof.map((q) => q[0])), top = Math.max(...prof.map((q) => q[1])), at = (k: number, o: number): XZ => { const q = k % n; return [line[q][0] + out[q][0] * o, line[q][1] + out[q][1] * o]; };
  for (let k = 0; k < n; k++) p.block([at(k, lo), at(k + 1, lo), at(k + 1, 0.05), at(k, 0.05)], -0.3, top);
  return (o: number) => line.map((_, k) => at(k, o));
}
/** Water, or the dry floor in winter, inside an outline round the middle. */
function pool(D: Shape, line: XZ[], y: number, dry: number, on: boolean, color = WATER) { const h = on ? y : dry; line.forEach((a, i) => { const b = line[(i + 1) % line.length]; D.quad([0, h, 0], [0, h, 0], [b[0], h, b[1]], [a[0], h, a[1]], on ? color : 0xa8a196, on ? M.POOL : CUT); }); }
/** Water that falls from [r, y] to [r, y] in a direction, seen from both sides. */
function fall(p: Place, a: number, r0: number, y0: number, r1: number, y1: number, w: number, rise = 0) {
  const c = Math.cos(a), s = Math.sin(a), n = 6; p.thin.tube(Array.from({ length: n + 1 }, (_, i) => { const t = i / n, r = r0 + (r1 - r0) * t; return [c * r, y0 + (y1 - y0) * t * (rise ? 1 : 0.35 + 0.65 * t) + rise * 4 * t * (1 - t), s * r]; }), Array.from({ length: n + 1 }, (_, i) => w * (0.8 + i * 0.1)), 4, 0xe4f1f2, G, false);
}
const ring = (r: number, n: number): XZ[] => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * T) * r, Math.sin((i / n) * T) * r]);

/** Bench of grey slats on black iron, facing its +x. */
function slats(p: Place, x: number, z: number, a: number, w = 2) {
  p.frame(x, p.under(x, z), z, a); const D = p.draw, wood = 0xa39e92;
  for (const s of [w / 2 - 0.12, 0, 0.12 - w / 2]) { D.beam([0.22, 0, s], [0.18, 0.42, s], 0.045, IRON, 0); D.beam([-0.26, 0, s], [-0.2, 0.42, s], 0.045, IRON, 0); D.beam([-0.2, 0.4, s], [-0.36, 0.88, s], 0.045, IRON, 0); D.beam([-0.22, 0.42, s], [0.22, 0.42, s], 0.045, IRON, 0); D.tube([[-0.24, 0.62, s], [0.06, 0.66, s], [0.24, 0.6, s], [0.22, 0.44, s]], [0.02, 0.022, 0.022, 0.02], 5, IRON, 0); }
  for (let i = 0; i < 4; i++) D.box(-0.15 + i * 0.12, 0.455, 0, 0.095, 0.035, w, wood, M.BOARDS); for (let i = 0; i < 4; i++) D.box(-0.225 - i * 0.034, 0.54 + i * 0.105, 0, 0.03, 0.085, w, wood, M.BOARDS);
  p.bump(-0.34, 0.24, -w / 2, w / 2, 0, 0.47).seat(w, 0.47, [w / 4 - 0.03, 0.03 - w / 4]); p.frame();
}
/** Urn on a foot, `h` high, planted. */
function urn(p: Place, x: number, y: number, z: number, h: number, color: number, on: boolean, seed: number) {
  const D = p.draw, k = h / 0.75; turned(D, x, z, [[0.17, 0], [0.17, 0.05], [0.07, 0.11], [0.06, 0.19], [0.15, 0.28], [0.24, 0.42], [0.26, 0.58], [0.21, 0.65], [0.3, 0.75], [0.24, 0.73]].map(([r, t]) => [r * k, y + t * k]), 12, color);
  const r = dice(seed); D.cyl(x, z, y + h - 0.06, y + h - 0.03, 0.24 * k, 0.24 * k, 10, 0x4f4338); if (on) { for (let i = 0; i < 3; i++) lump(D, x + Math.cos(i * 2.1) * 0.12, y + h - 0.06, z + Math.sin(i * 2.1) * 0.12, 0.19, 0.24 + r() * 0.08, r, i % 2 ? 0x5f7f3e : 0x6d8a48, M.IVY); for (let i = 0; i < 11; i++) { const a = i * 2.4, q = 0.06 + (i % 4) * 0.055; D.ball(x + Math.cos(a) * q, y + h + 0.24 - q * 0.45 + r() * 0.05, z + Math.sin(a) * q, 0.042, 0.036, 0.042, 5, i % 3 ? 0xf0c63c : 0xf4f0e2); } } else twigs(D, x, y + h - 0.02, z, 0.35, r);
}

/** The fountain of Wicker Park: the granite basin of 1895, a wide ring with a small bay on four corners, and in it the iron piece that was cast
 *  again from the old molds a century later, two bowls on a slender stem. Round it a paved ring with benches, urns and beds. */
export function gurgoyle(k: Kit) {
  const p = k.at(-2217.6, 1366.2), D = p.draw, on = warm(), R = 5.2, C = R + 0.02, q = 0.98, d = Math.acos((R * R + C * C - q * q) / (2 * R * C)), f = Math.atan2(R * Math.sin(d), R * Math.cos(d) - C);
  const line: XZ[] = []; for (let i = 0; i < 4; i++) { const m = T / 8 + (i * T) / 4; for (let j = 0; j <= 7; j++) { const a = m - f + (2 * f * j) / 7; line.push([Math.cos(m) * C + Math.cos(a) * q, Math.sin(m) * C + Math.sin(a) * q]); } for (let j = 1; j < 9; j++) { const a = m + d + ((T / 4 - 2 * d) * j) / 9; line.push([Math.cos(a) * R, Math.sin(a) * R]); } }
  const inner = rim(p, line, [[0.05, -0.3], [0.05, 0.09], [0, 0.13], [0, 0.27], [0.06, 0.3], [0.12, 0.37], [0.12, 0.45], [0.06, 0.53], [-0.06, 0.57], [-0.28, 0.57], [-0.38, 0.53], [-0.43, 0.45], [-0.44, 0.1]], (i, j) => (i > 3 ? (Math.floor(j / 4) % 2 ? 0xded6c8 : 0xd9d1c2) : 0xcbc2b3), M.STONE);
  pool(D, inner(-0.42), 0.43, 0.1, on);
  // Shells of stone in the bays, each under an urn.
  for (let i = 0; i < 4; i++) { const m = T / 8 + (i * T) / 4, x = Math.cos(m) * C, z = Math.sin(m) * C; turned(D, x, z, [[0.4, 0.05], [0.42, 0.5], [0.4, 0.72], [0.32, 0.9], [0.2, 0.99], [0.17, 1.01]], 32, 0xbfb19d, CUT, (a, j) => 1 - (j > 0 && j < 4 ? 0.07 * Math.abs(Math.sin(a * 8)) : 0)); D.ball(x + Math.cos(m) * 0.42, 0.72, z + Math.sin(m) * 0.42, 0.07, 0.09, 0.07, 6, IRON, 0); urn(p, x, 1, z, 0.78, IRON, on, i * 31 + 5); p.post(x, z, 0.42, -0.2, 1); p.post(x, z, 0.3, 0.9, 1.8); }
  // The iron, from the water up. The heads on the sides are the ones it is named for.
  D.cyl(0, 0, 0, 0.5, 0.6, 0.56, 12, 0xb9a99a, M.STONE); turned(D, 0, 0, [[0.47, 0.5], [0.47, 0.62], [0.4, 0.67], [0.34, 0.74], [0.35, 0.98], [0.29, 1.14], [0.23, 1.2]], 8, IRON, 0, undefined, T / 16);
  for (let i = 0; i < 4; i++) { const a = (i * T) / 4; D.ball(Math.cos(a) * 0.36, 0.88, Math.sin(a) * 0.36, 0.12, 0.15, 0.12, 7, IRON, 0); D.tube([[Math.cos(a + T / 8) * 0.44, 0.66, Math.sin(a + T / 8) * 0.44], [Math.cos(a + T / 8) * 0.42, 0.86, Math.sin(a + T / 8) * 0.42], [Math.cos(a + T / 8) * 0.3, 1.04, Math.sin(a + T / 8) * 0.3]], [0.07, 0.055, 0.03], 6, IRON, 0); }
  turned(D, 0, 0, [[0.23, 1.2], [0.16, 1.26], [0.19, 1.38], [0.21, 1.54], [0.17, 1.7], [0.11, 1.88], [0.13, 1.98], [0.25, 2.06]], 14, IRON, 0, (a, i) => (i > 1 && i < 5 ? 1 + 0.07 * Math.cos(a * 7) : 1));
  turned(D, 0, 0, [[0.25, 2.06], [0.56, 2.12], [0.82, 2.2], [0.88, 2.25], [0.88, 2.42], [0.97, 2.46], [0.95, 2.49], [0.85, 2.47]], 32, IRON, 0, (a, i) => (i === 1 || i === 2 ? 1 - 0.05 * Math.abs(Math.sin(a * 8)) : i > 4 ? 1 + 0.02 * Math.cos(a * 16) : 1)); pool(D, ring(0.86, 20), 2.455, 2.4, on); for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * T; D.ball(Math.cos(a) * 0.9, 2.34, Math.sin(a) * 0.9, 0.06, 0.07, 0.06, 6, IRON, 0); }
  turned(D, 0, 0, [[0.17, 2.42], [0.16, 2.54], [0.09, 2.6], [0.13, 2.78], [0.14, 2.92], [0.07, 3.12], [0.07, 3.22], [0.15, 3.28]], 12, IRON, 0); turned(D, 0, 0, [[0.15, 3.28], [0.32, 3.34], [0.45, 3.41], [0.49, 3.46], [0.42, 3.46], [0.25, 3.44], [0.21, 3.53], [0.1, 3.59], [0, 3.61]], 20, IRON, 0, (a, i) => (i === 2 || i === 3 ? 1 + 0.03 * Math.cos(a * 10) : 1));
  for (const [a, h, l] of [[0.6, 0.62, 0.22], [2.5, 0.72, -0.1], [4.4, 0.5, 0.26]]) { const c = Math.cos(a), s = Math.sin(a); D.tube([[0, 3.56, 0], [c * l * 0.3, 3.56 + h * 0.6, s * l * 0.3], [c * l, 3.56 + h, s * l]], [0.016, 0.013, 0.01], 5, IRON, 0); D.quad([c * l, 3.5 + h, s * l], [c * (l + 0.1), 3.52 + h, s * (l + 0.1)], [c * (l + 0.13), 3.7 + h, s * (l + 0.13)], [c * (l + 0.01), 3.68 + h, s * (l + 0.01)], IRON, 0, true); }
  p.post(0, 0, 0.58, 0, 2.05); p.post(0, 0, 0.95, 2.05, 2.5); p.post(0, 0, 0.45, 2.5, 3.6);
  if (on) { for (let i = 0; i < 12; i++) fall(p, ((i + 0.5) / 12) * T, 0.96, 2.36, 1.42, 0.44, 0.012); for (let i = 0; i < 9; i++) fall(p, (i / 9) * T, 0.49, 3.45, 0.66, 2.46, 0.008); for (let i = 0; i < 4; i++) fall(p, (i * T) / 4, 0.46, 0.9, 1, 0.44, 0.016); }
  // Pavement from the basin to the lawn, with the joint of an older step in it.
  const n = 48, V = (r: number, i: number, up = 0.035) => { const a = (i / n) * T, x = Math.cos(a) * r, z = Math.sin(a) * r; return [x, p.under(x, z) + up, z]; };
  for (const [a, b, c] of [[4.9, 6.9, 0xc3bcad], [6.95, 8.5, 0xbbb4a5], [6.9, 6.95, 0x7d776b]]) for (let i = 0; i < n; i++) D.quad(V(b, i + 1), V(b, i), V(a, i), V(a, i + 1), c, CUT); for (let i = 0; i < 16; i++) { const a = ((i + 0.5) / 16) * n; D.quad(V(8.5, a + 0.028, 0.04), V(8.5, a, 0.04), V(5.2, a, 0.04), V(5.2, a + 0.045, 0.04), 0x8f897c); }
  // Benches in pairs with beds behind them, on the sides where no path comes in; the side of the fieldhouse stays open.
  for (const m of [0, T / 4, T / 2, (3 * T) / 4]) {
    const north = m > 4, r = dice(m * 40 + 3); for (const s of north ? [-0.4, 0.4] : [-0.14, 0.14]) { const a = m + s; slats(p, Math.cos(a) * 8, Math.sin(a) * 8, Math.PI - a); }
    if (north) continue; const L = 12, A = (i: number) => ((m - 0.46 + (0.92 * i) / L) / T) * n; // low curb, soil, plants
    for (let i = 0; i < L; i++) { const o = (rr: number, up: number, j: number) => V(rr, A(j), up); D.quad(o(8.5, -0.1, i), o(8.5, -0.1, i + 1), o(8.5, 0.18, i + 1), o(8.5, 0.18, i), 0xc3bcad, CUT, true); D.quad(o(8.68, 0.18, i + 1), o(8.68, 0.18, i), o(8.5, 0.18, i), o(8.5, 0.18, i + 1), 0xcfc8ba, CUT, true); D.quad(o(9.9, 0.1, i + 1), o(9.9, 0.1, i), o(8.68, 0.13, i), o(8.68, 0.13, i + 1), 0x6d7c43, M.IVY, true); }
    for (let i = 0; i < 30; i++) { const a = m - 0.42 + r() * 0.84, rr = 8.95 + r() * 0.8, x = Math.cos(a) * rr, z = Math.sin(a) * rr, y = p.under(x, z) + 0.1; if (r() < 0.55) flowers(D, x, y, z, 0.4 + r() * 0.3, r, on); else if (on) bush(D, x, y, z, 0.35 + r() * 0.4, r); else twigs(D, x, y, z, 0.4 + r() * 0.3, r); }
  }
  // Pale urns where the southern paths begin, and a lamp at every one.
  for (let i = 0; i < 4; i++) { const m = T / 8 + (i * T) / 4; { const a = m + 0.2, x = Math.cos(a) * 9.6, z = Math.sin(a) * 9.6; acorn(k.at(p.x + x, p.z + z), 3.6); } if (i < 2) for (const s of [0.24, -0.24]) { const a = m + s, x = Math.cos(a) * 8.75, z = Math.sin(a) * 8.75, y = p.under(x, z); p.frame(x, y, z, -a); D.box(0, 0.25, 0, 0.62, 0.7, 0.62, 0xd9d4c8, CUT, 'b'); D.box(0, 0.63, 0, 0.7, 0.07, 0.7, 0xe0dbd0, CUT); p.bump(-0.33, 0.33, -0.33, 0.33, -0.2, 0.66); p.frame(); urn(p, x, y + 0.66, z, 0.7, 0xddd8cc, on, i * 17 + s * 50 + 90); } }
  { const a = 0.36, x = Math.cos(a) * 8.6, z = Math.sin(a) * 8.6; bin(k.at(p.x + x, p.z + z, Math.PI - a)); }
}

/** The fountain at the Polish Triangle, named for the writer Nelson Algren: a wide round basin one sits on, a band of blue tiles over the water, and
 *  a black iron bowl nine feet across that runs over on all sides. */
export function algren(k: Kit) {
  const p = k.at(-1425.2, 1824.5), D = p.draw, on = warm(), R = 2.62, cope = 0xd3c4b6;
  turned(D, 0, 0, [[3.68, -0.3], [3.68, 0.1], [3.63, 0.15], [2.4, 0.15]], 44, 0xbdb3a6, CUT); for (let i = 0; i < 9; i++) { const a = (i / 9) * T + 0.3; D.quad([Math.cos(a) * 3.64, 0.155, Math.sin(a) * 3.64], [Math.cos(a + 0.01) * 3.64, 0.155, Math.sin(a + 0.01) * 3.64], [Math.cos(a + 0.013) * 2.6, 0.155, Math.sin(a + 0.013) * 2.6], [Math.cos(a) * 2.6, 0.155, Math.sin(a) * 2.6], 0x857d72, 0, true); }
  p.floors.poly(ring(3.68, 20).map(([x, z]): XZ => { const [X, , Z] = p.world(x, 0, z); return [X, Z]; }), p.y + 0.15, 0.4, 7);
  const inner = rim(p, ring(R, 36), [[0, 0.1], [0, 0.54], [0.05, 0.55], [0.06, 0.6], [0.11, 0.61], [0.12, 0.7], [0.06, 0.74], [-0.3, 0.75], [-0.35, 0.72], [-0.35, 0.68], [-0.31, 0.68], [-0.31, 0.2]], (i, j) => (i > 2 && i < 9 ? (Math.floor(j / 6) % 2 ? cope : 0xcdbdae) : i > 9 ? 0x8f979a : Math.floor(j / 3) % 2 ? 0xb8a99b : 0xb1a294), CUT);
  for (let i = 0; i < 72; i++) for (let j = 0; j < 2; j++) { const a = (i / 72) * T, b = ((i + 0.94) / 72) * T, r = R - 0.325, y = 0.42 + j * 0.13, P = (t: number, h: number) => [Math.cos(t) * r, h, Math.sin(t) * r]; D.quad(P(a, y), P(b, y), P(b, y + 0.122), P(a, y + 0.122), [0x2c4f86, 0x3a62a0, 0x264578, 0x4470ab][(i * 5 + j * 3) % 4], G); }
  pool(D, inner(-0.34), 0.47, 0.18, on, 0x8fbcc2);
  // Foot, stem and bowl, fluted all the way round.
  D.cyl(0, 0, 0, 0.36, 0.55, 0.5, 14, 0x8f8a82, CUT); turned(D, 0, 0, [[0.47, 0.36], [0.47, 0.54], [0.4, 0.58], [0.33, 0.6]], 24, IRON, 0, (a) => 1 + 0.06 * Math.cos(a * 6)); turned(D, 0, 0, [[0.29, 0.6], [0.36, 0.7], [0.37, 0.86], [0.3, 1.02], [0.22, 1.14], [0.2, 1.26], [0.24, 1.4], [0.38, 1.5]], 24, IRON, 0, (a, i) => 1 + (i < 6 ? 0.05 : 0.03) * Math.cos(a * 12));
  turned(D, 0, 0, [[0.38, 1.5], [0.72, 1.57], [1.04, 1.66], [1.26, 1.77], [1.33, 1.88]], 52, (_, j) => (j % 2 ? IRON : 0x1f2325), G, (a, i) => 1 - (i ? 0.018 : 0) * Math.cos(a * 26)); turned(D, 0, 0, [[1.33, 1.88], [1.42, 1.93], [1.38, 1.955], [1.27, 1.92], [1.24, 1.85]], 52, (i) => (i > 0 ? 0x4c4038 : IRON), G, (a, i) => 1 + (i === 1 || i === 2 ? 0.02 * Math.cos(a * 26) : 0)); pool(D, ring(1.29, 28), 1.9, 1.86, on, 0x8fbcc2);
  p.post(0, 0, 0.45, 0, 1.5); p.post(0, 0, 1.38, 1.55, 1.95);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * T + 0.4; p.board(1.6, 0.22, (c, W, H) => { box(c, 0, 0, W, H, '#b5a698'); write(c, 'NELSON ALGREN', W / 2, H / 2, W * 0.94, H * 0.72, '#3a3430', { font: SERIF, weight: 700 }); }, Math.cos(a) * (R + 0.015), 0.34, Math.sin(a) * (R + 0.015), { a: -a, px: 120, key: 'algren' }); }
  if (on) { for (let i = 0; i < 39; i++) { const a = (i / 39) * T + (i % 3) * 0.03; fall(p, a, 1.43, 1.92, 1.5 + (i % 4) * 0.03, 0.47, i % 3 ? 0.005 : 0.009); } p.thin.tube([[0, 1.9, 0], [0, 2.04, 0], [0.01, 2.12, 0]], [0.11, 0.08, 0.02], 7, 0xe4f1f2, G); }
}

/** The bronze on Augusta Boulevard, by a sculptor who was tired of what dogs left on his lawn. A tiled foot with the name on all four sides, a post of
 *  concrete and sandstone about three feet high, and the thing itself on top, with a little water running over it. */
export function coil(k: Kit) {
  const p = k.at(-2043.6, 2252.7, 0.12), D = p.draw, on = warm(), B = 0x6a4a2e, r = dice(77);
  D.box(0, 0, 0, 1.3, 0.16, 1.3, 0xb0a99b, CUT, 'b'); for (let s = 0; s < 4; s++) { // small tiles, set by hand
    const a = (s * T) / 4; p.frame(0, 0, 0, a); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) D.box(0.4, 0.13 + j * 0.105, -0.36 + i * 0.09, 0.02, 0.095, 0.08, [0xc8b48c, 0xb79a6c, 0xd9cba8, 0xa8855a][(i * 3 + j * 5 + s) % 4], G, 'k'); D.box(0.2, 0.24, 0, 0.4, 0.34, 0.8, 0x8d8272, CUT, 'kb');
    p.board(0.72, 0.24, (c, W, H) => { box(c, 0, 0, W, H, '#cdbf9f'); write(c, 'SHIT', W / 2, H * 0.29, W * 0.7, H * 0.4, '#4a3520', { font: SERIF, weight: 700 }); write(c, 'FOUNTAIN', W / 2, H * 0.74, W * 0.86, H * 0.36, '#4a3520', { font: SERIF, weight: 700 }); }, 0.415, 0.235, 0, { px: 220, key: 'coil' });
  }
  p.frame(); D.box(0, 0.43, 0, 0.88, 0.06, 0.88, 0xc4bba9, CUT); turned(D, 0, 0, [[0.36, 0.45], [0.33, 0.52], [0.31, 0.8], [0.3, 0.92], [0.42, 1.0], [0.46, 1.06], [0.44, 1.08], [0.38, 1.03]], 4, 0xcbb38a, M.ROCK, undefined, T / 8); pool(D, ring(0.31, 12), 1.05, 1.03, on, 0x9fb9b0);
  p.block([[-0.42, -0.42], [0.42, -0.42], [0.42, 0.42], [-0.42, 0.42]], -0.2, 1.05); p.post(0, 0, 0.24, 1, 1.7);
  const pts: number[][] = [], w: number[] = []; for (let i = 0; i <= 44; i++) { const t = i / 44, a = t * Math.PI * 5.6, q = 0.23 * (1 - t) ** 0.75; pts.push([Math.cos(a) * q, 1.12 + t * 0.44 + (t > 0.9 ? (t - 0.9) * 0.9 : 0), Math.sin(a) * q]); w.push(0.092 * (1 - t) ** 0.8 + 0.018); } D.tube(pts, w, 9, B, G);
  if (on) for (let i = 0; i < 5; i++) fall(p, i * 1.3, 0.05 + i * 0.03, 1.6 - i * 0.05, 0.3, 1.06, 0.008);
  for (let i = 0; i < 22; i++) { const a = r() * T, q = 0.95 + r() * 0.7, x = Math.cos(a) * q, z = Math.sin(a) * q, y = p.under(x, z); if (i % 3) flowers(D, x, y, z, 0.35 + r() * 0.2, r, on); else if (on) bush(D, x, y, z, 0.3 + r() * 0.15, r); else twigs(D, x, y, z, 0.3, r); }
}
