import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [732.5, 1705.7, '60o52200500-0--0-0-2x0-'], // 1244 N Clybourn: long modern block, blue glass strip in the middle, open pillars below
  [600.2, 1578.2, '5012-000012008-10212x2-'], // 1310 N Clybourn: stepped stone bands join window heads, grey metal cornice
  [585.7, 1578.6, '5003-110430-08-102-2x0-', { high: 12.4 }], // 1312 N Clybourn: white ground floor with blue band, stone piers
  [88.5, 1091.4, '5013-11041200--002-2x0-', { sells: 'gym' }], // 1578-1582 N Clybourn: long row, windows in pairs, small gable in the middle, dark shopfronts
  [557, 2229.3, '50q4-610500-0--002-3f2-', { sells: 'nails', round: true }], // 943 N Crosby: nearly blank dark block, narrow scattered windows, low dark wall before it
  [121.3, 1140.7, '5013-100030-32-00212x4-', { round: true }], // 1538 N Halsted: corner turret with dark pointed dome right, grey metal bays
  [1449, 2117.2, '20441500500-0--004-3g2-'], // 1011 N LaSalle Drive: windows in three vertical strips with dark panels, stone ornaments between
  [1397, 2037.7, '200327------080804-3g8-'], // 1036 N LaSalle Drive: ivy, stone ground floor, round arches over door and window
  [1396.3, 1832.9, '60y31300500-0--1-5-3g0-', { high: 12.6 }], // 1152 N LaSalle Drive: two tall window bands left, blank wall right, nearly closed ground floor
  [1447, 2144, '206411005---020004-3g2-', { round: true }], // 122-126 W Oak: pale stone frame round the door, thin ledge over ground floor, ivy right
]);
