import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { cornice, glaze, win } from '../exteriors/facade';
import { arc, steps, strip } from '../exteriors/masonry';
import { box, SANS, write, type Kit, type Place } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { house } from '../exteriors/townhouses';

/** The crossing of North, Damen and Milwaukee as it has looked since 2023, after photographs. In the frame of a wall +x points out of it and z runs to the reader's left. */
const B = M.BRICK, CUT = M.CONCRETE, G = M.GLOSS, GLASS = 0x2d373e;
const RED = 0xa04a36, DEEP = 0x8a3d2c, TAN = 0xb39a80, WHITE = 0xeceae4, BLACK = 0x24262a;

/** Arched window under a ring of brick. */
function round(D: Shape, z: number, w: number, y: number, h: number, lit: boolean) {
  const r = w / 2, s = y + h - r; strip(D, 0.05, z - r, z + r, y, s, GLASS, lit ? M.WINDOW : M.GLASS); arc(D, 0.03, s, z, 0, r, 0.02, GLASS, lit ? M.WINDOW : M.GLASS, 0, Math.PI, 8);
  for (const e of [-r, r]) strip(D, 0.08, z + e - 0.05, z + e + 0.05, y, s, BLACK); strip(D, 0.075, z - r, z + r, y + (h - r) * 0.52, y + (h - r) * 0.52 + 0.09, BLACK); strip(D, 0.075, z - r, z + r, s - 0.04, s + 0.05, BLACK);
  arc(D, 0, s, z, r, r + 0.34, 0.14, DEEP, B, 0, Math.PI, 9); arc(D, 0, s, z, r + 0.34, r + 0.44, 0.2, RED, B, 0, Math.PI, 9);
}
/** Shop window in black steel over a low base, a door in one of its fields. */
function shop(D: Shape, z0: number, z1: number, top: number, door: number, seed: number) {
  const n = Math.max(2, Math.round((z1 - z0) / 1.5)), u = (z1 - z0) / n; glaze(D, 0.04, 0.45, top, z0, z1, n, 1, { glass: 0x4a565c, bar: BLACK, lit: 0.55, seed, wide: 0.1 }); strip(D, 0.1, z0, z1, top - 0.72, top - 0.62, BLACK);
  D.box(0.06, 0.2, (z0 + z1) / 2, 0.14, 0.6, z1 - z0, BLACK, G, 'k'); if (door >= 0) { const z = z0 + u * (door + 0.5); D.box(0.09, 1.2, z, 0.1, 2.5, u * 0.86, BLACK, 0, 'kb'); strip(D, 0.15, z - u * 0.32, z + u * 0.32, 0.35, 2.25, 0x55646b, M.WINDOW); D.box(0.18, 1.15, z + u * 0.26, 0.05, 0.5, 0.05, 0xb9bec0, M.METAL); }
}
const label = (p: Place, t: string, w: number, h: number, x: number, y: number, z: number, bg: string, fg: string) => p.board(w, h, (c, a, b) => { box(c, 0, 0, a, b, bg); write(c, t, a / 2, b * 0.52, a * 0.9, b * 0.66, fg, { font: SANS, weight: 700, lit: true }); }, x, y, z, { on: true, px: 60 });

/** 1950 to 1958 W North, 1889 and 1892: red brick, arches over the shops. In 2023 the round turret on the corner and the white cornices, gone since the sixties, were made anew. */
export function flynn(k: Kit) {
  const y0 = k.ground(-2251, 1048), m = -2256.4, a: XZ = [-2269.9, 1042.9], b: XZ = [-2267.5, 1045.36], south = (x: number): XZ => [x, 1045.36 - (x + 2267.5) * 0.0199], H = 14.2;
  // The corner house: three tall storeys, 22 m along Damen, and a parapet over the cornice.
  house(k, { ring: [a, b, south(m), [m + 0.3, 1020.6], [-2269.57, 1020.89]], y: y0, h: H, wall: RED, side: 0xa8846a, to: [[-1, 0], [0, 1], [-0.7, 0.7]], parapet: 0.9, coping: 0x4a4038 }, (S, l, i, q) => {
    strip(S, 0, -l / 2, l / 2, -0.8, H, RED, B); if (!i) return; const damen = i > 2, half = l / 2;
    // Bays from the corner outwards: how many windows each has, and how wide it is. The first on Damen begins with a panel of clay.
    const bays: [number, number][] = damen ? [[1, 4.4], [2, 4], [4, 7.9], [3, l - 16.3]] : [[3, l - 0.3]]; let u = damen ? -half : half; const s = damen ? 1 : -1;
    for (const [n, w] of bays) {
      const panel = damen && n === 1 ? 2.2 : 0, c = (w - panel) / n;
      for (let j = 0; j < n; j++) { const z = u + s * (panel + c * (j + 0.5)); round(S, z, 1.22, 4.75, 3.05, (j + n) % 3 === 0); win(S, 0.02, 9.3, z, 1.2, 2.35, { cols: 1, rows: 2, trim: TAN, frame: BLACK, sill: false, lit: (j * 2 + n) % 5 === 1, bar: 0.08 }); arc(S, 0, 11.1, z, 0.92, 1.1, 0.09, DEEP, B, 0.86, Math.PI - 0.86, 4); }
      if (panel) { const z = u + s * 1.3; for (const [r0, r1, d, col] of [[0, 0.62, 0.07, DEEP], [0.62, 0.82, 0.16, 0xb15b45]]) arc(S, 0, 11, z, r0, r1, d, col, 0, 0, Math.PI, 10); strip(S, 0.08, z - 0.62, z + 0.62, 9.6, 11, DEEP); S.box(0.09, 10.6, z, 0.12, 0.7, 0.5, 0xb15b45, 0, 'k'); }
      u += s * w; if (damen) { const z = Math.min(half - 0.22, u); S.box(0.1, 10.6, z, 0.24, 8, 0.44, RED, B, 'k'); S.box(-0.05, H + 0.2, z, 0.5, 0.7, 0.55, RED, B, 'b'); }
    }
    for (const [y, h, d, col] of [[4.5, 0.22, 0.24, TAN], [6.95, 0.16, 0.1, DEEP], [9.12, 0.2, 0.22, TAN], [8.92, 0.16, 0.14, DEEP], [11.35, 0.2, 0.05, TAN], [11.85, 0.42, 0.05, 0x9c8470]] as const) if (y !== 6.95 && y !== 11.35) S.box(d / 2, y, 0, d, h, l, col, y > 11 ? 0 : CUT, 'k');
    cornice(S, 0.04, 12.15, 0, l - 0.1, 0.85, 0.95, WHITE, { step: 0.36, ends: 0.05 });
    // Below: brick with tall windows on Damen, a glass front toward North.
    if (damen) { strip(S, 0.03, -half, -half + 6.2, 0.2, 4.1, BLACK, G); shop(S, -half + 0.3, -half + 6, 3.4, -1, 5); for (let j = 0; j < 6; j++) win(S, 0.02, 0.9, -half + 7.6 + j * 2.35, 1.25, 2.6, { cols: 1, rows: 2, trim: TAN, frame: BLACK, lit: j % 2 > 0, bar: 0.09 }); S.box(0.05, 0.3, 3, 0.14, 1, l - 6.2, TAN, CUT, 'k'); }
    else { strip(S, 0.03, -half, half, 0, 4.2, BLACK, G); shop(S, -half + 0.4, half - 0.4, 3.4, -1, 3); label(q, 'CHASE', 3, 0.5, 0.12, 3.82, 0.6, '#24262a', '#f1efe8'); }
  });
  // The turret: shingles of grey metal between white bands, a ring of white panels at its foot, one tall window on each floor.
  const T = k.at(-2268.95, 1044.25, 0, y0), D = T.draw, r = 1.62, ZINC = 0x9fadb5, n = 18; T.block(Array.from({ length: 10 }, (_, i): XZ => [Math.cos(-(i / 10) * Math.PI * 2) * r, Math.sin(-(i / 10) * Math.PI * 2) * r]), 4.3, 14.6);
  D.cyl(0, 0, 3.98, 4.12, r - 0.12, r + 0.02, n, 0xc9ccca); for (const [y, y1, c, o] of [[4.12, 5.35, 0xc7ced1, 0], [5.35, 7.3, ZINC, -0.03], [7.3, 8.75, 0xaebac0, -0.03], [8.75, 9.65, WHITE, 0.03], [9.65, 12.05, ZINC, -0.03], [12.05, 12.55, 0xb7c1c6, -0.03], [12.55, 13.05, WHITE, 0.05]] as const) D.cyl(0, 0, y, y1, r + o, r + o, n, c, 0, false);
  for (let i = 0; i < 26; i++) { const e = (i / 26) * Math.PI * 2, x = Math.cos(e), z = Math.sin(e); if (x - z < 1.15) { D.beam([x * (r + 0.03), 4.2, z * (r + 0.03)], [x * (r + 0.03), 5.3, z * (r + 0.03)], 0.09, WHITE); D.box(x * (r + 0.13), 12.78, z * (r + 0.13), 0.2, 0.2, 0.2, WHITE); } }
  for (const y of [5.7, 6.1, 6.5, 6.9, 10.05, 10.45, 10.85, 11.25, 11.65]) D.cyl(0, 0, y, y + 0.05, r + 0.005, r - 0.03, n, 0x83929b, 0, false); for (const [y, h, o] of [[4.12, 0.12, 0.06], [5.28, 0.14, 0.08], [8.72, 0.1, 0.09], [9.58, 0.1, 0.09]]) D.cyl(0, 0, y, y + h, r + o, r + o, n, WHITE);
  D.tube([[0, 13.0, 0], [0, 13.18, 0], [0, 13.4, 0], [0, 13.62, 0], [0, 13.8, 0]], [r + 0.08, r + 0.3, r + 0.42, r + 0.66, r + 0.68], n, WHITE); D.cyl(0, 0, 13.8, 13.95, r + 0.5, r + 0.16, n, 0xd6d8d6); D.cyl(0, 0, 13.95, 14.5, r + 0.08, r + 0.08, n, WHITE); D.cyl(0, 0, 14.5, 14.62, r + 0.16, r + 0.16, n, 0xdfe0dd);
  // Its window looks at the crossing.
  T.frame(-Math.SQRT1_2 * (r - 0.02), 0, Math.SQRT1_2 * (r - 0.02), -Math.PI * 0.75); for (const [y, h] of [[5.55, 2.05], [9.85, 2.15]]) { D.box(0.02, y + h / 2, 0, 0.12, h + 0.2, 1.12, WHITE, 0, 'k'); strip(D, 0.09, -0.46, 0.46, y, y + h, GLASS, M.WINDOW); strip(D, 0.1, -0.46, 0.46, y + h * 0.5 - 0.04, y + h * 0.5 + 0.04, BLACK); }
  arc(D, 0.06, 7.7, 0, 0, 0.46, 0.03, GLASS, M.WINDOW, 0, Math.PI, 8); arc(D, 0.02, 7.7, 0, 0.46, 0.56, 0.1, WHITE, 0, 0, Math.PI, 8); T.frame();
  // The door under it.
  { const w = k.wall(...a, ...b, y0), E = w.draw; strip(E, 0.04, -1.7, 1.7, 0, 3.95, BLACK, G); for (const s of [1, -1]) { strip(E, 0.08, s * 0.5 - 0.42, s * 0.5 + 0.42, 0.25, 2.5, 0x55646b, M.WINDOW); E.box(0.12, 1.2, s * 0.12, 0.05, 0.6, 0.05, 0xb9bec0, M.METAL); } }

  // The houses beside it: four lower storeys. The first has a cornice under its top floor and one over it.
  const RT = 0xb9654c, PALE = 0xa9c4bd, H2 = 15.2;
  house(k, { ring: [south(m), [-2232.42, 1044.66], [-2232.99, 1020.11], [m + 0.3, 1020.6]], y: y0, h: H2, wall: 0x9b4834, side: 0xa8846a, to: [0, 1], parapet: 1, coping: 0x5a4a40 }, (S, l, _, q) => {
    const h = l / 2, w1 = 8.4, z1 = h - w1; strip(S, 0, -h, h, -0.8, H2, 0x9b4834, B); strip(S, 0.012, -h, z1, 10.5, 11.5, RT, B);
    const groups: [number, number, boolean][] = [[h - w1 / 2, 2.2, true], [z1 - (z1 + h) * 0.26, 2.05, false], [z1 - (z1 + h) * 0.75, 2.05, false]];
    for (const [c, step, first] of groups) for (const e of [1, 0, -1]) { const z = c + e * step, f = first ? BLACK : PALE, o = { cols: 1, rows: first ? 2 : 1, trim: TAN, frame: f, bar: 0.09, sill: false, glass: first ? GLASS : 0x5f7f7c };
      win(S, 0.02, 4.85, z, 1.15, 2.2, { ...o, lit: e === 1 }); arc(S, 0, 6.55, z, 0.8, 1.04, 0.13, DEEP, B, 0.7, Math.PI - 0.7, 5); win(S, 0.02, 8.1, z, 1.1, 2.15, { ...o, lit: e === 0 && !first }); win(S, 0.02, 11.75, z, 1.1, 2.1, { ...o, lit: e < 0 && first }); if (e < 1) { const v = z + step / 2; S.box(0.1, 13.1, v, 0.2, 1.3, 0.26, DEEP, 0, 'k'); S.box(0.15, 13.6, v, 0.3, 0.3, 0.36, 0xb15b45, 0, 'k'); } }
    for (const y of [4.62, 7.92]) S.box(0.1, y, 0, 0.2, 0.18, l, TAN, CUT, 'k'); S.box(0.04, 10.0, 0, 0.08, 0.16, l, TAN, 0, 'k'); S.box(0.04, 11.6, -w1 / 2, 0.14, 0.14, l - w1, TAN, CUT, 'k'); for (const z of [z1, (z1 - h) / 2, -h + 0.2]) S.box(0.09, 7.6, z, 0.2, 6.4, 0.4, 0x9b4834, B, 'k');
    cornice(S, 0.04, 10.6, h - w1 / 2, w1 - 0.1, 0.62, 0.75, WHITE, { step: 0.36, ends: 0.04 }); cornice(S, 0.04, H2 - 0.45, h - w1 / 2, w1 - 0.1, 0.5, 0.6, WHITE, { ends: 0.04 }); for (let j = 0; j < 34; j++) S.box(0.06, 14.55, z1 - 0.3 - j * 0.43, 0.12, 0.24, 0.2, DEEP, 0, 'k');
    // Shops under a band of cream terra cotta with a row of buttons.
    S.box(0.12, 4.05, 0, 0.26, 0.7, l, 0xd8cdb4, CUT, 'k'); S.box(0.2, 4.44, 0, 0.42, 0.12, l, 0xe4dbc6, CUT, 'k'); q.board(l - 0.4, 0.34, (c, W, Y) => { box(c, 0, 0, W, Y, '#d8cdb4'); c.fillStyle = '#9d9179'; for (let j = 0; j < 58; j++) { c.beginPath(); c.arc((W * (j + 0.5)) / 58, Y / 2, Y * 0.24, 0, 7); c.fill(); } }, 0.256, 4.08, 0, { on: true, px: 40 });
    [[h - 0.3, z1 + 0.3, 2], [z1 - 0.3, z1 - 5, 0], [z1 - 5.4, z1 - 10.1, 2], [z1 - 10.5, -h + 0.3, 1]].forEach(([u, v, d], j) => { shop(S, v, u, 3.6, d, j + 7); S.box(0.1, 1.8, v - 0.2, 0.22, 3.7, 0.36, 0xd8cdb4, CUT, 'k'); });
    for (const [u, v, c] of [[z1 - 0.4, z1 - 5, 0x2f4f86], [z1 - 5.4, z1 - 10.1, 0x222428]]) { const T2 = q.thin; T2.quad([0.18, 3.75, u], [0.18, 3.75, v], [1.35, 2.85, v], [1.35, 2.85, u], c, M.FABRIC); T2.quad([1.35, 2.85, u], [1.35, 2.85, v], [1.35, 2.6, v], [1.35, 2.6, u], c, M.FABRIC); for (const e of [u, v]) T2.tri([0.18, 3.75, e], [0.18, 2.85, e], [1.35, 2.85, e], c, M.FABRIC); }
  });
  { const w = k.wall(-2248.3, 1044.98, -2247.1, 1044.95, y0); w.draw.box(0.75, 5.4, 0, 1, 2.3, 0.16, 0x1b1c1f, G); w.draw.beam([0, 6.3, 0], [1.2, 6.3, 0], 0.05, BLACK); for (const s of [1, -1]) w.board(0.9, 2.2, (c, W, Y) => { box(c, 0, 0, W, Y, '#1b1c1f'); [...'SUSHI'].forEach((t, j) => write(c, t, W / 2, Y * (0.14 + j * 0.18), W * 0.5, Y * 0.15, '#f1efe8', { font: SANS, weight: 700, lit: true })); }, 0.75, 5.4, s * 0.09, { a: (-s * Math.PI) / 2, px: 60, key: 'wp:sushi' }); }
  // Antennas behind the turret: they are why the steep roofs could not come back.
  const up = (x: number, z: number, h: number, w: number, l: number, d: number) => { const A = k.at(x, z, 0, y0).draw; A.cyl(0, 0, 13.2, 13.2 + h, 0.05, 0.05, 6, 0x9aa0a2); A.box(0, 12.5 + h, 0, w, l, d, 0xe6e7e4, 0, 'k'); };
  for (const [x, z, h] of [[-2267.8, 1038.6, 3], [-2266.2, 1040.8, 3.3], [-2264.2, 1042.2, 3], [-2262, 1042.6, 3.3], [-2268, 1034.6, 2.7]]) up(x, z, h, 0.24, 1.9, 0.36);
  { const A = k.at(-2260.4, 1037.6, 0, y0).draw; A.box(0, 14.1, 0, 2.6, 1.8, 1.4, 0xd5d3ca, 0, 'b'); A.cyl(3, 3.2, 13.2, 16.6, 0.06, 0.06, 6, 0x9aa0a2); A.ball(3, 16.3, 3.2, 0.42, 0.42, 0.2, 8, 0x8d9294); }
}

const pillar = (D: Shape, x: number, z: number, y: number, h: number, r: number, c: number) => { D.cyl(x, z, y, y + 0.2, r + 0.08, r + 0.06, 10, c, CUT); D.cyl(x, z, y + 0.2, y + h - 0.25, r, r * 0.85, 10, c, CUT); D.box(x, y + h - 0.14, z, r * 2.7, 0.26, r * 2.7, c, CUT); };
/** 1530 N Damen at Pierce, a school for small children, after the assessor's photo: brown brick with corners of pale stone, two wings before a recessed middle, a porch on columns at the top of the
 *  steps, a wide stone band under the parapet. */
export function school1530(k: Kit) {
  const p = k.wall(-2288.03, 1205.19, -2288.22, 1189.8), D = p.draw, R = 0x855745, S = 0xe0d8c6, H = 10, F = 0xe9e6dc;
  for (const [z0, z1, x] of [[2.4, 7.7, 0], [-7.7, -2, 0], [-2, 2.4, -1.1]] as const) {
    const z = (z0 + z1) / 2, w = z1 - z0; p.frame(x, 0, z); D.box(0.04, H / 2 - 0.2, 0, 0.08, H + 0.4, w, R, B, 'k'); D.box(0.08, 0.5, 0, 0.18, 1.5, w + 0.05, 0xb9b1a0, CUT, 'kb'); D.box(0.1, H - 1.15, 0, 0.22, 0.6, w + 0.04, S, CUT, 'k'); D.box(0.3, H - 0.78, 0, 0.62, 0.18, w + (x ? 0 : 0.5), S, CUT); D.box(0.02, H + 0.05, 0, 0.34, 0.14, w + 0.04, S, CUT);
    if (!x) { for (const e of [w / 2 - 0.3, -w / 2 + 0.3]) for (let i = 0; i < 13; i++) D.box(0.07, 1.5 + i * 0.56, e, 0.14, 0.42, i % 2 ? 0.6 : 0.44, S, CUT, 'k'); for (const y of [2.1, 5.7]) { win(D, 0.08, y, 0, 1.3, 2.1, { cols: 2, rows: 2, trim: S, frame: F, lit: y < 3 && z > 0 }); D.box(0.13, y + 2.3, 0, 0.12, 0.36, 1.7, S, CUT, 'k'); D.box(0.2, y + 2.32, 0, 0.12, 0.42, 0.3, S, CUT, 'k'); } D.box(0.12, 0.5, 0, 0.12, 0.5, 1.2, GLASS, M.GLASS, 'k'); }
    else { for (const e of [0.75, -0.75]) win(D, 0.08, 5.7, e, 0.95, 2, { cols: 1, rows: 2, trim: S, frame: F, lit: e > 0 }); D.box(0.12, 2.55, 0, 0.1, 2.7, 1.9, 0x3a2c26, 0, 'k'); for (const e of [0.45, -0.45]) strip(D, 0.19, e - 0.34, e + 0.34, 1.7, 3.6, GLASS, M.WINDOW); }
    p.frame();
  }
  // Porch and steps.
  p.box(0.35, 0.5, 0.2, 2.9, 1.4, 3.5, 0xb9b1a0, CUT, 'b'); for (const e of [1.35, -1.35]) { pillar(D, 1.4, 0.2 + e, 1.2, 2.9, 0.19, S); D.box(-0.6, 2.7, 0.2 + e, 0.3, 3, 0.3, S, CUT, 'b'); } D.box(0.45, 4.3, 0.2, 2.8, 0.42, 3.5, S, CUT); D.box(0.45, 4.58, 0.2, 3.1, 0.16, 3.8, 0xefe9da, CUT);
  p.frame(0, 0, 0.2); steps(p, 1.8, 3.6, 1.2, 0, 2.4, 0xb9b1a0); p.frame();
  for (const e of [1.3, -1.3]) { D.beam([1.8, 2.1, 0.2 + e], [3.6, 0.95, 0.2 + e], 0.05, BLACK); for (const [x, y] of [[1.8, 1.2], [3.6, 0]]) D.beam([x, y, 0.2 + e], [x, y + 0.95, 0.2 + e], 0.05, BLACK); }
  for (const s of [1, -1]) { p.board(0.8, 2, (c, W, Y) => { box(c, 0, 0, W, Y, s > 0 ? '#d98a35' : '#3f7f8c'); c.fillStyle = '#f4efe2'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(W * (0.3 + (i % 2) * 0.4), Y * (0.18 + i * 0.13), W * 0.13, 0, 7); c.fill(); } }, 0.14, 3.1, s > 0 ? 3 : -2.6, { px: 40, key: `wp:flag${s}` }); }
  { const y = p.under(4, 5.4); D.cyl(4, 5.4, y, y + 2.6, 0.05, 0.05, 6, 0x2b4a86); D.cyl(4, 7, y, y + 2.6, 0.05, 0.05, 6, 0x2b4a86); for (const x of [4, 7]) p.post(4, x === 4 ? 5.4 : 7, 0.08, y, y + 2.4); p.board(1.7, 0.95, (c, W, Y) => { box(c, 0, 0, W, Y, '#f4f1e8'); write(c, 'MONTESSORI', W / 2, Y * 0.36, W * 0.86, Y * 0.26, '#2b4a86', { font: SANS, weight: 700 }); write(c, 'SCHOOL', W / 2, Y * 0.7, W * 0.6, Y * 0.24, '#2b4a86', { font: SANS, weight: 700 }); }, 4, y + 2.1, 6.2, { both: true, a: 0, px: 60 }); }
}
/** 1537 N Damen: four floors of red brick, cream hoods on the third, a low gable in the middle of the cornice; the long side toward the taco place is common brick with a painted wall, ours. */
export function n1537(k: Kit) {
  const y0 = k.ground(-2269, 1171), p = k.wall(-2267.29, 1160.14, -2266.51, 1181.59, y0), D = p.draw, w = 21.45, H = 14.8, V = 0x2f4f49, C = 0xe0d4b6, DK = 0x5e2f26; D.box(0.05, (H + 4) / 2, 0, 0.1, H - 4, w, 0x9c4634, B, 'k');
  const n = 8, u = (w - 1) / n; for (let i = 0; i < n; i++) { const z = w / 2 - 0.5 - u * (i + 0.5); win(D, 0.1, 11.05, z, 1.05, 2.2, { cols: 1, rows: 2, trim: C, frame: BLACK, sill: false, lit: i % 5 === 1 }); win(D, 0.1, 7.95, z, 1.05, 2.1, { cols: 1, rows: 2, trim: C, frame: BLACK, sill: false, lit: i % 4 === 2 }); arc(D, 0.08, 9.75, z, 0.78, 1.05, 0.18, C, CUT, 0.75, Math.PI - 0.75, 5); if (i % 2 === 0) win(D, 0.1, 4.95, z - u / 2, u * 1.5, 2.1, { cols: 3, rows: 1, trim: C, frame: BLACK, lit: i === 4, head: 0.3 }); }
  for (const y of [4.75, 7.82, 10.92]) D.box(0.13, y, 0, 0.26, 0.2, w, C, CUT, 'k'); for (const e of [w / 2 - 0.25, 0, -w / 2 + 0.25]) D.box(0.12, 9.2, e, 0.24, 9.4, 0.5, 0x9c4634, B, 'k');
  for (let i = 0; i < 44; i++) D.box(0.16, H - 0.85, -w / 2 + (w * (i + 0.5)) / 44, 0.24, 0.5, 0.24, DK, 0, 'k'); D.box(0.2, H - 0.42, 0, 0.42, 0.34, w, DK, B); D.box(0.08, H + 0.02, 0, 0.4, 0.14, w, 0x7a4032, CUT); D.tri([0.3, H - 0.2, 3.1], [0.3, H - 0.2, -3.1], [0.3, H + 1.7, 0], 0x9c4634, B); D.tri([-0.3, H - 0.2, -3.1], [-0.3, H - 0.2, 3.1], [-0.3, H + 1.7, 0], 0x9c4634, B); for (const s of [1, -1]) D.beam([0.02, H - 0.1, s * 3.3], [0.02, H + 1.75, 0], 0.6, DK, B); for (const s of [1, -1]) D.ball(0.05, H + 0.4, s * (w / 2 - 0.3), 0.24, 0.34, 0.24, 7, DK);
  strip(D, 0.015, -w / 2, w / 2, 0, 4.4, V, G); for (let i = 0; i < 4; i++) shop(D, -w / 2 + 0.4 + (i * (w - 0.4)) / 4, -w / 2 + (((i + 1) * (w - 0.4)) / 4) - 0.05, 3.5, i % 2, i + 21); D.box(0.2, 4.45, 0, 0.42, 0.18, w, V, G); for (let i = 0; i <= 4; i++) D.box(0.1, 2, -w / 2 + 0.2 + (i * (w - 0.4)) / 4, 0.24, 4.2, 0.36, V, G, 'k');
  const q = k.wall(-2266.51, 1181.59, -2249.36, 1181.4, y0); q.board(7.4, 8.4, (c, W, Y) => { box(c, 0, 0, W, Y, '#7fa9bd'); c.fillStyle = '#e9e1cb'; c.beginPath(); c.arc(W * 0.66, Y * 0.3, W * 0.2, 0, 7); c.fill(); for (const [y, col, a] of [[0.62, '#4f7f95', 0.05], [0.74, '#2f5a70', 0.07], [0.87, '#22404f', 0.04]] as const) { c.fillStyle = col; c.beginPath(); c.moveTo(0, Y); for (let i = 0; i <= 24; i++) c.lineTo((W * i) / 24, Y * (y + Math.sin(i * 0.8 + y * 9) * a)); c.lineTo(W, Y); c.fill(); } c.strokeStyle = '#c8553d'; c.lineWidth = W * 0.02; for (const o of [0, 0.05, 0.1]) { c.beginPath(); c.moveTo(W * 0.08, Y * (0.5 - o)); c.bezierCurveTo(W * 0.3, Y * (0.2 - o), W * 0.4, Y * (0.7 - o), W * 0.62, Y * (0.5 - o)); c.stroke(); } }, 0.05, 9.8, 4.2, { px: 28 });
}
/** Names on the south side of North Avenue: places that have been here for decades and still are. */
export function names(k: Kit) {
  { const P = k.wall(-2319.4, 1066.6, -2327.4, 1066.65), D = P.draw; D.box(0.7, 7.4, 0, 0.9, 5.2, 0.18, 0x15161a, G); D.beam([0, 9.8, 0], [1.1, 9.8, 0], 0.06, BLACK); D.beam([0, 5, 0], [1.1, 5, 0], 0.06, BLACK); for (const s of [1, -1]) P.board(0.8, 5, (c, W, Y) => { box(c, 0, 0, W, Y, '#15161a'); [...'SUBTERRANEAN'].forEach((t, i) => write(c, t, W / 2, Y * (0.045 + i * 0.0827), W * 0.6, Y * 0.066, '#f1ead6', { weight: 700, lit: true })); }, 0.7, 7.4, s * 0.1, { a: (-s * Math.PI) / 2, px: 50, key: 'wp:sub' }); }
  { const w = k.wall(-2327.4, 1066.4, -2335.3, 1066.4); w.draw.box(0.16, 3.62, 0, 0.32, 1.3, 7.7, 0x1b1c1f, 0, 'k'); w.board(5.4, 0.95, (c, W, Y) => { box(c, 0, 0, W, Y, '#1b1c1f'); write(c, 'ESTELLE’S', W / 2, Y / 2, W * 0.7, Y * 0.78, '#e8d9a8', { italic: true, lit: true }); }, 0.34, 3.62, 0, { px: 50 }); }
}
/** The bookshop at 1854 W North: comics, zines and small presses since 1991. */
export function quimby(k: Kit) { const w = k.wall(-2059.3, 1041.8, -2052.5, 1041.7); w.draw.box(0.15, 3.4, 0, 0.3, 1.2, 6.5, 0x1f3f7a, 0, 'k'); w.board(6.2, 0.95, (c, W, Y) => { box(c, 0, 0, W, Y, '#1f3f7a'); write(c, 'QUIMBY’S', W * 0.33, Y / 2, W * 0.5, Y * 0.76, '#f7d34a', { font: SANS, weight: 900, lit: true }); write(c, 'BOOKSTORE', W * 0.79, Y / 2, W * 0.32, Y * 0.42, '#f4efe2', { font: SANS, weight: 700, lit: true }); }, 0.32, 3.4, 0, { px: 50 }); }
