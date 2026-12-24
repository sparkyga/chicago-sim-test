// The clock that strikes thirteen: the strokes, the still city, the way up over the geese, the winder, the end, and a minute of one's own.
import { boot, pause, suite } from './boot.mjs';
import { peek } from '../../src/landmarks/thirteen';
import { leaf } from '../../src/landmarks/thirteen/door';
import { season } from '../../src/landmarks/thirteen/hang';
import { along, back, BENCHES, END, EVERY, GEESE, HEADING, line, spot, TEN } from '../../src/landmarks/thirteen/plan';
import { NOTES } from '../../src/landmarks/thirteen/sound';
import { EMOTES } from '../../src/game/emotes';
import { QUESTS } from '../../src/game/quests';
import { U } from '../../src/render/materials';

const part = process.env.THIRTEEN ?? 'all', t = suite('thirteen'), NIGHT = '2026-12-24T22:30:00-06:00', s = await boot({ time: NIGHT }), { game: G, player: P, world: W, input } = s, on = (p) => part === 'all' || part.split(',').includes(p);
/** The drops as render/atmosphere.ts makes them, in a snowfall. */
const drops = Float32Array.from({ length: 15000 }, () => Math.random()), clean = drops.slice(), blown = { x: 3, y: 1 };
const snow = (k = 0.6) => { Object.assign(s.conditions, { snow: k, cloud: k ? 1 : 0, snowCover: k ? 0.8 : 0 }); s.stage.air.falling = { seed: { array: drops, needsUpdate: false }, u: { uKind: { value: 1 }, uAmt: { value: 0.12 + 0.88 * k }, uBlown: { value: blown } } }; };
snow();
const bench = async (i = 0) => { const [x, z] = BENCHES[i]; if (Math.hypot(P.x - x, P.z - z) > 60) await s.go(x - 1.5, z); await s.put(x - 0.8, z + 0.3, 1.2); s.run(0.6); };
const sit = async (i) => { await bench(i); s.tap('KeyE'); s.run(2.2); };
const until = (f, most = 60, each) => { let ok = f(); if (!ok) s.run(most, () => { each?.(); return (ok = f()); }, 1 / 30); return ok; };
const walk = (x, z, r = 0.3, most = 20) => { s.face(x, z); input.set('KeyW', true); const ok = until(() => { s.face(x, z); return Math.hypot(P.x - x, P.z - z) < r; }, most); input.set('KeyW', false); s.run(0.15); return ok; };
const label = () => G.prompts.current?.label, forget = () => { delete s.store.data.quests.thirteen; for (const k of Object.keys(s.store.data.counts)) if (/thirteen/.test(k)) delete s.store.data.counts[k]; };
/** Everything as before? Gives what is not. */
const left = () => [G.holding && 'the world stands', leaf.open > 0 && 'the door is open', G.ambience.hush > 0 && 'silence', peek.stage && `stage ${peek.stage}`, drops.some((v, i) => v !== clean[i]) && 'flakes are missing', peek.hang.on && 'things hang', G.avatar.carrying && 'something in the hand', G.act && 'busy',
  s.stage.scene.children.some((o) => o.name === 'hanging') && 'a mesh'].filter(Boolean).join(', ');
const still = async () => { forget(); await sit(0); if (!until(() => peek.stage === 'out', 40)) throw new Error(`no thirteenth stroke: ${[label(), !!G.act, peek.clock, peek.count, peek.minute.left, peek.flock?.part, P.x.toFixed(1), P.z.toFixed(1), Object.keys(s.store.data.counts).filter((k) => /thirt/.test(k))].join(' | ')}`); };
const jump = () => { s.face(...spot(along(TEN) + 1)); input.set('KeyW', true); s.run(0.12); input.set('Space', true); s.run(0.1); input.set('Space', false); s.run(0.72); input.set('KeyW', false); s.run(0.1); };

if (on('play')) {
  // ------------------------------------------------------------- by day, and the hint --
  s.conditions.time = new Date('2026-12-24T14:59:30-06:00'); await sit(0); s.run(4);
  t.ok(peek.clock < 0 && s.store.data.counts['hint:thirteen'] === 1, 'by day one only sits there, and the journal gets its hint'); s.tap('KeyE'); s.run(1.6);
  delete s.store.data.counts['hint:thirteen']; s.game.ambience.onBell(730, -3547); t.ok(s.store.data.counts['hint:thirteen'] === 1, 'and so it does for whoever hears it strike the hour from close by');
  t.ok(QUESTS.find((q) => q.id === 'thirteen').secret && !EMOTES.find((e) => e.id === 'hold').wait?.() && G.locked(EMOTES.findIndex((e) => e.id === 'hold')) === '???', 'a secret quest, and the gesture is locked');
  s.conditions.time = new Date(NIGHT); s.run(1.2); t.ok(peek.flock.root.visible || peek.flock.part === 'lawn', 'after dark there are geese on the lawn');

  // ----------------------------------------------------------------------- the strokes --
  await sit(0); const at = []; let c = peek.count; until(() => { if (peek.count !== c) { c = peek.count; at.push(U.uTime.value); } return peek.count >= 6; }, 30);
  s.tap('KeyE'); s.run(1.6); t.ok(peek.clock < 0 && !left(), `up again after the sixth stroke: nothing has happened${left()}`); s.run(6); t.ok(peek.count <= 6 && !G.holding, 'and it does not go on');
  await sit(0); until(() => peek.clock > 26, 40); const high = peek.flock.all.filter((b) => b.y > b.y0 + 1).length; s.tap('KeyE'); s.run(1.6); t.ok(high > 5 && peek.flock.part === 'off' && !G.holding && !left(), `up again just before the last one: ${high} geese are in the air and fly away`); s.run(18);
  await sit(1); c = peek.count; const real = []; let T = 0; until(() => { T += 1 / 30; if (peek.count !== c) { c = peek.count; if (c) real.push(T); } return peek.stage === 'out'; }, 45);
  t.ok(real.length === 13 && real.slice(1).every((v, i) => Math.abs(v - real[i] - EVERY) < 0.05), `thirteen strokes, ${(real[1] - real[0]).toFixed(2)} s from one to the next, from the other bench as well`);
  t.ok(G.holding && peek.flock.part === 'still' && G.quests.at('thirteen') === 1, 'then everything stands, and the journal has its first step');
  const u = U.uTime.value; s.run(3); t.ok(U.uTime.value === u, 'and goes on standing'); s.tap('KeyE'); s.run(1.5); t.ok(!G.act, 'one can get up from the bench meanwhile');
  t.ok(until(() => peek.stage === 'seek', 40) && ['Oh. You heard', 'You cannot wind', 'My key is up there'].every((l) => s.said.some((q) => q.startsWith(`Ansel: ${l}`))) && G.quests.at('thirteen') === 2, 'the winder comes, says three things, and the journal its second step');

  // ------------------------------------------------------------------------------ the way up --
  const n0 = peek.hang.rung; walk(713.5, -3525); t.ok(walk(...spot(-1.6)), 'to the foot of the line'); t.ok(peek.hang.rung > n0 + 6 && NOTES.length === 10, `${peek.hang.rung - n0} flakes have rung on 40 m`);
  walk(...spot(along(TEN - 1) + 0.4), 0.14); const low = P.y; input.set('KeyW', true); s.run(0.6); input.set('KeyW', false); t.ok(P.y > low - 0.1 && P.grounded, `walking on at the gap one is held for a moment, ${(P.y - peek.flock.base).toFixed(1)} m up`);
  jump(); t.ok(P.grounded && P.y > low + 0.2, 'a jump goes across'); walk(...spot(END + 0.5), 0.2, 6); s.run(0.4); t.ok(label() === 'Take the key' && Math.abs(P.eyeY - peek.flock.gull.y1 - 0.2) < 0.45, `at the top, eye to eye with the gull, "${label()}"`);
  const stood = P.y; input.set('KeyW', true); s.run(1.5); input.set('KeyW', false); t.ok(P.y > stood - 0.1, 'and nobody walks off the end by mistake');
  s.tap('KeyE'); t.ok(peek.stage === 'has' && G.avatar.carrying === null ? true : peek.stage === 'has', 'the key is in the hand'); s.face(716, -3536); s.hold(['KeyW', 'Space'], 2.2); s.run(1); t.ok(P.grounded && P.y < 5.6, 'a jump from up there ends in the grass');
  walk(peek.ansel.x, peek.ansel.z, 1.6, 12); s.run(0.3); t.ok(label() === 'Give back the key', 'he takes it'); s.tap('KeyE'); let turns = 0; const wind = peek.ansel.he; t.ok(until(() => { if (wind.over?.loop) turns += 1 / 30; return peek.stage === 'sit'; }, 60) && turns > 5.5 && turns < 7.5, `he winds for ${turns.toFixed(1)} s`);
  s.run(4); await bench(0); s.tap('KeyE'); t.ok(until(() => peek.stage === 'after', 12) && !G.holding, 'one sits down where one sat, and it all goes on'); const go = U.uTime.value; s.run(17); t.ok(U.uTime.value > go + 16 && G.quests.has('thirteen') && s.said.some((l) => /minute of|may have one of your own/.test(l)), 'the last word, and the quest is done');
  s.tap('KeyE'); s.run(1.6); t.ok(!left(), `nothing is left over ${left()}`); s.run(16); t.ok(peek.flock.part === 'gone', 'the geese are gone');
}

if (on('minute')) {
  await bench(0); s.store.data.quests.thirteen = 1; const i = EMOTES.findIndex((e) => e.id === 'hold'), M = peek.minute;
  t.ok(G.locked(i) === null, 'the gesture is there once the quest is done'); await s.put(700, -3500, 0); s.tap('KeyE'); G.gesture(i); s.run(1.2); t.ok(G.holding && M.left > 58, 'a snap, and the world stands');
  t.ok(/holding/i.test(G.locked(i) ?? ''), 'not twice at once'); const n = peek.hang.rung; s.hold(['KeyW'], 6); t.ok(peek.hang.rung > n, 'flakes ring here too'); const u = U.uTime.value; s.run(50); t.ok(U.uTime.value === u, 'nothing moves for a minute');
  s.run(5); t.ok(!G.holding && M.left === 0 && !left(), `then all goes on ${left()}`); t.ok(/^In \d+ minutes$/.test(G.locked(i) ?? ''), `and the wheel says when it can be done again: "${G.locked(i)}"`);
  G.gesture(i); s.run(1.5); t.ok(!G.holding, 'and it cannot before'); const rest = () => { delete s.store.data.counts['thirteen:minute']; };
  const refuse = (act) => { rest(); G.act = act; M.due = 0; s.run(0.3); const h = G.holding; G.act?.cancel?.(); G.act = null; s.run(0.2); return !h; };
  t.ok(refuse({ title: 'a game', game: 'x', update() {} }) && refuse({ title: 'a train', why: 'You are on a train', update() {} }) && refuse({ title: 'a seat', update() {} }), 'not in a game, on a train or in a show');
  rest(); G.gesture(i); s.run(1.2); G.act = { title: 'a game', game: 'x', update() {} }; s.run(0.2); t.ok(!G.holding && !peek.hang.on, 'a game that begins ends it'); G.act = null; s.run(0.2);
  rest(); G.gesture(i); s.run(1.2); await s.go(-307, -3057); s.run(0.5); t.ok(!left(), `and so does a teleport ${left()}`);
  await bench(0); let bad = 0; for (let k = 0; k < 20; k++) { rest(); if (!G.hold(true)) bad++; s.run(0.4); G.hold(false); s.run(0.3); } t.ok(!bad && !left(), 'twenty times on and off');
  t.ok(season(300, 0.5) === 'leaf' && season(160, 1) === 'fluff' && season(200, 1) === 'fly' && season(20, 0) === 'frost', 'leaves in October, fluff in June, fireflies in July, frost in January');
  snow(0); s.stage.air.yearday = 295; rest(); await s.put(700, -3505, 0); G.gesture(i); s.run(1.2); const b = peek.hang.rung; s.hold(['KeyW', 'ShiftLeft'], 7); t.ok(peek.hang.kind === 'leaf' && peek.hang.rung > b, `in October leaves ring, ${peek.hang.rung - b} of them on a run`); M.end(); s.run(3); t.ok(!left(), 'and are gone afterwards'); snow();
}

if (on('stairs')) {
  await still(); s.tap('KeyE'); s.run(1.4); const F = peek.flock, low = [], put = (i, o = 0) => { const [x, z] = spot(along(i), o); P.place(x, z, HEADING - Math.PI / 2); P.y = F.base + back(i) + 0.15; P.vy = 0; s.run(0.3); };
  for (let i = 0; i < GEESE; i++) { put(i); if (!(P.grounded && P.y > F.base + back(i) - 0.4)) { low.push(`${i} does not carry`); continue; } P.yaw += (i % 2 ? 1 : -1) * Math.PI / 2; s.hold(['KeyW'], 1.6); s.run(1.2); const f = W.surface(P.x, P.z).y; if (!P.grounded || Math.abs(P.y - f) > 0.5) low.push(`${i}: ${(P.y - f).toFixed(1)} m up`); const x = P.x, z = P.z; s.hold(['KeyW'], 0.7); if (Math.hypot(P.x - x, P.z - z) < 1) low.push(`${i}: stuck`); }
  t.ok(!low.length, `eighteen backs carry, and whoever wants to gets off every one of them and lands in the grass ${low.slice(0, 5).join('; ')}`);
  // A thumb is never quite straight: up to twenty degrees off the line nobody falls.
  put(0); let least = 0; const slack = () => { P.yaw = HEADING - Math.PI / 2 + 0.33 * Math.sin(P.x * 3.1); }; input.set('KeyW', true); s.run(2.6, () => { slack(); least = Math.max(least, Math.abs(line(P.x, P.z)[1])); }); input.set('KeyW', false); t.ok(least < 0.3 && P.y > F.base + 3, `with a crooked thumb one stays within ${least.toFixed(2)} m of the middle`);
  let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, stuck = [], N = 200;
  for (let k = 0; k < N; k++) {
    put(Math.floor(rnd() * GEESE)); for (let j = 0; j < 3; j++) { P.yaw = rnd() * 6.28; const keys = ['KeyW', ...(rnd() < 0.3 ? ['ShiftLeft'] : []), ...(rnd() < 0.4 ? ['Space'] : [])]; for (const c of keys) input.set(c, true); s.run(0.5 + rnd(), null, 1 / 30); for (const c of keys) input.set(c, false); }
    s.run(0.9, null, 1 / 30); if (!Number.isFinite(P.y) || (!P.grounded && !P.swimming && !P.climb)) { stuck.push(`${k}: in the air`); continue; }
    let best = 0; const q = [P.x, P.y, P.z]; for (let d = 0; d < 4 && best < 0.6; d++) { [P.x, P.y, P.z] = q; P.vx = P.vz = P.vy = 0; P.yaw = d * 1.571; s.hold(['KeyW'], 0.8); best = Math.max(best, Math.hypot(P.x - q[0], P.z - q[2])); } if (best < 0.6) stuck.push(`${k}: ${q.map((v) => v.toFixed(1))}`);
  }
  t.ok(!stuck.length, `${N} random walks begun up there, and nobody gets stuck ${stuck.slice(0, 4).join('; ')}`);
  await s.go(600, -3700); s.run(0.5); t.ok(!left(), `and a teleport from the backs clears it all away ${left()}`);
}

if (on('broken')) {
  /** Every stage of it, and how to get there from the one before. */
  const to = { out: async () => {}, met: async () => until(() => peek.stage === 'met', 30), seek: async () => until(() => peek.stage === 'seek', 45), has: async () => { if (G.act) s.tap('KeyE'); s.run(1.4); const [x, z] = spot(END - 0.5); P.place(x, z, 0); P.y = peek.flock.base + back(GEESE - 1) + 0.2; s.run(0.4); s.tap('KeyE'); }, winds: async () => { P.place(peek.ansel.x - 1, peek.ansel.z, 0); s.run(0.4); s.tap('KeyE'); s.run(1); }, sit: async () => until(() => peek.stage === 'sit', 40) };
  const names = Object.keys(to), wrong = [];
  const ways = {
    teleport: async () => { G.goTo(600, -3700); await s.go(600, -3700); s.run(0.6); return left(); },
    menu: async () => { const was = peek.stage; input.active = false; s.run(3); input.active = true; s.run(0.5); return G.holding && peek.stage ? '' : `gone after the menu from ${was}`; },
    weather: async () => { Object.assign(s.conditions, { snow: 0, rain: 0.8, time: new Date('2026-07-02T22:40:00-05:00') }); s.run(1.5); Object.assign(s.conditions, { rain: 0, time: new Date(NIGHT) }); snow(); s.run(0.5); return G.holding ? '' : 'the season ended it'; },
    walk: async () => { if (G.act) { s.tap('KeyE'); s.run(1.4); } P.place(706, -3240, 0); s.run(0.6); return left(); },
  };
  for (const [way, f] of Object.entries(ways)) for (let k = 0; k < names.length; k += way === 'weather' ? 2 : 1) {
    await still(); for (let j = 0; j <= k; j++) await to[names[j]](); if (peek.stage !== names[k]) { wrong.push(`no ${names[k]} (${peek.stage})`); continue; } const w = await f(); if (w) wrong.push(`${way} at ${names[k]}: ${w}`);
    if (peek.stage) { await s.go(600, -3700); s.run(0.4); } const l = left(); if (l) wrong.push(`after ${way} at ${names[k]}: ${l}`); await pause();
  }
  t.ok(!wrong.length, `teleport, menu, another season and walking away at every stage ${wrong.slice(0, 5).join('; ')}`);
  const q = QUESTS.find((e) => e.id === 'thirteen'), gone = G.quests.clue(q); await still(); const now = G.quests.clue(q);
  t.ok(gone.includes('Sit down below the tower') && now.includes('everything stopped'), `the journal says how to have it back ("${gone}"), and while it lasts what goes on`);
  // Whoever flies there.
  await still(); await to.met(); await to.seek(); s.tap('KeyE'); s.run(1.4); s.store.data.xp = 1e5; s.garage.summon('jetpack'); s.run(1); const [x, z] = spot(END); P.x = x; P.z = z; P.y = peek.flock.gull.y1; s.run(0.2); const flew = peek.stage === 'has'; s.garage.leave?.(true); if (G.garage.riding) s.garage.forget(); s.run(2); P.place(peek.ansel.x - 1, peek.ansel.z, 0); s.run(0.5); s.tap('KeyE'); s.run(3.5);
  t.ok(flew && s.said.some((l) => /I had a system/.test(l)), 'the key can be had from the air, and he has something to say about it'); await s.go(600, -3700); s.run(0.5);
  // Midnight, on foot.
  forget(); await s.put(705, -3530, 0); s.conditions.time = new Date('2026-12-24T23:59:20-06:00'); s.run(1.2); t.ok(peek.clock < 0, 'before midnight nothing'); s.conditions.time = new Date('2026-12-25T00:00:05-06:00'); s.run(1.2); t.ok(peek.clock >= 0, 'at midnight it begins by itself for whoever is near'); t.ok(until(() => peek.stage === 'out', 40), 'and strikes thirteen too'); await s.go(600, -3700); s.run(0.5); t.ok(!left(), `and is gone ${left()}`);
}
t.done();
