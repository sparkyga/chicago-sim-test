import { type Key as Loose, Move, type Options } from './moves';
import type { V3 } from './rig';

/** The key poses of the game plans as a move for the player and for People. `moves.ts` does the work: it says what a key can hold and how the way between keys runs.
 *
 *    const THROW = new Keyed([{ t: -1, hip: [0, 0.9, 0], R: […], L: […], rf: […], lf: […] }, …]);
 *    avatar.update(dt, 'ride', 0, { motion: { motion: THROW, t: THROW.at(T) } });       // T in the time of the keys: 0 is the moment that counts
 *    person.move = { motion: THROW, t: THROW.at(T) };                                   // somebody drawn by People
 *    THROW.ball; THROW.tool;                                                            // after that: where the thing in the hand is, in the frame of the figure
 *    new Keyed(keys, { holds: 'both', loop: true })                                     // both hands grip the tool; begins again at the end
 *
 *  Whoever plays it decides how time passes: held back while a button is down, faster on the way through, standing still at the end. */
export class Keyed extends Move { constructor(keys: readonly Key[], o: Options = {}) { super(keys, o); } }
/** A key of a plan: hips and both feet are always there. */
export interface Key extends Loose { hip: V3; rf: number[]; lf: number[] }
