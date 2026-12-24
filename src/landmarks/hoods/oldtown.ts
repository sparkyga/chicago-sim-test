import type { Game } from '../../game/game';
import { C } from '../../world/classes';
import { clearWall, group } from '../exteriors/kit';
import { repave } from '../ground';
import { burtonrow, gardenGate, wings } from './oldtown-burton';
import { engine22, nearnorthlib } from './oldtown-civic';
import { alehouse, threecrosses, willow, yondorf } from './oldtown-corners';
import { grounds } from './oldtown-grounds';
import { crilly } from './oldtown-crilly';
import { corner172, dates, gables, gardenwalls, goldgarden, names, stjames, studio309, wacker } from './oldtown-triangle';
import { carling, haas, marshall, parish, plaza, sliver, steelbox } from './oldtown-lasalle';
import { temple } from './oldtown-temple';
import { burton, emmel, glunz, hotel, sandburg, stpaul } from './oldtown-south';

/** Old Town: what is added by hand to schools, churches, parks and houses, see world/book/oldtown.ts for the walls themselves. */
export function oldtown(g: Game) {
  group(g, 'crilly', 1172, 752, 210, crilly);
  group(g, 'eugenie', 1240, 790, 210, corner172);
  group(g, 'eugeniewest', 1065, 807, 170, studio309);
  group(g, 'wellsyards', 1248, 668, 170, goldgarden);
  group(g, 'wacker', 1115, 452, 200, wacker);
  group(g, 'gables', 1155, 605, 200, gables);
  group(g, 'stjames', 1059, 717, 260, stjames);
  group(g, 'mbtemple', 837, 612, 260, temple);
  group(g, 'burton', 1352, 1214, 180, burton);
  group(g, 'burtonrow', 1350, 1214, 180, burtonrow);
  group(g, 'gardenapts0', 943, 1255, 240, wings(true, 1200, 1300), gardenGate);
  group(g, 'gardenapts1', 945, 1350, 240, wings(true, 1300, 1400));
  group(g, 'gardenapts2', 947, 1450, 240, wings(true, 1400, 1500));
  group(g, 'gardenapts3', 862, 1255, 240, wings(false, 1200, 1300));
  group(g, 'gardenapts4', 865, 1350, 240, wings(false, 1300, 1400));
  group(g, 'gardenapts5', 867, 1440, 240, wings(false, 1400, 1500));
  group(g, 'yondorf', 160, 990, 300, yondorf);
  group(g, 'threecrosses', 1003, 405, 240, threecrosses);
  group(g, 'alehouse', 1198, 997, 180, alehouse);
  group(g, 'willowcorner', 1248, 643, 180, willow);
  group(g, 'glunz', 1275, 1768, 170, glunz);
  group(g, 'emmel', 1290, 1401, 170, emmel);
  group(g, 'hotellincoln', 1285, 520, 900, hotel);
  group(g, 'sandburgrows', 1494, 1400, 220, sandburg);
  clearWall(g, 1427.87, 1548.13, 1428.33, 1566.58, 5);
  group(g, 'firststpaul', 1440, 1560, 260, stpaul);
  group(g, 'carling', 1385, 1146, 190, carling);
  group(g, 'marshallhotel', 1397, 1683, 190, marshall);
  group(g, 'lasalletowers', 1439, 1732, 700, haas);
  group(g, 'steelbox', 124, 1043, 260, steelbox);
  group(g, 'larrabeeplaza', 500, 264, 160, plaza);
  group(g, 'eugenietriangle', 1402, 755, 150, sliver);
  group(g, 'icparish', 1137, 1290, 150, parish);
  group(g, 'crillynames', 1189, 750, 170, names);
  group(g, 'triangledates', 1040, 650, 260, dates);
  group(g, 'fernwall', 874, 777, 170, gardenwalls(true));
  group(g, 'lincolnwall', 1146, 433, 170, gardenwalls(false));
  { const apron: [number, number][] = [[487.4, 200.6], [502.3, 200.6], [502.3, 209.3], [487.4, 209.5]]; g.world.clearing(apron, { doors: true, plants: true }); repave(g, apron, { [C.LAWN]: C.PAVED, [C.GRASS]: C.PAVED }); }
  group(g, 'engine22', 500, 210, 220, engine22);
  group(g, 'nearnorthlib', 1114, 1770, 220, nearnorthlib);
  grounds(g);
}
