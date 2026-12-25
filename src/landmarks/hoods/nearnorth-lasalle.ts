import { M } from '../../game/art';
import type { Shape } from '../../world/build/shape';
import { glaze } from '../exteriors/facade';
import type { Kit } from '../exteriors/kit';
import { bar, type XZ } from '../exteriors/roofs';
import { iron } from '../exteriors/townhouses';
import { B, CUT, parts, sheet, strip, whole } from './nearnorth-kit';

/** LaSalle Drive between Division and Oak, after the photos of the county assessor (2007). The other houses of these two blocks have pages. */
const DARK = 0x25282b, SLATE = 0x3f454c, LIME = 0xd9cfba;

/** 1152 N LaSalle, 1987: two houses of tan brick face each other over a court behind an iron gate, rows of tall sashes over a closed foot, an evergreen on each side. */
export function court(k: Kit) {
  const TAN = 0xb59a84, H = 9.8;
  const body = (ring: XZ[], front: number, inner: number) => whole(k, { ring, y: 5.25, h: H, wall: TAN, coping: 0xc9b8a4, parapet: 0.5, roof: 0xb7b2a6 }, (S, l, i) => {
    const L = l / 2; sheet(S, -L, L, -1, H, i === front || i === inner ? TAN : 0xa28a76, B); if (i !== front && i !== inner) return;
    if (i === front) { for (const y of [2.75, 6.05, H - 0.4]) S.box(0.05, y, 0, 0.18, 0.2, l, 0xc9b8a4, CUT, 'k'); for (const z of [-1.9, 1.9]) strip(S, z, 1.3, 0.7, 0.6, 1, { frame: DARK }); for (const [f, y, h] of [[0, 3.1, 2.6], [1, 6.4, 2.3]] as const) for (const [j, z] of parts(-L + 0.8, L - 0.8, 5).entries()) { glaze(S, 0.04, y, y + h, z - 0.62, z + 0.62, 2, 4, { glass: 0x38464d, bar: 0x2e3134, lit: 0.4, seed: j + f * 7, wide: 0.07 }); } return; }
    for (const [j, z] of parts(-L, L, Math.round(l / 3)).entries()) { for (const y of [3.3, 6.4]) glaze(S, 0.04, y, y + 2.1, z - 0.9, z + 0.9, 3, 3, { glass: 0x38464d, bar: 0x2e3134, seed: j + y, wide: 0.07 }); if (j % 3 === 1) { strip(S, z, 0.15, 1, 2.2, 1, { frame: DARK, glass: 0x4a3a34, lit: 0, seed: j }); S.box(0.35, 2.6, z, 0.7, 0.1, 1.5, 0x3a4a44, 0); } }
  });
  body([[1372.9, 1829.6], [1373, 1837.1], [1395.2, 1836.5], [1395.2, 1837.6], [1401.2, 1837.5], [1401, 1828.9]], 4, 1); body([[1373.1, 1843.2], [1373.2, 1850.6], [1401.2, 1849.8], [1401, 1841.6], [1395, 1841.7], [1395, 1842.9]], 2, 5);
  // The gate, one wing open.
  const p = k.at(1400.6, 1839.55, 0), S = p.draw; iron(S, 0, 0.75, 2.05, 0, 2.3, DARK, 0.16); iron(S, 0, -2.05, -0.85, 0, 2.3, DARK, 0.16); for (const z of [-0.85, 0.75]) S.box(0, 1.35, z, 0.09, 2.7, 0.09, DARK); p.fence(0, 0.75, 0, 2.05, -0.2, 2.3); p.fence(0, -2.05, 0, -0.85, -0.2, 2.3);
  for (let i = 0; i < 6; i++) { const a = (Math.PI * i) / 6, b = (Math.PI * (i + 1)) / 6; bar(S, [0, 2.35 + Math.sin(a) * 0.75, Math.cos(a) * 2.05], [0, 2.35 + Math.sin(b) * 0.75, Math.cos(b) * 2.05], 0.07, DARK); }
  for (const z of [-3, 3]) { const y = p.under(1.3, z); S.cyl(1.3, z, y, y + 0.55, 0.3, 0.36, 8, 0x4a4744, CUT); S.cyl(1.3, z, y + 0.5, y + 2.4, 0.42, 0.05, 7, 0x35523a, M.FOLIAGE); p.post(1.3, z, 0.34, y - 0.1, y + 1.4); }
}

/** 1034 and 1036 N LaSalle, 1892: a pair of brownstone arches below, red brick above; one ends in a tall brick gable, the other in a slate roof with a dormer over a white oriel. */
export function pair(k: Kit) {
  const RED = 0x964a38, BRN = 0x7d5a4a, y = 5.4;
  const arch = (S: Shape, z: number, r: number, spring: number, back: number, code: number) => { const m = 10, q = (t: number, s: number, x: number) => [x, spring + Math.sin(t) * s, z + Math.cos(t) * s]; for (let e = 0; e < m; e++) { const a = (Math.PI * e) / m, b = (Math.PI * (e + 1)) / m; S.quad(q(a, r + 0.42, 0.12), q(a, r, 0.12), q(b, r, 0.12), q(b, r + 0.42, 0.12), e % 2 ? 0x8a6656 : 0x74503f, CUT); S.tri([0.09, spring, z], q(b, r, 0.09), q(a, r, 0.09), back, code); } };
  const house = (ring: XZ[], n: number) => {
    const eave = 7.5, { p } = whole(k, { ring, y, h: eave, wall: RED, side: 0x8d6a58, coping: SLATE, parapet: 0.05, roof: SLATE } as Parameters<typeof whole>[1], (S, l, i) => {
      const L = l / 2; sheet(S, -L, L, -1, eave, i === 2 ? RED : 0x8d6a58, B); if (i !== 2) return;
      sheet(S, -L, L, -1, 3.7, BRN, M.HEWN, 0.05); S.box(0.1, 3.8, 0, 0.3, 0.22, l, 0x8a6656, CUT, 'k');
      arch(S, 1.05, 1.1, 1.75, 0x35424a, M.GLASS); sheet(S, -0.05, 2.15, 0.9, 1.75, 0x35424a, M.WINDOW, 0.09); S.box(0.1, 0.85, 1.05, 0.25, 0.16, 2.5, 0x8a6656, CUT); sheet(S, 1.01, 1.09, 0.9, 2.8, DARK, 0, 0.1);
      arch(S, -1.6, 0.72, 1.9, 0x2a2220, 0); sheet(S, -2.32, -0.88, 0, 1.9, 0x2a2220, 0, 0.09); strip(S, -1.6, 0.15, 0.85, 1.95, 1, { frame: 0x4a2f26, glass: 0x5a3a2c, lit: 0, x: 0.1 }); S.box(0.5, 0.05, -1.6, 0.9, 0.25, 1.7, 0x8a6656, CUT, 'b');
      if (n) { for (const z of [-1.3, 1.3]) { strip(S, z, 4.5, 1.05, 1.95, 1, { frame: 0xe8e4da, seed: z, rail: 0.5 }); for (const s of [1, -1]) sheet(S, z + s * 0.82 - 0.2, z + s * 0.82 + 0.2, 4.45, 6.5, 0x2b3230, 0, 0.05); S.box(0.06, 6.65, z, 0.2, 0.25, 1.3, LIME, CUT); } }
      else { S.box(0.55, 5.4, 0.4, 1.1, 2.5, 2.5, 0xe4dfd2, 0); for (const z of [-0.35, 0.4, 1.15]) strip(S, z, 4.75, 0.62, 1.55, 1, { frame: 0xf0ece2, x: 1.1, seed: z, rail: 0.5 }); S.box(0.6, 6.75, 0.4, 1.3, 0.2, 2.8, 0xd4cdbc, 0); S.box(0.55, 4.05, 0.4, 0.95, 0.24, 2.3, 0xd4cdbc, 0); strip(S, -1.9, 4.5, 0.85, 1.95, 1, { frame: 0xe8e4da, rail: 0.5 }); }
    });
    // Slate from the edge of the wall up and back, a brick gable or a dormer in it.
    const c = ring.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0]), x = ring[2][0] - c[0], w = 2.8, S = p.draw, top = 11.4;
    S.quad([x + 0.12, eave, w], [x + 0.12, eave, -w], [x - 1.9, top, -w], [x - 1.9, top, w], SLATE, M.SHINGLE); S.quad([x - 1.9, top, w], [x - 1.9, top, -w], [-x + 0.2, top - 0.5, -w], [-x + 0.2, top - 0.5, w], 0x77736b, CUT);
    for (const s of [1, -1]) { const q = [[x + 0.12, eave, s * w], [x - 1.9, top, s * w], [-x + 0.2, top - 0.5, s * w], [-x + 0.2, eave, s * w]] as const; if (s > 0) S.quad([...q[3]], [...q[0]], [...q[1]], [...q[2]], 0x8d6a58, B); else S.quad([...q[0]], [...q[3]], [...q[2]], [...q[1]], 0x8d6a58, B); } S.quad([-x, eave, -w], [-x, eave, w], [-x, top - 0.5, w], [-x, top - 0.5, -w], 0x8d6a58, B);
    p.block([[-x, -w], [x - 1.9, -w], [x - 1.9, w], [-x, w]], eave - 0.2, top - 0.3); S.box(x - 0.1, eave, 0, 0.5, 0.26, w * 2, 0x54504a, 0);
    p.frame(x + 0.05, 0, n ? 0 : 0.5, 0); const D = p.draw, r = n ? 1.75 : 1.05, e = n ? 9.3 : 9.5, t = n ? 12.6 : 11.7; D.box(-0.9, (eave + e) / 2, 0, 1.9, e - eave, r * 2, n ? RED : 0xded8ca, n ? B : 0, 'b'); D.tri([0.05, e, r], [0.05, e, -r], [0.05, t, 0], n ? RED : 0xded8ca, n ? B : 0); for (const s of [1, -1]) { bar(D, [0.1, e - 0.12, s * (r + 0.12)], [0.1, t + 0.12, 0], 0.2, n ? LIME : 0x8d877a, CUT); if (s > 0) D.quad([0.05, e, r], [-2.4, e, r], [-2.4, t, 0], [0.05, t, 0], SLATE, M.SHINGLE); else D.quad([-2.4, e, -r], [0.05, e, -r], [0.05, t, 0], [-2.4, t, 0], SLATE, M.SHINGLE); }
    for (const z of n ? [-0.55, 0.55] : [0]) strip(D, z, eave + 0.45, n ? 0.85 : 1.1, 1.5, 1, { frame: 0xe8e4da, x: 0.06, rail: 0.5 }); if (n) sheet(D, -0.6, 0.6, 9.75, 10, LIME, CUT, 0.08); p.frame();
  };
  house([[1388.9, 2035.1], [1389, 2040.65], [1405.05, 2040.4], [1405, 2034.75]], 0); house([[1389, 2040.75], [1389, 2046.1], [1405.1, 2045.85], [1405.1, 2040.45]], 1);
}
