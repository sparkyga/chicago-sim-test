import { M } from '../../game/art';
import { label, write, box, railing, type Kit, type Place } from '../exteriors/kit';
import { win } from './broadway-win';
import { pitched, type XZ } from '../exteriors/roofs';
import { mine, volume } from '../exteriors/facade';
import { pave, plain } from '../exteriors/townhouses';
import { gardenwall } from './broadway-barry';
import { inside } from './northcenter-shops';
import { leaf, reach } from './broadway-fronts';
import { dormer, hipped } from './broadway-houses';

/** More of Lakeview East after photos: a mansion on Wellington Avenue, a preschool and a corner block on Diversey Parkway, the grocery on Broadway, the Sheridan Surf. */
const CUT = M.CONCRETE, B = M.BRICK, G = M.GLOSS, LEAF = M.FOLIAGE, IRON = 0x1f2224;

/** The Delano house of 1900 (W. A. Otis), 510 W Wellington: red-brown brick, a porch on eight columns with the name over it, round bays with balustrades on both sides, a hipped roof with green dormers. */
export function delano(k: Kit) {
  const p = k.wall(606.3, -1860.7, 628.5, -1861.4), D = p.draw, st = 0xcfc6b0, br = 0x84503f, gr = 0x24483a, w = 22.2, H = 10.5;
  D.box(0.24, H - 0.12, 0, 0.8, 0.34, w + 0.6, st, CUT); D.box(0.14, H - 0.62, 0, 0.34, 0.3, w + 0.2, st, CUT, 'k'); for (let i = 0; i < 34; i++) D.box(0.36, H - 0.4, -w / 2 + (w * (i + 0.5)) / 34, 0.42, 0.2, 0.3, st, CUT, 'k'); D.box(0.08, 4.25, 0, 0.22, 0.24, w, st, CUT, 'k');
  const urn = (x: number, z: number, y: number) => { D.cyl(x, z, y, y + 0.12, 0.09, 0.05, 6, st, CUT); D.cyl(x, z, y + 0.12, y + 0.4, 0.05, 0.11, 6, st, CUT, false); D.cyl(x, z, y + 0.4, y + 0.66, 0.11, 0.05, 6, st, CUT, false); };
  // Round bays, two storeys high.
  for (const z of [6.9, -6.9]) {
    const r = 2.7, x = 0.35, N = 14; D.cyl(x, z, -0.4, 7.1, r, r, N, br, B, false); p.post(x, z, r, -0.4, 7.2); D.cyl(x, z, 7.1, 7.45, r + 0.34, r + 0.34, N, st, CUT); D.cyl(x, z, 4.13, 4.37, r + 0.1, r + 0.1, N, st, CUT, false); D.cyl(x, z, -0.4, 0.5, r + 0.1, r + 0.1, N, st, CUT); D.cyl(x, z, 6.7, 6.9, r + 0.1, r + 0.1, N, st, CUT, false);
    for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + (Math.PI * i) / 12; urn(x + Math.cos(a) * (r + 0.1), z - Math.sin(a) * (r + 0.1), 7.45); } const P = (a: number, e: number, y: number) => [x + Math.cos(a) * (r + e), y, z - Math.sin(a) * (r + e)]; for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (Math.PI * i) / 8, b = a + Math.PI / 8; D.beam(P(a, 0.1, 8.2), P(b, 0.1, 8.2), 0.22, st, CUT); }
    for (const a of [-0.95, 0, 0.95]) { p.frame(x + Math.cos(a) * r * 0.985, 0, z - Math.sin(a) * r * 0.985, a); for (const y of [0.95, 4.75]) { win(D, 0.02, y, 0, 1.25, y < 2 ? 2.4 : 1.85, { cols: 1, rows: 2, frame: gr, trim: st, head: 0.3 }); } } p.frame();
  }
  // Porch.
  const d = 3, y = 0.55, h = 3.7; p.floor(0, -2.7, d + 0.2, 2.7, y, 0xb8ae9a, CUT, 0.8); p.stairs(d + 1.4, 0, 0, d + 0.2, y, 0, 5, 0xb8ae9a, CUT); for (const x of [d - 0.35, d - 1.05]) for (const s of [1, -1]) for (const e of x > d - 0.5 ? [2.15, 1.65] : [2.15]) { D.cyl(x, s * e, y, y + 0.22, 0.27, 0.25, 10, st, CUT); D.cyl(x, s * e, y + 0.22, h - 0.2, 0.2, 0.17, 10, st, CUT, false); D.box(x, h - 0.1, s * e, 0.5, 0.2, 0.5, st, CUT); p.post(x, s * e, 0.22, y, h); }
  D.box(d / 2, h + 0.34, 0, d + 0.1, 0.68, 5.1, st, CUT); D.box(d / 2 + 0.06, h + 0.78, 0, d + 0.4, 0.2, 5.5, st, CUT); p.bump(0, d + 0.2, -2.7, 2.7, h, h + 0.9); p.board(3.4, 0.4, (c, W, Hh) => { c.clearRect(0, 0, W, Hh); write(c, 'NUVEEN HOUSE', W / 2, Hh / 2, W * 0.98, Hh * 0.82, '#5d5646', { weight: 600 }); }, d + 0.07, h + 0.34, 0, { px: 64, cut: true });
  for (let i = 0; i < 11; i++) urn(d + 0.05, -2.45 + i * 0.49, h + 0.88); D.box(d + 0.05, h + 1.62, 0, 0.24, 0.16, 5.2, st, CUT); for (const s of [1, -1]) { D.box(d / 2, h + 1.62, s * 2.5, d, 0.16, 0.24, st, CUT); for (let i = 0; i < 5; i++) urn(0.4 + i * 0.52, s * 2.5, h + 0.88); }
  D.box(0.14, 1.95, 0, 0.12, 3, 1.9, gr, 0, 'kb'); D.box(0.22, 1.8, 0, 0.06, 2.3, 1.1, 0x1d2b27, M.GLASS, 'k'); D.cyl(1.4, 0, h - 0.7, h - 0.25, 0.13, 0.17, 6, 0xffe2a4, M.LAMP); win(D, 0.12, 5, 0, 1.7, 2.5, { arch: true, cols: 2, rows: 3, frame: gr, trim: st, surround: 0.34 }); D.box(0.2, 7.35, 0, 0.3, 0.5, 0.36, st, CUT);
  for (const z of [3.75, -3.75]) for (const [y, h] of [[1, 2.3], [4.9, 1.8]]) win(D, 0.05, y, z, 0.62, h, { cols: 1, rows: 2, frame: gr, trim: st, head: 0.26 }); for (const z of [-9.7, -7.6, -5.4, -2.6, -0.8, 0.8, 2.6, 5.4, 7.6, 9.7]) win(D, 0.05, 8.25, z, 0.95, 1.35, { cols: 1, rows: 2, frame: gr, trim: st, head: 0.2 });
  for (const z of [9.6, 4.6, -4.6, -9.6]) D.ball(3.2, 0.4, z, 0.6, 0.7, 0.9, 7, 0x6f8a3a, LEAF);
  // Walls, roof and the wing behind, which ends three metres before the tower: the way out of the court.
  const g = k.at(616, -1872), main: XZ[] = [[606.3, -1872], [606.3, -1860.72], [628.5, -1861.42], [628.4, -1872.2]], wing: XZ[] = [[616.6, -1883.2], [616.6, -1871.9], [626.6, -1871.9], [626.4, -1883.4]]; volume(g, mine(g, main), -0.4, H + 0.2, br, B, { parapet: 0.1 }); volume(g, mine(g, wing), -0.4, H - 0.6, br, B, { parapet: 0.1 });
  p.frame(); hipped(p, w, 11, H + 0.05, 13.4, 0.15, 0x74787a, st); for (const z of [6.6, 2.2, -2.2, -6.6]) dormer(D, -0.9, z, 1.1, 10.9, 12.2, 2, { wall: 0x5f8a7c, code: 0, roof: 0x74787a, trim: 0x5f8a7c, n: 1 });
  for (const [ax, az, bx, bz, n] of [[628.5, -1861.42, 628.4, -1872.2, 3], [626.6, -1872.3, 626.4, -1883.4, 3], [606.3, -1872, 606.3, -1860.72, 3]] as const) { const q = k.wall(ax, az, bx, bz), l = Math.hypot(bx - ax, bz - az); for (let j = 0; j < n; j++) for (const y of [1.2, 4.9, 8.1]) plain(q.draw, y, -l / 2 + (l * (j + 0.5)) / n, 1, y > 8 ? 1.3 : 2, (j + y) % 3 < 1); }
}
/** The tower of the same home, 516 W Wellington: seven floors of the same brick round a garden on the roof, a green cornice, a glass roof over the drive between tower and house. */
export function delanotower(k: Kit) {
  const br = 0x7d4a3b, st = 0xc4b9a0, gn = 0x5f8a7c, H = 24.6, g = k.at(600, -1880), L: XZ[] = [[587.4, -1896.5], [586.6, -1860.3], [601.2, -1860.7], [601.4, -1885.6], [619.3, -1886.4], [619.1, -1897.4]]; volume(g, mine(g, L), -0.4, H, br, B, { parapet: 1 }); volume(g, mine(g, [[601.3, -1885.6], [601.2, -1870], [606.3, -1870.1], [606.3, -1885.8]] as XZ[]), -0.4, 4.4, br, B);
  L.forEach((a, i) => { const b = L[(i + 1) % L.length], p = k.wall(a[0], a[1], b[0], b[1]), D = p.draw, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(l / 3.3)), front = i === 1; for (let j = 0; j < n; j++) for (let f = 0; f < 7; f++) { const y = 1 + f * 3.3, z = -l / 2 + (l * (j + 0.5)) / n; if (front) win(D, 0.03, y, z, 1.25, 1.8, { cols: 2, rows: 2, frame: 0x24483a, trim: st, head: 0.2 }); else plain(D, y, z, 1.15, 1.7, (i * 5 + j * 3 + f * 7) % 5 < 2); } D.box(0.3, H - 1.5, 0, 0.9, 0.5, l + 0.6, gn); D.box(0.12, H - 1.95, 0, 0.4, 0.4, l + 0.2, st, CUT, 'k'); D.box(0.06, 4, 0, 0.16, 0.3, l, st, CUT, 'k'); });
  const p = k.wall(601.2, -1868, 606.3, -1868.1), T = p.draw; T.box(3.2, 3.75, 0, 6.6, 0.14, 5, 0x9fb4b8, G); for (const s of [2.45, 0, -2.45]) T.box(3.2, 3.6, s, 6.6, 0.24, 0.12, 0x33403c); T.box(6.45, 3.6, 0, 0.14, 0.34, 5, 0x33403c); p.bump(0, 6.5, -2.5, 2.5, 3.5, 3.85); leaf(T, 0.05, 0.05, 0, 1.8, 2.4, 0x24483a, st, 0.4); win(T, 0.05, 0.8, 1.7, 1, 1.9, { cols: 1, rows: 2, frame: 0x24483a, trim: st });
  // The drive before the house and its brick wall along the sidewalk, open at both ends.
  { const a: XZ = [597, -1860.6], b: XZ = [628.6, -1861.4], q = k.wall(a[0], a[1], b[0], b[1]); pave(k, q, a, b, 0.3, 7.2, 0xbdb7aa, CUT, 0.06); const f = reach(k, a, b); if (f > 6) gardenwall(k, [601.5, -1860.7 + f - 0.4], [626, -1861.3 + f - 0.4], { h: 0.9, color: 0x84503f, cap: 0xc4b9a0, piers: 0.9 }); }
}

/** Everbrook Academy, Diversey and Cambridge, rebuilt 2019: warm wood panels round big panes, a cream band over them, a raised corner with a turquoise canopy. */
export function everbrook(k: Kit) {
  const wood = 0xc08a50, cream = 0xddd0a8, teal = 0x2f9a94, gl = 0x33434a, H = 6.1, fr = 0x3a3d3c;
  const side = (p: Place, l: number, n: number) => { const D = p.draw; D.box(0.1, 2.9, 0, 0.3, 6.6, l, wood, M.BOARDS, 'k'); D.box(0.18, 5, 0, 0.36, 2.2, l + 0.1, cream, CUT, 'k'); D.box(0.2, H + 0.05, 0, 0.5, 0.18, l + 0.2, 0xc9b87c, CUT); for (let i = 0; i < n; i++) { const z = -l / 2 + (l * (i + 0.5)) / n, w = l / n - 0.8; win(D, 0.26, 0.35, z, w, 3.1, { cols: 4, rows: 1, frame: fr, trim: 0x8a7a62, glass: gl, lit: i % 2 === 0 }); const u = w / 4; for (let j = 0; j < 4; j++) if ((i * 3 + j) % 5) inside(p, (['shelves', 'art', 'blinds'] as const)[(i + j) % 3], 0.33, 0.42, 3.36, z - w / 2 + u * j + 0.06, z - w / 2 + u * (j + 1) - 0.06, (i + j) % 3); } return D; };
  const p = k.wall(546.68, -1435.47, 589.81, -1436.34, 4.9), D = side(p, 43, 7); D.box(0.9, 3.75, 10, 1.5, 0.14, 11.5, teal, G); p.bump(0, 1.6, 4.2, 15.8, 3.6, 3.9); p.board(5.6, 0.62, label('EVERBROOK ACADEMY', '#2b2f6b', '#f7f5ec', { pad: 0.16 }), 0.4, 5.05, -8, { px: 48 }); side(k.wall(591.35, -1437.39, 590.39, -1468.35, 4.9), 30.8, 5);
  // The corner: taller, all wood, glass doors under the canopy, names on both sides.
  const c = k.at(588.2, -1439.4, 0.02, 4.9), E = c.draw, h = 7.7; E.box(0.35, 5.8, 0, 6.6, 3.8, 6.6, wood, M.BOARDS, 'b'); E.box(0.35, h + 0.06, 0, 6.8, 0.16, 6.8, 0xc9b87c, CUT); c.block([[-2.95, -3.3], [3.65, -3.3], [3.65, 3.3], [-2.95, 3.3]], 3.9, h); for (const [x, z] of [[3.35, 3], [3.35, -3], [-2.65, 3]]) { E.box(x, 1.8, z, 0.6, 4.4, 0.6, wood, M.BOARDS, 'b'); c.post(x, z, 0.35, 0, 4); }
  for (const [a, x, z] of [[0, 3.6, 0], [-Math.PI / 2, 0.35, 3.25]] as const) { c.frame(x, 0, z, a); E.box(-0.24, 1.9, 0, 0.1, 4, 5.4, gl, M.WINDOW, 'kb'); for (const u of [-2.6, -1.3, 0, 1.3, 2.6]) E.box(-0.16, 1.9, u, 0.1, 4, 0.09, fr, 0, 'kb'); E.box(-0.16, 2.6, 0, 0.1, 0.1, 5.2, fr); E.box(0.75, 4, 0, 1.6, 0.14, 7.2, teal, G); c.board(4.4, 1.5, (g, W, Hh) => { box(g, 0, 0, W, Hh, '#f7f5ec'); box(g, 0, Hh * 0.76, W, Hh * 0.24, '#2b2f6b'); write(g, 'EVERBROOK', W / 2, Hh * 0.3, W * 0.9, Hh * 0.38, '#2b2f6b', { weight: 700 }); write(g, 'ACADEMY', W / 2, Hh * 0.6, W * 0.5, Hh * 0.2, '#2b2f6b'); write(g, 'A PRESCHOOL', W / 2, Hh * 0.88, W * 0.6, Hh * 0.13, '#f7f5ec'); }, 0.1, 5.8, 0, { on: true, px: 56, key: 'evb' }); } c.frame(); c.bump(3.6, 5, -3.6, 3.6, 3.9, 4.1); c.bump(-3.2, 3.9, 3.3, 4.8, 3.9, 4.1);
}

/** 434-446 W Diversey at Pine Grove: four bays under roofs of their own on the parkway, curved gables with stone caps along Pine Grove, a ground floor of cream plaster. */
export function pinegrovecorner(k: Kit) {
  const br = 0x5c4238, st = 0xc4b698, tile = 0x5b4a48, H = 12.5; const bays: [number, number, number, number][] = [[728.83, -1439.5, 733.71, -1439.62], [736.3, -1439.6, 741.17, -1439.71], [743.92, -1439.69, 748.65, -1439.8], [752.15, -1440.08, 757.03, -1440.19]];
  bays.forEach((e, i) => { const p = k.wall(...e, 5.1), D = p.draw, w = 4.9; if (i === 0 || i === 3) pitched(D, [0.7, 0], [-4, 0], w / 2 + 0.6, H - 0.1, H + 1.7, tile, M.SHINGLE, { wall: br, wallCode: B, over: 0.35 }); else { D.quad([0.75, H - 0.1, w / 2 + 0.5], [0.75, H - 0.1, -w / 2 - 0.5], [-2.6, H + 1.1, -w / 2 - 0.5], [-2.6, H + 1.1, w / 2 + 0.5], tile, M.SHINGLE, true); D.box(-0.9, H - 0.12, 0, 3.3, 0.14, w + 1, 0x4a3328); } D.box(0.3, H - 0.25, 0, 0.8, 0.16, w + 0.9, 0x4a3328); for (const s of [1, -1]) for (const y of [H - 0.55]) D.box(0.35, y, s * (w / 2 - 0.2), 0.7, 0.5, 0.16, 0x4a3328); });
  const q = k.wall(727.64, -1443.32, 726.93, -1469.23, 5.1), E = q.draw, l = 25.9;
  E.box(0.08, 1.75, 0, 0.26, 4.1, l, 0xcdbf95, CUT, 'kb'); E.box(0.16, 3.85, 0, 0.4, 0.2, l, 0x3c4440, CUT, 'k'); for (const z of [9.5, 3, -3.5, -10]) { win(E, 0.22, 1.8, z, 0.9, 0.8, { cols: 1, rows: 1, frame: IRON, trim: 0xb5a67c }); } E.box(0.24, 1.1, 6.3, 0.08, 2.4, 1.1, 0x2b2a6a, 0, 'kb');
  for (const z of [8.6, -8]) { const N = 10, r = 2.7, P = (a: number, e: number, x: number) => [x, H - 0.1 + Math.sin(a) * (0.85 + e), z + Math.cos(a) * (r + e)]; for (let i = 0; i < N; i++) { const a = (Math.PI * i) / N, b = (Math.PI * (i + 1)) / N, c = [0.06, H - 0.1, z], d = [-0.4, H - 0.1, z]; E.quad(c, c, P(b, 0, 0.06), P(a, 0, 0.06), br, B); E.quad(d, d, P(a, 0, -0.4), P(b, 0, -0.4), br, B); E.quad(P(a, 0.16, 0.14), P(b, 0.16, 0.14), P(b, 0.16, -0.48), P(a, 0.16, -0.48), st, CUT, true); E.quad(P(a, 0, 0.14), P(a, 0.16, 0.14), P(b, 0.16, 0.14), P(b, 0, 0.14), st, CUT, true); } }
}

/** The grocery at 3531 N Broadway, once the Brompton Garage: a long grey front over a dark arcade, a red line along its top, an arch of blue glass at the south end. */
export function grocery(k: Kit) {
  const p = k.wall(272.78, -3000.08, 295.85, -2949.15, 5), D = p.draw, l = 55.6, tan = 0xcdb688, lt = 0xd8c9a6, red = 0x8f2f2a, H = 9.6;
  // at the south end the old garage of red brown brick with green glass, from there on a wall of sand-colored plaster (street photo of 2024)
  D.box(0.35, 6.8, -9, 0.9, 4.6, 37.6, tan, CUT, 'k'); D.box(0.42, H - 0.3, -9, 1.1, 0.3, 37.7, lt, CUT); D.box(0.86, 8.95, -9, 0.06, 0.2, 37.6, red, G); D.box(0.42, 4.5, -9, 1.1, 0.3, 37.6, lt, CUT); win(D, 0.16, 0.6, 16.6, 11, 5.6, { cols: 7, rows: 4, frame: 0x2f4a40, trim: 0x7c4a3b, glass: 0x35584c, bar: 0.1 }); D.box(0.1, 9.2, 18.8, 0.36, 0.3, 18, 0xcdb688, CUT, 'k'); D.box(0.08, 2.1, 0, 0.2, 4.6, l, 0x5a524a, B, 'kb'); p.bump(0, 0.9, -l / 2, l / 2, 4.4, H);
  for (let i = 0; i < 10; i++) { const z = -l / 2 + (l * (i + 0.5)) / 10; if (z > 9.8) continue; if (i !== 2) win(D, 0.19, 0.3, z, 4.2, 3.3, { cols: 4, rows: 2, frame: IRON, trim: lt, sill: false, lit: i % 3 !== 1 }); D.box(0.6, 2.1, z + l / 20, 0.6, 4.7, 0.6, tan, CUT, 'b'); p.post(0.6, z + l / 20, 0.35, 0, 4.4); }
  const z = -l / 2 + 13.9, r = 4.4; D.box(1.05, 6.4, z, 1.3, 4.4, 10.4, 0xa9c3ae, CUT, 'k'); D.tube([[-0.3, H - 1.4, z], [1.7, H - 1.4, z]], [5.2, 5.2], 24, 0xa9c3ae, CUT); D.box(0.6, 2, z, 1.6, 4.4, 10.4, tan, CUT, 'b'); p.bump(0, 1.7, z - 5.2, z + 5.2, -0.3, H + 2.6); win(D, 1.72, 4.7, z, r * 2, 7.6, { arch: true, cols: 5, rows: 3, frame: 0xe4e8e2, trim: 0x8fae96, surround: 0.4, glass: 0x35607a, bar: 0.12, sill: false }); D.box(1.42, 1.5, z, 0.08, 3, 4.6, 0x33434a, M.WINDOW, 'kb'); for (const u of [-2.3, -1.15, 0, 1.15, 2.3]) D.box(1.48, 1.5, z + u, 0.08, 3, 0.1, IRON, 0, 'kb');
  p.board(11, 1.5, (c, W, h) => { c.clearRect(0, 0, W, h); write(c, 'FOOD & DRUGS', W / 2, h / 2, W * 0.98, h * 0.86, '#c22a26', { weight: 700, lit: true }); }, 0.84, 6.9, -0.5, { px: 40, cut: true });
}

/** Sheridan Surf, 425 W Surf (Grossman & Proskauer, 1922): two storeys of cream terra cotta, the white canopy out to the curb, black granite round the door. */
export function sheridansurf(k: Kit) {
  const p = k.wall(806.61, -1580.92, 790.31, -1580.6, 5.3), D = p.draw, w = 16.2, cr = 0xd8cba6, sh = 0xc4b58e; D.box(0.1, 3.4, 0, 0.3, 7.6, w, cr, CUT, 'kb'); for (let y = 0.9; y < 6.6; y += 0.72) D.box(0.26, y, 0, 0.02, 0.05, w, sh, 0, 'k'); D.box(0.2, 7.1, 0, 0.56, 0.4, w + 0.2, sh, CUT, 'k'); D.box(0.14, 0.4, 0, 0.36, 1.1, w + 0.1, 0xa9a08c, CUT, 'kb');
  for (const z of [-6.4, -3.6, 3.8, 6.4]) { win(D, 0.26, 1.35, z, 1.5, 2.1, { cols: 2, rows: 2, frame: IRON, trim: sh, surround: 0.16 }); D.disc(0.29, 4, z, 0.26, 10, sh, CUT); } for (const z of [-6.4, -3.6, 0, 3.8, 6.4]) win(D, 0.26, 4.7, z, 1.6, 1.8, { cols: 2, rows: 2, frame: IRON, trim: sh, head: 0.2 });
  D.box(0.35, 1.6, 0, 0.6, 3.6, 3.4, 0x1a1b1d, G, 'kb'); D.box(0.68, 1.35, 0, 0.06, 2.6, 1.7, 0x3a474e, M.WINDOW, 'kb'); D.box(0.72, 1.35, 0, 0.05, 2.6, 0.07, 0xb9b4a6, G, 'kb');
  const L = 4.4, y = 2.75, h = 0.85, T = p.thin; for (const s of [1, -1]) { T.quad([L, y, s * 1.4], [0.6, y, s * 1.4], [0.6, y + h, s * 1.4], [L, y + h, s * 1.4], 0xe3e6e6, M.FABRIC); for (const x of [L - 0.1, L - 1.6]) D.cyl(x, s * 1.32, 0, y, 0.035, 0.035, 6, 0xb9a878, G, false); p.post(L - 0.1, s * 1.32, 0.06, 0, y); p.board(2.6, 0.5, (c, W, Hh) => { c.clearRect(0, 0, W, Hh); write(c, 'SHERIDAN SURF', W / 2, Hh / 2, W * 0.96, Hh * 0.8, '#8d8468', { weight: 600 }); }, 2.5, y + h / 2, s * 1.43, { a: (-s * Math.PI) / 2, px: 56, key: 'shs', cut: true }); } T.quad([L, y, 1.4], [L, y, -1.4], [L, y + h, -1.4], [L, y + h, 1.4], 0xe3e6e6, M.FABRIC); T.quad([L, y + h, 1.4], [L, y + h, -1.4], [0.5, y + h + 0.5, -1.4], [0.5, y + h + 0.5, 1.4], 0xd6dada, M.FABRIC); p.board(1.2, 0.5, (c, W, Hh) => { c.clearRect(0, 0, W, Hh); write(c, '425', W / 2, Hh / 2, W * 0.9, Hh * 0.95, '#8d8468', { weight: 600 }); }, L + 0.03, y + h / 2, 0, { px: 64, cut: true });
  for (const s of [1, -1]) { railing(p, [[2.4, s * 2.2], [2.4, s * 7.9]], 1, IRON); for (const z of [3.2, 4.6, 6]) D.ball(1.3, 0.45, s * z, 0.5, 0.5, 0.6, 6, 0x5d8440, LEAF); D.cyl(3.4, s * 2, 0, 0.75, 0.4, 0.5, 12, 0x6d7276); D.ball(3.4, 1.05, s * 2, 0.6, 0.55, 0.6, 7, 0x8aa84a, LEAF); p.post(3.4, s * 2, 0.5, 0, 1); }
}

/** The two gables between the turrets of the Pine Grove Apartments: scrolls of cream terra cotta, garlands over the top windows. */
export function pinegables(k: Kit) {
  const br = 0xad8a58, cr = 0xe0d7c0; for (const e of [[705.77, -1491.04, 705.71, -1502.94], [705.08, -1518.94, 704.86, -1530.53]] as const) {
    const p = k.wall(e[0], e[1], e[2], e[3], 5.1), D = p.draw, y0 = 21.5, pts: XZ[] = [[-4.1, 0.6], [-3.1, 0.7], [-2.4, 1.6], [-1.3, 1.8], [-0.7, 2.7], [0.7, 2.7], [1.3, 1.8], [2.4, 1.6], [3.1, 0.7], [4.1, 0.6]];
    for (let i = 0; i + 1 < pts.length; i++) { const [a, h] = pts[i], [b, g] = pts[i + 1], q = (z: number, y: number, x: number) => [x, y0 + y, z]; D.quad(q(b, -0.2, 0.08), q(a, -0.2, 0.08), q(a, h, 0.08), q(b, g, 0.08), br, B); D.quad(q(a, -0.2, -0.35), q(b, -0.2, -0.35), q(b, g, -0.35), q(a, h, -0.35), br, B); D.beam(q(a, h + 0.05, -0.12), q(b, g + 0.05, -0.12), 0.5, cr, CUT); }
    for (const z of [-3.1, 0, 3.1]) { D.ball(0.2, y0 + (z ? 0.9 : 1.7), z, 0.24, 0.6, 0.55, 7, cr, CUT); D.ball(0.24, y0 - 0.4, z, 0.2, 0.7, 0.3, 6, cr, CUT); } for (const z of [-1.55, 1.55]) for (let j = 0; j < 5; j++) D.ball(0.2, y0 - 0.2 - Math.sin((Math.PI * j) / 4) * 0.45, z - 1 + j * 0.5, 0.18, 0.2, 0.26, 5, cr, CUT); D.box(0.12, 17.6, 0, 0.6, 0.2, 7.9, cr, CUT); for (let j = 0; j <= 20; j++) D.box(0.42, 18.1, -3.9 + j * 0.39, 0.04, 0.9, 0.04, IRON); D.box(0.42, 18.55, 0, 0.06, 0.06, 7.8, IRON);
  }
}

/** The Bel Air, 420-428 W Diversey, 1925: red brick between two floors of cream stone and a cream top floor, a rail of stone with urns, a small pavilion in the middle of the roof. */
export function belair(k: Kit) {
  const p = k.wall(784.13, -1441.59, 815.11, -1442.17, 5.3), D = p.draw, w = 30.9, H = 23.8, st = 0xcfc5ac, sh = 0xb8ad93, ba = (z0: number, z1: number, y: number, x = 0) => { const l = z1 - z0, n = Math.round(l / 0.5); D.box(x, y + 0.08, (z0 + z1) / 2, 0.36, 0.16, l, st, CUT); D.box(x, y + 0.95, (z0 + z1) / 2, 0.4, 0.16, l, st, CUT); for (let i = 0; i < n; i++) D.box(x, y + 0.5, z0 + (l * (i + 0.5)) / n, 0.16, 0.75, 0.2, sh, CUT, 'tb'); };
  for (const [y, h, d] of [[20.1, 0.4, 0.5], [H - 0.1, 0.4, 0.8], [7.4, 0.4, 0.44]]) D.box(d * 0.4, y, 0, d, h, w + 0.2, st, CUT, 'k'); D.box(0.07, 21.9, 0, 0.16, 3.4, w, st, CUT, 'k'); for (let i = 0; i < 11; i++) win(D, 0.15, 20.9, -w / 2 + (w * (i + 0.5)) / 11, 1.5, 1.9, { cols: 2, rows: 2, frame: IRON, trim: sh });
  ba(-w / 2 + 0.3, -4, H + 0.1); ba(4, w / 2 - 0.3, H + 0.1); for (const z of [-w / 2 + 0.3, -9.6, -4, 4, 9.6, w / 2 - 0.3]) { D.box(0, H + 0.6, z, 0.6, 1.2, 0.6, st, CUT); D.cyl(0, z, H + 1.2, H + 1.9, 0.14, 0.3, 8, st, CUT); D.ball(0, H + 2.05, z, 0.3, 0.26, 0.3, 7, st, CUT); }
  p.box(-1.7, H + 1.9, 0, 4, 4, 7.8, 0xa2705c, B, 'b'); D.box(-1.7, H + 3.95, 0, 4.4, 0.3, 8.2, st, CUT); for (const z of [-2.4, 0, 2.4]) win(D, 0.31, H + 0.8, z, 1.4, 2.6, { arch: true, cols: 2, rows: 3, frame: IRON, trim: st, surround: 0.24 }); ba(-3.9, 3.9, H + 4.1, 0.1); pitched(D, [0.3, 0], [-0.1, 0], 1.6, H + 5.1, H + 6, st, CUT, { wall: st });
}
