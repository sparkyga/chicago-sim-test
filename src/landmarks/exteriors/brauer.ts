import * as THREE from 'three';
import { M, PROP } from '../../game/art';
import { geometry } from '../../render/models';
import { Shape } from '../../world/build/shape';
import { along, own, pane, skin } from './house';
import { box, lamplight, warm, write, type Draw, type Kit, type Place } from './kit';
import { Meadow } from './meadow';
import { blooms, lectern, party, plankBench } from './outdoors';
import { pipes } from './passerelle';
import { flat, pitched, walls, type XZ } from './roofs';

/** Café Brauer, 1908, by Dwight Perkins: a hall with cut corners under one big hipped roof of green tile, a skylight on its ridge, and two
 *  arms that reach round the terrace on the pond. The arms are open below, so that the paths of the park lead through, and carry galleries. */

const REFECTORY: XZ[] = [[1314.7, 104.2], [1323.7, 106.5], [1322.9, 110.7], [1328.8, 112.3], [1329.1, 118.5], [1330.8, 123.4], [1328.2, 125.1], [1333.9, 134.5], [1346, 127.3], [1340.5, 118.4], [1337.5, 119.5], [1336.7, 114.6], [1343.8, 110.4], [1348.1, 92.4], [1344.2, 84.6], [1347, 80.4], [1349.1, 83.5], [1358.1, 78.7], [1351.4, 65.9], [1341.9, 71], [1343.2, 74.4], [1339.2, 77.2], [1336.1, 82.7], [1330.4, 81.5], [1329.1, 85.7], [1319.9, 83.5]];
/** The terrace along the water, south to north. */
const EDGE: XZ[] = [[1356.6, 133.8], [1355.38, 131.28], [1353.57, 123.98], [1352.99, 115.76], [1353.61, 108.29], [1354.74, 102.69], [1356.69, 96.65], [1359.81, 89.99], [1363.07, 84.94], [1370.1, 76.6]];

const BR = 0xaa6e5f, TERRA = 0xc17a60, LIME = 0xcfc4ae, SAGE = 0x87917a, LEAF = 0x5b7a64, TILE = 0x7c927f, GUT = 0x5d443c, SOFFIT = 0xc9bba5, SEA = 0x66ad90, WOOD = 0xcda779, DARK = 0x33302b, CLOTH = 0x24533f;
/** Heights over the street: eaves and ridge of the hall, floor of the galleries, their parapet, their eaves. The terrace lies a metre lower. */
const EAVES = 8.6, RIDGE = 13.2, FLOOR = 3.2, CAP = 4.1, LOW = 7.2;
/** Middle of the frieze under the eaves. */
const FR = EAVES - 1.14;
type P3 = [number, number, number];
const B = M.BRICK, CUT = M.CONCRETE;

// ------------------------------------------------------------- artwork ----
/** Dark bricks in light mortar. */
const bond = (q: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, u: number, dark = '#55423d', light = '#c9bba4') => { box(q, x, y, w, h, light); for (let j = 0; j * u < h; j++) for (let i = -1; i * u * 3 < w; i++) { const a = Math.max(x, x + i * u * 3 + (j % 2 ? u * 1.5 : 0)), b = Math.min(x + w, x + i * u * 3 + (j % 2 ? u * 1.5 : 0) + u * 2.7); if (b > a) box(q, a, y + j * u, b - a, Math.min(u * 0.74, h - j * u), dark); } };
/** One figure of the frieze: a cross of red bricks round a green tile. */
const figure = (q: CanvasRenderingContext2D, x: number, y: number, s: number, turned: boolean) => {
  const e = s / 7; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { const a = Math.abs(i), b = Math.abs(j); if ((Math.max(a, b) === 2 && a + b < 4) || (a + b === 3 && Math.max(a, b) === 3)) box(q, x + (i - 0.5) * e, y + (j - 0.5) * e, e * 1.02, e * 1.02, '#a4533e'); }
  q.save(); q.translate(x, y); if (turned) q.rotate(Math.PI / 4); box(q, -e * 1.05, -e * 1.05, e * 2.1, e * 2.1, '#4c9a84'); q.restore();
};
/** Course of terracotta with its teeth, along the foot of a frieze. */
const course = (q: CanvasRenderingContext2D, w: number, h: number) => { const t = h * 0.14; box(q, 0, h - t, w, t, '#b0644c'); box(q, 0, h - t, w, t * 0.16, '#d08a6c'); for (let i = 0, n = Math.round(w / (h * 0.16)); i < n; i++) box(q, (w * (i + 0.25)) / n, h - t * 0.5, (w * 0.4) / n, t * 0.5, '#7b3f31'); };
const frieze: Draw = (q, w, h) => { bond(q, 0, 0, w, h, h * 0.052); const y = h * 0.43; box(q, w * 0.07, h * 0.14, w * 0.86, h * 0.58, '#6b625c'); for (let i = 0; i < 5; i++) figure(q, w * (0.165 + i * 0.1675), y, h * 0.6, i % 2 === 0); course(q, w, h); };
/** Leaded glass in a frame: `cols` are the widths of the lights, `rows` the parts from top to bottom. */
const leaded = (cols: number[], rows: number[], frame = '#86926c', lit = true): Draw => (q, w, h) => {
  box(q, 0, 0, w, h, frame); const cw = cols.reduce((a, b) => a + b), rh = rows.reduce((a, b) => a + b), m = Math.min(w, h) * 0.05; let y = m;
  for (const r of rows) { const H = ((h - m) * r) / rh - m; let x = m; for (const c of cols) { const W = ((w - m) * c) / cw - m; if (lit) lamplight(q, x, y, W, H, '#2e363a'); else box(q, x, y, W, H, '#2e363a'); q.strokeStyle = 'rgba(158,168,136,.95)'; q.lineWidth = Math.max(1.2, m * 0.32); const cx = x + W / 2, d = Math.min(W, H) * 0.3, n = Math.max(1, Math.round(H / W)); q.beginPath(); for (let i = 0; i < n; i++) { const cy = y + (H * (i + 0.5)) / n; q.moveTo(cx, cy - d); q.lineTo(cx + d, cy); q.lineTo(cx, cy + d); q.lineTo(cx - d, cy); q.closePath(); } for (const u of [0.18, 0.82]) { q.moveTo(x + W * u, y); q.lineTo(x + W * u, y + H); } q.stroke(); x += W + m; } y += H + m; }
};
/** Window in the frieze, set in its border of light and dark bricks. */
const high = (n: number): Draw => (q, w, h) => { bond(q, 0, 0, w, h, h * 0.075); const b = h * 0.14; box(q, b * 0.8, b * 0.8, w - b * 1.6, h - b * 1.6, '#4a5146'); q.save(); q.translate(b, b); q.beginPath(); q.rect(0, 0, w - b * 2, h - b * 2); q.clip(); leaded(Array(n).fill(1), [1], '#59624f')(q, w - b * 2, h - b * 2); q.restore(); };
const bayFrieze: Draw = (q, w, h) => { bond(q, 0, 0, w, h, h * 0.052); for (const s of [0.13, 0.87]) figure(q, w * s, h * 0.42, h * 0.62, false); q.save(); q.translate(w * 0.25, h * 0.14); q.beginPath(); q.rect(0, 0, w * 0.5, h * 0.58); q.clip(); leaded([1, 1.6, 1], [1], '#6f7b5c')(q, w * 0.5, h * 0.58); q.restore(); course(q, w, h); };
/** Relief of terracotta over a door: a ring of light tiles round one or two fields. */
const relief = (n: number): Draw => (q, w, h) => {
  const t = Math.min(w, h) * 0.075; box(q, 0, 0, w, h, '#b9694f'); box(q, t, t, w - t * 2, h - t * 1.6, '#7c3f34');
  const s = t * 0.72, dot = (x: number, y: number) => box(q, x, y, s * 0.7, s * 0.7, '#e6ddc8');
  for (const o of [t * 1.35, t * 2.35]) { for (let x = o; x < w - o; x += s * 1.25) dot(x, o); for (let y = o; y < h - t * 0.8; y += s * 1.25) { dot(o, y); dot(w - o - s * 0.7, y); } }
  box(q, t * 3.6, t * 3.6, w - t * 7.2, h - t * 4.2, '#a95f4a'); const W = (w - t * 7.2) / n; for (let i = 0; i < n; i++) { const x = t * 3.6 + W * i; box(q, x + W * 0.14, t * 4.6, W * 0.72, h - t * 6.2, '#96513f'); box(q, x + W / 2 - t * 1.3, t * 5.6, t * 2.6, t * 2.6, '#c07a5e'); box(q, x + W / 2 - t * 0.8, t * 6.1, t * 1.6, t * 1.6, '#dcd3bd'); }
};
/** Point of dark and light bricks that hangs from the head of a pilaster. */
const cone: Draw = (q, w, h) => { q.beginPath(); q.moveTo(0, 0); q.lineTo(w, 0); q.lineTo(w / 2, h); q.closePath(); q.clip(); box(q, 0, 0, w, h, '#4d3b36'); for (let i = 1; i < 9; i++) box(q, (w * i) / 9 - w * 0.018, 0, w * 0.036, h, '#c9bba4'); q.strokeStyle = '#a4533e'; q.lineWidth = w * 0.1; q.stroke(); };
/** Glazed doors: leaves side by side, `side` for the narrow lights next to them. */
const doors = (wood: string, dark: string, side: boolean): Draw => (q, w, h) => { box(q, 0, 0, w, h, wood); const c = side ? [0.55, 1, 1, 0.55] : [1, 1], sum = c.reduce((a, b) => a + b); let x = 0; for (const k of c) { const W = (w * k) / sum, m = w * 0.035; box(q, x, 0, w * 0.008, h, dark); lamplight(q, x + m, h * 0.07, W - m * 2, h * 0.74, '#2b2725'); box(q, x + m, h * 0.9, W - m * 2, h * 0.05, dark); x += W; } if (!side) box(q, w / 2 - w * 0.03, h * 0.46, w * 0.06, h * 0.08, '#d8b56a'); else for (const u of [0.48, 0.52]) box(q, w * u - w * 0.006, h * 0.45, w * 0.012, h * 0.1, '#d8b56a'); };

// -------------------------------------------------------------- roofs ----
/** Hipped roof with tile on top and pale boards and rafters below, along a ridge from a to b. `hip` is the run of its ends. */
function hat(p: Place, a: XZ, b: XZ, half: number, y0: number, y1: number, hip: number, over: number) {
  const D = p.draw, l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, s = (y1 - y0) / half, h = half + over, e = y0 - over * s, P = (d: number, t: number, y: number): P3 => [a[0] + ux * d - uz * t, y, a[1] + uz * d + ux * t];
  const E = [P(-over, h, e), P(l + over, h, e), P(l + over, -h, e), P(-over, -h, e)], r0 = P(hip, 0, y1), r1 = P(l - hip, 0, y1), dn = (q: number[]) => [q[0], q[1] - 0.06, q[2]];
  for (const [q0, q1, q2, q3] of [[E[0], E[1], r1, r0], [E[2], E[3], r0, r1], [E[3], E[0], r0, r0], [E[1], E[2], r1, r1]]) { D.quad(q0, q1, q2, q3, TILE, M.TILE); D.quad(dn(q3), dn(q2), dn(q1), dn(q0), WOOD, M.BOARDS); }
  E.forEach((q, i) => { D.beam([q[0], q[1] - 0.06, q[2]], [E[(i + 1) % 4][0], E[(i + 1) % 4][1] - 0.06, E[(i + 1) % 4][2]], 0.17, GUT); D.beam([q[0], q[1] + 0.03, q[2]], i === 0 || i === 3 ? r0 : r1, 0.15, 0x6d8270); }); D.beam(r0, r1, 0.17, 0x6d8270);
  // Rafters: their pale ends show under the eaves.
  const lo = hip + over; for (let d = -over + 0.5; d < l + over; d += 1.05) { const k = Math.min(1, (d + over) / lo, (l + over - d) / lo), t = h * (1 - k), y = (u: number) => y1 - u * s - 0.13; for (const w of [1, -1]) D.beam(P(d, w * (h - 0.06), y(h - 0.06)), P(d, w * t, y(t)), 0.09, 0xe0c59a); }
  for (let t = -h + 0.6; t < h; t += 1.05) { const k = 1 - Math.abs(t) / h, y = (d: number) => e + ((y1 - e) * d) / lo - 0.13; for (const [o, w] of [[-over, 1], [l + over, -1]]) D.beam(P(o + w * 0.06, t, y(0.06)), P(o + w * lo * k, t, y(lo * k)), 0.09, 0xe0c59a); }
  p.slopes(a, b, half, y0, y1, hip);
}

/** The roof of the hall. Two hipped roofs in one, over the broad part and over the part on the street, cut off flat where the skylight sits. */
function crown(p: Place) {
  const D = p.draw, O = 1.5, T = 10, xs = -14.73 - O, zs = 10.7 + O, xw = -5.2 - O, zo = 15.35 + O, xp = 14.85 + O, c = 17.4 + O, n = [0.73, 0.683], zc = (c - n[0] * xp) / n[1], xc = (c - n[1] * zo) / n[0], e = EAVES, r = RIDGE;
  const tx = xp - T, tz = (c - T - n[0] * tx) / n[1], uz = zo - T, ux = (c - T - n[1] * uz) / n[0], q = (a: XZ[], y: number[]) => { const v = a.map(([x, z], i) => [x, y[i], z]); D.quad(v[0], v[1], v[2], v[3], TILE, M.TILE); };
  q([[xp, zc], [xp, -zc], [tx, -tz], [tx, tz]], [e, e, r, r]); q([[xs, -zs], [xs, zs], [xs + T, zs - T], [xs + T, T - zs]], [e, e, r, r]);
  for (const s of [1, -1]) for (const [a, y] of [
    [[[xc, zo], [xp, zc], [tx, tz], [ux, uz]], [e, e, r, r]], [[[xw, zo], [xc, zo], [ux, uz], [xw + T, uz]], [e, e, r, r]],
    [[[xw, zs], [xw, zo], [xw + T, uz], [xw + T, zs - T]], [e, e, r, r]], [[[xs, zs], [xw, zs], [xw + T, zs - T], [xs + T, zs - T]], [e, e, r, r]]] as [XZ[], number[]][]) { const m = a.map(([x, z]): XZ => [x, z * s]); if (s > 0) q(m, y); else q([m[1], m[0], m[3], m[2]], [y[1], y[0], y[3], y[2]]); }
  flat(D, [[xs + T, T - zs], [xs + T, zs - T], [xw + T, zs - T], [xw + T, uz], [ux, uz], [tx, tz], [tx, -tz], [ux, -uz], [xw + T, -uz], [xw + T, T - zs]].map((v) => v as XZ), r, 0x8c9582);
  // Ridges and hips, the brown gutter, and the pale soffit under it.
  for (const s of [1, -1]) for (const [a, b] of [[[xp, zc], [tx, tz]], [[xc, zo], [ux, uz]], [[xw, zo], [xw + T, uz]], [[xs, zs], [xs + T, zs - T]]] as [XZ, XZ][]) D.beam([a[0], e + 0.04, a[1] * s], [b[0], r + 0.04, b[1] * s], 0.18, 0x6d8270);
  const E: XZ[] = [[xs, -zs], [xs, zs], [xw, zs], [xw, zo], [xc, zo], [xp, zc], [xp, -zc], [xc, -zo], [xw, -zo], [xw, -zs]];
  E.forEach((a, i) => { const b = E[(i + 1) % E.length]; D.beam([a[0], e - 0.12, a[1]], [b[0], e - 0.12, b[1]], 0.3, GUT); }); flat(D, [...E].reverse(), e - 0.24, SOFFIT);
  // A band of copper round the top and the long skylight.
  const cx = (xw + T + tx) / 2, wx = tx - xw - T; D.box(cx, r + 0.12, 0, wx + 0.5, 0.5, uz * 2 + 0.3, 0xb7ad82, 0, 'b'); const g0 = r + 0.36, g1 = r + 1.35, hx = wx / 2 + 0.05, L = uz - 0.05;
  pitched(D, [cx, -L], [cx, L], hx, g0, g1, 0x93c7bb, M.WINDOW, { hipA: 1.7, hipB: 1.7 });
  for (let i = -6; i <= 6; i++) { const z = i * 1.0, t = Math.max(0, Math.abs(z) - (L - 1.7)) / 1.7; for (const s of [1, -1]) D.beam([cx + s * hx, g0 + 0.03, z], [cx + s * hx * t, g1 - (g1 - g0) * t + 0.03, z], 0.06, 0x5d8a7e); } D.beam([cx, g1 + 0.03, -L + 1.7], [cx, g1 + 0.03, L - 1.7], 0.12, 0x5d8a7e); for (const s of [1, -1]) for (const w of [1, -1]) D.beam([cx + w * hx, g0 + 0.03, s * L], [cx, g1 + 0.03, s * (L - 1.7)], 0.1, 0x5d8a7e);
  p.slopes([cx, -zo], [cx, zo], xp - cx, e, r, T); p.slopes([xs, 0], [cx, 0], zs, e, r, T);
}

// ------------------------------------------------------------- furniture ----
/** The white posts of the park with a globe, now and then with a banner. */
export function globe(p: Place, x: number, z: number, banner?: string) {
  const y = p.under(x, z), D = p.draw; D.cyl(x, z, y - 0.2, y + 0.45, 0.25, 0.2, 8, 0xe2dfd4, CUT); D.cyl(x, z, y + 0.45, y + 3.35, 0.13, 0.09, 8, 0xe2dfd4); D.cyl(x, z, y + 3.3, y + 3.5, 0.13, 0.16, 8, 0x5e9d86); D.ball(x, y + 3.76, z, 0.28, 0.28, 0.28, 10, 0xfff3d6, M.LAMP); p.post(x, z, 0.2, y - 0.2, y + 3.9);
  if (banner) { D.beam([x, y + 3.0, z], [x, y + 3.0, z - 0.75], 0.035, DARK); D.beam([x, y + 1.72, z], [x, y + 1.72, z - 0.75], 0.035, DARK); p.board(0.6, 1.2, (q, w, h) => { box(q, 0, 0, w, h, '#7fae3f'); box(q, 0, h * 0.86, w, h * 0.14, '#4f7a2c'); q.save(); q.translate(w / 2, h * 0.43); q.rotate(-Math.PI / 2); write(q, banner, 0, 0, h * 0.72, w * 0.5, '#f7f6ea', { weight: 700 }); q.restore(); }, x, y + 2.36, z - 0.42, { both: true, px: 80, key: `ban${banner}` }); }
}
/** Low shrub: two or three heads of leaves. */
export function shrub(p: Place, x: number, z: number, r: number, color = 0x5d8a3e) { const y = p.under(x, z), D = p.draw; for (const [u, v, k] of [[0, 0, 1], [0.75, 0.3, 0.72], [-0.55, 0.62, 0.66]]) D.ball(x + u * r, y + r * 0.55 * k, z + v * r, r * k, r * 0.85 * k, r * k, 8, color, M.FOLIAGE, -0.6, 1); p.post(x, z, r * 0.6, y - 0.2, y + r); }

// -------------------------------------------------------------- fronts ----
/** Three windows in one frame: a broad one between two narrow ones. */
function triple(D: Shape, x: number, y: number, h: number, w: number, on: boolean, frame = SAGE) { const s = w * 0.23, m = w * 0.46; for (const [z, b, g] of [[w * 0.365, s, 2], [0, m, 4], [-w * 0.365, s, 2]]) pane(D, x, y, z, { w: b, h, trim: frame, lintel: frame, grid: [g, 4], on }); D.box(x + 0.13, y - 0.16, 0, 0.3, 0.2, w + 0.5, LIME, CUT, 'k'); }

function street(k: Kit, y: number) {
  const w = k.wall(1319.9, 83.5, 1314.7, 104.2, y), D = w.draw;
  for (const [z, b] of [[5.3, 0.72], [2.3, 1.25], [-2.3, 1.25], [-5.3, 0.72]]) {
    D.box(0.16, EAVES / 2 - 0.1, z, 0.32, EAVES, b, BR, B, 'kbt'); D.box(0.24, 0.3, z, 0.56, 1.0, b + 0.3, LIME, CUT, 'kb'); D.tube([[0.2, EAVES - 1.2, z], [0.4, EAVES - 0.65, z], [1.35, EAVES - 0.38, z]], [0.14, 0.13, 0.1], 6, GUT, M.BOARDS); w.board(Math.min(0.95, b * 0.9), 1.5, cone, 0.34, FR, z, { px: 60, key: 'cone', cut: true });
  }
  for (const [z, W, n] of [[3.93, 1.95, 1], [0, 3.3, 2], [-3.93, 1.95, 1]] as const) {
    w.board(W - 0.05, 1.3, high(n + 1), 0.05, FR, z, { px: 70, key: `high${n}` }); w.board(W - 0.3, 2.5, relief(n), 0.06, 5.0, z, { px: 64, key: `relief${n}` });
    D.box(0.09, 1.38, z, 0.18, 2.85, W - 0.25, 0xb26c27, 0, 'kb'); w.board(W - 0.45, 2.6, doors('#b8742d', '#7d4a1c', n > 1), 0.19, 1.32, z, { px: 80, key: `door${n}` }); D.box(0.5, 0.0, z, 1.2, 0.12, W + 0.1, LIME, CUT, 'kb');
  }
  for (const s of [1, -1]) w.board(4.7, 1.75, frieze, 0.06, FR, s * 8.15, { px: 60, key: 'frieze' });
  // The canopy of green iron, hung from the wall on four rods.
  D.box(1.15, 2.98, 0, 2.3, 0.16, 13.2, 0x4f8c74); D.box(2.32, 3.02, 0, 0.14, 0.42, 13.4, SEA); D.box(1.24, 3.27, 0, 2.6, 0.09, 13.7, SEA); D.box(2.32, 2.79, 0, 0.24, 0.07, 13.55, SEA); for (const s of [1, -1]) D.box(1.2, 3.02, s * 6.65, 2.3, 0.42, 0.12, SEA); w.block([[0, -6.8], [2.5, -6.8], [2.5, 6.8], [0, 6.8]], 2.78, 3.31);
  for (const z of [6.1, 2.3, -2.3, -6.1]) { D.beam([2.4, 3.3, z], [0.2, 6.1, z * 0.97], 0.075, 0x9ccdb6); D.box(2.36, 3.36, z, 0.3, 0.14, 0.3, SEA); D.tube([[0.12, 1.75, z * 0.95], [0.32, 2.3, z * 0.95], [0.85, 2.7, z * 0.95], [1.7, 2.86, z * 0.95]], [0.1, 0.09, 0.08, 0.06], 6, SEA); }
  for (const z of [4.6, 1.3, -1.3, -4.6]) D.ball(1.75, 2.72, z, 0.13, 0.13, 0.13, 8, 0xffe9bd, M.LAMP);
  w.board(3.6, 0.34, (q, W, H) => { box(q, 0, 0, W, H, '#5fa588'); write(q, 'CAFE BRAUER', W / 2, H / 2, W * 0.94, H * 0.8, '#f6f4ea', { weight: 700, lit: true }); }, 2.395, 3.03, 0, { px: 90 });
  for (const z of [9.4, -9.4]) globe(w, 3.4, z); for (const z of [7.3, -7.3]) shrub(w, 1.1, z, 0.55, 0x4f7f3c);
}

/** One of the cut corners toward the pond. */
function bay(k: Kit, a: XZ, b: XZ, y: number, seed: number) {
  const w = k.wall(a[0], a[1], b[0], b[1], y), D = w.draw, t = w.under(1, 0); triple(D, 0.02, 3.95, 2.45, 3.9, true); triple(D, 0.02, t + 1.0, 2.15, 3.9, seed > 1); w.board(6.8, 1.75, bayFrieze, 0.06, FR, 0, { px: 60, key: 'bayfrieze' }); D.box(0.05, 3.1, 0, 0.1, 0.12, 4.1, TERRA, 0, 'k');
  for (const s of [1, -1]) D.beam([0.12, t, s * 3.75], [0.12, EAVES - 0.3, s * 3.75], 0.13, GUT);
  for (const [x, z, r, c] of [[1.5, 2.4, 0.95, 0x8fae4a], [1.3, 0.4, 0.75, 0x5d8a3e], [1.6, -1.7, 0.9, 0x6f9a45]]) shrub(w, x, z, r, c);
}

/** The side on the pond: three tall windows over a balcony, and an awning over the tables. */
function terrace(k: Kit, y: number) {
  const w = k.wall(1343.8, 110.4, 1348.1, 92.4, y), D = w.draw, T = w.thin, t = w.under(1.5, 0);
  for (const [z, b] of [[4.65, 0.7], [1.93, 1.12], [-1.93, 1.12], [-4.65, 0.7]]) { D.box(0.15, (EAVES + 3.6) / 2, z, 0.3, EAVES - 3.6, b, BR, B, 'kbt'); D.box(0.15, 0.6, z, 0.3, 3.9, b, BR, B, 'kbt'); D.box(0.2, t + 0.25, z, 0.5, 0.7, b + 0.2, LIME, CUT, 'kb'); D.tube([[0.2, EAVES - 1.2, z], [0.4, EAVES - 0.65, z], [1.35, EAVES - 0.38, z]], [0.14, 0.13, 0.1], 6, GUT, M.BOARDS); w.board(Math.min(0.95, b * 0.85), 1.5, cone, 0.32, FR, z, { px: 60, key: 'cone', cut: true }); }
  for (const z of [1.93, -1.93]) for (const h of [5.65, t + 2.35]) { D.box(0.36, h - 0.3, z, 0.12, 0.3, 0.16, 0x4c5a4a); D.ball(0.5, h, z, 0.17, 0.17, 0.17, 9, 0xfff0cf, M.LAMP); }
  for (const [z, W, n] of [[3.35, 1.75, 2], [0, 2.7, 3], [-3.35, 1.75, 2]] as const) { w.board(W, 2.75, leaded(n > 2 ? [1, 1.7, 1] : [1, 1], [1, 2.1]), 0.05, 5.2, z, { px: 64, key: `tall${n}` }); w.board(W, 1.3, high(n), 0.05, FR, z, { px: 70, key: `high${n - 1}` }); }
  for (const s of [1, -1]) w.board(4.1, 1.75, frieze, 0.06, FR, s * 7.12, { px: 60, key: 'frieze' });
  // Balcony with the round stone in its middle.
  D.box(0.62, 3.05, 0, 1.24, 1.3, 12, BR, B, 'kt'); D.box(0.62, 2.42, 0, 1.36, 0.14, 12.12, LIME, CUT, 'k'); D.box(1.1, 3.78, 0, 0.44, 0.22, 12.3, LIME, CUT); for (const s of [1, -1]) D.box(0.55, 3.78, s * 5.9, 1.1, 0.22, 0.44, LIME, CUT, 'k'); D.quad([0, 3.0, 5.9], [1.0, 3.0, 5.9], [1.0, 3.0, -5.9], [0, 3.0, -5.9], 0x9a8f80); D.quad([0.92, 3.0, -5.9], [0.92, 3.0, 5.9], [0.92, 3.7, 5.9], [0.92, 3.7, -5.9], BR, B); w.block([[0, -6], [1.24, -6], [1.24, 6], [0, 6]], 2.35, 3.0); w.block([[0.9, -6], [1.32, -6], [1.32, 6], [0.9, 6]], 3.0, 3.89);
  D.disc(1.27, 3.06, 0, 0.5, 20, 0xd9d0bb); D.disc(1.285, 3.06, 0, 0.4, 20, 0x5d8f7c); D.disc(1.3, 3.06, 0, 0.27, 20, 0x9ec4b2); D.box(1.31, 3.06, 0, 0.02, 0.1, 0.42, 0xd9d0bb); D.box(1.31, 3.06, 0, 0.02, 0.42, 0.1, 0xd9d0bb);
  // Below it two doors and the window of the bar.
  for (const z of [3.35, -3.35]) w.board(1.6, 2.7, doors('#8f9a80', '#56604c', false), 0.05, t + 1.4, z, { px: 70, key: 'gdoor' }); D.box(0.1, t + 1.0, 0, 0.3, 0.12, 2.9, LIME, CUT, 'k'); w.board(2.6, 1.45, (q, W, H) => { box(q, 0, 0, W, H, '#5b6650'); lamplight(q, W * 0.03, H * 0.05, W * 0.94, H * 0.9, '#33302a'); for (let i = 0; i < 9; i++) box(q, W * (0.1 + i * 0.09), H * (0.52 - (i % 3) * 0.05), W * 0.028, H * (0.2 + (i % 3) * 0.05), ['#6f9a5a', '#a8703a', '#c9b98a'][i % 3]); box(q, W * 0.06, H * 0.72, W * 0.88, H * 0.03, '#8a6a44'); }, 0.05, t + 1.85, 0, { px: 70 }); w.board(2.3, 0.3, (q, W, H) => { box(q, 0, 0, W, H, '#6d3a2f'); write(q, 'CAFE BRAUER', W / 2, H / 2, W * 0.9, H * 0.76, '#ecd9a8', { weight: 700, lit: true }); }, 0.06, t + 2.85, 0, { px: 90 });
  // The awning on its frame.
  const X = 3.5, y0 = t + 3.32, y1 = t + 2.92, Z = 8.6; T.quad([0.1, y0, Z], [X, y1, Z], [X, y1, -Z], [0.1, y0, -Z], CLOTH, M.FABRIC); T.quad([X, y1 - 0.26, Z], [X, y1 - 0.26, -Z], [X, y1, -Z], [X, y1, Z], CLOTH, M.FABRIC); for (const s of [Z, -Z]) T.quad([0.1, y1 - 0.26, s], [X, y1 - 0.26, s], [X, y1, s], [0.1, y0, s], CLOTH, M.FABRIC);
  for (let i = 0; i <= 5; i++) { const z = -Z + 0.05 + ((Z * 2 - 0.1) * i) / 5; D.beam([0.1, y0 - 0.05, z], [X, y1 - 0.05, z], 0.055, 0x3c4541); D.beam([X - 0.05, w.under(X, z) - 0.1, z], [X - 0.05, y1, z], 0.06, 0x3c4541); w.post(X - 0.05, z, 0.07, t - 0.4, y1); } D.beam([X - 0.05, y1 - 0.05, -Z], [X - 0.05, y1 - 0.05, Z], 0.055, 0x3c4541);
  for (let i = 0; i < 9; i++) D.ball(2.6, y1 - 0.02, -7.2 + i * 1.8, 0.06, 0.07, 0.06, 6, 0xffe2a6, M.LAMP);
  // Boxes with geraniums along the front, with a way out in the middle.
  for (const z of [-7.6, -5.6, -3.6, 3.6, 5.6, 7.6]) { const h = w.under(4.1, z); w.box(4.1, h + 0.24, z, 0.42, 0.56, 1.7, 0x4b4238, M.BOARDS, 'b'); if (warm()) for (const u of [-0.42, 0.42]) blooms(w, 4.1, h + 0.5, z + u, 0.36, 0.26, [0xd23b2e, 0xe0533f, 0xb92a2a], z * 7 + u * 3 + 60, 5); else D.ball(4.1, h + 0.5, z, 0.18, 0.14, 0.75, 7, 0x4e7a48, M.FOLIAGE, -0.3, 1); }
  if (!warm()) return;
  for (const z of [-7.0, -4.4, 4.4, 7.0]) party(w, 1.95, w.under(1.95, z), z, { chairs: 4, turn: 0.78, cloth: 0xe9e6da, chair: 0x2f5d49 });
  for (const [x, z] of [[6.0, -6.4], [6.2, -2.7], [6.2, 2.9], [5.9, 6.7]]) party(w, x, w.under(x, z), z, { chairs: 3, turn: z, cloth: 0xe9e6da, chair: 0x2f5d49, shade: 0x1f6d50, second: 0x237a5a });
}

// ---------------------------------------------------------------- arms ----
interface Arm { /** Corners of the pavilion; the last side is the one toward the hall. */ pav: number[]; /** Sides of the open link. */ rails: [number, number][]; link: number[]; gate: [number, number]; ridge: [XZ, XZ] }
/** Frame on the wall from a to b, +x out of it, +z back toward a. */
const face = (p: Place, a: XZ, b: XZ) => { p.frame((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))); return Math.hypot(b[0] - a[0], b[1] - a[1]); };

function arm(p: Place, all: XZ[], o: Arm, south: boolean) {
  const D = p.draw, R = o.pav.map((i) => all[i]), foot = -1.6;
  walls(D, R, foot, FLOOR, BR, B); p.block(R, foot, FLOOR); flat(D, R, FLOOR + 0.02, 0x9a5c48, M.TILE);
  const wall = (l: number, z0: number, z1: number, y0: number) => { const z = (z0 + z1) / 2, w = z1 - z0; D.box(-0.17, (y0 + CAP - 0.16) / 2, z, 0.34, CAP - 0.16 - y0, w, BR, B, y0 > 3 ? 'b' : ''); D.box(-0.17, CAP - 0.08, z, 0.58, 0.17, w + (w > l - 0.5 ? 0.24 : 0), LIME, CUT); p.bump(-0.34, 0.05, z0, z1, Math.min(y0, FLOOR), CAP); D.box(0.04, 2.86, z, 0.08, 0.13, w, TERRA, 0, 'k'); D.beam([-0.17, CAP + 0.3, z0], [-0.17, CAP + 0.3, z1], 0.045, DARK); };
  const pier = (z: number, x = -0.3) => { D.box(x, (CAP + LOW) / 2 - 0.1, z, 0.6, LOW - CAP + 0.1, 0.6, BR, B, 'tb'); p.bump(x - 0.3, x + 0.3, z - 0.3, z + 0.3, FLOOR, LOW); };
  R.forEach((a, i) => {
    const l = face(p, a, R[(i + 1) % 4]), h = l / 2;
    if (i < 3) wall(l, -h, h, FLOOR); else { wall(l, h - o.gate[0], h, FLOOR); wall(l, -h, h - o.gate[1], FLOOR); p.bump(-0.5, 0.5, h - o.gate[1], h - o.gate[0], 2.62, FLOOR); } // the last one closes the seam to the link
    for (const z of [h - 0.32, h - 1.75, -h + 1.75, ...(l > 12 && i < 3 ? [1.35, -1.35] : [])]) if (i < 3 || z > h - o.gate[0] || z < h - o.gate[1]) pier(z);
    D.box(-0.3, LOW - 0.16, 0, 0.4, 0.36, l, 0x4b392e, M.BOARDS); D.ball(-0.3, LOW - 0.55, 0, 0.14, 0.16, 0.14, 8, 0xffe6b4, M.LAMP); D.beam([-0.3, LOW - 0.4, 0], [-0.3, LOW - 0.2, 0], 0.03, DARK);
    if (i > 2) return;
    // Below: three windows in green frames; toward the pond on the north side the hatch for ice cream instead.
    const ice = !south && i === 0; if (ice) return; for (const z of l > 12 ? [-3.2, 0, 3.2] : [-1.35, 0, 1.35]) { pane(D, 0.02, 0.55, z, { w: 0.95, h: 1.75, trim: LEAF, lintel: LEAF, grid: [2, 3], on: true }); D.box(0.1, 0.42, z, 0.24, 0.14, 1.3, LIME, CUT, 'k'); }
  });
  // The link: a gallery on posts, with the way through under it.
  p.frame(); const Q = o.link.map((i) => all[i]); flat(D, Q, FLOOR + 0.02, 0x9a5c48, M.TILE); flat(D, [...Q].reverse(), 2.62, 0x7a624c, M.BOARDS); p.block(Q, 2.62, FLOOR);
  for (const [a, b] of o.rails) {
    const l = face(p, all[a], all[b]); wall(l, -l / 2 - 0.25, l / 2 + 0.25, 2.55); D.box(-0.17, LOW - 0.42, 0, 0.3, 0.3, l, 0x4b392e, M.BOARDS);
    for (const z of l > 6 ? [-l / 2 + 0.3, 0] : [-l / 2 + 0.3]) { D.box(-0.17, (CAP + LOW) / 2 - 0.2, z, 0.24, LOW - CAP - 0.2, 0.24, DARK, 0, 'tb'); p.bump(-0.3, -0.04, z - 0.13, z + 0.13, FLOOR, LOW); D.box(-0.25, 0.5, z, 0.6, 4.3, 0.6, BR, B, 'tb'); D.box(-0.25, -0.9, z, 0.74, 1.3, 0.74, LIME, CUT, 'b'); p.bump(-0.56, 0.06, z - 0.31, z + 0.31, foot, 2.62); for (const s of [1, -1]) D.beam([-0.25, 1.75, z + s * 0.28], [-0.25, 2.6, z + s * 1.0], 0.2, 0x4b392e, M.BOARDS); D.ball(-0.5, LOW - 0.75, z + 0.5, 0.11, 0.13, 0.11, 8, 0xffe6b4, M.LAMP); }
    D.ball(-1.4, 2.5, 0, 0.13, 0.13, 0.13, 8, 0xffe6b4, M.LAMP);
  }
  p.frame();
  const [a, b] = o.ridge; hat(p, a, b, 5.45, LOW, LOW + 2.9, 4.7, 1.25);
}
/** Paving under a link, laid on the lie of the ground between its two edges: the map draws none under a building. */
function pave(p: Place, w: XZ[], e: XZ[]) {
  const D = p.draw, n = 4, mix = (a: XZ, b: XZ, t: number): XZ => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], at = (q: XZ): P3 => [q[0], p.under(q[0], q[1]) + 0.025, q[1]];
  for (let i = 0; i + 1 < w.length; i++) for (let j = 0; j < n; j++) for (let m = 0; m < n; m++) { const v = (a: number, b: number) => at(mix(mix(w[i], w[i + 1], a / n), mix(e[i], e[i + 1], a / n), b / n)); D.quad(v(j, m), v(j + 1, m), v(j + 1, m + 1), v(j, m + 1), 0xd3c7b0, M.CONCRETE); }
}

/** Low roof along a link, from the wall of the hall in under the eaves of the pavilion: its two edges, and the ridge between them. */
function lean(p: Place, w: XZ[], e: XZ[], m: XZ[]) {
  const D = p.draw, lo = LOW - 0.35, hi = LOW + 1.0, v = (q: XZ, y: number): P3 => [q[0], y, q[1]];
  for (let i = 0; i + 1 < m.length; i++) {
    for (const s of [w, e]) {
      const q = [v(s[i], lo), v(s[i + 1], lo), v(m[i + 1], hi), v(m[i], hi)], n = (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]) - (q[2][0] - q[0][0]) * (q[1][2] - q[0][2]); if (n > 0) q.reverse();
      const [a, b, c, d] = q, u = (g: P3): P3 => [g[0], g[1] - 0.06, g[2]]; D.quad(a, b, c, d, TILE, M.TILE); D.quad(u(d), u(c), u(b), u(a), WOOD, M.BOARDS); D.beam(v(s[i], lo - 0.05), v(s[i + 1], lo - 0.05), 0.15, GUT);
    }
    D.beam(v(m[i], hi), v(m[i + 1], hi), 0.15, 0x6d8270);
  }
}

// --------------------------------------------------------------- boats ----
/** White pedal boat in the shape of a swan. Bow towards +x. */
function swan() {
  const S = new Shape(), w = 0xf6f4ee, G = M.GLOSS;
  S.tube([[-1.25, 0.1, 0], [-0.9, 0.12, 0], [0, 0.1, 0], [0.8, 0.14, 0], [1.25, 0.22, 0]], [[0.35, 0.2], [0.66, 0.32], [0.78, 0.36], [0.6, 0.32], [0.2, 0.16]], 14, w, G);
  for (const s of [1, -1]) S.tube([[-1.35, 0.72, s * 0.52], [-0.8, 0.62, s * 0.78], [0, 0.45, s * 0.8], [0.65, 0.3, s * 0.6]], [[0.03, 0.08], [0.09, 0.26], [0.1, 0.24], [0.03, 0.08]], 8, w, G);
  S.tube([[0.95, 0.25, 0], [1.25, 0.65, 0], [1.2, 1.15, 0], [1.02, 1.5, 0], [1.12, 1.78, 0], [1.34, 1.8, 0]], [0.2, 0.14, 0.11, 0.1, 0.13, 0.1], 10, w, G);
  S.tube([[1.4, 1.79, 0], [1.68, 1.7, 0]], [0.08, 0.02], 8, 0xe08a2c); S.ball(1.36, 1.83, 0, 0.07, 0.06, 0.12, 8, 0x1c1c1c);
  S.box(-0.35, 0.52, 0, 0.5, 0.1, 1.0, 0x9a7a52, M.BOARDS); S.box(-0.62, 0.78, 0, 0.08, 0.5, 1.0, 0x9a7a52, M.BOARDS);
  return S;
}
/** The plain ones: a green tub on two grey floats, with humps over the wheels. */
function pedalo() {
  const S = new Shape(), g = 0x1f7a5c, G = M.GLOSS;
  for (const s of [1, -1]) { S.tube([[-1.2, 0.08, s * 0.52], [-0.95, 0.06, s * 0.54], [0.8, 0.06, s * 0.54], [1.25, 0.2, s * 0.46]], [[0.18, 0.12], [0.26, 0.2], [0.26, 0.2], [0.08, 0.06]], 8, 0xb9bfc0, G); S.tube([[-0.95, 0.35, s * 0.62], [-0.5, 0.62, s * 0.62], [0.1, 0.66, s * 0.62], [0.55, 0.36, s * 0.62]], [[0.1, 0.05], [0.14, 0.1], [0.14, 0.1], [0.08, 0.05]], 7, g, G); }
  S.box(-0.05, 0.28, 0, 2.0, 0.16, 1.3, g, G); S.box(-0.3, 0.46, 0, 0.5, 0.22, 0.98, 0x2b8d6c, G, 'b'); S.box(-0.62, 0.74, 0, 0.12, 0.62, 1.02, 0x2b8d6c, G); S.box(0.62, 0.44, 0, 0.18, 0.2, 0.5, 0xb9bfc0, G); S.beam([0.4, 0.4, 0], [0.4, 0.78, 0], 0.05, 0xd6d9d8);
  return S;
}
function moor(k: Kit, S: Shape, at: [number, number, number][]) {
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), o = new THREE.InstancedMesh(geometry(S.done()), PROP, at.length);
  at.forEach(([x, z, a], i) => { const y = 3.15; o.setMatrixAt(i, m.compose(new THREE.Vector3(x - k.x, y - k.y, z - k.z), q.setFromAxisAngle(up, a), new THREE.Vector3(1, 1, 1))); k.solids.posts.push({ x, z, r: 0.85, y0: 0, y1: y + 0.8 }); });
  o.castShadow = o.receiveShadow = true; o.computeBoundingSphere(); k.extra.push(o);
}

// ------------------------------------------------------------- the lot ----
export function brauer(k: Kit) {
  const y = k.ground(1318, 95), p = k.at(1331.6, 97.4, Math.atan2(-0.244, 0.97), y), D = p.draw, all = own(p, REFECTORY), hall = [0, 1, 2, 3, 11, 12, 13, 14, 22, 23, 24, 25].map((i) => all[i]);
  skin(p, hall, { h: EAVES, wall: BR, foot: -1.6 });
  along(p, hall, (l, i) => {
    { const t = i === 0 || i > 9 ? 0.5 : i > 3 && i < 7 ? -0.6 : 0.2; D.box(0.05, (t - 1.6) / 2, 0, 0.1, t + 1.6, l + 0.18, LIME, CUT, 'kb'); }
    if (i === 3 || i === 7) { D.box(0.06, FLOOR + 1.3, 0, 0.12, 2.6, 2.1, LEAF, 0, 'k'); for (const s of [1, -1]) D.quad([0.13, FLOOR + 0.15, s * 0.5 + 0.42], [0.13, FLOOR + 0.15, s * 0.5 - 0.42], [0.13, FLOOR + 2.45, s * 0.5 - 0.42], [0.13, FLOOR + 2.45, s * 0.5 + 0.42], 0x2b343b, M.WINDOW); return; }
    if (i === 0 || i === 10) for (const z of [-2.9, 0, 2.9]) { pane(D, 0.02, 5.0, z, { w: 0.9, h: 1.3, trim: SAGE, lintel: LIME, grid: [2, 2], on: !z }); pane(D, 0.02, 1.5, z, { w: 0.9, h: 1.3, trim: SAGE, lintel: LIME, grid: [2, 2] }); }
    if (i === 1 || i === 9 || i === 2 || i === 8) { triple(D, 0.02, 3.95, 2.45, Math.min(3.4, l - 1.4), i % 3 === 2); triple(D, 0.02, 0.7, 2.15, Math.min(3.4, l - 1.4), true); }
  });
  // The frieze on the sides that have no windows of their own under the eaves.
  for (const i of [0, 1, 2, 8, 9, 10]) { const a = hall[i], b = hall[(i + 1) % 12], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])), n = l > 8 ? 2 : 1, c = Math.cos(t), s = Math.sin(t); for (let j = 0; j < n; j++) { const z = -l / 2 + (l * (j + 0.5)) / n; p.board(Math.min(4.7, l / n - 0.15), 1.75, frieze, (a[0] + b[0]) / 2 + c * 0.06 + s * z, FR, (a[1] + b[1]) / 2 - s * 0.06 + c * z, { a: t, px: 60, key: 'frieze' }); } }
  crown(p); street(k, y); terrace(k, y); bay(k, REFECTORY[11], REFECTORY[12], y, 1); bay(k, REFECTORY[13], REFECTORY[14], y, 2); p.frame();
  arm(p, all, { pav: [6, 7, 8, 9], rails: [[3, 4], [4, 5], [10, 11]], link: [3, 4, 5, 10, 11], gate: [3.2, 10.9], ridge: own2(p, [[1331.05, 129.8], [1343.25, 122.85]]) }, true);
  arm(p, all, { pav: [16, 17, 18, 19], rails: [[14, 15], [20, 21], [21, 22]], link: [14, 15, 20, 21, 22], gate: [3.65, 10.65], ridge: own2(p, [[1353.6, 81.1], [1346.65, 68.45]]) }, false);
  lean(p, [[-0.1, 15.3], [1.7, 21.5], [4.6, 26.0], [6.6, 27.5]], [[10.1, 15.5], [11.2, 18.0], [12.4, 20.0], [13.2, 22.6]], [[5.0, 15.4], [6.6, 20.0], [8.6, 22.9], [10.2, 24.6]]);
  lean(p, [[-0.2, -15.3], [1.4, -21.9], [4.6, -25.9], [6.6, -27.6]], [[10.1, -15.5], [11.8, -18.4], [12.2, -20.2], [13.2, -22.4]], [[5.0, -15.4], [6.5, -20.2], [8.4, -23.0], [10.2, -24.6]]);
  pave(p, [all[3], all[4], all[5]], [all[11], [10.2, 17.8], all[10]]); pave(p, [all[22], all[21], all[20]], [all[14], [10, -18], all[15]]);
  // Chimney and ivy on the south pavilion.
  D.box(13.1, 5.4, 32.2, 1.5, 14, 2.1, 0x8a4f43, B, 'b'); D.box(13.1, 12.45, 32.2, 1.8, 0.26, 2.4, LIME, CUT); p.block([[12.35, 31.15], [13.85, 31.15], [13.85, 33.25], [12.35, 33.25]], -1.6, 12.6);
  hatch(k, y); water(k); green(k, p, all);
}
const own2 = (p: Place, r: [XZ, XZ]): [XZ, XZ] => r.map(([x, z]) => { const [u, , v] = p.local(x, 0, z); return [u, v]; }) as [XZ, XZ];

/** Ice cream, sold through a window of the north pavilion. */
function hatch(k: Kit, y: number) {
  const w = k.wall(1349.1, 83.5, 1358.1, 78.7, y), D = w.draw, T = w.thin, t = w.under(1, 0); D.box(0.1, t + 1.95, 0, 0.2, 1.7, 3.7, LEAF, 0, 'k'); D.box(0.3, t + 1.06, 0, 0.6, 0.1, 3.9, LIME, CUT, 'k'); w.block([[0, -1.95], [0.6, -1.95], [0.6, 1.95], [0, 1.95]], t - 0.2, t + 1.1);
  w.board(3.5, 1.5, (q, W, H) => { box(q, 0, 0, W, H, '#5b7a64'); for (let i = 0; i < 3; i++) lamplight(q, W * (0.015 + i * 0.33), H * 0.04, W * 0.31, H * 0.92, '#3a352d'); for (let i = 0; i < 6; i++) { const x = W * (0.39 + (i % 6) * 0.045); box(q, x, H * 0.62, W * 0.03, H * 0.16, '#c79a5a'); q.fillStyle = ['#f3e3c4', '#e8a9b8', '#8a5a3c'][i % 3]; q.beginPath(); q.arc(x + W * 0.015, H * 0.6, W * 0.02, 0, 7); q.fill(); } box(q, W * 0.36, H * 0.78, W * 0.28, H * 0.03, '#a98a5f'); }, 0.21, t + 1.95, 0, { px: 70 });
  const y0 = t + 3.55, y1 = t + 2.95; T.quad([0.05, y0, 2.6], [1.25, y1, 2.6], [1.25, y1, -2.6], [0.05, y0, -2.6], CLOTH, M.FABRIC); for (const s of [2.6, -2.6]) T.quad([0.05, y1 - 0.4, s], [1.25, y1 - 0.4, s], [1.25, y1, s], [0.05, y0, s], CLOTH, M.FABRIC); D.box(1.25, y1 - 0.2, 0, 0.04, 0.42, 5.2, CLOTH, M.FABRIC);
  w.board(4.9, 0.36, (q, W, H) => { box(q, 0, 0, W, H, '#24533f'); write(q, 'ICE CREAM', W / 2, H / 2, W * 0.5, H * 0.82, '#f3eed9', { weight: 700, lit: true }); for (const u of [0.12, 0.88]) write(q, 'PATIO', W * u, H / 2, W * 0.16, H * 0.6, '#cfe0c9', { weight: 600 }); }, 1.275, y1 - 0.2, 0, { px: 80 });
}

/** The edge of the terrace: a curb of stone over the water, a railing, benches, lamps, and the boats at their landing. */
function water(k: Kit) {
  const p = k.at(1360, 100, 0), D = p.draw, pts: { x: number; z: number; y: number; s: number }[] = []; let s = 0;
  for (let i = 0; i + 1 < EDGE.length; i++) { const [a, b] = [EDGE[i], EDGE[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2.4)), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (let j = 0; j < n + (i + 2 === EDGE.length ? 1 : 0); j++) { const x = a[0] + ((b[0] - a[0]) * j) / n, z = a[1] + ((b[1] - a[1]) * j) / n; pts.push({ x: x - 1360, z: z - 100, y: Math.max(3.75, k.ground(x - nx * 0.6, z - nz * 0.6)) + 0.1 - p.y, s: s + (l * j) / n }); } s += l; }
  // Which way the water is: to the right of the line when it is walked north.
  const side = pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z); return [-(b.z - a.z) / l, (b.x - a.x) / l]; }), at = (i: number, o: number, h: number): P3 => [pts[i].x + side[i][0] * o, h, pts[i].z + side[i][1] * o], foot = 2.6 - p.y;
  for (let i = 0; i + 1 < pts.length; i++) { const u = pts[i].y, v = pts[i + 1].y; D.quad(at(i, 0.12, foot), at(i + 1, 0.12, foot), at(i + 1, 0.12, v), at(i, 0.12, u), 0xc3bcac, CUT); D.quad(at(i, 0.12, u), at(i + 1, 0.12, v), at(i + 1, -0.42, v), at(i, -0.42, u), 0xd2ccbd, CUT); D.quad(at(i + 1, -0.42, v - 0.3), at(i, -0.42, u - 0.3), at(i, -0.42, u), at(i + 1, -0.42, v), 0xc3bcac, CUT); const q = [at(i, 0.12, 0), at(i + 1, 0.12, 0), at(i + 1, -0.42, 0), at(i, -0.42, 0)]; p.block(q.map((e): XZ => [e[0], e[2]]), foot, Math.max(u, v)); }
  // The railing stops where the boats lie.
  const from = 47, to = 60.5, run = (a: number, b: number) => { const q = pts.map((e, i) => ({ e, i })).filter(({ e }) => e.s >= a && e.s <= b).map(({ e, i }): P3 => at(i, -0.15, e.y)); if (q.length > 1) pipes(p, q, [1.02, 0.7, 0.38], 0x34393a, 1.9, 1.02); }; run(0, from); run(to, 1e9);
  for (const [x, z, b] of [[1351.6, 118.9, 'PATIO'], [1352.9, 100.6, ''], [1356.6, 88.9, 'PATIO'], [1349.6, 131.2, '']] as const) globe(p, x - 1360, z - 100, b || undefined);
  for (const [x, z, a] of [[1351.9, 112.4, 1.49], [1352.4, 122.6, 1.76], [1366.6, 77.4, 0.87]]) plankBench(p, x - 1360, z - 100, a, 1.9, 0x8d7452, 0x3d4a45, -1);
  lectern(p, 1350.4 - 1360, p.under(1350.4 - 1360, 17.6), 17.6, 0, 'CAFÉ BRAUER, 1908', ['Closed in 1941, and used for storage.', 'Open again since 1990.']);
  if (!warm()) return;
  const lie = (d: number, o: number): [number, number, number] => { let i = 0; while (i + 2 < pts.length && pts[i + 1].s < d) i++; const a = pts[i], b = pts[i + 1], f = (d - a.s) / (b.s - a.s), l = Math.hypot(b.x - a.x, b.z - a.z), nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l; return [a.x + (b.x - a.x) * f + nx * o + 1360, a.z + (b.z - a.z) * f + nz * o + 100, Math.atan2(-nz, nx)]; };
  moor(k, swan(), [48, 50, 52, 54, 56, 58].map((d) => lie(d, 1.65)));
  moor(k, pedalo(), [[1360.4, 113.2, 0.3], [1360.9, 111.4, 0.22], [1361.2, 109.6, 0.28], [1361.8, 107.8, 0.2], [1363.4, 114.0, 0.34], [1363.8, 112.1, 0.26], [1364.3, 110.2, 0.24], [1364.7, 108.4, 0.3]]);
}

/** Beds along the walls: hostas behind posts and chains on the side of the park, tall grass and ivy toward the pond. */
function green(k: Kit, p: Place, all: XZ[]) {
  const D = p.draw, P = new Meadow(k.x, k.y, k.z, 97);
  const bed = (a: XZ, b: XZ, chain: boolean) => { const l = face(p, a, b), n = Math.round(l / 0.85); p.frame(); const nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, q = (t: number, o: number): XZ => [a[0] + (b[0] - a[0]) * t + nx * o, a[1] + (b[1] - a[1]) * t + nz * o]; for (let i = 0; i < n; i++) for (const o of [0.65, 1.35]) { const [x, z] = q((i + 0.5 + (o > 1 ? 0.35 : 0)) / n, o), h = p.under(x, z); D.ball(x, h + 0.02, z, 0.44, 0.34, 0.44, 5, [0x86ad5a, 0x6f9c4c, 0x9cbc6c][(i + (o > 1 ? 1 : 0)) % 3], M.FOLIAGE, -0.1, 1); } if (chain) { const m = Math.max(2, Math.round(l / 2.2)); let c: P3 | null = null; for (let i = 0; i <= m; i++) { const [x, z] = q(i / m, 2.0), h = p.under(x, z); D.beam([x, h - 0.1, z], [x, h + 0.72, z], 0.07, 0x26292a); D.ball(x, h + 0.76, z, 0.06, 0.06, 0.06, 6, 0x26292a); if (c) D.tube([c, [(c[0] + x) / 2, (c[1] + h + 0.66) / 2 - 0.2, (c[2] + z) / 2], [x, h + 0.66, z]], [0.018, 0.018, 0.018], 4, 0x26292a); c = [x, h + 0.66, z]; } } };
  bed(all[6], all[7], true); bed(all[18], all[19], true);
  // Ivy over the corner of the south pavilion that looks at the water.
  for (const [i, j, z0, z1, h] of [[8, 9, 0.1, 2.3, 3.7], [8, 9, 2.3, 4.4, 2.9], [8, 9, 4.4, 5.6, 1.9], [7, 8, -2.6, -0.1, 3.8], [7, 8, -4.4, -2.6, 2.6]]) { const l = face(p, all[i], all[j]), c = z0 >= 0 ? l / 2 - (z0 + z1) / 2 : -l / 2 - (z0 + z1) / 2; D.box(0.09, h / 2 - 0.7, c, 0.16, h + 1.4, Math.abs(z1 - z0) + 0.05, 0x5f8a44, M.IVY, 'kb'); } p.frame();
  for (const [x, z, s] of [[15.9, 11.6, 1], [16.4, 12.3, 1.1], [15.8, 13.0, 0.9], [16.1, -11.4, 1], [15.6, -12.2, 1.1], [16.6, -12.7, 0.9]]) { const [X, , Z] = p.world(x, 0, z); P.grass(X, k.ground(X, Z), Z, 1.5 * s); }
  if (P.size) k.extra.push(P.mesh());
}
