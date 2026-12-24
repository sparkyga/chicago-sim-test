import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { around, core, foot, pier, rect } from './churches';
import { clocks, dial } from './clock';
import type { Kit } from './kit';
import { arc, holed, lancet, lantern, pane, PANE, pave, run, saint, teeth, tier, TONES, tracery, urn } from './masonry';
import { bar, cross, roofed, stage } from './roofs';

/** St. Stanislaus Kostka, measured in a photograph of today and in two of 1913, their cameras fitted to the mapped outline. The
 *  ornament follows the old ones, the state follows today: a porch of stone in front, and only one of the two cupolas left. */
const B = M.BRICK, CUT = M.CONCRETE, G = M.GLOSS, Q = Math.PI / 2, TAU = Math.PI * 2;
const BRICK = 0xd3c3a8, LINE = 0xb7a485, STONE = 0xe9e3d4, SHADY = 0xd3cab6, BRONZE = 0x474039, COPPER = 0x69a18f, ROOF = 0x625f5a, FRAME = 0x5d463b, NIGHT = 0x1e1b19;
/** Origin (middle of the front), ground height and turn. +x points out of the front, which looks west, so +z is north. */
const AT: [number, number, number, number] = [-1038.1, 5.1, 1559.85, Math.PI + 0.0203];
/** Towers: middle and half width. Front wall between them, long walls, their end, eaves and ridge. */
const TX = -3.03, TZ = 9.78, HT = 2.78, WALL = -0.7, HALF = 12.6, BACK = -48.4, EAVE = 13.2, RIDGE = 27;
/** Porch: front, half width, floor. */
const PX = 3, PW = 6.7, F = 1.1;

/** Belfries and cupola from far away: only their outlines. */
export function kostkaFar(S: Shape) {
  const [X, Y, Z, A] = AT, t = Math.PI / 8; S.at(X, Y, Z, A);
  for (const e of [1, -1]) { const z = e * TZ, W = HT * 2; S.box(TX, 25.7, z, W, 6.5, W, BRICK, B, 'tb'); S.box(TX, 28.3, z, W + 0.4, 1.8, W + 0.4, STONE, CUT, 'b'); S.box(TX, 29.4, z, W + 0.9, 0.5, W + 0.9, STONE); for (let i = 0; i < 4; i++) { const c = Math.cos(i * Q), s = Math.sin(i * Q); S.box(TX + c * 3.1, 25.1, z + s * 3.1, c ? 0.1 : 2.4, 4.3, c ? 2.4 : 0.1, NIGHT); S.box(TX + c * HT, 28, z + s * HT, c ? 0.44 : 2.4, 1.3, c ? 2.4 : 0.44, BRICK, B); if (e > 0) S.box(TX + c * 3.1, 31.1, z + s * 3.1, c ? 0.1 : 2.3, 2.3, c ? 2.3 : 0.1, 0xe9e4d6); } }
  for (const [w, y0, y1] of [[7, 18, 19.2], [5.4, 19.2, 20.9], [3.7, 20.9, 22.7], [1.9, 22.7, 26.9]]) { S.box(-1.1, (y0 + y1) / 2, 0, 1, y1 - y0, w * 2, w < 2 ? STONE : BRICK, w < 2 ? CUT : B, 'b'); S.box(-1, y1, 0, 1.4, 0.4, w * 2 + 0.3, STONE); } S.box(-1, 28.2, 0, 0.35, 2.4, 0.35, COPPER); S.box(-1, 28.6, 0, 0.35, 0.35, 1.5, COPPER); for (const e of [1, -1]) S.box(-0.6, 21.5, e * 6.7, 0.9, 5, 0.9, STONE, CUT, 'b');
  const ring = (r0: number, r1: number, y0: number, y1: number, col = BRONZE) => stage(S, TX, TZ, y0, y1, r0, r1, 8, col, 0, { turn: t }); S.box(TX, 31, TZ, 5.5, 2.8, 5.5, BRONZE, 0, 'b'); ring(3.4, 2.4, 32.2, 34.2); ring(1.6, 1.6, 34.2, 38, NIGHT); for (let i = 0; i < 8; i++) { const a = t + (i / 8) * TAU; S.box(TX + Math.cos(a) * 2, 36, TZ + Math.sin(a) * 2, 0.5, 4, 0.5, BRONZE, 0, 'tb'); } ring(2.2, 2.3, 37.6, 40.3); ring(2.2, 2, 40.3, 41.7); ring(2, 0.8, 41.7, 43.2); ring(0.7, 0.7, 43.2, 45); ring(0.7, 0.1, 45, 45.7); S.box(TX, 46.2, TZ, 0.12, 1.1, 0.12, BRONZE); S.box(TX, 46.35, TZ, 0.12, 0.12, 0.6, BRONZE);
}
/** Belfries and cupola from near by. Lightning took the south one. */
export function kostkaTop(k: Kit) {
  const S = k.S, X = AT[0] - k.x, Y = AT[1] - k.y, Z = AT[2] - k.z, A = AT[3], c = Math.cos(A), s = Math.sin(A), home = () => S.at(X, Y, Z, A), turned = (x: number, z: number, a: number) => S.at(X + x * c + z * s, Y, Z - x * s + z * c, A + a);
  for (const t of [1, -1]) {
    const z = t * TZ;
    for (let i = 0; i < 4; i++) {
      const a = i * Q; turned(TX + Math.cos(a) * HT, z - Math.sin(a) * HT, a);
      holed(S, 0, -HT, HT, 22.5, 29.3, 0, 2.4, 22.95, 26, 0.4, BRICK, B, 0xae9c7e); S.box(-0.42, 25, 0, 0.04, 4.6, 2.5, NIGHT, 0, 'k'); S.box(-0.2, 23.35, 0, 0.1, 0.8, 2.36, 0x6d6660, 0, 'kb');
      for (let j = 0; j < 7; j++) S.quad([-0.02, 23.85 + j * 0.31, 1.18], [-0.02, 23.85 + j * 0.31, -1.18], [-0.3, 24.02 + j * 0.31, -1.18], [-0.3, 24.02 + j * 0.31, 1.18], 0x5c554f); S.box(-0.05, 24.5, 0, 0.14, 3.1, 0.14, FRAME, 0, 'b'); for (const e of [1, -1]) arc(S, -0.12, 25.85, e * 0.58, 0.44, 0.58, 0.14, FRAME, 0, 0, Math.PI, 6); arc(S, -0.12, 26.55, 0, 0.36, 0.5, 0.14, FRAME, 0, 0, TAU, 10); arc(S, -0.1, 26, 0, 1.1, 1.22, 0.16, FRAME, 0, 0, Math.PI, 10);
      arc(S, 0, 26, 0, 1.42, 1.62, 0.07, LINE, 0, 0, Math.PI, 12); S.box(0.1, 22.86, 0, 0.24, 0.2, 2.8, STONE, 0, 'k');
      // Under the cornice stone strips hang down, each with a bracket at its foot.
      run(S, 0, [[-HT - 0.45, 29.62], [HT + 0.45, 29.62]], 0.24, 0.5, STONE); run(S, 0, [[-HT - 0.28, 29.38], [HT + 0.28, 29.38]], 0.22, 0.28, STONE); teeth(S, 0, [[-HT, 29.1], [HT, 29.1]], 0, 0.34, 0.07, 0.12, 0.3, LINE);
      for (const [u, w, y] of [[-2.38, 0.72, 27], [2.38, 0.72, 27], [-1.5, 0.5, 27.8], [1.5, 0.5, 27.8]]) { S.box(0.1, (y + 29.2) / 2, u, 0.2, 29.2 - y, w, STONE, CUT, 'k'); S.box(0.3, 29.5, u, 0.72, 0.3, w + 0.3, STONE, 0, 'k'); S.box(0.24, y + 0.95, u, 0.48, 0.24, w + 0.34, STONE, 0, 'k'); S.box(0.16, y + 0.08, u, 0.32, 0.36, w * 0.62, STONE, 0, 'k'); S.box(0.1, y - 0.26, u, 0.2, 0.34, w * 0.36, STONE, 0, 'k'); }
      S.box(0.12, 28.55, 0, 0.24, 0.9, 0.42, STONE, 0, 'k');
      if (t > 0) { arc(S, 0, 31.1, 0, 1.36, 1.78, 0.42, BRONZE, 0, -0.35, Math.PI + 0.35, 12); arc(S, -0.6, 31.1, 0, 1.78, 1.8, 0.98, 0x5a5148, 0, 0.05, Math.PI - 0.05, 12); S.disc(0.03, 31.1, 0, 1.36, 18, 0xe9e4d6); for (const e of [1, -1]) S.box(0.1, 30.1, e * 2.05, 0.5, 0.95, 1.4, BRONZE, 0, 'k'); }
    }
    home(); S.box(TX, 29.5, z, HT * 2, 0.3, HT * 2, ROOF, 0, 'b');
  }
  // The cupola, all of dark sheet metal: drum with four clocks, open octagon, a steep cap, a lantern.
  const z = TZ, t = Math.PI / 8, ring = (r0: number, r1: number, y0: number, y1: number, col = BRONZE, code = 0) => tier(S, TX, z, y0, y1, r0, r1, 8, col, code, { turn: t, cap: true, foot: true });
  S.box(TX, 30.9, z, 5.4, 2.7, 5.4, BRONZE, 0, 'b'); for (const i of [1, -1]) for (const j of [1, -1]) { S.box(TX + i * 2.35, 30.5, z + j * 2.35, 1.05, 1.9, 1.05, BRONZE, 0, 'b'); S.box(TX + i * 2.35, 31.5, z + j * 2.35, 1.25, 0.18, 1.25, 0x5a5148); } ring(3.35, 2.35, 32.2, 34, 0x544b43); ring(2.5, 2.45, 33.9, 34.25, 0x5a5148);
  ring(1.35, 1.35, 34.2, 39, NIGHT); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, r = 2.12 * Math.cos(t); turned(TX + Math.cos(a) * r, z - Math.sin(a) * r, a); holed(S, 0, -0.81, 0.81, 34.2, 39.2, 0, 1.02, 34.5, 37.7, 0.3, BRONZE, 0, 0x37312c, 6); } home();
  ring(2.32, 2.36, 38.95, 39.2, 0x5a5148); ring(2.2, 2.2, 39.2, 40.1); ring(2.42, 2.46, 40.1, 40.3, 0x5a5148); ring(2.2, 2.02, 40.3, 41.7); ring(2.02, 1.4, 41.7, 42.8); ring(1.4, 0.8, 42.8, 43.2);
  for (let i = 0; i < 8; i++) { const a = t + (i / 8) * TAU, P = (r: number, y: number) => [TX + Math.cos(a) * r, y, z + Math.sin(a) * r]; bar(S, P(2.22, 40.3), P(2.04, 41.7), 0.1, 0x5f564c); bar(S, P(2.04, 41.7), P(1.42, 42.8), 0.1, 0x5f564c); bar(S, P(0.62, 43.1), P(0.62, 44.6), 0.14, BRONZE); }
  ring(0.86, 0.86, 43.15, 43.35, 0x5a5148); ring(0.3, 0.3, 43.3, 44.6, NIGHT); ring(0.82, 0.86, 44.5, 44.7, 0x5a5148); ring(0.74, 0.5, 44.7, 45.2); ring(0.5, 0.1, 45.2, 45.6); S.ball(TX, 45.7, z, 0.14, 0.14, 0.14, 6, BRONZE); cross(S, TX, z, 45.8, 1, BRONZE, 0, Q);
}

/** Round window with flower tracery: one ring in the middle and `n` round it. */
function flowers(D: Shape, x: number, y: number, z: number, r: number, trim: number, n: number, hub: number) {
  D.disc(x + 0.03, y, z, r, 20, PANE, M.WINDOW); arc(D, x, y, z, r - 0.07, r + 0.08, 0.16, trim, 0, 0, TAU, 20); arc(D, x, y, z, hub - 0.07, hub + 0.05, 0.12, trim, 0, 0, TAU, 14);
  const q = (r + hub) / 2, s = Math.min((r - hub) / 2, q * Math.sin(Math.PI / n)); for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * TAU, cy = y + Math.sin(a) * q, cz = z + Math.cos(a) * q; arc(D, x, cy, cz, s * 0.62, s, 0.11, trim, 0, 0, TAU, 8); D.disc(x + 0.045, cy, cz, s * 0.6, 8, TONES[i % 3], M.TAIL); }
}
/** Sloping white cap of a buttress `d` proud: from its foot at y0 back to the wall at y1. */
function weather(D: Shape, x: number, z: number, w: number, d: number, y0: number, y1: number) {
  const o = 0.1; for (let i = 0; i < 3; i++) { const a = i / 3, b = (i + 1) / 3, X = (f: number) => x + (d + o) * (1 - f), Y = (f: number) => y0 + (y1 - y0) * f; D.quad([X(a), Y(a), z + w / 2], [X(a), Y(a), z - w / 2], [X(b) + 0.05, Y(b) - 0.06, z - w / 2], [X(b) + 0.05, Y(b) - 0.06, z + w / 2], STONE, CUT); D.quad([X(b) + 0.05, Y(b) - 0.06, z + w / 2], [X(b) + 0.05, Y(b) - 0.06, z - w / 2], [X(b), Y(b), z - w / 2], [X(b), Y(b), z + w / 2], 0xb9ae98); }
  for (const e of [1, -1]) D.quad([x, y0, z + (e * w) / 2], [x + d + o, y0, z + (e * w) / 2], [x, y1, z + (e * w) / 2], [x, y1, z + (e * w) / 2], STONE); D.quad([x, y0, z + w / 2], [x, y0, z - w / 2], [x + d + o, y0, z - w / 2], [x + d + o, y0, z + w / 2], STONE);
}
/** Stone obelisk on a block with mouldings, as they stand all along the gable: foot at y, `h` high. */
function obelisk(D: Shape, x: number, z: number, y: number, h: number, w: number) {
  D.box(x, y + h * 0.16, z, w, h * 0.32, w, STONE, CUT, 'b'); D.box(x, y + h * 0.36, z, w * 1.7, h * 0.09, w * 1.7, STONE); D.box(x, y + h * 0.43, z, w * 1.3, h * 0.07, w * 1.3, STONE);
  stage(D, x, z, y + h * 0.46, y + h * 0.82, w * 0.72, w * 0.36, 4, STONE, 0, { turn: Math.PI / 4 }); D.box(x, y + h * 0.84, z, w * 0.78, h * 0.05, w * 0.78, STONE); stage(D, x, z, y + h * 0.86, y + h, w * 0.42, 0.02, 4, STONE, 0, { turn: Math.PI / 4 });
}
/** White scroll that fills the step between two ledges: from the wall at z0 down to z1. */
function volute(D: Shape, x: number, z0: number, z1: number, y0: number, y1: number, d: number) {
  const n = 7, P = (i: number, u: number) => { const a = (i / n) * Q; return [x + u, y0 + (y1 - y0) * (1 - Math.sin(a)) ** 0.9, z0 + (z1 - z0) * (1 - Math.cos(a)) ** 0.8]; }, up = z1 > z0;
  for (let i = 0; i < n; i++) { const [j, l] = up ? [i + 1, i] : [i, i + 1], a = P(j, 0), b = P(l, 0); D.quad([x, y0, a[2]], [x, y0, b[2]], b, a, STONE); D.quad([x - d, y0, b[2]], [x - d, y0, a[2]], P(j, -d), P(l, -d), STONE); D.quad(P(j, -d), a, b, P(l, -d), STONE); }
  arc(D, x - d - 0.04, y0 + 0.3, z1 - Math.sign(z1 - z0) * 0.22, 0.08, 0.24, d + 0.12, STONE, 0, 0, TAU, 8);
}

export function kostka(k: Kit) {
  const [X, Y, Z, A] = AT, p = k.at(X, Z, A, Y), D = p.draw;
  // ---------------------------------------------------- the long body ----
  // The street in front lies higher than the yard behind, so the foot goes down deeper there.
  const L = -5.7 - BACK;
  p.box((BACK + WALL) / 2, 6.1, 0, WALL - BACK, 14.6, HALF * 2, BRICK, B, 'tb'); D.box((BACK + WALL) / 2, -0.6, 0, WALL - BACK - 0.2, 1.8, HALF * 2 + 0.24, 0xb9aa8e, B, 'tb'); core(D, BACK + 0.6, WALL - 0.6, HALF - 0.6, 13);
  roofed(p, [-3.2, 0], [BACK + 1.5, 0], HALF + 0.35, EAVE, RIDGE, ROOF, M.SHINGLE, { wall: BRICK, wallCode: B, hipB: 10 }); cross(D, BACK + 11.5, 0, RIDGE - 0.1, 1.6, BRONZE, 0, 0);
  for (const s of [1, -1]) {
    p.frame(0, 0, s * HALF, -s * Q); const at = (x: number) => -s * x, a = Math.min(at(-5.7), at(BACK)), b = Math.max(at(-5.7), at(BACK));
    run(D, 0, [[a, EAVE + 0.16], [b, EAVE + 0.16]], 0.26, 0.42, STONE); run(D, 0, [[a, 12.75], [b, 12.75]], 0.12, 0.1, LINE); run(D, 0, [[a, 11.75], [b, 11.75]], 0.12, 0.1, LINE); teeth(D, 0, [[a, 12.55], [b, 12.55]], 0, 0.55, 0.07, 0.3, 0.75, LINE); run(D, 0, [[a, 2.45], [b, 2.45]], 0.3, 0.16, STONE);
    for (let i = 0; i < 8; i++) {
      const u = at(-5.7 - (L * (i + 0.5)) / 8); tracery(D, 0, 3.95, u, 2.2, 6.7, 0xd9cfbb, { bars: 5 }); arc(D, 0, 9.55, u, 1.28, 1.52, 0.1, LINE, 0, 0, Math.PI, 10); D.box(0.14, 3.8, u, 0.3, 0.2, 2.8, STONE, 0, 'k'); pane(D, 0.13, 0.75, u, 1.2, 1.05, 0x2b3236, M.GLASS, 6); arc(D, 0, 1.2, u, 0.62, 0.84, 0.18, LINE, 0, 0, Math.PI, 6);
      if (i) pier(p, 0, at(-5.7 - (L * i) / 8), 0.95, 0.95, 10.6, BRICK, B, STONE);
    }
    pier(p, 0, at(BACK + 0.5), 0.95, 0.95, 10.6, BRICK, B, STONE); p.frame();
  }
  // The rounded choir and the low rooms round it.
  { const N = 12, r = 8.6, x = BACK - 0.6; stage(D, x, 0, -0.6, 15.4, r, r, N, BRICK, B, { turn: Math.PI / N }); stage(D, x, 0, 15.1, 15.5, r + 0.35, r + 0.4, N, STONE, 0, { turn: Math.PI / N, cap: true }); stage(D, x, 0, 15.4, 24.6, r + 0.4, 0.1, N, ROOF, M.SHINGLE, { turn: Math.PI / N });
    p.block(Array.from({ length: N }, (_, i): [number, number] => [x + Math.cos((i / N) * TAU) * r, Math.sin((i / N) * TAU) * r]), 0, 17); p.block(rect(x - 5, x + 5, -5, 5), 15, 21);
    for (let e = -2; e <= 2; e++) { const a = Math.PI + (e * TAU) / N, q = r * Math.cos(Math.PI / N); p.frame(x + Math.cos(a) * q, 0, -Math.sin(a) * q, a); lancet(D, 0, 10.4, 0, 1.5, 4, { trim: 0xd9cfbb, sill: STONE }); } p.frame();
    p.box(-54.3, 4.4, -0.4, 10.8, 10.8, 23.6, BRICK, B, 'b'); D.box(-54.3, 9.75, -0.4, 11.3, 0.34, 24.1, STONE, CUT, 'b'); p.frame(-59.7, 0, -0.4, Math.PI); for (const u of [-9.5, -5.7, -1.9, 1.9, 5.7, 9.5]) lancet(D, 0, 2.8, u, 1.3, 4.2, { trim: LINE, ring: 0.2, d: 0.08, sill: STONE }); run(D, 0, [[-11.8, 1.6], [11.8, 1.6]], 0.3, 0.14, STONE); p.frame();
    for (const s of [1, -1]) { p.frame(-54.3, 0, -0.4 + s * 11.8, -s * Q); for (const u of [-2.6, 2.6]) lancet(D, 0, 2.8, u, 1.3, 4.2, { trim: LINE, ring: 0.2, d: 0.08, sill: STONE }); p.frame(); } }
  foot(p, BACK, -5.8, -HALF, HALF, 0.15);

  // ------------------------------------------------------- the towers ----
  for (const s of [1, -1]) {
    const z = s * TZ, side = s > 0 ? 3 : 1, out = z + s * HT, f = TX + HT;
    p.box(TX, 10.95, z, HT * 2, 23.2, HT * 2, BRICK, B, 'tb'); p.block(rect(TX - HT, f, z - HT, z + HT), 10, 29.7);
    // A buttress clasps the outer corner, a flat one stands at the seam with the middle.
    { const w = 1.85, d = 0.3; p.box(f + d - w / 2, 7.4, out + s * (d - w / 2), w, 16.4, w, BRICK, B, 'tb'); p.frame(f, 0, 0); weather(D, 0, out + s * (d - w / 2), w, d, 15.6, 17.1); p.frame(TX, 0, out, -s * Q); weather(D, 0, -s * (HT + d - w / 2), w, d, 15.6, 17.1); D.box(d / 2, 7.4, s * (HT - 0.7), d, 16.4, 1.4, BRICK, B, 'ktb'); weather(D, 0, s * (HT - 0.7), 1.4, d, 15.6, 17.1); p.frame(); const iz = z - s * (HT - 0.5); D.box(f + d / 2, 7.4, iz, d, 16.4, 1, BRICK, B, 'ktb'); p.frame(f, 0, 0); weather(D, 0, iz, 1, d, 15.6, 16.7); p.frame(); }
    around(p, TX, z, HT, (E, i) => {
      if (i !== 0 && i !== side) { if (i === 2 || i === (s > 0 ? 1 : 3)) { flowers(E, 0, 20, 0, 1.2, STONE, 6, 0.36); arc(E, 0, 20, 0, 1.62, 1.8, 0.06, LINE, 0, 0, TAU, 16); } run(E, 0, [[-HT, 22.56], [HT, 22.56]], 0.12, 0.08, LINE); return; }
      for (const y of [22.56, 17.3]) run(E, 0, [[-HT - 0.08, y], [HT + 0.08, y]], 0.12, 0.08, LINE); teeth(E, 0, [[-1.6, 11.5], [1.6, 11.5]], 0, 0.14, 0.08, 0.1, 0.24, LINE); run(E, 0, [[-1.6, 11.62], [1.6, 11.62]], 0.12, 0.08, LINE);
      flowers(E, 0, 20, 0, 1.2, STONE, 6, 0.36); arc(E, 0, 20, 0, 1.24, 1.4, 0.1, STONE, 0, 0, TAU, 18); arc(E, 0, 20, 0, 1.75, 1.9, 0.06, LINE, 0, 0, TAU, 18);
      lancet(E, 0, 11.75, 0, 0.98, 4.1, { trim: STONE, ring: 0.1, sill: STONE, n: 8 }); arc(E, 0.02, 15.15, 0, 0.2, 0.28, 0.08, STONE, 0, 0, TAU, 8); for (const e of [1, -1]) arc(E, 0.02, 14.7, e * 0.24, 0.14, 0.21, 0.08, STONE, 0, 0, TAU, 7); arc(E, 0, 15.35, 0, 0.95, 1.08, 0.06, LINE, 0, 0, Math.PI, 10); for (const e of [1, -1]) E.box(0.03, 13.9, e * 1.015, 0.06, 2.9, 0.13, LINE, 0, 'k');
      for (const u of [-0.75, 0.75]) { arc(E, 0, 10, u, 0.42, 0.56, 0.06, LINE, 0, 0, Math.PI, 8); for (const e of [1, -1]) E.box(0.03, 9.4, u + e * 0.49, 0.06, 1.2, 0.14, LINE, 0, 'k'); }
      tracery(E, 0, 3.55, 0, 1.75, 2.95, FRAME, { bars: 2, n: 8 }); arc(E, 0, 5.62, 0, 1.02, 1.36, 0.08, LINE, 0, 0, Math.PI, 10); E.box(0.12, 3.42, 0, 0.28, 0.2, 2.2, STONE, 0, 'k'); teeth(E, 0, [[-1.3, 3.1], [1.3, 3.1]], 0, 0.3, 0.06, 0.2, 0.44, LINE);
      E.box(0.21, 2.32, 0, 0.44, 0.36, HT * 2 + 0.86, STONE, CUT, 'k'); E.box(0.18, 0, 0, 0.38, 0.9, HT * 2 + 0.8, 0xb9ae98, CUT, 'kb');
    });
    p.block(rect(TX - HT, f + 0.35, s > 0 ? z - HT : out - 0.35, s > 0 ? out + 0.35 : z + HT), -0.4, 2.5);
  }
  // The faces of the clocks show the time.
  const at: Parameters<typeof clocks>[1] = []; for (let i = 0; i < 4; i++) { const a = i * Q, x = TX + Math.cos(a) * (HT + 0.06), z = TZ - Math.sin(a) * (HT + 0.06); p.board(2.6, 2.6, dial(), x, 31.1, z, { a, key: 'dialk', px: 90, cut: false }); const [wx, wy, wz] = p.world(x, 31.1, z); at.push({ x: wx, y: wy, z: wz, a: p.a + a, r: 1.25 }); } clocks(k, at); p.block(rect(TX - 2.7, TX + 2.7, TZ - 2.7, TZ + 2.7), 29, 33); p.block(rect(TX - 2, TX + 2, TZ - 2, TZ + 2), 33, 42); p.post(TX, TZ, 0.9, 42, 46);

}

/** The gable between the towers and the porch in front of it, a site of its own. */
export function kostkaFront(k: Kit) {
  const [X, Y, Z, A] = AT, p = k.at(X, Z, A, Y), D = p.draw;
  p.frame(WALL, 0, 0); const d = 0.9;
  for (const [w, y] of [[7, 19], [5.4, 20.7], [3.7, 22.4]] as const) { D.box(-d / 2, (13 + y) / 2, 0, d, y - 13, w * 2, BRICK, B, 'b'); p.block([[WALL - d, -w], [WALL, -w], [WALL, w], [WALL - d, w]], 13, y); }
  D.box(0.02, 10.4, 0, 0.04, 7.4, 14, BRICK, B, 'ktb');
  flowers(D, 0, 15, 0, 2.3, STONE, 12, 1.3); D.disc(0.06, 15, 0, 1.22, 20, 0x4a5a66, M.WINDOW); for (const u of [-0.78, -0.26, 0.26, 0.78]) { const l = 2 * Math.sqrt(1.22 ** 2 - u * u); D.box(0.08, 15 + u, 0, 0.03, 0.05, l, 0x6a6f70, 0, 'k'); D.box(0.08, 15, u, 0.03, l, 0.05, 0x6a6f70, 0, 'k'); } arc(D, 0, 15, 0, 2.38, 2.6, 0.24, STONE, 0, 0, TAU, 28); arc(D, 0, 15, 0, 2.85, 3, 0.08, LINE, 0, 0, TAU, 28);
  arc(D, 0, 12.45, 0, 6.05, 6.35, 0.14, LINE, 0, 0, Math.PI, 30); arc(D, 0, 12.45, 0, 5.2, 5.32, 0.08, LINE, 0, 0.1, Math.PI - 0.1, 28); for (const e of [1, -1]) { for (const [y, w, u] of [[15.6, 1.3, 3.75], [14.7, 1.5, 4], [13.8, 1.5, 4.2]]) teeth(D, 0, [[e * u - w / 2, y], [e * u + w / 2, y]], 0, 0.16, 0.08, 0.1, 0.22, LINE); D.box(0.1, 12.35, e * 6.35, 0.2, 0.3, 1.1, LINE, 0, 'k'); }
  arc(D, 0, 20.6, 0, 0.5, 0.72, 0.16, STONE, 0, 0, TAU, 14); D.disc(0.03, 20.6, 0, 0.5, 12, PANE, M.WINDOW); arc(D, 0, 20.6, 0, 0.82, 0.98, 0.07, LINE, 0, 0, TAU, 14); for (const e of [1, -1]) teeth(D, 0, [[e > 0 ? 1.2 : -3.4, 21.6], [e > 0 ? 3.4 : -1.2, 21.6]], 0, 0.34, 0.08, 0.12, 0.34, LINE);
  // The gable climbs in steps: ledges on brackets, a scroll in each step, obelisks along the edge.
  const ledge = (z0: number, z1: number, y: number) => { const m = (z0 + z1) / 2, w = Math.abs(z1 - z0); D.box(-0.3, y - 0.12, m, 1.7, 0.24, w + 0.3, STONE, CUT); D.box(-0.3, y - 0.34, m, 1.35, 0.22, w + 0.1, STONE); }, hook = (z: number, y: number) => { D.box(0.12, y - 0.8, z, 0.34, 0.75, 0.5, STONE, 0, 'k'); D.box(0.1, y - 1.3, z, 0.28, 0.35, 0.36, STONE, 0, 'k'); D.box(0.06, y - 1.55, z, 0.18, 0.2, 0.2, STONE, 0, 'k'); };
  for (const e of [1, -1]) {
    ledge(e * 6.9, e * 4.5, 19.05); ledge(e * 5.45, e * 2.9, 20.75); hook(e * 4.7, 19.05); hook(e * 3.1, 20.75); hook(e * 1.55, 22.45);
    volute(D, 0.12, e * 5.35, e * 6.35, 19.05, 20.5, 0.6); volute(D, 0.12, e * 3.65, e * 4.7, 20.75, 22.2, 0.6); volute(D, 0.12, e * 1.95, e * 2.95, 22.45, 24, 0.6);
    obelisk(D, -0.1, e * 4.98, 20.75, 2.15, 0.46); obelisk(D, -0.1, e * 3.24, 22.45, 2.2, 0.46);
    // The largest stands on a long stone post in the corner beside the tower.
    D.box(0.2, 18.8, e * 6.7, 0.95, 3.4, 0.9, STONE, CUT, 'k'); D.box(0.26, 17, e * 6.7, 0.7, 0.8, 0.72, SHADY, 0, 'k'); D.box(0.2, 16.45, e * 6.7, 0.45, 0.4, 0.5, STONE, 0, 'k'); D.box(0.2, 17.6, e * 6.7, 1.15, 0.24, 1.1, STONE); D.box(0.2, 19.1, e * 6.7, 1.5, 0.3, 1.45, STONE); obelisk(D, 0.2, e * 6.7, 20.2, 3.7, 0.78);
  }
  ledge(-3.75, 3.75, 22.45); D.box(-0.1, 22.75, 0, 1.5, 0.5, 2.1, STONE, CUT, 'b'); D.box(0.1, 21.85, 0, 0.5, 0.5, 0.6, STONE, 0, 'k');
  // The saint in his niche under a shell, and over him a cross of green copper.
  for (const e of [1, -1]) { D.box(-0.25, 24.1, e * 1.5, 1, 3.4, 0.7, STONE, CUT, 'b'); for (const y of [23.95, 25.1]) D.box(-0.2, y, e * 1.5, 1.35, 0.26, 1.05, STONE); D.box(-0.3, 25.5, e * 1.55, 0.7, 0.9, 0.5, STONE, CUT, 'b'); obelisk(D, -0.25, e * 1.6, 25.8, 2.35, 0.42); }
  D.box(-0.75, 24.1, 0, 0.2, 3.4, 2.4, SHADY, CUT, 'b'); arc(D, -0.75, 25.25, 0, 0.92, 1.32, 1.1, STONE, CUT, 0, Math.PI, 12); arc(D, -0.75, 25.25, 0, 0, 0.95, 0.14, SHADY, 0, 0, Math.PI, 10); for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI; D.beam([-0.45, 25.25, 0], [-0.45, 25.25 + Math.sin(a) * 0.86, Math.cos(a) * 0.86], 0.07, STONE); } D.box(-0.3, 26.72, 0, 0.9, 0.5, 1.5, STONE, CUT, 'b'); D.box(-0.3, 27.05, 0, 0.6, 0.36, 0.8, STONE, 0, 'b'); for (const e of [1, -1]) arc(D, -0.7, 26.75, e * 0.95, 0.1, 0.28, 0.8, STONE, 0, 0, TAU, 8);
  bar(D, [-0.3, 27.1, 0], [-0.3, 29.5, 0], 0.34, COPPER); bar(D, [-0.3, 28.6, -0.75], [-0.3, 28.6, 0.75], 0.34, COPPER); D.box(-0.3, 27.25, 0, 0.7, 0.2, 0.7, COPPER);
  D.box(-0.05, 23.1, 0, 0.9, 0.2, 1, COPPER, 0, 'b'); saint(D, -0.05, 23.2, 0, 2.55, COPPER, false); p.frame(); p.block(rect(WALL - 0.9, WALL + 0.3, -1.95, 1.95), 22, 26.9);

  // -------------------------------------------------------- the porch ----
  // Three old portals in the brick, seen through the arches in front.
  p.frame(WALL + 0.04, 0, 0); for (const u of [-4.3, 0, 4.3]) { arc(D, 0, 5.35, u, 1.32, 1.62, 0.12, STONE, CUT, 0, Math.PI, 12); arc(D, 0, 5.35, u, 1.62, 1.95, 0.2, LINE, B, 0, Math.PI, 12); for (const e of [1, -1]) D.box(0.1, (F + 5.35) / 2, u + e * 1.62, 0.2, 5.35 - F, 0.6, STONE, CUT, 'kb'); D.box(0.04, 3.1, u, 0.08, 4.3, 2.7, 0x4b352b, 0, 'k'); for (const e of [1, -1]) { D.box(0.1, F + 1.35, u + e * 0.64, 0.08, 2.7, 1.2, 0x5f4537, M.BOARDS, 'kb'); D.box(0.15, F + 1.15, u + e * 0.12, 0.05, 0.4, 0.06, 0xb08a4a, G); } D.box(0.1, F + 3.3, u, 0.05, 0.95, 2.3, 0x4a5a66, M.WINDOW, 'k'); arc(D, 0.02, 5.35, u, 0, 1.32, 0.05, 0x4a5a66, M.WINDOW, 0, Math.PI, 10); for (const e of [1, -1]) arc(D, 0.02, 5.42, u + e * 0.6, 0.38, 0.5, 0.1, STONE, 0, 0, Math.PI, 8); arc(D, 0.02, 6.08, u, 0.28, 0.4, 0.1, STONE, 0, 0, TAU, 10); D.box(0.1, 5.3, u, 0.16, 0.16, 2.7, STONE, 0, 'k'); } p.frame();
  const bays = [-4.3, 0, 4.3], posts = [-6.35, -2.15, 2.15, 6.35];
  p.block(rect(WALL, WALL + 0.2, -PW, PW), F, 7.4);
  p.floors.quad(p.world(WALL, F, -PW), p.world(PX + 0.35, F, -PW), p.world(PX + 0.35, F, PW), p.world(WALL, F, PW), 0.7); D.box((WALL + PX + 0.35) / 2, 0.4, 0, PX + 0.35 - WALL, 1.3, PW * 2, 0xc6bdab, CUT, 'b');
  for (const u of bays) { holed(D, PX, u - 2.15, u + 2.15, F, 7.6, u, 2.8, F, 4.9, 0.8, STONE, CUT, STONE, 12); holed(D, PX - 0.8, u - 2.15, u + 2.15, F, 7.6, u, 2.8, F, 4.9, 0, STONE, CUT, STONE, 12);
    // Wedges fan out round each arch, a keystone in the middle, a flower beside the piers.
    for (let i = 0; i < 9; i++) { const a = 0.34 + (i / 8) * (Math.PI - 0.68), r = Math.min(2.3, 2.45 / Math.max(0.2, Math.sin(a))), q = Math.min(r, 1.95 / Math.max(0.12, Math.abs(Math.cos(a)))); D.beam([PX + 0.01, 4.9 + Math.sin(a) * 1.5, u + Math.cos(a) * 1.5], [PX + 0.01, 4.9 + Math.sin(a) * q, u + Math.cos(a) * q], 0.05, 0xa99e88); } arc(D, PX, 4.9, u, 1.4, 1.52, 0.1, STONE, 0, 0, Math.PI, 12); D.box(PX + 0.12, 6.6, u, 0.3, 0.75, 0.42, STONE, 0, 'k');
    D.box(PX + 0.03, 8.32, u, 0.08, 0.72, 3, SHADY, 0, 'k'); for (let i = 0; i < 5; i++) arc(D, PX + 0.06, 8.32, u - 1.2 + i * 0.6, 0.1, 0.24, 0.06, STONE, 0, 0, TAU, 8); }
  for (const s of [1, -1]) { for (const z of [s * PW, s * (PW - 0.7)]) { p.frame((PX - 0.25) / 2, 0, z, -s * Q); holed(D, 0, -1.63, 1.63, F, 7.6, 0, 1.7, F, 4.6, z === s * PW ? 0.7 : 0, STONE, CUT, STONE, 10); p.frame(); } p.frame((PX - 0.25) / 2, 0, s * PW, -s * Q); for (const y of [7.72, 8.9, 9.25]) run(D, 0, [[-1.63, y + 0.12], [1.63 + 0.5, y + 0.12]].map(([a, b]) => [a * -s, b] as [number, number]), 0.24, y > 9 ? 0.5 : 0.24, STONE); D.box(0, 8.6, 0, 0.1, 2, 3.26, STONE, CUT, 'k'); D.box(-0.15, 10.4, 0, 0.3, 1.9, 3.26, STONE, CUT, 'b'); for (const u of [-0.9, -0.3, 0.3, 0.9]) pane(D, 0.02, 9.85, u, 0.36, 1.05, 0x9f9480, 0, 5); p.frame(); }
  for (const z of posts) {
    const w = 0.95; D.box(PX + 0.12, 4.85, z, 0.24, 7.6, w, STONE, CUT, 'kb'); D.box(PX + 0.2, 1.5, z, 0.42, 0.95, w + 0.3, STONE, CUT, 'kb'); D.box(PX + 0.18, 2.04, z, 0.38, 0.14, w + 0.22, STONE, 0, 'k'); D.box(PX + 0.2, 6.9, z, 0.34, 0.24, w + 0.16, STONE, 0, 'k'); D.box(PX + 0.27, 5.6, z, 0.1, 1.3, 0.3, SHADY, 0, 'k');
    D.box(PX - 0.12, 10.5, z, 0.66, 2.1, w + 0.12, STONE, CUT, 'b'); D.box(PX + 0.24, 10.4, z, 0.06, 1.3, 0.6, SHADY, 0, 'k'); D.box(PX - 0.12, 11.62, z, 0.86, 0.2, w + 0.36, STONE); urn(D, PX - 0.12, z, 11.7, 0.72, STONE); p.block(rect(PX - 0.82, PX + 0.4, z - 0.76, z + 0.76), 0.9, 7.6);
  }
  for (const s of [1, -1]) { p.block(rect(-0.3, 0.5, s > 0 ? PW - 0.7 : -PW, s > 0 ? PW : 0.7 - PW), 0.9, 7.6); p.block(rect(2.2, PX, s > 0 ? PW - 0.7 : -PW, s > 0 ? PW : 0.7 - PW), 0.9, 7.6); } p.block(rect(WALL, PX, -PW, PW), 7.4, 9.6); p.block(rect(PX - 0.4, PX + 0.2, -PW, PW), 9.4, 11.5);
  D.box((WALL + PX) / 2, 7.55, 0, PX - WALL, 0.1, PW * 2 - 0.1, SHADY, CUT); D.box((WALL + PX) / 2, 9.35, 0, PX - WALL, 0.16, PW * 2, 0xb3aa98, CUT); D.box(PX - 0.05, 8.5, 0, 0.1, 1.9, PW * 2, STONE, CUT, 'k'); for (const [y, h, q] of [[7.72, 0.24, 0.24], [8.88, 0.24, 0.24], [9.24, 0.4, 0.5]]) D.box(PX + q / 2 - 0.1, y, 0, q + 0.2, h, PW * 2 + q * 2, STONE, y > 9 ? CUT : 0, 'k');
  for (const u of bays) { D.box(PX - 0.15, 9.66, u, 0.3, 0.42, 3.2, STONE, CUT, 'b'); D.box(PX - 0.15, 11.3, u, 0.4, 0.3, 3.2, STONE, CUT); D.box(PX - 0.2, 10.5, u, 0.16, 1.4, 3.2, STONE, 0, 'tb'); if (u) for (let i = 0; i < 6; i++) pane(D, PX - 0.11, 9.95, u - 1.3 + i * 0.52, 0.3, 1.05, 0x9f9480, 0, 5); }
  // Over the middle arch the balustrade rises to a little gable with a cross.
  D.box(PX - 0.15, 10.9, 0, 0.42, 2.1, 1.5, STONE, CUT, 'b'); D.box(PX - 0.15, 12, 0, 0.6, 0.18, 1.7, STONE); D.box(PX - 0.15, 12.3, 0, 0.36, 0.5, 0.9, STONE, CUT, 'b'); D.box(PX - 0.15, 12.6, 0, 0.6, 0.16, 0.74, STONE); pane(D, PX + 0.08, 10, 0, 0.8, 1.6, SHADY, 0, 7); for (const e of [1, -1]) { arc(D, PX - 0.3, 12.05, e * 0.95, 0.12, 0.34, 0.4, STONE, 0, 0, TAU, 10); arc(D, PX - 0.3, 11.6, e * 1.15, 0.08, 0.22, 0.4, STONE, 0, 0, TAU, 8); obelisk(D, PX - 0.15, e * 0.6, 12.1, 1, 0.2); }
  bar(D, [PX - 0.15, 12.6, 0], [PX - 0.15, 14.9, 0], 0.26, STONE, CUT); bar(D, [PX - 0.15, 14.05, -0.62], [PX - 0.15, 14.05, 0.62], 0.26, STONE, CUT); for (const [y, z] of [[14.95, 0], [14.05, 0.68], [14.05, -0.68]]) D.box(PX - 0.15, y, z, 0.32, 0.32, 0.32, STONE);
  for (const z of [-2.15, 2.15]) lantern(p, WALL + 0.45, z, 4.3);
  // Steps all round it, down to the pavement, which goes right up to the towers.
  { const n = 5, x0 = PX + 0.35, y1 = 0.27, t = 0.52, h = (F - y1) / (n + 1); for (let i = 0; i < n; i++) { const o = t * (i + 1), y = F - h * (i + 1); D.box((WALL + x0 + o) / 2, (y - 0.5) / 2, 0, x0 + o - WALL, y + 0.5, (PW + o) * 2, 0xcac2b2, CUT, 'kb'); }
    const o = t * n, a = p.world(x0, F, -PW), b = p.world(x0, F, PW), c = p.world(x0 + o, y1, PW + o), e = p.world(x0 + o, y1, -PW - o); p.floors.quad(a, e, c, b, 0.5); { const u = p.world(x0 + o, y1, 0), v = p.world(x0 - t, F, 0), l = o + t; p.floors.flights.push({ x: u[0], z: u[2], ux: (v[0] - u[0]) / l, uz: (v[2] - u[2]) / l, run: l, half: PW, n: n + 1, y: u[1] + h, rise: h }); } for (const s of [1, -1]) p.floors.quad(p.world(WALL + 0.5, F, s * PW), p.world(x0, F, s * PW), p.world(x0 + o, y1, s * (PW + o)), p.world(WALL + 0.5, y1, s * (PW + o)), 0.5);
    for (const z of [-6.1, -2.15, 2.15, 6.1]) { const P = (x: number, u: number) => [x, F + ((y1 - F) * Math.max(0, x - x0)) / o + u, z]; for (const x of [x0 + 0.05, x0 + o - 0.1]) D.beam(P(x, -0.1), P(x, 0.92), 0.06, 0x24201f, G); D.beam(P(x0 - 0.3, 0.92), P(x0 + 0.05, 0.92), 0.05, 0x24201f, G); for (const u of [0.5, 0.92]) D.beam(P(x0 + 0.05, u), P(x0 + o - 0.1, u), 0.05, 0x24201f, G); p.fence(x0, z, x0 + o - 0.1, z, 0, F + 0.9); }
    pave(p, -0.3, 6.05, -HALF - 0.6, HALF + 0.6, 0xc3bcae, CUT, 0.8, 0.06); }
}
