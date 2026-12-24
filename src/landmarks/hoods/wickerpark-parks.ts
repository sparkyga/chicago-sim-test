import { M } from '../../game/art';
import { box, write, type Kit } from '../exteriors/kit';
import { pitched, type XZ } from '../exteriors/roofs';
import { bench, ironFence, parkSign, playground } from './parts';

const G = M.GLOSS, CUT = M.CONCRETE;

/** Walsh Park, after photos of 2019: the teal tower with two gables and the tube that winds down from it, and the stone with the plate for the fireman it is named after. It stands in the
 *  northern round of the playground, clear of the swings and of everything around the old slide. */
export function walshTower(k: Kit) {
  const p = k.at(-1544.6, 659.8), D = p.draw, T = 0x2fa3a8, DK = 0x1f7f88, O = 0xe07a3c, ST = 0x8d979b;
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
  playground(k.at(-1717.4, 1465.6, -0.707), { size: 2, seed: 3, w: 17, d: 12 });
  ironFence(k, [[-1696.4, 1467.6], [-1711.2, 1454.9], [-1733.5, 1435.8], [-1749.6, 1422]], { h: 1.3, gates: [[-1711.2, 1454.9], [-1741, 1429.4]], gap: 3 });
  parkSign(k.at(-1744.6, 1429.6, 0.86), { name: 'DEAN PLAYGROUND' }); for (const [x, z, a] of [[-1728.6, 1458.2, -0.8], [-1733.6, 1449.6, 0.86], [-1740.6, 1443.8, 0.86]]) bench(k.at(x, z, a));
}
export const park529 = (k: Kit) => parkSign(k.at(-2672.5, 853.5, Math.PI - 0.6), { name: 'PARK NO. 529', lines: ['CHICAGO PARK DISTRICT'] });
