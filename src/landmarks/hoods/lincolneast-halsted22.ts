import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { front, mute, type Panel, type W as Win } from './goldcoast-kit';
import { B, CUT, G, awning, gardenWall, hedge, iron, says, shop, shrubs } from './lincolneast-kit';
import { mass } from './northcenter-parts';

/** The east side of North Halsted Street from Webster up to the College of Education, house by house after pictures of a street camera from October 2022. */
const DARK = 0x24272a, LIME = 0xddd2bc;

/** 2243-2245: twelve metres of pale limestone, arched openings on the ground floor, brick between the windows above, a top floor set back. */
export function n2245(k: Kit) {
  const st = 0xe3d9c6, br = 0xa87866, f = front(k, [[122.29, -349.83], [122.57, -337.81]], 11.7, [[11.7, st, CUT]]), q = f.panels[0], L = q.l, us = [1.35, 3.65, 6.0, 8.35, 10.65], o: Win = { rows: [], ring: 0.16, trim: st, frame: DARK };
  for (const [i, u] of us.entries()) { if (i === 2) q.win(u, 1.2, 1.3, 3.0, { ...o, arch: 'seg', door: 0x2d2622, sill: false, key: true }); else q.win(u, 1.7, 1.45, 2.4, { ...o, arch: 'seg', cols: 2, rows: [0.62], key: true, on: i === 1 }); q.win(u, 5.4, i === 2 ? 1.9 : 1.4, 1.9, { ...o, cols: 2, on: i === 2 }).win(u, 8.3, i === 2 ? 1.6 : 1.2, i === 2 ? 1.7 : 2.3, { ...o, cols: 2, iron: i !== 2 }); }
  for (const u of [2.5, 4.75, 7.25, 9.5]) { q.box(u, 5.3, 0.55, 2.1, 0.03, br, B); q.box(u, 8.3, 0.55, 2.2, 0.03, br, B); } for (const u of [0.12, L - 0.12]) q.box(u, 1.2, 0.24, 10, 0.08, st);
  f.course(1.2, 1.35, 0.08, st); f.course(4.55, 4.9, 0.16, st); f.course(7.6, 7.75, 0.08, st); f.cornice(10.9, 0.8, 0.4, st, 0.5); q.stoop(6.0, 2.2, 1.2, { color: LIME }); for (const u of [4.95, 7.05]) { const S = q.go(u); S.box(0.22, 3.05, 0, 0.24, 0.42, 0.24, 0xffe2a6, M.LAMP); S.box(0.22, 3.3, 0, 0.3, 0.08, 0.3, DARK); } f.done();
  const t = front(k, [[124.1, -349.8], [124.4, -337.85]], 14.4, [[11.4, st, CUT], [14.4, st, CUT]], undefined); t.panels[0].wins(0.5, L - 0.5, 5, 12.1, 0.9, 1.5, { rows: [], cols: 2, sill: false }); t.done();
}
/** 2239: two floors of orange red brick with a pale lunette over the parlor window; a garden wall and a stair at the left. */
export function n2239(k: Kit) {
  const br = 0xb96447, st = 0xdccfb4, f = front(k, [[122.62, -335.59], [122.52, -329.01]], 8.3, [[1.0, 0xa9937c, M.HEWN], [8.3, br, B]]), q = f.panels[0], L = q.l; q.door(1.1, 1.2, 1.15, 2.7, 0x3a2620, { head: 0.35, trim: st }).win(L - 2.2, 1.6, 2.1, 2.5, { arch: 'round', cols: 2, rows: [], ring: 0.28, trim: st, box: true, on: true }); q.box(L - 2.2, 3.05, 1.9, 0.08, 0.05, 0xf0e6cc);
  q.win(1.2, 5.2, 0.95, 1.9, { head: 0.34, trim: st }).win(L - 2.75, 5.2, 0.95, 1.9, { head: 0.34, trim: st }).win(L - 1.6, 5.2, 0.95, 1.9, { head: 0.34, trim: st, on: true }); f.course(4.5, 4.75, 0.08, st); f.course(5.0, 5.12, 0.1, st); f.cornice(7.6, 0.7, 0.35, br, 0.35); q.stoop(1.1, 1.3, 1.2, { color: LIME }); f.done();
}
/** 2237: three floors of orange red brick, white lintels with a peak, green double doors, a black cornice with a small pediment. */
export function n2237(k: Kit) {
  const br = 0xb4603f, st = 0xe6dcc6, f = front(k, [[122.71, -328.13], [122.8, -321.43]], 11.2, [[0.9, 0xa99c86, M.HEWN], [11.2, br, B]]), q = f.panels[0], L = q.l, o: Win = { head: 0.42, trim: st, frame: DARK, key: true }; q.door(1.45, 1.0, 1.55, 2.9, 0x1f5a44, { ...o, leaves: 2 }).win(3.95, 1.5, 1.0, 2.2, o).win(5.6, 1.5, 1.0, 2.2, { ...o, on: true });
  for (const y of [5.0, 8.3]) q.win(1.45, y, 0.95, 2.0, o).win(3.95, y, 0.95, 2.0, o).win(5.6, y, 0.95, 2.0, { ...o, on: y > 6 }); for (const y of [4.45, 7.75]) f.course(y, y + 0.2, 0.08, st); f.cornice(10.4, 0.85, 0.5, 0x2a2b2e, 0.42); { const S = q.go(1.7); S.box(0.1, 11.55, 0, 0.55, 0.6, 1.9, 0x2a2b2e, 0); S.quad([0.4, 11.85, 1.05], [0.4, 11.85, -1.05], [0.4, 12.45, 0], [0.4, 12.45, 0], 0x2a2b2e); S.box(0.1, 11.88, 0, 0.75, 0.1, 2.2, 0x2a2b2e); }
  for (const u of [0.12, 2.6, L - 0.12]) q.box(u, 9.9, 0.2, 0.7, 0.3, 0x2a2b2e, 0); q.stoop(1.45, 1.9, 1.0, { color: LIME }); f.done();
}
/** 2233 and 2235, a pair that shares its wide stairs: orange red brick with a square bay, and grey stone with round-headed windows. */
export function n2235(k: Kit) {
  const br = 0xb0593c, st = 0xd9cfba, f = front(k, [[122.25, -320.37], [122.3, -316.45], [123.58, -316.5], [123.63, -313.68]], 11.9, [[1.1, 0xa99c86, M.HEWN], [11.9, br, B]]), [a, , c] = f.panels, o: Win = { ring: 0.2, trim: st, frame: DARK }; for (const y of [1.9, 5.4, 8.7]) a.wins(0.4, a.l - 0.4, 2, y, 0.95, 2.1, { ...o, arch: y < 3 ? 'seg' : 'round', rows: [0.5] });
  c.win(c.l / 2, 1.5, 1.7, 2.9, { arch: 'round', door: 0x1f1c1b, leaves: 2, ring: 0.35, trim: 0x9a4c36, sill: false }).win(c.l / 2, 5.5, 1.2, 2.0, { ...o, arch: 'round' }).win(c.l / 2, 8.8, 1.2, 1.9, { ...o, on: true }); for (const y of [4.7, 8.1]) f.course(y, y + 0.22, 0.08, st); f.cornice(11.1, 0.8, 0.4, 0x5c3a2c, 0.4); c.stoop(c.l / 2 - 0.2, 2.4, 1.5, { color: 0xb5aa96, x: 1.3 }); f.done();
  const g = 0xb8b0a0, h = front(k, [[123.63, -313.68], [123.9, -306.33]], 11.6, [[1.3, g, M.HEWN], [11.6, g, CUT]]), q = h.panels[0], L = q.l, w: Win = { arch: 'round', ring: 0.3, trim: 0xc8c0b0, frame: DARK, rows: [0.5] }; q.door(1.3, 1.5, 1.3, 2.8, 0x1f1c1b, { ring: 0.3, trim: 0xc8c0b0 }).win(L - 2.0, 1.4, 2.3, 2.9, { ...w, cols: 2, on: true });
  q.win(1.3, 5.4, 1.15, 2.3, { ...w, fan: true }).win(3.9, 5.4, 1.05, 2.2, w).win(L - 1.3, 5.4, 1.05, 2.2, w).win(1.3, 8.8, 1.0, 2.0, w).win(3.9, 8.8, 1.0, 2.0, { ...w, on: true }).win(L - 1.3, 8.8, 1.0, 2.0, w); for (const y of [4.75, 8.15]) h.course(y, y + 0.25, 0.1, 0xc8c0b0); h.cornice(10.9, 0.7, 0.35, 0xc8c0b0, 0.4); q.stoop(1.2, 2.4, 1.5, { color: 0xb5aa96, x: 1.0 }); h.done();
}
/** 2213, 2022: grey brown brick, four floors of deep balconies between broad bands of pale stone, their ceilings of wood. */
const NEW: XZ[] = [[121.61, -248.14], [159.26, -248.59], [159.13, -270.08], [121.47, -269.77]];
export function n2213(k: Kit) {
  const br = 0x8d857d, st = 0xdccdb2, y = k.ground(119.8, -259), Y = 14.9; mass(k, NEW, y, Y, mute(br), (S, l, i) => { if (i !== 3) for (let z = -l / 2 + 2.5, j = 0; z < l / 2 - 1.5; z += 4.6, j++) for (const v of [1.4, 4.7, 7.9, 11.1]) { S.quad([0.03, v, z + 0.7], [0.03, v, z - 0.7], [0.03, v + 1.7, z - 0.7], [0.03, v + 1.7, z + 0.7], 0x3a4850, (j * 3 + Math.round(v)) % 4 ? G : M.WINDOW); S.box(0.05, v - 0.08, z, 0.12, 0.14, 1.6, st, CUT, 'k'); } }, { low: 0.4, roof: 0xb9b5aa });
  const f = front(k, [NEW[3], NEW[0]], Y, [], y), q = f.panels[0], L = q.l, bay = (u: number, w: number) => { const S = q.go(u, 0.02); S.quad([0.02, 0.9, w / 2], [0.02, 0.9, -w / 2], [0.02, Y - 0.5, -w / 2], [0.02, Y - 0.5, w / 2], 0x4c4640, B);
    for (const [j, v] of [1.35, 4.65, 7.9, 11.15].entries()) { S.box(0.75, v - 0.35, 0, 1.5, 0.95, w + 0.1, mute(st), CUT); S.box(0.7, v + 2.32, 0, 1.4, 0.06, w - 0.1, 0xa8703f, M.PLANKS); for (let i = 0; i < 3; i++) { const z = ((i - 1) * w) / 3.2; S.quad([0.05, v + 0.12, z + w / 7], [0.05, v + 0.12, z - w / 7], [0.05, v + 2.25, z - w / 7], [0.05, v + 2.25, z + w / 7], 0x35424a, (i + j) % 3 ? G : M.WINDOW); } S.box(1.46, v + 0.62, 0, 0.05, 0.05, w, DARK, 0, 'k'); for (let i = 0; i <= 5; i++) S.box(1.46, v + 0.36, -w / 2 + (w * i) / 5, 0.03, 0.5, 0.03, DARK, 0, 'k'); }
    S.box(0.75, Y - 0.35, 0, 1.5, 0.7, w + 0.1, mute(st), CUT); for (const s of [1, -1]) S.box(0.75, Y / 2, s * (w / 2 + 0.3), 1.5, Y, 0.62, mute(br), B, 'b'); for (const z of [-1.3, 1.3]) S.quad([1.53, 0.25, z + 0.95], [1.53, 0.25, z - 0.95], [1.53, 0.85, z - 0.95], [1.53, 0.85, z + 0.95], 0x2d3438, G); S.box(0.76, 0.35, 0, 1.52, 1.3, w, mute(st), CUT, 'b'); f.p.block([[0, L / 2 - u - w / 2 - 0.6], [1.5, L / 2 - u - w / 2 - 0.6], [1.5, L / 2 - u + w / 2 + 0.6], [0, L / 2 - u + w / 2 + 0.6]], -0.6, 1.4); f.p.frame(); };
  bay(5.2, 7.8); bay(L - 5.2, 7.8); for (const v of [4.4, 7.7, 10.9]) q.win(L / 2, v, 0.9, 2.0, { on_: true, rows: [], frame: DARK, ring: 0.12, trim: st }); q.door(L / 2, 0.5, 1.2, 2.5, 0x2a2b2e, { on_: true, ring: 0.25, trim: st, rows: [] }); q.box(L / 2, 3.2, 2.4, 0.18, 1.5, st);
}
/** 2209, 2006: orange red brick over shops in limestone, two dark green metal bays, arched windows on the top floor. */
export function n2209(k: Kit) {
  const br = 0xb06a4d, gr = 0x47534e, f = front(k, [[122.27, -247.34], [122.57, -234.34]], 12.5, [[4.5, LIME, CUT], [12.5, br, B]]), q = f.panels[0], L = q.l, o: Win = { ring: 0.12, trim: LIME, frame: 0x3a332e };
  shop(f, 0.5, 3.2, 3.9, { n: 2, doors: [1], sign: 0.4, in: 'gym' }); shop(f, 3.9, 7.9, 3.9, { n: 3, doors: [1], sign: 0.6, in: 'office', say: 'FITNESS' }); shop(f, 8.5, L - 0.5, 3.9, { n: 3, doors: [2], sign: 0.4, in: 'gym' }); awning(f, 0.4, 3.4, 3.0, 0xd9772e); awning(f, 8.4, L - 0.4, 3.0, 0xd9772e);
  for (const u of [5.1, 7.3]) { q.win(u, 5.4, 1.35, 2.2, { ...o, cols: 2 }); q.win(u, 9.1, 1.35, 2.3, { ...o, arch: 'round', cols: 2, iron: true, on: u > 6 }); } for (const u of [2.3, L - 2.2]) q.oriel(u - 1.35, u + 1.35, 5.1, 12.4, 0.95, gr, 0, (w: Panel, i) => { for (const y of [5.9, 9.4]) { w.win(w.l / 2, y, w.l * (i === 1 ? 0.8 : 0.62), 2.0, { cols: i === 1 ? 2 : 1, rows: [0.66], frame: 0x39443f, sill: false, on: i === 1 && y < 7 }); w.box(w.l / 2, y - 0.75, w.l * 0.8, 0.5, 0.05, 0x55635d, 0); } }, { foot: 0.6, capColor: gr });
  f.course(4.5, 4.85, 0.2, LIME); f.course(8.4, 8.6, 0.08, LIME); f.cornice(11.7, 0.8, 0.45, gr, 0.45); f.done();
}
/** 2205 at the corner of Webster, 1920s: tan brick laid with bands of pale stone, windows in threes under blind arches, dark shop fronts. */
export function n2205(k: Kit) {
  const br = 0xb98260, st = 0xdccfb2, f = front(k, [[122.08, -233.55], [122.37, -213.18]], 10.9, [[3.9, 0xcdb07a, B], [10.9, br, B]]), q = f.panels[0], L = q.l; shop(f, 1.7, 9.0, 3.8, { n: 4, doors: [3], in: 'shelves' }); shop(f, 9.8, L - 0.15, 3.8, { n: 5, doors: [4], in: 'office' }); says(q, L - 3.4, 4.4, 5.2, 0.34, 'ANIMAL HOSPITAL', br, '#efe9dc', 0.03); awning(f, 1.6, 9.1, 3.1, 0x232527, { d: 1.3, h: 0.9 }); awning(f, 9.8, L - 1.8, 3.1, 0x232527, { d: 1.3, h: 0.9 }); q.door(0.85, 0.15, 1.0, 2.4, 0x2e2a28, { ring: 0.15, trim: st });
  for (const m of [5.0, L - 5.2]) { for (const [i, y] of [4.9, 7.8].entries()) { q.win(m, y, 2.1, 1.75, { cols: 2, rows: [0.5], ring: 0.14, trim: st, frame: 0x6a4a38, on: i === 0 }); for (const s of [-2.9, 2.9]) q.win(m + s, y, 0.95, 1.5, { rows: [0.5], trim: st, frame: 0x6a4a38 }); } for (const s of [-0.55, 0.55]) { const S = q.go(m + s); for (let i = 0; i < 5; i++) { const p = (j: number, r: number) => [0.05, 9.65 + Math.sin((Math.PI * j) / 5) * r, Math.cos((Math.PI * j) / 5) * r]; S.quad(p(i, 0.42), p(i, 0.55), p(i + 1, 0.55), p(i + 1, 0.42), st, CUT); } } f.p.frame(); for (const s of [-1.3, 1.3]) q.box(m + s, 4.3, 0.14, 5.4, 0.06, st); q.box(m, 7.0, 2.2, 0.5, 0.03, 0xa97450, B); for (const s of [-0.5, 0.5]) q.box(m + s, 7.1, 0.32, 0.34, 0.06, st); }
  f.course(3.9, 4.2, 0.12, st); f.course(4.6, 4.75, 0.06, st); f.course(9.55, 9.68, 0.05, st); f.course(10.75, 10.95, 0.12, st); for (const u of [0.25, L / 2 - 0.1, L - 0.25]) q.box(u, 4.2, 0.4, 6.8, 0.09, br, B); f.done();
}
/** Fences and gardens of the block. */
export function yards(k: Kit) {
  k.cast = 0; iron(k, [[119.6, -349.9], [119.9, -322.0]], [[119.7, -343.8], [119.75, -334.3], [119.85, -326.7]]); shrubs(k, [121.3, -349.2], [121.2, -345.8], 3, 0.5); shrubs(k, [121.4, -342.2], [121.4, -338.4], 3, 0.5); shrubs(k, [121.4, -333.0], [121.4, -329.6], 4, 0.5, [0xb8506a, 0x55803f, 0x6b8f4a]); shrubs(k, [121.6, -325.4], [121.7, -322.0], 4, 0.55);
  hedge(k, [120.6, -302.8], [120.9, -274.2], 1.05, 0.8); iron(k, [[121.5, -303.0], [121.9, -273.8]], [[121.6, -289]], 1.2); shrubs(k, [123.2, -300], [123.8, -276], 7, 1.1, [0x4f7a3f, 0xb9a23a, 0x5b8745]);
}
export const garden2239 = (k: Kit) => gardenWall(k, [119.75, -335.6], [119.78, -332.0], { h: 0.95, c: 0xa8694b, gates: [[1.3, 1.1]] });
