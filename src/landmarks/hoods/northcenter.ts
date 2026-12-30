import type { Game } from '../../game/game';
import { avenue } from './northcenter-ave';
import { belmont } from './northcenter-ave-belmont';
import { damen } from './northcenter-ave-damen';
import { irving } from './northcenter-ave-irving';
import { western } from './northcenter-ave-western';
import { bell } from './northcenter-bell';
import { benedict } from './northcenter-benedict';
import { churches } from './northcenter-churches';
import { doors } from './northcenter-doors';
import { firehouses } from './northcenter-fire';
import { hamilton } from './northcenter-hamilton';
import { hamlin } from './northcenter-hamlin';
import { clybourn } from './northcenter-clybourn';
import { corners } from './northcenter-corners';
import { oakley } from './northcenter-oakley';
import { lincoln } from './northcenter-lincoln';
import { larchmont } from './northcenter-larchmont';
import { later } from './northcenter-later';
import { newer } from './northcenter-new';
import { parks } from './northcenter-parks';
import { roscoe } from './northcenter-roscoe';
import { schools } from './northcenter-schools';
import { seeley } from './northcenter-seeley';
import { village } from './northcenter-village';
import { stBenedict } from './northcenter-stben';

/** North Center: what is added by hand to schools, churches, parks and houses, see world/book/northcenter.ts for the walls themselves. */
export function northcenter(g: Game) {
  benedict(g); schools(g); churches(g); firehouses(g); parks(g); corners(g); stBenedict(g); roscoe(g); hamlin(g); clybourn(g); newer(g); later(g); village(g); oakley(g); bell(g); larchmont(g); lincoln(g); doors(g); hamilton(g); seeley(g); avenue(g); western(g); belmont(g); damen(g); irving(g);
}
