import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { glaze } from '../exteriors/facade';
import { write, type Kit } from '../exteriors/kit';
import { B, CUT, parts, pole, sheet, strip, whole, walkIn } from './nearnorth-kit';
import { ironFence, playground } from './parts';

/** Wells Street between Division and Walton, and the corner of Division and Sedgwick, after street pictures of October 2022. */
const DARK = 0x26282b;

/** 1111 N Wells: concrete the colour of sand, glass three floors high and dark green between deep piers, a row of small windows on top. */
export function office(k: Kit) {
  const C = 0xbcae98, C2 = 0xa99c87, GL = 0x3b5a58, FR = 0x31473f, H = 21.4;
  whole(k, { ring: [[1301.6, 1925.7], [1301.8, 1934.4], [1304.1, 1934.2], [1304.4, 1949.3], [1306.4, 1949.2], [1306.5, 1954.2], [1333.9, 1953.7], [1333.3, 1931.1], [1326.6, 1931.2], [1326.1, 1909.7], [1303.4, 1910.3], [1303.6, 1925.6]], y: 5.35, h: H, wall: C, coping: C2, parapet: 0.8, roof: 0x9b968b }, (S, l, i) => {
    const L = l / 2; sheet(S, -L, L, -1, H, C, CUT); for (const [y, h, d] of [[5, 0.7, 0.34], [17, 0.6, 0.34], [H - 0.35, 0.7, 0.5]] as const) S.box(d / 2 - 0.1, y, 0, d + 0.1, h, l + d, C2, CUT, 'k'); if (l < 4.5) return;
    const n = Math.max(2, Math.round(l / 4.2)), w = l / n;
    for (const [j, z] of parts(-L, L, n).entries()) {
      const q = w - 1.5; glaze(S, 0.03, 0.5, 4.4, z - q / 2, z + q / 2, 3, 1, { glass: GL, bar: FR, lit: 0.6, seed: j + i, wide: 0.12 }); S.box(0.24, 2.4, z - w / 2, 0.6, 4.8, 1.15, C, CUT, 'k');
      if ((j === 0 || j === n - 1) && i !== 2 || i === 0) for (let f = 0; f < 3; f++) glaze(S, 0.03, 6.2 + f * 3.65, 8.5 + f * 3.65, z - q / 2 + 0.2, z + q / 2 - 0.2, 2, 1, { glass: GL, bar: FR, seed: j + f * 5, wide: 0.12 });
      else { glaze(S, 0.03, 6, 16.4, z - q / 2, z + q / 2, 3, 6, { glass: GL, bar: FR, lit: 0.35, seed: j * 3 + i, wide: 0.1 }); S.box(0.2, 11.2, z - w / 2, 0.5, 11.2, 0.9, C, CUT, 'k'); }
      strip(S, z, 18.2, q, 1.5, 2, { frame: FR, glass: GL, seed: j });
    }
    if (i === 2) { S.box(1.3, 4.1, 4.6, 2.6, 0.9, 5.4, C2, CUT); S.box(0.9, 0.3, -3.2, 1.3, 0.7, 4, 0xa79d8c, CUT, 'b'); S.box(0.9, 0.8, -3.2, 1.1, 0.5, 3.7, 0x4f7038, M.FOLIAGE); }
  });
}

/** 1145 N Wells, three floors of brown brick over two shops, and the closed store beside it at 1129, painted grey with a stripe of orange and plum. */
export function stores(k: Kit) {
  const BR = 0x7b6353, GREY = 0xd3d1cb;
  { const H = 10.6, { p } = whole(k, { ring: [[1300.4, 1803], [1301.65, 1846.4], [1332.2, 1845.5], [1330.9, 1802]], y: 5.4, h: H, wall: BR, coping: 0x2f3a38, parapet: 0.5, roof: 0x8f8a80 }, (S, l, i) => {
    const L = l / 2, n = Math.max(1, Math.round(l / 6.4)), w = l / n; sheet(S, -L, L, -1, H, BR, B); if (i === 1) return;
    for (const [j, z] of parts(-L, L, n).entries()) for (let f = 0; f < 3; f++) { const y = 0.5 + f * 3.3; if (!f) { if (i === 0) { S.box(0.1, 1.6, z - w / 2, 0.3, 4.3, 0.5, BR, B, 'b'); glaze(S, 0.05, 0.4, 2.7, z - w / 2 + 0.5, z + w / 2 - 1.7, 3, 1, { glass: 0x36464a, bar: DARK, lit: 0.85, seed: j, wide: 0.1 }); strip(S, z + w / 2 - 0.95, 0.1, 1, 2.6, 1, { frame: DARK, seed: j }); S.box(0.22, 3.3, z, 0.4, 0.8, w - 0.5, DARK, 0); } else strip(S, z, 0.8, 2, 1.7, 2, { frame: DARK, seed: j }); continue; } strip(S, z + (j % 2 ? 0.4 : -0.4), y + 0.6, j % 2 ? 2.9 : 1.5, 1.6, j % 2 ? 3 : 1, { frame: DARK, glass: 0x4a5a5e, seed: j * 3 + f }); sheet(S, z - 0.5, z + 0.5, y + 0.05, y + 0.42, 0x3a3532, M.PUNCHED, 0.04); }
  });
  for (const [j, t] of ['PLANT BASED DELI', 'BARBER', 'KEYS & SHOES', 'NOODLES'].entries()) p.board(4.6, 0.55, (c, W, h) => write(c, t, W / 2, h / 2, W * 0.96, h * 0.82, ['#8fd06a', '#f0ece0', '#e8c860', '#f0ece0'][j], { weight: 700 }), ...(() => { const [u, , v] = p.local(1301.2 + j * 0.003, 0, 1843.1 - j * 6.2); return [u - 0.36, 3.3, v] as const; })(), { a: Math.PI, px: 48, key: `ws${j}`, cut: true }); }
  whole(k, { ring: [[1301.65, 1846.4], [1302.9, 1890.7], [1333.6, 1889.8], [1332.2, 1845.5]], y: 5.4, h: 16.6, wall: GREY, coping: 0xb9b6ae, parapet: 0.6, roof: 0xc4c1b8 }, (S, l, i, p) => {
    const L = l / 2; sheet(S, -L, L, -1, 16.6, GREY, B); sheet(S, -L, L, 5.1, 5.5, 0xd58a5e, 0, 0.02); sheet(S, -L, L, 4.6, 5.1, 0x7c5a72, 0, 0.02); for (const y of [2.6, 8.4, 11.4, 14.4]) sheet(S, -L, L, y, y + 1.2, 0xc4c2bb, 0, 0.012); for (const z of parts(-L, L, Math.round(l / 7))) for (const y of [7.6, 10.6, 13.6]) sheet(S, z - 0.4, z + 0.4, y, y + 0.35, 0x4a4c4c, 0, 0.03);
    if (i !== 0) return; for (const z of parts(-L + 4, L - 8, 5)) { strip(S, z, 6.0, 1.9, 1.0, 2, { frame: DARK, seed: z }); } sheet(S, L - 7.4, L - 6, 0, 2.4, DARK, 0, 0.03); sheet(S, 3.4, 4.5, 0, 2.3, 0xb79a74, 0, 0.03);
    // The office at the south end, as the street camera saw it in 2022: a slope of orange cloth over wide panes.
    for (const z of [-15.5, -9.6]) walkIn(S, p, z - 2.7, z + 2.7, 3.2, 'office', z < -10 ? 1 : 2, { bar: 0x4a3a34, door: z < -10, slab: 0xe2803c }); S.quad([1.3, 3.75, 1.5], [1.3, 3.75, -19], [0.05, 4.7, -19], [0.05, 4.7, 1.5], 0xe2803c, 0, true); S.quad([1.3, 3.4, 1.5], [1.3, 3.4, -19], [1.3, 3.75, -19], [1.3, 3.75, 1.5], 0x7c4a72, 0, true);
    p.board(7, 0.33, (c, W, h) => { c.fillStyle = '#7c4a72'; c.fillRect(0, 0, W, h); write(c, 'STORAGE   BOXES   MOVING', W / 2, h * 0.52, W * 0.94, h * 0.78, '#fbf3e6', { weight: 700 }); }, 1.32, 3.575, -9, { px: 56, key: 'ps1129' });
  });
}

/** The corner shops of Old Town Square at Division and Sedgwick: red-brown brick on pale stone, green frames, a high hall under a slab of a roof that lifts toward the crossing. */
export function square(k: Kit) {
  const BR = 0x7f4a3e, ST = 0xd8cbb0, GR = 0x2f4a40, y = 5.35;
  const face = (S: Shape, l: number, H: number, big: boolean) => {
    const L = l / 2, n = Math.max(1, Math.round(l / 5.2)), w = l / n; sheet(S, -L, L, -1, H, BR, B); sheet(S, -L, L, -1, 0.6, ST, CUT, 0.04); sheet(S, -L, L, H - 0.7, H, ST, CUT, 0.03);
    for (const [j, z] of parts(-L, L, n).entries()) { strip(S, z, 0.7, 2.6, big ? 3.6 : 2.9, 2, { frame: GR, glass: 0x4d6a64, lit: 0.7, seed: j, rail: 0.7 }); S.box(0.1, big ? 4.6 : 3.85, z, 0.24, 0.35, 3.2, ST, CUT); if (big) for (const s of [1, -1]) { S.box(0.18, 2.4, z + s * (w / 2 - 0.35), 0.4, 5, 0.7, BR, B, 'b'); for (const e of [3.4, 3.9, 4.4, 4.9]) S.box(0.24, e, z + s * (w / 2 - 0.35), 0.52, 0.24, 0.95, ST, CUT); } }
  };
  whole(k, { ring: [[936, 1763.6], [936.2, 1784], [952.7, 1783.9], [952.5, 1763.5]], y, h: 5.4, wall: BR, coping: ST, parapet: 0.7, roof: 0xb9b5aa }, (S, l) => face(S, l, 5.4, false));
  const { p } = whole(k, { ring: [[921.2, 1763.8], [921.4, 1784.2], [936.2, 1784], [936, 1763.6]], y, h: 7.4, wall: BR, coping: ST, parapet: 0.1, roof: 0xb9b5aa }, (S, l) => face(S, l, 7.4, true));
  p.draw.quad([-9.4, 7.7, 12.2], [9.4, 8.9, 12.2], [9.4, 8.9, -12.2], [-9.4, 7.7, -12.2], 0xb9b5aa, 0); p.draw.quad([-9.4, 7.35, -12.2], [9.4, 8.55, -12.2], [9.4, 8.55, 12.2], [-9.4, 7.35, 12.2], 0xcfc3a6, 0);
  for (const s of [1, -1]) { const a = [-9.4, 7.35, s * 12.2], b = [9.4, 8.55, s * 12.2], c = [9.4, 8.9, s * 12.2], d = [-9.4, 7.7, s * 12.2]; if (s > 0) p.draw.quad(a, b, c, d, 0xe6e0d0, 0); else p.draw.quad(b, a, d, c, 0xe6e0d0, 0); }
  p.draw.quad([9.4, 8.55, 12.2], [9.4, 8.55, -12.2], [9.4, 8.9, -12.2], [9.4, 8.9, 12.2], 0xe6e0d0, 0); p.draw.quad([-9.4, 7.35, -12.2], [-9.4, 7.35, 12.2], [-9.4, 7.7, 12.2], [-9.4, 7.7, -12.2], 0xe6e0d0, 0);
  for (const s of [1, -1]) p.draw.quad([7.4, 7.3, s * 10.1], [7.4, 7.3, -s * 10.1], [7.4, 8.5, -s * 10.1], [7.4, 8.5, s * 10.1], 0x5d7a76, M.GLASS); p.block([[-9.4, -12.2], [9.4, -12.2], [9.4, 12.2], [-9.4, 12.2]], 7.6, 8.6);
}

/** The yard of the school toward Wells Street, made in 2020: green carpet, a red and yellow playground, a flag, a red letter board and black iron all around. */
export function yard(k: Kit) {
  const c = k.at(1312.6, 2030, 0), g = (x0: number, x1: number, z0: number, z1: number, col: number, lift: number) => { const D = c.draw, n = 4; for (let i = 0; i < n; i++) { const a = z0 + ((z1 - z0) * i) / n, b = z0 + ((z1 - z0) * (i + 1)) / n, u = (x: number, z: number) => c.under(x - 1312.6, z - 2030) + lift; D.quad([x0 - 1312.6, u(x0, b), b - 2030], [x1 - 1312.6, u(x1, b), b - 2030], [x1 - 1312.6, u(x1, a), a - 2030], [x0 - 1312.6, u(x0, a), a - 2030], col, 0); } };
  g(1307, 1318.6, 2021, 2040, 0x5f8a48, 0.04); g(1307, 1318.6, 2040, 2058, 0x8a5246, 0.045);
  // Letters on the fence: painted boards in four colours.
  for (let i = 0; i < 9; i++) { const p = k.at(1306.55, 2024 + i * 1.5, Math.PI), col = ['#d9822e', '#6f9a3a', '#c4b23a', '#3f7f8a'][i % 4]; p.board(1.1, 0.8, (q, W, h) => { q.fillStyle = col; q.fillRect(0, 0, W, h); q.fillStyle = '#f4efe0'; q.font = `800 ${h * 0.8}px Overpass, Arial, sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('BIENVENID'[i], W / 2, h * 0.56); }, 0.06, 0.95, 0, { px: 32, key: `yd${i}` }); }
  pole(k.at(1308.4, 2057.6, 0), 0, 0, 9.5);
  { const p = k.at(1309, 2061.5, Math.PI), S = p.draw, RED = 0xc23a2c; S.box(0, 1.3, 0, 0.7, 2.8, 0.8, RED, 0, 'b'); S.box(0, 3.4, 0, 0.6, 1.5, 3.4, RED, 0); p.bump(-0.35, 0.35, -0.4, 0.4, 0, 4.1); for (const s of [0, Math.PI]) p.board(3.1, 1.25, (q, W, h) => { q.fillStyle = '#c23a2c'; q.fillRect(0, 0, W, h); write(q, 'SALAZAR SCHOOL', W / 2, h * 0.2, W * 0.9, h * 0.24, '#f6e9c8', { weight: 800 }); q.fillStyle = '#efe9d8'; q.fillRect(W * 0.06, h * 0.38, W * 0.88, h * 0.52); write(q, 'WELCOME', W / 2, h * 0.52, W * 0.8, h * 0.2, '#33312e', { weight: 700 }); write(q, 'BIENVENIDOS', W / 2, h * 0.76, W * 0.8, h * 0.2, '#33312e', { weight: 700 }); }, s ? -0.31 : 0.31, 3.4, 0, { a: s, px: 56, key: 'salsign' }); }
  playground(k.at(1312.8, 2049, Math.PI / 2), { size: 2, w: 15, d: 10, tint: [0xc8372c, 0xc8372c, 0xe8b92c, 0xe8b92c], ground: false });
  ironFence(k, [[1318.8, 2019.5], [1306.4, 2019.8], [1306.6, 2063.6], [1318.6, 2063.4]], { h: 1.5, gates: [[1306.5, 2040.5], [1312, 2063.5]] });
}

