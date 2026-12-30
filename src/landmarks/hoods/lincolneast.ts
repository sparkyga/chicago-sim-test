import { fuelStore, shingles } from './lincolneast-stores';
import type { Game } from '../../game/game';
import { clear, clearWall, group, quarter } from '../exteriors/kit';
import { burlingPlace, palace } from './lincolneast-burling';
import { belden609, beldenCentre, cleveland2348, cobden } from './lincolneast-cobden';
import { bellinger, canopy, orchard, southTower } from './lincolneast-common';
import { stPauls } from './lincolneast-church';
import { greenhouse } from './lincolneast-greenhouse';
import { lots } from './lincolneast-lots';
import { education } from './lincolneast-depaul';
import * as Bd from './lincolneast-belden';
import * as C from './lincolneast-cleveland';
import * as H17 from './lincolneast-halsted17';
import * as H18 from './lincolneast-halsted18';
import * as H19 from './lincolneast-halsted19';
import * as H20 from './lincolneast-halsted20';
import * as H22 from './lincolneast-halsted22';
import * as L from './lincolneast-lincoln';
import * as N from './lincolneast-new';
import * as O from './lincolneast-orchard';
import * as Ws from './lincolneast-west';
import { parkWest, porch2340 } from './lincolneast-doors';
import { ground, playground, signs } from './lincolneast-park';
import { brighton, shakespeare } from './lincolneast-parkside';
import { ensemble, mosaic } from './lincolneast-ensemble';
import { photo } from './lincolneast-photo';
import { flatiron, sedgwickRow, wings } from './lincolneast-sedgwick';
import { reebie, reebieGround } from './lincolneast-reebie';
import { clark2145, dickens401, doorSchool, doorsCleveland, doorsDayton, rowsNorth, rowsWest } from './lincolneast-walls';
import { waller } from './lincolneast-school';
import { belden, lincoln, parker } from './lincolneast-schools';

/** Lincoln Park south of Fullerton Avenue, from Halsted Street to the park: what is added by hand to schools, churches, parks and houses, see world/book/lincolneast.ts for the walls themselves. */
export function lincolneast(g: Game) {
  g.world.cut(340, 160); clear(g, 330, 143, 9);
  group(g, 'waller', 340, 142, 'chunk', waller);
  g.world.cut(335, -531); clear(g, 316, -543, 7); clear(g, 313, -531, 6);
  group(g, 'stpauls', 335, -531, 'chunk', stPauls);
  reebieGround(g); group(g, 'reebie', 852, -510, 200, reebie);
  clear(g, 1007, -290, 9.5); clear(g, 422, -503, 6); clear(g, 405, -503.8, 2.2); clear(g, 440.9, -503.6, 1); clearWall(g, 363.37, -369.68, 385.09, -348.56, 5);
  group(g, 'parker', 1006, -290, 200, parker); group(g, 'lincolnschool', 422, -500, 200, lincoln); group(g, 'belden440', 770, -440, 170, belden);
  group(g, 'greenhouse', 374, -359, 200, greenhouse);
  // Lincoln Common: the tower and The Orchard show from afar, as the other towers do.
  g.world.cut(271, -480); g.world.cut(284, -557); group(g, 'commontower', 258, -490, 2400, southTower); group(g, 'orchardhouse', 284, -557, 1200, orchard);
  clear(g, 240, -522, 9); clear(g, 235.6, -517.3, 8); clear(g, 244.4, -526.7, 8); group(g, 'steeltrees', 240, -522, 260, canopy);
  g.world.cut(848, -90.7); clear(g, 836, -91.5, 5.5); group(g, 'bellinger', 846, -91, 'chunk', bellinger);
  g.world.cut(199.6, 327); clear(g, 216, 323, 8); group(g, 'burlingpalace', 200, 327, 'chunk', palace); group(g, 'burlingplace', 253, 703, 200, burlingPlace);
  g.world.cut(844.4, -431); clear(g, 868, -427, 5); clear(g, 844, -423.5, 5); group(g, 'cobden', 848, -435, 'chunk', cobden); group(g, 'beldencentre', 911, -455, 260, beldenCentre); group(g, 'belden609', 499, -400, 170, belden609); group(g, 'cleveland2348', 697, -607, 170, cleveland2348);
  group(g, 'le-fuelstore', 131, 1705, 200, fuelStore); group(g, 'le-shingles', 834, -549, 200, shingles);
  g.world.cut(138.6, -371.4); clear(g, 122, -391, 6); group(g, 'education', 138, -371, 'chunk', education);
  group(g, 'shakespearehouse', 1088, -369, 260, shakespeare); clear(g, 1099.6, -513.6, 3.2); group(g, 'brighton', 1099, -513, 140, brighton);
  lots(g);
  clearWall(g, 796.3, 74.7, 861.3, 137, 1.6); clearWall(g, 757.3, 37.3, 781.8, 60.9, 1.6); clearWall(g, 1004.9, -173.3, 1017.4, -149.9, 1);
  group(g, 'le-lincolnwest', 829, 106, 200, rowsWest); group(g, 'le-lincolnnorth', 766, 46, 200, rowsNorth); group(g, 'le-clark2145', 1011, -162, 160, clark2145);
  clearWall(g, 909.37, 1.69, 906.19, -1.39, 5); clearWall(g, 724.1, -444.35, 724.23, -441.76, 3); clearWall(g, 727.1, -194.5, 727.3, -191, 3);
  group(g, 'le-dickens401', 908, 0, 200, dickens401); group(g, 'le-cleveland2307', 724, -443, 170, doorsCleveland); group(g, 'le-cleveland2155', 727, -193, 170, doorSchool); group(g, 'le-dayton1864', 15, 467, 170, doorsDayton);
  // The 2200 block of Orchard Street.
  clearWall(g, 297.2, -230.1, 296.9, -249.6, 7.5); clearWall(g, 296.8, -270.6, 296.4, -280.5, 4); clearWall(g, 298, -288.6, 297.6, -300.4, 5); clearWall(g, 320.75, -343, 320.95, -324.85, 3); clearWall(g, 324.4, -320.2, 324.9, -289.3, 2.4); clearWall(g, 325.5, -287.6, 325.8, -267.2, 2.6);
  quarter(g, 'le-orchard', 312, -280, [
    ['le-orch2206', 297, -240, 230, O.n2206, O.n2210], ['le-orch2221', 327, -278, 190, O.n2221], ['le-orch2218', 296, -275, 230, O.n2218, O.n2224], ['le-orch2230', 297, -320, 230, O.n2230], ['le-orch2233', 321, -334, 230, O.trio],
    ['le-orchwalls', 323, -295, 190, O.walls], ['le-orchrails', 300, -268, 130, O.rails],
  ]);
  // Halsted Street, the east side from Webster to the college.
  g.world.cut(140.4, -259.2); clearWall(g, 122.29, -349.8, 122.6, -306.4, 4); clearWall(g, 125, -303, 125.4, -273.8, 5); clearWall(g, 121.47, -269.7, 122.3, -213.2, 3);
  quarter(g, 'le-halsted22', 130, -285, [
    ['le-h2245', 123, -343, 230, H22.n2245, H22.n2239, H22.garden2239], ['le-h2237', 123, -318, 230, H22.n2237, H22.n2235], ['le-h2213', 122, -259, 260, H22.n2213], ['le-h2205', 122, -232, 230, H22.n2209, H22.n2205], ['le-h22yards', 120, -312, 130, H22.yards],
  ]);
  // Halsted Street, the east side from Armitage to Wisconsin.
  g.world.cut(159.2, 445.6); clearWall(g, 133.34, 211.6, 135.2, 266, 2.6); clearWall(g, 136.6, 266.3, 138.5, 292, 4.5); clearWall(g, 135.86, 294.6, 138.5, 368.6, 2.4); clearWall(g, 139, 371.8, 141.3, 480.2, 5.5); clearWall(g, 145.32, 395.4, 145.58, 401.2, 8);
  quarter(g, 'le-halsted19', 134, 345, [
    ['le-h1973', 134, 222, 230, H19.n1973, H19.n1971, H19.n1969], ['le-h1963', 135, 253, 230, H19.n1963, H19.n1961, H19.n1959], ['le-h1951', 136, 280, 230, H19.n1957, H19.n1951, H19.n1949], ['le-h1945', 137, 324, 250, H19.n1945],
    ['le-h1923', 139, 367, 230, H19.n1923, H19.n1921], ['le-h1913', 142, 409, 230, H19.n1913, H19.n1911, H19.n1905], ['le-h1901', 141, 446, 260, H19.n1901], ['le-h1865', 141, 473, 230, H19.n1865], ['le-h19yards', 137, 400, 130, H19.yards],
  ]);
  // Halsted Street, the east side from Wisconsin to the old theatre.
  g.world.cut(160.3, 605.6); clearWall(g, 141.3, 490, 142, 543, 3); clearWall(g, 144.4, 548.6, 145.1, 564.9, 3.6); clearWall(g, 145.2, 564.9, 146.1, 595.3, 3); clearWall(g, 147.1, 603.1, 150, 635.9, 5); clearWall(g, 145.1, 644.7, 145.5, 674.4, 2.4);
  clearWall(g, 145.9, 695.1, 146.3, 710.2, 2.4); clearWall(g, 156.7, 711.3, 156.8, 718.6, 11); clearWall(g, 147, 719.3, 147.4, 739.5, 3); clearWall(g, 147.4, 753.8, 148, 784, 2.6); clearWall(g, 149.3, 791, 151, 842, 4);
  quarter(g, 'le-halsted18', 143, 580, [
    ['le-h1855', 142, 502, 250, H18.n1855], ['le-h1847', 142, 530, 230, H18.n1847, H18.n1845], ['le-h1839', 145, 556, 230, H18.n1841, H18.n1839], ['le-h1835', 145, 580, 230, H18.n1835], ['le-h1821', 148, 612, 230, H18.n1823, H18.n1821], ['le-h1815', 149, 628, 230, H18.n1817, H18.n1815],
    ['le-willow756', 145, 659, 230, H18.willow756], ['le-h18yards', 141, 560, 130, H18.yards],
  ]);
  quarter(g, 'le-halsted17', 148, 768, [
    ['le-h1733', 146, 703, 230, H17.n1733, H17.patio], ['le-h1725', 148, 729, 230, H17.n1725, H17.n1723, H17.n1721], ['le-h1711', 147, 769, 230, H17.n1711, H17.nursery], ['le-h1701', 150, 799, 230, H17.n1701], ['le-h1657', 150, 828, 230, H17.n1657], ['le-h17yards', 148, 780, 130, H17.yards],
  ]);
  // Halsted Street, the east side from Webster to Armitage.
  clearWall(g, 129.9, -190.4, 131.8, -152, 5.5, { trees: false }); clear(g, 127, -195.5, 6.5); clearWall(g, 163.9, -193, 134, -192.9, 2); clearWall(g, 125.93, -67.4, 126.3, -54, 2.5); clearWall(g, 156.6, -68.1, 126, -67.4, 2); clearWall(g, 130.3, 11, 135.2, 118.6, 3.2, { trees: false }); clearWall(g, 135.1, 118.6, 136.2, 158.4, 2.8, { trees: false }); clearWall(g, 134, 161.3, 134.7, 190.7, 3); clearWall(g, 134.7, 190.7, 157.3, 190.2, 2);
  quarter(g, 'le-halsted20', 132, -20, [
    ['le-vincent', 138, -178, 300, H20.vincent], ['le-vincentgarden', 125, -130, 180, H20.vincentGarden], ['le-h2117', 135, -61, 230, H20.n2117], ['le-courts', 131, 85, 190, H20.courts, H20.ends], ['le-h2001', 143, 176, 230, H20.n2001],
  ]);
  // Halsted Street, the west side from Webster to the theatre's car park, and the corner of Lincoln, Belden and Orchard.
  clearWall(g, 120.5, -419.6, 120, -435, 2.4); clearWall(g, 341.2, -362.6, 322.5, -380.3, 2.2, { trees: false });
  quarter(g, 'le-halstedw', 112, 300, [
    ['le-hw1900', 119, 430, 230, Ws.n1900], ['le-hw1960', 114, 247, 230, Ws.n1960], ['le-hw2030', 107, 94, 230, Ws.n2030], ['le-hw2132', 105, -113, 230, Ws.n2132], ['le-hw1700', 127, 792, 260, Ws.n1700], ['le-hw1624', 130, 907, 260, Ws.garage1624],
  ]);
  photo(g); g.world.cut(110.4, 859.2); clearWall(g, 128.5, 877, 128.5, 837, 1.5); group(g, 'le-ensemble', 118, 858, 'chunk', ensemble, mosaic);
  clear(g, 1102.5, -537.8, 3.2); group(g, 'le-porch2340', 1100, -538, 200, porch2340); clearWall(g, 1028.2, 176.5, 1057, 176.3, 3); g.world.cut(1042.1, 158.6); group(g, 'le-parkwest', 1042, 165, 'chunk', parkWest);
  quarter(g, 'le-beldenorchard', 325, -400, [['le-b656', 320, -430, 260, Ws.belden656], ['le-l2270', 325, -368, 260, Ws.lincoln2270], ['le-b754', 119, -428, 150, Ws.rails]]);
  // New since 2018.
  g.world.cut(886, -493); clearWall(g, 859.88, -492.96, 868.88, -473.39, 3); clearWall(g, 611.3, -21.4, 618.4, -20.6, 5); clearWall(g, 323.87, -242.7, 324.38, -220.1, 4.5); clearWall(g, 324.4, -220.1, 333, -220.3, 3); clearWall(g, 296.96, -368.4, 296.72, -380.3, 4); clearWall(g, 608.4, -298.6, 543, -298.6, 4);
  group(g, 'le-clark2317', 866, -483, 260, N.clark2317); group(g, 'le-dickens530', 615, -24, 230, N.dickens530); quarter(g, 'le-orchardnew', 312, -300, [['le-orch2207', 324, -232, 230, N.orchard2207], ['le-orch2252', 297, -374, 230, N.orchard2252]]); group(g, 'le-grantrow', 576, -298, 250, N.grant);
  // Lincoln Avenue between Belden and Fullerton, Lincoln Common and what faces it.
  g.world.cut(147.9, -515.9); for (const [x, z] of [[222, -480], [213, -489]]) clear(g, x, z, 5.5, { furniture: false }); clear(g, 127.4, -32, 2); clearWall(g, 281.94, -419.8, 250.96, -448, 2.6); clearWall(g, 243.5, -455.5, 224.2, -473.6, 2.6); clearWall(g, 224.2, -473.6, 208.4, -488.5, 1.5); clearWall(g, 208.4, -488.5, 178.6, -515.9, 2.6); clearWall(g, 174.4, -522.4, 116.5, -578.6, 2.6); clearWall(g, 113, -577.4, 114.8, -516.9, 2); clearWall(g, 131.7, -593.9, 209.8, -518.3, 2.6); clearWall(g, 236.8, -492.6, 295.1, -439.1, 3.6);
  quarter(g, 'le-lincoln', 200, -500, [
    ['le-l2302', 266, -434, 230, L.n2302, L.n2308, L.n2310], ['le-lgarage', 210, -480, 320, L.garage], ['le-loffice', 162, -528, 320, L.office], ['le-l2360', 142, -552, 230, L.n2360], ['le-l2376', 122, -565, 250, L.n2376], ['le-l2375', 146, -580, 230, L.n2375], ['le-l2355', 174, -551, 250, L.n2355], ['le-llow', 240, -490, 260, L.low],
  ]);
  g.world.cut(900, 208); clearWall(g, 608.9, 75.1, 608.7, 68, 3.6); clearWall(g, 918.6, 197.7, 881, 197.7, 2.6); clearWall(g, 918.6, 219.3, 918.6, 197.7, 2.6); group(g, 'le-mohawk2034', 608, 71, 230, N.mohawk2034); group(g, 'le-armitage405', 902, 205, 250, N.armitage405);
  // Cleveland Avenue between Dickens and Belden.
  g.world.cut(744, -43); clearWall(g, 733.8, -46.2, 734.2, -39.6, 3.6); clearWall(g, 727, -178.8, 732.4, -161.4, 4.5); clearWall(g, 734.6, -122.4, 735.3, -108.8, 3.6); clearWall(g, 733.3, -100, 734.1, -47.7, 3); clearWall(g, 729.9, -269.5, 730.3, -255.2, 2.6);
  clearWall(g, 708.86, -62, 708.5, -72.6, 2.4); clearWall(g, 706.1, -75, 705.8, -83.9, 4); clearWall(g, 701.2, -166.7, 700.9, -173.2, 3.5); clearWall(g, 705.2, -173.4, 704.9, -180.7, 2.4); clearWall(g, 699.9, -346.9, 699.7, -354.9, 3.6); clearWall(g, 702.7, -355.2, 702.5, -374.3, 2.4); clearWall(g, 699.1, -375, 699.2, -381.9, 3.5);
  quarter(g, 'le-cleveland', 718, -130, [
    ['le-c2151', 730, -170, 230, C.n2151, C.n2147], ['le-c2131', 735, -115, 230, C.moon], ['le-c2121', 734, -85, 230, C.n2125, C.row2117], ['le-c2109', 735, -46, 230, C.n2109], ['le-c2215', 730, -263, 190, C.graham], ['le-c2116', 707, -72, 230, C.n2116, C.n2118], ['le-c2150', 703, -173, 230, C.n2148, C.n2150], ['le-c2242', 701, -363, 230, C.n2242, C.n2244, C.n2250], ['le-cyards', 718, -110, 150, C.yards],
  ]);
  // Belden Avenue between Clark and Cleveland.
  clearWall(g, 737.7, -432.6, 760.8, -434.5, 4.5); clearWall(g, 851.8, -405, 829.4, -405.6, 4); clearWall(g, 780.6, -401.8, 744.9, -400.6, 4); clear(g, 1042, -408, 4);
  quarter(g, 'le-belden', 800, -415, [
    ['le-b442', 750, -434, 230, Bd.n442, Bd.n452], ['le-b419', 841, -405, 230, Bd.n419, Bd.n421, Bd.n423], ['le-b451', 753, -400, 230, Bd.n451], ['le-b441', 777, -401, 230, Bd.n441], ['le-byards', 900, -415, 170, Bd.yards],
  ]);
  // The row on Sedgwick Street, the flatiron at Dickens, the winged head on Clark Street.
  clearWall(g, 935.3, -117.5, 936.5, -90.6, 5); clearWall(g, 779.6, -3.4, 751.2, -2.7, 2.6); clearWall(g, 750.3, 0.1, 761.2, 10.9, 2); clearWall(g, 836.9, -542.2, 845.9, -523.63, 2);
  group(g, 'le-sedgwick', 935, -104, 230, sedgwickRow); group(g, 'le-flatiron', 761, 0, 250, flatiron); group(g, 'le-wings', 842, -533, 200, wings);
  // Oz Park: room for the castle, the swings and the signs.
  ground(g); clear(g, 369.5, -176.5, 10); clear(g, 374, -173, 9); clear(g, 350, -180.5, 6.5); for (const [x, z] of [[481, -196.6], [405, -190.6], [508.4, -70], [316, -193.6], [376.2, -189.8]]) clear(g, x, z, 2.4);
  quarter(g, 'ozpark', 420, -150, [['ozplay', 366, -177, 180, playground], ['ozsigns', 440, -140, 200, signs]]);
}
