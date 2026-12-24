import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { around, core, foot, rect } from './churches';
import { box, railing, SERIF, write, type Kit } from './kit';
import { arc, balusters, corinthian, holed, lancet, lantern, oculus, pane, PANE, prism, quoins, run, saint, shaped, steps, teeth, tier, tracery, vase, type ZY } from './masonry';
import { bar, pitched, roofed, stage } from './roofs';

/** Holy Trinity Polish church, measured in a sharp photograph of the front: camera fitted to the mapped outline, then every line read
 *  in metres. The sides and the back are plain and guessed, only their outline and height are known. */
const B = M.BRICK, CUT = M.CONCRETE, ST = M.STONE, G = M.GLOSS, Q = Math.PI / 2, TAU = Math.PI * 2;
const BRICK = 0xccb097, BUFF = 0xd9b48d, LINE = 0xb5987c, STONE = 0xeadac5, PALE = 0xd9c5ae, BASE = 0xdfcfb8, BRONZE = 0x73625d, DARK = 0x4a3e3a, ROOF = 0x64625f, NET = 0xaea296, NIGHT = 0x1d1a19, IRON = 0x1d1f20;
/** Origin, ground height and turn. +x points out of the front, which looks east, so +z is south. */
const AT: [number, number, number, number] = [-1055, 5, 1962.8, -0.01];
/** Towers: middle and half width; wall between them; hall: middle, half width, back, eaves and ridge. */
const TX = -3.85, TZ = 13.85, HT = 3.2, WALL = -3.9, HZ = 1.15, HALF = 13.75, BACK = -57, EAVE = 14.7, RIDGE = 25;
/** Plan of the belfries: a square with its corners cut off. The cornice breaks forward over the piers on the cut corners. */
const turn4 = (l: [number, number][]) => [0, 1, 2, 3].flatMap((i) => l.map(([x, z]): [number, number] => [[x, z], [-z, x], [-x, -z], [z, -x]][i] as [number, number])), CANT = turn4([[2.5, -1.5], [2.5, 1.5]]), brk = (o: number) => turn4([[2.5 + o * 0.62, -1.42], [2.5 + o * 0.62, 1.42], [2.5 + o, 1.5 + o * 0.52], [1.5 + o * 0.52, 2.5 + o]]);

/** The tower tops from far away: only their outlines. */
export function trinityFar(S: Shape) {
  const [X, Y, Z, A] = AT, t = Math.PI / 8; S.at(X, Y, Z, A);
  S.box(WALL - 0.3, 19.9, 0, 1.4, 1.8, (TZ - HT) * 2, STONE, CUT); S.box(WALL - 0.2, 23.6, 0, 1.3, 5.2, 6.2, BRICK, B, 'b'); S.quad([WALL + 0.5, 26.2, 3.6], [WALL + 0.5, 26.2, -3.6], [WALL + 0.5, 28.1, 0], [WALL + 0.5, 28.1, 0], STONE); S.box(WALL, 29.3, 0, 0.27, 1.8, 0.27, 0xf2f3f0); S.box(WALL, 29.7, 0, 0.27, 0.27, 1.3, 0xf2f3f0);
  for (const e of [1, -1]) {
    const z = e * TZ, ring = (r0: number, r1: number, y0: number, y1: number, col: number, code = 0) => stage(S, TX, z, y0, y1, r0, r1, 8, col, code, { turn: t }); S.box(TX, 20.3, z, 5.9, 1.6, 5.9, BUFF, B, 'b'); prism(S, TX, z, CANT, 21, 26.5, BRICK, B); prism(S, TX, z, CANT, 26.4, 27.1, STONE, 0, 0.9); ring(2.25, 2.25, 27.1, 31.2, BUFF, B); ring(2.5, 2.6, 31.2, 31.8, STONE); shaped(S, TX, z, 8, [[2.2, 31.7], [2.2, 33.2], [1.8, 34.38], [0.9, 35.3], [0.2, 35.6]], BRONZE, 0, { turn: t, w: 0 }); S.box(TX, 37, z, 0.2, 2.8, 0.2, 0x5b4038); S.box(TX, 37.8, z, 0.2, 0.2, 1.4, 0x5b4038);
    for (let i = 0; i < 4; i++) { const c = Math.cos(i * Q), s = Math.sin(i * Q), d = Math.SQRT1_2; S.box(TX + c * 2.85, 23.4, z + s * 2.85, c ? 0.1 : 2.1, 4.3, c ? 2.1 : 0.1, NET); S.box(TX + c * 2.4, 29.1, z + s * 2.4, c ? 0.1 : 0.9, 2.7, c ? 0.9 : 0.1, NET); S.cyl(TX + (c - s) * d * 2.72, z + (s + c) * d * 2.72, 27.1, 29.4, 0.7, 0.2, 4, STONE); }
  }
}
/** Belfry, arcaded octagon and bronze dome of both towers from near by. */
export function trinityTop(k: Kit) {
  const S = k.S, X = AT[0] - k.x, Y = AT[1] - k.y, Z = AT[2] - k.z, A = AT[3], c = Math.cos(A), s = Math.sin(A), home = () => S.at(X, Y, Z, A), turned = (x: number, z: number, a: number) => S.at(X + x * c + z * s, Y, Z - x * s + z * c, A + a), t = Math.PI / 8;
  for (const e of [1, -1]) {
    const z = e * TZ, on = (i: number, r: number, f = 0) => { const a = i * Q + f; turned(TX + Math.cos(a) * r, z - Math.sin(a) * r, a); }; home();
    S.box(TX, 20.25, z, 5.7, 1.5, 5.7, BUFF, B, 'tb'); S.box(TX, 21.02, z, 6, 0.24, 6, STONE, CUT); for (const i of [1, -1]) for (const j of [1, -1]) { S.box(TX + i * 2.72, 20.2, z + j * 2.72, 0.92, 1.7, 0.92, BRICK, B, 'b'); S.box(TX + i * 2.72, 21.1, z + j * 2.72, 1.1, 0.24, 1.1, STONE); vase(S, TX + i * 2.72, z + j * 2.72, 21.2, 1, STONE); }
    // Nets against birds close the openings; behind them it is dark.
    S.box(TX, 24, z, 3.2, 5.2, 3.2, NIGHT, 0, 'b');
    for (let i = 0; i < 4; i++) {
      on(i, 2.5); holed(S, 0, -1.5, 1.5, 21.1, 26.6, 0, 2.14, 21.35, 24.36, 0.55, BUFF, B, PALE); S.box(-0.5, 23, 0, 0.04, 3.4, 2.1, NET, CUT, 'k'); arc(S, -0.52, 24.36, 0, 0, 1.05, 0.04, NET, CUT, 0, Math.PI, 10);
      arc(S, 0, 24.36, 0, 1.07, 1.43, 0.12, STONE, CUT, 0, Math.PI, 12); for (const u of [1, -1]) { S.box(0.08, 24.28, u * 1.3, 0.2, 0.26, 0.5, STONE, 0, 'k'); S.box(0.05, 22.75, u * 1.27, 0.1, 2.9, 0.38, BRICK, B, 'kb'); } S.box(0.14, 25.95, 0, 0.32, 0.62, 0.42, STONE, 0, 'k'); balusters(S, -0.2, -1.05, 1.05, 21.35, 0.85, STONE, 0.27, true); teeth(S, 0, [[-1.45, 26.64], [1.45, 26.64]], 0, 0.14, 0.26, 0.12, 0.26, STONE);
      // On every cut corner a pier with a capital of leaves, over it a stump of an obelisk.
      on(i, 4 / Math.SQRT2, Q / 2); S.box(-0.02, 23.85, 0, 0.04, 5.5, 1.41, BRICK, B, 'ktb'); S.box(0.08, 23.4, 0, 0.2, 4, 0.98, BRICK, B, 'kb'); S.box(0.12, 21.45, 0, 0.34, 0.5, 1.12, STONE, 0, 'kb'); S.box(0.11, 25.3, 0, 0.3, 0.16, 1.06, STONE, 0, 'k');
      for (const [y, w, d] of [[25.6, 0.96, 0.32], [25.98, 1.06, 0.44], [26.36, 1.24, 0.6]]) { S.box(d / 2 - 0.02, y, 0, d, 0.26, w, STONE, 0, 'k'); for (const u of [-0.4, 0, 0.4]) S.box(d, y - 0.05, u * w, 0.16, 0.28, 0.25, STONE, 0, 'k'); }
      { const a = i * Q + Q / 2, x = TX + Math.cos(a) * 2.72, v = z - Math.sin(a) * 2.72; home(); S.box(x, 27.5, v, 0.82, 0.8, 0.82, STONE, CUT, 'b'); S.box(x, 28, v, 1.14, 0.22, 1.14, STONE); tier(S, x, v, 28.1, 29.2, 0.6, 0.24, 4, STONE, CUT, { turn: Math.PI / 4 }); tier(S, x, v, 29.2, 29.42, 0.24, 0.02, 4, STONE, CUT, { turn: Math.PI / 4 }); }
    }
    home(); prism(S, TX, z, CANT, 26.5, 26.7, STONE, 0, 0.16); prism(S, TX, z, brk(0.5), 26.66, 26.88, STONE); prism(S, TX, z, brk(0.78), 26.88, 27.14, STONE, CUT);
    // Octagon with an arch in every side.
    const ring = (r0: number, r1: number, y0: number, y1: number, col: number, code = 0) => tier(S, TX, z, y0, y1, r0, r1, 8, col, code, { turn: t, cap: true, foot: true }); tier(S, TX, z, 27.2, 31.3, 1.5, 1.5, 8, NIGHT, 0, { turn: t }); ring(2.3, 2.3, 27.1, 27.7, BUFF, B);
    for (let i = 0; i < 8; i++) {
      on(i / 2, 2.25 * Math.cos(t)); holed(S, 0, -0.86, 0.86, 27.7, 31.4, 0, 0.86, 27.75, 29.9, 0.3, BUFF, B, PALE, 8); S.box(-0.27, 29.1, 0, 0.03, 2.7, 0.84, NET, CUT, 'k'); arc(S, -0.28, 29.9, 0, 0, 0.42, 0.03, NET, CUT, 0, Math.PI, 8);
      arc(S, 0, 29.9, 0, 0.43, 0.84, 0.05, STONE, 0, 0, Math.PI, 8); for (const u of [1, -1]) S.box(0.05, 29.8, u * 0.64, 0.12, 0.2, 0.44, STONE, 0, 'k'); S.box(-0.1, 28.42, 0, 0.16, 0.1, 0.86, STONE); for (const u of [-0.28, 0, 0.28]) S.tube([[-0.1, 27.72, u], [-0.1, 27.92, u], [-0.1, 28.22, u], [-0.1, 28.4, u]], [0.06, 0.11, 0.045, 0.07], 5, STONE, 0, false); S.box(0.03, 30.72, 0, 0.1, 0.34, 0.22, STONE, 0, 'k'); run(S, 0, [[-0.88, 31], [0.88, 31]], 0.1, 0.06, PALE); teeth(S, 0, [[-0.9, 31.46], [0.9, 31.46]], 0, 0.13, 0.16, 0.1, 0.2, STONE);
    }
    home(); ring(2.32, 2.36, 31.1, 31.36, STONE); ring(2.46, 2.52, 31.34, 31.56, STONE); ring(2.58, 2.6, 31.56, 31.78, STONE, CUT);
    // The dome rises straight before it curves; four round louvres sit where it starts to.
    shaped(S, TX, z, 8, [[2.2, 31.7], [2.22, 32.5], [2.2, 33.2], [2.08, 33.8], [1.8, 34.38], [1.36, 34.92], [0.84, 35.3], [0.3, 35.56]], BRONZE, 0x62524d, { turn: t, code: M.SHINGLE, w: 0.07, course: 0x65564f });
    for (let i = 0; i < 4; i++) { on(i, 1.95); S.tube([[-0.6, 32.96, 0], [0.42, 32.96, 0]], [0.74, 0.74], 14, DARK); arc(S, 0.38, 32.96, 0, 0.46, 0.8, 0.14, DARK, 0, 0, TAU, 16); S.disc(0.41, 32.96, 0, 0.46, 12, 0x2b2422); for (const y of [-0.27, -0.09, 0.09, 0.27]) S.box(0.43, 32.96 + y, 0, 0.05, 0.07, 2 * Math.sqrt(0.21 - y * y), 0x7d5f55, 0, 'k'); S.box(0.42, 33.76, 0, 0.28, 0.22, 0.32, DARK); for (const u of [1, -1]) S.box(0.42, 32.96, u * 0.84, 0.28, 0.24, 0.22, DARK); }
    home(); S.cyl(TX, z, 35.45, 35.98, 0.3, 0.24, 10, DARK); S.cyl(TX, z, 35.95, 36.7, 0.17, 0.08, 8, DARK); S.ball(TX, 36.8, z, 0.2, 0.2, 0.2, 8, DARK); bar(S, [TX, 36.9, z], [TX, 38.4, z], 0.19, 0x5b4038); bar(S, [TX, 37.82, z - 0.7], [TX, 37.82, z + 0.7], 0.19, 0x5b4038);
  }
}

export function trinity(k: Kit) {
  const [X, Y, Z, A] = AT, p = k.at(X, Z, A, Y), D = p.draw;
  // One hall under one roof, with short arms.
  const N = HZ - HALF, S1 = HZ + HALF, arms: [number, number, number][] = [[-34.2, 19.1, 1], [-35.3, -16.4, -1]];
  p.box((WALL - 50) / 2, 7, HZ, 50 + WALL, 15.6, HALF * 2, BRICK, B, 'tb'); p.box(-53.5, 7, 2.45, 7.1, 15.6, 26.5, BRICK, B, 'tb'); core(D, -56.4, WALL - 1, HALF - 0.8, 14.4, HZ);
  roofed(p, [WALL - 3, HZ], [BACK - 0.4, HZ], HALF + 0.35, EAVE, RIDGE, ROOF, M.SHINGLE, { wall: BRICK, wallCode: B, hipB: 9 });
  for (const [x, z, s] of arms) {
    p.box(x, 7, (z + s * 11) / 2, 12, 15.6, Math.abs(z - s * 11), BRICK, B, 'tb'); roofed(p, [x, z], [x, HZ], 6.2, EAVE, 20.6, ROOF, M.SHINGLE, { wall: BRICK, wallCode: B });
    p.frame(x, 0, z, -s * Q); run(D, 0, [[-6.45, EAVE + 0.1], [0, 20.86], [6.45, EAVE + 0.1]], 0.3, 0.42, STONE, CUT); for (const e of [1, -1]) quoins(D, 0, e * 6, e, 2.3, 13.9, STONE); tracery(D, 0, 4.2, 0, 3, 8.6, STONE, { bars: 6 }); for (const u of [-3.9, 3.9]) lancet(D, 0, 4.2, u, 1.4, 6.4, { trim: STONE, ring: 0.2 }); arc(D, 0, 11.3, 0, 1.75, 2.05, 0.14, STONE, CUT, 0, Math.PI, 12); oculus(D, 0, 16.7, 0, 0.8, STONE, { ring: 0.4 });
    run(D, 0, [[-6.1, 14.7], [6.1, 14.7]], 0.3, 0.42, STONE); run(D, 0, [[-6.1, 2.45], [6.1, 2.45]], 0.24, 0.2, STONE); D.box(0.06, 0.8, 0, 0.16, 3, 12.1, BASE, ST, 'kb'); p.frame();
  }
  for (const s of [1, -1]) {
    const z = s > 0 ? S1 : N; p.frame(0, 0, z, -s * Q); const at = (x: number) => -s * x;
    for (const [a, b] of [[TX - HT, s > 0 ? -28.2 : -29.3], [s > 0 ? -40.2 : -41.3, s > 0 ? -57 : -50]]) {
      const u0 = Math.min(at(a), at(b)), u1 = Math.max(at(a), at(b)); run(D, 0, [[u0, EAVE + 0.1], [u1, EAVE + 0.1]], 0.3, 0.44, STONE); run(D, 0, [[u0, 12.8], [u1, 12.8]], 0.4, 0.12, STONE); teeth(D, 0, [[u0, 14.3], [u1, 14.3]], 0, 0.22, 0.2, 0.2, 0.55, STONE); run(D, 0, [[u0, 2.45], [u1, 2.45]], 0.24, 0.2, STONE); D.box(0.06, 0.8, (u0 + u1) / 2, 0.16, 3, u1 - u0, BASE, ST, 'kb');
      const n = Math.round(Math.abs(b - a) / 5.2); for (let i = 0; i < n; i++) { const u = at(a + ((b - a) * (i + 0.5)) / n); tracery(D, 0, 4.2, u, 2.1, 7.6, STONE, { bars: 5 }); arc(D, 0, 10.75, u, 1.3, 1.6, 0.12, STONE, CUT, 0, Math.PI, 10); D.box(0.16, 4.05, u, 0.34, 0.22, 2.8, STONE, 0, 'k'); pane(D, 0.15, 0.85, u, 1.3, 1, 0x2b3236, M.GLASS, 4); if (i) D.box(0.12, 7.4, at(a + ((b - a) * i) / n), 0.24, 10.4, 0.9, BRICK, B, 'ktb'); }
    } p.frame();
  }
  p.frame(BACK - 0.05, 0, 2.45, Math.PI); for (const u of [-9.6, -5.8, 5.8, 9.6]) lancet(D, 0, 3.4, u, 1.5, 5.4, { trim: STONE, ring: 0.18 }); oculus(D, 0, 10.4, 0, 1.4, STONE, { ring: 0.5 }); run(D, 0, [[-13.3, EAVE + 0.1], [13.3, EAVE + 0.1]], 0.3, 0.44, STONE); run(D, 0, [[-13.3, 2.45], [13.3, 2.45]], 0.24, 0.2, STONE); p.frame();
  foot(p, -50, WALL - 1, N, S1, 0.1); foot(p, BACK, -50, -10.8, 15.7, 0.1); for (const [x, z, s] of arms) foot(p, x - 6, x + 6, Math.min(z, s * 11), Math.max(z, s * 11), 0.1);

  // The towers up to the pedestals of the belfries: a tall storey, a shorter one with banded corners, a small pediment.
  for (const s of [1, -1]) {
    const z = s * TZ, f = [0, s > 0 ? 3 : 1], W = HT * 2; p.box(TX, 9.3, z, W, 20.4, W, BRICK, B, 'tb'); D.box(TX, 0.7, z, W + 0.3, 3.1, W + 0.3, BASE, ST, 'tb'); D.box(TX, 2.36, z, W + 0.5, 0.26, W + 0.5, STONE, CUT); p.block(rect(TX - HT - 0.2, TX + HT + 0.2, z - HT - 0.2, z + HT + 0.2), -0.8, 2.4); p.block(rect(TX - HT, TX + HT, z - HT, z + HT), 8, 21.1); p.block(rect(TX - 2.6, TX + 2.6, z - 2.6, z + 2.6), 21, 27.2); p.block(rect(TX - 2.1, TX + 2.1, z - 2.1, z + 2.1), 27, 34.6); p.post(TX, z, 0.9, 34.6, 37);
    D.box(TX, 14.62, z, W + 1.35, 0.32, W + 1.35, STONE, CUT); D.box(TX, 14.3, z, W + 0.9, 0.32, W + 0.9, STONE); D.box(TX, 15.42, z, W + 0.24, 0.24, W + 0.24, STONE); D.box(TX, 12.62, z, W + 0.36, 0.5, W + 0.36, STONE, CUT);
    around(p, TX, z, HT, (E, i) => {
      teeth(E, 0, [[-HT, 14.12], [HT, 14.12]], 0, 0.22, 0.36, 0.22, 0.56, STONE); run(E, 0, [[-HT, 13.75], [HT, 13.75]], 0.14, 0.14, STONE); for (const e of [1, -1]) {
        // Below, plain strips of brick at the corners. Above, brick and stone by turns, and a stone cross on top.
        E.box(0.06, 7.4, e * (HT - 0.62), 0.12, 9.9, 1.24, BRICK, B, 'ktb'); E.box(0.05, 17.3, e * (HT - 0.47), 0.1, 3.6, 0.94, PALE, B, 'ktb'); for (let j = 0; j < 5; j++) E.box(0.08, 16.15 + j * 0.61, e * (HT - 0.45), 0.16, 0.19, 0.98, STONE, 0, 'k'); E.box(0.13, 18.6, e * (HT - 0.47), 0.1, 1, 0.16, STONE, 0, 'k'); E.box(0.13, 18.78, e * (HT - 0.47), 0.1, 0.16, 0.62, STONE, 0, 'k');
      }
      // Cornice that rises to a point.
      const L: ZY[] = [[-HT - 0.55, 19.46], [-1.55, 19.46], [0, 20.18], [1.55, 19.46], [HT + 0.55, 19.46]], low = (q: number, o = 0) => L.map(([u, y], j) => [j % 4 ? u : u - Math.sign(u) * o, y - q] as ZY); run(E, 0, L, 0.24, 0.6, STONE, CUT); run(E, 0, low(0.24, 0.24), 0.2, 0.34, STONE); teeth(E, 0, low(0.44, 0.3), 0, 0.14, 0.24, 0.14, 0.42, STONE); E.quad([0.01, 19.2, 1.55], [0.01, 19.2, -1.55], [0.01, 20, 0], [0.01, 20, 0], BRICK, B);
      if (!f.includes(i)) return;
      // Upper storey: a window under a round eye in one rough stone frame.
      E.box(0.03, 16.68, 0, 0.06, 1.8, 1.3, PANE, M.WINDOW, 'k'); E.box(0.07, 16.7, 0, 0.05, 0.08, 1.3, STONE, 0, 'k'); arc(E, 0, 17.8, 0, 0.66, 1.14, 0.18, STONE, CUT, 0, Math.PI, 7); arc(E, 0, 17.8, 0, 0, 0.66, 0.05, PALE, B, 0, Math.PI, 8); oculus(E, 0.04, 18.2, 0, 0.32, STONE, { ring: 0.1, d: 0.1 }); E.box(0.14, 17.64, 0, 0.32, 0.2, 2.6, STONE, 0, 'k'); E.box(0.16, 19.12, 0, 0.36, 0.5, 0.38, STONE, 0, 'k');
      for (const e of [1, -1]) for (let j = 0; j < 4; j++) E.box(0.08, 15.8 + j * 0.5, e * (j % 2 ? 0.84 : 0.94), 0.16, 0.42, j % 2 ? 0.36 : 0.56, STONE, 0, 'k');
      // Main storey: a tall window under a pediment, a small one over it, a cellar window in the foot.
      E.box(0.08, 5.35, 0, 0.16, 3.9, 1.95, STONE, CUT, 'k'); E.box(0.18, 5.3, 0, 0.04, 3.1, 1.32, PANE, M.WINDOW, 'k'); for (const y of [4.75, 6]) E.box(0.21, y, 0, 0.05, 0.1, 1.32, STONE, 0, 'k'); E.box(0.21, 4.2, 0, 0.05, 1, 0.08, STONE, 0, 'k'); E.box(0.2, 7.34, 0, 0.44, 0.22, 2.55, STONE, 0, 'k'); pitched(E, [0.44, 0], [0, 0], 1.34, 7.44, 8.1, STONE, CUT); E.box(0.16, 3.36, 0, 0.36, 0.2, 2.2, STONE, 0, 'k');
      E.box(0.07, 10, 0, 0.14, 1.7, 1.95, STONE, CUT, 'k'); E.box(0.16, 10, 0, 0.04, 1.12, 1.18, PANE, M.WINDOW, 'k'); E.box(0.19, 10, 0, 0.05, 1.12, 0.08, STONE, 0, 'k'); E.box(0.17, 1.25, 0, 0.04, 1.3, 1.46, 0x2b3236, M.GLASS, 'k'); E.box(0.18, 1.25, 0, 0.05, 1.3, 0.08, 0x8d8576, 0, 'k');
    });
  }
}

/** The wall between the towers with its little temple on top, the portico, the steps and the fence. */
export function trinityFront(k: Kit) {
  const [X, Y, Z, A] = AT, p = k.at(X, Z, A, Y), D = p.draw, F = 2.25, IN = TZ - HT, PX = -2.35, FX = -1.9, CX = [-6.85, -2.28, 2.28, 6.85]; // F: floor of the portico, PX: line of its columns, FX: face of its beam
  p.box(WALL - 0.6, 10, 0, 1.2, 19.4, IN * 2, BRICK, B, 'b'); p.frame(WALL, 0, 0); D.box(0.12, 17, 0, 0.24, 4.6, 14.5, BRICK, B, 'ktb');
  run(D, 0, [[-IN, 14.76], [IN, 14.76]], 0.3, 0.62, STONE, CUT); run(D, 0, [[-IN, 14.46], [IN, 14.46]], 0.3, 0.4, STONE); teeth(D, 0, [[-IN, 14.12], [IN, 14.12]], 0, 0.22, 0.36, 0.22, 0.56, STONE); run(D, 0, [[-IN, 13.75], [IN, 13.75]], 0.14, 0.14, STONE); run(D, 0, [[-IN, 12.87], [IN, 12.87]], 0.5, 0.18, STONE);
  for (const [a, b, x] of [[-IN, -7.25, 0], [-7.25, 7.25, 0.24], [7.25, IN, 0]]) { const e = x ? 0.3 : 0; run(D, x, [[a - e, 19.62], [b + e, 19.62]], 0.28, 0.62, STONE, CUT); run(D, x, [[a - e / 2, 19.34], [b + e / 2, 19.34]], 0.28, 0.36, STONE); run(D, x, [[a, 18.7], [b, 18.7]], 0.16, 0.12, STONE); if (x) run(D, x, [[a, 16.8], [b, 16.8]], 0.16, 0.12, STONE); }
  for (const e of [1, -1]) {
    // Beside the pediment a blind panel, under it two round windows between rough stones.
    const z = e * 8.88; D.box(0.08, 17.1, z, 0.16, 1.96, 2.5, STONE, CUT, 'k'); D.box(0.17, 17, z, 0.04, 1.2, 1.66, PALE, 0, 'k'); D.box(0.2, 17, z, 0.04, 0.86, 1.3, LINE, B, 'k'); D.box(0.2, 17.66, z, 0.28, 0.14, 1.9, STONE, 0, 'k');
    for (const [y, r] of [[10.06, 0.36], [6.06, 0.34]]) { oculus(D, 0.04, y, z, r, STONE, { ring: 0.12, d: 0.16, code: M.WINDOW }); arc(D, 0, y, z, 0.68, 0.92, 0.2, STONE, CUT, 0, TAU, 18); arc(D, 0, y, z, r + 0.1, 0.7, 0.08, 0x8b7c6c, 0, 0, TAU, 14); for (let i = 0; i < 4; i++) { const a = i * Q; D.box(0.1, y + Math.sin(a) * 0.58, z + Math.cos(a) * 0.58, 0.12, i % 2 ? 0.22 : 0.12, i % 2 ? 0.12 : 0.22, STONE, 0, 'k'); } arc(D, 0, y, z, 0.92, 1.24, 0.12, PALE, CUT, 0, TAU, 8); D.box(0.16, y + 1.24, z, 0.32, 0.56, 0.36, STONE, 0, 'k'); for (const u of [1, -1]) D.box(0.12, y + 0.7, z + u * 0.98, 0.24, 0.9, 0.42, STONE, CUT, 'k'); }
    balusters(D, 0.05, e > 0 ? 7.05 : -IN, e > 0 ? IN : -7.05, 19.66, 1.3, STONE, 0.32, true); D.box(0.1, 20.3, e * 6.6, 0.95, 1.4, 0.95, BRICK, B, 'b'); D.box(0.1, 21.05, e * 6.6, 1.15, 0.2, 1.15, STONE); vase(D, 0.1, e * 6.6, 21.12, 1.12, STONE);
  }
  D.box(0, 20.2, 0, 0.9, 1.3, 12.4, BRICK, B, 'b'); D.box(0.02, 20.9, 0, 1.15, 0.2, 12.5, STONE, CUT); D.box(0.05, 19.78, 0, 1.1, 0.2, 13.4, STONE); for (const u of [-4.6, 0, 4.6]) D.box(0.47, 20.35, u, 0.05, 0.66, u ? 1.7 : 2.8, PALE, B, 'k'); for (const u of [-2.45, 2.45]) { D.box(0.5, 20.3, u, 0.24, 1.1, 1.5, BRICK, B, 'k'); D.box(0.63, 20.35, u, 0.04, 0.6, 0.9, PALE, B, 'k'); } p.block(rect(WALL - 0.8, WALL + 0.5, -IN, IN), 18, 21);
  // Little temple with the saint: paired pilasters, a niche of rough blocks, a pediment, a white cross.
  D.box(-0.5, 23.6, 0, 0.6, 5.4, 6.2, BRICK, B, 'b'); for (const e of [1, -1]) D.box(0.15, 23.6, e * 2.27, 0.7, 5.4, 1.66, BRICK, B, 'kb'); D.box(0.15, 26.1, 0, 0.7, 0.4, 2.9, BRICK, B, 'k'); p.block(rect(WALL - 0.9, WALL + 0.6, -3.2, 3.2), 20.9, 28); D.quad([0.52, 26, 3.1], [0.52, 26, -3.1], [0.52, 27.6, 0], [0.52, 27.6, 0], BRICK, B);
  for (const e of [1, -1]) {
    D.box(0.58, 23.6, e * 2.45, 0.16, 5.2, 1.28, BRICK, B, 'k'); D.box(0.66, 21.05, e * 2.45, 0.3, 0.36, 1.44, STONE, 0, 'k'); for (const u of [2.12, 2.79]) { D.box(0.71, 22.9, e * u, 0.12, 3.1, 0.46, PALE, 0, 'k'); D.box(0.73, 21.36, e * u, 0.18, 0.26, 0.56, STONE, 0, 'k'); D.box(0.73, 24.4, e * u, 0.16, 0.1, 0.5, STONE, 0, 'k'); D.box(0.73, 24.64, e * u, 0.2, 0.34, 0.5, STONE, 0, 'k'); for (const v of [-0.16, 0.16]) D.box(0.8, 24.72, e * u + v, 0.16, 0.18, 0.16, STONE, 0, 'k'); D.box(0.75, 24.9, e * u, 0.24, 0.14, 0.6, STONE, 0, 'k'); }
    D.box(0.7, 25.06, e * 2.45, 0.2, 0.18, 1.42, STONE, 0, 'k'); D.box(0.67, 25.5, e * 2.45, 0.05, 0.5, 0.86, PALE, 0, 'k'); teeth(D, 0.62, [[e > 0 ? 1.8 : -3.1, 26.02], [e > 0 ? 3.1 : -1.8, 26.02]], 0, 0.16, 0.2, 0.12, 0.25, STONE); D.box(0.56, 26.13, e * 2.52, 1.1, 0.22, 2.05, STONE, CUT); D.box(-0.15, 26.13, e * 3.28, 1.4, 0.22, 0.5, STONE, CUT); D.box(0.6, 26.9, e * 3, 0.24, 0.55, 0.3, STONE, 0, 'b');
  }
  { const L: ZY[] = [[-3.55, 26.44], [0, 28.1], [3.55, 26.44]], low = (q: number) => L.map(([u, y]) => [u, y - q] as ZY); run(D, 0.5, L, 0.2, 0.62, STONE, CUT); run(D, 0.5, low(0.2), 0.14, 0.36, STONE); teeth(D, 0.5, low(0.34), 0, 0.13, 0.26, 0.13, 0.27, STONE); for (const e of [1, -1]) { D.quad([1.1, 26.42, e * 3.55], [-0.85, 26.42, e * 3.55], [-0.85, 28.08, 0], [1.1, 28.08, 0], ROOF); D.quad([-0.8, 26.2, 3.1], [-0.8, 26.2, -3.1], [-0.8, 28, 0], [-0.8, 28, 0], BRICK, B); } }
  for (const [y, w] of [[28.02, 1.9], [28.28, 1.25], [28.5, 0.7]]) D.box(0.2, y, 0, 0.7, 0.28, w, STONE, CUT); bar(D, [0.2, 28.5, 0], [0.2, 30.26, 0], 0.27, 0xf2f3f0); bar(D, [0.2, 29.72, -0.65], [0.2, 29.72, 0.65], 0.27, 0xf2f3f0);
  holed(D, 0.56, -1.45, 1.45, 21.9, 26, 0, 1.38, 21.95, 24.88, 0.75, BRICK, B, 0x9a8871, 10); D.box(-0.2, 23.7, 0, 0.04, 3.7, 1.5, 0x8a7a66, 0, 'k'); for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI; D.beam([0, 24.88, 0], [0.4, 24.88 + Math.sin(a) * 0.62, Math.cos(a) * 0.62], 0.07, PALE); } arc(D, 0.56, 24.88, 0, 0.69, 0.86, 0.16, STONE, 0, 0, Math.PI, 12); arc(D, 0.56, 24.88, 0, 0.86, 1.42, 0.1, STONE, CUT, 0, Math.PI, 7); for (const e of [1, -1]) { D.box(0.64, 24.8, e * 1.1, 0.2, 0.2, 0.86, STONE, 0, 'k'); for (let j = 0; j < 5; j++) D.box(0.63, 22.2 + j * 0.56, e * (j % 2 ? 1.03 : 1.1), 0.14, 0.5, j % 2 ? 0.66 : 0.8, STONE, CUT, 'k'); }
  D.box(0.7, 26.45, 0, 0.32, 0.6, 0.38, STONE, 0, 'k'); D.box(0.78, 21.8, 0, 0.6, 0.2, 3.1, STONE); for (const u of [-0.62, 0, 0.62]) D.box(0.8, 21.62, u, 0.42, 0.18, 0.26, STONE); for (const e of [1, -1]) { D.box(0.74, 21.36, e * 1.26, 0.38, 0.66, 0.36, STONE, 0, 'k'); D.ball(0.92, 21.16, e * 1.26, 0.12, 0.14, 0.14, 6, STONE); } D.box(0.6, 21.3, 0, 0.1, 0.62, 2, STONE, CUT, 'k');
  // The saint with the child, in bronze.
  saint(D, 0.22, 22.35, 0, 2.7, 0x7d7664); D.ball(0.22, 22.0, 0, 0.42, 0.42, 0.6, 9, 0x8f8a78, 0, -0.9, 1); p.frame();
  // Scrolls with leaves lean against it.
  p.frame(WALL + 0.35, 0, 0); for (const e of [1, -1]) {
    const n = 9, L = Array.from({ length: n + 1 }, (_, i): ZY => { const f = i / n; return [e * (3.08 + 1.75 * f), 21.02 + 2.1 * (1 - f) ** 1.5 + 0.16 * Math.sin(f * Math.PI * 2)]; }); if (e < 0) L.reverse(); // from -z to +z
    for (let i = 0; i < n; i++) { const [b, a] = [L[i], L[i + 1]]; D.quad([0, 20.95, a[0]], [0, 20.95, b[0]], [0, b[1], b[0]], [0, a[1], a[0]], PALE, CUT); D.quad([-0.5, 20.95, b[0]], [-0.5, 20.95, a[0]], [-0.5, a[1], a[0]], [-0.5, b[1], b[0]], PALE, CUT); D.quad([-0.5, a[1], a[0]], [0, a[1], a[0]], [0, b[1], b[0]], [-0.5, b[1], b[0]], STONE); }
    run(D, 0, L, 0.15, 0.08, STONE); arc(D, 0, 21.55, e * 3.5, 0.2, 0.36, 0.06, STONE, 0, 0, TAU, 9); arc(D, 0, 21.3, e * 4.12, 0.1, 0.2, 0.06, STONE, 0, 0, TAU, 8);
  }

  // ------------------------------------------------------ the portico ----
  const FL = PX + 0.75; p.frame(); p.box((WALL + FL) / 2, F / 2 - 0.4, 0, FL - WALL, F + 0.8, IN * 2, 0xcfc3ae, CUT, 'kb'); p.floors.quad(p.world(WALL, F, -IN), p.world(FL + 0.05, F, -IN), p.world(FL + 0.05, F, IN), p.world(WALL, F, IN), 0.8);
  for (const z of CX) { D.box(PX, F + 0.32, z, 1.3, 0.64, 1.3, 0xe3d3be, CUT, 'b'); corinthian(p, PX, z, F + 0.64, 12.36, 0.46, 0xe6d5bf, { n: 16 }); } for (const e of [1, -1]) { D.box(WALL + 0.12, 7.3, e * 6.85, 0.24, 10.2, 0.95, 0xe3d3be, CUT, 'kb'); D.box(WALL + 0.16, 11.9, e * 6.85, 0.34, 0.9, 1.15, STONE, 0, 'k'); }
  const m = (WALL + FX) / 2, l = FX - WALL; p.block(rect(WALL, FX, -7.3, 7.3), 12.35, 14.8); D.box(m, 12.6, 0, l, 0.5, 14.6, STONE, CUT); D.box(m, 12.8, 0, l + 0.16, 0.14, 14.76, STONE); D.box(m - 0.03, 13.36, 0, l - 0.06, 1, 14.5, BRICK, B, 'tb'); D.box(m + 0.08, 13.86, 0, l + 0.16, 0.12, 14.7, STONE); teeth(D, FX, [[-7.25, 14.06], [7.25, 14.06]], 0, 0.16, 0.18, 0.12, 0.26, STONE); teeth(D, FX, [[-7.6, 14.36], [7.6, 14.36]], 0, 0.22, 0.42, 0.24, 1.06, STONE); D.box(m + 0.1, 14.2, 0, l + 0.2, 0.3, 14.7, STONE); D.box(m + 0.24, 14.44, 0, l + 0.48, 0.14, 15.6, STONE); D.box(m + 0.29, 14.62, 0, l + 0.58, 0.26, 16.4, STONE, CUT); D.box(m, 12.33, 0, l, 0.06, 14.4, PALE, CUT);
  p.board(12.6, 0.86, (c, W, H) => { box(c, 0, 0, W, H, '#ccb097'); write(c, '·KOŚCIÓŁ · ŚWIĘTEJ · TRÓJCY·', W / 2, H / 2, W * 0.965, H * 0.84, '#fff3bd', { font: SERIF, weight: 700, outline: '#a98a5c', stretch: 1.3 }); }, FX - 0.035, 13.36, 0, { px: 90 });
  { const L: ZY[] = [[-8.3, 14.92], [0, 18.04], [8.3, 14.92]], low = (q: number, o = 0) => L.map(([u, y]) => [u * (1 - o), y - q] as ZY); D.quad([FX - 0.02, 14.7, 7.4], [FX - 0.02, 14.7, -7.4], [FX - 0.02, 17.6, 0], [FX - 0.02, 17.6, 0], BRICK, B); run(D, FX - 0.02, L, 0.26, 0.6, STONE, CUT); run(D, FX - 0.02, low(0.26), 0.12, 0.46, STONE); run(D, FX - 0.02, low(0.38, 0.05), 0.24, 0.16, STONE); teeth(D, FX - 0.02, low(0.38, 0.06), 0, 0.2, 0.42, 0.24, 1.06, STONE); for (const e of [1, -1]) D.quad([FX + 0.55, 14.9, e * 8.3], [WALL, 14.9, e * 8.3], [WALL, 18.02, 0], [FX + 0.55, 18.02, 0], ROOF); p.slopes([FX + 0.55, 0], [WALL, 0], 8.3, 14.92, 18.04); }
  // Three doors, each under a small pediment, over it a slab with a barred window, and a lantern on a long arm.
  p.frame(WALL, 0, 0); for (const z of [-4.56, 0, 4.56]) {
    D.box(0.09, F + 2.4, z, 0.18, 4.8, 2.7, STONE, CUT, 'kb'); for (const s of [1, -1]) { D.box(0.2, F + 1.45, z + s * 0.51, 0.06, 2.9, 1, 0x5a4334, M.BOARDS, 'kb'); D.box(0.24, F + 1.2, z + s * 0.1, 0.05, 0.36, 0.05, 0xb08a4a, G); for (const y of [0.75, 2.1]) D.box(0.235, F + y, z + s * 0.51, 0.03, 0.95, 0.66, 0x6b5140, 0, 'k'); } D.box(0.2, 6, z, 0.04, 1.36, 2.02, PANE, M.WINDOW, 'k'); D.box(0.23, F + 2.98, z, 0.1, 0.14, 2.1, STONE, 0, 'k'); for (let i = 0; i < 4; i++) { arc(D, 0.21, 6, z - 0.76 + i * 0.506, 0.18, 0.25, 0.05, 0xb9ad99, 0, 0, TAU, 8); D.beam([0.23, 5.35, z - 1 + i * 0.506], [0.23, 6.65, z - 0.5 + i * 0.506], 0.04, 0xb9ad99); D.beam([0.23, 6.65, z - 1 + i * 0.506], [0.23, 5.35, z - 0.5 + i * 0.506], 0.04, 0xb9ad99); }
    D.box(0.2, 7.05, z, 0.5, 0.22, 3.3, STONE, 0, 'k'); pitched(D, [0.5, z], [0, z], 1.7, 7.15, 8.05, STONE, CUT); D.quad([0.51, 7.27, z + 1.1], [0.51, 7.27, z - 1.1], [0.51, 7.83, z], [0.51, 7.83, z], PALE, CUT); D.box(0.07, 9.95, z, 0.14, 2.05, 3.1, STONE, CUT, 'k'); D.box(0.16, 9.95, z, 0.05, 1.35, 2.1, PALE, 0, 'k'); D.box(0.22, 10.5, z, 0.14, 0.14, 2.2, STONE, 0, 'k'); D.box(0.2, 9.9, z, 0.04, 0.56, 1.4, PANE, M.WINDOW, 'k'); D.box(0.23, 9.9, z, 0.05, 0.56, 0.1, STONE, 0, 'k'); for (const u of [-0.36, 0.36]) for (const s of [1, -1]) D.beam([0.23, 9.64, z + u - s * 0.28], [0.23, 10.16, z + u + s * 0.28], 0.035, 0xb9ad99);
    D.beam([0.1, 8.75, z], [0.95, 9.4, z], 0.05, 0x24282a, G);
  } p.frame(); p.block(rect(WALL, WALL + 0.26, -IN, IN), F, 10); for (const z of [-4.56, 0, 4.56]) lantern(p, WALL + 0.75, z, 9.05);
  // Steps between the towers down to the pavement, and an iron fence with an open gate.
  steps(p, FL, 2.3, F, 0.26, IN * 2, 0xcfc3ae, [-6.9, -2.3, 2.3, 6.9], 'low'); { const z1 = IN + 0.7; for (const e of [1, -1]) { railing(p, [[2.66, e * 1.25], [2.66, e * 6], [2.66, e * z1], [TX + HT + 0.2, e * z1]], 1.95, IRON); D.box(2.66, 1.3, e * 1.25, 0.14, 2.5, 0.14, IRON, G); D.ball(2.66, 2.62, e * 1.25, 0.12, 0.12, 0.12, 6, IRON, G); D.box(2.66, 0.75, e * z1, 0.5, 1.5, 0.5, BASE, CUT, 'b'); D.box(2.66, 1.54, e * z1, 0.62, 0.14, 0.62, STONE); } }
}
