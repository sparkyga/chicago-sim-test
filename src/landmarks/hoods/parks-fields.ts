import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { daub } from '../exteriors/lakefront';
import { box, clear, group, write, type Kit, type Place } from '../exteriors/kit';
import { repave } from '../ground';

type XZ = [number, number];
const { cos, hypot, min, PI, sin, SQRT1_2 } = Math, D2 = PI / 180;
const POST = 0x4d5a55, STEEL = 0xaeb4b2, WHITE = 0xf3f1ea, CHALK = 0xece6da;

/** The diamonds next to the ones people play on: home plate, compass heading from there over second base, both from the outlines of dirt and grass on the map, and how far the plate is from the backstop. */
export const DIAMONDS: { at: XZ; turn: number; back: number; sand?: XZ[] }[] = [
  { at: [526.3, -3548.3], turn: 119, back: 6.5 }, { at: [655.4, -3585.8], turn: 209.5, back: 5.5 }, { at: [691, -3451.5], turn: 301, back: 5.5 },
  { at: [1688.7, 551], turn: 129.6, back: 6.5 }, { at: [1807.3, 762], turn: 326.5, back: 6.5 },
  { at: [1814.2, 561.1], turn: 218, back: 4.4, sand: [[1780, 552], [1825, 550], [1826, 594], [1780, 594]] }, { at: [1826.6, 669.6], turn: 312, back: 4.6, sand: [[1794, 638], [1838, 638], [1838, 678], [1794, 678]] },
];

/** Tall panels of wire in three sides behind the plate, the outer ones lower, with a hood that leans in; benches along the lines, chalk and bags. */
export const layDiamond = (q: { at: XZ; turn: number; back: number; sand?: XZ[]; up?: number }) => (k: Kit) => {
  k.cast = 60; const { at: [x, z], turn, back } = q, up = q.up ?? (q.sand ? 0 : 0.02), p = k.at(x, z, PI / 2 - turn * D2), D = p.draw, T = p.thin, B = 18.29, h = B * SQRT1_2, w = (f: number, r: number): XZ => { const [X, , Z] = p.world(f, 0, r); return [X, Z]; }, g = (f: number, r: number) => p.under(f, r);
  // Chalk to where the grass begins, and the boxes of the batters.
  const line = (f0: number, r0: number, f1: number, r1: number) => { const l = hypot(f1 - f0, r1 - r0), n = Math.ceil(l / 6), u = (-(r1 - r0) / l) * 0.05, v = ((f1 - f0) / l) * 0.05; for (let j = 0; j < n; j++) { const a = j / n, b = (j + 1) / n, q = (t: number, s: number) => w(f0 + (f1 - f0) * t + u * s, r0 + (r1 - r0) * t + v * s); daub(k, [q(a, 1), q(b, 1), q(b, -1), q(a, -1)], CHALK, 0, 0.07 + up); } };
  for (const s of [1, -1]) { line(1.1, 1.1 * s, 25, 25 * s); line(-0.7, 0.4 * s, 1.4, 0.4 * s); line(-0.7, 1.5 * s, 1.4, 1.5 * s); line(-0.7, 0.4 * s, -0.7, 1.5 * s); line(1.4, 0.4 * s, 1.4, 1.5 * s); }
  p.frame();
  for (const [f, r] of [[h, h], [2 * h, 0], [h, -h]]) { p.frame(f, g(f, r) + 0.06 + up, r, PI / 4); D.box(0, 0.04, 0, 0.4, 0.1, 0.4, WHITE); } p.frame();
  D.box(11.6, g(11.6, 0) + 0.07 + up, 0, 0.15, 0.07, 0.6, WHITE); { const y = g(0, 0) + 0.09 + up; D.quad([-0.02, y, -0.22], [-0.02, y, 0.22], [0.2, y, 0.22], [0.2, y, -0.22], WHITE); D.quad([-0.24, y, 0], [-0.02, y, 0.22], [-0.02, y, -0.22], [-0.24, y, 0], WHITE); }
  // Backstop.
  const m = 2.9, e = 4.4, H = 5.2, L = 3.2, a = 42 * D2, P: XZ[] = [[-back + e * sin(a), -m - e * cos(a)], [-back, -m], [-back, m], [-back + e * sin(a), m + e * cos(a)]], y0 = min(...P.map(([f, r]) => g(f, r)));
  P.forEach((q, j) => {
    const o = P[j + 1]; D.cyl(q[0], q[1], y0 - 0.1, y0 + (j === 1 || j === 2 ? H : L), 0.055, 0.055, 7, POST); if (!o) return; const top = j === 1 ? H : L;
    if (j === 1) D.cyl(-back, 0, y0 - 0.1, y0 + H, 0.05, 0.05, 7, POST);
    T.quad([q[0], y0 + 0.05, q[1]], [o[0], y0 + 0.05, o[1]], [o[0], y0 + top, o[1]], [q[0], y0 + top, q[1]], STEEL, M.CHAINLINK); for (const y of [0.08, top * 0.5, top]) D.beam([q[0], y0 + y, q[1]], [o[0], y0 + y, o[1]], 0.05, POST);
    p.fence(q[0], q[1], o[0], o[1], y0 - 0.2, y0 + top);
  });
  T.quad([-back, y0 + H, -m], [-back, y0 + H, m], [-back + 1.4, y0 + H + 0.8, m], [-back + 1.4, y0 + H + 0.8, -m], STEEL, M.CHAINLINK); for (const r of [-m, 0, m]) D.beam([-back, y0 + H, r], [-back + 1.4, y0 + H + 0.8, r], 0.05, POST); D.beam([-back + 1.4, y0 + H + 0.8, -m], [-back + 1.4, y0 + H + 0.8, m], 0.05, POST);
  // A bench for each team, along the line, facing the infield.
  for (const s of [1, -1]) { const f = 4.4, r = 9.8 * s; bench(p, f, r, s * PI / 4, 4.4); }
};
/** Aluminium plank on short legs. One looks along +x of the turn. */
export function bench(p: Place, x: number, z: number, a: number, l: number) {
  const D = p.draw, y = p.under(x, z); p.frame(x, y, z, a); for (const u of [-l / 2 + 0.35, 0, l / 2 - 0.35]) { D.box(0, 0.2, u, 0.05, 0.46, 0.05, STEEL); D.box(0, 0.02, u, 0.36, 0.05, 0.05, STEEL); } D.box(0, 0.45, 0, 0.27, 0.05, l, 0xc3c8c6, M.GLOSS); p.bump(-0.14, 0.14, -l / 2, l / 2, 0, 0.47); p.seat(l, 0.47); p.frame();
}
/** Stand of aluminium planks in rows, `l` metres long, facing +x. */
export function stand(p: Place, l: number, rows = 5) {
  const D = p.draw, y = p.under(0, 0);
  for (let i = 0; i < rows; i++) { const x = -i * 0.62, h = y + 0.42 + i * 0.36; D.box(x, h, 0, 0.27, 0.05, l, 0xc3c8c6, M.GLOSS); if (i) D.box(x + 0.32, h - 0.36, 0, 0.27, 0.04, l, 0xa9afad, M.GLOSS); for (let u = -l / 2 + 0.4; u <= l / 2 - 0.3; u += (l - 0.8) / 4) D.beam([x, y - 0.05, u], [x, h, u], 0.05, STEEL); }
  for (let u = -l / 2 + 0.4; u <= l / 2 - 0.3; u += (l - 0.8) / 4) D.beam([0.1, y + 0.05, u], [-(rows - 1) * 0.62, y + (rows - 1) * 0.36 + 0.38, u], 0.05, STEEL);
  const b = -(rows - 1) * 0.62 - 0.2, t = y + (rows - 1) * 0.36 + 1.45; for (const v of [0, 0.55]) D.beam([b, t - v, -l / 2], [b, t - v, l / 2], 0.04, STEEL); for (let i = 0; i <= 4; i++) D.beam([b, y, -l / 2 + (l * i) / 4], [b, t, -l / 2 + (l * i) / 4], 0.045, STEEL);
  for (let i = 0; i < rows; i++) p.block([[-i * 0.62 - 0.32, -l / 2], [-i * 0.62 + 0.3, -l / 2], [-i * 0.62 + 0.3, l / 2], [-i * 0.62 - 0.32, l / 2]], y - 0.2, y + 0.45 + i * 0.36);
}
/** Goal of white pipe with a net, open toward +x, for a full field. */
export function goal(p: Place, w = 7.32, h = 2.44) {
  const D = p.draw, T = p.thin, y = p.under(0, 0), s = w / 2; for (const u of [-s, s]) { D.cyl(0, u, y, y + h, 0.06, 0.06, 9, WHITE, M.GLOSS); D.beam([0, y + h, u], [-0.9, y + h, u], 0.05, WHITE); D.beam([-0.9, y + h, u], [-2, y + 0.04, u], 0.05, WHITE); D.beam([0, y + 0.04, u], [-2, y + 0.04, u], 0.05, WHITE); T.quad([0, y, u], [0, y + h, u], [-0.9, y + h, u], [-2, y, u], 0xdfe3e2, M.CHAINLINK); p.post(0, u, 0.09, y - 0.2, y + h); p.fence(0, u, -2, u, y - 0.2, y + 1.6); }
  D.beam([0, y + h, -s - 0.06], [0, y + h, s + 0.06], 0.12, WHITE, M.GLOSS); D.beam([-2, y + 0.04, -s], [-2, y + 0.04, s], 0.05, WHITE); T.quad([0, y + h, -s], [0, y + h, s], [-0.9, y + h, s], [-0.9, y + h, -s], 0xdfe3e2, M.CHAINLINK); T.quad([-0.9, y + h, -s], [-0.9, y + h, s], [-2, y, s], [-2, y, -s], 0xdfe3e2, M.CHAINLINK); p.fence(-2, -s, -2, s, y - 0.2, y + 1.4);
}
/** White lines on a pitch, through points of the world. */
export function chalk(k: Kit, L: XZ[], closed = true, w = 0.1) { const p = k.at(L[0][0], L[0][1]), at = ([X, Z]: XZ) => { const [x, , z] = p.local(X, 0, Z); return [x, p.under(x, z), z]; }; for (let i = 0; i + (closed ? 0 : 1) < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length], l = hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / 6)); for (let j = 0; j < n; j++) { const q = (t: number): XZ => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], u = at(q(j / n)), v = at(q((j + 1) / n)), nx = (-(b[1] - a[1]) / l) * w, nz = ((b[0] - a[0]) / l) * w; p.draw.quad([u[0] - nx, u[1] + 0.05, u[2] - nz], [v[0] - nx, v[1] + 0.05, v[2] - nz], [v[0] + nx, v[1] + 0.05, v[2] + nz], [u[0] + nx, u[1] + 0.05, u[2] + nz], 0xf2f1ea, M.CONCRETE, true); } } }
/** Mast with a rack of floodlights looking along +x. */
export function mast(p: Place, h: number, n = 4) {
  const D = p.draw, y = p.under(0, 0); D.tube([[0, y - 0.3, 0], [0, y + h, 0]], [0.18, 0.09], 9, 0x9aa19f, M.GLOSS, false); D.cyl(0, 0, y - 0.1, y + 0.4, 0.34, 0.32, 10, 0xb9b3a6, M.CONCRETE); p.post(0, 0, 0.3, y - 0.2, y + 4);
  for (const v of [0, 0.95]) { D.beam([0.05, y + h - v - 0.1, -n * 0.42], [0.05, y + h - v - 0.1, n * 0.42], 0.09, 0x9aa19f); for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * 0.82; D.box(0.2, y + h - v - 0.05, u, 0.26, 0.42, 0.5, 0x3b4146); D.quad([0.34, y + h - v - 0.24, u + 0.22], [0.34, y + h - v - 0.24, u - 0.22], [0.34, y + h - v + 0.13, u - 0.22], [0.34, y + h - v + 0.13, u + 0.22], 0xfff6e0, M.LAMP); } }
}

/** Floodlights as the map has them: where they stand, what they look at. */
const SOUTH: [XZ, XZ][] = [[[1725, 426], [1731, 472]], [[1775, 460], [1731, 472]], [[1686, 486], [1731, 472]], [[1736, 520], [1731, 472]], [[1778, 545], [1800, 580]], [[1847, 676], [1815, 655]], [[1655, 700], [1678, 656]], [[1827, 727], [1800, 742]], [[1712, 758], [1690, 690]], [[1794, 773], [1795, 740]]];
const toward = (a: XZ, b: XZ) => Math.atan2(-(b[1] - a[1]), b[0] - a[0]);

/** Bale of pressed straw on a stand of wood, with the five colours on it, facing +x. */
function butt(p: Place, x: number, z: number, r: number) {
  const D = p.draw, y = p.under(x, z); p.frame(x, y, z); for (const s of [1, -1]) { D.beam([0.16, 0, s * 0.62], [-0.05, 1.95, s * 0.62], 0.09, 0x8a7352, M.BOARDS); D.beam([-0.75, 0, s * 0.62], [-0.05, 1.75, s * 0.62], 0.08, 0x8a7352, M.BOARDS); } D.beam([0.12, 0.5, -0.7], [0.12, 0.5, 0.7], 0.09, 0x8a7352, M.BOARDS);
  D.box(0.06, 1.18, 0, 0.26, 1.3, 1.3, 0xcdb277, M.BOARDS); p.bump(-0.7, 0.25, -0.7, 0.7, 0, 1.9); p.frame();
  p.board(r, r, (c, W, H) => { box(c, 0, 0, W, H, '#f2efe6'); ['#f4f2ea', '#26282a', '#3f86c4', '#cf3a35', '#f0c93a'].forEach((q, i) => { c.fillStyle = q; c.strokeStyle = '#6b6b68'; c.lineWidth = 1.5; c.beginPath(); c.arc(W / 2, H / 2, W * (0.48 - i * 0.093), 0, 7); c.fill(); c.stroke(); }); }, x + 0.2, y + 1.18, z, { key: 'gold', px: 90 });
}
/** The archery range between the harbor and the bird sanctuary: a line to stand on in the south, targets at 20 to 60 yards, ropes along both sides. Distances and the side one shoots from are guessed. */
function archery(k: Kit) {
  k.cast = 60;
  const S0: XZ = [898.3, -3008], N0: XZ = [917.6, -3111.1], a = toward(S0, N0), p = k.at(S0[0], S0[1], a), D = p.draw;
  const ROW = [[18.3, -15], [18.3, -11], [27.4, -6], [27.4, -1.5], [36.6, 3.2], [45.7, 8], [54.9, 12.5], [54.9, 16.5]]; for (const [d, r] of ROW) { p.frame(); const [x, , z] = p.world(d + 6, 0, r), q = k.at(x, z, a + PI); butt(q, 0, 0, 1.06); }
  const w = (f: number, r: number): XZ => { const [x, , z] = p.world(f, 0, r); return [x, z]; }; for (let r = -18; r < 18; r += 6) { daub(k, [w(6.05, r), w(6.05, r + 6), w(5.95, r + 6), w(5.95, r)], WHITE, 0, 0.05); } p.frame();
  // Posts with a rope, open toward the line.
  for (const s of [1, -1]) { let was: number[] | null = null; for (let f = 8; f <= 100; f += 11.5) { const r = s * 20.5, y = p.under(f, r); D.cyl(f, r, y - 0.1, y + 1.0, 0.055, 0.05, 7, 0x7a6446, M.BOARDS); p.post(f, r, 0.08, y - 0.1, y + 1); const v = [f, y + 0.9, r]; if (was) { const m = [(was[0] + f) / 2, (was[1] + v[1]) / 2 - 0.28, r]; D.beam(was, m, 0.022, 0xd9cfae); D.beam(m, v, 0.022, 0xd9cfae); } was = v; } }
  for (const r of [-9, 0, 9]) bench(p, 1.2, r, 0, 2.4);
  // Racks for bows on the line.
  for (const r of [-13, -4.5, 4.5, 13]) { const y = p.under(5, r); D.cyl(5, r, y - 0.1, y + 0.95, 0.03, 0.03, 6, POST); D.beam([5, y + 0.92, r - 0.35], [5, y + 0.92, r + 0.35], 0.04, POST); }
  const s = k.at(...w(-0.5, -16), a + PI), y = s.under(0, 0); for (const u of [-0.75, 0.75]) { s.draw.box(0, y + 0.95, u, 0.09, 2.1, 0.09, 0x5d4a35, M.BOARDS, 'b'); s.post(0, u, 0.08, y, y + 2); }
  for (const t of [0, PI]) s.board(1.5, 1.0, (c, W, H) => { box(c, 0, 0, W, H, '#2f4a35'); write(c, 'ARCHERY RANGE', W / 2, H * 0.2, W * 0.9, H * 0.17, '#f2ead2', { weight: 700 }); ['Bows and arrows only.', 'Shoot north, from the white line.', 'Nobody walks out until all have shot.'].forEach((t, i) => write(c, t, W / 2, H * (0.46 + i * 0.17), W * 0.9, H * 0.105, '#e8dfc4')); }, t ? -0.06 : 0.06, y + 1.45, 0, { a: t, px: 120, key: 'range' });
  s.draw.box(0, y + 1.45, 0, 0.06, 1.06, 1.56, 0x24382a);
}

export function playingFields(g: Game) {
  for (const [i, q] of DIAMONDS.entries()) {
    const a = PI / 2 - q.turn * D2, f = (u: number, v: number): XZ => [q.at[0] + u * cos(a) + v * sin(a), q.at[1] - u * sin(a) + v * cos(a)];
    g.world.clearing([f(-9, -9), f(6, -14), f(38, -12), f(38, 12), f(6, 14), f(-9, 9)], { furniture: false, cars: false }); if (q.sand) repave(g, q.sand, { [C.SAND]: C.INFIELD }, true);
    group(g, `diamond${i}`, q.at[0], q.at[1], 200, layDiamond({ up: DIAMONDS[i].sand ? 0 : 0.11, ...DIAMONDS[i] }));
  }
  const S: [XZ, XZ][] = [[[1382, -1663], [1337, -1763.2]], [[1689.4, 444.7], [1773, 500.2]]];
  group(g, 'soccernorth', 1359, -1713, 220, (k) => { for (const [a, b] of [S[0], [S[0][1], S[0][0]]] as [XZ, XZ][]) { const t = toward(a, b); goal(k.at(a[0] + cos(t) * 11.1, a[1] - sin(t) * 11.1, t)); } for (const q of [[1327, -1707], [1333.8, -1692.4]] as XZ[]) stand(k.at(q[0] + 0.9, q[1] + 0.4, toward([1314.2, -1752.8], [1359.4, -1652.9]) - PI / 2), 6.5, 3); });
  group(g, 'soccersouth', 1731, 472, 220, (k) => { for (const [a, b] of [S[1], [S[1][1], S[1][0]]] as [XZ, XZ][]) { const t = toward(a, b); goal(k.at(a[0] + cos(t) * 11, a[1] - sin(t) * 11, t)); } });
  group(g, 'southstands', 1668, 645, 200, (k) => { stand(k.at(1681, 633, -PI / 2), 9.6, 4); stand(k.at(1653.6, 663, 0.08), 9.6, 4); });
  for (const [[x, z]] of SOUTH) clear(g, x, z, 1.5);
  // The floodlit field shines at night.
  g.world.lamps([0.1, 0.3, 0.5, 0.7, 0.9].flatMap((u) => [0.2, 0.5, 0.8].map((v): XZ => [1671.7 + 83.7 * u + 35.4 * v, 471.4 + 55.5 * u - 53.4 * v])), 0.9);
  g.world.clearing([[869, -2988], [922, -2980], [943, -3111], [894, -3121]], { cars: false });
  group(g, 'archery', 906, -3053, 210, archery);
  group(g, 'mastssouth', 1740, 480, 380, (k) => { k.cast = 60; for (const [q, to] of SOUTH.slice(0, 4)) mast(k.at(...q, toward(q, to)), 19); });
  group(g, 'mastsfar', 1765, 690, 380, (k) => { k.cast = 60; for (const [q, to] of SOUTH.slice(4)) mast(k.at(...q, toward(q, to)), 19); });
}
