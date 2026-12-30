import type { Page } from './index';

/** Houses in the west of the map whose photo says more than a line of letters can, or whose look by rule was wrong. */
export const westOpen: Page[] = [
  { at: [-1710.7, -2965.2], what: '1645 W Addison: a narrow three-flat of red brown brick on a pale stone cellar, on every floor three glass doors side by side behind iron rails, stone lintels, a flat stone cornice, a railed terrace on the roof; street photo of April 2024', kind: 'brick', floors: 3, base: 1.2, flat: true, high: 13.2, wall: 0x7a5148, side: 0x6f5a50, trim: 'limestone', frame: 'black', win: 'french', head: 'stone', top: 'stone', edge: 'band', marks: ['belt', 'garden'], bay: 'none', porch: 'none', terrace: true, roof: 0xdcdad3 },
  { at: [-3010.9, -3722.7], what: '3942 N Oakley: white boards, black windows, two floors under one low gable, a dark roof over the whole porch; street photo of April 2024', kind: 'frame', floors: 2, base: 1.2, wall: 0xe0dfd9, side: 0xe0dfd9, trim: 'white', frame: 'black', win: 'triple', head: 'none', top: 'gable', gable: [8.0, 10.4, 1], bay: 'none', door: 0.8, porch: 'wide', behind: true, roof: 0x3a3d40 },
  { at: [-2308, -3311], what: 'House on Bradley Place a few doors east of Damen: two floors of grey boards under a gable; the photos of 2019 show only trees before it, so the house is an ordinary one of its size', kind: 'frame', floors: 2, base: 1.0, wall: 0xb9bbb8, side: 0xb9bbb8, trim: 'white', frame: 'white', win: 'pair', head: 'wood', top: 'gable', gable: [6.3, 9.6, 91], bay: 'none', door: 0.2, porch: 'hood' },
  { at: [-2771, -1808.6], what: 'Shed at Clybourn and Leavitt: white boards under a gable; street photo of 2023', kind: 'garage', wall: 0xdcdad2, side: 0xdcdad2, top: 'gable' },
];
