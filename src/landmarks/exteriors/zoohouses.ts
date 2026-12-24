import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { portal } from './churches';
import { along, own, pane, skin, vacate, type Row, type Skin } from './house';
import { box, clear, group, SERIF, write, type Kit, type Place } from './kit';
import { fascia } from './lakeview';
import { flat, inset, pitched, roofed, stage, walls, type XZ } from './roofs';
import { HOUSES, SHEDS } from './zoorings';

/** The houses of the zoo that stay closed to visitors, and the buildings around it: drawn from their outlines, after photos where there are
 *  any. Heights come from the laser survey. */
const B = M.BRICK, CUT = M.CONCRETE, ST = M.STONE, SH = M.SHINGLE, G = M.GLOSS;
const RED = 0x92503f, LIME = 0xd8cfba, PALE = 0xc9bfaa, GREEN = 0x4f7566, STEEL = 0x33443d, SLATE = 0x5d666b, WHITE = 0xeeeae0, GLASS = 0x3a4c52;

type Spec = { /** Edge with the front. */ front: number; y: number; skin: Skin; more?: (p: Place, R: XZ[], l: number, k: Kit) => void; /** Other mapped parts to leave out. */ also?: XZ[]; r?: number };

const sash = (y: number, step = 3.6, o: Partial<Row> = {}): Row => ({ y, w: 1.4, h: 2.2, step, trim: WHITE, lintel: LIME, grid: [3, 4], ...o });
const shopfront = (y: number, h: number, step = 3.6, o: Partial<Row> = {}): Row => ({ y, w: step - 0.7, h, step, trim: STEEL, lintel: STEEL, grid: [3, 2], glass: GLASS, on: true, ...o });
/** Letters on the wall over a front, standing on their own. */
const name = (p: Place, t: string, y: number, w: number, h: number, x = 0.1, ground = '#d8cfba', ink = '#4a4034', z = 0) => p.board(w, h, (c, W, H) => { box(c, 0, 0, W, H, ground); write(c, t, W / 2, H / 2, W * 0.95, H * 0.74, ink, { font: SERIF, weight: 700 }); }, x, y, z, { px: 90 });
/** Glazed double doors in a frame, under a small canopy. */
function doors(p: Place, z: number, w: number, h: number, frame = STEEL, canopy = 0) {
  const D = p.draw; D.box(0.12, h / 2 - 0.1, z, 0.24, h + 0.2, w + 0.3, frame, 0, 'kb');
  const n = Math.max(2, Math.round(w / 1.1)); for (let i = 0; i < n; i++) { const u = z - w / 2 + (w * (i + 0.5)) / n; D.quad([0.255, 0.1, u + w / n / 2 - 0.06], [0.255, 0.1, u - w / n / 2 + 0.06], [0.255, 2.35, u - w / n / 2 + 0.06], [0.255, 2.35, u + w / n / 2 - 0.06], GLASS, M.WINDOW); D.box(0.29, 1.15, u + (i % 2 ? -1 : 1) * (w / n / 2 - 0.16), 0.05, 0.5, 0.05, 0xc9c4b8, G); }
  if (h > 2.8) D.quad([0.255, 2.5, z + w / 2], [0.255, 2.5, z - w / 2], [0.255, h - 0.1, z - w / 2], [0.255, h - 0.1, z + w / 2], GLASS, M.WINDOW);
  if (canopy) { D.box(canopy / 2, h + 0.2, z, canopy, 0.16, w + 1.6, frame); D.quad([0.2, h + 0.1, z - w / 2], [canopy - 0.2, h + 0.1, z - w / 2], [canopy - 0.2, h + 0.1, z + w / 2], [0.2, h + 0.1, z + w / 2], 0xfff1cf, M.LAMP); }
}
/** Clipped evergreens along a wall. */
const cones = (p: Place, zs: number[], x = 0.9) => { for (const z of zs) { const y = p.under(x, z); p.draw.cyl(x, z, y - 0.1, y + 1.75, 0.5, 0.04, 7, 0x4d7a3c, M.FOLIAGE); p.post(x, z, 0.35, y - 0.2, y + 1.6); } };
/** Round brick tower with glass between its piers and a cone of green metal. */
function turret(p: Place, x: number, z: number, r: number, h: number, y0 = 0) {
  const D = p.draw, n = 12; stage(D, x, z, y0 - 2.5, 0.8, r, r, n, RED, B); stage(D, x, z, 0.8, h, r - 0.12, r - 0.12, n, GLASS, M.WINDOW); stage(D, x, z, h - 0.5, h, r + 0.12, r + 0.12, n, LIME, CUT); stage(D, x, z, h, h + 2.3, r + 0.7, 0.2, n, GREEN, M.CORRUGATED); D.cyl(x, z, h + 2.2, h + 3, 0.12, 0.03, 6, STEEL);
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; D.cyl(x + Math.cos(a) * (r - 0.05), z + Math.sin(a) * (r - 0.05), 0.6, h - 0.4, 0.27, 0.27, 6, RED, B, false); } for (const y of [h * 0.38, h * 0.68]) stage(D, x, z, y, y + 0.14, r, r, n, STEEL);
  p.block(Array.from({ length: n }, (_, i): XZ => [x + Math.cos((i / n) * 6.283) * r, z + Math.sin((i / n) * 6.283) * r]), y0 - 2.5, h + 0.6);
}
/** Steel posts and slats over a roof terrace. */
function trellis(p: Place, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, color = STEEL) {
  const D = p.draw, n = Math.max(2, Math.round((z1 - z0) / 4)); for (let i = 0; i <= n; i++) { const z = z0 + ((z1 - z0) * i) / n; for (const x of [x0, x1]) D.beam([x, y0, z], [x, y1, z], 0.13, color); D.beam([x0 - 0.8, y1, z], [x1 + 1.2, y1 + 0.35, z], 0.16, color); D.beam([x1, y1 - 1.2, z], [x1 + 1.1, y1 + 0.3, z], 0.08, color); }
  for (let i = 0, m = Math.round((x1 - x0 + 2) / 0.7); i <= m; i++) { const f = i / m, x = x0 - 0.8 + (x1 - x0 + 2) * f; D.box(x, y1 + 0.14 + 0.35 * f, (z0 + z1) / 2, 0.1, 0.06, z1 - z0 + 0.6, 0x5a6a5e); }
}

const S: Record<string, Spec> = {
  // 1904: brown brick with a pattern of darker ones, a dark cornice, and a gabled front with a half-round window.
  bird: { front: 2, y: 6.15, skin: { h: 4.9, wall: 0x85584a, base: [0.5, 0x5b4a42, 0.1], bands: [[4.05, 0.16, 0.1, 0x5b4a42], [4.5, 0.2, 0.2, 0x5b4a42], [4.7, 0.24, 0.42, 0x4c3f3a]], roof: 0x6d6a66, foot: -1.6 }, more: (p, R, l) => {
    const D = p.draw, dark = 0x4c3f3a;
    along(p, R, (w, i) => { if (w < 7 || i === 2) return; const n = Math.round(w / 2.6); for (let j = 0; j < n; j++) { const z = -w / 2 + (w * (j + 0.5)) / n; for (const [y, s] of [[2.9, 0.42], [2.9, 0.2]] as const) D.quad([0.02 + (0.42 - s) * 0.02, y, z + s], [0.02 + (0.42 - s) * 0.02, y - s, z], [0.02 + (0.42 - s) * 0.02, y, z - s], [0.02 + (0.42 - s) * 0.02, y + s, z], s > 0.3 ? 0x5e4038 : 0x9c6d5b); if (j % 3 === 1) D.box(0.04, 1.75, z, 0.08, 0.14, 2.3, dark, 0, 'k'); } });
    roofed(p, [-10, 0], [-49, 0], 10.4, 4.9, 8.4, SLATE, SH, { hipA: 6, hipB: 6, over: 0.3 }); D.box(-29, 8.5, 0, 17, 1.1, 2.6, 0x7c8a8c, M.GLASS); pitched(D, [-20.4, 0], [-37.6, 0], 1.5, 9.05, 9.8, SLATE, SH, { over: 0.2 });
    p.box(0.1, 3, 0, 0.6, 7.6, l + 0.5, 0x8d5c4b, B, 'kb'); for (const s of [1, -1]) for (let i = 0; i < 9; i++) D.box(0.42, 0.35 + i * 0.5, s * (l / 2 - 0.5), 0.14, 0.4, 1.4, i % 2 ? 0x9a6452 : 0x8a5747, B, 'k');
    D.box(0.35, 4.75, 0, 0.9, 0.3, l + 0.9, dark); roofed(p, [0.55, 0], [-12, 0], l / 2 + 0.2, 6.7, 10.3, SLATE, SH, { wall: 0x7a5143, wallCode: B, over: 0.55 }); for (const s of [1, -1]) D.beam([1.0, 6.45, s * (l / 2 + 0.7)], [1.0, 10.35, 0], 0.34, dark); D.cyl(0.9, 0, 10.2, 11.2, 0.22, 0.03, 6, dark);
    const N = 9, r = 1.9; for (let i = 0; i < N; i++) { const a = (Math.PI * i) / N, b = (Math.PI * (i + 1)) / N, q = (t: number, e: number, x: number) => [x, 5.15 + Math.sin(t) * e, Math.cos(t) * e]; D.quad(q(a, 0, 0.6), q(b, 0, 0.6), q(b, r, 0.6), q(a, r, 0.6), 0x2c3436, M.LOUVER, true); D.quad(q(b, r, 0.72), q(b, r + 0.42, 0.72), q(a, r + 0.42, 0.72), q(a, r, 0.72), dark); D.quad(q(b, r + 0.42, 0.72), q(b, r + 0.42, 0.4), q(a, r + 0.42, 0.4), q(a, r + 0.42, 0.72), dark); } D.box(0.7, 7.3, 0, 0.3, 0.7, 0.5, dark);
    p.frame(0.4, 0, 0); doors(p, 0, 4.2, 3.4, 0x3b3532); p.frame(); name(p, 'BIRD HOUSE', 4.2, 4.6, 0.55, 0.45, '#8d5c4b', '#e8dcc4'); cones(p, [-l / 2 - 1.2, -l / 2 - 2.5].concat([l / 2 + 1.4]), -1.0);
  } },
  // 1927: red brick, tall round windows with stone trim, a long slate roof with a glass monitor.
  primate: { front: 7, y: 6.1, skin: { h: 6.9, wall: RED, base: [1.0, PALE, 0.14], quoins: LIME, bands: [[6.2, 0.2, 0.14, LIME], [6.5, 0.42, 0.42, LIME]], roof: 0x6d6a66, rows: [{ y: 1.5, w: 1.9, h: 4.0, step: 4.2, trim: WHITE, lintel: LIME, grid: [3, 4], arch: true, key: true, min: 3.6, off: [7] }] }, more: (p, _R, l) => {
    const D = p.draw; roofed(p, [-1.8, 0], [-59.6, 0], 14.1, 6.9, 13.4, SLATE, SH, { hipA: 9, hipB: 9, over: 0.5 });
    p.box(-30, 13.2, 0, 26, 1.7, 3.6, 0x9ab0b0, M.WINDOW, 'b'); for (let i = 0; i <= 13; i++) for (const s of [1, -1]) D.box(-43 + i * 2, 13.2, s * 1.83, 0.14, 1.7, 0.08, GREEN); pitched(D, [-16.8, 0], [-43.2, 0], 2, 14.05, 15, GREEN, M.CORRUGATED, { hipA: 1.5, hipB: 1.5, over: 0.3 });
    roofed(p, [0.2, 0], [-9, 0], l / 2, 6.95, 10.6, SLATE, SH, { wall: RED, wallCode: B, over: 0.4 }); for (const s of [1, -1]) D.beam([0.4, 6.95, s * (l / 2 + 0.2)], [0.4, 10.65, 0], 0.36, LIME); D.disc(0.24, 8.5, 0, 0.85, 14, LIME); D.disc(0.27, 8.5, 0, 0.62, 14, GLASS, M.WINDOW);
    portal(p, 0, 0, 2.3, 4.5, LIME, { d: 0.4 }); for (const s of [1, -1]) pane(D, 0, 1.6, s * 4.7, { w: 1.7, h: 3.7, trim: WHITE, lintel: LIME, grid: [3, 4], arch: true, key: true, on: true }); name(p, 'PRIMATE HOUSE', 5.86, 5.6, 0.5, 0.18);
  } },
  // An aquarium once, now small mammals and reptiles: brick, and since 1997 a big dome of glass behind it.
  mammal: { front: 10, y: 5.3, also: [[1292.4, -65.2]], skin: { h: 5.1, wall: RED, base: [0.8, PALE, 0.12], bands: [[3.95, 0.18, 0.1, LIME], [4.75, 0.35, 0.3, LIME]], roof: 0x8a867d, rows: [{ y: 1.2, w: 1.5, h: 2.4, step: 3.6, trim: GREEN, lintel: LIME, grid: [2, 3], min: 4, off: [10] }] }, more: (p, _R, l) => {
    const D = p.draw, [c] = own(p, [[1291.5, -65.5]]), P: [number, number][] = [[4.9, 15.4], [7.2, 15.2], [9.8, 13.2], [11.7, 9.4], [12.7, 4.6], [13, 0.6]], n = 20;
    for (let i = 0; i + 1 < P.length; i++) { stage(D, c[0], c[1], P[i][0], P[i + 1][0], P[i][1], P[i + 1][1], n, i ? 0x9fbfbb : RED, i ? M.WINDOW : B); stage(D, c[0], c[1], P[i + 1][0] - 0.09, P[i + 1][0] + 0.09, P[i + 1][1] + 0.1, P[i + 1][1] + 0.1, n, GREEN); }
    for (let j = 0; j < n; j++) for (let i = 1; i + 1 < P.length; i++) { const a = (j / n) * Math.PI * 2, q = (e: number) => [c[0] + Math.cos(a) * (P[e][1] + 0.05), P[e][0], c[1] + Math.sin(a) * (P[e][1] + 0.05)]; D.beam(q(i), q(i + 1), 0.16, GREEN); } D.cyl(c[0], c[1], 13, 14, 0.7, 0.5, 10, GREEN);
    p.block(Array.from({ length: 12 }, (_, i): XZ => [c[0] + Math.cos(i * 0.5236) * 14, c[1] + Math.sin(i * 0.5236) * 14]), 5, 9.8); p.block(Array.from({ length: 12 }, (_, i): XZ => [c[0] + Math.cos(i * 0.5236) * 9, c[1] + Math.sin(i * 0.5236) * 9]), 9.5, 11.8);
    pitched(D, [0.9, 0], [-7, 0], l / 2 - 3, 4.9, 8, GREEN, M.CORRUGATED, { wall: 0x9fbfbb, wallCode: M.WINDOW, over: 0.4 }); for (const z of [-4.6, 4.6]) p.column(0.7, z, -0.4, 4.9, 0.32, LIME, CUT, 10); doors(p, 0, 5.2, 3.5, GREEN); name(p, 'SMALL MAMMALS AND REPTILES', 4.4, 8.4, 0.5, 0.42);
  } },
  // Food and shade in the middle: brick bastions, glass, and a terrace under steel slats.
  pavilion: { front: 3, y: 6.9, skin: { h: 4.0, foot: -3.7, wall: RED, base: [0.5, PALE, 0.1], bands: [[3.3, 0.3, 0.12, LIME], [3.8, 0.24, 0.24, GREEN]], roof: 0xa79d8b, rows: [shopfront(0.5, 2.6, 3.8, { min: 4 })] }, more: (p, _R, l) => {
    const D = p.draw; p.box(-13, 5.5, 0, 14, 3, l - 6, 0xa4614d, B, 'b'); D.box(-13, 7.05, 0, 14.8, 0.2, l - 5.2, GREEN); D.quad([-5.97, 4.3, l / 2 - 4], [-5.97, 4.3, 4 - l / 2], [-5.97, 6.6, 4 - l / 2], [-5.97, 6.6, l / 2 - 4], GLASS, M.WINDOW); for (let i = 0; i <= 8; i++) D.box(-5.95, 5.45, (4 - l / 2) + ((l - 8) * i) / 8, 0.12, 2.4, 0.14, STEEL);
    trellis(p, -5, -0.8, -l / 2 + 0.6, l / 2 - 0.6, 4, 7.1); D.box(-0.25, 4.95, 0, 0.06, 0.06, l, STEEL); for (let i = 0; i <= 20; i++) D.box(-0.25, 4.5, -l / 2 + (l * i) / 20, 0.05, 1, 0.05, STEEL); for (let i = 0; i < 7; i++) D.ball(0.0, 4.15, -l / 2 + 2 + i * 4.2, 0.35, 0.3, 1.1, 7, i % 2 ? 0xb0405a : 0x8c3050, M.FOLIAGE);
    turret(p, ...own(p, [[1412, -104.5]])[0], 5, 5.6); doors(p, 0, 4.4, 3, STEEL, 2); fascia(p, 'PARK PAVILION', -8.5, 3.45, 6, 0.6, '#f3ecd8', '#33443d', { out: 0.26, lit: true });
  } },
  // 2004: low, of rough stone and glass, dug into its hill, with a band of light above.
  apes: { front: 9, y: 7.4, also: [[1486.3, -19.1], [1513.4, -28.7]], skin: { h: 4.2, foot: -4.6, wall: 0xb8aa92, code: M.ROCK, bands: [[3.75, 0.45, 0.35, 0x7a7f7c]], roof: 0x8d8f86, rows: [shopfront(0.6, 2.7, 4.4, { min: 6 })] }, more: (p, R, l) => {
    const D = p.draw, U = inset(R, 4.2); walls(D, U, 4.1, 7.4, 0x9fb6b4, M.WINDOW); along(p, U, (w) => { for (let i = 0, n = Math.max(1, Math.round(w / 1.8)); i <= n; i++) D.box(0.04, 5.75, -w / 2 + (w * i) / n, 0.1, 3.3, 0.12, 0x59605e); D.box(0.7, 7.55, 0, 2.0, 0.32, w + 1.4, 0x7a7f7c); }); flat(D, U, 7.68, 0x8d8f86); p.block(U, 4, 7.7);
    doors(p, 0, 5, 3.2, 0x59605e, 3); fascia(p, 'CENTER FOR AFRICAN APES', l / 2 - 7, 3.2, 9, 0.6, '#f3ecd8', '#4c4a3f', { out: 0.3 });
  } },
  // The shop on the mall: brick, dark glass, a round tower with a green cone.
  shop: { front: 4, y: 4.75, also: [[1374.2, -221.6]], skin: { h: 4.1, wall: RED, base: [0.45, PALE, 0.1], bands: [[3.3, 0.32, 0.12, LIME], [3.85, 0.25, 0.3, GREEN]], roof: 0x9b9384, rows: [shopfront(0.5, 2.6, 3.4, { min: 3.8 }), sash(1.1, 3.6, { only: [9, 11] })] }, more: (p, R, l) => {
    const D = p.draw; p.box(-13.5, 5.8, 0, 10, 3.6, l + 2, RED, B, 'b'); roofed(p, [-13.5, -l / 2 - 1], [-13.5, l / 2 + 1], 5, 7.6, 9.6, GREEN, M.CORRUGATED, { hipA: 4, hipB: 4, over: 0.8 }); void R;
    for (let i = 0; i < 7; i++) pane(D, -8.5, 4.7, -l / 2 + 1.8 + i * 3.6, { w: 2, h: 2, trim: STEEL, lintel: LIME, grid: [2, 2], on: true });
    trellis(p, -7, -1, -l / 2 + 1, l / 2 - 1, 4.1, 7); for (let i = 0; i < 6; i++) D.ball(0.05, 4.25, -l / 2 + 2 + i * 4.3, 0.35, 0.3, 1.1, 7, i % 2 ? 0xb0405a : 0x8c3050, M.FOLIAGE);
    turret(p, ...own(p, [[1391.4, -221]])[0], 3.7, 6.6); turret(p, ...own(p, [[1356.4, -225.6]])[0], 3.3, 5.2); doors(p, -2, 4.4, 3, STEEL, 2.4); fascia(p, 'WILD THINGS', 5.4, 3.5, 5.6, 0.72, '#f3ecd8', '#33443d', { out: 0.28, lit: true });
  } },
  // 2018: glass between walls of layered stone, under tilted roofs of cut metal.
  visitor: { front: 6, y: 4.75, r: 6, skin: { h: 3.9, wall: 0xc4b99f, code: ST, roof: 0x8d8f86, bands: [[3.7, 0.25, 0.2, 0x9b7f45]], rows: [shopfront(0.12, 3.3, 2.4, { trim: 0xa7aca8, lintel: 0xa7aca8, off: [0, 7], grid: [2, 2], min: 4 }), shopfront(0.8, 2.4, 6, { only: [0, 7], w: 3, trim: 0xa7aca8, lintel: 0xa7aca8 })] }, more: (p, _R, l) => {
    const D = p.draw, T = p.thin, gold = 0xa88c4d;
    // Each roof is a sheet of slits on beams, lifted at one edge.
    const sheet = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number) => { const n = Math.round((x1 - x0) / 0.42), h = (x: number) => y0 + ((y1 - y0) * (x - x0)) / (x1 - x0); for (let i = 0; i < n; i++) { const x = x0 + ((x1 - x0) * i) / n, w = 0.27; for (let j = 0, m = Math.max(1, Math.round((z1 - z0) / 5)); j < m; j++) { const u = z0 + ((z1 - z0) * (j + 0.05 + (i % 3) * 0.02)) / m, v = z0 + ((z1 - z0) * (j + 0.93)) / m; T.quad([x, h(x), v], [x + w, h(x + w), v], [x + w, h(x + w), u], [x, h(x), u], i % 4 ? gold : 0x8d743d, G); } } for (let j = 0, m = Math.round((z1 - z0) / 5); j <= m; j++) D.beam([x0, y0 - 0.16, z0 + ((z1 - z0) * j) / m], [x1, y1 - 0.16, z0 + ((z1 - z0) * j) / m], 0.2, gold); for (const [x, y] of [[x0, y0], [x1, y1]]) D.beam([x, y - 0.08, z0 - 0.1], [x, y - 0.08, z1 + 0.1], 0.24, gold); };
    sheet(-13.5, 2.6, -l / 2 - 1, l / 2 + 1.5, 4.5, 8.2); sheet(-31, -14.5, -13.5, 9, 7.0, 4.4); for (const z of [-l / 2 + 1, 0, l / 2 - 1]) { D.beam([0.4, 3.9, z], [0.4, 7.6, z], 0.14, 0x6f7672); D.beam([-7, 3.9, z], [-7, 5.9, z], 0.14, 0x6f7672); } for (const z of [-11, 0, 7]) D.beam([-29, 3.9, z], [-29, 6.6, z], 0.14, 0x6f7672);
    p.box(0.25, 1.7, -l / 2 + 1.6, 0.6, 4.6, 3.4, 0xc4b99f, ST); doors(p, 3, 4.4, 3.3, 0xa7aca8); fascia(p, 'SEARLE VISITOR CENTER', 3, 3.55, 6, 0.44, '#f6f3ea', '#5a5140', { out: 0.3, lit: true });
  } },
  antelope: { front: 11, y: 4.7, also: [[1461.7, 83.1]], skin: { h: 4.3, wall: 0x9c6a52, base: [1.2, 0xb3a68f, 0.16], bands: [[4.0, 0.3, 0.2, 0x6b7a66]], roof: 0x77766f, rows: [{ y: 1.9, w: 1.5, h: 1.5, step: 3.4, trim: 0x5a6a58, lintel: PALE, grid: [3, 2], min: 4 }] }, more: (p) => {
    const tile = 0x5f7a68; for (const [a, b, h] of [[[1449, 57.4], [1463.2, 80.6], 7.4], [[1465.6, 80], [1465.4, 114], 6.6]] as [XZ, XZ, number][]) { const [A, C] = own(p, [a, b]); roofed(p, A, C, h, 4.3, 7.2, tile, M.TILE, { hipA: 5, hipB: 5, over: 0.7 }); }
  } },
  foreman: { front: 7, y: 5.2, skin: { h: 4.0, wall: 0xa0634f, base: [0.5, PALE, 0.1], bands: [[3.25, 0.2, 0.1, LIME], [3.7, 0.35, 0.5, GREEN]], roof: 0x7d8a72, rows: [shopfront(0.5, 2.5, 3.2, { min: 4, trim: GREEN, lintel: GREEN })] }, more: (p, _R, l) => {
    const D = p.draw; pitched(D, [1.6, 0], [-24, 0], 4.4, 4.05, 6.1, GREEN, M.CORRUGATED, { hipB: 4, wall: 0x9fb6b4, wallCode: M.WINDOW, over: 0.6 }); p.block([[-24, -4.2], [1, -4.2], [1, 4.2], [-24, 4.2]], 3.9, 5); for (const z of [-3.6, 3.6]) p.column(1.5, z, -0.5, 4.05, 0.16, GREEN, 0, 8); doors(p, 0, 4, 3, GREEN); fascia(p, 'FOREMAN PAVILION', 0, 3.46, Math.min(6, l - 1), 0.42, '#f3ecd8', '#33443d', { out: 0.28 });
  } },
  // 1888: a brick cottage with a big shingle roof, once the ladies' comfort station.
  cottage: { front: 5, y: 5.6, r: 5, also: [[1319, 156]], skin: { h: 2.9, wall: 0x8f5a47, base: [0.7, 0x8d8375, 0.14], bands: [[2.7, 0.2, 0.12, 0x5d4a38]], rows: [{ y: 0.95, w: 1.0, h: 1.5, step: 2.7, trim: 0xe6dcc4, lintel: 0x6d5745, grid: [3, 3], on: true, min: 3 }] }, more: (p) => {
    const D = p.draw, W = 0x5d4a38, sh = 0x7a6450, [a, b, c, d] = own(p, [[1319.1, 147.7], [1328.3, 145.6], [1323.4, 149.5], [1326.1, 157.8]]);
    roofed(p, a, b, 5.0, 2.9, 6.5, sh, SH, { hipA: 0, hipB: 0, wall: 0xcdb48c, wallCode: M.BOARDS, over: 0.8 }); roofed(p, c, d, 5.0, 2.9, 6.1, sh, SH, { wall: 0xcdb48c, wallCode: M.BOARDS, over: 0.8 });
    const [f] = own(p, [[1322.6, 148]]); p.box(f[0], 6.3, f[1], 0.9, 2.6, 0.9, 0x8f5a47, B, 'b'); D.box(f[0], 7.65, f[1], 1.15, 0.18, 1.15, 0x8d8375);
    D.box(0.7, 2.6, 0, 1.7, 0.12, 2.6, W); for (const z of [-1.1, 1.1]) p.column(1.35, z, -0.4, 2.55, 0.09, W, M.BOARDS, 6); D.box(0.05, 1.05, 0, 0.1, 2.1, 1.0, 0x3f5a48, M.BOARDS); D.disc(0.12, 1.5, 0, 0.16, 8, 0xffe2a6, M.LAMP);
  } },
  // Wood, stone and tall panes under a raised roof.
  children: { front: 3, y: 5.2, skin: { h: 4.4, wall: 0xa98a60, code: M.BOARDS, base: [0.9, 0xb3a68f, 0.2], bands: [[4.15, 0.3, 0.8, 0x6b5a44]], roof: 0x7d8a72, rows: [shopfront(1.0, 2.9, 3.4, { trim: 0x6b5a44, lintel: 0x6b5a44, min: 5, grid: [2, 3] })] }, more: (p, _R, l) => {
    const D = p.draw; p.box(-5.6, 5.4, 4, 5, 2.2, l - 14, 0x9fb6b4, M.WINDOW, 'b'); for (let i = 0; i <= 14; i++) for (const s of [1, -1]) D.box(-5.6 + s * 2.52, 5.4, 4 - (l - 14) / 2 + ((l - 14) * i) / 14, 0.1, 2.2, 0.14, 0x6b5a44); D.quad([-9.5, 6.2, 4 + l / 2 - 6], [-1.6, 7.6, 4 + l / 2 - 6], [-1.6, 7.6, 10 - l / 2], [-9.5, 6.2, 10 - l / 2], 0x7d8a72, M.CORRUGATED, true); p.block([[-9.5, 10 - l / 2], [-1.6, 10 - l / 2], [-1.6, l / 2 - 2], [-9.5, l / 2 - 2]], 6.1, 7);
    doors(p, -l / 2 + 6, 4, 3.2, 0x6b5a44, 2.6); name(p, "CHILDREN'S ZOO", 3.7, 6, 0.5, 0.86, '#6b5a44', '#f0e4c4', -l / 2 + 13);
  } },
  // 1893, by Patton and Fisher for the Academy of Sciences: limestone, a portico of four columns over three arches, a red tile roof.
  admin: { front: 8, y: 7.75, skin: { h: 14.6, wall: LIME, code: ST, base: [1.0, PALE, 0.25], bands: [[4.5, 0.35, 0.2, 0xe6dec9], [9.0, 0.3, 0.14, 0xe6dec9], [13.4, 0.4, 0.2, 0xe6dec9], [13.8, 0.3, 0.6, 0xe6dec9], [14.1, 0.5, 0.95, 0xe0d7c1]], rows: [{ y: 1.7, w: 1.4, h: 1.9, step: 3.3, trim: 0x4c5a56, lintel: 0xe6dec9, grid: [2, 2], off: [8] }, { y: 5.6, w: 1.5, h: 2.3, step: 3.3, trim: 0x4c5a56, lintel: 0xe6dec9, grid: [2, 2] }, { y: 9.7, w: 1.6, h: 3.1, step: 3.3, trim: 0x4c5a56, lintel: 0xe6dec9, grid: [2, 2], arch: true, key: true }] }, more: (p, _R, l) => {
    const D = p.draw, st = 0xe0d7c1, [a, b] = own(p, [[1202.2, 117], [1217.2, 153.4]]); roofed(p, a, b, 9.6, 14.6, 18.4, 0xb5563c, M.TILE, { hipA: 8, hipB: 8, over: 1.2 });
    // Porch: three arches below, a balcony, the columns, and the gable.
    const X = 4.2, w = l - 1.6; for (let i = 0; i <= 3; i++) { const z = -w / 2 + 0.7 + ((w - 1.4) * i) / 3; p.box(X - 0.75, 2.1, z, 1.5, 5, 1.4, LIME, ST, 'b'); p.column(X - 0.75, z, 5, 12.6, 0.48, st, CUT, 14); D.box(X - 0.75, 5.2, z, 1.25, 0.4, 1.25, st); D.box(X - 0.75, 12.75, z, 1.3, 0.5, 1.3, st); D.box(0.1, 9, z, 0.24, 7.8, 0.9, st, CUT, 'k'); }
    for (let i = 0; i < 3; i++) { const u = (w - 1.4) / 3, z = -w / 2 + 0.7 + u * (i + 0.5), r = u / 2 - 0.7; for (let j = 0; j < 8; j++) { const q = -r + (r * 2 * j) / 8, v = q + r / 4, h = (e: number) => 2.4 + Math.sqrt(Math.max(0, r * r - e * e)); D.quad([X, h(v), z + v], [X, h(q), z + q], [X, 4.7, z + q], [X, 4.7, z + v], LIME, ST); D.quad([X, h(v), z + v], [X - 1.5, h(v), z + v], [X - 1.5, h(q), z + q], [X, h(q), z + q], 0xb5ab96, ST, true); } }
    p.box(X / 2, 4.75, 0, X + 0.2, 0.5, w + 0.3, st, CUT); D.box(X, 5.55, 0, 0.3, 1.1, w, st, CUT, 'b'); p.box(X / 2, 13.5, 0, X + 0.4, 1.1, w + 0.4, st, CUT); roofed(p, [X + 0.4, 0], [-9, 0], w / 2 + 0.3, 14.05, 18.6, 0xb5563c, M.TILE, { wall: LIME, wallCode: CUT, over: 0.5 }); for (const s of [1, -1]) D.beam([X + 0.6, 14.0, s * (w / 2 + 0.6)], [X + 0.6, 18.65, 0], 0.5, st); D.disc(X + 0.44, 15.8, 0, 1, 16, st); D.disc(X + 0.47, 15.8, 0, 0.72, 16, PALE);
    name(p, 'LINCOLN PARK ZOO', 13.5, 9.6, 0.7, X / 2 + (X + 0.4) / 2 + 0.03, '#e0d7c1'); doors(p, 0, 2.8, 3.6, 0x4c5a56); p.stairs(X + 3.2, p.under(X + 3.2, 0), 0, X, 0.3, 0, w - 1, st, CUT); p.floor(0, -w / 2, X, w / 2, 0.3, 0xc9bfaa, CUT, 1.2);
    // A dark stone with the name, and a big cat with a cub in bronze on it, where the paths meet.
    const x = 21, y = p.under(x, 0); stage(D, x, 0, y - 0.3, y + 0.75, 2.6, 2.6, 8, 0xc4bca9, CUT, { turn: 0.3927 }); stage(D, x, 0, y + 0.75, y + 1.05, 2.75, 2.75, 8, 0x4a4f55, G, { turn: 0.3927, cap: true }); stage(D, x, 0, y + 1.05, y + 1.5, 2.0, 1.4, 8, 0x3e4349, G, { turn: 0.3927, cap: true }); p.post(x, 0, 2.5, y - 0.4, y + 1.1); p.post(x, 0, 1.2, y + 1, y + 2);
    p.board(1.8, 0.42, (q, W, H) => { box(q, 0, 0, W, H, '#c4bca9'); write(q, 'LINCOLN PARK ZOO', W / 2, H / 2, W * 0.94, H * 0.6, '#4a4034', { font: SERIF, weight: 700 }); }, x + 2.42, y + 0.36, 0, { px: 140 });
    const br = 0x6a4c36, t = y + 1.5; D.tube([[x, t + 0.24, -1.05], [x, t + 0.36, -0.5], [x, t + 0.36, 0.2], [x, t + 0.46, 0.7]], [0.2, 0.3, 0.27, 0.2], 9, br, G); D.ball(x + 0.06, t + 0.72, 0.95, 0.2, 0.2, 0.23, 9, br, G); D.ball(x + 0.1, t + 0.66, 1.15, 0.1, 0.09, 0.12, 7, br, G); for (const s of [1, -1]) { D.ball(x + s * 0.13, t + 0.9, 0.88, 0.05, 0.07, 0.03, 5, br, G); D.tube([[x + s * 0.16, t + 0.26, 0.6], [x + s * 0.2, t + 0.08, 1.0], [x + s * 0.2, t + 0.07, 1.5]], [0.12, 0.08, 0.08], 7, br, G); D.tube([[x + s * 0.24, t + 0.3, -0.7], [x + s * 0.34, t + 0.1, -0.5], [x + s * 0.34, t + 0.08, -0.05]], [0.17, 0.1, 0.07], 7, br, G); } D.tube([[x, t + 0.22, -1.1], [x + 0.35, t + 0.08, -1.45], [x + 0.75, t + 0.06, -1.2]], [0.06, 0.05, 0.05], 6, br, G);
    D.tube([[x + 0.62, t + 0.16, -0.5], [x + 0.62, t + 0.24, -0.1], [x + 0.62, t + 0.3, 0.2]], [0.12, 0.16, 0.12], 8, br, G); D.ball(x + 0.64, t + 0.5, 0.34, 0.14, 0.13, 0.15, 8, br, G);
  } },
  cultural: { front: 2, y: 7.8, also: [[1174.3, 40]], skin: { h: 6.9, wall: RED, base: [1.0, PALE, 0.14], quoins: LIME, bands: [[5.75, 0.2, 0.12, LIME], [6.45, 0.5, 0.4, LIME]], roof: 0x77766f, rows: [{ y: 1.5, w: 1.9, h: 3.7, step: 4.2, trim: WHITE, lintel: LIME, grid: [3, 4], arch: true, key: true }] }, more: (p) => {
    const D = p.draw; p.box(-8, 8.5, 0, 11, 3.4, 17, RED, B, 'b'); D.box(-8, 10.0, 0, 11.6, 0.4, 17.6, LIME); for (let i = 0; i < 5; i++) pane(D, -2.5, 7.4, -6.4 + i * 3.2, { w: 1.6, h: 1.9, trim: WHITE, lintel: LIME, grid: [3, 3], on: i % 2 === 0 });
    p.box(1.3, 4.6, 0, 2.6, 0.8, 7, LIME, CUT); for (const z of [-3, -1.1, 1.1, 3]) p.column(2.2, z, -0.4, 4.2, 0.24, LIME, CUT, 12); D.box(1.3, 0, 0, 3, 0.4, 7.4, PALE, CUT, 'b'); doors(p, 0, 2.6, 3.4, 0x4c5a56); name(p, 'CULTURAL CENTER', 4.6, 5.6, 0.5, 2.62);
  } },
  // The old power house, with the chimney one sees from the gate.
  power: { front: 2, y: 4.3, also: [[1410, -270.9], [1417.5, -298.2], [1419.1, -287.9]], skin: { h: 7.0, wall: 0x86523f, base: [0.8, 0xa79a86, 0.12], bands: [[5.9, 0.2, 0.12, 0x6d4234], [6.7, 0.3, 0.25, PALE]], roof: 0x77766f, rows: [{ y: 1.4, w: 2.2, h: 3.6, step: 5, trim: 0x4c5a56, lintel: 0xa0634f, grid: [4, 5], arch: true, min: 5 }] }, more: (p) => {
    const D = p.draw, [c] = own(p, [[1417, -297.5]]); D.cyl(c[0], c[1], 6.8, 8.6, 2.0, 1.9, 14, 0x86523f, B); for (let i = 0; i < 6; i++) { const y = 8.6 + i * 3.6, r = 1.6 - i * 0.09; D.cyl(c[0], c[1], y, y + 3.6, r, r - 0.09, 14, i % 2 ? 0x8f5743 : 0x86523f, B, i === 5); D.cyl(c[0], c[1], y, y + 0.1, r + 0.07, r + 0.07, 14, 0x3a3532); } D.cyl(c[0], c[1], 29.6, 30.6, 1.35, 1.45, 14, 0x6d4234, B); p.post(c[0], c[1], 1.6, 6.8, 30);
    p.box(-9, 7.6, 6, 5, 1.4, 8, 0x9a958b, CUT, 'b');
  } },
  works: { front: 7, y: 4.4, skin: { h: 4.1, wall: 0x9a6a55, base: [0.5, 0xa79a86, 0.1], bands: [[3.85, 0.28, 0.2, PALE]], roof: 0x77766f, bare: [0, 1, 2, 3, 4, 5, 6], rows: [{ y: 0.05, w: 3.2, h: 2.9, step: 5.4, trim: 0x59605e, lintel: 0x59605e, grid: [1, 5], glass: 0xa9a598, only: [7] }, sash(1.3, 4.6, { only: [8, 9], h: 1.5, w: 1.6, trim: 0x59605e, lintel: PALE, grid: [2, 2] })] } },
  hospital: { front: 10, y: 7.4, skin: { h: 4.5, foot: -4.8, wall: 0x9a6a55, base: [0.6, 0xb3a68f, 0.12], bands: [[3.9, 0.2, 0.1, PALE], [4.25, 0.3, 0.24, PALE]], roof: 0x77766f, rows: [{ y: 1.2, w: 2.2, h: 1.7, step: 4, trim: 0x59605e, lintel: PALE, grid: [2, 1], min: 4 }] }, more: (p) => { p.box(-8, 5.3, 4, 6, 1.7, 12, 0xa9a598, CUT, 'b'); doors(p, 2, 2.4, 2.9, 0x59605e, 1.8); fascia(p, 'ZOO HOSPITAL', 8, 3.5, 5, 0.5, '#3c4a46', '#d9cfba', { out: 0.14 }); } },
  learning: { front: 0, y: 7.4, skin: { h: 4.7, foot: -3.6, wall: 0xb09a7a, code: M.BOARDS, base: [0.9, 0xb3a68f, 0.16], bands: [[4.4, 0.3, 0.6, 0x5f6b62]], roof: 0x7d8a72, rows: [shopfront(1.0, 2.7, 3.6, { min: 5, trim: 0x5f6b62, lintel: 0x5f6b62 })] }, more: (p) => { doors(p, 4, 3.6, 3.2, 0x5f6b62, 2.4); fascia(p, 'LEARNING CENTER', -5, 3.95, 6, 0.42, '#f3ecd8', '#5f6b62', { out: 0.2 }); } },
  tundra: { front: 4, y: 8.0, skin: { h: 4.3, foot: -4, wall: 0xb5ae9f, code: M.ROCK, bands: [[3.95, 0.35, 0.3, 0x8e8879]], roof: 0x8a8f80, rows: [shopfront(0.7, 2.5, 5, { min: 9 })] }, more: (p, _R, l) => { fascia(p, 'ARCTIC TUNDRA', 0, 3.55, Math.min(6, l - 2), 0.5, '#f4f6f4', '#4c6a78', { out: 0.3 }); } },
  // Rowing shells behind big doors towards the lagoon.
  boats: { front: 12, y: 4.6, skin: { h: 5.4, foot: -3, wall: 0x6d7a6c, code: M.BOARDS, base: [0.7, 0xa79a86, 0.12], bands: [[5.1, 0.3, 0.3, 0xe6e0d0]], roof: 0x77766f, rows: [{ y: 0.05, w: 3.8, h: 3.4, step: 6, trim: 0xe6e0d0, lintel: 0xe6e0d0, grid: [4, 4], glass: 0x8a9488, only: [12] }, sash(1.5, 4.4, { off: [12], min: 5, trim: 0xe6e0d0, lintel: 0xe6e0d0 })] }, more: (p, _R, l) => {
    const D = p.draw; roofed(p, [-9, -l / 2 + 0.2], [-9, l / 2 - 0.2], 9, 5.4, 8.6, 0x59645e, M.CORRUGATED, { wall: 0x6d7a6c, wallCode: M.BOARDS, over: 0.8 }); fascia(p, 'LINCOLN PARK BOAT CLUB', 0, 4.45, 12, 0.8, '#f3ecd8', '#33443d', { out: 0.2 });
    for (let i = 0; i < 4; i++) { const x = 3 + (i % 2) * 0.7, z = 14 + (i >> 1) * 0, y = p.under(x, z) + 0.5 + (i >> 1) * 0.55; D.tube([[x, y, z - 7.5], [x, y, z - 4], [x, y, z + 4], [x, y, z + 7.5]], [0.03, [0.26, 0.16], [0.26, 0.16], 0.03], 8, i % 2 ? 0xe9e4d6 : 0xb0392e, G); } for (const z of [10, 18]) { const y = p.under(3.3, z); for (const x of [2.6, 4.1]) { D.beam([x, y - 0.1, z], [x, y + 1.3, z], 0.07, STEEL); } for (const h of [0.32, 0.87]) D.beam([2.6, y + h, z], [4.1, y + h, z], 0.06, STEEL); } p.block([[2.5, 6.5], [4.2, 6.5], [4.2, 21.5], [2.5, 21.5]], -1.5, 1.6);
  } },
  // 2003: a long low house of earth-coloured walls and wood, with a big timber porch.
  journey: { front: 11, y: 5.7, skin: { h: 5.9, foot: -1.8, wall: 0xb8976c, code: CUT, base: [1.1, 0x9b8468, 0.2], bands: [[4.1, 0.16, 0.08, 0x8c6a48], [5.5, 0.4, 0.35, 0x6b5138]], roof: 0x8f9a7c, rows: [{ y: 1.7, w: 2.6, h: 1.9, step: 7, trim: 0x6b5138, lintel: 0x6b5138, grid: [3, 1], min: 7, off: [11] }] }, more: (p) => {
    const D = p.draw, wood = 0x7a5a3a; for (const s of [-1, 1]) for (const x of [1.2, 5]) { p.column(x, s * 6, -1, 5.2, 0.24, wood, M.BOARDS, 8); } roofed(p, [6.2, 0], [-4, 0], 7.2, 5.1, 8.4, 0x8a7350, SH, { wall: 0x9b7a4f, wallCode: M.BOARDS, over: 0.7 }); for (const x of [1.2, 5]) D.beam([x, 5.05, -7], [x, 5.05, 7], 0.3, wood); for (const s of [1, -1]) D.beam([5, 3.8, s * 6], [5, 5, s * 4.8], 0.16, wood);
    doors(p, 0, 5.4, 3.3, wood); name(p, 'AFRICAN JOURNEY', 4.55, 7, 0.7, 5.2, '#6b5138', '#f0dcae'); for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const z = s * (9 + i * 2.4); D.box(0.06, 3.2, z, 0.12, 1.3, 1.3, 0x8c6a48, 0, 'k'); D.quad([0.13, 2.7, z + 0.5], [0.13, 2.7, z - 0.5], [0.13, 3.7, z], [0.13, 3.7, z], 0xd8b26a); }
    for (const [x, z, a, b] of [[-14, 0, 8, 10], [-46, -4, 9, 14], [-74, -4, 8, 8]]) { D.box(x, 6.2, z, a, 0.7, b, 0x8d8670, CUT, 'b'); pitched(D, [x, z - b / 2], [x, z + b / 2], a / 2, 6.55, 7.6, 0x9fb6b4, M.GLASS, { over: 0.1 }); p.block([[x - a / 2, z - b / 2], [x + a / 2, z - b / 2], [x + a / 2, z + b / 2], [x - a / 2, z + b / 2]], 5.8, 7); }
  } },
  // A cage for the owls and vultures: poles and mesh, nothing else.
  prey: { front: 1, y: 6.6, skin: { h: 0.01, wall: 0xa79a86, code: ST, foot: -0.6 }, more: (p, R) => {
    const D = p.draw, H = 4.6; p.block(R, 0, H); along(p, R, (l) => { D.box(0, 0.25, 0, 0.3, 0.7, l + 0.3, 0xa79a86, ST, 'b'); for (let i = 0, n = Math.max(1, Math.round(l / 2.6)); i <= n; i++) D.beam([0, 0, -l / 2 + (l * i) / n], [0, H, -l / 2 + (l * i) / n], 0.1, STEEL); for (const y of [2.4, H]) D.beam([0, y, -l / 2], [0, y, l / 2], 0.08, STEEL); p.thin.quad([0, 0.6, l / 2], [0, 0.6, -l / 2], [0, H, -l / 2], [0, H, l / 2], 0x4a5650, M.CHAINLINK); });
    flat(p.thin, R, H, 0x4a5650, M.CHAINLINK); flat(D, inset(R, 0.1), 0.05, 0xa88a63); const c = R.reduce((s, q) => [s[0] + q[0] / R.length, s[1] + q[1] / R.length], [0, 0]); D.tube([[c[0], 0, c[1]], [c[0] + 0.2, 1.6, c[1] + 0.2], [c[0] - 0.3, 3.2, c[1] + 0.9]], [0.2, 0.15, 0.08], 7, 0x7c6448, M.BOARDS); D.beam([c[0] + 0.1, 1.9, c[1] - 1.3], [c[0] + 0.1, 2.1, c[1] + 1.6], 0.12, 0x7c6448, M.BOARDS); D.ball(c[0] + 1.4, 0.3, c[1] - 1, 0.8, 0.6, 0.6, 7, 0x9b8f7d, M.ROCK);
  } },
};

/** Register every house as a place of its own, because one frame should not have to build them all. */
export function zooHouses(g: Game) {
  // Open ground in front of the administration building, as on the photos, and under the big porch.
  for (const [x, z, r] of [[1228, 127, 7], [1238, 122, 6], [1246, 119, 5], [1322.5, -290, 6]]) clear(g, x, z, r, { furniture: false });
  for (const [id, s] of Object.entries(S)) {
    const { ring, mid } = HOUSES[id];
    vacate(g, ring, mid, s.r ?? 8); for (const q of s.also ?? []) vacate(g, [[q[0] - 3, q[1] - 3], [q[0] + 3, q[1] - 3], [q[0] + 3, q[1] + 3], [q[0] - 3, q[1] + 3]], q, 4);
    group(g, `zoo-${id}`, mid[0], mid[1], 'chunk', (k) => {
      const a = ring[s.front], b = ring[(s.front + 1) % ring.length], p = k.wall(a[0], a[1], b[0], b[1], s.y), R = own(p, ring);
      skin(p, R, s.skin); s.more?.(p, R, Math.hypot(b[0] - a[0], b[1] - a[1]), k);
    });
  }
  const LOOKS = {
    wood: { wall: 0x7f6a50, code: M.BOARDS, trim: 0x4d3f30, base: 0x8d8375 }, brick: { wall: RED, code: B, trim: GREEN, base: PALE }, red: { wall: 0xa23a30, code: M.BOARDS, trim: 0xefe7d4, base: 0x8d8375 },
    stone: { wall: 0xc4b99f, code: ST, trim: 0x59605e, base: 0xa79a86 }, rock: { wall: 0xa99d88, code: M.ROCK, trim: 0x59605e, base: 0x8d8375 },
  };
  for (const [id, list] of Object.entries(SHEDS)) {
    for (const [mid, , , , ring] of list) vacate(g, ring, mid, 5);
    group(g, `zoo-${id}`, list[0][0][0], list[0][0][1], 'chunk', (k) => {
      for (const [, top, style, t, ring] of list) {
        // Its longest side is the front.
        const L = LOOKS[style], len = (i: number) => { const q = ring[(i + 1) % ring.length]; return Math.hypot(q[0] - ring[i][0], q[1] - ring[i][1]); }, i = ring.reduce((m, _, j) => (len(j) > len(m) ? j : m), 0), a = ring[i], b = ring[(i + 1) % ring.length], p = k.wall(a[0], a[1], b[0], b[1]), h = top - p.y, l = len(i);
        skin(p, own(p, ring), { h, wall: L.wall, code: L.code, foot: -1.6, base: [0.45, L.base, 0.1], roof: 0x7d8a72, bands: [[h - 0.32, 0.36, 0.35, L.trim]], rows: [{ y: Math.min(1.5, h * 0.45), w: 0.9, h: Math.min(0.9, h * 0.28), step: 2.6, trim: L.trim, lintel: L.trim, grid: [2, 1], off: [i], min: 3 }] });
        if (h > 6) pane(p.draw, 0, 4.6, 0, { w: l - 2.5, h: 2.6, trim: L.trim, lintel: L.trim, grid: [6, 2], on: true });
        const D = p.draw, n = t === 'RESTROOMS' ? [-l / 4, l / 4] : [0]; for (const z of n) { D.box(0.05, 1.05, z, 0.1, 2.15, 1.05, L.trim, 0, 'kb'); D.box(0.09, 1.02, z, 0.06, 2.0, 0.85, style === 'red' ? 0x7f2a24 : 0x5d6a62, 0, 'kb'); D.box(0.14, 1.0, z + 0.3, 0.05, 0.14, 0.05, 0xc9c4b8, G); }
        if (t) fascia(p, t, 0, Math.min(h - 0.65, 2.85), Math.min(4.2, l - 1), 0.42, '#f3ecd8', '#33443d', { out: 0.14 });
      }
    });
  }
}
