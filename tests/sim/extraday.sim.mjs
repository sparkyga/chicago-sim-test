// Extra wanted, a whole day: the lot, the first question, the shoot, the letters over the door, the premiere, the bow, and every way to break it off. The scenes themselves are in `extra`.
import { boot, pause, suite } from './boot.mjs';
import { now } from '../../src/landmarks/extra';
import { HIRE } from '../../src/landmarks/extra/lot';
import { review, unpack } from '../../src/landmarks/extra/takes';
import { house } from '../../src/landmarks/musicbox';
import { BOOTH, builder, MID } from '../../src/landmarks/musicbox/plan';
import { QUESTS } from '../../src/game/quests';

const t = suite('extraday');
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
  for (const at of [0.05, 1.5, 3.2, 9, 16, 21, 27, 31, 40, 44, 54, 58, 66, 76, 90]) { await lot(); await hire(); if (!G.act) { bad.push(`${at}: not hired`); continue; } s.run(at, null, 1 / 15); if (n++ % 3 === 0) s.tap('KeyE'); else if (n % 3 === 1) await s.go(HIRE.x + 300, HIRE.z); else G.leaveAct(); s.run(0.2); await pause(); if (G.question.root.hidden === false) s.tap('Backspace'); await pause(); const f = free(); if (f) bad.push(`${at} s: ${f}`); if (store.data.film) { bad.push(`${at}: half a film was kept`); store.data.film = ''; } }
  t.ok(!bad.length, `broken off ${n + 1} times${bad.length ? `: ${bad.slice(0, 4).join('; ')}` : ''}`);
}
/** Play both scenes with keys, as a player. */
const play = async (keys, hz = 60) => { let last = ''; const seen = []; for (let i = 0; G.act && i < 160 * hz; i++) { const S = now.shoot, R = S?.at === 'roll' ? S.reel : null, k = R ? keys(R) : {}; for (const [c, on] of Object.entries({ KeyC: !!k.duck, Space: !!k.jump, KeyA: !!k.left, KeyD: !!k.right })) s.input.set(c, on); if (S && S.at !== last) { last = S.at; seen.push(last); } s.frame(1 / hz); } for (const c of ['KeyC', 'Space', 'KeyA', 'KeyD']) s.input.set(c, false); await pause(); return seen; };
await lot(); await hire(); { const seen = await play((R) => (R.id === 'house' ? { right: R.z < -1.1 } : { duck: R.t > 5.1 && R.t < 6 })); const p = unpack(store.data.film); t.ok(seen.join() === 'slate,roll,after,slate,roll,after,slate,roll,after,end', `a day on the lot: ${seen.join(', ')}`); t.ok(p?.takes.length === 3 && review(p.takes[0]).log.filter((e) => e[1] === 'hit').length === 3 && review(p.takes[1]).reel.fits === false && !free(), `the film is what was played (${store.data.film.length} letters)`); }
t.ok(C['step:extra'] === 1 && !G.quests.has('extra') && house.guest.on(), 'the journal says where it opens');
// ---------------------------------------------------------------- the premiere
const inside = async (x, z, dx = 0, dz = 1) => { const [X, Y, Z] = B.world(x, z > 4.6 && x > 16 ? 0.4 : 0.1, z); await s.go(X, Z); s.run(1.5); await s.put(X, Z, B.yaw(dx, dz), Y + 0.3); s.run(0.4); };
const evening = async (seconds) => { await inside(BOOTH.x - 1.4, BOOTH.z, 1, 0); const l = label(); s.tap('KeyE'); await pause(3); s.run(0.3); return l; };
{
  const goat = await evening(); s.run(1); await inside(MID, 17); t.ok(label() === 'Take a seat' && !!now.premiere, `Dot has no ticket for you ("${goat}")`); s.tap('KeyE'); s.run(0.2); const show = house.show, X = now.premiere; t.ok(show.playing && show.bill === X, `on the screen: ${X.note}`);
  let end = 0, faults = []; for (let i = 0; i < 150 * 30 && show.since < 0; i++) { s.frame(1 / 30); if (show.film >= 0 && G.quests.has('extra')) faults.push('done too early'); } end = show.since; t.ok(end >= 0 && !faults.length && G.act, `the film runs for ${X.length.toFixed(0)} s`);
  s.run(2); const keys = G.act.keys.map((k) => k.label).join(', '); t.ok(keys === 'Bow, Slide down' && !G.quests.has('extra'), `the lights are on: ${keys}`); s.run(1); t.ok(G.quests.has('extra') && C['extra:shown'] === 1 && C['extra:new'] === 0, 'done when the curtain has closed');
  s.tap('KeyC'); s.run(1.7); const low = G.avatar.part('head').position.y; s.tap('KeyC'); s.run(1.2); t.ok(low < 0.95, `slid down: the head is ${low.toFixed(2)} m above the floor`); s.tap('KeyE'); let high = 0; s.run(2.2, () => { high = Math.max(high, G.avatar.part('head').position.y); }); t.ok(high > 1.4 && G.act, `then a bow (${high.toFixed(2)} m)`); s.run(1); s.tap('KeyE'); s.run(0.5); t.ok(!G.act && !show.playing, 'and out');
}
{ // broken off in the middle, then the goat, then a second film
  await inside(MID, 17); s.tap('KeyE'); s.run(40, null, 1 / 30); const on = house.show.film > 0; s.tap('KeyE'); s.run(0.5); t.ok(on && !G.act && !house.show.playing && G.stage.scene, 'one may leave in the middle of it');
  await evening(); await answer(1); await inside(MID, 17); s.tap('KeyE'); s.run(30, null, 1 / 30); t.ok(house.show.bill === null && house.show.film > 0 && G.quests.has('movie'), 'the goat still runs, for whoever asks for it'); s.tap('KeyE'); s.run(0.5);
  await lot(); t.ok(!now.premiere, 'the reel is put away'); const was = store.data.film; await hire(); await play(() => ({})); s.run(0.5); t.ok(store.data.film === was && !G.question.root.hidden, 'the second film: which one?'); await answer(1); await pause(5); t.ok(store.data.film !== was && !!unpack(store.data.film), 'the new one'); await lot(); await hire(); const two = store.data.film; await play((R) => ({ right: R.id === 'house' && R.z < 0.88 })); s.run(0.5); await answer(2); await pause(5); t.ok(store.data.film === two, 'or the old one');
}
{ store.data.film = JSON.stringify({ v: 0 }); await evening(); t.ok(s.said.some((l) => /The print is at the lab\b/.test(typeof l === 'string' ? l : JSON.stringify(l))), 'a film of another time is at the lab'); store.data.film = ''; }
t.ok(store.data.counts.old === 2, 'nothing else in the save has changed');
t.done();
