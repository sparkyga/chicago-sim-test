import { part } from '../core/part';
import type { Game } from '../game/game';
import { enter, type Parts } from './near';

/** The neighborhoods, one file each: whatever schools, churches, parks and houses have that the map and the rules do not know. The browser fetches a file when somebody comes near, see near.ts. What shows from far beyond
 *  the blocks, such as spires and towers with a stand-in (`Standins`), is in files of its own and there from the start. A new part is one line; then `NEAR=1 node tests/sim/run.mjs near`. */
export const HOODS: Parts = {
  lakeviewwest: part(() => import('./hoods/lakeviewwest'), (m) => m.lakeviewwest),
  lakevieweast: part(() => import('./hoods/lakevieweast'), (m) => m.lakevieweast),
  broadway: part(() => import('./hoods/broadway'), (m) => m.broadway),
  wrigleyville: part(() => import('./hoods/wrigleyville'), (m) => m.wrigleyville),
  southport: part(() => import('./hoods/southport'), (m) => m.southport),
  northcenter: part(() => import('./hoods/northcenter'), (m) => m.northcenter),
  bucktown: part(() => import('./hoods/bucktown'), (m) => m.bucktown),
  wickerpark: part(() => import('./hoods/wickerpark'), (m) => m.wickerpark),
  wickerfronts: part(() => import('./hoods/wickerpark-fronts'), (m) => m.wickerfronts),
  today: part(() => import('./hoods/today'), (m) => m.today),
  spires: part(() => import('./hoods/ukrainian-spires'), (m) => m.spires),
  ukrainian: part(() => import('./hoods/ukrainian'), (m) => m.ukrainian),
  westtown: part(() => import('./hoods/westtown'), (m) => m.westtown),
  southmends: part(() => import('./hoods/south-mends'), (m) => m.southmends),
  gooseisland: part(() => import('./hoods/gooseisland'), (m) => m.gooseisland),
  depaul: part(() => import('./hoods/depaul'), (m) => m.depaul),
  depaulfronts: part(() => import('./hoods/depaul-fronts'), (m) => m.fronts),
  lincolnnorth: part(() => import('./hoods/lincolnnorth'), (m) => m.lincolnnorth),
  mainstreets: part(() => import('./hoods/lincolnnorth-main'), (m) => m.mainstreets),
  lincolnwest: part(() => import('./hoods/lincolnwest'), (m) => m.lincolnwest),
  lincolneast: part(() => import('./hoods/lincolneast'), (m) => m.lincolneast),
  parks: part(() => import('./hoods/parks'), (m) => m.parks),
  oldtown: part(() => import('./hoods/oldtown'), (m) => m.oldtown),
  drive: part(() => import('./hoods/goldcoast-drive'), (m) => m.drive),
  towers: part(() => import('./hoods/goldcoast-towers'), (m) => m.towers),
  goldcoast: part(() => import('./hoods/goldcoast'), (m) => m.goldcoast),
  nearnorth: part(() => import('./hoods/nearnorth'), (m) => m.nearnorth),
  towersnorth: part(() => import('./hoods/towersnorth'), (m) => m.towersnorth),
  towerssouth: part(() => import('./hoods/towerssouth'), (m) => m.towerssouth),
  streetsnorth: part(() => import('./hoods/streetsnorth'), (m) => m.streetsnorth),
  streetssouth: part(() => import('./hoods/streetssouth'), (m) => m.streetssouth),
  western: part(() => import('./hoods/western'), (m) => m.western),
  racine: part(() => import('./hoods/racine'), (m) => m.racine),
  civicSpires: part(() => import('./hoods/civic-spires'), (m) => m.civicSpires),
  civic: part(() => import('./hoods/civic'), (m) => m.civic),
  milwaukeePhotos: part(() => import('./hoods/milwaukee-photos'), (m) => m.milwaukeePhotos),
  diversey: part(() => import('./hoods/diversey'), (m) => m.diversey),
  cityPlaygrounds: part(() => import('./hoods/playgrounds'), (m) => m.cityPlaygrounds),
};

export const hoods = (g: Game) => enter(g, HOODS);
