import type { Game } from '../../game/game';
import { clear, group } from '../exteriors/kit';
import { carmel, lakeView, methodist, swedish, trinity } from './wrigleyville-churches';
import { academy, garden, merlo } from './wrigleyville-civic';

/** Wrigleyville and Northalsted: what is added by hand to schools, churches, parks and houses, see world/book/wrigleyville.ts for the walls themselves. */
export function wrigleyville(g: Game) {
  /** Built here from the ground up instead of the mapped box, whose middle is in this ring. */
  const own = (x: number, z: number) => clear(g, x, z, 5, { trees: false, furniture: false, buildings: true });
  own(242.4, -2257); group(g, 'w:carmel', 245.7, -2256, 'chunk', carmel); clear(g, 245.7, -2233, 9, { furniture: false });
  own(186, -3066); group(g, 'w:lakeview', 189, -3062, 'chunk', lakeView); for (const [x, z, r] of [[208, -3061, 7], [203, -3072, 6], [196, -3047, 4]]) clear(g, x, z, r, { furniture: false });
  own(-839.5, -3046.5); group(g, 'w:trinity', -840, -3042, 'chunk', trinity); for (const x of [-848, -841]) clear(g, x, -3019, 6, { furniture: false });
  own(-899.6, -3040.6); group(g, 'w:swedish', -900, -3038, 'chunk', swedish); clear(g, -899.6, -3018, 7, { furniture: false });
  own(423.8, -2552.5); group(g, 'w:methodist', 424, -2547, 'chunk', methodist); clear(g, 446, -2543, 7, { furniture: false });
  own(312.6, -2257.4); group(g, 'w:merlo', 314, -2250, 'chunk', merlo); clear(g, 314, -2234, 7, { furniture: false });
  group(g, 'w:academy', 195, -2240, 260, academy); group(g, 'w:garden', 281, -2240, 220, garden);
}
