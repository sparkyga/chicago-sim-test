// Extra wanted: the scenes with every kind of actor, the scissors, the lot, a whole day from the first question to the bow, and every way to break it off.
import { boot, dice, pause, suite } from './boot.mjs';
import { Premiere } from '../../src/landmarks/extra/premiere';
import { now } from '../../src/landmarks/extra';
import { cut } from '../../src/landmarks/extra/cutter';
import { HIRE } from '../../src/landmarks/extra/lot';
import { NONE, STEP } from '../../src/landmarks/extra/plan';
import { ORDER, pack, Player, Recorder, REELS, review, titleOf, unpack, VERSION } from '../../src/landmarks/extra/takes';
import { house } from '../../src/landmarks/musicbox';
import { BOOTH, builder, HOUSE, MID } from '../../src/landmarks/musicbox/plan';
import { QUESTS } from '../../src/game/quests';

const t = suite('extra'), LOOK = { skin: 'tan', hair: 'short', hairColor: 'brown', top: 'red', bottom: 'jeans', hat: 'none', glasses: 'none', walk: 'plain' };
/** Play a scene with a bot and keep its keys. */
const act = (id, bot) => { const R = REELS[id](), rec = new Recorder(); let n = 0; while (!R.over && n++ < 6000) { const k = { ...NONE, ...bot(R.t, R) }; rec.add(k); R.step(k); } return { R, take: { id, keys: rec.keys } }; };
const what = (R, w) => R.log.filter((e) => e[1] === w), wild = (seed) => { const d = dice(seed); let k = NONE, until = 0; return (q) => { if (q > until) { until = q + 0.05 + d() * 1.2; k = { left: d() < 0.3, right: d() < 0.4, duck: d() < 0.35, jump: d() < 0.25 }; } return k; }; };

// ------------------------------------------------------------------ the scenes
{
  const good = act('plank', (q) => ({ duck: (q > 5.2 && q < 6) || (q > 7.75 && q < 8.6) || (q > 17.7 && q < 18.7), jump: q > 12.35 && q < 12.5 })).R, none = act('plank', () => ({})).R, low = act('plank', () => ({ duck: true })).R;
  t.ok(what(good, 'hit').length === 0 && what(good, 'law').length === 1, `whoever ducks, ducks, jumps and ducks is never hit, and the law is (${what(good, 'miss').length} misses)`);
  t.ok(what(none, 'hit').length === 4 && !what(none, 'law').length, `whoever does nothing is hit four times, and the law never (${what(none, 'hit').map((e) => e[0].toFixed(2)).join(', ')} s)`);
  t.ok(what(low, 'hit').length >= 2, `staying down all the time does not help: ${what(low, 'hit').length} hits`);
  // How early and how late one may duck and jump: from the shout there is more than a second.
  const room = (n, at, key) => { let a = null, b = null; for (let q = at - 1.6; q < at + 0.3; q += STEP) { const { R } = act('plank', (u) => ({ [key]: u > q && u < q + (key === 'duck' ? 0.7 : 0.1) })); if (what(R, 'hit').every((e) => e[2] !== n)) { a ??= q; b = q; } } return [a - at, b - at]; };
  const at = what(none, 'whoosh').map((e) => e[0]), rooms = [room(0, at[0], 'duck'), room(2, at[2], 'jump')]; t.ok(rooms.every(([a, b]) => b - a > 0.4), `one may duck from ${rooms[0].map((v) => v.toFixed(2)).join(' to ')} s, jump from ${rooms[1].map((v) => v.toFixed(2)).join(' to ')} s before the plank`);
}
{
  const fit = act('house', (_, R) => ({ right: R.z < 0.88 })).R, wrong = act('house', (_, R) => ({ right: R.z < -1.1 })).R, idle = act('house', () => ({})).R;
  t.ok(fit.fits && what(fit, 'pot').length === 1, `under the window: it fits, and then the geranium (${fit.t.toFixed(1)} s)`); t.ok(wrong.fits === false && idle.fits === false && what(wrong, 'hole').length === 1, `on the other cross, or nowhere: a hole at ${wrong.z.toFixed(2)} (${wrong.t.toFixed(1)} s)`);
  let edge = 0; for (let z = 0.3; z < 1.5; z += 0.02) if (act('house', (_, R) => ({ right: R.z < z - 0.09 })).R.fits) edge++; t.ok(edge >= 34 && edge <= 44, `the window forgives ${(edge * 0.02).toFixed(2)} m`);
}
// ---------------------------------------------------------------- the scissors
{
  const bad = [], long = []; let most = 0;
  for (let i = 0; i < 200; i++) {
    const takes = ORDER.map((id) => act(id, wild(i * 7 + id.length)).take), p = { v: VERSION, look: LOOK, snow: i % 2, takes }, q = unpack(pack(p)), c = cut(q); most = Math.max(most, pack(p).length); long.push(c.length);
    if (c.length < 45 || c.length > 75) bad.push(`${i}: ${c.length.toFixed(1)} s`); if (c.shots.some((s, k) => Math.abs(s.at + s.s - (c.shots[k + 1]?.at ?? c.length)) > 1e-6 || !(s.s > 0))) bad.push(`${i}: a gap`);
    if (c.shots[0].card?.[0] !== 'THE RED TEE' || c.shots.at(-1).card?.[0] !== 'The End' || c.shots.filter((s) => s.card).length < 2 * ORDER.length + 2) bad.push(`${i}: a card is missing`);
    for (const [k, tk] of takes.entries()) { const r = review(tk), a = act(tk.id, wild(i * 7 + tk.id.length)).R; if (JSON.stringify(r.log) !== JSON.stringify(a.log)) bad.push(`${i}: ${tk.id} plays differently`); for (const e of r.log.filter((e) => ['hit', 'law', 'down', 'pot', 'hole'].includes(e[1]))) if (!c.shots.some((s) => s.take === k && e[0] >= s.from && e[0] < s.from + s.s * 1.12 + 1e-6)) bad.push(`${i}: ${tk.id} ${e[1]} at ${e[0].toFixed(1)} is cut out`); }
    if (c.jokes.length < 3 || c.jokes.some(([a], k) => k && a <= c.jokes[k - 1][0])) bad.push(`${i}: jokes`);
  }
  t.ok(!bad.length, `200 films of ${Math.min(...long).toFixed(0)} to ${Math.max(...long).toFixed(0)} s, all with their cards and everything that happened${bad.length ? `: ${bad.slice(0, 5).join('; ')}` : ''}`); t.ok(most < 3000, `the longest takes ${most} letters in the save`);
  t.ok([null, '', '{}', '[]', '{"v":99}', JSON.stringify({ v: VERSION, look: LOOK, takes: [{ id: 'none', keys: '' }] }), 'x'.repeat(50)].every((s) => unpack(s ?? '') === null), 'what is no film is no film'); { const p = new Player('zz..4a.!.200'); let n = 0; for (let i = 0; i < 50; i++) if (p.next().duck) n++; t.ok(n === 10, 'damaged keys are left out'); }
  t.ok(titleOf({ top: 'goat' }) === 'THE GOAT TEE' && titleOf({ top: 'parka' }) === 'THE JANUARY PARKA' && titleOf({ top: '606' }) === 'THE 606 TEE' && titleOf({ top: 'nothing' }).startsWith('THE '), 'titles are what one has on');
}

// ------------------------------------------------------------------ in the city
let s = await boot({ radius: 200, save: { xp: 100, counts: { old: 2 } } }), { game: G, player: P, store } = s; const C = store.data.counts, label = () => G.prompts.current?.label ?? '', B = builder();
const answer = async (n) => { for (let i = 0; i < 40 && G.question.root.hidden; i++) { s.run(0.1); await pause(); } s.tap(`Digit${n}`); await pause(3); };
const lot = async () => { await s.go(HIRE.x, HIRE.z); s.run(2); await s.put(HIRE.x, HIRE.z, -Math.PI / 2); s.run(0.5); };
const free = () => { const l = []; if (G.act) l.push('still busy'); if (G.stage.instead) l.push('the film camera still draws'); if (document.body.classList.contains('atbat')) l.push('the screen is still cleared'); if (now.shoot) l.push('a shoot goes on'); return l.join(', '); };
t.ok(store.data.film === '' && !house.guest.on(), 'an old save has no film'); await lot();
t.ok(G.sites.live.has('extra-lot') && /Cleo/.test(label()), `on the lot: "${label()}"`); { const pin = QUESTS.find((q) => q.id === 'extra'); t.ok(Math.hypot(pin.x - P.x, pin.z - P.z) < 1.5, 'the pin is where one is asked'); }
const hire = async () => { for (let i = 0; i < 30 && !/Cleo/.test(label()); i++) s.run(0.5); s.tap('KeyE'); s.run(1); if (!store.data.film) { await answer(1); await answer(1); } else await answer(1); s.run(0.1); };
await hire(); t.ok(!!G.act && !!now.shoot && G.act.game === 'extra' && !!G.stage.instead, 'hired');
// Leave with E, by teleport and by a new act at many moments. Nothing stays behind.
{
  const bad = []; let n = 0; s.tap('KeyE'); s.run(0.3); if (free()) bad.push(free());
  for (const at of [0.05, 1.5, 3.2, 5, 9, 13, 21, 26.5, 28, 31, 36, 42, 50, 56, 60]) { await lot(); await hire(); if (!G.act) { bad.push(`${at}: not hired`); continue; } s.run(at, null, 1 / 30); if (n++ % 3 === 0) s.tap('KeyE'); else if (n % 3 === 1) await s.go(HIRE.x + 300, HIRE.z); else G.leaveAct(); s.run(0.2); await pause(); if (G.question.root.hidden === false) s.tap('Backspace'); await pause(); const f = free(); if (f) bad.push(`${at} s: ${f}`); if (store.data.film) { bad.push(`${at}: half a film was kept`); store.data.film = ''; } }
  t.ok(!bad.length, `broken off ${n + 1} times${bad.length ? `: ${bad.slice(0, 4).join('; ')}` : ''}`);
}
/** Play both scenes with keys, as a player. */
const play = async (keys, hz = 60) => { let last = ''; const seen = []; for (let i = 0; G.act && i < 100 * hz; i++) { const S = now.shoot, R = S?.at === 'roll' ? S.reel : null, k = R ? keys(R) : {}; for (const [c, on] of Object.entries({ KeyC: !!k.duck, Space: !!k.jump, KeyA: !!k.left, KeyD: !!k.right })) s.input.set(c, on); if (S && S.at !== last) { last = S.at; seen.push(last); } s.frame(1 / hz); } for (const c of ['KeyC', 'Space', 'KeyA', 'KeyD']) s.input.set(c, false); await pause(); return seen; };
await lot(); await hire(); { const seen = await play((R) => (R.id === 'house' ? { right: R.z < -1.1 } : { duck: R.t > 5.1 && R.t < 6 })); const p = unpack(store.data.film); t.ok(seen.join() === 'slate,roll,after,slate,roll,after,end', `a day on the lot: ${seen.join(', ')}`); t.ok(p?.takes.length === 2 && review(p.takes[0]).log.filter((e) => e[1] === 'hit').length === 3 && review(p.takes[1]).reel.fits === false && !free(), `the film is what was played (${store.data.film.length} letters)`); }
t.ok(C['step:extra'] === 1 && !G.quests.has('extra') && house.guest.on(), 'the journal says where it opens');
// ---------------------------------------------------------------- the premiere
const inside = async (x, z, dx = 0, dz = 1) => { const [X, Y, Z] = B.world(x, z > 4.6 && x > 16 ? 0.4 : 0.1, z); await s.go(X, Z); s.run(1.5); await s.put(X, Z, B.yaw(dx, dz), Y + 0.3); s.run(0.4); };
const evening = async (seconds) => { await inside(BOOTH.x - 1.4, BOOTH.z, 1, 0); const l = label(); s.tap('KeyE'); await pause(3); s.run(0.3); return l; };
{
  const goat = await evening(); s.run(1); await inside(MID, 17); t.ok(label() === 'Take a seat' && !!now.premiere, `Dot has no ticket for you ("${goat}")`); s.tap('KeyE'); s.run(0.2); const show = house.show, X = now.premiere; t.ok(show.playing && show.bill === X, `on the screen: ${X.note}`);
  let end = 0, faults = []; for (let i = 0; i < 130 * 30 && show.since < 0; i++) { s.frame(1 / 30); if (show.film >= 0 && G.quests.has('extra')) faults.push('done too early'); } end = show.since; t.ok(end >= 0 && !faults.length && G.act, `the film runs for ${X.length.toFixed(0)} s`);
  s.run(2); const keys = G.act.keys.map((k) => k.label).join(', '); t.ok(keys === 'Bow, Slide down' && !G.quests.has('extra'), `the lights are on: ${keys}`); s.run(1); t.ok(G.quests.has('extra') && C['extra:shown'] === 1 && C['extra:new'] === 0, 'done when the curtain has closed');
  s.tap('KeyC'); s.run(1.7); const low = G.avatar.part('head').position.y; s.tap('KeyC'); s.run(1.2); t.ok(low < 0.95, `slid down: the head is ${low.toFixed(2)} m above the floor`); s.tap('KeyE'); let high = 0; s.run(2.2, () => { high = Math.max(high, G.avatar.part('head').position.y); }); t.ok(high > 1.4 && G.act, `then a bow (${high.toFixed(2)} m)`); s.run(1); s.tap('KeyE'); s.run(0.5); t.ok(!G.act && !show.playing, 'and out');
}
{ // broken off in the middle, then the goat, then a second film
  await inside(MID, 17); s.tap('KeyE'); s.run(40, null, 1 / 30); const on = house.show.film > 0; s.tap('KeyE'); s.run(0.5); t.ok(on && !G.act && !house.show.playing && G.stage.scene, 'one may leave in the middle of it');
  await evening(); await answer(1); await inside(MID, 17); s.tap('KeyE'); s.run(30, null, 1 / 30); t.ok(house.show.bill === null && house.show.film > 0 && G.quests.has('movie'), 'the goat still runs, for whoever asks for it'); s.tap('KeyE'); s.run(0.5);
  await lot(); t.ok(!now.premiere, 'the reel is put away'); const was = store.data.film; await hire(); await play(() => ({})); s.run(0.5); t.ok(store.data.film === was && !G.question.root.hidden, 'the second film: which one?'); await answer(1); await pause(5); t.ok(store.data.film !== was && !!unpack(store.data.film), 'the new one'); await lot(); await hire(); const two = store.data.film; await play((R) => ({ right: R.id === 'house' && R.z < 0.88 })); s.run(0.5); await answer(2); await pause(5); t.ok(store.data.film === two, 'or the old one');
}
{ store.data.film = JSON.stringify({ v: 0 }); await evening(); t.ok(s.said.some((l) => /laboratory/.test(typeof l === 'string' ? l : JSON.stringify(l))), 'a film of another time is at the laboratory'); store.data.film = ''; }
t.ok(Premiere && HOUSE && store.data.counts.old === 2, 'nothing else in the save has changed');
t.done();
