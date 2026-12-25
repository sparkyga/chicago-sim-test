// Batting practice at Wrigley Field as a player has it: with keys, at any frame rate and with any button. The derby and the nine at-bats are in derby.sim.mjs.
import { boot, suite } from './boot.mjs';
import { ballgame, gone, play, step, swing, until } from './bat.mjs';
import { MPH } from '../../src/landmarks/baseball/flight';
import { AIM, HOME, YAW_OUT, fromHome } from '../../src/landmarks/wrigley/plan';

const t = suite('atbat'), out = (mph) => [Math.sin(AIM) * mph * MPH, -Math.cos(AIM) * mph * MPH];
const s = await boot({ save: { best: { homer: 301 } } }), { game, player: P, store } = s;
s.conditions.wind = [0, 0];
await s.put(...fromHome(-1.4, 1.3), YAW_OUT);
s.run(0.6);
const B = ballgame(s).batting;

// The first time it begins at once, with an old save whose best stays until it is beaten.
s.said.length = 0;
t.ok(game.prompts.current?.label === 'Step up to the plate', 'at the plate one is asked to step up');
s.tap('KeyE');
t.ok(game.act?.title === 'Batting practice' && ['Space', 'KeyE', 'KeyW', 'KeyF', 'KeyV'].every((c) => game.act.keys.some((k) => k.code === c)) && !!game.avatar.root.children.find((o) => o.name === 'bat'), 'the bat is in the hands; Swing, Bat, Side, View and Leave are on the buttons');
s.conditions.wind = out(12);
{ let a = 91; B.rnd = B.plate.rnd = () => (a = (a * 16807) % 2147483647) / 2147483647; }
let r = play(s, B, [{}, { late: 0.03 }, { late: -0.04 }, null, { late: 0.2 }, { late: 0.005 }, { dy: -0.05 }, { late: 0.05 }, {}, { late: 0.02 }]);
t.ok(B.phase === 'over' && r.marks.length === 10 && r.marks[4] === 'miss' && r.marks[3] === 'take' && r.t.homers >= 2 && r.t.hits >= r.t.homers, `ten pitches: ${r.marks.join(' ')}`);
t.ok(s.said.filter((m) => /^(Wind|No wind)/.test(m)).length === 1 && /blows out at 12 mph/.test(s.said.join()) && s.said.some((m) => /ring closes/.test(m)), 'one line about the ring and one about the wind');
t.ok(store.data.best.homer === r.t.longest && r.t.longest > 380 && store.data.counts['rounds:homer'] === 1 && game.quests.has('homerun'), `the longest hit is kept (${store.data.best.homer} ft), the quest is done`);
const xp = store.data.xp, best = store.data.best.homer;
s.run(1); s.tap('Space'); s.run(0.2);
t.ok(B.phase !== 'over' && B.round.marks.length === 0, 'Space starts another round');
r = play(s, B, [{ late: 0.17 }]);
t.ok(store.data.xp === xp && r.score === 0 && store.data.best.homer === best, 'ten misses give nothing and take nothing');
s.run(1); s.tap('Digit2'); s.run(0.2);
t.ok(B.round?.mode === 'derby' && B.phase === 'title', '2 on the card begins a derby');
s.tap('KeyE'); t.ok(!gone(s).length && Math.hypot(P.x - HOME.x, P.z - HOME.z) < 1.6, `E puts everything away${gone(s).length ? `, but not ${gone(s)}` : ''}`);
s.run(0.5); { const x0 = P.x, z0 = P.z; s.hold('KeyW', 1); t.ok(Math.hypot(P.x - x0, P.z - z0) > 1, 'and one walks on'); }
s.conditions.wind = [0, 0];

// The bat goes where the keys say, and back. Keys, mouse and stick.
await step(s, 'practice', 3); s.run(1);
{ const m = () => B.plate.peek().mark, y0 = m().y; s.hold('KeyS', 0.6); const low = m().y; s.hold('KeyW', 0.6); const high = m().y; s.hold(['KeyD'], 0.6); const right = m().x; s.run(0.8); const back = m(); P.yaw -= 0.3; P.pitch += 0.2; s.run(0.4); const mouse = { ...m() }; s.run(1); const stays = m();
  t.ok(Math.abs(y0 - 0.8) < 0.02 && low < 0.52 && high > 1.08 && right > 0.25 && Math.hypot(back.x, back.y - 0.8) < 0.02, `the bat goes to ${low.toFixed(2)} and ${high.toFixed(2)} m and ${right.toFixed(2)} m to the side, and comes back`);
  t.ok(mouse.x > 0.1 && mouse.y > 0.85 && Math.hypot(stays.x - mouse.x, stays.y - mouse.y) < 0.02, `the mouse leaves it where it is (${mouse.x.toFixed(2)}, ${mouse.y.toFixed(2)})`); }
s.tap('KeyV'); s.run(0.3); t.ok(B.peek().first && store.data.camera.foot !== undefined, 'V looks through the batter\'s eyes'); s.tap('KeyV');
until(s, () => B.phase === 'ready' && B.plate.doing === 'wait', 12); s.tap('KeyF'); s.run(1.4); t.ok(store.data.counts['bat:left'] === 1 && B.plate.side === -1, 'F goes to the other side of the plate, and it is remembered'); s.tap('KeyE');
await step(s, 'practice', 3); t.ok(B.plate.side === -1, 'the next time as well'); store.data.counts['bat:left'] = 0; s.tap('KeyE');

// A swing at nothing takes the body with it, early or late, also while the round goes on to the next pitch; and the next pitch waits until one stands again.
{ await step(s, 'practice', 5); const seen = [], up = [];
  for (const o of [{ late: -0.2 }, { late: 0.17 }, { late: 0.2 }, { late: 0.01, dx: 0.3 }]) { swing(s, B, o); const P = B.plate, been = new Set(); until(s, () => (been.add(P.doing), P.pitch && !P.gone && P.t < 0.1), 12); seen.push(been.has('sit') ? 'sits' : been.has('knee') ? 'kneels' : been.has('stumble') ? 'stumbles' : been.has('reset') ? 'looks' : 'neither'); up.push(P.doing); }
  t.ok(seen.slice(0, 3).every((q, i) => (q === 'sits' || q === 'kneels') && q !== seen[i + 1]) && /stumbles|kneels|looks/.test(seen[3]) && up.every((q) => !['sit', 'stumble', 'knee'].includes(q)), `early, late, very late, beside it, and never the same twice in a row: ${seen.join(', ')}; at the next pitch: ${up.join(', ')}`); s.tap('KeyE'); }

// The same swings give the same round at any frame rate and with any button.
store.data.counts['rounds:homer'] = 9; // the same mix of pitches every time
{ const list = [{}, { late: 0.024, dy: 0.02 }, { late: -0.05, dy: 0.04 }, { late: 0.01, dy: -0.03 }, { dy: 0.05 }, { late: 0.08 }, { late: -0.022, dy: 0.035 }, { late: 0.15 }, { late: 0.03, dy: 0.01 }, { late: -0.01 }], R = [];
  for (const [name, o] of [['30 fps', { dt: 1 / 30 }], ['60 fps', {}], ['144 fps', { dt: 1 / 144 }], ['mouse', { code: 'Mouse0' }], ['controller', { pad: true }], ['touch', { touch: true }]]) {
    game.hud.touch = !!o.touch; if (o.pad) Object.defineProperty(s.input, 'padded', { configurable: true, value: true });
    await step(s, 'practice', 4242); const q = play(s, B, list, { dt: o.dt ?? 1 / 60, code: o.code ?? 'Space' }); R.push([name, q.marks.join(' '), q.t.longest]);
    delete s.input.padded; s.tap('KeyE'); game.hud.touch = false; if (B.on) B.leave();
  }
  const same = R.filter((q) => q[1] !== R[1][1] || Math.abs(q[2] - R[1][2]) > 1);
  t.ok(!same.length, `the same round at 30, 60 and 144 pictures a second, with mouse, controller and touch: ${R[1][1]}, ${R[1][2]} ft${same.length ? `; but ${same.map((q) => q.join(', ')).join('; ')}` : ''}`); }
{ // Somebody who taps the button all the time still gets pitches: only the first swing at the air counts.
  const pitches = (gap) => { s.run(1); B.start('practice'); s.run(2); for (let q = 0; q < 24; q += gap) { s.tap('Space'); s.run(gap); } const n = B.round.marks.length; B.leave(); return n; }, n = [0.5, 1.6].map(pitches);
  t.ok(n.every((q) => q >= 3), `24 seconds of tapping every 0.5 and every 1.6 s: ${n.join(' and ')} pitches`); }
t.done();
