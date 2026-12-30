import { M } from '../../game/art';
import { awning, box, type Draw, type Kit } from '../exteriors/kit';
import { cornice, glaze, mine, volume } from '../exteriors/facade';
import type { XZ } from '../exteriors/roofs';
import { bars, gablet, garden, leaf, oriel, stair } from './broadway-fronts';
import { crest } from './broadway-streets';
import { plainArch } from './broadway-worship';
import { cornerTurret } from './parts';
import { win } from './broadway-win';
import { inside } from './northcenter-shops';

/** Broadway from Surf Street to Belmont Avenue and the houses round its corners, after the county's photos of 2008 and drawings of what was built since. */
const CUT = M.CONCRETE, B = M.BRICK, WOOD = M.BOARDS, HW = M.HEWN, INK = 0x24282a;

/** 615 to 625 Oakdale Avenue: rough yellow stone below, brick above, a hanging metal bay over the broad window and a wooden stair up to the door on the right. */
export function bayrow(k: Kit) {
  const st = 0xb9ab8a, H = 8.3, Y = 1.3; for (const [a, b, br, mt, wd, round] of [[[428.8, -1720.2], [421.7, -1720.1], 0x9a7b52, 0x5c3a30, 0x7c5a44, 0], [[421.7, -1720.1], [414.8, -1719.9], 0x8c4a44, 0x33383f, 0x2a2b2d, 1], [[414.8, -1719.9], [407.7, -1719.8], 0x8c4a44, 0x33383f, 0x2a2b2d, 1], [[407.7, -1719.8], [400.7, -1719.6], 0x8c4a44, 0x33383f, 0x2a2b2d, 1], [[400.7, -1719.6], [393.7, -1719.5], 0xa37a50, 0x232528, 0xb9a27c, 0], [[393.7, -1719.5], [386.9, -1719.3], 0x5f463a, 0x232528, 0x5b6066, 0]] as [XZ, XZ, number, number, number, number][]) {
    const p = k.wall(a[0], a[1], b[0], b[1]), D = p.draw, w = 7; D.box(0.06, 2.05, 0, 0.16, 5, w, st, HW, 'kb'); D.box(0, 6.4, 0, 0.08, 3.8, w, br, B, 'k'); D.box(0.12, 4.6, 0, 0.3, 0.2, w, 0xc9bd9f, CUT, 'k'); D.box(0.05, H - 0.35, 0, 0.3, 0.3, w, br, B, 'k'); for (let i = 0; i < 12; i++) D.box(0.16, H - 0.6, -3.2 + i * 0.58, 0.18, 0.22, 0.26, br, B, 'k');
    if (round) crest(D, H + 0.35, 0.4, 2.6, 0.9, br, 0xa86a60, true); for (const z of round ? [3.3, -3.3] : [3.2, 0, -3.2]) { D.box(0, H + 0.45, z, 0.5, 0.9, 0.62, br, B); D.box(0, H + 0.94, z, 0.6, 0.12, 0.74, 0xb58d80, CUT); }
    win(D, 0.14, 1.75, 1.35, 2.2, 2.3, { cols: 2, rows: 2, frame: mt, trim: 0xc9bd9f, head: 0.26 }); win(D, 0.14, 0.2, 1.35, 1.2, 0.6, { cols: 2, rows: 1, frame: mt, trim: st, sill: false }); win(D, 0.045, 5.3, -2, 1.1, 1.9, { cols: 1, rows: 2, frame: mt, trim: 0xc9bd9f });
    D.box(0.16, Y + 1.5, -2, 0.12, 3, 1.7, 0x3a332c, 0, 'kb'); leaf(D, 0.18, Y, -2, 1, 2.2, 0x5a3024, mt, 0.4); oriel(p, a, b, 2.15, 2.5, 4.65, 7.75, 1, mt, { d: 0.75, cap: mt, frame: mt });
    stair(p, { z: -2, w: 1.35, y: Y, d: 1.3, wide: 1.9, stone: wd, code: WOOD, iron: wd });
  }
  garden(k, [428.8, -1720.2], [386.9, -1719.3], { walks: [5.5, 12.5, 19.6, 26.6, 33.6, 40.5].map((x) => [x, 3.2]), seed: 12, hedge: true });
}
/** 610 and 612 Oakdale Avenue, 1885: two great arches of rough stone side by side, the doors in their shade, a broad black stair. */
export function twinarches(k: Kit) {
  const p = k.wall(424.9, -1742.6, 434.7, -1743.3), D = p.draw, st = 0xbdb8a8, lt = 0xcfcaba, Y = 1.3, x = 0.5; D.box(x / 2, 2.5, 0, x, 5.4, 6.1, st, HW, 'b'); D.box(x + 0.05, 5.15, 0, 0.2, 0.2, 6.3, lt, CUT, 'k');
  for (const [z, c] of [[1.5, 0x3a2620], [-1.5, 0x2b2522]] as const) { plainArch(D, x, Y, z, 2.35, 3.3, lt, { t: 0.4, glass: 0x141617 }); D.box(x + 0.03, Y + 1.15, z, 0.05, 2.3, 1.05, c, WOOD, 'kb'); D.box(x + 0.04, Y + 2.6, z, 0.05, 0.4, 1.05, 0x59645f, M.WINDOW, 'kb'); }
  p.bump(0, x, -3.05, 3.05, -0.4, 5.2); p.frame(x, 0, 0); stair(p, { w: 4.6, y: Y, d: 1.2, wide: 5.6, stone: 0x3a3c3e }); p.frame(); garden(k, [423.7, -1743.8], [435.8, -1744.4], { walks: [[6.1, 4]], seed: 14 });
}

/** The corner of Broadway and Oakdale: a red house of two floors with a round tower under a pointed roof, beside it a tan front with teeth. The low shops north of it are the map's. */
export function redcorner(k: Kit) {
  const rd = 0x8d3d2f, tn = 0xb59c74, H = 8.7, dk = 0x3a3432, g = k.at(455, -1747), D = g.draw, ring: XZ[] = [[443.2, -1740], [464.6, -1740.7], [465.75, -1741.6], [465.55, -1747.8], [443, -1747.6]], two: XZ[] = [[465.6, -1747.6], [465.4, -1753.8], [446, -1753.5], [446.2, -1747.4]];
  volume(g, mine(g, ring), 4.4, H, rd, B, { parapet: 0.3 }); volume(g, mine(g, two), 4.4, 7.4, tn, B, { parapet: 0.4 });
  { const p = k.wall(443.2, -1740, 464.6, -1740.7), S = p.draw; for (const z of [8.6, 5.4, 2.2, -1, -4.2, -7]) { win(S, 0.03, 5.2, z, 1, 1.9, { cols: 1, rows: 2, frame: dk, trim: 0xb9705c, head: 0.24 }); } cornice(S, 0.02, H - 0.2, 0.6, 20.4, 0.5, 0.6, dk, { step: 0.7, ends: 0 }); S.box(0.1, 4.45, 0, 0.3, 0.2, 21.4, 0xa85a48, CUT, 'k'); }
  { const p = k.wall(465.75, -1741.6, 465.55, -1747.8), S = p.draw; win(S, 0.03, 5.2, 0, 1, 1.9, { cols: 1, rows: 2, frame: dk, trim: 0xb9705c, head: 0.24 }); win(S, 0.03, 5.2, -2.1, 1, 1.9, { cols: 1, rows: 2, frame: dk, trim: 0xb9705c, head: 0.24 }); cornice(S, 0.02, H - 0.2, -0.5, 5.2, 0.5, 0.6, dk, { step: 0.7, ends: 0 }); S.box(-0.6, H + 0.7, -2.6, 1, 0.8, 1, dk); S.quad([-1.1, H + 1.1, -2.1], [-0.1, H + 1.1, -2.1], [-0.6, H + 2.1, -2.6], [-0.6, H + 2.1, -2.6], dk, M.SHINGLE); S.quad([-0.1, H + 1.1, -2.1], [-0.1, H + 1.1, -3.1], [-0.6, H + 2.1, -2.6], [-0.6, H + 2.1, -2.6], dk, M.SHINGLE); }
  { const p = k.wall(465.6, -1747.6, 465.4, -1753.8), S = p.draw; for (const z of [2.6, 0.9, -0.9, -2.6]) S.box(-0.15, 7.7, z, 0.4, 0.6, 0.9, tn, B, 'b'); win(S, 0.03, 5, 0, 1.9, 1.4, { cols: 2, rows: 1, frame: dk, trim: 0xcbb68f }); S.box(0.1, 4.45, 0, 0.3, 0.2, 6.2, 0xcbb68f, CUT, 'k'); }
  cornerTurret(k.at(465, -1741.3, -Math.PI / 4), { r: 1.5, y0: 4.6, y1: 9.7, floors: 1, top: 'cone', rise: 4.4, wall: rd, trim: 0xa85a48, roof: 0x5d4c45, finial: 'ball' }); void D;
}

/** 3019 to 3023 Broadway: three Victorian fronts under one steep slate roof, a pointed gable in the middle, bays of painted wood, a tavern with a porch below. */
export function tavern(k: Kit) {
  const br = 0x7f4634, tn = 0x55483d, sl = 0x3b3d42, H = 8.7, T = 11.5;
  for (const [a, b, at, gable] of [[[485.4, -1916.9], [485.5, -1911.3], 2.1, 0], [[485.5, -1911.3], [485.7, -1905.8], 3.3, 1], [[485.7, -1905.8], [485.8, -1900.8], 2.6, 0]] as [XZ, XZ, number, number][]) {
    const p = k.wall(a[0], a[1], b[0], b[1]), D = p.draw, w = Math.hypot(b[0] - a[0], b[1] - a[1]), z = w / 2 - at;
    D.quad([0.35, H, w / 2], [0.35, H, -w / 2], [-1.1, T, -w / 2], [-1.1, T, w / 2], sl, M.SHINGLE); D.quad([-1.1, T, w / 2], [-1.1, T, -w / 2], [-13, T, -w / 2], [-13, T, w / 2], 0x55524d, CUT); D.quad([-13, H - 0.3, -w / 2], [-13, H - 0.3, w / 2], [-13, T, w / 2], [-13, T, -w / 2], 0x8f7a68, B); for (const s of [1, -1]) { const q = [[0.35, H, (s * w) / 2], [-1.1, T, (s * w) / 2], [-13, T, (s * w) / 2], [-13, H, (s * w) / 2]]; if (s > 0) q.reverse(); D.quad(q[0], q[1], q[2], q[3], br, B); }
    D.box(0.2, H - 0.1, 0, 0.56, 0.34, w, tn, 0); for (let i = 0; i < 8; i++) D.box(0.24, H - 0.4, -w / 2 + (w * (i + 0.5)) / 8, 0.36, 0.26, 0.16, tn, 0, 'k');
    oriel(p, a, b, at, 2.3, 4.3, 7.7, 1, tn, { d: 0.8, cap: 0xb7a586, frame: 0x3a322c }); win(D, 0.03, 5, z + (z > 0 ? -2.05 : 2.05), 0.85, 1.9, { arch: true, cols: 1, rows: 2, frame: 0xd9d2c0, trim: 0xa86f58, surround: 0.14 });
    if (gable) { D.box(0.12, 9.7, z, 0.8, 2.2, 2.3, br, B, 'b'); gablet(D, 0.52, z, 2.4, 10.8, 12.5, 2.4, br, B, sl, tn, 0.22); for (const s of [0.5, -0.5]) win(D, 0.53, 9.1, z + s, 0.75, 1.5, { cols: 1, rows: 2, frame: 0xd9d2c0, trim: tn }); } else { D.box(-0.25, 10.1, z, 1.1, 1.9, 1.5, tn); win(D, 0.31, 9.35, z, 1.05, 1.45, { cols: 1, rows: 2, frame: 0xd9d2c0, trim: tn, head: 0.16 }); D.box(-0.25, 11.12, z, 1.3, 0.16, 1.8, sl); }
  }
  const p = k.wall(485.4, -1916.9, 485.8, -1900.8), D = p.draw; D.box(0.75, 3.7, 2.5, 1.5, 0.2, 9, 0x4a4038); D.quad([1.6, 3.8, 7.1], [1.6, 3.8, -2.1], [0.05, 4.35, -2.1], [0.05, 4.35, 7.1], 0x55463c, M.SHINGLE); for (const z of [6.8, 3.9, 1, -1.8]) { D.box(1.4, 1.8, z, 0.14, 3.6, 0.14, 0x2d2a27, 0, 'tb'); p.post(1.4, z, 0.1, -0.2, 3.6); } p.bump(0, 1.5, -2.1, 7, 3.6, 3.9);
  D.box(0.1, 1.2, 2.5, 0.12, 2.3, 8.6, 0x24463a, WOOD, 'kb'); for (const z of [6, 3.6, 0]) win(D, 0.18, 1.1, z, 1.5, 1.6, { cols: 2, rows: 1, frame: 0x24463a, trim: 0x24463a, lit: true }); leaf(D, 0.14, 0.1, 1.9, 1, 2.2, 0x5a2a22, 0x24463a, 0.3); plainArch(D, 0.05, 1, -5.4, 2.4, 2.1, 0xa86f58, { t: 0.22 });
}
/** Porches between two bays: floors on brick piers up to the roof, a rail on each, an arched or plain door below. */
function veranda(k: Kit, a: XZ, b: XZ, o: { y0: number; step: number; n: number; d: number; pier: number; rail: number; trim: number; stone?: boolean; top: number }) {
  const p = k.wall(a[0], a[1], b[0], b[1]), D = p.draw, w = Math.hypot(b[0] - a[0], b[1] - a[1]) - 0.1, { y0, step, n, d, pier, rail, trim, stone, top } = o;
  for (let i = 0; i < n; i++) { const y = y0 + i * step; p.floor(0, -w / 2, d, w / 2, y, 0x8a8478, WOOD, 0.2); D.box(d - 0.06, y - 0.2, 0, 0.2, 0.42, w, trim, stone ? CUT : 0); if (stone) { D.box(d - 0.12, y + 0.85, 0, 0.26, 0.14, w, trim, CUT); for (let j = 0; j < 14; j++) D.box(d - 0.12, y + 0.42, -w / 2 + (w * (j + 0.5)) / 14, 0.12, 0.76, 0.14, trim, CUT, 'tb'); p.fence(d - 0.1, -w / 2, d - 0.1, w / 2, y, y + 0.95); } else { bars(D, [d - 0.08, y, w / 2], [d - 0.08, y, -w / 2], 0.95, rail); p.fence(d - 0.1, -w / 2, d - 0.1, w / 2, y, y + 0.95); } for (const z of [w * 0.28, -w * 0.28]) win(D, 0.03, y + 0.1, z, 1.2, 2.2, { cols: 2, rows: 1, frame: INK, trim, sill: false }); }
  const hi = y0 + n * step - 0.35; for (const z of [w / 2 - 0.24, w * 0.17, -w * 0.17, -w / 2 + 0.24]) { D.box(d - 0.24, (y0 + hi) / 2, z, 0.46, hi - y0, 0.46, pier, B, 'tb'); D.box(d - 0.24, y0 / 2, z, 0.5, y0 + 0.4, 0.5, 0xb9b1a0, HW, 'tb'); p.post(d - 0.24, z, 0.25, -0.3, y0); }
  D.box(d / 2, hi + 0.2, 0, d + 0.3, 0.42, w + 0.1, trim, stone ? CUT : 0); D.box(d / 2 + 0.05, hi + 0.5, 0, d + 0.6, 0.18, w + 0.3, trim, stone ? CUT : 0); p.bump(0, d + 0.2, -w / 2, w / 2, hi, top); return { p, D, w };
}
/** 545 Belmont Avenue and 544 Wellington Avenue: apartment houses with a stack of porches in the middle. */
export function veranda545(k: Kit) {
  { const { p, D } = veranda(k, [515.5, -2215.4], [523.4, -2215.4], { y0: 4.4, step: 3.35, n: 2, d: 1.7, pier: 0x7f4b37, rail: 0x55626e, trim: 0x6d7f8e, top: 11.8 }); D.box(0.25, 2, 0, 0.5, 4.2, 2.8, 0x7f4b37, B, 'kb'); plainArch(D, 0.5, 0.8, 0, 1.7, 3, 0xc3b698, { t: 0.3 }); D.box(0.58, 1.9, 0, 0.06, 2.2, 1.3, 0x6a4a30, WOOD, 'kb'); stair(p, { w: 1.9, y: 0.8, d: 1.8, stone: 0xb0a897 }); }
  garden(k, [512.1, -2216], [527.3, -2215.9], { walks: [[7.4, 3.2]], seed: 22 });
}
export function veranda544(k: Kit) {
  { const { p, D } = veranda(k, [519.3, -1855.9], [526.6, -1856], { y0: 4.3, step: 3.4, n: 2, d: 1.7, pier: 0x98573a, rail: 0xc9bda3, trim: 0xc9bda3, stone: true, top: 11.6 }); leaf(D, 0.05, 1.2, 0, 1.3, 2.3, 0x5a3826, 0xc9bda3, 0.4); stair(p, { w: 2.1, y: 1.2, d: 1.9, wide: 6.6, stone: 0xc2b69d }); garden(k, [515.7, -1854.4], [530.5, -1854.4], { walks: [[7.2, 4.1]], seed: 21, hedge: true }); }
}

/** The Medallion, 3115 to 3121 Broadway: five floors of a garage of 1928 and two more on top. Brown stone below, pale panels above, dark discs between the tall windows, a frieze under the top floor. */
export function medallion(k: Kit) {
  const [ax, az, bx, bz] = [478.9, -2037, 480, -2002.2], p = k.wall(ax, az, bx, bz), D = p.draw, w = 34.8, pl = 0xd3d0c8, bn = 0x6b554c, ink = 0x23272a, y7 = 22.4, n = 10, bw = 2.72, gl = 0x38444c, Z = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * bw);
  D.box(0.02, 14.9, 0, 0.3, 15.2, w, pl, CUT, 'b'); D.box(0.04, 3.4, 0, 0.36, 7.8, w + 0.02, bn, CUT, 'b'); D.box(0.2, 7.35, 0, 0.36, 0.24, w + 0.1, 0x7a645a, CUT); D.box(0.16, y7 + 0.1, 0, 0.4, 0.24, w + 0.1, pl, CUT);
  const glass = (y: number, h: number, z: number, ww: number, r: number, lit = false) => { D.quad([0.24, y, z + ww / 2], [0.24, y, z - ww / 2], [0.24, y + h, z - ww / 2], [0.24, y + h, z + ww / 2], gl, lit ? M.WINDOW : M.GLASS); for (const s of [ww / 2, -ww / 2, -ww * 0.18]) D.box(0.26, y + h / 2, z + s, 0.06, h, 0.07, ink, 0, 'ktb'); for (let i = 0; i <= r; i++) D.box(0.26, y + (h * i) / r, z, 0.06, 0.07, ww, ink, 0, 'k'); };
  Z.forEach((z, i) => {
    glass(4.7, 1.9, z, 1.65, 1, i % 4 === 1); for (const f of [0, 1, 2]) glass(7.8 + f * 2.95, 2.45, z, 1.75, 1, (i * 3 + f * 5) % 7 < 2); for (const f of [0, 1]) { const y = 10.5 + f * 2.95; D.box(0.21, y, z, 0.1, 0.52, 1.75, 0x3a3f42, 0, 'k'); D.tube([[0.24, y, z], [0.32, y, z]], [0.22, 0.22], 8, 0xa9b0b0, 0); D.tube([[0.3, y, z], [0.34, y, z]], [0.12, 0.12], 6, 0x54595b, 0); }
    glass(16.75, 1.6, z, 1.75, 1, i % 5 === 2); glass(19.7, 2.1, z, 1.75, 1, i % 3 === 0); for (const s of [1]) D.box(0.17, 16.4, z + s * 0, 0.1, 0.16, 1.9, 0xbdbab1, CUT, 'k');
    if (i % 3 !== 2 || i === 8) { D.quad([0.24, 0.3, z + 1.15], [0.24, 0.3, z - 1.15], [0.24, 3.4, z - 1.15], [0.24, 3.4, z + 1.15], 0x2b3337, M.WINDOW); for (const s of [1.15, 0, -1.15]) D.box(0.27, 1.85, z + s, 0.08, 3.1, 0.08, ink, 0, 'ktb'); D.box(0.27, 0.2, z, 0.12, 0.4, 2.4, bn, CUT, 'k'); inside(p, i < 3 ? 'cafe' : i < 6 ? 'clothes' : 'art', 0.25, 0.42, 3.36, z - 1.12, z + 1.12, i % 3); } else { D.box(0.23, 1.8, z, 0.06, 3.2, 2.3, 0x8b9092, 0, 'kb'); for (let e = 1; e < 11; e++) D.box(0.265, 0.25 + e * 0.29, z, 0.02, 0.04, 2.3, 0x6c7274, 0, 'k'); }
  });
  for (const s of [1, -1]) for (const y of [8.2, 13, 17.2, 19.8]) { D.box(0.23, y + 1, s * (w / 2 - 1.75), 0.06, 2, 0.75, gl, M.GLASS, 'k'); D.box(0.25, y + 1, s * (w / 2 - 1.75), 0.05, 2, 0.05, ink, 0, 'k'); }
  D.box(0.22, 18.9, 0, 0.3, 0.7, w + 0.06, 0xbab6ab, CUT, 'k'); for (let i = 0; i < 44; i++) D.box(0.4, 18.9, -w / 2 + (w * (i + 0.5)) / 44, 0.06, 0.4, i % 2 ? 0.3 : 0.5, i % 2 ? 0x8d897f : 0xcfccc2, 0, 'k'); D.box(0.26, 19.3, 0, 0.44, 0.12, w + 0.1, 0xc4c0b5, CUT);
  // The two floors on top: the front block reaches twelve metres back, terraces with rails behind it.
  const g = k.at(500, -2020), up: XZ[] = [[479, -2036.95], [480.05, -2002.25], [492, -2002.4], [491, -2036.95]], mid: XZ[] = [[491.6, -2030], [492, -2010], [513, -2010.6], [512.4, -2030.4]]; volume(g, mine(g, up), 15.3, y7, pl, CUT, { parapet: 0.3 }); volume(g, mine(g, mid), 15.3, 21.4, 0xc4c2ba, CUT, { parapet: 0.2 }); const r = mine(g, up); for (let y = 16.2; y < 22; y += 1.1) for (const [i, j] of [[1, 2], [3, 0]]) { const a = r[i], b = r[j]; g.draw.beam([a[0], y, a[1]], [b[0], y, b[1]], 0.1, 0xb4b1a8); }
}
/** No. 508, 508 Diversey Parkway, 2018: eight floors of glass and pale stone that stand a little out over a smooth foot of three, deep balconies at the corners, a glass roof over the door. */
export function no508(k: Kit) {
  const g = k.at(671, -1461), foot: XZ[] = [[660.25, -1438.2], [659.1, -1483.1], [681.7, -1483.6], [682.8, -1438.7]], pc = 0xc4bfb3, st = 0xd2cdc0, ink = 0x2b2f32, H1 = 11.4, H2 = 34.2;
  volume(g, mine(g, foot).reverse(), -0.3, H1, pc, CUT); const top: XZ[] = [[660.4, -1437.4], [659, -1484.3], [681.6, -1484.8], [682.6, -1437.9]]; volume(g, mine(g, top).reverse(), H1, H2, st, CUT, { parapet: 0.9 }); volume(g, mine(g, [[666, -1450], [665.6, -1472], [676, -1472.3], [676.4, -1450.2]] as XZ[]).reverse(), H2 - 0.2, 38.8, 0xb9b4a8, CUT);
  const floors = 8, h = (H2 - H1 - 0.7) / floors, face = (a: XZ, b: XZ, l: number, glassy: number[][]) => { const p = k.wall(a[0], a[1], b[0], b[1]), D = p.draw; for (const [z0, z1] of glassy) glaze(D, 0.05, H1 + 0.35, H2 - 0.4, z0, z1, Math.max(1, Math.round((z1 - z0) / 1.35)), floors * 2, { glass: 0x3a4852, bar: ink, lit: 0.35, seed: Math.round(z0 * 3 + l) }); for (let i = 0; i <= floors; i++) D.box(0.12, H1 + 0.3 + i * h, 0, 0.24, 0.3, l, st, CUT, 'k'); return p; };
  // The street front, after a photo of 2024: a frame of pale stone with three dark openings two storeys high, above it three boxes of dark metal and glass that stand out.
  { const p = face([660.4, -1437.4], [682.6, -1437.9], 22.2, []), D = p.draw; for (const z of [-7.3, 0, 7.3]) { D.box(0.5, (H1 + H2) / 2 - 0.2, z, 1.1, H2 - H1 - 0.6, 5.9, ink, 0, 'k'); glaze(D, 1.07, H1 + 0.3, H2 - 0.7, z - 2.75, z + 2.75, 4, floors * 2, { glass: 0x5d7383, bar: ink, lit: 0.35, seed: Math.round(z + 20) }); for (const s of [1, -1]) D.quad([0.1, H1 + 0.3, z + s * 2.97], [1.05, H1 + 0.3, z + s * 2.97], [1.05, H2 - 0.7, z + s * 2.97], [0.1, H2 - 0.7, z + s * 2.97], 0x3d4c57, M.GLASS, true); } for (const z of [-10.65, -3.65, 3.65, 10.65]) glaze(D, 0.06, H1 + 0.35, H2 - 0.4, z - 0.5, z + 0.5, 1, floors * 2, { glass: 0x3a4852, bar: ink, lit: 0.3, seed: z }); }
  { const p = k.wall(660.25, -1438.2, 682.8, -1438.7), D = p.draw; D.box(0.1, H1 - 1.5, 0, 0.26, 3, 22.5, pc, CUT, 'k'); for (const z of [-10.75, -3.65, 3.65, 10.75]) D.box(0.12, 4.2, z, 0.3, 8.6, 1.1, pc, CUT, 'kb'); for (const z of [-7.2, 0, 7.2]) { glaze(D, 0.05, 4.4, H1 - 3.1, z - 3, z + 3, 3, 1, { glass: 0x1f2428, bar: ink, lit: 0, seed: 2 }); glaze(D, 0.05, 0.2, 3.7, z - 3, z + 3, 4, 1, { glass: 0x35424a, bar: ink, lit: 0.8, seed: Math.round(z + 9) }); D.box(0.1, 4.05, z, 0.16, 0.7, 6, 0x24272a, 0, 'k'); for (let i = 0; i < 4; i++) inside(p, z < 0 ? 'plants' : z ? 'art' : 'cafe', 0.075, 0.25, 3.6, z - 2.95 + i * 1.5, z - 1.55 + i * 1.5, i % 3); } leaf(D, 0.09, 0.05, 9.1, 1.7, 2.6, 0x3b454b, ink, 0.6); D.box(0.9, 4, 7.2, 1.7, 0.12, 6, 0x2f3437); p.bump(0, 1.7, 4.2, 10.2, 3.9, 4.1); }
  face([681.6, -1484.8], [659, -1484.3], 22.6, [[-10.8, -4], [4, 10.8]]); face([682.6, -1437.9], [681.6, -1484.8], 46.9, [[-21.5, -14], [14, 21.5]]); face([659, -1484.3], [660.4, -1437.4], 46.9, [[-20, -14.5], [14.5, 20]]);
}

const tiles: Draw = (c, w, h) => { box(c, 0, 0, w, h, '#d9ceb6'); c.strokeStyle = '#5f8fb0'; c.lineWidth = h * 0.05; const n = Math.max(2, Math.round(w / h / 1.6)); for (let i = 0; i < n; i++) { const a = (w * (i + 0.06)) / n, l = (w * 0.88) / n; c.strokeRect(a, h * 0.2, l, h * 0.6); c.strokeRect(a + l * 0.4, h * 0.34, l * 0.2, h * 0.32); } };
/** The low shops on the corners of Broadway: blue awnings at Wellington, cream tile with blue lines and awnings of red cloth at Barry, small urns at Briar. */
export function shops3000(k: Kit) {
  { const p = k.wall(464, -1842.7, 463.1, -1874), D = p.draw; D.box(0.1, 3.75, 0, 0.28, 1.7, 31.3, 0x9c8560, M.BOARDS, 'kb'); for (const [z, w] of [[4.7, 2.4], [-3.3, 2.8], [14.5, 2.2], [-13.2, 4.6]]) D.box(0.1, 1.45, z, 0.26, 3, w, 0x9c8560, M.BOARDS, 'kb'); for (const [z, w] of [[9.1, 6], [0.9, 5.3], [-7.5, 6]]) awning(p, z, w, 2.95, 1.3, 0x2563a8); const q = k.wall(436.4, -1842, 464, -1842.7), S = q.draw; S.box(0.1, 3.75, -9.8, 0.28, 1.7, 8, 0x9c8560, M.BOARDS, 'kb'); awning(q, -11.3, 4, 3.15, 1.3, 0x2f5fb0); }
}
export function shops3042(k: Kit) {
  for (const [a, b, l] of [[[460.9, -1960], [460.5, -1977], 17], [[459, -1978.3], [434.7, -1977.7], 24.3]] as [XZ, XZ, number][]) { const p = k.wall(a[0], a[1], b[0], b[1]), D = p.draw; D.box(0.06, 4, 0, 0.2, 1.3, l, 0xd9ceb6, CUT, 'k'); p.board(l - 0.3, 0.95, tiles, 0.18, 4.05, 0, { px: 40, on: true }); D.box(0.05, 4.72, 0, 0.34, 0.18, l, 0xe2d8c2, CUT); for (let z = -l / 2 + 0.3; z <= l / 2; z += (l - 0.6) / Math.round(l / 4.2)) D.box(0.08, 1.7, z, 0.24, 3.4, 0.5, 0xd9ceb6, CUT, 'tb'); }
  { const p = k.wall(460.5, -1977, 459, -1978.3), D = p.draw; D.box(0, 4.2, 0, 0.4, 1.7, 1.9, 0xd9ceb6, CUT); D.ball(0.2, 5.4, 0, 0.16, 0.5, 0.7, 8, 0xb8964a, CUT); }
}
export function shops555(k: Kit) {
  { const p = k.wall(480.8, -1951, 481.7, -1920.8), D = p.draw; D.box(0.08, 3.9, 9.6, 0.4, 2.2, 11, 0xdedad0, CUT, 'k'); D.box(0.08, 5.05, 9.6, 0.5, 0.2, 11.2, 0xe8e5dc, CUT); for (const z of [12.6, 6.4]) awning(p, z, 3.4, 3, 1.2, 0xb52a2c, 0xe9e5da); for (const z of [0.5, -5, -10.5]) awning(p, z, 3.6, 3, 1.1, 0xb52a2c); const q = k.wall(511.3, -1951.8, 480.8, -1951), S = q.draw; S.box(0.08, 3.9, -10.4, 0.4, 2.2, 9.8, 0xdedad0, CUT, 'k'); S.box(0.08, 5.05, -10.4, 0.5, 0.2, 10, 0xe8e5dc, CUT); for (const z of [-12.6, -7.2]) awning(q, z, 3.6, 3, 1.2, 0xb52a2c, 0xe9e5da); }
}
export function shops3139(k: Kit) {
  { const p = k.wall(477.2, -2123.7, 478, -2086.8), D = p.draw, cr = 0xd3c8ad; D.box(0.06, 4.55, 0, 0.3, 0.9, 36.9, cr, CUT, 'k'); D.box(0.08, 5.02, 0, 0.44, 0.16, 37, 0xe0d6bf, CUT); for (let i = 0; i < 9; i++) { const z = -17.8 + i * 4.45; D.box(0.08, 5.25, z, 0.34, 0.5, 0.5, cr, CUT); D.ball(0.08, 5.7, z, 0.2, 0.3, 0.2, 6, cr, CUT); D.box(0.1, 2.2, z, 0.24, 4.4, 0.5, cr, CUT, 'tb'); } D.box(0.06, 5.6, -16.9, 0.4, 1.1, 3, cr, CUT); for (const [z, c] of [[15.6, 0x4a4d50], [11.2, 0x2c3a63], [6.7, 0x4a4d50], [-2.2, 0x6a2f2c], [-11, 0x2c3a63], [-15.5, 0x2c3a63]] as const) awning(p, z, 3.7, 3.2, 1.2, c); }
}
export function shops3155(k: Kit) {
  { const p = k.wall(476, -2166, 476.6, -2137.9), D = p.draw, wh = 0xdcdedf; crest(D, 11.6, 0, 5.4, 0.9, wh, 0xe6e6e2, false); for (const z of [2.2, 0, -2.2]) D.ball(0.2, 11.7, z, 0.12, 0.32, 0.5, 6, 0xe6e6e2, CUT); D.box(0.1, 3.95, 0, 0.24, 0.3, 28, wh, CUT, 'k'); for (const z of [3.2, -3.2]) D.box(0.08, 7.8, z, 0.16, 7.4, 0.4, wh, B, 'k'); }
}
