// Party of seventeen, the second half: who sits on the rocks, what they sing with somebody missing, the concert, and the one on the lake. The places are in the suite seventeen.
import { boot, dice, pause, suite } from './boot.mjs';
import { EMOTES } from '../../src/game/emotes';
import { QUESTS } from '../../src/game/quests';
import { choirs, place, RAIL } from '../../src/landmarks/seventeen/choir';
import { heard } from '../../src/landmarks/seventeen/lion';
import { BEAT, LAST, STRAYS } from '../../src/landmarks/seventeen/plan';
import { U } from '../../src/render/materials';

const t = suite('seventeen-song'), s = await boot({ radius: 160, time: '2026-07-10T13:00:00-05:00', save: { xp: 9000 } }), { game: G, player: P, world: W, store, conditions } = s, C = store.data.counts, D = store.data, choir = choirs.at(-1);
const { hypot, PI } = Math, offered = () => G.prompts.current?.label ?? '', rnd = dice(17), AWAY = [1700, 1300], some = (l) => (l.length ? `: ${l.slice(0, 5).join('; ')}` : '');
const out = async (l) => { for (let i = 1; i <= 17; i++) if (l.includes(i)) C[`lion:${i}`] = 1; else delete C[`lion:${i}`]; if (hypot(P.x - AWAY[0], P.z - AWAY[1]) > 50) await s.go(...AWAY); s.run(0.3); }, rail = async () => { await s.go(RAIL[0], RAIL[1] - 0.4, PI); s.run(0.3); };
const notes = []; heard.on = (m, l) => notes.push([m, l, G.clock ?? 0]);

// ---------------------------------------------------------------- the rocks and the rests
{
  const bad = [], seat = Array.from({ length: 17 }, (_, i) => place(i + 1)); for (let i = 0; i < 17; i++) for (let j = 0; j < i; j++) if (hypot(seat[i].x - seat[j].x, seat[i].z - seat[j].z) < 0.8) bad.push(`${i + 1} on ${j + 1}`);
  t.ok(!bad.length, `everybody has room${some(bad)}`);
  await out([]); await rail(); notes.length = 0; s.run(16, null, 1 / 30); t.ok(!choir.singers.length && !notes.length && !offered().includes('song'), 'with nobody home there are seventeen numbers and no song');
  for (let k = 0; k < 10; k++) {
    const n = 1 + Math.floor(rnd() * 16), l = Array.from({ length: 17 }, (_, i) => i + 1).sort(() => rnd() - 0.5).slice(0, n).sort((a, b) => a - b); await out(l); await rail(); if (k) choir.sing(); notes.length = 0; let time = 0, first = null, last = 0;
    while (time < 16 && (first === null || choir.singing)) { const c = notes.length; s.frame(1 / 30); time += 1 / 30; if (notes.length > c) { first ??= time; last = time; } }
    const want = l.map((i) => STRAYS[i - 1]), got = notes.map((q) => q[0]).join(), length = (want.at(-1).on - want[0].on) * BEAT; if (choir.singers.join() !== l.join()) bad.push(`${choir.singers} instead of ${l}`); if (got !== want.map((q) => q.midi).join()) bad.push(`${l}: ${got}`); if (Math.abs(last - first - length) > 0.15) bad.push(`${l}: ${(last - first).toFixed(2)} s, not ${length.toFixed(2)}`);
  }
  t.ok(!bad.length, `ten parties of any size sing in order, with a rest for everybody who is out${some(bad)}`);
  await out([1, 2, 3]); await rail(); s.run(15, null, 1 / 30); notes.length = 0; await s.put(RAIL[0], RAIL[1], PI); s.run(0.3); const l = offered(); for (let i = 0; i < 40 && offered() !== 'Ask them to sing'; i++) { await s.put(RAIL[0] + (i % 8) * 0.4 - 1.4, RAIL[1] + 0.2, PI); s.run(0.1); } const l2 = offered(); s.tap('KeyE'); s.run(3, null, 1 / 30); t.ok(l2 === 'Ask them to sing' && notes.length === 3, `one can ask for it again ("${l}", "${l2}", ${notes.length} notes)`);
}
// ---------------------------------------------------------------- the telephone
{
  await out([10]); D.hoods = ['Old Town']; await s.go(1700, 1300); for (const [x, z] of [[1354.2, -192.7], [1352.4, -191.4], [1356, -191.4], [1354.2, -189]]) { await s.go(x, z, Math.atan2(x - 1354.2, z + 190.9)); s.run(0.6); if (offered().includes('Inez')) break; } let at = s.said.length; s.tap('KeyE'); s.run(0.4); const said = s.said.slice(at).join(' | '), asks = !G.question.root.hidden; at = s.said.length; s.tap('Digit1'); await pause(5); s.run(0.3); const told = s.said.slice(at).join(' | '), known = Object.keys(C).filter((k) => k.startsWith('lioncall:'));
  t.ok(said.includes('1 back') && asks && known.length === 1 && told.includes(STRAYS[+known[0].split(':')[1] - 1].hood), `Inez passes on a call: "${told}"`); for (const k of known) delete C[k];
}
// ---------------------------------------------------------------- the concert
const ALL = Array.from({ length: 17 }, (_, i) => i + 1);
{
  await out(ALL.slice(0, 16)); const q = QUESTS.find((e) => e.id === 'seventeen'); t.ok(q.count() === '16 of 17' && q.what.includes('Still out: West Town'), `the journal says who is missing: ${q.count()}, "${q.what}"`);
  await out(ALL); await rail(); notes.length = 0; s.run(5, null, 1 / 30); t.ok(!notes.length && offered() === 'Listen', `with all of them home they wait for an audience ("${offered()}")`);
  const inez = G.locals.list.find((e) => e.id === 'zoo-keeper'); t.ok(hypot(inez.x - RAIL[0], inez.z - RAIL[1]) < 7, 'and Inez stands at the rail');
  s.tap('KeyE'); s.run(6); const on = !!G.act; s.tap('KeyE'); s.run(0.6); t.ok(on && !G.act && !G.quests.has('seventeen') && G.avatar.root.visible && Math.abs(P.y - W.surface(P.x, P.z).y) < 0.3, 'who leaves in the middle can listen again');
  notes.length = 0; const n = s.said.length, xp = D.xp; for (let i = 0; i < 60 && offered() !== 'Listen'; i++) s.run(0.1); s.tap('KeyE'); let time = 0, stop = 0; while (G.act && time < 60) { const c = notes.length; s.frame(1 / 30); time += 1 / 30; if (notes.length > c) stop = time; }
  const said = s.said.slice(n).join(' | '); t.ok(notes.length === 17 && notes.map((e) => e[0]).join() === STRAYS.map((e) => e.midi).join(), `all seventeen notes, once (${notes.length})`); t.ok(time - stop > 6 && said.includes('They always stop there') && G.quests.has('seventeen') && D.xp - xp >= 300, `then silence, Inez, and the quest is done after ${time.toFixed(0)} s`);
  const e = EMOTES.findIndex((q) => q.id === 'ork'); s.run(3); notes.length = 0; G.gesture(e); s.run(4); t.ok(e > 0 && !EMOTES[e].hush && notes.length >= 1 && notes.length <= 3, `the gesture is there, and the real ones answer (${notes.length})`);
  await s.go(...AWAY); s.run(1); t.ok(hypot(inez.x - 1354.2, inez.z + 190.9) < 0.1 && inez.hours?.[0] === 9, 'and Inez is back at her place');
}
// ---------------------------------------------------------------- the eighteenth
{
  const q = QUESTS.find((e) => e.id === 'eighteen'), night = (on) => { conditions.time = new Date(on ? '2026-07-11T01:00:00-05:00' : '2026-07-10T13:00:00-05:00'); U.uNight.value = on ? 1 : 0; };
  t.ok(q.secret && G.quests.text(q) === '???' && !G.quests.hinted(q), 'the journal keeps the eighteenth to itself'); await s.go(2100, 640); s.run(20, null, 1 / 30); const light = s.stage.scene.getObjectByName('seventeen-light'); let shone = 0; t.ok(light && !G.quests.hinted(q), 'by day there is nothing to hear');
  night(true); s.run(20, null, 1 / 30); for (let i = 0; i < 60 && !shone; i++) { await pause(90); s.frame(); if (light.visible) shone++; } t.ok(G.quests.hinted(q) && shone, 'at night one hears somebody from the beach and sees a green light, and the journal has a hint');
  const spot = (a, r) => [LAST.at[0] + Math.cos(a) * r, LAST.at[1] + Math.sin(a) * r], bad = []; for (const a of [0.5, 2.6, 4.7]) { const [x, z] = spot(a, 8); await s.go(x, z); G.garage.forget(); const v = G.garage.board('boat', x, z, 0); s.run(0.6); if (!v || offered() !== 'Say hello') bad.push(`from ${a}: "${offered()}"`); } t.ok(!bad.length, `from a boat one says hello on all sides${some(bad)}`);
  const xp = D.xp; notes.length = 0; s.tap('KeyC'); let time = 0; while (!G.quests.has('eighteen') && time < 60) { G.garage.current && Object.assign(G.garage.current, { x: spot(4.7, 8)[0], z: spot(4.7, 8)[1] }); s.frame(1 / 30); time += 1 / 30; }
  t.ok(G.quests.has('eighteen') && D.xp - xp >= 200 && notes.map((e) => e[0]).join() === '65,65' && G.garage.riding, `it says its note, the shore sings, and it has the last word (${notes.map((e) => e[0])}, ${time.toFixed(0)} s)`);
  G.garage.forget(); await s.go(...AWAY); s.run(0.5); night(false);
}
// ---------------------------------------------------------------- beginning again, and an old save
{ for (let i = 1; i <= 17; i++) delete C[`lion:${i}`]; delete D.quests.seventeen; delete D.quests.eighteen; s.run(1); await rail(); s.run(1); t.ok(!choir.singers.length, 'who begins again finds seventeen numbers'); }
heard.on = null; await pause(); t.done();
