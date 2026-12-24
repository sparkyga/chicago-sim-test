import { M } from '../../game/art';
import type { Game } from '../../game/game';
import type { Shape } from '../../world/build/shape';
import { aim, barrier, barRail, bent, claim, davit, drum, edges, fascia, gate, girder, joists, laced, long, nameplate, over, parapet, pave, piles, pipeRail, plate, pony, portal, rackLeaf, skin, spot, strut, sweep, top, trace, turn, wallPier, weeds, type Leaf, type Way } from './crossings';
import { box, clear, group, SERIF, write, type Kit, type Place } from './kit';
import { bar, stage, type XZ } from './roofs';
import { BELL, BRIDGE } from './west';

/** The crossings of the North Branch and the canal behind Goose Island, drawn after photographs. Lines, heights and the places of tender's
 *  houses and fenders come from the map; the sizes of arches, pylons and trusses from what was published about them. */
const G = M.STEEL, SHINE = M.GLOSS, CUT = M.CONCRETE, Q = Math.PI / 2;

export const WAY: Record<string, Way> = {
  damen: { a: [-2332.6, -842], b: [-2334.4, -947], y: [[-4, 9.16], [0, 9.2], [7, 9.31], [14, 9.41], [21, 9.46], [28, 9.5], [42, 9.53], [56, 9.53], [63, 9.5], [70, 9.43], [77, 9.34], [84, 9.25], [91, 9.15], [98, 8.99], [106, 8.86]], road: [-8.8, 9.3], edge: [-11.8, 11.3], deck: [6.5, 100], span: [-1.5, 107.5], was: [[8.1, -11.4, -7.18, 6.82, 10.62], [98.4, -12.12, -7.91, 6.16, 9.99]],
    ends: [[[-4.2, -10, -6.9, 6.8, 9.6]], [[104.6, -11.8, -8.6, 8.6, 11.1], [113, -11.2, -8, 5.5, 8.1]]],
    lines: [{ kind: 'double', at: [[-4.6, 0], [26, -0.3], [78, -0.7], [98, -0.95], [113.4, -1.1]] }, { kind: 'solid', at: [[8, -6], [98, -6.2]] }, { kind: 'solid', at: [[8, -7], [98, -7.2]] }, { kind: 'solid', at: [[8, 6.7], [98, 6.3]] }, { kind: 'solid', at: [[8, 7.7], [98, 7.3]] }] },
  north: { a: [-636.4, 1023.55], b: [-494.7, 1021.7], y: [[0, 5.37], [10, 5.83], [20, 6.25], [30, 6.6], [40, 6.88], [50, 7.04], [60, 7.11], [71, 7.13], [81, 7.12], [91, 7.05], [101, 6.92], [111, 6.67], [121, 6.34], [131, 5.9], [142, 5.29]], road: [-10.6, 9.4], edge: [-12.6, 12.8], deck: [1, 136], was: [[2.6, -11.51, -6.46, 9.04, 12.88], [134.1, -12.32, -6.83, 8.52, 12.46]],
    ends: [[[-5.2, -11, -8.4, 9.4, 11.8], [-14, -10.1, -6.6, 9.3, 11.6]], [[147, -10.3, -7.2, 7.5, 10.2]]],
    lines: [{ kind: 'double', at: [[-14.4, 1.3], [8, 1.2], [71, 1.05], [130, 0.8], [141, 0.3], [147.4, 0.25]] }, { kind: 'dash', at: [[-13, -2], [8, -2.1], [130, -2.4], [147, -2.9]] }, { kind: 'dash', at: [[-13, 4.5], [8, 4.4], [130, 4.1], [141, 3.4], [147, 3.35]] }, { kind: 'solid', at: [[4, -5.5], [134, -5.7]] }, { kind: 'solid', at: [[4, 7.7], [134, 7.3]] }] },
  halsted: { a: [165.6, 1968.8], b: [166.5, 2032.2], y: [[0, 5.9], [6, 6.02], [13, 6.1], [19, 6.16], [25, 6.2], [32, 6.21], [38, 6.2], [44, 6.17], [51, 6.1], [57, 6.02], [63.4, 5.88]], road: [-8.2, 7.4], edge: [-11.9, 11.8], deck: [0.5, 56], was: [[2.1, -11.4, -7.2, 8.07, 12.29], [53.9, -12.11, -8.08, 7.17, 11.48]],
    ends: [[[-6, -11.1, -8, 8, 11.6], [-17.3, -10.8, -7.8, 8.4, 11.8]], [[70, -11.5, -7.6, 6.6, 10.1]]],
    lines: [{ kind: 'double', at: [[-17.7, 0.4], [0, -0.1], [10, -0.28], [57, -0.63], [70.3, -1]] }, ...[[-5.5, -5.3, -5.8, -6.4], [-4.05, -3.9, -4.4, -4.9], [4.9, 3.6, 3.1, 3], [6.4, 5, 4.5, 4.5]].map(([a, b, c, d]) => ({ kind: 'solid' as const, at: [[-17.6, a], [6, b], [57, c], [70.3, d]] as XZ[] }))] },
  ashland: { a: [-1526.8, -295.6], b: [-1543.8, -196.9], y: [[-36, 8.96], [-30, 9.0], [-24, 9.2], [-18, 9.32], [-12, 9.39], [-6, 9.42], [0, 9.42], [8, 9.38], [17, 9.28], [25, 9.18], [34, 9.16], [42, 9.11], [50, 9.03], [59, 8.93], [67, 8.77], [76, 8.55], [84, 8.33], [92, 8.09], [101, 7.84]], road: [-10.95, 10.95], edge: [-13.4, 13], deck: [29, 95], span: [-36, 102], was: [[30.9, -13.12, -10.75, 7.75, 12.5], [93.4, -13.73, -10.75, 7.75, 12.5]],
    ends: [[[-39, -12.7, -9.6, 9.9, 13.8]], [[106, -14.6, -11.3, 7.2, 12.2]]],
    lines: [{ kind: 'turn', gap: -0.28, at: [[-35, 0.95], [0, 0.6], [50, 0], [95, -0.2], [106.4, -0.6]] }, { kind: 'turn', at: [[-35, -2.15], [0, -2.5], [50, -3.1], [95, -3.3], [106.4, -3.7]] }, { kind: 'dash', at: [[-35, -5.4], [50, -6.3], [106, -6.9]] }, { kind: 'dash', at: [[-35, 4.1], [50, 3.2], [106, 2.6]] }] },
  webster: { a: [-1515, -174], b: [-1449.5, -176.6], y: [[0, 7.6], [6.5, 7.67], [13, 7.76], [20, 7.82], [26, 7.86], [33, 7.86], [39, 7.82], [46, 7.76], [52, 7.7], [59, 7.64], [65.5, 7.58]], road: [-6.35, 5.95], edge: [-9.75, 8.75], deck: [4, 65], was: [[6.1, -9.57, -6.65, 4.46, 8.79], [63.1, -10.04, -5.98, 5.13, 8.67]],
    ends: [[[-4.2, -9.5, -6.7, 4.7, 9.6]], [[72, -10, -5.4, 5.6, 8.3]]], lines: [{ kind: 'double', at: [[-4.6, -1.15], [8, -1.05], [33, -0.8], [58, -0.5], [72.4, -0.2]] }] },
  west: { a: [-646.3, 1832.3], b: [-583.4, 1832], y: [[0, 6.86], [6, 6.9], [13, 6.95], [19, 6.99], [25, 7.03], [31, 7.04], [38, 7.03], [44, 7.01], [50, 6.96], [57, 6.89], [63, 6.82]], road: [-7.85, 8.25], edge: [-9.85, 10.2], deck: [6.3, 56], was: [[8.4, -9.05, -6.92, 7.8, 9.82], [53.9, -9.72, -7.28, 7.17, 9.18]],
    ends: [[[-5, -9.7, -7, 8.5, 11.2], [-11, -9.7, -6.6, 9.4, 12.4], [-14.5, -9.9, -6.5, 11.6, 11.6], [-23.8, -10.2, -6.6, 5.4, 5.4]], [[68, -9.8, -7.6, 7.2, 9.4], [77, -9.7, -7.1, 6.4, 8.8], [88, -10.4, -7.5, 7.4, 10.1]]],
    lines: [{ kind: 'double', at: [[-24.2, 1.1], [-12, 0.9], [1, 0.6]] }, { kind: 'double', at: [[61.5, 0.1], [74, 0], [88.4, 0]] }] },
  east: { a: [0, 1821.1], b: [88.2, 1819.8], y: [[-1, 6.16], [6, 6.42], [13, 6.65], [19, 6.85], [25, 7], [32, 7.12], [38, 7.19], [44, 7.21], [50, 7.15], [57, 7.03], [63, 6.88], [69, 6.67], [76, 6.45], [82, 6.23], [89, 6.02]], road: [-8.2, 6.4], edge: [-10.2, 8.4], deck: [1, 81], span: [-6, 88], was: [[2.9, -10.04, -8.04, 6.24, 8.23], [78.9, -10.44, -8.44, 5.84, 7.85]],
    ends: [[[-4.2, -11.9, -7.9, 6.5, 10]], [[92.5, -10.8, -8.2, 5.7, 8.4]]], lines: [{ kind: 'double', at: [[-4.6, -0.85], [10, -0.95], [44, -1.1], [80, -1.2], [92.9, -1.25]] }] },
  fullerton: { a: [-2075, -562.1], b: [-1974, -564.6], y: [[0, 7.05], [8.4, 7.39], [17, 7.76], [25, 8.06], [34, 8.34], [42, 8.63], [50, 8.83], [59, 8.92], [67, 8.91], [76, 8.8], [84, 8.61], [92, 8.33], [101, 7.95]], road: [-8.8, 9.9], edge: [-12.7, 11.9], deck: [7.5, 91.5], span: [0, 103.5], was: [[9.1, -13.02, -8.75, 8.75, 10.97], [89.6, -12.29, -8.75, 8.75, 11.36]],
    ends: [[[-6, -13.2, -8.9, 8.5, 11.2]], [[104.5, -12.2, -8.7, 8.7, 11.2]]],
    lines: [{ kind: 'double', at: [[-6.4, 1.45], [22, 1.4], [46, -0.1], [105, -0.05]] }, { kind: 'solid', at: [[-6.4, -1.65], [16, -1.65]] }, { kind: 'dash', at: [[16, -1.65], [34, -1.4]] }, { kind: 'dash', at: [[-6, -4.7], [12, -4.8]] }, { kind: 'solid', at: [[30, -4.8], [46, -3.6], [104, -3.6]] }, { kind: 'solid', at: [[-6, 4.8], [22, 4.7], [46, 3.4], [104, 3.4]] }] },
  diversey: { a: [-2761, -1358.4], b: [-2663, -1360.2], y: [[0, 7.58], [8, 7.85], [16, 8.17], [25, 8.5], [33, 8.73], [41, 8.86], [49, 8.92], [57, 8.89], [66, 8.77], [74, 8.57], [82, 8.32], [90, 8.04], [98, 7.76]], road: [-7.1, 6.4], edge: [-11.1, 10.2], deck: [7.5, 93],
    ends: [[[-6.3, -10.9, -7.4, 6.2, 9.5]], [[105.5, -11.2, -7.1, 6.3, 10.1]]],
    lines: [{ kind: 'double', at: [[-6.7, -0.55], [48, -0.35], [105.9, -0.15]] }, { kind: 'dash', at: [[-6, -3.6], [48, -3.4], [102, -3.2]] }, { kind: 'dash', at: [[-6, 2.3], [48, 2.5], [102, 2.6]] }] },
  cortland: { a: [-1209.4, 344.8], b: [-1160.3, 329.8], y: [[0, 6.55], [5, 6.76], [10, 6.98], [15, 7.1], [20, 7.15], [24, 7.18], [29, 7.18], [34, 7.14], [39, 7.07], [44, 6.92], [51.5, 6.65]], road: [-11.35, 11.25], edge: [-13.35, 13.25], deck: [5.8, 44], was: [[7.9, -10.8, -9, 6.5, 9.25], [41.9, -10.8, -9, 6.5, 9.25]],
    ends: [[[-4, -12.4, -9.6, 11, 13.6], [-16, -11.6, -7.8, 8.6, 12], [-26, -10.4, -6.2, 7.2, 10.5]], [[55, -13.4, -10.6, 10, 12.4], [62, -11.8, -8.9, 8, 11], [68.5, -10.6, -6.9, 8.7, 11.2]]],
    lines: [{ kind: 'double', at: [[-28.4, 1], [-16, 0.4]] }, { kind: 'double', at: [[70, 2.75], [71, 2.8]] }, { kind: 'solid', at: [[-28, -4.6], [-12, -5.6], [62, -5.8]] }, { kind: 'solid', at: [[-28, 6.2], [-12, 6], [62, 6.2]] }] },
  swing: { a: [-458.6, 1050], b: [-457.6, 1108], y: [[0, 4.38], [7, 4.47], [50, 4.46], [58, 4.32]], road: [-1.05, 1.6], edge: [-3.65, 3.5] },
};
const RED = 0xcb3d50, BLUE = 0x5580ab, MAROON = 0x71404a, MAUVE = 0x80595a, PALE = 0xb7b19c, BROWN = 0x7a4a43, STONE = 0xc9bda2, GALV = 0x9aa3a4, CORTEN = 0x7a434b;

// --------------------------------------------------------- Damen Avenue ----
/** Two red tubes, 64 m from foot to foot, which carry the road on rods. */
const ARCH = { mid: 58.5, half: 32, rise: 16.6, o: [-9.35, 9.2], r: 0.68 };
const hoop = (s: number) => ARCH.rise * (1 - ((s - ARCH.mid) / ARCH.half) ** 2);
function damenArches(S: Shape) {
  const w = WAY.damen; aim(S, w);
  for (const o of ARCH.o) S.tube(Array.from({ length: 27 }, (_, i) => { const s = ARCH.mid - ARCH.half - 1.5 + ((ARCH.half * 2 + 3) * i) / 26; return [s, top(w, ARCH.mid) + hoop(s), o]; }), Array(27).fill(ARCH.r), 12, RED, SHINE, false);
  // The brick stack of the power house on the north bank.
  S.at(-2352.6, 4.2, -961.5, 0); stage(S, 0, 0, 0, 20, 3.3, 3.1, 8, 0x8a5a46, M.BRICK, { turn: Math.PI / 8 }); stage(S, 0, 0, 20, 20.7, 3.5, 3.3, 8, 0xb0a48e, CUT, { turn: Math.PI / 8, cap: true }); S.cyl(0, 0, 20.6, 50, 2.35, 1.55, 18, 0x97604a, M.BRICK, false); S.cyl(0, 0, 49.2, 50.3, 1.75, 1.8, 18, 0x7d4d3c, M.BRICK); S.cyl(0, 0, 50.31, 50.33, 1.3, 1.3, 14, 0x1c1a19);
}
function damen(k: Kit) {
  const w = WAY.damen, p = over(k, w), D = p.draw, y = (s: number) => top(w, s), rod = 0x7d8488;
  for (const o of ARCH.o) {
    for (let i = 0; i < 10; i++) { const s = ARCH.mid - ARCH.half + (ARCH.half * 2 * (i + 1)) / 11, h = y(ARCH.mid) + hoop(s) - ARCH.r; D.box(s, h - 0.12, o, 0.34, 0.42, 0.2, RED, SHINE); D.cylZ(s, h - 0.32, o, 0.15, 0.3, 8, 0xb9bfc1, G); D.beam([s, h - 0.35, o], [s, y(s) + 0.3, o], 0.075, rod, G); D.cyl(s, o, y(s), y(s) + 0.75, 0.11, 0.06, 8, 0xb9bfc1, G); }
    // Feet: the tube goes down into a block of concrete, which stands on the bank.
    for (const e of [1, -1]) { const s = ARCH.mid + e * (ARCH.half + 0.3), g = Math.min(p.under(s, o), 4); p.box(s, (g - 1.5 + y(s) - 0.2) / 2, o, 4, y(s) + 0.9 - g, 2, 0xb5ad9d, CUT, 'b'); D.box(s - e * 0.2, y(s) + 0.1, o, 2.9, 0.5, 1.36, 0xc4bcab, CUT, 'b'); p.block([[s - 1.2, o - 0.62], [s + 1.2, o - 0.62], [s + 1.2, o + 0.62], [s - 1.2, o + 0.62]], y(s) - 1, y(s) + 2.6); }
  }
  const [L, R] = edges(k, p, w), pipes = pipeRail(RED, [1.14, 0.9, 0.7, 0.5, 0.3, 0.1], 0.075, { lean: 0.12, post: 0.11, code: SHINE }), wall = parapet(0xc6bda9, 0.85, RED);
  for (const [e, t] of [[L, -1], [R, 1]] as [XZ[], 1 | -1][]) { trace(D, w, e, t, 2.5, wall, { to: 27 }); trace(D, w, e, t, 2.5, pipes, { from: 27, to: 91 }); trace(D, w, e, t, 2.5, wall, { from: 91 }); }
  for (const side of [0, 1] as const) { fascia(D, w, 27, 91, side, 0.08, -1.25, 0x8c2f3c, { ribs: 4, lip: RED }); barrier(p, w, w.road[side] + (side ? -0.12 : 0.12), 4, 101, GALV, [[24, 30], [87, 93]]); }
  joists(D, w, 30, 88, 4, 0x6d3a40, 0.7); for (const o of [-6, 0, 6]) for (let s = 30; s < 88; s += 7.25) strut(D, [s, y(s) - 1.25, o], [s + 7.25, y(s + 7.25) - 1.25, o], 0.3, 0.5, 0x6d3a40);
  bent(p, 13, -11.4, 10.9, y(13) - 1, 5, (o) => p.under(13, o)); bent(p, 25, -11.4, 10.9, y(25) - 1, 5, (o) => p.under(25, o)); bent(p, 93.2, -11.4, 10.9, y(93) - 1, 5, (o) => p.under(93.2, o));
  // White posts of rubber keep cars out of the bicycle lanes.
  for (let i = 0; i < 11; i++) for (const o of [-6.6, 7.1]) { const s = 7 + i * 9, h = y(s) + 0.02; D.cyl(s, o, h, h + 0.86, 0.05, 0.045, 7, 0xe9e8e2); D.cyl(s, o, h, h + 0.05, 0.1, 0.09, 8, 0x2b2e30); D.cyl(s, o, h + 0.6, h + 0.72, 0.054, 0.054, 7, 0xb9c0c2, SHINE, false); }
  for (let i = 0; i < 5; i++) { const s = 6 + i * 23, t = i % 2 ? 1 : -1; davit(p, s, y(s) + 0.12, t < 0 ? -9.15 : 9.62, t < 0 ? 1 : -1); }
  for (const [x, z, r] of [[-2346.1, -888.4, 1.4], [-2354.3, -883.4, 1.5], [-2345.3, -881.7, 1.4], [-2314.4, -878.7, 1.5]]) piles(k, x, z, r, 2.3, Math.round(-x)); { const q = k.at(-2352.6, -961.5, 0, 4.2); q.post(0, 0, 3.2, -1, 50); for (let h = 23; h < 49; h += 2.4) { const r = 2.35 - ((h - 20.6) / 29.4) * 0.8; q.draw.cyl(0, 0, h, h + 0.14, r + 0.04, r + 0.04, 18, 0x40352f, 0, false); } } // the stack
}

// --------------------------------------------------------- North Avenue ----
/** Four pylons of two curved steel shells each. Three pipes run from the top of each back to the end of the bridge, black cables
 *  hang from pylon to pylon, and thinner stays hold the slab in between. */
const PYLON = [32.2, 109.4], PO = [-10.95, 9.95], PH = 15.2, SHELL = 0xd6dadb;
function northCables(S: Shape, near = false) {
  const w = WAY.north, y = (s: number) => top(w, s), m = (PYLON[0] + PYLON[1]) / 2, half = (PYLON[1] - PYLON[0]) / 2; if (!near) aim(S, w);
  for (const o of PO) for (const s of PYLON) {
    const t = Math.sign(s - m), b = y(s), N = 9, C = (i: number) => { const f = i / N, q = s - t * half * f; return [q, y(m) + 0.9 + (PH - 1.9) * (1 - f) ** 1.75, o]; }, cable = (...E: number[]) => { for (let i = 0; i < N; i++) for (const e of E) { const a = C(i), c = C(i + 1); S.beam([a[0], a[1], a[2] + e], [c[0], c[1], c[2] + e], e ? 0.075 : 0.1, 0x5a666c, 0); } };
    if (near) { // ribs with lamps behind glass, the outer strands of the cable, its clamps and hangers
      for (let h = 0.9; h < PH; h += 1.45) { S.box(s, b + h, o, 1.05, 0.16, 1.0, 0xbcc2c4, SHINE); for (const e of [1, -1]) S.ball(s + e * 0.82, b + h + 0.72, o, 0.05, 0.36, 0.24, 6, 0x59646a, SHINE); } cable(-0.14, 0.14);
      for (const i of [3, 4, 5, 6, 7]) { const a = C(i); S.box(a[0], a[1], o, 0.42, 0.3, 0.5, 0x2f3639, G); for (const e of [-0.12, 0.12]) S.beam([a[0] + e, a[1], o], [a[0] + e, y(a[0]) + 0.3, o], 0.05, 0x596266, G); }
      continue;
    }
    // Two shells, hollow towards each other, with a slot between them and ribs across it. They narrow towards the top.
    for (const e of [1, -1]) for (let i = 0; i < 5; i++) { const a0 = -1.25 + (2.5 * i) / 5, a1 = -1.25 + (2.5 * (i + 1)) / 5, P = (a: number, h: number, r: number) => [s + e * (0.2 + Math.cos(a) * r * 0.75), h, o + Math.sin(a) * r], f = (h0: number, h1: number, r0: number, r1: number) => { const v = [P(a0, h0, r0), P(a1, h0, r0), P(a1, h1, r1), P(a0, h1, r1)]; if (e > 0) S.quad(v[1], v[0], v[3], v[2], SHELL, SHINE); else S.quad(v[0], v[1], v[2], v[3], SHELL, SHINE); if (e > 0) S.quad(v[0], v[1], v[2], v[3], 0xaeb4b6, 0); else S.quad(v[3], v[2], v[1], v[0], 0xaeb4b6, 0); }; f(b - 6.2, b + 7, 0.82, 0.78); f(b + 7, b + PH - (i === 2 ? 0.55 : i % 4 ? 0.22 : 0), 0.78, 0.7); }
    // Pipes to the anchor block, stays of the side span.
    for (let i = 0; i < 3; i++) S.tube([[s, b + PH - 0.95, o + (i - 1) * 0.05], [s + t * (25.2 - i * 1.3), y(s + t * 25) + 0.35, o + (i - 1) * 0.2]], [0.13, 0.13], 8, 0xb4bbbd, SHINE, false);
    [[12.1, 18.5], [9.4, 12.6], [6.6, 7.2]].forEach(([h, d]) => { S.tube([[s + t * 0.4, b + h, o], [s + t * d, y(s + t * d) + 0.3, o]], [0.085, 0.085], 7, 0xc3c8c9, SHINE, false); S.tube([[s - t * 0.4, b + h, o], [s - t * (d + 2.5), y(s - t * (d + 2.5)) + 0.3, o]], [0.07, 0.07], 6, 0x4a5256, SHINE, false); });
    cable(0); // the main one, half of it from each pylon
  }
}
function north(k: Kit) {
  const w = WAY.north, p = over(k, w), D = p.draw, y = (s: number) => top(w, s), gray = 0xc9cecd; northCables(D, true);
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
}

// ----------------------------------------------------- Halsted, canal ----
const HA = { mid: 32.4, half: 24, rise: 9.2, o: [-8.95, 8.2] };
const bow = (s: number) => HA.rise * (1 - ((s - HA.mid) / HA.half) ** 2);
function halstedArches(S: Shape) {
  const w = WAY.halsted, b = top(w, HA.mid); aim(S, w);
  for (const o of HA.o) { const P: XZ[] = Array.from({ length: 21 }, (_, i) => { const s = HA.mid - HA.half + (HA.half * 2 * i) / 20; return [s, b + bow(s)]; }); girder(S, P, o, 0.95, (i) => 1.05 + 0.25 * Math.abs(i - 10) / 10, BLUE, SHINE); }
  // Three beams join the arches over the roadway.
  for (const d of [-11.2, 0, 11.2]) { const s = HA.mid + d, h = b + bow(s) - 0.05; S.box(s, h, (HA.o[0] + HA.o[1]) / 2, 0.8, 0.85, HA.o[1] - HA.o[0] - 0.9, BLUE, SHINE); for (const [o, t] of [[HA.o[0] + 0.45, 1], [HA.o[1] - 0.45, -1]]) for (const e of [0.4, -0.4]) S.quad([s + e, h - 0.4, o], [s + e, h - 0.4, o + t * 1.3], [s + e, h - 1.05, o], [s + e, h - 1.05, o], BLUE, SHINE, true); }
}
function halsted(k: Kit) {
  const w = WAY.halsted, p = over(k, w), D = p.draw, y = (s: number) => top(w, s), b = y(HA.mid);
  for (const o of HA.o) {
    for (let i = 1; i < 20; i++) { const s = HA.mid - HA.half + (HA.half * 2 * i) / 20, d = HA.half / 10, n = [-(bow(s + d) - bow(s - d)), d * 2], l = Math.hypot(n[0], n[1]); D.box(s + (n[0] / l) * 0.6, b + bow(s) + (n[1] / l) * 0.6, o, 0.12, 0.12, 0.9, 0x6f97be, G); }
    for (let i = 1; i < 10; i++) { const s = HA.mid - HA.half + (HA.half * 2 * i) / 10, h = b + bow(s) - 0.6; D.box(s, h, o, 0.5, 0.35, 0.16, 0x47719c, G); for (const e of [-0.16, 0.16]) { D.beam([s + e, h, o], [s + e, y(s) + 0.2, o], 0.055, 0x8a9296, G); D.cyl(s + e, o, y(s) + 0.1, y(s) + 0.55, 0.06, 0.05, 7, 0xb9bfc1, G); } }
    for (const e of [1, -1]) { const s = HA.mid + e * (HA.half - 0.2); D.box(s, y(s) + 0.1, o, 2.4, 0.6, 1.3, 0x47719c, G, 'b'); p.block([[s - 1.2, o - 0.6], [s + 1.2, o - 0.6], [s + 1.2, o + 0.6], [s - 1.2, o + 0.6]], y(s) - 1, y(s) + 2.2); }
  }
  // Behind the arches stand the massive piers of the bridge before this one, with a ledge at the water.
  for (const [s0, s1] of [[1.5, 11], [54, 62.5]]) { const m = (s0 + s1) / 2, l = s1 - s0; p.box(m, 2, 0, l, 6.2, 24.6, 0x8f887c, M.STONE, 'b'); D.box(m, 0.3, 0, l + 0.9, 0.9, 25.6, 0x7a7468, CUT, 'b'); D.box(m, 5.02, 0, l + 0.3, 0.3, 25, 0xa9a294, CUT); }
  const [L, R] = edges(k, p, w), pipes = pipeRail(GALV, [1.1, 0.74, 0.4], 0.075, { lean: 0.1, post: 0.12, panel: 0xaab3b4 });
  trace(D, w, L, -1, 2.4, pipes); trace(D, w, R, 1, 2.4, pipes); for (const side of [0, 1] as const) fascia(D, w, 7, 58, side, 0.06, -1.2, BLUE, { code: SHINE, ribs: 2.4, lip: 0x6f97be });
  joists(D, w, 12, 53, 3.4, 0x47719c, 0.6); barrier(p, w, w.road[0] - 0.05, 3, 60, GALV, [[6.5, 10], [55, 58.5]]); barrier(p, w, w.road[1] + 0.05, 3, 60, GALV, [[6.5, 10], [55, 58.5]]);
  D.box(20, y(20) - 0.55, w.edge[0] - 0.22, 1.1, 1.1, 0.06, 0xd22f35, 0); D.box(20, y(20) - 0.55, w.edge[1] + 0.22, 1.1, 1.1, 0.06, 0xd22f35, 0); // red boards that mark the channel
}

// ------------------------------------------------------------- Ashland ----
/** A 1930s leaf bridge: flowing maroon trusses, stepped steel masts at their ends, and a tender's house of limestone at two corners. */
function ashland(k: Kit) {
  const w = WAY.ashland, p = over(k, w), D = p.draw, y = (s: number) => top(w, s), m = 63.5, P = [4.7, 4.55, 3.95, 3.2, 2.5, 1.95, 1.6, 1.45], at = (h: number): XZ[] => P.map((v, i) => [m + h * (30.4 - (30.2 * i) / (P.length - 1)), v]);
  for (const o of [-10.6, 10.6]) for (const h of [1, -1]) { pony(D, at(h), o, y, MAROON, 0x835160, { round: 4.6, deep: 4 }); p.fence(m, o, m + h * 34.6, o, 5, 11.6); p.post(m + h * 34.6, o, 0.35, 7, 10); }
  const [L, R] = edges(k, p, w), bars = barRail(MAROON), wall = parapet(STONE, 1.05); for (const [e, t] of [[L, -1], [R, 1]] as [XZ[], 1 | -1][]) { trace(D, w, e, t, 2.6, bars, { from: 30, to: 97 }); trace(D, w, e, t, 3.2, wall, { from: -35.6, to: 30 }); trace(D, w, e, t, 3.2, wall, { from: 97, to: 101 }); }
  for (const side of [0, 1] as const) { fascia(D, w, 31, 96, side, 0.08, -0.7, MAROON, { ribs: 4.2, lip: 0x835160 }); nameplate(p, m, y(m) + 0.75, w.edge[side] + (side ? 0.14 : -0.14), side ? 1 : -1, 'ASHLAND AV.'); }
  joists(D, w, 38, 90, 4.3, 0x55303a, 0.8);
  // Piers in the river, with round fenders in front of them.
  for (const s of [33.5, 93.5]) { wallPier(p, s, -14.6, 14.2, y(s) - 1, 5.4, 0xb3a890); D.box(s, 3.4, -0.2, 5.8, 0.5, 29.4, 0xa1977f, CUT); }
  for (const [x, z] of [[-1555.7, -277.2], [-1536.4, -205.2], [-1524, -199.5], [-1514.6, -194.3], [-1518.6, -254.5], [-1549, -249.6]]) drum(k, x, z, 1.55, 1.9); p.frame();
  for (const s of [-26, -7, 13]) bent(p, s, -13, 12.6, y(s) - 1, 5, (o) => Math.min(p.under(s, o), y(s) - 2.4)); // the slab goes on over the bank
  for (const s of [24.4, 99.4]) for (const o of [-10.75, 10.75]) mast(p, s, y(s) + 0.1, o, s < 60 ? 1 : -1);
  tender(k, -1546, -276, turn(w), 3.6, 17.7, 9.2, 0); tender(k, -1527.5, -193.4, turn(w), 5.4, 16.05, 7.9, 1);
}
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
  const w = WAY.webster, p = over(k, w), D = p.draw, y = (s: number) => top(w, s), m = 32.7, P = [4.25, 4.1, 3.4, 2.75, 2.3, 2.1], at = (h: number): XZ[] => P.map((v, i) => [m + h * (25 - (24.8 * i) / (P.length - 1)), v]);
  for (const o of [-6.75, 6.35]) for (const h of [1, -1]) { pony(D, at(h), o, y, MAUVE, 0x8f6a6a, { deep: 3.6 }); p.fence(m, o, m + h * 26.6, o, 4, 10.4); }
  // Fresh paint over old scribbles, in whatever colour was at hand.
  for (const [s, o, l] of [[14, -6.75, 2.4], [41, -6.75, 3.1], [24, 6.35, 2.2], [52, 6.35, 2.6]]) for (const e of [0.345, -0.345]) D.box(s, y(s) + 0.13, o + e, l, 0.34, 0.02, 0xa39a86, G);
  const [L, R] = edges(k, p, w), bars = barRail(MAUVE, 1.15, 0.2); trace(D, w, L, -1, 2.5, bars); trace(D, w, R, 1, 2.5, bars);
  for (const side of [0, 1] as const) { fascia(D, w, 4, 62, side, 0.08, -0.65, MAUVE, { ribs: 4.1, lip: 0x8f6a6a }); nameplate(p, m, y(m) + 0.75, w.edge[side] + (side ? 0.14 : -0.14), side ? 1 : -1, 'WEBSTER AV.'); }
  joists(D, w, 9, 57, 4.1, 0x5c4040, 0.75);
  // Abutments of rough blocks, and a ledge of concrete before them.
  for (const [s, t] of [[4.4, 1], [61, -1]]) { p.box(s, 2.6, -0.5, 6, 8, 19.6, 0x9f9684, M.STONE, 'b'); p.box(s + t * 3.9, 0.7, -0.5, 2, 3.4, 18, 0xa79d88, CUT, 'b'); D.box(s, 6.62, -0.5, 6.3, 0.34, 20, 0xb9b09a, CUT); }
  for (const [x, z, r] of [[-1501, -164.4, 1.7], [-1454.2, -160.3, 1.7], [-1503, -185.4, 0.85], [-1461.5, -187.2, 0.85]]) piles(k, x, z, r, 1.9, Math.round(-x)); p.frame();
  hut(k, -1516.3, -186, turn(w), 2, 12.4, 7.7); hut(k, -1451.9, -165.8, turn(w), 0, 12.4, 7.65);
}
/** Tender's house of weathered cast concrete from 1916: pilasters, a heavy cornice, blind windows. The north-west one has been shut for years. */
function hut(k: Kit, x: number, z: number, a: number, y0: number, y1: number, deck: number) {
  const p = k.at(x, z, a, 0), D = p.draw, c = 0xb3a893; p.box(0, (y0 - 1.5 + y1 - 1) / 2, 0, 5.6, y1 + 0.5 - y0, 4.4, c, CUT, 'tb'); D.box(0, deck + 0.1, 0, 5.9, 0.7, 4.7, 0xa0957f, CUT); D.box(0, y1 - 1.1, 0, 6.3, 0.5, 5.1, 0xc4baa4, CUT); D.box(0, y1 - 0.65, 0, 5.4, 0.5, 4.2, c, CUT); stage(D, 0, 0, y1 - 0.4, y1 + 0.3, 3.2, 0.4, 4, 0x6d6a60, M.TILE, { turn: Q / 2 });
  for (let i = 0; i < 4; i++) { const q = i * Q, d = i % 2 ? 2.2 : 2.8, l = i % 2 ? 5.6 : 4.4; p.frame(Math.cos(q) * d, 0, -Math.sin(q) * d, q); for (const s of [1, -1]) D.box(0.06, (deck + y1 - 1) / 2, s * (l / 2 - 0.3), 0.18, y1 - 1.4 - deck, 0.6, 0xc4baa4, CUT, 'k'); for (const s of i % 2 ? [-1.15, 1.15] : [0]) { D.box(0.03, deck + 2.3, s, 0.08, 1.7, 1.2, 0x7d7566, M.BOARDS, 'k'); D.box(0.08, deck + 3.3, s, 0.2, 0.3, 1.5, 0xc4baa4, CUT, 'k'); D.box(0.08, deck + 1.35, s, 0.2, 0.16, 1.4, 0xc4baa4, CUT, 'k'); } } p.frame();
}

// ------------------------------------- Cortland and Division, 1902 and 1904 ----
/** Roadway wall under a rack, to bump into and to stand on. */
const curb = (p: Place, f: Leaf, z: number) => { const e = f.tail, g = gate(f), a = Math.min(e, g), b = Math.max(e, g), h = f.y((a + b) / 2); p.block([[a, z - 0.42], [b, z - 0.42], [b, z + 0.42], [a, z + 0.42]], h - 0.6, h + 0.87); p.fence(f.tip, z, g, z, h - 2, h + 1.5); for (const s of [f.crest, g]) p.post(s, z, 0.4, h, h + 6); };
/** The first bridge of its kind, opened in 1902. Three trusses, two roadways, a walk on either side. The survey's slab is wider than the real bridge, and
 *  the trusses keep to its curbs. */
function cortland(k: Kit) {
  const w = WAY.cortland, p = over(k, w), D = p.draw, y = (s: number) => top(w, s), light = 0x9b6c62, dark = 0x3d2927, Z = [-10.95, 0, 10.85], M0 = 26.3, yellow = 0xc79a2e;
  const leaf = (h: 1 | -1): Leaf => ({ tip: M0 + h * 0.2, crest: M0 + h * 10.7, tail: M0 + h * 18.1, n: 4, high: 6.9, low: 1.35, y, paint: BROWN, light, dark });
  for (const h of [1, -1] as const) {
    const f = leaf(h), g = gate(f); for (const z of Z) { rackLeaf(D, f, z, !!z); curb(p, f, z); }
    for (let i = 0; i < 2; i++) { portal(p, g, Z[i] + 0.28, Z[i + 1] - 0.28, y(g) + 4.15, y(g) + 5.7, BROWN, light, dark, i === (h > 0 ? 1 : 0) ? ['1902', 'CORTLAND STREET', 'DRAWBRIDGE'] : ['1997', 'RESTORED', 'STILL HERE']); sweep(D, f.crest - h * 0.75, Z[i] + 0.3, Z[i + 1] - 0.3, y(f.crest) + f.high - 0.1, BROWN, light); for (const e of [0.34, -0.34]) p.board(0.42, 0.62, (q, W, H) => { box(q, 0, 0, W, H, '#e9dfc4'); q.strokeStyle = '#9a7a3c'; q.lineWidth = W * 0.06; q.strokeRect(W * 0.05, H * 0.04, W * 0.9, H * 0.92); for (let j = 0; j < 6; j++) box(q, W * 0.18, H * (0.14 + j * 0.13), W * (j % 2 ? 0.5 : 0.64), H * 0.05, '#6a4a28'); }, g + e * 1.3, y(g) + 3.7, Z[i] + (i ? 0.02 : 0.02), { a: e > 0 ? 0 : Math.PI, px: 60, key: 'maker' }); }
    // Yellow curbs with weeds between them divide the two roadways, a block with the boat signal stands at the truss.
    const e = M0 + h * 18.3, at = (s: number) => k.g.world.floor(...ground(p, s, 0), y(s) + 1).y, bend = (s: number) => (h > 0 ? Math.max(0, (s - 60) * 0.21) : 0), n = 8, L = h > 0 ? 24.7 : 21;
    for (let i = 0; i < n; i++) { const a = e + h * ((L * i) / n), b = e + h * ((L * (i + 1)) / n), m = (a + b) / 2, o = bend(m), t = Math.atan2(bend(a) - bend(b), b - a), H = i ? 0.62 : 1.02, u = at(m); p.frame(m, 0, o, t); D.box(0, u + H / 2 - 0.15, 0, L / n + 0.03, H + 0.3, 1.36, yellow, CUT, 'b'); if (i) { D.box(0, u + H + 0.002, 0, L / n + 0.03, 0.02, 0.9, 0x7a6a4c, 0, 'b'); weeds(D, -L / n / 2, L / n / 2, -0.4, 0.4, u + H, 18, i + 3); } p.bump(-L / n / 2, L / n / 2, -0.68, 0.68, u - 0.5, u + H); }
    p.frame(); { const s = e + h * 0.9, u = at(s) + 1.02; D.beam([s, u, 0], [s, u + 0.55, 0], 0.1, yellow); D.box(s, u + 0.95, 0, 0.3, 0.86, 0.36, yellow); for (const q of [0.74, 1.14]) D.tube([[s + h * 0.13, u + q, 0], [s + h * 0.2, u + q, 0]], [0.13, 0.13], 12, 0xf2a531, M.LAMP); }
    // The gate that stops the road for boats, arm up, and the speed limit on a dark pole.
    const gs = h > 0 ? 55.6 : -4, go = h > 0 ? -12.6 : 13, gy = at2(k, p, gs, go, y(gs)); D.box(gs, gy + 0.65, go, 0.9, 1.3, 0.75, yellow, 0, 'b'); D.box(gs, gy + 1.5, go, 0.5, 0.5, 0.5, yellow); D.tube([[gs, gy + 0.35, go + 0.38], [gs, gy + 0.35, go + 0.6]], [0.3, 0.3], 12, yellow); for (let i = 0; i < 8; i++) D.box(gs + 0.06 * i, gy + 1.7 + i * 0.52, go, 0.08, 0.53, 0.2, i % 2 ? 0xf0eee6 : 0xc8372f); p.post(gs, go, 0.55, gy - 0.5, gy + 1.8);
    const ps = gs + h * 3, po = h > 0 ? -12.9 : 13.2, py = at2(k, p, ps, po, y(ps)); D.cyl(ps, po, py, py + 0.9, 0.24, 0.18, 10, 0x1f2426, G); D.cyl(ps, po, py + 0.9, py + 6.6, 0.15, 0.11, 10, 0x1f2426, G); D.cyl(ps, po, py + 6.4, py + 6.8, 0.12, 0.3, 10, 0x1f2426, G); p.board(0.62, 0.78, (q, W, H) => { box(q, 0, 0, W, H, '#f6f4ec'); q.strokeStyle = '#1d2022'; q.lineWidth = W * 0.03; q.strokeRect(W * 0.05, H * 0.04, W * 0.9, H * 0.92); write(q, '15', W / 2, H * 0.42, W * 0.7, H * 0.5, '#1d2022', { weight: 700 }); write(q, 'M.P.H.', W / 2, H * 0.78, W * 0.6, H * 0.18, '#1d2022', { weight: 700 }); }, ps + h * 0.17, py + 3.1, po, { a: h > 0 ? 0 : Math.PI, px: 110, key: 'mph15' }); p.post(ps, po, 0.2, py - 0.5, py + 5);
  }
  const [L, R] = edges(k, p, w), bars = barRail(BROWN, 1.1, 0.21); trace(D, w, L, -1, 2.3, bars); trace(D, w, R, 1, 2.3, bars); for (const side of [0, 1] as const) { fascia(D, w, 0, 51, side, 0.08, -0.7, BROWN, { ribs: 3.2, lip: light }); nameplate(p, M0, y(M0) + 0.72, w.edge[side] + (side ? 0.14 : -0.14), side ? 1 : -1, 'CORTLAND ST.'); }
  joists(D, w, 13, 40, 3.3, 0x4c3431, 0.8);
  // Limestone piers from the old days, with timber in front of them.
  for (const [s, t] of [[6, 1], [46, -1]]) { p.box(s, 2, 0, 12, 6.8, 27, 0x9d9482, M.STONE, 'b'); D.box(s, 5.3, 0, 12.3, 0.36, 27.3, 0xb5ab95, CUT); for (let i = 0; i < 15; i++) D.beam([s + t * 6.2, -1.4, -12.6 + i * 1.8], [s + t * 6.2, 1.7, -12.6 + i * 1.8], 0.26, i % 3 ? 0x6f6354 : 0x82755f, M.BOARDS); for (const v of [0.5, 1.4]) D.box(s + t * 6.38, v, 0, 0.16, 0.26, 26, 0x5d5346, M.BOARDS); }
  for (const [s, o] of [[13.6, -15.4], [13.6, 15.4], [38.4, -15.4], [38.4, 15.4]]) { const [x, , z] = p.world(s, 0, o); piles(k, x, z, 0.8, 2.2, Math.round(s * 3 + o)); } p.frame();
  house(p);
  // The tender's bell, on the walk beside the house.
  const b = k.at(BELL[0], BELL[1], BRIDGE.a, k.g.world.floor(BELL[0], BELL[1], 1e4).y), E = b.draw, brass = 0xc79a3c;
  E.cyl(0, 0, -0.1, 0.2, 0.26, 0.22, 12, 0x24282a, SHINE); E.cyl(0, 0, 0.2, 2.15, 0.07, 0.06, 10, 0x24282a, SHINE); E.beam([0, 2.1, -0.42], [0, 2.1, 0.42], 0.09, 0x24282a, SHINE); for (const s of [1, -1]) E.beam([0, 1.45, s * 0.38], [0, 2.1, s * 0.38], 0.07, 0x24282a, SHINE);
  E.tube([[0.34, 2.0, 0], [0.34, 1.93, 0], [0.34, 1.78, 0], [0.34, 1.6, 0], [0.34, 1.5, 0]], [0.05, 0.13, 0.17, 0.2, 0.27], 14, brass, SHINE); E.beam([0, 2.1, 0], [0.34, 2.02, 0], 0.07, 0x24282a, SHINE); E.ball(0.34, 1.48, 0, 0.055, 0.07, 0.055, 8, 0x3a3f41, SHINE); E.beam([0.34, 1.46, 0], [0.34, 1.1, 0], 0.018, 0xd9d0b8); E.ball(0.34, 1.08, 0, 0.04, 0.05, 0.04, 6, 0xb3271f);
  b.post(0, 0, 0.16, 0, 2.2);
}
const ground = (p: Place, s: number, o: number): [number, number] => { const [x, , z] = p.world(s, 0, o); return [x, z]; };
const at2 = (k: Kit, p: Place, s: number, o: number, y: number) => { const [x, z] = ground(p, s, o); return skin(k, x, z, y); };
/** The house of the bridge tender, moved out by the width that the slab has too much: brick, big windows towards the river, a hipped roof. */
function house(p: Place) {
  const D = p.draw, s = 47.55, o = -15.7, y0 = 0.2, d = 6.7, t = 12, brick = 0x8a5345; p.box(s, (y0 - 1.6 + d) / 2, o, 5.9, d - y0 + 1.6, 3.9, 0x9d9482, M.STONE, 'tb'); D.box(s, d + 0.1, o, 6.2, 0.34, 4.2, 0xb5ab95, CUT); p.box(s, (d + t - 1.2) / 2, o, 5.7, t - 1.2 - d, 3.7, brick, M.BRICK, 'tb'); D.box(s, t - 1.12, o, 6.7, 0.2, 4.7, 0x5c4a40, G);
  const e = t - 1.02, A = [[s - 3.35, e, o - 2.35], [s + 3.35, e, o - 2.35], [s + 3.35, e, o + 2.35], [s - 3.35, e, o + 2.35]], r = [[s - 1.3, t, o], [s + 1.3, t, o]]; D.quad(A[3], A[2], r[1], r[0], 0x6d5f55, M.SHINGLE); D.quad(A[1], A[0], r[0], r[1], 0x6d5f55, M.SHINGLE); D.quad(A[0], A[3], r[0], r[0], 0x6d5f55, M.SHINGLE); D.quad(A[2], A[1], r[1], r[1], 0x6d5f55, M.SHINGLE);
  for (const [z, q] of [[1.87, 1], [-1.87, -1]]) for (const u of [-1.8, 0, 1.8]) { if (q > 0 && u > 1) { D.box(s + u, d + 1.1, o + z, 0.95, 2.1, 0.08, 0x4b3a33, G); D.box(s + u, d + 1.62, o + z + 0.05, 0.6, 0.7, 0.03, 0x2b343b, M.WINDOW); continue; } D.box(s + u, d + 1.95, o + z, 1.3, 1.75, 0.08, 0xd9cdb4, 0); D.box(s + u, d + 1.95, o + z + q * 0.05, 1.1, 1.55, 0.03, 0x2b343b, M.WINDOW); D.box(s + u, d + 1.95, o + z + q * 0.07, 0.06, 1.55, 0.03, 0xd9cdb4); D.box(s + u, d + 1.03, o + z + q * 0.06, 1.44, 0.12, 0.2, 0xb5ab95, CUT); }
  for (const q of [1, -1]) for (const u of [-0.9, 0.9]) { D.box(s + q * 2.87, d + 1.95, o + u, 0.08, 1.75, 1.3, 0xd9cdb4, 0); D.box(s + q * 2.92, d + 1.95, o + u, 0.03, 1.55, 1.1, 0x2b343b, M.WINDOW); D.box(s + q * 2.94, d + 1.95, o + u, 0.03, 1.55, 0.06, 0xd9cdb4); }
}
/** The west bridge on Division is the younger sister from 1904, in pale paint and rust, with a clapboard hut for the tender. */
function divisionWest(k: Kit) {
  const w = WAY.west, p = over(k, w), D = p.draw, y = (s: number) => top(w, s), light = 0xc9c3ae, dark = 0x7a5a41, Z = [-8.45, 0.15, 8.7];
  const leaf = (h: 1 | -1): Leaf => ({ tip: 31.6 + h * 0.2, crest: 31.6 + h * 18.7, tail: 31.6 + h * 27.6, high: 7.2, low: 1.45, y, paint: PALE, light, dark });
  for (const h of [1, -1] as const) { const f = leaf(h), g = gate(f); for (const z of Z) { rackLeaf(D, f, z, z !== 0.15); curb(p, f, z); } for (let i = 0; i < 2; i++) { portal(p, g, Z[i] + 0.28, Z[i + 1] - 0.28, y(g) + 4.5, y(g) + 6.05, PALE, light, dark, ['1904', 'DIVISION STREET', 'NORTH BRANCH']); sweep(D, f.crest - h * 0.75, Z[i] + 0.3, Z[i + 1] - 0.3, y(f.crest) + f.high - 0.1, PALE, light); } }
  // Rust runs down where the water stands.
  for (let i = 0; i < 40; i++) { const s = 6 + ((i * 7.3) % 52), z = Z[i % 3], t = i % 2 ? 1 : -1; D.box(s, y(s) + 0.13, z + t * 0.34, 0.3 + (i % 3) * 0.3, 0.44, 0.02, i % 4 ? 0x9a6a45 : 0x7d4d33, G); }
  const [L, R] = edges(k, p, w), bars = barRail(PALE, 1.1, 0.22); trace(D, w, L, -1, 2.4, bars); trace(D, w, R, 1, 2.4, bars); for (const side of [0, 1] as const) { fascia(D, w, 1, 62, side, 0.08, -0.8, PALE, { ribs: 3.6, lip: light }); nameplate(p, 31.6, y(31) + 0.72, w.edge[side] + (side ? 0.14 : -0.14), side ? 1 : -1, 'DIVISION ST.'); }
  joists(D, w, 8, 56, 3.8, 0x6d685a, 0.75);
  for (const s of [5, 57.8]) { p.box(s, 2.1, 0.2, 6, 7.2, 20.6, 0x9a9282, CUT, 'b'); D.box(s, 5.6, 0.2, 6.3, 0.34, 20.9, 0xaea691, CUT); }
  // Round fenders with yellow caps, where the map has them.
  for (const [x, z] of [[-647.9, 1813.4], [-642.2, 1814.8], [-601.4, 1821.9], [-596.6, 1821.8], [-596.8, 1831.8], [-631.9, 1832.8], [-589.6, 1846.3], [-585.2, 1846.6], [-623.9, 1849.1], [-629.7, 1849.4]]) { const q = k.at(x, z, 0, 0), E = q.draw; E.cyl(0, 0, -1.4, 2.3, 1, 1, 16, 0x4b463c, G); E.cyl(0, 0, 1.75, 2.32, 1.05, 1.05, 16, 0xcdbb52, 0); E.cyl(0, 0, 0.5, 0.6, 1.04, 1.04, 16, 0x6d5a45, G, false); q.post(0, 0, 1.05, -1.5, 2.3); } p.frame();
  // Two huts for the tenders, clapboard on a frame of posts.
  for (const [s, o, l, d] of [[4.2, -11.95, 5.6, 3.2], [59.4, 12.2, 7.2, 3.4]]) {
    const b = y(s) - 0.25, t = Math.sign(o), h = 3; p.box(s, b + h / 2, o, l, h, d, 0xb9b8ab, M.BOARDS, 'b'); D.box(s, b + h + 0.1, o, l + 0.6, 0.2, d + 0.6, 0x6d6f6a, G); D.box(s, b - 0.15, o, l + 0.4, 0.3, d + 0.3, 0x7a766a, G); for (const e of [-l / 2 + 0.3, 0, l / 2 - 0.3]) for (const u of [-d / 2 + 0.2, d / 2 - 0.2]) D.beam([s + e, -1.2, o + u], [s + e, b, o + u], 0.28, 0x6b675c, G); for (const u of [-1, 1]) D.beam([s - l / 2 + 0.3, 1, o + u * (d / 2 - 0.2)], [s + l / 2 - 0.3, b - 0.4, o + u * (d / 2 - 0.2)], 0.16, 0x6b675c, G); p.block([[s - l / 2, o - d / 2], [s + l / 2, o - d / 2], [s + l / 2, o + d / 2], [s - l / 2, o + d / 2]], -1.4, b);
    for (const e of [-l / 4, l / 4]) for (const u of [1, -1]) { D.box(s + e, b + 1.8, o + u * (d / 2 + 0.02), 1.2, 1.05, 0.06, 0xe8e4d6); D.box(s + e, b + 1.8, o + u * (d / 2 + 0.06), 1, 0.85, 0.04, 0x2b343b, M.WINDOW); D.box(s + e, b + 1.8, o + u * (d / 2 + 0.085), 0.05, 0.85, 0.02, 0xe8e4d6); } for (const q of [1, -1]) { D.box(s + q * (l / 2 + 0.02), b + 1.8, o, 0.06, 1.05, 1.3, 0xe8e4d6); D.box(s + q * (l / 2 + 0.06), b + 1.8, o, 0.04, 0.85, 1.1, 0x2b343b, M.WINDOW); } D.box(s, b + 1.05, o - t * (d / 2 + 0.03), 0.9, 2.05, 0.06, 0x7f7a6c, M.BOARDS);
  }
}
/** The east bridge over the canal is a stopgap of galvanised panels, bolted together like a toy, since the old one went. */
function divisionEast(k: Kit) {
  const w = WAY.east, p = over(k, w), D = p.draw, y = (s: number) => top(w, s), dk = 0x737d80, Z = [-8.55, 6.75];
  for (const z of Z) for (const e of [0.35, -0.35]) for (const [s0, s1, lo, hi] of [[5, 83, 0.1, 1.75], [22, 66, 1.95, 3.9]]) {
    const n = Math.round((s1 - s0) / 1.55); for (const h of [lo, hi]) for (let i = 0; i < 12; i++) { const s = s0 + ((s1 - s0) * i) / 12, t = s0 + ((s1 - s0) * (i + 1)) / 12; strut(D, [s, y(s) + h, z + e], [t, y(t) + h, z + e], 0.12, 0.16, GALV, 0); }
    for (let i = 0; i <= n; i++) { const s = s0 + ((s1 - s0) * i) / n, t = s + (s1 - s0) / n; D.beam([s, y(s) + lo, z + e], [s, y(s) + hi, z + e], 0.08, dk); if (i < n) { D.beam([s, y(s) + lo, z + e], [t, y(t) + hi, z + e], 0.07, GALV); D.beam([s, y(s) + hi, z + e], [t, y(t) + lo, z + e], 0.07, GALV); } }
    if (e > 0) for (const s of [s0, (s0 + s1) / 2, s1]) D.box(s, y(s) + hi, z, 0.14, 0.1, 0.8, dk, G);
  }
  for (const z of Z) { p.fence(5, z, 83, z, 5, 9.2); for (const s of [22, 66]) { D.beam([s, y(s) + 3.9, z], [s, y(s) + 5, z], 0.09, dk, G); for (const e of [0.3, -0.3]) { D.box(s + e, y(s) + 4.9, z, 0.3, 0.34, 0.42, 0x2c3134, G); D.box(s + e * 1.6, y(s) + 4.86, z, 0.04, 0.24, 0.32, 0xffe9c0, M.LAMP); } } }
  barrier(p, w, w.road[0] + 0.5, 4, 84, GALV); barrier(p, w, w.road[1] - 0.5, 4, 84, GALV);
  // Steel plates on the roadway, worn blue and grey.
  for (let i = 0; i < 9; i++) { const s = 12 + i * 8.1, o = i % 2 ? -3.4 : 2.6; D.box(s, y(s) + 0.012, o, 2.6, 0.02, 1.5, 0x5f6f86, G, 'b'); }
  const [L, R] = edges(k, p, w), bars = barRail(GALV, 1.15, 0.22, 0); trace(D, w, L, -1, 2.4, bars); trace(D, w, R, 1, 2.4, bars); for (const side of [0, 1] as const) fascia(D, w, 3, 85, side, 0.05, -0.9, GALV, { code: 0, ribs: 3 });
  joists(D, w, 6, 82, 3, dk, 0.6);
  for (const s of [14, 73]) { bent(p, s, -9.8, 8, y(s) - 1.6, 6, (o) => Math.max(-1, p.under(s, o)), GALV); D.box(s, 0.4, -0.2, 2.4, 1.2, 20.6, 0x8d8779, CUT, 'b'); }
  for (const [x, z] of [[62.4, 1835.8], [23.4, 1835.2], [57, 1824.2], [27, 1814.5], [22.4, 1805.2], [58.6, 1804.8]]) piles(k, x, z, 0.9, 2.1, Math.round(x + z)); p.frame();
}

// ------------------------------------------- Fullerton and Diversey ----
/** Plain girder bridges of the last decades: painted steel, a tan parapet with a pipe on it, wall piers with round ends. */
function plain(k: Kit, w: Way, piers: number[], paint: number, lamps: number[], drums: number[][], skew = 0) {
  const p = over(k, w), D = p.draw, y = (s: number) => top(w, s), l = long(w), m = (w.edge[0] + w.edge[1]) / 2, half = (w.edge[1] - w.edge[0]) / 2, [L, R] = edges(k, p, w), wall = parapet(0xcabd9f, 0.8, 0x8a9396, 1.05);
  trace(D, w, L, -1, 3.2, wall); trace(D, w, R, 1, 3.2, wall);
  for (let o = -half + 0.35; o <= half - 0.3; o += (half * 2 - 0.7) / 7) for (let i = 0; i < 8; i++) { const a = 3 + ((l - 6) * i) / 8, b = 3 + ((l - 6) * (i + 1)) / 8; strut(D, [a, y(a) - 1.55, m + o], [b, y(b) - 1.55, m + o], 0.12, 1.1, paint); strut(D, [a, y(a) - 2.08, m + o], [b, y(b) - 2.08, m + o], 0.5, 0.07, paint); }
  for (const s of piers) wallPier(p, s, w.edge[0] + 0.8, w.edge[1] - 0.8, y(s) - 2.05, 1.7, 0xc2b698, -1.4, skew);
  for (const s of [1.8, l - 1.8]) p.box(s, y(s) / 2 - 1.2, m, 2, y(s) + 0.4, half * 2 - 0.2, 0xc2b698, CUT, 'b');
  lamps.forEach((s, i) => { const t = i % 2 ? 1 : -1; davit(p, s, y(s) + 0.12, t < 0 ? w.road[0] - 0.45 : w.road[1] + 0.45, t < 0 ? 1 : -1, 8.8, 2.4, 0x8a9396); });
  for (const [x, z, r] of drums) drum(k, x, z, r, 1.8);
}

// ------------------------------------- two swing bridges of the railroad ----
/** Railroad bridge Z-2 of 1902: a span that turned on a drum at its north end, held level by a block of concrete on an arm over the track.
 *  Every panel point is taken from the measured drawing, in metres from the south end and above the rail. */
const TOPS: XZ[] = [[7.3, 7.5], [14.0, 8.1], [20.8, 8.75], [27.6, 9.3], [34.5, 9.8], [44, 10.45], [51.7, 11.9], [57.8, 13.05], [62.1, 11.6], [66.3, 10.55]];
function swingTruss(S: Shape) {
  S.at(-457.65, 4.5, 1103, Math.atan2(53, -0.95)); // from the south end towards North Avenue
  const c = CORTEN, U = TOPS, at = (q: XZ, z: number) => [q[0], q[1], z];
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
  const w = WAY.swing, p = over(k, w), D = p.draw, y = (s: number) => top(w, s), rust = 0x8a5a3e; // here s runs south, from North Avenue
  // Track in a strip of rubber matting, from the avenue over the bridge to the island; steel grating and planks beside it.
  const h0 = (s: number, o: number) => at2(k, p, s, o, y(s) + 0.12), hi = (s: number, o0: number, o1: number) => Math.max(...[-0.3, 0, 0.3].flatMap((d) => [o0, (o0 + o1) / 2, o1].map((o) => h0(s + d, o)))), q = (s: number, h: number, o: number) => [s, h, o];
  const strip = (a: number, b: number, o0: number, o1: number, u: number, c: number, code: number, w0 = o0, w1 = o1) => { const n = Math.max(1, Math.round((b - a) / 0.8)); for (let i = 0; i < n; i++) { const s = a + ((b - a) * i) / n, t = a + ((b - a) * (i + 1)) / n, [l, r] = [hi(s, w0, w1) + u, hi(t, w0, w1) + u]; D.quad(q(s, l, o1), q(t, r, o1), q(t, r, o0), q(s, l, o0), c, code); } };
  strip(-18.6, -0.6, -4.4, -1.35, 0.02, 0xcfc7b6, CUT); strip(-18.6, -0.6, 1.35, 4.4, 0.02, 0xcfc7b6, CUT); for (const o of [-1, 1]) strip(-10.5, -4, o > 0 ? 1.5 : -4.2, o > 0 ? 4.2 : -1.5, 0.035, 0xd9d6cb, M.ROCK);
  // Two black mats and the rails lie flush in the avenue, too.
  for (const [a, b] of [[-37.5, -20.4], [-20.4, 70]]) { strip(a, b, -1.35, 1.35, 0.03, 0x2a2c2d, M.FABRIC); for (const o of [-0.72, 0.72]) strip(a, b, o - 0.045, o + 0.045, 0.05, 0x9c8a78, SHINE, -1.35, 1.35); }
  for (const o of [-2.6, -1.42, 2.48, 1.42]) strip(0.4, 52.8, Math.min(o, Math.sign(o) * 1.42), Math.max(o, Math.sign(o) * 1.42), 0.012, 0x9aa09f, M.LOUVER);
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
  const S0 = 56.6, h = p.under(S0, 3.4) + 0.05; D.cyl(S0, 3.6, h, h + 0.6, 0.24, 0.18, 10, 0xd6cfbd, CUT); D.cyl(S0, 3.6, h + 0.6, h + 4, 0.13, 0.1, 10, 0xd6cfbd, CUT); D.ball(S0, h + 4.4, 3.6, 0.26, 0.34, 0.26, 12, 0xfff6e8, M.LAMP); D.cyl(S0, 3.6, h + 4.7, h + 4.95, 0.22, 0.05, 10, 0x22282b); p.post(S0, 3.6, 0.22, h, h + 4);
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, b = ((i + 1) / 14) * Math.PI * 2; D.beam([54.9, y(55) + 0.85 + Math.sin(a) * 0.32, 3.72 + Math.cos(a) * 0.32], [54.9, y(55) + 0.85 + Math.sin(b) * 0.32, 3.72 + Math.cos(b) * 0.32], 0.12, i % 4 ? 0xe2672c : 0xf1ede2); }
  for (const [o, t, bg, fg] of [[-4.4, 'NO MOTOR VEHICLES', '#f4f2ea', '#23262a'], [4.4, 'UNEVEN SURFACE AHEAD', '#eda52c', '#23262a']] as [number, string, string, string][]) { const s = -12.4, u = h0(s, o); D.beam([s, u, o], [s, u + 2.5, o], 0.06, 0x3a4044, G); D.box(s, u + 2.1, o, 0.04, 0.82, 0.72, 0x9aa09f, G); p.board(0.7, 0.8, (q, W, H) => { box(q, 0, 0, W, H, bg); q.strokeStyle = fg; q.lineWidth = W * 0.03; q.strokeRect(W * 0.05, H * 0.05, W * 0.9, H * 0.9); const P = t.split(' '), n = Math.ceil(P.length / 2) || 1, rows = [P.slice(0, 1).join(' '), P.slice(1, n + 1).join(' '), P.slice(n + 1).join(' ')].filter(Boolean); rows.forEach((r, i) => write(q, r, W / 2, H * (0.24 + (i * 0.56) / Math.max(1, rows.length - 1)), W * 0.8, H * 0.2, fg, { weight: 700 })); }, s - 0.035, u + 2.1, o, { a: Math.PI, px: 130, key: `z2${t}` }); p.post(s, o, 0.08, u, u + 2.4); }
  // The date in rivets.
  p.board(1.6, 0.5, (q, W, H) => { box(q, 0, 0, W, H, '#7a434b'); write(q, 'Z-2  1902', W / 2, H / 2, W * 0.86, H * 0.6, '#d8c7c0', { font: SERIF, weight: 700 }); }, 53.2, y(53) + 2.2, 2.98, { a: -Q, px: 90, key: 'z2' });
}

/** Bridge Z-6 of 1899, on the line that is now the trail west of Ashland. It turned on a pier at the east bank, and a cabin rides on its long
 *  arm. No train has needed it for years. Outline from the map, shape after a survey photograph from the air. */
function bloomingdale(k: Kit) {
  const p = k.at(-1131.7, 489.7, Math.atan2(27.3, 47), 0), D = p.draw, R = 5.15, rust = 0x7a5240, old = 0x8f6a55, l = 54.4, pv = 34, dep = (s: number) => 1.55 + 0.95 * Math.max(0, 1 - Math.abs(s - pv) / (s < pv ? 30 : 19));
  const span = (s0: number, s1: number, d: (s: number) => number) => { const n = Math.round((s1 - s0) / 1.8); for (const o of [-1.5, 1.5]) for (let i = 0; i < n; i++) { const a = s0 + ((s1 - s0) * i) / n, b = s0 + ((s1 - s0) * (i + 1)) / n, t = R - 0.26, w = 0.06; for (const e of [w, -w]) { const v = [[a, t - d(a), o + e], [b, t - d(b), o + e], [b, t, o + e], [a, t, o + e]]; if (e > 0) D.quad(v[0], v[1], v[2], v[3], rust, G); else D.quad(v[1], v[0], v[3], v[2], rust, G); } strut(D, [a, t, o], [b, t, o], 0.42, 0.07, old); strut(D, [a, t - d(a), o], [b, t - d(b), o], 0.42, 0.07, old); D.box(a, t - d(a) / 2, o, 0.09, d(a), 0.34, old, G); if (i % 2 && o > 0) { D.beam([a, t - 0.2, -1.5], [a, t - d(a) + 0.2, 1.5], 0.1, rust, G); D.beam([a, t - d(a) + 0.2, -1.5], [a, t - 0.2, 1.5], 0.1, rust, G); } } p.block([[s0, -1.7], [s1, -1.7], [s1, 1.7], [s0, 1.7]], R - 1.8, R - 0.08); };
  span(0.2, l, dep); span(-18.4, -0.2, () => 1.1);
  for (let i = 0; i < 128; i++) { const s = -18.2 + i * 0.567; if (Math.abs(s) < 0.2) continue; D.box(s, R - 0.13, 0, 0.24, 0.2, 3.2 + (i % 7 === 0 ? 0.5 : 0), [0x5d5148, 0x6b5e52, 0x554a41][i % 3], M.BOARDS, 'blr'); } for (const o of [-0.72, 0.72]) { D.box(17.9, R + 0.04, o, 82, 0.13, 0.07, 0x8c5b40, SHINE, 'b'); }
  // Planks for the crew on the north side, with a railing that has seen better days, and the cabin.
  D.box(24, R - 0.06, -2.15, 60, 0.07, 1, 0x8a7d6b, M.BOARDS, 'b'); for (let i = 0; i < 22; i++) { const s = -5.5 + i * 2.8; if (s > 21.8 && s < 28.6) continue; D.beam([s, R - 0.4, -2.62], [s, R + 1.02, -2.62], 0.06, rust, G); if (i % 9 !== 4 && !(s + 2.8 > 21.8 && s < 28)) for (const h of [0.98, 0.52]) D.beam([s, R + h, -2.62], [s + 2.8, R + h, -2.62], 0.045, rust, G); }
  p.box(25.1, R + 1.2, -3.35, 4.7, 2.5, 1.5, 0xb4ad9b, M.BOARDS, 'b'); D.box(25.1, R + 2.5, -3.35, 5.1, 0.14, 1.9, 0x54504a, G); D.box(25.1, R - 0.2, -3.2, 4.9, 0.3, 1.9, rust, G); for (const s of [23.2, 27]) D.beam([s, R - 1.7, -1.6], [s, R - 0.3, -4], 0.14, rust, G); for (const s of [23.7, 25.1, 26.5]) for (const o of [-4.12, -2.58]) { if (o > -3 && s === 25.1) { D.box(s, R + 0.95, o, 0.8, 1.9, 0.05, 0x6d5a45, M.BOARDS); continue; } D.box(s, R + 1.5, o, 0.95, 0.85, 0.05, 0x9a937f); D.box(s, R + 1.5, o + (o < -3 ? -0.03 : 0.03), 0.75, 0.65, 0.03, 0x39424a, M.WINDOW); }
  // It rests on an island in the river, turns on the pier at the bank, and ends at a wall.
  D.cyl(pv, 0, 1.7, R - 0.26 - dep(pv), 2.1, 2.1, 24, rust, G); D.cyl(pv, 0, 2, 2.14, 2.35, 2.35, 24, old, G); D.cyl(pv, 0, -1.4, 1.75, 3.6, 3.3, 20, 0x9a9282, CUT); p.post(pv, 0, 3.3, -1.4, 2.4);
  D.cyl(-0.9, 1, -1.4, 0.7, 4.1, 3.9, 18, 0x8f877a, CUT); p.post(-0.9, 1, 4, -1.4, 0.7); p.box(-0.1, 2, 0, 1.8, 3.8, 5, 0x9a9282, CUT, 'b'); p.floors.quad(p.world(-3.5, 0.72, -2), p.world(2, 0.72, -2), p.world(2, 0.72, 4), p.world(-3.5, 0.72, 4));
  for (const [a, b] of [[-28.5, -18.2], [54.6, 60.5]]) { p.box((a + b) / 2, R / 2 - 0.9, 0, b - a, R + 1.5, 4.6, 0x9a9282, CUT, 'tb'); D.box((a + b) / 2, R - 0.16, 0, b - a, 0.06, 4.5, 0x94877b, M.ROCK); for (const o of [-2.2, 2.2]) D.box((a + b) / 2, R - 0.02, o, b - a, 0.3, 0.3, 0xa8a08f, CUT); }
  for (const [a, b] of [[-28.5, 17], [17, 60.5]]) p.floors.quad(p.world(a, R - 0.03, -2.6), p.world(b, R - 0.03, -2.6), p.world(b, R - 0.03, 1.9), p.world(a, R - 0.03, 1.9), 0.25);
  // The track goes on over the old roadbed, and weeds have it.
  for (const [a, b] of [[-56, -29], [61, 84]]) { const n = Math.round((b - a) / 0.8); for (let i = 0; i < n; i++) { const s = a + ((b - a) * i) / n, o = s < 0 ? -((s + 29) ** 2) * 0.004 : 0, u = p.under(s, o); D.box(s, u + 0.05, o, 0.24, 0.14, 2.5, [0x5d5148, 0x6b5e52, 0x554a41][i % 3], M.BOARDS, 'b'); if (i) { const t = a + ((b - a) * (i - 1)) / n, m = t < 0 ? -((t + 29) ** 2) * 0.004 : 0, v = p.under(t, m); for (const e of [-0.72, 0.72]) strut(D, [t, v + 0.18, m + e], [s, u + 0.18, m + e], 0.07, 0.13, 0x8c5b40, SHINE); } } weeds(D, a, b, -2.2, 2.2, (s, o) => p.under(s, o), 64, Math.round(b)); }
  weeds(D, -28.5, -18.2, -2, 2, R - 0.12, 34, 4); weeds(D, 54.8, 60.5, -2, 2, R - 0.12, 24, 8);
  for (const [s, o] of [[-26.8, 0], [58.6, 0]]) { const y = R; for (const e of [-1.25, 1.25]) { D.beam([s - 0.25, y - 0.1, o + e], [s, y + 1, o + e], 0.09, 0xd9d5c8); D.beam([s + 0.25, y - 0.1, o + e], [s, y + 1, o + e], 0.09, 0xd9d5c8); } for (const a of [0, Math.PI]) p.board(2.9, 0.42, (c, W, H) => { box(c, 0, 0, W, H, '#f1efe6'); for (let j = -1; j < 9; j += 2) { c.fillStyle = '#d8632c'; c.beginPath(); c.moveTo((W * j) / 8, H); c.lineTo((W * (j + 1)) / 8, H); c.lineTo((W * (j + 2)) / 8, 0); c.lineTo((W * (j + 1)) / 8, 0); c.fill(); } }, s + (a ? -0.04 : 0.04), y + 0.88, o, { a, px: 60, key: 'horse' }); D.box(s, y + 0.88, o, 0.06, 0.44, 2.92, 0xd9d5c8); p.fence(s, o - 1.4, s, o + 1.4, y - 0.2, y + 1.05); }
  piles(k, -1137, 486.8, 1.6, 2.4, 5); piles(k, -1127.4, 494.1, 1.1, 2.1, 9);
}

/** Everything that shows from far away: arches, pylons, the swing bridge, the stack by Damen Avenue. */
export function riverMarks(S: Shape) { damenArches(S); northCables(S); halstedArches(S); swingTruss(S); }

/** Where the lamps on the crossings throw their light: metres along, then across. */
const LIGHT: [string, number[], number[]][] = [['damen', [6, 52, 98], [-6.4]], ['damen', [29, 75], [6.8]], ['north', [14, 59.2, 104.4], [-8]], ['north', [36.6, 81.8, 127], [7]], ['ashland', [24.4, 99.4], [-9.4, -14, 9.4, 14]], ['fullerton', [16, 60], [-6.6]], ['fullerton', [38, 82], [7.8]], ['diversey', [14, 54], [-4.9]], ['diversey', [34, 72], [4.3]], ['swing', [56.6], [3]], ['east', [22, 66], [-6, 4.8]]];
/** Register the crossings. */
export function crossings(g: Game) {
  for (const n of Object.keys(WAY)) claim(g, WAY[n], n === 'diversey' ? { to: 78 } : {}); // a footbridge joins Diversey at its east end
  // The road over each is a site of its own, so that no frame has to build it all.
  g.world.clearing([[-668, 1838], [-662, 1838], [-662, 1841.5], [-668, 1841.5]], { trees: false, furniture: false, cars: false, raised: -1, beside: true }); // a scrap of curb in the crosswalk on Division
  for (const [n, w] of Object.entries(WAY)) if (w.ends) { const [x, z] = spot(w, long(w) / 2, 0); group(g, `${n}road`, x, z, 'chunk', (k) => pave(k, w, n === 'damen' ? parapet(0xc6bda9, 0.85, RED) : n === 'fullerton' || n === 'diversey' ? parapet(0xcabd9f, 0.8, 0x8a9396, 1.05) : undefined)); }
  for (const [n, S, O] of LIGHT) for (const s of S) for (const o of O) g.world.lamp(...spot(WAY[n], s, o), 22, n === 'east' ? 120 : 200);
  // The tender's houses are drawn whole, so the mapped ones go.
  for (const [x, z] of [[-1546, -276], [-1527.5, -193.4], [-1516.3, -186], [-1451.9, -165.8], [-642.1, 1821.9], [-586.8, 1842.8], [-1167.2, 320.1], [-1111.6, 474.4]]) clear(g, x, z, 4.5, { trees: true, furniture: false, buildings: true });
  // Nothing grows out of the water under a bridge or through its slab.
  for (const n of Object.keys(WAY)) { const w = WAY[n], l = long(w); for (let s = 2; s < l; s += 7) for (const o of [w.edge[0] - 0.5, w.edge[0] / 2, 0, w.edge[1] / 2, w.edge[1] + 0.5]) { const u = (w.b[0] - w.a[0]) / l, v = (w.b[1] - w.a[1]) / l; clear(g, w.a[0] + u * s - v * o, w.a[1] + v * s + u * o, 4, { furniture: false }); } }
  clear(g, -2352.6, -961.5, 5); clear(g, -458.2, 1041, 9, { furniture: false }); for (let s = -26; s < 62; s += 8) clear(g, -1131.7 + 0.8647 * s, 489.7 - 0.5023 * s, 5);
  group(g, 'damenbridge', -2333.5, -895, 'chunk', damen); group(g, 'northbridge', -565, 1023, 'chunk', north); group(g, 'halstedbridge', 166, 2000, 'chunk', halsted);
  group(g, 'ashlandbridge', -1534, -245, 'chunk', ashland); group(g, 'websterbridge', -1482, -175, 'chunk', webster);
  group(g, 'divisionwest', -615, 1832, 'chunk', divisionWest); group(g, 'divisioneast', 44, 1820, 'chunk', divisionEast);
  group(g, 'fullertonbridge', -2024, -563, 'chunk', (k) => plain(k, WAY.fullerton, [36.6, 67.5], 0x6f7a74, [16, 38, 60, 82], [[-2005.6, -547.6, 2.7], [-2040.2, -580.7, 2.2], [-2038.7, -545.2, 1.3]]));
  group(g, 'diverseybridge', -2712, -1359, 'chunk', (k) => plain(k, WAY.diversey, [32.7, 67.2], MAROON, [14, 34, 54, 72], [[-2687.2, -1345, 1.7], [-2723.1, -1345.4, 1.75], [-2735.5, -1374.7, 1.7], [-2699.9, -1373.9, 1.7]], 0.35));
  group(g, 'swingbridge', -458, 1077, 'chunk', swing); group(g, 'bloomingdalebridge', -1108, 476, 'chunk', bloomingdale); group(g, 'cortland', -1185, 337, 'chunk', cortland);
}
