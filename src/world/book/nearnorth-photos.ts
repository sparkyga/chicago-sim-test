import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [732.5, 1705.7, '60o52200500-0--0-0-2x0--00--d'], // 1244 N Clybourn: long modern block, blue glass strip in the middle, open pillars below
  [600.2, 1578.2, '5012-000012208-10212x2--00--3'], // 1310 N Clybourn: stepped stone bands join window heads, grey metal cornice
  [88.5, 1091.4, '5013-110421-0--002-2x0--00--8', { sells: 'gym' }], // 1578-1582 N Clybourn: long row, windows in pairs, small gable in the middle, dark shopfronts
  [557, 2229.3, '50q4-610500-0--002-3f2--00--3', { sells: 'nails', round: true }], // 943 N Crosby: nearly blank dark block, narrow scattered windows, low dark wall before it
  [121.3, 1140.7, '5013-100030232-00212x4--00--8', { round: true }], // 1538 N Halsted: corner turret with dark pointed dome right, grey metal bays
  [1449, 2117.2, '20441500500-0--004-3g2--00--3'], // 1011 N LaSalle Drive: windows in three vertical strips with dark panels, stone ornaments between
  [1397, 2037.7, '200327------080804-3g8-d10---'], // 1036 N LaSalle Drive: ivy, stone ground floor, round arches over door and window
  [1396.3, 1832.9, '60y31300500-0--1-5-3g0--00--5', { high: 12.6 }], // 1152 N LaSalle Drive: two tall window bands left, blank wall right, nearly closed ground floor
  [550.4, 2083.8, '500--015521-0--802q1m0--00---', { round: true }], // 1020-1030 N Larrabee: long low row, sections of red and of orange brick, pale stone base
  [903.9, 2126.3, '200-1002500-050104-1z0-c00--4', { is: 'other', round: true, sashes: '4 4 4 4' }], // 1000-1022 N Sedgwick: long low hall, high window bands, thin dark metal roof edge
  [1447, 2144, '206411005---020004-3g2-d10--3', { round: true }], // 122-126 W Oak: pale stone frame round the door, thin ledge over ground floor, ivy right
]);
