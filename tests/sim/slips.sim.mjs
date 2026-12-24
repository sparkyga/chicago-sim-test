// A key that is taken away is not a key that is let go: a locked phone, a call or a menu in the middle of a throw does not throw.
import { boot, suite } from './boot.mjs';
import { Hold } from '../../src/landmarks/lawn/kit';

const t = suite('slips'), s = await boot({ settings: { life: 0 } }), { game, input: I, player: P, world: W } = s, act = () => game.act?.title ?? null;

// The one button of the lawn games.
{
  const kit = { g: { input: I }, broken: false }, h = new Hold(kit), play = (end) => { I.set('Space', true); const a = h.step(1 / 60); I.endFrame(); for (let i = 0; i < 30; i++) h.step(1 / 60); end(); const b = h.step(1 / 60); h.take(); I.set('Space', false); I.endFrame(); return `${a} ${b}`; };
  const r = [play(() => I.set('Space', false)), play(() => I.cancel('Space')), play(() => I.clear()), play(() => I.set('Space', false))];
  t.ok(r.join() === 'down up,down off,down off,down up', `letting go counts, losing the key does not (${r})`);
}
// Basketball.
await s.put(222, -168.7);
{
  const q = game.sites.list.filter((e) => e.id.startsWith('courts:')).sort((a, b) => Math.hypot(a.x - 222, a.z + 168.7) - Math.hypot(b.x - 222, b.z + 168.7))[0], part = (k) => { for (const m of game.sites.live.get(q.id)?.root.children ?? []) if (m.userData[k]) return m.userData[k]; return null; };
  const b = part('yard').balls[0], H = part('hoops');
  P.x = b.x - 0.6; P.z = b.z + 0.2; P.y = W.surface(P.x, P.z).y; s.run(0.2); s.tap('KeyE'); s.run(0.6);
  const court = act(), hold = (end) => { I.set('Space', true); s.run(0.45); const up = H.state; end(); s.run(0.25); return `${up} ${H.state}`; };
  const taken = hold(() => I.cancel('Space')); s.run(0.6);
  const shot = hold(() => I.set('Space', false));
  t.ok(court === 'Shooting hoops' && taken === 'load hands' && shot === 'load loose', `basketball: the ball stays in the hands, and flies when it is meant to (${court}; ${taken}; ${shot})`);
  s.tap('KeyE'); s.run(0.3);
}
// Fishing.
await s.put(1893.9, 214.5, -2.75); s.run(2.5); // at the edge: fishing is offered within 2.2 m of the water
const offered = game.prompts.current?.label; s.tap('KeyE'); s.run(1);
I.set('Space', true); s.run(0.5); I.cancel('Space'); s.run(0.2);
const keys = () => game.act?.keys.map((k) => k.label).join() ?? '', kept = keys();
I.set('Space', true); s.run(0.5); I.set('Space', false); s.run(3.5);
t.ok(offered === 'Fish here' && /^Cast/.test(kept) && /^Strike/.test(keys()), `fishing: the line is only cast when the button is let go (${kept}; ${keys()})`);
s.tap('KeyE'); s.run(0.5);
// The jetpack at the board that hands it out, with water in front of the player.
await s.put(1475.2, 271.6, -2.95); s.run(1.5);
const first = game.prompts.current?.label; s.tap('KeyE'); s.run(0.3); const on = s.garage.def?.id; s.run(1.5);
const then = game.prompts.current?.label ?? 'nothing'; s.tap('KeyE'); s.run(0.6);
t.ok(first === 'Put on the jetpack' && on === 'jetpack' && !s.garage.riding, `E at the board of the ring run puts the jetpack on, and the next one takes it off for good (offered: ${first}, then ${then}; ${act() ?? 'on foot'})`);
t.done();
