import type { Game } from '../../game/game';
import { churches } from './southport-churches';
import { parks } from './southport-parks';
import { shops } from './southport-shops';
import { roscoe } from './southport-roscoe';
import { streets } from './southport-rows';
import { schools } from './southport-schools';
import { homes } from './southport-homes';
import { tied } from './southport-tied';
import { works } from './southport-works';
import { sites } from './southport-sites';
import { alta } from './southport-alta';
import { civicFronts } from './southport-civic';
import { fronts } from './southport-fronts';
import { villas } from './southport-villas';
import { southportRest } from './southport-rest';

/** Southport Corridor and Roscoe Village: what is added by hand to schools, churches, parks and houses, see world/book/southport.ts for the walls themselves. */
export function southport(g: Game) {
  schools(g); parks(g); tied(g); churches(g); streets(g); works(g); shops(g); roscoe(g); homes(g); sites(g);
  villas(g); fronts(g); civicFronts(g); alta(g); southportRest(g);
}
