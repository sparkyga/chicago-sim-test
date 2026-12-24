import type { Page } from './index';

/** North Center. The schools and churches marked `made` are drawn whole in landmarks/hoods/northcenter-*.ts, their pages speak for the distant view. */
export const northcenter: Page[] = [
  { at: [-3040, -3241], what: 'Bell Elementary School, 3730 N Oakley, 1918', kind: 'civic', is: 'school', floors: 3, base: 1.2, high: 15.2, wall: 0x81504a, round: true, trim: 'limestone', frame: 'green', win: 'class', head: 'stone', top: 'stone', edge: 'band', marks: ['belt'], made: true },
  { at: [-2090, -2129], what: 'Jahn Elementary School, 3149 N Wolcott, Dwight Perkins 1908', kind: 'civic', is: 'school', floors: 3, base: 2.4, high: 15.5, wall: 0xa58562, roof: 0x8c4c39, round: true, trim: 'cream', frame: 'cream', win: 'class', head: 'round', top: 'stone', edge: 'band', made: true },
  { at: [-2514, -1727], what: 'Alcott College Prep, the old George Schneider School, 2957 N Hoyne', kind: 'civic', is: 'school', floors: 4, base: 0.6, high: 18.4, wall: 0x9a5848, round: true, trim: 'limestone', frame: 'white', win: 'tall', head: 'stone', top: 'metal', metal: 'cream', edge: 'frieze', marks: ['belt', 'rough'], made: true },
  { at: [-2813, -3742], what: 'St. Benedict Church, Irving Park and Leavitt, 1918', kind: 'church', wall: 0x8d6256, roof: 0x686d73, arch: 'round', made: true },
  { at: [-2448, -3571], what: 'Concordia Lutheran Church, 3855 N Seeley, 1912', kind: 'church', wall: 0x7a5246, roof: 0x6e7175, arch: 'pointed', made: true },
  { at: [-2690, -3005], what: 'Addison Street Community Church, 2132 W Addison', kind: 'church', wall: 0xeceae2, roof: 0x6f7174, made: true },
  { at: [-2844, -3752], what: 'St. Benedict Rectory, Irving Park Road, on photos beside the church', kind: 'civic', is: 'other', floors: 3, base: 1, wall: 0x9c5a44, trim: 'limestone', frame: 'white', win: 'pair', head: 'stone', top: 'stone', edge: 'band', marks: ['quoins', 'garden'] },
  { at: [-2348, -3418], what: 'Engine Company 112, 3801 N Damen', kind: 'civic', is: 'fire', floors: 1, wall: 0x5b4137, side: 0x5b4137, trim: 'brown', top: 'coping', edge: 'none', made: true },
  { at: [-2807, -1990], what: 'Engine Company 56, 2214 W Barry, 1936', kind: 'civic', is: 'fire', floors: 2, high: 8.1, flat: true, wall: 0x86604c, side: 0x86604c, trim: 'limestone', frame: 'white', win: 'wide', top: 'stone', edge: 'none', made: true },
];
