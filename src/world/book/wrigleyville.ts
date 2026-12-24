import type { Page } from './index';

/** Wrigleyville and Northalsted. */
export const wrigleyville: Page[] = [
  // Schools.
  { at: [190, -2243], what: 'Mount Carmel Academy, 720 W Belmont, 1926: grey limestone, two tall storeys over a basement (photo in a school directory)', kind: 'civic', is: 'school', floors: 2, base: 1.2, high: 10.6, wall: 0xc4c0b6, side: 0xbdb9ae, round: true, trim: 'grey', win: 'class', frame: 'black', head: 'none', top: 'stone', edge: 'band', marks: ['belt', 'garden'], made: true },
  // Houses of worship and what belongs to them. The churches themselves are built in landmarks/hoods/wrigleyville-churches.ts.
  { at: [272, -2268], what: 'Rectory of Mount Carmel, 690 W Belmont, 1923: limestone like the church (behind the trees in photos of the library)', kind: 'brick', floors: 3, base: 1, high: 11.4, wall: 0xc4c0b6, side: 0xbdb9ae, round: true, trim: 'limestone', win: 'pair', frame: 'white', head: 'none', top: 'stone', edge: 'band', marks: ['belt', 'garden'], bay: 'none', made: true },
  { at: [166, -3058], what: 'Church house of Lake View Presbyterian, W Addison: in the red of the church', kind: 'frame', floors: 2, high: 8.4, flat: true, wall: 0xa04b3e, side: 0xa04b3e, trim: 'cream', win: 'pair', frame: 'green', head: 'wood', top: 'coping', edge: 'none', bay: 'none', marks: [], made: true },
  // The others.
  { at: [340, -2680], what: 'Hawthorne Terrace, 3434 N Broadway, 1933: three storeys of tan brick under ivy, a paved court with awnings (photo of the hotel)', kind: 'brick', floors: 3, wall: 0xa08565, side: 0x9a8064, round: true, trim: 'limestone', win: 'pair', frame: 'white', head: 'brick', top: 'coping', edge: 'band', bay: 'none', made: true },
  { at: [145, -3007], what: 'Dormitory of the officers college, W Addison: eight storeys of dark brown brick, plain white windows in pairs (drawings for the house beside it)', kind: 'brick', floors: 8, high: 27.6, wall: 0x74503f, side: 0x74503f, round: true, trim: 'grey', win: 'pair', frame: 'white', head: 'none', top: 'coping', edge: 'none', bay: 'none', marks: [], porch: 'canopy' },
];
