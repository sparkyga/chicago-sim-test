// The switches a show can turn (src/game/spell.ts and its neighbors): what they do, and that nothing of them stays behind.
import { boot, suite } from './boot.mjs';
import { chicagoHour } from '../../src/core/clock';
import { blend } from '../../src/game/spell';
import { sunAt } from '../../src/core/sun';
import { CLEAR, LAT, LON } from '../../src/render/atmosphere';

const T = suite('switches'), { ok } = T;
const s = await boot({ time: '2026-01-20T12:00:00-06:00', radius: 160 }), { game: g, conditions: q, stage } = s, el = (t) => (sunAt(t, LAT, LON).elevation * 180) / Math.PI;
Object.assign(q, { snowCover: 0.9, wet: 0.35, cloud: 0.8 });
await s.put(-1041, -2700);
s.run(1);

// --- Spell ---
const JULY = { id: 'july', hour: 20.17, weather: 'clear', season: 'summer' }, now = () => stage.conditions;
ok(now() === q && g.truth === q, 'without a spell the conditions are the truth itself');
{
  g.spell.cast(JULY, { fade: 4 });
  let was = el(now().time), jump = 0, low = 90, days = [], snow = 1;
  s.run(4.1, () => { const c = now(), e = el(c.time); jump = Math.max(jump, Math.abs(e - was)); low = Math.min(low, e); was = e; days.push(c.time.getUTCMonth()); if (c.snowCover > snow + 1e-6) snow = 9; else snow = c.snowCover; });
  ok(Math.abs(chicagoHour(now().time) - 20.17) < 0.02 && now().time.getUTCMonth() === 6 && !now().snowCover, 'ten past eight on an evening in July, no snow');
  ok(jump < 2.5 && low > -5, `the sun moves without a jump (${jump.toFixed(2)} degrees a frame at most, never below ${low.toFixed(1)})`);
  ok([1, 2, 3, 4, 5].every((m) => days.includes(m)) && !days.includes(9), 'from winter to summer through spring');
  ok(snow === 0, 'the snow only gets less');
  { const wet = { ...CLEAR, time: q.time, rain: 1 }, white = { ...CLEAR, time: q.time, snow: 1 }, L = [0.1, 0.3, 0.5, 0.7, 0.9].map((k) => blend(wet, white, k)); ok(L.every((c) => !c.rain || !c.snow) && !L[2].rain && !L[2].snow, 'rain has stopped before snow begins'); }
  ok(g.truth === q && chicagoHour(g.truth.time) === 12 && g.truth.snowCover === 0.9, 'the truth does not move');
  g.spell.end('somebody', 1); ok(g.spell.on === 'july', 'nobody ends the spell of another');
  g.spell.end('july', 2); s.run(1); ok(now() !== q && now().snowCover > 0.2 && now().snowCover < 0.7, 'half way back after half the time');
  s.run(1.1); ok(now() === q && !g.spell.on && !g.spell.busy, 'and then nothing is left of it');
}
{
  g.spell.cast(JULY, { seconds: 6, fade: 1 }); s.run(5); ok(g.spell.on === 'july' && !now().snowCover, 'a spell for six seconds holds for five');
  s.run(2.2); ok(now() === q, 'and ends by itself');
  g.spell.cast(JULY, { fade: 2 }); s.run(1); const mid = now().snowCover;
  g.spell.cast({ id: 'night', hour: 23, weather: 'storm' }, { fade: 2 }); s.frame();
  ok(Math.abs(now().snowCover - mid) < 0.05, 'a second one begins where the first one was');
  s.run(2.1); ok(g.spell.on === 'night' && now().thunder && now().time.getUTCMonth() === 0, 'the latest one wins'); g.spell.end('july'); ok(g.spell.on === 'night', 'and the first one cannot end it');
  s.run(1); g.spell.cast({ id: 'flat', hour: 20.17, season: 'summer', land: false }, { fade: 1 }); s.run(1.1);
  ok(now().snowCover === 0.9 && now().plants.getTime() === q.time.getTime() && now().time.getUTCMonth() === 6, 'with land: false only the sky changes');
  g.spell.end(); s.run(4.1);
}
for (const [how, f] of [
  ['a teleport', async () => { await s.go(-1041, -2650); }], ['N', async () => { s.tap('KeyN'); s.tap('KeyN'); }],
  ['a change in the settings', async () => { s.settings.season = 'autumn'; s.frame(); s.settings.season = 'live'; s.frame(); }],
]) { for (const at of [0.3, 3]) { g.spell.cast(JULY, { fade: 1 }); s.run(at); await f(); s.frame(); ok(now() === q && !g.spell.on && !g.spell.busy, `${how} ${at < 1 ? 'in the middle of the fade' : 'later'} ends it at once`); } }
{ // the real clock, not that of the suite
  const mine = g.outside; delete g.outside; s.settings.time = 'noon'; s.settings.season = 'winter'; s.settings.weather = 'snow'; s.run(1.2);
  ok(now() === g.truth && now().snowCover > 0.5, 'the game itself decides time and weather');
  g.spell.cast({ id: 'warm', season: 'summer' }, { fade: 1 }); s.run(1.5); const a = now(); s.run(0.5); ok(!a.snowCover && !a.snow && g.truth.snowCover > 0.5, 'summer without a word about the weather has no snow');
  s.run(3); ok(g.spell.on === 'warm' && !now().snowCover, 'and stays while the truth is asked again every second');
  Object.assign(s.settings, { time: 'live', season: 'live', weather: 'live' }); g.outside = mine; s.run(0.1); ok(now() === q, 'back to normal');
}
ok(JSON.stringify(s.store.data).indexOf('july') < 0, 'nothing of it is in the save');
T.done();
