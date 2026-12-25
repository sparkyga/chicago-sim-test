import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { front, parts, type Front, type W as Win } from './goldcoast-kit';
import { B, CUT, awning, gardenWall, iron, pave, plain, shop, shrubs } from './lincolneast-kit';

/** The east side of North Halsted Street from Willow to the old theatre, house by house after pictures of a street camera from October 2022. */
const DARK = 0x24272a, LIME = 0xddd2bc, BLACK = 0x2a2b2e, H = M.HEWN;
/** A small pointed crest on the middle of a cornice. */
const crest = (f: Front, u: number, y: number, w: number, h: number, c: number) => { const S = f.panels[0].go(u); S.box(0.1, y + 0.2, 0, 0.5, 0.4, w, c, 0); S.quad([0.35, y + 0.4, w / 2 + 0.1], [0.35, y + 0.4, -w / 2 - 0.1], [0.35, y + h, 0], [0.35, y + h, 0], c); S.quad([-0.15, y + 0.4, -w / 2 - 0.1], [-0.15, y + 0.4, w / 2 + 0.1], [-0.15, y + h, 0], [-0.15, y + h, 0], c); f.p.frame(); };

/** 1733 and 1727: two houses of orange red brick with bands of white stone, black cornices with a crest, black fronts below. */
export function n1733(k: Kit) {
  const br = 0xb0603f, f = plain(k, [[145.95, 695.13], [146.04, 702.6]], 11.9, br, 0xe6dfd0, { us: [1.5, 3.8, 6.0], rows: [[5.1, 2.1], [8.4, 1.9]], win: { key: true, frame: 0x8a8f94 }, belts: [4.7, 6.1, 7.9, 9.2], cornice: BLACK, crest: 0.95 }); shop(f, 0.2, 6.2, 4.0, { n: 3, sign: 0.75, foot: 0.7, in: 'cafe', say: 'PIZZA & DELI' }); f.panels[0].door(6.85, 0.1, 0.85, 2.7, 0x26282b, { rows: [] }); f.course(4.1, 4.45, 0.3, BLACK); crest(f, 3.7, 11.9, 2.6, 1.5, BLACK); f.done();
  const g = plain(k, [[146.03, 703.97], [146.28, 710.22]], 11.7, br, 0xe6dfd0, { us: [1.2, 3.1, 5.0], rows: [[5.0, 2.0], [8.2, 1.9]], win: { key: true, frame: 0x8a8f94 }, belts: [4.6, 6.0, 7.7, 9.0], cornice: BLACK, crest: 0.95 }); shop(g, 0.5, 5.8, 3.9, { n: 4, doors: [3], in: 'cafe' }); awning(g, 0.4, 5.9, 3.2, 0x232527); crest(g, 3.1, 11.7, 1.8, 1.6, BLACK); g.done(); k.cast = 1;
}
/** The garden beside 1727: a black board fence, a low black wall with pale flowers. */
export const patio = (k: Kit) => { gardenWall(k, [147.0, 712.4], [147.2, 718.6], { h: 0.95, c: 0x2c2d30, cap: 0x4a4c4e, piers: false, gates: [[1.4, 1.3]] }); shrubs(k, [147.6, 714.6], [147.8, 718.4], 6, 0.4, [0xe6e0d0, 0x5b8745, 0xcfd8b0]); pave(k, [[147.4, 711.4], [147.6, 718.8], [156.6, 718.8], [156.4, 711.4]]); };
/** 1725: red brown brick, carved white hoods, a black cornice in two steps, black iron stairs up to double doors at the right. */
export function n1725(k: Kit) {
  const br = 0x9a5240, hi = 0xe6dfd0, f = front(k, [[149.41, 719.39], [149.55, 723.3], [150.35, 723.35], [150.4, 725.65]], 10.7, [[10.7, br, B]]), [a, , c] = f.panels, o: Win = { ring: 0.18, trim: hi, frame: 0x9aa4ab, key: true }; for (const u of [1.1, 2.8]) { a.win(u, 0.5, 0.95, 1.7, { ...o, rows: [0.5] }).win(u, 3.7, 0.95, 2.1, o).win(u, 7.2, 0.95, 1.9, { ...o, on: u > 2 }); } a.box(1.95, 5.95, 3.4, 0.5, 0.12, hi); a.box(1.95, 9.25, 3.4, 0.2, 0.1, hi);
  c.win(c.l / 2, 3.0, 1.5, 2.8, { door: 0x23262a, leaves: 2, ring: 0.2, trim: hi, sill: false }).win(c.l / 2, 7.2, 1.0, 1.9, o); f.course(2.7, 2.9, 0.07, hi); f.course(6.7, 6.85, 0.06, hi); f.cornice(9.9, 0.85, 0.5, 0x3f4a47, 0.35); f.done(); c.stoop(c.l / 2, 1.5, 3.0, { color: 0x33363a, x: 0.7, run: 2.4 });
}
/** 1723: smooth grey plaster, two gridded windows, a low curved top with grey bands. */
export function n1723(k: Kit) {
  const c = 0x8c8c86, f = front(k, [[146.35, 725.9], [146.75, 733.09]], 7.6, [[4.1, c, 0], [7.6, 0xc9bba8, B]]), q = f.panels[0], L = q.l; q.win(L / 2, 1.2, 5.0, 2.2, { cols: 6, rows: [0.33, 0.66], frame: 0x3a3c3e, glass: 0x23272a, sill: false }).win(L / 2, 4.6, 5.4, 2.2, { cols: 6, rows: [0.33, 0.66], frame: 0x3a3c3e, sill: false, on: true }); f.done();
  const S = q.go(L / 2), N = 6; for (let i = 0; i < N; i++) { const z = (j: number) => L / 2 - (L * j) / N, y = (j: number) => 7.6 + Math.sin((Math.PI * j) / N) * 0.75, a = z(i), b = z(i + 1); S.quad([0.02, 7.55, a], [0.02, 7.55, b], [0.02, y(i + 1), b], [0.02, y(i), a], 0xc9bba8, B); S.quad([0.25, y(i), a], [0.25, y(i + 1), b], [0.25, y(i + 1) + 0.3, b], [0.25, y(i) + 0.3, a], 0x7d807f); S.quad([0.25, y(i) + 0.3, a], [0.25, y(i + 1) + 0.3, b], [-0.4, y(i + 1) + 0.3, b], [-0.4, y(i) + 0.3, a], 0x7d807f); S.quad([-0.4, y(i + 1), b], [-0.4, y(i), a], [-0.4, y(i) + 0.3, a], [-0.4, y(i + 1) + 0.3, b], 0x7d807f); S.quad([-0.02, 7.55, b], [-0.02, 7.55, a], [-0.02, y(i), a], [-0.02, y(i + 1), b], 0xc9bba8, B); } f.p.frame();
}
/** 1721, 1897: yellow brick, arched hoods over a pair of windows, the entrance back at the left under its own dark cornice. */
export function n1721(k: Kit) {
  const br = 0xcfae72, hi = 0x6f6a5c, f = front(k, [[148.33, 733.53], [148.44, 736.05], [147.28, 736.12], [147.43, 739.49]], 8.9, [[1.3, 0xb09a78, H], [8.9, br, B]]), [a, , c] = f.panels, o: Win = { arch: 'seg', ring: 0.18, trim: hi, frame: 0xd9dee0, rows: [0.5] }; a.door(1.3, 1.2, 1.1, 2.6, 0x3a2c22, { ring: 0.1, trim: 0xe6e0d0 }).win(1.3, 5.2, 0.95, 1.9, { head: 0.25, trim: 0xe6e0d0, frame: 0xd9dee0 }); for (const u of [0.95, 2.45]) c.win(u, 1.7, 1.05, 2.3, { ...o, on: u < 1 }).win(u, 5.3, 1.05, 2.1, { ...o, arch: undefined }); c.win(1.7, 0.2, 1.6, 0.6, { cols: 3, rows: [], sill: false });
  f.course(4.6, 4.75, 0.06, hi); f.cornice(8.1, 0.8, 0.45, 0x3a3c3e, 0.35); a.stoop(1.3, 1.5, 1.2, { color: 0xb5aa96 }); f.done();
}
/** 1711: a house of orange brick with its gable to the street, four tall panes under it, a deep red awning over the ground floor. */
export function n1711(k: Kit) {
  const br = 0xbd7650, f = front(k, [[147.38, 762.82], [147.64, 769.37]], 6.0, [[6.0, br, B]]), q = f.panels[0], L = q.l; q.wins(0.5, L - 0.5, 4, 3.9, 1.15, 1.9, { rows: [], frame: 0x6a3f30, sill: false, glass: 0x8fa3a8 }); q.door(1.3, 0.35, 1.1, 2.3, 0x4a2a20, { rows: [] }).win(4.3, 0.9, 3.0, 1.7, { cols: 3, rows: [], frame: 0x6a3f30, on: true }); f.done(); q.gable(0, L, 6.0, 8.4, br, B, { trim: 0xe6ddd0, roof: 0x5d5a55, back: 18, over: 0.35 }); { const S = q.go(L / 2, 0.24); for (let i = 0; i < 10; i++) { const p = (j: number) => [0.05, 7.15 + Math.sin((Math.PI * j) / 5) * 0.28, Math.cos((Math.PI * j) / 5) * 0.28]; S.tri([0.05, 7.15, 0], p(i), p(i + 1), 0x3a2c26); } f.p.frame(); }
  awning(f, 0.05, L - 0.05, 2.7, 0xa8262c, { d: 1.7, h: 1.05 }); q.stoop(1.3, 1.5, 0.35, { color: 0xb5aa96, iron: false }); gardenWall(k, [147.1, 754.6], [147.3, 762.4], { h: 0.75, c: 0xa8604a, gates: [[6.6, 1.3]] }); iron(k, [[147.0, 754.6], [147.2, 760.4]], [[147.1, 757.5]], 1.6); pave(k, [[147.5, 754.6], [147.7, 762.4], [155.6, 762.4], [155.4, 754.6]], 0xb9a890);
}
/** 1705, a nursery: one low white floor over a strip of orange, windows of blue tiles. */
export function nursery(k: Kit) {
  const f = front(k, [[147.72, 769.6], [147.93, 783.92]], 4.6, [[1.4, 0xc9874a, B], [4.6, 0xeceae4, 0]]), q = f.panels[0]; for (const [u, w, c] of [[4.4, 2.9, 0x2f8fd0], [9.2, 1.4, 0xb9a890]] as const) { q.win(u, 0.5, w, 2.6, { cols: Math.round(w / 0.7), rows: [0.33, 0.66], frame: c, ring: 0.12, trim: c, sill: false, on: true }); } q.door(11.2, 0.05, 1.2, 2.4, 0xb9a890, { rows: [] }); q.win(1.4, 1.7, 1.2, 1.1, { cols: 2, rows: [], frame: 0x8d9499 }); f.course(4.4, 4.65, 0.08, 0xd9d6cc);
  { const S = q.go(1.9, 0.27); const disc = (z: number, y: number, r: number, c: number, x: number) => { for (let i = 0; i < 12; i++) { const p = (j: number) => [x, y + Math.sin((Math.PI * j) / 6) * r, z + Math.cos((Math.PI * j) / 6) * r]; S.tri([x, y, z], p(i), p(i + 1), c); } }; disc(0, 3.55, 0.45, 0xf0c22e, 0); disc(-0.1, 3.6, 0.28, 0x2f8fd0, 0.02); disc(-3.6, 3.75, 0.22, 0xe0563a, 0); disc(-6.4, 3.7, 0.26, 0x55a34a, 0); f.p.frame(); } f.done();
}
/** 1701, 1988: rose red brick with a gate of grey stone through the middle, bays of green metal and glass on both sides. */
export function n1701(k: Kit) {
  const br = 0x9c5650, gr = 0x3f6a55, st = 0x8f8f8c, a: XZ = [149.35, 791.0], b: XZ = [149.95, 807.6], y1 = 11.7, f = front(k, [a, b], y1, [[y1, br, B]]), q = f.panels[0], L = q.l, m = L / 2 - 0.3; q.win(m, 0.02, 4.8, 2.7, { rows: [], glass: 0x1a1918, frame: 0x1a1918, sill: false }); for (const s of [1, -1]) q.box(m + s * 2.75, -0.3, 0.7, 3.2, 0.12, st, H); q.box(m, 2.75, 6.2, 0.7, 0.14, st, H);
  { const S = q.go(m, -0.05); for (let i = 0; i <= 14; i++) S.box(0, 1.2, -2.2 + (i * 4.4) / 14, 0.04, 2.3, 0.04, 0x34383b, 0, 'k'); for (const y of [0.1, 2.3]) S.box(0, y, 0, 0.05, 0.06, 4.6, 0x34383b, 0, 'k'); f.p.frame(); }
  for (const y of [4.3, 7.9]) q.win(m, y, 1.9, 2.6, { cols: 2, rows: [0.33, 0.66], frame: gr, ring: 0.1, trim: gr, on: y > 5, sill: false }); for (const u of [1.9, L - 1.9]) for (const y of [4.0, 7.6]) q.oriel(u - 1.6, u + 1.6, y, y + 3.0, 0.9, gr, 0, (w, i) => w.win(w.l / 2, y + 0.3, w.l * 0.84, 2.4, { cols: i === 1 ? 2 : 1, rows: [0.33, 0.66], frame: gr, sill: false, on: i === 1 && y < 5 }), { foot: y < 5 ? 0.35 : 0.1, capColor: 0x7d4a44 });
  for (const u of [m - 2.6, m + 2.6]) q.box(u, 3.6, 0.5, 8.6, 0.12, 0xa8625a, B); f.course(11.3, 11.75, 0.12, 0xb09a90); f.done(); pave(k, [[146.6, 796.4], [146.8, 801.4], [149.7, 801.2], [149.5, 796.4]], 0xbdb6aa);
}
/** 1659, 1657 and 1653: a front of pale stone, a house of red brick with a wooden stoop, grey stone with an arched window and white doors at the drive. */
export function n1657(k: Kit) {
  const f = front(k, [[150.64, 813.89], [149.7, 816.93], [149.67, 821.05]], 12.6, [[12.6, 0xd9d0bc, CUT]]), [a, c] = f.panels, o: Win = { rows: [0.5], frame: DARK, ring: 0.14, trim: 0xe6dfcf }; for (const y of [1.9, 5.3, 8.7]) { c.wins(0.4, c.l - 0.4, 2, y, 1.1, 2.1, { ...o, on: y > 8 }); if (y > 2) a.win(a.l / 2, y, 1.0, 2.0, o); } c.win(c.l / 2, 0.1, 2.2, 0.8, { cols: 2, rows: [], sill: false }); a.door(a.l / 2, 1.3, 1.1, 2.6, 0x33291f, o); a.stoop(a.l / 2, 1.6, 1.3, { color: 0xd9d0bc }); for (const y of [4.7, 8.1]) f.course(y, y + 0.25, 0.1, 0xe6dfcf); f.cornice(11.8, 0.8, 0.4, 0xe6dfcf, 0.45); f.done();
  const g = plain(k, [[150.73, 821.52], [150.99, 827.76]], 12.4, 0xa4503c, LIME, { us: [1.4, 3.6, 5.2], rows: [[1.9, 2.1], [5.4, 2.0], [8.8, 1.9]], win: { frame: 0x8a4a3a }, belts: [4.8, 8.2], cornice: 0x3a2f2c, door: [1.4, 1.5, 1.2, 2.6, 0x3a2a22], stoop: 0 }), q = g.panels[0]; q.box(1.4, 4.35, 2.0, 0.35, 0.45, 0x3a2f2c, 0); q.stoop(1.4, 1.7, 1.5, { color: 0xa8683f, x: 0.9 }); g.done();
  const st = 0xc4b79c, h = front(k, parts([150.01, 835.99], [149.96, 841.93], 0.36), 12.0, [[1.4, st, H], [12, st, H]]), [e, w] = h.panels, v: Win = { arch: 'round', ring: 0.3, trim: 0xd3c7ad, frame: 0xf0eee8, cols: 3, rows: [0.45] }; e.win(e.l / 2, 1.0, 1.35, 2.9, { door: 0xe9e9e6, ring: 0.2, trim: 0xf0eee8, sill: false }); w.win(w.l / 2, 1.7, 2.5, 2.4, { ...v, on: true }).win(w.l / 2, 5.5, 2.4, 2.0, { ...v, arch: 'seg' }).win(w.l / 2, 8.9, 2.2, 1.9, { ...v, arch: undefined }).win(w.l / 2, 0.35, 2.2, 0.6, { rows: [], glass: 0xe0ddd2, sill: false }); for (const y of [5.5, 8.9]) e.win(e.l / 2, y, 1.0, 1.9, { frame: 0xf0eee8, trim: 0xd3c7ad, head: 0.3 }); for (const y of [4.7, 8.2]) h.course(y, y + 0.3, 0.12, 0xd3c7ad); w.box(0.05, 1.4, 0.35, 10.4, 0.14, st, H); h.cornice(11.2, 0.8, 0.4, 0xb5a88c, 0.45); e.stoop(e.l / 2, 1.8, 1.0, { color: 0xd3c7ad }); h.done();
}
/** Fences. */
export function yards(k: Kit) {
  k.cast = 0; iron(k, [[146.9, 719.6], [147.3, 725.4]], [[147.2, 724.4]], 1.25); shrubs(k, [148.3, 720], [148.4, 722.8], 3, 0.4); iron(k, [[147.6, 740.4], [148.0, 753.6]], [[147.7, 743]], 1.2); shrubs(k, [150.5, 741.5], [151, 753], 8, 0.9, [0x3f6a36, 0x4f7a3f, 0x355f38]); iron(k, [[147.4, 808.2], [147.9, 834.8]], [[147.45, 815.3], [147.7, 822.9], [147.85, 831.5]], 1.15); shrubs(k, [149.3, 829.4], [149.4, 834.6], 4, 0.8);
}
