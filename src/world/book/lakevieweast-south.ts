import type { Page } from './index';

/** Lake View south of Belmont Avenue away from the main streets: Barry, Burling, George, Oakdale, Fletcher, Wolfram, Racine and the streets between. Year, walls and number of flats come from the records of the county
 *  and the city, new houses from their permits, outline, storeys and shape of the roof from the survey. Where no street camera went there is no photo: color and ornament are those of such a house in this part of
 *  the city, chosen so that neighbors differ. Rows of one build look alike. */
type Look = Partial<Page>;
/** Flats and houses until about 1915, brick under a cornice of pressed metal. */
const OLD: Look = { kind: 'brick', base: 1.05, trim: 'limestone', frame: 'black', head: 'stone', top: 'metal', edge: 'corbel', marks: ['belt', 'rough'], porch: 'hood' };
/** Walk-ups with small flats, 1905 to 1932. */
const SIX: Look = { kind: 'brick', base: 0.75, trim: 'limestone', frame: 'black', head: 'none', top: 'step', edge: 'band', marks: ['belt', 'garden'], bay: 'none', porch: 'hood' };
const WOOD: Look = { kind: 'frame', base: 0.9, trim: 'white', frame: 'white', win: 'tall', head: 'none', top: 'metal', edge: 'band', marks: ['garden'], bay: 'none', porch: 'posts' };
/** Workshops and stables, homes by now. */
const HALL: Look = { kind: 'brick', base: 0.2, trim: 'limestone', frame: 'black', win: 'wide', head: 'arch', top: 'step', edge: 'band', marks: ['belt'], bay: 'none', porch: 'hood' };
const SEVENTY: Look = { kind: 'modern', base: 0.3, trim: 'grey', frame: 'bronze', win: 'slider', head: 'none', top: 'coping', edge: 'none', marks: [], bay: 'none', porch: 'slab' };
/** Three and four flats one over the other, 1985 to 2015. */
const LATE: Look = { kind: 'modern', base: 0.9, trim: 'limestone', frame: 'white', win: 'triple', head: 'stone', top: 'stone', edge: 'none', marks: ['belt'], porch: 'hood' };
const NEW: Look = { kind: 'modern', base: 0.6, trim: 'dark', frame: 'black', win: 'wide', head: 'none', top: 'coping', edge: 'none', marks: ['belt'], bay: 'none', porch: 'slab' };

const old: Page[] = [
  { at: [-1039.5, -2120.5], what: '1330 W Fletcher, 1902: three flats, brown brick, a gable; records, no photo', ...OLD, floors: 3, wall: 0x85604c, top: 'gable', win: 'pair', bay: 'square', roof: 0xc3c0b8 },
  { at: [-772, -2143], what: '3142 N Racine, 1933: a workshop turned into six flats, rose brown brick, factory windows; records, no photo', ...HALL, floors: 3, wall: 0x9a6450 },
  { at: [-712.4, -2122.1], what: '3135 N Racine, 1894: six flats, rose brown brick, round heads; records, no photo', ...OLD, floors: 3, wall: 0x9a6450, head: 'arch', win: 'tall', bay: 'none', metal: 'green', roof: 0xdcdad3 },
  { at: [-466.7, -2148.5], what: '3142 N Kenmore, 1906: seven flats, red brick, a plain front; records, no photo', ...OLD, floors: 3, wall: 0x8d4b3c, win: 'pair', bay: 'none', metal: 'black', roof: 0xdcdad3 },
  { at: [200.5, -2146.7], what: '716 W Briar, 1893: three flats, brown brick, a round bay; records, no photo', ...OLD, floors: 3, wall: 0x85604c, bay: 'turret', win: 'tall', metal: 'green', roof: 0xdcdad3 },
  { at: [224.1, -2147.5], what: '708 W Briar, 1888: two flats and an attic, brown brick; records, no photo', ...OLD, floors: 4, wall: 0x85604c, bay: 'slant', win: 'pair', metal: 'brown', roof: 0xc3c0b8 },
  { at: [-219.3, -2036], what: '924 W Barry, 1911: three flats, dark red brick, a gable with a round window; records, no photo', ...OLD, floors: 3, wall: 0x7c4539, top: 'gable', win: 'triple', bay: 'square', porch: 'piers' },
  { at: [165.7, -2006.8], what: '726-730 W Barry, 1907: six flats, brown brick, a broad bay; records, no photo', ...OLD, floors: 3, wall: 0x85604c, win: 'triple', bay: 'square', top: 'stone', edge: 'frieze', roof: 0xdcdad3 },
  { at: [192.4, -2007.8], what: '720 W Barry, 1902: three flats, dark red brick, a bay; records, no photo', ...OLD, floors: 3, wall: 0x7c4539, bay: 'slant', win: 'pair', metal: 'black', roof: 0xdcdad3 },
  { at: [222.6, -2007.7], what: '710 W Barry, 1902: three flats, brown brick, round heads; records, no photo', ...OLD, floors: 4, wall: 0x85604c, head: 'round', bay: 'none', metal: 'brown', win: 'pair', roof: 0xdcdad3 },
  { at: [256, -2010.7], what: '664-700 W Barry, 1896, flats since 2011: eight flats, tan brick, two bays; records, no photo', ...OLD, floors: 4, wall: 0xa98560, bay: 'slant', win: 'triple', top: 'stone', edge: 'frieze', porch: 'piers', roof: 0xc3c0b8 },
  { at: [163.1, -1954.1], what: '731 W Barry, 1906: four flats, orange red brick, a broad bay; records, no photo', ...OLD, floors: 3, wall: 0xa5664a, bay: 'slant', win: 'triple', metal: 'black', roof: 0xdcdad3 },
  { at: [289, -1948.4], what: '655-657 W Barry, 1886, flats since 1989: an old house made into seven flats, rose brick; records, no photo', ...OLD, floors: 2, wall: 0x9a6450, top: 'metal', metal: 'brown', win: 'pair', roof: 0xdcdad3 },
  { at: [-462.6, -1913.1], what: '3028-3032 N Kenmore, 1898: four flats, red brick, two bays; records, no photo', ...OLD, floors: 3, wall: 0x8d4b3c, bay: 'slant', metal: 'green', roof: 0xdcdad3 },
  { at: [-647.2, -1722.9], what: '1134 W Oakdale, 1903: three flats, rose brown brick; records, no photo', ...OLD, floors: 3, wall: 0x9a6450, bay: 'square', win: 'triple', metal: 'black', roof: 0xdcdad3 },
  { at: [-584.8, -1725.5], what: '1114 W Oakdale, 1888: a three-flat made one house, tan brick; records, no photo', ...OLD, floors: 3, wall: 0xa98560, bay: 'slant', win: 'pair', metal: 'green', roof: 0xdcdad3 },
  { at: [-576.8, -1731.6], what: '1110 W Oakdale, 1894: three flats, orange red brick, a square bay; records, no photo', ...OLD, floors: 3, wall: 0xa5664a, bay: 'square', win: 'pair', metal: 'green', roof: 0xdcdad3 },
  { at: [-475.1, -1679.6], what: '1045 W Oakdale, 1895: a tall narrow house, dark brown brick and boards; records, no photo', ...OLD, floors: 4, wall: 0x6f4a3e, bay: 'slant', win: 'tall', metal: 'green', roof: 0xdcdad3 },
  { at: [-436.9, -1677.6], what: '1033 W Oakdale, 1888: two flats, dark red brick, a gable; records, no photo', ...OLD, floors: 2, wall: 0x7c4539, top: 'gable', win: 'tall', bay: 'slant' },
  { at: [-365.9, -1623.3], what: '1010 W George, 1903: a stable or coach house, one home today, red brick; records, no photo', ...HALL, floors: 2, wall: 0x8d4b3c, roof: 0xc3c0b8 },
  { at: [161.9, -1621.7], what: '2862-2900 N Burling, 1901: six flats, rose brown brick, round heads on the top floor; records, no photo', ...OLD, floors: 3, wall: 0x9a6450, win: 'pair', head: 'arch', bay: 'none', metal: 'green', porch: 'piers', roof: 0xdcdad3 },
  { at: [211.9, -1611.1], what: '2857-2861 N Burling, 1902: nine flats, tan brick, two round bays; records, no photo', ...OLD, floors: 3, wall: 0xa98560, win: 'pair', bay: 'turret', top: 'metal', metal: 'black', porch: 'piers', roof: 0xdcdad3 },
  { at: [163.5, -1565.2], what: '2844 N Burling, 1908: three flats, brown brick, a square bay; records, no photo', ...OLD, floors: 3, wall: 0x85604c, bay: 'square', win: 'pair', metal: 'green', roof: 0xdcdad3 },
  { at: [215.7, -1560.5], what: '2843-2845 N Burling, 1903: eight flats, dark brown brick, two bays; records, no photo', ...OLD, floors: 3, wall: 0x6f4a3e, bay: 'slant', win: 'pair', metal: 'black', porch: 'piers', roof: 0xdcdad3 },
  { at: [-402.3, -1523.8], what: '1022 W Wolfram, 1900: three flats, a wide greystone; records, no photo', ...OLD, floors: 3, wall: 0xb0a794, kind: 'greystone', bay: 'slant', win: 'pair', porch: 'piers', top: 'stone', edge: 'frieze', roof: 0xdcdad3 },
  { at: [214.5, -1542.8], what: '2837-2839 N Burling, 1896, flats since 1993: eight flats, yellow brown brick, plain windows in pairs; records, no photo', ...OLD, floors: 3, wall: 0xb4946a, bay: 'none', win: 'pair', metal: 'green', head: 'arch', roof: 0xdcdad3 },
  { at: [215.7, -1527.7], what: '2831-2833 N Burling, 1893: eight flats, orange red brick, two square bays; records, no photo', ...OLD, floors: 3, wall: 0xa5664a, bay: 'square', win: 'tall', metal: 'brown', roof: 0xdcdad3 },
  { at: [-1069.3, -1461.7], what: '1341-1345 W Wolfram, 1893: a wide house of brick and boards, one home, pale brick; records, no photo', ...OLD, floors: 3, wall: 0xbda883, bay: 'slant', win: 'pair', metal: 'green', porch: 'posts', roof: 0x9c9a95 },
  { at: [-473.9, -1477.7], what: '1047 W Wolfram, 1894: three flats, brown brick, two bays; records, no photo', ...OLD, floors: 3, wall: 0x85604c, bay: 'slant', win: 'tall', metal: 'brown', roof: 0xdcdad3 },
];

const walkups: Page[] = [
  { at: [-713.9, -2137], what: '3141 N Racine, flats since 1957: three flats, plain pale brick, wide windows; records, no photo', ...SIX, floors: 4, wall: 0xbda883, head: 'fifties', win: 'wide', top: 'coping', edge: 'none', marks: ['belt'], roof: 0xc3c0b8 },
  { at: [172.7, -2090.4], what: 'In the block south of Barry, 1927: flats, rose brown brick; records, no photo', ...SIX, floors: 3, wall: 0x9a6450, win: 'pair', top: 'metal', metal: 'black', edge: 'frieze', roof: 0xdcdad3 },
  { at: [-514.5, -2046.4], what: '3111 N Seminary, 1920: six flats, sand brick, a frieze; records, no photo', ...SIX, floors: 3, wall: 0xbda883, top: 'stone', edge: 'frieze', win: 'triple', roof: 0xdcdad3 },
  { at: [-106.2, -2041.8], what: '850-852 W Barry: flats, cream brick, sun rooms; records, no photo', ...SIX, floors: 3, wall: 0xcdbf9f, bay: 'square', top: 'stone', edge: 'band', roof: 0xc3c0b8 },
  { at: [190.3, -2050.2], what: 'In the block south of Barry: flats in the middle of the block, sand brick, reached from Barry; records, no photo', ...SIX, floors: 3, wall: 0xbda883, win: 'pair', head: 'none', marks: ['belt'], roof: 0xdcdad3 },
  { at: [191.7, -2064.6], what: 'In the block south of Barry, 1927: flats behind Barry, tan brick; records, no photo', ...SIX, floors: 3, wall: 0xa98560, win: 'pair', marks: ['belt'], top: 'coping', roof: 0xdcdad3 },
  { at: [178.3, -2015.6], what: '722-726 W Barry, 1922: small flats, red brown brick, a frieze of stone; records, no photo', ...SIX, floors: 3, wall: 0x8c5446, win: 'triple', top: 'stone', edge: 'frieze', roof: 0xdcdad3 },
  { at: [242.2, -2022.2], what: '702-706 W Barry, 1917: small flats, dark red brick under a green cornice; records, no photo', ...SIX, floors: 3, wall: 0x7c4539, win: 'triple', top: 'metal', metal: 'green', edge: 'corbel', roof: 0xdcdad3 },
  { at: [213.8, -1951.2], what: '715-717 W Barry, 1919: small flats, red brick, sun rooms; records, no photo', ...SIX, floors: 3, wall: 0x8d4b3c, bay: 'square', marks: ['belt', 'garden'], top: 'stone', roof: 0xdcdad3 },
  { at: [226.2, -1947.6], what: '709-713 W Barry, 1918: the neighbor in cream brick, notched edge; records, no photo', ...SIX, floors: 3, wall: 0xcdbf9f, win: 'pair', set: 2, top: 'step', roof: 0xdcdad3 },
  { at: [349.8, -1956.5], what: '635 W Barry, 1938: small flats, orange brick with bands of stone; records, no photo', ...SIX, floors: 4, wall: 0xa5664a, win: 'pair', top: 'piers', edge: 'frieze', round: true, marks: ['belt', 'garden'], roof: 0xdcdad3 },
  { at: [-608.2, -1721.6], what: '1120 W Oakdale, 1893: six flats, brown brick; records, no photo', ...SIX, floors: 3, wall: 0x85604c, win: 'triple', top: 'step', set: 1, roof: 0xdcdad3 },
  { at: [153.4, -1660.9], what: '2912-2914 N Burling, 1915: six flats, sand brick, sun rooms; records, no photo', ...SIX, floors: 3, wall: 0xbda883, bay: 'square', top: 'step', set: 1, roof: 0xdcdad3 },
  { at: [212.4, -1591.9], what: '2851-2853 N Burling, 1919: six flats, dark red brick, sun rooms; records, no photo', ...SIX, floors: 3, wall: 0x7c4539, bay: 'square', top: 'stone', edge: 'band', roof: 0xdcdad3 },
  { at: [-23.9, -1487.3], what: '835 W Wolfram, 1921: eight small flats, yellow brown brick; records, no photo', ...SIX, floors: 3, wall: 0xb4946a, win: 'pair', top: 'step', roof: 0xdcdad3 },
  { at: [215.4, -1512.9], what: '2827-2829 N Burling, 1925: 33 small flats, orange brick, a peak in the middle; records, no photo', ...SIX, floors: 3, wall: 0xa5664a, win: 'pair', top: 'curve', set: 1, roof: 0xdcdad3 },
  { at: [-1280.8, -1298.8], what: '2733-2737 N Greenview: flats, orange red brick with bands of stone; records, no photo', ...SIX, floors: 3, wall: 0xa5664a, win: 'triple', top: 'step', set: 1, roof: 0x9c9a95 },
];

const boards: Page[] = [
  { at: [-959.1, -1955.7], what: 'The back part of 1305 W Barry along Lakewood, 1878: the same pale yellow boards, windows to the street; records, no photo', ...WOOD, floors: 2, round: true, wall: 0xd8cb9c, win: 'pair', metal: 'cream' },
  { at: [316.7, -2055.1], what: '3117 N Orchard, 1891: a tower of a house in the yard, sage boards; records, no photo', ...WOOD, floors: 4, wall: 0x93a08c, win: 'pair', roof: 0xc3c0b8 },
  { at: [-228.6, -2034.8], what: '926 W Barry, 1887: three flats in a tall frame house, cream boards; records, no photo', ...WOOD, floors: 4, wall: 0xcdbf9f, win: 'pair', bay: 'slant', metal: 'green', roof: 0xdcdad3 },
  { at: [-907, -1920.7], what: '1252 W Nelson, 1891, flats since 1987: two flats, white boards, a gable, altered in 1987; records, no photo', ...WOOD, floors: 3, wall: 0xd9d8cf, top: 'gable', win: 'pair', roof: 0xdcdad3 },
  { at: [-393.5, -1959.8], what: '3045 N Kenmore: a tall narrow house behind Sheffield, grey boards, a chimney; records, no photo', ...WOOD, floors: 3, wall: 0xa7aba6, top: 'gable', win: 'tall', roof: 0xc3c0b8 },
  { at: [-377.7, -1957.1], what: '3042 N Sheffield: white boards under a gable with a round window, trees before it; street camera of October 2022', ...WOOD, floors: 2, wall: 0xd9d8cf, top: 'gable', win: 'tall', roof: 0xc3c0b8 },
  { at: [-410.4, -1895.4], what: '3025 N Kenmore, 1888: two flats, grey boards, a gable; records, no photo', ...WOOD, floors: 3, wall: 0xa7aba6, top: 'gable', roof: 0xdcdad3 },
  { at: [-657, -1726.1], what: '1136 W Oakdale, 1904: three flats, white boards, a gable; records, no photo', ...WOOD, floors: 2, wall: 0xd9d8cf, top: 'gable', win: 'tall', bay: 'slant', roof: 0xc3c0b8 },
  { at: [-638.7, -1723.6], what: '1130 W Oakdale, 1894: four flats, sage boards, a gable; records, no photo', ...WOOD, floors: 2, wall: 0x93a08c, top: 'gable', bay: 'slant', roof: 0xc3c0b8 },
  { at: [-1031.7, -1614.5], what: '1330 W George, 1898: three flats, green boards, a gable; records, no photo', ...WOOD, floors: 3, wall: 0x7d8a74, top: 'gable', porch: 'stack', roof: 0xc3c0b8 },
  { at: [-984.7, -1570.1], what: '1315 W George, 1885: two flats, yellow boards, a gable; records, no photo', ...WOOD, floors: 3, wall: 0xd8cb9c, top: 'gable', win: 'pair', roof: 0xdcdad3 },
  { at: [-43.5, -1537.4], what: '836 W Wolfram, 1889: a frame house under a gable, pale yellow boards; records, no photo', ...WOOD, floors: 3, wall: 0xd8cb9c, top: 'gable', roof: 0xdcdad3 },
  { at: [-1079.4, -1461.8], what: '1347 W Wolfram, 1894: two flats, blue grey boards under a gable; records, no photo', ...WOOD, floors: 2, wall: 0x8494a1, top: 'gable', bay: 'square', roof: 0xdcdad3 },
  { at: [-1273.8, -1344.5], what: '2751 N Greenview: a square house, cream boards; records, no photo', ...WOOD, floors: 3, wall: 0xcdbf9f, win: 'pair', metal: 'brown', round: true, roof: 0xdcdad3 },
];

const late: Page[] = [
  { at: [-1015, -2122.5], what: '1320-1322 W Fletcher: one of five blocks of flats built as a row about 2000, red brick, brown roofs, garages behind; records, no photo', ...LATE, floors: 4, marks: ['belt'], wall: 0x86523f, win: 'triple', top: 'metal', metal: 'brown', edge: 'band', bay: 'none', round: true, roof: 0xc3c0b8 },
  { at: [-997.5, -2124.4], what: '1316-1318 W Fletcher: one of five blocks of flats built as a row about 2000, red brick, brown roofs, garages behind; records, no photo', ...LATE, floors: 4, marks: ['belt'], wall: 0x86523f, win: 'triple', top: 'metal', metal: 'brown', edge: 'band', bay: 'none', round: true, roof: 0xc3c0b8 },
  { at: [-982.2, -2121.1], what: '1310-1312 W Fletcher: one of five blocks of flats built as a row about 2000, red brick, brown roofs, garages behind; records, no photo', ...LATE, floors: 4, marks: ['belt'], wall: 0x86523f, win: 'triple', top: 'metal', metal: 'brown', edge: 'band', bay: 'none', round: true, roof: 0xc3c0b8 },
  { at: [-966.9, -2122.1], what: '1306-1308 W Fletcher: one of five blocks of flats built as a row about 2000, red brick, brown roofs, garages behind; records, no photo', ...LATE, floors: 4, marks: ['belt'], wall: 0x86523f, win: 'triple', top: 'metal', metal: 'brown', edge: 'band', bay: 'none', round: true, roof: 0xc3c0b8 },
  { at: [-950.5, -2122.5], what: '1300-1302 W Fletcher: one of five blocks of flats built as a row about 2000, red brick, brown roofs, garages behind; records, no photo', ...LATE, floors: 4, marks: ['belt'], wall: 0x86523f, win: 'triple', top: 'metal', metal: 'brown', edge: 'band', bay: 'none', round: true, roof: 0xc3c0b8 },
  { at: [-758.7, -2125.2], what: '3134-3138 N Racine, 1993: a free standing house of brown brick; records, no photo', ...LATE, floors: 3, wall: 0x85604c, win: 'pair', bay: 'square', round: true, top: 'stone', roof: 0x9c9a95 },
  { at: [186, -2148.6], what: '722 W Briar, 1996: three flats, dark red brick, a gable; records, no photo', ...LATE, floors: 4, wall: 0x7c4539, top: 'gable', bay: 'slant' },
  { at: [192.5, -2147.9], what: '718 W Briar, 2000: three flats, limestone, a round top; records, no photo', ...LATE, floors: 4, wall: 0xc2b8a2, top: 'curve', win: 'french', type: 'balconies', roof: 0xc3c0b8 },
  { at: [287.6, -2063.1], what: '3121-3123 N Orchard, 2000: ten flats behind the front of an old house, grey stone; records, no photo', ...LATE, floors: 4, wall: 0xb0a794, kind: 'greystone', win: 'pair', top: 'metal', metal: 'green', edge: 'corbel', marks: ['belt', 'rough'], bay: 'none', roof: 0xc3c0b8 },
  { at: [346.3, -2057.1], what: '3117 N Orchard, 1999: four flats in the yard behind Barry, rose brick; records, no photo', ...LATE, floors: 4, wall: 0x9a6450, win: 'pair', type: 'balconies', roof: 0xdcdad3 },
  { at: [-208.9, -2038.2], what: '920 W Barry, 2005: five flats one over the other, rose brick; records, no photo', ...LATE, floors: 5, wall: 0x9a6450, type: 'balconies', top: 'stone', roof: 0xdcdad3 },
  { at: [-184.5, -2037.6], what: '912 W Barry, 2000: four flats, red brick, white bay; records, no photo', ...LATE, floors: 4, wall: 0x8d4b3c, frame: 'white', bay: 'slant', win: 'triple', roof: 0xc3c0b8 },
  { at: [-176.9, -2037.7], what: '910 W Barry, 2004: four flats on a narrow lot, rose brick; records, no photo', ...LATE, floors: 4, wall: 0x9a6450, win: 'french', type: 'balconies', roof: 0xa39885 },
  { at: [-169.9, -2037.7], what: '906 W Barry, 2003: four flats, limestone; records, no photo', ...LATE, marks: ['belt', 'quoins'], floors: 4, wall: 0xc2b8a2, win: 'triple', bay: 'square' },
  { at: [-153.9, -2038.4], what: '902 W Barry, 2011: three tall flats, smooth limestone; records, no photo', ...LATE, floors: 5, wall: 0xc2b8a2, type: 'balconies', win: 'french', roof: 0xc3c0b8 },
  { at: [230.5, -2015], what: '708 W Barry, 2003: eight flats in a very deep house, sand brick; records, no photo', ...LATE, floors: 4, wall: 0xbda883, type: 'balconies', roof: 0xc3c0b8 },
  { at: [-921.8, -1971.5], what: '3053-3057 N Lakewood, 1991: one house of 1991 over its garage, sand brick; records, no photo', ...LATE, floors: 2, wall: 0xbda883, win: 'wide', top: 'coping', bay: 'none', roof: 0xc3c0b8 },
  { at: [-408.9, -1926.9], what: '3037 N Kenmore, 1999: four flats, tan brick, balconies; records, no photo', ...LATE, floors: 3, wall: 0xa98560, type: 'balconies', win: 'french', roof: 0xdcdad3 },
  { at: [289.3, -1890.3], what: '3012 N Waterloo, 1975: flats under a flat roof, their long side to a garden, tan brick; records, no photo', ...SEVENTY, floors: 3, wall: 0xa98560, round: true, roof: 0xdcdad3 },
  { at: [289.4, -1906.6], what: '3020 N Waterloo: the other side of the garden, brown brick; records, no photo', ...SEVENTY, floors: 3, wall: 0x85604c, round: true, type: 'slabs', roof: 0xdcdad3 },
  { at: [158.1, -1647.5], what: '2908 N Burling, 2014: three flats, rose brick, limestone sills; records, no photo', ...LATE, marks: ['belt', 'quoins'], floors: 3, wall: 0x9a6450, win: 'triple', bay: 'square', frame: 'black', roof: 0x9c9a95 },
  { at: [203.8, -1650.3], what: '2911 N Burling, 1995: three flats, sand brick; records, no photo', ...LATE, floors: 4, wall: 0xbda883, win: 'french', type: 'balconies', roof: 0xdcdad3 },
  { at: [-1100.6, -1611.7], what: '1352 W George, 1999: one of four narrow houses built side by side, three flats, tan brick; records, no photo', ...LATE, floors: 4, wall: 0xa98560, win: 'triple', top: 'stone', bay: 'slant' },
  { at: [-1094, -1611.8], what: '1350 W George, 1999: one of four narrow houses built side by side, three flats, tan brick; records, no photo', ...LATE, floors: 4, wall: 0xa98560, win: 'triple', top: 'stone', bay: 'slant', roof: 0xc3c0b8 },
  { at: [-1086.7, -1612], what: '1348 W George, 1999: one of four narrow houses built side by side, three flats, tan brick; records, no photo', ...LATE, floors: 4, wall: 0xa98560, win: 'triple', top: 'stone', bay: 'slant' },
  { at: [-1079.4, -1612.1], what: '1344 W George, 1999: one of four narrow houses built side by side, three flats, tan brick; records, no photo', ...LATE, marks: ['belt', 'quoins'], floors: 4, wall: 0xa98560, win: 'triple', top: 'stone', bay: 'slant', roof: 0xc3c0b8 },
  { at: [162.3, -1636.4], what: '2904 N Burling, 2014: one large house, limestone, a round bay; records, no photo', ...LATE, floors: 4, wall: 0xc2b8a2, kind: 'greystone', frame: 'black', bay: 'turret', win: 'tall', edge: 'frieze', marks: ['belt', 'rough'], porch: 'posts', roof: 0xdcdad3 },
  { at: [167.3, -1605.2], what: '2856 N Burling, 1978: six flats, sand brick, balconies; records, no photo', ...SEVENTY, floors: 3, wall: 0xbda883, type: 'balconies', roof: 0xa39885 },
  { at: [208.2, -1634.2], what: '2903 N Burling, 2014: one large house, grey stone, a gable; records, no photo', ...LATE, floors: 2, wall: 0xb0a794, kind: 'greystone', top: 'gable', win: 'tall', bay: 'slant', marks: ['belt', 'rough'], roof: 0xdcdad3 },
  { at: [-749.3, -1566.2], what: '2852 N Racine, 2011: three flats, red brick, a steep gable; records, no photo', ...LATE, marks: ['belt', 'quoins'], floors: 3, wall: 0x8d4b3c, top: 'gable', win: 'triple', roof: 0xc3c0b8 },
  { at: [159.4, -1584.8], what: '2850 N Burling, 1999: four flats, cream stone, a round window head; records, no photo', ...LATE, floors: 4, wall: 0xcdbf9f, kind: 'modern', head: 'arch', top: 'gable', win: 'french', bay: 'none', roof: 0xdcdad3 },
  { at: [159.4, -1592.9], what: '2854 N Burling, 2007: four flats, grey brown brick, balconies; records, no photo', ...LATE, floors: 3, wall: 0x8f8a85, type: 'balconies', win: 'french', frame: 'black' },
  { at: [160.4, -1571.9], what: '2848 N Burling, 1997: four flats, dark red brick, a round top; records, no photo', ...LATE, floors: 4, wall: 0x7c4539, top: 'curve', bay: 'square', roof: 0xdcdad3 },
  { at: [212.2, -1576.2], what: '2849 N Burling, 2006: four flats, brown brick, balconies; records, no photo', ...LATE, floors: 3, wall: 0x85604c, win: 'french', type: 'balconies', roof: 0xdcdad3 },
  { at: [-195.5, -1532.3], what: '920 W Wolfram, 1996: four flats, brown brick, a gable; records, no photo', ...LATE, floors: 4, wall: 0x85604c, top: 'gable', bay: 'square', roof: 0xc3c0b8 },
  { at: [-180.3, -1534.1], what: '916 W Wolfram, 1982: six flats, cream brick, a low hipped roof; records, no photo', ...SEVENTY, floors: 3, wall: 0xcdbf9f, type: 'balconies', roof: 0xa39885 },
  { at: [160, -1555.6], what: '2842 N Burling, 1998: four flats, tan brick, a small gable; records, no photo', ...LATE, floors: 4, wall: 0xa98560, top: 'gable', bay: 'square', win: 'triple', roof: 0xdcdad3 },
  { at: [161.7, -1546], what: '2838 N Burling, 1996: four flats, rose brick, a gable; records, no photo', ...LATE, floors: 4, wall: 0x9a6450, top: 'gable', win: 'french', type: 'balconies', roof: 0xdcdad3 },
  { at: [-1286.8, -1513.5], what: '1446 W Wolfram, 1993: one deep house, rose brick; records, no photo', ...LATE, floors: 3, wall: 0x9a6450, win: 'pair', bay: 'square', roof: 0x757371 },
  { at: [-1254.4, -1509.5], what: '1436 W Wolfram, 1994: three flats, tan brick; records, no photo', ...LATE, marks: ['belt', 'quoins'], floors: 4, wall: 0xa98560, bay: 'slant', win: 'triple', roof: 0xc3c0b8 },
  { at: [-1185.8, -1510.5], what: '1414 W Wolfram, 1995: three flats, red brick, a gable; records, no photo', ...LATE, floors: 4, wall: 0x8d4b3c, top: 'gable', win: 'triple', bay: 'slant', roof: 0xa39885 },
  { at: [2.4, -1487.6], what: '823 W Wolfram, 2009: six flats, rose brick, a stone top; records, no photo', ...LATE, floors: 3, wall: 0x9a6450, type: 'balconies', win: 'french', roof: 0xdcdad3 },
  { at: [-1306.3, -1457.7], what: '1455 W Wolfram, 1994: three flats, orange brick, a gable; records, no photo', ...LATE, marks: ['belt', 'quoins'], floors: 3, wall: 0xa5664a, top: 'gable', win: 'triple', bay: 'square', roof: 0xc3c0b8 },
  { at: [-564.6, -1474.1], what: '1111 W Wolfram, 2004: one large house, pale stone, a hipped roof; records, no photo', ...LATE, floors: 3, wall: 0xbda883, win: 'french', bay: 'none', porch: 'posts', frame: 'black', top: 'mansard', metal: 'black', roof: 0x9c9a95 },
  { at: [193.9, -1312], what: '726 W Schubert, 2007: eight flats, limestone and brick; records, no photo', ...LATE, floors: 3, wall: 0xc2b8a2, type: 'balconies', roof: 0xdcdad3 },
];

const fresh: Page[] = [
  { at: [-465.2, -2119], what: '3134 N Kenmore, 2025: one house on two lots, cream stone; permit of 2024; records, no photo', ...NEW, floors: 3, wall: 0xcdbf9f, type: 'piers', roof: 0xdcdad3 },
  { at: [230.3, -2101.2], what: '707 W Briar, 2025: six flats, sand brick, black windows; records, no photo', ...NEW, floors: 4, wall: 0xbda883, type: 'loggias', roof: 0xc3c0b8 },
  { at: [-199.5, -2035.6], what: '916 W Barry, 2021: three flats, dark brick, glass doors; records, no photo', ...NEW, floors: 4, wall: 0x4c4846, type: 'loggias', roof: 0x9c9a95 },
  { at: [-309.5, -1921.9], what: '3035 N Sheffield, 2023: three flats, white frames and glass rails, a slatted fence before it; street camera of October 2022', ...NEW, floors: 4, type: 'grid', round: true, wall: 0xc4c4c0, roof: 0xdcdad3 },
  { at: [-572.3, -1869.4], what: '3018 N Seminary, 2023: a frame house on two lots, white and dark boards; permit of 2023; records, no photo', ...NEW, floors: 2, wall: 0xd9d9d2, type: 'boxes' },
  { at: [-893.5, -1622.2], what: '1248 W George, 2021: one deep house on an old lot, pale grey brick; records, no photo', ...NEW, floors: 4, wall: 0x8f8a85, type: 'boxes', roof: 0xc3c0b8 },
  { at: [-758.2, -1544.4], what: '2846 N Racine, 2021: three flats, brown brick; records, no photo', ...NEW, floors: 3, wall: 0x85604c, type: 'loggias', roof: 0xdcdad3 },
  { at: [-753, -1559.8], what: '2850 N Racine, 2023: three flats, pale grey brick, balconies; records, no photo', ...NEW, floors: 3, wall: 0xb6b0a6, type: 'balconies', roof: 0xdcdad3 },
  { at: [-218.4, -1532.2], what: '928 W Wolfram, 2025: three flats, brown brick, balconies in front; permit of 2024; records, no photo', ...NEW, floors: 3, wall: 0x85604c, type: 'balconies', roof: 0xdcdad3 },
  { at: [-154.7, -1529.8], what: '906 W Wolfram, 2025: two homes, sand brick, black windows; records, no photo', ...NEW, floors: 3, wall: 0xbda883, type: 'grid', roof: 0xdcdad3 },
  { at: [-84.3, -1482.7], what: '851 W Wolfram, 2025: two homes, blue grey brick; permit of 2024; records, no photo', ...NEW, floors: 3, wall: 0x7f8a93, type: 'loggias', roof: 0xdcdad3 },
  { at: [216.9, -1494.5], what: '2821 N Burling, 2021: one house with the garage in front, pale stone; records, no photo', ...NEW, floors: 4, wall: 0xb6b0a6, type: 'grid', kind: 'modern', door: 0.8, roof: 0xc3c0b8 },
  { at: [-829.5, -1415.9], what: '1230 W Diversey, 2026: two homes, tan brick; permit of 2025; records, no photo', ...NEW, floors: 3, wall: 0xa98560, type: 'grid' },
  { at: [-1299, -1328.6], what: '2745 N Greenview, 2021: three flats, grey brick; records, no photo', ...NEW, floors: 3, wall: 0x8f8a85, type: 'boxes', roof: 0x9c9a95 },
];

/** Diversey, Southport, Lincoln, Sheffield and Halsted, the smaller houses between those that have a page of their own already. Drawn like the others from the records, none like its neighbor. */
const avenues: Page[] = [
  { at: [195, -1890.8], what: '3001-3025 N Clark at Wellington, 1985: a low bent row of eight shops behind its car park, tan brick under one pale band; licences of December 2026, shape from the air, no photo', kind: 'store', base: 0.15, wall: 0xb09a7c, trim: 'cream', frame: 'black', win: 'wide', head: 'none', top: 'coping', edge: 'band', marks: [], bay: 'none', shop: false, made: true, roof: 0xdcdad3 },
  { at: [156.3, -1445.5], what: '740 W Diversey at Burling: one drug store with its door on the cut corner, sand brick, flat; licence of December 2026, shape from the air, no photo', kind: 'store', round: true, base: 0.15, wall: 0xbda883, trim: 'cream', frame: 'black', win: 'wide', head: 'none', top: 'coping', edge: 'band', marks: ['quoins'], bay: 'none', shop: false, made: true, roof: 0xdcdad3 },
  { at: [-1253.3, -1405.2], what: '1438 W Diversey, 1908: two flats, sage boards, a gable; records, no photo', ...WOOD, floors: 2, wall: 0x93a08c, win: 'tall', bay: 'none', porch: 'posts', top: 'gable', roof: 0xc3c0b8 },
  { at: [-1246, -1406.8], what: '1434 W Diversey, 1901: two flats, altered in 2001, dark brown brick, a square bay; records, no photo', ...OLD, floors: 3, wall: 0x6f4a3e, win: 'pair', head: 'stone', bay: 'square', metal: 'green' },
  { at: [-1239.1, -1406.9], what: '1432 W Diversey, 1900: one home, grey blue boards; records, no photo', ...WOOD, floors: 2, wall: 0x8494a1, win: 'tall', bay: 'square', porch: 'posts', metal: 'green', roof: 0xdcdad3 },
  { at: [-1209.4, -1405.7], what: '1422 W Diversey, 1906: flats, tan shingles, a gable; records, no photo', ...WOOD, floors: 2, wall: 0xa58f70, win: 'pair', bay: 'slant', porch: 'hood', top: 'gable' },
  { at: [-1180.5, -1409.8], what: '1412 W Diversey, 1999: two flats, tan brick, a bay; records, no photo', ...LATE, floors: 3, wall: 0xa98560, win: 'triple', bay: 'square', top: 'curve', roof: 0xc3c0b8 },
  { at: [-1010.4, -1413.3], what: '1324 W Diversey, 1888: three flats, sage boards; records, no photo', ...WOOD, floors: 3, wall: 0x93a08c, win: 'tall', bay: 'slant', porch: 'hood', metal: 'brown', edge: 'corbel', roof: 0xdcdad3 },
  { at: [-1002.8, -1409.6], what: '1322 W Diversey, 1888: two flats, dark brown brick; records, no photo', ...OLD, floors: 3, wall: 0x6f4a3e, win: 'triple', head: 'stone', bay: 'none', metal: 'green', roof: 0xc3c0b8 },
  { at: [-988.4, -1410.4], what: '1316 W Diversey, 1891: flats, dark red brick; records, no photo', ...OLD, floors: 3, wall: 0x7c4539, win: 'triple', head: 'stone', bay: 'none', metal: 'black' },
  { at: [-981.8, -1414.9], what: '1314 W Diversey, 1888: three flats, grey stone, a square bay; records, no photo', ...OLD, floors: 3, wall: 0xb0a794, kind: 'greystone', win: 'pair', head: 'stone', bay: 'square', metal: 'green' },
  { at: [-902.1, -1419.1], what: '1254 W Diversey, 1887: six flats, red brick, a square bay; records, no photo', ...OLD, floors: 3, wall: 0x8d4b3c, win: 'pair', head: 'stone', bay: 'square', metal: 'brown', roof: 0xdcdad3 },
  { at: [-895.7, -1415.4], what: '1252 W Diversey, 1891: flats, yellow brown brick; records, no photo', ...OLD, floors: 3, wall: 0xb4946a, win: 'tall', head: 'stone', bay: 'none', metal: 'brown', roof: 0xdcdad3 },
  { at: [-1117.2, -2014.9], what: '3103 N Southport, 1889: one home, brown brick, a square bay; records, no photo', ...OLD, floors: 2, wall: 0x85604c, win: 'tall', head: 'stone', bay: 'square', top: 'gable' },
  { at: [-1110.7, -1667.6], what: '2923 N Southport, 2025: one home, pale grey brick; records, no photo', ...NEW, floors: 3, wall: 0xb6b0a6, type: 'loggias', roof: 0xdcdad3 },
  { at: [-1097, -1313.8], what: '2739 N Southport, 1999: one home, sand brick; records, no photo', ...LATE, floors: 3, wall: 0xbda883, win: 'pair', bay: 'none', roof: 0x9c9a95 },
  { at: [-1096.2, -1306.6], what: '2737 N Southport, 1998: three flats, brown brick, a bay; records, no photo', ...LATE, floors: 4, wall: 0x85604c, win: 'triple', bay: 'square', frame: 'black', top: 'curve', roof: 0xa39885 },
  { at: [-620.1, -1327.4], what: '2751 N Lincoln, 1889: two flats, grey blue boards, a gable; records, no photo', ...WOOD, floors: 2, wall: 0x8494a1, win: 'tall', bay: 'square', porch: 'stack', top: 'gable', roof: 0x7d6f61 },
  { at: [-339.3, -1491.4], what: '2824 N Sheffield, 1890: six flats, white boards, a gable; records, no photo', ...WOOD, floors: 2, wall: 0xd9d8cf, win: 'tall', bay: 'square', porch: 'hood', top: 'gable', trim: 'green' },
  { at: [108.5, -1342.2], what: '2717 N Halsted, 2006: six flats, tan brick, balconies; records, no photo', ...LATE, floors: 3, wall: 0xa98560, type: 'balconies', win: 'french', top: 'curve', roof: 0xdcdad3 },
];

export const sides: Page[] = [...avenues, ...old, ...walkups, ...boards, ...late, ...fresh];
