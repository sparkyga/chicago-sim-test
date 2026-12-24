import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import { C, bow, front } from './goldcoast-kit';

const B = M.BRICK, H = M.HEWN, CUT = M.CONCRETE, SH = M.SHINGLE;

/** 1240 to 1250 North Astor Street, the west side below Goethe Street, after photos of 2023. */
export function astor1240(k: Kit) {
  // Pale rough stone, two arches below, a black metal bay above them, a gable with three small windows.
  const st = 0xc9bd9f, bl = 0x24272b, f = front(k, [[1884.74, 1647.79], [1884.79, 1641.08]], 9.9, [[4.6, st, H], [9.9, st, H]]), q = f.panels[0], pale = 0xd6ccb4;
  q.door(1.75, 1.2, 1.9, 3.0, bl, { arch: 'round', fan: true, ring: 0.42, trim: pale, leaves: 2, frame: bl }).win(4.75, 1.45, 1.9, 2.8, { arch: 'round', ring: 0.42, trim: pale }); q.column(3.25, 0.05, 1.1, 3.2, 0.2, pale); q.box(3.25, 3.15, 0.95, 0.35, 0.16, pale); q.wins(3.9, 5.6, 2, 0.1, 0.7, 0.7, { rows: [] });
  q.oriel(1.0, 5.7, 5.15, 8.35, 1.0, bl, 0, (w, i) => { w.win(w.l / 2, 5.75, w.l * (i === 1 ? 0.8 : 0.62), 2.1, { frame: bl, sill: false, rows: [0.75], on: i === 1 }); for (const u of [0.1, w.l - 0.1]) w.box(u, 5.4, 0.14, 2.6, 0.08, 0x3a3e43, 0); }, { foot: 0.6, capColor: bl });
  q.wins(1.9, 4.8, 3, 8.75, 0.82, 1.05, { rows: [], sill: false }); f.course(8.6, 8.75, 0.12, pale); q.gable(0.3, 6.4, 9.9, 13.2, st, H, { trim: pale, back: 9, roof: 0x44494f }); q.win(3.35, 10.5, 1.0, 0.9, { on_: true, arch: 'round', ring: 0.14, trim: pale }); q.stoop(1.75, 1.9, 1.2, { color: pale }); f.done();
}
export function astor1242(k: Kit) {
  // Brown and yellow sandstone: a round porch arch and a window beside it, a black bay under an arched window, a slate roof with a stone dormer.
  const st = 0xa0764e, bl = 0x24272b, f = front(k, [[1883.6, 1641.07], [1883.6, 1635.3]], 9.4, [[9.4, st, H]]), q = f.panels[0], w0 = 0x8a5f42;
  q.door(1.55, 1.1, 1.75, 3.0, 0x3a2820, { arch: 'round', ring: 0.45, trim: w0, fan: true }).win(4.1, 1.5, 1.55, 2.6, { arch: 'round', ring: 0.4, trim: w0, glass: 0xb8b8ae }); q.oriel(2.35, 5.5, 5.0, 8.1, 0.95, bl, 0, (w, i) => { w.win(w.l / 2, 5.6, w.l * 0.72, 2.0, { frame: bl, sill: false, rows: [0.75], on: i === 1 }); }, { foot: 0.7, capColor: bl }); q.win(1.35, 5.6, 1.1, 2.2, { arch: 'seg', ring: 0.2, trim: w0 });
  f.course(4.55, 4.75, 0.08, w0); q.mansard(0, 5.75, 9.4, 12.5, 1.5, 0x3f454c, { edge: bl, back: 7 }); q.gable(2.1, 5.7, 9.4, 12.4, st, H, { trim: w0, back: 3, roof: 0x3f454c }); q.win(3.9, 8.75, 1.5, 2.0, { on_: true, arch: 'round', ring: 0.28, trim: w0, cols: 2 }); q.dormer(1.05, 9.9, 0.7, 1.0, { wall: bl, top: 'steep' }); q.stoop(1.55, 1.7, 1.1, { color: 0xb59a78 }); f.done();
}
export function astor1244(k: Kit) {
  // The round one of red brick at the alley.
  const br = 0x94503f, st = 0xa8604c, f = front(k, bow([1882.3, 1635.27], [1883.55, 1632.2], [1881.95, 1629.17], 6), 13, [[1.4, 0x8a4a3b, B], [13, br, B]]);
  f.panels.forEach((q, i) => { if (i % 2 === 0 || i === 5) { const u = q.l / 2, w = Math.min(0.92, q.l * 0.8); if (i === 5) return; q.win(u, 1.7, w, 2.35, { iron: true, head: 0.24, trim: st, sill: true, on: i === 2 }); q.win(u, 5.35, w, 2.3, { arch: 'round', iron: true, ring: 0.16, trim: st }); q.win(u, 9.1, w, 2.0, { arch: 'seg', iron: true, ring: 0.14, trim: st, on: i === 4 }); q.win(u, 0.2, w, 0.8, { rows: [], sill: false }); } });
  f.course(1.35, 1.6, 0.1, 0xb8a48a); f.course(4.7, 4.9, 0.08, st); f.course(8.35, 8.55, 0.08, st); f.cornice(12.1, 0.8, 0.35, 0x8a4a3b, 0.4); f.done();
}
export function astor1246(k: Kit) {
  // Smooth and rough grey stone: a gable with a bronze bay, a wide porch arch, and a small round tower on the corner with a red and green point.
  const st = 0xc4b999, pale = 0xd3c8ac, br = 0x5a4334, f = front(k, [[1880.05, 1627.0 - 1.9], [1879.65, 1615.3]], 8.9, [[8.9, 0xcabf9f, CUT]]), q = f.panels[0], W = q.l;
  q.wins(0.6, 4.4, 2, 1.1, 1.25, 2.4, { head: 0.2, trim: pale, on: false }); q.win(6.75, 0.15, 2.5, 3.35, { arch: 'round', ring: 0.55, trim: pale, frame: 0x3a2b22, glass: 0x1c1a18, rows: [], sill: false }); for (const u of [5.2, 8.3]) q.box(u, -0.2, 0.7, 2.6, 0.06, pale, H);
  q.oriel(1.1, 4.1, 4.75, 7.35, 0.85, br, 0, (w, i) => { w.win(w.l / 2, 5.0, w.l * 0.8, 1.85, { frame: br, sill: false, rows: [0.72], on: i !== 1 }); }, { foot: 0.7, capColor: 0x6b5240 }); q.win(5.4, 5.6, 1.1, 0.75, { rows: [], ring: 0.12, trim: pale });
  q.gable(0, 5.2, 8.9, 13.2, st, H, { trim: pale, back: 11, roof: 0x8f4a3d, tip: true }); { const S = q.go(2.6); void S; } q.win(2.6, 7.65, 2.2, 1.85, { on_: true, arch: 'round', ring: 0.34, trim: pale, cols: 3 }); q.balcony(1.5, 3.7, 7.62, 0.7, br, { h: 0.6 });
  q.mansard(5.2, W, 8.9, 11.4, 1.6, 0x8f4a3d, { back: 7, edge: C.green }); q.dormer(6.3, 9.3, 0.8, 1.0, { wall: 0x8f4a3d, roof: 0x8f4a3d, trim: C.green, x: -0.5 });
  // The tower: a stone cylinder on a corbel.
  { const S = q.go(W - 1.05, 0.1), r = 0.95; S.cyl(0, 0, 3.4, 4.6, 0.25, r, 12, pale, CUT); S.cyl(0, 0, 4.6, 9.4, r, r, 12, st, H); S.cyl(0, 0, 9.4, 9.75, r + 0.12, r + 0.12, 12, C.green); S.cyl(0, 0, 9.75, 12.6, r + 0.16, 0.34, 12, 0x8f4a3d, SH); S.cyl(0, 0, 12.6, 14.2, 0.36, 0.05, 10, C.green); S.ball(0, 14.35, 0, 0.12, 0.2, 0.12, 6, C.green); S.beam([0, 14.4, 0], [0, 15.4, 0], 0.05, C.green); for (const [y, h] of [[5.2, 1.6], [7.2, 0.8]]) { S.box(r - 0.02, y + h / 2, 0, 0.1, h + 0.2, 0.72, pale, CUT); S.box(r + 0.01, y + h / 2, 0, 0.1, h, 0.52, 0x2c3842, M.GLASS); } }
  f.course(4.15, 4.3, 0.06, pale); f.done();
}
export function astor1250(k: Kit) {
  // Smooth limestone: three arches, three tall windows with rails, three small ones, a cornice on blocks.
  const st = 0xd3c7aa, hi = 0xddd2b8, f = front(k, [[1878.47, 1615.0], [1878.03, 1606.7]], 12, [[12, st, CUT]]), q = f.panels[0]; for (const [i, u] of [1.6, 4.4, 7.2].entries()) { if (i < 2) q.win(u, 0.75, 1.6, 2.9, { arch: 'round', ring: 0.2, trim: hi, cols: 2, on: i === 1 }); else q.door(u, 0.2, 1.7, 3.45, 0x1f2325, { arch: 'round', ring: 0.2, trim: hi, fan: true }); q.win(u, 4.95, 1.35, 2.5, { ring: 0.22, trim: hi, iron: true, cols: 2 }); q.win(u, 8.75, 1.25, 1.55, { ring: 0.16, trim: hi, cols: 2 }); }
  for (let i = 0; i < 5; i++) f.course(0.55 + i * 0.75, 0.58 + i * 0.75, 0.012, 0xb3a88e); f.course(4.15, 4.45, 0.16, hi); f.course(8.1, 8.25, 0.08, hi); f.cornice(10.95, 0.8, 0.6, hi, 0.55); for (let i = 0; i < 9; i++) { const S = q.go(0.6 + i * 0.96); S.ball(-0.4, 12.2, 0, 0.3, 0.34, 0.5, 6, i % 2 ? 0x56803f : 0x486f37, M.FOLIAGE); } f.done();
}

/** 1345, 1347, 1349 and 1355 North Astor Street, the east side above Banks Street. */
export function astor1349(k: Kit) {
  // Pinkish brick, wholly round, white sashes, a door under an arch at the right.
  const br = 0xa5705a, st = 0xcdbfa6, w = 0xe2ddd0, f = front(k, bow([1869.12, 1408.84], [1868.3, 1411.5], [1869.38, 1414.03], 5), 13.6, [[1.5, 0xc3b69e, CUT], [13.6, br, B]]);
  f.panels.forEach((q, i) => { const u = q.l / 2; if (i % 2 === 0) for (const [y, h] of [[1.9, 2.3], [5.5, 2.1], [8.9, 1.8]]) { if (i === 4 && y < 3) q.door(u, 1.4, 0.95, 2.9, 0x6a4a30, { arch: 'round', ring: 0.16, trim: st }); else q.win(u, y, 0.92, h, { frame: w, cols: 2, rows: [0.33, 0.66], head: 0.22, trim: st, on: i + y === 7.5 }); } }); f.course(1.4, 1.6, 0.08, st); f.course(12.2, 12.4, 0.08, st); f.course(13.35, 13.6, 0.14, st); f.panels[4].stoop(0.5, 1.2, 1.4, { iron: true }); f.done();
}
export function astor1347(k: Kit) {
  // Pale stone below, a dark metal bay of two storeys above it under a pointed slate roof.
  const st = 0xcabfa6, bl = 0x2c3034, f = front(k, [[1869.38, 1414.03], [1869.37, 1415.71], [1867.98, 1417.07], [1868.27, 1419.21], [1869.63, 1420.74]].slice(0, 5) as [number, number][], 11.4, [[4.6, st, H], [11.4, bl, 0]]), [a, b, c, d] = f.panels;
  a.door(a.l / 2 - 0.1, 1.2, 1.0, 2.8, 0x3b2a20, { head: 0.2 }); for (const q of [b, c, d]) { q.win(q.l / 2, 1.5, q.l * 0.7, 2.5, { rows: [], head: 0.25, trim: 0xd8cdb4 }); q.win(q.l / 2, 5.6, q.l * 0.76, 1.9, { frame: bl, rows: [0.7], sill: false, on: q === c }); q.win(q.l / 2, 8.8, q.l * 0.76, 1.8, { frame: bl, rows: [0.7], sill: false }); q.box(q.l / 2, 4.75, q.l * 0.8, 0.6, 0.05, 0x3a3f44, 0); q.box(q.l / 2, 7.8, q.l * 0.8, 0.65, 0.05, 0x3a3f44, 0); } a.win(a.l / 2, 5.8, 0.85, 1.7, { frame: bl }); a.win(a.l / 2, 8.9, 0.85, 1.5, { frame: bl });
  for (const y of [4.55, 7.65, 8.5, 11.2]) f.course(y, y + 0.16, 0.12, 0x3a3f44); f.cone(1, 4, 11.4, 14.6, 0x4a5058, { in_: 0.7 }); a.stoop(a.l / 2, 1.3, 1.2, { color: st }); f.done();
}
export function astor1345(k: Kit) {
  // Red and yellow sandstone in rough blocks: two low round arches, a wide window over them, a gable with three small ones.
  const st = 0xa67048, trim = 0x8a5638, f = front(k, [[1869.75, 1420.74], [1870.34, 1427.45]], 9.2, [[9.2, st, H]]), q = f.panels[0]; q.door(1.75, 1.0, 1.9, 2.9, 0x6a3a22, { arch: 'round', ring: 0.45, trim }).win(4.9, 1.2, 2.1, 2.7, { arch: 'round', ring: 0.45, trim, frame: 0x4a4a44, cols: 2 }); q.win(3.35, 5.3, 1.75, 1.95, { arch: 'seg', cols: 3, rows: [0.75], frame: 0x4a4a44, ring: 0.14, trim, on: true }); for (const u of [1.2, 5.5]) q.win(u, 5.7, 0.75, 1.25, { arch: 'round', ring: 0.12, trim });
  f.course(4.75, 4.9, 0.06, trim); q.gable(0, q.l, 9.2, 13.4, st, H, { trim: 0x4a5a50, roof: 0x6a4a42, back: 10, over: 0.3 }); for (const u of [2.3, 3.36, 4.42]) q.win(u, 9.0, 0.72, 1.3, { on_: true, frame: 0xd8d2c2, trim }); q.stoop(1.75, 1.9, 1.0, { color: 0xb08a68 }); f.done();
}
export function astorCourt(k: Kit) {
  // 1355, the Georgian mansion with the great arched windows: stone base, pilasters through two storeys, a balcony over the door.
  const br = 0x9a5546, st = 0xd2c4a8, hi = 0xddd0b5, f = front(k, [[1864.13, 1384.57], [1869.12, 1408.84]], 14, [[4.1, st, CUT], [14, br, B]]), q = f.panels[0], L = q.l, n = 7, w = L / n;
  for (let i = 0; i < n; i++) { const u = w * (i + 0.5); if (i === 0) q.door(u, 0.4, 1.35, 2.7, 0x6b2430, { ring: 0.2, trim: hi }); else if (i === 3) q.door(u, 0.5, 1.7, 2.8, 0x23282a, { ring: 0.3, trim: hi }); else q.win(u, 1.0, 1.15, 1.9, { cols: 2, rows: [0.33, 0.66], ring: 0.14, trim: hi }); q.win(u, 4.7, 1.4, 3.5, { cols: 2, rows: [0.35, 0.7], ring: 0.2, trim: hi, on: i % 3 === 1, iron: i !== 3 }); q.win(u, 8.2, 1.4, 0.72, { on_: true, arch: 'round', ring: 0.2, trim: hi, glass: 0xd8cbb0, frame: hi, rows: [] }); q.box(u, 8.95, 0.34, 0.45, 0.16, hi); q.win(u, 10.0, 1.2, 1.55, { cols: 2, rows: [0.5], ring: 0.14, trim: hi, on: i === 5 }); }
  for (let i = 1; i < n; i++) q.pilaster(w * i, 4.3, 12.3, 0.62, hi, 0.2); for (const u of [0.35, L - 0.35]) q.pilaster(u, 4.3, 12.3, 0.55, hi, 0.2); for (let i = 0; i < 5; i++) f.course(0.6 + i * 0.7, 0.63 + i * 0.7, 0.012, 0xb0a48a); f.course(3.95, 4.3, 0.22, hi); f.course(12.2, 12.6, 0.24, hi); f.cornice(12.6, 0.7, 0.6, hi, 0.5); q.balcony(w * 3.5 - 1.5, w * 3.5 + 1.5, 4.55, 0.95, hi, { stone: true }); for (const u of [w * 3.5 - 1.25, w * 3.5 + 1.25]) { q.column(u, 0.35, 0, 3.7, 0.2, hi); q.go(u - (u < w * 3.5 ? 0.55 : -0.55), 0.3); f.p.draw.box(0, 2.6, 0, 0.28, 0.5, 0.28, 0x1f2325); f.p.draw.box(0, 2.6, 0, 0.2, 0.36, 0.3, 0xfff0c8, M.LAMP); }
  f.done();
}

/** The west side above Schiller Street: 1404, 1406 and 1412. The red corner house is by itself. */
export function astor1404(k: Kit) {
  // Red brick with bands of white stone, a bay of three sides under a gable, white columns before the door.
  const br = 0x9a4a3a, st = 0xdcd5c6, f = front(k, [[1847.44, 1337.2], [1850.51, 1334.17], [1850.52, 1333.11], [1847.49, 1330.34]], 9.4, [[1.3, 0xb7ab96, H], [9.4, br, B]]), [a, b, c] = f.panels; for (const q of [a, c]) for (const [y, h] of [[1.9, 2.2], [5.6, 2.1]]) if (q !== a || y > 4) q.win(q.l / 2, y, 1.7, h, { head: 0.3, trim: st, rows: [0.7], cols: 2, on: y > 4 && q === c }); for (const [y, h] of [[1.9, 2.2], [5.6, 2.1]]) b.win(b.l / 2, y, 0.8, h, { head: 0.3, trim: st });
  a.door(2.1, 1.3, 1.15, 2.7, 0x5a3322, { head: 0.3, trim: st }); for (const y of [1.25, 3.0, 4.6, 6.7]) f.course(y, y + 0.28, 0.04, st); f.cornice(8.9, 0.5, 0.3, st, 0.4); a.portico(2.1, 2.5, 1.9, 1.3, 3.9, 0xe4dfd2, { roof: 0xa9a59a }); a.stoop(2.1, 1.7, 1.3, { x: 1.9, color: 0xd0c8b8 });
  const g = front(k, [[1848.1, 1337.2], [1848.1, 1330.34]], 9.6, []).panels[0]; g.gable(0, g.l, 9.4, 14.2, br, B, { trim: 0x6a5a50, back: 10, roof: 0x5a4440, over: 0.35 }); for (const [u, h] of [[2.5, 1.5], [3.43, 2.0], [4.36, 1.5]]) g.win(u, 9.7, 0.7, h, { on_: true, arch: 'round', ring: 0.16, trim: st }); g.f.done(false); f.done();
}
export function astor1406(k: Kit) {
  // Pale limestone in the French manner: a banded ground floor, a long iron balcony, arched doors behind it, slate with round dormers, a tall chimney.
  const st = 0xcfc5ae, hi = 0xdad1bb, f = front(k, [[1846.12, 1330.02], [1845.76, 1318.44]], 12.6, [[12.6, st, CUT]]), q = f.panels[0], L = q.l, w = L / 3; for (let i = 0; i < 3; i++) { const u = w * (i + 0.5); if (i === 1) q.door(u, 0.3, 1.35, 3.1, 0x23282a, { ring: 0.2, trim: hi }); else q.win(u, 0.5, 1.3, 2.9, { cols: 2, rows: [0.4, 0.75], ring: 0.15, trim: hi, iron: true }); q.win(u, 4.5, 1.35, 3.1, { arch: 'round', cols: 2, rows: [0.4, 0.8], ring: 0.24, trim: hi, key: true, sill: false, on: i === 0 }); q.win(u, 9.0, 1.2, 2.0, { cols: 2, rows: [0.5], ring: 0.18, trim: hi, iron: true, on: i === 2 }); }
  for (let i = 0; i < 6; i++) f.course(0.55 + i * 0.6, 0.59 + i * 0.6, 0.012, 0xaaa08a); f.course(3.95, 4.2, 0.12, hi); q.balcony(0.5, L - 0.5, 4.42, 0.95, hi, { h: 0.95 }); for (const u of [0.3, L - 0.3]) for (let i = 0; i < 10; i++) q.box(u, 4.7 + i * 0.75, 0.55, 0.55, 0.05, hi); f.course(8.3, 8.5, 0.1, hi); f.cornice(11.9, 0.7, 0.55, hi, 0.45); q.mansard(0, L, 12.6, 15.6, 1.3, 0x4c545c, { back: 8, edge: C.green }); for (let i = 0; i < 3; i++) q.dormer(w * (i + 0.5), 13.0, 1.0, 1.4, { wall: hi, trim: hi, top: 'round', x: 0, code: CUT }); { const S = q.go(L - 0.7, -3); S.box(0, 15.5, 0, 2.6, 8, 1.2, 0xb59a7c, B, 'b'); S.box(0, 19.6, 0, 2.8, 0.3, 1.4, hi, CUT); for (const x of [-0.8, 0, 0.8]) S.cyl(x, 0, 19.7, 20.5, 0.16, 0.13, 8, 0xa8644a); } f.done(false);
}
export function astor1412(k: Kit) {
  // The Thomas Hinde house, 1892: rows of leaded windows between bands of grey carved stone, orange brick, a broad gable.
  const br = 0xb39468, st = 0x8f9184, dk = 0x4a4c42, f = front(k, [[1847.95, 1314.62], [1847.8, 1308.1]], 10.2, [[0.95, st, CUT], [10.2, br, B]]), q = f.panels[0], L = q.l, o = { frame: dk, sill: false, rows: [0.55] };
  q.wins(0.35, 4.75, 4, 1.35, 0.92, 2.0, o); q.door(5.6, 0.75, 1.1, 2.6, 0x3a2a20, { trim: st, ring: 0.15 }); q.wins(0.35, L - 0.35, 5, 4.6, 1.0, 1.95, o); q.wins(0.75, L - 0.75, 5, 7.9, 0.85, 1.7, { ...o, arch: undefined }); for (let i = 0; i <= 5; i++) { q.box(0.35 + ((L - 0.7) * i) / 5, 4.5, 0.2, 2.15, 0.12, st); q.box(0.75 + ((L - 1.5) * i) / 5, 7.8, 0.18, 1.9, 0.1, st); }
  for (const [y, h, d] of [[1.0, 0.3, 0.1], [3.4, 1.1, 0.12], [6.6, 1.2, 0.14], [9.65, 0.5, 0.12]]) f.course(y, y + h, d, st); for (const y of [3.45, 6.65]) for (let i = 0; i < 9; i++) q.box(0.45 + (i * (L - 0.9)) / 8, y + 0.3, 0.36, 0.42, 0.17, 0x7e8074); q.gable(0, L, 10.2, 14.3, br, B, { trim: st, back: 12, roof: 0x55504c, over: 0.25 }); q.wins(2.1, L - 2.1, 2, 10.9, 0.8, 1.1, { on_: true, frame: dk, rows: [0.5], sill: false }); q.box(L / 2, 10.55, 3.2, 0.2, 0.1, st); q.box(L / 2, 12.15, 2.6, 0.22, 0.1, st); q.stoop(5.6, 1.4, 0.75, { x: 0.5, color: st }); f.done();
}

/** 1432 to 1444, the west side below Burton Place. */
export function astor1432(k: Kit) {
  const br = 0xb9a383, f = front(k, [[1845.21, 1253.97], [1845.11, 1246.96]], 11.2, [[11.2, br, B]]), q = f.panels[0]; q.door(1.0, 0.2, 1.1, 2.4, 0x2a2624); q.win(4.6, 0.6, 3.2, 1.9, { cols: 4, rows: [], head: 0.15, trim: 0x8f836e }); for (const y of [4.3, 7.8]) q.win(3.5, y, 5.0, 1.7, { cols: 5, rows: [], sill: true, trim: 0x8f836e, on: y > 5 }); f.course(10.95, 11.2, 0.06, 0x8f836e); f.done();
}
export function astor1434(k: Kit) {
  // Yellow stone: a tower bay with a pointed roof at the left, a pierced stone rail over the porch, a steep slate roof with a sharp dormer.
  const st = 0xc9b07c, hi = 0xd6c08e, f = front(k, [[1845.26, 1246.2], [1846.65, 1244.53], [1846.52, 1242.24], [1845.3, 1241.02]], 10.8, [[10.8, st, H]]), [a, b, c] = f.panels; for (const q of [a, b, c]) { const w = Math.min(1.45, q.l * 0.74); q.win(q.l / 2, 1.5, w, 2.3, { rows: [], head: 0.25, trim: hi }); q.win(q.l / 2, 5.3, w, 2.1, { head: 0.25, trim: hi, on: q === b }); q.win(q.l / 2, 8.6, w, 1.45, { head: 0.2, trim: hi }); } for (const [y, d] of [[1.1, 0.12], [4.7, 0.08], [7.9, 0.1]]) f.course(y, y + 0.2, d, hi); f.cornice(10.3, 0.5, 0.3, 0x5a6058, 0.4); f.cone(0, 3, 10.8, 13.4, 0x565e66, { in_: 0.5 }); f.done();
  const g = front(k, [[1845.0, 1241.1], [1844.98, 1238.75]], 8, [[8, st, H]]), q = g.panels[0], L = q.l; q.door(L / 2, 1.3, 1.1, 2.7, 0x6b2f1c); q.win(L / 2, 5.5, 1.3, 1.3, { trim: hi, head: 0.2, cols: 2 }); q.mansard(0, L, 8, 10.8, 1.1, 0x565e66, { back: 4 }); q.dormer(L / 2, 8.5, 0.7, 1.1, { wall: hi, trim: hi, top: 'steep', roof: 0x565e66, x: -0.1 });
  const S = q.go(); S.box(0.75, 4.35, 0, 1.6, 0.3, L + 0.3, hi, CUT); S.box(1.45, 5.05, 0, 0.22, 0.16, L + 0.3, hi, CUT); for (let i = 0; i < 6; i++) S.box(1.45, 4.75, L / 2 - 0.2 - (i * (L - 0.4)) / 5, 0.18, 0.5, 0.17, hi, 0, 'tb'); S.box(1.35, 2.7, -L / 2 - 0.02, 0.42, 3.2, 0.42, hi, CUT); q.stoop(L / 2, 1.6, 1.3, { x: 1.6, color: 0xc4b48e, walls: true, iron: false }); g.done(false);
}
export function astor1436(k: Kit) {
  // Cream limestone: a loggia with short pillars on the second floor, four windows in a row over it, dark eaves with an eye in the slate.
  const st = 0xd6c290, hi = 0xe0d0a4, f = front(k, [[1842.73, 1238.71], [1842.49, 1231.09]], 11.2, [[11.2, st, CUT]]), q = f.panels[0], L = q.l; q.wins(0.5, 3.9, 4, 0.7, 0.68, 1.95, { rows: [0.68], sill: false }); q.box(2.2, 0.5, 3.6, 0.2, 0.12, hi); q.door(5.0, 0.25, 1.35, 2.75, 0x6a2a1c, { leaves: 2 }); q.door(6.75, 0.15, 0.75, 2.1, 0x24221f); for (let i = 0; i < 3; i++) { const u = 1.45 + i * 2.35; q.win(u, 4.1, 1.5, 2.45, { cols: 2, rows: [0.75], sill: false, iron: true, on: i === 1 }); } for (let i = 0; i < 4; i++) q.column(0.28 + i * 2.35, 0.2, 4.1, 6.75, 0.17, hi);
  f.course(3.55, 4.05, 0.42, hi); f.course(6.75, 7.2, 0.45, hi); f.course(7.2, 7.35, 0.55, C.green); q.wins(0.7, L - 0.7, 5, 7.95, 0.86, 1.75, { rows: [], trim: hi, box: false }); for (const u of [2.3, 5.2]) { const S = q.go(u); S.box(0.16, 7.85, 0, 0.24, 0.24, 1, 0x8a4a34); } f.course(10.35, 10.7, 0.12, 0x3a322c); f.cornice(10.7, 0.5, 0.75, 0x33302c, 0.5); q.mansard(0, L, 11.2, 13.6, 2.6, 0x575a5e, { back: 6 }); { const S = q.go(3.6, -1.1); for (let i = 0; i < 6; i++) { const a = (Math.PI * i) / 6, b = (Math.PI * (i + 1)) / 6; S.quad([0.35, 11.75, 0], [0.35, 11.75 + Math.sin(a) * 0.55, Math.cos(a) * 1.1], [0.35, 11.75 + Math.sin(b) * 0.55, Math.cos(b) * 1.1], [0.35, 11.75, 0], 0x2c3842, M.GLASS); S.quad([0.45, 11.75 + Math.sin(a) * 0.65, Math.cos(a) * 1.25], [0.45, 11.75 + Math.sin(b) * 0.65, Math.cos(b) * 1.25], [-0.9, 11.9 + Math.sin(b) * 0.6, Math.cos(b) * 1.3], [-0.9, 11.9 + Math.sin(a) * 0.6, Math.cos(a) * 1.3], 0x4c4f53, SH, true); } } f.done(false);
}
export function astor1442(k: Kit) {
  // Tan brick with pale stone at the corners: a square bay of two storeys at the left, a pointed porch with steps at the right.
  const br = 0xb08c5c, st = 0xcdc0a2, dk = 0x2a2b2c, f = front(k, [[1843.46, 1224.39], [1843.52, 1216.62]], 11.5, [[1.4, st, H], [4.4, 0xc4b594, H], [11.5, br, B]]), q = f.panels[0]; q.win(6.1, 1.5, 1.35, 3.1, { arch: 'round', ring: 0.4, trim: st, glass: 0x2a1c16, rows: [], sill: false }); q.box(6.1, 4.5, 0.5, 0.75, 0.1, st); q.door(6.1, 1.45, 1.0, 2.3, 0x4a2a1e, { on_: true }); q.wins(5.3, 6.9, 2, 5.9, 0.66, 1.1, { rows: [], ring: 0.12, trim: st }); q.win(2.6, 9.0, 2.4, 1.3, { cols: 2, ring: 0.14, trim: st, on: true }); q.win(6.1, 9.0, 1.15, 1.3, { ring: 0.14, trim: st });
  q.oriel(0.9, 4.3, 1.3, 7.9, 1.0, br, B, (w, i) => { for (const [y, h] of [[1.9, 2.2], [5.3, 1.9]]) w.win(w.l / 2, y, w.l * (i === 1 ? 0.76 : 0.6), h, { cols: i === 1 ? 2 : 1, ring: 0.12, trim: st, on: i === 1 && y > 3 }); w.box(w.l / 2, 4.3, w.l, 0.4, 0.06, st); }, { foot: 0, capColor: dk, cone: 1.0, roof: 0x33363a }); { const S = q.go(2.6, 0.5); S.box(0, 0.4, 0, 1.0, 1.9, 2.9, st, H, 'kb'); } f.cornice(10.8, 0.5, 0.2, 0x8f6f48, 0.3); f.course(11.3, 11.5, 0.1, st); q.stoop(6.1, 1.6, 1.45, { x: 0.7, color: 0xc9bea6 }); f.done();
}
export function astor1444(k: Kit) {
  // The Edward P. Russell house by Holabird and Root, 1929: smooth white stone, a long curved window of black metal, two windows like almonds beside the door.
  const st = 0xe0dacb, bl = 0x1e2226, gr = 0x8a9296, f = front(k, [[1844.44, 1215.71], [1844.5, 1208.54]], 17.6, [[17.6, st, CUT]]), q = f.panels[0], u0 = 2.75; q.win(u0, 0.35, 1.15, 3.0, { sill: false, rows: [0.72], ring: 0.42, trim: gr, frame: bl, arch: 'seg', on: true }); for (const u of [1.0, 4.45]) { const S = q.go(u, 0.03), E = (r: number, x: number, c: number, m: number) => { const N = 8, P = (i: number, s: number): number[] => { const t = i / N; return [x, 2.1 + (t - 0.5) * 1.7 * r, s * Math.sin(Math.PI * t) * 0.34 * r]; }; for (let i = 0; i < N; i++) S.quad(P(i, 1), P(i, -1), P(i + 1, -1), P(i + 1, 1), c, m); }; E(1.12, 0, 0x3a3f42, 0); E(0.94, 0.02, 0x20282e, M.GLASS); S.quad([0.04, 1.4, 0.015], [0.04, 1.4, -0.015], [0.04, 2.8, -0.015], [0.04, 2.8, 0.015], 0x5a6064); }
  q.door(6.55, 0.2, 0.85, 2.3, 0x1c1f22); q.oriel(1.45, 4.05, 4.3, 15.9, 0.55, bl, 0, (w, i) => { for (const [y, h] of [[4.7, 2.3], [8.0, 2.3], [11.2, 2.2], [14.1, 1.4]]) { w.win(w.l / 2, y, w.l * 0.9, h, { frame: bl, sill: false, cols: 1, rows: [0.3, 0.65], on: y > 11 || i === 1, glass: 0x46525a }); if (y < 14) w.box(w.l / 2, y + h + 0.1, w.l * 0.8, 0.6, 0.05, 0x33393f, 0); } }, { round: true, n: 5, foot: 0, capColor: bl }); q.win(5.5, 5.4, 0.85, 2.9, { frame: bl, cols: 2, rows: [0.3, 0.6], sill: false, trim: st }); q.win(5.5, 10.2, 0.85, 1.9, { frame: bl, arch: 'round', cols: 2, sill: false }); q.box(5.5, 8.7, 0.8, 1.0, 0.03, 0xd3ccbb);
  { const S = q.go(5.5, 0.03); for (const [r, x, c, m] of [[1.15, 0, bl, 0], [0.95, 0.02, 0x2c3842, M.GLASS]] as const) for (let i = 0; i < 10; i++) { const a = (Math.PI * 2 * i) / 10, b = (Math.PI * 2 * (i + 1)) / 10; S.tri([x, 14.9, 0], [x, 14.9 + Math.sin(a) * 0.52 * r, Math.cos(a) * 0.33 * r], [x, 14.9 + Math.sin(b) * 0.52 * r, Math.cos(b) * 0.33 * r], c, m); } } for (const y of [4.2, 8.0, 12.4]) f.course(y, y + 0.02, 0.008, 0xbab3a2); f.course(17.4, 17.6, 0.04, 0xd3ccbb); f.done();
}
