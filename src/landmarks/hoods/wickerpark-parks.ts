import { M } from '../../game/art';
import { box, write, type Kit } from '../exteriors/kit';
import { pitched, type XZ } from '../exteriors/roofs';
import { bench, ironFence, parkSign } from './parts';

const G = M.GLOSS, CUT = M.CONCRETE;

/** Walsh Park, after photos of 2019: the teal tower with two gables and the tube that winds down from it, and the stone with the plate for the fireman it is named after. It stands in the
 *  northern round of the playground, clear of the swings and of everything around the old slide. */
export function walshTower(k: Kit) {
  const p = k.at(-1551.3, 689.8), D = p.draw, T = 0x2fa3a8, DK = 0x1f7f88, O = 0xe07a3c, ST = 0x8d979b;
  for (const [x, z, h] of [[0, 1.1, 3.1], [0.2, -1.1, 3.9]] as const) {
    for (const i of [1, -1]) for (const j of [1, -1]) D.cyl(x + i * 0.95, z + j * 0.95, -0.2, h + 1.7, 0.07, 0.07, 6, DK, G, false); D.box(x, h - 0.1, z, 2, 0.12, 2, ST);
    for (const [u, v, a, b] of [[1, 0, 0.06, 1.84], [-1, 0, 0.06, 1.84], [0, 1, 1.84, 0.06], [0, -1, 1.84, 0.06]]) { D.box(x + u * 0.96, h + 0.45, z + v * 0.96, a, 1, b, T, G); D.box(x + u * 0.96, h * 0.45, z + v * 0.96, a, h * 0.55, b, (u + v) > 0 ? T : DK, G); }
    pitched(D, [x + 1.15, z], [x - 1.15, z], 1.25, h + 1.65, h + 2.75, DK, G, { wall: T, over: 0.12 });
    for (const [y, u] of [[h + 0.5, 0.4], [h * 0.5, -0.35], [h * 0.3, 0.3]]) for (const s of [1, -1]) { D.disc(x + s * 1, y, z + u, 0.24, 10, O, 0, s); D.quad([x + s * 1.01, y, z + u + s * 0.2], [x + s * 1.01, y + 0.2, z + u + s * 0.46], [x + s * 1.01, y - 0.2, z + u + s * 0.46], [x + s * 1.01, y, z + u + s * 0.2], O, 0, true); }
  }
  p.block([[-1.1, -2.1], [1.3, -2.1], [1.3, 2.1], [-1.1, 2.1]], -0.3, 4.6);
  // The tube: a turn and a half round its mast, toward the north.
  const n = 26, c: XZ = [0.2, -3.7], pts = Array.from({ length: n + 1 }, (_, i) => { const e = i / n, a = Math.PI / 2 + e * Math.PI * 3; return [c[0] + Math.cos(a) * 1.05, 4.1 - e * 3.55, c[1] + Math.sin(a) * 1.05 + (i === 0 ? 0.6 : 0)]; }); D.tube(pts, Array(n + 1).fill(0.42), 8, T, G); D.cyl(c[0], c[1], -0.2, 3.9, 0.09, 0.09, 7, DK, G); p.block([[-1.2, -5.1], [1.6, -5.1], [1.6, -2.1], [-1.2, -2.1]], -0.3, 3.2);
  { const q = k.at(-1561.4, 712.8, Math.PI), E = q.draw; E.box(0, 0.2, 0, 0.9, 0.9, 1.7, 0xb1a48f, CUT, 'b'); q.block([[-0.45, -0.85], [0.45, -0.85], [0.45, 0.85], [-0.45, 0.85]], -0.3, 0.65); q.board(1.4, 0.62, (g, w, h) => { box(g, 0, 0, w, h, '#b9bdc0'); write(g, 'JOHN P. WALSH JR.', w / 2, h * 0.24, w * 0.8, h * 0.17, '#22262a'); write(g, 'CHICAGO FIRE DEPARTMENT', w / 2, h * 0.5, w * 0.8, h * 0.11, '#22262a', { weight: 700 }); write(g, 'HE FOUGHT THE FIRE THAT BURNED HERE ON JULY 7, 1970', w / 2, h * 0.72, w * 0.86, h * 0.08, '#22262a', { weight: 600 }); }, 0, 0.69, 0, { lean: Math.PI / 2 - 0.02, px: 110, key: 'walshplate' }); }
}
/** Dean Playground: towers and swings on the mapped rubber, an iron fence along Dean Street with two ways in, benches. */
export function dean(k: Kit) {
  ironFence(k, [[-1696.4, 1467.6], [-1711.2, 1454.9], [-1733.5, 1435.8], [-1749.6, 1422]], { h: 1.3, gates: [[-1711.2, 1454.9], [-1741, 1429.4]], gap: 3 });
  parkSign(k.at(-1744.6, 1429.6, 0.86), { name: 'DEAN PLAYGROUND' }); for (const [x, z, a] of [[-1728.6, 1458.2, -0.8], [-1733.6, 1449.6, 0.86], [-1740.6, 1443.8, 0.86]]) bench(k.at(x, z, a));
}
export const park529 = (k: Kit) => parkSign(k.at(-2672.5, 853.5, Math.PI - 0.6), { name: 'PARK NO. 529', lines: ['CHICAGO PARK DISTRICT'] });

/** The dog run at the corner of Schiller and Wicker Park Avenue as rebuilt in 2025: a quarter larger, artificial grass with boulders in the west, sealed ground of asphalt in the east, seats under a
 *  sail, a fountain for people and dogs. The fence and its gates come from the map. */
const DOGS: XZ[] = [[-2107.8, 1411.75], [-2077.5, 1411.45], [-2077.4, 1407.4], [-2104.3, 1384.6], [-2107.2, 1390.5]];
export function dogs(k: Kit) {
  const p = k.at(-2093, 1402), D = p.draw, v = (x: number, z: number) => [x - p.x, k.ground(x, z) + 0.06 - p.y, z - p.z], T = 0x55a04c, A = 0xb9a583, X = -2092.5;
  const cut = (z: number): XZ => { let a = Infinity, b = -Infinity; DOGS.forEach((q, i) => { const r = DOGS[(i + 1) % DOGS.length]; if ((q[1] - z) * (r[1] - z) > 0 || q[1] === r[1]) return; const x = q[0] + ((r[0] - q[0]) * (z - q[1])) / (r[1] - q[1]); a = Math.min(a, x); b = Math.max(b, x); }); return [a, b]; };
  const strip = (z0: number, z1: number, lo: number, hi: number, c: number, m: number) => { const [a0, b0] = cut(z0), [a1, b1] = cut(z1), at = (a: number, b: number, x: number) => Math.min(b, Math.max(a, x)); for (let x = lo; x < hi - 0.01; x += 1) { const e = Math.min(hi, x + 1), q = [at(a1, b1, x), at(a1, b1, e), at(a0, b0, e), at(a0, b0, x)]; if (q[1] - q[0] + q[2] - q[3] > 0.05) D.quad(v(q[0], z1), v(q[1], z1), v(q[2], z0), v(q[3], z0), c, m); } };
  for (let z = 1384.7; z < 1411.4; z += 1) { const e = Math.min(1411.4, z + 1); strip(z, e, -2108.5, X, T, M.MOWN); strip(z, e, X, -2076.5, A, CUT); }
  const put = (x: number, z: number): [number, number, number] => { const [a, y, b] = v(x, z); return [a, y - 0.06, b]; };
  for (const [x, z, r, h] of [[-2102.6, 1396.4, 0.95, 0.62], [-2100.4, 1398, 0.6, 0.38], [-2098.8, 1405.6, 1.1, 0.72], [-2101, 1406.9, 0.7, 0.45], [-2104.4, 1402.4, 0.55, 0.35]]) { const [a, y, b] = put(x, z); D.ball(a, y + h * 0.35, b, r, h, r * 0.8, 7, 0x9a9488, M.ROCK); p.post(a, b, r * 0.85, y - 0.2, y + h * 1.2); }
  // The sail on three posts, with seats below it.
  const C: XZ[] = [[-2091, 1400.4], [-2084.6, 1403.6], [-2090.4, 1408.6]], H = [3.7, 3.1, 3.4], tip = C.map(([x, z], i) => { const [a, y, b] = put(x, z); D.cyl(a, b, y - 0.1, y + H[i] + 0.15, 0.09, 0.07, 8, 0x3a3f42, G); p.post(a, b, 0.14, y - 0.1, y + H[i]); return [a, y + H[i], b]; }), mid = [0, 1, 2].map((i) => (tip[0][i] + tip[1][i] + tip[2][i]) / 3 - (i === 1 ? 0.35 : 0)); for (let i = 0; i < 3; i++) p.thin.tri(tip[i], tip[(i + 1) % 3], mid, 0x3f7f78, M.FABRIC);
  for (const [x, z, a] of [[-2088.6, 1402.7, -1.1], [-2089.4, 1406.8, 0.9], [-2085.9, 1410.4, Math.PI / 2], [-2096.6, 1410.6, Math.PI / 2]]) bench(k.at(x, z, a), { iron: 0x24282a });
  { const [a, y, b] = put(-2081.4, 1409.6), I = 0x2f5a46; D.cyl(a, b, y, y + 0.95, 0.12, 0.1, 10, I, G); D.cyl(a, b, y + 0.93, y + 1.02, 0.24, 0.27, 12, 0xb9bfc1, M.METAL); D.box(a + 0.3, y + 0.16, b, 0.5, 0.1, 0.34, 0xb9bfc1, M.METAL); D.cyl(a + 0.24, b, y, y + 0.14, 0.06, 0.06, 6, I, G); p.post(a, b, 0.26, y, y + 1); }
  { const q = k.at(-2086, 1412.9, -Math.PI / 2), E = q.draw; for (const e of [0.72, -0.72]) { E.beam([0, -0.1, e], [0, 1.8, e], 0.07, 0x3c2c1e, M.BOARDS); q.post(0, e, 0.08, 0, 1.7); } E.box(0, 1.3, 0, 0.06, 0.86, 1.5, 0x24382a);
    q.board(1.42, 0.78, (c, W, h) => { box(c, 0, 0, W, h, '#2f4a35'); write(c, 'WICKER BARK', W / 2, h * 0.24, W * 0.84, h * 0.26, '#f2ead2', { weight: 900 }); ['Dogs off the leash. Close both gates.', 'Water for dogs and people.'].forEach((t, i) => write(c, t, W / 2, h * (0.55 + i * 0.22), W * 0.88, h * 0.12, '#d9cfae', { weight: 600 })); }, 0.036, 1.3, 0, { px: 160 }); }
}
