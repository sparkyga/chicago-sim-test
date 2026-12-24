/** Where everything of "Day jobs" is, in one table: world metres, yaw 0 looks north, positive turns left. Whoever moves a house or a lane changes it here and nowhere else. */
export const SPOTS = {
  /** Middle of the shop front at the old wall, and which way it looks. `deep` is how far the addition reaches over the sidewalk. */
  shop: { x: 405.4, z: -2236.31, w: 6.2, deep: 2.25, h: 3.55 },
  /** The stump beside the wood-chip path in the bird sanctuary. */
  birds: { x: 855.6, z: -3208.4 },
  /** The café table: its middle. Nils sits to the west of it, the short leg is the one to the north and east, toward the street. */
  table: { x: -1926.4, z: 1871.9 },
  /** Middle of the pothole. It lies where the right wheels of the westbound lane roll. */
  hole: { x: -2608, z: -2577.64, dx: -1, dz: 0 },
  /** The chimney on the factory roof (`roof` is how high that is), and the ladder: a point of the wall, and the direction that leads from it to the roof. */
  chimney: { x: -303.62, z: 1630.88, roof: 16.28 },
  ladder: { x: -315.16, z: 1636.93, nx: 0.8498, nz: -0.5272 },
  /** Where Juno plays, how far she goes, and the tree behind which she keeps the real one. */
  dog: { x: -286.5, z: -1167.5, r: 17, tree: [-274.5, -1178], x0: -302, x1: -266, z0: -1190, z1: -1149 },
  /** Where one sits at the pond, on a ledge of its bank, and where the raft turns. */
  pool: { x: 1339.2, z: -505.2, rx: 1336.9, rz: -506.4 },
  /** The drummer, with his back to the house. */
  drum: { x: 1526.35, z: 1774.9, yaw: -Math.PI / 2 },
} as const;

/** One of the eight: its song, what the journal says it does, who does that now, and where Maxine hears it is, one place a visit. Songs are those that somebody hears late or only in their season, so that a record brings something new: spring in December, opening day
 *  in the fall. Only the last one is kept back altogether (`disc` in its score). */
export interface Job { n: number; song: string; job: string; now: string; where: string }
export const JOBS: readonly Job[] = [
  { n: 1, song: 'above-freezing', job: 'One sets the table for twelve.', now: 'A flat stone sets the table for the sparrows now.', where: 'In the bird sanctuary by the lake' },
  { n: 2, song: 'whose-turn-is-it', job: 'One holds up a table.', now: 'A parking ticket holds up the table on Division.', where: 'Outside a café on Division, near Honore' },
  { n: 3, song: 'four-right-turns', job: 'One is a piece of street.', now: 'Roscoe Street has a patch made of street.', where: 'On Roscoe, a little west of Hoyne' },
  { n: 4, song: 'one-sailboat', job: 'One keeps the rain out of a chimney.', now: 'The chimney on Goose Island blows rings.', where: 'On a factory roof on Goose Island' },
  { n: 5, song: 'home-opener', job: 'One is thrown away every day and always comes back.', now: 'Juno has a real frisbee.', where: 'In the dog park on Sheffield' },
  { n: 6, song: 'nothing-biting', job: 'One went into shipping. One passenger, no schedule.', now: 'The turtle has moved to a lily pad.', where: 'At the Lily Pool, north of the zoo' },
  { n: 7, song: 'bucket-brigade', job: 'One plays in a band. It says tsk.', now: 'Dez plays a hubcap in F sharp.', where: 'At Clark and Division' },
  { n: 8, song: 'side-b', job: 'One has never been late in its life.', now: 'Maxine wears a watch.', where: 'In the shop' },
];
/** Metres from which a record catches the light. */
export const GLINT = 22;
