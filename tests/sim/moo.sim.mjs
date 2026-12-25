// The dairy barn of the zoo farm at night, where they talk as long as nobody looks. Ruth's game is in farm.sim.mjs. Played with keys, as a player does.
import { boot, dice, pause, suite } from './boot.mjs';
import { barns } from '../../src/landmarks/moo';
import { DAIRY, DOOR, FLOOR, SEAT } from '../../src/landmarks/moo/plan';
import { AGAIN, BETWEEN, END, ENOUGH, EVE, FIRST, KNOWN, NIGHT, TALKS } from '../../src/landmarks/moo/talk';
import { SIGHTS } from '../../src/landmarks/moo/stage';

const t = suite('moo'), some = (l) => (l.length ? `: ${l.slice(0, 6).join('; ')}${l.length > 6 ? ` and ${l.length - 6} more` : ''}` : ''), rnd = dice(7), HOME = [-1880, -640];
let s = await boot({ radius: 200, time: '2026-07-10T14:00:00-05:00', save: { xp: 5000, counts: { old: 3 } } }), { game: G, player: P, store, conditions } = s, D = store.data, M = barns.at(-1);
const label = () => G.prompts.current?.label ?? '';

const stand = async (x, z, dx = 0, dz = -1) => { const [X, , Z] = DAIRY.world(x, 0, z); await s.put(X, Z, DAIRY.yaw(dx, dz), FLOOR + 0.4); s.run(0.3); }, NIGHT_ = new Date('2026-07-10T23:00:00-05:00'), shut = (on) => { s.input.set('Space', on); s.frame(); }, inBarn = async () => { await stand(0.2, DOOR.z + 1.4); const l = label(); s.tap('KeyE'); s.run(1.4); s.hold(['KeyW'], 0.1); await stand(-0.4, 2.7); const k = label(); s.tap('KeyE'); s.run(0.1); return [l, k]; };
conditions.time = new Date('2026-07-10T14:00:00-05:00'); await stand(2.4, DOOR.z + 1.2); for (let i = 0; i < 600 && !M.stage; i++) { s.frame(); await pause(); } s.run(1.2);
t.ok(label() === 'Read the note' && !M.stage.root.visible, `by day there is a note: "${label()}"`);
{ await stand(0, DOOR.z + 1.5); s.hold(['KeyW'], 2); const [, , z] = DAIRY.local(P.x, 0, P.z); t.ok(z < DOOR.z - 1, 'and the door is open'); await stand(1.0, -2.0); }
conditions.time = NIGHT_; await stand(0, DOOR.z + 2); s.run(1.5); { s.hold(['KeyW'], 2); const [, , z] = DAIRY.local(P.x, 0, P.z); t.ok(z > DOOR.z, 'at eleven at night it stops people'); }
{ const zone = G.sites.live.get('zoo-farm').zone, gone = zone.animals.filter((q) => q.a.called).map((q) => q.kind).sort().join(); t.ok(gone === 'cow,goat,pig,pony' && M.stage.root.visible, `four of the farm are not in their pens: ${gone}`); }
{ const [a, b] = await inBarn(); t.ok(a === 'Slide the door open' && b === 'Sit down' && G.act?.title === 'On a bale', `"${a}", "${b}"`); s.run(2.6); t.ok(M.stage.now === 'row' && (M.log.at(-1)?.say === 'Moo.' || s.said.includes('The pig: Moo.')), 'they stand in a row, and the pig says moo'); }
{
  const x0 = D.xp; M.log.length = 0; shut(true); let sec = 0, end = 0, hum = 0; for (; sec < 230 && !(end && hum && !M.humming); sec += 1 / 30) { s.frame(1 / 30); if (M.log.at(-1)?.say === 'But then we have to stop.') end ||= sec; if (M.humming > 0) hum ||= sec; }
  const said = M.log.map((l) => l.say), want = [FIRST, TALKS[0].steps(), TALKS[1].steps({ shirt: 'red shirt' }), TALKS[2].steps(), END({ shirt: 'red shirt' })].flat().filter((q) => q.say).map((q) => q.say); let i = 0; for (const l of said) if (l === want[i]) i++;
  t.ok(i === want.length, `with the eyes shut one hears everything in its order, ${i} of ${want.length} lines${i < want.length ? `, but not "${want[i]}"` : ''}`); t.ok(end > 60 && end < 150 && hum > end && sec - hum > 36 && sec - hum < 44, `the cow speaks after ${end.toFixed(0)} s, then they hum for ${(sec - hum).toFixed(0)}`);
  t.ok(!G.quests.has('moo'), 'nothing is announced behind closed eyes'); shut(false); s.run(4); t.ok(G.quests.has('moo') && D.xp - x0 >= 200 && M.stage.now === 'row', `then it is over: ${D.xp - x0} XP`);
}
{
  // Two hundred ways of blinking.
  const wrong = [], seen = new Set(); let cut = 0;
  for (let i = 0; i < 200; i++) { shut(true); s.run(rnd() ** 2 * 26 + 0.02, null, 1 / 30); const n = M.log.length; shut(false); seen.add(M.stage.now); s.run(rnd() * 5, null, 1 / 30); if (!G.act) { wrong.push(`${i}: thrown out`); break; } if (M.log.length > n + 2) wrong.push(`${i}: they talk while one looks`); }
  s.run(20, null, 1 / 30); cut = M.log.filter((l) => l.cut).length; t.ok(!wrong.length && M.stage.now === 'row' && M.lid === 0, `200 times shut and open again, for a blink or for half a minute: in the end they stand in a row${some(wrong)}`);
  t.ok(SIGHTS.every((q) => seen.has(q)), `seen: ${[...seen].join(', ')}`); t.ok(cut > 12, `${cut} sentences broken off in the middle`);
}
s.tap('KeyE'); s.run(0.2); t.ok(!G.act && G.claims.by('farm') === null && !document.body.classList.contains('onbale') && Math.abs(P.y - FLOOR) < 0.1, 'E gets one up');
{
  const hear = async (time, sec) => { conditions.time = new Date(time); s.run(1); await stand(-0.4, 2.7); s.tap('KeyE'); s.run(0.2); M.log.length = 0; shut(true); s.run(sec, null, 1 / 30); const l = M.log.map((q) => q.say); shut(false); s.run(3); s.tap('KeyE'); s.run(0.2); return l; };
  await inBarn(); s.tap('KeyE'); s.run(0.2); const known = await hear('2026-07-11T00:30:00-05:00', 12); t.ok(known[0] === 'It is you again.', `the next time: "${known[0]}"`);
  const eve = await hear('2026-12-24T23:58:00-06:00', 14), next = await hear('2026-12-26T00:10:00-06:00', 9); t.ok(eve[0] === 'Merry Christmas.' && eve[1] === 'We are not supposed to say that either.' && !next.includes('Merry Christmas.'), `on December 24: "${eve[0]}", and not on the 26th`);
}
{
  const wrong = []; for (const way of ['teleport', 'menu', 'act']) { conditions.time = NIGHT_; await inBarn(); if (!G.act) { wrong.push(`${way}: no seat`); continue; } shut(true); s.run(6); if (way === 'teleport') { G.goTo(...HOME); await s.go(...HOME); } else if (way === 'menu') { s.input.active = false; s.input.clear(); s.run(2); s.input.active = true; s.run(2); if (M.shut || M.lid > 0) wrong.push('blind after the menu'); s.tap('KeyE'); } else G.leaveAct(); s.input.set('Space', false); s.run(0.3); if (G.act || M.on || document.body.classList.contains('onbale')) wrong.push(way); }
  t.ok(!wrong.length, `a teleport, the menu and another act get one out${some(wrong)}`);
}
{
  conditions.time = new Date('2026-07-10T14:00:00-05:00'); await s.go(1376.4, 317.4); s.run(2); const zone = G.sites.live.get('zoo-farm').zone, back = zone.animals.every((q) => !q.a.called && !q.a.away); s.said.length = 0; const m = zone.meetings.find((q) => q.kinds[0] === 'pig'); zone.greet(m, 'pig'); s.run(0.2); t.ok(back && s.said.some((l) => l === 'The pig: Moo.'), `in the morning all are back, and the pig says "${s.said[0]}"`);
  // A nap is not a night: whoever is greeted by day wakes up and answers, at night it sleeps on.
  const pigs = zone.animals.filter((q) => q.kind === 'pig'), told = []; for (const q of pigs) q.a.pick('side', 60); s.run(9); const flat = pigs.every((q) => q.a.asleep && q.a.rig.q.flat); s.said.length = 0; zone.greet(m, 'pig'); s.run(2.2); const up = pigs.filter((q) => !q.a.asleep), P1 = up[0]?.a.rig, lid = P1 && !P1.rests && Math.abs(P1.q.flat) < 0.3;
  for (const act of ['side', 'curl', 'sleep']) for (const q of zone.animals) { const E = G.sites.live.get('zoo-farm') && q.a, env = { x: 0, y: 0, z: 0, still: 0, near: () => 0, few: false }; E.pick(act, 60); E.hello = -1; E.greet({ ...env, night: false }, true); if (E.asleep) told.push(`${q.kind} sleeps on by day`); E.pick(act, 60); E.hello = -1; E.greet({ ...env, night: true }, true); if (!E.asleep) told.push(`${q.kind} is woken at night`); E.pick('stand', 2); E.hello = -1; }
  t.ok(flat && up.length === 1 && lid && s.said.includes('The pig: Moo.') && !told.length, `a pig that naps on its side wakes when it is greeted, lifts its head and says "${s.said[0]}"; at night nobody of the farm wakes${some(told)}`);
}
{
  // It strikes ten while somebody is in there, wherever that is: they can walk out.
  const wrong = []; for (const [x, z] of [[-1.4, 2.3], [-1.4, -3.4], [-6, -5.1], [0, DOOR.z], [-0.5, 5]]) { conditions.time = new Date('2026-07-10T21:59:00-05:00'); s.run(1.6); await stand(x, z); conditions.time = NIGHT_; s.run(1.6); await pause(); const [a, , b] = DAIRY.local(P.x, 0, P.z); P.x += (DAIRY.world(0, 0, b)[0] - P.x); P.yaw = DAIRY.yaw(0, 1); s.hold(['KeyW'], 5); const [, , c] = DAIRY.local(P.x, 0, P.z); if (c < DOOR.z + 0.5) wrong.push(`from ${x}, ${z} (then ${a.toFixed(1)}, ${b.toFixed(1)}) only to ${c.toFixed(1)}`); }
  t.ok(!wrong.length, `whoever is inside at ten gets out again${some(wrong)}`);
}
{
  // Nothing anybody says is too long to read or to be funny, and no two talks are the same.
  const g = { shirt: 'red shirt', hers: '41,230', beaten: false }, all = [FIRST, AGAIN, KNOWN, NIGHT, EVE, END(g), ...BETWEEN, ...TALKS.map((q) => q.steps(g))].flat().filter((q) => q.say).map((q) => q.say), long = all.filter((l) => l.length > 72); t.ok(!long.length && TALKS.length >= 9 && ENOUGH === 3, `${all.length} lines, none longer than two short sentences${some(long)}`);
}
t.done();
