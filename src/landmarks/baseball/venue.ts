import type { World } from '../../world/world';
import type { Ball, Surroundings } from './flight';
import type { Diamond } from './plate';
import type { Shot } from './eye';
import type { Call } from './radio';
import type { Mode, View } from './rounds';

/** A place where one can bat: the ballpark with everything that belongs to it, or a field in a park with a radio on the bench. */
export type Event =
  /** Off the ivy, or down into the basket. */ 'ivy' | 'basket'
  /** Over the wall between the poles, and off one of them. */ | 'over' | 'pole'
  /** First touch of the ground: in play, or not. */ | 'fair' | 'foul'
  /** Past the outer edge of the building. */ | 'street'
  /** Something hard: the brick in foul ground, a seat, a board, a house. */ | 'thud';
/** What stops a ball there, and what it is worth. */
export interface Rules extends Surroundings {
  wind: [number, number]; gone: boolean; homer: boolean; street: boolean; ruling: 'fair' | 'foul' | null;
  say: (e: Event, b: Ball) => void; reset: () => void;
}
/** Where a ball is every `EVERY` seconds, until it lands. */
export type Places = readonly { x: number; y: number; z: number }[];
type XZ = readonly { x: number; z: number }[];
export interface Venue {
  /** What `g.claims` calls the place: one thing at a time happens there. */
  place: string;
  d: Diamond;
  /** Height of the field without the pitcher's hill. */
  flat: (x: number, z: number) => number;
  /** Metres between the bases and to the pitcher; exit speed of a perfect swing in mph. */
  base: number; mound: number; speed: number;
  /** Metres to the wall or the line straight ahead, and all of it as places ahead of the plate and to the right. */
  wall: number; outline: () => [number, number][];
  modes: Mode[]; ask: string;
  /** The picture behind the title of a game, if it is another one than the field from above: eye and aim in metres ahead of the plate, to the right and up, and the lens; also for a screen held upright. */
  title?: (tall: boolean) => { eye: [number, number, number]; at: [number, number, number]; fov: number };
  /** Rules for a ball. Without a world they only know the field, for forecasts. */
  rules: (W: World | null) => Rules;
  /** Where a fielder can stand for a ball at x, z. */
  short: (x: number, z: number) => [number, number];
  /** A camera on the street for a ball on its way there, or null if there is no good place; and the name of that street. */
  corner?: (W: World, way: Places) => Shot | null; street?: (b: Ball) => string;
  /** Seconds and strength of what comes back when bat meets ball. */
  echo: readonly (readonly [number, number])[];
  /** What the radio says instead of its usual lines. */
  radio?: Partial<Record<Call, readonly string[]>>;
  /** Somebody has hit one out. */
  out?: (street: boolean, snow: boolean, where: string) => void;
  /** A round begins. */
  begin?: (mode: Mode, snow: boolean) => void;
  boards: { show: (v: View) => void; count: (feet: number | null) => void; homer: (feet: number, where: string, mph: number, up: number) => void; idle: () => void };
  /** Quiet people who watch. */
  crowd: { heat: number; readonly loud: number; groan: (l: number) => void; react: (as: 'cheer' | 'clap', seconds: number, share?: number) => void; fans: XZ };
  /** A full house, if there is one. */
  stands: { open: (few: boolean, taken: XZ) => void; close: () => void; rise: (level: number, seconds: number) => void; toward: (x: number, z: number, strength: number, radius?: number) => void };
  /** Two who run after balls on the street. */
  hawks: { come: (x: number, z: number, eye: { x: number; z: number }, seconds: number) => void; go: () => void };
  /** The screen in front of the coach. */
  screen: (on: boolean) => void;
}
const nothing = () => {};
/** For places without a board, without seats, without a street behind the wall. */
export const BARE: Pick<Venue, 'boards' | 'stands' | 'hawks'> = { boards: { show: nothing, count: nothing, homer: nothing, idle: nothing }, stands: { open: nothing, close: nothing, rise: nothing, toward: nothing }, hawks: { come: nothing, go: nothing } };
