import { M } from '../../game/art';
import { bar } from '../exteriors/roofs';
import type { Kit, Place } from '../exteriors/kit';
import * as P from './parts';

/** The four small parks, after photos. */
const Q = Math.PI / 2, G = M.GLOSS;
/** Round table with four seats, a sail of green cloth over two of them. */
function tables(p: Place, sail: number) {
  const D = p.draw; for (const z of [-1.7, 1.7]) { const y = p.under(0, z); D.cyl(0, z, y, y + 0.72, 0.06, 0.06, 6, 0x26292b, G); D.cyl(0, z, y + 0.72, y + 0.77, 0.62, 0.62, 14, 0x26292b, G); for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.5; D.box(Math.cos(a) * 0.95, y + 0.44, z + Math.sin(a) * 0.95, 0.5, 0.05, 0.5, 0x26292b, G); D.beam([0, y + 0.25, z], [Math.cos(a) * 0.95, y + 0.42, z + Math.sin(a) * 0.95], 0.05, 0x26292b, G); } p.post(0, z, 0.65, y - 0.2, y + 0.77); }
  const y = p.under(0, 0), e = 2.6, t = y + 3.9; D.cyl(0, 0, y, t, 0.07, 0.07, 7, sail, G); p.post(0, 0, 0.09, y - 0.2, t); for (let i = 0; i < 4; i++) { const a = i * Q, c = (s: number) => [Math.cos(a) * e - Math.sin(a) * s * e, y + 2.95, Math.sin(a) * e + Math.cos(a) * s * e]; p.thin.quad(c(-1), c(1), [0, t, 0], [0, t, 0], sail, M.FABRIC); }
}
/** Concrete wall to sit on, bent like the arc of a circle. */
function arc(p: Place, r: number, a0: number, a1: number, color = 0xb5b0a5) { const n = Math.max(3, Math.round(((a1 - a0) * r) / 1.1)); for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * (i + 0.5)) / n, x = Math.cos(a) * r, z = Math.sin(a) * r, y = p.under(x, z); p.frame(x, y, z, -a); p.draw.box(0, 0.2, 0, 0.45, 0.55, ((a1 - a0) * r) / n + 0.06, color, M.CONCRETE, 'b'); p.bump(-0.22, 0.22, -0.55, 0.55, -0.2, 0.47); p.frame(); } }

/** Klein Park: red posts, green slides, a sail over the tables, the wall of the railroad behind it. */
export function klein(k: Kit) {
  const p = k.at(-1949.3, -2912, Q);
  // The arch with a net like a spider's web.
  { const D = p.draw, x = 10.4, z = 1, y = p.under(x, z), R = 1.9, N = 12, q = (a: number, r: number) => [x, y + 0.05 + Math.sin(a) * r, z + Math.cos(a) * r]; for (let i = 0; i < N; i++) D.beam(q((Math.PI * i) / N, R), q((Math.PI * (i + 1)) / N, R), 0.1, 0xa8242c, G); for (const r of [0.6, 1.1, 1.5]) for (let i = 0; i < 7; i++) D.beam(q((Math.PI * i) / 7, r), q((Math.PI * (i + 1)) / 7, r), 0.03, 0xb4474c); for (let i = 1; i < 7; i++) D.beam([x, y + 0.05, z], q((Math.PI * i) / 7, R), 0.03, 0xb4474c); for (const s of [1, -1]) p.post(x, z + s * R, 0.1, y - 0.2, y + 1.2); }
  tables(k.at(-1954.5, -2941.5), 0x1f6b4c); P.bench(k.at(-1951, -2937.5, -Q)); P.bench(k.at(-1947.5, -2925.5, 0)); P.parkSign(k.at(-1950.4, -2949, 0.6), { name: 'KLEIN PARK' }); P.drinkingFountain(k.at(-1948.2, -2936));
}
/** Merryman Park: a dome of gray arches with a net of ropes, a small slide, yellow swings on green rubber. */
export function merryman(k: Kit) {
  const p = k.at(-1701.5, -3331.4);
  p.frame(); const D = p.draw, x0 = 10.6, y = p.under(x0, 0), R = 3.3, N = 9, q = (a: number, t: number, r = R) => [x0 + Math.cos(a) * Math.cos(t) * r, y + Math.sin(t) * r * 0.85, Math.sin(a) * Math.cos(t) * r];
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; for (let j = 0; j < N; j++) D.beam(q(a, (Q * j) / N), q(a, (Q * (j + 1)) / N), 0.12, 0x6d767b, G); p.post(x0 + Math.cos(a) * R, Math.sin(a) * R, 0.1, y - 0.2, y + 1.6); for (const t of [0.45, 0.75, 1.05]) D.beam(q(a, t, R * 0.97), q(a + (Math.PI * 2) / 5, t, R * 0.97), 0.035, 0x8b6f52); for (const f of [0.25, 0.5, 0.75]) { const u = q(a, 0.45, R * 0.97), v = q(a + (Math.PI * 2) / 5, 0.45, R * 0.97), w = q(a, 1.05, R * 0.97), s = q(a + (Math.PI * 2) / 5, 1.05, R * 0.97); D.beam([0, 1, 2].map((e) => u[e] + (v[e] - u[e]) * f), [0, 1, 2].map((e) => w[e] + (s[e] - w[e]) * f), 0.03, 0x8b6f52); } }
  arc(k.at(-1699.6, -3331), 3.2, -0.9, 0.9); P.parkSign(k.at(-1683, -3329.8, 0), { name: 'MERRYMAN PARK' });
  P.ironFence(k, [[-1681.4, -3323.4], [-1681.9, -3341.4]], { h: 1.2, gates: [[-1681.6, -3332.5]] });
}
/** Wieboldt Park: red slides and blue posts on wood chips, low walls of concrete round it. */
export function wieboldt(k: Kit) {
  P.parkSign(k.at(-1902, -1865.6, Q), { name: 'WIEBOLDT PARK' }); P.chainFence(k, [[-1915.2, -1830.6], [-1887.2, -1831]], { h: 1.4, gates: [[-1901, -1830.8]] });
}
/** Chi Che Wang Park: green posts under roofs of tan shingles, tan and red rubber, an elephant that lies there, a gorilla that sits, benches on a round of brick. */
export function wang(k: Kit) {
  const g = 0x565b5e; { const e = k.at(-1889.1, -1464.3, 2.4), D = e.draw, y = e.under(0, 0); D.ball(-0.35, y + 0.42, 0, 0.95, 0.5, 0.62, 10, g, G); D.ball(0.75, y + 0.5, 0, 0.42, 0.4, 0.4, 9, g, G); for (const s of [1, -1]) { D.ball(0.55, y + 0.52, s * 0.42, 0.1, 0.36, 0.3, 7, 0x4c5154, G); D.ball(0.35, y + 0.14, s * 0.55, 0.5, 0.15, 0.17, 7, g, G); } let a = [1.1, y + 0.45, 0]; for (const [x, h] of [[1.38, 0.26], [1.62, 0.2], [1.82, 0.32]]) { const b = [x, y + h, 0]; bar(D, a, b, 0.17, g, G); a = b; } e.bump(-1.2, 1.2, -0.6, 0.6, -0.2, 0.85); }
  { const e = k.at(-1897.1, -1460.6, -0.7), D = e.draw, y = e.under(0, 0); D.ball(0, y + 0.55, 0, 0.42, 0.55, 0.45, 9, g, G); D.ball(0.14, y + 1.12, 0, 0.23, 0.26, 0.21, 8, g, G); D.ball(0.3, y + 1.05, 0, 0.13, 0.12, 0.14, 6, 0x6b7073, G); for (const s of [1, -1]) { bar(D, [0.05, y + 0.85, s * 0.42], [0.42, y + 0.1, s * 0.4], 0.17, g, G); D.ball(0.25, y + 0.14, s * 0.24, 0.3, 0.15, 0.14, 6, g, G); } e.bump(-0.4, 0.45, -0.5, 0.5, -0.2, 1.3); }
  P.parkSign(k.at(-1869.4, -1479.5, 0), { name: 'CHI CHE WANG PARK' }); P.ironFence(k, [[-1865.7, -1427], [-1868.2, -1528]], { h: 1.2, gates: [[-1866.9, -1474.5], [-1865.9, -1436], [-1867.9, -1518]] });
}
