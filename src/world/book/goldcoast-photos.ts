import { photos } from './photo';

/** Fronts read off street photos, one line a house (see photo.ts). Written by .v2/photos/book.py: a house that needs more gets a page of its own in another file and leaves this one. */
export const seen = photos([
  [1919.9, 1799.9, '30e32500-50312-0-4-1z4--00--4'], // 45 East Division: dark metal oriel with pointed pyramid gable, iron fence
  [1907.5, 1447.3, '60m-15--500-0--0-4-1z0--00---'], // 1335 N Astor St: open car shelter with thin dark flat roof beside a tall building
  [1580.6, 1187.1, '30e26500521-2804-4-360--00--3'], // 53 W Burton Place: corner house, broad black ground floor window, flower box, iron rails
  [1574.8, 1187.1, '30e26500521-2204-4-360-d00--3'], // 55 W Burton Place: heavy black cornice, flower boxes with iron rails, tall black door
  [1569.1, 1187.2, '30e220005----2-0-4-360--00--3'], // 57 W Burton Place: small iron balconies at the tall ground floor windows
  [1563.5, 1187.4, '30e26500521-2200-4-360--00--3'], // 59 W Burton Place: heavy black cornice, iron stair rails, planted window boxes
  [1544.9, 1369.5, '20632500500-0--000-1z0--00--2'], // 67 W Schiller: corner house, blank windowless side wall, bare vines on brick
]);
