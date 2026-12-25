import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { win } from '../exteriors/facade';
import type { Kit } from '../exteriors/kit';
import { pitched, stage, type XZ } from '../exteriors/roofs';
import { bay, doors, house, iron, pierced, sash, shop, words, type Hole } from '../exteriors/townhouses';
import { ledge, lot, mass, sheet } from './northcenter-parts';

/** The west side of Halsted Street from Aldine to Roscoe, house by house after street photos of 2022: in the frame of a front z runs to the reader's left, which is south. */
const B = M.BRICK, CUT = M.CONCRETE, G = M.GLASS, EAST: XZ = [1, 0], SOUTH: XZ = [0, 1], BLACK = 0x24262a, STONE = 0xb9ad98, LIME = 0xd2c7ae;
export const HALSTED: XZ[][] = [
  [[20.83, -2439.18], [21.04, -2430.8], [45.52, -2431.17], [45.47, -2439.37]],
  [[25.17, -2450.67], [25.28, -2443.8], [44.46, -2443.81], [44.37, -2450.81]],
  [[19.01, -2457.72], [19.2, -2451.2], [43.71, -2451.61], [43.4, -2458.26]],
  [[16.84, -2465.58], [16.97, -2458.53], [42.33, -2459.09], [43.85, -2459.12], [43.85, -2465.94]],
  [[13.64, -2473.25], [11.86, -2466.02], [45.65, -2466.52], [45.52, -2474.24]],
  [[23.43, -2480.86], [23.53, -2474.61], [44.87, -2475.04], [44.76, -2481.14]],
  [[11.35, -2486.46], [11.78, -2481.46], [44.41, -2482.14], [44.32, -2489.17], [14.34, -2488.47]],
  [[24.61, -2495.93], [24.72, -2489.68], [43.62, -2489.83], [43.51, -2496.24]],
  [[9.48, -2509.16], [10.66, -2504.27], [44.35, -2505.23], [44.25, -2511.93], [10.56, -2511.44]],
  [[22.57, -2546.78], [22.61, -2532.0], [43.33, -2531.22], [44.26, -2532.43], [43.1, -2552.1], [30.09, -2551.93], [30.14, -2546.7]],
  [[6.01, -2558.88], [6.26, -2551.71], [42.85, -2552.63], [42.6, -2559.81]],
  [[12.68, -2566.5], [12.84, -2559.49], [42.41, -2560.11], [42.13, -2567.33]],
  [[15.69, -2580.92], [15.98, -2567.26], [42.9, -2567.66], [42.67, -2582.32]],
  [[20.88, -2503.91], [21.02, -2497.05], [44.02, -2497.53], [43.87, -2504.39]],
  [[24.4, -2589.2], [24.6, -2582.68], [42.37, -2583.11], [42.22, -2589.45]],
  [[13.72, -2597.8], [13.73, -2589.09], [42.22, -2589.45], [42.0, -2598.13]],
];
/** Corners over an opening filled so that its top is an arch: `rise` over the spring, a band of stone along it. */
export function vaulted(S: Shape, z: number, w: number, top: number, rise: number, color: number, trim: number, x = 0.01, n = 8) {
  const q = (i: number, e = 0): number[] => { const a = Math.PI - (Math.PI * i) / n; return [x, top - rise + Math.sin(a) * (rise + e), z - Math.cos(a) * (w / 2 + e)]; };
  for (let i = 0; i < n; i++) { const a = q(i), b = q(i + 1); S.quad([x, a[1], a[2]], [x, b[1], b[2]], [x, top, b[2]], [x, top, a[2]], color, B, true); const c = q(i, 0.26), d = q(i + 1, 0.26); for (const p of [a, b, c, d]) p[0] = x + 0.03; S.quad(a, b, d, c, trim, CUT, true); }
}
const quoined = (S: Shape, z: number, y: number, w: number, h: number, c: number) => { for (const s of [1, -1]) for (let i = 0; i < 5; i++) S.box(0.05, y + (h * (i + 0.5)) / 5, z + s * (w / 2 + (i % 2 ? 0.16 : 0.24)), 0.1, h / 5 - 0.03, i % 2 ? 0.3 : 0.48, c, CUT, 'k'); };
/** Shop floor of pale stone in deep courses, dark panes, a door. */
export function stoneShop(S: Shape, l: number, top: number, panes: [number, number][], door: number, color = STONE, seed = 1) {
  sheet(S, 0.05, -1, top, -l / 2, l / 2, color, CUT); for (let y = 0.6; y < top - 0.3; y += 0.62) sheet(S, 0.056, y, y + 0.035, -l / 2, l / 2, 0x8f8574); S.box(0.12, top - 0.1, 0, 0.26, 0.22, l, LIME, CUT, 'k');
  for (const [z, w] of panes) win(S, 0.06, 0.55, z, w, top - 1.5, { cols: Math.max(1, Math.round(w / 1.3)), rows: 1, frame: BLACK, sill: false, lit: lot(seed + z) < 0.8 }); win(S, 0.06, 0.06, door, 1, top - 1.1, { cols: 1, rows: 2, frame: BLACK, sill: false, lit: true });
}

/** 3300: a white wooden cottage with its gable to Halsted, a shop below under blue cloth. */
export function h3300(k: Kit) {
  const WH = 0xe8e8e3, r = HALSTED[0], { p } = mass(k, r, 4.95, 7.3, WH, (S, l, i, p) => {
    if (i === 0 || i === 3) return; const h = l / 2; for (const y of i === 2 ? [4.9] : [1.4, 4.6]) if (i === 1) for (let j = 0; j < 6; j++) if ((j * 5 + Math.round(y)) % 4) win(S, 0.02, y, -h + 3 + j * 3.6, 0.8, 1.35, { cols: 1, rows: 2, frame: 0xf4f4f0, trim: 0xf4f4f0, lit: lot(j + y) < 0.4 });
    if (i === 2) { win(S, 0.02, 4.7, 1, 2.5, 1.6, { cols: 3, rows: 2, frame: 0xf4f4f0, trim: 0xf4f4f0, lit: true }); win(S, 0.02, 4.7, -2.4, 0.8, 1.6, { cols: 1, rows: 2, frame: 0xf4f4f0, trim: 0xf4f4f0 }); shop(p, S, { goods: true, z: [-h + 1.7, h], name: 'LOCKS & KEYS', bg: '#22345e', frame: 0x2b2f3a, cloth: 0x22345e, top: 3.7, seed: 3 }); win(S, 0.02, 0.1, -h + 0.9, 0.9, 2.2, { cols: 1, rows: 2, frame: 0xf4f4f0, trim: 0xf4f4f0, sill: false }); }
  }, { code: M.BOARDS, low: 0 });
  const m = (a: XZ, b: XZ): XZ => { const [u, , v] = p.local((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); return [u, v]; }, A = m(r[2], r[3]), Z = m(r[0], r[1]); pitched(p.draw, A, Z, 4.1, 7.3, 11.6, 0x5a5552, M.SHINGLE, { wall: WH, wallCode: M.BOARDS, over: 0.35 }); p.slopes(A, Z, 4.1, 7.3, 11.6);
  const S = p.frame(A[0], 0, A[1], 0).draw; win(S, 0.03, 8, 0, 1.5, 1.3, { cols: 2, rows: 2, frame: 0xf4f4f0, trim: 0xf4f4f0 }); for (const s of [1, -1]) S.beam([0.36, 7.15, s * 4.4], [0.36, 11.65, 0], 0.22, 0x5b4a42); p.frame();
}
/** 3304: brown stone and brick of 1903, a slanted bay on the left over a high base of rough stone, the door on the right under a small cloth. */
export function h3304(k: Kit) {
  const W = 0x8a6248, r = HALSTED[1]; const { p } = house(k, { ring: r, y: 4.85, h: 11.7, wall: W, side: 0x9b7f66, to: EAST }, (S, l) => {
    sheet(S, 0, -1, 11.7, -l / 2, l / 2, W, M.STONE); sheet(S, 0.03, -1, 1.5, -l / 2, l / 2, 0xaaa294, M.HEWN); S.box(0.3, 11.2, 0, 0.6, 0.5, l + 0.2, 0x4d3a30, 0, 'k'); S.box(0.15, 10.75, 0, 0.3, 0.3, l, 0x6b5040, 0, 'k');
    for (const y of [5.3, 8.5]) sash(S, y, -1.95, 1.05, 1.8, y, { head: 0.3 }); S.box(0.3, 1, -1.95, 0.6, 2.4, 1.7, 0xaaa294, CUT, 'k'); win(S, 0.62, 1.6, -1.95, 1.05, 2.3, { cols: 1, rows: 2, frame: 0x8b5a34, sill: false, lit: true }); S.quad([0.65, 4.55, -1.05], [0.65, 4.55, -2.85], [1.6, 4, -2.85], [1.6, 4, -1.05], 0x2b5a4c, M.FABRIC, true);
    for (let i = 0; i < 7; i++) S.box(0.75 + i * 0.28, 0.7 - i * 0.12, -1.95, 0.29, 1.6 - i * 0.24, 1.6, 0xaaa294, CUT, 'kb');
  });
  bay(p, r[2], r[3], 0.05, 0.62, 0.95, -0.6, 11.2, W, (S, l) => { sheet(S, 0.02, -0.6, 1.5, -l / 2, l / 2, 0xaaa294, M.HEWN); for (const y of [2.2, 5.3, 8.5]) if (l > 0.8) sash(S, y, 0, Math.min(1.1, l - 0.4), 1.8, y + l, { head: 0.28 }); }, { code: M.STONE, cap: 0x6b5040 });
}
/** 3306: red brick, 2004: glass doors onto a balcony, over them two floors of dark metal bay under a curved top, a shop floor of pale stone. */
export function h3306(k: Kit) {
  const W = 0x8d4636, MET = 0x3d3632, r = HALSTED[2]; const { p } = house(k, { ring: r, y: 4.85, h: 14.33, wall: W, side: 0xa08a78, to: EAST }, (S, l) => {
    sheet(S, 0, 4, 14.33, -l / 2, l / 2, W, B); stoneShop(S, l, 4.1, [[1, 2.9]], -2, STONE, 2); win(S, 0.06, 0.06, 2.85, 0.6, 2.9, { cols: 1, rows: 1, frame: BLACK, sill: false });
    win(S, 0, 4.75, 0.1, 1.9, 2.5, { cols: 2, rows: 4, frame: BLACK, sill: false, lit: true, trim: LIME, head: 0.2 }); for (const s of [1.75, -1.55]) win(S, 0, 4.75, s, 0.8, 2.3, { cols: 1, rows: 4, frame: BLACK, sill: false, trim: LIME, head: 0.2 });
    for (const s of [2.7, -2.6]) for (const y of [8.5, 11.5]) sash(S, y, s, 0.75, 1.4, y + s, { head: 0.18 }); S.box(0.5, 4.55, 0.1, 1, 0.16, l - 0.7, 0x5a5048, 0); iron(S, 0.95, -l / 2 + 0.45, l / 2 - 0.3, 4.62, 1, BLACK, 0.24); for (const e of [-l / 2 + 0.45, l / 2 - 0.3]) S.box(0.5, 5.6, e, 0.9, 0.05, 0.05, BLACK); ledge(S, 4.35, 0, l, 0.18, 0.12, LIME);
  });
  bay(p, r[2], r[3], 0.24, 0.76, 0.75, 7.75, 13.3, MET, (S, l) => { for (const y of [8.4, 11.2]) if (l > 1.5) win(S, 0, y, 0, l - 0.35, 1.55, { cols: 3, rows: 3, frame: BLACK, sill: false, lit: y > 9 }); else win(S, 0, y, 0, l - 0.3, 1.55, { cols: 1, rows: 3, frame: BLACK, sill: false }); sheet(S, 0.02, 10.2, 10.9, -l / 2, l / 2, 0x4a423d, M.BOARDS); }, { code: 0, cap: MET });
  { const S = p.frame().draw, [u, , v] = p.local(43.55, 0, -2454.9); p.frame(u + 0.72, 0, v, 0); for (let i = 0; i < 6; i++) { const a = (Math.PI * i) / 6, b = (Math.PI * (i + 1)) / 6, c = (t: number, x: number) => [x, 13.3 + Math.sin(t) * 0.75, Math.cos(t) * 1.55]; S.quad([0, 13.3, 0], [0, 13.3, 0], c(b, 0), c(a, 0), MET, 0, true); S.quad(c(a, 0), c(b, 0), c(b, -0.7), c(a, -0.7), MET, 0, true); } p.frame(); }
}
/** 3310: dark red brick, 2006: black balconies set into the left half, square windows in a pier on the right, a black shop front. */
export function h3310(k: Kit) {
  const W = 0x74443a, r = HALSTED[3], ys = [4.7, 7.75, 10.8, 13.85]; house(k, { ring: r, y: 4.96, h: 15.4, wall: W, side: 0x9a7c6a, to: EAST }, (S, l, _i, p) => {
    const h = l / 2, H: Hole[] = ys.slice(0, 3).map((y, i) => ({ z: [-0.35, h - 0.35], y: [y, y + 2.65], d: 1.5, inner: 0x5c3830, back: doors(S, h / 2 - 0.35, 2.9, y, 2.35, 3, BLACK, i !== 1) }));
    pierced(S, l, 3.9, 15.4, W, B, H); for (const y of ys.slice(0, 3)) { iron(S, 0.04, -0.3, h - 0.4, y, 1.02, BLACK, 0.26); S.box(0.06, y - 0.12, (h - 0.7) / 2, 0.14, 0.3, h, BLACK, 0, 'k'); win(S, 0.02, y + 0.7, -h + 1.6, 1.9, 1.5, { cols: 2, rows: 2, frame: BLACK, trim: LIME, head: 0.2, lit: y > 9 }); } iron(S, 0.04, -h + 0.2, h - 0.2, 14.4, 1.1, BLACK, 0.3);
    shop(p, S, { goods: true, z: [-h + 1.5, h], name: 'HAIR', fg: '#e9e4da', bg: '#17181a', top: 4.1, seed: 5 }); sheet(S, 0.03, -1, 3.9, -h, -h + 1.5, 0x5f3a31, B); win(S, 0.05, 0.05, -h + 0.75, 0.95, 2.3, { cols: 1, rows: 2, frame: BLACK, sill: false, lit: true });
  });
}
/** Two of a kind: broad three-part windows on the left, small loggias on the right, stone below. */
export function twin(k: Kit, r: XZ[], y0: number, tall: number, W: number, seed: number, to: XZ = EAST) {
  const ys = [5, 8.05, 11.1]; house(k, { ring: r, y: y0, h: tall, wall: W, side: 0xa58d79, to, coping: 0xc9bfab }, (S, l) => {
    const h = l / 2, H: Hole[] = ys.map((y, i) => ({ z: [-h + 0.5, -h + 3], y: [y - 0.4, y + 2.1], d: 1.3, inner: 0x7a5747, back: doors(S, -h + 1.75, 2, y - 0.4, 2.1, 2, BLACK, i === 1) }));
    pierced(S, l, 4.2, tall, W, B, H); for (const y of ys) { iron(S, 0.04, -h + 0.5, -h + 3, y - 0.4, 1, BLACK, 0.26); win(S, 0.01, y, 1.35, 3, 2, { cols: 3, rows: 1, frame: BLACK, trim: LIME, head: 0.26, lit: lot(y + seed) < 0.6 }); S.box(0.05, y - 0.55, 0, 0.12, 0.2, l, LIME, CUT, 'k'); }
    stoneShop(S, l, 4.25, [[1.55, 3.3], [-2.9, 0.9]], -1.55, 0xb5aa96, seed); for (let i = 0; i < 9; i++) S.box(0.06, tall - 0.75, -h + 0.5 + ((l - 1) * i) / 8, 0.14, 0.4, 0.3, W, B, 'k'); S.box(0.1, tall - 0.45, 0, 0.22, 0.2, l, LIME, CUT, 'k');
  });
}
/** 3312, 2021, brown brick, and 3322, 2024, after the drawings of its architects: the brick of 3322 is guessed. */
export const h3312 = (k: Kit) => twin(k, HALSTED[4], 5, 15.55, 0x8d6652, 7), h3322 = (k: Kit) => twin(k, HALSTED[13], 4.88, 15.3, 0x7b5648, 11);
/** 3314: two storeys of dark red brick over a black shop front, pairs of windows. */
export function h3314(k: Kit) {
  const W = 0x74402f, r = HALSTED[5]; house(k, { ring: r, y: 4.93, h: 9.8, wall: W, side: 0x8e6a56, to: EAST }, (S, l, _i, p) => {
    const h = l / 2; sheet(S, 0, -1, 9.8, -h, h, W, B); for (const y of [4.35, 6.95]) { win(S, 0.01, y, 1.15, 2.1, 1.35, { cols: 2, rows: 2, frame: 0xc9cbc8, trim: 0x8c6a55, lit: y > 6 }); win(S, 0.01, y, -1.7, 1.05, 1.35, { cols: 1, rows: 2, frame: 0xc9cbc8, trim: 0x8c6a55 }); } for (let i = 0; i < 3; i++) S.box(0.04 + i * 0.03, 8.95 + i * 0.12, 0, 0.1 + i * 0.05, 0.1, l, W, B, 'k');
    shop(p, S, { goods: true, z: [-h + 1.2, h], name: 'BARBER', fg: '#f1efe8', bg: '#141416', top: 3.9, seed: 9 }); S.box(0.35, 3.3, -h + 0.6, 0.7, 0.2, 1, BLACK, 0); win(S, 0.02, 0.05, -h + 0.6, 0.9, 2.3, { cols: 1, rows: 2, frame: BLACK, sill: false });
  });
}
/** 3318: rose brick, 2007: balconies as wide as the house behind flat arches, a shop floor of stone in deep courses. */
export function h3318(k: Kit) {
  const W = 0x8f5f50, r = HALSTED[6], ys = [4.75, 7.9, 11.05]; house(k, { ring: r, y: 4.91, h: 15.2, wall: W, side: 0xa8937e, to: EAST }, (S, l, _i, p) => {
    const h = l / 2, w = l - 1.3; pierced(S, l, 4.2, 15.2, W, B, ys.map((y, i) => ({ z: [-w / 2, w / 2], y: [y, y + 2.55], d: 1.3, inner: 0x7a5145, back: doors(S, 0, w - 0.5, y, 2.1, 5, BLACK, i !== 2) })));
    for (const y of ys) { vaulted(S, 0, w, y + 2.55, 0.5, W, LIME); iron(S, 0.05, -w / 2, w / 2, y, 1.02, BLACK, 0.26); for (const s of [1, -1]) S.box(0.06, y - 0.2, s * (h - 0.33), 0.14, 0.3, 0.66, LIME, CUT, 'k'); } words(p, '3318', 0.06, 14.3, 0, 1.3, 0.55, '#6d6353', '#cfc4ac');
    stoneShop(S, l, 4.25, [[0.5, 3.4]], -2.55, STONE, 4); for (const z of [-2.55, 2.85]) S.quad([0.1, 3.5, z + 0.7], [0.1, 3.5, z - 0.7], [0.95, 2.95, z - 0.7], [0.95, 2.95, z + 0.7], 0x1b1c1f, M.FABRIC, true);
  });
}
/** 3320: a low old shop all in red, a steep red board where its roof was. */
export function h3320(k: Kit) {
  const RED = 0x972c2d, r = HALSTED[7]; house(k, { ring: r, y: 4.93, h: 3.9, wall: RED, side: 0x8c6f5e, to: EAST, parapet: 0.3, coping: 0x6e1c1e }, (S, l) => {
    const h = l / 2; sheet(S, 0, -1, 3.9, -h, h, RED); sheet(S, 0.05, 0.9, 2.7, -h + 1.9, h - 0.3, 0x7b4a2a); for (let i = 0; i < 4; i++) win(S, 0.06, 1, h - 0.85 - i * 1.02, 0.86, 1.6, { cols: 1, rows: 1, frame: 0x8a5a34, sill: false, lit: true }); win(S, 0.05, 0.05, -h + 1, 0.95, 2.4, { cols: 1, rows: 2, frame: BLACK, sill: false, lit: true });
    S.quad([0.95, 2.95, h], [0.95, 2.95, -h], [0.1, 5.3, -h + 0.25], [0.1, 5.3, h - 0.25], 0x9c2226, M.FABRIC, true); for (const s of [1, -1]) S.quad([0.95, 2.95, s * h], [0.1, 2.95, s * h], [0.1, 5.3, s * (h - 0.25)], [0.1, 5.3, s * (h - 0.25)], 0x8a1d21, M.FABRIC, true); sheet(S, 0.97, 2.7, 2.98, -h, h, 0x7d1a1e);
  });
}
/** 3324 at Buckingham, 1901: red brick with cut stone in teeth round every window, a broad slanted bay on Halsted, a shop in bright blue. */
export function h3324(k: Kit) {
  const W = 0x8c5143, CR = 0xd6c6a4, BLUE = 0x24489c, r = HALSTED[8]; const { p } = house(k, { ring: r, y: 4.96, h: 12, wall: W, to: [EAST, [0, -1]] }, (S, l, i, p) => {
    const h = l / 2; sheet(S, 0, -1, 12, -h, h, W, B); S.box(0.1, 11.6, 0, 0.24, 0.3, l, CR, CUT, 'k'); S.box(0.06, 3.95, 0, 0.14, 0.3, l, CR, CUT, 'k');
    if (i === 2) { shop(p, S, { goods: true, z: [-h, h], bg: '#24489c', frame: BLUE, top: 3.8, seed: 12, door: -h + 1.2 }); S.box(0.12, 3.35, 0, 0.26, 0.8, l, BLUE, 0, 'k'); return; }
    const n = 8; for (let j = 0; j < n; j++) { const z = h - 2.4 - j * ((l - 4) / (n - 1)); for (const y of [4.9, 8.2]) { sash(S, y, z, 1, 1.9, y + j, { trim: CR, head: 0.3, frame: 0xe5e2d8 }); if (j < 4) quoined(S, z, y, 1, 1.9, CR); } if (j % 3 === 1) win(S, 0.02, 0.1, z, 1, 2.5, { cols: 1, rows: 2, frame: 0x4a3226, sill: false, lit: true, trim: CR, head: 0.3 }); else if (j) sash(S, 1.3, z, 0.95, 1.7, j, { trim: CR }); } shop(p, S, { goods: true, z: [h - 4, h], frame: BLUE, top: 3.8, seed: 13, bg: '#24489c' });
  });
  bay(p, r[2], r[3], 0.06, 0.94, 0.95, 4.05, 11.75, W, (S, l) => { for (const y of [4.95, 8.2]) { const w = Math.min(1.5, l - 0.55); sash(S, y, 0, w, 1.9, y + l, { trim: CR, head: 0.3, frame: 0xe5e2d8, cols: w > 1.2 ? 2 : 1 }); if (l > 2) quoined(S, 0, y, w, 1.9, CR); } S.box(0.06, 7.55, 0, 0.14, 0.24, l, CR, CUT, 'k'); }, { cap: CR });
}
/** 3334 at Buckingham, 1892: orange tan brick, a dark metal oriel on the cut corner and another in the middle, paned white shop windows in brown brick. */
export function h3334(k: Kit) {
  const W = 0xa9835a, MET = 0x34302f, BR = 0x7e5c45, r = HALSTED[9]; const { p } = house(k, { ring: r, y: 4.94, h: 11.43, wall: W, side: 0xa58d72, to: [EAST, SOUTH] }, (S, l, i) => {
    const h = l / 2; sheet(S, 0, 3.9, 11.43, -h, h, W, B); sheet(S, 0, -1, 3.9, -h, h, BR, B); S.box(0.06, 3.95, 0, 0.14, 0.24, l, 0xc9b58e, CUT, 'k'); S.box(0.28, 11.15, 0, 0.56, 0.36, l + 0.3, MET, 0, 'k'); S.box(0.12, 10.75, 0, 0.24, 0.3, l, MET, 0, 'k'); if (l < 3) return;
    const at = i === 3 ? [h - 3.2, h - 6.3, -h + 5.7, -h + 2.6] : [h - 3, h - 7.4, -h + 6.4]; for (const z of at) for (const y of [4.75, 7.9]) win(S, 0, y, z, 1.75, 1.65, { cols: 2, rows: 2, frame: MET, trim: MET, head: 0.16, lit: lot(z + y) < 0.5 });
    const n = Math.round(l / 2.7); for (let j = 0; j < n; j++) { const z = h - (l * (j + 0.5)) / n, wide = j === 1; if (i === 2 && j === 3) { win(S, 0.02, 0.1, z, 1.2, 2.9, { cols: 1, rows: 2, frame: 0x2e2620, sill: false, lit: true, trim: 0xc9b58e, head: 0.4 }); continue; } win(S, 0.02, 0.85, z, wide ? 2.2 : 1.35, 2.25, { cols: wide ? 4 : 3, rows: 4, frame: 0xeceae2, trim: 0x6b4d3a, lit: lot(j + i) < 0.75 }); }
  });
  bay(p, r[3], r[4], 0.42, 0.6, 0.95, 4.4, 11.9, MET, (S, l) => { for (const y of [4.95, 8.1]) win(S, 0, y, 0, l > 1.4 ? 1.3 : 0.7, 1.7, { cols: 1, rows: 2, frame: 0x4b4745, sill: false, lit: y > 6 }); sheet(S, 0.02, 7, 7.7, -l / 2 + 0.1, l / 2 - 0.1, 0x45403e); }, { code: 0, cap: MET });
  const q = k.at(43.2, -2532.6, -Math.PI / 4, 4.94), D = q.draw, T8 = Math.PI / 8; stage(D, 0, 0, 3.4, 4.4, 0.4, 1.75, 8, MET, 0, { turn: T8 }); stage(D, 0, 0, 4.4, 11.9, 1.75, 1.75, 8, MET, 0, { turn: T8 }); stage(D, 0, 0, 11.5, 12.3, 1.95, 2.05, 8, 0x2b2827, 0, { turn: T8, cap: true });
  q.block([[-1.2, -1.2], [1.6, -1.2], [1.6, 1.2], [-1.2, 1.2]], 4, 12); for (const i of [-2, -1, 0, 1, 2]) { q.frame(0, 0, 0, (i * Math.PI) / 4); for (const y of [4.95, 8.1]) win(D, 1.62, y, 0, 0.85, 1.7, { cols: 1, rows: 2, frame: 0x4b4745, sill: false, lit: lot(i + y) < 0.5 }); } q.frame();
}
/** 3340: once a pub, 1923, under a small steep roof of dark blue tiles. It has no licence since 2023 and no name on it. */
export function h3340(k: Kit) {
  const W = 0x5a3d31, r = HALSTED[10]; house(k, { ring: r, y: 4.93, h: 3.9, wall: W, side: 0x8c6f5e, to: EAST, parapet: 0.3 }, (S, l) => {
    const h = l / 2; sheet(S, 0, -1, 3.9, -h, h, W, B); win(S, 0.02, 1.2, -0.4, 3.3, 1.2, { cols: 6, rows: 2, frame: 0x2c211b, lit: true, trim: 0x3a2a22 }); win(S, 0.02, 0.05, h - 1, 1, 2.3, { cols: 1, rows: 3, frame: 0x4d2f20, sill: false, lit: true }); win(S, 0.02, 0.05, -h + 0.8, 0.9, 2.2, { cols: 1, rows: 1, frame: 0x2c211b, sill: false });
    S.quad([0.75, 3.05, h], [0.75, 3.05, -h], [0.05, 4.75, -h], [0.05, 4.75, h], 0x27324a, M.TILE, true); for (const s of [1, -1]) { S.quad([0.75, 3.05, s * h], [0.05, 3.05, s * h], [0.05, 4.75, s * h], [0.05, 4.75, s * h], 0x27324a, 0, true); S.box(0.2, 1.4, s * (h - 0.18), 0.4, 4.4, 0.36, 0x6a4a3b, B, 'k'); } S.box(0.4, 3, 0, 0.7, 0.14, l, 0x1f2738, 0);
  });
}
/** 3342: rose brick, 2002: glass doors and black rails under flat arches, stone below, the year over them. */
export function h3342(k: Kit) {
  const W = 0x94645a, r = HALSTED[11], ys = [4.75, 7.95]; house(k, { ring: r, y: 4.9, h: 14.8, wall: W, side: 0xb3a88f, to: EAST }, (S, l, _i, p) => {
    const w = 4.9; pierced(S, l, 4.1, 14.8, W, B, [...ys.map((y, i): Hole => ({ z: [-w / 2, w / 2], y: [y, y + 2.7], d: 1.1, inner: 0x7e5448, back: doors(S, 0, w - 0.4, y, 2.2, 4, BLACK, i > 0) })), { z: [-2.6, 2.6], y: [12.5, 13.7], d: 0.5, inner: 0x7e5448, back: (x) => win(S, x, 12.55, 0, 4.9, 1.1, { cols: 5, rows: 1, frame: BLACK, sill: false }) }]);
    for (const y of ys) { vaulted(S, 0, w, y + 2.7, 0.55, W, 0x6f4a40); iron(S, 0.3, -w / 2 - 0.1, w / 2 + 0.1, y, 1.02, BLACK, 0.24); S.box(0.16, y - 0.08, 0, 0.32, 0.14, w + 0.3, BLACK, 0, 'k'); } words(p, '2002', 0.05, 11.6, 0, 1.3, 0.55, '#7a6c5c', '#cfc4ac'); S.box(0.05, 14.1, 0, 0.12, 0.24, l, LIME, CUT, 'k');
    stoneShop(S, l, 4.15, [[0.3, 2.9]], -2.6, STONE, 6); S.quad([0.1, 3.75, 2.2], [0.1, 3.75, -1.5], [1.15, 2.95, -1.5], [1.15, 2.95, 2.2], 0x22417e, M.FABRIC, true); sheet(S, 1.16, 2.7, 2.97, -1.5, 2.2, 0x22417e);
  });
}
/** 3344 to 3348: the broad house of 2006: pairs of round arches with balconies on both sides of a narrow middle with stone round its windows and small towers at the top. */
export function h3346(k: Kit) {
  const W = 0x8f5f55, r = HALSTED[12]; const { p } = house(k, { ring: r, y: 4.89, h: 15.2, wall: W, side: 0xa08a78, to: EAST }, (S, l, _i, p) => {
    const h = l / 2, zs = [h - 1.9, h - 4.6, -h + 4.6, -h + 1.9], H: Hole[] = []; for (const z of zs) for (const [y, t] of [[4.75, 2.4], [7.95, 3.1]]) H.push({ z: [z - 1.05, z + 1.05], y: [y, y + t], d: 1.3, inner: 0x744b42, back: doors(S, z, 1.8, y, 2.2, 2, BLACK, lot(z + y) < 0.6) });
    pierced(S, l, 4.1, 15.2, W, B, H); for (const z of zs) { vaulted(S, z, 2.1, 11.05, 1.05, W, LIME); for (const y of [4.75, 7.95]) iron(S, 0.05, z - 1.05, z + 1.05, y, 1, BLACK, 0.24); sheet(S, 0.02, 13.1, 13.9, z - 1, z + 1, 0x3b4148, G); } for (const y of [7.5, 11.9, 14.8]) S.box(0.06, y, 0, 0.14, 0.26, l, LIME, CUT, 'k');
    S.box(0.2, 10.4, 0, 0.4, 12.6, 2.9, W, B, 'k'); for (const z of [0.6, -0.6]) for (const y of [5.4, 8.6, 11.9]) win(S, 0.41, y, z, 0.62, 1.7, { cols: 1, rows: 2, frame: BLACK, trim: LIME, head: 0.3, lit: y > 11 }); for (const z of [1.55, -1.55]) { S.box(0.3, 15.4, z, 0.7, 3.4, 0.55, W, B, 'k'); S.box(0.3, 17.2, z, 0.8, 0.2, 0.68, LIME, CUT); } S.box(0.25, 16.7, 0, 0.5, 0.24, 2.6, LIME, CUT); S.box(0.2, 15.8, 0, 0.4, 1.7, 2.6, W, B, 'kb');
    sheet(S, 0.03, -1, 4.1, -h, h, W, B); S.box(0.08, 4.05, 0, 0.2, 0.3, l, LIME, CUT, 'k'); for (const z of [h - 3.3, -h + 3.3]) win(S, 0.05, 0.6, z, 3.4, 2.7, { cols: 3, rows: 1, frame: BLACK, sill: false, lit: true, trim: LIME, head: 0.3 }); for (const z of [h - 0.7, -h + 0.7, 1.35, -1.35]) S.box(0.1, 1.9, z, 0.22, 4, 0.6, LIME, CUT, 'k'); win(S, 0.05, 0.05, 0, 1.3, 2.9, { cols: 1, rows: 2, frame: BLACK, sill: false, lit: true }); words(p, 'GIFTS', 0.12, 3.62, h - 3.3, 1.9, 0.4, '#e9e4da', '#8d3a2e');
  });
  // One more storey stands back behind the parapet.
  const D = p.frame().draw; { const [u, , v] = p.local(28, 0, -2574.8); p.box(u, 16.4, v, 21, 3.4, 12.6, 0x9c8674, B, 'b'); D.box(u, 18.15, v, 21.3, 0.16, 12.9, 0xc9bfab, CUT); p.frame(u + 10.5, 0, v, 0); for (const z of [4, 1.5, -1.5, -4]) win(D, 0.02, 15.2, z, 1.9, 1.9, { cols: 2, rows: 1, frame: BLACK, sill: false, lit: z > 2 }); p.frame(); }
}
/** 3350: a low bar all in black boards, a pale band along its roof terrace and a gate to the passage. */
export function h3350(k: Kit) {
  const BLK = 0x27272b, r = HALSTED[14]; house(k, { ring: r, y: 4.9, h: 4.29, wall: BLK, side: 0x6a625a, to: EAST, coping: 0x3a3a3f }, (S, l) => {
    const h = l / 2; sheet(S, 0, -1, 4.29, -h, h, BLK, M.BOARDS); sheet(S, 0.05, 3.2, 4.15, -h + 0.1, h - 1.2, 0xcdc6b8, M.BOARDS); S.box(0.1, 3.14, 0, 0.24, 0.12, l, 0x1c1c1f, 0, 'k');
    for (const z of [h - 2.5, -0.2]) win(S, 0.03, 1.15, z, 1.6, 1.55, { cols: 2, rows: 1, frame: 0x3a3a3f, lit: true }); win(S, 0.03, 0.05, -h + 1, 1, 2.4, { cols: 1, rows: 2, frame: 0x3a3a3f, sill: false, lit: true }); sheet(S, 0.04, 0, 2.7, h - 1.05, h - 0.15, 0x141416, M.BOARDS);
  });
}
/** 3352: grey stone, three floors: two broad windows in three parts on each floor between flat pilasters, a balustrade on top, black wood and glass below; the long side in tan brick. */
export function h3352(k: Kit) {
  const W = 0xb7ab97, WOOD = 0x4a3a31, DK = 0x988d7b, r = HALSTED[15]; house(k, { ring: r, y: 4.9, h: 12.02, wall: W, side: 0xa8967a, to: [EAST, SOUTH] }, (S, l, i) => {
    const h = l / 2; if (i === 1) { for (const z of [-h + 11, -h + 14.5, -h + 18, -h + 22, -h + 25.5]) for (const y of [5.2, 8.3]) sash(S, y, z, 0.9, 1.6, y + z, { frame: WOOD }); sheet(S, 0.03, 7, 9.6, -h + 2.6, -h + 7, 0x33363d, M.BOARDS); return; }
    sheet(S, 0, 3.8, 12.02, -h, h, W, M.STONE); for (const z of [h - 0.28, 0, -h + 0.28]) S.box(0.08, 7.4, z, 0.18, 6.9, 0.5, 0xc2b7a3, CUT, 'k');
    for (const s of [1, -1]) for (const y of [4.75, 8.05]) { win(S, 0.02, y, (s * h) / 2, 2.5, 1.95, { cols: 3, rows: 2, frame: WOOD, trim: 0x7a6858, lit: lot(y + s) < 0.6 }); for (const e of [-0.8, 0.8]) S.box(0.05, y + 2.42, (s * h) / 2 + e, 0.1, 0.14, 1.1, DK, CUT, 'k'); }
    ledge(S, 10.85, 0, l, 0.4, 0.28, 0xc2b7a3); for (let j = 0; j < 22; j++) if (j % 7) sheet(S, 0.02, 11.25, 11.8, -h + (l * j) / 21 - 0.09, -h + (l * j) / 21 + 0.09, DK, CUT); ledge(S, 3.85, 0, l, 0.22, 0.2, 0xc2b7a3);
    sheet(S, 0.04, -1, 3.8, -h, h, 0x232326, M.BOARDS); for (const z of [h - 1.9, h - 4.5]) win(S, 0.06, 0.35, z, 2.1, 2.7, { cols: 2, rows: 4, frame: 0x3a3a3f, sill: false, lit: true }); win(S, 0.06, 0.05, -h + 2.6, 1.1, 2.9, { cols: 1, rows: 2, frame: 0x5a2b26, sill: false, lit: true }); win(S, 0.06, 0.9, -h + 1, 1.2, 2.1, { cols: 1, rows: 2, frame: 0x3a3a3f, sill: false, lit: true });
    S.box(0.55, 6.1, h - 0.3, 0.8, 4.2, 0.16, 0x98302f, 0);
  });
}
export const halsted: ((k: Kit) => void)[] = [h3300, h3304, h3306, h3310, h3312, h3314, h3318, h3320, h3324, h3334, h3340, h3342, h3346, h3322, h3350, h3352];

