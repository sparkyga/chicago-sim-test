import { M } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { bar, cross, pitched, square, stage } from './roofs';

/** Spires that show from far beyond the detailed blocks. The churches themselves are in churches.ts and stmichael.ts and come when somebody is near. */

const ST = M.STONE, G = M.GLOSS, Q = Math.PI / 2;
/** Origin (front door), ground height and turn of each church. +x points out of the front. */
export const AT = {
  michael: [762.7, 5.85, 806, Q + 0.0198], alphonsus: [-1155.45, 6.5, -1762.95, 0.0245],
} as const;
export type Name = keyof typeof AT;
export const B = M.BRICK, CUT = M.CONCRETE, ROOF = M.SHINGLE, brick = 0x9c6250, st = 0xddd6c6, dim = 0xb9b1a0, slate = 0x59636b, spire = 0x4c5857, wood = 0xb06a32, pane = 0x66746a, blind = 0x764a3e, lead = 0x434d4e;
export const X = -5.5, Z = 18.2;
export const H4 = 4.25, CUTOFF = 1.15, EAVES = 46, TIP = 49.4;
/** The tower from the first stage up, seen from all over the neighbourhood. 88 m to the top of the cross. */
export function michaelTower(S: Shape) {
  S.box(X, 20.5, Z, 9.2, 25, 9.2, brick, B, 'tb'); S.box(X, 33.2, Z, 9.7, 0.5, 9.7, st, CUT); S.box(X, 33.58, Z, 9.95, 0.26, 9.95, 0xe9e3d5, CUT);
  for (const i of [1, -1]) for (const j of [1, -1]) { const x = X + i * 4.05, z = Z + j * 4.05; S.box(x, 34.6, z, 1.5, 1.8, 1.5, brick, B, 'b'); S.box(x, 35.55, z, 1.75, 0.24, 1.75, st, CUT); stage(S, x, z, 35.6, 36.6, 0.72, 0.62, 8, st, CUT, { turn: Math.PI / 8 }); stage(S, x, z, 36.6, 37.7, 0.78, 0.06, 8, st, CUT, { turn: Math.PI / 8 }); S.ball(x, 37.75, z, 0.13, 0.17, 0.13, 6, st, CUT); }
  const e = H4 - CUTOFF;
  for (const t of [0, 1, 2, 3]) {
    const c = Math.cos(t * Q), s = Math.sin(t * Q), P = (u: number, v: number, y: number) => [X + c * u - s * v, y, Z + s * u + c * v];
    S.quad(P(H4, e, 33.6), P(H4, -e, 33.6), P(H4, -e, EAVES), P(H4, e, EAVES), brick, B); S.quad(P(H4, e, EAVES), P(H4, -e, EAVES), P(H4, 0, TIP), P(H4, 0, TIP), brick, B); S.quad(P(H4, -e, 33.6), P(e, -H4, 33.6), P(e, -H4, EAVES), P(H4, -e, EAVES), brick, B);
    // Dark metal along the edges, and the roofs that run from the gables into the spire.
    for (const k of [1, -1]) { bar(S, P(H4 + 0.1, k * (e + 0.06), EAVES + 0.02), P(H4 + 0.1, 0, TIP + 0.14), 0.4, lead); S.quad(P(H4 + 0.1, k * e, EAVES + 0.1), P(H4 + 0.1, 0, TIP + 0.2), P(0.5, 0, TIP + 0.2), P(0.5, k * e, EAVES + 0.1), spire, ROOF, true); }
    bar(S, P(H4 + 0.1, -e, EAVES + 0.02), P(e, -H4 - 0.1, EAVES + 0.02), 0.4, lead); S.quad(P(H4 + 0.1, -e, EAVES + 0.14), P(e, -H4 - 0.1, EAVES + 0.14), P(0, -0.5, EAVES + 1.8), P(0.5, 0, EAVES + 1.8), spire, ROOF, true);
    // Small windows with their own roofs at the foot of the spire.
    { const u = 2.75, h = 50.6; for (const k of [1, -1]) S.quad(P(u + 0.5, k * 0.62, h), P(u + 0.5, 0, h + 1.5), P(u - 1.1, 0, h + 1.5), P(u - 1.1, k * 0.62, h), lead, 0, true); S.quad(P(u + 0.42, 0.55, h - 0.9), P(u + 0.42, -0.55, h - 0.9), P(u + 0.42, -0.55, h), P(u + 0.42, 0.55, h), 0x2b3030); S.quad(P(u + 0.42, 0.55, h), P(u + 0.42, -0.55, h), P(u + 0.42, 0, h + 1.3), P(u + 0.42, 0, h + 1.3), 0x2b3030); for (const k of [1, -1]) S.quad(P(u + 0.42, k * 0.55, h - 0.9), P(u - 1, k * 0.55, h - 0.9), P(u - 1, k * 0.55, h), P(u + 0.42, k * 0.55, h), spire, ROOF, true); }
  }
  stage(S, X, Z, 46.2, 53.5, 4.3, 3.05, 8, spire, ROOF, { turn: Math.PI / 8 }); stage(S, X, Z, 53.5, 80.6, 3.05, 0.42, 8, spire, ROOF, { turn: Math.PI / 8 });
  for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * (Math.PI / 4); S.beam([X + Math.cos(a) * 3.07, 53.5, Z + Math.sin(a) * 3.07], [X + Math.cos(a) * 0.44, 80.6, Z + Math.sin(a) * 0.44], 0.16, 0x66716f); }
  // The cross stands on a dark collar with eight sides.
  stage(S, X, Z, 80.4, 81.0, 0.5, 0.95, 8, lead, 0, { turn: Math.PI / 8 }); stage(S, X, Z, 81.0, 81.7, 0.95, 0.95, 8, lead, 0, { turn: Math.PI / 8 }); stage(S, X, Z, 81.7, 82.4, 1.05, 0.4, 8, lead, 0, { turn: Math.PI / 8, cap: true });
  S.box(X, 85.1, Z, 0.5, 5.8, 0.5, 0xb8954a, M.GLOSS, 'b'); S.box(X, 85.9, Z, 0.5, 0.5, 3.7, 0xb8954a, M.GLOSS);
}

/** Spires, domes and tower tops, which show from far beyond the detailed blocks. In world coordinates; one draw call, always there.
 *  The Robey and the churches with files of their own have stand-ins there, see standins.ts. */
export function steeples() {
  const S = new Shape(), at = (n: Name) => { const [x, y, z, a] = AT[n]; S.at(x, y, z, a); };

  at('michael'); michaelTower(S);
  at('alphonsus');
  { // A spire over the middle of the front.
    const st = 0xccc2aa, x = -5;
    S.box(x, 23, 0, 9.8, 30, 9.8, st, ST, 'tb'); S.box(x, 38.2, 0, 10.8, 0.8, 10.8, 0xe0d7c0, CUT);
    for (const i of [1, -1]) for (const j of [1, -1]) { S.box(x + i * 4.4, 39.4, j * 4.4, 1.2, 3.6, 1.2, st, ST, 'b'); square(S, x + i * 4.4, j * 4.4, 41.2, 47, 0.7, 0.04, 0x7fa893, G); }
    for (const t of [0, 1, 2, 3]) { const c = Math.cos(t * Q), s = Math.sin(t * Q); pitched(S, [x + c * 4.8, s * 4.8], [x + c * 1.5, s * 1.5], 2.9, 38.6, 45.6, st, ST); }
    // The spire is of copper gone green: a wide skirt, a ring of small gables a third of the way up, and knobs below the cross.
    const gr = 0x7fa893; stage(S, x, 0, 38.6, 49.5, 4.8, 2.35, 8, gr, G, { turn: Math.PI / 8 }); stage(S, x, 0, 49.3, 50.0, 2.75, 2.6, 8, 0x6b9480, G, { turn: Math.PI / 8 }); stage(S, x, 0, 50, 64.6, 2.2, 0.32, 8, gr, G, { turn: Math.PI / 8 });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), f = 2.5; S.quad([x + c * f + s * 0.8, 49.9, s * f - c * 0.8], [x + c * f - s * 0.8, 49.9, s * f + c * 0.8], [x + c * 2.1, 52.4, s * 2.1], [x + c * 2.1, 52.4, s * 2.1], 0x6b9480, G, true); S.beam([x + c * 2.15, 52.2, s * 2.15], [x + c * 2.15, 53.2, s * 2.15], 0.12, 0x6b9480, G); }
    for (const [h, q] of [[60.2, 0.95], [61.7, 0.8], [63.2, 0.65], [64.6, 0.55]]) for (let i = 0; i < 4; i++) { const a = i * Q; S.ball(x + Math.cos(a) * q, h, Math.sin(a) * q, 0.24, 0.3, 0.24, 6, 0x6b9480, G); } cross(S, x, 0, 64.6, 3.8, 0xc9a24a, G, Q);
  }
  return S;
}
