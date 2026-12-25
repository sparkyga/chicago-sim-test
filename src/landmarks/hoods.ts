import type { Game } from '../game/game';
import { broadway } from './hoods/broadway';
import { bucktown } from './hoods/bucktown';
import { civic } from './hoods/civic';
import { depaul } from './hoods/depaul';
import { goldcoast } from './hoods/goldcoast';
import { gooseisland } from './hoods/gooseisland';
import { lakevieweast } from './hoods/lakevieweast';
import { lakeviewwest } from './hoods/lakeviewwest';
import { lincolneast } from './hoods/lincolneast';
import { lincolnnorth } from './hoods/lincolnnorth';
import { lincolnwest } from './hoods/lincolnwest';
import { nearnorth } from './hoods/nearnorth';
import { northcenter } from './hoods/northcenter';
import { western } from './hoods/western';
import { oldtown } from './hoods/oldtown';
import { parks } from './hoods/parks';
import { cityPlaygrounds } from './hoods/playgrounds';
import { racine } from './hoods/racine';
import { southport } from './hoods/southport';
import { ukrainian } from './hoods/ukrainian';
import { westtown } from './hoods/westtown';
import { today } from './hoods/today';
import { wickerpark } from './hoods/wickerpark';
import { wrigleyville } from './hoods/wrigleyville';
import { towersnorth } from './hoods/towersnorth';
import { towerssouth } from './hoods/towerssouth';
import { streetsnorth } from './hoods/streetsnorth';
import { streetssouth } from './hoods/streetssouth';

/** The neighborhoods, one file each: whatever schools, churches, parks and houses have that the map and the rules do not know. */
export function hoods(g: Game) {
  for (const f of [lakeviewwest, lakevieweast, broadway, wrigleyville, southport, northcenter, bucktown, wickerpark, today, ukrainian, westtown, gooseisland, depaul, lincolnnorth, lincolnwest, lincolneast, parks, oldtown, goldcoast, nearnorth, towersnorth, towerssouth, streetsnorth, streetssouth, western, racine, civic, cityPlaygrounds]) f(g);
}
