import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { box, railing, SERIF, write, type Kit, type Place } from './kit';
import { bell, fan, knob, pave, run, steps, strip, teeth, tier, vase, type ZY } from './masonry';
import { bar } from './roofs';

/** Holy Trinity Orthodox Cathedral by Louis Sullivan. The plan is that of the measured survey of 1965 to the centimetre; the heights were
 *  read in five photographs whose cameras were fitted to it, and agree with the laser. Colours are those after the restoration:
 *  cream stucco, dark red-brown woodwork. */
const STUCCO = M.FABRIC, B = M.BOARDS, SH = M.SHINGLE, G = M.GLOSS, Q = Math.PI / 2, E = Math.PI / 8, C1 = Math.cos(E), S1 = Math.sin(E);
const WALL = 0xe6dfca, SOFFIT = 0xdcd2b4, WOOD = 0x6e5046, DEEP = 0x523830, PALE = 0xe6e1d6, SLATE = 0x6c7178, ROOF = 0x7a7e72, GOLD = 0xcfb067, GLASS = 0x3a434a, OAK = 0x956b48, STONE = 0xd2d0c8;
/** Middle of the front wall of the vestibule, height of the pavement and turn. +x points out of the front, which looks west, so +z is north. */
const AT: [number, number, number, number] = [-2652.83, 6.05, 1997.07, Math.PI + 0.0325];
/** Plan, from front to back: vestibule under the tower, narthex, sanctuary, altar wing. T and D are the axes of tower and drum. */
const V = 2.195, N1 = -3.88, N2 = -10.53, NZ = 6.13, S2 = -24.96, SZ = 7.22, A2 = -26.85, AZ = 2.75, T = -2.2, D0 = (N2 + S2) / 2, FLOOR = 0.86;

/** Point on a ring round the axis x: direction a (0 looks out of the front, a quarter turn to +z), r out, y up, u along the face. */
const at = (x: number, a: number, r: number, y: number, u = 0) => [x + Math.cos(a) * r - Math.sin(a) * u, y, Math.sin(a) * r + Math.cos(a) * u], down = (p: number[], h: number) => [p[0], p[1] - h, p[2]];

interface Crown { ap: number; out: number; u: number; low: number; top: number; rv: number; valley: number; wall: number; peak: number; rt: number; tip: number; h: number; roof: number; code: number; soffit: number; hips?: number }
const DRUM: Crown = { ap: 6.01, out: 6.89, u: 2.1, low: 14.7, top: 15.45, rv: 6.95, valley: 14.45, wall: 14.25, peak: 15.05, rt: 0.6, tip: 19.55, h: 0.24, roof: ROOF, code: SH, soffit: SOFFIT };
const LOFT: Crown = { ap: 1.95, out: 2.68, u: 0.82, low: 19.42, top: 20.2, rv: 2.42, valley: 19.38, wall: 19.2, peak: 19.92, rt: 0.42, tip: 23.85, h: 0.14, roof: SLATE, code: SH, soffit: SOFFIT, hips: 0.12 };
/** Eaves that rise to a point over every side of an octagon and fall back between the sides, and the pyramid roof behind them. */
function crown(S: Shape, x: number, o: Crown, near = true) {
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
const ONION: [number, number, number][] = [[0, 0.5, 0x7a5d30], [0.1, 0.62, 0x94723a], [0.25, 0.85, 0xb8923f], [0.42, 0.98, 0xd6b254], [0.56, 1, 0xdcc071], [0.72, 0.95, 0xcfc88c], [0.85, 0.8, 0xc0c79c], [0.94, 0.56, 0xc6c08a], [1, 0.26, GOLD]];
/** Gilded onion of eight sides on its neck, with a stack of rings and a Russian cross: from the foot of the neck at y0 over the onion between y1 and y2 to the top of the cross. */
function onion(S: Shape, x: number, neck: number, y0: number, y1: number, y2: number, r: number, top: number, near = true) {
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
  tier(S, D0, 0, 9.5, 14.4, 6.5, 6.5, 8, WALL, 0, n); for (let i = 0; i < 8; i++) { const P = (u: number, y: number) => at(D0, i * E * 2, 6.05, y, u); S.quad(P(0.75, 11.4), P(-0.75, 11.4), P(-0.75, 13.4), P(0.75, 13.4), WOOD); } crown(S, D0, DRUM, false); onion(S, D0, 0.5, 19.5, 21.05, 22.85, 1.22, 25.2, false);
}

/** Wall that faces +x with openings: a hole is [middle, width, sill, head], or with a fifth number a head that rises to that point. */
function pierced(D: Shape, x: number, z0: number, z1: number, y0: number, y1: number, holes: number[][], deep: number, jamb = WOOD) {
  const f = (a: number, b: number, c: number, d: number) => { if (b - a > 0.001 && d - c > 0.001) strip(D, x, a, b, c, d, WALL, STUCCO); }; let z = z0;
  for (const [m, w, s, h, p] of [...holes].sort((a, b) => a[0] - b[0])) {
    const l = m - w / 2, r = m + w / 2, i = x - deep; f(z, l, y0, y1); f(l, r, y0, s); z = r;
    D.quad([i, s, l], [x, s, l], [x, h, l], [i, h, l], jamb); D.quad([x, s, r], [i, s, r], [i, h, r], [x, h, r], jamb); D.quad([x, s, r], [x, s, l], [i, s, l], [i, s, r], jamb);
    if (p) { D.quad([x, p, m], [x, h, l], [x, y1, l], [x, y1, m], WALL, STUCCO); D.quad([x, h, r], [x, p, m], [x, y1, m], [x, y1, r], WALL, STUCCO); D.quad([x, h, l], [x, p, m], [i, p, m], [i, h, l], jamb); D.quad([x, p, m], [x, h, r], [i, h, r], [i, p, m], jamb); } else { f(l, r, h, y1); D.quad([x, h, l], [x, h, r], [i, h, r], [i, h, l], jamb); }
  }
  f(z, z1, y0, y1);
}
/** Window in such a hole: panes, bars, a frame of boards round it, and over it a ledge with a small pointed hood. */
function hooded(D: Shape, x: number, m: number, w: number, s: number, h: number, deep: number, cols: number, rows: number, o: { point?: number; hood: number; ledge: number; reach: number; half: number }) {
  const i = x - deep + 0.02, l = m - w / 2, r = m + w / 2; strip(D, i, l, r, s, h, GLASS, M.WINDOW); if (o.point) fan(D, [[i, h, r], [i, h, l], [i, o.point, m]], GLASS, M.WINDOW);
  for (let k = 1; k < cols; k++) { const z = l + (w * k) / cols, t = cols % 2 === 0 && k === cols / 2 ? 0.12 : 0.07; D.box(i + 0.05, (s + (o.point ? h + (o.point - h) * (1 - Math.abs(z - m) / (w / 2)) : h)) / 2, z, 0.09, (o.point ? h + (o.point - h) * (1 - Math.abs(z - m) / (w / 2)) : h) - s, t, DEEP, 0, 'ktb'); }
  for (let k = 1; k < rows; k++) strip(D, i + 0.05, l, r, s + ((h - s) * k) / rows - 0.03, s + ((h - s) * k) / rows + 0.03, DEEP); if (o.point) strip(D, i + 0.06, l, r, h - 0.05, h + 0.05, DEEP);
  const t = 0.2; for (const e of [1, -1]) D.box(x + 0.04, (s + h) / 2 - t / 2, m + (e * (w + t)) / 2, 0.08, h - s + t, t, WOOD, 0, 'kb'); D.box(x + 0.05, s - t / 2, m, 0.1, t, w + t * 2.2, WOOD, 0, 'k');
  if (o.point) for (const e of [1, -1]) bar(D, [x + 0.05, h + 0.05, m + e * (w / 2 + 0.1)], [x + 0.05, o.point + 0.12, m], 0.22, WOOD); else D.box(x + 0.05, h + 0.14, m, 0.1, 0.28, w + t * 2, WOOD, 0, 'k');
  // Ledge that stops short of the middle, where the hood stands: two sloping boards on brackets, dark inside.
  const b = o.half, y = o.ledge, d = o.reach; for (const e of [1, -1]) { const z = m + (e * (b + w / 2 + 0.36)) / 2; D.box(x + 0.12, y - 0.06, z, 0.26, 0.14, w / 2 + 0.36 - b, WOOD, 0, 'k'); D.box(x + 0.09, y - 0.17, z, 0.18, 0.1, w / 2 + 0.28 - b, DEEP, 0, 'kt'); D.quad([x, y, m + e * b], [x + d, y, m + e * b], [x + d, o.hood, m], [x, o.hood, m], WOOD); D.quad([x + d, y - 0.13, m + e * b], [x + d, o.hood - 0.15, m], [x + d, o.hood, m], [x + d, y, m + e * b], WOOD); D.quad([x, y - 0.13, m + e * b], [x + d, y - 0.13, m + e * b], [x + d, o.hood - 0.15, m], [x, o.hood - 0.15, m], DEEP); }
  fan(D, [[x + 0.03, y - 0.1, m + b], [x + 0.03, y - 0.1, m - b], [x + 0.03, o.hood - 0.05, m]], DEEP);
}
/** Cornice of dark wood along a wall that faces +x, from z0 to z1: `d` proud, with little brackets under it. */
function eaves(D: Shape, z0: number, z1: number, y0: number, y1: number, d: number, step: number) { const h = y1 - y0; run(D, 0, [[z0, y1], [z1, y1]], h * 0.55, d, WOOD); run(D, 0, [[z0, y1 - h * 0.55], [z1, y1 - h * 0.55]], h * 0.45, d * 0.82, DEEP, 0, 0, false); if (step) teeth(D, 0, [[z0, y0 + 0.03], [z1, y0 + 0.03]], 0, 0.07, d * 0.72, 0.09, step, DEEP); }

/** The front gable swings up to the tower like the stem of a boat: half its line, from the tip of the eaves inwards. */
const SWING: ZY[] = [[6.98, 8.05], [6.4, 8.16], [5.9, 8.4], [5.3, 8.76], [4.7, 9.1], [4.05, 9.34], [3.6, 9.6], [3.15, 9.88], [2.8, 10.25], [2.56, 10.72], [2.4, 11.2], [2.1, 11.7]];

export function orthodox(k: Kit) {
  const [X, Y, Z, A] = AT, p = k.at(X, Z, A, Y), D = p.draw, side = (s: number, z: number, f: (e: (x: number) => number) => void, x = 0) => { p.frame(x, 0, s * z, -s * Q); f((q) => -s * (q - x)); p.frame(); };
  shaft(p); terrace(p); door(p);
  // ---------------------------------------------------------- narthex ----
  const small = { hood: 7.57, ledge: 7.03, reach: 0.34, half: 0.45 }, W = [1.12, 4.2, 6.56] as const, WX = [-5.93, -8.6], WZ = 4.12, GX = D0;
  p.block([[N2, -NZ], [N1, -NZ], [N1, NZ], [N2, NZ]], -0.6, 8); p.block([[S2, -SZ], [N2, -SZ], [N2, SZ], [S2, SZ]], -0.6, 9.8);
  for (const s of [1, -1]) {
    side(s, NZ, (e) => { pierced(D, 0, Math.min(e(N1), e(N2)), Math.max(e(N1), e(N2)), -0.6, 7.7, WX.map((x) => [e(x), W[0], W[1], W[2]]), 0.34); for (const x of WX) hooded(D, 0, e(x), W[0], W[1], W[2], 0.34, 2, 4, small); eaves(D, Math.min(e(N1 + 0.85), e(N2 - 0.4)), Math.max(e(N1 + 0.85), e(N2 - 0.4)), 7.63, 8.05, 0.85, 0.5); });
    // Its cornice turns round the corner of the sanctuary for two metres.
    side(s, SZ, (e) => { const u = [e(N2 + 0.85), e(-12.4)].sort((a, b) => a - b); eaves(D, u[0], u[1], 7.63, 8.05, 0.76, 0); }); p.frame(N2, 0, 0); eaves(D, s > 0 ? NZ + 0.8 : -SZ - 0.7, s > 0 ? SZ + 0.7 : -NZ - 0.8, 7.63, 8.05, 0.85, 0); p.frame();
    // Front beside the tower: the window, the wall under the swinging gable, the gable itself.
    p.frame(N1, 0, 0); const z0 = s > 0 ? V - 0.1 : -NZ, z1 = s > 0 ? NZ : 0.1 - V; pierced(D, 0, z0, z1, -0.6, 7.7, [[s * WZ, W[0], W[1], W[2]]], 0.34); hooded(D, 0, s * WZ, W[0], W[1], W[2], 0.34, 2, 4, small);
    const top = SWING.map(([z, y]): ZY => [s * z, y]), wall = SWING.filter(([z]) => z < 6.2).map(([z, y]): ZY => [Math.min(z, NZ) * s, y - 0.3]); for (let i = 0; i + 1 < wall.length; i++) { const [a, b] = s > 0 ? [wall[i], wall[i + 1]] : [wall[i + 1], wall[i]]; D.quad([0, 7.6, a[0]], [0, 7.6, b[0]], [0, b[1], b[0]], [0, a[1], a[0]], WALL, STUCCO); }
    run(D, 0, top, 0.2, 0.86, WOOD); run(D, 0, top.map(([z, y]) => [z, y - 0.2]), 0.16, 0.74, DEEP, 0, 0, false); run(D, 0, top.slice(0, 7).map(([z, y]) => [z, y - 0.36]), 0.14, 0.2, WOOD, 0, 0, false); D.box(0.45, 9.12, s * 4.05, 0.8, 0.3, 0.2, WOOD); p.frame();
    // Roof behind it: next to the tower it follows the swing, further back it is a plain low gable.
    const back = SWING.map(([z, y]): ZY => [z, Math.min(y, 8.05 + (6.98 - z) * 0.36)]), xs = [N1 + 0.86, -4.5, -5.4, N2 - 0.5], L = [SWING, SWING, back, back]; for (let j = 0; j < 3; j++) for (let i = 0; i + 1 < SWING.length; i++) { const P = (q: number, m: number) => [xs[q], L[q][m][1] + 0.05, s * L[q][m][0]], c = [P(j, i), P(j, i + 1), P(j + 1, i + 1), P(j + 1, i)]; if (s < 0) c.reverse(); D.quad(c[0], c[1], c[2], c[3], ROOF, SH); }
    { const y = back[SWING.length - 1][1], z = SWING[SWING.length - 1][0], c = [[-4.4, y, s * z], [-4.4, y + 0.6, 0], [N2 - 0.5, y + 0.6, 0], [N2 - 0.5, y, s * z]]; if (s < 0) c.reverse(); D.quad(c[0], c[1], c[2], c[3], ROOF, SH); }
    // ----------------------------------------------------- sanctuary ----
    const great = { point: 8.2, hood: 8.93, ledge: 7.25, reach: 0.75, half: 1.55 }, gw = 4.1; side(s, SZ, (e) => { pierced(D, 0, Math.min(e(N2), e(S2)), Math.max(e(N2), e(S2)), -0.6, 9.4, [[e(GX), gw, 2.4, 6.95, 8.2]], 0.55); hooded(D, 0, e(GX), gw, 2.4, 6.95, 0.55, 4, 5, great); });
  }
  for (const [x, a] of [[N2, 0], [S2, Math.PI]]) { p.frame(x, 0, 0, a); if (a) strip(D, 0, -SZ, SZ, -0.6, 9.4, WALL, STUCCO); else for (const e of [1, -1]) strip(D, 0, e > 0 ? NZ - 0.2 : -SZ, e > 0 ? SZ : 0.2 - NZ, -0.6, 9.4, WALL, STUCCO); strip(D, 0, -SZ, SZ, 7, 9.4, WALL, STUCCO); eaves(D, -SZ - 0.5, SZ + 0.5, 9.28, 9.75, 0.5, 0.5); p.frame(); } for (const s of [1, -1]) side(s, SZ, () => eaves(D, -7.72, 7.72, 9.28, 9.75, 0.5, 0.5), D0);
  // The low roof between the square of the walls and the octagon of the drum: four flat sides, four corners.
  for (let i = 0; i < 4; i++) { const a = i * Q, c = (e: number) => at(D0, a, 7.74, 9.72, e * 7.74), o = (e: number) => at(D0, a, DRUM.ap, 11.12, e * DRUM.ap * Math.tan(E)); D.quad(c(1), c(-1), o(-1), o(1), ROOF, SH); D.quad(c(1), o(1), at(D0, a + Q, DRUM.ap, 11.12, -DRUM.ap * Math.tan(E)), at(D0, a + Q, DRUM.ap, 11.12, -DRUM.ap * Math.tan(E)), ROOF, SH); }
  drum(p); altar(p);
  // Rain pipes in the corners, shrubs along the south side.
  for (const s of [1, -1]) { D.cyl(N2 + 0.12, s * (NZ + 0.12), -0.2, 7.7, 0.075, 0.075, 6, WOOD, 0, false); D.cyl(S2 - 0.12, s * (SZ - 1.3), -0.2, 9.3, 0.075, 0.075, 6, WOOD, 0, false); }
  for (const [x, z, r] of [[-6.2, -6.9, 0.4], [-9.3, -7, 0.46], [-13.2, -8.2, 0.55], [-14.6, -8, 0.44], [-20.9, -8.2, 0.58], [-22.4, -8, 0.42]]) for (const [a, b, q] of [[0, 0, 1], [0.7, 0.25, 0.72], [-0.55, 0.3, 0.6]]) { const u = x + a * r * 1.3, v = z + b * r, y = p.under(u, v); D.ball(u, y + r * q * 0.7, v, r * q, r * q * 0.95, r * q, 6, a ? 0x5a7a45 : 0x4b6839, M.FOLIAGE); }
  rectory(p);
}

/** Tower from the ground to the belfry: square, a little narrower towards the top, where curved shoulders cut its corners to an octagon. */
function shaft(p: Place) {
  const D = p.draw, H: [number, number, number][] = [[-0.6, 2.42, 2.42], [0.86, 2.36, 2.36], [1.5, 2.22, 2.22], [11.2, 2.13, 2.13], [11.55, 2.13, 2.05], [11.95, 2.13, 1.84], [12.27, 2.13, 1.5], [12.45, 2.13, 1.16], [12.6, 2.13, 0.95], [12.85, 2.13, 0.9]]; // height, half width, where the face ends
  for (let i = 0; i + 1 < H.length; i++) for (let j = 0; j < 4; j++) { const a = j * Q, [y0, r0, u0] = H[i], [y1, r1, u1] = H[i + 1]; D.quad(at(T, a, r0, y0, u0), at(T, a, r0, y0, -u0), at(T, a, r1, y1, -u1), at(T, a, r1, y1, u1), WALL, STUCCO); if (i > 2) D.quad(at(T, a + Q, r0, y0, -u0), at(T, a, r0, y0, u0), at(T, a, r1, y1, u1), at(T, a + Q, r1, y1, -u1), WALL, STUCCO); }
  p.block([[T - 2.3, -2.3], [T + 2.3, -2.3], [T + 2.3, 2.3], [T - 2.3, 2.3]], -0.6, 12.9); p.block(Array.from({ length: 8 }, (_, i): [number, number] => [T + Math.cos(E + i * 2 * E) * 2.5, Math.sin(E + i * 2 * E) * 2.5]), 12.8, 17.6); p.block(Array.from({ length: 8 }, (_, i): [number, number] => [T + Math.cos(E + i * 2 * E) * 2.1, Math.sin(E + i * 2 * E) * 2.1]), 17.6, 20); p.post(T, 0, 1.1, 20, 28);
  // A moulding along the shoulders, three slits over the door, a small window in each flank.
  for (let j = 0; j < 4; j++) { p.frame(T + Math.cos(j * Q) * 2.13, 0, -Math.sin(j * Q) * 2.13, j * Q); for (const e of [1, -1]) run(D, 0, H.slice(3, 9).map(([y, , u]): ZY => [e * u, y + 0.03]), 0.17, 0.12, WALL, STUCCO); if (j === 0) { for (const z of [-0.6, 0, 0.6]) { strip(D, 0.09, z - 0.17, z + 0.17, 7.5, 9.2, GLASS, M.WINDOW); for (const e of [1, -1]) D.box(0.07, 8.35, z + e * 0.15, 0.1, 1.74, 0.07, DEEP, 0, 'k'); for (const y of [7.52, 9.18]) D.box(0.07, y, z, 0.1, 0.07, 0.34, DEEP, 0, 'k'); for (let i = 1; i < 5; i++) knobs(D, 0.11, 7.5 + i * 0.34, z); } D.box(0.09, 7.42, 0, 0.16, 0.1, 1.9, WALL, STUCCO, 'k'); } else if (j !== 2) { const z = j === 1 ? 0 : 0; strip(D, 0.13, z - 0.22, z + 0.22, 3.36, 4.24, GLASS, M.WINDOW); for (const [y, h, w, u] of [[3.8, 0.96, 0.08, 0.25], [3.8, 0.96, 0.08, -0.25]]) D.box(0.11, y, z + u, 0.12, h, w, WOOD, 0, 'k'); D.box(0.11, 4.28, z, 0.12, 0.08, 0.58, WOOD, 0, 'k'); D.box(0.14, 3.28, z, 0.2, 0.1, 0.7, WALL, STUCCO, 'k'); } p.frame(); }
}
const knobs = (D: Shape, x: number, y: number, z: number) => strip(D, x, z - 0.05, z + 0.05, y - 0.05, y + 0.05, 0x8f7f5c);

/** Garden court in front: a floor of concrete behind four steps, low walls with a post at each corner, planters and rails. */
function terrace(p: Place) {
  const D = p.draw, x0 = 0.72, x1 = 1.72, w = 13; D.box((N1 + x0) / 2, 0.13, 0, x0 - N1, 1.46, 14.4, STONE, M.CONCRETE, 'bk'); p.floors.quad(p.world(N1, FLOOR, -7.2), p.world(x0 + 0.03, FLOOR, -7.2), p.world(x0 + 0.03, FLOOR, 7.2), p.world(N1, FLOOR, 7.2), 0.7);
  steps(p, x0, x1, FLOOR, 0.1, w, STONE, [], false);
  for (const s of [1, -1]) {
    p.box((N1 + 0.95) / 2, 0.75, s * 7.02, 0.95 - N1, 2.4, 0.36, WALL, STUCCO, 'b'); D.box((N1 + 0.95) / 2, 1.99, s * 7.02, 0.95 - N1, 0.1, 0.5, STONE); p.box(N1 + 0.18, 0.75, s * 6.6, 0.36, 2.4, 0.9, WALL, STUCCO, 'b');
    p.box(1.3, 0.75, s * 6.84, 0.78, 2.7, 0.78, WALL, STUCCO, 'b'); tier(D, 1.3, s * 6.84, 2.08, 2.36, 0.6, 0.02, 4, WALL, STUCCO, { turn: Q / 2 });
    vase(D, 0.35, s * 1.72, FLOOR, 0.78, 0xf0efec); D.ball(0.35, FLOOR + 0.98, s * 1.72, 0.34, 0.3, 0.34, 8, 0x4a6a3a, M.FOLIAGE); p.post(0.35, s * 1.72, 0.3, FLOOR, FLOOR + 1);
    // Handrail beside the door, down the steps.
    const z = s * 1.18, c = 0x24201f, y = (x: number) => FLOOR + ((0.1 - FLOOR) * Math.max(0, x - x0)) / (x1 - x0); for (const [a, b] of [[0.5, 0.5], [x1 - 0.05, x1 - 0.05]]) D.beam([a, y(a) - 0.1, z], [b, y(b) + 0.95, z], 0.06, c, G); D.beam([0.5, FLOOR + 0.95, z], [x0, FLOOR + 0.95, z], 0.05, c, G); D.beam([x0, FLOOR + 0.95, z], [x1 - 0.05, y(x1 - 0.05) + 0.95, z], 0.05, c, G); p.fence(0.5, z, x1, z, 0, FLOOR + 0.95);
  }
  pave(p, x1 - 0.02, 3.4, -6.4, 6.4, 0xc6c3ba, M.CONCRETE, 0.85, 0.05);
}

/** Oak doors under the sheet-metal canopy, drawn after the survey: an arch that ends in flat wings on brackets, with cut-out lattice. */
function door(p: Place) {
  const D = p.draw, b = 3.41, HOOD: ZY[] = [[1.68, 3.55], [1.48, 3.62], [1.32, 3.75], [1.17, 3.96], [1.02, 4.17], [0.83, 4.33], [0.59, 4.45], [0.36, 4.5], [0.25, 4.52], [0.25, 4.6], [0.13, 4.68], [0.09, 4.8], [0.08, 4.9]], arcs = (e: number) => HOOD.map(([z, y]): ZY => [e * z, y]);
  p.frame(0.06, 0, 0); for (const e of [1, -1]) { D.box(0.03, FLOOR + 1.16, e * 0.41, 0.07, 2.32, 0.79, OAK, 0, 'kb'); for (const u of [0.22, 0.41, 0.6]) strip(D, 0.07, e * u - 0.006, e * u + 0.006, FLOOR + 0.34, FLOOR + 2.3, 0x7c5638); D.box(0.075, FLOOR + 0.17, e * 0.41, 0.02, 0.3, 0.78, 0x7f8482, 0, 'k'); D.box(0.1, FLOOR + 1.05, e * 0.09, 0.05, 0.34, 0.05, 0xb9a26a, G); D.box(0.06, FLOOR + 1.2, e * 0.86, 0.14, 2.4, 0.1, WOOD, 0, 'kb'); } D.box(0.08, 3.3, 0, 0.18, 0.22, 2, WOOD, 0, 'k'); for (const e of [1, -1]) D.beam([0.18, 3.22, -e * 0.12], [0.18, 3.38, e * 0.12], 0.03, SOFFIT);
  // Panels of the wall under the arch, the arch itself, its underside.
  fan(D, [[0.05, b, 1.06], [0.05, b, -1.06], ...Array.from({ length: 9 }, (_, i) => { const a = (1 - i / 8) * Math.PI; return [0.05, b + Math.sin(a) * 0.98, Math.cos(a) * 1.06]; })], 0x46302b); for (const z of [-0.62, -0.2, 0.2, 0.62]) D.box(0.09, b + 0.4, z, 0.06, 0.66 - Math.abs(z) * 0.5, 0.07, WOOD, 0, 'k');
  for (const e of [1, -1]) { const L = arcs(e); run(D, 0, L, 0.13, 0.78, WOOD); run(D, 0, L.slice(0, 9).map(([z, y]) => [z * 0.95, y - 0.13]), 0.13, 0.7, 0x5f443b, 0, 0, false); D.box(0.36, 3.47, e * 1.53, 0.72, 0.14, 0.34, WOOD); tier(D, 0.42, e * 1.32, 2.98, 3.42, 0.07, 0.42, 4, WOOD, 0, { turn: Q / 2, foot: true }); D.quad([0, 3.4, e * 1.5], [0.66, 3.4, e * 1.34], [0, 2.9, e * 1.34], [0, 2.9, e * 1.34], DEEP); knob(D, 0.42, 2.92, e * 1.32, 0.08, 0.12, WOOD); }
  // Sullivan's lattice hangs in the front of the arch: ribs that cross like stalks, a pointed drop in the middle.
  p.board(2.2, 1.55, (c, w, h) => {
    const k = w / 2.2, X = (z: number) => w / 2 - z * k, y = (v: number) => h - (v - 2.92) * k; c.clearRect(0, 0, w, h); c.strokeStyle = c.fillStyle = '#cdb888'; c.lineJoin = c.lineCap = 'round';
    c.save(); c.beginPath(); c.moveTo(X(1.02), y(3.0)); for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI; c.lineTo(X(Math.cos(a) * 1.02), y(3.38 + Math.sin(a) * 1.0)); } c.lineTo(X(-1.02), y(3.0)); c.lineTo(X(-0.84), y(3.0)); for (let i = 24; i >= 0; i--) { const a = (i / 24) * Math.PI; c.lineTo(X(Math.cos(a) * 0.84), y(3.28 + Math.sin(a) ** 0.8 * 0.5)); } c.lineTo(X(0.84), y(3.0)); c.closePath(); c.clip();
    c.lineWidth = 0.035 * k; for (const e of [1, -1]) for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(X(e * (0.2 + i * 0.05)), y(3.1 - i * 0.02), (0.55 + i * 0.13) * k, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(X(e * (1.25 - i * 0.03)), y(4.1 - i * 0.05), (0.35 + i * 0.13) * k, 0, Math.PI * 2); c.stroke(); } for (const e of [1, -1]) { c.beginPath(); c.arc(X(e * 0.72), y(3.72), 0.1 * k, 0, Math.PI * 2); c.stroke(); } c.restore();
    c.lineWidth = 0.05 * k; c.beginPath(); for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI; c.lineTo(X(Math.cos(a) * 0.99), y(3.38 + Math.sin(a) * 0.98)); } c.stroke(); c.lineWidth = 0.09 * k; c.beginPath(); c.moveTo(X(0.86), y(2.98)); for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI; c.lineTo(X(Math.cos(a) * 0.86), y(3.28 + Math.sin(a) ** 0.8 * 0.5)); } c.lineTo(X(-0.86), y(2.98)); c.stroke();
    c.beginPath(); c.moveTo(X(0), y(4.4)); c.bezierCurveTo(X(0.2), y(4.2), X(0.2), y(3.8), X(0), y(3.62)); c.bezierCurveTo(X(-0.2), y(3.8), X(-0.2), y(4.2), X(0), y(4.4)); c.fill(); c.globalCompositeOperation = 'destination-out'; for (const [z, v, a, b2] of [[0.055, 4.04, 0.03, 0.15], [-0.055, 4.04, 0.03, 0.15], [0, 3.76, 0.05, 0.05]]) { c.beginPath(); c.ellipse(X(z), y(v), a * k, b2 * k, 0, 0, Math.PI * 2); c.fill(); } c.globalCompositeOperation = 'source-over';
  }, 0.72, 2.92 + 1.55 / 2, 0, { px: 150, cut: true, key: 'sullivan' });
  // The gilt cross on top, and the two plaques.
  const g = (z0: number, z1: number, y0: number, y1 = y0) => bar(D, [0.4, y0, z0], [0.4, y1, z1], 0.06, 0xe3c765); D.box(0.4, 4.93, 0, 0.6, 0.1, 0.24, WOOD); g(0, 0, 4.95, 5.72); g(-0.19, 0.19, 5.45); g(-0.1, 0.1, 5.61); g(-0.12, 0.12, 5.25, 5.16);
  p.board(0.62, 0.48, (c, w, h) => { box(c, 0, 0, w, h, '#2b2a2c'); c.strokeStyle = '#8a7a55'; c.lineWidth = w * 0.012; c.strokeRect(w * 0.03, h * 0.04, w * 0.94, h * 0.92); const t = (s: string, y: number, q: number) => write(c, s, w / 2, h * y, w * 0.84, h * q, '#cbb684', { font: SERIF, weight: 700 }); t('HOLY TRINITY', 0.18, 0.13); t('CATHEDRAL', 0.35, 0.13); t('ORTHODOX CHURCH IN AMERICA', 0.51, 0.08); t('BUILT 1903', 0.67, 0.08); t('LOUIS H. SULLIVAN, ARCHITECT', 0.82, 0.08); }, 0.03, 2.44, 1.54, { px: 260 }); for (const [y, h, w] of [[2.5, 0.26, 0.54], [2.18, 0.32, 0.5]]) D.box(0.03, y, -1.55, 0.04, h, w, 0x2f2c2d, 0, 'k'); p.frame();
}

/** Drum with eight pointed windows under its star of eaves. */
function drum(p: Place) {
  const D = p.draw, o = DRUM, R = o.ap / C1, ring = (r: number) => Array.from({ length: 8 }, (_, i): [number, number] => [D0 + Math.cos(E + i * 2 * E) * r, Math.sin(E + i * 2 * E) * r]);
  p.block(ring(R), 9.6, 14.5); p.block(ring(5), 14.5, 16.6); p.block(ring(2.8), 16.6, 18.2); p.post(D0, 0, 1.2, 18, 24); crown(D, D0, o); onion(D, D0, 0.52, 19.5, 21.05, 22.85, 1.22, 25.2);
  for (let i = 0; i < 8; i++) {
    const a = i * 2 * E, w = o.ap * Math.tan(E); p.frame(D0 + Math.cos(a) * o.ap, 0, -Math.sin(a) * o.ap, a); fan(D, [[0, 10.9, w], [0, 10.9, -w], [0, o.wall, -w], [0, o.peak, 0], [0, o.wall, w]], WALL, STUCCO); D.box(0.04, 11.24, 0, 0.1, 0.26, w * 2, WOOD, 0, 'k');
    // Panes with a pointed head, a board frame, a hood with short ears.
    fan(D, [[0.04, 11.62, 0.52], [0.04, 11.62, -0.52], [0.04, 12.86, -0.52], [0.04, 13.4, 0], [0.04, 12.86, 0.52]], GLASS, M.WINDOW); strip(D, 0.06, -0.02, 0.02, 11.62, 13.35, 0x59615f); strip(D, 0.06, -0.52, 0.52, 12.4, 12.46, 0x59615f); for (const e of [1, -1]) { D.box(0.07, 12.22, e * 0.62, 0.14, 1.36, 0.2, WOOD, 0, 'kb'); bar(D, [0.07, 12.88, e * 0.62], [0.07, 13.56, 0], 0.2, WOOD); bar(D, [0.16, 13.26, e * 0.76], [0.16, 13.96, 0], 0.18, WOOD); D.box(0.13, 13.24, e * 0.86, 0.3, 0.16, 0.26, WOOD, 0, 'k'); fan(D, e > 0 ? [[0.08, 13.0, 0.66], [0.08, 13.64, 0], [0.08, 13.9, 0], [0.08, 13.24, 0.76]] : [[0.08, 13.64, 0], [0.08, 13.0, -0.66], [0.08, 13.24, -0.76], [0.08, 13.9, 0]], DEEP); } D.box(0.08, 11.52, 0, 0.18, 0.18, 1.6, WOOD, 0, 'k');
    p.frame(); D.beam(at(D0, a + E, R + 0.02, 11.1), at(D0, a + E, R + 0.02, o.wall), 0.2, WOOD);
  }
}

/** Round apse with its five windows, and the two low vestries beside it. */
function altar(p: Place) {
  const D = p.draw, n = 14, r = 2.7, pt = (i: number, q: number, y: number) => { const a = Q + (i / n) * Math.PI; return [A2 + Math.cos(a) * q, y, Math.sin(a) * q]; }, y0 = 7.12, y1 = 7.68, o = 0.78;
  p.block([[A2, -AZ], [S2, -AZ], [S2, AZ], [A2, AZ]], -0.6, 7.7); p.block(Array.from({ length: n + 1 }, (_, i): [number, number] => { const q = pt(i, r, 0); return [q[0], q[2]]; }), -0.6, 7.7);
  for (let i = 0; i < n; i++) {
    const P = (q: number, y: number) => [pt(i + 1, q, y), pt(i, q, y)], [a0, b0] = P(r, -0.6), [a1, b1] = P(r, y0 + 0.1); D.quad(a0, b0, b1, a1, WALL, STUCCO); const [e0, f0] = P(r + o, y0 + 0.2), [e1, f1] = P(r + o, y1), [g0, h0] = P(r, y0); D.quad(e0, f0, f1, e1, WOOD); D.quad(g0, h0, f0, e0, WOOD, B);
    D.quad(e1, f1, [S2, 8.95, 0], [S2, 8.95, 0], ROOF, SH); D.beam(pt(i + 0.5, r + 0.05, y0), pt(i + 0.5, r + o - 0.05, y0 + 0.16), 0.08, DEEP);
  }
  for (const s of [1, -1]) {
    p.frame((A2 + S2) / 2, 0, s * AZ, -s * Q); strip(D, 0, -0.95, 0.95, -0.6, y0 + 0.1, WALL, STUCCO); run(D, 0, [[-0.95, y1], [0.95, y1]], y1 - y0 - 0.2, o, WOOD); D.quad([0, y0, 0.95], [0, y0, -0.95], [o, y0 + 0.2, -0.95], [o, y0 + 0.2, 0.95], WOOD, B); p.frame();
    const c = [[A2, y1, s * (r + o)], [S2, y1, s * (AZ + o)], [S2, 8.95, 0], [S2, 8.95, 0]]; if (s < 0) D.quad(c[1], c[0], c[2], c[2], ROOF, SH); else D.quad(c[0], c[1], c[2], c[2], ROOF, SH);
    // Vestry: a block with a hipped roof in the corner.
    const zm = (s * (AZ + 4.6)) / 2, zo = s * 4.6; p.box((A2 + S2) / 2, 2, zm, S2 - A2, 5.2, 4.6 - AZ, WALL, STUCCO, 'tbf'); D.box((A2 + S2) / 2 - 0.08, 4.66, zm + s * 0.08, S2 - A2 + 0.16, 0.2, 4.6 - AZ + 0.16, WOOD, 0, 'f');
    { const e0 = [A2 - 0.16, 4.76, s * AZ], e1 = [A2 - 0.16, 4.76, zo + s * 0.16], e2 = [S2, 4.76, zo + s * 0.16], t = [S2, 5.83, s * AZ]; if (s > 0) { D.quad(e0, e1, t, t, ROOF, SH); D.quad(e1, e2, t, t, ROOF, SH); } else { D.quad(e1, e0, t, t, ROOF, SH); D.quad(e2, e1, t, t, ROOF, SH); } } p.frame((A2 + S2) / 2, 0, zo, -s * Q); strip(D, 0.03, -0.18, 0.18, 2.1, 3.95, GLASS, M.WINDOW); for (const e of [1, -1]) D.box(0.03, 3.02, e * 0.21, 0.08, 1.95, 0.07, WOOD, 0, 'k'); p.frame();
    D.cyl(A2 + 0.1, s * (AZ + 0.1), -0.2, 7.2, 0.07, 0.07, 6, WOOD, 0, false);
  }
  for (let i = -2; i <= 2; i++) { const a = Math.PI + i * 0.62; p.frame(A2 + Math.cos(a) * r, 0, -Math.sin(a) * r, a); strip(D, 0.05, -0.42, 0.42, 4.3, 5.6, GLASS, M.WINDOW); for (const e of [1, -1]) D.box(0.03, 4.95, e * 0.45, 0.12, 1.42, 0.07, WOOD, 0, 'k'); D.box(0.04, 5.64, 0, 0.12, 0.08, 0.98, WOOD, 0, 'k'); D.box(0.05, 4.95, 0, 0.08, 0.05, 0.84, WOOD, 0, 'k'); D.box(0.06, 4.2, 0, 0.18, 0.12, 1.06, WALL, STUCCO, 'k'); for (const z of [-0.21, 0, 0.21]) strip(D, 0.06, z - 0.012, z + 0.012, 4.3, 5.6, 0x565d5e); p.frame(); }
}

/** Belfry of open woodwork, the flared skirt over it, the small storey with its star of eaves, the slate tent and the onion. */
export function orthodoxTop(k: Kit) {
  const S = k.S, n = { turn: E }, R = 2.32, ap = R * C1; S.at(AT[0] - k.x, AT[1] - k.y, AT[2] - k.z, AT[3]);
  tier(S, T, 0, 12.78, 12.96, 2.44, 2.5, 8, DEEP, 0, { ...n, foot: true }); tier(S, T, 0, 12.96, 13.12, 2.56, 2.56, 8, WOOD, 0, { ...n, cap: true, foot: true });
  // Inside: a bell on its beam under a boarded ceiling that runs up into the storey above.
  for (let i = 0; i < 8; i++) { const a = i * 2 * E; S.quad(at(T, a - E, 2.3, 16.2), at(T, a + E, 2.3, 16.2), at(T, a + E, 1.2, 18), at(T, a - E, 1.2, 18), SOFFIT, B); } tier(S, T, 0, 17.95, 18, 1.2, 1.2, 8, SOFFIT, 0, { ...n, foot: true }); S.beam([T, 14.75, -2.1], [T, 14.75, 2.1], 0.2, PALE); for (const e of [1, -1]) { S.beam([T - 0.9, 13.1, e * 0.9], [T, 14.7, e * 0.9], 0.14, PALE); S.beam([T + 0.9, 13.1, e * 0.9], [T, 14.7, e * 0.9], 0.14, PALE); } bell(S, T, 14.6, 0, 0.6, 0x5b5138);
  for (let i = 0; i < 8; i++) {
    const a = i * 2 * E, w = R * S1, P = (u: number, y: number, d = 0) => at(T, a, ap + d, y, u), b = (u0: number, v0: number, u1: number, v1: number, t: number, d = 0) => S.beam(P(u0, v0, d), P(u1, v1, d), t, WOOD);
    // Corner post with a pale strip on its edge, rails with a rhomb between them, a cut-out arch.
    S.beam(at(T, a + E, R - 0.02, 13.1), at(T, a + E, R - 0.02, 16.5), 0.34, DEEP); S.beam(at(T, a + E, R + 0.12, 13.12), at(T, a + E, R + 0.12, 16.4), 0.13, PALE); for (const e of [1, -1]) b(e * (w - 0.2), 13.1, e * (w - 0.2), 16.4, 0.12);
    for (const y of [13.24, 13.42, 13.9, 14.04]) b(-w, y, w, y, 0.055); S.quad(P(0.52, 13.66, 0.02), P(0, 13.3, 0.02), P(-0.52, 13.66, 0.02), P(0, 14.02, 0.02), WOOD);
    b(-w, 16.1, w, 16.1, 0.18); for (const e of [1, -1]) { b(e * (w - 0.24), 14.95, e * 0.34, 15.62, 0.06); b(e * 0.34, 15.62, e * 0.2, 15.7, 0.06); b(e * 0.2, 15.7, 0, 15.95, 0.06); b(e * (w - 0.2), 15.35, e * 0.3, 16.05, 0.04); b(e * 0.5, 15.45, e * 0.5, 16.05, 0.04); b(e * (w - 0.22), 15.7, e * 0.36, 15.7, 0.04); }
    // The storey above: pale panels between dark mullions, lattice in its gables.
    const q = LOFT.ap, v = q * Math.tan(E), L = (u: number, y: number, d = 0) => at(T, a, q + d, y, u); fan(S, [L(v, 17.7), L(-v, 17.7), L(-v, LOFT.wall), L(0, LOFT.peak), L(v, LOFT.wall)], WOOD); for (const [u, s] of [[-0.6, 0.18], [-0.23, 0.32], [0.23, 0.32], [0.6, 0.18]]) S.quad(L(u + s / 2, 17.98, 0.02), L(u - s / 2, 17.98, 0.02), L(u - s / 2, 19.08, 0.02), L(u + s / 2, 19.08, 0.02), 0xd9d0b2, Math.abs(u) < 0.3 ? M.WINDOW : 0); for (const u of [-0.42, 0, 0.42]) S.beam(L(u, 17.8, 0.05), L(u, 19.15, 0.05), 0.07, WOOD); for (const e of [1, -1]) S.beam(L(e * 0.5, 19.25, 0.04), L(e * 0.1, 19.75, 0.04), 0.035, 0x8d7466); S.beam(at(T, a + E, q / C1, 17.75), at(T, a + E, q / C1, 19.3), 0.16, WOOD); S.beam(L(-v, 19.14, 0.03), L(v, 19.14, 0.03), 0.1, WOOD);
    // Skirt: soffit in pale and dark fields, a fascia with small brackets.
    const f = (r: number, y: number, e: number) => at(T, a + e * E, r, y); S.quad(f(3.24, 16.48, -1), f(3.24, 16.48, 1), f(2.3, 16.38, 1), f(2.3, 16.38, -1), SOFFIT); S.beam(f(3.2, 16.46, 1), f(2.35, 16.36, 1), 0.12, WOOD); for (let j = 0; j < 6; j++) { const u = (j - 2.5) * 0.4; S.beam(at(T, a, 3.24 * C1 + 0.02, 16.5, u), at(T, a, 3.24 * C1 + 0.02, 16.74, u), 0.07, DEEP); }
  }
  tier(S, T, 0, 16.46, 16.76, 3.24, 3.26, 8, WOOD, 0, n); tier(S, T, 0, 16.76, 16.95, 3.36, 3.4, 8, WOOD, 0, n); tier(S, T, 0, 16.75, 16.76, 3.22, 3.36, 8, DEEP, 0, n); tier(S, T, 0, 16.95, 17.75, 3.4, 2.2, 8, ROOF, SH, n);
  crown(S, T, LOFT); onion(S, T, 0.36, 23.8, 25.15, 27.05, 0.9, 29.1);
}

/** The rectory next door, on its mapped outline: stucco like the church, a gable to the street with a long balcony, an arched porch, dormers. */
function rectory(p: Place) {
  const D = p.draw, f = -7.3, b = -26.9, n = -11.35, s = -23.6, m = (n + s) / 2, w = n - s, e = 7.65, top = 11.5, win = (E2: Shape, z: number, y: number, a: number, h: number, bars = 1) => { strip(E2, 0.03, z - a / 2, z + a / 2, y, y + h, GLASS, M.WINDOW); for (const k of [1, -1]) E2.box(0.04, y + h / 2, z + k * (a / 2 + 0.05), 0.1, h + 0.1, 0.1, WOOD, 0, 'k'); E2.box(0.05, y + h + 0.05, z, 0.12, 0.1, a + 0.2, WOOD, 0, 'k'); E2.box(0.08, y - 0.06, z, 0.18, 0.1, a + 0.3, WOOD, 0, 'k'); for (let k = 1; k <= bars; k++) strip(E2, 0.06, z - a / 2, z + a / 2, y + (h * k) / (bars + 1) - 0.03, y + (h * k) / (bars + 1) + 0.03, 0xd9d4c6); };
  p.box((f + b) / 2, 3.5, m, f - b, 8.4, w, WALL, STUCCO, 'tb'); p.box(-25.25, 2.3, -10.4, 9.1, 5.8, 4.1, WALL, STUCCO, 'b'); D.box(-25.25, 5.25, -10.4, 9.3, 0.14, 4.3, STONE); D.box((f + b) / 2, 0, m, f - b + 0.12, 1, w + 0.12, 0xc9c3b3, STUCCO, 'tb');
  // Roof with wide eaves on brackets and brown boards up the gables.
  const o = 0.75, k = (top - e) / (w / 2), P = (x: number, z: number) => [x, e + (w / 2 + o - Math.abs(z - m)) * k - o * k + 0.12, z]; for (const q of [1, -1]) { const c = [P(b - 0.5, m + q * (w / 2 + o)), P(f + o, m + q * (w / 2 + o)), P(f + o, m), P(b - 0.5, m)]; if (q < 0) c.reverse(); D.quad(c[0], c[1], c[2], c[3], 0x77756b, SH); for (const x of [f + o, b - 0.5]) bar(D, down(P(x, m + q * (w / 2 + o)), 0.13), down(P(x, m), 0.13), 0.26, WOOD); D.quad(down(P(b - 0.5, m + q * (w / 2 + o)), 0.24), down(P(f + o, m + q * (w / 2 + o)), 0.24), [f + o, e - 0.16, m + (q * w) / 2], [b - 0.5, e - 0.16, m + (q * w) / 2], DEEP); D.box((f + b + 0.25) / 2, e - o * k + 0.02, m + q * (w / 2 + o), f - b + o + 0.5, 0.22, 0.1, WOOD); }
  for (const x of [f, b]) { const c = [[x, e - 0.1, x === f ? n : s], [x, e - 0.1, x === f ? s : n], [x, top, m]]; fan(D, c, WALL, STUCCO); } p.slopes([f, m], [b, m], w / 2, e, top); D.box(-22, 11, -13.6, 0.9, 4.4, 1.1, 0x8d7a66, M.BRICK, 'b');
  for (const x of [-12.6, -17.4]) { const y = P(x, n - 0.9)[1]; D.box(x, y + 0.55, n - 1.9, 1.7, 1.7, 2.2, WALL, STUCCO, 'tb'); for (const q of [1, -1]) D.quad([x + q * 1.1, y + 1.3, n - 0.65], [x, y + 2.15, n - 0.65], [x, y + 2.15, n - 4], [x + q * 1.1, y + 1.3, n - 3.4], 0x77756b, SH); fan(D, [[x + 0.85, y + 1.38, n - 0.79], [x - 0.85, y + 1.38, n - 0.79], [x, y + 2.05, n - 0.79]].reverse(), WALL, STUCCO); p.frame(x, 0, n - 0.8, -Q); win(D, 0, y + 0.15, 0.95, 1.1); for (const q of [1, -1]) bar(D, [0.12, y + 1.28, q * 1.1], [0.12, y + 2.14, 0], 0.13, WOOD); p.frame(); }
  // Front: balcony, glass door and a bay above, the arched door in its porch and three windows below.
  p.frame(f, 0, 0); D.box(0.55, 3.62, -17.9, 1.1, 0.3, 8.6, WOOD); teeth(D, 0, [[-22.1, 3.47], [-13.7, 3.47]], 0, 0.2, 0.9, 0.14, 1.2, DEEP); for (const y of [3.95, 4.6]) D.box(1.03, y, -17.9, 0.12, 0.12, 8.6, WOOD); for (let i = 0; i < 40; i++) D.box(1.03, 4.28, -22.05 + i * 0.213, 0.05, 0.6, 0.09, WOOD, 0, 'tb'); for (const z of [-22.1, -13.7]) { D.box(1.03, 4.2, z, 0.2, 1.1, 0.2, WOOD); D.box(0.5, 4.2, z, 1, 0.9, 0.08, WOOD); }
  strip(D, 0.05, -15.5, -14.1, 3.9, 6.1, GLASS, M.WINDOW); for (const z of [-15.5, -14.8, -14.1]) D.box(0.07, 5, z, 0.12, 2.3, 0.11, WOOD, 0, 'k'); D.box(0.07, 6.14, -14.8, 0.12, 0.14, 1.6, WOOD, 0, 'k'); D.box(0.4, 5, -18.3, 0.8, 2.6, 3, WALL, STUCCO, 'k'); p.frame(f + 0.8, 0, 0); for (const z of [-19.05, -17.55]) win(D, z, 4.2, 0.9, 1.7); p.frame(f, 0, 0); { const c = [[1, 6.3, -16.5], [1, 6.3, -20.1], [0, 7, -19.2], [0, 7, -17.4]]; D.quad(c[0], c[1], c[2], c[3], 0x77756b, SH); D.quad([0, 6.3, -16.5], c[0], c[3], c[3], 0x77756b, SH); D.quad(c[1], [0, 6.3, -20.1], c[2], c[2], 0x77756b, SH); D.box(0.5, 6.25, -18.3, 1, 0.14, 3.6, WOOD); } win(D, -22, 4.2, 1, 1.8);
  for (const z of [-17, -19.2, -21.4]) win(D, z, 1.4, 1.2, 1.5); D.box(0.4, 1.4, -12, 0.9, 3.6, 0.5, WALL, STUCCO, 'kb'); for (const q of [1, -1]) D.quad([0.95, 3.1, -12 + q * 0.42], [0.95, 3.6, -12], [-0.05, 3.6, -12], [-0.05, 3.1, -12 + q * 0.42], WOOD); fan(D, [[0.86, 3.15, -11.74], [0.86, 3.15, -12.26], [0.86, 3.5, -12]], WALL, STUCCO);
  fan(D, [[0.04, 0.6, -12.7], [0.04, 0.6, -14.2], ...Array.from({ length: 9 }, (_, i) => { const a = (1 - i / 8) * Math.PI; return [0.04, 2.6 + Math.sin(a) * 0.75, -13.45 + Math.cos(a) * 0.75]; })], 0x5b2f28, B); strip(D, 0.06, -14.05, -12.85, 2.62, 2.72, DEEP); strip(D, 0.06, -13.47, -13.43, 0.6, 2.6, DEEP); D.box(0.5, 0.42, -13.45, 1, 0.4, 2, STONE); D.box(0.9, 0.24, -13.45, 1.1, 0.36, 2, STONE); p.frame();
  // The side towards the church.
  p.frame(0, 0, n, -Q); for (const [x, y, a, h] of [[-9, 4.7, 0.95, 1.9], [-12.4, 5, 0.6, 0.9], [-14.6, 5, 0.5, 1], [-17, 4.7, 0.9, 1.9], [-13.3, 3, 0.95, 1.9], [-9.2, 1, 0.9, 1.9], [-11.8, 1.1, 0.9, 1.9], [-18.6, 1.2, 1, 1.8]]) win(D, -x, y, a, h); D.box(0.04, 1.2, 15.6, 0.08, 2.1, 0.9, 0x5b2f28, B, 'k'); p.frame(); p.frame(0, 0, s, Q); for (const x of [-10, -14, -18, -22]) for (const y of [1.2, 4.7]) win(D, x, y, 1, 1.8); p.frame(); p.frame(b, 0, 0, Math.PI); for (const z of [14, 17.5, 21]) for (const y of [1.2, 4.7]) win(D, z, y, 1, 1.7); p.frame(); D.cyl(-16, n + 0.1, 0, e, 0.07, 0.07, 6, WOOD, 0, false);
  railing(p, [[0.9, -7.6], [0.9, -12.4]], 1.15, 0x1d1f20); railing(p, [[0.9, -14.6], [0.9, -23.6]], 1.15, 0x1d1f20); pave(p, f + 1.4, 3.4, -14.4, -12.5, 0xc6c3ba, M.CONCRETE, 1, 0.05);
}
