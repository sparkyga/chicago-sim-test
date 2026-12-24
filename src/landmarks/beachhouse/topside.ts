import { M } from '../../game/art';
import type { Builder } from '../../game/builder';
import { C } from '../../world/classes';
import { Face, facing, type P3, type Prints, rod, words } from '../shows/kit';
import { shell } from '../shows/shell';
import { BLUE, DEEP, RED, WHITE } from './hull';
import { FUNNELS, inner, MAIN, R1, TOP } from './plan';

const Y = MAIN, ROOF = MAIN + 3.2, STEEL = 0x8c979e, SHEET = 0xe7e4db, CLOTH = 0xf6f3ea;
/** Bridge: floor height, and where the wheel stands. */
export const HELM = { x: 29.5, y: MAIN + 0.34, z: 0, hub: 1.12 };
/** Flagpole at the lake side of the tent. */
export const MAST = { x: 32.1, z: 4.3, top: 12.7 };
/** Posts at the railing that hold the strings of lamps. */
export const LINES: [number, number][] = [[25.4, 5.75], [25.4, -5.75], [14.6, 7.6], [14.6, -7.6]];
/** Bar rail at the starboard railing, facing the lake: from and to along the ship. */
export const RAIL: [number, number] = [-15.5, -5.5];
export const BAR: [number, number] = [-17.2, -7.8];
/** How far the awnings beside the bar reach out. */
export const AWNING = 6.75;

/** Everything that stands on the raised deck all year. */
export function topside(B: Builder, art: Prints) {
  const D = B.draw, up: P3 = [0, 1, 0], down: P3 = [0, -1, 0];
  const slab = (o: [number, number][], y0: number, y1: number, h: number, solid = true) => {
    // Flat roof from an outline that is convex: top, underside, edge.
    for (let i = 1; i + 1 < o.length; i++) { facing(D, [o[0][0], y1, o[0][1]], [o[i][0], y1, o[i][1]], [o[i + 1][0], y1, o[i + 1][1]], [o[i + 1][0], y1, o[i + 1][1]], up, h); facing(D, [o[0][0], y0, o[0][1]], [o[i][0], y0, o[i][1]], [o[i + 1][0], y0, o[i + 1][1]], [o[i + 1][0], y0, o[i + 1][1]], down, 0xffffff); }
    const mx = o.reduce((s, q) => s + q[0], 0) / o.length, mz = o.reduce((s, q) => s + q[1], 0) / o.length;
    o.forEach((a, i) => { const b = o[(i + 1) % o.length]; facing(D, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [(a[0] + b[0]) / 2 - mx, 0, (a[1] + b[1]) / 2 - mz], BLUE); });
    if (solid) B.block(o, y0, y1);
  };
  const sign = (w: number, h: number, bg: string, lines: [string, number, number, string][]) => art.paint(w, h, (c, W, H) => { c.fillStyle = bg; c.fillRect(-4, -4, W + 8, H + 8); for (const [t, y, s, k] of lines) words(c, t, W / 2, H * y, W * 0.92, H * s, k, 800); });
  const yellow = sign(300, 92, '#f0c92e', [['BAR AND GRILL', 0.5, 0.62, '#1f3f78']]);
  /** A wall of a deckhouse with windows, blue frames around them. */
  const white = { h: WHITE }, inside = { h: 0xf4f0e4 };
  const house = (a: [number, number], b: [number, number], holes: { u0: number; u1: number; v0: number; v1: number; door?: boolean }[]) => {
    const w = shell(B, a, b, Y, ROOF, 0.16, white, inside, holes.map((h) => ({ u0: h.u0, u1: h.u1, v0: h.v0, v1: h.v1 })), { edge: { h: BLUE } });
    for (const h of holes) { const k = 0.06; for (const [p, q, r, t] of [[h.u0 - k, h.v1, h.u1 + k, h.v1 + k], [h.u0 - k, h.v0, h.u0, h.v1], [h.u1, h.v0, h.u1 + k, h.v1], ...(h.door ? [] : [[h.u0 - k, h.v0 - k, h.u1 + k, h.v0]])]) w.out.bar(p, q, r, t, 0, 0.035, BLUE); }
    return w;
  };
  /** Round blue window with the yellow sign over it, on both houses the first thing you see from the sand. */
  const mark = (F: Face, u: number) => { F.ring(u, Y + 1.42, 0.5, 0.62, 0, 0.06, BLUE, 0, 0, 1, 18); F.disc(u, Y + 1.42, 0.51, 0.02, 18, 0x2f5a94); F.disc(u + 0.12, Y + 1.54, 0.24, 0.026, 12, 0x4f80b8); F.bar(u - 1.08, Y + 2.3, u + 1.08, Y + 2.98, 0, 0.05, 0xf0c92e); art.on(F, yellow, u - 1.04, Y + 2.33, u + 1.04, Y + 2.95, 0.058); };
  /** Screen of louvers on the edge of a roof. */
  const screen = (ax: number, az: number, bx: number, bz: number, h = 0.95) => { const l = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / l * 0.05, nz = (bx - ax) / l * 0.05, y = ROOF + 0.18; for (const s of [1, -1]) facing(D, [ax + s * nx, y, az + s * nz], [bx + s * nx, y, bz + s * nz], [bx + s * nx, y + h, bz + s * nz], [ax + s * nx, y + h, az + s * nz], [s * nx, 0, s * nz], STEEL, M.LOUVER); D.beam([ax, y + h, az], [bx, y + h, bz], 0.11, 0x6e7b86); for (const [x, z] of [[ax, az], [bx, bz]]) D.beam([x, y - 0.1, z], [x, y + h, z], 0.1, 0x6e7b86); };

  // Forward house around the first funnel: rounded front, a door on each side, open to the bar behind.
  const F0: [number, number][] = [[-5.2, 4.7], [2.35, 4.7], [3.7, 4.1], [4.6, 2.9], [5.05, 1.3], [5.05, -1.3], [4.6, -2.9], [3.7, -4.1], [2.35, -4.7], [-5.2, -4.7]];
  for (let i = 0; i + 1 < F0.length; i++) {
    const a = F0[i], b = F0[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), side = i === 0 || i === F0.length - 2, door = { v0: Y, v1: Y + 2.2, door: true }, pane = { v0: Y + 0.95, v1: Y + 2.15 };
    // Seen from outside the walls run the other way round on the port side; the outline goes from starboard over the bow to port, which is left to right.
    const w = house(a, b, side ? (i === 0 ? [{ u0: 2.95, u1: 4.85, ...pane }, { u0: 6.05, u1: 7.3, ...door }] : [{ u0: 0.25, u1: 1.5, ...door }, { u0: 2.7, u1: 4.6, ...pane }]) : [{ u0: 0.22, u1: l - 0.22, ...pane }]);
    if (side) mark(w.out, i === 0 ? 1.35 : l - 1.35);
  }
  for (const s of [1, -1]) facing(D, [-5.2, Y, s * 4.7], [-5.2, Y, s * 4.54], [-5.2, ROOF, s * 4.54], [-5.2, ROOF, s * 4.7], [-1, 0, 0], BLUE);
  const grow = (o: [number, number][], k: number): [number, number][] => { const cx = -0.4; return o.map(([x, z]) => [x + (x > 2 ? k : 0) * Math.min(1, (x - cx) / 3), z + Math.sign(z) * k * (Math.abs(z) > 1.4 ? 1 : 0.4)]); };
  // Roofs leave room for the funnels.
  const G0 = grow(F0, 0.35).filter(([x]) => x > 1.5), [cx, ca] = FUNNELS;
  for (const s of [1, -1]) slab([[cx - R1, s * (R1 - 0.45)], [cx + R1, s * (R1 - 0.45)], [cx + R1, s * 5.05], [cx - R1, s * 5.05]], ROOF, ROOF + 0.2, SHEET);
  slab([[-5.35, -5.05], [cx - R1 + 0.35, -5.05], [cx - R1 + 0.35, 5.05], [-5.35, 5.05]], ROOF, ROOF + 0.2, SHEET); slab([[cx + R1 - 0.35, 5.05], ...G0, [cx + R1 - 0.35, -5.05]], ROOF, ROOF + 0.2, SHEET);
  for (const s of [1, -1]) { screen(-5.25, s * 4.95, 1.3, s * 4.95); screen(1.3, s * 4.95, 1.3, s * 3.1); }

  // Aft house around the second funnel, closed: galley and stores behind a blue shutter.
  const back: [number, number][] = [[-33, 3.4], [-32, 4.4], [-30.6, 4.7], [-20.9, 4.7]], A = [...[...back].reverse().map(([x, z]) => [x, -z] as [number, number]), ...back];
  for (let i = 0; i + 1 < A.length; i++) {
    const w = shell(B, A[i], A[i + 1], Y, ROOF, 0.16, white, null, [], { solid: false }).out, l = Math.hypot(A[i + 1][0] - A[i][0], A[i + 1][1] - A[i][1]);
    if (l > 9) { const p = i === 0, u = (x: number) => (p ? x : l - x); mark(w, u(1.45)); const a = Math.min(u(5.6), u(8.6)), b = a + 3; w.bar(a, Y, b, Y + 2.3, 0, 0.05, BLUE, M.LOUVER); w.bar(a - 0.07, Y, a, Y + 2.37, 0, 0.09, DEEP); w.bar(b, Y, b + 0.07, Y + 2.37, 0, 0.09, DEEP); w.bar(a - 0.07, Y + 2.3, b + 0.07, Y + 2.42, 0, 0.14, DEEP); const d = Math.min(u(3.35), u(4.35)); w.bar(d, Y, d + 1, Y + 2.1, 0, 0.05, BLUE); w.bar(d + 0.82, Y + 1, d + 0.88, Y + 1.16, 0.05, 0.1, 0xd9d6cc); }
    else if (l > 3) for (const u of [1.7, l - 1.7]) { w.ring(u, Y + 1.6, 0.36, 0.46, 0, 0.06, BLUE, 0, 0, 1, 16); w.disc(u, Y + 1.6, 0.37, 0.02, 16, 0x2f5a94); }
  }
  for (const s of [1, -1]) { const w = s > 0 ? shell(B, [-20.9, 4.7], [-20.9, 1.9], Y, ROOF, 0.16, white, null, [], { solid: false }) : shell(B, [-20.9, -1.9], [-20.9, -4.7], Y, ROOF, 0.16, white, null, [], { solid: false }); w.out.bar(0.9, Y, 1.9, Y + 2.1, 0, 0.04, BLUE); w.out.bar(1.0, Y + 0.06, 1.8, Y + 2.0, 0.04, 0.06, DEEP); }
  B.block(A.filter(([x]) => x < -24.4).concat([[-24.4, 4.7], [-24.4, -4.7]]), Y, ROOF); for (const s of [1, -1]) B.block([[-24.4, s * 1.95], [-20.9, s * 1.95], [-20.9, s * 4.7], [-24.4, s * 4.7]], Y, ROOF);
  const a1: [number, number][] = [[-33.4, 3.6], [-32.2, 4.75], [-30.6, 5.05]];
  for (const s of [1, -1]) slab([[ca - R1, s * (R1 - 0.45)], [ca + R1, s * (R1 - 0.45)], [ca + R1, s * 5.05], [ca - R1, s * 5.05]], ROOF, ROOF + 0.2, SHEET);
  slab([...[...a1].reverse(), ...a1.map(([x, z]) => [x, -z] as [number, number]), [ca - R1 + 0.35, -5.05], [ca - R1 + 0.35, 5.05]], ROOF, ROOF + 0.2, SHEET);
  for (const s of [1, -1]) { screen(-24.6, s * 4.95, -19.75, s * 4.95); screen(-24.6, s * 4.95, -24.6, s * 3.0); }
  // On its roof the machines that cool the beer and carry off the smoke.
  for (const [x, z, w, h, d] of [[-27.0, 1.6, 2.6, 1.05, 2.0], [-27.2, -1.9, 2.2, 0.8, 1.7]]) { D.box(x, ROOF + 0.2 + h / 2, z, w, h, d, STEEL, M.LOUVER, 't'); D.box(x, ROOF + 0.2 + h, z, w + 0.06, 0.06, d + 0.06, 0xa9b2b7, 0, 'b'); D.cyl(x - w * 0.22, z, ROOF + 0.23 + h, ROOF + 0.32 + h, 0.42, 0.42, 14, 0x4b555c); D.cyl(x + w * 0.24, z, ROOF + 0.23 + h, ROOF + 0.32 + h, 0.42, 0.42, 14, 0x4b555c); }
  for (const z of [2.2, -0.4]) { D.cyl(-31.0, z, ROOF + 0.2, ROOF + 1.0, 0.2, 0.2, 10, STEEL); D.cyl(-31.0, z, ROOF + 1.08, ROOF + 1.3, 0.36, 0.08, 10, STEEL); D.cyl(-31.0, z, ROOF + 1.0, ROOF + 1.08, 0.3, 0.36, 10, STEEL); }

  // Between the houses a low hipped roof of pale sheet on blue posts, with striped awnings along both sides.
  const x0 = ca + R1 - 0.1, x1 = -5.3, E = ROOF + 0.02, H = ROOF + 1.2, W = 4.95, r0 = x0 + 3.1, r1 = x1 - 3.1, f = B.floors, V = (q: P3) => B.world(q[0], q[1], q[2]);
  const pane = (a: P3, b: P3, c: P3, d: P3, dir: P3) => { facing(D, a, b, c, d, dir, 0xe9e6dc); facing(D, [a[0], a[1] - 0.1, a[2]], [b[0], b[1] - 0.1, b[2]], [c[0], c[1] - 0.1, c[2]], [d[0], d[1] - 0.1, d[2]], [-dir[0], -dir[1], -dir[2]], 0xf6f2e6, M.BOARDS); f.quad(V(a), V(b), V(c), V(d), 0.12, C.DECK); };
  for (const s of [1, -1]) {
    pane([x0, E, s * W], [x1, E, s * W], [r1, H, 0], [r0, H, 0], [0, 1, s * 0.25]);
    for (let i = 0; i <= 24; i++) { const x = x0 + ((x1 - x0) * i) / 24, k = Math.min(1, (x - x0) / 3.1, (x1 - x) / 3.1); if (k > 0.02) D.beam([x, E + 0.02, s * W], [x, E + (H - E) * k + 0.02, s * W * (1 - k)], 0.035, 0xd3cfc3); }
    // Piers and a deep beam in white, edged in blue, with wide openings between them.
    D.box((x0 + x1) / 2, ROOF - 0.22, s * 4.78, x1 - x0, 0.48, 0.3, WHITE); for (const e of [1, -1]) D.box((x0 + x1) / 2, ROOF - 0.44, s * 4.78 + e * 0.155, x1 - x0, 0.05, 0.02, BLUE);
    for (let i = 0; i < 5; i++) { const x = x0 + 0.35 + ((x1 - x0 - 0.7) * i) / 4; if (s < 0 && x > BAR[0] - 0.2 && x < BAR[1] + 0.2) continue; B.box(x, (Y + ROOF - 0.44) / 2, s * 4.78, 0.42, ROOF - 0.44 - Y, 0.3, WHITE, 0, 'tb'); for (const e of [1, -1]) for (const k of [1, -1]) D.box(x + e * 0.215, (Y + ROOF - 0.44) / 2, s * 4.78 + k * 0.155, 0.03, ROOF - 0.44 - Y, 0.02, BLUE); D.box(x, Y + 0.12, s * 4.78, 0.46, 0.24, 0.34, DEEP, 0, 'b'); }
    // Awning over the tables outside: narrow stripes, a round hem, its front edge on blue posts.
    const n = 62, zo = AWNING, yo = ROOF - 0.62, q = (x: number, k: number): P3 => [[x, ROOF - 0.02, s * 4.95], [x, yo, s * zo], [x, yo - 0.08, s * (zo + 0.1)], [x, yo - 0.26, s * (zo + 0.08)]][k];
    for (let i = 0; i < n; i++) { const a = x0 + ((x1 - x0) * i) / n, b = x0 + ((x1 - x0) * (i + 1)) / n, c = i % 2 ? CLOTH : RED; for (let k = 0; k < 3; k++) facing(B.thin, q(a, k), q(b, k), q(b, k + 1), q(a, k + 1), [0, 1, s * (k + 0.2)], c); }
    for (let i = 0; i < 5; i++) { const x = x0 + 0.2 + ((x1 - x0 - 0.4) * i) / 4; B.column(x, s * (zo - 0.06), Y, yo - 0.02, 0.05, BLUE, 0, 8); D.beam([x, yo - 0.04, s * (zo - 0.06)], [x, ROOF - 0.12, s * 4.95], 0.05, BLUE); } D.beam([x0, yo - 0.04, s * (zo - 0.06)], [x1, yo - 0.04, s * (zo - 0.06)], 0.06, BLUE);
    for (let i = 0; i < 9; i++) D.ball(x0 + 0.9 + ((x1 - x0 - 1.8) * i) / 8, ROOF - 0.56, s * 4.6, 0.06, 0.07, 0.06, 7, 0xffe6b0, M.LAMP);
  }
  for (const [x, r, d] of [[x0, r0, -1], [x1, r1, 1]]) pane([x, E, -W], [x, E, W], [r, H, 0], [r, H, 0], [d * 0.4, 1, 0]); D.beam([r0, H + 0.04, 0], [r1, H + 0.04, 0], 0.13, 0xd3cfc3); for (const s of [1, -1]) for (const [x, r] of [[x0, r0], [x1, r1]]) D.beam([x, E + 0.03, s * W], [r, H + 0.04, 0], 0.1, 0xd3cfc3);

  // The bar: counter toward the open side, shelves against a back wall.
  const [b0, b1] = BAR, bm = (b0 + b1) / 2, bl = b1 - b0;
  B.wall(b0, -4.62, b1, -4.62, Y, ROOF - 0.12, 0.1, WHITE); D.box(bm, Y + 0.5, -4.35, bl - 0.3, 1.0, 0.44, 0xc9b79a, M.BOARDS); B.block([[b0, -4.57], [b1, -4.57], [b1, -4.1], [b0, -4.1]], Y, Y + 1.05);
  D.box(bm, Y + 0.52, -2.0, bl, 1.04, 0.5, BLUE); D.box(bm, Y + 1.07, -1.95, bl + 0.16, 0.06, 0.78, 0xc69a63, M.BOARDS); for (let i = 0; i < 9; i++) D.box(b0 + 0.6 + (i * (bl - 1.2)) / 8, Y + 0.52, -1.742, 0.9, 0.78, 0.02, i % 2 ? WHITE : 0x8fcbe8); B.block([[b0, -2.3], [b1, -2.3], [b1, -1.56], [b0, -1.56]], Y, Y + 1.1);
  for (const y of [1.45, 1.95]) D.box(bm, Y + y, -4.42, bl - 0.6, 0.035, 0.26, 0xc69a63);
  art.quad(sign(420, 100, '#1e5a9b', [['UPPER DECK BAR', 0.5, 0.72, '#f7f5ee']]), [bm - 1.7, Y + 2.3, -4.555], [bm + 1.7, Y + 2.3, -4.555], [bm + 1.7, Y + 2.95, -4.555], [bm - 1.7, Y + 2.95, -4.555]);

  // A counter along the railing on the lake side.
  const z = inner(-10) - 0.24; D.box((RAIL[0] + RAIL[1]) / 2, Y + 1.12, z, RAIL[1] - RAIL[0], 0.05, 0.42, 0xc69a63, M.BOARDS); for (let x = RAIL[0] + 0.3; x < RAIL[1]; x += 1.9) D.beam([x, Y + 1.09, z - 0.15], [x, Y + 0.72, z + 0.2], 0.045, BLUE);
  B.block([[RAIL[0], z - 0.2], [RAIL[1], z - 0.2], [RAIL[1], z + 0.22], [RAIL[0], z + 0.22]], Y + 0.6, Y + 1.14);
  // A second bar out on the forward deck: a box of planks with a tap.
  { const x = 8.9, q = -3.7, w = 4.2, d = 1.7; for (const [a, b, l, t] of [[x, q + d / 2, w, 0.1], [x, q - d / 2, w, 0.1]]) B.box(a, Y + 0.54, b, l, 1.08, t, 0xb5733c, M.BOARDS, 'b'); for (const s of [1, -1]) B.box(x + s * (w / 2 - 0.05), Y + 0.54, q, 0.1, 1.08, d, 0xb5733c, M.BOARDS, 'b'); for (const s of [1, -1]) { D.box(x, Y + 1.1, q + s * d / 2, w + 0.3, 0.06, 0.42, 0xd09a5a, M.BOARDS); D.box(x + s * w / 2, Y + 1.1, q, 0.42, 0.06, d - 0.42, 0xd09a5a, M.BOARDS); } B.block([[x - w / 2, q - d / 2], [x + w / 2, q - d / 2], [x + w / 2, q + d / 2], [x - w / 2, q + d / 2]], Y, Y + 1.12); D.box(x, Y + 0.9, q, w - 0.2, 0.05, d - 0.2, 0x6f5a45); D.cyl(x - 0.7, q + d / 2, Y + 1.13, Y + 1.5, 0.05, 0.05, 9, 0xc9ced1, M.GLOSS); for (const k of [-0.1, 0, 0.1]) D.beam([x - 0.7 + k, Y + 1.42, q + d / 2], [x - 0.7 + k, Y + 1.62, q + d / 2 + 0.03], 0.035, k ? BLUE : RED); }

  bridge(B, art);

  // Flagpole, and strings of lamps from the forward funnel to posts at the railing.
  D.cyl(MAST.x, MAST.z, Y, MAST.top, 0.085, 0.045, 10, 0xe9e7df, M.GLOSS); D.ball(MAST.x, MAST.top + 0.06, MAST.z, 0.09, 0.09, 0.09, 8, 0xd8b24a, M.GLOSS); D.cyl(MAST.x, MAST.z, Y, Y + 0.3, 0.2, 0.14, 10, DEEP); B.post(MAST.x, MAST.z, 0.14, Y, MAST.top);
  for (const [x, q] of LINES) {
    B.column(x, q, Y, Y + 3.3, 0.05, BLUE, 0, 8);
    const k = x > 20 ? 0.35 : 1.0, a: P3 = [cx + Math.cos(k) * (R1 + 0.04), TOP - 0.45, Math.sign(q) * Math.sin(k) * (R1 + 0.04)], b: P3 = [x, Y + 3.25, q], l = Math.hypot(b[0] - a[0], b[2] - a[2]), sag = l * 0.055, at = (t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t], n = Math.round(l / 0.72);
    D.tube(Array.from({ length: 13 }, (_, i) => at(i / 12)), Array(13).fill(0.011), 4, 0x2f353a); for (let i = 1; i < n; i++) { const p = at(i / n); D.ball(p[0], p[1] - 0.06, p[2], 0.05, 0.065, 0.05, 5, 0xffe3a6, M.LAMP); }
  }
  rod(D, Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [cx - R1 + (ca + R1 - cx + R1) * t, TOP - 0.35 - 3.4 * t * (1 - t), 0]; }), 0.012, 0x3a4046, 0, 4);

  // On the closed stern two big ventilators.
  const cowl = (x: number, y: number, z0: number, k: number, turn: number) => { const c = Math.cos(turn), s = Math.sin(turn), p = (a: number, h: number): P3 => [x + a * c * k, y + h * k, z0 - a * s * k]; D.tube([p(0, 0), p(0, 1.0), p(0.04, 1.3), p(0.18, 1.5), p(0.4, 1.54)], [0.33 * k, 0.33 * k, 0.35 * k, 0.4 * k, 0.45 * k], 14, 0x9aa3a8, M.GLOSS, false); B.thin.tube([p(0.06, 1.34), p(0.2, 1.5), p(0.395, 1.54)], [0.3 * k, 0.37 * k, 0.43 * k], 14, 0x555e64, 0, false); B.thin.tube([p(0.0, 1.1), p(0.07, 1.36)], [0.3 * k, 0.31 * k], 12, 0x2b3034, 0, true); for (const h of [0.45, 0.95]) D.cyl(x, z0, y + h * k, y + (h + 0.05) * k, 0.35 * k, 0.35 * k, 14, 0x858e93); D.cyl(x, z0, y, y + 0.12 * k, 0.48 * k, 0.44 * k, 14, 0xb8b4a8); B.post(x, z0, 0.42 * k, y - 0.2, y + 2 * k); };
  cowl(-40.7, Y, 2.0, 1.05, Math.PI * 0.94); cowl(-42.4, Y, -1.5, 1.05, Math.PI * 1.05); cowl(36.4, Y, 3.4, 1, Math.PI);
  // Life rings on the railing.
  for (const s of [1, -1]) for (const x of [s > 0 ? -33 : -29.4, -17.6, 3, 24]) { const k = inner(x + 0.5) - inner(x - 0.5), l = Math.hypot(1, k), F = new Face(D, x, 0, s * (inner(x) + 0.03), s / l, k / l); for (let i = 0; i < 8; i++) F.ring(0, Y + 0.62, 0.2, 0.36, 0.03, 0.12, i % 2 ? RED : 0xf7f5ee, 0, i / 8, (i + 1) / 8, 2); }
}

/** Wheelhouse without walls: a striped tent across the ship, a raised floor, instruments. The wheel itself moves, see helm.ts. */
function bridge(B: Builder, art: Prints) {
  const D = B.draw, T = B.thin, Y1 = HELM.y, x0 = 27.35, x1 = 30.95, W = 5.4, eave = Y + 2.62, ridge = Y + 3.75, xm = (x0 + x1) / 2, e0 = x0 - 0.35, e1 = x1 + 0.35;
  B.floor(27.45, -2.7, 30.75, 2.7, Y1, 0xb08a5c, M.BOARDS, 0.34, C.BOARDWALK);
  for (const s of [1, -1]) B.floor(27.95, s * 2.7, 30.25, s * 3.15, Y + 0.17, 0xd8d6cc, 0, 0.17, C.BOARDWALK);
  // Cloth in wide stripes from the ridge down both ways, with a hem; closed at the ends under the ridge.
  const n = 19, y = (x: number) => ridge - (Math.abs(x - xm) / (xm - x0)) * (ridge - eave);
  for (let i = 0; i < n; i++) {
    const a = -W + (2 * W * i) / n, b = -W + (2 * W * (i + 1)) / n, c = i % 2 ? CLOTH : RED;
    for (const [e, d] of [[e0, -1], [e1, 1]]) { facing(T, [xm, ridge, a], [xm, ridge, b], [e, y(e), b], [e, y(e), a], [d, 1.6, 0], c); T.quad([e, y(e), a], [e, y(e), b], [e, y(e) - 0.26, (a + b) / 2 + 0.17], [e, y(e) - 0.26, (a + b) / 2 - 0.17], c); }
    B.floors.quad(B.world(xm, ridge, a), B.world(xm, ridge, b), B.world(e0, y(e0), b), B.world(e0, y(e0), a), 0.1, C.DECK); B.floors.quad(B.world(xm, ridge, a), B.world(xm, ridge, b), B.world(e1, y(e1), b), B.world(e1, y(e1), a), 0.1, C.DECK);
  }
  for (const s of [1, -1]) { T.quad([e0, y(e0), s * W], [e1, y(e1), s * W], [xm, ridge, s * W], [xm, ridge, s * W], CLOTH); for (const z of [2.75, 5.1]) for (const x of [x0 + 0.1, x1 - 0.1]) B.column(x, s * z, Y, y(x) - 0.03, 0.05, WHITE, 0, 8); }
  for (const x of [x0 + 0.1, x1 - 0.1]) D.beam([x, y(x) - 0.06, -W + 0.05], [x, y(x) - 0.06, W - 0.05], 0.07, WHITE); D.beam([xm, ridge - 0.07, -W + 0.05], [xm, ridge - 0.07, W - 0.05], 0.07, WHITE); for (const z of [-5.1, -2.75, 2.75, 5.1]) for (const e of [x0, x1]) D.beam([e, y(e) - 0.06, z], [xm, ridge - 0.07, z], 0.05, WHITE);
  // Front screen: a white dodger with a board on it, and a name plate behind.
  const xf = 30.75; D.box(xf - 0.02, Y + 0.68, 0, 0.09, 1.36, 5.36, WHITE); D.box(xf - 0.02, Y + 1.4, 0, 0.2, 0.07, 5.5, BLUE); B.block([[xf - 0.1, -2.72], [xf + 0.06, -2.72], [xf + 0.06, 2.72], [xf - 0.1, 2.72]], Y - 0.1, Y + 1.45);
  const F = new Face(D, xf + 0.03, 0, 0, 0, -1); F.bar(-2.45, Y + 0.32, 2.45, Y + 1.12, 0, 0.02, DEEP);
  const plate = art.paint(560, 86, (c, w, k) => { c.fillStyle = '#16365f'; c.fillRect(-4, -4, w + 8, k + 8); words(c, 'BRIDGE. PLEASE SOUND THE HORN.', w / 2, k / 2, w * 0.95, k * 0.6, '#f7f5ee', 700); }); art.on(F, plate, -2.35, Y + 0.36, 2.35, Y + 1.08, 0.03);
  // Compass, engine telegraph, horn cord.
  D.cyl(30.15, 0.95, Y1, Y1 + 0.95, 0.14, 0.12, 10, 0x9a6b3f); D.tube([[30.15, Y1 + 0.95, 0.95], [30.15, Y1 + 1.05, 0.95], [30.15, Y1 + 1.16, 0.95]], [0.2, 0.19, 0.08], 12, 0xd8b24a, M.GLOSS); B.post(30.15, 0.95, 0.18, Y1, Y1 + 1.15);
  D.cyl(30.15, -0.95, Y1, Y1 + 0.95, 0.09, 0.08, 10, 0xd8b24a, M.GLOSS); D.cylZ(30.15, Y1 + 1.1, -0.95, 0.2, 0.14, 16, 0xd8b24a, M.GLOSS); D.beam([30.15, Y1 + 1.1, -0.84], [30.04, Y1 + 1.42, -0.84], 0.035, RED); B.post(30.15, -0.95, 0.18, Y1, Y1 + 1.3);
  const dial = art.paint(120, 120, (c, w) => { c.fillStyle = '#f7f5ee'; c.fillRect(-4, -4, w + 8, w + 8); ['FULL', 'HALF', 'SLOW', 'STOP', 'LUNCH'].forEach((t, i) => { c.save(); c.translate(w / 2, w / 2); c.rotate(-1.75 + i * 0.875); c.fillStyle = i === 4 ? '#c02c22' : '#16365f'; c.font = '700 15px Impact, sans-serif'; c.textAlign = 'center'; c.fillText(t, 0, -w * 0.33); c.restore(); }); c.fillStyle = '#16365f'; c.beginPath(); c.arc(w / 2, w / 2, w * 0.07, 0, 7); c.fill(); });
  art.quad(dial, [30.035, Y1 + 0.98, -1.021], [30.265, Y1 + 0.98, -1.021], [30.265, Y1 + 1.22, -1.021], [30.035, Y1 + 1.22, -1.021]);
  rod(D, [[29.5, y(29.5) - 0.05, -1.6], [29.5, Y1 + 1.62, -1.6]], 0.01, 0xd9d2c0, 0, 5); D.tube([[29.5, Y1 + 1.64, -1.6], [29.5, Y1 + 1.5, -1.6]], [0.03, 0.04], 8, RED);
  // Bell under the edge of the tent, and lamps.
  const xb = x0 + 0.1, yb = y(xb) - 0.06; D.beam([xb, yb, 1.9], [xb, yb - 0.24, 1.9], 0.03, 0x4b5358); D.tube([[xb, yb - 0.22, 1.9], [xb, yb - 0.36, 1.9], [xb, yb - 0.5, 1.9]], [0.05, 0.1, 0.16], 12, 0xd8b24a, M.GLOSS);
  for (const z of [-4, -1.3, 1.3, 4]) D.ball(xm, ridge - 0.2, z, 0.07, 0.08, 0.07, 7, 0xffe6b0, M.LAMP);
}
