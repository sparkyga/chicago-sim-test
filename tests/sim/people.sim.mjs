// Everyone who can be talked to stands on solid ground and can be reached.
import { boot, suite } from './boot.mjs';

const t = suite('people'), s = await boot(), { game, player: P, world: W } = s, all = [...game.locals.list], air = [], deaf = [], shut = [];
// Hours and conditions do not count here. But whoever has a condition, such as the floor of a lobby being there, turns up at the end of the journey and not in the middle of it.
let here = null;
for (const l of all) { l.hours = undefined; if (l.when) l.when = () => here === l; }
for (const l of all) {
  here = null;
  await s.put(l.x, l.z, 0, l.y === undefined ? undefined : l.y + 0.6);
  here = l;
  s.run(1.2);
  const q = game.locals.figure(l);
  if (!q) { deaf.push(`${l.name} does not turn up`); continue; }
  const f = W.floor(q.x, q.z, q.y + 0.3).y, over = l.mode === 'sit' ? 0.65 : 0.12;
  if (Math.abs(q.y - f) > over) air.push(`${l.name} is ${(q.y - f).toFixed(2)} m above the floor`);
  // Somewhere within reach the player can stand and is offered a talk.
  let ok = false;
  for (let r = 1; r < 2.3 && !ok; r += 0.4) for (let i = 0; i < 12 && !ok; i++) {
    const x = q.x + Math.cos(i * 0.5236) * r, z = q.z + Math.sin(i * 0.5236) * r, g = W.floor(x, z, q.y + 0.7);
    if (Math.abs(g.y - q.y) > 0.7 || W.collision.blocked(x, z, g.y + 0.3, g.y + 1.7)) continue;
    P.x = x; P.z = z; P.y = g.y; P.vx = P.vy = P.vz = 0; P.grounded = true;
    s.run(0.05);
    ok = game.prompts.current?.label.startsWith(`Talk to ${l.name}`) || game.prompts.list?.some?.((p) => p.label.startsWith(`Talk to ${l.name}`));
  }
  if (!ok) shut.push(l.name);
}
console.log(`     ${all.length} people: ${all.map((l) => l.name).join(', ')}`);
t.ok(all.length >= 1 && !deaf.length, `all ${all.length} turn up${deaf.length ? `: ${deaf.join('; ')}` : ''}`);
t.ok(!air.length, `nobody floats or sinks${air.length ? `: ${air.join('; ')}` : ''}`);
t.ok(!shut.length, `everyone can be talked to${shut.length ? `: not ${shut.join(', ')}` : ''}`);

// Talking gives XP once, and a little for each new line.
const l = all[0], before = s.store.data.xp;
here = null;
await s.put(l.x, l.z, 0, l.y === undefined ? undefined : l.y + 0.6);
here = l;
s.run(1.2);
const q = game.locals.figure(l);
for (let i = 0; i < 12; i++) { const x = q.x + Math.cos(i * 0.5236) * 1.4, z = q.z + Math.sin(i * 0.5236) * 1.4, g = W.floor(x, z, q.y + 0.7); if (W.collision.blocked(x, z, g.y + 0.3, g.y + 1.7)) continue; P.x = x; P.z = z; P.y = g.y; s.run(0.05); if (game.prompts.current?.label.startsWith('Talk')) break; }
s.tap('KeyE'); s.run(1);
t.ok(s.store.data.xp > before, `talking to ${l.name} gives XP (${s.store.data.xp - before})`);
t.done();
