import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { aim, apron, barrier, barRail, bent, claim, davit, drum, edges, fascia, girder, joists, laced, long, nameplate, over, parapet, piles, pipeRail, plate, pony, portal, rackLeaf, strut, top, trace, wallPier, type Way } from './crossings';
import { box, clear, group, SERIF, write, type Kit, type Place } from './kit';
import { bar, stage, type XZ } from './roofs';

/** The crossings of the North Branch and the canal behind Goose Island, drawn after photographs. Lines, heights and the places of tender's
 *  houses and fenders come from the map; the sizes of arches, pylons and trusses from what was published about them. */
const G = M.GLOSS, CUT = M.CONCRETE, Q = Math.PI / 2;

const WAY = {
  damen: { a: [-2332.6, -842], b: [-2334.4, -947], y: [[-4, 9.16], [0, 9.2], [7, 9.31], [14, 9.41], [21, 9.46], [28, 9.5], [42, 9.53], [56, 9.53], [63, 9.5], [70, 9.43], [77, 9.34], [84, 9.25], [91, 9.15], [98, 8.99], [106, 8.86]], road: [-8.8, 9.3], edge: [-11.8, 11.3] },
  north: { a: [-636.4, 1023.55], b: [-494.7, 1021.7], y: [[0, 5.37], [10, 5.83], [20, 6.25], [30, 6.6], [40, 6.88], [50, 7.04], [60, 7.11], [71, 7.13], [81, 7.12], [91, 7.05], [101, 6.92], [111, 6.67], [121, 6.34], [131, 5.9], [142, 5.29]], road: [-10.6, 9.4], edge: [-12.6, 12.8] },
  halsted: { a: [165.6, 1968.8], b: [166.5, 2032.2], y: [[0, 5.9], [6, 6.02], [13, 6.1], [19, 6.16], [25, 6.2], [32, 6.21], [38, 6.2], [44, 6.17], [51, 6.1], [57, 6.02], [63.4, 5.88]], road: [-8.2, 7.4], edge: [-11.9, 11.8] },
  ashland: { a: [-1526.8, -295.6], b: [-1543.8, -196.9], y: [[0, 9.42], [8, 9.38], [17, 9.28], [25, 9.18], [34, 9.16], [42, 9.11], [50, 9.03], [59, 8.93], [67, 8.77], [76, 8.55], [84, 8.33], [92, 8.09], [100, 7.86]], road: [-10.95, 10.95], edge: [-13.4, 13] },
  webster: { a: [-1515, -174], b: [-1449.5, -176.6], y: [[0, 7.6], [6.5, 7.67], [13, 7.76], [20, 7.82], [26, 7.86], [33, 7.86], [39, 7.82], [46, 7.76], [52, 7.7], [59, 7.64], [65.5, 7.58]], road: [-6.35, 5.95], edge: [-9.75, 8.75] },
  west: { a: [-646.3, 1832.3], b: [-583.4, 1832], y: [[0, 6.86], [6, 6.9], [13, 6.95], [19, 6.99], [25, 7.03], [31, 7.04], [38, 7.03], [44, 7.01], [50, 6.96], [57, 6.89], [63, 6.82]], road: [-7.85, 8.25], edge: [-9.85, 10.2] },
  east: { a: [0, 1821.1], b: [88.2, 1819.8], y: [[-1, 6.16], [6, 6.42], [13, 6.65], [19, 6.85], [25, 7], [32, 7.12], [38, 7.19], [44, 7.21], [50, 7.15], [57, 7.03], [63, 6.88], [69, 6.67], [76, 6.45], [82, 6.23], [89, 6.02]], road: [-8.2, 7.8], edge: [-10.2, 9.8] },
  fullerton: { a: [-2075, -562.1], b: [-1974, -564.6], y: [[0, 7.05], [8.4, 7.39], [17, 7.76], [25, 8.06], [34, 8.34], [42, 8.63], [50, 8.83], [59, 8.92], [67, 8.91], [76, 8.8], [84, 8.61], [92, 8.33], [101, 7.95]], road: [-8.8, 9.9], edge: [-12.7, 11.9] },
  diversey: { a: [-2761, -1358.4], b: [-2663, -1360.2], y: [[0, 7.58], [8, 7.85], [16, 8.17], [25, 8.5], [33, 8.73], [41, 8.86], [49, 8.92], [57, 8.89], [66, 8.77], [74, 8.57], [82, 8.32], [90, 8.04], [98, 7.76]], road: [-7.1, 6.4], edge: [-11.1, 10.2] },
  swing: { a: [-458.6, 1050], b: [-457.6, 1108], y: [[0, 4.38], [7, 4.47], [50, 4.46], [58, 4.32]], road: [-1.05, 1.6], edge: [-3.65, 3.5] },
} satisfies Record<string, Way>;
type Name = keyof typeof WAY;
const RED = 0xcb3d50, BLUE = 0x5580ab, MAROON = 0x71404a, MAUVE = 0x80595a, PALE = 0xb7b19c, STONE = 0xc9bda2, GALV = 0x9aa3a4, CORTEN = 0x7a434b;

// --------------------------------------------------------- Damen Avenue ----
/** Two red tubes, 64 m from foot to foot, which carry the road on rods. */
const ARCH = { mid: 58.5, half: 32, rise: 16.6, o: [-9.4, 9.9], r: 0.68 };
const hoop = (s: number) => ARCH.rise * (1 - ((s - ARCH.mid) / ARCH.half) ** 2);
function damenArches(S: Shape) {
  const w = WAY.damen as Way; aim(S, w);
  for (const o of ARCH.o) S.tube(Array.from({ length: 27 }, (_, i) => { const s = ARCH.mid - ARCH.half - 1.5 + ((ARCH.half * 2 + 3) * i) / 26; return [s, top(w, ARCH.mid) + hoop(s), o]; }), Array(27).fill(ARCH.r), 12, RED, G, false);
  // The brick stack of the power house on the north bank.
  S.at(-2352.6, 4.2, -961.5, 0); stage(S, 0, 0, 0, 20, 3.3, 3.1, 8, 0x8a5a46, M.BRICK, { turn: Math.PI / 8 }); stage(S, 0, 0, 20, 20.7, 3.5, 3.3, 8, 0xb0a48e, CUT, { turn: Math.PI / 8, cap: true }); S.cyl(0, 0, 20.6, 50, 2.35, 1.55, 18, 0x97604a, M.BRICK, false); for (let y = 23; y < 49; y += 2.4) { const r = 2.35 - ((y - 20.6) / 29.4) * 0.8; S.cyl(0, 0, y, y + 0.14, r + 0.04, r + 0.04, 18, 0x40352f, 0, false); } S.cyl(0, 0, 49.2, 50.3, 1.75, 1.8, 18, 0x7d4d3c, M.BRICK); S.cyl(0, 0, 50.31, 50.33, 1.3, 1.3, 14, 0x1c1a19);
}
function damen(k: Kit) {
  const w = WAY.damen as Way, p = over(k, w), D = p.draw, y = (s: number) => top(w, s), rod = 0x7d8488;
  for (const o of ARCH.o) {
    for (let i = 0; i < 10; i++) { const s = ARCH.mid - ARCH.half + (ARCH.half * 2 * (i + 1)) / 11, h = y(ARCH.mid) + hoop(s) - ARCH.r; D.box(s, h - 0.12, o, 0.34, 0.42, 0.2, RED, G); D.cylZ(s, h - 0.32, o, 0.15, 0.3, 8, 0xb9bfc1, G); D.beam([s, h - 0.35, o], [s, y(s) + 0.3, o], 0.075, rod, G); D.cyl(s, o, y(s), y(s) + 0.75, 0.11, 0.06, 8, 0xb9bfc1, G); }
    // Feet: the tube goes down into a block of concrete, which stands on the bank.
    for (const e of [1, -1]) { const s = ARCH.mid + e * (ARCH.half + 0.3), g = Math.min(p.under(s, o), 4); p.box(s, (g - 1.5 + y(s) - 0.2) / 2, o, 4, y(s) + 1.3 - g, 2, 0xb5ad9d, CUT, 'b'); D.box(s - e * 0.2, y(s) + 0.1, o, 2.9, 0.5, 1.7, 0xc4bcab, CUT, 'b'); p.block([[s - 1.2, o - 0.75], [s + 1.2, o - 0.75], [s + 1.2, o + 0.75], [s - 1.2, o + 0.75]], y(s) - 1, y(s) + 2.6); }
  }
  const [L, R] = edges(k, p, w), pipes = pipeRail(RED, [1.14, 0.9, 0.7, 0.5, 0.3, 0.1], 0.075, { lean: 0.12, post: 0.11 }), wall = parapet(0xc6bda9, 0.85, RED);
  for (const [e, t] of [[L, -1], [R, 1]] as [XZ[], 1 | -1][]) { trace(D, w, e, t, 2.5, wall, { to: 27 }); trace(D, w, e, t, 2.5, pipes, { from: 27, to: 91 }); trace(D, w, e, t, 2.5, wall, { from: 91 }); }
  for (const side of [0, 1] as const) { fascia(D, w, 27, 91, side, 0.08, -1.25, 0x8c2f3c, { ribs: 4, lip: RED }); barrier(p, w, w.road[side] + (side ? -0.12 : 0.12), 4, 101, GALV, [[24, 30], [87, 93]]); }
  joists(D, w, 30, 88, 4, 0x6d3a40, 0.7); for (const o of [-6, 0, 6]) for (let s = 30; s < 88; s += 7.25) strut(D, [s, y(s) - 1.25, o], [s + 7.25, y(s + 7.25) - 1.25, o], 0.3, 0.5, 0x6d3a40);
  bent(p, 13, -11.4, 10.9, y(13) - 1, 5, (o) => p.under(13, o)); bent(p, 25, -11.4, 10.9, y(25) - 1, 5, (o) => p.under(25, o)); bent(p, 93.2, -11.4, 10.9, y(93) - 1, 5, (o) => p.under(93.2, o));
  for (let i = 0; i < 5; i++) { const s = 6 + i * 23, t = i % 2 ? 1 : -1; davit(p, s, y(s) + 0.12, t < 0 ? -9.15 : 9.62, t < 0 ? 1 : -1); }
  apron(k, w, 0, 4, { line: 0.55 }); apron(k, w, 1, 5, { line: -0.15 });
  p.frame(); k.at(-2352.6, -961.5, 0, 4.2).post(0, 0, 3.2, -1, 50); // the stack
}

// --------------------------------------------------------- North Avenue ----
/** Four pylons of two curved steel shells each. Three pipes run from the top of each back to the end of the bridge, black cables
 *  hang from pylon to pylon, and thinner stays hold the slab in between. */
const PYLON = [32.2, 109.4], PO = [-10.95, 9.95], PH = 15.2, SHELL = 0xd6dadb;
function northCables(S: Shape) {
  const w = WAY.north as Way, y = (s: number) => top(w, s), m = (PYLON[0] + PYLON[1]) / 2, half = (PYLON[1] - PYLON[0]) / 2; aim(S, w);
  for (const o of PO) for (const s of PYLON) {
    const t = Math.sign(s - m), b = y(s);
    // Two shells, hollow towards each other, with a slot between them and ribs across it. They narrow towards the top.
    for (const e of [1, -1]) for (let i = 0; i < 5; i++) { const a0 = -1.25 + (2.5 * i) / 5, a1 = -1.25 + (2.5 * (i + 1)) / 5, P = (a: number, h: number, r: number) => [s + e * (0.2 + Math.cos(a) * r * 0.75), h, o + Math.sin(a) * r], f = (h0: number, h1: number, r0: number, r1: number) => { const v = [P(a0, h0, r0), P(a1, h0, r0), P(a1, h1, r1), P(a0, h1, r1)]; if (e > 0) S.quad(v[1], v[0], v[3], v[2], SHELL, G); else S.quad(v[0], v[1], v[2], v[3], SHELL, G); S.quad(v[3], v[2], v[1], v[0], 0xaeb4b6, G); if (e > 0) S.quad(v[0], v[1], v[2], v[3], 0xaeb4b6, G); }; f(b - 6.2, b + 7, 0.68, 0.64); f(b + 7, b + PH - (i === 2 ? 0.5 : i % 4 ? 0.2 : 0), 0.64, 0.56); }
    for (let h = 0.9; h < PH; h += 1.45) S.box(s, b + h, o, 0.95, 0.16, 0.92, 0xbcc2c4, G);
    // Pipes to the anchor block, stays of the side span.
    for (let i = 0; i < 3; i++) S.beam([s, b + PH - 0.9, o], [s + t * (25.2 - i * 1.3), y(s + t * 25) + 0.35, o + (i - 1) * 0.16], 0.24, 0xb4bbbd, G);
    [[12.1, 18.5], [9.4, 12.6], [6.6, 7.2]].forEach(([h, d]) => { S.beam([s + t * 0.4, b + h, o], [s + t * d, y(s + t * d) + 0.3, o], 0.16, 0xc3c8c9, G); S.beam([s - t * 0.4, b + h, o], [s - t * (d + 2.5), y(s - t * (d + 2.5)) + 0.3, o], 0.13, 0x4a5256, G); });
    // The main cable, half of it from each pylon.
    const N = 9, C = (i: number) => { const f = i / N, q = s - t * half * f; return [q, y(m) + 0.9 + (PH - 1.9) * (1 - f) ** 1.75, o]; }; for (let i = 0; i < N; i++) for (const e of [-0.14, 0, 0.14]) { const a = C(i), c = C(i + 1); S.beam([a[0], a[1], a[2] + e], [c[0], c[1], c[2] + e], 0.1, 0x3d4549, G); }
    for (const i of [3, 4, 5, 6, 7]) { const a = C(i); S.box(a[0], a[1], o, 0.42, 0.3, 0.5, 0x2f3639, G); for (const e of [-0.12, 0.12]) S.beam([a[0] + e, a[1], o], [a[0] + e, y(a[0]) + 0.3, o], 0.05, 0x596266, G); }
  }
}
function north(k: Kit) {
  const w = WAY.north as Way, p = over(k, w), D = p.draw, y = (s: number) => top(w, s), gray = 0xc9cecd;
  for (const o of PO) for (const s of PYLON) {
    const t = s < 70 ? -1 : 1, g = p.under(s, o); p.block([[s - 1, o - 0.7], [s + 1, o - 0.7], [s + 1, o + 0.7], [s - 1, o + 0.7]], y(s) - 1, y(s) + PH); D.box(s, y(s) + 0.12, o, 2.6, 0.3, 1.6, 0xb8b4aa, CUT, 'b');
    p.box(s, (g + 1.5) / 2 - 0.5, o, 3.4, g + 2.5, 3, 0xb8b1a2, CUT, 'b'); const e = s + t * 24; D.box(e, y(e) + 0.25, o, 4.2, 0.7, 1.3, 0xb8b4aa, CUT, 'b'); p.block([[e - 2.1, o - 0.65], [e + 2.1, o - 0.65], [e + 2.1, o + 0.65], [e - 2.1, o + 0.65]], y(e) - 0.4, y(e) + 0.6);
    // Floodlights along the curb, pointed at the shells, and the sockets of the stays.
    for (const d of [4.4, 9.8, 15.4]) { const q = s + t * d; D.tube([[q, y(q) + 0.42, o + 0.02], [q - t * 0.5, y(q) + 0.78, o + 0.02]], [0.2, 0.22], 10, 0xe6e8e6, G); D.tube([[q - t * 0.5, y(q) + 0.78, o + 0.02], [q - t * 0.53, y(q) + 0.8, o + 0.02]], [0.18, 0.18], 10, 0xffe9c0, M.LAMP); D.box(q, y(q) + 0.25, o, 0.3, 0.4, 0.3, 0xc3c8c9, G, 'b'); }
    for (const [d, u] of [[18.5, 1], [12.6, 1], [7.2, 1], [21, -1], [15.1, -1], [9.7, -1]]) { const q = s + t * d * u; D.box(q, y(q) + 0.24, o, 1, 0.44, 0.5, 0xb8b4aa, CUT, 'b'); }
  }
  const [L, R] = edges(k, p, w), pipes = pipeRail(GALV, [1.12, 0.78, 0.46, 0.16], 0.07, { lean: 0.3, post: 0.1, panel: 0xb7bfc0 });
  trace(D, w, L, -1, 2.4, pipes); trace(D, w, R, 1, 2.4, pipes);
  for (const side of [0, 1] as const) { fascia(D, w, 5, 137, side, 0.1, -1.15, gray, { code: CUT }); fascia(D, w, 5, 137, side, 0.16, -0.12, 0xdfe2e0, { out: 0.12 }); }
  for (const o of [w.road[0] + 0.12, w.road[1] - 0.12]) barrier(p, w, o, 4, 138, GALV);
  joists(D, w, 9, 134, 5.5, 0xa9adab, 0.55); for (const o of [-7, 0, 7]) for (let s = 8; s < 134; s += 9) strut(D, [s, y(s) - 1.2, o], [s + 9, y(s + 9) - 1.2, o], 0.4, 0.4, 0xb4b8b6, 0);
  // Abutments close the ends, and round fenders in yellow jackets stand in the river where the map has them.
  for (const s of [4.6, 137.4]) p.box(s, y(s) / 2 - 1, 0.1, 1.6, y(s) + 0.2, 24.6, 0xb8b1a2, CUT, 'b');
  for (const [x, z] of [[-584.9, 1037.1], [-542.4, 1036.7], [-543.4, 1008.6], [-585.3, 1009.5]]) drum(k, x, z, 1.5, 1.75);
  p.frame(); for (let i = 0; i < 6; i++) { const s = 14 + i * 22.6, t = i % 2 ? 1 : -1; davit(p, s, y(s) + 0.12, t < 0 ? -10.75 : 9.62, t < 0 ? 1 : -1, 9, 2.6); }
  apron(k, w, 0, 5, { line: -0.42 }); apron(k, w, 1, 5, { line: -0.9 });
}

// ----------------------------------------------------- Halsted, canal ----
const HA = { mid: 32.4, half: 24, rise: 9.2, o: [-8.95, 8.2] };
const bow = (s: number) => HA.rise * (1 - ((s - HA.mid) / HA.half) ** 2);
function halstedArches(S: Shape) {
  const w = WAY.halsted as Way, b = top(w, HA.mid); aim(S, w);
  for (const o of HA.o) { const P: XZ[] = Array.from({ length: 21 }, (_, i) => { const s = HA.mid - HA.half + (HA.half * 2 * i) / 20; return [s, b + bow(s)]; }); girder(S, P, o, 0.95, (i) => 1.05 + 0.25 * Math.abs(i - 10) / 10, BLUE); for (let i = 1; i < 20; i++) { const n = [-(P[i + 1][1] - P[i - 1][1]), P[i + 1][0] - P[i - 1][0]], l = Math.hypot(n[0], n[1]); S.box(P[i][0] + (n[0] / l) * 0.6, P[i][1] + (n[1] / l) * 0.6, o, 0.12, 0.12, 0.9, 0x6f97be, G); } }
  // Three beams join the arches over the roadway.
  for (const d of [-11.2, 0, 11.2]) { const s = HA.mid + d, h = b + bow(s) - 0.05; S.box(s, h, (HA.o[0] + HA.o[1]) / 2, 0.8, 0.85, HA.o[1] - HA.o[0] - 0.9, BLUE, G); for (const [o, t] of [[HA.o[0] + 0.45, 1], [HA.o[1] - 0.45, -1]]) for (const e of [0.4, -0.4]) S.quad([s + e, h - 0.4, o], [s + e, h - 0.4, o + t * 1.3], [s + e, h - 1.05, o], [s + e, h - 1.05, o], BLUE, G, true); }
}
function halsted(k: Kit) {
  const w = WAY.halsted as Way, p = over(k, w), D = p.draw, y = (s: number) => top(w, s), b = y(HA.mid);
  for (const o of HA.o) {
    for (let i = 1; i < 10; i++) { const s = HA.mid - HA.half + (HA.half * 2 * i) / 10, h = b + bow(s) - 0.6; D.box(s, h, o, 0.5, 0.35, 0.16, 0x47719c, G); for (const e of [-0.16, 0.16]) { D.beam([s + e, h, o], [s + e, y(s) + 0.2, o], 0.055, 0x8a9296, G); D.cyl(s + e, o, y(s) + 0.1, y(s) + 0.55, 0.06, 0.05, 7, 0xb9bfc1, G); } }
    for (const e of [1, -1]) { const s = HA.mid + e * (HA.half - 0.2); D.box(s, y(s) + 0.1, o, 2.4, 0.6, 1.3, 0x47719c, G, 'b'); p.block([[s - 1.2, o - 0.6], [s + 1.2, o - 0.6], [s + 1.2, o + 0.6], [s - 1.2, o + 0.6]], y(s) - 1, y(s) + 2.2); }
  }
  // Behind the arches stand the massive piers of the bridge before this one, with a ledge at the water.
  for (const [s0, s1] of [[1.5, 11], [54, 62.5]]) { const m = (s0 + s1) / 2, l = s1 - s0; p.box(m, 2, 0, l, 6.2, 24.6, 0x8f887c, M.STONE, 'b'); D.box(m, 0.3, 0, l + 0.9, 0.9, 25.6, 0x7a7468, CUT, 'b'); D.box(m, 5.02, 0, l + 0.3, 0.3, 25, 0xa9a294, CUT); }
  const [L, R] = edges(k, p, w), pipes = pipeRail(GALV, [1.1, 0.74, 0.4], 0.075, { lean: 0.1, post: 0.12, panel: 0xaab3b4 });
  trace(D, w, L, -1, 2.4, pipes); trace(D, w, R, 1, 2.4, pipes); for (const side of [0, 1] as const) fascia(D, w, 7, 58, side, 0.06, -1.2, BLUE, { ribs: 2.4, lip: 0x6f97be });
  joists(D, w, 12, 53, 3.4, 0x47719c, 0.6); barrier(p, w, w.road[0] - 0.05, 3, 60, GALV, [[6.5, 10], [55, 58.5]]); barrier(p, w, w.road[1] + 0.05, 3, 60, GALV, [[6.5, 10], [55, 58.5]]);
  D.box(20, y(20) - 0.55, w.edge[0] - 0.22, 1.1, 1.1, 0.06, 0xd22f35, 0); D.box(20, y(20) - 0.55, w.edge[1] + 0.22, 1.1, 1.1, 0.06, 0xd22f35, 0); // red boards that mark the channel
  apron(k, w, 0, 6); apron(k, w, 1, 6);
}

// ------------------------------------------------------------- Ashland ----
/** A 1930s leaf bridge: flowing maroon trusses, stepped steel masts at their ends, and a tender's house of limestone at two corners. */
function ashland(k: Kit) {
  const w = WAY.ashland as Way, p = over(k, w), D = p.draw, y = (s: number) => top(w, s), m = 63.5, P = [4.7, 4.55, 3.95, 3.2, 2.5, 1.95, 1.6, 1.45], at = (h: number): XZ[] => P.map((v, i) => [m + h * (30.4 - (30.2 * i) / (P.length - 1)), v]);
  for (const o of [-11.35, 11.35]) for (const h of [1, -1]) { pony(D, at(h), o, y, MAROON, 0x835160, { round: 4.6, deep: 4 }); p.fence(m, o, m + h * 34.6, o, 5, 11.6); p.post(m + h * 34.6, o, 0.35, 7, 10); }
  const [L, R] = edges(k, p, w), bars = barRail(MAROON), wall = parapet(STONE, 1.05); for (const [e, t] of [[L, -1], [R, 1]] as [XZ[], 1 | -1][]) { trace(D, w, e, t, 2.6, bars, { from: 30, to: 97 }); trace(D, w, e, t, 3.2, wall, { to: 30 }); trace(D, w, e, t, 3.2, wall, { from: 97 }); }
  for (const side of [0, 1] as const) { fascia(D, w, 31, 96, side, 0.08, -0.7, MAROON, { ribs: 4.2, lip: 0x835160 }); nameplate(p, m, y(m) + 0.75, w.edge[side] + (side ? 0.14 : -0.14), side ? 1 : -1, 'ASHLAND AV.'); }
  joists(D, w, 38, 90, 4.3, 0x55303a, 0.8);
  // Piers in the river, with round fenders in front of them.
  for (const s of [33.5, 93.5]) { wallPier(p, s, -14.6, 14.2, y(s) - 1, 5.4, 0xb3a890); D.box(s, 3.4, -0.2, 5.8, 0.5, 29.4, 0xa1977f, CUT); }
  for (const [s, o] of [[40, -15.5], [40, 15], [87, -15.5], [87, 15]]) { const [x, , z] = p.world(s, 0, o); drum(k, x, z, 1.05, 1.9); } p.frame();
  bent(p, 12, -13, 12.6, y(12) - 1, 5, (o) => p.under(12, o)); bent(p, 98.8, -13.2, 12.6, y(98.8) - 1, 5, (o) => p.under(98.8, o)); // the slab goes on over the banks
  for (const s of [24.4, 99.4]) for (const o of [-11.9, 11.9]) mast(p, s, y(s) + 0.1, o, s < 60 ? 1 : -1);
  apron(k, w, 1, 6, { line: 0.2 });
  tender(k, -1546, -276, turn2(w), 3.6, 17.7, 9.2, 0); tender(k, -1527.5, -193.4, turn2(w), 5.4, 16.05, 7.9, 1);
}
const turn2 = (w: Way) => Math.atan2(w.a[1] - w.b[1], w.b[0] - w.a[0]);
/** Stepped steel mast with two lamps and a red light on top. */
function mast(p: Place, s: number, y: number, o: number, t: 1 | -1) {
  const D = p.draw; D.box(s, y + 0.5, o, 1.5, 1, 0.8, MAROON, G, 'b'); D.box(s, y + 5.8, o, 1.1, 9.8, 0.62, MAROON, G, 'b'); for (const [d, h] of [[0.7, 9.2], [0.95, 8.2], [1.2, 7]]) D.box(s - t * d, y + h / 2 + 0.6, o, 0.26, h, 0.5, 0x835160, G, 'b'); D.tube([[s, y + 10.6, o - 0.31], [s, y + 10.6, o + 0.31]], [0.55, 0.55], 14, MAROON, G); D.cyl(s, o, y + 11.1, y + 11.5, 0.12, 0.12, 8, 0x8f2230); D.ball(s, y + 11.6, o, 0.14, 0.18, 0.14, 8, 0xff5a4a, M.TAIL); D.ball(s, y + 2.4, o + Math.sign(-o) * 0.36, 0.22, 0.22, 0.12, 10, 0xc0303a, G);
  for (const e of [1, -1]) { D.tube([[s, y + 8.6, o + e * 0.3], [s, y + 9.3, o + e * 1.2], [s, y + 9.45, o + e * 2.3]], [0.07, 0.06, 0.05], 7, 0x5c666a, G); D.box(s, y + 9.4, o + e * 2.6, 0.24, 0.12, 0.7, 0x5c666a, G); D.box(s, y + 9.33, o + e * 2.6, 0.18, 0.03, 0.5, 0xffe9c0, M.LAMP); } p.post(s, o, 0.6, y - 0.5, y + 11);
}
/** Eight-sided tender's house of limestone: a plain shaft with a carved panel, a set-back room of glass blocks, a flat roof. `ivy` covers one side. */
function tender(k: Kit, x: number, z: number, a: number, y0: number, y1: number, deck: number, ivy: number) {
  const p = k.at(x, z, a, 0), D = p.draw, t = Math.PI / 8, r = 3.25, c = 0xc4b79b, h = y1 - 3.9; stage(D, 0, 0, y0 - 1.5, h, r, r, 8, c, CUT, { turn: t }); stage(D, 0, 0, deck - 0.4, deck + 0.5, r + 0.16, r + 0.16, 8, 0xb1a58c, CUT, { turn: t, cap: true }); stage(D, 0, 0, h, h + 0.35, r + 0.18, r + 0.1, 8, 0xd6cbb2, CUT, { turn: t, cap: true });
  stage(D, 0, 0, h + 0.35, y1 - 0.35, r - 0.3, r - 0.3, 8, c, CUT, { turn: t }); stage(D, 0, 0, y1 - 0.35, y1 + 0.05, r + 0.05, r + 0.05, 8, 0x30363a, 0, { turn: t, cap: true }); stage(D, 0, 0, y1 - 0.7, y1 - 0.35, r - 0.12, r - 0.12, 8, 0xd6cbb2, CUT, { turn: t });
  p.block(Array.from({ length: 8 }, (_, i): [number, number] => [Math.cos(t + (i * Math.PI) / 4) * r, Math.sin(t + (i * Math.PI) / 4) * r]), y0 - 1.5, y1);
  for (let i = 0; i < 8; i++) {
    const q = (i / 8) * Math.PI * 2, d = (r - 0.3) * Math.cos(t), e = r * Math.cos(t); p.frame(Math.cos(q) * d, 0, -Math.sin(q) * d, q); D.box(0.03, h + 1.75, 0, 0.08, 1.9, 1.6, 0x6d8a86, M.WINDOW, 'k'); for (let j = 1; j < 5; j++) { D.box(0.08, h + 0.8 + j * 0.38, 0, 0.03, 0.05, 1.6, 0xb9b29a, 0, 'k'); D.box(0.08, h + 1.75, -0.8 + j * 0.32, 0.03, 1.9, 0.05, 0xb9b29a, 0, 'k'); } for (const s of [1, -1]) D.box(0.06, h + 1.75, s * 0.98, 0.2, 2.6, 0.26, 0xd6cbb2, CUT, 'k');
    p.frame(Math.cos(q) * e, 0, -Math.sin(q) * e, q);
    if (i % 2 === 0 && !(ivy && i === 2)) { D.box(0.02, deck + 3, 0, 0.1, 2.2, 1.7, 0xb1a58c, CUT, 'k'); p.board(1.5, 2, relief, 0.075, deck + 3, 0, { px: 70, key: 'gearman' }); }
    if (ivy && (i === 1 || i === 2 || i === 3)) { for (let j = 0; j < 9; j++) { const s = Math.sin(j * 2.4) * 0.9, v = deck + ((j * 0.77) % (h + 2 - deck)); D.ball(0.05, v, s, 0.18, 0.55, 0.55, 7, 0x5f8a3e, M.IVY); } }
  }
  p.frame();
  if (!ivy) { p.frame(0, 0, 0, Math.PI); D.box(r * Math.cos(t) + 0.02, deck + 1.1, 0, 0.1, 2.2, 1, 0x5a3036, G, 'k'); p.frame(); }
}
/** A worker with a wheel and a wrench, as cut into the stone. The figure is mine. */
const relief = (c: CanvasRenderingContext2D, W: number, H: number) => {
  box(c, 0, 0, W, H, '#b9ad92'); c.strokeStyle = '#9d9178'; c.lineWidth = W * 0.05; c.strokeRect(W * 0.06, H * 0.05, W * 0.88, H * 0.9); c.fillStyle = '#d3c8ae'; c.save(); c.translate(W * 0.36, H * 0.3);
  for (let i = 0; i < 10; i++) { c.rotate(0.6283); c.fillRect(-W * 0.03, -W * 0.27, W * 0.06, W * 0.08); } c.beginPath(); c.arc(0, 0, W * 0.21, 0, 7); c.arc(0, 0, W * 0.11, 7, 0, true); c.fill(); c.restore();
  c.beginPath(); c.arc(W * 0.6, H * 0.27, W * 0.09, 0, 7); c.fill(); c.beginPath(); c.moveTo(W * 0.46, H * 0.38); c.lineTo(W * 0.76, H * 0.38); c.lineTo(W * 0.72, H * 0.62); c.lineTo(W * 0.84, H * 0.86); c.lineTo(W * 0.3, H * 0.86); c.lineTo(W * 0.24, H * 0.74); c.lineTo(W * 0.52, H * 0.68); c.fill();
  c.strokeStyle = '#9d9178'; c.lineWidth = W * 0.03; c.beginPath(); c.moveTo(W * 0.5, H * 0.42); c.lineTo(W * 0.34, H * 0.62); c.lineTo(W * 0.5, H * 0.72); c.moveTo(W * 0.74, H * 0.42); c.lineTo(W * 0.8, H * 0.66); c.stroke();
};

// ------------------------------------------------------------- Webster ----
function webster(k: Kit) {
  const w = WAY.webster as Way, p = over(k, w), D = p.draw, y = (s: number) => top(w, s), m = 32.7, P = [4.25, 4.1, 3.4, 2.75, 2.3, 2.1], at = (h: number): XZ[] => P.map((v, i) => [m + h * (25 - (24.8 * i) / (P.length - 1)), v]);
  for (const o of [-6.75, 6.35]) for (const h of [1, -1]) { pony(D, at(h), o, y, MAUVE, 0x8f6a6a, { deep: 3.6 }); p.fence(m, o, m + h * 26.6, o, 4, 10.4); }
  // Fresh paint over old scribbles, in whatever colour was at hand.
  for (const [s, o, l] of [[14, -6.75, 2.4], [41, -6.75, 3.1], [24, 6.35, 2.2], [52, 6.35, 2.6]]) for (const e of [0.345, -0.345]) D.box(s, y(s) + 0.13, o + e, l, 0.34, 0.02, 0xa39a86, G);
  const [L, R] = edges(k, p, w), bars = barRail(MAUVE, 1.15, 0.2); trace(D, w, L, -1, 2.5, bars); trace(D, w, R, 1, 2.5, bars);
  for (const side of [0, 1] as const) { fascia(D, w, 4, 62, side, 0.08, -0.65, MAUVE, { ribs: 4.1, lip: 0x8f6a6a }); nameplate(p, m, y(m) + 0.75, w.edge[side] + (side ? 0.14 : -0.14), side ? 1 : -1, 'WEBSTER AV.'); }
  joists(D, w, 9, 57, 4.1, 0x5c4040, 0.75);
  // Abutments of rough blocks, and a ledge of concrete before them.
  for (const [s, t] of [[4.4, 1], [61, -1]]) { p.box(s, 2.6, -0.5, 6, 8, 19.6, 0x9f9684, M.STONE, 'b'); p.box(s + t * 3.9, 0.7, -0.5, 2, 3.4, 18, 0xa79d88, CUT, 'b'); D.box(s, 6.62, -0.5, 6.3, 0.34, 20, 0xb9b09a, CUT); }
  for (const [s, o] of [[12.5, -11], [12.5, 10], [53, -11], [53, 10]]) { const [x, , z] = p.world(s, 0, o); piles(k, x, z, 0.85, 1.7, Math.round(s + o)); } p.frame();
  apron(k, w, 0, 4, { line: -0.55 }); apron(k, w, 1, 7, { line: -0.2 });
  hut(k, -1516.3, -186, turn2(w), 2, 12.4, 7.7); hut(k, -1451.9, -165.8, turn2(w), 0, 12.4, 7.65);
}
/** Tender's house of weathered cast concrete from 1916: pilasters, a heavy cornice, blind windows. The north-west one has been shut for years. */
function hut(k: Kit, x: number, z: number, a: number, y0: number, y1: number, deck: number) {
  const p = k.at(x, z, a, 0), D = p.draw, c = 0xb3a893; p.box(0, (y0 - 1.5 + y1 - 1) / 2, 0, 5.6, y1 + 0.5 - y0, 4.4, c, CUT, 'tb'); D.box(0, deck + 0.1, 0, 5.9, 0.7, 4.7, 0xa0957f, CUT); D.box(0, y1 - 1.1, 0, 6.3, 0.5, 5.1, 0xc4baa4, CUT); D.box(0, y1 - 0.65, 0, 5.4, 0.5, 4.2, c, CUT); stage(D, 0, 0, y1 - 0.4, y1 + 0.3, 3.2, 0.4, 4, 0x6d6a60, M.TILE, { turn: Q / 2 });
  for (let i = 0; i < 4; i++) { const q = i * Q, d = i % 2 ? 2.2 : 2.8, l = i % 2 ? 5.6 : 4.4; p.frame(Math.cos(q) * d, 0, -Math.sin(q) * d, q); for (const s of [1, -1]) D.box(0.06, (deck + y1 - 1) / 2, s * (l / 2 - 0.3), 0.18, y1 - 1.4 - deck, 0.6, 0xc4baa4, CUT, 'k'); for (const s of i % 2 ? [-1.15, 1.15] : [0]) { D.box(0.03, deck + 2.3, s, 0.08, 1.7, 1.2, 0x7d7566, M.BOARDS, 'k'); D.box(0.08, deck + 3.3, s, 0.2, 0.3, 1.5, 0xc4baa4, CUT, 'k'); D.box(0.08, deck + 1.35, s, 0.2, 0.16, 1.4, 0xc4baa4, CUT, 'k'); } } p.frame();
}

// ------------------------------------------------ Division, two bridges ----
/** The west bridge is Cortland's younger sister from 1904, in pale paint and rust, with a clapboard hut for the tender. */
function divisionWest(k: Kit) {
  const w = WAY.west as Way, p = over(k, w), D = p.draw, y = (s: number) => top(w, s), light = 0xc7c1ac, dark = 0x7a5a41, Z = [-8.5, 0.15, 8.75];
  const leaf = (h: 1 | -1) => ({ tip: 31.4 + h * 0.2, crest: 31.4 + h * 18.6, tail: 31.4 + h * 27.4, high: 7.2, low: 1.5, y, paint: PALE, light, dark });
  for (const z of Z) for (const h of [1, -1] as const) { rackLeaf(D, leaf(h), z); p.fence(31.4, z, 31.4 + h * 27.6, z, 3, 10.4); }
  for (const h of [1, -1]) for (let i = 0; i < 2; i++) portal(p, 31.4 + h * 16.2, Z[i] + 0.3, Z[i + 1] - 0.3, y(20) + 4.7, y(20) + 6.3, PALE, light);
  // Rust runs down where the water stands.
  for (let i = 0; i < 26; i++) { const s = 5 + ((i * 7.3) % 53), z = Z[i % 3], t = i % 2 ? 1 : -1; D.box(s, y(s) + 0.15 + (i % 4) * 0.06, z + t * 0.32, 0.3 + (i % 3) * 0.25, 0.5, 0.02, 0x8a5a3a, G); }
  const [L, R] = edges(k, p, w), bars = barRail(PALE, 1.1, 0.24); trace(D, w, L, -1, 2.4, bars); trace(D, w, R, 1, 2.4, bars); for (const side of [0, 1] as const) { fascia(D, w, 3, 60, side, 0.08, -0.8, PALE, { ribs: 3.6, lip: light }); nameplate(p, 31.4, y(31) + 0.72, w.edge[side] + (side ? 0.14 : -0.14), side ? 1 : -1, 'DIVISION ST.'); }
  joists(D, w, 8, 55, 3.8, 0x6d685a, 0.75);
  for (const [s, t] of [[7, 1], [56, -1]]) { p.box(s, 2.1, 0.2, 5, 7.2, 21, 0x9a9282, CUT, 'b'); for (const o of [-7.5, -2.5, 2.5, 7.5]) { const [x, , z] = p.world(s + t * 4.4, 0, o); if (Math.abs(o) > 5) { const q = k.at(x, z, 0, 0); q.draw.cyl(0, 0, -1.4, 1.9, 0.8, 0.8, 14, 0x3f3b33, 0); q.draw.cyl(0, 0, 1.35, 1.92, 0.84, 0.84, 14, 0xcdbb52, 0); q.post(0, 0, 0.85, -1.5, 1.9); } } } p.frame();
  // Two huts stand beside the crests on posts, one on each bank.
  for (const [s, o, t] of [[10.5, -12.4, -1], [53.5, 13, 1]]) { const b = y(s) - 0.3; p.box(s, b + 1.55, o, 5.2, 3.1, 3.2, 0xb5b4a8, M.BOARDS, 'b'); D.box(s, b + 3.2, o, 5.8, 0.2, 3.9, 0x6d6f6a, G); D.box(s, b - 0.15, o, 5.6, 0.3, 3.6, 0x7a766a, 0); for (const e of [-2.1, 2.1]) for (const u of [-1.2, 1.2]) D.beam([s + e, -1.2, o + u], [s + e, b, o + u], 0.28, 0x6b675c, G); p.block([[s - 2.4, o - 1.5], [s + 2.4, o - 1.5], [s + 2.4, o + 1.5], [s - 2.4, o + 1.5]], -1.4, b); for (const e of [-1.2, 1.2]) for (const u of [1, -1]) { D.box(s + e, b + 1.85, o + u * 1.62, 1.1, 1, 0.06, 0xe8e4d6, 0); D.box(s + e, b + 1.85, o + u * 1.66, 0.9, 0.82, 0.04, 0x2b343b, M.WINDOW); } D.box(s + 2.62, b + 1.85, o, 0.05, 1, 1.2, 0x2b343b, M.WINDOW); D.box(s - 2.62, b + 1.2, o + t * 0.3, 0.05, 2.1, 0.95, 0x7f7a6c, M.BOARDS); }
  apron(k, w, 0, 6); apron(k, w, 1, 6);
}
/** The east bridge over the canal is a stopgap of galvanised panels, bolted together like a toy, since the old one went. */
function divisionEast(k: Kit) {
  const w = WAY.east as Way, p = over(k, w), D = p.draw, y = (s: number) => top(w, s), dk = 0x737d80, Z = [-8.55, 8.2];
  for (const z of Z) for (const e of [0.35, -0.35]) for (const [s0, s1, lo, hi] of [[5, 83, 0.1, 1.75], [22, 66, 1.95, 3.9]]) {
    const n = Math.round((s1 - s0) / 1.55); for (const h of [lo, hi]) for (let s = s0; s < s1; s += (s1 - s0) / 12) { const t = s + (s1 - s0) / 12; strut(D, [s, y(s) + h, z + e], [t, y(t) + h, z + e], 0.12, 0.16, GALV); }
    for (let i = 0; i <= n; i++) { const s = s0 + ((s1 - s0) * i) / n, t = s + (s1 - s0) / n; D.beam([s, y(s) + lo, z + e], [s, y(s) + hi, z + e], 0.08, dk, G); if (i < n) { D.beam([s, y(s) + lo, z + e], [t, y(t) + hi, z + e], 0.07, GALV, G); D.beam([s, y(s) + hi, z + e], [t, y(t) + lo, z + e], 0.07, GALV, G); } }
    if (e > 0) for (const s of [s0, (s0 + s1) / 2, s1]) D.box(s, y(s) + hi, z, 0.14, 0.1, 0.8, dk, G);
  }
  for (const z of Z) { p.fence(5, z, 83, z, 5, 9.2); for (const s of [22, 66]) { D.beam([s, y(s) + 3.9, z], [s, y(s) + 5, z], 0.09, dk, G); for (const e of [0.3, -0.3]) { D.box(s + e, y(s) + 4.9, z, 0.3, 0.34, 0.42, 0x2c3134, G); D.box(s + e * 1.6, y(s) + 4.86, z, 0.04, 0.24, 0.32, 0xffe9c0, M.LAMP); } } }
  barrier(p, w, w.road[0] + 0.5, 4, 84, GALV); barrier(p, w, w.road[1] - 0.5, 4, 84, GALV);
  // Steel plates on the roadway, worn blue and grey.
  for (let i = 0; i < 9; i++) { const s = 12 + i * 8.1, o = i % 2 ? -3.4 : 2.6; D.box(s, y(s) + 0.012, o, 2.6, 0.02, 1.5, 0x5f6f86, G, 'b'); }
  const [L, R] = edges(k, p, w), bars = barRail(GALV, 1.15, 0.22); trace(D, w, L, -1, 2.4, bars); trace(D, w, R, 1, 2.4, bars); for (const side of [0, 1] as const) fascia(D, w, 3, 85, side, 0.05, -0.9, GALV, { ribs: 3 });
  joists(D, w, 6, 82, 3, dk, 0.6);
  for (const s of [14, 73]) { bent(p, s, -9.8, 9.4, y(s) - 1.6, 6, (o) => Math.max(-1, p.under(s, o)), GALV); D.box(s, 0.4, -0.2, 2.4, 1.2, 20.6, 0x8d8779, CUT, 'b'); }
  for (const [x, z] of [[62.4, 1835.8], [23.4, 1835.2], [57, 1824.2], [27, 1814.5], [22.4, 1805.2], [58.6, 1804.8]]) piles(k, x, z, 0.9, 2.1, Math.round(x + z)); p.frame();
  apron(k, w, 0, 4, { line: 0 }); apron(k, w, 1, 4, { line: -0.3 });
}

// ------------------------------------------- Fullerton and Diversey ----
/** Plain girder bridges of the last decades: painted steel, a tan parapet with a pipe on it, wall piers with round ends. */
function plain(k: Kit, w: Way, piers: number[], paint: number, lamps: number[], lines: [number, number]) {
  const p = over(k, w), D = p.draw, y = (s: number) => top(w, s), l = long(w), m = (w.edge[0] + w.edge[1]) / 2, half = (w.edge[1] - w.edge[0]) / 2, [L, R] = edges(k, p, w), wall = parapet(0xcabd9f, 0.8, 0x8a9396, 1.05);
  trace(D, w, L, -1, 3.2, wall); trace(D, w, R, 1, 3.2, wall);
  for (let o = -half + 0.35; o <= half - 0.3; o += (half * 2 - 0.7) / 7) for (let i = 0; i < 8; i++) { const a = 3 + ((l - 6) * i) / 8, b = 3 + ((l - 6) * (i + 1)) / 8; strut(D, [a, y(a) - 1.55, m + o], [b, y(b) - 1.55, m + o], 0.12, 1.1, paint); strut(D, [a, y(a) - 2.08, m + o], [b, y(b) - 2.08, m + o], 0.5, 0.07, paint); }
  for (const s of piers) wallPier(p, s, w.edge[0] + 1.6, w.edge[1] - 1.6, y(s) - 2.05, 1.6, 0xc2b698);
  for (const s of [1.8, l - 1.8]) p.box(s, y(s) / 2 - 1.2, m, 2, y(s) + 0.4, half * 2 - 0.2, 0xc2b698, CUT, 'b');
  lamps.forEach((s, i) => { const t = i % 2 ? 1 : -1; davit(p, s, y(s) + 0.12, t < 0 ? w.road[0] - 0.45 : w.road[1] + 0.45, t < 0 ? 1 : -1, 8.8, 2.4, 0x8a9396); });
  apron(k, w, 0, 6, { line: lines[0] }); apron(k, w, 1, 6, { line: lines[1] });
}

// ------------------------------------------- the swing bridge at Cherry ----
/** Railroad bridge Z-6 of 1902: a span that turned on a drum at its north end, held level by a block of concrete on an arm over the track.
 *  Every panel point is taken from the measured drawing, in metres from the south end and above the rail. */
const T = { low: 0, base: [0.4, 7.35, 14.0, 20.8, 27.6, 34.5, 41.6, 46.3, 52.4], up: [[7.3, 7.5], [14.0, 8.1], [20.8, 8.75], [27.6, 9.3], [34.5, 9.8], [44, 10.45], [51.7, 11.9], [57.8, 13.05], [62.1, 11.6], [66.3, 10.55]] as XZ[] };
function swingTruss(S: Shape) {
  const w = WAY.swing as Way; S.at(-457.65, 4.5, 1103, Math.atan2(53, -0.95)); // from the south end towards North Avenue
  const c = CORTEN, U = T.up, at = (q: XZ, z: number) => [q[0], q[1], z]; void w;
  for (const z of [-2.75, 2.75]) {
    const L = (a: number[], b: number[], wz = 0.42, wn = 0.34) => strut(S, a, b, wz, wn, c, G, true), V = (x: number, h = 0.1) => [x, h, z];
    L(V(0.4, 0.3), at(U[0], z), 0.55, 0.5); for (let i = 0; i < 9; i++) L(at(U[i], z), at(U[i + 1], z), 0.5, 0.42); L(at(U[9], z), [70.5, 7.1, z], 0.4, 0.34);
    for (let i = 0; i < 5; i++) laced(S, at(U[i], z), V(U[i][0]), 0.4, 0.26, c, 0x8f555d); // posts
    const X: [XZ, XZ][] = [[U[0], [14.0, 0.2]], [U[1], [7.3, 0.2]], [U[1], [20.8, 0.2]], [U[2], [14.0, 0.2]], [U[2], [27.6, 0.2]], [U[3], [20.8, 0.2]], [U[4], [27.6, 0.2]], [U[5], [34.5, 0.2]]]; X.forEach(([a, b], i) => strut(S, [a[0], a[1], z], [b[0], b[1], z], 0.14, i > 5 ? 0.3 : 0.16, c, G));
    // The tower over the drum, and the arm with its lower chord.
    L(at(U[5], z), V(41.5), 0.5, 0.46); L(at(U[5], z), V(46.5), 0.5, 0.46); L(V(47.6), [52.6, 7.0, z], 0.5, 0.42); L([52.6, 7.0, z], at(U[5], z), 0.4, 0.34); L([52.6, 7.0, z], at(U[7], z), 0.4, 0.34); laced(S, at(U[6], z), [52.6, 7.1, z], 0.4, 0.24, c, 0x8f555d);
    L([52.6, 7.06, z], [70.5, 7.06, z], 0.5, 0.46); laced(S, at(U[7], z), [57.8, 7.1, z], 0.4, 0.24, c, 0x8f555d); L(at(U[7], z), [62.1, 7.2, z], 0.3, 0.26); laced(S, at(U[8], z), [62.1, 7.1, z], 0.36, 0.22, c, 0x8f555d); L(at(U[8], z), [66.3, 7.2, z], 0.3, 0.26); laced(S, at(U[9], z), [66.3, 7.1, z], 0.36, 0.22, c, 0x8f555d);
    laced(S, [52.6, 7, z], V(52.6, -0.4), 0.5, 0.3, c, 0x8f555d); plate(S, [[51.8, 6.3], [53.5, 6.3], [53.7, 7.5], [52.6, 8.0], [51.6, 7.4]], z, 0.44, c); plate(S, [[43.2, 9.4], [44.8, 9.4], [45.1, 10.7], [44, 11], [42.9, 10.6]], z, 0.46, c);
  }
  // Bracing between the two sides.
  for (const [i, q] of U.entries()) { S.box(q[0], q[1], 0, 0.3, 0.3, 5.5, c, G); if (i < 9) for (const e of [1, -1]) S.beam([q[0], q[1], e * 2.7], [U[i + 1][0], U[i + 1][1], -e * 2.7], 0.1, c, G); if (i < 6) { S.box(q[0], q[1] - 1.5, 0, 0.24, 0.24, 5.5, c, G); for (let j = 0; j < 4; j++) { const a = -2.7 + j * 1.35; S.beam([q[0], q[1] - 1.5, a], [q[0], q[1], a + 1.35], 0.08, c, G); S.beam([q[0], q[1], a], [q[0], q[1] - 1.5, a + 1.35], 0.08, c, G); } } }
  // The block: rough concrete between the arms, on beams.
  S.box(66.9, 8.85, 0, 6.6, 3.2, 7.3, 0xa39c8d, M.ROCK); S.box(66.9, 7.15, 0, 6.8, 0.34, 7.5, c, G); S.box(66.9, 10.5, 0, 6.7, 0.14, 7.4, 0xb7b0a1, CUT); for (const x of [64.4, 66.9, 69.4]) S.box(x, 6.9, 0, 0.3, 0.3, 7.4, c, G);
  bar(S, [44, 10.7, 0], [44, 13.2, 0], 0.07, c, G);
}
function swing(k: Kit) {
  const w = WAY.swing as Way, p = over(k, w), D = p.draw, y = (s: number) => top(w, s), rust = 0x8a5a3e; // here s runs south, from North Avenue
  // Track in a strip of rubber matting between plates of steel grating.
  for (let i = 0; i < 10; i++) { const a = -6 + i * 6.6, b = a + 6.6, q = (s: number, u: number, o: number) => [s, y(s) + 0.13 + u, o]; D.quad(q(a, 0.012, 1.3), q(b, 0.012, 1.3), q(b, 0.012, -1.3), q(a, 0.012, -1.3), 0x2a2c2d, M.FABRIC); for (const o of [-0.72, 0.72]) D.quad(q(a, 0.03, o + 0.05), q(b, 0.03, o + 0.05), q(b, 0.03, o - 0.05), q(a, 0.03, o - 0.05), 0x9c8a78, G); if (a >= 0 && b < 54) for (const [m, n] of [[1.3, 2.4], [-2.4, -1.3], [3.05, 3.55], [-3.65, -3.05]]) D.quad(q(a, 0.008, n), q(b, 0.008, n), q(b, 0.008, m), q(a, 0.008, m), 0x9aa09f, M.LOUVER); }
  const [L, R] = edges(k, p, w), mesh: Parameters<typeof trace>[5] = (E, a, b, s, first) => { const u = (q: number[], h: number) => [q[0], q[1] + h, q[2]]; for (const q of first ? [a, b] : [b]) E.beam(u(q, -0.9), u(q, 1.12), 0.12, CORTEN, G); E.beam(u(a, 1.12), u(b, 1.12), 0.11, CORTEN, G); for (const h of [0.12, 1]) E.beam(u(a, h), u(b, h), 0.06, CORTEN, G); E.quad(u(a, 0.14), u(b, 0.14), u(b, 0.98), u(a, 0.98), 0x8f555d, M.CHAINLINK, true); void s; };
  trace(D, w, L, -1, 2, mesh); trace(D, w, R, 1, 2, mesh);
  // Side girders, floor beams, and the drum with its ring of wheels on a bed of broken stone.
  for (const side of [0, 1] as const) fascia(D, w, 1, 53, side, 0, -0.75, CORTEN, { ribs: 2, lip: 0x8f555d }); for (const o of [-2.75, 2.75]) for (let s = 0.5; s < 53; s += 5.25) strut(D, [s, y(s) - 0.95, o], [s + 5.25, y(s + 5.25) - 0.95, o], 0.4, 1.3, CORTEN); joists(D, { ...w, y: w.y.map(([a, b]): XZ => [a, b + 0.4]) }, 2, 52, 2.6, 0x5e343b, 0.55);
  const c = 9.1, g = 2.2; D.cyl(c, 0, g, 3.4, 3.3, 3.3, 28, CORTEN, G, false); D.cyl(c, 0, g + 0.65, g + 0.8, 3.5, 3.5, 28, 0x8f555d, G); D.cyl(c, 0, 3.15, 3.4, 3.6, 3.6, 28, 0x8f555d, G); D.cyl(c, 0, g - 0.35, g - 0.1, 3.9, 3.9, 28, 0x5e343b, G); for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; p.frame(c + Math.cos(a) * 3.62, 0, -Math.sin(a) * 3.62, a); D.tube([[-0.08, g + 0.28, 0], [0.1, g + 0.28, 0]], [0.33, 0.33], 10, rust, G); } p.frame(); D.cyl(c, 0, -1.2, g - 0.3, 5.2, 4.6, 14, 0x9d9484, M.ROCK); p.post(c, 0, 4.4, -1.5, 3.6);
  for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 4.5 + ((i * 37) % 17) * 0.12; D.ball(c + Math.cos(a) * r, g - 0.55 - ((i * 13) % 7) * 0.12, Math.sin(a) * r, 0.45, 0.32, 0.4, 5, [0xb8b0a0, 0xa39b8a, 0xc6bfae][i % 3], M.ROCK); }
  // South abutment, and what the arms rest on.
  p.box(54.8, 1.4, 0, 3, 5.2, 9.4, 0x9a9282, CUT, 'b'); p.box(-0.6, 1.9, 0, 1.6, 4, 8.6, 0xa79d88, CUT, 'b');
  for (const o of [-2.75, 2.75]) { for (const s of [0.6, 6.7, 11.5, 18.8, 25.5, 32.4, 39.2, 46, 52.7]) p.post(s, o, 0.3, 3.5, 11); p.block([[-17.8, -3.7], [-11, -3.7], [-11, 3.7], [-17.8, 3.7]], 11.4, 15.1); }
  // A lamp of the parks at the south end, a life ring, signs for whoever comes from the avenue.
  const S0 = 56.6, h = p.under(S0, 3.4) + 0.05; D.cyl(S0, 3.6, h, h + 0.6, 0.24, 0.18, 10, 0xd6cfbd, CUT); D.cyl(S0, 3.6, h + 0.6, h + 4, 0.13, 0.1, 10, 0xd6cfbd, CUT); D.ball(S0, h + 4.4, 3.6, 0.26, 0.34, 0.26, 12, 0xffe9c0, M.LAMP); D.cyl(S0, 3.6, h + 4.7, h + 4.95, 0.22, 0.05, 10, 0x22282b); p.post(S0, 3.6, 0.22, h, h + 4);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, b = ((i + 1) / 14) * Math.PI * 2; D.beam([54.9, y(55) + 0.85 + Math.sin(a) * 0.32, 3.72 + Math.cos(a) * 0.32], [54.9, y(55) + 0.85 + Math.sin(b) * 0.32, 3.72 + Math.cos(b) * 0.32], 0.12, i % 4 ? 0xe2672c : 0xf1ede2); }
  for (const [o, t, bg, fg] of [[-4.4, 'NO MOTOR VEHICLES', '#f4f2ea', '#23262a'], [4.4, 'MIND THE BLOCK: 11 FEET', '#eda52c', '#23262a']] as [number, string, string, string][]) { const s = -3.2, u = p.under(s, o); D.beam([s, u, o], [s, u + 2.5, o], 0.06, 0x3a4044, G); D.box(s, u + 2.1, o, 0.04, 0.82, 0.72, 0x9aa09f, G); p.board(0.7, 0.8, (q, W, H) => { box(q, 0, 0, W, H, bg); q.strokeStyle = fg; q.lineWidth = W * 0.03; q.strokeRect(W * 0.05, H * 0.05, W * 0.9, H * 0.9); const P = t.split(' '), n = Math.ceil(P.length / 2) || 1, rows = [P.slice(0, 1).join(' '), P.slice(1, n + 1).join(' '), P.slice(n + 1).join(' ')].filter(Boolean); rows.forEach((r, i) => write(q, r, W / 2, H * (0.24 + (i * 0.56) / Math.max(1, rows.length - 1)), W * 0.8, H * 0.2, fg, { weight: 700 })); }, s - 0.035, u + 2.1, o, { a: Math.PI, px: 130, key: `z6${t}` }); p.post(s, o, 0.08, u, u + 2.4); }
  // The date in rivets.
  p.board(1.6, 0.5, (q, W, H) => { box(q, 0, 0, W, H, '#7a434b'); write(q, 'Z-6  1902', W / 2, H / 2, W * 0.86, H * 0.6, '#d8c7c0', { font: SERIF, weight: 700 }); }, 53.2, y(53) + 2.2, 2.98, { a: -Q, px: 90, key: 'z6' });
}

/** Everything that shows from far away: arches, pylons, the swing bridge, the stack by Damen Avenue. */
export function riverMarks(S: Shape) { damenArches(S); northCables(S); halstedArches(S); swingTruss(S); }

/** Register the crossings. */
export function crossings(g: Game) {
  for (const n of Object.keys(WAY) as Name[]) claim(g, WAY[n] as Way, n === 'diversey' ? { to: 78 } : {}); // a footbridge joins Diversey at its east end
  // The tender's houses are drawn whole, so the mapped ones go.
  for (const [x, z] of [[-1546, -276], [-1527.5, -193.4], [-1516.3, -186], [-1451.9, -165.8], [-642.1, 1821.9], [-586.8, 1842.8]]) clear(g, x, z, 4.5, { trees: true, furniture: false, buildings: true });
  // Nothing grows out of the water under a bridge or through its slab.
  for (const n of Object.keys(WAY) as Name[]) { const w = WAY[n] as Way, l = long(w); for (let s = 2; s < l; s += 7) for (const o of [w.edge[0] - 0.5, w.edge[0] / 2, 0, w.edge[1] / 2, w.edge[1] + 0.5]) { const u = (w.b[0] - w.a[0]) / l, v = (w.b[1] - w.a[1]) / l; clear(g, w.a[0] + u * s - v * o, w.a[1] + v * s + u * o, 4, { furniture: false }); } }
  clear(g, -2352.6, -961.5, 5); clear(g, -458.2, 1041, 9, { furniture: false });
  group(g, 'damenbridge', -2333.5, -895, 'chunk', damen); group(g, 'northbridge', -565, 1023, 'chunk', north); group(g, 'halstedbridge', 166, 2000, 'chunk', halsted);
  group(g, 'ashlandbridge', -1534, -245, 'chunk', ashland); group(g, 'websterbridge', -1482, -175, 'chunk', webster);
  group(g, 'divisionwest', -615, 1832, 'chunk', divisionWest); group(g, 'divisioneast', 44, 1820, 'chunk', divisionEast);
  group(g, 'fullertonbridge', -2024, -563, 'chunk', (k) => plain(k, WAY.fullerton as Way, [28, 66], 0x6f7a74, [16, 38, 60, 82], [0.4, 0.5]));
  group(g, 'diverseybridge', -2712, -1359, 'chunk', (k) => plain(k, WAY.diversey as Way, [22, 47, 72], MAROON, [14, 34, 54, 72], [-0.5, -0.3]));
  group(g, 'swingbridge', -458, 1077, 'chunk', swing);
}
