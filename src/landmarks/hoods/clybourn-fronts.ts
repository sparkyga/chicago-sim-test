import { M } from '../../game/art';
import type { Kit } from '../exteriors/kit';
import { B, CUT, DARK, Front, STONE, W, type Drawn, type Edge } from './photo-kit';

/** Clybourn Avenue after street photos of 2019 to 2023 (Mapillary), front by front, from the crossing with Webster down to North Avenue. */
const NAVY = 0x1f2a4a, BLACK = 0x26282b, RED = 0x8a4639, DARKRED = 0x42292a;

/** 2187: a house of the 1890s, almost black brick, two oriels, a pointed hat on the left one; beside it a low corner shop, grey with blue awnings. */
const E2187: Edge = [-1149.4, -151.3, -1139.0, -140.9], E2191: Edge = [-1150.5, -156.3, -1148.2, -152.5];
function oriels(k: Kit) {
  const f = new Front(k, E2187); f.mass(6.6, 14.7, 0, 12.2, 11, 0x4a352e, B, { roof: 0x8b8984 }); f.sheet(0, 6.6, -0.4, 4.9, 0x8b8f98, CUT); f.bar(0, 6.6, 4.7, 4.95, 0.14, 0x6f737b); for (const u of [1.5, 3.4, 5.3]) { f.glass(u - 0.75, u + 0.75, 0.9, 2.6, 2); f.awn(u, 1.7, 2.6, 0.9, 0x23418f); } f.sign(3.4, 4.15, 5, 0.5, 'MATTRESSES', 0x2f3f8a);
  f.sheet(6.7, 14.6, 0, 4, BLACK, 0, 0.07); f.glass(7.1, 9.6, 0.6, 3, 2, { x: 0.09 }); f.glass(11.8, 14.2, 0.6, 3, 2, { x: 0.09 }); f.glass(9.8, 11.6, 0.2, 3, 2, { x: 0.09, door: 10.7 }); f.sign(10.7, 3.45, 1.8, 0.5, 'FURNITURE', 0xe9dcc8, 0x7a3a28); for (const u of [6.75, 14.55]) f.bar(u - 0.15, u + 0.15, 0, 4.2, 0.2, 0xb9aa94, CUT);
  f.bar(6.6, 14.7, 4, 4.3, 0.24, 0xc9b8a4, CUT); for (const [u, s] of [[8.6, 2.6], [12.7, 0]]) f.oriel(u, 2.7, 4.5, 11.5, DARKRED, [[5.4, 2.1], [8.7, 2.1]], { frame: 0xcfd6d9, trim: 0x523230, spire: s, roof: 0x4b2a24 });
  f.wins([10.65], 5.5, 0.7, 1.9, { frame: 0x3a2420, trim: 0x6d463a }); f.wins([10.65], 8.8, 0.7, 1.9, { frame: 0x3a2420, trim: 0x6d463a }); f.cornice(6.6, 14.7, 11.8, 0.5, 0.35, DARKRED, 0.7);
  const s = new Front(k, E2191); s.sheet(0, s.l, -0.4, 4.9, 0x8b8f98, CUT); s.glass(0.5, s.l - 0.5, 0.2, 2.7, 2, { door: s.l / 2 }); s.D.box(0.6, 4.2, 0, 1.9, 0.2, s.l + 1.6, 0x3b3d42);
}

/** 2205: a brick gable with an awning; 2203: a yellow bar of ribbed metal under a gable, a poster on its upper floor; the corner of Webster: a low brick house with a pale board all round. */
const E2205: Edge = [-1200.87, -199.96, -1195.09, -194.55], E2203: Edge = [-1195.09, -194.55, -1190.7, -190.5], EC1: Edge = [-1189.5, -191.1, -1188.0, -189.7], EC2: Edge = [-1188.0, -189.7, -1170.9, -189.9];
function bars(k: Kit) {
  { const f = new Front(k, E2205), l = f.l, c = 0x9c5a41; f.sheet(0, l, -0.4, 5.4, c, B); f.shape([[0, 5.4], [l / 2, 8], [l, 5.4]], 5.35, c, B); f.D.beam([0.12, 5.3, f.z(-0.2)], [0.12, 8.1, 0], 0.22, 0x2f2c2c); f.D.beam([0.12, 5.3, f.z(l + 0.2)], [0.12, 8.1, 0], 0.22, 0x2f2c2c);
    for (const s of [1, -1]) f.D.quad([0.25, 8.15, 0], [0.25, 5.3, s * (l / 2 + 0.2)], [-9, 5.3, s * (l / 2 + 0.2)], [-9, 8.15, 0], 0x3d3b3b, M.SHINGLE, true);
    f.wins([2, l / 2, l - 2], 4.2, 0.85, 1.6, { frame: DARK, trim: 0x8a4f3a }); f.glass(0.8, 2.6, 0.9, 2.5, 2); f.glass(3.4, 5.2, 0.9, 2.5, 2); f.way(6.8, 1, 2.4, 0x2a2b2d); f.awn(3.7, 6, 2.6, 1.3, 0x202225); f.sign(3.7, 3.05, 3.6, 0.5, 'RAW BAR', 0xe8e6e0, undefined, { x: 0.9 }); }
  { const f = new Front(k, E2203), l = f.l, Y = 0xd6bf8c; f.sheet(0, l, -0.4, 5.6, Y, M.CORRUGATED); f.shape([[0, 5.6], [l / 2, 8.3], [l, 5.6]], 5.55, Y, M.CORRUGATED); for (const s of [1, -1]) { f.D.beam([0.12, 5.5, s * (l / 2 + 0.15)], [0.12, 8.4, 0], 0.2, 0x4a3a34); f.D.quad([0.25, 8.45, 0], [0.25, 5.55, s * (l / 2 + 0.2)], [-12, 5.55, s * (l / 2 + 0.2)], [-12, 8.45, 0], 0x4a4242, M.SHINGLE, true); }
    for (const [a, b] of [[0.3, 1.8], [4.2, 5.7]]) f.glass(a, b, 0.15, 2.9, 1, { bar: NAVY }); f.sheet(2.1, 3.9, 0, 2.9, 0x1b1f2a, 0, 0.05); f.way(3, 1, 2.5, 0x2a3a63, NAVY); f.sign(3, 3.35, 2.8, 0.6, 'BECK’S', 0xe9e6dc, NAVY, { font: 'Georgia, serif' }); f.hang(0.25, 4.1, 1.7, 1, 'BECK’S', 0x23262b, 0x9fb2ba, { font: 'Georgia, serif' });
    f.sign(3.6, 5.7, 3.4, 2.4, 'BIG SMILES\nSMALL PRICES\nDENTIST', 0xd6e23a, 0x33223f); }
  for (const e of [EC1, EC2]) { const f = new Front(k, e), l = f.l, r = 0x8a5540; f.sheet(0, l, -0.4, 4.5, r, B); f.sheet(0, l, 2.95, 4.15, 0xe6dfc6, 0, 0.09); f.bar(0, l, 2.85, 2.97, 0.2, 0x3b3f35); f.bar(0, l, 4.15, 4.4, 0.28, 0x3b2f2a); if (l < 4) { f.way(l / 2, 1, 2.4, 0x33463c); continue; }
    for (let u = 1.7; u < 14; u += 3.1) { f.glass(u - 0.95, u + 0.95, 0.95, 2.6, 2); f.bar(u - 1.05, u + 1.05, 0.8, 0.95, 0.12, STONE, CUT); } f.sign(4.2, 3.55, 5, 0.9, 'POTBELLY', 0x2f4a35, undefined, { x: 0.12, font: 'Georgia, serif' }); f.sign(10.6, 3.55, 5.4, 0.6, 'SANDWICHES', 0x4a4034, undefined, { x: 0.12 }); }
}

/** 1980: a furniture house. Red brick at the crossing with a cut corner, high narrow panes, a black board over the doors, lamps on long arms; tan brick down the side street. */
const E1980: Edge = [-678.6, 333.3, -684.3, 327.7], E1980C: Edge = [-704.6, 360.3, -678.6, 333.3], E1980S: Edge = [-684.3, 327.7, -736.1, 329.8];
function arhaus(k: Kit) {
  { const f = new Front(k, E1980), l = f.l, H = 10.8; f.sheet(0, l, -0.4, H, RED, B); f.crest(0, l, H - 0.3, H + 0.5, RED); for (const u of [1.8, l / 2, l - 1.8]) f.glass(u - 0.5, u + 0.5, 4.7, 9.8, 1, { rows: 4 }); f.glass(1.4, l - 1.4, 0.15, 3.1, 4, { door: l / 2, lit: 1 }); f.bar(0.9, l - 0.9, 3.35, 4.25, 0.5, BLACK); f.sign(l / 2, 3.8, 5.6, 0.75, 'ARHAUS FURNITURE', 0xdcd8c8, undefined, { x: 0.55, font: 'Georgia, serif' }); f.bar(0, l, 4.45, 4.62, 0.1, 0x7a3c30, CUT); f.lamps([1, 2.6, l / 2, l - 2.6, l - 1], 9.9); }
  { const f = new Front(k, E1980C), l = f.l, n = 6, w = l / n; f.sheet(0, l, -0.4, 10.6, RED, B); f.crest(0, l, 10.4, 11.1, RED); f.bar(0, l, 4.35, 4.55, 0.1, 0xb98a76, CUT); for (let i = 0; i < n; i++) { const u = (i + 0.5) * w; for (const s of [-1.1, 1.1]) { f.glass(u + s - 0.75, u + s + 0.75, 4.8, 9.6, 1, { rows: 4 }); f.glass(u + s - 0.85, u + s + 0.85, 0.5, 3.6, 1); } f.bar(i * w - 0.2, i * w + 0.35, 0, 10.4, 0.18, 0x82402f, B); } f.lamps([3, 9, 15, 21, 27, 33].filter((u) => u < l), 9.8); }
  { const f = new Front(k, E1980S), l = f.l, T = 0x9f8968; f.sheet(0, l, -0.4, 9.6, T, B); f.bar(0, l, 9.4, 9.7, 0.2, STONE, CUT); f.bar(0, l, 4.3, 4.5, 0.12, STONE, CUT); for (let i = 0; i < 12; i++) { const u = 3.2 + i * 4.1; if (u > l - 1.5) break; f.wins([u - 0.85, u + 0.85], 5.6, 1, 2, { trim: STONE }); f.glass(u - 1.4, u + 1.4, 1, 3.4, 3); if (i % 3 === 0) f.hang(u + 2, 6.4, 0.75, 4.2, 'ARHAUS', 0xe5e1d4, BLACK, { tall: true, font: 'Georgia, serif' }); } }
}

/** 1930: a store house behind a light front of ribbed metal: two bands of large panes, blue lines, the last bays plain white. */
const E1930: Edge = [-541.08, 465.17, -608.99, 400.01];
function store1930(k: Kit) {
  const f = new Front(k, E1930), l = f.l, H = 9.3, RIB = 0xbfc4c4, BLUE = 0x2b56a0, w = 6.4, n = 11; f.sheet(0, l, -0.4, H, RIB, M.CORRUGATED); f.sheet(0, l, -0.4, 0.95, 0x85837d, CUT, 0.06); f.crest(0, n * w, H - 0.2, H + 0.35, RIB, M.CORRUGATED, BLUE);
  for (let i = 0; i < n; i++) { const a = i * w; f.glass(a + 1.1, a + w - 0.1, 1, 4, 3, { bar: 0xdfe3e4, lit: 0.6 }); f.glass(a + 1.1, a + w - 0.1, 5.9, 8.1, 3, { bar: 0x3b4a5a, lit: 0.4 }); f.bar(a - 0.02, a + 1, 0.95, H, 0.3, 0xcdd2d2, M.CORRUGATED); f.sheet(a + 1, a + 1.12, 0.95, H, BLUE, 0, 0.09); f.sheet(a + 1, a + w, 4.1, 4.2, BLUE, 0, 0.07); f.sheet(a + 1, a + w, 5.7, 5.8, BLUE, 0, 0.07); }
  { const a = n * w, d = l - a; f.mass(a, l, -0.4, H - 0.6, 6, 0xe4e6e5, CUT, { out: 0.14 }); for (let i = 0; i < 4; i++) { const u = a + (i + 0.5) * (d / 4); for (const [y, h] of [[1, 2.9], [5.2, 2.6]]) f.glass(u - 2.3, u + 2.3, y, y + h, 3, { x: 0.18, rows: 2, bar: 0xeceeee, door: y < 2 && i === 1 ? u : undefined }); } }
  f.bar(0.4, 5.2, 3.2, 4.4, 1.2, BLUE); f.sign(2.8, 3.8, 4.4, 0.8, 'SELF STORAGE', 0xf2f4f6, undefined, { x: 1.24 }); f.hang(0.4, 6.8, 1.3, 4.6, '1930', 0xf2f4f6, BLUE, { tall: true });
}

/** 1901 to 1927: four storeys of brown brick with even rows of sashes, red strips with the stairs of iron before them, a toothed band under the roof, shops in dark frames. */
const E1901: Edge = [-550.0, 428.4, -491.4, 484.6];
function brown(k: Kit) {
  const f = new Front(k, E1901), l = f.l, H = 15.9, BR = 0x776353, R = 0x6c4238; f.sheet(0, l, -0.4, H, BR, B); f.sheet(0, l, 0, 4, 0x2c2c2e, 0, 0.05); const S = [0, 21.6, 41.5, 60.5, l - 1.2]; for (const u of S) f.bar(u, u + 1.2, 0, H + 0.2, 0.22, R, B); for (const u of [15.4, 47.5]) f.bar(u, u + 4.2, 3.9, H, 0.1, R, B);
  f.bar(0, l, 14.6, 15.2, 0.16, R, B); for (let u = 0.8; u < l; u += 1.1) f.bar(u, u + 0.5, 14.1, 14.6, 0.14, R, B); f.bar(0, l, H - 0.1, H + 0.2, 0.3, 0x5a3228, CUT);
  for (const y of [5.1, 8.6, 11.9]) { for (let i = 0; i < 6; i++) f.wins([2.6 + i * 2.25], y, 1.15, 1.9, { trim: 0xa39c8d }); f.wins([17.5, 49.6], y, 1.2, 1.9, { trim: 0xa39c8d }); for (let i = 0; i < 6; i++) f.wins([24.4 + i * 2.9], y, 1.25, 2, { trim: 0xa39c8d }); for (let i = 0; i < 2; i++) f.wins([44 + i * 1.9], y, 1.2, 2, { trim: 0xa39c8d }); for (let i = 0; i < 3; i++) f.wins([53.5 + i * 2.3], y, 1.2, 2, { trim: 0xa39c8d }); for (let i = 0; i < 7; i++) f.wins([63.8 + i * 2.25].filter((u) => u < l - 2), y, 1.25, 2, { trim: 0xa39c8d }); }
  f.escape(17.5, 3.4, [4.9, 8.4, 11.7]); f.escape(49.6, 3.4, [4.9, 8.4, 11.7]);
  for (let i = 0; i < 19; i++) { const u = 2.4 + i * 4.1; if (u > l - 3) break; f.glass(u - 0.6, u + 2.6, 0.7, 3.1, 2, { x: 0.08, door: i % 4 === 2 ? u + 1 : undefined }); if (i < 4) f.sheet(u - 0.5, u + 2.5, 2.5, 3.3, 0x2a3aa0, 0, 0.18); } f.bar(0, l, 3.9, 4.15, 0.25, 0x3a3230); f.sign(30, 3.55, 12, 0.6, 'BERAGON', 0x4a62c0); f.hang(0.6, 5.2, 1.9, 1.5, 'BLUE\nTHE\nBACK', 0xe8ebf2, 0x1e2134);
}

/** 1863 to 1873: a white house with a chequered parapet, a navy tower with a picture, and the frame shop, navy with a roof painted across it in yellow. */
const E1871: Edge = [-444.0, 530.0, -422.4, 550.3], E1863: Edge = [-421.6, 551.3, -417.4, 555.6];
function frames(k: Kit) {
  const f = new Front(k, E1871), l = f.l, N = 0x2a2e40, WH = 0xdedad0, Y = 0xd9a21c, H = 7.9; f.sheet(0, 9.4, -0.4, H, WH, CUT); f.crest(0, 1.8, H - 0.3, H + 1.3, WH, CUT); f.crest(7.6, 9.4, H - 0.3, H + 1.3, WH, CUT); f.bar(0, 9.4, H - 0.6, H - 0.4, 0.2, WH, CUT);
  for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) f.D.box(-0.05, H + 0.2 + j * 0.45, f.z(2.05 + i * 0.485), 0.12, 0.45, 0.485, (i + j) % 2 ? 0x2a2b2d : 0xe9e6dc, CUT); f.bar(1.8, 7.6, H + 0.88, H + 1, 0.1, WH, CUT); f.wins([3, 4.7, 6.4], 4.8, 1.35, 1.7, { cols: 2, rows: 1, trim: WH }); f.bar(2, 7.4, 4.5, 4.7, 0.2, WH, CUT);
  for (const u of [1.3, 8.2]) { f.sheet(u - 0.75, u + 0.75, 2.7, 3.4, 0xb8a988, CUT, 0.06); f.way(u, 1, 2.6, 0x3a332f); } f.glass(2.8, 6.8, 0.4, 2.7, 3, { door: 4.8 }); f.awn(4.8, 4.2, 2.7, 1, BLACK); f.sign(4.8, 1.3, 3, 0.4, 'gallery 1871', 0xeae7dd, undefined, { x: 0.2 });
  f.mass(9.4, 14.6, -0.4, H + 1.2, 9, N, B, { roof: 0x8b8984 }); f.cornice(9.4, 14.6, H + 0.8, 0.5, 0.4, N, 0); f.sheet(10.5, 13.5, 3.6, 7.6, 0xd9dedb, 0, 0.08); const P = [0x3f6f5a, 0x8f9aa0, 0x4f7f9a, 0xb9c4b0, 0x2f3a3c, 0x9a6f8a]; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) f.sheet(10.62 + i * 0.95, 11.5 + i * 0.95, 3.7 + j * 0.97, 4.58 + j * 0.97, P[(i * 3 + j) % 6], 0, 0.1); f.glass(10.4, 13.6, 0.2, 2.6, 3, { x: 0.1, door: 12 });
  f.sheet(14.6, l, -0.4, H, N, B); f.crest(14.6, l, H - 0.2, H + 0.15, N, B, 0x3c4054); for (let u = 16.4; u < l - 1; u += 2.35) if (u < 20 || u > 26.5) f.wins([u], 4.9, 1.3, 1.5, { cols: 2, rows: 1, trim: N });
  f.shape([[18.6, 3.2], [22.4, 7.4], [24.4, 7.4], [28.2, 3.2]], 2.9, Y, 0, 0.08); f.wins([22.2, 24.6], 4.9, 1.2, 1.4, { cols: 2, rows: 1, trim: N }); for (const u of [18.9, 21.8, 25, 27.9]) f.bar(u - 0.16, u + 0.16, 0, 3, 0.16, Y); f.sign(23.4, 3.55, 8.4, 0.62, 'ARTISTS FRAME SERVICE', 0xe6e3da, undefined, { x: 0.14 }); for (const [a, b] of [[15, 18.6], [19.2, 21.5], [22.1, 24.7], [25.3, 27.6]]) f.glass(a, b, 0.5, 2.6, 2, { x: 0.09, door: a > 22 && a < 23 ? 23.4 : undefined }); f.hang(15, 5.6, 0.8, 2.8, 'FRAMING', DARK, Y, { tall: true });
  const e = new Front(k, E1863); e.sheet(0, e.l, -0.4, 7.2, 0x9a9b9c, CUT); e.crest(0, e.l, 7, 7.6, 0xc9cac8, CUT); e.glass(0.8, e.l - 0.8, 0.3, 2.8, 3, { door: 2 }); e.D.ball(0.08, 4.9, 0, 0.08, 1, 1.5, 9, BLACK); e.sign(e.l / 2, 4.9, 2.2, 0.6, 'WINE BAR', 0xe9e6dc, undefined, { x: 0.2 });
}

/** 1845 to 1861: a white and grey showroom, then red brick with black awnings, in the middle the entrance under a round gable. */
const E1845: Edge = [-416.2, 556.4, -344.7, 624.9];
function galleria(k: Kit) {
  const f = new Front(k, E1845), l = f.l, BR = 0x7d3d31, H = 5.4, AW = 0x25282b; f.sheet(0, 40, -0.4, H + 0.3, 0x8f9295, CUT); f.crest(0, 40, H, H + 0.8, 0x8f9295, CUT, 0x33363a); for (let i = 0; i < 7; i++) { const u = i * 6.5; f.D.box(0.18, 3.2, f.z(u + 0.6), 0.6, 7.2, 1, 0xe6e7e5, CUT, 'b'); if (i < 6) { f.sheet(u + 1.2, u + 6.5, 0, 3.4, 0x2a2c2f, 0, 0.05); f.glass(u + 1.5, u + 6.2, 0.4, 3.1, 2, { x: 0.08, lit: 1, door: i % 2 ? u + 2.6 : undefined }); if (i % 2 === 0) f.sign(u + 3.9, 4.6, 4, 0.8, 'NATUZZI', 0x4a4c50); } }
  f.sheet(40, l, -0.4, H + 0.3, BR, B); f.crest(40, 52, H, H + 0.5, BR, B); for (const u of [42.5, 47.5]) { f.glass(u - 1.9, u + 1.9, 0.6, 2.8, 3); f.awn(u, 4.4, 2.8, 1.2, AW); } f.bar(40, 52, 4.3, 4.45, 0.08, STONE, CUT);
  f.mass(52, 63, -0.4, 10.2, 8, BR, B, { out: 0.5 }); f.sheet(52, 63, 6.3, 9.6, 0xcdbfa6, CUT, 0.54); for (const u of [54.4, 57.5, 60.6]) f.D.box(0.56, 8, f.z(u), 0.1, 1.9, 1.7, 0x33404a, M.GLASS, 'k'); f.D.box(0.7, 6.2, f.z(57.5), 0.5, 0.3, 11.3, STONE, CUT); f.D.box(0.7, 9.75, f.z(57.5), 0.6, 0.4, 11.4, STONE, CUT); { const n = 8; for (let i = 0; i < n; i++) { const y = (t: number) => 9.9 + 1.9 * Math.sqrt(Math.max(0, 1 - t * t)), a = -1 + (2 * i) / n, b = a + 2 / n; f.D.quad([0.52, 9.9, f.z(57.5 + a * 5.5)], [0.52, 9.9, f.z(57.5 + b * 5.5)], [0.52, y(b), f.z(57.5 + b * 5.5)], [0.52, y(a), f.z(57.5 + a * 5.5)], BR, B, true); f.D.quad([0.6, y(a), f.z(57.5 + a * 5.5)], [0.6, y(b), f.z(57.5 + b * 5.5)], [0.1, y(b), f.z(57.5 + b * 5.5)], [0.1, y(a), f.z(57.5 + a * 5.5)], STONE, CUT, true); } }
  f.glass(54.6, 60.4, 0.15, 3.9, 4, { x: 0.56, rows: 2, door: 57.5, lit: 1 }); f.sign(57.5, 5.2, 7.6, 0.7, 'CLYBOURN GALLERIA', 0xe8dfcc, undefined, { x: 0.56, font: 'Georgia, serif' });
  for (const [u, t, c, bg] of [[66.8, 'HOT YOGA', 0xf2e6e2, 0xb3323a], [73.5, 'PREFERRED IMAGING', 0xe8e4da, undefined], [80.5, 'TRAIN MOMENT', 0xe8e4da, undefined]] as [number, string, number, number | undefined][]) { f.sign(u, 4.7, 4.6, 0.8, t, c, bg); f.glass(u - 2.4, u + 2.4, 0.5, 2.8, 3, { door: u }); f.awn(u, 5.4, 2.8, 1.2, AW); } f.bar(63, 84, 4, 4.12, 0.08, STONE, CUT); f.crest(76, 85, H + 0.2, H + 0.9, BR, B);
  f.crest(85, 94, H, H + 1.7, BR, B); f.bar(85, 94, 5.9, 6.1, 0.2, STONE, CUT); f.sign(89.5, 5.1, 6, 0.7, 'MANOR LINE', 0xe8e4da, undefined, { font: 'Georgia, serif' }); f.glass(86, 93, 0.5, 3, 4, { door: 89.5 }); f.awn(89.5, 7.6, 3, 1.2, AW); f.D.box(0.06, 1.6, f.z(96.5), 0.1, 3.2, 3.6, 0x3b3d40, M.CORRUGATED, 'kb'); f.sign(96.5, 4, 3.6, 0.6, 'PARKING', 0xf0ede4, 0x24508c);
}

/** 1801 to 1811: a long dark brown front of two storeys, the parapet in steps over the middle, one dark board from end to end. */
const E1801: Edge = [-306.0, 663.2, -284.4, 684.1];
function mattress(k: Kit) {
  const f = new Front(k, E1801), l = f.l, BR = 0x4d3e37, H = 8.1; f.sheet(0, l, -0.4, H, BR, B); f.crest(0, l, H - 0.3, H + 0.2, BR); const m = l / 2; f.crest(m - 5, m + 5, H, H + 0.8, BR); f.crest(m - 3, m + 3, H + 0.7, H + 1.4, BR); f.sheet(m - 0.9, m + 0.9, H + 0.35, H + 0.85, 0xd9d4c8, CUT, 0.08); for (let i = 0; i < 9; i++) f.wins([1.9 + i * 3.28], 5, i === 5 || i === 6 ? 2 : 1.1, 1.6, { cols: i === 5 || i === 6 ? 2 : 1, trim: 0x8a7a68, frame: 0x2d2a29 });
  f.bar(0, l, 3.4, 4.3, 0.25, 0x23262c); f.sign(m + 1, 3.85, 9, 0.75, 'SLEEP NUMBER', 0xeff1f4, undefined, { x: 0.27 }); for (let i = 0; i < 8; i++) { const w = l / 8, a = i * w; f.glass(a + 0.45, a + w - 0.45, 0.7, 3.2, 2, { door: i === 4 ? a + w / 2 : undefined, lit: 0.9 }); }
}

/** 1777 and 1781: a cottage of pale boards at the corner of Willow with a red awning, a low red brick shop round it, and next to it a grey brown house with an oriel. */
const E1781: Edge = [-256.2, 710.8, -239.4, 726.0], E1781W: Edge = [-256.8, 703.0, -256.2, 710.8];
function burritos(k: Kit) {
  const f = new Front(k, E1781), l = f.l, R = 0xa9563c; f.sheet(0, 14.6, -0.4, 4.5, R, B); f.crest(0, 14.6, 4.3, 4.7, R, B); f.glass(3.4, 8.2, 0.95, 2.9, 5); f.glass(9.8, 14, 0.95, 2.9, 4); f.way(9, 1, 2.5, 0x2b2c2e); f.glass(0.4, 2.9, 0.95, 2.6, 2); f.awn(1.6, 3.4, 2.6, 1, 0xb5302c); f.sign(5.6, 3.6, 4, 0.75, 'JAIMITOS', 0x2f8a55, undefined, { font: 'Georgia, serif' }); f.sign(10.6, 3.6, 4.6, 0.75, 'BURRITOS', 0xc8322c);
  f.D.box(-0.6, 6.3, f.z(8.6), 0.3, 2, 2.2, BLACK); for (const s of [0.8, -0.8]) f.D.box(-0.6, 5, f.z(8.6 + s), 0.12, 1, 0.12, DARK); f.p.board(2, 1.8, (c, a, b) => { c.fillStyle = '#eef0e6'; c.fillRect(0, 0, a, b); c.fillStyle = '#2f8a55'; c.font = `700 ${b * 0.3}px Georgia, serif`; c.textAlign = 'center'; c.fillText('TACOS', a / 2, b * 0.45); c.fillStyle = '#c8322c'; c.fillText('TORTAS', a / 2, b * 0.8, a * 0.9); }, -0.43, 6.3, f.z(8.6), { on: true, key: 'jai' });
  f.sheet(14.6, l, -0.4, 11.6, 0x6d6157, B, 0.05); f.oriel(18.6, 3.4, 4.6, 11, 0x5f6468, [[5.3, 2], [8.4, 2]], { trim: 0x74797c, frame: 0x2d3032, cols: 2, code: 0 }); f.cornice(14.6, l, 11.3, 0.6, 0.4, 0x565a5d, 0.8); f.wins([15.6], 5.4, 0.8, 1.9, { trim: STONE }); f.wins([15.6], 8.5, 0.8, 1.9, { trim: STONE }); f.sheet(14.8, l - 0.2, 0, 3.9, 0x2f7f86, 0, 0.07); f.glass(15.2, l - 1.8, 0.6, 2.9, 3, { x: 0.09 }); f.way(l - 1, 1, 2.5, 0x2b2c2e); f.sign(17.8, 3.4, 5, 0.6, 'JESSIE’S NAILS', 0xeef2f0, undefined, { x: 0.1 });
  const s = new Front(k, E1781W); s.sheet(0, s.l, -0.4, 4.4, R, B); s.sheet(0, s.l, 4.3, 7, 0xd8c9a4, W, 0.05); s.shape([[0, 7], [s.l / 2, 9.4], [s.l, 7]], 6.95, 0xd8c9a4, W, 0.05); for (const q of [1, -1]) s.D.quad([0.3, 9.6, 0], [0.3, 6.8, q * (s.l / 2 + 0.3)], [-9, 6.8, q * (s.l / 2 + 0.3)], [-9, 9.6, 0], 0x5a5552, M.SHINGLE, true); s.wins([2.4, 5.4], 5, 1, 1.6, { trim: 0xe9e4d6, frame: 0xe9e4d6 }); for (const u of [1.75, 3.05, 4.75, 6.05]) s.bar(u - 0.16, u + 0.16, 4.95, 6.7, 0.08, 0x7c3b3a); s.glass(1, s.l - 1, 0.95, 2.6, 4); s.awn(s.l / 2, s.l, 2.6, 1, 0xb5302c);
}

export const CLYBOURN: Drawn[] = [
  ['cf-oriels', 260, [E2187, E2191], oriels], ['cf-bars', 240, [E2205, E2203, EC1, EC2], bars], ['cf-arhaus', 260, [E1980, E1980C, E1980S], arhaus], ['cf-1930', 320, [E1930], store1930], ['cf-brown', 320, [E1901], brown], ['cf-frames', 260, [E1871, E1863], frames], ['cf-galleria', 320, [E1845], galleria], ['cf-mattress', 260, [E1801], mattress], ['cf-burritos', 240, [E1781, E1781W], burritos],
];
