import type { Game } from '../../game/game';
import { clear, quarter } from '../exteriors/kit';
import * as A from './goldcoast-astor';
import * as E from './goldcoast-astor2';

/** Gold Coast: what is added by hand to schools, churches, parks and houses, see world/book/goldcoast.ts for the walls themselves. */
export function goldcoast(g: Game) {
  clear(g, 1882.5, 1197.4, 4.5, { trees: false, furniture: false, buildings: true }); // 1449 Astor: its porch is one storey, on the map it goes up to the roof
  quarter(g, 'gc-astor', 1865, 1450, [
    ['gc-astor1240', 1880, 1628, 230, A.astor1240, A.astor1242, A.astor1244, A.astor1246, A.astor1250],
    ['gc-astor1345', 1869, 1406, 230, A.astor1349, A.astor1347, A.astor1345, A.astorCourt],
    ['gc-astor1404', 1847, 1322, 230, A.astor1404, A.astor1406, A.astor1412],
    ['gc-astor1432', 1844, 1232, 230, A.astor1432, A.astor1434, A.astor1436, A.astor1442, A.astor1444],
    ['gc-astor1400', 1836, 1343, 230, E.astor1400],
    ['gc-astor1421', 1874, 1270, 230, E.astor1421, E.astor1425, E.astor1427, E.astor1429, E.astor1431],
    ['gc-astor1435', 1873, 1218, 230, E.astor1435, E.astor1443, E.astor1447, E.astor1449],
    ['gc-astor1455', 1874, 1184, 230, E.astor1455],
  ]);
}
