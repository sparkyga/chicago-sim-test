import type { Page } from './index';

/** Second list of Wicker Park: the large houses of the side streets that stood there by rule alone. Year, walls and number of flats come from the county, storeys from permits and from the height of the survey,
 *  pitched or flat and terraces from the county's photo from the air of 2025. No photo of a front was found for any of them: colour of the brick, windows, bays and the edge of the roof are guessed, after what
 *  a house of that year, size and use has here, and chosen so that houses side by side differ. */
type Look = Omit<Page, 'at' | 'what'>;
/** Before 1886: narrow windows, stone hoods or arches, a cornice on brackets. */
const ITALIAN = { kind: 'brick', base: 1.4, trim: 'limestone', win: 'tall', head: 'hood', frame: 'black', bay: 'none', top: 'metal', edge: 'corbel', marks: ['garden'], porch: 'none' } satisfies Look;
const ARCHED = { ...ITALIAN, base: 1.2, head: 'arch', edge: 'frieze', marks: ['belt', 'garden'] } satisfies Look;
/** The nineties: bays, stone fronts, wide arches on a rough foot. */
const BAYED = { ...ITALIAN, head: 'stone', bay: 'slant', edge: 'frieze', marks: ['belt', 'garden'], porch: 'hood' } satisfies Look;
const CORNICED = { ...ITALIAN, head: 'stone', edge: 'frieze', marks: ['belt', 'garden', 'rough'], porch: 'hood' } satisfies Look;
const GREYSTONE = { ...ITALIAN, kind: 'greystone', head: 'full', bay: 'slant', edge: 'frieze', marks: ['belt', 'garden', 'rough'], porch: 'hood' } satisfies Look;
const ROMAN = { ...ITALIAN, head: 'round', bay: 'square', top: 'stone', edge: 'band', marks: ['belt', 'rough', 'garden'] } satisfies Look;
/** From 1902 on: windows in threes, stone lozenges in the brick, a stepped or curved top. */
const LOZENGE = { kind: 'brick', base: 1, trim: 'limestone', win: 'triple', head: 'brick', frame: 'brown', bay: 'none', top: 'step', edge: 'none', marks: ['belt', 'garden'], set: 3, porch: 'hood' } satisfies Look;
const PORCHED = { ...LOZENGE, top: 'curve', edge: 'band', set: 1, bay: 'square' } satisfies Look;
/** Houses of wood; old workshops. */
const BOARDS = { kind: 'frame', base: 0.9, trim: 'white', win: 'pair', frame: 'white', bay: 'none', top: 'metal', metal: 'cream', edge: 'frieze', marks: [], porch: 'posts' } satisfies Look;
const WORKS = { kind: 'industrial', base: 0.3, trim: 'limestone', win: 'steel', head: 'none', frame: 'black', top: 'step', edge: 'corbel', marks: ['belt'] } satisfies Look;
/** Flats since 1990: stone over the windows, a foot of rough blocks, a pale stone front, balconies on the street; since 2010 dark or pale brick, wide panes, balconies cut into the front. */
const LINTELS = { kind: 'modern', base: 1.2, trim: 'limestone', win: 'triple', head: 'stone', frame: 'white', bay: 'none', top: 'stone', edge: 'band', marks: ['belt', 'garden'], porch: 'hood' } satisfies Look;
const BLOCKFOOT = { ...LINTELS, win: 'pair', head: 'arch', marks: ['rough', 'garden'], bay: 'square' } satisfies Look;
const LIMEFRONT = { ...LINTELS, kind: 'greystone', win: 'french', head: 'full', frame: 'black', marks: ['belt', 'garden'] } satisfies Look;
const BALCONIED = { ...LINTELS, win: 'french', frame: 'black', top: 'coping', marks: ['rough', 'garden'], type: 'balconies', porch: 'slab' } satisfies Look;
const LATE = { kind: 'modern', base: 0.6, trim: 'grey', win: 'wide', head: 'none', frame: 'black', bay: 'none', top: 'coping', edge: 'none', marks: [], porch: 'slab' } satisfies Look;
const DEEP = { ...LATE, type: 'loggias' } satisfies Look;
const PLAINWIDE = { ...LATE, win: 'french' } satisfies Look;
/** One family since 1990: brick with stone, or a front all of stone. */
const FAMILY = { kind: 'brick', base: 1, trim: 'limestone', win: 'tall', head: 'stone', frame: 'black', bay: 'none', top: 'stone', edge: 'band', marks: ['belt', 'garden', 'quoins'], porch: 'hood' } satisfies Look;
const MANSE = { ...FAMILY, kind: 'greystone', win: 'french', head: 'full', edge: 'frieze', marks: ['belt', 'garden', 'rough'], porch: 'posts' } satisfies Look;
/** Town houses in rows, low blocks of the seventies and eighties, the four rows beside the trail. */
const ROWS = { kind: 'brick', base: 0.6, round: true, trim: 'limestone', win: 'pair', head: 'brick', frame: 'white', bay: 'none', top: 'coping', edge: 'none', marks: ['garden'], porch: 'hood' } satisfies Look;
const SEVENTY = { kind: 'modern', base: 0.15, round: true, trim: 'grey', win: 'slider', head: 'none', frame: 'bronze', bay: 'none', top: 'coping', edge: 'none', marks: [], type: 'slabs', porch: 'slab' } satisfies Look;
const TRAIL = { kind: 'modern', base: 0.3, round: true, trim: 'dark', win: 'wide', head: 'none', frame: 'black', bay: 'none', top: 'coping', edge: 'none', marks: [], type: 'boxes', box: 0xc9c5bb, porch: 'slab' } satisfies Look;
/** Villas made by hand (landmarks/hoods/wickerpark-villas.ts): the page is only for the view from afar. */
const FROMFAR = { kind: 'brick', trim: 'limestone', bay: 'none', porch: 'none', made: true } satisfies Look;

export const wickerparkhouses: Page[] = [
  // Milwaukee.
  { at: [-2350.4, 979.6], what: '1631 N Milwaukee, 2007: four storeys, two flats, over an office, red brick (county, permit, survey)', ...BLOCKFOOT, floors: 4, flat: true, wall: 0x9e5b45, side: 0x9b7d66, frame: 'white', door: 0.18, shop: true, sells: 'realty', base: 0.15, roof: 0x757371 },
  // Damen.
  { at: [-2250.4, 1495.2], what: '1351 N Damen, 2019: three storeys, three flats, dark brick (county, survey); after a street picture of 2019', ...DEEP, floors: 3, flat: true, high: 12.9, door: 0.27, roof: 0xdcdad3, wall: 0x714940, side: 0x967769, trim: 'limestone', frame: 'black', head: 'stone', top: 'metal', metal: 'black' },
  // Division.
  { at: [-2495, 1842.5], what: '2104 W Division, 1999: four storeys, three flats, brown brick (county, survey)', ...LINTELS, floors: 4, flat: true, wall: 0x7a5a4a, side: 0x9b7d66, frame: 'brown', door: 0.18, roof: 0xa39885 },
  // Ashland.
  { at: [-1491.9, 1196.7], what: '1512 N Ashland, 1892: three storeys, five flats, over a taqueria, grey stone front (county, survey)', ...GREYSTONE, floors: 3, flat: true, wall: 0xb9b09c, side: 0xb9b09c, round: true, metal: 'brown', frame: 'black', door: 0.82, kind: 'store', sells: 'taqueria', base: 0.15, roof: 0xdcdad3 },
  { at: [-1446.5, 936], what: '1633 N Ashland, 2004: four storeys, two flats, over a massage parlor, pale stone front (county, survey)', ...LIMEFRONT, floors: 4, flat: true, wall: 0xcfc4ae, side: 0x9a7565, door: 0.82, shop: true, sells: 'nails', base: 0.15, roof: 0xc3c0b8 },
  // Pierce.
  { at: [-1560.9, 1147.1], what: '1627 W Pierce, 2017: four storeys, two flats, dark brick (county, permit, survey)', ...PLAINWIDE, floors: 4, flat: true, wall: 0x4d4a48, side: 0x9b978e, door: 0.73, roof: 0xdcdad3 },
  { at: [-1612.6, 1149.4], what: '1645 W Pierce, 1898: two high storeys, a taller part, three flats, grey stone front (county, survey)', ...GREYSTONE, flat: true, wall: 0xb0a792, side: 0x9a7565, metal: 'green', door: 0.82, top: 'coping', edge: 'none', roof: 0x9c9a95 },
  { at: [-1718.7, 1108], what: '1712 W Pierce, 1996: four storeys, four flats, pale stone front (county, survey)', ...LIMEFRONT, floors: 4, flat: true, wall: 0xc3b69d, side: 0xa88a70, frame: 'bronze', door: 0.18, roof: 0x9c9a95 },
  { at: [-1742.8, 1103.8], what: '1720 W Pierce, 2008: two high storeys, a third set back, one family, red brick (county, survey)', ...FAMILY, floors: 2, flat: true, wall: 0x94523f, side: 0xa79c8c, door: 0.82, roof: 0x9c9a95 },
  { at: [-2363.7, 1150.8], what: '2024 W Pierce, 1894: drawn by hand up close, this is for the view from afar', ...FROMFAR, flat: true, high: 8.4, wall: 0x80645a, side: 0x80645a },
  { at: [-2428.1, 1152.6], what: '2046 W Pierce, 1884: three storeys, one family, red brick (county, survey)', ...ARCHED, floors: 3, flat: true, wall: 0xa3553f, side: 0xa88a70, metal: 'black', frame: 'black', door: 0.18, roof: 0xc3c0b8 },
  { at: [-2548.3, 1156.9], what: '2118 W Pierce, 1903: drawn by hand up close, this is for the view from afar', ...FROMFAR, flat: true, high: 9, wall: 0xd3cab8, side: 0xd3cab8, roof: 0xdcdad3 },
  { at: [-2567.4, 1156.6], what: '2124 W Pierce, 1873: drawn by hand up close, this is for the view from afar', ...FROMFAR, flat: true, high: 8.6, wall: 0xd0bfa0, side: 0xd0bfa0, roof: 0x9c9a95 },
  // Hoyne.
  { at: [-2494.9, 1700.9], what: '1248 N Hoyne, 1895: three storeys, three flats, tan brick (county, survey)', ...ROMAN, floors: 3, flat: true, wall: 0xb99c74, side: 0xa88a70, frame: 'green', door: 0.18, roof: 0xdcdad3 },
  { at: [-2484.6, 1583], what: '1322 N Hoyne, 1916: three storeys, six flats, long and shallow along Hoyne, three doors (county, survey)', ...LOZENGE, floors: 3, flat: true, wall: 0xb18f6c, side: 0xb18f6c, round: true, roof: 0xdcdad3, made: true },
  { at: [-2497.8, 1540.7], what: '1336 N Hoyne, 1877: drawn by hand up close, this is for the view from afar', ...FROMFAR, wall: 0xb5a58c, side: 0xb5a58c },
  { at: [-2499, 1525.6], what: '1342 N Hoyne, 2021: three storeys, one family, brown brick (county, permit, survey)', ...PLAINWIDE, floors: 3, flat: true, wall: 0x84604f, side: 0xa79c8c, door: 0.27, roof: 0xdcdad3 },
  { at: [-2444.9, 1511.2], what: '1345 N Hoyne, 1902: three storeys, three flats, brown brick (county, survey)', ...LOZENGE, floors: 3, flat: true, wall: 0x735043, side: 0x9b7d66, frame: 'brown', door: 0.82, roof: 0xdcdad3 },
  { at: [-2444.7, 1494.5], what: '1351 N Hoyne, 1898: three storeys, six flats, red brick (county, survey)', ...BAYED, floors: 3, flat: true, wall: 0x9a4f3f, side: 0x9b7d66, metal: 'green', frame: 'bronze', door: 0.82, roof: 0xdcdad3 },
  { at: [-2504, 1491.6], what: '1352 N Hoyne, 1906: three storeys, six flats, tan brick (county, survey)', ...PORCHED, floors: 3, flat: true, wall: 0xb18f6c, side: 0x9a7565, door: 0.18, roof: 0xdcdad3 },
  { at: [-2502, 1479.8], what: '1356 N Hoyne, 1872: three storeys, one family, red brick (county, survey)', ...ITALIAN, floors: 3, flat: true, wall: 0x9a4f3f, side: 0x9a7565, metal: 'green', door: 0.82, roof: 0xc3c0b8 },
  { at: [-2441.4, 1371.2], what: '1417 N Hoyne, 1894: drawn by hand up close, this is for the view from afar', ...FROMFAR, wall: 0xa6574a, side: 0xa6574a, roof: 0xc3c0b8 },
  { at: [-2450.3, 1338.9], what: '1427 N Hoyne, 1887: drawn by hand up close, this is for the view from afar', ...FROMFAR, wall: 0xc6bdab, side: 0xc6bdab, roof: 0x9c9a95 },
  { at: [-2507.2, 991.8], what: '1616 N Hoyne, 1908: two storeys, seven flats, an old workshop round a yard, lofts now (county, survey)', ...WORKS, floors: 2, flat: true, wall: 0x8f5342, side: 0x8f5342, round: true, roof: 0xdcdad3 },
  { at: [-2465.7, 713], what: '1743 N Hoyne, 2018: three storeys, brown brick (county, permit, survey)', ...BALCONIED, floors: 3, flat: true, wall: 0x84604f, side: 0x9b978e, frame: 'green', door: 0.27, roof: 0xdcdad3 },
  // Leavitt.
  { at: [-2657.7, 1647.3], what: '1307 N Leavitt, 1889: three storeys, six flats, its long side on Leavitt (county, survey)', ...ARCHED, floors: 3, flat: true, wall: 0x9a4f3f, side: 0x9a4f3f, round: true, roof: 0xdcdad3, made: true },
  { at: [-2636.6, 1538.9], what: '1335-1339 N Leavitt, 1982: two storeys, nine flats, affordable flats (county, survey)', ...SEVENTY, floors: 2, flat: true, wall: 0x9c7a5f, side: 0x9c7a5f, made: true },
  { at: [-2647.3, 1510], what: '1349 N Leavitt, 2014: three storeys, three flats, pale brick (county, survey)', ...DEEP, floors: 3, flat: true, high: 12.9, wall: 0xc9c5bb, side: 0x8f7b6c, door: 0.73 },
  { at: [-2651.3, 1370.8], what: '1427 N Leavitt, 1892: three storeys, three flats, grey stone front (county, survey)', ...GREYSTONE, floors: 3, flat: true, wall: 0xb9b09c, side: 0x9a7565, metal: 'brown', door: 0.82, roof: 0xdcdad3 },
  { at: [-2702.1, 1298.5], what: '1452 N Leavitt, 2021: four storeys, three flats, tan brick (county, permit, survey)', ...PLAINWIDE, floors: 4, flat: true, high: 15.1, wall: 0xb49a7a, side: 0xa79c8c, door: 0.27, roof: 0xdcdad3 },
  { at: [-2706.2, 1175.5], what: '1526 N Leavitt, 2021: three storeys, three flats, pale brick (county, survey)', ...DEEP, floors: 3, flat: true, high: 12.9, wall: 0xc9c5bb, side: 0x8f7b6c, door: 0.27, roof: 0xa39885 },
  // Le Moyne.
  { at: [-1513.2, 1231.3], what: '1613 W Le Moyne, 2000: three storeys, three flats, pale stone front (county, survey)', ...LIMEFRONT, floors: 3, flat: true, wall: 0xcfc4ae, side: 0x9a7565, door: 0.18, roof: 0xc3c0b8 },
  { at: [-1555.7, 1232.2], what: '1627-1629 W Le Moyne, 1998: three storeys, five flats, red brick (county, survey)', ...LINTELS, floors: 3, flat: true, wall: 0x8a4b3d, side: 0xa88a70, frame: 'green', door: 0.82, roof: 0xc3c0b8 },
  { at: [-1568.3, 1190.2], what: '1630 W Le Moyne, 2015: four storeys, two flats, tan brick (county, survey)', ...PLAINWIDE, floors: 4, flat: true, wall: 0xb49a7a, side: 0xa79c8c, door: 0.27, roof: 0xc3c0b8 },
  { at: [-1574.2, 1231.4], what: '1633 W Le Moyne, 1998: three storeys, four flats, tan brick (county, survey)', ...BLOCKFOOT, floors: 3, flat: true, wall: 0xbda585, side: 0x9b7d66, frame: 'green', door: 0.82 },
  { at: [-1588.6, 1233], what: '1637 W Le Moyne, 2003: four storeys, three flats, pale stone front (county, survey)', ...LIMEFRONT, floors: 4, flat: true, wall: 0xc3b69d, side: 0xa88a70, frame: 'green', door: 0.82, roof: 0xc3c0b8 },
  { at: [-1603.4, 1231.4], what: '1643 W Le Moyne, 1997: three storeys, three flats, brown brick, pitched roof (air) (county, survey)', ...LINTELS, floors: 3, wall: 0x7a5a4a, side: 0x9a7565, door: 0.18, roof: 0x9c9a95 },
  { at: [-1747.5, 1234.1], what: '1723 W Le Moyne, 2008: three storeys, two flats, brown brick (county, permit, survey)', ...LINTELS, floors: 3, flat: true, high: 12.9, wall: 0x84604f, side: 0x8f7b6c, frame: 'green', door: 0.82 },
  { at: [-1754.9, 1235], what: '1725 W Le Moyne, 2008: three storeys, two flats, pale stone front (county, permit, survey)', ...LIMEFRONT, floors: 3, flat: true, high: 12.9, wall: 0xcfc4ae, side: 0xa79c8c, door: 0.18, roof: 0xdcdad3 },
  { at: [-1849.8, 1230.6], what: '1757 W Le Moyne, 2025: four storeys, eight flats, new at the corner of Wood Street, wide (county, permit, survey)', ...DEEP, floors: 4, flat: true, wall: 0x6e4438, side: 0x6e4438, round: true, type: 'piers', roof: 0xdcdad3, made: true },
  { at: [-2648.4, 1294.3], what: '2148-2156 W Le Moyne, 1983: one storey under a high roof, two flats, four town houses under one long roof of dark shingles (air) (county, survey)', ...ROWS, wall: 0xa0826a, side: 0xa0826a, roof: 0x524f4d, made: true },
  // Schiller.
  { at: [-2081.6, 1443.8], what: '1909 W Schiller, 2021: three storeys, three flats side by side with a porch along the side (county, permit, survey)', ...DEEP, floors: 3, flat: true, wall: 0x6a6560, side: 0x9b978e, type: 'grid', roof: 0xdcdad3, made: true },
  { at: [-2093.2, 1446.1], what: '1909 W Schiller, 2021: three storeys, four flats, four flats, a new house beside another of its year (county, survey)', ...DEEP, floors: 3, flat: true, wall: 0xbda585, side: 0x9b978e, type: 'loggias', roof: 0xc3c0b8 },
  { at: [-2571.9, 1409.1], what: '2128 W Schiller, 1897: three storeys, four flats, red brick, pitched roof (air) (county, survey)', ...CORNICED, floors: 3, wall: 0x7f4336, side: 0x9b7d66, frame: 'bronze', door: 0.18 },
  // Evergreen.
  { at: [-2023.4, 1443.9], what: '1837 W Evergreen, 1888: four storeys, four flats, red brick (county, survey)', ...BAYED, floors: 4, flat: true, wall: 0x9a4f3f, side: 0x9b7d66, metal: 'green', frame: 'white', door: 0.82, roof: 0xdcdad3 },
  { at: [-2521.9, 1585.2], what: '2115 W Evergreen, 1894: drawn by hand up close, this is for the view from afar', ...FROMFAR, wall: 0xcac2b3, side: 0xcac2b3 },
  // Beach.
  { at: [-1719.3, 1398.8], what: '1715 W Beach, 1882: four storeys, three flats, brown brick (county, survey)', ...ITALIAN, floors: 4, flat: true, high: 15.3, wall: 0x84604c, side: 0x9b7d66, metal: 'green', frame: 'bronze', door: 0.82, roof: 0xc3c0b8 },
  { at: [-1818.5, 1357.1], what: '1746 W Beach, 1883: three storeys, six flats, grey stone front (county, survey)', ...GREYSTONE, floors: 3, flat: true, wall: 0xb9b09c, side: 0x9a7565, metal: 'brown', door: 0.82, roof: 0x9c9a95 },
  // Bell.
  { at: [-2756.3, 1213.3], what: '1515 N Bell, 1888: three storeys, four flats, brown brick (county, survey)', ...ROMAN, floors: 3, flat: true, wall: 0x735043, side: 0x9b7d66, frame: 'white', door: 0.18, roof: 0xdcdad3 },
  { at: [-2754.2, 1139.3], what: '1539 N Bell, 1910: three storeys, six flats, brown brick (county, survey)', ...LOZENGE, floors: 3, flat: true, wall: 0x7a5244, side: 0x9a7565, door: 0.82, roof: 0xdcdad3 },
  { at: [-2808.9, 965.8], what: '1630 N Bell, 1902: four storeys, three flats, tan brick (county, survey)', ...PORCHED, floors: 4, flat: true, high: 14.9, wall: 0xb99c74, side: 0xa88a70, frame: 'black', door: 0.82, roof: 0xc3c0b8 },
  { at: [-2762.4, 879.8], what: '1657 N Bell, 1897: three storeys, six flats, orange-red brick (county, survey)', ...CORNICED, floors: 3, flat: true, wall: 0xb0654a, side: 0x9a7565, metal: 'cream', door: 0.18, roof: 0xdcdad3 },
  { at: [-2764.3, 871.4], what: '1661 N Bell, 1995: three storeys, three flats, red brick (county, survey)', ...LINTELS, floors: 3, flat: true, high: 12.9, wall: 0x94523f, side: 0x9a7565, door: 0.82, roof: 0xc3c0b8 },
  // Bloomingdale.
  { at: [-2926.7, 639.6], what: '2306 W Bloomingdale, year unknown: three storeys, town houses in a row beside The 606, their garages behind (air) (county, survey)', ...TRAIL, floors: 4, flat: true, wall: 0x84604f, side: 0x84604f, roof: 0xdcdad3 },
  { at: [-2944, 650], what: '2310 W Bloomingdale, year unknown: three storeys, the row on the street (air) (county, survey)', ...TRAIL, floors: 4, flat: true, wall: 0x5f5650, side: 0x5f5650, roof: 0xdcdad3 },
  { at: [-2940, 634.3], what: '2312 W Bloomingdale, year unknown: three storeys, the row that turns with the yard (air) (county, survey)', ...TRAIL, floors: 4, flat: true, wall: 0x84604f, side: 0x84604f, roof: 0xdcdad3 },
  { at: [-2956.4, 633.4], what: '2318 W Bloomingdale, year unknown: three storeys, the last of the four rows (air) (county, survey)', ...TRAIL, floors: 4, flat: true, wall: 0x84604f, side: 0x84604f, roof: 0xdcdad3 },
  // Bosworth.
  { at: [-1319.4, 1609.1], what: '1311 N Bosworth, 1892: four storeys, six flats, grey stone front (county, permit, survey)', ...GREYSTONE, floors: 4, flat: true, wall: 0xb0a792, side: 0xa88a70, metal: 'green', frame: 'brown', door: 0.82 },
  // Churchill.
  { at: [-2361.9, 610.5], what: '2023 W Churchill, year unknown: three storeys, one of ten built side by side (county, survey)', ...MANSE, floors: 3, flat: true, wall: 0xcfc4ae, side: 0xa79c8c, door: 0.18, roof: 0xc3c0b8 },
  { at: [-2370.8, 610.7], what: '2025 W Churchill, 1999: three storeys, one family, one of ten built side by side (county, survey)', ...FAMILY, floors: 3, flat: true, wall: 0x94523f, side: 0xa79c8c, door: 0.82, roof: 0x9c9a95 },
  { at: [-2379.9, 610.9], what: '2029 W Churchill, 2000: three storeys, two flats, one of ten built side by side (county, survey)', ...MANSE, floors: 3, flat: true, wall: 0xc3b69d, side: 0xa79c8c, door: 0.18, roof: 0xc3c0b8 },
  { at: [-2388.8, 611.1], what: '2031 W Churchill, 1999: three storeys, one family, one of ten built side by side (county, survey)', ...FAMILY, floors: 3, flat: true, wall: 0xa88a6c, side: 0xa79c8c, door: 0.82, roof: 0xdcdad3 },
  { at: [-2397.5, 611.2], what: '2033 W Churchill, 2001: three storeys, one family, one of ten built side by side (county, survey)', ...FAMILY, floors: 3, flat: true, wall: 0x7a4c40, side: 0xa79c8c, door: 0.18, roof: 0xdcdad3 },
  { at: [-2406.5, 611.4], what: '2037 W Churchill, 1999: three storeys, one family, one of ten built side by side (county, survey)', ...MANSE, floors: 3, flat: true, wall: 0xcfc4ae, side: 0xa79c8c, door: 0.82, roof: 0xc3c0b8 },
  { at: [-2415.4, 611.6], what: '2039 W Churchill, 2001: three storeys, one family, one of ten built side by side (county, survey)', ...FAMILY, floors: 3, flat: true, wall: 0x94523f, side: 0xa79c8c, door: 0.18, roof: 0xc3c0b8 },
  { at: [-2424.1, 611.8], what: '2041 W Churchill, 2000: three storeys, one family, one of ten built side by side (county, survey)', ...MANSE, floors: 3, flat: true, wall: 0xc3b69d, side: 0xa79c8c, door: 0.82, roof: 0xc3c0b8 },
  { at: [-2432.5, 612], what: '2045 W Churchill, 1999: three storeys, one family, one of ten built side by side (county, survey)', ...FAMILY, floors: 3, flat: true, wall: 0xa88a6c, side: 0xa79c8c, door: 0.18, roof: 0xc3c0b8 },
  { at: [-2440.8, 612.2], what: '2047 W Churchill, 1999: three storeys, one family, one of ten built side by side (county, survey)', ...FAMILY, floors: 3, flat: true, wall: 0x7a4c40, side: 0xa79c8c, door: 0.82, roof: 0xc3c0b8 },
  // Claremont.
  { at: [-3002, 1622.7], what: '1314 N Claremont, 1911: three storeys, six flats, tan brick (county, survey)', ...LOZENGE, floors: 3, flat: true, wall: 0xa98a66, side: 0x9b7d66, frame: 'white', door: 0.18, roof: 0x757371 },
  { at: [-3003.4, 1594.6], what: '1324 N Claremont, 1906: three storeys, six flats, red brick (county, survey)', ...PORCHED, floors: 3, flat: true, wall: 0x7f4336, side: 0x9a7565, door: 0.18, roof: 0xdcdad3 },
  { at: [-2964.2, 991.8], what: '1625 N Claremont, 1908: three storeys, six flats, brown brick (county, survey)', ...CORNICED, floors: 3, flat: true, wall: 0x84604c, side: 0xa88a70, metal: 'green', frame: 'brown', door: 0.82, roof: 0xdcdad3 },
  { at: [-3012.3, 922.7], what: '1644 N Claremont, 2001: three storeys, three flats, red brick, pitched roof (air) (county, survey)', ...BALCONIED, floors: 3, wall: 0x8a4b3d, side: 0xa88a70, frame: 'black', door: 0.73, roof: 0xa39885 },
  { at: [-3014.3, 899.9], what: '1652 N Claremont, 1999: three storeys, three flats, tan brick, pitched roof (air) (county, survey)', ...BLOCKFOOT, floors: 3, wall: 0xa88a6c, side: 0xa88a70, frame: 'black', door: 0.82 },
  // Concord.
  { at: [-2559.2, 950], what: '2120 W Concord, 1893: three storeys, four flats, brown brick (county, survey)', ...BAYED, floors: 3, flat: true, wall: 0x735043, side: 0x9b7d66, metal: 'brown', frame: 'bronze', door: 0.82, roof: 0xdcdad3 },
  { at: [-2558.5, 997], what: '2121 W Concord, 1889: three storeys, two flats, two bays and a court between them (air) (county, survey)', ...ROMAN, floors: 3, flat: true, wall: 0x84604c, side: 0x9a7565, bay: 'slant', roof: 0xdcdad3 },
  { at: [-2605.8, 952.7], what: '2134 W Concord, 1886: three storeys, three flats, red brick (county, survey)', ...CORNICED, floors: 3, flat: true, wall: 0xa3553f, side: 0x9a7565, metal: 'black', door: 0.18, roof: 0xdcdad3 },
  { at: [-2658.6, 952.6], what: '2152 W Concord, 1892: three storeys, four flats, tan brick (county, survey)', ...ROMAN, floors: 3, flat: true, wall: 0xb99c74, side: 0xa88a70, frame: 'black', door: 0.18, roof: 0xdcdad3 },
  // Crystal.
  { at: [-2120.5, 1739.5], what: '1914 W Crystal, 1918: three storeys, six flats, red brick (county, survey)', ...PORCHED, floors: 3, flat: true, wall: 0xa3553f, side: 0x9b7d66, frame: 'bronze', door: 0.82, roof: 0xdcdad3 },
  { at: [-2186.3, 1784.3], what: '1933-1941 W Crystal, 1994: two storeys and a third in the roof, homes under a long roof of dark shingles (air) (county, survey)', ...ROWS, floors: 2, wall: 0x8a5f4c, side: 0x8a5f4c, roof: 0x524f4d, marks: ['belt'] },
  { at: [-2337.5, 1744.4], what: '2020 W Crystal, 2014: three storeys, two flats, brown brick (county, permit, survey)', ...BALCONIED, floors: 3, flat: true, high: 12.9, wall: 0x84604f, side: 0x9b978e, frame: 'white', door: 0.73, roof: 0xc3c0b8 },
  { at: [-2545.3, 1745.7], what: '2122-2124 W Crystal, 2019: three storeys, six flats, two houses in one, a terrace on the roof (air) (county, permit, survey)', ...DEEP, floors: 3, flat: true, wall: 0x55524f, side: 0x9b978e, type: 'loggias', roof: 0xc3c0b8 },
  { at: [-2565.3, 1794.2], what: '2129 W Crystal, 2024: three storeys, two halves, a terrace on the roof (air) (county, permit, survey)', ...DEEP, floors: 3, flat: true, wall: 0xc9c5bb, side: 0x9b978e, type: 'boxes', box: 0x4a4c4f, roof: 0xc3c0b8 },
  { at: [-2585.3, 1747.4], what: '2134 W Crystal, 1997: four storeys, three flats, pale stone front (county, survey)', ...LIMEFRONT, floors: 4, flat: true, wall: 0xd3c9b7, side: 0x9b7d66, frame: 'black', door: 0.18, roof: 0xdcdad3 },
  { at: [-2593, 1747.5], what: '2136 W Crystal, 1997: three storeys, three flats, red brick (county, survey)', ...LINTELS, floors: 3, flat: true, high: 12.9, wall: 0x94523f, side: 0x9a7565, door: 0.82, roof: 0xdcdad3 },
  { at: [-2592, 1794.3], what: '2139 W Crystal, 1997: three storeys, three flats, tan brick (county, survey)', ...BLOCKFOOT, floors: 3, flat: true, high: 12.9, wall: 0xa88a6c, side: 0xa88a70, frame: 'white', door: 0.82, roof: 0xdcdad3 },
  // Dean.
  { at: [-1681.3, 1435.7], what: '1349 N Dean, 1879: three storeys, six flats, its yard cut out of the back (county, survey)', ...CORNICED, floors: 3, flat: true, wall: 0xa9684c, side: 0x9a7565 },
  { at: [-1693.2, 1434.9], what: '1351 N Dean, year unknown: three storeys, bent round the corner of the lot (county, survey)', ...BAYED, floors: 3, flat: true, wall: 0x7f4336, side: 0x9a7565, top: 'coping', edge: 'none', roof: 0xc3c0b8 },
  // Elk Grove.
  { at: [-1926.2, 1275.4], what: '1410 N Elk Grove, 2025: three storeys, new in 2025, a building site in the photo of that spring (air) (county, survey)', ...DEEP, floors: 3, flat: true, wall: 0xbdb9ae, side: 0x9b978e, round: true, roof: 0xc3c0b8 },
  { at: [-1969.9, 1174.5], what: '1443 N Elk Grove, 2007: three storeys, one family, pale stone front (county, permit, survey)', ...MANSE, floors: 3, flat: true, wall: 0xc3b69d, side: 0xc3b69d, round: true, frame: 'black', door: 0.82, roof: 0x9c9a95 },
  { at: [-2031.5, 1182.9], what: '1506 N Elk Grove, 2021: two high storeys, a third set back, one family, pale stone front (county, permit, survey)', ...MANSE, floors: 2, flat: true, wall: 0xcfc4ae, side: 0xa79c8c, door: 0.82, roof: 0xdcdad3 },
  { at: [-2065, 1151.2], what: '1520 N Elk Grove, 2021: four storeys, two flats, brown brick (county, survey)', ...BALCONIED, floors: 4, flat: true, wall: 0x84604f, side: 0x9b978e, frame: 'black', door: 0.73 },
  { at: [-2088.5, 1144.3], what: '1526 N Elk Grove, 2008: four low storeys, one family, tan brick (county, survey)', ...FAMILY, floors: 4, flat: true, wall: 0xbda585, side: 0x8f7b6c, frame: 'white', door: 0.18, roof: 0xc3c0b8 },
  // Ellen.
  { at: [-2123.2, 1588.4], what: '1916 W Ellen, year unknown: three storeys, alone on its corner, a long white roof (air) (county, survey)', ...LOZENGE, floors: 3, flat: true, wall: 0x84604c, side: 0x84604c, round: true, roof: 0xdcdad3 },
  // Hermitage.
  { at: [-1752.9, 757.6], what: '1725 N Hermitage, 1897: three storeys, three flats, brown brick, pitched roof (air) (county, survey)', ...BAYED, floors: 3, wall: 0x735043, side: 0x9b7d66, frame: 'brown', door: 0.82, roof: 0xc3c0b8 },
  // Hirsch.
  { at: [-3049.1, 1466.9], what: '2354 W Hirsch, 1898: three storeys, six flats, a long side on Hirsch Street (county, survey)', ...CORNICED, floors: 3, flat: true, wall: 0x7a5244, side: 0x7a5244, round: true, roof: 0xdcdad3, made: true },
  // Honore.
  { at: [-1923.2, 1652.3], what: '1261-1265 N Honore, 1890: three storeys, six flats, red brick (county, permit, survey)', ...CORNICED, floors: 3, flat: true, wall: 0xa3553f, side: 0x9a7565, metal: 'black', door: 0.18, roof: 0xdcdad3 },
  { at: [-1949.1, 1145], what: '1547 N Honore, 1999: four storeys, three flats, brown brick (county, survey)', ...LINTELS, floors: 4, flat: true, wall: 0x7a5a4a, side: 0x9b7d66, frame: 'white', door: 0.18 },
  // Julian.
  { at: [-1544, 1275.2], what: '1622 W Julian, 2008: three storeys, two flats, red brick (county, permit, survey)', ...BLOCKFOOT, floors: 3, flat: true, high: 12.9, wall: 0x9e5b45, side: 0x8f7b6c, frame: 'brown', door: 0.18, roof: 0xdcdad3 },
  { at: [-1558.5, 1274.9], what: '1628 W Julian, 2014: three storeys, two flats, pale brick (county, survey)', ...DEEP, floors: 3, flat: true, high: 12.9, wall: 0xc9c5bb, side: 0x8f7b6c, door: 0.27, roof: 0xc3c0b8 },
  { at: [-1565.8, 1272.9], what: '1630 W Julian, 2007: four storeys, three flats, tan brick (county, permit, survey)', ...BALCONIED, floors: 4, flat: true, wall: 0xb49a7a, side: 0x9a7565, door: 0.27, roof: 0xa39885 },
  { at: [-1714.5, 1321.2], what: '1713 W Julian, 1898: three storeys, six flats, grey stone front (county, survey)', ...GREYSTONE, floors: 3, flat: true, wall: 0xb9b09c, side: 0x9a7565, metal: 'brown', door: 0.82, roof: 0xdcdad3 },
  { at: [-1760.6, 1319.2], what: '1727 W Julian, 1997: two high storeys, a third set back, one family, tan brick (county, survey)', ...FAMILY, floors: 2, flat: true, wall: 0xbda585, side: 0x9b7d66, frame: 'black', door: 0.18 },
  { at: [-1820.1, 1269.7], what: '1746 W Julian, 1896: three storeys, four flats, brown brick (county, survey)', ...ROMAN, floors: 3, flat: true, wall: 0x84604c, side: 0xa88a70, frame: 'brown', door: 0.18, roof: 0xdcdad3 },
  // Marshfield.
  { at: [-1594.6, 977.5], what: '1618 N Marshfield, 1887: four storeys, one family, brown brick (county, survey)', ...ROMAN, floors: 4, flat: true, wall: 0x84604c, side: 0xa88a70, frame: 'black', door: 0.18, roof: 0xdcdad3 },
  { at: [-1592.9, 944.6], what: '1628 N Marshfield, 1890: three storeys, six flats, orange-red brick, pitched roof (air) (county, survey)', ...CORNICED, floors: 3, wall: 0xb5724f, side: 0x9b7d66, frame: 'black', door: 0.18, roof: 0xc3c0b8 },
  // Moorman.
  { at: [-1734.5, 1668], what: '1318 N Moorman, 2014: the next one, two storeys, boards the colour of slate (county, permit)', ...PLAINWIDE, floors: 2, flat: true, base: 0.4, wall: 0x59646b, side: 0x59646b, round: true, roof: 0xdcdad3 },
  { at: [-1737, 1661], what: '1320 N Moorman, 2016: a wedge between two streets, two storeys, pale boards of cement and dark boxes (county, permit)', ...PLAINWIDE, floors: 2, flat: true, base: 0.4, wall: 0xbdb9ae, side: 0xbdb9ae, round: true, type: 'boxes', box: 0x46484b, roof: 0xdcdad3 },
  // N.
  { at: [-1497.6, 1019], what: '1606 W N, 2002: four storeys, three flats, over a shop, red brick (county, survey); after a street picture of 2023', ...BALCONIED, floors: 4, flat: true, side: 0xa88a70, frame: 'bronze', door: 0.27, shop: true, sells: 'gallery', base: 0.15, roof: 0xdcdad3, wall: 0x9e785c, trim: 'limestone', win: 'triple', head: 'none', edge: 'band', top: 'coping' },
  { at: [-1824.3, 1066.4], what: '1747 W North, 2008: three flats over a shop, a frame of white steel with large panes before dark brick; after a street picture of 2023', ...BLOCKFOOT, flat: true, door: 0.82, shop: true, sells: 'clothes', base: 0.15, roof: 0xdcdad3, kind: 'modern', type: 'grid', floors: 4, wall: 0x4b4d50, side: 0x4b4d50, frame: 'white', win: 'wide', top: 'coping', marks: [], bay: 'none', made: true },
  { at: [-1853.2, 1025.7], what: '1754 W N, 1888: three storeys, eight flats, over shops, orange-red brick (county, survey)', ...CORNICED, floors: 3, flat: true, wall: 0xb5724f, side: 0x9b7d66, metal: 'cream', frame: 'brown', door: 0.18, kind: 'store', shop: true, sells: 'tailor', base: 0.15, roof: 0xdcdad3 },
  // N Wilmot.
  { at: [-2575, 671.8], what: 'N Wilmot, 2015: three storeys, one family, pale stone front (county, survey)', ...MANSE, floors: 3, flat: true, high: 12.8, wall: 0xd3c9b7, side: 0x8f7b6c, frame: 'bronze', door: 0.82, roof: 0xdcdad3 },
  // Oakley.
  { at: [-2842.2, 1664.5], what: '1301 N Oakley, 1884: three storeys, five flats, orange-red brick (county, survey)', ...ARCHED, floors: 3, flat: true, wall: 0xa9684c, side: 0xa88a70, metal: 'brown', frame: 'black', door: 0.82, roof: 0xdcdad3 },
  { at: [-2850.8, 1626.7], what: '1313 N Oakley, 1891: four storeys, three flats, grey stone front (county, survey)', ...GREYSTONE, floors: 4, flat: true, wall: 0xb0a792, side: 0x9a7565, metal: 'green', door: 0.82, roof: 0xdcdad3 },
  { at: [-2845.5, 1516.8], what: '1349 N Oakley, 1898: two high storeys, a third set back, one family, brown brick (county, survey)', ...BAYED, floors: 2, flat: true, wall: 0x84604c, side: 0xa88a70, metal: 'brown', frame: 'white', door: 0.82, roof: 0xc3c0b8 },
  { at: [-2863.5, 1114], what: '1549 N Oakley, 1894: three storeys, three flats, red brick (county, survey)', ...CORNICED, floors: 3, flat: true, wall: 0xa3553f, side: 0x9b7d66, metal: 'black', frame: 'brown', door: 0.18, roof: 0xdcdad3 },
  { at: [-2863.5, 1008.3], what: '1617-1619 N Oakley, 1997: three storeys, six flats, pale stone front (county, survey)', ...LIMEFRONT, floors: 3, flat: true, wall: 0xcfc4ae, side: 0x9a7565, door: 0.18, roof: 0xdcdad3 },
  { at: [-2914, 948.4], what: '1636 N Oakley, 1999: four storeys, five flats, red brick (county, survey)', ...LINTELS, floors: 4, flat: true, wall: 0x8a4b3d, side: 0xa88a70, frame: 'brown', door: 0.82, roof: 0xc3c0b8 },
  { at: [-2865.2, 942.8], what: '1639 N Oakley, 1999: four storeys, three flats, tan brick (county, survey)', ...BLOCKFOOT, floors: 4, flat: true, wall: 0xbda585, side: 0x9b7d66, frame: 'brown', door: 0.82, roof: 0xc3c0b8 },
  { at: [-2865.8, 882.8], what: '1659 N Oakley, 1996: four storeys, four flats, brown brick (county, survey)', ...LINTELS, floors: 4, flat: true, wall: 0x7a5a4a, side: 0x9a7565, door: 0.18, roof: 0x9c9a95 },
  // Paulina.
  { at: [-1722.9, 1800.1], what: '1212 N Paulina, 2019: three storeys, three flats, tan brick (county, survey)', ...PLAINWIDE, floors: 3, flat: true, wall: 0xb49a7a, side: 0xa79c8c, door: 0.73, roof: 0xc3c0b8 },
  { at: [-1674, 1791.9], what: '1217 N Paulina, 2021: four storeys, three flats, dark brick (county, permit, survey)', ...DEEP, floors: 4, flat: true, wall: 0x4d4a48, side: 0xa79c8c, door: 0.73 },
  { at: [-1679.7, 1738.3], what: '1233 N Paulina, 2021: four storeys, four flats, garage for four cars inside, terrace on the roof (county, permit, survey)', ...DEEP, floors: 4, flat: true, wall: 0x46484b, side: 0x9b978e, type: 'boxes', box: 0xc9c5bb, roof: 0xa39885 },
  { at: [-1693.5, 1693.2], what: '1248 N Paulina, 1883: three storeys, three flats, brown brick (county, survey)', ...ITALIAN, floors: 3, flat: true, wall: 0x735043, side: 0x735043, round: true, metal: 'black', frame: 'white', door: 0.18 },
  { at: [-1680.7, 1504.5], what: '1352 N Paulina, 1893: three storeys, one family, tan brick (county, survey)', ...ROMAN, floors: 3, flat: true, wall: 0xb18f6c, side: 0xb18f6c, round: true, door: 0.18, roof: 0xdcdad3 },
  { at: [-1686.1, 1392.3], what: '1418 N Paulina, 1878: three storeys, four flats, grey stone front (county, survey)', ...GREYSTONE, floors: 3, flat: true, wall: 0xc0b7a2, side: 0xc0b7a2, round: true, metal: 'cream', door: 0.18, roof: 0xdcdad3 },
  { at: [-1644, 1355.5], what: '1427-1429 N Paulina, 1998: three storeys, four flats, pale stone front (county, survey)', ...LIMEFRONT, floors: 3, flat: true, wall: 0xc3b69d, side: 0xa88a70, frame: 'green', door: 0.18, roof: 0xa39885 },
  { at: [-1686, 1360.1], what: '1428 N Paulina, 1869: four storeys, three flats, red brick (county, survey)', ...ARCHED, floors: 4, flat: true, high: 15.6, wall: 0x9a4f3f, side: 0xa88a70, metal: 'green', frame: 'brown', door: 0.82, roof: 0x9c9a95 },
  { at: [-1686.6, 1345.2], what: '1432 N Paulina, 1898: three storeys, six flats, red brick, pitched roof (air) (county, survey)', ...BAYED, floors: 3, wall: 0x7f4336, side: 0xa88a70, frame: 'green', door: 0.82, roof: 0xdcdad3 },
  { at: [-1640.4, 1344.4], what: '1433 N Paulina, 1890: three storeys, four flats, grey stone front (county, survey)', ...GREYSTONE, floors: 3, flat: true, wall: 0xa7a090, side: 0x9b7d66, metal: 'brown', frame: 'green', door: 0.82, roof: 0xdcdad3 },
  { at: [-1694.3, 1201.6], what: '1500 N Paulina, 1997: three storeys, one family, painted boards (county, survey)', ...BOARDS, floors: 3, flat: true, wall: 0x8f9ba0, side: 0x8f9ba0, round: true, door: 0.18 },
  { at: [-1647.7, 1093.3], what: '1535 N Paulina, 1895: three storeys, four flats, brown brick, pitched roof (air) (county, survey)', ...ROMAN, floors: 3, wall: 0x7a5244, side: 0x9a7565, door: 0.18, roof: 0x9c9a95 },
  { at: [-1697.8, 966.9], what: '1622 N Paulina, 2009: three storeys, one family, pale stone front (county, permit, survey)', ...MANSE, floors: 3, flat: true, high: 12.1, wall: 0xc3b69d, side: 0x9b978e, frame: 'brown', door: 0.82, roof: 0xc3c0b8 },
  { at: [-1650.5, 938.2], what: '1631 N Paulina, 1883: three storeys, three flats, red brick, pitched roof (air) (county, survey)', ...BAYED, floors: 3, wall: 0x8c4a3a, side: 0x9b7d66, frame: 'brown', door: 0.82, roof: 0xc3c0b8 },
  { at: [-1698.6, 929.8], what: '1634 N Paulina, 1889: three storeys, six flats, orange-red brick, pitched roof (air) (county, survey)', ...CORNICED, floors: 3, wall: 0xa9684c, side: 0xa88a70, frame: 'bronze', door: 0.18, roof: 0xa39885 },
  { at: [-1649.2, 915.1], what: '1639 N Paulina, 1889: four storeys, five flats, grey stone front (county, survey)', ...GREYSTONE, floors: 4, flat: true, wall: 0xb0a792, side: 0x9b7d66, metal: 'green', frame: 'black', door: 0.82, roof: 0xdcdad3 },
  { at: [-1649.4, 893.9], what: '1647 N Paulina, 2017: two storeys, two flats, dark brick (county, permit, survey)', ...PLAINWIDE, floors: 2, flat: true, wall: 0x4d4a48, side: 0x9b978e, door: 0.73, roof: 0xdcdad3 },
  { at: [-1649, 884.9], what: '1649 N Paulina, 1888: three storeys, six flats, brown brick, pitched roof (air) (county, survey)', ...BAYED, floors: 3, wall: 0x7a5244, side: 0x9a7565, door: 0.82, roof: 0xa39885 },
  // Potomac.
  { at: [-2107.4, 1644.6], what: '1910 W Potomac, 1999: three storeys, three flats, red brick, pitched roof (air) (county, survey)', ...LINTELS, floors: 3, wall: 0x9e5b45, side: 0x9b7d66, frame: 'black', door: 0.82, roof: 0xc3c0b8 },
  { at: [-2155.2, 1687.4], what: '1929 W Potomac, 2009: three storeys, five flats, five flats, wide (county, permit, survey)', ...BALCONIED, floors: 3, flat: true, wall: 0x94523f, side: 0xa79c8c, roof: 0xdcdad3 },
  { at: [-2361.7, 1644.2], what: '2026 W Potomac, 1905: three storeys, three flats, brown brick (county, survey)', ...CORNICED, floors: 3, flat: true, wall: 0x7a5244, side: 0x9a7565, metal: 'brown', door: 0.82, roof: 0xdcdad3 },
  { at: [-2368.9, 1642.4], what: '2028 W Potomac, 1897: three storeys, three flats, brown brick (county, survey)', ...BAYED, floors: 3, flat: true, wall: 0x84604c, side: 0xa88a70, metal: 'brown', frame: 'green', door: 0.82, roof: 0xdcdad3 },
  { at: [-2625.1, 1694.4], what: '2147 W Potomac, 2006: three storeys, five flats, tan brick, pitched roof (air) (county, survey)', ...BALCONIED, floors: 3, wall: 0xb49a7a, side: 0x9a7565, door: 0.73, roof: 0xc3c0b8 },
  { at: [-2744.1, 1658], what: '2214-2224 W Potomac, 1915: two storeys, six flats, four doors in one long low front (county, survey)', ...LOZENGE, floors: 2, flat: true, wall: 0x7a5244, side: 0x9a7565, porch: 'hood', roof: 0xc3c0b8, made: true },
  // Potomac on Hermitage.
  { at: [-1761, 1657], what: '1728-1730 W Potomac on Hermitage, 2011: a house of three storeys round a garden on its other side, dark brick and boxes (county, air)', ...PLAINWIDE, floors: 3, flat: true, base: 0.4, wall: 0x5f5650, side: 0x5f5650, round: true, type: 'boxes', box: 0xa9794c, porch: 'slab', roof: 0xdcdad3 },
  // Saint Paul.
  { at: [-2382.5, 794.3], what: '2029-2031 W Saint Paul, 2004: three storeys, four flats, pale stone front (county, survey)', ...LIMEFRONT, floors: 3, flat: true, wall: 0xc3b69d, side: 0xa88a70, frame: 'white', door: 0.18, roof: 0xc3c0b8 },
  // Wabansia.
  { at: [-1617.1, 862.1], what: '1645 W Wabansia, 1890: three storeys, four flats, tan brick, pitched roof (air) (county, survey)', ...ROMAN, floors: 3, wall: 0xb18f6c, side: 0x9a7565, door: 0.18, roof: 0xc3c0b8 },
  { at: [-1792.6, 824.9], what: '1734 W Wabansia, 2006: three storeys, one family, pale stone front (county, permit, survey)', ...MANSE, floors: 3, flat: true, wall: 0xc3b69d, side: 0xc3b69d, round: true, frame: 'white', door: 0.82, top: 'coping', edge: 'none', roof: 0xdcdad3 },
  { at: [-1962, 824.8], what: '1822-1824 W Wabansia, 1890: two storeys, five flats, a tavern at the corner of Honore since the twenties, Club Lucky now, its name in pink neon over the corner (county, licence, chibarproject.com by search)', ...CORNICED, floors: 2, flat: true, kind: 'store', wall: 0x8c4a3a, side: 0x8c4a3a, round: true, shop: true, sells: 'restaurant', base: 0.15, bay: 'none', made: true, roof: 0xdcdad3 },
  { at: [-2155.5, 869.4], what: '1923 W Wabansia, 2014: three storeys, one family, brown brick (county, permit, survey)', ...PLAINWIDE, floors: 3, flat: true, wall: 0x84604f, side: 0x9b978e, door: 0.27, roof: 0xdcdad3 },
  { at: [-2414.7, 835.8], what: '2040 W Wabansia, 1999: three storeys, three flats, tan brick (county, survey)', ...BLOCKFOOT, floors: 3, flat: true, high: 12.9, wall: 0xb49a7a, side: 0x9a7565, door: 0.82, roof: 0xdcdad3 },
  { at: [-2755.3, 843.8], what: 'W Wabansia beside no. 2215, year unknown: three storeys, red brick (county, survey)', ...BAYED, floors: 3, flat: true, wall: 0x9a4f3f, side: 0x9a7565, metal: 'green', door: 0.82, roof: 0xdcdad3 },
  { at: [-2766.5, 840.2], what: '2215-2219 W Wabansia, 2011: three storeys, three flats, twice as wide as its neighbours (county, permit, survey)', ...BALCONIED, floors: 3, flat: true, wall: 0x7a5a4a, side: 0xa79c8c, roof: 0xdcdad3 },
  { at: [-2995.4, 798.6], what: '2330 W Wabansia, 2010: four storeys, three flats, pale stone front (county, survey)', ...LIMEFRONT, floors: 4, flat: true, wall: 0xd3c9b7, side: 0x8f7b6c, frame: 'green', door: 0.82, roof: 0xdcdad3 },
  // Wicker Park.
  { at: [-1852.3, 800.9], what: 'Wicker Park, 2008: two high storeys, a third set back, one family, red brick (county, permit, survey)', ...FAMILY, floors: 2, flat: true, wall: 0x94523f, side: 0xa79c8c, door: 0.82 },
  { at: [-2047.8, 976.8], what: 'Wicker Park, 2014: three storeys, two flats, dark brick (county, permit, survey)', ...DEEP, floors: 3, flat: true, wall: 0x4d4a48, side: 0xa79c8c, door: 0.73, roof: 0xdcdad3 },
  { at: [-2588.5, 1086.3], what: 'Wicker Park, year unknown: two storeys, the JCYS Lutz Family Center, a day nursery: slate shingles, cast stone and tiles that look like wood, says the web page of its architects (permit, architizer.com by search)', ...LATE, floors: 2, wall: 0x565a5e, side: 0x8d8a84, round: true, win: 'wide', type: 'boxes', box: 0xa9794c, made: true, roof: 0xdcdad3 },
  { at: [-1894.5, 1558.7], what: '1314 N Wicker Park, 2009: four storeys, four flats, tan brick (county, survey)', ...BALCONIED, floors: 4, flat: true, wall: 0xb49a7a, side: 0xa79c8c, door: 0.27, roof: 0xdcdad3 },
  { at: [-1899.7, 1554.3], what: '1316 N Wicker Park, 2007: four storeys, four flats, pale stone front (county, survey)', ...LIMEFRONT, floors: 4, flat: true, wall: 0xc3b69d, side: 0xa88a70, frame: 'brown', door: 0.82, roof: 0xc3c0b8 },
  { at: [-1905.2, 1548.9], what: '1320 N Wicker Park, 1907: three storeys, flats (county, survey)', ...LOZENGE, floors: 3, flat: true, wall: 0xb18f6c, side: 0x9a7565, win: 'pair', roof: 0xdcdad3 },
  { at: [-1919.8, 1475.2], what: '1339 N Wicker Park, 1883: four storeys, four flats, red brick (county, survey)', ...ITALIAN, floors: 4, flat: true, wall: 0x7f4336, side: 0x7f4336, round: true, metal: 'black', door: 0.18, roof: 0xc3c0b8 },
  // Wilmont.
  { at: [-2594.7, 706.6], what: '1760 N Wilmont, 2017: three storeys, one family, dark brick (county, survey)', ...PLAINWIDE, floors: 3, flat: true, wall: 0x5f5650, side: 0x9b978e, door: 0.73, roof: 0xc3c0b8 },
  { at: [-2599, 671.8], what: '1766 N Wilmont, 2020: three storeys, one family, pale brick (county, survey)', ...MANSE, floors: 3, flat: true, wall: 0xc9c5bb, side: 0x8f7b6c, frame: 'white', door: 0.18, roof: 0xdcdad3 },
  // Wilmot.
  { at: [-2518.4, 778.5], what: '1728 N Wilmot, 2005: three storeys, six flats, brown brick (county, survey)', ...LINTELS, floors: 3, flat: true, wall: 0x84604f, side: 0x9b7d66, frame: 'brown', door: 0.82, roof: 0xdcdad3 },
  { at: [-2542.8, 694.9], what: '1747-1755 N Wilmot, 2003: parts of one and three storeys, one family, round a court in the middle (air) (county, survey)', ...MANSE, flat: true, wall: 0xcfc4ae, side: 0xa79c8c, round: true, top: 'coping', edge: 'none', roof: 0x9c9a95 },
  { at: [-2551.5, 678], what: '1759 N Wilmot, 2005: two high storeys, a third set back, one family, tan brick (county, permit, survey)', ...FAMILY, floors: 2, flat: true, wall: 0xbda585, side: 0x9b7d66, frame: 'brown', door: 0.82, roof: 0xc3c0b8 },
  { at: [-2562.6, 676.7], what: '1761 N Wilmot, 2005: three storeys, one family, red brick (county, survey)', ...FAMILY, floors: 3, flat: true, high: 12.9, wall: 0x94523f, side: 0x9a7565, door: 0.18, roof: 0xdcdad3 },
  // Winchester.
  { at: [-2153.9, 951.3], what: '1629 N Winchester, 2002: three storeys, two flats, pale stone front, pitched roof (air) (county, survey)', ...LIMEFRONT, floors: 3, wall: 0xcfc4ae, side: 0x9a7565, door: 0.18 },
  { at: [-2156.6, 805.8], what: '1711 N Winchester, 1896: three storeys, six flats, red brick, pitched roof (air) (county, survey)', ...CORNICED, floors: 3, wall: 0xa3553f, side: 0xa88a70, frame: 'white', door: 0.18, roof: 0xc3c0b8 },
  { at: [-2208.6, 788.8], what: '1716 N Winchester, 2016: two high storeys, a third set back, one family, pale stone front (county, permit, survey)', ...MANSE, floors: 2, flat: true, wall: 0xc3b69d, side: 0x9b978e, frame: 'brown', door: 0.82 },
  { at: [-2155.9, 774.2], what: '1721 N Winchester, 2017: three storeys, two flats, pale stone front (county, survey)', ...LIMEFRONT, floors: 3, flat: true, wall: 0xd3c9b7, side: 0x8f7b6c, frame: 'brown', door: 0.82, roof: 0xdcdad3 },
  { at: [-2221.6, 722], what: '1738 N Winchester, 2005: four storeys, one family, pale stone front (county, survey)', ...MANSE, floors: 4, flat: true, wall: 0xc3b69d, side: 0xa88a70, frame: 'green', door: 0.18 },
  { at: [-2211.5, 704.8], what: '1742 N Winchester, 1909: two storeys, six flats, an old workshop, lofts now, terraces all over its roof (air) (county, survey)', ...WORKS, floors: 2, flat: true, wall: 0xa98a66, side: 0x9a7565, roof: 0xc3c0b8 },
  { at: [-2212, 693.8], what: '1748 N Winchester, 2006: four storeys, one family, tan brick (county, survey)', ...FAMILY, floors: 4, flat: true, wall: 0xbda585, side: 0x9b7d66, frame: 'bronze', door: 0.82, roof: 0x757371 },
  // Winnebago.
  { at: [-2825.1, 733.9], what: '1742-1744 N Winnebago, 1996: two storeys, four flats, a row of town houses in the bend of the street (county, survey)', ...ROWS, floors: 2, flat: true, wall: 0x9a6f59, side: 0x9a6f59, roof: 0xdcdad3 },
  // Wolcott.
  { at: [-2084.7, 1805.6], what: '1214 N Wolcott, 1925: three storeys, three flats, tan brick (county, survey)', ...LOZENGE, floors: 3, flat: true, wall: 0xb99c74, side: 0xa88a70, frame: 'green', door: 0.18, roof: 0xdcdad3 },
  { at: [-2035.7, 1805], what: '1215 N Wolcott, 1892: three storeys, six flats, tan brick (county, survey)', ...ROMAN, floors: 3, flat: true, wall: 0xa98a66, side: 0x9b7d66, frame: 'white', door: 0.18, roof: 0xdcdad3 },
  { at: [-2042, 1695], what: '1249 N Wolcott, 2003: three storeys, four flats, red brick (county, survey)', ...BALCONIED, floors: 3, flat: true, wall: 0x8a4b3d, side: 0xa88a70, frame: 'green', door: 0.27, roof: 0xdcdad3 },
  { at: [-2040.7, 1637.4], what: '1269 N Wolcott, 1891: three storeys, six flats, red brick (county, survey)', ...BAYED, floors: 3, flat: true, wall: 0xa3553f, side: 0x9a7565, metal: 'green', door: 0.82, roof: 0x757371 },
  { at: [-2038.2, 1623.9], what: '1271 N Wolcott, 2014: two high storeys, a third set back, one family, dark brick (county, permit, survey)', ...PLAINWIDE, floors: 2, flat: true, wall: 0x5f5650, side: 0x5f5650, round: true, door: 0.73, roof: 0x9c9a95 },
  { at: [-2062.7, 1584], what: '1320 N Wolcott, 1999: four storeys, three flats, red brick (county, survey)', ...LINTELS, floors: 4, flat: true, wall: 0x9e5b45, side: 0x9b7d66, frame: 'bronze', door: 0.82, roof: 0xdcdad3 },
  { at: [-2006.8, 1593.9], what: '1327 N Wolcott, 2014: three storeys, three flats, dark brick (county, survey)', ...PLAINWIDE, floors: 3, flat: true, wall: 0x55524f, side: 0x55524f, round: true, door: 0.27, roof: 0xdcdad3 },
  { at: [-2018.3, 1531.7], what: '1342 N Wolcott, 1996: three storeys, three flats, tan brick, pitched roof (air) (county, survey)', ...BLOCKFOOT, floors: 3, wall: 0xb49a7a, side: 0x9a7565, door: 0.82, roof: 0xc3c0b8 },
  { at: [-2012.2, 1526.5], what: '1344 N Wolcott, 2002: three storeys, three flats, red brick, pitched roof (air) (county, survey)', ...BLOCKFOOT, floors: 3, wall: 0x9e5b45, side: 0x9b7d66, frame: 'bronze', door: 0.82, roof: 0xc3c0b8 },
  { at: [-2053.2, 956.7], what: '1627 N Wolcott, 2008: four storeys, one family, red brick (county, permit, survey)', ...FAMILY, floors: 4, flat: true, wall: 0x94523f, side: 0xa79c8c, door: 0.82, roof: 0xc3c0b8 },
  { at: [-2104.2, 893.4], what: '1646-1648 N Wolcott, 2022: two high storeys, a third set back, one family, pale brick (county, permit, survey)', ...MANSE, floors: 2, flat: true, wall: 0xc9c5bb, side: 0xa79c8c, door: 0.18, roof: 0xdcdad3 },
  { at: [-2104.7, 802.8], what: '1710-1712 N Wolcott, 2006: three storeys, one family, pale stone front (county, permit, survey)', ...MANSE, floors: 3, flat: true, wall: 0xc3b69d, side: 0xa88a70, frame: 'black', door: 0.18, roof: 0x9c9a95 },
  // Wood.
  { at: [-1890.6, 1589.7], what: '1300 N Wood, 2006: four storeys, four flats, tan brick (county, survey)', ...BALCONIED, floors: 4, flat: true, wall: 0xb49a7a, side: 0x9a7565, door: 0.73, roof: 0xdcdad3 },
  { at: [-1821.8, 1584], what: '1311-1313 N Wood, 1893: three storeys, three flats, wide, at the bend of Ellen Street (county, survey)', ...ROMAN, floors: 3, flat: true, wall: 0x84513f, side: 0x84513f, round: true, bay: 'slant', roof: 0xdcdad3, made: true },
  { at: [-1843.3, 1341.8], what: '1425 N Wood, 1898: three storeys, six flats, grey stone front (county, survey)', ...GREYSTONE, floors: 3, flat: true, wall: 0xb9b09c, side: 0xa88a70, frame: 'brown', door: 0.82 },
  { at: [-1891.4, 1300.2], what: '1438 N Wood, 2008: three storeys, three flats, pale stone front (county, permit, survey)', ...LIMEFRONT, floors: 3, flat: true, high: 12.9, wall: 0xc3b69d, side: 0x9b978e, frame: 'black', door: 0.18, roof: 0x9c9a95 },
  { at: [-1894.6, 1293.7], what: '1440 N Wood, 2006: three storeys, six flats, brown brick (county, survey)', ...LINTELS, floors: 3, flat: true, wall: 0x84604f, side: 0x9b7d66, frame: 'black', door: 0.18, roof: 0xdcdad3 },
  { at: [-1842.6, 1283.7], what: '1441 N Wood, 1992: two storeys, six flats, six lofts with a wide front (county, survey)', ...WORKS, floors: 2, flat: true, wall: 0x9e5b45, side: 0x9b7d66, roof: 0xdcdad3 },
  { at: [-1893.7, 1270.1], what: '1448 N Wood, 1880: three storeys, six flats, orange-red brick, pitched roof (air) (county, survey)', ...ARCHED, floors: 3, wall: 0xa9684c, side: 0xa88a70, frame: 'green', door: 0.18, roof: 0x9c9a95 },
  { at: [-1896, 1227.3], what: '1502 N Wood, 1999: three storeys, three flats, brown brick, pitched roof (air) (county, survey)', ...LINTELS, floors: 3, wall: 0x7a5a4a, side: 0xa88a70, frame: 'black', door: 0.18, roof: 0x9c9a95 },
  { at: [-1894.5, 1135.6], what: '1532 N Wood, 2002: three storeys, three flats, pale stone front (county, permit, survey)', ...LIMEFRONT, floors: 3, flat: true, wall: 0xcfc4ae, side: 0x9a7565, door: 0.82, roof: 0x9c9a95 },
  { at: [-1896.2, 1127.7], what: '1534 N Wood, 2008: three storeys, three flats, red brick (county, survey)', ...BALCONIED, floors: 3, flat: true, high: 12.9, wall: 0x8a4b3d, side: 0x9b978e, frame: 'white', door: 0.73, roof: 0xdcdad3 },
  { at: [-1850.7, 1112.1], what: '1541 N Wood, 2017: four storeys, two flats, pale stone front (county, permit, survey)', ...LIMEFRONT, floors: 4, flat: true, wall: 0xd3c9b7, side: 0x8f7b6c, frame: 'black', door: 0.18, roof: 0xc3c0b8 },
  { at: [-1902.5, 1106], what: '1542 N Wood, 1898: three storeys, four flats, brown brick (county, survey)', ...ROMAN, floors: 3, flat: true, wall: 0x735043, side: 0x9b7d66, frame: 'green', door: 0.18, roof: 0xc3c0b8 },
  { at: [-1848.6, 989.9], what: '1615 N Wood, 1894: three storeys, six flats, orange-red brick (county, permit, survey)', ...CORNICED, floors: 3, flat: true, wall: 0xb0654a, side: 0x9a7565, metal: 'cream', door: 0.18, roof: 0xdcdad3 },
  { at: [-1850.9, 961.6], what: '1625 N Wood, 1890: three storeys, five flats, grey stone front, pitched roof (air) (county, survey)', ...GREYSTONE, floors: 3, wall: 0xb0a792, side: 0xa88a70, frame: 'bronze', door: 0.82, roof: 0xdcdad3 },
  { at: [-1890.5, 866.4], what: '1652 N Wood, 1873: three storeys, three flats, a long side on Wabansia, a corner house (county, permit, survey)', ...ITALIAN, floors: 3, flat: true, wall: 0x8c4a3a, side: 0x8c4a3a, round: true, roof: 0xc3c0b8, made: true },
];
