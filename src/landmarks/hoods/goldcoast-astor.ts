import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import { C, bow, front, shade, yard } from './goldcoast-kit';

const B = M.BRICK, H = M.HEWN, CUT = M.CONCRETE, SH = M.SHINGLE;

/** 1240 to 1250 North Astor Street, the west side below Goethe Street, after photos of 2023. */
export function astor1240(k: Kit) {
  // Pale rough stone, two arches below, a black metal bay above them, a gable with three small windows.
  const st = 0xc9bd9f, bl = 0x24272b, f = front(k, [[1884.74, 1647.79], [1884.79, 1641.08]], 9.9, [[4.6, st, H], [9.9, st, H]]), q = f.panels[0], pale = 0xd6ccb4;
  q.door(1.75, 1.2, 1.9, 3.0, bl, { arch: 'round', fan: true, ring: 0.42, trim: pale, leaves: 2, frame: bl }).win(4.75, 1.45, 1.9, 2.8, { arch: 'round', ring: 0.42, trim: pale }); q.column(3.25, 0.05, 1.1, 3.2, 0.2, pale); q.box(3.25, 3.15, 0.95, 0.35, 0.16, pale); q.wins(3.9, 5.6, 2, 0.1, 0.7, 0.7, { rows: [] });
  q.oriel(1.0, 5.7, 5.15, 8.35, 1.0, bl, 0, (w, i) => { w.win(w.l / 2, 5.75, w.l * (i === 1 ? 0.8 : 0.62), 2.1, { frame: bl, sill: false, rows: [0.75], on: i === 1 }); for (const u of [0.1, w.l - 0.1]) w.box(u, 5.4, 0.14, 2.6, 0.08, 0x3a3e43, 0); }, { foot: 0.6, capColor: bl });
  q.wins(1.9, 4.8, 3, 8.75, 0.82, 1.05, { rows: [], sill: false }); f.course(8.6, 8.75, 0.12, pale); q.gable(0.3, 6.4, 9.9, 13.2, st, H, { trim: pale, back: 9, roof: 0x44494f }); q.win(3.35, 10.5, 1.0, 0.9, { on_: true, arch: 'round', ring: 0.14, trim: pale }); q.stoop(1.75, 1.9, 1.2, { color: pale }); f.done(); yard(f, 4.2, 1.75);
}
export function astor1242(k: Kit) {
  // Brown and yellow sandstone: a round porch arch and a window beside it, a black bay under an arched window, a slate roof with a stone dormer.
  const st = 0xa0764e, bl = 0x24272b, f = front(k, [[1883.6, 1641.07], [1883.6, 1635.3]], 9.4, [[9.4, st, H]]), q = f.panels[0], w0 = 0x8a5f42;
  q.door(1.55, 1.1, 1.75, 3.0, 0x3a2820, { arch: 'round', ring: 0.45, trim: w0, fan: true }).win(4.1, 1.5, 1.55, 2.6, { arch: 'round', ring: 0.4, trim: w0, glass: 0xb8b8ae }); q.oriel(2.35, 5.5, 5.0, 8.1, 0.95, bl, 0, (w, i) => { w.win(w.l / 2, 5.6, w.l * 0.72, 2.0, { frame: bl, sill: false, rows: [0.75], on: i === 1 }); }, { foot: 0.7, capColor: bl }); q.win(1.35, 5.6, 1.1, 2.2, { arch: 'seg', ring: 0.2, trim: w0 });
  f.course(4.55, 4.75, 0.08, w0); q.mansard(0, 5.75, 9.4, 12.5, 1.5, 0x3f454c, { edge: bl, back: 7 }); q.gable(2.1, 5.7, 9.4, 12.4, st, H, { trim: w0, back: 3, roof: 0x3f454c }); q.win(3.9, 8.75, 1.5, 2.0, { on_: true, arch: 'round', ring: 0.28, trim: w0, cols: 2 }); q.dormer(1.05, 9.9, 0.7, 1.0, { wall: bl, top: 'steep' }); q.stoop(1.55, 1.7, 1.1, { color: 0xb59a78 }); f.done(); yard(f, 4.2, 1.55);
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
  f.course(4.15, 4.3, 0.06, pale); f.done(); yard(f, 3.8, 6.75);
}
export function astor1250(k: Kit) {
  // Smooth limestone: three arches, three tall windows with rails, three small ones, a cornice on blocks.
  const st = 0xd3c7aa, hi = 0xddd2b8, f = front(k, [[1878.47, 1615.0], [1878.0, 1606.1]], 12, [[12, st, CUT]]), q = f.panels[0]; for (const [i, u] of [1.6, 4.4, 7.2].entries()) { if (i < 2) q.win(u, 0.75, 1.6, 2.9, { arch: 'round', ring: 0.2, trim: hi, cols: 2, on: i === 1 }); else q.door(u, 0.2, 1.7, 3.45, 0x1f2325, { arch: 'round', ring: 0.2, trim: hi, fan: true }); q.win(u, 4.95, 1.35, 2.5, { ring: 0.22, trim: hi, iron: true, cols: 2 }); q.win(u, 8.75, 1.25, 1.55, { ring: 0.16, trim: hi, cols: 2 }); }
  for (let i = 0; i < 5; i++) f.course(0.55 + i * 0.75, 0.58 + i * 0.75, 0.012, 0xb3a88e); f.course(4.15, 4.45, 0.16, hi); f.course(8.1, 8.25, 0.08, hi); f.cornice(10.95, 0.8, 0.6, hi, 0.55); for (let i = 0; i < 9; i++) { const S = q.go(0.6 + i * 0.96); S.ball(-0.4, 12.2, 0, 0.3, 0.34, 0.5, 6, i % 2 ? 0x56803f : 0x486f37, M.FOLIAGE); } f.done(); yard(f, 3.2, 7.2);
}
void shade;
