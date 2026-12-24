import type { Input } from '../core/input';

/** Thumb-stick feel for driving: a dead zone, then a quick rise, so a tilted thumb does not cost speed. */
export const steer = (v: number, dead: number) => (Math.abs(v) < dead ? 0 : Math.sign(v) * Math.min(1, ((Math.abs(v) - dead) / (1 - dead)) * 1.35));

/** Throttle, rudder to the right, and the key for sliding and hopping, for whoever is at the wheel of a boat. On foot, going diagonally is no faster than
 *  going straight; here the throttle stays open in a turn. A thumb or a stick gives gas by how far it is pushed, whatever the direction, and
 *  backs up when it points down. On a controller the right trigger is a throttle, too, and the left one brakes. */
export function helm(input: Input): [number, number, boolean] {
  const on = (...k: string[]) => (input.held(...k) ? 1 : 0), [tx, ty] = input.stick, [px, py] = input.active ? input.sticks : [0, 0], rt = input.padded && input.active ? input.trigger(7) : 0, lt = input.padded && input.active ? input.trigger(6) : 0;
  let f = on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown'), r = on('KeyD') - on('KeyA'), space = input.held('Space');
  for (const [x, y] of [[tx, ty], [px, py]]) { const m = Math.hypot(x, y); if (m < 0.12 || !input.active) continue; r += steer(x, 0.12); if (!(rt || lt)) f += y > -0.45 * m ? Math.min(1, m * 1.3) : -Math.min(1, m * 1.2); }
  if (rt || lt) { f += rt > 0.04 ? Math.min(1, rt * 1.1) : lt > 0.04 ? -lt : 0; space = input.trigger(0) > 0.4; }
  const lim = (v: number) => Math.max(-1, Math.min(1, v));
  return [lim(f), lim(r), space];
}
