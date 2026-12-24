import { M } from '../../game/art';
import { lowRoofY } from './roof';
import { Kit, PAINT, Signs, TUCK, UP, frames, shade } from './kit';
import { BACKSTAIRS, CONCOURSE_Y, FRAMES, GALLERY_Y, RAMPS, S_SHOPS, S_WALL, UPSTAIRS, WALKS, street, tier, type P2 } from './plan';
import { bayWidth, rowY } from './seats';

/** The outer ring of the grandstand: the gallery behind the seats, and the ramps and stairs that lead up. Its street front is in street.ts. */
/** Inner edge of the gallery floor, and the line between both lanes of a ramp. */
const G0 = 18.26, G1 = 29.28, LANE = 24.1, BACK_END = 21.3;
export const holesAt = (list: number[], half: number, s: number): P2[] => list.map((k): P2 => [k - half / bayWidth(k, s), k + half / bayWidth(k, s)]);
export function minus(k0: number, k1: number, holes: P2[]): P2[] {
  let free: P2[] = [[k0, k1]];
  for (const [a, b] of holes) free = free.flatMap(([p, q]): P2[] => (b <= p || a >= q ? [[p, q]] : ([[p, a], [b, q]] as P2[]).filter(([x, y]) => y - x > 1e-3)));
  return free;
}

/** Gallery floor, the stairs from it to the upper deck and down to the last row of the lower one, and the ramps. */
export function gallery(signs: Signs): Kit {
  const K = new Kit(), c = shade(PAINT.floor, 0.86), y = GALLERY_Y, up = WALKS.upper, C = tier('C');
  const voids = RAMPS.map((r): P2 => (r.a > r.b ? [r.b, r.a - 1] : [r.a + 1, r.b]));
  for (const [s0, s1, holes] of [[G0, BACK_END, holesAt(BACKSTAIRS, 0.749, BACK_END)], [BACK_END, LANE, []], [LANE, 29.4, voids]] as [number, number, P2[]][]) for (const [a, b] of minus(0, FRAMES, holes)) { K.sheet(a, b, s0, s1, y, c, M.CONCRETE).walk(a, b, s0, s1, y, 0.3); K.sheet(a, b, s0, s1, y - 0.3, shade(PAINT.cream, 0.5), M.CONCRETE, true); }
  // Lamps under the roof of the gallery.
  for (let k = 0; k < FRAMES; k += 1) { const p = K.p(k + 0.5, 24, lowRoofY(k, 24) - 0.62); K.draw.box(p[0], p[1], p[2], 0.7, 0.1, 0.34, shade(PAINT.steel, 0.8)); K.draw.quad([p[0] - 0.3, p[1] - 0.07, p[2] - 0.13], [p[0] + 0.3, p[1] - 0.07, p[2] - 0.13], [p[0] + 0.3, p[1] - 0.07, p[2] + 0.13], [p[0] - 0.3, p[1] - 0.07, p[2] + 0.13], 0xfff2d8, M.LAMP); K.bar([p[0], p[1], p[2]], [p[0], p[1] + 0.35, p[2]], 0.04, PAINT.steel); }
  // Railing on the side of the seats, with gaps for the stairs. At both ends the deck rises above it.
  const rails = minus(2.9, 49.6, [...holesAt(UPSTAIRS, 1.32, G0), ...holesAt(BACKSTAIRS, 0.8, G0)]);
  for (const [a, b] of rails) K.railK(a, b, G0 + 0.14, y);
  for (const k of UPSTAIRS) {
    const s0 = 19.4, s1 = up.s1, h = (s: number) => up.y + ((s - s1) / (s0 - s1)) * (y - up.y), w = 1.25;
    K.freeFlight(K.p(k, s0, y), K.p(k, s1 - TUCK, up.y - 0.006), w * 2 - 0.05, shade(PAINT.concrete, 0.72), M.CONCRETE, PAINT.steel, shade(PAINT.cream, 0.45));
    for (const o of [-1, 1]) K.handrail(Array.from({ length: 8 }, (_, i) => { const s = s0 - ((s0 - 6.4) * i) / 7; return K.p(k + (o * (w - 0.05)) / bayWidth(k, s), s, h(s)); }));
    for (const [r, d] of [[signs.text('UPPER DECK', 5, '#f4efe0', '#234a39', 64), 1]] as const) { const q = K.p(k, s0 + 0.3, y + 2.95), n = dir(K, k); signs.put(r, [q[0] + n[0] * 0.05 * d, q[1], q[2] + n[1] * 0.05 * d], [n[1], 0, -n[0]], UP, 2.4, 0.48); { const c = (o: number, h: number) => [q[0] + n[1] * o * 1.2 + n[0] * 0.05, q[1] + h, q[2] - n[0] * o * 1.2 + n[1] * 0.05], v = [c(1, -0.24), c(-1, -0.24), c(-1, 0.24), c(1, 0.24)]; K.draw.quad(v[0], v[1], v[2], v[3], PAINT.steel); } for (const o of [-1, 1]) K.bar(K.p(k + (o * 1.28) / bayWidth(k, s0), s0 + 0.3, y), K.p(k + (o * 1.28) / bayWidth(k, s0), s0 + 0.3, y + 3.25), 0.09, PAINT.steel); K.bar(K.p(k - 1.28 / bayWidth(k, s0), s0 + 0.3, y + 3.25), K.p(k + 1.28 / bayWidth(k, s0), s0 + 0.3, y + 3.25), 0.09, PAINT.steel); for (const o of [-1, 1]) { const p = K.p(k + (o * 1.28) / bayWidth(k, s0), s0 + 0.3, y); K.post(p[0], p[2], 0.06, y - 0.3, y + 3.25); } }
  }
  for (const k of BACKSTAIRS) {
    const s0 = 17.97, s1 = BACK_END, y0 = rowY(C, C.rows - 1, k), e = 0.75;
    K.flight(K.p(k, s0, y0), K.p(k, s1 + TUCK, y - 0.006), e * 2, shade(PAINT.concrete, 0.7), M.CONCRETE);
    for (const o of [-1, 1]) { K.handrail([K.p(k + (o * 0.82) / bayWidth(k, G0), G0 + 0.14, y), K.p(k + (o * 0.82) / bayWidth(k, s1), s1, y)]); // a cheek below the edge of the floor, which begins at the front corner of the wall behind the last row
      const c = [[0.749 / bayWidth(k, 18.03), 18.03], [0.749 / bayWidth(k, s1), 18.4], [0.749 / bayWidth(k, s1), s1]].map(([dk, s]) => (h: number) => K.p(k + o * dk, s, h));
      for (const [p, q] of [[c[0], c[1]], [c[1], c[2]]]) { const v = [p(y0 - 0.2), q(y0 - 0.2), q(y), p(y)]; if (o < 0) v.reverse(); K.draw.quad(v[0], v[1], v[2], v[3], shade(PAINT.cream, 0.5), M.CONCRETE); } }
  }
  for (const r of RAMPS) ramp(K, r.a, r.b);
  // Where the deck rises above the gallery, a wall closes the gap.
  for (const [a, b] of [[0, 2.9], [49.6, FRAMES]]) for (const f of frames(a, b).slice(1).map((v, i): P2 => [frames(a, b)[i], v])) if (rowY(C, C.rows - 1, f[0]) + 1 > y) K.face(f[0], f[1], G0 + 0.03, y, (k) => Math.max(y + 1.05, rowY(C, C.rows - 1, k) + 1.05), shade(PAINT.cream, 0.6), M.CONCRETE, true).face(f[0], f[1], G0 - 0.24, y - 0.4, (k) => Math.max(y + 1.05, rowY(C, C.rows - 1, k) + 1.05), shade(PAINT.cream, 0.55), M.CONCRETE).sheet(f[0], f[1], G0 - 0.24, G0 + 0.03, (k) => Math.max(y + 1.05, rowY(C, C.rows - 1, k) + 1.05), shade(PAINT.cream, 0.7), M.CONCRETE);
  for (const [a, b] of [[0, 2.9], [49.6, FRAMES]]) { const e = a || b; K.mass(a, b, G0 - 0.24, G0, y - 1, y + 1.05).end(e, G0 - 0.24, G0 + 0.03, y - 0.4, Math.max(y + 1.05, rowY(C, C.rows - 1, e) + 1.05), shade(PAINT.cream, 0.6), M.CONCRETE, !a); }
  return K;
}
/** Outward direction at a frame as [x, z]. */
const dir = (K: Kit, k: number): P2 => { const a = K.p(k, 0, 0), b = K.p(k, 1, 0); return [b[0] - a[0], b[2] - a[2]]; };

/** Four legs of ramp between two landings, from the concourse up to the gallery. `a` is the end with the way in. */
function ramp(K: Kit, a: number, b: number) {
  const D = Math.sign(b - a), n = Math.abs(b - a), rise = (GALLERY_Y - CONCOURSE_Y) / 4, c = shade(PAINT.floor, 0.92), under = shade(PAINT.cream, 0.55), wall = shade(PAINT.cream, 0.8), IN: P2 = [18.72, LANE - 0.12], OUT: P2 = [LANE + 0.12, G1];
  const at = (f: number) => a + D * f, lo = (p: number, q: number): P2 => (at(p) < at(q) ? [at(p), at(q)] : [at(q), at(p)]), th = 0.28;
  const slab = (f0: number, f1: number, [s0, s1]: P2, y0: number, y1: number, top = true) => { const [k0, k1] = lo(f0, f1), y = (k: number) => y0 + ((y1 - y0) * (Math.abs(k - a) - f0)) / (f1 - f0); if (top) K.sheet(k0, k1, s0, s1, (k) => y(k) + 0.006, c, M.CONCRETE); K.walk(k0, k1, s0, s1, y, th).sheet(k0, k1, s0, s1, (k) => y(k) - th, under, M.CONCRETE, true).face(k0, k1, s1, (k) => y(k) - th, y, wall, M.CONCRETE, true).face(k0, k1, s0, (k) => y(k) - th, y, wall, M.CONCRETE); return y; };
  const Y = [0, 1, 2, 3, 4].map((i) => CONCOURSE_Y + rise * i), last = n - 1;
  { const [p, q] = lo(0, n); K.sheet(p, q, 18.55, G1, CONCOURSE_Y + 0.002, c, M.CONCRETE); }
  // At the foot the floor lies deeper than the street outside, so the street wall goes on down behind the near landing.
  { const [p, q] = lo(0, 1), y1 = Math.min(street(p), street(q)) - 0.58, annex = p >= 10 && q <= 16; K.face(p, q, G1 + 0.012, CONCOURSE_Y - 0.1, annex ? Y[2] - th + 0.01 : y1, wall, M.CONCRETE).mass(p, q, G1 + 0.02, S_WALL, CONCOURSE_Y - 1, y1 + 0.4); } // no window behind the Gallagher Way annex
  // Landings: far, near, far again. The near one at the bottom is the concourse floor, at the top the gallery.
  slab(last, n, [IN[0], OUT[1]], Y[1], Y[1]); slab(0, 1, [IN[0], OUT[1]], Y[2], Y[2]); slab(last, n, [IN[0], OUT[1]], Y[3], Y[3]);
  const legs = [slab(1, last, IN, Y[0], Y[1]), slab(1, last, OUT, Y[2], Y[1]), slab(1, last, IN, Y[2], Y[3]), slab(1, last, OUT, Y[4], Y[3])], [k0, k1] = lo(1, last);
  // One wall between the lanes, with a handrail on both sides, and a wall that closes the dead corner under the outer lane.
  { const y1 = GALLERY_Y - 0.3; K.face(k0, k1, IN[1], CONCOURSE_Y - 0.1, y1, wall, M.CONCRETE).face(k0, k1, OUT[0], CONCOURSE_Y - 0.1, y1, wall, M.CONCRETE, true).mass(k0, k1, IN[1], OUT[0], CONCOURSE_Y - 1, y1).sheet(k0, k1, IN[1], OUT[0], y1 - 0.004, wall, M.CONCRETE); for (const k of [k0, k1]) K.end(k, IN[1], OUT[0], CONCOURSE_Y - 0.1, y1, wall, M.CONCRETE, k === k1); }
  legs.forEach((y, i) => { const s = i % 2 ? OUT[0] + 0.08 : IN[1] - 0.08, f = frames(k0, k1); for (let j = 0; j + 1 < f.length; j++) K.bar(K.p(f[j], s, y(f[j]) + 0.95), K.p(f[j + 1], s, y(f[j + 1]) + 0.95), 0.06, PAINT.steel, 0, 3); });
  { const k = at(1), y1 = Y[2] - th; K.end(k, OUT[0], G1 + 0.02, CONCOURSE_Y - 0.1, y1, wall, M.CONCRETE, D < 0).end(k + D * 0.03, OUT[0], G1 + 0.02, CONCOURSE_Y - 0.1, y1, wall, M.CONCRETE, D > 0); K.mass(Math.min(k, k + D * 0.04), Math.max(k, k + D * 0.04), OUT[0], G1 + 0.02, CONCOURSE_Y - 1, y1 - 0.1); }
  // The gallery has a rail along the open well.
  const w0 = lo(1, n); K.railK(w0[0], w0[1], LANE - 0.08, GALLERY_Y); K.handrail([K.p(b, LANE - 0.08, GALLERY_Y), K.p(b, G1, GALLERY_Y)]);
  K.face(w0[0], w0[1], LANE, GALLERY_Y - 0.3, GALLERY_Y, shade(PAINT.cream, 0.7), M.CONCRETE, true).end(b, LANE, G1, GALLERY_Y - 0.3, GALLERY_Y, shade(PAINT.cream, 0.7), M.CONCRETE, b < a);
  // Walls round the block. The way in is on the concourse side of the near landing.
  const e = lo(0, n), e1 = lo(0, 1), W0 = bayWidth(e1[0], S_SHOPS), gate: P2 = [e1[0] + 0.5 - 2.25 / W0, e1[0] + 0.5 + 2.25 / W0], head = CONCOURSE_Y + 3;
  for (const [p, q, y0] of [[e[0], e[1], head], [e[0], gate[0], CONCOURSE_Y - 0.1], [gate[1], e[1], CONCOURSE_Y - 0.1]]) if (q - p > 0.01) { K.face(p, q, 18.6, y0, GALLERY_Y - 0.3, wall, M.CONCRETE, true); K.mass(p, q, 18.4, 18.6, y0 === head ? head : CONCOURSE_Y - 1, GALLERY_Y - 0.31); }
  for (const [k, right] of [[e[0], true], [e[1], false]] as const) { K.end(k, 18.6, G1 + 0.02, CONCOURSE_Y - 0.1, GALLERY_Y - 0.3, wall, M.CONCRETE, right); const o = right ? -0.03 : 0.03; K.mass(Math.min(k, k + o), Math.max(k, k + o), 18.6, G1 + 0.02, CONCOURSE_Y - 1, GALLERY_Y - 0.31); }
  // Lamps and arrows at the landings.
  for (const [f, y] of [[0.5, Y[2]], [0.5, Y[4] - 0.3], [n - 0.5, Y[3]], [n - 0.5, Y[4] - 0.3]]) { const p = K.p(at(f), 21.4, y - (y === Y[4] - 0.3 ? 0.02 : th + 0.02)); K.draw.quad([p[0] - 0.4, p[1], p[2] - 0.12], [p[0] + 0.4, p[1], p[2] - 0.12], [p[0] + 0.4, p[1], p[2] + 0.12], [p[0] - 0.4, p[1], p[2] + 0.12], 0xfff2d8, M.LIT); }
}
