import type { Voice } from '../../core/murmur';

/** Half the width and half the height of the picture on a card, and how far its middle lies below the middle of the view, all as tangents: whoever holds it up sees it exactly as large as
 *  the piece of the world it shows, on every screen and with every field of view. */
export const FIELD = { w: 0.45, h: 0.3, low: 0.1 };
/** Eyes over the ground. */
export const EYES = 1.66;
/** How near one has to be to the place where the picture was taken: metres, and radians across and up. */
export const NEAR = { d: 1.5, yaw: (3 / 180) * Math.PI, up: (4 / 180) * Math.PI };
/** The afternoon: Wednesday, September 1, 1909. */
export const AFTERNOON = 16;

export interface Card {
  id: string;
  /** Where the picture was taken: x, z, which way, how far up. */
  x: number; z: number; yaw: number; up: number;
  /** The mailbox, and which way its flap looks. */
  mail: [x: number, z: number, a: number];
  /** For the journal. */
  hood: string; title: string;
  /** Printed on the front, and written on the back. The address was crossed out by somebody at the post office. */
  print: string; text: string[]; to: string[];
  /** Whoever gets it, a hundred and seventeen years ago: name, voice, clothes, where they stand (x, z, yaw), and what they say. */
  who: { name: string; voice: Voice; wears: Wears; at: [number, number, number]; says: string; then?: string };
  /** Middle of the circle that turns back, and how far it reaches. */
  mid: [number, number]; r: number;
  /** How large the trees are in it. 1 leaves them alone. */
  trees: number;
  /** The street of the streetcar, from where to where, and that of the wagon. */
  car?: [number, number, number, number]; wagon?: [number, number, number, number];
  /** Metres along its street where the streetcar stops, and where it is in the picture. */
  stop?: number; begins?: number;
  /** Sidewalks people go along. */
  walks: [number, number, number, number][];
  /** Hand-made places of today that are not there yet: the beginning of their names. */
  hide?: string[];
  /** Mapped buildings that are older or younger than the city's books say: a point in each. */
  old?: [number, number][]; young?: [number, number][];
  /** The number beside the door that stays: x, height over the ground, z, the way it looks, and what it says. */
  plate: [number, number, number, number]; number: string;
  /** The two with the ladder: the wall they work on (x, z, the way out of it), the number that comes and what is said. */
  ladder?: { at: [number, number, number]; says: string[] };
}
export type Wears = 'gent' | 'lady' | 'worker' | 'cook' | 'child' | 'agent' | 'priest';

const LOW: Voice = { hz: 98, quick: 0.95 }, MAN: Voice = { hz: 126, quick: 1.05 }, WOMAN: Voice = { hz: 205, quick: 1.05 }, OLD: Voice = { hz: 178, quick: 0.86, rough: 0.2 };

export const CARDS: Card[] = [
  { id: 'cafe', x: 1411.5, z: 126.4, yaw: 1.33, up: 0.0, mail: [1421, 154, 2.6], hood: 'Lincoln Park', title: 'Across South Pond',
    print: 'The New Refectory, Lincoln Park', text: ['The boats were all out.', 'Sunday again?'], to: ['Miss Clara Voss', '1711 N. Clark St.', 'Chicago'],
    who: { name: 'Clara', voice: WOMAN, wears: 'lady', at: [1410.2, 131.4, 0.5], says: 'Which Sunday?', then: 'I have been out here for every one of them.' },
    mid: [1372, 122], r: 150, trees: 1, walks: [[1414.6, 124.0, 1403.6, 144.2]], hide: ['ext:honeycomb', 'race-swans'],
    plate: [1355.5, 1.9, 113, 0], number: '2021' },
];
export const CARD = (id: string) => CARDS.find((c) => c.id === id)!;
