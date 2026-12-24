import { M } from '../../game/art';
import { curtain, each, mine, volume } from '../exteriors/facade';
import type { Kit } from '../exteriors/kit';
import { inset, type XZ } from '../exteriors/roofs';

export const OPTIMA: XZ[] = [[247.75, -2774.69], [248.28, -2756.22], [251.93, -2756.31], [252.86, -2729.96], [308.63, -2730.26], [308.12, -2737.43], [352.1, -2738.09], [315.45, -2819.29], [284.09, -2819.0], [284.47, -2775.54]];
/** Optima Lakeview, 3478 N Broadway, 2022: five storeys of bronze glass between piers of brown brick, a parapet of pierced brick, and two storeys of glass set back on top of them. */
export function optima(k: Kit) {
  const p = k.at(300, -2775, 0, 4.75), brown = 0x6f5c54, dark = 0x35302e, bronze = 0x6b5a4c, G = 4.7, T = 17.4, R = mine(p, OPTIMA), up = mine(p, inset(OPTIMA, 3.4)), top = mine(p, inset(OPTIMA, 3.7));
  volume(p, R, -0.6, T, brown, M.BRICK, { roof: 0x8b867c, parapet: 1.1 }); volume(p, up, T - 1.2, 23.6, dark, 0, { roof: 0x77726a, parapet: 0.4 }); volume(p, top.map(([x, z]): XZ => [x * 0.3 - 4, z * 0.3 + 2]), 23, 25.8, 0x4a4643, 0);
  each(p, R, (S, l, i) => {
    if (l < 5) return; const n = Math.max(1, Math.round(l / 8.4)), u = l / n, street = i === 5 || i === 6 || i === 3 || i === 9;
    // Ground floor: glass between dark posts, a thin roof over it on the streets.
    S.box(0.03, G / 2 - 0.1, 0, 0.1, G, l, dark, 0, 'k'); for (let j = 0; j < n; j++) curtain(S, 0.1, 0.4, G - 0.7, -l / 2 + u * j + 0.5, -l / 2 + u * (j + 1) - 0.5, 4, 1, { seed: i * 9 + j, lit: street ? 0.8 : 0.3, glass: 0x3c4446, bar: dark });
    S.box(street ? 0.6 : 0.12, G - 0.2, 0, street ? 1.2 : 0.24, 0.28, l, dark, 0, 'k');
    for (let j = 0; j < n; j++) {
      const z = -l / 2 + u * (j + 0.5), w = u * 0.68, deep = (j + i) % 3 === 1;
      curtain(S, 0.06, G + 0.25, T - 2.1, z - w / 2, z + w / 2, 4, 8, { seed: i * 7 + j, lit: 0.35, glass: 0x7a6248, bar: bronze });
      for (let f = 1; f < 4; f++) { const y = G + 0.25 + (f * (T - 2.35 - G)) / 4; S.box(0.14, y, z, 0.12, 0.42, w, 0x5a4a42, 0, 'k'); if (deep) { S.box(0.55, y + 0.05, z, 0.9, 0.16, w * 0.5, dark, 0, 'k'); S.box(1, y + 0.62, z, 0.04, 1, w * 0.5, 0x59636a, M.GLASS, 'k'); } }
    }
    // Pierced brick all along the edge: two rows of small dark holes, set like a weave.
    S.box(0.2, T - 1, 0, 0.4, 2, l + 0.4, 0x7a665c, M.BRICK, 'k'); const m = Math.round(l / 0.95); for (const r of [0, 1]) for (let j = 0; j < m; j++) { const z = -l / 2 + ((j + (r ? 0.75 : 0.25)) * l) / m, y = T - 1.5 + r * 0.66; S.quad([0.42, y, z + 0.27], [0.42, y, z - 0.27], [0.42, y + 0.38, z - 0.27], [0.42, y + 0.38, z + 0.27], 0x241f1d); }
  });
  each(p, up, (S, l, i) => { if (l < 4) return; curtain(S, 0.05, T - 0.2, 23.1, -l / 2 + 0.2, l / 2 - 0.2, Math.round(l / 1.9), 2, { seed: i, lit: 0.4, glass: 0x7a6650, bar: bronze }); S.box(0.25, 23.4, 0, 0.6, 0.5, l + 0.6, dark, 0, 'k'); S.box(0.1, 20.2, 0, 0.2, 0.36, l, dark, 0, 'k'); });
}
