// What one does with the seaplane: the air courses, the first flight, the landing, the minute of tricks, the August show, and the jetty.
import { boot, suite } from './boot.mjs';
import { fly, HANDS, Person, race, snags } from './airbot.mjs';
import PLANS from './airplans.json';
import { AIR } from '../../src/landmarks/races/air';
import { layout } from '../../src/game/race';
import { way } from '../../src/game/race/way';
import { ENTRY, grade, MARK } from '../../src/landmarks/seaplanes/landing';
import { Judge, PROGRAM } from '../../src/landmarks/seaplanes/stunts';
import { card } from '../../src/ui/card';
import { controls } from '../../src/game/pilot';
import { showtime } from '../../src/landmarks/seaplanes/show';
import { AFLOAT, ASHORE, JETTY } from '../../src/landmarks/seaplanes/sortie';

const t = suite('airraces'), s = await boot({ save: { xp: 0 }, settings: { life: 0 } }), { game, garage: G, player: P, world: W, input: I } = s, R = game.races;
const settle = async (ok = () => game.settled) => { for (let i = 0; i < 4000 && !ok(); i++) { s.frame(); await new Promise((r) => setImmediate(r)); } return ok(); };

// Every course: one gets to it, nothing stands in the way of its dotted line, the bot gets round in the time for the fourth medal, medals in order. Nobody here owns the plane yet.
const list = AIR.filter((c) => c.rides[0] === 'plane'), med = (l) => [...l].sort((x, y) => x - y)[l.length >> 1]; t.ok(list.length >= 5 && list.every((c) => R.list.includes(c)), `${list.length} air courses`);
for (const c of list) {
  R.visit(c.id); await settle(() => !!R.card); R.close(); s.run(0.4);
  if (game.prompts.current?.label !== `Race: ${c.name}` || W.surface(P.x, P.z).water) t.ok(false, `${c.name}: "Go there" ends before its board (${P.x.toFixed(0)}, ${P.z.toFixed(0)}; ${game.prompts.current?.label ?? 'nothing offered'})`);
  const r = await race(s, c, PLANS[c.id]), m = c.medals, dry = layout(c).filter((l) => l.mark !== 'ring' && [l.a, l.b].some((k) => Math.abs(k) < 40 && !W.surface(l.x + l.rx * k, l.z + l.rz * k).water)).length;
  t.ok(r && !r.misses && r.medal === 4, `${c.name}: the bot gets round in ${r?.time.toFixed(2)} s${r?.misses ? `, ${r.misses} missed` : ''}`);
  if (!(m[0] > m[1] && m[1] > m[2] && m[2] > m[3]) || dry) t.ok(false, `${c.name}: medals in order, pylons in the water (${dry} are not)`);
  if (!R.gold[c.id] || Math.abs(R.gold[c.id].t - (r?.time ?? 0)) > 0.5) t.ok(false, `${c.name}: its fast ghost fits the course (${R.gold[c.id]?.t} s). Run tests/tools/making/plane/ghosts.mjs again`);
  R.leave(); await settle();
}
t.ok(!G.riding && P.grounded !== undefined && !W.surface(P.x, P.z).water, 'afterwards one stands on dry land without the lent plane');

// People: whoever is new gets round for bronze or better, whoever is good for gold, and it does not matter much what one steers with.
const keep = W.detach; for (const c of list) {
  W.detach = () => {}; const L = layout(c), path = way(W, L, c.start, (c.laps ?? 1) > 1), P0 = [[c.start.x, c.start.z], ...L.map((l) => [l.x, l.z])];
  for (let i = 0; i < P0.length; i++) { const p = P0[i], q = P0[i + 1] ?? p, n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 170) || 1; for (let k = 0; k < n; k++) await s.put(p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n); }
  const bad = snags(W, c), run = (hand, skill) => { const l = [1, 2, 3].map((k) => { const r = fly(W, c, new Person(W, c, path, hand, skill, k * 31)); return { t: r.time + r.extra, m: r.misses, b: r.bumps }; }); return { t: med(l.map((q) => q.t)), m: med(l.map((q) => q.m)), b: med(l.map((q) => q.b)) }; };
  const fresh = HANDS.map((h) => run(h, 'new')), good = HANDS.map((h) => run(h, 'good')), T = good.map((q) => q.t), wide = Math.max(...T) / Math.min(...T);
  t.ok(!bad.length, `${c.name}: nothing in the way of the dotted line${bad.length ? `: ${bad.slice(0, 3).join('; ')}` : ''}`);
  t.ok(fresh.every((q) => q.t <= c.medals[0]) && good.every((q) => q.t <= c.medals[2] && !q.m) && wide < 1.2, `   new ones need ${fresh.map((q) => q.t.toFixed(0)).join(', ')} s with ${HANDS.join(', ')}, good ones ${T.map((q) => q.toFixed(0)).join(', ')} s; medals ${c.medals.join(', ')}`);
  W.detach = keep; await s.go(ASHORE.x, ASHORE.z);
}
// The same key at 30 and at 144 frames a second gives the same time.
const line = async (hz) => { R.leave(); await settle(); R.begin('pylons', false); await settle(() => R.on); for (let i = 0; i < 60 * hz && R.on.splits.length < 1; i++) { I.set('KeyW', R.on.state === 'run'); s.frame(1 / hz); } I.set('KeyW', false); return R.on.splits[0]; }, a = await line(30), b = await line(144);
t.ok(Math.abs(a - b) < 0.02, `30 and 144 frames a second: ${a.toFixed(3)} and ${b.toFixed(3)} s to the first gate`); R.leave(); await settle();

// The mechanic, and the first flight, flown by keys.
const { list: L } = game.locals, who = L.find((l) => l.id === 'seaplane-mechanic'); t.ok(!!who, 'somebody is at the hut');
await s.put(who.x + 0.6, who.z - 1.4); const pick = async (n) => { s.run(0.3); s.tap(`Digit${n}`); await new Promise((r) => setImmediate(r)); };
who.then(game); await new Promise((r) => setImmediate(r)); await pick(1); await settle(() => !!game.act);
t.ok(game.act?.title === 'First flight' && G.def?.id === 'plane' && game.store.data.xp < 4800, 'lends the plane for a first flight');
s.settings.flyByMouse = false; const v = () => G.current, keys = (k, sec, ok) => s.hold(k, sec, ok);
s.run(1); keys('KeyW', 12, () => v().y > 12); s.run(1); keys('KeyA', 6); keys('Space', 8, () => v().y > 80); s.run(1); s.tap('KeyQ'); s.run(2.2); keys('KeyC', 40, () => v().grounded && Math.abs(v().flight.v) < 3); s.run(1);
t.ok(game.quests.has('solo'), `five steps later the first solo is done (${s.said.slice(-2).join(' / ')})`); await settle(() => { return !game.act && game.settled; }); s.run(1); t.ok(!G.riding && Math.hypot(P.x - ASHORE.x, P.z - ASHORE.z) < 6, 'and one is back at the jetty'); s.settings.flyByMouse = true;

// Landing on the star: touch down in the orange, stop on the star, by a pilot who starts down at the blue gate and brakes at the right moment. The engine and bounces cost.
const g0 = (...a) => grade(...a).all; t.ok(g0(0, 0, 80, 0, 0) === 100 && g0(0, 0, 160, 0, 0) < 80 && g0(12, 0, 80, 0, 0) < 82 && g0(0, 0, 80, 0, 2) === 88 && g0(0, 0, 80, 0, 0, 3) < 90 && g0(80, 0, 200, 14, 0) === 0, 'points for the stop, the orange water and the middle, none for the engine');
who.then(game); await new Promise((r) => setImmediate(r)); await pick(2); await settle(() => !!game.act); t.ok(game.act?.title === 'Down on the star' && !v().grounded, 'the landing begins in the air');
const land = (at, smart) => { const f = v().flight, n = game.store.data.counts['rounds:landing'] ?? 0; game.store.data.best.landing = 0; s.run(60, () => { const d = MARK.z - v().z, stop = (f.v * f.v) / 11.2; I.set('KeyC', !v().grounded && d < at); I.set('KeyS', v().grounded ? !smart || stop > d - 1 || d < 1 : d < at); if (!v().grounded) f.aimYaw = Math.PI + Math.max(-0.3, Math.min(0.3, (v().x - MARK.x) * -0.012)); return (game.store.data.counts['rounds:landing'] ?? 0) > n; }); I.set('KeyC', false); I.set('KeyS', false); s.run(1.6); return game.store.data.best.landing ?? 0; };
const again = () => { I.set('KeyR', true); s.run(0.6); I.set('KeyR', false); s.run(0.2); }, tries = []; for (const [at, smart] of [[ENTRY, true], [ENTRY, false], [ENTRY + 90, true], [ENTRY - 110, true]]) { tries.push(land(at, smart)); again(); }
t.ok(tries[0] >= 92 && tries[0] > tries[1] + 15 && tries[1] > 40 && tries[2] < 75 && tries[3] < 75, `from the blue gate with a feeling for the brake ${tries[0]} of 100, braking all the time ${tries[1]}, far too early ${tries[2]}, far too late ${tries[3]}`);
{ const n0 = game.act.keys.length, open = !!card(game).on; land(ENTRY, true); const at = card(game).on?.title, few = game.act.keys.map((k) => k.code).join(); again(); t.ok(!open && at === 'Down on the star' && few === 'KeyR,KeyE,KeyV' && !card(game).on && game.act.keys.length === n0 && n0 > 3, `a round ends with the card and three keys (${few}), and the next one begins without the card`); }
t.ok(controls(false, true).map((k) => k.name).join() === 'A,B,RT,LT' && controls(true, false).map((k) => k.code).join() === 'KeyQ,KeyS' && controls(false, false).some((k) => k.code === 'Space'), 'keyboard, phone and controller each get the names of their own buttons');
I.set('KeyE', true); s.run(0.8); I.set('KeyE', false); await settle(() => !game.act && game.settled); t.ok(!G.riding, 'E held leaves');

// Tricks: variety pays, repetition does not, a series is worth more than single ones, the beach has to see it, and whoever shows everything gets a reward.
const near0 = { x: 2275, z: 540, flight: { over: 40, v: 45 } }, judge = (list, p = near0, gap = 1) => { const j = new Judge(() => {}); for (const w of list) { j.hold(gap, p); j.news({ what: w, n: 1 }, p); } return j; }, sum = (...a) => judge(...a).score;
t.ok(sum(['loop', 'roll', 'half', 'roll']) > sum(['roll', 'roll', 'roll', 'roll']) * 1.8 && sum(['loop'], { ...near0, x: 3300, z: 300 }) < sum(['loop']) * 0.4 && sum(['loop', 'roll', 'half'], near0, 1) > sum(['loop', 'roll', 'half'], near0, 9), `a mixed minute beats rolling on (${sum(['loop', 'roll', 'half', 'roll'])} against ${sum(['roll', 'roll', 'roll', 'roll'])}), and a quick one a slow one`);
{ const j = judge(['loop', 'half', 'roll']), hold = (kind, sec, p = {}) => { const q = { ...near0, roll: 0, grounded: false, flight: { over: 40, v: 45, wet: true, trick: kind ? { kind, there: true } : null, ...p } }; for (let i = 0; i < sec * 60; i++) j.hold(1 / 60, q); }; hold('edge', 2); hold(null, 0.1); hold('over', 2); hold(null, 0.1); const before = j.score; hold(null, 2, { over: 2 }); hold(null, 0.1); t.ok(PROGRAM.every((k) => j.done.has(k)) && j.score - before > 250, `the last of six kinds brings the reward (${before} to ${j.score})`); }
await s.put(who.x + 0.6, who.z - 1.4); who.then(game); await new Promise((r) => setImmediate(r)); await pick(3); await settle(() => !!game.act);
t.ok(game.act?.title === 'Sixty seconds' && !v().grounded && Math.cos(v().yaw - Math.atan2(v().x - 2200, v().z - 640)) > 0.95, 'the minute begins in the air, nose to the beach'); const rounds = game.store.data.counts['rounds:stunts'] ?? 0;
s.run(90, (q) => { const f = v().flight, phase = Math.floor(q / 6) % 3, d = Math.hypot(v().x - 2300, v().z - 500); if (!f.trick) { f.aimYaw = d > 200 ? Math.atan2(v().x - 2300, v().z - 500) : null; } const k = q % 6; I.set('Space', k > 1 && k < 1.3 && phase === 0); I.set('KeyQ', phase === 2 ? k > 1 && k < 3 : k > 1.05 && k < 1.2); I.set('KeyW', true); return (game.store.data.counts['rounds:stunts'] ?? 0) > rounds; });
for (const k of ['Space', 'KeyQ', 'KeyW']) I.set(k, false); t.ok(game.store.data.best.stunts > 400, `loops, rolls and edges in turn make ${game.store.data.best.stunts} points`);
I.set('KeyE', true); s.run(0.8); I.set('KeyE', false); await settle(() => !game.act && game.settled); t.ok(!document.body.classList.contains('sortie') && !W.collision.blocked(2178, 667, W.surface(2178, 667).y + 0.2, W.surface(2178, 667).y + 0.6), 'afterwards stage and crowd are gone');

// Getting off at the jetty.
game.store.data.xp = 5000; await s.go(ASHORE.x, ASHORE.z); s.run(0.5); t.ok(G.summon('plane') && v().grounded && v().flight.wet, `called from the jetty it waits on the water, ${Math.hypot(v().x - P.x, v().z - P.z).toFixed(0)} m away`);
v().place(JETTY.x + JETTY.gang + 4.5, 0, JETTY.z - 5.2, -Math.PI / 2); s.run(1); G.leave(); s.run(1); t.ok(!G.riding && !P.swimming && P.y > 0.3, `beside the float one gets off onto it (${P.y.toFixed(2)} m)`);
s.hold('KeyW', 0.1); P.yaw = Math.PI / 2; P.x = JETTY.x + JETTY.gang + 2; P.z = JETTY.z; s.hold('KeyW', 14, () => P.x < JETTY.x - 1); t.ok(P.x < JETTY.x + 1 && P.y > 4, `and walks up to the grass (${P.x.toFixed(0)}, ${P.y.toFixed(1)} m)`);

// August: people on the sand and a plane in the air, only then.
t.ok(showtime(new Date('2026-08-15T14:00:00-05:00')) && !showtime(new Date('2026-08-12T14:00:00-05:00')) && !showtime(new Date('2026-07-18T14:00:00-05:00')) && !showtime(new Date('2026-08-15T21:00:00-05:00')), 'show days are Friday to Sunday in August, by day');
G.forget(); s.settings.life = 1; s.conditions.time = new Date('2026-08-12T14:00:00-05:00'); await s.go(2250, 690); s.run(2); const n0 = game.stage.scene.children.length; s.conditions.time = new Date('2026-08-15T14:00:00-05:00'); s.run(3); const more = game.stage.scene.children.length - n0; s.run(70); const planes = game.stage.scene.children.filter((o) => o.children.length > 10 && o.position.y > 3 && Math.hypot(o.position.x - 2500, o.position.z - 200) < 700).length;
t.ok(more >= 3 && planes >= 1, `there is a show (${more} things more, ${planes} plane up)`); s.conditions.time = new Date('2026-08-12T14:00:00-05:00'); s.run(2); t.ok(game.stage.scene.children.length <= n0 + 1, 'and on Wednesday it is gone');
t.done();
