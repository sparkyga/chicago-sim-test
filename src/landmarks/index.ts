import { brought } from '../anim/wardrobe';
import type { Game } from '../game/game';
import { animals } from './animals';
import { arcade } from './arcade';
import { beachhouse } from './beachhouse';
import { benches } from './benches';
import { border } from './border';
import { bottle } from './bottle';
import { cards } from './cards';
import { conservatory } from './conservatory';
import { courts } from './courts';
import { booth } from './booth';
import { double } from './double';
import { dryer } from './dryer';
import { echo } from './echo';
import { july } from './july';
import { thirteen } from './thirteen';
import { elks } from './elks';
import { extra } from './extra';
import { exteriors } from './exteriors';
import { hoods } from './hoods';
import { fields } from './fields';
import { fishing } from './fishing';
import { flag } from './flag';
import { gap } from './gap';
import { hawk } from './hawk';
import { hunt } from './hunt';
import { ice } from './ice';
import { jobs } from './jobs';
import { lawn } from './lawn';
import { moo } from './moo';
import { musicbox } from './musicbox';
import { neighbors } from './neighbors';
import { parade } from './parade';
import { pinball } from './pinball';
import { plates } from './plates';
import { postcards } from './postcards';
import { races } from './races';
import { records } from './records';
import { ruth } from './ruth';
import { seaplanes } from './seaplanes';
import { seventeen } from './seventeen';
import { siren } from './siren';
import { skyline } from './skyline';
import { snowman } from './snowman';
import { street } from './street';
import { table } from './table';
import { trains } from './trains';
import { volley } from './volley';
import { walk } from './walk';
import { wedding } from './wedding';
import { wieners } from './wieners';
import { wrigley } from './wrigley';
import { zoo } from './zoo';

/** Hand-built places and things to do. Each module registers its own sites, people and per-frame work. */
const ALL: ((g: Game) => void)[] = [wrigley, trains, zoo, conservatory, musicbox, elks, beachhouse, wieners, hunt, jobs, exteriors, hoods, skyline, street, border, animals, neighbors, ice, fishing, courts, volley, lawn, fields, races, seaplanes, hawk, benches, bottle, dryer, table, arcade, gap, ruth, moo, parade, pinball, records, seventeen, snowman, extra, wedding, booth, double, plates, cards, walk, july, siren, thirteen, postcards, echo, flag];

/** One module failing must not take the rest of the city down with it. */
export function landmarks(g: Game) {
  for (const f of ALL) try { f(g); } catch (e) { console.error(`landmark ${f.name}`, e); }
  if (brought(g.store.data.look)) g.avatar.dress(g.store.data.look); // in something that one of them has brought
}
