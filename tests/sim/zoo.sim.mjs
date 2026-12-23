// Lincoln Park Zoo: every kind of animal on the carousel carries the player round, at the height of a carousel.
import { CAROUSEL } from '../../src/landmarks/zoo/carousel';
import { boot, suite } from './boot.mjs';

const t = suite('zoo'), s = await boot({ settings: { life: 0 } }), { game, player: P, world: W } = s, { x, z, y: deck } = CAROUSEL, seen = new Set(), wrong = [];
await s.put(x + 9, z);
/** Stand beside an animal nobody has ridden yet, or give null. */
const beside = () => {
  for (let r = 2; r < 9; r += 0.5) for (let a = 0; a < 6.283; a += 0.1) {
    P.x = x + Math.cos(a) * r; P.z = z + Math.sin(a) * r; P.y = W.floor(P.x, P.z, deck + 0.9).y; P.vx = P.vy = P.vz = 0; P.grounded = true;
    s.frame();
    const l = game.prompts.current?.label ?? '';
    if (l.startsWith('Ride the ') && !seen.has(l)) return l;
  }
  return null;
};
for (let l = beside(); l; l = beside()) {
  seen.add(l);
  s.tap('KeyE');
  const from = [P.x, P.z];
  let low = Infinity, high = -Infinity, far = 0;
  if (!game.act) { wrong.push(`${l}: nobody is mounted`); continue; }
  s.run(60, () => { if (!game.act) return true; low = Math.min(low, P.y - deck); high = Math.max(high, P.y - deck); far = Math.max(far, Math.hypot(P.x - from[0], P.z - from[1])); });
  if (game.act) { wrong.push(`${l}: the ride never ends`); break; }
  if (low < -1 || high > 3 || far < 4) wrong.push(`${l}: ${low.toFixed(1)} to ${high.toFixed(1)} m above the deck, ${far.toFixed(1)} m across`);
  s.run(1);
}
t.ok(seen.size === 9, `${seen.size} kinds of animals to ride: ${[...seen].map((l) => l.slice(9)).join(', ')}`);
t.ok(!wrong.length, `each of them goes once round and lets the player off${wrong.length ? `\n     ${wrong.join('\n     ')}` : ''}`);
t.done();
