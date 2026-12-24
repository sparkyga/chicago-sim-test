import { M } from '../../game/art';
import { C } from '../../world/classes';
import { Bay } from './bay';
import { PALE, apron, skirtRing } from './corner';
import { Kit, PAINT, Signs, UP, shade } from './kit';
import { BOARD, DECK_Y, FENCE, MAST, SCREENS, SHEFFIELD_X, TERRACE_Y, along, fieldY, lengthOf, type P2 } from './plan';
import { yardY } from './ground';
import { PANES } from './game/openings';

/** Everything beyond the outfield: the ivy wall, the bleachers, the walkway behind them, the frames of the boards, and the walls on Waveland and Sheffield. */
const GREEN = shade(PAINT.steel, 1.05), BENCH = 0x2f6a4a;

// ---------------------------------------------------------------- the wall
/** Yellow figures on the brick: distance along the wall from the left field pole, and feet. */
const SIGNS: [number, string][] = [[3.2, '355'], [60.5, '368'], [93.5, '400'], [142.3, '368'], [183.35, '353']];
/** Green doors in the wall, by distance along it, and the drive from Sheffield Avenue, which stands open. */
const DOORS = [14, 106, 134];
export const SERVICE = { z0: -3122.3, z1: -3117.7, head: 9.35 };
/** The basket: a wire mesh that leans out from the top of the wall, `out` metres over the field and `up` above the bricks. A ball that drops in it is a home run. */
export const BASKET = { out: 0.92, up: 0.32, down: 0.36 };
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

export function outfieldWall(signs: Signs): Kit {
  const K = new Kit(), D = K.draw, th = 0.5, back = FENCE.slice(1).map((q, i): P2 => { const p = FENCE[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l]; });
  // Corners of the wall: how far along it, and the way to the back there. It is mitred, so that wall, coping and basket of both sides meet at every depth.
  let total = 0;
  const bends = FENCE.map((p, i): { d: number; n: P2 } => { const a = back[Math.max(0, i - 1)], b = back[Math.min(back.length - 1, i)], k = 1 + a[0] * b[0] + a[1] * b[1]; if (i) total += Math.hypot(p[0] - FENCE[i - 1][0], p[1] - FENCE[i - 1][1]); return { d: total, n: [(a[0] + b[0]) / k, (a[1] + b[1]) / k] }; });
  const last = bends[bends.length - 2].d, z0 = FENCE[FENCE.length - 2][1], drive: P2 = [last + SERVICE.z0 - z0, last + SERVICE.z1 - z0], fixed = [...bends.map((c) => c.d), ...drive];
  const S = [...fixed]; for (let e = 5; e < total; e += 5) if (fixed.every((f) => Math.abs(f - e) > 0.02)) S.push(e);
  S.sort((a, b) => a - b);
  const P = (e: number, o: number, y: number) => { const q = along(FENCE, Math.min(total, Math.max(0, e))), n = bends.find((c) => Math.abs(c.d - e) < 1e-6)?.n ?? [q.dz, -q.dx]; return K.w(q.x + n[0] * o, y, q.z + n[1] * o); }, top = (e: number) => { const q = along(FENCE, Math.min(total, Math.max(0, e))); return fieldY(q.x, q.z) + q.h; };
  for (let i = 0; i + 1 < S.length; i++) {
    const a = S[i], b = S[i + 1], open = a > drive[0] - 0.01 && b < drive[1] + 0.01, lo = open ? SERVICE.head : 5.2, ha = top(a), hb = top(b);
    D.quad(P(a, 0, lo), P(b, 0, lo), P(b, 0, hb), P(a, 0, ha), PAINT.brick, M.BRICK); D.quad(P(b, th, lo), P(a, th, lo), P(a, th, ha), P(b, th, hb), PAINT.brick, M.BRICK);
    D.quad(P(a, -0.05, ha + 0.09), P(b, -0.05, hb + 0.09), P(b, th + 0.05, hb + 0.09), P(a, th + 0.05, ha + 0.09), PAINT.stone, M.CONCRETE); D.quad(P(a, -0.05, ha - 0.02), P(b, -0.05, hb - 0.02), P(b, -0.05, hb + 0.09), P(a, -0.05, ha + 0.09), PAINT.stone); D.quad(P(b, th + 0.05, hb - 0.02), P(a, th + 0.05, ha - 0.02), P(a, th + 0.05, ha + 0.09), P(b, th + 0.05, hb + 0.09), PAINT.stone);
    D.quad(P(b, -0.05, hb - 0.02), P(a, -0.05, ha - 0.02), P(a, 0, ha - 0.02), P(b, 0, hb - 0.02), PAINT.stone);
    if (open) D.quad(P(b, 0, lo), P(a, 0, lo), P(a, th, lo), P(b, th, lo), PAINT.stone, M.CONCRETE);
    const c = (e: number, o: number): [number, number] => { const q = P(e, o, 0); return [q[0], q[2]]; };
    K.block([c(a, 0), c(b, 0), c(b, th), c(a, th)], open ? lo : 4.2, Math.max(ha, hb) + 0.09);
    // Basket: mesh, a pipe along its edge and brackets.
    const g = 0xb4b9b2, wire = 0x7f867f;
    K.thin.quad(P(a, 0, ha - BASKET.down), P(b, 0, hb - BASKET.down), P(b, -BASKET.out, hb + BASKET.up), P(a, -BASKET.out, ha + BASKET.up), wire, M.CHAINLINK);
    K.bar(P(a, -BASKET.out, ha + BASKET.up), P(b, -BASKET.out, hb + BASKET.up), 0.05, g, 0, 3);
    for (let e = Math.ceil(a / 2.5) * 2.5; e < b; e += 2.5) K.bar(P(e, 0, top(e) - BASKET.down - 0.02), P(e, -BASKET.out, top(e) + BASKET.up - 0.03), 0.04, g);
    // Low rail on top, so that nobody in the front row falls out.
    K.bar(P(a, th * 0.6, ha + 0.42), P(b, th * 0.6, hb + 0.42), 0.05, GREEN, 0, 3); for (let e = Math.ceil(a / 2.5) * 2.5; e < b; e += 2.5) K.bar(P(e, th * 0.6, top(e)), P(e, th * 0.6, top(e) + 0.42), 0.04, GREEN);
    K.fence(...c(a, th * 0.6), ...c(b, th * 0.6), Math.min(ha, hb), Math.max(ha, hb) + 0.9);
  }
  // Ivy: a bumpy sheet that leaves out the figures, the doors and the drive.
  const bare: [number, number, number, number][] = [...SIGNS.map(([e]): [number, number, number, number] => [e - 1.25, e + 1.25, 0.95, 2.5]), ...DOORS.map((e): [number, number, number, number] => [e - 1.35, e + 1.35, -1, 2.55]), [drive[0] - 0.3, drive[1] + 0.3, -1, 9]];
  const cols = Math.round(total / 0.85), rows = 5, at = (i: number, j: number) => {
    const e = (total * i) / cols, f = j / rows, h = top(e), y0 = fieldY(...(() => { const q = along(FENCE, Math.min(total - 1e-3, e)); return [q.x, q.z] as P2; })()), H = h - y0 - 0.1 + (j === rows ? -0.32 + 0.42 * rnd(i * 3) : 0), y = j === 0 ? y0 - 0.05 : y0 + H * (f + (j === rows ? 0 : (rnd(i * 7 + j * 13) - 0.5) * 0.1)), o = j === rows ? 0.05 : j === 0 ? 0.16 + 0.1 * rnd(i) : 0.13 + 0.2 * rnd(i * 5 + j * 31);
    return P(e, -o, y);
  };
  // Three shades that run into each other, so that the leaves catch the light differently.
  K.soft(Array.from({ length: cols + 1 }, (_, i) => Array.from({ length: rows + 1 }, (_, j) => at(i, j))), (i, j) => [0x4f8a3c, 0x5a9642, 0x467c37][Math.floor(rnd(i * 17 + j * 5) * 3)], M.IVY, (i, j) => {
    const e0 = (total * i) / cols, e1 = (total * (i + 1)) / cols, y0 = (3.5 * j) / rows, y1 = (3.5 * (j + 1)) / rows;
    return !bare.some((b) => e1 > b[0] && e0 < b[1] && y1 > b[2] + 0.12 && y0 < b[3] - 0.12);
  });
  for (const [e, t] of SIGNS) {
    const q = along(FENCE, e), r = signs.art(`ft${t}`, 200, 116, (c, w, h) => { c.fillStyle = '#8b5243'; c.fillRect(0, 0, w, h); for (let r = 0; r * 6.7 < h; r++) for (let i = -1; i * 19 < w; i++) { c.fillStyle = ['#8f4a3a', '#984f3d', '#864536'][(i * 5 + r * 3 + 30) % 3]; c.fillRect(i * 19 + (r % 2) * 9.5, r * 6.7, 17.6, 5.6); } c.fillStyle = '#f7cb2d'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = "800 128px 'Big Shoulders Variable', Impact, sans-serif"; c.fillText(t, w / 2, h * 0.56); });
    signs.put(r, P(e, -0.03, fieldY(q.x, q.z) + 1.72), [q.dx, 0, q.dz], UP, 2.25, 1.3);
  }
  for (const e of DOORS) {
    const q = along(FENCE, e), y = fieldY(q.x, q.z), f = (u0: number, u1: number, y0: number, y1: number, o: number, c: number, m = 0) => D.quad(P(e + u0, -o, y + y0), P(e + u1, -o, y + y0), P(e + u1, -o, y + y1), P(e + u0, -o, y + y1), c, m);
    f(-1.2, 1.2, -0.05, 2.4, 0.03, shade(GREEN, 0.7)); f(-1.12, -0.03, 0, 2.32, 0.05, GREEN, M.BOARDS); f(0.03, 1.12, 0, 2.32, 0.05, GREEN, M.BOARDS);
  }
  // Doors of the drive, folded back against the wall.
  for (const [e, s] of [[drive[0], -1], [drive[1], 1]] as const) { for (const u of [0, 2.25]) D.quad(P(e + s * u, -0.12, 5.7), P(e + s * u, 0, 5.7), P(e + s * u, 0, SERVICE.head), P(e + s * u, -0.12, SERVICE.head), shade(GREEN, 0.8), 0, true); const f = [P(e, -0.12, 5.7), P(e + s * 2.25, -0.12, 5.7), P(e + s * 2.25, -0.12, SERVICE.head), P(e, -0.12, SERVICE.head)]; if (s < 0) { f.reverse(); D.quad(f[2], f[3], f[0], f[1], GREEN, M.BOARDS); } else D.quad(f[0], f[1], f[2], f[3], GREEN, M.BOARDS); }
  return K;
}
const xz = (p: number[]): [number, number] => [p[0], p[2]];

// ---------------------------------------------------------------- bleachers
/** Rows of benches between an inner and an outer line, both from left to right as seen from the plate. */
interface Block { inner: P2[]; outer: P2[]; rows: number; y0: number; rise: number; /** Distances along the inner line at which an aisle runs. */ aisles: number[]; /** Passages from the walkway behind: along the inner line, from this row up. */ slots?: { e: number; row: number }[]; ends: [boolean, boolean]; /** Foot of the outside of the end walls. */ foot?: number; /** A terrace joins the last row, so it needs no rail. */ terrace?: boolean }
export const BLOCKS: Block[] = [
  { inner: [[-495.6, -3208.95], [-466.9, -3208.95]], outer: [[-495.6, -3215.4], [-466.9, -3215.4]], rows: 8, y0: 10, rise: 0.37, aisles: [0.75, 9.8, 18.9, 28], ends: [true, false], foot: 6.6 },
  // The outfield wall jogs at the left end of this one, and the rows follow it, or their corner would stick out of the ivy.
  { inner: [[-466.9, -3208.3], [-465.1, -3206.55], [-463.4, -3205.94], [-418.6, -3200.45]], outer: [[-466.9, -3217.7], [-465.1, -3217.63], [-463.4, -3217.55], [-418.6, -3215.2]], rows: 18, y0: 8.75, rise: 0.4, aisles: [3.3, 10.33, 26.73, 41.73, 48.73], slots: [{ e: 18.53, row: 11 }, { e: 34.13, row: 11 }], ends: [true, true] },
  { inner: [[-398.95, -3190.9], [-395.7, -3187.75], [-392.05, -3183.05], [-389.3, -3177.95], [-387.45, -3172.75]], outer: [[-392.35, -3197.45], [-388.6, -3193.75], [-383.95, -3188], [-380.35, -3181.6], [-377.95, -3172.78]], rows: 10, y0: 8.75, rise: 0.4, aisles: [0.75, 11, 20.2], ends: [true, false] },
  { inner: [[-387.4, -3172.6], [-386.4, -3167.9], [-382.55, -3139.4]], outer: [[-372.9, -3172.6], [-372.2, -3167.9], [-370.3, -3139.4]], rows: 19, y0: 8.75, rise: 0.4, aisles: [0.75, 12.4, 23, 32.7], slots: [{ e: 7, row: 11 }, { e: 28, row: 11 }], ends: [true, true], terrace: true },
];
const lerp = (a: P2, b: P2, f: number): P2 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];

/** Closes the gap between the back of the outfield wall and the first row behind it, whose front runs along `line` at height `y0`:
 *  a floor in the gap and a wall below the row, so that nobody gets into the hollow under the seats. */
function ledge(K: Kit, line: P2[], y0: number) {
  const pts: number[][][] = [];
  for (let i = 0; i + 1 < line.length; i++) for (let n = Math.max(1, Math.ceil(Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]) / 1.6)), j = 0; j < n + (i + 2 === line.length ? 1 : 0); j++) {
    const p = lerp(line[i], line[i + 1], j / n); let best = 1e9, f: P2 = p, h = 3.5;
    for (let k = 0; k + 1 < FENCE.length; k++) { const [ax, az, ah] = FENCE[k], ex = FENCE[k + 1][0] - ax, ez = FENCE[k + 1][1] - az, t = Math.min(1, Math.max(0, ((p[0] - ax) * ex + (p[1] - az) * ez) / (ex * ex + ez * ez))), d = Math.hypot(ax + ex * t - p[0], az + ez * t - p[1]); if (d < best) { best = d; f = [ax + ex * t, az + ez * t]; h = ah + (FENCE[k + 1][2] - ah) * t; } }
    const u: P2 = [(p[0] - f[0]) / (best || 1), (p[1] - f[1]) / (best || 1)], y = Math.min(y0, fieldY(f[0], f[1]) + h + 0.06);
    pts.push([[f[0] + u[0] * 0.3, y, f[1] + u[1] * 0.3], [p[0] + u[0] * 0.4, y, p[1] + u[1] * 0.4], [p[0] + u[0] * 0.03, 0, p[1] + u[1] * 0.03]]);
  }
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[a, d, e], [b, c, g]] = [pts[i], pts[i + 1]], drive = e[0] > -377 && Math.max(e[2], g[2]) > SERVICE.z0 - 0.05 && Math.min(e[2], g[2]) < SERVICE.z1 + 0.05, q = [a, b, c, d].map((p) => K.w(p[0], p[1], p[2])); K.draw.quad(q[0], q[1], q[2], q[3], shade(PAINT.concrete, 0.98), M.CONCRETE); K.floors.quad(a, b, c, d, 0.25, C.PAVED);
    K.block([e, g, c, d].map((p): [number, number] => [p[0] - K.x, p[2] - K.z]), drive ? SERVICE.head + 0.02 : 4.2, y0 - 0.3);
  }
}

function block(K: Kit, b: Block) {
  const D = K.draw, L = lengthOf(b.inner), dist: number[] = [0];
  b.inner.forEach((p, i) => { if (i) dist.push(dist[i - 1] + Math.hypot(p[0] - b.inner[i - 1][0], p[1] - b.inner[i - 1][1])); });
  const at = (e: number, f: number): P2 => { let i = 0; while (i < dist.length - 2 && e > dist[i + 1]) i++; const q = (e - dist[i]) / (dist[i + 1] - dist[i]); return lerp(lerp(b.inner[i], b.inner[i + 1], q), lerp(b.outer[i], b.outer[i + 1], q), f); };
  const P = (e: number, f: number, y: number) => { const q = at(e, f); return K.w(q[0], y, q[1]); }, W = (e: number, f: number, y: number) => { const q = at(e, f); return [q[0], y, q[1]]; };
  const N = b.rows, stone = shade(PAINT.concrete, 0.98), front = shade(PAINT.concrete, 0.78), HALF = 0.62, slotH = 1.15;
  const cuts = (e0: number, e1: number) => [e0, ...dist.filter((v) => v > e0 + 0.01 && v < e1 - 0.01), e1];
  const minus = (list: P2[], a: number, c: number) => list.flatMap(([p, q]): P2[] => (c <= p || a >= q ? [[p, q]] : ([[p, a], [c, q]] as P2[]).filter(([x, y]) => y - x > 0.05)));
  for (let i = 0; i < N; i++) {
    const f0 = i / N, f1 = (i + 1) / N, y = b.y0 + i * b.rise, lo = y - b.rise;
    let floor: P2[] = [[0, L]];
    for (const s of b.slots ?? []) if (i >= s.row) floor = minus(floor, s.e - slotH, s.e + slotH);
    for (const [e0, e1] of floor) { const c = cuts(e0, e1); for (let j = 0; j + 1 < c.length; j++) { const [p, q] = [c[j], c[j + 1]]; D.quad(P(p, f0, y), P(q, f0, y), P(q, f1, y), P(p, f1, y), stone, M.CONCRETE); D.quad(P(p, f0, i ? lo : lo - 1.2), P(q, f0, i ? lo : lo - 1.2), P(q, f0, y), P(p, f0, y), front, M.CONCRETE); const f2 = i < N - 1 || y < DECK_Y ? f1 + 0.6 / N : f1; /* under the next row, or one could slip through the edge */ K.floors.quad(W(p, f0, y), W(q, f0, y), W(q, f2, y), W(p, f2, y), 0.25, C.PAVED); } }
    // Benches, left out along the aisles and beside the passages.
    let free = floor;
    for (const a of b.aisles) free = minus(free, a - HALF, a + HALF);
    for (const s of b.slots ?? []) if (i >= s.row - 1) free = minus(free, s.e - slotH - 0.3, s.e + slotH + 0.3);
    const g0 = f0 + 0.42 / N, g1 = f1 - 0.06 / N, h = y + 0.43;
    for (const [e0, e1] of free) if (e1 - e0 > 0.8) { const c = cuts(e0 + 0.12, e1 - 0.12); for (let j = 0; j + 1 < c.length; j++) {
      const [p, q] = [c[j], c[j + 1]];
      D.quad(P(p, g0, h), P(q, g0, h), P(q, g1, h), P(p, g1, h), BENCH, M.BOARDS); D.quad(P(p, g0, h - 0.26), P(q, g0, h - 0.26), P(q, g0, h), P(p, g0, h), shade(BENCH, 0.92), M.BOARDS, i === N - 1); D.quad(P(q, g1, h - 0.07), P(p, g1, h - 0.07), P(p, g1, h), P(q, g1, h), shade(BENCH, 0.8)); D.quad(P(q, g0, h - 0.06), P(p, g0, h - 0.06), P(p, g1, h - 0.06), P(q, g1, h - 0.06), shade(BENCH, 0.6));
      const n = Math.max(1, Math.round((q - p) / 1.7)); for (let k = j ? 0 : 1; k <= n - (j + 2 === c.length ? 1 : 0); k++) { const e = p + ((q - p) * k) / n, m = (g0 + g1) / 2; K.thin.quad(P(e, g0 + 0.04 / N, y), P(e, m, y), P(e, m, h - 0.05), P(e, g0 + 0.04 / N, h - 0.05), shade(GREEN, 0.7)); }
      K.floors.quad(W(p, g0, h), W(q, g0, h), W(q, g1, h), W(p, g1, h), 0.07, C.PAVED);
    } for (const [e, o] of [[c[0], 0], [c[c.length - 1], 1]]) { const v = [P(e, g1, y), P(e, g0, y), P(e, g0, h), P(e, g1, h)]; if (o) v.reverse(); K.thin.quad(v[0], v[1], v[2], v[3], shade(BENCH, 0.75), M.BOARDS); } }
    for (const a of b.aisles) {
      const e0 = Math.max(0, a - HALF + 0.04), e1 = Math.min(L, a + HALF - 0.04), m = (f0 + f1) / 2, s = y + b.rise / 2;
      if (i < N - 1 || y + b.rise < DECK_Y - 0.1) { { const f = i < N - 1 ? f1 + 0.1 / N : f1; K.floors.quad(W(e0, m, s), W(e1, m, s), W(e1, f, s), W(e0, f, s), 0.15, C.PAVED); } D.quad(P(e0, m, s), P(e1, m, s), P(e1, f1, s), P(e0, f1, s), stone, M.CONCRETE); D.quad(P(e0, m, y), P(e1, m, y), P(e1, m, s), P(e0, m, s), front, M.CONCRETE); D.quad(P(e0, m, y), P(e0, m, s), P(e0, f1, s), P(e0, f1, y), front, M.CONCRETE); D.quad(P(e1, m, s), P(e1, m, y), P(e1, f1, y), P(e1, f1, s), front, M.CONCRETE); }
      for (const [f, yy] of [[f0, y], [m, s]]) if (f === f0 || i < N - 1) D.quad(P(e0, f + 0.004 / N, yy + 0.005), P(e1, f + 0.004 / N, yy + 0.005), P(e1, f + 0.1 / N, yy + 0.005), P(e0, f + 0.1 / N, yy + 0.005), PAINT.white);
    }
  }
  ledge(K, b.inner, b.y0);
  // The top: a riser up to the walkway, or the underside of the last rows and a rail behind them.
  const yN = b.y0 + (N - 1) * b.rise, c = cuts(0, L);
  if (yN < DECK_Y) for (let j = 0; j + 1 < c.length; j++) D.quad(P(c[j], 1, yN), P(c[j + 1], 1, yN), P(c[j + 1], 1, DECK_Y), P(c[j], 1, DECK_Y), front, M.CONCRETE);
  else {
    let back: P2[] = [[0, L]]; for (const s of b.slots ?? []) back = minus(back, s.e - slotH - 0.14, s.e + slotH + 0.14);
    const in_ = 1 - 1.1 / Math.hypot(at(1, 1)[0] - at(1, 0)[0], at(1, 1)[1] - at(1, 0)[1]), lo = yN - 0.62;
    for (const [e0, e1] of back) for (const d = cuts(e0, e1), J = { j: 0 }; J.j + 1 < d.length; J.j++) { const [p, q] = [d[J.j], d[J.j + 1]]; D.quad(P(q, in_, lo), P(p, in_, lo), P(p, 1, lo), P(q, 1, lo), shade(PAINT.cream, 0.55), M.CONCRETE); K.floors.quad(W(p, in_, lo + 0.1), W(q, in_, lo + 0.1), W(q, 1, lo + 0.1), W(p, 1, lo + 0.1), 0.1, C.BUILDING); const yR = b.terrace ? TERRACE_Y : yN; D.quad(P(q, 1, lo), P(p, 1, lo), P(p, 1, yR), P(q, 1, yR), GREEN); if (b.terrace) D.quad(P(p, 1, yN), P(q, 1, yN), P(q, 1, yR), P(p, 1, yR), front, M.CONCRETE); if (!b.terrace) K.handrail([P(p, 0.995, yN), P(q, 0.995, yN)], 1.07, GREEN, 2.4); }
  }
  // Passages: level with the walkway behind, walls on both sides and rails on top of them.
  for (const s of b.slots ?? []) {
    const f0 = s.row / N, yT = (f: number) => b.y0 + Math.min(N - 1, Math.floor(f * N + 1e-6)) * b.rise, w = shade(PAINT.cream, 0.95);
    { const y = DECK_Y - 0.008, f1 = 0.93; D.quad(P(s.e - slotH, f0, y), P(s.e + slotH, f0, y), P(s.e + slotH, f1, y), P(s.e - slotH, f1, y), stone, M.CONCRETE); const lo = b.y0 + (s.row - 1) * b.rise; D.quad(P(s.e - slotH, f0, lo), P(s.e + slotH, f0, lo), P(s.e + slotH, f0, y), P(s.e - slotH, f0, y), front, M.CONCRETE); } K.floors.quad(W(s.e - slotH, f0, DECK_Y), W(s.e + slotH, f0, DECK_Y), W(s.e + slotH, 1.12, DECK_Y), W(s.e - slotH, 1.12, DECK_Y), 0.25, C.PAVED);
    for (const o of [-1, 1]) for (let i = s.row; i < N; i++) {
      const a0 = i / N, a = a0 - (i === s.row ? 0.0012 : 0.0004), c = (i + 1) / N + 0.0004, h = yT(a0) + 1.05, e = s.e + o * slotH, e2 = e + o * 0.14, q = [P(e, a, DECK_Y - 0.1), P(e, c, DECK_Y - 0.1), P(e, c, h), P(e, a, h)], r = [P(e2, a, DECK_Y - 0.1), P(e2, c, DECK_Y - 0.1), P(e2, c, h), P(e2, a, h)], t = [P(e, a, h), P(e, c, h), P(e2, c, h), P(e2, a, h)];
      if (o > 0) { q.reverse(); t.reverse(); } else r.reverse();
      D.quad(q[0], q[1], q[2], q[3], w, M.CONCRETE); D.quad(r[0], r[1], r[2], r[3], w, M.CONCRETE); D.quad(t[0], t[1], t[2], t[3], w, M.CONCRETE);
      K.block([xz(P(e, a, 0)), xz(P(e, c, 0)), xz(P(e2, c, 0)), xz(P(e2, a, 0))], DECK_Y - 0.3, h);
      if (i > s.row) { const v = [P(e, a, h - b.rise), P(e2, a, h - b.rise), P(e2, a, h), P(e, a, h)]; if (o < 0) v.reverse(); D.quad(v[0], v[1], v[2], v[3], w, M.CONCRETE); }
      if (i === s.row || i === N - 1) { const f = i === s.row ? a : c, v = [P(e, f, DECK_Y - 0.1), P(e2, f, DECK_Y - 0.1), P(e2, f, h), P(e, f, h)]; if (o > 0 !== (i === s.row)) v.reverse(); D.quad(v[0], v[1], v[2], v[3], w, M.CONCRETE); }
    }
  }
  // Closed sides.
  b.ends.forEach((on, side) => { if (on) for (let i = 0; i < N; i++) {
    const e = side ? L : 0, o = side ? 0.16 : -0.16, a = i / N - 0.0004, c = (i + 1) / N + 0.0004, // strips overlap a little, so that no sky shows between them
      h = b.y0 + i * b.rise + 1.08, g = b.y0 + i * b.rise, Q = (x: number, f: number, y: number) => { const p = at(e, f), q = at(side ? L - 1 : 1, f), l = Math.hypot(p[0] - q[0], p[1] - q[1]); return K.w(p[0] + ((p[0] - q[0]) / l) * Math.abs(x), y, p[1] + ((p[1] - q[1]) / l) * Math.abs(x)); };
    const gi = i > N - 4 ? Math.min(g, DECK_Y - 0.1) : g, q = [Q(0, a, gi), Q(0, c, gi), Q(0, c, h), Q(0, a, h)], F = b.foot ?? 7.5, r = [Q(o, a, F), Q(o, c, F), Q(o, c, h), Q(o, a, h)], t = [Q(0, a, h), Q(0, c, h), Q(o, c, h), Q(o, a, h)];
    if (side) { q.reverse(); t.reverse(); } else r.reverse();
    D.quad(q[0], q[1], q[2], q[3], GREEN, M.BOARDS); D.quad(r[0], r[1], r[2], r[3], GREEN, M.BOARDS); D.quad(t[0], t[1], t[2], t[3], GREEN); K.block([xz(Q(0, a, 0)), xz(Q(0, c, 0)), xz(Q(o, c, 0)), xz(Q(o, a, 0))], F - 1, h);
    if (i) { const f = [Q(0, a, h - b.rise), Q(o, a, h - b.rise), Q(o, a, h), Q(0, a, h)]; if (!side) f.reverse(); D.quad(f[0], f[1], f[2], f[3], GREEN); }
    if (!i) { const f = [Q(0, a, F), Q(o, a, F), Q(o, a, h), Q(0, a, h)]; if (!side) f.reverse(); D.quad(f[0], f[1], f[2], f[3], GREEN, M.BOARDS); }
    if (i === N - 1) { const f = [Q(0, c, F), Q(o, c, F), Q(o, c, h), Q(0, c, h)]; if (side) f.reverse(); D.quad(f[0], f[1], f[2], f[3], GREEN, M.BOARDS); }
  } });
}

/** Coordinates at the scoreboard: e to the right along its face as seen from the plate, p metres in front of it. */
export const boardAt = (e: number, p: number): P2 => [BOARD.x + BOARD.nz * e + BOARD.nx * p, BOARD.z - BOARD.nx * e + BOARD.nz * p];
/** Rows below the scoreboard, reached by a double stair from the walkway. */
export const TOP = { half: 11.6, p0: 8.8, p1: 0.45, rows: 11, y0: 15.1, rise: 0.47 };

function topBlock(K: Kit, signs: Signs) {
  const T = TOP, D = K.draw, P = (e: number, p: number, y: number) => { const q = boardAt(e, p); return K.w(q[0], y, q[1]); }, W = (e: number, p: number, y: number) => { const q = boardAt(e, p); return [q[0], y, q[1]]; }, H = T.half, dp = (T.p0 - T.p1) / T.rows, stone = shade(PAINT.concrete, 0.98), front = shade(PAINT.concrete, 0.78), cream = shade(PAINT.cream, 0.96);
  for (let i = 0; i < T.rows; i++) {
    const p = T.p0 - i * dp, q = p - dp, y = T.y0 + i * T.rise, h = y + 0.43;
    D.quad(P(-H, p, y), P(H, p, y), P(H, q, y), P(-H, q, y), stone, M.CONCRETE); K.floors.quad(W(-H, p, y), W(H, p, y), W(H, q, y), W(-H, q, y), 0.25, C.PAVED);
    if (i) D.quad(P(-H, p, y - T.rise), P(H, p, y - T.rise), P(H, p, y), P(-H, p, y), front, M.CONCRETE);
    for (const [a, b] of [[-H + 0.15, -4.7], [-3.5, 3.5], [4.7, H - 0.15]]) {
      D.quad(P(a, p - 0.36, h), P(b, p - 0.36, h), P(b, q + 0.08, h), P(a, q + 0.08, h), BENCH, M.BOARDS); D.quad(P(a, p - 0.36, h - 0.26), P(b, p - 0.36, h - 0.26), P(b, p - 0.36, h), P(a, p - 0.36, h), shade(BENCH, 0.92), M.BOARDS); D.quad(P(b, q + 0.08, h - 0.07), P(a, q + 0.08, h - 0.07), P(a, q + 0.08, h), P(b, q + 0.08, h), shade(BENCH, 0.8)); D.quad(P(b, p - 0.36, h - 0.06), P(a, p - 0.36, h - 0.06), P(a, q + 0.08, h - 0.06), P(b, q + 0.08, h - 0.06), shade(BENCH, 0.6));
      for (const e of [a, b]) K.thin.quad(P(e, p - 0.36, h - 0.26), P(e, q + 0.08, h - 0.07), P(e, q + 0.08, h), P(e, p - 0.36, h), shade(BENCH, 0.75)); // ends along the aisles
      for (let k = 0; k <= 4; k++) { const e = a + ((b - a) * k) / 4; K.thin.quad(P(e, p - 0.38, y), P(e, q + 0.2, y), P(e, q + 0.2, h - 0.05), P(e, p - 0.38, h - 0.05), shade(GREEN, 0.7)); }
      K.floors.quad(W(a, p - 0.36, h), W(b, p - 0.36, h), W(b, q + 0.08, h), W(a, q + 0.08, h), 0.07, C.PAVED);
    }
    for (const a of [-4.1, 4.1]) { const s = y + T.rise / 2, m = (p + q) / 2; if (i < T.rows - 1) { K.floors.quad(W(a - 0.56, m, s), W(a + 0.56, m, s), W(a + 0.56, q - 0.08, s), W(a - 0.56, q - 0.08, s), 0.15, C.PAVED); D.quad(P(a - 0.56, m, s), P(a + 0.56, m, s), P(a + 0.56, q, s), P(a - 0.56, q, s), stone, M.CONCRETE); D.quad(P(a - 0.56, m, y), P(a + 0.56, m, y), P(a + 0.56, m, s), P(a - 0.56, m, s), front, M.CONCRETE); D.quad(P(a - 0.56, m - 0.005, s + 0.005), P(a + 0.56, m - 0.005, s + 0.005), P(a + 0.56, m - 0.08, s + 0.005), P(a - 0.56, m - 0.08, s + 0.005), PAINT.white); } D.quad(P(a - 0.56, p - 0.005, y + 0.005), P(a + 0.56, p - 0.005, y + 0.005), P(a + 0.56, p - 0.08, y + 0.005), P(a - 0.56, p - 0.08, y + 0.005), PAINT.white); }
    // Sides.
    for (const s of [-1, 1]) { const e = s * H, o = s * (H + 0.16), a = [P(e, p, y), P(e, q, y), P(e, q, y + 1.08), P(e, p, y + 1.08)], b = [P(o, p, DECK_Y - 0.1), P(o, q, DECK_Y - 0.1), P(o, q, y + 1.08), P(o, p, y + 1.08)], t = [P(e, p, y + 1.08), P(e, q, y + 1.08), P(o, q, y + 1.08), P(o, p, y + 1.08)]; if (s > 0) { a.reverse(); t.reverse(); } else b.reverse(); D.quad(a[0], a[1], a[2], a[3], GREEN, M.BOARDS); D.quad(b[0], b[1], b[2], b[3], cream, M.CONCRETE); D.quad(t[0], t[1], t[2], t[3], GREEN); if (i) { const v = [P(e, p, y + 1.08 - T.rise), P(o, p, y + 1.08 - T.rise), P(o, p, y + 1.08), P(e, p, y + 1.08)]; if (s < 0) v.reverse(); D.quad(v[0], v[1], v[2], v[3], GREEN); } K.block([xz(P(e, p, 0)), xz(P(e, q, 0)), xz(P(o, q, 0)), xz(P(o, p, 0))], DECK_Y - 0.5, y + 1.08); }
  }
  for (const s of [-1, 1]) { const c = [P(s * H, T.p0, T.y0 - 0.02), P(s * (H + 0.16), T.p0, T.y0 - 0.02), P(s * (H + 0.16), T.p0, T.y0 + 1.08), P(s * H, T.p0, T.y0 + 1.08)]; if (s < 0) c.reverse(); D.quad(c[0], c[1], c[2], c[3], GREEN); }
  const yB = T.y0 + (T.rows - 1) * T.rise;
  for (const s of [-1, 1]) { const o = s * (H + 0.16), c = [P(o, T.p1, DECK_Y - 0.1), P(o, 0.2, DECK_Y - 0.1), P(o, 0.2, yB + 1.1), P(o, T.p1, yB + 1.1)]; if (s < 0) c.reverse(); D.quad(c[0], c[1], c[2], c[3], cream, M.CONCRETE); }
  // Front wall with a rail, open at the head of the stairs; shops face the walkway behind.
  D.quad(P(-H - 0.16, T.p0, DECK_Y - 0.1), P(H + 0.16, T.p0, DECK_Y - 0.1), P(H + 0.16, T.p0, T.y0), P(-H - 0.16, T.p0, T.y0), cream, M.CONCRETE);
  K.block([xz(P(-H, T.p0, 0)), xz(P(H, T.p0, 0)), xz(P(H, 0.2, 0)), xz(P(-H, 0.2, 0))], DECK_Y - 0.5, T.y0 - 0.3);
  K.handrail([P(-H + 0.05, T.p0 - 0.08, T.y0), P(-1.65, T.p0 - 0.08, T.y0)], 1.02, GREEN); K.handrail([P(1.65, T.p0 - 0.08, T.y0), P(H - 0.05, T.p0 - 0.08, T.y0)], 1.02, GREEN);
  for (const s of [-1, 1]) { const a = P(s * 6.2, T.p0 + 0.65, DECK_Y), b = P(s * 1.65, T.p0 + 0.65, T.y0); K.freeFlight(a, b, 1.25, stone, M.CONCRETE, GREEN, cream); K.handrail([P(s * 6.1, T.p0 + 1.24, DECK_Y), P(s * 1.65, T.p0 + 1.24, T.y0)], 1, GREEN); }
  D.quad(P(-1.65, T.p0 + 1.28, T.y0), P(1.65, T.p0 + 1.28, T.y0), P(1.65, T.p0, T.y0), P(-1.65, T.p0, T.y0), stone, M.CONCRETE); D.quad(P(-1.65, T.p0, T.y0 - 0.2), P(1.65, T.p0, T.y0 - 0.2), P(1.65, T.p0 + 1.28, T.y0 - 0.2), P(-1.65, T.p0 + 1.28, T.y0 - 0.2), cream); D.quad(P(-1.65, T.p0 + 1.28, T.y0 - 0.2), P(1.65, T.p0 + 1.28, T.y0 - 0.2), P(1.65, T.p0 + 1.28, T.y0), P(-1.65, T.p0 + 1.28, T.y0), GREEN);
  K.floors.quad(W(-1.65, T.p0 + 1.28, T.y0), W(1.65, T.p0 + 1.28, T.y0), W(1.65, T.p0 - 0.05, T.y0), W(-1.65, T.p0 - 0.05, T.y0), 0.2, C.PAVED); K.handrail([P(-1.65, T.p0 + 1.24, T.y0), P(1.65, T.p0 + 1.24, T.y0)], 1.02, GREEN);
  // Back wall: from the last row down to the walkway.
  D.quad(P(H + 0.16, 0.2, DECK_Y - 0.1), P(-H - 0.16, 0.2, DECK_Y - 0.1), P(-H - 0.16, 0.2, yB + 1.1), P(H + 0.16, 0.2, yB + 1.1), cream, M.CONCRETE); D.quad(P(-H - 0.16, 0.44, yB), P(H + 0.16, 0.44, yB), P(H + 0.16, 0.44, yB + 1.1), P(-H - 0.16, 0.44, yB + 1.1), GREEN, M.BOARDS); D.quad(P(-H - 0.16, 0.44, yB + 1.1), P(H + 0.16, 0.44, yB + 1.1), P(H + 0.16, 0.2, yB + 1.1), P(-H - 0.16, 0.2, yB + 1.1), GREEN);
  K.block([xz(P(-H - 0.16, 0.44, 0)), xz(P(H + 0.16, 0.44, 0)), xz(P(H + 0.16, 0.2, 0)), xz(P(-H - 0.16, 0.2, 0))], DECK_Y - 0.5, yB + 1.1);
  for (const [e, t] of [[-7.4, 'HOT DOGS'], [0, 'COLD DRINKS'], [7.4, 'PEANUTS']] as const) stall(K, signs, (u, y, d) => P(e - u, 0.2 - d, DECK_Y + y), t, [-0.0 + BOARD.nz * -1, 0, BOARD.nx]);
}

/** A counter with a lit board over it. `at` takes metres to the reader's right, up and toward the reader. */
function stall(K: Kit, signs: Signs, at: (u: number, y: number, d: number) => number[], name: string, right: number[]) {
  const D = K.draw, R = (u0: number, u1: number, y0: number, y1: number, d: number, c: number, m = 0) => D.quad(at(u0, y0, d), at(u1, y0, d), at(u1, y1, d), at(u0, y1, d), c, m);
  R(-2, 2, 1.05, 2.45, 0.02, 0x3a352c); for (const y of [1.3, 1.8]) for (let i = 0; i < 9; i++) R(-1.8 + i * 0.42, -1.55 + i * 0.42, y, y + 0.22 + ((i * 7) % 4) * 0.05, 0.03, [0xc8452f, 0xe0a93b, 0x3f7fae, 0xf0e6cf, 0x7fa65a][(i + Math.round(y * 2)) % 5]);
  D.quad(at(-2.1, 1.05, 0.5), at(2.1, 1.05, 0.5), at(2.1, 1.05, 0), at(-2.1, 1.05, 0), 0x9ea5a6, M.GLOSS); R(-2.1, 2.1, 0, 1.05, 0.44, GREEN, M.BOARDS); R(-2.1, 2.1, 0.99, 1.05, 0.5, 0x9ea5a6);
  for (const s of [-1, 1]) { const q = [at(s * 2.1, 0, 0), at(s * 2.1, 0, 0.44), at(s * 2.1, 1.05, 0.44), at(s * 2.1, 1.05, 0)]; if (s > 0) q.reverse(); D.quad(q[0], q[1], q[2], q[3], GREEN, M.BOARDS); }
  R(-2.1, 2.1, 2.5, 3.25, 0.06, 0x8f2620); signs.put(signs.text(name, 5.4, '#ffe9b0', '#8f2620', 80), at(0, 2.88, 0.09), right, UP, 3.6, 0.66, true);
  K.block([xz(at(-2.1, 0, 0)), xz(at(2.1, 0, 0)), xz(at(2.1, 0, 0.46)), xz(at(-2.1, 0, 0.46))], at(0, 0, 0)[1] - 0.5, at(0, 1.05, 0)[1]);
}

// ---------------------------------------------------------------- the walkway behind
/** Stations of the walkway from left field to right field: inner and outer edge. Beside the slope in dead centre it runs into the end walls of the
 *  bleachers: a gap of a few centimetres there is enough to fall through. */
const DECK: [P2, P2][] = [
  [[-496.2, -3215.4], [-496.2, -3221.4]], [[-482, -3215.4], [-482, -3221.6]], [[-466.7, -3215.4], [-466.7, -3221.9]], [[-466.7, -3216.7], [-466.7, -3221.9]], [[-442, -3215.35], [-442, -3222.4]], [[-418.5, -3213.95], [-418.5, -3222.9]],
  // Behind the slope it bends with the wall there, 5 cm inside it, or the slab sticks out of its front.
  [[-418.5, -3206.25], [-418.5, -3222.9]], [[-414.49, -3205.55], [-413.25, -3223]], [[-409.48, -3203.95], [-408, -3223.1]], [[-404.28, -3201.64], [-397, -3223.35]], [[-398.37, -3197.84], [-390.5, -3222.9]], [[-394.97, -3194.97], [-385.5, -3221.1]],
  [[-392.4, -3197.5], [-382.2, -3219.2]], [[-388.6, -3193.75], [-376.6, -3214.7]], [[-383.95, -3188], [-370.6, -3208.5]], [[-380.35, -3181.6], [-366.4, -3201.5]], [[-377.95, -3172.75], [-364.95, -3172.75]],
  [[-373.9, -3172.75], [-364.95, -3172.75]], [[-373.2, -3167.9], [-364.83, -3167.9]], [[-371.3, -3139.3], [-364.25, -3139.3]], [[-373, -3139.3], [-364.25, -3139.3]], [[-373, -3113.45], [-363.95, -3113.45]],
];
/** Stair of the bleacher gate: middle of the gate, and the unit directions inward and to the right of someone who comes in. */
export const LOBBY = { x: -377.2, z: -3215.9, ix: -0.659, iz: 0.752, rx: -0.752, rz: -0.659 };
export const lobbyAt = (q: number, r: number): P2 => [LOBBY.x + LOBBY.ix * q + LOBBY.rx * r, LOBBY.z + LOBBY.iz * q + LOBBY.rz * r];
const HOLE = { q0: 3.5, q1: 8.6, r0: -2.95, r1: -0.25 };

/** Pieces of the walkway in [x, z] corners, with the stairwell of the bleacher gate left out. */
function deckPieces(): P2[][] {
  const out: P2[][] = [], h = [lobbyAt(HOLE.q0, HOLE.r0), lobbyAt(HOLE.q1, HOLE.r0), lobbyAt(HOLE.q1, HOLE.r1), lobbyAt(HOLE.q0, HOLE.r1)];
  const side = (p: P2, a: P2, b: P2) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), sg = Math.sign(side(h[2], h[0], h[1]));
  const cut = (poly: P2[], a: P2, b: P2, keep: number) => { const r: P2[] = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], d = side(p, a, b) * keep, e = side(q, a, b) * keep; if (d >= 0) r.push(p); if (d * e < 0) r.push(lerp(p, q, d / (d - e))); }); return r; };
  for (let i = 0; i + 1 < DECK.length; i++) {
    const [a, b] = [DECK[i], DECK[i + 1]];
    if (Math.hypot(a[1][0] - b[1][0], a[1][1] - b[1][1]) < 0.3 && Math.hypot(a[0][0] - b[0][0], a[0][1] - b[0][1]) < 9) if (Math.abs(a[1][0] - b[1][0]) < 0.1) continue;
    let rest: P2[] = [a[0], b[0], b[1], a[1]];
    // Everything outside the first edge of the hole is kept, then outside the second, and so on.
    for (let e = 0; e < 4 && rest.length > 2; e++) { const o = cut(rest, h[e], h[(e + 1) % 4], -sg); if (o.length > 2) out.push(o); rest = cut(rest, h[e], h[(e + 1) % 4], sg); }
  }
  return out;
}

export function bleachers(signs: Signs): Kit {
  const K = new Kit(), D = K.draw, stone = shade(PAINT.floor, 1.02), Y = DECK_Y, th = 0.32;
  for (const b of BLOCKS) block(K, b);
  // The corner where the wall jogs, between the first two of them and the end wall that parts them.
  { const y = 9.298, c: P2[] = [[-467.45, -3208.2], [-467.05, -3207.95], [-466.88, -3208.3], [-466.96, -3208.95]], q = c.map((p) => K.w(p[0], y, p[1])); D.quad(q[0], q[1], q[2], q[3], shade(PAINT.concrete, 0.98), M.CONCRETE); K.floors.poly(c, y, 0.25, C.PAVED); K.block(c.map((p): [number, number] => [p[0] - K.x, p[1] - K.z]), 4.2, y - 0.3); }
  topBlock(K, signs);
  // The walkway.
  for (const p of deckPieces()) for (let i = 1; i + 1 < p.length; i++) { const [a, b, c] = [p[0], p[i], p[i + 1]], up = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) < 0 ? [a, b, c] : [a, c, b], L = (q: P2, y: number) => K.w(q[0], y, q[1]); D.quad(L(up[0], Y), L(up[1], Y), L(up[2], Y), L(up[2], Y), stone, M.CONCRETE); D.quad(L(up[2], Y - th), L(up[1], Y - th), L(up[0], Y - th), L(up[0], Y - th), shade(PAINT.cream, 0.6), M.CONCRETE); K.floors.tri3([up[0][0], Y, up[0][1]], [up[1][0], Y, up[1][1]], [up[2][0], Y, up[2][1]], th, C.PAVED); }
  // Street side: a green fascia, brackets below, a windscreen above.
  const edge = DECK.map((s) => s[1]).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 0.3);
  for (let i = 0; i + 1 < edge.length; i++) {
    const B = Bay.world(K, edge[i + 1], edge[i]), w = B.w, n = Math.max(1, Math.round(w / 3));
    // Two flanges with pale panels between stiffeners, and a rail with wire mesh on top.
    B.rect(0, w, Y - 0.95, Y + 0.12, -0.05, 0x9fb0a4).box(0, w, Y - 0.95, Y - 0.8, -0.15, 0.07, GREEN, 0, 'lr').box(0, w, Y - 0.03, Y + 0.12, -0.07, 0.07, GREEN, 0, 'lr').back(0, w, Y - 0.95, Y - th, -0.15, shade(GREEN, 0.7));
    { const m = Math.max(1, Math.round(w / 1.15)); for (let j = 0; j < m; j++) { const u = (w * j) / m; B.rect(u, u + 0.12, Y - 0.8, Y - 0.03, 0.03, GREEN).side(u + 0.12, Y - 0.8, Y - 0.03, -0.05, 0.03, GREEN, 0, true).side(u, Y - 0.8, Y - 0.03, -0.05, 0.03, GREEN); } }
    K.thin.quad(B.p(0, Y + 0.2, -0.065), B.p(w, Y + 0.2, -0.065), B.p(w, Y + 1.24, -0.065), B.p(0, Y + 1.24, -0.065), shade(GREEN, 0.95), M.CHAINLINK); B.strip(0, Y + 0.72, w, Y + 0.72, -0.065, 0.04, GREEN);
    for (let j = 0; j < n; j++) { const a = (w * j) / n, b = (w * (j + 0.5)) / n; K.bar(B.p(a, Y, -0.065), B.p(a, Y + 1.3, -0.065), 0.07, GREEN); B.strip(b, Y + 0.12, b, Y + 1.27, -0.065, 0.05, GREEN); K.bar(B.p(a, Y - 0.5, -0.1), B.p(a, Y - 0.62, -2.4), 0.2, PAINT.cream, 0, 2); }
    K.bar(B.p(0, Y + 1.27, -0.065), B.p(w, Y + 1.27, -0.065), 0.08, GREEN); K.bar(B.p(w, Y, -0.065), B.p(w, Y + 1.3, -0.065), 0.07, GREEN);
    B.solid(0, w, Y - 0.95, Y + 1.3, -0.15, 0);
    for (let j = 0; j < n; j++) { const u = (w * (j + 0.5)) / n; if (j % 2 === 0) { K.bar(B.p(u, Y, -0.1), B.p(u, Y + 3.1, -0.1), 0.07, GREEN); B.level(u - 0.2, u + 0.2, -0.62, -0.06, Y + 3.05, 0xfff2d8, M.LAMP, true).box(u - 0.2, u + 0.2, Y + 3.05, Y + 3.13, -0.62, -0.06, GREEN, 0, 'b'); } }
  }
  // Its edge beside the slope in dead centre, which shows over the last seats.
  { const [[x, z0], [, z1]] = [DECK[6][0], DECK[5][0]]; D.quad(K.w(x, Y - th, z1), K.w(x, Y - th, z0), K.w(x, Y, z0), K.w(x, Y, z1), shade(PAINT.cream, 0.8), M.CONCRETE); }
  { const [[xi, z], [xo]] = DECK[DECK.length - 1]; D.quad(K.w(xi, Y - th, z), K.w(xo, Y - th, z), K.w(xo, Y, z), K.w(xi, Y, z), shade(PAINT.cream, 0.8), M.CONCRETE); } // and at the head of the right field stair
  // Inner edge: where rows rise above the walkway a wall closes the space below them.
  const wall = (a: P2, b: P2, y0: number, y1: number, c = shade(PAINT.cream, 0.92), m: number = M.CONCRETE) => { const B = Bay.world(K, b, a); B.rect(0, B.w, y0, y1, 0, c, m); B.solid(0, B.w, y0 - 0.4, y1, -0.2, 0); };
  slotWall(BLOCKS[1], wall); slotWall(BLOCKS[3], wall);
  terrace(K);
  batterEye(K, wall);
  patio(K);
  // Rails at the open ends of the walkway.
  K.handrail([K.w(-496.1, Y, -3217.2), K.w(-496.1, Y, -3221.3)], 1.1, GREEN); K.handrail([K.w(-373, Y, -3113.55), K.w(-369.7, Y, -3113.55)], 1.1, GREEN); K.handrail([K.w(-366.9, Y, -3113.55), K.w(-364.1, Y, -3113.55)], 1.1, GREEN);
  // Benches and bins on the walkway.
  for (const [x, z, a] of [[-489, -3220.6, 0], [-474, -3220.9, 0], [-458, -3221.1, 0], [-428, -3221.8, 0], [-402, -3221.9, 0], [-366.2, -3160, 1], [-366.2, -3130, 1]] as const) { D.at(x - K.x, Y, z - K.z, a ? 0 : Math.PI / 2); D.box(0, 0.42, 0, 0.42, 0.07, 2.2, BENCH, M.BOARDS); for (const o of [-0.8, 0.8]) D.box(0, 0.19, o, 0.36, 0.38, 0.07, GREEN, 0, 'b'); D.at(0, 0, 0, 0); K.block(a ? [[x - K.x - 0.2, z - K.z - 1.1], [x - K.x + 0.2, z - K.z - 1.1], [x - K.x + 0.2, z - K.z + 1.1], [x - K.x - 0.2, z - K.z + 1.1]] : [[x - K.x - 1.1, z - K.z - 0.2], [x - K.x + 1.1, z - K.z - 0.2], [x - K.x + 1.1, z - K.z + 0.2], [x - K.x - 1.1, z - K.z + 0.2]], Y - 0.3, Y + 0.45); D.cyl(x - K.x + (a ? 0 : 2), z - K.z + (a ? 2 : 0), Y, Y + 0.95, 0.27, 0.3, 9, GREEN); K.post(x - K.x + (a ? 0 : 2), z - K.z + (a ? 2 : 0), 0.3, Y - 0.3, Y + 0.95); }
  return K;
}

/** Wall under the upper rows of a block, with openings for the passages. */
function slotWall(b: Block, wall: (a: P2, c: P2, y0: number, y1: number) => void) {
  const L = lengthOf(b.inner), out = lengthOf(b.outer), stops = [0, ...(b.slots ?? []).flatMap((s) => [(s.e - 1.15) / L, (s.e + 1.15) / L]), 1], y1 = b.y0 + (b.rows - 1) * b.rise - 0.25;
  const n = 0.95, square = (f: number): P2 => { const q = along(b.outer, Math.min(out - 1e-3, Math.max(1e-3, f * out))); return [q.x - q.dz * n, q.z + q.dx * n]; }; // a little inside the outer line
  const P = (f: number): P2 => { // beside a passage on its own line from front to back
    if (f <= 0 || f >= 1) return square(f);
    let i = 0, e = f * L; for (; i < b.inner.length - 2; i++) { const l = Math.hypot(b.inner[i + 1][0] - b.inner[i][0], b.inner[i + 1][1] - b.inner[i][1]); if (e <= l) break; e -= l; }
    const q = e / Math.hypot(b.inner[i + 1][0] - b.inner[i][0], b.inner[i + 1][1] - b.inner[i][1]), p = lerp(b.inner[i], b.inner[i + 1], q), o = lerp(b.outer[i], b.outer[i + 1], q); return lerp(o, p, n / Math.hypot(o[0] - p[0], o[1] - p[1]));
  };
  for (let i = 0; i < stops.length; i += 2) {
    const p = P(stops[i]), q = P(stops[i + 1]), l = Math.hypot(q[0] - p[0], q[1] - p[1]), g = (e: P2, on: boolean, o: number): P2 => (on ? [e[0] + ((q[0] - p[0]) / l) * o, e[1] + ((q[1] - p[1]) / l) * o] : e); // into the closed sides of the block
    wall(g(p, !i, -0.08), g(q, i + 2 === stops.length, 0.08), DECK_Y - 0.1, y1 - 0.35);
  }
}

/** Terrace level with the top row in right field, over the walkway. */
function terrace(K: Kit) {
  const D = K.draw, Y = TERRACE_Y, x0 = -370.35, x1 = -364.5, z0 = -3172.7, z1 = -3142.6, stone = shade(PAINT.floor, 1.02), xa = (z: number) => -372.9 + ((z + 3172.6) / 33.2) * 2.6;
  const q = [[xa(z0), z0], [xa(z1), z1], [x1, z1], [x1, z0]] as P2[], L = (p: P2, y: number) => K.w(p[0], y, p[1]);
  D.quad(L(q[0], Y), L(q[1], Y), L(q[2], Y), L(q[3], Y), stone, M.CONCRETE); D.quad(L(q[3], Y - 0.3), L(q[2], Y - 0.3), L(q[1], Y - 0.3), L(q[0], Y - 0.3), shade(PAINT.cream, 0.6), M.CONCRETE); K.floors.quad(...(q.map((p) => [p[0], Y, p[1]]) as [number[], number[], number[], number[]]), 0.3, C.PAVED);
  D.quad(L(q[0], Y - 0.3), L(q[1], Y - 0.3), L(q[1], Y), L(q[0], Y), shade(PAINT.concrete, 0.86), M.CONCRETE);
  for (const [a, b] of [[q[2], q[3]], [q[3], [xa(z0), z0]], [[xa(z1), z1], [-367.4, z1]]] as [P2, P2][]) { const B = Bay.world(K, a, b); B.rect(0, B.w, Y - 0.5, Y + 0.12, 0, GREEN).back(0, B.w, Y - 0.5, Y - 0.29, -0.06, GREEN).level(0, B.w, -0.06, 0, Y - 0.5, GREEN, 0, true).rect(0, B.w, Y + 0.12, Y + 1.15, -0.05, GREEN, M.BOARDS).level(0, B.w, -0.05, 0, Y + 0.12, GREEN).back(0, B.w, Y - 0.01, Y + 1.15, -0.06, shade(GREEN, 0.85), M.BOARDS); for (const [lo, hi, d] of [[Y - 0.5, Y + 0.12, 0], [Y + 0.12, Y + 1.15, -0.05]]) B.side(0, lo, hi, -0.06, d, GREEN).side(B.w, lo, hi, -0.06, d, GREEN, 0, true); K.bar(B.p(0, Y + 1.18, -0.05), B.p(B.w, Y + 1.18, -0.05), 0.08, GREEN, 0, 3); B.solid(0, B.w, Y - 0.5, Y + 1.24, -0.12, 0); }
  // Posts, the outer ones just inside the edge of the walkway, which is not quite parallel to that of the terrace.
  const edge = (z: number) => { let i = 0; const E = DECK.map((s) => s[1]).filter(([x, w]) => x > -366 && w < -3130); while (i < E.length - 2 && z > E[i + 1][1]) i++; return E[i][0] + ((E[i + 1][0] - E[i][0]) * (z - E[i][1])) / (E[i + 1][1] - E[i][1] || 1); };
  for (let z = z0 + 0.4; z < z1; z += 5.9) for (const x of [x0 - 0.6, Math.min(x1 - 0.2, edge(z) - 0.3)]) { D.box(x - K.x, (DECK_Y + Y) / 2, z - K.z, 0.24, Y - DECK_Y, 0.24, GREEN, 0, 'tb'); K.post(x - K.x, z - K.z, 0.17, DECK_Y - 0.3, Y); }
  // Stair up from the walkway.
  K.freeFlight(K.w(-366, DECK_Y, -3136.7), K.w(-366, Y, z1), 2.7, shade(PAINT.concrete, 0.95), M.CONCRETE, GREEN, shade(PAINT.cream, 0.6)); for (const x of [-367.4, -364.6]) K.handrail([K.w(x, DECK_Y, -3136.7), K.w(x, Y, z1)], 1.02, GREEN); // on the side of the street too, or one slips behind the windscreen
  // Rail where a passage cuts the top rows.
  for (const s of BLOCKS[3].slots!) { const c = -3172.6 + s.e; K.handrail([K.w(xa(c) + 0.1, Y, c - 1.15), K.w(xa(c) + 0.1, Y, c + 1.15)], 1.05, GREEN); }
  for (let z = -3169.6; z < -3143; z += 6.5) { D.quad(K.w(-368.6, Y - 0.32, z - 0.6), K.w(-368.2, Y - 0.32, z - 0.6), K.w(-368.2, Y - 0.32, z + 0.6), K.w(-368.6, Y - 0.32, z + 0.6), 0xfff2d8, M.LAMP); }
}

/** Dead centre: juniper on a slope below a dark green wall, so that a batter sees the ball against nothing. */
function batterEye(K: Kit, wall: (a: P2, b: P2, y0: number, y1: number, c?: number, m?: number) => void) {
  const D = K.draw, inn: P2[] = [[-418.6, -3200.47], [-414.7, -3199.75], [-410.35, -3198.3], [-406.2, -3196.1], [-401.1, -3192.45], [-398.97, -3190.88]], outr: P2[] = [[-418.5, -3206.2], [-414.5, -3205.5], [-409.5, -3203.9], [-404.3, -3201.6], [-398.4, -3197.8], [-394.97, -3194.97]];
  ledge(K, inn, 8.6);
  for (let i = 0; i + 1 < inn.length; i++) {
    const [a, b, c, d] = [inn[i], inn[i + 1], outr[i + 1], outr[i]];
    D.quad(K.w(a[0], 8.6, a[1]), K.w(b[0], 8.6, b[1]), K.w(c[0], 10.6, c[1]), K.w(d[0], 10.6, d[1]), 0x2f4a2f, M.FOLIAGE);
    K.floors.quad([a[0], 8.6, a[1]], [b[0], 8.6, b[1]], [c[0], 10.6, c[1]], [d[0], 10.6, d[1]], 0.4, C.WOODS);
    wall(c, d, 10.2, DECK_Y + 1.25, shade(GREEN, 0.75), M.BOARDS); for (const [at_, on] of [[c, i === inn.length - 2], [d, !i]] as [P2, boolean][]) if (on) { const l = Math.hypot(d[0] - c[0], d[1] - c[1]), e: P2 = [at_[0] - ((d[1] - c[1]) / l) * 0.12, at_[1] + ((d[0] - c[0]) / l) * 0.12]; D.quad(K.w(at_[0], 10.2, at_[1]), K.w(e[0], 10.2, e[1]), K.w(e[0], DECK_Y + 1.25, e[1]), K.w(at_[0], DECK_Y + 1.25, at_[1]), GREEN, 0, true); }
    if (i === inn.length - 2) wall([-392.4, -3197.5], c, 10.2, DECK_Y, shade(PAINT.concrete, 0.78));
    const B = Bay.world(K, c, d); B.rect(i === inn.length - 2 ? 0 : -0.025, B.w + (i ? 0.025 : 0), DECK_Y - 0.4, DECK_Y + 1.25, 0.12, shade(GREEN, 0.75), M.BOARDS).level(0, B.w, 0, 0.12, DECK_Y + 1.25, GREEN);
  }
  for (let i = 0; i < 46; i++) { const f = (rnd(i) * 4.99), j = Math.floor(f), g = rnd(i * 3 + 1) * 0.86 + 0.07, p = lerp(lerp(inn[j], inn[j + 1], f - j), lerp(outr[j], outr[j + 1], f - j), g), r = 0.55 + 0.5 * rnd(i * 7); D.ball(p[0] - K.x, 8.6 + g * 2 + 0.12, p[1] - K.z, r, 0.42 + 0.3 * rnd(i * 5), r, 6, [0x35573a, 0x2f4f35, 0x3e6340][i % 3], M.FOLIAGE, -0.3, 1); }
}

/** Steps under the right field board, from the end wall of the bleachers to the pole. In the corner by the bleachers the lowest one runs up to the outfield wall. */
function patio(K: Kit) {
  const D = K.draw, z0 = -3139.32, z1 = -3112.95, stone = shade(PAINT.concrete, 0.98), front = shade(PAINT.concrete, 0.78), ys = [10.95, 11.45, 11.95, 12.45], x = (i: number) => -375.75 + i * 0.69, corner: P2[] = [[-382, z0], [-381.84, -3138.3], [-379.08, -3137.05], [-376.88, -3135.84], [-375.84, -3133.75]];
  ys.forEach((y, i) => { D.quad(K.w(x(i), y, z0), K.w(x(i), y, z1), K.w(x(i + 1), y, z1), K.w(x(i + 1), y, z0), stone, M.CONCRETE); if (i) D.quad(K.w(x(i), y - 0.5, z0), K.w(x(i), y - 0.5, z1), K.w(x(i), y, z1), K.w(x(i), y, z0), front, M.CONCRETE); K.floors.quad([x(i), y, z0], [x(i), y, z1], [x(i + 1) + 0.6, y, z1], [x(i + 1) + 0.6, y, z0], 0.4, C.PAVED); }); // each runs on under the next one
  D.quad(K.w(x(4), 12.45, z0), K.w(x(4), 12.45, z1), K.w(x(4), DECK_Y, z1), K.w(x(4), DECK_Y, z0), front, M.CONCRETE);
  // The corner, and the front above the ivy.
  const Y = ys[0], C0: P2 = [x(0), z0], line: P2[] = [...corner, [x(0), -3133.4], [x(0), z1]];
  for (let i = 0; i + 1 < corner.length + 1; i++) { const [a, b] = [line[i], line[i + 1]]; D.quad(K.w(C0[0], Y, C0[1]), K.w(a[0], Y, a[1]), K.w(b[0], Y, b[1]), K.w(b[0], Y, b[1]), stone, M.CONCRETE); K.floors.tri3([C0[0], Y, C0[1]], [a[0], Y, a[1]], [b[0], Y, b[1]], 0.4, C.PAVED); }
  for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]]; const f = i < corner.length ? 9.1 : 9.38; D.quad(K.w(a[0], f, a[1]), K.w(b[0], f, b[1]), K.w(b[0], Y, b[1]), K.w(a[0], Y, a[1]), front, M.CONCRETE); }
  D.quad(K.w(x(0), 8.6, z0), K.w(corner[0][0], 8.6, z0), K.w(corner[0][0], Y, z0), K.w(x(0), Y, z0), front, M.CONCRETE);
  ledge(K, line, Y); K.block([[corner[0][0], z0], [x(4), z0], [x(4), z0 + 0.3], [corner[0][0], z0 + 0.3]].map(([p, q]): [number, number] => [p - K.x, q - K.z]), 4.2, Y - 0.3);
  // A rail along the front and at the end, high tables behind it.
  K.handrail([...line.map(([p, q]) => K.w(p + 0.06, Y, Math.max(z0 + 0.05, Math.min(z1 - 0.05, q - 0.04)))), K.w(-373.05, 12.45, z1 - 0.05)], 1.1, GREEN);
  for (let z = -3134.3; z < z1 - 1.5; z += 3.1) { D.cyl(-374.2 - K.x, z - K.z, 11.95, 12.95, 0.05, 0.05, 6, GREEN); D.cyl(-374.2 - K.x, z - K.z, 12.86, 13, 0.05, 0.36, 12, BENCH); K.post(-374.2 - K.x, z - K.z, 0.3, 11.5, 13); }
  { const q = [K.w(-375.75, 8.4, z1), K.w(-373, 8.4, z1), K.w(-373, 12.9, z1), K.w(-375.75, 10.95, z1)]; D.quad(q[0], q[1], q[2], q[3], PAINT.brick, M.BRICK, true); }
  { const x1 = x(4) + 0.005; D.quad(K.w(x1, 8.4, z1), K.w(x1, 8.4, -3113.52), K.w(x1, DECK_Y, -3113.52), K.w(x1, DECK_Y, z1), PAINT.brick, M.BRICK); }
}

// ---------------------------------------------------------------- boards
/** Outline of the scoreboard behind its face, from the end by the left field line round the back. */
export const SHELL: P2[] = [[-392.55, -3212.1], [-391.4, -3213.26], [-387.07, -3212.3], [-383.18, -3209.97], [-378.71, -3205.44], [-375.92, -3200.24], [-375.29, -3198.05], [-376.58, -3197.16]];
/** Frames of the scoreboard, its clock and mast, and of both video boards. The faces themselves are in faces.ts. The scoreboard is hollow. */
export function boards(signs: Signs): Kit {
  const K = new Kit(), D = K.draw, { y0, y1, half } = BOARD, green = 0x1f4d38, back = shade(green, 1.1), P = (e: number, p: number, y: number) => { const q = boardAt(e, p); return K.w(q[0], y, q[1]); };
  // Face: a thin wall. The painted sheet hangs 5 cm in front of it.
  for (const [a, b, lo, hi] of PANES) { D.quad(P(a, 0, lo), P(b, 0, lo), P(b, 0, hi), P(a, 0, hi), green, M.BOARDS); D.quad(P(b, -0.12, lo), P(a, -0.12, lo), P(a, -0.12, hi), P(b, -0.12, hi), shade(green, 0.7), M.BOARDS); } // around two small openings to look out of
  K.block([xz(P(-half, 0, 0)), xz(P(half, 0, 0)), xz(P(half, -0.12, 0)), xz(P(-half, -0.12, 0))], y0, y1);
  for (let i = 0; i + 1 < SHELL.length; i++) { const B = Bay.world(K, SHELL[i + 1], SHELL[i]); B.rect(0, B.w, y0, y1 + 0.12, 0, PALE).box(0, B.w, y0 - 0.02, y0 + 0.16, 0, 0.07, shade(PALE, 0.86)).box(0, B.w, y1 - 0.06, y1 + 0.14, 0, 0.07, shade(PALE, 0.86)); for (let u = 0.45; u < B.w; u += 0.9) B.box(u - 0.02, u + 0.02, y0, y1 + 0.1, 0, 0.03, shade(PALE, 0.93), 0, 'ktb'); B.back(0, B.w, y0, y1, -0.1, shade(green, 0.6), M.BOARDS); B.solid(0, B.w, y0, y1, -0.1, 0); }
  const top = SHELL.map((p) => K.w(p[0], y1 + 0.12, p[1])), low = SHELL.map((p) => K.w(p[0], y0, p[1]));
  for (let i = 1; i + 1 < SHELL.length; i++) { D.quad(top[0], top[i + 1], top[i], top[i], shade(green, 1.2)); D.quad(low[0], low[i], low[i + 1], low[i + 1], shade(green, 0.8), M.BOARDS); D.quad(K.w(SHELL[0][0], y0 + 0.1, SHELL[0][1]), K.w(SHELL[i + 1][0], y0 + 0.1, SHELL[i + 1][1]), K.w(SHELL[i][0], y0 + 0.1, SHELL[i][1]), K.w(SHELL[i][0], y0 + 0.1, SHELL[i][1]), PAINT.wood, M.BOARDS); D.quad(K.w(SHELL[0][0], y1, SHELL[0][1]), K.w(SHELL[i][0], y1, SHELL[i][1]), K.w(SHELL[i + 1][0], y1, SHELL[i + 1][1]), K.w(SHELL[i + 1][0], y1, SHELL[i + 1][1]), shade(green, 0.6), M.BOARDS); K.floors.tri3([SHELL[0][0], y1 + 0.12, SHELL[0][1]], [SHELL[i][0], y1 + 0.12, SHELL[i][1]], [SHELL[i + 1][0], y1 + 0.12, SHELL[i + 1][1]], 0.12, C.DECK).tri3([SHELL[0][0], y0 + 0.1, SHELL[0][1]], [SHELL[i][0], y0 + 0.1, SHELL[i][1]], [SHELL[i + 1][0], y0 + 0.1, SHELL[i + 1][1]], 0.1, C.DECK); }
  for (const y of [y0, y1]) { K.bar(P(-half - 0.1, 0.06, y), P(half + 0.1, 0.06, y), 0.22, shade(green, 1.25), 0, 3); } for (const e of [-half, half]) K.bar(P(e, 0.06, y0), P(e, 0.06, y1), 0.22, shade(green, 1.25));
  // Legs, braces and a walkway in front for whoever changes the plates.
  for (const e of [-9.8, -5, 0, 5, 9.8]) for (const p of [-0.6, -4]) { if (p < -1 && Math.abs(e) > 6) continue; const a = P(e, p, 0); D.box(a[0], (DECK_Y + y0) / 2, a[2], 0.34, y0 - DECK_Y, 0.34, p < -1 ? 0xd6d2c4 : GREEN, 0, 'tb'); K.post(a[0], a[2], 0.24, DECK_Y - 0.5, y0); }
  for (const e of [-9.8, -5, 0, 5]) { K.bar(P(e, -0.6, 20.8), P(e + 4.9, -0.6, y0), 0.12, GREEN).bar(P(e + 4.9, -0.6, 20.8), P(e, -0.6, y0), 0.12, GREEN); }
  apron(K, SHELL); skirtRing(K, SHELL, signs); for (const [a, b] of [[-5, 0], [0, 5]]) { K.bar(P(a, -4, 19.4), P(b, -4, 19.4), 0.3, 0xd6d2c4); K.bar(P(a, -4, 17.6), P((a + b) / 2, -4, 19.4), 0.16, 0xd6d2c4).bar(P(b, -4, 17.6), P((a + b) / 2, -4, 19.4), 0.16, 0xd6d2c4); }
  // Clock: a drum on the top edge. Its face and hands are in faces.ts.
  { const c = BOARD.clock, n = 28, R = c.r + 0.2; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, q = (t: number, p: number) => P(Math.cos(t) * R, p, c.y + Math.sin(t) * R); D.quad(q(a, 0.1), q(a, -0.55), q(b, -0.55), q(b, 0.1), green); D.quad(P(0, 0.1, c.y), q(a, 0.1), q(b, 0.1), q(b, 0.1), green); D.quad(P(0, -0.55, c.y), q(b, -0.55), q(a, -0.55), q(a, -0.55), back); } D.box(P(0, -0.2, 0)[0], y1 + 0.2, P(0, -0.2, 0)[2], 1.2, 0.5, 1.2, green, 0, 'b'); const g = P(0, -0.2, 0); K.post(g[0], g[2], 1.3, y1, c.y + R); }
  { const x = MAST.x - K.x, z = MAST.z - K.z; D.cyl(x, z, MAST.y0, MAST.y1, 0.11, 0.06, 8, 0xe9e8e2); D.ball(x, MAST.y1 + 0.1, z, 0.14, 0.14, 0.14, 8, PAINT.brass); K.bar([x - 0.73 * MAST.half, MAST.yard, z - 0.683 * MAST.half], [x + 0.73 * MAST.half, MAST.yard, z + 0.683 * MAST.half], 0.09, 0xe9e8e2); for (const s of [-1, 1]) K.strip([x, MAST.y1 - 1.6, z], [x + 0.73 * MAST.half * s, MAST.yard, z + 0.683 * MAST.half * s], 0.02, [BOARD.nx, 0, BOARD.nz], 0xb9b7ae); K.post(x, z, 0.14, MAST.y0 - 0.5, MAST.y1); }
  // Video boards.
  SCREENS.forEach((s, i) => {
    const r: P2 = [s.nz, -s.nx], Q = (e: number, p: number, y: number) => K.w(s.x + r[0] * e + s.nx * p, y, s.z + r[1] * e + s.nz * p), w = s.half + 0.35, a = s.y0 - 0.35, b = s.y1 + 0.35, dp = i ? 3.9 : 4.2, box = (e0: number, e1: number, p0: number, p1: number, lo: number, hi: number, c: number, m = 0) => { const v = (e: number, p: number, y: number) => Q(e, p, y); D.quad(v(e0, p1, lo), v(e1, p1, lo), v(e1, p1, hi), v(e0, p1, hi), c, m); D.quad(v(e1, p0, lo), v(e0, p0, lo), v(e0, p0, hi), v(e1, p0, hi), c, m); D.quad(v(e0, p0, lo), v(e0, p1, lo), v(e0, p1, hi), v(e0, p0, hi), c, m); D.quad(v(e1, p1, lo), v(e1, p0, lo), v(e1, p0, hi), v(e1, p1, hi), c, m); D.quad(v(e0, p1, hi), v(e1, p1, hi), v(e1, p0, hi), v(e0, p0, hi), c, m); D.quad(v(e0, p0, lo), v(e1, p0, lo), v(e1, p1, lo), v(e0, p1, lo), c, m); };
    box(-w, w, -dp, 0, a, b, green, 0);
    // Pale sheet metal in a green frame on the back and on both ends.
    { const pale = 0xb9bdb0, m = i ? 6 : 8, h = (b - a) / 4, F = (e0: number, e1: number, y0: number, y1: number, d: number, c: number) => D.quad(Q(e1, -dp - d, y0), Q(e0, -dp - d, y0), Q(e0, -dp - d, y1), Q(e1, -dp - d, y1), c), E = (s: number, p0: number, p1: number, y0: number, y1: number, d: number, c: number) => { const v = [Q(s * (w + d), p0, y0), Q(s * (w + d), p1, y0), Q(s * (w + d), p1, y1), Q(s * (w + d), p0, y1)]; if (s > 0) v.reverse(); D.quad(v[0], v[1], v[2], v[3], c); };
      F(-w, w, a, b, 0.03, pale); for (let j = 0; j <= m; j++) { const e = -w + 0.12 + ((2 * w - 0.24) * j) / m; box(e - 0.12, e + 0.12, -dp - 0.16, -dp - 0.02, a, b, GREEN); } for (let j = 0; j <= 4; j++) F(-w, w, a + h * j - (j ? 0.14 : 0), a + h * j + (j < 4 ? 0.14 : 0), 0.08, GREEN);
      for (const s of [1, -1]) { E(s, -dp, 0, a, b, 0.03, pale); for (let j = 0; j <= 4; j++) E(s, -dp, 0, a + h * j - (j ? 0.14 : 0), a + h * j + (j < 4 ? 0.14 : 0), 0.06, GREEN); for (const p of [-dp, -dp / 2, 0]) E(s, Math.max(-dp, p - 0.12), Math.min(0, p + 0.12), a, b, 0.07, GREEN); } }
    box(-w - 0.12, w + 0.12, -dp - 0.05, 0.14, b, b + 0.3, shade(green, 1.25)); box(-w - 0.12, w + 0.12, -0.3, 0.14, a - 0.25, a, shade(green, 1.25));
    K.block([xz(Q(-w, 0.1, 0)), xz(Q(w, 0.1, 0)), xz(Q(w, -dp, 0)), xz(Q(-w, -dp, 0))], a - 0.25, b + 0.3);
    for (const y of [b + 0.3, a + 0.05]) K.floors.quad(...([[-w, 0.14], [w, 0.14], [w, -dp], [-w, -dp]].map(([e, p]) => { const q = Q(e, p, y); return [q[0] + K.x, q[1], q[2] + K.z]; }) as [number[], number[], number[], number[]]), 0.3, C.DECK); // its top, and its underside for whoever jumps in the last row
    for (let e = -w + 0.6; e < w; e += (2 * w - 1.2) / 4) for (const p of [-0.5, -dp + 0.4]) { const q = Q(e, p, 0), foot = !i && p > -1 && e < -5 ? 15.45 : DECK_Y; /* two of them stand in the last row of the bleachers, the others on the walkway */ D.box(q[0], (foot - 0.2 + a) / 2, q[2], 0.32, a - foot + 0.2, 0.32, GREEN, 0, 'tb'); K.post(q[0], q[2], 0.22, foot - 0.4, a); }
    // Floodlights on top, aimed at the field.
    for (let e = -w + 1.2; e < w; e += i ? 1.9 : 2.3) { const v = (de: number, p: number, y: number) => Q(e + de, p, b + 0.3 + y); K.bar(v(0, -0.8, 0), v(0, -0.8, 1.72), 0.08, GREEN); for (const y of [0.9, 1.9]) { D.quad(v(-0.34, -0.42, y - 0.3), v(0.34, -0.42, y - 0.3), v(0.34, -0.62, y + 0.3), v(-0.34, -0.62, y + 0.3), 0xf6f7ee, M.SIGN); D.quad(v(0.34, -0.95, y - 0.2), v(-0.34, -0.95, y - 0.2), v(-0.34, -0.9, y + 0.3), v(0.34, -0.9, y + 0.3), shade(GREEN, 0.8)); D.quad(v(-0.34, -0.62, y + 0.3), v(0.34, -0.62, y + 0.3), v(0.34, -0.9, y + 0.3), v(-0.34, -0.9, y + 0.3), shade(GREEN, 0.8)); D.quad(v(-0.34, -0.95, y - 0.2), v(0.34, -0.95, y - 0.2), v(0.34, -0.42, y - 0.3), v(-0.34, -0.42, y - 0.3), shade(GREEN, 0.7)); for (const e of [-0.34, 0.34]) { const c = [v(e, -0.95, y - 0.2), v(e, -0.42, y - 0.3), v(e, -0.62, y + 0.3), v(e, -0.9, y + 0.3)]; if (e > 0) c.reverse(); D.quad(c[0], c[1], c[2], c[3], shade(GREEN, 0.75)); } } }
  });
  return K;
}

/** Heights of the yards, for others in this folder. */
export { yardY, SHEFFIELD_X };
