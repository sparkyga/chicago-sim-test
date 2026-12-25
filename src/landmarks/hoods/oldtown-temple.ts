import { M } from '../../game/art';
import { win } from '../exteriors/facade';
import { box, write, type Kit } from '../exteriors/kit';

/** Midwest Buddhist Temple: the front after a photo, the rest after the county's aerial photos of 2017 and 2025. The measured walls are a podium of ribbed concrete with a terrace on it.
 *  The hall stands back from its edge: white panels between dark posts under a wide roof of pale metal, hipped below and gabled above. Broad steps lead up from Menomonee Street. */
const CUT = M.CONCRETE, GREY = 0x8f897c, RIB = 0x7d776b, WHITE = 0xe9e7e1, WOOD = 0x33261f, ROOF = 0x97a3ae, UP = 2.45;
type P3 = number[];
export function temple(k: Kit) {
  // The front wall runs from (851, 608.5) to (823.3, 609.2). +x looks north to the street, +z is east.
  const p = k.wall(850.6, 608.55, 823.3, 609.24), S = p.draw, W = 27.3, half = 6, lo = Math.min(p.under(1, 0), p.under(1, 12), p.under(1, -12), 0) - 0.4;
  for (const s of [1, -1]) {
    const a = s * half, b = (s * W) / 2, z0 = Math.min(a, b), z1 = Math.max(a, b);
    for (let z = z0 + 0.25; z < z1; z += 0.42) S.box(0.06, (UP + lo) / 2, z, 0.1, UP - lo, 0.16, RIB, CUT, 'kbt');
    S.box(0.1, 1.05, a + s * 1.5, 0.12, 2.2, 1.15, WOOD, M.BOARDS, 'k'); // door in the podium
    p.board(1, 1, (c, w) => { c.clearRect(0, 0, w, w); c.fillStyle = '#23211e'; c.beginPath(); c.arc(w / 2, w / 2, w * 0.48, 0, 7); c.fill(); write(c, s > 0 ? 'MIDWEST' : 'BUDDHIST', w / 2, w * 0.4, w * 0.74, w * 0.16, '#d9d2c0'); write(c, 'TEMPLE', w / 2, w * 0.62, w * 0.6, w * 0.16, '#d9d2c0'); }, 0.2, 1.75, a + s * 3.6, { cut: true, key: `round${s}` });
    // Cheeks beside the steps.
    p.box(2.1, (UP + 0.5 + lo) / 2, s * (half + 0.2), 4.2, UP + 0.5 - lo, 0.4, GREY, CUT, 'b'); S.box(2.1, UP + 0.55, s * (half + 0.2), 4.3, 0.12, 0.52, 0xa29c8f, CUT, 'b');
  }
  const y0 = p.under(4.2, 0); p.stairs(4.2, y0, 0, -0.1, UP, 0, half * 2, 0xb4aea2, CUT); for (const z of [-2, 2]) { S.beam([4.1, y0 + 0.9, z], [0, UP + 0.9, z], 0.05, WOOD); for (const [x, y] of [[4.1, y0], [2, (y0 + UP) / 2], [0, UP]]) S.beam([x, y, z], [x, y + 0.9, z], 0.05, WOOD); }
  // A low wall round the terrace, open at the steps.
  const E: [number, number][] = EDGE.map(([x, z]) => { const [X, , Z] = p.world(0, 0, 0), [Ax, , Az] = p.world(1, 0, 0), [Bx, , Bz] = p.world(0, 0, 1), dx = x - X, dz = z - Z; return [dx * (Ax - X) + dz * (Az - Z), dx * (Bx - X) + dz * (Bz - Z)]; });
  const low = (a: [number, number], b: [number, number]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.4) return; p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0])); S.box(0, UP + 0.36, 0, l + 0.24, 0.78, 0.24, GREY, CUT, 'b'); S.box(0, UP + 0.78, 0, l + 0.3, 0.1, 0.34, 0xc9c5ba, CUT, 'b'); p.frame(); p.fence(a[0], a[1], b[0], b[1], UP - 0.2, UP + 0.85); };
  for (let i = 0; i + 1 < E.length; i++) low(E[i], E[i + 1]);
  // The hall.
  const mid = -15.4, cz = 0.4, hx = 12.65, hz = 8.5, ix = hx - 1.2, iz = hz - 1.2, y = UP, e0 = 5.5, rise = 3.4, cut = 2.3, L = (u: number, h: number, v: number): P3 => [mid + u, h, cz + v];
  p.block([[mid - ix, cz - iz], [mid + ix, cz - iz], [mid + ix, cz + iz], [mid - ix, cz + iz]], y - 0.2, e0 + 0.5);
  const side = (a: P3, b: P3, n: number, door: boolean) => { // a and b: corners of the wall as seen from outside, left to right
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]); p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])));
    S.quad([0.02, y, l / 2], [0.02, y, -l / 2], [0.02, e0 + 0.4, -l / 2], [0.02, e0 + 0.4, l / 2], WHITE); for (let i = 0; i <= n; i++) S.box(0.06, (y + e0) / 2 + 0.2, -l / 2 + (l * i) / n, 0.24, e0 - y + 0.4, 0.26, WOOD, 0, 'k'); for (const v of [y + 0.1, y + 1.95, e0 - 0.12]) S.box(0.05, v, 0, 0.16, 0.2, l, WOOD, 0, 'k');
    if (door) { S.box(0.08, y + 1.05, 0, 0.2, 2.1, 5.2, WOOD, 0, 'k'); for (let i = 0; i < 4; i++) win(S, 0.19, y + 0.12, (i - 1.5) * 1.25, 1.1, 1.9, { cols: 2, rows: 4, frame: WOOD, sill: false, lit: true }); }
    p.frame();
  };
  const A = [mid + ix, cz + iz], B = [mid + ix, cz - iz], G = [mid - ix, cz - iz], H = [mid - ix, cz + iz]; side(A, B, 6, true); side(B, G, 9, false); side(G, H, 6, false); side(H, A, 9, false);
  // The roof: slopes on the long sides from the eaves to the ridge, a short slope at both ends under a gable.
  const mx = hx - cut, mz = hz - cut, e1 = e0 + (rise * cut) / hz, top = e0 + rise, out = 0.55, R = (a: P3, b: P3, c: P3, d: P3) => S.quad(a, b, c, d, ROOF, M.CORRUGATED, true);
  for (const s of [1, -1]) {
    R(L(-s * hx, e0, s * hz), L(s * hx, e0, s * hz), L(s * mx, e1, s * mz), L(-s * mx, e1, s * mz)); R(L(-s * (mx + out), e1, s * mz), L(s * (mx + out), e1, s * mz), L(s * (mx + out), top, 0), L(-s * (mx + out), top, 0));
    R(L(s * hx, e0, s * hz), L(s * hx, e0, -s * hz), L(s * mx, e1, -s * mz), L(s * mx, e1, s * mz));
    S.tri(L(s * mx, e1, s * mz), L(s * mx, e1, -s * mz), L(s * mx, top, 0), 0x3d2d25); for (let i = 1; i < 6; i++) { const t = i / 6; S.box(mid + s * (mx + 0.05), e1 + (top - e1) * t, cz, 0.12, 0.14, mz * 2 * (1 - t), 0x54402f, 0); }
    for (const t of [1, -1]) S.beam(L(s * (mx + out), e1 - 0.05, t * mz), L(s * (mx + out), top, 0), 0.24, WOOD);
    S.beam(L(-hx, e0 - 0.08, s * hz), L(hx, e0 - 0.08, s * hz), 0.26, WOOD); S.beam(L(s * hx, e0 - 0.08, -hz), L(s * hx, e0 - 0.08, hz), 0.26, WOOD);
  }
  S.quad(L(-hx, e0 - 0.1, -hz), L(hx, e0 - 0.1, -hz), L(hx, e0 - 0.1, hz), L(-hx, e0 - 0.1, hz), 0x5a4a3e, 0, true); S.box(mid, top + 0.08, cz, (mx + out) * 2, 0.22, 0.36, 0x7c8791, M.CORRUGATED);
  p.slopes([mid - mx, cz], [mid + mx, cz], hz, e0, top);
  pavilion(k); sign(k);
}
/** Edge of the terrace from the steps round to the steps, in world metres. */
const EDGE: [number, number][] = [[830.7, 609.05], [823.3, 609.24], [823.4, 615.64], [825.08, 615.5], [825.54, 634.56], [823.86, 634.55], [824.12, 640.65], [851.4, 639.94], [851.15, 633.69], [849.47, 633.84], [849.01, 615.09], [850.84, 615.1], [850.59, 608.54], [843.2, 608.73]];
/** A small square roof between the hall and the low wing to the west. The aerial photos show the roof, what is under it is a guess: four posts and a bench. */
function pavilion(k: Kit) {
  const p = k.at(822.4, 617.4), S = p.draw, r = 2.9, e = 4.7, t = 6.2, i = r - 0.5, C: P3[] = [[r, e, r], [r, e, -r], [-r, e, -r], [-r, e, r]];
  C.forEach((a, n) => { const b = C[(n + 1) % 4]; S.tri(a, b, [0, t, 0], ROOF, M.CORRUGATED); S.tri(b, a, [0, e - 0.06, 0], 0x5a4a3e); S.beam([a[0], e - 0.08, a[2]], [b[0], e - 0.08, b[2]], 0.2, WOOD); });
  for (const [x, z] of [[i, i], [i, -i], [-i, -i], [-i, i]]) { const y = p.under(x, z); S.box(x, (y + e) / 2, z, 0.22, e - y, 0.22, WOOD, 0, 'b'); p.post(x, z, 0.12, y, e); }
}
/** The name at the walk. */
function sign(k: Kit) {
  const p = k.at(827.4, 599.4, Math.PI / 2), S = p.draw; S.box(0, 0.75, 0, 0.22, 1, 2.3, GREY, CUT); S.box(0, -0.2, 0, 0.3, 0.96, 1.9, GREY, CUT, 'b'); p.block([[-0.12, -1.15], [0.12, -1.15], [0.12, 1.15], [-0.12, 1.15]], -0.2, 1.25);
  p.board(2.1, 0.78, (c, w, h) => { box(c, 0, 0, w, h, '#2b2420'); write(c, 'MIDWEST BUDDHIST TEMPLE', w / 2, h * 0.38, w * 0.92, h * 0.26, '#e9e2d0'); write(c, '435 WEST MENOMONEE', w / 2, h * 0.74, w * 0.6, h * 0.15, '#c8bfa8', { weight: 600 }); }, 0.12, 0.78, 0);
}
