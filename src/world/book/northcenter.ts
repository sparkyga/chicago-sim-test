import type { Page } from './index';

/** North Center. The schools and churches marked `made` are drawn whole in landmarks/hoods/northcenter-*.ts, their pages speak for the distant view. */
export const northcenter: Page[] = [
  { at: [-3040, -3241], what: 'Bell Elementary School, 3730 N Oakley, 1918', kind: 'civic', is: 'school', floors: 3, base: 1.2, high: 15.2, wall: 0x81504a, round: true, trim: 'limestone', frame: 'green', win: 'class', head: 'stone', top: 'stone', edge: 'band', marks: ['belt'], made: true },
  { at: [-2090, -2129], what: 'Jahn Elementary School, 3149 N Wolcott, Dwight Perkins 1908', kind: 'civic', is: 'school', floors: 3, base: 2.4, high: 15.5, wall: 0xa58562, roof: 0x8c4c39, round: true, trim: 'cream', frame: 'cream', win: 'class', head: 'round', top: 'stone', edge: 'band', made: true },
  { at: [-2514, -1727], what: 'Alcott College Prep, the old George Schneider School, 2957 N Hoyne', kind: 'civic', is: 'school', floors: 4, base: 0.6, high: 18.4, wall: 0x9a5848, round: true, trim: 'limestone', frame: 'white', win: 'tall', head: 'stone', top: 'metal', metal: 'cream', edge: 'frieze', marks: ['belt', 'rough'], made: true },
  { at: [-2813, -3742], what: 'St. Benedict Church, Irving Park and Leavitt, 1918', kind: 'church', wall: 0x8d6256, roof: 0x686d73, arch: 'round', made: true },
  { at: [-2448, -3571], what: 'Concordia Lutheran Church, 3855 N Seeley, 1912', kind: 'church', wall: 0x7a5246, roof: 0x6e7175, arch: 'pointed', made: true },
  { at: [-2690, -3005], what: 'Addison Street Community Church, 2132 W Addison', kind: 'church', wall: 0xeceae2, roof: 0x6f7174, made: true },
  { at: [-2844, -3752], what: 'St. Benedict Rectory, Irving Park Road, on photos beside the church', kind: 'civic', is: 'other', floors: 2, base: 1, wall: 0x9c5a44, trim: 'limestone', frame: 'white', win: 'pair', head: 'stone', top: 'stone', edge: 'band', marks: ['quoins', 'garden'] },
  { at: [-2348, -3418], what: 'Engine Company 112, 3801 N Damen', kind: 'civic', is: 'fire', floors: 1, wall: 0x5b4137, side: 0x5b4137, trim: 'brown', top: 'coping', edge: 'none', made: true },
  { at: [-2807, -1990], what: 'Engine Company 56, 2214 W Barry, 1936', kind: 'civic', is: 'fire', floors: 2, high: 8.1, flat: true, wall: 0x86604c, side: 0x86604c, trim: 'limestone', frame: 'white', win: 'wide', top: 'stone', edge: 'none', made: true },
  { at: [-2739.5, -2145], what: 'Schlitz tied house, 2159 W Belmont, 1904, a city landmark', kind: 'store', floors: 2, base: 0.2, high: 8.1, flat: true, wall: 0xb99560, side: 0xb99560, trim: 'green', frame: 'black', metal: 'green', win: 'pair', head: 'stone', top: 'metal', edge: 'frieze', shop: true, made: true },
  { at: [-2349.6, -3770.7], what: 'Bank building at Lincoln, Damen and Irving Park', kind: 'towerOld', floors: 5, high: 21.4, flat: true, wall: 0xcac5b8, side: 0xc2bcae, round: true, trim: 'grey', frame: 'black', win: 'pair', head: 'none', top: 'piers', edge: 'band', marks: ['belt'], shop: true, made: true },
  { at: [-2811, -3704], what: 'St. Benedict School behind the church, 3936 N Leavitt', kind: 'civic', is: 'school', made: true },
  { at: [-2313, -3707], what: 'Brownstone, 3937 N Lincoln', kind: 'store', floors: 2, flat: true, wall: 0x5d4d42, side: 0x5d4d42, trim: 'dark', frame: 'black', metal: 'black', win: 'pair', head: 'none', top: 'metal', edge: 'none', shop: true },
  { at: [-2020, -3170], what: 'Graceland Carrier Annex, 3635 N Lincoln, 1990', kind: 'civic', is: 'other', floors: 1, flat: true, wall: 0x9c5140, round: true, trim: 'red', frame: 'black', win: 'wide', head: 'none', top: 'coping', edge: 'none', made: true },
  { at: [-2350, -3375], what: 'Corner house at Damen and Grace, 3759 N Damen', kind: 'store', floors: 2, flat: true, wall: 0xb08a5c, side: 0x9c7a56, trim: 'cream', frame: 'black', win: 'tall', head: 'stone', top: 'curve', edge: 'band', shop: true, made: true },
  { at: [-3121, -2011], what: 'Constellation, 3111 N Western, once a mattress works', kind: 'industrial', floors: 1, flat: true, wall: 0x9a6248, side: 0x9a6248, win: 'steel', head: 'brick', top: 'coping', edge: 'none' },
  { at: [-2018, -2818], what: 'Cornelia Arts Building, 1800 W Cornelia', kind: 'industrial', floors: 2, flat: true, wall: 0xd9d6cd, side: 0xd9d6cd, win: 'small', frame: 'black', head: 'none', top: 'coping', edge: 'none' },
];
