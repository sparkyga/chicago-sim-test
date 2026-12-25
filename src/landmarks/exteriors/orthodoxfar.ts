import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { fan, tier } from './masonry';
import { bar } from './roofs';

/** Holy Trinity Orthodox Cathedral by Louis Sullivan. The plan is that of the measured survey of 1965 to the centimetre; the heights were
 *  read in five photographs whose cameras were fitted to it, and agree with the laser. Colours are those after the restoration:
 *  cream stucco, dark red-brown woodwork. */
export const STUCCO = M.FABRIC, B = M.BOARDS, SH = M.SHINGLE, G = M.GLOSS, Q = Math.PI / 2, E = Math.PI / 8, C1 = Math.cos(E), S1 = Math.sin(E);
export const WALL = 0xe6dfca, SOFFIT = 0xdcd2b4, WOOD = 0x6e5046, DEEP = 0x523830, PALE = 0xe6e1d6, SLATE = 0x6c7178, ROOF = 0x7a7e72, GOLD = 0xcfb067, GLASS = 0x3a434a, OAK = 0x956b48, STONE = 0xd2d0c8;
/** Middle of the front wall of the vestibule, height of the pavement and turn. +x points out of the front, which looks west, so +z is north. */
export const AT: [number, number, number, number] = [-2652.83, 6.05, 1997.07, Math.PI + 0.0325];
/** Plan, from front to back: vestibule under the tower, narthex, sanctuary, altar wing. T and D are the axes of tower and drum. */
export const V = 2.195, N1 = -3.88, N2 = -10.53, NZ = 6.13, S2 = -24.96, SZ = 7.22, A2 = -26.85, AZ = 2.75, T = -2.2, D0 = (N2 + S2) / 2, FLOOR = 0.86;

/** Point on a ring round the axis x: direction a (0 looks out of the front, a quarter turn to +z), r out, y up, u along the face. */
export const at = (x: number, a: number, r: number, y: number, u = 0) => [x + Math.cos(a) * r - Math.sin(a) * u, y, Math.sin(a) * r + Math.cos(a) * u], down = (p: number[], h: number) => [p[0], p[1] - h, p[2]];

export interface Crown { ap: number; out: number; u: number; low: number; top: number; rv: number; valley: number; wall: number; peak: number; rt: number; tip: number; h: number; roof: number; code: number; soffit: number; hips?: number }
export const DRUM: Crown = { ap: 6.01, out: 6.89, u: 2.1, low: 14.7, top: 15.45, rv: 6.95, valley: 14.45, wall: 14.25, peak: 15.05, rt: 0.6, tip: 19.55, h: 0.24, roof: ROOF, code: SH, soffit: SOFFIT };
export const LOFT: Crown = { ap: 1.95, out: 2.68, u: 0.82, low: 19.42, top: 20.2, rv: 2.42, valley: 19.38, wall: 19.2, peak: 19.92, rt: 0.42, tip: 23.85, h: 0.14, roof: SLATE, code: SH, soffit: SOFFIT, hips: 0.12 };
/** Eaves that rise to a point over every side of an octagon and fall back between the sides, and the pyramid roof behind them. */
export function crown(S: Shape, x: number, o: Crown, near = true) {
  const av = o.rv * C1, r1 = av - ((o.top - o.valley) / (o.tip - o.valley)) * (av - o.rt * C1), R = o.ap / C1;
  for (let i = 0; i < 8; i++) {
    const a = i * E * 2, c0 = a - E, c1 = a + E, L = at(x, a, o.out, o.low, -o.u), A = at(x, a, o.out, o.top), P = at(x, a, o.out, o.low, o.u), v0 = at(x, c0, o.rv, o.valley), v1 = at(x, c1, o.rv, o.valley), m = at(x, a, r1, o.top), t0 = at(x, c0, o.rt, o.tip), t1 = at(x, c1, o.rt, o.tip), w0 = at(x, c0, R, o.wall), w1 = at(x, c1, R, o.wall), wm = at(x, a, o.ap, o.peak), h = o.h;
    S.quad(P, A, m, v1, o.roof, o.code); S.quad(A, L, v0, m, o.roof, o.code); S.quad(m, v0, t0, t1, o.roof, o.code); S.quad(v1, m, t1, t1, o.roof, o.code);
    for (const [p, q] of [[v1, P], [P, A], [A, L], [L, v0]]) S.quad(down(p, h), down(q, h), q, p, WOOD);
    S.quad(down(A, h), down(P, h), w1, wm, o.soffit); S.quad(down(L, h), down(A, h), wm, w0, o.soffit); S.quad(down(P, h), down(v1, h), w1, w1, near ? WOOD : o.soffit); S.quad(down(v0, h), down(L, h), w0, w0, near ? WOOD : o.soffit);
    if (near) { for (const [p, q] of [[w0, wm], [wm, w1]]) bar(S, down(p, 0.06), down(q, 0.06), h * 0.8, WOOD); if (o.hips) S.beam(v1, t1, o.hips, WOOD); }
  }
}
/** Outline of an onion, [height, radius] as parts of its own, and what the polished gold mirrors there: roofs and shade below, the sky above. */
export const ONION: [number, number, number][] = [[0, 0.5, 0x7a5d30], [0.1, 0.62, 0x94723a], [0.25, 0.85, 0xb8923f], [0.42, 0.98, 0xd6b254], [0.56, 1, 0xdcc071], [0.72, 0.95, 0xcfc88c], [0.85, 0.8, 0xc0c79c], [0.94, 0.56, 0xc6c08a], [1, 0.26, GOLD]];
/** Gilded onion of eight sides on its neck, with a stack of rings and a Russian cross: from the foot of the neck at y0 over the onion between y1 and y2 to the top of the cross. */
export function onion(S: Shape, x: number, neck: number, y0: number, y1: number, y2: number, r: number, top: number, near = true) {
  const n = { turn: E }, h = y2 - y1, s = r / 0.9, L = near ? ONION : ONION.filter((_, i) => i % 2 === 0), P = (k: number, a: number) => at(x, a, L[k][1] * r, y1 + L[k][0] * h);
  tier(S, x, 0, y0, y1 + 0.05, neck * 1.05, neck, 8, WOOD, 0, n); for (let i = 0; i < 8; i++) for (let k = 0; k + 1 < L.length; k++) { const a = (i * 2 - 1) * E, b = a + 2 * E; S.quad(P(k, b), P(k, a), P(k + 1, a), P(k + 1, b), L[k][2], G); if (near) S.beam(P(k, a), P(k + 1, a), 0.035, 0xe3cd90, G); }
  if (near) {
    tier(S, x, 0, y1 - 0.12, y1 + 0.02, r * 0.56, r * 0.52, 8, 0x8a6a36, G, { ...n, foot: true }); tier(S, x, 0, y0 - 0.06, y0 + 0.16, neck * 1.5, neck * 1.35, 8, WOOD, 0, { ...n, cap: true, foot: true });
    for (let i = 0; i < 8; i++) { const a = i * E * 2, q = (u: number, y: number) => at(x, a, neck * C1 + 0.02, y, u), w = neck * S1 * 0.62; fan(S, [q(w, y0 + 0.3), q(-w, y0 + 0.3), q(-w, y1 - 0.5), q(0, y1 - 0.28), q(w, y1 - 0.5)], DEEP, M.LOUVER); S.beam(at(x, a + E, neck, y0 + 0.1), at(x, a + E, neck, y1 - 0.1), 0.09, WOOD); }
  }
  const c = y2 + 0.72, H = top - c, z = (p: number, q: number, y: number, v = y) => bar(S, [x, y, p], [x, v, q], 0.12, GOLD, G); for (const [k, q] of near ? [[0, 0.32], [0.19, 0.37], [0.38, 0.3], [0.55, 0.2]] : [[0, 0.32]]) tier(S, x, 0, y2 - 0.05 + k, y2 + 0.13 + k, q * s, q * 0.8 * s, 8, k ? GOLD : 0xb8923f, G, { ...n, cap: true, foot: true });
  bar(S, [x, c - 0.1, 0], [x, top, 0], 0.13, GOLD, G); z(-H * 0.42, H * 0.42, c + H * 0.62); if (near) { z(-H * 0.2, H * 0.2, c + H * 0.84); z(-H * 0.24, H * 0.24, c + H * 0.33, c + H * 0.18); }
}

/** Tower and drum from far away: only their outlines. */
export function orthodoxFar(S: Shape) {
  S.at(...AT); S.box(T, 9.5, 0, 4.4, 6, 4.4, WALL, 0, 'b'); const R = 2.3, n = { turn: E };
  tier(S, T, 0, 12.3, 13.1, 2.5, 2.5, 8, WOOD, 0, n); tier(S, T, 0, 13, 16.5, 1.7, 1.7, 8, 0x8e8068, 0, n); for (let i = 0; i < 8; i++) S.beam(at(T, i * E * 2 + E, R, 13), at(T, i * E * 2 + E, R, 16.5), 0.5, WOOD); tier(S, T, 0, 16.4, 16.95, 3.3, 3.3, 8, WOOD, 0, { ...n, foot: true }); tier(S, T, 0, 16.95, 17.9, 3.3, 2.15, 8, ROOF, 0, n); tier(S, T, 0, 17.8, 19.4, 2.1, 2.1, 8, 0xb5aa8c, 0, n); crown(S, T, LOFT, false); onion(S, T, 0.36, 23.8, 25.15, 27.05, 0.9, 29.1, false);
  tier(S, D0, 0, 9.5, 14.4, 6.5, 6.5, 8, WALL, 0, n); for (let i = 0; i < 8; i++) { const P = (u: number, y: number) => at(D0, i * E * 2, 6.3, y, u); S.quad(P(0.75, 11.4), P(-0.75, 11.4), P(-0.75, 13.4), P(0.75, 13.4), WOOD); } crown(S, D0, DRUM, false); onion(S, D0, 0.5, 19.5, 21.05, 22.85, 1.22, 25.2, false);
}
