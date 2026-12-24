import { M } from '../../game/art';
import { C } from '../../world/classes';
import { WAY_LEFT, WAY_RIGHT } from './bowl';
import { HALLS, HALL_S, concourseY } from './ground';
import { Kit, PAINT, Signs, TUCK, UP, readK, shade } from './kit';
import { AISLES, BREAKS, FRAMES, RAMPS, S_COL, S_INNER, S_SHOPS, TUNNELS, WALKS, at, lift, out, tier, type P2 } from './plan';
import { K_LEFT, X_RIGHT, bayWidth, kRight, rowS, wellHalf, wellRows } from './seats';
import { Y_BRICK, minus } from './ring';

/** Underside of the seats, seen from the concourse. */
const LINE: P2[] = [[-9, 7.2], [1.92, 9.36], [3.1, 9.55], [18, 13.85]];
export const soffit = (k: number, s: number) => { let i = 0; while (i < LINE.length - 2 && s > LINE[i + 1][0]) i++; const [a, b] = [LINE[i], LINE[i + 1]]; return a[1] + ((b[1] - a[1]) * (s - a[0])) / (b[0] - a[0]) + lift(k); };
/** Ceiling of the gate halls, high enough for somebody who jumps on a turnstile. */
const HALL_Y = 11.9;
export const STAIR = 0.47;
const inHall = (k: number) => HALLS.some(([a, b]) => k > a && k < b), rampDoor = (b: number) => RAMPS.some((r) => b === (r.a > r.b ? r.a - 1 : r.a));
/** What the outer wall of the concourse holds in each bay. */
export type Shop = { kind: 'food' | 'door' | 'brick' | 'open' | 'ramp'; name: string };
const FOOD = ['HOT DOGS', 'PEANUTS', 'COLD DRINKS', 'POPCORN', 'ITALIAN BEEF', 'ICE CREAM', 'PIZZA', 'SOUVENIRS', 'COFFEE'], DOORS = ['WOMEN', 'MEN', 'FIRST AID', 'WOMEN', 'MEN', 'GUEST SERVICES'];
export const SHOPS: Shop[] = (() => { let f = 0, d = 0; return Array.from({ length: FRAMES }, (_, b): Shop => (inHall(b + 0.5) ? { kind: 'open', name: '' } : rampDoor(b) ? { kind: 'ramp', name: 'UPPER DECK' } : b % 5 === 1 || b % 5 === 3 ? { kind: 'food', name: FOOD[f++ % FOOD.length] } : b % 5 === 4 ? { kind: 'door', name: DOORS[d++ % DOORS.length] } : { kind: 'brick', name: '' })); })();

/** Under the lower deck, first part: floor, inner wall, stairs to the seats, ceiling with its beams, pipes and lamps. */
export function concourse(signs: Signs): Kit {
  const K = new Kit(true), floor = shade(PAINT.floor, 0.86), cream = shade(PAINT.cream, 0.88), green = shade(PAINT.steel, 1.25), kEnd = (s: number) => kRight(s) - 0.02, S1 = S_SHOPS + 0.4;
  const Y = (k: number, s: number) => concourseY(k, s) + 0.005;
  // The right field end is cut off at a slant, so every sheet gets a corner added there.
  const toEnd = (k0: number, p: number, q: number, y: (k: number, s: number) => number, c: number, m: number, below = false) => { K.sheet(k0, kEnd(q), p, q, y, c, m, below); const t = [[kEnd(q), p], [kEnd(q), q], [kEnd(p), p]].map(([k, s]) => K.p(k, s, y(k, s))); if (below) t.reverse(); K.draw.quad(t[0], t[1], t[2], t[2], c, m); };
  // The floor is cut finely enough for the daylight to fade on it.
  for (const [p, q] of [[S_INNER, -2.6], [-2.6, 1.5], [1.5, 6.5], [6.5, S1]]) for (let k = 0; k <= FRAMES * 2; k++) if (k === FRAMES * 2) toEnd(FRAMES, p, q, Y, floor, M.CONCRETE); else K.sheet(k ? k / 2 : K_LEFT, (k + 1) / 2, p, q, Y, floor, M.CONCRETE);
  toEnd(K_LEFT, S_INNER, S1, (k, s) => Y(k, s) - 0.04, floor, M.CONCRETE); // once more just below, or light from under the park shows as dots along the joints
  // Inner wall under the seats, with the stairs up to them.
  const gaps = TUNNELS.map((k): P2 => { const w = wellHalf(k) / bayWidth(k, S_INNER); return [k - w, k + w]; });
  for (const [a, b] of minus(K_LEFT, kEnd(S_INNER), gaps)) { K.face(a, b, S_INNER, (k, s) => Y(k, s) - 0.2, (k, s) => Y(k, s) + 1.25, green, M.TILE, true).face(a, b, S_INNER, (k, s) => Y(k, s) + 1.25, soffit, cream, M.BRICK, true); K.mass(a, b, S_INNER - 0.2, S_INNER, 4.5, (k) => soffit(k, S_INNER)); }
  for (const k of TUNNELS) tunnel(K, k, signs);
  // Ceiling: the underside of the seats, beams at every frame, pipes and lamps.
  const dark = shade(PAINT.cream, 0.62), beam = shade(PAINT.steel, 1.1), s1 = rowS(tier('B'), wellRows(26.5)) + 0.02;
  for (const [a, b] of minus(K_LEFT, kEnd(S_INNER), gaps.filter((_, i) => TUNNELS[i] === 26.5))) { K.sheet(a, b, S_INNER, s1, soffit, dark, M.CONCRETE, true).walk(a, Math.min(b, kEnd(1.9)), S_INNER, 1.9, (k, s) => soffit(k, s) + 0.08, 0.1, C.BUILDING); } // solid where a jump reaches it
  { const [p, q, r] = [[kEnd(1.9), S_INNER], [kEnd(1.9), 1.9], [kEnd(S_INNER), S_INNER]].map(([k, s]) => { const [x, z] = at(k, s); return [x, soffit(k, s) + 0.08, z]; }); K.floors.tri3(p, q, r, 0.1, C.BUILDING); }
  toEnd(K_LEFT, s1, 1.92, soffit, dark, M.CONCRETE, true); toEnd(K_LEFT, 1.92, 3.1, soffit, dark, M.CONCRETE, true); toEnd(K_LEFT, 3.1, S_COL, soffit, shade(dark, 0.95), M.CONCRETE, true); toEnd(K_LEFT, S_COL, S1, soffit, shade(dark, 0.9), M.CONCRETE, true);
  for (let k = 0; k <= FRAMES; k++) {
    const P = (s: number, d: number) => K.p(k, s, soffit(k, s) - d);
    K.bar(P(Math.abs(k - 26.5) < 0.6 ? s1 + 0.08 : S_INNER, 0.2), P(1.92, 0.2), 0.34, beam).bar(P(1.92, 0.2), P(3.1, 0.2), 0.34, beam).bar(P(3.02, 0.2), P(S_SHOPS, 0.2), 0.34, beam);
    const y = Y(k, 2.5), top = soffit(k, 2.5) - 0.3;
    K.boxK(k, 2.5, y - 0.1, y + 1.5, 0.34, 0.34, beam, 0, false, 'b').boxK(k, 2.5, y + 1.5, top, 0.3, 0.3, cream, 0, false, 'tb');
    const q = K.p(k, 2.5, 0); K.post(q[0], q[2], 0.22, y - 1, top);
    for (const [ds, dk] of [[0.34, 0.07], [0.07, 0.3]]) K.boxK(k, S_COL, Y(k, S_COL) - 0.1, soffit(k, S_COL), ds, dk, shade(PAINT.steel, 0.95), 0, false, 'tb');
  }
  for (const [s, d, w, c] of [[2.5, 0.42, 0.26, beam], [S_COL, 0.42, 0.26, beam], [-1.6, 0.5, 0.09, 0xa93a30], [4.6, 0.55, 0.16, cream], [5.1, 0.5, 0.09, 0x6c7a80]] as const) for (let k = 0; k < FRAMES; k++) K.bar(K.p(k, s, soffit(k, s) - d), K.p(k + 1, s, soffit(k + 1, s) - d), w, c, 0, (BREAKS.has(k) ? 1 : 0) + (BREAKS.has(k + 1) ? 2 : 0)); // closed where they bend
  for (let b = 0; b < FRAMES; b++) for (const s of [-0.6, 6.8]) lamp(K, b + 0.5, s, soffit(b + 0.5, s) - 0.55, 0.55);
  // Both ends: a frame round the way out into the corner yards.
  for (const [k, w] of [[K_LEFT + 0.01, WAY_LEFT], [0, WAY_RIGHT]] as const) { const at = (s: number) => (k ? k : kEnd(s)); for (const s of [w.s0, w.s1]) { const f = K.p(at(s), s, 0); K.bar(K.p(at(s), s, concourseY(at(s), s) - 0.1), K.p(at(s), s, w.head), 0.3, beam); K.post(f[0], f[2], 0.15, 4.5, w.head); } K.bar(K.p(at(w.s0), w.s0, w.head - 0.1), K.p(at(w.s1), w.s1, w.head - 0.1), 0.3, beam); }
  return K;
}

/** Second part: the outer wall with its shops, the halls behind the gates, boards and furniture. */
export function concessions(signs: Signs): Kit {
  const K = new Kit(true);
  shops(K, signs, shade(PAINT.cream, 0.88), shade(PAINT.steel, 1.25));
  for (const [a, b] of HALLS) hall(K, a, b, signs);
  hanging(K, signs); furniture(K);
  return K;
}

/** `hang` is how far below the ceiling it hangs, on two thin rods. */
function lamp(K: Kit, k: number, s: number, y: number, hang = 0) {
  const p = K.p(k, s, y), [nx, nz] = out(k), D = K.draw;
  for (const o of hang ? [-0.6, 0.6] : []) { const q = (h: number) => [p[0] - nz * o, p[1] + h, p[2] + nx * o]; K.strip(q(0.08), q(hang + 0.03), 0.025, [nx - nz, 0, nz + nx], shade(PAINT.steel, 0.9)); }
  D.at(p[0], p[1], p[2], Math.atan2(-nz, nx)); D.box(0, 0.05, 0, 0.24, 0.08, 1.5, shade(PAINT.steel, 0.9), 0, 'b'); D.quad([-0.12, 0.01, -0.75], [0.12, 0.01, -0.75], [0.12, 0.01, 0.75], [-0.12, 0.01, 0.75], 0xfff0d2, M.LIT); D.at(0, 0, 0, 0);
}

/** The steps of a stair from the concourse up to the walkway in the seats. Returns the offset at which they begin. */
function steps(K: Kit, k: number) {
  const W = WALKS.lower, top = W.y + lift(k), low = concourseY(k, 0), foot = W.s1 + (top - low) / STAIR;
  K.flight(K.p(k, foot, low), K.p(k, W.s1 - TUCK, top - 0.006), wellHalf(k) * 2, shade(PAINT.concrete, 0.9), M.CONCRETE);
  return foot;
}
/** Such a stair with its sides, its rails and the numbers of the sections. */
function tunnel(K: Kit, k: number, signs: Signs) {
  const w = wellHalf(k), W = WALKS.lower, top = W.y + lift(k), low = concourseY(k, 0), run = (top - low) / STAIR, s1 = rowS(tier('B'), wellRows(k)), e = (s: number) => w / bayWidth(k, s), wall = shade(PAINT.cream, 0.86);
  steps(K, k);
  // Where the seats sweep up, the stair starts far out in the hall and passes the wall well above the floor: its sides are closed down to the floor.
  if (W.s1 + run > S_INNER + 0.5) for (const o of [-1, 1]) { const f = W.s1 + run, i = S_INNER - 0.2, q = (s: number) => k + (o * (w - 0.01)) / bayWidth(k, s), c = [K.p(q(f), f, low - 0.1), K.p(q(i), i, low - 0.1), K.p(q(i), i, top - (i - W.s1) * STAIR - 0.06), K.p(q(f), f, low - 0.06)]; if (o < 0) c.reverse(); K.draw.quad(c[0], c[1], c[2], c[3], shade(PAINT.concrete, 0.82), M.CONCRETE); }
  // Cheeks between the wall and the opening, and rails on both sides.
  for (const o of [-1, 1]) { const q = k + o * e(-5.5); if (s1 < S_INNER) { // along the side of the well, up to the ceiling or to the lintel, whichever is higher
      const c = (s: number, y: number) => K.p(k + o * e(s), s, y), y1 = Math.max(soffit(k + o * e(s1), S_INNER), top - (s1 - W.s1) * STAIR + 2.05) + 0.04, f = [c(s1, low - 0.1), c(S_INNER, low - 0.1), c(S_INNER, y1), c(s1, y1)]; if (o < 0) f.reverse(); K.draw.quad(f[0], f[1], f[2], f[3], wall, M.CONCRETE);
    } else { const t = 0.16 / bayWidth(k, s1), i = k + o * e(s1), a = Math.min(i, q + o * t), b = Math.max(i, q + o * t); // the end closes the gap to the side of the stair, which bends away here
      K.end(q + o * t, S_INNER, s1, low - 0.1, soffit, wall, M.CONCRETE, o > 0).face(a, b, s1, low - 0.1, soffit, wall, M.CONCRETE, true); } K.handrail(Array.from({ length: 3 }, (_, i) => { const s = W.s1 + 0.2 + ((run - 0.4) * i) / 2; return K.p(k + (o * (w - 0.08)) / bayWidth(k, s), s, top - (s - W.s1) * STAIR); }), 0.95); }
  if (s1 < S_INNER) K.sheet(k - e(s1) - 0.02, k + e(s1) + 0.02, s1 + 0.08, S_INNER + 0.03, soffit, shade(PAINT.cream, 0.62), M.CONCRETE, true); // ceiling between the lintel and the hall
  // In the corner the walkway climbs along the stands and the stair ends level: faces close the wedge between them, below on one side and above on the other.
  if (lift(k) > 0) { const c = shade(PAINT.concrete, 0.8), y = (q: number) => W.y + lift(q); K.face(k, k + e(W.s1), W.s1, top - 0.1, y, c, M.CONCRETE, true).face(k - e(W.s1), k, W.s1 - TUCK, (q) => y(q) - 0.02, top - 0.006, c, M.CONCRETE); }
  // Section numbers on the wall, on the side on which each section lies. The ceiling is too low to hang anything in the way.
  const j = AISLES.indexOf(k), y = low + 1.62;
  for (const o of [-1, 1]) {
    const q = (u: number) => k + (o * u) / bayWidth(k, S_INNER), gap = k === 26.5 ? 1 : 0.28, a = q(w + gap), b = q(w + gap + 1.04), r = signs.text(['SECTION', `${j + (o < 0 ? 1 : 2)}`], 0.9, '#f4efe0', '#234a39', 130, { edge: '#e8dfc7' }), p = K.p((a + b) / 2, S_INNER + 0.05, y);
    K.face(Math.min(a, b), Math.max(a, b), S_INNER + 0.03, y - 0.58, y + 0.58, PAINT.steel, 0, true); signs.put(r, p, readK((a + b) / 2, true), UP, 0.96, 1.066, true);
  }
}

/** Outer wall with its counters and doors. */
function shops(K: Kit, signs: Signs, cream: number, green: number) {
  const S = S_SHOPS, top = (k: number) => soffit(k, S), Y = (k: number, s: number) => concourseY(k, Math.min(s, S_SHOPS)) + 0.005;
  const wall = (a: number, b: number, y0: number | null, y1: number | null) => { // between two heights above the floor, or from the floor or up to the ceiling
    const lo = (k: number, s: number) => Y(k, s) + (y0 ?? -0.1), hi = (k: number, s: number) => (y1 === null ? top(k) : Y(k, s) + y1), cut = 1.25;
    if ((y0 ?? 0) < cut && (y1 === null || y1 > cut)) K.face(a, b, S, lo, (k, s) => Y(k, s) + cut, green, M.TILE).face(a, b, S, (k, s) => Y(k, s) + cut, hi, cream, M.BRICK); else K.face(a, b, S, lo, hi, (y0 ?? 0) < cut ? green : cream, (y0 ?? 0) < cut ? M.TILE : M.BRICK);
  };
  for (const [a, b] of [[K_LEFT, 0], [FRAMES, kRight(S)]]) { wall(a, b, null, null); K.mass(a, b, S, S + 0.3, 4.5, top); }
  SHOPS.forEach((shop, b) => {
    const w = bayWidth(b, S), k = (u: number) => b + u / w, m = w / 2;
    if (shop.kind === 'open') return;
    const solid = (u0: number, u1: number, y1?: number) => K.mass(k(u0), k(u1), S, S + 0.3, 4.5, y1 ?? top);
    if (shop.kind === 'ramp') {
      const h = 2.25, y = Y(b, S);
      wall(b, k(m - h), null, null); wall(k(m + h), b + 1, null, null); wall(k(m - h), k(m + h), 3, null);
      solid(0, m - h); solid(m + h, w); K.mass(k(m - h), k(m + h), S, S + 0.3, y + 3, top);
      K.mass(k(m - h) - 0.03, k(m + h) + 0.03, S, 18.6, y + 3, y + 3.2); // its ceiling, or one could pull oneself up through it and drop into the hollow beside the passage
      // Short passage to the foot of the ramp.
      K.sheet(k(m - h), k(m + h), S + 0.37, 18.6, y, shade(PAINT.floor, 0.86), M.CONCRETE).sheet(k(m - h), k(m + h), S, 18.62, y + 2.985, shade(PAINT.cream, 0.6), M.CONCRETE, true); // a little below the wall it ends at
      for (const [u, r] of [[m - h, true], [m + h, false]] as const) { K.end(k(u), S, 18.6, y - 0.1, y + 3, cream, M.BRICK, r); K.mass(k(u) - (r ? 0.03 : 0), k(u) + (r ? 0 : 0.03), S, 18.6, 4.5, y + 3); }
      const r = signs.text(['UPPER DECK', 'SECTIONS 301 TO 426'], 4.6, '#f4efe0', '#234a39', 120, { edge: '#e8dfc7' }), q = K.p(b + 0.5, S - 0.06, y + 3.62);
      signs.put(r, q, readK(b + 0.5), UP, 3.9, 0.85, true);
      for (const s of [13.2, 16.6]) lamp(K, b + 0.5, s, y + 2.9);
      return;
    }
    solid(0, w);
    if (shop.kind === 'food') {
      const h = Math.min(2.2, m - 0.45), y = Y(b, S), lo = 1.08, hi = 2.55, D = 1.3, [a, c] = [k(m - h), k(m + h)], steel = 0x9ea5a6, Z = (d: number) => (q: number) => Y(q, S) + d; // the floor slopes near both ends
      wall(b, a, null, null); wall(c, b + 1, null, null); wall(a, c, null, lo); wall(a, c, hi, null);
      // Counter, the room behind it, shelves with goods, and a lit board over the opening.
      K.sheet(a, c, S - 0.28, S + 0.32, Z(lo + 0.02), steel, M.GLOSS).face(a, c, S - 0.28, Z(lo - 0.06), Z(lo + 0.02), steel).sheet(a, c, S - 0.28, S, Z(lo - 0.06), shade(steel, 0.6), 0, true).end(a, S - 0.28, S, Z(lo - 0.06), Z(lo + 0.02), steel).end(c, S - 0.28, S, Z(lo - 0.06), Z(lo + 0.02), steel, 0, true).mass(a, c, S - 0.28, S, 4.5, Z(lo));
      K.face(a, c, S + D, Z(0.6), Z(hi + 0.1), 0xd9cfb4, M.TILE).sheet(a, c, S, S + D, Z(hi), 0xcfc6ae, 0, true).sheet(a, c, S + 0.32, S + D, Z(0.85), 0x5c5a52); K.end(a, S, S + D, Z(0.6), Z(hi), 0xcfc4a8, 0, true).end(c, S, S + D, Z(0.6), Z(hi), 0xcfc4a8);
      const col = [0xc8452f, 0xe0a93b, 0x3f7fae, 0xf0e6cf, 0x7fa65a, 0xb0603a];
      for (const sy of [1.25, 1.75]) { K.sheet(a, c, S + D - 0.34, S + D, Z(sy), steel).sheet(a, c, S + D - 0.34, S + D, Z(sy - 0.04), shade(steel, 0.6), 0, true).face(a, c, S + D - 0.34, Z(sy - 0.04), Z(sy), steel); for (let i = 0; i < 9; i++) { const u = m - h + 0.3 + ((2 * h - 0.6) * i) / 8, p = K.p(k(u), S + D - 0.18, 0), hh = 0.2 + ((i * 7 + b * 3 + sy * 4) % 5) * 0.045; K.draw.box(p[0], y + sy + hh / 2, p[2], 0.2, hh, 0.2, col[Math.floor(i * 1.7 + b + sy * 2) % col.length], 0, 'b'); } }
      const p = K.p(b + 0.5, S - 0.22, 0); K.draw.box(p[0], y + lo + 0.2, p[2], 0.34, 0.36, 0.34, 0xc9432f, 0, 'b');
      K.sheet(a, c, S + 0.35, S + 0.75, Z(hi - 0.02), 0xffeccb, M.LIT, true);
      const r = signs.text(shop.name, 5.4, '#ffe9b0', '#8f2620', 80), q = K.p(b + 0.5, S - 0.08, y + hi + 0.52);
      K.face(a, c, S - 0.05, Z(hi + 0.12), Z(hi + 0.92), 0x8f2620).sheet(a, c, S - 0.05, S, Z(hi + 0.92), 0x8f2620).sheet(a, c, S - 0.05, S, Z(hi + 0.12), 0x8f2620, 0, true);
      signs.put(r, q, readK(b + 0.5), UP, Math.min(3.8, 2 * h - 0.2), Math.min(3.8, 2 * h - 0.2) / 5.4, true);
      return;
    }
    wall(b, b + 1, null, null);
    const y = Y(b, S);
    if (shop.kind === 'door') {
      const q = (u0: number, u1: number, y0: number, y1: number, o: number, c: number, code = 0) => K.face(k(u0), k(u1), S - o, y + y0, y + y1, c, code);
      q(m - 1.05, m + 1.05, 0, 2.3, 0.03, shade(PAINT.cream, 0.7)); q(m - 0.95, m - 0.02, 0, 2.2, 0.05, PAINT.steel); q(m + 0.02, m + 0.95, 0, 2.2, 0.05, PAINT.steel); for (const u of [m - 0.62, m + 0.42]) q(u, u + 0.2, 1.05, 1.85, 0.065, 0x9fb7b4, M.GLASS); for (const u of [m - 0.16, m + 0.08]) q(u, u + 0.08, 0.95, 1.25, 0.075, PAINT.brass);
      signs.put(signs.text(shop.name, 5, '#f4efe0', '#234a39', 64), K.p(b + 0.5, S - 0.07, y + 2.68), readK(b + 0.5), UP, 2.2, 0.44, true);
    } else {
      const t = (['1914', '1937', '1988', '355', '400', '353'] as const)[b % 6], cap = { 1914: 'THE PARK OPENS', 1937: 'IVY, BLEACHERS, SCOREBOARD', 1988: 'FIRST NIGHT GAME', 355: 'FEET TO LEFT', 400: 'FEET TO CENTER', 353: 'FEET TO RIGHT' }[t];
      const r = signs.art(`wall${t}`, 230, 180, (c, W, H) => { c.fillStyle = '#e8dfc7'; c.fillRect(0, 0, W, H); c.fillStyle = '#234a39'; c.fillRect(8, 8, W - 16, H - 16); c.fillStyle = '#f0c842'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = "800 104px 'Big Shoulders Variable', Impact, sans-serif"; c.fillText(t, W / 2, 78); c.fillStyle = '#f4efe0'; let s = 26; c.font = `700 ${s}px 'Big Shoulders Variable', Impact, sans-serif`; s *= Math.min(1, (W - 40) / c.measureText(cap).width); c.font = `700 ${s}px 'Big Shoulders Variable', Impact, sans-serif`; c.fillText(cap, W / 2, 146); });
      signs.put(r, K.p(b + 0.5, S - 0.05, y + 2.35), readK(b + 0.5), UP, 2.3, 1.8);
    }
  });
}

/** Hall behind a gate: it drops from the sidewalk to the concourse. */
function hall(K: Kit, a: number, b: number, signs: Signs) {
  const s0 = S_SHOPS, s1 = 29.42, floor = shade(PAINT.floor, 0.95), cream = shade(PAINT.cream, 0.92), green = shade(PAINT.steel, 1.25), Y = (k: number, s: number) => concourseY(k, s) + 0.006;
  for (const [p, q] of [[S_SHOPS + 0.37, HALL_S[0]], [HALL_S[0], 19], [19, HALL_S[1]], [HALL_S[1], s1]]) K.sheet(a, b, p, q, Y, floor, M.CONCRETE); // over the edge of the floor in the concourse, which is cut at other places, and under that of the sidewalk
  K.sheet(a, b, s0, 29.31, HALL_Y, shade(PAINT.cream, 0.7), M.BOARDS, true).walk(a, b, s0, 29.31, HALL_Y + 0.25, 0.25, C.BUILDING).face(a, b, s0, HALL_Y, (k) => soffit(k, s0), cream, M.BRICK);
  for (let k = a; k < b; k++) { const e = 0.45 / bayWidth(k, 29.3); K.face(k + e, k + 1 - e, 29.3, Y_BRICK, HALL_Y, cream, M.CONCRETE); } // over the gates, between the piers
  for (const [k, right] of [[a, true], [b, false]] as const) for (const [p, q] of [[s0, HALL_S[0]], [HALL_S[0], HALL_S[1]], [HALL_S[1], 29.31]]) { K.end(k, p, q, (kk, s) => Y(kk, s) - 0.1, (kk, s) => Y(kk, s) + 1.25, green, M.TILE, right).end(k, p, q, (kk, s) => Y(kk, s) + 1.25, HALL_Y, cream, M.BRICK, right); }
  for (const [k, o] of [[a, -0.03], [b, 0.03]]) K.mass(Math.min(k, k + o), Math.max(k, k + o), s0, 29.31, 4.5, 12);
  for (let k = a; k <= b; k++) for (const s of k > a && k < b ? [s0 + 0.2, 20.5] : []) { K.boxK(k, s, Y(k, s) - 0.3, Y(k, s) + 1.5, 0.5, 0.5, green, 0, false, 'b').boxK(k, s, Y(k, s) + 1.5, HALL_Y, 0.44, 0.44, cream, 0, false, 'tb'); const q = K.p(k, s, 0); K.post(q[0], q[2], 0.32, 4.5, HALL_Y); }
  for (let k = a; k <= b; k++) K.bar(K.p(k, s0, HALL_Y - 0.15), K.p(k, 29.3, HALL_Y - 0.15), 0.3, green);
  for (let k = a; k < b; k++) for (const s of [14.5, 18.5, 22.5, 26.5]) lamp(K, k + 0.5, s, HALL_Y - 0.35, 0.35);
  // Turnstiles with their arms down. One lane in each bay is wide enough for a wheelchair, or a bicycle.
  for (let k = a; k < b; k++) {
    const s = 27.1, w = bayWidth(k, s), y = Y(k, s), lanes = w > 7 ? [1.1, 2.15, 3.2, 5.6, 6.65] : [1.05, 2.1, 4.35];
    for (const u of lanes) { K.boxK(k + u / w, s, y, y + 1.02, 1.1, 0.26, PAINT.steel, 0, true); const q = (ds: number, du: number, yy: number) => K.p(k + (u + du) / w, s + ds, yy); K.bar(q(0, 0.13, y + 0.92), q(0, 0.5, y + 0.34), 0.05, 0xb9bfbe).bar(q(0, 0.13, y + 0.92), q(0.16, 0.32, y + 0.4), 0.05, 0xb9bfbe); K.sheet(k + (u - 0.12) / w, k + (u + 0.12) / w, s - 0.5, s + 0.5, y + 1.03, 0xb9bfbe, M.GLOSS); }
  }
  const mid = (a + b) / 2, wide = b - a > 2, r = signs.text(wide ? ['WELCOME TO', 'WRIGLEY FIELD'] : ['WELCOME TO', 'THE BALLPARK'], 4.4, '#f4efe0', '#8f2620', 170, { edge: '#f4efe0' }), A = wide ? 26.5 : mid, f = wide ? s0 : s0 + 0.41, q = K.p(A, f + 0.12, HALL_Y - 0.95); // in the small hall on the front of the middle pillar
  for (const [s, st] of [[f + 0.1, true], [f + 0.02, false]] as const) K.face(A - 3.7 / bayWidth(A, s0) / 1.6, A + 3.7 / bayWidth(A, s0) / 1.6, s, HALL_Y - 1.5, HALL_Y - 0.4, 0x8f2620, 0, st);
  { const h = 3.7 / bayWidth(A, s0) / 1.6; K.sheet(A - h, A + h, f + 0.02, f + 0.1, HALL_Y - 1.5, 0x8f2620, 0, true).end(A - h, f + 0.02, f + 0.1, HALL_Y - 1.5, HALL_Y - 0.4, 0x8f2620).end(A + h, f + 0.02, f + 0.1, HALL_Y - 1.5, HALL_Y - 0.4, 0x8f2620, 0, true); }
  signs.put(r, q, readK(A, true), UP, 4.6, 1.045, true);
}

/** Boards that hang across the concourse: what lies ahead for people walking toward higher frames, and for those coming back. */
const BOARDS: [number, string, string][] = [
  [3.5, 'HOME PLATE', 'LEFT FIELD GATE'], [9.5, 'GALLAGHER WAY GATE', 'LEFT FIELD GATE  BLEACHERS'], [15.5, 'MARQUEE GATE', 'UPPER DECK RAMP  GALLAGHER WAY'], [21.5, 'MARQUEE GATE', 'UPPER DECK RAMP  GALLAGHER WAY'],
  [31.5, 'UPPER DECK RAMP  RIGHT FIELD', 'MARQUEE GATE'], [37.5, 'UPPER DECK RAMP  RIGHT FIELD', 'MARQUEE GATE'], [46.5, 'RIGHT FIELD GATE  BLEACHERS', 'UPPER DECK RAMP'],
];
function hanging(K: Kit, signs: Signs) {
  for (const [k, on, back] of BOARDS) {
    const s = 5, y = soffit(k, s) - 1.05, w = 4.4, h = 0.55, p = K.p(k, s, y), [nx, nz] = out(k);
    K.draw.at(p[0], p[1], p[2], Math.atan2(-nz, nx)).box(0, 0, 0, w + 0.1, h + 0.1, 0.08, PAINT.steel); K.draw.at(0, 0, 0, 0);
    for (const o of [-1.8, 1.8]) K.bar(K.p(k, s + o, y + h / 2), K.p(k, s + o, soffit(k, s + o)), 0.04, PAINT.steel);
    // Walking toward higher frames, one has the street on the right.
    for (const [text, d] of [[on, 1], [back, -1]] as const) signs.put(signs.text(text, 8, '#f4efe0', '#234a39', 56), [p[0] - nz * d * 0.06, y, p[2] + nx * d * 0.06], [nx * d, 0, nz * d], UP, w, h, true);
  }
}

/** Food counters, for whoever sells something: where a customer stands and which way he looks. */
export const counters = () => SHOPS.flatMap((shop, b) => { if (shop.kind !== 'food') return []; const [x, z] = at(b + 0.5, S_SHOPS - 0.95), y = concourseY(b + 0.5, S_SHOPS), [nx, nz] = out(b + 0.5); return [{ name: shop.name, bay: b, x, y, z, yaw: Math.atan2(-nx, -nz) }]; });

/** Bins beside the columns, tables with mustard and napkins near the counters. */
function furniture(K: Kit) {
  const D = K.draw, green = shade(PAINT.steel, 1.1), clear = (k: number) => !TUNNELS.some((q) => Math.abs(q - k) < 0.5) && !HALLS.some(([a, b]) => k > a - 0.6 && k < b + 0.6);
  for (let k = 2; k < FRAMES; k += 3) if (k !== 26) for (const [dk, c] of [[-0.1, green], [0.1, 0x2f5f8f]] as const) { const p = K.p(k + dk, 2.5, 0), y = concourseY(k, 2.5); D.cyl(p[0], p[2], y, y + 0.86, 0.25, 0.28, 10, c); D.cyl(p[0], p[2], y + 0.86, y + 1.02, 0.29, 0.13, 10, 0x2b2f2d); K.post(p[0], p[2], 0.27, y - 0.5, y + 1); }
  SHOPS.forEach((shop, b) => {
    const k = b + 0.5, s = 7.6, y = concourseY(k, s);
    if (shop.kind !== 'food' || !clear(k) || b % 2) return;
    K.boxK(k, s, y, y + 0.92, 0.6, 1.7, green, M.BOARDS, true, 'b').boxK(k, s, y + 0.92, y + 0.97, 0.7, 1.8, 0xaeb4b4, M.GLOSS, false, '');
    const w = bayWidth(b, s); for (const [u, c, h] of [[-0.55, 0xe3b52c, 0.2], [-0.42, 0xc23a2e, 0.2], [-0.2, 0x5f8f4a, 0.16], [0.25, 0xf2efe6, 0.14], [0.6, 0xb9bfbe, 0.24]]) { const p = K.p(k + u / w, s, 0); D.box(p[0], y + 0.97 + h / 2, p[2], u === 0.25 ? 0.26 : 0.09, h, u === 0.25 ? 0.16 : 0.09, c, 0, 'b'); }
  });
}

/** For when the concourse itself is not drawn: the stairs, which one sees from all seats above them, dark panels at their feet and in both ends. */
export function plugs(): Kit {
  const K = new Kit(true), c = shade(PAINT.cream, 0.42);
  for (const k of TUNNELS) { const s = k === 26.5 ? S_INNER + 0.7 : Math.min(S_INNER + 0.1, rowS(tier('B'), wellRows(k)) + 0.08), w = (wellHalf(k) + 0.1) / bayWidth(k, s); // right behind the opening, so that one cannot look past it
    K.face(k - w, k + w, s, (q, e) => concourseY(q, e) - 0.1, soffit, c); const foot = steps(K, k); if (foot < s) K.sheet(k - w, k + w, foot - 0.05, s, (q, e) => concourseY(q, e) + 0.005, shade(PAINT.floor, 0.86), M.CONCRETE); }
  K.end(K_LEFT + 0.02, WAY_LEFT.s0 - 0.3, WAY_LEFT.s1 + 0.3, (k, s) => concourseY(k, s) - 0.1, WAY_LEFT.head + 0.2, c);
  // The right field end runs at a slant to the frames, so this one lies in the plane of the wall, just behind it.
  { const [z0, z1] = [WAY_RIGHT.s0 - 0.3, WAY_RIGHT.s1 + 0.3].map((s) => at(kRight(s), s)[1]), p = (z: number, y: number) => K.w(X_RIGHT - 0.03, y, z); K.draw.quad(p(z1, 5.5), p(z0, 5.5), p(z0, WAY_RIGHT.head + 0.2), p(z1, WAY_RIGHT.head + 0.2), c); }
  return K;
}
