// The two o'clock rush: rules and numbers with simulated players, then whole shifts in the real game, every way out of it, and what it leaves behind.
import { boot, pause, suite } from './boot.mjs';
import { audio } from '../../src/core/audio';
import { night } from '../../src/landmarks/wieners';
import { HUT } from '../../src/landmarks/wieners/rush/place';
import { BLIND, Chart, CHORUS, N, ORDERS } from '../../src/landmarks/wieners/rush/orders';
import { bpm, Ear, reach, Shift } from '../../src/landmarks/wieners/rush/shift';
import { hop } from '../../src/landmarks/wieners/rush/scene';
import { middle, play, PLAYERS, random } from './rushbot.mjs';

const t = suite('rush'), runs = 120, many = (who, o = {}, n = runs) => Array.from({ length: n }, (_, i) => play(who, i + 1, { most: 60, ...o }).served), medal = (n) => ['none', 'bronze', 'silver', 'gold'][[12, 24, 40].filter((m) => n >= m).length];

// ------------------------------------------------------------------------ rules --
{
  const a = many(PLAYERS.perfect, {}, 5), b = many(PLAYERS['sd 40']), c = many(PLAYERS['sd 90']), d = many({}, { any: (q, r) => q - Math.log(1 - r()) / 3 }), e = many({}, { any: (q) => q + 0.125 });
  t.ok(medal(middle(a)) === 'gold' && medal(middle(b)) === 'silver' && medal(middle(c)) === 'bronze' && Math.max(...d, ...e) < 6, `medals for no scatter, 40 ms, 90 ms, chance, hammering: ${middle(a)}, ${middle(b)}, ${middle(c)}, ${middle(d)} (at most ${Math.max(...d)}), ${middle(e)}`);
  const p = Object.fromEntries(['first time', 'casual', 'regular', 'good', 'expert'].map((k) => [k, middle(many(PLAYERS[k]))])), l = Object.values(p);
  t.ok(l.every((v, i) => !i || v > l[i - 1]) && p.casual >= 12 && p.casual < 24 && p.good >= 24 && p.expert >= 40, `players who also forget things: ${Object.entries(p).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  const late = middle(many({ sd: 0.04, late: 0.07 })), early = middle(many({ sd: 0.04, late: -0.06 })), radio = middle(many({ sd: 0.04, late: 0.2 }));
  t.ok(Math.abs(late - middle(b)) < 4 && Math.abs(early - middle(b)) < 4, `a machine that is 70 ms late or a player 60 ms early gets the same: ${late}, ${early} (and somebody who follows earphones that are 0.2 s late still ${radio})`);
  const same = [1 / 30, 1 / 60, 1 / 144].map((dt) => Array.from({ length: 40 }, (_, i) => play(PLAYERS.regular, i + 1, { dt }).served).join());
  t.ok(same[0] === same[1] && same[1] === same[2], '30, 60 and 144 pictures a second give the same result, shift for shift');
}
{
  // What comes in a shift.
  const seen = new Set(), reds = [], kids = [], level = []; let twice = 0, plain = 0, refrain = true;
  for (let i = 0; i < 60; i++) { const c = new Chart(random(i + 1), false); let was = null; for (let n = 0; n < 60; n++) { const j = c.job(n); seen.add(j.order.line); if (j.red === 'and') { reds.push(n); if (j.order.line === '.......') plain++; } if (j.red === 'kid') kids.push(n); if (was === j.order) twice++; was = j.order; (level[Math.floor(n / CHORUS)] ??= []).push(j.order.level); if (n % CHORUS === CHORUS - 1 && !j.red && j.order.level) refrain = false; } }
  const mean = level.map((l) => l.reduce((a, b) => a + b, 0) / l.length);
  t.ok(seen.size === 24 && ORDERS.length === 24, `all ${seen.size} orders come up`);
  t.ok(!twice && refrain && mean.slice(1, 5).every((v, i) => v > mean[i]), `never the same twice in a row, "everything" at the end of every round, and harder round by round (${mean.slice(0, 6).map((v) => v.toFixed(1)).join(', ')})`);
  t.ok(Math.min(...reds) >= 9 && Math.min(...kids) >= 15 && kids.length > 100 && !plain, `the bottle from dog ${Math.min(...reds) + 1} on, a child from ${Math.min(...kids) + 1} on, and a grown-up never says it to a plain one`);
  const f = new Chart(random(3), true), first = Array.from({ length: 12 }, (_, n) => f.job(n).order.line);
  t.ok(first.slice(0, 3).every((l) => l === 'xxxxxxx') && first[3] === 'xx.xxxx' && first.slice(4).every((l) => l !== 'xx.xxxx'), 'the first shift ever begins with everything three times, then the onion is left out');
}
{
  const at = [0, 11, 23, 39], W = at.map((n) => Math.round(reach(60 / bpm(n)) * 1000)); let clear = true; for (let n = 0; n < 90; n++) if (reach(60 / bpm(n)) >= 0.42 * (60 / bpm(n))) clear = false;
  t.ok(clear && W.every((v, i) => !i || v < W[i - 1]) && W[3] > 55, `the window gets narrower: ${W.map((v, i) => `${v} ms at dog ${at[i] + 1}`).join(', ')}, and never touches the next tub`);
  // Where the picture has the dog is where the judge has it.
  let off = 0; for (let i = 0; i <= 6; i++) { const [s, y] = hop(i); off = Math.max(off, Math.abs(s - i), y); const [q, z] = hop(i - 1e-4); off = Math.max(off, Math.abs(q - i) - 1e-3, z - 1e-3); }
  t.ok(off < 1e-3, `on the beat the dog lies exactly at its tub (${off.toFixed(5)} tubs off)`);
}
/** A shift of its own with these jobs. */
const bench = (jobs) => { const c = { job: (n) => jobs[n % jobs.length], other: (j) => j }, e = new Ear(); for (let i = 0; i < 8; i++) e.hear(0); return new Shift(c, e, 1); };
const everything = { order: ORDERS[0] }, by = (l) => ORDERS.find((o) => o.line === l);
const dress = (s, b, skip = [], extra = []) => { const all = [...b.job.order.line].flatMap((c, i) => (c === 'x' && !skip.includes(i) ? [i] : [])).concat(extra).sort((x, y) => x - y); for (const i of all) { s.press(b.at + i * b.beat); s.to(b.at + i * b.beat); } s.to(b.at + 7.02 * b.beat); };
{
  const s = bench([everything, { ...everything, red: 'and' }]); s.to(s.now.at + 4 * s.now.beat); dress(s, s.now.job ? s.now : s.then);
  const b = s.then; s.to(b.at - 0.1); for (const i of [0, 1, 2, 3]) { s.press(b.at + i * b.beat); s.to(b.at + i * b.beat); } s.press(b.at + 3.5 * b.beat); s.to(b.at + 3.6 * b.beat);
  const red = s.news.splice(0).some((e) => e.what === 'red' && !e.right), two = s.back, calls = !s.now.job && s.now.at > b.at + 3.5 * b.beat + 1.5;
  t.ok(red && two === 2 && s.ketchup === 1 && calls && !s.over, 'ketchup counts double, stops everything, and then Ro calls the next one');
  const n = s.then; s.to(n.at - 0.05); s.to(n.at + 7.02 * n.beat); t.ok(s.over && s.back === 3, 'three sent back, and it is over');
}
{
  const kid = { order: by('.......'), red: 'kid' }, one = (press) => { const s = bench([everything, kid, everything]); let b = s.then; s.to(b.at - 0.1); dress(s, b); b = s.then; s.to(b.at - 0.05); if (press) { s.press(b.at + 3.5 * b.beat); } s.to(b.at + 7.02 * b.beat); return [s.served, s.back]; };
  t.ok(one(true).join() === '2,0' && one(false).join() === '1,1', 'a child gets its ketchup on the half beat, and sends the dog back without it');
  const s = bench([everything]); let b = s.then; s.to(b.at - 0.1); dress(s, b, [2]); const miss = [s.served, s.back, b.bad]; b = s.then; s.to(b.at - 0.05); s.press(b.at + 0.5 * b.beat); dress(s, b); const stray = [s.served, s.back]; b = s.then; s.to(b.at - 0.05); s.press(b.at + 0.02); dress(s, b);
  t.ok(miss.join() === '0,1,2' && stray.join() === '1,1' && s.served === 2, 'one missing sends it back; one beside the tubs or twice into the same tub does not');
}

// --------------------------------------------------------------------- the real game --
const s = await boot({ radius: 200, time: '2026-12-19T01:30:00-06:00', save: { quests: {}, best: {}, counts: {} } }), g = s.game, D = s.store.data;
const R = night.on, at = async (x = 1.35, z = -8.95) => { const [X, , Z] = HUT.world(x, 0, z); await s.put(X, Z, HUT.yaw(-1, 0)); s.run(0.3); }, label = () => { s.frame(); return g.prompts.current?.label ?? ''; };
R.patient = true; let q = 5; R.rnd = () => (q = (q * 16807) % 2147483647) / 2147483647;
/** One picture; the player presses where it was ordered, `bad` tells which dogs go wrong. */
const done = new Set(); let on = null; const step = (dt = 1 / 60, bad = () => false) => { const c = R.shift, T = R.T + dt; let hit = false; if (c !== on) { on = c; done.clear(); } if (c && !c.over) for (const b of [c.now, c.then]) if (b?.job) { for (let i = 0; i < N; i++) { const w = b.at + i * b.beat, k = `${b.at}:${i}`; if (w <= T && w > T - 0.3 && !done.has(k)) { done.add(k); if (b.job.order.line[i] === 'x' && !(bad(b) && i === b.job.order.line.indexOf('x'))) hit = true; } } const w = b.at + 3.5 * b.beat, k = `${b.at}:r`; if (b.job.red === 'kid' && w <= T && !done.has(k)) { done.add(k); if (!bad(b)) hit = true; } } if (hit) { s.input.set('Space', true); R.button.fake = 0; } s.frame(dt); if (hit) s.input.set('Space', false); };
const until = (f, most = 400, bad) => { for (let i = 0; i < most * 60; i++) { if (f()) return true; step(1 / 60, bad); } return false; };
const clean = () => !g.act && !R.on && !R.shift && !document.body.classList.contains('rush') && (!R.scene || R.scene.crowd.all.length === 6);
{
  await at(); const lines = R.scene.crowd.on, l = label(), back = Math.hypot(...HUT.local(g.locals.list?.[0]?.x ?? 0, 0, 0)) > 0;
  t.ok(lines && l === 'Put on the paper hat' && back, `at half past one there is a line, and a hat on the shelf: "${l}"`);
  await at(1.4, -7.6); t.ok(label() === 'Order', 'and one can still order at the other end of the window');
  await at(); label(); s.tap('KeyE'); const on = R.on && g.act?.game === 'rush' && g.act.music === 'none', keys = g.act.keys.map((k) => k.code).join();
  t.ok(on && keys === 'Space,KeyE' && g.prompts.current === null, `E puts it on: one button and a way out (${keys})`);
  const first = R.shift.now; let ok = until(() => R.T >= first.at, 8); t.ok(ok && first.at < 5, `Ro calls after ${first.at.toFixed(1)} s`);
  // Twelve in a row, then three bad ones.
  const x0 = D.xp; until(() => R.shift.served >= 13, 200); const twelve = R.shift.served; until(() => R.shift.over, 60, () => true); until(() => R.carded, 10);
  t.ok(twelve === 13 && R.shift.over && R.shift.back >= 3, `thirteen served without a mistake, then it goes wrong and ends (${R.shift.served})`);
  t.ok(D.best.rush === R.shift.served && g.quests.has('rush') && D.xp - x0 >= 150 + 20 + 30, `the result is kept, the quest is done, ${D.xp - x0} XP`);
  t.ok(g.games.medal('rush') === 1 && R.scene.best.mesh.visible, 'bronze, and the pole sign knows it');
  const n = R.shift; s.run(0.8); s.tap('Space'); t.ok(R.shift !== n && !R.shift.over && R.shift.now.at - R.T < 1, 'Space begins the next one within a second');
  s.tap('KeyE'); t.ok(clean(), 'E leaves');
}
{
  // Out at any beat, in every way.
  const ways = { E: () => s.tap('KeyE'), teleport: async () => { g.goTo(700, -900); for (let i = 0; i < 3000 && !g.settled; i++) { s.frame(); await pause(); } }, 'another act': () => { g.act = { update() {} }; g.act = null; }, 'the start over': () => g.leaveAct() }, bad = []; let n = 0;
  const scene = () => s.stage.scene.children.length, fov = s.stage.camera.fov, rooms = g.rooms.list.length;
  for (const [name, out] of Object.entries(ways)) for (const after of name === 'E' ? [0.05, 1.1, 2.4, 4.3, 6.8, 9.1, 11.7] : [0.6, 5.2, 8.3]) {
    await at(); R.begin(); const T = R.T + after; until(() => R.T >= T, 20); await out(); n++; s.stage.lens(); s.frame();
    if (!clean() || Math.abs(s.stage.camera.fov - fov) > 8 || g.rooms.list.length !== rooms) bad.push(`${name} after ${after} s`);
  }
  t.ok(!bad.length, `${n} times out in the middle, nothing left behind ${bad.join('; ')}`); void scene;
}
{
  // A menu in the middle: Ro says wait, the same dog comes again with another order, and nothing is lost.
  await at(); R.begin(); until(() => R.shift.served === 4, 60); const c = R.shift; until(() => c.now.job && c.now.ok === null && R.T > c.now.at + 3.2 * c.now.beat, 10); const was = [c.now.n, c.now.job.order.line, c.back, R.T];
  s.input.active = false; s.input.clear(); s.run(3); const still = R.T === was[3]; s.input.active = true; step(); const call = !c.now.job && c.then.n === was[0] && c.now.at > R.T + 1;
  t.ok(still && call && c.back === was[2], `a menu stops the clock; then Ro calls dog ${was[0] + 1} once more (${c.now.n}, ${c.then.n}, ${c.back})`);
  until(() => c.served === 7, 60); t.ok(c.served === 7 && !c.back, `and the shift goes on (${c.served} served, ${c.back} back)`);
  until(() => c.now.job && R.T > c.now.at + 2 * c.now.beat, 20, () => true); until(() => c.now.bad >= 0, 10, () => true); const b0 = c.back; s.input.active = false; s.run(1); s.input.active = true; step(); t.ok(c.back === b0 + 1, 'a dog that was already wrong stays wrong');
  s.tap('KeyE'); t.ok(clean() && (D.best.rush ?? 0) >= 13, 'leaving keeps the best');
}
{
  // What one shift leaves in memory must not reach into the next one: what Ro said last, somebody who was just walking off, a card nobody has read yet.
  await at(); s.run(0.2); const spots = () => R.scene.crowd.all.map((o) => HUT.local(o.p.x, o.p.y, o.p.z).map((v) => v.toFixed(1)).join()).sort().join(' '), rest = spots();
  R.begin(); until(() => R.shift.now.job?.red === 'and', 120); const b = R.shift.now; until(() => R.T > b.at + 3.5 * b.beat - 0.02, 9); R.shift.press(b.at + 3.5 * b.beat + R.ear.late); step(); const told = R.sayText.textContent; s.tap('KeyE'); s.run(60);
  t.ok(told === 'Not in this city.' && spots() === rest, `after a shift that was broken off everybody stands where they stood (${told})`);
  R.begin(); const c = R.shift.now; until(() => R.T > c.at + 0.5, 9); t.ok(R.sayText.textContent === c.next.order.long || R.sayText.textContent === c.next.order.short, `and in the next one Ro calls the first order: "${R.sayText.textContent}"`);
  until(() => R.shift.over, 60, () => true); until(() => R.carded, 10); const o = R.shift; s.tap('Space'); const early = R.shift === o; s.run(0.7); s.tap('Space'); t.ok(early && R.shift !== o, 'whoever still presses when the card comes does not miss it'); s.tap('KeyE');
}
{
  // A sound clock that stands still, as when the headphones are pulled out: one break. If it never runs again, the shift goes on without it.
  const node = new Proxy(() => {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : node), apply: () => node, set: () => true }), clock = { t: 0, runs: true }, c = new Proxy({}, { get: (_, k) => ({ currentTime: clock.t, state: 'running', sampleRate: 50, outputLatency: 0, baseLatency: 0, createBuffer: () => ({ getChannelData: () => new Float32Array(100) }) })[k] ?? node });
  Object.defineProperties(audio, { on: { get: () => true, configurable: true }, desk: { get: () => ({ c, out: node }), configurable: true } }); R.patient = false; const waits = []; const wait = R.wait; R.wait = function () { waits.push(R.T); wait.call(this); };
  const go = (sec, runs) => { const T = R.T + sec; waits.length = 0; while (R.T < T && R.shift && !R.shift.over) { if (runs) clock.t += 1 / 60; step(); } return waits.length; };
  await at(); R.begin(); const well = go(12, true), once = go(1, false), again = go(6, true), n = R.shift.served, dead = go(20, false), more = R.shift.served - n; R.wait = wait; delete audio.on; delete audio.desk; R.patient = true;
  t.ok(!well && once === 1 && !again && dead === 1 && more >= 2, `the clock of the sound runs: ${well} breaks, stops for a second: ${once}, runs again: ${again}, never again: ${dead}, and ${more} more are served`); s.tap('KeyE');
}
{
  // Whoever stands at the window is whose hot dog is on the counter, whatever happened before: a child there is the only sign that ketchup is allowed.
  const line = async (name, spoil) => {
    await at(); R.begin(); const c = R.shift, seen = new Set(), wrong = []; let kids = 0, n = 0;
    until(() => { const b = c.now; if (b.job && !seen.has(b) && b.stop === undefined && R.T > b.at + 3.3 * b.beat) { seen.add(b); n++; const kid = b.job.red === 'kid', o = R.scene.crowd.front, near = HUT.local(o.p.x, o.p.y, o.p.z)[0] < 0.9; if (kid) kids++; if (o.kid !== kid || (kid && !near)) wrong.push(`dog ${b.n + 1}: ${kid ? 'a child' : 'nobody small'} was meant, ${o.kid ? 'a child' : 'a grown-up'} ${near ? 'is there' : 'is on the way'}`); } spoil(c); return c.over || c.served >= 32; }, 400);
    s.tap('KeyE'); return [name, n, kids, wrong];
  };
  let did = 0; const calm = await line('nothing', () => {}); did = 0;
  const red = await line('the bottle at dog 10 or so', (c) => { const b = c.now; if (!did && b.job?.red === 'and' && R.T > b.at + 3.45 * b.beat) { did = 1; c.press(b.at + 3.5 * b.beat + R.ear.late); } }); did = 0;
  const menu = await line('a menu during a wrong one', (c) => { const b = c.now; if (!did && b.n === 12 && b.ok === null && R.T > b.at + 2.2 * b.beat) { did = 1; b.bad = 1; s.input.active = false; s.run(1); s.input.active = true; } });
  t.ok([calm, red, menu].every(([, n, kids, wrong]) => n > 25 && kids > 0 && !wrong.length), `whoever is at the window is whose hot dog it is: ${[calm, red, menu].map(([name, n, kids, wrong]) => `${name}: ${n} dogs, ${kids} children${wrong.length ? `, wrong: ${wrong.slice(0, 3).join('; ')}` : ''}`).join(' | ')}`);
}
{
  // By day there is a hat only for those who can order, and an old save has no idea of any of this.
  s.conditions.time = new Date('2026-06-21T13:00:00-05:00'); s.conditions.snow = s.conditions.snowCover = 0; await at(); s.run(1); const none = label(); D.quests.hotdog = 1; const hat = label();
  t.ok(none !== 'Put on the paper hat' && hat === 'Put on the paper hat' && !R.scene.crowd.on, `at noon "${none || 'nothing'}", and "${hat}" once the quest at the window is done`);
  s.tap('KeyE'); until(() => R.shift?.served >= 3, 60); t.ok(R.shift?.served === 3 && R.scene.crowd.on, `then it works at noon too, and people come (${R.shift?.served}, ${R.scene.crowd.on})`); s.tap('KeyE'); s.run(0.2); t.ok(!R.scene.crowd.on, 'and go');
}
t.done();
