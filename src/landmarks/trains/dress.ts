/** What a station wears where photos show more than the plain kit. A station without an entry keeps the plain look. */
export interface Dress {
  /** Colour of columns, beams and small posts, and of the railings. */
  post: number; rail: number;
  /** Railings filled with perforated panels. */
  panels?: boolean;
  /** Roof: `ridge` is one long gable open at both ends, `hip` slopes down on all four sides. Colours above and below. */
  roof: 'ridge' | 'hip'; top: number; under: number;
  /** Strip along the edge, and the face of the platform towards the track. */
  edge: number; side: number;
  /** Long grey sign beam over the columns, with white lamps on arms. */
  beam?: boolean;
  /** Address on the grid, two lines, beside the name. */
  grid: [string, string];
  /** Walls and trim of the station house. */
  wall?: number; trim?: number;
}

/** Fullerton after the rebuilding of 2009: cream steel, a roof of milky sheets on rafters, a grey sign beam full of lamps. Armitage and Sedgwick after 2008: white tin roofs of the old shape on dark posts with curved brackets, galvanized panels, wood underfoot. */
export const DRESS: Record<string, Dress> = {
  fullerton: { post: 0xe8dfc6, rail: 0xa3adb2, panels: true, roof: 'ridge', top: 0xd5dad8, under: 0xf1efe6, edge: 0x3d9be0, side: 0xddd3b8, beam: true, grid: ['2400N', '1000W'], wall: 0xb9b6aa, trim: 0x8d9799 },
  armitage: { post: 0x4a3d36, rail: 0x95a1a8, panels: true, roof: 'hip', top: 0xe3e6e4, under: 0x6b5a4c, edge: 0x3d9be0, side: 0xc9c4b6, grid: ['2000N', '944W'] },
  sedgwick: { post: 0x4a3d36, rail: 0x95a1a8, panels: true, roof: 'hip', top: 0xe3e6e4, under: 0x6b5a4c, edge: 0x3d9be0, side: 0xc9c4b6, grid: ['1600N', '400W'], wall: 0x744d44, trim: 0x937570 },
};
