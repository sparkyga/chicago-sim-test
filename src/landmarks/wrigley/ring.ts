import { M } from '../../game/art';
import { Bay } from './bay';
import { lowRoofY } from './roof';
import { Kit, PAINT, Signs, TUCK, UP, frames, shade } from './kit';
import { BACKSTAIRS, CONCOURSE_Y, FRAMES, GALLERY_Y, RAMPS, S_SHOPS, S_WALL, UPSTAIRS, WALKS, street, tier, type P2 } from './plan';
import { bayWidth, rowY } from './seats';

/** The outer ring of the grandstand: facade, the gallery behind the seats, and the ramps and stairs that lead up. */
export const GATE_BAYS = [12, 13, 24, 25, 26, 27], TICKET_BAY = 21, MARQUEE_K = 25.75;
/** Doorways from the gallery onto the terrace over the Gallagher Way gate. */
export const TERRACE_BAYS = [11, 14];
/** Inner edge of the gallery floor, and the line between both lanes of a ramp. */
const G0 = 18.26, G1 = 29.28, LANE = 24.1, BACK_END = 21.3;
/** Heights of the facade: top of the brick, of the tiled canopy, of the windows, foot of the gallery parapet, its top, and the beam over the openings. */
export const Y_BRICK = 11.45;
const Y_CANOPY = 12.25, Y_WINDOW = 15.7, Y_LEDGE = 16.05, Y_PARAPET = 17.12, Y_BEAM = 20.5;
/** Head of the gate openings, just below the ceiling of the halls behind them. */
export const GATE_TOP = 11.2;
const isRamp = (b: number) => RAMPS.some((r) => b >= Math.min(r.a, r.b) && b < Math.max(r.a, r.b));
export const holesAt = (list: number[], half: number, s: number): P2[] => list.map((k): P2 => [k - half / bayWidth(k, s), k + half / bayWidth(k, s)]);
export function minus(k0: number, k1: number, holes: P2[]): P2[] {
  let free: P2[] = [[k0, k1]];
  for (const [a, b] of holes) free = free.flatMap(([p, q]): P2[] => (b <= p || a >= q ? [[p, q]] : ([[p, a], [b, q]] as P2[]).filter(([x, y]) => y - x > 1e-3)));
  return free;
}

/** The street front as two models: `street` is everything up to the floor of the gallery, `upper` the open gallery above it. */
export function facade(signs: Signs): { street: Kit; upper: Kit } {
  const K = new Kit(), U = new Kit(), pier = shade(PAINT.cream, 0.97), g2 = PAINT.grille;
  for (let b = 0; b < FRAMES; b++) {
    const B = Bay.of(K, b, b + 1, S_WALL), w = B.w, g = Math.min(street(b), street(b + 1)), lo = g - 0.6, gate = GATE_BAYS.includes(b), ramp = isRamp(b), m = w / 2, p = 0.45, covered = b >= 10 && b < 16; // behind the Gallagher Way annex
    // Piers, half on each side of the frame line.
    for (const [u0, u1, skip] of [[0, p, b ? 'kl' : 'k'], [w - p, w, b < FRAMES - 1 ? 'kr' : 'k']] as const) { B.box(u0, u1, lo, Y_WINDOW, -0.3, 0.22, pier, M.CONCRETE, skip + 'b'); B.box(u0 - (u0 || !b ? 0.015 : 0), u1 + (!u0 || b === FRAMES - 1 ? 0.015 : 0), lo, g + 0.5, 0, 0.3, PAINT.stone, M.STONE, skip + 'b'); if (gate || ramp) B.back(u0, u1, lo, Y_WINDOW, -0.3, gate ? shade(PAINT.cream, 0.9) : shade(pier, 0.75), M.CONCRETE); }
    // Street level.
    if (gate) {
      B.rect(p, w - p, GATE_TOP, Y_BRICK, 0, PAINT.brick, M.BRICK).back(p, w - p, GATE_TOP, Y_BRICK, -0.3, PAINT.brick, M.BRICK).level(p, w - p, -0.3, 0, GATE_TOP, PAINT.brick, M.BRICK, true);
      B.solid(0, p, g - 1, 21, -0.3, 0.22).solid(w - p, w, g - 1, 21, -0.3, 0.22).solid(p, w - p, GATE_TOP, 21, -0.3, 0);
      // Iron gates, folded back against the piers.
      for (const [u, e] of [[p + 0.06, 1], [w - p - 0.06, -1]]) for (let i = 0; i < 7; i++) { if (!i) { const a = B.p(u, 0, -0.35), b = B.p(u, 0, -1.82); K.fence(a[0], a[2], b[0], b[2], g - 0.5, g + 2.6); } const d = -0.35 - i * 0.24; K.bar(B.p(u, g + 0.08, d), B.p(u, g + 2.6, d), 0.04, PAINT.steel); if (!i || i === 6) K.bar(B.p(u + e * 0.001, g + (i ? 1.2 : 0.1), -0.35), B.p(u, g + (i ? 1.2 : 0.1), -1.8), 0.05, PAINT.steel); }
    } else {
      const kind = b === TICKET_BAY ? 'ticket' : covered ? 'plain' : ramp ? 'grille' : (['door', 'window', 'poster', 'window'] as const)[b % 4];
      const f = (hw: number, y0: number, y1: number): [number, number, number, number] => [m - hw, m + hw, y0, y1];
      const hole = kind === 'door' ? f(1.7, lo, g + 3.05) : kind === 'window' ? f(Math.min(2, m - 0.75), g + 0.95, g + 3.05) : kind === 'grille' ? f(Math.min(2, m - 0.75), g + 1.6, Y_BRICK - 0.35) : null;
      if (kind === 'grille') B.wall(p, w - p, lo, Y_BRICK, -0.3, 0, PAINT.brick, M.BRICK, hole ? [hole] : [], shade(PAINT.brick, 0.8)); else B.skin(p, w - p, lo, Y_BRICK, 0, 0.22, PAINT.brick, M.BRICK, hole ? [hole] : []);
      if (kind === 'door' && hole) { B.rect(hole[0], hole[1], lo, g + 3.05, -0.2, shade(PAINT.steel, 1.15), M.CORRUGATED).box(hole[0] - 0.12, hole[1] + 0.12, g + 3.05, g + 3.25, 0, 0.1, pier, M.CONCRETE); }
      if (kind === 'window' && hole) { const [u0, u1, y0, y1] = hole; B.rect(u0, u1, y0, y1, -0.2, 0x2a3a3c, M.GLASS).box(u0 - 0.1, u1 + 0.1, y0 - 0.16, y0, 0, 0.12, pier, M.CONCRETE); for (let i = 0; i <= 4; i++) B.strip(u0 + ((u1 - u0) * i) / 4, y0, u0 + ((u1 - u0) * i) / 4, y1, -0.17, 0.07, PAINT.steel); for (const y of [y0 + 0.03, y0 + (y1 - y0) * 0.68, y1 - 0.03]) B.strip(u0, y, u1, y, -0.165, 0.07, PAINT.steel); }
      if (kind === 'grille' && hole) { const [u0, u1, y0, y1] = hole; for (let i = 0; i <= 8; i++) B.strip(u0 + ((u1 - u0) * i) / 8, y0, u0 + ((u1 - u0) * i) / 8, y1, -0.12, 0.05, g2); for (const y of [y0 + 0.03, (y0 + y1) / 2, y1 - 0.03]) B.strip(u0, y, u1, y, -0.12, 0.09, g2); }
      if (kind === 'poster') {
        const t = (['WRIGLEY FIELD', 'BUILT 1914', 'IVY SINCE 1937', 'DAY BASEBALL', 'LIGHTS SINCE 1988'] as const)[Math.floor(b / 4) % 5], r = signs.text(t.split(' '), 0.8, '#f0e9d6', '#234a39', 128, { edge: '#e8dfc7', size: 0.78 });
        B.box(m - 0.96, m + 0.96, g + 0.75, g + 3.15, 0, 0.08, PAINT.steel); signs.put(r, B.p(m, g + 1.95, 0.11), B.right, UP, 1.76, 2.2);
      }
      if (kind === 'ticket') {
        for (let i = 0; i < 4; i++) { const u = m + (i - 1.5) * 1.55; B.box(u - 0.55, u + 0.55, g + 1, g + 2.3, 0, 0.07, PAINT.steel).rect(u - 0.45, u + 0.45, g + 1.1, g + 2.2, 0.08, 0x24302f, M.GLASS).box(u - 0.6, u + 0.6, g + 0.93, g + 1, 0, 0.3, pier, M.CONCRETE); B.strip(u, g + 1.1, u, g + 2.2, 0.1, 0.04, PAINT.steel); }
        signs.put(signs.text('TICKETS', 6, '#f4efe0', '#234a39', 96), B.p(m, g + 2.82, 0.05), B.right, UP, 4.2, 0.7, true);
      }
      B.solid(0, w, g - 1, TERRACE_BAYS.includes(b) ? 15.6 : 21, -0.3, 0).solid(0, p, g - 1, Y_WINDOW, 0, 0.22).solid(w - p, w, g - 1, Y_WINDOW, 0, 0.22);
    }
    // Level with the floors on both sides where a door leads onto the terrace.
    const sill: [number, number, number, number][] = TERRACE_BAYS.includes(b) ? [[m - 1.2, m + 1.2, GALLERY_Y - 0.02, Y_LEDGE]] : [], sides: P2[] = sill.length ? [[0, m - 1.2], [m + 1.2, w]] : [[0, w]];
    if (ramp) for (const [u0, u1] of sides) B.back(u0, u1, Y_WINDOW, Y_LEDGE, -0.3, shade(pier, 0.75), M.CONCRETE).level(u0, u1, -0.3, -0.21, Y_LEDGE, shade(pier, 0.75), M.CONCRETE); // closed on top, up to the parapet
    if (covered) { B.skin(0, w, Y_BRICK, Y_LEDGE, 0, 0, pier, M.CONCRETE, sill); if (ramp) B.back(0, w, lo, Y_WINDOW, -0.3, shade(pier, 0.75), M.CONCRETE); } else {
      // Tiled canopy with lamps below it.
      if (b !== 25) {
        const D = K.draw, a = (u: number, y: number, d: number) => B.p(u, y, d);
        D.quad(a(0, Y_BRICK + 0.12, 1.45), a(w, Y_BRICK + 0.12, 1.45), a(w, Y_CANOPY, 0), a(0, Y_CANOPY, 0), PAINT.tile, M.SHINGLE); B.rect(0, w, Y_BRICK - 0.03, Y_BRICK + 0.12, 1.45, PAINT.steel).level(0, w, 0, 1.45, Y_BRICK - 0.03, pier, M.BOARDS, true);
        for (const u of [b === 0 || b === 26 ? -0.015 : NaN, b === FRAMES - 1 || b === 24 ? w + 0.015 : NaN]) if (!isNaN(u)) { const e = [a(u, Y_BRICK - 0.03, 0), a(u, Y_BRICK - 0.03, 1.45), a(u, Y_BRICK + 0.12, 1.45), a(u, Y_CANOPY, 0)]; D.quad(e[0], e[1], e[2], e[3], PAINT.tile, 0, true); }
        for (const u of [w * 0.28, w * 0.72]) B.level(u - 0.2, u + 0.2, 0.5, 0.9, Y_BRICK - 0.05, 0xfff2d8, M.LAMP, true);
        const q = [[0, Y_CANOPY, 0], [w, Y_CANOPY, 0], [w, Y_BRICK + 0.12, 1.45], [0, Y_BRICK + 0.12, 1.45]].map(([u, y, d]) => { const v = a(u, y, d); return [v[0] + K.x, v[1], v[2] + K.z]; }); K.floors.quad(q[0], q[1], q[2], q[3], 0.2);
      }
      // Windows of the floor above, behind the sunburst grilles.
      const hw = m - 0.95, two = w > 7, cells: P2[] = two ? [[0.95, m - 0.25], [m + 0.25, w - 0.95]] : [[m - hw, m + hw]], holes = cells.map(([u0, u1]): [number, number, number, number] => [u0, u1, Y_CANOPY + 0.35, Y_WINDOW - 0.35]);
      if (ramp) B.wall(p, w - p, Y_CANOPY, Y_WINDOW, -0.3, 0, pier, M.CONCRETE, holes, shade(pier, 0.75)); else { B.skin(p, w - p, Y_CANOPY, Y_WINDOW, 0, 0.3, pier, M.CONCRETE, holes); for (const [u0, u1, y0, y1] of holes) { B.rect(u0, u1, y0, y1, -0.28, 0x273636, M.GLASS); if ((b * 7) % 5 < 3) B.rect(u0 + 0.12, u1 - 0.12, y0 + 0.1, y1 - 0.1, -0.21, 0x3b3021, M.TAIL); } }
      B.rect(p, w - p, Y_BRICK, Y_CANOPY, 0, pier, M.CONCRETE);
      if (ramp) B.back(p, w - p, Y_BRICK, Y_CANOPY, -0.3, shade(pier, 0.75), M.CONCRETE);
      for (const [u0, u1, y0, y1] of holes) B.sunburst(u0, u1, y0, y1, 0.03, g2);
      B.box(0, w, Y_WINDOW, Y_LEDGE, 0, 0.3, pier, M.CONCRETE, `k${b ? 'l' : ''}${b < FRAMES - 1 ? 'r' : ''}`);
    }
    // Gallery: parapet, posts and grilles under the eave. The middle stays open to look out.
    const V = Bay.of(U, b, b + 1, S_WALL), door = TERRACE_BAYS.includes(b), hd: [number, number, number, number][] = door ? [[m - 1.2, m + 1.2, GALLERY_Y, 18.5]] : [];
    V.wall(0, w, Y_LEDGE - 0.05, Y_PARAPET, -0.22, 0, pier, M.CONCRETE, hd.map((h) => [h[0], h[1], Y_LEDGE - 0.05, Y_PARAPET]), shade(pier, 0.72));
    for (const [u0, u1] of sides) V.back(u0, u1, GALLERY_Y - 0.1, Y_LEDGE, -0.22, shade(pier, 0.72), M.CONCRETE);
    for (const u of w > 7 ? [0, w / 3, (w * 2) / 3] : [0, m]) U.bar(V.p(u, Y_PARAPET, -0.12), V.p(u, Y_BEAM, -0.12), u ? 0.12 : 0.26, PAINT.steel);
    U.bar(V.p(0, Y_PARAPET + 0.04, -0.11), V.p(w, Y_PARAPET + 0.04, -0.11), 0.1, PAINT.steel);
    { const cells: P2[] = w > 7 ? [[0.16, w / 3 - 0.08], [w / 3 + 0.08, (w * 2) / 3 - 0.08], [(w * 2) / 3 + 0.08, w - 0.16]] : [[0.16, m - 0.08], [m + 0.08, w - 0.16]]; for (const [u0, u1] of cells) V.sunburst(u0, u1, 19.15, Y_BEAM - 0.04, -0.12, g2, 7, 0.055); }
    V.box(0, w, Y_BEAM, 21, -0.24, 0.02, pier, M.CONCRETE, '').rect(0, w, 21, lowRoofY(b, S_WALL) - 0.2, -0.05, shade(PAINT.steel, 0.9), M.LOUVER).back(0, w, 21, lowRoofY(b, S_WALL) - 0.2, -0.1, shade(PAINT.steel, 0.7), M.LOUVER);
    // The wall is solid all the way up, apart from the doors onto the terrace.
    if (door) V.solid(0, m - 1.2, 15, 21, -0.3, 0).solid(m + 1.2, w, 15, 21, -0.3, 0).solid(m - 1.2, m + 1.2, 18.5, 21, -0.3, 0);
  }
  gateSigns(K, signs);
  ends(U);
  return { street: K, upper: U };
}

function gateSigns(K: Kit, signs: Signs) {
  const plate = (b0: number, b1: number, s: string, k: number, y: number, wide: number, lit = true) => { const B = Bay.of(K, b0, b1, S_WALL), u = ((k - b0) / (b1 - b0)) * B.w, r = signs.text(s, wide / 0.95, '#f4efe0', '#234a39', 88, { edge: '#5d8c75' }); B.box(u - wide / 2 - 0.08, u + wide / 2 + 0.08, y - 0.56, y + 0.56, 0, 0.1, PAINT.steel); signs.put(r, B.p(u, y, 0.13), B.right, UP, wide, 0.95, lit); };
  const g = street(26);
  plate(24, 25, 'CLARK STREET', 24.5, g + 2.75 + 1.95, 5.2); plate(27, 28, '1060 WEST ADDISON', 27.5, g + 2.75 + 1.95, 6.4);
}

/** Walls that close the ring at both of its ends. */
function ends(K: Kit) {
  for (const [k, right] of [[0, false], [FRAMES, true]] as const) {
    const g = right ? 5.2 : 6.9, e = k + (right ? 0.005 : -0.005), top = (_: number, s: number) => lowRoofY(k, s) - 0.25;
    for (const [y0, y1, c, m] of [[g, Y_BRICK, PAINT.brick, M.BRICK], [Y_BRICK, Y_LEDGE, PAINT.cream, M.CONCRETE]] as const) K.end(e, 18, S_WALL, y0, y1, c, m, right);
    K.end(e, 18, S_WALL, Y_LEDGE, top, shade(PAINT.steel, 1.1), M.LOUVER, right).end(k + (right ? -0.025 : 0.025), 18, S_WALL, GALLERY_Y, top, shade(PAINT.cream, 0.6), M.CONCRETE, !right);
    { const [a, b] = right ? [k - 0.025, e] : [e, k + 0.025]; K.face(a, b, 18, GALLERY_Y - 0.2, top, shade(PAINT.steel, 1.1)).face(a, b, S_WALL + 0.005, Y_PARAPET - 0.05, top, shade(PAINT.steel, 1.1), 0, true); }
    { const [a, b] = right ? [k - 0.01, e] : [e, k + 0.01]; K.face(a, b, S_WALL + 0.005, g, Y_BRICK, PAINT.brick, M.BRICK, true).face(a, b, S_WALL + 0.005, Y_BRICK, Y_PARAPET, PAINT.cream, M.CONCRETE, true); } // round the corner to the street front
    K.mass(right ? k - 0.05 : k, right ? k : k + 0.05, 18, S_WALL, g - 1, 23);
  }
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
