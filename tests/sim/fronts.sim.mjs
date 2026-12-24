// Jumping to a place from the map ends in front of it: on open ground, facing the front with nothing in the way, and it counts as found.
import { boot, suite } from './boot.mjs';
import { PLACES } from '../../src/game/places';
import { front, FRONTS } from '../../src/landmarks/exteriors/fronts';

const t = suite('fronts'), s = await boot({ settings: { life: 0 } }), { game, player: P, world: W } = s;
const ids = Object.keys(FRONTS), by = new Map(PLACES.map((p) => [p.id, p])), H = { gone: [], off: [], blind: [], unseen: [], trunk: [], shut: [], way: [] };
for (const id of ids.filter((i) => by.has(i)).sort((a, b) => Math.floor(FRONTS[a][0] / 700) - Math.floor(FRONTS[b][0] / 700) || FRONTS[a][1] - FRONTS[b][1])) {
  const f = FRONTS[id], p = by.get(id);
  if (!(await s.go(f[0], f[1], { face: [f[2], f[3]] }))) { H.gone.push(id); continue; }
  s.store.data.places = s.store.data.places.filter((q) => q !== id); // neighbours may have counted it on their way
  game.explore.reset(); s.run(0.6);
  const d = Math.hypot(P.x - f[0], P.z - f[1]);
  if (d > 1.6 || s.garage.riding) H.off.push(`${id} by ${d.toFixed(1)} m`);
  if (!s.store.data.places.includes(id)) H.unseen.push(id);
  // The first five metres towards the front have to be clear at eye height, of walls, cars, poles and trunks.
  const l = Math.hypot(f[2] - P.x, f[3] - P.z), y = P.y + 1.6, shut = (x, z) => { const q = W.collision.resolve(x, z, y - 0.15, y + 0.15, 0.1, 0); return Math.hypot(q.x - x, q.z - z) > 0.001; };
  for (let q = 0.6; q < Math.min(5, l - 1.5); q += 0.2) if (shut(P.x + ((f[2] - P.x) * q) / l, P.z + ((f[3] - P.z) * q) / l)) { H.blind.push(`${id} after ${q.toFixed(1)} m`); break; }
  // Who sees themselves from behind has no trunk between the lens and the back.
  const bx = Math.sin(P.yaw), bz = Math.cos(P.yaw), stem = W.collision.columns(P.x + bx * 2, P.z + bz * 2, 2.5).find((c) => { const along = (c.x - P.x) * bx + (c.z - P.z) * bz, side = Math.abs((c.x - P.x) * bz - (c.z - P.z) * bx); return c.y1 - P.y > 1.8 && along > 0.7 && along < 3.9 && side < c.r + 0.05; });
  if (stem) H.trunk.push(`${id} ${Math.hypot(stem.x - P.x, stem.z - P.z).toFixed(1)} m behind`);
  // Some way leads on.
  const home = [P.x, P.z, P.y];
  let best = 0;
  for (let i = 0; i < 8 && best < 6; i++) { [P.x, P.z, P.y] = home; P.vx = P.vy = P.vz = 0; P.yaw = (i * Math.PI) / 4; s.hold('KeyW', 2.2); best = Math.max(best, Math.hypot(P.x - home[0], P.z - home[1])); }
  if (best < 6) H.shut.push(`${id} gets ${best.toFixed(1)} m`);
  // A waypoint set on the pin is reached at the front.
  [P.x, P.z, P.y] = home; game.waypoint = { x: p.x, z: p.z, label: p.n, place: id };
  const w = front(game.waypoint), e = Math.hypot(w.x - P.x, w.z - P.z);
  if (e > 14) { P.x += ((w.x - P.x) * (e - 13)) / e; P.z += ((w.z - P.z) * (e - 13)) / e; }
  s.frame(); if (game.waypoint) H.way.push(id);
  game.waypoint = null;
}
const L = (a) => (a.length ? `: ${a.join('; ')}` : '');
console.log(`     ${ids.length} fronts`);
t.ok(ids.every((i) => by.has(i)), `every front belongs to a place${L(ids.filter((i) => !by.has(i)))}`);
const twice = game.sites.list.map((q) => q.id).filter((id, i, a) => a.indexOf(id) !== i);
t.ok(!twice.length, `every place that is built has a name of its own, or two of them would take turns${L(twice)}`);
t.ok(!H.gone.length && !H.off.length, `jumps end where they should${L([...H.gone, ...H.off])}`);
t.ok(!H.unseen.length, `arriving counts as finding the place${L(H.unseen)}`);
t.ok(!H.blind.length, `nothing stands right before the player${L(H.blind)}`);
t.ok(!H.trunk.length, `no trunk stands between the lens and the player${L(H.trunk)}`);
t.ok(!H.shut.length, `every arrival can be walked away from${L(H.shut)}`);
t.ok(!H.way.length, `waypoints are reached at the front${L(H.way)}`);
t.done();
