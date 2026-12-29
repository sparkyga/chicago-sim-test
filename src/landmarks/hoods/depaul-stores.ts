import { M } from '../../game/art';
import type { Game } from '../../game/game';
import { glaze } from '../exteriors/facade';
import { group, type Kit } from '../exteriors/kit';
import type { XZ } from '../exteriors/roofs';
import { words } from '../exteriors/townhouses';
import { shop } from './goldcoast-shops';
import { B, CUT, parts, sheet, strip, whole } from './nearnorth-kit';

const INK = 0x26292b, LIME = 0xcbc3b2, GONE = { trees: false, furniture: false, buildings: true, doors: true, roofs: true };

/** Outlines on the map, by building: from corner to corner with the wall on the right hand. A mapped house whose middle lies in one goes. */
const RINGS: Record<string, XZ[]> = {
  furniture: [[-294.42, -789.65], [-294.11, -774.61], [-274.13, -775.06], [-273.79, -755.05], [-263.99, -755.4], [-264.1, -761.56], [-251.51, -761.7], [-252.17, -790.51]],
  station: [[-567.95, -1346.2], [-567.31, -1330.95], [-562.78, -1324.68], [-560.97, -1322.22], [-556.71, -1322.34], [-556.06, -1308], [-547.37, -1308.39], [-537.48, -1306.95], [-537.74, -1312.89], [-533.32, -1313.16], [-534.71, -1348.68], [-542.18, -1348.43]],
};
/** 2455 North Sheffield, a furniture store built in 2013 after the old one had to come down in 2012: two tall floors on a corner lot, its parking place in the angle before the door. Outline and height are the
 *  survey's, year, use and the parking place are in the permits, its sign too; the look of the walls is a guess. */
export function furniture(k: Kit) {
  const ring = RINGS.furniture, BR = 0x6f5a4e, H = 10.2;
  whole(k, { ring, y: 6.05, h: H, wall: BR, coping: 0x3a3d3f, roof: 0xdcdad2, parapet: 0.8 }, (S, l, i, p) => {
    const L = l / 2; sheet(S, -L, L, -1, H, BR, B); S.box(0.05, 0.05, 0, 0.1, 1.1, l, 0x9a9488, CUT, 'kb'); S.box(0.05, 4.9, 0, 0.12, 0.3, l, LIME, CUT, 'k'); S.box(0.06, H - 0.45, 0, 0.14, 0.4, l, 0x3a3d3f, 0, 'k');
    if (i === 6) { parts(-L, L, 4).forEach((z, j) => strip(S, z, 5.9, 2, 1.6, 2, { frame: INK, seed: j })); for (const z of [-6, 5]) { sheet(S, z - 1.7, z + 1.7, 0, 3.4, 0x8d9290, M.CORRUGATED, 0.03); } return; }
    if (i === 4 || i === 5) return; const n = Math.max(1, Math.round(l / 6.6)), w = l / n;
    parts(-L, L, n).forEach((z, j) => { glaze(S, 0.05, 0.6, 4.3, z - w / 2 + 0.6, z + w / 2 - 0.6, 4, 2, { glass: 0x33424a, bar: INK, lit: 0.5, seed: j + i * 5, wide: 0.13 }); glaze(S, 0.05, 5.6, 8.9, z - w / 2 + 0.6, z + w / 2 - 0.6, 4, 2, { glass: 0x3d4f58, bar: INK, lit: 0.2, seed: j + i * 5 + 30, wide: 0.13 }); });
    if (i === 2) { p.frame(...at(ring, 2, p.x, p.z)); shop(p, 5, -5, 4.9, { n: 'ROY’S FURNITURE', c: 0x3a3d3f, k: 'art', sz: 0.6 }, 3); } if (i === 0 || i === 7) words(p, 'ROY’S FURNITURE', 0.14, 9.3, i ? -12 : 0, 9, 0.9, '#f2ede0', '#3a3d3f');
  });
}
/** The frame of the wall `i` of a ring in a place at (x, z). */
const at = (r: XZ[], i: number, x: number, z: number): [number, number, number, number] => { const a = r[i], b = r[(i + 1) % r.length]; return [(a[0] + b[0]) / 2 - x, 0, (a[1] + b[1]) / 2 - z, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))]; };

/** 1141 West Diversey behind the houses, 1954: a station of the power company. Brick without a window, sunk fields between the piers, louvers high up, steel doors at the yard. */
export function station(k: Kit) {
  const ring = RINGS.station, BR = 0x8d7a62, H = 8.2;
  whole(k, { ring, y: 7.11, h: H, wall: BR, coping: LIME, roof: 0xd6d4cc, parapet: 0.6 }, (S, l, i) => {
    const L = l / 2, n = Math.max(1, Math.round(l / 5.2)), w = l / n; sheet(S, -L, L, -1, H, BR, B); S.box(0.05, 0.2, 0, 0.1, 1.4, l, 0x9a9488, CUT, 'kb'); S.box(0.07, H - 0.35, 0, 0.16, 0.35, l, LIME, CUT, 'k'); if (l < 5) return;
    for (let j = 0; j <= n; j++) S.box(0.1, H / 2, L - w * j, 0.2, H - 1.2, 0.8, BR, B, 'kb');
    parts(-L, L, n).forEach((z, j) => { if (w < 3) return; sheet(S, z - w / 2 + 0.9, z + w / 2 - 0.9, 5.2, 6.9, 0x7d8584, M.LOUVER, 0.05); S.box(0.05, 5.05, z, 0.12, 0.2, w - 1.5, LIME, CUT, 'k'); if ((j + i) % 4 === 1) { sheet(S, z - 1.2, z + 1.2, 0, 3.1, 0x55605c, M.CORRUGATED, 0.12); S.box(0.35, 3.35, z, 0.6, 0.14, 3, INK, 0); } });
  });
}
export function stores(g: Game) {
  for (const [id, x, z, f] of [['furniture', -271, -770.4, furniture], ['station', -550.3, -1324.8, station]] as [string, number, number, (k: Kit) => void][]) { g.world.clearing(RINGS[id], { cars: false, ...GONE }); group(g, `dp-${id}`, x, z, 'chunk', f); }
}
