import type { Page } from './index';

/** Second list of DePaul and Lincoln Park west of Halsted: large plain buildings on the main streets, and houses whose year the map lacks or has wrong. Year, use, flats and shops are the county's records and the
 *  city's permits and licences of December 2026, outline, height and roof the survey's and the aerial photo of 2025. Colour, windows and roof edge are those of such a building of its year; only where `what` says
 *  "street photo" was one seen (KartaView, October 2022). */
const store: Partial<Page> = { kind: 'store', base: 0.1, shop: true, flat: true, trim: 'limestone', frame: 'black', win: 'pair', head: 'stone', top: 'metal', edge: 'corbel', marks: ['belt'], bay: 'none' };
const later: Partial<Page> = { kind: 'brick', base: 0.6, flat: true, trim: 'limestone', frame: 'black', head: 'stone', edge: 'band', marks: ['belt', 'rough'], bay: 'none', porch: 'slab' };
const today: Partial<Page> = { kind: 'modern', base: 0.6, flat: true, trim: 'dark', frame: 'black', win: 'wide', head: 'none', top: 'coping', edge: 'none', marks: [], bay: 'none', porch: 'slab' };
const lime: Partial<Page> = { kind: 'greystone', base: 1.3, flat: true, trim: 'limestone', frame: 'black', win: 'pair', head: 'stone', top: 'stone', edge: 'frieze', marks: ['belt', 'garden'], bay: 'none', porch: 'slab' };
export const late: Page[] = [
  // Halsted Street.
  { at: [109.9, -1302.3], what: '2703 N Halsted, 2020: nearly black brick, two open balconies on every floor, a band of limestone over a nail studio (street photo)', ...today, base: 0.1, floors: 4, type: 'loggias', wall: 0x3f3632, side: 0x4a403a, trim: 'limestone', sells: 'nails', roof: 0xc3c0b8 },
  { at: [106.5, -1325.9], what: '2711 N Halsted, 2002: orange red brick over a ground floor of stone, open balconies with iron rails (street photo)', ...today, base: 0.1, floors: 4, type: 'loggias', wall: 0x9c5c47, side: 0xa08a72, trim: 'limestone', sells: 'realty', roof: 0xdcdad3 },
  { at: [106, -1349.2], what: '2719 N Halsted: orange brick, open balconies, a clinic behind plain glass in a stone front (street photo)', ...today, base: 0.1, floors: 4, type: 'loggias', wall: 0xa5694e, side: 0xa08a72, trim: 'limestone', sells: 'dentist', roof: 0x757371 },
  { at: [138.3, -462.6], what: '2317 N Halsted, 1889: rough limestone, an arched window beside the door, small windows of a basement (street photo)', kind: 'greystone', floors: 3, base: 1.3, flat: true, wall: 0xc9bda2, side: 0xa08a72, trim: 'limestone', frame: 'white', win: 'wide', head: 'round', top: 'stone', edge: 'frieze', marks: ['belt', 'rough', 'garden'], bay: 'none', porch: 'none', roof: 0xdcdad3 },
  // Lincoln Avenue.
  { at: [-98.3, -831.5], what: '2503 to 2505 N Lincoln at Altgeld, 1893: 6 flats over three shops', ...store, floors: 3, wall: 0x8a4d3f, round: true, metal: 'black', bay: 'square', shop: true, roof: 0xdcdad3 },
  { at: [-79.0, -742.5], what: '2464 to 2466 N Lincoln, 1927: flats over a hot dog restaurant', ...store, floors: 3, wall: 0xa88c5e, win: 'triple', head: 'brick', top: 'step', edge: 'band', set: 3, sells: 'restaurant', roof: 0xdcdad3 },
  { at: [-87.5, -758.4], what: '2470 N Lincoln, 1927: flats over a burger restaurant', ...store, floors: 3, wall: 0x8d5a44, win: 'triple', head: 'brick', top: 'curve', edge: 'band', set: 2, trim: 'cream', sells: 'restaurant', roof: 0xdcdad3 },
  { at: [-607.7, -1257.6], what: '2732 N Lincoln: 4 flats, one over the other', ...later, floors: 4, wall: 0x6f4d3e, win: 'wide', top: 'stone', roof: 0xc3c0b8 },
  { at: [-603.0, -1251.7], what: '2730 N Lincoln: 4 flats, one over the other', ...later, floors: 4, wall: 0xaa9270, win: 'pair', top: 'step', roof: 0xdcdad3 },
  { at: [-616.3, -1259.5], what: '2734 N Lincoln, 2010: three flats over an office, a deck on the roof', ...today, base: 0.1, floors: 4, type: 'balconies', wall: 0x8f8375, trim: 'limestone', sells: 'realty', roof: 0xc3c0b8 },
  { at: [-623.7, -1335.9], what: '2755 N Lincoln, 2003: flats over a shop', ...later, base: 0.1, floors: 4, wall: 0x945743, win: 'wide', top: 'coping', shop: true, roof: 0xdcdad3 },
  // Fullerton Avenue and Diversey Parkway.
  { at: [-625.3, -618.9], what: '1136 W Fullerton, 2006: 4 flats, the lowest half in the ground; of one build with 1134', ...later, floors: 3, base: 1.3, wall: 0x7c4a3c, win: 'wide', top: 'stone', bay: 'square', marks: ['belt', 'garden'], roof: 0xc3c0b8 },
  { at: [-615.8, -619.2], what: '1134 W Fullerton, 2006: 4 flats, the lowest half in the ground; of one build with 1136', ...later, floors: 3, base: 1.3, wall: 0x7c4a3c, win: 'wide', top: 'stone', bay: 'square', marks: ['belt', 'garden'], roof: 0xc3c0b8 },
  { at: [29.9, -1381.3], what: '801 to 817 W Diversey: a low store with a parking lot beside it, no licence of today', ...store, wall: 0xb7a27e, side: 0xb7a27e, win: 'wide', head: 'none', top: 'coping', edge: 'none', marks: [], shop: true, roof: 0xdcdad3 },
  { at: [-175.8, -1388.5], what: '915 to 917 W Diversey, 1916: 6 flats', kind: 'brick', floors: 3, base: 0.9, flat: true, wall: 0x9c7b58, trim: 'limestone', frame: 'cream', win: 'triple', head: 'brick', top: 'step', edge: 'band', set: 3, marks: ['belt', 'garden'], bay: 'square', porch: 'hood', roof: 0xdcdad3 },
  // Wrightwood Avenue.
  { at: [-541.0, -1017.2], what: '1106 W Wrightwood, 2021: a house of four floors with its garage', ...today, floors: 4, base: 0.3, type: 'piers', wall: 0x4f4b48, trim: 'limestone', roof: 0xc3c0b8 },
  { at: [-585.1, -1018.5], what: '1120 W Wrightwood, 1999: a house of red brick', ...later, floors: 3, base: 1.5, wall: 0x8a4a3b, win: 'pair', top: 'gable', bay: 'square', marks: ['belt', 'garden'], roof: 0xdcdad3 },
  { at: [-592.3, -1017.0], what: '1122 W Wrightwood, 1999: a house with a front of limestone', ...lime, floors: 3, base: 1.5, wall: 0xcdc3ad, bay: 'slant', roof: 0xdcdad3 },
  { at: [-475.4, -1022.5], what: '1050 W Wrightwood, 2006: a house with a front of limestone', ...lime, floors: 3, wall: 0xc8bfaa, roof: 0xc3c0b8 },
  { at: [10.3, -984.1], what: '823 W Wrightwood, 2011: 3 flats, a deck on the garage', ...today, floors: 4, type: 'balconies', wall: 0x74584a, trim: 'limestone', roof: 0x9c9a95 },
  { at: [33.0, -988.1], what: '817 W Wrightwood, 2007: a house of three floors, front of limestone', ...lime, floors: 3, base: 1.6, wall: 0xd0c8b4, bay: 'square', roof: 0x9c9a95 },
  { at: [-81.1, -979.5], what: '857 W Wrightwood, 1998: flats', ...later, floors: 4, wall: 0xa3805c, win: 'pair', top: 'step' },
  { at: [-88.6, -980.9], what: '859 W Wrightwood, 1995: 3 flats', ...later, floors: 4, wall: 0x8a4d3f, win: 'triple', top: 'stone', bay: 'square' },
  { at: [-96.3, -982.2], what: '861 W Wrightwood, 1993: flats', ...later, floors: 4, wall: 0xaf9a78, win: 'wide', head: 'arch', top: 'gable', roof: 0xc3c0b8 },
  { at: [-224.5, -976.8], what: '931 to 933 W Wrightwood: part of 18 row houses round a yard', kind: 'brick', floors: 3, base: 0.9, flat: true, wall: 0x9a6550, trim: 'limestone', frame: 'white', win: 'pair', head: 'brick', top: 'stone', edge: 'band', marks: ['belt'], porch: 'hood', roof: 0xdcdad3 },
  { at: [-208.7, -977.1], what: '927 to 929 W Wrightwood: part of 18 row houses round a yard', kind: 'brick', floors: 3, base: 0.9, flat: true, wall: 0x9a6550, trim: 'limestone', frame: 'white', win: 'pair', head: 'brick', top: 'stone', edge: 'band', marks: ['belt'], porch: 'hood', roof: 0xc3c0b8 },
  // Racine Avenue.
  { at: [-698.8, -1217.6], what: '2701 to 2709 N Racine at Schubert, 1974: 10 row houses', kind: 'brick', floors: 2, base: 0.9, wall: 0x855646, trim: 'brown', frame: 'bronze', win: 'slider', head: 'none', top: 'mansard', metal: 'brown', edge: 'none', marks: [], bay: 'none', porch: 'hood', roof: 0xdcdad3 },
  { at: [-694.5, -1268.4], what: '2723 N Racine, 1997: a wide house of three floors', ...later, floors: 3, base: 0.9, wall: 0x9b7a5a, win: 'pair', head: 'arch', top: 'stone', marks: ['belt', 'quoins'], porch: 'posts', roof: 0x757371 },
  { at: [-695.7, -1254.6], what: '2717 N Racine, 2013: 3 flats and a garage', ...today, floors: 4, type: 'boxes', wall: 0xc9c2b3, box: 0x57504a, trim: 'limestone', roof: 0x9c9a95 },
  { at: [-715.2, -155.2], what: '2152 N Racine, 1998: 4 flats, one over the other', ...later, floors: 5, base: 0.4, wall: 0x93523f, win: 'triple', top: 'step', roof: 0xdcdad3 },
  { at: [-742.3, -1170.8], what: '2654 N Racine, 2006: 3 flats', ...later, floors: 4, wall: 0xb09a78, win: 'wide', top: 'stone', roof: 0xc3c0b8 },
  { at: [-741.3, -1162.3], what: '2652 N Racine: 3 flats, four floors high as its neighbor of 2006', ...later, floors: 4, wall: 0x7a4a3c, win: 'wide', top: 'step', roof: 0xc3c0b8 },
  { at: [-664.3, -50.9], what: '2119 N Racine, 2024: 2 flats, an iron fence, a deck on the roof', ...today, floors: 3, base: 1, type: 'piers', wall: 0x6d5a4e, trim: 'limestone', roof: 0xdcdad3 },
  { at: [-666.3, -73.7], what: '2127 N Racine, 2025: 2 flats', ...today, floors: 3, base: 1, type: 'grid', wall: 0xb9b0a0, roof: 0xdcdad3 },
  // Sheffield Avenue.
  { at: [-285.6, -1077.1], what: '2623 N Sheffield, 2006: 6 flats', ...later, floors: 4, base: 0.3, wall: 0x8c4f41, win: 'triple', top: 'coping', bay: 'square', roof: 0xdcdad3 },
  { at: [-291.5, -1296.5], what: '2727 to 2729 N Sheffield, 2006: 6 flats', ...later, floors: 3, base: 1.1, wall: 0xa78c68, win: 'wide', top: 'step', roof: 0xdcdad3 },
  { at: [-293.6, -1347.8], what: '2743 N Sheffield, 2008: 8 flats with 2741', ...later, floors: 5, wall: 0x97634b, win: 'wide', head: 'brick', top: 'step', roof: 0xc3c0b8 },
  { at: [-346.2, -847.6], what: '2512 to 2520 N Sheffield: flats in the yard behind the street, wooden decks along the front (aerial photo)', kind: 'brick', floors: 3, base: 0.3, flat: true, wall: 0x9a6c55, trim: 'limestone', frame: 'white', win: 'french', head: 'none', top: 'coping', edge: 'none', marks: [], porch: 'slab', roof: 0xdcdad3 },
  { at: [-261.3, -137.1], what: '2145 N Sheffield, 2004: 3 flats', ...later, floors: 3, base: 1.1, wall: 0x85483a, win: 'triple', top: 'stone', bay: 'square', marks: ['belt', 'garden'] },
  { at: [-308.4, -58.2], what: '2118 N Sheffield, 2025: 2 flats', ...today, floors: 3, base: 1, type: 'piers', wall: 0x9a5f4b, trim: 'limestone', roof: 0xdcdad3 },
  { at: [-259.1, 253.6], what: '1963 N Sheffield, 2001: flats over a practice for physical therapy', ...later, base: 0.1, floors: 4, wall: 0x9c7552, win: 'pair', top: 'step', sells: 'gym', roof: 0xdcdad3 },
  { at: [-299.3, 404.7], what: '1908 N Sheffield, 2006: 3 flats', ...later, floors: 3, base: 1.1, wall: 0x935542, win: 'wide', top: 'stone', marks: ['belt', 'garden'], roof: 0xdcdad3 },
  { at: [-293.2, 459.1], what: '1870 N Sheffield, 2012: 3 flats', ...today, floors: 4, base: 0.4, type: 'balconies', wall: 0xa99a84, trim: 'limestone', roof: 0x9c9a95 },
  { at: [-289.9, 495.9], what: '1858 N Sheffield, 2018: a house of wood, three floors and a room on the roof', kind: 'frame', floors: 4, base: 0.9, flat: true, wall: 0x4b5358, side: 0x4b5358, trim: 'dark', frame: 'black', win: 'wide', head: 'none', top: 'coping', edge: 'none', marks: [], bay: 'none', porch: 'slab', roof: 0x9c9a95 },
  { at: [-288.2, 502.2], what: '1856 N Sheffield, 2014: a house of brick, three floors', ...today, floors: 3, base: 1.1, type: 'piers', wall: 0x8d7c69, trim: 'limestone', roof: 0xdcdad3 },
  { at: [-287.1, 529.7], what: '1848 N Sheffield, 2014: a house of three floors, front of limestone', ...lime, floors: 3, wall: 0xcac1ac, roof: 0xc3c0b8 },
  { at: [-242.6, 612.7], what: '1823 N Sheffield, 2006: 3 flats', ...later, floors: 3, base: 1.1, wall: 0xa38660, win: 'triple', top: 'coping', bay: 'square', marks: ['belt', 'garden'], roof: 0xc3c0b8 },
  { at: [-233.5, 638.6], what: '1815 N Sheffield, 2000: row houses behind each other', ...later, floors: 3, base: 0.6, wall: 0x8f5a48, win: 'pair', head: 'brick', top: 'gable', porch: 'hood', roof: 0xdcdad3 },
  { at: [-239.8, 828.9], what: '1725 N Sheffield, 2006: 2 flats', ...later, floors: 4, base: 0.4, wall: 0x7a4b3e, win: 'wide', top: 'stone', roof: 0x9c9a95 },
  { at: [-239.1, 872.8], what: '1711 N Sheffield, 1996: 3 flats; of one build with 1703', ...later, floors: 4, base: 0.6, wall: 0x9a5c48, win: 'triple', head: 'brick', top: 'step', bay: 'square', roof: 0xc3c0b8 },
  { at: [-238.5, 894.5], what: '1703 N Sheffield, 1996: 3 flats; of one build with 1711', ...later, floors: 4, base: 0.6, wall: 0x9a5c48, win: 'triple', head: 'brick', top: 'step', bay: 'square' },
  // Webster, Armitage, Clybourn, Kingsbury.
  { at: [-335.5, -162.6], what: '1011 to 1015 W Webster, 2010: 9 flats over two shops', ...later, base: 0.1, floors: 4, wall: 0x8b5140, win: 'wide', top: 'stone', shop: true, roof: 0xdcdad3 },
  { at: [-411.0, -163.8], what: '1037 W Webster, 2023: 3 flats', ...today, floors: 3, base: 1, type: 'boxes', wall: 0x5a5654, box: 0xb48f63, roof: 0xc3c0b8 },
  { at: [-559.2, -163.3], what: '1119 to 1121 W Webster, 1925: flats over a restaurant and a shop', ...store, floors: 3, wall: 0x9a7a5c, win: 'triple', head: 'brick', top: 'step', edge: 'band', set: 3, sells: 'restaurant', roof: 0xdcdad3 },
  { at: [-537.7, 235.6], what: '1125 W Armitage: one of a row of works, now a studio for sport upstairs and a school for small children; front after a street picture of 2020', ...store, floors: 2, wall: 0x6d4b40, win: 'wide', head: 'none', top: 'coping', edge: 'none', sells: 'gym', roof: 0xdcdad3, kind: 'modern', base: 0.1, flat: true, side: 0x6d4b40, trim: 'dark', frame: 'black', type: 'ribbon', shop: true },
  { at: [-240.1, 719.3], what: '1777 to 1781 N Clybourn, 1891 and 1895: flats over a burrito shop and offices; front after a street picture of 2023', ...store, wall: 0x75685c, metal: 'green', win: 'wide', head: 'none', sells: 'taqueria', roof: 0xc3c0b8, kind: 'store', base: 0.1, shop: true, flat: true, side: 0x7b6a5a, trim: 'brown', frame: 'black', top: 'coping', edge: 'none', marks: [], bay: 'none', made: true },
  { at: [-40.7, 898.8], what: '1639 N Clybourn, 1998: flats over a shop; front after a street picture of 2018', ...later, base: 0.1, floors: 3, wall: 0x7a4941, win: 'tall', top: 'metal', shop: true, roof: 0xdcdad3, kind: 'store', flat: true, side: 0x75675a, trim: 'cream', frame: 'white', head: 'stone', edge: 'corbel', bay: 'none', marks: ['belt'] },
  { at: [-47.9, 896.0], what: '1641 N Clybourn: flats over a shop; front after a street picture of 2018', ...store, floors: 3, wall: 0xaaa391, metal: 'brown', kind: 'modern', flat: true, side: 0xaaa391, trim: 'cream', frame: 'white', win: 'wide', head: 'none', top: 'coping', edge: 'none', bay: 'none', marks: [] },
  { at: [-558.7, 738.0], what: '1738 N Kingsbury: an office and store of two floors with a yard on both sides', kind: 'industrial', floors: 2, base: 0.1, flat: true, round: true, wall: 0xa89f90, side: 0xa89f90, trim: 'grey', frame: 'black', win: 'wide', head: 'none', top: 'coping', edge: 'none', marks: [], roof: 0xdcdad3 },
  { at: [-16.1, -120.4], what: '2138 N Dayton, 2019: one house over two lots, three floors, front of limestone', ...lime, floors: 3, wall: 0xd1c9b6, roof: 0xdcdad3 },
  { at: [-203.8, -933.4], what: '2547 to 2555 N Lincoln at Lill, 1933: a garage that still mends cars', kind: 'industrial', floors: 1, base: 0.1, flat: true, round: true, wall: 0x8d5a45, side: 0x9a7a60, trim: 'limestone', frame: 'black', win: 'steel', head: 'brick', top: 'step', edge: 'band', marks: [] },
  { at: [-496.6, 645.0], what: '1135 W Wisconsin, 1972: a station of the power company, brick with few openings', kind: 'industrial', floors: 1, base: 0.1, flat: true, round: true, wall: 0x9d8a72, side: 0x9d8a72, trim: 'grey', frame: 'grey', win: 'small', head: 'none', top: 'coping', edge: 'none', marks: [] },
  { at: [23.2, 961.3], what: '810 to 824 W North, 1989: a low corner of shops for phones and hair; front after a street picture of 2018', kind: 'store', base: 0.1, shop: true, flat: true, round: true, wall: 0x5b4840, side: 0x5b4840, trim: 'limestone', frame: 'black', win: 'wide', head: 'none', top: 'piers', edge: 'band', marks: [], bay: 'none', sells: 'phone' },
];
