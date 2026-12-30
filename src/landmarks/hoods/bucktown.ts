import type { Game } from '../../game/game';
import { vacate } from '../exteriors/house';
import { group, quarter } from '../exteriors/kit';
import { CONDOS, cottage, dealer, delgados, lofts, lotties, lottiesYard, NARROW, narrow, TRIANGLE, triangle } from './bucktown-cortland';
import { bouchon, cornerBar, irazu, rooster } from './bucktown-corners';
import { angelsSchool, candies, covenant, engine35, midtown, pool, storage, webPub } from './bucktown-elston';
import { HEDWIG, hedwig } from './bucktown-hedwig';
import { ANNEX, annex, CICS, churchyard, cics, DRUMMOND, drummond, hedwigSchool, PULASKI, pulaski, RECTORY, rectory, SCHOOL } from './bucktown-schools';
import { boards, boards512, churchill, churchillGround, ehrler, ehrlerGround, seniors } from './bucktown-parks';
import { ARMITAGE, armitage } from './bucktown-armitage';
import { DAMEN, damen } from './bucktown-damen';
import { DAMEN_FRONTS } from './damen-fronts';
import { FULLERTON } from './fullerton-fronts';
import { fronts } from './photo-kit';
import { SIDES } from './side-fronts';
import { WEBSTER } from './webster-fronts';
import { WESTERN } from './western-fronts';
import { DAMEN2, damen2 } from './bucktown-damen2';
import { HOYNE } from './bucktown-hoyne';
import { MILWAUKEE, milwaukee } from './bucktown-milwaukee';
import { cells } from './bucktown-roofs';
import { electronics, glue, grocery, lights, NEAR, STORAGE, STORES, stores, tees } from './bucktown-stores';
import { strip } from './bucktown-walls';
import { bucktownRest } from './bucktown-rest';

/** Bucktown: what is added by hand to schools, churches, parks and houses, see world/book/bucktown.ts for the walls themselves. */
export function bucktown(g: Game) {
  vacate(g, HEDWIG, [-2543, -199], 12); g.world.lowerFar([[-2562, -230], [-2525, -230], [-2525, -168], [-2562, -168]], 25, 25); group(g, 'hedwig', -2543, -197, 'chunk', hedwig);
  for (const r of [PULASKI, ANNEX, DRUMMOND, SCHOOL, CICS, RECTORY]) strip(g, r);
  group(g, 'pulaski', -2790, 140, 'chunk', pulaski, annex); group(g, 'drummond', -2032, 473, 'chunk', drummond);
  quarter(g, 'hedwigs', -2550, -260, [['hedwigschool', -2540, -280, 'chunk', hedwigSchool], ['cics', -2578, -280, 'chunk', cics], ['rectory', -2544, -250, 'chunk', rectory], ['churchyard', -2535, -200, 'chunk', churchyard]]);
  churchillGround(g); ehrlerGround(g); group(g, 'churchill', -2235, 615, 260, churchill); group(g, 'seniors', -2953, -338, 240, seniors); group(g, 'ehrler', -2795, 407, 240, ehrler); group(g, 'dontfret', -2744, 621, 160, boards); group(g, 'park512', -1563, 589, 160, boards512);
  g.world.clearing([[-2462, -690], [-2440, -690], [-2440, -668], [-2462, -668]], { trees: false, furniture: false, cars: false, buildings: true }); group(g, 'midtown', -2420, -615, 'chunk', midtown); g.world.clearing([[-2490, -667], [-2400, -662], [-2453, -711]], { cars: true }); group(g, 'midtownpool', -2450, -680, 260, pool); group(g, 'storage', -1417, 199, 600, storage); group(g, 'candies', -3121, 312, 260, candies); g.world.clearing([[-2282, 405], [-2273.5, 405], [-2273, 432], [-2282, 432]], { cars: false }); strip(g, [[-2273.27, 404.74], [-2272.58, 432.33], [-2272.4, 432.33], [-2273.1, 404.74]]); group(g, 'engine35', -2270, 420, 220, engine35); group(g, 'covenant', -2356, 10, 420, covenant); group(g, 'webpub', -2394, -164, 140, webPub); group(g, 'angelsschool', -1792, 594, 260, angelsSchool);
  strip(g, [[-1656.82, 445.62], [-1656.6, 446.4], [-1650.9, 446.3], [-1650.88, 445.51]]); g.world.clearing([[-1657, 441.5], [-1650.6, 441.5], [-1650.6, 445.6], [-1657, 445.6]], { cars: false, plants: true }); group(g, 'cottage', -1653.8, 446, 160, cottage);
  strip(g, [[-2176.79, 460.37], [-2176.23, 485.82], [-2169.22, 485.57], [-2169.76, 457.83], [-2174.94, 457.94]]); group(g, 'lotties', -2177, 465, 200, lotties); g.world.clearing([[-2169.2, 458.2], [-2163.4, 458.2], [-2163.4, 479], [-2169.2, 479]], { cars: false }); group(g, 'lottiesyard', -2166, 468, 160, lottiesYard); vacate(g, TRIANGLE, [-1682, -46], 30); g.world.lowerFar([[-1700, -75], [-1635, -75], [-1635, 0], [-1700, 0]], 4.6); vacate(g, CONDOS, [-1693, -145], 12); g.world.lowerFar(CONDOS, 26.8, 0); group(g, 'trianglesquare', -1690, -60, 'chunk', triangle); group(g, 'dealer', -2524, -812, 420, dealer);
  g.world.clearing([[-2922, 499], [-2907, 513.5], [-2901.5, 513], [-2902, 485], [-2905, 485], [-2906, 508], [-2920, 497]], { cars: false }); group(g, 'irazu', -2908, 503, 200, irazu); group(g, 'cornerbar', -2720, -223, 180, cornerBar); group(g, 'bouchon', -2300, 269.5, 160, bouchon);
  g.world.clearing([[-2985, 506], [-2952, 533], [-2932, 511], [-2965, 485]], { cars: false }); group(g, 'lofts1880', -2959, 509, 'chunk', lofts);
  vacate(g, NARROW, [-2316, 99.8], 2.5); group(g, 'damen2044', -2316, 100, 'chunk', narrow);
  group(g, 'delgados', -3082, 555, 150, delgados);
  g.world.clearing([[-3098, 129], [-3091, 129], [-3091, 140], [-3098, 140]], { furniture: false, cars: false }); group(g, 'rooster', -3090, 134, 150, rooster);
  damen(g); quarter(g, 'bk-damen', -2300, 20, DAMEN); damen2(g); quarter(g, 'bk-damen2', -2300, 420, DAMEN2); armitage(g); quarter(g, 'bk-armitage', -2400, 200, ARMITAGE); milwaukee(g); quarter(g, 'bk-milwaukees', -2840, 575, MILWAUKEE); for (const q of HOYNE) group(g, ...q);
  stores(g); for (const q of [...STORES, ...NEAR]) group(g, ...q); group(g, 'bk-electronics', -1606, 86, 240, electronics); group(g, 'bk-grocery', -1554, -102, 'chunk', grocery); group(g, 'bk-lights', -1394, 478, 700, lights);
  for (const q of STORAGE) group(g, ...q); group(g, 'bk-glue', -2868, -560, 200, glue); group(g, 'bk-tees', -2367, -403, 160, tees);
  for (const [id, x, z, r, part] of cells()) group(g, id, x, z, r, part);
  bucktownRest(g);
  fronts(g, [...DAMEN_FRONTS, ...FULLERTON, ...WESTERN, ...WEBSTER, ...SIDES]);
}
