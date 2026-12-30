import type { Game } from '../../game/game';
import { M } from '../../game/art';
import { group, type Kit } from '../exteriors/kit';
import { dressed, type Part } from './lincolnnorth-dress';

/** What the map has in Lakeview East and Lincoln Park north of Fullerton and the county's picture from the air of 2025 has no longer: a roof before the building site at Clybourn Avenue, a hut of 28 m² before the shops at
 *  Wolcott Avenue and Diversey Parkway, two tents of the survey of 2022 on Wayne Avenue. */
const GONE: [number, number][][] = [
  [[-2299.5, -1283], [-2294, -1276], [-2279, -1288.8], [-2284.6, -1295]],
  [[-2089.5, -1348.5], [-2090.2, -1357.2], [-2095.4, -1357], [-2095, -1348.2]],
  [[-1023.4, -970.6], [-1022.8, -954], [-1017.2, -954], [-1017.4, -970.6]],
  [[-1022.8, -952.2], [-1022.6, -940], [-1017, -940], [-1017.2, -952.2]],
];
/** 524 Briar Place at Cambridge Avenue: red tiles only along the edge of a white roof, as from the air. */
const TILES = (door?: number): Part[] => [{ mansard: 0x8a4a3e, h: 1.3, trim: 0x5d4038 }, ...(door === undefined ? [] : [{ door, over: 'stone' } as Part])];
/** 614 Fullerton Parkway: the square corner of the red house carries a steep roof of red tiles with a knob (street photo of 2019). */
function spire(k: Kit) {
  const D = k.at(446.8, -633.4).draw, y = 11.7, r = 1.95, h = 4.6, C = [[-r, r], [r, r], [r, -r], [-r, -r]]; D.box(0, y - 0.1, 0, r * 2 - 0.1, 0.4, r * 2 - 0.1, 0x6f352f, M.CONCRETE);
  C.forEach(([a, b], i) => { const [c, d] = C[(i + 1) % 4]; D.tri([a, y + 0.1, b], [c, y + 0.1, d], [0, y + h, 0], 0x7d423b, M.SHINGLE); }); D.ball(0, y + h + 0.1, 0, 0.16, 0.3, 0.16, 6, 0x6f352f);
}
export function rest(g: Game) {
  group(g, 'ln:spire614', 447, -633, 260, spire);
  for (const ring of GONE) g.world.clearing(ring, { trees: false, furniture: false, cars: false, buildings: true, doors: true });
  dressed(g, 'ln:briar524', 580, -2100, [{ q: [575.18, -2124.1, 576.43, -2089.95], H: 12.8, y: 3.3, u: 2.95, it: TILES() }, { q: [576.43, -2089.95, 579.31, -2087.49], H: 12.8, y: 3.3, u: 2.95, it: TILES() }, { q: [579.31, -2087.49, 596.68, -2088.11], H: 12.8, y: 3.3, u: 2.95, it: TILES(0.5) }]);
}
