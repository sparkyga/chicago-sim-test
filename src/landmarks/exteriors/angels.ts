import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { around, core, foot, rect } from './churches';
import { box, railing, SERIF, write, type Kit } from './kit';
import { angel, arc, balusters, bell, corinthian, crest, cupola, holed, knob, lancet, lantern, oculus, panelled, pane, run, steps, strip, teeth, tier, tracery, twin, vault, waves, wheelwork } from './masonry';
import { bar, cross, roofed, stage } from './roofs';

/** St. Mary of the Angels, measured in four photographs: their cameras were fitted to the mapped outline, and the heights read off
 *  the walls. Heights count from the street in front. The north side, the back and the roofs are not in any of them and follow the south side. */
const B = M.BRICK, CUT = M.CONCRETE, ST = M.STONE, G = M.GLOSS, Q = Math.PI / 2;
const BRICK = 0x967667, DARK = 0x7a6054, WHITE = 0xeee7d8, BASE = 0xd6cdbd, TILE = 0xe6e0d2, ROOF = 0x77746c, GILT = 0x9a8350, SHADE = 0x1b1b1e;
/** Origin (middle of the porch front), ground height and turn. +x points out of the front, which looks east. */
const AT: [number, number, number, number] = [-1798, 5.75, 472.3, 0.027];
/** Towers: middle, and half their width below and above the cornice. */
const TX = -5.85, TZ = 13.05, LOW = 4.24, UP = 4;
/** Wall with the doors and the rose, half width of the nave, transept (middle and half width), dome. */
const FRONT = -6, NAVE = 8.2, TR = -47.7, HALF = 7.48, DOME = -47.7;
/** Outer wall of the low aisle, wall with the round windows, face of the chapels, end of the transept: south, then north. */
const SIDE = [{ s: 1, low: 17, up: 15.3, face: 17.35, end: 20.1 }, { s: -1, low: 15.2, up: 13.8, face: 15.7, end: 19.5 }] as const;
const BAYS = [-13.3, -20.9, -28.45, -36], PIERS = [-17.1, -24.65, -32.25], CHAPELS = [-18.6, -29.95];

/** Belfries and dome from far away: only their outlines. */
export function angelsFar(S: Shape) {
  const [X, Y, Z, A] = AT, N = 12, t = Math.PI / N, rim = (r0: number, r1: number, y0: number, y1: number, col: number, code = 0) => stage(S, DOME, 0, y0, y1, r0, r1, N, col, code, { turn: t }); S.at(X, Y, Z, A);
  for (const e of [1, -1]) {
    const z = e * TZ; S.box(TX, 24, z, 8.4, 0.7, 8.4, WHITE, 0, 'b'); S.box(TX, 28.8, z, 8, 9, 8, BRICK, B, 'tb'); S.box(TX, 33.1, z, 8.6, 0.6, 8.6, WHITE); S.box(TX, 33.9, z, 8, 1, 8, BRICK, B, 'b');
    for (let i = 0; i < 4; i++) { const c = Math.cos(i * Q), s = Math.sin(i * Q), f = (q: number, h: number, w: number, y: number, col: number) => S.box(TX + c * q, y, z + s * q, c ? 0.1 : w, h, c ? w : 0.1, col); f(4.2, 5.6, 4, 29.2, WHITE); f(4.5, 5, 2.8, 28.9, SHADE); f(4.1, 1.3, 2.7, 34.2, WHITE); }
  }
  rim(7.9, 7.9, 23, 31.4, BRICK, B); rim(8.6, 8.7, 31.3, 32, WHITE); rim(8.1, 8.1, 32, 33, BRICK, B); for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, P = (r: number, y: number, u: number) => [DOME + Math.cos(a) * r - Math.sin(a) * u, y, Math.sin(a) * r + Math.cos(a) * u]; S.quad(P(8, 27, 0.75), P(8, 27, -0.75), P(8, 29.8, -0.75), P(8, 29.8, 0.75), 0x39434a); }
  panelled(S, DOME, 0, N, 8.1, 1.9, 33, 42.6, TILE, WHITE, { turn: t, rows: 5, w: 0 }); S.cyl(DOME, 0, 42.5, 45.6, 1.5, 1.4, 8, 0x8f8c84); S.ball(DOME, 45.6, 0, 1.6, 2.4, 1.6, 8, GILT, 0, 0, 1); S.box(DOME, 49.6, 0, 0.2, 2.6, 0.2, 0x3a332c); S.box(DOME, 50.1, 0, 0.2, 0.2, 1.5, 0x3a332c);
}
/** Belfries and dome from near by. */
export function angelsTop(k: Kit) {
  const S = k.S, X = AT[0] - k.x, Y = AT[1] - k.y, Z = AT[2] - k.z, A = AT[3], c = Math.cos(A), s = Math.sin(A), home = () => S.at(X, Y, Z, A), turned = (x: number, z: number, a: number) => S.at(X + x * c + z * s, Y, Z - x * s + z * c, A + a);
  home();
  for (const t of [1, -1]) {
    const z = t * TZ;
    S.box(TX, 24.05, z, 8.5, 0.55, 8.5, WHITE, CUT); S.box(TX, 23.65, z, 8.24, 0.3, 8.24, WHITE); S.box(TX, 26.18, z, 8.36, 0.34, 8.36, WHITE); S.box(TX, 25.2, z, 7.98, 1.7, 7.98, BRICK, B, 'tb');
    S.box(TX, 29.4, z, 6.2, 6.2, 6.2, SHADE, 0, 'b'); bell(S, TX + 3.35, 29.2, z, 0.62);
    for (let i = 0; i < 4; i++) {
      const a = i * Q; turned(TX + Math.cos(a) * UP, z - Math.sin(a) * UP, a);
      holed(S, 0, -UP, UP, 26.3, 33.4, 0, 2.8, 26.4, 30.05, 0.6, BRICK, B, 0xcfc6b5, 8); twin(S, -0.3, 0, 2.8, 26.4, 30.05, WHITE, { ring: i !== 2 });
      arc(S, 0, 30.05, 0, 1.4, 1.95, 0.16, WHITE, CUT, 0, Math.PI, 10); for (const e of [1, -1]) { S.box(0.08, 28.22, e * 1.68, 0.16, 3.7, 0.55, WHITE, CUT, 'kb'); S.box(0.12, 29.5, e * 2.12, 0.24, 0.22, 0.4, WHITE, 0, 'kt'); }
      // Banded piers at the corners, each under a small cap.
      for (const e of [1, -1]) { S.box(0.06, 29.2, e * 3.22, 0.12, 5.8, 1.56, BRICK, B, 'ktb'); for (let j = 0; j < 12; j++) strip(S, 0.13, e * 3.22 - 0.78, e * 3.22 + 0.78, 26.71 + j * 0.45, 26.78 + j * 0.45, DARK); S.box(0.12, 32.2, e * 3.22, 0.26, 0.3, 1.66, WHITE, 0, 'kt'); S.box(0.1, 31.92, e * 3.0, 0.2, 0.3, 0.3, WHITE, 0, 'kt'); }
      // The cornice climbs over the arch in two straight slopes, and the battlements follow it.
      const L: [number, number][] = [[-UP - 0.34, 32.95], [-2.35, 32.95], [-1.25, 33.8], [1.25, 33.8], [2.35, 32.95], [UP + 0.34, 32.95]]; run(S, 0, L, 0.3, 0.36, WHITE); run(S, 0, L.map(([u, v]) => [u, v - 0.3] as [number, number]), 0.28, 0.18, WHITE, 0, 0, false);
      const W: [number, number, number][] = [[-UP, -2.15, 34.4], [-2.15, -1.35, 33.75], [-1.35, 1.35, 34.75], [1.35, 2.15, 33.75], [2.15, UP, 34.4]]; for (const [u, v, h] of W) { S.box(-0.3, (32.6 + h) / 2, (u + v) / 2, 0.6, h - 32.6, v - u, BRICK, B, 'b'); S.box(-0.3, h + 0.09, (u + v) / 2, 0.74, 0.18, v - u + 0.1, WHITE, 0, 'b'); }
      S.box(0.05, 25.25, 0, 0.1, 1.3, 0.95, WHITE, 0, 'kt'); arc(S, 0.12, 25.2, 0, 0.14, 0.24, 0, 0xd2cab8, 0, Math.PI, Math.PI * 2, 6); for (const e of [1, -1]) { S.box(0.05, 25.7, e * 1.9, 0.1, 0.5, 0.42, WHITE, 0, 'kt'); S.box(0.27, 24.05, e * 1.9, 0.5, 0.6, 1.1, WHITE, 0, 'kt'); S.box(0.16, 23.25, e * 1.9, 0.32, 0.75, 0.7, WHITE, 0, 'kt'); }
    }
    home(); S.box(TX, 32.7, z, 7.6, 0.3, 7.6, ROOF, 0, 'b');
  }
  // The dome: a drum of twelve sides with a window in each, and twelve tiled panels with a round dormer in each.
  const N = 12, t = Math.PI / N, F = Math.cos(t), rim = (r0: number, r1: number, y0: number, y1: number, col: number, code = 0) => tier(S, DOME, 0, y0, y1, r0, r1, N, col, code, { turn: t, cap: true, foot: true });
  rim(7.9, 7.9, 23, 31.3, BRICK, B); rim(8.15, 8.15, 25.9, 26.3, WHITE); rim(8.1, 8.1, 30.35, 30.62, WHITE); rim(8.3, 8.45, 31.15, 31.6, WHITE, CUT); rim(8.75, 8.85, 31.6, 32, WHITE, CUT); rim(8.05, 8.05, 32, 32.7, BRICK, B); rim(8.4, 8.45, 32.7, 33, WHITE, CUT);
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, x = DOME + Math.cos(a) * 7.9 * F, z = -Math.sin(a) * 7.9 * F; turned(x, z, a); lancet(S, 0, 26.95, 0, 1.4, 2.9, { trim: WHITE, ring: 0.16, sill: 0, n: 5 }); arc(S, 0, 29.15, 0, 0.98, 1.24, 0.14, WHITE, 0, 0, Math.PI, 6); for (const e of [1, -1]) S.box(0.07, 29.05, e * 1.32, 0.14, 0.24, 0.72, WHITE, 0, 'kt');
    for (const e of [1, -1]) S.box(0.1, 28.75, e * 1.86, 0.2, 5, 0.5, BRICK, B, 'ktb'); turned(DOME + Math.cos(a + t) * 8.35, -Math.sin(a + t) * 8.35, a + t); S.box(0, 31.55, 0, 0.9, 0.9, 1.7, WHITE, CUT); S.box(-0.1, 33.3, 0, 0.5, 0.6, 0.5, WHITE, 0, 'b'); tier(S, -0.12, 0, 33.6, 34.05, 0.3, 0.02, 4, WHITE);
  }
  home(); const on = panelled(S, DOME, 0, N, 8.1, 1.9, 33, 42.6, TILE, WHITE, { turn: t, rows: 10 });
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, q = on(0.47), x = Math.cos(a), z = Math.sin(a), T = (r: number, y = q.y) => [DOME + x * r, y, z * r]; S.tube([T(q.r - 1.1), T(q.r + 0.3), T(q.r + 0.31), T(q.r + 0.42)], [0.84, 0.84, 0.98, 0.94], 9, WHITE, 0, false); S.at(X, Y, Z, A - a); S.disc(DOME * Math.cos(a) + q.r + 0.42, q.y, -DOME * Math.sin(a), 0.95, 9, WHITE); S.disc(DOME * Math.cos(a) + q.r + 0.45, q.y, -DOME * Math.sin(a), 0.56, 9, 0x39434a, M.WINDOW); S.box(DOME * Math.cos(a) + q.r + 0.2, q.y + 1.05, -DOME * Math.sin(a), 0.42, 0.5, 0.42, WHITE, 0, 'b'); home();
  }
  cupola(S, DOME, 0, 42.45, 1.42, 6, WHITE, GILT, 0xd9cfb4); S.ball(DOME, 48.45, 0, 0.3, 0.3, 0.3, 8, 0x3a332c); cross(S, DOME, 0, 48.6, 2.3, 0x3a332c, 0, Q); for (const e of [1, -1]) S.box(DOME, 50.16, e * 0.7, 0.24, 0.34, 0.16, 0x3a332c); S.box(DOME, 50.95, 0, 0.24, 0.16, 0.34, 0x3a332c);
}

export function angels(k: Kit) {
  const [X, Y, Z, A] = AT, p = k.at(X, Z, A, Y), D = p.draw;
  /** Frame on a long wall: `z` metres from the axis on side s, where f(x) is the place along it that lies at x. */
  const wall = (s: number, z: number, f: (E: Shape, at: (x: number) => number) => void) => { p.frame(0, 0, s * z, -s * Q); f(D, (x) => -s * x); p.frame(); };
  /** The four sides of a block, without those named in `not`: 0 looks east, 1 north, 2 west, 3 south. */
  const face = (x: number, z: number, half: number, not: number[], f: (E: Shape, i: number) => void) => around(p, x, z, half, (E, i) => { if (!not.includes(i)) f(E, i); });

  // ------------------------------------------------- nave and transept ----
  p.box((FRONT - 68.9) / 2, 11.5, 0, 68.9 + FRONT, 24.2, NAVE * 2, BRICK, B, 'tb'); roofed(p, [FRONT - 0.6, 0], [-68.4, 0], NAVE - 0.3, 23.3, 26, ROOF, M.SHINGLE, { wall: BRICK, wallCode: B }); core(D, -68, FRONT - 1, NAVE - 0.6, 23);
  { const [a, b] = [SIDE[0].end, SIDE[1].end]; p.box(TR, 11.5, (a - b) / 2, HALF * 2, 24.2, a + b, BRICK, B, 'tb'); roofed(p, [TR, a - 0.5], [TR, 0.5 - b], HALF - 0.3, 23.3, 26, ROOF, M.SHINGLE, { wall: BRICK, wallCode: B }); core(D, TR - HALF + 0.6, TR + HALF - 0.6, 18.6, 23); }
  p.block(rect(DOME - 8, DOME + 8, -8, 8), 23, 34); p.block(rect(DOME - 6, DOME + 6, -6, 6), 34, 39); p.block(rect(DOME - 3, DOME + 3, -3, 3), 39, 43); p.post(DOME, 0, 1.6, 43, 49);
  /** Cornice, brick band and coping of a wall that ends level, from u0 to u1 along it. */
  const level = (E: Shape, u0: number, u1: number, dots: number[] = []) => { run(E, 0, [[u0, 21.5], [u1, 21.5]], 0.36, 0.5, WHITE); run(E, 0, [[u0, 21.14], [u1, 21.14]], 0.3, 0.3, WHITE, 0, 0, false); E.box(0.05, 23.62, (u0 + u1) / 2, 0.5, 0.26, u1 - u0, WHITE, CUT, 'k'); for (const u of dots) strip(E, 0.06, u - 0.17, u + 0.17, 22.43, 22.77, WHITE); };
  /** Brick pier with a white cap and a pedestal for an angel. */
  const pier = (E: Shape, u: number, w = 1.5, foot = 12) => { E.box(0.17, (foot + 24) / 2, u, 0.34, 24 - foot, w, BRICK, B, 'ktb'); E.box(0.22, 19.95, u, 0.44, 0.62, w + 0.24, WHITE, 0, 'kt'); E.box(0.2, 19.45, u, 0.36, 0.3, w + 0.06, WHITE, 0, 'kt'); E.box(0.27, 20.75, u, 0.42, 0.7, 0.8, WHITE, 0, 'kt'); E.box(0.0, 24.02, u, 0.95, 0.3, w + 0.25, WHITE); };
  /** Great window under its hood, with the band that ties the hood to the piers `reach` metres from its middle. */
  const great = (E: Shape, u: number, w: number, reach: [number, number], one = false) => { tracery(E, 0, 13.78, u, w, 5.37 + (w - 2.5) / 2, WHITE, { one }); const s = 17.9; arc(E, 0, s, u, w / 2 + 0.36, w / 2 + 0.72, 0.13, WHITE, CUT, 0, Math.PI, 10); for (const e of [1, -1]) { const a = w / 2 + 0.36, b = reach[e > 0 ? 1 : 0]; if (b > a + 0.1) E.box(0.1, s - 0.2, u + (e * (a + b)) / 2, 0.2, 0.42, b - a, WHITE, 0, 'kt'); } E.box(0.2, 13.55, u, 0.42, 0.24, w + 0.7, WHITE, 0, 'kt'); teeth(E, 0, [[u - w / 2 - 0.2, 13.43], [u + w / 2 + 0.2, 13.43]], 0, 0.16, 0.3, 0.2, 0.62, WHITE); };

  for (const { s, low, up, face: out, end } of SIDE) {
    // Clerestory: a great window in each bay, and a cornice that swings up over every one of them.
    wall(s, NAVE, (E, at) => {
      const span = (a: number, b: number) => [Math.min(at(a), at(b)), Math.max(at(a), at(b))] as const, [u0, u1] = span(TX - UP, TR + HALF), line = waves(u0, u1, BAYS.map(at), 20.95, 0.98, 5, 6);
      for (const x of BAYS) { great(E, at(x), 2.5, [3.05, 3.05]); crest(E, 0.05, at(x), 3.8, 23.55, 24.2, 24.85, 0.18, WHITE); for (const e of [-2.5, 2.5]) strip(E, 0.06, at(x + e) - 0.16, at(x + e) + 0.16, 22.59, 22.91, WHITE); }
      run(E, 0, line, 0.34, 0.55, WHITE); run(E, 0, line.map(([u, y]) => [u, y - 0.34] as [number, number]), 0.3, 0.32, WHITE, 0, 0, false); teeth(E, 0, line, 0.64, 0.16, 0.2, 0.2, 0.5, WHITE); E.box(0.04, 23.6, (u0 + u1) / 2, 0.5, 0.24, u1 - u0, WHITE, CUT, 'k');
      for (const x of PIERS) pier(E, at(x));
      // Behind the transept two more bays, plainer.
      const [v0, v1] = span(TR - HALF, -68.9); level(E, v0, v1, [at(-57), at(-61.9), at(-66.8)]); for (const x of [-59, -65]) great(E, at(x), 2.2, [1.8, 1.8]); pier(E, at(-62)); pier(E, at(-68.2), 1.3);
    });
    for (const x of PIERS) angel(D, x, 24.17, s * (NAVE + 0.02), 2.35, -s * Q, WHITE);
    // Wall with the round windows, its cornice, and the roof behind that.
    for (const [a, b] of [[TX - LOW, TR + HALF], [TR - HALF, -68.9]]) {
      const l = a - b, m = (a + b) / 2; p.box(m, 5.6, (s * (up + NAVE)) / 2, l, 12.4, up - NAVE, BRICK, B, 'tb'); p.block([[b, s * NAVE], [a, s * NAVE], [a, s * up], [b, s * up]], 10, 12.4);
      const e = [[a, 11.85, s * (up + 0.1)], [b, 11.85, s * (up + 0.1)], [b, 13.2, s * NAVE], [a, 13.2, s * NAVE]]; if (s > 0) D.quad(e[1], e[0], e[3], e[2], ROOF); else D.quad(e[0], e[1], e[2], e[3], ROOF);
      wall(s, up, (E, at) => { const u0 = Math.min(at(a), at(b)), u1 = Math.max(at(a), at(b)); run(E, 0, [[u0, 11.02], [u1, 11.02]], 0.24, 0.5, WHITE); run(E, 0, [[u0, 10.78], [u1, 10.78]], 0.3, 0.28, WHITE, 0, 0, false); teeth(E, 0, [[u0, 10.48], [u1, 10.48]], 0, 0.14, 0.16, 0.2, 0.52, WHITE); E.box(0.05, 11.82, (u0 + u1) / 2, 0.36, 0.26, u1 - u0, WHITE, CUT, 'k'); });
      // The low aisle in front of it, under a narrow roof of sheet metal.
      p.box(m, 3.5, (s * (low + up)) / 2, l, 7.7, low - up, BRICK, B, 'tb'); const z0 = s * (low + 0.25), z1 = s * up, f = [[a, 7.32, z0], [b, 7.32, z0], [b, 7.75, z1], [a, 7.75, z1]]; if (s > 0) D.quad(f[1], f[0], f[3], f[2], 0x8d908c); else D.quad(f[0], f[1], f[2], f[3], 0x8d908c); D.box(m, 7.24, s * (low + 0.16), l, 0.16, 0.34, 0x8d908c); D.box(m, 0.6, s * (low + 0.1), l, 2.5, 0.22, BASE, ST);
    }
    wall(s, up, (E, at) => { for (const x of [-11.1, -14.75, -22.3, -26.2, -35.2]) oculus(E, 0, 8.57, at(x), 0.55, WHITE, { ring: 0.15, glass: 0x7f9ba3, code: M.WINDOW }); for (const x of [-12.9, -24.3]) E.box(0.05, 9.75, at(x), 0.1, 0.24, 1.2, WHITE, 0, 'kt'); for (const x of [-58.5, -62, -65.5]) oculus(E, 0, 8.57, at(x), 0.55, WHITE, { ring: 0.15, glass: 0x7f9ba3 }); });
    wall(s, low, (E, at) => {
      const L = [-11.15, -14.75, -22.35, -26.25, -34.2]; for (const x of [...L, -58, -61.5, -65]) { lancet(E, 0, 3.45, at(x), 0.82, 2.1, { trim: DARK, ring: 0.16, d: 0.06, sill: WHITE, ears: WHITE }); E.box(0.24, 0.75, at(x), 0.06, 0.7, 1.1, 0x2b3236, M.GLASS, 'k'); }
      for (const x of [-12.95, -24.3, -36.1, -59.75, -63.25]) { E.box(0.12, 4.5, at(x), 0.24, 5.3, 0.85, BRICK, B, 'ktb'); E.box(0.18, 0.7, at(x), 0.36, 2.6, 1.15, BASE, ST, 'kb'); E.box(0.26, 6.75, at(x), 0.08, 0.36, 0.36, WHITE, 0, 'kt'); }
      for (const [a, b] of [[-10.1, -16.3], [-20.9, -27.65], [-32.25, -36.6], [-55.3, -68.9]]) teeth(E, 0, [[Math.min(at(a), at(b)), 7.12], [Math.max(at(a), at(b)), 7.12]], 0, 0.42, 0.14, 0.36, 0.78, BRICK);
      for (const x of [-16.05, -27.4]) E.cyl(0.14, at(x), -0.3, 7.2, 0.07, 0.07, 6, 0xc9c8c0);
    });
    // Two chapels: square towers that rise from the ground in front of the aisle, each under a tiled dome with a gilt lantern.
    for (const x of CHAPELS) {
      const h = 2.3, z = s * (out - h); p.box(x, 6.45, z, h * 2, 13.9, h * 2, BRICK, B, 'tb'); D.box(x, 0.6, z, h * 2 + 0.24, 2.5, h * 2 + 0.24, BASE, ST, 'b'); D.box(x, 13.6, z, h * 2 + 0.36, 0.2, h * 2 + 0.36, WHITE); vault(D, x, z, h + 0.14, 0.62, 13.7, 16.5, TILE, WHITE, 6); cupola(D, x, z, 16.4, 0.62, 2, WHITE, GILT, 0xd9cfb4, 6); knob(D, x, 18.6, z, 0.12, 0.2, WHITE, 4); p.post(x, z, 1.5, 13, 17);
      face(x, z, h, [s > 0 ? 1 : 3], (E, i) => {
        const front = i === (s > 0 ? 3 : 1); for (const e of [1, -1]) { E.box(0.09, 7.6, e * 1.85, 0.18, 11.6, 0.9, BRICK, B, 'ktb'); if (front) E.box(0.16, 0.75, e * 1.85, 0.32, 2.7, 1.1, BASE, ST, 'kb'); }
        const w = h + 0.02; for (const [y, t, d] of [[6.98, 0.2, 0.22], [10.25, 0.18, 0.24], [12.72, 0.42, 0.42]]) run(E, 0, [[-w - d, y], [w + d, y]], t, d, WHITE); run(E, 0, [[-w - 0.56, 11.22], [w + 0.56, 11.22]], 0.26, 0.56, WHITE); run(E, 0, [[-w - 0.36, 10.96], [w + 0.36, 10.96]], 0.24, 0.36, WHITE, 0, 0, false);
        oculus(E, 0, 8.85, 0, 0.6, WHITE, { ring: 0.17, glass: 0x5a5a4e }); E.box(0.12, 13.25, 0, 0.24, 0.4, 0.26, WHITE, 0, 'kt'); if (front) { lancet(E, 0, 3.45, 0, 0.82, 2.15, { trim: DARK, ring: 0.16, d: 0.06, sill: WHITE, ears: WHITE }); E.box(0.14, 0.75, 0, 0.06, 0.7, 1.1, 0x2b3236, M.GLASS, 'k'); }
      });
    }
    // The end of the transept: corner piers, a gable, a rose window, three tall lights.
    p.frame(TR, 0, s * end, -s * Q);
    for (const e of [1, -1]) { const u = e * 6.35; D.box(0.2, 11.8, u, 0.4, 23.8, 2.1, BRICK, B, 'kt'); D.box(0.05, 24.05, u, 1, 0.34, 2.5, WHITE); D.box(0.4, 19.9, u, 0.5, 0.8, 2.3, WHITE, 0, 'kt'); D.box(0.24, 0.6, u, 0.54, 2.5, 2.3, BASE, ST, 'kb'); run(D, 0.4, [[u - 1.1, 21.5], [u + 1.1, 21.5]], 0.36, 0.5, WHITE); run(D, 0.4, [[u - 1.1, 21.14], [u + 1.1, 21.14]], 0.3, 0.3, WHITE, 0, 0, false); for (const [y, t, d] of [[11.5, 0.3, 0.55], [11.2, 0.3, 0.32], [10.3, 0.2, 0.16]]) run(D, 0.4, [[u - 1.15, y], [u + 1.15, y]], t, d, WHITE); }
    D.quad([0, 23.6, 5.4], [0, 23.6, -5.4], [0, 25.9, 0], [0, 25.9, 0], BRICK, B); for (const e of [1, -1]) { bar(D, [0.12, 23.75, e * 5.5], [0.12, 26.15, 0], 0.42, WHITE, CUT); bar(D, [0.02, 23.5, e * 5.4], [0.02, 25.85, 0], 0.3, WHITE); } D.box(-0.3, 26.4, 0, 1.1, 0.7, 1.1, DARK, B, 'b');
    wheelwork(D, 0, 17.8, 0, 2.55, WHITE); arc(D, 0.12, 17.8, 0, 2.55, 3.35, 0, WHITE, CUT, 0, Math.PI * 2, 24); arc(D, 0, 17.8, 0, 3.3, 3.7, 0.28, WHITE, CUT, 0, Math.PI * 2, 24); arc(D, 0, 17.95, 0, 4.15, 4.6, 0.18, WHITE, CUT, 0, Math.PI, 16); for (const e of [1, -1]) { D.box(0.09, 17.8, e * 4.75, 0.18, 0.42, 1.1, WHITE, 0, 'kt'); oculus(D, 0, 14.1, e * 2.95, 0.55, WHITE, { ring: 0.24, glass: 0xb9b4a6, code: 0 }); }
    for (let i = 0; i < 5; i++) strip(D, 0.03, -5.2, 5.2, 12.47 + i * 0.42, 12.53 + i * 0.42, DARK);
    for (const [y, t, d] of [[11.5, 0.3, 0.55], [11.2, 0.3, 0.32], [10.3, 0.2, 0.16], [12.05, 0.18, 0.2]]) run(D, 0, [[-5.3, y], [5.3, y]], t, d, WHITE);
    for (const u of [-2.15, 0, 2.15]) lancet(D, 0, 5.15, u, 1.35, 4.2, { trim: DARK, ring: 0.2, d: 0.08, sill: 0 }); D.box(0.16, 5.0, 0, 0.32, 0.26, 6.6, WHITE, 0, 'kt'); for (const u of [-3.25, -1.08, 1.08, 3.25]) { D.box(0.12, 6.7, u, 0.24, 3.3, 0.5, BRICK, B, 'kb'); D.box(0.15, 8.5, u, 0.3, 0.32, 0.66, WHITE, 0, 'kt'); }
    D.box(0.1, 0.6, 0, 0.24, 2.5, 10.6, BASE, ST, 'kb'); p.frame();
    for (const e of [1, -1]) angel(D, TR + e * 6.4, 24.22, s * (end - 0.3), 2.35, -s * Q, WHITE);
    // Its two flanks above the aisle roofs, with one light and one pier each.
    for (const e of [1, -1]) {
      p.frame(TR + e * HALF, 0, s * ((end + NAVE) / 2), e > 0 ? 0 : Math.PI); const g = -s * e, m = (end - NAVE) / 2; // g * z points at the nave
      level(D, -m, m, [-3, -1, 1.4, 3.4].map((q) => q * g)); for (const [u, r] of [[g * 3.05, 1.6], [-g * 1.55, 1.75]]) great(D, u, 1.9, [r, r], true); pier(D, g * 0.72, 1.1); p.frame(); angel(D, TR + e * (HALF + 0.02), 24.17, s * ((end + NAVE) / 2 - 0.72), 2.35, e > 0 ? 0 : Math.PI, WHITE);
      wallLow(e);
    }
    /** The low blocks in the corners of the transept: that on the street side has the side entrance. */
    function wallLow(e: number) {
      const x0 = TR + e * HALF, w = 3.4, x = x0 + (e * w) / 2, h = 6.9, z0 = s * (s > 0 ? up : up - 0.6), z1 = s * (end - 0.25), zc = (z0 + z1) / 2, dz = Math.abs(z1 - z0);
      p.box(x, h / 2 - 0.2, zc, w, h + 0.4, dz, BRICK, B, 'b'); D.box(x, h + 0.02, zc, w + 0.3, 0.22, dz + 0.3, 0x8d908c); D.box(x, 0.6, zc, w + 0.2, 2.5, dz + 0.2, BASE, ST, 'b');
      p.frame(x, 0, z1, -s * Q); teeth(D, 0, [[-w / 2, 6.75], [w / 2, 6.75]], 0, 0.42, 0.14, 0.36, 0.78, BRICK); if (e > 0) { pane(D, 0.14, 0.2, 0, 1.5, 3.4, 0x7a3326, M.BOARDS); arc(D, 0, 2.85, 0, 0.76, 1.12, 0.26, WHITE, CUT); for (const q of [1, -1]) D.box(0.13, 1.4, q * 0.94, 0.26, 3, 0.36, WHITE, CUT, 'kb'); D.box(0.2, 4.05, 0, 0.3, 0.5, 0.34, WHITE, 0, 'kt'); D.box(0.17, 1.5, 0, 0.03, 2.6, 0.05, 0x3a1812, 0, 'k'); } else lancet(D, 0, 3.4, 0, 0.9, 2.2, { trim: DARK, ring: 0.16, d: 0.06, sill: WHITE, ears: WHITE }); p.frame();
    }
  }
  // The back: three tall lights, a round window, a straight cornice.
  p.frame(-68.9, 0, 0, Math.PI); level(D, -NAVE - 0.3, NAVE + 0.3, [-5.4, -2.7, 0, 2.7, 5.4]); for (const u of [-7.4, 7.4]) pier(D, u, 1.4); for (const u of [-3.6, 0, 3.6]) tracery(D, 0, 5.4, u, 2.2, 7.6, WHITE); D.box(0.2, 5.2, 0, 0.4, 0.26, 10.2, WHITE, 0, 'kt'); oculus(D, 0, 17.2, 0, 1.9, WHITE, { ring: 0.6 }); D.box(0.1, 0.6, 0, 0.24, 2.5, NAVE * 2, BASE, ST, 'kb'); run(D, 0, [[-16, 11.4], [16, 11.4]], 0.5, 0.36, WHITE); for (const u of [-13, -10.6, 10.6, 13]) lancet(D, 0, 3.3, u, 1, 2.6, { trim: DARK, ring: 0.16, d: 0.06, sill: WHITE }); p.frame();

  foot(p, -68.7, TX - LOW, -SIDE[1].low, SIDE[0].low, 0.2); foot(p, TR - HALF, TR + HALF, -SIDE[1].end, SIDE[0].end, 0.5);
}

/** The two towers, the wall with the rose between them, and the porch: a site of its own, so that neither takes long to build. */
export function angelsFront(k: Kit) {
  const [X, Y, Z, A] = AT, p = k.at(X, Z, A, Y), D = p.draw, F = 1.85; // F is the floor of the porch
  for (const s of [1, -1]) {
    const z = s * TZ; p.box(TX, 4.8, z, LOW * 2, 10.8, LOW * 2, BRICK, B, 'tb'); D.box(TX, 0.6, z, LOW * 2 + 0.36, 2.5, LOW * 2 + 0.36, BASE, ST, 'b'); p.block(rect(TX - LOW - 0.18, TX + LOW + 0.18, z - LOW - 0.18, z + LOW + 0.18), -0.6, 1.85);
    D.box(TX, 10.55, z, LOW * 2 + 0.2, 0.85, LOW * 2 + 0.2, WHITE, CUT, 'tb'); D.box(TX, 11.1, z, LOW * 2 + 0.55, 0.26, LOW * 2 + 0.55, WHITE); D.box(TX, 11.36, z, LOW * 2 + 1, 0.28, LOW * 2 + 1, WHITE, CUT); D.box(TX, 12.1, z, LOW * 2 - 0.1, 1.3, LOW * 2 - 0.1, BRICK, B, 'tb'); D.box(TX, 12.84, z, LOW * 2 + 0.1, 0.24, LOW * 2 + 0.1, WHITE, CUT);
    D.box(TX, 18.2, z, UP * 2, 10.6, UP * 2, BRICK, B, 'tb'); p.block(rect(TX - UP, TX + UP, z - UP, z + UP), 10, 34.6);
    around(p, TX, z, LOW, (E, i) => {
      const inner = i === (s > 0 ? 1 : 3), hid = i === 2;
      if (!inner && !hid) {
        for (const e of [1, -1]) { E.box(0.06, 6, e * 3.44, 0.12, 8.3, 1.56, BRICK, B, 'ktb'); lancet(E, 0, 6.08, e * 1.17, 0.84, 2.45, { trim: DARK, ring: 0.18, d: 0.06, sill: WHITE, dark: false }); }
        if (i === 3) { E.disc(0.1, 4.1, 1.17, 0.62, 14, WHITE); arc(E, 0, 4.1, 1.17, 0.6, 0.76, 0.14, WHITE, 0, 0, Math.PI * 2, 14); E.ball(0.12, 4.15, 1.17, 0.06, 0.26, 0.24, 8, 0xd9d1c0); pane(E, 0.26, -0.3, -0.05, 1.9, 3.4, 0x4a2a20, M.BOARDS); arc(E, 0, 2.15, -0.05, 0.95, 1.35, 0.34, DARK, B); E.box(0.3, 1.1, -0.05, 0.04, 2.6, 0.06, 0x22130f, 0, 'k'); }
      }
      if (!hid) for (const e of [1, -1]) { E.box(0.1, 12.2, e * 3.5, 0.36, 1.5, 0.72, WHITE, 0, 'k'); E.box(0.13, 12.98, e * 3.5, 0.44, 0.2, 0.9, WHITE, 0, 'k'); E.box(0.3, 12.15, e * 3.5, 0.06, 1, 0.3, 0xd2cab8, 0, 'k'); }
      // A framed window with a keystone, and two slits.
      const d = UP - LOW; E.box(d + 0.12, 14.75, 0, 0.24, 3.3, 2.05, WHITE, CUT, 'k'); arc(E, d, 15.3, 0, 0, 1.36, 0.26, WHITE, CUT, 0.72, Math.PI - 0.72, 6); for (const [y, h] of [[16, 0.7], [13.4, 0.7]]) E.box(d + 0.14, y, 0, 0.28, h, 2.5, WHITE, CUT, 'k'); E.box(d + 0.2, 16.65, 0, 0.36, 0.7, 0.5, WHITE, 0, 'k'); pane(E, d + 0.3, 13.35, 0, 1.2, 2.75, 0x7d8a8c, M.WINDOW, 6); E.box(d + 0.33, 14.6, 0, 0.05, 2.5, 0.07, WHITE, 0, 'k'); E.box(d + 0.33, 15.4, 0, 0.05, 0.08, 1.2, WHITE, 0, 'k');
      for (const e of [1, -1]) { E.box(d + 0.02, 20.65, e * 2, 0.04, 1.1, 0.36, SHADE, 0, 'k'); E.disc(d + 0.04, 21.2, e * 2, 0.18, 8, SHADE); E.box(d + 0.07, 19.95, e * 2, 0.18, 0.3, 0.62, WHITE, 0, 'k'); arc(E, d + 0.06, 21.2, e * 2, 0.18, 0.34, 0, DARK, 0, 0, Math.PI, 6); for (let j = 0; j < 4; j++) strip(E, d + 0.03, e * 3.3 - 0.7, e * 3.3 + 0.7, 13.66 + j * 0.42, 13.73 + j * 0.42, DARK); }
    });
  }
  // --------------------------------------------- front wall and porch ----
  const P0 = 0.4, IN = TZ - LOW; // front edge of the porch, inner faces of the towers
  p.frame(FRONT, 0, 0);
  wheelwork(D, 0, 18, 0, 2.7, WHITE); arc(D, 0.1, 18, 0, 2.7, 3.7, 0, WHITE, CUT, 0, Math.PI * 2, 26); arc(D, 0, 18, 0, 3.65, 4.15, 0.3, WHITE, CUT, 0, Math.PI * 2, 26); arc(D, 0, 18.15, 0, 4.85, 5.45, 0.2, WHITE, CUT, 0, Math.PI, 20); for (let i = 0; i < 3; i++) arc(D, 0.05, 18.15, 0, 5.75 + i * 0.28, 5.83 + i * 0.28, 0, DARK, 0, 0.15, Math.PI - 0.15, 20);
  for (const e of [1, -1]) {
    D.box(0.1, 18, e * 5.45, 0.2, 0.44, 2.4, WHITE, 0, 'k'); arc(D, 0, 14.9, e * 4.35, 0.5, 0.95, 0.24, WHITE, CUT); arc(D, 0, 14.9, e * 4.35, 0, 0.5, 0.06, WHITE); D.box(0.12, 14.8, e * 4.35, 0.24, 0.24, 2.1, WHITE, 0, 'k');
    // Beside the towers the coping breaks out into a cornice, with an angel on it.
    run(D, 0, [[e > 0 ? 4.9 : -NAVE, 24.3], [e > 0 ? NAVE : -4.9, 24.3]], 0.4, 0.55, WHITE); run(D, 0, [[e > 0 ? 5.6 : -NAVE, 23.9], [e > 0 ? NAVE : -5.6, 23.9]], 0.35, 0.32, WHITE); D.box(0.08, 22.9, e * 7.4, 0.16, 0.8, 0.8, WHITE, 0, 'k'); D.box(0.16, 21.7, e * 7, 0.32, 0.3, 2.3, WHITE, 0, 'k'); D.box(0.08, 23.2, e * 5.6, 0.16, 0.7, 0.5, WHITE, 0, 'k');
    angel(D, 0, 24.3, e * 7.3, 2.45, 0, WHITE);
  }
  D.box(-0.3, 24.05, 0, 0.9, 1, NAVE * 2, BRICK, B, 'b'); D.box(-0.3, 24.62, 0, 1.05, 0.16, 11, WHITE, 0);
  // Behind the columns everything is white: panels, three doors with a lunette over each, and one more door on either side.
  D.box(0.02, (F + 11) / 2, 0, 0.1, 11 - F, IN * 2, WHITE, CUT, 'ktb');
  for (const z of [-5.3, 0, 5.3]) { D.box(0.15, F + 1.95, z, 0.3, 3.9, 2.5, WHITE, CUT, 'kb'); D.box(0.2, F + 3.95, z, 0.46, 0.24, 2.8, WHITE); for (const e of [1, -1]) { D.box(0.33, F + 1.35, z + e * 0.46, 0.06, 2.7, 0.88, 0x74402f, M.BOARDS, 'kb'); D.box(0.37, F + 1.25, z + e * 0.1, 0.06, 0.3, 0.05, GILT, G); } D.box(0.33, F + 3.2, z, 0.05, 0.75, 1.8, PANEL, M.WINDOW, 'k'); D.box(0.36, F + 2.75, z, 0.1, 0.12, 1.9, WHITE, 0, 'k'); arc(D, 0, 6.5, z, 0.95, 1.4, 0.26, WHITE, CUT); arc(D, 0.02, 6.5, z, 0, 0.95, 0.06, PANEL, M.WINDOW, 0, Math.PI, 8); for (const a of [0.9, Q, Math.PI - 0.9]) D.beam([0.1, 6.5, z], [0.1, 6.5 + Math.sin(a) * 0.93, z + Math.cos(a) * 0.93], 0.06, WHITE); }
  for (const z of [-8, -2.65, 2.65, 8]) { D.box(0.16, F + 0.45, z, 0.5, 0.9, 1.9, WHITE, CUT, 'kb'); D.box(0.12, 6.4, z, 0.3, 7.4, 1.5, WHITE, CUT, 'kb'); D.box(0.2, 9.6, z, 0.5, 0.6, 1.75, WHITE, 0, 'k'); } D.box(0.1, 8.9, 0, 0.24, 0.2, IN * 2, WHITE, 0, 'k');
  p.frame();
  for (const e of [1, -1]) { const x = (FRONT + TX + LOW) / 2; D.box(x, (F + 11) / 2, e * (IN - 0.05), TX + LOW - FRONT, 11 - F, 0.12, WHITE, CUT, 'tb'); D.box(x, F + 1.5, e * (IN - 0.2), 1.9, 3, 0.2, WHITE, CUT, 'b'); D.box(x, F + 1.3, e * (IN - 0.32), 1.4, 2.6, 0.06, 0x74402f, M.BOARDS, 'b'); }
  p.block(rect(FRONT, FRONT + 0.38, -IN, IN), F, 10); // doors and panels stand proud of the wall
  p.floors.quad(p.world(FRONT, F, -IN), p.world(P0 + 0.12, F, -IN), p.world(P0 + 0.12, F, IN), p.world(FRONT, F, IN), 0.8); D.box((FRONT + P0) / 2, F - 0.3, 0, P0 - FRONT, 0.6, IN * 2, 0xcfc7b7, CUT, 'b'); steps(p, P0, 5.2, F, -0.5, 14.8, 0xcfc7b7, [-4.45, -2.05, 2.05, 4.45], 'low'); for (const e of [1, -1]) { p.fence(P0, e * 7.55, 5.1, e * 7.55, -0.5, 1.9); for (const u of [0.5, 0.95]) D.beam([P0 + 0.1, F + u + 0.1, e * 7.55], [5.1, -0.5 + u + 0.15, e * 7.55], 0.05, 0x2a2624, G); for (const f of [0.03, 0.5, 0.97]) D.beam([P0 + 4.8 * f, F - 2.35 * f + 0.1, e * 7.55], [P0 + 4.8 * f, F - 2.35 * f + 1.05, e * 7.55], 0.06, 0x2a2624, G); }
  for (const e of [1, -1]) { p.box(-0.35, 0.85, e * 8.75, 1.75, 3.7, 2.55, BASE, ST, 'b'); D.box(-0.35, 2.66, e * 8.75, 1.9, 0.16, 2.7, WHITE); p.box(-0.35, F + 0.42, e * 3.25, 1.5, 0.84, 2.55, BASE, ST, 'b'); D.box(-0.35, F + 0.82, e * 3.25, 1.62, 0.14, 2.68, WHITE); for (const c of [8.1, 9.27, 2.6, 3.78]) corinthian(p, -0.35, e * c, 2.74, 10.15, 0.43, WHITE); D.box(-1.35, 6.4, e * 9.2, 0.7, 7.5, 1, WHITE, CUT, 'tb'); }
  // Entablature, ceiling with beams, balustrade, and the arms of the church under a broken arch.
  const EN = IN + 1.15; p.block(rect(FRONT, P0, -EN, EN), 10.1, 11.6); D.box(-0.32, 10.55, 0, 1.34, 0.9, EN * 2, WHITE, CUT); for (const e of [1, -1]) { D.box(-1.2, 10.55, e * (EN - 0.35), 1.5, 0.9, 0.7, WHITE, CUT); } D.box((FRONT + P0) / 2, 11.12, 0, P0 - FRONT + 0.2, 0.26, EN * 2 + 0.4, WHITE); D.box((FRONT + P0) / 2 + 0.15, 11.38, 0, P0 - FRONT + 0.5, 0.28, EN * 2 + 0.9, WHITE, CUT); teeth(D, P0, [[-EN, 11], [EN, 11]], 0, 0.14, 0.16, 0.16, 0.42, WHITE);
  D.box((FRONT - 1) / 2, 10.98, 0, -1 - FRONT, 0.1, IN * 2, 0xd9d2c3, CUT); for (const z of [-8.3, -3.2, 3.2, 8.3]) D.box((FRONT - 0.9) / 2, 10.6, z, 5.1, 0.8, 0.9, WHITE, CUT, 't');
  const rail = 0.12; for (const e of [1, -1]) { balusters(D, rail, e > 0 ? 4.3 : -7.9, e > 0 ? 7.9 : -4.3, 11.5, 1.35, WHITE, 0.42); for (const [z, w] of [[8.95, 2], [3.15, 2.2]]) { D.box(rail, 12.18, e * z, 0.42, 1.35, w, WHITE, CUT, 'b'); arc(D, rail + 0.21, 12.5, e * z, 0.3, 0.46, 0.08, 0xd9d1c0, 0, Math.PI, Math.PI * 2, 8); } knob(D, rail, 13.15, e * 3.6, 0.27, 0.34, WHITE, 6); D.box(-0.8, 12.18, e * (EN - 0.1), 1.8, 1.35, 0.36, WHITE, CUT, 'b'); }
  D.box(rail - 0.1, 12.6, 0, 0.7, 2.2, 3.9, WHITE, CUT, 'b'); for (const e of [1, -1]) { D.box(rail + 0.15, 13.62, e * 1.55, 1, 0.26, 0.95, WHITE); D.box(rail + 0.1, 13.4, e * 1.5, 0.8, 0.2, 0.7, WHITE); arc(D, rail + 0.25, 12.9, e * 0.98, 0.16, 0.3, 0.16, 0xe2dac9, 0, 0, Math.PI * 2, 10); arc(D, rail + 0.25, 12.0, e * 0.88, 0.14, 0.26, 0.16, 0xe2dac9, 0, 0, Math.PI * 2, 10); } arc(D, rail - 0.35, 13.15, 0, 1.38, 1.72, 1.1, WHITE, CUT, 0.36, Math.PI - 0.36, 12); arc(D, rail - 0.35, 13.15, 0, 0, 1.4, 0.4, WHITE, CUT, 0.2, Math.PI - 0.2, 10);
  D.ball(rail + 0.3, 12.55, 0, 0.16, 0.72, 0.52, 9, 0xf4efe3); arc(D, rail + 0.25, 12.55, 0, 0.5, 0.62, 0.12, 0xd9d1c0, 0, 0, Math.PI * 2, 12); D.box(rail + 0.42, 12.62, 0, 0.12, 0.62, 0.09, 0xcfc4ab); D.box(rail + 0.42, 12.74, 0, 0.12, 0.09, 0.4, 0xcfc4ab); D.ball(rail + 0.3, 13.55, 0, 0.24, 0.26, 0.42, 9, WHITE); for (const e of [-0.26, 0, 0.26]) knob(D, rail + 0.35, 13.82, e, 0.12, 0.16, WHITE);
  for (const z of [-2.65, 2.65]) lantern(p, FRONT + 1.05, z, F + 3.2);
  // A board on the lawn, and an iron fence on a low wall in front of the roses.
  { const x = 3.6, z = 12.4, y = p.under(x, z); p.box(x, y + 0.2, z, 0.5, 0.7, 2.1, BASE, ST, 'b'); D.box(x, y + 1.1, z, 0.2, 1.2, 1.7, 0xf0ece0); arc(D, x - 0.1, y + 1.7, z, 0, 0.85, 0.2, 0xf0ece0, 0, 0, Math.PI, 12); p.block([[x - 0.12, z - 0.86], [x + 0.12, z - 0.86], [x + 0.12, z + 0.86], [x - 0.12, z + 0.86]], y, y + 2.4); for (const a of [0, Math.PI]) p.board(1.5, 1.05, (c, W, h) => { box(c, 0, 0, W, h, '#f0ece0'); write(c, 'St. Mary', W / 2, h * 0.24, W * 0.8, h * 0.28, '#2f5a86', { font: SERIF, weight: 700 }); write(c, 'of the Angels', W / 2, h * 0.5, W * 0.84, h * 0.17, '#2f5a86', { font: SERIF, weight: 600 }); write(c, 'PARISH SINCE 1899', W / 2, h * 0.8, W * 0.8, h * 0.11, '#6b6458', { weight: 600 }); }, x + (a ? -0.115 : 0.115), y + 1.2, z, { a, px: 150, key: 'angelsboard' }); }
  { const x = 4.4; railing(p, [[x, 8.6], [x, 13], [x, 17.4]], 1, 0x1f2324); for (let i = 0; i < 8; i++) { const z = 9 + i * 1.1, u = 1.4 + ((i * 7) % 5) * 0.28, y = p.under(u, z); if (Math.abs(z - 12.4) < 1.2) continue; D.ball(u, y + 0.42, z, 0.66, 0.56, 0.66, 6, i % 3 ? 0x54803f : 0x6a8f4a, M.FOLIAGE); for (let j = 0; j < 3; j++) D.box(u + Math.cos(j * 1.9 + i) * 0.5, y + 0.62 + (j % 2) * 0.2, z + Math.sin(j * 1.9 + i) * 0.5, 0.13, 0.12, 0.13, j % 2 ? 0xe8e2da : 0xc97a92, 0, 'b'); } }
}
const PANEL = 0x46525a;
