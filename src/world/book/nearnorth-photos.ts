import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [600.2, 1578.2, '5012-000012008-10212x2-'], // 1310 N Clybourn: stepped stone bands join window heads, grey metal cornice
  [585.7, 1578.6, '5003-110430-08-102-2x0-', { high: 12.4, floors: 2 }], // 1312 N Clybourn: white ground floor with blue band, stone piers
  [88.5, 1091.4, '5013-11041200--002-2x0-', { sells: 'gym' }], // 1578-1582 N Clybourn: long row, windows in pairs, small gable in the middle, dark shopfronts
  [557, 2229.3, '20q42610500-0--002-3f2-', { sells: 'nails', round: true }], // 943 N Crosby: nearly blank dark block, narrow scattered windows, low dark wall before it
  [121.3, 1140.7, '5013-100030-32-00212x4-', { round: true }], // 1538 N Halsted: corner turret with dark pointed dome right, grey metal bays
  [1449, 2117.2, '20441500500-0--004-3g2-'], // 1011 N LaSalle Drive: windows in three vertical strips with dark panels, stone ornaments between
  [1441, 2041.6, '40142310500-0--004-3g0-', { round: true }], // 1031-1039 N LaSalle Drive: long corner block, small dark bays at the top floor
  [1396.3, 1832.9, '60y31300500-0--1-5-3g0-', { high: 12.6 }], // 1152 N LaSalle Drive: two tall window bands left, blank wall right, nearly closed ground floor
  [1447, 2144, '204413005---020104-3ga-', { round: true }], // 122-126 W Oak: plain front, flat stone frame round door, thin band over ground floor
]);
