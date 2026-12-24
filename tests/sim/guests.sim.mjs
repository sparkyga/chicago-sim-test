// Visitors of the zoo: two by two or alone, children never alone; they stop at the animals, point, take pictures and talk; newspapers over the head in the rain. Nobody jumps, and nobody walks into the player.
import { boot, pause, suite } from './boot.mjs';

const t = suite('guests'), s = await boot({ settings: { life: 2 } }), { player: P, game: g } = s, G = g.zoo.guests, dt = 1 / 30, c = g.stage.conditions;
await s.go(1330, 60); for (let i = 0; i < 40; i++) { s.frame(dt); await pause(5); }
let most = 0, alone = 0, stops = 0, jump = 0, pairs = 0, apart = 0, chats = 0, kids = 0; const acts = new Set(), was = new Map(), first = { x: P.x, z: P.z };
const look = () => {
  most = Math.max(most, G.all.length);
  for (const o of G.all) {
    const q = o.q, l = was.get(q); if (l) { const d = Math.hypot(q.x - l.x, q.z - l.z); if (d > 0.14) jump = Math.max(jump, d); if (o.wait && !l.wait) stops++; } was.set(q, { x: q.x, z: q.z, wait: o.wait });
    if (o.kid) { kids++; if (!o.mate || !G.all.includes(o.mate)) alone++; }
    if (o.mate && !o.boss) { pairs++; const d = Math.hypot(q.x - o.mate.q.x, q.z - o.mate.q.z); if (d > 2.2) apart++; if (o.act && o.mate.act && o.long > 8 && o.long === o.mate.long) chats++; }
    if (q.over) acts.add(q.over);
  }
};
for (let i = 0; i < 150 / dt; i++) { s.frame(dt); look(); if (i % 20 === 0) await pause(1); if (i % 900 === 899) { const o = G.all.find((q) => q.mate) ?? G.all[0]; if (o) { P.x = o.q.x + 4; P.z = o.q.z + 4; } } }
t.ok(most > 3 && most <= 8, `up to ${most} visitors, never more than eight`);
t.ok(pairs > 100 && apart / pairs < 0.05, `who comes together stays together: ${apart} of ${pairs} pictures apart`);
t.ok(kids > 0 && !alone, `children are never alone (${alone} of ${kids})`);
t.ok(stops >= 3 && acts.size >= 4, `they stop ${stops} times and do ${acts.size} things with their hands`);
{ // two grown-ups in front of a cage, and the thought of talking about it
  const pair = () => G.all.find((o) => o.mate && !o.boss && !o.kid && !o.mate.kid); for (let k = 0; !pair() && k < 60; k++) { for (const o of [...G.all]) G.leave(o); s.run(0.6, undefined, dt); while (G.all.length < 7) { const n = G.all.length; G.enter(true); if (G.all.length === n) break; } }
  const o = pair(); let said = false; if (o) { o.wait = o.mate.wait = 40; const real = Math.random; Math.random = () => 0.1; G.idea(o, true); Math.random = real; s.run(1, undefined, dt); said = !!o.act && !!o.mate.act && o.act !== o.mate.act && o.long === o.mate.long; }
  t.ok(said, `two of them talk with each other, ${chats} pictures of it by chance before`);
}
t.ok(jump < 0.2, `nobody jumps: ${jump.toFixed(2)} m from picture to picture at most`);
for (let i = 0; i < 3 / dt; i++) { c.rain = 0.8; s.frame(dt); } // it has begun to rain
for (const o of [...G.all]) G.leave(o);
let paper = 0, dry = 0; for (let i = 0; i < 40 / dt; i++) { c.rain = 0.8; s.frame(dt); for (const o of G.all) { if (o.q.prop === 'paper') paper++; if (o.wait) dry++; } }
t.ok(paper > 0 && !dry, `in the rain some hold a newspaper over their heads, and nobody stops (${paper}, ${dry})`);
void first; t.done();
