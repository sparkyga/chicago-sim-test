// Trains on the windows of a tower: the rules, the wall, and a whole evening with somebody who cannot sleep.
import { boot, dice, pause, suite } from './boot.mjs';
import { HIGH, Loop, WIDE } from '../../src/landmarks/arcade/loop';
import { width, write } from '../../src/landmarks/arcade/letters';
import { COLOUR, TOWER, WALLS } from '../../src/landmarks/arcade/wall';
import { KID, seat } from '../../src/landmarks/arcade/fourteen';

const t = suite('fourteen');
// ---- the rules
const near = (a, b) => { const x = Math.abs((a % WIDE) - (b % WIDE)), y = Math.abs(Math.floor(a / WIDE) - Math.floor(b / WIDE)); return Math.min(x, WIDE - x) + Math.min(y, HIGH - y); };
/** Goes for the passenger and avoids what it sees one window ahead, but looks only after `slow` seconds, and gives a wrong answer now and then. */
function play(seed, fps, { slow = 0, wrong = 0, wild = false, most = 1e9 } = {}) {
  const L = new Loop(seed), r = dice(seed + 7), dt = 1 / fps; let look = 0, time = 0;
  L.turn(0);
  while (!L.over && L.cars < most && time < 900) {
    time += dt; look -= dt;
    L.run(dt, () => { if (slow === 0) look = 0; });
    if (look > 0 || L.over) continue;
    look = slow || dt;
    if (wild) { if (r() < 0.2) L.turn(Math.floor(r() * 4)); continue; }
    if (r() < wrong) continue;
    const on = new Set(L.train.slice(0, -1)), open = (c) => { const S = [c], q = new Set(S); while (S.length && q.size < L.train.length + 6) { const d = S.pop(); for (let w = 0; w < 4; w++) { const n = Loop.next(d, w); if (!on.has(n) && !q.has(n)) { q.add(n); S.push(n); } } } return q.size; };
    let best = null, bd = 1e9;
    for (let w = 0; w < 4; w++) { if ((w + 2) % 4 === L.way && L.cars) continue; const n = Loop.next(L.train[0], w); if (on.has(n)) continue; const d = near(n, L.rider) + (open(n) < L.train.length ? 500 : 0); if (d < bd) { bd = d; best = w; } }
    if (best !== null) L.turn(best);
  }
  return { cars: L.cars, time, L };
}
{
  const L = new Loop(3), at = L.train[0]; L.run(5); t.ok(L.train[0] === at, 'the train waits for the first direction');
  L.turn(1); L.run(0.1001); t.ok(L.train[0] === Loop.next(at, 1), 'and then it leaves'); L.turn(0); L.turn(3); L.run(0.4001); t.ok(L.train[0] === Loop.next(Loop.next(Loop.next(at, 1), 0), 3), 'two turns within one step both count');
  const e = new Loop(1); e.train[0] = Loop.at(WIDE - 1, 3); e.rider = 0; e.turn(1); e.run(0.11); t.ok(e.train[0] === Loop.at(0, 3), 'what leaves on the right comes in on the left');
  const b = new Loop(1); b.train.splice(0, 1, 40, 28, 16); b.turn(0); b.run(0.11); b.turn(2); b.run(0.3); t.ok(!b.over, 'a train does not turn on the spot');
  const c = new Loop(1); c.train.splice(0, 1, 40, 41, 53, 52); c.rider = 300; c.turn(0); c.run(0.11); t.ok(!c.over && c.train[0] === 52, 'the window the last car leaves is free');
  const d = new Loop(1); d.train.splice(0, 1, 40, 41, 53, 52, 51); d.rider = 300; d.turn(0); d.run(0.11); t.ok(d.over && d.cars === 4, 'hitting the own train ends it');
  const f = new Loop(1); f.train.length = 0; for (let y = 0; y < HIGH; y++) for (let x = 0; x < WIDE; x++) f.train.push(Loop.at(y % 2 ? WIDE - 1 - x : x, y)); f.rider = f.train.shift(); f.turn(3); f.way = 3; f.run(0.2); t.ok(f.over && f.full && f.cars === WIDE * HIGH - 1, `a full wall of ${WIDE * HIGH} ends it, and says so`);
  const s = new Loop(1); const v = []; for (const n of [0, 5, 10, 15, 40]) { s.train.length = n + 1; v.push(s.speed); } t.ok(v[0] === 5 && v[1] === 6.25 && v.at(-1) === 10, `speeds ${v.map((q) => q.toFixed(1)).join(', ')}`);
  const low = Array.from({ length: 60 }, (_, i) => play(i + 1, 60, { most: 6 })).length; const P = new Loop(9, 5); let lowest = 99; for (let i = 0; i < 400; i++) { P.train.splice(0, 99, P.rider < 0 ? 0 : Loop.next(P.rider, 2)); P.way = 0; P.going = true; P.run(1 / P.speed + 1e-6); lowest = Math.min(lowest, Math.floor(P.rider / WIDE)); } t.ok(low === 60 && lowest >= 5, 'on an upright phone nobody waits under the thumbs');
}
{
  // The same keys at the same seconds, whatever the frames.
  const run = (fps) => { const L = new Loop(5), r = dice(4), K = Array.from({ length: 60 }, (_, i) => [0.31 + i * 0.37, Math.floor(r() * 4)]); let T = 0, i = 0; L.turn(0); while (T < 20 && !L.over) { const e = T + 1 / fps; while (i < K.length && K[i][0] <= e) { L.run(K[i][0] - T); T = K[i][0]; L.turn(K[i++][1]); } L.run(e - T); T = e; } return `${L.cars} ${L.train.join()}`; };
  t.ok(run(30) === run(60) && run(60) === run(144), 'the same game at 30, 60 and 144 frames');
  const mid = (o) => { const l = Array.from({ length: 30 }, (_, i) => play(i * 31 + 1, 60, o).cars).sort((a, b) => a - b); return l[15]; }, three = (o) => { const l = Array.from({ length: 21 }, (_, i) => Math.max(...[0, 1, 2].map((k) => play(i * 31 + k * 7 + 1, 60, o).cars))).sort((a, b) => a - b); return l[10]; }, m = { wild: three({ wild: true }), slow: three({ slow: 0.3, wrong: 0.35, most: 60 }), middle: three({ slow: 0.16, wrong: 0.2, most: 60 }), good: mid({ most: 60 }) };
  t.ok(m.wild < 10 && m.slow >= 10 && m.slow < 19 && m.middle >= 19 && m.middle < 40 && m.good >= 30, `the best of three rounds, on an ordinary evening: at random ${m.wild}, slow ${m.slow}, middling ${m.middle}, wide awake ${m.good}+ cars`);
}
// ---- the wall
const s = await boot({ settings: { life: 0 }, time: '2026-06-21T23:40:00-05:00' }), { game: G, player: P, store, conditions: C, input: I } = s, F = seat.it, night = C.time, noon = new Date('2026-06-21T13:00:00-05:00');
const named = () => s.game.games.list.some((q) => q.id === 'loop'); t.ok(!named() && !s.store.data.quests.fourteen, 'nobody finds the secret in the list of games');
await s.put(1930, 965, 0);
{
  const found = [], root = s.world.root; root.updateMatrixWorld(true);
  root.traverse((m) => { const a = m.geometry?.attributes; if (!a?.wuv) return; const e = m.matrixWorld.elements; for (let k = 0; k + 3 < a.position.count; k++) { const x = a.position.getX(k) + e[12], z = a.position.getZ(k) + e[14]; if (x < 1902 || x > 1947 || z < 980 || z > 1028) continue; found.push([x, z, a.position.getX(k + 1) + e[12], a.position.getZ(k + 1) + e[14], a.position.getY(k) + e[13], a.position.getY(k + 2) + e[13], a.wuv.getZ(k) / 100, a.wuv.getY(k) / 100, a.wuv.getY(k + 2) / 100, a.wuv.getW(k) / 100, a.inf.getY(k) & 3, a.inf.getZ(k), a.inf.getX(k), a.inf.getW(k), ...[0, 1, 2].map((o) => a.color.getComponent(k, o) * 255)]); } });
  const off = WALLS.filter((w) => !found.some((f) => f[12] === 11 + 16 * 2 && f[13] === 63 && COLOUR.every((c, o) => Math.abs(c - f[14 + o]) < 2) && w.slice(0, 12).every((v, i) => Math.abs(v - f[i]) < 0.03)));
  t.ok(found.length > 20 && !off.length, `all ${WALLS.length} walls lie on those of the city, in their colour${off.length ? `, but ${JSON.stringify(off[0])}` : ''}`);
  t.ok(Math.abs(TOWER.high - (89.9 - TOWER.base - 0.8) / 34) < 1e-9, 'and the floors are as high as the wall draws them');
}
// ---- an evening
const pages = [], page = F.page.bind(F); let last = -9, quick = 9, now = 0; F.page = (l, big, c) => { pages.push(l.join(' ')); if (l.some((q) => width(q) * (big ?? 1) > 24) || l.length > 4 || write(l, 24, HIGH, big).some(([x, y]) => x < 0 || x > 23 || y < 0 || y >= HIGH)) wide.push(l.join('/')); quick = Math.min(quick, now - last); last = now; page(l, big, c); }; const wide = [];
G.each.push((dt) => { now += dt; });
const START = [2067, 655, 2.72], stand = async (x = START[0], z = START[1], yaw = START[2]) => { I.clear(); await s.put(x, z, yaw); P.pitch = 0.1; store.data.camera.foot = 'third'; };
const until = async (f, most = 60) => { for (let i = 0; i < most * 60; i++) { if (f()) return true; s.frame(); if (i % 60 === 0) await pause(); } return f(); }, rest = () => { F.rest = 0; }, offer = () => G.prompts.current?.label === 'Blink back';
await stand(); s.run(20); t.ok(!F.calls && !offer(), 'nothing blinks in the first 90 seconds');
G.claims.played = 91; s.run(0.1); F.clock = 3; let on = 0, was = false; for (let i = 0; i < 450; i++) { s.frame(); const l = F.wall.level(KID[0], KID[1]) > 1; if (l && !was) on++; was = l; } t.ok(on === 5, `then it knocks ${on} times in seven and a half seconds`);
s.run(1); t.ok(offer(), 'whoever looks may blink back'); t.ok(G.quests.hinted({ id: 'fourteen', hint: 'x' }) || (s.run(8), G.quests.hinted({ id: 'fourteen', hint: 'x' })), 'and the journal has a hint');
P.yaw += 1.6; s.run(3); t.ok(!offer(), 'not with the back to it');
{ const no = []; for (const foot of ['third', 'first']) for (const [x, z] of [[2067, 655], [2066, 652], [2068, 658], [2060, 620], [2075, 600], [2110, 620]]) { await stand(x, z); store.data.camera.foot = foot; s.run(3); if (!offer()) no.push(`${x}, ${z} ${foot}`); } t.ok(!no.length, `no tree hides it from the start of a new game and along the path${no.length ? `, but from ${no.join('; ')}` : ''}`); store.data.camera.foot = 'third'; } await stand(2100, 700); s.run(4); t.ok(!offer(), 'nor under a maple'); await stand(2146, 601, 2.62); s.run(4); t.ok(offer(), 'but from the beach');
C.visibility = 900; await stand(); s.run(4); t.ok(!F.calls && !offer() && !F.wall.busy, 'not in fog'); C.visibility = 16000; C.time = noon; s.run(4); t.ok(!F.calls && !F.wall.busy && F.paper.visible === false, 'not by day'); C.time = night;
// answers
const flash = (gap) => { s.tap('KeyF'); s.run(gap - 2 / 60); s.tap('KeyF'); };
F.shut = false; s.run(1); { const real = performance.now; let T = real.call(performance); performance.now = () => T; G.each.push((dt) => { T += dt * 1000; }); }
s.tap('KeyF'); s.run(3); t.ok(!G.act, 'one flash is no answer'); s.tap('KeyF'); s.run(3); s.tap('KeyF'); t.ok(!G.act, 'nor are two that are far apart'); s.run(3); flash(0.4); t.ok(G.act === F.act && !!F.act, 'two flashes are');
s.tap('KeyE'); s.run(0.2); t.ok(!G.act && !F.wall.busy && s.stage.zoom === 0, 'E leaves at once, and the tower is as before'); s.run(3); t.ok(!F.calls, 'then it is quiet for a while'); s.run(150); t.ok(F.calls, 'and calls again');
G.onEmote.forEach((f) => f('clap')); s.run(1.4); t.ok(!!G.act, 'clapping is an answer too'); G.leaveAct(); rest();
delete store.data.counts['fourteen:nights'];
// a first evening, played badly, and somebody moves
const lose = async (cars) => { await until(() => F.stage === 'play', 40); const L = F.game; L.turn(0); for (let i = 0; i < cars; i++) L.train.push(Loop.next(L.train.at(-1), 2)); s.run(0.2); L.over = true; s.run(0.05); };
const visit = async () => { rest(); await stand(); await until(offer, 12); s.tap('KeyE'); return !!G.act; };
pages.length = 0; t.ok(await visit(), 'the first evening begins'); for (let r = 0; r < 3; r++) await lose(4 + r);
await until(() => F.stage === 'still', 40); t.ok(F.wall.level(0, 20) === 0 && G.act.keys.length === 0, 'mom is up, and the building is ordinary'); s.run(4); s.tap('Space'); await until(() => !G.act, 40);
t.ok(['HI', 'I AM ON 14', 'BLUE WANTS A RIDE', '4 CARS', 'I GOT 19', 'AGAIN', '6 CARS', 'MOM IS UP', 'ACT LIKE A BUILD- ING'].every((p) => pages.includes(p)), `it says ${pages.slice(0, 8).join(', ')} and so on`); t.ok(!G.quests.has('fourteen') && G.games.best('loop') === 6 && !F.wall.busy, `the best round counts, ${G.games.best('loop')} cars, and one evening is not enough`);
// the second one is won, with nobody moving; everything is skipped
pages.length = 0; quick = 9; await visit(); const hurry = (f) => until(() => { if (F.stage === 'show') s.tap('Space'); return f(); }, 60); await hurry(() => F.stage === 'play'); await lose(21); await hurry(() => F.stage === 'still'); await until(() => !G.act, 40);
t.ok(pages.includes('SHE WAVED') && pages.includes('YOU WIN') && !pages.includes('AGAIN'), 'the next evening knows that somebody moved, and a win ends it'); t.ok(G.quests.has('fourteen') && store.data.counts['fourteen:best'] === 19, 'the quest is done, and their best has grown, two below'); t.ok(quick > 0.4, `whoever hurries sees a page for ${quick.toFixed(2)} s at least`);
pages.length = 0; await visit(); await lose(26); await until(() => !G.act, 60); t.ok(pages.includes('NICE ACTING') && pages.includes('THEY SAID SURE') && store.data.counts['fourteen:best'] === 28, 'the third one: their class did not believe it, and they have practiced');
pages.length = 0; await visit(); await until(() => F.stage === 'play', 40); t.ok(pages.includes('NOW I GOT 28'), 'the fourth one brags'); 
// broken off at every step
const before = store.data.best.loop; F.game.turn(0); for (let i = 0; i < 40; i++) F.game.train.push(Loop.next(F.game.train.at(-1), 2)); s.tap('KeyE'); t.ok(!G.act && store.data.best.loop === 40 && before < 40, 'leaving in the middle of a round keeps its cars');
const clean = () => !G.act && !F.wall.busy && !F.pane.mesh.visible && !F.hall.mesh.visible && !F.torch && s.stage.zoom === 0, STAGES = [['the flashlight', () => F.t > 0.5], ['the lens', () => F.stage === 'show'], ['the pages', () => F.text.length > 0], ['the train', () => F.stage === 'play'], ['the wreck', () => F.game?.over], ['mom', () => F.stage === 'still' && F.since > 2], ['the way back', () => F.stage === 'back']], bad = [];
for (const way of ['teleport', 'daylight', 'menu']) for (const [name, at] of STAGES) {
  await visit(); const crash = G.each.push(() => { if (F.stage === 'play' && F.t > 0.3 && !['the train'].includes(name)) { F.game.going = true; F.game.over = true; } }); if (!(await until(at, 90))) bad.push(`never got to ${name}`); G.each.splice(crash - 1, 1);
  if (way === 'teleport') { await s.go(2200, 300); s.run(0.2); if (!clean()) bad.push(`${way} at ${name}`); }
  if (way === 'daylight') { C.time = noon; s.run(3); if (!clean()) bad.push(`${way} at ${name}`); C.time = night; }
  if (way === 'menu') { const stage = F.stage, T = F.t; I.active = false; s.run(3); I.active = true; if (F.stage !== stage || F.t - T > 0.1 || !G.act) bad.push(`${way} at ${name}, ${stage} ${F.stage} ${(F.t - T).toFixed(2)} ${!!G.act}`); G.leaveAct(); G.act = null; if (!clean()) bad.push(`after ${way} at ${name}`); }
}
t.ok(!bad.length, `teleport, daylight and a menu at ${STAGES.length} moments leave nothing behind${bad.length ? `: ${bad.join('; ')}` : ''}`);
t.ok(!wide.length, `every page fits on the wall${wide.length ? `, but not ${wide.join(', ')}` : ''}`);
// steering: keys, stick and finger
await visit(); await until(() => F.stage === 'play', 40); const L = F.game; s.tap('ArrowRight'); t.ok(L.way === 1, 'arrow keys steer'); s.tap('KeyW'); s.run(0.25); t.ok(L.way === 0, 'letters too'); I.stick = [-0.9, 0.1]; s.run(0.25); I.stick = [0, 0]; s.run(0.05); t.ok(L.way === 3, 'and the thumb stick'); I.touch = true; I.turn(4, 90); s.run(0.25); t.ok(L.way === 2 && Math.abs(P.yaw - F.yaw) < 1e-9, 'and a swipe, which does not turn the view'); I.touch = false; G.leaveAct();
// first person
await stand(); store.data.camera.foot = 'first'; rest(); await until(offer, 12); s.tap('KeyE'); await until(() => F.stage === 'play', 40); s.tap('KeyE'); s.run(0.5); t.ok(clean(), 'through one\'s own eyes as well');
t.ok(named(), 'whoever has played it has it there, with the best result');
t.done();
