import type { Game } from '../../game/game';
import { clear, clearWall, group } from '../exteriors/kit';
import { carmel, lakeView, methodist, swedish, trinity } from './wrigleyville-churches';
import { manor, MUMFORD, mumford } from './wrigleyville-manor';
import { ends, garden as beds, LAMPS, play, walk, wallOf } from './wrigleyville-park';
import { bodyshop, CLINIC, clinic, optima, OPTIMA } from './wrigleyville-new';
import { byrons, CORNER, STAND, wavelandCorner, YOUTH, youth } from './wrigleyville-irving';
import { addison } from './wrigleyville-addison';
import { clark } from './wrigleyville-clark';
import { clark37 } from './wrigleyville-clark37';
import { clark38 } from './wrigleyville-clark38';
import { CURBS, posts } from './wrigleyville-gate';
import { academy, merlo, terrace } from './wrigleyville-civic';
import { wrigleyvilleRest } from './wrigleyville-rest';
import { gracePhotos } from './grace-photos';
import { halstedPhotos } from './halsted-photos';
import { wrigleyvillePhotos } from './wrigleyville-photos';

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
  clearWall(g, 59.7, -2724.1, 60.7, -2678.7, 3, { furniture: false, trees: false }); group(g, 'w:bodyshop', 60, -2701, 'chunk', bodyshop);
  g.world.clearing(CLINIC, { trees: false, cars: false, buildings: true }); group(g, 'w:clinic', 68, -2868, 'chunk', clinic);
  for (const r of [YOUTH, STAND]) g.world.clearing(r, { trees: false, cars: false, buildings: true });
  group(g, 'w:youth', -455.5, -3796, 'chunk', youth); group(g, 'w:byrons', -440.5, -3814, 'chunk', byrons); clear(g, -452, -3820, 5, { furniture: false }); clear(g, -438, -3820.5, 3.5, { furniture: false });
  group(g, 'w:beds', -541, -3801, 170, beds); g.world.clearing([[-551, -3817], [-531, -3817], [-531, -3785], [-551, -3785]], { trees: false, cars: false });
  g.world.clearing(CORNER, { trees: false, cars: false, buildings: true }); group(g, 'w:corner', -693, -3238, 'chunk', wavelandCorner); clear(g, -680, -3227, 7, { furniture: false }); clear(g, -691, -3226.5, 5, { furniture: false });
  // Around the ballpark. No street trees stand before the hotel and the block across Addison (photographs of 2022 to 2024); narrow oaks grow in the beds of the plaza.
  for (const r of [[[-567, -3040], [-561, -3036], [-625, -3137], [-631, -3133]], [[-526, -3021], [-368, -3024], [-368, -3012], [-526, -3007]], [[-606, -3150], [-590, -3127], [-588, -3129], [-603, -3152]], [[-590, -3123], [-573, -3096], [-570, -3099], [-586, -3125]]] as [number, number][][]) g.world.clearing(r, { trees: true, furniture: false, cars: false });
  for (const [x, z, h] of [[-602.3, -3147.4, 8.4], [-599.2, -3142.4, 7.6], [-596.4, -3137.6, 8.8], [-593.6, -3132.4, 7.9], [-585.4, -3119.4, 8.2], [-581.9, -3113.9, 8.8], [-578.2, -3107.2, 7.8], [-575, -3101.9, 8.5]]) g.world.plant(x, z, h, 1.35);
  for (const [id, line, free] of CURBS) { const a = line[0], b = line[line.length - 1]; group(g, `w:posts-${id}`, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 120, posts(line, free)); }
  clark(g); clark37(g); addison(g); clark38(g);
  // John Kelly Park.
  clear(g, -580, -3726, 8, { furniture: false }); clear(g, -580, -3717, 7, { furniture: false });
  group(g, 'w:kellyplay', -579, -3720, 200, play); group(g, 'w:kellynorth', -576, -3790, 200, ends, (k) => walk(k, -3820, -3735), (k) => wallOf(k, -3816, -3762), (k) => wallOf(k, -3757, -3735)); group(g, 'w:kellymid', -576, -3680, 200, (k) => walk(k, -3712, -3630), (k) => wallOf(k, -3735, -3696), (k) => wallOf(k, -3691, -3631)); group(g, 'w:kellysouth', -576, -3545, 200, (k) => walk(k, -3625, -3466));
  g.world.lamps(LAMPS, 0.8);
  wrigleyvilleRest(g); wrigleyvillePhotos(g); halstedPhotos(g); gracePhotos(g);
}
