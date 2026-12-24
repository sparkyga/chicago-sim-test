import type { Game } from '../../game/game';
import { clearWall, group, quarter } from '../exteriors/kit';
import * as C from './nearnorth-churches';
import * as S from './nearnorth-schools';

/** Near North Side: what is added by hand to schools, churches, parks and houses, see world/book/nearnorth.ts for the walls themselves. */
export function nearnorth(g: Game) {
  // These are drawn whole: the mapped house goes. A point well inside each of them.
  const gone = (...at: [number, number][]) => { for (const [x, z] of at) g.world.cut(x, z); };
  gone([1240, 2020], [1155, 2017], [380, 1635], [100, 1370], [534, 1866], [1388, 1893], [1460, 2091], [1085, 1969]);
  // Trees and lamps that the map has inside walls, canopies and doorways.
  clearWall(g, 392, 1644.7, 403, 1644.5, 9); clearWall(g, 548.6, 1905, 548.5, 1830, 4.5); clearWall(g, 1276.2, 2052.4, 1274.6, 2029, 4);

  clearWall(g, 1401.4, 1900.7, 1401.4, 1886, 5); clearWall(g, 1446.2, 2083.5, 1446.6, 2100.1, 7); clearWall(g, 1061.4, 1958, 1061.9, 1980, 6);
  clearWall(g, 139.9, 1380.3, 139.4, 1358.5, 6);

  quarter(g, 'nnpayton', 1210, 2030, [
    ['nnpayton', 1235, 2035, 'chunk', S.payton], ['nnannex', 1163, 2017, 'chunk', S.paytonAnnex], ['nnfield', 1154, 2095, 260, S.paytonField],
  ]);
  group(g, 'nnskinner', 420, 1640, 'chunk', S.skinner);
  group(g, 'nnbritish', 100, 1370, 'chunk', S.british);
  group(g, 'nnlasalle', 1395, 1893, 'chunk', C.lasalle);
  group(g, 'nnannun', 1458, 2091, 'chunk', C.annunciation);
  group(g, 'nnjoseph', 1085, 1969, 'chunk', C.joseph);
  group(g, 'nnascension', 1444, 1913, 160, C.garden);
  group(g, 'nnpolice', 535, 1870, 'chunk', S.police);
}
