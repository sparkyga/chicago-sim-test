import type { Game } from '../../game/game';
import { clear, group } from '../exteriors/kit';
import { bonaventure, cabrini, presbyterian, saviour, second } from './lincolnnorth-churches';
import { clement } from './lincolnnorth-clement';
import { burwood, deming, galway, hotel, rectory } from './lincolnnorth-houses';
import { alcottPark, hartland, oval, parkWest, schaefer, supera, wrightwood, wrightwoodPark } from './lincolnnorth-parks';
import { alcott, bonaventureSchool, clementSchool, prescott, theurer } from './lincolnnorth-schools';
import { covent, demingSouth, postOffice } from './lincolnnorth-street';
import { andoHouse, gallery, terraCotta } from './lincolnnorth-works';

/** Lincoln Park north of Fullerton Avenue: what is added by hand to schools, churches, parks and houses, see world/book/lincolnnorth.ts for the walls themselves. */
export function lincolnnorth(g: Game) {
  // St. Clement is drawn whole. From far away its mapped box ends at the eaves.
  clear(g, 320.5, -918, 9, { trees: false, furniture: false, buildings: true, doors: true }); g.world.clearing([[310, -896], [331, -897], [332, -881.5], [310, -881.5]], { cars: false, doors: true }); g.world.clearing([[306, -941], [336, -941], [336, -894], [306, -894]], { cars: false }); g.world.lowerFar([[307, -940], [340, -940], [340, -894], [307, -894]], 17, 20);
  group(g, 'clement', 321, -915, 'chunk', clement);
  // So are the shrine of Mother Cabrini, the Presbyterians on Fullerton Parkway and Second Church.
  const whole = { trees: false, furniture: false, buildings: true, doors: true };
  clear(g, 843, -988, 7, whole); g.world.lowerFar([[823, -1006], [863, -1006], [863, -974], [823, -974]], 13, 16); group(g, 'cabrini', 842, -990, 'chunk', cabrini);
  clear(g, 478, -656, 9, whole); g.world.clearing([[463, -676], [496, -676], [496, -627], [463, -627]], { cars: false, doors: true }); group(g, 'lppresbyterian', 480, -650, 'chunk', presbyterian);
  clear(g, 765, -1242, 9, whole); g.world.clearing([[757, -1221], [779, -1230], [784, -1219], [762, -1210]], { cars: false, doors: true }); g.world.lowerFar([[733, -1277], [784, -1277], [784, -1216], [733, -1216]], 11, 13); group(g, 'secondchurch', 762, -1245, 'chunk', second);
  clear(g, 607, -662, 9, whole); g.world.clearing([[594, -681], [620, -681], [620, -627], [597, -627]], { cars: false, doors: true }); g.world.lowerFar([[594, -681], [620, -681], [620, -635], [594, -635]], 11, 13); group(g, 'oursaviour', 607, -655, 'chunk', saviour);
  clear(g, -1600, -1345, 9, whole); g.world.clearing([[-1621, -1371], [-1594, -1371], [-1594, -1326], [-1621, -1326]], { cars: false, doors: true }); g.world.lowerFar([[-1617, -1368], [-1577, -1368], [-1577, -1327], [-1617, -1327]], 11.4, 12); group(g, 'bonaventure', -1600, -1347, 'chunk', bonaventure);
  clear(g, -1389.4, -912, 6, whole); clear(g, -1389.4, -912, 13, { cars: false }); group(g, 'wrightwood', -1389, -912, 'chunk', wrightwood);
  // Schools, and the house of the Wrigleys.
  clear(g, -1586, -1010, 9, whole); g.world.clearing([[-1609, -986], [-1572, -986], [-1572, -979.5], [-1609, -979.5]], { cars: false, doors: true, trees: false }); group(g, 'prescott', -1590, -1010, 'chunk', prescott);
  clear(g, 333, -1062, 9, whole); group(g, 'alcott', 325, -1080, 'chunk', alcott); clear(g, 307, -1130, 6);
  clear(g, 272, -935, 9, whole); group(g, 'clementschool', 270, -940, 'chunk', clementSchool); clear(g, 285.5, -936, 3);
  group(g, 'bonaventureschool', -1699, -1343, 160, bonaventureSchool); clear(g, -1699, -1343, 7, { doors: true });
  clear(g, 874, -841, 4, whole); g.world.clearing([[861, -831], [866, -824], [888, -834], [882, -853], [876, -853]], { cars: false, doors: true }); group(g, 'theurer', 872, -841, 'chunk', theurer);
  // Deming Place beside the church, the Wrightwood Hotel, two taverns, the rectory of Our Saviour.
  for (const [x, z] of [[344.9, -907.2], [359, -905], [373.2, -905]]) clear(g, x, z, 3.5, whole); g.world.clearing([[339, -896], [378, -898], [378, -888], [339, -886]], { cars: false, doors: true }); group(g, 'deming', 358, -906, 'chunk', deming);
  clear(g, 517.3, -1112.2, 6, whole); g.world.clearing([[520, -1105], [532, -1111], [526, -1127], [518, -1124]], { trees: false, furniture: false, cars: false, doors: true }); group(g, 'wrightwoodhotel', 516, -1113, 'chunk', hotel);
  clear(g, 206.6, -1031, 4, whole); g.world.clearing([[201, -1036], [213, -1022], [213, -1017.5], [201, -1017.5]], { cars: false, furniture: false, doors: true }); group(g, 'burwood', 207, -1033, 'chunk', burwood);
  clear(g, 709.2, -731.9, 4, whole); clear(g, 721, -737, 4, whole); g.world.clearing([[719, -729], [727, -732], [722, -744], [714, -741]], { cars: false, doors: true }); group(g, 'galway', 706, -731, 'chunk', galway);
  clear(g, 595.4, -644, 5, whole); g.world.clearing([[592, -637], [599, -637], [599, -629.5], [592, -629.5]], { cars: false, doors: true, trees: false }); group(g, 'saviourrectory', 595.4, -647, 'chunk', rectory);
  // Parks.
  oval(g); g.world.clearing([[-1420, -884], [-1400, -884], [-1400, -866], [-1420, -866]], { cars: false }); clear(g, -1356, -951.5, 11); group(g, 'wrightwoodpark', -1375, -915, 260, wrightwoodPark);
  clear(g, -744, -886, 7); group(g, 'supera', -735, -886, 160, supera); clear(g, -1583, -637.3, 10); group(g, 'schaefer', -1585, -637, 160, schaefer); group(g, 'parkwest', 155, -990, 160, parkWest); clear(g, -1849.2, -1263.4, 7); group(g, 'hartland', -1865, -1258, 160, hartland); clear(g, 308.5, -1101.5, 7); group(g, 'alcottpark', 308, -1122, 180, alcottPark);
  // The office of the terra cotta works, and the two houses by Tadao Ando on Wrightwood Avenue.
  clear(g, -1793.8, -852.1, 5, whole); group(g, 'ln:terracotta', -1798, -856, 'chunk', terraCotta);
  clear(g, 411.8, -982.7, 6, whole); g.world.clearing([[402, -1006], [418, -1006], [418, -1012], [402, -1012]], { cars: false, trees: false, doors: true }); group(g, 'wrightwood659', 411, -985, 'chunk', gallery);
  clear(g, 396.5, -980, 5, whole); g.world.clearing([[381, -998], [401, -998], [401, -1005], [381, -1005]], { cars: false, trees: false, doors: true }); group(g, 'andohouse', 394, -982, 'chunk', andoHouse);
  // Clark Street: the Covent Hotel and the post office. Deming Place: three houses across from the church.
  clear(g, 506.6, -1245.4, 5, whole); g.world.clearing([[485, -1257], [503, -1220], [499.5, -1218.5], [481.5, -1255.5]], { cars: false, trees: false, furniture: false, doors: true }); group(g, 'covent', 500, -1242, 'chunk', covent);
  clear(g, 528.2, -1221.7, 6, whole); g.world.clearing([[505, -1225], [519, -1194], [515, -1192.5], [501, -1223]], { cars: false, trees: false, furniture: false, doors: true }); group(g, 'clarkpost', 520, -1213, 'chunk', postOffice);
  for (const [x, z] of [[377.2, -843], [361.3, -842.5], [344.9, -841.3]]) clear(g, x, z, 5, whole); g.world.clearing([[337, -852], [383, -855], [383, -864], [337, -861]], { cars: false, doors: true }); group(g, 'demingsouth', 361, -850, 'chunk', demingSouth);
}
