import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { box, SANS, SERIF, write, type Draw, type Kit } from '../exteriors/kit';
import { arc, lancet, saint, steps } from '../exteriors/masonry';
import { flat, inset, pitched, skirt, type XZ } from '../exteriors/roofs';
import { rnd } from '../exteriors/townhouses';
import { flag, fronts, pole, railing } from './bucktown-walls';

const B = M.BRICK, CUT = M.CONCRETE, ST = M.STONE, G = M.GLOSS, SLATE = 0x555a60, LIME = 0xd6cab0;
export const PULASKI: XZ[] = [[-2838.71, 120.11], [-2838.03, 149.68], [-2830.1, 149.44], [-2829.99, 154.02], [-2824.8, 153.91], [-2824.95, 152.98], [-2777.7, 151.84], [-2777.55, 152.6], [-2772.67, 152.48], [-2772.79, 147.92], [-2764.71, 147.68], [-2765.38, 118.1], [-2778.04, 118.46], [-2777.81, 127.91], [-2782.99, 128.18], [-2782.87, 131.22], [-2792.17, 131.45], [-2792.6, 109.66], [-2800.98, 109.74], [-2800.96, 106.84], [-2805.53, 106.96], [-2805.55, 110.01], [-2811.96, 110.12], [-2811.52, 132.06], [-2820.52, 132.29], [-2820.64, 128.94], [-2825.83, 129.05], [-2826.06, 119.75]];
export const ANNEX: XZ[] = [[-2754.05, 148.67], [-2753.7, 163.15], [-2717.28, 162.22], [-2717.61, 147.6], [-2720.05, 147.57], [-2721.08, 103.82], [-2744.4, 104.4], [-2743.38, 148.45]];
export const DRUMMOND: XZ[] = [[-2053.0, 455.86], [-2052.45, 482.09], [-2046.66, 481.98], [-2046.28, 492.65], [-2018.08, 491.96], [-2018.29, 479.61], [-2010.67, 479.52], [-2010.86, 465.95], [-2012.7, 466.09], [-2012.91, 454.96]];
export const SCHOOL: XZ[] = [[-2557.95, -290.89], [-2557.44, -267.32], [-2521.34, -268.12], [-2521.94, -291.93]];
export const CICS: XZ[] = [[-2599.18, -290.01], [-2598.67, -266.06], [-2557.44, -267.32], [-2557.95, -290.89]];
export const RECTORY: XZ[] = [[-2561.53, -257.01], [-2561.19, -242.69], [-2539.39, -243.28], [-2539.27, -239.46], [-2534.7, -239.58], [-2534.81, -243.7], [-2526.73, -243.78], [-2526.97, -253.08], [-2531.54, -252.96], [-2531.65, -257.69]];

/** The place at the middle of a wall of an outline, +x out of it. */
const at = (k: Kit, ring: XZ[], i: number, y: number) => { const a = ring[i], b = ring[(i + 1) % ring.length]; return k.wall(a[0], a[1], b[0], b[1], y); };
/** Two leaves with glass in their upper halves and a light over them. */
function leaves(D: Shape, x: number, y: number, z: number, w: number, h: number, color: number, over = 0.6) {
  D.box(x + 0.04, y + h / 2, z, 0.08, h, w, color, 0, 'kb'); for (const s of [1, -1]) { D.box(x + 0.09, y + (h - over) * 0.66, z + s * w * 0.25, 0.03, (h - over) * 0.42, w * 0.26, 0x2d373d, M.WINDOW, 'k'); D.box(x + 0.13, y + 1.02, z + s * 0.1, 0.06, 0.3, 0.04, 0xc9cdd0, G); } D.box(x + 0.09, y + (h - over) / 2, z, 0.02, h - over, 0.04, 0x25282a, 0, 'k');
  if (over) D.box(x + 0.09, y + h - over / 2, z, 0.03, over - 0.16, w - 0.24, 0x2d373d, M.WINDOW, 'k');
}
/** Words cut into stone. */
const cut = (t: string[], stone: string, ink: string, font = SERIF): Draw => (c, w, h) => { box(c, 0, 0, w, h, stone); t.forEach((q, i) => { const y = (h * (i + 0.5)) / t.length, r = (h / t.length) * 0.66; write(c, q, w / 2 + 1.5, y + 1.5, w * 0.92, r, 'rgba(255,248,230,.9)', { font, weight: 700 }); write(c, q, w / 2, y, w * 0.92, r, ink, { font, weight: 700 }); }); };

/** Pulaski School, after a photograph of 2015: stepped piers, stone caps, triple windows, and the carved portal with children's mosaics round the door. */
export function pulaski(k: Kit) {
  const top = 13.6;
  fronts(k, PULASKI, 6.25, { walls: ['ttttt', 's.', 's', 'd', undefined, 'ttttststttt', undefined, 'd', 's', '.s', 'ttttt', 'dd', 'd', 's', 's', 'd', 'tttt', 'dd', undefined, 'd', undefined, 'd', '..........tt', 'dd', undefined, 's', 'd', 'dd'], sill: 1.75, storey: 4.1, floors: 3, win: 2.45, brick: 0xae8c66, trim: LIME, frame: 0xd8d2c2, top, pier: [0.8, 0.42, 0.25], bands: [0.75, 13], sash: 1.12, gap: 0.2, not: [[5, 0, 0, 6]] });
  {
    const p = at(k, PULASKI, 5, 6.25), S = p.draw, F = 0.95, z = 0, y1 = 5.7;
    // Steps, a stone front with a low arch, the name over it.
    steps(p, 1.5, 2.9, F, -0.02, 4.6, 0xb9b2a2, [2.1, -2.1], true); S.box(1, F / 2 - 0.3, z, 1.2, F + 0.5, 5.4, 0xb9b2a2, CUT, 'b'); p.bump(0, 0.62, -2.7, -1.45, 0, y1); p.bump(0, 0.62, 1.45, 2.7, 0, y1);
    for (const s of [1, -1]) S.box(0.31, (F + y1) / 2, s * 2.32, 0.62, y1 - F, 0.72, LIME, ST, 'kb'); S.box(0.31, y1 - 0.75, 0, 0.62, 1.5, 5.36, LIME, CUT, 'k'); S.box(0.4, y1 + 0.08, 0, 0.8, 0.2, 5.6, LIME, CUT, 'k'); S.box(0.36, y1 - 1.45, 0, 0.72, 0.12, 5.4, LIME, CUT, 'k');
    p.board(3.9, 0.95, cut(['PULASKI', 'SCHOOL'], '#d3c7ad', '#6f6450'), 0.65, y1 - 0.7, 0, { on: true, px: 64 });
    arc(S, 0.12, 2.62, 0, 1.95, 2.4, 0.42, LIME, CUT, Math.acos(1.9 / 2.4), Math.PI - Math.acos(1.9 / 2.4), 10);
    p.board(3.9, 3.7, mosaic, 0.1, F + 1.85, 0, { on: true, px: 64 }); leaves(S, 0.13, F, 0, 1.95, 2.75, 0x86a0a8, 0.5);
    for (const s of [1, -1]) { S.box(0.22, (y1 + top) / 2, s * 2.55, 0.44, top - y1 + 1, 0.7, 0xae8c66, B, 'kb'); S.box(0.24, top + 0.6, s * 2.55, 0.6, 0.26, 0.9, LIME, CUT); }
    S.box(-0.1, top + 0.45, 0, 0.4, 0.9, 5, 0xae8c66, B, 'b'); S.box(-0.1, top + 1.2, 0, 0.4, 0.6, 2.4, 0xae8c66, B, 'b'); S.box(-0.1, top + 0.98, 0, 0.56, 0.2, 5.4, LIME, CUT); S.box(-0.1, top + 1.56, 0, 0.56, 0.2, 2.7, LIME, CUT); S.box(0.13, top + 0.75, 0, 0.1, 0.8, 1, LIME, CUT, 'k');
    S.cyl(0, 0, top + 1.6, top + 5.4, 0.06, 0.04, 6, 0xc9cdd0, G); flag(p.thin, 0.05, top + 5.2, 0, 2.1, 1.2);
  }
  // The board with the school's name on the lawn, and its fence along McLean and Leavitt; open at both walks.
  board(k, -2790, 162.3, -Math.PI / 2 - 0.02, ['PULASKI', 'INTERNATIONAL SCHOOL'], '#2b4c7e');
  railing(k, [[-2893, 163.9], [-2757, 164.6]], [[50, 53], [89.5, 94.5], [128, 132]]);
}
/** Coloured tiles in rays and waves round a door: our own pattern in the spirit of the one there. */
const mosaic: Draw = (c, W, H) => {
  const s = W / 34, P = ['#d9482f', '#ef8a2c', '#f3c13a', '#2f8f8a', '#2a5da8', '#efe6cf', '#6fae4a', '#a03a6a']; box(c, 0, 0, W, H, '#d8cdb6');
  for (let j = 0; j * s < H; j++) for (let i = 0; i < 34; i++) { const x = (i + 0.5) * s - W / 2, y = j * s, up = H * 0.36 - y, r = Math.hypot(x, up), a = Math.atan2(up, x), side = Math.abs(x) / (W / 2), n = up > 0 ? (r < W * 0.13 ? 2 : r < W * 0.17 ? 5 : Math.floor(((a / Math.PI) * 13 + 0.5)) % 2 ? (r > W * 0.36 ? 0 : 1) : 4) : Math.floor(y / s / 3 + Math.sin(side * 5) * 1.4) % 4 === 0 ? 5 : [3, 4, 6, 7, 0][Math.floor(y / s / 6 + (x > 0 ? 1 : 0)) % 5]; c.fillStyle = P[(n + (rnd(i * 31 + j * 7) > 0.9 ? 1 : 0)) % 8]; c.fillRect(i * s + 0.6, y + 0.6, s - 1.2, s - 1.2); }
};
/** A school's board on two posts: the name over a panel of white, read from both sides. */
export function board(k: Kit, x: number, z: number, a: number, name: string[], css: string, news = ['WELCOME']) {
  const p = k.at(x, z, a), D = p.draw; p.box(0, 0.25, 0, 0.5, 0.7, 2.9, 0xa08560, B, 'b'); D.box(0, 0.63, 0, 0.6, 0.1, 3, LIME, CUT); p.box(0, 1.5, 0, 0.3, 1.7, 2.6, 0x2a2e30);
  const art: Draw = (c, w, h) => { box(c, 0, 0, w, h, css); name.forEach((t, i) => write(c, t, w / 2, h * (0.13 + i * 0.19), w * 0.9, h * (i ? 0.12 : 0.17), '#ffffff', { font: SANS, weight: 800 })); box(c, w * 0.05, h * 0.46, w * 0.9, h * 0.47, '#f2efe4'); news.forEach((t, i) => write(c, t, w / 2, h * (0.7 + (i - (news.length - 1) / 2) * 0.2), w * 0.8, h * 0.15, '#22282c', { font: SANS, weight: 700 })); };
  for (const t of [0, Math.PI]) p.board(2.4, 1.5, art, Math.cos(t) * 0.17, 1.5, 0, { a: t, key: `sb:${name[0]}` });
}

/** The annexe of 1973 wears metal since 2007: grey panels in upright strips over a foot of concrete, a few wide windows, a blue strip at the door. */
export function annex(k: Kit) {
  const y = 5.76, top = 7.2, SHEET = 0xb9bdba, DARK = 0x8d9498;
  fronts(k, ANNEX, y, { walls: ['....', 'ttttt', '....', '.', 'tttttt', 'ttt', 'tttttt', '..'], sill: 1.15, storey: 3.2, floors: 2, win: 1.5, brick: SHEET, trim: DARK, frame: 0x4a5257, top, sash: 1.25, gap: 0.08, bars: [1, 1], not: [[1, 0, 0, 5]] }, (S, l, i) => {
    const n = Math.max(1, Math.round(l / 2.4)); for (let j = 1; j < n; j++) { const z = -l / 2 + (l * j) / n; S.quad([0.02, 0.9, z + 0.035], [0.02, 0.9, z - 0.035], [0.02, 7.1, z - 0.035], [0.02, 7.1, z + 0.035], DARK); }; S.box(0.05, 0.35, 0, 0.1, 1.1, l + 0.1, 0xcfc9bb, CUT, 'kb');
    if (i === 1) { S.box(0.7, 3.05, 0, 1.6, 0.22, 5, 0x2f5f8f); S.box(0.06, 5.2, 0, 0.12, 4, 4.4, 0x2f5f8f, 0, 'k'); leaves(S, 0.06, 0.1, 0, 2.2, 2.8, 0x39444a, 0.5); for (const s of [1, -1]) S.beam([1.4, -0.2, s * 2.3], [1.4, 3, s * 2.3], 0.12, 0x5a6266); }
  });
}

/** Drummond School, after a photograph from the yard: dark red brick, single windows in groups of four with cream frames, lintels and sills that run through, a basement painted red with
 *  round windows on a low foot of rough stone, and under the edge of the roof a band of stone and one of rose terra cotta. Every side is made after the one in the picture. */
export function drummond(k: Kit) {
  const BR = 0x84473a, STONE = 0xc9bfa9, ROSE = 0xb5695a, top = 17, y = 5.26;
  fronts(k, DRUMMOND, y, { walls: ['q.d.qs', 's', 'q', 'q.q.q', 'q.s', 'q', 'qq', undefined, 'q.s', 'qq.d.qq'], sill: 3.5, storey: 4.3, floors: 3, win: 2.55, brick: BR, trim: STONE, frame: 0xe9dfc0, top, base: 1.25, low: true, vaults: true, stone: 0xbdb39c, bands: [3.15, 15.1], sash: 1.08, gap: 0.62, ears: true, not: [[9, 0, 0, 4], [9, -1, 0, 6]] }, (S, l, i) => {
    S.quad([0.015, 1.3, l / 2 + 0.015], [0.015, 1.3, -l / 2 - 0.015], [0.015, 3.05, -l / 2 - 0.015], [0.015, 3.05, l / 2 + 0.015], 0xa04334, B); S.box(0.04, 15.55, 0, 0.08, 0.5, l + 0.08, ROSE, CUT, 'k');
    // Over the pair of windows in the stair a flat arch filled with terra cotta.
    if (i === 9 || i === 0) { const z = i ? 0 : l / 2 - (l * 10.4) / 21; arc(S, 0, 14.8, z, 0, 1.45, 0.06, ROSE, CUT, 0, Math.PI, 8); S.box(0.05, 14.7, z, 0.1, 0.24, 3.4, STONE, CUT, 'k'); }
  });
  {
    const p = at(k, DRUMMOND, 9, y), S = p.draw;
    // Door under a round arch of stone, between two short piers.
    const F = 1.5; steps(p, 1.9, 3.9, F, -0.2, 3.6, 0xb9b2a2, [1.6, -1.6], true); S.box(1, F / 2 - 0.4, 0, 1.9, F + 0.8, 4.4, STONE, CUT, 'b'); p.bump(0, 1.9, -2.2, 2.2, -0.6, F);
    for (const s of [1, -1]) S.box(0.35, F + 1.6, s * 1.75, 0.7, 3.2, 0.9, STONE, ST, 'kb'); S.box(0.3, F + 4.25, 0, 0.6, 2.1, 4.4, STONE, ST, 'k'); S.quad([0.62, F, 1.3], [0.62, F, -1.3], [0.62, F + 3.2, -1.3], [0.62, F + 3.2, 1.3], 0x3a332e); lancet(S, 0.62, F + 2.45, 0, 2.3, 1.55, { trim: 0xddd3bd, ring: 0.34, d: 0.16, sill: 0, n: 8 }); leaves(S, 0.63, F, 0, 2.3, 2.4, 0x5a3428, 0); S.box(0.4, F + 5.35, 0, 0.8, 0.24, 4.7, STONE, CUT, 'k');
    p.board(3.8, 0.5, cut(['DRUMMOND SCHOOL'], '#c9bfa9', '#5f5644'), 0.63, F + 4.72, 0, { on: true, px: 64 });
  }
  // The chimney of the boiler house, the ladder of the fire stairs on the south side.
  { const p = k.at(-2024, 485, 0, y); p.box(0, 18, 0, 1.7, 5.6, 1.7, BR, B, 'b'); p.draw.box(0, 20.45, 0, 1.95, 0.26, 1.95, STONE, CUT); }
  { const p = k.wall(-2046.28, 492.65, -2018.08, 491.96, y), S = p.draw, iron = 0x33383a; for (const h of [6.4, 10.9]) { p.box(0.75, h, 3, 1.3, 0.08, 4.6, iron, M.MESH); for (const u of [0.55, 1.05]) S.beam([1.38, h + u, 0.7], [1.38, h + u, 5.3], 0.05, iron); for (const z of [0.7, 1.85, 3, 4.15, 5.3]) S.beam([1.38, h, z], [1.38, h + 1.05, z], 0.05, iron); for (const z of [0.9, 5.1]) S.beam([0.02, h - 1.1, z], [1.3, h, z], 0.07, iron); } for (const u of [0.45, 1.2]) { S.beam([u, 6.4, 0.9], [u, 10.9, 5.1], 0.09, iron); S.beam([u, 2.4, 5.1], [u, 6.4, 0.9], 0.09, iron); } }
  pole(k, -2074.5, 456.9, 9); board(k, -2046.5, 450.6, Math.PI / 2, ['DRUMMOND', 'MONTESSORI SCHOOL'], '#2f5a48');
  railing(k, [[-2075, 454.2], [-2055, 453.7]], [[8, 11]]); railing(k, [[-2010.5, 452.8], [-1996.5, 452.5], [-1995.6, 512]], [[4, 7], [50, 54]]);
}

/** Saint Hedwig School on the corner, after a photograph from the crossing. */
export function hedwigSchool(k: Kit) {
  const y = 5.05, BR = 0x7b4d40, top = 15.2;
  fronts(k, SCHOOL, y, { walls: [undefined, 'ntnntnntn', 'sss.d.sss', 'ntnntnntn'], sill: 2.5, storey: 4.3, floors: 3, win: 2.6, brick: BR, trim: LIME, frame: 0xe6e2d6, top, pier: [0.62, 0.3, -0.55], head: 'last', bands: [1.35, 14.35], sash: 1.2, gap: 0.1, not: [[2, 0, 0, 3]] }, (S, l, i, p) => {
    if (i === 0) return;
    S.quad([0.04, -1, l / 2 + 0.04], [0.04, -1, -l / 2 - 0.04], [0.04, 1.3, -l / 2 - 0.04], [0.04, 1.3, l / 2 + 0.04], 0x6b4237, B);
    // The parapet rises in small gables of stone.
    const at = i === 2 ? [0] : [-l / 3, 0, l / 3]; for (const z of at) { S.box(-0.05, top + 0.45, z, 0.4, 0.9, 3.4, BR, B, 'b'); pitched(S, [0.2, z], [-0.3, z], 1.95, top + 0.88, top + 1.45, LIME, CUT); S.box(0.17, top + 0.5, z, 0.06, 0.6, 0.6, LIME, CUT, 'k'); }
    if (i !== 2) return;
    S.box(0.2, 2.35, 0, 0.4, 5, 3.5, LIME, CUT, 'kb'); leaves(S, 0.4, 0.12, 0, 2, 2.6, 0xe9e5da, 0); lancet(S, 0.4, 2.85, 0, 2, 1.2, { trim: 0xe3d9c2, ring: 0.26, d: 0.12, sill: 0, n: 8 }); S.box(0.26, 4.95, 0, 0.6, 0.22, 3.8, LIME, CUT, 'k'); S.box(0.7, 0.02, 0, 1.2, 0.2, 2.8, 0xb9b2a2, CUT, 'b');
    S.beam([-0.1, top + 1.4, 0], [-0.1, top + 3, 0], 0.13, LIME); S.beam([-0.1, top + 2.45, 0.45], [-0.1, top + 2.45, -0.45], 0.13, LIME); p.board(3.1, 0.46, cut(['SAINT HEDWIG SCHOOL'], '#d6cab0', '#6f6450'), 0.42, 4.55, 0, { on: true, px: 64 });
  });
}
/** The older half of it, two storeys, toward Hamilton Avenue. */
export function cics(k: Kit) {
  const y = 5.15, BR = 0x86503f, top = 10.4;
  fronts(k, CICS, y, { walls: ['ds.d.sd', 'sdsddtddsds', undefined, 'sdsddtddsds'], sill: 1.9, storey: 4.35, floors: 2, win: 2.5, brick: BR, trim: 0xddd5c4, frame: 0xe9e6dc, top, pier: [0.5, 0.16, -0.75], head: 'last', bands: [1.1, 5.35], sash: 1.1, gap: 0.12, not: [[0, 0, 0, 4]] }, (S, l, i, p) => {
    if (i === 2) return; for (let j = 0, n = Math.round(l / 1.3); j < n; j++) S.box(0.1, top - 0.62, -l / 2 + (l * (j + 0.5)) / n, 0.2, 0.5, 0.5, BR, B, 'kt'); S.box(0.12, top - 0.3, 0, 0.24, 0.24, l, BR, B, 'k');
    if (i) return; S.box(0.16, 2.3, 0, 0.32, 5, 3.6, 0xddd5c4, CUT, 'kb'); leaves(S, 0.32, 0.12, 0, 2, 2.55, 0x7a2f2a, 0); lancet(S, 0.32, 2.8, 0, 2, 1.2, { trim: 0xe6dfcf, ring: 0.26, d: 0.12, sill: 0, n: 8 }); S.box(0.62, 0.02, 0, 1.2, 0.2, 2.8, 0xb9b2a2, CUT, 'b'); S.box(0.24, 4.9, 0, 0.5, 0.2, 3.9, 0xddd5c4, CUT, 'k');
    p.board(3.2, 0.5, cut(['CICS BUCKTOWN'], '#1f3f6e', '#ffffff', SANS), 0.35, 4.45, 0, { on: true, px: 64 });
  });
}
/** The rectory: tan brick on a high foot of rough stone, a steep roof of slate with round-headed dormers, a stoop with an iron balcony over it. */
export function rectory(k: Kit) {
  const y = 5.24, BR = 0xa1865f, top = 10, p0 = fronts(k, RECTORY, y, { walls: ['ddd', 'dsdsd', 's', 's', 's', 'dd', 'd', 's', '.s', 'dsdssdsd'], sill: 3, storey: 3.7, floors: 2, win: 2.15, brick: BR, trim: LIME, frame: 0x2e2c2a, top, base: 2.1, low: true, stone: 0xc3b9a4, bands: [6.35, 9.5], sash: 1.05, gap: 0.2, not: [[8, 0, 1.1, 2]] }, (S, l) => {
    S.box(0.2, top + 0.12, 0, 0.6, 0.24, l + 0.5, 0x6d5a48, 0, 'k'); if (l > 4 && l < 60) for (let j = 0, n = l < 9.4 ? 1 : Math.round(l / 4.2); j < n; j++) { const z = l / 2 - (l * (j + 0.5)) / n; S.box(-0.55, top + 1.2, z, 1.5, 1.8, 1.3, 0x5f5049, 0, 'b'); lancet(S, 0.2, top + 0.7, z, 0.85, 1.55, { trim: 0x8a7a68, ring: 0.14, d: 0.1, lead: 0 }); S.tube([[0.35, top + 1.95, z], [-1, top + 1.95, z]], [0.7, 0.7], 7, 0x5f5049, 0, true, [0, Math.PI]); }
    });
  {
    const p = at(k, RECTORY, 8, y), S = p.draw, z = 1.1, F = 2.1;
    p.floors.ramp(...p.world(4.6, 0, z), ...p.world(1.4, F, z), 1.7, 0.6, undefined, 11); p.floors.ramp(...p.world(1.4, F, z), ...p.world(0, F, z), 2.2, 0.6); p.block([[0, z - 1.2], [1.4, z - 1.2], [1.4, z + 1.2], [0, z + 1.2]], -0.3, F - 0.05); for (const s of [1, -1]) p.fence(1.4, z + s, 4.5, z + s, 0, 2.2);
    for (let j = 0; j < 11; j++) S.box(1.5 + j * 0.28, (F - j * 0.19) / 2 - 0.2, z, 0.29, F - j * 0.19 + 0.4, 1.7, 0xbdb4a2, CUT, 'kb'); S.box(0.75, F / 2 - 0.2, z, 1.3, F + 0.4, 2.2, 0xbdb4a2, CUT, 'kb'); 
    for (const s of [1, -1]) { S.beam([1.4, F + 0.55, z + s * 0.98], [4.5, 0.55, z + s * 0.98], 0.34, 0xc3b9a4, CUT); S.cyl(4.6, z + s * 0.98, -0.3, 1.2, 0.2, 0.2, 8, 0xc3b9a4, CUT); S.box(0.3, F + 1.5, z + s * 1, 0.6, 3, 0.4, LIME, CUT, 'kb'); }
    leaves(S, 0.03, F, z, 1.5, 2.6, 0x35322f, 0.5); S.box(0.7, F + 3.05, z, 1.4, 0.25, 2.5, LIME, CUT, 'k'); for (const u of [0.1, 0.95]) S.beam([1.35, F + 3.2 + u, z + 1.2], [1.35, F + 3.2 + u, z - 1.2], 0.05, 0xd8d4c8); for (let j = 0; j <= 9; j++) S.beam([1.35, F + 3.2, z - 1.2 + j * 0.266], [1.35, F + 4.15, z - 1.2 + j * 0.266], 0.04, 0xd8d4c8);
  }
  p0.frame(); const R = RECTORY.map(([x, z]): XZ => { const [u, , v] = p0.local(x, 0, z); return [u, v]; }), D = p0.draw; const T = skirt(D, R, top + 0.2, 13.5, 1.05, SLATE, M.SHINGLE); flat(D, T, 13.5, 0x6b6862, CUT); p0.block(inset(R, 0.5), top, 13.4);
  for (let i = 0; i < T.length; i++) { const a = T[i], b = T[(i + 1) % T.length]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 1) D.beam([a[0], 13.55, a[1]], [b[0], 13.55, b[1]], 0.26, 0x6d5a48); }
  { const c = p0.local(-2556, 0, -250); p0.box(c[0], 14.2, c[2], 1, 2.2, 1.5, BR, B, 'b'); }
  grotto(k);
}

/** Between rectory and school stands a grotto of rough stones with a figure in a high niche and another below. */
function grotto(k: Kit) {
  const p = k.at(-2532, -262.4, 0.02), D = p.draw, tone = [0x8b867b, 0x79756c, 0x9a9488, 0x6b6861];
  const stone = (x: number, y: number, z: number, r: number, i: number) => D.ball(x, y, z, r * (0.9 + rnd(i) * 0.3), r * (0.7 + rnd(i + 9) * 0.4), r, 5, tone[i % 4], M.ROCK);
  let n = 0; for (let j = 0; j < 6; j++) { const y = 0.3 + j * 0.78, w = 2.5 - j * 0.36; for (let i = 0; i <= 5; i++) { const z = -w + (w * 2 * i) / 5; n++; if (Math.abs(z) < 0.75 && y < 2 || Math.abs(z) < 0.52 && y > 2.5 && y < 4) continue; stone(rnd(n) * 0.3 - 0.1, y, z, 0.6, n); } }
  D.box(-0.75, 1.9, 0, 0.7, 4.2, 3.4, 0x4c4a45, M.ROCK, 'b'); D.box(-0.1, 2.2, 0, 0.9, 0.3, 1.9, tone[1], M.ROCK); for (let i = 0; i < 4; i++) stone(0, 4.9 + i * 0.3, 0, 0.42 - i * 0.07, 40 + i); saint(D, -0.05, 2.42, 0, 1.35, 0xe9e6dc); D.box(0.2, 0.3, 0, 0.6, 0.6, 1.1, 0xc9c2b2, CUT, 'b'); saint(D, 0.1, 0.6, 0, 0.95, 0xdfe3e6); p.block([[-1.1, -2.6], [0.5, -2.6], [0.5, 2.6], [-1.1, 2.6]], -0.3, 4.6);
}

/** The iron fence round the church on its low wall, white posts toward Webster Avenue; open before the porch, at the transept and at the rectory. */
export function churchyard(k: Kit) {
  railing(k, [[-2562.5, -161.5], [-2523.4, -162.4], [-2522.7, -237]], [[16, 23.5], [78.5, 82.5]], { foot: 0.45, posts: 0xe3ded2 });
  railing(k, [[-2522.7, -237], [-2522.4, -265.5]], [[16.8, 19.8], [24, 26.5]]);
}
