import type { Page } from './index';

/** The big park, the zoo and the lakefront. Most houses with a name are drawn by hand (exteriors/zoohouses.ts and others); here are the small ones, whose use is known from the map and the lists of the Park District, but no photograph was at hand. */
export const parks: Page[] = [
  { at: [686, -3574], what: 'Clock Tower Cafe beside the golf course, 3701 N Recreation; colours of the clock tower', kind: 'brick', wall: 0x8a4a3a, roof: 0x6f7a78, round: true, trim: 'limestone', frame: 'green', made: true },
  { at: [576, -3402], what: 'Stand for tacos at the Waveland tennis courts, 3650 N Recreation', kind: 'brick', wall: 0x9b8f7c, round: true, made: true },
  { at: [559.5, -3397.9], what: 'Bicycle stand at the Waveland tennis courts', kind: 'brick', wall: 0x9b8f7c, round: true, made: true },
  { at: [890.5, -2999.1], what: 'House of the archery club at the south end of the range', kind: 'brick', wall: 0x7d6a52, roof: 0x5a514b, round: true, win: 'small', frame: 'green', made: true },
  { at: [1658.1, 594.3], what: 'South Athletic Field House at the south field', kind: 'civic', is: 'other', wall: 0x94614a, roof: 0x5f6d66, round: true, trim: 'limestone', marks: ['belt'], made: true },
  { at: [1557.5, -831.7], what: 'Fullerton comfort station', kind: 'brick', round: true, win: 'small', trim: 'limestone', frame: 'green', made: true },
  { at: [1115.7, -2171.1], what: 'Comfort station at the south end of Belmont Harbor', kind: 'brick', round: true, win: 'small', trim: 'limestone', frame: 'green', made: true },
  { at: [1704.7, -158.2], what: 'Comfort station between the south lagoon and the lake', kind: 'brick', round: true, win: 'small', trim: 'limestone', frame: 'green', made: true },
];
