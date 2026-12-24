import type { Page } from './index';

/** Wicker Park. */
export const wickerpark: Page[] = [
  // Schools.
  { at: [-2950, 1550], what: 'Jose de Diego Community Academy, 1313 N Claremont, 1918 and 1939, once Tuley High School; drawn by hand up close', kind: 'civic', is: 'school', floors: 3, base: 1.7, high: 15.2, flat: true, wall: 0xa8634e, side: 0x8d5444, roof: 0x8b857a, round: true, win: 'class', trim: 'limestone', top: 'metal', made: true },
  { at: [-2998, 1930], what: 'Roberto Clemente Community Academy, 1147 N Western, 1974: eight floors in brown steel with brick under the windows, over an open ground floor', kind: 'modern', floors: 8, base: 0.3, high: 34, flat: true, wall: 0x7d5242, side: 0x7d5242, round: true, win: 'wide', frame: 'bronze', trim: 'dark', top: 'coping', edge: 'none', made: true },
  { at: [-2981, 1849], what: 'Clemente gym, 2334 W Division, 1974', kind: 'modern', floors: 2, high: 10.8, flat: true, wall: 0xb79a72, side: 0xb79a72, round: true, win: 'wide', frame: 'bronze', trim: 'dark', top: 'coping', edge: 'none' },
  { at: [-2830, 1250], what: 'Josephinum Academy, 1501 N Oakley, 1959: four floors, buff brick ends and bands of glass and steel', kind: 'modern', floors: 4, base: 0.2, high: 14.3, flat: true, wall: 0xc2a27c, side: 0xc2a27c, roof: 0x9b958a, round: true, win: 'wide', frame: 'grey', trim: 'grey', top: 'coping', edge: 'none', made: true },
  { at: [-2345, 1455], what: 'A. N. Pritzker School, 2009 W Schiller, 1961: three low floors of glass between walls of pale brick, a white edge', kind: 'civic', is: 'school', floors: 2, base: 0.3, flat: true, wall: 0xb5a596, side: 0xb5a596, round: true, win: 'class', frame: 'grey', trim: 'grey', top: 'coping', edge: 'none', made: true },
  { at: [-1542, 877], what: 'Jonathan Burr School, 1621 W Wabansia, 1908: red brick over a tall stone basement, a portal of carved limestone on Wabansia', kind: 'civic', is: 'school', floors: 3, base: 1.7, flat: true, wall: 0xad6b57, round: true, win: 'pair', frame: 'white', trim: 'limestone', top: 'metal', metal: 'green', edge: 'frieze', marks: ['belt', 'garden'], made: true },
  { at: [-2727, 1399], what: 'Sabin Magnet School, 2216 W Hirsch, 1915, Arthur Hussander: cream brick on a stone ground floor, a temple front of limestone toward Hirsch', kind: 'civic', is: 'school', floors: 3, base: 0.9, high: 13.8, flat: true, wall: 0xc9b08a, side: 0xc9b08a, round: true, win: 'class', trim: 'limestone', top: 'stone', edge: 'band', marks: ['belt'], made: true },
  { at: [-3012, 1890], what: 'The bridge between the two halves of the Clemente school, over Division', kind: 'modern', floors: 2, flat: true, wall: 0x7b8082, side: 0x7b8082, round: true, win: 'wide', frame: 'grey', trim: 'grey', top: 'coping', edge: 'none' },
  // Churches.
  { at: [-2504, 1284], what: 'Wicker Park Lutheran Church, 1502 N Hoyne, 1906; drawn by hand up close', kind: 'church', arch: 'round', high: 9.5, wall: 0x8a857b, side: 0x8a857b, roof: 0x96483c, trim: 'limestone', made: true },
  { at: [-2743, 1093], what: "St. Paul's Norwegian Lutheran Church, 2215 W North, 1890s; drawn by hand up close", kind: 'church', arch: 'round', wall: 0x9c5642, side: 0x9c5642, roof: 0x4b4c51, trim: 'limestone', made: true },
  { at: [-1646, 1238], what: 'First Bethlehem Lutheran Church, 1649 W Le Moyne, 1889; drawn by hand up close', kind: 'church', arch: 'pointed', high: 12, wall: 0x9a5142, side: 0x9a5142, roof: 0xb58a5c, trim: 'limestone', made: true },
  { at: [-2296, 1534], what: 'The old church at 1338 N Damen, apartments now; drawn by hand up close', kind: 'church', arch: 'pointed', high: 14, wall: 0xa05a49, side: 0xa05a49, trim: 'limestone', made: true },
  // North Avenue.
  { at: [-2756, 1086], what: 'The house beside St. Paul\'s, 2217 W North, 1890s: red brick on stone, a mansard with a dormer; a church stands at its wall', kind: 'brick', floors: 2, base: 0.6, flat: true, wall: 0x9c4a3c, trim: 'limestone', top: 'mansard', win: 'pair', head: 'round', made: true },
  { at: [-2728, 1086], what: 'The brick house on the other side of St. Paul\'s, 2211 W North: three floors, a shop below', kind: 'store', floors: 3, wall: 0x96503c, trim: 'limestone', shop: true, top: 'metal', metal: 'brown', edge: 'corbel', made: true },
  { at: [-2935, 1250], what: 'St. Aloysius Church, 2300 W Le Moyne, 1960s: long walls of brown brick without windows, framed in pale stone', kind: 'church', high: 6.8, flat: true, wall: 0x8f8072, side: 0x8f8072, trim: 'limestone', made: true },
  // Banks, baths and inns.
  { at: [-2304, 1015], what: 'Noel State Bank, 1601 N Milwaukee, 1919: white terra cotta; drawn by hand up close', kind: 'civic', is: 'other', floors: 3, wall: 0xe3ddcf, side: 0x9b7d68, trim: 'white', top: 'stone', made: true },
  { at: [-1490, 1820], what: 'Home Bank and Trust, 1200 N Ashland, 1926: limestone; drawn by hand up close', kind: 'towerOld', floors: 6, high: 25.6, wall: 0xbdb5a5, side: 0xa8967e, trim: 'limestone', top: 'stone', made: true },
  { at: [-2116, 1830], what: 'Division Street Russian and Turkish Baths, 1914 W Division, 1907: a stone front of five bays, arches above', kind: 'store', floors: 2, wall: 0xb9b2a2, trim: 'limestone', head: 'round', top: 'stone', made: true },
  { at: [-1872, 1832], what: "Phyllis' Musical Inn, 1800 W Division: three floors of red brick, glass blocks along the ground floor", kind: 'brick', floors: 3, shop: false, wall: 0x96503f, trim: 'limestone', top: 'metal', made: true },
];
