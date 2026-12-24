import { STEEL, type Steel } from './kit';

/** What sets a station apart from the plain one: the colours of its steel, the shape of its roofs, its lamps, the street numbers on its boards. After photos. */
export interface Style extends Steel {
  /** How far the roof swells over its edges, in metres. 0 is the plain sloped roof. */
  rise: number;
  /** A ridge in the middle instead of a curve. */
  hip?: boolean;
  /** Braces from the posts to the roof; round posts instead of flat ones. */
  arms?: boolean; tube?: boolean;
  lamps: 'arm' | 'mast' | 'twin';
  /** Colour of the panels under the edge of the platforms. */
  apron?: number;
  /** White chests for salt by every second lamp. */
  salt?: boolean;
  /** Street numbers, as on the boards: first and second line. */
  at?: [string, string];
  /** Lift towers behind the platforms: box in the frame of the station, and what they are made of. */
  towers?: { box: [number, number, number, number]; kind: 'metal' | 'brick' }[];
}
const PLAIN: Style = { ...STEEL, rise: 0, lamps: 'arm' };
/** Rebuilt from 2006 to 2009: dark arched roofs on braces, galvanized rails filled with pale plates, tall lamps. */
const REBUILT: Style = { ...STEEL, beam: 0x4a3f38, iron: 0x9aa3a6, top: 0x9b958b, under: 0x9a8d7d, panel: 0xc2c9cb, plank: 0xb0a18c, strip: 0x4a90cc, bin: 0xe6e8e4, rise: 0.36, arms: true, lamps: 'mast', apron: 0xd6ccb0 };
const STYLES: Record<string, Style> = {
  southport: { ...REBUILT, at: ['1400 W', '3400 N'], towers: [{ box: [-34.1, -31.5, 7.3, 9.9], kind: 'metal' }, { box: [-34.5, -31.9, -7.9, -5.3], kind: 'metal' }] },
  paulina: { ...REBUILT, at: ['1700 W', '3400 N'] },
  'addison-brown': { ...REBUILT, at: ['3600 N', '1800 W'] },
  'irving-park': { ...REBUILT, at: ['4000 N', '1800 W'], towers: [{ box: [-23.4, -20.6, 6.5, 9.2], kind: 'brick' }, { box: [-23.4, -20.6, -8.5, -5.8], kind: 'brick' }] },
  // Belmont, 2009: white vaults over light steel. Addison, 1994: white pipes and ribs. Sheridan: white posts under red hipped roofs, a pair of lamps on every post.
  belmont: { ...STEEL, milk: true, apron: 0xb6b2a6, strip: 0x4a90cc, bin: 0xe6e8e4, beam: 0xb7bfc1, iron: 0x9aa3a6, top: 0xe9ebe7, under: 0xf4f5f1, panel: 0, rise: 0.72, arms: true, lamps: 'mast', at: ['3200 N', '1000 W'] },
  'addison-red': { ...STEEL, apron: 0xb6b2a6, strip: 0x3f86ae, bin: 0xe6e8e4, beam: 0xdddcd2, iron: 0xb9bfbd, top: 0x9c7a66, under: 0xb9bdb8, panel: 0x7f878a, rise: 0.3, arms: true, tube: true, lamps: 'twin', at: ['3600 N', '940 W'] },
  sheridan: { ...STEEL, apron: 0xd9d4c6, plank: 0x75614f, strip: 0x5f4d3f, bin: 0xe6e8e4, salt: true, beam: 0xe4e1d6, iron: 0xd6d4ca, top: 0xcc6650, under: 0xe6dcc0, panel: 0, rise: 1.15, hip: true, arms: true, lamps: 'twin', at: ['4000 N', '1000 W'] },
};
export const styleOf = (id: string): Style => STYLES[id] ?? PLAIN;
