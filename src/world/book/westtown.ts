import type { Page } from './index';

/** West Town. Pulaski Park's fieldhouse, most of the schools and some houses on Milwaukee Avenue are drawn whole in landmarks/hoods/westtown*.ts and need no page. */
export const westtown: Page[] = [
  { at: [-1230, 1205], what: 'Rudy Lozano School, 1501 N Greenview, the building of the early nineties with the round corner', kind: 'civic', is: 'school', floors: 3, flat: true, wall: 0xa5694f, round: true, trim: 'cream', frame: 'green', win: 'class', head: 'none', top: 'coping', edge: 'band', marks: ['belt'], made: true },
  { at: [-1111, 1615], what: 'Bath house of Pulaski Park beside the pool', kind: 'civic', is: 'other', floors: 1, high: 5.2, flat: true, wall: 0xbb9a70, round: true, trim: 'limestone', frame: 'brown', win: 'small', top: 'coping', edge: 'band', made: true },
  { at: [-1060, 2172], what: 'The old union hall behind the settlement house, now a theater and Noble Street College Prep, 1010 N Noble', kind: 'civic', is: 'other', floors: 3, high: 13.6, flat: true, wall: 0x96604a, trim: 'limestone', frame: 'black', win: 'triple', head: 'stone', top: 'stone', edge: 'band', marks: ['belt'], made: true },
  { at: [-1284, 1872], what: 'Noble Square Cooperative, 1165 N Milwaukee, 28 storeys of cream concrete in a grid, 1969', kind: 'towerConcrete', floors: 28, high: 78, flat: true, wall: 0xcfc8ad, side: 0xcfc8ad, trim: 'cream', frame: 'grey', top: 'coping', edge: 'none' },
  { at: [-1425.7, 1975.5], what: 'The orange brick shop house beside the firehouse, 1123 N Ashland, three storeys, wide windows', kind: 'store', floors: 3, flat: true, wall: 0xb4643f, trim: 'limestone', frame: 'green', win: 'pair', head: 'stone', top: 'coping', edge: 'band', shop: true, made: true },
  { at: [-1315, 1985], what: 'Wicker Park Lofts, 1515 W Haddon, six storeys of grey brick with white panels beside the windows, 2016', kind: 'modern', floors: 6, high: 19.8, flat: true, wall: 0x77797c, side: 0x77797c, trim: 'white', frame: 'grey', win: 'wide', head: 'none', top: 'coping', edge: 'none' },
];
