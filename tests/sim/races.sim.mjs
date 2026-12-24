// The race system: clock, gates, penalties, records, ghosts, ways out. The courses themselves are in the suite `courses`.
import { boot, suite } from './boot.mjs';
import { Replay, Shade, Shelf, Tape } from '../../src/game/race/ghost';
import { crossing, gap, layout, stamp } from '../../src/game/race';
import { keys as press, Pilot } from './pilot.mjs';

const t = suite('races'), s = await boot({ settings: { life: 0 }, save: { xp: 0 } }), { game: g, input: I, store } = s, R = g.races, D = store.data, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const near = (a, b, e) => Math.abs(a - b) <= e, KEYS = ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ShiftLeft', 'Space', 'KeyC'], up = () => { for (const k of KEYS) I.set(k, false); };

// ---- numbers and words
t.ok(stamp(83.456) === '1:23.46' && stamp(59.999) === '1:00.00' && gap(-0.5) === '−0.50' && gap(1.234) === '+1.23', `times read ${stamp(83.456)}, ${stamp(59.999)}, ${gap(-0.5)}`);
{
  const [a, b] = layout({ start: { x: 0, z: 0, yaw: 0 }, gates: [{ x: 0, z: -50, w: 10 }, { x: 0, z: -100, mark: 'left' }] }), at = (x, z) => ({ x, y: 0, z });
  t.ok(crossing(a, at(0, -40), at(0, -60))?.s === 0.5 && crossing(a, at(0, -40), at(0, -60)).off === 0, 'a gate is crossed half way between two frames');
  t.ok(crossing(a, at(9, -40), at(9, -60)).off === 4 && !crossing(a, at(0, -60), at(0, -40)), 'beside it counts as missed by 4 m, backward as nothing');
  t.ok(crossing(b, at(6, -90), at(6, -110)).off === 0 && crossing(b, at(-6, -90), at(-6, -110)).off === 6, 'a green can has to stay on the left');
}

// ---- a pilot that decides six times a second, so that its keys can be played back at any frame rate
const TICK = 1 / 6;
let bot = null;
function decide(r) {
  const v = r.v ?? g.player, c = r.course;
  if (v.hull) { if (!bot || bot.r !== r || r.t < bot.t) bot = { r, p: new Pilot(c) }; bot.t = r.t; return press(bot.p.drive(v, TICK, r.next), v); }
  const l = r.plan[r.next % r.plan.length], k = l.mark === 'left' ? 9 : l.mark === 'right' ? -9 : 0, e = wrap(Math.atan2(v.x - l.x - l.rx * k, v.z - l.z - l.rz * k) - v.yaw);
  if (c.kind === 'air' || c.kind === 'foot') { g.player.yaw += e; const y = (l.lo + Math.min(l.hi, 60)) / 2, o = v.y - g.world.surface(v.x, v.z).y; return c.kind === 'air' ? ['KeyW', ...(o < y - 1 ? ['Space'] : o > y + 1 ? ['KeyC'] : [])] : ['KeyW']; }
  return [...(Math.abs(e) < 0.9 || r.v.speed < 6 ? ['KeyW'] : []), ...(e > 0.05 ? ['KeyA'] : e < -0.05 ? ['KeyD'] : [])];
}
/** Drive until the end, or until `stop`. With `keys` they are played, otherwise the pilot drives and its keys are given back. */
function drive(fps, keys, stop, most = 300) {
  const log = [], r = R.on;
  let n = -1;
  const play = () => { const i = Math.floor(r.t / TICK + 1e-6); if (i !== n) { n = i; const k = keys ? keys[i] ?? [] : decide(r); log[i] = k; for (const q of KEYS) I.set(q, k.includes(q)); } };
  s.run(60, () => r.state === 'run', 1 / fps);
  play(); // before the first frame that counts
  s.run(most, () => { if (r.state !== 'run' || R.on !== r) return true; play(); return stop?.(r); }, 1 / fps);
  up();
  return log;
}
const land = async () => { for (let i = 0; i < 4000 && !g.settled; i++) { s.frame(); await new Promise((r) => setImmediate(r)); } };

// ---- entering at the jetty
const c = R.find('oval');
await s.go(c.at.x, c.at.z, { face: c.at.look }); s.run(0.3);
t.ok(g.prompts.current?.label === `Race: ${c.name}`, `the board offers it where the map puts one (${g.prompts.current?.label})`);
s.tap('KeyE'); t.ok(R.card?.c === c && !g.prompts.current, 'E opens the card, and nothing else is offered meanwhile');
s.run(0.2); s.tap('Backspace'); t.ok(!R.card && !R.on, 'Backspace closes it');
R.open('oval'); s.run(0.2); g.player.x -= 6; s.run(0.1); t.ok(!R.card, 'walking away closes it');
R.begin('oval', true); await land(); s.run(0.4);
t.ok(R.on?.state === 'fly' && g.garage.def?.id === 'boat', 'a boat is lent and the flight over the start begins');
s.tap('Space'); t.ok(R.on.state === 'lights', 'Space skips the flight');
{ const r = R.on, x = r.v.x; I.set('KeyW', true); s.run(1.5); t.ok(r.v.x === x && r.v.speed === 0 && r.state === 'lights', 'the boat is held until green'); s.run(5, () => r.state === 'run'); s.run(0.2); t.ok(r.v.speed < 3, 'throttle held from the start gives no clean start'); up(); }

// ---- the same keys give the same time at any frame rate
const time = {}, xp0 = D.xp; let keys = null, first = null;
for (const fps of [60, 30, 144]) {
  if (fps === 60) { R.begin('oval', false); await land(); } else R.on.again();
  const log = drive(fps, keys);
  keys ??= log;
  time[fps] = R.on?.result?.time; first ??= { ...R.on.result }; s.run(0.6);
}
t.ok(time[60] && near(time[30], time[144], 0.02) && near(time[60], time[30], 0.02), `the same keys give ${time[60]}, ${time[30]} and ${time[144]} s at 60, 30 and 144 frames per second`);

// ---- records, XP, ghost
t.ok(first.misses === 0 && first.laps.length === 2 && near(first.laps[0] + first.laps[1], first.time, 0.02) && first.splits.length === R.on.total, `two laps of ${first.laps.map((q) => q.toFixed(2)).join(' and ')} s, ${first.splits.length} splits`);
t.ok(first.record && first.was === null && first.xp >= 40 && D.xp - xp0 >= first.xp, `the first finish pays ${first.xp} XP with its medal (${first.medal})`);
t.ok(R.best('oval') === Math.min(...Object.values(time)) && D.best['race:oval'] === R.best('oval'), 'the best time is in the save');
{ const run = R.shelf.get('oval'), p = new Replay(run), a = { ...p.at(0) }, b = { ...p.at(run.t) }, st = c.start, f = c.gates.at(-1); t.ok(near(a.x, st.x, 0.3) && near(a.z, st.z, 0.3) && Math.hypot(b.x - f.x, b.z - f.z) < 16, `the ghost starts on the grid and ends at the arch (${run.d.length} characters)`); }
{ R.on.again(); drive(60, keys); const q = R.on.result; t.ok(near(q.time, q.was, 0.02) && (q.record || q.xp === 0), `the same run again gives ${q.time}, best was ${q.was}, and pays ${q.xp}`); s.run(0.6); }
t.ok(R.on.rival && document.body.classList.contains('raced'), 'the ghost drives along');

{ // Whoever leaves out more than half of the gates gets round, but has no time and no medal.
  const n = c.gates.length * (c.laps ?? 1), kept = { best: D.best['race:oval'], m: D.counts['race:oval:m'] }, tape = { pack: () => ({}) }; delete D.best['race:oval']; delete D.counts['race:oval:m'];
  const go = (misses) => { const q = R.finish(c, c.medals[0] - 1, [], [], misses, tape, 'boat'); return [q.medal, q.record, R.medal('oval')].join(); }, few = go(Math.floor(n / 2) + 1), half = go(Math.floor(n / 2));
  t.ok(few === '0,false,0' && half === '1,true,1', `${Math.floor(n / 2) + 1} of ${n} gates missed: ${few}; ${Math.floor(n / 2)} missed: ${half}`); D.best['race:oval'] = kept.best; D.counts['race:oval:m'] = kept.m; }

// ---- restart and leave have to be held
R.on.again(); drive(60, null, (r) => r.t > 3);
s.tap('KeyR'); s.tap('KeyE'); s.run(0.2); t.ok(R.on.state === 'run', 'a tap on R or E does nothing'); t.ok(R.on.hint.text === 'Hold E to leave', 'but says that it wants to be held');
s.hold('KeyR', 0.6); t.ok(R.on.state === 'lights' && R.on.t === 0 && near(R.on.v.x, c.start.x, 0.01), 'R held starts again');
s.run(5, () => R.on.state === 'run'); s.hold('KeyE', 0.6); t.ok(!R.on && !g.act, 'E held leaves'); await land(); s.run(0.3);
t.ok(g.garage.riding && Math.hypot(g.player.x - c.start.x, g.player.z - c.start.z) < 30, 'and the boat is still there, since everybody has that one');

// ---- penalties, on courses made up for it
const water = (id, gates, more = {}) => ({ id, name: id, line: 'Test.', kind: 'water', rides: ['boat'], start: { x: 2300, z: 868, yaw: Math.PI }, gates, medals: [200, 100, 50, 40], at: { x: 2317.6, z: 786 }, ...more });
R.add(water('miss', [{ x: 2340, z: 920, w: 14 }, { x: 2300, z: 960 }]), water('must', [{ x: 2340, z: 920, w: 14, must: true }, { x: 2300, z: 960 }]), water('rule', [{ x: 2300, z: 910, rule: () => 'Hat off' }, { x: 2300, z: 960 }]), water('way', [{ x: 2300, z: 700 }]),
  water('swan', [{ x: 2300, z: 890 }, { x: 2300, z: 910 }], { rides: ['swan'] }), water('later', [{ x: 2300, z: 910 }], { after: 'oval' }), water('old', [{ x: 2300, z: 910 }], { key: 'buoys-test' }));
const straight = Array(200).fill(['KeyW']);
for (const id of ['miss', 'rule']) { R.begin(id, false); await land(); drive(60, straight, null, 30); const q = R.on.result, off = id === 'miss' ? 33 : 0; t.ok(q && q.misses === 1 && near(q.time - R.on.t, 3 + (2 * off) / 21, 0.1), `${id}: one mistake costs ${(q.time - R.on.t).toFixed(2)} s`); s.run(0.6); }
R.begin('must', false); await land(); drive(60, straight, null, 12); t.ok(R.on.state === 'run' && R.on.next === 0 && R.on.misses === 0, 'a turning point cannot be left out'); R.leave(); await land();
R.begin('way', false); await land(); { let said = ''; const run = R.panel.run.bind(R.panel); R.panel.run = (r, h, ...a) => { if (h?.hot) said = h.text; run(r, h, ...a); }; drive(60, straight, null, 6); R.panel.run = run; t.ok(/Wrong way/.test(said), `going away from the gate is told (${said})`); } R.leave(); await land();

// ---- lent boats, locked courses, old records
{ const n = D.xp; D.xp = 0; R.begin('swan', false); await land(); t.ok(R.on.v.def.id === 'swan' && !g.unlocked(R.on.v.def), 'a swan boat is lent to whoever has none'); drive(60, null, null, 60); t.ok(R.on.state === 'over', 'and gets round');
D.xp = 0; s.run(0.6); s.tap('KeyE'); await land(); s.run(0.3); t.ok(!R.on && !g.garage.current && !g.player.swimming && Math.hypot(g.player.x - 2317.6, g.player.z - 786) < 5, 'afterward one stands on the jetty again, not in the water'); D.xp = n; }
{ const m = R.medal('oval'), b = D.best['race:oval']; D.best['race:oval'] = 500; R.open('later'); t.ok(!R.card && /gold on First laps/.test(R.locked('later')), 'a course can wait for gold on another'); D.best['race:oval'] = 10; t.ok(!R.locked('later'), 'and opens with it'); D.best['race:oval'] = b; t.ok(R.medal('oval') === m, 'medals follow the best time'); }
D.best['buoys-test'] = 61.5; t.ok(R.best('old') === 61.5, 'a course can go on with an old record');

// ---- other ways to move
R.add(
  { id: 'fly', name: 'Fly', line: 'Test.', kind: 'air', rides: ['jetpack'], start: { x: 2300, z: 868, yaw: Math.PI, y: 25, v: 10 }, medals: [90, 60, 40, 30], at: { x: 2317.6, z: 786 }, gates: [{ x: 2300, z: 920, y: [18, 32], w: 14, mark: 'pylons' }, { x: 2300, z: 980, y: [30, 42], w: 12, mark: 'ring' }, { x: 2300, z: 1040, y: [28, 44], w: 24, mark: 'arch' }] },
  { id: 'pedal', name: 'Pedal', line: 'Test.', kind: 'ground', rides: ['bike'], w: 8, mark: 'line', start: { x: 2280, z: 740, yaw: -1.4 }, medals: [90, 60, 40, 30], at: { x: 2280, z: 742 }, gates: [{ x: 2320, z: 735 }, { x: 2380, z: 740 }] },
  { id: 'run', name: 'Run', line: 'Test.', kind: 'foot', rides: [], w: 6, mark: 'line', start: { x: 2280, z: 740, yaw: -1.4 }, medals: [90, 60, 40, 30], at: { x: 2280, z: 742 }, gates: [{ x: 2320, z: 735 }, { x: 2380, z: 740 }] });
for (const id of ['fly', 'pedal', 'run']) { R.begin(id, true); await land(); const r = R.on, y0 = r.v?.y; drive(60, null, null, 90); if (r.state !== 'over') console.log('     ', r.state, g.player.x, g.player.y, g.player.z, g.player.vx, r.next, r.v?.speed); t.ok(r.state === 'over' && r.misses === 0, `${id}: finished in ${r.result?.time} s, ${r.misses} missed${id === 'fly' ? `, begun at ${y0?.toFixed(0)} m` : ''}`); s.run(1); if (id !== 'fly') { r.again(); drive(60, null, null, 90); t.ok(R.on.rival && R.on.state === 'over', `${id}: again, with a ghost`); } R.leave(); await land(); s.run(0.3); t.ok(!g.act && Math.hypot(g.player.x - R.find(id).at.x, g.player.z - R.find(id).at.z) < 110 && !g.player.swimming, `${id}: left on dry ground`); }

// ---- whatever else can happen in the middle of it
R.begin('oval', false); await land(); drive(60, null, (r) => r.t > 2);
{ const r = R.on, q = r.t; I.active = false; s.run(1); I.active = true; t.ok(near(r.t, q, 0.001), 'an open menu stops the clock'); }
await s.go(500, 900); s.run(0.3); t.ok(!R.on && !g.act && !document.body.classList.contains('racing'), 'a teleport ends it and leaves nothing behind');
R.begin('oval', false); await land(); drive(60, null, (r) => r.t > 1); g.garage.retire(true); s.run(0.2); t.ok(!R.on && !g.act, 'losing the boat ends it');
t.ok(!g.stage.scene.children.some((o) => o.name === 'race'), 'no marks stay in the world');

// ---- what a ghost looks like: the figure on it sits, and is not left standing the way it was modelled, with its arms out
{
  const size = (id) => { const q = new Shade(id, s.store.data.look, 0xffffff), G = q.root.children[0].geometry; G.computeBoundingBox(); const B = G.boundingBox, ok = Array.from(G.attributes.position.array).every(Number.isFinite) && G.index.count > 300; q.dispose(); return ok ? [B.max.z - B.min.z, B.max.y] : [9, 9]; };
  const [w, h] = size('jetski'), [W, H] = size('boat'), [a, b] = size(null);
  t.ok(w < 1.35 && h < 2 && W < 2.6 && H < 2.1 && a < 1 && b > 1.6 && b < 2.1, `a ghost sits on its jet ski (${w.toFixed(2)} m wide, ${h.toFixed(2)} high), in its boat (${W.toFixed(2)}, ${H.toFixed(2)}), and stands on its feet (${a.toFixed(2)}, ${b.toFixed(2)})`);
}

// ---- the shelf of ghosts
{
  const tape = new Tape(); for (let i = 0; i <= 60 * 300; i++) tape.add(i / 60, { x: i * 0.3, y: 0, z: Math.sin(i / 100) * 50, yaw: i / 50, pitch: 0.1, roll: -0.2 });
  const run = { t: 300, s: [], ride: 'boat', ...tape.pack() }, p = new Replay(run); let worst = 0;
  for (let i = 0; i < 280; i += 0.37) { const q = p.at(i); worst = Math.max(worst, Math.hypot(q.x - i * 18, q.z - Math.sin((i * 60) / 100) * 50)); }
  t.ok(worst < 0.6 && run.hz === 4, `five minutes at 18 m/s come back within ${worst.toFixed(2)} m, ${(run.d.length / 1024).toFixed(1)} KB`);
  const shelf = new Shelf(); for (let i = 0; i < 90; i++) shelf.set(`x${i}`, run);
  t.ok(localStorage.getItem('chicago-sim.ghosts').length <= 600000 && shelf.get('x89') && !shelf.get('x0'), 'the shelf keeps to its size, the oldest go first');
  localStorage.setItem('chicago-sim.ghosts', '{"a":{"t":1},"b":5}'); t.ok(!new Shelf().get('a'), 'a broken ghost is ignored');
  localStorage.setItem('chicago-sim.ghosts', 'no'); t.ok(!new Shelf().get('a'), 'and a broken shelf too');
}
t.done();
