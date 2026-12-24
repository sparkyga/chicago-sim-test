/** Nine benches of the city that have a brass plate, and what may stand on one of your own. Positions in metres, `yaw` is which way one looks who sits there (0 north, positive left). */
export interface Nook {
  id: string; x: number; z: number; yaw: number;
  /** What the journal calls it, and the part of the city it is in, for whoever still looks for it. */
  name: string; hood: string;
  /** What stands on the plate, in lines as they are engraved. */
  text: readonly string[];
}
const D = Math.PI / 180;

export const NOOKS = [
  { id: 'geese', x: 965.8, z: -1024.7, yaw: -90 * D, name: 'Roll call', hood: 'Lincoln Park', text: ['FOR WENDELL, WHO WOULD HAVE FOUND', 'THIS BENCH UNCOMFORTABLE'] },
  { id: 'race', x: 1653.7, z: -604.6, yaw: -72 * D, name: 'The race', hood: 'The lakefront at Fullerton', text: ['FOR COACH', 'STILL TIMING YOU'] },
  { id: 'bus', x: -1947, z: -2925, yaw: -62 * D, name: 'The bus', hood: 'Roscoe Village', text: ['MILDRED WAITED FOR THE BUS HERE FOR NINE YEARS', 'THE STOP IS ACROSS THE STREET'] },
  { id: 'train', x: -1505.2, z: 633.4, yaw: 66 * D, name: 'The train', hood: 'The 606, east end', text: ['AL SAID THE TRAIN', 'WOULD COME BACK'] },
  { id: 'moving', x: -706.3, z: 1716, yaw: -76 * D, name: 'Moving day', hood: 'The river near Goose Island', text: ['TO MY WIFE. SHE IS FINE', 'SHE JUST LIKES BENCHES'] },
  { id: 'hat', x: 464.2, z: -1969.2, yaw: 90 * D, name: 'The hat', hood: 'Lakeview East', text: ['RESERVED'] },
  { id: 'leash', x: 2237.2, z: 2088.6, yaw: 90 * D, name: 'The leash', hood: 'Gold Coast', text: ['RITA AND NORM SAT HERE AND DISAGREED, 1961 TO 2004', 'SHE WAS RIGHT'] },
  { id: 'basket', x: -2074.4, z: 1871.9, yaw: 180 * D, name: 'The basket', hood: 'East Village', text: ['SIT UP STRAIGHT', 'YOUR MOTHER'] },
  { id: 'martha', x: 1319, z: -709, yaw: -90 * D, name: 'Martha', hood: 'By the Nature Museum', text: ['MARTHA', '1914'] },
] as const satisfies readonly Nook[];
export type NookId = (typeof NOOKS)[number]['id'];

/** For the bench one may put a plate on, after all nine. */
export const OWN: readonly (readonly string[])[] = [
  ['I WAS HERE', 'IT WAS FINE'], ['NOT DEAD', 'JUST SITTING'], ['FOR THE PIGEONS', 'WHO WERE HERE FIRST'], ['DONATED BY SOMEBODY', 'WITH SORE FEET'],
  ['BEST VIEW IN THE CITY', 'IF YOU TURN AROUND'], ['RESERVED FOR RAIN'], ['TAKEN', 'BACK SOON'], ['IT TOOK NINE BENCHES', 'TO FIND THIS ONE'],
];
/** The same in a sentence. */
export const SAYS: readonly string[] = [
  'I was here. It was fine.', 'Not dead. Just sitting.', 'For the pigeons, who were here first.', 'Donated by somebody with sore feet.', 'Best view in the city if you turn around.', 'Reserved for rain.', 'Taken. Back soon.', 'It took nine benches to find this one.',
];
