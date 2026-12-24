import { M } from '../../game/art';
import { win } from '../exteriors/facade';
import { box, write, type Kit } from '../exteriors/kit';

/** Midwest Buddhist Temple, after photos: a podium of ribbed concrete with broad steps between two walls, on it a hall of white panels between dark posts under
 *  a wide brown roof with a small gable on top. The podium reaches out from the measured walls toward Menomonee Street. */
const CUT = M.CONCRETE, GREY = 0x8f897c, RIB = 0x7d776b, WHITE = 0xe9e7e1, WOOD = 0x33261f, ROOF = 0x4d3c32, UP = 2.4;
export function temple(k: Kit) {
  // The front wall of the hall runs from (851, 608.5) to (823.3, 609.2). +x looks north to the street, -z is west.
  const p = k.wall(850.6, 608.55, 823.3, 609.24), S = p.draw, W = 27.3, lo = Math.min(p.under(8, 0), p.under(8, 10), p.under(8, -10), 0) - 0.4;
  // Podium: one block each side of the steps, the landing behind them.
  const D = 7.2, half = 4.2;
  for (const s of [1, -1]) {
    const a = s * half, b = s * (W / 2 + 0.6), z0 = Math.min(a, b), z1 = Math.max(a, b), m = (a + b) / 2, l = z1 - z0;
    p.box(D / 2, (UP + 0.7 + lo) / 2, m, D, UP + 0.7 - lo, l, GREY, CUT, 'b'); S.box(D / 2, UP + 0.76, m, D + 0.2, 0.14, l + 0.2, 0xa29c8f, CUT, 'b');
    for (let z = z0 + 0.25; z < z1; z += 0.42) S.box(D + 0.04, (UP + lo) / 2 + 0.2, z, 0.08, UP - lo + 0.4, 0.16, RIB, CUT, 'kbt');
    S.box(D + 0.06, 1.05, a + s * 1.5, 0.12, 2.2, 1.15, WOOD, M.BOARDS, 'k'); // door in the podium
    p.board(1, 1, (c, w) => { c.clearRect(0, 0, w, w); c.fillStyle = '#23211e'; c.beginPath(); c.arc(w / 2, w / 2, w * 0.48, 0, 7); c.fill(); write(c, s > 0 ? 'MIDWEST' : 'BUDDHIST', w / 2, w * 0.4, w * 0.74, w * 0.16, '#d9d2c0'); write(c, 'TEMPLE', w / 2, w * 0.62, w * 0.6, w * 0.16, '#d9d2c0'); }, D + 0.14, 2.35, a + s * 2.9, { cut: true, key: `round${s}` });
  }
  const rise = 3.6, y0 = p.under(D + 1.2, 0); p.floor(-0.2, -half, D - rise + 1.2, half, UP, 0xb4aea2, CUT); p.stairs(D + 1.2, y0, 0, D - rise + 1.2, UP, 0, half * 2, 0xb4aea2, CUT);
  S.cyl(D - 1, 0, 1.6, 2.5, 0.03, 0.03, 6, WOOD);
  p.fence(D + 1.2, half, D, half, -0.5, 1.2).fence(D + 1.2, -half, D, -half, -0.5, 1.2);
  // Hall: panels and posts over the podium.
  const y = UP, eaves = 5.35; for (let i = 0; i <= 8; i++) { const z = -W / 2 + 0.2 + ((W - 0.4) * i) / 8; S.box(0.1, (y + eaves) / 2, z, 0.24, eaves - y, 0.26, WOOD, 0, 'k'); }
  S.quad([0.05, y, W / 2], [0.05, y, -W / 2], [0.05, eaves, -W / 2], [0.05, eaves, W / 2], WHITE); for (const v of [y + 0.1, y + 1.95, eaves - 0.12]) S.box(0.09, v, 0, 0.16, 0.2, W, WOOD, 0, 'k');
  S.box(0.12, y + 1.05, 0, 0.2, 2.1, 5.2, WOOD, 0, 'k'); for (let i = 0; i < 4; i++) win(S, 0.23, y + 0.12, (i - 1.5) * 1.25, 1.1, 1.9, { cols: 2, rows: 4, frame: WOOD, sill: false, lit: true });
  S.ball(0.4, eaves - 0.7, 0, 0.26, 0.26, 0.26, 8, WOOD);
  // Roof: a low slope all round, turned up a little at the corners, then the gable.
  const mid = -15.7, hx = 15.9, hz = W / 2 + 0.1, over = 2.1, X = (u: number) => mid + u, skirt = (a: number, b: number, c: number, d: number, e0: number, e1: number) => {
    const O = [[a, b], [a, -b], [-a, -b], [-a, b]], I = [[c, d], [c, -d], [-c, -d], [-c, d]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, q = (r: number[], h: number) => [X(r[0]), h, r[1]]; const m = (r: number[], t: number[]) => [(r[0] + t[0]) / 2, (r[1] + t[1]) / 2];
      const om = m(O[i], O[j]), im = m(I[i], I[j]); S.quad(q(O[i], e0 + 0.35), q(om, e0), q(im, e1), q(I[i], e1), ROOF, M.SHINGLE, true); S.quad(q(om, e0), q(O[j], e0 + 0.35), q(I[j], e1), q(im, e1), ROOF, M.SHINGLE, true);
      for (const [g, h, u, v] of [[O[i], om, 0.35, 0], [om, O[j], 0, 0.35]] as const) S.beam(q(g, e0 + u - 0.08), q(h, e0 + v - 0.08), 0.24, WOOD); }
  };
  skirt(hx + over, hz + over, hx - 6, hz - 6.4, eaves - 0.05, eaves + 1.35);
  const r0 = eaves + 1.35, r1 = r0 + 2.55, w = hz - 6.4, l = hx - 6, G = (x: number, yy: number, z: number) => [X(x), yy, z];
  for (const s of [1, -1]) { const e = l + 0.9; if (s > 0) S.quad(G(-e, r0 - 0.15, w + 0.45), G(e, r0 - 0.15, w + 0.45), G(e, r1, 0), G(-e, r1, 0), ROOF, M.SHINGLE, true); else S.quad(G(e, r0 - 0.15, -w - 0.45), G(-e, r0 - 0.15, -w - 0.45), G(-e, r1, 0), G(e, r1, 0), ROOF, M.SHINGLE, true);
    const f = s * l; for (let i = 0; i < 7; i++) { const v = r0 + i * 0.33, h = w * (1 - (i * 0.33 + 0.16) / 2.55); if (h > 0.2) S.box(X(f), v + 0.12, 0, 0.12, 0.2, h * 2, i % 2 ? 0x3d2d25 : 0x54402f, 0); }
    if (s > 0) S.quad(G(f - 0.08, r0, w), G(f - 0.08, r0, -w), G(f - 0.08, r1, 0), G(f - 0.08, r1, 0), 0x2b211c); else S.quad(G(f + 0.08, r0, -w), G(f + 0.08, r0, w), G(f + 0.08, r1, 0), G(f + 0.08, r1, 0), 0x2b211c);
    for (const t of [1, -1]) S.beam(G(s * e, r0 - 0.1, t * (w + 0.45)), G(s * e, r1 + 0.05, 0), 0.26, WOOD); S.box(X(s * e), r1 + 0.3, 0, 0.3, 0.8, 0.22, WOOD); }
  S.box(mid, r1 + 0.08, 0, l * 2 + 1.8, 0.26, 0.4, WOOD);
  p.slopes([X(-l), 0], [X(l), 0], w, r0, r1); p.block([[X(-hx - 1), -hz - 1], [X(hx + 1), -hz - 1], [X(hx + 1), hz + 1], [X(-hx - 1), hz + 1]], eaves - 0.1, eaves + 0.7);
  sign(k);
}
/** The name at the walk. */
function sign(k: Kit) {
  const p = k.at(829.2, 598, Math.PI / 2), S = p.draw; S.box(0, 0.75, 0, 0.22, 1, 2.3, GREY, CUT); p.block([[-0.12, -1.15], [0.12, -1.15], [0.12, 1.15], [-0.12, 1.15]], -0.2, 1.25);
  p.board(2.1, 0.78, (c, w, h) => { box(c, 0, 0, w, h, '#2b2420'); write(c, 'MIDWEST BUDDHIST TEMPLE', w / 2, h * 0.38, w * 0.92, h * 0.26, '#e9e2d0'); write(c, '435 WEST MENOMONEE', w / 2, h * 0.74, w * 0.6, h * 0.15, '#c8bfa8', { weight: 600 }); }, 0.12, 0.78, 0);
}
