import { Sketch } from '../../anim/modes';
import type { Pose } from '../../anim/solve';
import type { Model } from '../models';
import { IDLE, type Vehicle } from '../vehicles';
import { Feel } from './feel';

/** How somebody rides a model that is not out in the world: for ghosts, pictures and tests. `o` is what they feel; without it they cruise straight ahead. Null when the model has nobody to say so. */
export function seated(m: Model, o: Partial<Feel> = {}, steps = 40, dt = 1 / 60): Pose | null {
  const c = m.craft;
  if (!c || m.air) return null;
  const f = Object.assign(new Feel(), { live: true, on: 9, v: 8, gas: 0.6, going: 9, still: 0, down: 9, t: 3 }, o), s = new Sketch(), v = { live: f.live, grounded: f.air === 0, yaw: 0, speed: f.v, throttle: 0.7, roll: f.roll, flight: null } as unknown as Vehicle;
  c.reset(f);
  for (let i = 0; i < steps; i++) { m.root.position.set(0, 0, 0); m.root.rotation.set(0, 0, 0); f.t += dt; c.move(f, dt, v, IDLE); c.sit(f, s, dt); }
  return s.p;
}
