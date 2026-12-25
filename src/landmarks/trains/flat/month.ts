import type * as THREE from 'three';
import type { Voice } from '../../../core/murmur';
import type { Game } from '../../../game/game';
import type { People, Person } from '../../../render/people';
import type { Pose } from '../line';
import type { Trip } from '../ride';
import type { Fleet, Train } from '../fleet';
import type { Bulb } from './deck';

/** Set by flatcar.ts: the platform hears the bell, and that it has stopped. */
export const ringing: { heard: ((on: boolean, dt: number) => void) | null } = { heard: null };
/** What a month gets told in every frame. All places are in the frame of the car: x ahead, z to the right, y from the rails up (the planks are at FLOOR). */
export interface Scene {
  g: Game; fleet: Fleet;
  tr: Train;
  /** Where the car is, and the matrix that takes its frame into the world. */
  q: Pose; m: THREE.Matrix4;
  /** How hard it is thrown to the right in a curve, m/s² smoothed over 0.4 s: 1.8 at most. And how it speeds up, positive, or brakes. */
  curve: number; push: number;
  /** Id of the stop where it stands, or null; of the last one it has left, and of the next one, or ''. Seconds since it left, and until it stands. */
  halt: string | null; last: string; next: string; since: number; until: number;
  /** Seconds since it came to a stand, or -1; and since it left the last stop of all, below 0 before. */
  stood: number; gone: number;
  /** The ride of the player if they are on this car, and where they are in its frame, also when they stand on a platform beside it. */
  trip: Trip | null; me: { x: number; y: number; z: number };
  /** 0 all lamps on, 1 all out: at the last stop. */
  out: number;
  /** Put the player on a seat of the month, or on their feet with -1. */
  sit(seat: number): void;
}

/** What rides on the car in one month. Only the one of now exists. What depends on time follows from the train and not from memory: it is taken down when the train is far away, and put up again. */
export interface Month {
  /** 1 to 12, and its line in the news. */
  id: number;
  /** Everything it draws in the frame of the car, and what is placed in the world: people, and what they wear. */
  root: THREE.Object3D; world: THREE.Object3D;
  /** More lamps, and the five colours of the strings. */
  bulbs?: Bulb[]; /** How loud wheels and wind are, 1 if left out. */ noise?: number; tones: readonly number[]; wave?: number;
  /** An opening in the planks. */
  hole?: readonly [number, number, number];
  /** The colour of the light on the planks and on the houses. */
  light: number;
  free(x: number, z: number): boolean;
  seats: readonly (readonly [number, number, number, number])[];
  sits?: string;
  /** The direction keys belong to something else on a seat: only Space gets up. */
  holds?: boolean;
  does(s: Scene): { label: string; act: () => void } | null;
  update(dt: number, s: Scene): void;
  /** The player: a pose of their own, or things to do after their steps. */
  pose?(dt: number, s: Scene): boolean;
  step?(dt: number, s: Scene): void;
  seated?(seat: number, s: Scene): void;
  /** The player has got off. */
  left?(s: Scene, halt: string, last: boolean): void;
  /** How things stand, for the suites. */
  peek?(): Record<string, unknown>;
  dispose(): void;
}

/** Puts somebody on the car. `turn` is how far they face to the left from the way it goes, `up` metres above the planks. */
export function place(p: Person, s: Scene, x: number, z: number, turn: number, up = 0) {
  const { q } = s, c = Math.cos(q.a), n = Math.sin(q.a);
  p.x = q.x + x * c + z * n; p.z = q.z - x * n + z * c; p.y = q.y + 1.1 + up + Math.sin(q.p) * x; p.yaw = q.a + turn - Math.PI / 2;
}
export type { People, Voice };
