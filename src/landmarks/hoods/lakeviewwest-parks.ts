import { M } from '../../game/art';
import { bar } from '../exteriors/roofs';
import type { Kit, Place } from '../exteriors/kit';
import * as P from './parts';

/** The four small parks and the yards of Hamilton School and St. Andrew, after photos. */
const Q = Math.PI / 2, G = M.GLOSS;
/** Rubber in the outline of the map's playground, in a colour of its own. */
function rubber(p: Place, ring: [number, number][], color: number) {
  const r = ring.map(([x, z]) => { const [u, , v] = p.local(x, 0, z); return [u, v] as [number, number]; }), c = [r.reduce((s, q) => s + q[0], 0) / r.length, r.reduce((s, q) => s + q[1], 0) / r.length], h = (x: number, z: number) => [x, p.under(x, z) + 0.06, z], N = 4;
  r.forEach((a, i) => { const b = r[(i + 1) % r.length], at = (q: number[], t: number) => h(c[0] + (q[0] - c[0]) * t * 1.045, c[1] + (q[1] - c[1]) * t * 1.045); for (let j = 0; j < N; j++) p.draw.quad(at(b, j / N), at(a, j / N), at(a, (j + 1) / N), at(b, (j + 1) / N), color, M.CONCRETE, true); });
}
/** Round table with four seats, a sail of green cloth over two of them. */
function tables(p: Place, sail: number) {
  const D = p.draw; for (const z of [-1.7, 1.7]) { const y = p.under(0, z); D.cyl(0, z, y, y + 0.72, 0.06, 0.06, 6, 0x26292b, G); D.cyl(0, z, y + 0.72, y + 0.77, 0.62, 0.62, 14, 0x26292b, G); for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.5; D.box(Math.cos(a) * 0.95, y + 0.44, z + Math.sin(a) * 0.95, 0.5, 0.05, 0.5, 0x26292b, G); D.beam([0, y + 0.25, z], [Math.cos(a) * 0.95, y + 0.42, z + Math.sin(a) * 0.95], 0.05, 0x26292b, G); } p.post(0, z, 0.65, y - 0.2, y + 0.77); }
  const y = p.under(0, 0), e = 2.6, t = y + 3.9; D.cyl(0, 0, y, t, 0.07, 0.07, 7, sail, G); p.post(0, 0, 0.09, y - 0.2, t); for (let i = 0; i < 4; i++) { const a = i * Q, c = (s: number) => [Math.cos(a) * e - Math.sin(a) * s * e, y + 2.95, Math.sin(a) * e + Math.cos(a) * s * e]; p.thin.quad(c(-1), c(1), [0, t, 0], [0, t, 0], sail, M.FABRIC); }
}
/** Concrete wall to sit on, bent like the arc of a circle. */
function arc(p: Place, r: number, a0: number, a1: number, color = 0xb5b0a5) { const n = Math.max(3, Math.round(((a1 - a0) * r) / 1.1)); for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * (i + 0.5)) / n, x = Math.cos(a) * r, z = Math.sin(a) * r, y = p.under(x, z); p.frame(x, y, z, -a); p.draw.box(0, 0.2, 0, 0.45, 0.55, ((a1 - a0) * r) / n + 0.06, color, M.CONCRETE, 'b'); p.bump(-0.22, 0.22, -0.55, 0.55, -0.2, 0.47); p.frame(); } }

/** Klein Park: red posts, green slides, a sail over the tables, the wall of the railroad behind it. */
export function klein(k: Kit) {
  const p = k.at(-1949.3, -2912, Q); rubber(p, [[-1959.4, -2933.8], [-1959.3, -2912], [-1957.8, -2911.8], [-1956.9, -2900.2], [-1944, -2900.1], [-1938.2, -2903.3], [-1938.4, -2914], [-1940.2, -2914], [-1941, -2919], [-1945.4, -2919.3], [-1949.5, -2922.3], [-1949.5, -2933.8]], 0x8fa77a);
  P.playground(p, { size: 2, ground: false, tint: [0xa8242c, 0x2c6b4f, 0x2f7257, 0x2d5fae] }); for (const [x, z, r, c] of [[-7, -5, 1.6, 0x48657a], [6, 5, 1.9, 0xb0603e], [9, -3, 1.2, 0x48657a], [-1, 6.2, 1.3, 0xc09457], [2, -6, 0.9, 0x5f7f56]]) { const y = p.under(x, z) + 0.085; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, b = ((i + 1) / 10) * Math.PI * 2; p.draw.quad([x, y, z], [x, y, z], [x + Math.cos(b) * r, y, z + Math.sin(b) * r * 0.8], [x + Math.cos(a) * r, y, z + Math.sin(a) * r * 0.8], c, M.CONCRETE, true); } }
  // The arch with a net like a spider's web.
  { const D = p.draw, x = 10.4, z = 1, y = p.under(x, z), R = 1.9, N = 12, q = (a: number, r: number) => [x, y + 0.05 + Math.sin(a) * r, z + Math.cos(a) * r]; for (let i = 0; i < N; i++) D.beam(q((Math.PI * i) / N, R), q((Math.PI * (i + 1)) / N, R), 0.1, 0xa8242c, G); for (const r of [0.6, 1.1, 1.5]) for (let i = 0; i < 7; i++) D.beam(q((Math.PI * i) / 7, r), q((Math.PI * (i + 1)) / 7, r), 0.03, 0xb4474c); for (let i = 1; i < 7; i++) D.beam([x, y + 0.05, z], q((Math.PI * i) / 7, R), 0.03, 0xb4474c); for (const s of [1, -1]) p.post(x, z + s * R, 0.1, y - 0.2, y + 1.2); }
  tables(k.at(-1954.5, -2941.5), 0x1f6b4c); P.bench(k.at(-1951, -2937.5, -Q)); P.bench(k.at(-1947.5, -2925.5, 0)); P.parkSign(k.at(-1950.4, -2949, 0.6), { name: 'KLEIN PARK' }); P.drinkingFountain(k.at(-1948.2, -2936));
}
/** Merryman Park: a dome of gray arches with a net of ropes, a small slide, yellow swings on green rubber. */
export function merryman(k: Kit) {
  const p = k.at(-1701.5, -3331.4); rubber(p, [[-1719.2, -3334.9], [-1719.1, -3329.7], [-1710.2, -3324.2], [-1705.2, -3326.4], [-1696.7, -3326.2], [-1690.2, -3324.3], [-1685.3, -3327], [-1684.7, -3331.8], [-1685.1, -3336.3], [-1688.6, -3336.7], [-1695, -3335.3], [-1701.8, -3337.6], [-1707, -3337], [-1715.9, -3339.5]], 0x7fa58a);
  P.playground(k.at(-1710.6, -3331.6), { size: 1, ground: false, tint: [0xd99a2b, 0x4b5f6e, 0x2f7d55, 0x6d767b] });
  const D = p.draw, x0 = 10.6, y = p.under(x0, 0), R = 3.3, N = 9, q = (a: number, t: number, r = R) => [x0 + Math.cos(a) * Math.cos(t) * r, y + Math.sin(t) * r * 0.85, Math.sin(a) * Math.cos(t) * r];
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; for (let j = 0; j < N; j++) D.beam(q(a, (Q * j) / N), q(a, (Q * (j + 1)) / N), 0.12, 0x6d767b, G); p.post(x0 + Math.cos(a) * R, Math.sin(a) * R, 0.1, y - 0.2, y + 1.6); for (const t of [0.45, 0.75, 1.05]) D.beam(q(a, t, R * 0.97), q(a + (Math.PI * 2) / 5, t, R * 0.97), 0.035, 0x8b6f52); for (const f of [0.25, 0.5, 0.75]) { const u = q(a, 0.45, R * 0.97), v = q(a + (Math.PI * 2) / 5, 0.45, R * 0.97), w = q(a, 1.05, R * 0.97), s = q(a + (Math.PI * 2) / 5, 1.05, R * 0.97); D.beam([0, 1, 2].map((e) => u[e] + (v[e] - u[e]) * f), [0, 1, 2].map((e) => w[e] + (s[e] - w[e]) * f), 0.03, 0x8b6f52); } }
  arc(k.at(-1698.2, -3331), 3.2, -0.9, 0.9); P.bench(k.at(-1697, -3337.6, Q)); P.parkSign(k.at(-1683, -3329.8, 0), { name: 'MERRYMAN PARK' });
  P.ironFence(k, [[-1681.4, -3323.4], [-1681.9, -3341.4]], { h: 1.2, gates: [[-1681.6, -3332.5]] });
}
/** Wieboldt Park: red slides and blue posts on wood chips, low walls of concrete round it. */
export function wieboldt(k: Kit) {
  const p = k.at(-1900.5, -1841.5); rubber(p, [[-1912.9, -1850.4], [-1912, -1832], [-1888.2, -1833], [-1888.5, -1845.4], [-1902, -1845.1], [-1896, -1852.6], [-1904.1, -1857], [-1910.4, -1856.5]], 0xa88a62);
  P.playground(k.at(-1899.6, -1839.3), { size: 2, ground: false, tint: [0x27407e, 0xb5272e, 0xb5272e, 0xa8aeb0] }); arc(k.at(-1903.5, -1851.5), 7.4, 0.5, 2.1); arc(k.at(-1893, -1852.4), 6, 3.6, 5.4); P.bench(k.at(-1894, -1849.5, Q)); P.bench(k.at(-1909, -1860.5, Q));
  P.parkSign(k.at(-1902, -1865.6, Q), { name: 'WIEBOLDT PARK' }); P.chainFence(k, [[-1915.2, -1830.6], [-1887.2, -1831]], { h: 1.4, gates: [[-1901, -1830.8]] });
}
/** Chi Che Wang Park: green posts under roofs of tan shingles, tan and red rubber, an elephant that lies there, a gorilla that sits, benches on a round of brick. */
export function wang(k: Kit) {
  const p = k.at(-1899, -1467.2, Q + 0.1); rubber(p, [[-1913.6, -1464.5], [-1910.7, -1460.2], [-1907.6, -1457.1], [-1899.9, -1453.6], [-1894.4, -1453.3], [-1890.3, -1455.3], [-1888.4, -1457.4], [-1886.1, -1463], [-1886, -1465.8], [-1887.4, -1472.2], [-1889, -1475.2], [-1897.7, -1480.6], [-1900.7, -1480.8], [-1904.4, -1478.7], [-1906.5, -1475.3], [-1906.7, -1470]], 0xb09368);
  P.playground(p, { size: 2, ground: false, tint: [0x1f6b4c, 0xb9a27a, 0xb7a889, 0x2a7355] }); { const y = (x: number, z: number) => p.under(x, z) + 0.085; for (let i = 0; i < 12; i++) { const a = (i / 12) * 3.6 + 0.6, b = ((i + 1) / 12) * 3.6 + 0.6, c: [number, number] = [-6, 4]; const f = (t: number, r: number): number[] => { const x = c[0] + Math.cos(t) * r * 1.35, z = c[1] + Math.sin(t) * r; return [x, y(x, z), z]; }; p.draw.quad(f(a, 0.1), f(a, 3.6), f(b, 3.6), f(b, 0.1), 0x93483c, M.CONCRETE, true); } }
  const g = 0x565b5e; { const e = k.at(-1890.5, -1470.5, 2.4), D = e.draw, y = e.under(0, 0); D.ball(-0.35, y + 0.42, 0, 0.95, 0.5, 0.62, 10, g, G); D.ball(0.75, y + 0.5, 0, 0.42, 0.4, 0.4, 9, g, G); for (const s of [1, -1]) { D.ball(0.55, y + 0.52, s * 0.42, 0.1, 0.36, 0.3, 7, 0x4c5154, G); D.ball(0.35, y + 0.14, s * 0.55, 0.5, 0.15, 0.17, 7, g, G); } let a = [1.1, y + 0.45, 0]; for (const [x, h] of [[1.38, 0.26], [1.62, 0.2], [1.82, 0.32]]) { const b = [x, y + h, 0]; bar(D, a, b, 0.17, g, G); a = b; } e.bump(-1.2, 1.2, -0.6, 0.6, -0.2, 0.85); }
  { const e = k.at(-1904, -1462.5, -0.7), D = e.draw, y = e.under(0, 0); D.ball(0, y + 0.55, 0, 0.42, 0.55, 0.45, 9, g, G); D.ball(0.14, y + 1.12, 0, 0.23, 0.26, 0.21, 8, g, G); D.ball(0.3, y + 1.05, 0, 0.13, 0.12, 0.14, 6, 0x6b7073, G); for (const s of [1, -1]) { bar(D, [0.05, y + 0.85, s * 0.42], [0.42, y + 0.1, s * 0.4], 0.17, g, G); D.ball(0.25, y + 0.14, s * 0.24, 0.3, 0.15, 0.14, 6, g, G); } e.bump(-0.4, 0.45, -0.5, 0.5, -0.2, 1.3); }
  for (const a of [0.3, 1.1, 1.9]) P.bench(k.at(-1897 + Math.cos(a) * 16.8, -1467 + Math.sin(a) * 16.2, -a + Math.PI)); P.parkSign(k.at(-1869.4, -1479.5, 0), { name: 'CHI CHE WANG PARK' }); P.ironFence(k, [[-1865.7, -1427], [-1868.2, -1528]], { h: 1.2, gates: [[-1866.9, -1474.5], [-1865.9, -1436], [-1867.9, -1518]] });
}

/** Hamilton School: the portal between its two bays, the name, a flag, a sign at the corner, a climbing tower beside Marshfield Avenue. */
export function hamilton(k: Kit) {
  const p = k.wall(-1715.73, -2814, -1707.35, -2814.09); P.portal(p, { doors: 2, name: 'HAMILTON SCHOOL', trim: P.SAND, arch: 'round', columns: true, steps: 0.6 }); P.parapet(p, { y: 17.2, w: 8.2, h: 2.1, shape: 'curved', wall: 0x8d5746, medallion: true });
  P.flagpole(k.at(-1690.5, -2806.2), { flag: 'us' }); P.schoolSign(k.at(-1683.5, -2805.6, -Q), { name: 'HAMILTON', lines: ['ELEMENTARY SCHOOL', '1650 W CORNELIA'] });
  P.playground(k.at(-1677.2, -2834.2, Q), { size: 1, w: 10.6, d: 10.6, seed: 2 }); P.playground(k.at(-1677.4, -2815.8, Q), { size: 1, w: 13.4, d: 12.4, seed: 4 }); P.bench(k.at(-1685.2, -2816, 0)); P.bikeRack(k.at(-1720.5, -2806.8, -Q));
  P.ironFence(k, [[-1672.2, -2805.2], [-1673.3, -2868.4]], { h: 1.4, gates: [[-1672.5, -2826], [-1673, -2848]] }); P.ironFence(k, [[-1751.6, -2806], [-1752.4, -2868]], { h: 1.4, gates: [[-1752, -2826]] });
}
/** St. Andrew: the names of parish and school, a flag, a cross over the gable of the church, the yard toward Paulina Street. */
export function andrew(k: Kit) {
  const s = k.wall(-1829.7, -3008.92, -1798, -3009.43); P.portal(s, { doors: 2, name: 'SAINT ANDREW SCHOOL', trim: P.SAND, arch: 'round', steps: 0.5 }); P.flagpole(k.at(-1793.5, -3003.4), { flag: 'us', h: 9 }); P.parishSign(k.at(-1775, -2985.5, 0.6), { name: 'SAINT ANDREW', lines: ['CATHOLIC PARISH', 'FOUNDED 1894'] });
}
