// Every tennis and pickleball net in the city: whoever asks for a game gets one, from both ends, a rally gets going, and afterwards everything is as it was.
import { boot, dice, pause, suite } from './boot.mjs';
import { Keys } from './rackets.mjs';

const t = suite('nets'), s = await boot({ radius: 160 }), { game: g, player: P, world: W } = s, rnd = dice(Number(process.env.SIM_SEED ?? 7));
/** The answers of the last question at a net. */
let asked = null; { const ask = g.ask.bind(g); g.ask = (who, line, options, leave) => { asked = options; return ask(who, line, options, leave); }; }
/** Some courts are on roofs, so everything happens at the height of the paving. */
let high = 0, ends = 0, far = 0;
const stand = (x, z) => { P.x = x; P.z = z; P.y = W.floor(x, z, high + 1).y; P.eyeY = P.y + 1.66; P.vx = P.vy = P.vz = 0; };
const free = (x, z) => { const y = W.floor(x, z, high + 1).y, r = W.collision.resolve(x, z, y, y + 1.8, 0.34, 0.5); return !r.hx && !r.hz; };
const nets = { tennis: 0, pickle: 0 }, away = [], slow = [], lost = [], left = [], list = (a) => (a.length ? `: ${a.slice(0, 12).join('; ')}${a.length > 12 ? ` and ${a.length - 12} more` : ''}` : '');

for (const q of g.sites.list.filter((o) => o.id.startsWith('courts:')).sort((a, b) => Math.floor(a.x / 700) - Math.floor(b.x / 700) || a.z - b.z)) {
  if (!W.inPlay(q.x, q.z)) { if (Math.hypot(q.x - 1150.3, q.z - 2207.9) < 30) far += 6; continue; } // seen from inside the map, but out of reach
  await s.put(q.x, q.z, 0);
  for (const m of g.sites.live.get(q.id)?.root.children ?? []) {
    const { court: Y, tennis: T } = m.userData;
    if (!Y || !T) continue;
    for (const p of Y.pairs) p.on = false; // the pairs that play here have gone home
    nets[Y.kind] += Y.courts.length;
    for (const c of Y.courts) for (const side of [1, -1]) {
      ends++; high = c.y(0, 0);
      const name = `${q.id}, ${Y.kind} court ${c.id}, ${side > 0 ? 'one' : 'the other'} side`;
      stand(...c.world(1.2 * side, c.side * (c.w + 0.3))); s.run(0.3); asked = null; s.tap('KeyE'); await pause(1); s.run(0.04);
      if (asked) { s.tap(`Digit${asked.indexOf('Just hitting') + 1}`); await pause(1); s.run(0.04); }
      if (T.frame?.court !== c) { away.push(name); s.tap('Backspace'); continue; }
      // Somebody with an ordinary eye, at the keys.
      const key = new Keys(s, 'ordinary', rnd), r = T.rally; let best = 0, first = 0;
      s.run(70, (time) => { if (!first && r.phase !== 'ready') first = time; best = Math.max(best, r.n); if (best >= 5) return true; key.frame(T, 1 / 30); return false; }, 1 / 30);
      key.clear();
      if (first > 6) slow.push(`${name}: ${first.toFixed(1)} s`);
      if (best < 5) lost.push(`${name}: ${best}`);
      s.tap('KeyE'); s.run(0.2);
      if (g.act || !free(P.x, P.z)) left.push(`${name}: the player at (${P.x.toFixed(1)}, ${P.z.toFixed(1)})`);
    }
  }
}
t.ok(!away.length && !slow.length && !lost.length && nets.pickle + far === 41, `a rally gets going from ${ends} ends of ${nets.tennis} tennis and ${nets.pickle} pickleball courts, ${far} more lie beyond the edge of the map${list([...away, ...slow, ...lost])}`);
t.ok(!left.length, `and everything is put back${list(left)}`);
t.done();
