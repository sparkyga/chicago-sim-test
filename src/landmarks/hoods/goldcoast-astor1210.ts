import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import { bow, front } from './goldcoast-kit';

const B = M.BRICK, CUT = M.CONCRETE, DK = 0x25282a;
export function astor1210(k: Kit) {
  // The McConnell flats, 1897, by Holabird and Roche: orange brick on two floors of stone, a round tower at the corner from the third storey to the roof.
  const br = 0xa4664a, st = 0xcdc3ac, o = { trim: st, frame: DK }, rows: [number, number][] = [[8.6, 2.0], [12.0, 1.9], [15.4, 1.9], [18.8, 1.9], [22.2, 1.8], [25.2, 1.6]], low: [number, number][] = [[1.2, 2.0], [4.7, 2.0]], line: [number, number][][] = [[[1891.23, 1771.28], [1892.44, 1772.21], [1895.18, 1772.23], [1896.1, 1771.33], [1903.72, 1771.08]], [[1908.33, 1765.78], [1907.31, 1760.44], [1907.93, 1759.37], [1907.49, 1756.47], [1906.59, 1755.86], [1904.98, 1747.47], [1905.75, 1746.4], [1905.01, 1743.35], [1904.1, 1743.04], [1903.07, 1738.76], [1903.69, 1736.94], [1903.4, 1735.56], [1902.64, 1734.34]]];
  for (const pts of line) { const f = front(k, pts, 28.6, [[7.4, st, CUT], [28.6, br, B]], 5.1); f.panels.forEach((q, i) => { if (q.l < 1.3) return; const n = q.l > 4 ? Math.round(q.l / 2.7) : 1, us = Array.from({ length: n }, (_, j) => (q.l * (j + 0.5)) / n); if (pts === line[1] && i === 4) { q.grid(us, [low[1], ...rows], 1.1, o); q.door(q.l / 2, 0.5, 1.8, 3.0, 0x2a2826, { ring: 0.3, trim: st }); } else q.grid(us, [...low, ...rows], Math.min(1.1, q.l * 0.6), o); }); f.course(7.2, 7.6, 0.16, st); f.course(24.4, 24.7, 0.12, br); f.cornice(27.2, 1.4, 0.9, 0x8a5a44, 0.5); f.done(); }
  const t = front(k, bow([1903.7, 1771.1], [1908.9, 1771.2], [1909.2, 1766.7], 10), 28.9, [[7.4, st, CUT], [28.9, br, B]], 5.1); t.panels.forEach((q, i) => { if (i % 2) q.grid([q.l / 2], [...low, ...rows], q.l * 0.72, o); }); t.course(7.0, 7.7, 0.5, st, 0, t.panels.length, 0.1); t.course(24.4, 24.7, 0.12, br); t.cornice(27.4, 1.5, 0.9, 0x8a5a44, 0.4); t.done();
}
