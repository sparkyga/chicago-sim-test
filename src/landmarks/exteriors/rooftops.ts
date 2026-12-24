import { M } from '../../game/art';
import { C } from '../../world/classes';
import type { Shape } from '../../world/build/shape';
import { each, globe, mine, win, type Win } from './facade';
import { box, write, type Draw, type Kit, type Place } from './kit';
import { flat, pitched, walls, type XZ } from './roofs';

/** The houses across Waveland and Sheffield Avenues with grandstands on their roofs, the firehouse next to them and the caretaker's house at the corner of
 *  the park. Outlines and years from the map, fronts house by house after photos. The heights the laser found are those of the stands, so the eaves are set by hand. */
const B = M.BRICK, CUT = M.CONCRETE, G = M.GLASS, LIME = 0xd2c7ae, IRON = 0x23262a, SILVER = 0xb4babc, GREEN = 0x23493a, DARK = 0x2a2624, COMMON = 0x9b8676;
const rnd = (n: number) => { const v = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };

interface House { ring: XZ[]; y: number; h: number; wall: number; side?: number; code?: number; parapet?: number; roof?: number; /** Which way the street is. */ to: XZ; coping?: number }
/** A house from its outline: plain brick with a few windows at the sides and the back, `front` for every wall that looks at the street. The roof is a floor, the parapet a fence. */
function house(k: Kit, o: House, front: (S: Shape, l: number, i: number, p: Place) => void) {
  const { ring, h, wall, side = COMMON, code = B, parapet = 0.9, roof = 0x9d978b, coping = LIME, to } = o, n = ring.length;
  const p = k.at(ring.reduce((s, q) => s + q[0], 0) / n, ring.reduce((s, q) => s + q[1], 0) / n, 0, o.y), r = mine(p, ring), T = h - parapet;
  each(p, r, (S, l, i) => {
    const a = ring[i], b = ring[(i + 1) % n], street = (-(b[1] - a[1]) * to[0] + (b[0] - a[0]) * to[1]) / l > 0.6, q = (x: number, lo: number, hi: number, c: number, m: number, s = 1) => S.quad([x, lo, (l / 2) * s], [x, lo, (-l / 2) * s], [x, hi, (-l / 2) * s], [x, hi, (l / 2) * s], c, m);
    if (street) front(S, l, i, p); else { q(0, -1, h, side, B); const m = Math.floor(l / 5.5); for (let j = 0; j < 3; j++) for (let e = 0; e < m; e++) if (3.6 + j * 3.4 < h && rnd(i * 31 + j * 7 + e) > 0.25) plain(S, 1.3 + j * 3.4, -l / 2 + (l * (e + 0.5)) / m, 0.95, 1.6, rnd(i + j + e * 3) > 0.55); }
    q(-0.24, T, h, street ? wall : side, code, -1); S.box(-0.12, h + 0.04, 0, 0.36, 0.1, l, coping, CUT);
    p.fence(...edge(r, i), T - 0.2, h + 0.05);
  });
  flat(p.draw, r, T, roof, CUT); p.block(r, -1, T);
  return { p, r, T };
}
/** A window for walls nobody comes close to: flat, ten triangles. */
function plain(S: Shape, y: number, z: number, w: number, h: number, lit: boolean) { const q = (x: number, a: number, b: number, lo: number, hi: number, c: number, m = 0) => S.quad([x, lo, z + b], [x, lo, z + a], [x, hi, z + a], [x, hi, z + b], c, m), r = w / 2; q(0.02, -r - 0.07, r + 0.07, y - 0.05, y + h + 0.05, DARK); q(0.035, -r, r, y, y + h, 0x2c353b, lit ? M.WINDOW : G); q(0.05, -r, r, y + h * 0.5, y + h * 0.5 + 0.06, DARK); q(0.03, -r - 0.15, r + 0.15, y - 0.25, y - 0.05, LIME, CUT); q(0.03, -r - 0.15, r + 0.15, y + h + 0.05, y + h + 0.28, LIME, CUT); }
const edge = (r: XZ[], i: number): [number, number, number, number] => { const a = r[i], b = r[(i + 1) % r.length]; return [a[0], a[1], b[0], b[1]]; };

/** An opening in a front: from z0 to z1 and from y0 to y1, `d` deep. `back` draws what is at its end, in the plane x = -d. */
interface Hole { z: [number, number]; y: [number, number]; d: number; floor?: number; inner?: number; back?: (x: number) => void }
/** Front wall with openings one can look into. */
function pierced(S: Shape, l: number, y0: number, y1: number, color: number, code: number, holes: Hole[], x = 0) {
  const ys = [...new Set([y0, y1, ...holes.flatMap((h) => h.y)])].filter((v) => v >= y0 && v <= y1).sort((a, b) => a - b), face = (a: number, b: number, lo: number, hi: number) => { if (b - a > 0.005) S.quad([x, lo, b], [x, lo, a], [x, hi, a], [x, hi, b], color, code); };
  for (let i = 0; i + 1 < ys.length; i++) { const m = (ys[i] + ys[i + 1]) / 2; let at = -l / 2; for (const h of holes.filter((e) => e.y[0] < m && e.y[1] > m).sort((a, b) => a.z[0] - b.z[0])) { face(at, h.z[0], ys[i], ys[i + 1]); at = h.z[1]; } face(at, l / 2, ys[i], ys[i + 1]); }
  for (const { z: [a, b], y: [lo, hi], d, floor = 0x8d867a, inner = color, back } of holes) {
    const e = x - d; S.quad([e, lo, b], [x, lo, b], [x, lo, a], [e, lo, a], floor, CUT); S.quad([e, hi, a], [x, hi, a], [x, hi, b], [e, hi, b], 0xbdb5a4);
    S.quad([x, lo, a], [e, lo, a], [e, hi, a], [x, hi, a], inner, code); S.quad([e, lo, b], [x, lo, b], [x, hi, b], [e, hi, b], inner, code); S.quad([e, lo, b], [e, lo, a], [e, hi, a], [e, hi, b], inner, code);
    back?.(e);
  }
}
/** Iron rail along z, standing on y: two rails and flat bars. */
function iron(S: Shape, x: number, a: number, b: number, y: number, h = 1, color = IRON, step = 0.19) {
  const l = b - a, m = (a + b) / 2, n = Math.max(1, Math.round(l / step)); for (const e of [h, 0.12]) S.box(x, y + e, m, 0.05, e === h ? 0.06 : 0.04, l, color);
  for (let i = 0; i <= n; i++) { const z = a + (l * i) / n; S.quad([x, y + 0.1, z + 0.014], [x, y + 0.1, z - 0.014], [x, y + h, z - 0.014], [x, y + h, z + 0.014], color, 0); }
}
/** Glass doors in a row, for the back of a loggia. */
const doors = (S: Shape, z: number, w: number, y: number, h: number, n: number, frame = DARK, lit = true) => (x: number) => win(S, x, y + 0.04, z, w, h, { cols: n, rows: 3, frame, sill: false, lit });
const sash = (S: Shape, y: number, z: number, w: number, h: number, seed: number, o: Win = {}) => win(S, 0, y, z, w, h, { cols: 1, rows: 2, trim: LIME, frame: DARK, head: 0.24, lit: rnd(seed) > 0.45, ...o });
/** Raised letters or a board in the frame of a front. */
const words = (p: Place, t: string, x: number, y: number, z: number, w: number, h: number, fg: string, bg: string, o: { font?: string; weight?: number; lit?: boolean; size?: number } = {}) => p.board(w, h, (c, W, H) => { box(c, 0, 0, W, H, bg); write(c, t, W / 2, H / 2, W * 0.94, H * (o.size ?? 0.7), fg, { lit: true, ...o }); }, x, y, z, { on: true, px: Math.min(120, 760 / w) });
/** Half a rosette in red, white and blue, as they hang on opening day. */
const FAN: Draw = (c, W, H) => { c.clearRect(0, 0, W, H); const R = Math.min(W / 2, H) - 1; for (const [r, col] of [[1, '#b3262e'], [0.7, '#f3efe4'], [0.42, '#274a86']] as const) { c.fillStyle = col; c.beginPath(); c.arc(W / 2, 0, R * r, 0, Math.PI); c.fill(); } c.strokeStyle = 'rgba(30,20,20,.22)'; c.lineWidth = 1; for (let i = 1; i < 9; i++) { const a = (Math.PI * i) / 9; c.beginPath(); c.moveTo(W / 2, 0); c.lineTo(W / 2 + Math.cos(a) * R, Math.sin(a) * R); c.stroke(); } };
function fans(p: Place, x: number, y: number, a: number, b: number, n: number) { const w = (b - a) / n; for (let i = 0; i < n; i++) p.board(w * 0.94, w * 0.47, FAN, x, y - w * 0.235, a + w * (i + 0.5), { on: true, key: 'fan', cut: true, px: 64 }); }

interface Stand { /** Corners on the map, the front edge first. */ q: XZ[]; /** Height of the roof under it. */ y: number; lift?: number; rise?: number; tread?: number; seat: number; steel?: number; backs?: boolean; /** Middle of each stair, 0 to 1 along the front. */ stairs?: number[]; front?: boolean }
/** Rows of seats on a steel frame: open underneath, stairs with yellow edges, rails at the sides and the back. */
function stand(p: Place, o: Stand) {
  const { y, lift = 0.2, rise = 0.4, tread = 0.8, seat, steel = SILVER, backs = false, stairs = [0.5], front = false } = o, S = p.frame().draw, [a, b, c, d] = mine(p, o.q), W = Math.hypot(b[0] - a[0], b[1] - a[1]), D = Math.hypot(d[0] - a[0], d[1] - a[1]), n = Math.max(3, Math.round(D / tread)), dim = (v: number, f: number) => [16, 8, 0].reduce((s, e) => s | (Math.min(255, Math.round(((v >> e) & 255) * f)) << e), 0), mix = (u: XZ, v: XZ, f: number): XZ => [u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f];
  const P = (f: number, g: number, h: number): [number, number, number] => { const [x, z] = mix(mix(a, b, f), mix(d, c, f), g); return [x, y + h, z]; }, at = (g: number) => lift + Math.max(0, Math.min(n - 1, Math.floor(g * n - 1e-6))) * rise, s = 0.55 / W, cuts = [0, ...[...stairs].sort((u, v) => u - v).flatMap((f) => [Math.max(0, f - s), Math.min(1, f + s)]), 1];
  for (let r = 0; r < n; r++) {
    const g0 = r / n, g1 = (r + 1) / n, h = lift + r * rise, m = g0 + 0.5 / n, e = g1 - 0.06 / n;
    S.quad(P(0, g0, h), P(1, g0, h), P(1, g1, h), P(0, g1, h), 0x9ea4a5, M.CORRUGATED); S.quad(P(0, g0, h - (r ? rise : 0.16)), P(1, g0, h - (r ? rise : 0.16)), P(1, g0, h), P(0, g0, h), dim(steel, 0.68), 0);
    for (let i = 0; i + 1 < cuts.length; i += 2) { const f0 = cuts[i] + 0.1 / W, f1 = cuts[i + 1] - 0.1 / W; if (f1 - f0 < 0.03) continue;
      S.quad(P(f0, m, h + 0.44), P(f1, m, h + 0.44), P(f1, e, h + 0.44), P(f0, e, h + 0.44), seat, 0); S.quad(P(f0, m, h + 0.24), P(f1, m, h + 0.24), P(f1, m, h + 0.44), P(f0, m, h + 0.44), dim(seat, 0.86), 0);
      if (backs) S.quad(P(f0, e, h + 0.44), P(f1, e, h + 0.44), P(f1, g1, h + 0.86), P(f0, g1, h + 0.86), dim(seat, 0.9), 0); }
    for (const f of stairs) { S.quad(P(f - s, g0, h + 0.01), P(f + s, g0, h + 0.01), P(f + s, g0 + 0.14 / n, h + 0.01), P(f - s, g0 + 0.14 / n, h + 0.01), 0xd8b13a, 0); S.quad(P(f - s, g0 + 0.5 / n, h + rise / 2), P(f + s, g0 + 0.5 / n, h + rise / 2), P(f + s, g1, h + rise / 2), P(f - s, g1, h + rise / 2), 0x9ea4a5, 0); }
    const w = (f: number, g: number, e2: number) => p.world(...P(f, g, e2)); p.floors.quad(w(0, g0, h), w(1, g0, h), w(1, g1, h), w(0, g1, h), 0.15, C.DECK);
  }
  // The frame: posts down to the roof, a cross in every bay at the sides and the back.
  const top = lift + (n - 1) * rise, F = Math.max(2, Math.round(W / 3.2)), Q = Math.max(1, Math.round(D / 3)), beam = (u: number[], v: number[], t = 0.09) => S.beam(u, v, t, steel);
  for (let i = 0; i <= F; i++) for (let j = i % F ? Q : 0; j <= Q; j++) { const f = i / F, g = j / Q, h = at(g); if (h > 0.3) beam(P(f, g, 0), P(f, g, h)); }
  for (const f of [0, 1]) for (let j = 0; j < Q; j++) { const g = j / Q, e = (j + 1) / Q, h = at(e); if (h > 1) { beam(P(f, g, 0.05), P(f, e, h), 0.06); if (h > 2) beam(P(f, e, 0.05), P(f, g, at(g)), 0.06); } }
  for (let i = 0; i < F; i++) { beam(P(i / F, 1, 0.05), P((i + 1) / F, 1, top), 0.06); beam(P((i + 1) / F, 1, 0.05), P(i / F, 1, top), 0.06); } beam(P(0, 1, top), P(1, 1, top)); beam(P(0, 0, lift), P(1, 0, lift));
  // Rails.
  const line = (u: number[], v: number[], m: number) => { for (let i = 0; i <= m; i++) { const t = i / m, x = u.map((w, e) => w + (v[e] - w) * t); S.beam(x, [x[0], x[1] + 1.1, x[2]], 0.05, steel); } for (const e of [1.1, 0.75, 0.4]) S.beam([u[0], u[1] + e, u[2]], [v[0], v[1] + e, v[2]], e > 1 ? 0.06 : 0.035, steel); p.fence(u[0], u[2], v[0], v[2], Math.min(u[1], v[1]) - 0.1, Math.max(u[1], v[1]) + 1.1); };
  for (const f of [0, 1]) line(P(f, 0, lift), P(f, 1, top), Math.max(2, Math.round(D / 1.6))); line(P(0, 1, top), P(1, 1, top), Math.max(2, Math.round(W / 1.8))); if (front) line(P(0, 0, lift), P(1, 0, lift), Math.max(2, Math.round(W / 1.8)));
  return { top: y + top, P };
}
/** Go to the front edge of a stand or any edge of an outline: +x points away from it. */
function edgeOf(p: Place, q: XZ[], i = 0) { const r = mine(p, q), a = r[i], b = r[(i + 1) % r.length]; p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); return Math.hypot(b[0] - a[0], b[1] - a[1]); }

// ---------------------------------------------------------- Waveland ----
const SOUTH: XZ = [0, 1], WEST: XZ = [-1, 0];

/** Stone steps up to a door, from the street wall outwards. */
function stoop(p: Place, S: Shape, z: number, w: number, y: number, color = LIME, x = 0) { const n = Math.round(y / 0.18); for (let i = 0; i < n; i++) { const h = y - (i * y) / n; S.box(x + 0.3 + i * 0.28 + (i ? 0.16 : 0), h / 2 - 0.2, z, i ? 0.28 : 0.6, h + 0.4, w, color, CUT, 'kb'); } p.bump(x, x + 0.6, z - w / 2, z + w / 2, -0.5, y); }

export function waveland(k: Kit) {
  firehouse(k); caretaker(k);
  // 1050: red brick, a porch of rough stone with a balcony on every floor, green doors, pale green seats on the roof.
  { const h = 12.3, H = house(k, { ring: [[-534.84, -3268.64], [-534.39, -3239.06], [-533.1, -3239.07], [-533.09, -3238.5], [-527.67, -3238.55], [-528.48, -3268.8]], y: 8.05, h, wall: 0x9b4a36, side: 0x94503c, to: SOUTH }, (S, l, i, p) => {
      S.quad([0, -1, l / 2], [0, -1, -l / 2], [0, h, -l / 2], [0, h, l / 2], 0x9b4a36, B);
      if (l < 2) { for (const [y, e] of [[4.2, 1], [7.7, 1]]) sash(S, y, 0, 0.8, 2, i + y * e); win(S, 0, 0.35, 0, 0.9, 2.2, { cols: 1, rows: 1, frame: 0x3a2620, sill: false, trim: LIME, head: 0.2 }); return; }
      S.box(0.12, 10.7, 0, 0.34, 0.3, l + 0.1, LIME, CUT, 'k'); for (let j = 0; j < 9; j++) S.box(0.1, 10.42, -l / 2 + (l * (j + 0.5)) / 9, 0.2, 0.26, 0.2, LIME, CUT, 'k'); for (const s of [1, -1]) S.box(0.06, h - 0.55, s * (l / 2 - 0.3), 0.32, 1.3, 0.6, 0x9b4a36, B, 'b');
      const blue = 0x3f6064; for (const y of [0.35, 3.95, 7.35]) win(S, 0, y, 0, 2.6, 2.5, { cols: 4, rows: 3, frame: blue, trim: LIME, sill: false, head: y > 7 ? 0.36 : 0, lit: true }); S.box(0.12, 10.2, 0, 0.3, 0.42, 0.5, LIME, CUT, 'k');
      // The porch.
      const d = 1.65; for (const s of [1, -1]) { for (let j = 0; j < 21; j++) S.box(d - 0.24 + (j % 2) * 0.03, 0.2 + j * 0.4, s * (l / 2 - 0.26), 0.46 + (j % 2) * 0.06, 0.38, 0.5 + (j % 2) * 0.06, 0xb7a390, M.ROCK); p.bump(d - 0.5, d, s * (l / 2 - 0.26) - 0.25, s * (l / 2 - 0.26) + 0.25, -0.5, 8.4); }
      for (const y of [3.7, 7.1]) { S.box(d / 2, y - 0.12, 0, d + 0.1, 0.34, l, 0xb7a390, CUT, 'k'); iron(S, d - 0.1, -l / 2 + 0.5, l / 2 - 0.5, y + 0.05, 1.05); for (const s of [1, -1]) S.beam([0, y + 1.1, s * (l / 2 - 0.05)], [d - 0.3, y + 1.1, s * (l / 2 - 0.05)], 0.05, IRON); }
      S.box(d / 2, 0.1, 0, d + 0.1, 0.5, l, 0xa89a86, CUT, 'k'); stoop(p, S, l / 2 - 1.2, 1.3, 0.35, 0xa89a86, d); iron(S, d - 0.1, -l / 2 + 0.5, l / 2 - 1.9, 0.35, 0.95);
      const T = p.thin; for (let j = 0; j < 12; j++) { const a = -1.7 + j * 0.283; T.quad([0.05, 10.05, a + 0.283], [1.15, 9.3, a + 0.283], [1.15, 9.3, a], [0.05, 10.05, a], j % 2 ? 0xc9ccd0 : 0x53596a, M.FABRIC); }
    });
    stand(H.p, { q: [[-533.2, -3241.6], [-528.1, -3241.7], [-528.4, -3251.6], [-533.5, -3251.5]], y: H.T, seat: 0x76a68c, steel: 0x9cc3b0, stairs: [0.86] }); const l = edgeOf(H.p, [[-533.09, -3238.5], [-527.67, -3238.55]]); iron(H.p.draw, -0.1, -l / 2 + 0.6, l / 2 - 0.6, H.T, 1.15); }
  // 1048: red brick, 1996 in the stone band, a wide opening with a balcony under it, a bay beside a white porch.
  { const h = 12.5, wall = 0x9c4634, stone = 0xd9c9b4, H = house(k, { ring: [[-527.0, -3265.48], [-526.45, -3239.97], [-520.54, -3240.19], [-521.34, -3265.57]], y: 8, h, wall, to: SOUTH, parapet: 1.1, coping: stone }, (S, l, _, p) => {
      pierced(S, l, -1, 10.8, wall, B, [{ z: [-l / 2 + 0.75, l / 2 - 0.85], y: [7.1, 9.6], d: 1.7, inner: 0x3a3230, back: doors(S, 0, 4, 7.1, 2.3, 5) }]);
      S.box(0.02, 11.65, 0, 0.16, 1.7, l + 0.06, stone, CUT, 'k'); S.box(0.1, 10.75, 0, 0.3, 0.22, l + 0.14, stone, CUT, 'k'); S.box(0.1, 12.42, 0, 0.34, 0.2, l + 0.16, stone, CUT, 'k'); S.box(0.05, 9.95, 0.05, 0.14, 0.66, l - 1.4, stone, CUT, 'k');
      words(p, '1996', 0.12, 11.6, 0, 1.6, 0.6, '#2c2723', '#d9c9b4', { font: 'Georgia, serif', weight: 700, lit: false }); for (const s of [1, -1]) S.box(0.16, 11.3, s * (l / 2 - 0.7), 0.16, 0.3, 0.26, DARK);
      S.box(0.42, 6.96, 0.05, 0.9, 0.24, l - 1.3, 0x2f4a40, 0, 'k'); iron(S, 0.82, -l / 2 + 0.75, l / 2 - 0.85, 7.05, 1.05); S.box(0.04, 8.3, 0, 0.1, 0.14, l, stone, CUT, 'kf');
      sash(S, 4.1, l / 2 - 1.2, 0.95, 1.9, 5);
      // White porch round the door.
      const z = l / 2 - 1.55; for (const s of [1, -1]) { S.cyl(1, z + s * 1.05, 0.2, 2.75, 0.13, 0.11, 10, 0xe9e6dd); p.post(1, z + s * 1.05, 0.14, 0, 3); } S.box(0.6, 2.9, z, 1.3, 0.3, 2.7, 0xe9e6dd); pitched(S, [0, z], [1.25, z], 1.4, 3.05, 3.6, 0x55504a, M.SHINGLE, { wall: 0xe9e6dd, over: 0.06 }); S.box(0.6, 0.05, z, 1.4, 0.4, 2.7, 0xb8b0a0, CUT, 'k');
      win(S, 0, 0.25, z, 1.05, 2.2, { cols: 1, rows: 1, frame: 0xe9e6dd, glass: 0x5a4a3c, sill: false, surround: 0.14, trim: 0xe9e6dd }); globe(S, 0.3, 2.4, z + 0.85, 0.01, 0.1, DARK);
    });
    // The bay, three sides with a sash in each, two storeys.
    const p = H.p, bay = mine(p, [[-523.75, -3240.1], [-522.95, -3239.15], [-521.75, -3239.19], [-520.95, -3240.2]]); each(p, bay, (S, l, i) => { if (i > 2) return; S.quad([0, -1, l / 2], [0, -1, -l / 2], [0, 6.75, -l / 2], [0, 6.75, l / 2], wall, B); for (const y of [0.9, 4.1]) sash(S, y, 0, Math.min(1, l - 0.45), 1.8, i + y, { frame: 0xe5e0d4 }); }); flat(p.draw, bay, 6.75, stone, CUT); p.block(bay, -1, 6.75); p.frame();
    stand(p, { q: [[-526.1, -3243.4], [-521.0, -3243.5], [-521.4, -3255.6], [-526.5, -3255.4]], y: H.T, seat: 0x274f97, stairs: [0.12], lift: 0.6 }); edgeOf(p, [[-526.45, -3239.97], [-520.54, -3240.19]]); iron(p.draw, -0.3, -2.85, 2.85, H.T, 1.9); }
  // 1044: a frame of pale stone, three open floors one over the other, a grey tower for the stairs.
  { const h = 12.1, stone = 0xe0d3b8, H = house(k, { ring: [[-520.32, -3267.11], [-519.58, -3240.84], [-512.76, -3241.04], [-513.43, -3267.19]], y: 7.8, h, wall: stone, code: M.STONE, side: 0x9d9a92, to: SOUTH, parapet: 1, coping: stone }, (S, l, _, p) => {
      const z: [number, number] = [-l / 2 + 0.85, l / 2 - 0.85], back = (y: number) => (x: number) => { for (const u of [-1.6, 0, 1.6]) win(S, x, y + 0.05, u, 1.25, 2.1, { cols: 2, rows: 3, frame: DARK, sill: false, lit: true }); S.ball(x + 1, y + 2.5, 0, 0.12, 0.1, 0.12, 7, 0xffe2ae, M.LAMP); };
      pierced(S, l, -1, h, stone, M.STONE, [0.35, 3.95, 7.5].map((y) => ({ z, y: [y, y + 2.55] as [number, number], d: 1.9, inner: 0xb7ab94, back: back(y) }))); for (const s of [1, -1]) { S.box(0.1, h / 2 + 0.1, s * (l / 2 - 0.42), 0.32, h + 1.2, 0.86, stone, M.STONE, 'kb'); S.box(0.12, h + 0.75, s * (l / 2 - 0.42), 0.44, 0.16, 1, stone, CUT, 'k'); }
      for (const y of [3.95, 7.5]) iron(S, -0.05, z[0], z[1], y, 1.05); S.box(0.04, 10.35, 0, 0.12, 0.12, l - 1.7, 0xc9bb9d, CUT, 'k'); S.box(0.06, h - 0.1, 0, 0.2, 0.2, l - 1.7, stone, CUT, 'k'); words(p, 'BRIXEN IVY', 0.03, 11.1, 0, 3.4, 0.5, '#8d7f63', '#e0d3b8', { font: 'Georgia, serif', weight: 600, lit: false }); stoop(p, S, z[1] - 0.8, 1.4, 0.35, stone); iron(S, -0.05, z[0], z[1] - 1.6, 0.35, 0.95);
    });
    const p = H.p, tower = mine(p, [[-515.6, -3253.5], [-515.4, -3246.5], [-512.95, -3246.55], [-513.1, -3253.6]]); walls(p.draw, tower, H.T, 17.2, 0xa9a7a0, CUT); flat(p.draw, tower, 17.2, 0x8f8a80, CUT); p.block(tower, H.T - 0.1, 17.2); each(p, tower, (S, _, i) => { if (i < 2) for (const y of [12.4, 14.8]) sash(S, y, 0, 0.8, 1.3, i + y); });
    stand(p, { q: [[-519.3, -3243], [-515.7, -3243.1], [-515.9, -3248.7], [-519.4, -3248.6]], y: H.T, seat: 0xa9afb0, stairs: [0.9], lift: 0.4 }); const S = p.frame().draw, [u, v] = mine(p, [[-519.4, -3248.6], [-515.7, -3253.4]]), t = H.T + 3.2; S.box((u[0] + v[0]) / 2, t, (u[1] + v[1]) / 2, v[0] - u[0], 0.24, u[1] - v[1], 0x8f9496); p.block([u, [v[0], u[1]], v, [u[0], v[1]]], t - 0.12, t + 0.12); for (const x of [u[0], v[0]]) for (const z of [u[1], v[1]]) S.beam([x, H.T, z], [x, t, z], 0.12, SILVER); p.rail(u[0], t + 0.12, v[1], u[0], t + 0.12, u[1], 1.05, SILVER);
    { const x = (u[0] + v[0]) / 2, z = (u[1] + v[1]) / 2; S.beam([x, t, z], [x, t + 2.5, z], 0.06, 0x5a5a58); S.cyl(x, z, t + 2.1, t + 2.75, 1.5, 0.05, 8, 0x4d5257, M.FABRIC, false); } edgeOf(p, [[-519.58, -3240.84], [-512.76, -3241.04]]); iron(p.draw, -0.3, -2.55, 2.55, H.T, 1.7); }
  courtyard(k);
  // 1038: orange brick, big panes in frames of pale stone, 460 feet from home plate.
  { const h = 12.5, wall = 0xb8623e, H = house(k, { ring: [[-496.92, -3270.22], [-496.51, -3239.02], [-490.1, -3239.15], [-490.8, -3270.38]], y: 7.35, h, wall, to: SOUTH, parapet: 0.5, side: 0xb3a793 }, (S, l, _, p) => {
      const z: [number, number] = [-l / 2 + 0.95, l / 2 - 0.95], w = z[1] - z[0]; pierced(S, l, 3.8, h, wall, B, [{ z, y: [4.5, 6.85], d: 1.6, inner: 0x4a4440, back: doors(S, 0, w - 0.4, 4.5, 2.2, 5) }]);
      S.quad([0, -1, l / 2], [0, -1, -l / 2], [0, 3.8, -l / 2], [0, 3.8, l / 2], LIME, M.STONE); S.box(0.06, 3.8, 0, 0.24, 0.24, l + 0.1, LIME, CUT, 'k');
      for (const [y0, y1] of [[4.5, 6.85], [7.9, 10.7]]) { for (const s of [1, -1]) S.box(0.06, (y0 + y1) / 2, s * (w / 2 + 0.22), 0.2, y1 - y0 + 0.9, 0.44, LIME, CUT, 'k'); for (const y of [y0 - 0.22, y1 + 0.22]) S.box(0.06, y, 0, 0.22, 0.44, w + 0.02, LIME, CUT, 'k'); }
      iron(S, 0, z[0], z[1], 4.5, 0.95); win(S, 0, 7.9, 0, w, 2.8, { cols: 3, rows: 1, frame: DARK, sill: false, lit: true }); S.box(0.06, 9.8, 0, 0.08, 0.1, w, DARK, 0, 'k');
      S.box(0.05, 11.55, 0, 0.12, 0.56, 2.9, 0xd8d2c4, CUT, 'k'); words(p, 'BEYOND the IVY', 0.12, 11.55, 0, 2.7, 0.46, '#3a352d', '#d8d2c4', { font: 'Georgia, serif', weight: 600, lit: false });
      for (let j = 0; j < 6; j++) S.box(0.22, h - 0.1, -l / 2 + (l * (j + 0.5)) / 6, 0.4, 0.3, 0.2, LIME, CUT, 'k'); S.box(0.24, h + 0.1, 0, 0.6, 0.14, l + 0.2, LIME, CUT, 'k'); iron(S, 0.46, -l / 2, l / 2, h + 0.15, 1.05);
      win(S, 0, 0.9, l / 2 - 2.1, 2.7, 2.1, { cols: 3, rows: 1, frame: DARK, trim: LIME, lit: true }); win(S, 0, 1.05, -l / 2 + 1.25, 1.1, 2.3, { cols: 1, rows: 1, frame: DARK, glass: 0x4a3a30, sill: false, surround: 0.2, trim: 0xc4b89d });
      for (let j = 0; j < 6; j++) S.box(0.55, 0.88 - j * 0.17, -l / 2 + 1.25 - 0.6 + j * 0.27 + 0.6, 1.1, 0.06, j ? 0.27 : 1.1, IRON); S.beam([1.08, 1.95, -l / 2 + 0.7], [1.08, 1.95, -l / 2 + 1.75], 0.05, IRON); S.beam([1.08, 1.95, -l / 2 + 1.75], [1.08, 1, -l / 2 + 3.1], 0.05, IRON); p.bump(0, 1.1, -l / 2 + 0.65, -l / 2 + 1.85, -0.5, 1);
    });
    const p = H.p; stand(p, { q: [[-496.1, -3242.6], [-490.6, -3242.7], [-490.8, -3254.8], [-496.3, -3254.7]], y: H.T, seat: 0x274f97, stairs: [0.14], lift: 0.5, rise: 0.45 }); edgeOf(p, [[-496.51, -3239.02], [-490.1, -3239.15]]); const S = p.draw;
    S.box(-0.6, h + 2.3, 2.75, 0.14, 3.3, 0.75, 0xe2b524); for (const a of [0, Math.PI]) p.board(0.7, 3.1, (c, W, Hh) => { box(c, 0, 0, W, Hh, '#e2b524'); [...'460'].forEach((t, j) => write(c, t, W / 2, Hh * (0.18 + j * 0.32), W * 0.8, Hh * 0.27, '#26231c', { weight: 800 })); }, a ? -0.69 : -0.51, h + 2.3, 2.75, { on: true, a, key: '460', px: 70 }); }
  // 1032 and 1034: pale brick, wide dark windows, a long board under the stand.
  { const h = 11.6, wall = 0xdcbd8c, H = house(k, { ring: [[-489.64, -3244.17], [-489.37, -3236.22], [-474.81, -3236.72], [-475.0, -3250.22], [-488.94, -3249.88], [-488.79, -3245.35]], y: 7.1, h, wall, to: SOUTH, parapet: 1, coping: 0xe4d2b0 }, (S, l, _, p) => {
      S.quad([0, 1.1, l / 2], [0, 1.1, -l / 2], [0, h, -l / 2], [0, h, l / 2], wall, B); S.quad([0.02, -1, l / 2], [0.02, -1, -l / 2], [0.02, 1.1, -l / 2], [0.02, 1.1, l / 2], 0x7d4a3a, B); S.box(0.05, 1.1, 0, 0.16, 0.18, l + 0.04, LIME, CUT, 'k');
      for (const s of [1, -1]) for (let j = 0; j < 12; j++) S.box(0.03, 1.55 + j * 0.62, s * (l / 2 - (j % 2 ? 0.3 : 0.42)), 0.1, 0.5, j % 2 ? 0.6 : 0.84, 0xe4d2b0, CUT, 'k');
      for (const y of [4.3, 7.4, 9.4]) S.box(0.05, y, 0, 0.14, 0.2, l + 0.04, 0xe4d2b0, CUT, 'k'); S.box(0.1, h - 0.05, 0, 0.3, 0.24, l + 0.12, 0xe4d2b0, CUT, 'k');
      for (let j = 0; j < 4; j++) { const z = -l / 2 + (l * (j + 0.5)) / 4 + (j < 2 ? 0.1 : -0.1); win(S, 0, 7.55, z, 2.5, 1.75, { cols: 4, rows: 1, frame: DARK, trim: 0xe4d2b0, lit: j === 1 }); win(S, 0, 4.65, z, 2.5, 1.7, { cols: 4, rows: 1, frame: DARK, trim: 0xe4d2b0, lit: j !== 2 }); if (Math.abs(z) > 3) for (const e of [0.7, -0.7]) sash(S, 1.7, z + e, 0.95, 1.8, j + e); }
      for (const z of [2.4, -2.4]) sash(S, 1.7, z, 0.95, 1.8, z); win(S, 0, 0.2, 0, 1.5, 2.5, { cols: 2, rows: 1, frame: DARK, sill: false, surround: 0.3, trim: LIME, lit: true }); S.box(0.4, 3.15, 0, 0.8, 0.2, 2.6, LIME, CUT, 'k');
      words(p, 'WRIGLEY ROOFTOPS', 0.16, 10.45, -1, 11, 1.25, '#f3f1e8', '#21473a'); S.box(0.05, 10.45, -1, 0.16, 1.4, 11.2, 0x21473a, 0, 'k');
    });
    const p = H.p; stand(p, { q: [[-487.4, -3239.3], [-477.2, -3239.6], [-477.4, -3249.2], [-487.6, -3249]], y: H.T, seat: 0x274f97, stairs: [0.07, 0.93], lift: 1.6 }); const l = edgeOf(p, [[-489.37, -3236.22], [-474.81, -3236.72]]); iron(p.draw, -0.3, -l / 2 + 0.2, l / 2 - 0.2, h, 1, SILVER, 0.3); fans(p, 0.06, h + 0.95, -l / 2 + 0.4, l / 2 - 0.4, 8); }
}

/** 1040 and 1042: dark brown brick from 1915, two deep bays with red gables and a courtyard between them. */
function courtyard(k: Kit) {
  const ring: XZ[] = [[-512.4, -3245.54], [-512.21, -3235.95], [-507.39, -3236.05], [-507.46, -3239.07], [-501.94, -3239.18], [-501.89, -3236.4], [-497.15, -3236.5], [-497.34, -3245.64], [-498.78, -3246.86], [-498.87, -3251.51], [-497.84, -3251.52], [-497.93, -3256.4], [-500.42, -3256.35], [-500.48, -3259.64], [-503.56, -3259.57], [-503.63, -3262.75], [-507.08, -3262.67], [-507.02, -3259.33], [-510.55, -3259.25], [-510.49, -3256.72], [-512.32, -3256.68], [-512.22, -3251.87], [-510.99, -3251.91], [-510.89, -3246.62]];
  const wall = 0x6a4032, red = 0x7d3333, frame = 0x4a2723, h = 11.2, y = 7.6, H = house(k, { ring, y, h, wall, side: 0x6f4a3b, to: SOUTH, parapet: 0.7, coping: 0x5c5149 }, (S, l, i, p) => {
    S.quad([0, -1, l / 2], [0, -1, -l / 2], [0, h, -l / 2], [0, h, l / 2], wall, B); S.box(0.04, 1.35, 0, 0.12, 0.16, l + 0.06, LIME, CUT, 'k');
    if (i === 3) { // the entrance at the back of the court
      for (const s of [1, -1]) for (const e of [2.8, 5.9, 8.4]) sash(S, e, s * 1.75, 1.15, 1.35, s + e, { frame, cols: 2 }); win(S, 0, 0.2, 0, 1.5, 2.4, { cols: 2, rows: 1, frame, sill: false, lit: true, surround: 0.22, trim: LIME }); S.box(0.5, 2.95, 0, 1, 0.16, 2.4, 0x3a302b); words(p, '1042', 0.06, 3.3, 0, 0.9, 0.34, '#e9dfc6', '#6a4032', { font: 'Georgia, serif', weight: 700 });
      for (const [u, v] of [[-1.7, 10.2], [0, 10.4], [1.7, 10.2]]) { S.quad([0.04, v - 0.26, u], [0.04, v, u - 0.26], [0.04, v + 0.26, u], [0.04, v, u + 0.26], LIME, CUT); } return;
    }
    for (const e of [2.05, 5.15, 8.05]) { win(S, 0, e, 0, 3.1, e < 8 ? 1.9 : 1.8, { cols: 4, rows: 1, frame, trim: LIME, lit: rnd(i + e) > 0.3, head: e < 8 ? 0.2 : 0 }); S.box(0.06, e + 0.62, 0, 0.07, 0.07, 3.1, frame, 0, 'k'); for (const s of [1, -1]) S.box(0.03, e - 0.35, s * 1.9, 0.08, 0.3, 0.3, LIME, CUT, 'k'); }
    win(S, 0, 0.35, 0, 2, 0.7, { cols: 3, rows: 1, frame, sill: false, lit: false });
  });
  // Sides of the bays that look into the court, and the gables over the bays.
  const p = H.p, r = H.r; each(p, r, (S, _, i) => { if (i === 0 || i === 2 || i === 4 || i === 6) { const z = i === 0 ? -3.2 : i === 6 ? 3 : 0; for (const e of [2.05, 5.15, 8.05]) win(S, 0, e, z, 1.5, 1.8, { cols: 2, rows: 1, frame, trim: LIME, lit: rnd(i * 5 + e) > 0.5 }); } });
  p.frame(); const S = p.draw; for (const [a, b] of [[1, 2], [5, 6]]) { const m: XZ = [(r[a][0] + r[b][0]) / 2, (r[a][1] + r[b][1]) / 2], half = Math.abs(r[a][0] - r[b][0]) / 2, eave = 10.35, ridge = 12.2; pitched(S, [m[0], m[1] + 0.35], [m[0], m[1] - 6.6], half + 0.12, eave, ridge, 0x4d4540, M.SHINGLE, { wall: red, wallCode: M.BOARDS, over: 0.5 }); p.slopes([m[0], m[1] + 0.35], [m[0], m[1] - 6.6], half + 0.4, eave, ridge); S.box(m[0], eave - 0.12, m[1] + 0.2, half * 2 + 0.5, 0.26, 0.5, 0x5a3b33); for (const s of [1, -1]) for (let j = 0; j < 3; j++) S.box(m[0] + s * (half - 0.35 - j * 0.34), eave - 0.42, m[1] + 0.06, 0.2, 0.3, 0.12, LIME, CUT, 'k'); for (const s of [1, -1]) S.beam([m[0] + s * (half + 0.62), eave - 0.4, m[1] + 0.85], [m[0], ridge + 0.04, m[1] + 0.85], 0.2, 0x5a3b33); }
  for (const [x, z] of [[-509.5, -3252], [-500, -3250]]) { const [a, , b] = p.local(x, 0, z); S.box(a, h + 0.6, b, 0.8, 2.2, 1.1, wall, B, 'b'); S.box(a, h + 1.75, b, 0.95, 0.14, 1.25, LIME, CUT); }
}

/** Engine Company 78, 1915: tan brick with stone trim, a red door for the engine and a tower to dry the hoses. */
function firehouse(k: Kit) {
  const wall = 0xb08a58, stone = 0xdccfae, h = 9.1, H = house(k, { ring: [[-546.54, -3255.23], [-545.79, -3238.13], [-537.33, -3238.35], [-537.51, -3245.37], [-535.66, -3245.41], [-535.99, -3258.6], [-546.18, -3258.34], [-546.1, -3255.24]], y: 8.1, h, wall, side: 0x8f6d58, to: SOUTH, parapet: 0.8, coping: stone, roof: 0xb9ae98 }, (S, l, _, p) => {
    S.quad([0, -1, l / 2], [0, -1, -l / 2], [0, h, -l / 2], [0, h, l / 2], wall, B); if (l < 4) return;
    // A step in the parapet with a carved shield, a cornice under it.
    S.box(-0.08, h + 0.3, 0, 0.3, 0.7, 4.4, wall, B, 'b'); S.box(-0.08, h + 0.68, 0, 0.42, 0.14, 4.6, stone, CUT); S.box(0.1, h + 0.1, 0, 0.2, 0.9, 1.1, stone, CUT); S.ball(0.2, h + 0.15, 0, 0.12, 0.34, 0.3, 8, 0xc9b98f); S.box(0.16, 8, 0, 0.42, 0.34, l + 0.36, stone, CUT, 'k'); S.box(0.06, 7.7, 0, 0.22, 0.26, l + 0.12, stone, CUT, 'k');
    // Upstairs: four windows under one red awning, a stone sill with the name of the company.
    for (let j = 0; j < 4; j++) win(S, 0, 5.4, -1.8 + j * 1.2, 0.95, 1.5, { cols: 1, rows: 2, frame: 0x3a2a24, trim: stone, lit: j !== 1 }); S.box(0.1, 5.1, 0, 0.3, 0.3, 5.4, stone, CUT, 'k'); const T = p.thin; T.quad([0.05, 7.35, 2.6], [1.15, 6.6, 2.6], [1.15, 6.6, -2.6], [0.05, 7.35, -2.6], 0x7c2630, M.FABRIC); T.quad([1.15, 6.35, 2.6], [1.15, 6.35, -2.6], [1.15, 6.6, -2.6], [1.15, 6.6, 2.6], 0x7c2630, M.FABRIC);
    S.box(0.08, 4.65, 0, 0.26, 0.56, 5.4, stone, CUT, 'k'); words(p, 'ENGINE CO. 78', 0.23, 4.65, 0, 3.6, 0.4, '#5a4a34', '#dccfae', { font: 'Georgia, serif', weight: 700, lit: false });
    for (const s of [1, -1]) S.box(0.08, 2.2, s * 2.35, 0.26, 4.4, 0.5, stone, CUT, 'k'); S.quad([0.03, 0.05, 2.1], [0.03, 0.05, -2.1], [0.03, 4.4, -2.1], [0.03, 4.4, 2.1], 0xc4232b, 0); for (let j = 1; j < 5; j++) S.box(0.05, j * 0.87, 0, 0.05, 0.05, 4.2, 0x8f1a20, 0, 'k'); for (let j = 0; j < 5; j++) S.quad([0.06, 2.75, -1.45 + j * 0.8], [0.06, 2.75, -1.95 + j * 0.8], [0.06, 3.35, -1.95 + j * 0.8], [0.06, 3.35, -1.45 + j * 0.8], 0x2c353b, M.WINDOW);
    win(S, 0, 0.1, l / 2 - 1, 1, 2.3, { cols: 1, rows: 1, frame: 0x7c2630, glass: 0x6b2a2c, sill: false, surround: 0.2, trim: stone }); S.box(0.35, 2.95, l / 2 - 1, 0.7, 0.3, 1.9, stone, CUT, 'k'); sash(S, 1.2, -l / 2 + 0.95, 0.9, 1.7, 7, { trim: stone }); for (const s of [1, -1]) globe(S, 0.45, 3.1, s * 2.75, 0.01, 0.17, DARK);
  });
  { const p = H.p, S = p.frame().draw, N = 7, q = (x: number, z: number) => { const [a, , b] = p.local(x, 0, z); return [a, p.under(a, b) + 0.035, b]; }; for (let i = 0; i < N; i++) { const a = -3238.2 + (i * 10.7) / N, b = -3238.2 + ((i + 1) * 10.7) / N; S.quad(q(-544.4, b), q(-538.8, b), q(-538.8, a), q(-544.4, a), i % 2 ? 0xb9b4a8 : 0xb3aea2, CUT); } for (const x of [-544.6, -538.6]) S.beam(q(x, -3238.1), q(x, -3227.6), 0.1, 0xd8b13a); }
  const p = H.p, S = p.frame().draw, at = (x: number, z: number): XZ => { const [a, , b] = p.local(x, 0, z); return [a, b]; }, tower = mine(p, [[-538.9, -3256], [-538.8, -3251], [-536.0, -3251.1], [-536.1, -3256.1]]); walls(S, tower, H.T, 13.2, wall, B); flat(S, tower, 13.2, 0x6c8f7c); p.block(tower, H.T, 13.2); each(p, tower, (D, l) => D.box(0.05, 13.1, 0, 0.24, 0.3, l + 0.1, stone, CUT, 'k')); p.frame();
  { const [x, z] = at(-541.8, -3253.4); S.box(x, H.T + 1.6, z, 0.9, 3.2, 1.2, 0x9a6a48, B, 'b'); } { const [x, z] = at(-545, -3235.6), g = p.under(x, z); S.cyl(x, z, g, g + 9, 0.07, 0.04, 8, 0xd9dcda); S.ball(x, g + 9.05, z, 0.09, 0.09, 0.09, 6, 0xd8b13a, M.GLOSS); p.post(x, z, 0.12, g, g + 9); const T = p.thin; T.quad([x + 0.05, g + 7.2, z], [x + 2, g + 7.05, z + 0.12], [x + 2, g + 8.35, z + 0.12], [x + 0.05, g + 8.5, z], 0xe9eef2, M.FABRIC); for (const e of [0.25, 0.82]) T.quad([x + 0.05, g + 7.2 + e, z + 0.012], [x + 2, g + 7.05 + e, z + 0.132], [x + 2, g + 7.27 + e, z + 0.132], [x + 0.05, g + 7.42 + e, z + 0.012], 0x7fb8dc, M.FABRIC); for (const e of [0.45, 0.85, 1.25, 1.65]) T.quad([x + e - 0.09, g + 7.78, z + 0.07], [x + e + 0.09, g + 7.77, z + 0.08], [x + e + 0.09, g + 7.95, z + 0.08], [x + e - 0.09, g + 7.96, z + 0.07], 0xc4232b, M.FABRIC); }
}

/** The caretaker's house: dark red brick with a flat roof in the corner of the park, the one address on the block nobody buys a ticket for. */
function caretaker(k: Kit) {
  const wall = 0x74392f, h = 5.8, r: XZ[] = [[-552.06, -3207.71], [-551.75, -3186.78], [-546.89, -3186.92], [-544.28, -3207.82]];
  const all = (S: Shape, l: number, i: number) => { S.quad([0, -1, l / 2], [0, -1, -l / 2], [0, h, -l / 2], [0, h, l / 2], wall, B); S.box(0.04, 0.35, 0, 0.12, 0.7, l + 0.04, 0xa79c88, CUT, 'k'); const n = i === 0 ? 7 : 2; for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n; if (i === 0 && j === 5) win(S, 0, 0.15, z, 1.05, 2.3, { cols: 1, rows: 1, frame: 0x24493a, glass: 0x2c4a3d, sill: false, surround: 0.16 }); else sash(S, 1.5, z, i ? 1.3 : 1.05, 2.1, j + i * 9, { frame: 0x24493a, trim: 0xbcae95 }); } S.box(0.04, 5.05, 0, 0.1, 0.12, l, 0x5d2c25, B, 'k'); };
  const H = house(k, { ring: r, y: 8, h, wall, side: wall, to: WEST, parapet: 0.6, coping: 0xb9ae9c, roof: 0x55524c }, all), p = H.p; each(p, H.r, (S, l, i) => { if (i === 1 || i === 3) all(S, l, i); }); p.frame(); const S = p.draw; S.box(0.4, H.T + 0.5, -2, 1.5, 1, 1.5, 0x9da3a3, M.LOUVER, 'b'); S.cyl(-1, 3, H.T, H.T + 1.1, 0.14, 0.14, 8, 0x8b9091);
}

/** 1010 Waveland, 1917: golden brick to the corner of Sheffield, an open floor with fans hung out at its west end and a stand above that. */
export function corner(k: Kit) {
  const wall = 0xc2a274, stone = 0xded0ae, h = 11.4, frame = 0x2f2a26, windows = (S: Shape, l: number, i: number, p: Place) => {
    S.quad([0, 0.9, l / 2], [0, 0.9, -l / 2], [0, h, -l / 2], [0, h, l / 2], wall, B); S.quad([0.03, -1.5, l / 2], [0.03, -1.5, -l / 2], [0.03, 0.9, -l / 2], [0.03, 0.9, l / 2], stone, M.STONE); S.box(0.05, 0.9, 0, 0.16, 0.18, l + 0.06, stone, CUT, 'k'); S.box(0.05, 4.1, 0, 0.12, 0.2, l + 0.04, stone, CUT, 'k'); S.box(0.16, 10.1, 0, 0.46, 0.3, l + 0.4, stone, CUT, 'k'); S.box(0.08, 9.8, 0, 0.26, 0.26, l + 0.16, stone, CUT, 'k');
    const n = Math.max(1, Math.round(l / 4.4)), w = l / n; for (let j = 0; j < n; j++) { const z = -l / 2 + w * (j + 0.5), door = (i === 1 && (j === 2 || j === 5)) || (i === 2 && j === 2); for (const [m, y, t] of [[0, 1.5, 1.9], [1, 4.7, 1.9], [2, 7.6, 1.85]]) { if (door && !m) { win(S, 0, 0.1, z, 1.5, 2.6, { cols: 2, rows: 1, frame, sill: false, lit: true, surround: 0.35, trim: stone }); S.box(0.45, 3.2, z, 0.9, 0.26, 2.9, stone, CUT, 'k'); continue; } for (const e of (j + m) % 3 === 1 ? [0] : [0.72, -0.72]) win(S, 0, y, z + e, e ? 1.15 : 2.5, t, { cols: e ? 1 : 3, rows: 2, frame, trim: stone, head: 0.22, lit: rnd(i * 41 + j * 5 + m + e) > 0.45 }); } S.box(0.03, 10.75, z, 0.08, 0.36, 0.36, stone, CUT, 'k'); }
    void p;
  };
  const ring: XZ[] = [[-412.84, -3253.67], [-412.51, -3237.05], [-376.85, -3237.83], [-377.33, -3261.73], [-389.77, -3261.41], [-389.77, -3260.34], [-393.23, -3255.14], [-393.03, -3249.67], [-396.85, -3249.79], [-397.21, -3254.68], [-402.45, -3256.17], [-409.32, -3255.92], [-409.18, -3253.79]];
  const H = house(k, { ring, y: 5.9, h, wall, side: wall, to: SOUTH, parapet: 0.9, coping: stone }, windows), p = H.p; each(p, H.r, (S, l, i) => { if (i === 2) windows(S, l, i, p); });
  // The open floor over the west end.
  const T = H.T, q = mine(p, [[-412.7, -3250.6], [-412.4, -3237.35], [-397.2, -3237.7], [-397.5, -3250.9]]); each(p, q, (S, l, i) => { if (i === 1 || i === 0) { pierced(S, l, T, T + 4.1, wall, B, Array.from({ length: i ? 4 : 3 }, (_, j) => { const w = l / (i ? 4 : 3), z = -l / 2 + w * (j + 0.5); return { z: [z - w / 2 + 0.4, z + w / 2 - 0.4] as [number, number], y: [T + 0.95, T + 3.3] as [number, number], d: 2.6, inner: 0x5a4a38, floor: 0x7d776c, back: (x: number) => win(S, x, T + 1, z, w - 1.3, 2.1, { cols: 4, rows: 1, frame, sill: false, lit: true }) }; })); } else S.quad([0, T, l / 2], [0, T, -l / 2], [0, T + 4.1, -l / 2], [0, T + 4.1, l / 2], wall, B); S.box(0.1, T + 4.1, 0, 0.4, 0.26, l + 0.2, stone, CUT, 'k'); if (i === 1) { fans(p, 0.37, h + 0.02, -l / 2 + 0.4, l / 2 - 0.4, 9); words(p, 'WRIGLEY ROOFTOPS', 0.06, T + 3.72, 0, 6, 0.5, '#f3f1e8', '#21473a'); } });
  flat(p.draw, q, T + 4.1, 0x9d978b, CUT); p.block(q, T, T + 4.1); stand(p, { q: [[-411.8, -3239.4], [-397.9, -3239.7], [-398.1, -3249.9], [-412.1, -3249.6]], y: T + 4.1, seat: 0x23493a, backs: true, stairs: [0.25, 0.75], lift: 0.15, front: true });
}

// --------------------------------------------------------- Sheffield ----
export function sheffield(k: Kit) {
  // 3609: yellow brick, a stand turned toward home plate in a cut of the roof, a block with a board behind it.
  { const wall = 0xc6a05f, h = 11.6, H = house(k, { ring: [[-348.22, -3073.72], [-348.02, -3059.05], [-345.8, -3057.8], [-340.51, -3058.01], [-340.41, -3055.6], [-332.73, -3055.68], [-332.76, -3059.54], [-330.32, -3059.51], [-331.01, -3075.38], [-346.36, -3075.28]], y: 6.1, h, wall, side: 0xa89273, to: WEST, parapet: 1, coping: 0xd9c9a4 }, (S, l, _, p) => {
      S.quad([0, -1, l / 2], [0, -1, -l / 2], [0, h, -l / 2], [0, h, l / 2], wall, B); if (l < 5) return; for (const y of [3.9, 10.4]) S.box(0.05, y, 0, 0.14, 0.2, l + 0.04, 0xd9c9a4, CUT, 'k');
      for (let j = 0; j < 4; j++) for (const y of [4.7, 7.8]) win(S, 0, y, -l / 2 + (l * (j + 0.5)) / 4, 1.9, 1.75, { cols: 3, rows: 1, frame: DARK, trim: 0xd9c9a4, head: 0.22, lit: (j + (y > 5 ? 1 : 0)) % 3 !== 0 }); for (const [z, w] of [[-5, 3.2], [-1.4, 3.2], [5, 3.2]]) win(S, 0, 0.5, z, w, 2.6, { cols: 3, rows: 1, frame: DARK, trim: 0xd9c9a4, lit: true }); win(S, 0, 0.1, 1.9, 1.2, 2.5, { cols: 1, rows: 1, frame: DARK, sill: false, surround: 0.24, trim: 0xd9c9a4, lit: true }); words(p, '3609', 0.06, 3.3, 1.9, 0.9, 0.36, '#5a4726', '#c6a05f', { font: 'Georgia, serif', weight: 700, lit: false });
    }); const p = H.p, tan = 0xbfa77f, blocks: [XZ[], number][] = [[[[-347.9, -3075.2], [-347.85, -3071.6], [-341, -3071.8], [-341.1, -3075.3]], 15.2], [[[-341.1, -3075.3], [-341, -3071.8], [-337.6, -3071.9], [-331.4, -3069], [-331, -3075.3]], 18.8]];
    blocks.forEach(([q, top], n) => { const r = mine(p, q); walls(p.frame().draw, r, H.T, top, n ? tan : wall, B); flat(p.draw, r, top, 0x9d978b, CUT); p.block(r, H.T, top); each(p, r, (S, l, i) => { S.box(0.05, top, 0, 0.26, 0.22, l + 0.1, 0xd9c9a4, CUT, 'k'); if (!n && i < 2) iron(S, -0.1, -l / 2, l / 2, top + 0.1, 1); if (!n && i === 0) sash(S, 12.2, 0, 0.8, 1.6, 4); if (n && i === 2) { words(p, 'WRIGLEYVILLE ROOFTOPS', 0.12, top - 1, 0, 6.2, 0.8, '#f2f0dc', '#3d7a3a'); S.box(0.04, top - 1, 0, 0.14, 0.9, 6.4, 0x3d7a3a, 0, 'k'); win(S, 0, H.T + 0.1, 1.4, 1.2, 2.2, { cols: 1, rows: 1, frame: DARK, sill: false, lit: true }); } }); });
    stand(p, { q: [[-347.2, -3067.8], [-342.6, -3059.9], [-334.9, -3064.4], [-339.5, -3072.3]], y: H.T, seat: 0x23493a, stairs: [0.12, 0.88], lift: 0.35 }); edgeOf(p, [[-348.22, -3073.72], [-348.02, -3059.05]]); iron(p.draw, -0.15, -7.2, 7.2, h, 0.6); }
  // 3617 and 3619: two halves of cream stone, each with one white frame round a whole room of people looking over the street.
  { const stone = 0xdfd2b4, h = 11.7, H = house(k, { ring: [[-347.71, -3099.79], [-347.32, -3080.29], [-316.17, -3081.09], [-316.8, -3100.54]], y: 6, h, wall: stone, side: 0x9c5240, code: M.STONE, to: WEST, parapet: 0.6, coping: stone }, (S, l, _, p) => {
      const m = l / 4, room = (s: number): Hole => ({ z: [s * m - 3.6, s * m + 3.6], y: [7.3, 10.2], d: 3, inner: 0x4b443c, back: (x) => { win(S, x, 7.35, s * m, 6.6, 2.4, { cols: 6, rows: 1, frame: DARK, sill: false, lit: true }); for (const e of [-1.8, 1.8]) S.box(x + 1.4, 10.05, s * m + e, 0.5, 0.12, 0.5, 0xffe2ae, M.LIT); } });
      pierced(S, l, -1, h, stone, M.STONE, [room(1), room(-1)]); for (const y of [3.9, 6.5, 11.1]) S.box(0.05, y, 0, 0.16, 0.2, l + 0.04, 0xe9dfc6, CUT, 'k'); S.box(0.03, h / 2, 0, 0.12, h, 0.7, 0xe9dfc6, CUT, 'k');
      for (const s of [1, -1]) { for (const y of [7.05, 10.5]) S.box(0.12, y, s * m, 0.34, y > 8 ? 0.62 : 0.5, 8.1, 0xf1eee6, 0, 'k'); for (const e of [1, -1]) S.box(0.12, 8.75, s * m + e * 3.83, 0.34, 3.5, 0.46, 0xf1eee6, 0, 'k'); iron(S, 0.1, s * m - 3.6, s * m + 3.6, 7.3, 1); for (const e of [-1, 1]) S.box(-0.05, 8.9, s * m + e * 1.2, 0.1, 2.6, 0.1, DARK, 0, 'k'); S.box(-0.05, 9.75, s * m, 0.1, 0.1, 7.2, DARK, 0, 'k');
        for (const y of [1.1, 4.4]) for (const e of [-3.6, -1, 0, 1, 3.6]) { if (y < 2 && e === -3.6 * s) continue; win(S, 0, y, s * m + e, 0.8, 1.85, { cols: 1, rows: 2, frame: DARK, trim: 0xe9dfc6, lit: rnd(s * 7 + y + e) > 0.5 }); } win(S, 0, 0.1, s * m - 3.6 * s, 1.1, 2.4, { cols: 1, rows: 1, frame: DARK, sill: false, surround: 0.22, trim: 0xe9dfc6, lit: true }); words(p, s > 0 ? '3619' : '3617', 0.06, 3.2, s * m - 3.6 * s, 0.8, 0.32, '#5c5442', '#dfd2b4', { font: 'Georgia, serif', weight: 700, lit: false }); }
    }); const p = H.p, s = stand(p, { q: [[-344.6, -3099.2], [-344.3, -3081], [-335, -3081.2], [-335.3, -3099.4]], y: H.T, seat: 0x23493a, backs: true, stairs: [0.25, 0.75], lift: 0.7 }); edgeOf(p, [[-347.71, -3099.79], [-347.32, -3080.29]]); iron(p.draw, -0.2, -9.6, 9.6, h - 0.1, 1.05, IRON, 0.24);
    p.frame(); const S = p.draw, T = p.thin; for (const z of [-3094.9, -3085.4]) { const [x, , v] = p.local(-333.4, 0, z), y = s.top + 2.4; for (const a of [-1.5, 1.5]) for (const b of [-2.8, 2.8]) S.beam([x + a, H.T, v + b], [x + a, y + 0.1, v + b], 0.09, IRON); const c = (a: number, b: number, e: number) => [x + a, y + e, v + b]; T.quad(c(-1.7, 3, 0), c(-1.7, -3, 0), c(0, -2.2, 0.95), c(0, 2.2, 0.95), GREEN, M.FABRIC); T.quad(c(1.7, -3, 0), c(1.7, 3, 0), c(0, 2.2, 0.95), c(0, -2.2, 0.95), GREEN, M.FABRIC); T.quad(c(1.7, 3, 0), c(-1.7, 3, 0), c(0, 2.2, 0.95), c(0, 2.2, 0.95), GREEN, M.FABRIC); T.quad(c(-1.7, -3, 0), c(1.7, -3, 0), c(0, -2.2, 0.95), c(0, -2.2, 0.95), GREEN, M.FABRIC); for (const e of [1, -1]) T.quad(c(1.7 * e, 3, 0), c(-1.7 * e, 3, 0), c(-1.7 * e, 3, -0.5), c(1.7 * e, 3, -0.5), GREEN, M.FABRIC); S.box(x - 1.7, y - 0.25, v, 0.06, 0.56, 6, GREEN); p.board(4, 0.42, (q, W, Hh) => { box(q, 0, 0, W, Hh, '#23493a'); write(q, 'WRIGLEY ROOFTOPS', W / 2, Hh / 2, W * 0.94, Hh * 0.7, '#f3f1e8', { lit: true }); }, x - 1.75, y - 0.25, v, { a: Math.PI, key: 'canopy' }); } }
  // 3621 to 3625: pale brick, quoins, a dark green cornice, four windows between two wide ones.
  { const wall = 0xd3be8c, green = 0x27453a, h = 11.2, H = house(k, { ring: [[-345.81, -3116.12], [-345.69, -3111.85], [-344.62, -3111.83], [-344.52, -3105.89], [-345.74, -3105.9], [-345.62, -3101.33], [-324.44, -3101.02], [-324.92, -3117.32]], y: 6, h, wall, side: 0x9d8872, to: WEST, parapet: 1, coping: 0xe0d0a8 }, (S, l, i, p) => {
      S.quad([0, -1, l / 2], [0, -1, -l / 2], [0, h, -l / 2], [0, h, l / 2], wall, B); S.box(0.04, 0.5, 0, 0.12, 1, l + 0.04, 0xb8a98a, CUT, 'k'); S.box(0.22, 9.55, 0, 0.56, 0.34, l + 0.1, green, 0, 'k'); S.box(0.1, 9.2, 0, 0.3, 0.4, l + 0.06, green, 0, 'k'); for (let j = 0; j < Math.round(l / 0.55); j++) S.box(0.24, 9.3, -l / 2 + 0.55 * (j + 0.5), 0.3, 0.2, 0.2, green, 0, 'k');
      if (i === 2) { for (const y of [1.6, 4.6, 7.2]) for (let j = 0; j < 4; j++) { if (y < 2 && (j === 1 || j === 2)) continue; sash(S, y, -1.95 + j * 1.3, 0.85, 1.75, i + y + j, { frame: green, trim: 0xe0d0a8 }); } win(S, 0, 0.9, 0, 1.3, 2.3, { cols: 2, rows: 1, frame: green, sill: false, lit: true, surround: 0.3, trim: 0xe0d0a8 }); stoop(p, S, 0, 2.2, 0.9, 0xc9bd9f); }
      else { for (const s of [1, -1]) for (let j = 0; j < 13; j++) S.box(0.03, 1.4 + j * 0.62, s * (l / 2 - (j % 2 ? 0.22 : 0.32)), 0.1, 0.5, j % 2 ? 0.44 : 0.64, 0xe0d0a8, CUT, 'k'); for (const y of [1.6, 4.6, 7.2]) win(S, 0, y, 0, 2, 1.75, { cols: 3, rows: 2, frame: green, trim: 0xe0d0a8, head: 0.24, lit: rnd(i + y) > 0.4 }); }
    }); const p = H.p; stand(p, { q: [[-341.6, -3114.4], [-341.4, -3103.4], [-334.2, -3103.6], [-334.4, -3114.6]], y: H.T, seat: 0xa9afb0, stairs: [0.06, 0.94], lift: 0.6 }); edgeOf(p, [[-345.81, -3116.12], [-345.62, -3101.33]]); iron(p.draw, -0.2, -7.2, 7.2, h, 0.6, IRON, 0.24); words(p, 'DOWN THE LINE', 0.09, h + 0.25, 0.4, 5.6, 0.7, '#f4f2ea', '#2a5aa0'); p.draw.box(0, h + 0.25, 0.4, 0.12, 0.76, 5.7, 0x2a5aa0, 0); }
  lot(k);
  // 3637: red brick with stripes of stone, a bay at its right, a brick porch, and the board that counts the years.
  { const wall = 0xa9543f, h = 11.3, H = house(k, { ring: [[-345.71, -3147.67], [-344.66, -3146.59], [-344.62, -3145.26], [-314.05, -3146.02], [-312.89, -3155.84], [-344.9, -3154.68], [-344.78, -3150.1], [-345.7, -3149.19]], y: 5.7, h, wall, side: 0x9b8676, to: WEST, parapet: 0.9 }, (S, l, i, p) => {
      S.quad([0, -1, l / 2], [0, -1, -l / 2], [0, h, -l / 2], [0, h, l / 2], wall, B); for (const [y, t] of [[1.35, 0.3], [4.2, 0.2], [5.95, 0.24], [7.55, 0.24], [9.55, 0.3]]) S.box(0.04, y, 0, 0.12, t, l + 0.05, LIME, CUT, 'k'); S.box(0.1, h - 0.1, 0, 0.3, 0.26, l + 0.12, 0xb8604a, B, 'k'); for (let j = 0, n = Math.max(2, Math.round(l / 0.42)); j < n; j++) S.box(0.07, 10.25, -l / 2 + (l * (j + 0.5)) / n, 0.18, 0.5, 0.2, 0xb8604a, B, 'k'); S.box(0.08, 10.6, 0, 0.2, 0.2, l + 0.08, 0xb8604a, B, 'k');
      if (l < 1.45 && i === 1) { return; } if (l < 2) { for (const y of [2, 4.75, 7.75]) sash(S, y, 0, Math.min(0.95, l - 0.4), 1.6, i + y); return; }
      for (const y of [4.75, 7.75]) for (const z of [1.15, -1.15]) sash(S, y, z, 1.05, 1.65, y + z); // the flat part, with the porch in front of it
      const d = 1.9; win(S, 0, 1.45, -1.1, 1.2, 2.25, { cols: 1, rows: 1, frame: DARK, sill: false, lit: true }); win(S, 0, 1.75, 1.05, 1.5, 1.8, { cols: 2, rows: 1, frame: DARK, trim: LIME, lit: true }); S.box(d / 2, 0.6, 0, d, 1.5, l - 0.3, wall, B, 'kb'); S.box(d / 2, 1.38, 0, d + 0.1, 0.12, l - 0.2, LIME, CUT, 'k'); for (const s of [1, -1]) { S.box(d - 0.3, 2.7, s * (l / 2 - 0.45), 0.6, 2.6, 0.6, wall, B, 'tb'); p.bump(d - 0.6, d, s * (l / 2 - 0.45) - 0.3, s * (l / 2 - 0.45) + 0.3, 1, 4); }
      S.box(d / 2, 4.2, 0, d + 0.1, 0.5, l - 0.2, wall, B, 'k'); S.box(d / 2, 4.5, 0, d + 0.2, 0.12, l - 0.1, LIME, CUT, 'k'); iron(S, d - 0.1, -l / 2 + 0.2, l / 2 - 0.2, 4.55, 0.95); p.bump(0, d, -l / 2 + 0.15, l / 2 - 0.15, -0.5, 1.4); for (const s of [1, -1]) S.beam([0, 5.5, s * (l / 2 - 0.2)], [d - 0.1, 5.5, s * (l / 2 - 0.2)], 0.05, IRON);
      stoop(p, S, -1.1, 1.6, 1.3, LIME, d);
    }); deck(H, [[-344, -3154.2], [-343.8, -3146], [-331, -3146.3], [-331.2, -3154.6]], 'WRIGLEY ROOFTOPS', 2);
    const p = H.p; edgeOf(p, [[-344.9, -3154.68], [-344.62, -3145.26]]); p.board(2, 0.95, (c, W, Hh) => { box(c, 0, 0, W, Hh, '#1e3f86'); write(c, 'EAMUS', W / 2, Hh * 0.28, W * 0.86, Hh * 0.36, '#f4f2ea', { lit: true }); write(c, 'CATULI!', W / 2, Hh * 0.72, W * 0.86, Hh * 0.36, '#f4f2ea', { lit: true }); }, 1.47, h + 0.25, 1.6, { on: true, px: 100 }); words(p, 'AC061010', 1.47, h + 0.3, -1.5, 3, 0.62, '#f4f2ea', '#1e3f86'); for (const [z, w, t, e] of [[1.6, 2.1, 1.05, 0.25], [-1.5, 3.1, 0.72, 0.3]]) { p.draw.box(1.4, h + e, z, 0.1, t, w, 0x1e3f86); for (const u of [w * 0.4, -w * 0.4]) p.draw.beam([1.35, h + e, z + u], [-0.2, h + 0.1, z + u], 0.06, IRON); } }
  // 3639: tan brick, round windows in pairs, a stone balustrade.
  { const wall = 0xcaa266, stone = 0xd9c69c, h = 11, H = house(k, { ring: [[-345.77, -3158.94], [-345.63, -3157.11], [-344.88, -3156.19], [-314.58, -3156.86], [-314.66, -3164.87], [-345.24, -3164.11], [-345.15, -3160.01]], y: 5.6, h, wall, side: 0x9f8a72, to: WEST, parapet: 0.3, coping: stone }, (S, l, i, p) => {
      S.quad([0, -1, l / 2], [0, -1, -l / 2], [0, h, -l / 2], [0, h, l / 2], wall, B); S.box(0.04, 0.7, 0, 0.12, 1.4, l + 0.04, stone, CUT, 'k'); for (const y of [4.2, 7]) S.box(0.04, y, 0, 0.12, 0.2, l + 0.04, stone, CUT, 'k'); S.box(0.03, 10.35, 0, 0.1, 0.9, l + 0.04, stone, CUT, 'k'); S.box(0.16, 10.85, 0, 0.42, 0.24, l + 0.2, stone, CUT, 'k');
      { const n = Math.max(2, Math.round(l / 0.3)); for (let j = 0; j < n; j++) S.box(0.05, h + 0.42, -l / 2 + (l * (j + 0.5)) / n, 0.14, 0.62, 0.13, stone, CUT, 'tb'); S.box(0.05, h + 0.08, 0, 0.28, 0.12, l + 0.06, stone, CUT, 'k'); S.box(0.05, h + 0.78, 0, 0.3, 0.14, l + 0.06, stone, CUT); }
      const o = { arch: true, surround: 0.16, trim: stone, frame: DARK, cols: 1, rows: 2 }; if (l < 3) { for (const y of [1.9, 4.9]) sash(S, y, 0, Math.min(1, l - 0.4), 1.7, i + y, { trim: stone }); win(S, 0, 7.5, 0, Math.min(1, l - 0.45), 2.2, { ...o, lit: true }); return; }
      for (const s of [1, -1]) { win(S, 0, 7.4, s * 0.62, 0.95, 2, { ...o, lit: s > 0 }); sash(S, 4.9, s * 0.75, 1, 1.75, s + 4, { trim: stone }); } for (let j = 0; j < 8; j++) { const a = (Math.PI * j) / 8, b = (Math.PI * (j + 1)) / 8, P = (t: number, e: number) => [0.09, 8.55 + Math.sin(t) * e, Math.cos(t) * e]; S.quad(P(a, 1.42), P(a, 1.62), P(b, 1.62), P(b, 1.42), stone, CUT); }
      win(S, 0, 1.45, -1, 1.15, 2.3, { cols: 1, rows: 1, frame: DARK, sill: false, surround: 0.22, trim: stone, lit: true }); sash(S, 1.9, 0.95, 1.2, 1.7, 11, { trim: stone }); stoop(p, S, -1, 1.9, 1.4, stone);
    }); deck(H, [[-344.2, -3163.8], [-344, -3157], [-331, -3157.2], [-331.2, -3164]], 'ROOFTOP SEATS', 1); }
  porches(k); greystone(k);
}
/** What the two houses in the middle carry since 2016: a bar under a steel deck, and rows of green seats on top of it. */
function deck(H: { p: Place; T: number }, q: XZ[], name: string, flags: number) {
  const { p, T } = H, S = p.frame().draw, [a, b, c, d] = mine(p, q), y = T + 3.4, steel = 0x3c4a46;
  for (const [u, v] of [[a, d], [b, c]]) for (const f of [0, 0.33, 0.66, 1]) { const x = u[0] + (v[0] - u[0]) * f, z = u[1] + (v[1] - u[1]) * f; S.box(x, (T + y) / 2, z, 0.24, y - T, 0.24, steel, 0, 'tb'); p.post(x, z, 0.17, T, y); }
  flat(S, [a, b, c, d], y + 0.2, 0x8d9290, M.CORRUGATED); S.quad([a[0], y - 0.12, a[1]], [d[0], y - 0.12, d[1]], [c[0], y - 0.12, c[1]], [b[0], y - 0.12, b[1]], 0x555c59, M.CORRUGATED); walls(S, [a, b, c, d], y - 0.14, y + 0.22, steel); p.block([a, b, c, d], y - 0.12, y + 0.2);
  // The bar: a counter with stools, lamps under the deck, a back wall of folding doors.
  { const m = (f: number, g: number): XZ => { const s = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], e = [d[0] + (c[0] - d[0]) * f, d[1] + (c[1] - d[1]) * f]; return [s[0] + (e[0] - s[0]) * g, s[1] + (e[1] - s[1]) * g]; }; for (const g of [0.12, 0.34]) for (const f of [0.25, 0.75]) { const [x, z] = m(f, g); S.box(x, T + 1.02, z, 0.7, 0.08, 1.8, 0x6d4f38, M.BOARDS); for (const e of [0.7, -0.7]) { S.box(x, T + 0.5, z + e, 0.08, 1, 0.08, IRON, 0, 'tb'); for (const s of [0.6, -0.6]) S.cyl(x + s, z + e * 0.6, T, T + 0.72, 0.03, 0.17, 7, IRON); } S.box(x, y - 0.18, z, 0.5, 0.08, 0.5, 0xffe2ae, M.LIT); }
    const [u, v] = [m(0.04, 0.55), m(0.96, 0.55)]; p.frame((u[0] + v[0]) / 2, 0, (u[1] + v[1]) / 2, Math.atan2(-(v[0] - u[0]), -(v[1] - u[1]))); const l = Math.hypot(v[0] - u[0], v[1] - u[1]); S.quad([0, T, l / 2], [0, T, -l / 2], [0, y - 0.1, -l / 2], [0, y - 0.1, l / 2], 0x5c5148, M.BOARDS); win(S, 0, T + 0.1, 0, l - 1.2, 2.5, { cols: 6, rows: 1, frame: DARK, sill: false, lit: true }); }
  const W = edgeOf(p, q); S.box(0.1, y + 0.32, 0, 0.14, 0.95, W, 0x21473a); words(p, name, 0.2, y + 0.32, 0, W - 0.4, 0.75, '#f3f1e8', '#21473a'); iron(S, 0.02, -W / 2, W / 2, y + 0.75, 0.85, 0x8f9a98, 0.6); iron(S, 0, -W / 2, W / 2, T, 1.1, 0x5f6b68, 0.4); p.frame();
  const near = (f: number): XZ => { const g = f; return [q[0][0] + (q[3][0] - q[0][0]) * g, q[0][1] + (q[3][1] - q[0][1]) * g]; }, far_ = (f: number): XZ => [q[1][0] + (q[2][0] - q[1][0]) * f, q[1][1] + (q[2][1] - q[1][1]) * f]; const s = stand(p, { q: [near(0.18), far_(0.18), far_(0.86), near(0.86)], y: y + 0.2, seat: 0x23493a, backs: true, stairs: [0.5], lift: 0.15, steel: 0x5f6b68 });
  for (let i = 0; i < flags; i++) { const e = s.P(i ? 0.95 : 0.05, 1, 0), t = s.top + 4.2; S.beam([e[0], y, e[2]], [e[0], t, e[2]], 0.07, 0xd9dcda); p.thin.quad([e[0], t - 1, e[2]], [e[0] + 0.3, t - 1.1, e[2] - 1.4], [e[0] + 0.3, t - 0.15, e[2] - 1.4], [e[0], t - 0.05, e[2]], i ? 0xf2f0e8 : 0x2a5aa0, M.FABRIC); }
}
/** 3643 and 3645, 1920: brown brick, sun porches under tiled roofs left and right, a curved gable between them, aluminium benches on top. */
function porches(k: Kit) {
  const wall = 0x7a3f33, tile = 0x99472f, stone = 0xd6c6a4, h = 11.2, H = house(k, { ring: [[-348.19, -3180.76], [-348.07, -3176.49], [-345.48, -3176.62], [-345.39, -3168.69], [-347.83, -3168.72], [-347.86, -3164.45], [-320.22, -3165.12], [-320.33, -3181.1]], y: 5.5, h, wall, side: 0x8d5a48, to: WEST, parapet: 0.5, coping: stone }, (S, l, i, p) => {
    if (i === 2) { // the middle, with the gable that curves
      S.quad([0, -1, l / 2], [0, -1, -l / 2], [0, h, -l / 2], [0, h, l / 2], wall, B); const N = 10, top = (t: number) => h + 0.25 + 1.35 * Math.pow(Math.cos((t * Math.PI) / 2), 0.55); for (let j = 0; j < N; j++) { const t0 = -1 + (2 * j) / N, t1 = -1 + (2 * (j + 1)) / N, w = 2.5, Q = (x: number) => { S.quad([x, h - 0.1, t1 * w], [x, h - 0.1, t0 * w], [x, top(t0), t0 * w], [x, top(t1), t1 * w], wall, B); }; Q(0.02); Q(-0.28); S.beam([-0.13, top(t0) + 0.04, t0 * w], [-0.13, top(t1) + 0.04, t1 * w], 0.34, stone, CUT); }
      for (const [z, y] of [[-1, 11.6], [1, 11.6], [-1.4, 9.7], [1.4, 9.7]]) S.box(0.03, y, z, 0.08, 0.26, 0.26, stone, CUT, 'k'); win(S, 0, 9.75, 0, 1.7, 0.9, { arch: true, cols: 3, rows: 1, surround: 0.18, trim: stone, frame: DARK, lit: true });
      for (const y of [4.3, 7.2]) for (const z of [-2.6, -0.8, 0.8, 2.6]) sash(S, y, z, Math.abs(z) > 1 ? 1.15 : 0.8, 1.7, y + z, { trim: stone }); win(S, 0, 0.4, 0, 1.6, 2.4, { cols: 2, rows: 1, frame: DARK, sill: false, surround: 0.35, trim: stone, lit: true }); S.box(0.5, 3.2, 0, 1, 0.24, 2.9, stone, CUT, 'k'); for (const z of [-2.5, 2.5]) sash(S, 1.2, z, 1.2, 1.7, z, { trim: stone }); stoop(p, S, 0, 2.2, 0.4, stone); return;
    }
    const lv = [1, 4.2, 7.3]; pierced(S, l, -1, 9.8, wall, B, lv.map((y) => ({ z: [-l / 2 + 0.55, l / 2 - 0.55] as [number, number], y: [y, y + 1.85] as [number, number], d: 1.2, inner: 0x4a2a24, back: (x: number) => win(S, x, y + 0.02, 0, l - 1.4, 1.7, { cols: 4, rows: 1, frame: DARK, sill: false, lit: rnd(i + y) > 0.4 }) })));
    for (const y of lv) S.box(0.08, y - 0.06, 0, 0.26, 0.16, l + 0.06, stone, CUT, 'k'); for (const s of [1, -1]) S.box(0.06, 8.9, s * (l / 2 - 0.28), 0.18, 0.5, 0.62, stone, CUT, 'k'); S.quad([0, 9.8, l / 2], [0, 9.8, -l / 2], [0, h, -l / 2], [0, h, l / 2], wall, B);
  });
  const p = H.p, r = H.r, S = p.frame().draw; for (const [a, b] of [[0, 1], [4, 5]]) { // tiled roofs, hipped to three sides
    const x = Math.min(r[a][0], r[b][0]), z0 = Math.min(r[a][1], r[b][1]), z1 = Math.max(r[a][1], r[b][1]), o = 0.75, d = 3.2, e = 9.75, t = 11.35, m = (z0 + z1) / 2, A = [x - o, e, z1 + o], Z = [x - o, e, z0 - o], R0 = [x + 1.6, t, m], R1 = [x + d, t, m], F = [x + d, e, z1 + o], K = [x + d, e, z0 - o];
    S.quad(A, Z, R0, R0, tile, M.TILE); S.quad(F, A, R0, R1, tile, M.TILE); S.quad(Z, K, R1, R0, tile, M.TILE); S.quad(A, F, K, Z, 0x5c3a2e, 0); for (const [u, v] of [[A, Z], [F, A], [Z, K]]) S.beam(u, v, 0.16, 0x4d3028); for (const u of [A, Z]) S.beam(u, R0, 0.13, 0xb56a4c); }
  const q: XZ[] = [[-344.6, -3180.2], [-344.4, -3165.6], [-343, -3165.7], [-343.2, -3180.3]]; stand(p, { q: [[-342.4, -3179.4], [-342.2, -3166.2], [-334.4, -3166.4], [-334.6, -3179.6]], y: H.T, seat: 0xb9bfc0, stairs: [0.08, 0.92], lift: 1.7 });
  const W = edgeOf(p, q), D = p.draw, y = H.T; D.box(-0.75, y + 1.62, 0, 1.6, 0.14, W, 0x9ea4a5, M.CORRUGATED); for (const s of [1, -1]) D.box(-0.75, y + 0.9, s * (W / 2 - 1), 1.5, 1.5, 2, 0xe8e5dc, M.BOARDS, 'b'); for (let i = 0; i <= 6; i++) D.box(-0.1, y + 0.8, -W / 2 + (W * i) / 6, 0.1, 1.6, 0.1, SILVER, 0, 'tb'); iron(D, 0, -W / 2, W / 2, y + 1.68, 1.05, SILVER, 0.3); words(p, 'WRIGLEYVILLE ROOFTOPS', 0.05, y + 2.25, 0, 6.6, 0.62, '#f2f0dc', '#3d7a3a'); D.box(0, y + 2.25, 0, 0.06, 0.66, 6.7, 0x3d7a3a);
  p.block(mine(p, q), y + 1.5, y + 1.69);
}
/** 3649, 1906: a front of rough grey stone with a square bay, and a plain wooden deck on the roof. */
function greystone(k: Kit) {
  const stone = 0xb9b4a6, pale = 0xcfcabb, h = 10.8, H = house(k, { ring: [[-346.95, -3183.19], [-345.43, -3183.18], [-345.43, -3182.71], [-323.49, -3183.15], [-321.6, -3189.38], [-345.68, -3189.73], [-345.55, -3186.68], [-346.93, -3186.69]], y: 5.4, h, wall: stone, side: 0x9b8676, code: M.ROCK, to: WEST, parapet: 0.7, coping: pale }, (S, l, i, p) => {
    S.quad([0, -1, l / 2], [0, -1, -l / 2], [0, h, -l / 2], [0, h, l / 2], stone, M.ROCK); if (l < 1) return; for (const y of [1.3, 4.3, 7.4]) S.box(0.05, y, 0, 0.18, 0.24, l + 0.06, pale, CUT, 'k'); S.box(0.16, 10.2, 0, 0.46, 0.34, l + 0.24, pale, CUT, 'k'); S.box(0.06, 9.9, 0, 0.2, 0.3, l + 0.1, pale, CUT, 'k');
    if (i === 7) { for (const y of [1.9, 4.9, 7.9]) for (const z of [0.75, -0.75]) sash(S, y, z, 1.05, 1.75, y + z, { trim: pale, head: 0.32 }); return; }
    for (const y of [4.9, 7.9]) sash(S, y, 0, 1.05, 1.75, y, { trim: pale, head: 0.32 }); win(S, 0, 1.4, 0, 1.2, 2.3, { cols: 1, rows: 1, frame: 0x3b2a22, glass: 0x50372a, sill: false, surround: 0.24, trim: pale, lit: true }); stoop(p, S, 0, 1.8, 1.35, pale);
  });
  const p = H.p, q: XZ[] = [[-344.6, -3189.2], [-344.5, -3183.6], [-333, -3183.7], [-333.2, -3189.3]], S = p.frame().draw, d = mine(p, q), T = H.T; flat(S, d, T + 0.25, 0x8a6a4a, M.BOARDS); walls(S, d, T, T + 0.25, 0x6d523a, M.BOARDS); p.block(d, T, T + 0.25); for (let i = 0; i < 4; i++) { const [ax, az, bx, bz] = edge(d, i); if (i !== 2) p.rail(ax, T + 0.25, az, bx, T + 0.25, bz, 1.05, 0x4c4a46); }
  for (const f of [0.25, 0.65]) { const x = d[0][0] + (d[3][0] - d[0][0]) * f, z = (d[0][1] + d[1][1]) / 2, y = T + 0.25; S.cyl(x, z, y, y + 0.72, 0.05, 0.05, 6, IRON); S.cyl(x, z, y + 0.7, y + 0.76, 0.55, 0.55, 12, 0x6d4f38); S.beam([x, y + 0.7, z], [x, y + 2.5, z], 0.05, 0xd9d2c0); S.cyl(x, z, y + 2.1, y + 2.65, 1.35, 0.05, 8, f < 0.5 ? 0x2a5aa0 : 0xb03a34, M.FABRIC, false); for (const a of [0.6, 2.7, 4.8]) S.box(x + Math.cos(a) * 0.95, y + 0.25, z + Math.sin(a) * 0.95, 0.42, 0.5, 0.42, 0x3c4247, 0, 'b'); }
}
/** 3627 to 3633: three old houses stood here until the wreckers came. A fence with green cloth, its gate open, and a board. */
function lot(k: Kit) {
  const p = k.at(-345.1, -3131.3), S = p.draw, T = p.thin, h = 2.3, z0 = -14, z1 = 13.8, gate: XZ = [3.4, 7.4], posts: number[] = []; for (let z = z0; z < z1 - 0.1; z += (z1 - z0) / 11) posts.push(z); posts.push(z1, gate[0], gate[1]); posts.sort((a, b) => a - b);
  const at = (x: number, z: number, e: number) => [x, p.under(x, z) + e, z];
  posts.forEach((z, i) => { S.beam(at(0, z, -0.2), at(0, z, h + 0.1), 0.07, 0x8b9296); const n = posts[i + 1]; if (n === undefined || (z >= gate[0] - 0.01 && n <= gate[1] + 0.01)) return; S.beam(at(0, z, h), at(0, n, h), 0.045, 0x8b9296); T.quad(at(0.02, z, 0.08), at(0.02, n, 0.08), at(0.02, n, h - 0.05), at(0.02, z, h - 0.05), 0x2f5b45, M.FABRIC); p.fence(0, z, 0, n, -0.5, h); });
  for (const [z, s] of [[gate[0], 1], [gate[1], -1]] as const) { const b = at(1.9, z + s * 0.35, 0); S.beam(at(0, z, h), [b[0], b[1] + h, b[2]], 0.05, 0x8b9296); S.beam([b[0], b[1], b[2]], [b[0], b[1] + h, b[2]], 0.05, 0x8b9296); T.quad(at(0, z, 0.1), [b[0], b[1] + 0.1, b[2]], [b[0], b[1] + h, b[2]], at(0, z, h), 0x9aa3a6, M.CHAINLINK); p.fence(0, z, b[0], b[2], -0.5, h); }
  { const z = -5, y = p.under(0, z) + 1.35; S.box(-0.06, y, z, 0.06, 1.5, 3, 0xe9e6dd); p.board(2.9, 1.4, (c, W, H) => { box(c, 0, 0, W, H, '#f1ede2'); box(c, 0, 0, W, H * 0.24, '#2f5b45'); write(c, '3627 TO 3633 NORTH SHEFFIELD', W / 2, H * 0.12, W * 0.9, H * 0.13, '#f1ede2'); write(c, 'THREE OLD HOUSES STOOD HERE.', W / 2, H * 0.42, W * 0.88, H * 0.14, '#2b2824'); write(c, 'FIVE STOREYS OF APARTMENTS', W / 2, H * 0.62, W * 0.88, H * 0.14, '#2b2824'); write(c, 'WILL. NO SEATS ON THE ROOF.', W / 2, H * 0.82, W * 0.88, H * 0.14, '#2b2824'); }, -0.1, y, z, { a: Math.PI, px: 130 }); }
  // What is left: heaps of brick, a stack of pipes, a small digger.
  for (const [x, z, r] of [[9, -8, 1.7], [11.5, -5.8, 1.2], [21, 4, 2]]) { const g = p.under(x, z); S.ball(x, g - 0.1, z, r, r * 0.5, r * 0.9, 8, 0x8a5f49, M.ROCK, 0); for (let i = 0; i < 9; i++) { const a = i * 2.4, e = r * (0.5 + 0.55 * ((i * 0.37) % 1)); S.box(x + Math.cos(a) * e, g + 0.08 + (r - e) * 0.32, z + Math.sin(a) * e, 0.34, 0.16, 0.2, i % 3 ? 0xa0553f : 0xc9bb9d, 0, 'b'); } p.post(x, z, r * 0.75, g - 0.5, g + r * 0.4); }
  for (let i = 0; i < 5; i++) { const g = p.under(16, 9); S.tube([[14, g + 0.22 + (i > 2 ? 0.36 : 0), 9 + (i > 2 ? i - 3 + 0.5 : i) * 0.42], [19, g + 0.22 + (i > 2 ? 0.36 : 0), 9 + (i > 2 ? i - 3 + 0.5 : i) * 0.42]], [0.2, 0.2], 9, 0x3d6f8d); }
  digger(p, 13, 1.5);
}
function digger(p: Place, x: number, z: number) {
  const y = p.under(x, z), S = p.frame(x, y, z, 2.4).draw, body = 0xe0a62a, dark = 0x2c2c2a; for (const s of [1, -1]) { S.box(0, 0.36, s * 0.85, 2.7, 0.62, 0.46, dark); for (const e of [1.2, -1.2]) S.box(e, 0.36, s * 0.85, 0.36, 0.44, 0.5, 0x45443f); } S.box(0, 0.75, 0, 1.6, 0.3, 1.5, dark); S.box(-0.35, 1.35, 0, 2.2, 0.9, 1.9, body); S.box(0.35, 2, 0.5, 1.1, 1.4, 0.85, body); S.box(0.37, 2.15, 0.5, 1.16, 0.85, 0.7, 0x2c353b, G); S.box(0.35, 2.74, 0.5, 1.25, 0.08, 0.95, dark);
  for (const [a, b, w] of [[[0.7, 1.5, -0.35], [2.3, 3.4, -0.35], 0.3], [[2.3, 3.4, -0.35], [3.9, 1.9, -0.35], 0.24]] as [number[], number[], number][]) S.beam(a, b, w, body); S.beam([1.1, 1.9, -0.35], [2, 2.7, -0.35], 0.12, 0xb9bfc0); S.box(3.85, 1.35, -0.35, 0.6, 0.8, 0.9, dark); for (const e of [-0.3, 0, 0.3]) S.box(3.65, 0.9, -0.35 + e, 0.12, 0.2, 0.1, 0x8b9296); p.bump(-1.5, 1.4, -1.1, 1.1, -0.3, 2.7); p.frame();
}
