import type { Page } from './index';

/** Southport Corridor and Roscoe Village. */
export const southport: Page[] = [
  // Schools.
  { at: [-2613, -2826], what: 'Audubon Elementary School, three storeys of red brick on rough stone, corbels under the parapet, after photos of 2013 and 2026', kind: 'civic', is: 'school', floors: 3, base: 2.2, high: 17.4, wall: 0x9e5844, round: true, trim: 'limestone', frame: 'white', win: 'tall', head: 'stone', top: 'metal', metal: 'brown', edge: 'corbel', marks: ['belt', 'garden', 'rough'], made: true },
  { at: [-1215, -3430], what: 'Blaine Elementary School, red brick, pale stone, a green copper cornice, after photos of 2013 and later', kind: 'civic', is: 'school', floors: 3, base: 2.2, high: 17.4, wall: 0xa05446, round: true, trim: 'limestone', frame: 'white', win: 'tall', head: 'stone', top: 'metal', metal: 'green', edge: 'band', marks: ['belt', 'garden', 'rough'], made: true },
  // Parks.
  { at: [-1129, -2856], what: 'Bernard Sheil Community Center of 1976, two storeys of brown brick with tall slits upstairs, after photos of the Park District', kind: 'industrial', floors: 2, high: 8.1, flat: true, wall: 0x7d6658, side: 0x7d6658, round: true, trim: 'dark', frame: 'bronze', win: 'small', head: 'none', top: 'coping', edge: 'none', marks: [], set: 0, bay: 'none', porch: 'none', made: true },
  // Houses of worship.
  { at: [-2180, -2761], what: 'Church of 1913 at 1901 W Cornelia, long Ascension Lutheran, red brick with a square corner tower, after a photo from the corner', kind: 'church', high: 8.5, wall: 0xa2563f, round: true, trim: 'limestone', arch: 'pointed', made: true },
  // Southport Avenue, the block across from the Music Box, after a straight photo of 2021 and one of 2023.
  { at: [-1189, -3244], what: '3708 N Southport, four storeys of pale stone and glass from about 2005', kind: 'modern', floors: 4, wall: 0xb9b4aa, side: 0x9c8f80, trim: 'grey', frame: 'black', win: 'wide', head: 'none', top: 'coping', edge: 'none', marks: [], set: 0, bay: 'none' },
  { at: [-1189, -3253], what: '3710 N Southport, two-flat in orange red brick over a garden floor, the parapet stepped', kind: 'brick', floors: 2, base: 1.1, flat: true, wall: 0xa35d48, trim: 'limestone', frame: 'black', win: 'pair', head: 'stone', top: 'step', edge: 'band', marks: ['garden', 'belt'], bay: 'none' },
  { at: [-1185, -3261], what: '3712 N Southport, red brick with a shop and white windows over it', kind: 'store', floors: 2, flat: true, wall: 0x9b4f3f, trim: 'limestone', frame: 'white', win: 'pair', head: 'stone', top: 'coping', edge: 'corbel', marks: ['belt'], bay: 'none', shop: true },
  { at: [-1198, -3278], what: '3716 N Southport, three storeys of red brick with two gables over a stone ground floor with shops', kind: 'store', floors: 3, high: 11.2, flat: true, wall: 0x8d4f42, trim: 'limestone', frame: 'white', win: 'tall', head: 'stone', top: 'coping', edge: 'none', marks: ['belt'], set: 0, bay: 'none', shop: true, made: true },
  { at: [-1199, -3294], what: '3720 N Southport, the same house once more', kind: 'store', floors: 3, high: 11.2, flat: true, wall: 0x8d4f42, trim: 'limestone', frame: 'white', win: 'tall', head: 'stone', top: 'coping', edge: 'none', marks: ['belt'], set: 0, bay: 'none', shop: true, made: true },
  { at: [-1199, -3310], what: '3724 N Southport, one storey of red brick with shop windows between pale stone piers', kind: 'store', flat: true, wall: 0x94513f, trim: 'limestone', frame: 'black', top: 'stone', edge: 'band', shop: true },
  { at: [-1191, -3320], what: '3732 N Southport, gold brick, a round bay of green metal upstairs, a shop below', kind: 'store', floors: 3, flat: true, wall: 0xa97a50, trim: 'green', frame: 'green', win: 'tall', head: 'stone', top: 'metal', metal: 'green', edge: 'frieze', bay: 'turret', shop: true },
  { at: [-1199, -3328], what: '3734 N Southport, two storeys of old reddish brown brick over a tavern', kind: 'store', floors: 2, flat: true, wall: 0x8a5a4a, trim: 'brown', frame: 'brown', win: 'tall', head: 'arch', top: 'coping', edge: 'corbel', bay: 'none', shop: true, made: true },
  // Two corner taverns drawn whole in landmarks/hoods/southport-tied.ts; these pages are for the view from afar.
  { at: [-1131, -2485], what: 'Tied house of 1898 at Southport and Henderson, long Southport Lanes, buff brick with a corner tower, after five photos', kind: 'store', floors: 2, flat: true, wall: 0xb98d62, trim: 'brown', frame: 'black', shop: true, made: true },
  { at: [-1120, -2479], what: 'The low house with the lanes next to it, a roof of slate over folding doors', kind: 'store', flat: true, wall: 0x9b7a5c, trim: 'dark', frame: 'black', shop: true, made: true },
  { at: [-2567, -2192], what: 'Beat Kitchen, 2100 W Belmont, tan brick with a tower and bays in black, after two photos', kind: 'store', floors: 2, flat: true, wall: 0xb98c66, trim: 'dark', frame: 'white', shop: true, made: true },
  // Elsewhere on Southport.
  { at: [-1127, -2746], what: '3441 N Southport, one high storey of red brick with black windows between piers', kind: 'store', flat: true, wall: 0x9e5a48, trim: 'dark', frame: 'black', win: 'steel', head: 'none', top: 'coping', edge: 'none', marks: [], set: 0, shop: true },
  { at: [-1180, -2775], what: '3452 N Southport, long tan bricks, a black shop front', kind: 'store', floors: 4, flat: true, wall: 0xab9f88, trim: 'dark', frame: 'black', win: 'wide', head: 'none', top: 'coping', edge: 'none', marks: [], set: 0, shop: true },
  { at: [-1174, -2384], what: '3258 N Southport, a gabled corner house in dark grey siding with a shop front in blue', kind: 'frame', floors: 2, wall: 0x6c6e70, trim: 'dark', frame: 'black', win: 'tall', head: 'none', shop: true },
  // Roscoe Street.
  { at: [-2703, -2592], what: '2142 W Roscoe, red brick over a ground floor of smooth pale stone with shops', kind: 'store', floors: 3, flat: true, wall: 0x8f4d3f, trim: 'limestone', frame: 'black', win: 'pair', head: 'stone', top: 'stone', edge: 'band', marks: ['belt'], shop: true },
  { at: [-2675, -2593], what: '2132 W Roscoe, brown red brick over a tavern front painted dark blue', kind: 'store', floors: 2, flat: true, wall: 0x8a5344, trim: 'dark', frame: 'black', win: 'tall', head: 'arch', top: 'coping', edge: 'corbel', bay: 'none', shop: true },
  { at: [-2756, -2955], what: '2159 W Addison, a corner tavern of rough dark red brick, round arches of long bricks over the windows', kind: 'store', floors: 2, wall: 0x8d4d3e, trim: 'limestone', frame: 'black', win: 'tall', head: 'round', top: 'metal', metal: 'brown', edge: 'corbel', marks: ['belt'], shop: true, made: true },
  { at: [-2539, -2547], what: '2055 W Roscoe, two storeys of dark red brown brick over a tavern', kind: 'store', floors: 2, flat: true, wall: 0x74443a, trim: 'limestone', frame: 'grey', win: 'pair', head: 'stone', top: 'coping', edge: 'band', bay: 'none', shop: true, made: true },
  { at: [-2136.5, -2563], what: '1845 W Roscoe, a tavern in a frame house with cream siding', kind: 'frame', floors: 2, wall: 0xd8cfb4, trim: 'white', frame: 'white', win: 'tall', head: 'none', porch: 'none', made: true },
  // The shops north of Cornelia, which a plan of the street lists house by house; brick after a photo of 2026.
  { at: [-1191, -2971], what: '3550 N Southport, two storeys of brown red brick with toothed stone round the windows, over a ground floor of grey stone', kind: 'store', floors: 2, flat: true, wall: 0x92634f, trim: 'cream', frame: 'white', win: 'pair', head: 'stone', top: 'coping', edge: 'corbel', marks: ['belt'], set: 0, bay: 'none', shop: true, made: true },
  { at: [-1190, -2957], what: '3544 N Southport, three storeys of tan orange brick with strips of cream terra cotta between the windows', kind: 'store', floors: 3, flat: true, wall: 0xac7c5a, trim: 'cream', frame: 'white', win: 'pair', head: 'stone', top: 'stone', edge: 'frieze', marks: ['belt', 'quoins'], bay: 'none', shop: true },
  { at: [-1185, -2986], what: '3554 N Southport, red brown brick with a shop', kind: 'store', wall: 0x8a5746, trim: 'limestone', shop: true },
  { at: [-1191, -2926], what: '3532 N Southport, one long storey of shops', kind: 'store', shop: true },
  { at: [-1188, -2945], what: '3542 N Southport, a shop with a flat over it', kind: 'store', floors: 2, shop: true },
  { at: [-1184, -2902], what: '3526 N Southport, flats over shops', kind: 'store', shop: true },
  { at: [-1140, -2923], what: '3533 N Southport, flats over shops', kind: 'store', shop: true },
  { at: [-1135, -2939], what: '3539 N Southport, flats over shops', kind: 'store', shop: true },
  { at: [-1136, -2955], what: '3541 N Southport, flats over shops', kind: 'store', shop: true },
  { at: [-1139, -2967], what: '3549 N Southport, flats over a shop', kind: 'store', shop: true },
  { at: [-1139, -2976], what: '3553 N Southport, flats over a shop', kind: 'store', shop: true },
  { at: [-1132, -2989], what: '3555 N Southport, a corner with shops', kind: 'store', shop: true },
  // Clark Street.
  { at: [-997, -3683], what: 'Mary Hartwell Catherwood Apartments of 1969, nine storeys of brown brick with small white windows in rows', kind: 'modern', flat: true, wall: 0x8c654c, side: 0x8c654c, round: true, trim: 'grey', frame: 'white', win: 'slider', head: 'none', top: 'coping', edge: 'none', marks: [], set: 0, bay: 'none' },
  // The factory on Roscoe and houses near it.
  { at: [-2100, -2612], what: 'Factory of the 1920s at 1800 W Roscoe, five floors of steel windows between piers of pale concrete, bands of orange brick, after two photos', kind: 'industrial', floors: 5, high: 21.4, flat: true, wall: 0xb0664b, side: 0xb0664b, round: true, trim: 'cream', frame: 'green', win: 'steel', head: 'none', top: 'coping', edge: 'none', marks: [], set: 0, bay: 'none', made: true },
  { at: [-2826, -2544], what: '2217 W Roscoe, three floors of black brown brick, after a photo with its number', kind: 'brick', floors: 3, flat: true, wall: 0x4f4540, trim: 'limestone', frame: 'black', win: 'wide', head: 'none', top: 'coping', edge: 'none', marks: [], set: 0, bay: 'none' },
  { at: [-2819, -2550], what: '2215 W Roscoe, a house in dark grey siding with white edges, a small oriel, a white porch with steps', kind: 'frame', floors: 2, wall: 0x54575c, trim: 'white', frame: 'white', win: 'tall', head: 'none', bay: 'square', porch: 'posts' },
  { at: [-2811, -2550], what: '2213 W Roscoe, dark brown brick with bands of pale stone', kind: 'brick', floors: 3, flat: true, wall: 0x5f4c43, trim: 'limestone', frame: 'black', win: 'wide', head: 'stone', top: 'stone', edge: 'band', marks: ['belt'], bay: 'none' },
  { at: [-1193, -3116], what: 'The grocery of 2010 at 3630 N Southport, red brick piers, tan stone and tall windows, after the drawing of its architects', kind: 'bigbox', high: 9.2, flat: true, wall: 0x96513f, trim: 'cream', frame: 'white', top: 'coping', made: true },
  { at: [-3138, -2500], what: 'Liberty Lounge, 3341 N Western, a tavern standing alone, after a description', kind: 'store', floors: 2, wall: 0x6f5444, trim: 'brown', frame: 'brown', shop: true, made: true },
  // Houses on Roscoe Street with a shop at this number, after news and listings. Everything else about them follows the rules.
  { at: [-2389, -2601], what: '2004 W Roscoe, a coffee shop with a tin ceiling, news of 2015', kind: 'store', shop: true },
  { at: [-2395, -2600], what: '2008 W Roscoe, a wine bar', kind: 'store', shop: true },
  { at: [-2403, -2602], what: '2010 W Roscoe, a record shop behind black window frames, photo of 2015', kind: 'store', frame: 'black', shop: true },
  { at: [-2402, -2548], what: '2011 W Roscoe, a breakfast place', kind: 'store', shop: true },
  { at: [-2417, -2557], what: '2015 W Roscoe, a sandwich shop, news of 2016', kind: 'store', shop: true },
  { at: [-2439, -2600], what: '2022 W Roscoe, a restaurant', kind: 'store', shop: true },
  { at: [-2487, -2554], what: '2039 W Roscoe, a shop to let', kind: 'store', shop: true },
  { at: [-2540, -2599], what: '2054 W Roscoe, a restaurant, news of 2014 and 2026', kind: 'store', shop: true },
  { at: [-2548, -2607], what: '2058 W Roscoe, a grocer and wine shop, news of 2025', kind: 'store', shop: true },
];
