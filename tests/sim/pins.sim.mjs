// Every pin on the map: a teleport must end on open ground (or afloat), with room to walk away.
import { boot, suite } from './boot.mjs';
import { PLACES } from '../../src/game/places';
import { QUESTS } from '../../src/game/quests';

const t = suite('pins'), s = await boot(), { game, player: P, world: W } = s;
const pins = [...PLACES.map((p) => [p.n, p.x, p.z]), ...QUESTS.filter((q) => q.x !== undefined).map((q) => [`quest ${q.name}`, q.x, q.z])];
// In an order that keeps the map around: neighbors first.
pins.sort((a, b) => Math.floor(a[1] / 700) - Math.floor(b[1] / 700) || a[2] - b[2]);
const lost = [], buried = [], stuck = [], far = [], sites = new Set();
for (const [name, x, z] of pins) {
  const at = () => `${name} (${P.x.toFixed(0)}, ${P.z.toFixed(0)}, ${P.y.toFixed(1)})`;
  if (!(await s.go(x, z))) { lost.push(name); continue; }
  if (s.garage.riding) { s.run(0.5); if (!W.surface(P.x, P.z).water) far.push(`${at()} in a boat on land`); s.garage.forget(); continue; }
  s.run(0.4);
  for (const k of game.sites.live.keys()) sites.add(k);
  if (W.collision.blocked(P.x, P.z, P.y + 0.2, P.y + 1.7) || W.ceiling(P.x, P.z, P.y + 0.6) < P.y + 1.8) buried.push(at());
  if (Math.hypot(P.x - x, P.z - z) > 60) far.push(`${at()} from (${x}, ${z})`);
  // Try eight directions. One of them must lead away.
  const home = [P.x, P.z, P.y];
  let best = 0;
  for (let i = 0; i < 8 && best < 6; i++) { [P.x, P.z, P.y] = home; P.vx = P.vy = P.vz = 0; P.yaw = (i * Math.PI) / 4; s.hold('KeyW', 2.2); best = Math.max(best, Math.hypot(P.x - home[0], P.z - home[1])); }
  if (best < 6) stuck.push(`${at()} gets ${best.toFixed(1)} m`);
}
console.log(`     ${pins.length} pins, ${sites.size} hand-built sites on the way`);
t.ok(!lost.length, `every teleport lands${lost.length ? `: not ${lost.join('; ')}` : ''}`);
t.ok(!buried.length, `nobody lands inside or under something${buried.length ? `: ${buried.join('; ')}` : ''}`);
t.ok(!stuck.length, `every landing can be walked away from${stuck.length ? `: ${stuck.join('; ')}` : ''}`);
t.ok(!far.length, `every landing is close to its pin${far.length ? `: ${far.join('; ')}` : ''}`);
t.done();
