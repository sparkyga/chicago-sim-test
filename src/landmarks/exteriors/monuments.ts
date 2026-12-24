import earcut from 'earcut';
import { M, solid } from '../../game/art';
import { Shape } from '../../world/build/shape';
import { C } from '../../world/classes';
import { type Kit, type Place } from './kit';

const G = M.GLOSS;

/** Level surface over a world outline: drawn and walked on. */
export function slab(p: Place, ring: [number, number][], y: number, color: number, code: number, th = 0.3) {
  const flat = ring.flat(), t = earcut(flat), D = p.draw, L = ring.map(([x, z]) => p.local(x, p.y + y, z));
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = [t[i], t[i + 1], t[i + 2]].map((e) => L[e]), up = (b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]) < 0;
    if (up) D.quad(a, b, c, c, color, code); else D.quad(a, c, b, b, color, code);
    const w = [t[i], t[i + 1], t[i + 2]].map((e) => [ring[e][0], p.y + y, ring[e][1]]);
    p.floors.tri3(w[0], w[1], w[2], th, C.PAVED);
  }
}

/** The table with a move left to play, and how far the white rook has got: 1 when it has been played. */
export const CHESS = { x: 2073.68, z: 959.95, id: 'ext:chess' };
/** White to move and mate: the rook goes from its own back row to the other one. White sits towards -z. */
export function endgame(k: Kit, p: Place, x: number, z: number) {
  const D = p.draw, s = 0.084, y = 0.803, W = 0xf3eee0, K = 0x2b2622;
  /** File 0..7 from the left of the board, row 1..8 from White's side. */
  const at = (f: number, r: number): [number, number] => [x + (f - 3.5) * s, z + (r - 4.5) * s];
  const pawn = (f: number, r: number, c: number) => { const [u, v] = at(f, r); D.cyl(u, v, y, y + 0.012, 0.026, 0.024, 9, c, G); D.cyl(u, v, y + 0.012, y + 0.045, 0.016, 0.01, 8, c, G); D.ball(u, y + 0.055, v, 0.016, 0.016, 0.016, 8, c, G); };
  const rook = (S: Shape, u: number, v: number, c: number) => { S.cyl(u, v, y, y + 0.014, 0.03, 0.028, 10, c, G); S.cyl(u, v, y + 0.014, y + 0.06, 0.02, 0.017, 10, c, G); S.cyl(u, v, y + 0.06, y + 0.085, 0.026, 0.026, 10, c, G); };
  const king = (f: number, r: number, c: number) => { const [u, v] = at(f, r); D.cyl(u, v, y, y + 0.014, 0.031, 0.029, 10, c, G); D.cyl(u, v, y + 0.014, y + 0.09, 0.022, 0.013, 10, c, G); D.cyl(u, v, y + 0.09, y + 0.11, 0.014, 0.024, 10, c, G); D.box(u, y + 0.128, v, 0.008, 0.036, 0.008, c, G); D.box(u, y + 0.13, v, 0.026, 0.008, 0.008, c, G); };
  for (const f of [5, 6, 7]) { pawn(f, 2, W); pawn(f, 7, K); }
  pawn(0, 3, W); pawn(1, 6, K); king(6, 1, W); king(6, 8, K); rook(D, ...at(0, 2), K);
  // The white rook is a part of its own, because it moves.
  const S = new Shape(), [u, v] = at(4, 1); rook(S, 0, 0, W); const m = solid(S), [X, Y, Z] = p.world(u, 0, v), [A, , B] = p.world(at(4, 8)[0], 0, at(4, 8)[1]);
  m.position.set(X - k.x, Y - k.y, Z - k.z); k.extra.push(m);
  let f = k.g.store.data.counts[CHESS.id] ? 1 : 0;
  k.each.push((dt) => { const to = k.g.store.data.counts[CHESS.id] ? 1 : 0; f += Math.sign(to - f) * Math.min(Math.abs(to - f), dt * 1.4); const e = f * f * (3 - 2 * f); m.position.set(X + (A - X) * e - k.x, Y - k.y + Math.sin(e * Math.PI) * 0.05, Z + (B - Z) * e - k.z); });
}
