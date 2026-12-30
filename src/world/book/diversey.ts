import type { Page } from './index';

/** Diversey, Wrightwood, Barry, Wellington, Fullerton and Lincoln Avenue between Western and Halsted, and the side streets between them: the houses without a page until now.
 *  What is drawn whole stands in landmarks/hoods/diversey*.ts. "Street camera" is a drive of October 2022. */
export const diversey: Page[] = [
  // Wellington, north side, after the street camera
  { at: [-654.5, -1823.3], what: '1136 W Wellington, 1890s: white boards, a porch across the front under a grey roof, street camera', kind: 'frame', floors: 2, base: 1.3, wall: 0xeeeeea, side: 0xe3e3de, roof: 0x85898c, trim: 'white', frame: 'white', win: 'tall', head: 'wood', top: 'gable', bay: 'none', porch: 'wide' },
  { at: [-841.3, -1819], what: '1230 W Wellington: narrow dark slate boards, a gable, a white porch with a pointed hood over the stair, street camera', kind: 'frame', floors: 2, base: 1.3, wall: 0x55606a, side: 0x5d666e, roof: 0x4b4f54, trim: 'white', frame: 'white', win: 'tall', head: 'wood', top: 'gable', bay: 'none', porch: 'posts', door: 0.22 },
  { at: [-833, -1822], what: '1228 W Wellington, about 2020: grey brick, a slate storey with dormers over two floors of wide windows, street camera', kind: 'brick', floors: 2, base: 1.3, wall: 0x9d978f, side: 0x9d978f, roof: 0x5c6167, trim: 'grey', frame: 'black', win: 'pair', head: 'stone', top: 'mansard', bay: 'none', porch: 'hood', door: 0.8 },
  { at: [-895, -1820], what: '1248 W Wellington: tan boards under a gable, dark red steps, behind trees, street camera', kind: 'frame', floors: 2, base: 1.5, wall: 0xc7bda8, side: 0xbcb29e, roof: 0x625c55, trim: 'white', frame: 'white', win: 'tall', head: 'none', top: 'gable', bay: 'none', porch: 'none', door: 0.2 },
  // Wellington, south side
  // Wrightwood between Lakewood and Southport, what is not drawn whole
  { at: [-947.7, -944.1], what: '1307 to 1311 W Wrightwood: three floors of grey brown brick, wide windows in dark metal, a pale iron fence, street camera', kind: 'brick', flat: true, floors: 3, base: 1.2, wall: 0x9b8471, side: 0x9b8471, trim: 'dark', frame: 'black', win: 'wide', head: 'none', top: 'coping', edge: 'none', bay: 'square', porch: 'slab' },
  { at: [-1046.3, -1003], what: '1340 W Wrightwood, 1923: a small house in white boards behind a brick wall, street camera', kind: 'frame', floors: 2, base: 0.5, wall: 0xecebe6, side: 0xe3e2dc, roof: 0x5c5f62, trim: 'white', frame: 'white', win: 'pair', head: 'none', bay: 'none', porch: 'hood' },
  { at: [-1141, -1035], what: '2600 to 2622 N Southport: an old factory of brown red brick, three storeys of very wide windows between flat piers, in the middle an entrance tower with slit windows and two piers that rise over the roof, at the Wrightwood corner a tower of about six storeys with tall round arched windows; street photo of 2023', kind: 'industrial', floors: 3, base: 0.6, wall: 0x835c4e, side: 0x835c4e, round: true, trim: 'limestone', frame: 'black', win: 'wide', head: 'brick', top: 'coping', edge: 'none', bay: 'none', high: 13, made: true },
];
