// Visitors of the zoo: two by two or alone, children never alone; they stop at the animals, point, take pictures and talk; newspapers over the head in the rain. Nobody jumps, and nobody walks into the player.
import { WALKS } from '../../src/landmarks/zoo/walks';
import { boot, dice, pause, suite } from './boot.mjs';

Math.random = dice(11);
const t = suite('guests'), s = await boot({ settings: { life: 2 } }), { player: P, game: g } = s, G = g.zoo.guests, dt = 1 / 30, c = g.stage.conditions;
await s.go(1330, 60); for (let i = 0; i < 40; i++) { s.frame(dt); await pause(5); }
// Beside a cage, where there is something to stop for: the point of the walks with the most of them around that have an animal in sight.
const points = WALKS.flat(), seen = () => { const l = points.filter(([x, z]) => G.sights(x, z)), n = (p) => l.filter((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 45).length; return l.sort((p, q) => n(q) - n(p))[0]; };
let spot = null; for (let i = 0; i < 600 && !(i > 60 && (spot = seen())); i++) { s.frame(dt); await pause(5); }
await s.go(...spot); for (let i = 0; i < 60; i++) { s.frame(dt); await pause(5); } spot = seen() ?? spot; P.x = spot[0]; P.z = spot[1]; for (const o of [...G.all]) G.leave(o);
let most = 0, alone = 0, stops = 0, jump = 0, pairs = 0, apart = 0, chats = 0, kids = 0; const acts = new Set(), was = new Map();
const look = () => {
  most = Math.max(most, G.all.length);
  for (const o of G.all) {
    const q = o.q, l = was.get(q); if (l) { const d = Math.hypot(q.x - l.x, q.z - l.z); if (d > 0.14) jump = Math.max(jump, d); if (o.wait && !l.wait) stops++; } was.set(q, { x: q.x, z: q.z, wait: o.wait });
    if (o.kid) { kids++; if (!o.mate || !G.all.includes(o.mate)) alone++; }
    if (o.mate && !o.boss) { pairs++; const d = Math.hypot(q.x - o.mate.q.x, q.z - o.mate.q.z); if (d > 2.2) apart++; if (o.act && o.mate.act && o.long > 8 && o.long === o.mate.long) chats++; }
    if (q.over) acts.add(q.over);
  }
};
// About one visit in four brings a child. If none has been watched for half a minute by then, everybody goes home and others come.
for (let i = 0; i < 150 / dt || (kids < 30 / dt && i < 1800 / dt); i++) {
  s.frame(dt); look(); if (i % 20 === 0) await pause(1);
  if (i > 150 / dt && i % Math.round(60 / dt) === 0 && !G.all.some((o) => o.kid)) { for (const o of [...G.all]) G.leave(o); was.clear(); }
}
t.ok(most > 3 && most <= 8, `up to ${most} visitors, never more than eight`);
t.ok(pairs > 100 && apart / pairs < 0.05, `who comes together stays together: ${apart} of ${pairs} pictures apart`);
t.ok(kids >= 30 / dt && !alone, `children are never alone (${alone} of ${kids})`);
t.ok(stops >= 1 && acts.size >= 4, `they stop ${stops} times and do ${acts.size} things with their hands`);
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
t.done();
