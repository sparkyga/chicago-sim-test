// Shared by the suites about the edge of the map: points along its line, and a trip over it.
import { pause } from './boot.mjs';

/** `at(f, d)` is a point `d` metres outside the line, `f` of the way around, with the yaw that leads out. */
export function rim(W) {
  const p = W.play, sides = [];
  let all = 0;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const l = Math.hypot(p[i] - p[j], p[i + 1] - p[j + 1]); sides.push([p[j], p[j + 1], (p[i] - p[j]) / l, (p[i + 1] - p[j + 1]) / l, l]); all += l; }
  const at = (f, d) => { let r = f * all; for (const [x, z, ux, uz, l] of sides) { if (r < l) { const o = W.inPlay(x + ux * r + uz, z + uz * r - ux) ? -1 : 1; return [x + ux * r + uz * o * d, z + uz * r - ux * o * d, Math.atan2(-uz * o, ux * o)]; } r -= l; } return at(0, d); };
  return { at, all };
}

/** Go to a way out of the map, `back` metres inside, and wait until its road works stand. */
export async function visit(s, o, back = 12) {
  const { game } = s, i = game.border.stretches.findIndex((q) => q.list.includes(o));
  await s.go(o.x - o.side.nx * (back + 4), o.z - o.side.nz * (back + 4));
  for (let k = 0; k < 400 && !game.sites.live.has(`edge:${i}`); k++) { s.frame(); await pause(2); }
  return game.sites.live.has(`edge:${i}`);
}

/** Hold the keys down for `seconds` and see how far out it goes, whether it comes round, and whether anything odd happens on the way. */
export async function trip(s, keys, seconds) {
  const { game, player: P, world: W } = s, r = { most: -1e9, veil: false, home: false, jump: 0, d: 0 };
  let was = null;
  s.hold(keys, seconds, () => {
    const d = (r.d = W.past(P.x, P.z)[0]);
    r.most = Math.max(r.most, d);
    if (!game.settled) return (r.veil = true);
    if (was) r.jump = Math.max(r.jump, Math.hypot(P.x - was[0], P.z - was[1]));
    was = [P.x, P.z];
    return r.most > 12 && d < (game.garage.riding && game.garage.def.off.length > 4 ? 5 : -2) && (r.home = true); // one that backs up stops in the gap of the works
  });
  for (let i = 0; i < 4000 && !game.settled; i++) { s.frame(); await pause(); }
  r.d = W.past(P.x, P.z)[0];
  return r;
}
/** Is the player clear of every wall? */
export function clear({ player: P, world: W, garage: G }) { if (P.swimming || G.riding) return true; const q = W.collision.resolve(P.x, P.z, P.y, P.y + 1.8, 0.3, 0.55); return Math.hypot(q.x - P.x, q.z - P.z) < 0.12; }
