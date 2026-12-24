// The switches a show can turn (src/game/spell.ts and its neighbors): what they do, and that nothing of them stays behind.
import { boot, pause, suite } from './boot.mjs';
import { always } from '../../src/game/game';
import { tryout } from '../../src/game/tryout';
import { snowAt, U } from '../../src/render/materials';
import { POINTS } from '../../src/game/lamps';
import { LIGHTS, PATCH, seasoned } from '../../src/render/patch';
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

// --- Patch ---
{
  const p = g.patch, X = -1041, Z = -2708, at = (r) => p.at(X + r, Z);
  ok(!p.on && at(0) === 0 && PATCH.uPatch.value.z === 0, 'no patch, nothing to compare');
  const lite = s.world.lite; s.world.lite = false; p.set({ x: X, z: Z, r: 20, to: 'summer' });
  ok(p.on === 'summer' && at(0) === 1 && at(18) === 1 && at(22) === 0, 'inside it is July, two meters past the edge it is not');
  { let lo = 99, hi = 0; for (let a = 0; a < 6.28; a += 0.02) { let r = 15; while (p.at(X + r * Math.cos(a), Z + r * Math.sin(a)) > 0.5) r += 0.02; lo = Math.min(lo, r); hi = Math.max(hi, r); } ok(hi - lo > 0.4 && lo > 19 && hi < 21, `the edge is wavy, between ${lo.toFixed(1)} and ${hi.toFixed(1)} m`); s.world.lite = lite; }
  const I = PATCH.uIn.value; ok(I[0].y === 0 && I[0].w > 0.98 && I[1].w > 0.98 && !I[2].x, 'no snow, leaves, green grass');
  U.uSnow.value = 0.9; U.uDeep.value = 0.1; { let lawn = null; for (let a = 0; a < 400 && !lawn; a++) { const x = X + (a % 20) - 10, z = Z + Math.floor(a / 20) - 10; p.clear(); if (s.world.surface(x, z).y === s.world.surface(x, z).y && s.world.green.depth(x, z, 11) > 0.05) lawn = [x, z]; } p.set({ x: X, z: Z, r: 20, to: 'summer' }); ok(lawn && s.world.green.depth(...lawn, 11) === 0, 'one does not walk on snow that is not there'); } ok(snowAt(X, Z) === 0 && snowAt(X + 40, Z) === 0.9, 'steps and tires go by the place'); U.uSnow.value = 0; U.uDeep.value = 0;
  p.set({ x: X, z: Z, r: 20, to: 'winter' }); ok(p.on === 'winter' && I[0].y > 0.8 && I[0].w === 0 && I[2].x > 0.05 && s.world.green.depth(X, Z, 11) > 0.05, 'a winter patch has snow with a thickness, and bare trees');
  for (let i = 0; i < 120; i++) { p.set({ x: X + i * 0.1, z: Z, r: 3 + i * 0.05, to: 'summer' }); s.frame(); } ok(Math.abs(p.r - 8.95) < 1e-6 && p.at(X + 11.9, Z) === 1, 'it can grow and move every frame');
  p.clear(4); let was = p.r, only = true; s.run(3.5, () => { only &&= p.r <= was; was = p.r; }); ok(only && p.on && p.r < 1, 'it closes from the edge to the middle'); s.run(0.6); ok(!p.on, 'and is gone after four seconds');
  p.set({ x: X, z: Z, r: 500, to: 'summer' }); ok(p.r === 120, 'never wider than 120 m'); await s.go(-1041, -2700); ok(!p.on, 'a teleport takes it away');
  const q = seasoned('uniform float uTime, uSnow, uYears[3];\nuniform vec3 uPal[49];\nvoid main() { vec3 c = uPal[int(3.0)] * uSnow; }', () => false);
  ok(q.names.join() === 'uSnow' && /uniform float uTime, uYears\[3\];/.test(q.code) && /uniform float w_uSnow; float uSnow;/.test(q.code) && /landAt\(int\(3\.0\)\) \* uSnow/.test(q.code), 'shaders read the season of the place');
}

// --- Hold ---
/** Where everything is that is drawn, but for the player. */
const all = () => {
  const L = new Map(); let n = 0;
  stage.scene.updateMatrixWorld(true);
  const mine = new Set(); g.avatar.root.traverse((o) => mine.add(o)); g.beacon && mine.add(g.beacon.mesh);
  stage.scene.traverse((o) => { if (mine.has(o) || !o.visible) return; let h = 0; const add = (a, m) => { for (let i = 0; i < m; i++) h = (h * 31 + Math.round(a[i] * 1000)) % 1000000007; }; add(o.matrixWorld.elements, 16); if (o.isInstancedMesh) add(o.instanceMatrix.array, Math.min(o.count, 400) * 16); L.set(o.uuid, [h, o.name || o.parent?.name || o.type]); n++; });
  return L;
};
for (const [where, x, z] of [['a crossing', -1115, -3309], ['the beach', 2067, 655], ['the park', 1100, -1200]]) {
  await s.put(x, z); s.run(6); let own = 0, other = 0; const a = always((dt) => { own += dt; }), b = (dt) => { other += dt; }; g.each.push(a, b);
  const t0 = U.uTime.value; let moved = 0; { const was = all(); s.run(1); for (const [k, v] of all()) if (was.has(k) && was.get(k)[0] !== v[0]) moved++; }
  other = own = 0; ok(g.hold(true) && g.holding, `${where}: everything can be held`); s.run(0.2); const was = all(), t1 = U.uTime.value; s.run(5); const now2 = all(), off = [...now2].filter(([k, v]) => was.has(k) && was.get(k)[0] !== v[0]).map(([, v]) => v[1]);
  ok(!off.length, `${where}: nothing has moved after five seconds, where ${moved} things did in one before${off.length ? `: ${[...new Set(off)].slice(0, 8).join(', ')} (${off.length})` : ''}`);
  const X = s.player.x, Z = s.player.z; s.hold('KeyW', 2); ok(Math.hypot(s.player.x - X, s.player.z - Z) > 1.5, `${where}: the player walks on`);
  s.run(52, null, 1 / 20); ok(U.uTime.value === t1 && other === 0 && own > 58, `${where}: a minute later no time has passed but for those who said so`);
  let most = 0; g.each.push((dt) => { most = Math.max(most, dt); }); g.hold(false); s.run(3); ok(!g.holding && most < 0.02 && other > 2.9 && U.uTime.value > t0 + 3, `${where}: then it goes on where it was, without a leap`);
  g.each.splice(g.each.indexOf(a), 1); g.each.splice(g.each.indexOf(b), 1); g.each.pop();
}
{
  g.spell.cast(JULY, { fade: 4 }); s.run(2); g.hold(true); const c = now(); s.run(3); ok(now() === c && g.spell.busy, 'a spell waits as well'); g.hold(false); s.run(2.1); ok(!g.spell.busy && now().snowCover === 0, 'and goes on'); g.spell.end(undefined, 0); s.frame();
  const act = (o) => { g.act = { update() {}, ...o }; return g.hold(true); };
  ok(!act({ game: 'bags' }) && !act({ why: 'You are on a train' }) && !act({ music: 'race' }) && !g.holding, 'small games, races and a train ride refuse'); ok(act({ title: 'A bench' }), 'a bench does not');
  g.act = { update() {}, game: 'bags' }; s.frame(); ok(!g.holding, 'a game that begins lets go'); g.act = null; g.hold(true); await s.go(-1041, -2650); ok(!g.holding, 'and so does a teleport');
}

// --- Lamps ---
{
  const L = LIGHTS, l = g.lamps, tex = new Uint8Array(POINTS * POINTS); tex[5 * POINTS + 7] = 3; tex[0] = 1; tex[1] = 2;
  ok(!L.uTouched.value, 'as long as nobody touches the lamps no shader looks');
  l.paint(tex, 0.5); const d = L.uPaint.value.image.data; ok(L.uTouched.value === 1 && L.uPaintE.value.x === 0.5 && d[(5 * POINTS + 7) * 4 + 2] === 255 && d[0] === 255 && d[5] === 255 && !d[4], 'white, light blue and red');
  const t = L.uPaint.value; l.paint(tex, 0.8); ok(L.uPaint.value === t && L.uPaintE.value.x === 0.8, 'the same picture is not sent twice');
  l.from([[0, 0], [10, 10], [1, 1], [2, 2], [3, 3], [4, 4]], 500); ok(L.uPaintE.value.z === 5 && L.uPaintE.value.y === 500 && L.uPaintP.value[1].x === 10, 'from five points at most'); l.from(null); ok(!L.uPaintE.value.z, 'or everywhere');
  let threw = false; try { l.paint(new Uint8Array(9)); } catch { threw = true; } ok(threw, 'a picture of the wrong size is refused'); l.paint(null); ok(!L.uTouched.value && !L.uPaint.value, 'and gone');
  l.wake(-541, -3238, 90); s.run(2); ok(Math.abs(l.ring - 180) < 4 && L.uWake.value.w === 1, 'after two seconds the ring is 180 m wide');
  g.hold(true); s.run(1); ok(Math.abs(l.ring - 180) < 4, 'it stands still with everything else'); g.hold(false);
  U.uLitP.value = 0.24; l.sleep(4); let w = 1, only = true; s.run(3, () => { only &&= L.uWake.value.w <= w; w = L.uWake.value.w; }); ok(only && w > 0.24 && w < 0.5, 'then windows go out one by one'); s.run(1.2); ok(!l.ring && !L.uTouched.value, 'until it is as the hour wants it');
  l.dark(0, 0, 300, 0.8); ok(L.uTouched.value === 1 && L.uDark.value.w === 0.8, 'a dark place'); l.dark(0, 0, 300, 0); ok(!L.uTouched.value, 'and light again');
  l.paint(tex); l.wake(0, 0); l.dark(0, 0, 9); await s.go(-1041, -2700); ok(!L.uTouched.value && !l.ring && !L.uPaintE.value.x, 'a teleport takes all of it away');
  const q = seasoned('uniform float uTime, uNight, uLitP;\nconst vec3 LAMP = vec3(1.0);\nvoid main() { x = LAMP * uNight * uLitP; }', () => false); ok(/[^t] vec3 LAMP|^vec3 LAMP|\nvec3 LAMP/.test(q.code) && q.names.join() === 'uNight,uLitP' && /uTouched > 0\.0/.test(q.code), 'shaders ask for the lamps of the place');
}

{ // the keys of the debug view: each on and off again
  const on = () => [!!g.patch.on, !!g.spell.on, g.holding, U.uTouched?.value ?? 0, g.lamps.ring > 0].join();
  s.input.set('BracketLeft', true); tryout(g); s.input.set('BracketLeft', false); s.frame(); ok(g.patch.on, 'the debug keys turn them on'); g.patch.clear();
  for (const k of ['BracketRight', 'Backslash', 'Semicolon', 'Slash']) for (let i = 0; i < 2; i++) { s.input.set(k, true); tryout(g); s.input.set(k, false); s.frame(); } s.run(4.2); ok(on() === 'false,false,false,0,false', `and off again (${on()})`);
}
ok(JSON.stringify(s.store.data).indexOf('july') < 0, 'nothing of it is in the save');
T.done();
