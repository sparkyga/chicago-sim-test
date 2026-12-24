import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { around, core, portal, rect, span } from '../exteriors/churches';
import { clocks, dial } from '../exteriors/clock';
import { arcade } from '../exteriors/facade';
import { box, railing, write, type Kit, type Place } from '../exteriors/kit';
import { bar, cross, pitched, roofed, square } from '../exteriors/roofs';
import { light, rose, sash } from '../exteriors/windows';

const B = M.BRICK, ST = M.STONE, CUT = M.CONCRETE, G = M.GLOSS, ROOF = M.SHINGLE, Q = Math.PI / 2;

/** A row of little blind arches or teeth under an edge, `l` metres long along z. */
const teeth = (S: Shape, x: number, y: number, z: number, l: number, step: number, color: number) => { const n = Math.max(2, Math.round(l / step)); for (let i = 0; i < n; i++) S.box(x + 0.09, y, z - l / 2 + (l * (i + 0.5)) / n, 0.18, 0.32, step * 0.42, color, 0, 'kt'); };

// ------------------------------------------------ Wicker Park Lutheran ----
/** Hoyne and Le Moyne, 1906, after photos of 1913 and 2008: grey rubble with bands of smooth limestone, an open belfry on the corner, a wheel window under the
 *  gable, a stub of a second tower, and a low aisle toward Le Moyne under a red roof. +x is east, out of the front, z runs south. */
const RUBBLE = 0x928c83, LIME = 0xcfc3aa;
export function lutheran(k: Kit) {
  const p = k.wall(-2491.58, 1291.23, -2491.79, 1282.39), D = p.draw, back = -27.8, X = (back - 0.2) / 2;
  // Nave, its gable, the aisle on the south and the parish rooms on the north.
  p.box(X, 3.7, 0, -back - 0.2, 8.8, 12.4, RUBBLE, ST, 'b'); roofed(p, [-0.5, 0], [back, 0], 6.6, 8, 13.1, 0x96483c, ROOF, { wall: RUBBLE, wallCode: ST }); core(D, back + 0.5, -1.2, 5.6, 8.6);
  D.quad([0.02, 8, 5.8], [0.02, 8, -5.8], [0.02, 13.6, 0], [0.02, 13.6, 0], RUBBLE, ST); for (const s of [1, -1]) { bar(D, [-0.1, 8.2, s * 6], [-0.1, 13.75, 0], 0.5, LIME, CUT); for (let i = 1; i < 9; i++) D.box(0.14, 13.1 - i * 0.56, s * i * 0.62, 0.2, 0.3, 0.24, LIME, 0, 'kt'); }
  D.box(-0.1, 13.9, 0, 0.6, 0.5, 0.6, LIME, CUT); cross(D, -0.1, 0, 14.1, 1.35, LIME, CUT, Q); D.box(-0.1, 14.98, 0, 0.16, 0.62, 0.62, LIME, CUT);
  p.box(X, 2.7, 7.7, -back - 0.2, 6.8, 3, RUBBLE, ST, 'b'); D.quad([back, 6.1, 9.35], [-0.2, 6.1, 9.35], [-0.2, 6.75, 6.2], [back, 6.75, 6.2], 0x7d4238, ROOF); D.box(X, 6.0, 9.25, -back - 0.1, 0.34, 0.4, LIME, CUT); D.box(X, 7.95, 6.35, -back - 0.1, 0.26, 0.4, LIME, CUT);
  p.box(X, 3.2, -11, -back - 0.2, 7.8, 9.6, RUBBLE, ST, 'b'); D.box(X, 7.05, -11.05, -back + 0.1, 0.3, 9.9, LIME, CUT); D.box(X, 7.25, -11.05, -back - 0.5, 0.12, 9.3, 0x77736a, 0, 'b');
  // Five bays of the aisle: round windows between flat piers, a band of stone, small windows below; half circles over the roof.
  span(-4.6, back + 0.2, 5).forEach((x, i) => {
    p.frame(x, 0, 9.2, -Q); light(D, 0, 2.75, 0, 1.75, 2.75, { trim: LIME, tone: i }); for (const z of [-0.62, 0.62]) sash(D, 0, 0.75, z, 0.75, 0.95, LIME, i % 3 === 1);
    for (const z of [-2.02, 2.02]) D.box(0.07, 3.2, z, 0.2, 5.4, 0.46, LIME, CUT, 'kb'); D.box(0.06, 2.35, 0, 0.18, 0.28, 4.5, LIME, CUT, 'k');
    p.frame(x, 0, 6.2, -Q); light(D, 0.02, 6.72, 0, 2.3, 1.2, { trim: LIME, tone: i + 2 });
  });
  p.frame();
  // The front between the towers.
  D.box(0.05, 2.55, 0, 0.2, 0.3, 8.7, LIME, CUT, 'k'); for (let i = 0; i < 5; i++) sash(D, 0, 0.75, (i - 2) * 1.35, 0.8, 1.35, LIME, i === 2); for (let i = 0; i < 6; i++) D.box(0.06, 1.45, (i - 2.5) * 1.35, 0.14, 1.9, 0.3, LIME, CUT, 'kb');
  for (const z of [-1.35, 0, 1.35]) light(D, 0, 2.85, z, 0.95, 2.1, { trim: LIME, tone: z + 3 }); rose(D, 0, 7.6, 0, 1.75, LIME);
  { const N = 14, P = (i: number, r: number, d: number) => { const a = (Math.PI * i) / N; return [d, 7.6 + Math.sin(a) * r, Math.cos(a) * r]; }; for (let i = 0; i < N; i++) { D.quad(P(i, 2.15, 0.2), P(i, 2.75, 0.2), P(i + 1, 2.75, 0.2), P(i + 1, 2.15, 0.2), LIME, CUT); D.quad(P(i, 2.75, 0.2), P(i, 2.75, 0), P(i + 1, 2.75, 0), P(i + 1, 2.75, 0.2), LIME, CUT); } for (const s of [1, -1]) D.box(0.1, 6.5, s * 2.45, 0.2, 2.2, 0.6, LIME, CUT, 'k'); }
  tower(p); stub(p);
  // Parish rooms beside the stub: two rows of windows.
  p.frame(0.02, 0, -12.4); for (const z of [-2.2, -0.75, 0.75, 2.2]) { light(D, 0, 3.6, z, 0.95, 2.3, { trim: LIME, tone: z + 4 }); sash(D, 0, 0.8, z, 0.8, 1.3, LIME); } D.box(0.06, 3.05, 0, 0.16, 0.26, 6.8, LIME, CUT, 'k'); p.frame();
  p.frame(X, 0, -15.8, Q); for (let i = 0; i < 6; i++) for (const y of [1, 4.2]) sash(D, 0, y, -10.5 + i * 4.2, 1, 1.9, LIME, (i + y) % 3 < 1); p.frame();
  // Iron fence along Le Moyne and the board with the name by the steps. Both ends of the strip behind the fence are open.
  railing(p, [[-26, 12], [-14, 12], [-3, 12]], 1.05);
  p.frame(5.4, p.under(5.4, 11.2), 11.2, -0.75); D.box(0, 0.35, 0, 0.5, 0.8, 1.9, RUBBLE, ST, 'b'); D.box(0, 1.55, 0, 0.18, 1.7, 1.7, 0x1d2022); D.cyl(0, 0, 2.35, 2.5, 0.16, 0.1, 6, 0x1d2022); p.bump(-0.25, 0.25, -0.95, 0.95, -0.3, 2.4);
  p.board(1.5, 1.5, (c, W, H) => { box(c, 0, 0, W, H, '#17191b'); c.strokeStyle = '#d9d2bf'; c.lineWidth = W * 0.02; c.strokeRect(W * 0.04, H * 0.04, W * 0.92, H * 0.92); ['WICKER PARK', 'LUTHERAN', 'CHURCH'].forEach((t, i) => write(c, t, W / 2, H * (0.2 + i * 0.17), W * 0.8, H * 0.12, '#f1ead8')); write(c, 'ALL ARE WELCOME', W / 2, H * 0.8, W * 0.7, H * 0.08, '#d9d2bf', { weight: 600 }); }, 0.1, 1.55, 0, { on: true, px: 64, key: 'wplc' }); p.frame();
}
/** The corner tower: open above, with three arches on every side. */
function tower(p: Place) {
  const D = p.draw, x = -1.45, z = 7.5, h = 3.05, T = 11.9;
  p.box(x, T / 2 - 0.4, z, h * 2, T + 0.8, h * 2, RUBBLE, ST, 'b'); D.box(x, T + 0.1, z, h * 2 + 0.5, 0.34, h * 2 + 0.5, LIME, CUT); p.block(rect(x - h, x + h, z - h, z + h), T, 17.6);
  D.box(x, 16.15, z, h * 2 - 0.3, 0.2, h * 2 - 0.3, 0x6d675c); D.box(x, 17.2, z, h * 2 + 0.12, 0.86, h * 2 + 0.12, 0xb8ae98, ST, 'b'); D.box(x, 16.75, z, h * 2 + 0.5, 0.24, h * 2 + 0.5, LIME, CUT); D.box(x, 17.7, z, h * 2 + 0.42, 0.2, h * 2 + 0.42, LIME, CUT); D.box(x, 13, z, 0.8, 0.9, 0.8, 0x4a4438);
  around(p, x, z, h, (S, i) => {
    const front = i === 0 || i === 3;
    for (const s of [1, -1]) { S.box(0.04, T / 2, s * (h - 0.4), 0.22, T + 0.5, 0.8, LIME, CUT, 'kb'); S.box(-0.35, 14.3, s * (h - 0.4), 0.9, 4.2, 0.9, LIME, CUT, 'tb'); S.cyl(0.14, s * (h - 0.42), T + 0.3, 16.3, 0.15, 0.15, 7, LIME, CUT, false); }
    teeth(S, 0, T - 0.32, 0, h * 2 - 1.7, 0.62, LIME); S.box(0.06, 5.85, 0, 0.18, 0.26, h * 2 - 1.6, LIME, CUT, 'k');
    arcade(S, 0.02, -(h - 0.8), h - 0.8, T + 0.3, 16.1, 0.5, [[-1.42, 0.56], [0, 0.56], [1.42, 0.56]], 14.4, LIME, CUT, LIME); for (const c of [-0.71, 0.71]) { S.cyl(0.08, c, T + 0.3, 14.1, 0.17, 0.15, 8, LIME, CUT, false); S.box(0.02, 14.25, c, 0.62, 0.3, 0.46, LIME, CUT); }
    // A corbel table of small blind arches under the parapet.
    for (let j = 0; j < 6; j++) { const c = (j - 2.5) * 0.82; S.disc(0.12, 16.25, c, 0.25, 8, 0x6f6a61); }
    for (const c of [-0.52, 0.52]) sash(S, 0, 6.6, c, 0.72, 1.9, LIME, false); if (!front) return;
    if (i === 3) { sash(S, 0, 2.7, 0.9, 0.8, 1.5, LIME); S.box(0.08, 1, -0.9, 0.1, 2.1, 1.05, 0x7a2f2a, M.BOARDS, 'kb'); S.box(0.06, 2.15, -0.9, 0.2, 0.3, 1.5, LIME, CUT, 'k'); }
  });
  // Door in an arch at the head of seven steps.
  const u = 1.1; p.frame(0, u, 0); portal(p, x + h - 0.42, z, 1.9, 3.75, LIME, { d: 0.55 }); p.frame();
  p.floor(x + h, z - 2, x + h + 1.7, z + 2, u, 0xbdb39c, CUT, 0.3); D.box(x + h + 0.85, u / 2 - 0.35, z, 1.7, u + 0.5, 4, 0xb0a690, ST, 'tb'); const f = p.under(x + h + 4, z); p.stairs(x + h + 1.7 + (u - f) * 1.9, f, z, x + h + 1.7, u, z, 4, 0xc3b9a2, CUT);
}
/** The second tower, which ends at the height of the gable. */
function stub(p: Place) {
  const D = p.draw, x = -0.75, z = -6.7, h = 2.25, T = 11.2;
  p.box(x, T / 2 - 0.4, z, h * 2, T + 0.8, h * 2, RUBBLE, ST, 'b'); D.box(x, T + 0.1, z, h * 2 + 0.4, 0.26, h * 2 + 0.4, LIME, CUT); D.box(x, T + 0.5, z, h * 2 + 0.1, 0.6, h * 2 + 0.1, 0xb8ae98, ST); D.box(x, T + 0.86, z, h * 2 + 0.34, 0.16, h * 2 + 0.34, LIME, CUT); p.block(rect(x - h, x + h, z - h, z + h), T, T + 0.9);
  around(p, x, z, h, (S, i) => { for (const s of [1, -1]) { S.box(0.03, T / 2, s * (h - 0.25), 0.18, T + 0.4, 0.5, LIME, CUT, 'kb'); S.cyl(0.12, s * (h - 0.3), 8.6, T, 0.14, 0.14, 7, LIME, CUT, false); } teeth(S, 0, T - 0.25, 0, h * 2 - 1, 0.5, LIME); S.box(0.05, 8.5, 0, 0.18, 0.24, h * 2 + 0.05, LIME, CUT, 'k'); S.box(0.05, 5.4, 0, 0.18, 0.24, h * 2, LIME, CUT, 'k'); if (i !== 2) light(S, 0, 6, 0, 0.8, 1.9, { trim: LIME, tone: i }); });
  const u = 0.75; p.frame(0, u, 0); portal(p, x + h - 0.4, z, 1.2, 3.1, LIME, { d: 0.5 }); p.frame(); p.floor(x + h, z - 1.3, x + h + 1.2, z + 1.3, u, 0xbdb39c, CUT, 0.3); D.box(x + h + 0.6, u / 2 - 0.35, z, 1.2, u + 0.5, 2.6, 0xb0a690, ST, 'tb'); const f = p.under(x + h + 3, z); p.stairs(x + h + 1.2 + (u - f) * 1.9, f, z, x + h + 1.2, u, z, 2.6, 0xc3b9a2, CUT);
}

// --------------------------------------------------------- St. Paul's ----
/** St. Paul's Norwegian Lutheran on North Avenue, 1890s, after photos: red brick with light stone, copper gone green along every edge, a tall slate spire over an open
 *  belfry, a lower tower with a cap of its own, a great arch between them and a stone porch on the east. +x is north, out of the front, z runs east. */
const RED = 0xa35c48, ROCK = 0xb8ae9a, COP = 0x4c8577, SLATE = 0x4b4c51;
export function stPaul(k: Kit) {
  const p = k.wall(-2731.81, 1077.56, -2752.22, 1078.16), D = p.draw, L = 30.6, R: [number, number] = [-3.1, 7.1];
  const row = (S: Shape, y: number, l: number, z = 0, c = ROCK, h = 0.3, d = 0.18) => S.box(d / 2 - 0.02, y, z, d, h, l, c, CUT, 'k'), edge = (S: Shape, y: number, l: number, z = 0) => { S.box(0.18, y, z, 0.44, 0.26, l + 0.5, COP, G); S.box(0.1, y - 0.28, z, 0.24, 0.32, l + 0.24, COP, G); };
  // Nave, the low part behind the porch.
  p.box(-L / 2 - 0.4, 4.2, R[0], L - 0.8, 9.6, R[1] * 2, RED, B, 'b'); roofed(p, [-0.6, R[0]], [-L, R[0]], R[1], 9, 15.4, SLATE, ROOF, { wall: RED, wallCode: B, hipB: 5 }); core(D, -L + 5, -1.2, 5.6, 9.8, R[0]);
  p.box(-19.4, 3.2, 5.3, 21.6, 7.8, 2.8, RED, B, 'b'); D.box(-19.4, 7.1, 5.3, 21.7, 0.2, 3, 0x6b665f);
  for (const s of [1, -1]) { p.frame(-L / 2 - 2, 0, R[0] + s * (R[1] + (s > 0 ? 2.75 : 0.02)), -s * Q); for (let i = 0; i < 5; i++) { const u = -11 + i * 5.2; sash(D, 0, 1, u, 1.2, 2.2, ROCK, i === 2); sash(D, 0, 4.6, u, 1.2, 1.9, ROCK, i === 3); } p.frame(); }
  // The gable with the great arch. Its wall stands half a metre behind the towers.
  { const z = -3, w = 5.8; p.frame(-0.45, 0, z);
    D.box(0, 6, 0, 0.5, 13, w, RED, B, 'kb'); pitched(D, [0.25, 0], [-3, 0], w / 2 + 0.05, 12.3, 16, SLATE, ROOF, { wall: RED, wallCode: B }); for (const s of [1, -1]) bar(D, [0.38, 12.25, s * (w / 2 + 0.1)], [0.38, 16.15, 0], 0.42, COP, G);
    D.box(0.3, 1, 0, 0.3, 2.9, w, ROCK, ST, 'kb'); row(D, 2.6, w, 0, ROCK, 0.24, 0.7); for (const u of [-1.2, 1.2]) sash(D, 0.44, 0.5, u, 1.5, 1.35, ROCK); D.box(0.28, 3.05, 0, 0.1, 0.6, 4.3, 0x8d4a3a, B, 'k');
    light(D, 0.28, 3.6, 0, 4, 6.4, { trim: ROCK, tone: 2 }); D.box(0.36, 6.95, 0, 0.12, 0.85, 4, COP, G, 'k'); for (let i = 0; i < 9; i++) D.box(0.43, 6.95, -1.75 + i * 0.44, 0.05, 0.5, 0.2, 0x2f5c52, 0, 'k'); for (const u of [-1, 1]) D.box(0.35, 5.6, u, 0.09, 4, 0.12, COP, 0, 'k'); row(D, 8.05, 4.05, 0, COP, 0.12, 0.72);
    { const N = 12, P = (i: number, r: number, d: number) => { const a = (Math.PI * i) / N; return [d, 8 + Math.sin(a) * r, Math.cos(a) * r]; }; for (let i = 0; i < N; i++) { D.quad(P(i, 2.35, 0.42), P(i, 2.72, 0.42), P(i + 1, 2.72, 0.42), P(i + 1, 2.35, 0.42), ROCK, CUT); D.quad(P(i, 2.72, 0.42), P(i, 2.72, 0.2), P(i + 1, 2.72, 0.2), P(i + 1, 2.72, 0.42), ROCK, CUT); } }
    row(D, 11.4, w, 0, ROCK, 0.26, 0.7); for (const u of [-0.95, 0, 0.95]) light(D, 0.26, 11.75, u, 0.6, 1.3, { trim: ROCK, plain: 0x2b343b }); D.box(0.42, 14.2, 0, 0.12, 0.2, 2.3, COP, G); p.frame(); }
  // The tall tower.
  { const x = -2.45, z = 2.5, h = 2.6, T = 13.1; p.box(x, T / 2 - 0.4, z, h * 2, T + 0.8, h * 2, RED, B, 'b'); p.block(rect(x - h, x + h, z - h, z + h), T, 17.6); p.block(rect(x - 1.3, x + 1.3, z - 1.3, z + 1.3), 17.6, 22);
    D.box(x, 1.3, z, h * 2 + 0.24, 3.6, h * 2 + 0.24, ROCK, ST, 'b'); D.box(x, 13.4, z, h * 2 - 0.6, 0.5, h * 2 - 0.6, 0x5a4a40);
    around(p, x, z, h, (S, i) => {
      for (const c of [-0.95, 0.95]) sash(S, 0.02, 3.6, c, 1.15, 1.9, ROCK, i === 0 && c > 0); S.box(0.06, 6.25, 0, 0.2, 0.75, h * 2 + 0.2, ROCK, ST, 'k'); S.box(0.03, 9.6, 0, 0.1, 4.9, 1.3, COP, 0, 'k'); for (const [y, t] of [[7.2, 2.2], [9.8, 2.1]]) S.box(0.09, y + t / 2, 0, 0.05, t, 1, 0x2b343b, M.GLASS, 'k'); row(S, 12.35, h * 2 + 0.1, 0, ROCK, 0.3); edge(S, T, h * 2);
      for (const s of [1, -1]) S.box(-0.4, 15.1, s * (h - 0.42), 0.84, 4, 0.84, RED, B, 'tb'); arcade(S, 0.02, -(h - 0.8), h - 0.8, T + 0.1, 17.1, 0.6, [[0, 1.05]], 15.1, RED, B, ROCK); S.box(0.03, 13.75, 0, 0.12, 0.5, 2.1, COP, G); row(S, 15.05, 1.1, h - 0.5); row(S, 15.05, 1.1, -(h - 0.5)); edge(S, 17.4, h * 2 + 0.2);
    });
    square(D, x, z, 17.5, 18.4, h + 0.45, h + 0.05, SLATE, ROOF); square(D, x, z, 18.4, 26.6, h + 0.05, 0.08, SLATE, ROOF); cross(D, x, z, 26.4, 1.7, 0x2f3330, G, Q); D.ball(x, 26.6, z, 0.2, 0.2, 0.2, 6, 0x2f3330, G); }
  // The lower tower under its cap.
  { const x = -2.1, z = -8.05, h = 2.2, T = 12.4; p.box(x, T / 2 - 0.4, z, h * 2, T + 0.8, h * 2, RED, B, 'b'); D.box(x, 0.6, z, h * 2 + 0.2, 2.6, h * 2 + 0.2, ROCK, ST, 'b'); p.slopes([x - 0.4, z], [x + 0.4, z], h, T, 16);
    around(p, x, z, h, (S, i) => { row(S, 2.05, h * 2 + 0.2, 0, ROCK, 0.3, 0.24); light(S, 0, 3.1, 0, 1.05, 3, { trim: ROCK, tone: i }); for (let j = 0; j < 6; j++) S.box(0.03, 7.35, (j - 2.5) * 0.55, 0.05, 1, 0.24, 0x7d3e30, 0, 'k'); row(S, 8.1, h * 2 + 0.05); for (const c of [-0.68, 0.68]) light(S, 0, 8.7, c, 0.8, 2.1, { trim: ROCK, plain: 0x2b343b }); row(S, 11.5, h * 2 + 0.05); edge(S, T, h * 2); });
    square(D, x, z, T + 0.1, T + 0.7, h + 0.45, h + 0.05, SLATE, ROOF); square(D, x, z, T + 0.7, 17.6, h + 0.05, 0.06, SLATE, ROOF); D.cyl(x, z, 17.5, 18.2, 0.09, 0.02, 5, COP); }
  // The porch: a deep arch of rough stone with red doors, four small windows and a hipped roof.
  { const z = 7.65, w = 5.1, T = 8.2; p.box(-4.4, T / 2 - 0.4, z, 8.4, T + 0.8, w, RED, B, 'b'); roofed(p, [-0.2, z], [-8.6, z], w / 2 + 0.25, T + 0.1, 10.9, SLATE, ROOF, { hipA: 2.6, hipB: 2.6 }); p.frame(-0.2, 0, z); edge(D, T, w); D.box(0.1, 0.3, 0, 0.4, 1.8, w + 0.05, ROCK, ST, 'kb');
    for (const s of [1, -1]) { D.box(0.1, 2.2, s * 2, 0.36, 2.6, 0.95, RED, B, 'k'); for (let i = 0; i < 3; i++) D.box(0.3, 2.2, s * (1.7 + i * 0.3), 0.08, 2, 0.1, 0x7d3e30, 0, 'k'); D.box(0.12, 3.35, s * 2, 0.46, 0.34, 1.05, ROCK, CUT); }
    const N = 11, P = (i: number, r: number, d: number) => { const a = (Math.PI * i) / N; return [d, 3.5 + Math.sin(a) * r, Math.cos(a) * r]; }; for (let i = 0; i < N; i++) { const c = i % 2 ? ROCK : 0xc7beab; D.quad(P(i, 1.5, 0.42), P(i, 2.45, 0.36), P(i + 1, 2.45, 0.36), P(i + 1, 1.5, 0.42), c, ST); D.quad(P(i, 2.45, 0.36), P(i, 2.45, 0), P(i + 1, 2.45, 0), P(i + 1, 2.45, 0.36), c, ST); D.quad(P(i + 1, 1.5, 0.42), P(i + 1, 1.5, 0.04), P(i, 1.5, 0.04), P(i, 1.5, 0.42), 0x8b8373, ST); D.quad([0.05, 3.5, 0], [0.05, 3.5, 0], P(i, 1.5, 0.05), P(i + 1, 1.5, 0.05), 0x1f2b28, M.GLASS); }
    D.box(0.05, 1.7, 0, 0.1, 3.6, 3, 0x203a33, 0, 'kb'); for (const s of [1, -1]) { D.box(0.12, 1.45, s * 0.62, 0.1, 2.6, 1.16, 0x8d2b25, M.BOARDS, 'kb'); D.box(0.19, 1.4, s * 0.16, 0.05, 0.4, 0.05, 0xc9a24a, G); } D.box(0.12, 2.95, 0, 0.12, 0.3, 2.9, COP, G, 'k');
    for (let i = 0; i < 4; i++) { sash(D, 0, 6.35, (i - 1.5) * 1.08, 0.72, 1.15, ROCK, i === 1); } D.box(0.06, 6.15, 0, 0.2, 0.22, w, ROCK, CUT, 'k'); p.frame();
    p.box(0.55, 0.05, z, 1.1, 0.35, 3.4, 0xb0a690, CUT, 'b'); }
}

// --------------------------------------------------- First Bethlehem ----
/** Copper-tipped pinnacle on a buttress. */
const pinnacle = (S: Shape, x: number, z: number, y0: number, y1: number, w: number, cap: number, color: number, stone: number) => { S.box(x, (y0 + y1) / 2, z, w, y1 - y0, w, color, B, 'b'); S.box(x, y1, z, w + 0.24, 0.26, w + 0.24, stone, CUT); square(S, x, z, y1 + 0.13, y1 + cap, w * 0.52, 0.03, 0xb06a45, G); };
/** A pointed arch of brick and stone by turns round an opening `w` wide that springs at `y`. */
function voussoirs(S: Shape, x: number, y: number, z: number, w: number, t: number, a: number, b: number, d = 0.12) {
  const N = 5, pt = (i: number, e: number): [number, number] => { const m = Math.acos(w / 2 / (w + e)) * (i / N); return [(w + e) * Math.cos(m) - w / 2, (w + e) * Math.sin(m)]; };
  for (const s of [1, -1]) for (let i = 0; i < N; i++) { const [p0, q0] = pt(i, 0), [p1, q1] = pt(i, t), [p2, q2] = pt(i + 1, t), [p3, q3] = pt(i + 1, 0), P = (u: number, v: number, e = d) => [x + e, y + v, z + u * s], c = i % 2 ? a : b; if (s > 0) S.quad(P(p1, q1), P(p0, q0), P(p3, q3), P(p2, q2), c, CUT); else S.quad(P(p0, q0), P(p1, q1), P(p2, q2), P(p3, q3), c, CUT); }
}
/** First Bethlehem Lutheran on Le Moyne and Paulina, 1889, after a photo: a square clock tower with battlements on the corner, pale stones between the bricks of every arch, a roof of tan
 *  shingles. +x is north, out of the front, z runs east; the tower stands on the west. */
export function bethlehem(k: Kit) {
  const p = k.wall(-1637.7, 1221.9, -1655.9, 1222.3), D = p.draw, R = 0x9a5142, C = 0xd3c7ab, TAN = 0xb58a5c, T = 5.7, zt = -9.1 + T / 2, xt = -0.35 - T / 2, H = 20.4;
  // Nave, cross wing behind it, roof.
  p.box(-10.5, 3.9, -0.6, 20, 9, 15.6, R, B, 'b'); roofed(p, [-0.6, -0.6], [-28, -0.6], 7.8, 8.4, 15.4, TAN, ROOF, { wall: R, wallCode: B }); core(D, -27.6, -1.4, 6, 8.8, -0.6); p.box(-27.7, 3.9, 0, 14.8, 9, 21.9, R, B, 'b'); roofed(p, [-27.7, -10.9], [-27.7, 10.9], 7.4, 8.4, 14.6, TAN, ROOF, { wall: R, wallCode: B });
  D.quad([-0.35, 8.2, 7.2], [-0.35, 8.2, -8.4], [-0.35, 16, -0.6], [-0.35, 16, -0.6], R, B); bar(D, [-0.4, 8.3, 7.4], [-0.4, 16.1, -0.6], 0.42, C, CUT); bar(D, [-0.4, 8.3, -8.6], [-0.4, 16.1, -0.6], 0.42, C, CUT); cross(D, -0.4, -0.6, 16.1, 1.6, 0x3d5a4c, G, Q);
  // The front beside the tower: a tall window over a door, a slim buttress at the end.
  p.frame(-0.34, 0, 1.6); light(D, 0, 5.2, 0, 3, 6.6, { pointed: true, trim: C, tone: 1 }); voussoirs(D, 0, 5.2 + 6.6 - 3 * 0.866, 0, 3.6, 0.5, R, C, 0.13); for (const s of [1, -1]) { light(D, 0, 4.4, s * 3.7, 1.05, 3.4, { pointed: true, trim: C, tone: s + 2 }); D.box(0.05, 4, s * 2.3, 0.16, 0.24, 6, C, CUT, 'k'); } p.frame(-0.36, 0.55, 0); portal(p, 0, 1.6, 2, 3.6, C, { pointed: true, d: 0.55 }); p.frame();
  D.box(0.7, 0.1, 1.6, 1.6, 0.9, 3.6, 0xb7ae9b, CUT, 'b'); p.block(rect(-0.1, 1.5, -0.2, 3.4), -0.3, 0.55); p.stairs(2.7, 0, 1.6, 1.5, 0.55, 1.6, 3.4, 0xc0b7a4, CUT); pinnacle(D, -0.2, 7.5, -0.4, 11, 1.1, 2.4, R, C); p.block(rect(-0.8, 0.35, 6.95, 8.05), -0.4, 11);
  D.box(-10.4, 0.6, -8.45, 20, 2.2, 0.3, C, ST, 'b');
  // Windows and buttresses down both sides.
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const x = -8.6 - i * 4.7; p.frame(x, 0, -0.6 + s * 7.8, -s * Q); light(D, 0, 2.7, 0, 1.5, 4.9, { pointed: true, trim: C, tone: i }); voussoirs(D, 0, 2.7 + 4.9 - 1.5 * 0.866, 0, 1.9, 0.34, R, C, 0.13); sash(D, 0.05, 0.2, 0, 1.5, 0.9, C); D.box(0.25, 3.6, 2.35, 0.6, 8, 0.7, R, B, 'b'); D.quad([0.55, 7.6, 2.7], [0.55, 7.6, 2], [0, 8.4, 2], [0, 8.4, 2.7], C, CUT); p.frame(); }
  for (const s of [1, -1]) { p.frame(-27.7, 0, s * 10.95, -s * Q); light(D, 0, 3, 0, 2.8, 7.4, { pointed: true, trim: C, tone: 3 }); voussoirs(D, 0, 3 + 7.4 - 2.8 * 0.866, 0, 3.4, 0.45, R, C, 0.13); for (const z of [-4.4, 4.4]) light(D, 0, 3, z, 1.1, 3.4, { pointed: true, trim: C, tone: 2 }); p.frame(); }
  // The tower.
  p.box(xt, H / 2 - 0.4, zt, T, H + 0.8, T, R, B, 'b'); p.block(rect(xt - T / 2, xt + T / 2, zt - T / 2, zt + T / 2), H, H + 0.7); D.box(xt, 0.5, zt, T + 0.3, 2, T + 0.3, C, ST, 'b');
  around(p, xt, zt, T / 2, (S, i) => {
    const v = (y: number, z: number, w: number, h: number) => { light(S, 0, y, z, w, h, { pointed: true, trim: C, plain: 0x2b343b }); voussoirs(S, 0, y + h - w * 0.866, z, w + 0.2, 0.3, R, C, 0.13); };
    for (const s of [1, -1]) S.box(0.09, 9.4, s * (T / 2 - 0.42), 0.26, 19.6, 0.86, R, B, 'kb'); for (const y of [5.7, 8.7, 11.7, 14.3, 17.6]) S.box(0.11, y, 0, 0.26, 0.24, T + 0.24, C, CUT, 'k');
    if (i === 0) { voussoirs(S, 0, 2.6, 0, 2.2, 0.55, R, C, 0.16); light(S, 0.02, 0.55, 0, 1.9, 3.7, { pointed: true, trim: C, plain: 0x4a2a22 }); } else if (i !== 2) v(1.8, 0, 1, 2.6);
    for (const c of [-0.72, 0.72]) v(6, c, 0.85, 2); for (const c of [-1.15, 0, 1.15]) v(9.1, c, 0.72, 1.9); S.disc(0.05, 13, 0, 0.62, 16, 0x2b343b, M.GLASS); S.tube([[0, 13, 0], [0.14, 13, 0]], [0.9, 0.9], 18, C); S.disc(0.15, 13, 0, 0.64, 16, 0x2b343b, M.GLASS);
    for (const c of [-0.85, 0.85]) { v(14.55, c, 1.05, 2.8); for (let j = 0; j < 6; j++) S.box(0.08, 14.8 + j * 0.34, c, 0.1, 0.09, 0.95, 0x6b6157, 0, 'k'); }
    for (let j = 0; j < 5; j++) S.box(-0.25, H + 0.3, (j - 2) * (T / 5) * 1.08, 0.5, j % 2 ? 0.2 : 0.95, T / 5, R, B, 'b'); S.box(0.12, H - 0.25, 0, 0.3, 0.24, T + 0.3, C, CUT, 'k');
  });
  for (let i = 0; i < 4; i++) { const a = i * Q; p.board(2.1, 2.1, dial(true, '#f2efe6'), xt + Math.cos(a) * (T / 2 + 0.12), 18.85, zt - Math.sin(a) * (T / 2 + 0.12), { a, px: 64, key: 'bethdial', cut: true }); }
  clocks(k, [0, 1, 2, 3].map((i) => { const a = i * Q, [X, Y, Z] = p.world(xt + Math.cos(a) * (T / 2 + 0.16), 18.85, zt - Math.sin(a) * (T / 2 + 0.16)); return { x: X, y: Y, z: Z, a: p.a + a, r: 0.98 }; }));
  // The board with the name on the side toward Paulina.
  p.frame(-9.8, 0, -10.4, Q); D.box(0, 1.6, 0, 0.18, 1.6, 2.4, 0x2d5360); for (const z of [-1, 1]) D.box(0, 0.4, z, 0.12, 1.4, 0.12, 0x23262a); p.bump(-0.12, 0.12, -1.2, 1.2, -0.3, 2.4); p.board(2.2, 1.4, (c, W, h) => { box(c, 0, 0, W, h, '#2d5360'); write(c, 'FIRST BETHLEHEM', W / 2, h * 0.17, W * 0.86, h * 0.17, '#f3efe2'); write(c, 'LUTHERAN CHURCH', W / 2, h * 0.36, W * 0.8, h * 0.13, '#f3efe2'); box(c, W * 0.05, h * 0.48, W * 0.9, h * 0.44, '#f3efe2'); write(c, 'SUNDAY 10 AM', W / 2, h * 0.7, W * 0.7, h * 0.16, '#2a2b2c'); }, 0.1, 1.6, 0, { on: true, px: 64 }); p.frame();
}

// ------------------------------------------------ Damen and Evergreen ----
/** The old church on Damen at Evergreen, apartments now, after a photo of 2014: red brick with new copper on every edge, a great pointed window under a raised gable, a gabled doorway, buttresses that
 *  end in copper points. +x is east, out of the front, z runs south. */
export function damenChurch(k: Kit) {
  const p = k.wall(-2281.42, 1542.02, -2281.6, 1525.32), D = p.draw, R = 0xa05a49, C = 0xc9c0ae, CU = 0xc07048, W = 16.7, E = 9.8, L = 28.6, wing = (s: number) => s * (W / 2);
  p.box(-L / 2, E / 2 - 0.4, 0, L - 0.2, E + 0.8, W - 0.2, R, B, 'b'); roofed(p, [-0.5, 0], [-L, 0], W / 2, E, 17, 0x5a5552, ROOF, { wall: R, wallCode: B }); core(D, -L + 0.5, -1, 6.5, E + 0.6);
  D.quad([0, E, W / 2], [0, E, -W / 2], [0, 16.6, 0], [0, 16.6, 0], R, B); for (const s of [1, -1]) D.beam([0.02, E + 0.1, wing(s)], [0.02, 14.6, s * 3], 0.36, CU, G); D.box(0.06, 0.2, 0, 0.36, 1.3, W, C, ST, 'kb');
  // The raised middle with its small gable between two piers.
  D.box(-0.1, 7.6, 0, 0.9, 16, 5.9, R, B, 'b'); for (const s of [1, -1]) { D.box(0.16, 8.2, s * 2.65, 0.9, 17.2, 0.95, R, B, 'b'); D.box(0.16, 16.85, s * 2.65, 1.1, 0.24, 1.15, 0x5f463e); for (const y of [8.6, 13.6]) D.box(0.34, y, s * 2.65, 0.66, 0.5, 1.05, C, CUT, 'k'); }
  pitched(D, [0.42, 0], [-1.6, 0], 2.4, 15.7, 18.6, CU, G, { wall: 0xb57a5a, wallCode: M.TILE }); D.box(0.42, 15.6, 0, 0.3, 0.26, 4.9, CU, G); for (const s of [1, -1]) D.beam([0.5, 15.7, s * 2.4], [0.5, 18.65, 0], 0.26, CU, G); p.block(rect(-0.6, 0.5, -3, 3), E, 16.8);
  p.frame(0.36, 0, 0); light(D, 0, 8.6, 0, 3.8, 5.3, { pointed: true, trim: C, plain: 0x343c40 }); voussoirs(D, 0, 8.6 + 5.3 - 3.8 * 0.866, 0, 4.4, 0.34, CU, CU, 0.18); for (const z of [-0.95, 0.95]) D.box(0.09, 10.2, z, 0.08, 3.2, 0.1, C, 0, 'k'); D.tube(Array.from({ length: 13 }, (_, i) => [0.1, 12.35 + Math.sin((i / 6) * Math.PI) * 0.62, Math.cos((i / 6) * Math.PI) * 0.62]), Array(13).fill(0.05), 4, C); for (const z of [-0.95, 0.95]) for (const s of [1, -1]) D.beam([0.09, 11.4, z + s * 0.9], [0.09, 12.2, z], 0.08, C); p.frame();
  // The doorway.
  D.box(0.75, 2.6, 0, 1.1, 6, 5.6, R, B, 'kb'); pitched(D, [1.32, 0], [0.1, 0], 3.1, 4.9, 9.2, CU, G, { wall: R, wallCode: B }); for (const s of [1, -1]) { D.beam([1.36, 4.85, s * 3.15], [1.36, 9.3, 0], 0.24, CU, G); D.box(1.36, 3.35, s * 2.2, 0.3, 0.62, 0.9, C, CUT, 'k'); D.ball(1.5, 2.8, s * 2.25, 0.14, 0.18, 0.14, 7, 0xfff1cf, M.LAMP); } cross(D, 1.3, 0, 9.2, 0.75, CU, G, Q); p.block(rect(-0.1, 1.3, -2.8, 2.8), -0.3, 6);
  p.frame(1.32, 0, 0); light(D, 0, 3.15, 0, 3.6, 3.12, { pointed: true, trim: 0x7a4236, plain: 0x343c40 }); voussoirs(D, 0, 3.15, 0, 3.9, 0.34, CU, CU, 0.16); D.box(0.06, 1.5, 0, 0.14, 3.2, 3.6, 0xf1f0ea, 0, 'kb'); for (const [z, w] of [[-1.35, 0.6], [-0.45, 0.75], [0.45, 0.75], [1.35, 0.6]]) { D.box(0.12, 1.2, z, 0.05, 1.9, w, 0xcaa86a, M.WINDOW, 'k'); D.box(0.12, 2.65, z, 0.05, 0.5, w, 0xcaa86a, M.WINDOW, 'k'); } p.frame();
  // Small windows, corner buttresses with their points.
  for (const s of [1, -1]) { p.frame(0, 0, 0); for (const u of [4.1, 6.5]) { light(D, 0, 1, s * u, 0.8, 1.9, { pointed: true, trim: 0x7a4236, plain: 0x2b343b }); voussoirs(D, 0, 1 + 1.9 - 0.8 * 0.866, s * u, 1, 0.22, CU, CU); } sash(D, 0, 4.3, s * 5.2, 0.8, 2.5, C); light(D, 0, 8.3, s * 5.2, 0.8, 2, { pointed: true, trim: C, plain: 0x2b343b }); voussoirs(D, 0, 8.3 + 2 - 0.8 * 0.866, s * 5.2, 1, 0.22, CU, CU);
    const z = wing(s) + s * 0.1; D.box(0.1, 2, z, 1.5, 4.8, 1.5, R, B, 'b'); D.box(0.1, 4.5, z, 1.6, 0.5, 1.6, C, CUT); D.box(0.05, 7, z, 1.15, 5, 1.15, R, B, 'b'); D.box(0.05, 9.6, z, 1.3, 0.5, 1.3, C, CUT); pinnacle(D, 0, z, 9.6, 12.4, 0.9, 2.5, R, C); p.block(rect(-0.65, 0.85, z - 0.75, z + 0.75), -0.4, 12); }
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) { p.frame(-3 - i * 4.5, 0, wing(s) - s * 0.1, -s * Q); light(D, 0, 1.2, 0, 1.1, 2.6, { pointed: true, trim: C, plain: 0x2b343b }); light(D, 0, 5.2, 0, 1.3, 3.4, { pointed: true, trim: C, plain: 0x2b343b }); if (i) { D.box(0.3, 3.4, 2.25, 0.7, 8, 0.7, R, B, 'b'); D.quad([0.65, 7.4, 2.6], [0.65, 7.4, 1.9], [0, 8.6, 1.9], [0, 8.6, 2.6], C, CUT); } p.frame(); }
}
