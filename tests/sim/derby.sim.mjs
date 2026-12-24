// The home run derby and the nine at-bats at Wrigley Field, and leaving any of the three games at any moment. Practice is in atbat.sim.mjs.
import { boot, suite, THREE } from './boot.mjs';
import { ballgame, gone, play, step, swing, until } from './bat.mjs';
import { YAW_OUT, fromHome } from '../../src/landmarks/wrigley/plan';

const t = suite('derby'), s = await boot({ save: { counts: { 'rounds:homer': 4, 'how:bat': 9 } } }), { game, player: P, store } = s;
s.conditions.wind = [0, 0];
await s.put(...fromHome(-1.4, 1.3), YAW_OUT);
s.run(0.6);
const G = ballgame(s), B = G.batting;

// A derby: good swings first, then outs. Up to three in the air, gold at the end, and the camera is back for every pitch.
await step(s, 'derby', 12);
{ t.ok(B.phase === 'title' && G.stands.count > 500 && G.crew.field.filter((f) => f.p.hidden).length === 4, `the seats fill (${G.stands.count}), a coach and three who fetch`);
  let most = 0, late = 0, n = 0, gold = 0; const cam = s.stage.camera, home = new THREE.Vector3();
  for (let i = 0; i < 60 && B.phase !== 'over'; i++) {
    if (!until(s, () => { most = Math.max(most, B.peek().flies); return (B.plate.pitch && !B.plate.gone && !B.plate.asked) || B.phase === 'over'; }, 20) || B.phase === 'over') break;
    n++; if (B.plate.pitch.gold) gold++;
    if (n === 1) { cam.updateMatrixWorld(); cam.getWorldDirection(home); } else { const q = cam.getWorldDirection(new THREE.Vector3()); if (q.angleTo(home) > 0.03) late++; }
    swing(s, B, i < 6 ? {} : i % 3 ? { late: 0.17 } : { dy: 0.08 });
  }
  until(s, () => B.phase === 'over', 12);
  const r = B.round; t.ok(B.phase === 'over' && r.outs === 10 && r.t.homers >= 5 && most >= 2 && most <= 3 && gold >= 1, `a derby: ${r.t.homers} home runs, ${r.outs} outs in ${n} pitches, ${gold} of them gold, up to ${most} balls in the air`);
  t.ok(late === 0, `the camera is back for every pitch${late ? `, but not for ${late}` : ''}`);
  t.ok(store.data.best.derby === r.t.homers && store.data.counts['rounds:derby'] === 1, 'its number is in the books');
  s.tap('KeyE'); }
await step(s, 'derby', 8); { until(s, () => B.phase === 'run', 8); let k = 0; while (B.phase === 'run' && B.round.outs < 1 && k++ < 3000) s.frame(); t.ok(B.round.outs === 1 && B.round.last === 'TOO LONG', 'waiting is free, but the fourth pitch let go is an out'); }
{ B.round.outs = 9; let n = 0; const before = B.round.t.homers; while (n++ < 8 && !B.plate.pitch?.gold) { until(s, () => B.plate.pitch && !B.plate.gone && !B.plate.asked, 12); if (!B.plate.pitch?.gold) until(s, () => B.plate.gone, 4); } swing(s, B, {}); until(s, () => B.peek().flies > 0, 2); until(s, () => B.peek().flies === 0, 12); t.ok(B.round.t.homers === before + 2, 'a gold home run counts double'); s.tap('KeyE'); }

// Nine at-bats: an ordinary player, somebody who never swings, and somebody who swings at everything and misses.
await step(s, 'nine', 21);
{ const r = play(s, B, [{ late: 0.03 }, { dy: -0.03 }, null, { late: -0.02, dy: 0.05 }, {}, { late: 0.05, dy: 0.0 }]);
  t.ok(B.phase === 'over' && r.innings.length === 9 && r.bases === r.innings.reduce((a, b) => a + b, 0) && r.outs + r.strikeouts + r.walks + r.innings.filter((b) => b > 0).length - r.walks === 9, `nine at-bats: ${r.innings.join(' ')}, ${r.bases} bases, ${r.walks} walks, ${r.strikeouts} strikeouts, ${r.outs} outs`);
  s.run(1); s.tap('Space'); const q = play(s, B, [null]); t.ok(q.innings.length === 9 && q.strikeouts + q.walks === 9 && q.strikeouts > 0, `never swinging: ${q.walks} walks, ${q.strikeouts} strikeouts`);
  s.run(1); s.tap('Space'); const w = play(s, B, [{ late: 0.17 }]); t.ok(w.strikeouts === 9 && w.t.swings === 27, '27 misses are nine strikeouts');
  s.run(0.2); s.tap('KeyE'); t.ok(!gone(s).length, 'E on the card leaves at once'); }

// With a controller the two other games are on buttons it has.
{ await step(s, 'practice', 9); Object.defineProperty(s.input, 'padded', { configurable: true, value: true }); play(s, B, [{ late: 0.17 }]); s.run(1); const keys = game.act.keys.map((k) => `${k.code} ${k.label}`).join(', '); s.tap('KeyC'); s.run(0.2); t.ok(keys === 'Space Again, KeyH Derby, KeyC Nine, KeyE Leave' && B.round?.mode === 'nine', `on a controller: ${keys}`); delete s.input.padded; s.tap('KeyE'); }

// Leaving at any moment, by key or by the map.
{ const at = { title: ['derby', () => s.run(1)], ready: ['practice', () => s.run(0.3)], windup: ['practice', () => { until(s, () => B.phase === 'windup'); s.run(0.4); }], pitch: ['nine', () => { until(s, () => B.phase === 'pitch'); s.run(0.3); }], swing: ['practice', () => swing(s, B, {})], miss: ['practice', () => { swing(s, B, { late: 0.2 }); s.run(0.6); }], ball: ['practice', () => { swing(s, B, {}); s.run(1.2); }], street: ['practice', () => { swing(s, B, { late: -0.018 }); until(s, () => B.peek().cut, 7); s.run(0.3); }], hero: ['practice', () => { swing(s, B, {}); until(s, () => B.phase === 'hero', 12); s.run(1.4); }], three: ['derby', () => { for (let i = 0; i < 3; i++) swing(s, B, {}); s.run(0.4); }], over: ['practice', () => { play(s, B, [{ late: 0.17 }]); s.run(0.1); }], side: ['practice', () => { s.run(1); s.tap('KeyF'); s.run(0.3); }], eyes: ['practice', () => { s.tap('KeyV'); swing(s, B, {}); s.run(0.05); }] }, left = [];
  for (const [m, [mode, f]] of Object.entries(at)) for (const way of ['E', 'map']) {
    await step(s, mode, 5); f(); if (way === 'E') s.tap('KeyE'); else await s.go(-470, -3120);
    s.run(0.4); const g = gone(s); if (g.length || s.stage.camera.position.distanceTo(new THREE.Vector3(P.x, P.y + 1.6, P.z)) > 8) left.push(`${m} by ${way} (${g.join(' ') || 'camera'})`);
  }
  t.ok(!left.length, `one can leave at any moment, with E or by the map${left.length ? `, but not ${left.join(', ')}` : ''}`); }

// In the middle of things: a menu, a vehicle, a teleport.
await step(s, 'practice', 6);
until(s, () => B.phase === 'pitch'); s.run(0.2); s.input.active = false; s.run(1); s.input.active = true; s.frame(); s.frame();
t.ok(B.phase === 'ready' && B.round.marks.length === 0, 'a menu during a pitch: they throw it again');
s.tap('Digit1'); t.ok(!s.garage.riding && game.act?.title === 'Batting practice', 'no bicycle in the batter\'s box');
swing(s, B, {}); s.run(0.1); await s.go(-620, -3060);
t.ok(!gone(s).length && !game.act, 'a teleport in the middle of a swing leaves nothing behind');
{ // Walking out of a good round does not cost the best result, and does not count it twice.
  const D = s.store.data, had = D.best.derby ?? 0; await step(s, 'derby', 5); B.round.t.homers = had + 3; const n = D.counts['rounds:derby'] ?? 0; s.tap('KeyE'); s.run(0.2); const one = D.best.derby;
  await step(s, 'derby', 5); B.round.t.homers = 1; s.tap('KeyE'); s.run(0.2);
  t.ok(one === had + 3 && D.best.derby === one && D.counts['rounds:derby'] === n + 1, `a derby left with ${had + 3} home runs keeps them, one left with 1 changes nothing (${D.best.derby})`); }
t.done();
