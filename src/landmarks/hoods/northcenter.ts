import type { Game } from '../../game/game';
import { benedict } from './northcenter-benedict';
import { churches } from './northcenter-churches';
import { firehouses } from './northcenter-fire';
import { corners } from './northcenter-corners';
import { parks } from './northcenter-parks';
import { roscoe } from './northcenter-roscoe';
import { schools } from './northcenter-schools';
import { stBenedict } from './northcenter-stben';

/** North Center: what is added by hand to schools, churches, parks and houses, see world/book/northcenter.ts for the walls themselves. */
export function northcenter(g: Game) {
  benedict(g); schools(g); churches(g); firehouses(g); parks(g); corners(g); stBenedict(g); roscoe(g);
}
