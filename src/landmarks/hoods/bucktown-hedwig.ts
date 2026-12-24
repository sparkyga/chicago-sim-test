import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { around, core, foot, rect, sides } from '../exteriors/churches';
import { box, SERIF, write, type Kit, type Place } from '../exteriors/kit';
import { balusters, corinthian, lancet, oculus, shaped, steps, tier } from '../exteriors/masonry';
import { cross, pitched, roofed, type XZ } from '../exteriors/roofs';

/** Saint Hedwig, Webster and Hoyne, 1901, after photographs: a front of grey stone below and tan brick above between two towers with small domes, a porch of
 *  four tall columns, three round windows over it, a transept with gables, a round apse with a low sacristy about its foot. Heights are reckoned from
 *  the front photograph and the 31 metres of the survey. Local +x points out of the front, which looks south; +z is west. */
const B = M.BRICK, ST = M.STONE, CUT = M.CONCRETE, G = M.GLOSS, ROOF = M.SHINGLE, Q = Math.PI / 2;
const BRICK = 0xa8957a, STONE = 0xc6bba6, TRIM = 0xd2c6ab, SLATE = 0x50545a, GREEN = 0x73a08c, ZINC = 0xa3a8aa, OAK = 0xb98a48, LOUVER = 0x7d8078, GLASS = 0x47606b;
export const HEDWIG: XZ[] = [[-2560.37, -210.83], [-2560.05, -194.83], [-2555.62, -194.93], [-2555.31, -176.95], [-2556.99, -176.81], [-2556.89, -169.34], [-2528.08, -170.03], [-2528.17, -178.11], [-2530.46, -177.98], [-2530.78, -195.5], [-2526.51, -195.62], [-2526.99, -211.93], [-2531.11, -211.81], [-2531.21, -217.45], [-2528.01, -217.58], [-2528.26, -225.36], [-2538.01, -225.13], [-2541.34, -227.44], [-2545.45, -227.93], [-2550.97, -224.92], [-2560.27, -224.69], [-2560.02, -216.77], [-2556.36, -216.74], [-2556.11, -210.94]];
/** Tower: middle and half width. Eaves and ridge of nave and transept. Height of the porch floor. */
const TZ = 10.4, TH = 4, EAVES = 16.4, RIDGE = 21.6, FLOOR = 1.3, HALF = 12.4, T0 = -41.7, T1 = -25.5, TW = 16.6;

/** Cornice of copper gone green on a band of stone, at the eaves of a wall `l` metres long. */
const eaves = (D: Shape, l: number, z = 0, y = EAVES) => { D.box(0.1, y - 1.15, z, 0.2, 0.3, l, TRIM, CUT, 'k'); D.box(0.16, y - 0.42, z, 0.32, 0.5, l + 0.2, TRIM, CUT, 'k'); D.box(0.36, y - 0.02, z, 0.72, 0.3, l + 0.5, GREEN, G, 'k'); };
/** Flat pier with a stone foot and a capital. */
const pilaster = (D: Shape, z: number, w: number, y0: number, y1: number, c = BRICK, code: number = B) => { D.box(0.12, (y0 + y1) / 2, z, 0.24, y1 - y0, w, c, code, 'ktb'); D.box(0.18, y0 + 0.3, z, 0.36, 0.6, w + 0.2, TRIM, CUT, 'kb'); D.box(0.18, y1 - 0.35, z, 0.36, 0.5, w + 0.2, TRIM, CUT, 'k'); };
/** Low gable over a window or a door, with its shadowed field. */
const gable = (D: Shape, x: number, y: number, z: number, w: number, h: number, d: number) => { D.box(x + d / 2, y, z, d, 0.24, w, TRIM, CUT, 'k'); pitched(D, [x + d, z], [x, z], w / 2 + 0.1, y + 0.1, y + h, TRIM, CUT); D.quad([x + d + 0.02, y + 0.2, z + w * 0.34], [x + d + 0.02, y + 0.2, z - w * 0.34], [x + d + 0.02, y + h * 0.72, z], [x + d + 0.02, y + h * 0.72, z], 0xaa9f88, CUT); };

export function hedwig(k: Kit) {
  const p = k.at(-2542.485, -169.685, -1.54685, 5.47), D = p.draw;
  towers(p); front(p);
  // ------------------------------------------------------ nave and transept ----
  p.box(-27.1, EAVES / 2 - 0.3, 0, 40.8, EAVES + 0.6, HALF * 2, BRICK, B, 'tb'); core(D, -48, -8, HALF - 0.6, EAVES - 0.2);
  p.box((T0 + T1) / 2, EAVES / 2 - 0.3, 0, T1 - T0, EAVES + 0.6, TW * 2, BRICK, B, 'tb');
  roofed(p, [-3.4, 0], [-47.6, 0], HALF + 0.35, EAVES, RIDGE, SLATE, ROOF, { wall: BRICK, wallCode: B });
  roofed(p, [(T0 + T1) / 2, TW], [(T0 + T1) / 2, -TW], (T1 - T0) / 2 + 0.3, EAVES, RIDGE, SLATE, ROOF, { wall: BRICK, wallCode: B, over: 0.5 });
  foot(p, -47.5, -8, -HALF, HALF, 0.12);
  // Four bays: a tall window with straight sides and a round one of its own above it, between piers.
  const bay = (E: Shape) => {
    lancet(E, 0, 3.9, 0, 2, 8.6, { trim: TRIM, ring: 0.24, n: 6, lead: 0x8b9296, glass: GLASS }); E.box(0.14, 11, 0, 0.28, 0.34, 2.5, TRIM, CUT, 'k'); E.box(0.1, 12.95, 0, 0.3, 0.6, 0.36, TRIM, CUT, 'kt');
  };
  sides(p, HALF, [-10.2, -14.4, -18.6, -22.8], bay);
  sides(p, HALF, [-8.3, -12.3, -16.5, -20.7, -24.9], (E) => pilaster(E, 0, 0.85, 1.6, EAVES - 1.2));
  sides(p, HALF, [-16.6], (E) => { eaves(E, 17.4); E.box(0.12, 0.55, 0, 0.24, 2.1, 17.6, STONE, ST, 'kb'); });
  sides(p, HALF, [-44.6], (E) => { eaves(E, 5.6); lancet(E, 0, 8.6, 0, 1.3, 4.6, { trim: TRIM, ring: 0.2, glass: GLASS }); E.box(0.12, 0.55, 0, 0.24, 2.1, 5.6, STONE, ST, 'kb'); });
  // The ends of the transept: three windows, a gable with stone blocks under its slopes, a round window in it, a green cross on top.
  sides(p, TW, [(T0 + T1) / 2], (E) => {
    const w = T1 - T0; E.box(0.14, 0.55, 0, 0.28, 2.1, w + 0.3, STONE, ST, 'kb'); E.box(0.1, 13.4, 0, 0.2, 0.35, w, TRIM, CUT, 'k');
    lancet(E, 0, 3.9, 0, 3, 8.8, { trim: TRIM, ring: 0.3, n: 7, glass: GLASS, lead: 0x8b9296 }); E.box(0.16, 10.95, 0, 0.32, 0.36, 3.6, TRIM, CUT, 'k'); for (const s of [1, -1]) lancet(E, 0, 3.9, s * 4.6, 1.5, 6.4, { trim: TRIM, ring: 0.22, glass: GLASS });
    for (const s of [1, -1]) { pilaster(E, s * (w / 2 - 0.7), 1.3, 1.6, 13.2); pilaster(E, s * 2.75, 0.8, 1.6, 13.2); }
    eaves(E, w); oculus(E, 0, 18.2, 0, 0.72, TRIM, { glass: GLASS });
    const rise = (RIDGE - EAVES) / (w / 2); for (const s of [1, -1]) { E.beam([0.3, EAVES + 0.12, s * (w / 2 + 0.5)], [0.3, RIDGE + 0.34, 0], 0.4, GREEN, G); for (let i = 0; i < 6; i++) { const z = s * (w / 2) * (0.92 - i * 0.155); E.box(0.24, EAVES - 0.36 + (w / 2 - Math.abs(z)) * rise, z, 0.4, 0.34, 0.34, TRIM, 0, 'kt'); } }
    cross(E, 0.1, 0, RIDGE + 0.2, 1.9, GREEN, G, Q);
  });
  // The short sides of the transept.
  for (const [x, a] of [[T1, 0], [T0, Math.PI]] as const) for (const s of [1, -1]) { p.frame(x, 0, s * (HALF + TW) / 2, a); eaves(D, TW - HALF - 0.2); lancet(D, 0, 5, 0, 1, 5, { trim: TRIM, ring: 0.18, glass: GLASS }); } p.frame();
  // A little lantern where the ridges meet.
  { const x = (T0 + T1) / 2; tier(D, x, 0, RIDGE - 1, RIDGE + 0.9, 1.15, 0.95, 8, ZINC, G, { cap: true }); for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; D.cyl(x + Math.cos(a) * 0.72, Math.sin(a) * 0.72, RIDGE + 0.9, RIDGE + 2.9, 0.1, 0.1, 5, TRIM, 0, false); } tier(D, x, 0, RIDGE + 0.9, RIDGE + 2.9, 0.42, 0.42, 6, 0x5a605e); tier(D, x, 0, RIDGE + 2.85, RIDGE + 3.15, 1.02, 1.02, 8, ZINC, G, { cap: true, foot: true }); D.ball(x, RIDGE + 3.1, 0, 0.82, 0.9, 0.82, 10, ZINC, G, 0); cross(D, x, 0, RIDGE + 3.9, 1.1, GREEN, G, Q); p.post(x, 0, 0.8, RIDGE - 1, RIDGE + 4); }
  apse(p);
}

/** Two towers: a foot of cut stone with an oval window, a brick storey with a window under a gable, an open eight-sided top and a dome. */
function towers(p: Place) {
  const D = p.draw;
  for (const s of [1, -1]) {
    const z = s * TZ, x = -TH; p.block(rect(-8, 0, z - TH, z + TH), -0.5, 21.8); p.block(rect(x - 2.6, x + 2.6, z - 2.6, z + 2.6), 21.8, 29);
    D.box(x, 4.9, z, 8, 10.8, 8, STONE, ST, 'tb'); D.box(x, 0.35, z, 8.5, 1.9, 8.5, STONE, CUT, 'b'); D.box(x, 10.4, z, 8.5, 0.5, 8.5, TRIM, CUT); D.box(x, 10.85, z, 8.8, 0.4, 8.8, TRIM, CUT); D.box(x, 16, z, 7.8, 10, 7.8, BRICK, B, 'tb');
    around(p, x, z, TH, (E, i) => {
      if (i === (s > 0 ? 1 : 3) || i === 2) { if (i !== 2) E.box(0.05, 20.2, 0, 0.3, 0.8, 7.9, TRIM, CUT, 'k'); return; } // the sides toward the front and the nave
      // Oval window in rough voussoirs.
      E.box(0.03, 9.2, 0, 0.1, 0.3, 8, TRIM, CUT, 'k'); const N = 10, P = (a: number, r: number, d: number) => [d, 5.4 + Math.sin(a) * r * 1.5, Math.cos(a) * r]; for (let j = 0; j < N; j++) { const a = (j / N) * Math.PI * 2, b = ((j + 1) / N) * Math.PI * 2, r = j % 2 ? 1.12 : 1; E.quad(P(a, r, 0.12), P(a, 0.72, 0.12), P(b, 0.72, 0.12), P(b, r, 0.12), TRIM, CUT); E.quad([0.04, 5.4, 0], [0.04, 5.4, 0], P(b, 0.74, 0.04), P(a, 0.74, 0.04), 0x8d9ba0, M.WINDOW); }
      // The storey above: piers at the corners, a window between two half columns under a gable, a small balustrade at its foot.
      for (const e of [1, -1]) { pilaster(E, e * 3.25, 1.3, 11.1, 20); E.cyl(0.28, e * 1.25, 13.2, 16.5, 0.2, 0.18, 8, TRIM, CUT); E.box(0.22, 16.62, e * 1.25, 0.5, 0.34, 0.56, TRIM, CUT, 'k'); }
      lancet(E, 0, 13.2, 0, 1.5, 3.3, { trim: TRIM, ring: 0.2, glass: GLASS }); E.box(0.2, 16.95, 0, 0.5, 0.36, 3.3, TRIM, CUT, 'k'); gable(E, 0, 17.2, 0, 3.6, 1, 0.55); balusters(E, 0.3, -1.6, 1.6, 12.1, 1, TRIM, 0.55); E.box(0.28, 11.95, 0, 0.56, 0.3, 3.4, TRIM, CUT, 'k');
      E.box(0.05, 20.2, 0, 0.3, 0.8, 7.9, TRIM, CUT, 'k');
    });
    D.box(x, 20.75, z, 8.5, 0.4, 8.5, TRIM, CUT); D.box(x, 21.2, z, 9.2, 0.6, 9.2, TRIM, CUT); D.box(x, 21.65, z, 8.2, 0.4, 8.2, TRIM, CUT, 'b');
    // Eight sides, an opening with slats in each, a column on every corner.
    const r = 2.75, c = r / Math.cos(Math.PI / 8), t = Math.PI / 8; tier(D, x, z, 21.8, 22.9, c + 0.35, c + 0.35, 8, TRIM, CUT, { turn: t, cap: true }); tier(D, x, z, 22.9, 27, c, c, 8, STONE, CUT, { turn: t });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; p.frame(x + Math.cos(a) * r, 0, z - Math.sin(a) * r, a); lancet(D, 0, 23.05, 0, 1.3, 3.1, { trim: TRIM, ring: 0.22, d: 0, n: 5, sill: 0, lead: 0, glass: 0x33383a, dark: true }); D.quad([0.06, 23.1, 0.6], [0.06, 23.1, -0.6], [0.06, 25.5, -0.6], [0.06, 25.5, 0.6], LOUVER, M.LOUVER); p.frame(); const b = a + t; D.cyl(x + Math.cos(b) * (c + 0.12), z + Math.sin(b) * (c + 0.12), 22.9, 26.9, 0.24, 0.21, 5, TRIM, CUT, false); D.box(x + Math.cos(b) * (c + 0.12), 26.6, z + Math.sin(b) * (c + 0.12), 0.6, 0.35, 0.6, TRIM, CUT); }
    tier(D, x, z, 26.9, 27.35, c + 0.35, c + 0.4, 8, TRIM, CUT, { turn: t, foot: true, cap: true }); tier(D, x, z, 27.35, 27.75, c + 0.75, c + 0.8, 8, TRIM, CUT, { turn: t, foot: true, cap: true });
    shaped(D, x, z, 10, [[2.75, 27.7], [2.55, 28.7], [1.75, 29.8], [0.35, 30.4]], ZINC, 0x8a9093, { code: G, w: 0.09 }); D.ball(x, 30.6, z, 0.3, 0.32, 0.3, 8, ZINC, G); cross(D, x, z, 30.8, 1.9, 0x3b4040, G, Q); p.post(x, z, 1.8, 29, 30.4);
  }
}

/** Between the towers: steps, four columns, three oak doors, and above the balcony three round windows between half columns under the gable. */
function front(p: Place) {
  const D = p.draw, W = 6.4, X = -2.8, U = -0.9, top = 9.1;
  steps(p, 1.5, 3.7, FLOOR, 0.12, W * 2, 0xbdb4a2, [2.4, -2.4], true); p.floor(X, -W, 1.5, W, FLOOR, 0xbdb4a2, CUT, 1.7);
  p.wall(X - 0.3, -W, X - 0.3, W, 0, top + 1.4, 0.6, STONE, ST); p.box(-5.4, 5, 0, 4.6, 11, W * 2, STONE, ST, 'tb');
  for (const z of [5.2, 1.95, -1.95, -5.2]) { D.box(0.85, FLOOR + 0.35, z, 1.35, 0.7, 1.35, STONE, CUT, 'b'); corinthian(p, 0.85, z, FLOOR + 0.7, top, 0.5, 0xaaa89f); }
  p.frame(X, 0, 0, 0);
  for (const [z, w, h] of [[0, 2.3, 5.6], [3.75, 1.5, 3.4], [-3.75, 1.5, 3.4]] as const) {
    const round = !z, y1 = FLOOR + (round ? 3.6 : h); D.box(0.06, (FLOOR + y1) / 2, z, 0.12, y1 - FLOOR, w, OAK, M.BOARDS, 'kb'); D.box(0.13, (FLOOR + y1) / 2, z, 0.03, y1 - FLOOR, 0.06, 0x5d4322, 0, 'kb');
    for (const e of [1, -1]) { D.box(0.12, (FLOOR + y1) / 2, z + e * (w / 2 + 0.18), 0.24, y1 - FLOOR, 0.36, TRIM, CUT, 'kb'); for (let j = 0; j < 5; j++) for (const u of [0.28, 0.72]) { const a = FLOOR + 0.22 + j * ((y1 - FLOOR - 0.3) / 5), c = z + (e * w * u) / 2, r = w * 0.085; D.quad([0.15, a, c + r], [0.15, a, c - r], [0.15, a + 0.46, c - r], [0.15, a + 0.46, c + r], 0xa27538); } D.box(0.2, FLOOR + 1.15, z + e * 0.12, 0.08, 0.34, 0.05, 0x3a332c, G); }
    if (round) { D.box(0.18, y1 + 0.14, z, 0.36, 0.28, w + 0.8, TRIM, CUT, 'k'); lancet(D, 0, y1 + 0.3, z, w, 1.6, { trim: TRIM, ring: 0.36, d: 0.24, sill: 0, lead: 0x8b9296, n: 8 }); D.box(0.2, y1 + 2.15, z, 0.4, 0.6, 0.4, TRIM, CUT, 'kt'); }
    else { D.box(0.18, y1 + 0.16, z, 0.36, 0.32, w + 0.8, TRIM, CUT, 'k'); D.box(0.05, y1 + 1.7, z, 0.1, 1.5, 1.3, TRIM, CUT, 'k'); D.box(0.08, y1 + 1.7, z, 0.08, 1.1, 0.9, 0x3b4448, M.WINDOW, 'k'); }
  }
  p.frame();
  // Beam over the columns with the words cut in it, then the balcony.
  p.box(-0.6, top + 0.65, 0, 4.4, 1.3, W * 2 - 0.05, TRIM, CUT); D.box(-0.55, top + 1.45, 0, 4.9, 0.34, W * 2 + 0.3, TRIM, CUT); D.quad([X, top - 0.02, W], [X, top - 0.02, -W], [1.5, top - 0.02, -W], [1.5, top - 0.02, W], 0xb5ab98, CUT, true);
  p.board(9.4, 0.62, (c, w, h) => { box(c, 0, 0, w, h, '#d0c4a9'); write(c, 'D·O·M·SUB·INVOC·S·HEDWIGIS', w / 2 + 1, h / 2 + 1, w * 0.96, h * 0.66, '#efe6d0', { font: SERIF, weight: 700 }); write(c, 'D·O·M·SUB·INVOC·S·HEDWIGIS', w / 2, h / 2, w * 0.96, h * 0.66, '#7c715c', { font: SERIF, weight: 700 }); }, 1.63, top + 0.66, 0, { px: 60 });
  balusters(D, 1.45, -W + 0.4, W - 0.4, top + 1.6, 1.15, TRIM, 0.75); for (const z of [5.9, 1.95, -1.95, -5.9]) D.box(1.45, top + 2.2, z, 0.6, 1.3, 0.7, TRIM, CUT, 'b'); p.fence(1.45, -W, 1.45, W, top + 1.6, top + 2.7);
  // Upper storey.
  p.box((U - 7) / 2, 15.2, 0, 7 + U, 10.5, W * 2, BRICK, B, 'tb'); p.frame(U, 0, 0, 0);
  lancet(D, 0, 11.7, 0, 2.5, 5.2, { trim: TRIM, ring: 0.34, d: 0.2, n: 7, glass: GLASS, lead: 0x8b9296 }); for (const s of [1, -1]) lancet(D, 0, 11.7, s * 3.95, 1.7, 4.4, { trim: TRIM, ring: 0.3, d: 0.2, n: 8, glass: GLASS, lead: 0x8b9296 });
  for (const z of [5.75, 2.15, -2.15, -5.75]) { D.box(0.24, 11.35, z, 0.6, 0.7, 1, TRIM, CUT, 'kb'); D.cyl(0.26, z, 11.7, 17.4, 0.36, 0.31, 10, TRIM, CUT, false); D.box(0.3, 17.65, z, 0.74, 0.5, 0.92, TRIM, CUT, 'k'); }
  D.box(0.35, 18.4, 0, 0.7, 1, W * 2, TRIM, CUT, 'k'); D.box(0.5, 19.15, 0, 1, 0.5, W * 2 + 0.2, TRIM, CUT, 'k'); for (let i = 0; i < 16; i++) D.box(0.62, 18.98, -W + 0.4 + i * 0.77, 0.5, 0.2, 0.36, TRIM, 0, 'kt');
  // The gable runs back to the roof of the nave.
  pitched(D, [0.95, 0], [-6, 0], W + 0.15, 19.4, 22.6, TRIM, CUT); D.quad([0.98, 19.75, 4.7], [0.98, 19.75, -4.7], [0.98, 22, 0], [0.98, 22, 0], 0xb3a78e, CUT); for (const s of [1, -1]) D.beam([1.05, 19.45, s * (W + 0.35)], [1.05, 22.85, 0], 0.42, TRIM, CUT); cross(D, 0.5, 0, 22.7, 1.8, GREEN, G, Q); D.ball(0.5, 22.8, 0, 0.34, 0.3, 0.34, 7, GREEN, G); p.frame(); p.slopes([0, 0], [-7, 0], W, 19.4, 22.6);
}

/** The round end: seven windows between piers under a green cornice, and about its foot the low rooms of the sacristy. */
function apse(p: Place) {
  const D = p.draw, X = -47.5, R = 10.75, N = 14, top = 15.6, V = (i: number, r: number, y: number) => { const a = Math.PI / 2 + (Math.PI * i) / N; return [X + Math.cos(a) * r, y, Math.sin(a) * r]; };
  const ring: XZ[] = Array.from({ length: N + 1 }, (_, i) => { const v = V(i, R, 0); return [v[0], v[2]]; }); p.block(ring, -0.5, top);
  for (let i = 0; i < N; i++) {
    const q = (r0: number, r1: number, y0: number, y1: number, c: number, code: number = CUT) => D.quad(V(i, r0, y0), V(i + 1, r0, y0), V(i + 1, r1, y1), V(i, r1, y1), c, code, true);
    q(R, R, -0.5, top, BRICK, B); q(R + 0.12, R + 0.12, 13.1, 13.6, TRIM); q(R + 0.06, R + 0.25, top - 1, top - 0.35, TRIM); q(R + 0.25, R + 0.85, top - 0.35, top - 0.1, GREEN, G); q(R + 0.85, R + 0.85, top - 0.1, top + 0.22, GREEN, G); q(R + 0.85, 0.05, top + 0.22, 20.4, SLATE, ROOF);
    const a = Math.PI / 2 + (Math.PI * (i + 0.5)) / N, ap = R * Math.cos(Math.PI / N / 2); p.frame(X + Math.cos(a) * ap, 0, Math.sin(a) * ap, -a); if (i % 2 === 0 || i === 13) { if (i !== 13) lancet(D, 0, 8, 0, 1.45, 4.5, { trim: TRIM, ring: 0.2, glass: GLASS, lead: 0x8b9296 }); } else D.box(0.1, 10.3, 0, 0.2, 5.6, 0.8, BRICK, B, 'kt'); p.frame();
  }
  cross(D, X - 0.2, 0, 20.2, 2, GREEN, G, Q);
  // Sacristy.
  for (const s of [1, -1]) {
    const z0 = s * 5, z1 = s * 15.55, h = 5.6; p.box((X - 55.35) / 2, h / 2 - 0.3, (z0 + z1) / 2, 55.35 + X, h + 0.6, 10.55, BRICK, B, 'tb'); D.box((X - 55.35) / 2, 0.3, (z0 + z1) / 2, 8.15, 1.5, 10.85, STONE, ST, 'tb'); D.box((X - 55.35) / 2, h, (z0 + z1) / 2, 8.6, 0.35, 11.3, 0x4d4f50);
    pitched(D, [(X - 55.35) / 2, z1 + s * 0.4], [(X - 55.35) / 2, z0], 4.35, h + 0.1, 7.7, SLATE, ROOF, { hipA: 4 });
    p.frame((X - 55.35) / 2, 0, z1, -s * Q); for (const u of [-1.9, 1.9]) lancet(D, 0, 1.9, u, 0.95, 2.3, { trim: TRIM, ring: 0.16, glass: GLASS }); p.frame(-55.35, 0, 0, Math.PI); for (const u of [8.3, 12.6]) lancet(D, 0, 1.9, -s * u, 0.95, 2.3, { trim: TRIM, ring: 0.16, glass: GLASS }); p.frame(X, 0, s * 14, 0); lancet(D, 0, 1.9, 0, 0.9, 2.3, { trim: TRIM, ring: 0.16, glass: GLASS }); p.frame();
  }
}
