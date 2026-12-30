import { M } from '../../game/art';
import { glaze, win } from '../exteriors/facade';
import { awning, box, write, type Draw, type Kit, type Place } from '../exteriors/kit';
import { rnd } from '../exteriors/townhouses';

/** Clybourn from the corner with Webster and Southport down to Cortland, both sides, after pictures of a street camera of October 2022. The walls come from the pages in world/book/gooseisland.ts. */
const CUT = M.CONCRETE, G = M.GLOSS, B = M.BRICK, DARK = 0x25272a, WHITE = 0xecebe5;
const name = (t: string, ink: string, bg = '', font?: string): Draw => (c, w, h) => { if (bg) box(c, 0, 0, w, h, bg); else c.clearRect(0, 0, w, h); write(c, t, w / 2, h / 2, w * 0.94, h * (bg ? 0.62 : 0.86), ink, { weight: 700, font }); };
/** Glass from z0 to z1 over a low wall, with a door in it at `at`. */
function glass(p: Place, z0: number, z1: number, y0: number, y1: number, n: number, o: { bar?: number; at?: number; seed?: number; lit?: number; x?: number } = {}) {
  const { bar = DARK, seed = 1, lit = 0.7, x = 0.06, at } = o, D = p.draw; glaze(D, x, y0, y1, z0, z1, n, 1, { glass: 0x4d5a60, bar, lit, seed, wide: 0.11 });
  if (at !== undefined) { D.box(x + 0.03, 1.32, at, 0.1, 2.64, 1.16, bar, 0, 'kb'); D.quad([x + 0.1, 0.2, at + 0.44], [x + 0.1, 0.2, at - 0.44], [x + 0.1, 2.45, at - 0.44], [x + 0.1, 2.45, at + 0.44], 0x59676c, M.WINDOW); D.box(x + 0.13, 1.15, at + 0.32, 0.05, 0.5, 0.05, 0xc9c5b8, G); }
}
const plate = (p: Place, z0: number, z1: number, y0: number, y1: number, c: number, m = 0, x = 0.05) => p.draw.quad([x, y0, Math.max(z0, z1)], [x, y0, Math.min(z0, z1)], [x, y1, Math.min(z0, z1)], [x, y1, Math.max(z0, z1)], c, m);
/** A piece of wall that rises over the roof, seen from both sides. */
const crest = (p: Place, z0: number, z1: number, y0: number, y1: number, c: number, m = 0, cap = c) => { p.draw.box(-0.12, (y0 + y1) / 2, (z0 + z1) / 2, 0.36, y1 - y0, z1 - z0, c, m, 'b'); p.draw.box(-0.12, y1 + 0.05, (z0 + z1) / 2, 0.5, 0.12, z1 - z0 + 0.14, cap); };

/** Corner of Clybourn, Webster and Southport, 1880s: orange brick, three storeys, a gable with three arches under one large one, and at the corner an oriel of pressed metal, painted
 *  grey-green like the iron fronts of the shops below, where rugs are sold. */
export function rugCorner(k: Kit) {
  const GREEN = 0x4d5a57, SAND = 0xc9b58c, RED = 0xa9563c, GOLD = '#d8b04a', H = 12.2;
  const shops = (p: Place, l: number, n: number, doors: number[], signs: string[]) => { const D = p.draw, w = l / n; D.box(0.16, 3.72, 0, 0.42, 0.62, l + 0.3, GREEN, 0, 'k'); D.box(0.3, 4.1, 0, 0.7, 0.14, l + 0.5, 0x5f6e6a, 0, 'k'); for (let i = 0; i <= n; i++) { const z = -l / 2 + i * w; D.box(0.2, 1.7, z, 0.34, 3.4, i % 3 ? 0.2 : 0.5, GREEN, 0, 'kb'); if (!(i % 3)) D.box(0.39, 1.9, z, 0.04, 2.3, 0.2, 0x6b7a75, 0, 'k'); }
    for (let i = 0; i < n; i++) { const z = l / 2 - (i + 0.5) * w, d = doors.includes(i); if (!d) plate(p, z - w / 2, z + w / 2, 0, 0.75, RED, B, 0.12); glass(p, z - w / 2 + 0.14, z + w / 2 - 0.14, d ? 0.1 : 0.75, 3.3, 1, { seed: i + n, lit: 1, bar: 0x2f3a38, at: d ? z : undefined }); const t = signs[i % signs.length]; if (!d) p.board(w * 0.62, 0.5, name(t, GOLD, '#1d201f', 'Georgia, serif'), 0.16, 2.95, z, { px: 80, key: t }); } };
  { const p = k.wall(-1082.88, -101.78, -1083.86, -87), D = p.draw, l = 14.8; shops(p, l, 7, [1, 4], ['RUGS', 'KILIMS', 'CARPETS']); // toward Southport; the reader's left is +z
    for (const z of [5.6, 3.2, 0.8]) { win(D, 0.05, 5.1, z, 1.15, 2.1, { cols: 1, rows: 2, frame: 0x3a4442, trim: SAND, head: 0.34 }); win(D, 0.05, 8.7, z, 1.2, 2.5, { cols: 1, rows: 2, frame: 0x3a4442, trim: SAND, arch: true }); }
    for (const [cz, r] of [[5.6, 1.05], [3.2, 1.05], [0.8, 1.05]]) for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI, b = ((i + 1) / 9) * Math.PI, P = (t: number, q: number) => [0.14, 10.6 + Math.sin(t) * q, cz + Math.cos(t) * q]; D.quad(P(a, r), P(a, r - 0.3), P(b, r - 0.3), P(b, r), 0x8c4430, B); }
    crest(p, -0.8, 7.3, H - 0.4, H + 1.3, RED, B, SAND); for (let i = 0; i < 9; i++) D.box(0.12, H - 0.1, -0.4 + i * 0.93, 0.24, 0.5, 0.36, 0x94492f, B, 'k'); for (const y of [4.7, 8.2]) D.box(0.06, y, 0, 0.14, 0.2, l, SAND, CUT, 'k');
    for (const [z, y, h] of [[-1.9, 5.1, 2.1], [-1.9, 8.7, 2.4], [-4, 5.1, 2.3], [-5.3, 5.1, 2.3], [-4, 8.7, 2.3], [-5.3, 8.7, 2.3]]) win(D, 0.05, y, z, 0.95, h, { cols: 1, rows: 2, frame: 0x3a4442, trim: SAND, head: 0.34 }); }
  { const p = k.wall(-1081.44, -85.14, -1075.6, -79.45), D = p.draw, l = 8.15; shops(p, l, 4, [], ['RUGS', 'CARPETS']); for (const z of [-0.6, -2.8]) for (const y of [5.1, 8.7]) win(D, 0.05, y, z, 1.05, 2.3, { cols: 1, rows: 2, frame: 0x3a4442, trim: SAND, head: 0.34 }); for (const y of [4.7, 8.2]) D.box(0.06, y, 0, 0.14, 0.2, l, SAND, CUT, 'k'); }
  // The oriel: five sides of a turret, two storeys high, on a foot that tapers.
  const p = k.at(-1083, -85.6, 0.785 + Math.PI), D = p.draw, n = 6, r = 1.75, P = (i: number, q: number, y: number) => { const a = ((i + 0.5) / n) * Math.PI * 2; return [Math.cos(a) * q, y, -Math.sin(a) * q]; }; // +x to the crossing
  for (let i = 0; i < n; i++) { const f = (y0: number, y1: number, q0: number, q1: number, c: number, m = 0) => D.quad(P(i, q0, y0), P(i + 1, q0, y0), P(i + 1, q1, y1), P(i, q1, y1), c, m, true); f(3.9, 4.8, 0.7, r, GREEN); f(4.8, 5.5, r, r, 0x5f6e6a); f(5.5, 7.7, r, r, GREEN); f(7.7, 8.9, r, r, 0x5f6e6a); f(8.9, 11.3, r, r, GREEN); f(11.3, 12.5, r, r, 0x5f6e6a); f(12.5, 12.9, r, r + 0.45, 0x6b7a75); f(12.9, 13.1, r + 0.45, r + 0.45, 0x77877f); D.tri(P(i, r + 0.45, 13.1), P(i + 1, r + 0.45, 13.1), [0, 13.8, 0], 0x4a5250);
    for (const [y, h] of [[5.6, 2], [9, 2.2]]) { const a = P(i, r + 0.03, y), b = P(i + 1, r + 0.03, y), m = (t: number, v: number) => [a[0] + (b[0] - a[0]) * t, y + v, a[2] + (b[2] - a[2]) * t]; D.quad(m(0.2, 0), m(0.8, 0), m(0.8, h), m(0.2, h), 0x39444a, rnd(i + y) > 0.5 ? M.WINDOW : G, true); } }
  p.block(Array.from({ length: n }, (_, i): [number, number] => { const q = P(i, r, 0); return [q[0], q[2]]; }), 4.4, 13);
}

/** The wedge between Clybourn and Southport: two storeys painted charcoal, red lines and a white band over the shops, a white edge along the roof, the point cut off. */
export function wedge(k: Kit) {
  const RED = 0xa9482f, TOP = 0xd9d5cb; let q = 0;
  for (const [ax, az, bx, bz, n] of [[-1046.82, -23.8, -1080.25, -55.62, 9], [-1081.63, -55.17, -1080.33, -7.16, 9], [-1080.25, -55.62, -1081.63, -55.17, 0]]) {
    const p = k.wall(ax, az, bx, bz), D = p.draw, l = Math.hypot(bx - ax, bz - az), side = q === 1; D.box(0.05, 3.62, 0, 0.12, 0.16, l, RED, 0, 'k'); D.box(0.05, 4.42, 0, 0.12, 0.16, l, RED, 0, 'k'); D.box(0.02, 7.32, 0, 0.3, 0.32, l + 0.1, TOP, 0, 'k');
    for (let i = 0; i < n; i++) { const w = l / n, z = l / 2 - (i + 0.5) * w; if (!side || i < 3) { plate(p, z - w / 2 + 0.05, z + w / 2 - 0.05, 3.72, 4.34, i % 3 === 2 ? 0x3b383c : WHITE, 0, 0.07); glass(p, z - w / 2 + 0.35, z + w / 2 - 0.35, 0.55, 3.2, 2, { seed: i * 3 + q, at: i % 2 ? z - w * 0.2 : undefined }); if (i % 3 !== 2) p.board(w * 0.62, 0.42, name(['HAIRCUTS', 'SHRED415', 'WINE', 'BIKES'][(i + q) % 4], ['#2c5f58', '#8d3a30', '#2b2a2c', '#2f4f7a'][i % 4]), 0.1, 4.03, z, { px: 90 }); } else if (i % 2) win(D, 0.05, 1, z, 2.2, 1.6, { cols: 3, rows: 1, frame: DARK, trim: 0x57535a }); for (const s of [-0.24, 0.24]) win(D, 0.05, 5, z + s * w, 1.25, 1.5, { cols: 1, rows: 2, frame: DARK, trim: 0x57535a, lit: rnd(i * 5 + s) > 0.6 }); }
    q++;
  }
}

/** Workshop for cars at the crossing: a ground floor of dark brick with large panes, a white floor with small square windows, the wall curved up in the middle; at its end a blue board. */
export function midtown(k: Kit) {
  const p = k.wall(-1102.57, -67.46, -1139.24, -66.95), D = p.draw, l = 36.7; plate(p, -l / 2, l / 2, -0.4, 3.5, 0x3d3431, B, 0.04); D.box(0.06, 3.55, 0, 0.14, 0.12, l, 0x57504b, 0, 'k'); D.box(-0.05, 7.05, 0, 0.4, 0.16, l + 0.1, 0xcfcdc5, 0, 'k');
  for (let i = 0; i < 6; i++) { const z = l / 2 - 3.2 - i * 6; if (i === 1 || i === 3) { D.box(0.08, 1.55, z, 0.08, 3.1, 3.4, 0x8d9294, M.CORRUGATED, 'kb'); } else glass(p, z - 2.4, z + 2.4, 0.5, 3.1, 4, { seed: i, at: i === 0 ? z : undefined }); } for (let i = 0; i < 10; i++) win(D, 0.05, 4.7, l / 2 - 2 - i * 3.62, 1, 1, { cols: 2, rows: 2, frame: DARK, trim: 0x9a978f });
  const n = 12, R = 5.2, c = 0xe6e5df; for (let i = 0; i < n; i++) { const a = -R + (2 * R * i) / n, b = a + (2 * R) / n, y = (z: number) => 7.05 + 1.7 * Math.sqrt(Math.max(0, 1 - (z / R) ** 4)); D.quad([0.03, 7, b], [0.03, 7, a], [0.03, y(a), a], [0.03, y(b), b], c, CUT, true); D.quad([0.12, y(b), b], [0.12, y(a), a], [-0.2, y(a), a], [-0.2, y(b), b], 0xc4c1b8, 0, true); }
  p.board(7.6, 0.75, name('MIDTOWN AUTO', '#c9a01f'), 0.08, 7.75, 0, { cut: true }); p.board(6.4, 0.6, name('TIRES AND REPAIR', '#8d3a30'), 0.08, 6.5, 0, { cut: true });
  const e = k.wall(-1102.4, -55.44, -1102.57, -67.46); plate(e, -6, 6, -0.4, 3.5, 0x3d3431, B, 0.04); e.draw.box(0.2, 4.4, -2.6, 0.24, 5.2, 4.6, 0x24468c, G, 'k'); e.board(4.3, 4.9, (c2, w, h) => { box(c2, 0, 0, w, h, '#24468c'); write(c2, 'CAR', w / 2, h * 0.3, w * 0.8, h * 0.24, '#f3f1e8', { weight: 900 }); write(c2, 'WASH', w / 2, h * 0.58, w * 0.86, h * 0.24, '#f3f1e8', { weight: 900 }); write(c2, 'BY HAND', w / 2, h * 0.84, w * 0.6, h * 0.1, '#e9c53c'); }, 0.34, 4.4, -2.6, { px: 60 }); e.draw.box(0.5, 4.8, -5.6, 0.9, 6, 0.24, DARK); for (const s of [1, -1]) e.board(0.8, 5.8, (c2, w, h) => { box(c2, 0, 0, w, h, '#1f2123'); 'TIRES'.split('').forEach((t, i) => write(c2, t, w / 2, (h * (i + 0.5)) / 5, w * 0.7, h * 0.15, '#e9c53c', { weight: 900 })); }, 0.5, 4.8, -5.6 + s * 0.14, { a: s > 0 ? -Math.PI / 2 : Math.PI / 2, px: 60, key: 'tires' });
}

/** The corner store across from it, behind its own parking: a long white front that rises toward Southport, glass under it. */
export function cornerStore(k: Kit) {
  const p = k.wall(-1127.27, -129.88, -1104.22, -129.72), D = p.draw, l = 23; plate(p, -l / 2, l / 2, -0.4, 4.6, WHITE); D.quad([0.04, 4.5, l / 2], [0.04, 4.5, -l / 2], [0.04, 5.7, -l / 2], [0.04, 4.7, l / 2], WHITE, 0, true); D.beam([0, 4.72, l / 2], [0, 5.72, -l / 2], 0.16, 0xb9b6ad); glass(p, -l / 2 + 0.6, l / 2 - 2, 0.7, 2.7, 9, { seed: 4, at: -3, lit: 1 }); D.box(0.07, 3.05, 0, 0.1, 0.22, l, 0x2f6b4c, 0, 'k'); p.board(7, 0.7, name('7-ELEVEN', '#b8402f'), 0.08, 3.9, -2.4, { cut: true });
  for (let i = 0; i < 6; i++) if (rnd(i + 3) > 0.35) { const c = [0x3f86a8, 0xd9d4c4, 0xc4552f, 0x4d8a5a][i % 4]; plate(p, l / 2 - 3.6 - i * 3.1, l / 2 - 4.7 - i * 3.1, 0.9, 2.2, c, 0, 0.13); }
  const e = k.wall(-1104.22, -129.72, -1104.15, -138.86); plate(e, -4.57, 4.57, -0.4, 5.65, WHITE); glass(e, 1, 4, 0.7, 2.7, 2, { seed: 2 }); const s = k.at(-1106.5, -112, 0); s.draw.box(0, 2.2, 0, 0.2, 4.4, 0.2, 0x7d8588, G, 'b'); s.draw.box(0, 5, 0, 0.3, 1.8, 2, 0x2f6b4c, G); for (const a of [0, Math.PI]) s.board(1.8, 1.6, name('24 H', '#f3f1e8', '#2f6b4c'), a ? -0.17 : 0.17, 5, 0, { a, px: 50, key: 'open' }); s.post(0, 0, 0.16, 0, 5);
}

/** The bank at 2163: a white box of metal, a glass front under a flat white roof, a red band over both that runs round the corner to the parking. West of it a painted wall and one shop. */
export function bank2163(k: Kit) {
  const p = k.wall(-1075.6, -79.45, -1054.01, -58.61), D = p.draw, l = 30; plate(p, l / 2, 9.6, -0.4, 5.2, 0x3c4244); glass(p, 10.2, 14.4, 0.5, 2.9, 3, { seed: 3, at: 11 }); awning(p, 12.4, 4.6, 3, 1.3, 0xa7b84c); plate(p, 9.6, 1.6, -0.4, 5, 0x5b6470, B); for (const [z, y, w, h] of [[8, 3.8, 1.1, 0.6], [6.2, 4.1, 0.9, 0.5], [3.1, 3.4, 0.7, 0.4]]) plate(p, z - w / 2, z + w / 2, y, y + h, 0xc9c5ba, B, 0.06);
  p.box(-0.9, 3.4, -0.5, 2.2, 7.6, 4.2, 0xd9dad8, G, 'b'); for (let y = 1.4; y < 7; y += 1.5) D.box(0.21, y, -0.5, 0.02, 0.05, 4.2, 0xa9acab); D.box(0.21, 3.4, -0.5, 0.02, 7.6, 0.05, 0xa9acab); const z0 = -2.6, z1 = -l / 2; glass(p, z0, z1 + 0.4, 0.3, 3.1, 7, { seed: 6, at: -7.4, lit: 1 }); D.box(0.7, 3.42, (z0 + z1) / 2 - 0.5, 1.7, 0.42, z0 - z1 + 1.4, 0xe4e4df, G); const RED = 0xb8352c; D.box(-0.1, 4.7, (z0 + z1) / 2, 0.5, 2.1, z0 - z1, RED, G); p.board(5, 0.7, name('BANK', '#f3f1e8'), 0.17, 4.7, -7, { cut: true });
  const e = k.wall(-1054.01, -58.61, -1033.12, -79.94), E = e.draw; plate(e, -14.9, 14.9, -0.4, 3.6, 0xd6d1c4, CUT); glass(e, 9.6, 14.6, 0.3, 3.1, 3, { seed: 9, lit: 1 }); E.box(0.7, 3.42, 9, 1.7, 0.42, 12, 0xe4e4df, G); E.box(-0.1, 4.7, 4, 0.5, 2.1, 22, RED, G); e.board(5, 0.7, name('BANK', '#f3f1e8'), 0.17, 4.7, 9, { cut: true }); for (const z of [2, -2, -6]) win(E, 0.05, 1, z, 1.5, 1.6, { cols: 1, rows: 1, frame: DARK, trim: 0xb9b4a6 });
}

/** The long white house after the parking: painted brick, a grey and white awning over every window, plants in low beds before it. */
export function stripes(k: Kit) {
  const p = k.wall(-1016.8, -23.42, -981.26, 11.01), D = p.draw, l = 49.5, n = 11; D.box(-0.05, 4.55, 0, 0.4, 0.14, l, 0xc9c7bf, 0, 'k');
  for (let i = 0; i < n; i++) { const z = l / 2 - 2.6 - i * 4.4, two = i % 4 === 2; if (two) glass(p, z - 1.7, z + 1.7, 0.4, 2.6, 3, { seed: i, at: z }); else win(D, 0.05, 0.9, z, 3, 1.6, { cols: 3, rows: 1, frame: DARK, trim: 0xd9d7cf, lit: i % 3 === 0 }); awning(p, z, 3.8, 2.7, 1.15, 0xdfdfe0, 0x9a9ca2); if (!two) { D.box(0.55, 0.16, z, 0.9, 0.34, 3.4, 0xb3ada0, CUT, 'b'); for (let j = 0; j < 4; j++) D.ball(0.55, 0.5, z - 1.2 + j * 0.8, 0.34, 0.3, 0.4, 5, 0x55713f, M.FOLIAGE); } }
  for (const [i, t, c] of [[2, 'SPF PICKLEBALL', '#e8923c'], [6, 'SPAVIA DAY SPA', '#f1ede0'], [10, 'COSMOPROF', '#8fc4d8']] as [number, string, string][]) p.board(2.6, 0.55, name(t, c, '#26282b'), 0.09, 4.05, l / 2 - 2.6 - i * 4.4, { px: 80 });
}

/** 2111 N Clybourn: a white front with six navy awnings, its wall stepped up twice in the middle and at the end. */
export function furniture2111(k: Kit) {
  const p = k.wall(-969.61, 21.62, -934.53, 56.19), D = p.draw, l = 49.2, W = 0xeceae4; crest(p, -5.2, 6.6, 4.4, 5.3, W, B, 0xd3d0c7); crest(p, -3.6, 5, 5.3, 6, W, B, 0xd3d0c7); crest(p, -l / 2, -l / 2 + 7, 4.4, 5.5, W, B, 0xd3d0c7); D.box(0.05, 3.95, 0, 0.12, 0.12, l, 0xd3d0c7, 0, 'k');
  for (const [z, w, d] of [[19.5, 6.6, 0], [12, 3, 0], [1, 6.4, 1], [-7, 3, 0], [-13, 5, 0], [-20, 5.4, 0]]) { glass(p, z - w / 2, z + w / 2, 0.55, 2.8, Math.round(w / 1.5), { seed: z + 30, at: d ? z : undefined, bar: 0xdcdad3, lit: 0.9 }); awning(p, z, w + 0.7, 2.75, 1.2, 0x232d55); }
  p.board(9, 0.55, name("TOMS PRICE HOME", '#2b2f3a', '', 'Georgia, serif'), 0.07, 4.75, 0.7, { cut: true }); const e = k.wall(-934.53, 56.19, -930.38, 52.1); plate(e, -2.9, 2.9, -0.4, 5.5, W, B);
}

/** The Foundry: shops of dark brick round a parking lot, a black band over all of them; the one at the street has a tower, open on all sides, with a ring in a cross in every opening. */
export function foundry(k: Kit) {
  const RED = 0x7a4a38, BLACK = 0x232224;
  { const p = k.wall(-946.47, 101.97, -1024.22, 26.97), D = p.draw, l = 108, n = 18, w = l / n; D.box(0.35, 3.95, 0, 0.8, 1.25, l, BLACK, G, 'k'); D.box(0.1, 4.75, 0, 0.5, 0.3, l, RED, B, 'k'); for (let i = 0; i <= n; i++) D.box(0.12, 1.7, -l / 2 + i * w, 0.4, 3.6, 0.6, RED, B, 'kb'); const T = ['SHERWIN-WILLIAMS', 'SPLOOT VETS', 'DIRK’S FISH', 'TUXEDOS', 'ARFIT DOG REHAB', 'BUFFALO WILD WINGS']; for (let i = 0; i < n; i++) { const z = l / 2 - (i + 0.5) * w; glass(p, z - w / 2 + 0.35, z + w / 2 - 0.35, 0.4, 3.2, 4, { seed: i, at: z + 0.8, lit: 0.85 }); if (i % 3 === 1) p.board(4, 0.55, name(T[(i - 1) / 3], '#f0eee6'), 0.78, 3.98, z, { px: 70, cut: true }); if (i % 4 === 2) awning(p, z, w - 0.8, 2.5, 1.5, 0x1f2022); } }
  for (const [ax, az, bx, bz, n] of [[-1010.07, 12.15, -1025.2, -2.45, 4], [-1024.22, 26.97, -1010.07, 12.15, 4]]) { const p = k.wall(ax, az, bx, bz), l = Math.hypot(bx - ax, bz - az), w = l / n, D = p.draw; plate(p, -l / 2, l / 2, -0.4, 5, RED, B, 0.03); for (let i = 0; i < n; i++) { const z = l / 2 - (i + 0.5) * w; glass(p, z - w / 2 + 0.45, z + w / 2 - 0.45, 0.6, 3, 2, { seed: i + ax, at: i === 1 ? z : undefined, x: 0.08, lit: 1 }); awning(p, z, w - 0.5, 2.9, 1.1, 0x1f2022); } D.box(0.1, 4.95, 0, 0.3, 0.18, l, BLACK, 0, 'k'); if (n && ax > -1015) p.board(10, 0.95, name('MATTRESSES', '#e2452f', '', 'Georgia, serif'), 0.1, 4.35, -1, { cut: true }); }
  const p = k.at(-1012.2, 12.1, 0.785), D = p.draw, h = 1.9; for (const [u, v] of [[-h, -h], [h, -h], [h, h], [-h, h]]) D.box(u, 6.6, v, 0.55, 4.4, 0.55, RED, B, 'tb'); D.box(0, 8.75, 0, 4.6, 0.3, 4.6, BLACK); D.box(0, 5, 0, 4.4, 0.7, 4.4, RED, B); p.block([[-h, -h], [h, -h], [h, h], [-h, h]], 4.6, 8.9);
  for (let s = 0; s < 4; s++) { p.frame(0, 0, 0, (s * Math.PI) / 2); D.box(h, 6.95, 0, 0.1, 0.14, 3.3, BLACK, G); D.box(h, 6.95, 0, 0.1, 3.2, 0.14, BLACK, G); D.tube(Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return [h, 6.95 + Math.sin(a) * 1.1, Math.cos(a) * 1.1]; }), Array(15).fill(0.07), 4, BLACK, G, false); } p.frame();
}

/** Clybourn Center: cream fronts of plaster, higher over the larger shops, between piers of brown brick, behind parking with a hedge and an iron rail. */
export function center(k: Kit) {
  const CREAM = 0xe3d9c2, BROWN = 0x8f6550, T = ['VACUUMS', 'WALK-IN CLINIC', 'PALM BEACH TAN', 'COLORWAY NAILS', 'BUNDA', 'CLUB PILATES', 'SHOES', 'CLEANERS', 'KIDSTRONG', 'MATTRESS FIRM']; let q = 0;
  for (const [ax, az, bx, bz, n] of [[-911.26, 62.16, -889.94, 82.75, 4], [-886.39, 78.36, -821.97, 140.75, 12], [-825.96, 144.83, -804.79, 165.27, 4]]) { const p = k.wall(ax, az, bx, bz), l = Math.hypot(bx - ax, bz - az), w = l / n, D = p.draw; plate(p, -l / 2, l / 2, 3, 4.9, CREAM, CUT, 0.04);
    for (let i = 0; i <= n; i += 1) if (!(i % 2)) D.box(0.16, 2.35, Math.min(l / 2 - 0.4, Math.max(0.4 - l / 2, l / 2 - i * w)), 0.4, 5.1, 0.8, BROWN, B, 'kb'); for (let i = 0; i < n; i++) { const z = l / 2 - (i + 0.5) * w; glass(p, z - w / 2 + 0.3, z + w / 2 - 0.3, 0.45, 2.95, 3, { seed: i + q * 9, at: z + 0.7, lit: 0.85 }); D.box(0.5, 3.05, z, 1, 0.2, w, 0xd3c8b0, CUT, 'k'); if (i % 4 === 1) crest(p, z - w * 0.5, z + w * 1.5 - 0.02, 4.7, 5.9, CREAM, CUT, 0xc9bda4); if (!(i % 2)) p.board(w * 1.5, 0.85, name(T[(q * 2 + (q > 1 ? 4 : 0) + i / 2) % T.length], ['#b8402f', '#2f5a8a', '#2b2a2c', '#2f6b4c'][(i / 2 + q) % 4]), 0.08, 4.1, z - w / 2, { px: 56, cut: true }); } q++; }
}

/** Furniture house at the crossing with Racine, tan brick on a rough foot: three groups of tall panes and the name along the roof to the crossing, black awnings between piers down the street. */
export function furniture(k: Kit) {
  const TAN = 0xb79a6e, STONE = 0xd9cba9;
  { const p = k.wall(-775.96, 180.89, -791.17, 196.48), D = p.draw, l = 21.8; D.box(0.1, 0.55, 0, 0.2, 1.5, l, 0x9b8560, M.ROCK, 'kb'); D.box(0.06, 5, 0, 0.16, 0.2, l, STONE, CUT, 'k'); D.box(-0.05, 6, 0, 0.45, 0.2, l, 0xa9583f, 0, 'k'); for (const z of [6.6, 1, -5]) { glass(p, z - 2.2, z + 2.2, 1.6, 4.4, z > 0 && z < 4 ? 2 : 3, { seed: z + 9 }); D.box(0.12, 1.5, z, 0.24, 0.16, 4.8, STONE, CUT, 'k'); } p.board(11, 0.6, name('WALTER E. SMITHE', '#2b2a27'), 0.1, 5.45, 0, { cut: true }); for (const [z, c] of [[7, 0xc9d04a], [5.6, 0xc23a2e], [2.4, 0xc23a2e], [1, 0xc9d04a]]) { p.frame(2.6, p.under(2.6, z), z, 0.2); D.box(0, 0.36, 0, 0.6, 0.08, 0.6, c); D.quad([-0.3, 0.36, 0.3], [-0.3, 0.36, -0.3], [-0.55, 1, -0.3], [-0.55, 1, 0.3], c, 0, true); for (const s of [1, -1]) D.box(0, 0.28, s * 0.36, 0.7, 0.56, 0.07, c); p.bump(-0.5, 0.4, -0.4, 0.4, 0, 0.6); p.frame(); } }
  { const p = k.wall(-791.17, 196.48, -761.65, 225.42), D = p.draw, l = 41.3, n = 9, w = (l - 6) / n; D.box(0.06, 5, 0, 0.16, 0.2, l, STONE, CUT, 'k'); D.box(-0.05, 6, 0, 0.45, 0.2, l, 0xa9583f, 0, 'k'); D.box(0.1, 2.9, l / 2 - 3, 0.3, 6.4, 5.4, STONE, CUT, 'kb'); glass(p, l / 2 - 4.8, l / 2 - 1.2, 0.15, 2.9, 3, { at: l / 2 - 3, x: 0.28, lit: 1 }); p.board(4, 1.2, name('SHOWROOM', '#e9e5d8', '#3d6660'), 0.29, 4.2, l / 2 - 3, { px: 70 });
    for (let i = 0; i < n; i++) { const z = l / 2 - 6 - (i + 0.5) * w; glass(p, z - 1.4, z + 1.4, 1.5, 4.2, 2, { seed: i }); awning(p, z, 3.1, 3.4, 1.2, 0x232426); D.box(0.12, 1.4, z, 0.24, 0.16, 3, STONE, CUT, 'k'); win(D, 0.05, 0.3, z, 1.6, 0.6, { cols: 2, rows: 1, frame: DARK, trim: TAN, sill: false }); } p.board(9, 0.5, name('WALTER E. SMITHE', '#2b2a27'), 0.1, 5.45, -6, { cut: true }); }
}

/** The painted wall of Clybourn Commons: houses, a bridge, towers and a train in flat teal, red and dark blue on white. */
const wallCity: Draw = (c, w, h) => {
  const T = ['#2f8f96', '#1f5e70', '#c8453c', '#8fc4c4', '#173f52'], y = h * 0.94; box(c, 0, 0, w, h, '#e4e6e2'); c.fillStyle = 'rgba(120,130,130,0.18)'; for (let i = 0; i < 26; i++) c.fillRect(0, (h * i) / 26, w, 1); box(c, 0, y, w, h * 0.06, '#173f52');
  for (let i = 0, x = w * 0.02; x < w * 0.95; i++) { const b = w * (0.018 + rnd(i * 3 + 1) * 0.03), t = h * (x < w * 0.3 ? 0.3 + rnd(i + 7) * 0.25 : 0.42 + rnd(i + 7) * 0.46), g = T[Math.floor(rnd(i * 5 + 2) * 5)]; box(c, x, y - t, b, t, g); if (rnd(i + 40) > 0.6) { c.beginPath(); c.moveTo(x, y - t); c.lineTo(x + b / 2, y - t - h * 0.09); c.lineTo(x + b, y - t); c.fillStyle = g; c.fill(); }
    c.fillStyle = 'rgba(236,240,238,0.8)'; const n = 3 + (i % 2), m = Math.max(2, Math.round(t / (h * 0.09))); if (i % 4 === 3) for (let q = 0; q < n; q++) c.fillRect(x + b * (0.14 + (q * 0.76) / n), y - t * 0.94, (b * 0.36) / n, t * 0.88); else for (let q = 0; q < n; q++) for (let r = 0; r < m; r++) c.fillRect(x + b * (0.14 + (q * 0.76) / n), y - t + (t * (r + 0.25)) / m, (b * 0.42) / n, (t * 0.42) / m); x += b * (rnd(i + 11) > 0.7 ? 1.35 : 1.04); }
  c.strokeStyle = '#c8453c'; c.lineWidth = h * 0.02; c.beginPath(); c.moveTo(w * 0.42, y - h * 0.1); c.quadraticCurveTo(w * 0.49, y - h * 0.36, w * 0.56, y - h * 0.1); c.stroke(); box(c, w * 0.4, y - h * 0.11, w * 0.18, h * 0.03, '#c8453c'); c.fillStyle = '#c8453c'; c.beginPath(); c.arc(w * 0.9, h * 0.2, h * 0.09, 0, 7); c.fill();
};

/** Clybourn Commons: dark brick with pale lines, tall shops under black awnings toward the parking lot; the wall to Magnolia is striped. */
export function commons(k: Kit) {
  const LINE = 0xcfc6b2, T = ['CHIPOTLE', 'NOODLES & COMPANY', 'MYEYEDR', 'PETCO', 'BLINDS GALLERY'];
  { const p = k.wall(-775.57, 297.87, -834.36, 241.49), D = p.draw, l = 81.4, n = 14, w = l / n; D.box(0.05, 5, 0, 0.14, 0.18, l, LINE, CUT, 'k'); D.box(-0.05, 6.25, 0, 0.5, 0.2, l + 0.2, LINE, 0, 'k'); for (let i = 0; i < n; i++) { const z = -l / 2 + (i + 0.5) * w; glass(p, z - w / 2 + 0.5, z + w / 2 - 0.5, 0.4, 2.8, 3, { seed: i, at: i % 2 ? z : undefined, lit: 0.85 }); glass(p, z - w / 2 + 0.5, z + w / 2 - 0.5, 3.4, 4.8, 3, { seed: i + 20, lit: 0.4 }); awning(p, z, w - 0.8, 2.75, 1.5, 0x1f2224); if (i % 3 === 1) p.board(6.4, 0.8, name(T[(i - 1) / 3], '#efece2'), 0.09, 5.55, z, { px: 60, cut: true }); } }
  { const p = k.wall(-834.36, 241.49, -849.52, 257.27), D = p.draw, l = 21.9; plate(p, -l / 2, l / 2, -0.4, 6.2, 0x5b4f47, B, 0.03); for (const y of [0.9, 1.3, 1.7, 2.1, 4.4, 5.6]) D.box(0.05, y, 0, 0.08, 0.16, l, LINE, CUT, 'k'); D.box(-0.05, 6.25, 0, 0.5, 0.2, l + 0.2, LINE, 0, 'k'); }
  // The backs, after street photos of 2023 and 2022: white toward the river, dark blocks with pale courses and a door for goods at Armitage, and along the walk a painted wall of 40 metres: a skyline in teal and red on white.
  { const p = k.wall(-849.52, 257.27, -800.1, 305), D = p.draw, l = 68.7; plate(p, -l / 2 + 15, l / 2, -0.4, 6.2, 0xdedbd2, CUT, 0.03); plate(p, -l / 2, -l / 2 + 15, -0.4, 6.2, 0x47463f, B, 0.03); for (const y of [0.9, 1.3, 1.7, 2.1, 4.4, 5.6]) D.box(0.05, y, -l / 2 + 7.5, 0.08, 0.16, 15, LINE, CUT, 'k'); D.box(-0.05, 6.25, 0, 0.5, 0.16, l, 0x8d877b, 0, 'k'); for (let i = 0; i < 6; i++) { const z = l / 2 - 5 - i * 8.6; D.box(0.06, 1.1, z, 0.1, 2.2, 1.05, 0x8c8a83, M.STEEL, 'kb'); D.box(0.16, 2.6, z, 0.2, 0.18, 0.3, 0xffe2a0, M.LAMP); } for (const z of [24, 6, -12]) D.box(0.12, 3.2, z, 0.14, 6, 0.14, 0xb9b6ad, 0, 'k'); }
  { const p = k.wall(-800.1, 305, -775.3, 304.5), D = p.draw, l = 24.8; plate(p, -l / 2, l / 2, -0.4, 6.2, 0x47463f, B, 0.03); for (const y of [0.5, 0.9, 1.3, 1.7, 2.1, 4.4, 5.6]) D.box(0.05, y, 0, 0.08, 0.16, l, LINE, CUT, 'k'); D.box(-0.05, 6.25, 0, 0.5, 0.2, l, LINE, 0, 'k'); D.box(0.12, 1.5, -6.5, 0.1, 3, 2.9, 0x9a8f78, M.CORRUGATED, 'kb'); for (const z of [6.2, 5.6, 5.2]) D.box(0.16, 2.9, z, 0.16, 5.8, 0.14, 0xa98e58, 0, 'k'); for (const [z, c] of [[1.6, 0x2b4a72], [-0.8, 0x2b4a72], [8.6, 0x4a6b4f]]) { D.box(1, 0.65, z, 1.1, 1.2, 1.9, c, M.STEEL, 'b'); D.box(1, 1.29, z, 1.16, 0.08, 1.96, 0x1f2326); p.block([[0.4, z - 1], [1.6, z - 1], [1.6, z + 1], [0.4, z + 1]], 0, 1.35); } }
  { const p = k.wall(-775.2, 310.1, -733.9, 308.7), D = p.draw, l = 41.3; D.box(-0.05, 6.25, 0, 0.5, 0.2, l, 0x9a968c, 0, 'k'); p.board(l - 0.1, 6.3, wallCity, 0.05, 3, 0, { px: 26 }); }
}

/** The restaurant beside the wedge: brick between piers of red stone, folding doors under high panes, benches of glass to the street. */
export function dining(k: Kit) {
  const p = k.wall(-1029.12, -6.91, -1045.92, -22.88), D = p.draw, l = 23.2, STONE = 0xa5674c, n = 4, w = l / n; D.box(0.08, 4.35, 0, 0.18, 0.5, l, 0xcfc4b0, CUT, 'k'); D.box(-0.05, 5.6, 0, 0.45, 0.16, l, 0xb9ab95, 0, 'k');
  for (let i = 0; i <= n; i++) { D.box(0.14, 2, Math.min(l / 2 - 0.45, Math.max(0.45 - l / 2, -l / 2 + i * w)), 0.34, 4.5, 0.9, STONE, CUT, 'kb'); if (i && i < n) D.box(0.42, 3, -l / 2 + i * w, 0.2, 0.7, 0.34, 0xffe0a8, M.LAMP); } for (let i = 0; i < n; i++) { const z = -l / 2 + (i + 0.5) * w; glass(p, z - w / 2 + 0.6, z + w / 2 - 0.6, 0.15, 2.5, 5, { seed: i, lit: 1, at: i === 0 ? z : undefined, bar: 0x4a332a }); D.box(0.1, 2.66, z, 0.2, 0.26, w - 1, STONE, CUT, 'k'); glass(p, z - w / 2 + 0.6, z + w / 2 - 0.6, 2.8, 4, 3, { seed: i + 7, lit: 0.3 }); } p.board(5, 0.6, name('KAPITAN', '#c99a35'), 0.08, 5, 0, { cut: true });
}
