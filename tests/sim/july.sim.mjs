// One car length of July: the way in, the whole evening, and every way to break it off.
import { boot, pause, suite } from './boot.mjs';
import { live } from '../../src/landmarks/july';

const t = suite('july'), WINTER = '2026-01-17T13:00:00-06:00';
const s = await boot({ radius: 160, time: WINTER, save: { tutorial: true, quests: { dibs: 1 } } }), { game: G, player: P } = s;
Object.assign(s.conditions, { snowCover: 0.9, cloud: 0.5 });
await s.put(-1044.5, -2707.1); s.run(1.5);
t.ok(G.prompts.current?.label === 'Sit down', `the chair offers a seat (${G.prompts.current?.label})`);
s.tap('KeyE'); s.run(0.2); t.ok(G.act?.title === 'A lawn chair', 'one sits');
const log = [], t0 = Date.now(); let n = s.said.length;
for (let i = 0; i < 175 && G.act; i++) { s.run(1, null, 1 / 30); await pause(); if (G.asking) s.tap('Digit1'); while (s.said.length > n) log.push(`${live.evening?.t.toFixed(0)} ${s.said[n++]}`); }
console.log(log.join('\n')); console.log(live.evening?.seen, live.evening?.t, Date.now() - t0);
t.ok(!G.act, 'it ends by itself'); t.ok(G.quests.has('july'), 'the quest is done');
t.done();
