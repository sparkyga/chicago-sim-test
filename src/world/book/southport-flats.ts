import type { Page } from './index';

/** Large blocks of flats, stores and halls of Southport, Roscoe Village and Wrigleyville that nobody had looked up. Year, number of flats and use come from the records of the county, the building permits and the licences of the city;
 *  courts and roofs from the photos from the air of 2025; outline and height from the survey. Those since 1950 have the word `type`. No photo of a front unless the line says so: bricks, windows and edges are what a building of that year and use has here. */
type Kind = Omit<Page, 'at' | 'what'>;
/** From the nineties to the Great War: pressed brick, stone sills, a pressed metal cornice. */ const TEENS: Kind = { kind: 'brick', floors: 3, base: 0.9, trim: 'limestone', frame: 'white', head: 'stone', top: 'metal', metal: 'brown', edge: 'corbel', marks: ['belt', 'garden'], bay: 'none' };
/** The twenties: tapestry brick, a low parapet with stone in it, windows in groups. */ const TWENTY: Kind = { kind: 'courtyard', floors: 3, base: 0.8, trim: 'limestone', frame: 'black', head: 'brick', top: 'step', edge: 'band', marks: ['belt', 'garden'], bay: 'none' };
const FIFTIES: Kind = { kind: 'towerOld', trim: 'grey', frame: 'white', win: 'wide', head: 'none', top: 'coping', edge: 'none', marks: [], bay: 'none', porch: 'canopy', round: true };
const SIXTIES: Kind = { kind: 'brick', trim: 'grey', frame: 'white', win: 'slider', head: 'none', top: 'coping', edge: 'none', marks: [], bay: 'none', porch: 'slab', flat: true };
/** From about 1984 to 2014: brick with bands of limestone, glass doors behind rails. */ const LATE: Kind = { kind: 'brick', trim: 'limestone', frame: 'black', head: 'stone', top: 'coping', edge: 'band', marks: ['belt'], bay: 'none' };
/** Since about 2015: dark frames, no ornament. */ const NOW: Kind = { kind: 'modern', trim: 'dark', frame: 'black', head: 'none', top: 'coping', edge: 'none', marks: [], bay: 'none' };
const WARE: Kind = { kind: 'industrial', trim: 'limestone', frame: 'black', win: 'small', head: 'stone', top: 'step', edge: 'corbel', marks: ['belt'], bay: 'none', round: true };
const LOFT: Kind = { kind: 'store', trim: 'cream', frame: 'black', win: 'triple', head: 'none', top: 'stone', edge: 'band', marks: ['belt'], bay: 'none', shop: true };
const SHOPS: Kind = { kind: 'store', trim: 'cream', frame: 'black', head: 'none', top: 'coping', edge: 'band', marks: [], bay: 'none', shop: true };
const STORE: Kind = { kind: 'bigbox', floors: 1, trim: 'cream', frame: 'black', head: 'none', top: 'coping', edge: 'none', marks: [], bay: 'none', shop: true, round: true };

export const southportFlats: Page[] = [
  { at: [-1091.0, -3777.8], what: '3951 N Wayne, 2025: 31 flats in four floors of masonry over a garage, after its permits. Colors guessed', ...NOW, floors: 4, base: 0.3, high: 13.2, wall: 0x6a625c, side: 0x8f8780, round: true, win: 'french', type: 'balconies' },
  { at: [-1536.7, -3241.4], what: '3711-3715 N Ashland, 2008: twelve flats behind one front of masonry, balconies on every floor (records, permits). Colors guessed', ...LATE, floors: 4, base: 0.6, high: 13.4, wall: 0x8c5a48, win: 'french', marks: ['belt', 'garden'] },
  { at: [-3119.9, -3002.9], what: '3600 N Claremont and 2334 W Addison, 1928: 42 flats, red brick (records)', ...TWENTY, kind: 'brick', round: true, wall: 0x8a4d3d, win: 'pair', set: 1 },
  { at: [-2482.7, -2149.7], what: '2041 W Belmont, 2004: four floors of flats and an office, masonry (records, permits)', ...LATE, floors: 5, base: 0.2, high: 17, wall: 0x9a6650, win: 'french', shop: true, bay: 'square' },
  { at: [-3128.7, -2385.9], what: '3307 N Western, 2007: eight flats over shops, masonry (records)', ...LATE, floors: 4, base: 0.2, high: 13.4, wall: 0x9b7a5e, side: 0xa6907a, shop: true, sells: 'cafe', win: 'wide', bay: 'square', round: true },
  { at: [-2653.8, -2145.8], what: '2129-2133 W Belmont, 2005: three floors of flats over offices and a nail salon, brick (permits, licences)', ...LATE, floors: 4, base: 0.2, high: 13.6, wall: 0xa4775a, win: 'french', shop: true, sells: 'nails', bay: 'square' },
  { at: [-1540.7, -3219.1], what: '3701 N Ashland, 2007: six flats over a shop, four floors of masonry (permit)', ...LATE, floors: 4, base: 0.2, high: 13, wall: 0xb59c78, side: 0xb59c78, round: true, win: 'french', shop: true, sells: 'gym', marks: ['belt', 'quoins'] },
  { at: [-1192.2, -3580.6], what: '3846-3856 N Southport, 1905, with a wing of 2016: 18 flats over shops at the corner (records, permits)', ...TEENS, round: true, base: 0.15, wall: 0x9b7452, win: 'pair', shop: true, bay: 'slant', metal: 'green' },
  { at: [-1244.5, -3037.8], what: '3601-3605 N Janssen, 1925: 16 flats at the corner of Addison (records)', ...TWENTY, kind: 'brick', round: true, wall: 0x7d5140, win: 'triple', top: 'step', set: 1 },
  { at: [-3090.1, -2380.9], what: '3300-3302 N Claremont, 1929: 19 flats at the corner of School (records)', ...TWENTY, kind: 'brick', round: true, wall: 0xa98d5f, win: 'pair' },
  { at: [-1145.7, -3502.3], what: '3827 N Southport, 2008: three flats over a former shop, four floors (permits)', ...LATE, floors: 4, base: 0.2, high: 14.4, wall: 0xb8a98e, side: 0x9a8f7f, kind: 'greystone', win: 'french', bay: 'square' },
  { at: [-1089.6, -3717.9], what: '3933 N Wayne, 1998: a town house block, brick (records)', ...LATE, floors: 3, base: 0.9, wall: 0x8b5a47, win: 'pair', porch: 'hood', bay: 'square', marks: ['belt', 'garden'] },
  { at: [-1089.7, -3700.2], what: '3923 N Wayne, 1998: a town house block, brick (records, permits)', ...LATE, floors: 3, base: 0.9, wall: 0x9c7156, win: 'pair', porch: 'hood', bay: 'square', marks: ['belt', 'garden'] },
  { at: [-1346.5, -3494.2], what: '3822-3826 N Janssen, 1931: 19 flats, brick (records, permits)', ...TWENTY, kind: 'brick', wall: 0x99784f, win: 'triple', top: 'step', set: 3 },
  { at: [-1211.1, -3681.2], what: '3918-3920 N Southport, 1997: ten flats, brick (records)', ...LATE, floors: 3, base: 1, wall: 0x92563f, win: 'french', marks: ['belt', 'garden'] },
  { at: [-2522.0, -2145.0], what: '2051 W Belmont, 1998: three flats over an office, four floors, awnings (records, permits)', ...LATE, floors: 4, base: 0.15, high: 13, wall: 0x9d7150, win: 'pair', shop: true, sells: 'pet', bay: 'square', top: 'curve' },
  { at: [-1389.7, -3578.2], what: '1467 W Byron, 2018: two flats of three floors, masonry, a stair to the roof (permits)', ...NOW, floors: 3, base: 1, high: 12, wall: 0x8c8a86, win: 'wide', type: 'loggias' },
  { at: [-1434.8, -3186.3], what: '3655-3657 N Bosworth, 1914: 13 flats at the corner of Waveland (records)', ...TEENS, round: true, wall: 0x86604b, win: 'pair', bay: 'slant' },
  { at: [-2994.6, -2281.5], what: '3232-3236 N Oakley, 1929: 13 flats at the corner of Melrose (records)', ...TWENTY, kind: 'brick', round: true, wall: 0x8a4c3a, win: 'triple', set: 1 },
  { at: [-1542.7, -3267.1], what: '3719 N Ashland, 2014: six flats, masonry, a deck on the roof (permits)', ...NOW, floors: 4, base: 0.6, high: 14.2, wall: 0x7b4a3b, win: 'french', type: 'balconies' },
  { at: [-955.4, -3635.3], what: '1244-1264 W Byron, 1964: a row of 21 flats, plain brick, sliding windows (records)', ...SIXTIES, floors: 3, base: 0, wall: 0xa7805f, round: true, type: 'slabs' },
  { at: [-3026.7, -2186.9], what: '2320 W Belmont, 2014: six flats, masonry (records, permit)', ...NOW, floors: 4, base: 0.6, high: 11.8, wall: 0x9a6a50, win: 'french', trim: 'limestone', type: 'balconies' },
  { at: [-2444.1, -2146.9], what: '2027 W Belmont, 1998: three flats over an office, brick, rebuilt after a fire in 2016 (permits)', ...LATE, floors: 4, base: 0.15, high: 12.6, wall: 0x8c4d3c, win: 'pair', shop: true, sells: 'realty', bay: 'square' },
  { at: [-1148.3, -3667.2], what: '3911-3917 N Southport, 1926: 14 flats, brick (records)', ...TWENTY, kind: 'brick', wall: 0x8d5a45, win: 'triple', top: 'step' },
  { at: [-1263.8, -3637.4], what: '1424 W Byron, 1996: four flats under a gable (records)', ...LATE, floors: 3, base: 0.6, wall: 0x9b6f4f, win: 'pair', top: 'gable', bay: 'square' },
  { at: [-3084.1, -2190.9], what: '2340 W Belmont: a store of one floor on its own lot, a meat market since 2021, large letters on two sides (permits, licences)', ...STORE, floors: undefined, wall: 0xa7937a, side: 0xa7937a, sells: 'grocer' },
  { at: [-1442.8, -3253.8], what: '3711-3713 N Bosworth, 1900: a double three-flat, a deck on the roof (records, permits)', ...TEENS, wall: 0xa58657, win: 'tall', bay: 'slant', metal: 'green', base: 1.2 },
  { at: [-1128.4, -2573.4], what: '3355 N Southport, 2024: six flats over a shop for leather, four floors of masonry (permits, licences). Colors guessed', ...NOW, floors: 4, base: 0.15, high: 14.2, wall: 0x9d978d, side: 0x8b7a6a, win: 'wide', shop: true, sells: 'clothes', trim: 'dark', type: 'loggias' },
  { at: [-3057.5, -2936.8], what: '3547-3549 N Claremont, 1923: nine flats at the corner of Addison (records)', ...TWENTY, kind: 'brick', round: true, wall: 0x7f4f3f, win: 'triple', set: 1 },
  { at: [411.4, -2758.9], what: '619 W Stratford: eight floors of brown brick, 38 flats of 1958 beside 29 of 1926 (records)', ...FIFTIES, floors: 9, base: 0.3, type: 'slabs', high: 26.6, wall: 0x9a6b50 },
  { at: [147.2, -3134.6], what: '3636-3642 N Broadway, 1917: a hall of three floors with a gym and shops, saw-tooth skylights on its roof (records, licences, photo from the air)', ...LOFT, floors: 3, base: 0.15, wall: 0xa9905f, sells: 'gym' },
  { at: [128.7, -3175.0], what: '3646 N Broadway, 1926: two floors with shops, a drugstore over the whole ground floor (records, licences)', ...LOFT, floors: 2, base: 0.15, high: 9.6, wall: 0x9c7a55, sells: 'dentist', top: 'step', set: 1 },
  { at: [-352.8, -3518.1], what: '954 W Grace, about 1960: a long row of plain flats beside its own parking lot (records, photo from the air)', ...SIXTIES, floors: 3, base: 0, wall: 0x8d6c53, round: true, type: 'slabs' },
  { at: [398.0, -2798.0], what: '622-632 W Stratford, 1921: 25 flats round a court (records, permits)', ...TWENTY, wall: 0x91583f, win: 'pair', top: 'curve' },
  { at: [355.8, -2829.8], what: '625-639 W Cornelia, 1922: 24 flats round a court (records, permits)', ...TWENTY, wall: 0xa3876a, win: 'pair', top: 'stone', set: 1 },
  { at: [-557.4, -3697.5], what: '1051-1059 W Dakin, 1909: 28 flats round a narrow court, brick (records, permits)', ...TEENS, kind: 'courtyard', wall: 0x834737, win: 'pair', bay: 'none', set: 1 },
  { at: [-275.9, -2926.9], what: '3530 N Wilton, 2018: six flats, four floors of masonry (permits)', ...NOW, floors: 4, base: 0.6, high: 13.6, wall: 0xa89c8a, win: 'french', type: 'balconies' },
  { at: [-876.8, -3041.8], what: '3600-3610 N Magnolia, 1914: 16 flats at the corner of Addison (records)', ...TEENS, round: true, wall: 0x80443a, win: 'pair', bay: 'slant' },
  { at: [-796.8, -3395.3], what: '3762 N Clark, 2013: six flats of brown brick, deep balconies with parapets of stone between piers, seen by the street camera in 2022', ...LATE, kind: 'modern', floors: 4, base: 1, high: 14.2, wall: 0x6f4f45, side: 0x8a6a58, trim: 'cream', win: 'wide', top: 'stone', marks: ['belt', 'garden'], type: 'loggias', made: true },
  { at: [374.4, -2504.4], what: '625 W Buckingham, 2009: four flats, four floors of masonry (permits)', ...LATE, floors: 4, base: 0.6, high: 13.6, wall: 0x8c4b3b, win: 'french', trim: 'limestone' },
  { at: [-1287.1, -2922.9], what: '3538 N Janssen, 2025: a house of three floors (permits)', ...NOW, floors: 3, base: 0.6, wall: 0x73564a, type: 'piers', win: 'wide' },
  { at: [-1417.4, -3636.8], what: '1475 W Byron, about 1997: flats of brick (records)', ...LATE, floors: 3, base: 1.05, wall: 0xa27a56, win: 'pair', bay: 'square' },
  { at: [-1336.0, -2885.8], what: '3525 N Greenview, 2024: a house rebuilt and raised to three floors (permits)', ...NOW, floors: 3, base: 0.75, wall: 0x6b6f72, type: 'balconies', win: 'french' },
  { at: [-1285.7, -2829.7], what: '3504 N Janssen, 2024: a house of three floors with its garage (permits)', ...NOW, floors: 3, base: 1.05, wall: 0x8b5546, type: 'loggias', win: 'wide' },
  { at: [-2496.4, -2149.8], what: '2043-2047 W Belmont, 2003: three flats over a shop (records)', ...LATE, floors: 4, wall: 0xb0946b, win: 'pair', top: 'stone', base: 0.15, shop: true, sells: 'florist', high: 12.8 },
  { at: [-1497.9, -3216.2], what: '3700 N Bosworth, 1913: nine flats at the corner of Waveland (records)', ...TEENS, floors: 3, round: true, wall: 0x7f4c3c, win: 'pair', bay: 'slant' },
  { at: [-2461.8, -2152.2], what: '2031 W Belmont, 2023: three flats over a shop, four floors (permits)', ...NOW, floors: 4, wall: 0x3f3f42, type: 'piers', base: 0.15, shop: true, sells: 'hair', high: 13.6, win: 'wide' },
  { at: [-2219.5, -2454.9], what: '1919 W Henderson, 2008: a house of two floors on a wide lot (permits)', ...LATE, floors: 2, wall: 0x8f7159, win: 'wide', base: 1.2 },
  { at: [-2886.5, -2752.0], what: '3454 N Bell, a frame house of two floors; the survey measured something 18 m high here, a tree most likely', ...NOW, floors: 2, high: 8.8, base: 0.9, wall: 0xd9d6cd, type: 'boxes', box: 0x3a3c3f, win: 'wide' },
  { at: [-2530.7, -2150.9], what: '2055 W Belmont, 1998: three flats over an office (records)', ...LATE, floors: 4, wall: 0xb0946b, win: 'pair', bay: 'square', base: 0.15, shop: true, sells: 'realty', high: 12.6 },
  { at: [-2886.7, -2382.1], what: '3300 N Bell, 1918: eight flats in two floors at the corner of School (records)', ...TEENS, floors: 2, round: true, wall: 0x7e4b3b, win: 'pair', bay: 'none' },
  { at: [-2275.8, -2761.8], what: '1933 W Cornelia, 2006: a narrow house of three floors, masonry (permits)', ...LATE, base: 0.75, wall: 0x9d6a4c, win: 'pair', top: 'stone', high: 12.4 },
  { at: [-2781.5, -2382.5], what: '3300 N Leavitt, 1910: eight small flats at the corner of School (records)', ...TEENS, floors: 3, round: true, wall: 0x8d5c46, win: 'pair', bay: 'slant' },
  { at: [-1156.3, -3708.5], what: '3927-3929 N Southport, 1927: eight flats (records)', ...TWENTY, floors: 3, kind: 'brick', wall: 0xa27b52, win: 'triple' },
  { at: [-2688.2, -2145.3], what: '2141 W Belmont, 2023: three flats of masonry (permits)', ...NOW, floors: 3, base: 0.75, wall: 0xb5a68e, type: 'boxes', box: 0xd8d2c6, win: 'wide' },
  { at: [-1238.8, -3079.1], what: '3621 N Janssen, 2024: a frame house of three floors, a deck on the roof (permits)', ...NOW, floors: 3, base: 1.05, wall: 0x3f3f42, type: 'piers', win: 'wide' },
  { at: [-2453.2, -2150.9], what: '2029 W Belmont, 2004: three flats over a shop (records)', ...LATE, floors: 4, wall: 0x92563f, win: 'french', base: 0.15, shop: true, sells: 'pet', high: 12.8 },
  { at: [-2591.6, -2919.7], what: '3542 N Hoyne, 2025: a house of three floors (permits)', ...NOW, floors: 3, base: 0.6, wall: 0x5f5853, type: 'boxes', box: 0xb98a5a, win: 'wide' },
  { at: [-2596.8, -2149.8], what: '2111 W Belmont, 2007: three flats over an office, four floors (permits)', ...LATE, floors: 4, wall: 0xa27a56, win: 'pair', bay: 'square', base: 0.15, shop: true, sells: 'dentist', high: 13.4 },
  { at: [-2435.6, -2151.1], what: '2025 W Belmont, 1998: three flats over an office (records)', ...LATE, floors: 4, wall: 0x864b3b, win: 'wide', base: 0.15, shop: true, sells: 'optician', high: 12.6 },
  { at: [412.3, -2273.9], what: 'The swimming hall of the athletic club at 3212 N Broadway: a tall block of brick and glass, on its roof the pool (photo from the air)', ...NOW, floors: 6, base: 0.3, wall: 0x9b8268, round: true, type: 'piers', trim: 'cream', high: 22.4, win: 'wide' },
  { at: [79.7, -2562.1], what: '3343 N Halsted, 2021: black brick, a shop window as high as the floor, over it a deep balcony with black rails, a deck on the roof (street camera, October 2022)', ...NOW, floors: 3, base: 0.15, wall: 0x2e2d2f, side: 0x4a4644, shop: true, sells: 'clothes', type: 'loggias', high: 11, win: 'wide' },
  { at: [-834.2, -3232.3], what: '3701 N Magnolia and 1210 W Waveland, 1913: 13 flats (records)', ...TEENS, floors: 3, round: true, wall: 0xa18a62, win: 'pair', bay: 'slant' },
  { at: [123.9, -2317.9], what: '741 W Melrose, 2026: three flats, four floors, a pergola on the roof (permits)', ...NOW, floors: 4, base: 0.6, wall: 0x73564a, type: 'piers', high: 13.6, win: 'wide' },
  { at: [-880.4, -3545.7], what: '3836 N Clark: a drive beside the nut shop and a low garage at its end, one floor in the survey (street camera, 2022)', kind: 'garage', floors: 1, high: 4.2, flat: true, wall: 0x877672, made: true },
  { at: [-228.5, -2868.3], what: '3511 N Wilton, 1999: four flats (records)', ...LATE, floors: 4, base: 0.75, wall: 0x8f7159, win: 'french', high: 13.6 },
  { at: [-600.7, -3337.4], what: '3733 N Clifton, 2006: three flats (records)', ...LATE, floors: 4, base: 1.05, wall: 0x864b3b, win: 'french', marks: ['belt', 'garden'], high: 14 },
  { at: [-275.8, -2893.1], what: '3518 N Wilton, 2014: four flats, four floors (permits)', ...NOW, floors: 4, base: 0.6, wall: 0x6b6f72, type: 'balconies', high: 13.6, win: 'french' },
  { at: [-792.1, -3356.0], what: '3740 N Racine, 2026: two flats, three floors of masonry (permits)', ...NOW, floors: 3, base: 0.75, wall: 0xb5a68e, type: 'boxes', box: 0xd8d2c6, win: 'wide' },
  { at: [351.9, -2802.4], what: '3463-3471 N Broadway, 1935: a low row of shops, pale brick (records)', ...SHOPS, base: 0.15, wall: 0xa88a66, sells: 'bakery', trim: 'cream' },
];
