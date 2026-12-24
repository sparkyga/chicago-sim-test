import type { Game } from '../../game/game';
import { clear, group } from '../exteriors/kit';
import { carmel, lakeView, methodist, swedish, trinity } from './wrigleyville-churches';
import { manor, MUMFORD, mumford } from './wrigleyville-manor';
import { ends, garden as beds, LAMPS, play, walk, wallOf } from './wrigleyville-park';
import { CLINIC, clinic, optima, OPTIMA } from './wrigleyville-new';
import { byrons, CORNER, STAND, wavelandCorner, YOUTH, youth } from './wrigleyville-irving';
import { academy, merlo, terrace } from './wrigleyville-civic';

/** Wrigleyville and Northalsted: what is added by hand to schools, churches, parks and houses, see world/book/wrigleyville.ts for the walls themselves. */
export function wrigleyville(g: Game) {
  /** Built here from the ground up instead of the mapped box, whose middle is in this ring. */
  const own = (x: number, z: number) => clear(g, x, z, 5, { trees: false, furniture: false, buildings: true });
  own(242.4, -2257); group(g, 'w:carmel', 245.7, -2256, 'chunk', carmel); clear(g, 245.7, -2233, 9, { furniture: false });
  own(186, -3066); group(g, 'w:lakeview', 189, -3062, 'chunk', lakeView); for (const [x, z, r] of [[208, -3061, 7], [203, -3072, 6], [196, -3047, 4]]) clear(g, x, z, r, { furniture: false });
  own(-839.5, -3046.5); group(g, 'w:trinity', -840, -3042, 'chunk', trinity); for (const x of [-848, -841, -835]) clear(g, x, -3019, 6, { furniture: false }); clear(g, -844, -3025, 6, { furniture: false });
  own(-899.6, -3040.6); group(g, 'w:swedish', -900, -3038, 'chunk', swedish); clear(g, -899.6, -3018, 7, { furniture: false });
  own(423.8, -2552.5); group(g, 'w:methodist', 424, -2547, 'chunk', methodist); clear(g, 446, -2543, 7, { furniture: false });
  own(312.6, -2257.4); group(g, 'w:merlo', 314, -2250, 'chunk', merlo); clear(g, 314, -2234, 7, { furniture: false });
  group(g, 'w:academy', 195, -2240, 260, academy);
  own(207.5, -2997.2); group(g, 'w:manor', 205, -2997, 'chunk', manor); g.world.clearing(MUMFORD, { trees: false, cars: false, buildings: true }); group(g, 'w:mumford', 180, -2957, 'chunk', mumford);
  g.world.clearing([[146, -2984], [186, -2984], [211, -2974], [216, -2966], [146, -2965]], { trees: false, furniture: false, cars: false, plants: true });
  group(g, 'w:terrace', 370, -2680, 200, terrace); clear(g, 370, -2680.5, 6, { furniture: false, doors: true });
  g.world.clearing(OPTIMA, { trees: false, cars: false, buildings: true }); group(g, 'w:optima', 300, -2775, 'chunk', optima);
  g.world.clearing(CLINIC, { trees: false, cars: false, buildings: true }); group(g, 'w:clinic', 68, -2868, 'chunk', clinic);
  for (const r of [YOUTH, STAND]) g.world.clearing(r, { trees: false, cars: false, buildings: true });
  group(g, 'w:youth', -455.5, -3796, 'chunk', youth); group(g, 'w:byrons', -440.5, -3814, 'chunk', byrons); clear(g, -452, -3820, 5, { furniture: false }); clear(g, -438, -3820.5, 3.5, { furniture: false });
  group(g, 'w:beds', -541, -3801, 170, beds); g.world.clearing([[-551, -3817], [-531, -3817], [-531, -3785], [-551, -3785]], { trees: false, cars: false });
  g.world.clearing(CORNER, { trees: false, cars: false, buildings: true }); group(g, 'w:corner', -693, -3238, 'chunk', wavelandCorner); clear(g, -680, -3227, 7, { furniture: false }); clear(g, -691, -3226.5, 5, { furniture: false });
  // John Kelly Park.
  clear(g, -580, -3726, 8, { furniture: false }); clear(g, -580, -3717, 7, { furniture: false });
  group(g, 'w:kellyplay', -579, -3720, 200, play); group(g, 'w:kellynorth', -576, -3790, 200, ends, (k) => walk(k, -3820, -3735), (k) => wallOf(k, -3816, -3762), (k) => wallOf(k, -3757, -3735)); group(g, 'w:kellymid', -576, -3680, 200, (k) => walk(k, -3712, -3630), (k) => wallOf(k, -3735, -3696), (k) => wallOf(k, -3691, -3631)); group(g, 'w:kellysouth', -576, -3545, 200, (k) => walk(k, -3625, -3466));
  g.world.lamps(LAMPS, 0.8);
}
