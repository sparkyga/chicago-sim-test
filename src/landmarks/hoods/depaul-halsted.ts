import { M } from '../../game/art';
import { SANS, write, type Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { brick, bush } from './depaul-parts';
import { front, type Panel } from './goldcoast-kit';
import { ironFence } from './parts';
import { behind, says } from './lincolneast-kit';
import { goods, type Room } from './lincolneast-indoors';

/** North Halsted Street from Montana to Wrightwood, both sides, after the street camera of October 2022. */
const B = M.BRICK, H = M.HEWN, CUT = M.CONCRETE, SH = M.SHINGLE, G = M.GLASS, INK = 0x24272a, WH = 0xdedbd1;

/** Shop front between u0 and u1: a dark frame, panes, a door at `door`, and what is over it. */
function shop(q: Panel, u0: number, u1: number, y1: number, o: { n?: number; frame?: number; door?: number; foot?: number; y0?: number; /** Behind the glass, and over it. */ in?: Room; say?: string } = {}) {
  const { n = Math.max(2, Math.round((u1 - u0) / 1.6)), frame = INK, door, foot = 0.4, y0 = 0.1, in: kind = 'shelves' } = o; q.box((u0 + u1) / 2, y0, u1 - u0, y1 - y0, 0.04, frame, 0);
  const S = q.go(), w = (u1 - u0) / n; for (let i = 0; i < n; i++) { const d = i === door, a = u0 + w * i + 0.07, b = a + w - 0.14, f = d ? 0.08 : foot; S.box(0.05, (y0 + f + y1 - 0.55) / 2, q.l / 2 - (a + b) / 2, 0.03, y1 - 0.55 - y0 - f, b - a, 0x33424b, i % 2 ? M.WINDOW : G); S.box(0.05, y1 - 0.28, q.l / 2 - (a + b) / 2, 0.03, 0.38, b - a, 0x2c3a42, G); goods(q.f.p, kind, 0.072, y0 + f, y1 - 0.55, q.l / 2 - b, q.l / 2 - a, (i + Math.round(u0)) % 4); if (d) S.box(0.09, 1.15, q.l / 2 - b + 0.14, 0.05, 0.5, 0.05, 0xb9bcbd, M.GLOSS); } if (o.say) says(q, (u0 + u1) / 2, y1 - 0.28, u1 - u0 - 0.3, 0.4, o.say, 0x23282c, '#ece6da', 0.085); return q;
}
/** Balcony set into the wall: a dark opening with a door of glass at its back, a slab and a rail. */
function deep(q: Panel, u0: number, u1: number, y: number, h: number, o: { slab?: number; rail?: number; back?: number } = {}) {
  const { slab = 0x8f8c86, rail = 0x3a3d40, back = 0x211e1b } = o, m = (u0 + u1) / 2, w = u1 - u0; q.box(m, y, w, h, 0.02, back, 0); q.box(m, y + 0.1, w * 0.62, h * 0.8, 0.05, 0x3b4d58, G); q.box(m, y + 0.1, 0.07, h * 0.8, 0.07, 0x14161a, 0);
  q.box(m, y - 0.28, w + 0.1, 0.28, 0.16, slab, CUT); const S = q.go(), n = Math.round(w / 0.17); for (let i = 0; i <= n; i++) S.quad([0.12, y, q.l / 2 - u0 - (w * i) / n + 0.012], [0.12, y, q.l / 2 - u0 - (w * i) / n - 0.012], [0.12, y + 0.95, q.l / 2 - u0 - (w * i) / n - 0.012], [0.12, y + 0.95, q.l / 2 - u0 - (w * i) / n + 0.012], rail); q.box(m, y + 0.93, w, 0.06, 0.05, rail, 0, 0.1); return q;
}
/** Cloth over a shop, `d` metres out. */
function awning(q: Panel, u0: number, u1: number, y: number, h: number, d: number, c: number) { const S = q.go(), a = q.l / 2 - u0, b = q.l / 2 - u1; S.quad([d, y, a], [d, y, b], [0, y + h, b], [0, y + h, a], c, M.FABRIC, true); S.quad([d, y - 0.22, a], [d, y - 0.22, b], [d, y, b], [d, y, a], c, M.FABRIC, true); for (const z of [a, b]) S.tri([d, y, z], [0, y, z], [0, y + h, z], c, M.FABRIC), S.tri([0, y, z], [d, y, z], [0, y + h, z], c, M.FABRIC); return q; }

export function h2430(k: Kit) {
  // Research building of the former children's hospital: red brick with bands of stone, columns of round glass bays with white rings.
  const br = brick(0x8f5040), st = 0xc4b49c, wh = 0xd5d9d8;
  for (const [pts, n] of [[[[83.1, -744.01], [82.32, -788.1]], 7], [[[85.38, -707.36], [84.64, -733.65]], 4]] as [XZ[], number][]) {
    const f = front(k, pts, 27.6, [[1.2, st, CUT], [27.6, br, B]]), q = f.panels[0], w = q.l / n;
    for (let i = 0; i < n; i++) { const m = w * (i + 0.5); q.win(m - w * 0.2, 0.9, w * 0.32, 2.9, { frame: INK, cols: 2, rows: [0.7], trim: st, on: i % 3 === 0 }).win(m + w * 0.2, 0.9, w * 0.32, 2.9, { frame: INK, cols: 2, rows: [0.7], trim: st }); q.box(w * i + 0.02, 0, 0.7, 5.0, 0.12, st, CUT); const S = q.go(m);
      for (const s of [-1, 1]) for (let j = 0; j < 4; j++) { const y = 5.4 + j * 4.3, z = s * w * 0.19; S.cyl(0, z, y, y + 3, 1.12, 1.12, 10, 0x46626f, G); S.cyl(0, z, y + 3, y + 4.3, 1.16, 1.16, 10, wh, CUT); if (!j) S.cyl(0, z, y - 0.5, y, 0.8, 1.16, 10, wh, CUT); for (const a of [-0.55, 0, 0.55]) S.box(Math.cos(a) * 1.13, y + 1.5, z + Math.sin(a) * 1.13, 0.06, 3, 0.06, 0x2c3338); S.box(1.13, y + 1.5, z, 0.05, 0.06, 1.0, 0x2c3338); }
      q.wins(m - w * 0.38, m + w * 0.38, 3, 23.6, 1.2, 2.2, { frame: 0x3a4a50, trim: st }); }
    for (const y of [4.8, 9.6, 13.9, 18.2, 22.6]) f.course(y, y + 0.28, 0.05, st); f.course(26.9, 27.6, 0.16, st); f.done();
  }
  { const f = front(k, [[84.64, -733.65], [82.44, -733.62], [85.64, -737.12], [85.51, -741.79], [84.07, -743.13], [83.1, -744.01]], 27.6, [[4.8, st, CUT], [27.6, br, B]]), [, a, b, c] = f.panels; for (const q of [a, b, c]) for (const y of [5.6, 9.9, 14.2, 18.5, 23.6]) q.win(q.l / 2, y, q.l * 0.7, 2.7, { frame: 0x3a4a50, cols: 3, rows: [0.33, 0.66], trim: st }); b.door(b.l / 2, 0.15, 3.2, 2.9, 0x5a6468, { leaves: 2, on: true }); b.box(b.l / 2, 3.4, 4.6, 0.35, 2.6, 0xc9cdcc, 0); for (const y of [4.8, 9.6, 13.9, 18.2, 22.6]) f.course(y, y + 0.28, 0.05, st); f.course(26.9, 27.6, 0.16, st); f.done(); }
}
export function h2500(k: Kit) {
  // At Altgeld, about 2019: a plain block of grey brown brick, tall dark windows set at irregular distances, shops of black glass, balconies cut into the wall.
  const br = 0x766c65, f = front(k, [[87.04, -818.12], [85.81, -851.58]], 14.6, [[14.6, br, B]]), q = f.panels[0], t = { frame: 0x2f4346, sill: false, cols: 2, rows: [0.7] };
  shop(q, 0.4, 13.6, 3.6, { n: 8, door: 7, in: 'rent' }); q.box(7, 3.6, 13.4, 0.5, 0.06, 0xb3a390, CUT); q.door(18.4, 0.15, 1.6, 2.6, 0x3a3532, { on: true }); shop(q, 21.4, 27.4, 3.2, { n: 4, door: 3, in: 'office' });
  for (const [us, y] of [[[1.4, 5.2, 9.6, 12.4, 20.4, 28.6, 32], 4.7], [[1.4, 5.2, 9.0, 12.4, 20.4, 28.6, 32], 8.1], [[1.4, 5.2, 8.6, 11.8, 20.4, 28.6, 32], 11.4]] as [number[], number][]) { for (const [i, u] of us.entries()) q.win(u, y, 1.15, 2.4, { ...t, on: (i * 3 + y) % 5 < 1 }); if (y < 11) deep(q, 14.4, 17.6, y, 2.6, { slab: br }); }
  q.win(31.0, 0.9, 1.15, 2.4, t); f.course(14.35, 14.6, 0.05, 0x6a615b); f.done();
}
export function h2512(k: Kit) {
  // Narrow and new: a concrete shop front, three floors of slate grey balconies, a strip of plants over the shop.
  const gr = 0x4c4f52, f = front(k, [[85.79, -854.74], [85.64, -862.64]], 14.7, [[4.2, 0xb4aca1, CUT], [14.7, gr, CUT]]), q = f.panels[0];
  behind(q, 2.9, 0.7, 4.2, 2.7, 'office', 2); q.win(2.9, 0.7, 4.2, 2.7, { frame: INK, cols: 1, rows: [], sill: false, on: true }).door(6.6, 0.15, 1.5, 2.9, INK); q.box(3.5, 4.2, 6.4, 0.75, 0.12, 0x4c6b3c, M.FOLIAGE); for (const y of [5.2, 8.4, 11.6]) deep(q, 0.35, 6.7, y, 2.7, { slab: 0x8a8d8e }); q.box(7.35, 4.2, 0.9, 10.5, 0.1, 0x2f3235, 0); f.done();
}
export function h2514(k: Kit) {
  // Five floors of red brick, a middle of limestone with two arched windows, fields of pale lozenges, balconies at both ends, a curved top.
  const br = brick(0x8f5243), st = 0xcbbfa9, f = front(k, [[85.64, -862.64], [84.88, -876.81]], 16.6, [[16.6, br, B]]), q = f.panels[0], t = { frame: 0x4a4640, trim: st };
  q.box(7.1, 0, 7.6, 5.1, 0.06, st, CUT); for (const u of [5.2, 9.0]) { q.box(u, 0.3, 2.7, 3.2, 0.09, INK, 0); const S = q.go(u, 0.1); S.box(0, 1.9, 0, 0.03, 3, 2.5, 0x33424b, M.WINDOW); S.disc(0.0, 3.5, 0, 1.3, 14, 0x2c3a42, G); for (const z of [-0.6, 0, 0.6]) S.box(0.03, 2.2, z, 0.04, 3.6, 0.06, INK); }
  for (const [i, y] of [5.7, 8.5, 11.3, 14.0].entries()) { for (const m of [5.2, 9.0]) q.wins(m - 1.5, m + 1.5, 3, y, 0.88, 1.5, { ...t, on: (i + m) % 4 < 1 }); if (i < 2) { q.box(7.1, y + 1.62, 7.2, 1.05, 0.05, 0xc8c0b0, CUT); for (let j = 0; j < 7; j++) { const S = q.go(4.1 + j, 0.07); for (const s of [-1, 1]) { S.beam([0, y + 1.72, 0], [0, y + 2.12, s * 0.3], 0.05, 0xa99f8d); S.beam([0, y + 2.12, s * 0.3], [0, y + 2.55, 0], 0.05, 0xa99f8d); } } } for (const u of [1.6, 12.6]) if (i < 3) deep(q, u - 1.25, u + 1.25, y, 2.3, { rail: 0x2b2e30, slab: 0x5c4a42 }); }
  for (const u of [1.6, 12.6]) q.door(u, 0.2, 1.9, 2.7, 0x3c2e28, { leaves: 2, on: u < 2, head: 0.4, trim: st }); f.course(5.0, 5.2, 0.1, st).course(13.4, 13.55, 0.05, st).course(16.4, 16.6, 0.08, st);
  { const S = q.go(7.1, -0.15), n = 8, P = (i: number, x: number, e = 0) => [x, 16.6 + Math.sin((Math.PI * i) / n) * (1.5 + e), Math.cos((Math.PI * i) / n) * (4.2 + e)]; for (let i = 0; i < n; i++) { S.tri([0.15, 16.6, 0], P(i, 0.15), P(i + 1, 0.15), 0x835248, B); S.tri([-0.2, 16.6, 0], P(i + 1, -0.2), P(i, -0.2), 0x835248, B); S.quad(P(i, 0.25, 0.12), P(i + 1, 0.25, 0.12), P(i + 1, -0.25, 0.12), P(i, -0.25, 0.12), st, CUT, true); } S.box(0.18, 17.1, 0, 0.06, 0.5, 2.2, st, CUT); } f.done();
}
export function h2520(k: Kit) {
  // Flats of tan brick up to the corner of Lill: two slanted bays with black metal, a doorway two floors high in stone with a pediment, a wide white shop window at the south end.
  const br = 0x9a7358, st = 0xc9b79c, a = front(k, [[86.12, -877.14], [85.98, -884.07]], 11.5, [[11.5, br, B]]), f = front(k, [[84.59, -884.37], [84.19, -898.54]], 11.8, [[11.8, br, B]]), p = a.panels[0], q = f.panels[0], t = { frame: WH, trim: st };
  shop(p, 0.7, 5.4, 3.6, { n: 5, frame: WH }); p.door(6.2, 0.2, 1.0, 2.4, 0x4a3428); for (const y of [4.7, 7.9]) p.win(2.3, y, 2.5, 1.7, { ...t, cols: 3 }).win(5.4, y, 1.5, 1.7, { ...t, cols: 2 }); a.course(10.6, 11.5, 0.05, 0xb9a78c); a.done();
  for (const u of [2.6, 11.6]) { q.oriel(u - 1.7, u + 1.7, 4.1, 10.9, 0.8, br, B, (w, i) => { for (const y of [4.7, 8.1]) w.win(w.l / 2, y, i === 1 ? 1.3 : 0.65, 1.9, { ...t, on: i === 1 && u > 5 && y > 5 }); }, { foot: 0.6, slant: 0.65, capColor: 0x33302d }); q.win(u, 1.2, 1.9, 1.7, { ...t, cols: 2 }); }
  q.box(7.1, 0, 3.8, 7.0, 0.14, st, CUT).box(7.1, 3.5, 4.0, 0.3, 0.3, st, CUT); { const S = q.go(7.1, 0.16); S.box(0, 1.6, 0, 0.05, 2.7, 1.7, 0x4a3a2e, 0); S.box(0.03, 1.8, 0, 0.05, 1.8, 1.1, 0x33424b, M.WINDOW); for (const s of [-1, 1]) { S.box(0, 5.2, s * 0.75, 0.06, 1.8, 0.95, WH); S.box(0.03, 5.2, s * 0.75, 0.05, 1.65, 0.8, 0x33424b, G); S.box(0, 1.9, s * 1.45, 0.06, 1.3, 0.55, 0x33424b, G); } }
  q.gable(5.1, 9.1, 7.0, 7.9, st, CUT, { trim: st, back: 0.1, over: 0.35, roof: st }).wins(5.9, 8.3, 2, 8.3, 0.95, 1.7, t).stoop(7.1, 2.2, 0.35, { color: st, iron: false }); for (const u of [5.0, 9.2]) q.win(u, 8.3, 0.7, 1.6, t); f.course(1.0, 1.15, 0.06, st).course(11.0, 11.15, 0.05, st).course(11.6, 11.8, 0.08, st); f.done();
}
export function h2534(k: Kit) {
  // Flats of 1970: a blank wall of tan orange brick, one column of windows at either end, a long green awning over the shop.
  const br = 0xa2714e, f = front(k, [[83.96, -918.83], [83.74, -930.26]], 14, [[14, br, B]]), q = f.panels[0]; for (const u of [1.9, 9.6]) for (const [i, y] of [3.6, 6.2, 8.8, 11.4].entries()) q.win(u, y, 1.45, 1.6, { frame: 0xb9bcb8, trim: 0x8f6a50, cols: 1, rows: [0.55], on: (i + u) % 3 < 1 }).box(u, y - 0.5, 0.7, 0.4, 0.14, 0xb5b3ab, M.LOUVER);
  shop(q, 2.6, 9.4, 2.7, { n: 5, door: 2, foot: 0.7, in: 'clothes' }); awning(q, 2.3, 9.7, 2.75, 0.75, 0.9, 0x4d6f5e); q.door(10.5, 0.15, 1.0, 2.2, 0x3a3d3f); f.course(13.85, 14, 0.04, 0xb9a58c); f.done();
}
export function h2540(k: Kit) {
  // A wooden house of white boards, gable to the street, brick and a green and red awning below.
  const wh = 0xd9dad6, f = front(k, [[83.91, -941.6], [83.79, -948.49]], 6.7, [[3.2, 0x7c5a48, B], [6.7, wh, M.BOARDS]]), q = f.panels[0], t = { frame: WH, trim: WH, ring: 0.12 };
  shop(q, 1.2, 5.0, 2.6, { n: 3, door: 2, in: 'cafe', say: 'TACOS' }); q.door(6.0, 0.2, 1.0, 2.2, 0x33424b); awning(q, 0.1, 6.8, 2.75, 0.8, 0.95, 0x2f5a45); { const S = q.go(); S.box(0.98, 2.65, 0, 0.03, 0.34, 6.6, 0xa8332c, M.FABRIC); } q.wins(0.7, 6.2, 3, 4.3, 0.85, 1.6, { ...t, on: false }); q.gable(-0.1, 6.99, 6.7, 9.7, wh, M.BOARDS, { trim: WH, roof: 0x5c5a56, back: 14, over: 0.4 }); f.done();
}
export function h2552(k: Kit) {
  // Three small houses before Wrightwood: tan brick with a bay, a false front with a curved gable and big letters, a gable of white boards. Brick and black windows below.
  { const br = 0xa38b72, f = front(k, [[82.53, -978.32], [82.55, -981.22], [83.32, -982.12], [83.33, -983.95], [82.27, -985.03], [82.25, -986.43]], 10.9, [[10.9, br, B]]), t = { frame: 0x4a4640, trim: 0xb9a48a }; for (const [i, w] of [[0, 0.95], [1, 0.65], [2, 1.15], [3, 0.65]] as const) for (const y of [4.6, 7.9]) f.panels[i].win(f.panels[i].l / 2, y, w, 2.0, { ...t, on: i === 2 && y > 5 }); for (const q of [f.panels[0], f.panels[2]]) shop(q, 0.2, q.l - 0.2, 3.0, { n: 2, door: q === f.panels[0] ? 1 : undefined }); f.course(3.3, 3.5, 0.12, 0xc9bda8).course(10.6, 10.9, 0.1, 0x8a745c); f.done(); }
  { const wh = 0xd8d5c8, rd = 0x6a2a28, f = front(k, [[82.25, -986.43], [82.16, -993.5]], 7.9, [[3.4, 0x77604e, B], [7.9, wh, M.BOARDS]]), q = f.panels[0], t = { frame: 0x3a2c2a, trim: rd, ring: 0.14 }; q.wins(0.8, 6.3, 3, 4.6, 0.9, 2.0, t); shop(q, 0.6, 4.9, 2.5, { n: 3, in: 'cafe' }); q.door(5.9, 0.15, 1.0, 2.2, 0x33424b);
    { const S = q.go(3.53, -0.02), Q: [number, number][] = [[-3.53, 7.9], [-3.53, 8.5], [-2.2, 8.6], [-1.1, 9.4], [0, 10.4], [1.1, 9.4], [2.2, 8.6], [3.53, 8.5], [3.53, 7.9]]; for (let i = 1; i < 8; i++) if (i < 8) { const [a, b] = [Q[i], Q[i + 1]]; S.tri([0.02, 7.9, 0], [0.02, a[1], a[0]], [0.02, b[1], b[0]], wh, M.BOARDS), S.tri([0.02, 7.9, 0], [0.02, b[1], b[0]], [0.02, a[1], a[0]], wh, M.BOARDS); if (i < 7) S.beam([0.1, a[1], a[0]], [0.1, b[1], b[0]], 0.22, rd); } } q.win(3.53, 7.95, 1.1, 1.1, { ...t, on_: true, rows: [] }); f.p.frame();
    q.box(3.4, 2.95, 5.6, 1.15, 0.16, 0x17181a, 0); const [x, z] = q.spot(3.4, 0.2); f.p.board(5.5, 1.05, (c, w, h) => { c.fillStyle = '#17181a'; c.fillRect(0, 0, w, h); write(c, 'LAS FUENTES', w / 2, h * 0.53, w * 0.95, h * 0.8, '#f4f3ee', { font: SANS }); }, x, 3.53, z, { px: 64 }); f.done(); }
  { const wh = 0xdadbd6, dk = 0x2f3f3a, f = front(k, [[82.16, -993.5], [82.09, -999.97]], 7.2, [[3.2, 0x77604e, B], [7.2, wh, M.BOARDS]]), q = f.panels[0], t = { frame: dk, trim: dk, ring: 0.13 }; q.wins(0.5, 6.0, 3, 4.3, 0.85, 1.9, t); shop(q, 0.4, 6.0, 2.7, { n: 4, door: 1, in: 'cafe' }); q.gable(-0.1, 6.57, 7.2, 9.8, wh, M.BOARDS, { trim: WH, roof: 0x5c5a56, back: 12, over: 0.3 }).win(3.2, 7.4, 0.7, 1.2, { ...t, on_: true }); f.done(); }
}

export function h2441(k: Kit) {
  // Slate blue paint over everything: a slanted bay with white sashes over a shop; before the gap beside it an iron fence and a wooden shelter with strings of lamps.
  const bl = 0x3f4a55, f = front(k, [[108.99, -749.02], [109.12, -745.98], [108.32, -745.59], [108.34, -744], [109.55, -742.62]], 11.1, [[11.1, bl, B]]), t = { frame: WH, trim: 0x55616d };
  f.panels.forEach((q, i) => { const w = [1.7, 0.4, 1.0, 1.0][i]; for (const y of [4.6, 7.9]) q.win(q.l / 2, y, w, 2.0, { ...t, cols: i ? 1 : 2, on: i === 0 && y > 5 }); if (i !== 1) shop(q, 0.1, q.l - 0.1, 3.0, { n: i ? 1 : 2, frame: 0x1d2126, in: 'cafe', say: i ? undefined : 'THAI KITCHEN' }); if (i) q.box(q.l / 2, 7.05, q.l * 0.8, 0.5, 0.05, WH, 0); }); f.course(3.3, 3.6, 0.14, 0x2b333b).course(10.1, 10.3, 0.06, WH).cornice(10.4, 0.7, 0.35, 0x2b333b, 0.4); f.done();
  ironFence(k, [[108.4, -756.5], [108.6, -749.3]], { h: 1.6, gap: 1.4, gates: [[108.5, -750.4]] }); const p = k.wall(109.6, -756.2, 109.7, -751.6), S = p.draw, wd = 0x9a7248; for (const z of [-2.2, 2.2]) for (const x of [0, -3]) S.box(x, 1.35, z, 0.14, 2.7, 0.14, wd, 0, 'b'); S.box(-1.5, 2.75, 0, 3.6, 0.1, 5, 0xb98a4c, M.BOARDS); for (let i = 0; i < 9; i++) S.box(-1.5, 2.6, -2.2 + i * 0.55, 3.2, 0.12, 0.06, wd); for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) S.ball(-0.1 - j * 1.4, 2.35 - Math.sin((i / 7) * Math.PI) * 0.25, -2.1 + i * 0.6, 0.05, 0.05, 0.05, 5, 0xffd890, M.LAMP); for (const [x, z] of [[-1.2, -1.1], [-1.2, 1.1]]) { S.box(x, 0.72, z, 0.8, 0.06, 1.4, wd, 0); S.box(x, 0.36, z, 0.1, 0.7, 0.1, 0x3a3d40); p.block([[x - 0.4, z - 0.7], [x + 0.4, z - 0.7], [x + 0.4, z + 0.7], [x - 0.4, z + 0.7]], 0, 0.75); }
}
export function h2447(k: Kit) {
  // Dark red paint, white windows that do not line up, a black shop front.
  const f = front(k, [[108.26, -763.94], [108.53, -756.77]], 12, [[3.7, 0x26282b, B], [12, 0x7a3a36, B]]), q = f.panels[0], t = { frame: 0xb9b5a8, trim: 0x8a4a44, rows: [0.5] }; q.win(1.6, 5.0, 1.0, 1.9, t).win(3.3, 4.7, 1.0, 1.9, t).win(5.6, 4.9, 1.2, 1.9, t).win(1.6, 8.4, 1.0, 1.9, t).win(3.3, 8.1, 1.0, 1.9, { ...t, on: true }).win(5.6, 8.4, 1.2, 1.9, t);
  shop(q, 0.3, 4.6, 2.7, { n: 3, frame: 0x101214, in: 'cafe', say: 'COFFEE & BAR' }); q.door(5.9, 0.15, 1.1, 2.3, 0x1b1d1f); f.course(3.6, 3.85, 0.1, 0x1b1d1f).course(11.6, 12, 0.18, 0x5d8a72); f.done();
}
export function h2453(k: Kit) {
  // Pink grey brick; at the corner of the narrow court a round bay of blue green metal, before it a terrace with a fence and planters.
  const f = front(k, [[108.24, -778.38], [108.39, -771.33]], 11, [[3.6, 0x8d4b40, B], [11, 0xb09a8c, B]]), q = f.panels[0], t = { frame: 0x3a3d40, trim: 0xc4b4a2, head: 0.2 }, cu = 0x5f7f82; for (const y of [4.6, 8.0]) q.wins(0.3, 4.0, 2, y, 0.95, 2.1, { ...t, on: y > 5 }); shop(q, 0.3, 4.4, 2.9, { n: 3, door: 0, in: 'cafe' }); awning(q, 1.6, 4.5, 3.0, 0.7, 0.9, 0x1d1f22); q.door(5.8, 0.15, 1.1, 2.3, 0x3a2c26);
  q.oriel(4.3, 7.05, 3.9, 10.6, 1.2, cu, 0, (w, i) => { if (i > 0 && i < 5) for (const y of [4.8, 8.0]) w.win(w.l / 2, y, w.l * 0.7, 2.0, { frame: 0x2c3a3c, sill: false }); }, { round: true, foot: 0.8, cap: 1, capColor: 0x4c6a6d }); f.cornice(10.3, 0.7, 0.35, 0x6f7f7a, 0.4); f.done();
  ironFence(k, [[108.4, -771], [108.5, -764.3]], { h: 1.2, gap: 1.6, gates: [[108.5, -765.4]] }); const p = k.at(108.0, -768.6, 0), S = p.draw; S.box(0, 0.3, 0, 0.6, 0.65, 2.8, 0x6b5240, M.BOARDS, 'b'); for (let i = 0; i < 5; i++) S.ball(0, 0.75, -1.1 + i * 0.55, 0.28, 0.3, 0.3, 6, 0x4c6a34, M.FOLIAGE); p.block([[-0.3, -1.4], [0.3, -1.4], [0.3, 1.4], [-0.3, 1.4]], -0.2, 0.65);
}
export function h2455(k: Kit) {
  // About 2005: tan brick between red piers, a middle strip of rough pale stone with small square windows, French windows with iron rails.
  const tn = 0xb48258, rd = brick(0x8a4a3c), st = 0xc6b69c, f = front(k, [[108.65, -794.69], [108.91, -780.97]], 13.6, [[13.6, tn, B]]), q = f.panels[0], t = { frame: WH, trim: st }; q.box(6.86, 0, 2.9, 13.3, 0.08, st, H); for (const u of [0.35, 5.15, 8.57, 13.37]) q.box(u, 0, 0.62, 13.6, 0.12, rd, B);
  for (const y of [4.3, 7.5, 10.6]) { for (const u of [2.75, 10.97]) q.win(u, y, 2.3, 2.1, { ...t, cols: 4, rows: [0.8], iron: true, on: (u + y) % 5 < 1.5 }); const S = q.go(6.86, 0.1); S.box(0, y + 1.2, 0, 0.05, 1.15, 1.0, INK); S.box(0.03, y + 1.2, 0, 0.04, 1.0, 0.85, 0x33424b, G); } for (const u of [2.75, 10.97]) { shop(q, u - 1.95, u + 1.95, 2.9, { n: 3, door: u < 5 ? 0 : 2, in: u < 5 ? 'cafe' : 'clothes' }); q.box(u, 3.0, 4.0, 0.7, 0.16, u < 5 ? 0xc9c7bd : 0xb8b6ae, CUT); }
  { const S = q.go(6.86, 0.1); S.box(0, 1.5, 0, 0.05, 2.5, 1.7, 0x2f2a26); S.box(0.03, 1.5, 0, 0.05, 2.1, 1.3, 0x33424b, M.WINDOW); } f.course(13.35, 13.6, 0.16, st); f.done();
}
export function h2459(k: Kit) {
  // Pale rough stone, a tall grey metal bay on the right, below it a turquoise shop front with a black awning.
  const st = 0xc4b799, tq = 0x3f9a92, bk = 0x4a4a48, f = front(k, [[107.59, -802.23], [107.69, -795.82]], 11.7, [[3.6, st, CUT], [11.7, st, H]]), q = f.panels[0]; for (const y of [4.9, 8.2]) q.wins(0.5, 2.5, 2, y, 0.62, 2.2, { frame: 0x4a4640, trim: 0xd2c6ac }); q.oriel(3.1, 6.2, 4.4, 11.2, 1.0, bk, 0, (w, i) => { for (const y of [5.3, 8.5]) w.win(w.l / 2, y, i === 1 ? 1.35 : 0.72, 2.0, { frame: 0x2c2c2b, sill: false, rows: [], on: i === 1 && y < 6 }); w.box(w.l / 2, 7.55, w.l * 0.7, 0.5, 0.05, 0x5a5a57, 0); }, { foot: 0.8, slant: 0.7, capColor: 0x3a3a38 });
  shop(q, 0.7, 3.9, 2.8, { n: 3, frame: tq, in: 'cafe' }); q.door(5.2, 0.15, 1.4, 2.5, INK, { on: true }); for (const u of [0.35, 4.2, 6.15]) q.box(u, 0.1, 0.34, 3.2, 0.14, tq, 0); q.box(3.2, 3.2, 6.3, 0.35, 0.22, tq, 0); awning(q, 0.8, 3.8, 2.75, 0.55, 0.9, 0x1d1f22); f.cornice(10.9, 0.8, 0.35, bk, 0.35); f.done();
}
export function h2463(k: Kit) {
  // A wooden house with a steep roof: white boards and a small bay above, brown brick below, dark boards on the side.
  const wh = 0xdcdcd6, f = front(k, [[107.19, -809.85], [107.33, -808.63], [106.72, -807.87], [106.71, -806.8], [107.46, -806.04], [107.59, -802.68]], 7.6, [[3.3, 0x8f5638, B], [7.6, wh, M.BOARDS]]), m = f.panels[4]; for (const i of [1, 2, 3]) f.panels[i].win(f.panels[i].l / 2, 4.7, 0.62, 1.7, { frame: WH, trim: WH }); m.win(1.9, 4.7, 0.9, 1.7, { frame: WH, trim: WH }).door(0.9, 0.15, 0.95, 2.1, 0x5f8f82).door(2.5, 0.15, 0.95, 2.1, 0xc9c7bd); f.course(3.25, 3.45, 0.08, wh); f.done();
  const p = k.at(107.05, -806.3, Math.PI, 0), S = p.draw, y = p.under(0, 0) + 7.6; S.tri([0, y, 3.6], [0, y, -3.6], [0, y + 3.6, 0], wh, M.BOARDS); S.quad([0.35, y - 0.15, 3.85], [0.35, y + 3.75, 0], [-13.5, y + 3.75, 0], [-13.5, y - 0.15, 3.85], 0x8a7452, SH, true); S.quad([0.35, y + 3.75, 0], [0.35, y - 0.15, -3.85], [-13.5, y - 0.15, -3.85], [-13.5, y + 3.75, 0], 0x8a7452, SH, true); S.tri([-13.4, y, -3.6], [-13.4, y, 3.6], [-13.4, y + 3.6, 0], 0x40352e, M.BOARDS); p.slopes([0, 0], [-13.4, 0], 3.6, y, y + 3.4); S.box(0.04, y + 1.3, 0, 0.05, 1.2, 0.8, 0x33424b, G);
}
export function h2501(k: Kit) {
  // Set back from the street: tan brick under a shingled mansard, a round window over a green awning, an iron stair, an arched window in the bay.
  const br = 0xa17a58, sh = 0x7d6a52, f = front(k, [[117.0, -817.09], [116.98, -814.65], [116.37, -814.66], [116.36, -812.21], [117.11, -812.21], [117.11, -811.45]], 8.4, [[8.4, br, B]]), [m, , b] = f.panels; b.win(1.22, 1.2, 1.7, 2.6, { arch: 'round', cols: 2, frame: 0x3a3532, trim: br, on: true }).win(1.22, 5.5, 1.9, 1.5, { cols: 3, rows: [], frame: WH, trim: 0xb9a48a });
  m.door(1.1, 1.8, 1.6, 2.3, WH, { leaves: 2 }).win(1.1, 5.8, 0.9, 0.9, { arch: 'round', ring: 0.14, trim: 0xd0c2a8, rows: [], glass: 0x9fb0b8, sill: false }).stoop(1.1, 1.3, 1.8, { x: 1.1, color: 0x3a3d40 }); awning(m, 0.1, 2.1, 4.2, 0.6, 0.9, 0x2f6a4c); m.mansard(-0.1, 2.44, 8.4, 11.6, 0.8, sh, { back: 12 }); b.mansard(0, 2.45, 8.4, 11.6, 0.8, sh, { back: 12 }); f.done();
}
export function h2499(k: Kit) {
  // South of 2503. The front half of this house is missing on the map: brown speckled brick up to the sidewalk, glass set back on the ground floor, balconies cut into the wall.
  const br = 0x80604c, f = front(k, [[106.9, -826.3], [107.1, -818.2]], 14.7, [[14.7, br, B]]), q = f.panels[0]; shop(q, 1.0, 7.1, 3.2, { n: 4, door: 3, in: 'office' }); q.box(4.05, 3.2, 7.9, 0.35, 0.05, 0x8f7058, B); for (const y of [4.6, 7.9, 11.1]) { deep(q, 1.0, 5.2, y, 2.6, { slab: 0xb0a898, rail: 0xb9bab4 }); q.win(6.7, y + 0.2, 1.2, 1.7, { frame: WH, trim: 0xb0a08c }); } f.course(14.4, 14.7, 0.06, 0xb0a08c); f.done();
  const p = k.at(112, -822.25, Math.PI, 0), S = p.draw, y = p.under(5, 0); S.box(0, y + 7.2, 0, 9.8, 15, 7.9, br, B, 'b'); p.block([[-4.9, -3.95], [4.9, -3.95], [4.9, 3.95], [-4.9, 3.95]], y - 0.4, y + 14.7); for (const yy of [4.6, 7.9, 11.1]) for (const x of [-2.6, 1.4]) S.box(x, y + yy + 1, 3.97, 1.1, 1.6, 0.06, 0x33424b, G);
}
/** 2503 and 2507: two narrow houses of red brick over limestone offices, balconies as wide as the front; the south one has red rails and a balustrade on the roof. */
export function h2507(k: Kit) {
  const st = 0xcabda5, br = brick(0x9a5646), f = front(k, [[107.25, -840.45], [107.53, -826.36]], 14.5, [[4.4, st, CUT], [14.5, br, B]]), q = f.panels[0]; for (const [i, a] of [0, 7.05].entries()) {
    shop(q, a + 0.5, a + (i ? 6.4 : 4.9), 3.2, { n: i ? 5 : 4, door: 0 }); if (!i) q.door(a + 5.9, 0.15, 0.95, 2.3, INK); for (const y of [5.3, 8.4, 11.5]) deep(q, a + (i ? 0.6 : 0.5), a + (i ? 6.3 : 4.7), y, 2.4, { slab: st, rail: i ? 0x8a3a30 : 0x2f3235 }); if (!i) { const S = q.go(a + 6.0); S.box(0.04, 9.2, 0, 0.05, 8.8, 0.95, 0x5a6b73, G); for (let j = 0; j < 7; j++) S.box(0.07, 5.2 + j * 1.35, 0, 0.05, 0.08, 1.0, 0x2f3235); } }
  q.box(7.05, 0, 0.12, 14.5, 0.06, 0x6a3a30, 0); f.course(4.2, 4.5, 0.1, st).course(14.2, 14.5, 0.14, st); q.balcony(7.6, 13.6, 14.5, 0.1, st, { stone: true, h: 0.6 }); f.done();
}
export function h2511(k: Kit) {
  // A cottage left over between the new houses: dark grey boards, two white dormers in a black mansard, a white stair to an arched porch, a white fence.
  const gr = 0x55585a, f = front(k, [[113.59, -848.51], [113.57, -845.77], [115.39, -845.15], [115.37, -841.48]], 5.6, [[1.5, 0xb0a692, H], [5.6, gr, M.BOARDS]]), [a, , b] = f.panels, t = { frame: WH, trim: WH, ring: 0.14 };
  a.door(1.4, 1.9, 1.1, 2.3, WH, { on: true }).portico(1.4, 2.2, 0.9, 1.9, 4.1, WH, { top: 'flat', r: 0.09 }).stoop(1.4, 1.5, 1.9, { x: 1.0, color: 0xd5d3ca }); b.wins(0.4, 3.4, 2, 2.0, 0.95, 2.2, t); f.course(5.2, 5.6, 0.3, WH);
  a.mansard(-0.1, 2.75, 5.6, 8.6, 0.7, 0x2b2d2f, { back: 9, edge: WH }).dormer(1.4, 6.3, 0.75, 1.25, { wall: WH, trim: WH, frame: 0x3a3d40, x: -0.05 }); b.mansard(-0.1, 3.7, 5.6, 8.6, 0.7, 0x2b2d2f, { back: 9, edge: WH }).dormer(1.9, 6.3, 0.75, 1.25, { wall: WH, trim: WH, frame: 0x3a3d40, x: -0.05 }); bush(b, 0.3, 3.4, 3.4, 2.1, 0x4c6a34); f.done();
  ironFence(k, [[106.6, -847.8], [106.7, -841.2]], { h: 1.3, gap: 1.4, color: 0xdcdad0, gates: [[106.65, -847]] });
}
export function h2513(k: Kit) {
  // 2019, on what was a garden: red brick, shops of black glass, balconies between deep piers, an entrance in the middle.
  const br = brick(0x9c5442), st = 0xcabda5, f = front(k, [[106.33, -871.08], [106.71, -847.99]], 15, [[15, br, B]]), q = f.panels[0], l = q.l; for (const u of [0.6, 9.3, 13.8, l - 0.6]) q.box(u, 0, 1.0, 15, 0.3, br, B); shop(q, 1.3, 8.6, 3.6, { n: 5, door: 4, in: 'plants' }); shop(q, 14.5, l - 1.3, 3.6, { n: 5, door: 0, in: 'rent' }); q.door(11.55, 0.15, 2.0, 2.8, INK, { leaves: 2, on: true }); q.box(11.55, 3.1, 3.4, 0.65, 0.25, st, CUT);
  for (const y of [4.9, 8.2, 11.5]) { deep(q, 1.3, 8.6, y, 2.6, { slab: 0x4a4d50, rail: 0x2f3235 }); deep(q, 14.5, l - 1.3, y, 2.6, { slab: 0x4a4d50, rail: 0x2f3235 }); q.win(11.55, y + 0.3, 1.0, 1.8, { frame: INK, trim: st, on: y > 9 }); q.box(11.55, y - 0.1, 2.8, 0.08, 0.7, 0x2f3235, 0); } f.course(4.1, 4.35, 0.08, st).course(14.7, 15, 0.34, st); f.done();
}
export function h2521(k: Kit) {
  // Long thin bricks of grey brown in a frame of concrete, a glass front set back behind small evergreens, slits of windows; then 2523, orange brick with iron rails over a red awning.
  { const br = 0x867468, st = 0xbdb8ae, f = front(k, [[105.66, -885.91], [105.76, -879.51]], 14.2, [[4.3, st, CUT], [14.2, br, B]]), q = f.panels[0]; q.box(2.7, 0.1, 4.8, 3.5, 0.03, 0x15171a, 0); q.box(2.7, 0.4, 4.2, 2.9, 0.05, 0x33424b, M.WINDOW); for (const u of [1.3, 2.7, 4.1]) q.box(u, 0.4, 0.07, 2.9, 0.08, INK, 0); q.door(5.8, 0.15, 0.8, 2.3, INK); for (const y of [4.7, 7.9, 11.1]) { deep(q, 0.3, 4.9, y, 2.6, { slab: st, rail: 0x4a4d50 }); q.win(5.75, y + 0.3, 0.32, 1.9, { frame: INK, rows: [], sill: false }); } for (let i = 0; i < 5; i++) { const S = q.go(0.8 + i * 0.85, 0.5); S.ball(0, 0.75, 0, 0.26, 0.85, 0.28, 6, 0x3a5c36, M.FOLIAGE); } q.box(2.5, 0, 4.2, 0.35, 0.75, 0x2a2c2e, 0); f.done(); }
  { const br = brick(0xb2603f), st = 0xcabda5, f = front(k, [[105.42, -893.84], [105.51, -886.68]], 13.4, [[13.4, br, B]]), q = f.panels[0], t = { frame: 0x9a8f80, trim: st }; shop(q, 0.5, 4.8, 3.0, { n: 3, door: 0, in: 'art' }); awning(q, 0.4, 4.9, 3.0, 0.8, 0.9, 0x94302c); q.door(6.2, 0.15, 1.0, 2.4, INK); q.box(5.4, 0, 0.35, 3.6, 0.1, st, CUT); for (const y of [4.6, 7.6, 10.6]) q.win(2.6, y, 2.6, 2.1, { ...t, cols: 3, rows: [0.8], iron: true, on: y === 7.6 }).win(6.1, y + 0.2, 0.9, 1.6, t); f.course(4.0, 4.2, 0.08, st).course(12.95, 13.1, 0.06, st).course(13.2, 13.4, 0.14, st); q.balcony(0.2, 7, 13.4, 0.08, st, { stone: true, h: 0.5 }); f.done(); }
}
export function h2529(k: Kit) {
  // Two blocks of flats, about 1998, alike: orange brick on a limestone floor, French windows with iron rails, corners laid in light stone, a white door under a fan of glass.
  const br = brick(0xb5663f), st = 0xcbbea6;
  for (const pts of [[[108.9, -909.66], [108.89, -907.98], [107.51, -907.85], [107.63, -903.73], [108.55, -903.87], [108.67, -900.83], [107.76, -900.83], [107.88, -896.72], [108.95, -896.71], [109.08, -894.57]], [[108.9, -929.93], [109.05, -927.95], [107.21, -927.96], [107.33, -923.39], [108.4, -923.39], [108.37, -920.64], [107.31, -920.64], [107.28, -916.69], [108.65, -916.68], [108.63, -914.39]]] as XZ[][]) {
    const f = front(k, pts, 14.6, [[3.4, st, CUT], [14.6, br, B]]), P = f.panels, t = { frame: WH, trim: st, cols: 4, rows: [0.25, 0.5, 0.75] };
    for (const i of [2, 6]) { const q = P[i], m = q.l / 2; q.win(m, 0.5, 2.1, 2.5, { ...t, sill: false }); for (const y of [4.3, 7.5, 10.7]) q.win(m, y, 2.2, 2.4, { ...t, iron: true, on: (i + y) % 4 < 1 }); } for (const i of [0, 8]) { const q = P[i], m = q.l / 2; for (const y of [0.9, 4.8, 8.0, 11.2]) q.win(m, y, 0.9, 1.7, { ...t, cols: 2 }); for (let j = 0; j < 14; j++) q.box(i ? q.l - 0.25 : 0.25, 3.7 + j * 0.76, 0.5 - (j % 2) * 0.18, 0.36, 0.05, 0xdedacd, CUT); }
    { const q = P[4], m = q.l / 2; q.door(m, 1.2, 1.6, 2.9, 0xdedbd1, { arch: 'round', fan: true, ring: 0.3, trim: st, frame: WH, on: true }).stoop(m, 2.0, 1.2, { x: 1.2, color: st }).win(m, 6.3, 0.95, 5.6, { ...t, cols: 2, rows: [0.14, 0.28, 0.42, 0.56, 0.7, 0.84] }); } f.course(3.3, 3.6, 0.1, st).course(13.6, 13.75, 0.05, st).course(14.3, 14.6, 0.16, st); f.done();
  }
  ironFence(k, [[105, -930], [105.2, -894.6]], { h: 1.5, gap: 1.8, gates: [[105.1, -902.3], [105, -922]] });
}
export function h2545(k: Kit) {
  // A low restaurant, its front of red boards with a raised middle, black windows below.
  const rd = 0x9c2f28, f = front(k, [[103.65, -959.08], [103.6, -953.14]], 6.2, [[3.1, 0x26292c, 0], [6.2, rd, M.BOARDS]]), q = f.panels[0]; shop(q, 0.4, 5.5, 2.9, { n: 4, door: 3, in: 'cafe', say: 'SICHUAN KITCHEN' }); q.box(2.97, 6.2, 2.4, 0.6, 0.02, rd, M.BOARDS, -0.2).box(2.97, 6.8, 2.6, 0.12, 0.1, 0x2a3a40, 0, -0.2); f.course(3.0, 3.2, 0.2, 0x7c241f).course(6.1, 6.25, 0.1, 0x2a3a40); f.done();
}
export function h2551(k: Kit) {
  // Hardware store in tan blocks: wide windows above, posters below, a red edge of tiles.
  const br = 0xa58d6b, f = front(k, [[102.82, -990.52], [103.17, -970.56]], 8.2, [[8.2, br, B]]), q = f.panels[0]; for (const u of [3.4, 10, 16.6]) q.win(u, 5.0, 3.2, 1.5, { frame: 0x3a3d40, trim: 0x8d785b, cols: 3, rows: [] }); shop(q, 1.2, 8.2, 3.0, { n: 4, foot: 0.7 }); shop(q, 9.8, 16.4, 3.0, { n: 4, door: 0, foot: 0.7 }); q.door(18.6, 0.15, 1.2, 2.5, INK); f.course(8.0, 8.3, 0.12, 0x9c3a30); f.done();
}
export function h2557(k: Kit) {
  // At Wrightwood: orange red brick with stone bands, a slanted bay on the corner over a cream cornice, a tavern below.
  const br = brick(0xa9583f), st = 0xc9b89c, f = front(k, [[103.99, -1000.68], [103.06, -1000.39], [101.38, -998.88], [101.37, -997.66], [102.43, -996.88], [102.4, -993.68], [101.64, -993.38], [101.69, -990.71]], 11.8, [[3.6, 0x6a3f34, B], [11.8, br, B]]), t = { frame: WH, trim: st, head: 0.22 };
  f.panels.forEach((q, i) => { const w = [0, 1.25, 0.75, 0.75, 0.95, 0, 1.1][i]; if (w) for (const y of [4.7, 8.2]) q.win(i === 4 ? 1.6 : q.l / 2, y, w, 2.1, { ...t, on: i === 6 && y < 5 }); }); shop(f.panels[4], 0.2, 3.0, 2.9, { n: 2, in: 'cafe', say: 'PIZZA' }); shop(f.panels[6], 0.2, 2.4, 2.9, { n: 1, in: 'cafe' }); f.panels[1].door(1.1, 0.15, 1.1, 2.4, 0x4a2c22, { on: true }); f.course(3.5, 3.9, 0.3, 0xd8cdb2).course(7.5, 7.7, 0.05, st).course(7.0, 7.15, 0.04, st).cornice(10.8, 1, 0.4, 0xc4a878, 0.4); f.done();
}
